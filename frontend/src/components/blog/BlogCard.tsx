import Image from "next/image";
import Link from "next/link";
import { categoryLabels, formatPostDate, type BlogPost } from "@/data/blog/posts";
import { archiveHref } from "@/lib/archiveHref";
import styles from "./BlogCard.module.css";

export function CategoryBadge({ slug, search = "" }: { slug: string; search?: string }) {
  return (
    <Link href={`${archiveHref("/blog", slug, 1, search)}#blog-filters`} className={styles.badge} prefetch={false}>
      {categoryLabels[slug]}
    </Link>
  );
}

export default function BlogCard({ post, search }: { post: BlogPost; search?: string }) {
  const href = `/blog/${post.slug}`;
  const [firstCategory, ...moreCategories] = post.categories;

  return (
    <article className={styles.card}>
      {post.cover && (
        <figure>
          <Link href={href} prefetch={false} aria-label={`Read ${post.title}`}>
            <Image src={post.cover} alt="" width={746} height={458} unoptimized />
          </Link>
        </figure>
      )}
      <div className={styles.meta}>
        <time dateTime={post.date}>{formatPostDate(post.date)}</time>
        <div className={styles.badges}>
          {firstCategory && <CategoryBadge slug={firstCategory} search={search} />}
          {moreCategories.length > 0 && (
            <details className={styles.extraBadges}>
              <summary className={styles.badge} aria-label={`Additional categories for ${post.title}`}>
                <span>+{moreCategories.length}</span><span aria-hidden="true">−</span>
              </summary>
              <div>{moreCategories.map((slug) => <CategoryBadge key={slug} slug={slug} search={search} />)}</div>
            </details>
          )}
        </div>
      </div>
      <h3><Link href={href} prefetch={false}>{post.title}</Link></h3>
      <p>{post.excerpt}</p>
    </article>
  );
}
