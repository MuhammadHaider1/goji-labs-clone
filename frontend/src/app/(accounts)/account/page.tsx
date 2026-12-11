import Link from "next/link";
import { requireAccount } from "@goji/backend/auth";
import AccountScreen from "../_components/AccountScreen";
import AuthForm from "../_components/AuthForm";

export const metadata = { title: "My account" };

export default async function AccountPage({ searchParams }: PageProps<"/account">) {
  const account = await requireAccount();
  const { changed } = await searchParams;
  return (
    <AccountScreen title="My account" description="View your account details and manage your password.">
      {changed === "1" && <p role="status">Password changed. Your other sessions have been signed out.</p>}
      <dl><dt>Name</dt><dd>{account.name}</dd><dt>Verified email</dt><dd>{account.email}</dd></dl>
      <Link href="/account/security">Change password</Link>
      <AuthForm operation="logout" label="Log out" />
    </AccountScreen>
  );
}
