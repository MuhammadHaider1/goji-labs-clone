import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Arrow from "@/components/sections/Arrow";
import DirectoryPage from "@/components/sections/DirectoryPage";
import directory from "@/components/sections/DirectoryPage.module.css";
import { bookingCta } from "@/data/gojiData";
import content from "./useCaseArticles.json";
import styles from "./Article.module.css";

export const dynamicParams = false;

const articles = new Map(Object.entries(content));

export function generateStaticParams() {
  return Array.from(articles.keys(), (slug) => ({ slug }));
}

function getArticle(slug: string) {
  const article = articles.get(slug);
  if (!article) notFound();
  return article;
}

export async function generateMetadata({ params }: PageProps<"/use-cases/[slug]">): Promise<Metadata> {
  const { pageTitle, description } = getArticle((await params).slug);
  return { title: { absolute: pageTitle }, description };
}

type Metric = { value: string; label: string };

function Metrics({ metrics }: { metrics: Metric[] }) {
  return (
    <dl className={styles.metrics}>
      {metrics.map(({ value, label }) => (
        <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
      ))}
    </dl>
  );
}

type Section = {
  id: string; label: string; title: string; intro: string;
  metrics?: Metric[];
  items: { title: string; copy: string }[];
};

function ArticleSection({ section }: { section: Section }) {
  const List = section.id === "uc-approach" ? "ol" : "ul";
  return (
    <section id={section.id} className={styles.section} data-section={section.id} aria-labelledby={`${section.id}-title`}>
      <div className={directory.inner}>
        <header className={styles.heading}>
          <span>{section.label}</span>
          <h2 id={`${section.id}-title`}>{section.title}</h2>
          <p>{section.intro}</p>
        </header>
        {section.metrics && <><Metrics metrics={section.metrics} /><h3 className={styles.subheading}>Common Issues</h3></>}
        <List className={styles.items}>
          {section.items.map(({ title, copy }) => (
            <li key={title}>
              {section.metrics ? <h4>{title}</h4> : <h3>{title}</h3>}
              <p>{copy}</p>
            </li>
          ))}
        </List>
      </div>
    </section>
  );
}

export default async function UseCaseArticle({ params }: PageProps<"/use-cases/[slug]">) {
  const { slug } = await params;
  const article = getArticle(slug);

  return (
    <DirectoryPage>
      <article className={styles.article}>
        <header className={styles.hero}>
          <div className={directory.inner}>
            <div className={styles.heroGrid}>
              <div>
                <Link href="/use-cases" className={styles.back}><Arrow direction="left" />Back to All Use Cases</Link>
                <h1>{article.title.replace(/\.$/, "")}<span>.</span></h1>
                <p>{article.intro}</p>
                <div className={styles.actions}>
                  <Link href={bookingCta.href}>Tell Us What You’re Building <Arrow /></Link>
                  <a href="#uc-approach">See Our Approach</a>
                </div>
              </div>
              <Image className={styles.heroArt} src={`/use-cases/${slug}-hero.webp`} width={1000} height={1040} alt="" loading="eager" unoptimized />
            </div>
            <Metrics metrics={article.metrics} />
          </div>
        </header>

        {article.sections.map((section) => <ArticleSection key={section.id} section={section} />)}

        <section className={`${styles.faq} ${directory.inner}`} aria-labelledby="h-questions-amp-answers">
          <h2 id="h-questions-amp-answers">Questions<br /><span>&amp;</span> Answers</h2>
          <div className={styles.questions}>
            {article.questions.map(({ question, answer }) => (
              <details key={question} name="faq">
                <summary>{question}</summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </section>
      </article>
    </DirectoryPage>
  );
}
