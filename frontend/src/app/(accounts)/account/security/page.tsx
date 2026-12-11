import Link from "next/link";
import { requireAccount } from "@goji/backend/auth";
import AuthForm from "../../_components/AuthForm";
import { CurrentPasswordField, NewPasswordFields } from "../../_components/Fields";

export const metadata = { title: "Change password" };

export default async function SecurityPage() {
  await requireAccount();
  return (
    <>
      <h1>Change password</h1>
      <p>Confirm your current password. Changing it will sign you out on other devices.</p>
      <AuthForm operation="change-password" label="Change password">
        <CurrentPasswordField name="currentPassword" label="Current password" />
        <NewPasswordFields />
      </AuthForm>
      <Link href="/account">Back to my account</Link>
    </>
  );
}
