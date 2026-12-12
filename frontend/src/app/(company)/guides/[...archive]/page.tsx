import type { Metadata } from "next";
import { notFound } from "next/navigation";
import GuideArchive, { guideMetadata } from "../_components/GuideArchive";
import { archiveHref } from "@/lib/archiveHref";
import { categoryLabels, guidesForCategory, pageSize } from "../guides";

type Props = PageProps<"/guides/[...archive]">;
export const dynamicParams = false;

const archives = ["", ...Object.keys(categoryLabels)].flatMap((category) => {
  const count = Math.ceil(guidesForCategory(category).length / pageSize);
  return Array.from({ length: count }, (_, index) => ({ category, page: index + 1, href: archiveHref("/guides", category, index + 1) }));
}).filter(({ href }) => href !== "/guides");

export function generateStaticParams() {
  return archives.map(({ href }) => ({ archive: href.slice("/guides/".length).split("/") }));
}

function findArchive(parts: string[]) {
  const archive = archives.find(({ href }) => href === `/guides/${parts.join("/")}`);
  if (!archive) notFound();
  return archive;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category, page } = findArchive((await params).archive);
  const title = category ? `${categoryLabels[category]} Guides` : "Guides";
  return { ...guideMetadata, title: page > 1 ? `${title} – Page ${page}` : title };
}

export default async function GuideArchivePage({ params }: Props) {
  const { category, page } = findArchive((await params).archive);
  return <GuideArchive category={category} page={page} />;
}
