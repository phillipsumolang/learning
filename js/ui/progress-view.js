import { computeProgressAnalytics } from '../engine/scoring.js';
import { renderScoreTrendChart, renderSubtopicMastery } from './charts.js';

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

export function renderProgressView(
  container,
  attempts,
  formationId,
  {
    onOpenAttemptReview,
    onDeleteAttempt,
    onExportJson,
    onImportJsonFile,
    onResetAllAttempts,
    onStartFirstExam
  }
) {
  const analytics = computeProgressAnalytics(attempts);
  let activeChartMetric = 'TOTAL';

  const bestScoreDisplay =
    analytics.bestFullScore !== null
      ? `${analytics.bestFullScore} / 550`
      : analytics.totalAttempts > 0
      ? `${analytics.bestPercentage}%`
      : '—';

  const bestScoreHint =
    analytics.bestFullScore !== null
      ? `Rata-rata simulasi penuh: ${analytics.avgFullScore} poin`
      : analytics.totalAttempts > 0
      ? 'Capaian tertinggi latihan paket/subtes'
      : 'Belum ada riwayat ujian';

  let deltaDisplay = '—';
  let deltaHint = 'Butuh minimal 2 percobaan untuk melihat selisih';
  if (analytics.latestDelta !== null) {
    const sign = analytics.latestDelta > 0 ? '+' : '';
    const unit = analytics.fullAttemptsCount >= 2 ? ' poin' : '%';
    deltaDisplay = `${sign}${analytics.latestDelta}${unit}`;
    deltaHint =
      analytics.latestDelta >= 0
        ? 'Perkembangan positif dibanding ujian sebelumnya'
        : 'Perlu evaluasi pada subtes yang turun';
  }

  container.innerHTML = `
    <div class="page-intro">
      <div class="page-intro__content">
        <h1 class="page-intro__title">Progress &amp; Riwayat Nilai Ujian</h1>
        <p class="page-intro__desc">
          Pantau perkembangan skor TWK, TIU, dan TKP setiap selesai mengerjakan simulasi, identifikasi topik terlemah, dan buka kembali pembahasan ujian sebelumnya.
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
        <span class="metric-card__hint">${analytics.totalQuestionsAnswered} soal telah dikerjakan</span>
      </div>
      <div class="metric-card">
        <span class="metric-card__label">Skor Terbaik</span>
        <span class="metric-card__value">${bestScoreDisplay}</span>
        <span class="metric-card__hint">${escapeHtml(bestScoreHint)}</span>
      </div>
      <div class="metric-card">
        <span class="metric-card__label">Perubahan Terakhir</span>
        <span class="metric-card__value">${deltaDisplay}</span>
        <span class="metric-card__hint">${escapeHtml(deltaHint)}</span>
      </div>
      <div class="metric-card">
        <span class="metric-card__label">Rasio Lulus Ambang</span>
        <span class="metric-card__value">${analytics.passRate}%</span>
        <span class="metric-card__hint">${analytics.passCount} dari ${analytics.totalAttempts} percobaan memenuhi syarat</span>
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

        <section class="panel-card" aria-labelledby="mastery-panel-heading">
          <div class="panel-card__header">
            <h2 class="panel-card__title" id="mastery-panel-heading">Evaluasi Penguasaan Sub-Materi</h2>
          </div>
          <div id="progress-mastery-box"></div>
        </section>
      </div>

      <section class="panel-card" aria-labelledby="history-table-heading">
        <div class="panel-card__header">
          <h2 class="panel-card__title" id="history-table-heading">Daftar Riwayat Simulasi &amp; Latihan</h2>
          <span class="section-header__meta">${attempts.length} percobaan tersimpan di browser</span>
        </div>

        <div class="table-scroll">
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
              ${attempts
                .map((item) => {
                  const twkText = item.subtests?.TWK?.active ? `${item.subtests.TWK.score}` : '—';
                  const tiuText = item.subtests?.TIU?.active ? `${item.subtests.TIU.score}` : '—';
                  const tkpText = item.subtests?.TKP?.active ? `${item.subtests.TKP.score}` : '—';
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
                      <td>
                        <span class="tag ${item.passedOverall ? 'tag--pass' : 'tag--fail'}">
                          ${item.passedOverall ? 'Lulus' : 'Belum Lulus'}
                        </span>
                      </td>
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
                .join('')}
            </tbody>
          </table>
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

    renderScoreTrendChart(chartBox, analytics.trendSeries, activeChartMetric, formationId);
    renderSubtopicMastery(masteryBox, analytics.subtopicMastery);

    container.querySelectorAll('[data-chart-metric]').forEach((tabBtn) => {
      tabBtn.addEventListener('click', () => {
        activeChartMetric = tabBtn.getAttribute('data-chart-metric');
        container.querySelectorAll('[data-chart-metric]').forEach((b) => {
          b.setAttribute('aria-selected', String(b === tabBtn));
        });
        renderScoreTrendChart(chartBox, analytics.trendSeries, activeChartMetric, formationId);
      });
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
