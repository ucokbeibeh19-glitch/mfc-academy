# MFC Academy: Visual Studio 2010

Portal pembelajaran interaktif berbahasa Indonesia untuk Microsoft Foundation Classes (MFC) di Visual Studio 2010. Materi final mencakup arsitektur aplikasi, UI, grafis GDI, I/O sistem, thread, jaringan, ODBC, DLL, COM/ActiveX, dan diagnostic debugging.

## Menjalankan aplikasi

Panduan lengkap tersedia di [RUNNING.md](./RUNNING.md).

```bash
cd frontend
yarn install
yarn start
```

Build produksi:

```bash
cd frontend
yarn build
```

Aplikasi adalah frontend statis React + Vite. Progres dan preferensi tema disimpan di LocalStorage; tidak ada backend yang diperlukan.

Versi publik tersedia melalui [GitHub Pages](https://ucokbeibeh19-glitch.github.io/mfc-academy/).

## Fitur pembelajaran

- Roadmap 16 bab dalam lima bagian kurikulum, materi teknis, tabel referensi, contoh C++, dan catatan praktik.
- Visual Lab mencakup class hierarchy, message routing, wizard, dialog builder, GDI, thread/socket, serta DLL module-state dan memory-leak simulators.
- 160 soal kuis dengan filter bab dan pembahasan; ujian akhir mengambil 50 soal secara acak dan melaporkan skor per bagian.
- Ujian akhir berdurasi 50 menit dengan ambang lulus 70% pada setiap bagian kurikulum.
- Cheat sheet macro, fungsi, pesan, tipe data, DLL, COM/ActiveX, dan debugging.
- Settings untuk ekspor backup ZIP, impor progres JSON, dan reset progres.
- Seluruh 16 bab tersedia; total kuis tetap 160 sesuai permintaan. Bab 11 belum memiliki kuis khusus dan Bab 14 memiliki 20 soal.
- PWA yang dapat dipasang di perangkat mobile dan menyediakan app shell offline setelah kunjungan online pertama.

Data materi berada di `frontend/src/data/`; antarmuka utama ada di `frontend/src/App.jsx`. Progres dan preferensi disimpan lokal di browser.