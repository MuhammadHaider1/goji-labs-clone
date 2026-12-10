import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { industries } from "../industries";

export { default } from "@/components/layout/PlaceholderPage";
export const dynamicParams = false;

const titles = new Map<string, string>([
  ...industries.map(({ slug, label }) => [slug, label] as const),
  // Older industry URLs still used by existing links and bookmarks.
  ["healthcare", "Healthcare"],
  ["fintech", "Fintech"],
  ["education", "Education"],
  ["e-commerce", "E-commerce"],
  ["nonprofits", "Nonprofits"],
  ["logistics", "Logistics"],
]);

export function generateStaticParams() {
  return Array.from(titles.keys(), (slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/industries/[slug]">): Promise<Metadata> {
  return { title: titles.get((await params).slug) ?? notFound() };
}
