'use client';

import Section from './Section';
import { motion } from 'framer-motion';
import type { Variants } from 'framer-motion';
import type { ReactNode } from 'react';
import {
  SiCplusplus,
  SiJavascript,
  SiReact,
  SiNextdotjs,
  SiExpress,
  SiMongodb,
  SiMysql,
  SiTailwindcss,
  SiGit,
  SiGithub,
  SiFigma,
  SiFlutter,
  SiDart,
} from 'react-icons/si';
import { FaJava } from 'react-icons/fa';
import { FiMonitor, FiCode, FiLayout, FiTool, FiTrendingUp, FiGitBranch, FiArrowRight } from 'react-icons/fi';
import { skillCategories, learning, devopsTrack } from '@/content/portfolio';
import { EASE, VIEWPORT } from '../lib/motion';

/** EASE from lib/motion.js, narrowed to the cubic-bezier tuple framer-motion types expect. */
const EASE_BEZIER = EASE as [number, number, number, number];
/** VIEWPORT from lib/motion.js, narrowed so `margin` satisfies framer-motion's MarginType. */
const VIEWPORT_ONCE = VIEWPORT as { once: true; margin: '-72px' };

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 26 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.65, ease: EASE_BEZIER } },
};

const stagger: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1, delayChildren: 0.05 } },
};

// Skill → icon mapping preserved from the original project (same brand colors).
const skillIcons: Record<string, ReactNode> = {
  'C++': <SiCplusplus className="text-2xl text-[#00599C]" aria-hidden="true" />,
  Java: <FaJava className="text-2xl text-[#007396]" aria-hidden="true" />,
  JavaScript: <SiJavascript className="text-2xl text-[#F7DF1E]" aria-hidden="true" />,
  'React.js': <SiReact className="text-2xl text-[#61DAFB]" aria-hidden="true" />,
  'Next.js': <SiNextdotjs className="text-2xl text-text" aria-hidden="true" />,
  'Express.js': <SiExpress className="text-2xl text-text" aria-hidden="true" />,
  MongoDB: <SiMongodb className="text-2xl text-[#47A248]" aria-hidden="true" />,
  MySQL: <SiMysql className="text-2xl text-[#4479A1]" aria-hidden="true" />,
  'Tailwind CSS': <SiTailwindcss className="text-2xl text-[#06B6D4]" aria-hidden="true" />,
  'VS Code': <FiMonitor className="text-2xl text-[#007ACC]" aria-hidden="true" />,
  Git: <SiGit className="text-2xl text-[#F05032]" aria-hidden="true" />,
  GitHub: <SiGithub className="text-2xl text-text" aria-hidden="true" />,
  Figma: <SiFigma className="text-2xl text-[#F24E1E]" aria-hidden="true" />,
  HCI: <FiMonitor className="text-2xl text-accent" aria-hidden="true" />,
  Flutter: <SiFlutter className="text-2xl text-[#02569B]" aria-hidden="true" />,
  Dart: <SiDart className="text-2xl text-[#0175C2]" aria-hidden="true" />,
  DevOps: <FiGitBranch className="text-2xl text-accent" aria-hidden="true" />,
};

const categoryIcons: Record<string, ReactNode> = {
  'Programming Languages': <FiCode className="h-5 w-5" aria-hidden="true" />,
  'Web Development': <FiLayout className="h-5 w-5" aria-hidden="true" />,
  'Tools & Design': <FiTool className="h-5 w-5" aria-hidden="true" />,
  'Currently learning': <FiTrendingUp className="h-5 w-5" aria-hidden="true" />,
};

// Content comes from portfolio.ts — category titles and skill names verbatim.
export default function Skills() {
  return (
    <Section
      id="stack"
      overline="Technical Arsenal"
      heading={
        <>
          The stack, <span className="text-gradient">in depth.</span>
        </>
      }
      subtitle="The fourteen technologies behind the work on this page — plus what is being learned next. Flutter and Dart are expanding skills; DevOps is currently being learned, practised on this site's own pipeline."
    >
      <motion.div
        variants={stagger}
        initial="hidden"
        whileInView="visible"
        viewport={VIEWPORT_ONCE}
        className="grid grid-cols-1 gap-6 sm:gap-8 md:grid-cols-2 lg:grid-cols-3"
      >
        {skillCategories.map(category => (
          <motion.div
            key={category.title}
            variants={fadeUp}
            className="glass-card rounded-2xl p-6 sm:p-7"
          >
            {/* Category header */}
            <div className="mb-6 flex items-center gap-3.5 border-b border-border pb-4">
              <span className="glass flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-accent">
                {categoryIcons[category.title]}
              </span>
              <h3 className="font-display text-lg font-bold text-text sm:text-xl">
                {category.title}
              </h3>
            </div>

            {/* Skill tiles */}
            <ul aria-label={category.title} className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-3.5">
              {category.skills.map(skill => (
                <li
                  key={skill}
                  className="group relative flex cursor-default flex-col items-center gap-3 rounded-xl border border-border bg-background/50 p-4 transition-colors duration-300 hover:border-accent/40 hover:bg-background/80 sm:p-5"
                >
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-border bg-background-tertiary transition-transform duration-300 group-hover:scale-110 group-hover:border-accent/40">
                    {skillIcons[skill]}
                  </span>
                  <span className="text-center text-xs font-medium leading-tight text-text-secondary transition-colors duration-300 group-hover:text-text sm:text-sm">
                    {skill}
                  </span>
                </li>
              ))}
            </ul>
          </motion.div>
        ))}

        {/* ===== Currently learning — clearly labelled, never presented as expertise ===== */}
        <motion.div
          variants={fadeUp}
          className="glass-card rounded-2xl border-accent-secondary/30 p-6 sm:p-7 md:col-span-2 lg:col-span-1"
        >
          <div className="mb-6 flex items-center gap-3.5 border-b border-border pb-4">
            <span className="glass flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-accent">
              {categoryIcons['Currently learning']}
            </span>
            <div>
              <h3 className="font-display text-lg font-bold text-text sm:text-xl">
                Currently learning
              </h3>
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-accent-secondary">
                Expanding, not expert
              </p>
            </div>
          </div>

          <ul aria-label="Currently learning" className="grid grid-cols-3 gap-3 sm:gap-3.5">
            {learning.map(item => (
              <li
                key={item.name}
                className="group relative flex cursor-default flex-col items-center gap-3 rounded-xl border border-dashed border-border bg-background/50 p-4 transition-colors duration-300 hover:border-accent-secondary/50 hover:bg-background/80 sm:p-5"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-border bg-background-tertiary transition-transform duration-300 group-hover:scale-110">
                  {skillIcons[item.name]}
                </span>
                <span className="text-center text-xs font-medium leading-tight text-text-secondary transition-colors duration-300 group-hover:text-text sm:text-sm">
                  {item.name}
                </span>
              </li>
            ))}
          </ul>

          {/* DevOps pipeline — the evidence for "currently learning" */}
          <div className="mt-6 border-t border-border pt-5">
            <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.18em] text-text-secondary">
              DevOps pipeline — this site ships through it
            </p>
            <ol
              aria-label="Deployment pipeline: build, test, deploy"
              className="flex flex-wrap items-center gap-2"
            >
              {devopsTrack.steps.map((step, i) => (
                <li key={step} className="flex items-center gap-2">
                  <span className="rounded-lg border border-border bg-background-tertiary/60 px-3 py-1.5 font-mono text-xs font-bold text-text">
                    {step}
                  </span>
                  {i < devopsTrack.steps.length - 1 && (
                    <FiArrowRight className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                  )}
                </li>
              ))}
            </ol>
            <ul className="mt-3 space-y-1.5">
              {learning.map(item => (
                <li key={item.name} className="text-xs leading-relaxed text-text-secondary">
                  <span className="font-semibold text-text">{item.name}:</span> {item.note}
                </li>
              ))}
            </ul>
          </div>
        </motion.div>
      </motion.div>
    </Section>
  );
}
