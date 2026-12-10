import FaqDirectory, { faqMetadata } from "../../FaqDirectory";

export const metadata = faqMetadata;

export default async function FaqCategoryPage({ params, searchParams }: PageProps<"/about/faq/category/[slug]">) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  return <FaqDirectory category={slug} query={query} />;
}
