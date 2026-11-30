'use client';

import dynamic from 'next/dynamic';

/**
 * Thin lazy wrapper around the 3D stack scene.
 *
 * - The scene is owned by another workstream at `./three/StackHero` and is
 *   loaded with ssr:false, so no WebGL code ever runs on the server and the
 *   hero paints with the poster first (no layout shift — the hero section
 *   itself reserves the full viewport height).
 * - If the 3D module fails to load at runtime (missing chunk, WebGL
 *   unavailable, any chunk error), the `.catch()` below resolves to the
 *   poster instead, so the page can never crash because of the 3D scene.
 *
 * NOTE (build-time): webpack still resolves the import specifier when the
 * app is built, so `./three/StackHero` must exist before `next build` runs.
 * The runtime fallback only covers load failures after a successful build.
 */

// Decorative DOM poster for the stack — shown while the scene loads, and
// kept permanently when the 3D module cannot load. It mirrors the four
// MERN layers of the 3D scene as labelled DOM bars.
function StackPoster() {
  const layers = [
    { name: 'React', role: 'Interface', offset: 'translate-x-0' },
    { name: 'Node.js', role: 'Runtime', offset: 'translate-x-4' },
    { name: 'Express.js', role: 'Server', offset: 'translate-x-8' },
    { name: 'MongoDB', role: 'Data', offset: 'translate-x-12' },
  ];

  return (
    <div className="absolute inset-0 overflow-hidden">
      <div className="absolute inset-0 bg-grid-faint opacity-70" aria-hidden="true" />
      <div
        aria-hidden="true"
        className="absolute -right-24 top-1/2 h-[26rem] w-[26rem] -translate-y-1/2 rounded-full bg-accent/[0.07] blur-[100px]"
      />
      <div
        aria-hidden="true"
        className="absolute bottom-24 right-8 hidden flex-col gap-2.5 md:flex lg:right-16"
      >
        {layers.map((layer, i) => (
          <div
            key={layer.name}
            className={`flex items-center justify-between gap-6 rounded-lg border border-border/70 bg-background-secondary/60 px-4 py-2.5 backdrop-blur-sm ${layer.offset}`}
          >
            <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-text-secondary">
              Layer 0{i + 1} · {layer.role}
            </span>
            <span className="font-mono text-sm font-bold text-text">{layer.name}</span>
          </div>
        ))}
        <p className="pr-1 pt-1 text-right font-mono text-[10px] uppercase tracking-[0.24em] text-text-secondary">
          The stack, in depth
        </p>
      </div>
    </div>
  );
}

const StackHeroScene = dynamic(
  () =>
    // @ts-ignore — kept as a safety net: ./three/StackHero is owned by the
    // 3D workstream. It exists now, but if it ever goes missing the .catch()
    // below renders the poster instead of crashing the page.
    import('./three/StackHero')
      .then(mod => ({ default: mod.StackHero }))
      .catch(() => ({ default: StackPoster })),
  { ssr: false, loading: () => <StackPoster /> },
);

type StackCanvasLazyProps = {
  className?: string;
};

/**
 * Renders the 3D stack scene (lazy, client-only) over the poster. The scene
 * is sized with h-full so it fills the hero, which reserves the full
 * viewport height. No aria-hidden here: StackHero manages its own
 * semantics (decorative canvas, screen-reader layer list, "View as text"
 * link) and hiding this wrapper would hide those from assistive tech.
 */
export default function StackCanvasLazy({ className = '' }: StackCanvasLazyProps) {
  return (
    <div className={`absolute inset-0 ${className}`}>
      <StackHeroScene className="h-full" />
    </div>
  );
}
