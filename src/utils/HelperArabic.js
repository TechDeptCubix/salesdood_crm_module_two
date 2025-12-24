import { fromString } from "bidi-js";

const reshaper = require("arabic-persian-reshaper");

const ar = (text) => {
  if (!text) return "";
  // Step 1: reshape Arabic letters
  const reshaped = reshaper.ArabicShaper.convertArabic(text);
  // Step 2: apply bidi
  return fromString(reshaped).toString();
};

export default ar;
