import React, {useEffect, useMemo, useRef, useState} from 'react';
import {HelpCircle, Volume2} from 'lucide-react';
import {speakText} from '../../engine/audio';
import {formatClock, formatClockSpeak, generateClockQuestions} from '../../engine/questionEngine';
import {GameModuleProps} from '../PlayArena';
import {AnalogClockSvg} from '../ShapeSvg';

export const AnalogClockGame: React.FC<GameModuleProps> = ({
  config,
  ttsEnabled,
  autoSpeak,
  paused,
  onAnswer,
  onProgress,
  onFinish,
  onSetSpeakFn,
}) => {
  const totalQ = config.questionsCount;
  const questions = useMemo(
    () => generateClockQuestions(totalQ, config.difficulty),
    [totalQ, config.difficulty]
  );

  const [tab, setTab] = useState<'quiz' | 'explore'>('quiz');
  const [idx, setIdx] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [locked, setLocked] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const lastSpokenIdRef = useRef<string>('');

  // Explore clock state
  const [expHour, setExpHour] = useState(9);
  const [expMin, setExpMin] = useState(0);

  const q = questions[idx];

  useEffect(() => {
    onProgress(idx, questions.length);
  }, [idx, questions.length, onProgress]);

  useEffect(() => {
    if (tab === 'quiz' && q && !paused) {
      onSetSpeakFn?.(q.speakText);
      const key = `${tab}_${q.id}`;
      if (lastSpokenIdRef.current !== key) {
        lastSpokenIdRef.current = key;
        if (autoSpeak) speakText(q.speakText, ttsEnabled, 'id-ID', {rate: 0.8});
      }
    }
  }, [q, tab, paused, autoSpeak, ttsEnabled, onSetSpeakFn]);

  const handleSelect = (opt: string) => {
    if (locked || paused || !q) return;
    setSelected(opt);
    setLocked(true);
    const isCorrect = opt === q.correct;
    const nextCorrect = isCorrect ? correctCount + 1 : correctCount;
    setCorrectCount(nextCorrect);
    onAnswer(isCorrect);

    window.setTimeout(() => {
      if (idx + 1 >= questions.length) {
        onFinish(nextCorrect, questions.length);
      } else {
        setIdx((i) => i + 1);
        setSelected(null);
        setLocked(false);
        setShowHint(false);
      }
    }, isCorrect ? 850 : 1250);
  };

  return (
    <div className="space-y-4">
      {config.mode === 'practice' && (
        <div className="flex justify-center gap-2">
          <button
            type="button"
            onClick={() => setTab('quiz')}
            className={`play-btn rounded-2xl px-5 py-2 text-sm font-bold cursor-pointer border-2 ${
              tab === 'quiz'
                ? 'bg-[#3B82F6] border-[#2563EB] text-white'
                : 'bg-[var(--surface-card)] border-[var(--border-soft)] text-[var(--text-ink)]'
            }`}
          >
            Kuis Baca Jam
          </button>
          <button
            type="button"
            onClick={() => setTab('explore')}
            className={`play-btn rounded-2xl px-5 py-2 text-sm font-bold cursor-pointer border-2 ${
              tab === 'explore'
                ? 'bg-[#3B82F6] border-[#2563EB] text-white'
                : 'bg-[var(--surface-card)] border-[var(--border-soft)] text-[var(--text-ink)]'
            }`}
          >
            Mainkan Jarum Jam
          </button>
        </div>
      )}

      {tab === 'explore' ? (
        <div className="play-card rounded-[2rem] p-6 sm:p-8 text-center animate-pop-in space-y-5">
          <h2 className="font-display text-2xl font-bold text-[var(--text-ink)]">
            Putar Jarum Jam & Dengarkan Waktunya!
          </h2>
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() =>
                speakText(formatClockSpeak(expHour, expMin), true, 'id-ID', {rate: 0.78})
              }
              aria-label="Klik jam untuk mendengar waktunya"
              title="Klik jam untuk mendengar waktunya"
              className="rounded-full transition-transform hover:scale-105 active:scale-95 cursor-pointer"
            >
              <AnalogClockSvg hour={expHour} minute={expMin} size={230} />
            </button>
          </div>
          <div className="font-display text-4xl font-bold text-[#2563EB] tabular-nums">
            {formatClock(expHour, expMin)}
          </div>
          <p className="text-sm font-bold text-[var(--text-muted)]">
            {formatClockSpeak(expHour, expMin)}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-md mx-auto">
            <div className="rounded-2xl bg-[#FFE4E6] p-3">
              <div className="text-xs font-extrabold text-[#BE123C] mb-1.5">
                Jarum Pendek (Jam)
              </div>
              <div className="flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setExpHour((h) => (h === 1 ? 12 : h - 1))}
                  className="play-btn h-10 w-10 rounded-xl bg-white font-display text-xl font-bold cursor-pointer"
                >
                  −
                </button>
                <span className="font-display text-2xl font-bold text-[#9F1239] w-10 tabular-nums">
                  {expHour}
                </span>
                <button
                  type="button"
                  onClick={() => setExpHour((h) => (h === 12 ? 1 : h + 1))}
                  className="play-btn h-10 w-10 rounded-xl bg-white font-display text-xl font-bold cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>

            <div className="rounded-2xl bg-[#E0F2FE] p-3">
              <div className="text-xs font-extrabold text-[#0369A1] mb-1.5">
                Jarum Panjang (Menit)
              </div>
              <div className="flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setExpMin((m) => (m === 0 ? 45 : m - 15))}
                  className="play-btn h-10 w-10 rounded-xl bg-white font-display text-xl font-bold cursor-pointer"
                >
                  −
                </button>
                <span className="font-display text-2xl font-bold text-[#0369A1] w-10 tabular-nums">
                  {String(expMin).padStart(2, '0')}
                </span>
                <button
                  type="button"
                  onClick={() => setExpMin((m) => (m === 45 ? 0 : m + 15))}
                  className="play-btn h-10 w-10 rounded-xl bg-white font-display text-xl font-bold cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              speakText(formatClockSpeak(expHour, expMin), true, 'id-ID', {rate: 0.78})
            }
            className="play-btn inline-flex items-center gap-2 rounded-2xl bg-[#3B82F6] px-6 py-3 text-sm font-bold text-white play-btn-shadow-sky cursor-pointer"
          >
            <Volume2 className="h-5 w-5" />
            Ucapkan Waktunya
          </button>
        </div>
      ) : (
        q && (
          <div className="play-card rounded-[2rem] p-6 sm:p-8 text-center animate-pop-in">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-ink)]">
              {q.prompt}
            </h2>

            <div className="my-5 flex items-center justify-center">
              {q.kind === 'day_activity' && q.activityIcon ? (
                <button
                  type="button"
                  onClick={() => speakText(q.speakText, true, 'id-ID', {rate: 0.78})}
                  aria-label="Ulangi suara soal"
                  title="Klik untuk mengulangi suara"
                  className="play-btn relative flex h-36 w-36 items-center justify-center rounded-full bg-[#DBEAFE] text-8xl border-2 border-[#93C5FD] hover:border-[#2563EB] cursor-pointer"
                >
                  {q.activityIcon}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => speakText(q.speakText, true, 'id-ID', {rate: 0.78})}
                  aria-label="Klik jam untuk mengulangi soal"
                  title="Klik untuk mengulangi suara"
                  className="rounded-full transition-transform hover:scale-105 active:scale-95 cursor-pointer"
                >
                  <AnalogClockSvg hour={q.hour} minute={q.minute} size={216} />
                </button>
              )}
            </div>

            {q.kind === 'read_clock' && (
              <div className="mb-4 flex items-center justify-center gap-4 text-xs font-extrabold">
                <span className="text-[#E11D48]">Jarum Pendek = Jam</span>
                <span aria-hidden="true" className="text-[var(--text-muted)]">·</span>
                <span className="text-[#0284C7]">Jarum Panjang = Menit</span>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3.5 max-w-md mx-auto">
              {q.options.map((opt) => {
                const isChosen = selected === opt;
                const isCorrect = opt === q.correct;
                let cls =
                  'bg-[var(--surface-card)] border-2 border-[var(--border-soft)] text-[var(--text-ink)] hover:border-[#3B82F6]';
                if (locked) {
                  if (isCorrect)
                    cls = 'bg-[#DCFCE7] border-2 border-[#10B981] text-[#065F46] animate-celebrate';
                  else if (isChosen)
                    cls = 'bg-[#FEE2E2] border-2 border-[#F43F5E] text-[#991B1B] animate-gentle-shake';
                  else cls = 'bg-[var(--surface-soft)] border-2 border-transparent opacity-45';
                }
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={locked}
                    onClick={() => handleSelect(opt)}
                    className={`play-btn min-h-[70px] rounded-2xl font-display text-3xl font-bold tabular-nums cursor-pointer ${cls}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            {config.mode === 'practice' && !locked && (
              <div className="mt-5">
                {showHint ? (
                  <p className="text-sm font-bold text-[#2563EB]">Petunjuk: {q.hint}</p>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowHint(true)}
                    className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--text-muted)] hover:text-[#3B82F6] cursor-pointer"
                  >
                    <HelpCircle className="h-4 w-4" />
                    Lihat Petunjuk
                  </button>
                )}
              </div>
            )}
          </div>
        )
      )}
    </div>
  );
};
