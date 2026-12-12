import Form from "next/form";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Fragment } from "react";
import DirectoryPage from "@/components/sections/DirectoryPage";
import { LetsTalk } from "@/components/layout/SiteFooter";
import { categoryLabels, getArchivePage, spotlight } from "@/data/blog/posts";
import { archiveHref } from "@/lib/archiveHref";
import BlogCard from "@/components/blog/BlogCard";
import CategoryFilters from "../../_components/CategoryFilters";
import Newsletter from "../../_components/Newsletter";
import styles from "./Blog.module.css";

type ArchiveLocation = { category: string; page: number; search: string; pages: number };

function SearchArticles({ category, search }: Pick<ArchiveLocation, "category" | "search">) {
  return (
    <Form action={`${archiveHref("/blog", category)}#blog-filters`} role="search" className={styles.search} prefetch={false}>
      <input type="search" name="s" aria-label="Search blog articles" placeholder="Search articles" defaultValue={search} key={search} />
      <button type="submit" aria-label="Search">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><circle cx="10.5" cy="10.5" r="7.5" /><path d="m16 16 5.5 5.5" /></svg>
      </button>
    </Form>
  );
}

function Pagination({ category, page, pages, search }: ArchiveLocation) {
  if (pages <= 1) return null;
  const numbers = Array.from({ length: pages }, (_, i) => i + 1)
    .filter((n) => n <= 2 || n >= pages - 1 || Math.abs(page - n) <= 1);
  const href = (n: number) => `${archiveHref("/blog", category, n, search)}#blog-filters`;
  return (
    <nav className={styles.pagination} aria-label="Posts navigation">
      {page > 1 && <Link href={href(page - 1)} rel="prev" aria-label="Previous page">‹</Link>}
      {numbers.map((n, i) => (
        <Fragment key={n}>
          {i > 0 && n - numbers[i - 1] > 1 && <span aria-hidden="true">…</span>}
          {n === page ? <span aria-current="page" aria-label={`Page ${n}`}>{n}</span> :
            <Link href={href(n)} aria-label={`Page ${n}`} prefetch={false}>{n}</Link>}
        </Fragment>
      ))}
      {page < pages && <Link href={href(page + 1)} rel="next" aria-label="Next page">›</Link>}
    </nav>
  );
}

type ArchiveProps = { category?: string; page?: number; query: Record<string, string | string[] | undefined> };

export default function BlogArchive({ category = "", page = 1, query }: ArchiveProps) {
  const search = typeof query.s === "string" ? query.s.trim() : "";
  // Native GET submissions from the mobile picker use the same archive URLs as links.
  if (typeof query.category === "string") {
    if (query.category && !Object.hasOwn(categoryLabels, query.category)) notFound();
    redirect(`${archiveHref("/blog", query.category, 1, search)}#blog-filters`);
  }
  const { posts, count, pages } = getArchivePage(category, page, search);
  if (page > pages) notFound();
  const choices = Object.entries({ "": "All", ...categoryLabels })
    .filter(([slug]) => slug !== "press" || category === "press")
    .map(([slug, label]) => ({ slug, label, href: `${archiveHref("/blog", slug, 1, search)}#blog-filters` }));

  return (
    <DirectoryPage>
      {category ? (
        <header className={styles.categoryHero}>
          <div className={styles.inner}>
            <h1>{categoryLabels[category]}</h1>
            <p>We’ve helped organizations of all sizes launch, scale, and succeed in their industry. Check out all we do and learn what we can do for you.</p>
            <SearchArticles category={category} search={search} />
          </div>
        </header>
      ) : (
        <header className={styles.hero}>
          <div className={styles.inner}>
            <div className={styles.heroCopy}>
              <h1>Blog</h1>
              <p>Goji Labs is an award-winning software development agency headquartered in Los Angeles. They help companies launch, scale, and rescue digital products by deeply understanding the business outcomes they want to achieve, then delivering what they need to move the needle.</p>
            </div>
          </div>
        </header>
      )}

      <section className={styles.archive} aria-labelledby="blog-articles-title">
        <div className={styles.inner}>
          <h2 className="sr-only" id="blog-articles-title">Blog articles</h2>
          <CategoryFilters key={`${category}:${search}`} section="Blog" choices={choices} active={category} search={search} />
          {search && <div className={styles.resultsHeading}>
            <h2>Search results for: <strong>{search}</strong></h2>
            <Link href={`${archiveHref("/blog", category)}#blog-filters`}>Clear search</Link>
          </div>}
          <p role="status" className="sr-only">{count} {count === 1 ? "article" : "articles"}. Page {page} of {pages}.</p>
          {posts.length ? (
            <div className={styles.grid} id="blog-posts">{posts.map((post) => <BlogCard key={post.slug} post={post} search={search} />)}</div>
          ) : (
            <p className={styles.empty}>No articles found. Try another search or <Link href="/blog#blog-filters">browse all articles</Link>.</p>
          )}
          <div className={styles.archiveFoot}>
            {!category && <SearchArticles category={category} search={search} />}
            <Pagination category={category} page={page} pages={pages} search={search} />
          </div>
        </div>
      </section>

      {!category && <section className={styles.spotlight} aria-labelledby="spotlight-title">
        <div className={styles.inner}>
          <h2 id="spotlight-title">In the Spotlight</h2>
          <div className={styles.grid}>{spotlight.map((post) => <BlogCard key={post.slug} post={post} />)}</div>
        </div>
      </section>}
      <Newsletter />
      <LetsTalk />
    </DirectoryPage>
  );
}
