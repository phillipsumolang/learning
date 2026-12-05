import { frac, mixed } from '../data/math-tricks.js';

export const DRILL_MODES = [
  {
    id: 'fractions',
    label: 'Refleks Pecahan Istimewa',
    shortDesc: 'Hafalan kilat per-8, per-4, per-3, per-6, per-5, & per-16'
  },
  {
    id: 'cancellation',
    label: 'Coret Silang (Pola IMG_0337)',
    shortDesc: 'Operasi campuran desimal istimewa × pecahan campuran'
  },
  {
    id: 'mixed',
    label: 'Campuran Trik Olimpiade',
    shortDesc: 'Pecahan istimewa, a²−b², kuadrat akhir 5, komutatif persen, ×25/125'
  }
];

const SPECIAL_FRACTIONS = [
  { num: 1, den: 8, dec: '0,125', pct: '12,5%', family: 'per-8' },
  { num: 3, den: 8, dec: '0,375', pct: '37,5%', family: 'per-8' },
  { num: 5, den: 8, dec: '0,625', pct: '62,5%', family: 'per-8' },
  { num: 7, den: 8, dec: '0,875', pct: '87,5%', family: 'per-8' },
  { num: 1, den: 4, dec: '0,25', pct: '25%', family: 'per-4' },
  { num: 3, den: 4, dec: '0,75', pct: '75%', family: 'per-4' },
  { num: 1, den: 5, dec: '0,2', pct: '20%', family: 'per-5' },
  { num: 2, den: 5, dec: '0,4', pct: '40%', family: 'per-5' },
  { num: 3, den: 5, dec: '0,6', pct: '60%', family: 'per-5' },
  { num: 4, den: 5, dec: '0,8', pct: '80%', family: 'per-5' },
  { num: 1, den: 3, dec: '0,333…', pct: '33,33%', family: 'per-3' },
  { num: 2, den: 3, dec: '0,666…', pct: '66,67%', family: 'per-3' },
  { num: 1, den: 6, dec: '0,166…', pct: '16,67%', family: 'per-6' },
  { num: 5, den: 6, dec: '0,833…', pct: '83,33%', family: 'per-6' },
  { num: 1, den: 16, dec: '0,0625', pct: '6,25%', family: 'per-16' }
];

function pick(list, rng) {
  return list[Math.floor(rng() * list.length)];
}

function shuffle(list, rng) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function gcd(a, b) {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y) {
    [x, y] = [y, x % y];
  }
  return x || 1;
}

function formatIdNumber(val) {
  if (Number.isInteger(val)) {
    return val.toLocaleString('id-ID');
  }
  const rounded = Math.round(val * 1000) / 1000;
  return String(rounded).replace('.', ',');
}

function buildNumericOptions(correctVal, candidateOffsets, rng) {
  const correctLabel = formatIdNumber(correctVal);
  const used = new Set([correctLabel]);
  const distractors = [];

  for (const offset of shuffle(candidateOffsets, rng)) {
    const cand = Math.round((correctVal + offset) * 1000) / 1000;
    if (cand <= 0) continue;
    const lbl = formatIdNumber(cand);
    if (!used.has(lbl)) {
      used.add(lbl);
      distractors.push({ label: lbl, html: lbl, correct: false });
    }
    if (distractors.length === 3) break;
  }

  let step = 1;
  while (distractors.length < 3) {
    const cand = correctVal + step;
    const lbl = formatIdNumber(cand);
    if (!used.has(lbl)) {
      used.add(lbl);
      distractors.push({ label: lbl, html: lbl, correct: false });
    }
    step += 1;
  }

  return shuffle(
    [{ label: correctLabel, html: correctLabel, correct: true }, ...distractors],
    rng
  );
}

/**
 * Mode 1: Refleks Pecahan Istimewa (konversi bolak-balik & perkalian refleks)
 */
function genFractionReflex(rng) {
  const variant = Math.floor(rng() * 3);

  if (variant === 0 || variant === 1) {
    const target = pick(SPECIAL_FRACTIONS, rng);
    const askPercent = variant === 1;
    const promptVal = askPercent ? target.pct : target.dec;
    const pool = shuffle(
      SPECIAL_FRACTIONS.filter((f) => `${f.num}/${f.den}` !== `${target.num}/${target.den}`),
      rng
    ).slice(0, 3);

    const options = shuffle(
      [target, ...pool].map((f) => ({
        label: `${f.num}/${f.den}`,
        html: frac(f.num, f.den),
        correct: f.num === target.num && f.den === target.den
      })),
      rng
    );

    return {
      mode: 'fractions',
      tag: 'Konversi Pecahan',
      promptHtml: `Bentuk pecahan biasa dari <strong>${promptVal}</strong> adalah …`,
      options,
      answerLabel: `${target.num}/${target.den}`,
      trickHint: `Ingat keluarga ${target.family}: ${target.num}/${target.den} = ${target.dec} = ${target.pct}.`
    };
  }

  // Variant 2: Perkalian cepat pecahan istimewa dengan kelipatan penyebutnya
  const mulPool = SPECIAL_FRACTIONS.filter((f) => f.den === 8 || f.den === 4 || f.den === 6);
  const f = pick(mulPool, rng);
  const factor = pick([3, 4, 5, 6, 7, 8, 9, 10, 12], rng);
  const multiplicand = f.den * factor;
  const answer = f.num * factor;
  const usePercent = rng() < 0.5;
  const leftLabel = usePercent ? f.pct : f.dec;

  return {
    mode: 'fractions',
    tag: 'Perkalian Refleks',
    promptHtml: `<strong>${leftLabel}</strong> &times; ${multiplicand} = …`,
    options: buildNumericOptions(answer, [-f.num, f.num, -factor, factor, 2, -2, 4, -4, 6], rng),
    answerLabel: formatIdNumber(answer),
    trickHint: `Ubah ${leftLabel} = ${f.num}/${f.den}, lalu coret ${multiplicand} ÷ ${f.den} = ${factor} → ${f.num} × ${factor} = ${answer}.`
  };
}

/**
 * Mode 2: Coret Silang (Pola IMG_0337.jpg — desimal per-8 × pecahan campuran ± desimal : pecahan campuran)
 */
const FIRST_TERM_BANK = [
  { dec: '0,875', num: 7, den: 8, m: 2, whole: 2, rNum: 2, rDen: 7 }, // 7/8 × 16/7 = 2 (persis IMG_0337!)
  { dec: '0,875', num: 7, den: 8, m: 3, whole: 3, rNum: 3, rDen: 7 }, // 7/8 × 24/7 = 3
  { dec: '0,625', num: 5, den: 8, m: 2, whole: 3, rNum: 1, rDen: 5 }, // 5/8 × 16/5 = 2
  { dec: '0,625', num: 5, den: 8, m: 3, whole: 4, rNum: 4, rDen: 5 }, // 5/8 × 24/5 = 3
  { dec: '0,375', num: 3, den: 8, m: 2, whole: 5, rNum: 1, rDen: 3 }, // 3/8 × 16/3 = 2
  { dec: '0,375', num: 3, den: 8, m: 1, whole: 2, rNum: 2, rDen: 3 }, // 3/8 × 8/3 = 1
  { dec: '0,75', num: 3, den: 4, m: 3, whole: 4, rNum: 0, rDen: 1 }   // fallback skipped below if rNum=0
].filter((t) => t.rNum > 0);

const SECOND_TERM_BANK = [
  { dec: '0,375', num: 3, den: 8, divNum: 15, divDen: 8, whole: 1, rNum: 7, rDen: 8, val: 0.2, simp: '1/5' }, // persis IMG_0337!
  { dec: '0,375', num: 3, den: 8, divNum: 12, divDen: 8, whole: 1, rNum: 1, rDen: 2, val: 0.25, simp: '1/4' },
  { dec: '0,625', num: 5, den: 8, divNum: 10, divDen: 8, whole: 1, rNum: 1, rDen: 4, val: 0.5, simp: '1/2' },
  { dec: '0,625', num: 5, den: 8, divNum: 20, divDen: 8, whole: 2, rNum: 1, rDen: 2, val: 0.25, simp: '1/4' },
  { dec: '0,875', num: 7, den: 8, divNum: 14, divDen: 8, whole: 1, rNum: 3, rDen: 4, val: 0.5, simp: '1/2' },
  { dec: '0,125', num: 1, den: 8, divNum: 5, divDen: 8, whole: 0, rNum: 5, rDen: 8, val: 0.2, simp: '1/5' }
];

function genCancellationDrill(rng) {
  const t1 = pick(FIRST_TERM_BANK, rng);
  const t2 = pick(SECOND_TERM_BANK, rng);
  const isSub = rng() < 0.65;
  const answer = Math.round((isSub ? t1.m - t2.val : t1.m + t2.val) * 100) / 100;

  const divDisplay = t2.whole > 0 ? mixed(t2.whole, t2.rNum, t2.rDen) : frac(t2.rNum, t2.rDen);
  const opSym = isSub ? '&minus;' : '+';
  const opText = isSub ? '−' : '+';
  const t1ImpNum = t1.whole * t1.rDen + t1.rNum;

  return {
    mode: 'cancellation',
    tag: 'Coret Silang Pecahan',
    promptHtml: `${t1.dec} &times; ${mixed(t1.whole, t1.rNum, t1.rDen)} ${opSym} ${t2.dec} : ${divDisplay}`,
    options: buildNumericOptions(answer, [-0.5, -0.25, -0.2, 0.2, 0.25, 0.5, 0.4, -0.4, 1], rng),
    answerLabel: formatIdNumber(answer),
    trickHint: `Suku 1: (${t1.num}/${t1.den}) × (${t1ImpNum}/${t1.rDen}) = ${t1.m}. Suku 2: (${t2.num}/${t2.den}) : (${t2.divNum}/${t2.divDen}) = ${t2.simp} = ${formatIdNumber(t2.val)}. Hasil: ${t1.m} ${opText} ${formatIdNumber(t2.val)} = ${formatIdNumber(answer)}.`
  };
}

/**
 * Mode 3: Campuran Trik Olimpiade
 */
function genDiffSquaresDrill(rng) {
  const sumBase = pick([100, 200, 300, 400, 500, 1000], rng);
  const diff = pick([12, 16, 24, 28, 36, 44, 64, 88], rng);
  const a = (sumBase + diff) / 2;
  const b = (sumBase - diff) / 2;
  const div = pick([4, 5, 10, 20, 25], rng);
  const answer = sumBase / div;

  return {
    mode: 'mixed',
    tag: 'Selisih Kuadrat a²−b²',
    promptHtml: frac(`${a}&sup2; &minus; ${b}&sup2;`, `${diff} &times; ${div}`),
    options: buildNumericOptions(answer, [-10, -5, -4, -2, 2, 4, 5, 10], rng),
    answerLabel: formatIdNumber(answer),
    trickHint: `(${a}+${b})(${a}−${b}) / (${diff}×${div}) = (${sumBase} × ${diff}) / (${diff} × ${div}) → coret ${diff}, sisa ${sumBase} ÷ ${div} = ${answer}.`
  };
}

function genSquareEnding5Drill(rng) {
  const n = pick([3, 4, 5, 6, 7, 8, 9, 11], rng);
  const base = n * 10 + 5;
  const answer = base * base;

  return {
    mode: 'mixed',
    tag: 'Kuadrat Akhir 5',
    promptHtml: `${base}&sup2; = …`,
    options: buildNumericOptions(answer, [-100, 100, -200, 200, 1000, -1000, 50], rng),
    answerLabel: formatIdNumber(answer),
    trickHint: `Trik (N5)²: kalikan ${n} × ${n + 1} = ${n * (n + 1)}, lalu tempel 25 → ${formatIdNumber(answer)}.`
  };
}

function genCommutativePercentDrill(rng) {
  const pair = pick(
    [
      { x: 16, y: 25, fracTxt: '1/4' },
      { x: 24, y: 25, fracTxt: '1/4' },
      { x: 36, y: 25, fracTxt: '1/4' },
      { x: 48, y: 25, fracTxt: '1/4' },
      { x: 16, y: 12.5, fracTxt: '1/8' },
      { x: 32, y: 12.5, fracTxt: '1/8' },
      { x: 48, y: 12.5, fracTxt: '1/8' },
      { x: 64, y: 12.5, fracTxt: '1/8' },
      { x: 28, y: 50, fracTxt: '1/2' },
      { x: 46, y: 50, fracTxt: '1/2' }
    ],
    rng
  );
  const answer = (pair.x * pair.y) / 100;
  const yLabel = formatIdNumber(pair.y);

  return {
    mode: 'mixed',
    tag: 'Komutatif Persen',
    promptHtml: `<strong>${pair.x}%</strong> dari <strong>${yLabel}</strong> = …`,
    options: buildNumericOptions(answer, [-2, -1, 1, 2, 3, 4, -3], rng),
    answerLabel: formatIdNumber(answer),
    trickHint: `Balik persennya: ${pair.x}% dari ${yLabel} = ${yLabel}% dari ${pair.x} = ${pair.fracTxt} × ${pair.x} = ${formatIdNumber(answer)}.`
  };
}

function genFastMultiplyDrill(rng) {
  const kind = pick(['mul25', 'mul125', 'mul99'], rng);
  if (kind === 'mul25') {
    const k = pick([6, 7, 8, 9, 11, 12, 14, 16], rng);
    const a = k * 4;
    const answer = a * 25;
    return {
      mode: 'mixed',
      tag: 'Perkalian ×25',
      promptHtml: `${a} &times; 25 = …`,
      options: buildNumericOptions(answer, [-100, 100, -50, 50, 200, -200], rng),
      answerLabel: formatIdNumber(answer),
      trickHint: `Trik ×25 = bagi 4 lalu ×100: (${a} ÷ 4) × 100 = ${k} × 100 = ${formatIdNumber(answer)}.`
    };
  }
  if (kind === 'mul125') {
    const k = pick([3, 4, 5, 6, 7, 8, 9, 11], rng);
    const a = k * 8;
    const answer = a * 125;
    return {
      mode: 'mixed',
      tag: 'Perkalian ×125',
      promptHtml: `${a} &times; 125 = …`,
      options: buildNumericOptions(answer, [-1000, 1000, -500, 500, 250, -250], rng),
      answerLabel: formatIdNumber(answer),
      trickHint: `Trik ×125 = bagi 8 lalu ×1.000: (${a} ÷ 8) × 1.000 = ${k} × 1.000 = ${formatIdNumber(answer)}.`
    };
  }

  const a = pick([23, 34, 42, 47, 56, 63, 74, 85], rng);
  const answer = a * 99;
  return {
    mode: 'mixed',
    tag: 'Perkalian ×99',
    promptHtml: `${a} &times; 99 = …`,
    options: buildNumericOptions(answer, [-10, 10, -a, a, -100, 100], rng),
    answerLabel: formatIdNumber(answer),
    trickHint: `Trik ×99 = ×100 − bilangan: ${formatIdNumber(a * 100)} − ${a} = ${formatIdNumber(answer)}.`
  };
}

export function generateDrillQuestion(mode = 'fractions', rng = Math.random) {
  if (mode === 'fractions') {
    return genFractionReflex(rng);
  }
  if (mode === 'cancellation') {
    return genCancellationDrill(rng);
  }

  const roll = rng();
  if (roll < 0.22) return genFractionReflex(rng);
  if (roll < 0.44) return genCancellationDrill(rng);
  if (roll < 0.62) return genDiffSquaresDrill(rng);
  if (roll < 0.76) return genSquareEnding5Drill(rng);
  if (roll < 0.88) return genCommutativePercentDrill(rng);
  return genFastMultiplyDrill(rng);
}

export function generateDrillSet(mode = 'fractions', count = 10, rng = Math.random) {
  const out = [];
  const seenPrompts = new Set();
  let guard = 0;
  while (out.length < count && guard < count * 8) {
    guard += 1;
    const item = generateDrillQuestion(mode, rng);
    if (!seenPrompts.has(item.promptHtml) || guard > count * 5) {
      seenPrompts.add(item.promptHtml);
      out.push(item);
    }
  }
  return out;
}

export function simplifyFraction(num, den) {
  const g = gcd(num, den);
  return { num: num / g, den: den / g };
}
