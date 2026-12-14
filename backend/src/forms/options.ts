export const formSubjects = {
  booking: "Book a Call request",
  availability: "Discovery call availability",
  newsletter: "Newsletter signup",
  template: "Template request",
  quiz: "Product Compass Quiz",
  chat: "Website chat message",
} as const;

export type FormKind = keyof typeof formSubjects;

export const budgets = ["$25K - $50K", "$50K - $100K", "$100K - $250K", "$250K - $500K", "$500k - $1M", "$1M+"] as const;
export const timelines = ["1-3 Months", "3-6 Months", "6-12 Months", "12-24 Months", "ASAP"] as const;
export const goals = ["Bring a new product to market", "Scale or revamp an existing platform", "Rescue my project", "Something else entirely"] as const;

export const templateTitles = {
  loaders: "Download Animated Loaders",
  rubric: "Get Your Free Design Evaluation Rubric",
  diligence: "Download the PE Playbook & Checklist",
  mobileKit: "Get Your Mobile Lo-Fi UI Kit",
  requirements: "Download the Product Requirements Document (PRD)",
} as const;

export type TemplateTitle = (typeof templateTitles)[keyof typeof templateTitles];
