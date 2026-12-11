import Link from "next/link";
import AccountScreen from "../_components/AccountScreen";
import AuthForm from "../_components/AuthForm";
import { AccountField, EmailField } from "../_components/Fields";

export const metadata = { title: "Verify your email" };

export default function VerifyEmailPage() {
  return (
    <AccountScreen title="Verify your email" description="Enter the email you registered and the six-digit code from your inbox. If the code expired, enter your email and request a new one.">
      <AuthForm operation="verify-email" label="Verify email">
        <EmailField />
        <AccountField label="Verification code" name="code" autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} />
      </AuthForm>
      <Link href="/login">Back to login</Link>
    </AccountScreen>
  );
}
