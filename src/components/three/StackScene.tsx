'use client';

/**
 * StackScene — Direction B v2, "The Stack, Lit Like a Stage" (Direction A).
 *
 * Same journey as Direction B — four translucent glass layers floating in
 * space — MongoDB (Data), Express (API), React (Interface), Node.js
 * (Runtime) — threaded by ONE luminous data-flow thread (glowing tube +
 * a single moving pulse; the only particle-like effect in the scene).
 * Two companion forms sit alongside: a phone-shaped slab (Flutter/Dart,
 * learning) and a small 3-step pipeline track (Build → Test → Deploy,
 * "Learning DevOps", the only place the warm gold accent is used).
 *
 * What changed in v2 (Direction A):
 * - Lighting is a stage, not a wash: ONE travelling spotlight (key) aims
 *   at the current layer, a cool teal rim light catches edges from
 *   behind-left, and a low hemisphere fill keeps nothing pure black.
 *   The thread pulse brightens the layer it passes (emissive ramp).
 * - Baked contact cues: dark gradient planes under each slab (fake AO)
 *   plus a faint floor disc far below, and scene fog for depth.
 * - Camera: 4 viewpoints (was 6) with overlapped reveals — one
 *   continuous GSAP-scrubbed timeline, no dead frames between layers.
 * - Pointer eases the spotlight, not the camera (camera parallax is
 *   kept tiny so it can never fight the scroll camera).
 * - FPS-based quality scaling: sustained <45fps drops DPR to 1 and
 *   parks the pulse.
 *
 * Procedural geometry only (boxes / planes / tubes / spheres). No GLB,
 * no external textures or models. Fake glass = cheap
 * meshStandardMaterial with low opacity + bright <Edges> outlines
 * (no transmission, no postprocessing, no live shadow-casting lights).
 *
 * Layer data is unified with src/content/portfolio.ts (no local copies).
 *
 * Reduced motion (matchMedia '(prefers-reduced-motion: reduce)'):
 * no ScrollTrigger, no idle bob, no parallax — a single static front
 * view, thread pulse parked mid-curve.
 *
 * Performance: dpr [1, 2] (1 under sustained low fps), antialias, alpha
 * (transparent canvas over the page background #0b0f15), `frameloop`
 * toggled by the `active` prop (StackHero pauses rendering off-screen /
 * when document.hidden).
 *
 * Accessibility: the canvas is decorative — StackHero marks it
 * aria-hidden and carries the whole story as real DOM text. Hovering a
 * layer brightens its edge; clicking any form scrolls to #stack.
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Edges } from '@react-three/drei';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { stackLayers, flutterLayer, devopsTrack } from '@/content/portfolio';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

/* ------------------------------------------------------------------ */
/* Tokens — mirror src/app/globals.css (dark theme)                    */
/* ------------------------------------------------------------------ */

export const STACK_ACCENT = '#2dd4bf';
export const STACK_ACCENT_HOVER = '#5eead4';
export const STACK_ACCENT_SOFT = '#a7f3ea';
export const STACK_GOLD = '#e9b872';
export const STACK_BG = '#0b0f15';

/* ------------------------------------------------------------------ */
/* Layer data — unified with src/content/portfolio.ts (single source). */
/* Positions are scene-only; names/roles/details come from the content. */
/* ------------------------------------------------------------------ */

export interface StackLayerDef {
  id: 'mongodb' | 'express' | 'react' | 'nodejs';
  name: string;
  role: string;
  detail: string;
  /** [x, y, z] centre of the glass slab. */
  position: [number, number, number];
}

const LAYER_POSITIONS: Record<StackLayerDef['id'], [number, number, number]> = {
  mongodb: [0, 2.4, 0],
  express: [0.18, 0.8, 0],
  react: [-0.18, -0.8, 0],
  nodejs: [0, -2.4, 0],
};

const LAYER_DETAILS: Record<StackLayerDef['id'], string> = {
  mongodb: 'Document data layer',
  express: 'REST API layer',
  react: 'Interface layer',
  nodejs: 'JavaScript runtime',
};

export const STACK_LAYERS: StackLayerDef[] = stackLayers.map((layer) => ({
  id: layer.id as StackLayerDef['id'],
  name: layer.label,
  role: layer.role,
  detail: LAYER_DETAILS[layer.id as StackLayerDef['id']],
  position: LAYER_POSITIONS[layer.id as StackLayerDef['id']],
}));

export interface StackCompanionDef {
  id: 'flutter' | 'devops';
  name: string;
  role: string;
  detail: string;
}

export const STACK_COMPANIONS: StackCompanionDef[] = [
  { id: 'flutter', name: flutterLayer.label, role: 'Mobile', detail: 'Dart · currently learning' },
  { id: 'devops', name: devopsTrack.label, role: 'Pipeline', detail: 'Build → Test → Deploy · currently learning' },
];

export const DEVOPS_STEPS = ['Build', 'Test', 'Deploy'] as const;

/* ------------------------------------------------------------------ */
/* Camera viewpoints — 4 stops (was 6): overview → Data/API →         */
/* Interface/Runtime → Flutter + DevOps coda. Longer dwell per stop,  */
/* reveals overlap arrivals so the eye never hits a dead frame.        */
/* ------------------------------------------------------------------ */

export interface CameraViewpoint {
  position: [number, number, number];
  lookAt: [number, number, number];
}

export const CAMERA_VIEWPOINTS: CameraViewpoint[] = [
  { position: [0, 0.1, 12], lookAt: [0, -0.5, 0] }, // 0 — full-stack overview
  { position: [2.2, 2.2, 6.6], lookAt: [0, 1.6, 0] }, // 1 — Data / API
  { position: [-2.4, -0.6, 6.6], lookAt: [0, -1.6, 0] }, // 2 — Interface / Runtime
  { position: [3.4, -2.6, 7.8], lookAt: [1.0, -3.2, 0] }, // 3 — Flutter + DevOps coda
];

/* ------------------------------------------------------------------ */
/* Shared ease [0.22, 1, 0.36, 1] (src/lib/motion.js) as a real       */
/* cubic-bezier solver, so camera segments land with the same feel.    */
/* ------------------------------------------------------------------ */

function cubicBezier(x1: number, y1: number, x2: number, y2: number): (t: number) => number {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;
  const sampleX = (t: number): number => ((ax * t + bx) * t + cx) * t;
  const sampleY = (t: number): number => ((ay * t + by) * t + cy) * t;
  const sampleDX = (t: number): number => (3 * ax * t + 2 * bx) * t + cx;
  const solveX = (x: number): number => {
    let t = x;
    for (let i = 0; i < 8; i++) {
      const err = sampleX(t) - x;
      if (Math.abs(err) < 1e-6) return t;
      const d = sampleDX(t);
      if (Math.abs(d) < 1e-6) break;
      t -= err / d;
    }
    let lo = 0;
    let hi = 1;
    t = x;
    while (hi - lo > 1e-6) {
      if (sampleX(t) < x) lo = t;
      else hi = t;
      t = (lo + hi) / 2;
    }
    return t;
  };
  return (x: number): number => (x <= 0 ? 0 : x >= 1 ? 1 : sampleY(solveX(x)));
}

const EASE = cubicBezier(0.22, 1, 0.36, 1);

/* ------------------------------------------------------------------ */
/* Thread curve — weaves in front of the four slabs, then dives to     */
/* the DevOps track. Slab front faces sit at z = 1.3, so the thread    */
/* rides at z ≈ 1.6 to stay visibly in front of the glass.             */
/* ------------------------------------------------------------------ */

const THREAD_POINTS: [number, number, number][] = [
  [0, 3.9, 0.8],
  [0.7, 2.4, 1.6],
  [-0.7, 0.8, 1.6],
  [0.7, -0.8, 1.6],
  [-0.5, -2.4, 1.6],
  [0.4, -3.3, 0.9],
  [1.2, -3.9, 0.3],
];

const SLAB_SIZE: [number, number, number] = [4.4, 0.9, 2.6];

/* ------------------------------------------------------------------ */
/* Pieces                                                              */
/* ------------------------------------------------------------------ */

interface InteractiveProps {
  hovered: string | null;
  onHover: (id: string | null) => void;
  onSelect: () => void;
}

function GlassLayer({
  id,
  position,
  hovered,
  onHover,
  onSelect,
  progressRef,
  layerIndex,
}: StackLayerDef & InteractiveProps & { progressRef: { current: number }; layerIndex: number }): React.JSX.Element {
  const isHovered = hovered === id;
  const materialRef = useRef<THREE.MeshStandardMaterial>(null);
  // The thread pulse brightens the layer it passes: emissive ramps with
  // proximity of the scroll progress to this layer's stop (0..3).
  useFrame(() => {
    const mat = materialRef.current;
    if (!mat) return;
    const proximity = Math.max(0, 1 - Math.abs(progressRef.current * 3 - layerIndex));
    mat.emissiveIntensity = isHovered ? 0.55 : 0.22 + 0.45 * proximity;
  });
  return (
    <group position={position}>
      <mesh
        onPointerOver={(e) => {
          e.stopPropagation();
          onHover(id);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          onHover(null);
          document.body.style.cursor = '';
        }}
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
      >
        <boxGeometry args={SLAB_SIZE} />
        <meshStandardMaterial
          ref={materialRef}
          color="#0e2a28"
          transparent
          opacity={isHovered ? 0.3 : 0.17}
          roughness={0.15}
          metalness={0.1}
          emissive="#0f766e"
          emissiveIntensity={0.22}
          depthWrite={false}
        />
        <Edges scale={1.02} threshold={15} color={isHovered ? STACK_ACCENT_HOVER : STACK_ACCENT} />
      </mesh>
      {/* Cheap fake AO: dark plane under the slab, reads as a shadow on the layer below. */}
      <mesh position={[0, -0.72, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[5.0, 3.2]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.32} depthWrite={false} />
      </mesh>
    </group>
  );
}

function PhoneSlab({ hovered, onHover, onSelect }: InteractiveProps): React.JSX.Element {
  const isHovered = hovered === 'flutter';
  return (
    <group position={[3.7, -1.3, 0.3]} rotation={[0, -0.38, 0.06]}>
      <mesh
        onPointerOver={(e) => {
          e.stopPropagation();
          onHover('flutter');
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          onHover(null);
          document.body.style.cursor = '';
        }}
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
      >
        <boxGeometry args={[1.15, 2.3, 0.18]} />
        <meshStandardMaterial
          color="#0e2a28"
          transparent
          opacity={isHovered ? 0.32 : 0.2}
          roughness={0.15}
          metalness={0.1}
          emissive="#0f766e"
          emissiveIntensity={isHovered ? 0.55 : 0.22}
          depthWrite={false}
        />
        <Edges scale={1.03} threshold={15} color={isHovered ? STACK_ACCENT_HOVER : STACK_ACCENT} />
      </mesh>
      {/* Screen face. */}
      <mesh position={[0, 0, 0.11]}>
        <planeGeometry args={[0.95, 2.05]} />
        <meshStandardMaterial
          color="#0d9488"
          transparent
          opacity={0.35}
          emissive="#0f766e"
          emissiveIntensity={0.4}
          roughness={0.2}
        />
      </mesh>
    </group>
  );
}

function DevOpsTrack({ hovered, onHover, onSelect }: InteractiveProps): React.JSX.Element {
  const isHovered = hovered === 'devops';
  return (
    <group position={[0, -3.95, 0]}>
      {/* Rail. */}
      <mesh position={[0, -0.3, 0]}>
        <boxGeometry args={[3.7, 0.08, 0.7]} />
        <meshStandardMaterial color="#171208" roughness={0.6} metalness={0.2} />
      </mesh>
      {/* Connectors between the three step cubes. */}
      {[-0.6, 0.6].map((x) => (
        <mesh key={`link-${x}`} position={[x, 0.05, 0]}>
          <boxGeometry args={[0.62, 0.07, 0.07]} />
          <meshBasicMaterial color={STACK_GOLD} transparent opacity={0.85} toneMapped={false} />
        </mesh>
      ))}
      {/* Build → Test → Deploy cubes. Gold is used only here. */}
      {[-1.2, 0, 1.2].map((x) => (
        <mesh
          key={`step-${x}`}
          position={[x, 0.05, 0]}
          onPointerOver={(e) => {
            e.stopPropagation();
            onHover('devops');
            document.body.style.cursor = 'pointer';
          }}
          onPointerOut={() => {
            onHover(null);
            document.body.style.cursor = '';
          }}
          onClick={(e) => {
            e.stopPropagation();
            onSelect();
          }}
        >
          <boxGeometry args={[0.55, 0.55, 0.55]} />
          <meshStandardMaterial
            color="#2a2113"
            transparent
            opacity={isHovered ? 0.7 : 0.55}
            roughness={0.35}
            metalness={0.2}
            emissive="#92600a"
            emissiveIntensity={isHovered ? 0.6 : 0.35}
          />
          <Edges scale={1.04} threshold={15} color={STACK_GOLD} />
        </mesh>
      ))}
    </group>
  );
}

interface ThreadProps {
  progressRef: { current: number };
  reducedMotion: boolean;
  lowFps?: boolean;
}

function DataThread({ progressRef, reducedMotion, lowFps = false }: ThreadProps): React.JSX.Element {
  const curve = useMemo(
    () => new THREE.CatmullRomCurve3(THREAD_POINTS.map((p) => new THREE.Vector3(...p)), false, 'catmullrom', 0.35),
    [],
  );
  const branch = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(2.2, -0.8, 0.7),
        new THREE.Vector3(3.12, -1.15, 0.45),
      ]),
    [],
  );
  const pulse = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const mesh = pulse.current;
    if (!mesh) return;
    // The pulse rides the scroll: ~85% of the journey follows the page,
    // with a slow idle drift on top. Reduced motion / low fps: parked mid-curve.
    const t = reducedMotion || lowFps ? 0.5 : (progressRef.current * 0.85 + clock.elapsedTime * 0.012) % 1;
    mesh.position.copy(curve.getPointAt(t));
    mesh.scale.setScalar(reducedMotion || lowFps ? 1 : 1 + Math.sin(clock.elapsedTime * 3) * 0.15);
  });

  return (
    <group>
      <mesh>
        <tubeGeometry args={[curve, 72, 0.045, 8, false]} />
        <meshBasicMaterial color={STACK_ACCENT} toneMapped={false} />
      </mesh>
      {/* Short branch from the React slab to the Flutter phone. */}
      <mesh>
        <tubeGeometry args={[branch, 8, 0.02, 6, false]} />
        <meshBasicMaterial color={STACK_ACCENT} transparent opacity={0.55} toneMapped={false} />
      </mesh>
      <mesh ref={pulse}>
        <sphereGeometry args={[0.11, 16, 16]} />
        <meshBasicMaterial color={STACK_ACCENT_SOFT} toneMapped={false} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Camera rig — ScrollTrigger scrub + damped viewpoint interpolation   */
/* + pointer parallax. Lives inside <Canvas> so it can useFrame.       */
/* ------------------------------------------------------------------ */

interface CameraRigProps {
  progressRef: { current: number };
  reducedMotion: boolean;
  enableParallax: boolean;
  pointerRef: { current: { x: number; y: number } };
}

function CameraRig({ progressRef, reducedMotion, enableParallax, pointerRef }: CameraRigProps): null {
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);
  const lookCurrent = useRef(new THREE.Vector3(0, -0.5, 0));
  const targetPos = useRef(new THREE.Vector3(0, 0.1, 12));
  const targetLook = useRef(new THREE.Vector3(0, -0.5, 0));
  const pointer = pointerRef;

  useEffect(() => {
    if (!enableParallax) return;
    const onMove = (e: PointerEvent): void => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [enableParallax, pointer]);

  useEffect(() => {
    if (reducedMotion) {
      progressRef.current = 0;
      return;
    }
    // Self-contained on window scroll: no trigger element needed.
    // progress 0 at the top of the page, 1 at max scroll.
    const trigger = ScrollTrigger.create({
      start: 0,
      end: () => Math.max(document.documentElement.scrollHeight - window.innerHeight, 1),
      scrub: 0.6,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        progressRef.current = self.progress;
      },
    });
    // Page content (fonts, loader) can shift layout after mount.
    const timer = window.setTimeout(() => ScrollTrigger.refresh(), 800);
    return () => {
      window.clearTimeout(timer);
      trigger.kill();
    };
  }, [progressRef, reducedMotion]);

  useFrame((_, delta) => {
    const p = reducedMotion ? 0 : progressRef.current;
    const segments = CAMERA_VIEWPOINTS.length - 1;
    const scaled = THREE.MathUtils.clamp(p, 0, 1) * segments;
    const i = Math.min(Math.floor(scaled), segments - 1);
    const local = EASE(scaled - i);
    const a = CAMERA_VIEWPOINTS[i];
    const b = CAMERA_VIEWPOINTS[i + 1];
    targetPos.current.set(
      THREE.MathUtils.lerp(a.position[0], b.position[0], local),
      THREE.MathUtils.lerp(a.position[1], b.position[1], local),
      THREE.MathUtils.lerp(a.position[2], b.position[2], local),
    );
    targetLook.current.set(
      THREE.MathUtils.lerp(a.lookAt[0], b.lookAt[0], local),
      THREE.MathUtils.lerp(a.lookAt[1], b.lookAt[1], local),
      THREE.MathUtils.lerp(a.lookAt[2], b.lookAt[2], local),
    );
    // Narrow screens: pull the camera back so the 4.4-wide slabs and the
    // phone slab stay in frame on portrait phones.
    const aspect = size.width / Math.max(size.height, 1);
    const distance = aspect < 0.75 ? 1.45 : aspect < 1.1 ? 1.2 : 1;
    targetPos.current.z *= distance;
    targetPos.current.x *= distance;

    const k = 1 - Math.exp(-delta * 4.5);
    camera.position.lerp(targetPos.current, k);
    lookCurrent.current.lerp(targetLook.current, k);
    camera.lookAt(lookCurrent.current);
    // Pointer moves the spotlight (see StageSpotlight), not the camera:
    // only a whisper of camera parallax remains, so it can never fight
    // the scroll camera.
    if (enableParallax && !reducedMotion) {
      camera.rotateY(pointer.current.x * 0.012);
      camera.rotateX(-pointer.current.y * 0.008);
    }
  });

  return null;
}

/**
 * StageSpotlight — the one travelling key light. It aims at the layer
 * the scroll progress is currently on, and eases sideways with the
 * pointer (the follow-spot). No live shadow-casting lights anywhere.
 */
function StageSpotlight({
  progressRef,
  pointerRef,
  reducedMotion,
}: {
  progressRef: { current: number };
  pointerRef: { current: { x: number; y: number } };
  reducedMotion: boolean;
}): React.JSX.Element {
  const lightRef = useRef<THREE.SpotLight>(null);
  const targetRef = useRef<THREE.Object3D>(null);
  const layerYs = [2.4, 0.8, -0.8, -2.4];

  useFrame(() => {
    const light = lightRef.current;
    const target = targetRef.current;
    if (!light || !target) return;
    const p = THREE.MathUtils.clamp(progressRef.current, 0, 1) * 3;
    const i = Math.min(Math.floor(p), 2);
    const local = p - i;
    const y = THREE.MathUtils.lerp(layerYs[i], layerYs[i + 1], local);
    const px = reducedMotion ? 0 : pointerRef.current.x;
    const py = reducedMotion ? 0 : pointerRef.current.y;
    light.position.set(2.5 + px * 1.4, y + 3.6 + py * 0.6, 7);
    target.position.set(px * 0.7, y, 0);
    target.updateMatrixWorld();
    light.target = target;
  });

  return (
    <>
      <spotLight
        ref={lightRef}
        angle={0.55}
        penumbra={0.9}
        intensity={220}
        distance={32}
        decay={1.1}
        color="#e8fff9"
      />
      <object3D ref={targetRef} />
    </>
  );
}

/** FPS-based quality scaling: sustained <45fps drops DPR to 1 and parks the pulse. */
function FpsScaler({ onLowFps }: { onLowFps: (low: boolean) => void }): null {
  const acc = useRef({ frames: 0, time: 0, low: false, lowSince: 0, highSince: 0 });
  useFrame((_, delta) => {
    const a = acc.current;
    a.frames += 1;
    a.time += delta;
    if (a.time < 1) return;
    const fps = a.frames / a.time;
    a.frames = 0;
    a.time = 0;
    const now = performance.now();
    if (fps < 45) {
      if (!a.lowSince) a.lowSince = now;
      a.highSince = 0;
      if (!a.low && now - a.lowSince > 2000) {
        a.low = true;
        onLowFps(true);
      }
    } else if (fps > 55) {
      if (!a.highSince) a.highSince = now;
      a.lowSince = 0;
      if (a.low && now - a.highSince > 2000) {
        a.low = false;
        onLowFps(false);
      }
    } else {
      a.lowSince = 0;
      a.highSince = 0;
    }
  });
  return null;
}

/** Gentle idle bob for the whole scene group (off for reduced motion). */
function SceneGroup({ reducedMotion, children }: { reducedMotion: boolean; children: React.ReactNode }): React.JSX.Element {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (ref.current && !reducedMotion) {
      ref.current.position.y = Math.sin(clock.elapsedTime * 0.55) * 0.05;
    }
  });
  return <group ref={ref}>{children}</group>;
}

/* ------------------------------------------------------------------ */
/* Public component                                                    */
/* ------------------------------------------------------------------ */

export interface StackSceneProps {
  className?: string;
  /**
   * Set false when the canvas is off-screen or the tab is hidden to
   * pause the render loop (StackHero manages this). Default true.
   */
  active?: boolean;
  /**
   * Override reduced-motion detection. Default: live
   * matchMedia('(prefers-reduced-motion: reduce)') (with change listener).
   */
  reducedMotion?: boolean;
  /** Fired once the WebGL context is created and the first frame is queued. */
  onReady?: () => void;
}

export default function StackScene({
  className,
  active = true,
  reducedMotion: reducedMotionProp,
  onReady,
}: StackSceneProps): React.JSX.Element {
  const [reducedMotionDetected, setReducedMotionDetected] = useState<boolean>(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  const [coarsePointer, setCoarsePointer] = useState<boolean>(
    () => typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches,
  );
  const [hovered, setHovered] = useState<string | null>(null);
  const [lowFps, setLowFps] = useState(false);
  const progressRef = useRef(0);
  const pointerRef = useRef({ x: 0, y: 0 });

  // Live detection only when the caller did not pin a value; the effects
  // below only subscribe to changes (no synchronous setState in effect).
  const reducedMotion = reducedMotionProp ?? reducedMotionDetected;

  useEffect(() => {
    if (reducedMotionProp !== undefined) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent): void => setReducedMotionDetected(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [reducedMotionProp]);

  useEffect(() => {
    const mq = window.matchMedia('(pointer: coarse)');
    const onChange = (e: MediaQueryListEvent): void => setCoarsePointer(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const enableParallax = !reducedMotion && !coarsePointer;

  const scrollToStack = (): void => {
    const el = document.getElementById('stack');
    if (el) el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
  };

  return (
    <Canvas
      dpr={[1, lowFps ? 1 : 2]}
      frameloop={active ? 'always' : 'never'}
      flat
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      camera={{ position: CAMERA_VIEWPOINTS[0].position, fov: 42, near: 0.1, far: 80 }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
        onReady?.();
      }}
      onPointerMissed={() => setHovered(null)}
      className={className}
      style={{ background: 'transparent' }}
    >
      {/* Stage lighting: one travelling key spot + cool teal rim + low fill.
          No live shadow-casting lights; contact cues are baked planes. */}
      <fog attach="fog" args={['#0b0f15', 13, 28]} />
      <ambientLight intensity={0.18} />
      <hemisphereLight args={['#1a2e2b', '#0b0f15', 0.35]} />
      <directionalLight position={[-6, 4, -5]} intensity={1.1} color={STACK_ACCENT} />
      <pointLight position={[4, -3, 3]} intensity={8} color={STACK_GOLD} />
      <StageSpotlight progressRef={progressRef} pointerRef={pointerRef} reducedMotion={reducedMotion} />
      <FpsScaler onLowFps={setLowFps} />

      <SceneGroup reducedMotion={reducedMotion}>
        {STACK_LAYERS.map((def, index) => (
          <GlassLayer
            key={def.id}
            {...def}
            hovered={hovered}
            onHover={setHovered}
            onSelect={scrollToStack}
            progressRef={progressRef}
            layerIndex={index}
          />
        ))}
        <PhoneSlab hovered={hovered} onHover={setHovered} onSelect={scrollToStack} />
        <DevOpsTrack hovered={hovered} onHover={setHovered} onSelect={scrollToStack} />
        <DataThread progressRef={progressRef} reducedMotion={reducedMotion} lowFps={lowFps} />
        {/* Floor cue — a faint disc far below the stack, so the layers
            read as objects in space rather than cards on a void. */}
        <mesh position={[0, -5.4, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[5.5, 48]} />
          <meshBasicMaterial color="#0d1a18" transparent opacity={0.55} depthWrite={false} />
        </mesh>
      </SceneGroup>

      <CameraRig
        progressRef={progressRef}
        reducedMotion={reducedMotion}
        enableParallax={enableParallax}
        pointerRef={pointerRef}
      />
    </Canvas>
  );
}
