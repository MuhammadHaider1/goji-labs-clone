import type { CSSProperties } from "react";
import { createElement } from "react";
import Image from "next/image";
import Link from "next/link";
import Script from "next/script";
import type { RichText, StudyArt, StudyChapter, StudyEmbed, StudyGallery, StudySection } from "@/data/work/caseStudyDetails";
import LoopingVideo from "@/components/ui/LoopingVideo";
import styles from "./CaseStudyDetail.module.css";

export function ProjectArt({ art, label, eager }: { art: StudyArt; label: string; eager?: boolean }) {
  if ("video" in art) return <LoopingVideo video={art.video} label={label} />;
  return <Image {...art.image} alt={art.image.alt || label} loading={eager ? "eager" : "lazy"} unoptimized />;
}

function InlineText({ text }: { text: RichText }) {
  if (typeof text === "string") return text;
  return text.map((part, i) => {
    if (typeof part === "string") return part;
    if ("bold" in part) return <strong key={i}>{part.bold}</strong>;
    const target = part.newTab ? "_blank" : undefined;
    const rel = part.newTab ? "noopener noreferrer" : undefined;
    return part.href.startsWith("/")
      ? <Link href={part.href} key={i} target={target} rel={rel} prefetch={false}>{part.label}</Link>
      : <a href={part.href} key={i} target={target} rel={rel}>{part.label}</a>;
  });
}

function Chapter({ chapter, project }: { chapter: StudyChapter; project: string }) {
  return (
    <section className={styles.section} data-shaded={chapter.shaded || undefined}>
      <div className={styles.inner}>
        <h2 className={styles.chapterTitle} data-narrow={chapter.narrowTitle || undefined}>{chapter.title}</h2>
        <div className={styles.textColumns} data-single={chapter.columns.length === 1 || undefined} data-compact={chapter.compactColumns}>
          {chapter.columns.map((column, i) => (
            <div key={i}>
              {column.map((block, j) => "paragraph" in block ? (
                <p key={j}><InlineText text={block.paragraph} />{block.trailingBreaks ? Array.from({ length: block.trailingBreaks }, (_, k) => <br key={k} />) : null}</p>
              ) : (
                <ol className={styles.steps} key={j}>
                  {block.steps.map((item, k) => <li key={k}><InlineText text={item} /></li>)}
                </ol>
              ))}
            </div>
          ))}
        </div>
        {chapter.art && <figure className={styles.chapterArt}><ProjectArt art={chapter.art} label={`${project} product preview`} /></figure>}
      </div>
    </section>
  );
}

function Gallery({ gallery, project, flushTop }: { gallery: StudyGallery; project: string; flushTop?: boolean }) {
  if (!Array.isArray(gallery)) {
    if (gallery.layout === "columns") {
      const { columns, widths, gap, gapMobile, fullBleed } = gallery;
      return (
        <div className={styles.section} data-flush-top={flushTop || undefined} data-full-bleed={fullBleed || undefined}>
          <div className={fullBleed ? styles.galleryFull : `${styles.inner} ${styles.gallery}`} style={{
            ...(gap !== undefined ? { "--gallery-gap": `${gap}px` } : {}),
            ...(gapMobile !== undefined ? { "--gallery-gap-mobile": `${gapMobile}px` } : {}),
          } as CSSProperties}>
            {columns.map((column, i) => (
              <div key={column[0].src} style={widths?.[i] ? { flexBasis: `${widths[i]}%`, flexGrow: 0 } : undefined}>
                {column.map((image) => <Image key={image.src} {...image} alt={image.alt || `${project} interface design`} unoptimized />)}
              </div>
            ))}
          </div>
        </div>
      );
    }
    const { columns, columnsMobile, gap = 16, gapMobile, items } = gallery;
    return (
      <div className={styles.section} data-flush-top={flushTop || undefined}>
        <div className={`${styles.inner} ${styles.galleryGrid}`} data-single-mobile={columnsMobile === 1 || undefined} style={{
          "--cols": columns,
          ...(columnsMobile ? { "--cols-mobile": columnsMobile } : {}),
          "--gap": `${gap}px`,
          ...(gapMobile ? { "--gap-mobile": `${gapMobile}px` } : {}),
        } as CSSProperties}>
          {items.map((item, index) => (
            <div
              className={styles.galleryItem}
              data-align={item.align}
              data-background={item.background || undefined}
              key={`${item.image.src}-${index}`}
              style={{
                ...(item.colSpan ? { "--col-span": item.colSpan } : {}),
                ...(item.rowSpan ? { "--row-span": item.rowSpan } : {}),
                ...(item.width ? { "--img-w": `${item.width}px` } : {}),
                ...(item.padding !== undefined ? { "--pad": `${item.padding}px` } : {}),
                ...(item.paddingMobile !== undefined ? { "--pad-mobile": `${item.paddingMobile}px` } : {}),
              } as CSSProperties}
            >
              <figure><Image {...item.image} alt={item.image.alt || `${project} interface design`} unoptimized /></figure>
            </div>
          ))}
        </div>
      </div>
    );
  }
  return (
    <div className={styles.section} data-flush-top={flushTop || undefined}>
      <div className={`${styles.inner} ${styles.gallery}`}>
        {gallery.map((column) => (
          <div key={column[0].src}>
            {column.map((image) => <Image key={image.src} {...image} alt={image.alt || `${project} interface design`} unoptimized />)}
          </div>
        ))}
      </div>
    </div>
  );
}

function Embed({ embed }: { embed: StudyEmbed }) {
  const { kind, src, height, heightMobile, width, background, padding, paddingMobile } = embed;
  return (
    <div className={styles.embed} style={{
      "--embed-h": `${height}px`,
      ...(heightMobile ? { "--embed-h-mobile": `${heightMobile}px` } : {}),
      ...(width ? { "--embed-w": `${width}px` } : {}),
      ...(background ? { background } : {}),
      ...(padding !== undefined ? { "--embed-pad": `${padding}px` } : {}),
      ...(paddingMobile !== undefined ? { "--embed-pad-mobile": `${paddingMobile}px` } : {}),
    } as CSSProperties}>
      {kind === "rive"
        ? <iframe src={src} title="Page animation" allowFullScreen loading="lazy" />
        : createElement("lottie-player", { src, class: styles.embedPlayer })}
      {kind === "lottie" && <Script src="https://unpkg.com/@lottiefiles/lottie-player@2.0.8/dist/lottie-player.js" strategy="afterInteractive" />}
    </div>
  );
}

export default function StudyStory({ section, project }: { section: StudySection; project: string }) {
  if ("embed" in section) return <Embed embed={section.embed} />;
  if ("chapter" in section) return <Chapter chapter={section.chapter} project={project} />;
  if ("banner" in section) {
    const { image, background, backgroundSize, color, bordered, centered, contain, imageHeight, height } = section.banner;
    if (contain) {
      return (
        <div className={styles.bannerContain} style={{ backgroundColor: color }}>
          <figure><Image {...image} alt={image.alt || `${project} product design`} style={imageHeight ? { height: imageHeight } : undefined} unoptimized /></figure>
        </div>
      );
    }
    return (
      <figure className={styles.banner} data-bordered={bordered} data-centered={centered} style={{
        backgroundColor: color, backgroundImage: background && `url("${background}")`, backgroundSize, height,
      }}>
        <Image {...image} alt={image.alt || `${project} product design`} unoptimized />
      </figure>
    );
  }
  if ("gallery" in section) return <Gallery gallery={section.gallery} flushTop={section.flushTop} project={project} />;
  return (
    <section className={`${styles.section} ${styles.results}`}>
      <div className={styles.inner}>
        <h2>Project Results</h2>
        <ul>
          {section.results.map(({ title, description, value }) => (
            <li key={title}>
              <div><h3>{title}</h3>{description && <p>{description}</p>}</div>
              <span>{value}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
