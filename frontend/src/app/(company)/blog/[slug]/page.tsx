import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CategoryBadge } from "@/components/blog/BlogCard";
import ContentPage from "@/components/layout/ContentPage";
import Arrow from "@/components/ui/Arrow";
import { LetsTalk } from "@/components/layout/SiteFooter";
import { blogPostParams, formatPostDate, getBlogPost } from "@/data/blog/posts";
import bodies from "@/data/blog/blogArticles.json";
import styles from "./Article.module.css";

export const dynamicParams = false;
export const generateStaticParams = blogPostParams;

const articleBodies: Readonly<Record<string, string>> = bodies;

function requirePost(slug: string) {
  const post = getBlogPost(slug);
  if (!post) notFound();
  return post;
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const post = requirePost((await params).slug);
  return { title: post.title, description: post.excerpt };
}

export default async function BlogPostPage({ params }: PageProps<"/blog/[slug]">) {
  const post = requirePost((await params).slug);
  return (
    <ContentPage>
      <article className={styles.article}>
        <header className={styles.header}>
          <Link href="/blog" className={styles.back}><Arrow direction="left" />Back to Blog</Link>
          <h1>{post.title}</h1>
          <div className={styles.categories}>{post.categories.map((slug) => <CategoryBadge key={slug} slug={slug} />)}</div>
          <p className={styles.byline}><time dateTime={post.date}>{formatPostDate(post.date)}</time>{post.author && <span>Written by {post.author}</span>}</p>
          {post.cover && <Image className={styles.cover} src={post.cover} alt="" width={1000} height={490} loading="eager" unoptimized />}
        </header>
        {/* Local editorial content imported with an allowlist of text, link, table and image markup. */}
        <div className={styles.prose} dangerouslySetInnerHTML={{ __html: articleBodies[post.slug] }} />
        <Link href="/blog#blog-filters" className={styles.back}><Arrow direction="left" />Browse all articles</Link>
      </article>
      <LetsTalk />
    </ContentPage>
  );
}
