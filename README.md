# Taman Ceria — Game Belajar Anak (PWA Offline)

Aplikasi belajar anak interaktif usia 3–7 tahun berbasis **Progressive Web App (PWA)** yang bisa dipasang langsung di **Windows** (Microsoft Edge / Google Chrome) maupun HP dan dimainkan **offline** tanpa internet.

## Cara Deploy ke GitHub Pages & Pasang di Windows

1. **Push proyek ini ke repository GitHub** (misalnya `taman-ceria`).
2. Di GitHub, buka **Settings → Pages**.
3. Pada bagian **Build and deployment → Source**, pilih **GitHub Actions**.
4. Tunggu tab **Actions** selesai menjalankan workflow `Deploy Taman Ceria PWA ke GitHub Pages` (biasanya 1–2 menit).
5. Buka link HTTPS yang muncul, contoh: `https://<username>.github.io/<nama-repo>/`.
6. **Pasang di Windows**:
   - **Microsoft Edge**: klik ikon **Pasang aplikasi** di ujung kanan bilah alamat (atau menu `···` → **Aplikasi** → **Pasang situs ini sebagai aplikasi**).
   - **Google Chrome**: klik ikon **Install** di ujung kanan bilah alamat (atau menu `⋮` → **Cast, save, and share** → **Install page as app**).
   - Atau klik tombol **Pasang di Perangkat / Pasang di Windows** di dalam aplikasi.

Setelah terpasang, ikon **Taman Ceria** akan muncul di Desktop/Start Menu dan seluruh game serta kamus dapat digunakan **100% offline**.

## Menjalankan di Komputer Lokal

```bash
npm install
npm run dev
```

Untuk build produksi dengan subpath tertentu:

```bash
VITE_BASE_PATH="/nama-repo/" npm run build
```
