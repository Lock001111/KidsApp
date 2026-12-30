import React, {useEffect, useMemo, useRef, useState} from 'react';
import {HelpCircle} from 'lucide-react';
import {speakText} from '../../engine/audio';
import {generatePatternQuestions} from '../../engine/questionEngine';
import {GameModuleProps} from '../PlayArena';
import {ShapeSvg} from '../ShapeSvg';

export const PatternSequenceGame: React.FC<GameModuleProps> = ({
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
    () => generatePatternQuestions(totalQ, config.difficulty),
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
      const msg = 'Amati polanya, bentuk dan warna apa yang berikutnya?';
      onSetSpeakFn?.(msg);
      if (lastSpokenIdRef.current !== q.id) {
        lastSpokenIdRef.current = q.id;
        if (autoSpeak) speakText(msg, ttsEnabled, 'id-ID', {rate: 0.8});
      }
    }
  }, [q, paused, autoSpeak, ttsEnabled, onSetSpeakFn]);

  const handleSelect = (tokenId: string) => {
    if (locked || paused || !q) return;
    setSelectedId(tokenId);
    setLocked(true);
    const isCorrect = tokenId === q.correct.id;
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
    }, isCorrect ? 900 : 1300);
  };

  if (!q) return null;

  return (
    <div className="play-card rounded-[2rem] p-6 sm:p-8 text-center animate-pop-in">
      <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-ink)]">
        Lanjutkan Pola di Bawah Ini!
      </h2>
      <button
        type="button"
        onClick={() => speakText(`Pola ${q.patternLabel}`, true, 'id-ID', {rate: 0.76})}
        title="Klik untuk mendengar urutan pola"
        className="play-btn mt-1.5 inline-flex items-center gap-1.5 rounded-xl bg-[#EDE9FE] px-3 py-1 text-xs font-extrabold text-[#7C3AED] hover:bg-[#DDD6FE] cursor-pointer"
      >
        Pola: {q.patternLabel}
      </button>

      {/* Sequence Row */}
      <div className="my-7 flex items-center justify-center gap-2 sm:gap-3 flex-wrap rounded-3xl bg-[#EDE9FE] p-4 sm:p-5">
        {q.sequence.map((tok, i) => (
          <button
            key={`${tok.id}_${i}`}
            type="button"
            onClick={() =>
              speakText(`${tok.shape.label} ${tok.color.label}`, true, 'id-ID', {rate: 0.76})
            }
            aria-label={`${tok.shape.label} ${tok.color.label}`}
            title="Klik untuk mendengar bentuk dan warna"
            className="play-btn flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-2xl bg-white border-2 border-[#DDD6FE] hover:border-[#7C3AED] cursor-pointer"
          >
            <ShapeSvg shapeId={tok.shape.id} color={tok.color.hex} size={52} />
          </button>
        ))}
        <button
          type="button"
          onClick={() =>
            speakText(
              locked
                ? `${q.correct.shape.label} ${q.correct.color.label}`
                : 'Amati polanya, bentuk dan warna apa yang berikutnya?',
              true,
              'id-ID',
              {rate: 0.78}
            )
          }
          title={locked ? 'Klik untuk mendengar jawaban' : 'Klik untuk mengulangi soal'}
          className={`play-btn flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-2xl border-2 border-dashed cursor-pointer ${
            locked && selectedId === q.correct.id
              ? 'bg-[#DCFCE7] border-[#10B981]'
              : 'bg-[#FEF3C7] border-[#F59E0B]'
          }`}
        >
          {locked ? (
            <ShapeSvg shapeId={q.correct.shape.id} color={q.correct.color.hex} size={52} />
          ) : (
            <span className="font-display text-3xl font-bold text-[#B45309]">?</span>
          )}
        </button>
      </div>

      {/* Answer choices */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-2xl mx-auto">
        {q.options.map((opt) => {
          const isChosen = selectedId === opt.id;
          const isCorrect = opt.id === q.correct.id;
          let cls =
            'bg-[var(--surface-card)] border-2 border-[var(--border-soft)] hover:border-[#8B5CF6]';
          if (locked) {
            if (isCorrect) cls = 'bg-[#DCFCE7] border-2 border-[#10B981] animate-celebrate';
            else if (isChosen) cls = 'bg-[#FEE2E2] border-2 border-[#F43F5E] animate-gentle-shake';
            else cls = 'bg-[var(--surface-soft)] border-2 border-transparent opacity-45';
          }
          return (
            <button
              key={opt.id}
              type="button"
              disabled={locked}
              onClick={() => handleSelect(opt.id)}
              className={`play-btn rounded-2xl p-4 flex flex-col items-center gap-1.5 cursor-pointer ${cls}`}
            >
              <ShapeSvg shapeId={opt.shape.id} color={opt.color.hex} size={62} />
              <span className="text-xs font-bold text-[var(--text-ink)]">
                {opt.shape.label} {opt.color.label}
              </span>
            </button>
          );
        })}
      </div>

      {config.mode === 'practice' && !locked && (
        <div className="mt-5">
          {showHint ? (
            <p className="text-sm font-bold text-[#7C3AED]">Petunjuk: {q.hint}</p>
          ) : (
            <button
              type="button"
              onClick={() => setShowHint(true)}
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--text-muted)] hover:text-[#8B5CF6] cursor-pointer"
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
