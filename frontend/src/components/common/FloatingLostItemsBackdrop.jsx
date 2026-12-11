import { useEffect, useRef } from 'react';

/**
 * 13 large lost & electronics items orbiting in 3D space over the clear golden mountain valley,
 * matching the Floating UI Effect reference video with smooth 60fps GPU transforms.
 */
const ORBIT_ITEMS = [
  { id: 'smartphone', label: 'Mobile Phone', src: '/demo-items/smartphone.jpg', rxPct: 0.42, baseY: -0.26, bobY: 0.08, speed: 0.44, phase: 0.0, tilt: -6 },
  { id: 'laptop', label: 'MacBook Pro', src: '/demo-items/macbook-pro.jpg', rxPct: 0.44, baseY: 0.24, bobY: 0.09, speed: -0.38, phase: 1.1, tilt: 5 },
  { id: 'charger', label: 'USB-C Charger', src: '/demo-items/charger.jpg', rxPct: 0.40, baseY: -0.05, bobY: 0.12, speed: 0.48, phase: 2.2, tilt: -8 },
  { id: 'keys', label: 'Keys & Car Fob', src: '/demo-items/keychain-fob.jpg', rxPct: 0.43, baseY: 0.30, bobY: 0.07, speed: 0.40, phase: 3.3, tilt: 7 },
  { id: 'headphones', label: 'Sony Headphones', src: '/demo-items/sony-headphones.jpg', rxPct: 0.45, baseY: -0.30, bobY: 0.08, speed: -0.42, phase: 4.1, tilt: -5 },
  { id: 'earbuds', label: 'Wireless Earbuds', src: '/demo-items/earbuds.jpg', rxPct: 0.38, baseY: 0.08, bobY: 0.11, speed: 0.50, phase: 5.0, tilt: 6 },
  { id: 'camera', label: 'Mirrorless Camera', src: '/demo-items/camera.jpg', rxPct: 0.44, baseY: -0.18, bobY: 0.09, speed: -0.45, phase: 0.7, tilt: 8 },
  { id: 'powerbank', label: 'Power Bank', src: '/demo-items/powerbank.jpg', rxPct: 0.41, baseY: 0.18, bobY: 0.10, speed: 0.43, phase: 1.8, tilt: -7 },
  { id: 'speaker', label: 'Bluetooth Speaker', src: '/demo-items/speaker.jpg', rxPct: 0.39, baseY: -0.34, bobY: 0.07, speed: 0.36, phase: 2.8, tilt: 4 },
  { id: 'tablet', label: 'Tablet & Stylus', src: '/demo-items/tablet.jpg', rxPct: 0.45, baseY: 0.02, bobY: 0.13, speed: -0.39, phase: 3.8, tilt: -6 },
  { id: 'watch', label: 'Smart Watch', src: '/demo-items/smart-watch.jpg', rxPct: 0.37, baseY: 0.35, bobY: 0.06, speed: 0.46, phase: 4.8, tilt: 5 },
  { id: 'wallet', label: 'Leather Wallet', src: '/demo-items/leather-wallet.jpg', rxPct: 0.42, baseY: -0.10, bobY: 0.11, speed: -0.41, phase: 5.7, tilt: -4 },
  { id: 'textbook', label: 'Algorithms Book', src: '/demo-items/algorithms-textbook.jpg', rxPct: 0.40, baseY: 0.27, bobY: 0.08, speed: 0.37, phase: 1.4, tilt: 6 },
];

export const FloatingLostItemsBackdrop = () => {
  const cardRefs = useRef([]);
  const pointerRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reduced = motionQuery.matches;
    let rafId = 0;
    const startTime = performance.now();

    const onPointerMove = (e) => {
      pointerRef.current.x = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 32;
      pointerRef.current.y = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 20;
    };

    const renderFrame = (now) => {
      const t = reduced ? 0 : (now - startTime) / 1000;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const px = pointerRef.current.x;
      const py = pointerRef.current.y;

      ORBIT_ITEMS.forEach((item, idx) => {
        const el = cardRefs.current[idx];
        if (!el) return;

        const angle = item.phase + t * item.speed;
        const x = Math.cos(angle) * (vw * item.rxPct) + px * 0.6;
        const z = Math.sin(angle); // -1 (far) -> +1 (near)
        const y = (item.baseY + Math.sin(angle * 1.4 + item.phase) * item.bobY) * vh + py * 0.5;

        const scale = 0.74 + (z + 1) * 0.23; // 0.74x -> 1.20x
        const rotY = -Math.sin(angle) * 24;
        const rotX = Math.cos(angle * 0.9) * 8;
        const rotZ = Math.cos(angle) * 9 + item.tilt;
        const opacity = 0.76 + (z + 1) * 0.12; // 0.76 -> 1.0

        el.style.transform = `translate3d(calc(-50% + ${x.toFixed(1)}px), calc(-50% + ${y.toFixed(
          1
        )}px), 0) scale(${scale.toFixed(3)}) rotateY(${rotY.toFixed(1)}deg) rotateX(${rotX.toFixed(
          1
        )}deg) rotateZ(${rotZ.toFixed(1)}deg)`;
        el.style.opacity = opacity.toFixed(2);
        el.style.zIndex = z > 0 ? '12' : '4';
      });

      if (!reduced) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    const onMotionChange = () => {
      reduced = motionQuery.matches;
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(renderFrame);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    motionQuery.addEventListener('change', onMotionChange);
    rafId = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      motionQuery.removeEventListener('change', onMotionChange);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      style={{ perspective: '1200px' }}
    >
      {/* Razor-Sharp, Bright, Unblurred Golden Mountain Landscape */}
      <img
        src="/demo-items/mountain-bg.jpg"
        alt=""
        className="absolute inset-0 h-full w-full object-cover object-center brightness-105 contrast-105"
      />

      {/* Orbiting & Floating Large Electronics and Lost Item Cards */}
      {ORBIT_ITEMS.map((item, idx) => (
        <div
          key={item.id}
          ref={(el) => {
            cardRefs.current[idx] = el;
          }}
          style={{
            top: '50%',
            left: '50%',
            willChange: 'transform, opacity',
            transformStyle: 'preserve-3d',
          }}
          className="absolute w-40 h-28 sm:w-56 sm:h-40"
        >
          <div className="relative h-full w-full overflow-hidden rounded-2xl border-2 border-white/50 bg-[#101218] shadow-[0_24px_55px_rgba(0,0,0,0.65)] ring-1 ring-white/25">
            <img
              src={item.src}
              alt=""
              className="h-full w-full object-cover brightness-110 contrast-105"
              loading="eager"
            />
            <span className="absolute bottom-2 left-2.5 rounded-full border border-white/25 bg-black/75 px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-wide text-white shadow-sm backdrop-blur-sm">
              {item.label}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
};
