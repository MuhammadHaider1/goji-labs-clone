"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { archiveHref } from "@/lib/archiveHref";
import { pageSize, type Guide } from "../guides";
import GuideCard from "./GuideCard";
import styles from "../Guides.module.css";

type Props = { guides: Guide[]; category: string; page: number };

export default function GuideResults({ guides, category, page }: Props) {
  const [lastPage, setLastPage] = useState(page);
  const list = useRef<HTMLUListElement>(null);
  const start = (page - 1) * pageSize;
  const end = Math.min(lastPage * pageSize, guides.length);
  const hasMore = end < guides.length;

  useEffect(() => {
    if (lastPage === page) return;
    const firstNewCard = list.current?.children[(lastPage - page) * pageSize];
    firstNewCard?.querySelector("a")?.focus({ preventScroll: true });
  }, [lastPage, page]);

  return (
    <>
      <p className="sr-only" role="status">Showing guides {start + 1}–{end} of {guides.length}.</p>
      <ul id="guides-list" ref={list} className={`${styles.grid} ${hasMore ? styles.preview : ""}`}>
        {guides.slice(start, end).map((guide) => <GuideCard key={guide.slug} guide={guide} />)}
      </ul>
      {hasMore && <Link className={styles.more} href={`${archiveHref("/guides", category, lastPage + 1)}#guides-filters`}
        prefetch={false} aria-controls="guides-list" onNavigate={(event) => {
          event.preventDefault();
          setLastPage(lastPage + 1);
        }}>
        Show More
        <svg width="25" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3v18M3 12h18" stroke="currentColor" strokeWidth="1.5" /></svg>
      </Link>}
    </>
  );
}
