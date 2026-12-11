import { useState } from 'react';
import { UploadCloud, X, ShieldAlert, CheckCircle2, AlertCircle } from 'lucide-react';
import { ITEM_CATEGORIES, CUSTODY_STATUSES } from '../../utils/constants';
import { resolveMediaUrl } from '../../utils/formatters';

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_SIZE_BYTES = 5 * 1024 * 1024;

export const ItemForm = ({
  reportType = 'LOST',
  initialValues = null,
  onSubmit,
  submitLabel,
  loading = false,
}) => {
  const isLost = reportType === 'LOST';

  const [form, setForm] = useState({
    title: initialValues?.title || '',
    category: initialValues?.category || 'Electronics',
    description: initialValues?.description || '',
    location: initialValues?.location || '',
    eventDate: initialValues?.eventDate
      ? new Date(initialValues.eventDate).toISOString().split('T')[0]
      : new Date().toISOString().split('T')[0],
    approximateTime: initialValues?.approximateTime || '',
    identifyingDetails: initialValues?.identifyingDetails || '',
    contactPreferences: initialValues?.contactPreferences || 'In-platform secure messaging',
    custodyStatus: initialValues?.custodyStatus || 'With Finder',
  });

  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(resolveMediaUrl(initialValues?.image?.url || ''));
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileSelect = (file) => {
    setError('');
    if (!file) return;
    if (!ALLOWED_TYPES.includes(file.type)) {
      setError('Unsupported image format. Please select a JPEG, PNG, or WEBP file.');
      return;
    }
    if (file.size > MAX_SIZE_BYTES) {
      setError('Image exceeds the 5 MB file size limit.');
      return;
    }
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleClearImage = () => {
    setImageFile(null);
    setPreviewUrl('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.title.trim().length < 2) {
      setError('Please enter an item name (at least 2 characters).');
      return;
    }
    if (form.description.trim().length < 10) {
      setError('Please provide a detailed description (at least 10 characters).');
      return;
    }
    if (form.location.trim().length < 2) {
      setError(`Please specify the ${isLost ? 'last seen' : 'found'} location.`);
      return;
    }

    const fd = new FormData();
    fd.append('title', form.title.trim());
    fd.append('category', form.category);
    fd.append('reportType', reportType);
    fd.append('description', form.description.trim());
    fd.append('location', form.location.trim());
    fd.append('eventDate', form.eventDate);
    fd.append('approximateTime', form.approximateTime.trim());
    fd.append('identifyingDetails', form.identifyingDetails.trim());
    if (isLost) {
      fd.append('contactPreferences', form.contactPreferences.trim());
    } else {
      fd.append('custodyStatus', form.custodyStatus);
    }
    if (imageFile) {
      fd.append('image', imageFile);
    }

    try {
      await onSubmit(fd);
    } catch (err) {
      setError(err?.message || 'Unable to submit report.');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="flex items-start gap-2.5 rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#9A9AA8] mb-2">
            Item Name *
          </label>
          <input
            type="text"
            name="title"
            value={form.title}
            onChange={handleChange}
            placeholder={isLost ? 'e.g., Space Black MacBook Pro 14"' : 'e.g., Brown Leather Wallet'}
            className="input-field"
            required
          />
        </div>

        <div>
          <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#9A9AA8] mb-2">
            Category *
          </label>
          <select
            name="category"
            value={form.category}
            onChange={handleChange}
            className="input-field"
          >
            {ITEM_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#9A9AA8] mb-2">
          Detailed Description *
        </label>
        <textarea
          name="description"
          rows={4}
          value={form.description}
          onChange={handleChange}
          placeholder={
            isLost
              ? 'Describe brand, color, model, case, and context of where it was last seen...'
              : 'Describe general appearance and where it was found without revealing secret ownership clues...'
          }
          className="input-field resize-y"
          required
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="md:col-span-1">
          <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#9A9AA8] mb-2">
            {isLost ? 'Last Seen Location *' : 'Found Location *'}
          </label>
          <input
            type="text"
            name="location"
            value={form.location}
            onChange={handleChange}
            placeholder="e.g., Central Library, 2nd Floor"
            className="input-field"
            required
          />
        </div>

        <div>
          <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#9A9AA8] mb-2">
            {isLost ? 'Date Lost *' : 'Date Found *'}
          </label>
          <input
            type="date"
            name="eventDate"
            value={form.eventDate}
            max={new Date().toISOString().split('T')[0]}
            onChange={handleChange}
            className="input-field"
            required
          />
        </div>

        <div>
          <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#9A9AA8] mb-2">
            Approximate Time
          </label>
          <input
            type="text"
            name="approximateTime"
            value={form.approximateTime}
            onChange={handleChange}
            placeholder="e.g., 2:30 PM"
            className="input-field"
          />
        </div>
      </div>

      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#9A9AA8]">
            {isLost ? 'Identifying Characteristics' : 'Distinguishing Details (Kept Private)'}
          </label>
          {!isLost && (
            <span className="inline-flex items-center gap-1 text-[11px] text-sky-400">
              <ShieldAlert className="h-3.5 w-3.5" />
              Hidden from public listings to verify true owners
            </span>
          )}
        </div>
        <textarea
          name="identifyingDetails"
          rows={3}
          value={form.identifyingDetails}
          onChange={handleChange}
          placeholder={
            isLost
              ? 'Serial number fragments, stickers, engravings, wallpaper, or unique wear marks...'
              : 'Record hidden markings, initials, contents, or serial digits used to verify claimant ownership...'
          }
          className="input-field"
        />
      </div>

      {isLost ? (
        <div>
          <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#9A9AA8] mb-2">
            Contact Preferences
          </label>
          <input
            type="text"
            name="contactPreferences"
            value={form.contactPreferences}
            onChange={handleChange}
            placeholder="e.g., In-platform secure messaging (private phone/email stays hidden)"
            className="input-field"
          />
          <p className="mt-1.5 text-[11px] text-[#777786]">
            Your email and phone number are never shown publicly on item cards.
          </p>
        </div>
      ) : (
        <div>
          <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#9A9AA8] mb-2">
            Current Item Custody Status *
          </label>
          <select
            name="custodyStatus"
            value={form.custodyStatus}
            onChange={handleChange}
            className="input-field"
          >
            {CUSTODY_STATUSES.map((cs) => (
              <option key={cs} value={cs}>
                {cs}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Image Upload */}
      <div>
        <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#9A9AA8] mb-2">
          {isLost ? 'Upload Reference Image (Optional)' : 'Upload Item Photograph (Recommended)'}
        </label>

        {previewUrl ? (
          <div className="relative rounded-2xl border border-white/10 bg-[#0B0C11] p-3">
            <img
              src={previewUrl}
              alt="Item preview"
              className="max-h-64 w-full rounded-xl object-contain bg-[#060609]"
            />
            <button
              type="button"
              onClick={handleClearImage}
              className="absolute right-5 top-5 flex h-8 w-8 items-center justify-center rounded-full bg-[#141419] border border-white/15 text-[#F5F5F7] hover:bg-rose-600 hover:border-rose-500"
              title="Remove image"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-[#0B0C11]/70 px-6 py-8 text-center transition-colors hover:border-sky-400/45 hover:bg-white/[0.03]">
            <UploadCloud className="h-8 w-8 text-sky-400 mb-2" />
            <span className="text-sm font-medium text-[#F5F5F7]">
              Click to upload an image
            </span>
            <span className="mt-1 text-xs text-[#777786]">
              JPEG, PNG, or WEBP up to 5 MB
            </span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => handleFileSelect(e.target.files?.[0])}
            />
          </label>
        )}
      </div>

      <div className="flex items-center justify-end gap-3 pt-2 border-t border-white/[0.08]">
        <button type="submit" disabled={loading} className="btn-primary px-6 py-3">
          <CheckCircle2 className="h-4 w-4" />
          <span>{loading ? 'Submitting Report...' : submitLabel || 'Submit Report'}</span>
        </button>
      </div>
    </form>
  );
};
