// ocrWorker.js
//
// Shared Tesseract.js worker used by both plate and chassis/VIN OCR.
// Loading the WASM core + language data has real startup cost (a few hundred
// ms to a couple seconds), so this is loaded once and reused — and its
// character whitelist / page segmentation mode are reconfigured per call
// since plates and VINs have different valid character sets.
//
// Install:
//   npm install tesseract.js

import { createWorker } from "tesseract.js";

let workerPromise = null;

function getWorker() {
  if (!workerPromise) {
    workerPromise = createWorker("eng");
  }
  return workerPromise;
}

/**
 * Run OCR with a specific whitelist / page segmentation mode, reusing the
 * shared worker. Parameters are reset before each call since plate scans
 * and VIN scans need different character sets.
 *
 * @param {string|Blob|HTMLCanvasElement} image
 * @param {{ whitelist: string, psm: string }} options
 * @returns {Promise<{ text: string, confidence: number }>}
 */
export async function runOcr(image, { whitelist, psm }) {
  const worker = await getWorker();
  await worker.setParameters({
    tessedit_char_whitelist: whitelist,
    tessedit_pageseg_mode: psm,
  });
  const { data } = await worker.recognize(image);
  return { text: data.text, confidence: data.confidence };
}

/**
 * Call this on unmount / when leaving the page if you want to free the
 * WASM worker's memory. Optional — the browser reclaims it on tab close
 * regardless. Don't call this if other components on the same page might
 * still need OCR (e.g. navigating between gate pass and intake within an
 * SPA without a full reload) — only call when truly done with OCR features.
 */
export async function terminateOcrWorker() {
  if (workerPromise) {
    const worker = await workerPromise;
    await worker.terminate();
    workerPromise = null;
  }
}