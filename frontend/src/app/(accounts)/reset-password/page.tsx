import Link from "next/link";
import AuthForm from "../_components/AuthForm";
import { NewPasswordFields } from "../_components/Fields";

export const metadata = { title: "Reset password" };

export default async function ResetPasswordPage({ searchParams }: PageProps<"/reset-password">) {
  const { token, error } = await searchParams;
  return (
    <>
      <h1>Reset password</h1>
      {typeof token === "string" && token.length > 0 && !error ? (
        <AuthForm operation="reset-password" label="Reset password">
          <input type="hidden" name="token" value={token} />
          <NewPasswordFields />
        </AuthForm>
      ) : <p>This reset link is missing or expired.</p>}
      <Link href="/forgot-password">Request a new reset link</Link>
    </>
  );
}
