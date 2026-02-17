// js/settings.js
// Theme toggle functionality removed.
const KEY = "saq_settings_v1";

// Kept for potential future settings usage
export function getSettings() {
  const s = JSON.parse(localStorage.getItem(KEY)) || {};
  // Force light mode by default if we ever read this
  s.darkMode = false;
  return s;
}

export function saveSettings(s) {
  localStorage.setItem(KEY, JSON.stringify(s));
}
