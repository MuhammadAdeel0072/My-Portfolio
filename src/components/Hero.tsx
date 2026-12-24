'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { identity } from '@/content/portfolio';
import MotionToggle from './MotionToggle';
import { INTRO_DONE, journey } from './three/journey';

gsap.registerPlugin(ScrollTrigger);

/** Copy on the left, the avatar on the right; on narrow screens he stands above it. */
export default function Hero() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const host = root.current;
    if (!host) return;
    const mm = gsap.matchMedia(host);
    let play: (() => void) | undefined;
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const tl = gsap.timeline({ paused: true });
      tl.from('[data-rise]', { y: 20, autoAlpha: 0, duration: 0.95, ease: 'power3.out', stagger: 0.085 });
      play = () => { tl.play(); };
      if (journey.started) play();
      else window.addEventListener(INTRO_DONE, play, { once: true });
      gsap.to('[data-drift]', { y: -48, autoAlpha: 0, ease: 'none', scrollTrigger: { trigger: host, start: '12% top', end: '62% top', scrub: true } });
      return () => {
        if (play) window.removeEventListener(INTRO_DONE, play);
      };
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} id="home" aria-label="Introduction" className="relative flex h-svh min-h-[38rem] flex-col justify-end overflow-hidden lg:justify-center">
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[62%] bg-[linear-gradient(to_top,var(--background)_58%,transparent)] lg:h-[26%] lg:bg-[linear-gradient(to_top,var(--background),transparent)]" />
      <div className="wrap relative pb-8 lg:pb-0 lg:pt-10">
        <div data-drift className="max-w-[33rem]">
          <h1 data-rise className="type-hero text-text">{identity.name}</h1>
          <p data-rise className="type-item mt-3 text-accent sm:text-xl lg:mt-4">{identity.role.replaceAll(' | ', ', ')}</p>
          <p data-rise className="type-lead mt-4 max-w-[29rem] text-text-secondary lg:mt-5">
            I build web platforms with React and Node.js, desktop software in Java, and mobile apps with Flutter.
          </p>
          <div data-rise className="mt-6 flex flex-wrap items-center gap-2.5 lg:mt-8">
            <a href="#projects" className="btn btn-solid max-[22rem]:px-3.5">See my projects</a>
            <a href="#contact" className="btn btn-line max-[22rem]:px-3.5">Contact me</a>
          </div>
          <div data-rise className="mt-2 text-sm lg:mt-5"><MotionToggle /></div>
        </div>
      </div>
    </section>
  );
}
