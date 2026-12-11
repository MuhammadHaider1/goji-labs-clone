"use client";

import { Children, cloneElement, isValidElement, useLayoutEffect, useRef, type ReactNode, type RefObject } from "react";

type Step = (forward: boolean) => void;
type Props = {
  id: string;
  children: ReactNode;
  stepRef: RefObject<Step | null>;
  className: string;
  slideClassName: string;
  onSlideChange?: (index: number) => void;
};

function connectTrack(track: HTMLDivElement, count: number, didDragRef: RefObject<boolean>, onSlideChange?: Props["onSlideChange"]) {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const slides = Array.from(track.children);
  let singleSetWidth = 0;
  let starts: number[] = [];
  let drag: { id: number; startX: number; startLeft: number } | null = null;

  // A fractional card index preserves the position between differently sized cards on resize.
  function cardAt(left: number) {
    const set = Math.floor(left / singleSetWidth);
    const distance = left - set * singleSetWidth;
    let index = 0;
    while (index + 1 < count && starts[index + 1] <= distance) index++;
    const step = starts[index + 1] - starts[index];
    return set * count + index + (distance - starts[index]) / step;
  }

  function leftAt(card: number) {
    const set = Math.floor(card / count);
    const local = card - set * count;
    const index = Math.floor(local);
    const step = starts[index + 1] - starts[index];
    return set * singleSetWidth + starts[index] + (local - index) * step;
  }

  function rebase(left: number) {
    const shift = left - track.scrollLeft;
    if (Math.abs(shift) < 0.01) return;
    track.scrollLeft = left;
    if (drag) drag.startLeft += shift;
  }

  function measure() {
    const first = slides[0].getBoundingClientRect().left;
    const width = slides[count].getBoundingClientRect().left - first;
    if (!width) return;
    const position = singleSetWidth ? cardAt(track.scrollLeft) : count;
    starts = slides.slice(0, count).map(slide => slide.getBoundingClientRect().left - first);
    starts.push(width);
    singleSetWidth = width;
    rebase(leftAt(position));
  }

  function centerLoop() {
    if (!singleSetWidth || singleSetWidth < track.clientWidth) return;
    const left = track.scrollLeft;
    if (left < singleSetWidth - 1) rebase(left + singleSetWidth);
    else if (left >= 2 * singleSetWidth - 1) rebase(left - singleSetWidth);
  }

  function onScroll() {
    if (onSlideChange && singleSetWidth) onSlideChange(Math.round(cardAt(track.scrollLeft)) % count);
    // Let native momentum and arrow animations finish in a neighboring copy whenever possible.
    if (track.scrollLeft <= 1 || track.scrollLeft >= track.scrollWidth - track.clientWidth - 1) centerLoop();
  }

  function releasePointer() {
    if (!drag) return;
    const { id } = drag;
    drag = null;
    delete track.dataset.dragging;
    if (track.hasPointerCapture(id)) track.releasePointerCapture(id);
  }

  function onPointerDown(event: PointerEvent) {
    if (!event.isPrimary || event.button !== 0 || drag) return;
    didDragRef.current = false;
    if (event.pointerType !== "mouse") return;
    track.scrollTo({ left: track.scrollLeft, behavior: "instant" });
    drag = { id: event.pointerId, startX: event.clientX, startLeft: track.scrollLeft };
  }

  function onPointerMove(event: PointerEvent) {
    if (!drag || event.pointerId !== drag.id) return;
    const dx = event.clientX - drag.startX;
    if (!didDragRef.current) {
      if (Math.abs(dx) <= 6) return;
      didDragRef.current = true;
      track.dataset.dragging = "";
      track.setPointerCapture(event.pointerId);
    }
    event.preventDefault();
    track.scrollLeft = drag.startLeft - dx;
  }

  function onPointerUp(event: PointerEvent) {
    if (event.pointerId === drag?.id) releasePointer();
  }

  function revealFocus(event: FocusEvent) {
    const link = event.target;
    if (!(link instanceof HTMLElement) || !link.matches(":focus-visible") || drag || !singleSetWidth) return;
    const slide = link.closest<HTMLElement>("[data-slide-index]");
    if (!slide) return;
    const { left, right } = slide.getBoundingClientRect();
    const viewport = track.getBoundingClientRect();
    if (left < viewport.left || right > viewport.right) track.scrollLeft = leftAt(Number(slide.dataset.slideIndex));
  }

  measure();
  const observer = new ResizeObserver(measure);
  observer.observe(track);
  const listeners = new AbortController();
  const options = { signal: listeners.signal };
  track.addEventListener("pointerdown", onPointerDown, options);
  window.addEventListener("pointermove", onPointerMove, options);
  window.addEventListener("pointerup", onPointerUp, options);
  window.addEventListener("pointercancel", onPointerUp, options);
  window.addEventListener("blur", releasePointer, options);
  track.addEventListener("lostpointercapture", onPointerUp, options);
  track.addEventListener("dragstart", event => event.preventDefault(), options);
  track.addEventListener("focusin", revealFocus, options);
  track.addEventListener("scroll", onScroll, { ...options, passive: true });
  track.addEventListener("scrollend", centerLoop, options);

  return {
    advance(forward: boolean) {
      if (!singleSetWidth) return;
      releasePointer();
      const left = track.scrollLeft;
      const card = forward ? Math.floor(cardAt(left + 2)) + 1 : Math.ceil(cardAt(left - 2)) - 1;
      track.scrollTo({ left: leftAt(card), behavior: reducedMotion.matches ? "instant" : "smooth" });
    },
    dispose() {
      listeners.abort();
      observer.disconnect();
      releasePointer();
    },
  };
}

export default function LoopingTrack({ id, children, stepRef, className, slideClassName, onSlideChange }: Props) {
  const trackRef = useRef<HTMLDivElement>(null);
  const didDragRef = useRef(false);
  const items = Children.toArray(children);
  const count = items.length;

  useLayoutEffect(() => {
    const track = trackRef.current;
    if (!track || !count) return;
    const controller = connectTrack(track, count, didDragRef, onSlideChange);
    stepRef.current = controller.advance;
    return () => {
      stepRef.current = null;
      controller.dispose();
    };
  }, [count, children, stepRef, onSlideChange]);

  return (
    <div
      id={id} ref={trackRef} className={className}
      onClickCapture={(event) => {
        if (!didDragRef.current || event.detail === 0) return;
        event.preventDefault();
        event.stopPropagation();
        didDragRef.current = false;
      }}
    >
      {[...items, ...items, ...items].map((item, index) => {
        const set = Math.floor(index / count);
        const card = index % count;
        const copy = set !== 1;
        const element = isValidElement<{ tabIndex?: number }>(item);
        return (
          <div key={`${set}:${element ? item.key : card}`} className={slideClassName} data-slide-index={index}
            role="group" aria-roledescription="slide" aria-label={`${card + 1} of ${count}`} aria-hidden={copy || undefined}>
            {copy && element ? cloneElement(item, { tabIndex: -1 }) : item}
          </div>
        );
      })}
    </div>
  );
}
