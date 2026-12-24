'use client';

import { useId, useState } from 'react';
import type { ShowcaseStep } from '@/content/portfolio';

/** A workflow drawn as stops on one line. Choosing a node explains that step. */
export default function FlowSteps({ label, steps }: { label: string; steps: ShowcaseStep[] }) {
  const [current, setCurrent] = useState(0);
  const panelId = useId();

  return (
    <div>
      <h4 className="type-item">{label}</h4>
      <ol className="mt-5 grid grid-cols-4 gap-y-3 sm:flex">
        {steps.map((step, i) => {
          const reached = i <= current;
          return (
            <li key={step.name} className="relative min-w-0 flex-1">
              {i > 0 ? (
                <span
                  aria-hidden="true"
                  className={`absolute right-1/2 top-[1.1rem] h-0.5 w-full transition-colors duration-300 ${i % 4 === 0 ? 'hidden sm:block' : ''} ${reached ? 'bg-accent' : 'bg-border-strong'}`}
                />
              ) : null}
              <button
                type="button"
                aria-pressed={i === current}
                aria-controls={panelId}
                onClick={() => setCurrent(i)}
                className="group relative z-10 flex w-full flex-col items-center gap-2 rounded py-2.5"
              >
                <span
                  aria-hidden="true"
                  className={`h-4 w-4 rounded-full border-[3px] transition-colors duration-300 ${
                    i === current
                      ? 'border-accent bg-accent'
                      : reached
                        ? 'border-accent bg-background-secondary'
                        : 'border-text-muted bg-background-secondary group-hover:border-accent'
                  }`}
                />
                <span className={`text-sm ${i === current ? 'font-semibold text-text' : 'font-medium text-text-secondary group-hover:text-text'}`}>
                  {step.name}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      <p id={panelId} aria-live="polite" className="mt-3 min-h-[4.875rem] leading-relaxed text-text-secondary sm:min-h-[3.25rem]">
        {steps[current].detail}
      </p>
    </div>
  );
}
