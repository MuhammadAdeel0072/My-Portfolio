'use client';

import Section from './Section';
import { motion } from 'framer-motion';
import type { Variants } from 'framer-motion';
import type { ReactNode } from 'react';
import { FiAward, FiStar, FiGithub } from 'react-icons/fi';
import { achievements } from '@/content/portfolio';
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
  visible: { opacity: 1, transition: { staggerChildren: 0.12, delayChildren: 0.1 } },
};

type Achievement = {
  icon: ReactNode;
  iconClass: string;
  title: string;
  items: string[];
};

// Icons are presentation; the groups come from portfolio.ts.
const achievementIcons: Record<string, { icon: ReactNode; iconClass: string }> = {
  'Cisco Certificates': {
    icon: <FiAward className="h-6 w-6" aria-hidden="true" />,
    iconClass: 'text-accent-secondary',
  },
  Competitions: {
    icon: <FiStar className="h-6 w-6" aria-hidden="true" />,
    iconClass: 'text-accent',
  },
  'Open Source': {
    icon: <FiGithub className="h-6 w-6" aria-hidden="true" />,
    iconClass: 'text-text',
  },
};

export default function Achievements() {
  const decorated: Achievement[] = achievements.map(group => ({
    title: group.title,
    items: group.items,
    icon: achievementIcons[group.title]?.icon,
    iconClass: achievementIcons[group.title]?.iconClass ?? 'text-accent',
  }));

  return (
    <Section
      id="achievements"
      overline="Achievements"
      heading={
        <>
          Proof, <span className="text-gradient">not promises.</span>
        </>
      }
    >
      <motion.ul
        variants={stagger}
        initial="hidden"
        whileInView="visible"
        viewport={VIEWPORT_ONCE}
        aria-label="Achievements"
        className="grid grid-cols-1 gap-5 sm:gap-6 md:grid-cols-2 lg:grid-cols-3"
      >
        {decorated.map(achievement => (
          <motion.li
            key={achievement.title}
            variants={fadeUp}
            whileHover={{ y: -4, transition: { duration: 0.25, ease: EASE_BEZIER } }}
            className="glass-card group relative overflow-hidden rounded-2xl p-6 sm:p-7"
          >
            {/* Icon chip */}
            <div className="mb-5 flex items-center gap-4">
              <span
                className={`glass flex h-12 w-12 shrink-0 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-105 ${achievement.iconClass}`}
              >
                {achievement.icon}
              </span>
              <h3 className="font-display text-lg font-bold text-text sm:text-xl">
                {achievement.title}
              </h3>
            </div>

            {/* Items — left aligned for readability */}
            <ul className="space-y-2.5">
              {achievement.items.map((item, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm leading-relaxed text-text-secondary">
                  <span
                    aria-hidden="true"
                    className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-accent/70"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            {/* Hover accent line */}
            <span
              aria-hidden="true"
              className="absolute bottom-0 left-0 h-[2px] w-0 bg-gradient-to-r from-accent to-accent/40 transition-[width] duration-500 ease-out group-hover:w-full"
            />
          </motion.li>
        ))}
      </motion.ul>
    </Section>
  );
}
