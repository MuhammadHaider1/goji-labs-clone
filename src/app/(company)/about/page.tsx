import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import ContentPage from "@/components/layout/ContentPage";
import Arrow from "@/components/sections/Arrow";
import { StatFigures } from "@/components/sections/ImpactNumbers";
import { bookingCta } from "@/data/gojiData";
import AboutArtwork from "./AboutArtwork";
import CompanyValues from "./CompanyValues";
import LocalTimes from "./LocalTimes";
import TeamGallery from "./TeamGallery";
import styles from "./About.module.css";

export const metadata: Metadata = {
  title: { absolute: "About Goji Labs | Team, Offices and Awards" },
  description: "Twelve years building digital products for enterprise and PE-backed companies. Offices in Los Angeles and New York, 70+ people across 14 countries.",
};

const teamFigures = [
  { label: "Team Members", value: 70 },
  { label: "Countries", value: 14 },
  { label: "Years of Experience", value: 12 },
];

export default function AboutPage() {
  return (
    <ContentPage className={styles.page}>
      <header className={styles.hero}>
        <p className={styles.eyebrow}>About</p>
        <h1 className={styles.statement} aria-label="Outsized impact from a tight-knit, global team.">
          <span className={styles.line} aria-hidden="true">
            <span>Outsized</span> <span>impact</span>
            <span className={styles.pill}>
              <Image src="/about/team.webp" alt="" width={610} height={587} loading="eager" unoptimized />
            </span>
            <span className={styles.mobileBreak} />
          </span>{" "}
          <span className={styles.line} aria-hidden="true">
            <span>from</span> <span>a</span> <span>tight-knit,</span>
            <span className={styles.mobileBreak} />
          </span>{" "}
          <span className={styles.line} aria-hidden="true">
            <span>global</span>{" "}
            <span className={styles.pill}>
              <Image src="/about/restaurant.webp" alt="" width={802} height={535} loading="eager" unoptimized />
            </span>
            <span className={styles.mobileBreak} /><span>team.</span>
          </span>
        </h1>
      </header>

      <section className={styles.numbers} aria-label="Our team in numbers">
        <StatFigures className={styles.figures} figures={teamFigures} />
      </section>

      <section className={styles.team} aria-labelledby="team-heading">
        <h2 id="team-heading">Somewhere, someone at Goji <br />is working on it.</h2>
        <div className={styles.poolside}>
          <Image src="/about/poolside.webp" alt="Goji teammate working on a laptop beside the pool in Cuernavaca" width={761} height={1142} unoptimized />
          <LocalTimes />
        </div>
        <p className={styles.teamIntro}>With a team spread across over 14 countries, your product keeps moving after your office goes quiet.</p>
      </section>

      <CompanyValues />

      <section className={styles.contact} aria-labelledby="contact-heading">
        <AboutArtwork name="cube-grid" />
        <div className={styles.contactCopy}>
          <h2 id="contact-heading">Get in Touch</h2>
          <p>Tell us where your product is stuck. You’ll leave the call with a clear read on what’s holding it back and what it would take to get it moving.</p>
          <Link href={bookingCta.href}>Book a Call <Arrow /></Link>
        </div>
      </section>

      <div className={styles.map}>
        <AboutArtwork name="team-map" />
      </div>
      <TeamGallery />
    </ContentPage>
  );
}
