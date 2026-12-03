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

test('Bank Soal: jumlah soal memenuhi 35 TWK, 40 TIU, dan 50 TKP (total 125 soal unik)', () => {
  assert.equal(QUESTIONS_TWK.length, 35, 'TWK harus 35 soal');
  assert.equal(QUESTIONS_TIU.length, 40, 'TIU harus 40 soal');
  assert.equal(QUESTIONS_TKP.length, 50, 'TKP harus 50 soal');
  assert.equal(ALL_QUESTIONS.length, 125, 'Total bank soal harus 125 soal');

  const ids = new Set(ALL_QUESTIONS.map((q) => q.id));
  assert.equal(ids.size, 125, 'Seluruh ID soal wajib unik tanpa duplikasi');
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
