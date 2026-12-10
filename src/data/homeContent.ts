import type { NavLink } from "./gojiData";

export type CaseStudy = NavLink & {
  media: string;
  description: string;
  wide: boolean;
  metrics: readonly { value: string; copy: string }[];
};

export const caseStudies: readonly CaseStudy[] = [
  {
    label: "k-ID", href: "/case-studies/kid-child-safety-verification-platform", media: "k-id", wide: true,
    description: "The World’s First Cross-Platform Solution for Safely Onboarding Children.",
    metrics: [{ value: "$51M", copy: "Raised in Series A in 9 Months" }, { value: "1,400%", copy: "Increase in Team Growth" }],
  },
  {
    label: "Valara", href: "/case-studies/valara-rental-management-software", media: "valara", wide: false,
    description: "An All-in-One Rental Management SaaS Platform for Fleet Businesses.",
    metrics: [{ value: "$5M", copy: "New Revenue in First 9 Months" }],
  },
  {
    label: "Enterprise Insurance Carrier", href: "/case-studies/enterprise-auto-insurance-mobile-app", media: "insurance", wide: true,
    description: "Making Insurance Engagement Exciting Through Gamification.",
    metrics: [{ value: "15%", copy: "Average Discount Received for Drivers Earned" }, { value: "38%", copy: "Increase in Quote-to-Policy Conversion" }],
  },
  {
    label: "Castability", href: "/case-studies/castability-actor-performance-app", media: "castability", wide: false,
    description: "Revolutionizing the Actor Training Experience Through an Intuitive Mobile App.",
    metrics: [{ value: "29%", copy: "Increase in Daily Active Users" }],
  },
  {
    label: "Katzkin Automotive Leather", href: "/case-studies/katzkin-custom-automotive-ecommerce-redesign", media: "katzkin", wide: true,
    description: "Reinventing an Automotive Interior Retailers eCommerce Experience.",
    metrics: [{ value: "29%", copy: "Increase in Online Configuration Usage" }, { value: "20%", copy: "Increase in Lead Conversions" }],
  },
  {
    label: "Fitness Pact", href: "/case-studies/fitness-pact-goal-commitment-app", media: "fitness-pact", wide: false,
    description: "Promoting Fitness Goal Accountability Within a Playful Community.",
    metrics: [{ value: "4.6", copy: "App Store Rating" }],
  },
  {
    label: "Intterra Group", href: "/case-studies/intterra-emergency-awareness-platform", media: "intterra", wide: true,
    description: "Powering Emergency Response in a Real-Time Mobile Portal.",
    metrics: [{ value: "70%", copy: "Reduced Technical Debt" }, { value: "350", copy: "Agencies Supported Nationwide" }],
  },
  {
    label: "KCRW", href: "/case-studies/kcrw-member-experience-platform", media: "kcrw", wide: false,
    description: "Reimagining a Legacy Radio Station's Mobile App for the Next Generation.",
    metrics: [{ value: "5,000", copy: "Listeners to Monthly Subscribers" }],
  },
];

type ClientLogo = {
  label: string;
  image: string;
  width: number;
  height: number;
  displaySize: { width: number } | { height: number };
  href?: NavLink["href"];
};

export const clientLogos: readonly ClientLogo[] = [
  { label: "Valara", image: "valara", width: 492, height: 130, displaySize: { height: 32 }, href: "/case-studies/valara-rental-management-software" },
  { label: "WWF", image: "wwf", width: 141, height: 209, displaySize: { height: 52 }, href: "/case-studies/wwf-nonprofit-donation-platform" },
  { label: "Cleantech Group", image: "cleantech", width: 897, height: 256, displaySize: { height: 48 }, href: "/case-studies/cleantech-group-website-redesign" },
  { label: "PredictionStrike", image: "prediction-strike", width: 513, height: 209, displaySize: { width: 128 }, href: "/case-studies/predictionstrike-sports-investment-platform" },
  { label: "World Health Organization", image: "who", width: 568, height: 177, displaySize: { height: 52 } },
  { label: "Mural", image: "mural", width: 316, height: 209, displaySize: { height: 44 } },
];

export const services = [
  {
    label: "Lead With Strategy", href: "/product-management",
    description: "Our Product Strategy process gets to the insight that matters without months of discovery. Through rapid collaborative strategy sprints, we find the human truth behind your challenge, shape a clear direction, and if you’re ready to build, the same team takes it through delivery.",
  },
  {
    label: "Human Product Design", href: "/ux-ui-design",
    description: "Good strategy only counts if it survives contact with your audience. We convert insights into experience fast, using AI-accelerated prototyping and evaluative research to pressure-test direction before it becomes expensive. What ships is beautiful, functional, and built on a design system your team can grow with.",
  },
  {
    label: "Software Development", href: "/software-development",
    description: "We build complex, scalable software products that hold up in regulated environments and under real enterprise load.",
  },
  {
    label: "AI Implementation & Integration", href: "/ai-product-development",
    description: "We integrate AI capabilities to transform products, workflows, and systems. We drive measurable outcomes grounded in strategy, aligned to business goals, and built to perform in production.",
  },
] as const;

export type Technology = { label: string; file: string; width: number; height: number; wordmark?: boolean };

export const technologyRows: readonly (readonly Technology[])[] = [
  [
    { label: "OpenAI", file: "logo-openai-full.webp", width: 118, height: 32, wordmark: true },
    { label: "Claude", file: "logo-claude-full_2.webp", width: 149, height: 32, wordmark: true },
    { label: "Gemini", file: "logo-gemini-full_2.png", width: 140, height: 32, wordmark: true },
  ],
  [
    { label: "github", file: "github.webp", width: 33, height: 32 },
    { label: "Ruby on Rails", file: "rails.webp", width: 91, height: 32 },
    { label: "Node.js", file: "nodejs.webp", width: 29, height: 32 },
    { label: "react", file: "react.webp", width: 32, height: 32 },
    { label: "Next.js", file: "nextjs.webp", width: 118, height: 24 },
    { label: "iOS", file: "ios_v2-1.webp", width: 53, height: 26 },
  ],
  [
    { label: "Redis", file: "redis_v2.webp", width: 37, height: 32 },
    { label: "Android", file: "android_v2.webp", width: 56, height: 32 },
    { label: "Figma", file: "figma.webp", width: 32, height: 32 },
    { label: "Rollbar", file: "rollbar-seeklogo-1.webp", width: 38, height: 32 },
    { label: "AWS", file: "aws_v2.webp", width: 53, height: 32 },
    { label: "Linear", file: "linear.webp", width: 32, height: 32 },
  ],
  [
    { label: "Kubernetes", file: "kubernetes.webp", width: 33, height: 32 },
    { label: "AWS S3", file: "amazon-s3.webp", width: 27, height: 32 },
    { label: "Notion", file: "notion.webp", width: 31, height: 32 },
    { label: "DigitalOcean", file: "digitalocean.webp", width: 32, height: 32 },
    { label: "WordPress", file: "wordpress.webp", width: 32, height: 32 },
  ],
];

export const awards = [
  { year: 2026, label: "Certified Partner of the Claude Partner Network", file: "ClaudePartnerNetwork_1.webp", width: 62, height: 62 },
  { year: 2026, label: "Clutch Top 100 Fastest Growing Companies", file: "awards-clutch100-2026.webp", width: 94, height: 100 },
  { year: 2026, label: "50Pros Top 10 Global Leader", file: "awards-global-leader-10-2026.webp", width: 100, height: 100 },
  { year: 2025, label: "The Manifest Most Reviewed UX Company", file: "Manifest_Award_Logo_1.webp", width: 54, height: 77 },
  { year: 2024, label: "New York Product Design Award", file: "NY_2024_award.webp", width: 67, height: 86 },
  { year: 2024, label: "Inc. 5000 Fastest Growing Company", file: "Inc.-5000_v1_award.webp", width: 61, height: 61 },
  { year: 2023, label: "Best of CES Design Award", file: "CES-BestOf_2023_1.1_award.webp", width: 70, height: 96 },
  { year: 2020, label: "Forbes Business Award", file: "Forbes_2020_v2.2_award.webp", width: 70, height: 39 },
] as const;

type Testimonial = NavLink & { name: string; title: string; quote: string; logo: string; logoWidth: number; avatar: string };

export const testimonials: readonly Testimonial[] = [
  {
    label: "KCRW", href: "/case-studies/kcrw-member-experience-platform", name: "Nathalie Hill", title: "Chief Audience Officer",
    quote: "Goji Labs was exactly what we needed. Their team brought clarity, creativity, and momentum to a project that’s central to how we engage our audience. They’ve completely re-energized our digital experience.",
    logo: "logo-kcrw-146x104.webp", logoWidth: 53, avatar: "Nathalie-Hill-100x100.webp",
  },
  {
    label: "Educated Choices Program", href: "/case-studies/ecp-digital-classroom-tools", name: "Debbie Cravey", title: "Development Manager",
    quote: "They designed and implemented a new on-demand platform that’s far more accessible. Their team was professional, skilled, and responsive, giving us weekly breakdowns of completed work along the way.",
    logo: "logo-ecp_v5-269x104.webp", logoWidth: 98, avatar: "debbie-cravey-100x100.webp",
  },
  {
    label: "BYOU", href: "/case-studies/byou-dating-app-ux-overhaul", name: "Aaron Fleisher", title: "Founder",
    quote: "My experience with Goji Labs has been nothing but positive. The team is talented, passionate, and truly enjoyable to work with.",
    logo: "logo-byou-341x104.webp", logoWidth: 125, avatar: "aaron-fleisher-100x100.webp",
  },
  {
    label: "k-ID", href: "/case-studies/kid-child-safety-verification-platform", name: "Kieran Donovan", title: "CEO",
    quote: "David, Adam, and the entire Goji Labs team are excellent. They combine outstanding technical skills with a tireless work ethic, making them great partners all around.",
    logo: "logo-kid-122x104.webp", logoWidth: 45, avatar: "kieran-donovan-100x100.webp",
  },
  {
    label: "Gaido", href: "/case-studies/gaido-authentic-travel-discovery-app", name: "Jack Lozyniak", title: "Founder",
    quote: "Goji Labs built a strong mobile app product that’s scheduled for release next month. The team was highly communicative about timelines and even delivered several features ahead of schedule.",
    logo: "logo-gaido-270x104.webp", logoWidth: 99, avatar: "jack-lozyniak-100x100.webp",
  },
  {
    label: "Hard Assets Alliance", href: "/case-studies/hard-asset-alliance-precious-metals-platform", name: "Alex Daley", title: "CEO of Hard Assets Alliance",
    quote: "Goji was very professional. I never came to a meeting doubting whether or not they would be prepared for it.",
    logo: "logo-hard-sssets-472x104.webp", logoWidth: 172, avatar: "alex-daley-testimonials.jpeg",
  },
  {
    label: "Fitness Pact", href: "/case-studies/fitness-pact-goal-commitment-app", name: "Jack Merino", title: "Founder",
    quote: "I engaged Goji Labs to design and build our fitness motivation app from scratch—user stories, feature set, and interface included. They delivered a functioning, bug-free app and stayed punctual, communicative, and on budget.",
    logo: "logo-fitness-pact-162x104.webp", logoWidth: 59, avatar: "jack-merino-100x100.webp",
  },
  {
    label: "TGS", href: "/case-studies/tgs-energy-intelligence-dashboard", name: "Natasha Wilson", title: "Digital Marketing Manager",
    quote: "Since launch, I’ve seen engagement up 6%, page views up 25%, and total users up 5%. They were consistently on time, communicative, and easy to work with. I was genuinely impressed by their professionalism, expertise, and creative, forward-thinking design.",
    logo: "logo-tgs-219x104.webp", logoWidth: 80, avatar: "natasha-wilson-100x100.webp",
  },
  {
    label: "Wayfarer", href: "/case-studies/wayfarer-digital-car-tour-app", name: "Ric Arthur", title: "CEO",
    quote: "The Goji Labs team was competent, collaborative, and honest. They used Google Hangouts and Docs to keep us updated, and when they didn’t have an immediate answer, they worked quickly to find solutions and communicate them clearly.",
    logo: "logo-wayfarer_v2-525x104.webp", logoWidth: 192, avatar: "Ric-Arthur-100x100.webp",
  },
  {
    label: "Kabata", href: "/case-studies/kabata-ai-fitness-equipment", name: "Brian Lovera", title: "Co-founder & CTO",
    quote: "Working with David and his team was a great experience. They were sharp, efficient, and able to adapt quickly to meet our needs.",
    logo: "logo-kabata-547x104.webp", logoWidth: 200, avatar: "brian-lovera-100x100.webp",
  },
  {
    label: "ADAK", href: "/case-studies/adak-athlete-community-platform-app", name: "Michael Krone", title: "Founder",
    quote: "We partnered with Goji Labs for a complete app build, and they delivered. Their team handled the project professionally, and I’d highly recommend them.",
    logo: "logo-adak-166x104.webp", logoWidth: 61, avatar: "michael-krone-100x100.webp",
  },
];

