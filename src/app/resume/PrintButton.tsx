'use client';

/**
 * Print button for the résumé page. Opens the browser print dialog so
 * the visitor can print or "Save as PDF". No PDF file is generated and
 * no fake download link is offered.
 */
export default function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="rounded-xl bg-[#7ce0c3] px-6 py-3 text-sm font-semibold text-[#06201a] shadow-sm transition-colors hover:bg-[#a6efd9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7ce0c3] print:hidden"
    >
      Download résumé (Print / Save as PDF)
    </button>
  );
}
