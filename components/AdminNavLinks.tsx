'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export type AdminIcon =
  | 'home' | 'orders' | 'buyers' | 'subs' | 'invoice' | 'coupon' | 'mentor' | 'company' | 'mail' | 'download' | 'bell' | 'contacts'
  | 'courses' | 'star' | 'chat' | 'plug' | 'workshop' | 'target';
export type AdminNavLink = { href: string; label: string; icon: AdminIcon; badge?: number; exact?: boolean; match?: string };
export type AdminNavGroup = { label: string; links: AdminNavLink[] };

// Egyszerű vonalas ikonok (24×24, stroke), hogy ne kelljen ikonkönyvtár.
const PATHS: Record<AdminIcon, string> = {
  home: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z',
  orders: 'M6 3h12l2 4v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7zM4 7h16M9 11h6',
  buyers: 'M16 19v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1M9 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6M22 19v-1a4 4 0 0 0-3-3.9M16 4.1a3 3 0 0 1 0 5.8',
  subs: 'M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3',
  invoice: 'M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8zM14 3v5h5M9 13h6M9 17h6',
  coupon: 'M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8M7.5 7.5h.01',
  mentor: 'M12 3 2 8l10 5 10-5zM6 10.5V16c0 1.7 2.7 3 6 3s6-1.3 6-3v-5.5',
  company: 'M4 21V5a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v16M15 9h4a1 1 0 0 1 1 1v11M3 21h18M8 8h3M8 12h3M8 16h3',
  mail: 'M3 5h18v14H3zM3 6l9 7 9-7',
  download: 'M12 3v12M7 10l5 5 5-5M4 19h16',
  bell: 'M18 8a6 6 0 1 0-12 0c0 7-3 8-3 8h18s-3-1-3-8M13.7 20a2 2 0 0 1-3.4 0',
  contacts: 'M4 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H4zM11 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5M7 17c.6-1.8 2.2-3 4-3s3.4 1.2 4 3M19 8h2M19 12h2M19 16h2',
  courses: 'M4 19.5V5a2 2 0 0 1 2-2h14v15H6a2 2 0 0 0-2 2 2 2 0 0 0 2 2h14',
  star: 'm12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z',
  chat: 'M21 12a8 8 0 0 1-11.6 7.1L3 21l1.9-6.4A8 8 0 1 1 21 12',
  plug: 'M9 2v6M15 2v6M6 8h12v3a6 6 0 0 1-12 0zM12 17v5',
  workshop: 'M4 5h16v16H4zM4 10h16M8 3v4M16 3v4M8 14h3M8 17h6',
  target: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8M12 12h.01',
};

function Icon({ name }: { name: AdminIcon }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}

export function AdminNavLinks({ groups }: { groups: AdminNavGroup[] }) {
  const path = usePathname();
  const active = (l: AdminNavLink) => {
    const base = l.match ?? l.href.split('#')[0];
    return l.exact ? path === base : path === base || path.startsWith(`${base}/`);
  };
  return (
    <nav className="adm-side" aria-label="Admin menü">
      {groups.map((g, gi) => (
        <div key={gi} className="adm-side-group">
          {g.label && <span className="adm-side-label">{g.label}</span>}
          {g.links.map((l) => (
            <Link key={l.href} href={l.href} className={`adm-side-link${active(l) ? ' on' : ''}`} aria-current={active(l) ? 'page' : undefined}>
              <Icon name={l.icon} />
              <span className="adm-side-text">{l.label}</span>
              {!!l.badge && <span className="adm-badge" title={`${l.badge} kezeletlen`}>{l.badge}</span>}
            </Link>
          ))}
        </div>
      ))}
    </nav>
  );
}
