import type { Metadata } from "next";
import { notFound } from "next/navigation";
import BlogArchive from "../_components/BlogArchive";
import { blogMetadata, categoryLabels } from "@/data/blog/posts";

type Props = PageProps<"/blog/[...archive]">;

function readPath(parts: string[]) {
  const hasCategory = parts[0] === "category";
  const category = hasCategory ? parts[1] : "";
  if (hasCategory && (!category || !Object.hasOwn(categoryLabels, category))) notFound();

  const pagination = hasCategory ? parts.slice(2) : parts;
  if (!pagination.length) return { category, page: 1 };
  const [prefix, number] = pagination;
  if (pagination.length !== 2 || prefix !== "page" || !/^[1-9]\d*$/.test(number)) notFound();
  return { category, page: Number(number) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category, page } = readPath((await params).archive);
  const title = category ? `${categoryLabels[category]} Blog` : blogMetadata.title;
  return {
    ...blogMetadata,
    title: page > 1 ? `${title} – Page ${page}` : title,
  };
}

export default async function BlogPage({ params, searchParams }: Props) {
  const [path, query] = await Promise.all([params, searchParams]);
  return <BlogArchive {...readPath(path.archive)} query={query} />;
}
