import type { Metadata } from 'next';
import Link from 'next/link';
import PrintButton from './PrintButton';
import {
  aboutParagraphs,
  aboutStatement,
  achievements,
  certificates,
  education,
  experience,
  identity,
  learning,
  projects,
  skillCategories,
} from '@/content/portfolio';

export const metadata: Metadata = {
  title: `Résumé — ${identity.name} | ${identity.role}`,
  description: `Résumé of ${identity.name}, ${identity.role}. ${identity.tagline}`,
};

/**
 * Print-friendly résumé page. Every fact comes from src/content/portfolio.ts
 * (which is itself verbatim from the existing site components, plus the
 * 15-project audit of 2026-11-30). Nothing is invented: one internship,
 * two education entries, fifteen projects, and the learning items are
 * labelled "Currently learning".
 *
 * Printing: the toolbar is hidden on print and the sheet renders on a
 * plain white background with dark text.
 */
export default function ResumePage() {
  return (
    <main className="min-h-screen bg-neutral-950 px-4 py-8 text-neutral-900 sm:px-6 print:bg-white print:px-0 print:py-0">
      {/* Toolbar — screen only */}
      <div className="mx-auto mb-6 flex max-w-3xl flex-wrap items-center justify-between gap-3 print:hidden">
        <Link
          href="/"
          className="rounded-lg border border-neutral-700 px-4 py-2 text-sm font-medium text-neutral-200 transition-colors hover:border-emerald-400 hover:text-emerald-400"
        >
          ← Back to portfolio
        </Link>
        <PrintButton />
      </div>

      <article className="mx-auto max-w-3xl rounded-2xl bg-white px-6 py-10 shadow-xl sm:px-10 print:max-w-none print:rounded-none print:shadow-none">
        {/* ===== Header ===== */}
        <header className="border-b border-neutral-200 pb-6">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            {identity.name}
          </h1>
          <p className="mt-1 text-lg font-medium text-emerald-700">{identity.role}</p>
          <p className="mt-3 leading-relaxed text-neutral-600">{identity.tagline}</p>
          <p className="mt-3 text-sm font-medium text-emerald-700">
            {identity.availability}
          </p>
          <address className="mt-4 text-sm not-italic leading-relaxed text-neutral-700">
            <a className="text-emerald-700 underline" href={`mailto:${identity.email}`}>
              {identity.email}
            </a>
            {' · '}
            <a className="text-emerald-700 underline" href={`tel:${identity.phone.replace(/\s/g, '')}`}>
              {identity.phone}
            </a>
            {' · '}
            <a
              className="text-emerald-700 underline"
              href={identity.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              WhatsApp
            </a>
            {' · '}
            <a
              className="text-emerald-700 underline"
              href={identity.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              LinkedIn
            </a>
            {' · '}
            <a
              className="text-emerald-700 underline"
              href={identity.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub ({identity.githubUsername})
            </a>
          </address>
        </header>

        {/* ===== About ===== */}
        <section aria-labelledby="resume-about" className="mt-8">
          <h2 id="resume-about" className="text-xl font-bold tracking-tight">
            About
          </h2>
          <p className="mt-3 font-medium text-neutral-800">{aboutStatement}</p>
          {aboutParagraphs.map((paragraph) => (
            <p key={paragraph.slice(0, 24)} className="mt-3 leading-relaxed text-neutral-700">
              {paragraph}
            </p>
          ))}
        </section>

        {/* ===== Experience ===== */}
        <section aria-labelledby="resume-experience" className="mt-8">
          <h2 id="resume-experience" className="text-xl font-bold tracking-tight">
            Experience
          </h2>
          {experience.map((entry) => (
            <div key={entry.title} className="mt-4">
              <h3 className="text-base font-bold">{entry.title}</h3>
              <p className="text-sm font-medium text-neutral-700">
                {entry.company} · {entry.period} · {entry.duration}
              </p>
              <p className="mt-2 leading-relaxed text-neutral-700">{entry.description}</p>
              <p className="mt-2 text-sm text-neutral-600">
                <span className="font-semibold text-neutral-800">Technologies: </span>
                {entry.technologies.join(', ')}
              </p>
            </div>
          ))}
        </section>

        {/* ===== Education ===== */}
        <section aria-labelledby="resume-education" className="mt-8">
          <h2 id="resume-education" className="text-xl font-bold tracking-tight">
            Education
          </h2>
          <ul className="mt-4 space-y-3">
            {education.map((entry) => (
              <li key={entry.degree}>
                <h3 className="text-base font-bold">{entry.degree}</h3>
                <p className="text-sm text-neutral-700">
                  {entry.institution} · Score: {entry.score} · {entry.year}
                </p>
              </li>
            ))}
          </ul>
        </section>

        {/* ===== Projects ===== */}
        <section aria-labelledby="resume-projects" className="mt-8">
          <h2 id="resume-projects" className="text-xl font-bold tracking-tight">
            Projects
          </h2>
          <ul className="mt-4 space-y-5">
            {projects.map((project) => (
              <li key={project.id}>
                <h3 className="text-base font-bold">
                  {project.title}
                  <span className="font-medium text-neutral-600">
                    {' — '}
                    {project.subtitle}
                    {' · '}
                    {project.status}
                  </span>
                </h3>
                <p className="mt-1 leading-relaxed text-neutral-700">
                  {project.description}
                </p>
                <p className="mt-1 text-sm text-neutral-600">
                  <span className="font-semibold text-neutral-800">Tech: </span>
                  {project.tech.join(', ')}
                </p>
                <p className="mt-1 text-sm">
                  <a
                    className="text-emerald-700 underline"
                    href={project.github}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Source on GitHub
                  </a>
                  {project.live !== null && (
                    <>
                      {' · '}
                      <a
                        className="text-emerald-700 underline"
                        href={project.live}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Live demo
                      </a>
                    </>
                  )}
                </p>
              </li>
            ))}
          </ul>
        </section>

        {/* ===== Skills ===== */}
        <section aria-labelledby="resume-skills" className="mt-8">
          <h2 id="resume-skills" className="text-xl font-bold tracking-tight">
            Skills
          </h2>
          {skillCategories.map((category) => (
            <div key={category.title} className="mt-3">
              <h3 className="text-base font-bold">{category.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-neutral-700">
                {category.skills.join(', ')}
              </p>
            </div>
          ))}
          <div className="mt-4">
            <h3 className="text-base font-bold">Currently learning</h3>
            <ul className="mt-1 space-y-1 text-sm leading-relaxed text-neutral-700">
              {learning.map((item) => (
                <li key={item.name}>
                  <span className="font-semibold text-neutral-800">{item.name}:</span>{' '}
                  {item.note}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ===== Achievements ===== */}
        <section aria-labelledby="resume-achievements" className="mt-8">
          <h2 id="resume-achievements" className="text-xl font-bold tracking-tight">
            Achievements
          </h2>
          {achievements.map((group) => (
            <div key={group.title} className="mt-3">
              <h3 className="text-base font-bold">{group.title}</h3>
              <ul className="mt-1 list-disc space-y-1 pl-5 text-sm leading-relaxed text-neutral-700">
                {group.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </section>

        {/* ===== Certificates ===== */}
        <section aria-labelledby="resume-certificates" className="mt-8">
          <h2 id="resume-certificates" className="text-xl font-bold tracking-tight">
            Certificates
          </h2>
          <ul className="mt-3 space-y-2 text-sm leading-relaxed text-neutral-700">
            {certificates.map((certificate) => (
              <li key={certificate.id}>
                <span className="font-semibold text-neutral-800">
                  {certificate.title}
                </span>
                {' — '}
                {certificate.issuer}
              </li>
            ))}
          </ul>
        </section>
      </article>
    </main>
  );
}
