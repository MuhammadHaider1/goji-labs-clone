"use client";

import Image from "next/image";
import Link from "next/link";
import { Fragment, useEffect, useRef, useState, type PointerEvent } from "react";
import type { ArchiveStudy } from "@/data/work/caseStudyArchive";
import useCaseStudyPreview from "@/components/sections/useCaseStudyPreview";
import type { ArchiveView } from "./CaseStudyArchive";
import styles from "./CaseStudyArchive.module.css";

function Metrics({ metrics }: { metrics: ArchiveStudy["metrics"] }) {
  if (!metrics.length) return null;
  return (
    <dl className={styles.metrics} data-kpis="">
      {metrics.map(({ copy, direction, value }) => <div key={copy}>
        <dt>{copy}</dt>
        <dd>{direction && <svg data-direction={direction} viewBox="0 0 22 30" fill="none" aria-hidden="true">
          <path d="M11 29V3m-8.5 8.5L11 3l8.5 8.5" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>}{value}</dd>
      </div>)}
    </dl>
  );
}

function GridCard({ study, index }: { study: ArchiveStudy; index: number }) {
  const { media, canvas, hoverHandlers, focusHandlers, videoProps } = useCaseStudyPreview(study.overlay, false);
  return (
    <article className={styles.card} {...hoverHandlers}>
      <div className={styles.media} data-work-media="" ref={media}>
        {study.video && <video src={study.video} {...videoProps} />}
        <Image src={study.image} width={500} height={500} unoptimized alt="" loading={index < 4 ? "eager" : "lazy"} />
        {study.overlay.length > 0 && <canvas ref={canvas} aria-hidden="true" />}
      </div>
      <div className={styles.caption}>
        <Link className={styles.client} data-work-name="" href={study.href} target="_blank" rel="noopener" prefetch={false}
          aria-label={`Read more about ${study.label}`} {...focusHandlers}>{study.label}</Link>
        {study.tags.length > 0 && <p className={styles.tags} data-work-tags="">{study.tags.map((tag, i) => (
          <Fragment key={tag.href}>{i > 0 && " "}<Link href={tag.href} target="_blank" rel="noopener" prefetch={false}>#{tag.label}</Link></Fragment>
        ))}</p>}
        <Metrics metrics={study.metrics} />
      </div>
    </article>
  );
}

function ListRows({ studies }: { studies: ArchiveStudy[] }) {
  const [hovered, setHovered] = useState<ArchiveStudy | null>(null);
  const preview = useRef<HTMLDivElement>(null);

  function position(event: PointerEvent) {
    const element = preview.current;
    if (!element) return;
    const above = event.clientY - element.offsetHeight - 12;
    const x = Math.min(event.clientX + 14, window.innerWidth - element.offsetWidth - 16);
    element.style.translate = `${x}px ${above < 72 ? event.clientY + 24 : above}px`;
  }

  return <>
    {studies.map((study) => (
      <Link key={study.href} className={styles.row} href={study.href} target="_blank" rel="noopener" prefetch={false}
        onPointerEnter={(event) => {
          if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
          position(event);
          setHovered(study);
        }} onPointerMove={position} onPointerLeave={() => setHovered(null)}>
        <div className={styles.rowMain}>
          {study.primaryIndustry && <span>{study.primaryIndustry}</span>}
          <strong>{study.label}</strong>
          {study.description && <p>{study.description}</p>}
        </div>
        <Metrics metrics={study.metrics} />
      </Link>
    ))}
    <div className={styles.float} ref={preview} data-active={hovered ? "" : undefined} aria-hidden="true">
      {hovered && <>
        <Image src={hovered.listImage || hovered.image} alt="" width={750} height={500} unoptimized />
        {hovered.video && <video key={hovered.video} src={hovered.video} poster={hovered.listImage || hovered.image}
          muted loop playsInline autoPlay={!window.matchMedia("(prefers-reduced-motion: reduce)").matches} />}
      </>}
    </div>
  </>;
}

export default function ArchiveResults({ studies, view }: { studies: ArchiveStudy[]; view: ArchiveView }) {
  const results = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = results.current;
    if (!root || !("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cards = root.querySelectorAll<HTMLElement>(`:scope > ${view === "grid" ? "article" : "a"}:not([data-revealed])`);
    const observer = new IntersectionObserver((entries) => {
      let stagger = 0;
      for (const entry of entries) {
        if (!entry.isIntersecting && entry.boundingClientRect.bottom > 0) continue;
        const card = entry.target as HTMLElement;
        card.style.setProperty("--reveal-delay", `${Math.min(stagger++, 3) * 90}ms`);
        card.setAttribute("data-revealed", "");
        card.removeAttribute("data-pending");
        observer.unobserve(card);
      }
    }, { rootMargin: "0px 0px -12%" });
    for (const card of cards) {
      card.setAttribute("data-pending", "");
      observer.observe(card);
    }
    return () => observer.disconnect();
  }, [studies.length, view]);

  return <div ref={results} className={view === "grid" ? styles.grid : styles.list} data-view={view}>
    {view === "grid" ? studies.map((study, i) => <GridCard key={study.href} study={study} index={i} />) : <ListRows studies={studies} />}
  </div>;
}
