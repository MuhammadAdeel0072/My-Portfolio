'use client';

/**
 * StackHero — lazy wrapper around StackScene.
 *
 * Render order (no blank area, ever):
 *   1. A static procedural poster renders FIRST — layered glass slabs
 *      drawn with divs/gradients + the stack labels as real DOM text.
 *      No screenshot, no stock image, no WebGL needed.
 *   2. On the client, WebGL support is probed (a throwaway canvas
 *      context). If it exists, StackScene is dynamically imported
 *      (ssr: false equivalent — plain dynamic import() inside useEffect)
 *      and the canvas fades in over the poster.
 *   3. If WebGL is unavailable, the dynamic import fails, or the scene
 *      throws during render (error boundary), the poster stays as the
 *      fallback — the hero never goes blank and never crashes the page.
 *
 * The canvas is decorative (aria-hidden, role="img" + aria-label).
 * All meaning lives in the DOM: a screen-reader list of every 3D form,
 * visible name chips, and a "View as text" anchor to #stack (the
 * skills/stack section id), so the stack story is readable with no
 * WebGL at all.
 *
 * Rendering is paused when the hero is off-screen (IntersectionObserver)
 * or the tab is hidden (visibilitychange) — passed to StackScene as
 * the `active` prop, which toggles the R3F frameloop.
 *
 * Usage (coordinator): drop <StackHero /> wherever the hero 3D scene
 * belongs. Sizing: pass className to position/size it
 * (e.g. className="absolute inset-0"); with no className it renders as
 * a 560px (640px on md+) full-width block. It needs nothing else from
 * the page — scroll is wired to window scroll inside StackScene.
 *
 * TODO(unify): STACK_STORY below mirrors the layer data in
 * StackScene.tsx. Unify both with src/content/portfolio.ts once it
 * lands (see the TODO there).
 */

import { Component, useEffect, useRef, useState } from 'react';
import type { ComponentType, ReactNode } from 'react';
import type { StackSceneProps } from './StackScene';

export interface StackHeroProps {
  className?: string;
}

/** DOM story — mirrors the 3D forms (see TODO(unify) above). */
export const STACK_STORY: Array<{ id: string; name: string; role: string; detail: string }> = [
  { id: 'mongodb', name: 'MongoDB', role: 'Data', detail: 'Document data layer' },
  { id: 'express', name: 'Express', role: 'API', detail: 'REST API layer' },
  { id: 'react', name: 'React', role: 'Interface', detail: 'Interface layer' },
  { id: 'nodejs', name: 'Node.js', role: 'Runtime', detail: 'JavaScript runtime' },
  { id: 'flutter', name: 'Flutter', role: 'Mobile', detail: 'Dart · currently learning' },
  { id: 'devops', name: 'DevOps', role: 'Pipeline', detail: 'Build → Test → Deploy · currently learning' },
];

const SCENE_ARIA_LABEL =
  'Three-dimensional stack diagram: four translucent glass layers — MongoDB for data, Express for the API, React for the interface, Node.js for the runtime — threaded by one glowing teal data-flow line, with a Flutter mobile slab and a small Build, Test, Deploy pipeline beside them.';

type SceneStatus = 'loading' | 'ready' | 'unsupported' | 'failed';

function webglAvailable(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      canvas.getContext('webgl2') ?? canvas.getContext('webgl') ?? canvas.getContext('experimental-webgl'),
    );
  } catch {
    return false;
  }
}

/** Catches context-creation / render failures from the R3F tree. */
interface BoundaryProps {
  onError: () => void;
  children: ReactNode;
}
interface BoundaryState {
  hasError: boolean;
}

class SceneErrorBoundary extends Component<BoundaryProps, BoundaryState> {
  state: BoundaryState = { hasError: false };

  static getDerivedStateFromError(): BoundaryState {
    return { hasError: true };
  }

  componentDidCatch(): void {
    this.props.onError();
  }

  render(): ReactNode {
    return this.state.hasError ? null : this.props.children;
  }
}

/* ------------------------------------------------------------------ */
/* Static poster — pure CSS/SVG, no image, no WebGL.                  */
/* ------------------------------------------------------------------ */

const POSTER_SLABS = [
  { name: 'MongoDB', role: 'Data', width: '78%', offset: 0 },
  { name: 'Express', role: 'API', width: '70%', offset: 10 },
  { name: 'React', role: 'Interface', width: '62%', offset: -8 },
  { name: 'Node.js', role: 'Runtime', width: '70%', offset: 6 },
] as const;

function StackPoster({ visible }: { visible: boolean }): React.JSX.Element {
  return (
    <div
      aria-hidden={!visible}
      className={`absolute inset-0 overflow-hidden transition-opacity duration-700 ${
        visible ? 'opacity-100' : 'pointer-events-none opacity-0'
      }`}
      style={{ background: 'radial-gradient(ellipse 70% 55% at 50% 42%, rgb(45 212 191 / 0.07), transparent 70%)' }}
    >
      {/* Thread line running down the middle of the slabs. */}
      <div
        aria-hidden="true"
        className="absolute top-[12%] bottom-[16%] left-1/2 w-px -translate-x-1/2"
        style={{
          background: 'linear-gradient(to bottom, transparent, #2dd4bf 18%, #2dd4bf 82%, transparent)',
          boxShadow: '0 0 12px rgb(45 212 191 / 0.8)',
        }}
      />
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-6">
        {POSTER_SLABS.map((slab) => (
          <div
            key={slab.name}
            className="flex items-center justify-between rounded-lg border px-4 py-2.5"
            style={{
              width: slab.width,
              maxWidth: 420,
              transform: `translateX(${slab.offset}px)`,
              borderColor: 'rgb(45 212 191 / 0.45)',
              background:
                'linear-gradient(115deg, rgb(45 212 191 / 0.14), rgb(16 22 31 / 0.55) 55%, rgb(45 212 191 / 0.06))',
              boxShadow: '0 10px 32px -12px rgb(2 8 14 / 0.7), inset 0 1px 0 rgb(231 237 243 / 0.08)',
            }}
          >
            <span className="text-sm font-semibold tracking-wide text-[#e7edf3]">{slab.name}</span>
            <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#2dd4bf]">{slab.role}</span>
          </div>
        ))}
        <div className="mt-1 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[11px] text-[#a6b3c2]">
          <span>
            <span className="font-semibold text-[#e7edf3]">Flutter</span> · Mobile — learning
          </span>
          <span aria-hidden="true" className="text-[#6d7a89]">
            |
          </span>
          <span>
            <span className="font-semibold text-[#e9b872]">Build → Test → Deploy</span> · DevOps — learning
          </span>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Hero wrapper                                                        */
/* ------------------------------------------------------------------ */

export default function StackHero({ className }: StackHeroProps): React.JSX.Element {
  const [Scene, setScene] = useState<ComponentType<StackSceneProps> | null>(null);
  const [status, setStatus] = useState<SceneStatus>('loading');
  const [inView, setInView] = useState(true);
  const [docVisible, setDocVisible] = useState(true);
  const wrapRef = useRef<HTMLDivElement>(null);

  // Probe WebGL, then lazy-load the scene. Import failure → fallback.
  // The probe runs a tick after mount (not synchronously in the effect)
  // so server and client first render stay identical — no hydration
  // mismatch on the status-dependent sr-only notes.
  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      if (!webglAvailable()) {
        setStatus('unsupported');
        return;
      }
      import('./StackScene')
        .then((mod) => {
          if (!cancelled) {
            setScene(() => mod.default);
            setStatus('ready');
          }
        })
        .catch(() => {
          if (!cancelled) setStatus('failed');
        });
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Pause rendering off-screen / when the tab is hidden.
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setInView(entry.isIntersecting);
      },
      { threshold: 0.05, rootMargin: '100px' },
    );
    io.observe(el);
    const onVisibility = (): void => setDocVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  const isLive = status === 'ready' && Scene !== null;
  const active = inView && docVisible;

  return (
    <div ref={wrapRef} className={`relative w-full overflow-hidden ${className ?? 'h-[560px] md:h-[640px]'}`}>
      <StackPoster visible={!isLive} />

      {isLive && Scene !== null && (
        <SceneErrorBoundary onError={() => setStatus('failed')}>
          <div aria-hidden="true" role="img" aria-label={SCENE_ARIA_LABEL} className="absolute inset-0">
            <Scene active={active} />
          </div>
        </SceneErrorBoundary>
      )}

      {/* Screen-reader story: every 3D form as real DOM text. */}
      <ul className="sr-only">
        {STACK_STORY.map((item) => (
          <li key={item.id}>
            {item.name} — {item.role}: {item.detail}
          </li>
        ))}
      </ul>

      {/* Visible caption: layer names + text alternative link. */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex flex-wrap items-end justify-between gap-2 px-4 pb-3">
        <p aria-hidden="true" className="text-[11px] tracking-wide text-[#6d7a89]">
          MongoDB · Express · React · Node.js · Flutter · DevOps
        </p>
        <a
          href="#stack"
          className="pointer-events-auto rounded-full border border-[rgb(45_212_191/0.35)] bg-[rgb(11_15_21/0.72)] px-3 py-1 text-[11px] font-medium text-[#2dd4bf] backdrop-blur-sm transition-colors hover:border-[#2dd4bf] hover:text-[#5eead4]"
        >
          View as text
        </a>
      </div>

      {/* Non-visual status for assistive tech when the scene can't run. */}
      {status === 'unsupported' && <p className="sr-only">Interactive 3D stack diagram unavailable: WebGL is not supported in this browser. The stack is listed above as text.</p>}
      {status === 'failed' && <p className="sr-only">Interactive 3D stack diagram failed to load. The stack is listed above as text.</p>}
    </div>
  );
}

/** Named export alongside the default, for `import { StackHero } from './three/StackHero'`. */
export { StackHero };
