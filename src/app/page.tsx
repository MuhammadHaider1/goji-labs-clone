import type { Metadata } from "next";
import ContentPage from "@/components/layout/ContentPage";
import HeroSection from "@/components/sections/HeroSection";
import ImpactNumbers from "@/components/sections/ImpactNumbers";
import { Awards, CaseStudies, PartnerReviews, Technologies, WhatWeDo } from "@/components/sections/HomeSections";
import { LetsTalk } from "@/components/sections/HomeFooter";

export const metadata: Metadata = {
  title: { absolute: "Software Development Agency for Enterprise Teams | Goji Labs" },
  description: "We work out which product decision moves the business, then design and build it. For enterprise and mid market teams launching, scaling or rescuing.",
};

export default function HomePage() {
  return (
    <ContentPage>
      <HeroSection mode="home" />
      <ImpactNumbers />
      <CaseStudies />
      <WhatWeDo />
      <Technologies />
      <Awards />
      <PartnerReviews />
      <LetsTalk />
    </ContentPage>
  );
}
