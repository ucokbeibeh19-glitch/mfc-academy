import part1Chapters from "@/data/part1_foundation";
import part2Chapters from "@/data/part2_ui";
import part3Chapters from "@/data/part3_gdi";
import part4Chapters from "@/data/part4_system";
import part5Chapters from "@/data/part5_advanced";

// Penggabung ringan (resolver) seluruh konten per-bab dari 5 file part*.js terpisah.
// Komponen UI cukup mengimpor file ini, tidak perlu tahu bab mana ada di file mana.

export const ALL_CHAPTER_CONTENT = [
  ...part1Chapters,
  ...part2Chapters,
  ...part3Chapters,
  ...part4Chapters,
  ...part5Chapters,
];

export function getChapterContent(chapterId) {
  return ALL_CHAPTER_CONTENT.find((c) => c.id === chapterId) || null;
}

export default ALL_CHAPTER_CONTENT;
