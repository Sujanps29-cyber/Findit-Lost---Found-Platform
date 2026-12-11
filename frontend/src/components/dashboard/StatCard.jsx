export const StatCard = ({ title, value, subtitle, badge, icon: Icon, accent = 'sky' }) => {
  const accentMap = {
    sky: 'bg-sky-500/10 text-sky-300 border-sky-400/30 shadow-[0_0_16px_rgba(56,189,248,0.16)]',
    gold: 'bg-amber-500/10 text-[#D4A853] border-[#D4A853]/35 shadow-[0_0_16px_rgba(212,168,83,0.16)]',
    emerald:
      'bg-emerald-500/10 text-emerald-300 border-emerald-400/30 shadow-[0_0_16px_rgba(16,185,129,0.16)]',
    violet:
      'bg-violet-500/10 text-violet-300 border-violet-400/30 shadow-[0_0_16px_rgba(139,92,246,0.16)]',
    rose: 'bg-rose-500/10 text-rose-300 border-rose-400/30 shadow-[0_0_16px_rgba(244,63,94,0.16)]',
    slate: 'bg-white/[0.05] text-[#9A9AA8] border-white/15',
  };

  const badgeMap = {
    sky: 'bg-sky-500/10 text-sky-300 border-sky-400/25',
    gold: 'bg-amber-500/10 text-[#D4A853] border-[#D4A853]/30',
    emerald: 'bg-emerald-500/10 text-emerald-300 border-emerald-400/25',
    violet: 'bg-violet-500/10 text-violet-300 border-violet-400/25',
    rose: 'bg-rose-500/10 text-rose-300 border-rose-400/25',
    slate: 'bg-white/[0.05] text-[#9A9AA8] border-white/12',
  };

  const barMap = {
    sky: 'bg-sky-400/75',
    gold: 'bg-[#D4A853]/75',
    emerald: 'bg-emerald-400/75',
    violet: 'bg-violet-400/75',
    rose: 'bg-rose-400/75',
    slate: 'bg-white/30',
  };

  return (
    <div className="surface-card surface-card-hover rounded-2xl p-5 flex flex-col justify-between gap-3.5 overflow-hidden">
      {/* Subtle Top Corner Hardware Calibration Ticks */}
      <span className="pointer-events-none absolute left-2.5 top-1.5 font-mono text-[9px] text-white/15">+</span>
      <span className="pointer-events-none absolute right-2.5 top-1.5 font-mono text-[9px] text-white/15">+</span>

      <div className="flex items-start justify-between gap-3 pt-0.5">
        <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#9A9AA8]">{title}</p>
        {Icon && (
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border ${
              accentMap[accent] || accentMap.sky
            }`}
          >
            <Icon className="h-4 w-4" />
          </div>
        )}
      </div>

      <div className="flex items-end justify-between gap-2">
        <div>
          <p className="text-2xl sm:text-3xl font-bold tracking-tight text-[#F5F5F7]">{value}</p>
          {subtitle && <p className="mt-1 text-[11px] text-[#777786]">{subtitle}</p>}
        </div>
        {badge && (
          <span
            className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider ${
              badgeMap[accent] || badgeMap.sky
            }`}
          >
            {badge}
          </span>
        )}
      </div>

      {/* Bottom Hardware LED Indicator Strip */}
      <div className="h-[2px] w-full rounded-full bg-white/[0.06] overflow-hidden">
        <div className={`h-full w-1/3 rounded-full ${barMap[accent] || barMap.sky}`} />
      </div>
    </div>
  );
};
