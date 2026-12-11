import { Compass } from 'lucide-react';
import { Link } from 'react-router-dom';

export const BrandLogo = ({ to = '/', size = 'md' }) => {
  const iconBox = size === 'sm' ? 'h-8 w-8 rounded-lg' : 'h-9 w-9 rounded-[9px]';
  const iconSize = size === 'sm' ? 'h-4 w-4' : 'h-[18px] w-[18px]';
  const textSize = size === 'sm' ? 'text-base' : 'text-[17px]';

  return (
    <Link to={to} className="inline-flex items-center gap-3 group focus:outline-none">
      <div
        className={`${iconBox} bg-gradient-to-br from-[#F5F5F7] to-[#C9C9D6] text-[#0B0B10] flex items-center justify-center shadow-sm transition-transform duration-200 group-hover:scale-[1.04]`}
      >
        <Compass className={iconSize} strokeWidth={2.2} />
      </div>
      <div className="flex flex-col leading-none">
        <span className={`${textSize} font-semibold tracking-[0.08em] text-[#F5F5F7]`}>
          FIND<span className="text-sky-400">IT</span>
        </span>
        <span className="mt-1 font-mono text-[8px] font-medium uppercase tracking-[0.16em] text-[#777786]">
          RECOVERY INTELLIGENCE
        </span>
      </div>
    </Link>
  );
};
