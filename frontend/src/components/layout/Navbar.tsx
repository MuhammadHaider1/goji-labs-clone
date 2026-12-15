"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ComponentProps, type Dispatch, type SetStateAction } from "react";
import { navigation, type NavGroup, type NavItem, type NavLink } from "@/data/gojiData";
import useSplitFormPage from "@/hooks/useSplitFormPage";
import styles from "./Navbar.module.css";

const desktopQuery = "(min-width: 783px)";
type PathProps = { pathname: string };
type GroupId = NavGroup["id"];

function isActive(item: NavItem, pathname: string) {
  const links = "links" in item ? [item, ...item.links] : [item];
  // Nested /about resources, such as the FAQ, sit outside the Company menu.
  return links.some(({ href }) => pathname === href || (href !== "/about" && pathname.startsWith(`${href}/`)));
}

function Brand({ pathname, dark, onNavigate }: PathProps & { dark: boolean; onNavigate?: () => void }) {
  return (
    <Link
      href="/"
      className={styles.brand}
      aria-label="Goji Labs home"
      aria-current={pathname === "/" ? "page" : undefined}
      onNavigate={onNavigate}
    >
      <Image src={dark ? "/brand/goji-labs-contrast.webp" : "/brand/goji-labs.webp"} width={140} height={30} alt="Goji Labs" loading="eager" unoptimized />
    </Link>
  );
}

function Arrow() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className={styles.arrow}>
      <path d="M18.75 6v9.75a.75.75 0 1 1-1.5 0V7.81L6.53 18.53a.75.75 0 1 1-1.06-1.06L16.19 6.75H8.25a.75.75 0 0 1 0-1.5H18a.75.75 0 0 1 .75.75" />
    </svg>
  );
}

type RouteLinkProps = PathProps & Omit<ComponentProps<typeof Link>, "href"> & { link: NavItem };

function RouteLink({ link, pathname, children, ...props }: RouteLinkProps) {
  return (
    <Link
      {...props}
      href={link.href}
      aria-current={pathname === link.href ? "page" : undefined}
      data-active={isActive(link, pathname) || undefined}
    >
      {link.label}{children}
    </Link>
  );
}

type NavigationItemsProps = PathProps & {
  view: "desktop" | "mobile";
  openGroup: GroupId | null;
  setOpenGroup: Dispatch<SetStateAction<GroupId | null>>;
  onNavigate: () => void;
};

function NavigationItems({ view, pathname, openGroup, setOpenGroup, onNavigate }: NavigationItemsProps) {
  const mobile = view === "mobile";
  const control = mobile ? styles.mobileControl : styles.topControl;

  return navigation.map((item) => {
    if (!("links" in item)) {
      return (
        <li key={item.href}>
          <RouteLink link={item} pathname={pathname} className={control} onNavigate={onNavigate}>
            {mobile && <Arrow />}
          </RouteLink>
        </li>
      );
    }

    const expanded = openGroup === item.id;
    const panelId = `${view}-${item.id}`;
    const closeGroup = () => setOpenGroup((current) => current === item.id ? null : current);
    const desktopEvents: ComponentProps<"li"> | undefined = mobile ? undefined : {
      onPointerEnter(event) {
        if (event.pointerType === "mouse") setOpenGroup(item.id);
      },
      onPointerLeave(event) {
        if (event.pointerType === "mouse" && !event.currentTarget.contains(document.activeElement)) closeGroup();
      },
      onBlur(event) {
        if (!event.currentTarget.contains(event.relatedTarget)) closeGroup();
      },
    };

    return (
      <li key={item.id} {...desktopEvents}>
        <RouteLink
          link={item}
          pathname={pathname}
          className={control}
          id={`${panelId}-trigger`}
          aria-controls={panelId}
          aria-expanded={expanded}
          onKeyDown={(event) => {
            if (event.key === " ") {
              event.preventDefault();
              setOpenGroup(expanded ? null : item.id);
            }
          }}
          onNavigate={(event) => {
            if (!expanded) {
              event.preventDefault();
              setOpenGroup(item.id);
              return;
            }
            onNavigate();
          }}
        >
          {mobile && expanded && <Arrow />}
        </RouteLink>
        <div id={panelId} className={mobile ? styles.mobileLinks : styles.dropdown}
          hidden={mobile ? !expanded : undefined} data-open={!mobile && expanded ? "" : undefined}>
          <ul aria-label={item.label}>
            {item.links.map((link) => (
              <li key={link.href}>
                <RouteLink link={link} pathname={pathname} className={styles.subLink} onNavigate={onNavigate}>
                  <Arrow />
                </RouteLink>
              </li>
            ))}
          </ul>
        </div>
      </li>
    );
  });
}

function DesktopNav({ pathname }: PathProps) {
  const [openGroup, setOpenGroup] = useState<GroupId | null>(null);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!openGroup) return;

    function dismissOutside(event: PointerEvent) {
      if (event.target instanceof Node && !navRef.current?.contains(event.target)) setOpenGroup(null);
    }

    function dismissOnEscape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      if (navRef.current?.contains(document.activeElement)) {
        document.getElementById(`desktop-${openGroup}-trigger`)?.focus();
      }
      setOpenGroup(null);
    }

    const breakpoint = window.matchMedia(desktopQuery);
    const dismiss = () => setOpenGroup(null);
    document.addEventListener("pointerdown", dismissOutside);
    document.addEventListener("keydown", dismissOnEscape);
    breakpoint.addEventListener("change", dismiss);
    return () => {
      document.removeEventListener("pointerdown", dismissOutside);
      document.removeEventListener("keydown", dismissOnEscape);
      breakpoint.removeEventListener("change", dismiss);
    };
  }, [openGroup]);

  return (
    <nav ref={navRef} aria-label="Main navigation" className={styles.desktopNav}>
      <ul>
        <NavigationItems
          view="desktop"
          pathname={pathname}
          openGroup={openGroup}
          setOpenGroup={setOpenGroup}
          onNavigate={() => setOpenGroup(null)}
        />
      </ul>
    </nav>
  );
}

function MobileNav({ pathname, cta, dark }: PathProps & { cta: NavLink; dark: boolean }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [expandedGroup, setExpandedGroup] = useState<GroupId | null>(null);

  useEffect(() => {
    const breakpoint = window.matchMedia(desktopQuery);
    const closeOnDesktop = () => {
      if (breakpoint.matches) dialogRef.current?.close();
    };
    breakpoint.addEventListener("change", closeOnDesktop);
    return () => breakpoint.removeEventListener("change", closeOnDesktop);
  }, []);

  function openDrawer() {
    dialogRef.current?.showModal();
    setDrawerOpen(true);
  }

  function closeDrawer() {
    dialogRef.current?.close();
  }

  return (
    <div className={styles.mobileNav}>
      <button
        type="button"
        className={styles.iconButton}
        aria-label="Open navigation"
        aria-haspopup="dialog"
        aria-controls="mobile-drawer"
        aria-expanded={drawerOpen}
        onClick={openDrawer}
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
          <path d="M5 5v1.5h14V5H5zM5 12.8h14v-1.5H5v1.5zM5 19h14v-1.5H5V19z" />
        </svg>
      </button>
      <dialog
        ref={dialogRef}
        id="mobile-drawer"
        aria-label="Navigation menu"
        className={styles.drawer}
        data-nav-drawer=""
        onClose={() => {
          setDrawerOpen(false);
          setExpandedGroup(null);
        }}
      >
        <div className={styles.drawerHeader}>
          <div className={styles.bar}>
            <Brand pathname={pathname} dark={dark} onNavigate={closeDrawer} />
            <button type="button" className={styles.iconButton} aria-label="Close navigation" onClick={closeDrawer}>
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
                <path d="m13.06 12 6.47-6.47-1.06-1.06L12 10.94 5.53 4.47 4.47 5.53 10.94 12l-6.47 6.47 1.06 1.06L12 13.06l6.47 6.47 1.06-1.06L13.06 12Z" />
              </svg>
            </button>
          </div>
        </div>
        <nav aria-label="Mobile navigation" className={styles.drawerNav}>
          <ul>
            <NavigationItems
              view="mobile"
              pathname={pathname}
              openGroup={expandedGroup}
              setOpenGroup={setExpandedGroup}
              onNavigate={closeDrawer}
            />
            <li>
              <RouteLink link={cta} pathname={pathname} className={styles.mobileCta} onNavigate={closeDrawer} prefetch={false}>
                <Arrow />
              </RouteLink>
            </li>
          </ul>
        </nav>
      </dialog>
    </div>
  );
}

const loginLink: NavLink = { label: "Log in / Sign up", href: "/login" };
const accountLink: NavLink = { label: "My account", href: "/account" };

export default function Navbar() {
  const pathname = usePathname();
  const dark = useSplitFormPage();
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    let request: AbortController;
    async function updateAccountLink() {
      request?.abort();
      request = new AbortController();
      try {
        const response = await fetch("/api/auth/session", { cache: "no-store", signal: request.signal });
        if (response.ok) setSignedIn((await response.json()).signedIn === true);
      } catch { /* Keep the last known label while offline. The account page checks again. */ }
    }
    void updateAccountLink();
    window.addEventListener("focus", updateAccountLink);
    window.addEventListener("pageshow", updateAccountLink);
    return () => {
      request?.abort();
      window.removeEventListener("focus", updateAccountLink);
      window.removeEventListener("pageshow", updateAccountLink);
    };
  }, []);

  const accountCta = signedIn ? accountLink : loginLink;

  return (
    <header className={styles.header} data-dark={dark || undefined}>
      <div className={styles.bar}>
        <Brand pathname={pathname} dark={dark} />
        <DesktopNav key={`desktop:${pathname}`} pathname={pathname} />
        <RouteLink link={accountCta} pathname={pathname} className={styles.cta} prefetch={false}>
          <Arrow />
        </RouteLink>
        <MobileNav key={`mobile:${pathname}`} pathname={pathname} cta={accountCta} dark={dark} />
      </div>
    </header>
  );
}
