// plateOcrService.js
//
// 100% frontend, free, open-source plate text extraction using Tesseract.js
// (Apache 2.0 license, runs entirely in-browser via WebAssembly — no backend,
// no API key, nothing leaves the device).
//
// This module expects an already-cropped image (just the plate region) as
// either a base64 data URL, a Blob, or a canvas — cropping dramatically
// improves accuracy since Tesseract is a general-purpose OCR engine, not a
// plate-specialized model, and gets easily confused by bumpers, stickers,
// and background text if you feed it the whole vehicle photo.

import { runOcr } from "./ocrWorker";

const PLATE_WHITELIST = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789- ";
const PLATE_PSM_SINGLE_LINE = "7"; // Tesseract PSM.SINGLE_LINE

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
  const { text, confidence } = await runOcr(image, {
    whitelist: PLATE_WHITELIST,
    psm: PLATE_PSM_SINGLE_LINE,
  });

  const cleaned = cleanPlateText(text);

  return {
    plateNo: cleaned || "UNREADABLE",
    confidence: Math.round(confidence), // 0-100, Tesseract's own estimate
    raw: text,
  };
}