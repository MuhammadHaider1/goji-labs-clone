"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { bookingCta, contactPhone, footerGroups, publicContactEmail, socialLinks, type NavLink } from "@/data/gojiData";
import Arrow from "@/components/ui/Arrow";
import styles from "./SiteFooter.module.css";

export function LetsTalk() {
  return (
    <section className={styles.talk} aria-labelledby="h-lets-talk">
      <div className={styles.rule} aria-hidden="true" />
      <div className={styles.invitation}>
        <h2 id="h-lets-talk" data-reveal="">Let’s Talk</h2>
        <div className={styles.magnet} data-reveal=""
          onPointerMove={(event) => {
            if (event.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
            const target = event.currentTarget;
            const box = target.getBoundingClientRect();
            target.style.setProperty("--x", `${(event.clientX - box.left - box.width / 2) * .32}px`);
            target.style.setProperty("--y", `${(event.clientY - box.top - box.height / 2) * .32}px`);
          }}
          onPointerLeave={({ currentTarget }) => {
            currentTarget.style.removeProperty("--x");
            currentTarget.style.removeProperty("--y");
          }}>
          <Link href={bookingCta.href}>Book a Call <Arrow /></Link>
        </div>
      </div>
      <div className={styles.rule} aria-hidden="true" />
    </section>
  );
}

function FooterGroup({ label, links }: { label: string; links: readonly NavLink[] }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className={styles.group}>
      <p>{label}</p>
      <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        {label}<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="m1.5 4 4.5 4 4.5-4" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>
      </button>
      <ul id={id} data-open={open || undefined}>
        {links.map((link) => <li key={link.href}><Link href={link.href}>{link.label}</Link></li>)}
      </ul>
    </div>
  );
}

function SocialIcon({ name }: { name: (typeof socialLinks)[number]["label"] }) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true">
      {name === "LinkedIn" && <path d="M22.22 0H1.78C.8 0 0 .78 0 1.73v20.54C0 23.23.8 24 1.78 24h20.44c.98 0 1.78-.77 1.78-1.73V1.73C24 .78 23.2 0 22.22 0ZM7.12 20.45H3.56V9h3.56zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12Zm15.1 13.02h-3.55v-5.57c0-1.33-.03-3.04-1.86-3.04-1.85 0-2.12 1.45-2.12 2.94v5.67H9.35V9h3.42v1.57h.04a3.74 3.74 0 0 1 3.37-1.85c3.61 0 4.26 2.37 4.26 5.45z" />}
      {name === "X" && <path d="M18.9 2h3.47l-7.58 8.67L23.7 22h-6.98l-5.47-7.15L5 22H1.52l8.1-9.26L.98 2H8.1l4.95 6.55L18.9 2Zm-1.22 18h1.92L7.06 3.9H5z" />}
      {name === "Instagram" && <><rect x="1.8" y="1.8" width="20.4" height="20.4" rx="6.2" fill="none" stroke="currentColor" strokeWidth="2" /><circle cx="12" cy="12" r="5" fill="none" stroke="currentColor" strokeWidth="2" /><circle cx="18.3" cy="5.8" r="1.3" /></>}
    </svg>
  );
}

export default function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <nav aria-label="Footer navigation" className={styles.groups}>
          {footerGroups.map((group) => <FooterGroup key={group.label} {...group} />)}
        </nav>
        <Link className={styles.book} href={bookingCta.href}>Book a Call <Arrow /></Link>
        <div className={styles.bottom}>
          <div className={styles.social}>
            <span className={styles.hi}>
              <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true">
                <circle cx="16" cy="16" r="12" stroke="currentColor" strokeWidth="2" />
                <g fill="currentColor"><circle cx="11.5" cy="13.5" r="1.5" /><circle cx="20.5" cy="13.5" r="1.5" /></g>
                <path d="M10.5 18.5q5.5 7 11 0" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>Say hi!
            </span>
            {socialLinks.map(({ label, href }) => <Link key={href} href={href} aria-label={label}><SocialIcon name={label} /></Link>)}
          </div>
          <p className={styles.legal}>Ⓒ 2026 Goji Labs LLC | <Link href="/privacy-and-terms">Privacy &amp; Terms</Link></p>
          <address className={styles.contact}>
            <a href={`mailto:${publicContactEmail}`}>{publicContactEmail}</a>
            <a href={contactPhone.href}>{contactPhone.label}</a>
          </address>
        </div>
      </div>
    </footer>
  );
}
