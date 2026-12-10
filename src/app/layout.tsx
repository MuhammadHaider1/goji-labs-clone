import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import Navbar from "@/components/layout/Navbar";
import HomeOverlays from "@/components/sections/HomeOverlays";
import { studyDetails } from "@/data/work/caseStudyDetails";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Goji Labs", template: "%s | Goji Labs" },
};

const chatStudies = Array.from(studyDetails, ([href, { label, intro }]) => ({ href, label, intro }));

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-dvh bg-canvas font-sans text-ink antialiased">
        <Link href="#main-content" className="skip-link">Skip to content</Link>
        <Navbar />
        {children}
        <HomeOverlays studies={chatStudies} />
      </body>
    </html>
  );
}
