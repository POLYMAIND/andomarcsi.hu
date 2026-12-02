'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export type AdminNavLink = { href: string; label: string; badge?: number; exact?: boolean; match?: string };
export type AdminNavGroup = { label: string; links: AdminNavLink[] };

export function AdminNavLinks({ groups }: { groups: AdminNavGroup[] }) {
  const path = usePathname();
  const active = (l: AdminNavLink) => {
    const base = l.match ?? l.href.split('#')[0];
    return l.exact ? path === base : path === base || path.startsWith(`${base}/`);
  };
  return (
    <nav className="adm-nav" aria-label="Admin menü">
      {groups.map((g, gi) => (
        <div key={gi} className="adm-nav-group">
          {g.label && <span className="adm-nav-label">{g.label}</span>}
          <div className="adm-nav-links">
            {g.links.map((l) => (
              <Link key={l.href} href={l.href} className={`adm-nav-link${active(l) ? ' on' : ''}`} aria-current={active(l) ? 'page' : undefined}>
                {l.label}
                {!!l.badge && <span className="adm-badge" title={`${l.badge} kezeletlen`}>{l.badge}</span>}
              </Link>
            ))}
          </div>
        </div>
      ))}
    </nav>
  );
}
