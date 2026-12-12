import type { Metadata } from "next";
import BookingForm from "@/components/forms/booking/BookingForm";
import { phoneCountries } from "@/components/forms/booking/phoneCountries";
import SplitFormPage from "@/components/forms/SplitFormPage";

export const metadata: Metadata = {
  title: "Book a Product Strategy Call",
  description: "A 30-minute call to pressure-test the decision in front of you. You leave with a read on scope, sequence and what success should look like.",
};

export default function BookACallPage() {
  return (
    <SplitFormPage
      eyebrow="Contact us"
      title={<>Let’s build<br />what’s next.</>}
      description="Tell us what you’re building, or what’s holding your product back."
      panelLabel="Book a call"
    >
      <BookingForm countries={phoneCountries} />
    </SplitFormPage>
  );
}
