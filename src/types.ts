export type Screen =
  | 'TITLE_MENU'
  | 'GAME_HUB'
  | 'SESSION_SETUP'
  | 'PLAYING'
  | 'SUMMARY'
  | 'DICTIONARY_VIEW'
  | 'PROFILE_PROGRESS_VIEW';

export type GameId =
  | 'letters'
  | 'shapes_colors'
  | 'word_guess'
  | 'math_visual'
  | 'memory_pairs'
  | 'pattern_sequence'
  | 'compare'
  | 'analog_clock';

export type HubActivityId = GameId | 'dictionary';

export type GameMode = 'learn' | 'practice' | 'challenge';
export type Difficulty = 'easy' | 'medium' | 'hard';

export type DictCategory =
  | 'hewan'
  | 'buah_sayur'
  | 'kendaraan'
  | 'alam'
  | 'rumah'
  | 'tubuh'
  | 'makanan'
  | 'profesi'
  | 'warna_bentuk'
  | 'aktivitas'
  | 'sekolah_mainan'
  | 'keluarga_emosi'
  | 'kata_sifat'
  | 'angka_waktu'
  | 'pakaian_olahraga'
  | 'tempat_umum'
  | 'flora_laut'
  | 'musik_angkasa';

export interface DictionaryEntry {
  id: string;
  word: string;
  en: string;
  syllables: string;
  category: DictCategory;
  icon: string;
  exampleId: string;
  exampleEn: string;
  difficulty: Difficulty;
}

export interface AvatarOption {
  id: string;
  label: string;
  icon: string;
  bg: string;
  border: string;
}

export interface ChildProfile {
  id: string;
  name: string;
  age: number;
  avatarId: string;
  accentColor: string;
  totalPoints: number;
  totalStars: number;
  currentStreak: number;
  bestStreak: number;
  unlockedBadges: string[];
  favoriteWordIds: string[];
  exploredWords: string[];
  exploredNumbers: number[];
  exploredLetters: string[];
  createdAt: string;
}

export interface SessionRecord {
  id: string;
  profileId: string;
  gameId: GameId;
  mode: GameMode;
  difficulty: Difficulty;
  scoringEnabled: boolean;
  score: number;
  maxScore: number;
  correctCount: number;
  totalQuestions: number;
  durationSeconds: number;
  starsEarned: number;
  playedAt: string;
}

export interface DailyUsage {
  dateKey: string;
  secondsUsedByProfile: Record<string, number>;
  bonusSecondsByProfile: Record<string, number>;
}

export interface ParentSettings {
  pinCode: string; // '' means no PIN set yet (uses math gate)
  dailyLimitMinutes: number; // 0 = unlimited
  maxQuestionsHard: number; // max questions per session on hard difficulty (easy & medium scale proportionally)
  defaultScoringEnabled: boolean;
  ttsEnabled: boolean;
  sfxEnabled: boolean;
  autoSpeakQuestions: boolean;
  eyeBreakReminderEnabled: boolean;
  softContrastMode: boolean;
  readingFriendlyMode: boolean;
  bilingualDictEnabled: boolean;
}

export interface AppStateData {
  version: number;
  activeProfileId: string;
  profiles: ChildProfile[];
  sessions: SessionRecord[];
  dailyUsage: DailyUsage;
  settings: ParentSettings;
}

export interface BadgeDefinition {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  check: (profile: ChildProfile, sessions: SessionRecord[]) => boolean;
}

export interface PerGameStat {
  gameId: GameId;
  title: string;
  sessionsCount: number;
  totalCorrect: number;
  totalQuestions: number;
  accuracy: number;
  bestScorePct: number;
}

export interface WeeklyReport {
  sessionsCount7d: number;
  totalMinutes7d: number;
  totalCorrect7d: number;
  totalQuestions7d: number;
  averageAccuracy7d: number;
  perGameStats: PerGameStat[];
  recommendedGameId: GameId;
  recommendationReason: string;
}

export interface SessionConfig {
  gameId: GameId;
  mode: GameMode;
  difficulty: Difficulty;
  scoringEnabled: boolean;
  questionsCount: number;
}

export interface SessionResultData {
  record: SessionRecord;
  newBadges: string[];
}
