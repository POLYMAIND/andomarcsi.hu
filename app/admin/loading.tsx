// Admin oldalváltáskor azonnal megjelenik (a menü marad), amíg az adatok töltődnek.
export default function AdminLoading() {
  return (
    <div className="page adm" aria-busy="true" aria-label="Betöltés…">
      <div className="adm-loading">
        <span className="l-title" />
        <span className="l-kpis" />
        <span className="l-card" />
      </div>
    </div>
  );
}
