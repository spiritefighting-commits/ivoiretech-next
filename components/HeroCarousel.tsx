"use client";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

// Bannière d'accueil qui défile toute seule (6 s), avec pause au survol,
// bouton pause, points de navigation et glissement du doigt sur mobile.
export function HeroCarousel({ slides, interval = 6000 }: { slides: ReactNode[]; interval?: number }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hover, setHover] = useState(false);
  const touch = useRef<number | null>(null);
  const n = slides.length;
  const go = useCallback((k: number) => setI(((k % n) + n) % n), [n]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPaused(true);
  }, []);
  useEffect(() => {
    if (paused || hover || n < 2) return;
    const t = setTimeout(() => go(i + 1), interval);
    return () => clearTimeout(t);
  }, [i, paused, hover, n, interval, go]);

  return (
    <section
      className="hero-brand relative overflow-hidden text-white"
      aria-roledescription="carrousel" aria-label="À la une"
      onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      onTouchStart={(e) => { touch.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        if (touch.current === null) return;
        const dx = e.changedTouches[0].clientX - touch.current;
        if (Math.abs(dx) > 50) go(i + (dx < 0 ? 1 : -1));
        touch.current = null;
      }}
    >
      <div className="flex transition-transform duration-700 ease-out" style={{ transform: `translateX(-${i * 100}%)` }}>
        {slides.map((s, k) => (
          <div key={k} className="w-full shrink-0" role="group" aria-roledescription="diapositive" aria-label={`${k + 1} sur ${n}`} aria-hidden={k !== i} inert={k !== i}>
            {s}
          </div>
        ))}
      </div>
      {n > 1 && (
        <div className="absolute inset-x-0 bottom-5 flex items-center justify-center gap-2">
          {slides.map((_, k) => (
            <button key={k} onClick={() => go(k)} aria-label={`Bannière ${k + 1}`} aria-current={k === i}
              className={`h-2.5 rounded-full transition-all ${k === i ? "w-8 bg-gradient-to-r from-sky to-leaf" : "w-2.5 bg-white/40 hover:bg-white/70"}`} />
          ))}
          <button onClick={() => setPaused((p) => !p)} aria-label={paused ? "Reprendre le défilement" : "Mettre en pause"}
            className="ml-2 grid h-7 w-7 place-items-center rounded-full bg-white/10 text-xs hover:bg-white/20">{paused ? "▶" : "❚❚"}</button>
        </div>
      )}
      <div className="kita h-2" aria-hidden="true" />
    </section>
  );
}
