// BAGIAN V: Topik Lanjutan & Debugging (Bab 15-16)
// File placeholder terstruktur dengan silabus rinci. Konten penuh menyusul tahap berikutnya.

export const part5Chapters = [
  {
    id: "bab-15",
    number: 15,
    partId: "part-5",
    title: "Bab 15: Integrasi COM & ActiveX Control dengan MFC",
    status: "coming_soon",
    summary:
      "Pengantar konsep COM dari sudut pandang praktis developer MFC: hosting ActiveX control di dalam dialog/form dan dasar-dasar IDispatch.",
    plannedSubChapters: [
      { title: "15.1 Dasar COM untuk Developer MFC", points: ["IUnknown & reference counting singkat", "Mengapa MFC membungkus kompleksitas ini"] },
      { title: "15.2 COleControl & Hosting ActiveX", points: ["CWnd::CreateControl", "Event sink sederhana"] },
      { title: "15.3 IDispatch & Automation", points: ["Late binding vs early binding dari sisi MFC"] },
    ],
    subChapters: [],
  },
  {
    id: "bab-16",
    number: 16,
    partId: "part-5",
    title: "Bab 16: Debugging, Memory Leak Detection & Deployment Aplikasi MFC",
    status: "coming_soon",
    summary:
      "Toolkit esensial diagnosa aplikasi MFC produksi: makro debugging bawaan, deteksi memory leak otomatis, dan strategi deployment Static vs Shared DLL beserta redistributable VS2010.",
    plannedSubChapters: [
      { title: "16.1 ASSERT, VERIFY, TRACE Secara Mendalam", points: ["Perbedaan perilaku Debug vs Release build"] },
      { title: "16.2 DEBUG_NEW & afxDump", points: ["Laporan memory leak otomatis di jendela Output saat exit"] },
      { title: "16.3 Dependency Walker & Deployment", points: ["Static Library vs Shared DLL saat distribusi", "Microsoft Visual C++ 2010 Redistributable Package"] },
    ],
    subChapters: [],
  },
];

export default part5Chapters;
