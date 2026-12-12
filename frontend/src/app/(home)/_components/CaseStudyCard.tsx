"use client";

import Image from "next/image";
import Link from "next/link";
import type { FeaturedStudy } from "@/data/work/featuredStudies";
import useCaseStudyPreview from "@/hooks/useCaseStudyPreview";
import styles from "./CaseStudyCard.module.css";

export default function CaseStudyCard({ study, tabIndex }: { study: FeaturedStudy; tabIndex?: number }) {
  const { media, canvas, hoverHandlers, focusHandlers, videoProps } = useCaseStudyPreview(study.metrics, study.wide);
  const base = `/home/work/${study.media}`;

  return (
    <Link href={study.href} prefetch={false} draggable={false} tabIndex={tabIndex} className={styles.study} data-wide={study.wide || undefined}
      {...hoverHandlers} {...focusHandlers}>
      <div ref={media} className={styles.studyMedia}>
        <video src={`${base}.mp4`} {...videoProps} />
        <picture>
          <source media="(max-width: 550px)" srcSet={`${base}-mobile.webp`} />
          <Image src={`${base}.webp`} alt="" width={study.wide ? 750 : 500} height={500} draggable={false} unoptimized />
        </picture>
        <canvas ref={canvas} aria-hidden="true" />
        <span className={styles.staticMetrics}>{study.metrics.map(({ value, copy }) => <span key={value}><strong>{value}</strong>{copy}</span>)}</span>
      </div>
      <p className={styles.studyName}>{study.label}</p>
      <p className={styles.studyDescription}>{study.description}</p>
    </Link>
  );
}
