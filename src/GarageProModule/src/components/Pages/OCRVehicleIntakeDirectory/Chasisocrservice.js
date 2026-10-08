// chassisOcrService.js
//
// 100% frontend, free, open-source chassis/VIN text extraction using
// Tesseract.js (Apache 2.0, runs entirely in-browser via WebAssembly — no
// backend, no API key, nothing leaves the device). Shares a single WASM
// worker with plateOcrService via ocrWorker.js.
//
// Expects an already-cropped image (just the VIN plate/sticker or the
// stamped chassis region) — cropping matters even more here than for plates,
// since chassis numbers are often surrounded by other engraved text, bolts,
// or panel edges that a general OCR engine has no way to distinguish from
// the VIN itself.
//
// Accuracy note: a standard 17-character VIN never contains the letters
// I, O, or Q (they're excluded by the VIN standard to avoid confusion with
// 1 and 0), so the whitelist below omits them — this alone removes a
// meaningful share of misreads compared to a generic alphanumeric whitelist.
//
// Real-world caveat: printed VIN plates/stickers OCR noticeably better than
// stamped/engraved metal. Engraved digits have inconsistent shadow-based
// contrast instead of flat printed contrast, and are often dirty or
// corroded — Tesseract is a general-purpose text engine, not trained
// specifically for embossed metal, so expect lower and more inconsistent
// confidence on engraved sources. Always leave a manual-entry fallback.

import { runOcr } from "./OCRWorker";

// Standard VIN alphabet: digits + uppercase letters, excluding I, O, Q.
const VIN_WHITELIST = "ABCDEFGHJKLMNPRSTUVWXYZ0123456789";
const VIN_PSM_SINGLE_LINE = "7"; // Tesseract PSM.SINGLE_LINE — VINs are usually one row
const VIN_PSM_SINGLE_WORD = "8"; // fallback for tightly-cropped stamped VINs with no clear line shape

const VIN_LENGTH = 17;

function cleanVinText(rawText) {
  return rawText
    .replace(/\n/g, "")
    .replace(/\s+/g, "")
    .replace(/[IOQ]/g, "") // defensive: strip any excluded letters that slip through
    .trim()
    .toUpperCase();
}

/**
 * Run OCR on a cropped chassis/VIN image.
 *
 * @param {string|Blob|HTMLCanvasElement} image - cropped VIN region
 * @param {{ psmFallback?: boolean }} [options] - pass psmFallback: true to use
 *   SINGLE_WORD mode instead of SINGLE_LINE, useful for very tight crops of
 *   stamped VINs where there's no surrounding line context
 * @returns {Promise<{ chassisNo: string, confidence: number, isValidLength: boolean, raw: string }>}
 */
export async function extractChassisNumber(image, { psmFallback = false } = {}) {
  const { text, confidence } = await runOcr(image, {
    whitelist: VIN_WHITELIST,
    psm: psmFallback ? VIN_PSM_SINGLE_WORD : VIN_PSM_SINGLE_LINE,
  });

  const cleaned = cleanVinText(text);
  const isValidLength = cleaned.length === VIN_LENGTH;

  return {
    chassisNo: cleaned || "UNREADABLE",
    confidence: Math.round(confidence),
    isValidLength,
    raw: text,
  };
}