import { safeStorage } from './storage.js';

export const PAGE_RECEIPTS_KEY = 'ai-guruji-page-receipts-v1';
export const initialPageReceipts = [
  { id: 'PAGE-01', name: 'मुख्य डैशबोर्ड', status: 'PARTIAL', evidence: 'मौजूदा React/Vite डैशबोर्ड और task tracker repository में मौजूद हैं। Build और मोबाइल टेस्ट बाकी हैं।' },
  { id: 'PAGE-02', name: 'पेज प्रगति रसीद और Error Tracker', status: 'IN PROGRESS', evidence: 'GitHub Actions में npm install और npm run build सफल; वास्तविक मोबाइल UI, save/read-back और acceptance test बाकी हैं।' }
];

export function loadPageReceipts(storage = safeStorage) {
  return storage.readJSON(PAGE_RECEIPTS_KEY, initialPageReceipts, Array.isArray);
}

export function savePageReceipts(items, storage = safeStorage) {
  if (!Array.isArray(items)) return { ok: false, mode: 'ERROR', error: 'पेज रसीद सूची सही प्रारूप में नहीं है।' };
  return storage.writeJSON(PAGE_RECEIPTS_KEY, items);
}
