let nextQuestionId = 0;
const question = (chapter, kind, prompt, options, answer, feedback) => {
  const position = nextQuestionId++ % options.length;
  const rotate = (values) => [...values.slice(position), ...values.slice(0, position)];
  const code = kind === "Analisis & debugging"
    ? [...prompt.matchAll(/`([^`]+)`/g)].map((match) => match[1]).join("\n")
    : null;
  return {
    id: `quiz-${nextQuestionId}`,
    chapterId: `bab-${chapter}`,
    kind,
    prompt: prompt.replaceAll("`", ""),
    code,
    options: rotate(options),
    answer: (answer - position + options.length) % options.length,
    feedback: rotate(feedback),
  };
};

const architecture = "Pemahaman arsitektur";
const debugging = "Analisis & debugging";
const caseStudy = "Studi kasus implementasi";

export const QUIZZES_PART1 = [
  // Bab 1: 4 arsitektur, 3 debugging, 3 studi kasus.
  question(1, architecture, "Dalam aplikasi MFC desktop standar, siapa yang menyediakan entry point WinMain?", [
    "Library MFC melalui AfxWinMain; objek CWinApp global menyediakan instance aplikasi.",
    "Class Wizard membuat main() di setiap kelas CWnd.",
    "Windows memanggil InitInstance() langsung tanpa entry point executable.",
  ], 0, [
    "Benar. CRT memulai entry point Windows yang disediakan MFC; AfxWinMain menginisialisasi framework lalu meneruskan kendali ke objek CWinApp.",
    "Class Wizard menghasilkan kerangka kelas/resource, bukan main() per jendela. CWnd bukan entry point proses.",
    "InitInstance adalah virtual hook pada CWinApp yang dipanggil selama bootstrap; Windows tidak memanggilnya langsung.",
  ]),
  question(1, architecture, "Apa tanggung jawab utama CWinApp::InitInstance()?", [
    "Menginisialisasi instance aplikasi, membuat/mendaftarkan objek utama, dan mengembalikan TRUE bila startup berhasil.",
    "Menjalankan terus-menerus GetMessage dan DispatchMessage sampai aplikasi ditutup.",
    "Mengakhiri aplikasi dan melepaskan semua objek setelah WM_QUIT.",
  ], 0, [
    "Benar. InitInstance adalah titik inisialisasi tingkat aplikasi; message loop umumnya dijalankan oleh CWinThread::Run setelahnya.",
    "Itu tugas Run/message loop, bukan InitInstance. InitInstance seharusnya selesai setelah startup.",
    "Pembersihan akhir berada di ExitInstance/destructor terkait, bukan InitInstance.",
  ]),
  question(1, architecture, "Apa arti LPCTSTR pada build MFC Unicode?", [
    "Pointer ke const TCHAR, yang menjadi const wchar_t* ketika _UNICODE aktif.",
    "Pointer writable ke char, tidak dipengaruhi konfigurasi karakter.",
    "Objek CString yang mengelola buffer dan panjang string.",
  ], 0, [
    "Benar. LPCTSTR adalah alias const TCHAR*; pemetaan TCHAR ke wchar_t ditentukan konfigurasi Unicode.",
    "Tipe writable adalah LPTSTR. Pada build Unicode, LPCTSTR bukan const char*.",
    "CString adalah kelas string MFC, sedangkan LPCTSTR adalah tipe pointer string C generik.",
  ]),
  question(1, architecture, "Apa konsekuensi utama pilihan Use MFC in a Shared DLL dibanding Static Library?", [
    "Shared DLL membutuhkan runtime MFC yang sesuai saat aplikasi dijalankan; static mengemas kode MFC ke binary aplikasi.",
    "Shared DLL selalu menghasilkan executable mandiri tanpa dependency.",
    "Static Library mengharuskan pengguna memasang MFC DLL yang sama persis.",
  ], 0, [
    "Benar. Shared MFC bergantung pada runtime MFC yang cocok; static linking memasukkan kode library yang diperlukan ke executable.",
    "Kebalikannya: dependency runtime adalah konsekuensi shared DLL.",
    "Kebalikannya: ketergantungan MFC DLL merupakan ciri shared linking, bukan static.",
  ]),
  question(1, debugging, "Bug Unicode: `CString text = _T(\"Halo\"); const char* p = text;` Mengapa ini gagal pada proyek Unicode?", [
    "CString menjadi CStringW dan tidak dapat dikonversi langsung ke const char*; gunakan representasi wide atau lakukan konversi eksplisit.",
    "CString hanya bisa menyimpan satu karakter.",
    "Makro _T selalu menghasilkan UTF-8 sehingga pointer char tidak kompatibel.",
  ], 0, [
    "Benar. Unicode CString menggunakan TCHAR wide; API narrow memerlukan konversi eksplisit dengan kebijakan encoding yang jelas.",
    "CString menyimpan string dengan panjang dinamis, bukan satu karakter.",
    "_T mengikuti konfigurasi _UNICODE dan umumnya menghasilkan literal wide, bukan jaminan UTF-8.",
  ]),
  question(1, debugging, "Apa masalah pada startup ini? `BOOL CApp::InitInstance(){ m_pMainWnd = new CMainFrame; m_pMainWnd->ShowWindow(SW_SHOW); return FALSE; }`", [
    "FALSE menyatakan inisialisasi gagal, sehingga framework tidak melanjutkan startup normal.",
    "ShowWindow harus dipanggil hanya dari ExitInstance.",
    "CMainFrame tidak boleh dibuat dengan new dalam pola MFC.",
  ], 0, [
    "Benar. Kembalikan TRUE setelah startup berhasil; FALSE menghentikan alur startup.",
    "ShowWindow lazim dipanggil setelah frame dibuat pada InitInstance.",
    "Pembuatan objek frame dengan new adalah pola umum; lifetime dikelola melalui window/framework.",
  ]),
  question(1, debugging, "Kode membandingkan `LPCTSTR p = _T(\"MFC\"); if (p[0] == 'M') ...`. Mengapa hasilnya keliru pada Unicode?", [
    "Literal karakter 'M' bertipe char, sedangkan p[0] adalah wchar_t; gunakan literal karakter yang kompatibel, misalnya _T('M').",
    "LPCTSTR tidak mendukung indexing.",
    "Semua karakter Unicode harus dibandingkan sebagai angka UTF-8 tiga byte.",
  ], 0, [
    "Benar. TCHAR-aware code harus memakai literal karakter yang sesuai; _T('M') mengikuti mode narrow/wide.",
    "Pointer bertipe karakter dapat diindeks seperti array C.",
    "UTF-8 bukan representasi yang otomatis dipakai oleh TCHAR; tidak ada aturan tiga byte untuk semua karakter.",
  ]),
  question(1, caseStudy, "Anda perlu memanggil API Win32 ANSI lama yang menerima LPCSTR dari CString pada proyek Unicode. Pilihan paling aman?", [
    "Konversi eksplisit CStringW ke encoding yang disyaratkan API dan kelola lifetime buffer hasil konversi.",
    "Lakukan reinterpret_cast<const char*>(str.GetString()) tanpa konversi.",
    "Ubah parameter API menjadi LPCTSTR tanpa mengubah library.",
  ], 0, [
    "Benar. Encoding perlu ditetapkan dan dikonversi, misalnya melalui helper conversion yang tepat, dengan buffer valid selama pemanggilan.",
    "reinterpret_cast tidak mengubah representasi wide menjadi narrow dan menghasilkan data salah/akses tidak valid.",
    "Signature library eksternal tidak berubah hanya karena typedef proyek; LPCTSTR Unicode adalah pointer wide.",
  ]),
  question(1, caseStudy, "Aplikasi butuh karakter internasional dan memakai API Win32 generik. Pengaturan karakter VS2010 mana yang tepat?", [
    "Unicode Character Set, bersama penggunaan TCHAR/LPCTSTR dan literal _T() secara konsisten.",
    "Multi-Byte Character Set, karena itu selalu menyimpan semua karakter sebagai UTF-16.",
    "Tidak relevan; TCHAR selalu wchar_t di semua konfigurasi.",
  ], 0, [
    "Benar. Unicode build menggunakan wide Win32 API dan TCHAR biasanya wchar_t; tetap pastikan batas API dan encoding konsisten.",
    "MBCS tidak berarti UTF-16; representasi bergantung code page dan dapat kehilangan karakter.",
    "TCHAR mengikuti konfigurasi _UNICODE, sehingga dapat berupa char pada build narrow/MBCS.",
  ]),
  question(1, caseStudy, "Aplikasi dipasang di banyak PC dan ingin menghindari dependency MFC runtime terpisah. Pilihan linking yang sesuai?", [
    "Use MFC in a Static Library, dengan mempertimbangkan ukuran binary dan lisensi/deployment library.",
    "Use MFC in a Shared DLL karena shared berarti seluruh dependency dihilangkan.",
    "Mengubah entry point menjadi WinMain manual tanpa mengganti arsitektur framework.",
  ], 0, [
    "Benar. Static MFC mengurangi kebutuhan memasang runtime MFC terpisah, dengan trade-off ukuran dan pembaruan binary.",
    "Shared library justru memerlukan DLL runtime yang cocok.",
    "Menulis WinMain manual bukan pengaturan linking MFC dan dapat merusak startup framework.",
  ]),

  // Bab 2: 4 arsitektur, 3 debugging, 3 studi kasus.
  question(2, architecture, "Peran CRuntimeClass dan RUNTIME_CLASS dalam MFC adalah?", [
    "Menyediakan metadata runtime kelas MFC untuk pemeriksaan tipe dan pembuatan objek dinamis pada kelas yang mendukungnya.",
    "Menggantikan seluruh RTTI dan template C++ serta membuat setiap kelas otomatis serializable.",
    "Menyimpan objek C++ di dalam resource .rc.",
  ], 0, [
    "Benar. Macro runtime-class mendaftarkan metadata yang dapat dipakai IsKindOf/CreateObject dan framework.",
    "Dukungan bergantung macro seperti DECLARE_DYNAMIC/DYNCREATE/SERIAL; tidak otomatis berlaku ke semua kelas.",
    "CRuntimeClass adalah metadata runtime, bukan resource penyimpan instance.",
  ]),
  question(2, architecture, "Pernyataan mana yang benar tentang CObject?", [
    "CObject menyediakan dasar runtime-class/diagnostics/serialization tertentu, tetapi tidak merupakan kelas window dan tidak semua subclass otomatis serializable.",
    "CObject mewarisi CWnd dan selalu memiliki HWND.",
    "Setiap turunan CObject dapat dibuat dinamis tanpa macro tambahan.",
  ], 0, [
    "Benar. CObject adalah akar banyak kelas MFC non-window; fitur spesifik memerlukan implementasi/macro yang sesuai.",
    "CObject tidak mewarisi CWnd dan tidak memiliki HWND.",
    "Pembuatan dinamis perlu dukungan DYNCREATE atau SERIAL sesuai kebutuhan.",
  ]),
  question(2, architecture, "Kapan CArray lebih tepat daripada CList secara umum?", [
    "Saat perlu akses indeks cepat dan pola data berurutan; penyisipan di tengah dapat mahal karena elemen bergeser.",
    "Saat operasi utama selalu menyisipkan di tengah dengan iterator stabil dan tidak butuh indexing.",
    "Saat semua key harus unik dan lookup berdasarkan key menjadi kebutuhan utama.",
  ], 0, [
    "Benar. Array memberi akses indeks O(1) secara umum, sedangkan insert/remove di tengah memindahkan elemen.",
    "Pola linked list seperti CList dapat lebih sesuai untuk insert/remove lokal dengan posisi yang diketahui.",
    "Pemetaan key-value lebih tepat memakai CMap atau struktur map sejenis.",
  ]),
  question(2, architecture, "Apa hubungan CCmdTarget dengan Message Map?", [
    "CCmdTarget menjadi dasar command handling; CWnd, CDocument, dan CWinApp berada dalam jalur hierarki yang dapat menangani command.",
    "CCmdTarget adalah kelas koleksi untuk menyimpan WM_COMMAND.",
    "CCmdTarget merupakan wrapper langsung HWND dan selalu memiliki jendela.",
  ], 0, [
    "Benar. CCmdTarget menyediakan infrastruktur command/message target untuk kelas MFC yang sesuai.",
    "Ia bukan koleksi pesan; message map adalah metadata dispatch.",
    "CWnd membungkus HWND; CDocument dan CWinApp adalah command target tanpa menjadi window.",
  ]),
  question(2, debugging, "Apa yang salah? `class CShape : public CObject { DECLARE_SERIAL(CShape) };` lalu `IMPLEMENT_DYNCREATE(CShape, CObject)`", [
    "Macro deklarasi dan implementasi tidak berpasangan; DECLARE_SERIAL harus dipasangkan dengan IMPLEMENT_SERIAL dan Serialize yang sesuai.",
    "CObject tidak dapat menjadi base class untuk kelas serializable.",
    "DECLARE_SERIAL hanya boleh ditempatkan di file .cpp.",
  ], 0, [
    "Benar. Macro deklarasi/implementasi harus cocok; serialization juga memerlukan implementasi Serialize dan skema.",
    "CObject memang basis umum untuk serialization MFC.",
    "DECLARE_SERIAL diletakkan dalam deklarasi kelas, biasanya header.",
  ]),
  question(2, debugging, "Dalam build debug, `obj.AssertValid();` gagal setelah pointer yang diambil dari koleksi tidak lagi valid. Apa tindakan yang tepat?", [
    "Telusuri lifetime dan invalidasi pointer/elemen koleksi; AssertValid mendeteksi invariant, bukan memperbaiki objek.",
    "Hapus semua ASSERT agar objek menjadi valid.",
    "Panggil Dump() sebelum akses; itu otomatis mengunci koleksi dan mencegah invalidasi.",
  ], 0, [
    "Benar. Kegagalan validasi menunjukkan invariant/lifetime perlu diperbaiki; jangan gunakan pointer setelah objek dihapus atau dipindah.",
    "Menghapus pemeriksaan hanya menyembunyikan bug dan tidak memperbaiki state.",
    "Dump adalah diagnostic output, bukan sinkronisasi atau lifetime management.",
  ]),
  question(2, debugging, "Program menyimpan `CString* p = &array[0]`, lalu menambah banyak elemen ke CArray dan memakai p. Risiko utamanya?", [
    "Reallocation CArray dapat memindahkan buffer sehingga pointer/reference lama tidak lagi aman.",
    "CArray selalu menghapus elemen pertama saat ukuran bertambah.",
    "CString tidak dapat disimpan di CArray.",
  ], 0, [
    "Benar. Pertumbuhan contiguous storage dapat merealokasi elemen; ambil ulang pointer/index setelah operasi yang mungkin mengubah kapasitas.",
    "Tidak ada aturan bahwa elemen pertama selalu dihapus.",
    "CArray dapat menyimpan CString dengan tipe/parameter template yang sesuai.",
  ]),
  question(2, caseStudy, "Objek CProduct harus disimpan/dimuat oleh CArchive dengan identitas runtime. Pilihan macro?", [
    "DECLARE_SERIAL/IMPLEMENT_SERIAL serta override Serialize dengan format yang konsisten.",
    "DECLARE_DYNAMIC saja; macro itu otomatis menulis semua member ke file.",
    "DECLARE_MESSAGE_MAP karena CArchive membaca message map.",
  ], 0, [
    "Benar. Serialization memerlukan pasangan SERIAL dan implementasi Serialize.",
    "DECLARE_DYNAMIC hanya menyediakan runtime type info dasar, tidak melakukan serialization.",
    "Message map tidak terkait dengan format penyimpanan CArchive.",
  ]),
  question(2, caseStudy, "Koleksi perlu mencari value berdasarkan key string unik. Kelas MFC klasik yang paling sesuai?", [
    "CMap dengan tipe key/value yang ditentukan.",
    "CList karena pencarian key otomatis O(1).",
    "CPoint karena ia mengemas key dan value integer.",
  ], 0, [
    "Benar. CMap dirancang sebagai asosiasi key-value; pilih varian/template sesuai tipe data.",
    "CList adalah urutan node; pencarian linear dan tidak menerapkan uniqueness key otomatis.",
    "CPoint merepresentasikan koordinat, bukan associative container.",
  ]),
  question(2, caseStudy, "Validasi internal kelas perlu memeriksa invariant di debug dan memberi diagnosis objek. Metode CObject yang relevan?", [
    "Override AssertValid() untuk invariant dan Dump(CDumpContext&) untuk diagnostic representation.",
    "Override OnDraw() dan OnUpdate() karena semua kelas CObject adalah view.",
    "Pakai Serialize() sebagai pengganti semua assertion.",
  ], 0, [
    "Benar. AssertValid memeriksa invariant; Dump menyediakan representasi untuk diagnostic dump.",
    "OnDraw/OnUpdate berhubungan dengan CView, bukan semua CObject.",
    "Serialize menangani persistensi, bukan pemeriksaan invariant saat debug.",
  ]),

  // Bab 3: 4 arsitektur, 3 debugging, 3 studi kasus.
  question(3, architecture, "Mengapa CDocument tidak mewarisi CWnd?", [
    "Document menyimpan state/data aplikasi tanpa harus memiliki HWND; View menangani representasi visual.",
    "Agar Document dapat menggambar langsung ke layar tanpa CDC.",
    "Karena semua dokumen MFC wajib berupa file teks.",
  ], 0, [
    "Benar. Pemisahan tersebut membuat model dokumen tidak terikat pada window dan memungkinkan beberapa view.",
    "Menggambar adalah tanggung jawab View/CDC, bukan Document.",
    "CDocument dapat mewakili data beragam dan serialization tidak terbatas file teks.",
  ]),
  question(3, architecture, "Apa yang dilakukan CSingleDocTemplate?", [
    "Menyimpan resep runtime class untuk Document, Frame, dan View pada pola SDI sehingga framework dapat membuat objek terkait.",
    "Menjalankan satu thread untuk setiap dokumen.",
    "Mengubah CView menjadi CDocument ketika pengguna memilih Save.",
  ], 0, [
    "Benar. Document template menghubungkan resource ID dan tiga runtime class untuk membuat siklus dokumen SDI.",
    "Thread lifecycle bukan tanggung jawab document template.",
    "Save mempertahankan peran kelas; template tidak melakukan konversi kelas.",
  ]),
  question(3, architecture, "Dalam Serialize(CArchive& ar), bagaimana menentukan arah operasi?", [
    "Gunakan ar.IsStoring(); tulis dengan `<<` dan baca dengan `>>` dalam urutan/tipe yang sama.",
    "Gunakan ar.IsLoading() untuk menulis dan IsStoring() untuk membaca.",
    "CArchive otomatis mengenali nama field seperti JSON tanpa urutan.",
  ], 0, [
    "Benar. IsStoring mengidentifikasi store; stream harus dibaca kembali sesuai urutan penulisan.",
    "Arah operasi tertukar; IsLoading berarti membaca.",
    "CArchive bersifat sekuensial, bukan format field bernama.",
  ]),
  question(3, architecture, "Apa tujuan UpdateAllViews()?", [
    "Memberi tahu view yang terhubung bahwa data document berubah agar mereka memperbarui tampilan.",
    "Menyimpan document ke disk secara otomatis.",
    "Membuat view baru untuk setiap perubahan data.",
  ], 0, [
    "Benar. Document memberi notifikasi; setiap view dapat merespons di OnUpdate.",
    "Penyimpanan dilakukan melalui Save/Serialize, bukan UpdateAllViews.",
    "Fungsi ini tidak membuat view baru.",
  ]),
  question(3, debugging, "Urutan store: `ar << name; ar << count;`, tetapi load: `ar >> count; ar >> name;`. Hasil yang paling mungkin?", [
    "Stream dibaca dengan tipe/urutan yang salah sehingga nilai rusak atau deserialisasi gagal.",
    "CArchive menyusun ulang field otomatis berdasarkan nama variabel.",
    "Tidak ada masalah karena operator archive tidak menyimpan urutan.",
  ], 0, [
    "Benar. CArchive adalah stream sekuensial; urutan baca harus cocok dengan urutan tulis.",
    "CArchive tidak menyimpan metadata nama field untuk menyusun ulang.",
    "Urutan operasi adalah bagian dari format data.",
  ]),
  question(3, debugging, "Setelah user mengubah data, aplikasi menutup tanpa prompt Save Changes. Perhatikan setter `m_strValue = str; UpdateAllViews(NULL);`. Penyebab yang paling mungkin?", [
    "Kode perubahan tidak memanggil SetModifiedFlag(TRUE) pada CDocument.",
    "UpdateAllViews dipanggil, sehingga framework otomatis menandai saved.",
    "CView::OnDraw tidak memanggil Serialize.",
  ], 0, [
    "Benar. Modified flag memberi tahu framework bahwa document berubah dan perlu disimpan.",
    "UpdateAllViews memberi notifikasi view; bukan penanda tersimpan/modified.",
    "OnDraw hanya menggambar dan tidak seharusnya memanggil Serialize.",
  ]),
  question(3, debugging, "Mengapa `RUNTIME_CLASS(CMyView)` gagal dipakai oleh document template bila kelas tak mendukung dynamic creation?", [
    "Framework membuat View dari CRuntimeClass saat runtime; kelas perlu macro/implementasi DYNCREATE yang cocok dan constructor yang dapat dipanggil framework.",
    "RUNTIME_CLASS hanya menerima kelas turunan CString.",
    "CView tidak pernah dibuat oleh document template.",
  ], 0, [
    "Benar. Document template memakai metadata runtime dan factory untuk membuat objek turunan.",
    "Tidak ada syarat turunan CString; kelas view berasal dari CView.",
    "Pembuatan view merupakan bagian dari siklus document template.",
  ]),
  question(3, caseStudy, "Aplikasi MDI memiliki child frame untuk setiap dokumen. Template yang sesuai?", [
    "CMultiDocTemplate dengan runtime class Document, CMDIChildWnd turunan, dan View.",
    "CSingleDocTemplate dengan CMDIFrameWnd sebagai View.",
    "CMap, karena MDI adalah peta pasangan dokumen dan jendela.",
  ], 0, [
    "Benar. MDI menggunakan CMultiDocTemplate dan kelas child frame untuk setiap dokumen.",
    "Tipe kelas dan posisi argumennya salah; CMDIFrameWnd adalah parent frame, bukan View.",
    "CMap adalah koleksi key-value dan tidak mengatur arsitektur MDI.",
  ]),
  question(3, caseStudy, "Satu Document memiliki dua View; perubahan dilakukan melalui salah satunya. Pola komunikasi yang tepat?", [
    "View meminta Document mengubah data; Document menandai modified lalu memanggil UpdateAllViews.",
    "View kedua mengakses langsung private member View pertama.",
    "Document mengirim WM_PAINT langsung ke semua HWND tanpa mekanisme View.",
  ], 0, [
    "Benar. Document menjadi sumber state dan menyiarkan perubahan kepada semua View yang terhubung.",
    "View tidak seharusnya menyimpan/mengubah state view lain; ini melanggar pemisahan tanggung jawab.",
    "UpdateAllViews adalah abstraksi yang tepat; Document tidak perlu mengirim WM_PAINT secara manual.",
  ]),
  question(3, caseStudy, "File format biner harus mengakomodasi perubahan skema di versi aplikasi berikutnya. Langkah yang tepat?", [
    "Rencanakan versioning skema SERIAL/CArchive dan jalur baca yang kompatibel; jangan mengubah urutan field tanpa migrasi.",
    "Ubah urutan `<<` sesuka hati karena CArchive mengetahui versi executable.",
    "Simpan pointer mentah ke objek sebagai format permanen.",
  ], 0, [
    "Benar. Versioning dan logika migrasi menjaga kompatibilitas data; schema version dapat digunakan saat load.",
    "CArchive tidak otomatis mengetahui versi program atau menyesuaikan urutan field.",
    "Pointer mentah tidak stabil lintas proses/run dan bukan format serialization yang aman.",
  ]),

  // Bab 4: 4 arsitektur, 3 debugging, 3 studi kasus.
  question(4, architecture, "Apa perbedaan utama handler message map dengan virtual function C++?", [
    "Message map mencocokkan metadata pesan/ID ke handler; virtual dispatch memilih override berdasarkan tipe dinamis.",
    "Keduanya mekanisme identik dan semua handler message map harus virtual.",
    "Message map hanya berisi teks dokumentasi dan tidak menjalankan handler.",
  ], 0, [
    "Benar. Keduanya mekanisme dispatch berbeda dengan kriteria pemilihan berbeda.",
    "Handler message map umumnya non-virtual; message map bukan vtable C++.",
    "Entry map dipakai framework untuk dispatch, bukan hanya dokumentasi.",
  ]),
  question(4, architecture, "Apa fungsi DECLARE_MESSAGE_MAP dan BEGIN_MESSAGE_MAP?", [
    "DECLARE_MESSAGE_MAP mendeklarasikan map pada kelas; BEGIN/END mendefinisikan tabel entry pada implementasi.",
    "DECLARE_MESSAGE_MAP mendaftarkan kelas serializable; BEGIN/END membuat resource dialog.",
    "Keduanya menggantikan deklarasi fungsi handler sehingga handler tidak perlu ada.",
  ], 0, [
    "Benar. Deklarasi kelas dan definisi map adalah dua sisi dari infrastruktur message map.",
    "Serialization memakai macro DECLARE_SERIAL; resource dialog disimpan di .rc.",
    "Handler anggota tetap harus dideklarasikan dan didefinisikan sesuai signature.",
  ]),
  question(4, architecture, "BN_CLICKED dari tombol biasanya sampai ke parent sebagai apa?", [
    "WM_COMMAND dengan control ID dan notification code BN_CLICKED.",
    "WM_PAINT dengan BN_CLICKED dikirim di lParam.",
    "Command routing CDocument tanpa pesan Windows.",
  ], 0, [
    "Benar. Control notification dikemas dalam WM_COMMAND; ON_BN_CLICKED mencocokkan ID/kode tersebut.",
    "WM_PAINT adalah permintaan repaint, bukan notifikasi klik tombol.",
    "Notifikasi berawal dari pesan Windows ke parent; command routing MFC adalah tahap dispatch yang berbeda.",
  ]),
  question(4, architecture, "Command Save pada pola Document/View biasanya ditawarkan ke target mana secara berurutan?", [
    "View aktif, Document, Frame, lalu Application (pola standar routing MFC).",
    "Application, semua child control, lalu Windows Explorer.",
    "Hanya HWND tombol; command tidak pernah mencapai CCmdTarget.",
  ], 0, [
    "Benar. Inilah jalur standar command routing Document/View, dengan variasi sesuai target/override.",
    "Urutan tersebut bukan command routing MFC.",
    "Command dapat dirutekan antar command target dan ditangani oleh Document/Application.",
  ]),
  question(4, debugging, "`ON_COMMAND(ID_SAVE, &CView::OnSave)` dipetakan, tetapi save action tak sampai ke Document. Apa yang perlu diperiksa dahulu?", [
    "Apakah handler di View menangkap command lebih dulu; periksa routing dan tempatkan handler pada target yang memiliki tanggung jawab save.",
    "Apakah WM_PAINT dipanggil sebelum setiap command.",
    "Apakah Serialize memanggil BEGIN_MESSAGE_MAP.",
  ], 0, [
    "Benar. Handler yang ditemukan lebih awal dapat menghentikan route; lokasi handler menentukan siapa menangani command.",
    "WM_PAINT tidak menjadi prasyarat command routing.",
    "Serialize dan message map adalah mekanisme berbeda.",
  ]),
  question(4, debugging, "`ON_BN_CLICKED(IDC_GO, &CDialog::OnGo)` tidak terpanggil. Resource ID benar. Apa pemeriksaan berikut paling relevan?", [
    "Pastikan kontrol child benar-benar mengirim BN_CLICKED ke dialog parent dan message map berada pada objek penerima yang tepat.",
    "Ganti menjadi ON_WM_PAINT karena semua kontrol memakai WM_PAINT.",
    "Pindahkan handler ke CDocument karena semua notification melewati document.",
  ], 0, [
    "Benar. Control notification ditangani parent; verifikasi parent/ID dan signature/map.",
    "WM_PAINT tidak menangani klik kontrol.",
    "Control notification dialog tidak otomatis dirutekan melalui CDocument.",
  ]),
  question(4, debugging, "Handler ON_UPDATE_COMMAND_UI menerima `CCmdUI*`, tetapi dideklarasikan `void OnUpdateSave()`. Akibatnya?", [
    "Signature tidak cocok dengan macro handler dan dapat menyebabkan error kompilasi atau pemanggilan tidak valid.",
    "Framework otomatis mengabaikan parameter sehingga selalu benar.",
    "Compiler mengubahnya menjadi virtual override.",
  ], 0, [
    "Benar. Macro mengharapkan signature handler update command dengan CCmdUI*.",
    "Signature handler bukan diabaikan; typed thunk mengandalkan bentuk parameter yang sesuai.",
    "Macro tidak mengubah fungsi menjadi override virtual.",
  ]),
  question(4, caseStudy, "Menu Save harus disabled ketika dokumen tidak berubah. Implementasi idiomatis?", [
    "ON_UPDATE_COMMAND_UI(ID_FILE_SAVE, ...) lalu pCmdUI->Enable(IsModified()).",
    "Panggil EnableWindow(FALSE) setiap kali WM_PAINT diproses.",
    "Hapus command ID dari resource saat runtime.",
  ], 0, [
    "Benar. Handler UI-update memperbarui status command berdasarkan keadaan document.",
    "WM_PAINT bukan siklus update command; mengubah enable state di sana tidak idiomatis.",
    "Resource ID tetap statis; status command dinamis diatur lewat CCmdUI.",
  ]),
  question(4, caseStudy, "Klik menu File > Save pada SDI harus menyimpan data aktif. Di mana handler paling tepat bila perilakunya milik dokumen?", [
    "Pada CDocument turunan, agar command route mencapai objek data aktif dan akses serialization berada dekat state.",
    "Pada CObject karena semua command disimpan di akar kelas.",
    "Pada CButton meskipun command berasal dari menu.",
  ], 0, [
    "Benar. Document memiliki data dan save lifecycle; routing standar dapat meneruskan command ke document.",
    "CObject bukan command target universal untuk semua command.",
    "Menu bukan tombol; handler pada CButton tidak sesuai sumber maupun tanggung jawab.",
  ]),
  question(4, caseStudy, "Event WM_PAINT harus menggambar ulang area client. Macro yang benar untuk handler jendela?", [
    "ON_WM_PAINT() dengan handler OnPaint() dan CPaintDC.",
    "ON_COMMAND(WM_PAINT, ...) karena semua nomor pesan adalah command ID.",
    "ON_UPDATE_COMMAND_UI(WM_PAINT, ...) agar repaint terjadi saat idle.",
  ], 0, [
    "Benar. ON_WM_PAINT memetakan window message dan CPaintDC mengelola siklus paint.",
    "WM_PAINT adalah window message, bukan command aplikasi.",
    "ON_UPDATE_COMMAND_UI mengatur enabled/check state command, bukan menggambar.",
  ]),
];

export default QUIZZES_PART1;
