import { resolveQuestionsByIds } from '../data/packages.js';
import { getRecommendedTrickForQuestion } from '../data/math-tricks.js';
import { evaluateSingleQuestion, isPracticeDrillAttempt } from '../engine/scoring.js';
import {
  computeThresholdMargins,
  getImperfectQuestionIds,
  computeQuestionTimingSummary
} from '../engine/insights.js';

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatDurationText(seconds = 0) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins === 0) return `${secs} detik`;
  return `${mins} mnt ${secs} dtk`;
}

function formatFullDateTime(iso) {
  try {
    return new Date(iso).toLocaleString('id-ID', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch {
    return iso;
  }
}

export function renderReviewView(
  container,
  attempt,
  {
    onBackToHome,
    onGoToProgress,
    onRetakePackage,
    onShareAttempt,
    onRetryImperfect,
    onPracticeSubtopic,
    onOpenLearnModule
  }
) {
  const questions = resolveQuestionsByIds(attempt.questionIds);
  const flaggedSet = new Set(attempt.flagged || []);
  const isDrill = isPracticeDrillAttempt(attempt);
  const margins = computeThresholdMargins(attempt);
  const marginByCode = Object.fromEntries(margins.items.map((m) => [m.code, m]));
  const imperfectIds = getImperfectQuestionIds(attempt, resolveQuestionsByIds);
  const timingSummary = computeQuestionTimingSummary(attempt, questions);

  const avgSecPerQuestion =
    attempt.totalQuestions > 0
      ? Math.round((attempt.elapsedSeconds || 0) / attempt.totalQuestions)
      : 0;

  let activeFilter = 'all'; // default tetap 'all' sesuai preferensi pengguna

  const entries = questions.map((q, idx) => ({
    q,
    number: idx + 1,
    outcome: evaluateSingleQuestion(q, attempt.answers?.[q.id] || null),
    isFlagged: flaggedSet.has(q.id),
    spentSec:
      attempt.timeSpent && Number.isFinite(Number(attempt.timeSpent[q.id]))
        ? Math.round(Number(attempt.timeSpent[q.id]))
        : null
  }));

  const subtestCardsHtml = ['TWK', 'TIU', 'TKP']
    .map((code) => {
      const st = attempt.subtests?.[code];
      if (!st || !st.active) {
        return `
          <div class="subtest-box" style="opacity: 0.58;">
            <div class="subtest-box__head">
              <strong>${code}</strong>
              <span class="tag tag--neutral">Tidak Diujikan</span>
            </div>
            <div class="subtest-box__score">—</div>
            <div style="font-size: var(--text-xs); color: var(--ink-muted); margin-top: 0.35rem;">
              Subtes ini tidak termasuk dalam paket latihan yang dipilih.
            </div>
          </div>
        `;
      }

      const pct = st.maxScore > 0 ? Math.round((st.score / st.maxScore) * 100) : 0;
      const m = marginByCode[code];
      let passBadge = `<span class="tag tag--neutral">Tanpa Ambang Khusus</span>`;
      if (isDrill) {
        passBadge = `<span class="tag tag--neutral">${pct}% Poin</span>`;
      } else if (st.threshold > 0) {
        if (!st.passed) {
          passBadge = `<span class="tag tag--fail">Belum Lulus</span>`;
        } else if (m && m.status === 'thin') {
          passBadge = `<span class="tag tag--warn">Lulus Tipis (+${m.margin})</span>`;
        } else {
          passBadge = `<span class="tag tag--pass">Lulus (+${m ? m.margin : st.score - st.threshold})</span>`;
        }
      }

      const detailLine =
        code === 'TKP'
          ? `Poin 5: ${st.score5Count}/${st.questionCount} • Kosong: ${st.blankCount}`
          : `Benar: ${st.correctCount} • Salah: ${st.wrongCount} • Kosong: ${st.blankCount}`;

      const marginLine =
        !isDrill && m && m.margin !== null
          ? `<div class="subtest-box__margin subtest-box__margin--${m.status}">${escapeHtml(m.questionsHint)}</div>`
          : '';

      return `
        <div class="subtest-box">
          <div class="subtest-box__head">
            <strong>${code}</strong>
            ${passBadge}
          </div>
          <div class="subtest-box__score">
            ${st.score} <span style="font-size: var(--text-xs); font-weight: 500; color: var(--ink-muted);">/ ${st.maxScore}</span>
          </div>
          <div class="progress-bar-track">
            <div class="progress-bar-fill ${!isDrill && !st.passed ? 'progress-bar-fill--fail' : m?.status === 'thin' && !isDrill ? 'progress-bar-fill--warn' : ''}" style="width: ${pct}%;"></div>
          </div>
          <div style="font-size: var(--text-xs); color: var(--ink-secondary); display: flex; justify-content: space-between; gap: 0.4rem; flex-wrap: wrap;">
            <span>${isDrill ? `Soal: <strong>${st.questionCount}</strong>` : `Ambang: <strong>${st.threshold}</strong>`}</span>
            <span>${detailLine}</span>
          </div>
          ${marginLine}
        </div>
      `;
    })
    .join('');

  // B1: Peta Nomor Jawaban
  const answerMapHtml = entries
    .map(({ q, number, outcome, isFlagged }) => {
      let cellCls = 'answer-map__cell--blank';
      let labelStatus = 'Kosong';
      if (outcome.answered) {
        if (q.category === 'TKP') {
          if (outcome.earned === 5) {
            cellCls = 'answer-map__cell--pass';
            labelStatus = 'Poin 5';
          } else if (outcome.earned >= 3) {
            cellCls = 'answer-map__cell--warn';
            labelStatus = `Poin ${outcome.earned}`;
          } else {
            cellCls = 'answer-map__cell--fail';
            labelStatus = `Poin ${outcome.earned}`;
          }
        } else if (outcome.isOptimal) {
          cellCls = 'answer-map__cell--pass';
          labelStatus = 'Benar';
        } else {
          cellCls = 'answer-map__cell--fail';
          labelStatus = 'Salah';
        }
      }

      return `
        <button
          type="button"
          class="answer-map__cell ${cellCls}"
          data-jump-review="${number}"
          title="No. ${number} (${escapeHtml(q.category)} — ${labelStatus}${isFlagged ? ' • Ragu' : ''})"
          aria-label="Lompat ke soal nomor ${number}: ${labelStatus}"
        >
          ${number}${isFlagged ? '<span class="answer-map__flag" aria-hidden="true">★</span>' : ''}
        </button>
      `;
    })
    .join('');

  // B2: Rincian per sub-materi untuk ujian ini
  const attemptTopics = [...(attempt.subtopicStats || [])]
    .map((s) => ({
      ...s,
      pct: s.max > 0 ? Math.round((s.earned / s.max) * 100) : 0
    }))
    .sort((a, b) => a.pct - b.pct);

  const subtopicBreakdownHtml =
    attemptTopics.length > 0
      ? `
      <details class="panel-card review-collapsible" open>
        <summary class="review-collapsible__summary">
          <span><strong>Rincian Capaian per Sub-Materi</strong> (${attemptTopics.length} topik pada sesi ini)</span>
          <span class="review-collapsible__chevron" aria-hidden="true">▾</span>
        </summary>
        <div class="review-subtopic-grid">
          ${attemptTopics
            .map((t) => {
              const cls = t.pct < 60 ? 'tag--fail' : t.pct < 80 ? 'tag--warn' : 'tag--pass';
              return `
                <div class="review-subtopic-card">
                  <div class="review-subtopic-card__top">
                    <span class="tag tag--neutral">${escapeHtml(t.category)}</span>
                    <span class="tag ${cls} mono-num">${t.pct}% (${t.earned}/${t.max})</span>
                  </div>
                  <div class="review-subtopic-card__name">${escapeHtml(t.subtopic)}</div>
                  <div class="review-subtopic-card__foot">
                    <span style="font-size: var(--text-xs); color: var(--ink-muted);">${t.count} soal di sesi ini</span>
                    ${
                      onPracticeSubtopic
                        ? `<button type="button" class="btn btn--secondary btn--xs" data-practice-cat="${escapeHtml(t.category)}" data-practice-sub="${escapeHtml(t.subtopic)}">Latih Topik</button>`
                        : ''
                    }
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>
      </details>
    `
      : '';

  // C3: Panel Analisis Waktu per Soal (hanya tampil bila attempt memiliki data timeSpent)
  const timingPanelHtml = timingSummary
    ? `
      <section class="panel-card review-timing-panel" aria-labelledby="timing-panel-heading">
        <div class="panel-card__header" style="margin-bottom: var(--space-2);">
          <h2 class="panel-card__title" id="timing-panel-heading">Analisis Kecepatan Pengerjaan</h2>
          <span class="section-header__meta">Patokan ideal CAT BKN: ~${timingSummary.idealSecondsPerQuestion} dtk/soal</span>
        </div>
        <div class="timing-cat-strip">
          ${['TWK', 'TIU', 'TKP']
            .filter((c) => timingSummary.byCategory[c])
            .map((c) => {
              const info = timingSummary.byCategory[c];
              const slow = info.avgSeconds > timingSummary.idealSecondsPerQuestion;
              return `
                <div class="timing-cat-pill">
                  <span><strong>${c}</strong> (${info.count} soal)</span>
                  <span class="mono-num ${slow ? 'timing-cat-pill--slow' : 'timing-cat-pill--ok'}">
                    ~${info.avgSeconds} dtk/soal
                  </span>
                </div>
              `;
            })
            .join('')}
        </div>
        <div class="timing-slowest">
          <span class="timing-slowest__label">Soal paling menyita waktu:</span>
          <div class="timing-slowest__chips">
            ${timingSummary.slowest
              .map(
                (s) => `
                <button type="button" class="btn btn--secondary btn--xs mono-num" data-jump-review="${s.number}">
                  No. ${s.number} (${s.category}) • ${s.seconds} dtk ${s.isOptimal ? '✓' : '✗'}
                </button>
              `
              )
              .join('')}
          </div>
        </div>
      </section>
    `
    : '';

  const participantDisplay = attempt.participantName?.trim() || 'Peserta CPNS';
  const bannerTagHtml = isDrill
    ? `<span class="tag tag--primary">SESI LATIHAN FOKUS</span>`
    : `<span class="tag ${attempt.passedOverall ? 'tag--pass' : 'tag--fail'}">${attempt.passedOverall ? 'MEMENUHI PASSING GRADE' : 'BELUM MEMENUHI PASSING GRADE'}</span>`;

  container.innerHTML = `
    <div class="page-intro" id="review-top-anchor">
      <div class="page-intro__content">
        <h1 class="page-intro__title">Hasil &amp; Pembahasan Ujian</h1>
        <p class="page-intro__desc">
          Peserta: <strong>${escapeHtml(participantDisplay)}</strong> • ${escapeHtml(attempt.packageTitle)} • ${escapeHtml(formatFullDateTime(attempt.completedAt))} • Evaluasi ${escapeHtml(attempt.formationLabel)}
        </p>
      </div>
      <div class="page-intro__controls review-intro-actions">
        ${
          imperfectIds.length > 0 && onRetryImperfect
            ? `<button type="button" class="btn btn--primary" id="review-btn-retry-wrong">Latih Ulang ${imperfectIds.length} Soal Salah/Kosong</button>`
            : ''
        }
        <button type="button" class="btn btn--secondary" id="review-btn-share">Bagikan Skor</button>
        <button type="button" class="btn btn--secondary" id="review-btn-retake">Ulangi Paket Ini</button>
        <button type="button" class="btn btn--secondary" id="review-btn-home">Paket Lain</button>
        <button type="button" class="btn btn--secondary" id="review-btn-progress">Grafik Progress &rarr;</button>
      </div>
    </div>

    <div class="score-banner">
      <div class="score-banner__total">
        ${bannerTagHtml}
        <div class="score-banner__big">${attempt.totalScore}</div>
        <div class="mono-num" style="font-size: var(--text-xs); color: var(--ink-muted);">
          dari maksimal ${attempt.maxTotalScore} poin (${attempt.percentage}%)
        </div>
        ${
          attempt.minTotalThreshold
            ? `<div style="font-size: var(--text-xs); color: var(--ink-secondary); margin-top: 0.35rem;">Syarat Kumulatif Minimal: <strong>${attempt.minTotalThreshold}</strong></div>`
            : ''
        }
        <div style="font-size: var(--text-xs); color: var(--ink-muted); margin-top: var(--space-3);">
          Waktu: <strong>${formatDurationText(attempt.elapsedSeconds)}</strong> (~${avgSecPerQuestion} dtk/soal)
        </div>
      </div>

      <div class="subtest-breakdown">
        ${subtestCardsHtml}
      </div>
    </div>

    ${timingPanelHtml}

    ${subtopicBreakdownHtml}

    <section class="panel-card answer-map-panel" id="review-answer-map" aria-labelledby="answer-map-heading">
      <div class="panel-card__header" style="margin-bottom: var(--space-3);">
        <h2 class="panel-card__title" id="answer-map-heading">Peta Nomor Jawaban (Klik untuk Lompat)</h2>
        <div class="answer-map__legend">
          <span><i class="answer-map__swatch answer-map__cell--pass"></i> Benar / TKP 5</span>
          <span><i class="answer-map__swatch answer-map__cell--warn"></i> TKP 3–4</span>
          <span><i class="answer-map__swatch answer-map__cell--fail"></i> Salah / TKP 1–2</span>
          <span><i class="answer-map__swatch answer-map__cell--blank"></i> Kosong</span>
          <span>★ Ragu</span>
        </div>
      </div>
      <div class="answer-map">
        ${answerMapHtml}
      </div>
    </section>

    <div class="section-header">
      <h2 class="section-header__title">Tinjauan Jawaban &amp; Pembahasan Soal</h2>
      <span class="section-header__meta" id="review-count-label"></span>
    </div>

    <div class="review-filters" id="review-filter-bar">
      <button type="button" class="btn btn--secondary btn--sm" data-rev-filter="all">Semua (${questions.length})</button>
      <button type="button" class="btn btn--secondary btn--sm" data-rev-filter="imperfect">Salah / TKP &lt; 5 / Kosong (${imperfectIds.length})</button>
      <button type="button" class="btn btn--secondary btn--sm" data-rev-filter="flagged">Ragu-Ragu (${flaggedSet.size})</button>
      <button type="button" class="btn btn--secondary btn--sm" data-rev-filter="TWK">TWK</button>
      <button type="button" class="btn btn--secondary btn--sm" data-rev-filter="TIU">TIU</button>
      <button type="button" class="btn btn--secondary btn--sm" data-rev-filter="TKP">TKP</button>
    </div>

    <div id="review-questions-list"></div>

    <div class="back-to-map-wrap">
      <button type="button" class="btn btn--secondary btn--sm back-to-map-btn" id="btn-back-to-map">
        &uarr; Ke Peta Nomor Soal
      </button>
    </div>
  `;

  container.querySelector('#review-btn-home').addEventListener('click', onBackToHome);
  container.querySelector('#review-btn-progress').addEventListener('click', onGoToProgress);
  container.querySelector('#review-btn-retake').addEventListener('click', () => {
    onRetakePackage(attempt.packageId, attempt.mode, attempt);
  });
  container.querySelector('#review-btn-share').addEventListener('click', () => {
    if (onShareAttempt) onShareAttempt(attempt);
  });
  container.querySelector('#review-btn-retry-wrong')?.addEventListener('click', () => {
    if (onRetryImperfect) onRetryImperfect(attempt, imperfectIds);
  });

  if (onPracticeSubtopic) {
    container.querySelectorAll('[data-practice-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        onPracticeSubtopic(
          btn.getAttribute('data-practice-cat'),
          btn.getAttribute('data-practice-sub')
        );
      });
    });
  }

  container.querySelector('#btn-back-to-map')?.addEventListener('click', () => {
    container.querySelector('#review-answer-map')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  const listEl = container.querySelector('#review-questions-list');
  const countLabel = container.querySelector('#review-count-label');
  const filterButtons = container.querySelectorAll('[data-rev-filter]');

  const renderFilteredItems = () => {
    filterButtons.forEach((btn) => {
      const active = btn.getAttribute('data-rev-filter') === activeFilter;
      btn.classList.toggle('btn--primary', active);
      btn.classList.toggle('btn--secondary', !active);
    });

    const filtered = entries.filter((entry) => {
      if (activeFilter === 'imperfect') return !entry.outcome.isOptimal;
      if (activeFilter === 'flagged') return entry.isFlagged;
      if (['TWK', 'TIU', 'TKP'].includes(activeFilter)) return entry.q.category === activeFilter;
      return true;
    });

    countLabel.textContent = `Menampilkan ${filtered.length} dari ${questions.length} soal`;

    if (filtered.length === 0) {
      listEl.innerHTML = `
        <div class="panel-card empty-state">
          <h3 class="empty-state__title">Tidak Ada Soal pada Filter Ini</h3>
          <p class="empty-state__desc" style="margin-bottom:0;">Silakan pilih kategori filter lain untuk membaca pembahasan soal.</p>
        </div>
      `;
      return;
    }

    listEl.innerHTML = filtered
      .map(({ q, number, outcome, isFlagged, spentSec }) => {
        let statusTag = '';
        if (!outcome.answered) {
          statusTag = `<span class="tag tag--fail">Tidak Dijawab (0 Poin)</span>`;
        } else if (q.category === 'TKP') {
          statusTag = `<span class="tag ${outcome.earned === 5 ? 'tag--pass' : outcome.earned >= 4 ? 'tag--warn' : 'tag--fail'}">Pilihan ${escapeHtml(outcome.selectedKey)} • +${outcome.earned} Poin</span>`;
        } else if (outcome.isOptimal) {
          statusTag = `<span class="tag tag--pass">Benar (+5 Poin)</span>`;
        } else {
          statusTag = `<span class="tag tag--fail">Salah (0 Poin)</span>`;
        }

        const timeTag =
          spentSec !== null && spentSec > 0
            ? `<span class="tag tag--neutral mono-num" title="Waktu pengerjaan soal ini">${spentSec} dtk</span>`
            : '';

        const optionsReviewHtml = q.options
          .map((opt) => {
            const isChosen = outcome.selectedKey === opt.key;
            let cls = '';
            let rightBadge = '';

            if (q.category === 'TKP') {
              if (opt.points === 5) cls = 'option-item--correct';
              else if (isChosen && opt.points < 5) cls = 'option-item--wrong';

              const bStyle =
                opt.points === 5
                  ? 'background: var(--status-pass-soft); color: var(--status-pass);'
                  : 'background: var(--bg-subtle); color: var(--ink-secondary);';
              rightBadge = `<span class="option-item__score-badge" style="${bStyle}">${isChosen ? 'Pilihan Anda • ' : ''}+${opt.points}</span>`;
            } else {
              if (opt.key === q.answer) cls = 'option-item--correct';
              else if (isChosen && opt.key !== q.answer) cls = 'option-item--wrong';

              if (opt.key === q.answer) {
                rightBadge = `<span class="option-item__score-badge" style="background: var(--status-pass-soft); color: var(--status-pass);">Kunci Benar</span>`;
              } else if (isChosen) {
                rightBadge = `<span class="option-item__score-badge" style="background: var(--status-danger-soft); color: var(--status-danger);">Pilihan Anda</span>`;
              }
            }

            return `
              <div class="option-item ${cls}" style="cursor: default;">
                <span class="option-item__key">${escapeHtml(opt.key)}</span>
                <span class="option-item__body">
                  <span>${escapeHtml(opt.text)}</span>
                  ${opt.svg ? `<span class="option-item__svg">${opt.svg}</span>` : ''}
                </span>
                ${rightBadge}
              </div>
            `;
          })
          .join('');

        return `
          <article class="review-card" id="review-q-${number}">
            <div class="question-header">
              <div style="display:flex; align-items:center; gap: 0.5rem; flex-wrap: wrap;">
                <span class="question-header__num">NO. ${number}</span>
                <span class="tag tag--primary">${escapeHtml(q.category)}</span>
                <span class="tag tag--neutral">${escapeHtml(q.subtopic)}</span>
                ${isFlagged ? `<span class="tag tag--warn">★ Ragu-Ragu</span>` : ''}
                ${timeTag}
              </div>
              ${statusTag}
            </div>

            <div class="question-stem">${escapeHtml(q.question)}</div>
            ${q.svg ? `<div class="question-figure">${q.svg}</div>` : ''}

            <div class="options-list">
              ${optionsReviewHtml}
            </div>

            <div class="explanation-box" style="margin-bottom: 0;">
              <div class="explanation-box__title">
                <span>Pembahasan Resmi</span>
                <span class="mono-num">Opsi Optimal: ${escapeHtml(outcome.correctKey)}</span>
              </div>
              <p class="explanation-box__text">${escapeHtml(q.explanation)}</p>
              ${(() => {
                const trick = onOpenLearnModule ? getRecommendedTrickForQuestion(q) : null;
                if (!trick) return '';
                return `
                  <div class="explanation-trick-link">
                    <button type="button" class="btn btn--secondary btn--xs" data-open-trick="${escapeHtml(trick.id)}">
                      ⚡ Pelajari Trik Cepat: ${escapeHtml(trick.title)} &rarr;
                    </button>
                  </div>
                `;
              })()}
            </div>
          </article>
        `;
      })
      .join('');

    if (onOpenLearnModule) {
      listEl.querySelectorAll('[data-open-trick]').forEach((btn) => {
        btn.addEventListener('click', () => {
          onOpenLearnModule(btn.getAttribute('data-open-trick'));
        });
      });
    }
  };

  const jumpToQuestionNumber = (num) => {
    let targetEl = container.querySelector(`#review-q-${num}`);
    if (!targetEl && activeFilter !== 'all') {
      activeFilter = 'all';
      renderFilteredItems();
      targetEl = container.querySelector(`#review-q-${num}`);
    }
    if (targetEl) {
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      targetEl.classList.remove('review-card--flash');
      // Paksa reflow ringan agar animasi highlight dapat diputar ulang
      void targetEl.offsetWidth;
      targetEl.classList.add('review-card--flash');
    }
  };

  container.querySelectorAll('[data-jump-review]').forEach((btn) => {
    btn.addEventListener('click', () => {
      jumpToQuestionNumber(Number(btn.getAttribute('data-jump-review')));
    });
  });

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeFilter = btn.getAttribute('data-rev-filter');
      renderFilteredItems();
    });
  });

  renderFilteredItems();
}
