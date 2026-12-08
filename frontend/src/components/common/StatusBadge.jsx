import {
  ITEM_STATUS_STYLES,
  REPORT_TYPE_STYLES,
  CLAIM_STATUS_STYLES,
} from '../../utils/constants';

export const StatusBadge = ({ value, kind = 'item' }) => {
  const map =
    kind === 'type'
      ? REPORT_TYPE_STYLES
      : kind === 'claim'
      ? CLAIM_STATUS_STYLES
      : ITEM_STATUS_STYLES;

  const style = map[value] || 'bg-slate-800 text-slate-300 border-slate-700';

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide ${style}`}
    >
      {value}
    </span>
  );
};
