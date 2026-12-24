'use client';

import { useSyncExternalStore } from 'react';
import { FiPause, FiPlay } from 'react-icons/fi';

/** Shared switch for the page's looping motion: the avatar's idle movement. */
let paused = false;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function toggle() {
  paused = !paused;
  document.documentElement.dataset.motion = paused ? 'paused' : 'running';
  listeners.forEach((listener) => listener());
}

export function useMotionPaused(): boolean {
  return useSyncExternalStore(subscribe, () => paused, () => false);
}

/** Hidden for reduced motion, where nothing loops in the first place. */
export default function MotionToggle() {
  const isPaused = useMotionPaused();
  const Icon = isPaused ? FiPlay : FiPause;
  return (
    <button
      type="button"
      onClick={toggle}
      className="inline-flex min-h-11 items-center gap-2 font-medium text-text-secondary hover:text-accent motion-reduce:hidden"
    >
      <Icon aria-hidden="true" />
      {isPaused ? 'Play animation' : 'Pause animation'}
    </button>
  );
}
