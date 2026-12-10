import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import DirectoryPage from "@/components/sections/DirectoryPage";
import directory from "@/components/sections/DirectoryPage.module.css";
import CategoryFilters from "../../_components/CategoryFilters";
import topics from "./questions.json";
import styles from "./Faq.module.css";

export const faqMetadata: Metadata = {
  title: { absolute: "FAQs | Goji Labs Product Development Agency" },
  description: "Get the answers to your questions about app development for mobile and web, UX and UI design and implementation, and digital product strategy.",
};

const categories = [{ slug: "", label: "All" }, ...topics.map(({ slug, label }) => ({ slug, label }))];
const faqPath = "/about/faq";

function filterHref(category = "", search = "") {
  const path = category ? `${faqPath}/category/${category}` : faqPath;
  const query = search ? `?${new URLSearchParams({ s: search })}` : "";
  return `${path}${query}#faq-search`;
}

function normalizeSearch(text: string) {
  return text.toLowerCase().replaceAll("’", "'");
}

function matchingTopics(category: string, search: string) {
  const selected = category ? topics.filter(({ slug }) => slug === category) : topics;
  if (!search) return selected;

  const terms = normalizeSearch(search).split(/\s+/);
  return selected.map((topic) => ({
    ...topic,
    questions: topic.questions.filter(({ question, answer }) => {
      const text = normalizeSearch(`${question} ${answer}`);
      return terms.every((term) => text.includes(term));
    }),
  })).filter(({ questions }) => questions.length > 0);
}

type Props = { category?: string; query: { category?: string | string[]; s?: string | string[] } };

export default function FaqDirectory({ category = "", query }: Props) {
  const search = typeof query.s === "string" ? query.s.trim() : "";
  const active = query.category ?? category;
  if (typeof active !== "string" || !categories.some(({ slug }) => slug === active)) notFound();
  if (query.category !== undefined) redirect(filterHref(active, search));

  const choices = categories.map(({ slug, label }) => ({ slug, label, href: filterHref(slug, search) }));
  const results = matchingTopics(category, search);
  const visibleQuestions = results.flatMap(({ questions }) => questions);
  const schema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: visibleQuestions.map(({ id, question, answer }) => ({
      "@type": "Question", "@id": `${faqPath}#${id}`, name: question,
      acceptedAnswer: { "@type": "Answer", text: answer },
    })),
  };

  return (
    <DirectoryPage>
      <header className={styles.hero}>
        <div className={directory.inner}>
          <div className={directory.copy}>
            <h1 id="h-page-title">FAQ: The Questions You Really Meant to Ask<span>.</span></h1>
            <p>You’ve got questions. We’ve got answers. Whether you’re curious about how we work, what we charge, or why we do things the way we do, this is your go-to. Honest answers that help you understand how Goji Labs builds digital products the right way.</p>
          </div>
        </div>
      </header>

      <div className={`${directory.inner} ${styles.directory}`}>
        <Form id="faq-search" role="search" action={filterHref(category)} className={styles.search} prefetch={false}>
          <input key={search} type="search" name="s" aria-label="Search frequently asked questions" defaultValue={search} />
          <button type="submit" aria-label="Search">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <circle cx="10.5" cy="10.5" r="7.5" /><path d="m16 16 5.5 5.5" />
            </svg>
          </button>
          {search && <Link href={filterHref(category)} aria-label="Clear search">×</Link>}
        </Form>
        <CategoryFilters key={`${category}:${search}`} section="FAQ" choices={choices} active={category} search={search} clearHref={filterHref()} />

        {search && <p className={styles.searchHeading}>Search results for: <strong>{search}</strong></p>}
        <p role="status" className="sr-only">{visibleQuestions.length} {visibleQuestions.length === 1 ? "question" : "questions"}.</p>
        <div id="faq-list" className={styles.topics}>
          {results.map(({ slug, headingId, label, questions }) => (
            <section id={slug} key={slug} aria-labelledby={headingId}>
              <h2 id={headingId}>{label}</h2>
              <div className={styles.questions}>
                {/* An answer's URL fragment can open its native disclosure before hydration. */}
                {questions.map(({ id, question, answer }) => (
                  <details key={id} name="faq" suppressHydrationWarning>
                    <summary>
                      <h3>{question}</h3>
                      <svg width="48" height="48" viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
                        <path d="M4.375 14h19.25" /><path d="M14 4.375v19.25" />
                      </svg>
                    </summary>
                    <p id={id}>{answer}</p>
                  </details>
                ))}
              </div>
            </section>
          ))}
          {!results.length && <p className={styles.empty}>No questions found. Try another search or <Link href={filterHref()}>browse all questions</Link>.</p>}
        </div>
      </div>
      {results.length > 0 && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />}
    </DirectoryPage>
  );
}
