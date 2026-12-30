import React, {useEffect, useMemo, useRef, useState} from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  RotateCcw,
  Volume2,
} from 'lucide-react';
import {
  CLOCK_LESSONS,
  COMPARE_LESSONS,
  LETTER_LESSONS,
  MATH_LESSONS,
  MEMORY_LESSONS,
  PATTERN_LESSONS,
  SHAPE_COLOR_LESSONS,
  WORD_READING_LESSONS,
} from '../data/learnLessons';
import {
  getLetterSoundId,
  playSfxCorrect,
  playSfxTap,
  playSfxWrong,
  speakSequence,
  SpeakSequenceItem,
  speakText,
} from '../engine/audio';
import {formatClock} from '../engine/questionEngine';
import {GameModuleProps} from './PlayArena';
import {AnalogClockSvg, ShapeSvg} from './ShapeSvg';
import {WordIcon} from './WordIcon';

const LEARN_RATE = 0.74;

// Deterministic gentle swap order for Memory Pair learning so right row isn't identical column-for-column
const MEMORY_RIGHT_ORDER = [2, 0, 1];

export const LearnModeView: React.FC<GameModuleProps> = ({
  config,
  ttsEnabled,
  sfxEnabled,
  autoSpeak,
  paused,
  onProgress,
  onFinish,
  onExploreLetter,
  onExploreNumber,
  onSetSpeakFn,
}) => {
  const [stepIdx, setStepIdx] = useState(0);
  const lastSpokenStepRef = useRef<string>('');

  // Interactive Memory Pair Trainer state
  const [memSelectedLeft, setMemSelectedLeft] = useState<string | null>(null);
  const [memSelectedRight, setMemSelectedRight] = useState<string | null>(null);
  const [memMatchedIds, setMemMatchedIds] = useState<string[]>([]);
  const [memWrongPair, setMemWrongPair] = useState<{l: string; r: string} | null>(null);
  const [memHideCards, setMemHideCards] = useState(false);

  // Interactive Syllable Reading tracker
  const [readSylIndices, setReadSylIndices] = useState<number[]>([]);

  const gameId = config.gameId;

  const totalSteps = (() => {
    switch (gameId) {
      case 'letters':
        return LETTER_LESSONS.length;
      case 'memory_pairs':
        return MEMORY_LESSONS.length;
      case 'word_guess':
        return WORD_READING_LESSONS.length;
      case 'shapes_colors':
        return SHAPE_COLOR_LESSONS.length;
      case 'math_visual':
        return MATH_LESSONS.length;
      case 'pattern_sequence':
        return PATTERN_LESSONS.length;
      case 'compare':
        return COMPARE_LESSONS.length;
      case 'analog_clock':
        return CLOCK_LESSONS.length;
    }
  })();

  const safeIdx = Math.min(Math.max(0, stepIdx), Math.max(0, totalSteps - 1));

  // Reset per-step interactive states when moving to another lesson
  useEffect(() => {
    setMemSelectedLeft(null);
    setMemSelectedRight(null);
    setMemMatchedIds([]);
    setMemWrongPair(null);
    setReadSylIndices([]);
  }, [safeIdx, gameId]);

  // Build calm, Indonesian-phonetic sequential speech segments with clear pauses
  const currentLessonAudio = useMemo((): {
    id: string;
    repeatSummary: string;
    sequence: SpeakSequenceItem[];
  } => {
    switch (gameId) {
      case 'letters': {
        const item = LETTER_LESSONS[safeIdx];
        const sound = getLetterSoundId(item.letter);
        return {
          id: `letters_${item.letter}`,
          repeatSummary: `Huruf besar ${sound}. Huruf kecil ${sound}. Contoh kata ${item.word}.`,
          sequence: [
            {text: `Huruf besar, ${sound}`, pauseAfterMs: 1400, rate: LEARN_RATE},
            {text: `Huruf kecil, ${sound}`, pauseAfterMs: 1400, rate: LEARN_RATE},
            {text: `Contoh kata, ${item.word}`, pauseAfterMs: 0, rate: 0.78},
          ],
        };
      }
      case 'memory_pairs': {
        const item = MEMORY_LESSONS[safeIdx];
        return {
          id: `mem_${item.id}`,
          repeatSummary: item.speakText,
          sequence: [
            {text: item.title, pauseAfterMs: 1000, rate: 0.78},
            {text: item.description, pauseAfterMs: 0, rate: 0.78},
          ],
        };
      }
      case 'word_guess': {
        const item = WORD_READING_LESSONS[safeIdx];
        if (item.blendWord) {
          return {
            id: item.id,
            repeatSummary: `${item.units.map((u) => u.text).join(', ')}. Dibaca ${item.blendWord.toLowerCase()}.`,
            sequence: [
              ...item.units.map((u) => ({text: u.text, pauseAfterMs: 950, rate: LEARN_RATE})),
              {text: `Dibaca, ${item.blendWord.toLowerCase()}`, pauseAfterMs: 0, rate: 0.76},
            ],
          };
        }
        return {
          id: item.id,
          repeatSummary: item.units.map((u) => u.text).join(', '),
          sequence: item.units.map((u, i) => ({
            text: u.text,
            pauseAfterMs: i < item.units.length - 1 ? 1050 : 0,
            rate: LEARN_RATE,
          })),
        };
      }
      case 'shapes_colors': {
        const item = SHAPE_COLOR_LESSONS[safeIdx];
        return {
          id: item.id,
          repeatSummary: `${item.title}. ${item.desc}. ${item.example}`,
          sequence: [
            {text: item.title, pauseAfterMs: 1100, rate: LEARN_RATE},
            {text: item.kind === 'shape' ? item.desc : '', pauseAfterMs: 1000, rate: 0.78},
            {text: item.example, pauseAfterMs: 0, rate: 0.78},
          ],
        };
      }
      case 'math_visual': {
        const item = MATH_LESSONS[safeIdx];
        if (item.equation && item.a !== undefined && item.b !== undefined && item.result !== undefined) {
          const opWord = item.op === '+' ? 'ditambah' : 'dikurang';
          return {
            id: item.id,
            repeatSummary: `${item.a} ${opWord} ${item.b} sama dengan ${item.result}`,
            sequence: [
              {text: `${item.a}`, pauseAfterMs: 700, rate: LEARN_RATE},
              {text: `${opWord} ${item.b}`, pauseAfterMs: 950, rate: LEARN_RATE},
              {text: `sama dengan ${item.result}`, pauseAfterMs: 0, rate: LEARN_RATE},
            ],
          };
        }
        return {
          id: item.id,
          repeatSummary: `Angka ${item.num}. Dibaca ${item.wordLabel}.`,
          sequence: [
            {text: `Angka ${item.num}`, pauseAfterMs: 1100, rate: LEARN_RATE},
            {text: `Dibaca ${item.wordLabel}`, pauseAfterMs: 0, rate: 0.78},
          ],
        };
      }
      case 'pattern_sequence': {
        const item = PATTERN_LESSONS[safeIdx];
        return {
          id: item.id,
          repeatSummary: item.speakText,
          sequence: [
            {text: `Pola ${item.label}`, pauseAfterMs: 1150, rate: 0.76},
            ...item.sequence.map((t) => ({
              text: `${t.shape.label} ${t.color.label}`,
              pauseAfterMs: 650,
              rate: 0.78,
            })),
            {
              text: `Berikutnya, ${item.nextToken.shape.label} ${item.nextToken.color.label}`,
              pauseAfterMs: 0,
              rate: 0.76,
            },
          ],
        };
      }
      case 'compare': {
        const item = COMPARE_LESSONS[safeIdx];
        return {
          id: item.id,
          repeatSummary: `${item.title}. ${item.description}`,
          sequence: [
            {text: item.title, pauseAfterMs: 1050, rate: 0.78},
            {text: item.description, pauseAfterMs: 0, rate: 0.78},
          ],
        };
      }
      case 'analog_clock': {
        const item = CLOCK_LESSONS[safeIdx];
        return {
          id: item.id,
          repeatSummary: `${item.title}. ${item.activity}`,
          sequence: [
            {text: item.title.replace('.', ' lebih '), pauseAfterMs: 1150, rate: 0.76},
            {text: item.activity, pauseAfterMs: 0, rate: 0.78},
          ],
        };
      }
    }
  }, [gameId, safeIdx]);

  useEffect(() => {
    onProgress(safeIdx, totalSteps);
  }, [safeIdx, totalSteps, onProgress]);

  useEffect(() => {
    if (paused) return;
    onSetSpeakFn?.(currentLessonAudio.repeatSummary);
    if (lastSpokenStepRef.current !== currentLessonAudio.id) {
      lastSpokenStepRef.current = currentLessonAudio.id;
      if (gameId === 'letters') {
        onExploreLetter?.(LETTER_LESSONS[safeIdx].letter);
      } else if (gameId === 'math_visual') {
        const num = MATH_LESSONS[safeIdx].num;
        if (num && num >= 1 && num <= 100) onExploreNumber?.(num);
      }
      if (autoSpeak) {
        speakSequence(currentLessonAudio.sequence, ttsEnabled, 'id-ID', 1100, LEARN_RATE);
      }
    }
  }, [
    currentLessonAudio,
    paused,
    autoSpeak,
    ttsEnabled,
    gameId,
    safeIdx,
    onSetSpeakFn,
    onExploreLetter,
    onExploreNumber,
  ]);

  const goTo = (next: number) => {
    playSfxTap(sfxEnabled);
    setStepIdx(Math.min(Math.max(0, next), totalSteps - 1));
  };

  const sayOne = (text: string, rate = LEARN_RATE) => {
    playSfxTap(sfxEnabled);
    speakText(text, true, 'id-ID', {rate});
  };

  // Interactive pair checker for Memory Learn Mode
  const checkMemoryPair = (leftId: string, rightId: string, pairs: typeof MEMORY_LESSONS[number]['pairs']) => {
    const matchedPair = pairs.find((p) => p.id === leftId);
    if (leftId === rightId && matchedPair) {
      playSfxCorrect(sfxEnabled);
      setMemMatchedIds((prev) => (prev.includes(leftId) ? prev : [...prev, leftId]));
      setMemSelectedLeft(null);
      setMemSelectedRight(null);
      setMemWrongPair(null);
      speakText(matchedPair.matchSpeak, true, 'id-ID', {rate: 0.78});
    } else {
      playSfxWrong(sfxEnabled);
      setMemWrongPair({l: leftId, r: rightId});
      speakText('Belum cocok, coba cari pasangan yang tepat ya.', true, 'id-ID', {rate: 0.8});
      window.setTimeout(() => {
        setMemSelectedLeft(null);
        setMemSelectedRight(null);
        setMemWrongPair(null);
      }, 750);
    }
  };

  const renderLessonBody = () => {
    // 1. HURUF A–Z BERURUTAN (wrapped grid — tanpa scroll horizontal!)
    if (gameId === 'letters') {
      const item = LETTER_LESSONS[safeIdx];
      const sound = getLetterSoundId(item.letter);
      return (
        <div className="space-y-5 text-center">
          <div className="flex flex-wrap items-center justify-center gap-1.5 rounded-2xl bg-[var(--surface-soft)]/70 p-2.5">
            {LETTER_LESSONS.map((l, i) => (
              <button
                key={l.letter}
                type="button"
                onClick={() => goTo(i)}
                className={`h-9 min-w-[36px] px-2 rounded-xl font-display text-sm font-bold cursor-pointer border-2 ${
                  i === safeIdx
                    ? 'bg-[#0EA5E9] border-[#0284C7] text-white'
                    : 'bg-white border-transparent text-[var(--text-ink)] hover:border-[#7DD3FC]'
                }`}
              >
                {l.letter}
              </button>
            ))}
          </div>

          <p className="text-xs font-bold text-[var(--text-muted)]">
            Tekan setiap kotak huruf atau gambar untuk mengulang suaranya satu per satu.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-xl mx-auto">
            <button
              type="button"
              onClick={() => sayOne(`Huruf besar, ${sound}`)}
              className="play-btn relative rounded-3xl bg-[#E0F2FE] border-2 border-[#7DD3FC] hover:border-[#0EA5E9] p-6 flex flex-col items-center justify-center cursor-pointer"
            >
              <span className="text-xs font-extrabold text-[#0369A1] mb-1">Huruf Besar</span>
              <span className="font-display text-8xl font-bold text-[#0284C7] leading-none">
                {item.letter}
              </span>
              <span className="absolute right-3 top-3 text-[#0284C7]/70">
                <Volume2 className="h-5 w-5" />
              </span>
            </button>
            <button
              type="button"
              onClick={() => sayOne(`Huruf kecil, ${sound}`)}
              className="play-btn relative rounded-3xl bg-[#DBEAFE] border-2 border-[#93C5FD] hover:border-[#2563EB] p-6 flex flex-col items-center justify-center cursor-pointer"
            >
              <span className="text-xs font-extrabold text-[#1D4ED8] mb-1">Huruf Kecil</span>
              <span className="font-display text-8xl font-bold text-[#2563EB] leading-none">
                {item.lower}
              </span>
              <span className="absolute right-3 top-3 text-[#2563EB]/70">
                <Volume2 className="h-5 w-5" />
              </span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => sayOne(item.word, 0.78)}
            className="play-btn rounded-2xl bg-[var(--surface-soft)] border-2 border-[var(--border-soft)] hover:border-[#0EA5E9] px-5 py-4 inline-flex items-center gap-4 mx-auto cursor-pointer"
          >
            <WordIcon word={item.word} fallbackIcon={item.icon} size={56} />
            <div className="text-left">
              <div className="text-xs font-extrabold text-[var(--text-muted)]">Contoh Kata</div>
              <div className="font-display text-2xl font-bold text-[var(--text-ink)]">{item.word}</div>
              <div className="text-xs font-bold text-[var(--text-muted)]">Suku kata: {item.syllables}</div>
            </div>
            <Volume2 className="h-5 w-5 text-[#0284C7]" />
          </button>
        </div>
      );
    }

    // 2. MEMORI KARTU PASANGAN (Latihan Mencocokkan Pasangan Interaktif!)
    if (gameId === 'memory_pairs') {
      const item = MEMORY_LESSONS[safeIdx];
      const rightOrdered = MEMORY_RIGHT_ORDER.map((idx) => item.pairs[idx]).filter(Boolean);
      const allMatched = memMatchedIds.length === item.pairs.length;

      return (
        <div className="space-y-5 text-center">
          {/* Wrapped lesson switcher — tanpa scroll horizontal */}
          <div className="flex flex-wrap items-center justify-center gap-1.5 rounded-2xl bg-[var(--surface-soft)]/70 p-2.5">
            {MEMORY_LESSONS.map((m, i) => (
              <button
                key={m.id}
                type="button"
                onClick={() => goTo(i)}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold cursor-pointer border-2 ${
                  i === safeIdx
                    ? 'bg-[#EC4899] border-[#BE185D] text-white'
                    : 'bg-white border-transparent text-[var(--text-ink)] hover:border-[#F472B6]'
                }`}
              >
                {m.stage} {i + 1}
              </button>
            ))}
          </div>

          <div className="space-y-1">
            <span className="inline-block text-xs font-extrabold text-[#BE185D] bg-[#FCE7F3] px-3 py-1 rounded-xl">
              Latihan Pasangan · {item.stage}
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-ink)]">
              {item.title}
            </h2>
            <p className="text-sm font-semibold text-[var(--text-muted)]">{item.description}</p>
          </div>

          {/* Toggle Mode Terbuka vs Coba Tutup Kartu */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => setMemHideCards((v) => !v)}
              className={`play-btn inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold cursor-pointer border-2 ${
                memHideCards
                  ? 'bg-[#EDE9FE] border-[#8B5CF6] text-[#6D28D9]'
                  : 'bg-[#E0F2FE] border-[#0EA5E9] text-[#0369A1]'
              }`}
            >
              {memHideCards ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              {memHideCards ? 'Mode Ingat (Kartu Tertutup)' : 'Mode Belajar (Kartu Terbuka)'}
            </button>
            <button
              type="button"
              onClick={() => {
                setMemMatchedIds([]);
                setMemSelectedLeft(null);
                setMemSelectedRight(null);
                setMemWrongPair(null);
                playSfxTap(sfxEnabled);
              }}
              className="play-btn inline-flex items-center gap-1.5 rounded-xl bg-[var(--surface-soft)] px-3.5 py-2 text-xs font-bold text-[var(--text-ink)] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Ulangi Pasangan
            </button>
          </div>

          {/* Baris Atas: Kartu Pertama */}
          <div className="space-y-2 max-w-xl mx-auto">
            <div className="text-xs font-extrabold text-[#9D174D]">
              1. Pilih Kartu Pertama
            </div>
            <div className="grid grid-cols-3 gap-3">
              {item.pairs.map((pair) => {
                const isMatched = memMatchedIds.includes(pair.id);
                const isSelected = memSelectedLeft === pair.id;
                const isWrong = memWrongPair?.l === pair.id;
                const showContent = !memHideCards || isSelected || isMatched || isWrong;
                return (
                  <button
                    key={`L_${pair.id}`}
                    type="button"
                    onClick={() => {
                      if (memWrongPair) return;
                      sayOne(pair.leftSpeak, LEARN_RATE);
                      if (isMatched) return;
                      setMemSelectedLeft(pair.id);
                      if (memSelectedRight) {
                        checkMemoryPair(pair.id, memSelectedRight, item.pairs);
                      }
                    }}
                    className={`play-btn min-h-[112px] rounded-3xl p-4 border-3 flex flex-col items-center justify-center cursor-pointer ${
                      isMatched
                        ? 'bg-[#DCFCE7] border-[#10B981] text-[#065F46]'
                        : isWrong
                          ? 'bg-[#FEE2E2] border-[#F43F5E] animate-gentle-shake'
                          : isSelected
                            ? 'bg-[#FCE7F3] border-[#DB2777] scale-105'
                            : showContent
                              ? 'bg-white border-[#F472B6] hover:border-[#DB2777]'
                              : 'bg-[#EC4899] border-[#BE185D] text-white'
                    }`}
                  >
                    {showContent ? (
                      <>
                        <span className="font-display text-5xl font-bold leading-none">
                          {pair.leftLabel}
                        </span>
                        <span className="mt-1.5 text-xs font-extrabold opacity-80">
                          {isMatched ? '✓ Cocok' : pair.leftSub}
                        </span>
                      </>
                    ) : (
                      <span className="font-display text-4xl font-bold">?</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Baris Bawah: Pasangannya */}
          <div className="space-y-2 max-w-xl mx-auto">
            <div className="text-xs font-extrabold text-[#5B21B6]">
              2. Cari Pasangannya di Sini
            </div>
            <div className="grid grid-cols-3 gap-3">
              {rightOrdered.map((pair) => {
                const isMatched = memMatchedIds.includes(pair.id);
                const isSelected = memSelectedRight === pair.id;
                const isWrong = memWrongPair?.r === pair.id;
                const showContent = !memHideCards || isSelected || isMatched || isWrong;
                return (
                  <button
                    key={`R_${pair.id}`}
                    type="button"
                    onClick={() => {
                      if (memWrongPair) return;
                      sayOne(pair.rightSpeak, LEARN_RATE);
                      if (isMatched) return;
                      setMemSelectedRight(pair.id);
                      if (memSelectedLeft) {
                        checkMemoryPair(memSelectedLeft, pair.id, item.pairs);
                      }
                    }}
                    className={`play-btn min-h-[112px] rounded-3xl p-3 border-3 flex flex-col items-center justify-center cursor-pointer ${
                      isMatched
                        ? 'bg-[#DCFCE7] border-[#10B981] text-[#065F46]'
                        : isWrong
                          ? 'bg-[#FEE2E2] border-[#F43F5E] animate-gentle-shake'
                          : isSelected
                            ? 'bg-[#EDE9FE] border-[#7C3AED] scale-105'
                            : showContent
                              ? 'bg-white border-[#A78BFA] hover:border-[#7C3AED]'
                              : 'bg-[#8B5CF6] border-[#6D28D9] text-white'
                    }`}
                  >
                    {showContent ? (
                      <>
                        {pair.rightIsIcon ? (
                          <WordIcon
                            word={pair.rightSub || ''}
                            fallbackIcon={pair.rightLabel}
                            size={46}
                          />
                        ) : (
                          <span
                            className={`font-display font-bold leading-tight ${
                              pair.rightLabel.length > 2 ? 'text-2xl tracking-tight' : 'text-5xl'
                            }`}
                          >
                            {pair.rightLabel}
                          </span>
                        )}
                        <span className="mt-1.5 text-xs font-extrabold opacity-80">
                          {isMatched ? '✓ Cocok' : pair.rightSub}
                        </span>
                      </>
                    ) : (
                      <span className="font-display text-4xl font-bold">?</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {allMatched && (
            <div className="inline-flex items-center gap-2 rounded-2xl bg-[#DCFCE7] border-2 border-[#10B981] px-5 py-2.5 text-sm font-extrabold text-[#065F46] animate-pop-in">
              <CheckCircle2 className="h-5 w-5" />
              Hebat! Semua pasangan sudah cocok!
            </div>
          )}
        </div>
      );
    }

    // 3. BELAJAR MEMBACA SUKU KATA & KATA (Vokal → Suku Kata → 2 Suku Kata → 3 Suku Kata)
    if (gameId === 'word_guess') {
      const item = WORD_READING_LESSONS[safeIdx];
      const stages: Array<(typeof WORD_READING_LESSONS)[number]['stage']> = [
        'Vokal',
        'Suku Kata',
        '2 Suku Kata',
        '3 Suku Kata',
      ];
      const stageLessons = WORD_READING_LESSONS
        .map((lesson, globalIdx) => ({lesson, globalIdx}))
        .filter(({lesson}) => lesson.stage === item.stage);

      const allSylTapped = item.blendWord ? readSylIndices.length >= item.units.length : false;

      return (
        <div className="space-y-5 text-center">
          {/* Stage Tabs (tanpa scroll horizontal — grid 2x2 / 4 kolom) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 max-w-2xl mx-auto">
            {stages.map((st) => {
              const active = item.stage === st;
              const firstIdx = WORD_READING_LESSONS.findIndex((w) => w.stage === st);
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => goTo(firstIdx)}
                  className={`play-btn rounded-2xl px-3 py-2 text-xs sm:text-sm font-extrabold cursor-pointer border-2 ${
                    active
                      ? 'bg-[#F59E0B] border-[#D97706] text-white'
                      : 'bg-[var(--surface-soft)] border-transparent text-[var(--text-ink)] hover:border-[#FCD34D]'
                  }`}
                >
                  {st}
                </button>
              );
            })}
          </div>

          {/* Wrapped chip selector for active stage — zero horizontal scroll! */}
          <div className="flex flex-wrap items-center justify-center gap-1.5 rounded-2xl bg-[var(--surface-soft)]/70 p-2.5">
            {stageLessons.map(({lesson, globalIdx}) => {
              const shortChip =
                lesson.stage === 'Vokal'
                  ? 'A · I · U · E · O'
                  : lesson.stage === 'Suku Kata'
                    ? lesson.units[0]?.text.toUpperCase()
                    : lesson.blendWord;
              return (
                <button
                  key={lesson.id}
                  type="button"
                  onClick={() => goTo(globalIdx)}
                  className={`rounded-xl px-2.5 py-1.5 font-display text-xs font-bold cursor-pointer border-2 ${
                    globalIdx === safeIdx
                      ? 'bg-[#F59E0B] border-[#D97706] text-white'
                      : 'bg-white border-transparent text-[var(--text-ink)] hover:border-[#FCD34D]'
                  }`}
                >
                  {shortChip}
                </button>
              );
            })}
          </div>

          <div>
            <span className="inline-block text-xs font-extrabold text-[#B45309] bg-[#FEF3C7] px-3 py-1 rounded-xl">
              Tahap: {item.stage}
            </span>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[var(--text-ink)]">
              {item.title}
            </h2>
            <p className="mt-1 text-sm font-semibold text-[var(--text-muted)]">{item.description}</p>
          </div>

          {item.blendWord ? (
            <div className="space-y-4">
              {/* Syllable blocks clickable in order */}
              <div className="flex items-center justify-center gap-2.5 sm:gap-3 flex-wrap">
                {item.units.map((u, idx) => {
                  const tapped = readSylIndices.includes(idx);
                  return (
                    <React.Fragment key={`${u.text}_${idx}`}>
                      <button
                        type="button"
                        onClick={() => {
                          setReadSylIndices((prev) =>
                            prev.includes(idx) ? prev : [...prev, idx]
                          );
                          sayOne(u.text, LEARN_RATE);
                        }}
                        className={`play-btn relative rounded-3xl px-6 sm:px-7 py-5 font-display text-4xl sm:text-5xl font-bold cursor-pointer border-2 ${
                          tapped
                            ? 'bg-[#FDE68A] border-[#D97706] text-[#78350F] scale-105'
                            : 'bg-[#FEF3C7] border-[#F59E0B] text-[#92400E]'
                        }`}
                      >
                        <span className="block text-[10px] font-extrabold opacity-70 mb-0.5">
                          Suku {idx + 1}
                        </span>
                        {u.text}
                      </button>
                      {idx < item.units.length - 1 && (
                        <span className="font-display text-3xl font-bold text-[var(--text-muted)]">
                          -
                        </span>
                      )}
                    </React.Fragment>
                  );
                })}
              </div>

              <div className="text-xs font-bold text-[var(--text-muted)]">
                {allSylTapped
                  ? 'Bagus! Sekarang ketuk kata utuhnya di bawah ini:'
                  : 'Ketuk tiap suku kata dari kiri ke kanan untuk mengeja pelan'}
              </div>

              <button
                type="button"
                onClick={() =>
                  speakSequence(
                    [
                      ...item.units.map((u) => ({
                        text: u.text,
                        pauseAfterMs: 750,
                        rate: LEARN_RATE,
                      })),
                      {text: item.blendWord!.toLowerCase(), pauseAfterMs: 0, rate: 0.78},
                    ],
                    true,
                    'id-ID',
                    750,
                    LEARN_RATE
                  )
                }
                className={`play-btn mx-auto rounded-3xl px-7 py-5 inline-flex items-center gap-4 cursor-pointer border-2 ${
                  allSylTapped
                    ? 'bg-[#DCFCE7] border-[#10B981] animate-celebrate'
                    : 'bg-[#ECFDF5] border-[#6EE7B7]'
                }`}
              >
                <WordIcon
                  word={item.blendWord}
                  fallbackIcon={item.blendIcon || '📘'}
                  size={56}
                />
                <div className="text-left">
                  <div className="text-xs font-extrabold text-[#047857]">Kata Utuh</div>
                  <span className="font-display text-3xl sm:text-4xl font-bold text-[#065F46]">
                    {item.blendWord}
                  </span>
                </div>
                <Volume2 className="h-5 w-5 text-[#065F46]" />
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 max-w-2xl mx-auto">
              {item.units.map((u) => (
                <button
                  key={u.text}
                  type="button"
                  onClick={() =>
                    speakSequence(
                      [
                        {text: u.text, pauseAfterMs: 750, rate: LEARN_RATE},
                        {text: u.exampleWord, pauseAfterMs: 0, rate: 0.78},
                      ],
                      true,
                      'id-ID',
                      750,
                      LEARN_RATE
                    )
                  }
                  className="play-btn rounded-2xl bg-[#FEF3C7] border-2 border-[#FCD34D] hover:border-[#F59E0B] p-3.5 flex flex-col items-center cursor-pointer"
                >
                  <span className="font-display text-3xl sm:text-4xl font-bold text-[#B45309] leading-none">
                    {u.text}
                  </span>
                  <div className="mt-2">
                    <WordIcon word={u.exampleWord} fallbackIcon={u.icon} size={36} />
                  </div>
                  <span className="mt-1 text-xs font-bold text-[#92400E] truncate max-w-full">
                    {u.exampleWord}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      );
    }

    // 4. BENTUK & WARNA BERURUTAN (tanpa scroll horizontal)
    if (gameId === 'shapes_colors') {
      const item = SHAPE_COLOR_LESSONS[safeIdx];
      const activeKind = item.kind;
      const filtered = SHAPE_COLOR_LESSONS
        .map((sc, globalIdx) => ({sc, globalIdx}))
        .filter(({sc}) => sc.kind === activeKind);

      return (
        <div className="space-y-5 text-center">
          <div className="grid grid-cols-2 gap-2 max-w-xs mx-auto">
            <button
              type="button"
              onClick={() => goTo(0)}
              className={`play-btn rounded-2xl py-2 text-sm font-extrabold cursor-pointer border-2 ${
                activeKind === 'shape'
                  ? 'bg-[#F43F5E] border-[#E11D48] text-white'
                  : 'bg-[var(--surface-soft)] border-transparent text-[var(--text-ink)]'
              }`}
            >
              Bentuk Dasar
            </button>
            <button
              type="button"
              onClick={() =>
                goTo(SHAPE_COLOR_LESSONS.findIndex((sc) => sc.kind === 'color'))
              }
              className={`play-btn rounded-2xl py-2 text-sm font-extrabold cursor-pointer border-2 ${
                activeKind === 'color'
                  ? 'bg-[#F43F5E] border-[#E11D48] text-white'
                  : 'bg-[var(--surface-soft)] border-transparent text-[var(--text-ink)]'
              }`}
            >
              Warna Dasar
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-1.5 rounded-2xl bg-[var(--surface-soft)]/70 p-2.5">
            {filtered.map(({sc, globalIdx}) => (
              <button
                key={sc.id}
                type="button"
                onClick={() => goTo(globalIdx)}
                className={`rounded-xl px-2.5 py-1.5 text-xs font-bold cursor-pointer border-2 ${
                  globalIdx === safeIdx
                    ? 'bg-[#F43F5E] border-[#E11D48] text-white'
                    : 'bg-white border-transparent text-[var(--text-ink)] hover:border-[#FDA4AF]'
                }`}
              >
                {sc.kind === 'shape' ? sc.title : sc.color.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => sayOne(item.title, LEARN_RATE)}
            title="Tekan gambar untuk mendengar namanya"
            className="play-btn relative mx-auto flex h-44 w-44 items-center justify-center rounded-3xl bg-[var(--surface-soft)] border-2 border-[var(--border-soft)] hover:border-[#F43F5E] cursor-pointer"
          >
            {item.kind === 'shape' ? (
              <ShapeSvg shapeId={item.shape.id} color={item.color.hex} size={132} />
            ) : (
              <div
                className="h-32 w-32 rounded-full border-4 border-white shadow-md"
                style={{backgroundColor: item.color.hex}}
              />
            )}
            <Volume2 className="absolute bottom-2 right-2 h-4 w-4 text-[#E11D48]" />
          </button>

          <div>
            <button
              type="button"
              onClick={() => sayOne(item.title, LEARN_RATE)}
              className="font-display text-4xl font-bold text-[var(--text-ink)] cursor-pointer hover:text-[#E11D48]"
            >
              {item.title}
            </button>
            <p className="mt-1 text-sm font-extrabold text-[#E11D48]">{item.desc}</p>
            <button
              type="button"
              onClick={() => sayOne(item.example, 0.78)}
              className="mt-1 text-sm font-semibold text-[var(--text-muted)] cursor-pointer hover:underline"
            >
              {item.example}
            </button>
          </div>
        </div>
      );
    }

    // 5. BERHITUNG 1–20, PULUHAN, TAMBAH & KURANG BERURUTAN (tanpa scroll horizontal)
    if (gameId === 'math_visual') {
      const item = MATH_LESSONS[safeIdx];
      const mathStages: Array<(typeof MATH_LESSONS)[number]['stage']> = [
        'Angka 1–20',
        'Puluhan',
        'Tambah',
        'Kurang',
      ];
      const stageItems = MATH_LESSONS
        .map((m, globalIdx) => ({m, globalIdx}))
        .filter(({m}) => m.stage === item.stage);

      return (
        <div className="space-y-5 text-center">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 max-w-2xl mx-auto">
            {mathStages.map((st) => {
              const active = item.stage === st;
              const firstIdx = MATH_LESSONS.findIndex((m) => m.stage === st);
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => goTo(firstIdx)}
                  className={`play-btn rounded-2xl px-3 py-2 text-xs sm:text-sm font-extrabold cursor-pointer border-2 ${
                    active
                      ? 'bg-[#10B981] border-[#059669] text-white'
                      : 'bg-[var(--surface-soft)] border-transparent text-[var(--text-ink)] hover:border-[#6EE7B7]'
                  }`}
                >
                  {st}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-1.5 rounded-2xl bg-[var(--surface-soft)]/70 p-2.5">
            {stageItems.map(({m, globalIdx}) => (
              <button
                key={m.id}
                type="button"
                onClick={() => goTo(globalIdx)}
                className={`rounded-xl min-w-[36px] px-2.5 py-1.5 font-display text-xs font-bold cursor-pointer border-2 tabular-nums ${
                  globalIdx === safeIdx
                    ? 'bg-[#10B981] border-[#059669] text-white'
                    : 'bg-white border-transparent text-[var(--text-ink)] hover:border-[#6EE7B7]'
                }`}
              >
                {m.equation ? m.equation.split('=')[0].trim() : m.num}
              </button>
            ))}
          </div>

          {item.equation ? (
            <div className="space-y-4">
              <button
                type="button"
                onClick={() =>
                  speakSequence(
                    [
                      {text: `${item.a}`, pauseAfterMs: 700, rate: LEARN_RATE},
                      {
                        text: `${item.op === '+' ? 'ditambah' : 'dikurang'} ${item.b}`,
                        pauseAfterMs: 900,
                        rate: LEARN_RATE,
                      },
                      {text: `sama dengan ${item.result}`, pauseAfterMs: 0, rate: LEARN_RATE},
                    ],
                    true,
                    'id-ID',
                    900,
                    LEARN_RATE
                  )
                }
                className="play-btn font-display text-5xl sm:text-6xl font-bold text-[#059669] tabular-nums cursor-pointer mx-auto inline-flex items-center gap-3 rounded-3xl bg-[#D1FAE5] px-7 py-4"
              >
                {item.equation}
                <Volume2 className="h-6 w-6" />
              </button>
              {item.a && item.b && item.emoji && (
                <div className="mx-auto max-w-md rounded-3xl bg-[var(--surface-soft)] p-5 flex items-center justify-center gap-3 flex-wrap text-3xl">
                  <button
                    type="button"
                    onClick={() => sayOne(`${item.a}`, LEARN_RATE)}
                    className="play-btn flex flex-wrap justify-center gap-1 max-w-[160px] rounded-2xl bg-white p-2.5 cursor-pointer"
                  >
                    {Array.from({length: item.a}, (_, i) => (
                      <span
                        key={i}
                        className={
                          item.op === '-' && i >= item.a! - item.b! ? 'opacity-25 line-through' : ''
                        }
                      >
                        {item.emoji}
                      </span>
                    ))}
                  </button>
                  {item.op === '+' && (
                    <>
                      <span className="font-display font-bold text-[#059669]">+</span>
                      <button
                        type="button"
                        onClick={() => sayOne(`${item.b}`, LEARN_RATE)}
                        className="play-btn flex flex-wrap justify-center gap-1 max-w-[160px] rounded-2xl bg-white p-2.5 cursor-pointer"
                      >
                        {Array.from({length: item.b}, (_, i) => (
                          <span key={i}>{item.emoji}</span>
                        ))}
                      </button>
                    </>
                  )}
                </div>
              )}
              <p className="text-base font-bold text-[var(--text-muted)]">{item.wordLabel}</p>
            </div>
          ) : (
            <div className="space-y-4">
              <button
                type="button"
                onClick={() => sayOne(`Angka ${item.num}. ${item.wordLabel}`, LEARN_RATE)}
                className="play-btn relative mx-auto flex h-36 w-36 items-center justify-center rounded-3xl bg-[#D1FAE5] border-2 border-[#34D399] font-display text-7xl font-bold text-[#059669] tabular-nums cursor-pointer"
              >
                {item.num}
                <Volume2 className="absolute bottom-2 right-2 h-4 w-4 text-[#059669]" />
              </button>
              <button
                type="button"
                onClick={() => sayOne(item.wordLabel, LEARN_RATE)}
                className="font-display text-3xl font-bold text-[var(--text-ink)] cursor-pointer hover:text-[#059669]"
              >
                {item.wordLabel}
              </button>
              {item.num && item.num <= 20 && item.emoji && (
                <div className="mx-auto max-w-md rounded-2xl bg-[var(--surface-soft)] p-4 flex flex-wrap justify-center gap-2 text-2xl sm:text-3xl">
                  {Array.from({length: item.num}, (_, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => sayOne(String(i + 1), 0.8)}
                      className="cursor-pointer hover:scale-125 transition-transform"
                      title={`Hitung ${i + 1}`}
                    >
                      {item.emoji}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      );
    }

    // 6. POLA URUTAN TERSTRUKTUR (ABAB dibaca per huruf!)
    if (gameId === 'pattern_sequence') {
      const item = PATTERN_LESSONS[safeIdx];
      return (
        <div className="space-y-5 text-center">
          <div className="flex flex-wrap items-center justify-center gap-1.5 rounded-2xl bg-[var(--surface-soft)]/70 p-2.5">
            {PATTERN_LESSONS.map((p, i) => (
              <button
                key={p.id}
                type="button"
                onClick={() => goTo(i)}
                className={`rounded-xl px-3 py-1.5 font-display text-xs font-bold cursor-pointer border-2 ${
                  i === safeIdx
                    ? 'bg-[#8B5CF6] border-[#6D28D9] text-white'
                    : 'bg-white border-transparent text-[var(--text-ink)] hover:border-[#C4B5FD]'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => sayOne(`Pola ${item.label}`, 0.76)}
            title="Ketuk untuk mendengar ejaan pola per huruf"
            className="play-btn inline-flex items-center gap-2 rounded-2xl bg-[#EDE9FE] px-4 py-1.5 text-xs font-extrabold text-[#6D28D9] cursor-pointer"
          >
            <Volume2 className="h-3.5 w-3.5" />
            Pola: {item.label.split('').join(' - ')}
          </button>

          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-ink)]">
            {item.title}
          </h2>
          <p className="text-sm font-semibold text-[var(--text-muted)]">{item.description}</p>

          <div className="rounded-3xl bg-[#EDE9FE] p-5 flex items-center justify-center gap-2.5 flex-wrap">
            {item.sequence.map((tok, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => sayOne(`${tok.shape.label} ${tok.color.label}`, 0.78)}
                className="play-btn flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-2xl bg-white border-2 border-[#DDD6FE] cursor-pointer"
              >
                <ShapeSvg shapeId={tok.shape.id} color={tok.color.hex} size={52} />
              </button>
            ))}
            <span className="font-display text-3xl font-bold text-[#7C3AED]">→</span>
            <button
              type="button"
              onClick={() =>
                sayOne(`Berikutnya, ${item.nextToken.shape.label} ${item.nextToken.color.label}`, 0.78)
              }
              className="play-btn flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-2xl bg-[#DCFCE7] border-2 border-[#10B981] cursor-pointer"
            >
              <ShapeSvg shapeId={item.nextToken.shape.id} color={item.nextToken.color.hex} size={52} />
            </button>
          </div>
          <p className="text-xs font-extrabold text-[#065F46]">
            Berikutnya: {item.nextToken.shape.label} {item.nextToken.color.label}
          </p>
        </div>
      );
    }

    // 7. PERBANDINGAN BERURUTAN (tanpa scroll horizontal)
    if (gameId === 'compare') {
      const item = COMPARE_LESSONS[safeIdx];
      return (
        <div className="space-y-5 text-center">
          <div className="flex flex-wrap items-center justify-center gap-1.5 rounded-2xl bg-[var(--surface-soft)]/70 p-2.5">
            {COMPARE_LESSONS.map((c, i) => (
              <button
                key={c.id}
                type="button"
                onClick={() => goTo(i)}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold cursor-pointer border-2 ${
                  i === safeIdx
                    ? 'bg-[#14B8A6] border-[#0F766E] text-white'
                    : 'bg-white border-transparent text-[var(--text-ink)] hover:border-[#5EEAD4]'
                }`}
              >
                {c.stage === 'Simbol' ? `${c.leftValue} ${c.symbol} ${c.rightValue}` : `${c.stage} ${i + 1}`}
              </button>
            ))}
          </div>

          <span className="inline-block text-xs font-extrabold text-[#0F766E] bg-[#CCFBF1] px-3 py-1 rounded-xl">
            Tahap: {item.stage}
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-ink)]">
            {item.title}
          </h2>
          <p className="text-sm font-semibold text-[var(--text-muted)]">{item.description}</p>

          <div className="flex items-center justify-center gap-4 sm:gap-8">
            <button
              type="button"
              onClick={() =>
                sayOne(
                  item.stage === 'Ukuran'
                    ? item.leftValue > item.rightValue
                      ? 'Lebih besar'
                      : 'Lebih kecil'
                    : `${item.leftValue}`,
                  LEARN_RATE
                )
              }
              className="play-btn flex-1 max-w-[200px] min-h-[150px] rounded-3xl bg-[#CCFBF1] border-2 border-[#5EEAD4] p-4 flex flex-col items-center justify-center cursor-pointer"
            >
              {item.stage === 'Ukuran' ? (
                <span style={{fontSize: `${Math.round(64 * (item.leftScale || 1))}px`}} className="leading-none">
                  {item.leftEmoji}
                </span>
              ) : item.stage === 'Jumlah' ? (
                <>
                  <div className="flex flex-wrap justify-center gap-1 text-3xl">
                    {Array.from({length: item.leftValue}, (_, i) => (
                      <span key={i}>{item.leftEmoji}</span>
                    ))}
                  </div>
                  <span className="mt-2 font-display text-2xl font-bold text-[#0F766E]">{item.leftValue}</span>
                </>
              ) : (
                <span className="font-display text-6xl font-bold text-[#0F766E] tabular-nums">{item.leftValue}</span>
              )}
            </button>

            {item.symbol && (
              <button
                type="button"
                onClick={() =>
                  sayOne(
                    item.symbol === '<'
                      ? 'Lebih kecil dari'
                      : item.symbol === '>'
                        ? 'Lebih besar dari'
                        : 'Sama dengan',
                    LEARN_RATE
                  )
                }
                className="play-btn font-display text-5xl sm:text-6xl font-bold text-[#0D9488] cursor-pointer px-2"
              >
                {item.symbol}
              </button>
            )}

            <button
              type="button"
              onClick={() =>
                sayOne(
                  item.stage === 'Ukuran'
                    ? item.rightValue > item.leftValue
                      ? 'Lebih besar'
                      : 'Lebih kecil'
                    : `${item.rightValue}`,
                  LEARN_RATE
                )
              }
              className="play-btn flex-1 max-w-[200px] min-h-[150px] rounded-3xl bg-[#CCFBF1] border-2 border-[#5EEAD4] p-4 flex flex-col items-center justify-center cursor-pointer"
            >
              {item.stage === 'Ukuran' ? (
                <span style={{fontSize: `${Math.round(64 * (item.rightScale || 1))}px`}} className="leading-none">
                  {item.rightEmoji}
                </span>
              ) : item.stage === 'Jumlah' ? (
                <>
                  <div className="flex flex-wrap justify-center gap-1 text-3xl">
                    {Array.from({length: item.rightValue}, (_, i) => (
                      <span key={i}>{item.rightEmoji}</span>
                    ))}
                  </div>
                  <span className="mt-2 font-display text-2xl font-bold text-[#0F766E]">{item.rightValue}</span>
                </>
              ) : (
                <span className="font-display text-6xl font-bold text-[#0F766E] tabular-nums">{item.rightValue}</span>
              )}
            </button>
          </div>
        </div>
      );
    }

    // 8. JAM ANALOG & WAKTU BERURUTAN (tanpa scroll horizontal)
    const item = CLOCK_LESSONS[safeIdx];
    const clockStages: Array<(typeof CLOCK_LESSONS)[number]['stage']> = [
      'Jam Tepat',
      'Menit',
      'Aktivitas',
    ];
    const filteredClock = CLOCK_LESSONS
      .map((c, globalIdx) => ({c, globalIdx}))
      .filter(({c}) => c.stage === item.stage);

    return (
      <div className="space-y-5 text-center">
        <div className="grid grid-cols-3 gap-2 max-w-md mx-auto">
          {clockStages.map((st) => {
            const active = item.stage === st;
            const firstIdx = CLOCK_LESSONS.findIndex((c) => c.stage === st);
            return (
              <button
                key={st}
                type="button"
                onClick={() => goTo(firstIdx)}
                className={`play-btn rounded-2xl py-2 text-xs sm:text-sm font-extrabold cursor-pointer border-2 ${
                  active
                    ? 'bg-[#3B82F6] border-[#2563EB] text-white'
                    : 'bg-[var(--surface-soft)] border-transparent text-[var(--text-ink)]'
                }`}
              >
                {st}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-1.5 rounded-2xl bg-[var(--surface-soft)]/70 p-2.5">
          {filteredClock.map(({c, globalIdx}) => (
            <button
              key={c.id}
              type="button"
              onClick={() => goTo(globalIdx)}
              className={`rounded-xl px-2.5 py-1.5 font-display text-xs font-bold cursor-pointer border-2 tabular-nums ${
                globalIdx === safeIdx
                  ? 'bg-[#3B82F6] border-[#2563EB] text-white'
                  : 'bg-white border-transparent text-[var(--text-ink)] hover:border-[#93C5FD]'
              }`}
            >
              {c.stage === 'Aktivitas' ? c.period : formatClock(c.hour, c.minute)}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => sayOne(item.title.replace('.', ' lebih '), LEARN_RATE)}
          className="play-btn mx-auto flex justify-center rounded-full cursor-pointer"
          title="Tekan jam untuk mendengar waktunya"
        >
          <AnalogClockSvg hour={item.hour} minute={item.minute} size={210} />
        </button>

        <div>
          <button
            type="button"
            onClick={() => sayOne(item.title.replace('.', ' lebih '), LEARN_RATE)}
            className="font-display text-3xl font-bold text-[#2563EB] tabular-nums cursor-pointer"
          >
            {item.title}
          </button>
          <button
            type="button"
            onClick={() => sayOne(item.activity, 0.78)}
            className="block mx-auto mt-1 text-sm font-bold text-[var(--text-muted)] cursor-pointer hover:underline"
          >
            {item.icon} {item.activity}
          </button>
        </div>
      </div>
    );
  };

  const isLast = safeIdx >= totalSteps - 1;

  return (
    <div className="play-card rounded-[2rem] p-5 sm:p-8 animate-pop-in space-y-6">
      {renderLessonBody()}

      {/* Controls: Speak (paced sequence!) + Prev / Next */}
      <div className="pt-2 border-t-2 border-[var(--border-soft)] flex flex-col sm:flex-row items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => goTo(safeIdx - 1)}
          disabled={safeIdx === 0}
          className="play-btn w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-2xl bg-[var(--surface-soft)] px-5 py-3 font-display text-base font-bold text-[var(--text-ink)] cursor-pointer disabled:opacity-40"
        >
          <ArrowLeft className="h-5 w-5" />
          Sebelumnya
        </button>

        <button
          type="button"
          onClick={() =>
            speakSequence(currentLessonAudio.sequence, true, 'id-ID', 1100, LEARN_RATE)
          }
          className="play-btn w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-2xl bg-[#E0F2FE] border-2 border-[#7DD3FC] px-6 py-3 font-display text-base font-bold text-[#0369A1] cursor-pointer"
        >
          <Volume2 className="h-5 w-5" />
          Dengarkan Semua
        </button>

        {isLast ? (
          <button
            type="button"
            onClick={() => onFinish(totalSteps, totalSteps)}
            className="play-btn w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-2xl bg-[#10B981] px-6 py-3 font-display text-base font-bold text-white play-btn-shadow-emerald cursor-pointer"
          >
            <CheckCircle2 className="h-5 w-5" />
            Selesai Belajar!
          </button>
        ) : (
          <button
            type="button"
            onClick={() => goTo(safeIdx + 1)}
            className="play-btn w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-2xl bg-[#0EA5E9] px-6 py-3 font-display text-base font-bold text-white play-btn-shadow-sky cursor-pointer"
          >
            Berikutnya
            <ArrowRight className="h-5 w-5" />
          </button>
        )}
      </div>
    </div>
  );
};
