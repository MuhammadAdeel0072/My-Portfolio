'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { LENS } from './Shades';
import { INTRO_DONE, STAGE_PROGRESS, journey } from './three/journey';

/** Longest the page waits for the 3D scene before opening without it. */
const PATIENCE = 5500;

/**
 * Loading screen. The lenses fill as the scene loads, then it clears to the hero.
 * It always opens: on success, on failure, or on timeout.
 */
export default function Intro() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = root.current;
    if (!host) return;
    host.dataset.live = '';
    const html = document.documentElement;
    const finish = () => {
      if (journey.started) return;
      journey.started = true;
      html.style.removeProperty('overflow');
      window.dispatchEvent(new Event(INTRO_DONE));
    };
    // Deep links, and coming back from another route, skip the sequence.
    if (html.classList.contains('skip-intro') || journey.started) {
      host.dataset.done = '';
      journey.started = false;
      finish();
      return;
    }

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    html.style.overflow = 'hidden';
    const q = gsap.utils.selector(host);
    const count = q('[data-count]')[0];
    const state = { shown: 0 };
    let goal = 0.08, leaving = false;
    let climb: gsap.core.Tween | undefined, exit: gsap.core.Timeline | undefined;

    const paint = () => {
      gsap.set(q('[data-level]'), { attr: { y: 44 - state.shown * 44 } });
      count.textContent = `${Math.round(state.shown * 100)}%`;
      if (state.shown >= 0.999) leave();
    };
    const climbTo = (value: number) => {
      goal = Math.max(goal, value);
      climb?.kill();
      climb = gsap.to(state, { shown: goal, duration: reduced ? 0.01 : 0.25 + (goal - state.shown) * 0.9, ease: 'power1.inOut', onUpdate: paint, onComplete: paint });
    };

    function leave() {
      if (leaving) return;
      leaving = true;
      clearTimeout(timer);
      if (reduced) {
        finish();
        host!.dataset.done = '';
        return;
      }
      exit = gsap.timeline({ onComplete: () => { host!.dataset.done = ''; } });
      exit
        .to(q('[data-mark]'), { y: -10, autoAlpha: 0, duration: 0.4, ease: 'power2.in' }, 0.1)
        .add(finish, '-=0.1')
        .to(host, { autoAlpha: 0, duration: 0.6, ease: 'power2.out' });
    }

    const onProgress = (e: Event) => climbTo((e as CustomEvent<number>).detail);
    window.addEventListener(STAGE_PROGRESS, onProgress);
    const timer = setTimeout(() => climbTo(1), PATIENCE);
    // Animations slow down with the frame rate; this does not.
    const deadline = setTimeout(() => {
      finish();
      host.dataset.done = '';
    }, PATIENCE + 2500);
    climbTo(0.1);

    return () => {
      clearTimeout(timer);
      clearTimeout(deadline);
      window.removeEventListener(STAGE_PROGRESS, onProgress);
      climb?.kill();
      exit?.kill();
      html.style.removeProperty('overflow');
    };
  }, []);

  return (
    <div ref={root} className="intro" role="status" aria-label="Loading">
      <div className="flex w-full flex-col items-center px-6" data-mark>
        <svg viewBox="0 0 132 44" className="w-44 overflow-visible" aria-hidden="true">
          <defs>
            <clipPath id="intro-left"><path d={LENS} /></clipPath>
            <clipPath id="intro-right"><path d={LENS} transform="matrix(-1 0 0 1 132 0)" /></clipPath>
          </defs>
          <g clipPath="url(#intro-left)"><rect data-level x="0" y="44" width="62" height="60" fill="var(--lens)" /></g>
          <g clipPath="url(#intro-right)"><rect data-level x="66" y="44" width="66" height="60" fill="var(--lens)" /></g>
          <g fill="none" stroke="var(--lens)" strokeWidth="0.9">
            <path d={LENS} />
            <path d={LENS} transform="matrix(-1 0 0 1 132 0)" />
          </g>
          <path d="M44 1.5H88V3.5H44ZM54 11Q66 6 78 11V13Q66 8.5 54 13Z" fill="var(--lens)" />
        </svg>
        <div className="mt-6 flex w-44 items-baseline justify-between gap-4 whitespace-nowrap text-sm font-medium text-text-secondary">
          <span className="block">Muhammad Adeel</span>
          <span data-count aria-hidden="true" className="block tabular-nums">0%</span>
        </div>
      </div>
    </div>
  );
}
