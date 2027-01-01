import { HIGGSFIELD_AFFILIATE_URL } from '@/lib/affiliate';

// Affiliate gomb. A reklámjelölés a gombbal együtt jár, külön nem használható.
export function HiggsfieldLink({ children, dark = false }: { children: React.ReactNode; dark?: boolean }) {
  return (
    <div className="stack" style={{ '--gap': '10px', alignItems: 'flex-start' } as React.CSSProperties}>
      {HIGGSFIELD_AFFILIATE_URL ? (
        <a className="btn amber" href={HIGGSFIELD_AFFILIATE_URL} target="_blank" rel="sponsored noopener" style={{ whiteSpace: 'normal' }}>{children}</a>
      ) : (
        <span className="btn amber" aria-disabled="true" style={{ whiteSpace: 'normal', cursor: 'default' }}>{children}</span>
      )}
      <p style={{ margin: 0, fontSize: 14, lineHeight: 1.5, maxWidth: 480, color: dark ? '#cfcad4' : 'var(--ink-3)' }}>
        <b>Reklám, affiliate link.</b> Ha ezen keresztül fizetsz elő a Higgsfieldre, jutalékot kapok utána.
      </p>
    </div>
  );
}
