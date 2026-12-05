import { QUESTIONS_TWK } from './questions-twk.js';
import { QUESTIONS_TIU } from './questions-tiu.js';
import { QUESTIONS_TKP } from './questions-tkp.js';

export const ALL_QUESTIONS = [
  ...QUESTIONS_TWK,
  ...QUESTIONS_TIU,
  ...QUESTIONS_TKP
];

export const QUESTION_BY_ID = new Map(ALL_QUESTIONS.map((q) => [q.id, q]));

function shuffleArray(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Mengambil soal secara proporsional merata dari setiap subtopik (stratified selection)
 * agar semua kisi-kisi (termasuk Bahasa Negara, TIU Figural SVG, & Anti Radikalisme) selalu terwakili.
 */
function pickStratified(sourceQuestions, targetCount, randomize = false) {
  if (targetCount <= 0) return [];
  if (targetCount >= sourceQuestions.length) {
    return randomize ? shuffleArray(sourceQuestions) : [...sourceQuestions];
  }

  const groupsMap = new Map();
  for (const q of sourceQuestions) {
    if (!groupsMap.has(q.subtopic)) {
      groupsMap.set(q.subtopic, []);
    }
    groupsMap.get(q.subtopic).push(q);
  }

  const buckets = Array.from(groupsMap.values()).map((items) =>
    randomize ? shuffleArray(items) : [...items]
  );

  const picked = [];
  let cursor = 0;
  while (picked.length < targetCount) {
    let addedInPass = false;
    for (const bucket of buckets) {
      if (cursor < bucket.length && picked.length < targetCount) {
        picked.push(bucket[cursor]);
        addedInPass = true;
      }
    }
    if (!addedInPass) break;
    cursor += 1;
  }

  // Urutkan kembali berdasarkan urutan subtopik asli bila non-random agar rapi
  if (!randomize) {
    const orderIndex = new Map(sourceQuestions.map((q, idx) => [q.id, idx]));
    picked.sort((a, b) => orderIndex.get(a.id) - orderIndex.get(b.id));
  }

  return picked;
}

export const EXAM_PACKAGES = [
  {
    id: 'skd-full-utama',
    title: 'Simulasi CAT SKD Penuh — Paket Utama',
    badge: 'Standar BKN 110 Soal',
    badgeVariant: 'primary',
    description:
      'Simulasi utuh Seleksi Kompetensi Dasar (30 TWK, 35 TIU termasuk Figural SVG, 45 TKP) dengan durasi resmi 100 menit dan evaluasi ambang batas serentak.',
    durationMinutes: 100,
    counts: { TWK: 30, TIU: 35, TKP: 45 },
    isFullSkd: true,
    randomize: false,
    allowStudyMode: false
  },
  {
    id: 'skd-full-acak',
    title: 'Simulasi CAT SKD Penuh — Paket Acak',
    badge: 'Tryout Dinamis 110 Soal',
    badgeVariant: 'primary',
    description:
      'Mengambil kombinasi acak proporsional 30 TWK, 35 TIU, dan 45 TKP dari seluruh kisi-kisi bank 140 soal untuk melatih manajemen waktu berulang kali.',
    durationMinutes: 100,
    counts: { TWK: 30, TIU: 35, TKP: 45 },
    isFullSkd: true,
    randomize: true,
    allowStudyMode: false
  },
  {
    id: 'skd-sprint-30',
    title: 'Tryout Sprint Harian (30 Soal)',
    badge: 'Pemanasan 25 Menit',
    badgeVariant: 'neutral',
    description:
      'Simulasi ringkas 10 TWK + 10 TIU + 10 TKP lintas subtopik dengan target ambang batas proporsional. Cocok untuk latihan rutin harian.',
    durationMinutes: 25,
    counts: { TWK: 10, TIU: 10, TKP: 10 },
    isFullSkd: false,
    randomize: true,
    allowStudyMode: true
  },
  {
    id: 'subtes-twk',
    title: 'Latihan Fokus TWK (Wawasan Kebangsaan)',
    badge: 'Subtes TWK • 30 Soal',
    badgeVariant: 'neutral',
    description:
      'Fokus mengasah penalaran Nasionalisme, Integritas, Bela Negara, 4 Pilar Kebangsaan, dan Bahasa Negara.',
    durationMinutes: 30,
    counts: { TWK: 30, TIU: 0, TKP: 0 },
    isFullSkd: false,
    randomize: true,
    allowStudyMode: true
  },
  {
    id: 'subtes-tiu',
    title: 'Latihan Fokus TIU (Intelegensia Umum)',
    badge: 'Subtes TIU • 35 Soal',
    badgeVariant: 'neutral',
    description:
      'Fokus melatih kecepatan Analogi, Silogisme, Penalaran Analitis, Deret Angka & Huruf, Rasio Bertingkat, Distributif/Persen, Soal Cerita, dan Figural SVG.',
    durationMinutes: 35,
    counts: { TWK: 0, TIU: 35, TKP: 0 },
    isFullSkd: false,
    randomize: true,
    allowStudyMode: true
  },
  {
    id: 'subtes-tkp',
    title: 'Latihan Fokus TKP (Karakteristik Pribadi)',
    badge: 'Subtes TKP • 45 Soal',
    badgeVariant: 'neutral',
    description:
      'Membiasakan pola pikir Pelayanan Publik, Jejaring Kerja, Sosial Budaya, TIK, Profesionalisme, dan Anti Radikalisme berpoin 5.',
    durationMinutes: 40,
    counts: { TWK: 0, TIU: 0, TKP: 45 },
    isFullSkd: false,
    randomize: true,
    allowStudyMode: true
  }
];

export function getPackageById(packageId) {
  return EXAM_PACKAGES.find((pkg) => pkg.id === packageId) || EXAM_PACKAGES[0];
}

export function buildSessionQuestions(packageId) {
  const pkg = getPackageById(packageId);

  const selected = [
    ...pickStratified(QUESTIONS_TWK, pkg.counts.TWK, pkg.randomize),
    ...pickStratified(QUESTIONS_TIU, pkg.counts.TIU, pkg.randomize),
    ...pickStratified(QUESTIONS_TKP, pkg.counts.TKP, pkg.randomize)
  ];

  return selected.map((q) => q.id);
}

export function resolveQuestionsByIds(questionIds = []) {
  return questionIds.map((id) => QUESTION_BY_ID.get(id)).filter(Boolean);
}

export const CUSTOM_PACKAGE_PREFIX = 'custom-';

export function isCustomPackageId(packageId) {
  return typeof packageId === 'string' && packageId.startsWith(CUSTOM_PACKAGE_PREFIX);
}

/**
 * Daftar seluruh sub-materi di bank soal (urut sesuai kisi-kisi TWK → TIU → TKP)
 */
export function listAllSubtopics() {
  const map = new Map();
  for (const q of ALL_QUESTIONS) {
    const key = `${q.category}::${q.subtopic}`;
    if (!map.has(key)) {
      map.set(key, { category: q.category, subtopic: q.subtopic, total: 0 });
    }
    map.get(key).total += 1;
  }
  return Array.from(map.values());
}

export function getQuestionIdsBySubtopic(category, subtopic) {
  return ALL_QUESTIONS.filter((q) => q.category === category && q.subtopic === subtopic).map(
    (q) => q.id
  );
}

/**
 * Membuat paket latihan dinamis (tidak tampil di grid paket) dari daftar ID soal.
 * kind: 'subtopic' | 'retry' | 'unseen'
 */
export function buildCustomPackage({ kind = 'practice', questionIds = [], title = 'Latihan Khusus' }) {
  const qs = resolveQuestionsByIds([...new Set(questionIds)]);
  const counts = { TWK: 0, TIU: 0, TKP: 0 };
  for (const q of qs) counts[q.category] += 1;
  // Urutkan TWK → TIU → TKP seperti format CAT resmi
  const order = { TWK: 0, TIU: 1, TKP: 2 };
  const sorted = [...qs].sort((a, b) => order[a.category] - order[b.category]);
  return {
    id: `${CUSTOM_PACKAGE_PREFIX}${kind}`,
    title,
    counts,
    isFullSkd: false,
    randomize: false,
    allowStudyMode: true,
    durationMinutes: Math.max(5, Math.ceil(sorted.length * (100 / 110))),
    questionIds: sorted.map((q) => q.id)
  };
}
