import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Arrow from "@/components/sections/Arrow";
import DirectoryPage, { DirectoryHero } from "@/components/sections/DirectoryPage";
import { LetsTalk } from "@/components/sections/HomeFooter";
import LoopingVideo from "@/components/sections/LoopingVideo";
import Recognitions from "@/components/sections/Recognitions";
import useCases from "./useCases.json";
import directory from "@/components/sections/DirectoryPage.module.css";
import styles from "./UseCases.module.css";

export const metadata: Metadata = {
  title: { absolute: "Use Cases | How We’ve Driven Success for Clients Across Industries" },
  description: "Dive into real-world use cases showcasing how our product strategy, design and development services delivered measurable impact across AI, eCommerce, Entertainment, Real Estate and more.",
};

const reel = { src: "/media/CaseStudiesPage_Hero_v1.2.mp4", poster: "/media/CaseStudiesPage_Hero_v1.2.webp", width: 750, height: 300 };

export default function UseCasesPage() {
  return (
    <DirectoryPage>
      <DirectoryHero
        heading={<>We Drive Business Outcomes<span>.</span></>}
        intro="Explore how Goji Labs helps companies unlock growth, reduce risk, and bring clarity to complex product challenges, from scaling revenue to rebuilding platforms with purpose."
      >
        <LoopingVideo video={reel} label="Goji Labs client highlights" />
      </DirectoryHero>

      <section className={directory.inner} aria-label="Use cases">
        <ul className={styles.grid}>
          {useCases.map(({ slug, title, summary }) => (
            <li key={slug}>
              <Link href={`/use-cases/${slug}`} className={styles.card} target="_blank" rel="noopener noreferrer"
                prefetch={false} aria-label={`Read more about ${title} (opens in a new tab)`}>
                <picture className={styles.art}>
                  <source media="(max-width: 781px)" srcSet={`/use-cases/${slug}-mobile.webp`} />
                  <Image src={`/use-cases/${slug}.webp`} alt="" width={1536} height={778} unoptimized />
                </picture>
                <div className={styles.copy}>
                  <h2>{title}</h2>
                  <p>{summary}</p>
                  <span className={styles.action}>Learn more <Arrow /></span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <Recognitions />
      <LetsTalk />
    </DirectoryPage>
  );
}
