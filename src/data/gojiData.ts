export type NavLink = {
  readonly label: string;
  readonly href: `/${string}`;
};

export type NavGroup = NavLink & {
  readonly id: "services" | "verticals" | "company";
  readonly links: readonly NavLink[];
};

export type NavItem = NavLink | NavGroup;

const serviceLinks: readonly (NavLink & { footerLabel?: string })[] = [
  { label: "AI Development", href: "/ai-product-development" },
  { label: "App & Software Development", href: "/software-development" },
  { label: "Product Design", footerLabel: "UI/UX Design", href: "/ux-ui-design" },
  { label: "Product Strategy", href: "/product-management" },
];
const work: NavLink = { label: "Work", href: "/case-studies" };
const verticals: NavGroup = {
  id: "verticals", label: "Verticals", href: "/industries",
  links: [
    { label: "Industries", href: "/industries" },
    { label: "Use Cases", href: "/use-cases" },
  ],
};
const company: NavGroup = {
  id: "company", label: "Company", href: "/about",
  links: [
    { label: "About Us", href: "/about" },
    { label: "Blog", href: "/blog" },
    { label: "Careers", href: "/careers" },
    { label: "Guides", href: "/guides" },
  ],
};

export const navigation: readonly NavItem[] = [
  { id: "services", label: "Services", href: "/services", links: serviceLinks },
  work, verticals, company,
];

export const footerGroups: readonly { label: string; links: readonly NavLink[] }[] = [
  { label: "Services", links: serviceLinks.map(({ href, label, footerLabel }) => ({ href, label: footerLabel ?? label })) },
  { label: "Clients", links: [{ ...work, label: "Case Studies" }, ...verticals.links] },
  { label: company.label, links: company.links },
  { label: "Resources", links: [
    { label: "FAQ", href: "/about/faq" }, { label: "Locations", href: "/areas-we-serve" },
    { label: "Press", href: "/press" }, { label: "Templates", href: "/templates" },
  ] },
];

export const bookingCta: NavLink = { label: "Get Started", href: "/book-a-call" };
export const mobileBookingCta: NavLink = { ...bookingCta, label: "Book a call" };
export const talkCta: NavLink = { label: "Let's Talk", href: "/contact" };
export const contactEmail = "muhammedhaider915@gmail.com";
export const contactPhone = { label: "+1 (213) 816-1285", href: "tel:12138161285" };

export const socialLinks = [
  { label: "LinkedIn", href: "/social/linkedin" },
  { label: "X", href: "/social/x" },
  { label: "Instagram", href: "/social/instagram" },
] as const;

