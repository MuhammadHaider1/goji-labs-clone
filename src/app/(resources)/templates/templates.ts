export const templates = [
  {
    slug: "download-animated-loaders",
    title: "Animated Loaders – Download Customizable UI Loaders",
    summary: "Add polish and responsiveness to your digital products with a set of free, lightweight loader animations—ready for iOS, Android, Web, and Windows. Customizable and Lottie-ready.",
    cover: "lead-loading-card-v3.webp",
    color: "#da3750",
    pageTitle: "Download Free Animated Loaders",
  },
  {
    slug: "design-eval-rubric",
    title: "Design Eval Rubric",
    summary: "Dive deep into our exclusive Product Design Evaluation Rubric. Evaluate, nurture, and amplify your team’s skills at every level.",
    cover: "lead-rubric-card-v2.webp",
    color: "#662b5a",
    pageTitle: "Design Evaluation Rubric - Goji Labs",
  },
  {
    slug: "mobile-lo-fi-ui-kit",
    title: "Goji Lo-Fi Kit",
    summary: "With this kit, you can move from concept to clickable prototype in record time. It’s built to help designers and product teams test ideas faster, align on structure before visual polish, and streamline collaboration with ready-to-use, modular components that make iteration effortless.",
    cover: "lead-lofi-hero.webp",
    color: "#2e4177",
    pageTitle: "Download a Free Mobile Lo-fi UI Kit - Goji Labs",
  },
  {
    slug: "product-requirement-document",
    title: "Product Requirements Document",
    summary: "Our PRD will turn your product vision into clear, actionable requirements. You will align stakeholders, validate assumptions early, and ensure design & development teams are building toward the same measurable outcomes—to drive real business impact.",
    cover: "lead-prd-card-v2.webp",
    color: "#000000",
    pageTitle: "Product Requirement Document - Goji Labs",
  },
  {
    slug: "the-master-product-audit-digital-due-diligence-checklist-for-pe-and-vc",
    title: "Private Equity Digital Due Diligence Playbook",
    summary: "Discover how to assess digital assets with clarity and confidence. This playbook helps private equity teams uncover hidden value, reduce risk, and make smarter investment decisions in today’s complex digital landscape.",
    cover: "lead-pevc-card-v2.webp",
    color: "#193643",
    pageTitle: "Free Download Digital Due Diligence Checklist for PE and VC",
  },
  {
    slug: "product-compass",
    title: "Product Compass Quiz",
    summary: "Find your product’s true north. In just 10 questions, this quiz helps you clarify your audience, goals, and priorities—so you can build with focus and confidence.",
    cover: "lead-quiz-card.webp",
    color: "#385937",
    pageTitle: "Product Compass Template | Free Frameworks & Resources from Goji Labs",
  },
] as const;

export type Template = (typeof templates)[number];
