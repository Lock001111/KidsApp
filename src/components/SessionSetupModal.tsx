import React, {useState} from 'react';
import {ArrowLeft, BookOpen, Clock, Play, Sparkles, Trophy} from 'lucide-react';
import {DIFFICULTY_META, GAME_MAP, getChallengeSeconds, getSessionQuestionCount} from '../data/games';
import {getLearnStepCount} from '../data/learnLessons';
import {Difficulty, GameId, GameMode, SessionConfig} from '../types';

interface SessionSetupModalProps {
  gameId: GameId;
  defaultScoringEnabled: boolean;
  maxQuestionsHard: number;
  onCancel: () => void;
  onLaunch: (config: SessionConfig) => void;
}

export const SessionSetupModal: React.FC<SessionSetupModalProps> = ({
  gameId,
  defaultScoringEnabled,
  maxQuestionsHard,
  onCancel,
  onLaunch,
}) => {
  const game = GAME_MAP[gameId];
  const [mode, setMode] = useState<GameMode>('practice');
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [scoringEnabled, setScoringEnabled] = useState<boolean>(defaultScoringEnabled);

  const isLearn = mode === 'learn';
  const learnSteps = getLearnStepCount(gameId);
  const qCount = isLearn ? learnSteps : getSessionQuestionCount(gameId, difficulty, maxQuestionsHard);
  const maxScore = qCount * game.pointsPerQuestion[difficulty];
  const timeSec = getChallengeSeconds(gameId, difficulty, qCount);

  return (
    <div className="min-h-screen w-full flex flex-col bg-[var(--bg-canvas)]">
      <header className="flex items-center gap-3 px-4 py-3 sm:px-8 bg-[var(--surface-card)] border-b-2 border-[var(--border-soft)]">
        <button
          type="button"
          onClick={onCancel}
          className="play-btn flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--surface-soft)] cursor-pointer"
          aria-label="Kembali ke peta bermain"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <span className="font-display text-xl font-bold text-[var(--text-ink)]">
          Siapkan Permainan
        </span>
      </header>

      <main className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <div className="play-card w-full max-w-3xl rounded-[2rem] p-6 sm:p-8 animate-pop-in">
          {/* Game header */}
          <div className="flex items-center gap-4">
            <div
              className="flex h-16 w-16 items-center justify-center rounded-2xl text-4xl shrink-0"
              style={{backgroundColor: game.bgTint}}
            >
              {game.icon}
            </div>
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-ink)]">
                {game.title}
              </h1>
              <p className="text-sm sm:text-base font-semibold text-[var(--text-muted)]">
                {game.description}
              </p>
            </div>
          </div>

          {/* Mode Selection: 3 distinct modes */}
          <div className="mt-7">
            <div className="text-sm font-extrabold text-[var(--text-ink)] mb-2.5">
              1. Pilih Mode Bermain
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => setMode('learn')}
                className={`play-btn rounded-2xl p-4 text-left border-2 cursor-pointer ${
                  mode === 'learn'
                    ? 'bg-[#E0F2FE] border-[#0EA5E9]'
                    : 'bg-[var(--surface-soft)] border-transparent'
                }`}
              >
                <div className="flex items-center gap-2 font-display text-lg font-bold text-[#0369A1]">
                  <BookOpen className="h-5 w-5 text-[#0EA5E9]" />
                  Mode Belajar
                </div>
                <p className="mt-1 text-xs font-semibold text-[#52657A]">
                  Urutan terstruktur langkah demi langkah, tanpa diacak ({learnSteps} materi).
                </p>
              </button>

              <button
                type="button"
                onClick={() => setMode('practice')}
                className={`play-btn rounded-2xl p-4 text-left border-2 cursor-pointer ${
                  mode === 'practice'
                    ? 'bg-[#ECFDF5] border-[#10B981]'
                    : 'bg-[var(--surface-soft)] border-transparent'
                }`}
              >
                <div className="flex items-center gap-2 font-display text-lg font-bold text-[#065F46]">
                  <Sparkles className="h-5 w-5 text-[#10B981]" />
                  Mode Latihan
                </div>
                <p className="mt-1 text-xs font-semibold text-[#52657A]">
                  Soal acak santai tanpa batas waktu dan tersedia petunjuk jawaban.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setMode('challenge')}
                className={`play-btn rounded-2xl p-4 text-left border-2 cursor-pointer ${
                  mode === 'challenge'
                    ? 'bg-[#FFF1F2] border-[#F43F5E]'
                    : 'bg-[var(--surface-soft)] border-transparent'
                }`}
              >
                <div className="flex items-center gap-2 font-display text-lg font-bold text-[#9F1239]">
                  <Clock className="h-5 w-5 text-[#F43F5E]" />
                  Mode Tantangan
                </div>
                <p className="mt-1 text-xs font-semibold text-[#52657A]">
                  Soal acak berbatas waktu {timeSec} detik dengan bonus bintang & lencana!
                </p>
              </button>
            </div>
          </div>

          {/* Difficulty Selection (hidden/simplified in Learn mode) */}
          {!isLearn ? (
            <div className="mt-6">
              <div className="text-sm font-extrabold text-[var(--text-ink)] mb-2.5">
                2. Pilih Tingkat Kesulitan
              </div>
              <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                {(['easy', 'medium', 'hard'] as Difficulty[]).map((lvl) => {
                  const meta = DIFFICULTY_META[lvl];
                  const active = difficulty === lvl;
                  const countForLevel = getSessionQuestionCount(gameId, lvl, maxQuestionsHard);
                  return (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setDifficulty(lvl)}
                      className={`play-btn rounded-2xl p-3 sm:p-4 text-center border-2 cursor-pointer ${
                        active ? '' : 'bg-[var(--surface-soft)] border-transparent'
                      }`}
                      style={
                        active
                          ? {backgroundColor: meta.bg, borderColor: meta.color}
                          : undefined
                      }
                    >
                      <div
                        className="font-display text-base sm:text-lg font-bold"
                        style={{color: active ? meta.color : 'var(--text-ink)'}}
                      >
                        {meta.label}
                      </div>
                      <div className="mt-0.5 text-[11px] font-bold text-[var(--text-ink)]/75 tabular-nums">
                        {gameId === 'memory_pairs' ? `${countForLevel} pasang` : `${countForLevel} soal`}
                      </div>
                      <div className="mt-0.5 text-[11px] font-semibold text-[var(--text-muted)]">
                        {meta.desc}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="mt-6 rounded-2xl bg-[#E0F2FE] border border-[#7DD3FC] px-4 py-3 text-sm font-bold text-[#0369A1]">
              Materi disusun berurutan dari dasar ke tingkat lanjut agar mudah diikuti tanpa diacak.
            </div>
          )}

          {/* Scoring toggle & session info */}
          <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl bg-[var(--surface-soft)] p-4">
            {!isLearn ? (
              <label className="flex items-center gap-3 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={scoringEnabled}
                  onChange={(e) => setScoringEnabled(e.target.checked)}
                  className="h-5 w-5 accent-[#0EA5E9] rounded cursor-pointer"
                />
                <span className="flex flex-col">
                  <span className="text-sm font-extrabold text-[var(--text-ink)]">
                    Aktifkan Hitung Skor
                  </span>
                  <span className="text-xs font-semibold text-[var(--text-muted)]">
                    Tampilkan poin & skor maksimal selama sesi berlangsung
                  </span>
                </span>
              </label>
            ) : (
              <div className="text-sm font-extrabold text-[var(--text-ink)]">
                Mode Belajar Santai · Tanpa batas waktu
              </div>
            )}

            <div className="flex items-center gap-3 text-xs font-extrabold text-[var(--text-muted)] tabular-nums shrink-0">
              <span>
                {isLearn
                  ? `${learnSteps} materi`
                  : gameId === 'memory_pairs'
                    ? `${qCount} pasang`
                    : `${qCount} soal`}
              </span>
              {mode === 'challenge' && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{timeSec} dtk</span>
                </>
              )}
              {!isLearn && scoringEnabled && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 text-[#D97706]">
                    <Trophy className="h-3.5 w-3.5" />
                    Maks {maxScore}
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Launch Button */}
          <div className="mt-7 flex items-center gap-3">
            <button
              type="button"
              onClick={onCancel}
              className="play-btn rounded-2xl bg-[var(--surface-soft)] px-6 py-4 font-display text-base font-bold text-[var(--text-ink)] cursor-pointer"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={() =>
                onLaunch({
                  gameId,
                  mode,
                  difficulty,
                  scoringEnabled: isLearn ? false : scoringEnabled,
                  questionsCount: qCount,
                })
              }
              className={`play-btn flex-1 inline-flex items-center justify-center gap-2.5 rounded-2xl px-6 py-4 font-display text-xl font-bold text-white cursor-pointer ${game.shadowClass}`}
              style={{backgroundColor: isLearn ? '#0EA5E9' : game.color}}
            >
              <Play className="h-5 w-5 fill-current" />
              {isLearn ? 'Mulai Belajar!' : 'Mulai Sesi!'}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};
