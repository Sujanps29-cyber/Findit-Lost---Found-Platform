export const ITEM_CATEGORIES = [
  'Electronics',
  'Documents and ID Cards',
  'Bags and Wallets',
  'Keys',
  'Accessories',
  'Clothing',
  'Books and Stationery',
  'Other',
];

export const CUSTODY_STATUSES = [
  'With Finder',
  'Campus Security / Lost & Found Desk',
  'Local Police / Authority',
  'Safe Storage Facility',
];

export const ITEM_STATUS_STYLES = {
  Active: 'bg-sky-500/12 text-sky-300 border-sky-400/30',
  'Under Claim': 'bg-amber-500/12 text-amber-300 border-amber-400/30',
  Recovered: 'bg-emerald-500/12 text-emerald-300 border-emerald-400/30',
  'Pending Review': 'bg-white/[0.07] text-slate-300 border-white/15',
  Rejected: 'bg-rose-500/12 text-rose-300 border-rose-500/30',
};

export const REPORT_TYPE_STYLES = {
  LOST: 'bg-amber-500/12 text-[#D4A853] border-[#D4A853]/35',
  FOUND: 'bg-sky-500/12 text-sky-300 border-sky-400/35',
};

export const CLAIM_STATUS_STYLES = {
  Pending: 'bg-white/[0.07] text-slate-300 border-white/15',
  'Under Review': 'bg-amber-500/12 text-[#D4A853] border-[#D4A853]/35',
  Approved: 'bg-sky-500/12 text-sky-300 border-sky-400/35',
  Rejected: 'bg-rose-500/12 text-rose-300 border-rose-500/30',
  Completed: 'bg-emerald-500/12 text-emerald-300 border-emerald-400/35',
};
