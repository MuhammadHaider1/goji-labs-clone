import { notFound, redirect } from "next/navigation";
import GuideArchive, { guideMetadata } from "./_components/GuideArchive";
import { archiveHref } from "@/lib/archiveHref";
import { categoryLabels } from "./guides";

export const metadata = guideMetadata;

export default async function GuidesPage({ searchParams }: PageProps<"/guides">) {
  const { category, paged, page } = await searchParams;
  const number = paged ?? page ?? "1";
  if (category && (typeof category !== "string" || !Object.hasOwn(categoryLabels, category))) notFound();
  if (typeof number !== "string" || !/^[1-9]\d*$/.test(number)) notFound();
  if (category || Number(number) > 1) redirect(`${archiveHref("/guides", category || "", Number(number))}#guides-filters`);
  return <GuideArchive />;
}
