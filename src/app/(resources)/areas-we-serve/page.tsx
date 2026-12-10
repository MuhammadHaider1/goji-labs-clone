import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Arrow from "@/components/sections/Arrow";
import DirectoryPage from "@/components/sections/DirectoryPage";
import LoopingVideo from "@/components/sections/LoopingVideo";
import Marquee from "@/components/sections/Marquee";
import { bookingCta } from "@/data/gojiData";
import directory from "@/components/sections/DirectoryPage.module.css";
import { cities, cityRows, strengths } from "./locations";
import styles from "./Locations.module.css";

export const metadata: Metadata = {
  title: { absolute: "Areas We Serve" },
  description: "Explore the 11 U.S. markets where Goji Labs helps companies design, build, and scale digital products.",
};

const skyline = { src: "/locations/cities.mp4", poster: "/locations/cities.webp", width: 1300, height: 1000 };

export default function LocationsPage() {
  return (
    <DirectoryPage>
      <header className={styles.hero}>
        <div className={`${directory.inner} ${styles.heroGrid}`}>
          <div className={directory.copy}>
            <h1>Product Strategy, Design &amp; Development in Every Market<span>.</span></h1>
            <p>We build intuitive, scalable products for companies across the U.S. in 11 major markets combining strategic thinking, technical execution, and market understanding, no matter where you’re located.</p>
          </div>
          <div className={styles.skyline}><LoopingVideo video={skyline} label="Illustrated skylines of the cities Goji Labs serves" /></div>
        </div>
      </header>

      <section className={styles.where} aria-labelledby="h-where-we-work">
        <div className={directory.inner}>
          <div className={styles.whereIntro}>
            <h2 id="h-where-we-work">Where We Work</h2>
            <p>We collaborate with companies across the U.S. from early-stage disruptors and social impact organizations to established enterprises. While our work is digital and remote in nature, our understanding of regional markets helps us build products that resonate with real users, meet regulatory standards, and scale sustainably.</p>
          </div>
          {cityRows.map((row) => (
            <Marquee key={row[0]} className={styles.cityRow}>
              {() => (
                <ul className={styles.badges}>
                  {row.map((slug) => (
                    <li key={slug}>
                      <Image src={`/locations/states/${cities[slug].state}.webp`} alt="" width={86} height={48} unoptimized />
                      {cities[slug].name}
                    </li>
                  ))}
                </ul>
              )}
            </Marquee>
          ))}
        </div>
      </section>

      <section className={`${directory.inner} ${styles.insights}`} aria-labelledby="h-local-insight">
        <div className={styles.insightIntro}>
          <h2 id="h-local-insight">The Value of Local Insight, Powered by Global Expertise</h2>
          <div className={styles.insightCopy}>
            <p>Even with remote collaboration, location still matters to our partners. Industry clusters, user behaviors, compliance requirements, and growth dynamics differ from city to city.</p>
            <Link href={bookingCta.href} className={styles.book}>Schedule Free Discovery Call <Arrow /></Link>
          </div>
        </div>
        <ul className={styles.strengths}>
          {strengths.map(({ heading, description }) => (
            <li key={heading}><h3>{heading}</h3><p>{description}</p></li>
          ))}
        </ul>
      </section>

      <section className={`${directory.inner} ${styles.work}`} aria-labelledby="h-work-by-location">
        <h2 id="h-work-by-location">Work by Location</h2>
        <ul className={styles.cards}>
          {Object.entries(cities).map(([slug, { name, description }]) => (
            <li key={slug}>
              <a className={styles.card} href={`https://gojilabs.com/${slug}-app-development/`} aria-labelledby={`h-${slug}`}>
                <div className={styles.cardImage}>
                  <Image src={`/locations/${slug}.webp`} alt="" width={1160} height={640} unoptimized />
                  <Image src={`/locations/${slug}-hover.webp`} alt="" width={1160} height={640} unoptimized />
                </div>
                <h3 id={`h-${slug}`}>{name}</h3>
                <p>{description}</p>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </DirectoryPage>
  );
}
