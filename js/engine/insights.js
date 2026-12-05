import { FORMATION_PROFILES, SKD_STRUCTURE } from '../config.js';
import {
  computeSubtestThreshold,
  evaluateSingleQuestion,
  isPracticeDrillAttempt
} from './scoring.js';

export const THIN_MARGIN_POINTS = 10;

function toLocalDateKey(input) {
  const d = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(d.getTime())) return null;
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/**
 * A3: Menghitung selisih skor setiap subtes (dan ambang kumulatif bila ada)
 * terhadap ambang batas formasi. Mendukung evaluasi ulang dengan formasi aktif saat ini.
 */
export function computeThresholdMargins(attempt, formationIdOverride = null) {
  if (!attempt || !attempt.subtests) {
    return { items: [], weakest: null, cumulative: null };
  }
  const fId = formationIdOverride || attempt.formationId || 'umum';
  const formation = FORMATION_PROFILES[fId] || FORMATION_PROFILES.umum;

  const items = [];
  for (const code of ['TWK', 'TIU', 'TKP']) {
    const st = attempt.subtests[code];
    if (!st || !st.active) continue;
    const threshold = formationIdOverride
      ? computeSubtestThreshold(code, st.questionCount, formation)
      : st.threshold ?? computeSubtestThreshold(code, st.questionCount, formation);

    if (threshold <= 0) {
      items.push({
        code,
        label: SKD_STRUCTURE[code]?.label || code,
        score: st.score,
        maxScore: st.maxScore,
        threshold: 0,
        margin: null,
        status: 'none',
        pointsNeeded: 0,
        questionsHint: 'Tanpa ambang khusus subtes'
      });
      continue;
    }

    const margin = st.score - threshold;
    let status = 'safe';
    if (margin < 0) status = 'fail';
    else if (margin <= THIN_MARGIN_POINTS) status = 'thin';

    const pointsNeeded = margin < 0 ? Math.abs(margin) : 0;
    let questionsHint = '';
    if (margin < 0) {
      if (code === 'TKP') {
        questionsHint = `Kurang ${pointsNeeded} poin (perbanyak opsi poin 5)`;
      } else {
        const qNeed = Math.ceil(pointsNeeded / 5);
        questionsHint = `Kurang ${pointsNeeded} poin (+${qNeed} soal benar)`;
      }
    } else if (status === 'thin') {
      questionsHint =
        code === 'TKP'
          ? `+${margin} di atas ambang • tipis, jaga konsistensi poin 5`
          : `+${margin} di atas ambang • rawan bila meleset ${Math.floor(margin / 5) + 1} soal`;
    } else {
      questionsHint = `+${margin} poin di atas ambang (aman)`;
    }

    items.push({
      code,
      label: SKD_STRUCTURE[code]?.label || code,
      score: st.score,
      maxScore: st.maxScore,
      threshold,
      margin,
      status,
      pointsNeeded,
      questionsHint
    });
  }

  let cumulative = null;
  const activeCount = ['TWK', 'TIU', 'TKP'].filter((k) => attempt.subtests[k]?.active).length;
  if (formation.minTotal && activeCount === 3) {
    const minTotal =
      attempt.totalQuestions === 110
        ? formation.minTotal
        : Math.ceil((formation.minTotal * (attempt.totalQuestions || 110)) / 110);
    const margin = attempt.totalScore - minTotal;
    cumulative = {
      code: 'TOTAL',
      label: 'Kumulatif SKD',
      score: attempt.totalScore,
      maxScore: attempt.maxTotalScore,
      threshold: minTotal,
      margin,
      status: margin < 0 ? 'fail' : margin <= 15 ? 'thin' : 'safe',
      pointsNeeded: margin < 0 ? Math.abs(margin) : 0
    };
  }

  const withThreshold = items.filter((it) => it.margin !== null);
  const weakest =
    withThreshold.length > 0
      ? [...withThreshold].sort((a, b) => a.margin - b.margin)[0]
      : cumulative;

  return { items, weakest, cumulative };
}

/**
 * A1: Mengambil rekomendasi sub-materi terlemah (< 80%) dari akumulasi riwayat
 */
export function getStudyRecommendations(subtopicMastery = [], limit = 3) {
  return subtopicMastery
    .filter((item) => item.count > 0 && item.pct < 80)
    .slice(0, limit)
    .map((item) => ({
      category: item.category,
      subtopic: item.subtopic,
      pct: item.pct,
      earned: item.earned,
      max: item.max,
      count: item.count,
      level: item.pct < 60 ? 'weak' : 'ok'
    }));
}

/**
 * A2: Mengambil ID soal yang belum optimal (salah, kosong, atau TKP < 5) dari sebuah attempt
 */
export function getImperfectQuestionIds(attempt, resolveQuestionsFn) {
  if (!attempt) return [];
  if (Array.isArray(attempt.itemResults) && attempt.itemResults.length > 0) {
    return attempt.itemResults.filter((r) => !r.isOptimal).map((r) => r.questionId);
  }
  if (typeof resolveQuestionsFn === 'function' && Array.isArray(attempt.questionIds)) {
    const qs = resolveQuestionsFn(attempt.questionIds);
    return qs
      .filter((q) => !evaluateSingleQuestion(q, attempt.answers?.[q.id] || null).isOptimal)
      .map((q) => q.id);
  }
  return [];
}

/**
 * A4: Menggabungkan daftar seluruh sub-materi bank soal dengan capaian pengguna,
 * sehingga topik yang belum pernah diuji tetap muncul dengan status 'untested'.
 */
export function buildFullSubtopicCatalog(allSubtopics = [], subtopicMastery = []) {
  const byKey = new Map();
  for (const m of subtopicMastery) {
    byKey.set(`${m.category}::${m.subtopic}`, m);
  }

  return allSubtopics.map((meta) => {
    const hit = byKey.get(`${meta.category}::${meta.subtopic}`);
    if (!hit) {
      return {
        category: meta.category,
        subtopic: meta.subtopic,
        bankCount: meta.total,
        count: 0,
        earned: 0,
        max: 0,
        pct: null,
        status: 'untested'
      };
    }
    let status = 'strong';
    if (hit.pct < 60) status = 'weak';
    else if (hit.pct < 80) status = 'ok';
    return {
      category: meta.category,
      subtopic: meta.subtopic,
      bankCount: meta.total,
      count: hit.count,
      earned: hit.earned,
      max: hit.max,
      pct: hit.pct,
      status
    };
  });
}

/**
 * B5: Statistik riwayat per paket (jumlah pengerjaan, skor terbaik, skor terakhir, tanggal terakhir)
 */
export function computePackageStats(attempts = []) {
  const map = {};
  for (const a of attempts) {
    if (!a?.packageId || isPracticeDrillAttempt(a)) continue;
    const prev = map[a.packageId];
    if (!prev) {
      map[a.packageId] = {
        packageId: a.packageId,
        count: 1,
        bestScore: a.totalScore,
        maxScore: a.maxTotalScore,
        bestPassed: Boolean(a.passedOverall),
        lastScore: a.totalScore,
        lastCompletedAt: a.completedAt,
        lastAttemptId: a.id
      };
    } else {
      prev.count += 1;
      if (a.totalScore > prev.bestScore) {
        prev.bestScore = a.totalScore;
        prev.maxScore = a.maxTotalScore;
        prev.bestPassed = Boolean(a.passedOverall);
      }
      if (new Date(a.completedAt).getTime() > new Date(prev.lastCompletedAt).getTime()) {
        prev.lastScore = a.totalScore;
        prev.lastCompletedAt = a.completedAt;
        prev.lastAttemptId = a.id;
      }
    }
  }
  return map;
}

/**
 * C1: Hitung selisih hari menuju tanggal ujian (D-X / Hari H / sudah lewat)
 */
export function computeExamCountdown(examDateStr, now = new Date()) {
  if (!examDateStr || !/^\d{4}-\d{2}-\d{2}$/.test(examDateStr)) return null;
  const [y, m, d] = examDateStr.split('-').map(Number);
  const target = new Date(y, m - 1, d);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffDays = Math.round((target.getTime() - today.getTime()) / 86_400_000);

  const formattedDate = target.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });

  if (diffDays > 0) {
    return { daysLeft: diffDays, badge: `H-${diffDays}`, label: `${diffDays} hari menuju ${formattedDate}`, isPast: false };
  }
  if (diffDays === 0) {
    return { daysLeft: 0, badge: 'HARI H', label: `Hari ujian (${formattedDate})`, isPast: false };
  }
  return { daysLeft: diffDays, badge: `H+${Math.abs(diffDays)}`, label: `Tanggal ${formattedDate} telah lewat`, isPast: true };
}

/**
 * C2: Kalender konsistensi latihan (heatmap harian N minggu terakhir + streak)
 */
export function computePracticeStreak(attempts = [], { weeks = 8, now = new Date() } = {}) {
  const countsByDate = new Map();
  for (const a of attempts) {
    const key = toLocalDateKey(a.completedAt);
    if (!key) continue;
    countsByDate.set(key, (countsByDate.get(key) || 0) + 1);
  }

  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const activeDaysTotal = countsByDate.size;

  // Hitung current streak (hari berturut-turut hingga hari ini atau kemarin)
  let currentStreak = 0;
  const cursor = new Date(today);
  if (!countsByDate.has(toLocalDateKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (countsByDate.has(toLocalDateKey(cursor))) {
    currentStreak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  // Hitung longest streak sepanjang riwayat
  const sortedKeys = [...countsByDate.keys()].sort();
  let longestStreak = 0;
  let run = 0;
  let prevTime = null;
  for (const key of sortedKeys) {
    const [y, m, d] = key.split('-').map(Number);
    const t = new Date(y, m - 1, d).getTime();
    if (prevTime !== null && Math.round((t - prevTime) / 86_400_000) === 1) {
      run += 1;
    } else {
      run = 1;
    }
    if (run > longestStreak) longestStreak = run;
    prevTime = t;
  }

  // Susun grid minggu (Senin s.d. Minggu) berakhir di minggu ini
  const totalDays = weeks * 7;
  const dayOfWeekMon0 = (today.getDay() + 6) % 7; // Senin=0 .. Minggu=6
  const endOfGrid = new Date(today);
  endOfGrid.setDate(today.getDate() + (6 - dayOfWeekMon0));
  const startOfGrid = new Date(endOfGrid);
  startOfGrid.setDate(endOfGrid.getDate() - (totalDays - 1));

  const cells = [];
  const iter = new Date(startOfGrid);
  for (let i = 0; i < totalDays; i += 1) {
    const key = toLocalDateKey(iter);
    const isFuture = iter.getTime() > today.getTime();
    const count = isFuture ? 0 : countsByDate.get(key) || 0;
    cells.push({
      dateKey: key,
      label: iter.toLocaleDateString('id-ID', { day: '2-digit', month: 'short' }),
      count,
      isToday: key === toLocalDateKey(today),
      isFuture
    });
    iter.setDate(iter.getDate() + 1);
  }

  return {
    currentStreak,
    longestStreak,
    activeDaysTotal,
    weeks,
    cells
  };
}

/**
 * C3: Ringkasan kecepatan pengerjaan per soal dari sebuah attempt (bila data `timeSpent` tersedia)
 */
export function computeQuestionTimingSummary(attempt, questions = []) {
  const map = attempt?.timeSpent;
  if (!map || typeof map !== 'object') return null;

  const entries = questions
    .map((q, idx) => {
      const sec = Number(map[q.id]);
      if (!Number.isFinite(sec) || sec <= 0) return null;
      const outcome = evaluateSingleQuestion(q, attempt.answers?.[q.id] || null);
      return {
        number: idx + 1,
        questionId: q.id,
        category: q.category,
        subtopic: q.subtopic,
        seconds: Math.round(sec),
        isOptimal: outcome.isOptimal,
        answered: outcome.answered
      };
    })
    .filter(Boolean);

  if (entries.length === 0) return null;

  const byCategory = {};
  for (const code of ['TWK', 'TIU', 'TKP']) {
    const subset = entries.filter((e) => e.category === code);
    if (subset.length === 0) continue;
    const sum = subset.reduce((acc, e) => acc + e.seconds, 0);
    // Target ideal BKN: 100 menit / 110 soal ≈ 54 detik/soal
    byCategory[code] = {
      code,
      avgSeconds: Math.round(sum / subset.length),
      totalSeconds: sum,
      count: subset.length
    };
  }

  const slowest = [...entries].sort((a, b) => b.seconds - a.seconds).slice(0, 5);

  return {
    idealSecondsPerQuestion: 54,
    trackedCount: entries.length,
    byCategory,
    slowest
  };
}

/**
 * C4: Menghitung cakupan bank soal (berapa soal unik yang pernah dikerjakan / dijawab optimal)
 */
export function computeBankCoverage(allQuestions = [], attempts = []) {
  const seenIds = new Set();
  const masteredIds = new Set();
  const answerLookup = new Map(allQuestions.map((q) => [q.id, q]));

  for (const a of attempts) {
    for (const qId of a.questionIds || []) {
      const selected = a.answers?.[qId];
      if (selected) {
        seenIds.add(qId);
        const q = answerLookup.get(qId);
        if (q && evaluateSingleQuestion(q, selected).isOptimal) {
          masteredIds.add(qId);
        }
      }
    }
  }

  const unseenIds = allQuestions.filter((q) => !seenIds.has(q.id)).map((q) => q.id);
  const byCategory = {};
  for (const code of ['TWK', 'TIU', 'TKP']) {
    const catQs = allQuestions.filter((q) => q.category === code);
    const seen = catQs.filter((q) => seenIds.has(q.id)).length;
    byCategory[code] = {
      total: catQs.length,
      seen,
      unseen: catQs.length - seen
    };
  }

  const total = allQuestions.length;
  const seenCount = seenIds.size;
  return {
    total,
    seenCount,
    masteredCount: masteredIds.size,
    unseenCount: unseenIds.length,
    unseenIds,
    pct: total > 0 ? Math.round((seenCount / total) * 100) : 0,
    byCategory
  };
}
