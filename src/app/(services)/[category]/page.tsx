import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { serviceCategories } from "@/data/serviceCategories";
import ServiceCategoryPage from "../_components/ServiceCategoryPage";

export const dynamicParams = false;

export function generateStaticParams() {
  return serviceCategories.map(({ href }) => ({ category: href.slice(1) }));
}

function getCategory(slug: string) {
  return serviceCategories.find(({ href }) => href === `/${slug}`) ?? notFound();
}

export async function generateMetadata({ params }: PageProps<"/[category]">): Promise<Metadata> {
  const { pageTitle, description } = getCategory((await params).category);
  return { title: pageTitle, description };
}

export default async function CategoryPage({ params }: PageProps<"/[category]">) {
  const category = getCategory((await params).category);
  return <ServiceCategoryPage key={category.href} category={category} />;
}
