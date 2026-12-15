import { safeStorage } from './storage.js';

export const PAGE_RECEIPTS_KEY = 'ai-guruji-page-receipts-v1';
export const initialPageReceipts = [
  { id: 'PAGE-01', name: 'मुख्य डैशबोर्ड', status: 'PARTIAL', evidence: 'मौजूदा React/Vite डैशबोर्ड और task tracker repository में मौजूद हैं। Build और मोबाइल टेस्ट बाकी हैं।' },
  { id: 'PAGE-02', name: 'पेज प्रगति रसीद और Error Tracker', status: 'IN PROGRESS', evidence: 'Save/read-back, invalid-data protection और memory-fallback tests मौजूद हैं; वास्तविक डिवाइस acceptance बाकी है।' }
];

export function loadPageReceipts(storage = safeStorage) {
  return storage.readJSON(PAGE_RECEIPTS_KEY, initialPageReceipts, value =>
    Array.isArray(value) && value.every(item => item && typeof item.id === 'string' && typeof item.name === 'string' && typeof item.status === 'string' && typeof item.evidence === 'string')
  );
}

export function savePageReceipts(items, storage = safeStorage) {
  if (!Array.isArray(items) || !items.every(item => item && typeof item.id === 'string' && typeof item.name === 'string' && typeof item.status === 'string' && typeof item.evidence === 'string')) {
    return { ok: false, mode: 'ERROR', error: 'पेज रसीद सूची सही प्रारूप में नहीं है।' };
  }
  const saved = storage.writeJSON(PAGE_RECEIPTS_KEY, items);
  if (!saved.ok) return saved;
  const readBack = loadPageReceipts(storage);
  if (JSON.stringify(readBack.value) !== JSON.stringify(items)) {
    return { ok: false, mode: 'ERROR', error: 'सेव के बाद रिकॉर्ड की पुष्टि नहीं हुई।' };
  }
  return { ...saved, verified: true };
}
