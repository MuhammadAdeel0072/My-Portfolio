import Shades from './Shades';
import { identity } from '@/content/portfolio';

const LINKS = [
  { name: 'GitHub', href: identity.githubUrl },
  { name: 'LinkedIn', href: identity.linkedinUrl },
  { name: 'WhatsApp', href: identity.whatsappUrl },
  { name: 'Email', href: `mailto:${identity.email}` },
  { name: 'Résumé', href: '/resume' },
];

export default function Footer() {
  return (
    <footer className="border-t border-border">
      <div className="wrap flex flex-col gap-6 py-10 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-3">
          <Shades className="w-9 shrink-0 text-accent" />
          <p>
            <span className="block font-semibold text-text">{identity.name}</span>
            <span className="block text-sm text-text-muted">{identity.role.replaceAll(' | ', ', ')}</span>
          </p>
        </div>
        <ul className="-mx-3 flex flex-wrap">
          {LINKS.map((link) => (
            <li key={link.name}>
              <a
                href={link.href}
                className="inline-flex min-h-11 items-center rounded-lg px-3 text-[0.9375rem] font-medium text-text-secondary transition-colors hover:text-accent"
                {...(link.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              >
                {link.name}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
