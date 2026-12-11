import "server-only";
import { createNeonAuth } from "@neon/auth/next/server";
import { NEON_AUTH_SESSION_COOKIE_NAME, parseSessionData } from "@neon/auth/server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export function authConfig() {
  const baseUrl = process.env.NEON_AUTH_BASE_URL;
  const secret = process.env.NEON_AUTH_COOKIE_SECRET;
  const origin = process.env.AUTH_APP_ORIGIN;
  if (!baseUrl || !URL.canParse(baseUrl) || !secret || secret.length < 32 || !origin || !URL.canParse(origin)) return null;
  return {
    baseUrl,
    cookies: { secret },
    origin: new URL(origin).origin,
    googleEnabled: process.env.AUTH_GOOGLE_ENABLED === "true",
  };
}

export function authServer(config: NonNullable<ReturnType<typeof authConfig>>) {
  return createNeonAuth({ baseUrl: config.baseUrl, cookies: config.cookies });
}

export async function currentAccount() {
  const token = (await cookies()).get(NEON_AUTH_SESSION_COOKIE_NAME);
  const config = authConfig();
  if (!token || !config) return null;

  // Ask the provider on every private request. A signed session-data cookie can
  // outlive a logout, a password reset, or revocation from another device.
  const url = new URL(`${config.baseUrl.replace(/\/$/, "")}/get-session`);
  url.searchParams.set("disableCookieCache", "true");
  url.searchParams.set("disableRefresh", "true");
  const response = await fetch(url, {
    headers: { Cookie: `${NEON_AUTH_SESSION_COOKIE_NAME}=${encodeURIComponent(token.value)}` },
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });
  if (response.status === 401 || response.status === 403) return null;
  if (!response.ok) throw new Error("Account service is unavailable.");
  const { session, user } = parseSessionData(await response.json());
  if (!session || !user?.emailVerified || session.userId !== user.id || session.expiresAt <= new Date()) return null;
  return { name: user.name, email: user.email };
}

export async function requireAccount() {
  const account = await currentAccount();
  if (!account) redirect("/login");
  return account;
}
