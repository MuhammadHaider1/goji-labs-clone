import Image from "next/image";
import { templateTitles } from "@goji/backend/form-options";
import LoopingVideo from "@/components/ui/LoopingVideo";
import type { Template } from "../templates";
import { Action, FeatureGrid, RequestForm, Section, SplitHero } from "./TemplateSections";
import styles from "./Article.module.css";

const video = { src: "/templates/templates-loaders_v1.mp4", poster: "/templates/loaders-poster.webp", width: 1600, height: 1350 };
const steps = [
  "Import the .json file into your app or website via LottieFiles or your framework of choice.",
  "Customize the colors using the included instructions or within the After Effects project file.",
  "Drop it into your product and improve your UI instantly.",
];
const questions = [
  { question: "Can I Use These Animations in Commercial Projects?", answer: "Yes! These loaders are free to use in personal or commercial projects. No attribution required, though we appreciate a shoutout!" },
  { question: "Can I Customize the Animations?", answer: "Absolutely. Each animation is fully customizable using Lottie or the Adobe After Effects project file." },
  { question: "What Formats are Included?", answer: "Each loader comes as a .json (Lottie), GIFs, AE project file, and .mp4 previews." },
  { question: "Do I need to credit Goji Labs?", answer: "No, but if you do share or publish them, feel free to link back to this page!" },
];

export default function AnimatedLoaders({ template }: { template: Template }) {
  return (
    <>
      <Section>
        <SplitHero
          title={<>Free Animated Loaders – Download Customizable UI Loaders<span>.</span></>}
          intro={`${template.summary} Built in After Effects and exported via Lottie for cross-platform performance.`}
          media={<LoopingVideo video={video} label="Preview of the customizable loader animations" />}
          action={<Action href="#form-download-loaders">Download Loaders</Action>}
        />
      </Section>
      <Section tone="dark">
        <h2>What’s Inside</h2>
        <p>You’ll get 10 premium Lottie loader animations—each crafted to elevate the polish and responsiveness of your product’s user experience.</p>
        <FeatureGrid items={[
          { title: "Strategy-Led Discovery", copy: "We start by understanding your users, business goals, and market. Through research and synthesis, we define the right problem to solve—so we build with purpose, not assumptions." },
          { title: "Insight-Driven Design", copy: "We move from ideation to interaction—aligning on scope, exploring solutions, and designing experiences that are intuitive, testable, and built to last." },
          { title: "Scalable Development", copy: "We architect smart systems and ship clean code—focused on scalability, performance, and technical clarity. Every build is paired with iteration and testing to ensure long-term value." },
        ]} />
      </Section>
      <Section>
        <h2>How to Use: Simple Steps to Start Using Your Lottie loaders</h2>
        <ol className={styles.steps}>
          {steps.map((step, index) => (
            <li key={step}>
              <picture>
                <source media="(prefers-reduced-motion: reduce)" srcSet={`/templates/How-to-Use-${index + 1}.webp`} />
                <Image src={`/templates/How-to-Use-${index + 1}.gif`} alt="" width={672} height={474} unoptimized />
              </picture>
              <p>{step}</p>
            </li>
          ))}
        </ol>
      </Section>
      <Section>
        <h2>Questions<br /><span>&amp;</span> Answers</h2>
        <div className={styles.questions}>
          {questions.map(({ question, answer }) => (
            <details name="loader-faq" key={question}><summary>{question}</summary><p>{answer}</p></details>
          ))}
        </div>
      </Section>
      <RequestForm id="form-download-loaders" title={templateTitles.loaders} emailLabel="Work Email" />
    </>
  );
}
