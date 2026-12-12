"use client";

import { Children, useId, useRef, type ReactNode } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { A11y } from "swiper/modules";
import type { Swiper as SwiperInstance } from "swiper";
import "swiper/css";
import LoopingTrack from "./LoopingTrack";
import Arrow from "./Arrow";
import styles from "./SectionCarousel.module.css";

type Props = { variant: "work" | "reviews"; label: string; children: ReactNode };

export default function SectionCarousel({ variant, label, children }: Props) {
  const slider = useRef<SwiperInstance | null>(null);
  const stepWork = useRef<((forward: boolean) => void) | null>(null);
  const id = useId();

  function advance(forward: boolean) {
    if (variant === "work") {
      stepWork.current?.(forward);
      return;
    }
    const speed = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 400;
    if (forward) slider.current?.slideNext(speed);
    else slider.current?.slidePrev(speed);
  }

  const carousel = (
    <div
      className={`${styles.carousel} ${styles[variant]}`}
      role="region" aria-roledescription="carousel" aria-label={label} tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          advance(event.key === "ArrowRight");
        }
      }}
    >
      <div className={styles.controls}>
        <button type="button" aria-controls={id} aria-label={`Previous ${label}`} onClick={() => advance(false)}><Arrow direction="left" /></button>
        <button type="button" aria-controls={id} aria-label={`Next ${label}`} onClick={() => advance(true)}><Arrow direction="right" /></button>
      </div>
      {variant === "work" ? (
        <LoopingTrack id={id} stepRef={stepWork} className={styles.caseTrack} slideClassName={styles.caseSlide}>{children}</LoopingTrack>
      ) : (
        <Swiper id={id} modules={[A11y]} slidesPerView="auto" spaceBetween={16} loop grabCursor
          onSwiper={(instance) => { slider.current = instance; }}>
          {Children.map(children, (child) => <SwiperSlide>{child}</SwiperSlide>)}
        </Swiper>
      )}
    </div>
  );
  return variant === "work" ? <div className={styles.caseViewport}>{carousel}</div> : carousel;
}
