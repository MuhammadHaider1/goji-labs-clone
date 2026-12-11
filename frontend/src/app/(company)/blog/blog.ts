import archive from "./blogArchive.json";

export type BlogPost = (typeof archive)[number];

export const blogMetadata = {
  title: "The Top Software & Mobile App Development Blog",
  description: "Goji Labs is the top software & mobile app development agency for enterprise, mid-market, and entrepreneurs seeking advice on mobile apps, software, UX/UI product design, and product strategy.",
};

export const categoryLabels: Readonly<Record<string, string>> = {
  "ai-product-development": "AI Product Development",
  "business-tips": "Business Tips",
  edtech: "EdTech",
  fintech: "FinTech",
  healthcare: "Healthcare",
  "mobile-app-development": "Mobile App Development",
  nonprofit: "Nonprofit",
  press: "Press",
  "product-strategy": "Product Strategy",
  saas: "SaaS",
  social: "Social",
  "software-development": "Software Development",
  technology: "Technology",
  "ui-ux-design": "UI/UX Design",
  "web-development": "Web Development",
};

const postsBySlug = new Map(archive.map((post) => [post.slug, post]));
export function blogPostParams() {
  return archive.map(({ slug }) => ({ slug }));
}

export function getBlogPost(slug: string) {
  return postsBySlug.get(slug);
}

export const spotlight = [
  "the-benefits-of-custom-healthcare-software-development",
  "goji-labs-emerges-triumphant-in-the-2024-ny-product-design-awards",
  "5-leading-saas-products-to-know-about",
].map(getBlogPost).filter((post) => post !== undefined);

const dateFormat = new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" });
export function formatPostDate(date: string) {
  return dateFormat.format(new Date(date));
}

export function archiveHref(category = "", page = 1, search = "") {
  const base = category ? `/blog/category/${category}` : "/blog";
  const path = page > 1 ? `${base}/page/${page}` : base;
  return search ? `${path}?${new URLSearchParams({ s: search })}` : path;
}

export function getBlogPosts(category: string, search = "") {
  const terms = search.toLowerCase().split(/\s+/).filter(Boolean);
  return archive.filter((post) => {
    if (category && !post.categories.includes(category)) return false;
    if (!terms.length) return true;
    const text = [post.title, post.excerpt, post.author, ...post.categories.map((slug) => categoryLabels[slug])].join(" ").toLowerCase();
    return terms.every((term) => text.includes(term));
  });
}

const pageSize = 9;
export function getArchivePage(category: string, page: number, search: string) {
  const matches = getBlogPosts(category, search);
  return {
    posts: matches.slice((page - 1) * pageSize, page * pageSize),
    count: matches.length,
    pages: Math.max(1, Math.ceil(matches.length / pageSize)),
  };
}
