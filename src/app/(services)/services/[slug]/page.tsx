import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PlaceholderPage from "@/components/layout/PlaceholderPage";
import { serviceOfferings } from "@/data/serviceCategories";
import { ServiceOfferingBrief } from "../../_components/ServiceCategoryPage";

export const dynamicParams = false;

// Older service URLs still used by existing links and bookmarks.
const legacyServices = [
  { label: "Product Strategy", href: "/services/product-strategy" },
  { label: "UX Research", href: "/services/ux-research" },
  { label: "UI/UX Design", href: "/services/ui-ux-design" },
  { label: "Web App Development", href: "/services/web-app-development" },
  { label: "Mobile App Development", href: "/services/mobile-app-development" },
  { label: "AI Development", href: "/services/ai-development" },
] as const;

const services = [...serviceOfferings, ...legacyServices];

export function generateStaticParams() {
  return services.map(({ href }) => ({ slug: href.slice("/services/".length) }));
}

function getService(slug: string) {
  return services.find(({ href }) => href === `/services/${slug}`) ?? notFound();
}

export async function generateMetadata({ params }: PageProps<"/services/[slug]">): Promise<Metadata> {
  const service = getService((await params).slug);
  return { title: service.label, description: "description" in service ? service.description : undefined };
}

export default async function OfferingPage({ params }: PageProps<"/services/[slug]">) {
  const service = getService((await params).slug);
  if (!("description" in service)) return <PlaceholderPage />;
  return <ServiceOfferingBrief offering={service} category={service.category} />;
}
