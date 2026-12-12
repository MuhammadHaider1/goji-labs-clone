"use client";

import { useEffect, useRef } from "react";
import layout from "@/components/layout/ContentPage.module.css";
import styles from "./ImpactNumbers.module.css";

const countDurationMs = 2000;
const tickMs = 10;
const figures = [
  { label: "Products launched", value: 500, prefix: "", suffix: "" },
  { label: "Users On our platforms", value: 25, prefix: "", suffix: "M" },
  { label: "Years in business", value: 12, prefix: "", suffix: "" },
  { label: "Raised by our clients", value: 1, prefix: "$", suffix: "B" },
];

type Figure = { label: string; value: number; prefix?: string; suffix?: string };

export function StatFigures({ figures, className }: { figures: readonly Figure[]; className: string }) {
  const list = useRef<HTMLDListElement>(null);

  useEffect(() => {
    const numbers = list.current?.querySelectorAll<HTMLElement>("[data-number]");
    if (!numbers) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const timers = new Map<HTMLElement, number>();

    function stop(number: HTMLElement) {
      window.clearInterval(timers.get(number));
      timers.delete(number);
    }

    const observer = new IntersectionObserver((entries) => {
      if (reducedMotion.matches) return;
      for (const entry of entries) {
        const number = entry.target as HTMLElement;
        stop(number);
        number.textContent = "0";
        if (entry.intersectionRatio < 0.5) continue;

        const total = Number(number.dataset.number);
        let elapsed = 0;
        timers.set(number, window.setInterval(() => {
          elapsed += tickMs;
          const text = String(Math.round(total * elapsed / countDurationMs));
          if (number.textContent !== text) number.textContent = text;
          if (elapsed >= countDurationMs) stop(number);
        }, tickMs));
      }
    }, { rootMargin: "20px", threshold: 0.5 });

    const syncMotion = () => {
      observer.disconnect();
      numbers.forEach((number) => {
        stop(number);
        number.textContent = reducedMotion.matches ? String(number.dataset.number) : "0";
        if (!reducedMotion.matches) observer.observe(number);
      });
    };
    syncMotion();
    reducedMotion.addEventListener("change", syncMotion);

    return () => {
      reducedMotion.removeEventListener("change", syncMotion);
      observer.disconnect();
      numbers.forEach(stop);
    };
  }, [figures]);

  return (
    <dl className={className} ref={list}>
      {figures.map(({ label, value, prefix, suffix }) => (
        <div key={label} data-reveal="">
          <dt>{label}</dt>
          <dd>
            <span className="sr-only">{prefix}{value}{suffix}+</span>
            <span aria-hidden="true">{prefix}<span data-number={value}>{value}</span>{suffix}<b>+</b></span>
          </dd>
        </div>
      ))}
    </dl>
  );
}

export default function ImpactNumbers() {
  return (
    <section className={styles.impact} aria-label="Goji Labs in numbers">
      <div className={layout.wide}>
        <p className={styles.introduction} data-reveal="">Our senior, forward-deployed pods embed within your team to drive innovation at speed.</p>
        <StatFigures figures={figures} className={styles.figures} />
      </div>
    </section>
  );
}
