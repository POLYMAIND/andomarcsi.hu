'use client';

import { useRef, useState } from 'react';

// PolySuli hero: az álló bemutatóvideó némán, ismétlődve fut; egy koppintással hanggal, elejéről indul.
export function PsHeroVideo({ src, poster }: { src: string; poster: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [sound, setSound] = useState(false);

  function withSound() {
    const v = ref.current;
    if (!v) return;
    v.muted = false;
    v.loop = false;
    v.currentTime = 0;
    v.controls = true;
    v.play().catch(() => {});
    setSound(true);
  }

  return (
    <div className="ps-phone">
      <video
        ref={ref}
        className="ps-phone-video"
        src={src}
        poster={poster}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        aria-label="PolySuli bemutató videó (1:37)"
      />
      {!sound && (
        <button type="button" className="ps-phone-sound" onClick={withSound}>
          <span className="ps-phone-play" aria-hidden="true">▶</span>
          Hanggal nézem · 1:37
        </button>
      )}
    </div>
  );
}
