import React, {useEffect, useMemo, useRef, useState} from 'react';
import {HelpCircle, Volume2} from 'lucide-react';
import {speakText} from '../../engine/audio';
import {generateShapeColorQuestions} from '../../engine/questionEngine';
import {GameModuleProps} from '../PlayArena';
import {ShapeSvg} from '../ShapeSvg';

export const ShapesColorsGame: React.FC<GameModuleProps> = ({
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
    () => generateShapeColorQuestions(totalQ, config.difficulty),
    [totalQ, config.difficulty]
  );

  const [idx, setIdx] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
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

  const handleSelect = (optId: string) => {
    if (locked || paused || !q) return;
    setSelectedId(optId);
    setLocked(true);
    const isCorrect = optId === q.correctOptionId;
    const nextCorrect = isCorrect ? correctCount + 1 : correctCount;
    setCorrectCount(nextCorrect);
    onAnswer(isCorrect);

    window.setTimeout(() => {
      if (idx + 1 >= questions.length) {
        onFinish(nextCorrect, questions.length);
      } else {
        setIdx((i) => i + 1);
        setSelectedId(null);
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

      {/* Target Preview */}
      <button
        type="button"
        onClick={() => speakText(q.speakText, true, 'id-ID', {rate: 0.78})}
        title="Klik untuk mengulangi suara"
        className="play-btn mt-2 inline-flex items-center gap-2 rounded-2xl bg-[var(--surface-soft)] px-4 py-1.5 text-sm font-extrabold text-[var(--text-ink)] hover:bg-[#FFE4E6] cursor-pointer"
      >
        <Volume2 className="h-4 w-4 text-[#E11D48]" />
        {q.kind === 'match_shape' && <span>Bentuk: {q.targetShape.label}</span>}
        {q.kind === 'match_color' && <span>Warna: {q.targetColor.label}</span>}
        {q.kind === 'match_both' && (
          <span>
            {q.targetShape.label} · {q.targetColor.label}
          </span>
        )}
      </button>

      {/* Options Grid */}
      <div className="mt-7 grid grid-cols-2 gap-4 max-w-lg mx-auto">
        {q.options.map((opt) => {
          const isChosen = selectedId === opt.id;
          const isCorrect = opt.id === q.correctOptionId;
          let borderClass = 'border-[var(--border-soft)] bg-[var(--surface-card)] hover:border-[#F43F5E]';
          if (locked) {
            if (isCorrect) {
              borderClass = 'border-[#10B981] bg-[#DCFCE7] animate-celebrate';
            } else if (isChosen) {
              borderClass = 'border-[#F43F5E] bg-[#FEE2E2] animate-gentle-shake';
            } else {
              borderClass = 'border-transparent bg-[var(--surface-soft)] opacity-45';
            }
          }
          return (
            <button
              key={opt.id}
              type="button"
              disabled={locked}
              onClick={() => handleSelect(opt.id)}
              className={`play-btn rounded-3xl p-5 border-2 flex flex-col items-center justify-center gap-2.5 cursor-pointer min-h-[146px] ${borderClass}`}
            >
              <ShapeSvg shapeId={opt.shape.id} color={opt.color.hex} size={86} />
              <span className="font-display text-sm sm:text-base font-bold text-[var(--text-ink)]">
                {opt.label}
              </span>
            </button>
          );
        })}
      </div>

      {config.mode === 'practice' && !locked && (
        <div className="mt-5">
          {showHint ? (
            <p className="text-sm font-bold text-[#E11D48]">Petunjuk: {q.hint}</p>
          ) : (
            <button
              type="button"
              onClick={() => setShowHint(true)}
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--text-muted)] hover:text-[#F43F5E] cursor-pointer"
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
