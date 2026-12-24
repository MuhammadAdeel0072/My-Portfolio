'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { FiArrowUpRight } from 'react-icons/fi';
import { aboutHighlights, disciplines, projects } from '@/content/portfolio';
import { SKILL_ICONS } from './skillIcons';

gsap.registerPlugin(ScrollTrigger);

/** Three chapters at the avatar's desk. Scrolling moves the camera and swaps the copy. */
export default function Build() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const host = root.current;
    if (!host) return;
    const read = (self: ScrollTrigger) => setActive(self.progress < 0.33 ? 0 : self.progress < 0.7 ? 1 : 2);
    const trigger = ScrollTrigger.create({ trigger: host, start: 'top top', end: 'bottom bottom', onUpdate: read, onRefresh: read });
    return () => trigger.kill();
  }, []);

  const goTo = (index: number) => {
    const host = root.current;
    if (!host) return;
    const top = host.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + (host.offsetHeight - window.innerHeight) * [0.08, 0.5, 0.94][index] });
  };

  return (
    <section ref={root} id="build" aria-labelledby="build-heading" className="relative h-[330svh]">
      <div className="sticky top-0 flex h-svh flex-col overflow-hidden">
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[64%] bg-[linear-gradient(to_top,var(--background)_78%,transparent)] lg:hidden" />
        <div className="wrap relative flex flex-1 flex-col justify-end pb-6 lg:justify-center lg:pb-0 lg:pt-10">
          <h2 id="build-heading" className="type-title text-text">What I build</h2>
          <div role="group" aria-label="Choose a chapter" className="mt-4 flex gap-5 border-b border-border lg:mt-7 lg:max-w-[27rem]">
            {disciplines.map((item, i) => (
              <button
                key={item.heading}
                type="button"
                aria-label={item.heading}
                aria-pressed={i === active}
                onClick={() => goTo(i)}
                className="relative -mb-px min-h-11 border-b-2 border-transparent font-medium text-text-secondary transition-colors duration-300 hover:text-text aria-pressed:border-accent aria-pressed:text-text"
              >
                {item.heading.split(' ')[0]}
              </button>
            ))}
          </div>
          <div className="mt-5 grid lg:mt-7 lg:max-w-[27rem]">
            {disciplines.map((item, i) => {
              const highlight = aboutHighlights.find((entry) => entry.title === item.highlight);
              const project = projects.find((entry) => entry.id === item.projectId);
              const current = i === active;
              return (
                <article
                  key={item.heading}
                  onFocus={() => { if (!current) goTo(i); }}
                  className={`col-start-1 row-start-1 self-start transition-[opacity,transform] duration-500 ease-out ${
                    current ? 'opacity-100 delay-100' : `pointer-events-none opacity-0 ${i < active ? '-translate-y-3' : 'translate-y-3'}`
                  }`}
                >
                  <h3 className="type-sub text-text">{item.heading}</h3>
                  <p className="mt-2.5 leading-relaxed text-text-secondary lg:text-[1.0625rem]">{highlight?.description}</p>
                  <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-2">
                    {item.skills.map((skill) => {
                      const Icon = SKILL_ICONS[skill];
                      return (
                        <li key={skill} className="flex items-center gap-1.5 text-[0.9375rem] font-medium text-text">
                          <Icon className="h-4 w-4 text-accent" aria-hidden="true" />
                          {skill}
                        </li>
                      );
                    })}
                  </ul>
                  <p className="mt-4 text-sm text-text-muted">{item.onScreen}</p>
                  {project ? (
                    <a
                      href={i === 2 ? '#projects' : project.github}
                      {...(i === 2 ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
                      className="link mt-1 inline-flex min-h-11 items-center gap-1.5 font-semibold"
                    >
                      {i === 2 ? 'See Hunar and FoodLink' : `${project.title} on GitHub`}
                      {i === 2 ? null : <FiArrowUpRight aria-hidden="true" />}
                    </a>
                  ) : null}
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
