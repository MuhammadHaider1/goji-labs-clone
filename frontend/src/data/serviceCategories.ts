import type { NavLink } from "./gojiData";

export type ServiceOffering = NavLink & { description: string };

export type ServiceCategory = NavLink & {
  heading: string;
  intro: string;
  pageTitle: string;
  description: string;
  offerings: readonly ServiceOffering[];
};

export const serviceCategories: readonly ServiceCategory[] = [
  {
    label: "AI Product Development",
    href: "/ai-product-development",
    heading: "AI Development",
    intro: "We help organizations turn AI into real products, workflows, and systems that drive measurable outcomes. From defining high-impact opportunities to designing experiences and building scalable solutions, our approach ensures AI is applied with purpose. Every engagement is grounded in strategy, aligned to business goals, and built to perform in real-world conditions.",
    pageTitle: "AI Product Development Services",
    description: "We find the workflow AI genuinely improves, then build it. Sometimes the honest answer is that your product does not need a model.",
    offerings: [
      {
        label: "AI Assistants & Chatbots",
        href: "/services/ai-assistants-conversational-interfaces",
        description: "We design and build AI assistants and conversational chatbot interfaces that automate workflows, support users, and integrate directly into your product and operations. These are not standalone chatbots. They are systems that complete tasks, access real data, and drive measurable outcomes.",
      },
      {
        label: "AI Data Layer & Infrastructure",
        href: "/services/ai-data-layer-infrastructure",
        description: "We design and build the data infrastructure that powers reliable AI systems. From retrieval pipelines to model orchestration, we ensure your AI is grounded in accurate, structured, and usable data.",
      },
      {
        label: "AI Design & UX",
        href: "/services/ai-design-ux",
        description: "We design AI experiences that are clear, usable, and built for real interaction. From conversational interfaces to human-in-the-loop systems, we make AI understandable, trustworthy, and effective in practice.",
      },
      {
        label: "AI Optimization & Continuous Improvement",
        href: "/services/ai-optimization-continuous-improvement",
        description: "We continuously monitor, refine, and improve AI systems to increase accuracy, reduce cost, and expand capability over time. From prompt optimization to system performance, we help your AI evolve as your product and data grow.",
      },
      {
        label: "AI Prototyping & Rapid Validation",
        href: "/services/ai-prototyping-rapid-validation",
        description: "We design and build functional AI prototypes that allow you to test concepts, validate feasibility, and align stakeholders before committing to full development. In a matter of weeks, you can see how AI will actually work in your product or operations.",
      },
      {
        label: "AI Strategy & Opportunity Mapping",
        href: "/services/ai-strategy-opportunity-mapping",
        description: "In just a few weeks, we turn AI ambiguity into a clear, prioritized roadmap. Working with product, engineering, and executive teams, we identify where AI drives real business value, validate feasibility, and define exactly what should be built before development begins.",
      },
      {
        label: "AI Workflow Automation",
        href: "/services/ai-workflow-automation",
        description: "We design and build AI-powered workflows that automate repetitive tasks, streamline operations, and improve efficiency across your organization. By integrating AI into your systems, we help teams move faster without increasing headcount.",
      },
      {
        label: "AI-Enhanced Product Development",
        href: "/services/ai-enhanced-product-development",
        description: "We design and build AI-powered products, copilots, and intelligent features that improve user experience, automate workflows, and unlock new capabilities. From concept to launch, we help teams turn AI into real product value.",
      },
    ],
  },
  {
    label: "App & Software Development",
    href: "/software-development",
    heading: "Custom App & Software Development",
    intro: "We design, build, and scale modern digital products that solve real business challenges. Our team delivers reliable, high-performing software that evolves with your users and your growth.",
    pageTitle: "Custom App and Software Development",
    description: "One team for strategy, design and engineering, whether you are extending a product that is live or rebuilding one that is underperforming.",
    offerings: [
      {
        label: "Agile Software Development",
        href: "/services/agile-software-development",
        description: "We deliver products faster and smarter through agile development. That means constant alignment with your goals, iterative improvements, and results you can see sooner. From healthcare platforms to financial systems, our agile process keeps your product evolving.",
      },
      {
        label: "Android App Development",
        href: "/services/android-app-development-services",
        description: "Android app development focuses on building high-performance applications tailored to the diversity of the Android ecosystem. Each app is designed for speed, security, and seamless integration with device and OS features. The approach blends strong engineering with user-first UX to support long-term stability and scale.",
      },
      {
        label: "iOS App Development",
        href: "/services/ios-app-development",
        description: "iOS app development delivers high-performance native applications optimized for Apple’s ecosystem. Every build leverages Swift, modern architecture, and platform-specific integrations to create a polished and intuitive experience. The approach prioritizes reliability, security, and long-term compatibility.",
      },
      {
        label: "Mobile App Development",
        href: "/services/mobile-app-development-services",
        description: "We build mobile applications that feel seamless, intuitive, and reliable across iOS and Android. For large organizations, that means faster market entry and stronger customer engagement; for technical teams, it means a partner who delivers with depth and precision. From consumer apps to enterprise solutions, our work scales to meet the demands of any industry.",
      },
      {
        label: "Native App Development",
        href: "/services/native-app-development",
        description: "We build native iOS and Android apps that maximize speed, performance, and user experience. That means applications optimized for each platform, delivering reliability and engagement at scale. From entertainment to financial services, our native apps are built for growth.",
      },
      {
        label: "Software Development",
        href: "/services/software-development-services",
        description: "We develop software that solves complex challenges and adapts as your business grows. That means secure, reliable systems designed for efficiency and scalability across industries. From enterprise platforms to SaaS tools, our solutions are built for long-term impact.",
      },
      {
        label: "Web App Development",
        href: "/services/custom-web-app-development-services",
        description: "We create web apps tailored to your exact business needs, with a focus on usability and performance. That means responsive, intuitive platforms that improve operations and customer experience. From logistics systems to education platforms, our apps are designed to grow with you.",
      },
      {
        label: "Web Development",
        href: "/services/web-development",
        description: "Web development is about building secure, scalable websites that deliver performance and long-term reliability. Whether it’s WordPress, Webflow, or fully custom frameworks, the right platform is chosen to match business needs, integrations, and growth plans. Every build is approached with a balance of technical precision, usability, and scalability—ensuring websites not only launch strong but continue to evolve with the business.",
      },
    ],
  },
  {
    label: "UI/UX Design",
    href: "/ux-ui-design",
    heading: "UI/UX Design for High-Impact Digital Products",
    intro: "We create intuitive user experiences backed by research, strategy, and thoughtful design. Every interaction is crafted to reduce friction, deepen engagement, and strengthen product success.",
    pageTitle: "UI/UX Design Services for Digital Products",
    description: "Design tied to the number you are measured on. On one enterprise dashboard this work lifted engagement 6% and revenue-generating traffic 405%.",
    offerings: [
      {
        label: "UI UX Design",
        href: "/services/ux-ui-design-services",
        description: "We design digital products that make complex interactions simple and engaging. That means experiences that drive adoption, retention, and measurable results. From dashboards to mobile apps, our designs are built to last.",
      },
      {
        label: "UI/UX Consulting",
        href: "/services/ux-ui-design-consulting",
        description: "UX/UI design consulting provides expert guidance to refine usability, visual design, and product experience. Through audits, recommendations, and conceptual design work, teams gain clarity on where to improve and how to execute effectively. It’s built to strengthen alignment between user behavior, business goals, and design direction.",
      },
      {
        label: "Usability Testing",
        href: "/services/usability-testing",
        description: "We validate designs and features through real-world user testing. That means clear insight into what works, what doesn’t, and how to improve. From pre-launch prototypes to existing apps, usability testing ensures your product delivers.",
      },
      {
        label: "UX Auditing",
        href: "/services/ux-auditing",
        description: "We identify the friction points keeping your product from performing its best. That means actionable recommendations to improve usability, adoption, and efficiency. From SaaS to financial tools, our audits make your product stronger.",
      },
      {
        label: "UX Competitor Analysis",
        href: "/services/ux-competitor-analysis",
        description: "UX competitor analysis evaluates competitor strengths, weaknesses, and design patterns to reveal opportunities for differentiation. The process benchmarks usability, workflows, and UI to clarify where your product can lead. Insights translate into actionable improvements across experience, clarity, and strategy.",
      },
      {
        label: "UX Research",
        href: "/services/ux-research-services",
        description: "We uncover the insights that turn assumptions into data-driven decisions. That means products aligned with real user needs, reducing risk and improving adoption. From healthcare to eCommerce, our research builds the foundation for successful products.",
      },
      {
        label: "Web App Design",
        href: "/services/web-app-design",
        description: "We design web apps that are clean, modern, and easy to use. That means intuitive workflows that keep users engaged and productive. From real estate platforms to HR systems, we design for impact and scale.",
      },
      {
        label: "Web Design Consulting",
        href: "/services/web-design-consulting",
        description: "We provide expert design guidance to ensure your digital presence supports your goals. That means strategies that connect brand, usability, and conversion. From refreshes to full redesigns, we help you make every page count.",
      },
      {
        label: "Website Redesign",
        href: "/services/website-redesign",
        description: "Website redesign services modernize your site’s UX, messaging, and visual design to improve performance and conversion. The process updates structure, content, responsiveness, and system scalability to match your evolving brand and product. It creates a clearer, faster, and more cohesive digital experience built for long-term growth.",
      },
    ],
  },
  {
    label: "Product Strategy Consulting",
    href: "/product-management",
    heading: "Product Strategy & Management Services",
    intro: "We help you define the right product to build by aligning vision, user needs, and business goals. From roadmap to launch, our strategy guides teams with clarity, direction, and confidence.",
    pageTitle: "Product Strategy and Management Services",
    description: "We work out what to build and in what order, then stay on through delivery. For teams carrying a roadmap that keeps moving.",
    offerings: [
      {
        label: "Dedicated Development Team",
        href: "/services/dedicated-development-team",
        description: "Dedicated development teams embed directly into your workflow to provide consistent delivery, deep product understanding, and long-term support. This model offers the flexibility of an external partner with the reliability of an in-house team. It’s built for teams who need predictable velocity and scalable technical capacity.",
      },
      {
        label: "Digital Product Audit",
        href: "/services/digital-product-audit-services",
        description: "We evaluate your product’s design, technology, and user experience with precision. That means surfacing what works, what doesn’t, and how to improve. From SaaS to financial platforms, our audits provide a clear path forward.",
      },
      {
        label: "Digital Transformation",
        href: "/services/digital-transformation-services",
        description: "Digital transformation modernizes legacy systems, streamlines workflows, and improves technical foundations across your organization. It aligns strategy, UX, and engineering to reduce friction and increase operational efficiency. Each transformation is designed to support long-term scalability and measurable business impact.",
      },
      {
        label: "MVP Development",
        href: "/services/mvp-development",
        description: "We build MVPs that validate ideas quickly and affordably. That means faster launches, user feedback you can act on, and scalable foundations for growth. From consumer apps to enterprise tools, our MVPs set the stage for long-term success.",
      },
      {
        label: "Product Launch Strategy",
        href: "/services/product-launch",
        description: "Product launch strategy aligns positioning, messaging, validation, and go-to-market planning to ensure your product enters the market with clarity and impact. It reduces risk by grounding every decision in user insight and competitive analysis. From pre-launch prep to post-launch adjustments, the approach supports confident, strategic scaling.",
      },
      {
        label: "Product Market Fit",
        href: "/services/product-market-fit",
        description: "Product market fit focuses on validating user demand, refining positioning, and determining whether your product solves a meaningful problem. Through research and testing, key assumptions are clarified before scaling. This process reduces risk and creates a stronger foundation for product growth.",
      },
      {
        label: "Product Strategy Consulting",
        href: "/services/product-strategy-consulting",
        description: "We align vision, business goals, and user needs into a clear strategy. That means roadmaps that reduce risk, clarify priorities, and create momentum. From fintech to nonprofit, our strategy sets products up to thrive.",
      },
      {
        label: "Product Strategy Sprint",
        href: "/services/product-strategy-sprint",
        description: "We compress months of planning into a focused, high-impact sprint. That means clarity on features, risks, and opportunities in weeks instead of months. From healthcare apps to education platforms, our sprints turn uncertainty into direction.",
      },
    ],
  },
];

const overviewOnlyOfferings: readonly ServiceOffering[] = [
  {
    label: "Custom Mobile App Development",
    href: "/services/custom-mobile-app-development",
    description: "Custom mobile app development creates tailored applications built around your product’s unique workflows, objectives, and user needs. Architecture, UX, and engineering are aligned to your goals—not forced into templates. The result is a scalable, secure, and intuitive app built to evolve with your business.",
  },
];

export const serviceOfferings: readonly (ServiceOffering & { category?: ServiceCategory })[] = [
  ...serviceCategories.flatMap((category) => category.offerings.map((offering) => ({ ...offering, category }))),
  ...overviewOnlyOfferings,
].sort((a, b) => a.label.localeCompare(b.label, "en"));

export const servicesOverview: ServiceCategory = {
  label: "All Services",
  href: "/services",
  heading: "Clarity, Built In",
  intro: "From scaling revenue to rebranding with purpose, our services are designed to tackle business-critical challenges. We partner closely with teams to bring clarity to complexity and momentum to execution. Every engagement is focused on building the right product, the right way.",
  pageTitle: "The Best App, Software and Web Development Services",
  description: "Explore Our Comprehensive Range of Digital Solutions. Discover how Goji Labs can meet your technology and design needs.",
  offerings: serviceOfferings,
};

export const serviceDirectories = [servicesOverview, ...serviceCategories];
