import React from 'react';
import {ArrowLeft, CheckCircle2, HelpCircle, Pause, Play, RotateCcw, Trophy, Volume2} from 'lucide-react';
import {GAME_MAP} from '../data/games';
import {formatDurationCompact} from '../store/storage';
import {SessionConfig} from '../types';

export interface GameModuleProps {
  config: SessionConfig;
  ttsEnabled: boolean;
  sfxEnabled: boolean;
  autoSpeak: boolean;
  paused: boolean;
  onAnswer: (isCorrect: boolean, pointsEarned?: number) => void;
  onProgress: (current: number, total: number) => void;
  onFinish: (correctCount: number, totalQuestions: number) => void;
  onExploreLetter?: (letter: string) => void;
  onExploreNumber?: (num: number) => void;
  onSetSpeakFn?: (text: string) => void;
}

interface PlayArenaProps {
  config: SessionConfig;
  currentStep: number;
  totalSteps: number;
  score: number;
  maxScore: number;
  streak: number;
  timeLeftSec: number | null;
  paused: boolean;
  feedback: 'idle' | 'correct' | 'wrong';
  feedbackText: string;
  onBack: () => void;
  onTogglePause: () => void;
  onRestart: () => void;
  onRepeatSpeech: () => void;
  children: React.ReactNode;
}

export const PlayArena: React.FC<PlayArenaProps> = ({
  config,
  currentStep,
  totalSteps,
  score,
  maxScore,
  streak,
  timeLeftSec,
  paused,
  feedback,
  feedbackText,
  onBack,
  onTogglePause,
  onRestart,
  onRepeatSpeech,
  children,
}) => {
  const game = GAME_MAP[config.gameId];
  const progressPct = totalSteps > 0 ? Math.min(100, Math.round((currentStep / totalSteps) * 100)) : 0;

  return (
    <div className="min-h-screen w-full flex flex-col bg-[var(--bg-canvas)]">
      {/* Unobtrusive Top HUD */}
      <header className="sticky top-0 z-20 flex items-center justify-between gap-2 sm:gap-4 px-3 py-2.5 sm:px-6 bg-[var(--surface-card)] border-b-2 border-[var(--border-soft)]">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={onBack}
            aria-label="Keluar permainan"
            className="play-btn flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--surface-soft)] text-[var(--text-ink)] cursor-pointer shrink-0"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div className="hidden sm:flex items-center gap-2 min-w-0">
            <span className="text-2xl">{game.icon}</span>
            <span className="font-display text-lg font-bold text-[var(--text-ink)] truncate">
              {game.shortTitle}
            </span>
          </div>
        </div>

        {/* Center progress bar */}
        <div className="flex-1 max-w-xs flex items-center gap-2.5">
          <div className="flex-1 h-3.5 rounded-full bg-[var(--surface-soft)] overflow-hidden">
            <div
              className="h-full rounded-full transition-transform duration-200 origin-left"
              style={{
                backgroundColor: game.color,
                transform: `scaleX(${Math.max(0.04, progressPct / 100)})`,
              }}
            />
          </div>
          <span className="text-xs sm:text-sm font-extrabold text-[var(--text-ink)] tabular-nums whitespace-nowrap">
            {Math.min(currentStep + 1, totalSteps)}/{totalSteps}
          </span>
        </div>

        {/* Right HUD stats & controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {config.scoringEnabled && (
            <div className="inline-flex items-center gap-1 rounded-2xl bg-[#FEF9E7] border border-[#F6D365] px-2.5 py-1.5 text-xs sm:text-sm font-extrabold text-[#B45309] tabular-nums">
              <Trophy className="h-4 w-4 text-[#F59E0B]" />
              <span>{score}</span>
              <span className="hidden md:inline text-[#D97706]/70">/{maxScore}</span>
            </div>
          )}

          {streak >= 2 && (
            <span className="hidden sm:inline-flex items-center gap-0.5 text-xs font-extrabold text-[#E11D48] tabular-nums px-1.5">
              🔥 {streak}
            </span>
          )}

          {timeLeftSec !== null && (
            <span
              className={`rounded-2xl px-2.5 py-1.5 text-xs sm:text-sm font-extrabold tabular-nums border ${
                timeLeftSec <= 15
                  ? 'bg-[#FFE4E6] border-[#F43F5E] text-[#BE123C]'
                  : 'bg-[var(--surface-soft)] border-transparent text-[var(--text-ink)]'
              }`}
            >
              {formatDurationCompact(timeLeftSec)}
            </span>
          )}

          <button
            type="button"
            onClick={onRepeatSpeech}
            aria-label="Ulang suara soal"
            className="play-btn flex h-10 w-10 items-center justify-center rounded-2xl bg-[#E0F2FE] text-[#0284C7] cursor-pointer"
          >
            <Volume2 className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={onTogglePause}
            aria-label="Jeda permainan"
            className="play-btn flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--surface-soft)] text-[var(--text-ink)] cursor-pointer"
          >
            <Pause className="h-5 w-5" />
          </button>
        </div>
      </header>

      {/* Main Playfield */}
      <main className="flex-1 w-full max-w-4xl mx-auto px-4 py-4 sm:px-6 sm:py-6 flex flex-col justify-center">
        {children}

        {/* Gentle Feedback Banner */}
        <div className="min-h-[52px] mt-4 flex items-center justify-center">
          {feedback !== 'idle' && (
            <div
              role="status"
              className={`animate-pop-in inline-flex items-center gap-2 rounded-2xl px-5 py-2.5 font-display text-base sm:text-lg font-bold ${
                feedback === 'correct'
                  ? 'bg-[#DCFCE7] text-[#065F46] border-2 border-[#34D399]'
                  : 'bg-[#FEF3C7] text-[#92400E] border-2 border-[#FBBF24]'
              }`}
            >
              {feedback === 'correct' ? (
                <CheckCircle2 className="h-5 w-5 text-[#10B981]" />
              ) : (
                <HelpCircle className="h-5 w-5 text-[#F59E0B]" />
              )}
              <span>{feedbackText}</span>
            </div>
          )}
        </div>
      </main>

      {/* Pause Modal */}
      {paused && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="play-card w-full max-w-sm rounded-[2rem] p-7 text-center animate-pop-in">
            <h2 className="font-display text-3xl font-bold text-[var(--text-ink)]">
              Permainan Dijeda
            </h2>
            <p className="mt-1 text-sm font-semibold text-[var(--text-muted)]">
              Ambil napas sebentar lalu lanjut bermain ya!
            </p>
            <div className="mt-6 flex flex-col gap-3">
              <button
                type="button"
                onClick={onTogglePause}
                className="play-btn inline-flex items-center justify-center gap-2 rounded-2xl bg-[#10B981] py-3.5 font-display text-lg font-bold text-white play-btn-shadow-emerald cursor-pointer"
              >
                <Play className="h-5 w-5 fill-current" />
                Lanjutkan
              </button>
              <button
                type="button"
                onClick={onRestart}
                className="play-btn inline-flex items-center justify-center gap-2 rounded-2xl bg-[#0EA5E9] py-3.5 font-display text-base font-bold text-white play-btn-shadow-sky cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                Ulangi Sesi
              </button>
              <button
                type="button"
                onClick={onBack}
                className="play-btn rounded-2xl bg-[var(--surface-soft)] py-3 font-display text-base font-bold text-[var(--text-ink)] cursor-pointer"
              >
                Kembali ke Peta
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
