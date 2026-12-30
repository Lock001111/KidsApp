import {BadgeDefinition} from '../types';

export const BADGES: BadgeDefinition[] = [
  {
    id: 'first_play',
    name: 'Langkah Pertama',
    description: 'Menyelesaikan permainan pertamamu',
    icon: '🌱',
    color: '#10B981',
    check: (_p, s) => s.length >= 1,
  },
  {
    id: 'five_sessions',
    name: 'Penjelajah Rajin',
    description: 'Menyelesaikan 5 sesi belajar',
    icon: '🎒',
    color: '#0EA5E9',
    check: (_p, s) => s.length >= 5,
  },
  {
    id: 'ten_sessions',
    name: 'Bintang Taman',
    description: 'Menyelesaikan 10 sesi belajar',
    icon: '🌟',
    color: '#F59E0B',
    check: (_p, s) => s.length >= 10,
  },
  {
    id: 'twenty_sessions',
    name: 'Juara Ceria',
    description: 'Menyelesaikan 20 sesi belajar',
    icon: '👑',
    color: '#EAB308',
    check: (_p, s) => s.length >= 20,
  },
  {
    id: 'perfect_score',
    name: 'Nilai Sempurna',
    description: 'Menjawab semua soal dengan benar dalam 1 sesi',
    icon: '💯',
    color: '#F43F5E',
    check: (_p, s) => s.some((x) => x.totalQuestions >= 5 && x.correctCount === x.totalQuestions),
  },
  {
    id: 'challenge_winner',
    name: 'Penakluk Tantangan',
    description: 'Meraih akurasi 80%+ di Mode Tantangan',
    icon: '🏆',
    color: '#F97316',
    check: (_p, s) =>
      s.some(
        (x) =>
          x.mode === 'challenge' &&
          x.totalQuestions > 0 &&
          x.correctCount / x.totalQuestions >= 0.8
      ),
  },
  {
    id: 'streak_5',
    name: 'Beruntun 5',
    description: 'Menjawab 5 soal benar berturut-turut',
    icon: '🔥',
    color: '#EF4444',
    check: (p) => p.bestStreak >= 5,
  },
  {
    id: 'streak_10',
    name: 'Beruntun 10',
    description: 'Menjawab 10 soal benar berturut-turut',
    icon: '⚡',
    color: '#F59E0B',
    check: (p) => p.bestStreak >= 10,
  },
  {
    id: 'letter_friend',
    name: 'Sahabat Huruf',
    description: 'Menjelajahi 10 huruf berbeda di papan huruf',
    icon: '🔤',
    color: '#0EA5E9',
    check: (p) => p.exploredLetters.length >= 10,
  },
  {
    id: 'letter_master',
    name: 'Jago Alfabet A–Z',
    description: 'Menjelajahi semua 26 huruf A–Z',
    icon: '📚',
    color: '#0284C7',
    check: (p) => p.exploredLetters.length >= 26,
  },
  {
    id: 'number_explorer',
    name: 'Pengenal Angka',
    description: 'Menekan 15 angka di papan 1–100',
    icon: '🔢',
    color: '#10B981',
    check: (p) => p.exploredNumbers.length >= 15,
  },
  {
    id: 'number_century',
    name: 'Penjelajah 100',
    description: 'Menjelajahi 40+ angka di papan 1–100',
    icon: '🚀',
    color: '#059669',
    check: (p) => p.exploredNumbers.length >= 40,
  },
  {
    id: 'dict_collector',
    name: 'Kolektor Kata',
    description: 'Membuka 15 kata di Kamus Mini Bergambar',
    icon: '📖',
    color: '#8B5CF6',
    check: (p) => p.exploredWords.length >= 15,
  },
  {
    id: 'dict_scholar',
    name: 'Ahli Kosakata',
    description: 'Membuka 50 kata di Kamus Mini Bergambar',
    icon: '🎓',
    color: '#7C3AED',
    check: (p) => p.exploredWords.length >= 50,
  },
  {
    id: 'dict_master_150',
    name: 'Master Kata',
    description: 'Membuka 150 kata di Kamus Mini Bergambar',
    icon: '📚',
    color: '#6D28D9',
    check: (p) => p.exploredWords.length >= 150,
  },
  {
    id: 'dict_encyclopedia_300',
    name: 'Ensiklopedia Cilik',
    description: 'Membuka 300 kata di Kamus Mini Bergambar',
    icon: '🏅',
    color: '#5B21B6',
    check: (p) => p.exploredWords.length >= 300,
  },
  {
    id: 'word_reader',
    name: 'Pembaca Hebat',
    description: 'Menyelesaikan 2 sesi Tebak Kata',
    icon: '✨',
    color: '#EC4899',
    check: (_p, s) => s.filter((x) => x.gameId === 'word_guess').length >= 2,
  },
  {
    id: 'shape_artist',
    name: 'Seniman Bentuk',
    description: 'Menyelesaikan 2 sesi Bentuk & Warna',
    icon: '🎨',
    color: '#F43F5E',
    check: (_p, s) => s.filter((x) => x.gameId === 'shapes_colors').length >= 2,
  },
  {
    id: 'pattern_wizard',
    name: 'Detektif Pola',
    description: 'Menyelesaikan 2 sesi Tebak Pola',
    icon: '🎯',
    color: '#8B5CF6',
    check: (_p, s) => s.filter((x) => x.gameId === 'pattern_sequence').length >= 2,
  },
  {
    id: 'clock_reader',
    name: 'Ahli Waktu',
    description: 'Menyelesaikan 2 sesi Jam Analog',
    icon: '⏰',
    color: '#0EA5E9',
    check: (_p, s) => s.filter((x) => x.gameId === 'analog_clock').length >= 2,
  },
];

export function getBadgeById(id: string): BadgeDefinition | undefined {
  return BADGES.find((b) => b.id === id);
}
