let questionId = 0;
const makeQuestion = (chapter, kind, prompt, options, answer, feedback) => {
  const offset = questionId++ % options.length;
  const rotate = (items) => [...items.slice(offset), ...items.slice(0, offset)];
  const code = kind === "Analisis & debugging"
    ? [...prompt.matchAll(/`([^`]+)`/g)].map((match) => match[1]).join("\n")
    : null;
  return {
    id: `quiz-part5-${questionId}`,
    chapterId: `bab-${chapter}`,
    kind,
    prompt: prompt.replaceAll("`", ""),
    code,
    options: rotate(options),
    answer: (answer - offset + options.length) % options.length,
    feedback: rotate(feedback),
  };
};

const architecture = "Pemahaman arsitektur";
const debugging = "Analisis & debugging";
const caseStudy = "Studi kasus implementasi";
const q = (chapter, kind, prompt, options, answer, feedback) =>
  makeQuestion(chapter, kind, prompt, options, answer, feedback);

export const QUIZZES_PART5 = [
  // Bab 15: MFC DLL architecture and module state.
  q(15, architecture, "Apa pembeda penting MFC Extension DLL dari Regular DLL?",
    ["Extension DLL dapat mengekspor kelas MFC dan berbagi runtime/class/resource chain dengan aplikasi MFC; Regular DLL umumnya mengekspos API fungsional.", "Regular DLL selalu dapat melewatkan object CWnd ke aplikasi tanpa batas ABI.", "Extension DLL dirancang untuk dipanggil langsung oleh aplikasi non-MFC."], 0,
    ["Benar. Extension DLL berintegrasi dengan MFC client dan dapat mengekspor kelas MFC melalui AFX_EXT_CLASS.", "Object MFC lintas modul memerlukan ABI, MFC runtime, dan ownership yang kompatibel.", "Extension DLL mengandalkan shared MFC state dan ditujukan untuk aplikasi MFC."]),
  q(15, architecture, "Mengapa fungsi ekspor Regular DLL yang memakai resource dialog MFC perlu AFX_MANAGE_STATE?",
    ["Macro mengalihkan AFX_MODULE_STATE sementara ke state DLL sehingga resource lookup memakai instance/resource chain yang benar.", "Macro mengubah DLL menjadi Extension DLL.", "Macro membebaskan semua object dialog setelah DoModal."], 0,
    ["Benar. AFX_MANAGE_STATE memulihkan module state sebelumnya saat scope fungsi selesai.", "Macro tidak mengubah jenis DLL atau konfigurasi link.", "Lifecycle dialog tetap ditentukan oleh C++ scope dan DoModal."]),
  q(15, architecture, "Apa yang dilakukan CDynLinkLibrary pada Extension DLL?",
    ["Mendaftarkan DLL ke chain resource/dynamic-link library MFC aplikasi.", "Menginisialisasi WinSock pada setiap thread.", "Menghapus nama C++ yang dimangling dari export table."], 0,
    ["Benar. Object ini membuat resource dan extension DLL MFC dapat ditemukan melalui chain aplikasi.", "WinSock dimulai dengan AfxSocketInit.", "Name mangling/export diatur oleh linkage, declspec, atau .def file."]),
  q(15, architecture, "Apa yang ditunjukkan AFX_EXT_CLASS pada deklarasi kelas?",
    ["Makro ekspor/impor kelas MFC pada batas DLL Extension sesuai konfigurasi build.", "Jaminan ABI C++ stabil lintas compiler dan versi MFC.", "Perintah agar resource dialog dimuat dari executable utama."], 0,
    ["Benar. Pada build DLL makro umumnya menjadi dllexport, sedangkan consumer menjadi dllimport.", "C++ class layout, compiler, CRT, dan versi MFC tetap harus kompatibel.", "Resource handle/module state ditangani terpisah dari class export."]),
  q(15, debugging, "Mengapa dialog plugin dapat gagal atau mengambil resource executable utama? `extern \"C\" __declspec(dllexport) BOOL ShowDllDialog(){ CPluginDialog dlg; return dlg.DoModal()==IDOK; }`",
    ["Fungsi Regular DLL dinamis belum memanggil AFX_MANAGE_STATE sebelum membuat dialog dan mencari resource.", "IDOK hanya tersedia untuk Extension DLL.", "DoModal tidak dapat digunakan pada resource DLL."], 0,
    ["Benar. Switch module state di awal exported entry point memastikan MFC memakai resource state DLL.", "IDOK adalah hasil modal dialog umum Windows/MFC.", "Dialog dapat memakai resource DLL jika module state dan resource module tersetel benar."]),
  q(15, debugging, "Apa risiko pada API berikut? `PLUGIN_API CWnd* CreatePanel();` dipakai oleh executable non-MFC dengan MFC runtime berbeda.",
    ["Mengekspos object MFC melintasi ABI/runtime yang tidak kompatibel dapat merusak layout, ownership, dan module state.", "CWnd* adalah handle Win32 yang selalu stabil lintas versi.", "PLUGIN_API otomatis menserialisasi object CWnd."], 0,
    ["Benar. Gunakan C ABI opaque handles/operasi fungsi untuk klien non-MFC; C++ MFC objects cocok untuk extension DLL dengan runtime kompatibel.", "CWnd* menunjuk wrapper C++ yang bukan HWND dan bukan ABI stabil.", "Export macro tidak membuat serialization atau ownership otomatis."]),
  q(15, debugging, "Mengapa nama fungsi C++ ini tidak cocok dengan export yang dicari plug-in? `__declspec(dllexport) int Calculate(int value);`",
    ["C++ name mangling/decorating dapat mengubah nama export; gunakan extern \"C\" atau alias .def yang sesuai.", "dllexport selalu menghapus semua dekorasi simbol.", "Fungsi bertipe int tidak dapat diekspor."], 0,
    ["Benar. extern \"C\" meniadakan C++ name mangling; .def dapat memberi nama publik/alias internal yang tepat.", "dllexport mengekspor simbol, tetapi tidak meniadakan name mangling C++.", "Fungsi biasa dapat diekspor."]),
  q(15, caseStudy, "Plugin akan dipakai aplikasi MFC yang ingin menggunakan kelas turunan CObject sebagai C++ object bersama. Arsitektur yang tepat?",
    ["MFC Extension DLL dengan AFX_EXT_CLASS dan konfigurasi shared MFC/ABI yang kompatibel.", "Regular DLL statically linked ke MFC yang mengembalikan CWnd* ke proses sembarang.", "File .def tanpa ekspor kelas."], 0,
    ["Benar. Extension DLL memang dirancang untuk memperluas kelas dan runtime MFC pada MFC client.", "Static MFC copy memperbesar risiko state/type/allocator mismatch lintas modul.", ".def mengatur export names, bukan membangun integrasi class runtime MFC."]),
  q(15, caseStudy, "Regular DLL dinamis membuka dialog miliknya melalui fungsi ekspor. Apa urutan yang benar?",
    ["Panggil AFX_MANAGE_STATE(AfxGetStaticModuleState()) di awal fungsi, lalu buat CDialog dan tampilkan resource DLL.", "Panggil AFX_MANAGE_STATE setelah DoModal agar resource chain diperbarui.", "Panggil CDynLinkLibrary dari setiap pemanggilan Regular DLL."], 0,
    ["Benar. State switch harus aktif sebelum kode MFC/resource DLL dijalankan.", "Terlambat; pencarian resource sudah terjadi di DoModal.", "CDynLinkLibrary merupakan pola Extension DLL, bukan pengganti manage-state Regular DLL."]),
  q(15, caseStudy, "API plugin harus mudah dipanggil dari C, C++, dan bahasa lain tanpa memaparkan kelas MFC. Pilihan paling tepat?",
    ["Ekspor fungsi C ABI dengan extern \"C\" dan tipe primitif/opaque handle; gunakan .def bila nama export harus dikontrol.", "Ekspor semua class internal memakai AFX_EXT_CLASS.", "Kembalikan CString dan CWnd* sebagai interface universal."], 0,
    ["Benar. C ABI dan kontrak ownership eksplisit mengurangi ketergantungan pada name mangling/layout MFC.", "AFX_EXT_CLASS adalah mekanisme kelas MFC untuk extension DLL, bukan API universal.", "CString/CWnd bergantung pada MFC/ABI dan tidak cocok sebagai interface lintas-bahasa umum."]),

  // Bab 16: COM, ActiveX and diagnostic memory debugging.
  q(16, architecture, "Apa tanggung jawab QueryInterface, AddRef, dan Release dalam IUnknown?",
    ["QueryInterface menemukan interface yang didukung; AddRef/Release mengelola reference count COM.", "QueryInterface membuka resource DLL; AddRef mengunci thread; Release mengirim WM_CLOSE.", "Ketiganya hanya dipakai oleh IDispatch untuk mengubah tipe VARIANT."], 0,
    ["Benar. COM menggunakan interface discovery dan lifetime berbasis reference counting.", "Ketiga method tidak mengelola resource module atau window message.", "IUnknown adalah fondasi COM; tidak terbatas pada Automation/VARIANT."]),
  q(16, architecture, "Apa peran DECLARE_DISPATCH_MAP dan DISP_FUNCTION pada CCmdTarget automation object?",
    ["Mendaftarkan method/property yang dapat dipanggil late-bound melalui IDispatch/Automation.", "Mendaftarkan event sink dari control ActiveX ke CDialog.", "Mengganti tabel message map Windows untuk WM_PAINT."], 0,
    ["Benar. Dispatch map menghubungkan nama/DISPID dan argumen Automation ke method MFC.", "Event sink memakai BEGIN_EVENTSINK_MAP/ON_EVENT.", "Pesan window dipetakan dengan DECLARE_MESSAGE_MAP/ON_* macros."]),
  q(16, architecture, "Apa kegunaan BEGIN_EVENTSINK_MAP dan ON_EVENT dalam dialog MFC?",
    ["Menghubungkan event COM dari ActiveX control tertentu ke handler dialog beserta signature parameter.", "Menambahkan function export ke DLL .def.", "Mengubah CArchive menjadi event queue."], 0,
    ["Benar. Event sink map memetakan control ID + DISPID + signature ke handler.", "Export symbol ditentukan oleh linker/declspec/.def.", "CArchive digunakan untuk serialization, bukan event dispatch."]),
  q(16, architecture, "Bagaimana CMemoryState::Difference digunakan saat mencari leak pada satu operasi?",
    ["Ambil checkpoint sebelum dan sesudah operasi, lalu bandingkan kedua state untuk menyorot perubahan alokasi.", "Panggil Difference sebelum kedua checkpoint agar ia membuat snapshot otomatis.", "Gunakan Difference untuk menghitung reference count COM."], 0,
    ["Benar. Checkpoint mengumpulkan state; Difference mendeteksi perbedaan dan DumpAllObjectsSince dapat merinci objek baru.", "Kedua checkpoint harus dibuat di sekitar code yang diuji.", "CMemoryState melacak alokasi debug MFC, bukan AddRef/Release."]),
  q(16, debugging, "Mengapa alokasi ini mungkin tidak berisi file/line DEBUG_NEW? `#define new DEBUG_NEW` ditempatkan sebelum include header kelas dan MFC.",
    ["Makro new didefinisikan terlalu dini dan dapat mengubah deklarasi/include; tempatkan pola DEBUG_NEW setelah include pada file .cpp.", "DEBUG_NEW hanya bekerja di Release build.", "DEBUG_NEW harus diletakkan di resource.h."], 0,
    ["Benar. Urutan include penting; pola lazim memasang #define new DEBUG_NEW setelah header/precompiled header.", "DEBUG_NEW merupakan fasilitas diagnostic Debug build.", "Resource header tidak relevan dengan operator new tracking."]),
  q(16, debugging, "Apa yang salah dari leak snapshot ini? `CMemoryState after; after.Checkpoint(); diff.Difference(before, after);`",
    ["Tidak ada checkpoint sebelum operasi yang sedang diuji untuk mengisi before.", "Difference hanya menerima satu argumen.", "Checkpoint otomatis membebaskan objek yang bocor."], 0,
    ["Benar. Ambil before.Checkpoint sebelum operasi lalu after.Checkpoint sesudahnya.", "Difference menerima dua CMemoryState state.", "Checkpoint hanya merekam keadaan alokasi; tidak melakukan cleanup."]),
  q(16, debugging, "Mengapa breakpoint CRT tidak menghentikan alokasi yang dicari? `_CrtSetBreakAlloc(148);` dipanggil setelah `new CMyObject;`.",
    ["Nomor alokasi telah lewat; panggil _CrtSetBreakAlloc sebelum alokasi target pada run Debug yang sama.", "Fungsi hanya dapat dipanggil setelah aplikasi keluar.", "148 adalah ukuran byte, bukan nomor alokasi CRT."], 0,
    ["Benar. CRT memutus eksekusi ketika nomor allocation sequence yang ditentukan terjadi.", "Pengaturan harus aktif sebelum alokasi berlangsung.", "Parameter adalah allocation number dari laporan leak, bukan ukuran object."]),
  q(16, caseStudy, "Objek MFC perlu menawarkan interface COM kustom dan method late-bound untuk Automation. Kombinasi yang sesuai?",
    ["DECLARE_INTERFACE_MAP/BEGIN_INTERFACE_PART untuk interface kustom dan DECLARE_DISPATCH_MAP/DISP_FUNCTION untuk Automation.", "ON_COMMAND untuk QueryInterface dan ON_NOTIFY untuk DISP_FUNCTION.", "AFX_MANAGE_STATE saja tanpa peta interface."], 0,
    ["Benar. Interface map dan dispatch map melayani dua permukaan COM yang berbeda.", "Message-map macros bukan implementasi IUnknown/IDispatch.", "Module state tidak mendaftarkan interface maupun method Automation."]),
  q(16, caseStudy, "Dialog memakai WebBrowser ActiveX: ingin memanggil Navigate dan menerima NavigateComplete2. Arsitektur implementasi tepat?",
    ["Wrapper COleDispatchDriver menggunakan InvokeHelper, DDX control dari resource, dan event sink BEGIN_EVENTSINK_MAP/ON_EVENT.", "CFileDialog::DoModal dan ON_WM_DROPFILES.", "CAsyncSocket::OnReceive dan CArchive::Serialize."], 0,
    ["Benar. Dispatch wrapper mengendalikan Automation method; event sink menerima event dari control.", "Dialog file/drop tidak mengontrol ActiveX Automation.", "Socket/archive menangani jaringan dan serialization."]),
  q(16, caseStudy, "Leak report menunjukkan allocation {148}. Cara efektif menelusuri baris alokasinya?",
    ["Aktifkan _CrtSetBreakAlloc(148) sebelum jalankan alokasi pada Debug build, lalu gunakan CMemoryState snapshot/ASSERT_VALID/TRACE untuk mempersempit jalur.", "Panggil Release pada semua object COM secara acak.", "Panggil CMemoryState::Difference setelah aplikasi sudah berakhir."], 0,
    ["Benar. CRT breakpoint berhenti pada allocation sequence; checkpoint dan diagnostic MFC membantu melokalisasi scope.", "Release hanya relevan untuk reference-counted COM object dan tidak memperbaiki leak sembarang.", "Snapshot harus diambil selama program masih berjalan sebelum exit report."]),
];

export default QUIZZES_PART5;
