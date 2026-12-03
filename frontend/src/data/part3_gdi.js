// BAGIAN III: GDI, Grafis & Rendering (Bab 9-11)
// File placeholder terstruktur dengan silabus rinci. Konten penuh menyusul tahap berikutnya.

export const part3Chapters = [
  {
    id: "bab-9",
    number: 9,
    partId: "part-3",
    title: "Bab 9: Graphics Device Interface (GDI): CDC & Primitif Gambar",
    status: "coming_soon",
    summary:
      "Dasar-dasar menggambar di Windows lewat abstraksi Device Context MFC: garis, bentuk, teks, serta konsep mapping mode dan sistem koordinat logical vs device.",
    plannedSubChapters: [
      { title: "9.1 CDC, CPaintDC, CClientDC, CWindowDC", points: ["Kapan memakai masing-masing varian DC", "RAII pattern pada constructor/destructor"] },
      { title: "9.2 GDI Object: CPen, CBrush, CFont", points: ["SelectObject & pengembalian object lama", "Stock object vs custom object"] },
      { title: "9.3 Mapping Mode & Transformasi Koordinat", points: ["MM_TEXT vs MM_LOENGLISH", "DPtoLP dan LPtoDP"] },
      { title: "9.4 Teks & Font Rendering", points: ["CDC::TextOut, DrawText", "CFont::CreateFont & LOGFONT"] },
    ],
    subChapters: [],
  },
  {
    id: "bab-10",
    number: 10,
    partId: "part-3",
    title: "Bab 10: CView, CScrollView & Mekanisme OnDraw Lanjutan",
    status: "coming_soon",
    summary:
      "Pendalaman siklus render view: invalidation, clipping, scroll logical units, dan koordinasi pembaruan antar multiple view pada satu document.",
    plannedSubChapters: [
      { title: "10.1 Invalidate vs InvalidateRect vs RedrawWindow", points: ["Perbedaan efek pada WM_PAINT queue"] },
      { title: "10.2 SetScrollSizes & Logical Unit", points: ["CScrollView::OnPrepareDC", "Scroll position tracking"] },
      { title: "10.3 Clipping Region", points: ["GetClipBox", "Optimasi render hanya area terlihat"] },
      { title: "10.4 Sinkronisasi Multi-View", points: ["UpdateAllViews across views", "Hint object untuk partial redraw"] },
    ],
    subChapters: [],
  },
  {
    id: "bab-11",
    number: 11,
    partId: "part-3",
    title: "Bab 11: Bitmap, GDI+ & Teknik Double Buffering",
    status: "coming_soon",
    summary:
      "Teknik rendering tanpa flicker menggunakan compatible DC & bitmap off-screen, serta pengantar singkat integrasi GDI+ dalam proyek MFC klasik.",
    plannedSubChapters: [
      { title: "11.1 CBitmap & CreateCompatibleBitmap", points: ["Memory DC sebagai kanvas off-screen"] },
      { title: "11.2 Double Buffering Pattern", points: ["BitBlt dari memory DC ke screen DC", "Menghindari flicker saat resize/redraw"] },
      { title: "11.3 Integrasi GDI+ dalam MFC", points: ["Gdiplus::Graphics di atas HDC", "GdiplusStartup/Shutdown lifecycle"] },
    ],
    subChapters: [],
  },
];

export default part3Chapters;
