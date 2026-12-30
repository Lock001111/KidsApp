import {Difficulty, GameId} from '../types';

export interface GameMeta {
  id: GameId;
  title: string;
  shortTitle: string;
  description: string;
  icon: string;
  color: string;
  bgTint: string;
  shadowClass: string;
  ageHint: string;
  category: 'literacy' | 'numeracy' | 'logic';
  questionsPerSession: Record<Difficulty, number>;
  challengeSeconds: Record<Difficulty, number>;
  pointsPerQuestion: Record<Difficulty, number>;
}

export const GAME_LIST: GameMeta[] = [
  {
    id: 'letters',
    title: 'Huruf & Angka Interaktif',
    shortTitle: 'Huruf & Angka',
    description: 'Kenali huruf besar A–Z, kecil a–z, dan suara bacanya.',
    icon: '🔤',
    color: '#0EA5E9',
    bgTint: '#E0F2FE',
    shadowClass: 'play-btn-shadow-sky',
    ageHint: '3–6 thn',
    category: 'literacy',
    questionsPerSession: {easy: 8, medium: 10, hard: 12},
    challengeSeconds: {easy: 90, medium: 90, hard: 95},
    pointsPerQuestion: {easy: 10, medium: 15, hard: 20},
  },
  {
    id: 'shapes_colors',
    title: 'Bentuk & Warna',
    shortTitle: 'Bentuk & Warna',
    description: 'Cocokkan lingkaran, segitiga, bintang, dan 10 warna ceria.',
    icon: '🔺',
    color: '#F43F5E',
    bgTint: '#FFE4E6',
    shadowClass: 'play-btn-shadow-coral',
    ageHint: '3–5 thn',
    category: 'logic',
    questionsPerSession: {easy: 8, medium: 10, hard: 12},
    challengeSeconds: {easy: 90, medium: 90, hard: 90},
    pointsPerQuestion: {easy: 10, medium: 15, hard: 20},
  },
  {
    id: 'word_guess',
    title: 'Tebak & Susun Kata',
    shortTitle: 'Tebak Kata',
    description: 'Latih membaca dengan 1.000+ variasi kata & suku kata.',
    icon: '📖',
    color: '#F59E0B',
    bgTint: '#FEF3C7',
    shadowClass: 'play-btn-shadow-sun',
    ageHint: '4–7 thn',
    category: 'literacy',
    questionsPerSession: {easy: 6, medium: 8, hard: 10},
    challengeSeconds: {easy: 110, medium: 120, hard: 135},
    pointsPerQuestion: {easy: 15, medium: 20, hard: 25},
  },
  {
    id: 'math_visual',
    title: 'Berhitung 1–100',
    shortTitle: 'Berhitung',
    description: 'Papan angka 1–100, hitung gambar, tambah & kurang visual.',
    icon: '🧮',
    color: '#10B981',
    bgTint: '#D1FAE5',
    shadowClass: 'play-btn-shadow-emerald',
    ageHint: '4–7 thn',
    category: 'numeracy',
    questionsPerSession: {easy: 8, medium: 10, hard: 12},
    challengeSeconds: {easy: 110, medium: 120, hard: 135},
    pointsPerQuestion: {easy: 10, medium: 15, hard: 20},
  },
  {
    id: 'memory_pairs',
    title: 'Memori Kartu Pasangan',
    shortTitle: 'Memori Kartu',
    description: 'Cocokkan huruf besar–kecil atau huruf dengan gambar awal.',
    icon: '🃏',
    color: '#EC4899',
    bgTint: '#FCE7F3',
    shadowClass: 'play-btn-shadow-coral',
    ageHint: '3–7 thn',
    category: 'literacy',
    questionsPerSession: {easy: 4, medium: 6, hard: 8}, // number of pairs
    challengeSeconds: {easy: 90, medium: 110, hard: 130},
    pointsPerQuestion: {easy: 15, medium: 20, hard: 25},
  },
  {
    id: 'pattern_sequence',
    title: 'Tebak Pola Urutan',
    shortTitle: 'Pola Urutan',
    description: 'Lanjutkan urutan pola warna dan bentuk yang lucu.',
    icon: '🎯',
    color: '#8B5CF6',
    bgTint: '#EDE9FE',
    shadowClass: 'play-btn-shadow-plum',
    ageHint: '4–7 thn',
    category: 'logic',
    questionsPerSession: {easy: 6, medium: 8, hard: 10},
    challengeSeconds: {easy: 95, medium: 105, hard: 115},
    pointsPerQuestion: {easy: 15, medium: 20, hard: 25},
  },
  {
    id: 'compare',
    title: 'Besar Kecil & Banyak Sedikit',
    shortTitle: 'Perbandingan',
    description: 'Bandingkan ukuran, jumlah benda, dan tanda <, >, =.',
    icon: '⚖️',
    color: '#14B8A6',
    bgTint: '#CCFBF1',
    shadowClass: 'play-btn-shadow-emerald',
    ageHint: '3–7 thn',
    category: 'numeracy',
    questionsPerSession: {easy: 8, medium: 10, hard: 12},
    challengeSeconds: {easy: 90, medium: 100, hard: 105},
    pointsPerQuestion: {easy: 10, medium: 15, hard: 20},
  },
  {
    id: 'analog_clock',
    title: 'Jam Analog & Waktu',
    shortTitle: 'Jam & Waktu',
    description: 'Belajar baca jarum jam dan aktivitas pagi, siang, malam.',
    icon: '⏰',
    color: '#3B82F6',
    bgTint: '#DBEAFE',
    shadowClass: 'play-btn-shadow-sky',
    ageHint: '5–7 thn',
    category: 'numeracy',
    questionsPerSession: {easy: 6, medium: 8, hard: 10},
    challengeSeconds: {easy: 105, medium: 115, hard: 125},
    pointsPerQuestion: {easy: 15, medium: 20, hard: 25},
  },
];

export const GAME_MAP: Record<GameId, GameMeta> = GAME_LIST.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<GameId, GameMeta>
);

export const DIFFICULTY_META: Record<
  Difficulty,
  {label: string; shortLabel: string; color: string; bg: string; desc: string}
> = {
  easy: {
    label: 'Mudah',
    shortLabel: 'Mudah',
    color: '#059669',
    bg: '#D1FAE5',
    desc: 'Cocok untuk usia 3–4 tahun',
  },
  medium: {
    label: 'Sedang',
    shortLabel: 'Sedang',
    color: '#D97706',
    bg: '#FEF3C7',
    desc: 'Cocok untuk usia 4–6 tahun',
  },
  hard: {
    label: 'Sulit',
    shortLabel: 'Sulit',
    color: '#E11D48',
    bg: '#FFE4E6',
    desc: 'Cocok untuk usia 6–7 tahun',
  },
};

export function getScaledQuestionCounts(maxHard: number): Record<Difficulty, number> {
  const safeHard = Math.min(100, Math.max(10, Math.round(maxHard || 20)));
  return {
    easy: Math.max(5, Math.round(safeHard * 0.5)),
    medium: Math.max(8, Math.round(safeHard * 0.75)),
    hard: safeHard,
  };
}

export function getSessionQuestionCount(
  gameId: GameId,
  difficulty: Difficulty,
  maxHard: number
): number {
  const scaled = getScaledQuestionCounts(maxHard);
  if (gameId === 'memory_pairs') {
    // Keep memory pair grids comfortable on screen (max 10 pairs = 20 cards)
    const hardPairs = Math.min(10, Math.max(6, Math.round(scaled.hard * 0.4)));
    if (difficulty === 'easy') return Math.max(4, Math.round(hardPairs * 0.5));
    if (difficulty === 'medium') return Math.max(6, Math.round(hardPairs * 0.75));
    return hardPairs;
  }
  return scaled[difficulty];
}

export function getChallengeSeconds(
  gameId: GameId,
  difficulty: Difficulty,
  questionsCount: number
): number {
  const game = GAME_MAP[gameId];
  const baseCount = Math.max(1, game.questionsPerSession[difficulty]);
  const baseSec = game.challengeSeconds[difficulty];
  const scaled = Math.round(baseSec * (questionsCount / baseCount));
  return Math.max(60, Math.min(600, scaled));
}
