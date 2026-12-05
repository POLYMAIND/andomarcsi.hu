'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

// Vízszintesen görgethető fejezetmenü: a szélén elhalványul, ha arra még van tartalom (jelzi, hogy görgethető).
// `cta`: egy kiemelt, másik oldalra vivő gomb a sor elején (pl. Ingyenes anyagok).
export function ScrollFadeNav({ items, className = 'ps-toc', label = 'Fejezetek', cta }: { items: readonly (readonly [string, string])[]; className?: string; label?: string; cta?: { href: string; text: string } }) {
  const ref = useRef<HTMLElement>(null);
  const [edges, setEdges] = useState({ left: false, right: false });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const max = el.scrollWidth - el.clientWidth;
      setEdges({ left: el.scrollLeft > 4, right: el.scrollLeft < max - 4 });
    };
    update();
    el.addEventListener('scroll', update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => {
      el.removeEventListener('scroll', update);
      ro.disconnect();
    };
  }, []);

  return (
    <nav ref={ref} className={className} aria-label={label} data-fade-left={edges.left || undefined} data-fade-right={edges.right || undefined}>
      {cta && <Link href={cta.href} className="ps-toc-cta">{cta.text}</Link>}
      {items.map(([href, text]) => <a key={href} href={href}>{text}</a>)}
    </nav>
  );
}
