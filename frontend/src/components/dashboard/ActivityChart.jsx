import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';

/**
 * Generates a clamped smooth cubic Bezier SVG path through an array of { x, y } points
 * so zero-value stretches never undershoot below the baseline rail.
 */
function buildSmoothPath(points, minY, maxY) {
  if (!points.length) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

  const clampY = (y) => Math.min(maxY, Math.max(minY, y));
  let d = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[Math.max(i - 1, 0)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(i + 2, points.length - 1)];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y === p2.y ? p1.y : clampY(p1.y + (p2.y - p0.y) / 6);
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p1.y === p2.y ? p2.y : clampY(p2.y - (p3.y - p1.y) / 6);

    d += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }
  return d;
}

export const ActivityChart = ({ data = [] }) => {
  const safeData = useMemo(
    () =>
      data.length
        ? data
        : ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((label) => ({
            label,
            lost: 0,
            found: 0,
          })),
    [data]
  );

  // Default focus on latest month with activity (or final month)
  const defaultIdx = useMemo(() => {
    for (let i = safeData.length - 1; i >= 0; i -= 1) {
      if ((safeData[i].lost || 0) + (safeData[i].found || 0) > 0) return i;
    }
    return safeData.length - 1;
  }, [safeData]);

  const [hoveredIdx, setHoveredIdx] = useState(null);
  const activeIdx = hoveredIdx !== null ? hoveredIdx : defaultIdx;

  const totalLost = safeData.reduce((acc, d) => acc + (d.lost || 0), 0);
  const totalFound = safeData.reduce((acc, d) => acc + (d.found || 0), 0);
  const grandTotal = totalLost + totalFound;
  const maxVal = Math.max(1, ...safeData.map((d) => Math.max(d.lost || 0, d.found || 0)));

  const W = 600;
  const H = 164;
  const padX = 44;
  const topY = 26;
  const baseY = 138;
  const usableW = W - padX * 2;
  const stepX = safeData.length > 1 ? usableW / (safeData.length - 1) : 0;

  const lostPoints = safeData.map((d, i) => ({
    x: padX + i * stepX,
    y: baseY - ((d.lost || 0) / maxVal) * (baseY - topY),
    val: d.lost || 0,
    label: d.label,
  }));

  const foundPoints = safeData.map((d, i) => ({
    x: padX + i * stepX,
    y: baseY - ((d.found || 0) / maxVal) * (baseY - topY),
    val: d.found || 0,
    label: d.label,
  }));

  const lostLine = buildSmoothPath(lostPoints, topY, baseY);
  const foundLine = buildSmoothPath(foundPoints, topY, baseY);

  const lostArea = `${lostLine} L ${lostPoints[lostPoints.length - 1].x.toFixed(2)} ${baseY} L ${lostPoints[0].x.toFixed(2)} ${baseY} Z`;
  const foundArea = `${foundLine} L ${foundPoints[foundPoints.length - 1].x.toFixed(2)} ${baseY} L ${foundPoints[0].x.toFixed(2)} ${baseY} Z`;

  const activeEntry = safeData[activeIdx] || safeData[0];
  const activeLost = activeEntry?.lost || 0;
  const activeFound = activeEntry?.found || 0;
  const activeX = padX + activeIdx * stepX;

  // Rotary hardware balance ring ratio
  const dialCircumference = 2 * Math.PI * 16;
  const lostRatio = grandTotal > 0 ? totalLost / grandTotal : 0.5;

  return (
    <div className="surface-card rounded-2xl p-5 flex flex-col justify-between gap-4">
      {/* Hardware Corner Calibration Ticks */}
      <span className="pointer-events-none absolute left-2.5 top-2 font-mono text-[9px] text-white/20">+</span>
      <span className="pointer-events-none absolute right-2.5 top-2 font-mono text-[9px] text-white/20">+</span>

      {/* Top Console Header + Rotary Balance Dial */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#777786]">
            <span className="h-1.5 w-1.5 rounded-full bg-sky-400 shadow-[0_0_8px_#38bdf8]" />
            <span>TELEMETRY · 6-CYCLE PULSE</span>
          </div>
          <h3 className="mt-1 text-sm font-semibold text-[#F5F5F7]">6-Month Reporting Activity</h3>
          <p className="text-[11px] text-[#9A9AA8]">Lost vs. found signal velocity across cycles</p>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3 text-[11px] font-mono">
            <span className="inline-flex items-center gap-1.5 text-[#D4A853]">
              <span className="h-2 w-2 rounded-full bg-[#D4A853] shadow-[0_0_8px_rgba(212,168,83,0.75)]" />
              LOST ({totalLost})
            </span>
            <span className="inline-flex items-center gap-1.5 text-sky-400">
              <span className="h-2 w-2 rounded-full bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.75)]" />
              FOUND ({totalFound})
            </span>
          </div>

          {/* Miniature Hardware Rotary Dial */}
          <div
            className="hidden sm:flex items-center justify-center relative h-11 w-11 rounded-full bg-[#030304] border border-white/12 shadow-[inset_0_2px_6px_rgba(0,0,0,0.95)]"
            title={`Total 6-month submissions: ${grandTotal}`}
          >
            <svg className="h-10 w-10 -rotate-90" viewBox="0 0 40 40">
              <circle
                cx="20"
                cy="20"
                r="16"
                fill="none"
                stroke="rgba(56,189,248,0.28)"
                strokeWidth="2.5"
              />
              <circle
                cx="20"
                cy="20"
                r="16"
                fill="none"
                stroke="#D4A853"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeDasharray={dialCircumference}
                strokeDashoffset={dialCircumference * (1 - lostRatio)}
              />
            </svg>
            <span className="absolute font-mono text-[10px] font-bold text-[#F5F5F7]">
              {grandTotal}
            </span>
          </div>
        </div>
      </div>

      {/* Recessed Pure-Black Waveform Console Viewport */}
      <div className="console-bezel-well relative rounded-xl p-3 sm:p-4 overflow-hidden">
        {/* Live Cycle HUD Readout */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <div className="inline-flex items-center gap-2 rounded-md border border-white/10 bg-white/[0.03] px-2.5 py-1 font-mono text-[10px]">
            <span className="text-[#777786]">CYCLE</span>
            <span className="font-bold text-[#F5F5F7] uppercase">{activeEntry?.label}</span>
            <span className="text-white/20">|</span>
            <span className="text-[#D4A853]">L:{String(activeLost).padStart(2, '0')}</span>
            <span className="text-sky-400">F:{String(activeFound).padStart(2, '0')}</span>
          </div>
          <span className="font-mono text-[10px] uppercase tracking-wider text-[#777786]">
            PEAK SCALE · {maxVal}
          </span>
        </div>

        {/* SVG Illuminated Waveform + Matrix Grid */}
        <div className="relative w-full">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="w-full h-36 sm:h-40 overflow-visible select-none"
            role="img"
            aria-label="6-Month Lost and Found Reporting Waveform"
          >
            <defs>
              <linearGradient id="lostWaveFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#D4A853" stopOpacity="0.32" />
                <stop offset="100%" stopColor="#D4A853" stopOpacity="0.0" />
              </linearGradient>
              <linearGradient id="foundWaveFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.30" />
                <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.0" />
              </linearGradient>
              <pattern id="matrixDots" width="18" height="18" patternUnits="userSpaceOnUse">
                <circle cx="2" cy="2" r="0.75" fill="rgba(255,255,255,0.10)" />
              </pattern>
            </defs>

            {/* Recessed Dot-Matrix Backdrop */}
            <rect x="12" y="10" width={W - 24} height={baseY - 6} fill="url(#matrixDots)" rx="6" />

            {/* Subtle Horizontal Reference Rails */}
            {[0.25, 0.5, 0.75, 1].map((t) => {
              const y = baseY - t * (baseY - topY);
              return (
                <line
                  key={t}
                  x1="18"
                  y1={y}
                  x2={W - 18}
                  y2={y}
                  stroke="rgba(255,255,255,0.05)"
                  strokeDasharray="3 5"
                />
              );
            })}
            <line
              x1="18"
              y1={baseY}
              x2={W - 18}
              y2={baseY}
              stroke="rgba(255,255,255,0.14)"
              strokeWidth="1"
            />

            {/* Active Cycle Laser Cursor */}
            <line
              x1={activeX}
              y1={topY - 8}
              x2={activeX}
              y2={baseY + 8}
              stroke="rgba(255,255,255,0.24)"
              strokeWidth="1"
              strokeDasharray="2 3"
            />

            {/* Gradient Area Fills */}
            <motion.path
              d={lostArea}
              fill="url(#lostWaveFill)"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6 }}
            />
            <motion.path
              d={foundArea}
              fill="url(#foundWaveFill)"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.08 }}
            />

            {/* Dual Channel Glowing Spline Curves */}
            <motion.path
              d={lostLine}
              fill="none"
              stroke="#D4A853"
              strokeWidth="2.2"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              style={{ filter: 'drop-shadow(0 0 6px rgba(212,168,83,0.55))' }}
            />
            <motion.path
              d={foundLine}
              fill="none"
              stroke="#38BDF8"
              strokeWidth="2.2"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.85, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              style={{ filter: 'drop-shadow(0 0 6px rgba(56,189,248,0.55))' }}
            />

            {/* Vertical Micro Tick Columns + Glowing Data Nodes */}
            {safeData.map((entry, idx) => {
              const lp = lostPoints[idx];
              const fp = foundPoints[idx];
              const isSelected = idx === activeIdx;

              return (
                <g
                  key={entry.label}
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  onClick={() => setHoveredIdx(idx)}
                >
                  {/* Wide invisible hit target per month */}
                  <rect
                    x={lp.x - 36}
                    y={0}
                    width="72"
                    height={H}
                    fill="transparent"
                  />

                  {/* Subtle LED stem on active/populated nodes */}
                  <line
                    x1={lp.x}
                    y1={Math.min(lp.y, fp.y)}
                    x2={lp.x}
                    y2={baseY}
                    stroke={isSelected ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.07)'}
                    strokeWidth="1"
                  />

                  {/* Lost Node */}
                  {(lp.val > 0 || isSelected) && (
                    <circle
                      cx={lp.x}
                      cy={lp.y}
                      r={isSelected ? 7.5 : 5}
                      fill="rgba(212,168,83,0.18)"
                    />
                  )}
                  <circle
                    cx={lp.x}
                    cy={lp.y}
                    r={lp.val > 0 || isSelected ? 3.4 : 2.1}
                    fill={lp.val > 0 ? '#D4A853' : '#2E313D'}
                    stroke="#020203"
                    strokeWidth="1.2"
                  />

                  {/* Found Node */}
                  {(fp.val > 0 || isSelected) && (
                    <circle
                      cx={fp.x}
                      cy={fp.y}
                      r={isSelected ? 7.5 : 5}
                      fill="rgba(56,189,248,0.18)"
                    />
                  )}
                  <circle
                    cx={fp.x}
                    cy={fp.y}
                    r={fp.val > 0 || isSelected ? 3.4 : 2.1}
                    fill={fp.val > 0 ? '#38BDF8' : '#2E313D'}
                    stroke="#020203"
                    strokeWidth="1.2"
                  />
                </g>
              );
            })}
          </svg>
        </div>

        {/* Bottom Illuminated Month Selector Strip */}
        <div className="mt-1 grid grid-cols-6 gap-1.5 border-t border-white/[0.07] pt-2.5">
          {safeData.map((entry, idx) => {
            const total = (entry.lost || 0) + (entry.found || 0);
            const isSelected = idx === activeIdx;
            return (
              <button
                key={entry.label}
                type="button"
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                onClick={() => setHoveredIdx(idx)}
                className={`rounded-lg py-1.5 px-1 text-center transition-all ${
                  isSelected
                    ? 'bg-white/[0.08] border border-white/15'
                    : 'border border-transparent hover:bg-white/[0.04]'
                }`}
              >
                <div className="flex items-center justify-center gap-1">
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      total > 0
                        ? 'bg-emerald-400 shadow-[0_0_6px_rgba(16,185,129,0.75)]'
                        : 'bg-white/15'
                    }`}
                  />
                  <span
                    className={`font-mono text-[10px] font-semibold uppercase ${
                      isSelected ? 'text-[#F5F5F7]' : 'text-[#777786]'
                    }`}
                  >
                    {entry.label}
                  </span>
                </div>
                <p className="mt-0.5 font-mono text-[9px] text-[#777786]">
                  <span className={entry.lost ? 'text-[#D4A853]' : ''}>{entry.lost || 0}</span>
                  <span className="mx-0.5 text-white/20">/</span>
                  <span className={entry.found ? 'text-sky-400' : ''}>{entry.found || 0}</span>
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
