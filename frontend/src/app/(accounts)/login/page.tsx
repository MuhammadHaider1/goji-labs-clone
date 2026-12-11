import Link from "next/link";
import { redirect } from "next/navigation";
import { currentAccount } from "@goji/backend/auth";
import AuthForm from "../_components/AuthForm";
import { EmailField } from "../_components/Fields";

export const metadata = { title: "Log in" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  if (await currentAccount()) redirect("/account");
  const { verified, reset } = await searchParams;
  return (
    <>
      <h1>Log in</h1>
      {verified === "1" && <p role="status">Email verified. You can now log in.</p>}
      {reset === "1" && <p role="status">Password reset. Log in with your new password.</p>}
      <AuthForm operation="login" label="Log in">
        <EmailField />
        <label>Password<input name="password" type="password" autoComplete="current-password" maxLength={128} required /></label>
      </AuthForm>
      <Link href="/forgot-password">Forgot password?</Link>
      <p>New here? <Link href="/signup">Create an account</Link></p>
      <Link href="/verify-email">Verify your email</Link>
    </>
  );
}
