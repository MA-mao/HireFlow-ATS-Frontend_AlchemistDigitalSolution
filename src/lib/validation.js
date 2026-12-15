import { RESUME_MAX_BYTES } from "./constants";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const isEmail = (value) => EMAIL.test(value.trim());

export function isPhone(value) {
  const digits = value.replace(/\D/g, "");
  return /^\+?[\d\s()-]+$/.test(value.trim()) && digits.length >= 7 && digits.length <= 15;
}

export function isUrl(value) {
  try {
    const url = new URL(value.trim());
    return ["http:", "https:"].includes(url.protocol) && url.hostname.includes(".");
  } catch {
    return false;
  }
}

export function checkResume(file) {
  if (!file) return "Attach your resume.";
  if (!/\.(pdf|docx)$/i.test(file.name)) return "Only PDF or DOCX files are accepted.";
  if (file.size === 0) return "This file is empty.";
  if (file.size > RESUME_MAX_BYTES) return "The file is larger than 5 MB.";
  return "";
}
