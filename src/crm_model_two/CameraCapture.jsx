import React, { useEffect, useRef, useState } from 'react';
import { Camera, X, Loader2, AlertCircle, SwitchCamera, MapPin, Check } from 'lucide-react';

const MAX_DIMENSION = 1600;
const JPEG_QUALITY = 0.82;
const FIX_MAX_AGE_MS = 2 * 60 * 1000;

/* ------------------------------- watermark -------------------------------- */

function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// Burns the location, date/time and lead reference into the bottom-right corner of the photo.
function drawWatermark(ctx, w, h, lines) {
  const fontSize = Math.max(14, Math.round(w / 48));
  const pad = Math.round(fontSize * 0.6);
  const lineH = Math.round(fontSize * 1.35);
  const margin = Math.round(fontSize * 0.8);

  ctx.font = `600 ${fontSize}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
  ctx.textBaseline = 'top';
  ctx.textAlign = 'right';

  const textW = Math.max(...lines.map((l) => ctx.measureText(l).width));
  const boxW = Math.ceil(textW + pad * 2);
  const boxH = Math.ceil(lines.length * lineH - (lineH - fontSize) + pad * 2);
  const x = w - margin - boxW;
  const y = h - margin - boxH;

  ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
  roundedRect(ctx, x, y, boxW, boxH, Math.round(pad * 0.7));
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  lines.forEach((line, i) => ctx.fillText(line, x + boxW - pad, y + pad + i * lineH));
}

function formatStamp(date) {
  return date.toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  });
}

async function sha256Hex(blob) {
  try {
    const digest = await crypto.subtle.digest('SHA-256', await blob.arrayBuffer());
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  } catch {
    return null; // not a secure context: the photo is still saved, just without a fingerprint
  }
}

/* -------------------------------- component -------------------------------- */

/**
 * Live camera (works on phones and desktops). Photos can only come from the camera,
 * never from the gallery, and each one is stamped with location, date/time and the lead reference.
 *
 * Props:
 *  - onCapture({ blob, meta })  called for every photo (the camera stays open for more)
 *  - onClose()
 *  - refId             the lead's client id (a short form is printed on the photo)
 *  - fallbackLocation  location the form already has, used when no live GPS fix exists yet
 *  - photoCount / maxPhotos
 */
export function CameraCapture({ onCapture, onClose, refId = '', fallbackLocation = null, photoCount = 0, maxPhotos = 10 }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const fixRef = useRef(null);
  const [facingMode, setFacingMode] = useState('environment');
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  const [capturing, setCapturing] = useState(false);
  const [captureError, setCaptureError] = useState('');
  const [justCaptured, setJustCaptured] = useState(false);
  const [gps, setGps] = useState(fallbackLocation ? 'ok' : 'locating'); // 'locating' | 'ok' | 'none'

  const stopStream = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  };

  /* camera */
  useEffect(() => {
    let cancelled = false;
    setReady(false);
    setError('');

    const start = async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setError('The camera is not available here. Open this page in Chrome or Safari over HTTPS.');
        return;
      }
      try {
        stopStream();
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: facingMode }, width: { ideal: 1920 }, height: { ideal: 1080 } },
          audio: false
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }
        setReady(true);
      } catch (err) {
        setError(
          err?.name === 'NotAllowedError'
            ? 'Camera permission was denied. Allow camera access in your browser settings and try again.'
            : err?.name === 'NotFoundError'
            ? 'No camera was found on this device.'
            : err?.name === 'NotReadableError'
            ? 'The camera is being used by another app.'
            : 'Unable to open the camera.'
        );
      }
    };

    start();
    return () => {
      cancelled = true;
      stopStream();
    };
  }, [facingMode]);

  /* live GPS while the camera is open, so every photo gets a fresh position */
  useEffect(() => {
    if (!navigator.geolocation) {
      if (!fallbackLocation) setGps('none');
      return undefined;
    }
    let disposed = false;
    let highId = null;
    let lowId = null;

    const onFix = (pos) => {
      fixRef.current = {
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
        accuracy: Math.round(pos.coords.accuracy || 0),
        at: Date.now()
      };
      setGps('ok');
    };
    const onError = (err) => {
      if (disposed) return;
      if (err?.code === 1) {
        if (!fixRef.current && !fallbackLocation) setGps('none');
        return;
      }
      if (lowId === null) {
        // GPS often cannot lock indoors: fall back to Wi-Fi / cell position
        lowId = navigator.geolocation.watchPosition(onFix, () => {}, {
          enableHighAccuracy: false,
          maximumAge: 60000,
          timeout: 20000
        });
      }
    };

    highId = navigator.geolocation.watchPosition(onFix, onError, {
      enableHighAccuracy: true,
      maximumAge: 10000,
      timeout: 15000
    });
    return () => {
      disposed = true;
      if (highId !== null) navigator.geolocation.clearWatch(highId);
      if (lowId !== null) navigator.geolocation.clearWatch(lowId);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pickLocation = () => {
    const fix = fixRef.current;
    if (fix && Date.now() - fix.at < FIX_MAX_AGE_MS) return { ...fix, source: 'live' };
    if (fallbackLocation) {
      return {
        latitude: fallbackLocation.latitude,
        longitude: fallbackLocation.longitude,
        accuracy: fallbackLocation.accuracy || 0,
        source: 'form'
      };
    }
    return null;
  };

  const handleCapture = async () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth || capturing || photoCount >= maxPhotos) return;
    setCapturing(true);
    setCaptureError('');
    try {
      const scale = Math.min(1, MAX_DIMENSION / Math.max(video.videoWidth, video.videoHeight));
      const w = Math.round(video.videoWidth * scale);
      const h = Math.round(video.videoHeight * scale);
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(video, 0, 0, w, h);

      const capturedAt = new Date();
      const loc = pickLocation();
      const locationLine = loc
        ? `${loc.latitude.toFixed(5)}, ${loc.longitude.toFixed(5)}${loc.accuracy ? ` (±${loc.accuracy} m)` : ''}`
        : 'Location unavailable';
      const lines = [locationLine, formatStamp(capturedAt)];
      if (refId) lines.push(`Ref ${refId.slice(0, 8).toUpperCase()}`);
      drawWatermark(ctx, w, h, lines);

      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', JPEG_QUALITY));
      if (!blob) throw new Error('Could not create the photo');
      const sha256 = await sha256Hex(blob);

      onCapture({
        blob,
        meta: {
          capturedAt: capturedAt.toISOString(),
          latitude: loc ? loc.latitude : null,
          longitude: loc ? loc.longitude : null,
          accuracy: loc ? loc.accuracy : null,
          locationSource: loc ? loc.source : 'none',
          sha256,
          width: w,
          height: h
        }
      });
      setJustCaptured(true);
      setTimeout(() => setJustCaptured(false), 900);
    } catch (err) {
      setCaptureError(err?.message || 'Could not take the photo. Please try again.');
    } finally {
      setCapturing(false);
    }
  };

  const handleClose = () => {
    stopStream();
    onClose();
  };

  const limitReached = photoCount >= maxPhotos;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Take photos"
    >
      <div className="w-full max-w-lg overflow-hidden rounded-xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
          <h4 className="text-sm font-semibold text-slate-900">
            Take photos{' '}
            <span className="font-normal text-slate-500">
              ({photoCount}/{maxPhotos})
            </span>
          </h4>
          <button
            type="button"
            onClick={handleClose}
            className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100"
            aria-label="Close camera"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="relative aspect-video bg-slate-900">
          <video ref={videoRef} playsInline muted className="h-full w-full object-cover" />

          {!ready && !error && (
            <div className="absolute inset-0 flex items-center justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-emerald-400" />
            </div>
          )}

          {error && (
            <div className="absolute inset-0 flex items-center justify-center p-6">
              <p className="flex items-start gap-2 text-xs font-medium text-rose-200">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </p>
            </div>
          )}

          {ready && (
            <div className="absolute left-2 top-2 flex items-center gap-1.5 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-medium text-white">
              <MapPin className={`h-3 w-3 ${gps === 'ok' ? 'text-emerald-400' : gps === 'none' ? 'text-rose-400' : 'text-amber-300'}`} />
              {gps === 'ok' ? 'GPS ready' : gps === 'none' ? 'No GPS: photo will say "Location unavailable"' : 'Getting GPS...'}
            </div>
          )}

          {justCaptured && (
            <div className="absolute right-2 top-2 flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white">
              <Check className="h-3 w-3" />
              Saved
            </div>
          )}
        </div>

        {captureError && <p className="px-4 pt-3 text-xs font-medium text-rose-600">{captureError}</p>}
        {limitReached && (
          <p className="px-4 pt-3 text-xs font-medium text-amber-700">Photo limit reached. Tap Done.</p>
        )}

        <div className="flex items-center justify-between gap-2 px-4 py-3">
          <button
            type="button"
            onClick={() => setFacingMode((m) => (m === 'environment' ? 'user' : 'environment'))}
            disabled={!ready}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-50"
          >
            <SwitchCamera className="h-3.5 w-3.5 text-slate-500" />
            Switch
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCapture}
              disabled={!ready || capturing || limitReached}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {capturing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
              Capture
            </button>
            <button
              type="button"
              onClick={handleClose}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
