'use client';

import { Component, useEffect, useRef, useState } from 'react';
import type { ComponentType, ReactNode } from 'react';
import type { AvatarAssets } from './avatar';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useTheme } from '../../context/ThemeContext';
import { useMotionPaused } from '../MotionToggle';
import { INTRO_DONE, journey, reportProgress } from './journey';
import type { SceneProps } from './Scene';

gsap.registerPlugin(ScrollTrigger);

class SceneBoundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function hasWebGL(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return Boolean(gl);
  } catch {
    return false;
  }
}

/** Downloads the model with real progress, then parses it. */
async function loadAvatar(signal: AbortSignal): Promise<AvatarAssets> {
  const [response, hairFile, face, { unpackHair }, { GLTFLoader }, { MeshoptDecoder }] = await Promise.all([
    fetch('/models/avatar.glb', { signal }),
    fetch('/models/hair.bin', { signal }),
    import('three').then(({ TextureLoader }) => new TextureLoader().loadAsync('/models/face.webp')),
    import('./hair'),
    import('three/addons/loaders/GLTFLoader.js'),
    import('three/addons/libs/meshopt_decoder.module.js'),
  ]);
  if (!response.ok || !hairFile.ok || !response.body) throw new Error(`Avatar request failed: ${response.status}`);
  const total = Number(response.headers.get('content-length')) || 560_000;
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let received = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    received += value.length;
    reportProgress(0.15 + 0.55 * Math.min(1, received / total));
  }
  const data = new Uint8Array(received);
  let offset = 0;
  for (const chunk of chunks) {
    data.set(chunk, offset);
    offset += chunk.length;
  }
  const [gltf, hair] = await Promise.all([
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(data.buffer, ''),
    hairFile.arrayBuffer().then(unpackHair),
  ]);
  return { gltf, hair, face };
}

/**
 * The stage behind the hero, about and desk chapters. three.js loads separately from
 * the page, rendering stops when the stage is out of view or the tab is hidden, and a
 * still picture stands in if WebGL is missing or the scene fails.
 */
export default function JourneyStage({ phoneScreen }: { phoneScreen: string }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [scene, setScene] = useState<{ Scene: ComponentType<SceneProps>; assets: AvatarAssets } | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [open, setOpen] = useState(false);
  const [visible, setVisible] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const paused = useMotionPaused();
  const { isDark } = useTheme();

  useEffect(() => {
    journey.light = !isDark;
  }, [isDark]);

  useEffect(() => {
    const abort = new AbortController();
    const giveUp = () => {
      if (abort.signal.aborted) return;
      setFailed(true);
      reportProgress(1);
    };
    const start = async () => {
      if (!hasWebGL()) return giveUp();
      try {
        const [assets, mod] = await Promise.all([loadAvatar(abort.signal), import('./Scene')]);
        if (abort.signal.aborted) return;
        reportProgress(0.85);
        setScene({ Scene: mod.default, assets });
      } catch {
        giveUp();
      }
    };
    start();
    const onOpen = () => setOpen(true);
    if (journey.started) onOpen();
    window.addEventListener(INTRO_DONE, onOpen);
    return () => {
      abort.abort();
      window.removeEventListener(INTRO_DONE, onOpen);
    };
  }, []);

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(query.matches);
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  /* Opening a project or changing a filter moves everything below it: measure again. */
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    let height = document.body.offsetHeight;
    const observer = new ResizeObserver(() => {
      if (document.body.offsetHeight === height) return;
      height = document.body.offsetHeight;
      clearTimeout(timer);
      timer = setTimeout(() => ScrollTrigger.refresh(), 250);
    });
    observer.observe(document.body);
    return () => {
      clearTimeout(timer);
      observer.disconnect();
    };
  }, []);

  /* Scroll position to camera shot. */
  useEffect(() => {
    const host = hostRef.current;
    const about = document.getElementById('about');
    const build = document.getElementById('build');
    if (!host || !about || !build) return;
    const { clamp, mapRange } = gsap.utils;
    const part = (progress: number, from: number, to: number) => clamp(0, 1, mapRange(from, to, 0, 1, progress));
    const leg = { about: 0, desk: 0, steps: 0 };
    const sync = () => {
      journey.shot = leg.about + leg.desk + part(leg.steps, 0.24, 0.42) + part(leg.steps, 0.6, 0.8);
    };
    const ctx = gsap.context(() => {
      ScrollTrigger.create({ trigger: about, start: 'top bottom', end: 'top 15%', onUpdate: (self) => { leg.about = self.progress; sync(); }, onRefresh: (self) => { leg.about = self.progress; sync(); } });
      ScrollTrigger.create({ trigger: build, start: 'top 95%', end: 'top top', onUpdate: (self) => { leg.desk = self.progress; sync(); }, onRefresh: (self) => { leg.desk = self.progress; sync(); } });
      ScrollTrigger.create({ trigger: build, start: 'top top', end: 'bottom bottom', onUpdate: (self) => { leg.steps = self.progress; sync(); }, onRefresh: (self) => { leg.steps = self.progress; sync(); } });

      // On narrow screens the about text needs the whole width, so the stage steps aside.
      const mm = gsap.matchMedia();
      mm.add('(max-width: 1023.9px)', () => {
        const veil = host.querySelector('[data-stage]');
        gsap.fromTo(veil, { opacity: 1 }, { opacity: 0, ease: 'none', immediateRender: false, scrollTrigger: { trigger: about, start: 'top 85%', end: 'top 35%', scrub: true } });
        gsap.fromTo(veil, { opacity: 0 }, { opacity: 1, ease: 'none', immediateRender: false, scrollTrigger: { trigger: build, start: 'top 55%', end: 'top 5%', scrub: true } });
      });
    }, host);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let onScreen = true;
    const sync = () => setVisible(onScreen && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      sync();
    });
    observer.observe(host);
    document.addEventListener('visibilitychange', sync);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', sync);
    };
  }, []);

  const still = failed || (open && !ready);

  return (
    <div ref={hostRef} aria-hidden="true" className="sticky top-0 h-svh overflow-hidden">
      <div data-stage className="absolute inset-0">
        {still ? (
          <img
            src={isDark ? '/models/avatar-dark.webp' : '/models/avatar-light.webp'}
            alt=""
            className="absolute left-1/2 top-[9%] h-[58%] w-auto max-w-none -translate-x-1/2 lg:bottom-0 lg:left-[70%] lg:top-auto lg:h-[84%]"
          />
        ) : null}
        {scene && !failed ? (
          <SceneBoundary onError={() => { setFailed(true); reportProgress(1); }}>
            <div className={`absolute inset-0 transition-opacity duration-500 ${ready ? 'opacity-100' : 'opacity-0'}`}>
              <scene.Scene
                assets={scene.assets}
                phoneScreen={phoneScreen}
                active={visible}
                reducedMotion={reducedMotion}
                paused={paused}
                onReady={() => { setReady(true); reportProgress(1); }}
              />
            </div>
          </SceneBoundary>
        ) : null}
      </div>
    </div>
  );
}
