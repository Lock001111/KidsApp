import {BADGES} from '../data/badges';
import {GAME_LIST, GAME_MAP} from '../data/games';
import {
  AppStateData,
  ChildProfile,
  GameId,
  ParentSettings,
  PerGameStat,
  SessionRecord,
  WeeklyReport,
} from '../types';

const STORAGE_KEY = 'taman_ceria_store_v1';

export function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function createProfile(name: string, age: number, avatarId: string, accentColor: string): ChildProfile {
  return {
    id: `prof_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    name: name.trim() || 'Teman Ceria',
    age: Math.min(7, Math.max(3, age)),
    avatarId,
    accentColor,
    totalPoints: 0,
    totalStars: 0,
    currentStreak: 0,
    bestStreak: 0,
    unlockedBadges: [],
    favoriteWordIds: [],
    exploredWords: [],
    exploredNumbers: [],
    exploredLetters: [],
    createdAt: new Date().toISOString(),
  };
}

export const DEFAULT_SETTINGS: ParentSettings = {
  pinCode: '',
  dailyLimitMinutes: 30,
  maxQuestionsHard: 20,
  defaultScoringEnabled: true,
  ttsEnabled: true,
  sfxEnabled: true,
  autoSpeakQuestions: true,
  eyeBreakReminderEnabled: true,
  softContrastMode: false,
  readingFriendlyMode: false,
  bilingualDictEnabled: false,
};

export function createInitialState(): AppStateData {
  const defaultChild = createProfile('Adik Ceria', 5, 'kancil', '#0EA5E9');
  return {
    version: 1,
    activeProfileId: defaultChild.id,
    profiles: [defaultChild],
    sessions: [],
    dailyUsage: {
      dateKey: getTodayKey(),
      secondsUsedByProfile: {},
      bonusSecondsByProfile: {},
    },
    settings: {...DEFAULT_SETTINGS},
  };
}

export function ensureTodayUsage(state: AppStateData): AppStateData {
  const today = getTodayKey();
  if (state.dailyUsage.dateKey === today) return state;
  return {
    ...state,
    dailyUsage: {
      dateKey: today,
      secondsUsedByProfile: {},
      bonusSecondsByProfile: {},
    },
  };
}

export function loadAppState(): AppStateData {
  if (typeof window === 'undefined') return createInitialState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<AppStateData>;
    if (!parsed || !Array.isArray(parsed.profiles) || parsed.profiles.length === 0) {
      return createInitialState();
    }
    const mergedSettings: ParentSettings = {...DEFAULT_SETTINGS, ...(parsed.settings || {})};
    if (!mergedSettings.maxQuestionsHard || mergedSettings.maxQuestionsHard < 10) {
      mergedSettings.maxQuestionsHard = DEFAULT_SETTINGS.maxQuestionsHard;
    }
    const merged: AppStateData = {
      version: 1,
      activeProfileId: parsed.activeProfileId || parsed.profiles[0].id,
      profiles: parsed.profiles,
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
      dailyUsage: parsed.dailyUsage?.dateKey
        ? parsed.dailyUsage
        : {
            dateKey: getTodayKey(),
            secondsUsedByProfile: {},
            bonusSecondsByProfile: {},
          },
      settings: mergedSettings,
    };
    if (!merged.profiles.some((p) => p.id === merged.activeProfileId)) {
      merged.activeProfileId = merged.profiles[0].id;
    }
    return ensureTodayUsage(merged);
  } catch {
    return createInitialState();
  }
}

export function saveAppState(state: AppStateData): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // storage quota ignored gracefully
  }
}

export function getRemainingDailySeconds(state: AppStateData, profileId: string): number | null {
  if (!state.settings.dailyLimitMinutes || state.settings.dailyLimitMinutes <= 0) {
    return null; // unlimited
  }
  const usage = ensureTodayUsage(state).dailyUsage;
  const limitSec = state.settings.dailyLimitMinutes * 60 + (usage.bonusSecondsByProfile[profileId] || 0);
  const usedSec = usage.secondsUsedByProfile[profileId] || 0;
  return Math.max(0, limitSec - usedSec);
}

export function evaluateNewBadges(profile: ChildProfile, profileSessions: SessionRecord[]): string[] {
  const unlocked = new Set(profile.unlockedBadges);
  const newlyUnlocked: string[] = [];
  for (const badge of BADGES) {
    if (!unlocked.has(badge.id) && badge.check(profile, profileSessions)) {
      newlyUnlocked.push(badge.id);
    }
  }
  return newlyUnlocked;
}

export function computeWeeklyReport(profileId: string, sessions: SessionRecord[]): WeeklyReport {
  const cutoff = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const profileSessionsAll = sessions.filter((s) => s.profileId === profileId);
  const recent = profileSessionsAll.filter((s) => new Date(s.playedAt).getTime() >= cutoff);

  const sessionsCount7d = recent.length;
  const totalSeconds = recent.reduce((acc, s) => acc + (s.durationSeconds || 0), 0);
  const totalMinutes7d = Math.round(totalSeconds / 60);
  const totalCorrect7d = recent.reduce((acc, s) => acc + s.correctCount, 0);
  const totalQuestions7d = recent.reduce((acc, s) => acc + s.totalQuestions, 0);
  const averageAccuracy7d = totalQuestions7d > 0 ? Math.round((totalCorrect7d / totalQuestions7d) * 100) : 0;

  const perGameStats: PerGameStat[] = GAME_LIST.map((g) => {
    const gs = recent.filter((s) => s.gameId === g.id);
    const tc = gs.reduce((a, x) => a + x.correctCount, 0);
    const tq = gs.reduce((a, x) => a + x.totalQuestions, 0);
    const bestPct = gs.reduce((best, x) => {
      const p = x.totalQuestions > 0 ? Math.round((x.correctCount / x.totalQuestions) * 100) : 0;
      return Math.max(best, p);
    }, 0);
    return {
      gameId: g.id,
      title: g.shortTitle,
      sessionsCount: gs.length,
      totalCorrect: tc,
      totalQuestions: tq,
      accuracy: tq > 0 ? Math.round((tc / tq) * 100) : 0,
      bestScorePct: bestPct,
    };
  });

  // Choose recommendation: lowest accuracy among played games (< 85%), else least played game
  const playedStats = perGameStats.filter((st) => st.sessionsCount > 0);
  let recommendedGameId: GameId = 'letters';
  let recommendationReason = 'Ayo mulai mengenal huruf besar, kecil, dan suara bacanya hari ini!';

  if (playedStats.length > 0) {
    const sortedByWeakest = [...playedStats].sort((a, b) => a.accuracy - b.accuracy);
    const weakest = sortedByWeakest[0];
    if (weakest.accuracy < 85) {
      recommendedGameId = weakest.gameId;
      recommendationReason = `Akurasi ${GAME_MAP[weakest.gameId].shortTitle} minggu ini ${weakest.accuracy}%. Yuk ulang santai di Mode Latihan!`;
    } else {
      const unplayed = perGameStats.find((st) => st.sessionsCount === 0);
      if (unplayed) {
        recommendedGameId = unplayed.gameId;
        recommendationReason = `Belum dicoba minggu ini! Yuk jelajahi permainan ${GAME_MAP[unplayed.gameId].shortTitle}.`;
      } else {
        recommendedGameId = sortedByWeakest[0].gameId;
        recommendationReason = `Semua hebat! Coba tingkatkan skor ${GAME_MAP[recommendedGameId].shortTitle} di level lebih tinggi.`;
      }
    }
  }

  return {
    sessionsCount7d,
    totalMinutes7d,
    totalCorrect7d,
    totalQuestions7d,
    averageAccuracy7d,
    perGameStats,
    recommendedGameId,
    recommendationReason,
  };
}

export function exportStateAsJson(state: AppStateData): string {
  return JSON.stringify(state, null, 2);
}

export function parseImportedState(raw: string): AppStateData | null {
  try {
    const parsed = JSON.parse(raw) as Partial<AppStateData>;
    if (!parsed || !Array.isArray(parsed.profiles) || parsed.profiles.length === 0) {
      return null;
    }
    return ensureTodayUsage({
      version: 1,
      activeProfileId: parsed.activeProfileId || parsed.profiles[0].id,
      profiles: parsed.profiles,
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
      dailyUsage: parsed.dailyUsage || {
        dateKey: getTodayKey(),
        secondsUsedByProfile: {},
        bonusSecondsByProfile: {},
      },
      settings: {...DEFAULT_SETTINGS, ...(parsed.settings || {})},
    });
  } catch {
    return null;
  }
}

export function formatDurationCompact(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  if (m >= 60) {
    const h = Math.floor(m / 60);
    const rm = m % 60;
    return `${h}j ${rm}m`;
  }
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}
