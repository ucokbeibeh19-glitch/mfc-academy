# Menjalankan MFC Academy

Panduan ini untuk menjalankan aplikasi web MFC Academy secara lokal atau di GitHub Codespaces.

## Prasyarat

- Node.js 20.19+ atau 22.12+.
- Yarn 1.22.x.

## Menjalankan mode development

Dari direktori root repository:

```bash
cd frontend
yarn install
yarn start
```

Setelah Vite siap, buka `http://localhost:5173`. Di GitHub Codespaces, buka port `5173` dari panel **Ports** untuk melihat aplikasi.

Perintah `yarn install` cukup dijalankan saat pertama kali menyiapkan workspace atau setelah dependency berubah. Untuk menghentikan server development, tekan `Ctrl+C` di terminal.

## Membuat build produksi

Dari direktori `frontend/`:

```bash
yarn build
```

Hasil build dibuat di `frontend/build/`. Aplikasi ini frontend-only dan tidak membutuhkan server backend atau database.

## GitHub Pages

Workflow `.github/workflows/deploy-pages.yml` membangun dan menerbitkan aplikasi ke GitHub Pages setiap kali perubahan masuk ke branch `main`. URL publik repository ini: <https://ucokbeibeh19-glitch.github.io/mfc-academy/>.

## Mencoba fitur PWA

Service worker aktif pada build produksi, bukan pada server development `yarn start`. Untuk menguji instalasi dan akses offline:

```bash
yarn build
yarn vite preview --host 0.0.0.0 --port 4173
```

Buka alamat preview melalui HTTPS (di Codespaces, forward port `4173`). PWA memerlukan secure context: HTTPS, atau `localhost` saat pengujian lokal. Pada Android, pilih **Install app** dari browser atau menu Settings aplikasi. Pada iOS, gunakan Safari **Bagikan → Tambahkan ke Layar Utama**. Saat service worker aktif, application shell dan bundle JavaScript/CSS utama disimpan untuk akses offline. Fitur yang memuat aset secara dinamis mungkin perlu dibuka sekali saat online sebelum dapat digunakan offline.

## Menjalankan pada port lain

Jika port `5173` sedang digunakan:

```bash
yarn start --port 5174
```

Kemudian buka `http://localhost:5174`.

## Data dan progres

Materi berada di `frontend/src/data/`. Progres belajar dan tema disimpan di LocalStorage browser, sehingga data progres tidak otomatis berpindah antar-browser atau perangkat. Gunakan menu **Settings** untuk mengekspor atau mengimpor backup.
