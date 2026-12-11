import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit3, Trash2, CheckCircle2, Eye, PlusCircle, X, FolderOpen } from 'lucide-react';
import { AppLayout } from '../components/layout/AppLayout';
import { StatusBadge } from '../components/common/StatusBadge';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { ItemForm } from '../components/forms/ItemForm';
import { itemService } from '../services/itemService';
import { extractApiError } from '../services/api';
import { useNotifications } from '../context/NotificationContext';
import { formatDate, resolveMediaUrl } from '../utils/formatters';

export default function MyReports() {
  const { pushToast } = useNotifications();
  const [tab, setTab] = useState('all');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingItem, setEditingItem] = useState(null);
  const [deletingItem, setDeletingItem] = useState(null);
  const [busy, setBusy] = useState(false);

  const loadReports = useCallback(async (selectedTab) => {
    setLoading(true);
    try {
      const data = await itemService.getMyItems(selectedTab);
      setItems(data || []);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReports(tab);
  }, [tab, loadReports]);

  const handleEditSave = async (formData) => {
    setBusy(true);
    try {
      await itemService.updateItem(editingItem._id, formData);
      setEditingItem(null);
      pushToast({ type: 'success', title: 'Report Updated', message: 'Changes saved.' });
      await loadReports(tab);
    } catch (err) {
      throw new Error(extractApiError(err, 'Failed to save changes.'));
    } finally {
      setBusy(false);
    }
  };

  const handleMarkRecovered = async (item) => {
    setBusy(true);
    try {
      await itemService.markRecovered(item._id);
      pushToast({
        type: 'success',
        title: 'Item Marked Recovered',
        message: `${item.title} has been marked as recovered.`,
      });
      await loadReports(tab);
    } catch (err) {
      pushToast({ type: 'error', title: 'Error', message: extractApiError(err) });
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingItem) return;
    setBusy(true);
    try {
      await itemService.deleteItem(deletingItem._id);
      setDeletingItem(null);
      pushToast({ type: 'success', title: 'Report Deleted', message: 'Report removed.' });
      await loadReports(tab);
    } catch (err) {
      pushToast({ type: 'error', title: 'Delete Failed', message: extractApiError(err) });
    } finally {
      setBusy(false);
    }
  };

  const tabs = [
    { id: 'all', label: 'All Reports' },
    { id: 'lost', label: 'Lost Items' },
    { id: 'found', label: 'Found Items' },
    { id: 'recovered', label: 'Recovered Items' },
  ];

  return (
    <AppLayout
      title="My Reports"
      subtitle="Manage your lost and found submissions, track incoming claims, and update recovery status."
    >
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="flex flex-wrap items-center gap-2">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                tab === t.id
                  ? 'bg-white/[0.1] text-[#F5F5F7] border border-white/20'
                  : 'bg-[#0E0E13] text-[#9A9AA8] border border-white/10 hover:text-[#F5F5F7]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2.5">
          <Link to="/report-lost" className="btn-primary text-xs">
            <PlusCircle className="h-4 w-4" />
            Report Lost
          </Link>
          <Link to="/report-found" className="btn-secondary text-xs">
            Report Found
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="surface-card rounded-2xl p-10 text-center text-sm text-[#9A9AA8]">
          Loading your reports...
        </div>
      ) : items.length === 0 ? (
        <div className="surface-card rounded-2xl p-12 text-center">
          <FolderOpen className="h-10 w-10 text-[#777786] mx-auto mb-3" />
          <h3 className="text-base font-semibold text-[#F5F5F7]">No reports in this view</h3>
          <p className="mt-1 text-xs text-[#9A9AA8]">
            Reports you submit will appear here for editing, claim tracking, and recovery updates.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((item) => {
            const imgUrl = resolveMediaUrl(item.image?.url);
            return (
              <div
                key={item._id}
                className="surface-card surface-card-hover rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
              >
                <div className="flex items-start gap-4 min-w-0">
                  <div className="h-20 w-24 shrink-0 rounded-xl overflow-hidden border border-white/10 bg-[#0A0B10] flex items-center justify-center">
                    {imgUrl ? (
                      <img src={imgUrl} alt={item.title} className="h-full w-full object-cover" />
                    ) : (
                      <span className="font-mono text-[10px] text-[#777786] uppercase">
                        {item.category}
                      </span>
                    )}
                  </div>
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs text-[#777786]">{item.itemId}</span>
                      <StatusBadge value={item.reportType} kind="type" />
                      <StatusBadge value={item.status} kind="item" />
                      {item.claimsSummary?.total > 0 && (
                        <Link
                          to="/my-claims"
                          className="rounded-full bg-sky-500/12 border border-sky-400/30 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-sky-300 hover:bg-sky-500/20"
                        >
                          {item.claimsSummary.total} claim(s)
                          {item.claimsSummary.pending > 0
                            ? ` (${item.claimsSummary.pending} pending)`
                            : ''}
                        </Link>
                      )}
                    </div>
                    <h3 className="text-base font-semibold text-[#F5F5F7] truncate">
                      {item.title}
                    </h3>
                    <p className="text-xs text-[#9A9AA8]">
                      {item.category} &middot; {item.location} &middot; {formatDate(item.eventDate)}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <Link to={`/items/${item._id}`} className="btn-secondary !py-2 !px-3 text-xs">
                    <Eye className="h-3.5 w-3.5" />
                    View
                  </Link>
                  <button
                    type="button"
                    onClick={() => setEditingItem(item)}
                    className="btn-secondary !py-2 !px-3 text-xs"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  {item.status !== 'Recovered' && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleMarkRecovered(item)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/12 border border-emerald-400/30 px-3 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Mark Recovered
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setDeletingItem(item)}
                    className="btn-danger !py-2 !px-3 text-xs"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {editingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setEditingItem(null)}
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
          />
          <div className="relative z-10 w-full max-w-3xl rounded-2xl surface-card p-6 sm:p-7 max-h-[90vh] overflow-y-auto shadow-elevated">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-display text-xl font-medium text-[#F5F5F7]">
                Edit Report ({editingItem.itemId})
              </h2>
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="rounded-lg p-1.5 text-[#777786] hover:bg-white/[0.06] hover:text-[#F5F5F7]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <ItemForm
              reportType={editingItem.reportType}
              initialValues={editingItem}
              onSubmit={handleEditSave}
              submitLabel="Save Changes"
              loading={busy}
            />
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deletingItem)}
        title="Delete Item Report"
        message={`Permanently delete "${deletingItem?.title}" (${deletingItem?.itemId})?`}
        confirmLabel="Delete Report"
        loading={busy}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeletingItem(null)}
      />
    </AppLayout>
  );
}
