import type { Metadata } from "next";
import DirectoryPage, { DirectoryCard, DirectoryHero, DirectoryReel } from "@/components/sections/DirectoryPage";
import { LetsTalk } from "@/components/sections/HomeFooter";
import Recognitions from "@/components/sections/Recognitions";
import { industries } from "./industries";
import home from "@/components/sections/HomeSections.module.css";
import styles from "./Industries.module.css";

export const metadata: Metadata = {
  title: "Custom App, Software, and Web Development for Your Business",
  description: "Tailored Solutions for Diverse Industries. Discover Goji Labs' expertise in various verticals.",
};

const reel = { src: "/media/CaseStudiesPage_fin_v1.mp4", poster: "/media/CaseStudiesPage_fin_v1.webp", width: 1440, height: 700 };

export default function IndustriesPage() {
  return (
    <DirectoryPage>
      <DirectoryHero
        heading="We Scale Enterprises Across Industries."
        intro="We’ve shipped products across 20+ industries. In each project, we dive into domain expertise to operate at the highest level and deliver on business outcomes."
      />

      <DirectoryReel className={styles.reel} video={reel} label="Goji Labs clients and case study highlights" />

      <section aria-label="Industries" className={`${home.wide} ${styles.directory}`}>
        <ul id="industries-list" className={styles.grid}>
          {industries.map((industry) => (
            <li key={industry.href}><DirectoryCard item={industry} tile /></li>
          ))}
        </ul>
      </section>

      <Recognitions />
      <LetsTalk />
    </DirectoryPage>
  );
}
