import React, { useRef, useState } from 'react';
import { Camera, Loader2 } from 'lucide-react';
import { crm } from './crmApi';
import { stampAndCompressImage } from './LeadEntryForm';

// Current GPS position, or null if unavailable/denied (the photo is still saved).
const getLocation = () =>
  new Promise((resolve) => {
    if (!navigator.geolocation) return resolve(null);

    const toLoc = (p) => ({
      latitude: p.coords.latitude,
      longitude: p.coords.longitude,
      accuracy: Math.round(p.coords.accuracy || 0),
    });

    navigator.geolocation.getCurrentPosition(
      (p) => resolve(toLoc(p)),
      () =>
        // retry once with low accuracy (works when GPS is slow)
        navigator.geolocation.getCurrentPosition(
          (p) => resolve(toLoc(p)),
          () => resolve(null),
          { enableHighAccuracy: false, timeout: 15000, maximumAge: 0 }
        ),
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 }
    );
  });

/**
 * Camera button for a lead that has no photo yet.
 * Props:
 *   lead        - the lead object (needs leadId, or an id like "UAE-LD-12")
 *   onUploaded  - called after a successful upload (use it to reload the list)
 */
export function AddLeadPhotoButton({ lead, onUploaded }) {
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const numericLeadId =
    lead?.leadId ?? Number(String(lead?.id).replace('UAE-LD-', ''));

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setError('');
    setBusy(true);
    try {
      const location = await getLocation();

      const clientPhotoId = crypto.randomUUID();
      const { blob, meta } = await stampAndCompressImage(file, {
        refId: clientPhotoId,
        location,
        clientPhotoId,
      });

      const jpg = new File([blob], `${clientPhotoId.slice(0, 8)}.jpg`, {
        type: 'image/jpeg',
      });

      await crm.uploadLeadImage(numericLeadId, jpg, meta);
      await onUploaded?.();
    } catch (err) {
      const d = err?.response?.data;
      setError(
        d?.message || d?.title || (typeof d === 'string' ? d : '') ||
          err?.message || 'Photo upload failed'
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <span className="inline-flex flex-col items-start" onClick={(e) => e.stopPropagation()}>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="environment"
        hidden
        onChange={handleFile}
      />
      <button
        type="button"
        disabled={busy}
        onClick={() => inputRef.current?.click()}
        title="Add site photo"
        aria-label="Add site photo"
        className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100 text-[10px] font-bold shrink-0 disabled:opacity-60"
      >
        {busy ? <Loader2 className="w-3 h-3 animate-spin" /> : <Camera className="w-3 h-3" />}
        <span>{busy ? 'Uploading...' : 'Add photo'}</span>
      </button>
      {error && <span className="text-[10px] text-rose-600 mt-0.5">{error}</span>}
    </span>
  );
}