"use client";

import { useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import Link from "next/link";
import { useMountEffect } from "../hooks/useMountEffect";
import { cursorId, moveLabel } from "./cursorLabel";
import { Wordmark } from "./Wordmark";

type SiteProps = {
  view: "stage" | "grid" | "text";
  page?: "/" | "/archive" | "/about";
  aside: ReactNode;
  children: ReactNode;
  onHome?: () => void;
  onArchive?: () => void;
};

const pages = [
  { label: "Archive", href: "/archive" },
  { label: "About", href: "/about" },
];

const contacts = [
  { label: "Mail", href: "mailto:info@finnwaring.com?subject=Hello%20Finn" },
  {
    label: "Instagram",
    href: "https://www.instagram.com/finnwaring/",
    target: "_blank",
    rel: "noopener noreferrer",
  },
];

export function Site({ view, page, aside, children, onHome, onArchive }: SiteProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menu = useRef<HTMLDivElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);

  const openMenu = () => {
    flushSync(() => setMenuOpen(true));
    menu.current?.querySelector("a")?.focus();
  };

  const closeMenu = () => {
    flushSync(() => setMenuOpen(false));
    menuButton.current?.focus();
  };

  useMountEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && menu.current?.hidden === false) closeMenu();
    };
    window.addEventListener("pointermove", moveLabel, { passive: true });
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      window.removeEventListener("pointermove", moveLabel);
      window.removeEventListener("keydown", closeOnEscape);
    };
  });

  const navigation = (
    <>
      {pages.map(({ label, href }) => (
        <Link
          key={href}
          href={href}
          aria-current={href === page ? "page" : undefined}
          onClick={(event) => {
            setMenuOpen(false);
            if (href === page && onArchive) {
              event.preventDefault();
              onArchive();
            }
          }}
        >
          {label}
        </Link>
      ))}
      {contacts.map(({ label, ...link }) => (
        <a key={label} {...link} onClick={() => setMenuOpen(false)}>
          {label}
        </a>
      ))}
    </>
  );

  return (
    <div className="site" data-view={view}>
      <header className="bar" inert={menuOpen}>
        <Link href="/" className="bar-mark" aria-label="Finn Waring, home" onClick={onHome}>
          <Wordmark />
        </Link>
        {aside}
        <nav className="bar-nav" aria-label="Main">
          {navigation}
        </nav>
        <button
          ref={menuButton}
          type="button"
          className="bar-menu"
          aria-expanded={menuOpen}
          aria-controls="menu"
          onClick={openMenu}
        >
          Menu
        </button>
      </header>

      <main className="work" inert={menuOpen}>
        {children}
      </main>

      <div
        ref={menu}
        className="menu"
        id="menu"
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        hidden={!menuOpen}
      >
        <button type="button" className="menu-close" onClick={closeMenu}>
          Close
        </button>
        <nav aria-label="Menu">{navigation}</nav>
        <Wordmark className="menu-mark" />
      </div>

      <div className="cursor" id={cursorId} aria-hidden="true" />
    </div>
  );
}
