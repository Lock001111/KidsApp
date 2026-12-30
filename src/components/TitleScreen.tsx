import React, {useEffect} from 'react';
import {BookOpen, Lock, Play, Star, Trophy, Volume2, VolumeX} from 'lucide-react';
import {getAvatarById} from '../data/avatars';
import {formatDurationCompact} from '../store/storage';
import {ChildProfile, ParentSettings} from '../types';
import {PWAInstallButton} from './PWAComponents';

import HERO_BACKDROP from '../assets/images/playground_hero_backdrop_1798542401623.jpg';
import MASCOT_KANCIL from '../assets/images/playground_mascot_kancil_1798542402218.jpg';

interface TitleScreenProps {
  profile: ChildProfile;
  profiles: ChildProfile[];
  settings: ParentSettings;
  remainingDailySec: number | null;
  onStart: () => void;
  onOpenDictionary: () => void;
  onOpenProfile: () => void;
  onOpenParentControl: () => void;
  onSelectProfile: (id: string) => void;
  onToggleAudio: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  profile,
  profiles,
  settings,
  remainingDailySec,
  onStart,
  onOpenDictionary,
  onOpenProfile,
  onOpenParentControl,
  onSelectProfile,
  onToggleAudio,
}) => {
  const avatar = getAvatarById(profile.avatarId);
  const audioOn = settings.sfxEnabled || settings.ttsEnabled;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        const tag = (e.target as HTMLElement)?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON') return;
        e.preventDefault();
        onStart();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onStart]);

  return (
    <div className="relative min-h-screen w-full overflow-hidden flex flex-col justify-between bg-[#D8F1FD]">
      {/* Illustrated Playground Backdrop */}
      <img
        src={HERO_BACKDROP}
        alt="Latar taman bermain ceria di pagi hari"
        referrerPolicy="no-referrer"
        className="pointer-events-none select-none absolute inset-0 h-full w-full object-cover object-bottom"
      />
      {/* Gentle readable gradient scrim on left side */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#F5FBF8]/92 via-[#F5FBF8]/60 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#1F2D3D]/25 to-transparent"
      />

      {/* Top Perimeter Utility Bar */}
      <div className="relative z-10 flex items-center justify-between gap-4 px-5 py-4 md:px-8">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenProfile}
            className="play-btn inline-flex items-center gap-2.5 rounded-2xl bg-white/95 border-2 border-[#D3E6DE] px-3 py-1.5 text-left cursor-pointer shadow-sm"
          >
            <span
              className="flex h-9 w-9 items-center justify-center rounded-xl text-xl shrink-0"
              style={{backgroundColor: avatar.bg, border: `2px solid ${avatar.border}`}}
            >
              {avatar.icon}
            </span>
            <span className="hidden sm:flex flex-col leading-tight">
              <span className="font-display text-sm font-bold text-[#1F2D3D] whitespace-nowrap">
                {profile.name}
              </span>
              <span className="text-xs font-semibold text-[#52657A] tabular-nums whitespace-nowrap">
                {profile.totalStars} bintang · {profile.age} thn
              </span>
            </span>
          </button>

          {profiles.length > 1 && (
            <div className="hidden lg:flex items-center gap-1.5">
              {profiles.map((p) => {
                const av = getAvatarById(p.avatarId);
                const active = p.id === profile.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => onSelectProfile(p.id)}
                    title={`Ganti ke ${p.name}`}
                    className={`h-10 w-10 rounded-xl text-lg flex items-center justify-center cursor-pointer transition-transform ${
                      active
                        ? 'scale-105 ring-2 ring-[#0EA5E9] bg-white shadow-sm'
                        : 'bg-white/75 opacity-80 hover:opacity-100 hover:scale-105'
                    }`}
                  >
                    {av.icon}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {remainingDailySec !== null && (
            <span className="hidden sm:inline text-xs font-bold text-[#1F2D3D] bg-white/85 px-3 py-2 rounded-2xl border border-[#D3E6DE] tabular-nums whitespace-nowrap">
              Sisa {formatDurationCompact(remainingDailySec)}
            </span>
          )}
          <PWAInstallButton />
          <button
            type="button"
            onClick={onToggleAudio}
            aria-label={audioOn ? 'Matikan suara' : 'Nyalakan suara'}
            className="play-btn flex h-11 w-11 items-center justify-center rounded-2xl bg-white/95 border-2 border-[#D3E6DE] text-[#1F2D3D] cursor-pointer"
          >
            {audioOn ? <Volume2 className="h-5 w-5 text-[#0EA5E9]" /> : <VolumeX className="h-5 w-5 text-[#94A3B8]" />}
          </button>
          <button
            type="button"
            onClick={onOpenParentControl}
            className="play-btn inline-flex h-11 items-center gap-1.5 rounded-2xl bg-white/95 border-2 border-[#D3E6DE] px-3.5 text-sm font-bold text-[#1F2D3D] cursor-pointer whitespace-nowrap"
          >
            <Lock className="h-4 w-4 text-[#8B5CF6]" />
            <span className="hidden sm:inline">Orang Tua</span>
          </button>
        </div>
      </div>

      {/* Main Title Hero Lockup over open calm sky */}
      <div className="relative z-10 flex-1 flex items-center px-5 py-4 md:px-12 lg:px-16">
        <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-7 flex flex-col items-start text-left">
            {/* Bespoke SVG Title Lockup */}
            <div className="flex items-center gap-3 mb-2">
              <svg
                width="48"
                height="48"
                viewBox="0 0 64 64"
                aria-hidden="true"
                className="shrink-0"
              >
                <circle cx="32" cy="32" r="24" fill="#FBBF24" stroke="#D97706" strokeWidth="4" />
                <path d="M22 29c2-4 6-4 8 0M34 29c2-4 6-4 8 0" fill="none" stroke="#78350F" strokeWidth="3.2" strokeLinecap="round" />
                <path d="M24 38c5 5 11 5 16 0" fill="none" stroke="#78350F" strokeWidth="3.2" strokeLinecap="round" />
                <path d="M32 2v6M32 56v6M2 32h6M56 32h6M11 11l4 4M49 49l4 4M53 11l-4 4M15 49l-4 4" stroke="#F59E0B" strokeWidth="4" strokeLinecap="round" />
              </svg>
              <span className="text-sm font-extrabold text-[#0284C7] tracking-wide">
                Belajar Sambil Bermain · Usia 3–7 Tahun
              </span>
            </div>

            <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl font-bold leading-[1.02] text-[#1F2D3D] text-balance">
              Taman <span className="text-[#0EA5E9]">Ceria</span>
            </h1>

            <p className="mt-3 max-w-lg text-base sm:text-lg font-semibold text-[#3B4E63] leading-relaxed">
              Kenali huruf, angka 1–100, bentuk, warna, kata baru, pola, dan jam analog dengan suara baca otomatis — siap dimainkan kapan saja secara offline.
            </p>

            {/* Primary Start Action */}
            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={onStart}
                className="play-btn inline-flex items-center gap-3 rounded-3xl bg-[#F59E0B] px-8 py-4 font-display text-xl font-bold text-white play-btn-shadow-sun hover:brightness-105 cursor-pointer whitespace-nowrap"
              >
                <Play className="h-6 w-6 fill-current" />
                Mulai Bermain
              </button>
              <button
                type="button"
                onClick={onOpenDictionary}
                className="play-btn inline-flex items-center gap-2.5 rounded-3xl bg-white px-6 py-4 font-display text-lg font-bold text-[#1F2D3D] border-2 border-[#D3E6DE] hover:bg-[#EDF6F2] cursor-pointer whitespace-nowrap"
              >
                <BookOpen className="h-5 w-5 text-[#8B5CF6]" />
                Kamus Mini
              </button>
              <button
                type="button"
                onClick={onOpenProfile}
                className="play-btn inline-flex items-center gap-2.5 rounded-3xl bg-white px-5 py-4 font-display text-lg font-bold text-[#1F2D3D] border-2 border-[#D3E6DE] hover:bg-[#EDF6F2] cursor-pointer whitespace-nowrap"
              >
                <Trophy className="h-5 w-5 text-[#F59E0B]" />
                Lencana
              </button>
            </div>
          </div>

          {/* Friendly Mascot Companion */}
          <div className="hidden md:flex md:col-span-5 justify-end">
            <div className="animate-float-gentle relative rounded-[2.25rem] bg-[#F5FBF8]/92 border-4 border-white p-3 shadow-lg max-w-[290px]">
              <img
                src={MASCOT_KANCIL}
                alt="Maskot Kancil Ceria melambaikan tangan"
                referrerPolicy="no-referrer"
                className="w-full aspect-[4/3] rounded-[1.5rem] object-cover"
              />
              <div className="px-2 pt-2.5 pb-1 flex items-center justify-between text-xs font-bold text-[#3B4E63]">
                <span>Halo, {profile.name}!</span>
                <span className="inline-flex items-center gap-1 text-[#D97706] tabular-nums">
                  <Star className="h-3.5 w-3.5 fill-current" />
                  {profile.unlockedBadges.length} Lencana
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Single flat control hint line */}
      <div className="relative z-10 px-5 pb-4 text-center md:text-left md:px-12">
        <p className="inline-block text-xs sm:text-sm font-bold text-white drop-shadow-sm">
          Ketuk Mulai atau tekan Enter · 9 aktivitas seru · Suara Bahasa Indonesia · Berjalan penuh offline
        </p>
      </div>
    </div>
  );
};
