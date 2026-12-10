import Image from "next/image";
import ProductCompassQuiz from "./ProductCompassQuiz";
import { Action, BackToTemplates, FeatureGrid, Section } from "./TemplateSections";
import styles from "./Article.module.css";

const quiz = "#product-compass-quiz";

export default function ProductCompass() {
  return (
    <>
      <Section>
        <header className={styles.quiz}>
          <div>
            <h1>Find Your Best-Fit Product Strategy with Our Quiz<span>.</span></h1>
            <p>Whether you like data-driven decisions, aggressive and experimental hypotheses, or both, our Product Compass Quiz (PCQ) will help you discover what strategy we recommend that matches your product goals.</p>
            <Action href={quiz}>Take the Quiz</Action>
          </div>
          <Image src="/templates/quiz.svg" alt="" width={550} height={319} loading="eager" unoptimized />
        </header>
      </Section>
      <Section tone="light">
        <h2>Take the Quiz to Find Your Strategy</h2>
        <FeatureGrid items={[
          { title: "The Light Strategy: ‘POC’—test product-market viability", copy: "Get insights that’ll help you navigate your product launch while sidestepping common mistakes." },
          { title: "The Lightening Strategy: ‘MVP’—reduce risk & generate revenue", copy: "Learn about the various product launch approaches and discover the one that aligns with your vision best." },
          { title: "The Enlightening Strategy: ‘MLP’—connect with your audience", copy: "Find a clear starting point for crafting a launch strategy that propels your product into an impactful debut." },
        ]} />
        <Action href={quiz}>Take the Quiz</Action>
        <div className={styles.return}><BackToTemplates /></div>
      </Section>
      <section id="product-compass-quiz" className={styles.formSection} aria-labelledby="quiz-title">
        <div className={styles.quizForm}>
          <h2 id="quiz-title">Product Compass Quiz</h2>
          <p>Choose the answers that best describe your product. You can skip any question.</p>
          <ProductCompassQuiz />
        </div>
      </section>
    </>
  );
}
