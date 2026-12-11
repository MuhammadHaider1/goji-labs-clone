"use client";

export default function AccountError({ retry }: { retry: () => void }) {
  return (
    <>
      <h1>Couldn’t load your account</h1>
      <p>The account service is temporarily unavailable.</p>
      <button type="button" onClick={retry}>Try again</button>
    </>
  );
}
