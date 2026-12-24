'use client';

import { useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { identity } from '@/content/portfolio';

type Field = 'name' | 'email' | 'message';
type Errors = Partial<Record<Field, string>>;

function check(field: Field, value: string): string | undefined {
  const text = value.trim();
  if (field === 'name' && !text) return 'Add your name so I know who is writing.';
  if (field === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)) return 'Add an email address like you@example.com.';
  if (field === 'message' && !text) return 'Write a message first.';
  return undefined;
}

const FIELDS: Field[] = ['name', 'email', 'message'];

/** Fills in a message in the visitor's own email app. Nothing is sent from the site. */
export default function MailComposer() {
  const form = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [opened, setOpened] = useState(false);

  const recheck = (field: Field, value: string) => {
    if (errors[field]) setErrors((current) => ({ ...current, [field]: check(field, value) }));
  };

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const values = Object.fromEntries(FIELDS.map((field) => [field, String(data.get(field) ?? '')])) as Record<Field, string>;
    const found: Errors = {};
    for (const field of FIELDS) found[field] = check(field, values[field]);
    setErrors(found);
    const first = FIELDS.find((field) => found[field]);
    if (first) {
      setOpened(false);
      form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    const subject = `Portfolio contact from ${values.name.trim()}`;
    const body = `Name: ${values.name.trim()}\nEmail: ${values.email.trim()}\n\n${values.message.trim()}`;
    window.location.href = `mailto:${identity.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setOpened(true);
  };

  const describe = (field: Field) =>
    errors[field] ? { 'aria-invalid': true as const, 'aria-describedby': `${field}-error` } : {};
  const message = (field: Field) =>
    errors[field] ? (
      <p id={`${field}-error`} className="mt-1.5 text-danger">
        {errors[field]}
      </p>
    ) : null;

  return (
    <form ref={form} onSubmit={submit} noValidate className="panel p-6 sm:p-8">
      <h3 className="type-item">Write me an email</h3>
      <p className="mt-1 text-text-secondary">Your email app opens with this message filled in, ready for you to send.</p>
      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="mb-1.5 block text-[0.9375rem] font-medium">Name</label>
          <input id="name" name="name" type="text" autoComplete="name" required className="input-field" onChange={(e) => recheck('name', e.target.value)} {...describe('name')} />
          {message('name')}
        </div>
        <div>
          <label htmlFor="email" className="mb-1.5 block text-[0.9375rem] font-medium">Email</label>
          <input id="email" name="email" type="email" autoComplete="email" spellCheck={false} required className="input-field" onChange={(e) => recheck('email', e.target.value)} {...describe('email')} />
          {message('email')}
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="message" className="mb-1.5 block text-[0.9375rem] font-medium">Message</label>
          <textarea id="message" name="message" rows={5} required className="input-field resize-y" onChange={(e) => recheck('message', e.target.value)} {...describe('message')} />
          {message('message')}
        </div>
      </div>
      <button type="submit" className="btn btn-solid mt-6 w-full sm:w-auto">
        Open in my email app
      </button>
      <p role="status" className="mt-4 text-text-secondary">
        {opened ? `Your email app should be open. If it isn’t, write to ${identity.email}.` : ''}
      </p>
    </form>
  );
}
