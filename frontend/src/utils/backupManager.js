import { CURRICULUM_PARTS, ALL_CHAPTERS_META } from "@/data/curriculumIndex";
import { ALL_CHAPTER_CONTENT } from "@/data/contentResolver";
import { CLASS_HIERARCHY_NODES } from "@/data/classHierarchy";
import { CHEAT_SHEET_CATEGORIES, CHEAT_SHEET_ENTRIES } from "@/data/cheatSheet";
import { TRACER_SCENARIOS } from "@/data/messageMapScenarios";
import { WIZARD_STEPS, GENERATED_FILES_EXPLANATION } from "@/data/wizardSteps";
import { QUIZZES_PART1 } from "@/data/quizzes_part1";
import { QUIZZES_PART2 } from "@/data/quizzes_part2";
import { QUIZZES_PART3 } from "@/data/quizzes_part3";
import { QUIZZES_PART4 } from "@/data/quizzes_part4";
import { QUIZZES_PART5 } from "@/data/quizzes_part5";
import {
  migrateLegacyProgress,
  PROGRESS_SCHEMA_KEY,
  PROGRESS_SCHEMA_VERSION,
} from "@/utils/progressMigration";

const PROGRESS_KEY = "mfc-academy-progress";
const THEME_KEY = "mfc-academy-theme";

const PROJECT_GUIDE_MD = `# MFC Visual Studio 2010 Academy: Panduan Proyek

Backup ini berisi seluruh DATA kurikulum (bukan kode sumber komponen React) dari aplikasi
"MFC Visual Studio 2010 Interactive Learning Hub", beserta progres belajar Anda.

## Struktur Folder Sumber (saat dilanjutkan di GitHub Codespaces)

\`\`\`
src/
  data/
    curriculumIndex.js      -> Metadata navigasi 16 Bab / 5 Bagian
    part1_foundation.js     -> Konten lengkap Bab 1-4 (SIAP)
    part2_ui.js              -> Konten lengkap Bab 5-8 (SIAP)
    part3_gdi.js             -> Konten lengkap Bab 9-11 (GDI, bitmap, GDI+)
    part4_system.js          -> Konten lengkap Bab 12-14 (ODBC menjadi subbab Bab 14)
    part5_advanced.js        -> Konten lengkap Bab 15-16 (DLL, COM/ActiveX, debugging)
    quizzes_part1.js         -> 40 soal kuis Bab 1-4
    quizzes_part2.js         -> 40 soal kuis Bab 5-8
    quizzes_part3.js         -> 20 soal kuis Bab 9-10
    quizzes_part4.js         -> 40 soal kuis Bab 12-14
    quizzes_part5.js         -> 20 soal kuis Bab 15-16
    classHierarchy.js        -> Data simulator Class Hierarchy Explorer
    cheatSheet.js             -> Data kamus referensi MSDN
    messageMapScenarios.js   -> Skenario simulator Message Map Tracer
    wizardSteps.js            -> Data simulator VS2010 Project Wizard
    contentResolver.js       -> Penggabung konten per bagian
  contexts/
    ThemeContext.jsx
    ProgressContext.jsx
  components/
    ... komponen UI (HeaderBar, SidebarTreeNav, DocumentationReaderView, dst.)
\`\`\`

## Melanjutkan Pengembangan

1. Clone/pindahkan folder proyek ke GitHub Codespaces atau lingkungan lokal Anda.
2. Jalankan \`yarn install\` lalu \`yarn start\`.
3. Bab 1-16 sudah memiliki materi. Setiap subbab menggunakan field \`subChapters\` dengan
   blocks paragraph, table, code, dan callout.
4. File \`curriculum-data-backup.json\` di dalam zip ini adalah dump JSON lengkap
   seluruh data (kurikulum Bab 1-16, hierarki kelas, cheat sheet, dan 160 kuis)
   untuk referensi/migrasi cepat.
5. File \`learning-progress-backup.json\` berisi progres LocalStorage Anda bisa
   di-import kembali lewat menu Settings > Import Backup JSON.

Dibuat otomatis oleh aplikasi MFC Visual Studio 2010 Academy.
`;

export function getProgressSnapshot() {
  const raw = localStorage.getItem(PROGRESS_KEY);
  return raw ? JSON.parse(raw) : null;
}

export async function downloadFullBackup() {
  const { default: JSZip } = await import("jszip");
  const zip = new JSZip();

  const curriculumDataDump = {
    curriculumParts: CURRICULUM_PARTS,
    allChaptersMeta: ALL_CHAPTERS_META,
    chapterContent: ALL_CHAPTER_CONTENT,
    classHierarchy: CLASS_HIERARCHY_NODES,
    cheatSheetCategories: CHEAT_SHEET_CATEGORIES,
    cheatSheet: CHEAT_SHEET_ENTRIES,
    tracerScenarios: TRACER_SCENARIOS,
    wizardSteps: WIZARD_STEPS,
    generatedFilesExplanation: GENERATED_FILES_EXPLANATION,
    quizzesPart1: QUIZZES_PART1,
    quizzesPart2: QUIZZES_PART2,
    quizzesPart3: QUIZZES_PART3,
    quizzesPart4: QUIZZES_PART4,
    quizzesPart5: QUIZZES_PART5,
    progressSchemaVersion: PROGRESS_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
  };

  const progressSnapshot = {
    progress: getProgressSnapshot(),
    theme: localStorage.getItem(THEME_KEY),
    progressSchemaVersion: PROGRESS_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
  };

  zip.file("curriculum-data-backup.json", JSON.stringify(curriculumDataDump, null, 2));
  zip.file("learning-progress-backup.json", JSON.stringify(progressSnapshot, null, 2));
  zip.file("PROJECT_STRUCTURE_GUIDE.md", PROJECT_GUIDE_MD);

  const dataFolder = "src/data/";
  const asModule = (name, value, defaultExport = name) =>
    `export const ${name} = ${JSON.stringify(value, null, 2)};\nexport default ${defaultExport};\n`;
  zip.file(
    `${dataFolder}curriculumIndex.js`,
    `export const CURRICULUM_PARTS = ${JSON.stringify(CURRICULUM_PARTS, null, 2)};\n` +
      `export const ALL_CHAPTERS_META = CURRICULUM_PARTS.flatMap((part) => part.chapters.map((chapter) => ({ ...chapter, partId: part.part_id, partTitle: part.part_title, partNumber: part.part_number })));\n` +
      `export const TOTAL_CHAPTERS = ALL_CHAPTERS_META.length;\n` +
      `export const getChapterMetaById = (id) => ALL_CHAPTERS_META.find((chapter) => chapter.id === id) || null;\n` +
      `export const getPartByChapterId = (id) => CURRICULUM_PARTS.find((part) => part.chapters.some((chapter) => chapter.id === id)) || null;\n` +
      `export const getNextChapter = (id) => { const index = ALL_CHAPTERS_META.findIndex((chapter) => chapter.id === id); return index < 0 ? null : ALL_CHAPTERS_META[index + 1] || null; };\n` +
      `export const getPrevChapter = (id) => { const index = ALL_CHAPTERS_META.findIndex((chapter) => chapter.id === id); return index <= 0 ? null : ALL_CHAPTERS_META[index - 1]; };\n` +
      `export default CURRICULUM_PARTS;\n`,
  );
  for (let partNumber = 1; partNumber <= 5; partNumber += 1) {
    const partId = `part-${partNumber}`;
    const chapters = ALL_CHAPTER_CONTENT.filter((chapter) => chapter.partId === partId);
    const exportName = `part${partNumber}Chapters`;
    const declarations = chapters
      .map((chapter, index) => `export const chapter${chapter.number || index + 1} = ${JSON.stringify(chapter, null, 2)};`)
      .join("\n\n");
    const namedExports = chapters.map((chapter, index) => `chapter${chapter.number || index + 1}`).join(", ");
    zip.file(
      `${dataFolder}part${partNumber}_${["", "foundation", "ui", "gdi", "system", "advanced"][partNumber]}.js`,
      `${declarations}\n\nconst ${exportName} = [${namedExports}];\nexport default ${exportName};\n`,
    );
  }
  zip.file(
    `${dataFolder}contentResolver.js`,
    `export const ALL_CHAPTER_CONTENT = ${JSON.stringify(ALL_CHAPTER_CONTENT, null, 2)};\n` +
      `export const getChapterContent = (id) => ALL_CHAPTER_CONTENT.find((chapter) => chapter.id === id) || null;\n` +
      `export default ALL_CHAPTER_CONTENT;\n`,
  );
  zip.file(
    `${dataFolder}classHierarchy.js`,
    `export const CLASS_HIERARCHY_NODES = ${JSON.stringify(CLASS_HIERARCHY_NODES, null, 2)};\n` +
      `export const getNodeById = (id) => CLASS_HIERARCHY_NODES.find((node) => node.id === id) || null;\n` +
      `export const getChildren = (id) => CLASS_HIERARCHY_NODES.filter((node) => node.parentId === id);\n` +
      `export const getAncestryChain = (id) => { const chain = []; let node = getNodeById(id); while (node) { chain.unshift(node); node = node.parentId ? getNodeById(node.parentId) : null; } return chain; };\n` +
      `export default CLASS_HIERARCHY_NODES;\n`,
  );
  zip.file(
    `${dataFolder}cheatSheet.js`,
    `export const CHEAT_SHEET_CATEGORIES = ${JSON.stringify(CHEAT_SHEET_CATEGORIES, null, 2)};\n` +
      `export const CHEAT_SHEET_ENTRIES = ${JSON.stringify(CHEAT_SHEET_ENTRIES, null, 2)};\n` +
      `export const filterCheatSheet = (category, keyword = \"\") => CHEAT_SHEET_ENTRIES.filter((entry) => (category === \"Semua\" || entry.category === category) && (!keyword || entry.name.toLowerCase().includes(keyword.toLowerCase()) || entry.description.toLowerCase().includes(keyword.toLowerCase())));\n` +
      `export default CHEAT_SHEET_ENTRIES;\n`,
  );
  zip.file(`${dataFolder}messageMapScenarios.js`, asModule("TRACER_SCENARIOS", TRACER_SCENARIOS, "TRACER_SCENARIOS"));
  zip.file(
    `${dataFolder}wizardSteps.js`,
    `export const WIZARD_STEPS = ${JSON.stringify(WIZARD_STEPS, null, 2)};\n` +
      `export const GENERATED_FILES_EXPLANATION = ${JSON.stringify(GENERATED_FILES_EXPLANATION, null, 2)};\n` +
      `export default WIZARD_STEPS;\n`,
  );
  zip.file(`${dataFolder}quizzes_part1.js`, asModule("QUIZZES_PART1", QUIZZES_PART1));
  zip.file(`${dataFolder}quizzes_part2.js`, asModule("QUIZZES_PART2", QUIZZES_PART2));
  zip.file(`${dataFolder}quizzes_part3.js`, asModule("QUIZZES_PART3", QUIZZES_PART3));
  zip.file(`${dataFolder}quizzes_part4.js`, asModule("QUIZZES_PART4", QUIZZES_PART4));
  zip.file(`${dataFolder}quizzes_part5.js`, asModule("QUIZZES_PART5", QUIZZES_PART5));

  const blob = await zip.generateAsync({ type: "blob" });
  triggerBlobDownload(blob, `mfc-academy-backup-${Date.now()}.zip`);
}

export function downloadProgressJsonOnly() {
  const snapshot = {
    progress: getProgressSnapshot(),
    progressSchemaVersion: PROGRESS_SCHEMA_VERSION,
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
  try {
    a.click();
  } finally {
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
}

export function importProgressFromFile(file, onSuccess, onError) {
  const reader = new FileReader();
  reader.onload = (event) => {
    try {
      const parsed = JSON.parse(event.target.result);
      const progressData = parsed.progress || parsed;
      const knownChapterIds = new Set(ALL_CHAPTERS_META.map((chapter) => chapter.id));
      if (!Array.isArray(progressData)) {
        throw new Error("Format progres tidak valid: file harus berisi array ID bab.");
      }
      const schemaVersion = Number(parsed.progressSchemaVersion || 1);
      const normalized = schemaVersion >= PROGRESS_SCHEMA_VERSION
        ? [...new Set(progressData)]
        : migrateLegacyProgress(progressData);
      if (!normalized.every((id) => knownChapterIds.has(id))) {
        throw new Error("Format progres tidak valid: ditemukan ID bab yang tidak dikenal.");
      }
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(normalized));
      localStorage.setItem(PROGRESS_SCHEMA_KEY, String(PROGRESS_SCHEMA_VERSION));
      onSuccess?.(normalized);
    } catch (err) {
      onError?.(err);
    }
  };
  reader.onerror = () => onError?.(new Error("Gagal membaca file."));
  reader.readAsText(file);
}

export function resetAllProgress() {
  localStorage.removeItem(PROGRESS_KEY);
  localStorage.setItem(PROGRESS_SCHEMA_KEY, String(PROGRESS_SCHEMA_VERSION));
}
