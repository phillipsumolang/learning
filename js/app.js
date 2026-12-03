import { FORMATION_PROFILES, PUBLIC_SITE_URL } from './config.js';
import {
  ALL_QUESTIONS,
  EXAM_PACKAGES,
  getPackageById,
  buildSessionQuestions,
  resolveQuestionsByIds
} from './data/packages.js';
import {
  scoreExamSession,
  computeProgressAnalytics,
  formatShareableScoreText
} from './engine/scoring.js';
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
  serializeExportPayload,
  importProgressPayload
} from './engine/storage.js';
import { createSessionTiming, getLiveSessionTiming } from './engine/timer.js';
import { ExamController } from './ui/exam-view.js';
import { renderReviewView } from './ui/review-view.js';
import { renderProgressView } from './ui/progress-view.js';

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const views = {
  home: document.getElementById('view-home'),
  exam: document.getElementById('view-exam'),
  review: document.getElementById('view-review'),
  progress: document.getElementById('view-progress')
};

const navButtons = {
  home: document.getElementById('nav-btn-home'),
  progress: document.getElementById('nav-btn-progress')
};

const modalBackdrop = document.getElementById('app-modal-backdrop');
const toastRegion = document.getElementById('app-toast-region');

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
      elapsedSeconds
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

function startNewSession(packageId, mode = 'cat') {
  const pkg = getPackageById(packageId);
  const settings = getSettings();
  const formation = FORMATION_PROFILES[settings.formationId] || FORMATION_PROFILES.umum;
  const questionIds = buildSessionQuestions(pkg.id);
  const resolved = resolveQuestionsByIds(questionIds);

  const now = Date.now();
  const timing = createSessionTiming(pkg.durationMinutes, mode, now);
  const sessionData = {
    packageId: pkg.id,
    packageTitle: pkg.title,
    isFullSkd: pkg.isFullSkd,
    mode,
    participantName: settings.participantName || '',
    formationId: formation.id,
    formationLabel: formation.label,
    questionIds,
    answers: {},
    flagged: [],
    revealedIds: [],
    currentIndex: 0,
    startedAtMs: now,
    ...timing
  };

  syncUrlHash('#ujian');
  switchView('exam');
  examController.start(sessionData, resolved);
}

function requestStartPackage(packageId, mode = 'cat') {
  const existing = getActiveSession();
  if (!existing) {
    startNewSession(packageId, mode);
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
    startNewSession(packageId, mode);
  });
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
    onRetakePackage: (pkgId, mode) => {
      requestStartPackage(pkgId, mode);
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

function openProgressPage({ updateHistory = true } = {}) {
  const settings = getSettings();
  const attempts = getAttempts();

  renderProgressView(views.progress, attempts, settings.formationId, {
    onOpenAttemptReview: (attemptId) => openAttemptReview(attemptId),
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

  const packagesHtml = EXAM_PACKAGES.map((pkg) => {
    const totalCount = pkg.counts.TWK + pkg.counts.TIU + pkg.counts.TKP;
    const compositionParts = [];
    if (pkg.counts.TWK > 0) compositionParts.push(`${pkg.counts.TWK} TWK`);
    if (pkg.counts.TIU > 0) compositionParts.push(`${pkg.counts.TIU} TIU`);
    if (pkg.counts.TKP > 0) compositionParts.push(`${pkg.counts.TKP} TKP`);

    return `
      <article class="package-card">
        <div class="package-card__top">
          <div class="package-card__badges">
            <span class="tag tag--${escapeHtml(pkg.badgeVariant)}">${escapeHtml(pkg.badge)}</span>
            <span class="tag tag--neutral">${pkg.durationMinutes} Menit</span>
          </div>
          <h3 class="package-card__title">${escapeHtml(pkg.title)}</h3>
          <p class="package-card__desc">${escapeHtml(pkg.description)}</p>
          <div class="package-card__specs">
            <span>${totalCount} Soal (${compositionParts.join(' • ')})</span>
            <span>Maks ${totalCount * 5} Poin</span>
          </div>
        </div>

        <div class="package-card__actions">
          <button type="button" class="btn btn--primary" data-start-pkg="${escapeHtml(pkg.id)}" data-start-mode="cat" id="start-cat-${escapeHtml(pkg.id)}">
            Mulai Simulasi CAT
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

  const bestScoreText =
    analytics.bestFullScore !== null
      ? `${analytics.bestFullScore} / 550`
      : analytics.totalAttempts > 0
      ? `${analytics.bestPercentage}%`
      : 'Belum Ada';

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

    ${resumeBannerHtml}

    <div class="metrics-strip">
      <div class="metric-card">
        <span class="metric-card__label">Bank Soal Tersedia</span>
        <span class="metric-card__value">${ALL_QUESTIONS.length} Soal</span>
        <span class="metric-card__hint">35 TWK • 40 TIU • 50 TKP + Pembahasan</span>
      </div>
      <div class="metric-card">
        <span class="metric-card__label">Riwayat Percobaan</span>
        <span class="metric-card__value">${analytics.totalAttempts} Kali</span>
        <span class="metric-card__hint">${analytics.passCount} kali lulus passing grade</span>
      </div>
      <div class="metric-card">
        <span class="metric-card__label">Capaian Terbaik</span>
        <span class="metric-card__value">${bestScoreText}</span>
        <span class="metric-card__hint">${analytics.fullAttemptsCount > 0 ? `Rata-rata SKD: ${analytics.avgFullScore}` : 'Otomatis tercatat setiap selesai tes'}</span>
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

  views.home.querySelector('#btn-resume-session')?.addEventListener('click', () => {
    resumeSavedSession();
  });

  views.home.querySelector('#btn-discard-session')?.addEventListener('click', () => {
    clearActiveSession();
    renderHomeView();
    showToast('Sesi ujian yang tertunda telah dihapus.');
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

// Inisialisasi Awal
updateProgressBadgeCount();
handleRouteChange();
