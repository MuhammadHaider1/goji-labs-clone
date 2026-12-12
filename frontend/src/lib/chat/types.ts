export type ChatTurn = { role: "user" | "assistant"; content: string };

export type ChatLink = { href: string; label: string };

export type ChatAnswerSource = "ai" | "site";

export type ChatDocKind = "faq" | "service" | "case-study" | "blog" | "page";

export type ChatAnswer = {
  text: string;
  /** Which part of the site the answer came from, used to decide if AI adds value. */
  docKind?: ChatDocKind;
  links?: ChatLink[];
  followUps?: string[];
  /** The visitor asked for a person. The widget then offers a consented handoff. */
  handoff?: boolean;
  source: ChatAnswerSource;
};

export const initialFollowUps = [
  "What services do you offer?",
  "Show me a healthcare case study",
  "How do I start a project?",
  "Talk to a person",
] as const;
