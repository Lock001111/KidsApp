import React, {useState} from 'react';
import {Download, Monitor, WifiOff, X} from 'lucide-react';
import {useOnlineStatus} from '../hooks/useOnlineStatus';
import {usePWAInstall} from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC<{className?: string}> = ({className = ''}) => {
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={`play-btn inline-flex items-center gap-2 rounded-2xl bg-[#10B981] px-4 py-2.5 text-sm font-bold text-white play-btn-shadow-emerald hover:brightness-105 cursor-pointer whitespace-nowrap shrink-0 ${className}`}
      >
        <Download className="h-4 w-4" />
        Pasang di Perangkat
      </button>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setShowGuide(true)}
        className={`play-btn inline-flex items-center gap-2 rounded-2xl bg-white border-2 border-[#D3E6DE] px-3.5 py-2 text-xs font-bold text-[#1F2D3D] hover:bg-[#EDF6F2] cursor-pointer whitespace-nowrap shrink-0 ${className}`}
      >
        {isIOS ? (
          <Download className="h-4 w-4 text-[#0EA5E9]" />
        ) : (
          <Monitor className="h-4 w-4 text-[#0EA5E9]" />
        )}
        {isIOS ? 'Pasang di iPhone/iPad' : 'Pasang di Windows'}
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="play-card w-full max-w-md rounded-3xl p-6 animate-pop-in text-left"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <h3 className="font-display text-xl font-bold text-[#1F2D3D]">
                {isIOS ? 'Pasang di iPhone / iPad' : 'Pasang Taman Ceria di Windows'}
              </h3>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Tutup panduan"
                className="rounded-xl p-1.5 text-[#52657A] hover:bg-[#EDF6F2] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {isIOS ? (
              <ol className="mt-4 space-y-2 text-sm text-[#52657A] list-decimal list-inside">
                <li>
                  Ketuk tombol <strong>Bagikan (Share)</strong> di Safari.
                </li>
                <li>
                  Gulir ke bawah lalu pilih <strong>Tambahkan ke Layar Utama</strong>.
                </li>
                <li>Buka ikon Taman Ceria kapan saja tanpa internet.</li>
              </ol>
            ) : (
              <div className="mt-4 space-y-3 text-sm text-[#52657A]">
                <div className="rounded-2xl bg-[#E0F2FE]/60 p-3.5">
                  <div className="font-extrabold text-[#0369A1] mb-1">
                    Melalui Microsoft Edge (Windows)
                  </div>
                  <ol className="space-y-1 list-decimal list-inside">
                    <li>
                      Buka alamat aplikasi (GitHub Pages <strong>https://...</strong>).
                    </li>
                    <li>
                      Klik ikon <strong>Pasang aplikasi</strong> di ujung kanan bilah alamat, atau menu{' '}
                      <strong>··· → Aplikasi → Pasang situs ini sebagai aplikasi</strong>.
                    </li>
                    <li>
                      Klik <strong>Pasang</strong> agar muncul di Desktop &amp; Start Menu.
                    </li>
                  </ol>
                </div>

                <div className="rounded-2xl bg-[#ECFDF5] p-3.5">
                  <div className="font-extrabold text-[#047857] mb-1">
                    Melalui Google Chrome (Windows)
                  </div>
                  <ol className="space-y-1 list-decimal list-inside">
                    <li>
                      Klik ikon <strong>Install Taman Ceria</strong> (gambar monitor &amp; panah) di
                      kanan bilah alamat.
                    </li>
                    <li>
                      Atau klik menu <strong>⋮ → Cast, save, and share → Install page as app</strong>.
                    </li>
                    <li>
                      Setelah terpasang, aplikasi bisa dibuka <strong>offline</strong> tanpa internet!
                    </li>
                  </ol>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="play-btn mt-5 w-full rounded-2xl bg-[#0EA5E9] py-3 text-sm font-bold text-white play-btn-shadow-sky cursor-pointer"
            >
              Mengerti
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-3 left-3 z-40 inline-flex items-center gap-2 rounded-2xl bg-[#F59E0B] px-3.5 py-2 text-xs font-bold text-white shadow-md"
    >
      <WifiOff className="h-4 w-4 shrink-0" />
      <span>Mode Offline — Tetap bisa bermain!</span>
    </div>
  );
};
