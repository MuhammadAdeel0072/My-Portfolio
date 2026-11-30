'use client';

import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { EASE, VIEWPORT } from '../lib/motion';

/** EASE from lib/motion.js, narrowed to the cubic-bezier tuple framer-motion types expect. */
const EASE_BEZIER = EASE as [number, number, number, number];
/** VIEWPORT from lib/motion.js, narrowed so `margin` satisfies framer-motion's MarginType. */
const VIEWPORT_ONCE = VIEWPORT as { once: true; margin: '-72px' };

type SectionProps = {
  id: string;
  /** Small mono overline label, e.g. "Projects". */
  overline: string;
  /** The section's real heading — always rendered as an h2. */
  heading: ReactNode;
  subtitle?: string;
  children: ReactNode;
  className?: string;
};

/**
 * Shared section shell — one rhythm, one heading treatment, anchor offsets
 * and once-only reveal across the portfolio. Every section gets a real h2
 * (the old overline-only <p> pattern is gone) plus a mono overline.
 *
 * Rhythm: a single token — py-16 / sm:py-20 / lg:py-24 — replaces the
 * ad-hoc 200–300px gaps between sections. scroll-mt-28 (7rem) clears the
 * floating nav (top-4 + ~56px tall) plus 24px, so headings never slide
 * under it on anchor navigation.
 */
export default function Section({
  id,
  overline,
  heading,
  subtitle,
  children,
  className = '',
}: SectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className={`relative scroll-mt-28 py-16 sm:py-20 lg:py-24 ${className}`}
    >
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <motion.header
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT_ONCE}
          transition={{ duration: 0.6, ease: EASE_BEZIER }}
          className="mb-10 sm:mb-12"
        >
          <p className="flex items-center gap-3 font-mono text-xs font-medium uppercase tracking-[0.22em] text-accent sm:text-sm">
            <span className="h-px w-8 bg-accent/60" aria-hidden="true" />
            {overline}
          </p>
          <h2
            id={`${id}-heading`}
            className="mt-4 max-w-3xl font-display text-3xl font-bold leading-[1.12] tracking-tight text-text sm:text-4xl md:text-[2.75rem]"
          >
            {heading}
          </h2>
          {subtitle ? (
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-text-secondary sm:text-lg">
              {subtitle}
            </p>
          ) : null}
        </motion.header>
        {children}
      </div>
    </section>
  );
}
