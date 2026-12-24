import * as THREE from 'three';

/**
 * Hair as strands. scripts/avatar/strands.mjs grows them; here each one becomes a thin
 * ribbon that always faces the camera, shaded as a fibre (Kajiya-Kay) so highlights run
 * along the locks instead of sitting on a solid cap.
 */
const POINTS = 9;
const STRIDE = POINTS * 3 + 2;

const vertex = /* glsl */ `
attribute vec3 tangent;
attribute vec4 strand; // side, distance along the strand, width, depth in the hair
varying vec3 vTangent, vView, vNormal;
varying vec3 vStrand;
varying float vFine;
void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vec3 t = normalize(mat3(modelMatrix) * tangent);
  vec3 toEye = normalize(cameraPosition - world.xyz);
  float taper = mix(1.0, 0.25, smoothstep(0.55, 1.0, strand.y));
  world.xyz += normalize(cross(t, toEye)) * strand.x * strand.z * taper * length(modelMatrix[0].xyz);
  vFine = step(strand.z, 0.002);
  vTangent = t;
  vView = toEye;
  vNormal = normalize(mat3(modelMatrix) * (position - vec3(0.0, 0.2, -0.1)));
  vStrand = vec3(strand.x, strand.y, strand.w);
  gl_Position = projectionMatrix * viewMatrix * world;
}`;

const fragment = /* glsl */ `
uniform vec3 lightDir[3];
uniform vec3 lightColor[3];
uniform vec3 ambient, base;
varying vec3 vTangent, vView, vNormal;
varying vec3 vStrand;
varying float vFine;
float fibre(vec3 t, vec3 h, float power) {
  float d = dot(t, h);
  return smoothstep(-1.0, 0.0, d) * pow(max(0.0, 1.0 - d * d), power);
}
void main() {
  vec3 n = normalize(vNormal), v = normalize(vView);
  // Neighbouring strands catch the light at slightly different angles.
  vec3 t = normalize(vTangent + n * (vStrand.z - 0.5) * 0.35 + cross(vTangent, v) * vStrand.x * 0.25);
  // Brows, beard and sideburns are finer and browner than the hair on top.
  vec3 pigment = vFine > 0.5 ? base * 2.6 + vec3(0.006, 0.002, 0.0) : base;
  float open = mix(0.16, 1.0, vStrand.z) * mix(0.55, 1.0, smoothstep(0.0, 0.3, vStrand.y));
  vec3 color = pigment * ambient * open;
  for (int i = 0; i < 3; i++) {
    vec3 l = lightDir[i], h = normalize(l + v);
    float facing = smoothstep(-0.35, 0.75, dot(n, l));
    float along = sqrt(max(0.0, 1.0 - pow(dot(t, l), 2.0)));
    vec3 lit = pigment * along * 0.9 + vec3(0.05, 0.047, 0.05) * fibre(t, h, 80.0) + vec3(0.014, 0.0125, 0.0125) * fibre(normalize(t - n * 0.14), h, 14.0);
    color += lightColor[i] * lit * facing * open;
  }
  gl_FragColor = vec4(color, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export interface HairLights {
  directions: THREE.Vector3[];
  colors: THREE.Color[];
  ambient: THREE.Color;
}

/** Undoes the byte split and the point-to-point steps written by strands.mjs. */
export async function unpackHair(file: ArrayBuffer): Promise<Int16Array> {
  const stream = new Blob([file]).stream().pipeThrough(new DecompressionStream('gzip'));
  const bytes = new Uint8Array(await new Response(stream).arrayBuffer());
  const half = bytes.length / 2;
  const data = new Int16Array(half);
  for (let i = 0; i < half; i++) data[i] = bytes[i] | (bytes[half + i] << 8);
  for (let at = 0; at < half; at += STRIDE) for (let k = 3; k < POINTS * 3; k++) data[at + k] += data[at + k - 3];
  return data;
}

/** `keep` thins the hair out on small devices: 1 keeps every strand, 2 every other one. */
export function createHair(source: Int16Array, keep = 1) {
  const count = Math.floor(source.length / STRIDE / keep);
  const vertices = count * POINTS * 2;
  const position = new Float32Array(vertices * 3);
  const tangent = new Float32Array(vertices * 3);
  const strand = new Float32Array(vertices * 4);
  const index = new Uint32Array(count * (POINTS - 1) * 6);
  let v = 0;
  let e = 0;
  for (let s = 0; s < count; s++) {
    const at = s * keep * STRIDE;
    const width = (source[at + STRIDE - 2] / 100_000) * Math.sqrt(keep) * 0.5;
    const depth = source[at + STRIDE - 1] / 1000;
    for (let k = 0; k < POINTS; k++) {
      const p = at + k * 3, a = at + Math.max(0, k - 1) * 3, b = at + Math.min(POINTS - 1, k + 1) * 3;
      const tx = source[b] - source[a], ty = source[b + 1] - source[a + 1], tz = source[b + 2] - source[a + 2];
      const l = Math.hypot(tx, ty, tz) || 1;
      for (const side of [-1, 1]) {
        position.set([source[p] / 8000, source[p + 1] / 8000, source[p + 2] / 8000], v * 3);
        tangent.set([tx / l, ty / l, tz / l], v * 3);
        strand.set([side, k / (POINTS - 1), width, depth], v * 4);
        v++;
      }
      if (k < POINTS - 1) {
        const o = v - 2;
        index.set([o, o + 1, o + 2, o + 1, o + 3, o + 2], e);
        e += 6;
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(position, 3));
  geometry.setAttribute('tangent', new THREE.BufferAttribute(tangent, 3));
  geometry.setAttribute('strand', new THREE.BufferAttribute(strand, 4));
  geometry.setIndex(new THREE.BufferAttribute(index, 1));
  const lights: HairLights = {
    directions: [0, 1, 2].map(() => new THREE.Vector3(0, 1, 0)),
    colors: [0, 1, 2].map(() => new THREE.Color(0)),
    ambient: new THREE.Color(0),
  };
  const material = new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    side: THREE.DoubleSide,
    uniforms: {
      lightDir: { value: lights.directions },
      lightColor: { value: lights.colors },
      ambient: { value: lights.ambient },
      base: { value: new THREE.Color('#0b0908') },
    },
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false;
  return { mesh, lights };
}
