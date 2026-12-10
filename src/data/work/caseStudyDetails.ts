import content from "./caseStudyDetails.json";
import type { VideoAsset } from "@/components/sections/LoopingVideo";

type StudyLink = { label: string; href: string };
export type StudyImage = { src: string; width: number; height: number; alt?: string };
export type StudyVideo = VideoAsset;
export type StudyArt = { image: StudyImage } | { video: StudyVideo };

export type RichText = string | (string | { bold: string } | (StudyLink & { newTab?: boolean }))[];
type TextBlock = { paragraph: RichText } | { steps: RichText[] };
export type StudyChapter = { title: string; columns: TextBlock[][]; compactColumns?: boolean; shaded?: boolean; art?: StudyArt };
type Banner = {
  image: StudyImage;
  color?: string;
  background?: string;
  backgroundSize?: string;
  bordered?: boolean;
  centered?: boolean;
};
type Result = { title: string; description: string; value: string };
export type StudySection = { chapter: StudyChapter } | { banner: Banner } | { gallery: StudyImage[][] } | { results: Result[] };

export type StudyDetail = {
  label: string;
  pageTitle: string;
  description: string;
  headline: string;
  intro: string;
  logo?: StudyImage;
  heroArt: StudyArt;
  tags: { title: string; links: StudyLink[] }[];
  website?: string;
  sections: StudySection[];
  review: { name: string; role?: string; portrait?: StudyImage; quote: string };
  related: string[];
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

export const studyDetails = new Map<string, StudyDetail>(Object.entries(content.studies));
export const relatedStudies: Readonly<Record<string, RelatedStudy>> = content.related;
