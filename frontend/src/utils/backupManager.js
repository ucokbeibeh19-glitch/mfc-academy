import JSZip from "jszip";
import { CURRICULUM_PARTS, ALL_CHAPTERS_META } from "@/data/curriculumIndex";
import { ALL_CHAPTER_CONTENT } from "@/data/contentResolver";
import { CLASS_HIERARCHY_NODES } from "@/data/classHierarchy";
import { CHEAT_SHEET_ENTRIES } from "@/data/cheatSheet";

const PROGRESS_KEY = "mfc-academy-progress";
const THEME_KEY = "mfc-academy-theme";

const PROJECT_GUIDE_MD = `# MFC Visual Studio 2010 Academy — Panduan Proyek

Backup ini berisi seluruh DATA kurikulum (bukan kode sumber komponen React) dari aplikasi
"MFC Visual Studio 2010 Interactive Learning Hub", beserta progres belajar Anda.

## Struktur Folder Sumber (saat dilanjutkan di GitHub Codespaces)

\`\`\`
src/
  data/
    curriculumIndex.js      -> Metadata navigasi 16 Bab / 5 Bagian
    part1_foundation.js     -> Konten lengkap Bab 1-4 (SIAP)
    part2_ui.js              -> Silabus Bab 5-8 (placeholder)
    part3_gdi.js             -> Silabus Bab 9-11 (placeholder)
    part4_system.js          -> Silabus Bab 12-14 (placeholder)
    part5_advanced.js        -> Silabus Bab 15-16 (placeholder)
    quizzes_part1.js         -> 40 soal kuis Bab 1-4
    classHierarchy.js        -> Data simulator Class Hierarchy Explorer
    cheatSheet.js             -> Data kamus referensi MSDN
    messageMapScenarios.js   -> Skenario simulator Message Map Tracer
    wizardSteps.js            -> Data simulator VS2010 Project Wizard
  contexts/
    ThemeContext.jsx
    ProgressContext.jsx
  components/
    ... komponen UI (HeaderBar, SidebarTreeNav, DocumentationReaderView, dst.)
\`\`\`

## Melanjutkan Pengembangan

1. Clone/pindahkan folder proyek ke GitHub Codespaces atau lingkungan lokal Anda.
2. Jalankan \`yarn install\` lalu \`yarn start\`.
3. Isi konten teknis Bab 5-16 dengan mengikuti pola objek yang identik dengan
   \`part1_foundation.js\` (lihat field \`subChapters\`, tiap subbab berisi blocks:
   paragraph, table, code, callout).
4. File \`curriculum-data-backup.json\` di dalam zip ini adalah dump JSON lengkap
   seluruh data (kurikulum, hierarki kelas, cheat sheet) untuk referensi/migrasi cepat.
5. File \`learning-progress-backup.json\` berisi progres LocalStorage Anda — bisa
   di-import kembali lewat menu Settings > Import Backup JSON.

Dibuat otomatis oleh aplikasi MFC Visual Studio 2010 Academy.
`;

export function getProgressSnapshot() {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function downloadFullBackup() {
  const zip = new JSZip();

  const curriculumDataDump = {
    curriculumParts: CURRICULUM_PARTS,
    allChaptersMeta: ALL_CHAPTERS_META,
    chapterContent: ALL_CHAPTER_CONTENT,
    classHierarchy: CLASS_HIERARCHY_NODES,
    cheatSheet: CHEAT_SHEET_ENTRIES,
    exportedAt: new Date().toISOString(),
  };

  const progressSnapshot = {
    progress: getProgressSnapshot(),
    theme: (() => {
      try {
        return localStorage.getItem(THEME_KEY);
      } catch {
        return null;
      }
    })(),
    exportedAt: new Date().toISOString(),
  };

  zip.file("curriculum-data-backup.json", JSON.stringify(curriculumDataDump, null, 2));
  zip.file("learning-progress-backup.json", JSON.stringify(progressSnapshot, null, 2));
  zip.file("PROJECT_STRUCTURE_GUIDE.md", PROJECT_GUIDE_MD);

  const blob = await zip.generateAsync({ type: "blob" });
  triggerBlobDownload(blob, `mfc-academy-backup-${Date.now()}.zip`);
}

export function downloadProgressJsonOnly() {
  const snapshot = {
    progress: getProgressSnapshot(),
    exportedAt: new Date().toISOString(),
  };
  const blob = new Blob([JSON.stringify(snapshot, null, 2)], {
    type: "application/json",
  });
  triggerBlobDownload(blob, `mfc-academy-progress-${Date.now()}.json`);
}

function triggerBlobDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function importProgressFromFile(file, onSuccess, onError) {
  const reader = new FileReader();
  reader.onload = (event) => {
    try {
      const parsed = JSON.parse(event.target.result);
      const progressData = parsed.progress || parsed;
      if (!progressData || typeof progressData !== "object") {
        throw new Error("Format file backup tidak valid.");
      }
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(progressData));
      onSuccess?.(progressData);
    } catch (err) {
      onError?.(err);
    }
  };
  reader.onerror = () => onError?.(new Error("Gagal membaca file."));
  reader.readAsText(file);
}

export function resetAllProgress() {
  localStorage.removeItem(PROGRESS_KEY);
}
