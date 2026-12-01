'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

// Mobilon (appszerű nézet) alul rögzített menüsáv. Asztali nézetben rejtve (CSS: .m-tabbar).
const TABS = [
  { href: '/', label: 'Főoldal', match: (p: string) => p === '/', icon: 'M3 11l9-7 9 7v9a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z' },
  { href: '/kurzusok', label: 'Tudástár', match: (p: string) => p.startsWith('/kurzusok'), icon: 'M4 5h16v14H4zM10 9l5 3-5 3z' },
  { href: '/polysuli', label: 'PolySuli', match: (p: string) => p.startsWith('/polysuli'), icon: 'M12 3l9 5-9 5-9-5 9-5zm-6 8v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5' },
];

export function MobileTabBar({ loggedIn }: { loggedIn: boolean }) {
  const path = usePathname() ?? '/';
  const account = loggedIn ? '/dashboard' : '/belepes';
  return (
    <>
      <nav className="m-tabbar" aria-label="Fő menü (mobil)">
        {TABS.map((t) => (
          <Link key={t.href} href={t.href} className={t.match(path) ? 'on' : undefined} aria-current={t.match(path) ? 'page' : undefined}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d={t.icon} /></svg>
            {t.label}
          </Link>
        ))}
        <Link href={account} className={path.startsWith('/dashboard') || path.startsWith('/belepes') ? 'on' : undefined}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c1.5-4 5-6 8-6s6.5 2 8 6" /></svg>
          {loggedIn ? 'Fiókom' : 'Belépés'}
        </Link>
      </nav>
    </>
  );
}
