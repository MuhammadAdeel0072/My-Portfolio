import Image from 'next/image';
import type { ReactNode } from 'react';
import Section from './Section';
import TimelineTrack from './TimelineTrack';
import { achievements, education, experience } from '@/content/portfolio';

function Entry({ when, title, place, children }: { when: string; title: string; place?: string; children?: ReactNode }) {
  return (
    <li data-stop className="relative grid gap-x-8 gap-y-1 pb-12 pl-9 last:pb-0 md:grid-cols-[8rem_minmax(0,1fr)] md:pl-12">
      <span
        aria-hidden="true"
        className="absolute left-0 top-1 h-[1.1rem] w-[1.1rem] rounded-full border-4 border-background bg-accent"
      />
      <p className="font-medium text-accent md:pt-0.5">{when}</p>
      <div>
        <h3 className="type-item sm:text-xl">{title}</h3>
        {place ? <p className="mt-0.5 text-text-secondary">{place}</p> : null}
        {children}
      </div>
    </li>
  );
}

export default function Experience() {
  const competitions = achievements.find((group) => group.title === 'Competitions');

  return (
    <Section id="experience" heading="Experience and education">
      <TimelineTrack>
        {experience.map((job) => (
          <Entry key={job.title} when={job.period} title={job.title} place={`${job.company}, ${job.duration.toLowerCase()}`}>
            <div className="mt-4 grid gap-8 lg:grid-cols-[minmax(0,1fr)_15rem] lg:gap-14">
              <div>
                <p className="max-w-2xl leading-relaxed text-text-secondary">{job.description}</p>
                <p className="mt-4 max-w-2xl">
                  <span className="font-semibold">Worked with</span>{' '}
                  <span className="text-text-secondary">{job.technologies.join(', ')}</span>
                </p>
              </div>
              <a
                href={job.certificateImage}
                target="_blank"
                rel="noopener noreferrer"
                className="group block max-w-[15rem] self-start"
              >
                <Image
                  src={job.certificateImage}
                  alt=""
                  width={544}
                  height={385}
                  sizes="272px"
                  className="h-auto w-full rounded-xl border border-border bg-white transition-transform duration-300 ease-out group-hover:-translate-y-0.5"
                />
                <span className="link mt-2.5 inline-block text-[0.9375rem] font-medium">View internship certificate</span>
              </a>
            </div>
          </Entry>
        ))}
        {education.map((item) => (
          <Entry key={item.degree} when={item.year} title={item.degree} place={item.institution}>
            <p className="mt-1.5">
              <span className="font-semibold">{item.score}</span> <span className="text-text-secondary">overall score</span>
            </p>
          </Entry>
        ))}
        {competitions?.items.map((item) => (
          <Entry key={item} when="Competition" title={item} />
        ))}
      </TimelineTrack>
    </Section>
  );
}
