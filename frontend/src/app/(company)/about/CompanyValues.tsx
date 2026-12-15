"use client";

import Image from "next/image";
import { useEffect, useRef, type PointerEvent } from "react";
import styles from "./CompanyValues.module.css";

const values = [
  {
    title: "We think like product teams, not just designers.",
    example: "For k-ID, we built the first cross-platform system for safely onboarding kids, and the company raised a $51M Series A within nine months.",
    image: "/case-studies/details/kid-img4_v2.webp", width: 3256, height: 1400,
  },
  {
    title: "We plug in fast, no fluff, no learning curve.",
    example: "Cleantech Group’s marketing director said we learned their business very quickly. The redesign lifted qualified lead conversions 31%.",
    image: "/case-studies/details/cleantech-cs-card.webp", width: 724, height: 517,
  },
  {
    title: "We focus on systems, outcomes, and clarity.",
    example: "On Intterra’s real-time emergency platform, used by 350 agencies nationwide, we cut technical debt by 70%.",
    image: "/case-studies/details/intterragroup-img4_v2.webp", width: 3456, height: 1400,
  },
  {
    title: "We're as strategic as we are executional.",
    example: "Lumistella, the company behind Elf on the Shelf, worked with us from concept through execution, and seasonal campaign conversions rose 34%.",
    image: "/about/lumistella.webp", width: 1536, height: 577,
  },
];

const hoverQuery = "(min-width: 782px) and (hover: hover) and (pointer: fine)";

export default function CompanyValues() {
  const section = useRef<HTMLElement>(null);

  useEffect(() => {
    const rows = section.current?.querySelectorAll("details");
    const showAll = window.matchMedia("(min-width: 782px) and (hover: none)");
    function syncLayout() {
      rows?.forEach((row) => {
        row.name = showAll.matches ? "" : "company-values";
        row.open = showAll.matches;
      });
    }
    syncLayout();
    showAll.addEventListener("change", syncLayout);
    return () => showAll.removeEventListener("change", syncLayout);
  }, []);

  function positionPreview(event: PointerEvent<HTMLDetailsElement>) {
    if (event.pointerType !== "mouse" || !section.current || !window.matchMedia(hoverQuery).matches) return;
    const box = section.current.getBoundingClientRect();
    event.currentTarget.style.setProperty("--photo-x", `${event.clientX - box.left + 14}px`);
    event.currentTarget.style.setProperty("--photo-y", `${event.clientY - box.top + 12}px`);
  }

  return (
    <section ref={section} className={styles.values} aria-labelledby="values-heading">
      <h2 id="values-heading">Our Values</h2>
      <ul>
        {values.map(({ title, example, image, width, height }) => (
          <li key={title}>
            <details name="company-values"
              onPointerEnter={(event) => {
                if (event.pointerType === "mouse" && window.matchMedia(hoverQuery).matches) {
                  event.currentTarget.open = true;
                  positionPreview(event);
                }
              }}
              onPointerMove={positionPreview}
              onPointerLeave={({ currentTarget }) => {
                if (window.matchMedia(hoverQuery).matches && !currentTarget.contains(document.activeElement)) currentTarget.open = false;
              }}
              onFocus={({ currentTarget, target }) => {
                if (target.matches(":focus-visible") && window.matchMedia(hoverQuery).matches) currentTarget.open = true;
              }}
              onBlur={({ currentTarget }) => {
                if (window.matchMedia(hoverQuery).matches && !currentTarget.matches(":hover")) currentTarget.open = false;
              }}>
              <summary>
                <h3>{title}
                  <svg width="20" height="28" viewBox="0 0 20 28" aria-hidden="true">
                    <path d="M4 14h12" /><path d="M10 8v12" />
                  </svg>
                </h3>
              </summary>
              <p>{example}</p>
              <Image src={image} width={width} height={height} alt="" unoptimized sizes="(max-width: 781px) calc(100vw - 40px), min(22vw, 407px)" />
            </details>
          </li>
        ))}
      </ul>
    </section>
  );
}
