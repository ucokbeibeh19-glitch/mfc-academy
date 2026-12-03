// Data untuk Visual Lab C: VS 2010 MFC Application Wizard Simulator

export const WIZARD_STEPS = [
  {
    id: "app-type",
    stepNumber: 1,
    title: "Application Type",
    description:
      "Menentukan arsitektur dasar jendela utama aplikasi Anda. Pilihan ini memengaruhi kelas CFrameWnd mana yang akan digenerate wizard.",
    fieldKey: "applicationType",
    options: [
      {
        value: "SDI",
        label: "Single Document (SDI)",
        detail:
          "Satu jendela utama, satu dokumen aktif pada satu waktu. Wizard men-generate CMainFrame turunan CFrameWnd.",
      },
      {
        value: "MDI",
        label: "Multiple Document (MDI)",
        detail:
          "Satu jendela induk dapat menampung banyak child window dokumen sekaligus. Wizard men-generate CMainFrame turunan CMDIFrameWnd.",
      },
      {
        value: "Dialog",
        label: "Dialog Based",
        detail:
          "Tidak ada arsitektur Document/View sama sekali — aplikasi berupa satu dialog box tunggal sebagai jendela utama.",
      },
      {
        value: "MultiTopLevel",
        label: "Multiple Top-Level Documents",
        detail:
          "Mirip MDI secara logis namun setiap dokumen tampil sebagai jendela top-level terpisah di taskbar, bukan child window di dalam satu frame induk.",
      },
    ],
  },
  {
    id: "compound-doc",
    stepNumber: 2,
    title: "Compound Document Support",
    description:
      "Mengatur dukungan teknologi OLE Compound Document lama (hanya relevan jika aplikasi perlu menjadi container/server OLE embedding).",
    fieldKey: "compoundDocSupport",
    skippable: true,
    skipCondition: "Dialog",
    options: [
      { value: "None", label: "None", detail: "Tidak ada dukungan OLE compound document (paling umum dipilih)." },
      { value: "Container", label: "Container", detail: "Aplikasi dapat menampung (embed) objek OLE dari aplikasi lain." },
      { value: "MiniServer", label: "Mini Server", detail: "Aplikasi dapat menjadi objek yang di-embed, tanpa mode standalone penuh." },
      { value: "FullServer", label: "Full Server", detail: "Aplikasi dapat berjalan standalone maupun sebagai server OLE penuh." },
    ],
  },
  {
    id: "doc-template",
    stepNumber: 3,
    title: "Document Template Strings & File Extension",
    description:
      "Mendefinisikan ekstensi file dokumen kustom (mis. .mfc) beserta string filter yang muncul di dialog Open/Save As.",
    fieldKey: "fileExtension",
    skippable: true,
    skipCondition: "Dialog",
    freeText: true,
    placeholder: ".mfc",
  },
  {
    id: "ui-features",
    stepNumber: 4,
    title: "User Interface Features",
    description:
      "Memilih gaya command bar yang dipakai jendela utama: toolbar/menu klasik atau Ribbon bergaya Office 2007/2010 (fitur baru MFC Feature Pack VS2010).",
    fieldKey: "uiStyle",
    options: [
      { value: "Classic", label: "MFC Standard (Menu + Toolbar klasik)", detail: "Men-generate CMainFrame dengan CMenu, CToolBar, CStatusBar standar." },
      { value: "Office2007", label: "Office 2007 Visual Style", detail: "Men-generate CMainFrame turunan CFrameWndEx dengan CMFCToolBar bertema Office 2007." },
      { value: "Ribbon", label: "Ribbon Bar (Office 2010 style)", detail: "Men-generate CMFCRibbonBar lengkap dengan kategori & panel, menggantikan menu bar tradisional." },
    ],
  },
  {
    id: "advanced-features",
    stepNumber: 5,
    title: "Advanced Features",
    description: "Fitur tambahan opsional yang akan disiapkan boilerplate-nya oleh wizard.",
    fieldKey: "advancedFeatures",
    multi: true,
    options: [
      { value: "Printing", label: "Printing and Print Preview", detail: "Men-generate handler OnPreparePrinting/OnBeginPrinting/OnEndPrinting di CView." },
      { value: "ActiveX", label: "ActiveX Controls", detail: "Menyertakan dukungan hosting ActiveX control dalam dialog/form." },
      { value: "Sockets", label: "Windows Sockets", detail: "Menautkan library Winsock & menyiapkan header untuk CAsyncSocket/CSocket." },
      { value: "MAPI", label: "MAPI (Messaging API)", detail: "Menyiapkan dukungan kirim dokumen lewat email client lokal." },
    ],
  },
  {
    id: "generated-classes",
    stepNumber: 6,
    title: "Generated Classes",
    description:
      "Pratinjau akhir nama-nama kelas yang akan digenerate otomatis oleh wizard berdasarkan seluruh pilihan sebelumnya, beserta file tempat kelas itu didefinisikan.",
    fieldKey: "review",
    isReview: true,
  },
];

export const GENERATED_FILES_EXPLANATION = [
  {
    file: "stdafx.h / stdafx.cpp",
    purpose:
      "Mekanisme Precompiled Header (PCH). stdafx.h berisi #include header stabil (seperti <afxwin.h>) yang jarang berubah, sedangkan stdafx.cpp hanya berisi satu baris #include \"stdafx.h\" yang menandai compiler untuk membangun file .pch. Mempercepat kompilasi ulang drastis pada proyek besar.",
  },
  {
    file: "targetver.h",
    purpose:
      "Mendefinisikan versi minimum Windows & Internet Explorer yang ditarget (via makro _WIN32_WINNT), memengaruhi API mana saja yang tersedia dari Windows SDK.",
  },
  {
    file: "resource.h",
    purpose:
      "File header yang di-generate otomatis oleh Resource Editor VS2010, berisi seluruh #define untuk ID resource (IDD_, IDC_, IDR_, ID_) yang dipetakan ke integer unik.",
  },
  {
    file: "[Project].rc",
    purpose:
      "Resource script: definisi tekstual seluruh dialog template, menu, accelerator table, string table, dan ikon dalam format yang dibaca Resource Compiler (rc.exe).",
  },
  {
    file: "MainFrm.h / MainFrm.cpp",
    purpose:
      "Definisi kelas CMainFrame (turunan CFrameWnd/CMDIFrameWnd) — jendela bingkai utama yang menampung menu, toolbar, status bar, dan client area tempat CView ditampilkan.",
  },
  {
    file: "[Project]Doc.h / [Project]Doc.cpp",
    purpose:
      "Definisi kelas dokumen turunan CDocument — tempat menyimpan data aplikasi dan logika Serialize().",
  },
  {
    file: "[Project]View.h / [Project]View.cpp",
    purpose:
      "Definisi kelas view turunan CView — bertanggung jawab merender data dokumen lewat OnDraw(CDC*) dan menangani input pengguna pada area kerja.",
  },
  {
    file: "[Project].h / [Project].cpp",
    purpose:
      "Definisi kelas aplikasi turunan CWinApp (mis. CMyApp) — titik masuk logis InitInstance() yang mendaftarkan Document Template dan menampilkan jendela utama.",
  },
];

export default WIZARD_STEPS;
