'use client';

import Section from './Section';
import { motion } from 'framer-motion';
import type { Variants } from 'framer-motion';
import type { ReactNode } from 'react';
import { FiCode, FiTerminal, FiTrendingUp } from 'react-icons/fi';
import { aboutStatement, aboutParagraphs, aboutHighlights } from '@/content/portfolio';
import { EASE, VIEWPORT } from '../lib/motion';

/** EASE from lib/motion.js, narrowed to the cubic-bezier tuple framer-motion types expect. */
const EASE_BEZIER = EASE as [number, number, number, number];
/** VIEWPORT from lib/motion.js, narrowed so `margin` satisfies framer-motion's MarginType. */
const VIEWPORT_ONCE = VIEWPORT as { once: true; margin: '-72px' };

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 22 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.65, ease: EASE_BEZIER } },
};

const stagger: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.12, delayChildren: 0.05 } },
};

// Icons are presentation; the highlight content comes from portfolio.ts.
const highlightIcons: Record<string, ReactNode> = {
  'MERN Stack': <FiCode className="h-5 w-5" aria-hidden="true" />,
  'Java Desktop': <FiTerminal className="h-5 w-5" aria-hidden="true" />,
  'Continuous Learning': <FiTrendingUp className="h-5 w-5" aria-hidden="true" />,
};

export default function About() {
  return (
    <Section id="about" overline="About" heading={aboutStatement}>
      <div className="grid gap-12 lg:grid-cols-[1.15fr_1fr] lg:gap-16 xl:gap-20">
        {/* ===== Left: statement ===== */}
        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_ONCE}
        >
          <motion.div variants={fadeUp} className="space-y-5 sm:space-y-6">
            {aboutParagraphs.map(paragraph => (
              <p
                key={paragraph.slice(0, 24)}
                className="text-base leading-relaxed text-text-secondary sm:text-lg"
              >
                {paragraph}
              </p>
            ))}
          </motion.div>
        </motion.div>

        {/* ===== Right: capability cards ===== */}
        <motion.ul
          variants={stagger}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_ONCE}
          aria-label="Focus areas"
          className="flex flex-col gap-4"
        >
          {aboutHighlights.map(item => (
            <motion.li
              key={item.number}
              variants={fadeUp}
              whileHover={{ y: -4, transition: { duration: 0.25, ease: EASE_BEZIER } }}
              className="glass-card group relative overflow-hidden rounded-2xl p-5 sm:p-6"
            >
              {/* Ghost numeral */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -right-1 -top-3 select-none font-display text-6xl font-bold text-text/[0.045] transition-colors duration-500 group-hover:text-accent/10 sm:text-7xl"
              >
                {item.number}
              </span>

              <div className="relative flex items-start gap-4">
                <span
                  aria-hidden="true"
                  className="glass flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-accent transition-transform duration-300 group-hover:scale-105"
                >
                  {highlightIcons[item.title]}
                </span>
                <div className="min-w-0">
                  <h3 className="mb-1.5 font-display text-lg font-bold text-text transition-colors duration-300 group-hover:text-accent">
                    {item.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-text-secondary">{item.description}</p>
                </div>
              </div>

              {/* Hover accent line */}
              <span
                aria-hidden="true"
                className="absolute bottom-0 left-0 h-[2px] w-0 bg-gradient-to-r from-accent to-accent/40 transition-[width] duration-500 ease-out group-hover:w-full"
              />
            </motion.li>
          ))}
        </motion.ul>
      </div>
    </Section>
  );
}
