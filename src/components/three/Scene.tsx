'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, PerformanceMonitor, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { createAvatar } from './avatar';
import type { AvatarAssets } from './avatar';
import { createScreens } from './screens';
import { journey } from './journey';

export interface SceneProps {
  assets: AvatarAssets;
  /** App capture shown on the phone. */
  phoneScreen: string;
  active: boolean;
  reducedMotion: boolean;
  paused: boolean;
  onReady: () => void;
}

const { damp, lerp, smoothstep, clamp, degToRad } = THREE.MathUtils;

/**
 * One camera shot per chapter. The camera orbits the desk: azimuth 0 faces the avatar.
 * `shift` slides the picture sideways (or up) to leave room for the copy.
 */
interface Shot { az: number; dist: number; y: number; target: [number, number, number]; shift: [number, number] }
const WIDE: Shot[] = [
  { az: 5, dist: 11, y: -0.15, target: [0, -0.86, 0], shift: [0.2, 0.01] },
  { az: -18, dist: 10.6, y: 0, target: [0, -0.84, 0], shift: [-0.23, 0.01] },
  { az: -148, dist: 12.6, y: 1.7, target: [0, -1.45, 1.5], shift: [0.19, 0.03] },
  { az: -208, dist: 12.6, y: 1.7, target: [0, -1.45, 1.6], shift: [0.19, 0.03] },
  { az: -330, dist: 10.6, y: 0.2, target: [0.35, -1.2, 0.5], shift: [0.2, 0.02] },
];
const TALL: Shot[] = [
  { az: 0, dist: 13.4, y: -0.2, target: [0, -0.7, 0], shift: [0, -0.17] },
  { az: -14, dist: 13.4, y: 0, target: [0, -0.7, 0], shift: [0, -0.17] },
  { az: -146, dist: 21, y: 3, target: [0, -1.4, 1.6], shift: [0, -0.23] },
  { az: -208, dist: 21, y: 3, target: [0, -1.4, 1.6], shift: [0, -0.23] },
  { az: -332, dist: 18, y: 0.5, target: [0.4, -1.15, 0.5], shift: [0, -0.2] },
];

const UP = new THREE.Vector3(0, 1, 0);

function useGlow() {
  return useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 256;
    const c = canvas.getContext('2d')!;
    const g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.5, 'rgba(255,255,255,0.45)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(canvas);
  }, []);
}

function World({ assets, phoneScreen, reducedMotion, paused, onReady, onCompiled }: Omit<SceneProps, 'active'> & { onCompiled: () => void }) {
  const { gl, scene: world, camera: view } = useThree();
  const coarse = useMemo(() => window.matchMedia('(pointer: coarse)').matches, []);
  const avatar = useMemo(() => createAvatar(assets, !coarse), [assets, coarse]);
  const screens = useMemo(() => createScreens(), []);
  const glow = useGlow();
  const lights = useRef<THREE.Group>(null);
  const key = useRef<THREE.DirectionalLight>(null);
  const mint = useRef<THREE.DirectionalLight>(null);
  const warm = useRef<THREE.DirectionalLight>(null);
  const desk = useRef<THREE.Group>(null);
  const chair = useRef<THREE.Group>(null);
  const floor = useRef<THREE.MeshBasicMaterial>(null);
  const display = useRef<THREE.Group>(null);
  const monitor = useRef<THREE.MeshBasicMaterial>(null);
  const spill = useRef<THREE.PointLight>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const s = useRef({ shot: journey.shot, power: 0, light: journey.light ? 1 : 0, idle: 0, frames: 0, was: journey.light, begun: false });

  useEffect(() => {
    avatar.setShades(!journey.light, false);
    new THREE.TextureLoader().load(phoneScreen, (texture) => {
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = 8;
      const material = avatar.screen.material as THREE.MeshBasicMaterial;
      material.map = texture;
      material.color.set('#ffffff');
      material.needsUpdate = true;
      gl.initTexture(texture);
    });
    screens.forEach((texture) => gl.initTexture(texture));
    return () => screens.forEach((texture) => texture.dispose());
  }, [avatar, gl, phoneScreen, screens]);

  useEffect(() => {
    if (coarse || reducedMotion) return;
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = 1 - (e.clientY / window.innerHeight) * 2;
    };
    const onLeave = () => { pointer.current.x = pointer.current.y = 0; };
    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
    };
  }, [coarse, reducedMotion]);

  useFrame(({ scene, camera, size }, delta) => {
    const dt = Math.min(delta, 0.1), st = s.current;
    if (!reducedMotion && !paused) st.idle += dt;

    /* The lights come up when the loading screen clears. A theme change tints the lenses. */
    if (journey.started && !st.begun) {
      st.begun = true;
      st.was = journey.light;
      avatar.setShades(!journey.light, false);
    }
    if (st.begun && st.was !== journey.light) {
      st.was = journey.light;
      avatar.setShades(!journey.light, !reducedMotion);
    }
    st.power = reducedMotion ? 1 : damp(st.power, journey.started ? 1 : 0.12, 2.4, dt);
    st.light = reducedMotion ? Number(journey.light) : damp(st.light, journey.light ? 1 : 0, 4, dt);
    st.shot = reducedMotion ? Math.round(journey.shot) : damp(st.shot, journey.shot, 5, dt);
    if (Math.abs(st.shot - journey.shot) < 0.0005) st.shot = journey.shot;

    /* Camera */
    const aspect = size.width / size.height;
    const shots = aspect < 0.9 ? TALL : WIDE;
    const from = Math.min(Math.floor(st.shot), shots.length - 2);
    const t = smoothstep(st.shot - from, 0, 1), a = shots[from], b = shots[from + 1];
    const squeeze = aspect < 0.9 ? Math.max(1, 0.5 / aspect) : Math.max(1, 1.45 / aspect);
    const az = degToRad(lerp(a.az, b.az, t));
    // Swing a little wider while passing his side, so he never crowds the lens.
    const arc = Math.sin(t * Math.PI) * clamp(Math.abs(a.az - b.az) / 90, 0, 1.2);
    const dist = (lerp(a.dist, b.dist, t) + arc) * squeeze * (1 + 0.025 * (1 - st.power));
    // The sideways slide finishes early: he has left the copy's side before the copy arrives.
    const slide = smoothstep(st.shot - from, 0, 0.55);
    const target = a.target.map((v, i) => lerp(v, b.target[i], t));
    camera.position.set(target[0] + Math.sin(az) * dist, lerp(a.y, b.y, t), target[2] + Math.cos(az) * dist);
    camera.lookAt(target[0], target[1], target[2]);
    (camera as THREE.PerspectiveCamera).setViewOffset(size.width, size.height, -lerp(a.shift[0], b.shift[0], slide) * size.width, -lerp(a.shift[1], b.shift[1], t) * size.height, size.width, size.height);

    /* Set */
    const sat = smoothstep(st.shot, 1.12, 1.85);
    const hold = smoothstep(st.shot, 3.3, 3.95);
    const seated = st.shot > 1.03;
    if (desk.current) { desk.current.visible = seated; desk.current.position.y = -(1 - sat) * 5; }
    if (chair.current) chair.current.visible = seated;
    if (floor.current) floor.current.opacity = sat * lerp(0.5, 0.26, st.light);
    // The monitor folds down into the desk when he reaches for the phone.
    if (display.current) { display.current.position.y = -1.32 - hold * 2.9; display.current.visible = hold < 0.98; }
    if (monitor.current) {
      const map = screens[clamp(Math.round(st.shot) - 2, 0, 2)];
      if (monitor.current.map !== map) { monitor.current.map = map; monitor.current.needsUpdate = true; }
    }
    if (spill.current) spill.current.intensity = sat * (1 - hold) * lerp(9, 3, st.light);

    /* Lights travel with the camera so the rim light always reads. */
    if (lights.current) lights.current.rotation.y = az;
    if (key.current) key.current.intensity = st.power * lerp(3.1, 3.3, st.light);
    if (mint.current) mint.current.intensity = st.power * lerp(2.4, 0.7, st.light);
    if (warm.current) warm.current.intensity = st.power * lerp(1.9, 1.1, st.light);
    scene.environmentIntensity = st.power * lerp(0.6, 1.15, st.light);
    // The strands have their own shader, so they are told about the same three lights.
    avatar.hairLights.ambient.setScalar(scene.environmentIntensity * 2);
    [key.current, mint.current, warm.current].forEach((light, i) => {
      if (!light) return;
      avatar.hairLights.directions[i].copy(light.position).applyAxisAngle(UP, az).normalize();
      avatar.hairLights.colors[i].copy(light.color).multiplyScalar(light.intensity);
    });

    avatar.setCloth(st.light);
    const about = 1 - Math.min(1, Math.abs(st.shot - 1));
    avatar.update({
      dt, idle: st.idle, still: reducedMotion, pointer: pointer.current,
      gaze: { yaw: about * 0.12 + hold * 0.42, pitch: sat * (1 - hold) * 0.12 + hold * 0.1 },
      follow: 1 - sat * 0.75,
      typing: sat, phone: hold, viewer: az, legs: seated,
    });

    if (st.frames++ === 2) onReady();
  });

  // Compile every shader before the first frame, off the main thread where the browser
  // allows it, so the loading screen keeps moving and the first scroll does not stutter.
  useEffect(() => {
    let live = true;
    const go = () => { if (live) onCompiled(); };
    gl.compileAsync(world, view).then(go, go);
    return () => { live = false; };
  }, [gl, world, view, onCompiled]);

  return (
    <>
      <group ref={lights}>
        <directionalLight
          ref={key} position={[-2.4, 2.9, 7]} color="#fff4ea" intensity={0}
          castShadow={!coarse} shadow-mapSize={[1024, 1024]} shadow-bias={-0.0006} shadow-normalBias={0.035}
          shadow-camera-left={-4} shadow-camera-right={4} shadow-camera-top={3} shadow-camera-bottom={-7} shadow-camera-far={20}
        />
        <directionalLight ref={mint} position={[5.5, 1.6, -4.6]} color="#6fe3c4" intensity={0} />
        <directionalLight ref={warm} position={[-5.5, 2.4, -4.2]} color="#ff9d73" intensity={0} />
      </group>
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={3} position={[-3, 3, 5]} scale={[4, 5, 1]} color="#fff6ee" />
        <Lightformer form="rect" intensity={2.2} position={[5, 1, 1]} scale={[3, 6, 1]} color="#9beeda" />
        <Lightformer form="rect" intensity={1.8} position={[-5, 1, -3]} scale={[3, 6, 1]} color="#ffc3a3" />
        <Lightformer form="rect" intensity={1.2} position={[0, 6, 0]} scale={[8, 8, 1]} color="#dbeeee" />
      </Environment>

      {/* The monitor's glow. It stays in the scene, dark, while the desk is hidden: a light that
          appears later would make every material recompile in the middle of a scroll. */}
      <pointLight ref={spill} position={[0, -1.32, 2.65]} color="#a8f0dd" distance={6} decay={2} intensity={0} />

      <primitive object={avatar.root} />
      <primitive object={avatar.phone}>
        <RoundedBox args={[0.8, 1.64, 0.09]} radius={0.085} smoothness={4}>
          <meshStandardMaterial color="#0c1013" roughness={0.3} metalness={0.5} />
        </RoundedBox>
      </primitive>

      <group ref={chair} visible={false}>
        <RoundedBox args={[2.1, 0.34, 1.9]} radius={0.16} position={[0, -4.22, 0]}>
          <meshStandardMaterial color="#2a5b54" roughness={0.75} />
        </RoundedBox>
        <RoundedBox args={[1.9, 1.9, 0.24]} radius={0.12} position={[0, -2.95, -0.98]} rotation={[-0.08, 0, 0]}>
          <meshStandardMaterial color="#2a5b54" roughness={0.75} />
        </RoundedBox>
        <mesh position={[0, -5.2, 0]}>
          <cylinderGeometry args={[0.1, 0.1, 1.8, 20]} />
          <meshStandardMaterial color="#aeb9b8" metalness={0.9} roughness={0.3} />
        </mesh>
        <mesh position={[0, -6.16, 0]}>
          <cylinderGeometry args={[1.0, 1.08, 0.1, 40]} />
          <meshStandardMaterial color="#aeb9b8" metalness={0.9} roughness={0.35} />
        </mesh>
      </group>

      <group ref={desk} visible={false}>
        <RoundedBox args={[6.4, 0.16, 2.7]} radius={0.07} position={[0.3, -2.98, 2.85]} castShadow receiveShadow>
          <meshStandardMaterial color="#d9b28c" roughness={0.55} />
        </RoundedBox>
        {[-2.6, 3.2].map((x) => (
          <mesh key={x} position={[x, -4.6, 2.85]}>
            <boxGeometry args={[0.12, 3.14, 2]} />
            <meshStandardMaterial color="#1a2a2f" roughness={0.5} metalness={0.4} />
          </mesh>
        ))}
        {/* Monitor, facing him */}
        <group ref={display} position={[0, -1.32, 3.55]}>
          <RoundedBox args={[3.9, 2.36, 0.14]} radius={0.06}>
            <meshStandardMaterial color="#11191d" roughness={0.35} metalness={0.5} />
          </RoundedBox>
          <mesh rotation={[0, Math.PI, 0]} position={[0, 0, -0.074]}>
            <planeGeometry args={[3.74, 2.22]} />
            <meshBasicMaterial ref={monitor} map={screens[0]} toneMapped={false} />
          </mesh>
          <mesh position={[0, -1.38, 0.1]}>
            <cylinderGeometry args={[0.07, 0.07, 0.6, 16]} />
            <meshStandardMaterial color="#aeb9b8" metalness={0.9} roughness={0.3} />
          </mesh>
          <RoundedBox args={[1.2, 0.05, 0.7]} radius={0.02} position={[0, -1.56, 0.05]}>
            <meshStandardMaterial color="#aeb9b8" metalness={0.9} roughness={0.3} />
          </RoundedBox>
        </group>
        {/* Keyboard */}
        <RoundedBox args={[1.7, 0.07, 0.6]} radius={0.03} position={[0, -2.87, 2.25]}>
          <meshStandardMaterial color="#e8eeec" roughness={0.6} />
        </RoundedBox>
        <Keys />
        {/* Mug */}
        <group position={[-1.75, -2.65, 2.6]}>
          <mesh>
            <cylinderGeometry args={[0.2, 0.17, 0.5, 28]} />
            <meshStandardMaterial color="#ff9d73" roughness={0.45} />
          </mesh>
          <mesh position={[-0.22, 0, 0]}>
            <torusGeometry args={[0.13, 0.035, 12, 24]} />
            <meshStandardMaterial color="#ff9d73" roughness={0.45} />
          </mesh>
          <mesh position={[0, 0.235, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.18, 24]} />
            <meshStandardMaterial color="#2b1a12" roughness={0.3} />
          </mesh>
        </group>
      </group>

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -6.24, 1.4]}>
        <planeGeometry args={[14, 12]} />
        <meshBasicMaterial ref={floor} map={glow} color="#4f9c8b" transparent opacity={0} depthWrite={false} />
      </mesh>
    </>
  );
}

/** Keycaps, as one instanced mesh. */
function Keys() {
  const ref = useRef<THREE.InstancedMesh>(null);
  useEffect(() => {
    const m = new THREE.Matrix4();
    for (let i = 0; i < 48; i++) ref.current?.setMatrixAt(i, m.makeTranslation(-0.74 + (i % 12) * 0.1345, -2.82, 2.06 + Math.floor(i / 12) * 0.127));
    if (ref.current) ref.current.instanceMatrix.needsUpdate = true;
  }, []);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, 48]}>
      <boxGeometry args={[0.11, 0.04, 0.1]} />
      <meshStandardMaterial color="#c4d1ce" roughness={0.6} />
    </instancedMesh>
  );
}

export default function Scene({ active, ...props }: SceneProps) {
  const compact = typeof window !== 'undefined' && window.innerWidth < 900;
  const [compiled, setCompiled] = useState(false);
  const best = typeof window === 'undefined' ? 1 : Math.min(window.devicePixelRatio, compact ? 1.5 : 1.75);
  const [quality, setQuality] = useState(1);
  const markCompiled = useCallback(() => setCompiled(true), []);
  return (
    <Canvas
      shadows="percentage"
      frameloop={active && compiled ? 'always' : 'never'}
      dpr={Math.max(Math.min(1, best), best * quality)}
      camera={{ fov: 24, near: 0.5, far: 60, position: [0, 0, 12] }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      style={{ pointerEvents: 'none' }}
      aria-hidden="true"
    >
      {/* Slower graphics chips get fewer pixels instead of fewer frames. The lower bound sits
          under 30 because browsers cap pages at 30 fps on battery saver. */}
      <PerformanceMonitor bounds={() => [26, 55]} flipflops={3} onDecline={() => setQuality((q) => Math.max(0.6, q - 0.15))} onIncline={() => setQuality((q) => Math.min(1, q + 0.15))} onFallback={() => setQuality(0.7)} />
      <World {...props} onCompiled={markCompiled} />
    </Canvas>
  );
}
