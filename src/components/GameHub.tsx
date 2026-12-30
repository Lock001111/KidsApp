import React from 'react';
import {
  ArrowLeft,
  BookOpen,
  Lock,
  Sparkles,
  Star,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {getAvatarById} from '../data/avatars';
import {DICTIONARY_ENTRIES} from '../data/dictionary';
import {GAME_LIST} from '../data/games';
import {formatDurationCompact} from '../store/storage';
import {ChildProfile, GameId, ParentSettings, SessionRecord, WeeklyReport} from '../types';
import {PWAInstallButton} from './PWAComponents';

interface GameHubProps {
  profile: ChildProfile;
  sessions: SessionRecord[];
  weeklyReport: WeeklyReport;
  settings: ParentSettings;
  remainingDailySec: number | null;
  onBackTitle: () => void;
  onSelectGame: (gameId: GameId) => void;
  onOpenDictionary: () => void;
  onOpenProfile: () => void;
  onOpenParentControl: () => void;
  onToggleAudio: () => void;
}

export const GameHub: React.FC<GameHubProps> = ({
  profile,
  sessions,
  weeklyReport,
  settings,
  remainingDailySec,
  onBackTitle,
  onSelectGame,
  onOpenDictionary,
  onOpenProfile,
  onOpenParentControl,
  onToggleAudio,
}) => {
  const avatar = getAvatarById(profile.avatarId);
  const audioOn = settings.sfxEnabled || settings.ttsEnabled;

  const getGameStars = (gameId: GameId) => {
    const gs = sessions.filter((s) => s.profileId === profile.id && s.gameId === gameId);
    return gs.reduce((sum, x) => sum + x.starsEarned, 0);
  };

  return (
    <div className="min-h-screen w-full flex flex-col bg-[var(--bg-canvas)]">
      {/* Compact Header HUD */}
      <header className="sticky top-0 z-20 flex items-center justify-between gap-3 px-4 py-3 sm:px-8 bg-[var(--surface-card)] border-b-2 border-[var(--border-soft)]">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBackTitle}
            aria-label="Kembali ke beranda"
            className="play-btn flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--surface-soft)] text-[var(--text-ink)] cursor-pointer shrink-0"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <span className="font-display text-xl sm:text-2xl font-bold text-[var(--text-ink)] whitespace-nowrap shrink-0">
            Peta Bermain
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenProfile}
            className="play-btn inline-flex items-center gap-2 rounded-2xl bg-[var(--surface-soft)] px-3 py-1.5 cursor-pointer"
          >
            <span
              className="flex h-8 w-8 items-center justify-center rounded-xl text-lg shrink-0"
              style={{backgroundColor: avatar.bg, border: `2px solid ${avatar.border}`}}
            >
              {avatar.icon}
            </span>
            <span className="hidden md:inline font-display text-sm font-bold text-[var(--text-ink)] whitespace-nowrap">
              {profile.name}
            </span>
            <span className="inline-flex items-center gap-1 text-sm font-extrabold text-[#D97706] tabular-nums">
              <Star className="h-4 w-4 fill-current" />
              {profile.totalStars}
            </span>
          </button>

          {remainingDailySec !== null && (
            <span className="hidden sm:inline text-xs font-extrabold text-[var(--text-muted)] tabular-nums whitespace-nowrap">
              Sisa {formatDurationCompact(remainingDailySec)}
            </span>
          )}

          <button
            type="button"
            onClick={onToggleAudio}
            aria-label={audioOn ? 'Matikan suara' : 'Nyalakan suara'}
            className="play-btn flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--surface-soft)] cursor-pointer"
          >
            {audioOn ? (
              <Volume2 className="h-5 w-5 text-[#0EA5E9]" />
            ) : (
              <VolumeX className="h-5 w-5 text-[#94A3B8]" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenParentControl}
            aria-label="Kontrol Orang Tua"
            className="play-btn inline-flex h-10 items-center gap-1.5 rounded-2xl bg-[var(--surface-soft)] px-3 text-sm font-bold text-[var(--text-ink)] cursor-pointer whitespace-nowrap"
          >
            <Lock className="h-4 w-4 text-[#8B5CF6]" />
            <span className="hidden sm:inline">Orang Tua</span>
          </button>
        </div>
      </header>

      {/* Main Activity Grid */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 py-6 sm:px-8 sm:py-8">
        {/* Welcome & Auto Recommendation Banner */}
        <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-ink)]">
              Halo, {profile.name}! Mau belajar apa hari ini?
            </h2>
            <p className="mt-1 text-sm sm:text-base font-semibold text-[var(--text-muted)]">
              Pilih permainan di bawah — 1.000+ soal acak siap dimainkan tanpa internet.
            </p>
          </div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <PWAInstallButton />
            <button
              type="button"
              onClick={onOpenProfile}
              className="play-btn inline-flex items-center gap-2 rounded-2xl bg-[var(--surface-card)] border-2 border-[var(--border-soft)] px-4 py-2.5 text-sm font-bold text-[var(--text-ink)] cursor-pointer whitespace-nowrap"
            >
              <Trophy className="h-4 w-4 text-[#F59E0B]" />
              {profile.unlockedBadges.length} Lencana
            </button>
          </div>
        </div>

        {/* Gentle Recommendation Callout */}
        <button
          type="button"
          onClick={() => onSelectGame(weeklyReport.recommendedGameId)}
          className="play-card play-card-interactive w-full mb-7 rounded-3xl p-4 sm:p-5 flex items-center justify-between gap-4 text-left cursor-pointer"
          style={{backgroundColor: '#FEF9E7', borderColor: '#F6D365'}}
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F59E0B] text-white shrink-0">
              <Sparkles className="h-6 w-6" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-extrabold text-[#B45309]">
                Rekomendasi Latihan Hari Ini
              </div>
              <div className="font-display text-base sm:text-lg font-bold text-[#1F2D3D] truncate">
                {weeklyReport.recommendationReason}
              </div>
            </div>
          </div>
          <span className="hidden sm:inline-flex items-center rounded-2xl bg-[#F59E0B] px-4 py-2 text-sm font-bold text-white whitespace-nowrap shrink-0">
            Coba Yuk
          </span>
        </button>

        {/* 9 Activities Grid (8 Games + 1 Mini Dictionary) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {GAME_LIST.map((game) => {
            const stars = getGameStars(game.id);
            const isRecommended = weeklyReport.recommendedGameId === game.id;
            return (
              <button
                key={game.id}
                type="button"
                onClick={() => onSelectGame(game.id)}
                className="play-card play-card-interactive rounded-3xl p-5 text-left flex flex-col justify-between cursor-pointer min-h-[172px]"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div
                      className="flex h-14 w-14 items-center justify-center rounded-2xl text-3xl shrink-0"
                      style={{backgroundColor: game.bgTint}}
                    >
                      {game.icon}
                    </div>
                    <div className="flex items-center gap-2 text-xs font-extrabold text-[var(--text-muted)] tabular-nums">
                      <span>{game.ageHint}</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 text-[#D97706]">
                        <Star className="h-3.5 w-3.5 fill-current" />
                        {stars}
                      </span>
                    </div>
                  </div>
                  <h3 className="mt-4 font-display text-xl font-bold text-[var(--text-ink)]">
                    {game.title}
                  </h3>
                  <p className="mt-1 text-sm font-semibold text-[var(--text-muted)] leading-snug">
                    {game.description}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between text-xs font-extrabold">
                  <span style={{color: game.color}}>
                    {isRecommended ? 'Disarankan hari ini' : 'Pilih mode & level'}
                  </span>
                  <span
                    className="inline-flex h-8 w-8 items-center justify-center rounded-xl text-white"
                    style={{backgroundColor: game.color}}
                  >
                    ▶
                  </span>
                </div>
              </button>
            );
          })}

          {/* 9th Activity: Kamus Mini Bergambar */}
          <button
            type="button"
            onClick={onOpenDictionary}
            className="play-card play-card-interactive rounded-3xl p-5 text-left flex flex-col justify-between cursor-pointer min-h-[172px]"
            style={{backgroundColor: '#F6F2FF', borderColor: '#DDD0FB'}}
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EDE9FE] text-[#7C3AED] shrink-0">
                  <BookOpen className="h-8 w-8" />
                </div>
                <div className="flex items-center gap-2 text-xs font-extrabold text-[#6D28D9] tabular-nums">
                  <span>{DICTIONARY_ENTRIES.length} kata</span>
                  <span aria-hidden="true">·</span>
                  <span>{settings.bilingualDictEnabled ? 'ID / EN' : 'ID'}</span>
                </div>
              </div>
              <h3 className="mt-4 font-display text-xl font-bold text-[#1F2D3D]">
                Kamus Mini Bergambar
              </h3>
              <p className="mt-1 text-sm font-semibold text-[#52657A] leading-snug">
                Jelajahi {DICTIONARY_ENTRIES.length} kosakata lengkap dengan suku kata, contoh kalimat, dan suara baca otomatis.
              </p>
            </div>

            <div className="mt-4 flex items-center justify-between text-xs font-extrabold text-[#7C3AED]">
              <span className="tabular-nums">
                {profile.exploredWords.length} kata sudah dibuka
              </span>
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#7C3AED] text-white">
                ▶
              </span>
            </div>
          </button>
        </div>
      </main>
    </div>
  );
};
