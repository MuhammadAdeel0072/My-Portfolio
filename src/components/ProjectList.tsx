'use client';

import { useState } from 'react';
import { FiExternalLink, FiGithub, FiPlus } from 'react-icons/fi';
import type { Project } from '@/content/portfolio';

const FILTERS = ['All', 'Web', 'Mobile', 'Desktop', 'Algorithms'] as const;
type Filter = (typeof FILTERS)[number];

function groupOf(project: Project): Exclude<Filter, 'All'> {
  if (project.category.includes('Mobile')) return 'Mobile';
  if (project.category.includes('Desktop') || project.category.includes('Swing')) return 'Desktop';
  if (project.category.includes('Algorithms') || project.category.includes('DSA')) return 'Algorithms';
  return 'Web';
}

function ProjectRow({ project, open, onToggle }: { project: Project; open: boolean; onToggle: () => void }) {
  const panelId = `project-${project.id}`;
  return (
    <li className="border-b border-border">
      <h4>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={onToggle}
          className="group relative grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-5 gap-y-1 overflow-hidden px-4 py-4 text-left md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_7rem_auto]"
        >
          <span aria-hidden="true" className="row-fill absolute inset-0" />
          <span className="type-item relative col-start-1 row-start-1 text-text">{project.title}</span>
          <span className="relative col-start-1 text-[0.9375rem] text-text-secondary md:col-start-auto">{project.subtitle}</span>
          <span className={`relative col-start-1 text-sm md:col-start-auto ${project.status === 'Completed' ? 'text-text-muted' : 'text-accent-secondary'}`}>
            {project.status}
          </span>
          <FiPlus
            aria-hidden="true"
            className={`relative col-start-2 row-start-1 h-5 w-5 text-accent transition-transform duration-300 md:col-start-4 ${open ? 'rotate-45' : ''}`}
          />
        </button>
      </h4>
      <div
        id={panelId}
        className={`grid transition-[grid-template-rows,visibility] duration-300 ease-out ${open ? 'visible grid-rows-[1fr]' : 'invisible grid-rows-[0fr]'}`}
      >
        <div className="overflow-hidden">
          <div className="grid gap-8 px-4 pb-8 pt-4 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
            <div>
              <p className="max-w-xl leading-relaxed text-text-secondary">{project.description}</p>
              <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2">
                <a href={project.github} target="_blank" rel="noopener noreferrer" className="link inline-flex min-h-11 items-center gap-2 font-semibold">
                  <FiGithub aria-hidden="true" />
                  {project.title} on GitHub
                </a>
                {project.live ? (
                  <a href={project.live} target="_blank" rel="noopener noreferrer" className="link inline-flex min-h-11 items-center gap-2 font-semibold">
                    <FiExternalLink aria-hidden="true" />
                    Open {project.title}
                  </a>
                ) : null}
              </div>
            </div>
            <div>
              <ul className="list-disc space-y-1 pl-5 text-text-secondary marker:text-accent">
                {project.features.map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>
              <p className="mt-4 text-text">
                <span className="font-semibold">Built with</span> {project.tech.join(', ')}
              </p>
            </div>
          </div>
        </div>
      </div>
    </li>
  );
}

/** The rest of the work as an index: scan the rows, open the ones that matter. */
export default function ProjectList({ projects }: { projects: Project[] }) {
  const [filter, setFilter] = useState<Filter>('All');
  const [openId, setOpenId] = useState<number | null>(null);
  const [showAll, setShowAll] = useState(false);

  const matching = projects
    .filter((project) => filter === 'All' || groupOf(project) === filter)
    .sort((a, b) => Number(b.featured) - Number(a.featured));
  const collapsed = filter === 'All' && !showAll;
  const visible = collapsed ? matching.slice(0, 7) : matching;

  return (
    <div>
      <div role="group" aria-label="Filter projects" className="mb-6 flex flex-wrap gap-2">
        {FILTERS.map((name) => {
          const count = name === 'All' ? projects.length : projects.filter((project) => groupOf(project) === name).length;
          return count === 0 ? null : (
            <button
              key={name}
              type="button"
              aria-pressed={filter === name}
              onClick={() => {
                setFilter(name);
                setOpenId(null);
              }}
              className="chip text-[0.9375rem]"
            >
              {name} <span className="font-normal">{count}</span>
            </button>
          );
        })}
      </div>
      <p role="status" className="sr-only">
        Showing {visible.length} of {projects.length} projects
      </p>
      <ul className="border-t border-border">
        {visible.map((project) => (
          <ProjectRow
            key={project.id}
            project={project}
            open={openId === project.id}
            onToggle={() => setOpenId(openId === project.id ? null : project.id)}
          />
        ))}
      </ul>
      {collapsed && matching.length > visible.length ? (
        <button type="button" onClick={() => setShowAll(true)} className="btn btn-line mt-8">
          Show all {matching.length} projects
        </button>
      ) : null}
    </div>
  );
}
