'use client';

import { useEffect, useRef, useState } from 'react';
import type { FormEvent, KeyboardEvent, ReactNode } from 'react';
import { identity } from '@/content/portfolio';

const external = { target: '_blank', rel: 'noopener noreferrer' };
const linkClass = 'text-[#7ce0c3] underline underline-offset-4 hover:text-[#c4f7e8] break-all';

const CHANNELS: { name: string; output: ReactNode }[] = [
  { name: 'email', output: <a className={linkClass} href={`mailto:${identity.email}`}>{identity.email}</a> },
  { name: 'whatsapp', output: <a className={linkClass} href={identity.whatsappUrl} {...external}>{identity.phone}</a> },
  { name: 'phone', output: <a className={linkClass} href={`tel:${identity.phone.replace(/\s/g, '')}`}>{identity.phone}</a> },
  { name: 'linkedin', output: <a className={linkClass} href={identity.linkedinUrl} {...external}>{identity.linkedinLabel}</a> },
  { name: 'github', output: <a className={linkClass} href={identity.githubUrl} {...external}>{identity.githubUsername}</a> },
];

const COMMANDS = ['help', 'contact', ...CHANNELS.map((channel) => channel.name), 'whoami', 'resume', 'clear'];

function ChannelList() {
  return (
    <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-5 gap-y-2.5">
      {CHANNELS.map((channel) => (
        <div key={channel.name} className="contents">
          <dt className="text-[#9db5b3]">{channel.name}</dt>
          <dd>{channel.output}</dd>
        </div>
      ))}
    </dl>
  );
}

function run(command: string): ReactNode {
  const channel = CHANNELS.find((item) => item.name === command);
  if (channel) return channel.output;
  switch (command) {
    case 'help':
      return <p>Commands: {COMMANDS.join(', ')}</p>;
    case 'contact':
      return <ChannelList />;
    case 'whoami':
      return (
        <p>
          {identity.name}. {identity.role}. {identity.availability}.
        </p>
      );
    case 'resume':
      return <a className={linkClass} href="/resume">Open my résumé</a>;
    default:
      return <p>There is no command called “{command}”. Type help to see the list.</p>;
  }
}

type Line = { id: number; command: string };

/** A small working terminal. Every channel is already printed, so typing is optional. */
export default function Terminal() {
  const [lines, setLines] = useState<Line[]>([{ id: 0, command: 'contact' }]);
  const [value, setValue] = useState('');
  const [recall, setRecall] = useState(0);
  const nextId = useRef(1);
  const screen = useRef<HTMLDivElement>(null);

  // Keep the newest output in view, scrolling only the terminal itself.
  useEffect(() => {
    if (lines.length > 1) screen.current?.scrollTo({ top: screen.current.scrollHeight });
  }, [lines]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const command = value.trim().toLowerCase().slice(0, 40);
    setValue('');
    setRecall(0);
    if (!command) return;
    if (command === 'clear') setLines([]);
    else setLines((current) => [...current.slice(-19), { id: nextId.current++, command }]);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
    e.preventDefault();
    const next = Math.min(Math.max(recall + (e.key === 'ArrowUp' ? 1 : -1), 0), lines.length);
    setRecall(next);
    setValue(next === 0 ? '' : lines[lines.length - next].command);
  };

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-[#24383f] bg-[#0a1317] font-mono text-[0.8rem] leading-relaxed text-[#eaf4f2] sm:text-sm">
      <div ref={screen} role="log" aria-label="Terminal output" tabIndex={0} className="max-h-[26rem] min-h-[19rem] flex-1 space-y-5 overflow-y-auto overscroll-contain p-5 focus-visible:outline-[#7ce0c3] sm:p-7">
        {lines.map((line) => (
          <div key={line.id}>
            <p className="mb-2.5">
              <span aria-hidden="true" className="text-[#ffb08a]">$ </span>
              {line.command}
            </p>
            {run(line.command)}
          </div>
        ))}
      </div>
      <form onSubmit={submit} className="flex items-center gap-3 border-t border-[#24383f] px-5 py-1.5 focus-within:border-[#7ce0c3] sm:px-7">
        <label htmlFor="terminal-command" className="text-[#ffb08a]">
          <span aria-hidden="true">$</span>
          <span className="sr-only">Terminal command</span>
        </label>
        <input
          id="terminal-command"
          name="command"
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Type help…"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          enterKeyHint="go"
          className="min-h-11 min-w-0 flex-1 bg-transparent text-base text-[#eaf4f2] caret-[#7ce0c3] outline-none placeholder:text-[#8fa6a5] sm:text-sm"
        />
        <button type="submit" className="min-h-11 px-2 font-semibold text-[#7ce0c3] hover:text-[#c4f7e8] focus-visible:outline-[#7ce0c3]">
          Run
        </button>
      </form>
    </div>
  );
}
