// Kamus referensi cepat (Cheat Sheet) ala MSDN: makro MFC & tabel tipe data Win32/MFC.

export const CHEAT_SHEET_CATEGORIES = [
  "Semua",
  "Macro & RTTI",
  "Message Map Macros",
  "Data Types Win32/MFC",
  "DDX/DDV Functions",
  "GDI & Drawing Classes",
  "Debugging & Diagnostics",
];

export const CHEAT_SHEET_ENTRIES = [
  {
    name: "DECLARE_DYNAMIC(className)",
    category: "Macro & RTTI",
    syntax: "DECLARE_DYNAMIC(className)",
    header: "afx.h",
    description:
      "Ditempatkan di header kelas untuk mengaktifkan RTTI kustom MFC (IsKindOf, GetRuntimeClass) TANPA kemampuan membuat objek secara dinamis dan tanpa dukungan serialization.",
    snippet:
      "class CMyShape : public CObject {\n    DECLARE_DYNAMIC(CMyShape)\npublic:\n    CMyShape();\n};\n\n// Di file .cpp:\nIMPLEMENT_DYNAMIC(CMyShape, CObject)",
  },
  {
    name: "DECLARE_DYNCREATE(className)",
    category: "Macro & RTTI",
    syntax: "DECLARE_DYNCREATE(className)",
    header: "afx.h",
    description:
      "Superset dari DECLARE_DYNAMIC — menambahkan kemampuan membuat objek kelas secara dinamis saat runtime tanpa tahu tipe konkretnya di compile-time (dipakai CDocTemplate untuk membuat CDocument/CView baru).",
    snippet:
      "class CMyDoc : public CDocument {\n    DECLARE_DYNCREATE(CMyDoc)\nprotected:\n    CMyDoc();\n};\n\n// Di file .cpp:\nIMPLEMENT_DYNCREATE(CMyDoc, CDocument)",
  },
  {
    name: "DECLARE_SERIAL(className)",
    category: "Macro & RTTI",
    syntax: "DECLARE_SERIAL(className)",
    header: "afx.h",
    description:
      "Superset tertinggi — menambahkan dukungan Serialization biner lengkap via CArchive di atas kemampuan DECLARE_DYNCREATE. Wajib dipasangkan dengan IMPLEMENT_SERIAL di .cpp beserta nomor versi skema.",
    snippet:
      "class CContact : public CObject {\n    DECLARE_SERIAL(CContact)\npublic:\n    virtual void Serialize(CArchive& ar);\n};\n\n// Di file .cpp:\nIMPLEMENT_SERIAL(CContact, CObject, 1)",
  },
  {
    name: "IMPLEMENT_DYNCREATE",
    category: "Macro & RTTI",
    syntax: "IMPLEMENT_DYNCREATE(class_name, base_class_name)",
    header: "afx.h",
    description:
      "Pasangan implementasi .cpp dari DECLARE_DYNCREATE. Mendaftarkan CRuntimeClass lengkap dengan function pointer CreateObject sehingga framework bisa memanggil 'new class_name' tanpa mengetahui tipe konkretnya.",
    snippet: "IMPLEMENT_DYNCREATE(CMyView, CView)",
  },
  {
    name: "RUNTIME_CLASS(class_name)",
    category: "Macro & RTTI",
    syntax: "RUNTIME_CLASS(class_name)",
    header: "afx.h",
    description:
      "Mengembalikan pointer CRuntimeClass* statis milik sebuah kelas. Paling umum dipakai saat membuat CSingleDocTemplate/CMultiDocTemplate di InitInstance().",
    snippet:
      "AddDocTemplate(new CSingleDocTemplate(\n    IDR_MAINFRAME,\n    RUNTIME_CLASS(CMyDoc),\n    RUNTIME_CLASS(CMainFrame),\n    RUNTIME_CLASS(CMyView)));",
  },
  {
    name: "DECLARE_MESSAGE_MAP()",
    category: "Message Map Macros",
    syntax: "DECLARE_MESSAGE_MAP()",
    header: "afxwin.h",
    description:
      "Ditempatkan di akhir deklarasi kelas (section public/protected apapun, konvensinya public) untuk mendeklarasikan bahwa kelas memiliki tabel Message Map sendiri.",
    snippet:
      "class CMyDialog : public CDialogEx {\n    afx_msg void OnBnClickedOk();\n    DECLARE_MESSAGE_MAP()\n};",
  },
  {
    name: "BEGIN_MESSAGE_MAP / END_MESSAGE_MAP",
    category: "Message Map Macros",
    syntax: "BEGIN_MESSAGE_MAP(theClass, baseClass) ... END_MESSAGE_MAP()",
    header: "afxwin.h",
    description:
      "Ditempatkan di file .cpp, membungkus deretan macro ON_* yang memetakan ID pesan/perintah ke fungsi anggota. baseClass WAJIB cocok dengan kelas induk langsung agar rantai pencarian pesan ke atas berjalan benar.",
    snippet:
      "BEGIN_MESSAGE_MAP(CMainFrame, CFrameWnd)\n    ON_WM_CREATE()\n    ON_COMMAND(ID_FILE_SAVE, &CMainFrame::OnFileSave)\nEND_MESSAGE_MAP()",
  },
  {
    name: "ON_COMMAND",
    category: "Message Map Macros",
    syntax: "ON_COMMAND(id, memberFxn)",
    header: "afxmsg_.h",
    description:
      "Memetakan WM_COMMAND dari menu item/toolbar button/accelerator dengan ID tertentu ke sebuah fungsi anggota void Fxn().",
    snippet:
      "ON_COMMAND(ID_FILE_NEW, &CMainFrame::OnFileNew)",
  },
  {
    name: "ON_UPDATE_COMMAND_UI",
    category: "Message Map Macros",
    syntax: "ON_UPDATE_COMMAND_UI(id, memberFxn)",
    header: "afxmsg_.h",
    description:
      "Memetakan pesan UI-update (dikirim framework sesaat sebelum menu/toolbar ditampilkan) ke handler yang menerima CCmdUI* untuk mengatur Enable/SetCheck/SetText secara dinamis.",
    snippet:
      "ON_UPDATE_COMMAND_UI(ID_EDIT_PASTE, &CMyView::OnUpdateEditPaste)",
  },
  {
    name: "ON_BN_CLICKED",
    category: "Message Map Macros",
    syntax: "ON_BN_CLICKED(id, memberFxn)",
    header: "afxwin.h",
    description:
      "Memetakan notifikasi BN_CLICKED dari sebuah tombol/checkbox dengan Control ID tertentu ke fungsi handler anggota.",
    snippet: "ON_BN_CLICKED(IDC_BTN_HITUNG, &CMainDlg::OnBnClickedBtnHitung)",
  },
  {
    name: "LPCTSTR",
    category: "Data Types Win32/MFC",
    syntax: "typedef const TCHAR* LPCTSTR;",
    header: "winnt.h / tchar.h",
    description:
      "Long Pointer to Constant TCHAR String — tipe string read-only generik yang otomatis menjadi 'const char*' pada build MBCS atau 'const wchar_t*' pada build Unicode, tergantung pengaturan Project Properties.",
    snippet: "void Log(LPCTSTR pszMessage) {\n    TRACE(_T(\"Log: %s\\n\"), pszMessage);\n}",
  },
  {
    name: "LPTSTR",
    category: "Data Types Win32/MFC",
    syntax: "typedef TCHAR* LPTSTR;",
    header: "winnt.h / tchar.h",
    description:
      "Versi non-const (writable) dari LPCTSTR. Umum dipakai sebagai parameter output buffer, misalnya GetWindowText(LPTSTR, int).",
    snippet: "TCHAR szBuffer[256];\nGetWindowText(szBuffer, 256);",
  },
  {
    name: "LPCSTR",
    category: "Data Types Win32/MFC",
    syntax: "typedef const char* LPCSTR;",
    header: "winnt.h",
    description:
      "SELALU narrow (ANSI/MBCS) char*, TIDAK terpengaruh pengaturan Unicode proyek. Berbeda dengan LPCTSTR yang berubah bentuk mengikuti konfigurasi compiler.",
    snippet: "LPCSTR pszAnsi = \"Selalu ANSI, bukan Unicode\";",
  },
  {
    name: "CString",
    category: "Data Types Win32/MFC",
    syntax: "class CStringT<TCHAR, StrTraitMFC<TCHAR>>; typedef CStringT<TCHAR,...> CString;",
    header: "afxstr.h / cstringt.h",
    description:
      "Kelas string dinamis MFC/ATL yang mengelola alokasi buffer otomatis (copy-on-write), mendukung Format() ala printf, dan interoperable dengan LPCTSTR via operator konversi implisit.",
    snippet: "CString strMsg;\nstrMsg.Format(_T(\"ID=%d, Nama=%s\"), nID, pszNama);",
  },
  {
    name: "CStringA / CStringW",
    category: "Data Types Win32/MFC",
    syntax: "typedef CStringT<char,...> CStringA; typedef CStringT<wchar_t,...> CStringW;",
    header: "afxstr.h",
    description:
      "Varian CString yang FIX tipe karakternya, tidak mengikuti setting _UNICODE proyek — berguna ketika harus memaksa satu representasi karakter tertentu, misalnya saat interop dengan API eksternal.",
    snippet: "CStringA strAnsiOnly = \"Selalu narrow\";\nCStringW strWideOnly = L\"Selalu wide\";",
  },
  {
    name: "DWORD",
    category: "Data Types Win32/MFC",
    syntax: "typedef unsigned long DWORD;",
    header: "windef.h",
    description: "Double Word — integer 32-bit tanpa tanda (unsigned), satuan dasar banyak flag dan style bit Win32 (dwStyle, dwExStyle).",
    snippet: "DWORD dwStyle = WS_CHILD | WS_VISIBLE | WS_BORDER;",
  },
  {
    name: "HWND",
    category: "Data Types Win32/MFC",
    syntax: "typedef HANDLE HWND;",
    header: "windef.h",
    description: "Handle ke sebuah window Win32. CWnd::m_hWnd menyimpan HWND ini — CWnd pada dasarnya adalah pembungkus C++ di sekitar HWND.",
    snippet: "HWND hWnd = this->GetSafeHwnd();",
  },
  {
    name: "UINT",
    category: "Data Types Win32/MFC",
    syntax: "typedef unsigned int UINT;",
    header: "windef.h",
    description: "Unsigned integer, tipe umum untuk ID pesan Windows (message ID) dan Command ID pada Message Map.",
    snippet: "afx_msg void OnTimer(UINT_PTR nIDEvent);",
  },
  {
    name: "WPARAM",
    category: "Data Types Win32/MFC",
    syntax: "typedef UINT_PTR WPARAM;",
    header: "windef.h",
    description: "Word Parameter — salah satu dari dua parameter generik 'pembawa data' setiap pesan Windows (dulunya 16-bit WORD, kini integer selebar pointer).",
    snippet: "LRESULT CMyWnd::WindowProc(UINT msg, WPARAM wParam, LPARAM lParam)",
  },
  {
    name: "LPARAM",
    category: "Data Types Win32/MFC",
    syntax: "typedef LONG_PTR LPARAM;",
    header: "windef.h",
    description: "Long Parameter — parameter generik kedua pada setiap pesan Windows, sering dipakai membawa pointer atau koordinat terkemas (packed x/y).",
    snippet: "int x = LOWORD(lParam);\nint y = HIWORD(lParam);",
  },
  {
    name: "ASSERT(expr)",
    category: "Debugging & Diagnostics",
    syntax: "ASSERT(booleanExpression)",
    header: "afx.h",
    description:
      "Memeriksa kondisi hanya pada build _DEBUG. Jika ekspresi bernilai FALSE, menampilkan dialog Assertion Failed berisi nama file & nomor baris. Pada build Release, ASSERT dibuang total — jangan taruh kode dengan efek samping di dalamnya.",
    snippet: "ASSERT(pDoc != NULL);\nASSERT_VALID(pDoc);",
  },
  {
    name: "VERIFY(expr)",
    category: "Debugging & Diagnostics",
    syntax: "VERIFY(booleanExpression)",
    header: "afx.h",
    description:
      "Seperti ASSERT, tetapi ekspresi TETAP dieksekusi pada build Release (hanya pengecekan hasilnya yang hilang). Gunakan untuk pemanggilan fungsi yang punya efek samping penting dan perlu diverifikasi hasilnya hanya saat debug.",
    snippet: "VERIFY(m_wndToolBar.Create(this));",
  },
  {
    name: "TRACE(...)",
    category: "Debugging & Diagnostics",
    syntax: "TRACE(LPCTSTR lpszFormat, ...)",
    header: "afx.h",
    description:
      "Mengirim string berformat (mirip printf) ke jendela Output debugger. Hanya aktif pada build _DEBUG, dikompilasi menjadi no-op pada Release.",
    snippet: "TRACE(_T(\"OnDraw dipanggil, rect=(%d,%d)\\n\"), rc.left, rc.top);",
  },
  {
    name: "DEBUG_NEW",
    category: "Debugging & Diagnostics",
    syntax: "#define new DEBUG_NEW",
    header: "afx.h",
    description:
      "Menimpa ulang operator new (hanya di file .cpp, setelah #ifdef _DEBUG) agar MFC merekam nama file & baris setiap alokasi, memudahkan pelacakan memory leak lewat laporan di jendela Output saat aplikasi exit.",
    snippet: "#ifdef _DEBUG\n#define new DEBUG_NEW\n#endif",
  },
  {
    name: "_T(\"string\")",
    category: "Debugging & Diagnostics",
    syntax: "_T(stringLiteral)",
    header: "tchar.h",
    description:
      "Makro yang mengubah literal string biasa menjadi literal lebar (L\"...\") jika proyek dikompilasi dengan _UNICODE, atau membiarkannya ANSI jika tidak. WAJIB membungkus semua literal string yang berinteraksi dengan API MFC/Win32 ber-TCHAR.",
    snippet: "CString strTitle = _T(\"Aplikasi MFC Saya\");",
  },
  {
    name: "AfxMessageBox",
    category: "Debugging & Diagnostics",
    syntax: "int AfxMessageBox(LPCTSTR lpszText, UINT nType = MB_OK, UINT nIDHelp = 0);",
    header: "afxwin.h",
    description:
      "Fungsi global pengganti ::MessageBox() Win32 — tidak perlu HWND parent eksplisit (otomatis memakai AfxGetMainWnd()) dan terintegrasi dengan sistem help MFC.",
    snippet: "if (AfxMessageBox(_T(\"Simpan perubahan?\"), MB_YESNO) == IDYES) {\n    OnFileSave();\n}",
  },
  {
    name: "AfxGetMainWnd",
    category: "Debugging & Diagnostics",
    syntax: "CWnd* AfxGetMainWnd();",
    header: "afxwin.h",
    description:
      "Fungsi global untuk mengakses window utama aplikasi (m_pMainWnd milik CWinApp) dari mana saja tanpa perlu meneruskan pointer secara manual lewat banyak lapisan fungsi.",
    snippet: "AfxGetMainWnd()->SetWindowText(_T(\"Judul Baru\"));",
  },
  {
    name: "DDX_Text",
    category: "DDX/DDV Functions",
    syntax: "void DDX_Text(CDataExchange* pDX, int nIDC, CString& value);",
    header: "afxdlgs.h",
    description:
      "Dialog Data Exchange untuk kontrol edit box bertipe teks: menyalin isi kontrol ke variabel (saat UpdateData(TRUE)) atau sebaliknya (saat UpdateData(FALSE)).",
    snippet: "void CMyDlg::DoDataExchange(CDataExchange* pDX) {\n    DDX_Text(pDX, IDC_EDIT_NAMA, m_strNama);\n}",
  },
  {
    name: "DDX_Control",
    category: "DDX/DDV Functions",
    syntax: "void DDX_Control(CDataExchange* pDX, int nIDC, CWnd& rControl);",
    header: "afxdlgs.h",
    description:
      "Mengikat (subclass) sebuah control ID dengan objek C++ CWnd-turunan (mis. CListCtrl m_list) sehingga Anda bisa memanggil method-nya langsung, bukan sekadar menyalin nilai.",
    snippet: "DDX_Control(pDX, IDC_LIST_DATA, m_listCtrl);",
  },
  {
    name: "DDV_MinMaxInt",
    category: "DDX/DDV Functions",
    syntax: "void DDV_MinMaxInt(CDataExchange* pDX, int value, int minVal, int maxVal);",
    header: "afxdlgs.h",
    description:
      "Dialog Data Validation — menampilkan pesan error otomatis dan mengembalikan fokus ke kontrol jika nilai integer berada di luar rentang [minVal, maxVal].",
    snippet: "DDX_Text(pDX, IDC_EDIT_UMUR, m_nUmur);\nDDV_MinMaxInt(pDX, m_nUmur, 0, 150);",
  },
  {
    name: "UpdateData",
    category: "DDX/DDV Functions",
    syntax: "BOOL UpdateData(BOOL bSaveAndValidate = TRUE);",
    header: "afxwin.h",
    description:
      "Memicu seluruh rangkaian panggilan DDX/DDV. bSaveAndValidate=TRUE menarik data DARI kontrol KE variabel (dengan validasi); FALSE mendorong data DARI variabel KE kontrol (inisialisasi tampilan).",
    snippet: "if (!UpdateData(TRUE)) return; // validasi gagal, batalkan",
  },
  {
    name: "CDC",
    category: "GDI & Drawing Classes",
    syntax: "class CDC : public CObject",
    header: "afxwin.h",
    description:
      "Wrapper Device Context Win32 (HDC) — gerbang untuk seluruh operasi menggambar: garis, teks, bitmap, dan pemilihan GDI object (pen/brush/font) lewat SelectObject().",
    snippet: "void CMyView::OnDraw(CDC* pDC) {\n    pDC->TextOut(10, 10, _T(\"Halo MFC\"));\n}",
  },
  {
    name: "CPaintDC",
    category: "GDI & Drawing Classes",
    syntax: "class CPaintDC : public CDC",
    header: "afxwin.h",
    description:
      "Varian CDC yang otomatis memanggil BeginPaint()/EndPaint() lewat constructor/destructor-nya — SATU-SATUNYA DC yang boleh dipakai di dalam handler OnPaint().",
    snippet: "void CMyWnd::OnPaint() {\n    CPaintDC dc(this); // constructor panggil BeginPaint()\n    // destructor otomatis panggil EndPaint()\n}",
  },
];

export function filterCheatSheet(category, keyword) {
  return CHEAT_SHEET_ENTRIES.filter((entry) => {
    const matchCategory = category === "Semua" || entry.category === category;
    const matchKeyword =
      !keyword ||
      entry.name.toLowerCase().includes(keyword.toLowerCase()) ||
      entry.description.toLowerCase().includes(keyword.toLowerCase());
    return matchCategory && matchKeyword;
  });
}

export default CHEAT_SHEET_ENTRIES;
