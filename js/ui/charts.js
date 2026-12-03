import { FORMATION_PROFILES } from '../config.js';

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
 * Mengambil seri titik untuk mode metrik tertentu ('TOTAL' | 'TWK' | 'TIU' | 'TKP')
 * Jika paket ujian bukan 110 soal penuh (mis. Sprint), nilai dinormalisasi ke skala standar BKN
 * agar grafik tetap sebanding dengan garis ambang batas resmi, sambil menampilkan skor asli di keterangan.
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

  // Default: TOTAL (skala 0-550)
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

  const minReference =
    formation.minTotal ||
    (formation.thresholds.TWK + formation.thresholds.TIU + formation.thresholds.TKP) ||
    311;

  return {
    points: pts,
    maxY: 550,
    threshold: minReference,
    thresholdLabel: `Total Ambang Minimal (${minReference})`
  };
}

/**
 * Merender grafik SVG tren nilai yang responsif dan interaktif
 */
export function renderScoreTrendChart(container, trendSeries, metric = 'TOTAL', formationId = 'umum') {
  const { points, maxY, threshold, thresholdLabel } = extractMetricPoints(
    trendSeries,
    metric,
    formationId
  );

  if (points.length === 0) {
    container.innerHTML = `
      <div class="empty-state" style="padding: 2rem 1rem;">
        <p class="empty-state__desc" style="margin-bottom:0;">
          Belum ada data ujian untuk kategori <strong>${escapeHtml(metric)}</strong>. Selesaikan minimal satu latihan untuk melihat kurva perkembangan nilai.
        </p>
      </div>
    `;
    return;
  }

  const width = 680;
  const height = 260;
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
        <line x1="${padLeft}" y1="${y}" x2="${width - padRight}" y2="${y}" stroke="#E4E1D8" stroke-width="1" />
        <text x="${padLeft - 8}" y="${y + 4}" text-anchor="end" font-size="11.5" font-family="JetBrains Mono, monospace" fill="#64748B">${tick}</text>
      `;
    })
    .join('');

  const xLabelsStep = Math.max(1, Math.ceil(coords.length / 7));
  const pointsSvg = coords
    .map((c, idx) => {
      const showXLabel = idx % xLabelsStep === 0 || idx === coords.length - 1;
      const dotColor = c.passed ? '#0F766E' : '#BE123C';
      let xAnchor = 'middle';
      if (coords.length > 1 && idx === 0) xAnchor = 'start';
      if (coords.length > 1 && idx === coords.length - 1) xAnchor = 'end';
      return `
        <g class="chart-point-group" data-idx="${idx}" tabindex="0" role="button" aria-label="Ujian ke-${c.seq}: ${escapeHtml(c.rawLabel)}" style="cursor:pointer;">
          <circle cx="${c.x}" cy="${c.y}" r="12" fill="transparent" />
          <circle cx="${c.x}" cy="${c.y}" r="5.5" fill="#FFFFFF" stroke="${dotColor}" stroke-width="2.5" />
          <text x="${c.x}" y="${c.y - 10}" text-anchor="middle" font-size="11.5" font-weight="700" font-family="JetBrains Mono, monospace" fill="#14213D">${c.value}</text>
          ${
            showXLabel
              ? `<text x="${c.x}" y="${height - 12}" text-anchor="${xAnchor}" font-size="11" font-family="JetBrains Mono, monospace" fill="#64748B">#${c.seq} (${escapeHtml(c.dateLabel)})</text>`
              : ''
          }
        </g>
      `;
    })
    .join('');

  const latest = coords[coords.length - 1];

  container.innerHTML = `
    <div class="svg-chart-wrap">
      <svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Grafik tren perkembangan nilai ujian CPNS">
        <defs>
          <linearGradient id="trendAreaFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#0F766E" stop-opacity="0.18" />
            <stop offset="100%" stop-color="#0F766E" stop-opacity="0.01" />
          </linearGradient>
        </defs>
        ${gridLinesSvg}
        ${
          threshold > 0
            ? `
          <line x1="${padLeft}" y1="${thresholdY}" x2="${width - padRight}" y2="${thresholdY}" stroke="#B45309" stroke-width="1.5" stroke-dasharray="5,4" />
          <text x="${width - padRight - 4}" y="${Math.max(14, thresholdY - 6)}" text-anchor="end" font-size="11" font-weight="600" fill="#B45309">${escapeHtml(thresholdLabel)}</text>
        `
            : ''
        }
        ${areaPath ? `<path d="${areaPath}" fill="url(#trendAreaFill)" />` : ''}
        ${
          coords.length > 1
            ? `<polyline fill="none" stroke="#0F766E" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" points="${polylinePoints}" />`
            : ''
        }
        ${pointsSvg}
      </svg>
    </div>
    <div class="chart-tooltip" id="trend-chart-caption">
      Ujian #${latest.seq} (${escapeHtml(latest.dateLabel)}) • ${escapeHtml(latest.packageTitle)} — Skor: <strong>${escapeHtml(latest.rawLabel)}</strong> (${latest.passed ? 'Memenuhi Ambang' : 'Di Bawah Ambang'})
    </div>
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
 * Merender daftar bar penguasaan per sub-materi (diurutkan dari yang perlu peningkatan)
 */
export function renderSubtopicMastery(container, subtopicMastery = []) {
  if (!subtopicMastery || subtopicMastery.length === 0) {
    container.innerHTML = `
      <div class="empty-state" style="padding: 2rem 1rem;">
        <p class="empty-state__desc" style="margin-bottom:0;">
          Peta penguasaan sub-materi akan muncul setelah Anda menyelesaikan latihan soal.
        </p>
      </div>
    `;
    return;
  }

  const rowsHtml = subtopicMastery
    .slice(0, 10)
    .map((item) => {
      const isWeak = item.pct < 60;
      const fillWidth = item.pct <= 0 ? 0 : Math.max(4, item.pct);
      return `
        <div class="topic-row">
          <div class="topic-row__meta">
            <span><strong>${escapeHtml(item.category)}</strong> • ${escapeHtml(item.subtopic)}</span>
            <span class="mono-num">${item.pct}% (${item.earned}/${item.max} poin)</span>
          </div>
          <div class="progress-bar-track">
            <div class="progress-bar-fill ${isWeak ? 'progress-bar-fill--fail' : ''}" style="width: ${fillWidth}%;"></div>
          </div>
        </div>
      `;
    })
    .join('');

  container.innerHTML = `
    <p style="font-size: var(--text-xs); color: var(--ink-muted); margin-bottom: var(--space-3);">
      Diurutkan dari topik dengan persentase poin terendah agar Anda tahu fokus belajar berikutnya:
    </p>
    <div class="topic-list">
      ${rowsHtml}
    </div>
  `;
}
