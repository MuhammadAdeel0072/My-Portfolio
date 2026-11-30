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
      className="rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 print:hidden"
    >
      Download résumé (Print / Save as PDF)
    </button>
  );
}
