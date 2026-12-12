import BlogArchive from "./_components/BlogArchive";
import { blogMetadata } from "@/data/blog/posts";

export const metadata = blogMetadata;

export default async function BlogPage({ searchParams }: PageProps<"/blog">) {
  return <BlogArchive query={await searchParams} />;
}
