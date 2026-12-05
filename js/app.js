import { FORMATION_PROFILES, PUBLIC_SITE_URL } from './config.js';
import {
  ALL_QUESTIONS,
  EXAM_PACKAGES,
  getPackageById,
  buildSessionQuestions,
  resolveQuestionsByIds,
  listAllSubtopics,
  getQuestionIdsBySubtopic,
  buildCustomPackage,
  isCustomPackageId
} from './data/packages.js';
import {
  scoreExamSession,
  computeProgressAnalytics,
  formatShareableScoreText
} from './engine/scoring.js';
import {
  computeThresholdMargins,
  getStudyRecommendations,
  computePackageStats,
  computeExamCountdown,
  computeBankCoverage
} from './engine/insights.js';
import {
  getSettings,
  saveSettings,
  getActiveSession,
  clearActiveSession,
  getAttempts,
  getAttemptById,
  saveAttempt,
  deleteAttempt,
  clearAllAttempts,
  getLearnProgress,
  toggleModuleCompleted,
  recordDrillBest,
  serializeExportPayload,
  importProgressPayload
} from './engine/storage.js';
import { createSessionTiming, getLiveSessionTiming } from './engine/timer.js';
import { ExamController } from './ui/exam-view.js';
import { renderReviewView } from './ui/review-view.js';
import { renderProgressView } from './ui/progress-view.js';
import { renderLearnView } from './ui/learn-view.js';

const ALL_SUBTOPICS = listAllSubtopics();

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatShortDate(iso) {
  try {
    return new Date(iso).toLocaleDateString('id-ID', { day: '2-digit', month: 'short' });
  } catch {
    return '';
  }
}

const views = {
  home: document.getElementById('view-home'),
  learn: document.getElementById('view-learn'),
  exam: document.getElementById('view-exam'),
  review: document.getElementById('view-review'),
  progress: document.getElementById('view-progress')
};

const navButtons = {
  home: document.getElementById('nav-btn-home'),
  learn: document.getElementById('nav-btn-learn'),
  progress: document.getElementById('nav-btn-progress')
};

let activeLearnHandle = null;

const modalBackdrop = document.getElementById('app-modal-backdrop');
const toastRegion = document.getElementById('app-toast-region');

/* ==========================================================================
   C5: Pengelolaan Tema Terang / Gelap (+ prefers-color-scheme)
   ========================================================================== */

const darkMedia =
  typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-color-scheme: dark)')
    : null;

function resolveEffectiveTheme(pref) {
  if (pref === 'dark') return 'dark';
  if (pref === 'light') return 'light';
  return darkMedia?.matches ? 'dark' : 'light';
}

function applyTheme(pref = getSettings().theme) {
  const effective = resolveEffectiveTheme(pref);
  if (effective === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
  } else {
    document.documentElement.removeAttribute('data-theme');
  }

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', effective === 'dark' ? '#0f172a' : '#0e7167');
  }

  const iconEl = document.getElementById('nav-theme-icon');
  const btnEl = document.getElementById('nav-btn-theme');
  if (iconEl) {
    iconEl.textContent = effective === 'dark' ? '☀' : '☾';
  }
  if (btnEl) {
    const nextLabel = effective === 'dark' ? 'Beralih ke tema terang' : 'Beralih ke tema gelap';
    btnEl.setAttribute('aria-label', nextLabel);
    btnEl.setAttribute('title', nextLabel);
  }
}

darkMedia?.addEventListener?.('change', () => {
  if (getSettings().theme === 'auto') {
    applyTheme('auto');
  }
});

let lastModalTriggerEl = null;

function openModal(dialogHtml, { initialFocusSelector } = {}) {
  if (!modalBackdrop) return;
  lastModalTriggerEl =
    document.activeElement instanceof HTMLElement ? document.activeElement : null;
  modalBackdrop.innerHTML = dialogHtml;
  modalBackdrop.hidden = false;

  const focusTarget =
    (initialFocusSelector && modalBackdrop.querySelector(initialFocusSelector)) ||
    modalBackdrop.querySelector('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
  if (focusTarget instanceof HTMLElement) {
    focusTarget.focus();
  }
}

function closeModal() {
  if (!modalBackdrop || modalBackdrop.hidden) return;
  modalBackdrop.hidden = true;
  modalBackdrop.innerHTML = '';
  if (lastModalTriggerEl && lastModalTriggerEl.isConnected) {
    lastModalTriggerEl.focus();
  }
  lastModalTriggerEl = null;
}

modalBackdrop?.addEventListener('click', (event) => {
  if (event.target === modalBackdrop) {
    closeModal();
  }
});

window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && modalBackdrop && !modalBackdrop.hidden) {
    event.preventDefault();
    closeModal();
  }
});

function showToast(message) {
  if (!toastRegion) return;
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = message;
  toastRegion.appendChild(el);
  setTimeout(() => {
    el.remove();
  }, 3600);
}

function getShareSiteUrl() {
  if (
    typeof window !== 'undefined' &&
    window.location.protocol.startsWith('http') &&
    window.location.hostname !== 'localhost' &&
    window.location.hostname !== '127.0.0.1'
  ) {
    return window.location.origin + window.location.pathname;
  }
  return PUBLIC_SITE_URL;
}

async function shareOrCopyText({ title, text, copiedNotice }) {
  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({ title, text });
      return;
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }
  }

  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      showToast(copiedNotice);
      return;
    }
  } catch {
    // Fallback textarea copy below
  }

  const temp = document.createElement('textarea');
  temp.value = text;
  temp.setAttribute('readonly', '');
  temp.style.position = 'fixed';
  temp.style.opacity = '0';
  document.body.appendChild(temp);
  temp.select();
  document.execCommand('copy');
  temp.remove();
  showToast(copiedNotice);
}

function syncUrlHash(targetHash, { replace = false } = {}) {
  if (typeof window === 'undefined' || !window.history) return;
  const normalized = targetHash || '#beranda';
  if (window.location.hash === normalized) return;
  if (replace) {
    window.history.replaceState(null, '', normalized);
  } else {
    window.history.pushState(null, '', normalized);
  }
}

function switchView(targetKey) {
  if (targetKey !== 'learn' && activeLearnHandle) {
    activeLearnHandle.cleanup();
    activeLearnHandle = null;
  }

  for (const [key, section] of Object.entries(views)) {
    section.hidden = key !== targetKey;
  }

  for (const [key, btn] of Object.entries(navButtons)) {
    if (!btn) continue;
    if (key === targetKey) {
      btn.setAttribute('aria-current', 'page');
    } else {
      btn.removeAttribute('aria-current');
    }
  }

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

const examController = new ExamController({
  container: views.exam,
  modalBackdrop,
  openModal,
  closeModal,
  notify: showToast,
  onExitWithoutSubmit: () => {
    syncUrlHash('#beranda');
    renderHomeView();
    switchView('home');
  },
  onFinishExam: (finishedSession, resolvedQuestions, elapsedSeconds) => {
    const attempt = scoreExamSession({
      questions: resolvedQuestions,
      answers: finishedSession.answers,
      flagged: finishedSession.flagged,
      formationId: finishedSession.formationId,
      participantName: finishedSession.participantName || getSettings().participantName || '',
      packageInfo: {
        id: finishedSession.packageId,
        title: finishedSession.packageTitle,
        mode: finishedSession.mode,
        isFullSkd: finishedSession.isFullSkd
      },
      elapsedSeconds,
      timeSpent: finishedSession.timeSpent || null
    });

    saveAttempt(attempt);
    updateProgressBadgeCount();
    openAttemptReview(attempt.id, { replaceHistory: true });
    showToast(`Nilai ujian tersimpan: ${attempt.totalScore}/${attempt.maxTotalScore} poin.`);
  }
});

function updateProgressBadgeCount() {
  const countEl = document.getElementById('nav-attempts-count');
  if (!countEl) return;
  const count = getAttempts().length;
  countEl.textContent = count > 0 ? String(count) : '';
  countEl.hidden = count === 0;
}

function startNewSession(packageId, mode = 'cat', customPkg = null) {
  const pkg = customPkg || getPackageById(packageId);
  const settings = getSettings();
  const formation = FORMATION_PROFILES[settings.formationId] || FORMATION_PROFILES.umum;
  const questionIds = customPkg ? [...customPkg.questionIds] : buildSessionQuestions(pkg.id);
  const resolved = resolveQuestionsByIds(questionIds);
  if (resolved.length === 0) {
    showToast('Tidak ada soal yang tersedia untuk paket ini.');
    return;
  }

  const now = Date.now();
  const timing = createSessionTiming(pkg.durationMinutes, mode, now);
  const sessionData = {
    packageId: pkg.id,
    packageTitle: pkg.title,
    isFullSkd: Boolean(pkg.isFullSkd),
    mode,
    participantName: settings.participantName || '',
    formationId: formation.id,
    formationLabel: formation.label,
    questionIds,
    answers: {},
    flagged: [],
    revealedIds: [],
    timeSpent: {},
    currentIndex: 0,
    startedAtMs: now,
    ...timing
  };

  syncUrlHash('#ujian');
  switchView('exam');
  examController.start(sessionData, resolved);
}

function confirmOverwriteActiveSession(onConfirm) {
  const existing = getActiveSession();
  if (!existing) {
    onConfirm();
    return;
  }

  const answeredCount = Object.keys(existing.answers || {}).length;
  const totalCount = existing.questionIds?.length || 0;

  openModal(
    `
      <div class="modal-dialog" role="dialog" aria-modal="true" aria-labelledby="overwrite-session-title">
        <h2 class="modal-dialog__title" id="overwrite-session-title">Ganti Sesi yang Sedang Tersimpan?</h2>
        <p class="modal-dialog__body">
          Anda masih memiliki sesi <strong>${escapeHtml(existing.packageTitle)}</strong> yang belum dikumpulkan (<strong>${answeredCount}/${totalCount} soal</strong> telah dijawab). Memulai paket baru akan menggantikan sesi tersebut.
        </p>
        <div class="modal-dialog__actions">
          <button type="button" class="btn btn--secondary" id="cancel-overwrite-btn">Batal</button>
          <button type="button" class="btn btn--primary" id="confirm-overwrite-btn">Ya, Mulai Paket Baru</button>
        </div>
      </div>
    `,
    { initialFocusSelector: '#cancel-overwrite-btn' }
  );

  modalBackdrop.querySelector('#cancel-overwrite-btn')?.addEventListener('click', () => {
    closeModal();
  });

  modalBackdrop.querySelector('#confirm-overwrite-btn')?.addEventListener('click', () => {
    closeModal();
    clearActiveSession();
    onConfirm();
  });
}

function requestStartPackage(packageId, mode = 'cat') {
  confirmOverwriteActiveSession(() => startNewSession(packageId, mode));
}

function requestStartCustomPackage(customPkg, mode = 'study') {
  confirmOverwriteActiveSession(() => startNewSession(customPkg.id, mode, customPkg));
}

function startSubtopicPractice(category, subtopic) {
  const ids = getQuestionIdsBySubtopic(category, subtopic);
  if (ids.length === 0) {
    showToast('Soal untuk sub-materi ini tidak ditemukan.');
    return;
  }
  const customPkg = buildCustomPackage({
    kind: 'subtopic',
    questionIds: ids,
    title: `Latihan Fokus ${category} — ${subtopic}`
  });
  requestStartCustomPackage(customPkg, 'study');
}

function startRetryImperfect(attempt, imperfectIds) {
  if (!imperfectIds || imperfectIds.length === 0) {
    showToast('Seluruh soal pada sesi ini sudah dijawab optimal.');
    return;
  }
  const customPkg = buildCustomPackage({
    kind: 'retry',
    questionIds: imperfectIds,
    title: `Latih Ulang Soal (${imperfectIds.length} Soal) — ${attempt.packageTitle}`
  });
  requestStartCustomPackage(customPkg, 'study');
}

function startUnseenPractice(unseenIds) {
  if (!unseenIds || unseenIds.length === 0) {
    showToast(`Seluruh ${ALL_QUESTIONS.length} soal di bank soal telah pernah Anda kerjakan!`);
    return;
  }
  const batch = unseenIds.slice(0, 30);
  const customPkg = buildCustomPackage({
    kind: 'unseen',
    questionIds: batch,
    title: `Latihan Soal Baru (${batch.length} Soal Belum Dijawab)`
  });
  requestStartCustomPackage(customPkg, 'study');
}

function resumeSavedSession({ updateHistory = true } = {}) {
  const saved = getActiveSession();
  if (!saved) return;
  const resolved = resolveQuestionsByIds(saved.questionIds);
  if (resolved.length === 0) {
    clearActiveSession();
    renderHomeView();
    switchView('home');
    return;
  }
  if (updateHistory) {
    syncUrlHash('#ujian');
  }
  switchView('exam');
  examController.start(saved, resolved);
}

function openAttemptReview(attemptId, { updateHistory = true, replaceHistory = false } = {}) {
  const attempt = getAttemptById(attemptId);
  if (!attempt) {
    showToast('Data riwayat ujian tidak ditemukan.');
    syncUrlHash('#beranda', { replace: true });
    renderHomeView();
    switchView('home');
    return;
  }

  renderReviewView(views.review, attempt, {
    onBackToHome: () => {
      syncUrlHash('#beranda');
      renderHomeView();
      switchView('home');
    },
    onGoToProgress: () => {
      openProgressPage();
    },
    onRetakePackage: (pkgId, mode, sourceAttempt) => {
      if (isCustomPackageId(pkgId) && sourceAttempt?.questionIds?.length) {
        const rebuilt = buildCustomPackage({
          kind: pkgId.replace(/^custom-/, '') || 'practice',
          questionIds: sourceAttempt.questionIds,
          title: sourceAttempt.packageTitle
        });
        requestStartCustomPackage(rebuilt, mode || 'study');
        return;
      }
      requestStartPackage(pkgId, mode);
    },
    onRetryImperfect: (sourceAttempt, imperfectIds) => {
      startRetryImperfect(sourceAttempt, imperfectIds);
    },
    onPracticeSubtopic: (category, subtopic) => {
      startSubtopicPractice(category, subtopic);
    },
    onOpenLearnModule: (moduleId) => {
      openLearnPage({ moduleId });
    },
    onShareAttempt: (targetAttempt) => {
      const text = formatShareableScoreText(targetAttempt, getShareSiteUrl());
      shareOrCopyText({
        title: 'Hasil Simulasi GARUDA CAT — SKD CPNS',
        text,
        copiedNotice: 'Ringkasan skor & link website disalin! Siap ditempel ke WhatsApp teman.'
      });
    }
  });

  if (updateHistory || replaceHistory) {
    syncUrlHash(`#pembahasan/${encodeURIComponent(attempt.id)}`, { replace: replaceHistory });
  }
  switchView('review');
}

function openLearnPage({ moduleId = null, tab = 'modules', updateHistory = true } = {}) {
  if (activeLearnHandle) {
    activeLearnHandle.cleanup();
    activeLearnHandle = null;
  }

  activeLearnHandle = renderLearnView(views.learn, {
    initialModuleId: moduleId,
    initialTab: tab,
    learnProgress: getLearnProgress(),
    onSelectModuleUrl: (nextModuleId) => {
      syncUrlHash(`#materi/${encodeURIComponent(nextModuleId)}`, { replace: true });
    },
    onToggleComplete: (modId) => toggleModuleCompleted(modId),
    onRecordDrillBest: (mode, stats) => recordDrillBest(mode, stats),
    onPracticeSubtopic: (category, subtopic) => startSubtopicPractice(category, subtopic),
    notify: showToast
  });

  if (updateHistory) {
    const targetHash = moduleId ? `#materi/${encodeURIComponent(moduleId)}` : '#materi';
    syncUrlHash(targetHash);
  }
  switchView('learn');
}

function openProgressPage({ updateHistory = true } = {}) {
  const settings = getSettings();
  const attempts = getAttempts();

  renderProgressView(views.progress, attempts, settings.formationId, {
    settings,
    allQuestions: ALL_QUESTIONS,
    allSubtopics: ALL_SUBTOPICS,
    onOpenAttemptReview: (attemptId) => openAttemptReview(attemptId),
    onPracticeSubtopic: (category, subtopic) => startSubtopicPractice(category, subtopic),
    onPracticeUnseen: (unseenIds) => startUnseenPractice(unseenIds),
    onOpenLearnModule: (moduleId) => openLearnPage({ moduleId }),
    onDeleteAttempt: (attemptId) => {
      deleteAttempt(attemptId);
      updateProgressBadgeCount();
      openProgressPage({ updateHistory: false });
      showToast('Satu riwayat percobaan telah dihapus.');
    },
    onExportJson: () => {
      const jsonText = serializeExportPayload();
      const blob = new Blob([jsonText], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      const stamp = new Date().toISOString().slice(0, 10);
      link.href = url;
      link.download = `progress-cpns-cat-${stamp}.json`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      showToast('Berkas cadangan progress (.json) berhasil diunduh.');
    },
    onImportJsonFile: async (file) => {
      try {
        const text = await file.text();
        const importedCount = importProgressPayload(text, { merge: true });
        applyTheme(getSettings().theme);
        updateProgressBadgeCount();
        openProgressPage({ updateHistory: false });
        showToast(`Berhasil mengimpor ${importedCount} riwayat ujian.`);
      } catch (err) {
        showToast(err.message || 'Gagal membaca berkas JSON.');
      }
    },
    onResetAllAttempts: () => {
      openModal(
        `
          <div class="modal-dialog" role="dialog" aria-modal="true" aria-labelledby="reset-modal-title">
            <h2 class="modal-dialog__title" id="reset-modal-title">Hapus Seluruh Riwayat Nilai?</h2>
            <p class="modal-dialog__body">
              Tindakan ini akan menghapus semua riwayat percobaan dan grafik progress di browser ini. Anda dapat mengunduh cadangan <strong>Export Data (.json)</strong> terlebih dahulu bila diperlukan.
            </p>
            <div class="modal-dialog__actions">
              <button type="button" class="btn btn--secondary" id="cancel-reset-btn">Batal</button>
              <button type="button" class="btn btn--danger" id="confirm-reset-btn">Ya, Hapus Semua</button>
            </div>
          </div>
        `,
        { initialFocusSelector: '#cancel-reset-btn' }
      );

      modalBackdrop.querySelector('#cancel-reset-btn')?.addEventListener('click', () => {
        closeModal();
      });
      modalBackdrop.querySelector('#confirm-reset-btn')?.addEventListener('click', () => {
        closeModal();
        clearAllAttempts();
        updateProgressBadgeCount();
        openProgressPage({ updateHistory: false });
        showToast('Seluruh riwayat nilai berhasil direset.');
      });
    },
    onStartFirstExam: () => {
      syncUrlHash('#beranda');
      renderHomeView();
      switchView('home');
    }
  });

  if (updateHistory) {
    syncUrlHash('#progress');
  }
  switchView('progress');
}

function renderHomeView() {
  const settings = getSettings();
  const activeFormation = FORMATION_PROFILES[settings.formationId] || FORMATION_PROFILES.umum;
  const attempts = getAttempts();
  const analytics = computeProgressAnalytics(attempts);
  const packageStats = computePackageStats(attempts);
  const recommendations = getStudyRecommendations(analytics.subtopicMastery, 3);
  const coverage = computeBankCoverage(ALL_QUESTIONS, attempts);
  const countdown = computeExamCountdown(settings.examDate);
  const activeSession = getActiveSession();

  const formationOptionsHtml = Object.values(FORMATION_PROFILES)
    .map(
      (prof) =>
        `<option value="${escapeHtml(prof.id)}" ${prof.id === activeFormation.id ? 'selected' : ''}>${escapeHtml(prof.label)}</option>`
    )
    .join('');

  let resumeBannerHtml = '';
  if (activeSession) {
    const answeredCount = Object.keys(activeSession.answers || {}).length;
    const liveTiming = getLiveSessionTiming(activeSession, Date.now());
    const remInfo =
      activeSession.mode === 'study' || liveTiming.remainingSeconds === null
        ? 'Mode Belajar tanpa batas waktu'
        : `sisa waktu ${Math.ceil(liveTiming.remainingSeconds / 60)} menit`;

    resumeBannerHtml = `
      <div class="resume-banner" role="region" aria-label="Sesi ujian belum selesai">
        <div>
          <div class="resume-banner__title">Sesi Latihan Belum Selesai: ${escapeHtml(activeSession.packageTitle)}</div>
          <div class="resume-banner__desc">
            Progress tersimpan otomatis (${answeredCount} dari ${activeSession.questionIds.length} soal terjawab • ${remInfo}). Lanjutkan pengerjaan sekarang?
          </div>
        </div>
        <div class="resume-banner__actions">
          <button type="button" class="btn btn--secondary btn--sm" id="btn-discard-session">Hapus Sesi</button>
          <button type="button" class="btn btn--primary btn--sm" id="btn-resume-session">Lanjutkan Ujian &rarr;</button>
        </div>
      </div>
    `;
  }

  // B5: Kartu paket dilengkapi riwayat skor terbaik & tautan cepat pembahasan terakhir
  const packagesHtml = EXAM_PACKAGES.map((pkg) => {
    const totalCount = pkg.counts.TWK + pkg.counts.TIU + pkg.counts.TKP;
    const compositionParts = [];
    if (pkg.counts.TWK > 0) compositionParts.push(`${pkg.counts.TWK} TWK`);
    if (pkg.counts.TIU > 0) compositionParts.push(`${pkg.counts.TIU} TIU`);
    if (pkg.counts.TKP > 0) compositionParts.push(`${pkg.counts.TKP} TKP`);

    const stat = packageStats[pkg.id];
    const historyStripHtml = stat
      ? `
        <div class="package-card__history">
          <span class="mono-num">
            Terbaik: <strong>${stat.bestScore}/${stat.maxScore}</strong> • ${stat.count}&times; (${escapeHtml(formatShortDate(stat.lastCompletedAt))})
          </span>
          <button type="button" class="link-btn" data-open-attempt="${escapeHtml(stat.lastAttemptId)}">
            Pembahasan &rarr;
          </button>
        </div>
      `
      : '';

    return `
      <article class="package-card ${stat ? 'package-card--attempted' : ''}">
        <div class="package-card__top">
          <div class="package-card__badges">
            <span class="tag tag--${escapeHtml(pkg.badgeVariant)}">${escapeHtml(pkg.badge)}</span>
            <span class="tag tag--neutral">${pkg.durationMinutes} Menit</span>
            ${stat ? `<span class="tag ${stat.bestPassed ? 'tag--pass' : 'tag--warn'}">${stat.bestPassed ? 'Pernah Lulus' : 'Perlu Ditingkatkan'}</span>` : ''}
          </div>
          <h3 class="package-card__title">${escapeHtml(pkg.title)}</h3>
          <p class="package-card__desc">${escapeHtml(pkg.description)}</p>
          <div class="package-card__specs">
            <span>${totalCount} Soal (${compositionParts.join(' • ')})</span>
            <span>Maks ${totalCount * 5} Poin</span>
          </div>
          ${historyStripHtml}
        </div>

        <div class="package-card__actions">
          <button type="button" class="btn btn--primary" data-start-pkg="${escapeHtml(pkg.id)}" data-start-mode="cat" id="start-cat-${escapeHtml(pkg.id)}">
            ${stat ? 'Ulangi Simulasi CAT' : 'Mulai Simulasi CAT'}
          </button>
          ${
            pkg.allowStudyMode
              ? `<button type="button" class="btn btn--secondary" data-start-pkg="${escapeHtml(pkg.id)}" data-start-mode="study" id="start-study-${escapeHtml(pkg.id)}">Mode Belajar</button>`
              : ''
          }
        </div>
      </article>
    `;
  }).join('');

  // B6: Kartu metrik ke-1 dipersonalisasi bila pengguna sudah punya riwayat simulasi
  const latestScored = analytics.latestScoredAttempt;
  const twkBankCount = ALL_QUESTIONS.filter((q) => q.category === 'TWK').length;
  const tiuBankCount = ALL_QUESTIONS.filter((q) => q.category === 'TIU').length;
  const tkpBankCount = ALL_QUESTIONS.filter((q) => q.category === 'TKP').length;
  let firstCardHtml = `
    <div class="metric-card">
      <span class="metric-card__label">Bank Soal Tersedia</span>
      <span class="metric-card__value">${ALL_QUESTIONS.length} Soal</span>
      <span class="metric-card__hint">${twkBankCount} TWK • ${tiuBankCount} TIU • ${tkpBankCount} TKP + Pembahasan</span>
    </div>
  `;
  if (latestScored) {
    const margins = computeThresholdMargins(latestScored);
    const thinWarning =
      latestScored.passedOverall && margins.weakest?.status === 'thin'
        ? `Lulus tipis (${margins.weakest.code} +${margins.weakest.margin})`
        : latestScored.passedOverall
        ? 'Memenuhi passing grade'
        : 'Belum memenuhi ambang';
    firstCardHtml = `
      <div class="metric-card">
        <span class="metric-card__label">Simulasi Terakhir</span>
        <span class="metric-card__value">${latestScored.totalScore} / ${latestScored.maxTotalScore}</span>
        <span class="metric-card__hint">
          ${escapeHtml(thinWarning)} •
          <button type="button" class="link-btn" data-open-attempt="${escapeHtml(latestScored.id)}">Buka pembahasan</button>
        </span>
      </div>
    `;
  }

  const bestScoreText =
    analytics.bestFullScore !== null
      ? `${analytics.bestFullScore} / 550`
      : analytics.scoredAttemptsCount > 0
      ? `${analytics.bestPercentage}%`
      : 'Belum Ada';

  let bestHintText = 'Otomatis tercatat setiap selesai tes';
  if (settings.targetScore && analytics.bestFullScore !== null) {
    const gap = settings.targetScore - analytics.bestFullScore;
    bestHintText =
      gap <= 0
        ? `Target ${settings.targetScore} poin tercapai! (Rata-rata ${analytics.avgFullScore})`
        : `Kurang ${gap} poin menuju target ${settings.targetScore}`;
  } else if (analytics.fullAttemptsCount > 0) {
    bestHintText = `Rata-rata SKD: ${analytics.avgFullScore}`;
  }

  // C1: Bar Target Skor & Tanggal Ujian
  let goalStatusHtml = '';
  if (countdown) {
    goalStatusHtml += `<span class="tag ${countdown.isPast ? 'tag--neutral' : 'tag--primary'} mono-num" id="goal-countdown-badge">${escapeHtml(countdown.badge)} • ${escapeHtml(countdown.label)}</span>`;
  }
  if (settings.targetScore) {
    goalStatusHtml += `<span class="tag tag--neutral mono-num" id="goal-target-badge">Target SKD: ${settings.targetScore}/550</span>`;
  }

  // A1 + C4: Panel Langkah Belajar Berikutnya (hanya muncul bila pengguna sudah pernah latihan)
  const nextStepHtml =
    attempts.length > 0
      ? `
      <section class="panel-card home-insights-bar" aria-labelledby="home-next-step-heading">
        <div class="home-insights-bar__head">
          <div>
            <h2 class="panel-card__title" id="home-next-step-heading">Rekomendasi Langkah Berikutnya</h2>
            <p class="panel-subdesc" style="margin-bottom:0;">
              Disusun otomatis dari riwayat latihan Anda • Cakupan bank soal saat ini: <strong class="mono-num">${coverage.seenCount}/${coverage.total}</strong> soal (${coverage.pct}%).
            </p>
          </div>
          <div style="display:flex; gap: 0.45rem; flex-wrap: wrap;">
            ${
              coverage.unseenCount > 0
                ? `<button type="button" class="btn btn--secondary btn--sm" id="home-btn-unseen">Latih ${coverage.unseenCount} Soal Baru</button>`
                : ''
            }
            <button type="button" class="btn btn--ghost btn--sm" id="home-btn-open-progress">Detail Analitik &rarr;</button>
          </div>
        </div>
        ${
          recommendations.length > 0
            ? `
          <div class="home-reco-grid">
            ${recommendations
              .map(
                (rec) => `
                <div class="home-reco-chip">
                  <div>
                    <div style="display:flex; align-items:center; gap: 0.35rem;">
                      <span class="tag tag--neutral">${escapeHtml(rec.category)}</span>
                      <span class="tag ${rec.level === 'weak' ? 'tag--fail' : 'tag--warn'} mono-num">${rec.pct}%</span>
                    </div>
                    <div class="home-reco-chip__title">${escapeHtml(rec.subtopic)}</div>
                  </div>
                  <button
                    type="button"
                    class="btn btn--primary btn--sm"
                    data-practice-cat="${escapeHtml(rec.category)}"
                    data-practice-sub="${escapeHtml(rec.subtopic)}"
                  >
                    Latih &rarr;
                  </button>
                </div>
              `
              )
              .join('')}
          </div>
        `
            : `<p style="font-size: var(--text-sm); color: var(--status-pass); font-weight: 600; margin-top: var(--space-2);">Seluruh sub-materi yang pernah Anda kerjakan berada pada penguasaan &ge; 80%. Lanjutkan Simulasi Penuh Acak untuk menjaga kecepatan!</p>`
        }
      </section>
    `
      : '';

  views.home.innerHTML = `
    <div class="page-intro">
      <div class="page-intro__content">
        <h1 class="page-intro__title">Simulasi CAT SKD CPNS &amp; Evaluasi Progress</h1>
        <p class="page-intro__desc">
          Latih ketepatan menjawab soal TWK, TIU, dan TKP sesuai sistem penilaian resmi BKN, tinjau pembahasan mendalam tiap nomor, dan pantau kurva kenaikan skor Anda dari waktu ke waktu.
        </p>
      </div>

      <div class="page-intro__controls">
        <div class="text-field">
          <label class="text-field__label" for="participant-name-input">Nama Peserta:</label>
          <input
            type="text"
            id="participant-name-input"
            class="text-field__input"
            maxlength="50"
            placeholder="Isi nama Anda..."
            value="${escapeHtml(settings.participantName || '')}"
          />
        </div>
        <div class="select-field">
          <label class="select-field__label" for="formation-select">Target Formasi:</label>
          <select id="formation-select" class="select-field__control">
            ${formationOptionsHtml}
          </select>
        </div>
      </div>
    </div>

    <div class="goal-bar" aria-label="Target Skor dan Tanggal Ujian">
      <div class="goal-bar__inputs">
        <div class="text-field text-field--compact">
          <label class="text-field__label" for="target-score-input">Target Skor SKD:</label>
          <input
            type="number"
            id="target-score-input"
            class="text-field__input mono-num"
            min="1"
            max="550"
            placeholder="mis. 400"
            value="${settings.targetScore ?? ''}"
          />
        </div>
        <div class="text-field text-field--compact">
          <label class="text-field__label" for="exam-date-input">Tanggal Tes:</label>
          <input
            type="date"
            id="exam-date-input"
            class="text-field__input mono-num"
            value="${escapeHtml(settings.examDate || '')}"
          />
        </div>
      </div>
      <div class="goal-bar__badges" id="goal-bar-badges">
        ${goalStatusHtml || `<span style="font-size: var(--text-xs); color: var(--ink-muted);">Opsional: isi target skor &amp; jadwal tes untuk memantau garis target di grafik.</span>`}
      </div>
    </div>

    ${resumeBannerHtml}

    <div class="metrics-strip">
      ${firstCardHtml}
      <div class="metric-card">
        <span class="metric-card__label">Riwayat Percobaan</span>
        <span class="metric-card__value">${analytics.totalAttempts} Kali</span>
        <span class="metric-card__hint">${analytics.passCount} simulasi lulus ambang${countdown && !countdown.isPast ? ` • ${escapeHtml(countdown.badge)} ujian` : ''}</span>
      </div>
      <div class="metric-card">
        <span class="metric-card__label">Capaian Terbaik</span>
        <span class="metric-card__value">${bestScoreText}</span>
        <span class="metric-card__hint">${escapeHtml(bestHintText)}</span>
      </div>
      <div class="metric-card">
        <span class="metric-card__label">Ambang Aktif (${escapeHtml(activeFormation.label)})</span>
        <span class="metric-card__value">${
          activeFormation.minTotal
            ? `≥ ${activeFormation.minTotal}`
            : `${activeFormation.thresholds.TWK}/${activeFormation.thresholds.TIU}/${activeFormation.thresholds.TKP}`
        }</span>
        <span class="metric-card__hint">${
          activeFormation.minTotal
            ? `Kumulatif ≥ ${activeFormation.minTotal} & TIU ≥ ${activeFormation.thresholds.TIU}`
            : 'TWK ≥ 65 • TIU ≥ 80 • TKP ≥ 166'
        }</span>
      </div>
    </div>

    ${nextStepHtml}

    <div class="section-header">
      <h2 class="section-header__title">Pilih Paket Simulasi &amp; Latihan Soal</h2>
      <span class="section-header__meta">Simulasi CAT menggunakan timer hitung mundur • Mode Belajar menampilkan pembahasan langsung</span>
    </div>

    <div class="packages-grid">
      ${packagesHtml}
    </div>

    <section class="rules-panel" aria-labelledby="skd-rules-heading">
      <h2 class="section-header__title" id="skd-rules-heading">Acuan Resmi Penilaian SKD CAT BKN (KepmenPANRB No. 674/2026)</h2>
      <p style="font-size: var(--text-sm); color: var(--ink-secondary); margin-top: 0.35rem;">
        ${escapeHtml(activeFormation.description)} Tidak terdapat pengurangan nilai (sistem minus) untuk jawaban salah.
      </p>
      <div class="table-scroll">
        <table class="rules-table">
          <thead>
            <tr>
              <th>Subtes SKD</th>
              <th>Jumlah Soal</th>
              <th>Bobot Penilaian</th>
              <th>Skor Maksimal</th>
              <th>Passing Grade Umum</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>TWK</strong> — Tes Wawasan Kebangsaan</td>
              <td class="mono-num">30 Soal</td>
              <td>Benar +5 • Salah / Kosong 0</td>
              <td class="mono-num">150</td>
              <td class="mono-num"><strong>65</strong> (min. 13 benar)</td>
            </tr>
            <tr>
              <td><strong>TIU</strong> — Tes Intelegensia Umum</td>
              <td class="mono-num">35 Soal</td>
              <td>Benar +5 • Salah / Kosong 0</td>
              <td class="mono-num">175</td>
              <td class="mono-num"><strong>80</strong> (min. 16 benar)</td>
            </tr>
            <tr>
              <td><strong>TKP</strong> — Tes Karakteristik Pribadi</td>
              <td class="mono-num">45 Soal</td>
              <td>Skala 1 s.d. 5 per opsi • Kosong 0</td>
              <td class="mono-num">225</td>
              <td class="mono-num"><strong>166</strong> (rata-rata ~3,7/soal)</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  `;

  views.home.querySelector('#participant-name-input')?.addEventListener('input', (e) => {
    saveSettings({ participantName: e.target.value });
  });

  views.home.querySelector('#formation-select')?.addEventListener('change', (e) => {
    saveSettings({ formationId: e.target.value });
    renderHomeView();
    showToast(`Target evaluasi diubah ke ${FORMATION_PROFILES[e.target.value]?.label}.`);
  });

  views.home.querySelector('#target-score-input')?.addEventListener('change', (e) => {
    const val = e.target.value.trim();
    saveSettings({ targetScore: val === '' ? null : Number(val) });
    renderHomeView();
  });

  views.home.querySelector('#exam-date-input')?.addEventListener('change', (e) => {
    saveSettings({ examDate: e.target.value });
    renderHomeView();
  });

  views.home.querySelector('#btn-resume-session')?.addEventListener('click', () => {
    resumeSavedSession();
  });

  views.home.querySelector('#btn-discard-session')?.addEventListener('click', () => {
    clearActiveSession();
    renderHomeView();
    showToast('Sesi ujian yang tertunda telah dihapus.');
  });

  views.home.querySelector('#home-btn-unseen')?.addEventListener('click', () => {
    startUnseenPractice(coverage.unseenIds);
  });

  views.home.querySelector('#home-btn-open-progress')?.addEventListener('click', () => {
    openProgressPage();
  });

  views.home.querySelectorAll('[data-practice-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      startSubtopicPractice(
        btn.getAttribute('data-practice-cat'),
        btn.getAttribute('data-practice-sub')
      );
    });
  });

  views.home.querySelectorAll('[data-open-attempt]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openAttemptReview(btn.getAttribute('data-open-attempt'));
    });
  });

  views.home.querySelectorAll('[data-start-pkg]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const pkgId = btn.getAttribute('data-start-pkg');
      const mode = btn.getAttribute('data-start-mode') || 'cat';
      requestStartPackage(pkgId, mode);
    });
  });
}

function handleRouteChange() {
  closeModal();
  const hash = window.location.hash || '#beranda';

  if (examController.isActive() && hash !== '#ujian') {
    examController.pauseForNavigation();
  }

  if (hash === '#ujian') {
    if (!examController.isActive()) {
      const saved = getActiveSession();
      if (saved) {
        resumeSavedSession({ updateHistory: false });
        return;
      }
      syncUrlHash('#beranda', { replace: true });
      renderHomeView();
      switchView('home');
    }
    return;
  }

  if (hash === '#materi' || hash.startsWith('#materi/')) {
    const modId = hash.startsWith('#materi/')
      ? decodeURIComponent(hash.slice('#materi/'.length))
      : null;
    openLearnPage({ moduleId: modId || null, updateHistory: false });
    return;
  }

  if (hash === '#progress') {
    openProgressPage({ updateHistory: false });
    return;
  }

  if (hash.startsWith('#pembahasan/')) {
    const attemptId = decodeURIComponent(hash.slice('#pembahasan/'.length));
    if (attemptId && getAttemptById(attemptId)) {
      openAttemptReview(attemptId, { updateHistory: false });
      return;
    }
    syncUrlHash('#beranda', { replace: true });
  }

  renderHomeView();
  switchView('home');
}

window.addEventListener('popstate', handleRouteChange);

// Event Navigasi Header
document.getElementById('brand-home-btn')?.addEventListener('click', () => {
  syncUrlHash('#beranda');
  renderHomeView();
  switchView('home');
});

navButtons.home?.addEventListener('click', () => {
  syncUrlHash('#beranda');
  renderHomeView();
  switchView('home');
});

navButtons.learn?.addEventListener('click', () => {
  openLearnPage();
});

navButtons.progress?.addEventListener('click', () => {
  openProgressPage();
});

document.getElementById('nav-btn-share-site')?.addEventListener('click', () => {
  const siteUrl = getShareSiteUrl();
  shareOrCopyText({
    title: 'GARUDA CAT — Simulasi SKD CPNS & Analitik Progress',
    text: `Yuk latihan soal CAT SKD CPNS (TWK, TIU, TKP + pembahasan & grafik nilai) bareng di GARUDA CAT:\n${siteUrl}`,
    copiedNotice: 'Link website latihan berhasil disalin! Silakan bagikan ke teman Anda.'
  });
});

document.getElementById('nav-btn-theme')?.addEventListener('click', () => {
  const current = resolveEffectiveTheme(getSettings().theme);
  const next = current === 'dark' ? 'light' : 'dark';
  saveSettings({ theme: next });
  applyTheme(next);
  showToast(next === 'dark' ? 'Tema gelap diaktifkan.' : 'Tema terang diaktifkan.');
});

// Inisialisasi Awal
applyTheme(getSettings().theme);
updateProgressBadgeCount();
handleRouteChange();
