import { motion } from 'framer-motion';

export const ActivityChart = ({ data = [] }) => {
  const maxVal = Math.max(1, ...data.map((d) => Math.max(d.lost || 0, d.found || 0)));

  return (
    <div className="surface-card rounded-2xl p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h3 className="text-sm font-semibold text-slate-100">6-Month Reporting Activity</h3>
          <p className="text-xs text-slate-400">Your lost vs. found item submissions over time</p>
        </div>
        <div className="flex items-center gap-4 text-xs text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-amber-400/80" />
            Lost
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-blue-500" />
            Found
          </span>
        </div>
      </div>

      <div className="grid grid-cols-6 gap-3 h-44 items-end pt-4 border-t border-slate-800/70">
        {data.map((entry) => {
          const lostHeight = Math.round(((entry.lost || 0) / maxVal) * 100);
          const foundHeight = Math.round(((entry.found || 0) / maxVal) * 100);
          return (
            <div key={entry.label} className="flex flex-col items-center gap-2 h-full justify-end">
              <div className="flex items-end gap-1.5 h-32 w-full justify-center">
                <div className="relative flex flex-col items-center justify-end h-full w-3 sm:w-4 bg-slate-900/80 rounded-t-md overflow-hidden">
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${lostHeight}%` }}
                    transition={{ duration: 0.5, ease: 'easeOut' }}
                    title={`${entry.label} Lost: ${entry.lost}`}
                    className="w-full rounded-t-md bg-amber-400/80 min-h-[2px]"
                    style={{ opacity: entry.lost ? 1 : 0.15 }}
                  />
                </div>
                <div className="relative flex flex-col items-center justify-end h-full w-3 sm:w-4 bg-slate-900/80 rounded-t-md overflow-hidden">
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${foundHeight}%` }}
                    transition={{ duration: 0.5, ease: 'easeOut', delay: 0.05 }}
                    title={`${entry.label} Found: ${entry.found}`}
                    className="w-full rounded-t-md bg-blue-500 min-h-[2px]"
                    style={{ opacity: entry.found ? 1 : 0.15 }}
                  />
                </div>
              </div>
              <span className="text-[11px] font-medium text-slate-400">{entry.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
