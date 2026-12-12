import Image from "next/image";
import Link from "next/link";
import type { RichText, StudyArt, StudyChapter, StudySection } from "@/data/work/caseStudyDetails";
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
        <h2 className={styles.chapterTitle}>{chapter.title}</h2>
        <div className={styles.textColumns} data-single={chapter.columns.length === 1 || undefined} data-compact={chapter.compactColumns}>
          {chapter.columns.map((column, i) => (
            <div key={i}>
              {column.map((block, j) => "paragraph" in block ? (
                <p key={j}><InlineText text={block.paragraph} /></p>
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

export default function StudyStory({ section, project }: { section: StudySection; project: string }) {
  if ("chapter" in section) return <Chapter chapter={section.chapter} project={project} />;
  if ("banner" in section) {
    const { image, background, backgroundSize, color, bordered, centered } = section.banner;
    return (
      <figure className={styles.banner} data-bordered={bordered} data-centered={centered} style={{
        backgroundColor: color, backgroundImage: background && `url("${background}")`, backgroundSize,
      }}>
        <Image {...image} alt={image.alt || `${project} product design`} unoptimized />
      </figure>
    );
  }
  if ("gallery" in section) {
    return (
      <div className={styles.section}>
        <div className={`${styles.inner} ${styles.gallery}`}>
          {section.gallery.map((column) => (
            <div key={column[0].src}>
              {column.map((image) => <Image key={image.src} {...image} alt={image.alt || `${project} interface design`} unoptimized />)}
            </div>
          ))}
        </div>
      </div>
    );
  }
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
