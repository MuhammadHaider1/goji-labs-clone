import { redirect } from "next/navigation";
import { bookingCta, talkCta } from "@/data/gojiData";

export const metadata = { title: talkCta.label };

export default function ContactPage() {
  redirect(bookingCta.href);
}
