'use client';

import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/** The timeline's rail. It fills as the reader moves down it. */
export default function TimelineTrack({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = root.current;
    if (!host) return;
    const mm = gsap.matchMedia(host);
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(
        '[data-fill]',
        { scaleY: 0 },
        { scaleY: 1, ease: 'none', scrollTrigger: { trigger: host, start: 'top 65%', end: 'bottom 65%', scrub: 0.8 } },
      );
      gsap.utils.toArray<HTMLElement>('[data-stop]').forEach((stop) => {
        gsap.from(stop, {
          y: 18,
          opacity: 0,
          duration: 0.75,
          ease: 'power3.out',
          scrollTrigger: { trigger: stop, start: 'top 90%', once: true },
        });
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <div ref={root} className="relative">
      <div aria-hidden="true" className="absolute bottom-0 left-[0.5rem] top-3 w-px bg-border-strong">
        <div data-fill className="h-full w-full origin-top bg-accent" />
      </div>
      <ol className="relative">{children}</ol>
    </div>
  );
}
