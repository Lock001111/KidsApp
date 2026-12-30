import React, {useEffect, useMemo, useRef, useState} from 'react';
import {Delete, HelpCircle, Volume2} from 'lucide-react';
import {DICTIONARY_ENTRIES} from '../../data/dictionary';
import {speakText} from '../../engine/audio';
import {generateWordQuestions} from '../../engine/questionEngine';
import {GameModuleProps} from '../PlayArena';
import {WordIcon} from '../WordIcon';

export const WordGuessGame: React.FC<GameModuleProps> = ({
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
    () => generateWordQuestions(totalQ, config.difficulty),
    [totalQ, config.difficulty]
  );

  const [idx, setIdx] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [locked, setLocked] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const lastSpokenIdRef = useRef<string>('');

  // Scramble builder state
  const [pickedIndices, setPickedIndices] = useState<number[]>([]);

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

  const advance = (isCorrect: boolean) => {
    setLocked(true);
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
        setPickedIndices([]);
      }
    }, isCorrect ? 950 : 1350);
  };

  const handleOption = (opt: string) => {
    if (locked || paused || !q) return;
    setSelected(opt);
    advance(opt === q.correct);
  };

  const handlePickScramble = (tileIdx: number) => {
    if (locked || paused || !q || !q.scrambledLetters) return;
    if (pickedIndices.includes(tileIdx)) return;
    const nextPicked = [...pickedIndices, tileIdx];
    setPickedIndices(nextPicked);

    if (nextPicked.length === q.scrambledLetters.length) {
      const built = nextPicked.map((i) => q.scrambledLetters![i]).join('');
      setSelected(built);
      advance(built === q.correct);
    }
  };

  if (!q) return null;

  return (
    <div className="play-card rounded-[2rem] p-6 sm:p-8 text-center animate-pop-in">
      <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-ink)]">
        {q.prompt}
      </h2>

      {/* Display Prompt Card */}
      <button
        type="button"
        onClick={() => speakText(q.speakText, true, 'id-ID', {rate: 0.78})}
        aria-label="Klik untuk mengulangi suara"
        title="Klik untuk mengulangi suara"
        className="play-btn relative mx-auto my-5 flex w-full flex-col items-center justify-center rounded-3xl bg-[#FEF3C7] px-8 py-5 max-w-sm border-2 border-[#FDE68A] hover:border-[#D97706] cursor-pointer"
      >
        <span className="absolute right-3 top-3 text-[#B45309]/70">
          <Volume2 className="h-4 w-4" />
        </span>
        {q.kind === 'word_to_pic' ? (
          <div className="font-display text-4xl sm:text-5xl font-bold text-[#B45309]">
            {q.entry.word}
          </div>
        ) : (
          <WordIcon
            id={q.entry.id}
            word={q.entry.word}
            fallbackIcon={q.entry.icon}
            size={92}
            numColor="#B45309"
          />
        )}

        {q.kind === 'missing_letter' && q.maskedWord && (
          <div className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-widest text-[#1F2D3D]">
            {q.maskedWord}
          </div>
        )}

        {q.kind === 'scramble' && (
          <div className="mt-2 text-xs font-extrabold text-[#92400E]">
            {q.entry.word.length} huruf · Suku kata: {q.entry.syllables}
          </div>
        )}
      </button>

      {/* Interaction Zone */}
      {q.kind === 'scramble' && q.scrambledLetters ? (
        <div className="space-y-5 max-w-lg mx-auto">
          {/* Answer slots */}
          <div className="flex items-center justify-center gap-2 flex-wrap">
            {q.scrambledLetters.map((_, slotIdx) => {
              const tileIdx = pickedIndices[slotIdx];
              const letter = tileIdx !== undefined ? q.scrambledLetters![tileIdx] : '';
              return (
                <div
                  key={slotIdx}
                  className={`flex h-14 w-12 sm:h-16 sm:w-14 items-center justify-center rounded-2xl border-2 font-display text-3xl font-bold ${
                    locked
                      ? selected === q.correct
                        ? 'bg-[#DCFCE7] border-[#10B981] text-[#065F46]'
                        : 'bg-[#FEE2E2] border-[#F43F5E] text-[#991B1B]'
                      : letter
                        ? 'bg-white border-[#F59E0B] text-[#1F2D3D]'
                        : 'bg-[var(--surface-soft)] border-dashed border-[#CBD5E1] text-transparent'
                  }`}
                >
                  {letter || '_'}
                </div>
              );
            })}
          </div>

          {/* Letter tiles */}
          <div className="flex items-center justify-center gap-2.5 flex-wrap">
            {q.scrambledLetters.map((letter, tileIdx) => {
              const used = pickedIndices.includes(tileIdx);
              return (
                <button
                  key={`${letter}_${tileIdx}`}
                  type="button"
                  disabled={used || locked}
                  onClick={() => handlePickScramble(tileIdx)}
                  className={`play-btn h-14 w-14 rounded-2xl font-display text-2xl font-bold border-2 cursor-pointer ${
                    used
                      ? 'bg-[var(--surface-soft)] border-transparent opacity-30'
                      : 'bg-[#F59E0B] border-[#D97706] text-white play-btn-shadow-sun'
                  }`}
                >
                  {letter}
                </button>
              );
            })}
          </div>

          {!locked && pickedIndices.length > 0 && (
            <button
              type="button"
              onClick={() => setPickedIndices((prev) => prev.slice(0, -1))}
              className="play-btn inline-flex items-center gap-1.5 rounded-xl bg-[var(--surface-soft)] px-4 py-2 text-xs font-bold text-[var(--text-ink)] cursor-pointer"
            >
              <Delete className="h-4 w-4" />
              Hapus Huruf Terakhir
            </button>
          )}
        </div>
      ) : q.kind === 'word_to_pic' ? (
        <div className="grid grid-cols-2 gap-3.5 max-w-md mx-auto">
          {q.options.map((entryId) => {
            const ent = DICTIONARY_ENTRIES.find((e) => e.id === entryId);
            if (!ent) return null;
            const isChosen = selected === entryId;
            const isCorrect = entryId === q.correct;
            let cls =
              'bg-[var(--surface-card)] border-2 border-[var(--border-soft)] hover:border-[#F59E0B]';
            if (locked) {
              if (isCorrect) cls = 'bg-[#DCFCE7] border-2 border-[#10B981] animate-celebrate';
              else if (isChosen) cls = 'bg-[#FEE2E2] border-2 border-[#F43F5E] animate-gentle-shake';
              else cls = 'bg-[var(--surface-soft)] border-2 border-transparent opacity-45';
            }
            return (
              <button
                key={entryId}
                type="button"
                disabled={locked}
                onClick={() => handleOption(entryId)}
                className={`play-btn min-h-[116px] rounded-3xl p-4 flex items-center justify-center cursor-pointer ${cls}`}
              >
                <WordIcon
                  id={ent.id}
                  word={ent.word}
                  fallbackIcon={ent.icon}
                  size={74}
                  numColor="#B45309"
                />
              </button>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3.5 max-w-lg mx-auto">
          {q.options.map((opt) => {
            const isChosen = selected === opt;
            const isCorrect = opt === q.correct;
            let cls =
              'bg-[var(--surface-card)] border-2 border-[var(--border-soft)] text-[var(--text-ink)] hover:border-[#F59E0B]';
            if (locked) {
              if (isCorrect) cls = 'bg-[#DCFCE7] border-2 border-[#10B981] text-[#065F46] animate-celebrate';
              else if (isChosen) cls = 'bg-[#FEE2E2] border-2 border-[#F43F5E] text-[#991B1B] animate-gentle-shake';
              else cls = 'bg-[var(--surface-soft)] border-2 border-transparent opacity-45';
            }
            return (
              <button
                key={opt}
                type="button"
                disabled={locked}
                onClick={() => handleOption(opt)}
                className={`play-btn min-h-[72px] rounded-2xl px-4 font-display text-2xl sm:text-3xl font-bold cursor-pointer ${cls}`}
              >
                {opt}
              </button>
            );
          })}
        </div>
      )}

      {config.mode === 'practice' && !locked && (
        <div className="mt-5">
          {showHint ? (
            <p className="text-sm font-bold text-[#B45309]">Petunjuk: {q.hint}</p>
          ) : (
            <button
              type="button"
              onClick={() => setShowHint(true)}
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--text-muted)] hover:text-[#F59E0B] cursor-pointer"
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
