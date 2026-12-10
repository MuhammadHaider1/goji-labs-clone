import Link from "next/link";
import Arrow from "@/components/sections/Arrow";
import DirectoryPage, { DirectoryCard, DirectoryHero, DirectoryReel } from "@/components/sections/DirectoryPage";
import { PartnerReviews } from "@/components/sections/HomeSections";
import { serviceDirectories, servicesOverview, type ServiceCategory, type ServiceOffering } from "@/data/serviceCategories";
import directory from "@/components/sections/DirectoryPage.module.css";
import styles from "./ServiceCategoryPage.module.css";

const reel = { src: "/media/industries.mp4", poster: "/media/industries.webp", width: 1440, height: 700 };

function CategoryNavigation({ category }: { category: ServiceCategory }) {
  const links = (
    <ul>
      {serviceDirectories.map(({ href, label }) => (
        <li key={href}>
          <Link href={`${href}#section-services`} aria-current={href === category.href ? "page" : undefined}>{label}</Link>
        </li>
      ))}
    </ul>
  );

  return (
    <nav aria-label="Service categories" className={styles.categories}>
      {links}
      <details>
        <summary><span className="sr-only">Choose a service category: </span>{category.label}</summary>
        {links}
      </details>
    </nav>
  );
}

export default function ServiceCategoryPage({ category }: { category: ServiceCategory }) {
  return (
    <DirectoryPage>
      <DirectoryHero heading={<>{category.heading}<span>.</span></>} intro={category.intro} />

      <DirectoryReel className={styles.reel} video={reel} label="Goji Labs client projects and results across industries" />

      <section id="section-services" aria-label={`${category.label} offerings`} className={`${styles.directory} ${directory.inner}`}>
        <CategoryNavigation category={category} />
        <ul>
          {category.offerings.map((offering) => (
            <li key={offering.href}><DirectoryCard item={offering} /></li>
          ))}
        </ul>
      </section>

      <PartnerReviews />
    </DirectoryPage>
  );
}

export function ServiceOfferingBrief({ offering, category }: { offering: ServiceOffering; category?: ServiceCategory }) {
  const parent = category ?? servicesOverview;
  const workHref = category ? `/case-studies?cs_service=${category.href.slice(1)}` : "/case-studies";

  return (
    <DirectoryPage>
      <article className={`${directory.inner} ${styles.brief}`}>
        <Link href={`${parent.href}#section-services`}><Arrow direction="left" />{parent.label}</Link>
        <div className={`${directory.copy} ${styles.briefCopy}`}>
          <h1>{offering.label}<span>.</span></h1>
          <p>{offering.description}</p>
        </div>
        <div className={styles.briefActions}>
          <a href={`https://gojilabs.com${offering.href}/`}>Read full service details <Arrow /></a>
          <Link href={workHref}>Explore related work <Arrow /></Link>
        </div>
      </article>
    </DirectoryPage>
  );
}
