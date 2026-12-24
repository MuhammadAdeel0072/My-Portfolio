/** The site's mark: a pair of rimless shades. Lens paths are shared with the loading screen. */
export const LENS = 'M8 6H48Q56 6 55 14L52.5 30Q51 38 43 38H18Q9 38 7 30L3 13Q2 6 8 6Z';

export default function Shades({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 132 44" className={className} aria-hidden="true" fill="currentColor">
      <path d={LENS} />
      <path d={LENS} transform="matrix(-1 0 0 1 132 0)" />
      <path d="M44 1.5H88V4.5H44ZM54 11Q66 6 78 11V14.5Q66 10 54 14.5Z" />
    </svg>
  );
}
