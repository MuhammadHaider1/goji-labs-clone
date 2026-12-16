import "server-only";
import { NEON_AUTH_SESSION_COOKIE_NAME } from "@neon/auth/server";
import type { NextRequest } from "next/server";
import { z } from "zod";
import { authConfig, authServer, currentAccount } from "./auth";

const email = z.string().trim().max(254).pipe(z.email({ error: "Enter a valid email address." }));
const password = z.string().min(1, "Enter your password.").max(128);
const newPassword = password.min(8, "Use a password of at least 8 characters.");
const submission = z.discriminatedUnion("action", [
  z.object({ action: z.literal("signup"), name: z.string().trim().min(1, "Enter your name.").max(100), email, password: newPassword }),
  z.object({ action: z.literal("login"), email, password }),
  z.object({ action: z.literal("google") }),
  z.object({ action: z.literal("verify-email"), email, code: z.string().trim().regex(/^\d{6}$/, "Enter the six-digit code.") }),
  z.object({ action: z.literal("resend"), email }),
  z.object({ action: z.literal("forgot-password"), email }),
  z.object({ action: z.literal("reset-password"), token: z.string().min(1).max(1024), newPassword }),
  z.object({ action: z.literal("change-password"), currentPassword: password, newPassword }),
  z.object({ action: z.literal("logout") }),
]);

type Context = { params: Promise<{ path: string[] }> };
const privateHeaders = { "Cache-Control": "private, no-store" };
const unavailable = "Account services are temporarily unavailable. Please try again later.";
const resetSent = "If an account exists, we’ve sent a reset link. Check your inbox and spam folder.";

function message(text: string, status = 200) {
  return Response.json({ message: text }, { status, headers: privateHeaders });
}

function navigate(redirectTo: string) {
  return Response.json({ redirectTo }, { headers: privateHeaders });
}

function authError(error: { status: number; code?: string }, fallback: string) {
  if (error.status === 429) return message("Too many attempts. Wait a few minutes and try again.", 429);
  if (error.status >= 500 || error.code === "feature_not_supported") return message(unavailable, 503);
  return message(fallback, 400);
}

type Auth = ReturnType<typeof authServer>;

// The 0.8 SDK exposes the OTP plugin at runtime but types part of it as unknown.
function emailOtp(auth: Auth) {
  return auth.emailOtp as unknown as {
    sendVerificationOtp(input: { email: string; type: "email-verification" }): Promise<{ error: { status: number; code?: string } | null }>;
    verifyEmail(input: { email: string; otp: string }): Promise<{ error: { status: number; code?: string } | null }>;
  };
}

async function sendVerificationCode(auth: Auth, address: string) {
  try {
    const { error } = await emailOtp(auth).sendVerificationOtp({ email: address, type: "email-verification" });
    return !error;
  } catch {
    return false;
  }
}

export async function GET(request: NextRequest, context: Context) {
  const path = (await context.params).path.join("/");
  try {
    if (path === "google/callback") {
      // Neon removes the verifier on exchange. /account validates the resulting session.
      const hasSessionAfterExchange = !request.nextUrl.searchParams.has("neon_auth_session_verifier")
        && request.cookies.has(NEON_AUTH_SESSION_COOKIE_NAME);
      return new Response(null, {
        status: 303,
        headers: { ...privateHeaders, "Referrer-Policy": "no-referrer", Location: hasSessionAfterExchange ? "/account" : "/login?google=error" },
      });
    }
    if (path !== "session") return message("Unknown account operation.", 404);
    return Response.json({ signedIn: Boolean(await currentAccount()) }, { headers: privateHeaders });
  } catch {
    return message(unavailable, 503);
  }
}

export async function POST(request: Request, context: Context) {
  const config = authConfig();
  if (!config) return message(unavailable, 503);
  if (request.headers.get("origin") !== config.origin) return message("Use the account site's own address to submit this form.", 403);
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json") return message("Expected JSON.", 415);
  const body = await request.json().catch(() => null);
  const parsed = submission.safeParse({ ...body, action: (await context.params).path.join("/") });
  if (!parsed.success) return message(parsed.error.issues[0].message, 400);
  const input = parsed.data;
  const auth = authServer(config);

  try {
    switch (input.action) {
      case "signup": {
        const { name, email, password } = input;
        const { error } = await auth.signUp.email({ name, email, password });
        if (error && !["user_already_exists", "email_exists"].includes(error.code ?? "")) {
          return authError(error, "Unable to create an account with those details.");
        }
        if (await currentAccount()) return navigate("/account");
        if (error) return message("An account with that email already exists. Log in instead.", 400);
        // Neon Auth sends the email-verification OTP as part of sign-up when the
        // branch requires verification with the OTP method. Requesting another
        // code here would deliver two emails for the first sign-up.
        return navigate(`/verify-email?email=${encodeURIComponent(email)}`);
      }
      case "login": {
        const { data, error } = await auth.signIn.email({ email: input.email, password: input.password });
        if (error?.code === "email_not_confirmed") {
          await sendVerificationCode(auth, input.email);
          return navigate(`/verify-email?email=${encodeURIComponent(input.email)}`);
        }
        if (error) return authError(error, "Incorrect email or password.");
        if (data?.user && data.user.emailVerified === false) {
          await sendVerificationCode(auth, input.email);
          return navigate(`/verify-email?email=${encodeURIComponent(input.email)}`);
        }
        return navigate("/account");
      }
      case "resend": {
        const sent = await sendVerificationCode(auth, input.email);
        if (!sent) return message("We couldn’t send a new code. Wait a minute and try again.", 503);
        return message("We sent a new six-digit code to your email.");
      }
      case "verify-email": {
        const otp = emailOtp(auth);
        const { error } = await otp.verifyEmail({ email: input.email, otp: input.code });
        if (error) return authError(error, "That code is invalid or expired. Request a new code and try again.");
        return navigate("/login?verified=1");
      }
      case "google": {
        if (!config.googleEnabled) return message("Google sign-in is unavailable here. Please continue with email.", 404);
        const { data, error } = await auth.signIn.social({
          provider: "google",
          callbackURL: new URL("/api/auth/google/callback", config.origin).href,
          errorCallbackURL: new URL("/login?google=error", config.origin).href,
          disableRedirect: true,
        });
        if (error) return authError(error, "Couldn’t start Google sign-in. Try again or continue with email.");
        if (!data?.url) return message(unavailable, 503);
        return navigate(data.url);
      }
      case "forgot-password": {
        const { error } = await auth.requestPasswordReset({
          email: input.email, redirectTo: new URL("/reset-password", config.origin).href,
        });
        if (error && error.status !== 404 && error.code !== "user_not_found") return authError(error, "Unable to send a reset link. Try again later.");
        return message(resetSent);
      }
      case "reset-password": {
        const { error } = await auth.resetPassword({ token: input.token, newPassword: input.newPassword });
        if (error) return authError(error, "That reset link is invalid or expired. Request a new link below.");
        return navigate("/login?reset=1");
      }
      case "change-password": {
        if (!await currentAccount()) return message("Your session ended. Log in again to change your password.", 401);
        const { error } = await auth.changePassword({
          currentPassword: input.currentPassword, newPassword: input.newPassword, revokeOtherSessions: true,
        });
        if (error) return authError(error, "Password wasn’t changed. Check your current password and try again.");
        return navigate("/account?changed=1");
      }
      case "logout": {
        const { error } = await auth.signOut();
        if (error) return authError(error, "Unable to log out. Try again.");
        return navigate("/");
      }
    }
  } catch {
    return message(unavailable, 503);
  }
}
