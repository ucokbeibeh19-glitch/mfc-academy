// Indeks lengkap kurikulum 16 Bab, terbagi dalam 5 Bagian Utama.
// File ini HANYA berisi metadata navigasi (ringan untuk sidebar & roadmap).
// Konten teknis penuh berada di src/data/part1_foundation.js ... part5_advanced.js

export const CURRICULUM_PARTS = [
  {
    part_id: "part-1",
    part_number: 1,
    part_title: "Bagian I: Fondasi Arsitektur MFC",
    description:
      "Ekosistem Visual Studio 2010, hierarki CObject, arsitektur Document/View, dan mesin Message Map yang menjadi tulang punggung setiap aplikasi MFC.",
    dataFile: "part1_foundation.js",
    status: "ready",
    chapters: [
      {
        id: "bab-1",
        number: 1,
        title: "Ekosistem Visual Studio 2010 & Anatomi Aplikasi MFC",
        category: "Fundamental",
        focus:
          "Win32 API murni vs MFC, alur WinMain -> AfxWinMain -> InitInstance -> Run(), Static Library vs Shared DLL, Unicode vs Multi-Byte.",
        status: "ready",
      },
      {
        id: "bab-2",
        number: 2,
        title: "Hierarki Kelas Utama (CObject) & Koleksi Data",
        category: "Fundamental",
        focus:
          "CObject internal (Serialization, CRuntimeClass, Dump/AssertValid), CCmdTarget & CWnd, collection classes, kelas utilitas geometri & waktu.",
        status: "ready",
      },
      {
        id: "bab-3",
        number: 3,
        title: "Arsitektur Document/View & Serialisasi",
        category: "Core Architecture",
        focus:
          "Pemisahan data & tampilan, CWinApp/CFrameWnd/CDocument/CView, CSingleDocTemplate vs CMultiDocTemplate, CArchive.",
        status: "ready",
      },
      {
        id: "bab-4",
        number: 4,
        title: "Message Maps, Command Routing & Event Handling",
        category: "Message Handling",
        focus:
          "Anatomi DECLARE/BEGIN/END_MESSAGE_MAP, 3 kategori pesan Windows, mekanisme Command Routing View->Doc->Frame->App.",
        status: "ready",
      },
    ],
  },
  {
    part_id: "part-2",
    part_number: 2,
    part_title: "Bagian II: Antarmuka Pengguna & Kontrol",
    description:
      "Dialog box, pertukaran data otomatis (DDX/DDV), kontrol standar/common control, hingga Ribbon bar bergaya Office 2010.",
    dataFile: "part2_ui.js",
    status: "ready",
    chapters: [
      {
        id: "bab-5",
        number: 5,
        title: "Dialogs, Controls & Mekanisme DDX/DDV",
        category: "Dialog & UI",
        focus:
          "CDialogEx, DoModal() vs Create(), DDX_Text/DDX_Control, DDV_MinMaxInt, UpdateData(TRUE/FALSE).",
        status: "ready",
      },
      {
        id: "bab-6",
        number: 6,
        title: "Common Controls Lanjutan",
        category: "Dialog & UI",
        focus:
          "Report view & image list, hierarchical tree item, owner-drawn control, custom draw NM_CUSTOMDRAW.",
        status: "ready",
      },
      {
        id: "bab-7",
        number: 7,
        title: "Menu, Toolbar, Status Bar & Accelerator",
        category: "Dialog & UI",
        focus:
          "CMenu dinamis, CToolBar/CMFCToolBar, CStatusBar panes, ON_UPDATE_COMMAND_UI & CCmdUI state machine.",
        status: "ready",
      },
      {
        id: "bab-8",
        number: 8,
        title: "MFC Feature Pack: Ribbon, Docking & Visual Styles",
        category: "Modern MFC 10.0",
        focus:
          "Ribbon Designer VS2010, CMFCRibbonCategory/Panel/Button, Visual Manager themes, CDockablePane.",
        status: "ready",
      },
    ],
  },
  {
    part_id: "part-3",
    part_number: 3,
    part_title: "Bagian III: GDI, Grafis & Rendering",
    description:
      "Device context, mapping koordinat, rendering berbuffer, scrolling dan splitter views, serta pipeline printing dan print preview.",
    dataFile: "part3_gdi.js",
    status: "ready",
    chapters: [
      {
        id: "bab-9",
        number: 9,
        title: "Grafis GDI & Device Context (CDC)",
        category: "GDI",
        focus:
          "Hierarki CDC, CGdiObject, mapping mode, logical/device coordinates, dan double buffering dengan MemDC/BitBlt.",
        status: "ready",
      },
      {
        id: "bab-10",
        number: 10,
        title: "Scrolling Views, Splitter Windows & Printing",
        category: "GDI",
        focus:
          "CScrollView/OnPrepareDC, splitter statis/dinamis, siklus print/preview, multi-halaman dan DPI printer.",
        status: "ready",
      },
      {
        id: "bab-11",
        number: 11,
        title: "Bitmap, GDI+ & Teknik Double Buffering",
        category: "GDI",
        focus:
          "CBitmap & CDC::CreateCompatibleDC, flicker-free rendering, integrasi dasar GDI+ dalam proyek MFC klasik.",
        status: "ready",
      },
    ],
  },
  {
    part_id: "part-4",
    part_number: 4,
    part_title: "Bagian IV: Sistem, File & Komunikasi",
    description:
      "File I/O, Registry dan Clipboard, multithreading yang aman, Windows Sockets, serta akses database melalui ODBC.",
    dataFile: "part4_system.js",
    status: "ready",
    chapters: [
      {
        id: "bab-12",
        number: 12,
        title: "File I/O, Windows Registry & Clipboard",
        category: "System",
        focus:
          "CFile/CStdioFile/CMemFile, CFileDialog/CFileFind, Registry profile API, Clipboard Unicode, dan file drop.",
        status: "ready",
      },
      {
        id: "bab-13",
        number: 13,
        title: "Multithreading & Sinkronisasi Proses",
        category: "Advanced",
        focus:
          "AfxBeginThread, worker/UI thread, PostMessage lintas-thread, CCriticalSection, CMutex, CSemaphore, dan CEvent.",
        status: "ready",
      },
      {
        id: "bab-14",
        number: 14,
        title: "Pemrograman Jaringan & Akses Database",
        category: "System",
        focus:
          "AfxSocketInit, CAsyncSocket/CSocket, TCP/UDP, CDatabase::OpenEx, CRecordset, RFX, CRUD, dan transaksi ODBC.",
        status: "ready",
      },
    ],
  },
  {
    part_id: "part-5",
    part_number: 5,
    part_title: "Bagian V: Topik Lanjutan & Debugging",
    description:
      "Arsitektur Regular/Extension DLL, COM dan ActiveX, serta diagnostic memory debugging untuk aplikasi MFC produksi.",
    dataFile: "part5_advanced.js",
    status: "ready",
    chapters: [
      {
        id: "bab-15",
        number: 15,
        title: "Dynamic Link Libraries (DLL) di MFC",
        category: "Advanced",
        focus:
          "Regular DLL statis/dinamis, MFC Extension DLL, module state, HINSTANCE resource, AFX_MANAGE_STATE, ekspor kelas dan API.",
        status: "ready",
      },
      {
        id: "bab-16",
        number: 16,
        title: "COM, ActiveX & Diagnostic Memory Debugging",
        category: "Advanced",
        focus:
          "IUnknown/IDispatch, interface/dispatch/event maps, ActiveX InvokeHelper, DEBUG_NEW, CMemoryState, ASSERT_VALID, TRACE, dan CRT leak tracing.",
        status: "ready",
      },
    ],
  },
];

export const ALL_CHAPTERS_META = CURRICULUM_PARTS.flatMap((part) =>
  part.chapters.map((chapter) => ({
    ...chapter,
    partId: part.part_id,
    partTitle: part.part_title,
    partNumber: part.part_number,
  }))
);

export const TOTAL_CHAPTERS = ALL_CHAPTERS_META.length;

export function getChapterMetaById(chapterId) {
  return ALL_CHAPTERS_META.find((c) => c.id === chapterId) || null;
}

export function getPartByChapterId(chapterId) {
  return (
    CURRICULUM_PARTS.find((p) => p.chapters.some((c) => c.id === chapterId)) ||
    null
  );
}

export function getNextChapter(chapterId) {
  const idx = ALL_CHAPTERS_META.findIndex((c) => c.id === chapterId);
  if (idx === -1 || idx === ALL_CHAPTERS_META.length - 1) return null;
  return ALL_CHAPTERS_META[idx + 1];
}

export function getPrevChapter(chapterId) {
  const idx = ALL_CHAPTERS_META.findIndex((c) => c.id === chapterId);
  if (idx <= 0) return null;
  return ALL_CHAPTERS_META[idx - 1];
}

export default CURRICULUM_PARTS;
