export const cities = {
  "los-angeles": {
    name: "Los Angeles", state: "california",
    description: "Delivering product strategy consulting, UI/UX design, and scalable software development for enterprise, nonprofit, and public sector organizations in Los Angeles.",
  },
  "new-york": {
    name: "New York", state: "new-york",
    description: "Designing and developing digital products for enterprise, private equity, finance, and public sector organizations in New York.",
  },
  chicago: {
    name: "Chicago", state: "illinois",
    description: "Partnering with Chicago-based enterprise, nonprofit, and government organizations to design, architect, and scale digital platforms and software systems.",
  },
  dallas: {
    name: "Dallas", state: "texas",
    description: "Partnering with Dallas-based enterprise, nonprofit, and government organizations to design, architect, and scale digital platforms and software systems.",
  },
  houston: {
    name: "Houston", state: "texas",
    description: "Partnering with Houston’s enterprise, private equity-backed, and public sector organizations on digital product strategy, UI/UX design, and software development.",
  },
  philadelphia: {
    name: "Philadelphia", state: "pennsylvania",
    description: "Providing digital product design, strategy consulting, and end-to-end software development for public, nonprofit, and enterprise organizations in Philadelphia.",
  },
  phoenix: {
    name: "Phoenix", state: "arizona",
    description: "Partnering with Phoenix-based enterprise, government, and private equity-backed organizations to plan, design, and develop scalable digital products.",
  },
  "san-antonio": {
    name: "San Antonio", state: "texas",
    description: "Designing and developing digital platforms and applications for government, education, healthcare, and enterprise organizations in San Antonio.",
  },
  "san-francisco": {
    name: "San Francisco", state: "california",
    description: "Providing product strategy consulting, UI/UX design, and software development for enterprise, ESG-driven, and private equity portfolio companies in San Francisco.",
  },
  "san-jose": {
    name: "San Jose", state: "california",
    description: "Delivering digital product strategy, UI/UX design, and software development for enterprise innovation teams and private equity portfolio companies in San Jose.",
  },
  seattle: {
    name: "Seattle", state: "washington",
    description: "Delivering digital product strategy, UI/UX design, and software development for enterprise innovation teams and private equity portfolio companies in Seattle.",
  },
};

export const cityRows = [
  ["los-angeles", "chicago", "dallas", "san-francisco", "houston", "new-york"],
  ["philadelphia", "phoenix", "san-antonio", "san-jose", "seattle"],
] as const satisfies readonly (readonly (keyof typeof cities)[])[];

export const strengths = [
  {
    heading: "We’re a Vetted Team of Top Notch Web & Mobile Developers",
    description: "With decades of shared expertise and experience and hundreds of successful deployments under our belts, we know what we’re doing.",
  },
  {
    heading: "We’re Experienced With Deep Industry Context",
    description: "With over 20 different industries and sectors under our belt, we have worked in FinTech, Healthcare, Education, SaaS, Media & Entertainment, Logistics, and more.",
  },
  {
    heading: "We Have a Simple Philosophy We Live By",
    description: "We don’t simply build software. We’re shaping purposeful digital products that move businesses and people forward.",
  },
  {
    heading: "We Demystify Tech",
    description: "We founded Goji Labs with the mission to help non-technical founders turn their visions into realities. And while we now work with any and all types of orgs and founders, we’re determined to help organizations solve problems with advanced tech.",
  },
  {
    heading: "We Bring Our Best Practices & Domain Expertise to the Table",
    description: "We know user-centered design takes tons of industry knowledge. So, we bring broad industry experience and develop the expertise to match yours.",
  },
  {
    heading: "We’re Practical, Strategy Focused & Down to Earth",
    description: "We know that whether yours is a startup or a nonprofit, you’re looking to make bottom line impacts. We’re perfectly aware of that and we know how to develop beautiful digital products that’ll help you get there.",
  },
];
