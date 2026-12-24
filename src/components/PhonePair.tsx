'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

type Screen = { src: string; alt: string };

function Phone({ screen }: { screen: Screen }) {
  return (
    <div className="rounded-[clamp(1.4rem,2.2vw,2rem)] bg-[#0b1114] p-[clamp(5px,0.45vw,7px)] shadow-[0_30px_50px_-22px_rgb(0_0_0/0.6),inset_0_0_0_1px_rgb(255_255_255/0.18)]">
      <div className="relative aspect-[390/844] overflow-hidden rounded-[clamp(1.1rem,1.85vw,1.65rem)] bg-white">
        <Image src={screen.src} alt={screen.alt} fill sizes="(min-width: 640px) 230px, 42vw" className="object-cover object-top" />
      </div>
    </div>
  );
}

/** Two phones in real perspective. They settle on scroll and lean slightly towards the pointer. */
export default function PhonePair({ screens, flip = false }: { screens: Screen[]; flip?: boolean }) {
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = stage.current;
    if (!host) return;
    const turn = flip ? -1 : 1;
    const mm = gsap.matchMedia(host);
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap
        .timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: host, start: 'top bottom', end: 'bottom 60%', scrub: 1 } })
        .fromTo('[data-phone="front"]', { rotationY: 18 * turn, y: 48 }, { rotationY: 9 * turn, y: 0 }, 0)
        .fromTo('[data-phone="back"]', { rotationY: 18 * turn, y: 96 }, { rotationY: 9 * turn, y: 0 }, 0);
    });
    mm.add('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
      const tilt = host.querySelector('[data-tilt]');
      const x = gsap.quickTo(tilt, 'rotationY', { duration: 0.8, ease: 'power3' });
      const y = gsap.quickTo(tilt, 'rotationX', { duration: 0.8, ease: 'power3' });
      const area = host.closest('article') ?? host;
      const move = (e: Event) => {
        const { clientX, clientY } = e as PointerEvent;
        const box = host.getBoundingClientRect();
        x(gsap.utils.clamp(-1, 1, (clientX - box.left) / box.width - 0.5) * 5);
        y(gsap.utils.clamp(-1, 1, (clientY - box.top) / box.height - 0.5) * -3);
      };
      const reset = () => { x(0); y(0); };
      area.addEventListener('pointermove', move);
      area.addEventListener('pointerleave', reset);
      return () => {
        area.removeEventListener('pointermove', move);
        area.removeEventListener('pointerleave', reset);
      };
    });
    return () => mm.revert();
  }, [flip]);

  const [front, back] = screens;
  const pose = flip ? '[transform:rotateY(-9deg)]' : '[transform:rotateY(9deg)]';

  return (
    <div ref={stage} className="mx-auto w-full max-w-[29rem] [perspective:1500px]">
      <div data-tilt className={`flex items-start justify-center gap-[5%] [transform-style:preserve-3d] ${flip ? 'flex-row-reverse' : ''}`}>
        <div data-phone="front" className={`w-[47%] ${pose}`}>
          <Phone screen={front} />
        </div>
        <div data-phone="back" className={`mt-[13%] w-[47%] ${pose}`}>
          <Phone screen={back} />
        </div>
      </div>
    </div>
  );
}
