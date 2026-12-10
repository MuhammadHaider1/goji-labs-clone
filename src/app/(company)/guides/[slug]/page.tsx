import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Arrow from "@/components/sections/Arrow";
import DirectoryPage from "@/components/sections/DirectoryPage";
import directory from "@/components/sections/DirectoryPage.module.css";
import Newsletter from "../../_components/Newsletter";
import GuideCard from "../_components/GuideCard";
import archive from "../guideArchive.json";
import grid from "../Guides.module.css";
import content from "./guideArticles.json";
import styles from "./Article.module.css";

type Props = PageProps<"/guides/[slug]">;
const articles = new Map(Object.entries(content));
const dateFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

export const dynamicParams = false;
export function generateStaticParams() {
  return archive.map(({ slug }) => ({ slug }));
}

function getArticle(slug: string) {
  const article = articles.get(slug);
  if (!article) notFound();
  return article;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { pageTitle, description } = getArticle((await params).slug);
  return { title: { absolute: pageTitle }, description };
}

export default async function GuidePage({ params }: Props) {
  const { slug } = await params;
  const guide = archive.find((entry) => entry.slug === slug);
  if (!guide) notFound();
  const { date, contents, html } = getArticle(slug);
  const related = archive.filter((entry) => entry.slug !== slug && entry.categories.some((category) => guide.categories.includes(category))).slice(0, 3);

  return (
    <DirectoryPage>
      <article className={directory.inner}>
        <header className={styles.header}>
          <Link href="/guides" className={styles.back}><Arrow />Back to all Guides</Link>
          <h1>{guide.title}</h1>
          <time dateTime={date}>{dateFormat.format(new Date(date))}</time>
        </header>
        <div className={styles.columns}>
          <nav className={styles.contents} aria-labelledby="guide-contents">
            <h2 id="guide-contents">Table of Contents</h2>
            <ol>{contents.map(({ id, label }) => <li key={id}><a href={`#${id}`}>{label}</a></li>)}</ol>
          </nav>
          {/* The local article snapshot contains only allowlisted editorial markup and links. */}
          <div className={styles.prose} dangerouslySetInnerHTML={{ __html: html }} />
        </div>
      </article>
      {related.length > 0 && <section className={`${directory.inner} ${styles.related}`} aria-labelledby="similar-guides">
        <div className={styles.headingRow}>
          <h2 id="similar-guides">Similar Guides</h2>
          <Link href="/guides" className={styles.viewAll}>View All <Arrow /></Link>
        </div>
        <ul className={grid.grid}>{related.map((entry) => <GuideCard key={entry.slug} guide={entry} />)}</ul>
      </section>}
      <Newsletter />
    </DirectoryPage>
  );
}
