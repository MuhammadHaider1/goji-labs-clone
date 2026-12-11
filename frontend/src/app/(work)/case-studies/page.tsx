import type { Metadata } from "next";
import ContentPage from "@/components/layout/ContentPage";
import { LetsTalk } from "@/components/sections/HomeFooter";
import CaseStudyArchive from "./_components/CaseStudyArchive";
import { readFilters, searchStudyText } from "@/data/work/caseStudyArchive";
import home from "@/components/sections/HomeSections.module.css";
import styles from "./_components/CaseStudyArchive.module.css";

export const metadata: Metadata = {
  title: { absolute: "Case Studies | Goji Labs – Digital Product Success Stories" },
  description: "Explore how Goji Labs partners with clients across industries to turn complex challenges into intuitive digital products. View detailed case studies highlighting strategy, design, development and measurable business impact.",
};

export default async function CaseStudiesPage({ searchParams }: PageProps<"/case-studies">) {
  const filters = readFilters(await searchParams);
  const textMatches = await searchStudyText(filters.search);
  return (
    <ContentPage>
      <div className={styles.archive}>
        <div className={home.wide}>
          <h1 className={styles.heading}>Proof,<br />Not Promises<span>.</span></h1>
          <CaseStudyArchive initialFilters={filters} initialMatches={textMatches} key={JSON.stringify(filters)} />
        </div>
      </div>
      <LetsTalk />
    </ContentPage>
  );
}
