"use client";

import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { options, type ArchiveFilters, type Facet } from "@/data/work/caseStudyArchive";
import type { ArchiveView } from "./CaseStudyArchive";
import styles from "./CaseStudyArchive.module.css";

const facets: Facet[] = ["industry", "service"];
const titles = { industry: "Industry", service: "Service" };
const all = { industry: "All Industries", service: "All Services" };

type Props = {
  toolbar: RefObject<HTMLDivElement | null>;
  filters: ArchiveFilters;
  counts: Record<Facet, Record<string, number>>;
  total: number;
  search: string;
  view: ArchiveView;
  onSearch: (value: string) => void;
  onSubmit: () => void;
  onClearSearch: () => void;
  onChoose: (facet: Facet, value: string) => void;
  onView: (view: ArchiveView) => void;
  onReset: () => void;
};

function Choices({ facet, filters, counts, onChoose }: Pick<Props, "filters" | "counts" | "onChoose"> & { facet: Facet }) {
  return Object.entries({ "": all[facet], ...options[facet] }).map(([value, label]) => {
    const count = counts[facet][value] ?? 0;
    const selected = value === filters[facet];
    return <button type="button" key={value} aria-pressed={selected} disabled={!count && !selected} onClick={() => onChoose(facet, value)}>
      {label}<span>{count}</span>
    </button>;
  });
}

export default function ArchiveControls({ toolbar, filters, counts, total, search, view, onSearch, onSubmit, onClearSearch, onChoose, onView, onReset }: Props) {
  const [open, setOpen] = useState<Facet | null>(null);
  const sheet = useRef<HTMLDialogElement>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const active = facets.filter((key) => filters[key]).length;

  useLayoutEffect(() => {
    if (!open) return;
    const panel = document.getElementById(`work-${open}`);
    const picker = panel?.parentElement;
    if (!panel || !picker) return;
    const measure = () => {
      const { width, top } = panel.getBoundingClientRect();
      picker.style.setProperty("--open-width", `${width}px`);
      panel.style.setProperty("--panel-height", `${Math.max(200, Math.min(420, window.innerHeight - top - 24))}px`);
    };
    measure();
    window.addEventListener("resize", measure);
    return () => {
      window.removeEventListener("resize", measure);
      picker.style.removeProperty("--open-width");
    };
  }, [open]);

  useEffect(() => {
    const bar = toolbar.current;
    const dialog = sheet.current;
    if (!bar || !dialog) return;
    const mobile = window.matchMedia("(max-width: 782px)");
    let lastScroll = window.scrollY;
    let stuckSince = lastScroll;
    let travel = 0;
    let frame = 0;
    function update() {
      if (!bar) return;
      frame = 0;
      const y = window.scrollY;
      const delta = y - lastScroll;
      lastScroll = y;
      const stuck = bar.getBoundingClientRect().top <= parseFloat(getComputedStyle(bar).top) + 1;
      if (!bar.hasAttribute("data-stuck")) stuckSince = y;
      bar.toggleAttribute("data-stuck", stuck);
      if (delta) travel = (Math.sign(travel) === Math.sign(delta) ? travel : 0) + delta;
      if (!stuck || travel < -4) bar.removeAttribute("data-tucked");
      else if (travel > 8 && y - stuckSince > 120 && !bar.querySelector('[aria-expanded="true"], input:focus, :focus-visible')) bar.setAttribute("data-tucked", "");
    }
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    const resize = () => { setOpen(null); dialog.close(); schedule(); };
    const outside = (event: PointerEvent) => { if (!bar.contains(event.target as Node)) setOpen(null); };
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    mobile.addEventListener("change", resize);
    document.addEventListener("pointerdown", outside);
    update();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      mobile.removeEventListener("change", resize);
      document.removeEventListener("pointerdown", outside);
    };
  }, [toolbar]);

  function closePicker() {
    toolbar.current?.querySelector<HTMLButtonElement>(`[aria-controls="work-${open}"]`)?.focus({ preventScroll: true });
    setOpen(null);
  }

  return (
    <div className={styles.toolbar} data-toolbar="" ref={toolbar}
      onFocus={() => toolbar.current?.removeAttribute("data-tucked")}
      onKeyDown={(event) => { if (event.key === "Escape" && open) closePicker(); }}
      onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(null); }}>
      <div className={styles.leftControls}>
        <form role="search" className={styles.search} data-filled={Boolean(search) || undefined} onSubmit={(event) => { event.preventDefault(); onSubmit(); }}>
          <button type="submit" aria-label="Search"><svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><path d="m21.53 20.47-4.693-4.694a8.26 8.26 0 1 0-1.06 1.06l4.692 4.695a.75.75 0 0 0 1.062-1.062M3.75 10.5a6.75 6.75 0 1 1 6.75 6.75 6.757 6.757 0 0 1-6.75-6.75" /></svg></button>
          <input ref={input} type="search" name="cs_search" aria-label="Search case studies" placeholder="Search case studies" autoComplete="off" value={search}
            onFocus={() => setOpen(null)} onChange={(event) => onSearch(event.target.value)} />
          {search && <button type="button" aria-label="Clear search" onClick={() => { onClearSearch(); input.current?.focus(); }}>×</button>}
        </form>
        {facets.map((facet) => (
          <div key={facet} className={styles.picker}>
            <button className={styles.toggle} type="button" aria-expanded={open === facet} aria-controls={`work-${facet}`} data-selected={Boolean(filters[facet]) || undefined}
              onClick={() => setOpen(open === facet ? null : facet)}>
              <span>{options[facet][filters[facet]] ?? titles[facet]}</span>
              <svg width="12" height="8" viewBox="0 0 12 8" fill="none" aria-hidden="true"><path d="m1 1.5 5 5 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
            <div id={`work-${facet}`} className={styles.panelSlot} data-open={open === facet || undefined}>
              <div className={styles.panelInner}>
                <div className={styles.options} role="group" aria-label={titles[facet]}>
                  <Choices facet={facet} filters={filters} counts={counts} onChoose={(key, value) => { onChoose(key, value); closePicker(); }} />
                </div>
              </div>
            </div>
          </div>
        ))}
        {(active > 0 || filters.search) && <button type="button" className={styles.reset} onClick={() => { onReset(); setOpen(null); }}>
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" aria-hidden="true"><path d="M1 4v6h6m-3.49 5a9 9 0 1 0 2.13-9.36L1 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>Reset
        </button>}
      </div>
      <div className={styles.display} role="group" aria-label="Display"><span>Display:</span>
        {(["grid", "list"] as const).map((mode) => <button type="button" key={mode} aria-pressed={mode === view} onClick={() => { setOpen(null); onView(mode); }}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
            <path d={mode === "grid" ? "M0 0h7v7H0zm9 0h7v7H9zM0 9h7v7H0zm9 0h7v7H9z" : "M0 2h16v2H0zm0 5h16v2H0zm0 5h16v2H0z"} />
          </svg>{mode}</button>)}
      </div>
      <button className={styles.filtersButton} type="button" aria-label={active ? `Filters, ${active} active` : "Filters"} aria-controls="work-sheet" aria-expanded={sheetOpen} aria-haspopup="dialog" data-selected={active > 0 || undefined}
        onClick={() => { sheet.current?.showModal(); setSheetOpen(true); sheet.current?.querySelector<HTMLButtonElement>('[aria-pressed="true"]')?.focus({ preventScroll: true }); }}>
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M4 7h10m4 0h2M4 17h4m4 0h8" /><circle cx="16" cy="7" r="2" /><circle cx="10" cy="17" r="2" /></svg>
        Filters{active > 0 && <span>{active}</span>}
      </button>
      <dialog ref={sheet} id="work-sheet" className={styles.sheet} aria-labelledby="work-sheet-title" onClose={() => setSheetOpen(false)}
        onClick={(event) => { if (event.target === event.currentTarget && event.clientY < event.currentTarget.getBoundingClientRect().top) sheet.current?.close(); }}>
        <div className={styles.handle} />
        <div className={styles.sheetHead}><h2 id="work-sheet-title">Filters</h2><button type="button" aria-label="Close filters" onClick={() => sheet.current?.close()}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m5 5 14 14M19 5 5 19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
        </button></div>
        <div className={styles.sheetBody}>{facets.map((facet) => <section key={facet}>
          <h3>{titles[facet]}</h3><div className={styles.chips} role="group" aria-label={titles[facet]}>
            <Choices facet={facet} filters={filters} counts={counts} onChoose={onChoose} />
          </div>
        </section>)}</div>
        <div className={styles.sheetFoot}><button type="button" onClick={onReset}>Clear</button>
          <button type="button" onClick={() => sheet.current?.close()}>Show {total} {total === 1 ? "result" : "results"}</button>
        </div>
      </dialog>
    </div>
  );
}
