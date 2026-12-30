import React, {useMemo, useRef, useState} from 'react';
import {
  BarChart3,
  Download,
  Eye,
  Lock,
  ShieldCheck,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import {GAME_MAP, getScaledQuestionCounts} from '../data/games';
import {randomInt} from '../engine/questionEngine';
import {
  exportStateAsJson,
  formatDurationCompact,
  getRemainingDailySeconds,
  parseImportedState,
} from '../store/storage';
import {AppStateData, ChildProfile, GameId, ParentSettings, WeeklyReport} from '../types';

interface ParentControlModalProps {
  state: AppStateData;
  activeProfile: ChildProfile;
  weeklyReport: WeeklyReport;
  onClose: () => void;
  onUpdateSettings: (patch: Partial<ParentSettings>) => void;
  onGrantBonusMinutes: (profileId: string, minutes: number) => void;
  onResetTodayUsage: (profileId: string) => void;
  onResetProfileProgress: (profileId: string) => void;
  onImportState: (next: AppStateData) => void;
  onLaunchRecommended: (gameId: GameId) => void;
}

export const ParentControlModal: React.FC<ParentControlModalProps> = ({
  state,
  activeProfile,
  weeklyReport,
  onClose,
  onUpdateSettings,
  onGrantBonusMinutes,
  onResetTodayUsage,
  onResetProfileProgress,
  onImportState,
  onLaunchRecommended,
}) => {
  const [unlocked, setUnlocked] = useState(false);
  const [gateInput, setGateInput] = useState('');
  const [gateError, setGateError] = useState('');
  const [activeTab, setActiveTab] = useState<'report' | 'limits' | 'security'>('report');
  const [pinDraft, setPinDraft] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const mathChallenge = useMemo(() => {
    const a = randomInt(6, 12);
    const b = randomInt(4, 9);
    return {a, b, answer: a + b};
  }, []);

  const hasPin = state.settings.pinCode.length === 4;
  const remainingSec = getRemainingDailySeconds(state, activeProfile.id);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (hasPin) {
      if (gateInput.trim() === state.settings.pinCode) {
        setUnlocked(true);
        setGateError('');
      } else {
        setGateError('PIN tidak cocok. Coba lagi ya.');
      }
    } else {
      if (parseInt(gateInput.trim(), 10) === mathChallenge.answer) {
        setUnlocked(true);
        setGateError('');
      } else {
        setGateError('Jawaban belum tepat. Silakan hitung kembali.');
      }
    }
  };

  const handleExport = () => {
    const json = exportStateAsJson(state);
    const blob = new Blob([json], {type: 'application/json'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `taman-ceria-cadangan-${state.dailyUsage.dateKey}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg('Cadangan data berhasil diunduh!');
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const parsed = parseImportedState(String(reader.result || ''));
      if (!parsed) {
        setStatusMsg('File cadangan tidak valid.');
        return;
      }
      onImportState(parsed);
      setStatusMsg('Data profil berhasil dipulihkan!');
    };
    reader.readAsText(file);
  };

  const ToggleRow: React.FC<{
    label: string;
    desc: string;
    checked: boolean;
    onChange: (val: boolean) => void;
  }> = ({label, desc, checked, onChange}) => (
    <label className="flex items-center justify-between gap-4 rounded-2xl bg-[var(--surface-soft)] px-4 py-3 cursor-pointer">
      <div>
        <div className="text-sm font-extrabold text-[var(--text-ink)]">{label}</div>
        <div className="text-xs font-semibold text-[var(--text-muted)]">{desc}</div>
      </div>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-5 w-5 accent-[#0EA5E9] shrink-0 cursor-pointer"
      />
    </label>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-6">
      <div className="play-card w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-[2rem] p-5 sm:p-7 animate-pop-in">
        {/* Top bar */}
        <div className="flex items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#EDE9FE] text-[#7C3AED]">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[var(--text-ink)] leading-tight">
                Kontrol Orang Tua
              </h2>
              <p className="text-xs font-semibold text-[var(--text-muted)]">
                Profil aktif: {activeProfile.name}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup kontrol orang tua"
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--surface-soft)] text-[var(--text-ink)] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Gate */}
        {!unlocked ? (
          <form onSubmit={handleUnlock} className="rounded-3xl bg-[var(--surface-soft)] p-6 text-center max-w-md mx-auto">
            <ShieldCheck className="mx-auto h-10 w-10 text-[#7C3AED] mb-2" />
            <h3 className="font-display text-xl font-bold text-[var(--text-ink)]">
              {hasPin ? 'Masukkan PIN Orang Tua' : 'Verifikasi Orang Tua'}
            </h3>
            <p className="mt-1 text-sm font-semibold text-[var(--text-muted)]">
              {hasPin
                ? 'Masukkan 4 digit PIN yang telah diatur.'
                : `Berapa hasil ${mathChallenge.a} + ${mathChallenge.b}?`}
            </p>
            <input
              type={hasPin ? 'password' : 'number'}
              inputMode="numeric"
              autoFocus
              value={gateInput}
              onChange={(e) => setGateInput(e.target.value)}
              placeholder={hasPin ? '••••' : 'Jawaban'}
              className="mt-4 w-44 text-center rounded-2xl bg-white border-2 border-[var(--border-soft)] px-4 py-3 font-display text-2xl font-bold text-[var(--text-ink)] tabular-nums"
            />
            {gateError && (
              <p className="mt-2 text-xs font-bold text-[#E11D48]">{gateError}</p>
            )}
            <div className="mt-5 flex justify-center gap-2.5">
              <button
                type="submit"
                className="play-btn rounded-2xl bg-[#7C3AED] px-6 py-3 text-sm font-bold text-white play-btn-shadow-plum cursor-pointer"
              >
                Buka Panel
              </button>
              <button
                type="button"
                onClick={onClose}
                className="play-btn rounded-2xl bg-white px-5 py-3 text-sm font-bold text-[var(--text-ink)] cursor-pointer"
              >
                Batal
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-5">
            {/* Tabs (tanpa scroll horizontal) */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {[
                {id: 'report', label: 'Laporan 7 Hari', icon: BarChart3},
                {id: 'limits', label: 'Waktu & Kenyamanan', icon: Eye},
                {id: 'security', label: 'PIN & Cadangan', icon: ShieldCheck},
              ].map((t) => {
                const Icon = t.icon;
                const active = activeTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setActiveTab(t.id as typeof activeTab)}
                    className={`play-btn inline-flex items-center justify-center gap-2 rounded-2xl px-3 py-2.5 text-sm font-bold cursor-pointer ${
                      active
                        ? 'bg-[#0EA5E9] text-white play-btn-shadow-sky'
                        : 'bg-[var(--surface-soft)] text-[var(--text-ink)]'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {t.label}
                  </button>
                );
              })}
            </div>

            {statusMsg && (
              <div className="rounded-2xl bg-[#ECFDF5] border border-[#6EE7B7] px-4 py-2.5 text-sm font-bold text-[#065F46]">
                {statusMsg}
              </div>
            )}

            {/* TAB 1: WEEKLY REPORT & RECOMMENDATIONS */}
            {activeTab === 'report' && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="rounded-2xl bg-[var(--surface-soft)] p-3.5 text-center">
                    <div className="font-display text-2xl font-bold text-[#0EA5E9] tabular-nums">
                      {weeklyReport.sessionsCount7d}
                    </div>
                    <div className="text-xs font-bold text-[var(--text-muted)]">Sesi (7 hr)</div>
                  </div>
                  <div className="rounded-2xl bg-[var(--surface-soft)] p-3.5 text-center">
                    <div className="font-display text-2xl font-bold text-[#10B981] tabular-nums">
                      {weeklyReport.totalMinutes7d} mnt
                    </div>
                    <div className="text-xs font-bold text-[var(--text-muted)]">Durasi Belajar</div>
                  </div>
                  <div className="rounded-2xl bg-[var(--surface-soft)] p-3.5 text-center">
                    <div className="font-display text-2xl font-bold text-[#F59E0B] tabular-nums">
                      {weeklyReport.averageAccuracy7d}%
                    </div>
                    <div className="text-xs font-bold text-[var(--text-muted)]">Akurasi Rata-rata</div>
                  </div>
                  <div className="rounded-2xl bg-[var(--surface-soft)] p-3.5 text-center">
                    <div className="font-display text-2xl font-bold text-[#8B5CF6] tabular-nums">
                      {remainingSec === null ? 'Bebas' : formatDurationCompact(remainingSec)}
                    </div>
                    <div className="text-xs font-bold text-[var(--text-muted)]">Sisa Hari Ini</div>
                  </div>
                </div>

                {/* Weak-spot auto recommendation */}
                <div className="rounded-2xl bg-[#FEF9E7] border-2 border-[#F6D365] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <Sparkles className="h-5 w-5 text-[#D97706] shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs font-extrabold text-[#B45309]">
                        Saran Latihan Otomatis ({GAME_MAP[weeklyReport.recommendedGameId].shortTitle})
                      </div>
                      <p className="text-sm font-bold text-[#1F2D3D]">
                        {weeklyReport.recommendationReason}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onLaunchRecommended(weeklyReport.recommendedGameId)}
                    className="play-btn rounded-xl bg-[#F59E0B] px-4 py-2 text-xs font-bold text-white whitespace-nowrap cursor-pointer shrink-0"
                  >
                    Latih Sekarang
                  </button>
                </div>

                {/* Per-game accuracy bars */}
                <div className="space-y-2.5">
                  <div className="text-sm font-extrabold text-[var(--text-ink)]">
                    Ringkasan Akurasi per Topik
                  </div>
                  {weeklyReport.perGameStats.map((st) => (
                    <div key={st.gameId} className="flex items-center gap-3">
                      <span className="w-28 text-xs font-bold text-[var(--text-ink)] truncate">
                        {GAME_MAP[st.gameId].icon} {st.title}
                      </span>
                      <div className="flex-1 h-4 rounded-full bg-[var(--surface-soft)] overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{
                            width: `${st.sessionsCount > 0 ? Math.max(6, st.accuracy) : 0}%`,
                            backgroundColor: GAME_MAP[st.gameId].color,
                          }}
                        />
                      </div>
                      <span className="w-20 text-right text-xs font-extrabold text-[var(--text-muted)] tabular-nums">
                        {st.sessionsCount > 0 ? `${st.accuracy}% (${st.sessionsCount}x)` : 'Belum'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 2: TIME LIMITS & COMFORT MODES */}
            {activeTab === 'limits' && (
              <div className="space-y-4">
                <div>
                  <div className="text-sm font-extrabold text-[var(--text-ink)] mb-2">
                    Batas Waktu Bermain Harian
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {[10, 15, 20, 30, 45, 60, 0].map((min) => {
                      const active = state.settings.dailyLimitMinutes === min;
                      return (
                        <button
                          key={min}
                          type="button"
                          onClick={() => onUpdateSettings({dailyLimitMinutes: min})}
                          className={`play-btn rounded-xl px-4 py-2 text-sm font-bold cursor-pointer border-2 ${
                            active
                              ? 'bg-[#0EA5E9] border-[#0284C7] text-white'
                              : 'bg-[var(--surface-soft)] border-transparent text-[var(--text-ink)]'
                          }`}
                        >
                          {min === 0 ? 'Tanpa Batas' : `${min} Menit`}
                        </button>
                      );
                    })}
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onGrantBonusMinutes(activeProfile.id, 10);
                        setStatusMsg('Bonus +10 menit ditambahkan untuk hari ini.');
                      }}
                      className="play-btn rounded-xl bg-[#ECFDF5] border border-[#10B981] px-3.5 py-2 text-xs font-bold text-[#065F46] cursor-pointer"
                    >
                      + Tambah Bonus 10 Menit Hari Ini
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onResetTodayUsage(activeProfile.id);
                        setStatusMsg('Durasi bermain hari ini telah direset ke 0.');
                      }}
                      className="play-btn rounded-xl bg-[var(--surface-soft)] px-3.5 py-2 text-xs font-bold text-[var(--text-ink)] cursor-pointer"
                    >
                      Reset Durasi Hari Ini
                    </button>
                  </div>
                </div>

                <div className="space-y-2.5 pt-2 border-t border-[var(--border-soft)]">
                  <div className="text-sm font-extrabold text-[var(--text-ink)]">
                    Jumlah Soal Maksimal per Sesi (Tingkat Sulit)
                  </div>
                  <p className="text-xs font-semibold text-[var(--text-muted)]">
                    Atur jumlah soal pada tingkat Sulit. Tingkat Mudah (50%) dan Sedang (75%) otomatis menyesuaikan!
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {[15, 20, 25, 30, 40, 50].map((num) => {
                      const active = state.settings.maxQuestionsHard === num;
                      return (
                        <button
                          key={num}
                          type="button"
                          onClick={() => onUpdateSettings({maxQuestionsHard: num})}
                          className={`play-btn rounded-xl px-4 py-2 text-sm font-bold cursor-pointer border-2 tabular-nums ${
                            active
                              ? 'bg-[#10B981] border-[#059669] text-white'
                              : 'bg-[var(--surface-soft)] border-transparent text-[var(--text-ink)]'
                          }`}
                        >
                          {num} Soal
                        </button>
                      );
                    })}
                  </div>
                  {(() => {
                    const scaled = getScaledQuestionCounts(state.settings.maxQuestionsHard);
                    return (
                      <div className="text-xs font-bold text-[#0369A1] bg-[#E0F2FE] rounded-xl px-3.5 py-2 tabular-nums">
                        Otomatis: Mudah {scaled.easy} soal · Sedang {scaled.medium} soal · Sulit {scaled.hard} soal
                      </div>
                    );
                  })()}
                </div>

                <div className="space-y-2.5 pt-2 border-t border-[var(--border-soft)]">
                  <div className="text-sm font-extrabold text-[var(--text-ink)]">
                    Kenyamanan Belajar & Bahasa (Poin 3)
                  </div>
                  <ToggleRow
                    label="Pengingat Istirahat Mata (20-20-20)"
                    desc="Ajak anak mengistirahatkan mata 20 detik setiap 20 menit bermain aktif."
                    checked={state.settings.eyeBreakReminderEnabled}
                    onChange={(v) => onUpdateSettings({eyeBreakReminderEnabled: v})}
                  />
                  <ToggleRow
                    label="Mode Kontras Lembut (Rendah Silau)"
                    desc="Ubah latar menjadi krem hangat lembut yang nyaman untuk mata anak."
                    checked={state.settings.softContrastMode}
                    onChange={(v) => onUpdateSettings({softContrastMode: v})}
                  />
                  <ToggleRow
                    label="Mode Ramah Baca (Spasi Lega)"
                    desc="Gunakan huruf Lexend dengan spasi huruf dan baris lebih lebar (ramah disleksia)."
                    checked={state.settings.readingFriendlyMode}
                    onChange={(v) => onUpdateSettings({readingFriendlyMode: v})}
                  />
                  <ToggleRow
                    label="Mode Bilingual Kamus Mini (Indonesia – Inggris)"
                    desc="Tampilkan terjemahan kata Inggris dan tombol suara pengucapan bahasa Inggris."
                    checked={state.settings.bilingualDictEnabled}
                    onChange={(v) => onUpdateSettings({bilingualDictEnabled: v})}
                  />
                </div>

                <div className="space-y-2.5 pt-2 border-t border-[var(--border-soft)]">
                  <div className="text-sm font-extrabold text-[var(--text-ink)]">
                    Suara & Skor Default
                  </div>
                  <ToggleRow
                    label="Efek Suara Ceria (SFX)"
                    desc="Putar suara lonceng dan musik lembut saat menjawab."
                    checked={state.settings.sfxEnabled}
                    onChange={(v) => onUpdateSettings({sfxEnabled: v})}
                  />
                  <ToggleRow
                    label="Suara Baca Otomatis (TTS)"
                    desc="Bacakan soal, huruf, angka, dan kata secara otomatis."
                    checked={state.settings.ttsEnabled}
                    onChange={(v) => onUpdateSettings({ttsEnabled: v})}
                  />
                  <ToggleRow
                    label="Aktifkan Skor Secara Default"
                    desc="Fitur hitung skor otomatis aktif saat memulai sesi baru."
                    checked={state.settings.defaultScoringEnabled}
                    onChange={(v) => onUpdateSettings({defaultScoringEnabled: v})}
                  />
                </div>
              </div>
            )}

            {/* TAB 3: SECURITY & BACKUP */}
            {activeTab === 'security' && (
              <div className="space-y-5">
                <div className="rounded-2xl bg-[var(--surface-soft)] p-4">
                  <div className="text-sm font-extrabold text-[var(--text-ink)]">
                    PIN 4 Digit Orang Tua
                  </div>
                  <p className="text-xs font-semibold text-[var(--text-muted)] mt-0.5">
                    {hasPin
                      ? 'PIN aktif. Isi kolom di bawah untuk mengganti atau kosongkan lalu hapus.'
                      : 'Belum ada PIN. Saat ini menggunakan soal matematika sederhana.'}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={4}
                      value={pinDraft}
                      onChange={(e) => setPinDraft(e.target.value.replace(/\D/g, ''))}
                      placeholder="4 angka"
                      className="w-32 rounded-xl bg-white border-2 border-[var(--border-soft)] px-3 py-2 text-center font-display text-lg font-bold tabular-nums"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (pinDraft.length !== 4) {
                          setStatusMsg('PIN harus terdiri dari tepat 4 angka.');
                          return;
                        }
                        onUpdateSettings({pinCode: pinDraft});
                        setPinDraft('');
                        setStatusMsg('PIN Orang Tua berhasil disimpan!');
                      }}
                      className="play-btn rounded-xl bg-[#7C3AED] px-4 py-2 text-sm font-bold text-white cursor-pointer"
                    >
                      Simpan PIN
                    </button>
                    {hasPin && (
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateSettings({pinCode: ''});
                          setStatusMsg('PIN dihapus. Kembali menggunakan soal matematika.');
                        }}
                        className="play-btn rounded-xl bg-white border border-[var(--border-soft)] px-4 py-2 text-sm font-bold text-[var(--text-ink)] cursor-pointer"
                      >
                        Hapus PIN
                      </button>
                    )}
                  </div>
                </div>

                <div className="rounded-2xl bg-[var(--surface-soft)] p-4">
                  <div className="text-sm font-extrabold text-[var(--text-ink)]">
                    Cadangan & Pemulihan Data Lokal
                  </div>
                  <p className="text-xs font-semibold text-[var(--text-muted)] mt-0.5">
                    Simpan semua profil, riwayat, dan lencana ke file JSON offline.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={handleExport}
                      className="play-btn inline-flex items-center gap-2 rounded-xl bg-[#0EA5E9] px-4 py-2.5 text-sm font-bold text-white cursor-pointer"
                    >
                      <Download className="h-4 w-4" />
                      Unduh Cadangan
                    </button>
                    <button
                      type="button"
                      onClick={() => fileRef.current?.click()}
                      className="play-btn inline-flex items-center gap-2 rounded-xl bg-white border-2 border-[var(--border-soft)] px-4 py-2.5 text-sm font-bold text-[var(--text-ink)] cursor-pointer"
                    >
                      <Upload className="h-4 w-4" />
                      Pulihkan dari File
                    </button>
                    <input
                      ref={fileRef}
                      type="file"
                      accept="application/json"
                      className="hidden"
                      onChange={handleImportFile}
                    />
                  </div>
                </div>

                <div className="rounded-2xl bg-[#FFF1F2] border-2 border-[#FECDD3] p-4">
                  <div className="text-sm font-extrabold text-[#9F1239]">
                    Reset Progres {activeProfile.name}
                  </div>
                  <p className="text-xs font-semibold text-[#9F1239]/80 mt-0.5">
                    Menghapus riwayat permainan, bintang, dan lencana profil aktif ini saja.
                  </p>
                  {!confirmReset ? (
                    <button
                      type="button"
                      onClick={() => setConfirmReset(true)}
                      className="mt-3 rounded-xl bg-white border border-[#FDA4AF] px-4 py-2 text-xs font-bold text-[#E11D48] cursor-pointer"
                    >
                      Reset Progres Anak Ini
                    </button>
                  ) : (
                    <div className="mt-3 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onResetProfileProgress(activeProfile.id);
                          setConfirmReset(false);
                          setStatusMsg(`Progres ${activeProfile.name} telah direset.`);
                        }}
                        className="rounded-xl bg-[#F43F5E] px-4 py-2 text-xs font-bold text-white cursor-pointer"
                      >
                        Ya, Reset Sekarang
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmReset(false)}
                        className="rounded-xl bg-white px-4 py-2 text-xs font-bold text-[#1F2D3D] cursor-pointer"
                      >
                        Batal
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
