import { computeProgressAnalytics, isPracticeDrillAttempt } from '../engine/scoring.js';
import {
  computeThresholdMargins,
  getStudyRecommendations,
  computePracticeStreak,
  computeBankCoverage
} from '../engine/insights.js';
import {
  renderScoreTrendChart,
  renderSubtopicMastery,
  renderPracticeStreak
} from './charts.js';

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatDateTime(iso) {
  try {
    return new Date(iso).toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch {
    return iso;
  }
}

function renderMarginPanelHtml(latestAttempt) {
  if (!latestAttempt) {
    return `
      <p style="font-size: var(--text-sm); color: var(--ink-secondary);">
        Selesaikan satu paket simulasi (Penuh, Sprint, atau Subtes) untuk melihat evaluasi jarak aman terhadap ambang batas.
      </p>
    `;
  }

  const { items, cumulative } = computeThresholdMargins(latestAttempt);
  const rows = [...items];
  if (cumulative) {
    rows.push({
      ...cumulative,
      questionsHint:
        cumulative.margin < 0
          ? `Kurang ${cumulative.pointsNeeded} poin dari syarat kumulatif`
          : `+${cumulative.margin} poin di atas syarat kumulatif`
    });
  }

  const statusTag = {
    fail: { cls: 'tag--fail', text: 'Di Bawah Ambang' },
    thin: { cls: 'tag--warn', text: 'Lulus Tipis' },
    safe: { cls: 'tag--pass', text: 'Aman' },
    none: { cls: 'tag--neutral', text: 'Tanpa Ambang' }
  };

  return `
    <p class="panel-subdesc">
      Berdasarkan simulasi terakhir: <strong>${escapeHtml(latestAttempt.packageTitle)}</strong> (${escapeHtml(latestAttempt.formationLabel || 'Formasi Umum')}). Target aman disarankan <strong>&gt; +10 poin</strong> di atas ambang tiap subtes.
    </p>
    <div class="margin-list">
      ${rows
        .map((row) => {
          const badge = statusTag[row.status] || statusTag.none;
          const sign = row.margin !== null && row.margin > 0 ? '+' : '';
          const marginLabel = row.margin === null ? '—' : `${sign}${row.margin} poin`;
          const pct = row.maxScore > 0 ? Math.min(100, Math.round((row.score / row.maxScore) * 100)) : 0;
          const threshPct =
            row.threshold > 0 && row.maxScore > 0
              ? Math.min(100, Math.round((row.threshold / row.maxScore) * 100))
              : null;
          const fillCls =
            row.status === 'fail'
              ? 'progress-bar-fill--fail'
              : row.status === 'thin'
              ? 'progress-bar-fill--warn'
              : '';

          return `
            <div class="margin-item">
              <div class="margin-item__head">
                <div>
                  <strong>${escapeHtml(row.code)}</strong>
                  <span class="mono-num" style="color: var(--ink-secondary); font-size: var(--text-xs); margin-left: 0.35rem;">
                    ${row.score}/${row.maxScore}${row.threshold > 0 ? ` • Ambang ${row.threshold}` : ''}
                  </span>
                </div>
                <div style="display:flex; align-items:center; gap: 0.4rem;">
                  <span class="mono-num margin-item__delta margin-item__delta--${row.status}">${marginLabel}</span>
                  <span class="tag ${badge.cls}">${badge.text}</span>
                </div>
              </div>
              <div class="progress-bar-track progress-bar-track--marker">
                <div class="progress-bar-fill ${fillCls}" style="width: ${pct}%;"></div>
                ${threshPct !== null ? `<span class="progress-bar-marker" style="left: ${threshPct}%;" title="Ambang ${row.threshold}"></span>` : ''}
              </div>
              <div class="margin-item__hint">${escapeHtml(row.questionsHint)}</div>
            </div>
          `;
        })
        .join('')}
    </div>
  `;
}

export function renderProgressView(
  container,
  attempts,
  formationId,
  {
    settings = {},
    allQuestions = [],
    allSubtopics = [],
    onOpenAttemptReview,
    onDeleteAttempt,
    onExportJson,
    onImportJsonFile,
    onResetAllAttempts,
    onStartFirstExam,
    onPracticeSubtopic,
    onPracticeUnseen,
    onOpenLearnModule
  }
) {
  const analytics = computeProgressAnalytics(attempts);
  const marginsInfo = computeThresholdMargins(analytics.latestScoredAttempt);
  const recommendations = getStudyRecommendations(analytics.subtopicMastery, 3);
  const streak = computePracticeStreak(attempts, { weeks: 8 });
  const coverage = computeBankCoverage(allQuestions, attempts);
  let activeChartMetric = 'TOTAL';

  const bestScoreDisplay =
    analytics.bestFullScore !== null
      ? `${analytics.bestFullScore} / 550`
      : analytics.scoredAttemptsCount > 0
      ? `${analytics.bestPercentage}%`
      : '—';

  const bestScoreHint =
    analytics.bestFullScore !== null
      ? `Rata-rata simulasi penuh: ${analytics.avgFullScore} poin`
      : analytics.scoredAttemptsCount > 0
      ? 'Capaian tertinggi latihan paket/subtes'
      : 'Belum ada riwayat simulasi';

  // A3/B4: Kartu ke-3 berubah otomatis menjadi "Margin Terkecil" bila baru 1 simulasi
  let thirdCardLabel = 'Perubahan Terakhir';
  let thirdCardValue = '—';
  let thirdCardHint = 'Selesaikan latihan untuk melihat evaluasi';
  if (analytics.latestDelta !== null) {
    const sign = analytics.latestDelta > 0 ? '+' : '';
    const unit = analytics.fullAttemptsCount >= 2 ? ' poin' : '%';
    thirdCardValue = `${sign}${analytics.latestDelta}${unit}`;
    thirdCardHint =
      analytics.latestDelta >= 0
        ? 'Perkembangan positif dibanding simulasi sebelumnya'
        : 'Perlu evaluasi pada subtes yang turun';
  } else if (marginsInfo.weakest && marginsInfo.weakest.margin !== null) {
    const w = marginsInfo.weakest;
    const sign = w.margin > 0 ? '+' : '';
    thirdCardLabel = 'Margin Terkecil';
    thirdCardValue = `${w.code} ${sign}${w.margin}`;
    thirdCardHint =
      w.margin < 0
        ? `Di bawah ambang ${w.threshold} (kurang ${w.pointsNeeded} poin)`
        : w.status === 'thin'
        ? `Lulus tipis di atas ambang ${w.threshold} — rawan`
        : `Aman di atas ambang ${w.threshold}`;
  }

  const passHint =
    analytics.scoredAttemptsCount > 0
      ? `${analytics.passCount} dari ${analytics.scoredAttemptsCount} simulasi memenuhi ambang`
      : 'Belum ada simulasi bernilai ambang';

  const recoHtml =
    recommendations.length > 0
      ? `
      <section class="panel-card reco-panel" aria-labelledby="progress-reco-heading">
        <div class="panel-card__header" style="margin-bottom: var(--space-2);">
          <h2 class="panel-card__title" id="progress-reco-heading">Rekomendasi Fokus Belajar</h2>
          <span class="tag tag--primary">Mode Belajar</span>
        </div>
        <p class="panel-subdesc">
          3 sub-materi dengan penguasaan terendah dari riwayat Anda. Klik <strong>Latih Topik</strong> untuk membahas seluruh soalnya tanpa batas waktu:
        </p>
        <div class="reco-list">
          ${recommendations
            .map(
              (rec) => `
              <div class="reco-item">
                <div class="reco-item__info">
                  <div style="display:flex; align-items:center; gap: 0.4rem; flex-wrap: wrap;">
                    <span class="tag tag--neutral">${escapeHtml(rec.category)}</span>
                    <strong>${escapeHtml(rec.subtopic)}</strong>
                  </div>
                  <span class="mono-num" style="font-size: var(--text-xs); color: var(--ink-muted);">
                    Penguasaan ${rec.pct}% (${rec.earned}/${rec.max} poin)
                  </span>
                </div>
                <button
                  type="button"
                  class="btn btn--primary btn--sm"
                  data-practice-cat="${escapeHtml(rec.category)}"
                  data-practice-sub="${escapeHtml(rec.subtopic)}"
                >
                  Latih Topik &rarr;
                </button>
              </div>
            `
            )
            .join('')}
        </div>
      </section>
    `
      : '';

  const historyRowsHtml = attempts
    .map((item) => {
      const isDrill = isPracticeDrillAttempt(item);
      const twkText = item.subtests?.TWK?.active ? `${item.subtests.TWK.score}` : '—';
      const tiuText = item.subtests?.TIU?.active ? `${item.subtests.TIU.score}` : '—';
      const tkpText = item.subtests?.TKP?.active ? `${item.subtests.TKP.score}` : '—';
      const statusBadge = isDrill
        ? `<span class="tag tag--neutral">Latihan Fokus (${item.percentage}%)</span>`
        : `<span class="tag ${item.passedOverall ? 'tag--pass' : 'tag--fail'}">${item.passedOverall ? 'Lulus' : 'Belum Lulus'}</span>`;

      return `
        <tr>
          <td class="mono-num" style="white-space:nowrap; font-size: var(--text-xs);">${escapeHtml(formatDateTime(item.completedAt))}</td>
          <td class="history-table__pkg-col">
            <div style="font-weight: 600;">${escapeHtml(item.packageTitle)}</div>
            <div style="font-size: var(--text-xs); color: var(--ink-muted);">
              ${escapeHtml(item.participantName?.trim() || 'Peserta CPNS')} • ${item.mode === 'study' ? 'Mode Belajar' : 'Simulasi CAT'} • ${escapeHtml(item.formationLabel || 'Formasi Umum')}
            </div>
          </td>
          <td class="mono-num">${twkText}</td>
          <td class="mono-num">${tiuText}</td>
          <td class="mono-num">${tkpText}</td>
          <td class="mono-num"><strong>${item.totalScore}</strong> <span style="color:var(--ink-muted); font-size:var(--text-xs);">/ ${item.maxTotalScore}</span></td>
          <td>${statusBadge}</td>
          <td>
            <div style="display:flex; gap: 0.35rem; flex-wrap: nowrap;">
              <button type="button" class="btn btn--secondary btn--sm" data-open-attempt="${escapeHtml(item.id)}">
                Pembahasan
              </button>
              <button type="button" class="btn btn--ghost btn--sm" data-delete-attempt="${escapeHtml(item.id)}" aria-label="Hapus riwayat ini">
                Hapus
              </button>
            </div>
          </td>
        </tr>
      `;
    })
    .join('');

  const historyCardsHtml = attempts
    .map((item) => {
      const isDrill = isPracticeDrillAttempt(item);
      const statusBadge = isDrill
        ? `<span class="tag tag--neutral">Latihan Fokus</span>`
        : `<span class="tag ${item.passedOverall ? 'tag--pass' : 'tag--fail'}">${item.passedOverall ? 'Lulus' : 'Belum Lulus'}</span>`;
      const chips = ['TWK', 'TIU', 'TKP']
        .filter((c) => item.subtests?.[c]?.active)
        .map((c) => `<span class="history-card__chip mono-num">${c}: <strong>${item.subtests[c].score}</strong></span>`)
        .join('');

      return `
        <article class="history-card">
          <div class="history-card__top">
            <span class="mono-num history-card__date">${escapeHtml(formatDateTime(item.completedAt))}</span>
            ${statusBadge}
          </div>
          <div class="history-card__title">${escapeHtml(item.packageTitle)}</div>
          <div class="history-card__meta">
            ${escapeHtml(item.participantName?.trim() || 'Peserta CPNS')} • ${item.mode === 'study' ? 'Mode Belajar' : 'Simulasi CAT'} • ${escapeHtml(item.formationLabel || 'Formasi Umum')}
          </div>
          <div class="history-card__scores">
            <div class="history-card__total mono-num">
              <strong>${item.totalScore}</strong> <span>/ ${item.maxTotalScore}</span>
            </div>
            <div class="history-card__chips">${chips}</div>
          </div>
          <div class="history-card__actions">
            <button type="button" class="btn btn--secondary btn--sm" data-open-attempt="${escapeHtml(item.id)}">
              Lihat Pembahasan
            </button>
            <button type="button" class="btn btn--ghost btn--sm" data-delete-attempt="${escapeHtml(item.id)}">
              Hapus
            </button>
          </div>
        </article>
      `;
    })
    .join('');

  container.innerHTML = `
    <div class="page-intro">
      <div class="page-intro__content">
        <h1 class="page-intro__title">Progress &amp; Riwayat Nilai Ujian</h1>
        <p class="page-intro__desc">
          Pantau perkembangan skor TWK, TIU, dan TKP, cek jarak aman terhadap passing grade, dan latih langsung sub-materi yang masih lemah.
        </p>
      </div>
      <div class="page-intro__controls">
        <button type="button" class="btn btn--secondary btn--sm" id="btn-export-progress">
          Export Data (.json)
        </button>
        <label class="btn btn--secondary btn--sm" for="input-import-progress" style="cursor:pointer;">
          Import Data (.json)
        </label>
        <input type="file" id="input-import-progress" accept=".json,application/json" class="sr-only" />
        ${
          attempts.length > 0
            ? `<button type="button" class="btn btn--ghost btn--sm" id="btn-reset-progress" style="color: var(--status-danger);">Reset Riwayat</button>`
            : ''
        }
      </div>
    </div>

    <div class="metrics-strip">
      <div class="metric-card">
        <span class="metric-card__label">Total Latihan Selesai</span>
        <span class="metric-card__value">${analytics.totalAttempts}</span>
        <span class="metric-card__hint">${analytics.totalQuestionsAnswered} soal dikerjakan${analytics.drillAttemptsCount > 0 ? ` • ${analytics.drillAttemptsCount} sesi fokus` : ''}</span>
      </div>
      <div class="metric-card">
        <span class="metric-card__label">Skor Terbaik</span>
        <span class="metric-card__value">${bestScoreDisplay}</span>
        <span class="metric-card__hint">${escapeHtml(bestScoreHint)}</span>
      </div>
      <div class="metric-card">
        <span class="metric-card__label">${escapeHtml(thirdCardLabel)}</span>
        <span class="metric-card__value">${escapeHtml(thirdCardValue)}</span>
        <span class="metric-card__hint">${escapeHtml(thirdCardHint)}</span>
      </div>
      <div class="metric-card">
        <span class="metric-card__label">Rasio Lulus Ambang</span>
        <span class="metric-card__value">${analytics.passRate}%</span>
        <span class="metric-card__hint">${escapeHtml(passHint)}</span>
      </div>
    </div>

    ${
      attempts.length === 0
        ? `
      <div class="panel-card empty-state">
        <h2 class="empty-state__title">Belum Ada Riwayat Nilai Ujian</h2>
        <p class="empty-state__desc">
          Mulai kerjakan Simulasi CAT SKD Penuh, Tryout Sprint 30 Soal, atau Latihan Fokus Subtes. Setiap selesai ujian, grafik tren skor dan analisis kelemahan materi Anda akan otomatis tercatat di halaman ini.
        </p>
        <button type="button" class="btn btn--primary" id="btn-empty-start-exam">Mulai Latihan Pertama &rarr;</button>
      </div>
    `
        : `
      <div class="analytics-split">
        <div class="analytics-stack">
          <section class="panel-card" aria-labelledby="trend-panel-heading">
            <div class="panel-card__header">
              <h2 class="panel-card__title" id="trend-panel-heading">Grafik Tren Perkembangan Nilai</h2>
              <div class="chart-tabs" role="tablist" aria-label="Pilih Metrik Grafik">
                <button type="button" role="tab" data-chart-metric="TOTAL" aria-selected="true">Total SKD</button>
                <button type="button" role="tab" data-chart-metric="TWK" aria-selected="false">TWK</button>
                <button type="button" role="tab" data-chart-metric="TIU" aria-selected="false">TIU</button>
                <button type="button" role="tab" data-chart-metric="TKP" aria-selected="false">TKP</button>
              </div>
            </div>
            <div id="progress-trend-chart-box"></div>
          </section>

          <section class="panel-card" aria-labelledby="margin-panel-heading">
            <div class="panel-card__header" style="margin-bottom: var(--space-2);">
              <h2 class="panel-card__title" id="margin-panel-heading">Evaluasi Jarak Aman Ambang Batas</h2>
            </div>
            ${renderMarginPanelHtml(analytics.latestScoredAttempt)}
          </section>

          <section class="panel-card" aria-labelledby="consistency-panel-heading">
            <div class="panel-card__header" style="margin-bottom: var(--space-3);">
              <h2 class="panel-card__title" id="consistency-panel-heading">Konsistensi &amp; Cakupan Bank Soal</h2>
            </div>
            <div id="progress-streak-box"></div>
            ${
              coverage.total > 0
                ? `
              <div class="coverage-box">
                <div class="coverage-box__head">
                  <span><strong>Cakupan Bank Soal:</strong> <span class="mono-num">${coverage.seenCount}/${coverage.total}</span> soal pernah dijawab (${coverage.pct}%)</span>
                  <span class="mono-num" style="font-size: var(--text-xs); color: var(--ink-muted);">Optimal: ${coverage.masteredCount}/${coverage.total}</span>
                </div>
                <div class="progress-bar-track">
                  <div class="progress-bar-fill" style="width: ${coverage.pct}%;"></div>
                </div>
                <div class="coverage-box__foot">
                  <span style="font-size: var(--text-xs); color: var(--ink-muted);">
                    TWK ${coverage.byCategory.TWK.seen}/${coverage.byCategory.TWK.total} •
                    TIU ${coverage.byCategory.TIU.seen}/${coverage.byCategory.TIU.total} •
                    TKP ${coverage.byCategory.TKP.seen}/${coverage.byCategory.TKP.total}
                  </span>
                  ${
                    coverage.unseenCount > 0 && onPracticeUnseen
                      ? `<button type="button" class="btn btn--secondary btn--sm" id="btn-practice-unseen">Latih ${coverage.unseenCount} Soal Baru &rarr;</button>`
                      : `<span class="tag tag--pass">Seluruh Bank Soal Telah Dijawab</span>`
                  }
                </div>
              </div>
            `
                : ''
            }
          </section>
        </div>

        <div class="analytics-stack">
          ${recoHtml}

          <section class="panel-card" aria-labelledby="mastery-panel-heading">
            <div class="panel-card__header" style="margin-bottom: var(--space-3);">
              <h2 class="panel-card__title" id="mastery-panel-heading">Evaluasi Penguasaan Sub-Materi</h2>
            </div>
            <div id="progress-mastery-box"></div>
          </section>
        </div>
      </div>

      <section class="panel-card" aria-labelledby="history-table-heading">
        <div class="panel-card__header">
          <h2 class="panel-card__title" id="history-table-heading">Daftar Riwayat Simulasi &amp; Latihan</h2>
          <span class="section-header__meta">${attempts.length} percobaan tersimpan di browser</span>
        </div>

        <div class="table-scroll history-desktop-only">
          <table class="history-table">
            <thead>
              <tr>
                <th>Waktu Selesai</th>
                <th class="history-table__pkg-col">Paket Latihan</th>
                <th>TWK</th>
                <th>TIU</th>
                <th>TKP</th>
                <th>Total Skor</th>
                <th>Status Ambang</th>
                <th>Tindakan</th>
              </tr>
            </thead>
            <tbody>
              ${historyRowsHtml}
            </tbody>
          </table>
        </div>

        <div class="history-cards history-mobile-only">
          ${historyCardsHtml}
        </div>
      </section>
    `
    }
  `;

  container.querySelector('#btn-export-progress')?.addEventListener('click', onExportJson);

  const importInput = container.querySelector('#input-import-progress');
  if (importInput) {
    importInput.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (file) {
        onImportJsonFile(file);
        importInput.value = '';
      }
    });
  }

  container.querySelector('#btn-reset-progress')?.addEventListener('click', onResetAllAttempts);
  container.querySelector('#btn-empty-start-exam')?.addEventListener('click', onStartFirstExam);

  if (attempts.length > 0) {
    const chartBox = container.querySelector('#progress-trend-chart-box');
    const masteryBox = container.querySelector('#progress-mastery-box');
    const streakBox = container.querySelector('#progress-streak-box');

    renderScoreTrendChart(chartBox, analytics.trendSeries, activeChartMetric, formationId, {
      targetScore: settings.targetScore ?? null
    });
    renderSubtopicMastery(masteryBox, analytics.subtopicMastery, {
      allSubtopics,
      onPracticeSubtopic,
      onOpenLearnModule
    });
    renderPracticeStreak(streakBox, streak);

    container.querySelectorAll('[data-chart-metric]').forEach((tabBtn) => {
      tabBtn.addEventListener('click', () => {
        activeChartMetric = tabBtn.getAttribute('data-chart-metric');
        container.querySelectorAll('[data-chart-metric]').forEach((b) => {
          b.setAttribute('aria-selected', String(b === tabBtn));
        });
        renderScoreTrendChart(chartBox, analytics.trendSeries, activeChartMetric, formationId, {
          targetScore: settings.targetScore ?? null
        });
      });
    });

    if (onPracticeSubtopic) {
      container.querySelectorAll('.reco-panel [data-practice-cat]').forEach((btn) => {
        btn.addEventListener('click', () => {
          onPracticeSubtopic(
            btn.getAttribute('data-practice-cat'),
            btn.getAttribute('data-practice-sub')
          );
        });
      });
    }

    container.querySelector('#btn-practice-unseen')?.addEventListener('click', () => {
      if (onPracticeUnseen) onPracticeUnseen(coverage.unseenIds);
    });

    container.querySelectorAll('[data-open-attempt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        onOpenAttemptReview(btn.getAttribute('data-open-attempt'));
      });
    });

    container.querySelectorAll('[data-delete-attempt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        onDeleteAttempt(btn.getAttribute('data-delete-attempt'));
      });
    });
  }
}
