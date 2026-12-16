const BACKUP_PREFIX = 'ai-guruji-auto-backup-v1-';
const CORRUPT_PREFIX = 'ai-guruji-corrupt-v1-';
const MAX_BACKUPS = 3;
const DEFAULT_INTERVAL = 5 * 60 * 1000;
let backupSequence = 0;

function makeMemoryStorage() {
  const values = new Map();
  return {
    getItem(key) { return values.has(String(key)) ? values.get(String(key)) : null; },
    setItem(key, value) { values.set(String(key), String(value)); },
    removeItem(key) { values.delete(String(key)); },
    key(index) { return [...values.keys()][index] ?? null; },
    get length() { return values.size; }
  };
}

export function createSafeStorage(options = {}) {
  const memory = options.memoryStorage || makeMemoryStorage();
  let persistent = null;
  let storageMode = 'MEMORY';
  try {
    const candidate = options.storage ?? globalThis.localStorage;
    const probe = '__ai_guruji_storage_probe__';
    candidate.setItem(probe, '1');
    candidate.removeItem(probe);
    persistent = candidate;
    storageMode = 'LOCAL';
  } catch {
    persistent = null;
  }
  const active = () => persistent || memory;
  const now = () => new Date().toISOString();

  function getItem(key) {
    try {
      const value = active().getItem(key);
      if (value !== null || !persistent) return value;
      return memory.getItem(key);
    } catch {
      storageMode = 'MEMORY';
      persistent = null;
      return memory.getItem(key);
    }
  }

  function setItem(key, value) {
    const text = String(value);
    try {
      if (persistent) persistent.setItem(key, text);
      memory.setItem(key, text);
      storageMode = persistent ? 'LOCAL' : 'MEMORY';
      return { ok: true, mode: storageMode };
    } catch {
      persistent = null;
      storageMode = 'MEMORY';
      try {
        memory.setItem(key, text);
        return { ok: true, mode: storageMode, warning: 'डिवाइस स्टोरेज उपलब्ध नहीं; अस्थायी मेमोरी में सेव।' };
      } catch (error) {
        return { ok: false, mode: 'ERROR', error: error?.message || 'Storage unavailable' };
      }
    }
  }

  function removeItem(key) {
    try { persistent?.removeItem(key); } catch { persistent = null; storageMode = 'MEMORY'; }
    memory.removeItem(key);
  }

  function keys() {
    const result = new Set();
    try {
      for (let i = 0; persistent && i < persistent.length; i += 1) {
        const key = persistent.key(i);
        if (key) result.add(key);
      }
    } catch { persistent = null; storageMode = 'MEMORY'; }
    for (let i = 0; i < memory.length; i += 1) {
      const key = memory.key(i);
      if (key) result.add(key);
    }
    return [...result];
  }

  function readJSON(key, fallback, validate = () => true) {
    const raw = getItem(key);
    if (raw == null) return { value: fallback, recovered: false, source: 'default' };
    try {
      const value = JSON.parse(raw);
      if (!validate(value)) throw new Error('Stored data validation failed');
      return { value, recovered: false, source: 'storage' };
    } catch (error) {
      const corruptKey = CORRUPT_PREFIX + Date.now();
      const saved = setItem(corruptKey, raw);
      const recovered = restoreLatestBackup(key, validate);
      return {
        value: recovered ?? fallback,
        recovered: true,
        corruptKey: saved.ok ? corruptKey : null,
        error: error?.message || 'Invalid stored JSON',
        source: recovered ? 'backup' : 'fallback'
      };
    }
  }

  function writeJSON(key, value) {
    let serialized;
    try { serialized = JSON.stringify(value); }
    catch (error) { return { ok: false, error: error?.message || 'Could not serialize data' }; }
    return setItem(key, serialized);
  }

  function createBackup(key, value) {
    const raw = JSON.stringify({ app: 'AI Guruji', key, createdAt: now(), data: value });
    const backupKey = BACKUP_PREFIX + Date.now() + '-' + (++backupSequence);
    const result = setItem(backupKey, raw);
    if (!result.ok) return result;
    const backups = keys().filter(item => item.startsWith(BACKUP_PREFIX)).sort();
    while (backups.length > MAX_BACKUPS) removeItem(backups.shift());
    return { ok: true, key: backupKey, count: Math.min(backups.length, MAX_BACKUPS) };
  }

  function restoreLatestBackup(key, validate = () => true) {
    const backups = keys().filter(item => item.startsWith(BACKUP_PREFIX)).sort().reverse();
    for (const backupKey of backups) {
      try {
        const parsed = JSON.parse(getItem(backupKey));
        if (parsed?.key === key && validate(parsed.data)) {
          const saved = writeJSON(key, parsed.data);
          if (saved.ok) return parsed.data;
        }
      } catch { /* Try the next retained backup. */ }
    }
    return null;
  }

  function restoreBackupText(text, key, validate = () => true) {
    let parsed;
    try { parsed = JSON.parse(text); }
    catch { return { ok: false, error: 'बैकअप JSON सही नहीं है। मौजूदा रिकॉर्ड सुरक्षित है।' }; }
    const isAppBackup = parsed?.app === 'AI Guruji';
    if (isAppBackup && parsed.key !== key) {
      return { ok: false, error: 'बैकअप की Storage Key मेल नहीं खाती। मौजूदा रिकॉर्ड सुरक्षित है।' };
    }
    const data = isAppBackup ? parsed.data : parsed;
    if (!validate(data)) return { ok: false, error: 'बैकअप का प्रारूप सही नहीं है। मौजूदा रिकॉर्ड सुरक्षित है।' };
    const result = writeJSON(key, data);
    return result.ok ? { ok: true, data } : result;
  }

  function exportBackupText(key, value) {
    return JSON.stringify({ app: 'AI Guruji', key, createdAt: now(), data: value }, null, 2);
  }

  function startAutoBackup(key, getValue, interval = DEFAULT_INTERVAL) {
    if (typeof getValue !== 'function' || typeof globalThis.setInterval !== 'function') return () => {};
    const timer = globalThis.setInterval(() => {
      try { createBackup(key, getValue()); } catch { /* Never interrupt the app for a backup failure. */ }
    }, interval);
    return () => globalThis.clearInterval(timer);
  }

  return {
    getItem, setItem, removeItem, readJSON, writeJSON, createBackup,
    restoreLatestBackup, restoreBackupText, exportBackupText, startAutoBackup,
    getBackupKeys: () => keys().filter(item => item.startsWith(BACKUP_PREFIX)).sort(),
    getStatus: () => ({ mode: storageMode, persistent: !!persistent })
  };
}

export const safeStorage = createSafeStorage();
export const STORAGE_KEYS = { tracker: 'ai-guruji-work-tracker-v1', receipts: 'ai-guruji-page-receipts-v1' };
