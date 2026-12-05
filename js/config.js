/**
 * Konfigurasi Resmi SKD CPNS (CAT BKN - KepmenPANRB No. 674 Tahun 2026 / 321 Tahun 2024)
 */

export const SKD_STRUCTURE = {
  TWK: {
    code: 'TWK',
    label: 'Tes Wawasan Kebangsaan',
    shortDesc: 'Nasionalisme, Integritas, Bela Negara, Pilar Negara, & Bahasa Negara',
    count: 30,
    maxScore: 150,
    type: 'binary',
    correctScore: 5,
    wrongScore: 0,
    blankScore: 0
  },
  TIU: {
    code: 'TIU',
    label: 'Tes Intelegensia Umum',
    shortDesc: 'Kemampuan Verbal, Numerik, dan Penalaran Figural',
    count: 35,
    maxScore: 175,
    type: 'binary',
    correctScore: 5,
    wrongScore: 0,
    blankScore: 0
  },
  TKP: {
    code: 'TKP',
    label: 'Tes Karakteristik Pribadi',
    shortDesc: 'Pelayanan Publik, Jejaring Kerja, Sosial Budaya, TIK, Profesionalisme, & Anti Radikalisme',
    count: 45,
    maxScore: 225,
    type: 'weighted',
    maxOptionScore: 5,
    minOptionScore: 1,
    blankScore: 0
  }
};

export const FULL_SKD_TOTAL_QUESTIONS = 110;
export const FULL_SKD_DURATION_MINUTES = 100;
export const FULL_SKD_MAX_SCORE = 550;

export const FORMATION_PROFILES = {
  umum: {
    id: 'umum',
    label: 'Formasi Umum',
    description: 'Ambang batas wajib terpenuhi di ketiga subtes: TWK ≥ 65, TIU ≥ 80, TKP ≥ 166.',
    thresholds: { TWK: 65, TIU: 80, TKP: 166 },
    minTotal: null
  },
  cumlaude: {
    id: 'cumlaude',
    label: 'Lulusan Terbaik (Cumlaude) / Diaspora',
    description: 'Nilai kumulatif SKD minimal 311 dan nilai TIU minimal 85.',
    thresholds: { TWK: 0, TIU: 85, TKP: 0 },
    minTotal: 311
  },
  disabilitas: {
    id: 'disabilitas',
    label: 'Penyandang Disabilitas',
    description: 'Nilai kumulatif SKD minimal 286 dan nilai TIU minimal 60.',
    thresholds: { TWK: 0, TIU: 60, TKP: 0 },
    minTotal: 286
  },
  afirmasi: {
    id: 'afirmasi',
    label: 'Putra/Putri Papua & Kalimantan',
    description: 'Nilai kumulatif SKD minimal 286 dan nilai TIU minimal 60.',
    thresholds: { TWK: 0, TIU: 60, TKP: 0 },
    minTotal: 286
  }
};

export const PUBLIC_SITE_URL = 'https://phillipsumolang.github.io/learning/';

export const STORAGE_KEYS = {
  ATTEMPTS: 'cpns_cat_attempts_v1',
  ACTIVE_SESSION: 'cpns_cat_active_session_v1',
  SETTINGS: 'cpns_cat_settings_v1',
  LEARN_PROGRESS: 'cpns_cat_learn_progress_v1'
};
