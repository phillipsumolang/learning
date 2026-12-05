import { STORAGE_KEYS, FORMATION_PROFILES } from '../config.js';

const memoryFallback = new Map();

let cachedBrowserStorage = undefined;

function getBrowserLocalStorageSafe() {
  if (cachedBrowserStorage !== undefined) return cachedBrowserStorage;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const probeKey = '__cpns_ls_probe__';
      window.localStorage.setItem(probeKey, '1');
      window.localStorage.removeItem(probeKey);
      cachedBrowserStorage = window.localStorage;
      return cachedBrowserStorage;
    }
  } catch {
    // Sandboxed iframe without allow-same-origin: fall back to memory storage
  }
  cachedBrowserStorage = null;
  return null;
}

function getBackend(customStorage) {
  if (customStorage) return customStorage;
  const browserLs = getBrowserLocalStorageSafe();
  if (browserLs) return browserLs;
  return {
    getItem: (k) => (memoryFallback.has(k) ? memoryFallback.get(k) : null),
    setItem: (k, v) => memoryFallback.set(k, String(v)),
    removeItem: (k) => memoryFallback.delete(k)
  };
}

function safeReadJson(key, fallbackValue, customStorage) {
  try {
    const raw = getBackend(customStorage).getItem(key);
    if (!raw) return fallbackValue;
    return JSON.parse(raw);
  } catch {
    return fallbackValue;
  }
}

function safeWriteJson(key, value, customStorage) {
  const backend = getBackend(customStorage);
  backend.setItem(key, JSON.stringify(value));
}

const THEME_OPTIONS = ['auto', 'light', 'dark'];

function normalizeTargetScore(value) {
  if (value === null || value === undefined || value === '') return null;
  const num = Math.round(Number(value));
  if (!Number.isFinite(num) || num < 1) return null;
  return Math.min(550, num);
}

function normalizeExamDate(value) {
  if (typeof value !== 'string') return '';
  return /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : '';
}

function normalizeSettings(data = {}) {
  return {
    formationId: FORMATION_PROFILES[data.formationId] ? data.formationId : 'umum',
    participantName:
      typeof data.participantName === 'string' ? data.participantName.trim().slice(0, 50) : '',
    targetScore: normalizeTargetScore(data.targetScore),
    examDate: normalizeExamDate(data.examDate),
    theme: THEME_OPTIONS.includes(data.theme) ? data.theme : 'auto'
  };
}

export function getSettings(customStorage) {
  const data = safeReadJson(STORAGE_KEYS.SETTINGS, {}, customStorage);
  return normalizeSettings(data && typeof data === 'object' ? data : {});
}

export function saveSettings(partial, customStorage) {
  const current = getSettings(customStorage);
  const next = normalizeSettings({ ...current, ...partial });
  safeWriteJson(STORAGE_KEYS.SETTINGS, next, customStorage);
  return next;
}

export function getActiveSession(customStorage) {
  const session = safeReadJson(STORAGE_KEYS.ACTIVE_SESSION, null, customStorage);
  if (!session || !Array.isArray(session.questionIds) || session.questionIds.length === 0) {
    return null;
  }
  return session;
}

export function saveActiveSession(session, customStorage) {
  safeWriteJson(STORAGE_KEYS.ACTIVE_SESSION, session, customStorage);
}

export function clearActiveSession(customStorage) {
  getBackend(customStorage).removeItem(STORAGE_KEYS.ACTIVE_SESSION);
}

export function getAttempts(customStorage) {
  const list = safeReadJson(STORAGE_KEYS.ATTEMPTS, [], customStorage);
  if (!Array.isArray(list)) return [];
  return list.sort(
    (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
  );
}

export function getAttemptById(attemptId, customStorage) {
  return getAttempts(customStorage).find((item) => item.id === attemptId) || null;
}

export function saveAttempt(attempt, customStorage) {
  const existing = getAttempts(customStorage).filter((item) => item.id !== attempt.id);
  existing.unshift(attempt);
  safeWriteJson(STORAGE_KEYS.ATTEMPTS, existing, customStorage);
  return attempt;
}

export function deleteAttempt(attemptId, customStorage) {
  const filtered = getAttempts(customStorage).filter((item) => item.id !== attemptId);
  safeWriteJson(STORAGE_KEYS.ATTEMPTS, filtered, customStorage);
  return filtered;
}

export function clearAllAttempts(customStorage) {
  safeWriteJson(STORAGE_KEYS.ATTEMPTS, [], customStorage);
}

function normalizeLearnProgress(raw = {}) {
  const completedModuleIds = Array.isArray(raw?.completedModuleIds)
    ? [...new Set(raw.completedModuleIds.filter((id) => typeof id === 'string' && id.trim()))]
    : [];
  const drillBest = {};
  if (raw?.drillBest && typeof raw.drillBest === 'object') {
    for (const [mode, rec] of Object.entries(raw.drillBest)) {
      if (
        rec &&
        typeof rec.score === 'number' &&
        typeof rec.total === 'number' &&
        typeof rec.avgSec === 'number'
      ) {
        drillBest[mode] = {
          score: rec.score,
          total: rec.total,
          avgSec: Math.round(rec.avgSec * 10) / 10,
          updatedAt: typeof rec.updatedAt === 'string' ? rec.updatedAt : new Date().toISOString()
        };
      }
    }
  }
  return { completedModuleIds, drillBest };
}

export function getLearnProgress(customStorage) {
  const raw = safeReadJson(STORAGE_KEYS.LEARN_PROGRESS, {}, customStorage);
  return normalizeLearnProgress(raw);
}

export function saveLearnProgress(data, customStorage) {
  const normalized = normalizeLearnProgress(data);
  safeWriteJson(STORAGE_KEYS.LEARN_PROGRESS, normalized, customStorage);
  return normalized;
}

export function toggleModuleCompleted(moduleId, customStorage) {
  const current = getLearnProgress(customStorage);
  const exists = current.completedModuleIds.includes(moduleId);
  const nextIds = exists
    ? current.completedModuleIds.filter((id) => id !== moduleId)
    : [...current.completedModuleIds, moduleId];
  return saveLearnProgress({ ...current, completedModuleIds: nextIds }, customStorage);
}

export function recordDrillBest(mode, { score, total, avgSec }, customStorage) {
  const current = getLearnProgress(customStorage);
  const prev = current.drillBest[mode];
  const roundedAvg = Math.round(Number(avgSec || 0) * 10) / 10;
  const isBetter =
    !prev ||
    score > prev.score ||
    (score === prev.score && roundedAvg > 0 && roundedAvg < prev.avgSec);

  if (!isBetter) return { progress: current, isNewRecord: false };

  const nextBest = {
    ...current.drillBest,
    [mode]: {
      score,
      total,
      avgSec: roundedAvg,
      updatedAt: new Date().toISOString()
    }
  };
  const saved = saveLearnProgress({ ...current, drillBest: nextBest }, customStorage);
  return { progress: saved, isNewRecord: true };
}

export function serializeExportPayload(customStorage) {
  const payload = {
    schema: 'cpns-cat-progress-v1',
    exportedAt: new Date().toISOString(),
    settings: getSettings(customStorage),
    attempts: getAttempts(customStorage),
    learnProgress: getLearnProgress(customStorage)
  };
  return JSON.stringify(payload, null, 2);
}

export function parseAndValidateImportPayload(jsonText) {
  let parsed;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    throw new Error('Berkas JSON tidak valid atau rusak.');
  }

  if (!parsed || parsed.schema !== 'cpns-cat-progress-v1' || !Array.isArray(parsed.attempts)) {
    throw new Error('Format berkas tidak dikenali sebagai cadangan progress CPNS CAT.');
  }

  const validAttempts = parsed.attempts.filter(
    (a) =>
      a &&
      typeof a.id === 'string' &&
      typeof a.completedAt === 'string' &&
      typeof a.totalScore === 'number' &&
      a.subtests &&
      Array.isArray(a.questionIds)
  );

  return {
    settings: parsed.settings || { formationId: 'umum' },
    attempts: validAttempts,
    learnProgress: parsed.learnProgress ? normalizeLearnProgress(parsed.learnProgress) : null
  };
}

export function importProgressPayload(jsonText, { merge = true } = {}, customStorage) {
  const { settings, attempts: incoming, learnProgress } = parseAndValidateImportPayload(jsonText);
  saveSettings(settings, customStorage);

  if (learnProgress) {
    if (!merge) {
      saveLearnProgress(learnProgress, customStorage);
    } else {
      const existingLearn = getLearnProgress(customStorage);
      const mergedIds = [
        ...new Set([...existingLearn.completedModuleIds, ...learnProgress.completedModuleIds])
      ];
      const mergedBest = { ...existingLearn.drillBest };
      for (const [mode, rec] of Object.entries(learnProgress.drillBest)) {
        const cur = mergedBest[mode];
        if (!cur || rec.score > cur.score || (rec.score === cur.score && rec.avgSec < cur.avgSec)) {
          mergedBest[mode] = rec;
        }
      }
      saveLearnProgress({ completedModuleIds: mergedIds, drillBest: mergedBest }, customStorage);
    }
  }

  if (!merge) {
    safeWriteJson(STORAGE_KEYS.ATTEMPTS, incoming, customStorage);
    return incoming.length;
  }

  const map = new Map();
  for (const existing of getAttempts(customStorage)) {
    map.set(existing.id, existing);
  }
  for (const item of incoming) {
    map.set(item.id, item);
  }

  const combined = Array.from(map.values()).sort(
    (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
  );
  safeWriteJson(STORAGE_KEYS.ATTEMPTS, combined, customStorage);
  return incoming.length;
}
