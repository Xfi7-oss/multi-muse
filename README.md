# Multi Muse — PWA

Aplikasi hub untuk beberapa Muse: chat (pribadi + grup), dashboard channel
YouTube, kuota token, anggota, dan pengaturan. Dibangun dari rekaman video
aplikasi Multi Muse (POH, Markonah, Sugeng, Tarmuji).

## Isi repo

- `index.html` — aplikasinya (satu file, hasil export dari build web)
- `manifest.json` — supaya bisa di-install sebagai aplikasi di HP
- `sw.js` — service worker, biar bisa dibuka offline
- `icon-192.png` / `icon-512.png` — ikon aplikasi

## Cara pasang di HP Android (gratis, tanpa Play Store)

1. Buka link GitHub Pages repo ini di Chrome HP.
2. Ketuk menu titik tiga → **Tambahkan ke Layar utama** / **Install aplikasi**.
3. Ikon "Multi Muse" muncul di home screen, dibuka fullscreen seperti
   aplikasi biasa.

## Cara update

1. Edit `index.html` (atau rebuild dari sumbernya lalu export lagi).
2. Naikkan versi cache di `sw.js` (mis. `multi-muse-v2`) supaya HP
   mengambil versi baru.
3. Commit + push ke branch `main` — GitHub Pages update otomatis.

## Catatan

Balasan anggota (Markonah, Sugeng, Tarmuji) di versi ini adalah simulasi
di browser, belum terhubung ke hub asli (hub.mzpoh.site).
