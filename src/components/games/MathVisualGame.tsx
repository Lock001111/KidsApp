import React, {useEffect, useMemo, useRef, useState} from 'react';
import {HelpCircle, Volume2} from 'lucide-react';
import {speakText} from '../../engine/audio';
import {generateMathQuestions, numberToWordsId} from '../../engine/questionEngine';
import {GameModuleProps} from '../PlayArena';

export const MathVisualGame: React.FC<GameModuleProps> = ({
  config,
  ttsEnabled,
  autoSpeak,
  paused,
  onAnswer,
  onProgress,
  onFinish,
  onExploreNumber,
  onSetSpeakFn,
}) => {
  const totalQ = config.questionsCount;
  const questions = useMemo(
    () => generateMathQuestions(totalQ, config.difficulty),
    [totalQ, config.difficulty]
  );

  const [tab, setTab] = useState<'quiz' | 'board'>('quiz');
  const [idx, setIdx] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [locked, setLocked] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [activeNum, setActiveNum] = useState(1);
  const lastSpokenIdRef = useRef<string>('');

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

  const handleSelect = (val: number) => {
    if (locked || paused || !q) return;
    setSelected(val);
    setLocked(true);
    const isCorrect = val === q.correct;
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
                ? 'bg-[#10B981] border-[#059669] text-white'
                : 'bg-[var(--surface-card)] border-[var(--border-soft)] text-[var(--text-ink)]'
            }`}
          >
            Kuis Berhitung
          </button>
          <button
            type="button"
            onClick={() => setTab('board')}
            className={`play-btn rounded-2xl px-5 py-2 text-sm font-bold cursor-pointer border-2 ${
              tab === 'board'
                ? 'bg-[#10B981] border-[#059669] text-white'
                : 'bg-[var(--surface-card)] border-[var(--border-soft)] text-[var(--text-ink)]'
            }`}
          >
            Papan Angka 1–100
          </button>
        </div>
      )}

      {tab === 'board' ? (
        <div className="play-card rounded-[2rem] p-4 sm:p-6 space-y-4 animate-pop-in">
          <div className="flex items-center justify-between gap-4 rounded-2xl bg-[#D1FAE5] px-5 py-3.5">
            <button
              type="button"
              onClick={() => speakText(numberToWordsId(activeNum), true, 'id-ID', {rate: 0.76})}
              title="Klik untuk mendengar angka"
              className="play-btn flex items-baseline gap-4 rounded-xl px-2 py-1 hover:bg-white/60 cursor-pointer text-left"
            >
              <span className="font-display text-5xl font-bold text-[#059669] tabular-nums">
                {activeNum}
              </span>
              <span className="font-display text-xl sm:text-2xl font-bold text-[#065F46]">
                {numberToWordsId(activeNum)}
              </span>
            </button>
            <button
              type="button"
              onClick={() => speakText(numberToWordsId(activeNum), true, 'id-ID', {rate: 0.76})}
              className="play-btn inline-flex items-center gap-1.5 rounded-xl bg-[#10B981] px-4 py-2.5 text-sm font-bold text-white cursor-pointer"
            >
              <Volume2 className="h-4 w-4" />
              Dengar
            </button>
          </div>

          <div className="grid grid-cols-10 gap-1 sm:gap-1.5">
            {Array.from({length: 100}, (_, i) => i + 1).map((n) => {
              const active = n === activeNum;
              const isTen = n % 10 === 0;
              return (
                <button
                  key={n}
                  type="button"
                  onClick={() => {
                    setActiveNum(n);
                    onExploreNumber?.(n);
                    speakText(numberToWordsId(n), ttsEnabled, 'id-ID', {rate: 0.76});
                  }}
                  className={`aspect-square rounded-lg sm:rounded-xl font-display text-xs sm:text-base font-bold tabular-nums cursor-pointer transition-transform active:scale-95 ${
                    active
                      ? 'bg-[#10B981] text-white scale-105'
                      : isTen
                        ? 'bg-[#FEF3C7] text-[#92400E]'
                        : 'bg-[var(--surface-soft)] text-[var(--text-ink)] hover:bg-[#D1FAE5]'
                  }`}
                >
                  {n}
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        q && (
          <div className="play-card rounded-[2rem] p-6 sm:p-8 text-center animate-pop-in">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-ink)]">
              {q.prompt}
            </h2>

            {/* Visual Counting */}
            {q.kind === 'count_visual' && q.visualEmoji && q.visualCount && (
              <div className="mx-auto my-5 max-w-md rounded-3xl bg-[#D1FAE5] p-5 flex flex-wrap items-center justify-center gap-2 text-3xl sm:text-4xl">
                {Array.from({length: q.visualCount}, (_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => speakText(numberToWordsId(i + 1), true, 'id-ID', {rate: 0.78})}
                    aria-label={`Hitung ${i + 1}`}
                    title={`Klik untuk berhitung (${i + 1})`}
                    className="rounded-xl p-1 transition-transform hover:scale-110 active:scale-95 cursor-pointer"
                  >
                    {q.visualEmoji}
                  </button>
                ))}
              </div>
            )}

            {/* Equation */}
            {(q.kind === 'addition' || q.kind === 'subtraction') && q.equationDisplay && (
              <button
                type="button"
                onClick={() => speakText(q.speakText, true, 'id-ID', {rate: 0.78})}
                title="Klik untuk mengulangi soal"
                className="play-btn relative mx-auto my-5 block w-full rounded-3xl bg-[#D1FAE5] px-6 py-5 max-w-md border-2 border-[#A7F3D0] hover:border-[#059669] cursor-pointer"
              >
                <span className="absolute right-3 top-3 text-[#059669]/70">
                  <Volume2 className="h-4 w-4" />
                </span>
                <div className="font-display text-4xl sm:text-5xl font-bold text-[#065F46] tabular-nums">
                  {q.equationDisplay}
                </div>
                {q.addVisual && (
                  <div className="mt-3 flex items-center justify-center gap-3 flex-wrap text-2xl">
                    <span className="inline-flex flex-wrap justify-center gap-1 max-w-[140px]">
                      {Array.from({length: q.addVisual.a}, (_, i) => (
                        <span
                          key={`a_${i}`}
                          className={
                            q.addVisual!.op === '-' && i >= q.addVisual!.a - q.addVisual!.b
                              ? 'opacity-30 line-through'
                              : ''
                          }
                        >
                          {q.addVisual!.emoji}
                        </span>
                      ))}
                    </span>
                    {q.addVisual.op === '+' && (
                      <>
                        <span className="font-display font-bold text-[#059669]">+</span>
                        <span className="inline-flex flex-wrap justify-center gap-1 max-w-[140px]">
                          {Array.from({length: q.addVisual.b}, (_, i) => (
                            <span key={`b_${i}`}>{q.addVisual!.emoji}</span>
                          ))}
                        </span>
                      </>
                    )}
                  </div>
                )}
              </button>
            )}

            {/* Sequence / Before-After */}
            {q.sequenceDisplay && (
              <div className="my-6 flex items-center justify-center gap-2.5 sm:gap-4 flex-wrap">
                {q.sequenceDisplay.map((val, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() =>
                      speakText(
                        val === null ? q.speakText : numberToWordsId(val),
                        true,
                        'id-ID',
                        {rate: 0.78}
                      )
                    }
                    title={val === null ? 'Klik untuk mengulangi soal' : 'Klik untuk mendengar angka'}
                    className={`play-btn flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-2xl font-display text-3xl sm:text-4xl font-bold tabular-nums border-2 cursor-pointer ${
                      val === null
                        ? 'bg-[#FEF3C7] border-dashed border-[#F59E0B] text-[#B45309]'
                        : 'bg-[#D1FAE5] border-[#34D399] text-[#065F46]'
                    }`}
                  >
                    {val === null ? '?' : val}
                  </button>
                ))}
              </div>
            )}

            {/* Options */}
            <div className="grid grid-cols-2 gap-3.5 max-w-md mx-auto mt-4">
              {q.options.map((val) => {
                const isChosen = selected === val;
                const isCorrect = val === q.correct;
                let cls =
                  'bg-[var(--surface-card)] border-2 border-[var(--border-soft)] text-[var(--text-ink)] hover:border-[#10B981]';
                if (locked) {
                  if (isCorrect)
                    cls = 'bg-[#DCFCE7] border-2 border-[#10B981] text-[#065F46] animate-celebrate';
                  else if (isChosen)
                    cls = 'bg-[#FEE2E2] border-2 border-[#F43F5E] text-[#991B1B] animate-gentle-shake';
                  else cls = 'bg-[var(--surface-soft)] border-2 border-transparent opacity-45';
                }
                return (
                  <button
                    key={val}
                    type="button"
                    disabled={locked}
                    onClick={() => handleSelect(val)}
                    className={`play-btn min-h-[72px] rounded-2xl font-display text-4xl font-bold tabular-nums cursor-pointer ${cls}`}
                  >
                    {val}
                  </button>
                );
              })}
            </div>

            {config.mode === 'practice' && !locked && (
              <div className="mt-5">
                {showHint ? (
                  <p className="text-sm font-bold text-[#059669]">Petunjuk: {q.hint}</p>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowHint(true)}
                    className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--text-muted)] hover:text-[#10B981] cursor-pointer"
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
