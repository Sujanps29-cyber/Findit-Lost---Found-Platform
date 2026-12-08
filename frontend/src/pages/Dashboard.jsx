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
} from 'lucide-react';
import { AppLayout } from '../components/layout/AppLayout';
import { StatCard } from '../components/dashboard/StatCard';
import { ActivityChart } from '../components/dashboard/ActivityChart';
import { StatusBadge } from '../components/common/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { itemService } from '../services/itemService';
import { formatDate, formatRelativeTime } from '../utils/formatters';

export default function Dashboard() {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('lost');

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
      title={`Welcome back, ${user?.name?.split(' ')[0] || 'User'}`}
      subtitle="Monitor your reported items, active verification claims, and recovery status."
    >
      {/* Quick Action Banner */}
      <div className="surface-card rounded-2xl p-5 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-semibold text-slate-100">Need to file a new report?</h2>
          <p className="mt-1 text-xs text-slate-400">
            Log a misplaced item or register a found belonging to initiate secure matching.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link to="/report-lost" className="btn-primary text-xs">
            <PlusCircle className="h-4 w-4" />
            Report Lost Item
          </Link>
          <Link to="/report-found" className="btn-secondary text-xs">
            <PackageCheck className="h-4 w-4 text-blue-400" />
            Report Found Item
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <StatCard
          title="My Lost Reports"
          value={loading ? '...' : stats.myLostCount}
          subtitle="Total misplaced items logged"
          icon={AlertCircle}
          accent="amber"
        />
        <StatCard
          title="My Found Reports"
          value={loading ? '...' : stats.myFoundCount}
          subtitle="Total items turned in"
          icon={PackageCheck}
          accent="sky"
        />
        <StatCard
          title="Active Claims"
          value={loading ? '...' : stats.activeClaimsCount}
          subtitle="Submitted & incoming claims"
          icon={FileCheck2}
          accent="blue"
        />
        <StatCard
          title="Successfully Recovered"
          value={loading ? '...' : stats.myRecoveredCount}
          subtitle="Completed handovers"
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
              <Bell className="h-4 w-4 text-blue-400" />
              <h3 className="text-sm font-semibold text-slate-100">Recent Activity & Alerts</h3>
            </div>
            <Link to="/notifications" className="text-xs text-blue-400 hover:underline">
              View all
            </Link>
          </div>

          <div className="flex-1 space-y-2.5">
            {loading ? (
              <p className="text-xs text-slate-400 py-8 text-center">Loading activity...</p>
            ) : !summary?.recentNotifications?.length ? (
              <p className="text-xs text-slate-400 py-8 text-center">
                No recent activity yet. Notifications appear here as reports and claims progress.
              </p>
            ) : (
              summary.recentNotifications.slice(0, 5).map((notif) => (
                <div
                  key={notif._id}
                  className="rounded-xl border border-slate-800/70 bg-[#0B1120]/70 p-3 flex items-start justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-200 truncate">{notif.title}</p>
                    <p className="mt-0.5 text-[11px] text-slate-400 line-clamp-2">
                      {notif.message}
                    </p>
                  </div>
                  <span className="shrink-0 text-[10px] text-slate-500">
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
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 px-5 py-3.5">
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
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  activeTab === tab.id
                    ? 'bg-blue-600/20 text-blue-300 border border-blue-500/30'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 border border-transparent'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <Link
            to={activeTab === 'claims' ? '/my-claims' : '/my-reports'}
            className="inline-flex items-center gap-1 text-xs font-medium text-blue-400 hover:text-blue-300"
          >
            Manage all
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="divide-y divide-slate-800/60">
          {loading ? (
            <div className="p-8 text-center text-xs text-slate-400">Loading records...</div>
          ) : activeTab === 'claims' ? (
            !summary?.recentClaims?.length ? (
              <div className="p-8 text-center text-xs text-slate-400">
                You have not submitted any ownership claims yet.{' '}
                <Link to="/explore?reportType=FOUND" className="text-blue-400 hover:underline">
                  Explore found items
                </Link>
              </div>
            ) : (
              summary.recentClaims.map((claim) => (
                <div
                  key={claim._id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 hover:bg-slate-900/40"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs text-slate-500">{claim.claimId}</span>
                      <StatusBadge value={claim.status} kind="claim" />
                    </div>
                    <p className="mt-1 text-sm font-medium text-slate-100">
                      {claim.item?.title || 'Reported Item'}
                    </p>
                    <p className="text-xs text-slate-400">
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
                  <div className="p-8 text-center text-xs text-slate-400">
                    No {activeTab} items reported yet.
                  </div>
                );
              }
              return list.map((item) => (
                <div
                  key={item._id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 hover:bg-slate-900/40"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs text-slate-500">{item.itemId}</span>
                      <StatusBadge value={item.status} kind="item" />
                    </div>
                    <p className="mt-1 text-sm font-medium text-slate-100">{item.title}</p>
                    <p className="text-xs text-slate-400">
                      {item.category} &middot; {item.location} &middot; {formatDate(item.eventDate)}
                    </p>
                  </div>
                  <Link to={`/items/${item._id}`} className="btn-secondary !py-1.5 !px-3 text-xs self-start">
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
