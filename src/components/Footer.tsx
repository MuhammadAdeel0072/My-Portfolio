'use client';

import { FiGithub, FiLinkedin, FiMail } from 'react-icons/fi';
import { motion } from 'framer-motion';
import type { Variants } from 'framer-motion';
import { identity } from '@/content/portfolio';
import { EASE, VIEWPORT } from '../lib/motion';

/** EASE from lib/motion.js, narrowed to the cubic-bezier tuple framer-motion types expect. */
const EASE_BEZIER = EASE as [number, number, number, number];
/** VIEWPORT from lib/motion.js, narrowed so `margin` satisfies framer-motion's MarginType. */
const VIEWPORT_ONCE = VIEWPORT as { once: true; margin: '-72px' };

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.65, ease: EASE_BEZIER } },
};

const stagger: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.09, delayChildren: 0.05 } },
};

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative mt-auto border-t border-border bg-background" aria-label="Footer">
      {/* Gradient hairline */}
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-px overflow-hidden">
        <div className="h-full w-full bg-gradient-to-r from-accent/60 via-accent-secondary/50 to-accent/60" />
      </div>

      <motion.div
        variants={stagger}
        initial="hidden"
        whileInView="visible"
        viewport={VIEWPORT_ONCE}
        className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-14 lg:px-8"
      >
        <div className="flex flex-col items-center text-center">
          {/* Brand */}
          <motion.div variants={fadeUp} className="mb-7">
            <p className="mb-2.5 font-display text-3xl font-bold tracking-tight text-text sm:text-4xl">
              {identity.name}
            </p>
            <p className="mx-auto max-w-md text-sm text-text-secondary sm:text-base">
              Building scalable and user-focused applications.
            </p>
          </motion.div>

          {/* Socials */}
          <motion.ul variants={fadeUp} className="mb-8 flex items-center gap-3.5" aria-label="Social profiles">
            {[
              { href: identity.githubUrl, icon: <FiGithub className="h-5 w-5" aria-hidden="true" />, label: 'GitHub' },
              { href: identity.linkedinUrl, icon: <FiLinkedin className="h-5 w-5" aria-hidden="true" />, label: 'LinkedIn' },
              { href: `mailto:${identity.email}`, icon: <FiMail className="h-5 w-5" aria-hidden="true" />, label: 'Email' },
            ].map(social => (
              <li key={social.label}>
                <motion.a
                  href={social.href}
                  target={social.href.startsWith('http') ? '_blank' : undefined}
                  rel={social.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                  whileHover={{ y: -3 }}
                  transition={{ duration: 0.25 }}
                  className="glass flex h-11 w-11 items-center justify-center rounded-full border border-border text-text-secondary transition-colors duration-300 hover:border-accent/40 hover:text-accent"
                  aria-label={social.label}
                >
                  {social.icon}
                </motion.a>
              </li>
            ))}
          </motion.ul>

          {/* Section links */}
          <motion.nav
            variants={fadeUp}
            aria-label="Footer navigation"
            className="mb-8 flex flex-wrap items-center justify-center gap-x-7 gap-y-3"
          >
            {[
              { name: 'About', href: '#about' },
              { name: 'Experience', href: '#experience' },
              { name: 'Projects', href: '#projects' },
              { name: 'Stack', href: '#stack' },
              { name: 'Certificates', href: '#certificates' },
              { name: 'Contact', href: '#contact' },
              { name: 'Résumé', href: '/resume' },
            ].map(link => (
              <a
                key={link.name}
                href={link.href}
                className="group relative text-sm font-medium text-text-secondary transition-colors duration-300 hover:text-accent"
              >
                {link.name}
                <span
                  aria-hidden="true"
                  className="absolute -bottom-1 left-0 h-px w-0 bg-accent transition-[width] duration-300 group-hover:w-full"
                />
              </a>
            ))}
          </motion.nav>

          {/* Legal */}
          <motion.div
            variants={fadeUp}
            className="w-full max-w-md border-t border-border pt-7"
          >
            <p className="font-mono text-xs text-text-secondary">
              &copy; {currentYear} {identity.name}. All rights reserved.
            </p>
            <p className="mt-2 font-mono text-xs text-text-secondary">
              Built with Next.js
            </p>
          </motion.div>
        </div>
      </motion.div>
    </footer>
  );
}
