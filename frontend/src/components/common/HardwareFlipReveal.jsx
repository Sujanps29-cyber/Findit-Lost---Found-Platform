import { useEffect, useState } from 'react';

/**
 * Architectural 3D hinged tiles mirroring the mechanical dark-obsidian console grid
 * unfolding from pitch black in the reference hardware transition video.
 */
const CONSOLE_TILES = [
  { id: 'side-top', area: 'col-span-3 row-span-2', delay: '0ms', dial: false },
  { id: 'side-mid', area: 'col-span-3 row-span-4', delay: '70ms', dial: false },
  { id: 'cmd-deck', area: 'col-span-9 row-span-2', delay: '35ms', dial: true },
  { id: 'kpi-1', area: 'col-span-3 sm:col-span-2 row-span-1', delay: '110ms', dial: false },
  { id: 'kpi-2', area: 'col-span-3 sm:col-span-2 row-span-1', delay: '155ms', dial: false },
  { id: 'kpi-3', area: 'col-span-3 sm:col-span-2 row-span-1', delay: '200ms', dial: false },
  { id: 'kpi-4', area: 'col-span-3 sm:col-span-3 row-span-1', delay: '245ms', dial: false },
  { id: 'telemetry', area: 'col-span-9 sm:col-span-5 row-span-2', delay: '230ms', dial: true },
  { id: 'alerts', area: 'col-span-9 sm:col-span-4 row-span-2', delay: '285ms', dial: false },
  { id: 'registry', area: 'col-span-9 row-span-1', delay: '330ms', dial: false },
];

export const HardwareFlipReveal = ({ active, onComplete }) => {
  const [phase, setPhase] = useState('blank'); // 'blank' | 'unfold' | 'dissolve'

  useEffect(() => {
    if (!active) {
      setPhase('blank');
      return undefined;
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // 1. Immediate pure-black blank stage (0-240ms)
    // 2. 3D hinged dark-obsidian hardware panels unfold & lock open (240-1180ms)
    // 3. Smooth dissolve directly onto live pitch-black dashboard (1180-1620ms)
    const tUnfold = setTimeout(() => setPhase('unfold'), 240);
    const tDissolve = setTimeout(() => setPhase('dissolve'), 1180);
    const tDone = setTimeout(() => onComplete?.(), 1620);

    const handleKey = (e) => {
      if (e.key === 'Escape') {
        setPhase('dissolve');
        setTimeout(() => onComplete?.(), 220);
      }
    };
    window.addEventListener('keydown', handleKey);

    return () => {
      document.body.style.overflow = prevOverflow;
      clearTimeout(tUnfold);
      clearTimeout(tDissolve);
      clearTimeout(tDone);
      window.removeEventListener('keydown', handleKey);
    };
  }, [active, onComplete]);

  if (!active) return null;

  const isUnfolding = phase === 'unfold' || phase === 'dissolve';

  return (
    <div
      id="post-login-reveal"
      data-reveal-phase={phase}
      style={{
        opacity: phase === 'dissolve' ? 0 : 1,
        transform: phase === 'dissolve' ? 'scale(1.015)' : 'scale(1)',
        transition: 'opacity 420ms cubic-bezier(0.22, 1, 0.36, 1), transform 420ms cubic-bezier(0.22, 1, 0.36, 1)',
      }}
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-black p-4 sm:p-6 lg:p-8"
      aria-hidden="true"
    >
      {/* Subtle studio metallic desk rim highlight */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-500"
        style={{
          opacity: isUnfolding ? 1 : 0,
          background:
            'radial-gradient(ellipse 80% 50% at 50% 0%, rgba(148, 163, 184, 0.12) 0%, rgba(0, 0, 0, 0) 70%)',
        }}
      />

      {/* 3D Perspective Hardware Panel Hinge Grid */}
      {isUnfolding && (
        <div
          className="relative mx-auto grid h-full max-h-[820px] w-full max-w-7xl grid-cols-12 grid-rows-6 gap-3 sm:gap-4"
          style={{ perspective: '1500px', transformStyle: 'preserve-3d' }}
        >
          {CONSOLE_TILES.map((tile) => (
            <div
              key={tile.id}
              style={{
                animationDelay: tile.delay,
                background:
                  'linear-gradient(158deg, rgba(22, 24, 31, 0.96) 0%, rgba(7, 8, 11, 0.98) 58%, rgba(3, 3, 5, 1) 100%)',
              }}
              className={`${tile.area} hardware-hinge-tile relative overflow-hidden rounded-2xl border border-white/[0.14] shadow-[inset_0_1px_0_rgba(255,255,255,0.20),0_28px_64px_rgba(0,0,0,0.98)]`}
            >
              {/* Metallic edge specular highlight sweeping as tile snaps open */}
              <div
                style={{ animationDelay: `calc(${tile.delay} + 120ms)` }}
                className="hardware-hinge-sheen pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/18 to-transparent"
              />

              {/* Hardware corner ticks */}
              <span className="absolute left-3 top-2.5 font-mono text-[9px] text-white/25">+</span>
              <span className="absolute right-3 top-2.5 font-mono text-[9px] text-white/25">+</span>
              <span className="absolute bottom-2 left-3 font-mono text-[9px] text-white/15">+</span>
              <span className="absolute bottom-2 right-3 font-mono text-[9px] text-white/15">+</span>

              {/* Subtle bottom hardware LED strip */}
              <div className="absolute inset-x-4 bottom-3 h-[2px] rounded-full bg-white/[0.06] overflow-hidden">
                <div className="h-full w-1/3 rounded-full bg-sky-400/60" />
              </div>

              {tile.dial && (
                <div className="hidden sm:flex absolute right-5 bottom-5 items-center gap-3 opacity-55">
                  <div className="h-10 w-10 rounded-full border border-white/25 bg-black/85 shadow-[inset_0_2px_6px_rgba(0,0,0,0.95)] flex items-center justify-center">
                    <div className="h-3.5 w-3.5 rounded-full border border-sky-400/60 bg-[#141720]" />
                  </div>
                  <div className="h-1.5 w-16 rounded-full bg-white/[0.08] overflow-hidden">
                    <div className="h-full w-2/3 rounded-full bg-sky-400/70" />
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
