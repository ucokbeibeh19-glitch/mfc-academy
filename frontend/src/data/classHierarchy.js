// Data simulator "Interactive MFC Class Hierarchy Explorer" (Visual Lab A)
// Setiap node merepresentasikan satu kelas dalam hierarki pewarisan MFC.

export const CLASS_HIERARCHY_NODES = [
  {
    id: "CObject",
    parentId: null,
    header: "afx.h",
    badge: "Core Classic MFC",
    description:
      "Akar dari hampir seluruh hierarki kelas MFC. Menyediakan infrastruktur Run-Time Type Information (RTTI) kustom milik MFC, dukungan Serialization, dan diagnostic dumping. CObject TIDAK memiliki data member virtual table untuk Windows message handling — itu baru muncul di CCmdTarget.",
    virtualMethods: [
      "virtual CRuntimeClass* GetRuntimeClass() const",
      "virtual void Serialize(CArchive& ar)",
      "virtual void Dump(CDumpContext& dc) const",
      "virtual void AssertValid() const",
      "virtual ~CObject()",
    ],
    macros: ["DECLARE_DYNAMIC", "DECLARE_DYNCREATE", "DECLARE_SERIAL"],
  },
  {
    id: "CCmdTarget",
    parentId: "CObject",
    header: "afxwin.h",
    badge: "Core Classic MFC",
    description:
      "Kelas pertama dalam hierarki yang memiliki kapabilitas Message Map. Baik objek berjendela (CWnd) maupun objek tanpa jendela seperti CDocument dan CWinThread, keduanya mewarisi CCmdTarget agar bisa ikut serta dalam mekanisme Command Routing.",
    virtualMethods: [
      "virtual BOOL OnCmdMsg(UINT nID, int nCode, void* pExtra, AFX_CMDHANDLERINFO* pHandlerInfo)",
      "virtual void OnFinalRelease()",
    ],
    macros: ["DECLARE_MESSAGE_MAP", "BEGIN_MESSAGE_MAP", "END_MESSAGE_MAP"],
  },
  {
    id: "CWinThread",
    parentId: "CCmdTarget",
    header: "afxwin.h",
    badge: "Core Classic MFC",
    description:
      "Membungkus satu thread Win32. Setiap aplikasi MFC GUI minimal punya satu CWinThread utama (direpresentasikan oleh CWinApp). Worker thread tambahan yang dibuat lewat AfxBeginThread() juga berupa turunan CWinThread.",
    virtualMethods: [
      "virtual BOOL InitInstance()",
      "virtual int Run()",
      "virtual int ExitInstance()",
      "virtual BOOL PreTranslateMessage(MSG* pMsg)",
    ],
    macros: ["DECLARE_DYNCREATE"],
  },
  {
    id: "CWinApp",
    parentId: "CWinThread",
    header: "afxwin.h",
    badge: "Core Classic MFC",
    description:
      "Representasi objek tunggal (singleton secara konvensi) untuk keseluruhan aplikasi. Fungsi AfxWinMain() yang disembunyikan framework akan selalu mencari instance CWinApp global untuk memulai siklus hidup aplikasi.",
    virtualMethods: [
      "virtual BOOL InitInstance() override",
      "virtual int ExitInstance() override",
      "virtual BOOL OnIdle(LONG lCount)",
      "virtual BOOL ProcessMessageFilter(int code, LPMSG lpMsg)",
    ],
    macros: ["RUNTIME_CLASS(CMyApp)"],
  },
  {
    id: "CWnd",
    parentId: "CCmdTarget",
    header: "afxwin.h",
    badge: "Core Classic MFC",
    description:
      "Wrapper C++ di sekitar HWND Win32. Hampir semua objek visual di MFC — frame window, dialog, view, hingga kontrol seperti tombol — adalah turunan dari CWnd. CWnd menjembatani WindowProc gaya-C Win32 dengan mekanisme Message Map yang object-oriented.",
    virtualMethods: [
      "virtual BOOL PreCreateWindow(CREATESTRUCT& cs)",
      "virtual LRESULT WindowProc(UINT message, WPARAM wParam, LPARAM lParam)",
      "virtual BOOL PreTranslateMessage(MSG* pMsg)",
      "virtual void PostNcDestroy()",
    ],
    macros: ["DECLARE_DYNAMIC", "DECLARE_MESSAGE_MAP"],
  },
  {
    id: "CFrameWnd",
    parentId: "CWnd",
    header: "afxwin.h",
    badge: "Core Classic MFC",
    description:
      "Representasi jendela bingkai utama (main frame) ber-menu, toolbar, dan status bar untuk aplikasi SDI (Single Document Interface). Bertindak sebagai 'wadah' bagi objek CView aktif.",
    virtualMethods: [
      "virtual BOOL OnCreateClient(LPCREATESTRUCT lpcs, CCreateContext* pContext)",
      "virtual void ActivateFrame(int nCmdShow)",
      "virtual void RecalcLayout(BOOL bNotify = TRUE)",
    ],
    macros: ["DECLARE_DYNCREATE", "DECLARE_MESSAGE_MAP"],
  },
  {
    id: "CMDIFrameWnd",
    parentId: "CFrameWnd",
    header: "afxwin.h",
    badge: "Core Classic MFC",
    description:
      "Jendela bingkai induk untuk aplikasi MDI (Multiple Document Interface) — membungkus client area khusus MDI yang menampung banyak CMDIChildWnd sekaligus.",
    virtualMethods: ["virtual CMDIChildWnd* MDIGetActive(BOOL* pbMaximized = NULL) const"],
    macros: ["DECLARE_DYNCREATE"],
  },
  {
    id: "CDialog",
    parentId: "CWnd",
    header: "afxwin.h",
    badge: "Core Classic MFC",
    description:
      "Basis untuk seluruh dialog box: modal maupun modeless. Menyediakan DoModal(), mekanisme DDX/DDV lewat DoDataExchange(), dan handler bawaan OnOK()/OnCancel().",
    virtualMethods: [
      "virtual INT_PTR DoModal()",
      "virtual void DoDataExchange(CDataExchange* pDX)",
      "virtual BOOL OnInitDialog()",
      "virtual void OnOK()",
      "virtual void OnCancel()",
    ],
    macros: ["DECLARE_DYNAMIC"],
  },
  {
    id: "CDialogEx",
    parentId: "CDialog",
    header: "afxdialogex.h",
    badge: "VS2010 Feature Pack",
    description:
      "Varian CDialog yang ditambahkan sejak MFC Feature Pack (VS2008 SP1/VS2010) dengan dukungan visual theming Office/Aero bawaan — seperti gradient background dan dukungan rendering tema modern — tanpa kode tambahan dari developer.",
    virtualMethods: ["virtual BOOL OnEraseBkgnd(CDC* pDC)"],
    macros: ["DECLARE_DYNAMIC"],
  },
  {
    id: "CView",
    parentId: "CWnd",
    header: "afxwin.h",
    badge: "Core Classic MFC",
    description:
      "Jendela yang bertanggung jawab menampilkan representasi visual dari CDocument. Menjadi jembatan utama arsitektur Document/View: setiap CView menyimpan pointer ke CDocument-nya dan menerima notifikasi perubahan lewat OnUpdate().",
    virtualMethods: [
      "virtual void OnDraw(CDC* pDC) = 0",
      "virtual void OnUpdate(CView* pSender, LPARAM lHint, CObject* pHint)",
      "virtual void OnInitialUpdate()",
      "virtual BOOL OnPreparePrinting(CPrintInfo* pInfo)",
    ],
    macros: ["DECLARE_DYNCREATE"],
  },
  {
    id: "CScrollView",
    parentId: "CView",
    header: "afxwin.h",
    badge: "Core Classic MFC",
    description:
      "Turunan CView yang otomatis menambahkan scroll bar horizontal & vertikal berikut logika konversi antara logical unit dan device unit melalui SetScrollSizes().",
    virtualMethods: ["virtual void OnPrepareDC(CDC* pDC, CPrintInfo* pInfo = NULL)"],
    macros: ["DECLARE_DYNCREATE"],
  },
  {
    id: "CFormView",
    parentId: "CScrollView",
    header: "afxext.h",
    badge: "Core Classic MFC",
    description:
      "View berbasis resource dialog template (.rc), menggabungkan kemudahan tata letak dialog editor dengan arsitektur Document/View penuh — populer untuk form data-entry.",
    virtualMethods: ["virtual void OnInitialUpdate() override"],
    macros: ["DECLARE_DYNCREATE"],
  },
  {
    id: "CDocument",
    parentId: "CCmdTarget",
    header: "afxwin.h",
    badge: "Core Classic MFC",
    description:
      "PENTING: CDocument TIDAK mewarisi CWnd — ia murni objek data tanpa jendela. Bertugas menyimpan data aplikasi, menangani Serialize(), dan memberi tahu seluruh CView terkait lewat UpdateAllViews() setiap kali data berubah.",
    virtualMethods: [
      "virtual BOOL OnNewDocument()",
      "virtual BOOL OnOpenDocument(LPCTSTR lpszPathName)",
      "virtual void Serialize(CArchive& ar) override",
      "virtual void UpdateAllViews(CView* pSender, LPARAM lHint = 0L, CObject* pHint = NULL)",
    ],
    macros: ["DECLARE_DYNCREATE", "IMPLEMENT_DYNCREATE"],
  },
  {
    id: "CButton",
    parentId: "CWnd",
    header: "afxwin.h",
    badge: "Core Classic MFC",
    description:
      "Wrapper kontrol Button Win32 standar (push button, checkbox, radio button) dengan notifikasi BN_CLICKED yang umum ditangani lewat ON_BN_CLICKED pada Message Map dialog/view induk.",
    virtualMethods: ["virtual void PreSubclassWindow()"],
    macros: ["DECLARE_DYNAMIC"],
  },
  {
    id: "CEdit",
    parentId: "CWnd",
    header: "afxwin.h",
    badge: "Core Classic MFC",
    description:
      "Wrapper kontrol Edit Box Win32 untuk input teks satu/multi baris, umum dipasangkan dengan DDX_Text pada dialog untuk pertukaran data otomatis ke CString/numeric member variable.",
    virtualMethods: ["virtual void PreSubclassWindow()"],
    macros: ["DECLARE_DYNAMIC"],
  },
  {
    id: "CComboBox",
    parentId: "CWnd",
    header: "afxwin.h",
    badge: "Core Classic MFC",
    description:
      "Wrapper kontrol ComboBox Win32, menggabungkan edit box dan drop-down list box, umumnya menangani notifikasi CBN_SELCHANGE.",
    virtualMethods: ["virtual void PreSubclassWindow()"],
    macros: ["DECLARE_DYNAMIC"],
  },
  {
    id: "CListCtrl",
    parentId: "CWnd",
    header: "afxcmn.h",
    badge: "Core Classic MFC",
    description:
      "Wrapper Common Control List View (comctl32.dll) yang mendukung mode tampilan Report/Icon/List/Detail, lengkap dengan CImageList untuk ikon baris.",
    virtualMethods: ["virtual void PreSubclassWindow()"],
    macros: ["DECLARE_DYNAMIC"],
  },
  {
    id: "CMFCRibbonBar",
    parentId: "CWnd",
    header: "afxribbonbar.h",
    badge: "VS2010 Feature Pack",
    description:
      "Komponen UI modern ala Office 2007/2010 yang diperkenalkan lewat MFC Feature Pack. Menggantikan kombinasi menu bar + toolbar klasik dengan tab kontekstual berisi CMFCRibbonCategory, CMFCRibbonPanel, dan CMFCRibbonButton.",
    virtualMethods: ["virtual BOOL Create(CFrameWnd* pParentFrame)"],
    macros: ["DECLARE_DYNAMIC"],
  },
];

export function getNodeById(id) {
  return CLASS_HIERARCHY_NODES.find((n) => n.id === id) || null;
}

export function getChildren(id) {
  return CLASS_HIERARCHY_NODES.filter((n) => n.parentId === id);
}

export function getAncestryChain(id) {
  const chain = [];
  let current = getNodeById(id);
  while (current) {
    chain.unshift(current);
    current = current.parentId ? getNodeById(current.parentId) : null;
  }
  return chain;
}

export default CLASS_HIERARCHY_NODES;
