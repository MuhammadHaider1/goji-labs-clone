import content from "./caseStudyDetails.json";
import type { VideoAsset } from "@/components/ui/LoopingVideo";

type StudyLink = { label: string; href: string };
type StudyImage = { src: string; width: number; height: number; alt?: string };
export type StudyArt = { image: StudyImage } | { video: VideoAsset };

export type RichText = string | (string | { bold: string } | (StudyLink & { newTab?: boolean }))[];
type TextBlock = { paragraph: RichText; trailingBreaks?: number } | { steps: RichText[] };
export type StudyChapter = { title: string; columns: TextBlock[][]; compactColumns?: boolean; narrowTitle?: boolean; shaded?: boolean; art?: StudyArt };
type Banner = {
  image: StudyImage;
  color?: string;
  background?: string;
  backgroundSize?: string;
  bordered?: boolean;
  centered?: boolean;
  contain?: boolean;
  imageHeight?: number;
  height?: number;
};
type Result = { title: string; description?: string; value: string };
export type StudyGridItem = {
  image: StudyImage;
  colSpan?: number;
  rowSpan?: number;
  width?: number;
  background?: boolean;
  align?: "start";
  padding?: number;
  paddingMobile?: number;
};
export type StudyGallery =
  | StudyImage[][]
  | {
      layout: "grid";
      columns: number;
      columnsMobile?: number;
      gap?: number;
      gapMobile?: number;
      items: StudyGridItem[];
    }
  | {
      layout: "columns";
      columns: StudyImage[][];
      widths?: number[];
      gap?: number;
      gapMobile?: number;
      fullBleed?: boolean;
    };
export type StudyEmbed = {
  kind: "rive" | "lottie";
  src: string;
  height: number;
  heightMobile?: number;
  width?: number;
  background?: string;
  padding?: number;
  paddingMobile?: number;
  afterReview?: boolean;
};
export type StudySection = { chapter: StudyChapter } | { banner: Banner } | { gallery: StudyGallery; flushTop?: boolean } | { results: Result[] } | { embed: StudyEmbed };

export type StudyDetail = {
  label: string;
  pageTitle: string;
  description: string;
  headline: string;
  intro: string;
  logo?: StudyImage;
  heroArt?: StudyArt;
  tags: { title: string; links: StudyLink[] }[];
  website?: string;
  insetInfo?: boolean;
  sections: StudySection[];
  review?: { name: string; role?: string; portrait?: StudyImage; quote: string };
  related: string[];
  trailingSpace?: boolean;
};

type RelatedStudy = {
  label: string;
  category: string;
  title?: string;
  summary?: string;
  metrics?: { value: string; copy: string; direction?: string }[];
  logo?: StudyImage;
  image: StudyImage;
  mobileImage?: StudyImage;
};

export const studyDetails = new Map<string, StudyDetail>(
  Object.entries(content.studies) as unknown as [string, StudyDetail][],
);
export const relatedStudies: Readonly<Record<string, RelatedStudy>> = content.related;
