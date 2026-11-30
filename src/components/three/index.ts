/**
 * Barrel exports for the 3D stack scene (Direction B, "The Stack, In Depth").
 *
 * NOTE on code-splitting: StackHero lazy-loads StackScene via dynamic
 * import() so three.js / R3F stay out of the initial bundle. Import
 * StackHero directly from './StackHero' in page code; importing it
 * through this barrel may pull StackScene into the same chunk.
 */
export { default as StackScene } from './StackScene';
export type { StackSceneProps, StackLayerDef, StackCompanionDef, CameraViewpoint } from './StackScene';
export {
  STACK_LAYERS,
  STACK_COMPANIONS,
  DEVOPS_STEPS,
  CAMERA_VIEWPOINTS,
  STACK_ACCENT,
  STACK_ACCENT_HOVER,
  STACK_GOLD,
} from './StackScene';

export { default as StackHero, STACK_STORY } from './StackHero';
export type { StackHeroProps } from './StackHero';
