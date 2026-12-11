import Link from "next/link";
import AuthForm from "../_components/AuthForm";
import { EmailField } from "../_components/Fields";

export const metadata = { title: "Verify your email" };

export default function VerifyEmailPage() {
  return (
    <>
      <h1>Verify your email</h1>
      <p>Enter the email you registered and the six-digit code from your inbox. If the code expired, enter your email and request a new one.</p>
      <AuthForm operation="verify-email" label="Verify email">
        <EmailField />
        <label>Verification code<input name="code" autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} required /></label>
      </AuthForm>
      <Link href="/login">Back to login</Link>
    </>
  );
}
