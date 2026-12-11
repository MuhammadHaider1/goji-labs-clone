"use client";

import booking from "@/app/(contact)/book-a-call/booking.module.css";
import AccountScreen from "./_components/AccountScreen";

export default function AccountError({ retry }: { retry: () => void }) {
  return (
    <AccountScreen title="Couldn’t load your account" description="The account service is temporarily unavailable.">
      <button className={booking.submitButton} type="button" onClick={retry}>Try again</button>
    </AccountScreen>
  );
}
