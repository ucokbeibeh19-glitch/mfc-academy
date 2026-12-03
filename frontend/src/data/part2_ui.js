// BAGIAN II: Antarmuka Pengguna & Kontrol (Bab 5-8)
// File placeholder terstruktur. Status "coming_soon" - silabus rinci sudah tersedia,
// konten teknis mendalam (paragraf, tabel referensi, kode) akan diisi pada tahap pengembangan berikutnya
// mengikuti struktur objek yang identik dengan src/data/part1_foundation.js

export const part2Chapters = [
  {
    id: "bab-5",
    number: 5,
    partId: "part-2",
    title: "Bab 5: Dialog Modal/Modeless & Pertukaran Data (DDX/DDV)",
    status: "coming_soon",
    summary:
      "Membahas tuntas siklus hidup dialog box di MFC: perbedaan fundamental antara dialog modal (DoModal) dan modeless (Create), serta mesin DDX/DDV yang secara otomatis menjembatani kontrol UI dengan variabel member C++.",
    plannedSubChapters: [
      {
        title: "5.1 Modal vs Modeless Dialog (CDialogEx)",
        points: [
          "DoModal() dan nilai kembalian IDOK/IDCANCEL",
          "Create() untuk dialog modeless & manajemen siklus hidup manual",
          "Kapan memakai each pattern pada aplikasi nyata",
        ],
      },
      {
        title: "5.2 DoDataExchange & Mesin DDX",
        points: [
          "DDX_Text, DDX_Check, DDX_Radio, DDX_Control",
          "Urutan pemanggilan di DoDataExchange() yang digenerate Class Wizard",
          "Perbedaan arah data saat UpdateData(TRUE) vs UpdateData(FALSE)",
        ],
      },
      {
        title: "5.3 Dialog Data Validation (DDV)",
        points: [
          "DDV_MinMaxInt, DDV_MinMaxDouble, DDV_MaxChars",
          "Alur penolakan fokus otomatis saat validasi gagal",
          "Menggabungkan validasi kustom dengan DDV bawaan",
        ],
      },
      {
        title: "5.4 Manajemen Memori Dialog & Destruksi",
        points: [
          "Dialog modal berbasis stack vs dialog modeless berbasis heap (new)",
          "PostNcDestroy() & self-deletion pattern pada dialog modeless",
          "Kebocoran memori umum akibat lupa delete this di modeless dialog",
        ],
      },
    ],
    subChapters: [],
  },
  {
    id: "bab-6",
    number: 6,
    partId: "part-2",
    title: "Bab 6: Common Controls Lanjutan (CListCtrl, CTreeCtrl, CComboBox)",
    status: "coming_soon",
    summary:
      "Eksplorasi kontrol Windows Common Controls tingkat lanjut yang sering dipakai pada aplikasi data-heavy: list view multi-kolom, tree view hierarkis, dan teknik custom draw.",
    plannedSubChapters: [
      { title: "6.1 CListCtrl: Report View, Column & Image List", points: ["LVS_REPORT style", "CImageList & SetImageList", "Sorting multi-kolom"] },
      { title: "6.2 CTreeCtrl: Item Hierarkis & Lazy Loading", points: ["InsertItem & HTREEITEM", "TVN_ITEMEXPANDING", "Custom icon per item"] },
      { title: "6.3 CComboBox & CSpinButtonCtrl", points: ["CBS_DROPDOWNLIST vs CBS_DROPDOWN", "Binding spin control ke edit box"] },
      { title: "6.4 Custom Draw dengan NM_CUSTOMDRAW", points: ["CDDS_PREPAINT/CDDS_ITEMPREPAINT", "Pewarnaan baris kondisional"] },
    ],
    subChapters: [],
  },
  {
    id: "bab-7",
    number: 7,
    partId: "part-2",
    title: "Bab 7: Menu, Toolbar, Status Bar & Command UI",
    status: "coming_soon",
    summary:
      "Membangun antarmuka perintah klasik MFC: menu dinamis, toolbar dockable, status bar multi-panel, dan mekanisme auto-update state lewat CCmdUI.",
    plannedSubChapters: [
      { title: "7.1 CMenu & Manipulasi Menu Dinamis", points: ["LoadMenu vs CreatePopupMenu", "ModifyMenu & CheckMenuItem"] },
      { title: "7.2 CToolBar & CMFCToolBar", points: ["Resource toolbar bitmap", "Docking & floating toolbar"] },
      { title: "7.3 CStatusBar & Indicator Pane", points: ["SBPS_POPOUT", "ID_INDICATOR_CAPS/NUM"] },
      { title: "7.4 ON_UPDATE_COMMAND_UI & CCmdUI State Machine", points: ["Enable/SetCheck/SetRadio/SetText", "Polling idle-time vs event-driven update"] },
    ],
    subChapters: [],
  },
  {
    id: "bab-8",
    number: 8,
    partId: "part-2",
    title: "Bab 8: CMFCRibbonBar & Visual Styles Office 2007/2010",
    status: "coming_soon",
    summary:
      "Fitur modernisasi UI terbesar MFC Feature Pack: menggantikan menu bar/toolbar klasik dengan Ribbon interface bergaya Microsoft Office, serta tema visual Aero/Office 2007.",
    plannedSubChapters: [
      { title: "8.1 Ribbon Designer & Resource Ribbon (.mfcribbon-ms)", points: ["Struktur CMFCRibbonCategory -> Panel -> Button"] },
      { title: "8.2 CMFCVisualManager & Tema Visual", points: ["VisualManager::SetDefaultManager", "Office2007 vs Windows7 theme"] },
      { title: "8.3 CDockablePane & Auto-Hide Panel", points: ["CBasePane sebagai induk dockable UI", "EnableDocking & DockPane"] },
      { title: "8.4 Migrasi dari Toolbar Klasik ke Ribbon", points: ["Strategi kompatibilitas mundur", "CFrameWndEx sebagai basis frame baru"] },
    ],
    subChapters: [],
  },
];

export default part2Chapters;
