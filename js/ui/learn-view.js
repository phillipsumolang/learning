import { MATH_TRICK_MODULES, getTrickModuleById } from '../data/math-tricks.js';
import { DRILL_MODES, generateDrillSet } from '../engine/math-drill.js';

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getDefaultDrillModeForModule(moduleId) {
  if (moduleId === 'pecahan-istimewa') return 'cancellation';
  if (
    moduleId === 'deret-huruf-ejoty' ||
    moduleId === 'perbandingan-kerja' ||
    moduleId === 'hitung-cepat-satuan' ||
    moduleId === 'persentase-aritmetika-sosial'
  ) {
    return 'patterns';
  }
  return 'mixed';
}

export function renderLearnView(
  container,
  {
    initialModuleId = null,
    initialTab = 'modules',
    learnProgress = { completedModuleIds: [], drillBest: {} },
    onSelectModuleUrl,
    onToggleComplete,
    onRecordDrillBest,
    onPracticeSubtopic,
    notify
  }
) {
  let activeTab = initialTab === 'drill' ? 'drill' : 'modules';
  let activeModuleId = getTrickModuleById(initialModuleId || MATH_TRICK_MODULES[0].id).id;
  let searchQuery = '';
  let maskCheatValues = false;
  let revealedCells = new Set();
  // Map exampleIndex -> number of visible steps (null = semua langkah terbuka)
  let stepRevealState = new Map();
  let progressState = {
    completedModuleIds: [...(learnProgress.completedModuleIds || [])],
    drillBest: { ...(learnProgress.drillBest || {}) }
  };

  // State Mini-Drill
  let drillMode = 'fractions';
  let drillState = null; // { mode, questions, idx, score, answered, selectedIdx, startedAtMs, elapsedMs, finished }
  let drillTimerId = null;

  const stopDrillTimer = () => {
    if (drillTimerId) {
      clearInterval(drillTimerId);
      drillTimerId = null;
    }
  };

  const cleanupObserver = () => {
    if (!container.isConnected || container.hidden) {
      stopDrillTimer();
    }
  };

  const startDrillRound = (modeId) => {
    stopDrillTimer();
    drillMode = modeId || drillMode;
    const questions = generateDrillSet(drillMode, 10);
    drillState = {
      mode: drillMode,
      questions,
      idx: 0,
      score: 0,
      answered: false,
      selectedIdx: null,
      startedAtMs: Date.now(),
      elapsedMs: 0,
      finished: false,
      isNewRecord: false
    };
    activeTab = 'drill';
    render();
    drillTimerId = setInterval(() => {
      cleanupObserver();
      if (!drillState || drillState.finished) {
        stopDrillTimer();
        return;
      }
      const clockEl = container.querySelector('#drill-live-clock');
      if (clockEl) {
        const sec = ((Date.now() - drillState.startedAtMs) / 1000).toFixed(1).replace('.', ',');
        clockEl.textContent = `${sec} dtk`;
      }
    }, 100);
  };

  const renderModuleReaderHtml = (mod) => {
    const isCompleted = progressState.completedModuleIds.includes(mod.id);
    const modIndex = MATH_TRICK_MODULES.findIndex((m) => m.id === mod.id);
    const prevMod = modIndex > 0 ? MATH_TRICK_MODULES[modIndex - 1] : null;
    const nextMod =
      modIndex >= 0 && modIndex < MATH_TRICK_MODULES.length - 1
        ? MATH_TRICK_MODULES[modIndex + 1]
        : null;

    const rulesHtml = mod.rules
      .map(
        (r) => `
        <div class="trick-rule-card">
          <div class="trick-rule-card__title">${escapeHtml(r.title)}</div>
          <p class="trick-rule-card__text">${escapeHtml(r.text)}</p>
        </div>
      `
      )
      .join('');

    const tablesHtml = (mod.cheatTables || [])
      .map(
        (tbl, tIdx) => `
        <div class="cheat-table-block">
          <div class="cheat-table-block__head">
            <h3 class="cheat-table-block__title">${escapeHtml(tbl.title)}</h3>
          </div>
          <div class="table-scroll">
            <table class="cheat-table">
              <thead>
                <tr>
                  <th>Bentuk / Rumus</th>
                  <th>Nilai / Pola Cepat</th>
                  <th>Persen / Contoh</th>
                  <th>Catatan Trik</th>
                </tr>
              </thead>
              <tbody>
                ${tbl.rows
                  .map((row, rIdx) => {
                    const cellIdA = `${mod.id}-${tIdx}-${rIdx}-a`;
                    const cellIdB = `${mod.id}-${tIdx}-${rIdx}-b`;
                    const isHiddenA = maskCheatValues && !revealedCells.has(cellIdA);
                    const isHiddenB = maskCheatValues && !revealedCells.has(cellIdB);
                    return `
                      <tr>
                        <td class="cheat-table__expr">${row.exprHtml}</td>
                        <td class="mono-num">
                          ${
                            isHiddenA
                              ? `<button type="button" class="mask-chip" data-reveal-cell="${cellIdA}">Klik untuk cek</button>`
                              : `<span class="${maskCheatValues ? 'mask-revealed' : ''}" ${maskCheatValues ? `data-reveal-cell="${cellIdA}" role="button" tabindex="0"` : ''}>${row.decimal}</span>`
                          }
                        </td>
                        <td class="mono-num">
                          ${
                            isHiddenB
                              ? `<button type="button" class="mask-chip" data-reveal-cell="${cellIdB}">Klik untuk cek</button>`
                              : `<span class="${maskCheatValues ? 'mask-revealed' : ''}" ${maskCheatValues ? `data-reveal-cell="${cellIdB}" role="button" tabindex="0"` : ''}>${row.percent}</span>`
                          }
                        </td>
                        <td style="color: var(--ink-secondary); font-size: var(--text-xs);">${escapeHtml(row.note)}</td>
                      </tr>
                    `;
                  })
                  .join('')}
              </tbody>
            </table>
          </div>
        </div>
      `
      )
      .join('');

    const examplesHtml = (mod.workedExamples || [])
      .map((ex, exIdx) => {
        const key = `${mod.id}::${exIdx}`;
        const totalSteps = ex.steps.length;
        const visibleCount = stepRevealState.has(key) ? stepRevealState.get(key) : totalSteps;
        const isStepMode = visibleCount < totalSteps;

        const stepsHtml = ex.steps
          .slice(0, visibleCount)
          .map(
            (st, sIdx) => `
            <div class="worked-step">
              <div class="worked-step__label">
                <span class="worked-step__badge mono-num">${sIdx + 1}</span>
                <span>${escapeHtml(st.label)}</span>
              </div>
              <div class="math-expr worked-step__expr">${st.exprHtml}</div>
              <p class="worked-step__note">${escapeHtml(st.note)}</p>
            </div>
          `
          )
          .join('');

        return `
          <article class="worked-card">
            <div class="worked-card__head">
              <h3 class="worked-card__title">${escapeHtml(ex.title)}</h3>
              <div class="worked-card__controls">
                ${
                  isStepMode
                    ? `<button type="button" class="btn btn--primary btn--xs" data-ex-next="${exIdx}">Langkah Berikutnya (${visibleCount}/${totalSteps})</button>
                       <button type="button" class="btn btn--ghost btn--xs" data-ex-all="${exIdx}">Buka Semua</button>`
                    : `<button type="button" class="btn btn--secondary btn--xs" data-ex-quiz="${exIdx}">Uji Langkah 1 per 1</button>`
                }
              </div>
            </div>

            <div class="worked-card__problem">
              <div class="worked-card__problem-label">SOAL</div>
              <div class="math-expr math-expr--lg">${ex.problemHtml}</div>
            </div>

            <div class="worked-compare">
              <span class="worked-compare__slow">Cara Biasa: ${escapeHtml(ex.ordinaryTime)}</span>
              <span class="worked-compare__fast">Trik Olimpiade: ${escapeHtml(ex.olympiadTime)}</span>
            </div>

            <div class="worked-steps-list">
              ${
                stepsHtml ||
                `<p class="worked-steps-empty">Coba kerjakan dulu di kepala atau kertas, lalu tekan <strong>Langkah Berikutnya</strong> untuk melihat trik coretnya!</p>`
              }
            </div>

            ${
              visibleCount >= totalSteps
                ? `<div class="worked-card__answer">Hasil Akhir: <strong class="mono-num">${escapeHtml(ex.finalAnswer)}</strong></div>`
                : ''
            }
          </article>
        `;
      })
      .join('');

    const primarySubtopic = mod.relatedSubtopics?.[0] || 'Numerik - Berhitung';

    return `
      <article class="panel-card learn-reader">
        <div class="learn-reader__top">
          <div>
            <div class="package-card__badges" style="margin-bottom: var(--space-2);">
              <span class="tag tag--${escapeHtml(mod.badgeVariant || 'primary')}">${escapeHtml(mod.badge)}</span>
              <span class="tag tag--neutral">${escapeHtml(mod.category)}</span>
              <span class="tag tag--pass">${escapeHtml(mod.timeSaved)}</span>
              <span class="tag tag--neutral">~${mod.estMinutes} menit baca</span>
            </div>
            <h2 class="learn-reader__title">${escapeHtml(mod.title)}</h2>
            <p class="learn-reader__summary">${escapeHtml(mod.summary)}</p>
          </div>
          <button
            type="button"
            class="btn ${isCompleted ? 'btn--primary' : 'btn--secondary'} btn--sm"
            id="btn-toggle-mod-complete"
          >
            ${isCompleted ? '✓ Sudah Dipelajari' : 'Tandai Selesai'}
          </button>
        </div>

        <section class="learn-section" aria-label="Aturan Kunci Olimpiade">
          <h3 class="learn-section__heading">Kunci Trik Cepat</h3>
          <div class="trick-rules-grid">
            ${rulesHtml}
          </div>
        </section>

        ${
          mod.cheatTables?.length
            ? `
          <section class="learn-section" aria-label="Tabel Hafalan Cepat">
            <div class="learn-section__head-row">
              <h3 class="learn-section__heading" style="margin-bottom:0;">Tabel Sakti &amp; Uji Hafalan</h3>
              <button
                type="button"
                class="btn ${maskCheatValues ? 'btn--primary' : 'btn--secondary'} btn--sm"
                id="btn-toggle-mask"
                aria-pressed="${maskCheatValues}"
              >
                ${maskCheatValues ? 'Mode Uji Hafalan: AKTIF (Tampilkan Semua)' : 'Aktifkan Mode Uji Hafalan'}
              </button>
            </div>
            ${
              maskCheatValues
                ? `<p class="panel-subdesc" style="margin-top: var(--space-2);">Nilai desimal/rumus disembunyikan. Sebutkan jawabannya di kepala, lalu klik tiap tombol untuk mengecek!</p>`
                : ''
            }
            ${tablesHtml}
          </section>
        `
            : ''
        }

        <section class="learn-section" aria-label="Contoh Soal dan Langkah Coret">
          <h3 class="learn-section__heading">Papan Coretan: Contoh Soal Bertahap</h3>
          <div class="worked-list">
            ${examplesHtml}
          </div>
        </section>

        <div class="learn-reader__footer">
          <div class="learn-reader__nav">
            ${
              prevMod
                ? `<button type="button" class="btn btn--ghost btn--sm" data-select-module="${escapeHtml(prevMod.id)}">&larr; ${escapeHtml(prevMod.title)}</button>`
                : `<span></span>`
            }
            ${
              nextMod
                ? `<button type="button" class="btn btn--ghost btn--sm" data-select-module="${escapeHtml(nextMod.id)}">${escapeHtml(nextMod.title)} &rarr;</button>`
                : ''
            }
          </div>
          <div class="learn-reader__cta">
            <button
              type="button"
              class="btn btn--secondary"
              id="btn-launch-module-drill"
              data-drill-mode="${escapeHtml(getDefaultDrillModeForModule(mod.id))}"
            >
              ⚡ Latih Refleks (Mini-Drill)
            </button>
            ${
              onPracticeSubtopic
                ? `<button type="button" class="btn btn--primary" id="btn-practice-related-cat" data-subtopic="${escapeHtml(primarySubtopic)}">
                    Latih Soal CAT: ${escapeHtml(primarySubtopic)} &rarr;
                  </button>`
                : ''
            }
          </div>
        </div>
      </article>
    `;
  };

  const renderDrillPanelHtml = () => {
    const modeCardsHtml = DRILL_MODES.map((m) => {
      const best = progressState.drillBest?.[m.id];
      const isSelected = drillMode === m.id;
      return `
        <button
          type="button"
          class="drill-mode-card ${isSelected ? 'is-selected' : ''}"
          data-pick-drill-mode="${escapeHtml(m.id)}"
        >
          <div class="drill-mode-card__top">
            <strong>${escapeHtml(m.label)}</strong>
            ${
              best
                ? `<span class="tag tag--pass mono-num">Rekor ${best.score}/${best.total} • ${String(best.avgSec).replace('.', ',')} dtk</span>`
                : `<span class="tag tag--neutral">Belum dicoba</span>`
            }
          </div>
          <span class="drill-mode-card__desc">${escapeHtml(m.shortDesc)}</span>
        </button>
      `;
    }).join('');

    if (!drillState) {
      return `
        <section class="panel-card drill-panel" aria-labelledby="drill-arena-heading">
          <div class="panel-card__header" style="margin-bottom: var(--space-2);">
            <h2 class="panel-card__title" id="drill-arena-heading">Arena Mini-Drill Hitung Cepat (10 Soal / Ronde)</h2>
            <span class="tag tag--primary">Generator Tanpa Batas</span>
          </div>
          <p class="panel-subdesc">
            Latih refleks otak sampai pengenalan pecahan istimewa dan trik coret berlangsung otomatis di bawah 5 detik. Pilih mode lalu mulai ronde baru:
          </p>
          <div class="drill-modes-grid">
            ${modeCardsHtml}
          </div>
          <div style="margin-top: var(--space-5); display:flex; gap: var(--space-3); flex-wrap: wrap;">
            <button type="button" class="btn btn--primary" id="btn-start-drill-round">
              ⚡ Mulai 10 Soal Sekarang &rarr;
            </button>
          </div>
        </section>
      `;
    }

    if (drillState.finished) {
      const total = drillState.questions.length;
      const avgSec = (drillState.elapsedMs / 1000 / total).toFixed(1).replace('.', ',');
      const totalSec = (drillState.elapsedMs / 1000).toFixed(1).replace('.', ',');
      const pct = Math.round((drillState.score / total) * 100);
      const speedBadge =
        drillState.elapsedMs / 1000 / total <= 6 && pct >= 80
          ? `<span class="tag tag--pass">Kecepatan Level Olimpiade!</span>`
          : pct >= 70
          ? `<span class="tag tag--primary">Bagus — Tingkatkan Kecepatan!</span>`
          : `<span class="tag tag--warn">Ulangi Tabel Sakti &amp; Coba Lagi</span>`;

      return `
        <section class="panel-card drill-panel">
          <div class="drill-result">
            <div style="display:flex; justify-content:center; gap: 0.5rem; flex-wrap: wrap; margin-bottom: var(--space-3);">
              ${speedBadge}
              ${drillState.isNewRecord ? `<span class="tag tag--pass">★ Rekor Baru Tersimpan</span>` : ''}
            </div>
            <div class="score-banner__big">${drillState.score} / ${total}</div>
            <p class="panel-subdesc" style="margin-bottom: var(--space-4);">
              Akurasi <strong>${pct}%</strong> • Total waktu <strong>${totalSec} detik</strong> (rata-rata <strong>${avgSec} dtk/soal</strong>)
            </p>
            <div style="display:flex; justify-content:center; gap: var(--space-3); flex-wrap: wrap;">
              <button type="button" class="btn btn--primary" id="btn-replay-drill">Main Lagi (Soal Acak Baru)</button>
              <button type="button" class="btn btn--secondary" id="btn-change-drill-mode">Ganti Mode Drill</button>
              <button type="button" class="btn btn--ghost" id="btn-back-to-modules">Kembali ke Modul Materi</button>
            </div>
          </div>
        </section>
      `;
    }

    const q = drillState.questions[drillState.idx];
    const total = drillState.questions.length;
    const progressPct = Math.round(((drillState.idx + (drillState.answered ? 1 : 0)) / total) * 100);
    const liveSec = ((Date.now() - drillState.startedAtMs) / 1000).toFixed(1).replace('.', ',');

    return `
      <section class="panel-card drill-panel">
        <div class="drill-hud">
          <div style="display:flex; align-items:center; gap: 0.5rem; flex-wrap: wrap;">
            <span class="question-header__num">SOAL ${drillState.idx + 1} / ${total}</span>
            <span class="tag tag--primary">${escapeHtml(q.tag)}</span>
            <span class="tag tag--neutral mono-num">Benar: ${drillState.score}</span>
          </div>
          <div style="display:flex; align-items:center; gap: 0.5rem;">
            <span class="tag tag--neutral mono-num" id="drill-live-clock">${liveSec} dtk</span>
            <button type="button" class="btn btn--ghost btn--xs" id="btn-cancel-drill">Ganti Mode</button>
          </div>
        </div>

        <div class="progress-bar-track" style="margin-bottom: var(--space-5);">
          <div class="progress-bar-fill" style="width: ${progressPct}%;"></div>
        </div>

        <div class="drill-prompt math-expr math-expr--xl">${q.promptHtml}</div>

        <div class="drill-options-grid">
          ${q.options
            .map((opt, oIdx) => {
              let cls = '';
              if (drillState.answered) {
                if (opt.correct) cls = 'option-item--correct';
                else if (oIdx === drillState.selectedIdx) cls = 'option-item--wrong';
              }
              return `
                <button
                  type="button"
                  class="option-item drill-opt-btn ${cls}"
                  data-drill-opt="${oIdx}"
                  ${drillState.answered ? 'disabled' : ''}
                >
                  <span class="option-item__key">${String.fromCharCode(65 + oIdx)}</span>
                  <span class="drill-opt-btn__val math-expr">${opt.html}</span>
                </button>
              `;
            })
            .join('')}
        </div>

        ${
          drillState.answered
            ? `
          <div class="explanation-box" style="margin-bottom: var(--space-4);">
            <div class="explanation-box__title">
              <span>${q.options[drillState.selectedIdx]?.correct ? '✓ Tepat Sekali!' : '✗ Belum Tepat — Gunakan Trik Cepat:'}</span>
              <span class="mono-num">Jawaban: ${escapeHtml(q.answerLabel)}</span>
            </div>
            <p class="explanation-box__text">${escapeHtml(q.trickHint)}</p>
          </div>
          <div style="display:flex; justify-content:flex-end;">
            <button type="button" class="btn btn--primary" id="btn-drill-next">
              ${drillState.idx < total - 1 ? 'Soal Berikutnya &rarr;' : 'Lihat Hasil Ronde &rarr;'}
            </button>
          </div>
        `
            : ''
        }
      </section>
    `;
  };

  const render = () => {
    const query = searchQuery.trim().toLowerCase();
    const filteredModules = MATH_TRICK_MODULES.filter((mod) => {
      if (!query) return true;
      const haystack = [
        mod.title,
        mod.summary,
        mod.badge,
        ...(mod.keywords || []),
        ...(mod.relatedSubtopics || [])
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(query);
    });

    if (
      filteredModules.length > 0 &&
      !filteredModules.some((m) => m.id === activeModuleId)
    ) {
      activeModuleId = filteredModules[0].id;
    }

    const activeMod = getTrickModuleById(activeModuleId);
    const completedCount = progressState.completedModuleIds.filter((id) =>
      MATH_TRICK_MODULES.some((m) => m.id === id)
    ).length;
    const totalModules = MATH_TRICK_MODULES.length;
    const completedPct = Math.round((completedCount / totalModules) * 100);

    const sidebarItemsHtml =
      filteredModules.length > 0
        ? filteredModules
            .map((mod, idx) => {
              const isSelected = mod.id === activeMod.id;
              const isDone = progressState.completedModuleIds.includes(mod.id);
              return `
                <button
                  type="button"
                  class="learn-mod-btn ${isSelected ? 'is-active' : ''}"
                  data-select-module="${escapeHtml(mod.id)}"
                  aria-current="${isSelected ? 'true' : 'false'}"
                >
                  <span class="learn-mod-btn__num mono-num ${isDone ? 'is-done' : ''}">
                    ${isDone ? '✓' : idx + 1}
                  </span>
                  <span class="learn-mod-btn__body">
                    <span class="learn-mod-btn__title">${escapeHtml(mod.title)}</span>
                    <span class="learn-mod-btn__meta">${escapeHtml(mod.badge)} • ${escapeHtml(mod.timeSaved)}</span>
                  </span>
                </button>
              `;
            })
            .join('')
        : `<p style="font-size: var(--text-xs); color: var(--ink-muted); padding: var(--space-3);">Tidak ada modul yang cocok dengan "${escapeHtml(searchQuery)}".</p>`;

    container.innerHTML = `
      <div class="page-intro">
        <div class="page-intro__content">
          <h1 class="page-intro__title">Materi &amp; Trik Cepat ala Tim Olimpiade</h1>
          <p class="page-intro__desc">
            Kuasai pecahan istimewa, teknik coret silang, identitas aljabar, hingga trik eliminasi angka satuan agar soal TIU Numerik tuntas dalam 10–20 detik.
          </p>
        </div>
        <div class="page-intro__controls">
          <div class="chart-tabs" role="tablist" aria-label="Mode Ruang Belajar">
            <button type="button" role="tab" data-learn-tab="modules" aria-selected="${activeTab === 'modules'}">
              Modul Materi (${totalModules})
            </button>
            <button type="button" role="tab" data-learn-tab="drill" aria-selected="${activeTab === 'drill'}">
              ⚡ Mini-Drill Kilat
            </button>
          </div>
        </div>
      </div>

      <div class="learn-progress-strip">
        <div class="learn-progress-strip__left">
          <span class="mono-num"><strong>${completedCount}/${totalModules}</strong> modul dipelajari (${completedPct}%)</span>
          <div class="progress-bar-track" style="width: 180px; margin: 0;">
            <div class="progress-bar-fill" style="width: ${completedPct}%;"></div>
          </div>
        </div>
        ${
          activeTab === 'modules'
            ? `
          <div class="text-field text-field--compact learn-search-field">
            <label class="text-field__label" for="learn-search-input">Cari Trik:</label>
            <input
              type="search"
              id="learn-search-input"
              class="text-field__input"
              placeholder="0,125, diskon, akar..."
              value="${escapeHtml(searchQuery)}"
            />
          </div>
        `
            : ''
        }
      </div>

      ${
        activeTab === 'drill'
          ? renderDrillPanelHtml()
          : `
        <div class="learn-layout">
          <aside class="learn-sidebar" aria-label="Daftar Modul Trik Cepat">
            <div class="learn-sidebar__head">
              <strong>Kurikulum TIU Numerik</strong>
              <span class="mono-num" style="font-size: var(--text-xs); color: var(--ink-muted);">${filteredModules.length} modul</span>
            </div>
            <div class="learn-sidebar__list">
              ${sidebarItemsHtml}
            </div>
          </aside>
          <div class="learn-main">
            ${filteredModules.length > 0 ? renderModuleReaderHtml(activeMod) : `<div class="panel-card empty-state"><h2 class="empty-state__title">Materi Tidak Ditemukan</h2><p class="empty-state__desc" style="margin-bottom:0;">Coba kata kunci lain seperti <strong>pecahan</strong>, <strong>0,125</strong>, <strong>diskon</strong>, atau <strong>deret</strong>.</p></div>`}
          </div>
        </div>
      `
      }
    `;

    // Bindings tab utama
    container.querySelectorAll('[data-learn-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextTab = btn.getAttribute('data-learn-tab');
        if (nextTab === activeTab) return;
        if (nextTab === 'modules') stopDrillTimer();
        activeTab = nextTab;
        render();
      });
    });

    // Pencarian modul
    const searchInput = container.querySelector('#learn-search-input');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value;
        render();
        const fresh = container.querySelector('#learn-search-input');
        if (fresh) {
          fresh.focus();
          fresh.setSelectionRange(fresh.value.length, fresh.value.length);
        }
      });
    }

    // Pilih modul
    container.querySelectorAll('[data-select-module]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextId = btn.getAttribute('data-select-module');
        activeModuleId = nextId;
        revealedCells = new Set();
        stepRevealState = new Map();
        if (onSelectModuleUrl) onSelectModuleUrl(nextId);
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });

    // Tandai selesai
    container.querySelector('#btn-toggle-mod-complete')?.addEventListener('click', () => {
      if (onToggleComplete) {
        progressState = onToggleComplete(activeMod.id);
      }
      const nowDone = progressState.completedModuleIds.includes(activeMod.id);
      if (notify) {
        notify(
          nowDone
            ? `Modul "${activeMod.title}" ditandai selesai dipelajari.`
            : `Tanda selesai pada modul "${activeMod.title}" dibatalkan.`
        );
      }
      render();
    });

    // Mode Uji Hafalan Tabel Sakti
    container.querySelector('#btn-toggle-mask')?.addEventListener('click', () => {
      maskCheatValues = !maskCheatValues;
      revealedCells = new Set();
      render();
    });

    container.querySelectorAll('[data-reveal-cell]').forEach((el) => {
      const toggleCell = () => {
        const cid = el.getAttribute('data-reveal-cell');
        if (revealedCells.has(cid)) revealedCells.delete(cid);
        else revealedCells.add(cid);
        render();
      };
      el.addEventListener('click', toggleCell);
      el.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          toggleCell();
        }
      });
    });

    // Kontrol langkah bertahap contoh soal
    container.querySelectorAll('[data-ex-quiz]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-ex-quiz'));
        stepRevealState.set(`${activeMod.id}::${idx}`, 0);
        render();
      });
    });

    container.querySelectorAll('[data-ex-next]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-ex-next'));
        const key = `${activeMod.id}::${idx}`;
        const cur = stepRevealState.get(key) ?? 0;
        const max = activeMod.workedExamples[idx]?.steps?.length || 0;
        stepRevealState.set(key, Math.min(max, cur + 1));
        render();
      });
    });

    container.querySelectorAll('[data-ex-all]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-ex-all'));
        stepRevealState.delete(`${activeMod.id}::${idx}`);
        render();
      });
    });

    // CTA di bawah modul
    container.querySelector('#btn-launch-module-drill')?.addEventListener('click', (e) => {
      const targetMode = e.currentTarget.getAttribute('data-drill-mode') || 'fractions';
      startDrillRound(targetMode);
    });

    container.querySelector('#btn-practice-related-cat')?.addEventListener('click', (e) => {
      const sub = e.currentTarget.getAttribute('data-subtopic');
      if (onPracticeSubtopic && sub) {
        onPracticeSubtopic('TIU', sub);
      }
    });

    // Bindings Mini-Drill
    container.querySelectorAll('[data-pick-drill-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        drillMode = btn.getAttribute('data-pick-drill-mode');
        render();
      });
    });

    container.querySelector('#btn-start-drill-round')?.addEventListener('click', () => {
      startDrillRound(drillMode);
    });

    container.querySelector('#btn-replay-drill')?.addEventListener('click', () => {
      startDrillRound(drillMode);
    });

    container.querySelector('#btn-change-drill-mode')?.addEventListener('click', () => {
      stopDrillTimer();
      drillState = null;
      render();
    });

    container.querySelector('#btn-cancel-drill')?.addEventListener('click', () => {
      stopDrillTimer();
      drillState = null;
      render();
    });

    container.querySelector('#btn-back-to-modules')?.addEventListener('click', () => {
      stopDrillTimer();
      drillState = null;
      activeTab = 'modules';
      render();
    });

    container.querySelectorAll('[data-drill-opt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!drillState || drillState.answered) return;
        const oIdx = Number(btn.getAttribute('data-drill-opt'));
        const q = drillState.questions[drillState.idx];
        drillState.answered = true;
        drillState.selectedIdx = oIdx;
        if (q.options[oIdx]?.correct) {
          drillState.score += 1;
        }
        render();
      });
    });

    container.querySelector('#btn-drill-next')?.addEventListener('click', () => {
      if (!drillState) return;
      if (drillState.idx < drillState.questions.length - 1) {
        drillState.idx += 1;
        drillState.answered = false;
        drillState.selectedIdx = null;
        render();
        return;
      }
      stopDrillTimer();
      drillState.elapsedMs = Math.max(1000, Date.now() - drillState.startedAtMs);
      drillState.finished = true;
      const avgSec = drillState.elapsedMs / 1000 / drillState.questions.length;
      if (onRecordDrillBest) {
        const res = onRecordDrillBest(drillState.mode, {
          score: drillState.score,
          total: drillState.questions.length,
          avgSec
        });
        if (res?.progress) progressState = res.progress;
        drillState.isNewRecord = Boolean(res?.isNewRecord);
      }
      render();
    });
  };

  render();
  return { cleanup: stopDrillTimer };
}
