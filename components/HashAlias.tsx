'use client';

import { useEffect } from 'react';

// Külső oldalakon (pl. a polymaind.hu PolySuli-oldalán) használt régi horgonyok → a mostani szakaszok vagy aloldalak.
// A keresési rész (utm_…) megmarad, így az átirányítás után is látszik, honnan jött a látogató.
const ALIAS: Record<string, string> = {
  ingyenes: '#anyagok',
  'skill-anyagok': '#anyagok',
  tagsag: '#csomagok',
  teszt: '#piramis',
  zsebcsomagok: '/polysuli/zsebcsomagok',
  'skill-modul': '/kurzusok/skill-modul',
  mentor: '/mentorprogram',
};

export function HashAlias() {
  useEffect(() => {
    function go() {
      const hash = decodeURIComponent(location.hash.slice(1));
      if (!hash) return;
      const to = ALIAS[hash];
      if (to && !to.startsWith('#')) {
        location.replace(to + location.search);
        return;
      }
      if (to) history.replaceState(null, '', location.pathname + location.search + to);
      const el = document.getElementById(to ? to.slice(1) : hash);
      if (!el) return;
      // Az oktatási piramis lenyitható blokk: ha rá vagy egy szintjére (#szint-1…3) mutat a link, nyíljon ki.
      const box = el.closest('details');
      if (box && !box.open) box.open = true;
      else if (!to) return;
      requestAnimationFrame(() => el.scrollIntoView({ block: 'start' }));
    }
    go();
    window.addEventListener('hashchange', go);
    return () => window.removeEventListener('hashchange', go);
  }, []);
  return null;
}
