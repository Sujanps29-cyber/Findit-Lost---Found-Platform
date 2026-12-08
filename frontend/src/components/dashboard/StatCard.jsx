export const StatCard = ({ title, value, subtitle, icon: Icon, accent = 'blue' }) => {
  const accentMap = {
    blue: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    amber: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    emerald: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    sky: 'bg-sky-500/10 text-sky-400 border-sky-500/20',
    slate: 'bg-slate-500/15 text-slate-300 border-slate-500/25',
  };

  return (
    <div className="surface-card rounded-2xl p-5 flex items-start justify-between gap-4">
      <div>
        <p className="text-xs font-medium text-slate-400">{title}</p>
        <p className="mt-2 text-2xl font-bold tracking-tight text-slate-50">{value}</p>
        {subtitle && <p className="mt-1 text-[11px] text-slate-500">{subtitle}</p>}
      </div>
      {Icon && (
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
            accentMap[accent] || accentMap.blue
          }`}
        >
          <Icon className="h-5 w-5" />
        </div>
      )}
    </div>
  );
};
