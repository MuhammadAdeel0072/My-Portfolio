'use client';

import Section from './Section';
import { motion } from 'framer-motion';
import type { Variants } from 'framer-motion';
import { FiBookOpen } from 'react-icons/fi';
import { education } from '@/content/portfolio';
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
  visible: { opacity: 1, transition: { staggerChildren: 0.14, delayChildren: 0.1 } },
};

export default function Education() {
  // Content comes from portfolio.ts. No university degree exists in the repo,
  // and none is claimed here.

  return (
    <Section
      id="education"
      overline="Education"
      heading={
        <>
          Foundations, <span className="text-gradient">with the scores to show.</span>
        </>
      }
    >
      <div className="mx-auto max-w-4xl">
        <motion.ol
          variants={stagger}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_ONCE}
          className="grid grid-cols-1 gap-5 sm:gap-6 md:grid-cols-2"
        >
          {education.map(edu => (
            <motion.li
              key={edu.degree}
              variants={fadeUp}
              whileHover={{ y: -4, transition: { duration: 0.25, ease: EASE_BEZIER } }}
              className="group relative overflow-hidden rounded-2xl border border-border bg-background-secondary p-6 shadow-lift transition-colors duration-300 hover:border-accent/30 sm:p-7"
            >
              {/* Soft corner wash */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-accent/[0.06] blur-xl transition-opacity duration-500 group-hover:opacity-100 sm:opacity-60"
              />

              <div className="relative">
                <div className="mb-5 flex items-center justify-between">
                  <span className="glass flex h-11 w-11 items-center justify-center rounded-xl text-accent">
                    <FiBookOpen className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1 font-mono text-[11px] text-text-secondary">
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full bg-success"
                    />
                    {edu.year}
                  </span>
                </div>

                <h3 className="mb-1.5 font-display text-xl font-bold text-text sm:text-2xl">
                  {edu.degree}
                </h3>

                <p className="mb-6 text-sm font-medium text-text-secondary sm:text-base">
                  {edu.institution}
                </p>

                <div className="flex items-end justify-between border-t border-border pt-5">
                  <div>
                    <p className="mb-1 font-mono text-[10px] uppercase tracking-[0.18em] text-text-secondary">
                      Score
                    </p>
                    <p className="font-display text-2xl font-bold text-gradient sm:text-[1.7rem]">
                      {edu.score}
                    </p>
                  </div>
                  {/* Progress ring visual — maps to the score */}
                  <ScoreRing score={parseFloat(edu.score)} />
                </div>
              </div>
            </motion.li>
          ))}
        </motion.ol>
      </div>
    </Section>
  );
}

/** Compact radial gauge derived from the existing score value */
function ScoreRing({ score }: { score: number }) {
  const circumference = 2 * Math.PI * 26;
  const offset = circumference * (1 - score / 100);

  return (
    <div
      className="relative h-16 w-16 shrink-0"
      role="img"
      aria-label={`Score ${score} out of 100`}
    >
      <svg viewBox="0 0 64 64" className="h-full w-full -rotate-90">
        <circle
          cx="32"
          cy="32"
          r="26"
          fill="none"
          strokeWidth="5"
          className="stroke-border"
        />
        <motion.circle
          cx="32"
          cy="32"
          r="26"
          fill="none"
          strokeWidth="5"
          strokeLinecap="round"
          className="stroke-accent"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          whileInView={{ strokeDashoffset: offset }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 1.2, ease: EASE_BEZIER, delay: 0.3 }}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center font-mono text-[11px] font-bold text-text-secondary">
        {score}
      </span>
    </div>
  );
}
