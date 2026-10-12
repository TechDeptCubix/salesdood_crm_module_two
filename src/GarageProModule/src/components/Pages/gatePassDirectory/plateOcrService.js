// plateOcrService.js
//
// 100% frontend, free, open-source plate text extraction using Tesseract.js
// (Apache 2.0 license, runs entirely in-browser via WebAssembly — no backend,
// no API key, nothing leaves the device).
//
// Install:
//   npm install tesseract.js
//
// This module expects an already-cropped image (just the plate region) as
// either a base64 data URL, a Blob, or a canvas — cropping dramatically
// improves accuracy since Tesseract is a general-purpose OCR engine, not a
// plate-specialized model, and gets easily confused by bumpers, stickers,
// and background text if you feed it the whole vehicle photo.

import { createWorker } from "tesseract.js";

let workerPromise = null;

// Reuse a single worker across scans instead of spinning one up every time —
// loading the WASM core + language data has real startup cost (a few hundred ms
// to a couple seconds depending on connection), so we pay it once per session.
function getWorker() {
  if (!workerPromise) {
    workerPromise = createWorker("eng").then(async (worker) => {
      await worker.setParameters({
        // Restrict to characters actually used on plates: letters, digits, dash.
        // This alone removes a large share of misreads (e.g. confusing "O"/"0"
        // less often once the engine knows punctuation/lowercase aren't options).
        tessedit_char_whitelist: "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789- ",
        // SINGLE_LINE works well for plates since the text is one line/row.
        // (7 = PSM.SINGLE_LINE in Tesseract's numeric enum)
        tessedit_pageseg_mode: "7",
      });
      return worker;
    });
  }
  return workerPromise;
}

/**
 * Clean up raw OCR output into something closer to an actual plate string.
 * Tesseract sometimes returns stray whitespace, newlines, or low-confidence
 * junk characters even with a whitelist — this trims and normalizes spacing.
 */
function cleanPlateText(rawText) {
  return rawText
    .replace(/\n/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toUpperCase();
}

/**
 * Run OCR on a cropped plate image.
 *
 * @param {string|Blob|HTMLCanvasElement} image - cropped plate region
 * @returns {Promise<{ plateNo: string, confidence: number, raw: string }>}
 */
export async function extractPlateNumber(image) {
  const worker = await getWorker();
  const { data } = await worker.recognize(image);

  const cleaned = cleanPlateText(data.text);

  return {
    plateNo: cleaned || "UNREADABLE",
    confidence: Math.round(data.confidence), // 0-100, Tesseract's own estimate
    raw: data.text,
  };
}

/**
 * Call this on unmount / when leaving the page if you want to free the
 * WASM worker's memory. Optional — the browser reclaims it on tab close
 * regardless.
 */
export async function terminatePlateWorker() {
  if (workerPromise) {
    const worker = await workerPromise;
    await worker.terminate();
    workerPromise = null;
  }
}