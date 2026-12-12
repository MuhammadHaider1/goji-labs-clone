import Link from "next/link";
import ContentPage from "@/components/layout/ContentPage";

export default async function FormConfirmation({ searchParams }: PageProps<"/forms/thank-you">) {
  const { email } = await searchParams;
  return (
    <ContentPage>
      <section className="mx-auto grid max-w-3xl gap-5 px-6 py-16">
        <h1 className="text-4xl font-semibold">Thank you!</h1>
        <p>Your submission was received.</p>
        {email === "unconfirmed" && <p>We saved your details, but couldn’t confirm the notification email.</p>}
        <Link className="underline" href="/">Return to the homepage</Link>
      </section>
    </ContentPage>
  );
}
