import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react";
import "@/App.css";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  BookmarkCheck,
  Check,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Code2,
  Copy,
  BookMarked,
  Download,
  FileText,
  GraduationCap,
  Layers3,
  ListTree,
  Menu,
  Moon,
  Play,
  Plus,
  Ruler,
  Search,
  Settings,
  Sun,
  Trash2,
  X,
} from "lucide-react";
import { CURRICULUM_PARTS, ALL_CHAPTERS_META } from "@/data/curriculumIndex";
import { ALL_CHAPTER_CONTENT } from "@/data/contentResolver";
import { CLASS_HIERARCHY_NODES, getAncestryChain } from "@/data/classHierarchy";
import { CHEAT_SHEET_CATEGORIES, CHEAT_SHEET_ENTRIES } from "@/data/cheatSheet";
import glossaryTerms from "@/data/glossaryTerms";
import {
  buildSearchIndex,
  SEARCH_FILTERS,
  SEARCH_TYPE_LABELS,
  searchContent,
} from "@/data/searchIndex";
import GlossaryText from "@/components/GlossaryText";
import { WIZARD_STEPS, GENERATED_FILES_EXPLANATION } from "@/data/wizardSteps";
import { TRACER_SCENARIOS } from "@/data/messageMapScenarios";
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
import {
  downloadFullBackup,
  importProgressFromFile,
  resetAllProgress,
} from "@/utils/backupManager";

const PROGRESS_KEY = "mfc-academy-progress";
const THEME_KEY = "mfc-academy-theme";
const CURRICULUM_QUIZZES = [
  ...QUIZZES_PART1,
  ...QUIZZES_PART2,
  ...QUIZZES_PART3,
  ...QUIZZES_PART4,
  ...QUIZZES_PART5,
];
const SEARCH_INDEX = buildSearchIndex({
  chapters: ALL_CHAPTER_CONTENT,
  glossaryTerms,
  cheatSheetEntries: CHEAT_SHEET_ENTRIES,
  quizzes: CURRICULUM_QUIZZES,
});
const SEARCH_PREVIEW_SIZE = 7;
const SEARCH_RESULTS_PAGE_SIZE = 20;
const VIEWS = [
  { id: "docs", label: "Dokumentasi", icon: BookOpen },
  { id: "lab", label: "Visual Lab", icon: Layers3 },
  { id: "cheatsheet", label: "Cheat Sheet", icon: ListTree },
  { id: "glossary", label: "Kamus Istilah", icon: BookMarked },
  { id: "quiz", label: "Kuis", icon: CircleHelp },
  { id: "roadmap", label: "Roadmap", icon: GraduationCap },
];

function isChapterAvailable(chapterId) {
  const chapter = ALL_CHAPTERS_META.find((item) => item.id === chapterId);
  return chapter?.status === "ready" &&
    ALL_CHAPTER_CONTENT.some((item) => item.id === chapterId);
}

function readProgress() {
  try {
    const value = JSON.parse(localStorage.getItem(PROGRESS_KEY) || "[]");
    const knownChapters = new Set(ALL_CHAPTERS_META.map((chapter) => chapter.id));
    if (!Array.isArray(value)) return [];
    const isCurrentSchema =
      localStorage.getItem(PROGRESS_SCHEMA_KEY) === String(PROGRESS_SCHEMA_VERSION);
    const migrated = isCurrentSchema ? value : migrateLegacyProgress(value);
    const normalized = migrated.filter((id) => knownChapters.has(id));
    if (!isCurrentSchema) {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(normalized));
      localStorage.setItem(PROGRESS_SCHEMA_KEY, String(PROGRESS_SCHEMA_VERSION));
    }
    return normalized;
  } catch (error) {
    console.error("Gagal membaca progres belajar dari LocalStorage.", error);
    return [];
  }
}

function highlightSearchText(text, query) {
  const tokens = query.trim().split(/\s+/).filter(Boolean).map((token) => token.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (!tokens.length) return text;
  const matcher = new RegExp(`(${tokens.join("|")})`, "gi");
  return String(text).split(matcher).map((part, index) =>
    tokens.some((token) => new RegExp(`^${token}$`, "i").test(part))
      ? <mark key={`${part}-${index}`}>{part}</mark>
      : part,
  );
}

function getSearchSnippet(result, query) {
  const source = `${result.content || ""} ${result.subtitle || ""}`.replace(/\s+/g, " ").trim();
  if (!source) return "";
  const normalizedQuery = query.trim().toLocaleLowerCase();
  const normalizedSource = source.toLocaleLowerCase();
  const tokens = normalizedQuery.split(/\s+/).filter(Boolean);
  const matchIndex = tokens.map((token) => normalizedSource.indexOf(token)).filter((index) => index >= 0).sort((a, b) => a - b)[0] ?? 0;
  const start = Math.max(0, matchIndex - 55);
  const end = Math.min(source.length, start + 165);
  return `${start ? "…" : ""}${source.slice(start, end)}${end < source.length ? "…" : ""}`;
}

function SearchResultButton({ result, query, active = false, onClick, id }) {
  const Icon = result.type === "material" ? BookOpen
    : result.type === "glossary" ? BookMarked
      : result.type === "cheatsheet" ? FileText
        : CircleHelp;
  return (
    <button
      type="button"
      id={id}
      className={`search-result-item${active ? " active" : ""}`}
      onClick={onClick}
      role="option"
      aria-selected={active}
    >
      <Icon size={16} aria-hidden="true" />
      <span className="search-result-copy">
        <span className="search-result-meta"><b>{SEARCH_TYPE_LABELS[result.type]}</b><small>{result.breadcrumb}</small></span>
        <strong>{highlightSearchText(result.title, query)}</strong>
        {result.subtitle && result.type !== "material" && <small className="search-result-subtitle">{result.subtitle}</small>}
        <small className="search-result-snippet">{highlightSearchText(getSearchSnippet(result, query), query)}</small>
      </span>
    </button>
  );
}

function Header({
  view,
  setView,
  theme,
  toggleTheme,
  onSettings,
  searchRef,
  search,
  setSearch,
  searchCategory,
  setSearchCategory,
  onSelectSearchResult,
}) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [debouncedSearch, setDebouncedSearch] = useState(search);
  const [activeResult, setActiveResult] = useState(0);
  const searchContainerRef = useRef(null);
  const { results, total, counts } = useMemo(
    () => searchContent(SEARCH_INDEX, debouncedSearch, { category: searchCategory, limit: SEARCH_PREVIEW_SIZE }),
    [debouncedSearch, searchCategory],
  );
  const activeResultIndex = Math.min(activeResult, results.length - 1);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(search), 100);
    return () => window.clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    setActiveResult(0);
  }, [debouncedSearch, searchCategory]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
        searchRef.current?.focus();
      }
      if (event.key === "Escape" && searchOpen) setSearchOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [searchOpen, searchRef]);

  useEffect(() => {
    const onPointerDown = (event) => {
      if (!searchContainerRef.current?.contains(event.target)) setSearchOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, []);

  const openResult = (result) => {
    onSelectSearchResult(result);
    setSearchOpen(false);
  };
  const openSearchPage = () => {
    setSearchOpen(false);
    setView("search");
  };

  const handleSearchKeyDown = (event) => {
    if (event.key === "ArrowDown" && results.length) {
      event.preventDefault();
      setActiveResult((current) => (current + 1) % results.length);
    } else if (event.key === "ArrowUp" && results.length) {
      event.preventDefault();
      setActiveResult((current) => (current - 1 + results.length) % results.length);
    } else if (event.key === "Enter" && search.trim()) {
      event.preventDefault();
      if (results[activeResult]) openResult(results[activeResult]);
      else {
        openSearchPage();
      }
    } else if (event.key === "Escape") {
      setSearchOpen(false);
    }
  };

  return (
    <header className="topbar">
      <button className="brand" onClick={() => setView("roadmap")} aria-label="Kembali ke beranda">
        <span className="brand-mark">M</span>
        <span className="brand-copy">
          <strong>MFC Academy</strong>
          <small>Visual Studio 2010 · MSDN Reference</small>
        </span>
      </button>
      <div className={`global-search ${searchOpen ? "is-open" : ""}`} ref={searchContainerRef}>
        <Search size={17} aria-hidden="true" />
        <input
          ref={searchRef}
          value={search}
          onFocus={() => setSearchOpen(true)}
          onKeyDown={handleSearchKeyDown}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Cari materi, kelas, macro..."
          aria-label="Pencarian global"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={searchOpen && Boolean(search)}
          aria-controls="global-search-results"
          aria-activedescendant={searchOpen && search && activeResultIndex >= 0 ? `global-search-option-${activeResultIndex}` : undefined}
        />
        {search && <button type="button" className="search-clear" onMouseDown={(event) => event.preventDefault()} onClick={() => { setSearch(""); searchRef.current?.focus(); }} aria-label="Hapus kata pencarian"><X size={14} /></button>}
        <kbd>Ctrl K</kbd>
        {searchOpen && search && (
          <div className="search-results" role="dialog" aria-label="Pencarian global">
            <div className="search-category-filters" role="group" aria-label="Filter kategori pencarian">
              {SEARCH_FILTERS.map((filter) => (
                <button
                  type="button"
                  key={filter.id}
                  className={searchCategory === filter.id ? "active" : ""}
                  onClick={() => setSearchCategory(filter.id)}
                >
                  {filter.label}
                  {filter.id !== "all" && <span>{counts[filter.id] || 0}</span>}
                </button>
              ))}
            </div>
            <div className="search-result-list" id="global-search-results" role="listbox" aria-label="Hasil pencarian">
              {results.length ? results.map((item, index) => (
                <SearchResultButton
                  key={item.id}
                  id={`global-search-option-${index}`}
                  result={item}
                  query={debouncedSearch}
                  active={index === activeResultIndex}
                  onClick={() => openResult(item)}
                />
              )) : <p className="empty-search">{debouncedSearch === search ? `Tidak ada hasil untuk “${search}”.` : "Mencari..."}</p>}
            </div>
            {total > SEARCH_PREVIEW_SIZE && (
              <button type="button" className="search-see-all" onClick={openSearchPage}>
                Lihat semua {total} hasil <ArrowRight size={14} />
              </button>
            )}
            <div className="search-keyboard-hint"><kbd>↑</kbd><kbd>↓</kbd> pilih <kbd>Enter</kbd> buka <kbd>Esc</kbd> tutup</div>
          </div>
        )}
      </div>
      <div className="topbar-actions">
        <div className="top-progress" title={`${readProgress().length} dari ${ALL_CHAPTERS_META.length} bab selesai`}>
          <span>{readProgress().length}/{ALL_CHAPTERS_META.length} bab</span>
          <i><b style={{ width: `${(readProgress().length / ALL_CHAPTERS_META.length) * 100}%` }} /></i>
        </div>
        <button className="icon-button" onClick={toggleTheme} title="Ganti tema" aria-label="Ganti tema">
          {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
        </button>
        <button className="icon-button" onClick={onSettings} title="Pengaturan" aria-label="Pengaturan">
          <Settings size={18} />
        </button>
      </div>
      <nav className="view-tabs" aria-label="Navigasi utama">
        {VIEWS.map(({ id, label, icon: Icon }) => (
          <button key={id} className={view === id ? "active" : ""} onClick={() => setView(id)}>
            <Icon size={16} /><span>{label}</span>
          </button>
        ))}
      </nav>
    </header>
  );
}

function SearchResultsPage({ query, onQueryChange, category, setCategory, onSelectResult, onBack }) {
  const [page, setPage] = useState(1);
  const { results, total, counts } = useMemo(
    () => searchContent(SEARCH_INDEX, query, { category }),
    [query, category],
  );
  const pageCount = Math.ceil(results.length / SEARCH_RESULTS_PAGE_SIZE);
  const currentPage = Math.min(page, pageCount || 1);
  const visibleResults = results.slice(
    (currentPage - 1) * SEARCH_RESULTS_PAGE_SIZE,
    currentPage * SEARCH_RESULTS_PAGE_SIZE,
  );

  useEffect(() => setPage(1), [query, category]);

  return (
    <main className="reader wide-reader search-page">
      <div className="breadcrumb">MFC ACADEMY <ChevronRight size={13} /> HASIL PENCARIAN</div>
      <div className="chapter-kicker">PENCARIAN GLOBAL</div>
      <div className="search-page-heading">
        <div><h1>Hasil pencarian</h1><p className="chapter-summary">Cari di materi, kamus istilah, cheat sheet, dan soal kuis.</p></div>
        <button type="button" className="secondary-button" onClick={onBack}><ArrowLeft size={15} /> Kembali</button>
      </div>
      <label className="search-page-input">
        <Search size={17} aria-hidden="true" />
        <input value={query} onChange={(event) => onQueryChange(event.target.value)} placeholder="Masukkan istilah, fungsi, pesan, atau topik..." autoFocus />
        {query && <button type="button" onClick={() => onQueryChange("")} aria-label="Hapus kata pencarian"><X size={15} /></button>}
      </label>
      <div className="search-page-filters" role="group" aria-label="Filter hasil berdasarkan kategori">
        {SEARCH_FILTERS.map((filter) => (
          <button type="button" key={filter.id} className={category === filter.id ? "active" : ""} onClick={() => setCategory(filter.id)}>
            {filter.label}<span>{filter.id === "all" ? Object.values(counts).reduce((sum, value) => sum + value, 0) : counts[filter.id] || 0}</span>
          </button>
        ))}
      </div>
      <div className="search-page-summary">
        <span>{total} hasil{query ? <> untuk <strong>“{query}”</strong></> : ""}</span>
        {pageCount > 1 && <span>Halaman {currentPage} dari {pageCount}</span>}
      </div>
      {visibleResults.length ? (
        <div className="search-page-results" role="listbox" aria-label="Semua hasil pencarian">
          {visibleResults.map((result) => <SearchResultButton key={result.id} result={result} query={query} onClick={() => onSelectResult(result)} />)}
        </div>
      ) : (
        <div className="empty-state">{query ? `Tidak ada hasil untuk “${query}”. Coba nama kelas, macro, atau istilah lain.` : "Masukkan kata kunci untuk mulai mencari."}</div>
      )}
      {pageCount > 1 && (
        <nav className="search-pagination" aria-label="Halaman hasil pencarian">
          <button type="button" onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={currentPage === 1}><ArrowLeft size={14} /> Sebelumnya</button>
          <span>{currentPage} / {pageCount}</span>
          <button type="button" onClick={() => setPage((current) => Math.min(pageCount, current + 1))} disabled={currentPage === pageCount}>Berikutnya <ArrowRight size={14} /></button>
        </nav>
      )}
    </main>
  );
}

function Sidebar({ selectedChapter, onSelect, progress, mobileOpen, closeMobile }) {
  const [openParts, setOpenParts] = useState({ "part-1": true });
  return (
    <>
      {mobileOpen && <button className="mobile-backdrop" onClick={closeMobile} aria-label="Tutup navigasi" />}
      <aside className={`sidebar ${mobileOpen ? "mobile-open" : ""}`}>
        <div className="sidebar-heading">
          <span>DAFTAR ISI</span>
          <button className="icon-button mobile-close" onClick={closeMobile} aria-label="Tutup"><X size={17} /></button>
        </div>
        <button className="overview-link" onClick={() => { onSelect(null); closeMobile(); }}>
          <Layers3 size={16} /> Overview & Roadmap
        </button>
        {CURRICULUM_PARTS.map((part) => {
          const expanded = !!openParts[part.part_id];
          return (
            <section className="part-group" key={part.part_id}>
              <button
                className="part-heading"
                onClick={() => setOpenParts((current) => ({ ...current, [part.part_id]: !current[part.part_id] }))}
                aria-expanded={expanded}
              >
                {expanded ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
                <span>{part.part_title}</span>
              </button>
              {expanded && part.chapters.map((chapter) => {
                const available = isChapterAvailable(chapter.id);
                return (
                  <button
                    key={chapter.id}
                    className={`chapter-link ${selectedChapter === chapter.id ? "selected" : ""} ${!available ? "future" : ""}`}
                    onClick={() => {
                      if (available) onSelect(chapter.id);
                      closeMobile();
                    }}
                    disabled={!available}
                    title={available ? chapter.title : "Materi tahap berikutnya"}
                  >
                    <span className="chapter-number">{String(chapter.number).padStart(2, "0")}</span>
                    <span className="chapter-label">{chapter.title.replace(/^Bab \d+:\s*/, "")}</span>
                    {progress.includes(chapter.id) && <Check size={14} className="done-check" />}
                    {!available && <span className="coming-dot" />}
                  </button>
                );
              })}
            </section>
          );
        })}
        <div className="sidebar-footer">
          <span className="status-dot" /> Bab 1–10 dan 12–15 tersedia
          <small>Materi disimpan lokal di browser</small>
        </div>
      </aside>
    </>
  );
}

function Block({ block, onNotice, useGlossary = false }) {
  if (block.type === "paragraph") return <p className="article-paragraph">{useGlossary ? <GlossaryText text={block.text} /> : block.text}</p>;
  if (block.type === "list") return <ul className="article-list">{block.items.map((item) => <li key={item}>{item}</li>)}</ul>;
  if (block.type === "table") return <ReferenceTable block={block} />;
  if (block.type === "callout") {
    return (
      <aside className={`callout ${block.variant || "tip"}`}>
        <strong>{block.title}</strong>
        <ul>{block.items.map((item) => <li key={item}>{item}</li>)}</ul>
      </aside>
    );
  }
  if (block.type === "code") {
    return (
      <div className="code-sample">
        {block.caption && <div className="code-caption"><Code2 size={15} />{block.caption}</div>}
        {block.files.map((file) => (
          <CodeFile key={file.label} file={file} onNotice={onNotice} />
        ))}
      </div>
    );
  }
  if (block.type === "flow") return <FlowStepper title={block.title} steps={block.steps} useGlossary={useGlossary} />;
  return null;
}

function ReferenceTable({ block }) {
  const [view, setView] = useState("table");
  const [flippedCards, setFlippedCards] = useState(() => new Set());
  const isReferenceTable = /referensi/i.test(block.caption || "");
  const toggleCard = (index) => setFlippedCards((current) => {
    const updated = new Set(current);
    if (updated.has(index)) updated.delete(index);
    else updated.add(index);
    return updated;
  });
  return (
    <div className="table-wrap">
      {block.caption && (
        <div className="table-caption">
          <span>{block.caption}</span>
          {isReferenceTable && (
            <div className="reference-view-toggle" role="group" aria-label="Mode tampilan tabel referensi">
              <button type="button" className={view === "table" ? "active" : ""} onClick={() => setView("table")}>Tampilan Tabel</button>
              <button type="button" className={view === "flashcard" ? "active" : ""} onClick={() => setView("flashcard")}>Mode Flashcard</button>
            </div>
          )}
        </div>
      )}
      {view === "flashcard" && isReferenceTable ? (
        <div className="reference-flashcards">
          {block.rows.map((row, index) => {
            const flipped = flippedCards.has(index);
            return (
              <button
                type="button"
                className={`reference-flashcard${flipped ? " is-flipped" : ""}`}
                key={`${row[0]}-${index}`}
                onClick={() => toggleCard(index)}
                aria-pressed={flipped}
              >
                <span className="reference-flashcard-inner">
                  <span className="reference-flashcard-front">
                    <small>FUNGSI / KELAS</small>
                    <strong>{row[0]}</strong>
                    <em>Klik untuk membalik</em>
                  </span>
                  <span className="reference-flashcard-back">
                    <strong>{row[0]}</strong>
                    {row.slice(1).map((value, cellIndex) => (
                      <span key={cellIndex}><b>{block.columns[cellIndex + 1] || "Detail"}:</b> {value}</span>
                    ))}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="w-full overflow-x-auto">
          <table className="w-full border-collapse text-left" aria-label={block.caption || undefined}>
            <thead>
              <tr>{block.columns.map((column, index) => <th key={`${index}-${column}`} scope="col">{column}</th>)}</tr>
            </thead>
            <tbody>
              {block.rows.map((row, index) => (
                <tr key={`${row[0]}-${index}`}>
                  {row.map((cell, cellIndex) => <td key={`${cellIndex}-${String(cell).slice(0, 12)}`}>{cell}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

const CODE_LINE_GUIDANCE = [
  [/^\s*#include\b/, ["Include ini memasukkan deklarasi dari header yang dibutuhkan file.", "Jika header atau urutannya keliru, compiler bisa gagal menemukan tipe, macro, atau deklarasi fungsi."]],
  [/\bDECLARE_MESSAGE_MAP\s*\(/, ["Macro ini mendeklarasikan message map pada definisi kelas.", "Tanpanya, implementasi map di file CPP tidak punya deklarasi kelas yang cocok."]],
  [/\bBEGIN_MESSAGE_MAP\s*\(/, ["Baris ini membuka daftar pemetaan pesan untuk kelas dan base class tersebut.", "Base class yang tidak sesuai dapat membuat handler warisan tidak diteruskan dengan benar."]],
  [/\bEND_MESSAGE_MAP\s*\(/, ["Macro ini menutup daftar pemetaan pesan kelas.", "Jika pasangan BEGIN/END salah atau tertukar, pemetaan pesan tidak terbentuk."]],
  [/\bON_(?:COMMAND|UPDATE_COMMAND_UI|WM_[A-Z0-9_]+|BN_[A-Z0-9_]+|EN_[A-Z0-9_]+|MESSAGE)\s*\(/, ["Entry ini menghubungkan pesan atau command ID dengan handler kelas.", "ID, jenis notifikasi, atau signature handler yang tidak cocok membuat aksi tidak terpanggil."]],
  [/\bAFX_MANAGE_STATE\s*\(/, ["Macro ini memasang module state MFC yang benar selama fungsi DLL berjalan.", "Tanpanya, pencarian resource Regular DLL dapat memakai state aplikasi pemanggil."]],
  [/\b(?:SelectObject|SelectStockObject)\s*\(/, ["Object GDI dipilih ke Device Context untuk dipakai saat menggambar.", "Simpan object lama dan pulihkan sebelum object baru dihancurkan, agar tidak meninggalkan handle terpilih atau bocor."]],
  [/\b(?:DPtoLP|LPtoDP|OnPrepareDC)\s*\(/, ["Baris ini mengonversi atau menyiapkan koordinat logical dan device.", "Konversi yang terlewat dapat membuat input mouse atau gambar bergeser, khususnya pada view yang di-scroll."]],
  [/\b(?:CPaintDC|CClientDC|CWindowDC)\b/, ["Kelas DC ini menentukan area dan lifecycle konteks gambar yang sedang dipakai.", "Memilih jenis DC yang tidak sesuai, misalnya CPaintDC di luar WM_PAINT, dapat memicu repaint berulang atau hasil gambar yang salah."]],
  [/\b(?:OnPreparePrinting|OnBeginPrinting|DoPreparePrinting|OnPrint|OnEndPrinting)\s*\(/, ["Method ini berada di lifecycle printing dan dipanggil pada tahap tertentu oleh framework.", "Letakkan setup, gambar per halaman, dan cleanup pada hook yang tepat agar print dan preview konsisten."]],
  [/\bSetScrollSizes\s*\(/, ["Pemanggilan ini memberi tahu CScrollView ukuran area logis dokumen.", "Ukuran yang salah membuat scroll range terpotong atau ruang kosong berlebih."]],
  [/\b(?:AfxSocketInit|AfxOleInit)\s*\(/, ["Pemanggilan ini menyiapkan subsistem Windows yang dipakai oleh socket atau OLE.", "Jika inisialisasi gagal atau terlewat, operasi jaringan/OLE berikutnya dapat gagal sebelum bekerja."]],
  [/\b(?:BeginTrans|CommitTrans|Rollback)\s*\(/, ["Pemanggilan ini mengontrol batas transaksi database.", "Semua jalur gagal setelah BeginTrans perlu membatalkan transaksi, sedangkan Commit hanya dilakukan setelah operasi berhasil."]],
  [/\b(?:PostMessage|SendMessage)\s*\(/, ["Pesan dikirim ke window tujuan; PostMessage tidak menunggu handler selesai, sedangkan SendMessage menunggu.", "Pastikan HWND masih valid dan payload lintas-thread tetap hidup sampai handler membacanya."]],
  [/\bAfxBeginThread\s*\(/, ["MFC membuat worker thread atau UI thread sesuai overload dan entry point yang dipilih.", "Jangan mengakses kontrol UI langsung dari worker thread; kirim pesan ke thread pemilik window."]],
  [/\b(?:UpdateData|DDX_[A-Za-z0-9_]+|DDV_[A-Za-z0-9_]+)\s*\(/, ["Pemanggilan ini memindahkan atau memvalidasi nilai antara kontrol dialog dan member.", "Arah UpdateData yang salah dapat menimpa input pengguna atau membaca state yang belum diperbarui."]],
  [/\bSerialize\s*\(/, ["Fungsi ini menulis atau membaca state objek lewat CArchive.", "Urutan operasi simpan dan muat harus konsisten, atau format file menjadi salah dibaca."]],
  [/\b(?:AddNew|Edit|Update|Delete)\s*\(/, ["Pemanggilan ini mengubah state recordset database.", "AddNew dan Edit memerlukan Update agar perubahan dikirim; periksa juga exception dan transaksi."]],
  [/\b(?:Open|Create|Listen|Accept|Connect|Receive|SendTo|ReceiveFrom)\s*\(/, ["Baris ini menjalankan operasi file, socket, atau resource yang memiliki lifecycle.", "Periksa nilai balik, state sebelumnya, dan pembersihan handle saat gagal maupun berhasil."]],
  [/\b(?:new|delete)\s+/, ["Baris ini mengalokasikan atau melepas object secara dinamis.", "Pasangkan kepemilikan dengan tepat; jalur keluar tanpa pelepasan dapat meninggalkan memory leak."]],
  [/\b(?:ASSERT|ASSERT_VALID|TRACE\d?)\s*\(/, ["Macro diagnostik ini membantu menemukan state yang tidak valid saat debug.", "ASSERT biasanya tidak menggantikan pemeriksaan error runtime pada build Release."]],
  [/\b(?:return\s+(?:TRUE|FALSE|NULL|0)|return\s+[^;]+;)/, ["Nilai balik ini menentukan hasil atau status operasi bagi pemanggil.", "Pastikan setiap jalur mengembalikan nilai yang konsisten dengan kontrak fungsi."]],
  [/\b(?:virtual|override)\b/, ["Deklarasi ini mengatur override perilaku virtual dari kelas dasar.", "Signature atau constness yang berbeda dapat membuat fungsi baru, bukan override yang dimaksud."]],
  [/\b(?:CreateCompatibleDC|CreateCompatibleBitmap|BitBlt)\s*\(/, ["Baris ini menyiapkan atau menyalin buffer gambar untuk double buffering.", "Ukuran bitmap, DC sumber/tujuan, dan cleanup harus sesuai agar tidak terjadi flicker atau kebocoran GDI."]],
];

function getCodeLineGuidance(line) {
  for (const [pattern, [detail, pitfall]] of CODE_LINE_GUIDANCE) {
    if (pattern.test(line)) return { detail, pitfall };
  }
  return null;
}

function CodeFile({ file, onNotice }) {
  const [inspectMode, setInspectMode] = useState(false);
  const lines = file.code.split("\n");
  const inspectableLines = lines.map((line) => getCodeLineGuidance(line));
  const [selectedLine, setSelectedLine] = useState(() => inspectableLines.findIndex(Boolean));
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(file.code);
      onNotice(`Kode ${file.label} disalin.`);
    } catch (error) {
      onNotice("Clipboard tidak tersedia. Pilih kode lalu salin secara manual.");
    }
  };
  return (
    <section className="code-file">
      <div className="code-file-heading">
        <span>{file.label}</span>
        <div>
          <button type="button" className={inspectMode ? "active" : ""} onClick={() => setInspectMode((current) => !current)} aria-pressed={inspectMode}>
            {inspectMode ? "Tutup Bedah Baris" : "Mode Bedah Baris"}
          </button>
          <button type="button" onClick={copy}><Copy size={14} /> Salin</button>
        </div>
      </div>
      {inspectMode ? (
        <div className="code-inspector">
          <pre className="inspectable-code" aria-label={`Kode ${file.label}`}>
            <code>{lines.map((line, index) => {
              const guidance = inspectableLines[index];
              return guidance ? (
                <button
                  type="button"
                  className={`inspectable-code-line${selectedLine === index ? " selected" : ""}`}
                  key={index}
                  onMouseEnter={() => setSelectedLine(index)}
                  onFocus={() => setSelectedLine(index)}
                  onClick={() => setSelectedLine(index)}
                  aria-label={`Bedah baris ${index + 1}`}
                >
                  <span className="code-line-number">{index + 1}</span><span>{line || " "}</span><i aria-hidden="true" />
                </button>
              ) : (
                <span className="plain-code-line" key={index}><span className="code-line-number">{index + 1}</span><span>{line || " "}</span></span>
              );
            })}</code>
          </pre>
          {selectedLine >= 0 && inspectableLines[selectedLine] && (
            <aside className="code-inspector-note" aria-live="polite">
              <strong>Catatan mentor · baris {selectedLine + 1}</strong>
              <p>{inspectableLines[selectedLine].detail}</p>
              <p><b>Kalau keliru:</b> {inspectableLines[selectedLine].pitfall}</p>
            </aside>
          )}
          {!inspectableLines.some(Boolean) && <p className="code-inspector-empty">Belum ada pola baris penting yang dikenali di file ini. Kode tetap bisa disalin seperti biasa.</p>}
        </div>
      ) : <pre><code>{file.code}</code></pre>}
    </section>
  );
}

const PROCESS_FLOWS = {
  "bab-1-2": {
    title: "Siklus hidup aplikasi MFC",
    steps: [
      ["Entry point Windows", "CRT memulai entry point MFC dan meneruskan kendali ke AfxWinMain."],
      ["Bootstrap framework", "MFC menyiapkan state thread, objek aplikasi, dan infrastruktur framework."],
      ["InitInstance()", "CWinApp membuat atau membuka frame, dokumen, dan view yang diperlukan."],
      ["Run()", "Message loop mengambil pesan, menerjemahkannya, lalu mengirimnya ke target yang tepat."],
      ["ExitInstance()", "Saat aplikasi selesai, framework menjalankan cleanup dan mengembalikan exit code."],
    ],
  },
  "bab-3-4": {
    title: "Alur perubahan Document/View",
    steps: [
      ["Aksi dari View", "Pengguna memicu perubahan lewat command atau input pada view aktif."],
      ["Ubah Document", "View meminta document memperbarui data dan menandai dokumen berubah bila perlu."],
      ["UpdateAllViews()", "Document memberi tahu view lain yang berbagi data."],
      ["Gambar ulang", "Setiap view membaca state terbaru dan memperbarui tampilannya."],
    ],
  },
  "bab-3-3": {
    title: "Pembuatan dokumen SDI/MDI dari Document Template",
    steps: [
      ["Daftarkan template", "CWinApp mendaftarkan pasangan kelas document, frame, dan view."],
      ["Buat document", "Framework membuat document baru atau membuka file yang dipilih."],
      ["Buat frame dan view", "Template membuat frame window dan view yang terhubung ke document."],
      ["Hubungkan dan tampilkan", "MFC mengikat objek, menginisialisasi window, lalu menampilkan view."],
    ],
  },
  "bab-3-5": {
    title: "Siklus simpan dan buka dengan CArchive",
    steps: [
      ["Pilih arah arsip", "CArchive dibuat untuk menyimpan atau memuat data berdasarkan mode file."],
      ["Serialize()", "Document membaca atau menulis member melalui operator arsip."],
      ["Pertahankan urutan", "Urutan field saat menulis harus sama dengan urutan saat membaca."],
      ["Tutup arsip", "Arsip dan file ditutup dengan benar agar buffer serta handle dilepas."],
    ],
  },
  "bab-4-4": {
    title: "Command Routing MFC",
    steps: [
      ["View aktif", "Command ditawarkan terlebih dahulu ke view yang sedang aktif."],
      ["Document", "Jika view tidak punya handler, pencarian dapat diteruskan ke document terkait."],
      ["Frame window", "Frame menerima command yang belum ditangani oleh target sebelumnya."],
      ["Application", "CWinApp menjadi salah satu target akhir jika jalur kelas dan command mengarah ke sana."],
    ],
  },
  "bab-5-2": {
    title: "Siklus data dialog DDX/DDV",
    steps: [
      ["Kontrol dibuat", "Resource dialog membuat kontrol dan menghubungkannya ke Control ID."],
      ["DDX ke member", "DoDataExchange menghubungkan nilai kontrol dengan member kelas dialog."],
      ["Validasi DDV", "Saat membaca input, aturan DDV memeriksa nilai sebelum aplikasi melanjutkan."],
      ["UpdateData(TRUE)", "Nilai valid dari kontrol dipindahkan ke member aplikasi."],
    ],
  },
  "bab-9-1": {
    title: "Siklus menggambar pada WM_PAINT",
    steps: [
      ["Windows mengirim WM_PAINT", "Pesan muncul saat area window perlu digambar ulang."],
      ["Buat CPaintDC", "Konstruktor CPaintDC mengelola BeginPaint dan EndPaint untuk siklus paint."],
      ["Gambar melalui CDC", "Aplikasi mengatur pen, brush, koordinat, lalu menggambar area yang perlu diperbarui."],
      ["Selesaikan paint", "Destruktor CPaintDC mengakhiri paint dan memvalidasi update region."],
    ],
  },
  "bab-9-2": {
    title: "Lifecycle GDI drawing object",
    steps: [
      ["Buat object GDI", "Buat CPen, CBrush, atau font sebelum menggambar."],
      ["Pilih ke CDC", "SelectObject memasangkan object baru ke device context."],
      ["Gambar", "CDC memakai atribut object terpilih untuk membuat garis, isi, atau teks."],
      ["Pulihkan object lama", "Pilih kembali handle lama sebelum object baru dilepas."],
    ],
  },
  "bab-9-4": {
    title: "Double buffering untuk mengurangi flicker",
    steps: [
      ["Siapkan memory DC", "Buat compatible memory DC untuk menggambar di luar layar."],
      ["Siapkan bitmap", "Pilih bitmap compatible dengan ukuran area client ke memory DC."],
      ["Gambar satu frame", "Isi background dan gambar semua object pada back buffer."],
      ["Salin ke layar", "BitBlt menyalin frame lengkap ke screen DC dalam satu operasi."],
      ["Pulihkan dan bersihkan", "Kembalikan object GDI lama sebelum bitmap dan DC dilepas."],
    ],
  },
  "bab-10-1": {
    title: "Konversi klik mouse pada CScrollView",
    steps: [
      ["Terima titik device", "Handler mouse menerima posisi relatif ke area client yang tampak."],
      ["Siapkan CDC", "Panggil OnPrepareDC agar mapping mode dan posisi scroll view diterapkan."],
      ["Konversi DP ke LP", "DPtoLP mengubah titik layar ke koordinat logis dokumen."],
      ["Gunakan koordinat dokumen", "Hit testing dan perubahan data kini memakai lokasi yang benar meski sudah di-scroll."],
    ],
  },
  "bab-10-3": {
    title: "Siklus pencetakan MFC",
    steps: [
      ["OnPreparePrinting()", "Aplikasi menyiapkan dialog print dan jumlah halaman yang akan dicetak."],
      ["OnBeginPrinting()", "Siapkan resource atau state khusus yang dipakai sepanjang pekerjaan print."],
      ["OnPrepareDC() per halaman", "MFC menyiapkan DC dan nomor halaman sebelum konten digambar."],
      ["OnPrint()", "View menggambar isi halaman pada device context printer atau preview."],
      ["OnEndPrinting()", "Bersihkan resource print setelah seluruh halaman selesai."],
    ],
  },
  "bab-13-1": {
    title: "Komunikasi aman Worker Thread ke UI",
    steps: [
      ["Worker memproses data", "Thread latar mengerjakan komputasi tanpa menyentuh kontrol window."],
      ["PostMessage()", "Worker mengirim nilai atau notifikasi ke HWND yang dimiliki UI thread."],
      ["ON_MESSAGE handler", "Message loop UI menerima pesan dan menjalankan handler di thread yang benar."],
      ["Perbarui kontrol", "Handler UI mengubah progress control dengan aman."],
    ],
  },
  "bab-13-3": {
    title: "Penghentian worker thread yang bersih",
    steps: [
      ["Minta berhenti", "Thread UI memberi sinyal stop melalui CEvent."],
      ["Worker memeriksa sinyal", "Worker memeriksa event secara berkala dan menghentikan pekerjaan dengan tertib."],
      ["Tunggu thread selesai", "Pemilik menunggu handle thread sebelum membersihkan data bersama."],
      ["Lepas resource", "Setelah thread selesai, event, context, dan object terkait aman dilepas."],
    ],
  },
  "bab-12-1": {
    title: "Lifecycle operasi file MFC",
    steps: [
      ["Tentukan mode", "Pilih modeCreate, modeRead, modeWrite, serta aturan share yang diperlukan."],
      ["Buka file", "CFile::Open mengikat objek MFC ke handle file Windows."],
      ["Baca atau tulis", "Read dan Write memindahkan byte; CStdioFile menyediakan operasi teks yang lebih nyaman."],
      ["Tangani kegagalan", "Tangkap CFileException dan ambil tindakan tanpa membiarkan handle terbuka."],
      ["Tutup file", "Tutup file setelah operasi selesai atau gunakan lifecycle objek dengan benar."],
    ],
  },
  "bab-14-1": {
    title: "State machine koneksi TCP asynchronous",
    steps: [
      ["Create()", "Socket menyiapkan endpoint lokal dan daftar event yang diamati."],
      ["Listen()", "Socket server mulai menerima permintaan koneksi masuk."],
      ["OnAccept() / Accept()", "Server menerima koneksi dan membuat socket untuk peer baru."],
      ["OnReceive()", "Callback memberi tahu aplikasi bahwa data tersedia untuk dibaca."],
      ["Close()", "Kedua sisi menutup socket dan melepaskan resource koneksi."],
    ],
  },
  "bab-14-4": {
    title: "Siklus koneksi database ODBC",
    steps: [
      ["Pilih DSN atau connection string", "Tentukan driver serta endpoint yang dipakai aplikasi."],
      ["OpenEx()", "CDatabase membuka koneksi dan melaporkan kegagalan driver."],
      ["Jalankan query", "Buat CRecordset atau jalankan SQL pada koneksi yang aktif."],
      ["Tutup recordset", "Selesaikan pembacaan dan tutup rowset yang tidak lagi dipakai."],
      ["Tutup koneksi", "Tutup CDatabase setelah semua operasi dan transaksi selesai."],
    ],
  },
  "bab-14-2": {
    title: "Alur request/response TCP dengan CArchive",
    steps: [
      ["Connect()", "Client membuka koneksi ke server yang sedang listen."],
      ["Bungkus stream", "CSocketFile menghubungkan socket dengan aliran file."],
      ["Serialisasi request", "CArchive menyusun data sesuai kontrak protokol aplikasi."],
      ["Baca dan balas", "Server membaca request lengkap, memprosesnya, lalu mengirim response."],
      ["Tutup berurutan", "Archive dan CSocketFile ditutup sebelum socket ditutup."],
    ],
  },
  "bab-14-5": {
    title: "Siklus perubahan recordset",
    steps: [
      ["Pilih operasi", "Gunakan AddNew untuk baris baru atau Edit untuk mengubah baris yang sedang dipilih."],
      ["Isi field", "RFX menghubungkan kolom hasil query dengan member kelas recordset."],
      ["Update()", "Panggil Update untuk mengirim perubahan ke driver/database."],
      ["Periksa hasil", "Tangani exception atau hasil operasi sebelum melanjutkan transaksi."],
    ],
  },
  "bab-14-6": {
    title: "Batas transaksi database",
    steps: [
      ["BeginTrans()", "Mulai satu unit perubahan database."],
      ["Jalankan operasi", "Jalankan seluruh query yang termasuk dalam unit kerja."],
      ["Evaluasi hasil", "Periksa return value, exception, dan kondisi setiap operasi."],
      ["Commit atau Rollback", "Sahkan semua perubahan yang berhasil atau batalkan transaksi saat terjadi kegagalan."],
    ],
  },
  "bab-15-1": {
    title: "Memilih jenis MFC DLL",
    steps: [
      ["Periksa jenis API", "Tentukan apakah modul mengekspor fungsi biasa atau kelas MFC lengkap."],
      ["Pilih Regular DLL", "Gunakan Regular DLL untuk API fungsi yang dapat dipanggil dari aplikasi umum."],
      ["Pilih Extension DLL", "Gunakan Extension DLL bila consumer MFC perlu berbagi kelas dan runtime MFC."],
      ["Cocokkan konfigurasi", "Pastikan linking, macro, dan runtime consumer sesuai dengan tipe DLL."],
    ],
  },
  "bab-15-2": {
    title: "Pencarian resource di Regular DLL",
    steps: [
      ["Aplikasi memanggil export", "Kontrol masuk dari EXE ke fungsi ekspor milik DLL."],
      ["Pasang module state DLL", "AFX_MANAGE_STATE mengalihkan konteks MFC ke modul yang sedang berjalan."],
      ["Cari resource", "MFC mencari dialog, string, atau resource lain pada instance modul yang tepat."],
      ["Pulihkan state", "Saat scope fungsi berakhir, state pemanggil dipulihkan secara otomatis."],
    ],
  },
  "bab-16-1": {
    title: "Siklus reference counting COM",
    steps: [
      ["Minta interface", "Klien meminta interface dengan QueryInterface dan IID yang sesuai."],
      ["Tambah reference", "AddRef menambah jumlah pemilik yang menjaga objek tetap hidup."],
      ["Gunakan interface", "Klien memanggil method melalui pointer interface yang didapat."],
      ["Lepas reference", "Release mengurangi hitungan; objek boleh dihancurkan saat tidak ada reference tersisa."],
    ],
  },
  "bab-16-2": {
    title: "Alur event ActiveX ke handler MFC",
    steps: [
      ["Control memicu event", "ActiveX control mengumumkan perubahan melalui COM connection point."],
      ["Event sink menerima", "Event sink yang terhubung menerima DISPID dan parameter event."],
      ["ON_EVENT memilih handler", "Event map MFC mencocokkan event dengan member handler yang sesuai."],
      ["Aplikasi merespons", "Handler memperbarui state atau UI, lalu melepaskan resource COM sementara."],
    ],
  },
  "bab-16-3": {
    title: "Alur menemukan memory leak di Debug build",
    steps: [
      ["Ambil snapshot awal", "CMemoryState::Checkpoint merekam alokasi sebelum pekerjaan diuji."],
      ["Jalankan pekerjaan", "Lakukan operasi yang dicurigai sambil memastikan siklus normalnya selesai."],
      ["Bandingkan snapshot", "Difference menunjukkan apakah masih ada object yang tertinggal."],
      ["Temukan alokasi", "DumpAllObjectsSince dan output CRT membantu mengidentifikasi nomor alokasi."],
      ["Pasang breakpoint", "_CrtSetBreakAlloc menghentikan debugger saat nomor alokasi itu dibuat ulang."],
    ],
  },
};

function FlowStepper({ title, steps, useGlossary = false }) {
  const [activeStep, setActiveStep] = useState(0);
  const step = steps[activeStep];
  return (
    <section className="flow-stepper" aria-label={title}>
      <div className="flow-stepper-heading"><span>ALUR INTERAKTIF</span><strong>{title}</strong></div>
      <div className="flow-stepper-track" role="list" aria-label="Pilih tahap alur">
        {steps.map(([label], index) => (
          <div className="flow-step-item" key={label} role="listitem">
            <button
              type="button"
              className={`flow-step-node${index === activeStep ? " active" : ""}${index < activeStep ? " complete" : ""}`}
              onClick={() => setActiveStep(index)}
              aria-current={index === activeStep ? "step" : undefined}
            >
              <span>{index < activeStep ? "✓" : index + 1}</span><small>{label}</small>
            </button>
          </div>
        ))}
      </div>
      <div className="flow-step-detail" key={activeStep}>
        <span>TAHAP {String(activeStep + 1).padStart(2, "0")} / {String(steps.length).padStart(2, "0")}</span>
        <h3>{step[0]}</h3>
        <p>{useGlossary ? <GlossaryText text={step[1]} /> : step[1]}</p>
      </div>
      <div className="flow-stepper-controls">
        <button type="button" onClick={() => setActiveStep((current) => Math.max(0, current - 1))} disabled={activeStep === 0}>Langkah sebelumnya</button>
        <button type="button" onClick={() => setActiveStep((current) => Math.min(steps.length - 1, current + 1))} disabled={activeStep === steps.length - 1}>Langkah Berikutnya</button>
      </div>
    </section>
  );
}

const CHECKPOINT_FALLBACKS = {
  "bab-11-1": {
    id: "inline-bab-11-1",
    prompt: "Kenapa CBitmap untuk memory DC biasanya dibuat compatible dengan DC tujuan?",
    options: [
      "Agar format dan karakteristik bitmap cocok saat hasilnya disalin ke device tujuan.",
      "Agar bitmap otomatis mengelola message loop window.",
      "Agar Windows tidak perlu membuat handle GDI untuk bitmap.",
    ],
    answer: 0,
    feedback: [
      "Benar. CreateCompatibleBitmap membantu menyesuaikan bitmap dengan format DC yang akan menerima hasil gambar.",
      "Bitmap tidak mengelola message loop. Message loop adalah bagian dari lifecycle thread UI.",
      "Bitmap GDI tetap memakai resource handle yang perlu dikelola dengan benar.",
    ],
  },
  "bab-11-2": {
    id: "inline-bab-11-2",
    prompt: "Apa inti teknik double buffering untuk mengurangi flicker?",
    options: [
      "Menggambar langsung ke window dua kali agar Windows memilih hasil terbaik.",
      "Menggambar satu frame di memory DC, lalu menyalinnya ke screen DC dengan BitBlt.",
      "Memanggil Invalidate() pada setiap pixel gambar.",
    ],
    answer: 1,
    feedback: [
      "Menggambar langsung berulang ke layar justru dapat memperlihatkan proses penghapusan dan gambar ulang.",
      "Benar. Frame digambar di back buffer terlebih dahulu, lalu ditampilkan sekaligus dengan BitBlt.",
      "Invalidate menandai area untuk repaint; bukan mekanisme buffering per pixel.",
    ],
  },
  "bab-11-3": {
    id: "inline-bab-11-3",
    prompt: "Di mana sebaiknya lifecycle GDI+ startup dan shutdown dikelola?",
    options: [
      "GdiplusStartup saat inisialisasi aplikasi dan GdiplusShutdown saat aplikasi selesai.",
      "Panggil GdiplusStartup dan GdiplusShutdown di setiap OnPaint.",
      "Jalankan GdiplusShutdown sebelum membuat objek Graphics pertama.",
    ],
    answer: 0,
    feedback: [
      "Benar. Kelola token GDI+ sepanjang lifecycle aplikasi, bukan pada setiap repaint.",
      "Startup dan shutdown setiap paint boros dan dapat mengganggu lifecycle object GDI+.",
      "GDI+ harus sudah diinisialisasi sebelum membuat dan memakai object Graphics.",
    ],
  },
};

function QuickCheckpoint({ chapterId, sectionId, sectionIndex }) {
  const chapterQuestions = CURRICULUM_QUIZZES.filter((question) => question.chapterId === chapterId);
  const question = chapterQuestions.length
    ? chapterQuestions[sectionIndex % chapterQuestions.length]
    : CHECKPOINT_FALLBACKS[sectionId];
  const [selected, setSelected] = useState(null);
  if (!question) return null;
  return (
    <aside className="quick-checkpoint" aria-labelledby={`${sectionId}-checkpoint`}>
      <div className="quick-checkpoint-heading">
        <span>CEK PEMAHAMAN CEPAT · 1 MENIT</span>
        {selected !== null && <b className={selected === question.answer ? "correct" : "incorrect"}>{selected === question.answer ? "Tepat!" : "Belum tepat"}</b>}
      </div>
      <h3 id={`${sectionId}-checkpoint`}>{question.prompt}</h3>
      {question.code && <pre className="checkpoint-code"><code>{question.code}</code></pre>}
      <div className="checkpoint-options">
        {question.options.map((option, index) => (
          <button
            type="button"
            className={`checkpoint-option${selected === index ? (index === question.answer ? " correct" : " incorrect") : ""}`}
            key={`${question.id}-${index}`}
            onClick={() => setSelected(index)}
            aria-pressed={selected === index}
          >
            <span>{String.fromCharCode(65 + index)}</span>{option}
          </button>
        ))}
      </div>
      {selected !== null && <p className={`checkpoint-feedback${selected === question.answer ? " correct" : " incorrect"}`} role="status">{question.feedback[selected]}</p>}
      {selected !== null && <button type="button" className="checkpoint-retry" onClick={() => setSelected(null)}>Coba jawab lagi</button>}
    </aside>
  );
}

function Documentation({ chapterId, onSelectChapter, progress, markComplete, onNotice, targetSectionId, onTargetConsumed }) {
  const chapter = ALL_CHAPTER_CONTENT.find((item) => item.id === chapterId);
  useEffect(() => {
    if (!targetSectionId) return undefined;
    const frame = window.requestAnimationFrame(() => {
      document.getElementById(targetSectionId)?.scrollIntoView({ behavior: "smooth", block: "start" });
      onTargetConsumed();
    });
    return () => window.cancelAnimationFrame(frame);
  }, [chapterId, targetSectionId, onTargetConsumed]);
  if (!chapter) return <Roadmap onSelectChapter={onSelectChapter} progress={progress} />;
  const currentIndex = ALL_CHAPTERS_META.findIndex((item) => item.id === chapter.id);
  const previous = ALL_CHAPTERS_META[currentIndex - 1];
  const next = ALL_CHAPTERS_META[currentIndex + 1];
  return (
    <main className="reader">
      <div className="breadcrumb">MFC ACADEMY <ChevronRight size={13} /> {chapter.partId.replace("part-", "BAGIAN ")} <ChevronRight size={13} /> BAB {chapter.number}</div>
      <div className="chapter-kicker">PANDUAN TEKNIS · VISUAL STUDIO 2010</div>
      <h1>{chapter.title}</h1>
      <p className="chapter-summary">{chapter.summary}</p>
      <div className="chapter-meta">
        <span><BookOpen size={14} /> {chapter.subChapters.length} sub-bab</span>
        <span><CircleHelp size={14} /> ±{chapter.estimatedMinutes || 45} menit</span>
        <button className={progress.includes(chapter.id) ? "completed-pill" : ""} onClick={() => markComplete(chapter.id)}>
          {progress.includes(chapter.id) ? <><Check size={14} /> Selesai dipelajari</> : <><BookmarkCheck size={14} /> Tandai selesai</>}
        </button>
      </div>
      <div className="article-rule" />
      {chapter.subChapters.map((section, sectionIndex) => (
        <section className="article-section" id={section.id} key={section.id}>
          <h2>{section.title}</h2>
          <ChapterTLDR sectionId={section.id} />
          {section.blocks.map((block, index) => <Block key={`${section.id}-${index}`} block={block} onNotice={onNotice} useGlossary />)}
          {PROCESS_FLOWS[section.id] && <FlowStepper {...PROCESS_FLOWS[section.id]} useGlossary />}
          <QuickCheckpoint chapterId={chapter.id} sectionId={section.id} sectionIndex={sectionIndex} />
        </section>
      ))}
      <div className="chapter-navigation">
        {previous && isChapterAvailable(previous.id)
          ? <button onClick={() => onSelectChapter(previous.id)}><ArrowLeft size={16} /> Bab sebelumnya</button>
          : <span />}
        {next && isChapterAvailable(next.id)
          ? <button className="next-chapter" onClick={() => onSelectChapter(next.id)}>Bab berikutnya <ArrowRight size={16} /></button>
          : <button className="next-chapter" onClick={() => onSelectChapter(null)}>Kembali ke roadmap <ArrowRight size={16} /></button>}
      </div>
    </main>
  );
}

const CHAPTER_TLDR = {
  "bab-1-1": ["MFC tetap memakai Win32, tetapi membungkus pekerjaan repetitif dalam kelas dan helper yang lebih teratur.", "Bayangkan Win32 sebagai peralatan dapur satu per satu; MFC menyediakan meja kerja dan susunan alat supaya kamu lebih mudah memasak."],
  "bab-1-2": ["MFC menyediakan WinMain dan message loop. Tugasmu terutama menyiapkan aplikasi di InitInstance().", "Seperti manajer yang menerima kunci gedung, membuka ruangan, lalu menyerahkan operasional ke petugas."],
  "bab-1-3": ["Static linking membuat EXE lebih mandiri tetapi lebih besar. Shared DLL mengecilkan EXE, dengan syarat runtime tersedia.", "Seperti membawa semua alat sendiri atau memakai fasilitas bersama yang harus tersedia di lokasi."],
  "bab-1-4": ["TCHAR dan _T() membantu satu sumber kode mengikuti pilihan Unicode atau MBCS proyek.", "Seperti adaptor yang menyesuaikan colokan dengan tipe stopkontak."],
  "bab-2-1": ["CObject memberi banyak kelas MFC fasilitas informasi tipe, pembuatan dinamis, serialisasi, dan debugging melalui makro yang sesuai.", "Seperti kartu identitas dan katalog yang menjelaskan jenis barang serta cara menyimpannya."],
  "bab-2-2": ["CCmdTarget bisa menangani command tanpa menjadi jendela. CWnd menambahkan hubungan dengan HWND.", "Seperti membedakan petugas layanan yang menerima permintaan dari loket jendela yang punya alamat fisik."],
  "bab-2-3": ["Pilih koleksi berdasarkan pola akses: indeks, sisip/hapus, atau pencarian berdasarkan key.", "Seperti memilih rak bernomor, rangkaian gerbong, atau kamus sesuai cara kamu mencari barang."],
  "bab-2-4": ["CPoint, CSize, CRect, CTime, dan CTimeSpan adalah tipe praktis untuk geometri dan waktu; kelas ringan tertentu tidak mewarisi CObject.", "Seperti memakai penggaris, kotak pembatas, dan kalender kecil daripada membawa seluruh perkakas."],
  "bab-3-1": ["CDocument mengelola data, sedangkan CView menyajikannya. Beberapa view dapat memakai dokumen yang sama.", "Seperti satu dapur yang menyiapkan makanan untuk beberapa meja penyajian."],
  "bab-3-2": ["CWinApp mengatur aplikasi; frame menampung view; document menyimpan data; view menampilkan data.", "Seperti manajer, ruang kerja, arsip, dan layar yang punya tugas berbeda tetapi saling mendukung."],
  "bab-3-3": ["DocTemplate adalah resep kelas yang dipakai MFC untuk membuat kombinasi Document, Frame, dan View.", "Seperti cetak biru yang bisa dipakai berulang untuk membuat ruang kerja baru."],
  "bab-3-4": ["View meminta perubahan lewat Document. Document lalu memberi tahu view lain agar tampilan tetap sinkron.", "Seperti satu sumber data mengirim kabar ke semua papan informasi yang menampilkannya."],
  "bab-3-5": ["CArchive menyimpan dan membaca data berurutan. Urutan tulis dan baca harus sama persis.", "Seperti mengemas barang dengan daftar urut, lalu membukanya kembali mengikuti daftar yang sama."],
  "bab-4-1": ["Virtual function memilih perilaku berdasarkan tipe objek. Message Map menghubungkan pesan Windows dan ID ke handler.", "Seperti dua daftar rute berbeda: satu berdasarkan jenis kendaraan, satu berdasarkan kode pesan."],
  "bab-4-2": ["Deklarasikan map di header, definisikan entry di CPP, dan cocokkan kelas dasar serta signature handler.", "Seperti daftar sambungan telepon yang harus cocok antara daftar pusat dan pesawat cabang."],
  "bab-4-3": ["Window message, notifikasi kontrol, dan command bisa sama-sama memakai pesan Windows, tetapi sumber dan jalur penanganannya berbeda.", "Seperti membedakan alarm ruangan, laporan dari perangkat, dan permintaan pekerjaan."],
  "bab-4-4": ["Command Routing mencari handler dari konteks aktif menuju target lain. Pesan seperti WM_PAINT tidak ikut rute ini.", "Seperti meneruskan permintaan ke petugas yang tepat, sementara pesan lokal tetap ditangani di loket asal."],
  "bab-5-1": ["DoModal() menunggu dialog modal ditutup. Create() membuat dialog modeless yang berjalan bersama aplikasi.", "Seperti membedakan ruang rapat yang harus selesai dulu dengan jendela catatan yang bisa tetap terbuka."],
  "bab-5-2": ["DDX memindahkan nilai antara kontrol dan member. DDV memeriksa nilainya saat UpdateData(TRUE).", "Seperti mengisi formulir lalu memeriksa isinya sebelum dikirim."],
  "bab-5-3": ["Resource menyimpan rancangan dialog; Control ID menghubungkannya ke kode. Subclassing memasangkan wrapper ke kontrol yang sudah dibuat.", "Seperti memberi nomor pada perabot lalu memasang panel kendali pada perabot tersebut."],
  "bab-5-4": ["DestroyWindow() menghapus HWND, tetapi belum tentu menghapus objek C++ modeless dialog.", "Seperti membongkar kios tanpa otomatis menghapus catatan kepemilikannya."],
  "bab-6-1": ["CListCtrl memakai InsertItem() untuk kolom pertama dan SetItemText() untuk subitem. Notifikasi perlu diperiksa berdasarkan state.", "Seperti mengisi kolom utama lalu kolom tambahan pada satu baris laporan."],
  "bab-6-2": ["HTREEITEM menunjuk node tree, sedangkan TVN_SELCHANGED memberi tahu pilihan baru.", "Seperti memakai nomor simpul di bagan lalu memperbarui detail saat cabang dipilih."],
  "bab-6-3": ["CTabCtrl mengelola tab, tetapi kamu tetap perlu membuat dan menampilkan halaman isinya.", "Seperti pembatas map yang tidak otomatis membuat dokumen di setiap sekat."],
  "bab-6-4": ["Kontrol progress, slider, tanggal, dan image list menampilkan state yang ditentukan aplikasi.", "Seperti meter, penggeser, kalender, dan kotak ikon pada panel kerja."],
  "bab-7-1": ["CMenu bisa diubah saat runtime; context menu tampil di lokasi yang tepat dan mengirim command ID.", "Seperti daftar pilihan yang muncul dekat barang yang sedang kamu klik."],
  "bab-7-2": ["Frame membuat toolbar dan status bar, lalu resource ID menghubungkan tombol dan pane ke aksi serta teks.", "Seperti panel alat dengan label yang konsisten di seluruh ruang kerja."],
  "bab-7-3": ["ON_UPDATE_COMMAND_UI mengatur apakah command aktif atau dicentang; handler command menjalankan aksinya.", "Seperti lampu indikator yang terpisah dari tombol untuk menjalankan mesin."],
  "bab-7-4": ["Accelerator table menerjemahkan shortcut keyboard menjadi command ID yang sama dengan menu.", "Seperti jalur cepat menuju loket layanan yang sama."],
  "bab-8-1": ["Feature Pack menambah fasilitas visual dan docking. Migrasi perlu memeriksa resource dan urutan inisialisasi.", "Seperti merenovasi ruang kerja tanpa mengubah semua aturan operasional sekaligus."],
  "bab-8-2": ["Ribbon mengelompokkan command dalam category, panel, dan elemen; command ID tetap dipakai.", "Seperti rak alat berlabel yang dibagi menurut pekerjaan."],
  "bab-8-3": ["CDockablePane dapat dock, float, atau auto-hide; biarkan docking manager mengatur layout.", "Seperti laci yang bisa dipindah dan dipasang di sisi meja."],
  "bab-8-4": ["Property grid menampilkan editor properti, tetapi aplikasi tetap memvalidasi dan menerapkan perubahan ke model.", "Seperti panel pengaturan yang mengubah perangkat setelah nilai diperiksa."],
  "bab-9-1": ["CDC membungkus konteks gambar; pilih CPaintDC, CClientDC, atau kelas DC lain sesuai siklus hidupnya.", "Seperti memilih papan gambar yang tepat untuk layar, jendela, atau rekaman."],
  "bab-9-2": ["Pilih GDI object ke DC, simpan object lama, lalu pulihkan sebelum melepas object baru.", "Seperti mengganti alat di meja kerja lalu mengembalikan alat sebelumnya."],
  "bab-9-3": ["Logical coordinates mewakili model; device points mewakili posisi output. Mapping mode menghubungkan keduanya.", "Seperti mengubah ukuran denah menjadi titik pada layar atau kertas."],
  "bab-9-4": ["Double buffering menggambar frame di luar layar lalu menyalinnya sekaligus agar animasi tidak berkedip.", "Seperti menyiapkan panggung sebelum tirai dibuka."],
  "bab-10-1": ["CScrollView mengelola scroll dan transformasi. Konversi koordinat mouse dengan OnPrepareDC() lalu DPtoLP().", "Seperti menerjemahkan posisi pada jendela kecil ke lokasi sebenarnya di halaman besar."],
  "bab-10-2": ["Static splitter punya susunan pane tetap; dynamic splitter memungkinkan pane ditambah atau dikurangi.", "Seperti memilih rak dengan sekat tetap atau sekat yang bisa diatur."],
  "bab-10-3": ["MFC menyiapkan pencetakan, menggambar setiap halaman, lalu membersihkan resource setelahnya.", "Seperti menyiapkan dokumen, mencetak halaman satu per satu, lalu merapikan mesin."],
  "bab-11-1": ["Memory DC dan bitmap compatible memberi tempat menggambar sebelum hasil disalin ke layar.", "Seperti papan gambar sementara sebelum hasil akhirnya dipajang."],
  "bab-11-2": ["Isi buffer untuk seluruh area yang perlu digambar, dan perbarui ukuran buffer saat window berubah.", "Seperti mengganti kanvas sementara saat ukuran layar berubah."],
  "bab-11-3": ["GDI+ perlu startup dan shutdown pada lifecycle aplikasi, bukan pada setiap repaint.", "Seperti menyalakan layanan gambar sekali dan mematikannya setelah semua pengguna selesai."],
  "bab-12-1": ["CFile menangani byte; CStdioFile memudahkan teks per baris; CMemFile memakai buffer memori.", "Seperti memilih membaca data mentah, membaca catatan, atau bekerja dengan salinan sementara."],
  "bab-12-2": ["Dialog file membantu memilih path; CFileFind menelusuri hasil pencarian dengan lifecycle handle yang jelas.", "Seperti meminta pengguna memilih berkas lalu menelusuri rak arsip."],
  "bab-12-3": ["Registry menyimpan preferensi, Clipboard memindahkan data sementara, dan drop file memberi path dari luar.", "Seperti lemari pengaturan, baki salin-tempel, dan berkas yang diserahkan pengguna."],
  "bab-13-1": ["Worker thread mengerjakan tugas latar; pesan ke HWND membuat UI diperbarui dengan aman di UI thread.", "Seperti staf belakang mengirim catatan ke kasir, bukan mengubah layar kasir sendiri."],
  "bab-13-2": ["Pilih lock sesuai resource dan gunakan scope singkat agar thread tidak saling menunggu.", "Seperti mengatur kunci dan tiket akses tanpa menahan pintu terlalu lama."],
  "bab-13-3": ["CEvent memberi sinyal stop; tunggu thread selesai sebelum melepas resource yang dipakainya.", "Seperti memberi tanda selesai dan memastikan pekerja pulang sebelum ruang dikunci."],
  "bab-14-1": ["Inisialisasi WinSock sebelum memakai socket; CAsyncSocket memberi callback saat state jaringan berubah.", "Seperti menyiapkan sambungan telepon sebelum menunggu panggilan masuk."],
  "bab-14-2": ["CSocketFile dan CArchive memudahkan kirim data terstruktur, tetapi protokol tetap butuh framing dan batas.", "Seperti berbicara lewat saluran yang sama dengan aturan urutan pesan yang disepakati."],
  "bab-14-3": ["UDP mengirim datagram tanpa jaminan sampai atau urut, jadi aplikasi perlu menentukan tingkat keandalannya.", "Seperti mengirim kartu pos tanpa tanda terima."],
  "bab-14-4": ["CDatabase membuka koneksi ODBC melalui DSN atau connection string yang sesuai driver.", "Seperti memilih jalur koneksi dan alamat database sebelum bertanya."],
  "bab-14-5": ["CRecordset membaca dan mengubah baris; AddNew atau Edit baru terkirim setelah Update berhasil.", "Seperti menyunting formulir lalu menekan tombol simpan."],
  "bab-14-6": ["ExecuteSQL menjalankan perintah tanpa rowset; transaksi menggabungkan perubahan agar bisa commit atau rollback.", "Seperti mengesahkan satu paket pekerjaan atau membatalkan seluruh paket."],
  "bab-15-1": ["Pilih Regular DLL atau Extension DLL berdasarkan siapa pemakainya dan apakah kelas MFC dibagi lintas modul.", "Seperti memilih loket layanan umum atau sayap yang memakai aturan gedung yang sama."],
  "bab-15-2": ["AFX_MANAGE_STATE memastikan fungsi Regular DLL memakai resource dan state milik modul yang benar.", "Seperti berpindah kartu akses sebelum mencari arsip di ruang modul lain."],
  "bab-15-3": ["Ekspor simbol perlu kontrak ABI yang cocok; verifikasi nama publik dan jangan menganggap nama C++ sama di semua build.", "Seperti menyamakan bentuk konektor dan label layanan di kedua sisi."],
  "bab-16-1": ["COM berkomunikasi lewat interface IID; IUnknown mengatur permintaan interface dan reference counting.", "Seperti kontrak layanan dengan nomor identitas dan aturan peminjaman."],
  "bab-16-2": ["ActiveX memakai Automation untuk dipanggil dan event sink untuk menerima event dari control.", "Seperti alat yang bisa diperintah lewat panel dan mengirim bel saat selesai."],
  "bab-16-3": ["DEBUG_NEW dan CMemoryState membantu menelusuri alokasi; gunakan nomor leak untuk menghentikan debugger di lokasi terkait.", "Seperti memotret gudang lalu memasang alarm pada paket yang dicari."],
};

function ChapterTLDR({ sectionId }) {
  const [summary, analogy] = CHAPTER_TLDR[sectionId] || [];
  if (!summary) return null;
  return (
    <aside className="callout tldr-callout">
      <strong>Intinya Gini...</strong>
      <p>{summary}</p>
      <p><b>Analogi:</b> {analogy}</p>
    </aside>
  );
}

function Roadmap({ onSelectChapter, progress }) {
  return (
    <main className="reader roadmap-page">
      <div className="breadcrumb">MFC ACADEMY <ChevronRight size={13} /> ROADMAP</div>
      <div className="hero-panel">
        <div className="hero-copy">
          <div className="chapter-kicker">PUSAT PEMBELAJARAN · MFC 10.0</div>
          <h1>Bangun pemahaman MFC,<br /><span>lapis demi lapis.</span></h1>
          <p>Referensi teknis berbahasa Indonesia untuk memahami arsitektur Microsoft Foundation Classes di Visual Studio 2010 dari message loop sampai integrasi sistem.</p>
          <button className="primary-button" onClick={() => onSelectChapter("bab-1")}>Mulai dari Bab 1 <ArrowRight size={16} /></button>
        </div>
        <div className="hero-graphic"><span className="hero-orbit orbit-one" /><span className="hero-orbit orbit-two" /><span className="hero-core">MFC</span><span className="hero-chip chip-one">CWnd</span><span className="hero-chip chip-two">CObject</span><span className="hero-chip chip-three">CView</span></div>
      </div>
      <div className="roadmap-heading"><div><div className="chapter-kicker">PETA KURIKULUM</div><h2>Overview & Roadmap {ALL_CHAPTERS_META.length} Bab</h2></div><span className="roadmap-count">{progress.length} / {ALL_CHAPTERS_META.length} selesai</span></div>
      <div className="roadmap-parts">
        {CURRICULUM_PARTS.map((part) => (
          <section className="roadmap-part" key={part.part_id}>
            <div className="roadmap-part-head"><span className="part-badge">BAGIAN {part.part_number}</span><span className={part.status === "ready" ? "availability ready" : "availability"}>{part.status === "ready" ? "MATERI TERSEDIA" : "TAHAP BERIKUTNYA"}</span></div>
            <h3>{part.part_title}</h3>
            <p>{part.description}</p>
            <div className="roadmap-chapters">
              {part.chapters.map((chapter) => {
                const available = isChapterAvailable(chapter.id);
                return <button key={chapter.id} disabled={!available} onClick={() => onSelectChapter(chapter.id)} className={available ? "available-chapter" : ""}>
                  <span className="roadmap-number">{String(chapter.number).padStart(2, "0")}</span>
                  <span className="roadmap-chapter-text"><strong>{chapter.title}</strong><small>{chapter.focus}</small></span>
                  {progress.includes(chapter.id) ? <Check size={16} className="done-check" /> : <ChevronRight size={16} />}
                </button>;
              })}
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}

function ClassHierarchyLab() {
  const [selected, setSelected] = useState("CObject");
  const node = CLASS_HIERARCHY_NODES.find((item) => item.id === selected);
  const chain = getAncestryChain(selected);
  const roots = CLASS_HIERARCHY_NODES.filter((item) => !item.parentId);
  const renderNode = (item, depth = 0) => {
    const children = CLASS_HIERARCHY_NODES.filter((child) => child.parentId === item.id);
    return <div key={item.id}>
      <button className={`tree-node ${selected === item.id ? "selected" : ""}`} style={{ "--depth": depth }} onClick={() => setSelected(item.id)}>
        <span className="tree-line" />{item.id}
      </button>
      {children.map((child) => renderNode(child, depth + 1))}
    </div>;
  };
  return <div className="lab-layout">
    <aside className="lab-tree"><div className="lab-panel-title">HIERARKI KELAS</div>{roots.map((root) => renderNode(root))}</aside>
    <section className="lab-detail">
      <div className="chapter-kicker">CLASS HIERARCHY EXPLORER</div>
      <h2>{node.id}</h2><p>{node.description}</p>
      <div className="ancestry"><span>Inheritance chain</span><div>{chain.map((item, index) => <span key={item.id} className={index === chain.length - 1 ? "chain-current" : ""}>{index > 0 && <ChevronRight size={14} />}{item.id}</span>)}</div></div>
      <div className="detail-grid">
        <div className="detail-card"><h3>Header</h3><code>#include &lt;{node.header}&gt;</code></div>
        <div className="detail-card"><h3>Macro terkait</h3><div className="tag-list">{node.macros.map((macro) => <code key={macro}>{macro}</code>)}</div></div>
      </div>
      <div className="detail-card"><h3>Virtual methods utama</h3><ul className="method-list">{node.virtualMethods.map((method) => <li key={method}><code>{method}</code></li>)}</ul></div>
      <div className="lab-note"><strong>Catatan arsitektur</strong><span>Gunakan rantai pewarisan ini untuk memahami command routing, ownership HWND, dan tanggung jawab Document/View.</span></div>
    </section>
  </div>;
}

function MessageTracer() {
  const [scenarioIndex, setScenarioIndex] = useState(0);
  const [stepIndex, setStepIndex] = useState(0);
  const scenario = TRACER_SCENARIOS[scenarioIndex];
  const step = scenario.steps[stepIndex];
  const codeFile = step.highlightFile && scenario.codeFiles[step.highlightFile];
  return <div className="tracer-view">
    <div className="lab-toolbar"><label>Skenario <select value={scenarioIndex} onChange={(event) => { setScenarioIndex(Number(event.target.value)); setStepIndex(0); }}>{TRACER_SCENARIOS.map((item, index) => <option value={index} key={item.id}>{item.label}</option>)}</select></label><span>LANGKAH {stepIndex + 1} / {scenario.steps.length}</span></div>
    <p className="tracer-description">{scenario.description}</p>
    <div className="trace-track">{scenario.steps.map((item, index) => <button key={`${item.node}-${index}`} className={`${index === stepIndex ? "current" : ""} ${index < stepIndex ? "passed" : ""}`} onClick={() => setStepIndex(index)}><span>{index < stepIndex ? <Check size={13} /> : index + 1}</span><small>{item.node}</small></button>)}</div>
    <div className="trace-content"><div className="trace-narration"><span className="step-label">{step.node}</span><h3>{step.title}</h3><p>{step.narration}</p><div className="trace-log"><span>EVENT LOG</span>{step.logLine}</div><div className="trace-actions"><button disabled={stepIndex === 0} onClick={() => setStepIndex((current) => current - 1)}><ArrowLeft size={15} /> Sebelumnya</button><button className="primary-button" disabled={stepIndex === scenario.steps.length - 1} onClick={() => setStepIndex((current) => current + 1)}>Langkah berikutnya <ArrowRight size={15} /></button></div></div>
      <div className="trace-code"><div className="code-file-heading"><span>{step.highlightFile || "Windows Message Pipeline"}</span><Code2 size={15} /></div>{codeFile ? <pre>{codeFile.split("\n").map((line, index) => <span key={index} className={step.highlightLines.includes(index + 1) ? "line-highlight" : ""}><i>{String(index + 1).padStart(2, "0")}</i>{line || " "}</span>)}</pre> : <div className="trace-placeholder"><Layers3 size={24} /><span>Pesan memasuki message queue Windows</span></div>}</div>
    </div>
  </div>;
}

function WizardSimulator() {
  const [stepIndex, setStepIndex] = useState(0);
  const [values, setValues] = useState({ applicationType: "SDI", compoundDocSupport: "None", fileExtension: ".mfc", uiStyle: "Classic", advancedFeatures: [] });
  const current = WIZARD_STEPS[stepIndex];
  const setValue = (key, value) => setValues((old) => ({ ...old, [key]: value }));
  const moveStep = (direction) => {
    let target = stepIndex + direction;
    while (
      target >= 0 &&
      target < WIZARD_STEPS.length &&
      WIZARD_STEPS[target].skipCondition === values.applicationType
    ) target += direction;
    if (target >= 0 && target < WIZARD_STEPS.length) setStepIndex(target);
  };
  const generatedClasses = values.applicationType === "Dialog"
    ? [["CMyApp", "CWinApp"], ["CMainDlg", "CDialog"]]
    : [
        ["CMyApp", "CWinApp"],
        ["CMainFrame", values.applicationType === "MDI" ? "CMDIFrameWnd" : "CFrameWnd"],
        ...(values.applicationType === "MDI" ? [["CChildFrame", "CMDIChildWnd"]] : []),
        ["CMyDoc", "CDocument"],
        ["CMyView", "CView"],
      ];
  const options = current.options || [];
  const selected = values[current.fieldKey];
  const isSelected = (value) => Array.isArray(selected) ? selected.includes(value) : selected === value;
  const toggleOption = (value) => {
    if (current.multi) setValue(current.fieldKey, isSelected(value) ? selected.filter((item) => item !== value) : [...selected, value]);
    else setValue(current.fieldKey, value);
  };
  return <div className="wizard-view">
    <div className="wizard-steps">{WIZARD_STEPS.map((item, index) => <button key={item.id} className={index === stepIndex ? "current" : index < stepIndex ? "passed" : ""} onClick={() => setStepIndex(index)}><span>{index + 1}</span>{item.title}</button>)}</div>
    <div className="wizard-content"><div className="chapter-kicker">MFC APPLICATION WIZARD · STEP {current.stepNumber} OF {WIZARD_STEPS.length}</div><h2>{current.title}</h2><p>{current.description}</p>
      {current.freeText && <label className="wizard-input-label">Ekstensi file<input value={selected} placeholder={current.placeholder} onChange={(event) => setValue(current.fieldKey, event.target.value)} /></label>}
      {options.map((option) => <button key={option.value} className={`wizard-option ${isSelected(option.value) ? "selected" : ""}`} onClick={() => toggleOption(option.value)}><span className="option-check">{isSelected(option.value) && <Check size={14} />}</span><span><strong>{option.label}</strong><small>{option.detail}</small></span></button>)}
      {current.isReview && <div className="generated-preview"><h3>Pratinjau pilihan proyek</h3><p><strong>Jenis:</strong> {values.applicationType} · <strong>UI:</strong> {values.uiStyle} · <strong>Ekstensi:</strong> {values.fileExtension}</p><p><strong>Fitur:</strong> {values.advancedFeatures.join(", ") || "Tidak ada fitur tambahan"}</p><div className="generated-class-list"><strong>Kelas yang digenerate</strong>{generatedClasses.map(([className, baseClass]) => <code key={className}>{className} : public {baseClass}</code>)}</div></div>}
      <div className="wizard-nav"><button disabled={stepIndex === 0} onClick={() => moveStep(-1)}><ArrowLeft size={15} /> Kembali</button><button className="primary-button" disabled={stepIndex === WIZARD_STEPS.length - 1} onClick={() => moveStep(1)}>Lanjut <ArrowRight size={15} /></button></div>
      <h3 className="generated-heading">File yang dibuat Wizard</h3><div className="generated-files">{GENERATED_FILES_EXPLANATION.map((item) => <details key={item.file}><summary><FileText size={14} />{item.file}<ChevronDown size={14} /></summary><p>{item.purpose}</p></details>)}</div>
    </div>
  </div>;
}

const DIALOG_CONTROL_TYPES = [
  { type: "CStatic", label: "Static Text", prefix: "STATIC", caption: "Label" },
  { type: "CEdit", label: "Edit Control", prefix: "EDIT", caption: "" },
  { type: "CButton", label: "Push Button", prefix: "BTN", caption: "Tombol" },
  { type: "Check Box", label: "Check Box", prefix: "CHECK", caption: "Aktif" },
  { type: "CComboBox", label: "Combo Box", prefix: "COMBO", caption: "Pilihan" },
  { type: "CProgressCtrl", label: "Progress Control", prefix: "PROGRESS", caption: "" },
];

const DIALOG_VARIABLE_TYPES = {
  CStatic: ["CStatic", "CString"],
  CEdit: ["CString", "int"],
  CButton: ["CButton"],
  "Check Box": ["BOOL"],
  CComboBox: ["CString"],
  CProgressCtrl: ["CProgressCtrl"],
};

const dialogMemberType = (control) => control.variableType;
const safeCppName = (value, fallback) => {
  const identifier = value.replace(/[^A-Za-z0-9_]/g, "_");
  return /^[A-Za-z_]/.test(identifier) ? identifier : `${fallback}${identifier}`;
};
const safeControlId = (value, fallback) => {
  const normalized = value.toUpperCase().replace(/[^A-Z0-9_]/g, "_");
  return normalized.startsWith("IDC_") ? normalized : `IDC_${normalized || fallback}`;
};

function DialogBuilder({ onNotice }) {
  const [controls, setControls] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [nextId, setNextId] = useState(1);
  const [activeFile, setActiveFile] = useState("MyDialog.cpp");
  const [previewOpen, setPreviewOpen] = useState(false);
  const [formValues, setFormValues] = useState({});
  const [modelValues, setModelValues] = useState({});
  const [testLog, setTestLog] = useState([]);
  const selectedControl = controls.find((control) => control.uid === selectedId);

  const beginPreview = () => {
    const initial = Object.fromEntries(controls.map((control) => [
      control.uid,
      control.type === "Check Box" ? false : control.type === "CComboBox" ? "Pilihan" : control.caption,
    ]));
    setFormValues(initial);
    setModelValues(initial);
    setTestLog([]);
    setPreviewOpen(true);
  };

  useEffect(() => {
    const handleShortcut = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "t") {
        event.preventDefault();
        if (previewOpen) setPreviewOpen(false);
        else beginPreview();
      }
    };
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, [controls, previewOpen]);

  const addControl = (type) => {
    const definition = DIALOG_CONTROL_TYPES.find((item) => item.type === type);
    const uid = nextId;
    const stem = `${definition.prefix.toLowerCase()}${uid}`;
    const control = {
      uid,
      type,
      id: `IDC_${definition.prefix}_${uid}`,
      caption: definition.caption,
      variableType: DIALOG_VARIABLE_TYPES[type][0],
      variableName: `m_${stem}`,
    };
    setControls((items) => [...items, control]);
    setSelectedId(uid);
    setNextId((value) => value + 1);
  };

  const updateSelected = (key, value) => {
    if (!selectedControl) return;
    setControls((items) => items.map((item) => item.uid === selectedId
      ? { ...item, [key]: value }
      : item));
  };

  const removeSelected = () => {
    setControls((items) => items.filter((item) => item.uid !== selectedId));
    setSelectedId(null);
  };

  const generated = useMemo(() => {
    const ids = controls.map((control) => safeControlId(control.id, `CONTROL_${control.uid}`));
    const members = controls.map((control) => safeCppName(control.variableName, "m_control_"));
    const duplicateIds = new Set(ids.filter((id, index) => ids.indexOf(id) !== index));
    const duplicateMembers = new Set(members.filter((name, index) => members.indexOf(name) !== index));
    const resource = [
      "#pragma once",
      "#define IDD_MY_DIALOG 101",
      ...controls.map((control, index) => `#define ${ids[index]} ${1000 + control.uid}`),
    ].join("\n");
    const declarations = controls.map((control, index) =>
      `    ${dialogMemberType(control)} ${members[index]};`).join("\n");
    const exchanges = controls.map((control, index) => {
      const id = ids[index];
      const member = members[index];
      if (control.type === "Check Box") return `    DDX_Check(pDX, ${id}, ${member});`;
      if (control.type === "CEdit") return `    DDX_Text(pDX, ${id}, ${member});`;
      if (control.type === "CComboBox") return `    DDX_CBString(pDX, ${id}, ${member});`;
      if (control.variableType === "CString") return `    DDX_Text(pDX, ${id}, ${member});`;
      return `    DDX_Control(pDX, ${id}, ${member});`;
    });
    const buttons = controls.filter((control) => control.type === "CButton");
    const handlerName = (control) =>
      `OnBnClicked${safeCppName(safeControlId(control.id, `BTN_${control.uid}`).replace(/^IDC_/, ""), "Button")}`;
    const messageEntries = buttons.map((control) =>
      `    ON_BN_CLICKED(${safeControlId(control.id, `BTN_${control.uid}`)}, &CMyDialog::${handlerName(control)})`);
    const handlerDeclarations = buttons.map((control) => `    afx_msg void ${handlerName(control)}();`);
    const handlerDefinitions = buttons.map((control) =>
      `void CMyDialog::${handlerName(control)}()\n{\n    if (!UpdateData(TRUE)) return;\n    // TODO: Jalankan aksi ${safeControlId(control.id, `BTN_${control.uid}`)}.\n}`);
    const header = [
      "#pragma once",
      '#include "resource.h"',
      "#include <afxwin.h>",
      "#include <afxcmn.h>",
      "",
      "class CMyDialog : public CDialog",
      "{",
      "public:",
      "    explicit CMyDialog(CWnd* parent = NULL) : CDialog(IDD_MY_DIALOG, parent) {}",
      "protected:",
      declarations || "    // Tambahkan kontrol melalui Dialog Builder.",
      "    virtual void DoDataExchange(CDataExchange* pDX);",
      ...handlerDeclarations,
      "    DECLARE_MESSAGE_MAP()",
      "};",
    ].join("\n");
    const implementation = [
      '#include "stdafx.h"',
      '#include "MyDialog.h"',
      "",
      "BEGIN_MESSAGE_MAP(CMyDialog, CDialog)",
      ...messageEntries,
      "END_MESSAGE_MAP()",
      "",
      "void CMyDialog::DoDataExchange(CDataExchange* pDX)",
      "{",
      "    CDialog::DoDataExchange(pDX);",
      ...(exchanges.length ? exchanges : ["    // Binding DDX akan dibuat saat kontrol ditambahkan."]),
      "}",
      "",
      ...handlerDefinitions,
    ].join("\n");
    return {
      files: [
        { name: "resource.h", code: resource },
        { name: "MyDialog.h", code: header },
        { name: "MyDialog.cpp", code: implementation },
      ],
      warnings: [
        ...[...duplicateIds].map((id) => `Control ID ${id} digunakan lebih dari sekali.`),
        ...[...duplicateMembers].map((name) => `Nama member ${name} digunakan lebih dari sekali.`),
      ],
    };
  }, [controls]);

  const selectedFile = generated.files.find((file) => file.name === activeFile) || generated.files[0];
  const logAction = (message) => setTestLog((items) => [
    `${new Date().toLocaleTimeString()}  ${message}`,
    ...items,
  ].slice(0, 8));
  const updateData = (saveAndValidate) => {
    if (saveAndValidate) {
      setModelValues(formValues);
      logAction("UpdateData(TRUE) -> kontrol ditransfer ke member; validasi DDX/DDV selesai.");
    } else {
      setFormValues(modelValues);
      logAction("UpdateData(FALSE) -> nilai member ditransfer kembali ke kontrol.");
    }
  };
  const copyGenerated = async () => {
    try {
      await navigator.clipboard.writeText(selectedFile.code);
      onNotice(`${selectedFile.name} disalin ke clipboard.`);
    } catch (error) {
      onNotice(`Gagal menyalin kode: ${error.message}`);
    }
  };
  const changeFormValue = (uid, value) =>
    setFormValues((values) => ({ ...values, [uid]: value }));

  return <div className="dialog-builder">
    <div className="dialog-builder-toolbar">
      <div>
        <strong>Resource Editor · Dialog Template</strong>
        <span>Tambahkan kontrol, pilih untuk mengubah properties.</span>
      </div>
      <button className="primary-button" onClick={beginPreview}><Play size={14} />Test Dialog (Ctrl+T)</button>
    </div>
    <div className="dialog-builder-main">
      <section className="dialog-canvas-panel">
        <div className="dialog-panel-heading">DIALOG CANVAS</div>
        <div className="classic-dialog-canvas">
          <div className="classic-dialog-title">My Dialog</div>
          <div className="dialog-control-canvas">
            {!controls.length && <div className="canvas-empty">Tambahkan kontrol dari Toolbox untuk mulai merancang dialog.</div>}
            {controls.map((control) => <button
              type="button"
              key={control.uid}
              className={`canvas-control ${selectedId === control.uid ? "selected" : ""} type-${control.type.replace(/[^a-z0-9]/gi, "").toLowerCase()}`}
              onClick={() => setSelectedId(control.uid)}
              title={`${control.type} · ${control.id}`}
            >
              {control.type === "CEdit" ? <span className="mock-edit">{control.caption || " "}</span>
                : control.type === "Check Box" ? <span>☐ {control.caption}</span>
                  : control.type === "CProgressCtrl" ? <span className="mock-progress"><i /></span>
                    : control.type === "CComboBox" ? <span>{control.caption}<b>⌄</b></span>
                      : control.caption || control.type}
            </button>)}
          </div>
          <div className="dialog-canvas-buttons"><span>OK</span><span>Cancel</span></div>
        </div>
      </section>
      <aside className="dialog-properties">
        <div className="dialog-panel-heading">TOOLBOX</div>
        <div className="dialog-toolbox">{DIALOG_CONTROL_TYPES.map((item) => <button key={item.type} onClick={() => addControl(item.type)}><Plus size={13} />{item.label}</button>)}</div>
        <div className="dialog-panel-heading properties-heading">PROPERTIES {selectedControl ? `· ${selectedControl.type}` : ""}</div>
        {selectedControl ? <div className="dialog-property-fields">
          <label>Control ID<input value={selectedControl.id} onChange={(event) => updateSelected("id", event.target.value)} /></label>
          <label>Caption<input value={selectedControl.caption} onChange={(event) => updateSelected("caption", event.target.value)} /></label>
          <label>Variabel DDX<select value={selectedControl.variableType} onChange={(event) => updateSelected("variableType", event.target.value)}>{DIALOG_VARIABLE_TYPES[selectedControl.type].map((type) => <option key={type}>{type}</option>)}</select></label>
          <label>Nama member<input value={selectedControl.variableName} onChange={(event) => updateSelected("variableName", event.target.value)} /></label>
          <button className="remove-control" onClick={removeSelected}><Trash2 size={13} />Hapus kontrol</button>
        </div> : <p className="property-empty">Pilih kontrol di canvas untuk mengedit properties.</p>}
      </aside>
    </div>
    <section className="dialog-code-generator">
      <div className="dialog-code-tabs">{generated.files.map((file) => <button key={file.name} className={selectedFile.name === file.name ? "active" : ""} onClick={() => setActiveFile(file.name)}><Code2 size={13} />{file.name}</button>)}<button className="copy-generated" onClick={copyGenerated}><Copy size={13} />Copy Code</button></div>
      {generated.warnings.length > 0 && <div className="dialog-validation">{generated.warnings.join(" ")}</div>}
      <pre className="dialog-generated-code"><code>{selectedFile.code}</code></pre>
    </section>
    {previewOpen && <div className="dialog-preview-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setPreviewOpen(false); }}>
      <section className="dialog-preview" role="dialog" aria-modal="true" aria-labelledby="dialog-preview-title">
        <div className="dialog-preview-title"><strong id="dialog-preview-title">My Dialog · Test Preview</strong><button className="icon-button" onClick={() => setPreviewOpen(false)} aria-label="Tutup preview"><X size={16} /></button></div>
        <div className="dialog-preview-controls">{controls.map((control) => <label className="preview-control" key={control.uid}>
          <span>{control.caption || control.id}</span>
          {control.type === "CEdit" && <input value={formValues[control.uid] ?? ""} onChange={(event) => changeFormValue(control.uid, event.target.value)} />}
          {control.type === "CComboBox" && <select value={formValues[control.uid] ?? "Pilihan"} onChange={(event) => changeFormValue(control.uid, event.target.value)}><option>Pilihan</option><option>Opsi kedua</option></select>}
          {control.type === "Check Box" && <input type="checkbox" checked={!!formValues[control.uid]} onChange={(event) => changeFormValue(control.uid, event.target.checked)} />}
          {control.type === "CButton" && <button className="secondary-button" onClick={() => { updateData(true); logAction(`BN_CLICKED ${safeControlId(control.id, `BTN_${control.uid}`)} diterima.`); }}>{control.caption || "Tombol"}</button>}
          {control.type === "CProgressCtrl" && <progress max="100" value="50" />}
          {control.type === "CStatic" && <output>{control.caption}</output>}
        </label>)}
        {!controls.length && <p className="property-empty">Tambahkan kontrol sebelum menguji dialog.</p>}</div>
        <div className="dialog-preview-actions"><button className="secondary-button" onClick={() => updateData(true)}>UpdateData(TRUE)</button><button className="secondary-button" onClick={() => updateData(false)}>UpdateData(FALSE)</button><button className="secondary-button" onClick={() => setPreviewOpen(false)}>Cancel</button><button className="primary-button" onClick={() => { updateData(true); logAction("Dialog modal mengembalikan IDOK."); setPreviewOpen(false); }}>OK</button></div>
        <div className="dialog-test-log"><strong>Execution Log</strong>{testLog.length ? testLog.map((entry, index) => <span key={`${entry}-${index}`}>{entry}</span>) : <span>Log UpdateData dan event kontrol akan muncul di sini.</span>}</div>
      </section>
    </div>}
  </div>;
}

function GdiVisualizer() {
  const [mapMode, setMapMode] = useState("MM_TEXT");
  const [scrollX, setScrollX] = useState(0);
  const [scrollY, setScrollY] = useState(0);
  const [doubleBuffer, setDoubleBuffer] = useState(true);
  const [frame, setFrame] = useState(0);
  const [devicePoint, setDevicePoint] = useState({ x: 120, y: 90 });
  const canvasRef = useRef(null);

  useEffect(() => {
    const timer = window.setInterval(() => setFrame((value) => value + 1), 180);
    return () => window.clearInterval(timer);
  }, []);

  const logicalPoint = useMemo(() => {
    if (!devicePoint) return null;
    if (mapMode === "MM_TEXT") {
      return { x: devicePoint.x + scrollX, y: devicePoint.y + scrollY };
    }
    return {
      x: Math.round(devicePoint.x * 100 / 96) + scrollX,
      y: -Math.round(devicePoint.y * 100 / 96) + scrollY,
    };
  }, [devicePoint, mapMode, scrollX, scrollY]);
  const movingLeft = 24 + ((frame * 2.4) % 70);
  const movingTop = 42 + (Math.sin(frame / 6) + 1) * 24;
  const cursorMove = (event) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    setDevicePoint({
      x: Math.round(event.clientX - rect.left),
      y: Math.round(event.clientY - rect.top),
    });
  };
  const sampleCode = doubleBuffer
    ? `void CGdiDemoView::OnDraw(CDC* screenDC)
{
    CRect client;
    GetClientRect(&client);
    CDC memDC;
    CBitmap backBuffer;
    if (!memDC.CreateCompatibleDC(screenDC)) {
        DrawScene(screenDC);
        return;
    }
    if (!backBuffer.CreateCompatibleBitmap(screenDC, client.Width(), client.Height())) {
        DrawScene(screenDC);
        return;
    }
    CBitmap* oldBitmap = memDC.SelectObject(&backBuffer);
    memDC.FillSolidRect(client, RGB(255, 255, 255));
    DrawScene(&memDC); // Gambar satu frame penuh ke back buffer.
    screenDC->BitBlt(0, 0, client.Width(), client.Height(),
                     &memDC, 0, 0, SRCCOPY);
    memDC.SelectObject(oldBitmap); // Restore sebelum bitmap dihancurkan.
}

BOOL CGdiDemoView::OnEraseBkgnd(CDC*)
{
    return TRUE; // Background diisi lengkap pada setiap frame buffer.
}`
    : `void CGdiDemoView::OnDraw(CDC* screenDC)
{
    CRect client;
    GetClientRect(&client);
    screenDC->FillSolidRect(client, RGB(255, 255, 255));
    DrawScene(screenDC); // Erase lalu gambar langsung ke screen DC.
}

BOOL CGdiDemoView::OnEraseBkgnd(CDC* dc)
{
    return CView::OnEraseBkgnd(dc); // Terjadi pass erase terpisah: tampak flicker.
}`;

  return <div className="gdi-visualizer">
    <div className="gdi-intro"><div><div className="chapter-kicker">GDI COORDINATE LAB</div><h2>Mapping Mode & Double Buffering</h2><p>Gerakkan pointer di kanvas, ubah logical scroll position, lalu bandingkan device/client point dengan logical document point sesudah DPtoLP.</p></div></div>
    <div className="gdi-controls">
      <label>Mapping mode<select value={mapMode} onChange={(event) => setMapMode(event.target.value)}><option value="MM_TEXT">MM_TEXT · pixel, Y ke bawah</option><option value="MM_LOENGLISH">MM_LOENGLISH · 0.01 inci, Y ke atas</option></select></label>
      <label className="gdi-range">Scroll X (LP)<input type="range" min="-200" max="200" step="10" value={scrollX} onChange={(event) => setScrollX(Number(event.target.value))} /><output>{scrollX}</output></label>
      <label className="gdi-range">Scroll Y (LP)<input type="range" min="-200" max="200" step="10" value={scrollY} onChange={(event) => setScrollY(Number(event.target.value))} /><output>{scrollY}</output></label>
    </div>
    <div className="gdi-coordinate-layout">
      <div className={`gdi-canvas ${mapMode === "MM_LOENGLISH" ? "logical-y-up" : ""}`} ref={canvasRef} onMouseMove={cursorMove} onMouseLeave={() => setDevicePoint(null)}>
        <div className="gdi-origin"><span>origin (0,0)</span></div>
        <div className="gdi-scroll-shape" style={{ transform: `translate(${-scrollX * 0.3}px, ${-scrollY * 0.3}px)` }}>
          <div className={`gdi-animated-object ${doubleBuffer ? "stable-frame" : "flicker-frame"}`} style={{ left: `${movingLeft}%`, top: `${movingTop}%`, opacity: doubleBuffer ? 1 : frame % 2 ? 0.35 : 1 }}>
            <span>GDI object</span>
          </div>
        </div>
        {devicePoint && <div className="gdi-cursor-marker" style={{ left: devicePoint.x, top: devicePoint.y }} />}
        <div className="gdi-canvas-hint">Gerakkan pointer di area ini</div>
      </div>
      <div className="gdi-coordinate-readout">
        <div className="dialog-panel-heading">POINT TRANSFORM</div>
        <div className="coordinate-value"><span>Device Point (DP)</span><code>({devicePoint?.x ?? "--"}, {devicePoint?.y ?? "--"}) px</code></div>
        <div className="coordinate-arrow">OnPrepareDC(&amp;dc) → DPtoLP(&amp;point)</div>
        <div className="coordinate-value logical"><span>Logical Point (LP)</span><code>({devicePoint ? logicalPoint.x : "--"}, {devicePoint ? logicalPoint.y : "--"}) {mapMode === "MM_TEXT" ? "px" : "0.01 in"}</code></div>
        <p>Scroll position: ({scrollX}, {scrollY}) LP · simulasi mapping layar 96 DPI.</p>
        <small>{mapMode === "MM_TEXT" ? "Pada MM_TEXT, LP dan DP berskala 1:1; Y positif ke bawah." : "Pada MM_LOENGLISH, 100 LP = 1 inci; DPtoLP membalik tanda Y."}</small>
      </div>
    </div>
    <section className="buffer-lab">
      <div className="buffer-heading"><div><h3>Render pipeline</h3><p>Animasi menggambar objek berulang pada satu surface.</p></div><div className="buffer-toggle"><button className={!doubleBuffer ? "active flicker" : ""} onClick={() => setDoubleBuffer(false)}>Single Buffering (Flicker)</button><button className={doubleBuffer ? "active" : ""} onClick={() => setDoubleBuffer(true)}>Double Buffering (MemDC + BitBlt)</button></div></div>
      <div className={`buffer-stage ${doubleBuffer ? "buffer-stage-double" : "buffer-stage-single"}`}>
        {!doubleBuffer && <div className="screen-dc-label">Screen DC · erase → draw → erase</div>}
        {doubleBuffer && <div className="buffer-flow"><span>Back Buffer Bitmap</span><b>BitBlt (SRCCOPY) →</b><span>Screen DC</span></div>}
        <div className="buffer-animation">
          <div className={`buffer-animation-object ${doubleBuffer ? "stable-frame" : "flicker-frame"}`} style={{ left: `${movingLeft}%`, top: `${movingTop}%`, opacity: doubleBuffer ? 1 : frame % 2 ? 0.35 : 1 }}>Ellipse / GDI</div>
        </div>
        {!doubleBuffer && <div className="buffer-status warning">Intermediate erase/draw frames terlihat pada layar.</div>}
        {doubleBuffer && <div className="buffer-status">Frame lengkap disiapkan off-screen lalu dipresentasikan sebagai satu blit.</div>}
      </div>
      <div className="gdi-code-panel"><div className="code-file-heading"><span>{doubleBuffer ? "GdiDemoView.cpp · Memory DC pattern" : "GdiDemoView.cpp · Direct screen drawing"}</span><Code2 size={14} /></div><pre><code>{sampleCode}</code></pre></div>
    </section>
  </div>;
}

function SystemSocketTracer() {
  const [mode, setMode] = useState("thread");
  const [safe, setSafe] = useState(true);
  const [step, setStep] = useState(0);
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [logs, setLogs] = useState([]);
  const [tcpStep, setTcpStep] = useState(-1);

  const threadSteps = safe
    ? [
      { title: "Worker menghitung", code: "value = CalculateProgress();", log: "Worker thread: pekerjaan latar belakang menghasilkan nilai progress.", value: 18 },
      { title: "Kirim pesan", code: "::PostMessage(hWnd, WM_APP_PROGRESS, value, 0);", log: "Worker thread: WM_APP_PROGRESS masuk ke queue thread pemilik HWND.", value: 42 },
      { title: "Handler UI menerima", code: "ON_MESSAGE(WM_APP_PROGRESS, &CMainDlg::OnWorkerProgress)", log: "UI thread: message pump menjalankan handler ON_MESSAGE.", value: 72 },
      { title: "Kontrol diperbarui", code: "LRESULT CMainDlg::OnWorkerProgress(WPARAM value, LPARAM) { m_progress.SetPos((int)value); return 0; }", log: "UI thread: CProgressCtrl::SetPos berjalan pada thread yang memiliki window.", value: 100 },
    ]
    : [
      { title: "Worker menghitung", code: "value = CalculateProgress();", log: "Worker thread: pekerjaan latar belakang menghasilkan nilai progress.", value: 18 },
      { title: "Panggilan langsung ke CWnd", code: "pDlg->m_progress.SetPos(value);", log: "Worker thread: mencoba memanggil wrapper CWnd/CProgressCtrl milik UI.", value: 42 },
      { title: "Debug assertion", code: "ASSERT(::IsWindow(m_hWnd)); // akses HWND dari thread yang salah", log: "Debug build: ilustrasi assertion/thread-affinity failure; kontrol tidak diperbarui.", value: 42 },
    ];

  useEffect(() => {
    if (!running) return undefined;
    if (step >= threadSteps.length) {
      setRunning(false);
      return undefined;
    }
    const timer = window.setTimeout(() => {
      const current = threadSteps[step];
      setLogs((items) => [...items, current.log]);
      setProgress(current.value);
      setStep((value) => value + 1);
    }, 720);
    return () => window.clearTimeout(timer);
  }, [running, safe, step, threadSteps.length]);

  const startWorkerScenario = (useSafeMessage) => {
    setSafe(useSafeMessage);
    setStep(0);
    setProgress(0);
    setLogs([]);
    setRunning(true);
  };

  const tcpStages = [
    { title: "Create", code: "socket.Create(port, SOCK_STREAM, FD_ACCEPT | FD_CLOSE);", detail: "Server membuat TCP socket dan mendaftarkan event yang ingin diterima." },
    { title: "Listen", code: "socket.Listen(backlog);", detail: "Socket masuk state listening; backlog mengatur antrean koneksi yang menunggu." },
    { title: "Accept / OnAccept", code: "void CServer::OnAccept(int error) { Accept(m_peer); }", detail: "FD_ACCEPT memicu callback; koneksi baru dipindahkan ke socket peer terpisah." },
    { title: "OnReceive", code: "void CPeer::OnReceive(int error) { Receive(buffer, sizeof(buffer)); }", detail: "FD_READ memberi tahu bahwa byte tersedia; aplikasi tetap harus merangkai frame TCP." },
    { title: "Close / OnClose", code: "void CPeer::OnClose(int error) { Close(); }", detail: "Peer menutup koneksi; handler melepas state dan resource socket." },
  ];

  return <div className="system-socket-lab">
    <div className="system-lab-heading">
      <div><div className="chapter-kicker">SYSTEM & NETWORK LAB</div><h2>Multithreading UI-Safe & Socket Tracer</h2><p>Bandingkan komunikasi worker ke UI dan telusuri state machine TCP berbasis callback MFC.</p></div>
      <div className="system-mode-tabs">
        <button className={mode === "thread" ? "active" : ""} onClick={() => { setRunning(false); setMode("thread"); }}>Worker → UI Thread</button>
        <button className={mode === "socket" ? "active" : ""} onClick={() => { setRunning(false); setMode("socket"); }}>TCP CAsyncSocket</button>
      </div>
    </div>
    {mode === "thread" ? <section className="thread-simulation">
      <div className="simulation-controls">
        <button className="danger-button" onClick={() => startWorkerScenario(false)}>Unsafe Direct Call</button>
        <button className="primary-button" onClick={() => startWorkerScenario(true)}>Safe PostMessage</button>
        <span>Simulasi tidak mengakses HWND sungguhan; assertion ditampilkan sebagai ilustrasi.</span>
      </div>
      <div className="thread-flow">
        <article className={`thread-node ${step > 0 ? "visited" : "active"}`}><strong>Worker Thread</strong><small>komputasi / akuisisi data</small><code>AfxBeginThread(MyThreadProc,...)</code></article>
        <div className={`thread-arrow ${step > 1 ? "flowing" : ""}`}>{safe ? "::PostMessage →" : "direct CWnd call →"}</div>
        <article className={`thread-node ${safe && step >= 2 ? "active" : !safe && step >= 2 ? "thread-error" : ""}`}><strong>{safe ? "UI Message Queue" : "CWnd wrapper"}</strong><small>{safe ? "WM_APP_PROGRESS" : "akses lintas-thread"}</small><code>{safe ? "ON_MESSAGE(...)" : "ASSERT(::IsWindow)"}</code></article>
        <div className={`thread-arrow ${safe && step >= 3 ? "flowing" : ""}`}>dispatch →</div>
        <article className={`thread-node ${safe && step >= 3 ? "active" : ""}`}><strong>Main UI Thread</strong><small>pemilik HWND & kontrol</small><code>m_progress.SetPos(value)</code></article>
      </div>
      <div className="thread-progress"><div><span>UI progress control</span><strong>{progress}%</strong></div><progress max="100" value={progress} /></div>
      <div className="system-code-log">
        <div className="system-code"><div className="dialog-panel-heading">{step > 0 ? threadSteps[Math.min(step - 1, threadSteps.length - 1)].title : "Pilih skenario untuk memulai"}</div><pre><code>{step > 0 ? threadSteps[Math.min(step - 1, threadSteps.length - 1)].code : "UINT MyThreadProc(LPVOID context) { /* background work */ }"}</code></pre></div>
        <div className="system-log"><div className="dialog-panel-heading">EXECUTION LOG</div>{logs.length ? logs.map((entry, index) => <p key={`${entry}-${index}`}>{entry}</p>) : <p>Log langkah thread akan muncul setelah simulasi dijalankan.</p>}</div>
      </div>
      <div className="system-note"><strong>Catatan thread-safety</strong><span>HWND dapat dipakai sebagai tujuan pesan, tetapi jangan berbagi CWnd* lintas-thread atau mengubah kontrol dari worker. Context dan event pembatalan harus hidup sampai worker selesai.</span></div>
    </section> : <section className="socket-simulation">
      <div className="socket-controls"><p>Langkahkan koneksi TCP dari pembuatan listener sampai penutupan peer. Setiap callback berjalan melalui message pump.</p><div><button className="secondary-button" onClick={() => setTcpStep(-1)}>Reset</button><button className="primary-button" onClick={() => setTcpStep((value) => Math.min(value + 1, tcpStages.length - 1))} disabled={tcpStep === tcpStages.length - 1}>Langkah berikutnya</button></div></div>
      <div className="socket-state-flow">{tcpStages.map((stage, index) => <Fragment key={stage.title}><div className={`socket-state ${tcpStep === index ? "active" : tcpStep > index ? "complete" : ""}`}><span>{String(index + 1).padStart(2, "0")}</span><strong>{stage.title}</strong></div>{index < tcpStages.length - 1 && <div className={`socket-state-arrow ${tcpStep > index ? "complete" : ""}`}>→</div>}</Fragment>)}</div>
      <div className="socket-stage-detail"><div><div className="chapter-kicker">{tcpStep < 0 ? "STATE MACHINE" : `STATE ${tcpStep + 1} / ${tcpStages.length}`}</div><h3>{tcpStep < 0 ? "Siap membuat koneksi" : tcpStages[tcpStep].title}</h3><p>{tcpStep < 0 ? "Klik Langkah berikutnya untuk memulai lifecycle socket." : tcpStages[tcpStep].detail}</p></div><div className="system-code"><div className="dialog-panel-heading">CALLBACK / MFC CODE</div><pre><code>{tcpStep < 0 ? "AfxSocketInit();\nCAsyncSocket socket;" : tcpStages[tcpStep].code}</code></pre></div></div>
      <div className="system-note"><strong>TCP adalah byte stream</strong><span>OnReceive menandakan byte tersedia, bukan satu pesan lengkap. Gunakan buffer per koneksi, framing protokol, batas ukuran, dan penanganan WSAEWOULDBLOCK.</span></div>
    </section>}
  </div>;
}

function DllMemoryLab() {
  const [mode, setMode] = useState("dll");
  const [managed, setManaged] = useState(true);
  const [dllExecuted, setDllExecuted] = useState(false);
  const [memoryExecuted, setMemoryExecuted] = useState(false);
  const [allocationSelected, setAllocationSelected] = useState(false);

  const runDll = () => setDllExecuted(true);
  const runMemory = () => {
    setMemoryExecuted(true);
    setAllocationSelected(false);
  };

  return <div className="dll-memory-lab">
    <div className="system-lab-heading">
      <div><div className="chapter-kicker">ADVANCED MFC LAB</div><h2>DLL Module State & Memory Leak Tracer</h2><p>Telusuri pemilihan resource lintas modul dan cara membaca diagnostic allocation pada Debug build.</p></div>
      <div className="system-mode-tabs">
        <button className={mode === "dll" ? "active" : ""} onClick={() => setMode("dll")}>DLL Resource State</button>
        <button className={mode === "memory" ? "active" : ""} onClick={() => setMode("memory")}>Memory Leak Analyzer</button>
      </div>
    </div>
    {mode === "dll" ? <section className="dll-resource-mode">
      <div className="dll-controls">
        <label className="dll-state-switch">
          <input type="checkbox" checked={managed} onChange={(event) => { setManaged(event.target.checked); setDllExecuted(false); }} />
          <span>AFX_MANAGE_STATE(AfxGetStaticModuleState())</span>
        </label>
        <button className="primary-button" onClick={runDll}><Play size={14} /> Run ShowDllDialog()</button>
      </div>
      <div className="dll-module-flow">
        <article className="dll-module-card"><strong>MyApp.exe</strong><small>Caller · host module</small><code>Call ShowDllDialog()</code><code>resource: IDD_MAIN</code></article>
        <div className={`dll-state-arrow ${dllExecuted ? "active" : ""}`}>{managed ? "AFX_MODULE_STATE → Plugin.dll" : "state host tetap aktif →"}</div>
        <article className={`dll-module-card ${dllExecuted && managed ? "module-success" : dllExecuted ? "module-error" : ""}`}><strong>Plugin.dll</strong><small>{managed ? "module/resource state aktif" : "resource dicari memakai state host"}</small><code>IDD_DIALOG1 = 4100</code><code>{dllExecuted ? managed ? "FindResource: FOUND" : "FindResource: not found / wrong module" : "menunggu pemanggilan"}</code></article>
      </div>
      <div className={`dll-result ${dllExecuted ? managed ? "success" : "failure" : ""}`}>
        <strong>{!dllExecuted ? "Simulasi siap" : managed ? "Dialog plugin ditemukan" : "Resource lookup salah"}</strong>
        <span>{!dllExecuted ? "Ubah switch untuk membandingkan state, lalu jalankan fungsi ekspor." : managed ? "State DLL dipasang sebelum constructor CDialog dan pemuatan resource berjalan." : "Fungsi ekspor masih memakai state MyApp.exe; resource IDD_DIALOG1 tidak ditemukan pada host."}</span>
      </div>
      <div className="dll-code-panel">
        <div className="dialog-panel-heading">PluginExports.cpp</div>
        <pre><code>{`BOOL WINAPI ShowDllDialog(HWND owner)
{
    ${managed ? "AFX_MANAGE_STATE(AfxGetStaticModuleState());" : "// AFX_MANAGE_STATE tidak aktif"}
    CPluginDialog dialog(CWnd::FromHandle(owner));
    return dialog.DoModal() == IDOK;
}`}</code></pre>
      </div>
      <div className="system-note"><strong>Module state bukan sekadar HINSTANCE</strong><span>Regular DLL dinamis perlu mengalihkan AFX_MODULE_STATE di exported entry point sebelum menggunakan resource, runtime class, atau service MFC milik DLL. Extension DLL memakai integrasi CDynLinkLibrary.</span></div>
    </section> : <section className="memory-analyzer-mode">
      <div className="memory-controls">
        <p>Jalankan skenario Debug yang sengaja membocorkan satu object, lalu pilih nomor allocation untuk melihat langkah breakpoint CRT.</p>
        <button className="primary-button" onClick={runMemory}><Play size={14} /> Run Debug & Exit App</button>
      </div>
      <div className="memory-code-output">
        <div className="dll-code-panel"><div className="dialog-panel-heading">LeakScenario.cpp</div><pre><code>{`#ifdef _DEBUG
#define new DEBUG_NEW
#endif

void RunScenario()
{
    CTrackedObject* leaked = new CTrackedObject;
    ASSERT_VALID(leaked);
    // Tidak ada delete: allocation tersisa saat exit.
}`}</code></pre></div>
        <div className="memory-output-window">
          <div className="dialog-panel-heading">VISUAL STUDIO 2010 · OUTPUT</div>
          {memoryExecuted ? <div className="memory-output-lines">
            <p>Detected memory leaks!</p>
            <p>Dumping objects -&gt;</p>
            <button className={`allocation-link ${allocationSelected ? "selected" : ""}`} onClick={() => setAllocationSelected(true)}><code>{`{148} normal block at 0x00A41F20, 12 bytes long.`}</code></button>
            <p>Object dump complete.</p>
          </div> : <p className="memory-placeholder">Output leak report akan muncul setelah simulasi dijalankan.</p>}
        </div>
      </div>
      {allocationSelected && <div className="allocation-detail"><strong>Allocation {`{148}`} dipilih</strong><span>Pasang _CrtSetBreakAlloc(148) sebelum allocation tersebut pada Debug run berikutnya. Gunakan CMemoryState::Checkpoint() sebelum/sesudah operasi dan Difference() untuk mempersempit scope.</span><code>_CrtSetBreakAlloc(148); // break saat allocation sequence terjadi</code></div>}
      <div className="system-note"><strong>Simulasi diagnostic, bukan profiler heap</strong><span>Nomor allocation dapat berubah antar-run. DEBUG_NEW memberi file/baris pada MFC Debug allocation; CMemoryState membandingkan snapshot dan bukan bukti otomatis bahwa setiap delta adalah leak.</span></div>
    </section>}
  </div>;
}

function VisualLab({ onNotice }) {
  const [activeLab, setActiveLab] = useState("hierarchy");
  const tabs = [
    ["hierarchy", "Hierarki Kelas", Layers3],
    ["tracer", "Message Map Tracer", Code2],
    ["wizard", "Wizard Simulator", Settings],
    ["dialog", "Dialog Builder", Plus],
    ["gdi", "GDI Visualizer", Ruler],
    ["system", "Thread & Socket", Layers3],
    ["dll", "DLL & Memory", Code2],
  ];
  return <main className="reader wide-reader">
    <div className="breadcrumb">MFC ACADEMY <ChevronRight size={13} /> VISUAL LAB</div>
    <div className="chapter-kicker">EKSPERIMEN INTERAKTIF</div><h1>Visual Lab</h1>
    <p className="chapter-summary">Jelajahi hierarki MFC, message routing, konfigurasi proyek, dialog DDX/DDV, GDI, thread-safety, socket, DLL state, dan memory diagnostics.</p>
    <div className="lab-tabs">{tabs.map(([id, label, Icon]) => <button key={id} className={activeLab === id ? "active" : ""} onClick={() => setActiveLab(id)}><Icon size={16} />{label}</button>)}</div>
    <div className="lab-surface">{activeLab === "hierarchy" ? <ClassHierarchyLab /> : activeLab === "tracer" ? <MessageTracer /> : activeLab === "wizard" ? <WizardSimulator /> : activeLab === "dialog" ? <DialogBuilder onNotice={onNotice} /> : activeLab === "gdi" ? <GdiVisualizer /> : activeLab === "system" ? <SystemSocketTracer /> : <DllMemoryLab />}</div>
  </main>;
}

function CheatSheet({ initialQuery = "", onInitialQueryConsumed = () => {} }) {
  const [category, setCategory] = useState("Semua");
  const [query, setQuery] = useState("");
  useEffect(() => {
    if (!initialQuery) return;
    setQuery(initialQuery);
    onInitialQueryConsumed();
  }, [initialQuery, onInitialQueryConsumed]);
  const entries = CHEAT_SHEET_ENTRIES.filter((entry) => (category === "Semua" || entry.category === category) && `${entry.name} ${entry.description} ${entry.syntax}`.toLowerCase().includes(query.toLowerCase()));
  return <main className="reader wide-reader">
    <div className="breadcrumb">MFC ACADEMY <ChevronRight size={13} /> REFERENSI CEPAT</div>
    <div className="chapter-kicker">MSDN QUICK REFERENCE</div><h1>Cheat Sheet MFC</h1>
    <p className="chapter-summary">Kamus macro, fungsi, dan tipe data penting untuk membaca serta menulis aplikasi MFC klasik.</p>
    <div className="cheat-controls"><div className="cheat-search"><Search size={16} /><input placeholder="Cari nama, tipe, atau deskripsi..." value={query} onChange={(event) => setQuery(event.target.value)} /></div><select value={category} onChange={(event) => setCategory(event.target.value)}>{CHEAT_SHEET_CATEGORIES.map((item) => <option key={item}>{item}</option>)}</select></div>
    <p className="result-count">{entries.length} referensi</p>
    <div className="cheat-grid">{entries.map((entry) => <article className="cheat-card" key={entry.name}><div className="cheat-card-top"><span>{entry.category}</span><code>{entry.header}</code></div><h2>{entry.name}</h2><p>{entry.description}</p><div className="cheat-syntax"><code>{entry.syntax}</code></div><pre>{entry.snippet}</pre></article>)}</div>
    {!entries.length && <div className="empty-state">Tidak ada referensi yang cocok. Coba kata kunci atau kategori lain.</div>}
  </main>;
}

const GLOSSARY_PAGE_SIZE = 24;

function GlossaryPagination({ currentPage, pageCount, onPageChange }) {
  if (pageCount <= 1) return null;
  const firstPage = Math.max(1, Math.min(currentPage - 2, pageCount - 4));
  const pages = Array.from({ length: Math.min(5, pageCount) }, (_, index) => firstPage + index);
  return (
    <nav className="glossary-pagination" aria-label="Navigasi halaman kamus istilah">
      <button type="button" className="glossary-page-button" onClick={() => onPageChange(currentPage - 1)} disabled={currentPage === 1}>
        <ArrowLeft size={14} /> Sebelumnya
      </button>
      <div className="glossary-page-list">
        {pages.map((pageNumber) => (
          <button
            type="button"
            className={`glossary-page-button${pageNumber === currentPage ? " active" : ""}`}
            key={pageNumber}
            onClick={() => onPageChange(pageNumber)}
            aria-label={`Halaman ${pageNumber}`}
            aria-current={pageNumber === currentPage ? "page" : undefined}
          >
            {pageNumber}
          </button>
        ))}
      </div>
      <span className="glossary-page-status">Halaman {currentPage} dari {pageCount}</span>
      <button type="button" className="glossary-page-button" onClick={() => onPageChange(currentPage + 1)} disabled={currentPage === pageCount}>
        Berikutnya <ArrowRight size={14} />
      </button>
    </nav>
  );
}

function Glossary({ initialQuery = "", onInitialQueryConsumed = () => {} }) {
  const [query, setQuery] = useState(initialQuery);
  const [page, setPage] = useState(1);
  useEffect(() => {
    if (!initialQuery) return;
    setQuery(initialQuery);
    setPage(1);
    onInitialQueryConsumed();
  }, [initialQuery, onInitialQueryConsumed]);
  const normalizedQuery = query.toLocaleLowerCase();
  const terms = glossaryTerms.filter((entry) =>
    `${entry.term} ${entry.shortDesc} ${entry.analogy}`.toLocaleLowerCase().includes(normalizedQuery),
  );
  const pageCount = Math.ceil(terms.length / GLOSSARY_PAGE_SIZE);
  const currentPage = Math.min(page, pageCount || 1);
  const pageTerms = terms.slice((currentPage - 1) * GLOSSARY_PAGE_SIZE, currentPage * GLOSSARY_PAGE_SIZE);
  return (
    <main className="reader wide-reader">
      <div className="breadcrumb">MFC ACADEMY <ChevronRight size={13} /> KAMUS ISTILAH</div>
      <div className="chapter-kicker">GLOSARIUM INTERAKTIF</div>
      <h1>Kamus Istilah MFC</h1>
      <p className="chapter-summary">Cari istilah teknis, baca penjelasan singkatnya, lalu lihat analogi sederhana. Di seluruh materi, istilah yang bergaris bawah putus-putus bisa kamu klik atau arahkan kursor ke sana.</p>
      <label className="glossary-search">
        <Search size={16} />
        <input value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} placeholder="Cari istilah atau penjelasan..." />
      </label>
      <p className="result-count">
        Menampilkan {terms.length ? (currentPage - 1) * GLOSSARY_PAGE_SIZE + 1 : 0} sampai {Math.min(currentPage * GLOSSARY_PAGE_SIZE, terms.length)} dari {terms.length} istilah yang cocok ({glossaryTerms.length} total)
      </p>
      <GlossaryPagination currentPage={currentPage} pageCount={pageCount} onPageChange={setPage} />
      <div className="glossary-grid">
        {pageTerms.map((entry) => (
          <article className="glossary-card" key={entry.term}>
            <h2>{entry.term}</h2>
            <p>{entry.shortDesc}</p>
            <p><strong>Analogi:</strong> {entry.analogy}</p>
          </article>
        ))}
      </div>
      {!terms.length && <div className="empty-state">Belum ada istilah yang cocok. Coba kata kunci lain.</div>}
      <GlossaryPagination currentPage={currentPage} pageCount={pageCount} onPageChange={setPage} />
    </main>
  );
}

function QuizLab({ initialQuestionId = "", onInitialQuestionConsumed = () => {} }) {
  const allQuestions = CURRICULUM_QUIZZES;
  const quizChapters = [...new Set(allQuestions.map((item) => Number(item.chapterId.replace("bab-", ""))))];
  const [chapterFilter, setChapterFilter] = useState("all");
  const [exam, setExam] = useState(false);
  const [questions, setQuestions] = useState(allQuestions);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [choice, setChoice] = useState(null);
  const [score, setScore] = useState(0);
  const [certification, setCertification] = useState(null);
  const [remainingSeconds, setRemainingSeconds] = useState(50 * 60);
  const [certificationFinished, setCertificationFinished] = useState(false);
  const filtered = useMemo(() => questions.filter((item) => chapterFilter === "all" || item.chapterId === `bab-${chapterFilter}`), [questions, chapterFilter]);
  const activeQuestions = certification?.questions || filtered;
  const current = activeQuestions[questionIndex];

  useEffect(() => {
    if (!initialQuestionId) return;
    const target = allQuestions.find((question) => question.id === initialQuestionId);
    if (target) {
      const chapterNumber = target.chapterId.replace("bab-", "");
      const chapterQuestions = allQuestions.filter((question) => question.chapterId === target.chapterId);
      setQuestions(allQuestions);
      setCertification(null);
      setCertificationFinished(false);
      setChapterFilter(chapterNumber);
      setQuestionIndex(chapterQuestions.findIndex((question) => question.id === initialQuestionId));
      setChoice(null);
      setScore(0);
      setExam(false);
    }
    onInitialQuestionConsumed();
  }, [initialQuestionId, onInitialQuestionConsumed]);

  useEffect(() => {
    if (!certification || certificationFinished) return undefined;
    const timerId = window.setInterval(() => {
      setRemainingSeconds((remaining) => Math.max(remaining - 1, 0));
    }, 1000);
    return () => window.clearInterval(timerId);
  }, [Boolean(certification), certificationFinished]);

  useEffect(() => {
    if (certification && remainingSeconds === 0) setCertificationFinished(true);
  }, [certification, remainingSeconds]);

  const shuffle = (items) => {
    const shuffled = [...items];
    for (let index = shuffled.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(Math.random() * (index + 1));
      [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
    }
    return shuffled;
  };
  const reset = (mixed = exam) => {
    const base = mixed ? shuffle(allQuestions) : allQuestions;
    setCertification(null);
    setCertificationFinished(false);
    setRemainingSeconds(50 * 60);
    setQuestions(base);
    setQuestionIndex(0);
    setChoice(null);
    setScore(0);
  };
  const startCertification = () => {
    const partQuestions = CURRICULUM_PARTS.map((part) => {
      const chapterIds = new Set(part.chapters.map((chapter) => chapter.id));
      const available = allQuestions.filter((question) => chapterIds.has(question.chapterId));
      return shuffle(available).slice(0, 10);
    });
    const sampled = partQuestions.flat();
    if (sampled.length !== 50) {
      console.error("Ujian sertifikasi membutuhkan tepat 10 soal pada setiap bagian kurikulum.", {
        requested: 50,
        selected: sampled.length,
      });
      return;
    }
    setCertification({ questions: shuffle(sampled), answers: Array(50).fill(null) });
    setCertificationFinished(false);
    setRemainingSeconds(50 * 60);
    setQuestionIndex(0);
    setChoice(null);
    setChapterFilter("all");
    setExam(false);
  };
  const selectFilter = (value) => {
    setChapterFilter(value);
    setQuestionIndex(0);
    setChoice(null);
  };
  const nextQuestion = () => {
    if (questionIndex < activeQuestions.length - 1) {
      setQuestionIndex((index) => index + 1);
      setChoice(null);
    } else {
      if (certification) setCertificationFinished(true);
      else {
        setQuestionIndex(0);
        setChoice(null);
      }
    }
  };
  const chooseAnswer = (index) => {
    setChoice(index);
    if (certification) {
      setCertification((currentExam) => ({
        ...currentExam,
        answers: currentExam.answers.map((answer, answerIndex) => answerIndex === questionIndex ? index : answer),
      }));
    } else if (index === current.answer) {
      setScore((old) => old + 1);
    }
  };
  const minutes = Math.floor(remainingSeconds / 60).toString().padStart(2, "0");
  const seconds = (remainingSeconds % 60).toString().padStart(2, "0");
  const certificationResults = certification && CURRICULUM_PARTS.map((part) => {
    const chapterIds = new Set(part.chapters.map((chapter) => chapter.id));
    const indexes = certification.questions
      .map((question, index) => ({ question, index }))
      .filter(({ question }) => chapterIds.has(question.chapterId));
    const correct = indexes.filter(({ question, index }) => certification.answers[index] === question.answer).length;
    return { ...part, total: indexes.length, correct, passed: indexes.length > 0 && correct / indexes.length >= 0.7 };
  });
  if (!current && !certification) return null;
  return <main className="reader wide-reader quiz-page">
    <div className="breadcrumb">MFC ACADEMY <ChevronRight size={13} /> LAB KUIS</div>
    <div className="chapter-kicker">UJI PEMAHAMAN & DEBUGGING</div><h1>Lab Kuis Bab 1–16</h1>
    <p className="chapter-summary">{allQuestions.length} soal total dengan analisis arsitektur, debugging kode, dan studi kasus implementasi MFC.</p>
    <div className="quiz-controls"><label>Filter bab<select value={chapterFilter} onChange={(event) => selectFilter(event.target.value)} disabled={Boolean(certification)}><option value="all">Semua bab · {allQuestions.length} soal</option>{quizChapters.map((number) => <option key={number} value={number}>Bab {number} · {allQuestions.filter((item) => item.chapterId === `bab-${number}`).length} soal</option>)}</select></label><button className={exam ? "exam-toggle active" : "exam-toggle"} disabled={Boolean(certification)} onClick={() => { const mixed = !exam; setExam(mixed); if (mixed) setChapterFilter("all"); reset(mixed); }}>Mode ujian campuran</button><button className="certification-button" onClick={startCertification}>Simulasi Ujian Akhir MFC (50 Soal Acak dari Bab 1–16)</button><span>Skor sesi <strong>{score}</strong></span></div>
    {certification && certificationFinished ? <section className="certification-report">
      <div className="certification-report-heading"><div><div className="chapter-kicker">HASIL SERTIFIKASI</div><h2>{certificationResults.every((part) => part.passed) ? "Lulus seluruh bagian" : "Laporan hasil ujian"}</h2><p>Ambang lulus per bagian: 70% (minimal 7 dari 10 jawaban benar).</p></div><button className="primary-button" onClick={startCertification}>Mulai ujian baru</button></div>
      <div className="certification-part-results">{certificationResults.map((part) => <article key={part.part_id} className={part.passed ? "passed" : "not-passed"}><span>Bagian {part.part_number}</span><strong>{part.correct} / {part.total}</strong><small>{part.part_title.replace(/^Bagian [IVX]+:\s*/, "")}</small><b>{part.passed ? "LULUS" : "BELUM LULUS"}</b></article>)}</div>
    </section> : certification ? <div className="certification-status"><strong>Ujian Akhir MFC</strong><span>50 soal · {questionIndex + 1} / {certification.questions.length}</span><b>Waktu tersisa {minutes}:{seconds}</b><button className="secondary-button" onClick={() => setCertificationFinished(true)}>Akhiri ujian</button></div> : null}
    {(!certification || !certificationFinished) && current && <section className="question-card"><div className="question-top"><span className="question-number">SOAL {questionIndex + 1} / {activeQuestions.length}</span><span className="question-kind">{current.kind}</span><span>Bab {Number(current.chapterId.replace("bab-", ""))}</span></div><h2>{current.prompt}</h2>
      {current.code && <pre className="question-code"><code>{current.code}</code></pre>}
      <div className="answer-options">{current.options.map((option, index) => <button key={option} disabled={choice !== null} onClick={() => chooseAnswer(index)} className={`answer-option ${certification ? choice === index ? "selected" : "" : choice === index ? index === current.answer ? "correct" : "incorrect" : choice !== null && index === current.answer ? "correct" : ""}`}><span>{String.fromCharCode(65 + index)}</span>{option}{!certification && choice !== null && index === current.answer && <Check size={16} />}{!certification && choice === index && index !== current.answer && <X size={16} />}</button>)}</div>
      {!certification && choice !== null && <div className={`answer-feedback ${choice === current.answer ? "right" : "wrong"}`}><strong>{choice === current.answer ? "Tepat." : "Belum tepat."} Pembahasan</strong><ul>{current.feedback.map((text, index) => <li key={index}><b>{index === current.answer ? "Jawaban benar" : `Opsi ${String.fromCharCode(65 + index)}`}: </b>{text}</li>)}</ul></div>}
      <div className="question-footer"><span>{choice === null ? "Pilih jawaban untuk melihat pembahasan." : certification ? "Jawaban direkam; ujian berlanjut tanpa pembahasan." : "Pembahasan tersedia untuk setiap opsi."}</span><button className="primary-button" disabled={choice === null} onClick={nextQuestion}>{certification && questionIndex === activeQuestions.length - 1 ? "Selesaikan ujian" : "Soal berikutnya"} <ArrowRight size={15} /></button></div>
    </section>}
    {!certification && <div className="quiz-type-summary"><span><i className="type-dot arch" /> 4 arsitektur / bab</span><span><i className="type-dot debug" /> 3 debugging / bab</span><span><i className="type-dot case" /> 3 studi kasus / bab</span></div>}
  </main>;
}

function SettingsModal({ onClose, onImported, onNotice, installPrompt, isInstalled, onInstall }) {
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const importFile = (file) => {
    if (!file) return;
    importProgressFromFile(file, () => {
      onImported(readProgress());
      onNotice("Backup progres berhasil diimpor.");
    }, (error) => onNotice(`Gagal mengimpor backup: ${error.message}`));
  };
  const reset = () => {
    if (!window.confirm("Hapus seluruh progres belajar yang tersimpan di browser ini?")) return;
    resetAllProgress();
    onImported([]);
    onNotice("Progres belajar berhasil direset.");
  };
  const download = async () => {
    setBusy(true);
    try {
      await downloadFullBackup();
      onNotice("Backup kurikulum dan progres berhasil dibuat.");
    } catch (error) {
      onNotice(`Gagal membuat backup: ${error.message}`);
    } finally {
      setBusy(false);
    }
  };
  return <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <section className="settings-modal" role="dialog" aria-modal="true" aria-labelledby="settings-title">
      <div className="modal-heading"><div><div className="chapter-kicker">PREFERENSI APLIKASI</div><h2 id="settings-title">Pengaturan & Backup</h2></div><button className="icon-button" onClick={onClose} aria-label="Tutup"><X size={19} /></button></div>
      <div className="settings-section pwa-install-section"><h3>Aplikasi mobile & akses offline</h3>{isInstalled ? <p>MFC Academy sudah terpasang sebagai aplikasi di perangkat ini.</p> : installPrompt ? <><p>Pasang aplikasi untuk membukanya dari layar utama perangkat.</p><button className="primary-button" onClick={onInstall}><Download size={16} /> Install MFC Academy</button></> : <p>Di Android, gunakan menu browser lalu pilih “Install app” atau “Tambahkan ke layar utama”. Di iPhone/iPad, buka menu Bagikan di Safari lalu pilih “Tambahkan ke Layar Utama”. Setelah aplikasi dimuat, materi yang tersimpan dapat dibuka kembali saat offline.</p>}</div>
      <div className="settings-section"><h3>Ekspor proyek & data</h3><p>Unduh arsip ZIP berisi kurikulum, data visual lab, cheat sheet, kuis, progres belajar, dan panduan struktur proyek.</p><button className="primary-button" onClick={download} disabled={busy}><Download size={16} />{busy ? "Menyiapkan ZIP..." : "Download Proyek & Backup Data (.zip)"}</button></div>
      <div className="settings-section"><h3>Import progres</h3><p>Pilih file backup JSON yang pernah diekspor dari aplikasi ini.</p><input ref={inputRef} type="file" accept=".json,application/json" hidden onChange={(event) => importFile(event.target.files?.[0])} /><button className="secondary-button" onClick={() => inputRef.current?.click()}><FileText size={16} /> Import Backup JSON</button></div>
      <div className="settings-section reset-section"><h3>Reset progres</h3><p>Materi dan pengaturan tema tidak dihapus. Tindakan ini hanya menghapus bab yang ditandai selesai.</p><button className="danger-button" onClick={reset}>Reset Progres Belajar</button></div>
      <div className="modal-footer">Data belajar disimpan di LocalStorage pada perangkat ini.</div>
    </section>
  </div>;
}

function App() {
  const [view, setViewState] = useState("roadmap");
  const [selectedChapter, setSelectedChapter] = useState(null);
  const [progress, setProgress] = useState(readProgress);
  const [theme, setTheme] = useState(() => localStorage.getItem(THEME_KEY) === "dark" ? "dark" : "light");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [searchCategory, setSearchCategory] = useState("all");
  const [searchTarget, setSearchTarget] = useState(null);
  const [installPrompt, setInstallPrompt] = useState(null);
  const [isInstalled, setIsInstalled] = useState(() =>
    (typeof window.matchMedia === "function" && window.matchMedia("(display-mode: standalone)").matches) ||
    window.navigator.standalone === true,
  );
  const searchRef = useRef(null);
  useEffect(() => {
    const handleInstallPrompt = (event) => {
      event.preventDefault();
      setInstallPrompt(event);
    };
    const handleInstalled = () => {
      setInstallPrompt(null);
      setIsInstalled(true);
      setNotice("MFC Academy berhasil dipasang.");
    };
    window.addEventListener("beforeinstallprompt", handleInstallPrompt);
    window.addEventListener("appinstalled", handleInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", handleInstallPrompt);
      window.removeEventListener("appinstalled", handleInstalled);
    };
  }, []);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);
  useEffect(() => {
    if (!notice) return undefined;
    const timeout = window.setTimeout(() => setNotice(""), 3800);
    return () => window.clearTimeout(timeout);
  }, [notice]);
  const setView = (nextView, chapterId = null) => {
    setSearchTarget(null);
    setViewState(nextView);
    if (chapterId) setSelectedChapter(chapterId);
  };
  const clearSearchTarget = useCallback(() => setSearchTarget(null), []);
  const selectChapter = (chapterId) => {
    setSearchTarget(null);
    setSelectedChapter(chapterId);
    setViewState(chapterId ? "docs" : "roadmap");
  };
  const selectSearchResult = useCallback((result) => {
    setSearch("");
    setSearchCategory("all");
    setSearchTarget({
      type: result.type,
      chapterId: result.chapterId,
      sectionId: result.sectionId,
      targetQuery: result.targetQuery,
    });
    if (result.type === "material") {
      setSelectedChapter(result.chapterId);
      setViewState("docs");
    } else if (result.type === "glossary") {
      setViewState("glossary");
    } else if (result.type === "cheatsheet") {
      setViewState("cheatsheet");
    } else if (result.type === "quiz") {
      setViewState("quiz");
    }
  }, []);
  const markComplete = (chapterId) => {
    const next = progress.includes(chapterId) ? progress.filter((id) => id !== chapterId) : [...progress, chapterId];
    setProgress(next);
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(next));
  };
  const installApp = async () => {
    if (!installPrompt) return;
    try {
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      if (choice.outcome === "accepted")
        setNotice("Instalasi MFC Academy dimulai.");
      setInstallPrompt(null);
    } catch (error) {
      console.error("Gagal memulai instalasi PWA.", error);
      setNotice("Browser tidak dapat memulai instalasi aplikasi.");
    }
  };
  return (
    <div className={`app-shell ${theme}`} data-app="mfc-academy">
      <Header view={view} setView={setView} theme={theme} toggleTheme={() => setTheme((current) => current === "dark" ? "light" : "dark")} onSettings={() => setSettingsOpen(true)} searchRef={searchRef} search={search} setSearch={setSearch} searchCategory={searchCategory} setSearchCategory={setSearchCategory} onSelectSearchResult={selectSearchResult} />
      <button className="mobile-menu-button" onClick={() => setMobileOpen(true)} aria-label="Buka navigasi"><Menu size={19} /></button>
      <div className="workspace">
        <Sidebar selectedChapter={selectedChapter} onSelect={selectChapter} progress={progress} mobileOpen={mobileOpen} closeMobile={() => setMobileOpen(false)} />
        <div className="main-content">
          {view === "docs" && <Documentation chapterId={selectedChapter || "bab-1"} onSelectChapter={selectChapter} progress={progress} markComplete={markComplete} onNotice={setNotice} targetSectionId={searchTarget?.type === "material" ? searchTarget.sectionId : ""} onTargetConsumed={clearSearchTarget} />}
          {view === "roadmap" && <Roadmap onSelectChapter={selectChapter} progress={progress} />}
          {view === "lab" && <VisualLab onNotice={setNotice} />}
          {view === "cheatsheet" && <CheatSheet initialQuery={searchTarget?.type === "cheatsheet" ? searchTarget.targetQuery : ""} onInitialQueryConsumed={clearSearchTarget} />}
          {view === "glossary" && <Glossary initialQuery={searchTarget?.type === "glossary" ? searchTarget.targetQuery : ""} onInitialQueryConsumed={clearSearchTarget} />}
          {view === "quiz" && <QuizLab initialQuestionId={searchTarget?.type === "quiz" ? searchTarget.targetQuery : ""} onInitialQuestionConsumed={clearSearchTarget} />}
          {view === "search" && <SearchResultsPage query={search} onQueryChange={setSearch} category={searchCategory} setCategory={setSearchCategory} onSelectResult={selectSearchResult} onBack={() => setView("roadmap")} />}
        </div>
      </div>
      <footer className="site-footer"><span>MFC ACADEMY <span className="footer-separator">/</span> Referensi teknis komunitas</span><span>Materi edukasi MFC klasik · Visual Studio 2010</span></footer>
      {settingsOpen && <SettingsModal onClose={() => setSettingsOpen(false)} onImported={setProgress} onNotice={setNotice} installPrompt={installPrompt} isInstalled={isInstalled} onInstall={installApp} />}
      {notice && <div className="notice-toast" role="status"><Check size={16} />{notice}<button onClick={() => setNotice("")} aria-label="Tutup notifikasi"><X size={14} /></button></div>}
    </div>
  );
}

export default App;
