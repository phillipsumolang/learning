import { FORMATION_PROFILES } from '../config.js';
import { buildFullSubtopicCatalog } from '../engine/insights.js';
import { getTrickModulesForSubtopic } from '../data/math-tricks.js';

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatShortDate(iso) {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short' });
  } catch {
    return '-';
  }
}

/**
 * Mengambil seri titik untuk mode metrik tertentu ('TOTAL' | 'TWK' | 'TIU' | 'TKP').
 * Paket non-110 (mis. Sprint 30) dinormalisasi ke skala standar BKN agar sebanding dengan
 * garis ambang resmi, sambil tetap menampilkan skor asli pada keterangan.
 */
function extractMetricPoints(trendSeries, metric, formationId = 'umum') {
  const formation = FORMATION_PROFILES[formationId] || FORMATION_PROFILES.umum;

  if (metric === 'TWK') {
    const pts = trendSeries
      .filter((item) => item.twkScore !== null)
      .map((item, idx) => {
        const scaled = item.twkMax === 150
          ? item.twkScore
          : Math.round((item.twkScore / item.twkMax) * 150);
        const passed = item.twkScore >= item.twkThreshold;
        return {
          seq: idx + 1,
          dateLabel: formatShortDate(item.completedAt),
          packageTitle: item.packageTitle,
          value: scaled,
          rawLabel: item.twkMax === 150 ? `${item.twkScore}/150` : `${item.twkScore}/${item.twkMax} (setara ${scaled}/150)`,
          passed
        };
      });
    return {
      points: pts,
      maxY: 150,
      threshold: formation.thresholds.TWK || 65,
      thresholdLabel: `Ambang TWK (${formation.thresholds.TWK || 65})`
    };
  }

  if (metric === 'TIU') {
    const pts = trendSeries
      .filter((item) => item.tiuScore !== null)
      .map((item, idx) => {
        const scaled = item.tiuMax === 175
          ? item.tiuScore
          : Math.round((item.tiuScore / item.tiuMax) * 175);
        const passed = item.tiuScore >= item.tiuThreshold;
        return {
          seq: idx + 1,
          dateLabel: formatShortDate(item.completedAt),
          packageTitle: item.packageTitle,
          value: scaled,
          rawLabel: item.tiuMax === 175 ? `${item.tiuScore}/175` : `${item.tiuScore}/${item.tiuMax} (setara ${scaled}/175)`,
          passed
        };
      });
    return {
      points: pts,
      maxY: 175,
      threshold: formation.thresholds.TIU || 80,
      thresholdLabel: `Ambang TIU (${formation.thresholds.TIU || 80})`
    };
  }

  if (metric === 'TKP') {
    const pts = trendSeries
      .filter((item) => item.tkpScore !== null)
      .map((item, idx) => {
        const scaled = item.tkpMax === 225
          ? item.tkpScore
          : Math.round((item.tkpScore / item.tkpMax) * 225);
        const passed = item.tkpScore >= item.tkpThreshold;
        return {
          seq: idx + 1,
          dateLabel: formatShortDate(item.completedAt),
          packageTitle: item.packageTitle,
          value: scaled,
          rawLabel: item.tkpMax === 225 ? `${item.tkpScore}/225` : `${item.tkpScore}/${item.tkpMax} (setara ${scaled}/225)`,
          passed
        };
      });
    return {
      points: pts,
      maxY: 225,
      threshold: formation.thresholds.TKP || 166,
      thresholdLabel: `Ambang TKP (${formation.thresholds.TKP || 166})`
    };
  }

  // Default: TOTAL (skala 0–550)
  const pts = trendSeries.map((item, idx) => {
    const scaled = item.maxTotalScore === 550
      ? item.totalScore
      : Math.round((item.totalScore / (item.maxTotalScore || 550)) * 550);
    return {
      seq: idx + 1,
      dateLabel: formatShortDate(item.completedAt),
      packageTitle: item.packageTitle,
      value: scaled,
      rawLabel:
        item.maxTotalScore === 550
          ? `${item.totalScore}/550`
          : `${item.totalScore}/${item.maxTotalScore} (setara ${scaled}/550)`,
      passed: item.passedOverall
    };
  });

  const subtestSum =
    (formation.thresholds.TWK || 0) +
    (formation.thresholds.TIU || 0) +
    (formation.thresholds.TKP || 0);
  const hasCumulativeThreshold = Boolean(formation.minTotal);
  const minReference = formation.minTotal || subtestSum || 311;
  const thresholdLabel = hasCumulativeThreshold
    ? `Ambang Kumulatif (${minReference})`
    : `Jumlah Ambang Subtes (${minReference})`;

  return {
    points: pts,
    maxY: 550,
    threshold: minReference,
    thresholdLabel
  };
}

/**
 * Merender grafik SVG tren nilai yang responsif, interaktif, & adaptif tema gelap
 */
export function renderScoreTrendChart(
  container,
  trendSeries,
  metric = 'TOTAL',
  formationId = 'umum',
  { targetScore = null } = {}
) {
  const { points, maxY, threshold, thresholdLabel } = extractMetricPoints(
    trendSeries,
    metric,
    formationId
  );

  if (points.length === 0) {
    container.innerHTML = `
      <div class="empty-state" style="padding: 2rem 1rem;">
        <p class="empty-state__desc" style="margin-bottom:0;">
          Belum ada data simulasi untuk kategori <strong>${escapeHtml(metric)}</strong>. Selesaikan minimal satu paket simulasi untuk melihat kurva perkembangan nilai.
        </p>
      </div>
    `;
    return;
  }

  const width = 680;
  const height = 250;
  const padLeft = 48;
  const padRight = 38;
  const padTop = 26;
  const padBottom = 40;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const toX = (idx) => {
    if (points.length === 1) return padLeft + plotW / 2;
    return padLeft + (idx / (points.length - 1)) * plotW;
  };

  const toY = (val) => {
    const clamped = Math.max(0, Math.min(maxY, val));
    return padTop + plotH - (clamped / maxY) * plotH;
  };

  const yTicks = [0, Math.round(maxY * 0.25), Math.round(maxY * 0.5), Math.round(maxY * 0.75), maxY];
  const thresholdY = toY(threshold);
  const showTargetLine =
    metric === 'TOTAL' && typeof targetScore === 'number' && targetScore > 0 && targetScore <= maxY;
  const targetY = showTargetLine ? toY(targetScore) : null;

  const coords = points.map((pt, i) => ({
    ...pt,
    x: Math.round(toX(i) * 10) / 10,
    y: Math.round(toY(pt.value) * 10) / 10
  }));

  const polylinePoints = coords.map((c) => `${c.x},${c.y}`).join(' ');
  const areaPath =
    coords.length > 1
      ? `M ${coords[0].x} ${padTop + plotH} L ` +
        coords.map((c) => `${c.x} ${c.y}`).join(' L ') +
        ` L ${coords[coords.length - 1].x} ${padTop + plotH} Z`
      : '';

  const gridLinesSvg = yTicks
    .map((tick) => {
      const y = Math.round(toY(tick) * 10) / 10;
      return `
        <line x1="${padLeft}" y1="${y}" x2="${width - padRight}" y2="${y}" stroke="var(--border-subtle)" stroke-width="1" />
        <text x="${padLeft - 8}" y="${y + 4}" text-anchor="end" font-size="11.5" font-family="JetBrains Mono, monospace" fill="var(--ink-muted)">${tick}</text>
      `;
    })
    .join('');

  // Bila baru 1 percobaan, gambar garis referensi halus agar titik awal punya konteks visual
  const singleBaselineSvg =
    coords.length === 1
      ? `<line x1="${padLeft}" y1="${coords[0].y}" x2="${width - padRight}" y2="${coords[0].y}" stroke="var(--accent-primary)" stroke-opacity="0.28" stroke-width="1.5" stroke-dasharray="3,4" />`
      : '';

  const xLabelsStep = Math.max(1, Math.ceil(coords.length / 7));
  const pointsSvg = coords
    .map((c, idx) => {
      const showXLabel = idx % xLabelsStep === 0 || idx === coords.length - 1;
      const dotColor = c.passed ? 'var(--accent-primary)' : 'var(--status-danger)';
      let xAnchor = 'middle';
      if (coords.length > 1 && idx === 0) xAnchor = 'start';
      if (coords.length > 1 && idx === coords.length - 1) xAnchor = 'end';
      const r = coords.length === 1 ? 6.5 : 5.5;
      return `
        <g class="chart-point-group" data-idx="${idx}" tabindex="0" role="button" aria-label="Ujian ke-${c.seq}: ${escapeHtml(c.rawLabel)}" style="cursor:pointer;">
          <circle cx="${c.x}" cy="${c.y}" r="14" fill="transparent" />
          ${coords.length === 1 ? `<circle cx="${c.x}" cy="${c.y}" r="12" fill="${dotColor}" fill-opacity="0.14" />` : ''}
          <circle cx="${c.x}" cy="${c.y}" r="${r}" fill="var(--bg-surface)" stroke="${dotColor}" stroke-width="2.5" />
          <text x="${c.x}" y="${c.y - 11}" text-anchor="middle" font-size="11.5" font-weight="700" font-family="JetBrains Mono, monospace" fill="var(--ink-primary)">${c.value}</text>
          ${
            showXLabel
              ? `<text x="${c.x}" y="${height - 12}" text-anchor="${xAnchor}" font-size="11" font-family="JetBrains Mono, monospace" fill="var(--ink-muted)">#${c.seq} (${escapeHtml(c.dateLabel)})</text>`
              : ''
          }
        </g>
      `;
    })
    .join('');

  const latest = coords[coords.length - 1];
  const singleNoteHtml =
    coords.length === 1
      ? `<div class="chart-single-note">Titik awal tercatat. Selesaikan <strong>1 simulasi lagi</strong> untuk melihat arah kurva kenaikan skor Anda.</div>`
      : '';

  container.innerHTML = `
    <div class="svg-chart-wrap">
      <svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Grafik tren perkembangan nilai ujian CPNS">
        <defs>
          <linearGradient id="trendAreaFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--accent-primary)" stop-opacity="0.2" />
            <stop offset="100%" stop-color="var(--accent-primary)" stop-opacity="0.01" />
          </linearGradient>
        </defs>
        ${gridLinesSvg}
        ${
          threshold > 0
            ? `
          <line x1="${padLeft}" y1="${thresholdY}" x2="${width - padRight}" y2="${thresholdY}" stroke="var(--status-flag)" stroke-width="1.5" stroke-dasharray="5,4" />
          <text x="${width - padRight - 4}" y="${Math.max(14, thresholdY - 6)}" text-anchor="end" font-size="11" font-weight="600" fill="var(--status-flag)">${escapeHtml(thresholdLabel)}</text>
        `
            : ''
        }
        ${
          showTargetLine
            ? `
          <line x1="${padLeft}" y1="${targetY}" x2="${width - padRight}" y2="${targetY}" stroke="var(--status-info)" stroke-width="1.5" stroke-dasharray="3,3" />
          <text x="${padLeft + 4}" y="${Math.max(14, targetY - 6)}" text-anchor="start" font-size="11" font-weight="600" fill="var(--status-info)">Target Anda (${targetScore})</text>
        `
            : ''
        }
        ${singleBaselineSvg}
        ${areaPath ? `<path d="${areaPath}" fill="url(#trendAreaFill)" />` : ''}
        ${
          coords.length > 1
            ? `<polyline fill="none" stroke="var(--accent-primary)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" points="${polylinePoints}" />`
            : ''
        }
        ${pointsSvg}
      </svg>
    </div>
    <div class="chart-tooltip" id="trend-chart-caption">
      Ujian #${latest.seq} (${escapeHtml(latest.dateLabel)}) • ${escapeHtml(latest.packageTitle)} — Skor: <strong>${escapeHtml(latest.rawLabel)}</strong> (${latest.passed ? 'Memenuhi Ambang' : 'Di Bawah Ambang'})
    </div>
    ${singleNoteHtml}
  `;

  const captionEl = container.querySelector('#trend-chart-caption');
  container.querySelectorAll('.chart-point-group').forEach((node) => {
    const showDetail = () => {
      const i = Number(node.getAttribute('data-idx'));
      const item = coords[i];
      if (!item || !captionEl) return;
      captionEl.innerHTML = `Ujian #${item.seq} (${escapeHtml(item.dateLabel)}) • ${escapeHtml(item.packageTitle)} — Skor: <strong>${escapeHtml(item.rawLabel)}</strong> (${item.passed ? 'Memenuhi Ambang' : 'Di Bawah Ambang'})`;
    };
    node.addEventListener('mouseenter', showDetail);
    node.addEventListener('focus', showDetail);
    node.addEventListener('click', showDetail);
  });
}

/**
 * A4: Peta penguasaan seluruh sub-materi lengkap dengan tab per subtes,
 * label status (Lemah / Cukup / Kuat / Belum diuji), dan tombol "Latih".
 */
export function renderSubtopicMastery(
  container,
  subtopicMastery = [],
  { allSubtopics = [], onPracticeSubtopic = null, onOpenLearnModule = null } = {}
) {
  const catalog =
    allSubtopics.length > 0
      ? buildFullSubtopicCatalog(allSubtopics, subtopicMastery)
      : subtopicMastery.map((m) => ({
          ...m,
          status: m.pct < 60 ? 'weak' : m.pct < 80 ? 'ok' : 'strong'
        }));

  if (catalog.length === 0) {
    container.innerHTML = `
      <div class="empty-state" style="padding: 2rem 1rem;">
        <p class="empty-state__desc" style="margin-bottom:0;">
          Peta penguasaan sub-materi akan muncul setelah Anda menyelesaikan latihan soal.
        </p>
      </div>
    `;
    return;
  }

  let activeTab = 'ALL'; // 'ALL' | 'TWK' | 'TIU' | 'TKP'

  const statusOrder = { weak: 0, ok: 1, untested: 2, strong: 3 };
  const statusLabel = {
    weak: 'Perlu Fokus',
    ok: 'Cukup',
    strong: 'Kuat',
    untested: 'Belum Diuji'
  };
  const statusTagClass = {
    weak: 'tag--fail',
    ok: 'tag--warn',
    strong: 'tag--pass',
    untested: 'tag--neutral'
  };

  const counts = {
    weak: catalog.filter((c) => c.status === 'weak').length,
    ok: catalog.filter((c) => c.status === 'ok').length,
    strong: catalog.filter((c) => c.status === 'strong').length,
    untested: catalog.filter((c) => c.status === 'untested').length
  };

  const render = () => {
    const visible = catalog
      .filter((item) => activeTab === 'ALL' || item.category === activeTab)
      .sort((a, b) => {
        if (statusOrder[a.status] !== statusOrder[b.status]) {
          return statusOrder[a.status] - statusOrder[b.status];
        }
        return (a.pct ?? 999) - (b.pct ?? 999);
      });

    const rowsHtml = visible
      .map((item) => {
        const isUntested = item.status === 'untested';
        const fillWidth = isUntested || item.pct <= 0 ? 0 : Math.max(4, item.pct);
        const fillClass =
          item.status === 'weak'
            ? 'progress-bar-fill--fail'
            : item.status === 'ok'
            ? 'progress-bar-fill--warn'
            : '';

        const scoreText = isUntested
          ? `${item.bankCount || 0} soal tersedia`
          : `${item.pct}% (${item.earned}/${item.max})`;

        const trickMod =
          onOpenLearnModule && item.category === 'TIU'
            ? getTrickModulesForSubtopic(item.subtopic)[0] || null
            : null;

        return `
          <div class="topic-row">
            <div class="topic-row__meta">
              <div class="topic-row__title">
                <span class="tag tag--neutral topic-row__cat">${escapeHtml(item.category)}</span>
                <span>${escapeHtml(item.subtopic)}</span>
              </div>
              <div class="topic-row__right">
                <span class="tag ${statusTagClass[item.status]}">${statusLabel[item.status]}</span>
                <span class="mono-num topic-row__score">${escapeHtml(scoreText)}</span>
                ${
                  trickMod
                    ? `<button type="button" class="btn btn--ghost btn--xs" data-open-trick="${escapeHtml(trickMod.id)}" title="Pelajari trik cepat: ${escapeHtml(trickMod.title)}">Trik</button>`
                    : ''
                }
                ${
                  onPracticeSubtopic
                    ? `<button type="button" class="btn btn--secondary btn--xs" data-practice-cat="${escapeHtml(item.category)}" data-practice-sub="${escapeHtml(item.subtopic)}">Latih</button>`
                    : ''
                }
              </div>
            </div>
            <div class="progress-bar-track">
              <div class="progress-bar-fill ${fillClass}" style="width: ${fillWidth}%;"></div>
            </div>
          </div>
        `;
      })
      .join('');

    container.innerHTML = `
      <div class="mastery-summary-pills">
        <span class="tag tag--fail">${counts.weak} Perlu Fokus (&lt;60%)</span>
        <span class="tag tag--warn">${counts.ok} Cukup (60–79%)</span>
        <span class="tag tag--pass">${counts.strong} Kuat (&ge;80%)</span>
        ${counts.untested > 0 ? `<span class="tag tag--neutral">${counts.untested} Belum Diuji</span>` : ''}
      </div>

      <div class="chart-tabs mastery-tabs" role="tablist" aria-label="Filter Kategori Sub-Materi">
        ${['ALL', 'TWK', 'TIU', 'TKP']
          .map(
            (tab) =>
              `<button type="button" role="tab" data-mastery-tab="${tab}" aria-selected="${tab === activeTab}">${tab === 'ALL' ? `Semua (${catalog.length})` : tab}</button>`
          )
          .join('')}
      </div>

      <div class="topic-list topic-list--scrollable">
        ${rowsHtml}
      </div>
    `;

    container.querySelectorAll('[data-mastery-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTab = btn.getAttribute('data-mastery-tab');
        render();
      });
    });

    if (onOpenLearnModule) {
      container.querySelectorAll('[data-open-trick]').forEach((btn) => {
        btn.addEventListener('click', () => {
          onOpenLearnModule(btn.getAttribute('data-open-trick'));
        });
      });
    }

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
  };

  render();
}

/**
 * C2: Merender kalender konsistensi latihan (heatmap 8 minggu + streak harian)
 */
export function renderPracticeStreak(container, streak) {
  if (!container || !streak) return;

  const dayNames = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
  const cellsHtml = streak.cells
    .map((cell) => {
      let levelClass = 'streak-cell--0';
      if (cell.isFuture) levelClass = 'streak-cell--future';
      else if (cell.count >= 3) levelClass = 'streak-cell--3';
      else if (cell.count === 2) levelClass = 'streak-cell--2';
      else if (cell.count === 1) levelClass = 'streak-cell--1';

      const todayClass = cell.isToday ? 'streak-cell--today' : '';
      const tip = cell.isFuture
        ? cell.label
        : cell.count > 0
        ? `${cell.label}: ${cell.count} latihan selesai`
        : `${cell.label}: belum latihan`;

      return `<span class="streak-cell ${levelClass} ${todayClass}" title="${escapeHtml(tip)}" aria-label="${escapeHtml(tip)}"></span>`;
    })
    .join('');

  container.innerHTML = `
    <div class="streak-stats">
      <div>
        <span class="streak-stats__num mono-num">${streak.currentStreak} hari</span>
        <span class="streak-stats__lbl">Beruntun saat ini</span>
      </div>
      <div>
        <span class="streak-stats__num mono-num">${streak.longestStreak} hari</span>
        <span class="streak-stats__lbl">Rekor terpanjang</span>
      </div>
      <div>
        <span class="streak-stats__num mono-num">${streak.activeDaysTotal} hari</span>
        <span class="streak-stats__lbl">Total hari aktif</span>
      </div>
    </div>

    <div class="streak-heatmap-wrap">
      <div class="streak-day-labels" aria-hidden="true">
        ${dayNames.map((d) => `<span>${d}</span>`).join('')}
      </div>
      <div class="streak-grid" style="--streak-weeks: ${streak.weeks};" role="group" aria-label="Aktivitas latihan ${streak.weeks} minggu terakhir">
        ${cellsHtml}
      </div>
    </div>

    <div class="streak-legend">
      <span>Aktivitas ${streak.weeks} minggu terakhir</span>
      <span class="streak-legend__scale">
        <span>0</span>
        <i class="streak-cell streak-cell--0"></i>
        <i class="streak-cell streak-cell--1"></i>
        <i class="streak-cell streak-cell--2"></i>
        <i class="streak-cell streak-cell--3"></i>
        <span>3+</span>
      </span>
    </div>
  `;
}
