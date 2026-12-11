import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  XCircle,
  Clock,
  Send,
  ShieldCheck,
  MessageSquare,
  FileCheck2,
  Handshake,
} from 'lucide-react';
import { AppLayout } from '../components/layout/AppLayout';
import { StatusBadge } from '../components/common/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { claimService } from '../services/claimService';
import { extractApiError } from '../services/api';
import { formatDate, formatDateTime, resolveMediaUrl } from '../utils/formatters';

export default function MyClaims() {
  const { user } = useAuth();
  const { lastClaimEvent, pushToast } = useNotifications();

  const [activeTab, setActiveTab] = useState('received');
  const [submitted, setSubmitted] = useState([]);
  const [received, setReceived] = useState([]);
  const [loading, setLoading] = useState(true);

  const [reviewNotesMap, setReviewNotesMap] = useState({});
  const [messageMap, setMessageMap] = useState({});
  const [busyId, setBusyId] = useState('');

  const loadClaims = useCallback(async () => {
    try {
      const data = await claimService.getMyClaims('all');
      setSubmitted(data.submitted || []);
      setReceived(data.received || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadClaims();
  }, [loadClaims, lastClaimEvent]);

  const handleReview = async (claimId, status) => {
    setBusyId(claimId);
    try {
      const notes = reviewNotesMap[claimId] || '';
      await claimService.reviewClaim(claimId, { status, reviewNotes: notes });
      pushToast({
        type: 'success',
        title: `Claim ${status}`,
        message: 'The claimant has been notified.',
      });
      await loadClaims();
    } catch (err) {
      pushToast({ type: 'error', title: 'Review Failed', message: extractApiError(err) });
    } finally {
      setBusyId('');
    }
  };

  const handleSendMessage = async (e, claimId) => {
    e.preventDefault();
    const text = (messageMap[claimId] || '').trim();
    if (!text) return;
    setBusyId(claimId);
    try {
      await claimService.addMessage(claimId, text);
      setMessageMap((p) => ({ ...p, [claimId]: '' }));
      await loadClaims();
    } catch (err) {
      pushToast({ type: 'error', title: 'Message Failed', message: extractApiError(err) });
    } finally {
      setBusyId('');
    }
  };

  const handleHandoverConfirm = async (claimId) => {
    setBusyId(claimId);
    try {
      const res = await claimService.confirmHandover(claimId);
      pushToast({
        type: 'success',
        title: 'Handover Updated',
        message: res.message,
      });
      await loadClaims();
    } catch (err) {
      pushToast({ type: 'error', title: 'Handover Failed', message: extractApiError(err) });
    } finally {
      setBusyId('');
    }
  };

  const activeList = activeTab === 'received' ? received : submitted;

  return (
    <AppLayout
      title="Claims & Handover Verification"
      subtitle="Review incoming ownership claims, communicate securely, and confirm dual-party handovers."
    >
      <div className="flex flex-wrap items-center gap-2 mb-6">
        <button
          type="button"
          onClick={() => setActiveTab('received')}
          className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
            activeTab === 'received'
              ? 'bg-white/[0.1] text-[#F5F5F7] border border-white/20'
              : 'bg-[#0E0E13] text-[#9A9AA8] border border-white/10 hover:text-[#F5F5F7]'
          }`}
        >
          Claims on My Items ({received.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('submitted')}
          className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
            activeTab === 'submitted'
              ? 'bg-white/[0.1] text-[#F5F5F7] border border-white/20'
              : 'bg-[#0E0E13] text-[#9A9AA8] border border-white/10 hover:text-[#F5F5F7]'
          }`}
        >
          Claims I Submitted ({submitted.length})
        </button>
      </div>

      {loading ? (
        <div className="surface-card rounded-2xl p-10 text-center text-sm text-[#9A9AA8]">
          Loading claims...
        </div>
      ) : activeList.length === 0 ? (
        <div className="surface-card rounded-2xl p-12 text-center">
          <FileCheck2 className="h-10 w-10 text-[#777786] mx-auto mb-3" />
          <h3 className="text-base font-semibold text-[#F5F5F7]">
            {activeTab === 'received'
              ? 'No incoming claims on your reports yet'
              : 'You have not submitted any claims yet'}
          </h3>
          <p className="mt-1 text-xs text-[#9A9AA8]">
            {activeTab === 'received'
              ? 'When another user submits proof of ownership for your report, it will appear here.'
              : 'Explore found items and submit an ownership claim when you spot your belonging.'}
          </p>
          {activeTab === 'submitted' && (
            <Link to="/explore?reportType=FOUND" className="btn-primary mt-5 text-xs">
              Explore Found Items
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {activeList.map((claim) => {
            const isOwner = activeTab === 'received';
            const evidenceUrl = resolveMediaUrl(claim.supportingEvidence?.url);
            const myConfirmed = isOwner
              ? claim.handoverConfirmations?.ownerConfirmed
              : claim.handoverConfirmations?.claimantConfirmed;
            const otherConfirmed = isOwner
              ? claim.handoverConfirmations?.claimantConfirmed
              : claim.handoverConfirmations?.ownerConfirmed;

            return (
              <div key={claim._id} className="surface-card rounded-2xl p-6 space-y-5">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-sky-400">
                        {claim.claimId}
                      </span>
                      <StatusBadge value={claim.status} kind="claim" />
                      {claim.item?.reportType && (
                        <StatusBadge value={claim.item.reportType} kind="type" />
                      )}
                    </div>
                    <h3 className="mt-1.5 text-lg font-semibold text-[#F5F5F7]">
                      {claim.item?.title || 'Item Report'}
                    </h3>
                    <p className="text-xs text-[#9A9AA8]">
                      {isOwner
                        ? `Claimant: ${claim.claimant?.name || 'User'}`
                        : `Reported by: ${claim.item?.reportedBy?.name || 'Community Member'}`}{' '}
                      &middot; Submitted {formatDate(claim.createdAt)}
                    </p>
                  </div>

                  {claim.item?._id && (
                    <Link
                      to={`/items/${claim.item._id}`}
                      className="btn-secondary !py-2 !px-3.5 text-xs self-start"
                    >
                      View Item ({claim.item.itemId})
                    </Link>
                  )}
                </div>

                {/* Claim Proof & Owner's Private Clue Comparison */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div className="rounded-xl border border-white/[0.08] bg-[#070709]/65 p-4 space-y-2.5 text-xs">
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#777786]">
                      Claimant Ownership Proof
                    </p>
                    <div>
                      <span className="text-[#777786]">Explanation:</span>
                      <p className="mt-0.5 text-[#F5F5F7]/90 leading-relaxed">
                        {claim.explanation}
                      </p>
                    </div>
                    <div>
                      <span className="text-[#777786]">Distinguishing Characteristics:</span>
                      <p className="mt-0.5 text-[#F5F5F7]/90 leading-relaxed">
                        {claim.verificationDetails}
                      </p>
                    </div>
                    {claim.additionalInfo && (
                      <div>
                        <span className="text-[#777786]">Additional Info:</span>
                        <p className="mt-0.5 text-[#9A9AA8]">{claim.additionalInfo}</p>
                      </div>
                    )}
                    {evidenceUrl && (
                      <div className="pt-2">
                        <span className="text-[#777786] block mb-1.5">Supporting Evidence:</span>
                        <a href={evidenceUrl} target="_blank" rel="noreferrer">
                          <img
                            src={evidenceUrl}
                            alt="Supporting evidence"
                            className="max-h-36 rounded-lg border border-white/10 object-cover"
                          />
                        </a>
                      </div>
                    )}
                  </div>

                  <div className="space-y-4">
                    {isOwner && claim.item?.identifyingDetails && (
                      <div className="rounded-xl border border-sky-400/25 bg-sky-500/[0.07] p-4 text-xs">
                        <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-sky-300 mb-1">
                          Your Private Identifying Notes
                        </p>
                        <p className="text-[#F5F5F7]/90 leading-relaxed">
                          {claim.item.identifyingDetails}
                        </p>
                      </div>
                    )}

                    {claim.reviewNotes && (
                      <div className="rounded-xl border border-white/[0.08] bg-[#070709]/65 p-4 text-xs">
                        <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#777786] mb-1">
                          Reviewer Notes
                        </p>
                        <p className="text-[#F5F5F7]">{claim.reviewNotes}</p>
                      </div>
                    )}

                    {/* Owner Review Controls */}
                    {isOwner && ['Pending', 'Under Review'].includes(claim.status) && (
                      <div className="rounded-xl border border-white/[0.09] bg-[#0B0C11] p-4 space-y-3">
                        <p className="text-xs font-semibold text-[#F5F5F7] flex items-center gap-1.5">
                          <ShieldCheck className="h-4 w-4 text-sky-400" />
                          Review Verification Decision
                        </p>
                        <input
                          type="text"
                          value={reviewNotesMap[claim._id] || ''}
                          onChange={(e) =>
                            setReviewNotesMap((p) => ({ ...p, [claim._id]: e.target.value }))
                          }
                          placeholder="Add verification note or handover location instructions..."
                          className="input-field text-xs"
                        />
                        <div className="flex flex-wrap items-center gap-2">
                          {claim.status === 'Pending' && (
                            <button
                              type="button"
                              disabled={busyId === claim._id}
                              onClick={() => handleReview(claim._id, 'Under Review')}
                              className="btn-secondary !py-1.5 !px-3 text-xs"
                            >
                              <Clock className="h-3.5 w-3.5 text-[#D4A853]" />
                              Mark Under Review
                            </button>
                          )}
                          <button
                            type="button"
                            disabled={busyId === claim._id}
                            onClick={() => handleReview(claim._id, 'Approved')}
                            className="btn-primary !py-1.5 !px-3 text-xs"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Approve Claim
                          </button>
                          <button
                            type="button"
                            disabled={busyId === claim._id}
                            onClick={() => handleReview(claim._id, 'Rejected')}
                            className="btn-danger !py-1.5 !px-3 text-xs"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            Reject
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Dual-Party Handover Confirmation */}
                    {claim.status === 'Approved' && (
                      <div className="rounded-xl border border-emerald-400/25 bg-emerald-500/[0.08] p-4 space-y-3">
                        <div className="flex items-center gap-2 text-xs font-semibold text-emerald-300">
                          <Handshake className="h-4 w-4" />
                          Dual-Confirmation Handover Process
                        </div>
                        <p className="text-xs text-[#F5F5F7]/85 leading-relaxed">
                          Once the physical handover takes place, both the reporter and the verified
                          claimant must confirm below to mark the item as Recovered.
                        </p>
                        <div className="flex flex-wrap items-center gap-3 text-[11px]">
                          <span
                            className={`rounded-full px-2.5 py-0.5 border font-mono ${
                              claim.handoverConfirmations?.ownerConfirmed
                                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/35'
                                : 'bg-[#070709] text-[#9A9AA8] border-white/12'
                            }`}
                          >
                            Reporter:{' '}
                            {claim.handoverConfirmations?.ownerConfirmed ? 'Confirmed' : 'Pending'}
                          </span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 border font-mono ${
                              claim.handoverConfirmations?.claimantConfirmed
                                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/35'
                                : 'bg-[#070709] text-[#9A9AA8] border-white/12'
                            }`}
                          >
                            Claimant:{' '}
                            {claim.handoverConfirmations?.claimantConfirmed
                              ? 'Confirmed'
                              : 'Pending'}
                          </span>
                        </div>
                        {!myConfirmed ? (
                          <button
                            type="button"
                            disabled={busyId === claim._id}
                            onClick={() => handleHandoverConfirm(claim._id)}
                            className="btn-primary !py-2 text-xs"
                          >
                            <CheckCircle2 className="h-4 w-4" />
                            {isOwner ? 'Confirm Item Handed Over' : 'Confirm Item Received'}
                          </button>
                        ) : (
                          <p className="text-xs text-emerald-300 font-medium">
                            You have confirmed handover.{' '}
                            {otherConfirmed
                              ? 'Recovery completed!'
                              : 'Waiting for the other party to confirm.'}
                          </p>
                        )}
                      </div>
                    )}

                    {claim.status === 'Completed' && (
                      <div className="rounded-xl border border-emerald-400/25 bg-emerald-500/10 p-4 text-xs text-emerald-200 flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 shrink-0" />
                        <span>
                          Handover confirmed by both parties. Item is officially marked as Recovered.
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Secure Claim Messaging Thread */}
                {claim.status !== 'Rejected' && (
                  <div className="border-t border-white/[0.08] pt-4">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#9A9AA8] mb-3">
                      <MessageSquare className="h-3.5 w-3.5 text-sky-400" />
                      Secure Claim Communication Thread
                    </div>

                    {claim.messages?.length > 0 && (
                      <div className="mb-3 max-h-48 overflow-y-auto space-y-2 rounded-xl border border-white/[0.08] bg-[#070709]/70 p-3">
                        {claim.messages.map((msg) => {
                          const isMine = msg.sender?._id === user?.id || msg.sender === user?.id;
                          return (
                            <div
                              key={msg._id}
                              className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                            >
                              <div
                                className={`max-w-[85%] rounded-xl px-3 py-2 text-xs ${
                                  isMine
                                    ? 'bg-sky-500/20 border border-sky-400/35 text-[#F5F5F7]'
                                    : 'bg-[#12131B] border border-white/10 text-[#F5F5F7]'
                                }`}
                              >
                                <span className="block text-[10px] font-medium text-[#9A9AA8] mb-0.5">
                                  {msg.sender?.name || msg.senderRole} &middot;{' '}
                                  {formatDateTime(msg.createdAt)}
                                </span>
                                <p>{msg.text}</p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {claim.status !== 'Completed' && (
                      <form
                        onSubmit={(e) => handleSendMessage(e, claim._id)}
                        className="flex items-center gap-2"
                      >
                        <input
                          type="text"
                          value={messageMap[claim._id] || ''}
                          onChange={(e) =>
                            setMessageMap((p) => ({ ...p, [claim._id]: e.target.value }))
                          }
                          placeholder="Send a secure verification question or handover coordination message..."
                          className="input-field text-xs py-2"
                        />
                        <button
                          type="submit"
                          disabled={busyId === claim._id || !(messageMap[claim._id] || '').trim()}
                          className="btn-primary !py-2 !px-3.5 text-xs shrink-0"
                        >
                          <Send className="h-3.5 w-3.5" />
                          Send
                        </button>
                      </form>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </AppLayout>
  );
}
