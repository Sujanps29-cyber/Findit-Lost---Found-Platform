import { Compass } from 'lucide-react';
import { Link } from 'react-router-dom';

export const BrandLogo = ({ to = '/', size = 'md' }) => {
  const iconBox = size === 'sm' ? 'h-8 w-8 rounded-lg' : 'h-9 w-9 rounded-xl';
  const iconSize = size === 'sm' ? 'h-4 w-4' : 'h-5 w-5';
  const textSize = size === 'sm' ? 'text-base' : 'text-lg';

  return (
    <Link to={to} className="inline-flex items-center gap-2.5 group focus:outline-none">
      <div
        className={`${iconBox} bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center shadow-sm ring-1 ring-white/15 transition-transform duration-200 group-hover:scale-[1.03]`}
      >
        <Compass className={`${iconSize} text-white`} strokeWidth={2.2} />
      </div>
      <div className="flex flex-col leading-none">
        <span className={`${textSize} font-bold tracking-tight text-slate-50`}>
          Find<span className="text-blue-400">It</span>
        </span>
        <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-slate-400">
          Recovery Platform
        </span>
      </div>
    </Link>
  );
};
