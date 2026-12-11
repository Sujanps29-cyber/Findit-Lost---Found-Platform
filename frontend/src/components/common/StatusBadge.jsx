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

  const style = map[value] || 'bg-white/[0.06] text-[#9A9AA8] border-white/12';

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-wide ${style}`}
    >
      {value}
    </span>
  );
};
