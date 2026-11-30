'use client';

import Section from './Section';
import { motion } from 'framer-motion';
import type { Variants } from 'framer-motion';
import { useState } from 'react';
import {
  FiMail,
  FiPhone,
  FiMessageCircle,
  FiGithub,
  FiLinkedin,
  FiSend,
  FiMail as FiMailOpen,
  FiExternalLink,
} from 'react-icons/fi';
import { EASE, VIEWPORT } from '../lib/motion';
import { identity } from '@/content/portfolio';

/** EASE from lib/motion.js, narrowed to the cubic-bezier tuple framer-motion types expect. */
const EASE_BEZIER = EASE as [number, number, number, number];
/** VIEWPORT from lib/motion.js, narrowed so `margin` satisfies framer-motion's MarginType. */
const VIEWPORT_ONCE = VIEWPORT as { once: true; margin: '-72px' };

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.65, ease: EASE_BEZIER } },
};

const stagger: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.09, delayChildren: 0.05 } },
};

const CONTACT_EMAIL = identity.email;

type FormState = { name: string; email: string; message: string };
type FormErrors = Partial<Record<keyof FormState, string>>;
type Touched = Partial<Record<keyof FormState, boolean>>;

export default function Contact() {
  const [formState, setFormState] = useState<FormState>({ name: '', email: '', message: '' });
  const [mailtoOpened, setMailtoOpened] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Touched>({});

  const validateEmail = (email: string) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  };

  const validateField = (name: keyof FormState, value: string): string => {
    if (!value.trim()) {
      return `${name.charAt(0).toUpperCase() + name.slice(1)} is required`;
    }
    if (name === 'email' && !validateEmail(value)) {
      return 'Please enter a valid email address';
    }
    return '';
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target as { name: keyof FormState; value: string };
    setFormState(prev => ({ ...prev, [name]: value }));

    if (touched[name]) {
      const error = validateField(name, value);
      setErrors(prev => ({ ...prev, [name]: error }));
    }
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target as { name: keyof FormState; value: string };
    setTouched(prev => ({ ...prev, [name]: true }));
    const error = validateField(name, value);
    setErrors(prev => ({ ...prev, [name]: error }));
  };

  // Honest submit: this site has no backend for the form, so it composes a
  // mailto: link and opens the visitor's own email app. Nothing is sent
  // from this site, and the status says so plainly.
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const newErrors: FormErrors = {
      name: validateField('name', formState.name),
      email: validateField('email', formState.email),
      message: validateField('message', formState.message),
    };

    setErrors(newErrors);
    setTouched({ name: true, email: true, message: true });

    if (Object.values(newErrors).some(error => error)) {
      return;
    }

    const subject = `Portfolio contact from ${formState.name.trim()}`;
    const body =
      `Name: ${formState.name.trim()}\n` +
      `Email: ${formState.email.trim()}\n\n` +
      formState.message.trim();
    window.location.href =
      `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setMailtoOpened(true);
  };

  const resetForm = () => {
    setMailtoOpened(false);
    setFormState({ name: '', email: '', message: '' });
    setErrors({});
    setTouched({});
  };

  // Contact details come from portfolio.ts — untouched values.
  const contactInfo = [
    {
      icon: <FiMail className="h-5 w-5" aria-hidden="true" />,
      title: 'Email',
      value: identity.email,
      link: `mailto:${identity.email}`,
    },
    {
      icon: <FiMessageCircle className="h-5 w-5" aria-hidden="true" />,
      title: 'WhatsApp',
      value: identity.phone,
      link: identity.whatsappUrl,
    },
    {
      icon: <FiPhone className="h-5 w-5" aria-hidden="true" />,
      title: 'Phone',
      value: identity.phone,
      link: `tel:${identity.phone.replace(/\s/g, '')}`,
    },
    {
      icon: <FiLinkedin className="h-5 w-5" aria-hidden="true" />,
      title: 'LinkedIn',
      value: identity.linkedinLabel,
      link: identity.linkedinUrl,
    },
    {
      icon: <FiGithub className="h-5 w-5" aria-hidden="true" />,
      title: 'GitHub',
      value: identity.githubUsername,
      link: identity.githubUrl,
    },
  ];

  const fieldError = (field: keyof FormState) => touched[field] && errors[field];

  return (
    <Section
      id="contact"
      overline="Contact"
      heading={
        <>
          Let&apos;s <span className="text-gradient">Connect</span>
        </>
      }
      subtitle="Have a project in mind? Whether you have a question, want to collaborate on a project, or just want to say hi — I will try my best to get back to you."
    >
      {/* Soft accent wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-accent/[0.04] via-transparent to-accent-secondary/[0.04]"
      />

      <div className="relative z-10 grid gap-12 lg:grid-cols-[2fr_3fr] lg:gap-16">
        {/* ===== Left: channels ===== */}
        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_ONCE}
        >
          <motion.ul variants={fadeUp} aria-label="Contact channels" className="space-y-2">
            {contactInfo.map(info => (
              <li key={info.title}>
                <a
                  href={info.link}
                  target={info.link.startsWith('http') ? '_blank' : '_self'}
                  rel={info.link.startsWith('http') ? 'noopener noreferrer' : undefined}
                  className="group flex min-h-[3.25rem] items-center gap-4 rounded-xl p-3 transition-colors duration-300 hover:bg-background-tertiary/60"
                >
                  <span className="glass flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-text-secondary transition-all duration-300 group-hover:scale-105 group-hover:text-accent">
                    {info.icon}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="mb-0.5 block text-xs font-medium text-text-secondary">
                      {info.title}
                    </span>
                    <span className="block truncate text-sm font-medium text-text transition-colors duration-300 group-hover:text-accent">
                      {info.value}
                    </span>
                  </span>
                  {/* External affordance for web links */}
                  {info.link.startsWith('http') && (
                    <FiExternalLink
                      aria-hidden="true"
                      className="h-3.5 w-3.5 shrink-0 text-text-secondary opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
                    />
                  )}
                </a>
              </li>
            ))}
          </motion.ul>
        </motion.div>

        {/* ===== Right: form ===== */}
        <motion.div
          initial={{ opacity: 0, y: 26 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT_ONCE}
          transition={{ duration: 0.7, delay: 0.15, ease: EASE_BEZIER }}
          className="glass-card rounded-2xl p-6 sm:p-8 md:p-9"
        >
          {mailtoOpened ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, ease: EASE_BEZIER }}
              className="flex flex-col items-center justify-center py-14 text-center"
              role="status"
            >
              <span className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-accent/10">
                <FiMailOpen className="h-8 w-8 text-accent" aria-hidden="true" />
              </span>
              <h3 className="mb-2 font-display text-2xl font-bold text-text">
                Your email app should now be open
              </h3>
              <p className="max-w-sm text-text-secondary">
                Your email app will open with the message ready to send — nothing is sent from
                this site. Just press send in your email app, and it will reach{' '}
                {CONTACT_EMAIL}.
              </p>
              <button
                type="button"
                onClick={resetForm}
                className="mt-8 inline-flex min-h-[3rem] items-center justify-center rounded-xl border border-border px-6 py-2.5 text-sm font-semibold text-text-secondary transition-colors duration-300 hover:border-accent/50 hover:text-accent"
              >
                Write another message
              </button>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit} noValidate={false} className="space-y-5">
              <p className="text-sm leading-relaxed text-text-secondary">
                This form opens your own email app with the message filled in — the site itself
                sends nothing.
              </p>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                {/* Name */}
                <div className="space-y-2">
                  <label htmlFor="name" className="block text-sm font-medium text-text-secondary">
                    Name <span className="text-danger" aria-hidden="true">*</span>
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formState.name}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    required
                    aria-invalid={fieldError('name') ? 'true' : undefined}
                    aria-describedby={fieldError('name') ? 'name-error' : undefined}
                    className={`input-field ${fieldError('name') ? 'border-danger focus:border-danger focus:shadow-none' : ''}`}
                    placeholder="Your name"
                    autoComplete="name"
                  />
                  {fieldError('name') && (
                    <motion.p
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                      id="name-error"
                      role="alert"
                      className="text-xs text-danger"
                    >
                      {errors.name}
                    </motion.p>
                  )}
                </div>

                {/* Email */}
                <div className="space-y-2">
                  <label htmlFor="email" className="block text-sm font-medium text-text-secondary">
                    Email <span className="text-danger" aria-hidden="true">*</span>
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formState.email}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    required
                    aria-invalid={fieldError('email') ? 'true' : undefined}
                    aria-describedby={fieldError('email') ? 'email-error' : undefined}
                    className={`input-field ${fieldError('email') ? 'border-danger focus:border-danger focus:shadow-none' : ''}`}
                    placeholder="you@example.com"
                    autoComplete="email"
                  />
                  {fieldError('email') && (
                    <motion.p
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                      id="email-error"
                      role="alert"
                      className="text-xs text-danger"
                    >
                      {errors.email}
                    </motion.p>
                  )}
                </div>
              </div>

              {/* Message */}
              <div className="space-y-2">
                <label htmlFor="message" className="block text-sm font-medium text-text-secondary">
                  Message <span className="text-danger" aria-hidden="true">*</span>
                </label>
                <textarea
                  id="message"
                  name="message"
                  rows={5}
                  value={formState.message}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  required
                  aria-invalid={fieldError('message') ? 'true' : undefined}
                  aria-describedby={fieldError('message') ? 'message-error' : undefined}
                  className={`input-field resize-none ${fieldError('message') ? 'border-danger focus:border-danger focus:shadow-none' : ''}`}
                  placeholder="Tell me about your project..."
                />
                {fieldError('message') && (
                  <motion.p
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                    id="message-error"
                    role="alert"
                    className="text-xs text-danger"
                  >
                    {errors.message}
                  </motion.p>
                )}
              </div>

              {/* Submit */}
              <motion.button
                type="submit"
                whileHover={{ scale: 1.015 }}
                whileTap={{ scale: 0.985 }}
                className="group inline-flex min-h-[3.25rem] w-full items-center justify-center gap-2 rounded-xl bg-accent px-10 py-3.5 font-semibold text-[#04211c] shadow-lg shadow-accent/20 transition-colors duration-300 hover:bg-accent-hover hover:shadow-accent/30 sm:w-auto"
              >
                Open in my email app
                <FiSend
                  className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </motion.button>
            </form>
          )}
        </motion.div>
      </div>
    </Section>
  );
}
