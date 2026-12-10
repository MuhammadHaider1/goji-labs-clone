import type { Metadata } from "next";
import Image from "next/image";
import Arrow from "@/components/sections/Arrow";
import DirectoryPage from "@/components/sections/DirectoryPage";
import { LetsTalk } from "@/components/sections/HomeFooter";
import Recognitions from "@/components/sections/Recognitions";
import directory from "@/components/sections/DirectoryPage.module.css";
import CareersArtwork from "./CareersArtwork";
import styles from "./Careers.module.css";

export const metadata: Metadata = {
  title: { absolute: "Careers at Goji Labs | Join Our Team of Product Innovators" },
  description: "Explore exciting career opportunities at Goji Labs. Join a dynamic team that builds intuitive digital products, fosters growth, values creativity, and works in a collaborative, remote-friendly environment. Discover roles and apply today.",
};

const perks = [
  { icon: "coins", label: "Competitive Salary" },
  { icon: "trophy", label: "Annual Bonus" },
  { icon: "globe", label: "100% Remote" },
  { icon: "calendar", label: "Unlimited Paid Vacation" },
  { icon: "officechair", label: "$500 Home Office Stipend" },
  { icon: "heartbeat", label: "Health Benefits Package*" },
  { icon: "piggybank", label: "401k Match*" },
  { icon: "boxarrowdown", label: "$100 Monthly HSA Contribution*" },
];

function JobBoardLink({ children }: { children: string }) {
  return (
    <a className={styles.jobLink} href="https://careers.gojilabs.com/" target="_blank" rel="noopener noreferrer">
      {children} <Arrow />
    </a>
  );
}

export default function CareersPage() {
  return (
    <DirectoryPage>
      <header className={styles.hero}>
        <h1>Build the <s aria-hidden="true">Career</s> <span>Life</span><br />You Want With Goji Labs<span>.</span></h1>
        <CareersArtwork name="photo-collage" />
      </header>

      <section className={styles.overview} aria-labelledby="careers-overview">
        <div className={`${directory.inner} ${styles.columns}`}>
          <div>
            <h2 id="careers-overview">At Goji, we’re not just building software—we’re shaping purposeful digital products that move businesses and people forward.</h2>
            <JobBoardLink>View Job Opportunities</JobBoardLink>
          </div>
          <Image src="/careers/overview.webp" alt="" width={750} height={700} unoptimized />
        </div>
      </section>

      <section className={`${directory.inner} ${styles.section}`} aria-labelledby="careers-purpose">
        <h2 id="careers-purpose">Join a Team Building Products That Matter</h2>
        <Image className={styles.teamPhoto} src="/careers/team-building.webp" alt="Colleagues gathering for an outdoor meal at a Goji retreat" width={2400} height={800} unoptimized />
        <div className={`${styles.columns} ${styles.principles}`}>
          <div>
            <h3>Our Vision</h3>
            <p>To shape a world where every digital product is purposeful—rooted in strategy, aligned with human needs, and built to move businesses forward.</p>
          </div>
          <div>
            <h3>Our Value</h3>
            <p>We’re a strategy-led partner that brings clarity to chaos, helps teams move boldly with confidence, and shares in the responsibility of building the right product.</p>
          </div>
        </div>
      </section>

      <section className={`${directory.inner} ${styles.section}`} aria-labelledby="careers-perks">
        <h2 id="careers-perks">Goji Labs Perks</h2>
        <p className={styles.perksIntro}>Find fulfillment, create impact, and build strong relationships.<br />* Some benefits apply only within the United States</p>
        <ul className={styles.perks}>
          {perks.map(({ icon, label }) => (
            <li key={icon}>
              <Image src={`/careers/icon-${icon}.webp`} alt="" width={40} height={40} unoptimized />
              {label}
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.join} aria-labelledby="careers-join">
        <div className={`${directory.inner} ${styles.joinFrame}`}>
          <div className={styles.joinCopy}>
            <h2 id="careers-join">Join Our Team</h2>
            <p>Find fulfillment, create lasting impact, and build<br />strong relationships with people that care.</p>
            <JobBoardLink>View All Job Openings</JobBoardLink>
          </div>
          <CareersArtwork name="join-team" />
        </div>
      </section>

      <section className={`${directory.inner} ${styles.section}`} aria-labelledby="careers-remote">
        <div className={styles.columns}>
          <h2 id="careers-remote">We’re a 100%<br />Remote Company</h2>
          <p>Talent doesn’t have borders. No matter where your market is, we’ve got the coverage.</p>
        </div>
        <div className={styles.gallery}>
          <div className={styles.photoPairs}>
            <div>
              <Image src="/about/team.webp" alt="Three teammates working together on a laptop" width={610} height={587} unoptimized />
              <Image src="/about/game-night.webp" alt="The team playing a board game" width={995} height={587} unoptimized />
            </div>
            <div>
              <Image src="/careers/retreat.webp" alt="Teammates posing together on a hillside" width={802} height={535} unoptimized />
              <Image src="/about/restaurant.webp" alt="An outdoor working session at a restaurant" width={802} height={535} unoptimized />
            </div>
          </div>
          <Image src="/about/poolside.webp" alt="A teammate working poolside in Cuernavaca" width={761} height={1142} unoptimized />
        </div>
      </section>

      <Recognitions />
      <LetsTalk />
    </DirectoryPage>
  );
}
