import {DICTIONARY_ENTRIES} from './dictionary';
import {ALPHABET, COLORS, ColorDef, numberToWordsId, SHAPES, ShapeDef} from '../engine/questionEngine';
import {GameId} from '../types';

export interface LetterLesson {
  letter: string;
  lower: string;
  word: string;
  syllables: string;
  icon: string;
  speakText: string;
}

export interface SyllableUnit {
  text: string;
  exampleWord: string;
  icon: string;
}

export interface WordReadingLesson {
  id: string;
  stage: 'Vokal' | 'Suku Kata' | '2 Suku Kata' | '3 Suku Kata';
  title: string;
  description: string;
  units: SyllableUnit[];
  blendWord?: string;
  blendIcon?: string;
  speakText: string;
}

export interface MemoryLessonPair {
  id: string;
  leftLabel: string;
  leftSub?: string;
  leftIsIcon?: boolean;
  leftSpeak: string;
  rightLabel: string;
  rightSub?: string;
  rightIsIcon?: boolean;
  rightSpeak: string;
  matchSpeak: string;
  bg: string;
}

export interface MemoryPairLesson {
  id: string;
  stage: 'Besar–Kecil' | 'Huruf–Gambar' | 'Angka–Jumlah';
  title: string;
  description: string;
  pairs: MemoryLessonPair[];
  speakText: string;
}

export interface ShapeColorLesson {
  id: string;
  kind: 'shape' | 'color';
  title: string;
  en: string;
  desc: string;
  shape: ShapeDef;
  color: ColorDef;
  example: string;
  speakText: string;
}

export interface MathLesson {
  id: string;
  stage: 'Angka 1–20' | 'Puluhan' | 'Tambah' | 'Kurang';
  title: string;
  num?: number;
  wordLabel: string;
  emoji?: string;
  equation?: string;
  a?: number;
  b?: number;
  op?: '+' | '-';
  result?: number;
  speakText: string;
}

export interface PatternLesson {
  id: string;
  label: string;
  title: string;
  description: string;
  sequence: {shape: ShapeDef; color: ColorDef}[];
  nextToken: {shape: ShapeDef; color: ColorDef};
  speakText: string;
}

export interface CompareLesson {
  id: string;
  stage: 'Ukuran' | 'Jumlah' | 'Simbol';
  title: string;
  description: string;
  leftEmoji: string;
  rightEmoji: string;
  leftValue: number;
  rightValue: number;
  leftScale?: number;
  rightScale?: number;
  symbol?: '<' | '=' | '>';
  speakText: string;
}

export interface ClockLesson {
  id: string;
  stage: 'Jam Tepat' | 'Menit' | 'Aktivitas';
  hour: number;
  minute: number;
  title: string;
  period: string;
  activity: string;
  icon: string;
  speakText: string;
}

// 1. Huruf & Memori: A/a – Z/z berurutan
export const LETTER_LESSONS: LetterLesson[] = ALPHABET.map((ch) => {
  const entry = DICTIONARY_ENTRIES.find((e) => e.word[0]?.toUpperCase() === ch);
  return {
    letter: ch,
    lower: ch.toLowerCase(),
    word: entry?.word || ch,
    syllables: entry?.syllables || ch,
    icon: entry?.icon || '🔤',
    speakText: entry
      ? `Huruf besar ${ch}, huruf kecil ${ch}. Seperti kata ${entry.word}.`
      : `Huruf besar ${ch}, huruf kecil ${ch}.`,
  };
});

// 1b. Memori Kartu Pasangan Terstruktur (latihan mencocokkan pasangan berurutan)
export const MEMORY_LESSONS: MemoryPairLesson[] = [
  {
    id: 'mem_ul_abc',
    stage: 'Besar–Kecil',
    title: 'Pasangan Huruf A, B, C',
    description: 'Cocokkan huruf besar di baris atas dengan huruf kecilnya di baris bawah.',
    pairs: [
      {id: 'a', leftLabel: 'A', leftSub: 'Besar', leftSpeak: 'Huruf besar a', rightLabel: 'a', rightSub: 'Kecil', rightSpeak: 'Huruf kecil a', matchSpeak: 'Cocok! A besar berpasangan dengan a kecil.', bg: '#FCE7F3'},
      {id: 'b', leftLabel: 'B', leftSub: 'Besar', leftSpeak: 'Huruf besar be', rightLabel: 'b', rightSub: 'Kecil', rightSpeak: 'Huruf kecil be', matchSpeak: 'Cocok! B besar berpasangan dengan b kecil.', bg: '#EDE9FE'},
      {id: 'c', leftLabel: 'C', leftSub: 'Besar', leftSpeak: 'Huruf besar ce', rightLabel: 'c', rightSub: 'Kecil', rightSpeak: 'Huruf kecil ce', matchSpeak: 'Cocok! C besar berpasangan dengan c kecil.', bg: '#E0F2FE'},
    ],
    speakText: 'Latihan mencocokkan pasangan huruf A, B, dan C besar dengan huruf kecilnya.',
  },
  {
    id: 'mem_ul_def',
    stage: 'Besar–Kecil',
    title: 'Pasangan Huruf D, E, F',
    description: 'Ketuk satu kartu besar lalu ketuk pasangan huruf kecilnya.',
    pairs: [
      {id: 'd', leftLabel: 'D', leftSub: 'Besar', leftSpeak: 'Huruf besar de', rightLabel: 'd', rightSub: 'Kecil', rightSpeak: 'Huruf kecil de', matchSpeak: 'Cocok! D besar berpasangan dengan d kecil.', bg: '#DCFCE7'},
      {id: 'e', leftLabel: 'E', leftSub: 'Besar', leftSpeak: 'Huruf besar e', rightLabel: 'e', rightSub: 'Kecil', rightSpeak: 'Huruf kecil e', matchSpeak: 'Cocok! E besar berpasangan dengan e kecil.', bg: '#FEF3C7'},
      {id: 'f', leftLabel: 'F', leftSub: 'Besar', leftSpeak: 'Huruf besar ef', rightLabel: 'f', rightSub: 'Kecil', rightSpeak: 'Huruf kecil ef', matchSpeak: 'Cocok! F besar berpasangan dengan f kecil.', bg: '#FFEDD5'},
    ],
    speakText: 'Latihan mencocokkan pasangan huruf D, E, dan F besar dengan huruf kecilnya.',
  },
  {
    id: 'mem_ul_ghi',
    stage: 'Besar–Kecil',
    title: 'Pasangan Huruf G, H, I',
    description: 'Ingat bentuk tiap huruf besar dan pasangan huruf kecilnya.',
    pairs: [
      {id: 'g', leftLabel: 'G', leftSub: 'Besar', leftSpeak: 'Huruf besar ge', rightLabel: 'g', rightSub: 'Kecil', rightSpeak: 'Huruf kecil ge', matchSpeak: 'Cocok! G besar berpasangan dengan g kecil.', bg: '#CCFBF1'},
      {id: 'h', leftLabel: 'H', leftSub: 'Besar', leftSpeak: 'Huruf besar ha', rightLabel: 'h', rightSub: 'Kecil', rightSpeak: 'Huruf kecil ha', matchSpeak: 'Cocok! H besar berpasangan dengan h kecil.', bg: '#FFE4E6'},
      {id: 'i', leftLabel: 'I', leftSub: 'Besar', leftSpeak: 'Huruf besar i', rightLabel: 'i', rightSub: 'Kecil', rightSpeak: 'Huruf kecil i', matchSpeak: 'Cocok! I besar berpasangan dengan i kecil.', bg: '#E0E7FF'},
    ],
    speakText: 'Latihan mencocokkan pasangan huruf G, H, dan I besar dengan huruf kecilnya.',
  },
  {
    id: 'mem_pic_abc',
    stage: 'Huruf–Gambar',
    title: 'Huruf A, B, C & Gambar Awal',
    description: 'Pasangkan huruf dengan gambar yang dimulai dari huruf tersebut.',
    pairs: [
      {id: 'pa', leftLabel: 'A', leftSub: 'Huruf A', leftSpeak: 'Huruf a', rightLabel: '🍎', rightSub: 'Apel', rightIsIcon: true, rightSpeak: 'Apel', matchSpeak: 'Cocok! A untuk Apel.', bg: '#FEE2E2'},
      {id: 'pb', leftLabel: 'B', leftSub: 'Huruf B', leftSpeak: 'Huruf be', rightLabel: '⚽', rightSub: 'Bola', rightIsIcon: true, rightSpeak: 'Bola', matchSpeak: 'Cocok! B untuk Bola.', bg: '#DBEAFE'},
      {id: 'pc', leftLabel: 'C', leftSub: 'Huruf C', leftSpeak: 'Huruf ce', rightLabel: '🍒', rightSub: 'Ceri', rightIsIcon: true, rightSpeak: 'Ceri', matchSpeak: 'Cocok! C untuk Ceri.', bg: '#FCE7F3'},
    ],
    speakText: 'Pasangkan huruf A, B, dan C dengan gambar yang huruf awalnya sama.',
  },
  {
    id: 'mem_pic_def',
    stage: 'Huruf–Gambar',
    title: 'Huruf D, E, F & Gambar Awal',
    description: 'Temukan gambar yang berawal dari huruf D, E, dan F.',
    pairs: [
      {id: 'pd', leftLabel: 'D', leftSub: 'Huruf D', leftSpeak: 'Huruf de', rightLabel: '🍃', rightSub: 'Daun', rightIsIcon: true, rightSpeak: 'Daun', matchSpeak: 'Cocok! D untuk Daun.', bg: '#DCFCE7'},
      {id: 'pe', leftLabel: 'E', leftSub: 'Huruf E', leftSpeak: 'Huruf e', rightLabel: '🦅', rightSub: 'Elang', rightIsIcon: true, rightSpeak: 'Elang', matchSpeak: 'Cocok! E untuk Elang.', bg: '#FEF3C7'},
      {id: 'pf', leftLabel: 'F', leftSub: 'Huruf F', leftSpeak: 'Huruf ef', rightLabel: '⛴️', rightSub: 'Feri', rightIsIcon: true, rightSpeak: 'Feri', matchSpeak: 'Cocok! F untuk Feri.', bg: '#E0F2FE'},
    ],
    speakText: 'Pasangkan huruf D, E, dan F dengan gambar yang huruf awalnya sama.',
  },
  {
    id: 'mem_num_123',
    stage: 'Angka–Jumlah',
    title: 'Angka 1, 2, 3 & Jumlah Benda',
    description: 'Cocokkan angka dengan jumlah gambar yang tepat.',
    pairs: [
      {id: 'n1', leftLabel: '1', leftSub: 'Satu', leftSpeak: 'Angka satu', rightLabel: '⭐', rightSub: '1 bintang', rightSpeak: 'Satu bintang', matchSpeak: 'Cocok! Angka satu dengan satu bintang.', bg: '#FEF3C7'},
      {id: 'n2', leftLabel: '2', leftSub: 'Dua', leftSpeak: 'Angka dua', rightLabel: '🍎🍎', rightSub: '2 apel', rightSpeak: 'Dua apel', matchSpeak: 'Cocok! Angka dua dengan dua apel.', bg: '#FFE4E6'},
      {id: 'n3', leftLabel: '3', leftSub: 'Tiga', leftSpeak: 'Angka tiga', rightLabel: '🎈🎈🎈', rightSub: '3 balon', rightSpeak: 'Tiga balon', matchSpeak: 'Cocok! Angka tiga dengan tiga balon.', bg: '#E0F2FE'},
    ],
    speakText: 'Cocokkan angka satu, dua, dan tiga dengan jumlah bendanya.',
  },
  {
    id: 'mem_num_456',
    stage: 'Angka–Jumlah',
    title: 'Angka 4, 5, 6 & Jumlah Benda',
    description: 'Hitung jumlah gambarnya, lalu pasangkan dengan angkanya.',
    pairs: [
      {id: 'n4', leftLabel: '4', leftSub: 'Empat', leftSpeak: 'Angka empat', rightLabel: '🍓🍓🍓🍓', rightSub: '4 stroberi', rightSpeak: 'Empat stroberi', matchSpeak: 'Cocok! Angka empat dengan empat stroberi.', bg: '#FCE7F3'},
      {id: 'n5', leftLabel: '5', leftSub: 'Lima', leftSpeak: 'Angka lima', rightLabel: '⭐⭐⭐⭐⭐', rightSub: '5 bintang', rightSpeak: 'Lima bintang', matchSpeak: 'Cocok! Angka lima dengan lima bintang.', bg: '#DCFCE7'},
      {id: 'n6', leftLabel: '6', leftSub: 'Enam', leftSpeak: 'Angka enam', rightLabel: '🍪🍪🍪🍪🍪🍪', rightSub: '6 kue', rightSpeak: 'Enam kue', matchSpeak: 'Cocok! Angka enam dengan enam kue.', bg: '#FFEDD5'},
    ],
    speakText: 'Cocokkan angka empat, lima, dan enam dengan jumlah bendanya.',
  },
];

// 2. Susun Kata & Membaca: Vokal A-I-U-E-O -> Suku Kata -> 2 Suku Kata -> 3 Suku Kata
export const WORD_READING_LESSONS: WordReadingLesson[] = [
  {
    id: 'wl_vokal',
    stage: 'Vokal',
    title: 'Huruf Vokal: A · I · U · E · O',
    description: 'Kenali 5 huruf bunyi dasar terlebih dahulu. Tekan setiap huruf untuk mendengar bunyinya.',
    units: [
      {text: 'a', exampleWord: 'Apel', icon: '🍎'},
      {text: 'i', exampleWord: 'Ikan', icon: '🐟'},
      {text: 'u', exampleWord: 'Ular', icon: '🐍'},
      {text: 'e', exampleWord: 'Emas', icon: '🌟'},
      {text: 'o', exampleWord: 'Otak', icon: '🧠'},
    ],
    speakText: 'A, I, U, E, O. Ini adalah lima huruf vokal dasar.',
  },
  {
    id: 'wl_ka',
    stage: 'Suku Kata',
    title: 'Suku Kata: ka · ki · ku · ke · ko',
    description: 'Gabungkan huruf K dengan huruf vokal a, i, u, e, o.',
    units: [
      {text: 'ka', exampleWord: 'Kaki', icon: '👟'},
      {text: 'ki', exampleWord: 'Kijang', icon: '🦌'},
      {text: 'ku', exampleWord: 'Kuda', icon: '🐴'},
      {text: 'ke', exampleWord: 'Keju', icon: '🧀'},
      {text: 'ko', exampleWord: 'Koki', icon: '👨‍🍳'},
    ],
    speakText: 'Ka, Ki, Ku, Ke, Ko.',
  },
  {
    id: 'wl_ba',
    stage: 'Suku Kata',
    title: 'Suku Kata: ba · bi · bu · be · bo',
    description: 'Gabungkan huruf B dengan huruf vokal a, i, u, e, o.',
    units: [
      {text: 'ba', exampleWord: 'Batu', icon: '🌑'},
      {text: 'bi', exampleWord: 'Biru', icon: '🔵'},
      {text: 'bu', exampleWord: 'Buku', icon: '📘'},
      {text: 'be', exampleWord: 'Bebek', icon: '🦆'},
      {text: 'bo', exampleWord: 'Bola', icon: '⚽'},
    ],
    speakText: 'Ba, Bi, Bu, Be, Bo.',
  },
  {
    id: 'wl_ca',
    stage: 'Suku Kata',
    title: 'Suku Kata: ca · ci · cu · ce · co',
    description: 'Gabungkan huruf C dengan huruf vokal a, i, u, e, o.',
    units: [
      {text: 'ca', exampleWord: 'Cabai', icon: '🌶️'},
      {text: 'ci', exampleWord: 'Cicak', icon: '🦎'},
      {text: 'cu', exampleWord: 'Cumi', icon: '🦑'},
      {text: 'ce', exampleWord: 'Ceri', icon: '🍒'},
      {text: 'co', exampleWord: 'Cokelat', icon: '🍫'},
    ],
    speakText: 'Ca, Ci, Cu, Ce, Co.',
  },
  {
    id: 'wl_da',
    stage: 'Suku Kata',
    title: 'Suku Kata: da · di · du · de · do',
    description: 'Gabungkan huruf D dengan huruf vokal a, i, u, e, o.',
    units: [
      {text: 'da', exampleWord: 'Daun', icon: '🍃'},
      {text: 'di', exampleWord: 'Dinding', icon: '🏠'},
      {text: 'du', exampleWord: 'Duku', icon: '🍋'},
      {text: 'de', exampleWord: 'Delman', icon: '🐴'},
      {text: 'do', exampleWord: 'Donat', icon: '🍩'},
    ],
    speakText: 'Da, Di, Du, De, Do.',
  },
  {
    id: 'wl_ha',
    stage: 'Suku Kata',
    title: 'Suku Kata: ha · hi · hu · he · ho',
    description: 'Gabungkan huruf H dengan huruf vokal a, i, u, e, o.',
    units: [
      {text: 'ha', exampleWord: 'Hati', icon: '❤️'},
      {text: 'hi', exampleWord: 'Hiu', icon: '🦈'},
      {text: 'hu', exampleWord: 'Hujan', icon: '🌧️'},
      {text: 'he', exampleWord: 'Helm', icon: '⛑️'},
      {text: 'ho', exampleWord: 'Hotel', icon: '🏨'},
    ],
    speakText: 'Ha, Hi, Hu, He, Ho.',
  },
  {
    id: 'wl_ja',
    stage: 'Suku Kata',
    title: 'Suku Kata: ja · ji · ju · je · jo',
    description: 'Gabungkan huruf J dengan huruf vokal a, i, u, e, o.',
    units: [
      {text: 'ja', exampleWord: 'Jari', icon: '✋'},
      {text: 'ji', exampleWord: 'Jingga', icon: '🟠'},
      {text: 'ju', exampleWord: 'Jus', icon: '🧃'},
      {text: 'je', exampleWord: 'Jeruk', icon: '🍊'},
      {text: 'jo', exampleWord: 'Joget', icon: '💃'},
    ],
    speakText: 'Ja, Ji, Ju, Je, Jo.',
  },
  {
    id: 'wl_ga',
    stage: 'Suku Kata',
    title: 'Suku Kata: ga · gi · gu · ge · go',
    description: 'Gabungkan huruf G dengan huruf vokal a, i, u, e, o.',
    units: [
      {text: 'ga', exampleWord: 'Gajah', icon: '🐘'},
      {text: 'gi', exampleWord: 'Gigi', icon: '😁'},
      {text: 'gu', exampleWord: 'Guru', icon: '👩‍🏫'},
      {text: 'ge', exampleWord: 'Gelas', icon: '🥛'},
      {text: 'go', exampleWord: 'Gorila', icon: '🦍'},
    ],
    speakText: 'Ga, Gi, Gu, Ge, Go.',
  },
  {
    id: 'wl_la',
    stage: 'Suku Kata',
    title: 'Suku Kata: la · li · lu · le · lo',
    description: 'Gabungkan huruf L dengan huruf vokal a, i, u, e, o.',
    units: [
      {text: 'la', exampleWord: 'Laut', icon: '🌊'},
      {text: 'li', exampleWord: 'Lidah', icon: '👅'},
      {text: 'lu', exampleWord: 'Lumba', icon: '🐬'},
      {text: 'le', exampleWord: 'Lebah', icon: '🐝'},
      {text: 'lo', exampleWord: 'Lompat', icon: '🤸'},
    ],
    speakText: 'La, Li, Lu, Le, Lo.',
  },
  {
    id: 'wl_ma',
    stage: 'Suku Kata',
    title: 'Suku Kata: ma · mi · mu · me · mo',
    description: 'Gabungkan huruf M dengan huruf vokal a, i, u, e, o.',
    units: [
      {text: 'ma', exampleWord: 'Mata', icon: '👀'},
      {text: 'mi', exampleWord: 'Minyak', icon: '🍳'},
      {text: 'mu', exampleWord: 'Mulut', icon: '👄'},
      {text: 'me', exampleWord: 'Melon', icon: '🍈'},
      {text: 'mo', exampleWord: 'Mobil', icon: '🚗'},
    ],
    speakText: 'Ma, Mi, Mu, Me, Mo.',
  },
  {
    id: 'wl_na',
    stage: 'Suku Kata',
    title: 'Suku Kata: na · ni · nu · ne · no',
    description: 'Gabungkan huruf N dengan huruf vokal a, i, u, e, o.',
    units: [
      {text: 'na', exampleWord: 'Nasi', icon: '🍚'},
      {text: 'ni', exampleWord: 'Nila', icon: '🐟'},
      {text: 'nu', exampleWord: 'Nuri', icon: '🐦'},
      {text: 'ne', exampleWord: 'Nenek', icon: '👵'},
      {text: 'no', exampleWord: 'Nol', icon: '⭕'},
    ],
    speakText: 'Na, Ni, Nu, Ne, No.',
  },
  {
    id: 'wl_pa',
    stage: 'Suku Kata',
    title: 'Suku Kata: pa · pi · pu · pe · po',
    description: 'Gabungkan huruf P dengan huruf vokal a, i, u, e, o.',
    units: [
      {text: 'pa', exampleWord: 'Panda', icon: '🐼'},
      {text: 'pi', exampleWord: 'Pisang', icon: '🍌'},
      {text: 'pu', exampleWord: 'Putih', icon: '⚪'},
      {text: 'pe', exampleWord: 'Perahu', icon: '⛵'},
      {text: 'po', exampleWord: 'Pohon', icon: '🌳'},
    ],
    speakText: 'Pa, Pi, Pu, Pe, Po.',
  },
  {
    id: 'wl_ra',
    stage: 'Suku Kata',
    title: 'Suku Kata: ra · ri · ru · re · ro',
    description: 'Gabungkan huruf R dengan huruf vokal a, i, u, e, o.',
    units: [
      {text: 'ra', exampleWord: 'Radio', icon: '📻'},
      {text: 'ri', exampleWord: 'Ria', icon: '😊'},
      {text: 'ru', exampleWord: 'Rusa', icon: '🦌'},
      {text: 're', exampleWord: 'Renang', icon: '🏊'},
      {text: 'ro', exampleWord: 'Roti', icon: '🍞'},
    ],
    speakText: 'Ra, Ri, Ru, Re, Ro.',
  },
  {
    id: 'wl_sa',
    stage: 'Suku Kata',
    title: 'Suku Kata: sa · si · su · se · so',
    description: 'Gabungkan huruf S dengan huruf vokal a, i, u, e, o.',
    units: [
      {text: 'sa', exampleWord: 'Sapi', icon: '🐮'},
      {text: 'si', exampleWord: 'Singa', icon: '🦁'},
      {text: 'su', exampleWord: 'Susu', icon: '🥛'},
      {text: 'se', exampleWord: 'Semut', icon: '🐜'},
      {text: 'so', exampleWord: 'Sore', icon: '🌇'},
    ],
    speakText: 'Sa, Si, Su, Se, So.',
  },
  {
    id: 'wl_ta',
    stage: 'Suku Kata',
    title: 'Suku Kata: ta · ti · tu · te · to',
    description: 'Gabungkan huruf T dengan huruf vokal a, i, u, e, o.',
    units: [
      {text: 'ta', exampleWord: 'Taksi', icon: '🚕'},
      {text: 'ti', exampleWord: 'Tidur', icon: '😴'},
      {text: 'tu', exampleWord: 'Tulis', icon: '✍️'},
      {text: 'te', exampleWord: 'Teh', icon: '🍵'},
      {text: 'to', exampleWord: 'Topi', icon: '🧢'},
    ],
    speakText: 'Ta, Ti, Tu, Te, To.',
  },
  {
    id: 'wl_wa',
    stage: 'Suku Kata',
    title: 'Suku Kata: wa · wi · wu · we · wo',
    description: 'Gabungkan huruf W dengan huruf vokal a, i, u, e, o.',
    units: [
      {text: 'wa', exampleWord: 'Wajah', icon: '😊'},
      {text: 'wi', exampleWord: 'Wisata', icon: '🧳'},
      {text: 'wu', exampleWord: 'Wudhu', icon: '💧'},
      {text: 'we', exampleWord: 'Weker', icon: '⏰'},
      {text: 'wo', exampleWord: 'Wortel', icon: '🥕'},
    ],
    speakText: 'Wa, Wi, Wu, We, Wo.',
  },
  {
    id: 'wl_ya',
    stage: 'Suku Kata',
    title: 'Suku Kata: ya · yi · yu · ye · yo',
    description: 'Gabungkan huruf Y dengan huruf vokal a, i, u, e, o.',
    units: [
      {text: 'ya', exampleWord: 'Yakin', icon: '👍'},
      {text: 'yi', exampleWord: 'Bayi', icon: '👶'},
      {text: 'yu', exampleWord: 'Yuyu', icon: '🦀'},
      {text: 'ye', exampleWord: 'Yey', icon: '🎉'},
      {text: 'yo', exampleWord: 'Yoyo', icon: '🪀'},
    ],
    speakText: 'Ya, Yi, Yu, Ye, Yo.',
  },
  // Tahap 3: Gabung 2 Suku Kata menjadi kata utuh
  ...[
    {word: 'BUKU', syl: ['bu', 'ku'], icon: '📘'},
    {word: 'BAJU', syl: ['ba', 'ju'], icon: '👕'},
    {word: 'BOLA', syl: ['bo', 'la'], icon: '⚽'},
    {word: 'KAKI', syl: ['ka', 'ki'], icon: '👟'},
    {word: 'KUDA', syl: ['ku', 'da'], icon: '🐴'},
    {word: 'MATA', syl: ['ma', 'ta'], icon: '👀'},
    {word: 'MEJA', syl: ['me', 'ja'], icon: '📚'},
    {word: 'NASI', syl: ['na', 'si'], icon: '🍚'},
    {word: 'ROTI', syl: ['ro', 'ti'], icon: '🍞'},
    {word: 'SAPI', syl: ['sa', 'pi'], icon: '🐮'},
    {word: 'SUSU', syl: ['su', 'su'], icon: '🥛'},
    {word: 'TOPI', syl: ['to', 'pi'], icon: '🧢'},
    {word: 'GIGI', syl: ['gi', 'gi'], icon: '😁'},
    {word: 'RODA', syl: ['ro', 'da'], icon: '🛞'},
  ].map((item, i) => ({
    id: `wl_blend2_${i}`,
    stage: '2 Suku Kata' as const,
    title: `Baca: ${item.syl.join(' - ')}`,
    description: 'Ketuk suku kata satu per satu dari kiri ke kanan, lalu ketuk kata utuhnya!',
    units: item.syl.map((s) => ({text: s, exampleWord: item.word, icon: item.icon})),
    blendWord: item.word,
    blendIcon: item.icon,
    speakText: `${item.syl.join(', ')}. Dibaca ${item.word.toLowerCase()}.`,
  })),
  // Tahap 4: Gabung 3 Suku Kata menjadi kata utuh
  ...[
    {word: 'BONEKA', syl: ['bo', 'ne', 'ka'], icon: '🧸'},
    {word: 'SEPEDA', syl: ['se', 'pe', 'da'], icon: '🚲'},
    {word: 'SEPATU', syl: ['se', 'pa', 'tu'], icon: '👟'},
    {word: 'CELANA', syl: ['ce', 'la', 'na'], icon: '👖'},
    {word: 'PEPAYA', syl: ['pe', 'pa', 'ya'], icon: '🥭'},
    {word: 'GURITA', syl: ['gu', 'ri', 'ta'], icon: '🐙'},
    {word: 'KEPALA', syl: ['ke', 'pa', 'la'], icon: '🧒'},
    {word: 'SELASA', syl: ['se', 'la', 'sa'], icon: '📅'},
    {word: 'PELANGI', syl: ['pe', 'la', 'ngi'], icon: '🌈'},
    {word: 'KELINCI', syl: ['ke', 'lin', 'ci'], icon: '🐰'},
  ].map((item, i) => ({
    id: `wl_blend3_${i}`,
    stage: '3 Suku Kata' as const,
    title: `Baca: ${item.syl.join(' - ')}`,
    description: 'Baca pelan tiap suku katanya dari kiri ke kanan, lalu gabungkan menjadi satu kata!',
    units: item.syl.map((s) => ({text: s, exampleWord: item.word, icon: item.icon})),
    blendWord: item.word,
    blendIcon: item.icon,
    speakText: `${item.syl.join(', ')}. Dibaca ${item.word.toLowerCase()}.`,
  })),
];

// 3. Bentuk & Warna Berurutan
const SHAPE_EXAMPLES: Record<string, string> = {
  circle: 'Seperti roda, bola, dan jam dinding',
  square: 'Seperti saputangan dan papan catur',
  triangle: 'Seperti potongan semangka dan atap rumah',
  rectangle: 'Seperti pintu, buku, dan papan tulis',
  star: 'Seperti bintang di langit malam',
  heart: 'Seperti simbol cinta dan kasih sayang',
  oval: 'Seperti telur ayam dan buah alpukat',
  diamond: 'Seperti layang-layang yang terbang tinggi',
};

const COLOR_EXAMPLES: Record<string, string> = {
  red: 'Contoh: Apel, stroberi, dan tomat',
  blue: 'Contoh: Langit cerah dan air laut',
  yellow: 'Contoh: Pisang dan sinar matahari',
  green: 'Contoh: Daun, rumput, dan brokoli',
  orange: 'Contoh: Buah jeruk dan wortel',
  purple: 'Contoh: Anggur dan buah terung',
  pink: 'Contoh: Bunga mawar muda dan pita',
  brown: 'Contoh: Batang pohon dan cokelat',
  teal: 'Contoh: Warna air pantai yang jernih',
  black: 'Contoh: Ban sepeda dan langit malam',
};

export const SHAPE_COLOR_LESSONS: ShapeColorLesson[] = [
  ...SHAPES.map((s, idx) => ({
    id: `sc_shape_${s.id}`,
    kind: 'shape' as const,
    title: s.label,
    en: s.en,
    desc: s.sides,
    shape: s,
    color: COLORS[idx % COLORS.length],
    example: SHAPE_EXAMPLES[s.id] || '',
    speakText: `Bentuk ${s.label}. ${s.sides}. ${SHAPE_EXAMPLES[s.id] || ''}`,
  })),
  ...COLORS.map((c) => ({
    id: `sc_color_${c.id}`,
    kind: 'color' as const,
    title: `Warna ${c.label}`,
    en: c.en,
    desc: `Bahasa Inggris: ${c.en}`,
    shape: SHAPES[0],
    color: c,
    example: COLOR_EXAMPLES[c.id] || '',
    speakText: `Warna ${c.label}. ${COLOR_EXAMPLES[c.id] || ''}`,
  })),
];

// 4. Berhitung 1–20 + Puluhan + Tambah & Kurang Berurutan
export const MATH_LESSONS: MathLesson[] = [
  ...Array.from({length: 20}, (_, i) => {
    const n = i + 1;
    return {
      id: `m_num_${n}`,
      stage: 'Angka 1–20' as const,
      title: `Angka ${n}`,
      num: n,
      wordLabel: numberToWordsId(n),
      emoji: n <= 10 ? '🍎' : '⭐',
      speakText: `Angka ${n}. Dibaca ${numberToWordsId(n)}.`,
    };
  }),
  ...[30, 40, 50, 60, 70, 80, 90, 100].map((n) => ({
    id: `m_tens_${n}`,
    stage: 'Puluhan' as const,
    title: `Puluhan: ${n}`,
    num: n,
    wordLabel: numberToWordsId(n),
    speakText: `Angka ${n}. Dibaca ${numberToWordsId(n)}.`,
  })),
  ...[
    [1, 1],
    [2, 1],
    [2, 2],
    [3, 2],
    [4, 2],
    [5, 3],
    [5, 5],
  ].map(([a, b]) => ({
    id: `m_add_${a}_${b}`,
    stage: 'Tambah' as const,
    title: `Penjumlahan Dasar`,
    wordLabel: `${numberToWordsId(a)} ditambah ${numberToWordsId(b)} sama dengan ${numberToWordsId(a + b)}`,
    equation: `${a} + ${b} = ${a + b}`,
    a,
    b,
    op: '+' as const,
    result: a + b,
    emoji: '🍓',
    speakText: `${a} ditambah ${b} sama dengan ${a + b}.`,
  })),
  ...[
    [2, 1],
    [3, 1],
    [4, 2],
    [5, 2],
    [6, 3],
    [8, 3],
    [10, 4],
  ].map(([a, b]) => ({
    id: `m_sub_${a}_${b}`,
    stage: 'Kurang' as const,
    title: `Pengurangan Dasar`,
    wordLabel: `${numberToWordsId(a)} dikurang ${numberToWordsId(b)} sama dengan ${numberToWordsId(a - b)}`,
    equation: `${a} − ${b} = ${a - b}`,
    a,
    b,
    op: '-' as const,
    result: a - b,
    emoji: '🎈',
    speakText: `${a} dikurang ${b} sama dengan ${a - b}.`,
  })),
];

// 5. Pola Urutan Terstruktur (dari mudah ke kompleks)
export const PATTERN_LESSONS: PatternLesson[] = [
  {
    id: 'pat_abab_1',
    label: 'ABAB',
    title: 'Pola ABAB (Selang-Seling)',
    description: 'Merah, Biru, Merah, Biru — polanya bergantian satu per satu.',
    sequence: [
      {shape: SHAPES[0], color: COLORS[0]},
      {shape: SHAPES[0], color: COLORS[1]},
      {shape: SHAPES[0], color: COLORS[0]},
      {shape: SHAPES[0], color: COLORS[1]},
    ],
    nextToken: {shape: SHAPES[0], color: COLORS[0]},
    speakText: 'Pola A B A B. Lingkaran merah, biru, merah, biru, berikutnya merah.',
  },
  {
    id: 'pat_abab_2',
    label: 'ABAB',
    title: 'Pola Bentuk ABAB',
    description: 'Persegi, Segitiga, Persegi, Segitiga — bentuknya bergantian teratur.',
    sequence: [
      {shape: SHAPES[1], color: COLORS[3]},
      {shape: SHAPES[2], color: COLORS[2]},
      {shape: SHAPES[1], color: COLORS[3]},
      {shape: SHAPES[2], color: COLORS[2]},
    ],
    nextToken: {shape: SHAPES[1], color: COLORS[3]},
    speakText: 'Pola bentuk selang-seling. Persegi, segitiga, persegi, segitiga, berikutnya persegi.',
  },
  {
    id: 'pat_aabb',
    label: 'AABB',
    title: 'Pola AABB (Dua-Dua)',
    description: 'Setiap warna muncul dua kali sebelum berganti warna berikutnya.',
    sequence: [
      {shape: SHAPES[4], color: COLORS[2]},
      {shape: SHAPES[4], color: COLORS[2]},
      {shape: SHAPES[5], color: COLORS[6]},
      {shape: SHAPES[5], color: COLORS[6]},
    ],
    nextToken: {shape: SHAPES[4], color: COLORS[2]},
    speakText: 'Pola A A B B. Bintang kuning dua kali, hati merah muda dua kali, lalu kembali bintang kuning.',
  },
  {
    id: 'pat_aab',
    label: 'AAB',
    title: 'Pola AAB (Dua Sama, Satu Beda)',
    description: 'Ulangi dua kali bentuk pertama, lalu satu kali bentuk kedua.',
    sequence: [
      {shape: SHAPES[0], color: COLORS[5]},
      {shape: SHAPES[0], color: COLORS[5]},
      {shape: SHAPES[2], color: COLORS[4]},
      {shape: SHAPES[0], color: COLORS[5]},
      {shape: SHAPES[0], color: COLORS[5]},
    ],
    nextToken: {shape: SHAPES[2], color: COLORS[4]},
    speakText: 'Pola A A B. Dua lingkaran ungu, satu segitiga jingga, dua lingkaran ungu, berikutnya segitiga jingga.',
  },
  {
    id: 'pat_abc',
    label: 'ABC',
    title: 'Pola ABC (Tiga Berurutan)',
    description: 'Tiga bentuk berbeda berputar secara berurutan dari awal lagi.',
    sequence: [
      {shape: SHAPES[0], color: COLORS[0]},
      {shape: SHAPES[1], color: COLORS[1]},
      {shape: SHAPES[2], color: COLORS[3]},
      {shape: SHAPES[0], color: COLORS[0]},
      {shape: SHAPES[1], color: COLORS[1]},
    ],
    nextToken: {shape: SHAPES[2], color: COLORS[3]},
    speakText: 'Pola A B C. Lingkaran merah, persegi biru, segitiga hijau. Berikutnya segitiga hijau.',
  },
  {
    id: 'pat_abbc',
    label: 'ABBC',
    title: 'Pola ABBC (Tantangan)',
    description: 'Bentuk tengah muncul dua kali sebelum berganti ke bentuk ketiga.',
    sequence: [
      {shape: SHAPES[4], color: COLORS[4]},
      {shape: SHAPES[0], color: COLORS[1]},
      {shape: SHAPES[0], color: COLORS[1]},
      {shape: SHAPES[5], color: COLORS[0]},
      {shape: SHAPES[4], color: COLORS[4]},
    ],
    nextToken: {shape: SHAPES[0], color: COLORS[1]},
    speakText: 'Pola A B B C. Bintang, dua lingkaran, hati, bintang, berikutnya lingkaran.',
  },
];

// 6. Perbandingan Berurutan (Ukuran -> Jumlah -> Simbol)
export const COMPARE_LESSONS: CompareLesson[] = [
  {
    id: 'cmp_size_1',
    stage: 'Ukuran',
    title: 'Kecil vs Besar',
    description: 'Gambar di kiri berukuran lebih kecil, sedangkan gambar di kanan lebih besar.',
    leftEmoji: '🍎',
    rightEmoji: '🍎',
    leftValue: 1,
    rightValue: 2,
    leftScale: 0.72,
    rightScale: 1.45,
    speakText: 'Apel kiri lebih kecil. Apel kanan lebih besar.',
  },
  {
    id: 'cmp_size_2',
    stage: 'Ukuran',
    title: 'Besar vs Kecil',
    description: 'Sekarang gajah besar ada di kiri, dan gajah kecil ada di kanan.',
    leftEmoji: '🐘',
    rightEmoji: '🐘',
    leftValue: 2,
    rightValue: 1,
    leftScale: 1.45,
    rightScale: 0.72,
    speakText: 'Gajah kiri lebih besar. Gajah kanan lebih kecil.',
  },
  {
    id: 'cmp_qty_1',
    stage: 'Jumlah',
    title: 'Lebih Sedikit & Lebih Banyak',
    description: '2 buah lebih sedikit daripada 5 buah.',
    leftEmoji: '🍓',
    rightEmoji: '🍓',
    leftValue: 2,
    rightValue: 5,
    symbol: '<',
    speakText: 'Dua stroberi lebih sedikit dari lima stroberi.',
  },
  {
    id: 'cmp_qty_2',
    stage: 'Jumlah',
    title: 'Sama Banyak',
    description: 'Kiri ada 4 bintang, kanan juga 4 bintang. Jumlahnya sama banyak!',
    leftEmoji: '⭐',
    rightEmoji: '⭐',
    leftValue: 4,
    rightValue: 4,
    symbol: '=',
    speakText: 'Empat bintang sama banyak dengan empat bintang.',
  },
  {
    id: 'cmp_qty_3',
    stage: 'Jumlah',
    title: 'Lebih Banyak & Lebih Sedikit',
    description: '6 balon lebih banyak daripada 3 balon.',
    leftEmoji: '🎈',
    rightEmoji: '🎈',
    leftValue: 6,
    rightValue: 3,
    symbol: '>',
    speakText: 'Enam balon lebih banyak dari tiga balon.',
  },
  {
    id: 'cmp_sym_1',
    stage: 'Simbol',
    title: 'Simbol < (Lebih Kecil Dari)',
    description: 'Ujung runcing menunjuk angka yang lebih kecil: 3 lebih kecil dari 7.',
    leftEmoji: '',
    rightEmoji: '',
    leftValue: 3,
    rightValue: 7,
    symbol: '<',
    speakText: 'Tiga lebih kecil dari tujuh. Gunakan tanda kurang dari.',
  },
  {
    id: 'cmp_sym_2',
    stage: 'Simbol',
    title: 'Simbol = (Sama Dengan)',
    description: 'Gunakan tanda sama dengan ketika kedua angka bernilai sama.',
    leftEmoji: '',
    rightEmoji: '',
    leftValue: 10,
    rightValue: 10,
    symbol: '=',
    speakText: 'Sepuluh sama dengan sepuluh.',
  },
  {
    id: 'cmp_sym_3',
    stage: 'Simbol',
    title: 'Simbol > (Lebih Besar Dari)',
    description: 'Mulut terbuka menghadap angka yang lebih besar: 15 lebih besar dari 9.',
    leftEmoji: '',
    rightEmoji: '',
    leftValue: 15,
    rightValue: 9,
    symbol: '>',
    speakText: 'Lima belas lebih besar dari sembilan. Gunakan tanda lebih besar dari.',
  },
];

// 7. Jam Analog & Waktu Berurutan (01.00 - 12.00 + setengah/seperempat + aktivitas harian)
const HOUR_GUIDE: Record<number, {period: string; activity: string; icon: string}> = {
  1: {period: 'Siang', activity: 'Istirahat siang', icon: '☀️'},
  2: {period: 'Siang', activity: 'Tidur siang sebentar', icon: '😌'},
  3: {period: 'Sore', activity: 'Bangun tidur siang', icon: '🌤️'},
  4: {period: 'Sore', activity: 'Bermain di taman', icon: '⚽'},
  5: {period: 'Sore', activity: 'Mandi sore bersih', icon: '🛁'},
  6: {period: 'Pagi / Sore', activity: 'Bangun pagi atau makan malam', icon: '🌅'},
  7: {period: 'Pagi', activity: 'Sarapan dan berangkat sekolah', icon: '🥣'},
  8: {period: 'Pagi', activity: 'Belajar membaca & berhitung', icon: '📚'},
  9: {period: 'Pagi', activity: 'Istirahat camilan sehat', icon: '🍎'},
  10: {period: 'Pagi', activity: 'Menggambar dan bernyanyi', icon: '🎨'},
  11: {period: 'Siang', activity: 'Bersiap pulang sekolah', icon: '🎒'},
  12: {period: 'Siang', activity: 'Makan siang bersama keluarga', icon: '🍱'},
};

export const CLOCK_LESSONS: ClockLesson[] = [
  ...Array.from({length: 12}, (_, i) => {
    const h = i + 1;
    const info = HOUR_GUIDE[h];
    return {
      id: `clk_exact_${h}`,
      stage: 'Jam Tepat' as const,
      hour: h,
      minute: 0,
      title: `Pukul ${String(h).padStart(2, '0')}.00`,
      period: info.period,
      activity: info.activity,
      icon: info.icon,
      speakText: `Jarum pendek di angka ${h}, jarum panjang di angka 12. Ini jam ${h} tepat.`,
    };
  }),
  {
    id: 'clk_half_6',
    stage: 'Menit',
    hour: 6,
    minute: 30,
    title: 'Pukul 06.30 (Setengah 7)',
    period: 'Pagi',
    activity: 'Jarum panjang di angka 6 artinya lewat 30 menit',
    icon: '🌅',
    speakText: 'Jarum panjang di angka 6 artinya lewat tiga puluh menit. Ini jam 6 lebih tiga puluh menit.',
  },
  {
    id: 'clk_half_12',
    stage: 'Menit',
    hour: 12,
    minute: 30,
    title: 'Pukul 12.30 (Setengah 1)',
    period: 'Siang',
    activity: 'Waktu istirahat setelah makan siang',
    icon: '🍱',
    speakText: 'Jam dua belas lebih tiga puluh menit.',
  },
  {
    id: 'clk_q_815',
    stage: 'Menit',
    hour: 8,
    minute: 15,
    title: 'Pukul 08.15 (Seperempat)',
    period: 'Pagi',
    activity: 'Jarum panjang di angka 3 artinya lewat 15 menit',
    icon: '📚',
    speakText: 'Jarum panjang di angka 3 artinya lewat lima belas menit. Ini jam delapan lebih lima belas menit.',
  },
  {
    id: 'clk_q_945',
    stage: 'Menit',
    hour: 9,
    minute: 45,
    title: 'Pukul 09.45',
    period: 'Pagi',
    activity: 'Jarum panjang di angka 9 artinya lewat 45 menit',
    icon: '⏰',
    speakText: 'Jarum panjang di angka 9 artinya lewat empat puluh lima menit. Ini jam sembilan lebih empat puluh lima menit.',
  },
  {
    id: 'clk_act_pagi',
    stage: 'Aktivitas',
    hour: 6,
    minute: 0,
    title: 'Waktu Pagi',
    period: 'Pagi',
    activity: 'Matahari terbit, bangun tidur, dan sarapan pagi',
    icon: '🌅',
    speakText: 'Waktu pagi. Matahari terbit dan kita sarapan.',
  },
  {
    id: 'clk_act_siang',
    stage: 'Aktivitas',
    hour: 12,
    minute: 0,
    title: 'Waktu Siang',
    period: 'Siang',
    activity: 'Matahari tepat di atas kepala, makan siang bersama',
    icon: '☀️',
    speakText: 'Waktu siang. Matahari terang dan kita makan siang.',
  },
  {
    id: 'clk_act_sore',
    stage: 'Aktivitas',
    hour: 16,
    minute: 0,
    title: 'Waktu Sore',
    period: 'Sore',
    activity: 'Udara mulai sejuk, bermain di taman dan mandi sore',
    icon: '🌇',
    speakText: 'Waktu sore. Kita bermain di taman lalu mandi sore.',
  },
  {
    id: 'clk_act_malam',
    stage: 'Aktivitas',
    hour: 21,
    minute: 0,
    title: 'Waktu Malam',
    period: 'Malam',
    activity: 'Bulan dan bintang tampak, waktunya tidur nyenyak',
    icon: '🌙',
    speakText: 'Waktu malam. Saatnya tidur malam yang nyenyak.',
  },
];

export function getLearnStepCount(gameId: GameId): number {
  switch (gameId) {
    case 'letters':
      return LETTER_LESSONS.length;
    case 'memory_pairs':
      return MEMORY_LESSONS.length;
    case 'word_guess':
      return WORD_READING_LESSONS.length;
    case 'shapes_colors':
      return SHAPE_COLOR_LESSONS.length;
    case 'math_visual':
      return MATH_LESSONS.length;
    case 'pattern_sequence':
      return PATTERN_LESSONS.length;
    case 'compare':
      return COMPARE_LESSONS.length;
    case 'analog_clock':
      return CLOCK_LESSONS.length;
  }
}
