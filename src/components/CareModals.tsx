import React, {useEffect, useState} from 'react';
import {Eye, Lock, Moon} from 'lucide-react';

interface EyeBreakModalProps {
  onDone: () => void;
}

export const EyeBreakModal: React.FC<EyeBreakModalProps> = ({onDone}) => {
  const [secondsLeft, setSecondsLeft] = useState(20);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const t = window.setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(t);
  }, [secondsLeft]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/60 p-4">
      <div className="play-card w-full max-w-md rounded-[2.25rem] p-7 text-center animate-pop-in">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#DCFCE7] text-[#059669]">
          <Eye className="h-10 w-10" />
        </div>
        <h2 className="mt-4 font-display text-3xl font-bold text-[var(--text-ink)]">
          Istirahat Mata Sebentar!
        </h2>
        <p className="mt-2 text-base font-semibold text-[var(--text-muted)]">
          Sudah 20 menit bermain. Yuk lihat ke luar jendela atau ke benda yang jauh selama 20 detik agar matamu tetap segar!
        </p>

        <div className="my-5 font-display text-6xl font-bold text-[#10B981] tabular-nums">
          {secondsLeft}
        </div>

        <button
          type="button"
          onClick={onDone}
          className="play-btn w-full rounded-2xl bg-[#10B981] py-3.5 font-display text-lg font-bold text-white play-btn-shadow-emerald cursor-pointer"
        >
          {secondsLeft === 0 ? 'Mata Segar! Lanjut Bermain' : 'Lewati & Lanjut'}
        </button>
      </div>
    </div>
  );
};

interface TimeUpScreenProps {
  profileName: string;
  onOpenParentControl: () => void;
}

export const TimeUpScreen: React.FC<TimeUpScreenProps> = ({profileName, onOpenParentControl}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#E7F5FE] p-4">
      <div className="play-card w-full max-w-md rounded-[2.25rem] p-8 text-center animate-pop-in">
        <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-[#EDE9FE] text-[#7C3AED]">
          <Moon className="h-12 w-12" />
        </div>
        <h2 className="mt-5 font-display text-3xl font-bold text-[var(--text-ink)]">
          Waktunya Istirahat, {profileName}!
        </h2>
        <p className="mt-2 text-base font-semibold text-[var(--text-muted)] leading-relaxed">
          Waktu bermainmu hari ini sudah selesai. Hebat sudah belajar banyak hari ini! Yuk main di luar atau istirahat, besok kita lanjut lagi ya.
        </p>

        <button
          type="button"
          onClick={onOpenParentControl}
          className="play-btn mt-7 inline-flex items-center justify-center gap-2 rounded-2xl bg-white border-2 border-[var(--border-soft)] px-6 py-3 text-sm font-bold text-[var(--text-ink)] cursor-pointer"
        >
          <Lock className="h-4 w-4 text-[#7C3AED]" />
          Minta Bantuan Orang Tua
        </button>
      </div>
    </div>
  );
};
