import React, {useEffect, useMemo, useRef, useState} from 'react';
import {HelpCircle, Volume2} from 'lucide-react';
import {DICTIONARY_ENTRIES} from '../../data/dictionary';
import {getLetterSoundId, speakSequence, speakText} from '../../engine/audio';
import {ALPHABET, generateLetterQuestions} from '../../engine/questionEngine';
import {GameModuleProps} from '../PlayArena';
import {WordIcon} from '../WordIcon';

export const LettersNumbersGame: React.FC<GameModuleProps> = ({
  config,
  ttsEnabled,
  autoSpeak,
  paused,
  onAnswer,
  onProgress,
  onFinish,
  onExploreLetter,
  onSetSpeakFn,
}) => {
  const totalQ = config.questionsCount;
  const questions = useMemo(
    () => generateLetterQuestions(totalQ, config.difficulty),
    [totalQ, config.difficulty]
  );

  const [tab, setTab] = useState<'quiz' | 'board'>('quiz');
  const [idx, setIdx] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [locked, setLocked] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [activeLetter, setActiveLetter] = useState<string>('A');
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

  const sampleWord = useMemo(
    () => DICTIONARY_ENTRIES.find((e) => e.word[0].toUpperCase() === activeLetter),
    [activeLetter]
  );

  const playLetterShowcase = (ch: string, word?: string, force = true) => {
    const sound = getLetterSoundId(ch);
    const items = [
      {text: `Huruf besar ${sound}`, pauseAfterMs: 1150, rate: 0.74},
      {text: `Huruf kecil ${sound}`, pauseAfterMs: 1150, rate: 0.74},
    ];
    if (word) {
      items.push({text: `seperti ${word}`, pauseAfterMs: 0, rate: 0.76});
    }
    speakSequence(items, force ? true : ttsEnabled, 'id-ID', 1150, 0.74);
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
                ? 'bg-[#0EA5E9] border-[#0284C7] text-white'
                : 'bg-[var(--surface-card)] border-[var(--border-soft)] text-[var(--text-ink)]'
            }`}
          >
            Kuis Huruf & Angka
          </button>
          <button
            type="button"
            onClick={() => setTab('board')}
            className={`play-btn rounded-2xl px-5 py-2 text-sm font-bold cursor-pointer border-2 ${
              tab === 'board'
                ? 'bg-[#0EA5E9] border-[#0284C7] text-white'
                : 'bg-[var(--surface-card)] border-[var(--border-soft)] text-[var(--text-ink)]'
            }`}
          >
            Papan Alfabet A–Z / a–z
          </button>
        </div>
      )}

      {tab === 'board' ? (
        <div className="play-card rounded-[2rem] p-5 sm:p-7 space-y-5 animate-pop-in">
          {/* Selected letter showcase */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl bg-[#E0F2FE] p-5">
            <div className="flex items-center gap-3 sm:gap-4 flex-wrap justify-center">
              <button
                type="button"
                onClick={() =>
                  speakText(`Huruf besar ${getLetterSoundId(activeLetter)}`, true, 'id-ID', {
                    rate: 0.74,
                  })
                }
                aria-label={`Dengarkan huruf besar ${activeLetter}`}
                title="Klik untuk mendengar huruf besar"
                className="play-btn relative flex flex-col items-center justify-center rounded-2xl bg-white/90 px-4 py-2.5 border-2 border-[#7DD3FC] hover:border-[#0284C7] cursor-pointer"
              >
                <span className="font-display text-5xl sm:text-6xl font-bold text-[#0284C7] leading-none">
                  {activeLetter}
                </span>
                <span className="mt-1 text-[10px] font-extrabold text-[#0369A1]">Besar</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  speakText(`Huruf kecil ${getLetterSoundId(activeLetter)}`, true, 'id-ID', {
                    rate: 0.74,
                  })
                }
                aria-label={`Dengarkan huruf kecil ${activeLetter.toLowerCase()}`}
                title="Klik untuk mendengar huruf kecil"
                className="play-btn relative flex flex-col items-center justify-center rounded-2xl bg-white/90 px-4 py-2.5 border-2 border-[#7DD3FC] hover:border-[#0EA5E9] cursor-pointer"
              >
                <span className="font-display text-5xl sm:text-6xl font-bold text-[#0EA5E9] leading-none">
                  {activeLetter.toLowerCase()}
                </span>
                <span className="mt-1 text-[10px] font-extrabold text-[#0369A1]">Kecil</span>
              </button>
              {sampleWord && (
                <button
                  type="button"
                  onClick={() =>
                    speakText(sampleWord.word, true, 'id-ID', {rate: 0.76})
                  }
                  aria-label={`Dengarkan kata ${sampleWord.word}`}
                  title="Klik untuk mendengar contoh kata"
                  className="play-btn flex items-center gap-3 rounded-2xl bg-white/90 px-4 py-2.5 border-2 border-[#7DD3FC] hover:border-[#0284C7] cursor-pointer text-left"
                >
                  <WordIcon
                    id={sampleWord.id}
                    word={sampleWord.word}
                    fallbackIcon={sampleWord.icon}
                    size={44}
                    numColor="#0284C7"
                  />
                  <div>
                    <div className="font-display text-xl font-bold text-[#1F2D3D]">
                      {sampleWord.word}
                    </div>
                    <div className="text-xs font-bold text-[#52657A]">{sampleWord.syllables}</div>
                  </div>
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={() => playLetterShowcase(activeLetter, sampleWord?.word, true)}
              className="play-btn inline-flex items-center gap-2 rounded-2xl bg-[#0EA5E9] px-5 py-3 text-sm font-bold text-white play-btn-shadow-sky cursor-pointer shrink-0"
            >
              <Volume2 className="h-5 w-5" />
              Dengarkan Semua
            </button>
          </div>
          <p className="text-center text-xs font-bold text-[var(--text-muted)]">
            Ketuk huruf besar, huruf kecil, atau gambar kata untuk mengulangi suaranya
          </p>

          <div className="grid grid-cols-5 sm:grid-cols-7 md:grid-cols-9 gap-2.5">
            {ALPHABET.map((ch) => {
              const active = ch === activeLetter;
              return (
                <button
                  key={ch}
                  type="button"
                  onClick={() => {
                    setActiveLetter(ch);
                    onExploreLetter?.(ch);
                    const w = DICTIONARY_ENTRIES.find((e) => e.word[0].toUpperCase() === ch);
                    playLetterShowcase(ch, w?.word, false);
                  }}
                  className={`play-btn aspect-square rounded-2xl font-display text-lg sm:text-xl font-bold flex flex-col items-center justify-center leading-tight cursor-pointer border-2 ${
                    active
                      ? 'bg-[#0EA5E9] border-[#0284C7] text-white'
                      : 'bg-[var(--surface-soft)] border-transparent text-[var(--text-ink)] hover:border-[#7DD3FC]'
                  }`}
                >
                  <span>{ch}</span>
                  <span className="text-xs opacity-80">{ch.toLowerCase()}</span>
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

            <button
              type="button"
              onClick={() => speakText(q.speakText, true, 'id-ID', {rate: 0.78})}
              aria-label="Ulangi suara soal"
              title="Klik untuk mengulangi suara"
              className="play-btn relative mx-auto my-6 flex flex-col items-center justify-center rounded-3xl bg-[#E0F2FE] px-8 py-6 min-w-[180px] max-w-xs border-2 border-[#BAE6FD] hover:border-[#0284C7] cursor-pointer"
            >
              <span className="absolute right-3 top-3 text-[#0284C7]/70">
                <Volume2 className="h-4 w-4" />
              </span>
              <div
                className={`font-display font-bold text-[#0284C7] leading-none ${
                  q.displayMain.length > 4 ? 'text-4xl' : 'text-7xl sm:text-8xl'
                }`}
              >
                {q.displayMain}
              </div>
              {q.displaySub && (
                <div className="mt-2 text-sm font-extrabold text-[#0369A1]">{q.displaySub}</div>
              )}
            </button>

            <div className="grid grid-cols-2 gap-3.5 sm:gap-4 max-w-md mx-auto">
              {q.options.map((opt) => {
                const isChosen = selected === opt;
                const isCorrect = opt === q.correct;
                let styleClass =
                  'bg-[var(--surface-card)] border-2 border-[var(--border-soft)] text-[var(--text-ink)] hover:border-[#0EA5E9]';
                if (locked) {
                  if (isCorrect) {
                    styleClass = 'bg-[#DCFCE7] border-2 border-[#10B981] text-[#065F46] animate-celebrate';
                  } else if (isChosen) {
                    styleClass = 'bg-[#FEE2E2] border-2 border-[#F43F5E] text-[#991B1B] animate-gentle-shake';
                  } else {
                    styleClass = 'bg-[var(--surface-soft)] border-2 border-transparent opacity-50';
                  }
                }
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={locked}
                    onClick={() => handleSelect(opt)}
                    className={`play-btn min-h-[76px] rounded-2xl font-display text-4xl font-bold cursor-pointer ${styleClass}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            {config.mode === 'practice' && !locked && (
              <div className="mt-5">
                {showHint ? (
                  <p className="text-sm font-bold text-[#0284C7]">Petunjuk: {q.hint}</p>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowHint(true)}
                    className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--text-muted)] hover:text-[#0EA5E9] cursor-pointer"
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
