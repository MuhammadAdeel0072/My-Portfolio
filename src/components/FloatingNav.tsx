'use client';

import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { FiMenu, FiMoon, FiSun, FiX } from 'react-icons/fi';
import Shades from './Shades';
import { useTheme } from '../context/ThemeContext';
import { identity } from '@/content/portfolio';

const LINKS = [
  { name: 'About', id: 'about' },
  { name: 'Projects', id: 'projects' },
  { name: 'Skills', id: 'stack' },
  { name: 'Experience', id: 'experience' },
  { name: 'Certificates', id: 'certificates' },
  { name: 'Contact', id: 'contact' },
] as const;

function ThemeButton() {
  const { isDark, toggleTheme } = useTheme();
  const Icon = isDark ? FiSun : FiMoon;
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      className="flex h-11 w-11 items-center justify-center rounded-xl text-text-secondary transition-colors hover:bg-background-tertiary hover:text-text"
    >
      <Icon className="h-[1.15rem] w-[1.15rem]" aria-hidden="true" />
    </button>
  );
}

export default function FloatingNav() {
  const [active, setActive] = useState('');
  const [hovered, setHovered] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    // A section is current while it crosses a line 35% down the viewport.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setActive(entry.target.id === 'build' ? 'about' : entry.target.id);
      },
      { rootMargin: '-35% 0px -64% 0px' },
    );
    for (const id of ['home', 'build', ...LINKS.map((link) => link.id)]) {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    }

    // The menu only exists below lg; close it if the window grows past that.
    const wide = window.matchMedia('(min-width: 64rem)');
    const onWide = () => dialogRef.current?.close();
    wide.addEventListener('change', onWide);

    return () => {
      window.removeEventListener('scroll', onScroll);
      wide.removeEventListener('change', onWide);
      observer.disconnect();
    };
  }, []);

  const marked = hovered ?? active;

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div
        aria-hidden="true"
        className={`absolute inset-0 border-b border-border bg-background/85 backdrop-blur-md transition-opacity duration-300 ${scrolled ? 'opacity-100' : 'opacity-0'}`}
      />
      <div className="wrap relative flex h-16 items-center justify-between gap-6 lg:grid lg:grid-cols-[1fr_auto_1fr]">
        <a href="#home" className="group flex min-h-11 items-center gap-2.5 justify-self-start whitespace-nowrap font-semibold tracking-[-0.01em] text-text">
          <Shades className="w-8 text-accent transition-transform duration-300 ease-out group-hover:-translate-y-0.5" />
          {identity.name}
        </a>

        <nav aria-label="Primary" className="hidden lg:block" onPointerLeave={() => setHovered(null)}>
          <ul className="flex items-center">
            {LINKS.map((link) => (
              <li key={link.id} className="relative">
                {marked === link.id ? (
                  <motion.span
                    layoutId="nav-pill"
                    aria-hidden="true"
                    transition={{ type: 'spring', stiffness: 420, damping: 36 }}
                    className="absolute inset-x-0 inset-y-1 rounded-[0.625rem] bg-background-tertiary"
                  />
                ) : null}
                <a
                  href={`#${link.id}`}
                  onPointerEnter={() => setHovered(link.id)}
                  aria-current={active === link.id ? 'location' : undefined}
                  className="relative flex h-11 items-center px-3.5 text-[0.9375rem] font-medium text-text-secondary transition-colors hover:text-text aria-[current]:text-text"
                >
                  {link.name}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-1 justify-self-end sm:gap-2">
          <a href="/resume" className="btn btn-line hidden px-4 text-[0.9375rem] sm:order-last sm:ml-1 sm:inline-flex">
            Résumé
          </a>
          <ThemeButton />
          <button
            type="button"
            onClick={() => dialogRef.current?.showModal()}
            aria-label="Open menu"
            className="flex h-11 w-11 items-center justify-center rounded-xl text-text lg:hidden"
          >
            <FiMenu className="h-6 w-6" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Native dialog: focus trap, Escape and focus return come with it. */}
      <dialog
        ref={dialogRef}
        aria-label="Menu"
        onClick={(e) => {
          if ((e.target as HTMLElement).closest('a')) dialogRef.current?.close();
        }}
        className="m-0 h-dvh max-h-none w-screen max-w-none overscroll-contain bg-background p-5 text-text backdrop:bg-transparent sm:p-8"
      >
        <div className="flex h-full flex-col">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              aria-label="Close menu"
              className="flex h-11 w-11 items-center justify-center rounded-full"
            >
              <FiX className="h-6 w-6" aria-hidden="true" />
            </button>
          </div>
          <nav aria-label="Menu" className="my-auto">
            <ul>
              {LINKS.map((link) => (
                <li key={link.id} className="border-b border-border">
                  <a href={`#${link.id}`} className="type-sub block py-4 hover:text-accent">
                    {link.name}
                  </a>
                </li>
              ))}
              <li>
                <a href="/resume" className="type-sub block py-4 text-accent">
                  Résumé
                </a>
              </li>
            </ul>
          </nav>
          <p className="text-text-secondary">
            <a className="link" href={`mailto:${identity.email}`}>
              {identity.email}
            </a>
          </p>
        </div>
      </dialog>
    </header>
  );
}
