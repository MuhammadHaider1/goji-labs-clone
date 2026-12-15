"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { ChatStudy } from "@/data/chatReplies";
import ContactWidget from "./ContactWidget";
import styles from "./CookieNotice.module.css";

const storageKey = "goji-cookie-notice";

export default function SiteOverlays({ studies }: { studies: readonly ChatStudy[] }) {
  const [overlay, setOverlay] = useState<"pending" | "cookies" | "contact">("pending");
  const [chat, setChat] = useState(false);
  const accept = useRef<HTMLButtonElement>(null);
  const reopened = useRef(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      let dismissed = false;
      try { dismissed = Boolean(localStorage.getItem(storageKey)); } catch { /* Storage can be disabled. */ }
      setOverlay(dismissed ? "contact" : "cookies");
      setChat(dismissed);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (overlay === "cookies" && reopened.current) accept.current?.focus({ preventScroll: true });
  }, [overlay]);

  function dismiss(choice: "accepted" | "closed") {
    setOverlay("contact");
    setChat(true);
    try { localStorage.setItem(storageKey, choice); } catch { /* Dismiss for this visit. */ }
  }

  if (overlay === "pending") return null;
  const widget = chat && <ContactWidget studies={studies} />;
  if (overlay === "contact") {
    return (
      <>
        {widget}
        <button className={styles.manage} type="button" aria-haspopup="dialog" aria-controls="cookie-notice"
          onClick={() => { reopened.current = true; setOverlay("cookies"); }}>Manage consent</button>
      </>
    );
  }
  return (
    <>
      {widget}
      <aside id="cookie-notice" className={styles.notice} role="dialog" aria-modal="false" aria-labelledby="cookie-heading" onKeyDown={(event) => { if (event.key === "Escape") dismiss("closed"); }}>
        <div className={styles.header}>
          <p id="cookie-heading">We use cookies to build it right.</p>
          <button type="button" aria-label="Close cookie notice" onClick={() => dismiss("closed")}>
            <svg width="20" height="20" viewBox="0 0 352 512" aria-hidden="true"><path fill="currentColor" d="M242.72 256l100.07-100.07c12.28-12.28 12.28-32.19 0-44.48l-22.24-22.24c-12.28-12.28-32.19-12.28-44.48 0L176 189.28 75.93 89.21c-12.28-12.28-32.19-12.28-44.48 0L9.21 111.45c-12.28 12.28-12.28 32.19 0 44.48L109.28 256 9.21 356.07c-12.28 12.28-12.28 32.19 0 44.48l22.24 22.24c12.28 12.28 32.2 12.28 44.48 0L176 322.72l100.07 100.07c12.28 12.28 32.2 12.28 44.48 0l22.24-22.24c12.28-12.28 12.28-32.19 0-44.48L242.72 256z" /></svg>
          </button>
        </div>
        <p className={styles.message}>This replica uses essential cookies for account sessions. Your browser remembers when you dismiss this notice.</p>
        <button ref={accept} className={styles.accept} type="button" onClick={() => dismiss("accepted")}>Accept</button>
        <div className={styles.links}>
          <Link href="/cookie-policy">Cookie Policy Page</Link>
          <Link href="/privacy-and-terms">Goji Labs Replica Privacy &amp; Terms</Link>
        </div>
      </aside>
    </>
  );
}
