import React from 'react';
import {Home, RotateCcw, Star, Trophy} from 'lucide-react';
import {getBadgeById} from '../data/badges';
import {GAME_MAP} from '../data/games';
import {formatDurationCompact} from '../store/storage';
import {SessionResultData} from '../types';

interface SummaryScreenProps {
  result: SessionResultData;
  onPlayAgain: () => void;
  onBackHub: () => void;
}

const CONFETTI_COLORS = ['#F59E0B', '#10B981', '#0EA5E9', '#F43F5E', '#8B5CF6', '#FACC15'];

export const SummaryScreen: React.FC<SummaryScreenProps> = ({result, onPlayAgain, onBackHub}) => {
  const {record, newBadges} = result;
  const game = GAME_MAP[record.gameId];
  const accuracy =
    record.totalQuestions > 0 ? Math.round((record.correctCount / record.totalQuestions) * 100) : 0;
  const praise =
    accuracy === 100
      ? 'Luar Biasa Sempurna!'
      : accuracy >= 80
        ? 'Hebat Sekali!'
        : accuracy >= 50
          ? 'Bagus, Terus Berlatih!'
          : 'Tetap Semangat!';

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center p-4 sm:p-8 overflow-hidden bg-[var(--bg-canvas)]">
      {/* Lightweight compositor-only confetti */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        {Array.from({length: 18}, (_, i) => (
          <div
            key={i}
            className="confetti-piece absolute top-0 w-3 h-3 rounded-sm"
            style={{
              left: `${6 + (i * 90) / 18}%`,
              backgroundColor: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
              animationDelay: `${(i % 6) * 0.14}s`,
            }}
          />
        ))}
      </div>

      <div className="play-card relative z-10 w-full max-w-lg rounded-[2.25rem] p-6 sm:p-8 text-center animate-pop-in">
        <div
          className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl text-5xl"
          style={{backgroundColor: game.bgTint}}
        >
          {accuracy >= 80 ? '🎉' : '🌟'}
        </div>

        <h1 className="mt-4 font-display text-3xl sm:text-4xl font-bold text-[var(--text-ink)]">
          {praise}
        </h1>
        <p className="mt-1 text-sm font-bold text-[var(--text-muted)]">
          {game.title} ·{' '}
          {record.mode === 'challenge'
            ? 'Mode Tantangan'
            : record.mode === 'learn'
              ? 'Mode Belajar'
              : 'Mode Latihan'}
        </p>

        {/* Stars earned */}
        <div className="mt-5 flex items-center justify-center gap-2">
          {[1, 2, 3].map((idx) => (
            <Star
              key={idx}
              className={`h-11 w-11 ${
                idx <= record.starsEarned
                  ? 'text-[#F59E0B] fill-[#F59E0B] animate-celebrate'
                  : 'text-[#CBD5E1]'
              }`}
            />
          ))}
        </div>

        {/* Metrics */}
        <div className="mt-6 grid grid-cols-3 gap-3 rounded-2xl bg-[var(--surface-soft)] p-4">
          <div>
            <div className="font-display text-2xl font-bold text-[#10B981] tabular-nums">
              {record.correctCount}/{record.totalQuestions}
            </div>
            <div className="text-xs font-bold text-[var(--text-muted)]">Benar</div>
          </div>
          <div>
            <div className="font-display text-2xl font-bold text-[#0EA5E9] tabular-nums">
              {record.scoringEnabled ? record.score : `${accuracy}%`}
            </div>
            <div className="text-xs font-bold text-[var(--text-muted)]">
              {record.scoringEnabled ? `Dari ${record.maxScore}` : 'Akurasi'}
            </div>
          </div>
          <div>
            <div className="font-display text-2xl font-bold text-[#8B5CF6] tabular-nums">
              {formatDurationCompact(record.durationSeconds)}
            </div>
            <div className="text-xs font-bold text-[var(--text-muted)]">Waktu</div>
          </div>
        </div>

        {/* Newly Unlocked Badges */}
        {newBadges.length > 0 && (
          <div className="mt-5 rounded-2xl bg-[#FEF9E7] border-2 border-[#F6D365] p-4">
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#B45309] mb-2">
              <Trophy className="h-4 w-4" />
              Lencana Baru Terbuka!
            </div>
            <div className="flex flex-wrap justify-center gap-2.5">
              {newBadges.map((id) => {
                const badge = getBadgeById(id);
                if (!badge) return null;
                return (
                  <div
                    key={id}
                    className="inline-flex items-center gap-2 rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-[#1F2D3D] shadow-sm"
                  >
                    <span className="text-lg">{badge.icon}</span>
                    <span>{badge.name}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="mt-7 flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={onBackHub}
            className="play-btn inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-[var(--surface-soft)] px-5 py-3.5 font-display text-base font-bold text-[var(--text-ink)] cursor-pointer"
          >
            <Home className="h-5 w-5" />
            Peta Bermain
          </button>
          <button
            type="button"
            onClick={onPlayAgain}
            className="play-btn inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-[#10B981] px-5 py-3.5 font-display text-lg font-bold text-white play-btn-shadow-emerald cursor-pointer"
          >
            <RotateCcw className="h-5 w-5" />
            Main Lagi
          </button>
        </div>
      </div>
    </div>
  );
};
