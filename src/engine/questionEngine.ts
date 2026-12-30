import {DICTIONARY_ENTRIES} from '../data/dictionary';
import {DictionaryEntry, Difficulty} from '../types';

export const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

const NUMBER_WORDS_ID: Record<number, string> = {
  0: 'Nol',
  1: 'Satu',
  2: 'Dua',
  3: 'Tiga',
  4: 'Empat',
  5: 'Lima',
  6: 'Enam',
  7: 'Tujuh',
  8: 'Delapan',
  9: 'Sembilan',
  10: 'Sepuluh',
  11: 'Sebelas',
  12: 'Dua belas',
  13: 'Tiga belas',
  14: 'Empat belas',
  15: 'Lima belas',
  16: 'Enam belas',
  17: 'Tujuh belas',
  18: 'Delapan belas',
  19: 'Sembilan belas',
};

const TENS_ID: Record<number, string> = {
  2: 'Dua puluh',
  3: 'Tiga puluh',
  4: 'Empat puluh',
  5: 'Lima puluh',
  6: 'Enam puluh',
  7: 'Tujuh puluh',
  8: 'Delapan puluh',
  9: 'Sembilan puluh',
};

export function numberToWordsId(n: number): string {
  if (n < 0) return String(n);
  if (n < 20) return NUMBER_WORDS_ID[n] ?? String(n);
  if (n === 100) return 'Seratus';
  const tens = Math.floor(n / 10);
  const ones = n % 10;
  if (ones === 0) return TENS_ID[tens] ?? String(n);
  return `${TENS_ID[tens]} ${NUMBER_WORDS_ID[ones].toLowerCase()}`;
}

export function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function pickUniqueOptions<T>(correct: T, pool: T[], count = 4): T[] {
  const unique = new Set<T>([correct]);
  const shuffledPool = shuffle(pool);
  for (const item of shuffledPool) {
    if (unique.size >= count) break;
    unique.add(item);
  }
  return shuffle(Array.from(unique));
}

// ---------- SHAPES & COLORS ----------
export interface ShapeDef {
  id: string;
  label: string;
  en: string;
  sides: string;
}

export interface ColorDef {
  id: string;
  label: string;
  en: string;
  hex: string;
  textDark?: boolean;
}

export const SHAPES: ShapeDef[] = [
  {id: 'circle', label: 'Lingkaran', en: 'Circle', sides: 'Bundar tanpa sudut'},
  {id: 'square', label: 'Persegi', en: 'Square', sides: '4 sisi sama panjang'},
  {id: 'triangle', label: 'Segitiga', en: 'Triangle', sides: '3 sisi dan 3 sudut'},
  {id: 'rectangle', label: 'Persegi Panjang', en: 'Rectangle', sides: '4 sisi, 2 panjang 2 pendek'},
  {id: 'star', label: 'Bintang', en: 'Star', sides: '5 ujung lancip'},
  {id: 'heart', label: 'Hati', en: 'Heart', sides: 'Bentuk simbol cinta'},
  {id: 'oval', label: 'Oval', en: 'Oval', sides: 'Lonjong seperti telur'},
  {id: 'diamond', label: 'Belah Ketupat', en: 'Diamond', sides: 'Seperti layang-layang'},
];

export const COLORS: ColorDef[] = [
  {id: 'red', label: 'Merah', en: 'Red', hex: '#EF4444'},
  {id: 'blue', label: 'Biru', en: 'Blue', hex: '#0EA5E9'},
  {id: 'yellow', label: 'Kuning', en: 'Yellow', hex: '#FACC15', textDark: true},
  {id: 'green', label: 'Hijau', en: 'Green', hex: '#10B981'},
  {id: 'orange', label: 'Jingga', en: 'Orange', hex: '#F97316'},
  {id: 'purple', label: 'Ungu', en: 'Purple', hex: '#8B5CF6'},
  {id: 'pink', label: 'Merah Muda', en: 'Pink', hex: '#EC4899'},
  {id: 'brown', label: 'Coklat', en: 'Brown', hex: '#92400E'},
  {id: 'teal', label: 'Biru Toska', en: 'Teal', hex: '#14B8A6'},
  {id: 'black', label: 'Hitam', en: 'Black', hex: '#1E293B'},
];

// ---------- 1. LETTERS & NUMBERS QUESTIONS ----------
export interface LetterQuestion {
  id: string;
  kind: 'upper_to_lower' | 'lower_to_upper' | 'initial_word' | 'find_letter' | 'number_match';
  prompt: string;
  speakText: string;
  displayMain: string;
  displaySub?: string;
  correct: string;
  options: string[];
  hint: string;
}

export function generateLetterQuestions(count: number, difficulty: Difficulty): LetterQuestion[] {
  const used = new Set<string>();
  const questions: LetterQuestion[] = [];
  let attempts = 0;

  const maxAttempts = Math.max(300, count * 20);
  while (questions.length < count && attempts < maxAttempts) {
    attempts++;
    const allowReuse = attempts > Math.max(160, count * 10);
    const roll = Math.random();
    const kinds: LetterQuestion['kind'][] =
      difficulty === 'easy'
        ? ['find_letter', 'upper_to_lower', 'number_match']
        : difficulty === 'medium'
          ? ['upper_to_lower', 'lower_to_upper', 'initial_word', 'number_match']
          : ['lower_to_upper', 'initial_word', 'upper_to_lower', 'find_letter'];
    const kind = roll < 0.15 ? 'number_match' : pickRandom(kinds);

    if (kind === 'upper_to_lower') {
      const ch = pickRandom(ALPHABET);
      const key = `u2l_${ch}`;
      if (!allowReuse && used.has(key)) continue;
      used.add(key);
      const lower = ch.toLowerCase();
      const options = pickUniqueOptions(lower, ALPHABET.map((c) => c.toLowerCase()), 4);
      questions.push({
        id: key,
        kind,
        prompt: `Mana huruf kecil dari huruf ${ch}?`,
        speakText: `Mana huruf kecil dari huruf ${ch}?`,
        displayMain: ch,
        displaySub: 'Huruf Besar',
        correct: lower,
        options,
        hint: `Pasangan kecilnya adalah "${lower}"`,
      });
    } else if (kind === 'lower_to_upper') {
      const ch = pickRandom(ALPHABET);
      const lower = ch.toLowerCase();
      const key = `l2u_${ch}`;
      if (!allowReuse && used.has(key)) continue;
      used.add(key);
      const options = pickUniqueOptions(ch, ALPHABET, 4);
      questions.push({
        id: key,
        kind,
        prompt: `Mana huruf besar dari huruf "${lower}"?`,
        speakText: `Mana huruf besar dari huruf ${ch}?`,
        displayMain: lower,
        displaySub: 'Huruf Kecil',
        correct: ch,
        options,
        hint: `Pasangan besarnya adalah "${ch}"`,
      });
    } else if (kind === 'initial_word') {
      const entry = pickRandom(DICTIONARY_ENTRIES);
      const first = entry.word[0].toUpperCase();
      const key = `init_${entry.id}`;
      if (!allowReuse && used.has(key)) continue;
      used.add(key);
      const options = pickUniqueOptions(first, ALPHABET, 4);
      questions.push({
        id: key,
        kind,
        prompt: `Kata "${entry.word}" dimulai dari huruf apa?`,
        speakText: `Kata ${entry.word} dimulai dari huruf apa?`,
        displayMain: entry.icon,
        displaySub: entry.word,
        correct: first,
        options,
        hint: `Lihat huruf pertama pada "${entry.word}"`,
      });
    } else if (kind === 'find_letter') {
      const ch = pickRandom(ALPHABET);
      const key = `find_${ch}`;
      if (!allowReuse && used.has(key)) continue;
      used.add(key);
      const options = pickUniqueOptions(ch, ALPHABET, 4);
      questions.push({
        id: key,
        kind,
        prompt: `Dengarkan lalu pilih huruf "${ch}"`,
        speakText: `Pilih huruf ${ch}`,
        displayMain: '🔊',
        displaySub: `Cari huruf ${ch}`,
        correct: ch,
        options,
        hint: `Huruf yang dicari berbentuk ${ch}`,
      });
    } else {
      const maxNum = difficulty === 'easy' ? 10 : difficulty === 'medium' ? 20 : 50;
      const n = randomInt(1, maxNum);
      const key = `num_${n}`;
      if (!allowReuse && used.has(key)) continue;
      used.add(key);
      const word = numberToWordsId(n);
      const pool = Array.from({length: maxNum}, (_, i) => String(i + 1));
      const options = pickUniqueOptions(String(n), pool, 4);
      questions.push({
        id: key,
        kind,
        prompt: `Mana angka "${word}"?`,
        speakText: `Mana angka ${word}?`,
        displayMain: word,
        displaySub: 'Kenali Angka',
        correct: String(n),
        options,
        hint: `Angka "${word}" ditulis ${n}`,
      });
    }
  }
  return questions;
}

// ---------- 2. SHAPES & COLORS QUESTIONS ----------
export interface ShapeColorQuestion {
  id: string;
  kind: 'match_shape' | 'match_color' | 'match_both';
  prompt: string;
  speakText: string;
  targetShape: ShapeDef;
  targetColor: ColorDef;
  correctOptionId: string;
  options: {id: string; label: string; shape: ShapeDef; color: ColorDef}[];
  hint: string;
}

export function generateShapeColorQuestions(count: number, difficulty: Difficulty): ShapeColorQuestion[] {
  const shapePool = difficulty === 'easy' ? SHAPES.slice(0, 4) : difficulty === 'medium' ? SHAPES.slice(0, 6) : SHAPES;
  const colorPool = difficulty === 'easy' ? COLORS.slice(0, 5) : difficulty === 'medium' ? COLORS.slice(0, 8) : COLORS;
  const used = new Set<string>();
  const questions: ShapeColorQuestion[] = [];
  let attempts = 0;

  const maxAttempts = Math.max(300, count * 20);
  while (questions.length < count && attempts < maxAttempts) {
    attempts++;
    const allowReuse = attempts > Math.max(160, count * 10);
    const targetShape = pickRandom(shapePool);
    const targetColor = pickRandom(colorPool);
    const kind: ShapeColorQuestion['kind'] =
      difficulty === 'easy'
        ? pickRandom(['match_shape', 'match_color'])
        : difficulty === 'medium'
          ? pickRandom(['match_shape', 'match_color', 'match_both'])
          : pickRandom(['match_both', 'match_shape', 'match_color']);
    const key = `${kind}_${targetShape.id}_${targetColor.id}`;
    if (!allowReuse && used.has(key)) continue;
    used.add(key);

    if (kind === 'match_shape') {
      const chosenShapes = pickUniqueOptions(targetShape, shapePool, 4);
      const options = chosenShapes.map((s) => ({
        id: s.id,
        label: s.label,
        shape: s,
        color: targetColor,
      }));
      questions.push({
        id: key,
        kind,
        prompt: `Pilih bentuk ${targetShape.label}!`,
        speakText: `Mana bentuk ${targetShape.label}?`,
        targetShape,
        targetColor,
        correctOptionId: targetShape.id,
        options,
        hint: targetShape.sides,
      });
    } else if (kind === 'match_color') {
      const chosenColors = pickUniqueOptions(targetColor, colorPool, 4);
      const options = chosenColors.map((c) => ({
        id: c.id,
        label: c.label,
        shape: targetShape,
        color: c,
      }));
      questions.push({
        id: key,
        kind,
        prompt: `Pilih benda berwarna ${targetColor.label}!`,
        speakText: `Mana warna ${targetColor.label}?`,
        targetShape,
        targetColor,
        correctOptionId: targetColor.id,
        options,
        hint: `Cari yang berwarna ${targetColor.label}`,
      });
    } else {
      const correctId = `${targetShape.id}_${targetColor.id}`;
      const options: ShapeColorQuestion['options'] = [
        {id: correctId, label: `${targetShape.label} ${targetColor.label}`, shape: targetShape, color: targetColor},
      ];
      // Add smart distractors
      const distractors: [ShapeDef, ColorDef][] = [
        [targetShape, pickRandom(colorPool.filter((c) => c.id !== targetColor.id))],
        [pickRandom(shapePool.filter((s) => s.id !== targetShape.id)), targetColor],
        [
          pickRandom(shapePool.filter((s) => s.id !== targetShape.id)),
          pickRandom(colorPool.filter((c) => c.id !== targetColor.id)),
        ],
      ];
      for (const [s, c] of distractors) {
        const oid = `${s.id}_${c.id}`;
        if (!options.some((o) => o.id === oid)) {
          options.push({id: oid, label: `${s.label} ${c.label}`, shape: s, color: c});
        }
      }
      questions.push({
        id: key,
        kind,
        prompt: `Cari ${targetShape.label} berwarna ${targetColor.label}!`,
        speakText: `Cari ${targetShape.label} berwarna ${targetColor.label}`,
        targetShape,
        targetColor,
        correctOptionId: correctId,
        options: shuffle(options),
        hint: `Perhatikan bentuk (${targetShape.label}) dan warnanya (${targetColor.label})`,
      });
    }
  }
  return questions;
}

// ---------- 3. WORD GUESS & READING QUESTIONS (1,400+ UNIQUE POOL) ----------
export interface WordQuestion {
  id: string;
  kind: 'pic_to_word' | 'missing_letter' | 'scramble' | 'word_to_pic';
  entry: DictionaryEntry;
  prompt: string;
  speakText: string;
  maskedWord?: string;
  missingIndex?: number;
  correct: string;
  options: string[];
  scrambledLetters?: string[];
  hint: string;
}

export function getWordsByDifficulty(difficulty: Difficulty): DictionaryEntry[] {
  const singleWords = DICTIONARY_ENTRIES.filter((e) => /^[A-Za-z]+$/.test(e.word));
  if (difficulty === 'easy') {
    return singleWords.filter((e) => e.word.length <= 5);
  }
  if (difficulty === 'medium') {
    return singleWords.filter((e) => e.word.length >= 4 && e.word.length <= 6);
  }
  return singleWords.filter((e) => e.word.length >= 5);
}

export function generateWordQuestions(count: number, difficulty: Difficulty): WordQuestion[] {
  const pool = getWordsByDifficulty(difficulty);
  const used = new Set<string>();
  const questions: WordQuestion[] = [];
  let attempts = 0;

  const maxAttempts = Math.max(360, count * 20);
  while (questions.length < count && attempts < maxAttempts) {
    attempts++;
    const allowReuse = attempts > Math.max(200, count * 10);
    const entry = pickRandom(pool);
    const upper = entry.word.toUpperCase();
    const kinds: WordQuestion['kind'][] =
      difficulty === 'easy'
        ? ['pic_to_word', 'word_to_pic', 'missing_letter']
        : difficulty === 'medium'
          ? ['missing_letter', 'pic_to_word', 'word_to_pic', 'scramble']
          : ['scramble', 'missing_letter', 'pic_to_word', 'word_to_pic'];
    const kind = pickRandom(kinds);
    const key = `${kind}_${entry.id}`;
    if (!allowReuse && used.has(key)) continue;
    used.add(key);

    if (kind === 'pic_to_word') {
      const sameCat = DICTIONARY_ENTRIES.filter((e) => e.id !== entry.id && e.category === entry.category).map(
        (e) => e.word
      );
      const otherWords = DICTIONARY_ENTRIES.filter((e) => e.id !== entry.id).map((e) => e.word);
      const distractorPool = sameCat.length >= 3 ? [...sameCat, ...otherWords.slice(0, 6)] : otherWords;
      questions.push({
        id: key,
        kind,
        entry,
        prompt: 'Pilih kata yang sesuai gambar ini:',
        speakText: `Apa nama gambar ini?`,
        correct: entry.word,
        options: pickUniqueOptions(entry.word, distractorPool, 4),
        hint: `Suku katanya: ${entry.syllables}`,
      });
    } else if (kind === 'word_to_pic') {
      const otherEntries = DICTIONARY_ENTRIES.filter((e) => e.id !== entry.id);
      const options = pickUniqueOptions(
        entry.id,
        otherEntries.map((e) => e.id),
        4
      );
      questions.push({
        id: key,
        kind,
        entry,
        prompt: `Mana gambar untuk kata "${entry.word}"?`,
        speakText: `Mana gambar ${entry.word}?`,
        correct: entry.id,
        options,
        hint: entry.exampleId,
      });
    } else if (kind === 'missing_letter') {
      const idx = difficulty === 'easy' ? 0 : randomInt(0, upper.length - 1);
      const missingChar = upper[idx];
      const masked = upper
        .split('')
        .map((c, i) => (i === idx ? '_' : c))
        .join(' ');
      questions.push({
        id: key,
        kind,
        entry,
        prompt: 'Lengkapi huruf yang hilang:',
        speakText: `Lengkapi huruf yang hilang untuk kata ${entry.word}`,
        maskedWord: masked,
        missingIndex: idx,
        correct: missingChar,
        options: pickUniqueOptions(missingChar, ALPHABET, 4),
        hint: `Kata lengkapnya: ${entry.syllables}`,
      });
    } else {
      let scrambled = shuffle(upper.split(''));
      if (scrambled.join('') === upper && upper.length > 1) {
        scrambled = [...upper.slice(1).split(''), upper[0]];
      }
      questions.push({
        id: key,
        kind,
        entry,
        prompt: 'Susun huruf menjadi kata yang benar:',
        speakText: `Susun huruf menjadi kata ${entry.word}`,
        correct: upper,
        options: [],
        scrambledLetters: scrambled,
        hint: `Dimulai dengan huruf "${upper[0]}" (${entry.syllables})`,
      });
    }
  }
  return questions;
}

// ---------- 4. MATH VISUAL QUESTIONS (2,000+ UNIQUE POOL) ----------
export interface MathQuestion {
  id: string;
  kind: 'count_visual' | 'addition' | 'subtraction' | 'before_after' | 'missing_sequence';
  prompt: string;
  speakText: string;
  visualEmoji?: string;
  visualCount?: number;
  equationDisplay?: string;
  sequenceDisplay?: (number | null)[];
  addVisual?: {a: number; b: number; emoji: string; op: '+' | '-'};
  correct: number;
  options: number[];
  hint: string;
}

const COUNT_EMOJIS = ['🍎', '⭐', '🌸', '🍓', '🦆', '🎈', '🍪', '🐟', '🍊', '🦋'];

export function generateMathQuestions(count: number, difficulty: Difficulty): MathQuestion[] {
  const used = new Set<string>();
  const questions: MathQuestion[] = [];
  let attempts = 0;

  const maxAttempts = Math.max(400, count * 20);
  while (questions.length < count && attempts < maxAttempts) {
    attempts++;
    const allowReuse = attempts > Math.max(240, count * 12);
    const kinds: MathQuestion['kind'][] =
      difficulty === 'easy'
        ? ['count_visual', 'addition', 'before_after', 'missing_sequence']
        : difficulty === 'medium'
          ? ['count_visual', 'addition', 'subtraction', 'before_after', 'missing_sequence']
          : ['addition', 'subtraction', 'before_after', 'missing_sequence'];
    const kind = pickRandom(kinds);

    if (kind === 'count_visual') {
      const maxC = difficulty === 'easy' ? 10 : 16;
      const n = randomInt(2, maxC);
      const emoji = pickRandom(COUNT_EMOJIS);
      const key = `cnt_${n}_${emoji}`;
      if (!allowReuse && used.has(key)) continue;
      used.add(key);
      const pool = Array.from({length: 7}, (_, i) => n - 3 + i).filter((x) => x >= 1 && x <= 20);
      questions.push({
        id: key,
        kind,
        prompt: 'Ada berapa benda di bawah ini?',
        speakText: `Hitung ada berapa jumlah bendanya?`,
        visualEmoji: emoji,
        visualCount: n,
        correct: n,
        options: pickUniqueOptions(n, pool, 4),
        hint: `Hitung satu per satu mulai dari 1 hingga ${n}`,
      });
    } else if (kind === 'addition') {
      const maxSum = difficulty === 'easy' ? 10 : difficulty === 'medium' ? 20 : 60;
      const a = randomInt(1, Math.min(maxSum - 1, difficulty === 'hard' ? 35 : 10));
      const b = randomInt(1, Math.min(maxSum - a, difficulty === 'hard' ? 25 : 10));
      const sum = a + b;
      const key = `add_${a}_${b}`;
      if (!allowReuse && used.has(key)) continue;
      used.add(key);
      const pool = Array.from({length: 11}, (_, i) => sum - 5 + i).filter((x) => x >= 0 && x <= 100);
      questions.push({
        id: key,
        kind,
        prompt: `Berapa hasil ${a} + ${b}?`,
        speakText: `Berapa hasil ${a} ditambah ${b}?`,
        equationDisplay: `${a} + ${b} = ?`,
        addVisual: a <= 10 && b <= 10 ? {a, b, emoji: pickRandom(COUNT_EMOJIS), op: '+'} : undefined,
        correct: sum,
        options: pickUniqueOptions(sum, pool, 4),
        hint: `Mulai dari angka ${a}, lalu maju ${b} langkah.`,
      });
    } else if (kind === 'subtraction') {
      const maxA = difficulty === 'easy' ? 10 : difficulty === 'medium' ? 20 : 60;
      const a = randomInt(3, maxA);
      const b = randomInt(1, Math.min(a - 1, difficulty === 'hard' ? 25 : 10));
      const ans = a - b;
      const key = `sub_${a}_${b}`;
      if (!allowReuse && used.has(key)) continue;
      used.add(key);
      const pool = Array.from({length: 11}, (_, i) => ans - 5 + i).filter((x) => x >= 0 && x <= 100);
      questions.push({
        id: key,
        kind,
        prompt: `Berapa hasil ${a} − ${b}?`,
        speakText: `Berapa hasil ${a} dikurang ${b}?`,
        equationDisplay: `${a} − ${b} = ?`,
        addVisual: a <= 12 && b <= 10 ? {a, b, emoji: pickRandom(COUNT_EMOJIS), op: '-'} : undefined,
        correct: ans,
        options: pickUniqueOptions(ans, pool, 4),
        hint: `Mulai dari ${a}, lalu mundur ${b} langkah.`,
      });
    } else if (kind === 'before_after') {
      const maxN = difficulty === 'easy' ? 15 : difficulty === 'medium' ? 40 : 99;
      const isAfter = Math.random() < 0.5;
      const base = randomInt(2, maxN - 1);
      const ans = isAfter ? base + 1 : base - 1;
      const key = `ba_${isAfter ? 'a' : 'b'}_${base}`;
      if (!allowReuse && used.has(key)) continue;
      used.add(key);
      const pool = Array.from({length: 9}, (_, i) => ans - 4 + i).filter((x) => x >= 1 && x <= 100);
      questions.push({
        id: key,
        kind,
        prompt: isAfter ? `Angka sesudah ${base} adalah...` : `Angka sebelum ${base} adalah...`,
        speakText: isAfter ? `Angka sesudah ${base} adalah berapa?` : `Angka sebelum ${base} adalah berapa?`,
        sequenceDisplay: isAfter ? [base, null] : [null, base],
        correct: ans,
        options: pickUniqueOptions(ans, pool, 4),
        hint: isAfter ? `Tambahkan 1 ke angka ${base}` : `Kurangi 1 dari angka ${base}`,
      });
    } else {
      const step = difficulty === 'easy' ? 1 : difficulty === 'medium' ? pickRandom([1, 2]) : pickRandom([2, 5, 10]);
      const startMax = difficulty === 'easy' ? 12 : difficulty === 'medium' ? 30 : Math.max(10, 100 - step * 4);
      const start = randomInt(1, startMax);
      const seq = [start, start + step, start + step * 2, start + step * 3];
      const missingPos = randomInt(1, 3);
      const ans = seq[missingPos];
      const key = `seq_${start}_${step}_${missingPos}`;
      if (!allowReuse && used.has(key)) continue;
      used.add(key);
      const pool = Array.from({length: 9}, (_, i) => ans + (i - 4) * step).filter((x) => x >= 1 && x <= 100);
      if (pool.length < 4) pool.push(ans + 1, ans + 2, Math.max(1, ans - 1));
      questions.push({
        id: key,
        kind,
        prompt: 'Angka berapa untuk melengkapi urutan?',
        speakText: 'Angka berapa yang melengkapi urutan ini?',
        sequenceDisplay: seq.map((v, i) => (i === missingPos ? null : v)),
        correct: ans,
        options: pickUniqueOptions(ans, pool, 4),
        hint: `Polanya bertambah +${step} setiap langkah.`,
      });
    }
  }
  return questions;
}

// ---------- 5. MEMORY PAIRS ----------
export interface MemoryCard {
  uid: string;
  pairId: string;
  kind: 'letter_upper' | 'letter_lower' | 'word_icon';
  display: string;
  subLabel?: string;
  speakText: string;
  bg: string;
}

export function generateMemoryDeck(pairCount: number, difficulty: Difficulty): MemoryCard[] {
  const mode = difficulty === 'easy' ? 'upper_lower' : difficulty === 'medium' ? 'mixed' : 'letter_pic';
  const cards: MemoryCard[] = [];
  const chosenLetters = shuffle(ALPHABET).slice(0, pairCount);
  const bgs = ['#E0F2FE', '#FFE4E6', '#FEF3C7', '#D1FAE5', '#EDE9FE', '#FCE7F3', '#CCFBF1', '#FFEDD5'];

  chosenLetters.forEach((ch, idx) => {
    const bg = bgs[idx % bgs.length];
    const matchingWord = DICTIONARY_ENTRIES.find((e) => e.word[0].toUpperCase() === ch);
    const usePic = (mode === 'letter_pic' || (mode === 'mixed' && idx % 2 === 1)) && matchingWord;

    if (usePic && matchingWord) {
      cards.push({
        uid: `a_${ch}`,
        pairId: ch,
        kind: 'letter_upper',
        display: ch,
        subLabel: `Huruf ${ch}`,
        speakText: `Huruf ${ch}`,
        bg,
      });
      cards.push({
        uid: `b_${ch}`,
        pairId: ch,
        kind: 'word_icon',
        display: matchingWord.icon,
        subLabel: matchingWord.word,
        speakText: matchingWord.word,
        bg,
      });
    } else {
      cards.push({
        uid: `a_${ch}`,
        pairId: ch,
        kind: 'letter_upper',
        display: ch,
        subLabel: 'Besar',
        speakText: `Huruf besar ${ch}`,
        bg,
      });
      cards.push({
        uid: `b_${ch}`,
        pairId: ch,
        kind: 'letter_lower',
        display: ch.toLowerCase(),
        subLabel: 'Kecil',
        speakText: `Huruf kecil ${ch}`,
        bg,
      });
    }
  });

  return shuffle(cards);
}

// ---------- 6. PATTERN SEQUENCE ----------
export interface PatternToken {
  id: string;
  shape: ShapeDef;
  color: ColorDef;
}

export interface PatternQuestion {
  id: string;
  patternLabel: string;
  sequence: PatternToken[]; // 5 shown + 1 missing
  correct: PatternToken;
  options: PatternToken[];
  hint: string;
}

export function generatePatternQuestions(count: number, difficulty: Difficulty): PatternQuestion[] {
  const templates: {label: string; indices: number[]}[] =
    difficulty === 'easy'
      ? [
          {label: 'ABAB', indices: [0, 1, 0, 1, 0, 1]},
          {label: 'AABB', indices: [0, 0, 1, 1, 0, 0]},
        ]
      : difficulty === 'medium'
        ? [
            {label: 'ABAB', indices: [0, 1, 0, 1, 0, 1]},
            {label: 'AABB', indices: [0, 0, 1, 1, 0, 0]},
            {label: 'AAB', indices: [0, 0, 1, 0, 0, 1]},
            {label: 'ABC', indices: [0, 1, 2, 0, 1, 2]},
          ]
        : [
            {label: 'ABC', indices: [0, 1, 2, 0, 1, 2]},
            {label: 'ABBC', indices: [0, 1, 1, 2, 0, 1]},
            {label: 'AABC', indices: [0, 0, 1, 2, 0, 0]},
            {label: 'ABAC', indices: [0, 1, 0, 2, 0, 1]},
          ];

  const questions: PatternQuestion[] = [];
  for (let q = 0; q < count; q++) {
    const tpl = pickRandom(templates);
    const chosenShapes = shuffle(SHAPES.slice(0, 6)).slice(0, 3);
    const chosenColors = shuffle(COLORS.slice(0, 7)).slice(0, 3);
    const tokens: PatternToken[] = [0, 1, 2].map((i) => ({
      id: `${chosenShapes[i].id}_${chosenColors[i].id}`,
      shape: chosenShapes[i],
      color: chosenColors[i],
    }));

    const fullSeq = tpl.indices.map((i) => tokens[i]);
    const shown = fullSeq.slice(0, 5);
    const correct = fullSeq[5];

    const distractorSet = new Map<string, PatternToken>();
    distractorSet.set(correct.id, correct);
    for (const t of tokens) distractorSet.set(t.id, t);
    while (distractorSet.size < 4) {
      const s = pickRandom(SHAPES.slice(0, 6));
      const c = pickRandom(COLORS.slice(0, 7));
      const tk: PatternToken = {id: `${s.id}_${c.id}`, shape: s, color: c};
      distractorSet.set(tk.id, tk);
    }

    questions.push({
      id: `pat_${q}_${tpl.label}_${correct.id}`,
      patternLabel: tpl.label,
      sequence: shown,
      correct,
      options: shuffle(Array.from(distractorSet.values())).slice(0, 4),
      hint: `Amati pola berulang: ${shown[0].shape.label} ${shown[0].color.label}, ...`,
    });
  }
  return questions;
}

// ---------- 7. COMPARISON (BESAR/KECIL & BANYAK/SEDIKIT) ----------
export interface CompareQuestion {
  id: string;
  kind: 'more_less_visual' | 'big_small_visual' | 'symbol_compare';
  prompt: string;
  speakText: string;
  leftEmoji: string;
  rightEmoji: string;
  leftValue: number;
  rightValue: number;
  leftScale?: number;
  rightScale?: number;
  askTarget?: 'more' | 'less' | 'big' | 'small';
  correct: 'left' | 'right' | 'equal' | '<' | '>' | '=';
  hint: string;
}

export function generateCompareQuestions(count: number, difficulty: Difficulty): CompareQuestion[] {
  const questions: CompareQuestion[] = [];
  const used = new Set<string>();
  let attempts = 0;

  const maxAttempts = Math.max(320, count * 20);
  while (questions.length < count && attempts < maxAttempts) {
    attempts++;
    const allowReuse = attempts > Math.max(180, count * 10);
    const kinds: CompareQuestion['kind'][] =
      difficulty === 'easy'
        ? ['more_less_visual', 'big_small_visual']
        : difficulty === 'medium'
          ? ['more_less_visual', 'big_small_visual', 'symbol_compare']
          : ['symbol_compare', 'more_less_visual'];
    const kind = pickRandom(kinds);

    if (kind === 'more_less_visual') {
      const emoji = pickRandom(COUNT_EMOJIS);
      const maxC = difficulty === 'easy' ? 7 : 12;
      const a = randomInt(1, maxC);
      let b = randomInt(1, maxC);
      if (a === b) b = a === maxC ? a - 1 : a + 1;
      const askTarget = pickRandom(['more', 'less'] as const);
      const key = `ml_${a}_${b}_${askTarget}`;
      if (!allowReuse && used.has(key)) continue;
      used.add(key);
      questions.push({
        id: key,
        kind,
        prompt: askTarget === 'more' ? 'Mana kelompok yang LEBIH BANYAK?' : 'Mana kelompok yang LEBIH SEDIKIT?',
        speakText: askTarget === 'more' ? 'Mana kelompok yang lebih banyak?' : 'Mana kelompok yang lebih sedikit?',
        leftEmoji: emoji,
        rightEmoji: emoji,
        leftValue: a,
        rightValue: b,
        askTarget,
        correct: askTarget === 'more' ? (a > b ? 'left' : 'right') : a < b ? 'left' : 'right',
        hint: `Kiri ada ${a}, kanan ada ${b}.`,
      });
    } else if (kind === 'big_small_visual') {
      const item = pickRandom(['🍎', '🐘', '🌻', '⚽', '🐟', '🧸', '🚗', '⭐']);
      const isLeftBig = Math.random() < 0.5;
      const askTarget = pickRandom(['big', 'small'] as const);
      const key = `bs_${item}_${isLeftBig}_${askTarget}`;
      if (!allowReuse && used.has(key)) continue;
      used.add(key);
      questions.push({
        id: key,
        kind,
        prompt: askTarget === 'big' ? 'Pilih gambar yang LEBIH BESAR!' : 'Pilih gambar yang LEBIH KECIL!',
        speakText: askTarget === 'big' ? 'Mana gambar yang lebih besar?' : 'Mana gambar yang lebih kecil?',
        leftEmoji: item,
        rightEmoji: item,
        leftValue: isLeftBig ? 2 : 1,
        rightValue: isLeftBig ? 1 : 2,
        leftScale: isLeftBig ? 1.45 : 0.68,
        rightScale: isLeftBig ? 0.68 : 1.45,
        askTarget,
        correct: askTarget === 'big' ? (isLeftBig ? 'left' : 'right') : isLeftBig ? 'right' : 'left',
        hint: `Bandingkan ukuran keduanya dengan teliti.`,
      });
    } else {
      const maxN = difficulty === 'medium' ? 30 : 100;
      const a = randomInt(1, maxN);
      const makeEqual = Math.random() < 0.2;
      const b = makeEqual ? a : randomInt(1, maxN);
      const key = `sym_${a}_${b}`;
      if (!allowReuse && used.has(key)) continue;
      used.add(key);
      const correct = a < b ? '<' : a > b ? '>' : '=';
      questions.push({
        id: key,
        kind,
        prompt: 'Pilih tanda yang tepat di antara kedua angka:',
        speakText: `Bandingkan angka ${a} dan angka ${b}`,
        leftEmoji: '',
        rightEmoji: '',
        leftValue: a,
        rightValue: b,
        correct,
        hint: a < b ? `${a} lebih kecil dari ${b} (<)` : a > b ? `${a} lebih besar dari ${b} (>)` : 'Keduanya sama besar (=)',
      });
    }
  }
  return questions;
}

// ---------- 8. ANALOG CLOCK & TIME ----------
export interface ClockQuestion {
  id: string;
  kind: 'read_clock' | 'day_activity';
  hour: number; // 1..12
  minute: number; // 0, 15, 30, 45
  prompt: string;
  speakText: string;
  activityIcon?: string;
  correct: string;
  options: string[];
  hint: string;
}

const TIME_ACTIVITIES = [
  {icon: '🌅', label: 'Bangun pagi & sarapan', period: 'Pagi', exampleHour: '06:00'},
  {icon: '🏫', label: 'Belajar di sekolah', period: 'Pagi', exampleHour: '09:00'},
  {icon: '🍱', label: 'Makan siang bersama', period: 'Siang', exampleHour: '12:00'},
  {icon: '⚽', label: 'Bermain di taman', period: 'Sore', exampleHour: '16:00'},
  {icon: '🌙', label: 'Tidur malam nyenyak', period: 'Malam', exampleHour: '21:00'},
  {icon: '🌇', label: 'Matahari terbenam', period: 'Sore', exampleHour: '17:30'},
];

export function formatClock(h: number, m: number): string {
  return `${String(h).padStart(2, '0')}.${String(m).padStart(2, '0')}`;
}

export function formatClockSpeak(h: number, m: number): string {
  if (m === 0) return `Jam ${h} tepat`;
  if (m === 30) return `Jam ${h} lebih tiga puluh menit`;
  return `Jam ${h} lebih ${m} menit`;
}

export function generateClockQuestions(count: number, difficulty: Difficulty): ClockQuestion[] {
  const minutePool = difficulty === 'easy' ? [0] : difficulty === 'medium' ? [0, 30] : [0, 15, 30, 45];
  const questions: ClockQuestion[] = [];
  const used = new Set<string>();
  let attempts = 0;

  const maxAttempts = Math.max(320, count * 20);
  while (questions.length < count && attempts < maxAttempts) {
    attempts++;
    const allowReuse = attempts > Math.max(180, count * 10);
    const useActivity = difficulty === 'easy' ? questions.length % 3 === 2 : questions.length % 4 === 3;
    if (useActivity) {
      const act = pickRandom(TIME_ACTIVITIES);
      const key = `act_${act.label}`;
      if (!allowReuse && used.has(key)) continue;
      used.add(key);
      questions.push({
        id: key,
        kind: 'day_activity',
        hour: parseInt(act.exampleHour.slice(0, 2), 10) % 12 || 12,
        minute: parseInt(act.exampleHour.slice(3, 5), 10),
        prompt: `"${act.label}" biasanya dilakukan pada waktu...`,
        speakText: `${act.label} biasanya dilakukan pada waktu kapan?`,
        activityIcon: act.icon,
        correct: act.period,
        options: ['Pagi', 'Siang', 'Sore', 'Malam'],
        hint: `Perhatikan gambar dan suasananya: ${act.icon}`,
      });
    } else {
      const hour = randomInt(1, 12);
      const minute = pickRandom(minutePool);
      const key = `clk_${hour}_${minute}`;
      if (!allowReuse && used.has(key)) continue;
      used.add(key);
      const correct = formatClock(hour, minute);
      const distractors: string[] = [];
      for (let i = 0; i < 8; i++) {
        const dh = ((hour + randomInt(1, 11) - 1) % 12) + 1;
        const dm = pickRandom(minutePool);
        const f = formatClock(dh, dm);
        if (f !== correct && !distractors.includes(f)) distractors.push(f);
      }
      questions.push({
        id: key,
        kind: 'read_clock',
        hour,
        minute,
        prompt: 'Pukul berapa yang ditunjukkan jarum jam?',
        speakText: 'Pukul berapa yang ditunjukkan jarum jam ini?',
        correct,
        options: pickUniqueOptions(correct, distractors, 4),
        hint: `Jarum pendek di ${hour}, jarum panjang di ${minute === 0 ? 12 : minute / 5}.`,
      });
    }
  }
  return questions;
}
