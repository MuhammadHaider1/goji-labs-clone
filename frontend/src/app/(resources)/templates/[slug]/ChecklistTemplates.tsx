import Image from "next/image";
import Link from "next/link";
import { templateTitles } from "@goji/backend/form-options";
import { LetsTalk } from "@/components/layout/SiteFooter";
import type { Template } from "../templates";
import { Action, FeatureGrid, RequestForm, Section, SplitHero } from "./TemplateSections";
import styles from "./Article.module.css";

export function DesignRubric({ template }: { template: Template }) {
  return (
    <>
      <Section>
        <SplitHero title="Design Skills Mastery Rubric – Unlock Your Team’s Potential" intro={template.summary}
          media={<Image src="/templates/lead-rubric-hero.webp" alt="Design evaluation rubric preview" width={455} height={455} loading="eager" unoptimized />}
          action={<Action href="#rubric-form">Get Your Rubric</Action>} />
        <FeatureGrid items={[
          { title: "Skill Clarity", copy: "Decode designer proficiencies at every level." },
          { title: "Growth Blueprint", copy: "Identify the next skills for each designer to develop." },
          { title: "Team Harmony", copy: "Give your team a shared language for feedback and growth." },
        ]} />
      </Section>
      <Section tone="dark">
        <h2>What You Get</h2>
        <p>This Designer Evaluation Rubric is your chance to seamlessly align team capabilities, foster growth, and distill a foundation for design excellence.</p>
        <FeatureGrid items={[
          { value: "8", title: "Skill Evaluations" }, { value: "4", title: "Product Designer Levels" },
          { value: "8", title: "Growth Pathways" }, { value: "1", title: "Unifying Strategy" },
        ]} />
        <FeatureGrid columns={2} items={[
          { title: "Table Rubric", image: "lead-rubric-img1.webp", copy: "Compare skills across the four product designer levels." },
          { title: "Visual Graph Template", image: "lead-rubric-img2.webp", copy: "Plot each designer’s strengths and areas for development." },
          { title: "Growth Pathways", image: "lead-rubric-img3.webp", copy: "Use the evaluation to choose a path for growth." },
          { title: "Bonus Webinar", image: "lead-rubric-img4.webp", copy: "See how to put the evaluation rubric into practice with your team." },
        ]} />
      </Section>
      <Section tone="light">
        <h2>Unlock True Design Team Excellence</h2>
        <p>From providing crystal clear insights into each designer’s strengths and areas for development to facilitating strategic hiring decisions, this tool is your gateway to fostering a harmonious and highly skilled design team.</p>
        <FeatureGrid items={[
          { title: "Empower Your Team", copy: "By identifying the strengths and areas of improvement, you’ll be able to offer the right resources, courses, and mentorship opportunities to your designers." },
          { title: "Boost Productivity & Morale", copy: "When designers are aware of their skill levels and growth opportunities, they’re more likely to be engaged, motivated, and productive." },
          { title: "Strategic Hiring & Training", copy: "Use our rubric as a reference for hiring new talents and training existing members. Ensure that you have a balanced and skilled team ready to take on any challenge." },
        ]} />
      </Section>
      <Section tone="light">
        <h2>What You Get</h2>
        <FeatureGrid items={[
          { value: "58%", title: "of employees trust strangers over their own boss", copy: "The same study highlighted the importance of regular feedback and recognition in establishing trust.", credit: "Harvard Business Review" },
          { value: "1/3", title: "of U.S. workers are engaged in their work", copy: "When employees believe that their unique skills and contributions are acknowledged, they’re more likely to be engaged.", credit: "Gallup’s State of the American Workplace report" },
          { value: "70%", title: "of employee engagement is linked directly to their manager", copy: "The research points to the role of the manager’s behavior, leadership style, communication, and feedback.", credit: "Gallup’s State of the American Workplace report" },
        ]} />
      </Section>
      <RequestForm id="rubric-form" title={templateTitles.rubric} linkedIn
        artwork={<Image src="/templates/lead-rubric-form.webp" alt="" width={450} height={637} unoptimized />} />
      <LetsTalk />
    </>
  );
}

export function DueDiligence() {
  return (
    <>
      <Section>
        <SplitHero title={<>The Digital Due Diligence Checklist &amp; Playbook for Private Equity and VC<span>.</span></>}
          intro="Discover how to assess digital assets with clarity and confidence. This Digital Due Diligence (DDD) playbook helps private equity teams uncover hidden value, reduce risk, and make smarter investment decisions in today’s complex digital landscape."
          media={<Image src="/templates/lead-checklist-book-hero.webp" alt="Digital Due Diligence Playbook cover" width={385} height={450} loading="eager" unoptimized />}
          action={<Action href="#ddd-form">Get Your Checklist</Action>} />
        <FeatureGrid items={[
          { title: "A rundown on the financial impacts of effective DDD" }, { title: "A comprehensive digital due diligence checklist" },
          { title: "Expert insights on navigating the complexities of DDD" },
        ]} />
      </Section>
      <Section tone="dark">
        <h2>What You Get</h2>
        <FeatureGrid items={[
          { title: "Private Equity Playbook PDF", image: "lead-checklist-book-img1.webp", copy: "Get expert product insights into product audits and a comprehensive breakdown of the questions you need to ask in your process." },
          { title: "Digital Due Diligence Checklist", image: "lead-checklist-book-img2.webp", copy: "Organize the way you go through all the essential product audit criteria with a copy of our DDD checklist." },
        ]} />
      </Section>
      <Section tone="light">
        <p>You might be wondering…</p>
        <h2>What is Digital Due Diligence?</h2>
        <p>The modern PE landscape demands more than just financial and operational understanding. These days, uncovering the hidden value (or challenges) within a company’s digital assets with <Link href="/services/digital-product-audit-services">Digital Product Audits</Link> is crucial for informed investment decisions. That’s where digital due diligence (DDD) comes in.</p>
        <h3>Why Use a Digital Due Diligence Checklist?</h3>
        <FeatureGrid items={[
          { title: "Organization and Efficiency", copy: "Ensures you cover all essential areas without missing critical details." },
          { title: "Standardization", copy: "Allows for consistent and comparative evaluations across different target companies." },
          { title: "Collaboration", copy: "Facilitates teamwork and communication among internal DDD teams and external advisors." },
          { title: "Risk mitigation", copy: "Helps identify and address potential digital risks early on in the PE process." },
        ]} />
      </Section>
      <Section>
        <div className={styles.mediaRow}>
          <h2>How We Conduct a Comprehensive Digital Due Diligence</h2>
          <Image src="/templates/Development_2.webp" alt="" width={671} height={474} unoptimized />
        </div>
        <FeatureGrid columns={2} items={[
          { title: "UX/UI Audit", copy: "Understand how users interact with the product, identify pain points, and uncover opportunities for improvement." },
          { title: "Market Audit", copy: "Get a clear snapshot of your acquisition’s market position. Understand competitors, identify market gaps, and discover untapped opportunities." },
          { title: "Code Audit", copy: "Assess the technical backbone of your digital product. Identify inefficiencies, vulnerabilities, and areas for technological advancement." },
          { title: "Strategy Audit", copy: "Evaluate the existing digital strategy. Understand its alignment with business goals, market demands, and future scalability." },
        ]} />
        <Action href="#ddd-form">Get Your Checklist</Action>
      </Section>
      <Section tone="light">
        <h2>What You Get</h2>
        <FeatureGrid items={[
          { value: "56%", title: "of M&A deals experience post-merger technology integration issues and significant cost overruns and performance declines." },
          { value: "30%", title: "of acquisition value can be eroded by hidden technology debt, outdated software, and security vulnerabilities." },
          { value: "33%", title: "of developers’ time is spent dealing with technical debt, slowing down the introduction of new features." },
          { value: "25%", title: "higher customer lifetime value is realized by companies with optimized user experiences and data-driven strategies." },
        ]} />
      </Section>
      <RequestForm id="ddd-form" title={templateTitles.diligence} linkedIn
        artwork={<Image src="/templates/lead-checklist-book-form.webp" alt="" width={470} height={551} unoptimized />} />
      <LetsTalk />
    </>
  );
}
