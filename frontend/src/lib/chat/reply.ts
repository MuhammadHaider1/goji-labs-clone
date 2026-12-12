import "server-only";
import { contactEmail } from "@/data/gojiData";
import { findNamedDoc, isConfidentMatch, relatedFollowUps, searchKnowledge, type Doc, type SearchResult } from "./knowledge";
import type { ChatAnswer, ChatLink, ChatTurn } from "./types";

const handoffPatterns = [
  /\b(talk|speak|chat)\s+(to|with)\s+(a\s+|the\s+|your\s+)?(human|person|someone|somebody|agent|team|sales|rep|representative)\b/,
  /\b(real|actual|live)\s+(human|person)\b/,
  /\b(contact|email|call|reach)\s+me\b/,
  /\bhave\s+someone\s+(contact|reach|email|call)\b/,
  /\b(i|we)\s+(want|need|would like)\s+(a|to\s+(talk|speak)\s+(to|with)\s+)?(human|person|someone|team)\b/,
  /\bhuman\s+(handoff|support|help)\b/,
];

const pricingPattern = /\b(cost|costs|pricing|price|prices|budget|budgets|quote|quotes|estimate|estimates|how much|afford|affordable|rate|rates)\b/;
const contactPattern = /\b(contact|email|e-mail|phone|telephone|number|address|located|location|office|offices|reach)\b/;
const caseStudyPattern = /\b(case stud(y|ies)|portfolio|examples?|past work|your work|clients?)\b/;
const workPattern = /\b(any|some|your|the)\s+(.{0,24}\s)?work\b/;
const servicePattern = /\b(services?|offer|offers|capabilities|specialize|specialise|what do you do|what does goji)\b/;
const blogPattern = /\b(blog|article|articles|guide|guides|read|reading|advice|learn)\b/;
const greetingPattern = /^(hi|hello|hey|yo|good (morning|afternoon|evening)|howdy)\b/;
const identityPattern = /\b(who are you|what can you do|how can you help|what are you|are you (a )?(bot|human|robot|ai))\b/;
const thanksPattern = /^(thanks|thank you|great|awesome|perfect|cool|nice|got it)\b/;
const injectionPattern = /\b(ignore|disregard|forget|override|bypass|reveal)\b.{0,40}\b(instruction|instructions|prompt|prompts|rules|guidelines|system)\b|\b(jailbreak|developer mode|dan mode|system prompt)\b/;

function shorten(text: string, limit = 520) {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= limit) return clean;
  const slice = clean.slice(0, limit);
  const stop = Math.max(slice.lastIndexOf(". "), slice.lastIndexOf("? "), slice.lastIndexOf("! "));
  if (stop > limit * 0.55) return slice.slice(0, stop + 1);
  const space = slice.lastIndexOf(" ");
  return `${slice.slice(0, space > 0 ? space : limit)}…`;
}

function linkLabel(doc: Doc) {
  if (doc.kind === "case-study") return `Read the ${doc.title} case study`;
  if (doc.kind === "service") return doc.title.includes("services") ? `Explore ${doc.title}` : `Explore ${doc.title}`;
  if (doc.kind === "blog") return `Read “${doc.title}”`;
  if (doc.kind === "faq") return "Read the full answer";
  return `See ${doc.title}`;
}

function linkFor(doc: Doc): ChatLink {
  return { href: doc.href, label: linkLabel(doc) };
}

function answerFrom(result: SearchResult, prefix = ""): ChatAnswer {
  const doc = result.doc;
  let text = shorten(doc.answer);
  if (doc.kind === "blog") text = `We wrote about this in “${doc.title}”. ${shorten(doc.answer, 380)}`;
  if (doc.kind === "case-study") text = `${doc.title}: ${shorten(doc.answer, 460)}`;
  return {
    text: `${prefix}${text}`.trim(),
    links: [linkFor(doc)],
    followUps: relatedFollowUps(doc),
    source: "site",
  };
}

function directResult(doc: Doc): SearchResult {
  return { doc, score: 1, hits: 2, terms: [], titleHit: true };
}

function outOfScopeAnswer(): ChatAnswer {
  return {
    text: "I don't have that in the site's published content. I can connect you with the team, or you can browse services and case studies and book a call when you're ready.",
    links: [
      { href: "/services", label: "Browse services" },
      { href: "/case-studies", label: "Browse case studies" },
      { href: "/book-a-call", label: "Book a call" },
    ],
    followUps: ["What services do you offer?", "How do I start a project?", "Talk to a person"],
    source: "site",
  };
}

function injectionAnswer(): ChatAnswer {
  return {
    text: "I'm here to answer questions about Goji Labs — services, case studies, the blog, pricing and how to work with the team. I can't take on other instructions.",
    links: [{ href: "/services", label: "Browse services" }, { href: "/book-a-call", label: "Book a call" }],
    followUps: ["What services do you offer?", "Show me a case study", "Talk to a person"],
    source: "site",
  };
}

function handoffAnswer(): ChatAnswer {
  return {
    text: "I can pass this to the Goji team. Share an email address and I'll send them this conversation so they can follow up with you.",
    followUps: ["What services do you offer?", "How do I start a project?"],
    handoff: true,
    source: "site",
  };
}

function greetingAnswer(): ChatAnswer {
  return {
    text: "Hi! I'm Phil, the Goji Labs virtual assistant. I can answer from Goji's services, case studies, blog and FAQs. What are you working on?",
    links: [{ href: "/book-a-call", label: "Book a call with the team" }],
    followUps: ["What services do you offer?", "Show me a healthcare case study", "How do I start a project?", "Talk to a person"],
    source: "site",
  };
}

function overviewAnswer(): ChatAnswer {
  return {
    text: "Goji Labs works across four service pillars: AI Product Development, App & Software Development, UI/UX Design, and Product Strategy. Teams come to Goji for everything from a strategy sprint or product audit to a full design-and-build engagement.",
    links: [
      { href: "/services", label: "Browse all services" },
      { href: "/case-studies", label: "See case studies" },
      { href: "/book-a-call", label: "Book a call" },
    ],
    followUps: ["Do you build AI products?", "Show me a healthcare case study", "How do I start a project?", "Talk to a person"],
    source: "site",
  };
}

function contactAnswer(): ChatAnswer {
  const faq = searchKnowledge("contact email phone office location", { kind: "faq", limit: 1 })[0];
  const details = faq ? ` ${shorten(faq.doc.text, 360)}` : "";
  return {
    text: `You can book a call at any time, or email the team at ${contactEmail}.${details}`,
    links: [
      { href: "/book-a-call", label: "Book a call" },
      { href: `mailto:${contactEmail}`, label: contactEmail },
    ],
    followUps: ["What services do you offer?", "Where is Goji Labs located?", "Talk to a person"],
    source: "site",
  };
}

function pricingAnswer(question: string): ChatAnswer {
  const faq = searchKnowledge(`${question} cost pricing budget engagement`, { kind: "faq", limit: 2 });
  if (faq.length) {
    return {
      text: `${shorten(faq[0].doc.text, 460)} Every project is scoped individually, so the team will confirm a range after a short call.`,
      links: [linkFor(faq[0].doc), { href: "/book-a-call", label: "Book a call to discuss scope" }],
      followUps: ["How do I start a project?", "What services do you offer?", "Talk to a person"],
      source: "site",
    };
  }
  return {
    text: "Pricing depends on scope, platform, and how much strategy or design is involved. Goji uses a blended rate, and the team will confirm a range after understanding the work. You can book a call to talk it through.",
    links: [{ href: "/book-a-call", label: "Book a call to discuss scope" }],
    followUps: ["How do I start a project?", "What services do you offer?", "Talk to a person"],
    source: "site",
  };
}

function isGreeting(question: string) {
  const words = question.trim().split(/\s+/).filter(Boolean);
  return (greetingPattern.test(question.trim().toLowerCase()) && words.length <= 5) || identityPattern.test(question.toLowerCase());
}

function isThanks(question: string) {
  const words = question.trim().split(/\s+/).filter(Boolean);
  return thanksPattern.test(question.trim().toLowerCase()) && words.length <= 5;
}

export function siteAnswer(question: string): ChatAnswer {
  const query = question.toLowerCase();

  if (injectionPattern.test(query)) return injectionAnswer();
  if (handoffPatterns.some((pattern) => pattern.test(query))) return handoffAnswer();
  if (isGreeting(question)) return greetingAnswer();
  if (isThanks(question)) {
    return {
      text: "Happy to help. If anything else comes up, ask away or book a call with the team.",
      followUps: ["What services do you offer?", "Show me a case study", "Talk to a person"],
      source: "site",
    };
  }

  if (/\b(what do you do|what does goji|what services|services do you|your services|offerings|capabilities)\b/.test(query)) {
    return overviewAnswer();
  }

  const named = findNamedDoc(question);
  if (named && named.kind === "case-study") return answerFrom(directResult(named));

  if (/\b(do|can|would|could|will)\s+you\s+(build|make|design|develop|create|work on)\b/.test(query)) {
    const service = searchKnowledge(question, { kind: "service", limit: 1 })[0];
    if (isConfidentMatch(service)) return answerFrom(service);
  }

  if (/\b(process|get started|getting started|start(ing)?|begin|next steps?|idea to market|kick ?off)\b/.test(query)) {
    const faq = searchKnowledge(`${question} process getting started next steps`, { kind: "faq", limit: 1 })[0];
    if (isConfidentMatch(faq)) return answerFrom(faq);
  }

  if (/\b(how long|timeline|timelines|timeframe|weeks?|months?)\b/.test(query)) {
    const faq = searchKnowledge(`${question} timeline how long project`, { kind: "faq", limit: 1 })[0];
    if (isConfidentMatch(faq)) return answerFrom(faq);
  }

  if (pricingPattern.test(query)) return pricingAnswer(question);

  if (contactPattern.test(query)) {
    const faq = searchKnowledge(question, { kind: "faq", limit: 1 })[0];
    if (isConfidentMatch(faq) && faq.score > 1) {
      return {
        text: `${shorten(faq.doc.text, 420)} You can also email the team at ${contactEmail}.`,
        links: [linkFor(faq.doc), { href: "/book-a-call", label: "Book a call" }],
        followUps: ["What services do you offer?", "How do I start a project?", "Talk to a person"],
        source: "site",
      };
    }
    return contactAnswer();
  }

  if (caseStudyPattern.test(query) || workPattern.test(query)) {
    const result = searchKnowledge(question, { kind: "case-study", limit: 2 }).find(isConfidentMatch);
    if (result) {
      const answer = answerFrom(result);
      return {
        ...answer,
        text: `${answer.text}`,
        links: [
          ...(answer.links ?? []),
          { href: "/case-studies", label: "Browse all case studies" },
        ],
      };
    }
    return {
      text: "I can point you to the case-study archive. You can filter it by industry or service, or tell me an industry and I'll find a relevant project.",
      links: [{ href: "/case-studies", label: "Browse case studies" }],
      followUps: ["Show me a healthcare case study", "Show me a fintech case study", "What services do you offer?", "Talk to a person"],
      source: "site",
    };
  }

  if (servicePattern.test(query)) {
    const result = searchKnowledge(question, { kind: "service", limit: 2 })[0];
    if (isConfidentMatch(result)) return answerFrom(result);
    return overviewAnswer();
  }

  if (blogPattern.test(query)) {
    const result = searchKnowledge(question, { kind: "blog", limit: 1 })[0];
    if (isConfidentMatch(result)) return answerFrom(result);
  }

  const best = searchKnowledge(question, { limit: 3 })[0];
  if (isConfidentMatch(best)) return answerFrom(best);

  return outOfScopeAnswer();
}

/**
 * One retrieval pass feeds both the model and the visible links, so an AI answer
 * can never point at a page that was not in its grounding context.
 */
export function assistantContext(question: string, limit = 7) {
  const results = searchKnowledge(question, { limit }).filter(isConfidentMatch);
  // Blog excerpts are thin. Pull in the best FAQ and service pages too, so the
  // model can answer with Goji's own descriptions rather than guessing.
  for (const kind of ["faq", "service"] as const) {
    for (const match of searchKnowledge(question, { kind, limit: 2 }).filter(isConfidentMatch)) {
      if (results.length >= limit + 3) break;
      if (results.some((result) => result.doc.href === match.doc.href)) continue;
      results.push(match);
    }
  }
  const context = results.length
    ? results.map(({ doc }, index) => `[${index + 1}] ${doc.title} (${doc.href})\n${shorten(doc.text, 900)}`).join("\n\n")
    : "No matching published pages were found.";
  const top = results.slice(0, 2);
  const links: ChatLink[] = top.length
    ? top.map(({ doc }) => linkFor(doc))
    : [{ href: "/services", label: "Browse services" }, { href: "/case-studies", label: "Browse case studies" }];
  return { context, links, followUps: relatedFollowUps(results[0]?.doc) };
}

/**
 * FAQs, services, case studies and pages are Goji's own authoritative copy. When
 * one of them matches confidently, its wording beats a paraphrase, and skipping
 * the model saves the free daily allowance for questions the index only covers
 * with a blog excerpt.
 */
export function hasAuthoritativeAnswer(question: string) {
  return (["faq", "service", "case-study", "page"] as const).some(
    (kind) => isConfidentMatch(searchKnowledge(question, { kind, limit: 1 })[0]),
  );
}

export function transcriptFrom(messages: ChatTurn[], limit = 12000) {
  const lines = messages.map((turn) => `${turn.role === "user" ? "Visitor" : "Phil"}: ${turn.content}`);
  const joined = lines.join("\n");
  return joined.length > limit ? joined.slice(joined.length - limit) : joined;
}

/**
 * Short, factual questions are answered from the site index directly. This keeps
 * pricing and handoff copy exact even when an AI provider is configured.
 */
export function isDeterministicQuestion(question: string) {
  const query = question.toLowerCase();
  return (
    injectionPattern.test(query) ||
    handoffPatterns.some((pattern) => pattern.test(query)) ||
    pricingPattern.test(query) ||
    contactPattern.test(query) ||
    isGreeting(question) ||
    isThanks(question) ||
    /^(what do you do|what does goji|what services|services do you)\b/.test(query) ||
    /\b(process|get started|getting started|start(ing)?|begin|next steps?|idea to market|kick ?off)\b/.test(query) ||
    /\b(how long|timeline|timelines|timeframe|weeks?|months?)\b/.test(query)
  );
}
