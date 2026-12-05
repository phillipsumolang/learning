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
    id: 'patterns',
    label: 'Rasio, Distributif, x% & Huruf EJOTY',
    shortDesc: 'Rasio bertingkat, pola huruf/campuran, sifat distributif, & cari x%'
  },
  {
    id: 'mixed',
    label: 'Campuran Semua Trik Olimpiade',
    shortDesc: 'Gabungan pecahan, coret silang, a²−b², rasio, distributif, x%, & EJOTY'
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

/**
 * Generator Rasio Bertingkat 3 Variabel (Pola IMG_0339: p:q dan r:q -> r:p)
 */
const CHAINED_RATIO_BANK = [
  { p: 3, q1: 4, r: 7, q2: 8, mult1: 2, mult2: 1 }, // p:q=6:8, r:q=7:8 -> r:p = 7:6
  { p: 2, q1: 3, r: 5, q2: 6, mult1: 2, mult2: 1 }, // p:q=4:6, r:q=5:6 -> r:p = 5:4
  { p: 3, q1: 5, r: 7, q2: 10, mult1: 2, mult2: 1 }, // p:q=6:10, r:q=7:10 -> r:p = 7:6
  { p: 2, q1: 3, r: 7, q2: 9, mult1: 3, mult2: 1 }, // p:q=6:9, r:q=7:9 -> r:p = 7:6
  { p: 4, q1: 5, r: 9, q2: 10, mult1: 2, mult2: 1 }, // p:q=8:10, r:q=9:10 -> r:p = 9:8
  { p: 3, q1: 4, r: 5, q2: 6, mult1: 3, mult2: 2 }, // p:q=9:12, r:q=10:12 -> r:p = 10:9
  { p: 2, q1: 5, r: 7, q2: 15, mult1: 3, mult2: 1 }, // p:q=6:15, r:q=7:15 -> r:p = 7:6
  { p: 5, q1: 6, r: 7, q2: 4, mult1: 2, mult2: 3 }  // p:q=10:12, r:q=21:12 -> r:p = 21:10
];

function genChainedRatioDrill(rng) {
  const item = pick(CHAINED_RATIO_BANK, rng);
  const pEq = item.p * item.mult1;
  const qEq = item.q1 * item.mult1;
  const rEq = item.r * item.mult2;
  const g = gcd(rEq, pEq);
  const ansA = rEq / g;
  const ansB = pEq / g;
  const correctLabel = `${ansA} : ${ansB}`;

  const rawDistractors = [
    `${ansB} : ${ansA}`,
    `${item.r} : ${qEq}`,
    `${item.r} : ${item.p}`,
    `${ansA + 1} : ${ansB}`,
    `${ansA} : ${ansB + 1}`,
    `${item.p} : ${item.r}`
  ];
  const used = new Set([correctLabel]);
  const distractors = [];
  for (const d of shuffle(rawDistractors, rng)) {
    if (!used.has(d)) {
      used.add(d);
      distractors.push({ label: d, html: d, correct: false });
    }
    if (distractors.length === 3) break;
  }

  return {
    mode: 'patterns',
    tag: 'Rasio Bertingkat',
    promptHtml: `Jika p : q = <strong>${item.p} : ${item.q1}</strong> dan r : q = <strong>${item.r} : ${item.q2}</strong>, maka r : p = …`,
    options: shuffle(
      [{ label: correctLabel, html: correctLabel, correct: true }, ...distractors],
      rng
    ),
    answerLabel: correctLabel,
    trickHint: `Samakan variabel penghubung q menjadi ${qEq}: p : q = ${pEq} : ${qEq} dan r : q = ${rEq} : ${qEq}. Maka r : p = ${rEq} : ${pEq}${g > 1 ? ` = ${correctLabel}` : ''}.`
  };
}

/**
 * Generator Deret Huruf & Campuran Angka-Huruf (Pola IMG_0340 + EJOTY)
 */
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

function genLetterSequenceDrill(rng) {
  const isAlphanumeric = rng() < 0.6;

  if (isAlphanumeric) {
    const startNum = pick([1, 2, 3, 4, 5], rng);
    const numStep = pick([2, 3, 4], rng);
    const letterStep = pick([2, 3, 4], rng);
    const startPos = Math.floor(rng() * (25 - 3 * letterStep)); // 0-indexed
    const terms = [0, 1, 2].map(
      (i) => `${startNum + i * numStep}${ALPHABET[startPos + i * letterStep]}`
    );
    const ansNum = startNum + 3 * numStep;
    const ansPos = startPos + 3 * letterStep;
    const ansChar = ALPHABET[ansPos];
    const correctLabel = `${ansNum}${ansChar}`;

    const candidates = [
      `${ansNum}${ALPHABET[Math.max(0, ansPos - 1)]}`,
      `${ansNum}${ALPHABET[Math.min(25, ansPos + 1)]}`,
      `${ansNum + numStep}${ansChar}`,
      `${ansNum - 1}${ansChar}`,
      `${ansNum}${ALPHABET[Math.max(0, ansPos - 2)]}`
    ];
    const used = new Set([correctLabel]);
    const distractors = [];
    for (const c of shuffle(candidates, rng)) {
      if (!used.has(c)) {
        used.add(c);
        distractors.push({ label: c, html: c, correct: false });
      }
      if (distractors.length === 3) break;
    }

    return {
      mode: 'patterns',
      tag: 'Pola Angka-Huruf (EJOTY)',
      promptHtml: `${terms.join(', &nbsp;')}, &nbsp;<strong>…</strong>`,
      options: shuffle(
        [{ label: correctLabel, html: correctLabel, correct: true }, ...distractors],
        rng
      ),
      answerLabel: correctLabel,
      trickHint: `Angka (+${numStep}): ${startNum}→${startNum + numStep}→${startNum + 2 * numStep}→${ansNum}. Huruf (+${letterStep} via EJOTY): ${ALPHABET[startPos]}(${startPos + 1})→${ALPHABET[startPos + letterStep]}(${startPos + letterStep + 1})→${ALPHABET[startPos + 2 * letterStep]}(${startPos + 2 * letterStep + 1})→${ansChar}(${ansPos + 1}).`
    };
  }

  // Larik ganda 2 pola huruf (seperti D, Q, G, O, J, M, ...)
  const oddStart = pick([0, 1, 2, 3, 4], rng); // A..E
  const oddStep = pick([2, 3, 4], rng);
  const evenStart = pick([14, 15, 16, 17, 18, 19], rng); // O..T
  const evenStep = pick([-2, -3], rng);
  const seq = [
    ALPHABET[oddStart],
    ALPHABET[evenStart],
    ALPHABET[oddStart + oddStep],
    ALPHABET[evenStart + evenStep],
    ALPHABET[oddStart + 2 * oddStep],
    ALPHABET[evenStart + 2 * evenStep]
  ];
  const ansPos = oddStart + 3 * oddStep;
  const correctLabel = ALPHABET[ansPos];
  const candidates = [
    ALPHABET[Math.max(0, ansPos - 1)],
    ALPHABET[Math.min(25, ansPos + 1)],
    ALPHABET[Math.max(0, ansPos - 2)],
    ALPHABET[Math.min(25, ansPos + 2)],
    ALPHABET[Math.max(0, evenStart + 3 * evenStep)]
  ];
  const used = new Set([correctLabel]);
  const distractors = [];
  for (const c of shuffle(candidates, rng)) {
    if (!used.has(c)) {
      used.add(c);
      distractors.push({ label: c, html: c, correct: false });
    }
    if (distractors.length === 3) break;
  }

  return {
    mode: 'patterns',
    tag: 'Deret Huruf Larik Ganda',
    promptHtml: `${seq.join(', &nbsp;')}, &nbsp;<strong>…</strong>`,
    options: shuffle(
      [{ label: correctLabel, html: correctLabel, correct: true }, ...distractors],
      rng
    ),
    answerLabel: correctLabel,
    trickHint: `Fokus larik ganjil (suku 1, 3, 5, 7): ${seq[0]}(${oddStart + 1}) → ${seq[2]}(${oddStart + oddStep + 1}) → ${seq[4]}(${oddStart + 2 * oddStep + 1}) [+${oddStep}] → posisi ${ansPos + 1} = ${correctLabel}.`
  };
}

/**
 * Generator Sifat Distributif Faktor Kembar (Pola IMG_0341 atas: 76,4×9 + 23,6×9)
 */
function genDistributiveDrill(rng) {
  const sumTarget = pick([100, 100, 200, 50], rng);
  const factor = pick([7, 8, 9, 12, 14, 15, 16, 18, 25], rng);
  const decPart = pick([0.2, 0.3, 0.4, 0.6, 0.7, 0.8], rng);
  const aInt = Math.floor(sumTarget * (0.25 + rng() * 0.5));
  const a = Math.round((aInt + decPart) * 10) / 10;
  const b = Math.round((sumTarget - a) * 10) / 10;
  const answer = sumTarget * factor;

  return {
    mode: 'patterns',
    tag: 'Sifat Distributif',
    promptHtml: `${formatIdNumber(a)} &times; ${factor} + ${formatIdNumber(b)} &times; ${factor} = …`,
    options: buildNumericOptions(answer, [-factor, factor, -100, 100, -10, 10, 50, -50], rng),
    answerLabel: formatIdNumber(answer),
    trickHint: `Keluarkan faktor kembar ${factor}: (${formatIdNumber(a)} + ${formatIdNumber(b)}) × ${factor} = ${sumTarget} × ${factor} = ${formatIdNumber(answer)}.`
  };
}

/**
 * Generator Persentase Balik x% (Pola IMG_0341 bawah: 580 adalah x% dari 1450)
 */
const REVERSE_PERCENT_BANK = [
  { a: 580, b: 1450, x: 40 },
  { a: 270, b: 720, x: 37.5 },
  { a: 180, b: 450, x: 40 },
  { a: 210, b: 840, x: 25 },
  { a: 360, b: 600, x: 60 },
  { a: 175, b: 700, x: 25 },
  { a: 375, b: 600, x: 62.5 },
  { a: 135, b: 900, x: 15 },
  { a: 420, b: 1200, x: 35 },
  { a: 225, b: 1800, x: 12.5 }
];

function genReversePercentDrill(rng) {
  const item = pick(REVERSE_PERCENT_BANK, rng);
  return {
    mode: 'patterns',
    tag: 'Cari Persentase x%',
    promptHtml: `<strong>${formatIdNumber(item.a)}</strong> adalah <strong>x%</strong> dari <strong>${formatIdNumber(item.b)}</strong>. Nilai x = …`,
    options: buildNumericOptions(item.x, [-10, -5, -2.5, 2.5, 5, 10, 12.5, -12.5], rng),
    answerLabel: formatIdNumber(item.x),
    trickHint: `Tulis x = (${formatIdNumber(item.a)} × 100) / ${formatIdNumber(item.b)}, coret angka nol lalu sederhanakan pecahannya → x = ${formatIdNumber(item.x)}.`
  };
}

export function generateDrillQuestion(mode = 'fractions', rng = Math.random) {
  if (mode === 'fractions') {
    return genFractionReflex(rng);
  }
  if (mode === 'cancellation') {
    return genCancellationDrill(rng);
  }
  if (mode === 'patterns') {
    const roll = rng();
    if (roll < 0.25) return genChainedRatioDrill(rng);
    if (roll < 0.5) return genLetterSequenceDrill(rng);
    if (roll < 0.75) return genDistributiveDrill(rng);
    return genReversePercentDrill(rng);
  }

  const roll = rng();
  if (roll < 0.14) return genFractionReflex(rng);
  if (roll < 0.28) return genCancellationDrill(rng);
  if (roll < 0.40) return genChainedRatioDrill(rng);
  if (roll < 0.52) return genLetterSequenceDrill(rng);
  if (roll < 0.64) return genDistributiveDrill(rng);
  if (roll < 0.76) return genReversePercentDrill(rng);
  if (roll < 0.85) return genDiffSquaresDrill(rng);
  if (roll < 0.93) return genSquareEnding5Drill(rng);
  return rng() < 0.5 ? genCommutativePercentDrill(rng) : genFastMultiplyDrill(rng);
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
