# MFC Academy Frontend

Frontend React + Vite untuk portal pembelajaran MFC Visual Studio 2010. Materi, simulator, kuis, ujian sertifikasi, backup, dan state progres berjalan di sisi klien.

```bash
yarn install
yarn start
```

Server development tersedia di `http://localhost:5173`. Build produksi dibuat ke folder `build/` dengan:

```bash
yarn build
```

Lihat [panduan menjalankan proyek](../RUNNING.md) untuk prasyarat, GitHub Codespaces, dan port alternatif.

Konten kurikulum, data lab, cheat sheet, dan kuis berada di `src/data/`. Kuis dibagi ke lima modul data dengan total 160 soal. Ujian sertifikasi mengambil 10 soal dari setiap bagian (50 menit; ambang lulus 70% per bagian). Lihat [README proyek](../README.md) untuk ringkasan fitur.

Seluruh 16 bab tersedia. Bank berisi 160 kuis; Bab 11 tidak memiliki kuis khusus dan Bab 14 memiliki 20 soal.

PWA dapat diuji dengan build produksi; lihat [panduan menjalankan proyek](../RUNNING.md) untuk perintah preview, instalasi mobile, dan prasyarat HTTPS.
