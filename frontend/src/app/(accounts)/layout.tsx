import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { authConfig } from "@goji/backend/auth";
import AccountScreen from "./_components/AccountScreen";

export const metadata: Metadata = {
  title: { default: "Account", template: "%s | Goji Labs Replica" },
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default function AccountsLayout({ children }: { children: ReactNode }) {
  if (authConfig()) return children;
  return (
    <AccountScreen title="Accounts are unavailable" description="Please check back later.">
      <p>You can still browse the site or <Link href="/book-a-call">book a call</Link>.</p>
    </AccountScreen>
  );
}
