import { resolveQuestionsByIds } from '../data/packages.js';
import { evaluateSingleQuestion } from '../engine/scoring.js';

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
  { onBackToHome, onGoToProgress, onRetakePackage, onShareAttempt }
) {
  const questions = resolveQuestionsByIds(attempt.questionIds);
  const flaggedSet = new Set(attempt.flagged || []);
  const avgSecPerQuestion =
    attempt.totalQuestions > 0
      ? Math.round((attempt.elapsedSeconds || 0) / attempt.totalQuestions)
      : 0;

  let activeFilter = 'all'; // 'all' | 'imperfect' | 'flagged' | 'TWK' | 'TIU' | 'TKP'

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
      const passBadge =
        st.threshold > 0
          ? `<span class="tag ${st.passed ? 'tag--pass' : 'tag--fail'}">${st.passed ? 'Lulus Ambang' : 'Belum Lulus'}</span>`
          : `<span class="tag tag--neutral">Tanpa Ambang Khusus</span>`;

      const detailLine =
        code === 'TKP'
          ? `Opsi Poin 5: ${st.score5Count}/${st.questionCount} • Kosong: ${st.blankCount}`
          : `Benar: ${st.correctCount} • Salah: ${st.wrongCount} • Kosong: ${st.blankCount}`;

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
            <div class="progress-bar-fill ${st.passed ? '' : 'progress-bar-fill--fail'}" style="width: ${pct}%;"></div>
          </div>
          <div style="font-size: var(--text-xs); color: var(--ink-secondary); display: flex; justify-content: space-between; gap: 0.4rem; flex-wrap: wrap;">
            <span>Ambang: <strong>${st.threshold}</strong></span>
            <span>${detailLine}</span>
          </div>
        </div>
      `;
    })
    .join('');

  const participantDisplay = attempt.participantName?.trim() || 'Peserta CPNS';

  container.innerHTML = `
    <div class="page-intro">
      <div class="page-intro__content">
        <h1 class="page-intro__title">Hasil &amp; Pembahasan Ujian</h1>
        <p class="page-intro__desc">
          Peserta: <strong>${escapeHtml(participantDisplay)}</strong> • ${escapeHtml(attempt.packageTitle)} • ${escapeHtml(formatFullDateTime(attempt.completedAt))} • Evaluasi ${escapeHtml(attempt.formationLabel)}
        </p>
      </div>
      <div class="page-intro__controls review-intro-actions">
        <button type="button" class="btn btn--secondary" id="review-btn-share">Bagikan Skor ke Teman</button>
        <button type="button" class="btn btn--secondary" id="review-btn-retake">Ulangi Paket Ini</button>
        <button type="button" class="btn btn--secondary" id="review-btn-home">Paket Lain</button>
        <button type="button" class="btn btn--primary" id="review-btn-progress">Lihat Grafik Progress &rarr;</button>
      </div>
    </div>

    <div class="score-banner">
      <div class="score-banner__total">
        <span class="tag ${attempt.passedOverall ? 'tag--pass' : 'tag--fail'}">
          ${attempt.passedOverall ? 'MEMENUHI PASSING GRADE' : 'BELUM MEMENUHI PASSING GRADE'}
        </span>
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

    <div class="section-header">
      <h2 class="section-header__title">Tinjauan Jawaban &amp; Pembahasan Soal</h2>
      <span class="section-header__meta" id="review-count-label"></span>
    </div>

    <div class="review-filters" id="review-filter-bar">
      <button type="button" class="btn btn--secondary btn--sm" data-rev-filter="all">Semua (${questions.length})</button>
      <button type="button" class="btn btn--secondary btn--sm" data-rev-filter="imperfect">Salah / TKP &lt; 5 / Kosong</button>
      <button type="button" class="btn btn--secondary btn--sm" data-rev-filter="flagged">Ragu-Ragu (${flaggedSet.size})</button>
      <button type="button" class="btn btn--secondary btn--sm" data-rev-filter="TWK">TWK</button>
      <button type="button" class="btn btn--secondary btn--sm" data-rev-filter="TIU">TIU</button>
      <button type="button" class="btn btn--secondary btn--sm" data-rev-filter="TKP">TKP</button>
    </div>

    <div id="review-questions-list"></div>
  `;

  container.querySelector('#review-btn-home').addEventListener('click', onBackToHome);
  container.querySelector('#review-btn-progress').addEventListener('click', onGoToProgress);
  container.querySelector('#review-btn-retake').addEventListener('click', () => {
    onRetakePackage(attempt.packageId, attempt.mode);
  });
  container.querySelector('#review-btn-share').addEventListener('click', () => {
    if (onShareAttempt) onShareAttempt(attempt);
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

    const filtered = questions
      .map((q, idx) => ({
        q,
        number: idx + 1,
        outcome: evaluateSingleQuestion(q, attempt.answers?.[q.id] || null),
        isFlagged: flaggedSet.has(q.id)
      }))
      .filter((entry) => {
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
      .map(({ q, number, outcome, isFlagged }) => {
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
          <article class="review-card">
            <div class="question-header">
              <div style="display:flex; align-items:center; gap: 0.5rem; flex-wrap: wrap;">
                <span class="question-header__num">NO. ${number}</span>
                <span class="tag tag--primary">${escapeHtml(q.category)}</span>
                <span class="tag tag--neutral">${escapeHtml(q.subtopic)}</span>
                ${isFlagged ? `<span class="tag tag--warn">★ Ragu-Ragu</span>` : ''}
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
            </div>
          </article>
        `;
      })
      .join('');
  };

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeFilter = btn.getAttribute('data-rev-filter');
      renderFilteredItems();
    });
  });

  renderFilteredItems();
}
