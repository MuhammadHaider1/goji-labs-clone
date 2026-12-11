import type { Metadata } from "next";
import BlogCard from "@/app/(company)/blog/_components/BlogCard";
import blog from "@/app/(company)/blog/_components/Blog.module.css";
import { getBlogPosts } from "@/app/(company)/blog/blog";
import BookingForm from "@/app/(contact)/book-a-call/BookingForm";
import { phoneCountries } from "@/app/(contact)/book-a-call/phoneCountries";
import DirectoryPage from "@/components/sections/DirectoryPage";
import directory from "@/components/sections/DirectoryPage.module.css";
import Recognitions from "@/components/sections/Recognitions";
import styles from "./Press.module.css";

export const metadata: Metadata = {
  title: "Press & News - App & Software Development, UI/UX Design",
  description: "Stay up-to-date with Goji Labs’ latest announcements, veteran team insights, award recognitions and industry commentary—showcasing our thought leadership in digital product strategy and development.",
};

export default function PressPage() {
  return (
    <DirectoryPage>
      <header className={`${directory.inner} ${styles.hero}`}>
        <div className={directory.copy}>
          <h1 id="h-page-title">We’re in the News<span>.</span></h1>
          <p>From award wins to industry rankings and strategic milestones, this is where our team gets our time in the spotlight. Think company updates, shout-outs, and the moments that show how we help teams build products the right way.</p>
        </div>
      </header>

      <section id="blog-posts-list" className={`${directory.inner} ${styles.announcements}`} aria-labelledby="press-announcements">
        <h2 id="press-announcements" className="sr-only">Press announcements</h2>
        <div className={blog.grid}>
          {getBlogPosts("press").map((post) => <BlogCard key={post.slug} post={post} />)}
        </div>
      </section>

      <section className={styles.discovery} aria-labelledby="h-let-s-get-started">
        <div className={directory.inner}>
          <h2 id="h-let-s-get-started">Let’s Get Started!</h2>
          <p className={styles.invitation}>Book your first 30 minute product discovery call with us.<br />We look forward to meeting you.</p>
          <BookingForm countries={phoneCountries} inline />
        </div>
      </section>
      <Recognitions />
    </DirectoryPage>
  );
}
