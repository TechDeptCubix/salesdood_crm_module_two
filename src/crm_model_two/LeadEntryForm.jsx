import React, { useState, useRef, useEffect } from 'react';
import {
  Building,
  User,
  Phone,
  Mail,
  Tag,
  Car,
  Calendar,
  CheckCircle2,
  PlusCircle,
  MapPin,
  UserCheck,
  AlertCircle,
  Loader2,
  ChevronDown,
  Camera,
  X,
  Navigation,
  CloudOff,
  HardDrive,
  FolderOpen,
  Trash2
} from 'lucide-react';
import {
  MAKES_LIST,
  CATEGORIES_LIST,
  CATEGORIES_WITH_SERVICES,
  LEAD_SOURCES_LIST,
  VEHICLE_YEARS_LIST
} from '../constants';
import { ProductSelectorSection } from './ProductSelectorSection';
import { QuickContactActions } from './QuickContactActions';

import { OutboxPanel } from './OutboxPanel';
import { StorageWarning } from './StorageWarning';
import { useOutbox } from './useOutbox';
import {
  newClientId,
  buildLeadPayload,
  isRetryableError,
  isQuotaError,
  requestPersistence,
  withTimeout,
  extractLeadId,
  SEND_TIMEOUT_MS
} from './outbox';
import {
  upsertDraft,
  getLatestDraft,
  getAllDrafts,
  saveDraftPhoto,
  getDraftPhotos,
  deleteDraftPhoto,
  clearDraft
} from './draftDb';

const departments_list = ['WM-DXB', 'WM-AUH', 'ASG', 'WM-SAJAA'];

/* ----------------------------- Validation ----------------------------- */

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_REGEX = /^(\+|00)?[0-9\s-]{9,15}$/;

const validateForm = (data) => {
  const errors = {};

  if (!data.contactPerson.trim()) {
    errors.contactPerson = 'Contact person is required';
  } else if (data.contactPerson.trim().length < 2) {
    errors.contactPerson = 'Enter a valid name';
  }

  if (!data.phone.trim()) {
    errors.phone = 'Phone number is required';
  } else if (!PHONE_REGEX.test(data.phone.trim())) {
    errors.phone = 'Enter a valid phone number (e.g. +971 50 000 0000)';
  }

  if (!data.source) errors.source = 'Lead source is required';
  if (!data.make || !data.make.trim()) errors.make = 'Make / brand is required';
  if (!data.model.trim()) errors.model = 'Model / product description is required';
  if (!data.year) errors.year = 'Year is required';

  if (data.email.trim() && !EMAIL_REGEX.test(data.email.trim())) {
    errors.email = 'Enter a valid email address (e.g. client@company.ae)';
  }

  if (data.budgetAed !== '' && (isNaN(Number(data.budgetAed)) || Number(data.budgetAed) < 0)) {
    errors.budgetAed = 'Enter a valid amount (0 or more)';
  }

  return errors;
};

const FIELD_IDS = {
  contactPerson: 'form-contactPerson',
  phone: 'form-phone',
  source: 'form-leadSource',
  make: 'form-make-select',
  model: 'form-model',
  year: 'form-year',
  customerName: 'form-customerName',
  email: 'form-email',
  subCategory: 'form-category',
  budgetAed: 'form-bookedAmount',
  department: 'form-department',
  assignedAgent: 'form-assignedAgent'
};

const FIELD_ORDER = Object.keys(FIELD_IDS);

/* ----------------------- Native Image Processing ------------------------ */

async function computeSha256(blob) {
  try {
    if (!window.crypto?.subtle) return null;
    const buffer = await blob.arrayBuffer();
    const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
    return Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  } catch {
    return null;
  }
}

export async function stampAndCompressImage(file, { refId, location, clientPhotoId }) {
  const capturedAt = Date.now();
  const objectUrl = URL.createObjectURL(file);

  try {
    const img = await new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Could not read captured image'));
      image.src = objectUrl;
    });

    const MAX_DIM = 1600;
    let width = img.naturalWidth || img.width;
    let height = img.naturalHeight || img.height;

    if (width > MAX_DIM || height > MAX_DIM) {
      if (width >= height) {
        height = Math.round((height * MAX_DIM) / width);
        width = MAX_DIM;
      } else {
        width = Math.round((width * MAX_DIM) / height);
        height = MAX_DIM;
      }
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, width, height);

    const barHeight = Math.max(36, Math.round(height * 0.055));
    ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
    ctx.fillRect(0, height - barHeight, width, barHeight);

    const fontSize = Math.max(12, Math.round(barHeight * 0.42));
    ctx.font = `600 ${fontSize}px sans-serif`;
    ctx.fillStyle = '#ffffff';
    ctx.textBaseline = 'middle';

    const dateStr = new Date(capturedAt).toLocaleString();
    const locStr = location
      ? `${location.latitude.toFixed(5)}, ${location.longitude.toFixed(5)} (±${location.accuracy}m)`
      : 'No GPS';
    const stampText = `${dateStr}  |  ${locStr}  |  Ref: ${refId.slice(0, 8)}`;

    ctx.fillText(stampText, 12, height - barHeight / 2, width - 24);

    const blob = await new Promise((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error('Image compression failed'))),
        'image/jpeg',
        0.82
      );
    });

    const sha256 = await computeSha256(blob);

    return {
      blob,
      meta: {
        clientPhotoId,
        capturedAt,
        latitude: location?.latitude ?? null,
        longitude: location?.longitude ?? null,
        accuracy: location?.accuracy ?? null,
        locationSource: location ? 'device' : 'none',
        sha256,
        width,
        height
      }
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

/* --------------------------- Modern UI Helpers -------------------------- */

const inputClass = (hasError, hasIcon = true) =>
  `w-full ${hasIcon ? 'pl-9' : 'px-3.5'} pr-3.5 py-2.5 text-xs font-medium rounded-lg border appearance-none transition-all duration-150 ease-in-out
   bg-white text-slate-800 placeholder:text-slate-400 focus:outline-none ${
     hasError
       ? 'border-rose-400 bg-rose-50/20 text-rose-900 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20'
       : 'border-slate-200 hover:border-slate-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20'
   }`;

function Field({ label, required, error, children }) {
  return (
    <div className="min-w-0 space-y-1.5">
      <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider">
        {label} {required && <span className="text-rose-500 font-bold ml-0.5">*</span>}
      </label>
      {children}
      {error && (
        <p className="flex items-center gap-1.5 text-rose-600 text-[11px] font-medium mt-1.5" role="alert">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}

function SectionTitle({ title, hint }) {
  return (
    <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
      <div className="flex items-center gap-2">
        <h4 className="text-sm font-semibold text-slate-900 tracking-tight">{title}</h4>
      </div>
      {hint && <span className="text-xs text-slate-400 font-normal">{hint}</span>}
    </div>
  );
}

const MAX_PHOTOS = 1;
const LATE_LOCATION_WAIT_MS = 30000;
const COLD_START_GPS_TIMEOUT_MS = 300000;

const getInitialForm = () => ({
  customerName: '',
  email: '',
  phone: '',
  contactPerson: '',
  source: LEAD_SOURCES_LIST[0],
  make: MAKES_LIST[0],
  model: '',
  year: VEHICLE_YEARS_LIST[0],
  mainCategory: '',
  subCategory: '',
  budgetAed: '',
  department: 'WM-DXB',
  assignedAgent:  '',
  notes: ''
});

export function LeadEntryForm({
  onSubmitLead,
  onUploadLeadImage,
  onUploadsComplete,
  onUpdateLeadLocation,
  onOpenLead,
  salesAgents = []

}) {


  const [selectedMakeOption, setSelectedMakeOption] = useState(MAKES_LIST[0]);
  const [customMake, setCustomMake] = useState('');

  const [formData, setFormData] = useState(getInitialForm());
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  const [selectedProducts, setSelectedProducts] = useState([]);
  const [successMsg, setSuccessMsg] = useState(false);

  // --- Site proof: GPS + photos ---
  const [location, setLocation] = useState(null);
  const [gettingLocation, setGettingLocation] = useState(false);
  const [locationError, setLocationError] = useState('');
  const [images, setImages] = useState([]);
  const [processingPhoto, setProcessingPhoto] = useState(false);
  const [photoError, setPhotoError] = useState('');

  // --- Local-first Draft State & Drawer ---
  const [draftId, setDraftId] = useState(() => newClientId());
  const [draftReady, setDraftReady] = useState(false);
  const [draftSavedAt, setDraftSavedAt] = useState(null);
  const [restoredDraft, setRestoredDraft] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [savedDraftsList, setSavedDraftsList] = useState([]);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const [lastSaved, setLastSaved] = useState(null);
  const [persistStatus, setPersistStatus] = useState(null);
  const [storageFull, setStorageFull] = useState(false);

  const mountedRef = useRef(true);
  const draftIdRef = useRef(draftId);
  const imagesRef = useRef(images);
  const locationReqIdRef = useRef(0);
  const locationPromiseRef = useRef(null);
  const fileInputRef = useRef(null);

  draftIdRef.current = draftId;
  imagesRef.current = images;



  const agentKey = salesAgents.join('|');
  useEffect(() => {
    if (salesAgents.length && !salesAgents.includes(formData.assignedAgent)) {
      setFormData((prev) => ({ ...prev, assignedAgent: salesAgents[0] }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [agentKey, formData.assignedAgent]);

  const {
    entries,
    syncing,
    online,
    notice,
    storageMode,
    confirmedLeadIds,
    enqueue,
    resolveLocation,
    syncNow
  } = useOutbox({
    onSubmitLead,
    onUpdateLeadLocation,
    onUploadLeadImage,
    onEntryComplete: (entry) => {
      if (entry.leadId) onUploadsComplete?.(entry.leadId);
    }
  });

  /* ---------------------------- GPS ---------------------------- */

  const requestLocation = (targetDraftId = draftIdRef.current) => {
    const reqId = ++locationReqIdRef.current;
    const isCurrent = () => mountedRef.current && locationReqIdRef.current === reqId;

    const promise = new Promise((resolve) => {
      if (!navigator.geolocation) {
        if (isCurrent()) setLocationError('Location is not supported by this browser');
        resolve(null);
        return;
      }
      setGettingLocation(true);
      setLocationError('');

      const onSuccess = async (pos) => {
        const loc = {
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          accuracy: Math.round(pos.coords.accuracy || 0),
          timestamp: new Date().toLocaleTimeString()
        };

        try {
          await upsertDraft(targetDraftId, { location: loc });
          if (mountedRef.current) setDraftSavedAt(new Date());
        } catch {}

        if (isCurrent()) {
          setLocation(loc);
          setGettingLocation(false);
        }
        resolve(loc);
      };

      const onError = () => {
        navigator.geolocation.getCurrentPosition(
          onSuccess,
          (err) => {
            if (isCurrent()) {
              setLocationError(
                err?.code === 1
                  ? 'Location permission denied. Allow location access in the browser settings.'
                  : "Turn on your phone's Location/GPS service and try again. You can still save the lead."
              );
              setGettingLocation(false);
            }
            resolve(null);
          },
          { enableHighAccuracy: false, timeout: 15000, maximumAge: 0 }
        );
      };

      navigator.geolocation.getCurrentPosition(onSuccess, onError, {
        enableHighAccuracy: true,
        timeout: COLD_START_GPS_TIMEOUT_MS,
        maximumAge: 0
      });
    });

    locationPromiseRef.current = promise;
    return promise;
  };

  /* ------------------- Draft Initialization & Switching ------------------- */

  const loadDraftIntoForm = async (targetDraftId) => {
    try {
      const drafts = await getAllDrafts();
      const target = drafts.find((d) => d.draftId === targetDraftId);
      if (!target) return;

      const savedPhotos = await getDraftPhotos(target.draftId);
      images.forEach((img) => URL.revokeObjectURL(img.url));

      setDraftId(target.draftId);
      draftIdRef.current = target.draftId;
      setFormData(target.formData || getInitialForm());
      setSelectedMakeOption(target.selectedMakeOption || MAKES_LIST[0]);
      setCustomMake(target.customMake || '');
      setSelectedProducts(target.selectedProducts || []);
      setLocation(target.location || null);
      setLocationError('');
      setDraftSavedAt(new Date(target.updatedAt || Date.now()));

      setImages(
        savedPhotos.map((p) => ({
          id: p.id,
          url: URL.createObjectURL(p.blob),
          blob: p.blob,
          meta: p.meta
        }))
      );

      setConfirmDeleteId(null);
      setDrawerOpen(false);
    } catch (err) {
      console.error('Failed to load draft', err);
    }
  };

  const openDraftsDrawer = async () => {
    setConfirmDeleteId(null);
    try {
      const list = await getAllDrafts();
      setSavedDraftsList(list);
    } catch {
      setSavedDraftsList([]);
    }
    setDrawerOpen(true);
  };

  const handleDeleteSavedDraft = async (targetDraftId) => {
    try {
      await clearDraft(targetDraftId);
      const updatedList = await getAllDrafts();
      setSavedDraftsList(updatedList);
      setConfirmDeleteId(null);

      if (targetDraftId === draftId) {
        await startFreshDraft(null);
      }
    } catch (err) {
      console.error('Failed to delete draft', err);
    }
  };

  useEffect(() => {
    mountedRef.current = true;
    let active = true;

    async function initDraft() {
      try {
        const existing = await getLatestDraft();
        const hasMeaningfulData =
          existing &&
          (existing.formData?.contactPerson?.trim() ||
            existing.formData?.phone?.trim() ||
            existing.formData?.customerName?.trim() ||
            existing.formData?.model?.trim() ||
            (existing.selectedProducts && existing.selectedProducts.length > 0));

        const savedPhotos = existing ? await getDraftPhotos(existing.draftId) : [];

        if (active && existing && (hasMeaningfulData || savedPhotos.length > 0)) {
          setDraftId(existing.draftId);
          draftIdRef.current = existing.draftId;
          if (existing.formData) setFormData(existing.formData);
          if (existing.selectedMakeOption) setSelectedMakeOption(existing.selectedMakeOption);
          if (existing.customMake) setCustomMake(existing.customMake);
          if (existing.selectedProducts) setSelectedProducts(existing.selectedProducts);
          if (existing.location) setLocation(existing.location);
          if (existing.updatedAt) setDraftSavedAt(new Date(existing.updatedAt));

          if (savedPhotos.length > 0) {
            setImages(
              savedPhotos.map((p) => ({
                id: p.id,
                url: URL.createObjectURL(p.blob),
                blob: p.blob,
                meta: p.meta
              }))
            );
          }

          setRestoredDraft(true);
          setDraftReady(true);

          if (!existing.location) {
            requestLocation(existing.draftId);
          }
          return;
        }

        const targetId = existing ? existing.draftId : draftIdRef.current;
        setDraftId(targetId);
        draftIdRef.current = targetId;

        await upsertDraft(targetId, {
          formData: getInitialForm(),
          selectedMakeOption: MAKES_LIST[0],
          customMake: '',
          selectedProducts: [],
          location: null
        });

        if (active) {
          setDraftSavedAt(new Date());
          setDraftReady(true);
          requestLocation(targetId);
        }
      } catch {
        if (active) {
          setDraftReady(true);
          requestLocation(draftIdRef.current);
        }
      }
    }

    initDraft();
    requestPersistence().then((r) => mountedRef.current && setPersistStatus(r));

    return () => {
      active = false;
      mountedRef.current = false;
      imagesRef.current.forEach((img) => URL.revokeObjectURL(img.url));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ------------------- Continuous Auto-Save ------------------- */

  useEffect(() => {
    if (!draftReady) return;
    const timer = setTimeout(() => {
      upsertDraft(draftId, {
        formData,
        selectedMakeOption,
        customMake,
        selectedProducts
      })
        .then(() => {
          if (mountedRef.current) setDraftSavedAt(new Date());
        })
        .catch(() => {});
    }, 250);

    return () => clearTimeout(timer);
  }, [draftReady, draftId, formData, selectedMakeOption, customMake, selectedProducts]);

  /* ------------------- Photos ------------------- */

  const handleNativePhotoChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (images.length >= MAX_PHOTOS) return;

    setPhotoError('');
    setProcessingPhoto(true);
    try {
      const id = newClientId();
      const currentDraftId = draftIdRef.current;
      const { blob, meta } = await stampAndCompressImage(file, {
        refId: currentDraftId,
        location,
        clientPhotoId: id
      });

      await saveDraftPhoto({
        id,
        draftId: currentDraftId,
        blob,
        meta,
        createdAt: Date.now()
      });
      await upsertDraft(currentDraftId, { photoCount: images.length + 1 });

      if (!mountedRef.current) return;
      setDraftSavedAt(new Date());
      setImages((prev) => [
        ...prev,
        { id, url: URL.createObjectURL(blob), blob, meta }
      ]);
    } catch (err) {
      if (mountedRef.current) {
        setPhotoError(
          isQuotaError(err)
            ? 'Device storage is full. Free up space before taking more photos.'
            : err?.message || 'Failed to save photo locally. Please try again.'
        );
      }
    } finally {
      if (mountedRef.current) setProcessingPhoto(false);
    }
  };

  const removeImage = async (id) => {
    try {
      await deleteDraftPhoto(id);
      await upsertDraft(draftIdRef.current, { photoCount: Math.max(0, images.length - 1) });
      if (mountedRef.current) setDraftSavedAt(new Date());
    } catch {}

    setImages((prev) => {
      const target = prev.find((i) => i.id === id);
      if (target) URL.revokeObjectURL(target.url);
      return prev.filter((i) => i.id !== id);
    });
  };

  useEffect(() => {
    if (storageMode !== 'memory' || entries.length === 0) return undefined;
    const warn = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [storageMode, entries.length]);

  const updateField = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const startFreshDraft = async (previousDraftIdToClear) => {
    if (previousDraftIdToClear) {
      await clearDraft(previousDraftIdToClear).catch(() => {});
    }
    const freshId = newClientId();
    const initialForm = getInitialForm();

    setErrors({});
    setServerError('');
    setPhotoError('');
    setRestoredDraft(false);
    setSelectedProducts([]);
    setSelectedMakeOption(MAKES_LIST[0]);
    setCustomMake('');
    setLocation(null);
    setLocationError('');
    images.forEach((img) => URL.revokeObjectURL(img.url));
    setImages([]);
    setFormData(initialForm);
    setDraftId(freshId);
    draftIdRef.current = freshId;

    await upsertDraft(freshId, {
      formData: initialForm,
      selectedMakeOption: MAKES_LIST[0],
      customMake: '',
      selectedProducts: [],
      location: null
    }).catch(() => {});

    setDraftSavedAt(new Date());
    requestLocation(freshId);
  };

  const handleSaveAndNewDraft = async () => {
    try {
      await upsertDraft(draftId, {
        formData,
        selectedMakeOption,
        customMake,
        selectedProducts,
        location,
        updatedAt: Date.now()
      });

      await startFreshDraft(null);
    } catch (err) {
      console.error('Failed to save and create new draft', err);
    }
  };

  const focusField = (field) => {
    const id =
      field === 'make' && selectedMakeOption === 'Other' && !customMake.trim()
        ? 'form-custom-make'
        : FIELD_IDS[field];
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      el.focus({ preventScroll: true });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    const validationErrors = validateForm(formData);
    setErrors(validationErrors);

    const firstInvalid = FIELD_ORDER.find((f) => validationErrors[f]);
    if (firstInvalid) {
      focusField(firstInvalid);
      return;
    }

    const clientId = draftId;
    const createdAt = Date.now();
    const awaitingLocation = !location && gettingLocation;
    const lateLocationPromise = awaitingLocation ? locationPromiseRef.current : null;

    const lead = {
      ...formData,
      email: formData.email.trim() || null,
      customerName: formData.customerName.trim(),
      contactPerson: formData.contactPerson.trim(),
      phone: formData.phone.trim(),
      vehicleInterest: `${formData.year} ${formData.make} ${formData.model}`,
      budgetAed: Number(formData.budgetAed) || 0,
      selectedProducts: selectedProducts.map((p) => ({ ...p })),
      selectedProduct: selectedProducts.length > 0 ? { ...selectedProducts[0] } : null
    };

    const photos = images.map((img, i) => ({
      id: img.id,
      clientId,
      blob: img.blob,
      name: `${clientId.slice(0, 8)}-${i + 1}.jpg`,
      type: 'image/jpeg',
      size: img.blob.size,
      meta: img.meta
    }));

    const entry = {
      clientId,
      createdAt,
      lead,
      leadId: null,
      location: location || null,
      locationInLead: false,
      locationSynced: false,
      awaitingLocation,
      photoIds: photos.map((p) => p.id),
      attempts: 0,
      lastError: ''
    };

    try {
      setSubmitting(true);

      let leadConfirmed = false;
      if (navigator.onLine !== false) {
        try {
          const saved = await withTimeout(onSubmitLead(buildLeadPayload(entry)), SEND_TIMEOUT_MS);
          console.log('onSubmitLead returned:', saved);   // <-- add this line
          leadConfirmed = true;
          entry.leadId = extractLeadId(saved);
          entry.locationInLead = !!entry.location;
        } catch (sendErr) {
          if (!isRetryableError(sendErr)) throw sendErr;
        }
      }

      const needsFollowUp = photos.length > 0 || awaitingLocation;
      if (leadConfirmed && !entry.leadId) {
        if (needsFollowUp) {
          setServerError(
            'Lead saved, but its photos/location could not be attached because the save did not return a lead id.'
          );
        }
      } else if (!leadConfirmed || needsFollowUp) {
        try {
          await enqueue(entry, photos);
          if (lateLocationPromise) {
            Promise.race([
              lateLocationPromise,
              new Promise((resolve) => setTimeout(() => resolve(null), LATE_LOCATION_WAIT_MS))
            ]).then((loc) => resolveLocation(clientId, loc));
          }
        } catch (storageErr) {
          if (!leadConfirmed) {
            setServerError(
              isQuotaError(storageErr)
                ? 'Not enough space on this device and no connection. Remove some photos or free up space, then try again.'
                : 'Could not save the lead on this device. Please try again.'
            );
            return;
          }
          setServerError('Lead saved, but its photos could not be stored on this device (storage is full).');
        }
      }

      setLastSaved({
        clientId,
        leadId: entry.leadId,
        confirmed: leadConfirmed,
        pending: photos.length === 0 || (!location && !awaitingLocation)
      });
      setSuccessMsg(true);
      setTimeout(() => setSuccessMsg(false), 12000);
      if (persistStatus !== 'granted') requestPersistence().then((r) => mountedRef.current && setPersistStatus(r));

      // If the lead was saved but no id came back, keep the draft (and its photos) instead of deleting them.
      const idMissing = leadConfirmed && !entry.leadId;
      await startFreshDraft(idMissing && photos.length > 0 ? null : clientId);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      const serverErrors = err?.errors || err?.response?.data?.errors || err?.data?.errors;
      if (serverErrors && typeof serverErrors === 'object') {
        const mapped = {};
        Object.keys(serverErrors).forEach((key) => {
          const camel = key.charAt(0).toLowerCase() + key.slice(1);
          const msg = Array.isArray(serverErrors[key]) ? serverErrors[key][0] : serverErrors[key];
          if (FIELD_IDS[camel]) mapped[camel] = msg;
        });
        if (Object.keys(mapped).length > 0) {
          setErrors(mapped);
          focusField(FIELD_ORDER.find((f) => mapped[f]));
        } else {
          setServerError('Could not save the lead. Please check the details and try again.');
        }
      } else {
        setServerError(err?.message || 'Could not save the lead. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const hasErrors = Object.keys(errors).length > 0;
  const bannerLeadId = lastSaved ? lastSaved.leadId ?? confirmedLeadIds[lastSaved.clientId] ?? null : null;
  const bannerConfirmed = !!lastSaved && (lastSaved.confirmed || !!bannerLeadId);
  const currentVehicleSummary = `${formData.year} ${formData.make} ${formData.model}`.trim();

  return (
    <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden">
      {/* Top Header Draft Bar with Saved Drafts Drawer, Save & New Draft, & Sync Pill */}
      <div className="bg-slate-50 border-b border-slate-200/70 px-5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1.5">
            <HardDrive className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span>
              Active Draft: <span className="font-mono font-semibold text-slate-700">{draftId.slice(0, 8)}</span>
              {draftSavedAt && (
                <span className="ml-1.5 text-slate-400">
                  • Saved {draftSavedAt.toLocaleTimeString()}
                </span>
              )}
            </span>
          </div>

          {entries.length > 0 ? (
            <span className="inline-flex items-center gap-1 bg-amber-100 text-amber-800 border border-amber-200 px-2 py-0.5 rounded-full text-[10px] font-semibold">
              <CloudOff className="w-3 h-3" />
              {entries.length} Pending Sync
            </span>
          ) : (
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                online
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-slate-200/70 text-slate-600 border-slate-300'
              }`}
            >
              <CheckCircle2 className="w-3 h-3" />
              {online ? 'All Synced' : 'Offline Ready'}
            </span>
          )}
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={openDraftsDrawer}
            className="inline-flex items-center gap-1.5 bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 font-semibold px-2.5 py-1 rounded-md transition-colors shadow-2xs"
          >
            <FolderOpen className="w-3.5 h-3.5 text-emerald-600" />
            <span>Saved Drafts</span>
          </button>
          <button
            type="button"
            onClick={handleSaveAndNewDraft}
            className="text-slate-600 hover:text-emerald-600 font-medium underline underline-offset-2 transition-colors"
          >
            Save & New Draft
          </button>
        </div>
      </div>

      {/* --- SIDE DRAWER: ALL SAVED DRAFTS WITH QUICK CONTACT & DELETE --- */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          <div
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity"
            onClick={() => {
              setConfirmDeleteId(null);
              setDrawerOpen(false);
            }}
          />

          <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
            <div className="w-screen max-w-md bg-white shadow-xl flex flex-col">
              <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
                <div className="flex items-center gap-2">
                  <FolderOpen className="w-4 h-4 text-emerald-600" />
                  <h3 className="text-sm font-bold text-slate-800">Saved Offline Drafts</h3>
                  <span className="bg-emerald-100 text-emerald-800 text-[10px] font-semibold px-2 py-0.5 rounded-full">
                    {savedDraftsList.length}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmDeleteId(null);
                    setDrawerOpen(false);
                  }}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {savedDraftsList.length === 0 ? (
                  <div className="text-center py-12 text-slate-400 text-xs">
                    No saved drafts found on this device.
                  </div>
                ) : (
                  savedDraftsList.map((d) => {
                    const isCurrent = d.draftId === draftId;
                    const isConfirming = confirmDeleteId === d.draftId;
                    const contact = d.formData?.contactPerson || 'Unnamed Contact';
                    const customer = d.formData?.customerName || 'No Company';
                    const phone = d.formData?.phone || 'No Phone';
                    const timeStr = d.updatedAt ? new Date(d.updatedAt).toLocaleTimeString() : '';

                    return (
                      <div
                        key={d.draftId}
                        onClick={() => {
                          if (!isConfirming) loadDraftIntoForm(d.draftId);
                        }}
                        className={`p-3.5 rounded-xl border transition-all text-left ${
                          isConfirming
                            ? 'bg-rose-50/70 border-rose-300'
                            : isCurrent
                            ? 'bg-emerald-50/60 border-emerald-300 ring-1 ring-emerald-500/20 cursor-pointer'
                            : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/50 cursor-pointer'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2 mb-1.5">
                          <span className="font-semibold text-xs text-slate-900 truncate">
                            {contact} ({customer})
                          </span>

                          <div
                            className="flex items-center gap-2 shrink-0"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <span className="font-mono text-[10px] text-slate-400">{timeStr}</span>

                            {!isConfirming && (
                              <button
                                type="button"
                                title="Delete draft"
                                onClick={() => setConfirmDeleteId(d.draftId)}
                                className="p-1 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-100/70 transition-colors"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="text-[11px] text-slate-500 space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="truncate">Phone: {phone}</span>
                            <QuickContactActions
                              phone={d.formData?.phone}
                              email={d.formData?.email}
                              contactName={d.formData?.contactPerson}
                              agentName={d.formData?.assignedAgent}
                              vehicleOrProduct={`${d.formData?.year || ''} ${d.formData?.make || ''} ${d.formData?.model || ''}`}
                            />
                          </div>
                          <p className="font-mono text-[10px] text-slate-400">
                            ID: {d.draftId.slice(0, 8)}
                          </p>
                        </div>

                        {isConfirming ? (
                          <div
                            className="mt-3 pt-2.5 border-t border-rose-200/80 flex items-center justify-between gap-2"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <span className="text-[11px] font-semibold text-rose-700">
                              Delete this draft permanently?
                            </span>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-2.5 py-1 rounded-md text-[11px] font-medium bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 transition-colors"
                              >
                                Cancel
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteSavedDraft(d.draftId)}
                                className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-rose-600 text-white hover:bg-rose-700 transition-colors"
                              >
                                Yes, Delete
                              </button>
                            </div>
                          </div>
                        ) : (
                          isCurrent && (
                            <div className="mt-2 inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 bg-emerald-100/70 px-2 py-0.5 rounded-md">
                              Currently Active
                            </div>
                          )
                        )}
                      </div>
                    );
                  })
                )}
              </div>

              <div className="p-4 border-t border-slate-200 bg-slate-50 text-center text-[11px] text-slate-400">
                Click any draft to load and edit it, or use the trash icon to delete.
              </div>
            </div>
          </div>
        </div>
      )}

      {successMsg && lastSaved && (
        <div
          className={`${
            bannerConfirmed
              ? 'bg-emerald-50/80 border-emerald-100 text-emerald-900'
              : 'bg-amber-50/80 border-amber-100 text-amber-900'
          } border-b text-xs px-5 py-3.5 flex flex-wrap items-center gap-2.5 font-medium transition-all`}
        >
          {bannerConfirmed ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <CloudOff className="w-4 h-4 text-amber-600 shrink-0" />
          )}
          <span className="flex-1 min-w-[12rem]">
            {bannerConfirmed
              ? 'Lead registered successfully! It is now listed in active leads.'
              : 'Lead saved on this device. It has not reached the server yet and will sync automatically.'}
          </span>
          <button
            type="button"
            onClick={() => setSuccessMsg(false)}
            className="p-1 rounded-lg text-slate-600 hover:bg-black/5 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <OutboxPanel
        entries={entries}
        online={online}
        syncing={syncing}
        notice={notice}
        storageMode={storageMode}
        onSyncNow={syncNow}
      />

      {(hasErrors || serverError) && (
        <div className="bg-rose-50/80 border-b border-rose-100 text-rose-900 text-xs px-5 py-3.5 flex items-start gap-2.5 font-medium" role="alert">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <span>{serverError || 'Please correct the highlighted fields before saving.'}</span>
        </div>
      )}

      {/* Entry Form */}
      <form onSubmit={handleSubmit} noValidate className="p-5 sm:p-7 space-y-8">
        {/* ============ SECTION 1: MANDATORY FIELDS ============ */}
        <section>
          <SectionTitle title="Required Details" hint="All fields marked * are required" />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <Field label="Contact Person" required error={errors.contactPerson}>
              <div className="relative flex items-center">
                <User className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
                <input
                  id="form-contactPerson"
                  type="text"
                  autoComplete="name"
                  placeholder="e.g. Raj"
                  value={formData.contactPerson}
                  onChange={(e) => updateField('contactPerson', e.target.value)}
                  className={inputClass(errors.contactPerson)}
                />
              </div>
            </Field>

            <Field label="Phone Number" required error={errors.phone}>
              <div className="relative flex items-center">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
                <input
                  id="form-phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="+971 50 000 0000"
                  value={formData.phone}
                  onChange={(e) => updateField('phone', e.target.value)}
                  className={`${inputClass(errors.phone)} pr-20`}
                />
                <div className="absolute right-2">
                  <QuickContactActions
                    phone={formData.phone}
                    contactName={formData.contactPerson}
                    agentName={formData.assignedAgent}
                  />
                </div>
              </div>
            </Field>

            <Field label="Lead Source" required error={errors.source}>
              <div className="relative flex items-center">
                <Tag className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
                <select
                  id="form-leadSource"
                  value={formData.source}
                  onChange={(e) => updateField('source', e.target.value)}
                  className={inputClass(errors.source)}
                >
                  {LEAD_SOURCES_LIST.map((src) => (
                    <option key={src} value={src}>
                      {src}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 pointer-events-none" />
              </div>
            </Field>

            <Field label="Make / Brand" required error={errors.make}>
              <div className="space-y-2">
                <div className="relative flex items-center">
                  <Car className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
                  <select
                    id="form-make-select"
                    value={selectedMakeOption}
                    onChange={(e) => {
                      const val = e.target.value;
                      setSelectedMakeOption(val);
                      updateField('make', val !== 'Other' ? val : customMake);
                    }}
                    className={inputClass(errors.make)}
                  >
                    {MAKES_LIST.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 pointer-events-none" />
                </div>

                {selectedMakeOption === 'Other' && (
                  <input
                    id="form-custom-make"
                    type="text"
                    placeholder="Enter custom make/brand..."
                    value={customMake}
                    onChange={(e) => {
                      setCustomMake(e.target.value);
                      updateField('make', e.target.value);
                    }}
                    className={`${inputClass(errors.make, false)} ${
                      errors.make ? '' : 'border-amber-200 bg-amber-50/30'
                    }`}
                  />
                )}
              </div>
            </Field>

            <Field label="Model" required error={errors.model}>
              <input
                id="form-model"
                type="text"
                placeholder="e.g. Land Cruiser"
                value={formData.model}
                onChange={(e) => updateField('model', e.target.value)}
                className={inputClass(errors.model, false)}
              />
            </Field>

            <Field label="Year" required error={errors.year}>
              <div className="relative flex items-center">
                <Calendar className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
                <select
                  id="form-year"
                  value={formData.year}
                  onChange={(e) => updateField('year', e.target.value)}
                  className={inputClass(errors.year)}
                >
                  {VEHICLE_YEARS_LIST.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 pointer-events-none" />
              </div>
            </Field>
          </div>
        </section>

        {/* ============ SECTION 2: OPTIONAL FIELDS ============ */}
        <section>
          <SectionTitle title="Additional Details" hint="Optional details" />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <Field label="Customer / Company Name" error={errors.customerName}>
              <div className="relative flex items-center">
                <Building className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
                <input
                  id="form-customerName"
                  type="text"
                  placeholder="e.g. Abc motors"
                  value={formData.customerName}
                  onChange={(e) => updateField('customerName', e.target.value)}
                  className={inputClass(errors.customerName)}
                />
              </div>
            </Field>

            <Field label="Email Address" error={errors.email}>
              <div className="relative flex items-center">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
                <input
                  id="form-email"
                  type="email"
                  placeholder="client@company.ae"
                  value={formData.email}
                  onChange={(e) => updateField('email', e.target.value)}
                  className={`${inputClass(errors.email)} pr-11`}
                />
                <div className="absolute right-2">
                  <QuickContactActions
                    email={formData.email}
                    contactName={formData.contactPerson}
                    agentName={formData.assignedAgent}
                    vehicleOrProduct={currentVehicleSummary}
                  />
                </div>
              </div>
            </Field>

            <Field label="Category & Service" error={errors.subCategory}>
              <div className="relative flex items-center">
                <select
                  id="form-category"
                  value={formData.subCategory}
                  onChange={(e) => {
                    const selectedSubcat = e.target.value;
                    const parentGroup = CATEGORIES_WITH_SERVICES.find((group) =>
                      group.items.includes(selectedSubcat)
                    );
                    setFormData((prev) => ({
                      ...prev,
                      subCategory: selectedSubcat,
                      mainCategory: parentGroup ? parentGroup.category : ''
                    }));
                  }}
                  className={inputClass(errors.subCategory, false)}
                >
                  <option value="" disabled>
                    Select a service...
                  </option>
                  {CATEGORIES_WITH_SERVICES.map((group) => (
                    <optgroup key={group.category} label={group.category}>
                      {group.items.map((service) => (
                        <option key={service} value={service}>
                          {service}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 pointer-events-none" />
              </div>
            </Field>

            <Field label="Booked Amount / Budget (AED)" error={errors.budgetAed}>
              <div className="relative flex items-center">
                <span className="absolute left-3.5 text-[11px] font-bold text-slate-400 pointer-events-none">
                  AED
                </span>
                <input
                  id="form-bookedAmount"
                  type="number"
                  min="0"
                  placeholder="e.g. 15000"
                  value={formData.budgetAed}
                  onChange={(e) => updateField('budgetAed', e.target.value)}
                  className={`${inputClass(errors.budgetAed, false)} !pl-12`}
                />
              </div>
            </Field>

            <Field label="Department / Location" error={errors.department}>
              <div className="relative flex items-center">
                <MapPin className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
                <select
                  id="form-department"
                  value={formData.department}
                  onChange={(e) => updateField('department', e.target.value)}
                  className={inputClass(errors.department)}
                >
                  {departments_list.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 pointer-events-none" />
              </div>
            </Field>

            <Field label="Assigned Sales Person" error={errors.assignedAgent}>
              <div className="relative flex items-center">
                <UserCheck className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
                <select
                  id="form-assignedAgent"
                  value={formData.assignedAgent}
                  onChange={(e) => updateField('assignedAgent', e.target.value)}
                  className={inputClass(errors.assignedAgent)}
                >
                  {salesAgents.length === 0 && <option value="">Loading...</option>}
                  {salesAgents.map((agent) => (
                    <option key={agent} value={agent}>
                      {agent}
                    </option>
                  ))}


                </select>
                <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 pointer-events-none" />
              </div>
            </Field>
          </div>
        </section>

        {/* ============ SECTION 3: SITE PROOF ============ */}
        <section className="bg-slate-50/70 rounded-xl border border-slate-200/70 p-4 space-y-4">
          <SectionTitle title="Site Verification & Photos" hint="Recommended: save works without them" />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider">
                Shop Location
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => requestLocation(draftId)}
                  disabled={gettingLocation}
                  className="inline-flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white font-medium text-xs px-3.5 py-2.5 rounded-lg transition-colors disabled:opacity-50"
                >
                  {gettingLocation ? (
                    <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
                  ) : (
                    <Navigation className="w-4 h-4 text-emerald-400" />
                  )}
                  <span>
                    {gettingLocation ? 'Getting location...' : location ? 'Refresh location' : 'Get location'}
                  </span>
                </button>

                {location && (
                  <div className="flex items-center gap-1.5 text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-2 rounded-lg font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {location.latitude.toFixed(4)}, {location.longitude.toFixed(4)}
                      {location.accuracy ? ` (±${location.accuracy} m)` : ''}
                    </span>
                  </div>
                )}
              </div>
              {locationError && (
                <p className="text-xs text-rose-600 flex items-center gap-1 mt-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  {locationError}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider">
                Shop Photos
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleNativePhotoChange}
                  disabled={images.length >= MAX_PHOTOS || storageFull || processingPhoto}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={images.length >= MAX_PHOTOS || storageFull || processingPhoto}
                  className="inline-flex items-center gap-1.5 bg-white border border-slate-200 hover:bg-slate-100 disabled:opacity-50 text-slate-700 font-medium text-xs px-3 py-2.5 rounded-lg transition-colors"
                >
                  {processingPhoto ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-slate-500" />
                  ) : (
                    <Camera className="w-3.5 h-3.5 text-slate-500" />
                  )}
                  <span>{processingPhoto ? 'Saving...' : 'Take Photo'}</span>
                </button>
                <span className="text-xs text-slate-500">
                  {images.length}/{MAX_PHOTOS}
                </span>
              </div>
              {photoError && (
                <p className="text-xs text-rose-600 flex items-center gap-1 mt-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  {photoError}
                </p>
              )}
            </div>
          </div>

          {images.length > 0 && (
            <div className="pt-2">
              <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-2">
                Saved Locally ({images.length})
              </div>
              <div className="flex flex-wrap gap-2">
                {images.map((img) => (
                  <div
                    key={img.id}
                    className="relative group w-16 h-16 rounded-lg overflow-hidden border border-slate-200 bg-slate-100"
                  >
                    <img src={img.url} alt="attachment" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removeImage(img.id)}
                      className="absolute top-0.5 right-0.5 bg-rose-600 hover:bg-rose-700 text-white p-0.5 rounded-full shadow-xs"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <StorageWarning refreshKey={entries.length + images.length} onFullChange={setStorageFull} />
        </section>

        {/* Action Button */}
        <div className="flex items-center justify-end pt-4 border-t border-slate-100">
          <button
            type="submit"
            id="submit-inline-lead-btn"
            disabled={submitting}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 disabled:opacity-50 text-white font-semibold text-xs px-5 py-2.5 rounded-lg shadow-xs transition-all"
          >
            {submitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <PlusCircle className="w-4 h-4" />
            )}
            <span>{submitting ? 'Saving...' : 'Save & Create Lead'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}