import industryLabels from "@/data/industryLabels.json";

type IndustrySlug = keyof typeof industryLabels;

const descriptions: Record<IndustrySlug, string> = {
  "ai-software-development": "We help businesses design and build AI-powered products that are intuitive, ethical, and scalable. From machine learning platforms to AI-driven experiences, we focus on making complex technology usable.",
  "community-social-media-product-development": "Build meaningful digital spaces where engagement feels natural and growth is sustainable. From scalable platforms to human-centered design, connect audiences through clarity, trust, and purpose.",
  "ecommerce-retail-product-development": "We design custom eCommerce platforms that drive growth, retention, and brand loyalty. From mobile shopping to subscription models, we make online buying seamless.",
  "education-product-development": "We partner with schools, edtech companies, and nonprofits to create engaging digital learning platforms. Our work helps educators scale access, improve student outcomes, and modernize the classroom experience.",
  "energy-sustainability-product-development": "We create platforms that make clean energy, utilities, and climate data accessible and actionable. Our solutions help organizations drive sustainability while improving user adoption.",
  "enterprise-product-development": "Transform complex operations into seamless digital systems that scale across teams and markets. Strategy-led design and development turn enterprise challenges into measurable progress.",
  "finance-blockchain-product-development": "We design and develop fintech products that make managing money simple, transparent, and secure. From investment apps to banking tools, we help financial services scale with confidence.",
  "gaming-product-development": "Deliver immersive, high-performance experiences that keep players engaged. From app development to live data systems, create gaming products built for speed, community, and growth.",
  "government-product-development": "We help public organizations modernize services with user-friendly digital platforms. By making resources accessible and intuitive, we connect communities to the tools they need.",
  "healthcare-fitness-product-development": "We build HIPAA-compliant healthcare platforms that improve patient care and provider efficiency. From telehealth to wellness apps, we bring clarity and trust to digital health.",
  "human-resources-recruiting-product-development": "We design HR tech tools that streamline recruiting, onboarding, and employee engagement. Our platforms empower teams to focus less on admin and more on people.",
  "insurance-product-development": "We modernize insurance platforms to simplify claims, policies, and customer experiences. Our work helps insurers reduce complexity and increase trust with their users.",
  "legal-regulation-tech-product-development": "We create digital products that simplify compliance, case management, and client engagement. From rescuing legaltech platforms to accelerating established firm software, we make complex processes intuitive.",
  "logistics-transportation-product-development": "We build tools that bring visibility, speed, and accuracy to global supply chains. From fleet management to inventory tracking, our platforms make operations smarter.",
  "entertainment-media-product-development": "We build digital products that connect audiences to content in new and interactive ways. Whether streaming, gaming, or fan engagement, our work helps entertainment brands scale their reach.",
  "nonprofit-product-development": "We partner with mission-driven organizations to create scalable, impactful digital tools. Our platforms help nonprofits expand reach, increase donations, and deepen engagement.",
  "private-equity-product-development": "Accelerate portfolio performance through digital innovation. Strategy, software, and design unite to modernize operations and unlock enterprise value.",
  "real-estate-product-development": "We design digital platforms that simplify buying, selling, and managing property. From PropTech marketplaces to tenant tools, we make real estate experiences seamless.",
  "saas-platform-development": "Create SaaS platforms that simplify workflows and scale effortlessly. With clear strategy and intuitive design, productivity tools become engines for efficiency and retention.",
  "travel-hospitality-product-development": "We design travel and hospitality platforms that make discovery, booking, and guest experiences effortless. From apps to concierge tools, we help brands delight travelers at every touchpoint.",
};

export const industries = Object.entries(industryLabels).map(([slug, label]) => ({
  slug,
  href: `/industries/${slug}` as const,
  label,
  description: descriptions[slug as IndustrySlug],
}));
