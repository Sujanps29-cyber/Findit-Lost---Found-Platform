import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ShieldCheck } from 'lucide-react';
import { AppLayout } from '../components/layout/AppLayout';
import { ItemForm } from '../components/forms/ItemForm';
import { itemService } from '../services/itemService';
import { extractApiError } from '../services/api';
import { useNotifications } from '../context/NotificationContext';

export default function ReportFound() {
  const { pushToast } = useNotifications();
  const [loading, setLoading] = useState(false);
  const [createdItem, setCreatedItem] = useState(null);

  const handleSubmit = async (formData) => {
    setLoading(true);
    try {
      const item = await itemService.createItem(formData);
      setCreatedItem(item);
      pushToast({
        type: 'success',
        title: 'Found Item Logged',
        message: `Reference ID ${item.itemId} is now active for owner claims.`,
      });
    } catch (err) {
      throw new Error(extractApiError(err, 'Failed to submit found item report.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppLayout
      title="Report a Found Item"
      subtitle="Log found belongings securely while keeping distinguishing proof confidential."
    >
      {createdItem ? (
        <div className="surface-card rounded-2xl p-8 max-w-2xl mx-auto text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-400">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <h2 className="text-xl font-bold text-slate-50">Found Item Report Published</h2>
          <p className="mt-2 text-sm text-slate-400">
            Reference ID <span className="font-mono text-blue-300">{createdItem.itemId}</span> has
            been saved. Distinguishing details remain hidden to verify true claimants.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link to={`/items/${createdItem._id}`} className="btn-primary text-xs">
              View Published Report
            </Link>
            <Link to="/my-reports" className="btn-secondary text-xs">
              Go to My Reports
            </Link>
            <button
              type="button"
              onClick={() => setCreatedItem(null)}
              className="btn-secondary text-xs"
            >
              Log Another Found Item
            </button>
          </div>
        </div>
      ) : (
        <div className="surface-card rounded-2xl p-6 sm:p-8 max-w-4xl">
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-blue-500/20 bg-blue-500/[0.06] p-4">
            <ShieldCheck className="h-5 w-5 text-blue-400 shrink-0 mt-0.5" />
            <p className="text-xs text-slate-300 leading-relaxed">
              Distinguishing details entered below are withheld from public listings so only the
              genuine owner can verify them when submitting a claim.
            </p>
          </div>

          <ItemForm
            reportType="FOUND"
            onSubmit={handleSubmit}
            submitLabel="Publish Found Item Report"
            loading={loading}
          />
        </div>
      )}
    </AppLayout>
  );
}
