import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PlaceholderPage from "@/components/layout/PlaceholderPage";
import catalog from "@/data/work/caseStudyArchive.json";
import { studyDetails } from "@/data/work/caseStudyDetails";
import CaseStudyDetail from "../_components/CaseStudyDetail";

export const dynamicParams = false;

const titles = new Map(catalog.studies.map(({ href, label }) => [href, label]));

export function generateStaticParams() {
  return Array.from(titles.keys(), (href) => ({ slug: href.slice("/case-studies/".length) }));
}

function getStudy(slug: string) {
  const href = `/case-studies/${slug}`;
  const label = titles.get(href);
  if (!label) notFound();
  return { label, detail: studyDetails.get(href) };
}

export async function generateMetadata({ params }: PageProps<"/case-studies/[slug]">): Promise<Metadata> {
  const { label, detail } = getStudy((await params).slug);
  if (!detail) return { title: label };
  return { title: { absolute: detail.pageTitle }, description: detail.description };
}

export default async function StudyPage({ params }: PageProps<"/case-studies/[slug]">) {
  const { detail } = getStudy((await params).slug);
  return detail ? <CaseStudyDetail study={detail} /> : <PlaceholderPage />;
}
