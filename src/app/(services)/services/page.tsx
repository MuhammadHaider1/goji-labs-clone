import type { Metadata } from "next";
import { servicesOverview } from "@/data/serviceCategories";
import ServiceCategoryPage from "../_components/ServiceCategoryPage";

export const metadata: Metadata = {
  title: servicesOverview.pageTitle,
  description: servicesOverview.description,
};

export default function ServicesPage() {
  return <ServiceCategoryPage category={servicesOverview} />;
}
