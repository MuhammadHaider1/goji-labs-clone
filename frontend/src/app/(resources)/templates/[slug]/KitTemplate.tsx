import Image from "next/image";
import { templateTitles } from "@goji/backend/form-options";
import { LetsTalk } from "@/components/layout/SiteFooter";
import type { Template } from "../templates";
import { Action, FeatureGrid, RequestForm, Section } from "./TemplateSections";
import styles from "./Article.module.css";

const loFi = {
  heading: "Get Your Mobile Lo-Fi UI Kit",
  hero: "lead-lofi-hero.webp",
  included: ["Component properties, states, and variants for all input components!", "Lo-fi versions of many common iOS components!", "It’s 100% FREE"],
  section: "Speed Up Your Design",
  description: "In this kit, you’ll find simple color styles, a robust type scale, and many components that’ll help you hit the ground running. There are also examples and instructions on how to use the styles as well as example screens using the components for inspiration.",
  formTitle: templateTitles.mobileKit,
};

const requirements = {
  heading: "Product Requirements Document",
  hero: "lead-prd-hero.webp",
  included: ["Outline your product’s goals & problems", "Challenge critical assumptions & define success metrics", "Reduce risk and drive growth through revenue"],
  section: "Don’t Let Your Product Vision Fall Short",
  description: "Simplify your product strategy communication with Goji Labs’ fillable product requirements document template. Clearly outline problems, solutions, & expected impact for efficient alignment & development. With our template, you can easily communicate your product strategy to your design and development team, and ensure that everyone is on the same page.",
  formTitle: templateTitles.requirements,
};

export default function KitTemplate({ template }: { template: Template }) {
  const isLoFi = template.slug === "mobile-lo-fi-ui-kit";
  const kit = isLoFi ? loFi : requirements;
  return (
    <>
      <Section>
        <header className={styles.banner}>
          <div className={styles.bannerCopy}>
            <h1>{kit.heading}</h1>
            {isLoFi ? (
              <dl className={styles.figures}>
                <div><dt>modular components</dt><dd>140</dd></div>
                <div><dt>time-saving mobile styles</dt><dd>35+</dd></div>
              </dl>
            ) : <p>{template.summary}</p>}
            <Action href="#lofi-form">Get a Copy</Action>
          </div>
          <div className={styles.bannerArt}>
            <Image src={`/templates/${kit.hero}`} alt="" fill unoptimized loading="eager" />
          </div>
        </header>
        <h2>What’s Included?</h2>
        <FeatureGrid items={kit.included.map((title) => ({ title }))} />
      </Section>
      <Section tone="dark">
        <div className={styles.mediaRow}>
          <div><h2>{kit.section}</h2><p>{kit.description}</p></div>
          <Image src="/templates/lead-lofi-img1.webp" alt="" width={570} height={501} unoptimized />
        </div>
      </Section>
      <RequestForm id="lofi-form" title={kit.formTitle} emailLabel={isLoFi ? "Email" : "Company Email"} linkedIn={isLoFi} />
      <LetsTalk />
    </>
  );
}
