import { createClient } from '@/lib/supabase/server';
import { AdminNavLinks, type AdminNavGroup } from './AdminNavLinks';

// Az admin oldalak közös, csoportosított menüje. A számok a még nem kezelt jelentkezések (ezekkel van teendő).
export async function AdminNav() {
  const supabase = await createClient();
  const [{ count: mentorOpen }, { count: companyOpen }] = await Promise.all([
    supabase.from('mentor_applications').select('id', { count: 'exact', head: true }).is('handled_at', null),
    supabase.from('company_inquiries').select('id', { count: 'exact', head: true }).is('handled_at', null),
  ]);

  const groups: AdminNavGroup[] = [
    { label: '', links: [{ href: '/admin', label: 'Áttekintés', exact: true }] },
    {
      label: 'Bevétel',
      links: [
        { href: '/admin/vasarlok', label: 'Vásárlók' },
        { href: '/admin/elofizetok', label: 'Előfizetők' },
        { href: '/admin/szamlak', label: 'Számlák' },
        { href: '/admin/kuponok', label: 'Kuponok' },
      ],
    },
    {
      label: 'Érdeklődők',
      links: [
        { href: '/admin/mentor', label: 'Mentor', badge: mentorOpen ?? 0 },
        { href: '/admin/ceges', label: 'Vállalati', badge: companyOpen ?? 0 },
        { href: '/admin/hirlevel', label: 'Hírlevél' },
        { href: '/admin/letoltesek', label: 'Ingyenes anyagok' },
        { href: '/admin/ertesitesek', label: 'Értesítési lista' },
        { href: '/admin/kapcsolatok', label: 'Kapcsolatok' },
      ],
    },
    {
      label: 'Tartalom',
      links: [
        { href: '/admin#kurzusok', label: 'Kurzusok', match: '/admin/kurzusok' },
        { href: '/admin/velemenyek', label: 'Vélemények' },
        { href: '/admin/kozosseg', label: 'Közösség' },
      ],
    },
    { label: 'Rendszer', links: [{ href: '/admin/polyos', label: 'PolyOS' }] },
  ];

  return <AdminNavLinks groups={groups} />;
}
