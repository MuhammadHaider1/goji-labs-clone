"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { createPortal } from "react-dom";
import styles from "./HeroSection.module.css";

const showreelSrc = "/media/GojiLabs.Showreel-2026-1920x984_1.2_noSound.mp4";

export default function HeroShowreel() {
  const cursor = useRef<HTMLSpanElement>(null);
  const media = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);

  function trackCursor({ clientX, clientY }: PointerEvent<HTMLDivElement>) {
    const badge = cursor.current;
    if (!badge) return;
    badge.style.left = `${clientX}px`;
    badge.style.top = `${clientY}px`;
  }

  function showCursor(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse" || open) return;
    trackCursor(event);
    cursor.current?.classList.add(styles.cursorVisible);
  }

  function hideCursor() {
    cursor.current?.classList.remove(styles.cursorVisible);
  }

  function openVideo() {
    hideCursor();
    setOpen(true);
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    openVideo();
  }

  useEffect(() => {
    if (!open) return;
    const trigger = media.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButton.current?.focus({ preventScroll: true });

    const onEscape = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onEscape);
    return () => {
      document.removeEventListener("keydown", onEscape);
      document.body.style.overflow = previousOverflow;
      trigger?.focus({ preventScroll: true });
    };
  }, [open]);

  return (
    <>
      <div className={styles.reelStage} data-hero-stage>
        <div className={styles.reelWrap} data-hero-media>
          <div
            ref={media}
            className={styles.reelMedia}
            role="button"
            tabIndex={0}
            aria-label="Play the Goji Labs showreel"
            onClick={openVideo}
            onKeyDown={onKeyDown}
            onPointerEnter={showCursor}
            onPointerMove={trackCursor}
            onPointerLeave={hideCursor}
          >
            <video
              className={styles.reel}
              aria-label="Goji Labs showreel"
              src={showreelSrc}
              poster="/media/showreel.webp"
              width={1920}
              height={984}
              autoPlay
              loop
              muted
              playsInline
              preload="metadata"
            >
              Your browser does not support video playback.
            </video>
          </div>
        </div>
      </div>

      <span ref={cursor} className={styles.reelCursor} aria-hidden="true">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="M5 3.5L12.5 8L5 12.5V3.5Z" fill="#fff" />
        </svg>
        <span>Play Reel</span>
      </span>

      {open && createPortal(
        <div
          className={styles.videoModalOverlay}
          role="dialog"
          aria-modal="true"
          aria-label="Goji Labs showreel"
          onClick={() => setOpen(false)}
        >
          <div className={styles.videoModal} onClick={(event) => event.stopPropagation()}>
            <button ref={closeButton} className={styles.videoModalClose} type="button" aria-label="Close video" onClick={() => setOpen(false)}>
              ×
            </button>
            <video src={showreelSrc} poster="/media/showreel.webp" controls autoPlay playsInline>
              Your browser does not support video playback.
            </video>
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}
