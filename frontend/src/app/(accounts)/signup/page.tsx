import Link from "next/link";
import { authConfig } from "@goji/backend/auth";
import AccountScreen from "../_components/AccountScreen";
import AuthForm, { GoogleSignIn } from "../_components/AuthForm";
import { AccountField, EmailField } from "../_components/Fields";

export const metadata = { title: "Create an account" };

export default function SignupPage() {
  return (
    <AccountScreen title="Create an account" description="Enter your name, email address, and a password. We’ll send a six-digit code to confirm your email.">
      {authConfig()?.googleEnabled && <GoogleSignIn />}
      <AuthForm operation="signup" label="Create account">
        <AccountField label="Name" name="name" autoComplete="name" maxLength={100} />
        <EmailField />
        <AccountField label="Password (8–128 characters)" name="password" type="password" autoComplete="new-password" minLength={8} maxLength={128} />
      </AuthForm>
      <p>Already registered? <Link href="/login">Log in</Link></p>
    </AccountScreen>
  );
}
