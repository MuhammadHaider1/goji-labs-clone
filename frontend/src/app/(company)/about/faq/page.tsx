import FaqDirectory, { faqMetadata } from "./FaqDirectory";

export const metadata = faqMetadata;

export default async function FaqPage({ searchParams }: PageProps<"/about/faq">) {
  return <FaqDirectory query={await searchParams} />;
}
