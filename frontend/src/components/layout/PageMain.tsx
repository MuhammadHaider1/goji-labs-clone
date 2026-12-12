"use client";

import { useEffect, useRef, type ReactNode } from "react";

const revealThreshold = 0.92;

export default function PageMain({ children }: { children: ReactNode }) {
  const main = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!main.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const elements = Array.from(main.current.querySelectorAll<HTMLElement>("[data-reveal]"));
    if (!elements.length) return;

    const pending = new Set<HTMLElement>();
    let frame: number | null = null;

    function reveal(element: HTMLElement) {
      if (!pending.delete(element)) return;
      element.setAttribute("data-reveal", "visible");
      observer.unobserve(element);
    }

    function revealInView() {
      frame = null;
      const limit = window.innerHeight * revealThreshold;
      for (const element of pending) {
        const { top, bottom } = element.getBoundingClientRect();
        if (top < limit && bottom > 0) reveal(element);
      }
      if (!pending.size) removeListeners();
    }

    function schedule() {
      if (frame === null) frame = window.requestAnimationFrame(revealInView);
    }

    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) reveal(target as HTMLElement);
      }
    }, { rootMargin: "0px 0px -8% 0px" });

    const controller = new AbortController();
    function removeListeners() {
      controller.abort();
      if (frame !== null) {
        window.cancelAnimationFrame(frame);
        frame = null;
      }
    }

    for (const element of elements) {
      const { top } = element.getBoundingClientRect();
      if (top >= window.innerHeight * revealThreshold) {
        pending.add(element);
        element.dataset.reveal = "pending";
        observer.observe(element);
      } else {
        element.dataset.reveal = "visible";
      }
    }

    window.addEventListener("scroll", schedule, { passive: true, signal: controller.signal });
    window.addEventListener("resize", schedule, { signal: controller.signal });
    // A safety net for environments where IntersectionObserver callbacks are delayed.
    const timer = window.setTimeout(revealInView, 1200);
    schedule();

    return () => {
      window.clearTimeout(timer);
      removeListeners();
      observer.disconnect();
      for (const element of elements) element.dataset.reveal = "";
    };
  }, []);

  return <main ref={main} id="main-content" tabIndex={-1}>{children}</main>;
}
