import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { socialLinks } from "@/data/gojiData";

export { default } from "@/components/layout/PlaceholderPage";
export const dynamicParams = false;

export function generateStaticParams() {
  return socialLinks.map(({ href }) => ({ slug: href.slice("/social/".length) }));
}

export async function generateMetadata({ params }: PageProps<"/social/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const link = socialLinks.find(({ href }) => href === `/social/${slug}`) ?? notFound();
  return { title: link.label };
}
