import { SKD_STRUCTURE, FORMATION_PROFILES, FULL_SKD_TOTAL_QUESTIONS } from '../config.js';

/**
 * Mengevaluasi skor satu soal berdasarkan kategori (TWK/TIU binary vs TKP weighted 1-5)
 */
export function evaluateSingleQuestion(question, selectedKey) {
  if (!selectedKey) {
    return {
      answered: false,
      selectedKey: null,
      earned: 0,
      maxPossible: 5,
      isOptimal: false,
      correctKey: getOptimalOptionKey(question)
    };
  }

  if (question.category === 'TKP') {
    const chosen = question.options.find((opt) => opt.key === selectedKey);
    const points = chosen && typeof chosen.points === 'number' ? chosen.points : 0;
    const optimalKey = getOptimalOptionKey(question);
    return {
      answered: true,
      selectedKey,
      earned: points,
      maxPossible: 5,
      isOptimal: points === 5,
      correctKey: optimalKey
    };
  }

  const isCorrect = selectedKey === question.answer;
  return {
    answered: true,
    selectedKey,
    earned: isCorrect ? 5 : 0,
    maxPossible: 5,
    isOptimal: isCorrect,
    correctKey: question.answer
  };
}

/**
 * Mengambil kunci opsi terbaik (jawaban benar untuk TWK/TIU, atau poin 5 untuk TKP)
 */
export function getOptimalOptionKey(question) {
  if (question.category === 'TKP') {
    const best = question.options.reduce(
      (acc, opt) => (!acc || (opt.points ?? 0) > (acc.points ?? 0) ? opt : acc),
      null
    );
    return best ? best.key : 'A';
  }
  return question.answer;
}

/**
 * Menghitung ambang batas (passing grade) subtes secara resmi atau proporsional
 */
export function computeSubtestThreshold(category, questionCount, formationProfile) {
  if (questionCount <= 0) return 0;
  const baseThreshold = formationProfile.thresholds[category] ?? 0;
  if (baseThreshold <= 0) return 0;

  const officialCount = SKD_STRUCTURE[category]?.count ?? questionCount;
  if (questionCount === officialCount) {
    return baseThreshold;
  }
  return Math.ceil((baseThreshold * questionCount) / officialCount);
}

/**
 * Menghitung hasil ujian secara menyeluruh beserta status kelulusan passing grade
 */
export function scoreExamSession({
  questions,
  answers = {},
  flagged = [],
  formationId = 'umum',
  participantName = '',
  packageInfo = {},
  elapsedSeconds = 0,
  completedAt = new Date().toISOString(),
  timeSpent = null
}) {
  const formation = FORMATION_PROFILES[formationId] || FORMATION_PROFILES.umum;
  const flaggedSet = new Set(flagged);
  const hasTiming = Boolean(timeSpent && typeof timeSpent === 'object');
  const roundedTimeSpent = {};

  const subtests = {
    TWK: {
      code: 'TWK',
      label: SKD_STRUCTURE.TWK.label,
      active: false,
      questionCount: 0,
      answeredCount: 0,
      blankCount: 0,
      correctCount: 0,
      wrongCount: 0,
      score5Count: 0,
      score: 0,
      maxScore: 0,
      threshold: 0,
      passed: true
    },
    TIU: {
      code: 'TIU',
      label: SKD_STRUCTURE.TIU.label,
      active: false,
      questionCount: 0,
      answeredCount: 0,
      blankCount: 0,
      correctCount: 0,
      wrongCount: 0,
      score5Count: 0,
      score: 0,
      maxScore: 0,
      threshold: 0,
      passed: true
    },
    TKP: {
      code: 'TKP',
      label: SKD_STRUCTURE.TKP.label,
      active: false,
      questionCount: 0,
      answeredCount: 0,
      blankCount: 0,
      correctCount: 0,
      wrongCount: 0,
      score5Count: 0,
      scoreDistribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
      score: 0,
      maxScore: 0,
      threshold: 0,
      passed: true
    }
  };

  const subtopicStats = {};
  const itemResults = [];

  for (const question of questions) {
    const cat = question.category;
    const bucket = subtests[cat];
    const selectedKey = answers[question.id] || null;
    const outcome = evaluateSingleQuestion(question, selectedKey);

    bucket.active = true;
    bucket.questionCount += 1;
    bucket.maxScore += outcome.maxPossible;
    bucket.score += outcome.earned;

    let seconds = null;
    if (hasTiming) {
      const raw = Number(timeSpent[question.id]);
      seconds = Number.isFinite(raw) && raw > 0 ? Math.round(raw) : 0;
      roundedTimeSpent[question.id] = seconds;
      bucket.timeSeconds = (bucket.timeSeconds || 0) + seconds;
    }

    if (!outcome.answered) {
      bucket.blankCount += 1;
    } else {
      bucket.answeredCount += 1;
      if (cat === 'TKP') {
        if (outcome.earned === 5) {
          bucket.score5Count += 1;
          bucket.correctCount += 1;
        } else {
          bucket.wrongCount += 1;
        }
        if (bucket.scoreDistribution[outcome.earned] !== undefined) {
          bucket.scoreDistribution[outcome.earned] += 1;
        }
      } else if (outcome.isOptimal) {
        bucket.correctCount += 1;
      } else {
        bucket.wrongCount += 1;
      }
    }

    const topicKey = `${cat}::${question.subtopic}`;
    if (!subtopicStats[topicKey]) {
      subtopicStats[topicKey] = {
        category: cat,
        subtopic: question.subtopic,
        earned: 0,
        max: 0,
        count: 0
      };
    }
    subtopicStats[topicKey].earned += outcome.earned;
    subtopicStats[topicKey].max += outcome.maxPossible;
    subtopicStats[topicKey].count += 1;

    itemResults.push({
      questionId: question.id,
      category: cat,
      subtopic: question.subtopic,
      selectedKey: outcome.selectedKey,
      correctKey: outcome.correctKey,
      earned: outcome.earned,
      maxPossible: outcome.maxPossible,
      isOptimal: outcome.isOptimal,
      flagged: flaggedSet.has(question.id),
      seconds
    });
  }

  let totalScore = 0;
  let maxTotalScore = 0;
  let allActiveSubtestsPassed = true;

  for (const key of ['TWK', 'TIU', 'TKP']) {
    const st = subtests[key];
    totalScore += st.score;
    maxTotalScore += st.maxScore;
    st.avgSecondsPerQuestion =
      hasTiming && st.questionCount > 0 ? Math.round((st.timeSeconds || 0) / st.questionCount) : null;

    if (st.active) {
      st.threshold = computeSubtestThreshold(key, st.questionCount, formation);
      st.passed = st.score >= st.threshold;
      if (!st.passed) {
        allActiveSubtestsPassed = false;
      }
    }
  }

  let minTotalThreshold = null;
  const activeCategories = ['TWK', 'TIU', 'TKP'].filter((k) => subtests[k].active);
  if (formation.minTotal && activeCategories.length === 3) {
    if (questions.length === FULL_SKD_TOTAL_QUESTIONS) {
      minTotalThreshold = formation.minTotal;
    } else {
      minTotalThreshold = Math.ceil((formation.minTotal * questions.length) / FULL_SKD_TOTAL_QUESTIONS);
    }
  }

  const passedMinTotal = minTotalThreshold === null ? true : totalScore >= minTotalThreshold;
  const passedOverall = allActiveSubtestsPassed && passedMinTotal;
  const percentage = maxTotalScore > 0 ? Math.round((totalScore / maxTotalScore) * 1000) / 10 : 0;

  return {
    id: `attempt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    completedAt,
    participantName: typeof participantName === 'string' ? participantName.trim().slice(0, 50) : '',
    packageId: packageInfo.id || 'custom',
    packageTitle: packageInfo.title || 'Latihan Soal CPNS',
    mode: packageInfo.mode || 'cat',
    isFullSkd: Boolean(packageInfo.isFullSkd),
    formationId: formation.id,
    formationLabel: formation.label,
    questionIds: questions.map((q) => q.id),
    answers: { ...answers },
    flagged: [...flaggedSet],
    totalQuestions: questions.length,
    answeredQuestions: Object.keys(answers).filter((id) => Boolean(answers[id])).length,
    elapsedSeconds,
    totalScore,
    maxTotalScore,
    minTotalThreshold,
    percentage,
    passedOverall,
    subtests,
    subtopicStats: Object.values(subtopicStats),
    itemResults,
    timeSpent: hasTiming ? roundedTimeSpent : null
  };
}

/**
 * Sesi latihan khusus (topik lemah, soal salah, soal baru) dibuat dinamis dengan ID `custom-*`.
 * Sesi ini tetap dihitung di penguasaan materi, namun tidak dimasukkan ke grafik tren skor.
 */
export function isPracticeDrillAttempt(attempt) {
  return typeof attempt?.packageId === 'string' && attempt.packageId.startsWith('custom-');
}

/**
 * Menyusun ringkasan teks hasil ujian siap bagikan ke WhatsApp / grup belajar teman
 */
export function formatShareableScoreText(attempt, siteUrl = 'https://phillipsumolang.github.io/learning/') {
  const name = attempt.participantName?.trim() || 'Peserta CPNS';
  const status = attempt.passedOverall ? 'LULUS PASSING GRADE ✅' : 'BELUM LULUS AMBANG 🎯';
  const mins = Math.floor((attempt.elapsedSeconds || 0) / 60);
  const secs = (attempt.elapsedSeconds || 0) % 60;

  const lines = [
    '📊 *Hasil Simulasi CAT SKD CPNS*',
    `👤 Peserta: ${name} (${attempt.formationLabel || 'Formasi Umum'})`,
    `📦 Paket: ${attempt.packageTitle}`,
    `🏆 Skor Total: *${attempt.totalScore} / ${attempt.maxTotalScore}* (${status})`
  ];

  for (const code of ['TWK', 'TIU', 'TKP']) {
    const st = attempt.subtests?.[code];
    if (st && st.active) {
      const icon = st.passed ? '✅' : '⚠️';
      lines.push(`• ${code}: ${st.score}/${st.maxScore} (Ambang ${st.threshold}) ${icon}`);
    }
  }

  lines.push(`⏱️ Waktu: ${mins} mnt ${secs} dtk`);
  lines.push(`🔗 Ikut latihan bareng di: ${siteUrl}`);
  return lines.join('\n');
}

/**
 * Mengolah seluruh riwayat percobaan menjadi metrik statistik & tren grafik progress
 */
export function computeProgressAnalytics(attempts = []) {
  const chronological = [...attempts].sort(
    (a, b) => new Date(a.completedAt).getTime() - new Date(b.completedAt).getTime()
  );

  const totalAttempts = chronological.length;
  const scoredAttempts = chronological.filter((a) => !isPracticeDrillAttempt(a));
  const scoredAttemptsCount = scoredAttempts.length;
  const drillAttemptsCount = totalAttempts - scoredAttemptsCount;
  const fullAttempts = scoredAttempts.filter((a) => a.isFullSkd);
  const passCount = scoredAttempts.filter((a) => a.passedOverall).length;
  const passRate = scoredAttemptsCount > 0 ? Math.round((passCount / scoredAttemptsCount) * 100) : 0;

  const bestFullScore = fullAttempts.length > 0
    ? Math.max(...fullAttempts.map((a) => a.totalScore))
    : null;

  const avgFullScore = fullAttempts.length > 0
    ? Math.round(fullAttempts.reduce((acc, a) => acc + a.totalScore, 0) / fullAttempts.length)
    : null;

  const bestPercentage = scoredAttemptsCount > 0
    ? Math.max(...scoredAttempts.map((a) => a.percentage ?? 0))
    : 0;

  let latestDelta = null;
  if (fullAttempts.length >= 2) {
    const last = fullAttempts[fullAttempts.length - 1];
    const prev = fullAttempts[fullAttempts.length - 2];
    latestDelta = last.totalScore - prev.totalScore;
  } else if (scoredAttempts.length >= 2) {
    const last = scoredAttempts[scoredAttempts.length - 1];
    const prev = scoredAttempts[scoredAttempts.length - 2];
    latestDelta = Math.round((last.percentage - prev.percentage) * 10) / 10;
  }

  const latestScoredAttempt = scoredAttempts.length > 0 ? scoredAttempts[scoredAttempts.length - 1] : null;

  const topicMap = new Map();
  let totalQuestionsAnswered = 0;

  for (const attempt of chronological) {
    totalQuestionsAnswered += attempt.answeredQuestions || 0;
    for (const stat of attempt.subtopicStats || []) {
      const key = `${stat.category}::${stat.subtopic}`;
      const existing = topicMap.get(key) || {
        category: stat.category,
        subtopic: stat.subtopic,
        earned: 0,
        max: 0,
        count: 0
      };
      existing.earned += stat.earned;
      existing.max += stat.max;
      existing.count += stat.count;
      topicMap.set(key, existing);
    }
  }

  const subtopicMastery = Array.from(topicMap.values())
    .map((item) => ({
      ...item,
      pct: item.max > 0 ? Math.round((item.earned / item.max) * 100) : 0
    }))
    .sort((a, b) => a.pct - b.pct || b.count - a.count);

  const trendSeries = scoredAttempts.map((attempt, index) => ({
    index: index + 1,
    id: attempt.id,
    completedAt: attempt.completedAt,
    packageTitle: attempt.packageTitle,
    isFullSkd: attempt.isFullSkd,
    passedOverall: attempt.passedOverall,
    totalScore: attempt.totalScore,
    maxTotalScore: attempt.maxTotalScore,
    percentage: attempt.percentage,
    twkScore: attempt.subtests?.TWK?.active ? attempt.subtests.TWK.score : null,
    twkMax: attempt.subtests?.TWK?.maxScore || 150,
    twkThreshold: attempt.subtests?.TWK?.threshold ?? 65,
    tiuScore: attempt.subtests?.TIU?.active ? attempt.subtests.TIU.score : null,
    tiuMax: attempt.subtests?.TIU?.maxScore || 175,
    tiuThreshold: attempt.subtests?.TIU?.threshold ?? 80,
    tkpScore: attempt.subtests?.TKP?.active ? attempt.subtests.TKP.score : null,
    tkpMax: attempt.subtests?.TKP?.maxScore || 225,
    tkpThreshold: attempt.subtests?.TKP?.threshold ?? 166
  }));

  return {
    totalAttempts,
    scoredAttemptsCount,
    drillAttemptsCount,
    fullAttemptsCount: fullAttempts.length,
    passCount,
    passRate,
    bestFullScore,
    avgFullScore,
    bestPercentage,
    latestDelta,
    latestScoredAttempt,
    totalQuestionsAnswered,
    trendSeries,
    subtopicMastery
  };
}
