'use client';

import Section from './Section';
import { motion } from 'framer-motion';
import type { Variants } from 'framer-motion';
import { FiSmartphone, FiGitBranch, FiArrowRight } from 'react-icons/fi';
import { stackLayers, flutterLayer, devopsTrack, projects } from '@/content/portfolio';
import { EASE, VIEWPORT } from '../lib/motion';

/** EASE from lib/motion.js, narrowed to the cubic-bezier tuple framer-motion types expect. */
const EASE_BEZIER = EASE as [number, number, number, number];
/** VIEWPORT from lib/motion.js, narrowed so `margin` satisfies framer-motion's MarginType. */
const VIEWPORT_ONCE = VIEWPORT as { once: true; margin: '-72px' };

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.65, ease: EASE_BEZIER } },
};

// Editorial headlines for each layer (presentation only — the layer names,
// roles and blurbs come from portfolio.ts).
const layerHeadlines: Record<string, string> = {
  mongodb: 'Documents, not rows.',
  express: 'The API between interface and data.',
  react: 'What people actually touch.',
  node: 'One language, end to end.',
};

// Tech name used in the project data for each layer, so the "Powers …"
// line is derived from the project list instead of duplicated.
const layerTech: Record<string, string> = {
  mongodb: 'MongoDB',
  express: 'Express',
  react: 'React',
  node: 'Node.js',
};

function powersFor(layerId: string): string {
  const tech = layerTech[layerId];
  if (!tech) return '';
  const names = projects.filter(p => p.tech.includes(tech)).map(p => p.title);
  return names.length > 0 ? `Powers ${names.join(' · ')}` : '';
}

export default function StackJourney() {
  return (
    <Section
      id="stack-journey"
      overline="The Stack, In Depth"
      heading={
        <>
          Four layers, <span className="text-gradient">one product.</span>
        </>
      }
      subtitle="A full-stack application is a stack of layers, each one resting on the one below. This is the MERN stack Muhammad builds with — from the data at the bottom to the interface at the top."
    >
      <div className="relative mx-auto max-w-4xl">
        {/* Rail */}
        <span
          aria-hidden="true"
          className="absolute bottom-2 left-[19px] top-2 hidden w-px bg-gradient-to-b from-accent/50 via-accent/15 to-transparent sm:block"
        />

        <ol className="space-y-6 sm:space-y-8">
          {stackLayers.map((layer, index) => (
            <motion.li
              key={layer.id}
              data-stack-layer={layer.id}
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="relative flex gap-5 sm:gap-8"
            >
              {/* Node */}
              <span aria-hidden="true" className="mt-7 hidden shrink-0 sm:block">
                <span className="flex h-10 w-10 items-center justify-center rounded-full border border-accent/40 bg-background font-mono text-xs font-bold text-accent">
                  {String(index + 1).padStart(2, '0')}
                </span>
              </span>

              <article className="glass-card group flex-1 rounded-2xl p-6 hover:border-accent/30 sm:p-8">
                <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.22em] text-accent">
                  Layer {String(index + 1).padStart(2, '0')} · {layer.role}
                </p>
                <div className="mb-3 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <h3 className="font-display text-2xl font-bold text-text sm:text-[1.7rem]">
                    {layer.label}
                  </h3>
                  <span className="font-display text-lg font-medium text-text-secondary">
                    {layerHeadlines[layer.id]}
                  </span>
                </div>
                <p className="mb-4 max-w-2xl leading-relaxed text-text-secondary">
                  {layer.blurb}
                </p>
                <p className="font-mono text-xs text-text-secondary">{powersFor(layer.id)}</p>
              </article>
            </motion.li>
          ))}
        </ol>
      </div>

      {/* ===== Companion tracks: what is being learned next ===== */}
      <div className="mx-auto mt-12 grid max-w-4xl gap-5 sm:mt-14 sm:gap-6 md:grid-cols-2">
        <motion.article
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_ONCE}
          className="glass-card rounded-2xl p-6 sm:p-7"
        >
          <div className="mb-4 flex items-center gap-3.5">
            <span className="glass flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-accent">
              <FiSmartphone className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h3 className="font-display text-lg font-bold text-text sm:text-xl">
                {flutterLayer.label}
              </h3>
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-accent-secondary">
                Expanding into
              </p>
            </div>
          </div>
          <p className="text-sm leading-relaxed text-text-secondary sm:text-base">
            {flutterLayer.blurb} Currently expanding into Android app development to deliver
            seamless cross-platform experiences — the next layer of the stack, still being
            learned.
          </p>
        </motion.article>

        <motion.article
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_ONCE}
          className="glass-card rounded-2xl border-accent-secondary/30 p-6 sm:p-7"
        >
          <div className="mb-4 flex items-center gap-3.5">
            <span className="glass flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-accent">
              <FiGitBranch className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h3 className="font-display text-lg font-bold text-text sm:text-xl">
                {devopsTrack.label}
              </h3>
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-accent-secondary">
                {devopsTrack.role}
              </p>
            </div>
          </div>
          <p className="mb-5 text-sm leading-relaxed text-text-secondary sm:text-base">
            Learning the pipeline that carries code from a laptop to production — and this
            portfolio itself ships through it.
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
        </motion.article>
      </div>
    </Section>
  );
}
