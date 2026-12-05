import { WORKSHOP_CODE_PROGRAMS_IN, WORKSHOP_DB_PREFIX } from '@/lib/workshops';
import { createClient } from '@/lib/supabase/server';
import { AdminNavLinks, type AdminNavGroup } from './AdminNavLinks';

// Az admin oldalak közös, csoportosított menüje. A számok a még nem kezelt jelentkezések (ezekkel van teendő).
export async function AdminNav() {
  const supabase = await createClient();
  const [{ count: mentorOpen }, { count: companyOpen }] = await Promise.all([
    supabase.from('mentor_applications').select('id', { count: 'exact', head: true }).is('handled_at', null),
    supabase.from('company_inquiries').select('id', { count: 'exact', head: true }).is('handled_at', null).not('program', 'in', WORKSHOP_CODE_PROGRAMS_IN).not('program', 'like', `${WORKSHOP_DB_PREFIX}%`),
  ]);

  const groups: AdminNavGroup[] = [
    { label: '', links: [{ href: '/admin', label: 'Áttekintés', icon: 'home', exact: true }, { href: '/admin/rendelesek', label: 'Rendelések', icon: 'orders' }] },
    {
      label: 'Bevétel',
      links: [
        { href: '/admin/celok', label: 'Célok', icon: 'target' },
        { href: '/admin/vasarlok', label: 'Vásárlók', icon: 'buyers' },
        { href: '/admin/elofizetok', label: 'Előfizetők', icon: 'subs' },
        { href: '/admin/szamlak', label: 'Számlák', icon: 'invoice' },
        { href: '/admin/kuponok', label: 'Kuponok', icon: 'coupon' },
      ],
    },
    {
      label: 'Érdeklődők',
      links: [
        { href: '/admin/mentor', label: 'Mentorprogram', icon: 'mentor', badge: mentorOpen ?? 0 },
        { href: '/admin/ceges', label: 'Vállalati sales', icon: 'company', badge: companyOpen ?? 0 },
        { href: '/admin/workshop', label: 'Workshop', icon: 'workshop' },
        { href: '/admin/hirlevel', label: 'Hírlevél', icon: 'mail' },
        { href: '/admin/letoltesek', label: 'Ingyenes anyagok', icon: 'download' },
        { href: '/admin/ertesitesek', label: 'Értesítési lista', icon: 'bell' },
        { href: '/admin/kapcsolatok', label: 'Kapcsolatok', icon: 'contacts' },
      ],
    },
    {
      label: 'Tartalom',
      links: [
        { href: '/admin#kurzusok', label: 'Kurzusok', icon: 'courses', match: '/admin/kurzusok' },
        { href: '/admin/velemenyek', label: 'Vélemények', icon: 'star' },
        { href: '/admin/kozosseg', label: 'Közösség', icon: 'chat' },
      ],
    },
    { label: 'Rendszer', links: [{ href: '/admin/polyos', label: 'PolyOS', icon: 'plug' }] },
  ];

  return <AdminNavLinks groups={groups} />;
}
