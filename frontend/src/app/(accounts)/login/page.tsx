import Link from "next/link";
import { redirect } from "next/navigation";
import { authConfig, currentAccount } from "@goji/backend/auth";
import AccountScreen from "../_components/AccountScreen";
import AuthForm, { GoogleSignIn } from "../_components/AuthForm";
import { CurrentPasswordField, EmailField } from "../_components/Fields";

export const metadata = { title: "Log in" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  if (await currentAccount()) redirect("/account");
  const { verified, reset, google } = await searchParams;
  const googleEnabled = authConfig()?.googleEnabled;
  return (
    <AccountScreen title="Log in" description="Sign in to your replica account.">
      {googleEnabled && google === "error" && <p role="alert">Google sign-in wasn’t completed. Try again or log in with email.</p>}
      {verified === "1" && <p role="status">Email verified. You can now log in.</p>}
      {reset === "1" && <p role="status">Password reset. Log in with your new password.</p>}
      <p>New here? <Link href="/signup">Sign up</Link></p>
      {googleEnabled && <GoogleSignIn />}
      <AuthForm operation="login" label="Log in">
        <EmailField />
        <CurrentPasswordField name="password" label="Password" />
      </AuthForm>
      <Link href="/verify-email">Verify your email</Link>
    </AccountScreen>
  );
}
