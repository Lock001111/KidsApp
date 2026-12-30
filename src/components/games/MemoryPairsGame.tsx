import React, {useEffect, useMemo, useState} from 'react';
import {playSfxFlip, speakText} from '../../engine/audio';
import {generateMemoryDeck} from '../../engine/questionEngine';
import {GameModuleProps} from '../PlayArena';

export const MemoryPairsGame: React.FC<GameModuleProps> = ({
  config,
  ttsEnabled,
  sfxEnabled,
  paused,
  onAnswer,
  onProgress,
  onFinish,
  onSetSpeakFn,
}) => {
  const pairCount = config.questionsCount;
  const deck = useMemo(
    () => generateMemoryDeck(pairCount, config.difficulty),
    [pairCount, config.difficulty]
  );

  const [flippedIds, setFlippedIds] = useState<string[]>([]);
  const [matchedPairs, setMatchedPairs] = useState<string[]>([]);
  const [locked, setLocked] = useState(false);

  useEffect(() => {
    onProgress(matchedPairs.length, pairCount);
    onSetSpeakFn?.('Buka dua kartu yang cocok, misalnya huruf besar dan kecil atau gambar awalnya.');
  }, [matchedPairs.length, pairCount, onProgress, onSetSpeakFn]);

  const handleFlip = (uid: string) => {
    if (locked || paused) return;
    if (flippedIds.includes(uid)) return;
    const card = deck.find((c) => c.uid === uid);
    if (!card) return;
    if (matchedPairs.includes(card.pairId)) {
      speakText(card.speakText, true, 'id-ID', {rate: 0.76});
      return;
    }

    playSfxFlip(sfxEnabled);
    speakText(card.speakText, ttsEnabled, 'id-ID', {rate: 0.76});

    const nextFlipped = [...flippedIds, uid];
    setFlippedIds(nextFlipped);

    if (nextFlipped.length === 2) {
      const c1 = deck.find((c) => c.uid === nextFlipped[0]);
      const c2 = deck.find((c) => c.uid === nextFlipped[1]);
      if (!c1 || !c2) return;
      setLocked(true);

      if (c1.pairId === c2.pairId) {
        const nextMatched = [...matchedPairs, c1.pairId];
        onAnswer(true);
        window.setTimeout(() => {
          setMatchedPairs(nextMatched);
          setFlippedIds([]);
          setLocked(false);
          if (nextMatched.length >= pairCount) {
            onFinish(pairCount, pairCount);
          }
        }, 650);
      } else {
        onAnswer(false);
        window.setTimeout(() => {
          setFlippedIds([]);
          setLocked(false);
        }, 900);
      }
    }
  };

  const gridCols =
    deck.length <= 8
      ? 'grid-cols-2 sm:grid-cols-4'
      : deck.length <= 12
        ? 'grid-cols-3 sm:grid-cols-4'
        : 'grid-cols-4';

  return (
    <div className="play-card rounded-[2rem] p-5 sm:p-7 text-center animate-pop-in">
      <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-ink)]">
        Temukan {pairCount} Pasangan Kartu!
      </h2>
      <p className="mt-1 text-sm font-semibold text-[var(--text-muted)]">
        {config.difficulty === 'easy'
          ? 'Cocokkan huruf besar dan huruf kecilnya.'
          : 'Cocokkan pasangan huruf dengan pasangannya.'}
      </p>

      <div className={`mt-6 grid ${gridCols} gap-3 max-w-2xl mx-auto`}>
        {deck.map((card) => {
          const isMatched = matchedPairs.includes(card.pairId);
          const isOpen = flippedIds.includes(card.uid) || isMatched;
          return (
            <button
              key={card.uid}
              type="button"
              disabled={locked}
              onClick={() => handleFlip(card.uid)}
              className={`play-btn aspect-[4/5] rounded-2xl border-2 flex flex-col items-center justify-center p-2 cursor-pointer ${
                isMatched
                  ? 'border-[#10B981] bg-[#DCFCE7] scale-95 opacity-85'
                  : isOpen
                    ? 'border-[#EC4899] animate-pop-in'
                    : 'bg-[#EC4899] border-[#BE185D] text-white play-btn-shadow-coral hover:brightness-105'
              }`}
              style={isOpen && !isMatched ? {backgroundColor: card.bg} : undefined}
            >
              {isOpen ? (
                <>
                  <span
                    className={`font-display font-bold text-[#1F2D3D] leading-none ${
                      card.kind === 'word_icon' ? 'text-4xl sm:text-5xl' : 'text-5xl sm:text-6xl'
                    }`}
                  >
                    {card.display}
                  </span>
                  {card.subLabel && (
                    <span className="mt-1.5 text-xs font-extrabold text-[#52657A]">
                      {card.subLabel}
                    </span>
                  )}
                </>
              ) : (
                <span className="font-display text-3xl sm:text-4xl font-bold opacity-90">?</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
