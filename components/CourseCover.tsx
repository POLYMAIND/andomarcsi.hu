import { existsSync } from 'fs';
import path from 'path';
import { getCoverMap } from '@/lib/covers';
import type { Course } from '@/lib/types';

// Kurzusborító (16:9, mint egy YouTube-bélyegkép). Sorrend: feltöltött kép (public/covers/<slug>.(webp|jpg|png)),
// az anyag videóborítója (lib/covers.ts), végül márkás, generált borító: nagy cím + korall pont + Marcsi feje (+ sorozatszám).
const EXTS = ['webp', 'jpg', 'jpeg', 'png'];
export function uploadedCover(slug: string): string | null {
  for (const e of EXTS) {
    if (existsSync(path.join(process.cwd(), 'public', 'covers', `${slug}.${e}`))) return `/covers/${slug}.${e}`;
  }
  return null;
}

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

// „Canva Kalauz 1. – Fedezd fel, mint egy gyerek” → sorozat: Canva Kalauz, szám: 1, cím: Fedezd fel, mint egy gyerek
export function coverParts(title: string) {
  const m = title.split(/\s[–—-]\s|:\s/);
  let series = m.length > 1 ? m[0].trim() : '';
  let hook = (m.length > 1 ? m.slice(1).join(' – ') : title).trim();
  let num = '';
  const n = series.match(/^(.*?)\s(\d+)\.?$/);
  if (n) {
    series = n[1];
    num = n[2];
  }
  hook = hook.charAt(0).toUpperCase() + hook.slice(1);
  return { series, num, hook };
}

export async function CourseCover({ course, badge }: { course: Course; badge?: string }) {
  const img = uploadedCover(course.slug) ?? (await getCoverMap()).get(course.id) ?? null;
  if (img) {
    return (
      <div className="cc-cover">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={img} alt="" className="cc-img" loading="lazy" />
      </div>
    );
  }
  const { series, num, hook } = coverParts(course.title);
  const h = hash(course.slug);
  const light = /canva/i.test(course.tool); // két „csatorna”: Claude sötét, Canva világos – szín nélkül
  const text = hook.replace(/[.!]$/, '');
  const len = text.length;
  const cut = Math.max(text.lastIndexOf(' '), text.lastIndexOf('-')) + 1; // az utolsó szó a ponttal együtt nem törhet el
  const head = text.slice(0, cut);
  const last = text.slice(cut);
  const fs = len <= 12 ? 10.5 : len <= 20 ? 8.6 : len <= 30 ? 7.2 : len <= 42 ? 6.2 : 5.4;
  const tilt = ((h % 9) - 4) * 1.2;
  const label = [series && series.toLowerCase().includes(course.tool.toLowerCase()) ? series : course.tool, series && !series.toLowerCase().includes(course.tool.toLowerCase()) ? series : '', course.level].filter(Boolean).join(' · ');

  return (
    <div className={`cc-cover cc-gen${light ? ' cc-light' : ''}`} aria-hidden="true">
      {num && <span className="cc-num">{num}</span>}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/marcsi-fej.webp" alt="" className="cc-head" loading="lazy" style={{ transform: `rotate(${tilt}deg)` }} />
      <span className="cc-top">
        <span className="cc-label">{label}</span>
        {badge && <span className="cc-badge">{badge}</span>}
      </span>
      <span className="cc-hook" style={{ fontSize: `${fs}cqw` }}>
        {head}
        <span style={{ whiteSpace: 'nowrap' }}>
          {last}
          <i className="cc-dot" />
        </span>
      </span>
    </div>
  );
}
