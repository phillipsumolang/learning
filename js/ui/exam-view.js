import { evaluateSingleQuestion } from '../engine/scoring.js';
import { saveActiveSession, clearActiveSession } from '../engine/storage.js';

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatClock(totalSeconds) {
  const sec = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  return [h, m, s].map((v) => String(v).padStart(2, '0')).join(':');
}

export class ExamController {
  constructor({
    container,
    modalBackdrop,
    onFinishExam,
    onExitWithoutSubmit,
    notify
  }) {
    this.container = container;
    this.modalBackdrop = modalBackdrop;
    this.onFinishExam = onFinishExam;
    this.onExitWithoutSubmit = onExitWithoutSubmit;
    this.notify = notify;

    this.session = null;
    this.questions = [];
    this.gridFilter = 'all'; // 'all' | 'blank' | 'flagged'
    this.timerInterval = null;
    this.boundKeyHandler = this.handleKeyDown.bind(this);
  }

  start(sessionData, resolvedQuestions) {
    this.stopTimer();
    this.session = {
      ...sessionData,
      answers: { ...(sessionData.answers || {}) },
      flagged: [...(sessionData.flagged || [])],
      revealedIds: [...(sessionData.revealedIds || [])],
      currentIndex: Number.isInteger(sessionData.currentIndex) ? sessionData.currentIndex : 0
    };
    this.questions = resolvedQuestions;
    this.gridFilter = 'all';

    document.body.classList.add('exam-mode');
    window.addEventListener('keydown', this.boundKeyHandler);

    this.persist();
    this.renderShell();
    this.renderActiveQuestion();
    this.renderGrid();
    this.startTimer();
  }

  cleanup() {
    this.stopTimer();
    document.body.classList.remove('exam-mode');
    window.removeEventListener('keydown', this.boundKeyHandler);
  }

  stopTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  }

  persist() {
    if (!this.session) return;
    saveActiveSession(this.session);
  }

  getElapsedSeconds() {
    if (!this.session) return 0;
    return Math.max(1, Math.round((Date.now() - this.session.startedAtMs) / 1000));
  }

  getRemainingSeconds() {
    if (!this.session || this.session.mode === 'study') return null;
    return Math.max(0, Math.ceil((this.session.endTimeMs - Date.now()) / 1000));
  }

  startTimer() {
    this.updateTimerDisplay();
    this.timerInterval = setInterval(() => {
      this.updateTimerDisplay();
      if (this.session && this.session.mode === 'cat') {
        const rem = this.getRemainingSeconds();
        if (rem !== null && rem <= 0) {
          this.stopTimer();
          this.notify('Waktu pengerjaan telah habis. Jawaban Anda dikumpulkan otomatis.');
          this.finalizeExam();
        }
      }
    }, 1000);
  }

  updateTimerDisplay() {
    const timerEl = this.container.querySelector('#cat-timer-display');
    if (!timerEl || !this.session) return;

    if (this.session.mode === 'study') {
      timerEl.textContent = formatClock(this.getElapsedSeconds());
      timerEl.className = 'cat-timer';
      return;
    }

    const rem = this.getRemainingSeconds() ?? 0;
    timerEl.textContent = formatClock(rem);

    timerEl.classList.remove('cat-timer--warning', 'cat-timer--critical');
    if (rem <= 180) {
      timerEl.classList.add('cat-timer--critical');
    } else if (rem <= 600) {
      timerEl.classList.add('cat-timer--warning');
    }
  }

  handleKeyDown(event) {
    if (!this.session) return;
    if (!this.modalBackdrop.hidden) return;
    const tag = event.target?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    const upper = event.key.toUpperCase();
    if (['A', 'B', 'C', 'D', 'E'].includes(upper)) {
      event.preventDefault();
      this.selectOption(upper);
      return;
    }
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      this.goToIndex(this.session.currentIndex + 1);
      return;
    }
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      this.goToIndex(this.session.currentIndex - 1);
      return;
    }
    if (upper === 'R') {
      event.preventDefault();
      this.toggleFlagCurrent();
    }
  }

  renderShell() {
    const isStudy = this.session.mode === 'study';
    const participantDisplay = this.session.participantName?.trim() || 'Peserta CPNS';
    this.container.innerHTML = `
      <div class="cat-topbar">
        <div class="cat-topbar__info">
          <div class="cat-topbar__title">${escapeHtml(this.session.packageTitle)}</div>
          <div class="cat-topbar__meta">
            Peserta: <strong>${escapeHtml(participantDisplay)}</strong> •
            ${isStudy ? 'Mode Belajar (Bahas Langsung Tanpa Batas Waktu)' : `Simulasi CAT BKN • Target ${escapeHtml(this.session.formationLabel)}`}
            • Total ${this.questions.length} Soal
          </div>
        </div>
        <div class="cat-topbar__right">
          <div>
            <span class="sr-only">Waktu Ujian</span>
            <div id="cat-timer-display" class="cat-timer" aria-live="off">--:--:--</div>
          </div>
          <button type="button" id="btn-pause-session" class="btn btn--secondary btn--sm">
            Simpan &amp; Keluar
          </button>
          <button type="button" id="btn-submit-exam" class="btn btn--primary btn--sm">
            Selesai &amp; Kumpulkan
          </button>
        </div>
      </div>

      <div class="cat-workspace">
        <div class="cat-question-pane" id="cat-question-pane"></div>

        <aside class="cat-sidebar" aria-label="Navigasi Nomor Soal">
          <div class="cat-progress-summary" id="cat-progress-summary"></div>

          <div class="number-filter-tabs" role="tablist" aria-label="Filter Nomor Soal">
            <button type="button" role="tab" data-grid-filter="all" aria-selected="true" id="grid-tab-all">Semua</button>
            <button type="button" role="tab" data-grid-filter="blank" aria-selected="false" id="grid-tab-blank">Kosong</button>
            <button type="button" role="tab" data-grid-filter="flagged" aria-selected="false" id="grid-tab-flagged">Ragu</button>
          </div>

          <div class="question-grid" id="cat-question-grid"></div>

          <div style="font-size: 0.72rem; color: var(--ink-muted); display: flex; flex-wrap: wrap; gap: 0.65rem; padding-top: 0.25rem; border-top: 1px solid var(--border-subtle);">
            <span><strong style="color: var(--accent-primary);">■</strong> Dijawab</span>
            <span><strong style="color: var(--status-flag);">■</strong> Ragu-Ragu</span>
            <span><strong>□</strong> Kosong</span>
          </div>
        </aside>
      </div>
    `;

    this.container.querySelector('#btn-pause-session').addEventListener('click', () => {
      this.persist();
      this.cleanup();
      this.notify('Sesi ujian tersimpan. Anda dapat melanjutkannya kapan saja dari Beranda.');
      this.onExitWithoutSubmit();
    });

    this.container.querySelector('#btn-submit-exam').addEventListener('click', () => {
      this.openSubmitConfirmation();
    });

    this.container.querySelectorAll('[data-grid-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.gridFilter = btn.getAttribute('data-grid-filter');
        this.container.querySelectorAll('[data-grid-filter]').forEach((b) => {
          b.setAttribute('aria-selected', String(b === btn));
        });
        this.renderGrid();
      });
    });
  }

  renderActiveQuestion() {
    const pane = this.container.querySelector('#cat-question-pane');
    if (!pane || !this.session) return;

    const idx = this.session.currentIndex;
    const q = this.questions[idx];
    if (!q) return;

    const selectedKey = this.session.answers[q.id] || null;
    const isFlagged = this.session.flagged.includes(q.id);
    const isStudy = this.session.mode === 'study';
    const isRevealed = isStudy && this.session.revealedIds.includes(q.id);

    const outcome = isRevealed ? evaluateSingleQuestion(q, selectedKey) : null;

    const optionsHtml = q.options
      .map((opt) => {
        const isSelected = selectedKey === opt.key;
        let stateClass = '';
        let scoreBadgeHtml = '';

        if (isRevealed) {
          if (q.category === 'TKP') {
            if (opt.points === 5) {
              stateClass = 'option-item--correct';
            } else if (isSelected && opt.points < 5) {
              stateClass = 'option-item--wrong';
            }
            const badgeStyle =
              opt.points === 5
                ? 'background: var(--status-pass-soft); color: var(--status-pass);'
                : 'background: var(--bg-subtle); color: var(--ink-secondary);';
            scoreBadgeHtml = `<span class="option-item__score-badge" style="${badgeStyle}">+${opt.points} Poin</span>`;
          } else {
            if (opt.key === q.answer) {
              stateClass = 'option-item--correct';
            } else if (isSelected && opt.key !== q.answer) {
              stateClass = 'option-item--wrong';
            }
          }
        }

        return `
          <button
            type="button"
            class="option-item ${stateClass}"
            role="radio"
            aria-checked="${isSelected}"
            data-opt-key="${escapeHtml(opt.key)}"
            id="exam-opt-${escapeHtml(opt.key)}"
          >
            <span class="option-item__key">${escapeHtml(opt.key)}</span>
            <span class="option-item__body">
              <span>${escapeHtml(opt.text)}</span>
              ${opt.svg ? `<span class="option-item__svg">${opt.svg}</span>` : ''}
            </span>
            ${scoreBadgeHtml}
          </button>
        `;
      })
      .join('');

    pane.innerHTML = `
      <div class="question-header">
        <div style="display:flex; align-items:center; gap: 0.6rem; flex-wrap: wrap;">
          <span class="question-header__num">SOAL NO. ${idx + 1} / ${this.questions.length}</span>
          <span class="tag tag--primary">${escapeHtml(q.category)}</span>
          <span class="tag tag--neutral">${escapeHtml(q.subtopic)}</span>
        </div>
        ${
          selectedKey
            ? `<button type="button" class="btn btn--ghost btn--sm" id="btn-clear-choice">Kosongkan Jawaban</button>`
            : ''
        }
      </div>

      <div class="question-stem">${escapeHtml(q.question)}</div>
      ${q.svg ? `<div class="question-figure">${q.svg}</div>` : ''}

      <div class="options-list" role="radiogroup" aria-label="Pilihan Jawaban">
        ${optionsHtml}
      </div>

      ${
        isRevealed
          ? `
        <div class="explanation-box">
          <div class="explanation-box__title">
            <span>Pembahasan Soal</span>
            <span class="mono-num">
              ${
                q.category === 'TKP'
                  ? `Skor Pilihan Anda: ${outcome.earned}/5 (Opsi Terbaik: ${escapeHtml(outcome.correctKey)})`
                  : `Kunci Jawaban: ${escapeHtml(q.answer)} • Skor: +${outcome.earned}`
              }
            </span>
          </div>
          <p class="explanation-box__text">${escapeHtml(q.explanation)}</p>
        </div>
      `
          : ''
      }

      <div class="question-actions">
        <div class="question-actions__group">
          <button type="button" class="btn btn--secondary" id="btn-prev-question" ${idx === 0 ? 'disabled' : ''}>
            &larr; Sebelumnya
          </button>
          <button
            type="button"
            class="btn btn--flag"
            id="btn-flag-question"
            aria-pressed="${isFlagged}"
          >
            ${isFlagged ? '★ Ditandai Ragu-Ragu' : '☆ Ragu-Ragu'}
          </button>
          ${
            isStudy && !isRevealed
              ? `<button type="button" class="btn btn--secondary" id="btn-reveal-answer">Cek Pembahasan</button>`
              : ''
          }
        </div>

        <div class="question-actions__group">
          ${
            idx < this.questions.length - 1
              ? `<button type="button" class="btn btn--primary" id="btn-next-question">Selanjutnya &rarr;</button>`
              : `<button type="button" class="btn btn--primary" id="btn-finish-last">Selesai &amp; Kumpulkan</button>`
          }
        </div>
      </div>

      <div class="shortcut-hint">
        Pintasan keyboard: tekan <kbd>A</kbd>–<kbd>E</kbd> pilih opsi, <kbd>&larr;</kbd> / <kbd>&rarr;</kbd> pindah nomor, <kbd>R</kbd> tandai ragu-ragu.
      </div>
    `;

    pane.querySelectorAll('[data-opt-key]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.selectOption(btn.getAttribute('data-opt-key'));
      });
    });

    const clearBtn = pane.querySelector('#btn-clear-choice');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        delete this.session.answers[q.id];
        this.persist();
        this.renderActiveQuestion();
        this.renderGrid();
      });
    }

    pane.querySelector('#btn-prev-question')?.addEventListener('click', () => {
      this.goToIndex(idx - 1);
    });

    pane.querySelector('#btn-next-question')?.addEventListener('click', () => {
      this.goToIndex(idx + 1);
    });

    pane.querySelector('#btn-finish-last')?.addEventListener('click', () => {
      this.openSubmitConfirmation();
    });

    pane.querySelector('#btn-flag-question')?.addEventListener('click', () => {
      this.toggleFlagCurrent();
    });

    pane.querySelector('#btn-reveal-answer')?.addEventListener('click', () => {
      if (!this.session.revealedIds.includes(q.id)) {
        this.session.revealedIds.push(q.id);
        this.persist();
        this.renderActiveQuestion();
      }
    });
  }

  renderGrid() {
    const summaryEl = this.container.querySelector('#cat-progress-summary');
    const gridEl = this.container.querySelector('#cat-question-grid');
    if (!summaryEl || !gridEl || !this.session) return;

    const flaggedSet = new Set(this.session.flagged);
    let answeredCount = 0;
    for (const q of this.questions) {
      if (this.session.answers[q.id]) answeredCount += 1;
    }
    const blankCount = this.questions.length - answeredCount;
    const flaggedCount = flaggedSet.size;

    summaryEl.innerHTML = `
      <div class="cat-progress-pill">
        <span class="cat-progress-pill__num">${answeredCount}</span>
        <span class="cat-progress-pill__lbl">Dijawab</span>
      </div>
      <div class="cat-progress-pill">
        <span class="cat-progress-pill__num">${blankCount}</span>
        <span class="cat-progress-pill__lbl">Kosong</span>
      </div>
      <div class="cat-progress-pill">
        <span class="cat-progress-pill__num">${flaggedCount}</span>
        <span class="cat-progress-pill__lbl">Ragu</span>
      </div>
    `;

    const buttonsHtml = this.questions
      .map((q, idx) => {
        const isAnswered = Boolean(this.session.answers[q.id]);
        const isFlagged = flaggedSet.has(q.id);
        const isCurrent = idx === this.session.currentIndex;

        if (this.gridFilter === 'blank' && isAnswered) return '';
        if (this.gridFilter === 'flagged' && !isFlagged) return '';

        const classes = ['q-num-btn'];
        if (isFlagged) {
          classes.push('q-num-btn--flagged');
        } else if (isAnswered) {
          classes.push('q-num-btn--answered');
        }
        if (isCurrent) {
          classes.push('q-num-btn--current');
        }

        return `
          <button
            type="button"
            class="${classes.join(' ')}"
            data-jump-idx="${idx}"
            aria-label="Soal nomor ${idx + 1}"
          >${idx + 1}</button>
        `;
      })
      .join('');

    gridEl.innerHTML =
      buttonsHtml ||
      `<div style="grid-column: 1 / -1; font-size: var(--text-xs); color: var(--ink-muted); text-align:center; padding: 1rem 0;">Tidak ada soal pada filter ini.</div>`;

    gridEl.querySelectorAll('[data-jump-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.goToIndex(Number(btn.getAttribute('data-jump-idx')));
      });
    });
  }

  selectOption(key) {
    const q = this.questions[this.session.currentIndex];
    if (!q) return;
    this.session.answers[q.id] = key;
    this.persist();
    this.renderActiveQuestion();
    this.renderGrid();
  }

  toggleFlagCurrent() {
    const q = this.questions[this.session.currentIndex];
    if (!q) return;
    const idx = this.session.flagged.indexOf(q.id);
    if (idx >= 0) {
      this.session.flagged.splice(idx, 1);
    } else {
      this.session.flagged.push(q.id);
    }
    this.persist();
    this.renderActiveQuestion();
    this.renderGrid();
  }

  goToIndex(nextIdx) {
    if (nextIdx < 0 || nextIdx >= this.questions.length) return;
    this.session.currentIndex = nextIdx;
    this.persist();
    this.renderActiveQuestion();
    this.renderGrid();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  openSubmitConfirmation() {
    let answered = 0;
    for (const q of this.questions) {
      if (this.session.answers[q.id]) answered += 1;
    }
    const blank = this.questions.length - answered;
    const flagged = this.session.flagged.length;

    this.modalBackdrop.hidden = false;
    this.modalBackdrop.innerHTML = `
      <div class="modal-dialog" role="dialog" aria-modal="true" aria-labelledby="submit-modal-title">
        <h2 class="modal-dialog__title" id="submit-modal-title">Kumpulkan Jawaban Ujian?</h2>
        <div class="modal-dialog__body">
          <p style="margin-bottom: var(--space-3);">
            Pastikan Anda telah memeriksa kembali seluruh soal. Di SKD CPNS tidak ada pengurangan nilai untuk jawaban salah, sehingga sangat disarankan tidak mengosongkan jawaban.
          </p>
          <div style="background: var(--bg-canvas); border: 1px solid var(--border-subtle); border-radius: var(--radius-md); padding: 0.85rem 1rem; font-family: var(--font-mono); font-size: var(--text-xs); display: grid; gap: 0.35rem;">
            <div>Soal Terjawab   : <strong>${answered} / ${this.questions.length}</strong></div>
            <div>Belum Dijawab   : <strong style="color: ${blank > 0 ? 'var(--status-danger)' : 'inherit'};">${blank} soal</strong></div>
            <div>Ditandai Ragu   : <strong style="color: ${flagged > 0 ? 'var(--status-flag)' : 'inherit'};">${flagged} soal</strong></div>
          </div>
        </div>
        <div class="modal-dialog__actions">
          <button type="button" class="btn btn--secondary" id="modal-cancel-submit">Kembali ke Soal</button>
          <button type="button" class="btn btn--primary" id="modal-confirm-submit">Ya, Kumpulkan Nilai</button>
        </div>
      </div>
    `;

    this.modalBackdrop.querySelector('#modal-cancel-submit').addEventListener('click', () => {
      this.modalBackdrop.hidden = true;
    });

    this.modalBackdrop.querySelector('#modal-confirm-submit').addEventListener('click', () => {
      this.modalBackdrop.hidden = true;
      this.finalizeExam();
    });
  }

  finalizeExam() {
    if (!this.session) return;
    const elapsedSeconds = this.getElapsedSeconds();
    const finishedSession = { ...this.session };
    clearActiveSession();
    this.cleanup();
    this.session = null;
    this.onFinishExam(finishedSession, this.questions, elapsedSeconds);
  }
}
