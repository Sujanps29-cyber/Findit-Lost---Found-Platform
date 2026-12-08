import { Link } from 'react-router-dom';
import { Calendar, MapPin, Tag, ArrowUpRight, Package } from 'lucide-react';
import { StatusBadge } from '../common/StatusBadge';
import { formatDate, resolveMediaUrl } from '../../utils/formatters';

export const ItemCard = ({ item }) => {
  const imageUrl = resolveMediaUrl(item.image?.url);

  return (
    <article className="group surface-card surface-card-hover rounded-2xl overflow-hidden flex flex-col">
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0A101D] border-b border-slate-800/70">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={item.title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-slate-600 bg-gradient-to-br from-[#0B1222] to-[#111A2E]">
            <Package className="h-9 w-9 text-slate-600" strokeWidth={1.5} />
            <span className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
              {item.category}
            </span>
          </div>
        )}

        <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
          <StatusBadge value={item.reportType} kind="type" />
          <StatusBadge value={item.status} kind="item" />
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4.5 p-5">
        <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400 mb-2">
          <span className="inline-flex items-center gap-1 text-slate-300 font-medium">
            <Tag className="h-3 w-3 text-blue-400" />
            {item.category}
          </span>
          <span className="font-mono text-slate-500">{item.itemId}</span>
        </div>

        <h3 className="text-base font-semibold text-slate-100 line-clamp-1 group-hover:text-blue-400 transition-colors">
          {item.title}
        </h3>

        <p className="mt-1.5 text-xs text-slate-400 line-clamp-2 leading-relaxed">
          {item.description}
        </p>

        <div className="mt-4 space-y-1.5 text-xs text-slate-400 border-t border-slate-800/70 pt-3.5">
          <div className="flex items-center gap-2">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-500" />
            <span className="truncate">{item.location}</span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="h-3.5 w-3.5 shrink-0 text-slate-500" />
            <span>{formatDate(item.eventDate)}</span>
          </div>
        </div>

        <div className="mt-4 pt-1">
          <Link
            to={`/items/${item._id}`}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-700/70 bg-slate-900/80 px-3.5 py-2 text-xs font-semibold text-slate-200 transition-all hover:border-blue-500/40 hover:bg-blue-600/10 hover:text-blue-300"
          >
            View Details
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
};

export const ItemCardSkeleton = () => (
  <div className="surface-card rounded-2xl overflow-hidden animate-pulse">
    <div className="aspect-[16/10] w-full bg-slate-800/60" />
    <div className="p-5 space-y-3">
      <div className="flex justify-between">
        <div className="h-3 w-24 rounded bg-slate-800" />
        <div className="h-3 w-20 rounded bg-slate-800" />
      </div>
      <div className="h-4 w-3/4 rounded bg-slate-800" />
      <div className="h-3 w-full rounded bg-slate-800/80" />
      <div className="h-3 w-2/3 rounded bg-slate-800/80" />
      <div className="pt-3 border-t border-slate-800/70 space-y-2">
        <div className="h-3 w-1/2 rounded bg-slate-800" />
        <div className="h-8 w-full rounded-xl bg-slate-800 mt-3" />
      </div>
    </div>
  </div>
);
