import React, {useEffect, useMemo, useRef, useState} from 'react';
import {HelpCircle} from 'lucide-react';
import {speakText} from '../../engine/audio';
import {generateCompareQuestions, numberToWordsId} from '../../engine/questionEngine';
import {GameModuleProps} from '../PlayArena';

export const CompareGame: React.FC<GameModuleProps> = ({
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
    () => generateCompareQuestions(totalQ, config.difficulty),
    [totalQ, config.difficulty]
  );

  const [idx, setIdx] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [locked, setLocked] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const lastSpokenIdRef = useRef<string>('');

  const q = questions[idx];

  useEffect(() => {
    onProgress(idx, questions.length);
  }, [idx, questions.length, onProgress]);

  useEffect(() => {
    if (q && !paused) {
      onSetSpeakFn?.(q.speakText);
      if (lastSpokenIdRef.current !== q.id) {
        lastSpokenIdRef.current = q.id;
        if (autoSpeak) speakText(q.speakText, ttsEnabled, 'id-ID', {rate: 0.8});
      }
    }
  }, [q, paused, autoSpeak, ttsEnabled, onSetSpeakFn]);

  const handleSelect = (val: string) => {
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

  if (!q) return null;

  return (
    <div className="play-card rounded-[2rem] p-6 sm:p-8 text-center animate-pop-in">
      <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-ink)]">
        {q.prompt}
      </h2>

      {q.kind === 'symbol_compare' ? (
        <div className="my-7 space-y-6">
          <div className="flex items-center justify-center gap-4 sm:gap-8">
            <button
              type="button"
              onClick={() => speakText(numberToWordsId(q.leftValue), true, 'id-ID', {rate: 0.76})}
              title="Klik untuk mendengar angka"
              className="play-btn flex h-24 w-24 sm:h-28 sm:w-28 items-center justify-center rounded-3xl bg-[#CCFBF1] font-display text-5xl font-bold text-[#0F766E] tabular-nums border-2 border-[#99F6E4] hover:border-[#0D9488] cursor-pointer"
            >
              {q.leftValue}
            </button>
            <button
              type="button"
              onClick={() => speakText(q.speakText, true, 'id-ID', {rate: 0.78})}
              title="Klik untuk mengulangi soal"
              className={`play-btn flex h-20 w-20 items-center justify-center rounded-2xl border-2 border-dashed font-display text-5xl font-bold cursor-pointer ${
                locked
                  ? 'bg-[#DCFCE7] border-[#10B981] text-[#065F46]'
                  : 'bg-[#FEF3C7] border-[#F59E0B] text-[#B45309]'
              }`}
            >
              {locked ? q.correct : '?'}
            </button>
            <button
              type="button"
              onClick={() => speakText(numberToWordsId(q.rightValue), true, 'id-ID', {rate: 0.76})}
              title="Klik untuk mendengar angka"
              className="play-btn flex h-24 w-24 sm:h-28 sm:w-28 items-center justify-center rounded-3xl bg-[#CCFBF1] font-display text-5xl font-bold text-[#0F766E] tabular-nums border-2 border-[#99F6E4] hover:border-[#0D9488] cursor-pointer"
            >
              {q.rightValue}
            </button>
          </div>

          <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
            {[
              {sym: '<', label: 'Lebih kecil'},
              {sym: '=', label: 'Sama besar'},
              {sym: '>', label: 'Lebih besar'},
            ].map((item) => {
              const isChosen = selected === item.sym;
              const isCorrect = item.sym === q.correct;
              let cls =
                'bg-[var(--surface-card)] border-2 border-[var(--border-soft)] hover:border-[#14B8A6]';
              if (locked) {
                if (isCorrect) cls = 'bg-[#DCFCE7] border-2 border-[#10B981] animate-celebrate';
                else if (isChosen) cls = 'bg-[#FEE2E2] border-2 border-[#F43F5E] animate-gentle-shake';
                else cls = 'bg-[var(--surface-soft)] border-2 border-transparent opacity-45';
              }
              return (
                <button
                  key={item.sym}
                  type="button"
                  disabled={locked}
                  onClick={() => handleSelect(item.sym)}
                  className={`play-btn rounded-2xl p-4 cursor-pointer flex flex-col items-center ${cls}`}
                >
                  <span className="font-display text-5xl font-bold text-[var(--text-ink)] leading-none">
                    {item.sym}
                  </span>
                  <span className="mt-1 text-xs font-bold text-[var(--text-muted)]">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="mt-7 grid grid-cols-2 gap-4 max-w-xl mx-auto">
          {(['left', 'right'] as const).map((side) => {
            const val = side === 'left' ? q.leftValue : q.rightValue;
            const emoji = side === 'left' ? q.leftEmoji : q.rightEmoji;
            const scale = side === 'left' ? q.leftScale : q.rightScale;
            const isChosen = selected === side;
            const isCorrect = side === q.correct;
            let cls =
              'bg-[var(--surface-card)] border-2 border-[var(--border-soft)] hover:border-[#14B8A6]';
            if (locked) {
              if (isCorrect) cls = 'bg-[#DCFCE7] border-2 border-[#10B981] animate-celebrate';
              else if (isChosen) cls = 'bg-[#FEE2E2] border-2 border-[#F43F5E] animate-gentle-shake';
              else cls = 'bg-[var(--surface-soft)] border-2 border-transparent opacity-45';
            }
            return (
              <button
                key={side}
                type="button"
                disabled={locked}
                onClick={() => handleSelect(side)}
                className={`play-btn min-h-[190px] rounded-3xl p-5 flex flex-col items-center justify-center gap-3 cursor-pointer ${cls}`}
              >
                {q.kind === 'big_small_visual' ? (
                  <span
                    className="inline-block leading-none select-none"
                    style={{fontSize: `${Math.round(64 * (scale || 1))}px`}}
                  >
                    {emoji}
                  </span>
                ) : (
                  <div className="flex flex-wrap items-center justify-center gap-1.5 text-3xl sm:text-4xl">
                    {Array.from({length: val}, (_, i) => (
                      <span key={i}>{emoji}</span>
                    ))}
                  </div>
                )}
                {q.kind === 'more_less_visual' && locked && (
                  <span className="font-display text-lg font-bold text-[#0F766E] tabular-nums">
                    {val} buah
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {config.mode === 'practice' && !locked && (
        <div className="mt-5">
          {showHint ? (
            <p className="text-sm font-bold text-[#0D9488]">Petunjuk: {q.hint}</p>
          ) : (
            <button
              type="button"
              onClick={() => setShowHint(true)}
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--text-muted)] hover:text-[#14B8A6] cursor-pointer"
            >
              <HelpCircle className="h-4 w-4" />
              Lihat Petunjuk
            </button>
          )}
        </div>
      )}
    </div>
  );
};
