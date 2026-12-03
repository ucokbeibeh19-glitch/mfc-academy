// Kamus referensi cepat (Cheat Sheet) ala MSDN: makro MFC & tabel tipe data Win32/MFC.

export const CHEAT_SHEET_CATEGORIES = [
  "Semua",
  "Macro & RTTI",
  "Message Map Macros",
  "Data Types Win32/MFC",
  "DDX/DDV Functions",
  "Common Controls & Notifications",
  "MFC Feature Pack & Docking",
  "GDI & Drawing Classes",
  "GDI Constants & Mapping",
  "Printing & Scrolling",
  "System & File I/O",
  "Multithreading & Synchronization",
  "Windows Sockets",
  "Database & ODBC",
  "DLL, COM & ActiveX",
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
      "Superset dari DECLARE_DYNAMIC: menambahkan kemampuan membuat objek kelas secara dinamis saat runtime tanpa tahu tipe konkretnya di compile-time (dipakai CDocTemplate untuk membuat CDocument/CView baru).",
    snippet:
      "class CMyDoc : public CDocument {\n    DECLARE_DYNCREATE(CMyDoc)\nprotected:\n    CMyDoc();\n};\n\n// Di file .cpp:\nIMPLEMENT_DYNCREATE(CMyDoc, CDocument)",
  },
  {
    name: "DECLARE_SERIAL(className)",
    category: "Macro & RTTI",
    syntax: "DECLARE_SERIAL(className)",
    header: "afx.h",
    description:
      "Superset tertinggi: menambahkan dukungan Serialization biner lengkap via CArchive di atas kemampuan DECLARE_DYNCREATE. Wajib dipasangkan dengan IMPLEMENT_SERIAL di .cpp beserta nomor versi skema.",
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
      "Long Pointer to Constant TCHAR String: tipe string read-only generik yang otomatis menjadi 'const char*' pada build MBCS atau 'const wchar_t*' pada build Unicode, tergantung pengaturan Project Properties.",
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
      "Varian CString yang FIX tipe karakternya, tidak mengikuti setting _UNICODE proyek: berguna ketika harus memaksa satu representasi karakter tertentu, misalnya saat interop dengan API eksternal.",
    snippet: "CStringA strAnsiOnly = \"Selalu narrow\";\nCStringW strWideOnly = L\"Selalu wide\";",
  },
  {
    name: "DWORD",
    category: "Data Types Win32/MFC",
    syntax: "typedef unsigned long DWORD;",
    header: "windef.h",
    description: "Double Word integer 32-bit tanpa tanda (unsigned), satuan dasar banyak flag dan style bit Win32 (dwStyle, dwExStyle).",
    snippet: "DWORD dwStyle = WS_CHILD | WS_VISIBLE | WS_BORDER;",
  },
  {
    name: "HWND",
    category: "Data Types Win32/MFC",
    syntax: "typedef HANDLE HWND;",
    header: "windef.h",
    description: "Handle ke sebuah window Win32. CWnd::m_hWnd menyimpan HWND ini: CWnd pada dasarnya adalah pembungkus C++ di sekitar HWND.",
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
    description: "Word Parameter: salah satu dari dua parameter generik 'pembawa data' setiap pesan Windows (dulunya 16-bit WORD, kini integer selebar pointer).",
    snippet: "LRESULT CMyWnd::WindowProc(UINT msg, WPARAM wParam, LPARAM lParam)",
  },
  {
    name: "LPARAM",
    category: "Data Types Win32/MFC",
    syntax: "typedef LONG_PTR LPARAM;",
    header: "windef.h",
    description: "Long Parameter: parameter generik kedua pada setiap pesan Windows, sering dipakai membawa pointer atau koordinat terkemas (packed x/y).",
    snippet: "int x = LOWORD(lParam);\nint y = HIWORD(lParam);",
  },
  {
    name: "ASSERT(expr)",
    category: "Debugging & Diagnostics",
    syntax: "ASSERT(booleanExpression)",
    header: "afx.h",
    description:
      "Memeriksa kondisi hanya pada build _DEBUG. Jika ekspresi bernilai FALSE, menampilkan dialog Assertion Failed berisi nama file & nomor baris. Pada build Release, ASSERT dibuang total: jangan taruh kode dengan efek samping di dalamnya.",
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
      "Fungsi global pengganti ::MessageBox() Win32: tidak perlu HWND parent eksplisit (otomatis memakai AfxGetMainWnd()) dan terintegrasi dengan sistem help MFC.",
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
      "Dialog Data Validation: menampilkan pesan error otomatis dan mengembalikan fokus ke kontrol jika nilai integer berada di luar rentang [minVal, maxVal].",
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
    name: "ON_NOTIFY",
    category: "Common Controls & Notifications",
    syntax: "ON_NOTIFY(notificationCode, controlID, memberFxn)",
    header: "afxmsg_.h",
    description:
      "Memetakan notifikasi WM_NOTIFY dari common control ke handler parent. Handler umumnya menerima NMHDR* dan LRESULT*; cast NMHDR ke struktur notification yang sesuai setelah memeriksa kode dan ID.",
    snippet:
      "ON_NOTIFY(LVN_ITEMCHANGED, IDC_LIST, &CMyDlg::OnItemChanged)\n\nvoid CMyDlg::OnItemChanged(NMHDR* pNMHDR, LRESULT* pResult) {\n    *pResult = 0;\n}",
  },
  {
    name: "LVN_ITEMCHANGED",
    category: "Common Controls & Notifications",
    syntax: "LVN_ITEMCHANGED",
    header: "commctrl.h / afxcmn.h",
    description:
      "Notification list-view saat state atau atribut item berubah. Periksa uOldState dan uNewState pada NMLISTVIEW/NM_LISTVIEW untuk memastikan perubahan yang relevan, misalnya transisi selection.",
    snippet:
      "if ((pInfo->uNewState & LVIS_SELECTED) && !(pInfo->uOldState & LVIS_SELECTED)) {\n    // Item baru saja dipilih.\n}",
  },
  {
    name: "TVN_SELCHANGED",
    category: "Common Controls & Notifications",
    syntax: "TVN_SELCHANGED",
    header: "commctrl.h / afxcmn.h",
    description:
      "Notification CTreeCtrl setelah selection berubah. Struktur NMTREEVIEW/NM_TREEVIEW menyediakan itemNew dan itemOld untuk membaca HTREEITEM terkait.",
    snippet:
      "ON_NOTIFY(TVN_SELCHANGED, IDC_TREE, &CMyDlg::OnTreeSelectionChanged)",
  },
  {
    name: "CBN_SELCHANGE / ON_CBN_SELCHANGE",
    category: "Common Controls & Notifications",
    syntax: "ON_CBN_SELCHANGE(controlID, memberFxn)",
    header: "afxwin.h",
    description:
      "CBN_SELCHANGE adalah notification code ComboBox ketika pilihan berubah; ON_CBN_SELCHANGE menghubungkannya ke handler message map.",
    snippet: "ON_CBN_SELCHANGE(IDC_COMBO_CITY, &CMyDlg::OnCbnSelchangeCity)",
  },
  {
    name: "AFX_IDW_PANE_FIRST",
    category: "MFC Feature Pack & Docking",
    syntax: "AFX_IDW_PANE_FIRST + offset",
    header: "afxres.h / afxwin.h",
    description:
      "Awal rentang ID window yang disediakan MFC untuk pane/control bar. Gunakan ID turunan yang stabil dan tidak bentrok saat membuat CDockablePane; ini bukan HWND maupun command ID menu.",
    snippet: "m_outputPane.Create(_T(\"Output\"), this, rect, TRUE,\n    AFX_IDW_PANE_FIRST + 10, style);",
  },
  {
    name: "CDockablePane",
    category: "MFC Feature Pack & Docking",
    syntax: "class CDockablePane : public CPane",
    header: "afxdockablepane.h",
    description:
      "Base class Feature Pack untuk pane yang dapat dock, float, dan auto-hide di dalam frame MFC Ex. Berikan control ID stabil dan kelola layout child control pada perubahan ukuran.",
    snippet:
      "class COutputPane : public CDockablePane {\n    // Create, layout child controls, dan map pesan ukuran.\n};",
  },
  {
    name: "ON_WM_PAINT()",
    category: "Message Map Macros",
    syntax: "ON_WM_PAINT()",
    header: "afxmsg_.h",
    description:
      "Menghubungkan WM_PAINT ke handler OnPaint. Gunakan CPaintDC di handler window ini agar BeginPaint/EndPaint menutup update region dengan benar.",
    snippet: "BEGIN_MESSAGE_MAP(CMyWnd, CWnd)\n    ON_WM_PAINT()\nEND_MESSAGE_MAP()",
  },
  {
    name: "ON_WM_ERASEBKGND()",
    category: "Message Map Macros",
    syntax: "ON_WM_ERASEBKGND()",
    header: "afxmsg_.h",
    description:
      "Memetakan WM_ERASEBKGND ke BOOL OnEraseBkgnd(CDC*). Return TRUE bila aplikasi telah menangani erase, misalnya dengan menggambar background penuh di double buffer.",
    snippet: "BOOL CMyWnd::OnEraseBkgnd(CDC*) {\n    return TRUE; // Hanya jika OnPaint mengisi seluruh area.\n}",
  },
  {
    name: "RGB",
    category: "GDI Constants & Mapping",
    syntax: "COLORREF RGB(BYTE red, BYTE green, BYTE blue)",
    header: "wingdi.h",
    description:
      "Macro pembentuk COLORREF dari kanal merah, hijau, dan biru 0–255. Nilai ini dipakai oleh pen, brush, teks, dan operasi GDI lain.",
    snippet: "CPen pen(PS_SOLID, 1, RGB(30, 120, 200));",
  },
  {
    name: "GetRValue / GetGValue / GetBValue",
    category: "GDI Constants & Mapping",
    syntax: "BYTE GetRValue(COLORREF color)",
    header: "wingdi.h",
    description:
      "Macro untuk membaca kanal warna individual dari COLORREF, misalnya saat mengurai warna hasil GetPixel atau nilai model.",
    snippet: "COLORREF color = RGB(12, 80, 190);\nBYTE red = GetRValue(color);",
  },
  {
    name: "PS_SOLID / PS_DASH",
    category: "GDI Constants & Mapping",
    syntax: "PS_SOLID; PS_DASH",
    header: "wingdi.h",
    description:
      "Gaya garis untuk CreatePen/CPen::CreatePen. PS_DASH adalah pola garis putus-putus yang didukung sesuai batasan width/device.",
    snippet: "pen.CreatePen(PS_SOLID, 2, RGB(0, 80, 160));",
  },
  {
    name: "MM_TEXT",
    category: "GDI Constants & Mapping",
    syntax: "MM_TEXT",
    header: "wingdi.h",
    description:
      "Mapping mode dengan satuan logical sama seperti device pixel dan sumbu Y positif ke bawah. Default umum untuk window DC.",
    snippet: "int oldMode = pDC->SetMapMode(MM_TEXT);",
  },
  {
    name: "MM_LOENGLISH",
    category: "GDI Constants & Mapping",
    syntax: "MM_LOENGLISH",
    header: "wingdi.h",
    description:
      "Mapping mode dengan logical unit 0.01 inci, X positif ke kanan dan Y positif ke atas. Cocok untuk model berbasis ukuran fisik tanpa mengikat data ke pixel.",
    snippet: "pDC->SetMapMode(MM_LOENGLISH);",
  },
  {
    name: "MM_LOMETRIC / MM_HIMETRIC / MM_TWIPS",
    category: "GDI Constants & Mapping",
    syntax: "MM_LOMETRIC | MM_HIMETRIC | MM_TWIPS",
    header: "wingdi.h",
    description:
      "Mapping modes berbasis ukuran fisik: 0.1 mm, 0.01 mm, dan 1/1440 inci. Mode metrik/inci tetap membalik sumbu Y dibanding MM_TEXT.",
    snippet: "pDC->SetMapMode(MM_HIMETRIC);",
  },
  {
    name: "LPtoDP / DPtoLP",
    category: "GDI Constants & Mapping",
    syntax: "BOOL LPtoDP(LPPOINT points, int count = 1); BOOL DPtoLP(LPPOINT points, int count = 1);",
    header: "afxwin.h",
    description:
      "Mengubah logical coordinates ke device coordinates atau sebaliknya menggunakan mapping mode, window/viewport extent, dan origin DC yang sedang aktif.",
    snippet: "CPoint point = clientPoint;\nOnPrepareDC(&dc);\ndc.DPtoLP(&point);",
  },
  {
    name: "SRCCOPY",
    category: "GDI Constants & Mapping",
    syntax: "SRCCOPY",
    header: "wingdi.h",
    description:
      "Raster operation BitBlt yang menyalin pixel source DC secara langsung ke destination DC; operasi standar untuk presentasi back buffer.",
    snippet: "screenDC.BitBlt(0, 0, width, height, &memDC, 0, 0, SRCCOPY);",
  },
  {
    name: "LOGPIXELSX / LOGPIXELSY",
    category: "Printing & Scrolling",
    syntax: "GetDeviceCaps(LOGPIXELSX); GetDeviceCaps(LOGPIXELSY);",
    header: "wingdi.h",
    description:
      "Index GetDeviceCaps untuk resolusi horizontal dan vertikal perangkat dalam dots per inch. Gunakan pada printer DC aktif ketika menskalakan logical unit ke output fisik.",
    snippet: "int dpiX = pDC->GetDeviceCaps(LOGPIXELSX);\nint dpiY = pDC->GetDeviceCaps(LOGPIXELSY);",
  },
  {
    name: "CPrintInfo",
    category: "Printing & Scrolling",
    syntax: "class CPrintInfo",
    header: "afxext.h",
    description:
      "Membawa state job printing/preview seperti halaman aktif, rentang halaman, rectangle gambar, dan status kelanjutan; diteruskan ke hook printing CView.",
    snippet: "BOOL CMyView::OnPreparePrinting(CPrintInfo* pInfo) {\n    pInfo->SetMaxPage(2);\n    return DoPreparePrinting(pInfo);\n}",
  },
  {
    name: "SetScrollSizes",
    category: "Printing & Scrolling",
    syntax: "void SetScrollSizes(int mapMode, SIZE totalSize, SIZE pageSize = sizeDefault, SIZE lineSize = sizeDefault)",
    header: "afxext.h",
    description:
      "Menetapkan mapping mode dan ukuran logical total pada CScrollView sehingga framework menghitung range scroll bar dan menyiapkan viewport transform.",
    snippet: "SetScrollSizes(MM_TEXT, CSize(2400, 1600));",
  },
  {
    name: "CSplitterWnd::CreateStatic",
    category: "Printing & Scrolling",
    syntax: "BOOL CreateStatic(CWnd* parent, int rows, int columns, DWORD style, UINT id)",
    header: "afxext.h",
    description:
      "Membuat grid pane berukuran tetap; panggil CreateView untuk setiap cell yang akan menampung view.",
    snippet: "m_splitter.CreateStatic(this, 1, 2);\nm_splitter.CreateView(0, 0, RUNTIME_CLASS(CTreeView), size, context);",
  },
  {
    name: "BitBlt",
    category: "GDI & Drawing Classes",
    syntax: "BOOL BitBlt(int x, int y, int width, int height, CDC* source, int srcX, int srcY, DWORD rasterOp)",
    header: "afxwin.h",
    description:
      "Menyalin blok pixel dari source CDC ke destination CDC menggunakan raster operation; double buffering lazim memakai SRCCOPY.",
    snippet: "pScreenDC->BitBlt(0, 0, cx, cy, &memDC, 0, 0, SRCCOPY);",
  },
  {
    name: "CDC",
    category: "GDI & Drawing Classes",
    syntax: "class CDC : public CObject",
    header: "afxwin.h",
    description:
      "Wrapper Device Context Win32 (HDC): gerbang untuk seluruh operasi menggambar: garis, teks, bitmap, dan pemilihan GDI object (pen/brush/font) lewat SelectObject().",
    snippet: "void CMyView::OnDraw(CDC* pDC) {\n    pDC->TextOut(10, 10, _T(\"Halo MFC\"));\n}",
  },
  {
    name: "CPaintDC",
    category: "GDI & Drawing Classes",
    syntax: "class CPaintDC : public CDC",
    header: "afxwin.h",
    description:
      "Varian CDC yang otomatis memanggil BeginPaint()/EndPaint() lewat constructor/destructor-nya: SATU-SATUNYA DC yang boleh dipakai di dalam handler OnPaint().",
    snippet: "void CMyWnd::OnPaint() {\n    CPaintDC dc(this); // constructor panggil BeginPaint()\n    // destructor otomatis panggil EndPaint()\n}",
  },
  {
    name: "CFile::Open / Read / Write",
    category: "System & File I/O",
    syntax: "BOOL Open(LPCTSTR path, UINT flags); UINT Read(void* buffer, UINT count); void Write(const void* buffer, UINT count);",
    header: "afx.h",
    description:
      "API file berbasis byte. Gabungkan modeCreate/modeRead/modeWrite dengan sharing dan type flags yang sesuai; periksa jumlah byte hasil Read dan definisikan schema file yang stabil.",
    snippet: "CFile file(path, CFile::modeRead | CFile::shareDenyWrite | CFile::typeBinary);\nUINT bytesRead = file.Read(buffer, capacity);",
  },
  {
    name: "CStdioFile::ReadString / WriteString",
    category: "System & File I/O",
    syntax: "BOOL ReadString(CString& line); void WriteString(LPCTSTR text);",
    header: "afx.h",
    description:
      "Helper berorientasi baris teks untuk file; WriteString tidak otomatis menambahkan newline.",
    snippet: "file.WriteString(line);\nfile.WriteString(_T(\"\\r\\n\"));",
  },
  {
    name: "CFileDialog::GetPathName",
    category: "System & File I/O",
    syntax: "CString GetPathName() const; CString GetFileName() const;",
    header: "afxdlgs.h",
    description:
      "Mengambil path atau nama file yang dipilih setelah DoModal mengembalikan IDOK.",
    snippet: "if (dialog.DoModal() == IDOK)\n    path = dialog.GetPathName();",
  },
  {
    name: "CFileFind::FindFile / FindNextFile",
    category: "System & File I/O",
    syntax: "BOOL FindFile(LPCTSTR mask); BOOL FindNextFile();",
    header: "afx.h",
    description:
      "Memulai dan melanjutkan enumerasi wildcard filesystem. Lewati IsDots(), periksa IsDirectory(), dan tutup finder.",
    snippet: "BOOL more = finder.FindFile(_T(\"C:\\\\data\\\\*.*\"));\nwhile (more) {\n    more = finder.FindNextFile();\n    if (more && !finder.IsDots()) Use(finder.GetFilePath());\n}",
  },
  {
    name: "CWinApp::SetRegistryKey",
    category: "System & File I/O",
    syntax: "void SetRegistryKey(LPCTSTR companyName);",
    header: "afxwin.h",
    description:
      "Menetapkan root vendor untuk profile setting CWinApp; panggil sebelum WriteProfile*/GetProfile*.",
    snippet: "BOOL CMyApp::InitInstance() {\n    SetRegistryKey(_T(\"MfcAcademy\"));\n    return CWinApp::InitInstance();\n}",
  },
  {
    name: "WriteProfileInt / GetProfileInt",
    category: "System & File I/O",
    syntax: "BOOL WriteProfileInt(LPCTSTR section, LPCTSTR key, int value); UINT GetProfileInt(LPCTSTR section, LPCTSTR key, int defaultValue);",
    header: "afxwin.h",
    description:
      "Menyimpan dan membaca preferensi integer melalui profile API aplikasi; gunakan default untuk instalasi baru.",
    snippet: "WriteProfileInt(_T(\"Editor\"), _T(\"ShowGrid\"), 1);\nint showGrid = GetProfileInt(_T(\"Editor\"), _T(\"ShowGrid\"), 1);",
  },
  {
    name: "CF_UNICODETEXT",
    category: "System & File I/O",
    syntax: "SetClipboardData(CF_UNICODETEXT, hGlobal);",
    header: "winuser.h",
    description:
      "Format teks Unicode pada Windows Clipboard. Data harus UTF-16 dan null-terminated; ownership HGLOBAL pindah jika SetClipboardData sukses.",
    snippet: "if (SetClipboardData(CF_UNICODETEXT, memory) != NULL)\n    memory = NULL; // clipboard owns it",
  },
  {
    name: "ON_WM_DROPFILES() / DragFinish",
    category: "System & File I/O",
    syntax: "ON_WM_DROPFILES(); DragFinish(HDROP drop);",
    header: "afxwin.h / shellapi.h",
    description:
      "Memetakan WM_DROPFILES ke handler CWnd. Ambil path dengan DragQueryFile lalu panggil DragFinish tepat sekali.",
    snippet: "BEGIN_MESSAGE_MAP(CDropWnd, CWnd)\n    ON_WM_DROPFILES()\nEND_MESSAGE_MAP()",
  },
  {
    name: "AfxBeginThread",
    category: "Multithreading & Synchronization",
    syntax: "CWinThread* AfxBeginThread(AFX_THREADPROC proc, LPVOID param, int priority = THREAD_PRIORITY_NORMAL, UINT stack = 0, DWORD flags = 0, LPSECURITY_ATTRIBUTES security = NULL);",
    header: "afxwin.h",
    description:
      "Memulai worker thread dari fungsi UINT(LPVOID); overload runtime-class membuat CWinThread turunan untuk UI thread yang memiliki message pump.",
    snippet: "CWinThread* thread = AfxBeginThread(MyThreadProc, context,\n    THREAD_PRIORITY_NORMAL, 0, CREATE_SUSPENDED);\nthread->ResumeThread();",
  },
  {
    name: "WM_USER",
    category: "Multithreading & Synchronization",
    syntax: "WM_USER + offset",
    header: "winuser.h",
    description:
      "Rentang pesan privat yang sering dipakai kelas window/control untuk pesan kustom; periksa konflik kelas sebelum menetapkan offset.",
    snippet: "#define WM_USER_REFRESH (WM_USER + 1)",
  },
  {
    name: "WM_APP",
    category: "Multithreading & Synchronization",
    syntax: "WM_APP + offset",
    header: "winuser.h",
    description:
      "Rentang pesan privat aplikasi. Umumnya lebih sesuai daripada WM_USER untuk komunikasi internal aplikasi dan notifikasi worker ke HWND UI.",
    snippet: "#define WM_APP_PROGRESS (WM_APP + 20)\n::PostMessage(hWnd, WM_APP_PROGRESS, value, 0);",
  },
  {
    name: "ON_MESSAGE",
    category: "Multithreading & Synchronization",
    syntax: "ON_MESSAGE(messageId, memberFxn)",
    header: "afxwin.h",
    description:
      "Memetakan pesan kustom ke handler LRESULT(WPARAM, LPARAM); handler berjalan pada thread yang memiliki window.",
    snippet: "BEGIN_MESSAGE_MAP(CMainDlg, CDialog)\n    ON_MESSAGE(WM_APP_PROGRESS, &CMainDlg::OnProgress)\nEND_MESSAGE_MAP()",
  },
  {
    name: "CSingleLock",
    category: "Multithreading & Synchronization",
    syntax: "CSingleLock(CSyncObject* object, BOOL initialLock = FALSE); BOOL Lock(DWORD timeout = INFINITE); BOOL Unlock();",
    header: "afxmt.h",
    description:
      "RAII wrapper untuk mengambil/melepas CSyncObject seperti CCriticalSection, CMutex, CSemaphore, atau CEvent.",
    snippet: "CSingleLock lock(&m_criticalSection, TRUE);\nUpdateSharedState(); // destructor melepas lock",
  },
  {
    name: "CEvent::SetEvent / ResetEvent",
    category: "Multithreading & Synchronization",
    syntax: "BOOL SetEvent(); BOOL ResetEvent();",
    header: "afxmt.h",
    description:
      "Mengubah sinyal event untuk membangunkan waiter atau memberi worker sinyal pembatalan.",
    snippet: "m_stopEvent.SetEvent();\nWaitForSingleObject(m_thread->m_hThread, INFINITE);",
  },
  {
    name: "AfxSocketInit",
    category: "Windows Sockets",
    syntax: "BOOL AfxSocketInit(WSADATA* data = NULL);",
    header: "afxsock.h",
    description:
      "Menginisialisasi WinSock yang dipakai MFC; panggil dan periksa hasilnya di InitInstance sebelum Create/Connect.",
    snippet: "BOOL CMyApp::InitInstance() {\n    if (!AfxSocketInit()) return FALSE;\n    return CWinApp::InitInstance();\n}",
  },
  {
    name: "FD_READ / FD_ACCEPT",
    category: "Windows Sockets",
    syntax: "FD_READ | FD_ACCEPT",
    header: "afxsock.h",
    description:
      "Mask event CAsyncSocket untuk notifikasi data siap dibaca atau koneksi client menunggu di listener.",
    snippet: "socket.Create(port, SOCK_STREAM, FD_ACCEPT | FD_CLOSE);",
  },
  {
    name: "CAsyncSocket::OnReceive / OnAccept",
    category: "Windows Sockets",
    syntax: "virtual void OnReceive(int errorCode); virtual void OnAccept(int errorCode);",
    header: "afxsock.h",
    description:
      "Callback asynchronous dari message pump. OnReceive menandakan byte tersedia, bukan batas pesan TCP.",
    snippet: "void CPeer::OnReceive(int errorCode) {\n    if (errorCode == 0) Receive(buffer, sizeof(buffer));\n}",
  },
  {
    name: "CSocketFile / CArchive",
    category: "Windows Sockets",
    syntax: "CSocketFile(CSocket* socket, BOOL archiveCompatible = TRUE); CArchive(CFile* file, UINT mode);",
    header: "afxsock.h / afx.h",
    description:
      "Adapter socket ke CFile agar CArchive dapat menserialisasi data MFC pada koneksi TCP.",
    snippet: "CSocketFile file(&socket);\nCArchive output(&file, CArchive::store);\noutput << message;\noutput.Flush();",
  },
  {
    name: "CAsyncSocket::SendTo / ReceiveFrom",
    category: "Windows Sockets",
    syntax: "int SendTo(const void* data, int length, UINT port, LPCTSTR address); int ReceiveFrom(void* buffer, int length, CString& address, UINT& port);",
    header: "afxsock.h",
    description:
      "Mengirim/menerima satu datagram UDP beserta alamat peer. UDP tidak menjamin delivery maupun urutan.",
    snippet: "socket.SendTo(bytes, length, port, host);\nint n = socket.ReceiveFrom(buffer, sizeof(buffer), address, port);",
  },
  {
    name: "CDatabase::OpenEx",
    category: "Database & ODBC",
    syntax: "BOOL OpenEx(LPCTSTR connectString, DWORD options = 0, BOOL readOnly = FALSE);",
    header: "afxdb.h",
    description:
      "Membuka koneksi ODBC dari DSN atau connection string DSN-less; noOdbcDialog mencegah dialog interaktif.",
    snippet: "database.OpenEx(_T(\"DSN=MfcAcademy;Trusted_Connection=Yes;\"),\n    CDatabase::noOdbcDialog);",
  },
  {
    name: "RFX_Text / RFX_Long / RFX_Date",
    category: "Database & ODBC",
    syntax: "RFX_Text(CFieldExchange*, LPCTSTR name, CString& value);",
    header: "afxdb.h",
    description:
      "Record Field Exchange binding dalam DoFieldExchange yang menghubungkan kolom query ke field member CRecordset.",
    snippet: "fieldExchange->SetFieldType(CFieldExchange::outputColumn);\nRFX_Text(fieldExchange, _T(\"[Name]\"), m_name);",
  },
  {
    name: "CRecordset::AddNew / Edit / Update",
    category: "Database & ODBC",
    syntax: "void AddNew(); void Edit(); BOOL Update();",
    header: "afxdb.h",
    description:
      "Menyiapkan record baru/perubahan dan mengirim buffer ke database. Update wajib dipanggil untuk menyimpan.",
    snippet: "rows.AddNew();\nrows.m_name = name;\nrows.Update();",
  },
  {
    name: "CRecordset::IsEOF / MoveNext",
    category: "Database & ODBC",
    syntax: "BOOL IsEOF() const; void MoveNext();",
    header: "afxdb.h",
    description:
      "Mengendalikan iterasi cursor recordset; periksa IsEOF sebelum membaca field row.",
    snippet: "while (!rows.IsEOF()) {\n    Use(rows.m_name);\n    rows.MoveNext();\n}",
  },
  {
    name: "CDatabase::BeginTrans / CommitTrans / Rollback",
    category: "Database & ODBC",
    syntax: "BOOL BeginTrans(); BOOL CommitTrans(); BOOL Rollback();",
    header: "afxdb.h",
    description:
      "Mengelompokkan operasi database menjadi unit transaksi bila ODBC driver mendukungnya.",
    snippet: "if (database.CanTransact() && database.BeginTrans()) {\n    database.ExecuteSQL(sql);\n    database.CommitTrans();\n}",
  },
  {
    name: "AFX_SQL_ASYNC",
    category: "Database & ODBC",
    syntax: "AFX_SQL_ASYNC",
    header: "afxdb.h",
    description:
      "Flag legacy MFC ODBC untuk meminta operasi SQL asynchronous pada jalur yang mendukungnya. Dukungan dan cara memeriksa completion bergantung pada driver/operasi; bukan pengganti thread-safety atau CAsyncSocket.",
    snippet: "recordset.Open(CRecordset::forwardOnly, query, AFX_SQL_ASYNC);",
  },
  {
    name: "AFX_MANAGE_STATE",
    category: "DLL, COM & ActiveX",
    syntax: "AFX_MANAGE_STATE(AfxGetStaticModuleState());",
    header: "afxstat_.h / afxwin.h",
    description:
      "Mengganti AFX_MODULE_STATE untuk scope fungsi ekspor Regular DLL MFC dinamis, lalu mengembalikan state sebelumnya saat fungsi selesai. Letakkan sebelum pemanggilan MFC/resource.",
    snippet: "extern \"C\" __declspec(dllexport) BOOL ShowPluginDialog() {\n    AFX_MANAGE_STATE(AfxGetStaticModuleState());\n    CPluginDialog dialog;\n    return dialog.DoModal() == IDOK;\n}",
  },
  {
    name: "AFX_EXT_CLASS",
    category: "DLL, COM & ActiveX",
    syntax: "class AFX_EXT_CLASS CPluginType : public CObject",
    header: "afxv_dll.h / afx.h",
    description:
      "Makro MFC untuk ekspor/impor class dari MFC Extension DLL. Membutuhkan shared MFC dan ABI/runtime yang kompatibel antara DLL dengan aplikasi MFC pemakai.",
    snippet: "class AFX_EXT_CLASS CPluginType : public CObject {\n    DECLARE_DYNAMIC(CPluginType)\n};",
  },
  {
    name: "DECLARE_INTERFACE_MAP / BEGIN_INTERFACE_PART",
    category: "DLL, COM & ActiveX",
    syntax: "DECLARE_INTERFACE_MAP(); BEGIN_INTERFACE_PART(localName, InterfaceType)",
    header: "afxdisp.h",
    description:
      "Macro CCmdTarget untuk menghubungkan IID COM ke interface part. METHOD_PROLOGUE mengakses object MFC pemilik; IUnknown lifetime dikelola melalui bridge MFC.",
    snippet: "DECLARE_INTERFACE_MAP()\nBEGIN_INTERFACE_PART(Info, IPluginInfo)\n    STDMETHOD(GetInfo)(BSTR* value);\nEND_INTERFACE_PART(Info)",
  },
  {
    name: "DECLARE_DISPATCH_MAP / DISP_FUNCTION",
    category: "DLL, COM & ActiveX",
    syntax: "DISP_FUNCTION(className, \"Name\", member, VARTYPE, VTS_ARGS)",
    header: "afxdisp.h",
    description:
      "Mendaftarkan method MFC untuk Automation/IDispatch berdasarkan nama dan DISPID; tipe hasil VT_* dan parameter VTS_* harus cocok dengan signature C++.",
    snippet: "BEGIN_DISPATCH_MAP(CAutomationObject, CCmdTarget)\n    DISP_FUNCTION(CAutomationObject, \"Version\", GetVersion, VT_I4, VTS_NONE)\nEND_DISPATCH_MAP()",
  },
  {
    name: "BEGIN_EVENTSINK_MAP / ON_EVENT",
    category: "DLL, COM & ActiveX",
    syntax: "ON_EVENT(className, controlId, dispid, handler, VTS_ARGS)",
    header: "afxdisp.h",
    description:
      "Menyambungkan event dari ActiveX control ke handler window MFC melalui connection point. Control ID, DISPID, dan parameter map mengikuti type library control.",
    snippet: "BEGIN_EVENTSINK_MAP(CBrowserDlg, CDialog)\n    ON_EVENT(CBrowserDlg, IDC_BROWSER, 0x70, OnNavigateComplete, VTS_DISPATCH VTS_PVARIANT)\nEND_EVENTSINK_MAP()",
  },
  {
    name: "COleDispatchDriver::InvokeHelper",
    category: "DLL, COM & ActiveX",
    syntax: "InvokeHelper(DISPID, WORD flags, VARTYPE result, void* output, const BYTE* types, ...);",
    header: "afxdisp.h",
    description:
      "Membungkus IDispatch::Invoke untuk memanggil method/property Automation dengan DISPID, dispatch flags, tipe hasil, dan signature VTS_*.",
    snippet: "static BYTE params[] = VTS_BSTR;\nInvokeHelper(0x68, DISPATCH_METHOD, VT_EMPTY, NULL, params, bstrAddress);",
  },
  {
    name: "CMemoryState",
    category: "Debugging & Diagnostics",
    syntax: "Checkpoint(); Difference(oldState, newState); DumpAllObjectsSince(oldState);",
    header: "afx.h",
    description:
      "Mengambil dan membandingkan snapshot alokasi Debug MFC. Delta snapshot membantu menemukan object baru, tetapi perlu dianalisis untuk membedakan cache/ownership panjang umur dari kebocoran.",
    snippet: "CMemoryState before, after, delta;\nbefore.Checkpoint();\nRunOperation();\nafter.Checkpoint();\nif (delta.Difference(before, after)) delta.DumpAllObjectsSince(before);",
  },
  {
    name: "ASSERT_VALID",
    category: "Debugging & Diagnostics",
    syntax: "ASSERT_VALID(pObject);",
    header: "afx.h",
    description:
      "Memanggil pemeriksaan AssertValid object pada Debug build untuk memvalidasi invariant internal; bukan validasi input atau jaminan keselamatan pada Release.",
    snippet: "ASSERT_VALID(pDocument);",
  },
  {
    name: "TRACE0 / TRACE1 / TRACE2 / TRACE3",
    category: "Debugging & Diagnostics",
    syntax: "TRACE0(format); TRACE1(format, a1); TRACE2(format, a1, a2); TRACE3(format, a1, a2, a3);",
    header: "afx.h",
    description:
      "Macro diagnostic Debug ke Output window dengan nol sampai tiga argumen format. Sesuaikan jumlah dan tipe argumen dengan format string.",
    snippet: "TRACE2(_T(\"point=(%d,%d)\\n\"), point.x, point.y);",
  },
  {
    name: "_CrtSetBreakAlloc",
    category: "Debugging & Diagnostics",
    syntax: "long _CrtSetBreakAlloc(long allocationNumber);",
    header: "crtdbg.h",
    description:
      "Meminta Debug CRT menghentikan eksekusi pada sequence allocation tertentu, biasanya dari nomor {n} di leak report. Panggil sebelum alokasi target pada reproduksi berikutnya.",
    snippet: "_CrtSetBreakAlloc(148); // Jalankan lagi Debug scenario",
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
