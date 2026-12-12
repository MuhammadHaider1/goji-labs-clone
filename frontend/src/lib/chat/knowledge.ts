import "server-only";
import faqTopics from "@/app/(company)/about/faq/questions.json";
import blogPosts from "@/data/blog/blogArchive.json";
import { categoryLabels } from "@/data/blog/posts";
import industryLabels from "@/data/industryLabels.json";
import { serviceCategories } from "@/data/serviceCategories";
import caseStudyArchive from "@/data/work/caseStudyArchive.json";
import caseStudyDetails from "@/data/work/caseStudyDetails.json";

export type DocKind = "faq" | "service" | "case-study" | "blog" | "page";

export type Doc = {
  id: string;
  kind: DocKind;
  title: string;
  href: string;
  text: string;
  /** The sentence or two shown to a visitor; text stays richer for matching. */
  answer: string;
  /** Extra terms used for matching but never shown in an answer. */
  keywords?: string;
  /** A short human label for the source type, used in suggested follow-ups. */
  label: string;
};

export type SearchResult = {
  doc: Doc;
  score: number;
  /** How many distinct query terms the document covers. */
  hits: number;
  /** Query terms found in the document, in query order. */
  terms: string[];
  /** Whether at least one query term appears in the document title. */
  titleHit: boolean;
};

const industryAliases: Record<string, string> = {
  "Artificial Intelligence": "ai artificial intelligence machine learning",
  "Community & Social Media": "social media community networking dating",
  "eCommerce & Retail": "ecommerce e-commerce retail shopping commerce",
  "Education": "education edtech learning classroom",
  "Energy & Sustainability": "energy sustainability cleantech climate",
  "Finance & Blockchain": "fintech finance financial services banking blockchain payments",
  "Government & Public Sector": "government public sector civic agencies",
  "Healthcare & Fitness": "healthcare health medical wellness fitness clinical",
  "Human Resources & Recruiting": "hr human resources recruiting hiring talent",
  "Legal & Regulation Tech": "legal regulation compliance safety",
  "Logistics & Transportation": "logistics transportation supply chain fleet",
  "Media & Entertainment": "media entertainment streaming video music",
  "Nonprofit": "nonprofit non-profit charity mission",
  "Real Estate": "real estate property housing",
  "Travel & Hospitality": "travel hospitality tourism hotel restaurant",
};

const kindLabels: Record<DocKind, string> = {
  faq: "FAQ",
  service: "service",
  "case-study": "case study",
  blog: "article",
  page: "page",
};

const stopWords = new Set([
  "a", "about", "after", "again", "all", "also", "am", "an", "and", "any", "are", "as", "at", "be", "been",
  "before", "being", "but", "by", "can", "could", "did", "do", "does", "doing", "done", "for", "from", "get",
  "got", "had", "has", "have", "having", "he", "her", "here", "him", "his", "how", "i", "if", "in", "into",
  "is", "it", "its", "just", "know", "let", "like", "me", "more", "most", "my", "need", "no", "not", "now",
  "of", "on", "one", "only", "or", "our", "out", "please", "so", "some", "tell", "than", "that", "the",
  "their", "them", "then", "there", "these", "they", "thing", "this", "those", "to", "too", "up", "us",
  "use", "very", "want", "was", "we", "were", "what", "when", "where", "which", "while", "who", "why",
  "will", "with", "would", "you", "your", "show", "find", "looking", "see", "give", "browse", "check",
  "explain", "describe", "overview",
]);

function stem(term: string) {
  if (term.endsWith("ies") && term.length > 4) return `${term.slice(0, -3)}y`;
  if (term.endsWith("sses")) return term.slice(0, -2);
  if (term.endsWith("s") && !term.endsWith("ss") && term.length > 3) return term.slice(0, -1);
  return term;
}

function terms(input: string) {
  return input
    .toLowerCase()
    .replaceAll("’", "'")
    .split(/[^a-z0-9]+/)
    .filter((term) => term.length > 1 && !stopWords.has(term))
    .map(stem);
}

function normalize(input: string) {
  return ` ${input.toLowerCase().replaceAll("’", "'").replace(/[^a-z0-9]+/g, " ").trim()} `;
}

function expandQuery(question: string) {
  const query = question.toLowerCase();
  const additions: string[] = [];
  if (/\b(design|ux|ui|usability|research)\b/.test(query)) additions.push("UI UX design services");
  if (/\b(ai|artificial intelligence|machine learning|llms?|chatbots?|automation)\b/.test(query)) additions.push("AI product development services");
  if (/\b(mobile|ios|android|apps?|software|web|platform)\b/.test(query)) additions.push("app software development services");
  if (/\b(strategy|roadmaps?|discovery|mvp|product management)\b/.test(query)) additions.push("product strategy services");
  if (/\b(shipped|built|launched|clients?|portfolio|case stud(y|ies))\b/.test(query)) additions.push("case studies portfolio");
  return [question, ...additions].join(" ");
}

function trimProse(input: string) {
  return input.replace(/\s+/g, " ").trim();
}

function plainBlogText() {
  // Only titles and excerpts are indexed. Full articles stay out of the bundle so
  // the assistant recommends the published page instead of paraphrasing it.
  return blogPosts.map((post): Doc => {
    const categories = post.categories.map((slug) => categoryLabels[slug]).filter(Boolean).join(", ");
    return {
      id: `blog:${post.slug}`,
      kind: "blog",
      title: post.title,
      href: `/blog/${post.slug}`,
      text: trimProse(`${post.excerpt} Topics: ${categories}.`),
      answer: post.excerpt,
      label: kindLabels.blog,
    };
  });
}

function collectDetailText(value: unknown, output: string[]) {
  if (typeof value === "string") {
    const text = trimProse(value);
    if (text.length < 24) return;
    if (/^(https?:\/\/|\/|#)/i.test(text)) return;
    if (/\.(webp|png|jpe?g|svg|gif|mp4|webm)$/i.test(text)) return;
    output.push(text);
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((item) => collectDetailText(item, output));
    return;
  }
  if (value && typeof value === "object") {
    Object.values(value).forEach((item) => collectDetailText(item, output));
  }
}

function detailText(href: string) {
  const detail = (caseStudyDetails.studies as Record<string, { sections?: unknown }>)[href];
  if (!detail?.sections) return "";
  const parts: string[] = [];
  collectDetailText(detail.sections, parts);
  return parts.join(" ").slice(0, 2200);
}

function buildDocs(): Doc[] {
  const docs: Doc[] = [];

  for (const topic of faqTopics) {
    for (const item of topic.questions) {
      docs.push({
        id: `faq:${item.id}`,
        kind: "faq",
        title: item.question,
        href: `/about/faq#${item.id}`,
        text: trimProse(item.answer),
        answer: trimProse(item.answer),
        keywords: topic.label,
        label: kindLabels.faq,
      });
    }
  }

  for (const category of serviceCategories) {
    const offerings = category.offerings.map((offering) => `${offering.label}: ${offering.description}`).join(" ");
    docs.push({
      id: `service:${category.href}`,
      kind: "service",
      title: `${category.label} services`,
      href: category.href,
      text: trimProse(`${category.intro} ${category.description} ${offerings}`),
      answer: trimProse(`${category.intro} ${category.description}`),
      label: kindLabels.service,
    });
    for (const offering of category.offerings) {
      docs.push({
        id: `service:${offering.href}`,
        kind: "service",
        title: offering.label,
        href: offering.href,
        text: trimProse(`${offering.description} Part of ${category.label}.`),
        answer: trimProse(offering.description),
        label: kindLabels.service,
      });
    }
  }

  const services = caseStudyArchive.services as Record<string, string>;
  for (const study of caseStudyArchive.studies) {
    const serviceNames = study.services.map((slug) => services[slug]).filter(Boolean).join(", ");
    const tags = study.tags.map((tag) => tag.label).join(", ");
    const metrics = study.metrics.map((metric) => `${metric.value} ${metric.copy}`).join(", ");
    const industries = study.industries
      .map((slug) => (industryLabels as Record<string, string>)[slug])
      .filter(Boolean)
      .join(", ");
    docs.push({
      id: `case:${study.href}`,
      kind: "case-study",
      title: study.label,
      href: study.href,
      text: trimProse(
        `${study.description} Industry: ${study.primaryIndustry} ${industries}. ${industryAliases[study.primaryIndustry] ?? ""} Services: ${serviceNames}. ${tags}. ${metrics}. ${detailText(study.href)}`,
      ),
      answer: trimProse(`${study.description} Goji's work covered ${serviceNames}.${metrics ? ` Results included ${metrics}.` : ""}`),
      keywords: "case study portfolio client work project",
      label: kindLabels["case-study"],
    });
  }

  docs.push(...plainBlogText());

  docs.push(
    {
      id: "page:about",
      kind: "page",
      title: "About Goji Labs",
      href: "/about",
      text: trimProse(
        "Goji Labs is a strategy-led digital product agency founded in 2014. Offices are in Los Angeles and New York, with a remote-first team of 70+ people across 14 countries. Goji has launched more than 500 products supporting over 25 million users, and has been named to the Inc. 5000 list three years in a row.",
      ),
      answer: "Goji Labs is a strategy-led digital product agency founded in 2014, headquartered in Los Angeles with an office in New York and a remote-first team across 14 countries. We have launched more than 500 products supporting over 25 million users.",
      label: kindLabels.page,
    },
    {
      id: "page:contact",
      kind: "page",
      title: "Contact and booking",
      href: "/book-a-call",
      text: trimProse(
        "You can book a call through this site at /book-a-call. The team can also be reached by email. Goji Labs is headquartered in Los Angeles, California and works with clients across the United States and internationally.",
      ),
      answer: "You can book a call through this site, or email the team directly. Goji Labs is headquartered in Los Angeles, California and works with clients across the United States and internationally.",
      label: kindLabels.page,
    },
  );

  return docs;
}

type Index = {
  docs: Doc[];
  frequencies: Map<string, number>[];
  lengths: number[];
  averageLength: number;
  titleTerms: Set<string>[];
  normalizedTitle: string[];
  normalizedText: string[];
};

let index: Index | undefined;

function getIndex(): Index {
  if (index) return index;
  const docs = buildDocs();
  const frequencies = docs.map((doc) => {
    const counts = new Map<string, number>();
    for (const term of terms(`${doc.title} ${doc.keywords ?? ""} ${doc.text}`)) {
      counts.set(term, (counts.get(term) ?? 0) + 1);
    }
    return counts;
  });
  const lengths = frequencies.map((counts) => {
    let total = 0;
    for (const count of counts.values()) total += count;
    return total;
  });
  index = {
    docs,
    frequencies,
    lengths,
    averageLength: Math.max(1, lengths.reduce((total, length) => total + length, 0) / Math.max(1, docs.length)),
    titleTerms: docs.map((doc) => new Set(terms(doc.title))),
    normalizedTitle: docs.map((doc) => normalize(doc.title)),
    normalizedText: docs.map((doc) => normalize(`${doc.title} ${doc.text}`)),
  };
  return index;
}

export function findNamedDoc(question: string): Doc | undefined {
  const query = normalize(question);
  if (query.trim().length < 3) return undefined;
  const { docs, normalizedTitle } = getIndex();
  for (let i = 0; i < docs.length; i += 1) {
    const title = normalizedTitle[i].trim();
    if (title.length < 3) continue;
    if (query.includes(normalizedTitle[i])) return docs[i];
  }
  return undefined;
}

export function searchKnowledge(question: string, options: { kind?: DocKind; limit?: number } = {}): SearchResult[] {
  const queryTerms = [...new Set(terms(expandQuery(question)))];
  if (!queryTerms.length) return [];
  const { docs, frequencies, lengths, averageLength, titleTerms, normalizedTitle, normalizedText } = getIndex();
  const scored = docs.map(() => 0);
  const matched: string[][] = docs.map(() => []);
  const titleHits = docs.map(() => false);
  const documentCount = docs.length;
  const k1 = 1.25;
  const b = 0.7;

  for (const term of queryTerms) {
    let documentFrequency = 0;
    for (const counts of frequencies) if (counts.has(term)) documentFrequency += 1;
    if (!documentFrequency) continue;
    const idf = Math.log(1 + (documentCount - documentFrequency + 0.5) / (documentFrequency + 0.5));
    for (let i = 0; i < docs.length; i += 1) {
      const count = frequencies[i].get(term);
      if (!count) continue;
      const length = lengths[i];
      scored[i] += idf * ((count * (k1 + 1)) / (count + k1 * (1 - b + (b * length) / averageLength)));
      const inTitle = titleTerms[i].has(term);
      if (inTitle) {
        scored[i] += idf * 1.2;
        titleHits[i] = true;
      }
      matched[i].push(term);
    }
  }

  const normalizedQuery = normalize(question);
  for (let i = 0; i < docs.length; i += 1) {
    if (scored[i] === 0) continue;
    if (normalizedQuery.trim().length > 2 && normalizedText[i].includes(normalizedQuery)) scored[i] += 4;
    else if (normalizedTitle[i].includes(normalizedQuery)) scored[i] += 2;
  }

  const ranked = docs
    .map((doc, i): SearchResult => ({ doc, score: scored[i], hits: matched[i].length, terms: matched[i], titleHit: titleHits[i] }))
    .filter(({ score }) => score > 0)
    .sort((a, b2) => b2.score - a.score);

  const filtered = options.kind ? ranked.filter(({ doc }) => doc.kind === options.kind) : ranked;
  return (filtered.length ? filtered : ranked).slice(0, options.limit ?? 6);
}

/**
 * A keyword match alone is not an answer. A confident result either covers two or
 * more query terms, or covers one term that names the document itself ("What is NPS?").
 * This keeps unrelated questions from surfacing a coincidental blog excerpt.
 */
export function isConfidentMatch(result: SearchResult | undefined): result is SearchResult {
  if (!result) return false;
  if (result.hits >= 2) return true;
  if (result.hits !== 1) return false;
  const [term] = result.terms;
  return result.titleHit && term.length >= 3 && !/^\d+$/.test(term);
}

export function relatedFollowUps(doc: Doc | undefined): string[] {
  if (!doc) return ["Explore Goji's services", "Browse case studies", "Talk to a person"];
  if (doc.kind === "case-study") return ["Explore more case studies", "What services does Goji offer?", "Talk to a person"];
  if (doc.kind === "service") return ["Show me related case studies", "How do I start a project?", "Talk to a person"];
  if (doc.kind === "blog") return ["Browse the blog", "What services does Goji offer?", "Talk to a person"];
  return ["Explore Goji's services", "Browse case studies", "Talk to a person"];
}
