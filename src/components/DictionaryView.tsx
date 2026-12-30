import React, {useMemo, useState} from 'react';
import {ArrowLeft, ChevronDown, ChevronUp, Hash, Heart, LayoutGrid, MessageSquareText, Search, Volume2, X} from 'lucide-react';
import {DICT_CATEGORIES, DICT_CATEGORY_MAP, DICTIONARY_ENTRIES} from '../data/dictionary';
import {playSfxTap, speakText} from '../engine/audio';
import {ALPHABET} from '../engine/questionEngine';
import {ChildProfile, DictCategory, DictionaryEntry, ParentSettings} from '../types';
import {WordIcon} from './WordIcon';

const PAGE_SIZE = 48;

interface DictionaryViewProps {
  profile: ChildProfile;
  settings: ParentSettings;
  onBack: () => void;
  onToggleFavorite: (wordId: string) => void;
  onMarkExplored: (wordId: string) => void;
  onToggleBilingual: () => void;
}

export const DictionaryView: React.FC<DictionaryViewProps> = ({
  profile,
  settings,
  onBack,
  onToggleFavorite,
  onMarkExplored,
  onToggleBilingual,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'fav' | DictCategory>('all');
  const [selectedLetter, setSelectedLetter] = useState<string>('ALL');
  const [search, setSearch] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [showLetterCounts, setShowLetterCounts] = useState(false);
  const [showCategories, setShowCategories] = useState(false);
  const [activeEntry, setActiveEntry] = useState<DictionaryEntry | null>(null);

  const resetBatch = () => setVisibleCount(PAGE_SIZE);

  // Hitung jumlah kata per huruf awal A–Z (sesuai filter kategori jika aktif)
  const letterCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const ch of ALPHABET) map[ch] = 0;
    for (const entry of DICTIONARY_ENTRIES) {
      if (selectedCategory === 'fav' && !profile.favoriteWordIds.includes(entry.id)) continue;
      if (
        selectedCategory !== 'all' &&
        selectedCategory !== 'fav' &&
        entry.category !== selectedCategory
      ) {
        continue;
      }
      const ch = entry.word[0]?.toUpperCase();
      if (ch && ch in map) map[ch] += 1;
    }
    return map;
  }, [selectedCategory, profile.favoriteWordIds]);

  const categoryCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const e of DICTIONARY_ENTRIES) {
      map[e.category] = (map[e.category] || 0) + 1;
    }
    return map;
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return DICTIONARY_ENTRIES.filter((entry) => {
      if (selectedCategory === 'fav' && !profile.favoriteWordIds.includes(entry.id)) {
        return false;
      }
      if (
        selectedCategory !== 'all' &&
        selectedCategory !== 'fav' &&
        entry.category !== selectedCategory
      ) {
        return false;
      }
      if (selectedLetter !== 'ALL' && entry.word[0]?.toUpperCase() !== selectedLetter) {
        return false;
      }
      if (!q) return true;
      return (
        entry.word.toLowerCase().includes(q) ||
        entry.en.toLowerCase().includes(q) ||
        entry.syllables.toLowerCase().includes(q)
      );
    }).sort((a, b) => a.word.localeCompare(b.word, 'id'));
  }, [selectedCategory, selectedLetter, search, profile.favoriteWordIds]);

  // Saat memilih abjad spesifik, kategori spesifik, atau pencarian → tampilkan SEMUA kata tanpa dipotong
  const isUnfilteredAll =
    selectedCategory === 'all' && selectedLetter === 'ALL' && search.trim() === '';
  const visibleEntries = useMemo(
    () => (isUnfilteredAll ? filtered.slice(0, visibleCount) : filtered),
    [isUnfilteredAll, filtered, visibleCount]
  );
  const remainingCount = Math.max(0, filtered.length - visibleEntries.length);

  const handleOpenCard = (entry: DictionaryEntry) => {
    playSfxTap(settings.sfxEnabled);
    setActiveEntry(entry);
    onMarkExplored(entry.id);
    speakText(entry.word, settings.ttsEnabled, 'id-ID');
  };

  const handleClearFilters = () => {
    setSelectedCategory('all');
    setSelectedLetter('ALL');
    setSearch('');
    resetBatch();
  };

  const totalForCurrentCategory = useMemo(
    () => Object.values(letterCounts).reduce((sum, n) => sum + n, 0),
    [letterCounts]
  );

  return (
    <div className="min-h-screen w-full flex flex-col bg-[var(--bg-canvas)]">
      {/* Header */}
      <header className="sticky top-0 z-20 flex items-center justify-between gap-3 px-4 py-3 sm:px-8 bg-[var(--surface-card)] border-b-2 border-[var(--border-soft)]">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="play-btn flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--surface-soft)] cursor-pointer shrink-0"
            aria-label="Kembali"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="font-display text-lg sm:text-2xl font-bold text-[var(--text-ink)] leading-tight">
              Kamus Mini Bergambar
            </h1>
            <p className="text-xs font-semibold text-[var(--text-muted)] tabular-nums">
              {DICTIONARY_ENTRIES.length} kosakata offline · {profile.exploredWords.length} sudah dibuka
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onToggleBilingual}
          className={`play-btn rounded-2xl px-3.5 py-2 text-xs font-extrabold border-2 cursor-pointer whitespace-nowrap ${
            settings.bilingualDictEnabled
              ? 'bg-[#EDE9FE] border-[#8B5CF6] text-[#6D28D9]'
              : 'bg-[var(--surface-soft)] border-transparent text-[var(--text-muted)]'
          }`}
        >
          {settings.bilingualDictEnabled ? 'ID + EN Aktif' : 'Hanya ID'}
        </button>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 py-5 sm:px-8 sm:py-6">
        {/* Search Bar */}
        <div className="relative mb-3.5">
          <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-[var(--text-muted)]" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              resetBatch();
            }}
            placeholder={
              settings.bilingualDictEnabled
                ? 'Cari kata Indonesia atau Inggris (mis. Kucing, Planet, Apple)...'
                : 'Cari dari 1.071 kata (mis. Kucing, Planet, Pelangi)...'
            }
            className="w-full rounded-2xl bg-[var(--surface-card)] border-2 border-[var(--border-soft)] pl-12 pr-4 py-3.5 text-base font-semibold text-[var(--text-ink)] placeholder:text-[var(--text-muted)]/70"
          />
        </div>

        {/* A–Z Letter Filter Grid (tanpa scroll horizontal) */}
        <div
          aria-label="Filter huruf awal"
          className="mb-3 rounded-2xl bg-[var(--surface-card)] border-2 border-[var(--border-soft)] p-3 space-y-2.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setSelectedLetter('ALL');
                  resetBatch();
                }}
                className={`play-btn rounded-xl px-3 py-1.5 text-xs font-extrabold cursor-pointer border-2 tabular-nums ${
                  selectedLetter === 'ALL'
                    ? 'bg-[#7C3AED] border-[#6D28D9] text-white'
                    : 'bg-[var(--surface-soft)] border-transparent text-[var(--text-ink)] hover:border-[#A78BFA]'
                }`}
              >
                {showLetterCounts ? `Semua (${totalForCurrentCategory})` : 'Semua Huruf'}
              </button>
              <button
                type="button"
                onClick={() => setShowLetterCounts((v) => !v)}
                aria-pressed={showLetterCounts}
                title={showLetterCounts ? 'Sembunyikan jumlah kata per abjad' : 'Tampilkan jumlah kata per abjad'}
                className={`play-btn inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-extrabold cursor-pointer border-2 ${
                  showLetterCounts
                    ? 'bg-[#E0F2FE] border-[#0EA5E9] text-[#0369A1]'
                    : 'bg-[var(--surface-soft)] border-transparent text-[var(--text-muted)]'
                }`}
              >
                <Hash className="h-3.5 w-3.5" />
                <span>{showLetterCounts ? 'Sembunyikan Jumlah' : 'Tampilkan Jumlah'}</span>
              </button>
            </div>
            {selectedLetter !== 'ALL' && (
              <span className="text-xs font-extrabold text-[#6D28D9]">
                Huruf aktif: {selectedLetter}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {ALPHABET.map((ch) => {
              const active = selectedLetter === ch;
              const count = letterCounts[ch] || 0;
              return (
                <button
                  key={ch}
                  type="button"
                  onClick={() => {
                    setSelectedLetter(ch);
                  }}
                  className={`play-btn inline-flex items-center justify-center gap-1 rounded-xl min-w-[38px] px-2 py-1.5 font-display text-sm font-bold cursor-pointer border-2 tabular-nums ${
                    active
                      ? 'bg-[#7C3AED] border-[#6D28D9] text-white'
                      : count === 0
                        ? 'bg-[var(--surface-soft)] border-transparent text-[var(--text-muted)] opacity-45'
                        : 'bg-[var(--surface-soft)] border-transparent text-[var(--text-ink)] hover:border-[#A78BFA] hover:bg-[#F5F3FF]'
                  }`}
                >
                  <span>{ch}</span>
                  {showLetterCounts && (
                    <span className={`text-[11px] font-bold ${active ? 'text-white/90' : 'text-[var(--text-muted)]'}`}>
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Category Filter Panel (tanpa scroll horizontal — tombol expand + grid rapi) */}
        <div className="mb-3 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('all');
                resetBatch();
              }}
              className={`play-btn rounded-2xl px-4 py-2 text-sm font-bold cursor-pointer border-2 tabular-nums ${
                selectedCategory === 'all'
                  ? 'bg-[#0EA5E9] border-[#0284C7] text-white'
                  : 'bg-[var(--surface-card)] border-[var(--border-soft)] text-[var(--text-ink)]'
              }`}
            >
              Semua ({DICTIONARY_ENTRIES.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('fav');
                resetBatch();
              }}
              className={`play-btn inline-flex items-center gap-1.5 rounded-2xl px-4 py-2 text-sm font-bold cursor-pointer border-2 tabular-nums ${
                selectedCategory === 'fav'
                  ? 'bg-[#F43F5E] border-[#E11D48] text-white'
                  : 'bg-[var(--surface-card)] border-[var(--border-soft)] text-[var(--text-ink)]'
              }`}
            >
              <Heart className="h-4 w-4" />
              Favorit ({profile.favoriteWordIds.length})
            </button>
            <button
              type="button"
              onClick={() => setShowCategories((v) => !v)}
              aria-expanded={showCategories}
              className={`play-btn inline-flex items-center gap-1.5 rounded-2xl px-4 py-2 text-sm font-bold cursor-pointer border-2 ${
                showCategories || (selectedCategory !== 'all' && selectedCategory !== 'fav')
                  ? 'bg-[#FEF3C7] border-[#F59E0B] text-[#92400E]'
                  : 'bg-[var(--surface-card)] border-[var(--border-soft)] text-[var(--text-ink)]'
              }`}
            >
              <LayoutGrid className="h-4 w-4" />
              <span>
                {selectedCategory !== 'all' && selectedCategory !== 'fav'
                  ? `Kategori: ${DICT_CATEGORY_MAP[selectedCategory].label}`
                  : `Pilih Kategori (${DICT_CATEGORIES.length})`}
              </span>
              {showCategories ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </button>
          </div>

          {showCategories && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2 rounded-2xl bg-[var(--surface-card)] border-2 border-[var(--border-soft)] p-3 animate-pop-in">
              {DICT_CATEGORIES.map((cat) => {
                const active = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setSelectedCategory(cat.id);
                      setShowCategories(false);
                      resetBatch();
                    }}
                    className={`play-btn flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold cursor-pointer border-2 text-left ${
                      active ? '' : 'bg-[var(--surface-soft)] border-transparent text-[var(--text-ink)] hover:border-[#7DD3FC]'
                    }`}
                    style={active ? {backgroundColor: cat.bg, borderColor: cat.accent, color: cat.accent} : undefined}
                  >
                    <span className="text-base shrink-0">{cat.icon}</span>
                    <span className="truncate flex-1">{cat.label}</span>
                    <span className="text-[11px] opacity-70 tabular-nums shrink-0">{categoryCounts[cat.id] || 0}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Live Result Summary */}
        <div className="mb-3 flex items-center justify-between gap-3 text-xs font-bold text-[var(--text-muted)]">
          <span className="tabular-nums">
            Menampilkan {visibleEntries.length} dari {filtered.length} kata
            {selectedLetter !== 'ALL' ? ` · Huruf ${selectedLetter} (semua ditampilkan)` : ''}
          </span>
          {(selectedCategory !== 'all' || selectedLetter !== 'ALL' || search.trim() !== '') && (
            <button
              type="button"
              onClick={handleClearFilters}
              className="text-[#0284C7] hover:underline cursor-pointer"
            >
              Reset filter
            </button>
          )}
        </div>

        {/* Cards Grid */}
        {visibleEntries.length === 0 ? (
          <div className="play-card rounded-3xl p-10 text-center">
            <div className="text-5xl mb-3">🔍</div>
            <p className="font-display text-xl font-bold text-[var(--text-ink)]">
              Belum ada kata yang cocok
            </p>
            <p className="mt-1 text-sm font-semibold text-[var(--text-muted)]">
              Coba kata pencarian lain, huruf lain, atau tekan tombol Reset filter.
            </p>
            <button
              type="button"
              onClick={handleClearFilters}
              className="play-btn mt-4 rounded-2xl bg-[#0EA5E9] px-5 py-2.5 text-sm font-bold text-white play-btn-shadow-sky cursor-pointer"
            >
              Tampilkan Semua Kata
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
              {visibleEntries.map((entry) => {
                const cat = DICT_CATEGORY_MAP[entry.category];
                const isFav = profile.favoriteWordIds.includes(entry.id);
                const isSeen = profile.exploredWords.includes(entry.id);
                return (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => handleOpenCard(entry)}
                    className="play-card play-card-interactive relative rounded-3xl p-3.5 text-center flex flex-col items-center cursor-pointer"
                  >
                    {isFav && (
                      <span className="absolute right-2.5 top-2.5 text-[#F43F5E]" aria-label="Favorit">
                        <Heart className="h-4 w-4 fill-current" />
                      </span>
                    )}
                    {(() => {
                      const isNum = entry.id.startsWith('num_');
                      return (
                        <div
                          className={`flex h-20 w-20 items-center justify-center rounded-2xl ${
                            isNum ? 'border-2' : ''
                          }`}
                          style={{
                            backgroundColor: cat.bg,
                            borderColor: isNum ? cat.accent : undefined,
                          }}
                        >
                          <WordIcon
                            id={entry.id}
                            word={entry.word}
                            fallbackIcon={entry.icon}
                            size={58}
                            numColor={isNum ? cat.accent : undefined}
                          />
                        </div>
                      );
                    })()}
                    <div className="mt-2.5 font-display text-lg font-bold text-[var(--text-ink)] leading-tight">
                      {entry.word}
                    </div>
                    <div className="text-xs font-bold text-[var(--text-muted)]">
                      {entry.syllables}
                    </div>
                    {settings.bilingualDictEnabled && (
                      <div className="mt-0.5 text-xs font-extrabold text-[#7C3AED]">
                        {entry.en}
                      </div>
                    )}
                    {isSeen && (
                      <span className="mt-1 text-[11px] font-bold text-[#10B981]">Sudah dibuka</span>
                    )}
                  </button>
                );
              })}
            </div>

            {isUnfilteredAll && remainingCount > 0 && (
              <div className="mt-7 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                  className="play-btn inline-flex items-center gap-2 rounded-2xl bg-[#0EA5E9] px-7 py-3.5 font-display text-base font-bold text-white play-btn-shadow-sky cursor-pointer tabular-nums"
                >
                  <ChevronDown className="h-5 w-5" />
                  Tampilkan {Math.min(PAGE_SIZE, remainingCount)} Berikutnya
                </button>
                <button
                  type="button"
                  onClick={() => setVisibleCount(filtered.length)}
                  className="play-btn inline-flex items-center gap-2 rounded-2xl bg-white border-2 border-[#D3E6DE] px-6 py-3.5 font-display text-base font-bold text-[#1F2D3D] cursor-pointer tabular-nums"
                >
                  Tampilkan Semua ({filtered.length})
                </button>
              </div>
            )}
          </>
        )}
      </main>

      {/* Word Detail Modal with SEPARATED Word & Sentence Audio Buttons */}
      {activeEntry && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
          onClick={() => setActiveEntry(null)}
        >
          <div
            className="play-card w-full max-w-md rounded-[2rem] p-6 animate-pop-in text-center max-h-[92vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-[var(--text-muted)]">
                {DICT_CATEGORY_MAP[activeEntry.category].label}
                {settings.bilingualDictEnabled ? ` · ${DICT_CATEGORY_MAP[activeEntry.category].en}` : ''}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onToggleFavorite(activeEntry.id)}
                  aria-label="Simpan ke favorit"
                  className={`flex h-10 w-10 items-center justify-center rounded-xl cursor-pointer ${
                    profile.favoriteWordIds.includes(activeEntry.id)
                      ? 'bg-[#FFE4E6] text-[#F43F5E]'
                      : 'bg-[var(--surface-soft)] text-[var(--text-muted)]'
                  }`}
                >
                  <Heart
                    className={`h-5 w-5 ${
                      profile.favoriteWordIds.includes(activeEntry.id) ? 'fill-current' : ''
                    }`}
                  />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveEntry(null)}
                  aria-label="Tutup kartu kata"
                  className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--surface-soft)] text-[var(--text-muted)] cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {(() => {
              const cat = DICT_CATEGORY_MAP[activeEntry.category];
              const isNum = activeEntry.id.startsWith('num_');
              return (
                <button
                  type="button"
                  onClick={() => speakText(activeEntry.word, true, 'id-ID', {rate: 0.78})}
                  title="Tekan gambar untuk mendengar kata"
                  className={`play-btn mx-auto mt-3 flex h-32 w-32 items-center justify-center rounded-3xl cursor-pointer relative ${
                    isNum ? 'border-4' : ''
                  }`}
                  style={{
                    backgroundColor: cat.bg,
                    borderColor: isNum ? cat.accent : undefined,
                  }}
                >
                  <WordIcon
                    id={activeEntry.id}
                    word={activeEntry.word}
                    fallbackIcon={activeEntry.icon}
                    size={90}
                    numColor={isNum ? cat.accent : undefined}
                  />
                  <span className="absolute bottom-1.5 right-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-white/90 text-[#0284C7] shadow-sm">
                    <Volume2 className="h-3.5 w-3.5" />
                  </span>
                </button>
              );
            })()}

            <h2 className="mt-4 font-display text-4xl font-bold text-[var(--text-ink)]">
              {activeEntry.word}
            </h2>
            <p className="text-base font-bold text-[var(--text-muted)]">
              Suku kata: <span className="text-[var(--text-ink)]">{activeEntry.syllables}</span>
            </p>

            {/* Tombol suara khusus Kata (ID) */}
            <div className="mt-3 flex justify-center">
              <button
                type="button"
                onClick={() => speakText(activeEntry.word, true, 'id-ID')}
                className="play-btn inline-flex items-center justify-center gap-2 rounded-2xl bg-[#0EA5E9] px-5 py-2.5 text-sm font-bold text-white play-btn-shadow-sky cursor-pointer"
              >
                <Volume2 className="h-4 w-4" />
                Dengar Kata
              </button>
            </div>

            {/* Contoh kalimat Indonesia + tombol suara terpisah */}
            <div className="mt-4 rounded-2xl bg-[var(--surface-soft)] px-4 py-3 text-center">
              <div className="text-xs font-extrabold text-[var(--text-muted)] mb-1">
                Contoh Kalimat
              </div>
              <p className="text-sm font-semibold text-[var(--text-ink)]">
                "{activeEntry.exampleId}"
              </p>
              <button
                type="button"
                onClick={() => speakText(activeEntry.exampleId, true, 'id-ID')}
                className="play-btn mt-2.5 inline-flex items-center justify-center gap-1.5 rounded-xl bg-white border-2 border-[#D3E6DE] px-4 py-2 text-xs font-extrabold text-[#0284C7] hover:bg-[#E0F2FE] cursor-pointer"
              >
                <MessageSquareText className="h-4 w-4" />
                Dengar Kalimat
              </button>
            </div>

            {/* Mode Bilingual Opsional (Inggris) dengan tombol Kata & Kalimat terpisah */}
            {settings.bilingualDictEnabled && (
              <div className="mt-4 rounded-2xl bg-[#F6F2FF] border border-[#DDD0FB] px-4 py-3">
                <div className="text-xs font-extrabold text-[#6D28D9]">Bahasa Inggris</div>
                <div className="font-display text-2xl font-bold text-[#4C1D95]">{activeEntry.en}</div>
                <p className="mt-1 text-xs font-semibold text-[#5B21B6]">
                  "{activeEntry.exampleEn}"
                </p>
                <div className="mt-3 flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => speakText(activeEntry.en, true, 'en-US')}
                    className="play-btn flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#8B5CF6] py-2.5 text-xs font-bold text-white play-btn-shadow-plum cursor-pointer"
                  >
                    <Volume2 className="h-4 w-4" />
                    Kata (EN)
                  </button>
                  <button
                    type="button"
                    onClick={() => speakText(activeEntry.exampleEn, true, 'en-US')}
                    className="play-btn flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-white border-2 border-[#DDD0FB] py-2.5 text-xs font-extrabold text-[#6D28D9] cursor-pointer"
                  >
                    <MessageSquareText className="h-4 w-4" />
                    Kalimat (EN)
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
