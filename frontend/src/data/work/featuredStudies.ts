import catalog from "./caseStudyArchive.json";

const selections = [
  { href: "/case-studies/kid-child-safety-verification-platform", media: "k-id", wide: true },
  { href: "/case-studies/valara-rental-management-software", media: "valara", wide: false },
  { href: "/case-studies/enterprise-auto-insurance-mobile-app", media: "insurance", wide: true },
  { href: "/case-studies/castability-actor-performance-app", media: "castability", wide: false },
  { href: "/case-studies/katzkin-custom-automotive-ecommerce-redesign", media: "katzkin", wide: true },
  { href: "/case-studies/fitness-pact-goal-commitment-app", media: "fitness-pact", wide: false },
  { href: "/case-studies/intterra-emergency-awareness-platform", media: "intterra", wide: true },
  { href: "/case-studies/kcrw-member-experience-platform", media: "kcrw", wide: false },
] as const;

export const featuredStudies = selections.map(({ href, media, wide }) => {
  const study = catalog.studies.find((entry) => entry.href === href);
  if (!study) throw new Error(`Featured case study missing from the catalog: ${href}`);
  const metrics = study.metrics.slice(0, wide ? 2 : 1).map(({ value, copy }) => ({ value, copy }));
  return { href, media, wide, label: study.label, description: study.description, metrics };
});

export type FeaturedStudy = (typeof featuredStudies)[number];
