import type { Metadata } from 'next';
import Link from 'next/link';
import { AdminNav } from '@/components/AdminNav';
import { getCurrentUser } from '@/lib/auth';

// Az admin felület soha ne kerüljön keresőbe (a robots.txt is tiltja, ez a második védővonal).
export const metadata: Metadata = { robots: { index: false, follow: false } };

// Admin keret (Shopify-szerű): sötét felső sáv, bal oldali menü, mellette a tartalom.
// A jogosultságot minden oldal maga ellenőrzi (requireAdmin); a keret csak megjelenítés.
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, profile } = await getCurrentUser();
  const isAdmin = !!profile?.is_admin;
  const who = profile?.full_name || user?.email || '';
  const initials = who
    .split(/[\s@.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');

  return (
    <div className="adm-shell">
      <header className="adm-top">
        <Link href="/admin" className="adm-top-logo">
          andormarcsi<span>.</span> <em>Admin</em>
        </Link>
        <div className="adm-top-right">
          <Link href="/" className="adm-top-link" target="_blank">Oldal megnyitása ↗</Link>
          {user && (
            <>
              <span className="adm-top-user" title={user.email ?? ''}>
                <span className="adm-avatar" aria-hidden="true">{initials || '•'}</span>
                <span className="adm-top-name">{who}</span>
              </span>
              <form action="/auth/signout" method="post">
                <button type="submit" className="adm-top-link adm-top-btn">Kilépés</button>
              </form>
            </>
          )}
        </div>
      </header>
      {isAdmin && <AdminNav />}
      <main className={isAdmin ? 'adm-main' : 'adm-main full'}>{children}</main>
    </div>
  );
}
