'use client';

import { useState, useCallback } from 'react';
import Section from './Section';
import ProjectModal from './ProjectModal';
import { motion } from 'framer-motion';
import type { Variants } from 'framer-motion';
import { FiGithub, FiExternalLink, FiArrowUpRight } from 'react-icons/fi';
import { EASE, VIEWPORT } from '../lib/motion';
import type { Project } from '@/content/portfolio';
import { projects } from '@/content/portfolio';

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
  visible: { opacity: 1, transition: { staggerChildren: 0.07, delayChildren: 0.05 } },
};

// Procedural visuals — one deterministic gradient per project, derived from
// its id. No stock photos, no fake screenshots: gradients + oversized mono
// type + tech glyphs only.
const visualPalette = [
  'from-teal-500/30 via-cyan-600/10 to-background',
  'from-amber-500/25 via-orange-600/10 to-background',
  'from-rose-500/25 via-red-600/10 to-background',
  'from-sky-500/30 via-blue-600/10 to-background',
  'from-lime-500/25 via-emerald-600/10 to-background',
  'from-violet-500/30 via-purple-600/10 to-background',
  'from-cyan-500/25 via-teal-600/10 to-background',
  'from-orange-500/25 via-amber-600/10 to-background',
  'from-emerald-500/30 via-teal-600/10 to-background',
  'from-indigo-500/30 via-violet-600/10 to-background',
  'from-fuchsia-500/25 via-purple-600/10 to-background',
  'from-blue-500/30 via-sky-600/10 to-background',
  'from-yellow-500/25 via-amber-600/10 to-background',
  'from-green-500/25 via-lime-600/10 to-background',
  'from-slate-500/30 via-zinc-600/10 to-background',
];

export function projectVisualGradient(project: Project): string {
  return visualPalette[(project.id - 1) % visualPalette.length];
}

/** Oversized mono initials, e.g. "InternLink" → "IL". */
export function projectInitials(project: Project): string {
  const words = project.title.split(/\s+/).filter(Boolean);
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

/** Short mono glyphs for the tech list, e.g. "React" → "RE". */
function techGlyphs(tech: string[]): string {
  return tech
    .slice(0, 4)
    .map(t => t.replace(/[^A-Za-z+]/g, '').slice(0, 2).toUpperCase())
    .join(' · ');
}

function ProjectVisual({ project }: { project: Project }) {
  return (
    <>
      <span
        aria-hidden="true"
        className={`absolute inset-0 bg-gradient-to-br ${projectVisualGradient(project)} transition-transform duration-500 ease-out group-hover:scale-[1.03]`}
      />
      <span aria-hidden="true" className="absolute inset-0 bg-grid-faint opacity-70" />
      <span aria-hidden="true" className="absolute inset-0 bg-noise opacity-[0.05]" />
      {/* Oversized mono initials — kept clear of the badges above. */}
      <span
        aria-hidden="true"
        className="text-outline absolute -bottom-7 -right-1 select-none font-mono text-[7.5rem] font-bold leading-none"
      >
        {projectInitials(project)}
      </span>
      {/* Tech glyphs */}
      <span
        aria-hidden="true"
        className="absolute bottom-4 left-5 font-mono text-[11px] font-medium tracking-[0.18em] text-text-secondary"
      >
        {techGlyphs(project.tech)}
      </span>
    </>
  );
}

/** Status pill — "In progress" in gold, "Completed" in teal. */
function StatusPill({ status }: { status: Project['status'] }): React.JSX.Element {
  const inProgress = status === 'In progress';
  return (
    <span
      className={`rounded-full border px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.14em] backdrop-blur-sm ${
        inProgress
          ? 'border-accent-secondary/40 bg-black/30 text-accent-secondary'
          : 'border-white/15 bg-black/30 text-white'
      }`}
    >
      {status}
    </span>
  );
}

type ProjectCardProps = {
  project: Project;
  onOpen: (project: Project) => void;
};

function ProjectCard({ project, onOpen }: ProjectCardProps) {
  // Whole-card click mirrors the original behavior; real buttons below keep
  // keyboard/AT users first-class. Guard avoids double-firing on inner controls.
  const handleCardClick = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('button, a')) return;
    onOpen(project);
  };

  return (
    <motion.article
      variants={fadeUp}
      onClick={handleCardClick}
      className="glass-card group relative flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl hover:border-accent/30 hover:shadow-lift"
    >
      {/* ===== Procedural visual — a real button so the card is keyboard operable ===== */}
      <button
        type="button"
        onClick={() => onOpen(project)}
        aria-label={`View project details: ${project.title}`}
        className="relative block h-48 w-full cursor-pointer overflow-hidden text-left focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-accent sm:h-52"
      >
        <ProjectVisual project={project} />

        {/* Readability gradient */}
        <span
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-background via-background/35 to-transparent"
        />

        {/* Category badge (top-left) and status pill (top-right) — the
            title lives in the card body below, never inside the visual,
            so no pill can ever clip it. */}
        <span className="absolute left-4 top-4 rounded-full border border-white/15 bg-black/30 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-white backdrop-blur-sm">
          {project.category}
        </span>
        <span className="absolute right-4 top-4">
          <StatusPill status={project.status} />
        </span>

        {/* Hover affordance — desktop only (touch devices have the Details button below) */}
        <span className="absolute inset-0 hidden items-center justify-center bg-black/30 opacity-0 backdrop-blur-[2px] transition-opacity duration-300 group-hover:opacity-100 md:flex">
          <span className="flex h-12 w-12 translate-y-2 items-center justify-center rounded-full bg-accent text-white shadow-lg shadow-accent/30 transition-transform duration-300 group-hover:translate-y-0">
            <FiArrowUpRight className="h-5 w-5" aria-hidden="true" />
          </span>
        </span>
      </button>

      {/* ===== Body ===== */}
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="mb-1 flex items-start justify-between gap-3">
          <h3 className="font-display text-lg font-bold leading-snug text-text transition-colors duration-300 group-hover:text-accent sm:text-xl">
            {project.title}
          </h3>
          {project.featured && (
            <span className="mt-1 shrink-0 rounded-full bg-accent/15 px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-accent">
              Featured
            </span>
          )}
        </div>
        <p className="mb-3 text-xs font-semibold tracking-wide text-accent sm:text-sm">
          {project.subtitle}
        </p>

        <p className="mb-4 line-clamp-2 text-sm leading-relaxed text-text-secondary">
          {project.description}
        </p>

        {/* Tech chips — first four, remainder counted */}
        <ul aria-label="Technologies used" className="mb-4 flex flex-wrap gap-2">
          {project.tech.slice(0, 4).map(tech => (
            <li
              key={tech}
              className="rounded-md border border-border bg-background-tertiary/60 px-2 py-1 font-mono text-[11px] font-medium text-text-secondary"
            >
              {tech}
            </li>
          ))}
          {project.tech.length > 4 && (
            <li className="px-1 py-1 font-mono text-[11px] font-medium text-text-secondary">
              +{project.tech.length - 4}
            </li>
          )}
        </ul>

        {/* Actions — always visible, touch friendly */}
        <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border pt-4">
          <a
            href={project.github}
            onClick={e => e.stopPropagation()}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${project.title} source code on GitHub (opens in a new tab)`}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-text-secondary transition-colors duration-300 hover:text-accent"
          >
            <FiGithub className="h-4 w-4" aria-hidden="true" />
            Source
          </a>

          {project.live ? (
            <a
              href={project.live}
              onClick={e => e.stopPropagation()}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${project.title} live demo (opens in a new tab)`}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-text-secondary transition-colors duration-300 hover:text-accent"
            >
              <FiExternalLink className="h-4 w-4" aria-hidden="true" />
              Live
            </a>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-sm text-text-secondary">
              Live demo not available
            </span>
          )}

          <button
            type="button"
            onClick={() => onOpen(project)}
            className="ml-auto inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-semibold text-text-secondary transition-colors duration-300 hover:border-accent/50 hover:text-accent"
          >
            Details
            <FiArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </motion.article>
  );
}

/** Filter groups — derived from each project's category, never a second taxonomy. */
type ProjectFilter = 'All' | 'Featured' | 'Web' | 'Mobile' | 'Desktop' | 'Algorithms';

const FILTERS: ProjectFilter[] = ['All', 'Featured', 'Web', 'Mobile', 'Desktop', 'Algorithms'];

function filterGroup(project: Project): Exclude<ProjectFilter, 'All' | 'Featured'> {
  if (project.category.includes('Mobile')) return 'Mobile';
  if (project.category.includes('Desktop')) return 'Desktop';
  if (project.category.includes('Algorithms') || project.category.includes('Data Structures'))
    return 'Algorithms';
  return 'Web';
}

export default function Projects() {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [activeFilter, setActiveFilter] = useState<ProjectFilter>('All');

  const openProject = useCallback((project: Project) => {
    setSelectedProject(project);
  }, []);

  const closeProject = useCallback(() => {
    setSelectedProject(null);
  }, []);

  // Featured projects first; the filter then narrows the list.
  const visibleProjects = projects
    .filter((project) => {
      if (activeFilter === 'All') return true;
      if (activeFilter === 'Featured') return project.featured;
      return filterGroup(project) === activeFilter;
    })
    .sort((a, b) => Number(b.featured) - Number(a.featured));

  const countFor = (filter: ProjectFilter): number =>
    filter === 'All'
      ? projects.length
      : filter === 'Featured'
        ? projects.filter((p) => p.featured).length
        : projects.filter((p) => filterGroup(p) === filter).length;

  return (
    <Section
      id="projects"
      overline="Selected Projects"
      heading={
        <>
          Work that <span className="text-gradient">ships.</span>
        </>
      }
      subtitle="Fifteen projects, from full-stack MERN platforms to desktop systems and algorithms — each one built, not mocked up. Featured work first; filter the full list below. The visuals are abstract by design: no stock photos, no fake screenshots."
    >
      {/* ===== Filters ===== */}
      <div
        role="group"
        aria-label="Filter projects"
        className="mb-8 flex flex-wrap justify-center gap-2.5 sm:mb-10 sm:gap-3"
      >
        {FILTERS.map((filter) => {
          const isActive = activeFilter === filter;
          return (
            <button
              key={filter}
              type="button"
              onClick={() => setActiveFilter(filter)}
              aria-pressed={isActive}
              className={`relative rounded-full px-5 py-2.5 text-sm font-medium transition-colors duration-300 ${
                isActive
                  ? 'text-white'
                  : 'glass border border-border text-text-secondary hover:border-accent/40 hover:text-accent'
              }`}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute inset-0 rounded-full bg-accent shadow-lg shadow-accent/25"
                />
              )}
              <span className="relative z-10">
                {filter} <span className="opacity-70">({countFor(filter)})</span>
              </span>
            </button>
          );
        })}
      </div>

      <p aria-live="polite" className="mb-6 text-center font-mono text-xs tracking-[0.18em] text-text-secondary">
        Showing {visibleProjects.length} of {projects.length} projects
      </p>

      <motion.div
        variants={stagger}
        initial="hidden"
        whileInView="visible"
        viewport={VIEWPORT_ONCE}
        className="grid grid-cols-1 gap-6 sm:gap-8 md:grid-cols-2 lg:grid-cols-3"
      >
        {visibleProjects.map((project) => (
          <ProjectCard key={project.id} project={project} onOpen={openProject} />
        ))}
      </motion.div>

      {/* Detail modal */}
      <ProjectModal project={selectedProject} onClose={closeProject} />
    </Section>
  );
}
