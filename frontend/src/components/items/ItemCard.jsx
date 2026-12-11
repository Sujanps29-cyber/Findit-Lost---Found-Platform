import { Link } from 'react-router-dom';
import { Calendar, MapPin, Tag, ArrowUpRight, Package } from 'lucide-react';
import { StatusBadge } from '../common/StatusBadge';
import { formatDate, resolveMediaUrl } from '../../utils/formatters';

export const ItemCard = ({ item }) => {
  const imageUrl = resolveMediaUrl(item.image?.url);

  return (
    <article className="group surface-card surface-card-hover rounded-2xl overflow-hidden flex flex-col">
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0A0B10] border-b border-white/[0.08]">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={item.title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-[#777786] bg-gradient-to-br from-[#0B0C11] to-[#12131B]">
            <Package className="h-9 w-9 text-[#777786]" strokeWidth={1.5} />
            <span className="font-mono text-[10px] font-medium uppercase tracking-wider text-[#777786]">
              {item.category}
            </span>
          </div>
        )}

        <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
          <span className="rounded-full bg-[#070709]/80 backdrop-blur-md">
            <StatusBadge value={item.reportType} kind="type" />
          </span>
          <span className="rounded-full bg-[#070709]/80 backdrop-blur-md">
            <StatusBadge value={item.status} kind="item" />
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-[11px] text-[#9A9AA8] mb-2">
          <span className="inline-flex items-center gap-1 text-[#F5F5F7] font-medium">
            <Tag className="h-3 w-3 text-sky-400" />
            {item.category}
          </span>
          <span className="font-mono text-[#777786]">{item.itemId}</span>
        </div>

        <h3 className="text-base font-semibold text-[#F5F5F7] line-clamp-1 group-hover:text-sky-300 transition-colors">
          {item.title}
        </h3>

        <p className="mt-1.5 text-xs text-[#9A9AA8] line-clamp-2 leading-relaxed">
          {item.description}
        </p>

        <div className="mt-4 space-y-1.5 text-xs text-[#9A9AA8] border-t border-white/[0.08] pt-3.5">
          <div className="flex items-center gap-2">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#777786]" />
            <span className="truncate">{item.location}</span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="h-3.5 w-3.5 shrink-0 text-[#777786]" />
            <span>{formatDate(item.eventDate)}</span>
          </div>
        </div>

        <div className="mt-4 pt-1">
          <Link
            to={`/items/${item._id}`}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-white/12 bg-[#141419]/85 px-3.5 py-2 text-xs font-semibold text-[#F5F5F7] transition-all hover:border-white/30 hover:bg-[#F5F5F7] hover:text-[#101014]"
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
    <div className="aspect-[16/10] w-full bg-white/[0.04]" />
    <div className="p-5 space-y-3">
      <div className="flex justify-between">
        <div className="h-3 w-24 rounded bg-white/[0.06]" />
        <div className="h-3 w-20 rounded bg-white/[0.06]" />
      </div>
      <div className="h-4 w-3/4 rounded bg-white/[0.08]" />
      <div className="h-3 w-full rounded bg-white/[0.05]" />
      <div className="h-3 w-2/3 rounded bg-white/[0.05]" />
      <div className="pt-3 border-t border-white/[0.08] space-y-2">
        <div className="h-3 w-1/2 rounded bg-white/[0.06]" />
        <div className="h-8 w-full rounded-lg bg-white/[0.07] mt-3" />
      </div>
    </div>
  </div>
);
