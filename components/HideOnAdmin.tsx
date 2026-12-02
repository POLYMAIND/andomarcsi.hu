'use client';

import { usePathname } from 'next/navigation';

// A nyilvános lábléc (hírlevél-feliratkozás, menü) az admin felületen nem kell.
export function HideOnAdmin({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  return path === '/admin' || path.startsWith('/admin/') ? null : <>{children}</>;
}
