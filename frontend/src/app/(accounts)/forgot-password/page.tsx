import Link from "next/link";
import AuthForm from "../_components/AuthForm";
import { EmailField } from "../_components/Fields";

export const metadata = { title: "Forgot password" };

export default function ForgotPasswordPage() {
  return (
    <>
      <h1>Forgot password?</h1>
      <p>Enter the email you used for this replica account to request a password reset link.</p>
      <AuthForm operation="forgot-password" label="Send reset link"><EmailField /></AuthForm>
      <Link href="/login">Back to login</Link>
    </>
  );
}
