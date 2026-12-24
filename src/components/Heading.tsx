'use client';

import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(ScrollTrigger, SplitText);

/** A heading whose lines settle into place one after the other the first time it is seen. */
export default function Heading({ as: Tag = 'h2', id, className, children }: { as?: 'h2' | 'h3'; id?: string; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const split = SplitText.create(element, {
        type: 'lines',
        autoSplit: true,
        onSplit: (self) =>
          gsap.from(self.lines, {
            y: 16,
            opacity: 0,
            duration: 0.8,
            ease: 'power3.out',
            stagger: 0.08,
            scrollTrigger: { trigger: element, start: 'top 88%', once: true },
          }),
      });
      return () => split.revert();
    });
    return () => mm.revert();
  }, []);

  return (
    <Tag ref={ref} id={id} className={className}>
      {children}
    </Tag>
  );
}
