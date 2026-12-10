import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ComponentType } from "react";
import DirectoryPage from "@/components/sections/DirectoryPage";
import { templates, type Template } from "../templates";
import AnimatedLoaders from "./AnimatedLoaders";
import { DesignRubric, DueDiligence } from "./ChecklistTemplates";
import KitTemplate from "./KitTemplate";
import ProductCompass from "./ProductCompass";

const articles: Record<Template["slug"], ComponentType<{ template: Template }>> = {
  "download-animated-loaders": AnimatedLoaders,
  "design-eval-rubric": DesignRubric,
  "mobile-lo-fi-ui-kit": KitTemplate,
  "product-requirement-document": KitTemplate,
  "the-master-product-audit-digital-due-diligence-checklist-for-pe-and-vc": DueDiligence,
  "product-compass": ProductCompass,
};

export const dynamicParams = false;

export function generateStaticParams() {
  return templates.map(({ slug }) => ({ slug }));
}

function getTemplate(slug: string) {
  const template = templates.find((item) => item.slug === slug);
  if (!template) notFound();
  return template;
}

type Props = PageProps<"/templates/[slug]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { pageTitle, summary } = getTemplate((await params).slug);
  return { title: { absolute: pageTitle }, description: summary };
}

export default async function TemplatePage({ params }: Props) {
  const template = getTemplate((await params).slug);
  const Article = articles[template.slug];
  return <DirectoryPage><Article template={template} /></DirectoryPage>;
}
