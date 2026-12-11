import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  Tag,
  ShieldCheck,
  Lock,
  Edit3,
  Trash2,
  CheckCircle2,
  FileCheck2,
  Package,
  UploadCloud,
  X,
  AlertCircle,
} from 'lucide-react';
import { Navbar } from '../components/layout/Navbar';
import { AmbientBackground } from '../components/common/AmbientBackground';
import { StatusBadge } from '../components/common/StatusBadge';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { ItemForm } from '../components/forms/ItemForm';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { itemService } from '../services/itemService';
import { claimService } from '../services/claimService';
import { extractApiError } from '../services/api';
import { formatDate, resolveMediaUrl } from '../utils/formatters';

export default function ItemDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, isAdmin } = useAuth();
  const { pushToast } = useNotifications();

  const [item, setItem] = useState(null);
  const [claimsCount, setClaimsCount] = useState(0);
  const [myExistingClaim, setMyExistingClaim] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Modals
  const [claimModalOpen, setClaimModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  // Claim form state
  const [claimForm, setClaimForm] = useState({
    explanation: '',
    verificationDetails: '',
    additionalInfo: '',
    evidenceNote: '',
  });
  const [evidenceFile, setEvidenceFile] = useState(null);
  const [claimError, setClaimError] = useState('');

  const loadItem = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await itemService.getItemById(id);
      setItem(data.item);
      setClaimsCount(data.claimsCount || 0);
      setMyExistingClaim(data.myExistingClaim || null);
    } catch (err) {
      setError(extractApiError(err, 'Unable to load item details.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadItem();
  }, [loadItem]);

  const handleSubmitClaim = async (e) => {
    e.preventDefault();
    setClaimError('');
    setActionLoading(true);

    try {
      const fd = new FormData();
      fd.append('itemId', item._id);
      fd.append('explanation', claimForm.explanation.trim());
      fd.append('verificationDetails', claimForm.verificationDetails.trim());
      fd.append('additionalInfo', claimForm.additionalInfo.trim());
      fd.append('evidenceNote', claimForm.evidenceNote.trim());
      if (evidenceFile) {
        fd.append('evidence', evidenceFile);
      }

      const created = await claimService.createClaim(fd);
      setClaimModalOpen(false);
      setMyExistingClaim(created);
      pushToast({
        type: 'success',
        title: 'Claim Submitted',
        message: `Claim ${created.claimId} sent for verification.`,
      });
      loadItem();
    } catch (err) {
      setClaimError(extractApiError(err, 'Unable to submit ownership claim.'));
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdateItem = async (formData) => {
    setActionLoading(true);
    try {
      await itemService.updateItem(item._id, formData);
      setEditModalOpen(false);
      pushToast({
        type: 'success',
        title: 'Report Updated',
        message: 'Your changes have been saved.',
      });
      await loadItem();
    } catch (err) {
      throw new Error(extractApiError(err, 'Failed to update report.'));
    } finally {
      setActionLoading(false);
    }
  };

  const handleMarkRecovered = async () => {
    setActionLoading(true);
    try {
      await itemService.markRecovered(item._id);
      pushToast({
        type: 'success',
        title: 'Marked as Recovered',
        message: 'Thank you for updating the item recovery status.',
      });
      await loadItem();
    } catch (err) {
      pushToast({
        type: 'error',
        title: 'Action Failed',
        message: extractApiError(err),
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async () => {
    setActionLoading(true);
    try {
      await itemService.deleteItem(item._id);
      pushToast({
        type: 'success',
        title: 'Report Deleted',
        message: 'The item report has been permanently removed.',
      });
      navigate('/my-reports', { replace: true });
    } catch (err) {
      pushToast({
        type: 'error',
        title: 'Delete Failed',
        message: extractApiError(err),
      });
      setDeleteDialogOpen(false);
    } finally {
      setActionLoading(false);
    }
  };

  const canManage = Boolean(item?.isOwner || isAdmin);
  const canClaim = Boolean(
    item &&
      !item.isOwner &&
      !['Recovered', 'Rejected', 'Pending Review'].includes(item.status) &&
      !myExistingClaim
  );

  return (
    <div className="min-h-screen flex flex-col">
      <AmbientBackground variant="dashboard" />
      <Navbar />

      <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6">
          <Link
            to="/explore"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9A9AA8] hover:text-[#F5F5F7]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Explore Items
          </Link>
        </div>

        {loading ? (
          <div className="surface-card rounded-2xl p-12 text-center text-sm text-[#9A9AA8]">
            Loading item details...
          </div>
        ) : error || !item ? (
          <div className="surface-card rounded-2xl p-12 text-center">
            <AlertCircle className="h-10 w-10 text-rose-400 mx-auto mb-3" />
            <h2 className="text-lg font-semibold text-[#F5F5F7]">Item Unavailable</h2>
            <p className="mt-1 text-sm text-[#9A9AA8]">{error || 'Report could not be found.'}</p>
            <Link to="/explore" className="btn-secondary mt-5 text-xs">
              Browse Reports
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
            {/* Left Image & Meta */}
            <div className="lg:col-span-5 space-y-5">
              <div className="surface-card rounded-2xl overflow-hidden">
                <div className="aspect-[4/3] w-full bg-[#0A0B10] flex items-center justify-center">
                  {resolveMediaUrl(item.image?.url) ? (
                    <img
                      src={resolveMediaUrl(item.image.url)}
                      alt={item.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-2 text-[#777786]">
                      <Package className="h-12 w-12" strokeWidth={1.5} />
                      <span className="font-mono text-xs uppercase tracking-wider">
                        No image uploaded
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div className="surface-card rounded-2xl p-5 space-y-3 text-xs">
                <div className="flex items-center justify-between text-[#9A9AA8]">
                  <span>Reference ID</span>
                  <span className="font-mono font-semibold text-[#F5F5F7]">{item.itemId}</span>
                </div>
                <div className="flex items-center justify-between text-[#9A9AA8]">
                  <span>Reported By</span>
                  <span className="font-medium text-[#F5F5F7]">
                    {item.reportedBy?.name || 'Community Member'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[#9A9AA8]">
                  <span>Submitted Claims</span>
                  <span className="font-mono font-medium text-[#F5F5F7]">{claimsCount}</span>
                </div>
                {item.custodyStatus && (
                  <div className="flex items-center justify-between text-[#9A9AA8]">
                    <span>Current Custody</span>
                    <span className="font-medium text-sky-300">{item.custodyStatus}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Right Main Details & Actions */}
            <div className="lg:col-span-7 space-y-6">
              <div className="surface-card rounded-2xl p-6 sm:p-7">
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  <StatusBadge value={item.reportType} kind="type" />
                  <StatusBadge value={item.status} kind="item" />
                  <span className="inline-flex items-center gap-1 rounded-full border border-white/12 bg-white/[0.04] px-2.5 py-0.5 text-[11px] text-[#F5F5F7]">
                    <Tag className="h-3 w-3 text-sky-400" />
                    {item.category}
                  </span>
                </div>

                <h1 className="font-display text-2xl sm:text-3xl font-medium tracking-tight text-[#F5F5F7]">
                  {item.title}
                </h1>

                <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-xl border border-white/[0.08] bg-[#070709]/65 p-4 text-xs">
                  <div className="flex items-center gap-2.5">
                    <MapPin className="h-4 w-4 text-sky-400 shrink-0" />
                    <div>
                      <p className="text-[#777786]">Location</p>
                      <p className="font-medium text-[#F5F5F7]">{item.location}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Calendar className="h-4 w-4 text-[#D4A853] shrink-0" />
                    <div>
                      <p className="text-[#777786]">
                        {item.reportType === 'LOST' ? 'Date Lost' : 'Date Found'}
                      </p>
                      <p className="font-medium text-[#F5F5F7]">{formatDate(item.eventDate)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Clock className="h-4 w-4 text-violet-400 shrink-0" />
                    <div>
                      <p className="text-[#777786]">Approximate Time</p>
                      <p className="font-medium text-[#F5F5F7]">
                        {item.approximateTime || 'Not specified'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-6">
                  <h2 className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#777786] mb-2">
                    Description
                  </h2>
                  <p className="text-sm text-[#F5F5F7]/90 leading-relaxed whitespace-pre-line">
                    {item.description}
                  </p>
                </div>

                {/* Identifying Details */}
                <div className="mt-6">
                  <h2 className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#777786] mb-2">
                    Identifying Information
                  </h2>
                  {item.identifyingDetailsProtected ? (
                    <div className="flex items-start gap-3 rounded-xl border border-sky-400/25 bg-sky-500/[0.07] p-4 text-xs text-sky-100/90">
                      <Lock className="h-4 w-4 text-sky-400 shrink-0 mt-0.5" />
                      <span>
                        Distinguishing details for found items are kept confidential on the server
                        to prevent fraudulent ownership claims. Submit a claim with your own
                        identifying proof to verify ownership.
                      </span>
                    </div>
                  ) : (
                    <p className="text-sm text-[#F5F5F7]/90 rounded-xl border border-white/[0.08] bg-[#070709]/65 p-4">
                      {item.identifyingDetails || 'No additional identifying details recorded.'}
                    </p>
                  )}
                </div>

                {/* Action Bar */}
                <div className="mt-7 pt-5 border-t border-white/[0.08] flex flex-wrap items-center gap-3">
                  {!item.isOwner && (
                    <>
                      {!isAuthenticated ? (
                        <Link to="/login" className="btn-primary text-xs">
                          <ShieldCheck className="h-4 w-4" />
                          Sign In to Submit Ownership Claim
                        </Link>
                      ) : myExistingClaim ? (
                        <Link to="/my-claims" className="btn-secondary text-xs">
                          <FileCheck2 className="h-4 w-4 text-sky-400" />
                          Claim Submitted ({myExistingClaim.status}) — Track Status
                        </Link>
                      ) : canClaim ? (
                        <button
                          type="button"
                          onClick={() => setClaimModalOpen(true)}
                          className="btn-primary text-xs"
                        >
                          <ShieldCheck className="h-4 w-4" />
                          Submit Ownership Claim
                        </button>
                      ) : (
                        <span className="text-xs text-[#9A9AA8]">
                          Claims are closed because this item is {item.status}.
                        </span>
                      )}
                    </>
                  )}

                  {canManage && (
                    <>
                      {item.status !== 'Recovered' && (
                        <button
                          type="button"
                          onClick={handleMarkRecovered}
                          disabled={actionLoading}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/35 bg-emerald-500/15 px-3.5 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25"
                        >
                          <CheckCircle2 className="h-4 w-4" />
                          Mark as Recovered
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setEditModalOpen(true)}
                        className="btn-secondary text-xs"
                      >
                        <Edit3 className="h-4 w-4" />
                        Edit Report
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteDialogOpen(true)}
                        className="btn-danger !py-2 !px-3.5 text-xs"
                      >
                        <Trash2 className="h-4 w-4" />
                        Delete
                      </button>
                      {claimsCount > 0 && (
                        <Link to="/my-claims" className="btn-secondary text-xs ml-auto">
                          Review Claims ({claimsCount})
                        </Link>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Claim Submission Modal */}
      {claimModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setClaimModalOpen(false)}
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
          />
          <div className="relative z-10 w-full max-w-xl rounded-2xl surface-card p-6 sm:p-7 max-h-[90vh] overflow-y-auto shadow-elevated">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="font-display text-xl font-medium text-[#F5F5F7]">
                  Submit Ownership Claim
                </h2>
                <p className="text-xs text-[#9A9AA8]">
                  Provide specific proof for <span className="text-[#F5F5F7]">{item?.title}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setClaimModalOpen(false)}
                className="rounded-lg p-1.5 text-[#777786] hover:bg-white/[0.06] hover:text-[#F5F5F7]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {claimError && (
              <div className="mb-4 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200">
                {claimError}
              </div>
            )}

            <form onSubmit={handleSubmitClaim} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#9A9AA8] mb-1.5">
                  Explanation of Ownership *
                </label>
                <textarea
                  rows={3}
                  required
                  minLength={15}
                  value={claimForm.explanation}
                  onChange={(e) => setClaimForm((p) => ({ ...p, explanation: e.target.value }))}
                  placeholder="Explain when and where you lost/left this item and how you recognize it..."
                  className="input-field"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#9A9AA8] mb-1.5">
                  Distinguishing Characteristics *
                </label>
                <textarea
                  rows={3}
                  required
                  minLength={5}
                  value={claimForm.verificationDetails}
                  onChange={(e) =>
                    setClaimForm((p) => ({ ...p, verificationDetails: e.target.value }))
                  }
                  placeholder="Describe unique scratches, serial digits, contents, engravings, or tags..."
                  className="input-field"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#9A9AA8] mb-1.5">
                  Additional Verification Information (Optional)
                </label>
                <input
                  type="text"
                  value={claimForm.additionalInfo}
                  onChange={(e) =>
                    setClaimForm((p) => ({ ...p, additionalInfo: e.target.value }))
                  }
                  placeholder="Purchase date, receipt reference, or lockscreen hint..."
                  className="input-field"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#9A9AA8] mb-1.5">
                  Supporting Evidence Image (Optional)
                </label>
                <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-white/15 bg-[#0B0C11] px-4 py-3 text-xs text-[#9A9AA8] hover:border-sky-400/45">
                  <UploadCloud className="h-4 w-4 text-sky-400 shrink-0" />
                  <span className="truncate">
                    {evidenceFile
                      ? evidenceFile.name
                      : 'Attach receipt, box serial photo, or prior photo (JPEG/PNG/WEBP)'}
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) => setEvidenceFile(e.target.files?.[0] || null)}
                  />
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setClaimModalOpen(false)}
                  className="btn-secondary text-xs"
                >
                  Cancel
                </button>
                <button type="submit" disabled={actionLoading} className="btn-primary text-xs">
                  {actionLoading ? 'Submitting Claim...' : 'Submit Claim'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Item Modal */}
      {editModalOpen && item && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setEditModalOpen(false)}
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
          />
          <div className="relative z-10 w-full max-w-3xl rounded-2xl surface-card p-6 sm:p-7 max-h-[90vh] overflow-y-auto shadow-elevated">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-display text-xl font-medium text-[#F5F5F7]">
                Edit Report ({item.itemId})
              </h2>
              <button
                type="button"
                onClick={() => setEditModalOpen(false)}
                className="rounded-lg p-1.5 text-[#777786] hover:bg-white/[0.06] hover:text-[#F5F5F7]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <ItemForm
              reportType={item.reportType}
              initialValues={item}
              onSubmit={handleUpdateItem}
              submitLabel="Save Changes"
              loading={actionLoading}
            />
          </div>
        </div>
      )}

      <ConfirmDialog
        open={deleteDialogOpen}
        title="Delete Item Report"
        message={`Are you sure you want to permanently remove "${item?.title}" (${item?.itemId})? Associated claims will also be removed.`}
        confirmLabel="Delete Report"
        loading={actionLoading}
        onConfirm={handleDelete}
        onCancel={() => setDeleteDialogOpen(false)}
      />
    </div>
  );
}
