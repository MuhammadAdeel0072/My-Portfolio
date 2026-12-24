/**
 * The one piece of state shared by the scroll triggers (which write it) and the
 * 3D scene (which reads it every frame). Kept outside React so scrolling never renders.
 */
export const journey = {
  /** 0 hero, 1 about, 2 web, 3 desktop, 4 mobile. Fractions are camera moves in between. */
  shot: 0,
  /** Set once the loading screen has cleared. */
  started: false,
  light: false,
};

export const INTRO_DONE = 'intro:done';
export const STAGE_PROGRESS = 'stage:progress';

/** Tell the loading screen how far the scene has come, from 0 to 1. */
export function reportProgress(value: number) {
  window.dispatchEvent(new CustomEvent(STAGE_PROGRESS, { detail: value }));
}
