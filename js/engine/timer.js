/**
 * Utilitas pelacakan waktu ujian CAT & Mode Belajar yang mendukung jeda (Simpan & Keluar)
 * serta pemulihan sesi tanpa kehilangan sisa waktu maupun pembengkakan durasi pengerjaan.
 */

export function createSessionTiming(durationMinutes, mode = 'cat', nowMs = Date.now()) {
  const durationSeconds = Math.max(0, Math.round((durationMinutes || 0) * 60));
  return {
    durationSeconds,
    remainingSeconds: mode === 'study' ? null : durationSeconds,
    elapsedSeconds: 0,
    lastResumedAtMs: nowMs,
    paused: false
  };
}

export function normalizeSessionTiming(session, nowMs = Date.now()) {
  if (!session) return session;
  if (typeof session.elapsedSeconds === 'number') {
    return session;
  }

  // Migrasi mulus apabila terdapat sesi format lama berbasis startedAtMs / endTimeMs absolut
  const legacyElapsed = session.startedAtMs
    ? Math.max(0, Math.round((nowMs - session.startedAtMs) / 1000))
    : 0;
  const legacyRemaining =
    session.mode === 'study'
      ? null
      : typeof session.endTimeMs === 'number'
      ? Math.max(0, Math.ceil((session.endTimeMs - nowMs) / 1000))
      : 0;

  return {
    ...session,
    elapsedSeconds: legacyElapsed,
    remainingSeconds: legacyRemaining,
    lastResumedAtMs: nowMs,
    paused: false
  };
}

export function getLiveSessionTiming(session, nowMs = Date.now()) {
  if (!session) {
    return { elapsedSeconds: 0, remainingSeconds: null };
  }

  const normalized = normalizeSessionTiming(session, nowMs);
  const activeDeltaSec =
    !normalized.paused && typeof normalized.lastResumedAtMs === 'number'
      ? Math.max(0, (nowMs - normalized.lastResumedAtMs) / 1000)
      : 0;

  const totalElapsed = Math.max(1, Math.round((normalized.elapsedSeconds || 0) + activeDeltaSec));

  if (normalized.mode === 'study' || normalized.remainingSeconds === null) {
    return {
      elapsedSeconds: totalElapsed,
      remainingSeconds: null
    };
  }

  const rem = Math.max(0, Math.ceil(normalized.remainingSeconds - activeDeltaSec));
  return {
    elapsedSeconds: totalElapsed,
    remainingSeconds: rem
  };
}

export function checkpointSessionTiming(session, { pause = false } = {}, nowMs = Date.now()) {
  if (!session) return session;
  const normalized = normalizeSessionTiming(session, nowMs);
  const activeDeltaSec =
    !normalized.paused && typeof normalized.lastResumedAtMs === 'number'
      ? Math.max(0, (nowMs - normalized.lastResumedAtMs) / 1000)
      : 0;

  const nextElapsed = (normalized.elapsedSeconds || 0) + activeDeltaSec;
  const nextRemaining =
    normalized.mode === 'study' || normalized.remainingSeconds === null
      ? null
      : Math.max(0, normalized.remainingSeconds - activeDeltaSec);

  normalized.elapsedSeconds = Math.round(nextElapsed * 100) / 100;
  normalized.remainingSeconds =
    nextRemaining === null ? null : Math.round(nextRemaining * 100) / 100;
  normalized.paused = Boolean(pause);
  normalized.lastResumedAtMs = pause ? null : nowMs;
  return normalized;
}

export function resumeSessionTiming(session, nowMs = Date.now()) {
  if (!session) return session;
  const normalized = normalizeSessionTiming(session, nowMs);
  normalized.paused = false;
  normalized.lastResumedAtMs = nowMs;
  return normalized;
}
