'use client';

import { useRef, useState } from 'react';
import { FiExternalLink, FiX } from 'react-icons/fi';
import Section from './Section';
import { certificates } from '@/content/portfolio';
import type { Certificate } from '@/content/portfolio';

/** encodeURI leaves "+" alone, but servers here only find "C++ Advance.pdf" when it is encoded. */
const fileUrl = (file: string) => encodeURI(file).replaceAll('+', '%2B');

export default function Certificates() {
  const [selected, setSelected] = useState<Certificate | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const open = (certificate: Certificate) => {
    setSelected(certificate);
    dialogRef.current?.showModal();
  };

  return (
    <Section id="certificates" heading="Certificates" intro="Courses in programming, databases and business. Each one opens as a PDF.">
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {certificates.map((certificate) => (
          <li key={certificate.id} data-reveal>
            <a
              href={fileUrl(certificate.file)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => {
                // Large screens preview in place; phones and modified clicks open the PDF itself.
                if (e.metaKey || e.ctrlKey || e.shiftKey || !window.matchMedia('(min-width: 48rem)').matches) return;
                e.preventDefault();
                open(certificate);
              }}
              className="panel panel-hover flex h-full flex-col p-5"
            >
              <span className="type-item text-text">{certificate.title}</span>
              <span className="mt-0.5 text-[0.9375rem] text-text-secondary">{certificate.issuer}</span>
              <span className="mb-5 mt-3 text-[0.9375rem] leading-relaxed text-text-muted">{certificate.description}</span>
              <span className="link mt-auto self-start text-[0.9375rem] font-medium">View certificate</span>
            </a>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        aria-labelledby="certificate-title"
        onClose={() => setSelected(null)}
        onClick={(e) => {
          if (e.target === dialogRef.current) dialogRef.current?.close();
        }}
        className="m-auto h-[86vh] w-[min(64rem,92vw)] max-w-none overscroll-contain rounded-2xl border border-border bg-background-secondary p-0 text-text backdrop:bg-black/75"
      >
        {selected ? (
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between gap-4 p-4 pl-6">
              <div className="min-w-0">
                <h3 id="certificate-title" className="type-item truncate">
                  {selected.title}
                </h3>
                <p className="text-text-secondary">{selected.issuer}</p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <a href={fileUrl(selected.file)} target="_blank" rel="noopener noreferrer" className="link inline-flex min-h-11 items-center gap-2 px-3">
                  <FiExternalLink aria-hidden="true" />
                  Open the PDF
                </a>
                <button
                  type="button"
                  onClick={() => dialogRef.current?.close()}
                  aria-label="Close certificate"
                  className="flex h-11 w-11 items-center justify-center rounded hover:text-accent"
                >
                  <FiX className="h-6 w-6" aria-hidden="true" />
                </button>
              </div>
            </div>
            <iframe
              src={`${fileUrl(selected.file)}#toolbar=0&navpanes=0`}
              title={`${selected.title}, ${selected.issuer}`}
              className="min-h-0 w-full flex-1 border-0 bg-white"
            />
          </div>
        ) : null}
      </dialog>
    </Section>
  );
}
