import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Search,
  SlidersHorizontal,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  PackageSearch,
} from 'lucide-react';
import { Navbar } from '../components/layout/Navbar';
import { AmbientBackground } from '../components/common/AmbientBackground';
import { ItemCard, ItemCardSkeleton } from '../components/items/ItemCard';
import { ITEM_CATEGORIES } from '../utils/constants';
import { itemService } from '../services/itemService';

export default function Explore() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [filters, setFilters] = useState({
    q: searchParams.get('q') || '',
    reportType: searchParams.get('reportType') || '',
    category: searchParams.get('category') || 'All',
    location: searchParams.get('location') || '',
    status: searchParams.get('status') || '',
    fromDate: searchParams.get('fromDate') || '',
    toDate: searchParams.get('toDate') || '',
    sort: searchParams.get('sort') || 'latest',
    page: Number(searchParams.get('page') || 1),
  });

  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);

  const fetchItems = useCallback(async (activeFilters) => {
    setLoading(true);
    try {
      const params = {
        page: activeFilters.page,
        limit: 9,
        sort: activeFilters.sort,
      };
      if (activeFilters.q.trim()) params.q = activeFilters.q.trim();
      if (activeFilters.reportType) params.reportType = activeFilters.reportType;
      if (activeFilters.category && activeFilters.category !== 'All') {
        params.category = activeFilters.category;
      }
      if (activeFilters.location.trim()) params.location = activeFilters.location.trim();
      if (activeFilters.status) params.status = activeFilters.status;
      if (activeFilters.fromDate) params.fromDate = activeFilters.fromDate;
      if (activeFilters.toDate) params.toDate = activeFilters.toDate;

      const data = await itemService.getItems(params);
      setItems(data.items || []);
      setPagination(data.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchItems(filters);
    const nextParams = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v && v !== 'All' && !(k === 'page' && v === 1) && !(k === 'sort' && v === 'latest')) {
        nextParams.set(k, String(v));
      }
    });
    setSearchParams(nextParams, { replace: true });
  }, [filters, fetchItems, setSearchParams]);

  const updateFilter = (key, value) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
      page: key === 'page' ? value : 1,
    }));
  };

  const resetFilters = () => {
    setFilters({
      q: '',
      reportType: '',
      category: 'All',
      location: '',
      status: '',
      fromDate: '',
      toDate: '',
      sort: 'latest',
      page: 1,
    });
  };

  return (
    <div className="min-h-screen flex flex-col">
      <AmbientBackground variant="dashboard" />
      <Navbar />

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-sky-400">
              ITEM DISCOVERY
            </span>
            <h1 className="mt-1.5 font-serif text-3xl sm:text-5xl font-normal tracking-tight text-[#F5F5F7]">
              Explore Lost &amp; Found Reports
            </h1>
            <p className="mt-1.5 text-sm text-[#9A9AA8]">
              Search live community reports by keyword, category, location, and date.
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <Link to="/report-lost" className="btn-secondary text-xs">
              Report Lost
            </Link>
            <Link to="/report-found" className="btn-primary text-xs">
              Report Found
            </Link>
          </div>
        </div>

        {/* Filter Panel */}
        <section className="surface-card rounded-2xl p-5 mb-8 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5">
            <div className="md:col-span-5 relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#777786]" />
              <input
                type="text"
                value={filters.q}
                onChange={(e) => updateFilter('q', e.target.value)}
                placeholder="Search item name, description, or ID..."
                className="input-field pl-10"
              />
            </div>

            <div className="md:col-span-3">
              <input
                type="text"
                value={filters.location}
                onChange={(e) => updateFilter('location', e.target.value)}
                placeholder="Filter by location..."
                className="input-field"
              />
            </div>

            <div className="md:col-span-2">
              <select
                value={filters.category}
                onChange={(e) => updateFilter('category', e.target.value)}
                className="input-field"
              >
                <option value="All">All Categories</option>
                {ITEM_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                value={filters.sort}
                onChange={(e) => updateFilter('sort', e.target.value)}
                className="input-field"
              >
                <option value="latest">Newest First</option>
                <option value="eventDate">Event Date</option>
                <option value="oldest">Oldest First</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/[0.08]">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9A9AA8] mr-1">
                <SlidersHorizontal className="h-3.5 w-3.5" />
                Type:
              </span>
              {[
                { label: 'All', value: '' },
                { label: 'Lost Items', value: 'LOST' },
                { label: 'Found Items', value: 'FOUND' },
              ].map((opt) => (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => updateFilter('reportType', opt.value)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                    filters.reportType === opt.value
                      ? 'bg-white/[0.1] text-[#F5F5F7] border border-white/20'
                      : 'bg-[#0E0E13] text-[#9A9AA8] border border-white/10 hover:text-[#F5F5F7]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}

              <select
                value={filters.status}
                onChange={(e) => updateFilter('status', e.target.value)}
                className="rounded-lg bg-[#0E0E13] border border-white/10 px-2.5 py-1.5 text-xs text-[#F5F5F7] focus:outline-none focus:border-sky-400/60"
              >
                <option value="">All Statuses</option>
                <option value="Active">Active</option>
                <option value="Under Claim">Under Claim</option>
                <option value="Recovered">Recovered</option>
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              <div className="flex items-center gap-1.5 text-[#9A9AA8]">
                <span>From:</span>
                <input
                  type="date"
                  value={filters.fromDate}
                  onChange={(e) => updateFilter('fromDate', e.target.value)}
                  className="rounded-lg bg-[#0E0E13] border border-white/10 px-2.5 py-1 text-xs text-[#F5F5F7]"
                />
              </div>
              <div className="flex items-center gap-1.5 text-[#9A9AA8]">
                <span>To:</span>
                <input
                  type="date"
                  value={filters.toDate}
                  onChange={(e) => updateFilter('toDate', e.target.value)}
                  className="rounded-lg bg-[#0E0E13] border border-white/10 px-2.5 py-1 text-xs text-[#F5F5F7]"
                />
              </div>
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-[#0E0E13] px-2.5 py-1.5 text-xs text-[#9A9AA8] hover:text-[#F5F5F7]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            </div>
          </div>
        </section>

        {/* Results Meta */}
        <div className="mb-4 flex items-center justify-between font-mono text-xs text-[#9A9AA8]">
          <span>
            Showing <strong className="text-[#F5F5F7]">{items.length}</strong> of{' '}
            <strong className="text-[#F5F5F7]">{pagination.total}</strong> matching report(s)
          </span>
          <span>
            Page {pagination.page} of {pagination.totalPages}
          </span>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, idx) => (
              <ItemCardSkeleton key={idx} />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="surface-card rounded-2xl p-12 text-center">
            <PackageSearch className="h-10 w-10 text-[#777786] mx-auto mb-3" />
            <h3 className="text-base font-semibold text-[#F5F5F7]">No matching items found</h3>
            <p className="mt-1 text-xs text-[#9A9AA8] max-w-md mx-auto">
              Try broadening your search keywords, clearing location/date filters, or switching
              between Lost and Found reports.
            </p>
            <button type="button" onClick={resetFilters} className="btn-secondary mt-5 text-xs">
              Clear All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((item) => (
              <ItemCard key={item._id} item={item} />
            ))}
          </div>
        )}

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="mt-10 flex items-center justify-center gap-2">
            <button
              type="button"
              disabled={pagination.page <= 1}
              onClick={() => updateFilter('page', pagination.page - 1)}
              className="btn-secondary !px-3 !py-2 text-xs"
            >
              <ChevronLeft className="h-4 w-4" />
              Prev
            </button>
            <span className="px-3 font-mono text-xs text-[#9A9AA8]">
              Page {pagination.page} / {pagination.totalPages}
            </span>
            <button
              type="button"
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => updateFilter('page', pagination.page + 1)}
              className="btn-secondary !px-3 !py-2 text-xs"
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
