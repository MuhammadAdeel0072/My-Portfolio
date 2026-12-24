import type { ReactNode } from 'react';
import Heading from './Heading';
import Reveal from './Reveal';

type SectionProps = {
  id: string;
  heading: string;
  intro?: ReactNode;
  children: ReactNode;
};

/** Shared section shell: one measure, one rhythm, one heading size. */
export default function Section({ id, heading, intro, children }: SectionProps) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="relative py-20 sm:py-24 lg:py-28">
      <Reveal className="wrap">
        <header className="mb-10 max-w-2xl sm:mb-14">
          <Heading id={`${id}-heading`} className="type-title text-text">
            {heading}
          </Heading>
          {intro ? <p data-reveal className="type-lead mt-4 text-text-secondary">{intro}</p> : null}
        </header>
        {children}
      </Reveal>
    </section>
  );
}
