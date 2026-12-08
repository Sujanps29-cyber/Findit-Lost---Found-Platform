import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  AlertCircle,
  PackageCheck,
  FileCheck2,
  CheckCircle2,
  Clock,
  Search,
  ShieldAlert,
  Trash2,
  Ban,
  UserCheck,
  Activity,
} from 'lucide-react';
import { AppLayout } from '../components/layout/AppLayout';
import { StatCard } from '../components/dashboard/StatCard';
import { StatusBadge } from '../components/common/StatusBadge';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { adminService } from '../services/adminService';
import { claimService } from '../services/claimService';
import { extractApiError } from '../services/api';
import { useNotifications } from '../context/NotificationContext';
import { formatDate, formatDateTime } from '../utils/formatters';

export default function AdminDashboard() {
  const { pushToast } = useNotifications();
  const [activeTab, setActiveTab] = useState('overview');
  const [overview, setOverview] = useState(null);
  const [users, setUsers] = useState([]);
  const [items, setItems] = useState([]);
  const [claims, setClaims] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const [userSearch, setUserSearch] = useState('');
  const [itemSearch, setItemSearch] = useState('');
  const [itemStatusFilter, setItemStatusFilter] = useState('');
  const [claimStatusFilter, setClaimStatusFilter] = useState('');
  const [auditTargetFilter, setAuditTargetFilter] = useState('');

  const [confirmAction, setConfirmAction] = useState(null);
  const [busy, setBusy] = useState(false);

  const loadOverview = useCallback(async () => {
    const data = await adminService.getOverview();
    setOverview(data);
  }, []);

  const loadUsers = useCallback(async () => {
    const data = await adminService.getUsers({ q: userSearch, limit: 30 });
    setUsers(data.users || []);
  }, [userSearch]);

  const loadItems = useCallback(async () => {
    const data = await adminService.getItems({
      q: itemSearch,
      status: itemStatusFilter,
      limit: 30,
    });
    setItems(data.items || []);
  }, [itemSearch, itemStatusFilter]);

  const loadClaims = useCallback(async () => {
    const data = await adminService.getClaims({ status: claimStatusFilter, limit: 30 });
    setClaims(data.claims || []);
  }, [claimStatusFilter]);

  const loadLogs = useCallback(async () => {
    const data = await adminService.getAuditLogs({ targetType: auditTargetFilter, limit: 40 });
    setAuditLogs(data.logs || []);
  }, [auditTargetFilter]);

  useEffect(() => {
    let active = true;
    const init = async () => {
      setLoading(true);
      try {
        await Promise.all([loadOverview(), loadUsers(), loadItems(), loadClaims(), loadLogs()]);
      } finally {
        if (active) setLoading(false);
      }
    };
    init();
    return () => {
      active = false;
    };
  }, [loadOverview, loadUsers, loadItems, loadClaims, loadLogs]);

  const handleConfirmExecute = async () => {
    if (!confirmAction) return;
    setBusy(true);
    try {
      if (confirmAction.type === 'user-status') {
        await adminService.updateUserStatus(confirmAction.id, confirmAction.nextStatus);
        pushToast({
          type: 'success',
          title: 'Account Updated',
          message: `User account ${confirmAction.nextStatus}.`,
        });
        await Promise.all([loadUsers(), loadOverview(), loadLogs()]);
      } else if (confirmAction.type === 'item-moderate') {
        await adminService.moderateItem(confirmAction.id, {
          status: confirmAction.nextStatus,
          moderationNotes: confirmAction.notes || '',
        });
        pushToast({
          type: 'success',
          title: 'Report Moderated',
          message: `Report status set to ${confirmAction.nextStatus}.`,
        });
        await Promise.all([loadItems(), loadOverview(), loadLogs()]);
      } else if (confirmAction.type === 'item-delete') {
        await adminService.deleteItem(confirmAction.id);
        pushToast({
          type: 'success',
          title: 'Report Removed',
          message: 'Item permanently deleted.',
        });
        await Promise.all([loadItems(), loadOverview(), loadLogs()]);
      } else if (confirmAction.type === 'claim-review') {
        await claimService.reviewClaim(confirmAction.id, {
          status: confirmAction.nextStatus,
          reviewNotes: 'Reviewed by platform administrator.',
        });
        pushToast({
          type: 'success',
          title: 'Claim Updated',
          message: `Claim marked ${confirmAction.nextStatus}.`,
        });
        await Promise.all([loadClaims(), loadOverview(), loadLogs()]);
      }
      setConfirmAction(null);
    } catch (err) {
      pushToast({ type: 'error', title: 'Action Failed', message: extractApiError(err) });
    } finally {
      setBusy(false);
    }
  };

  const stats = overview?.stats || {
    totalUsers: 0,
    totalLost: 0,
    totalFound: 0,
    activeClaims: 0,
    completedRecoveries: 0,
    pendingReports: 0,
  };

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'users', label: `Users (${stats.totalUsers})` },
    { id: 'items', label: `Reported Items (${stats.totalLost + stats.totalFound})` },
    { id: 'claims', label: `Claims (${claims.length})` },
    { id: 'audit', label: 'Audit Logs' },
  ];

  return (
    <AppLayout
      title="Administrator Console"
      subtitle="Platform moderation, user management, claim oversight, and immutable audit logs."
    >
      {/* Top KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-6">
        <StatCard title="Registered Users" value={stats.totalUsers} icon={Users} accent="blue" />
        <StatCard title="Lost Reports" value={stats.totalLost} icon={AlertCircle} accent="amber" />
        <StatCard title="Found Reports" value={stats.totalFound} icon={PackageCheck} accent="sky" />
        <StatCard title="Active Claims" value={stats.activeClaims} icon={FileCheck2} accent="blue" />
        <StatCard
          title="Recoveries"
          value={stats.completedRecoveries}
          icon={CheckCircle2}
          accent="emerald"
        />
        <StatCard
          title="Pending Review"
          value={stats.pendingReports}
          icon={Clock}
          accent="slate"
        />
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 mb-6">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveTab(t.id)}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
              activeTab === t.id
                ? 'bg-blue-600/20 text-blue-300 border border-blue-500/30'
                : 'bg-slate-900/70 text-slate-400 border border-slate-800 hover:text-slate-200'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="surface-card rounded-2xl p-12 text-center text-sm text-slate-400">
          Loading administrator console...
        </div>
      ) : activeTab === 'overview' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 surface-card rounded-2xl p-5">
            <h3 className="text-sm font-semibold text-slate-100 mb-4">Reports by Category</h3>
            <div className="space-y-3">
              {(overview?.categoryStats || []).length === 0 ? (
                <p className="text-xs text-slate-400">No item category data available.</p>
              ) : (
                overview.categoryStats.map((cat) => {
                  const total = Math.max(1, stats.totalLost + stats.totalFound);
                  const pct = Math.round((cat.count / total) * 100);
                  return (
                    <div key={cat.category} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-300">{cat.category}</span>
                        <span className="font-mono text-slate-400">
                          {cat.count} ({pct}%)
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-blue-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="lg:col-span-7 surface-card rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-blue-400" />
                <h3 className="text-sm font-semibold text-slate-100">Recent Platform Activity</h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('audit')}
                className="text-xs text-blue-400 hover:underline"
              >
                Full Audit Log
              </button>
            </div>
            <div className="divide-y divide-slate-800/70">
              {(overview?.recentActivities || []).map((log) => (
                <div key={log._id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                  <div className="min-w-0">
                    <span className="font-mono font-semibold text-blue-300">{log.action}</span>
                    <p className="text-slate-400 truncate">
                      {log.actorEmail} &middot; {log.targetType} ({log.targetId || '—'})
                    </p>
                  </div>
                  <span className="shrink-0 text-[11px] text-slate-500">
                    {formatDateTime(log.timestamp)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : activeTab === 'users' ? (
        <div className="surface-card rounded-2xl overflow-hidden">
          <div className="p-4 border-b border-slate-800/80 flex items-center justify-between gap-3">
            <div className="relative w-full max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
              <input
                type="text"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Search users by name, email, or phone..."
                className="input-field pl-9 py-2 text-xs"
              />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#0A101D] text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="px-4 py-3 font-semibold">User</th>
                  <th className="px-4 py-3 font-semibold">Phone</th>
                  <th className="px-4 py-3 font-semibold">Role</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Joined</th>
                  <th className="px-4 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-900/40">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-100">{u.name}</p>
                      <p className="text-slate-400">{u.email}</p>
                    </td>
                    <td className="px-4 py-3 text-slate-300">{u.phone}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-medium border ${
                          u.role === 'admin'
                            ? 'bg-blue-500/15 text-blue-300 border-blue-500/30'
                            : 'bg-slate-800 text-slate-300 border-slate-700'
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-medium border ${
                          u.accountStatus === 'active'
                            ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/25'
                            : 'bg-rose-500/10 text-rose-300 border-rose-500/25'
                        }`}
                      >
                        {u.accountStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-400">{formatDate(u.createdAt)}</td>
                    <td className="px-4 py-3 text-right">
                      {u.role !== 'admin' && (
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmAction({
                              type: 'user-status',
                              id: u.id,
                              nextStatus: u.accountStatus === 'active' ? 'suspended' : 'active',
                              title:
                                u.accountStatus === 'active'
                                  ? 'Suspend User Account'
                                  : 'Activate User Account',
                              message: `Change account status for ${u.email}?`,
                            })
                          }
                          className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-medium ${
                            u.accountStatus === 'active'
                              ? 'border-rose-500/30 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20'
                              : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20'
                          }`}
                        >
                          {u.accountStatus === 'active' ? (
                            <>
                              <Ban className="h-3 w-3" /> Suspend
                            </>
                          ) : (
                            <>
                              <UserCheck className="h-3 w-3" /> Activate
                            </>
                          )}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : activeTab === 'items' ? (
        <div className="surface-card rounded-2xl overflow-hidden">
          <div className="p-4 border-b border-slate-800/80 flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[220px] max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
              <input
                type="text"
                value={itemSearch}
                onChange={(e) => setItemSearch(e.target.value)}
                placeholder="Search item title, ID, or location..."
                className="input-field pl-9 py-2 text-xs"
              />
            </div>
            <select
              value={itemStatusFilter}
              onChange={(e) => setItemStatusFilter(e.target.value)}
              className="rounded-xl bg-[#0B1120] border border-slate-800 px-3 py-2 text-xs text-slate-200"
            >
              <option value="">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Under Claim">Under Claim</option>
              <option value="Recovered">Recovered</option>
              <option value="Pending Review">Pending Review</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#0A101D] text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="px-4 py-3 font-semibold">Item</th>
                  <th className="px-4 py-3 font-semibold">Type</th>
                  <th className="px-4 py-3 font-semibold">Reporter</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold text-right">Moderation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {items.map((item) => (
                  <tr key={item._id} className="hover:bg-slate-900/40">
                    <td className="px-4 py-3">
                      <Link
                        to={`/items/${item._id}`}
                        className="font-semibold text-slate-100 hover:text-blue-400"
                      >
                        {item.title}
                      </Link>
                      <p className="text-slate-400 font-mono text-[11px]">
                        {item.itemId} &middot; {item.location}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge value={item.reportType} kind="type" />
                    </td>
                    <td className="px-4 py-3 text-slate-300">
                      {item.reportedBy?.name}
                      <p className="text-[11px] text-slate-500">{item.reportedBy?.email}</p>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge value={item.status} kind="item" />
                    </td>
                    <td className="px-4 py-3 text-right space-x-1.5 whitespace-nowrap">
                      {item.status !== 'Active' && item.status !== 'Recovered' && (
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmAction({
                              type: 'item-moderate',
                              id: item._id,
                              nextStatus: 'Active',
                              title: 'Approve Report',
                              message: `Set "${item.title}" to Active?`,
                            })
                          }
                          className="rounded-lg border border-blue-500/30 bg-blue-500/10 px-2.5 py-1 text-[11px] text-blue-300 hover:bg-blue-500/20"
                        >
                          Approve
                        </button>
                      )}
                      {item.status !== 'Rejected' && (
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmAction({
                              type: 'item-moderate',
                              id: item._id,
                              nextStatus: 'Rejected',
                              notes: 'Flagged during administrative moderation.',
                              title: 'Reject Suspicious Report',
                              message: `Hide "${item.title}" from public discovery as Rejected?`,
                            })
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-[11px] text-amber-300 hover:bg-amber-500/20"
                        >
                          <ShieldAlert className="h-3 w-3" /> Reject
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmAction({
                            type: 'item-delete',
                            id: item._id,
                            title: 'Delete Item Report',
                            message: `Permanently delete "${item.title}" (${item.itemId})?`,
                          })
                        }
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-[11px] text-rose-300 hover:bg-rose-500/20"
                      >
                        <Trash2 className="h-3 w-3" /> Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : activeTab === 'claims' ? (
        <div className="surface-card rounded-2xl overflow-hidden">
          <div className="p-4 border-b border-slate-800/80 flex items-center justify-between">
            <select
              value={claimStatusFilter}
              onChange={(e) => setClaimStatusFilter(e.target.value)}
              className="rounded-xl bg-[#0B1120] border border-slate-800 px-3 py-2 text-xs text-slate-200"
            >
              <option value="">All Claim Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Under Review">Under Review</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
              <option value="Completed">Completed</option>
            </select>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#0A101D] text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="px-4 py-3 font-semibold">Claim</th>
                  <th className="px-4 py-3 font-semibold">Item</th>
                  <th className="px-4 py-3 font-semibold">Claimant</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold text-right">Admin Review</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {claims.map((c) => (
                  <tr key={c._id} className="hover:bg-slate-900/40">
                    <td className="px-4 py-3">
                      <span className="font-mono font-semibold text-blue-300">{c.claimId}</span>
                      <p className="text-[11px] text-slate-400 line-clamp-1 max-w-xs">
                        {c.verificationDetails}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-slate-200">
                      {c.item?.title || '—'}
                      <p className="text-[11px] text-slate-500 font-mono">{c.item?.itemId}</p>
                    </td>
                    <td className="px-4 py-3 text-slate-300">
                      {c.claimant?.name}
                      <p className="text-[11px] text-slate-500">{c.claimant?.email}</p>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge value={c.status} kind="claim" />
                    </td>
                    <td className="px-4 py-3 text-right space-x-1.5 whitespace-nowrap">
                      {['Pending', 'Under Review'].includes(c.status) && (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmAction({
                                type: 'claim-review',
                                id: c._id,
                                nextStatus: 'Approved',
                                title: 'Approve Ownership Claim',
                                message: `Approve claim ${c.claimId} on behalf of moderation?`,
                              })
                            }
                            className="rounded-lg border border-blue-500/30 bg-blue-500/10 px-2.5 py-1 text-[11px] text-blue-300 hover:bg-blue-500/20"
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmAction({
                                type: 'claim-review',
                                id: c._id,
                                nextStatus: 'Rejected',
                                title: 'Reject Ownership Claim',
                                message: `Reject claim ${c.claimId}?`,
                              })
                            }
                            className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-[11px] text-rose-300 hover:bg-rose-500/20"
                          >
                            Reject
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="surface-card rounded-2xl overflow-hidden">
          <div className="p-4 border-b border-slate-800/80 flex items-center justify-between">
            <select
              value={auditTargetFilter}
              onChange={(e) => setAuditTargetFilter(e.target.value)}
              className="rounded-xl bg-[#0B1120] border border-slate-800 px-3 py-2 text-xs text-slate-200"
            >
              <option value="">All Target Types</option>
              <option value="User">User</option>
              <option value="Item">Item</option>
              <option value="Claim">Claim</option>
              <option value="System">System</option>
            </select>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#0A101D] text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="px-4 py-3 font-semibold">Timestamp</th>
                  <th className="px-4 py-3 font-semibold">Action</th>
                  <th className="px-4 py-3 font-semibold">Actor</th>
                  <th className="px-4 py-3 font-semibold">Target</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {auditLogs.map((log) => (
                  <tr key={log._id} className="hover:bg-slate-900/40">
                    <td className="px-4 py-3 text-slate-400 whitespace-nowrap">
                      {formatDateTime(log.timestamp)}
                    </td>
                    <td className="px-4 py-3 font-mono text-blue-300">{log.action}</td>
                    <td className="px-4 py-3 text-slate-300">{log.actorEmail}</td>
                    <td className="px-4 py-3 text-slate-400">
                      {log.targetType}: <span className="font-mono text-slate-200">{log.targetId || '—'}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmAction)}
        title={confirmAction?.title || 'Confirm Action'}
        message={confirmAction?.message || ''}
        confirmLabel="Confirm"
        variant={
          confirmAction?.type === 'item-delete' || confirmAction?.nextStatus === 'suspended'
            ? 'danger'
            : 'primary'
        }
        loading={busy}
        onConfirm={handleConfirmExecute}
        onCancel={() => setConfirmAction(null)}
      />
    </AppLayout>
  );
}
