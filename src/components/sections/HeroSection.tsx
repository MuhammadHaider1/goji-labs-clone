"use client";

import { useEffect, useId, useRef } from "react";
import HeroShowreel from "./HeroShowreel";
import styles from "./HeroSection.module.css";

export type HeroSectionProps =
  | { mode: "home" }
  | { mode: "subpage"; eyebrow: string; title: string; subtitle: string };

type Vertex = {
  baseX: number;
  baseY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
};

type Mesh = { points: Vertex[]; lines: Vertex[][] };

function createMesh(width: number, height: number): Mesh {
  const edge = Math.max(52, Math.min(84, width / 20));
  const angle = Math.atan(0.5);
  const dx = edge * Math.cos(angle);
  const dy = edge * Math.sin(angle);
  // In diamond coordinates x = (column - row) * dx, y = (column + row) * dy.
  // Extend both line families one vertex beyond every corner of the canvas.
  const firstRow = Math.floor(-width / dx / 2) - 1;
  const lastRow = Math.ceil(height / dy / 2) + 1;
  const lastColumn = Math.ceil((width / dx + height / dy) / 2) + 1;
  const rows: Vertex[][] = [];
  for (let row = firstRow; row <= lastRow; row++) {
    const line: Vertex[] = [];
    for (let column = -1; column <= lastColumn; column++) {
      const baseX = (column - row) * dx;
      const baseY = (column + row) * dy;
      line.push({ baseX, baseY, x: baseX, y: baseY, vx: 0, vy: 0 });
    }
    rows.push(line);
  }
  const columns = rows[0].map((_, column) => rows.map(row => row[column]));
  return { points: rows.flat(), lines: [...rows, ...columns] };
}

function pushMesh(points: Vertex[], x: number, y: number, radius: number, strength: number) {
  for (const point of points) {
    const dx = point.x - x;
    const dy = point.y - y;
    const distance = Math.hypot(dx, dy);
    if (distance <= 0.001 || distance >= radius) continue;
    const force = strength * (1 - distance / radius) ** 2;
    point.vx += dx / distance * force;
    point.vy += dy / distance * force;
  }
}

function drawMesh(ctx: CanvasRenderingContext2D, mesh: Mesh, width: number, height: number) {
  ctx.clearRect(0, 0, width, height);
  ctx.lineWidth = 1;
  ctx.strokeStyle = "rgba(0, 5, 5, 0.08)";
  ctx.beginPath();
  for (const line of mesh.lines) {
    ctx.moveTo(line[0].x, line[0].y);
    for (let i = 1; i < line.length - 1; i++) {
      const point = line[i];
      const next = line[i + 1];
      ctx.quadraticCurveTo(point.x, point.y, (point.x + next.x) / 2, (point.y + next.y) / 2);
    }
    const end = line[line.length - 1];
    ctx.lineTo(end.x, end.y);
  }
  ctx.stroke();

  for (const point of mesh.points) {
    const distance = Math.hypot(point.x - point.baseX, point.y - point.baseY);
    if (distance <= 1.6) continue;
    ctx.fillStyle = `rgba(218, 55, 80, ${Math.min(0.85, distance / 26).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(point.x, point.y, Math.min(3.2, 1 + 0.09 * distance), 0, 2 * Math.PI);
    ctx.fill();
  }
}

function mountMesh(canvas: HTMLCanvasElement, reducedMotion: boolean) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let mesh: Mesh = { points: [], lines: [] };
  let previous: { x: number; y: number } | null = null;
  let width = 0;
  let height = 0;
  let pixelRatio = 0;
  let frame: number | null = null;
  let visible = true;

  const animate = () => {
    frame = null;
    let speed = 0;
    for (const point of mesh.points) {
      point.vx = (point.vx + 0.028 * (point.baseX - point.x)) * 0.9;
      point.vy = (point.vy + 0.028 * (point.baseY - point.y)) * 0.9;
      point.x += point.vx;
      point.y += point.vy;
      speed += Math.abs(point.vx) + Math.abs(point.vy);
    }
    drawMesh(ctx, mesh, width, height);
    if (speed > 0.4 || (previous && mesh.points.some(point =>
      Math.hypot(point.x - point.baseX, point.y - point.baseY) > 0.01))) wake();
  };

  function wake() {
    if (visible && !reducedMotion && frame === null) frame = window.requestAnimationFrame(animate);
  }

  const resize = () => {
    const bounds = canvas.getBoundingClientRect();
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    if (!bounds.width || !bounds.height) return;
    if (width === bounds.width && height === bounds.height && pixelRatio === ratio) return;
    width = bounds.width;
    height = bounds.height;
    pixelRatio = ratio;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const firstDraw = !mesh.points.length;
    mesh = createMesh(width, height);
    drawMesh(ctx, mesh, width, height);
    if (firstDraw && !reducedMotion) {
      pushMesh(mesh.points, width * 0.5, height * 0.42, 0.28 * Math.max(width, height), 9);
      wake();
    }
  };

  const move = (event: PointerEvent) => {
    if (!visible) return;
    const bounds = canvas.getBoundingClientRect();
    const x = event.clientX - bounds.left;
    const y = event.clientY - bounds.top;
    if (y < -80 || y > height + 80) {
      previous = null;
      return;
    }

    // Spread each impulse along the pointer path so fast movements leave a continuous ripple.
    const from = previous ?? { x, y };
    const samples = previous ? 3 : 1;
    for (let i = 1; i <= samples; i++) {
      const sampleX = from.x + (x - from.x) * i / samples;
      const sampleY = from.y + (y - from.y) * i / samples;
      pushMesh(mesh.points, sampleX, sampleY, 150, 3.2 / samples);
    }
    previous = { x, y };
    wake();
  };

  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) wake();
    else {
      previous = null;
      if (frame !== null) window.cancelAnimationFrame(frame);
      frame = null;
    }
  });
  visibility.observe(canvas);
  window.addEventListener("resize", resize);
  if (!reducedMotion) window.addEventListener("pointermove", move, { passive: true });
  return () => {
    observer.disconnect();
    visibility.disconnect();
    window.removeEventListener("resize", resize);
    window.removeEventListener("pointermove", move);
    if (frame !== null) window.cancelAnimationFrame(frame);
  };
}

export default function HeroSection(props: HeroSectionProps) {
  const titleId = useId();
  const heroRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const hero = heroRef.current;
    const canvas = canvasRef.current;
    if (!hero || !canvas) return;

    const stage = hero.querySelector<HTMLElement>("[data-hero-stage]");
    const reel = hero.querySelector<HTMLElement>("[data-hero-media]");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let disposeMesh = mountMesh(canvas, reducedMotion.matches);
    let frame: number | null = null;

    const update = () => {
      frame = null;

      // The reel expands over the first screenful of scrolling, then stays full.
      if (stage && reel) {
        const stageTop = stage.getBoundingClientRect().top + window.scrollY;
        const progress = reducedMotion.matches
          ? 1
          : Math.min(1, Math.max(0, window.scrollY / Math.max(1, stageTop)));
        reel.style.setProperty("--p", progress.toFixed(4));
      }
    };

    const scheduleUpdate = () => {
      if (frame === null) frame = window.requestAnimationFrame(update);
    };
    const onMotionChange = () => {
      disposeMesh?.();
      disposeMesh = mountMesh(canvas, reducedMotion.matches);
      scheduleUpdate();
    };

    update();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    reducedMotion.addEventListener("change", onMotionChange);
    return () => {
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      reducedMotion.removeEventListener("change", onMotionChange);
      if (frame !== null) window.cancelAnimationFrame(frame);
      disposeMesh?.();
    };
  }, [props.mode]);

  if (props.mode === "subpage") {
    return (
      <section className={styles.banner} aria-labelledby={titleId}>
        <div className={styles.bannerInner}>
          <p className={styles.eyebrow}>{props.eyebrow}</p>
          <h1 id={titleId} className={styles.title}>{props.title}</h1>
          <p className={styles.subtitle}>{props.subtitle}</p>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={heroRef}
      className={styles.home}
      aria-labelledby={titleId}
    >
      <canvas ref={canvasRef} className={styles.grid} aria-hidden="true" />
      <h1 id={titleId} className={styles.title}>
        A Software Development Agency<br className={styles.titleBreak} />for Enterprise Teams<span className={styles.period}>.</span>
      </h1>
      <div className={styles.spacer} aria-hidden="true" />
      <div className={styles.mobileSpacer} aria-hidden="true" />
      <HeroShowreel />
    </section>
  );
}
