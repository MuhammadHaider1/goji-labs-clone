"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { emptyFilters, filterArchive, readFilters, searchStudyText, type ArchiveFilters } from "@/data/work/caseStudyArchive";
import ArchiveControls from "./ArchiveControls";
import ArchiveResults from "./ArchiveResults";
import styles from "./CaseStudyArchive.module.css";

export type ArchiveView = "grid" | "list";
const pageSize = 30;
const minLoading = 700;
const initialLimits = { grid: pageSize, list: pageSize };

export default function CaseStudyArchive({ initialFilters, initialMatches }: { initialFilters: ArchiveFilters; initialMatches: string[] }) {
  const [filters, setFilters] = useState(initialFilters);
  const [search, setSearch] = useState(initialFilters.search);
  const [view, setView] = useState<ArchiveView>("grid");
  const [limits, setLimits] = useState(initialLimits);
  const [textMatches, setTextMatches] = useState({ query: initialFilters.search, paths: initialMatches });
  const [settled, setSettled] = useState({ filters: initialFilters, paths: initialMatches });
  const toolbar = useRef<HTMLDivElement>(null);
  const more = useRef<HTMLButtonElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const searching = Boolean(filters.search && textMatches.query !== filters.search);
  if (!searching && (settled.filters !== filters || settled.paths !== textMatches.paths)) {
    setSettled({ filters, paths: textMatches.paths });
  }
  // While a search is pending, keep showing the last settled results (dimmed) instead of swapping in an empty grid.
  const shownFilters = searching ? settled.filters : filters;
  const shownPaths = searching ? settled.paths : textMatches.paths;
  const { results, counts } = useMemo(() => filterArchive(shownFilters, shownPaths), [shownFilters, shownPaths]);
  const limit = limits[view];

  useEffect(() => {
    if (!searching) return;
    let current = true;
    let hold: number | undefined;
    const query = filters.search;
    const started = Date.now();
    void searchStudyText(query).catch(() => []).then((paths) => {
      if (!current) return;
      // The index loads locally and can resolve instantly, so keep the loading state up long enough to be seen.
      hold = window.setTimeout(() => { if (current) setTextMatches({ query, paths }); }, Math.max(0, minLoading - (Date.now() - started)));
    });
    return () => { current = false; window.clearTimeout(hold); };
  }, [filters.search, searching]);

  useEffect(() => {
    const mobile = window.matchMedia("(max-width: 782px)");
    const onResize = () => { if (mobile.matches) setView("grid"); };
    const restore = () => {
      window.clearTimeout(timer.current);
      const restored = readFilters(Object.fromEntries(new URLSearchParams(location.search)));
      setSearch(restored.search);
      setFilters(restored);
      setLimits(initialLimits);
    };
    mobile.addEventListener("change", onResize);
    window.addEventListener("popstate", restore);
    return () => {
      window.clearTimeout(timer.current);
      mobile.removeEventListener("change", onResize);
      window.removeEventListener("popstate", restore);
    };
  }, []);

  useEffect(() => {
    const button = more.current;
    if (!button || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        observer.unobserve(button);
        setLimits((prev) => ({ ...prev, [view]: prev[view] + pageSize }));
      }
    }, { rootMargin: "0px 0px 25%" });
    observer.observe(button);
    return () => observer.disconnect();
  }, [view, limit, results]);

  function showStart() {
    const bar = toolbar.current;
    const container = bar?.parentElement;
    if (!bar || !container) return;
    const top = container.getBoundingClientRect().top + window.scrollY - parseFloat(getComputedStyle(bar).top);
    if (window.scrollY > top + 4) {
      window.scrollTo({ top, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
    }
  }

  function apply(next: ArchiveFilters) {
    window.clearTimeout(timer.current);
    if (next.search === filters.search && next.industry === filters.industry && next.service === filters.service) return;
    const url = new URL(window.location.href);
    for (const [name, value] of Object.entries(next)) {
      if (value) url.searchParams.set(`cs_${name}`, value);
      else url.searchParams.delete(`cs_${name}`);
      url.searchParams.delete(name);
    }
    url.searchParams.delete("s");
    window.history.replaceState(null, "", url);
    setFilters(next);
    setLimits(initialLimits);
    showStart();
  }

  function reset() {
    setSearch("");
    apply(emptyFilters);
  }

  return (
    <div className={styles.directory}>
      <ArchiveControls toolbar={toolbar} filters={filters} counts={counts} total={results.length} search={search} view={view}
        onSearch={(value) => {
          setSearch(value);
          window.clearTimeout(timer.current);
          timer.current = window.setTimeout(() => apply({ ...filters, search: value.trim() }), 300);
        }}
        onSubmit={() => apply({ ...filters, search: search.trim() })}
        onClearSearch={() => { setSearch(""); apply({ ...filters, search: "" }); }}
        onChoose={(facet, value) => apply({ ...filters, [facet]: value, search: search.trim() })}
        onView={(next) => { if (next !== view) { setView(next); showStart(); } }} onReset={reset} />
      <p className="sr-only" role="status">{searching ? "Searching…" : `${results.length} ${results.length === 1 ? "case study" : "case studies"}`}</p>
      <div className={styles.stage}>
        {results.length || searching ? (
          <div className={styles.results} data-loading={searching ? "" : undefined} aria-busy={searching}>
            {results.length > 0 && <ArchiveResults key={JSON.stringify([view, shownFilters])} view={view} studies={results.slice(0, limit)} />}
          </div>
        ) : (
          <p className={styles.empty}>Oops, no case studies match your criteria. <button type="button" onClick={reset}>Reset filters?</button></p>
        )}
        {searching && <p className={styles.loading} aria-hidden="true"><span>Loading...</span></p>}
      </div>
      {!searching && limit < results.length && (
        <button className={styles.more} type="button" ref={more} aria-label="Load more case studies"
          onClick={() => setLimits((prev) => ({ ...prev, [view]: prev[view] + pageSize }))}>Loading more</button>
      )}
    </div>
  );
}
