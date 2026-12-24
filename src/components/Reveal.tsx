'use client';

import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Settles the `data-reveal` elements inside it into place, once, as they come into view.
 * Elements arriving together follow each other closely. Anything already on screen or above
 * it is left alone, so jumping to a section never shows an empty page.
 */
export default function Reveal({ className, children }: { className?: string; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = root.current;
    if (!host) return;
    const mm = gsap.matchMedia(host);
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const items = gsap.utils.toArray<HTMLElement>('[data-reveal]').filter((item) => item.getBoundingClientRect().top > window.innerHeight);
      if (items.length === 0) return;
      gsap.set(items, { y: 18, opacity: 0 });
      ScrollTrigger.batch(items, {
        start: 'top 92%',
        once: true,
        onEnter: (batch) => gsap.to(batch, { y: 0, opacity: 1, duration: 0.75, ease: 'power3.out', stagger: 0.07, overwrite: true, clearProps: 'transform,opacity' }),
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <div ref={root} className={className}>
      {children}
    </div>
  );
}
