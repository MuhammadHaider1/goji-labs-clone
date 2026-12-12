import archive from "./guideArchive.json";

export type Guide = (typeof archive)[number];
export const pageSize = 9;

export const categoryLabels: Readonly<Record<string, string>> = {
  "ai-product-development": "AI Product Development",
  "app-development": "App Development",
  "ecommerce-development": "eCommerce Development",
  "emerging-technology": "Emerging Technology",
  "enterprise-solutions": "Enterprise Solutions",
  "product-strategy": "Product Strategy",
  "software-development": "Software Development",
  "ux-design": "UX Design",
  "web-development": "Web Development",
};

export function guidesForCategory(category: string) {
  return category ? archive.filter((guide) => guide.categories.includes(category)) : archive;
}
