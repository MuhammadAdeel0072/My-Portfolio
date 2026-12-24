'use client';

import { useState } from 'react';
import Section from './Section';
import { SKILL_ICONS } from './skillIcons';
import { experience, learning, projectsUsing, skillCategories, usedInInternship } from '@/content/portfolio';

const EVERY_SKILL = skillCategories.flatMap((category) => category.skills);

/** Skills that appear in at least one of the same projects as `skill`. */
function connectedTo(skill: string): Set<string> {
  const ids = new Set(projectsUsing(skill).map((project) => project.id));
  return new Set(EVERY_SKILL.filter((other) => other !== skill && projectsUsing(other).some((project) => ids.has(project.id))));
}

/** Where a skill has been used. Beside the list on wide screens, under the chosen row on small ones. */
function Evidence({ skill, className = '' }: { skill: string; className?: string }) {
  const usedIn = projectsUsing(skill);
  const internship = usedInInternship(skill) ? experience[0] : null;
  const Icon = SKILL_ICONS[skill];
  return (
    <div aria-live="polite" className={`panel p-6 ${className}`}>
      <h3 className="type-item flex items-center gap-2.5">
        <Icon className="h-5 w-5 text-accent" aria-hidden="true" />
        {skill}
      </h3>
      {usedIn.length > 0 ? (
        <>
          <p className="mt-4 text-sm text-text-muted">Used in</p>
          <ul className="mt-1 divide-y divide-border">
            {usedIn.map((project) => (
              <li key={project.id}>
                <a href={project.github} target="_blank" rel="noopener noreferrer" className="group block py-2.5">
                  <span className="font-semibold text-text group-hover:text-accent group-hover:underline">{project.title}</span>
                  <span className="block text-sm text-text-muted">{project.subtitle}</span>
                </a>
              </li>
            ))}
          </ul>
        </>
      ) : null}
      {internship ? <p className="mt-4 border-t border-border pt-4 text-text-secondary">Also part of my internship at {internship.company}</p> : null}
      {usedIn.length === 0 && !internship ? (
        <p className="mt-4 text-text-secondary">Part of how I work, rather than of one project on this page.</p>
      ) : null}
    </div>
  );
}

/** The stack by area. Choosing a skill lists the work behind it and lights the ones used alongside it. */
export default function Skills() {
  const [selected, setSelected] = useState('React.js');
  const connected = connectedTo(selected);

  return (
    <Section id="stack" heading="What I build with" intro="Choose a technology to see where I have used it. The highlighted ones were used in the same projects.">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_21rem] lg:gap-14">
        <div data-reveal className="border-b border-border">
          {skillCategories.map((category) => (
            <div key={category.title} className="grid gap-x-8 gap-y-3 border-t border-border py-5 md:grid-cols-[10rem_minmax(0,1fr)]">
              <h3 className="font-medium text-text-secondary md:pt-2.5">{category.title}</h3>
              <ul className="flex flex-wrap gap-2">
                {category.skills.map((skill) => {
                  const isSelected = skill === selected;
                  const isLit = connected.has(skill);
                  const Icon = SKILL_ICONS[skill];
                  return (
                    <li key={skill}>
                      <button
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => setSelected(skill)}
                        className={`chip ${!isSelected && isLit ? 'border-accent/60 text-text' : ''}`}
                      >
                        <Icon className={`h-[1.1rem] w-[1.1rem] ${isSelected ? '' : isLit ? 'text-accent' : 'text-text-muted'}`} aria-hidden="true" />
                        {skill}
                      </button>
                    </li>
                  );
                })}
              </ul>
              {category.skills.includes(selected) ? <Evidence skill={selected} className="mt-4 md:col-span-2 lg:hidden" /> : null}
            </div>
          ))}
          <div className="grid gap-x-8 gap-y-3 border-t border-border py-5 md:grid-cols-[10rem_minmax(0,1fr)]">
            <h3 className="font-medium text-text-secondary">Learning now</h3>
            <p className="font-semibold text-accent-secondary">{learning.map((item) => item.name).join(', ')}</p>
          </div>
        </div>
        <div data-reveal className="hidden lg:block">
          <Evidence skill={selected} className="sticky top-24" />
        </div>
      </div>
    </Section>
  );
}
