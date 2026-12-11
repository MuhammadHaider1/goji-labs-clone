import { contactEmail } from "./gojiData";
import { serviceCategories } from "./serviceCategories";

export type ChatStudy = { href: string; label: string; intro: string };
export type ChatReply = { text: string; links?: readonly { href: string; label: string }[] };

const serviceTopics: Record<string, RegExp> = {
  "/ai-product-development": /\b(ai|artificial intelligence|machine learning|llms?|chatbots?|automation)\b/,
  "/software-development": /\b(software|apps?|applications?|mobile|ios|android|websites?|web development)\b/,
  "/ux-ui-design": /\b(design|redesign|ux|ui|usability|user experience|user research)\b/,
  "/product-management": /\b(strategy|roadmaps?|product management|discovery|mvp)\b/,
};

const offerings = serviceCategories.flatMap(({ offerings }) => offerings);
const archive = { label: "Browse case studies", href: "/case-studies" };

function normalize(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

export function getChatReply(question: string, studies: readonly ChatStudy[]): ChatReply {
  const query = ` ${normalize(question)} `;
  const mentions = (label: string) => query.includes(` ${normalize(label)} `);

  if (/\b(costs?|pric(?:e|es|ing)|quotes?|budgets?|estimates?|timelines?|how much|how long)\b/.test(query)) {
    return { text: "An estimate depends on what you’re building, what already exists, and when you need to launch. Email the team or book a call below to discuss your project’s scope." };
  }
  if (/\b(contact|e ?mail|phone|call|booking|schedule|human|person|get in touch|get started|reach (you|the team)|talk to (someone|the team))\b/.test(query)) {
    return { text: `For inquiries through this site, email ${contactEmail} or use the booking link below to discuss your project.` };
  }

  const study = studies.find(({ label }) => mentions(label) || mentions(label.replace(/-/g, "")));
  if (study) return { text: study.intro, links: [{ href: study.href, label: `Read the ${study.label} case study` }] };

  const categories = serviceCategories.filter(({ href }) => serviceTopics[href]?.test(query));
  if (/\b(case stud(?:y|ies)|portfolio|examples?|clients?|partners?|your work|past work|projects)\b/.test(query)) {
    return {
      text: "You can explore our projects by industry or service, or ask me about a client by name.",
      links: categories.length ? categories.map(({ href, label }) => ({
        label: `${label} case studies`, href: `/case-studies?cs_service=${href.slice(1)}`,
      })) : [archive],
    };
  }

  const offering = offerings.find(({ label }) => mentions(label));
  if (offering) return { text: offering.description, links: [offering] };
  if (categories.length === 1) return { text: categories[0].intro, links: categories };
  if (categories.length || /\b(services?|what do you do|what (does|is) goji|about goji|what you do|what do you offer)\b/.test(query)) {
    return {
      text: "Goji Labs helps teams plan products, design interfaces, build software, and integrate AI. Here’s where you can explore those services:",
      links: categories.length ? categories : serviceCategories,
    };
  }
  if (/\b(hello|hi|hey|help|who are you|what can you do)\b/.test(query)) {
    return { text: "Hi! What would you like to know about Goji Labs? Try asking about mobile apps, product design, or a case study." };
  }
  return { text: "I can help with Goji Labs services and case studies. Try a service or client name, or use the email link below for a question that needs the team." };
}
