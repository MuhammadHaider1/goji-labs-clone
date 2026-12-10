import Image from "next/image";
import Link from "next/link";
import { categoryLabels, type Guide } from "../guides";
import styles from "../Guides.module.css";

export default function GuideCard({ guide }: { guide: Guide }) {
  const category = guide.categories[0];
  return (
    <li className={styles.card}>
      <Link href={`/guides/${guide.slug}`} prefetch={false}>
        <Image src={`/guides/${category}.webp`} alt="" width={746} height={440} unoptimized />
        <div className={styles.cardCopy}>
          <div><span className={styles.badge}>{categoryLabels[category]}</span></div>
          <h3>{guide.title}</h3>
        </div>
      </Link>
    </li>
  );
}
