import * as THREE from 'three';
import type { GLTF } from 'three/addons/loaders/GLTFLoader.js';
import { createHair } from './hair';

export interface AvatarAssets {
  gltf: GLTF;
  /** Strands from scripts/avatar/strands.mjs. */
  hair: Int16Array;
  /** Skin made from the portrait by scripts/avatar/face.mjs. */
  face: THREE.Texture;
}

/**
 * Rig for the baked avatar (scripts/avatar). The head is sculpted to the portrait's
 * measurements and wears the portrait as its skin. The parts are rigid; each one hangs
 * from a joint, the arms are solved with two-bone IK, and every movement is
 * computed per frame so states blend instead of switching.
 */

const UPPER = 1.36;
const FORE = 1.26;
const { damp, smoothstep, lerp, clamp } = THREE.MathUtils;

const FABRIC = {
  dark: { suit: '#15191d', shirt: '#090b0d', trousers: '#111518', shoes: '#090a0b' },
  light: { suit: '#c9d3cf', shirt: '#f6f8f6', trousers: '#b7c3bf', shoes: '#5a4335' },
};

/** The head is modelled about 2 tall and worn at this size, which gives adult proportions. */
const HEAD = 0.72;
const EYE = { x: 0.29, y: 0.045, z: 0.555, r: 0.115 };

const PART_MATERIAL: Record<string, 'face' | 'skin' | 'hair' | 'suit' | 'shirt' | 'trousers' | 'shoes' | 'soles'> = {
  head: 'face', neck: 'skin', hand: 'skin', hair: 'hair',
  jacket: 'suit', upperArm: 'suit', foreArm: 'suit', cuff: 'shirt', shirt: 'shirt', trousers: 'trousers', shoes: 'shoes', soles: 'soles',
};

export interface AvatarFrame {
  /** Seconds since the last frame. */
  dt: number;
  /** Time for idle movement; it stops when motion is paused or reduced. */
  idle: number;
  still: boolean;
  /** Pointer in -1..1, already zeroed on touch devices. */
  pointer: { x: number; y: number };
  /** Resting gaze, in radians. */
  gaze: { yaw: number; pitch: number };
  /** How much of the gaze follows the pointer. */
  follow: number;
  typing: number;
  phone: number;
  /** Where the viewer stands, so the phone can be turned to them. */
  viewer: number;
  legs: boolean;
}

type Hand = { position: THREE.Vector3; rotation: THREE.Quaternion };
const hand = (x: number, y: number, z: number, rx = 0, ry = 0, rz = 0): Hand => ({
  position: new THREE.Vector3(x, y, z),
  rotation: new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)),
});

function lensShape() {
  const w = 0.24, h = 0.17, r = 0.055, s = new THREE.Shape();
  s.moveTo(-w + r, h);
  s.lineTo(w - r, h);
  s.quadraticCurveTo(w, h, w, h - r);
  s.lineTo(w * 0.94, -h + r);
  s.quadraticCurveTo(w * 0.9, -h, w * 0.9 - r, -h);
  s.lineTo(-w * 0.86 + r, -h);
  s.quadraticCurveTo(-w * 0.86, -h, -w * 0.92, -h + r);
  s.lineTo(-w, h - r);
  s.quadraticCurveTo(-w, h, -w + r, h);
  return s;
}

function buildGlasses() {
  const group = new THREE.Group();
  const metal = new THREE.MeshStandardMaterial({ color: '#b9b2aa', metalness: 1, roughness: 0.24 });
  const lens = new THREE.MeshPhysicalMaterial({
    color: '#ffffff', vertexColors: true, transparent: true, roughness: 0.04, metalness: 0.1,
    clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 3.2, side: THREE.DoubleSide,
  });
  const bar = (from: [number, number, number], to: [number, number, number], r: number) => {
    const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to);
    const mesh = new THREE.Mesh(new THREE.CapsuleGeometry(r, a.distanceTo(b), 4, 10), metal);
    mesh.position.copy(a).add(b).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.sub(a).normalize());
    group.add(mesh);
  };
  for (const side of [1, -1]) {
    const geometry = new THREE.ExtrudeGeometry(lensShape(), { depth: 0.012, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 3, curveSegments: 10 });
    const p = geometry.attributes.position;
    const colors = new Float32Array(p.count * 4);
    for (let i = 0; i < p.count; i++) {
      // Smoke tint as in the portrait: dense at the top, clearer and warmer at the bottom.
      const t = clamp((p.getY(i) + 0.17) / 0.34, 0, 1);
      colors.set([lerp(0.1, 0.022, t), lerp(0.066, 0.018, t), lerp(0.074, 0.026, t), lerp(0.62, 0.95, t)], i * 4);
      p.setZ(i, p.getZ(i) - 0.34 * p.getX(i) ** 2);
    }
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 4));
    geometry.computeVertexNormals();
    const mesh = new THREE.Mesh(geometry, lens);
    if (side < 0) mesh.scale.x = -1;
    mesh.position.set(0.326 * side, 0, 0);
    mesh.rotation.y = 0.14 * side;
    mesh.renderOrder = 2;
    group.add(mesh);
    // Barrel hinge, then the temple running back to the ear.
    bar([0.5 * side, 0.052, -0.02], [0.66 * side, 0.056, -0.075], 0.017);
    bar([0.6 * side, 0.03, -0.045], [0.6 * side, 0.08, -0.045], 0.021);
    bar([0.66 * side, 0.056, -0.075], [0.735 * side, 0.03, -0.78], 0.012);
    // Nose pads.
    bar([0.085 * side, -0.035, -0.02], [0.1 * side, -0.1, -0.03], 0.011);
  }
  bar([-0.37, 0.186, 0.0], [0.37, 0.186, 0.0], 0.0075);
  bar([-0.085, 0.095, 0.022], [0.085, 0.095, 0.022], 0.009);
  return { group, lens };
}

/** Skin that carries the portrait where the head faces forward and plain skin elsewhere. */
function faceMaterial(face: THREE.Texture, toHead: THREE.Matrix4) {
  const material = new THREE.MeshPhysicalMaterial({ roughness: 0.57, vertexColors: true, sheen: 0.35, sheenRoughness: 0.5, sheenColor: '#a8442e' });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.face = { value: face };
    shader.uniforms.toHead = { value: toHead };
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nuniform mat4 toHead;\nvarying vec3 vHead;\nvarying vec3 vFacing;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvHead = (toHead * vec4(position, 1.0)).xyz;\nvFacing = normal;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform sampler2D face;\nvarying vec3 vHead;\nvarying vec3 vFacing;')
      .replace('#include <map_fragment>', `
        vec2 spot = vHead.xy / 2.56 + 0.5;
        float front = smoothstep(0.1, 0.42, normalize(vFacing).z) * smoothstep(-1.2, -1.02, vHead.y) * smoothstep(-0.35, -0.2, vHead.z);
        vec3 plain = texture2D(face, vec2(0.5, 0.97)).rgb;
        diffuseColor.rgb *= mix(plain, texture2D(face, spot).rgb, front);`);
  };
  return material;
}

export function createAvatar({ gltf, hair: hairData, face }: AvatarAssets, shadows: boolean) {
  const mat = (roughness: number, color = '#ffffff') => new THREE.MeshStandardMaterial({ color, roughness, vertexColors: true });
  const materials = {
    face: new THREE.Material(), skin: new THREE.MeshPhysicalMaterial({ color: '#d19071', roughness: 0.57, vertexColors: true, sheen: 0.35, sheenRoughness: 0.5, sheenColor: '#a8442e' }), hair: mat(1, '#060505'),
    suit: mat(0.78), shirt: mat(0.6), trousers: mat(0.82), shoes: mat(0.32), soles: mat(0.7, '#e4e1da'),
  };

  const source = new Map<string, THREE.Mesh>();
  gltf.scene.traverse((o) => { if ((o as THREE.Mesh).isMesh) source.set(o.name, o as THREE.Mesh); });
  materials.hair.envMapIntensity = 0.15;
  const headMesh = source.get('head')!;
  headMesh.updateMatrix();
  face.colorSpace = THREE.SRGBColorSpace;
  face.anisotropy = 8;
  materials.face = faceMaterial(face, headMesh.matrix.clone());
  /** Quantised parts carry their own offset and scale, so each is wrapped before it is posed. */
  const part = (name: string) => {
    const mesh = source.get(name)!.clone();
    mesh.material = materials[PART_MATERIAL[name]];
    mesh.receiveShadow = shadows;
    // The collar's shadow on the neck reads as a blemish, so the shirt casts none.
    mesh.castShadow = shadows && name !== 'shirt';
    mesh.frustumCulled = false;
    const wrap = new THREE.Group();
    wrap.add(mesh);
    return wrap;
  };

  const root = new THREE.Group();
  const upperBody = new THREE.Group();
  const legs = new THREE.Group();
  root.add(upperBody, legs);
  legs.add(part('trousers'), part('shoes'), part('soles'));
  upperBody.add(part('jacket'), part('shirt'), part('neck'));

  const buttonMaterial = new THREE.MeshStandardMaterial({ color: '#1b1d20', roughness: 0.35 });
  for (const [y, z] of [[-2.86, 0.79], [-3.28, 0.8]]) {
    const button = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.03, 20), buttonMaterial);
    button.rotation.x = Math.PI / 2;
    button.position.set(0.14, y, z);
    upperBody.add(button);
  }

  /* Head: pivots at the base of the skull. */
  const headPivot = new THREE.Group();
  headPivot.position.set(0, -0.8, -0.14);
  const head = new THREE.Group();
  head.position.set(0, 0.95, 0.16);
  headPivot.scale.setScalar(HEAD);
  headPivot.add(head);
  upperBody.add(headPivot);
  const strands = createHair(hairData, shadows ? 1 : 2);
  head.add(part('head'), part('hair'), strands.mesh);

  const eyeWhite = new THREE.MeshStandardMaterial({ color: '#9d9189', roughness: 0.35 });
  const iris = new THREE.MeshStandardMaterial({ color: '#2a170e', roughness: 0.15 });
  const pupil = new THREE.MeshStandardMaterial({ color: '#050404', roughness: 0.08 });
  const lidMaterial = new THREE.MeshStandardMaterial({ color: '#b97a5e', roughness: 0.6 });
  const eyes = [1, -1].map((side) => {
    const socket = new THREE.Group();
    socket.position.set(EYE.x * side, EYE.y, EYE.z);
    const ball = new THREE.Group();
    ball.add(new THREE.Mesh(new THREE.SphereGeometry(EYE.r, 32, 24), eyeWhite));
    for (const [angle, scale, material] of [[0.47, 1.01, iris], [0.2, 1.018, pupil]] as const) {
      const cap = new THREE.Mesh(new THREE.SphereGeometry(EYE.r * scale, 32, 12, 0, Math.PI * 2, 0, angle), material);
      cap.rotation.x = Math.PI / 2;
      ball.add(cap);
    }
    const lid = new THREE.Mesh(new THREE.SphereGeometry(EYE.r * 1.045, 32, 16, 0, Math.PI * 2, 0, 1.45), lidMaterial);
    socket.add(ball, lid);
    head.add(socket);
    return { ball, lid };
  });

  const glasses = buildGlasses();
  glasses.group.position.set(0, 0.05, 0.845);
  glasses.group.rotation.x = 0.03;
  head.add(glasses.group);

  /* Arms. Index 0 is the avatar's right (x < 0), 1 the left, which is the same mesh mirrored. */
  const arms = [-1, 1].map((side) => {
    const make = (...names: string[]) => {
      const joint = new THREE.Group();
      const flip = new THREE.Group();
      flip.scale.x = -side;
      names.forEach((name) => flip.add(part(name)));
      joint.add(flip);
      upperBody.add(joint);
      return joint;
    };
    return { side, upper: make('upperArm'), fore: make('foreArm', 'cuff'), hand: make('hand'), shoulder: new THREE.Vector3(1.09 * side, -1.7, -0.1) };
  });
  const REST = [hand(-0.62, -3.12, 0.95, 0.05, 0.25), hand(0.62, -3.12, 0.95, 0.05, -0.25)];
  const TYPE = [hand(-0.42, -2.63, 1.72, 0.06, 0.12), hand(0.42, -2.63, 1.72, 0.06, -0.12)];

  /* The phone he picks up for the mobile chapter. */
  const phone = new THREE.Group();
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 1.558), new THREE.MeshBasicMaterial({ color: '#dfe9e6', toneMapped: false }));
  screen.position.z = 0.047;
  phone.add(screen);
  upperBody.add(phone);

  const wrist = new THREE.Vector3(), elbow = new THREE.Vector3(), dir = new THREE.Vector3(), bend = new THREE.Vector3();
  const ax = new THREE.Vector3(), ay = new THREE.Vector3(), az = new THREE.Vector3(), basis = new THREE.Matrix4();
  const rotation = new THREE.Quaternion(), turn = new THREE.Quaternion(), raise = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0));
  const UP = new THREE.Vector3(0, 1, 0), phonePosition = new THREE.Vector3();

  const aim = (joint: THREE.Object3D, from: THREE.Vector3, to: THREE.Vector3, front: THREE.Vector3) => {
    joint.position.copy(from);
    ay.copy(from).sub(to).normalize();
    az.copy(front).addScaledVector(ay, -front.dot(ay)).normalize();
    ax.crossVectors(ay, az);
    joint.quaternion.setFromRotationMatrix(basis.makeBasis(ax, ay, az));
  };

  let yaw = 0, pitch = 0, eyeYaw = 0, eyePitch = 0, tint = 1, tintTarget = 1, blink = 0, nextBlink = 2.2, again = false, cloth = -1;
  const suitColors = (['suit', 'shirt', 'trousers', 'shoes'] as const).map((key) => ({ key, dark: new THREE.Color(FABRIC.dark[key]), light: new THREE.Color(FABRIC.light[key]) }));

  return {
    root,
    screen,
    phone,
    hairLights: strands.lights,
    /** Smoked lenses for the dark theme, lighter ones for the light theme. */
    setShades(dark: boolean, animate: boolean) {
      tintTarget = dark ? 1 : 0;
      if (!animate) tint = tintTarget;
    },
    setCloth(light: number) {
      if (Math.abs(light - cloth) < 0.001) return;
      cloth = light;
      for (const { key, dark, light: pale } of suitColors) materials[key].color.lerpColors(dark, pale, light);
      buttonMaterial.color.set('#1b1d20').lerp(new THREE.Color('#7d6a58'), light);
    },
    update(f: AvatarFrame) {
      const { dt, idle } = f;
      tint = f.still ? tintTarget : damp(tint, tintTarget, 4, dt);
      glasses.lens.opacity = lerp(0.93, 1, tint);

      /* Breathing and head */
      const breath = Math.sin(idle * 1.5);
      upperBody.position.y = breath * 0.012;
      upperBody.rotation.x = f.typing * 0.05 + breath * 0.003;
      // The head turns a little and late; the eyes do the quick part of the work.
      const wantYaw = f.gaze.yaw + f.pointer.x * 0.3 * f.follow + Math.sin(idle * 0.31) * 0.022;
      const wantPitch = f.gaze.pitch - f.pointer.y * 0.13 * f.follow + Math.sin(idle * 0.47) * 0.01;
      yaw = f.still ? wantYaw : damp(yaw, wantYaw, 2.6, dt);
      pitch = f.still ? wantPitch : damp(pitch, wantPitch, 2.6, dt);
      headPivot.rotation.set(pitch, yaw, -yaw * 0.12 + Math.sin(idle * 0.27) * 0.008);

      /* Eyes lead the head */
      eyeYaw = damp(eyeYaw, clamp((wantYaw - yaw) * 1.3 + f.pointer.x * 0.16 * f.follow, -0.42, 0.42), 14, dt);
      eyePitch = damp(eyePitch, clamp((wantPitch - pitch) * 1.3 - f.pointer.y * 0.12 * f.follow, -0.3, 0.3), 14, dt);
      if (idle > nextBlink) { blink = 1; again = !again && Math.random() < 0.18; nextBlink = idle + (again ? 0.28 : 2.6 + Math.random() * 3.6); }
      blink = Math.max(0, blink - dt * 6.5);
      const shut = Math.sin(blink * Math.PI);
      for (const eye of eyes) {
        eye.ball.rotation.set(eyePitch, eyeYaw, 0);
        eye.lid.rotation.x = lerp(0.02 + eyePitch * 0.6, 0.66, shut);
      }

      /* Arms */
      arms.forEach((arm, i) => {
        const speed = idle * 9 + i * 2.1;
        const burst = smoothstep(Math.sin(idle * 1.3) + 0.4 * Math.sin(idle * 2.7), -1.1, -0.3);
        const tap = f.typing * burst;
        wrist.lerpVectors(REST[i].position, TYPE[i].position, f.typing);
        rotation.copy(REST[i].rotation).slerp(TYPE[i].rotation, f.typing);
        wrist.y += tap * 0.032 * Math.sin(speed);
        wrist.x += tap * 0.05 * Math.sin(speed * 0.31 + i);
        if (i === 1 && f.phone > 0) {
          const hold = smoothstep(f.phone, 0, 1);
          phonePosition.set(1.55, -2.05 + Math.sin(idle * 0.9) * 0.02, 1.95);
          wrist.lerp(phonePosition, hold);
          turn.setFromAxisAngle(UP, f.viewer).multiply(raise);
          rotation.slerp(turn, hold);
        }
        dir.copy(wrist).sub(arm.shoulder);
        const reachLength = Math.min(dir.length(), UPPER + FORE - 0.01);
        dir.normalize();
        wrist.copy(arm.shoulder).addScaledVector(dir, reachLength);
        const along = (UPPER ** 2 - FORE ** 2 + reachLength ** 2) / (2 * reachLength);
        bend.set(arm.side * 0.75, -1, -0.55).addScaledVector(dir, -(arm.side * 0.75 * dir.x - dir.y - 0.55 * dir.z)).normalize();
        elbow.copy(arm.shoulder).addScaledVector(dir, along).addScaledVector(bend, Math.sqrt(Math.max(0, UPPER ** 2 - along ** 2)));
        bend.negate();
        aim(arm.upper, arm.shoulder, elbow, bend);
        aim(arm.fore, elbow, wrist, bend);
        arm.hand.position.copy(wrist);
        arm.hand.quaternion.copy(rotation);
        if (i === 1) {
          phone.visible = f.phone > 0.02;
          phone.quaternion.setFromAxisAngle(UP, f.viewer);
          phone.position.set(-0.03, 0.62, 0.12).applyQuaternion(phone.quaternion).add(wrist);
          phone.scale.setScalar(smoothstep(f.phone, 0, 0.45) || 0.001);
        }
      });
      legs.visible = f.legs;
    },
  };
}

export type Avatar = ReturnType<typeof createAvatar>;
