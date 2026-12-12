import type { Metadata } from "next";
import DirectoryPage from "@/components/sections/DirectoryPage";
import { LetsTalk } from "@/components/layout/SiteFooter";
import LoopingVideo from "@/components/ui/LoopingVideo";
import directory from "@/components/sections/DirectoryPage.module.css";
import CategoryFilters from "../../_components/CategoryFilters";
import Newsletter from "../../_components/Newsletter";
import { archiveHref } from "@/lib/archiveHref";
import { categoryLabels, guidesForCategory } from "../guides";
import GuideResults from "./GuideResults";
import styles from "../Guides.module.css";

export const guideMetadata: Metadata = {
  title: { absolute: "Guides | Expert Insights on Product Strategy, Development & Growth" },
  description: "Access our comprehensive guides on product strategy consulting, agile software development, UX research, and digital product launch. Designed for founders, CTOs and consulting agencies looking to scale with confidence.",
};

const choices = Object.entries({ "": "All", ...categoryLabels }).map(([slug, label]) => ({
  slug, label, href: `${archiveHref("/guides", slug)}#guides-filters`,
}));
const heroVideo = { src: "/guides/hero.mp4", poster: "/guides/hero-poster.webp", width: 1100, height: 610 };

export default function GuideArchive({ category = "", page = 1 }: { category?: string; page?: number }) {
  return (
    <DirectoryPage>
      <header className={styles.hero}>
        <div className={`${directory.inner} ${styles.intro}`}>
          <div>
            <h1>Smart Answers for Big Product Questions<span>.</span></h1>
            <p>If you’re planning a build, a redesign, or a much-needed product audit, you’re in the right place. These guides help teams cut through uncertainty and make better product decisions earlier.</p>
          </div>
          <LoopingVideo video={heroVideo} label="Illustrated previews of the guide topics" />
        </div>
      </header>
      <section className={`${directory.inner} ${styles.archive}`} aria-labelledby="guides-title">
        <h2 className="sr-only" id="guides-title">Guides</h2>
        <CategoryFilters key={category} section="Guides" choices={choices} active={category} />
        <GuideResults key={`${category}:${page}`} guides={guidesForCategory(category)} category={category} page={page} />
      </section>
      <Newsletter />
      <LetsTalk />
    </DirectoryPage>
  );
}
