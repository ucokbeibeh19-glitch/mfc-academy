// Data skenario untuk Visual Lab B: Live Message Map & Command Routing Tracer

export const TRACER_SCENARIOS = [
  {
    id: "scenario-file-save",
    label: "Menu Command: File -> Save (ID_FILE_SAVE)",
    description:
      "Pengguna mengklik menu File -> Save. Pesan WM_COMMAND dengan Command ID ID_FILE_SAVE dikirim OS ke frame window, lalu di-routing melalui rantai CCmdTarget sampai ditemukan handler yang cocok.",
    steps: [
      {
        node: "Windows OS / Message Queue",
        title: "1. OS Mengirim WM_COMMAND",
        narration:
          "Klik menu memicu Windows mengirim pesan WM_COMMAND(ID_FILE_SAVE) ke message queue thread aplikasi, ditujukan ke HWND dari CMainFrame.",
        highlightFile: null,
        highlightLines: [],
        logLine: "Window message WM_COMMAND(wParam=ID_FILE_SAVE) diterima oleh message queue.",
      },
      {
        node: "AfxWndProc",
        title: "2. AfxWndProc Menerjemahkan Pesan",
        narration:
          "AfxWndProc (fungsi WindowProc global yang didaftarkan MFC ke Windows) menerima pesan mentah, mencari objek CWnd C++ yang berasosiasi dengan HWND via peta handle MFC, lalu memanggil CWnd::WindowProc().",
        highlightFile: "framework",
        highlightLines: [],
        logLine: "AfxWndProc: HWND di-mapping ke objek CMainFrame*, memanggil WindowProc().",
      },
      {
        node: "CMainFrame (CFrameWnd)",
        title: "3. OnCmdMsg Dimulai dari Frame",
        narration:
          "CWnd::WindowProc mendeteksi ini pesan command, lalu memanggil OnCmdMsg(). Namun secara konvensi arsitektur Document/View, CFrameWnd akan menawarkan dulu kesempatan menangani command ini kepada CView aktif terlebih dahulu (bukan menangani sendiri lebih dulu).",
        highlightFile: "MainFrm.cpp",
        highlightLines: [2, 3],
        logLine: "CMainFrame::OnCmdMsg() meneruskan kesempatan ke View aktif lebih dulu.",
      },
      {
        node: "CMyView (CView)",
        title: "4. Dicek di View — Tidak Ditemukan",
        narration:
          "Message Map milik CMyView diperiksa baris demi baris untuk entry ON_COMMAND(ID_FILE_SAVE, ...). Karena tidak ada, pencarian otomatis naik ke base class berikutnya dalam rantai: CDocument.",
        highlightFile: "MyView.cpp",
        highlightLines: [1, 2, 3],
        logLine: "CMyView: ID_FILE_SAVE tidak ditemukan di Message Map lokal. Routing ke CDocument.",
      },
      {
        node: "CMyDoc (CDocument)",
        title: "5. Ditemukan di CDocument!",
        narration:
          "CDocument memiliki ON_COMMAND(ID_FILE_SAVE, &CDocument::OnFileSave) bawaan dari base class CDocument sendiri (via rantai OnCmdMsg internal), yang akhirnya memanggil DoFileSave() -> OnSaveDocument() -> Serialize().",
        highlightFile: "MyDoc.cpp",
        highlightLines: [1, 2, 3, 4],
        logLine: "CMyDoc::OnFileSave() dieksekusi -> memanggil Serialize(CArchive&) untuk menulis data ke disk.",
      },
      {
        node: "Eksekusi Handler",
        title: "6. Handler Selesai Dieksekusi",
        narration:
          "Data berhasil ditulis ke file. Flag 'modified' dokumen direset ke FALSE lewat SetModifiedFlag(FALSE), dan judul title bar frame diperbarui untuk menghapus tanda asterisk perubahan.",
        highlightFile: "MyDoc.cpp",
        highlightLines: [5, 6],
        logLine: "SetModifiedFlag(FALSE) dipanggil. Dokumen kini dalam status tersimpan (clean).",
      },
    ],
    codeFiles: {
      "MainFrm.cpp": `BEGIN_MESSAGE_MAP(CMainFrame, CFrameWnd)
    // CMainFrame TIDAK memiliki handler ID_FILE_SAVE sendiri di sini.
    // Framework meneruskan dulu ke View aktif sebelum memproses di level Frame.
    ON_WM_CREATE()
END_MESSAGE_MAP()`,
      "MyView.cpp": `BEGIN_MESSAGE_MAP(CMyView, CView)
    // Tidak ada entry ON_COMMAND(ID_FILE_SAVE, ...) di sini,
    // sehingga pencarian otomatis naik ke CDocument.
    ON_WM_LBUTTONDOWN()
END_MESSAGE_MAP()`,
      "MyDoc.cpp": `BOOL CMyDoc::OnSaveDocument(LPCTSTR lpszPathName)
{
    CFile file(lpszPathName, CFile::modeCreate | CFile::modeWrite);
    CArchive ar(&file, CArchive::store);
    Serialize(ar);   // Memanggil operator<< untuk setiap data member
    ar.Close();
    SetModifiedFlag(FALSE); // Reset dirty flag setelah berhasil simpan
    return TRUE;
}`,
    },
  },
  {
    id: "scenario-wm-paint",
    label: "Window Message: WM_PAINT (Redraw Layar)",
    description:
      "Windows meminta jendela menggambar ulang dirinya (misal setelah jendela lain yang menutupinya dipindah). Ini adalah Window Message murni, BUKAN Command Message — tidak melalui Command Routing, langsung ditangani oleh jendela yang menerimanya.",
    steps: [
      {
        node: "Windows OS / Message Queue",
        title: "1. OS Mengirim WM_PAINT",
        narration:
          "Windows menandai area jendela 'invalid' (misal karena overlap) dan mengirim WM_PAINT langsung ke HWND dari CMyView — tidak ada proses routing bertingkat seperti Command Message.",
        highlightFile: null,
        highlightLines: [],
        logLine: "Window message WM_PAINT dikirim langsung ke HWND CMyView.",
      },
      {
        node: "CMyView (CView)",
        title: "2. Message Map Mencari ON_WM_PAINT",
        narration:
          "Karena ini Window Message (bukan Command), MFC langsung mencari entry ON_WM_PAINT() pada Message Map CMyView TANPA perlu naik ke CDocument atau CFrameWnd — window message selalu ditangani di jendela penerimanya sendiri.",
        highlightFile: "MyView.cpp",
        highlightLines: [1, 2],
        logLine: "CMyView::OnPaint() ditemukan langsung di Message Map lokal.",
      },
      {
        node: "Eksekusi OnPaint",
        title: "3. CPaintDC Dibuat & OnDraw Dipanggil",
        narration:
          "Implementasi default CView::OnPaint() membuat objek CPaintDC (otomatis BeginPaint/EndPaint), lalu secara internal memanggil OnPrepareDC() diikuti OnDraw(CDC*) milik view turunan Anda.",
        highlightFile: "MyView.cpp",
        highlightLines: [3, 4, 5],
        logLine: "CPaintDC dc(this) dibuat; OnDraw(&dc) dipanggil untuk merender ulang konten.",
      },
    ],
    codeFiles: {
      "MyView.cpp": `BEGIN_MESSAGE_MAP(CMyView, CView)
    ON_WM_PAINT()
END_MESSAGE_MAP()

void CMyView::OnPaint()
{
    CPaintDC dc(this); // Wajib pakai CPaintDC, bukan CClientDC, di dalam OnPaint
    OnPrepareDC(&dc);
    OnDraw(&dc);
}`,
    },
  },
  {
    id: "scenario-btn-hitung",
    label: "Control Notification: Tombol \"Hitung\" Diklik (BN_CLICKED)",
    description:
      "Simulasi dialog kalkulator sederhana: pengguna mengisi dua edit box lalu klik tombol Hitung. Memperlihatkan alur DDX/DDV UpdateData(TRUE) -> proses -> UpdateData(FALSE).",
    steps: [
      {
        node: "Windows OS / Message Queue",
        title: "1. OS Mengirim WM_COMMAND(BN_CLICKED)",
        narration:
          "Tombol child control mengirim notifikasi BN_CLICKED yang dibungkus sebagai WM_COMMAND ke parent dialog (bukan ke dirinya sendiri) — HIWORD(wParam) berisi kode notifikasi BN_CLICKED.",
        highlightFile: null,
        highlightLines: [],
        logLine: "WM_COMMAND(HIWORD=BN_CLICKED, LOWORD=IDC_BTN_HITUNG) dikirim ke parent dialog.",
      },
      {
        node: "CCalcDlg (CDialogEx)",
        title: "2. Message Map Dialog Menemukan Handler",
        narration:
          "ON_BN_CLICKED(IDC_BTN_HITUNG, &CCalcDlg::OnBnClickedBtnHitung) cocok persis dengan ID tombol, handler langsung dipanggil.",
        highlightFile: "CalcDlg.cpp",
        highlightLines: [1, 2],
        logLine: "CCalcDlg::OnBnClickedBtnHitung() dipanggil.",
      },
      {
        node: "UpdateData(TRUE)",
        title: "3. Tarik Data dari Kontrol ke Variabel",
        narration:
          "UpdateData(TRUE) memicu DDX_Text untuk m_dAngka1 dan m_dAngka2, menyalin teks dari edit box ke variabel double, sekaligus menjalankan validasi DDV jika ada.",
        highlightFile: "CalcDlg.cpp",
        highlightLines: [3],
        logLine: "UpdateData(TRUE): m_dAngka1 dan m_dAngka2 terisi dari edit box.",
      },
      {
        node: "Proses Logika",
        title: "4. Komputasi Hasil",
        narration: "Hasil penjumlahan dihitung dan disimpan ke variabel m_dHasil.",
        highlightFile: "CalcDlg.cpp",
        highlightLines: [4],
        logLine: "m_dHasil = m_dAngka1 + m_dAngka2 dieksekusi.",
      },
      {
        node: "UpdateData(FALSE)",
        title: "5. Dorong Hasil Kembali ke Tampilan",
        narration:
          "UpdateData(FALSE) membalik arah DDX: menyalin nilai m_dHasil KEMBALI ke edit box hasil agar pengguna melihat angka terbaru di layar.",
        highlightFile: "CalcDlg.cpp",
        highlightLines: [5],
        logLine: "UpdateData(FALSE): edit box hasil diperbarui menampilkan m_dHasil.",
      },
    ],
    codeFiles: {
      "CalcDlg.cpp": `BEGIN_MESSAGE_MAP(CCalcDlg, CDialogEx)
    ON_BN_CLICKED(IDC_BTN_HITUNG, &CCalcDlg::OnBnClickedBtnHitung)
END_MESSAGE_MAP()

void CCalcDlg::OnBnClickedBtnHitung()
{
    if (!UpdateData(TRUE)) return;      // 3. Tarik data dari UI
    m_dHasil = m_dAngka1 + m_dAngka2;   // 4. Proses logika
    UpdateData(FALSE);                  // 5. Dorong hasil ke UI
}`,
    },
  },
];

export default TRACER_SCENARIOS;
