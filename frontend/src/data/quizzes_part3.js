let questionId = 0;
const makeQuestion = (chapter, kind, prompt, options, answer, feedback) => {
  const offset = questionId++ % options.length;
  const rotate = (items) => [...items.slice(offset), ...items.slice(0, offset)];
  const code = kind === "Analisis & debugging"
    ? [...prompt.matchAll(/`([^`]+)`/g)].map((match) => match[1]).join("\n")
    : null;
  return {
    id: `quiz-part3-${questionId}`,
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

export const QUIZZES_PART3 = [
  // Bab 9: empat arsitektur, tiga debugging, tiga studi kasus.
  q(9, architecture, "Kapan CPaintDC harus dipakai?",
    ["Di handler WM_PAINT/OnPaint karena constructor-destructor memasangkan BeginPaint/EndPaint.", "Di OnTimer agar Windows memvalidasi paint region.", "Sebagai member permanen untuk menyimpan HDC layar."], 0,
    ["Benar. CPaintDC mengonsumsi update region dan wajib hidup hanya dalam proses paint handler.", "Timer bukan paint message; BeginPaint di luar WM_PAINT merusak siklus painting.", "CPaintDC adalah wrapper sementara, bukan pemilik DC permanen.",]),
  q(9, architecture, "Mengapa SelectObject mengembalikan pointer old GDI object?",
    ["Agar caller dapat memulihkan state DC sebelum object baru dihancurkan.", "Agar MFC otomatis menghancurkan object lama.", "Untuk mengambil COLORREF dari brush."], 0,
    ["Benar. Restore old object memastikan custom pen/brush/font tidak lagi selected saat destructor berjalan.", "SelectObject tidak mengambil ownership maupun menghancurkan object lama.", "Warna dibaca lewat GetObject/atribut warna, bukan return pointer ini."]),
  q(9, architecture, "Bagaimana MM_LOENGLISH merepresentasikan koordinat logical?",
    ["Satuan 0.01 inci, X positif ke kanan dan Y positif ke atas.", "Satuan pixel, X dan Y positif ke bawah.", "Satuan twip, yaitu 1/1440 inci."], 0,
    ["Benar. LOENGLISH menggunakan hundredths of an inch dan sumbu Y terbalik dibanding MM_TEXT.", "Itu karakteristik MM_TEXT.", "Twips digunakan oleh MM_TWIPS, bukan MM_LOENGLISH."]),
  q(9, architecture, "Apa fungsi DPtoLP pada input mouse di view bermapping?",
    ["Mengubah titik mouse device/client menjadi koordinat logical yang dipakai model.", "Mengubah logical document size menjadi ukuran scroll bar.", "Menggambar bitmap ke screen DC."], 0,
    ["Benar. Konversi memakai transformasi mapping mode/origin DC yang disiapkan.", "SetScrollSizes dan scroll framework mengelola ukuran/range view.", "BitBlt menyalin pixel antar DC."]),
  q(9, debugging, "Apa masalah pada handler ini? `void CMyWnd::OnTimer(UINT_PTR id){ CPaintDC dc(this); DrawScene(&dc); }`",
    ["CPaintDC dipakai di luar WM_PAINT; timer bukan pengganti BeginPaint/EndPaint.", "OnTimer tidak boleh menggambar menggunakan GDI sama sekali.", "CPaintDC hanya dapat digunakan pada printer."], 0,
    ["Benar. Minta repaint dengan Invalidate lalu gambar melalui OnPaint; untuk feedback sementara gunakan CClientDC.", "GDI dapat dipakai untuk operasi sementara, tetapi CPaintDC khusus paint cycle.", "CPaintDC digunakan untuk window painting, bukan khusus printer."]),
  q(9, debugging, "Mengapa pen berpotensi membocorkan GDI handle? `CPen pen; pen.CreatePen(PS_SOLID,1,RGB(0,0,0)); CPen* old=dc.SelectObject(&pen); dc.LineTo(100,100);`",
    ["Pen lokal tidak dipulihkan ke old object sebelum keluar scope.", "SelectObject menghancurkan old object secara otomatis.", "RGB mengalokasikan handle yang tidak dibebaskan."], 0,
    ["Benar. Panggil dc.SelectObject(old) sebelum pen dihancurkan agar handle dapat dilepas.", "Old object tetap menjadi milik sebelumnya dan perlu dipulihkan secara eksplisit.", "RGB membentuk COLORREF integer; tidak mengalokasikan GDI resource."]),
  q(9, debugging, "Mengapa layar berkedip pada kode ini? `BOOL OnEraseBkgnd(CDC*){ return FALSE; } void OnPaint(){ CPaintDC dc(this); DrawBackground(&dc); DrawObjects(&dc); }`",
    ["Background erase dan gambar dilakukan terpisah pada screen DC; gunakan buffer off-screen dan present satu frame.", "FALSE selalu mematikan semua paint handler.", "OnPaint tidak boleh menggambar background."], 0,
    ["Benar. Urutan erase/draw yang tampak terpisah dapat flicker; double buffering menyajikan frame lengkap dengan BitBlt.", "FALSE hanya menyatakan erase belum ditangani, bukan membatalkan OnPaint.", "Background perlu digambar, idealnya ke memory bitmap dalam pola double buffer."]),
  q(9, caseStudy, "Anda perlu merekam perintah GDI menjadi gambar vector yang dapat diputar ulang. DC mana yang tepat?",
    ["CMetaFileDC", "CClientDC", "CPaintDC"], 0,
    ["Benar. CMetaFileDC merekam primitive GDI ke metafile untuk replay/penyimpanan.", "CClientDC menggambar langsung ke client surface.", "CPaintDC memproses update region layar dalam WM_PAINT."]),
  q(9, caseStudy, "Aplikasi menggambar bentuk dengan garis putus-putus dan isi hatch. Kombinasi tepat?",
    ["CPen::CreatePen(PS_DASH,...) dan CBrush::CreateHatchBrush(...), lalu SelectObject dan restore.", "CFont::CreatePointFont dan CBitmap::BitBlt tanpa DC.", "CRgn::SetMapMode(MM_TEXT)."], 0,
    ["Benar. Pen mengatur outline style dan brush mengisi interior; keduanya dipilih ke CDC.", "Font/bitmap tidak menetapkan garis putus-putus atau hatch fill.", "CRgn tidak mengatur mapping mode; SetMapMode adalah method CDC."]),
  q(9, caseStudy, "Gambar dokumen harus mempertahankan ukuran fisik saat dipindah dari layar ke printer. Strategi koordinat yang sesuai?",
    ["Simpan geometri logical, gunakan mapping mode metrik/inci, lalu konversi logical/device pada batas rendering/input.", "Simpan semua titik sebagai pixel layar dan kirim langsung ke printer.", "Gunakan CWindowDC untuk mendapatkan DPI printer."], 0,
    ["Benar. Logical units berbasis ukuran fisik membuat model tidak terikat resolusi layar.", "Pixel layar tidak setara pixel printer karena DPI berbeda.", "CWindowDC adalah window DC; kapabilitas printer dibaca dari printer CDC."]),

  // Bab 10.
  q(10, architecture, "Apa tugas utama CScrollView::OnPrepareDC?",
    ["Menyiapkan transformasi DC, termasuk scroll origin, sebelum view digambar atau diproses.", "Mencetak halaman terakhir tanpa OnPrint.", "Membuat splitter panes."], 0,
    ["Benar. Framework memanggil OnPrepareDC untuk menerapkan state view/scroll atau page.", "Rendering halaman berjalan melalui OnPrint setelah DC disiapkan.", "Splitter dikelola oleh CSplitterWnd pada frame.",]),
  q(10, architecture, "Mengapa handler mouse CScrollView memakai OnPrepareDC lalu DPtoLP?",
    ["Agar titik client/device masuk ke koordinat dokumen logical termasuk scroll offset.", "Agar mouse event berubah menjadi WM_PAINT.", "Agar scroll bar menerima pixel printer."], 0,
    ["Benar. Transformasi yang sama dengan drawing membalik konversi dari pointer ke model.", "DPtoLP mengubah koordinat saja; tidak membuat paint event.", "Scroll coordinates bukan koordinat printer.",]),
  q(10, architecture, "Apa ciri static splitter dibanding dynamic splitter?",
    ["Static memakai CreateStatic/CreateView untuk grid pane tetap dan dapat membuat kelas view berbeda.", "Static menambah/menghapus pane secara interaktif; dynamic tidak.", "Keduanya hanya membagi satu kontrol tanpa view."], 0,
    ["Benar. Static splitter menentukan row/column saat inisialisasi; cell dapat memakai view type berbeda.", "Itu ciri dynamic splitter.", "CSplitterWnd mengelola child view panes, bukan hanya kontrol sederhana."]),
  q(10, architecture, "Dalam pipeline print standar, kapan OnPrint dipanggil?",
    ["Framework memanggilnya untuk setiap halaman setelah OnPrepareDC menyiapkan DC dan CPrintInfo.", "Sekali sebelum dialog print, sebelum OnPreparePrinting.", "Hanya ketika user memilih zoom pada preview."], 0,
    ["Benar. OnPrint menggambar halaman saat ini berdasarkan m_nCurPage.", "OnPreparePrinting dan DoPreparePrinting terjadi lebih dulu untuk menyiapkan job.", "Print preview memakai rendering page pipeline yang sama.",]),
  q(10, debugging, "Apa penyebab hit-test bergeser setelah view di-scroll? `void CViewX::OnLButtonDown(UINT,CPoint point){ if(m_doc.HitTest(point)) Select(point); }`",
    ["point masih device/client coordinates; siapkan CClientDC dengan OnPrepareDC lalu DPtoLP sebelum hit-test.", "CPoint tidak dapat digunakan untuk hit-test.", "OnLButtonDown selalu menerima logical coordinates dari Windows."], 0,
    ["Benar. Scroll transform harus diterapkan agar lokasi pointer cocok dengan koordinat dokumen.", "CPoint umum dipakai untuk koordinat 2D; masalahnya adalah sistem koordinat.", "MFC menerima client/device coordinates, bukan otomatis logical document coordinates.",]),
  q(10, debugging, "Mengapa printer menghasilkan ukuran gambar yang berbeda jauh dari layar? `pDC->TextOut(10,10,_T(\"Title\"));`",
    ["Koordinat MM_TEXT berupa device pixel dan belum diskalakan menurut DPI printer.", "TextOut hanya bekerja pada MM_LOENGLISH.", "Printer CDC tidak mendukung GetDeviceCaps."], 0,
    ["Benar. Gunakan unit logical fisik dan mapping extent berbasis LOGPIXELSX/LOGPIXELSY.", "TextOut bekerja pada mapping mode DC yang aktif.", "Printer DC mendukung GetDeviceCaps untuk membaca resolusi dan printable area.",]),
  q(10, debugging, "Apa yang terlewat pada splitter ini? `m_splitter.CreateStatic(this,1,2); m_splitter.CreateView(0,0,RUNTIME_CLASS(CTreeView),size,context); return TRUE;`",
    ["Cell (0,1) tidak dibuat; static splitter memerlukan view untuk setiap cell yang dipakai.", "CreateStatic harus dipanggil dari OnPrint.", "CTreeView tidak dapat menjadi child view."], 0,
    ["Benar. Tambahkan CreateView untuk kolom kanan dan cek return setiap pembuatan.", "Splitter dibuat ketika frame client window disiapkan.", "CTreeView adalah CView turunan dan dapat ditempatkan pada splitter jika dapat dibuat dinamis.",]),
  q(10, caseStudy, "Aplikasi perlu tree navigasi kiri dan daftar item kanan yang memakai document sama. Pilihan yang tepat?",
    ["CSplitterWnd::CreateStatic lalu CreateView untuk CTreeView dan CListView memakai CCreateContext.", "Dua CClientDC tanpa view.", "Satu CScrollView dengan dua printer DC."], 0,
    ["Benar. Static splitter dapat meng-host view type berbeda dan meneruskan context document.", "CClientDC adalah drawing context sementara, bukan arsitektur multi-view.", "Scroll view dan printer DC tidak menyusun panes UI.",]),
  q(10, caseStudy, "Jumlah halaman laporan diketahui dua halaman. Di mana batas halaman dinyatakan untuk print/preview?",
    ["CPrintInfo::SetMaxPage pada OnPreparePrinting, lalu panggil DoPreparePrinting.", "CScrollView::SetScrollSizes di OnDraw.", "CDC::SetMapMode pada OnEndPrinting."], 0,
    ["Benar. SetMaxPage memberi tahu framework rentang halaman sebelum print job dimulai.", "SetScrollSizes mengatur scrollable document space, bukan print pagination.", "SetMapMode mengubah koordinat DC, tidak menetapkan jumlah halaman.",]),
  q(10, caseStudy, "Print preview dan printer harus memakai layout yang sama dengan resource sementara yang dibuat sekali per job. Hook yang sesuai?",
    ["OnBeginPrinting untuk alokasi, OnPrint per halaman, dan OnEndPrinting untuk cleanup.", "OnMouseMove untuk alokasi lalu OnEraseBkgnd untuk cleanup.", "OnInitialUpdate dipanggil per halaman."], 0,
    ["Benar. Lifecycle print job memiliki hook begin/end dan rendering per halaman.", "Handler mouse/erase tidak mengelola print job.", "OnInitialUpdate dipakai saat view pertama kali diinisialisasi, bukan setiap halaman.",]),
];

export default QUIZZES_PART3;
