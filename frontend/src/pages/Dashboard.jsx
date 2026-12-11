import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  PackageCheck,
  FileCheck2,
  CheckCircle2,
  PlusCircle,
  Bell,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import { AppLayout } from '../components/layout/AppLayout';
import { StatCard } from '../components/dashboard/StatCard';
import { ActivityChart } from '../components/dashboard/ActivityChart';
import { StatusBadge } from '../components/common/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { itemService } from '../services/itemService';
import { formatDate, formatRelativeTime } from '../utils/formatters';

export default function Dashboard() {
  const { user, showDashboardReveal } = useAuth();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('lost');
  const [flipSettle] = useState(() => Boolean(showDashboardReveal));

  useEffect(() => {
    let active = true;
    const loadSummary = async () => {
      try {
        const data = await itemService.getDashboardSummary();
        if (active) setSummary(data);
      } finally {
        if (active) setLoading(false);
      }
    };
    loadSummary();
    return () => {
      active = false;
    };
  }, []);

  const stats = summary?.stats || {
    myLostCount: 0,
    myFoundCount: 0,
    activeClaimsCount: 0,
    myRecoveredCount: 0,
  };

  return (
    <AppLayout
      title={`Welcome back, ${user?.name?.split(' ')[0] || 'Member'}`}
      subtitle="Monitor your reported items, active verification claims, and recovery status."
    >
      {/* Signature Pure-Black Hardware Command Console */}
      <div
        style={flipSettle ? { animationDelay: '950ms' } : undefined}
        className={`command-banner rounded-2xl p-6 mb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6 ${
          flipSettle ? 'hardware-hinge-tile' : ''
        }`}
      >
        <span className="pointer-events-none absolute left-3 top-2 font-mono text-[9px] text-white/20">+</span>
        <span className="pointer-events-none absolute right-3 top-2 font-mono text-[9px] text-white/20">+</span>

        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/12 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-emerald-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#10b981]" />
              LIVE · RECOVERY CONSOLE
            </span>
            <span className="font-mono text-[11px] text-[#9A9AA8]">
              {stats.unreadNotifications || 0} unread alert(s)
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-1">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-wider text-[#777786]">
                Total Reports Filed
              </p>
              <p className="font-serif text-4xl text-[#F5F5F7]">
                {loading ? '...' : String(stats.myLostCount + stats.myFoundCount).padStart(2, '0')}
              </p>
            </div>
            <div className="h-8 w-px bg-white/10 hidden sm:block" />
            <div className="flex items-center gap-3.5">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-wider text-[#777786]">
                  Verified Recoveries
                </p>
                <p className="font-serif text-3xl text-[#D4A853]">
                  {loading ? '...' : stats.myRecoveredCount}
                </p>
              </div>
              {(() => {
                const totalFiled = stats.myLostCount + stats.myFoundCount;
                const pct = totalFiled > 0 ? Math.min(100, Math.round((stats.myRecoveredCount / totalFiled) * 100)) : 0;
                const circ = 2 * Math.PI * 16;
                return (
                  <div className="hidden sm:flex items-center justify-center relative h-11 w-11 rounded-full bg-[#020203] border border-white/12 shadow-[inset_0_2px_6px_rgba(0,0,0,0.95)]">
                    <svg className="h-10 w-10 -rotate-90" viewBox="0 0 40 40">
                      <circle cx="20" cy="20" r="16" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="2.5" />
                      <circle
                        cx="20"
                        cy="20"
                        r="16"
                        fill="none"
                        stroke="#10B981"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeDasharray={circ}
                        strokeDashoffset={circ * (1 - pct / 100)}
                      />
                    </svg>
                    <span className="absolute font-mono text-[9px] font-bold text-[#F5F5F7]">
                      {pct}%
                    </span>
                  </div>
                );
              })()}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <Link to="/report-lost" className="btn-primary text-xs">
            <PlusCircle className="h-4 w-4" />
            Report Lost Item
          </Link>
          <Link to="/report-found" className="btn-secondary text-xs">
            <PackageCheck className="h-4 w-4 text-sky-400" />
            Report Found Item
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <StatCard
          title="My Lost Reports"
          value={loading ? '...' : stats.myLostCount}
          subtitle="Misplaced items logged"
          badge="LOST"
          icon={AlertCircle}
          accent="gold"
        />
        <StatCard
          title="My Found Reports"
          value={loading ? '...' : stats.myFoundCount}
          subtitle="Items turned in"
          badge="FOUND"
          icon={PackageCheck}
          accent="sky"
        />
        <StatCard
          title="Active Claims"
          value={loading ? '...' : stats.activeClaimsCount}
          subtitle="Submitted & incoming"
          badge="ACTIVE"
          icon={FileCheck2}
          accent="violet"
        />
        <StatCard
          title="Successfully Recovered"
          value={loading ? '...' : stats.myRecoveredCount}
          subtitle="Completed handovers"
          badge="VERIFIED"
          icon={CheckCircle2}
          accent="emerald"
        />
      </div>

      {/* Chart + Recent Notifications */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
        <div className="lg:col-span-7">
          <ActivityChart data={summary?.chartData || []} />
        </div>

        <div className="lg:col-span-5 surface-card rounded-2xl p-5 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-sky-400" />
              <h3 className="text-sm font-semibold text-[#F5F5F7]">Recent Activity &amp; Alerts</h3>
            </div>
            <Link to="/notifications" className="text-xs font-medium text-sky-400 hover:underline">
              View all
            </Link>
          </div>

          <div className="flex-1 space-y-2.5">
            {loading ? (
              <p className="text-xs text-[#9A9AA8] py-8 text-center">Loading activity...</p>
            ) : !summary?.recentNotifications?.length ? (
              <div className="py-8 text-center">
                <ShieldCheck className="h-8 w-8 text-sky-400/50 mx-auto mb-2" />
                <p className="text-xs text-[#9A9AA8]">
                  No recent activity yet. Notifications appear here as reports and claims progress.
                </p>
              </div>
            ) : (
              summary.recentNotifications.slice(0, 5).map((notif) => (
                <div
                  key={notif._id}
                  className="console-bezel-well rounded-xl p-3 flex items-start justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#F5F5F7] truncate">{notif.title}</p>
                    <p className="mt-0.5 text-[11px] text-[#9A9AA8] line-clamp-2">
                      {notif.message}
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-[10px] text-[#777786]">
                    {formatRelativeTime(notif.createdAt)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* My Lost / Found / Claims Tabs */}
      <div className="surface-card rounded-2xl overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.09] px-5 py-3.5">
          <div className="flex items-center gap-2">
            {[
              { id: 'lost', label: 'My Lost Items' },
              { id: 'found', label: 'My Found Items' },
              { id: 'claims', label: 'My Claims' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  activeTab === tab.id
                    ? 'bg-white/[0.08] text-[#F5F5F7] border border-white/[0.14]'
                    : 'text-[#9A9AA8] hover:text-[#F5F5F7] hover:bg-white/[0.04] border border-transparent'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <Link
            to={activeTab === 'claims' ? '/my-claims' : '/my-reports'}
            className="inline-flex items-center gap-1 text-xs font-medium text-sky-400 hover:text-sky-300"
          >
            Manage all
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="divide-y divide-white/[0.07]">
          {loading ? (
            <div className="p-8 text-center text-xs text-[#9A9AA8]">Loading records...</div>
          ) : activeTab === 'claims' ? (
            !summary?.recentClaims?.length ? (
              <div className="p-8 text-center text-xs text-[#9A9AA8]">
                You have not submitted any ownership claims yet.{' '}
                <Link
                  to="/explore?reportType=FOUND"
                  className="font-medium text-sky-400 hover:underline"
                >
                  Explore found items
                </Link>
              </div>
            ) : (
              summary.recentClaims.map((claim) => (
                <div
                  key={claim._id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 hover:bg-white/[0.03] transition-colors"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs text-[#777786]">{claim.claimId}</span>
                      <StatusBadge value={claim.status} kind="claim" />
                    </div>
                    <p className="mt-1 text-sm font-semibold text-[#F5F5F7]">
                      {claim.item?.title || 'Reported Item'}
                    </p>
                    <p className="text-xs text-[#9A9AA8]">
                      {claim.item?.location} &middot; Submitted {formatDate(claim.createdAt)}
                    </p>
                  </div>
                  <Link to="/my-claims" className="btn-secondary !py-1.5 !px-3 text-xs self-start">
                    Open Claim
                  </Link>
                </div>
              ))
            )
          ) : (
            (() => {
              const list =
                activeTab === 'lost'
                  ? summary?.recentLostItems || []
                  : summary?.recentFoundItems || [];
              if (!list.length) {
                return (
                  <div className="p-8 text-center text-xs text-[#9A9AA8]">
                    No {activeTab} items reported yet.
                  </div>
                );
              }
              return list.map((item) => (
                <div
                  key={item._id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 hover:bg-white/[0.03] transition-colors"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs text-[#777786]">{item.itemId}</span>
                      <StatusBadge value={item.status} kind="item" />
                    </div>
                    <p className="mt-1 text-sm font-semibold text-[#F5F5F7]">{item.title}</p>
                    <p className="text-xs text-[#9A9AA8]">
                      {item.category} &middot; {item.location} &middot; {formatDate(item.eventDate)}
                    </p>
                  </div>
                  <Link
                    to={`/items/${item._id}`}
                    className="btn-secondary !py-1.5 !px-3 text-xs self-start"
                  >
                    View Details
                  </Link>
                </div>
              ));
            })()
          )}
        </div>
      </div>
    </AppLayout>
  );
}
