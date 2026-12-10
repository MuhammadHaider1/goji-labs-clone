"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { clientLogos } from "@/data/homeContent";
import styles from "./HomeSections.module.css";

const pixelsPerFrame = 0.3;

function logoTiles(repeated: boolean) {
  return clientLogos.map(({ label, image, width, height, displaySize, href }) => {
    const logo = (
      <span className={styles.clientLogo} style={{ ...displaySize, aspectRatio: `${width} / ${height}` }}>
        <Image src={`/home/clients/logo-${image}-grey.webp`} alt={label} width={width} height={height} unoptimized />
        <Image src={`/home/clients/logo-${image}.webp`} alt="" width={width} height={height} unoptimized />
      </span>
    );
    return href ? (
      <Link key={label} className={styles.clientTile} href={href} prefetch={false} tabIndex={repeated ? -1 : undefined} aria-label={`View ${label} case study`}>{logo}</Link>
    ) : <span key={label} className={styles.clientTile}>{logo}</span>;
  });
}

export default function ClientStrip() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [copies, setCopies] = useState(4);

  useEffect(() => {
    const track = trackRef.current;
    const first = track?.firstElementChild;
    const viewport = track?.parentElement;
    if (!track || !(first instanceof HTMLElement) || !viewport) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = first.offsetWidth;
    let offset = 0;
    let frame = 0;

    const resize = new ResizeObserver(() => {
      width = first.offsetWidth;
      if (width) setCopies(Math.ceil(viewport.clientWidth / width) + 1);
    });
    resize.observe(first);
    resize.observe(viewport);

    const advance = () => {
      if (width) offset = (offset + pixelsPerFrame) % width;
      track.style.setProperty("--logo-offset", `${-offset}px`);
      frame = requestAnimationFrame(advance);
    };
    const syncMotion = () => {
      cancelAnimationFrame(frame);
      offset = 0;
      track.style.removeProperty("--logo-offset");
      if (!reducedMotion.matches) frame = requestAnimationFrame(advance);
    };
    syncMotion();
    reducedMotion.addEventListener("change", syncMotion);

    return () => {
      resize.disconnect();
      reducedMotion.removeEventListener("change", syncMotion);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className={`${styles.marquee} ${styles.clientStrip}`}>
      <div className={styles.track} ref={trackRef}>
        {Array.from({ length: copies }, (_, index) => (
          <div key={index} className={styles.sequence} aria-hidden={index > 0 || undefined}>
            {logoTiles(index > 0)}
          </div>
        ))}
      </div>
    </div>
  );
}
