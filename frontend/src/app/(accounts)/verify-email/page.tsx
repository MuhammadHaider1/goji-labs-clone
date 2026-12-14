import Link from "next/link";
import { redirect } from "next/navigation";
import AccountScreen from "../_components/AccountScreen";
import AuthForm from "../_components/AuthForm";
import { AccountField } from "../_components/Fields";

export const metadata = { title: "Verify your email" };

export default async function VerifyEmailPage({ searchParams }: PageProps<"/verify-email">) {
  const { email, sent } = await searchParams;
  const address = typeof email === "string" ? email.trim().toLowerCase() : "";
  if (!address) redirect("/signup");
  return (
    <AccountScreen
      title="Verify your email"
      description={`Enter the six-digit code we sent to ${address}.`}
    >
      {sent === "0" && <p role="alert">We couldn’t send the code yet. Use “Resend code” to try again.</p>}
      <AuthForm operation="verify-email" label="Verify email">
        <input type="hidden" name="email" value={address} />
        <AccountField label="Six-digit code" name="code" type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} />
      </AuthForm>
      <p>Wrong email? <Link href="/signup">Start over</Link>.</p>
    </AccountScreen>
  );
}
