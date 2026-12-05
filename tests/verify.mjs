import test from 'node:test';
import assert from 'node:assert/strict';

import { QUESTIONS_TWK } from '../js/data/questions-twk.js';
import { QUESTIONS_TIU } from '../js/data/questions-tiu.js';
import { QUESTIONS_TKP } from '../js/data/questions-tkp.js';
import { ALL_QUESTIONS, buildSessionQuestions, resolveQuestionsByIds } from '../js/data/packages.js';
import {
  scoreExamSession,
  computeProgressAnalytics,
  formatShareableScoreText
} from '../js/engine/scoring.js';
import {
  getSettings,
  saveSettings,
  saveAttempt,
  getAttempts,
  serializeExportPayload,
  importProgressPayload,
  clearAllAttempts
} from '../js/engine/storage.js';
import {
  createSessionTiming,
  getLiveSessionTiming,
  checkpointSessionTiming,
  resumeSessionTiming
} from '../js/engine/timer.js';

function createMockStorage() {
  const store = new Map();
  return {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k)
  };
}

test('Bank Soal: jumlah soal memenuhi 35 TWK, 55 TIU, dan 50 TKP (total 140 soal unik)', () => {
  assert.equal(QUESTIONS_TWK.length, 35, 'TWK harus 35 soal');
  assert.equal(QUESTIONS_TIU.length, 55, 'TIU harus 55 soal');
  assert.equal(QUESTIONS_TKP.length, 50, 'TKP harus 50 soal');
  assert.equal(ALL_QUESTIONS.length, 140, 'Total bank soal harus 140 soal');

  const ids = new Set(ALL_QUESTIONS.map((q) => q.id));
  assert.equal(ids.size, 140, 'Seluruh ID soal wajib unik tanpa duplikasi');
});

test('Bank Soal: validasi struktur opsi A-E, kunci jawaban TWK/TIU, SVG Figural, dan bobot 1-5 TKP', () => {
  const expectedKeys = ['A', 'B', 'C', 'D', 'E'];

  for (const q of [...QUESTIONS_TWK, ...QUESTIONS_TIU]) {
    assert.ok(q.question && q.question.length > 15, `Teks soal ${q.id} harus memadai`);
    assert.ok(q.explanation && q.explanation.length > 20, `Pembahasan ${q.id} harus memadai`);
    assert.equal(q.options.length, 5, `${q.id} harus memiliki 5 opsi`);
    assert.deepEqual(
      q.options.map((o) => o.key),
      expectedKeys,
      `Opsi ${q.id} harus berurutan A-E`
    );
    assert.ok(expectedKeys.includes(q.answer), `Kunci jawaban ${q.id} harus salah satu dari A-E`);
  }

  const figuralQuestions = QUESTIONS_TIU.filter((q) => q.subtopic.toLowerCase().includes('figural'));
  assert.ok(figuralQuestions.length >= 5, 'Minimal terdapat 5 soal TIU Figural');
  for (const fq of figuralQuestions) {
    const hasStemSvg = typeof fq.svg === 'string' && fq.svg.includes('<svg');
    const hasOptionSvg = fq.options.some((o) => typeof o.svg === 'string' && o.svg.includes('<svg'));
    assert.ok(hasStemSvg || hasOptionSvg, `Soal figural ${fq.id} wajib menyertakan ilustrasi SVG`);
  }

  for (const q of QUESTIONS_TKP) {
    assert.ok(q.question && q.question.length > 15, `Teks soal ${q.id} harus memadai`);
    assert.ok(q.explanation && q.explanation.length > 20, `Pembahasan ${q.id} harus memadai`);
    assert.equal(q.options.length, 5, `${q.id} harus memiliki 5 opsi`);
    assert.deepEqual(
      q.options.map((o) => o.key),
      expectedKeys,
      `Opsi ${q.id} harus berurutan A-E`
    );
    const sortedPoints = q.options.map((o) => o.points).sort((a, b) => a - b);
    assert.deepEqual(
      sortedPoints,
      [1, 2, 3, 4, 5],
      `Bobot poin opsi TKP pada ${q.id} wajib permutasi lengkap [1,2,3,4,5]`
    );
  }
});

test('Paket Simulasi SKD Penuh menghasilkan tepat 110 soal (30 TWK, 35 TIU, 45 TKP)', () => {
  const qIds = buildSessionQuestions('skd-full-utama');
  const resolved = resolveQuestionsByIds(qIds);
  assert.equal(resolved.length, 110);
  assert.equal(resolved.filter((q) => q.category === 'TWK').length, 30);
  assert.equal(resolved.filter((q) => q.category === 'TIU').length, 35);
  assert.equal(resolved.filter((q) => q.category === 'TKP').length, 45);
});

test('Mesin Penilaian: evaluasi akurat skor sempurna 550 & aturan gagal satu subtes Formasi Umum', () => {
  const questions = resolveQuestionsByIds(buildSessionQuestions('skd-full-utama'));

  // Skenario 1: Semua dijawab optimal -> skor 550 dan LULUS
  const perfectAnswers = {};
  for (const q of questions) {
    if (q.category === 'TKP') {
      perfectAnswers[q.id] = q.options.find((o) => o.points === 5).key;
    } else {
      perfectAnswers[q.id] = q.answer;
    }
  }

  const perfectResult = scoreExamSession({
    questions,
    answers: perfectAnswers,
    formationId: 'umum',
    packageInfo: { id: 'skd-full-utama', title: 'SKD Utama', isFullSkd: true },
    elapsedSeconds: 4200
  });

  assert.equal(perfectResult.totalScore, 550);
  assert.equal(perfectResult.subtests.TWK.score, 150);
  assert.equal(perfectResult.subtests.TIU.score, 175);
  assert.equal(perfectResult.subtests.TKP.score, 225);
  assert.equal(perfectResult.passedOverall, true);

  // Skenario 2: TWK & TIU sempurna (325), namun TKP semuanya opsi poin 3 (45 * 3 = 135 < 166) -> GAGAL
  const failTkpAnswers = { ...perfectAnswers };
  for (const q of questions.filter((item) => item.category === 'TKP')) {
    failTkpAnswers[q.id] = q.options.find((o) => o.points === 3).key;
  }

  const failTkpResult = scoreExamSession({
    questions,
    answers: failTkpAnswers,
    formationId: 'umum',
    packageInfo: { id: 'skd-full-utama', title: 'SKD Utama', isFullSkd: true },
    elapsedSeconds: 4500
  });

  assert.equal(failTkpResult.subtests.TKP.score, 135);
  assert.equal(failTkpResult.subtests.TKP.passed, false);
  assert.equal(failTkpResult.passedOverall, false, 'Wajib gagal jika TKP di bawah 166 pada Formasi Umum');

  // Namun pada Formasi Cumlaude (TIU >= 85 & Kumulatif >= 311), skor 150 + 175 + 135 = 460 -> LULUS!
  const cumlaudeResult = scoreExamSession({
    questions,
    answers: failTkpAnswers,
    formationId: 'cumlaude',
    packageInfo: { id: 'skd-full-utama', title: 'SKD Utama', isFullSkd: true },
    elapsedSeconds: 4500
  });
  assert.equal(cumlaudeResult.totalScore, 460);
  assert.equal(cumlaudeResult.passedOverall, true);
});

test('Analitik Progress & Penyimpanan Export/Import JSON berjalan akurat', () => {
  const storage = createMockStorage();
  clearAllAttempts(storage);

  const questions = resolveQuestionsByIds(buildSessionQuestions('skd-sprint-30'));
  const firstAttempt = scoreExamSession({
    questions,
    answers: {},
    formationId: 'umum',
    packageInfo: { id: 'skd-sprint-30', title: 'Sprint 30', isFullSkd: false },
    completedAt: '2026-12-01T10:00:00.000Z'
  });

  const optimalAnswers = {};
  for (const q of questions) {
    optimalAnswers[q.id] =
      q.category === 'TKP' ? q.options.find((o) => o.points === 5).key : q.answer;
  }
  const secondAttempt = scoreExamSession({
    questions,
    answers: optimalAnswers,
    formationId: 'umum',
    packageInfo: { id: 'skd-sprint-30', title: 'Sprint 30', isFullSkd: false },
    completedAt: '2026-12-02T10:00:00.000Z'
  });

  saveAttempt(firstAttempt, storage);
  saveAttempt(secondAttempt, storage);

  const saved = getAttempts(storage);
  assert.equal(saved.length, 2);

  const analytics = computeProgressAnalytics(saved);
  assert.equal(analytics.totalAttempts, 2);
  assert.equal(analytics.passCount, 1);
  assert.equal(analytics.latestDelta, 100);

  const exportedJson = serializeExportPayload(storage);
  const targetStorage = createMockStorage();
  const importedCount = importProgressPayload(exportedJson, { merge: true }, targetStorage);
  assert.equal(importedCount, 2);
  assert.equal(getAttempts(targetStorage).length, 2);
});

test('Fitur Belajar Bersama: penyimpanan Nama Peserta & format teks Bagikan Skor akurat', () => {
  const storage = createMockStorage();
  saveSettings({ participantName: 'Phillip Sumolang', formationId: 'umum' }, storage);
  const settings = getSettings(storage);
  assert.equal(settings.participantName, 'Phillip Sumolang');

  const questions = resolveQuestionsByIds(buildSessionQuestions('skd-sprint-30'));
  const optimalAnswers = {};
  for (const q of questions) {
    optimalAnswers[q.id] =
      q.category === 'TKP' ? q.options.find((o) => o.points === 5).key : q.answer;
  }

  const attempt = scoreExamSession({
    questions,
    answers: optimalAnswers,
    formationId: 'umum',
    participantName: settings.participantName,
    packageInfo: { id: 'skd-sprint-30', title: 'Tryout Sprint Harian (30 Soal)', isFullSkd: false },
    elapsedSeconds: 925
  });

  const shareText = formatShareableScoreText(attempt, 'https://phillipsumolang.github.io/learning/');
  assert.ok(shareText.includes('Phillip Sumolang'));
  assert.ok(shareText.includes('150 / 150'));
  assert.ok(shareText.includes('LULUS PASSING GRADE'));
  assert.ok(shareText.includes('https://phillipsumolang.github.io/learning/'));
});

test('Timer Ujian: Simpan & Keluar menjeda sisa waktu tanpa hangus saat dilanjutkan beberapa jam kemudian', () => {
  const t0 = 1_700_000_000_000;
  const session = {
    mode: 'cat',
    ...createSessionTiming(25, 'cat', t0) // 1500 detik
  };

  // Peserta mengerjakan selama 120 detik lalu klik Simpan & Keluar (pause: true)
  const tPause = t0 + 120_000;
  checkpointSessionTiming(session, { pause: true }, tPause);
  assert.equal(session.paused, true);
  assert.equal(session.remainingSeconds, 1380);
  assert.equal(session.elapsedSeconds, 120);

  // Peserta kembali 3 jam (10.800 detik) kemudian di Beranda -> sisa waktu wajib tetap 1380 detik
  const tAfter3Hours = tPause + 3 * 3600 * 1000;
  const whilePaused = getLiveSessionTiming(session, tAfter3Hours);
  assert.equal(whilePaused.remainingSeconds, 1380);
  assert.equal(whilePaused.elapsedSeconds, 120);

  // Peserta menekan Lanjutkan Ujian lalu mengerjakan lagi 30 detik
  resumeSessionTiming(session, tAfter3Hours);
  const after30MoreSec = getLiveSessionTiming(session, tAfter3Hours + 30_000);
  assert.equal(after30MoreSec.remainingSeconds, 1350);
  assert.equal(after30MoreSec.elapsedSeconds, 150);

  // Migrasi sesi format lama berbasis startedAtMs & endTimeMs tetap kompatibel
  const legacySession = {
    mode: 'cat',
    startedAtMs: t0,
    endTimeMs: t0 + 600_000
  };
  const migrated = getLiveSessionTiming(legacySession, t0 + 100_000);
  assert.equal(migrated.remainingSeconds, 500);
  assert.equal(migrated.elapsedSeconds, 100);
});

test('Prioritas A: margin ambang batas, rekomendasi topik lemah, & katalog sub-materi lengkap', async () => {
  const {
    computeThresholdMargins,
    getStudyRecommendations,
    getImperfectQuestionIds,
    buildFullSubtopicCatalog
  } = await import('../js/engine/insights.js');
  const { listAllSubtopics, buildCustomPackage, getQuestionIdsBySubtopic } = await import(
    '../js/data/packages.js'
  );

  const questions = resolveQuestionsByIds(buildSessionQuestions('skd-full-utama'));
  // Susun jawaban: TWK tepat 70 (14 benar -> margin +5 tipis), TIU 75 (15 benar -> kurang 5), TKP semua poin 4 (180 -> +14 aman)
  const answers = {};
  let twkCorrect = 0;
  let tiuCorrect = 0;
  for (const q of questions) {
    if (q.category === 'TWK') {
      if (twkCorrect < 14) {
        answers[q.id] = q.answer;
        twkCorrect += 1;
      } else {
        answers[q.id] = q.options.find((o) => o.key !== q.answer).key;
      }
    } else if (q.category === 'TIU') {
      if (tiuCorrect < 15) {
        answers[q.id] = q.answer;
        tiuCorrect += 1;
      }
      // sisanya dikosongkan
    } else {
      answers[q.id] = q.options.find((o) => o.points === 4).key;
    }
  }

  const attempt = scoreExamSession({
    questions,
    answers,
    formationId: 'umum',
    packageInfo: { id: 'skd-full-utama', title: 'SKD Utama', isFullSkd: true }
  });

  const margins = computeThresholdMargins(attempt);
  const byCode = Object.fromEntries(margins.items.map((m) => [m.code, m]));
  assert.equal(byCode.TWK.margin, 5);
  assert.equal(byCode.TWK.status, 'thin');
  assert.equal(byCode.TIU.margin, -5);
  assert.equal(byCode.TIU.status, 'fail');
  assert.equal(byCode.TIU.pointsNeeded, 5);
  assert.equal(byCode.TKP.margin, 14);
  assert.equal(byCode.TKP.status, 'safe');
  assert.equal(margins.weakest.code, 'TIU');

  // Imperfect IDs mencakup semua yang tidak bernilai 5
  const imperfect = getImperfectQuestionIds(attempt, resolveQuestionsByIds);
  assert.equal(imperfect.length, (30 - 14) + (35 - 15) + 45);

  const retryPkg = buildCustomPackage({
    kind: 'retry',
    questionIds: imperfect,
    title: 'Latih Ulang'
  });
  assert.equal(retryPkg.id, 'custom-retry');
  assert.equal(retryPkg.questionIds.length, imperfect.length);

  // Sesi drill custom-* tidak menggeser grafik tren simulasi, tapi masuk penguasaan sub-materi
  const subIds = getQuestionIdsBySubtopic('TWK', 'Integritas');
  assert.equal(subIds.length, 7);
  const drillAttempt = scoreExamSession({
    questions: resolveQuestionsByIds(subIds),
    answers: {},
    packageInfo: { id: 'custom-subtopic', title: 'Drill Integritas', mode: 'study', isFullSkd: false }
  });
  const analytics = computeProgressAnalytics([attempt, drillAttempt]);
  assert.equal(analytics.totalAttempts, 2);
  assert.equal(analytics.scoredAttemptsCount, 1);
  assert.equal(analytics.drillAttemptsCount, 1);
  assert.equal(analytics.trendSeries.length, 1);

  const recos = getStudyRecommendations(analytics.subtopicMastery, 3);
  assert.equal(recos.length, 3);
  assert.ok(recos[0].pct <= recos[1].pct && recos[1].pct <= recos[2].pct);

  const allSubs = listAllSubtopics();
  assert.equal(allSubs.length, 20);
  const catalog = buildFullSubtopicCatalog(allSubs, []);
  assert.equal(catalog.length, 20);
  assert.ok(catalog.every((c) => c.status === 'untested'));
});

test('Prioritas B & C: statistik per paket, target & countdown, streak heatmap, waktu per soal, cakupan bank, & kompatibilitas mundur', async () => {
  const {
    computePackageStats,
    computeExamCountdown,
    computePracticeStreak,
    computeQuestionTimingSummary,
    computeBankCoverage
  } = await import('../js/engine/insights.js');

  const storage = createMockStorage();
  saveSettings(
    { participantName: 'Phillip', targetScore: 420, examDate: '2027-01-15', theme: 'dark' },
    storage
  );
  const loadedSettings = getSettings(storage);
  assert.equal(loadedSettings.targetScore, 420);
  assert.equal(loadedSettings.examDate, '2027-01-15');
  assert.equal(loadedSettings.theme, 'dark');

  const countdown = computeExamCountdown('2027-01-15', new Date(2027, 0, 5, 9, 0, 0));
  assert.equal(countdown.daysLeft, 10);
  assert.equal(countdown.badge, 'H-10');

  const sprintQs = resolveQuestionsByIds(buildSessionQuestions('skd-sprint-30'));
  const timeSpent = {};
  const answers = {};
  sprintQs.forEach((q, idx) => {
    timeSpent[q.id] = 30 + idx * 3;
    answers[q.id] = q.category === 'TKP' ? q.options[0].key : q.answer;
  });

  const timedAttempt = scoreExamSession({
    questions: sprintQs,
    answers,
    timeSpent,
    packageInfo: { id: 'skd-sprint-30', title: 'Sprint 30', isFullSkd: false },
    completedAt: '2026-12-03T10:00:00.000Z'
  });
  assert.ok(timedAttempt.timeSpent);
  assert.equal(typeof timedAttempt.subtests.TWK.avgSecondsPerQuestion, 'number');

  const timingSummary = computeQuestionTimingSummary(timedAttempt, sprintQs);
  assert.ok(timingSummary);
  assert.equal(timingSummary.slowest.length, 5);
  assert.ok(timingSummary.slowest[0].seconds >= timingSummary.slowest[4].seconds);

  // Riwayat lama tanpa field timeSpent harus tetap aman (mengembalikan null tanpa error)
  const legacyAttempt = { ...timedAttempt, id: 'legacy-1', completedAt: '2026-12-04T10:00:00.000Z' };
  delete legacyAttempt.timeSpent;
  assert.equal(computeQuestionTimingSummary(legacyAttempt, sprintQs), null);

  const pkgStats = computePackageStats([timedAttempt, legacyAttempt]);
  assert.equal(pkgStats['skd-sprint-30'].count, 2);

  const streak = computePracticeStreak([timedAttempt, legacyAttempt], {
    weeks: 8,
    now: new Date('2026-12-04T15:00:00.000Z')
  });
  assert.equal(streak.currentStreak, 2);
  assert.equal(streak.longestStreak, 2);
  assert.equal(streak.cells.length, 56);

  const coverage = computeBankCoverage(ALL_QUESTIONS, [timedAttempt]);
  assert.equal(coverage.seenCount, 30);
  assert.equal(coverage.unseenCount, 110);
});

test('Materi & Trik Cepat Olimpiade: validasi 9 modul TIU Numerik, Pecahan Istimewa, Rasio Bertingkat, EJOTY, Distributif & x%', async () => {
  const {
    MATH_TRICK_MODULES,
    getTrickModuleById,
    getTrickModulesForSubtopic,
    getRecommendedTrickForQuestion
  } = await import('../js/data/math-tricks.js');

  assert.equal(MATH_TRICK_MODULES.length, 9, 'Harus terdapat 9 modul trik cepat TIU Numerik');
  const ids = new Set(MATH_TRICK_MODULES.map((m) => m.id));
  assert.equal(ids.size, 9, 'Seluruh ID modul wajib unik');

  const tiuSubtopics = new Set(QUESTIONS_TIU.map((q) => q.subtopic));
  for (const mod of MATH_TRICK_MODULES) {
    assert.ok(mod.title && mod.summary, `Modul ${mod.id} wajib memiliki judul & ringkasan`);
    assert.ok(mod.rules.length >= 3, `Modul ${mod.id} minimal memiliki 3 aturan kunci`);
    assert.ok(mod.workedExamples.length >= 2, `Modul ${mod.id} minimal memiliki 2 contoh bertahap`);
    for (const sub of mod.relatedSubtopics) {
      assert.ok(tiuSubtopics.has(sub), `Subtopik terkait "${sub}" pada ${mod.id} harus ada di bank soal TIU`);
    }
  }

  // Verifikasi materi pecahan per-8 (IMG_0336) & contoh coret silang = 1,8 (IMG_0337)
  const fracMod = getTrickModuleById('pecahan-istimewa');
  const per8Rows = fracMod.cheatTables[0].rows.map((r) => r.decimal);
  for (const expected of ['0,125', '0,375', '0,625', '0,875']) {
    assert.ok(per8Rows.includes(expected), `Tabel pecahan istimewa wajib memuat ${expected}`);
  }
  assert.equal(fracMod.workedExamples[0].finalAnswer, '1,8');

  // Verifikasi materi baru: Rasio Bertingkat (IMG_0339), EJOTY (IMG_0340), Distributif & x% (IMG_0341)
  assert.equal(getTrickModuleById('perbandingan-kerja').workedExamples[0].finalAnswer, '7 : 6');
  assert.equal(getTrickModuleById('deret-huruf-ejoty').workedExamples[0].finalAnswer, '8P');
  assert.equal(getTrickModuleById('deret-huruf-ejoty').workedExamples[1].finalAnswer, 'M, K');
  assert.equal(getTrickModuleById('hitung-cepat-satuan').workedExamples[0].finalAnswer, '900');
  assert.equal(getTrickModuleById('persentase-aritmetika-sosial').workedExamples[0].finalAnswer, '40');

  // Cross-link soal TIU Numerik lama & 15 soal baru ke modul yang tepat
  const byId = (id) => QUESTIONS_TIU.find((q) => q.id === id);
  assert.equal(getRecommendedTrickForQuestion(byId('tiu-17'))?.id, 'pecahan-istimewa');
  assert.equal(getRecommendedTrickForQuestion(byId('tiu-18'))?.id, 'identitas-aljabar');
  assert.equal(getRecommendedTrickForQuestion(byId('tiu-41'))?.id, 'perbandingan-kerja');
  assert.equal(getRecommendedTrickForQuestion(byId('tiu-46'))?.id, 'deret-huruf-ejoty');
  assert.equal(getRecommendedTrickForQuestion(byId('tiu-51'))?.id, 'hitung-cepat-satuan');
  assert.equal(getRecommendedTrickForQuestion(byId('tiu-52'))?.id, 'persentase-aritmetika-sosial');
  assert.ok(getTrickModulesForSubtopic('Numerik - Berhitung').length >= 3);
  assert.equal(getTrickModulesForSubtopic('Numerik - Deret Huruf & Campuran').length, 1);
});

test('Mini-Drill Hitung Cepat & Penyimpanan Progress Belajar (termasuk Export/Import)', async () => {
  const { DRILL_MODES, generateDrillQuestion, generateDrillSet } = await import(
    '../js/engine/math-drill.js'
  );
  const { getLearnProgress, toggleModuleCompleted, recordDrillBest } = await import(
    '../js/engine/storage.js'
  );

  // Deterministic PRNG agar hasil uji 100% reprodusibel
  let seed = 1337;
  const rng = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

  for (const modeObj of DRILL_MODES) {
    for (let i = 0; i < 50; i += 1) {
      const q = generateDrillQuestion(modeObj.id, rng);
      assert.ok(q.promptHtml && !q.promptHtml.includes('NaN') && !q.promptHtml.includes('undefined'));
      assert.equal(q.options.length, 4, `Mode ${modeObj.id} wajib memiliki 4 opsi`);
      const correctCount = q.options.filter((o) => o.correct).length;
      assert.equal(correctCount, 1, `Mode ${modeObj.id} wajib memiliki tepat 1 jawaban benar`);
      const uniqueLabels = new Set(q.options.map((o) => o.label));
      assert.equal(uniqueLabels.size, 4, `Opsi pada mode ${modeObj.id} wajib unik tanpa duplikat`);
      assert.ok(q.trickHint && q.trickHint.length > 10);
    }
    const set = generateDrillSet(modeObj.id, 10, rng);
    assert.equal(set.length, 10);
  }

  const storage = createMockStorage();
  assert.deepEqual(getLearnProgress(storage).completedModuleIds, []);

  toggleModuleCompleted('pecahan-istimewa', storage);
  toggleModuleCompleted('identitas-aljabar', storage);
  assert.equal(getLearnProgress(storage).completedModuleIds.length, 2);

  // Toggle ulang membatalkan status selesai
  toggleModuleCompleted('identitas-aljabar', storage);
  assert.deepEqual(getLearnProgress(storage).completedModuleIds, ['pecahan-istimewa']);

  // Catat rekor drill: skor lebih tinggi atau waktu lebih cepat
  const r1 = recordDrillBest('fractions', { score: 8, total: 10, avgSec: 4.5 }, storage);
  assert.equal(r1.isNewRecord, true);
  const r2 = recordDrillBest('fractions', { score: 8, total: 10, avgSec: 5.0 }, storage);
  assert.equal(r2.isNewRecord, false);
  const r3 = recordDrillBest('fractions', { score: 8, total: 10, avgSec: 3.2 }, storage);
  assert.equal(r3.isNewRecord, true);
  assert.equal(getLearnProgress(storage).drillBest.fractions.avgSec, 3.2);

  // Roundtrip Export/Import membawa learnProgress
  const exported = serializeExportPayload(storage);
  const target = createMockStorage();
  importProgressPayload(exported, { merge: true }, target);
  assert.deepEqual(getLearnProgress(target).completedModuleIds, ['pecahan-istimewa']);
  assert.equal(getLearnProgress(target).drillBest.fractions.avgSec, 3.2);
});
