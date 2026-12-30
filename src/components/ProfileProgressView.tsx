import React, {useMemo, useState} from 'react';
import {ArrowLeft, Plus, Star, Trash2, Trophy} from 'lucide-react';
import {AVATAR_OPTIONS, getAvatarById, PROFILE_ACCENT_COLORS} from '../data/avatars';
import {BADGES} from '../data/badges';
import {DIFFICULTY_META, GAME_MAP} from '../data/games';
import {formatDurationCompact} from '../store/storage';
import {ChildProfile, SessionRecord} from '../types';

interface ProfileProgressViewProps {
  profiles: ChildProfile[];
  activeProfile: ChildProfile;
  sessions: SessionRecord[];
  onBack: () => void;
  onSelectProfile: (id: string) => void;
  onAddProfile: (name: string, age: number, avatarId: string, accentColor: string) => void;
  onDeleteProfile: (id: string) => void;
}

export const ProfileProgressView: React.FC<ProfileProgressViewProps> = ({
  profiles,
  activeProfile,
  sessions,
  onBack,
  onSelectProfile,
  onAddProfile,
  onDeleteProfile,
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newAge, setNewAge] = useState(5);
  const [newAvatar, setNewAvatar] = useState(AVATAR_OPTIONS[1].id);
  const [newColor, setNewColor] = useState(PROFILE_ACCENT_COLORS[0].value);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const profileSessions = useMemo(
    () =>
      sessions
        .filter((s) => s.profileId === activeProfile.id)
        .sort((a, b) => new Date(b.playedAt).getTime() - new Date(a.playedAt).getTime()),
    [sessions, activeProfile.id]
  );

  // Last 10 sessions chronological for SVG line/bar chart
  const chartSessions = useMemo(
    () => [...profileSessions].slice(0, 10).reverse(),
    [profileSessions]
  );

  const handleCreateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    onAddProfile(newName.trim(), newAge, newAvatar, newColor);
    setNewName('');
    setNewAge(5);
    setShowAddForm(false);
  };

  const avatar = getAvatarById(activeProfile.avatarId);

  return (
    <div className="min-h-screen w-full flex flex-col bg-[var(--bg-canvas)]">
      <header className="sticky top-0 z-20 flex items-center justify-between gap-3 px-4 py-3 sm:px-8 bg-[var(--surface-card)] border-b-2 border-[var(--border-soft)]">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="play-btn flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--surface-soft)] cursor-pointer"
            aria-label="Kembali"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-[var(--text-ink)]">
            Profil, Grafik & Lencana
          </h1>
        </div>
        {profiles.length < 6 && (
          <button
            type="button"
            onClick={() => setShowAddForm((v) => !v)}
            className="play-btn inline-flex items-center gap-1.5 rounded-2xl bg-[#0EA5E9] px-4 py-2.5 text-sm font-bold text-white play-btn-shadow-sky cursor-pointer whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            Tambah Anak
          </button>
        )}
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 py-6 sm:px-8 space-y-6">
        {/* Multi-Profile Selector Strip */}
        <section>
          <h2 className="font-display text-lg font-bold text-[var(--text-ink)] mb-3">
            Pilih Profil Anak ({profiles.length}/6)
          </h2>
          <div className="flex flex-wrap gap-3">
            {profiles.map((p) => {
              const av = getAvatarById(p.avatarId);
              const isActive = p.id === activeProfile.id;
              return (
                <div
                  key={p.id}
                  className={`play-card flex items-center gap-3 rounded-2xl p-3 ${
                    isActive ? 'ring-2 ring-[#0EA5E9]' : ''
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectProfile(p.id)}
                    className="flex items-center gap-3 text-left cursor-pointer"
                  >
                    <span
                      className="flex h-12 w-12 items-center justify-center rounded-xl text-2xl shrink-0"
                      style={{backgroundColor: av.bg, border: `2px solid ${av.border}`}}
                    >
                      {av.icon}
                    </span>
                    <div>
                      <div className="font-display text-base font-bold text-[var(--text-ink)] leading-tight">
                        {p.name}
                      </div>
                      <div className="text-xs font-semibold text-[var(--text-muted)] tabular-nums">
                        {p.age} thn · {p.totalStars} bintang
                      </div>
                    </div>
                  </button>
                  {profiles.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(p.id)}
                      aria-label={`Hapus profil ${p.name}`}
                      className="ml-1 rounded-xl p-1.5 text-[var(--text-muted)] hover:text-[#F43F5E] hover:bg-[#FFE4E6] cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {confirmDeleteId && (
            <div className="mt-3 flex items-center gap-3 rounded-2xl bg-[#FFF1F2] border-2 border-[#FECDD3] px-4 py-3 text-sm font-bold text-[#9F1239]">
              <span>Hapus profil ini beserta riwayatnya?</span>
              <button
                type="button"
                onClick={() => {
                  onDeleteProfile(confirmDeleteId);
                  setConfirmDeleteId(null);
                }}
                className="rounded-xl bg-[#F43F5E] px-3 py-1.5 text-white cursor-pointer"
              >
                Hapus
              </button>
              <button
                type="button"
                onClick={() => setConfirmDeleteId(null)}
                className="rounded-xl bg-white px-3 py-1.5 text-[#1F2D3D] cursor-pointer"
              >
                Batal
              </button>
            </div>
          )}

          {showAddForm && (
            <form
              onSubmit={handleCreateProfile}
              className="play-card mt-4 rounded-3xl p-5 space-y-4 animate-pop-in"
            >
              <h3 className="font-display text-lg font-bold text-[var(--text-ink)]">
                Buat Profil Anak Baru
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-extrabold text-[var(--text-muted)] mb-1.5">
                    Nama Panggilan
                  </label>
                  <input
                    type="text"
                    maxLength={20}
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="Contoh: Raka, Nadia..."
                    className="w-full rounded-2xl bg-[var(--surface-soft)] border-2 border-[var(--border-soft)] px-4 py-2.5 text-base font-bold text-[var(--text-ink)]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-extrabold text-[var(--text-muted)] mb-1.5">
                    Usia Anak ({newAge} tahun)
                  </label>
                  <div className="flex gap-2">
                    {[3, 4, 5, 6, 7].map((age) => (
                      <button
                        key={age}
                        type="button"
                        onClick={() => setNewAge(age)}
                        className={`flex-1 rounded-xl py-2.5 text-sm font-bold cursor-pointer border-2 ${
                          newAge === age
                            ? 'bg-[#0EA5E9] border-[#0284C7] text-white'
                            : 'bg-[var(--surface-soft)] border-transparent text-[var(--text-ink)]'
                        }`}
                      >
                        {age}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <div className="text-xs font-extrabold text-[var(--text-muted)] mb-1.5">
                  Pilih Avatar Hewan
                </div>
                <div className="flex flex-wrap gap-2">
                  {AVATAR_OPTIONS.map((av) => (
                    <button
                      key={av.id}
                      type="button"
                      onClick={() => setNewAvatar(av.id)}
                      className={`flex h-12 w-12 items-center justify-center rounded-2xl text-2xl cursor-pointer transition-transform ${
                        newAvatar === av.id ? 'scale-110 ring-2 ring-[#0EA5E9]' : 'opacity-80'
                      }`}
                      style={{backgroundColor: av.bg, border: `2px solid ${av.border}`}}
                      title={av.label}
                    >
                      {av.icon}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-xs font-extrabold text-[var(--text-muted)] mb-1.5">
                  Warna Tema Favorit
                </div>
                <div className="flex flex-wrap gap-2">
                  {PROFILE_ACCENT_COLORS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setNewColor(c.value)}
                      className={`h-9 w-9 rounded-full cursor-pointer ${
                        newColor === c.value ? 'ring-2 ring-offset-2 ring-[#1F2D3D]' : ''
                      }`}
                      style={{backgroundColor: c.value}}
                      title={c.label}
                    />
                  ))}
                </div>
              </div>

              <div className="flex gap-2.5">
                <button
                  type="submit"
                  className="play-btn rounded-2xl bg-[#10B981] px-6 py-2.5 text-sm font-bold text-white play-btn-shadow-emerald cursor-pointer"
                >
                  Simpan Profil
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="play-btn rounded-2xl bg-[var(--surface-soft)] px-5 py-2.5 text-sm font-bold text-[var(--text-ink)] cursor-pointer"
                >
                  Batal
                </button>
              </div>
            </form>
          )}
        </section>

        {/* Active Profile KPI Strip */}
        <section className="play-card rounded-3xl p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div
                className="flex h-16 w-16 items-center justify-center rounded-2xl text-4xl shrink-0"
                style={{backgroundColor: avatar.bg, border: `3px solid ${avatar.border}`}}
              >
                {avatar.icon}
              </div>
              <div>
                <h2 className="font-display text-2xl font-bold text-[var(--text-ink)]">
                  {activeProfile.name}
                </h2>
                <p className="text-sm font-semibold text-[var(--text-muted)] tabular-nums">
                  Usia {activeProfile.age} tahun · {profileSessions.length} sesi dimainkan · {activeProfile.exploredWords.length} kata kamus dibuka
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-5 text-center">
              <div>
                <div className="font-display text-2xl font-bold text-[#D97706] tabular-nums">
                  {activeProfile.totalStars}
                </div>
                <div className="text-xs font-bold text-[var(--text-muted)]">Bintang</div>
              </div>
              <div>
                <div className="font-display text-2xl font-bold text-[#0EA5E9] tabular-nums">
                  {activeProfile.totalPoints}
                </div>
                <div className="text-xs font-bold text-[var(--text-muted)]">Total Poin</div>
              </div>
              <div>
                <div className="font-display text-2xl font-bold text-[#EF4444] tabular-nums">
                  {activeProfile.bestStreak}
                </div>
                <div className="text-xs font-bold text-[var(--text-muted)]">Beruntun Terbaik</div>
              </div>
              <div>
                <div className="font-display text-2xl font-bold text-[#8B5CF6] tabular-nums">
                  {activeProfile.unlockedBadges.length}/{BADGES.length}
                </div>
                <div className="text-xs font-bold text-[var(--text-muted)]">Lencana</div>
              </div>
            </div>
          </div>
        </section>

        {/* Score Progression Chart (SVG) */}
        <section className="play-card rounded-3xl p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h3 className="font-display text-xl font-bold text-[var(--text-ink)]">
              Grafik Perkembangan Skor (Akurasi %)
            </h3>
            <span className="text-xs font-bold text-[var(--text-muted)]">
              {chartSessions.length} sesi terakhir
            </span>
          </div>

          {chartSessions.length === 0 ? (
            <div className="rounded-2xl bg-[var(--surface-soft)] py-10 text-center">
              <div className="text-4xl mb-2">📊</div>
              <p className="text-sm font-bold text-[var(--text-muted)]">
                Belum ada riwayat permainan. Ayo mainkan satu sesi untuk melihat grafik!
              </p>
            </div>
          ) : (
            <div className="w-full overflow-x-auto">
              <svg
                viewBox="0 0 640 220"
                className="w-full min-w-[440px] h-auto"
                role="img"
                aria-label="Grafik perkembangan akurasi skor"
              >
                {[0, 25, 50, 75, 100].map((val) => {
                  const y = 180 - (val / 100) * 145;
                  return (
                    <g key={val}>
                      <line
                        x1="44"
                        y1={y}
                        x2="620"
                        y2={y}
                        stroke="rgba(82,101,122,0.14)"
                        strokeDasharray="4 4"
                      />
                      <text
                        x="36"
                        y={y + 4}
                        textAnchor="end"
                        fontSize="11"
                        fontWeight="700"
                        fill="#64748B"
                        className="tabular-nums"
                      >
                        {val}%
                      </text>
                    </g>
                  );
                })}

                {chartSessions.map((s, idx) => {
                  const slotW = 560 / Math.max(1, chartSessions.length);
                  const barW = Math.min(44, slotW * 0.62);
                  const cx = 52 + idx * slotW + slotW / 2;
                  const pct =
                    s.totalQuestions > 0
                      ? Math.round((s.correctCount / s.totalQuestions) * 100)
                      : 0;
                  const barH = (pct / 100) * 145;
                  const color = GAME_MAP[s.gameId]?.color || '#0EA5E9';
                  return (
                    <g key={s.id}>
                      <rect
                        x={cx - barW / 2}
                        y={180 - barH}
                        width={barW}
                        height={Math.max(4, barH)}
                        rx="8"
                        fill={color}
                      />
                      <text
                        x={cx}
                        y={173 - barH}
                        textAnchor="middle"
                        fontSize="11"
                        fontWeight="700"
                        fill="#1F2D3D"
                        className="tabular-nums"
                      >
                        {pct}%
                      </text>
                      <text
                        x={cx}
                        y="200"
                        textAnchor="middle"
                        fontSize="12"
                        fill="#475569"
                      >
                        {GAME_MAP[s.gameId]?.icon || '🎮'}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          )}
        </section>

        {/* Badges Showcase */}
        <section className="play-card rounded-3xl p-5 sm:p-6">
          <div className="flex items-center gap-2 mb-4">
            <Trophy className="h-5 w-5 text-[#F59E0B]" />
            <h3 className="font-display text-xl font-bold text-[var(--text-ink)]">
              Koleksi Lencana Prestasi ({activeProfile.unlockedBadges.length}/{BADGES.length})
            </h3>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
            {BADGES.map((badge) => {
              const unlocked = activeProfile.unlockedBadges.includes(badge.id);
              return (
                <div
                  key={badge.id}
                  className={`rounded-2xl p-3 text-center border-2 ${
                    unlocked
                      ? 'bg-[#FFFDF5] border-[#F6D365]'
                      : 'bg-[var(--surface-soft)] border-transparent opacity-55 grayscale'
                  }`}
                >
                  <div className="text-3xl mb-1">{badge.icon}</div>
                  <div className="font-display text-xs font-bold text-[var(--text-ink)] leading-tight">
                    {badge.name}
                  </div>
                  <div className="mt-1 text-[10px] font-semibold text-[var(--text-muted)] leading-snug">
                    {badge.description}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* History Table */}
        <section className="play-card rounded-3xl p-5 sm:p-6">
          <h3 className="font-display text-xl font-bold text-[var(--text-ink)] mb-4">
            Riwayat Bermain Terbaru
          </h3>
          {profileSessions.length === 0 ? (
            <p className="text-sm font-semibold text-[var(--text-muted)]">
              Belum ada sesi yang tercatat.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[540px]">
                <thead>
                  <tr className="border-b-2 border-[var(--border-soft)] text-xs font-extrabold text-[var(--text-muted)]">
                    <th className="py-2.5 pr-4">Permainan</th>
                    <th className="py-2.5 pr-4">Mode & Level</th>
                    <th className="py-2.5 pr-4">Benar</th>
                    <th className="py-2.5 pr-4">Skor</th>
                    <th className="py-2.5 pr-4">Durasi</th>
                    <th className="py-2.5">Bintang</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-soft)] text-sm font-semibold">
                  {profileSessions.slice(0, 15).map((rec) => {
                    const game = GAME_MAP[rec.gameId];
                    const dateStr = new Date(rec.playedAt).toLocaleDateString('id-ID', {
                      day: 'numeric',
                      month: 'short',
                    });
                    return (
                      <tr key={rec.id}>
                        <td className="py-3 pr-4">
                          <div className="flex items-center gap-2 font-bold text-[var(--text-ink)]">
                            <span>{game?.icon}</span>
                            <span>{game?.shortTitle}</span>
                          </div>
                          <div className="text-xs text-[var(--text-muted)]">{dateStr}</div>
                        </td>
                        <td className="py-3 pr-4 text-xs font-bold text-[var(--text-muted)]">
                          {rec.mode === 'challenge'
                            ? 'Tantangan'
                            : rec.mode === 'learn'
                              ? 'Belajar'
                              : 'Latihan'}{' '}
                          ·{' '}
                          {DIFFICULTY_META[rec.difficulty].label}
                        </td>
                        <td className="py-3 pr-4 tabular-nums">
                          {rec.correctCount}/{rec.totalQuestions}
                        </td>
                        <td className="py-3 pr-4 tabular-nums">
                          {rec.scoringEnabled ? `${rec.score}/${rec.maxScore}` : 'Nonaktif'}
                        </td>
                        <td className="py-3 pr-4 tabular-nums text-[var(--text-muted)]">
                          {formatDurationCompact(rec.durationSeconds)}
                        </td>
                        <td className="py-3">
                          <span className="inline-flex items-center gap-1 font-extrabold text-[#D97706] tabular-nums">
                            <Star className="h-4 w-4 fill-current" />
                            {rec.starsEarned}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
};
