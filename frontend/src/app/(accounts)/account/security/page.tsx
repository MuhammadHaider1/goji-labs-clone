import Link from "next/link";
import { authConfig, requireAccount } from "@goji/backend/auth";
import AccountScreen from "../../_components/AccountScreen";
import AuthForm from "../../_components/AuthForm";
import { CurrentPasswordField, NewPasswordFields } from "../../_components/Fields";

export const metadata = { title: "Change password" };

export default async function SecurityPage() {
  await requireAccount();
  return (
    <AccountScreen title="Change password" description="To change your email login password, confirm your current password. Changing it will sign you out on other devices.">
      {authConfig()?.googleEnabled && <p>If you sign in only with Google, manage your password in your <a href="https://myaccount.google.com/security">Google Account</a>.</p>}
      <AuthForm operation="change-password" label="Change password">
        <CurrentPasswordField name="currentPassword" label="Current password" />
        <NewPasswordFields />
      </AuthForm>
      <Link href="/account">Back to my account</Link>
    </AccountScreen>
  );
}
