// BAGIAN IV: Sistem, File & Komunikasi (Bab 12-14)
// File placeholder terstruktur dengan silabus rinci. Konten penuh menyusul tahap berikutnya.

export const part4Chapters = [
  {
    id: "bab-12",
    number: 12,
    partId: "part-4",
    title: "Bab 12: File I/O dengan CFile & Serialisasi Lanjutan",
    status: "coming_soon",
    summary:
      "Operasi file tingkat rendah melalui CFile/CStdioFile, penanganan exception file, dan strategi versioning skema data pada CArchive untuk kompatibilitas mundur.",
    plannedSubChapters: [
      { title: "12.1 CFile & Flag Mode Akses", points: ["modeRead/modeWrite/modeCreate", "CFile::Read/Write/Seek"] },
      { title: "12.2 CFileException & Error Handling", points: ["TRY/CATCH macro MFC lama vs C++ exception modern"] },
      { title: "12.3 Versioning Skema CArchive", points: ["IMPLEMENT_SERIAL nomor versi", "ar.GetObjectSchema() untuk kompatibilitas mundur"] },
    ],
    subChapters: [],
  },
  {
    id: "bab-13",
    number: 13,
    partId: "part-4",
    title: "Bab 13: Multithreading: AfxBeginThread, CSingleLock & CEvent",
    status: "coming_soon",
    summary:
      "Pemrograman thread yang aman pada MFC: worker thread vs UI thread, sinkronisasi antar-thread, dan komunikasi aman ke UI lewat PostMessage.",
    plannedSubChapters: [
      { title: "13.1 Worker Thread vs UI Thread", points: ["AfxBeginThread dua overload", "CWinThread::InitInstance custom"] },
      { title: "13.2 Sinkronisasi: CCriticalSection, CMutex, CSemaphore", points: ["CSingleLock RAII pattern"] },
      { title: "13.3 Komunikasi Lintas-Thread yang Aman", points: ["PostMessage(WM_APP+n)", "Larangan akses langsung HWND dari thread lain"] },
    ],
    subChapters: [],
  },
  {
    id: "bab-14",
    number: 14,
    partId: "part-4",
    title: "Bab 14: Windows Sockets: CAsyncSocket & CSocket",
    status: "coming_soon",
    summary:
      "Pengantar komunikasi jaringan TCP/IP dalam MFC lewat dua model: asynchronous notification (CAsyncSocket) dan blocking dengan thread terpisah (CSocket).",
    plannedSubChapters: [
      { title: "14.1 CAsyncSocket: Model Event-Driven", points: ["OnReceive/OnAccept/OnConnect override"] },
      { title: "14.2 CSocket & CArchive di Atas Socket", points: ["Serialisasi data langsung lewat koneksi socket"] },
      { title: "14.3 Integrasi Socket dengan Document/View", points: ["Update UI thread-safe saat data jaringan tiba"] },
    ],
    subChapters: [],
  },
];

export default part4Chapters;
