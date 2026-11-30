import type { MetadataRoute } from 'next';

// Telepíthető webapp (PWA): telefonon a főoldal appként is megnyitható (teljes képernyő, saját ikon).
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'andormarcsi.hu – Claude kisvállalkozásoknak',
    short_name: 'andormarcsi',
    description: 'Claude kisvállalkozásoknak, kód nélkül.',
    lang: 'hu',
    start_url: '/',
    display: 'standalone',
    background_color: '#141216',
    theme_color: '#141216',
    icons: [
      { src: '/icon.png', sizes: '512x512', type: 'image/png' },
      { src: '/icon.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
