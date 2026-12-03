// Foglalt helyek sávja: egy kocka = egy hely. A minimum létszámig narancs, utána zöld; a minimum helyét egy jel mutatja.
export function SeatBar({ seats, seated, min }: { seats: number; seated: number; min: number }) {
  const tone = seated >= min ? 'go' : 'low';
  return (
    <span className={`ws-seats t-${tone}`} style={{ gridTemplateColumns: `repeat(${seats}, 1fr)` }} aria-hidden="true">
      {Array.from({ length: seats }, (_, i) => (
        <i key={i} className={`${i < seated ? 'on' : ''}${i === min - 1 ? ' min' : ''}`} />
      ))}
    </span>
  );
}
