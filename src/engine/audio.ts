// Procedural Web Audio API synthesizer + Web Speech API TTS (id-ID & optional en-US)

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioCtxClass =
      window.AudioContext || (window as unknown as {webkitAudioContext: typeof AudioContext}).webkitAudioContext;
    if (!AudioCtxClass) return null;
    audioCtx = new AudioCtxClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  frequency: number,
  duration: number,
  type: OscillatorType = 'sine',
  gainPeak = 0.14,
  delay = 0
) {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.018);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playSfxTap(enabled: boolean) {
  if (!enabled) return;
  playTone(540, 0.09, 'triangle', 0.09);
}

export function playSfxFlip(enabled: boolean) {
  if (!enabled) return;
  playTone(420, 0.07, 'sine', 0.08, 0);
  playTone(620, 0.08, 'sine', 0.07, 0.04);
}

export function playSfxCorrect(enabled: boolean) {
  if (!enabled) return;
  // Cheerful major arpeggio chime
  playTone(523.25, 0.14, 'triangle', 0.12, 0); // C5
  playTone(659.25, 0.16, 'triangle', 0.12, 0.08); // E5
  playTone(783.99, 0.24, 'triangle', 0.14, 0.16); // G5
  playTone(1046.5, 0.3, 'sine', 0.11, 0.24); // C6
}

export function playSfxWrong(enabled: boolean) {
  if (!enabled) return;
  // Gentle soft low boop (never harsh/punitive for kids)
  playTone(280, 0.16, 'sine', 0.1, 0);
  playTone(220, 0.22, 'sine', 0.09, 0.1);
}

export function playSfxBadge(enabled: boolean) {
  if (!enabled) return;
  const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
  notes.forEach((f, idx) => playTone(f, 0.25, 'triangle', 0.12, idx * 0.08));
}

export function playSfxVictory(enabled: boolean) {
  if (!enabled) return;
  playTone(523.25, 0.15, 'triangle', 0.13, 0);
  playTone(523.25, 0.15, 'triangle', 0.13, 0.13);
  playTone(659.25, 0.15, 'triangle', 0.13, 0.26);
  playTone(783.99, 0.2, 'triangle', 0.14, 0.39);
  playTone(1046.5, 0.45, 'triangle', 0.14, 0.56);
}

export function playSfxGentleBell(enabled: boolean) {
  if (!enabled) return;
  playTone(659.25, 0.45, 'sine', 0.1, 0);
  playTone(523.25, 0.55, 'sine', 0.08, 0.22);
}

let pendingSpeakTimer: number | null = null;
let sequenceCancelToken = 0;
let cachedVoices: SpeechSynthesisVoice[] = [];

const LETTER_PHONETIC_ID: Record<string, string> = {
  A: 'a',
  B: 'be',
  C: 'ce',
  D: 'de',
  E: 'e',
  F: 'ef',
  G: 'ge',
  H: 'ha',
  I: 'i',
  J: 'je',
  K: 'ka',
  L: 'el',
  M: 'em',
  N: 'en',
  O: 'o',
  P: 'pe',
  Q: 'ki',
  R: 'er',
  S: 'es',
  T: 'te',
  U: 'u',
  V: 'fe',
  W: 'we',
  X: 'eks',
  Y: 'ye',
  Z: 'zet',
};

export function getLetterSoundId(letter: string): string {
  const ch = letter.trim().toUpperCase();
  return LETTER_PHONETIC_ID[ch] || ch;
}

function refreshVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  try {
    const list = window.speechSynthesis.getVoices();
    if (list && list.length > 0) cachedVoices = list;
  } catch {
    // ignore
  }
  return cachedVoices;
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  refreshVoices();
  try {
    window.speechSynthesis.addEventListener?.('voiceschanged', refreshVoices);
  } catch {
    // ignore
  }
}

function pickVoice(lang: 'id-ID' | 'en-US'): SpeechSynthesisVoice | null {
  const voices = refreshVoices();
  if (!voices.length) return null;
  const target = lang.toLowerCase();
  const prefix = lang.slice(0, 2).toLowerCase();

  const exact = voices.find((v) => v.lang.toLowerCase().replace('_', '-') === target);
  if (exact) return exact;

  const byPrefix = voices.find((v) => v.lang.toLowerCase().startsWith(prefix));
  if (byPrefix) return byPrefix;

  if (prefix === 'id') {
    const byName = voices.find((v) =>
      /indonesia|indonesian|damayanti|gadis|ardi|malay/i.test(v.name)
    );
    if (byName) return byName;
  }

  return null;
}

// Convert bare Indonesian letter mentions and pattern codes (ABAB, AABB, ABC...) so TTS speaks per letter in Indonesian
function normalizeIndonesianPronunciation(text: string): string {
  return text
    .replace(/\b(ABAB|AABB|ABBC|ABCD|ABAC|ABBA|AABBCC|ABC|AAB|ABB|ABA)\b/g, (m) => {
      return m
        .split('')
        .map((ch) => getLetterSoundId(ch))
        .join(', ');
    })
    .replace(/\bPola\s+([A-Z])\s+([A-Z])\s+([A-Z])\s+([A-Z])\b/g, (_m, a, b, c, d) => {
      return `Pola ${getLetterSoundId(a)}, ${getLetterSoundId(b)}, ${getLetterSoundId(c)}, ${getLetterSoundId(d)}`;
    })
    .replace(/\bPola\s+([A-Z])\s+([A-Z])\s+([A-Z])\b/g, (_m, a, b, c) => {
      return `Pola ${getLetterSoundId(a)}, ${getLetterSoundId(b)}, ${getLetterSoundId(c)}`;
    })
    .replace(/\bhuruf\s+([A-Z])\b/gi, (_m, ch: string) => `huruf ${getLetterSoundId(ch)}`);
}

export interface SpeakOptions {
  rate?: number;
  pitch?: number;
}

export interface SpeakSequenceItem {
  text: string;
  pauseAfterMs?: number;
  rate?: number;
}

export function stopSpeech() {
  sequenceCancelToken += 1;
  if (pendingSpeakTimer !== null) {
    window.clearTimeout(pendingSpeakTimer);
    pendingSpeakTimer = null;
  }
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // ignore
  }
}

export function speakText(
  text: string,
  enabled: boolean,
  lang: 'id-ID' | 'en-US' = 'id-ID',
  options?: SpeakOptions
) {
  if (!enabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  const rawText = text.trim();
  if (!rawText) return;
  const cleanText = lang === 'id-ID' ? normalizeIndonesianPronunciation(rawText) : rawText;

  try {
    sequenceCancelToken += 1;
    if (pendingSpeakTimer !== null) {
      window.clearTimeout(pendingSpeakTimer);
      pendingSpeakTimer = null;
    }
    window.speechSynthesis.cancel();
    // Short delay prevents browser TTS engines from clipping or stalling after cancel()
    pendingSpeakTimer = window.setTimeout(() => {
      pendingSpeakTimer = null;
      try {
        const utter = new SpeechSynthesisUtterance(cleanText);
        utter.lang = lang;
        utter.rate = options?.rate ?? (lang === 'id-ID' ? 0.84 : 0.86);
        utter.pitch = options?.pitch ?? 1.04;
        const match = pickVoice(lang);
        if (match) {
          utter.voice = match;
          utter.lang = match.lang || lang;
        }
        window.speechSynthesis.speak(utter);
      } catch {
        // ignore speech synthesis errors gracefully
      }
    }, 55);
  } catch {
    // gracefully ignore if browser lacks speech support
  }
}

export function speakSequence(
  items: SpeakSequenceItem[],
  enabled: boolean,
  lang: 'id-ID' | 'en-US' = 'id-ID',
  defaultPauseMs = 1100,
  defaultRate = 0.76
) {
  if (!enabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  const validItems = items.filter((it) => it.text.trim().length > 0);
  if (validItems.length === 0) return;

  stopSpeech();
  const token = sequenceCancelToken;

  const playIndex = (index: number) => {
    if (token !== sequenceCancelToken || index >= validItems.length) return;
    const item = validItems[index];
    const cleanText = lang === 'id-ID' ? normalizeIndonesianPronunciation(item.text.trim()) : item.text.trim();
    const rate = item.rate ?? defaultRate;
    const pauseMs = item.pauseAfterMs ?? defaultPauseMs;

    let finished = false;
    let fallbackTimer: number | null = null;

    const scheduleNext = () => {
      if (finished || token !== sequenceCancelToken) return;
      finished = true;
      if (fallbackTimer !== null) {
        window.clearTimeout(fallbackTimer);
        fallbackTimer = null;
      }
      if (index + 1 >= validItems.length) return;
      pendingSpeakTimer = window.setTimeout(() => {
        pendingSpeakTimer = null;
        playIndex(index + 1);
      }, pauseMs);
    };

    try {
      const utter = new SpeechSynthesisUtterance(cleanText);
      utter.lang = lang;
      utter.rate = rate;
      utter.pitch = 1.04;
      const match = pickVoice(lang);
      if (match) {
        utter.voice = match;
        utter.lang = match.lang || lang;
      }
      utter.onend = scheduleNext;
      utter.onerror = scheduleNext;

      // Fallback in case browser skips onend event
      const estMs = Math.max(1600, Math.min(9000, cleanText.length * 145 + 1200));
      fallbackTimer = window.setTimeout(scheduleNext, estMs);

      window.speechSynthesis.speak(utter);
    } catch {
      scheduleNext();
    }
  };

  pendingSpeakTimer = window.setTimeout(() => {
    pendingSpeakTimer = null;
    playIndex(0);
  }, 80);
}
