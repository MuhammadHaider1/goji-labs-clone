import Link from "next/link";
import AuthForm from "../_components/AuthForm";
import { EmailField } from "../_components/Fields";

export const metadata = { title: "Create an account" };

export default function SignupPage() {
  return (
    <>
      <h1>Create an account</h1>
      <p>Use a password unique to this replica. We’ll email you a verification code.</p>
      <AuthForm operation="signup" label="Create account">
        <label>Name<input name="name" autoComplete="name" maxLength={100} required /></label>
        <EmailField />
        <label>Password (8–128 characters)<input name="password" type="password" autoComplete="new-password" minLength={8} maxLength={128} required /></label>
      </AuthForm>
      <p>Already registered? <Link href="/login">Log in</Link></p>
    </>
  );
}
