import Image from 'next/image';
import Heading from './Heading';
import Reveal from './Reveal';
import { aboutParagraphs, aboutStatement, identity } from '@/content/portfolio';

/** The avatar stands to the left on wide screens, so the copy keeps to the right half. */
export default function About() {
  return (
    <section id="about" aria-labelledby="about-heading" className="relative scroll-mt-0 py-24 lg:flex lg:min-h-[125svh] lg:items-start lg:pb-[25svh] lg:pt-[22svh]">
      <Reveal className="wrap">
        <div className="lg:ml-[52%]">
          <Heading id="about-heading" className="type-title text-text">
            {aboutStatement}
          </Heading>
          {aboutParagraphs.map((paragraph) => (
            <p data-reveal key={paragraph.slice(0, 24)} className="type-lead mt-5 max-w-[34rem] text-text-secondary">
              {paragraph}
            </p>
          ))}
          <div data-reveal className="mt-8 flex items-center gap-4 border-t border-border pt-6">
            <Image
              src="/Adeel.png"
              alt={`Portrait of ${identity.name}`}
              width={1254}
              height={1254}
              sizes="72px"
              className="h-[4.5rem] w-[4.5rem] rounded-2xl object-cover object-top"
            />
            <p className="leading-relaxed text-text-secondary">
              <span className="block font-semibold text-text">{identity.name}</span>
              {identity.availability}
            </p>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
