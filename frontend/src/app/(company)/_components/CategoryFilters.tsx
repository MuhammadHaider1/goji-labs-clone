"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import Arrow from "@/components/sections/Arrow";
import styles from "./CategoryFilters.module.css";

type Choice = { slug: string; label: string; href: string };

type Props = { section: "Blog" | "Guides" | "FAQ"; choices: Choice[]; active: string; search?: string; clearHref?: string };

export default function CategoryFilters({ section, choices, active, search, clearHref }: Props) {
  const router = useRouter();
  const disclosure = useRef<HTMLDetailsElement>(null);
  const selected = choices.find(({ slug }) => slug === active);
  const all = choices[0].href;
  const base = section.toLowerCase();
  const optionsId = `${base}-category-options`;

  useEffect(() => {
    const menu = disclosure.current;
    if (!menu) return;
    const close = () => { menu.open = false; };
    const outside = (event: PointerEvent) => { if (!menu.contains(event.target as Node)) close(); };
    const desktop = window.matchMedia("(min-width: 782px)");
    document.addEventListener("pointerdown", outside);
    desktop.addEventListener("change", close);
    return () => {
      document.removeEventListener("pointerdown", outside);
      desktop.removeEventListener("change", close);
    };
  }, []);

  return (
    <div id={`${base}-filters`} className={styles.filters}>
      <nav aria-label={`${section} categories`} className={styles.chips}>
        {choices.map(({ slug, href, label }) => (
          <Link key={slug} href={href} aria-current={slug === active ? "page" : undefined} prefetch={false}>{label}</Link>
        ))}
      </nav>
      <div className={styles.mobileFilters}>
        <details ref={disclosure} onToggle={({ currentTarget }) => {
          if (!currentTarget.open) currentTarget.querySelector("form")?.reset();
        }} onKeyDown={(event) => {
          if (event.key === "Escape" && event.currentTarget.open) {
            event.currentTarget.open = false;
            event.currentTarget.querySelector("summary")?.focus();
          }
        }}>
          <summary aria-controls={optionsId}>{section === "Blog" ? "Categories" : "All"}
            <svg width="12" height="8" viewBox="0 0 12 8" fill="none" aria-hidden="true"><path d="m1 1.5 5 5 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </summary>
          <form id={optionsId} action={all} method="get" onSubmit={(event) => {
            event.preventDefault();
            const slug = new FormData(event.currentTarget).get("category");
            const choice = choices.find((item) => item.slug === slug);
            if (disclosure.current) {
              disclosure.current.open = false;
              disclosure.current.querySelector("summary")?.focus();
            }
            if (choice) router.push(choice.href);
          }}>
            {search && <input type="hidden" name="s" value={search} />}
            <fieldset>
              <legend className="sr-only">Choose a category</legend>
              {choices.map(({ slug, label }) => (
                <label key={slug}><input name="category" type="radio" value={slug} defaultChecked={active === slug} /><span>{label}</span></label>
              ))}
            </fieldset>
            <div className={styles.filterActions}>
              <Link href={clearHref ?? all} onClick={() => { if (disclosure.current) disclosure.current.open = false; }}>Clear filter</Link>
              <button type="submit">Apply <Arrow /></button>
            </div>
          </form>
        </details>
        {active && selected && <Link className={styles.activeFilter} href={all} aria-label={`Clear ${selected.label} filter`}>
          Category: {selected.label} <span aria-hidden="true">×</span>
        </Link>}
      </div>
    </div>
  );
}
