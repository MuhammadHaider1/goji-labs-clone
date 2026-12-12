import Link from "next/link";
import ContentPage from "@/components/layout/ContentPage";
import { contactEmail } from "@/data/gojiData";

export const metadata = { title: "Privacy & Terms" };

export default function PrivacyPage() {
  return (
    <ContentPage>
      <article className="mx-auto grid max-w-3xl gap-5 px-6 py-16">
        <p>Goji Labs Replica</p>
        <h1 className="text-4xl font-semibold">Privacy &amp; terms</h1>
        <p>This independently operated portfolio replica offers its own accounts. An account here does not give access to Goji Labs or its services. Please use your own email and a password unique to this site.</p>
        <h2 className="text-2xl font-semibold">Your account</h2>
        <p>We use your name and email to identify your account and send verification and password recovery messages. Neon manages those records, password hashes, verification records and sessions in Postgres. The email delivery service receives your email address to deliver those messages. Passwords do not go to the contact-form recipient.</p>
        <h2 className="text-2xl font-semibold">Cookies and public pages</h2>
        <p>Essential cookies keep you signed in; logging out ends your current session. Your browser also remembers when you dismiss the cookie notice. You can browse the portfolio and <Link className="underline" href="/book-a-call">book a call</Link> without creating an account.</p>
        <p>When you request a booking, send availability, sign up for the newsletter, request a template or submit a quiz, we save the details you submit in Postgres on Neon and email them to the site operator through FormSubmit. Vercel hosts the site and processes these requests.</p>
        <h2 className="text-2xl font-semibold">Phil, the chat assistant</h2>
        <p>Phil answers from this site’s published services, case studies, blog and FAQs. If an AI provider is configured, your message and the recent conversation are sent to that provider to draft an answer, and the provider’s own terms apply. We do not save the conversation for ordinary chat messages. We store a one-way hash of your network address with a request count so the assistant can be rate-limited.</p>
        <p>If you choose <strong>Talk to a person</strong> and enter an email address, we save the conversation and that email address in Postgres on Neon and email them to the site operator through FormSubmit so the team can reply. Sending a chat message without choosing that option does not email the team.</p>
        <h2 className="text-2xl font-semibold">Account questions</h2>
        <p>To ask about your data or request removal of your replica account, email <a className="underline" href={`mailto:${contactEmail}`}>{contactEmail}</a>. Do not include your password or a recovery code.</p>
      </article>
    </ContentPage>
  );
}
