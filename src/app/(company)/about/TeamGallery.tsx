"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import LoopingTrack from "@/components/sections/LoopingTrack";
import styles from "./TeamGallery.module.css";

const photos = [
  { file: "gojicon", title: "GojiCon", caption: "Mexico, 2025", alt: "Five teammates together at GojiCon", width: 1200, height: 1000 },
  { file: "poolside", title: "Remote, poolside", caption: "Cuernavaca, Mexico", alt: "A teammate working from a poolside lounge chair", width: 761, height: 1142 },
  { file: "team", title: "Working session", caption: "2025", alt: "Three colleagues reviewing a laptop together", width: 610, height: 587 },
  { file: "game-night", title: "Game night", caption: "Georgia, 2024", alt: "The team around a table playing a board game", width: 995, height: 587 },
  { file: "restaurant", title: "Off-site", caption: "2025", alt: "Teammates with their laptops at an outdoor table", width: 802, height: 535 },
];

const slides = photos.map(({ file, title, caption, alt, width, height }) => (
  <figure key={file}>
    <Image src={`/about/${file}.webp`} alt={alt} width={width} height={height} draggable={false} unoptimized />
    <figcaption><strong>{title}</strong><span>{caption}</span></figcaption>
  </figure>
));

export default function TeamGallery() {
  const step = useRef<((forward: boolean) => void) | null>(null);
  const [current, setCurrent] = useState(0);

  return (
    <section className={styles.gallery} aria-labelledby="gallery-heading" aria-roledescription="carousel" tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          step.current?.(event.key === "ArrowRight");
        }
      }}>
      <header>
        <h2 id="gallery-heading">When we’re in the same room</h2>
        <p className={styles.count} aria-live="polite">{current + 1} / {photos.length}</p>
        <div className={styles.controls}>
          <button type="button" aria-label="Previous photo" aria-controls="team-photos" onClick={() => step.current?.(false)}>←</button>
          <button type="button" aria-label="Next photo" aria-controls="team-photos" onClick={() => step.current?.(true)}>→</button>
        </div>
      </header>
      <LoopingTrack id="team-photos" className={styles.track} slideClassName={styles.slide} stepRef={step} onSlideChange={setCurrent}>
        {slides}
      </LoopingTrack>
    </section>
  );
}
