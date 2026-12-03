const SEARCH_TYPES = ["material", "glossary", "cheatsheet", "quiz"];
const SEARCH_STOP_WORDS = new Set([
  "a", "an", "and", "are", "bagaimana", "bisa", "dalam", "dan", "dari", "di", "do", "does",
  "for", "how", "is", "ke", "of", "on", "pada", "saat", "the", "untuk", "use", "what", "yang",
]);

export const SEARCH_TYPE_LABELS = {
  material: "Materi",
  glossary: "Kamus istilah",
  cheatsheet: "Cheat sheet",
  quiz: "Kuis",
};

export const SEARCH_FILTERS = [
  { id: "all", label: "Semua" },
  { id: "material", label: "Materi" },
  { id: "glossary", label: "Istilah" },
  { id: "cheatsheet", label: "Cheat sheet" },
  { id: "quiz", label: "Kuis" },
];

export function normalizeSearchText(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLocaleLowerCase()
    .replace(/[^a-z0-9_+#]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

function getBlockText(block) {
  if (block.type === "paragraph") return block.text;
  if (block.type === "list") return (block.items || []).join(" ");
  if (block.type === "table") {
    return [block.caption, ...(block.columns || []), ...(block.rows || []).flat()].filter(Boolean).join(" ");
  }
  if (block.type === "callout") return [block.title, ...(block.items || [])].filter(Boolean).join(" ");
  if (block.type === "code") {
    return [block.caption, ...(block.files || []).flatMap((file) => [file.label, file.code])].filter(Boolean).join(" ");
  }
  return "";
}

function makeEntry(entry) {
  const title = entry.title || "";
  const subtitle = entry.subtitle || "";
  const content = entry.content || "";
  const normalizedTitle = normalizeSearchText(title);
  const normalizedSubtitle = normalizeSearchText(subtitle);
  const normalizedCategory = normalizeSearchText(entry.category || "");
  const normalizedContent = normalizeSearchText(content);
  const normalizedWords = `${normalizedTitle} ${normalizedSubtitle} ${normalizedCategory} ${normalizedContent}`;
  return {
    ...entry,
    title,
    subtitle,
    content,
    normalizedTitle,
    normalizedSubtitle,
    normalizedContent,
    titleWords: `${normalizedTitle} ${normalizedSubtitle}`.split(" ").filter(Boolean),
    blobWords: new Set(normalizedWords.split(" ").filter(Boolean)),
  };
}

export function buildSearchIndex({ chapters, glossaryTerms, cheatSheetEntries, quizzes }) {
  const entries = [];

  for (const chapter of chapters) {
    if (chapter.status !== "ready") continue;
    for (const [sectionIndex, section] of chapter.subChapters.entries()) {
      const content = (section.blocks || []).map(getBlockText).filter(Boolean).join(" ");
      entries.push(makeEntry({
        id: `material:${section.id}`,
        type: "material",
        title: section.title,
        subtitle: chapter.title,
        breadcrumb: `Bagian ${chapter.partId.replace("part-", "")} · Bab ${chapter.number} · ${section.title}`,
        chapterId: chapter.id,
        sectionId: section.id,
        content: `${chapter.summary || ""} ${content}`,
        order: sectionIndex,
      }));
    }
  }

  for (const term of glossaryTerms) {
    entries.push(makeEntry({
      id: `glossary:${term.term}`,
      type: "glossary",
      title: term.term,
      subtitle: term.shortDesc,
      breadcrumb: "Kamus Istilah",
      content: term.analogy,
      targetQuery: term.term,
    }));
  }

  for (const entry of cheatSheetEntries) {
    entries.push(makeEntry({
      id: `cheatsheet:${entry.name}`,
      type: "cheatsheet",
      title: entry.name,
      subtitle: entry.category,
      breadcrumb: `Cheat Sheet · ${entry.category}`,
      content: `${entry.description || ""} ${entry.syntax || ""} ${entry.header || ""} ${entry.snippet || ""}`,
      targetQuery: entry.name,
    }));
  }

  for (const question of quizzes) {
    const chapterNumber = Number(question.chapterId.replace("bab-", ""));
    entries.push(makeEntry({
      id: `quiz:${question.id}`,
      type: "quiz",
      title: question.prompt,
      subtitle: `Bab ${chapterNumber} · ${question.kind}`,
      breadcrumb: "Lab Kuis",
      chapterId: question.chapterId,
      content: `${question.code || ""} ${(question.options || []).join(" ")} ${(question.feedback || []).join(" ")}`,
      targetQuery: question.id,
    }));
  }

  return entries;
}

function editDistanceWithin(left, right, limit) {
  if (Math.abs(left.length - right.length) > limit) return limit + 1;
  let previous = Array.from({ length: right.length + 1 }, (_, index) => index);
  for (let leftIndex = 1; leftIndex <= left.length; leftIndex += 1) {
    const current = [leftIndex];
    let rowMinimum = leftIndex;
    for (let rightIndex = 1; rightIndex <= right.length; rightIndex += 1) {
      const cost = left[leftIndex - 1] === right[rightIndex - 1] ? 0 : 1;
      current[rightIndex] = Math.min(
        previous[rightIndex] + 1,
        current[rightIndex - 1] + 1,
        previous[rightIndex - 1] + cost,
      );
      rowMinimum = Math.min(rowMinimum, current[rightIndex]);
    }
    if (rowMinimum > limit) return limit + 1;
    previous = current;
  }
  return previous[right.length];
}

function getTokenMatch(entry, token) {
  if (entry.blobWords.has(token)) return { matched: true, fuzzy: false };
  for (const word of entry.blobWords) {
    if (word.startsWith(token)) return { matched: true, fuzzy: false };
  }
  if (token.length < 4) return { matched: false, fuzzy: false };
  const limit = token.length < 7 ? 1 : 2;
  for (const word of entry.titleWords) {
    if (word.length >= 3 && editDistanceWithin(token, word, limit) <= limit) {
      return { matched: true, fuzzy: true };
    }
  }
  return { matched: false, fuzzy: false };
}

function scoreEntry(entry, query, tokens) {
  const matches = tokens.map((token) => getTokenMatch(entry, token));
  if (matches.some((match) => !match.matched)) return 0;

  let score = 0;
  if (entry.normalizedTitle === query) score += 1400;
  else if (entry.normalizedTitle.startsWith(query)) score += 950;
  else if (entry.normalizedTitle.includes(query)) score += 720;

  if (entry.normalizedSubtitle === query) score += 550;
  else if (entry.normalizedSubtitle.includes(query)) score += 400;
  if (entry.normalizedContent.includes(query)) score += 240;

  for (let index = 0; index < tokens.length; index += 1) {
    if (matches[index].fuzzy) {
      score += 28;
      continue;
    }
    const token = tokens[index];
    if (entry.titleWords.includes(token)) score += 160;
    else if (entry.normalizedTitle.includes(token)) score += 110;
    else if (entry.normalizedSubtitle.includes(token)) score += 75;
    else score += 25;
  }

  if (entry.type === "glossary" && entry.normalizedTitle.includes(query)) score += 170;
  if (entry.type === "cheatsheet" && entry.normalizedTitle.includes(query)) score += 130;
  return score;
}

export function searchContent(index, query, { category = "all", limit = Infinity } = {}) {
  const normalizedQuery = normalizeSearchText(query);
  const tokens = normalizedQuery.split(" ").filter((token) => token && !SEARCH_STOP_WORDS.has(token));
  if (!tokens.length) return { results: [], total: 0, counts: Object.fromEntries(SEARCH_TYPES.map((type) => [type, 0])) };

  const matches = [];
  const counts = Object.fromEntries(SEARCH_TYPES.map((type) => [type, 0]));
  for (const entry of index) {
    const score = scoreEntry(entry, normalizedQuery, tokens);
    if (!score) continue;
    counts[entry.type] += 1;
    if (category === "all" || entry.type === category) matches.push({ ...entry, score });
  }

  matches.sort((left, right) =>
    right.score - left.score ||
    left.title.localeCompare(right.title, "id", { sensitivity: "base" }),
  );
  return { results: matches.slice(0, limit), total: matches.length, counts };
}
