const lesson = ({ id, title, explanation, rows, header, implementation, pitfalls }) => ({
  id,
  title,
  blocks: [
    ...explanation.map((text) => ({ type: "paragraph", text })),
    {
      type: "table",
      caption: "Tabel Referensi Kelas & Metode",
      columns: ["Nama Fungsi", "Signature / Parameter", "Return Type", "Penjelasan"],
      rows,
    },
    {
      type: "code",
      caption: "Contoh implementasi MFC untuk Visual Studio 2010",
      files: [
        { label: `${id.replaceAll("-", "_")}.h`, language: "cpp", code: header },
        { label: `${id.replaceAll("-", "_")}.cpp`, language: "cpp", code: implementation },
      ],
    },
    {
      type: "callout",
      variant: "warning",
      title: "Best Practices & Common Pitfalls di VS 2010",
      items: pitfalls,
    },
  ],
});

export const chapter5 = {
  id: "bab-5",
  number: 5,
  partId: "part-2",
  title: "Bab 5: Dialogs, Controls & Mekanisme DDX/DDV",
  status: "ready",
  estimatedMinutes: 70,
  summary:
    "Kamu akan membedakan dialog modal dan modeless, menghubungkan kontrol lewat Control ID dan DDX/DDV, lalu menjaga lifetime dialog serta wrapper kontrol dengan benar.",
  subChapters: [
    lesson({
      id: "bab-5-1",
      title: "5.1 Modal vs Modeless Dialog dan Siklus Hidup HWND",
      explanation: [
        "CDialog membungkus dialog template Win32. Saat kamu memanggil DoModal(), MFC membuat HWND dan menjalankan message loop khusus untuk dialog itu. Pengguna belum bisa berinteraksi dengan owner sampai dialog ditutup, tetapi pesan Windows tetap diproses. DoModal() biasanya mengembalikan IDOK atau IDCANCEL; setelah kembali, pemanggil bisa membaca data dari member dialog.",
        "Modeless dialog berbeda: Create() langsung kembali, lalu dialog ikut diproses oleh message loop utama. Selama HWND masih ada, objek C++-nya juga harus tetap hidup. DestroyWindow() hanya menghancurkan HWND, bukan otomatis menghapus objek yang dibuat dengan new. `delete this` di PostNcDestroy() hanya cocok jika objek memang dialokasikan di heap dan ownership-nya diserahkan ke window, bukan untuk objek stack atau member.",
      ],
      rows: [
        ["CDialog::DoModal", "virtual INT_PTR DoModal()", "INT_PTR", "Membuat dialog modal dan menjalankan loop sampai EndDialog/IDOK/IDCANCEL."],
        ["CDialog::Create", "virtual BOOL Create(LPCTSTR templateName, CWnd* parentWnd = NULL)", "BOOL", "Membuat dialog modeless; kembalikan kontrol ke caller tanpa menunggu dialog ditutup."],
        ["CDialog::EndDialog", "void EndDialog(int result)", "void", "Mengakhiri dialog modal dan menetapkan nilai hasil yang dikembalikan DoModal."],
        ["CWnd::DestroyWindow", "virtual BOOL DestroyWindow()", "BOOL", "Menghancurkan HWND; lifetime objek C++ mengikuti aturan ownership terpisah."],
      ],
      header: `#pragma once
#include <afxwin.h>
#include "resource.h"

class COptionsDlg : public CDialog
{
public:
    enum { IDD = IDD_OPTIONS };
    explicit COptionsDlg(CWnd* parent = NULL) : CDialog(IDD, parent) {}
    virtual BOOL OnInitDialog();
protected:
    afx_msg void OnOK();
    DECLARE_MESSAGE_MAP()
};`,
      implementation: `#include "stdafx.h"
#include "OptionsDlg.h"

BEGIN_MESSAGE_MAP(COptionsDlg, CDialog)
    ON_BN_CLICKED(IDOK, &COptionsDlg::OnOK)
END_MESSAGE_MAP()

BOOL COptionsDlg::OnInitDialog()
{
    CDialog::OnInitDialog();
    return TRUE; // Biarkan framework memilih kontrol fokus awal.
}

void COptionsDlg::OnOK()
{
    // Validasi nilai sebelum menutup dialog dan mengembalikan IDOK.
    CDialog::OnOK();
}`,
      pitfalls: [
        "DoModal membuat loop modal; jangan memanggilnya berulang dari handler idle tanpa alasan karena setiap pemanggilan menambah loop bersarang.",
        "Modeless perlu owner dan pointer objek yang valid. DestroyWindow menghancurkan HWND, bukan otomatis memanggil delete pada objek heap.",
        "Gunakan EndDialog untuk menutup modal. Untuk modeless, tutup dengan DestroyWindow lalu atur kepemilikan objek C++ secara eksplisit.",
      ],
    }),
    lesson({
      id: "bab-5-2",
      title: "5.2 DoDataExchange, DDX/DDV, dan Arah UpdateData",
      explanation: [
        "DoDataExchange(CDataExchange*) adalah tempat kamu mendaftarkan hubungan kontrol dialog dengan member C++. Di dalamnya, DDX_Text memindahkan teks atau angka, DDX_Check menangani checkbox, dan DDX_CBString mengambil teks ComboBox. DDX tidak berjalan setiap kali pengguna mengetik; MFC menjalankannya saat dialog diinisialisasi atau ketika kamu memanggil UpdateData().",
        "Arah UpdateData ditentukan oleh parameternya. UpdateData(TRUE) mengambil nilai dari kontrol, lalu menjalankan validasi DDV. Jika gagal, MFC menampilkan pesan, mengembalikan fokus, dan memberi hasil FALSE, jadi handler sebaiknya langsung berhenti. UpdateData(FALSE) mengirim nilai member ke kontrol. Letakkan DDV_MinMaxInt atau DDV_MaxChars setelah DDX terkait agar pemeriksaan mengikuti data yang baru diambil.",
      ],
      rows: [
        ["CDialog::DoDataExchange", "virtual void DoDataExchange(CDataExchange* pDX)", "void", "Override generated untuk mendaftarkan semua DDX/DDV kontrol dialog."],
        ["CWnd::UpdateData", "BOOL UpdateData(BOOL saveAndValidate = TRUE)", "BOOL", "TRUE mengambil dari kontrol; FALSE mendorong nilai member ke kontrol."],
        ["DDX_Text", "void DDX_Text(CDataExchange* pDX, int id, CString& value)", "void", "Menghubungkan Edit control dengan CString; overload lain menangani tipe numerik."],
        ["DDV_MinMaxInt", "void DDV_MinMaxInt(CDataExchange* pDX, int value, int min, int max)", "void", "Membatasi nilai integer selama exchange dari kontrol ke member."],
        ["DDX_CBString", "void DDX_CBString(CDataExchange* pDX, int id, CString& value)", "void", "Menghubungkan teks ComboBox dengan CString."],
      ],
      header: `#pragma once
#include <afxwin.h>
#include "resource.h"

class CProfileDlg : public CDialog
{
public:
    enum { IDD = IDD_PROFILE };
    explicit CProfileDlg(CWnd* parent = NULL) : CDialog(IDD, parent) {}
protected:
    CString m_name;
    int m_age;
    BOOL m_active;
    CString m_city;
    virtual void DoDataExchange(CDataExchange* pDX);
    afx_msg void OnBnClickedApply();
    DECLARE_MESSAGE_MAP()
};`,
      implementation: `#include "stdafx.h"
#include "ProfileDlg.h"

BEGIN_MESSAGE_MAP(CProfileDlg, CDialog)
    ON_BN_CLICKED(IDC_APPLY, &CProfileDlg::OnBnClickedApply)
END_MESSAGE_MAP()

void CProfileDlg::DoDataExchange(CDataExchange* pDX)
{
    CDialog::DoDataExchange(pDX);
    DDX_Text(pDX, IDC_EDIT_NAME, m_name);
    DDV_MaxChars(pDX, m_name, 60);
    DDX_Text(pDX, IDC_EDIT_AGE, m_age);
    DDV_MinMaxInt(pDX, m_age, 0, 130);
    DDX_Check(pDX, IDC_CHECK_ACTIVE, m_active);
    DDX_CBString(pDX, IDC_COMBO_CITY, m_city);
}

void CProfileDlg::OnBnClickedApply()
{
    if (!UpdateData(TRUE)) return; // Gagal DDV: jangan gunakan nilai lama.
    // m_name, m_age, m_active, m_city kini sudah tervalidasi.
    UpdateData(FALSE); // Contoh mengirim perubahan member ke UI.
}`,
      pitfalls: [
        "Jangan mengabaikan FALSE dari UpdateData(TRUE); ketika DDV gagal, jangan lanjut menyimpan data lama seolah input valid.",
        "DDX_Text untuk numeric dapat melempar validasi pada teks non-numerik; gunakan tipe member dan rentang DDV yang sesuai.",
        "Urutan macro penting: DDX yang mengisi member harus mendahului DDV yang memvalidasi member tersebut.",
      ],
    }),
    lesson({
      id: "bab-5-3",
      title: "5.3 Resource Editor, Control ID, dan Subclassing Kontrol",
      explanation: [
        "File .rc menyimpan tata letak, style, caption, dan Control ID dialog. Di resource.h, angka ID punya nama yang lebih mudah dibaca, misalnya IDC_EDIT_NAMA. Anggap ID sebagai penghubung antara Resource Editor, message map, dan DDX. Kalau kamu mengganti ID, perbarui semua rujukannya. ID bukan HWND; cukup pastikan tidak ada ID kontrol yang bentrok dalam dialog yang sama.",
        "DDX_Control menghubungkan kontrol yang sudah dibuat dari resource ke objek CWnd milik dialog. Kamu juga bisa melakukannya secara eksplisit dengan CWnd::SubclassDlgItem(ID, parent). Subclassing tidak membuat HWND baru; ia hanya memasangkan wrapper C++ ke kontrol yang sudah ada. Karena itu objek wrapper harus tetap hidup selama kontrol dipakai.",
      ],
      rows: [
        ["DDX_Control", "void DDX_Control(CDataExchange* pDX, int id, CWnd& control)", "void", "Mengikat member control wrapper ke HWND dari resource dialog."],
        ["CWnd::SubclassDlgItem", "BOOL SubclassDlgItem(UINT id, CWnd* parent)", "BOOL", "Menghubungkan wrapper ke child control yang sudah dibuat."],
        ["CWnd::GetDlgItem", "CWnd* GetDlgItem(int id) const", "CWnd*", "Mencari child control berdasarkan Control ID."],
        ["CWnd::GetDlgCtrlID", "int GetDlgCtrlID() const", "int", "Mengambil ID milik window/control yang terikat."],
      ],
      header: `#pragma once
#include <afxwin.h>
#include "resource.h"

class CSearchDlg : public CDialog
{
public:
    enum { IDD = IDD_SEARCH };
    explicit CSearchDlg(CWnd* parent = NULL) : CDialog(IDD, parent) {}
protected:
    CEdit m_queryEdit;
    CComboBox m_scopeCombo;
    virtual BOOL OnInitDialog();
    virtual void DoDataExchange(CDataExchange* pDX);
};`,
      implementation: `#include "stdafx.h"
#include "SearchDlg.h"

void CSearchDlg::DoDataExchange(CDataExchange* pDX)
{
    CDialog::DoDataExchange(pDX);
    DDX_Control(pDX, IDC_EDIT_QUERY, m_queryEdit);
    DDX_Control(pDX, IDC_COMBO_SCOPE, m_scopeCombo);
}

BOOL CSearchDlg::OnInitDialog()
{
    CDialog::OnInitDialog();
    m_scopeCombo.AddString(_T("Seluruh dokumen"));
    m_scopeCombo.AddString(_T("Dokumen aktif"));
    m_scopeCombo.SetCurSel(0);
    return TRUE;
}`,
      pitfalls: [
        "Jangan mendeklarasikan Control ID yang sama dua kali dalam satu dialog; Resource Editor dan resource.h harus menyepakati ID yang sama.",
        "DDX_Control tidak membuat kontrol. Jika ID tidak ada di dialog template atau tipe HWND salah, binding gagal saat inisialisasi.",
        "Jangan membuat objek CEdit lokal lalu membiarkannya keluar scope setelah subclass; wrapper harus hidup setidaknya selama kontrol dipakai.",
      ],
    }),
    lesson({
      id: "bab-5-4",
      title: "5.4 Modeless Ownership, DestroyWindow, dan PostNcDestroy",
      explanation: [
        "Ingat, objek C++ dan HWND punya masa hidup masing-masing. Pada modeless dialog, pengguna bisa menutup jendelanya sehingga HWND hilang, sementara objek hasil new masih tersisa. Owner tidak otomatis menghapus pointer heap yang kamu buat. Tentukan dari awal siapa yang memiliki objek: owner yang menghapus setelah notifikasi, atau dialog yang menghapus dirinya setelah window selesai.",
        "PostNcDestroy() berjalan setelah WM_NCDESTROY dan wrapper sudah terlepas dari handle. `delete this` hanya aman untuk objek heap yang ownership-nya memang dialihkan ke window. Jangan gunakan pola itu pada objek stack, member, atau smart pointer. Alternatif mudah: parent menyimpan pointer, memanggil DestroyWindow(), lalu menghapus objek setelah proses penutupan selesai.",
      ],
      rows: [
        ["CWnd::PostNcDestroy", "virtual void PostNcDestroy()", "void", "Hook setelah HWND terlepas; base implementation tidak menghapus objek C++."],
        ["CWnd::OnCancel", "virtual void OnCancel()", "void", "Tutup modal dengan EndDialog; pada modeless, override agar menggunakan DestroyWindow."],
        ["CWnd::DestroyWindow", "virtual BOOL DestroyWindow()", "BOOL", "Mengirim teardown window; PostNcDestroy berjalan pada akhir lifecycle HWND."],
        ["CWnd::PostMessage", "BOOL PostMessage(UINT message, WPARAM wParam = 0, LPARAM lParam = 0)", "BOOL", "Menjadwalkan pesan tanpa memanggil handler langsung; berguna untuk close tertunda."],
      ],
      header: `#pragma once
#include <afxwin.h>
#include "resource.h"

class CModelessLogDlg : public CDialog
{
public:
    enum { IDD = IDD_MODELLESS_LOG };
    explicit CModelessLogDlg(CWnd* parent = NULL) : CDialog(IDD, parent) {}
protected:
    virtual void OnCancel();
    virtual void PostNcDestroy();
    DECLARE_MESSAGE_MAP()
};`,
      implementation: `#include "stdafx.h"
#include "ModelessLogDlg.h"

BEGIN_MESSAGE_MAP(CModelessLogDlg, CDialog)
END_MESSAGE_MAP()

void CModelessLogDlg::OnCancel()
{
    DestroyWindow(); // Modeless tidak boleh menutup modal loop dengan EndDialog.
}

void CModelessLogDlg::PostNcDestroy()
{
    CDialog::PostNcDestroy();
    delete this; // HANYA valid bila dibuat dengan new dan ownership dipindahkan.
}`,
      pitfalls: [
        "Lupa menghapus modeless object heap setelah DestroyWindow menyebabkan leak; PostNcDestroy self-delete adalah satu opsi, bukan aturan universal.",
        "Jangan memakai `delete this` pada objek stack/member atau objek yang juga dimiliki smart pointer/parent.",
        "Jangan mengakses member dialog setelah DestroyWindow pada pola self-delete karena objek sudah dibebaskan.",
      ],
    }),
  ],
};

export const chapter6 = {
  id: "bab-6",
  number: 6,
  partId: "part-2",
  title: "Bab 6: Common Controls Lanjutan",
  status: "ready",
  estimatedMinutes: 80,
  summary:
    "Kita akan memakai list, tree, tab, progress, slider, pemilih tanggal, dan image list, lalu mengikuti notifikasi WM_NOTIFY yang dikirim kontrol.",
  subChapters: [
    lesson({
      id: "bab-6-1",
      title: "6.1 InitCommonControlsEx dan CListCtrl Report View",
      explanation: [
        "Common Controls adalah kontrol Windows dari comctl32, dan CListCtrl adalah wrapper MFC untuk list-view. Sebelum memakainya, pastikan kelas kontrol yang diperlukan sudah diinisialisasi melalui InitCommonControlsEx(). Atur style LVS_REPORT untuk tampilan berkolom. Ingat pola kolomnya: InsertItem() mengisi kolom pertama, sedangkan SetItemText(row, subItem, text) mengisi kolom berikutnya.",
        "Saat keadaan list-view berubah, kontrol mengirim WM_NOTIFY ke parent. ON_NOTIFY menghubungkan control ID dan kode seperti LVN_ITEMCHANGED ke handler. Notifikasi ini juga muncul untuk perubahan selain pemilihan, jadi periksa state bits, misalnya LVIS_SELECTED, sebelum menjalankan logika pilihan.",
      ],
      rows: [
        ["InitCommonControlsEx", "BOOL InitCommonControlsEx(const INITCOMMONCONTROLSEX* controls)", "BOOL", "Mendaftarkan kelas kontrol common-controls tertentu sebelum dibuat."],
        ["CListCtrl::InsertColumn", "int InsertColumn(int index, LPCTSTR heading, int format = LVCFMT_LEFT, int width = -1, int subItem = -1)", "int", "Membuat kolom report-view; indeks kolom pertama umumnya 0."],
        ["CListCtrl::InsertItem", "int InsertItem(const LVITEM* item)", "int", "Menambahkan baris dan mengisi subitem 0."],
        ["CListCtrl::SetItemText", "BOOL SetItemText(int item, int subItem, LPCTSTR text)", "BOOL", "Mengisi teks subitem setelah baris dibuat."],
        ["ON_NOTIFY", "ON_NOTIFY(code, id, memberFxn)", "macro", "Menghubungkan notification WM_NOTIFY dari common control ke handler parent."],
      ],
      header: `#pragma once
#include <afxwin.h>
#include <afxcmn.h>
#include "resource.h"

class CFilesApp : public CWinApp
{
public:
    virtual BOOL InitInstance();
};

class CFilesDlg : public CDialog
{
public:
    enum { IDD = IDD_FILES };
    CFilesDlg() : CDialog(IDD) {}
protected:
    CListCtrl m_files;
    virtual BOOL OnInitDialog();
    virtual void DoDataExchange(CDataExchange* pDX);
    afx_msg void OnItemChanged(NMHDR* header, LRESULT* result);
    DECLARE_MESSAGE_MAP()
};`,
      implementation: `#include "stdafx.h"
#include "FilesDlg.h"

CFilesApp theApp;

BEGIN_MESSAGE_MAP(CFilesDlg, CDialog)
    ON_NOTIFY(LVN_ITEMCHANGED, IDC_LIST_FILES, &CFilesDlg::OnItemChanged)
END_MESSAGE_MAP()

void CFilesDlg::DoDataExchange(CDataExchange* pDX)
{
    CDialog::DoDataExchange(pDX);
    DDX_Control(pDX, IDC_LIST_FILES, m_files);
}

BOOL CFilesDlg::OnInitDialog()
{
    CDialog::OnInitDialog();
    m_files.SetExtendedStyle(LVS_EX_FULLROWSELECT | LVS_EX_GRIDLINES);
    m_files.InsertColumn(0, _T("Nama"), LVCFMT_LEFT, 180);
    m_files.InsertColumn(1, _T("Ukuran"), LVCFMT_RIGHT, 80);
    int row = m_files.InsertItem(0, _T("report.txt"));
    m_files.SetItemText(row, 1, _T("12 KB"));
    return TRUE;
}

BOOL CFilesApp::InitInstance()
{
    INITCOMMONCONTROLSEX controls = {
        sizeof(INITCOMMONCONTROLSEX), ICC_LISTVIEW_CLASSES
    };
    if (!InitCommonControlsEx(&controls)) return FALSE;
    if (!CWinApp::InitInstance()) return FALSE;
    CFilesDlg dialog;
    m_pMainWnd = &dialog;
    dialog.DoModal();
    return FALSE;
}

void CFilesDlg::OnItemChanged(NMHDR* header, LRESULT* result)
{
    NM_LISTVIEW* change = reinterpret_cast<NM_LISTVIEW*>(header);
    if ((change->uNewState & LVIS_SELECTED) && !(change->uOldState & LVIS_SELECTED))
        TRACE(_T("Baris %d dipilih\\n"), change->iItem);
    *result = 0;
}`,
      pitfalls: [
        "Pada report view, InsertItem mengisi subitem 0; gunakan SetItemText untuk subitem 1, 2, dan seterusnya.",
        "Pastikan InitCommonControlsEx dipanggil sebelum membuat kelas kontrol yang diperlukan dan header afxcmn.h tersedia.",
        "LVN_ITEMCHANGED dapat terjadi untuk perubahan non-selection; uji uNewState/uOldState sebelum bertindak.",
      ],
    }),
    lesson({
      id: "bab-6-2",
      title: "6.2 CTreeCtrl, HTREEITEM, dan TVN_SELCHANGED",
      explanation: [
        "CTreeCtrl menyimpan item sebagai cabang dan node. InsertItem() mengembalikan HTREEITEM, yaitu handle ke node, bukan nomor indeks. Pakai handle parent saat membuat anak. Kalau node perlu terhubung ke data aplikasi, simpan ID atau pointer lewat SetItemData(); jangan mengandalkan posisi item karena bisa berubah setelah insert atau delete.",
        "Perubahan pilihan tree juga datang lewat WM_NOTIFY. Pada TVN_SELCHANGED, struktur NMTREEVIEW memberi tahu item lama dan item baru. Periksa `itemNew.hItem`, ambil teks atau data node, lalu perbarui panel detail. Kalau anak node baru dibuat saat dibutuhkan, TVN_ITEMEXPANDING bisa menjadi tempat untuk memuatnya.",
      ],
      rows: [
        ["CTreeCtrl::InsertItem", "HTREEITEM InsertItem(LPCTSTR text, HTREEITEM parent = TVI_ROOT, HTREEITEM after = TVI_LAST)", "HTREEITEM", "Membuat node; return adalah handle node yang dapat dipakai sebagai parent."],
        ["CTreeCtrl::SetItemData", "BOOL SetItemData(HTREEITEM item, DWORD_PTR data)", "BOOL", "Menyimpan ID/pointer aplikasi yang terkait node."],
        ["CTreeCtrl::GetItemText", "CString GetItemText(HTREEITEM item) const", "CString", "Mengambil label node."],
        ["TVN_SELCHANGED", "void OnTreeSelChanged(NMHDR* header, LRESULT* result)", "void", "Notification saat selection berubah; NM_TREEVIEW membawa item lama/baru."],
      ],
      header: `#pragma once
#include <afxwin.h>
#include <afxcmn.h>
#include "resource.h"

class CProjectDlg : public CDialog
{
public:
    enum { IDD = IDD_PROJECT };
    CProjectDlg() : CDialog(IDD) {}
protected:
    CTreeCtrl m_tree;
    virtual BOOL OnInitDialog();
    virtual void DoDataExchange(CDataExchange* pDX);
    afx_msg void OnTreeSelChanged(NMHDR* header, LRESULT* result);
    DECLARE_MESSAGE_MAP()
};`,
      implementation: `#include "stdafx.h"
#include "ProjectDlg.h"

BEGIN_MESSAGE_MAP(CProjectDlg, CDialog)
    ON_NOTIFY(TVN_SELCHANGED, IDC_TREE_PROJECT, &CProjectDlg::OnTreeSelChanged)
END_MESSAGE_MAP()

void CProjectDlg::DoDataExchange(CDataExchange* pDX)
{
    CDialog::DoDataExchange(pDX);
    DDX_Control(pDX, IDC_TREE_PROJECT, m_tree);
}

BOOL CProjectDlg::OnInitDialog()
{
    CDialog::OnInitDialog();
    HTREEITEM root = m_tree.InsertItem(_T("Workspace"));
    HTREEITEM project = m_tree.InsertItem(_T("MfcSample"), root);
    m_tree.InsertItem(_T("MainFrm.cpp"), project);
    return TRUE;
}

void CProjectDlg::OnTreeSelChanged(NMHDR* header, LRESULT* result)
{
    NM_TREEVIEW* change = reinterpret_cast<NM_TREEVIEW*>(header);
    CString label = m_tree.GetItemText(change->itemNew.hItem);
    TRACE(_T("Dipilih: %s\\n"), label);
    *result = 0;
}`,
      pitfalls: [
        "HTREEITEM adalah handle opaque; jangan mengubahnya menjadi indeks atau menyimpan pointer sementara ke memori internal control.",
        "Cek itemNew.hItem sebelum memanggil GetItemText, terutama jika selection dapat dikosongkan.",
        "SetItemData menerima DWORD_PTR; gunakan tipe yang aman untuk ukuran pointer pada target 32/64-bit.",
      ],
    }),
    lesson({
      id: "bab-6-3",
      title: "6.3 CTabCtrl dan Dialog Multi-Halaman",
      explanation: [
        "CTabCtrl hanya mengurus tab header dan tab yang dipilih. Ia tidak membuat halaman dialog untukmu. Pola yang umum adalah menaruh beberapa child dialog di dalam container, lalu menyembunyikan halaman lama dan menampilkan halaman baru saat pilihan berubah. Setiap page memakai WS_CHILD, bukan WS_POPUP, dan posisinya mengikuti area isi tab.",
        "Kalau kamu ingin halaman properti yang sudah terkelola, CPropertySheet bisa lebih praktis. CTabCtrl memberi kebebasan layout yang lebih besar. Saat TCN_SELCHANGE tiba, baca GetCurSel() lalu tampilkan page yang sesuai. Buat page sekali dan gunakan kembali; membuat ulang setiap kali tab diklik bisa menghilangkan state pengguna dan memboroskan resource.",
      ],
      rows: [
        ["CTabCtrl::InsertItem", "int InsertItem(int index, LPCTSTR text)", "int", "Menambahkan tab dan labelnya."],
        ["CTabCtrl::GetCurSel", "int GetCurSel() const", "int", "Mengambil indeks tab aktif, atau -1 bila tidak ada."],
        ["CTabCtrl::AdjustRect", "void AdjustRect(BOOL larger, LPRECT rect)", "void", "Mengubah rectangle client menjadi area page di dalam tab."],
        ["TCN_SELCHANGE", "void OnTabChanged(NMHDR* header, LRESULT* result)", "void", "Notification parent setelah tab selection berubah."],
      ],
      header: `#pragma once
#include <afxwin.h>
#include <afxcmn.h>
#include "resource.h"

class CSettingsHost : public CDialog
{
public:
    enum { IDD = IDD_SETTINGS_HOST };
    CSettingsHost() : CDialog(IDD)
    {
        m_pages[0] = &m_general;
        m_pages[1] = &m_advanced;
    }
protected:
    CTabCtrl m_tabs;
    CDialog m_general;
    CDialog m_advanced;
    CDialog* m_pages[2];
    virtual BOOL OnInitDialog();
    virtual void DoDataExchange(CDataExchange* pDX);
    afx_msg void OnTabChanged(NMHDR* header, LRESULT* result);
    void ShowPage(int index);
    DECLARE_MESSAGE_MAP()
};`,
      implementation: `#include "stdafx.h"
#include "SettingsHost.h"

BEGIN_MESSAGE_MAP(CSettingsHost, CDialog)
    ON_NOTIFY(TCN_SELCHANGE, IDC_TABS, &CSettingsHost::OnTabChanged)
END_MESSAGE_MAP()

void CSettingsHost::DoDataExchange(CDataExchange* pDX)
{
    CDialog::DoDataExchange(pDX);
    DDX_Control(pDX, IDC_TABS, m_tabs);
}

BOOL CSettingsHost::OnInitDialog()
{
    CDialog::OnInitDialog();
    m_tabs.InsertItem(0, _T("General"));
    m_tabs.InsertItem(1, _T("Advanced"));
    if (!m_general.Create(IDD_PAGE_GENERAL, &m_tabs) ||
        !m_advanced.Create(IDD_PAGE_ADVANCED, &m_tabs)) return FALSE;
    CRect pageRect;
    m_tabs.GetClientRect(&pageRect);
    m_tabs.AdjustRect(FALSE, &pageRect);
    for (int i = 0; i < 2; ++i) {
        m_pages[i]->MoveWindow(pageRect);
        m_pages[i]->ShowWindow(i == 0 ? SW_SHOW : SW_HIDE);
    }
    return TRUE;
}

void CSettingsHost::ShowPage(int index)
{
    if (index < 0 || index >= 2) return;
    for (int i = 0; i < 2; ++i)
        if (m_pages[i] && m_pages[i]->GetSafeHwnd())
            m_pages[i]->ShowWindow(i == index ? SW_SHOW : SW_HIDE);
}

void CSettingsHost::OnTabChanged(NMHDR*, LRESULT* result)
{
    ShowPage(m_tabs.GetCurSel());
    *result = 0;
}`,
      pitfalls: [
        "CTabCtrl tidak membuat page dialog secara otomatis; page harus dibuat sebagai child dan diposisikan sendiri.",
        "Jangan mengakses page yang HWND-nya belum dibuat atau sudah dihancurkan.",
        "Untuk kumpulan property pages standar, pertimbangkan CPropertySheet agar pengelolaan Apply/Cancel/OK konsisten.",
      ],
    }),
    lesson({
      id: "bab-6-4",
      title: "6.4 Progress, Slider, Date-Time, dan CImageList",
      explanation: [
        "CProgressCtrl, CSliderCtrl, dan CDateTimeCtrl adalah wrapper MFC untuk kontrol progress, slider, dan pemilih tanggal/waktu. Kamu mengatur nilainya melalui method range atau position, lalu menangani notifikasi kontrol bila dibutuhkan. Progress bar hanya menampilkan nilai yang diberikan aplikasi; ia tidak mengukur waktu atau pekerjaan secara otomatis.",
        "CImageList menyimpan kumpulan bitmap atau ikon dengan ukuran sel yang seragam. List, tree, dan tab control dapat memakai image list untuk ikon normal, kecil, atau state. Pastikan ukuran dan format ikon cocok. Periksa ownership-nya juga: jangan menganggap kontrol selalu akan menghancurkan CImageList untukmu.",
      ],
      rows: [
        ["CProgressCtrl::SetRange32", "void SetRange32(int min, int max)", "void", "Menentukan rentang progress dengan integer 32-bit."],
        ["CSliderCtrl::SetPos", "int SetPos(int position)", "int", "Mengatur posisi slider; notification posisi biasanya diterima parent."],
        ["CDateTimeCtrl::GetTime", "DWORD GetTime(CTime& time) const", "DWORD", "Mengambil nilai tanggal/waktu dan status validitas."],
        ["CImageList::Create", "BOOL Create(int cx, int cy, UINT flags, int initial, int grow)", "BOOL", "Membuat image list dengan dimensi cell dan strategi pertumbuhan."],
        ["CListCtrl::SetImageList", "CImageList* SetImageList(CImageList* images, int type)", "CImageList*", "Mengaitkan image list dengan mode tampilan list control."],
      ],
      header: `#pragma once
#include <afxwin.h>
#include <afxcmn.h>
#include "resource.h"

class CTransferDlg : public CDialog
{
public:
    enum { IDD = IDD_TRANSFER };
    CTransferDlg() : CDialog(IDD) {}
protected:
    CProgressCtrl m_progress;
    CSliderCtrl m_rate;
    CDateTimeCtrl m_deadline;
    CListCtrl m_list;
    CImageList m_icons;
    virtual BOOL OnInitDialog();
    virtual void DoDataExchange(CDataExchange* pDX);
    afx_msg void OnHScroll(UINT code, UINT position, CScrollBar* bar);
    DECLARE_MESSAGE_MAP()
};`,
      implementation: `#include "stdafx.h"
#include "TransferDlg.h"

BEGIN_MESSAGE_MAP(CTransferDlg, CDialog)
    ON_WM_HSCROLL()
END_MESSAGE_MAP()

void CTransferDlg::DoDataExchange(CDataExchange* pDX)
{
    CDialog::DoDataExchange(pDX);
    DDX_Control(pDX, IDC_PROGRESS, m_progress);
    DDX_Control(pDX, IDC_RATE, m_rate);
    DDX_Control(pDX, IDC_DEADLINE, m_deadline);
    DDX_Control(pDX, IDC_LIST_ICONS, m_list);
}

BOOL CTransferDlg::OnInitDialog()
{
    CDialog::OnInitDialog();
    m_progress.SetRange32(0, 100);
    m_rate.SetRange(1, 10);
    m_progress.SetPos(35);
    if (!m_icons.Create(16, 16, ILC_COLOR32 | ILC_MASK, 1, 1)) return FALSE;
    m_icons.Add(AfxGetApp()->LoadIcon(IDI_FILE));
    m_list.SetImageList(&m_icons, LVSIL_SMALL);
    return TRUE;
}`,
      pitfalls: [
        "SetRange dan SetPos harus memakai unit yang konsisten; gunakan SetRange32 untuk rentang progress besar.",
        "CDateTimeCtrl dapat mengembalikan status nilai tidak valid; tangani status sebelum memakai CTime.",
        "Destroy image list setelah control tidak lagi menggunakannya, dan cocokkan image-list type dengan mode control.",
      ],
    }),
  ],
};

export const chapter7 = {
  id: "bab-7",
  number: 7,
  partId: "part-2",
  title: "Bab 7: Menu, Toolbar, Status Bar & Accelerator",
  status: "ready",
  estimatedMinutes: 65,
  summary:
    "Di sini kamu akan menyusun menu, context menu, toolbar, dan status bar, lalu mengatur status command serta shortcut keyboard.",
  subChapters: [
    lesson({
      id: "bab-7-1",
      title: "7.1 CMenu Dinamis dan Popup Context Menu",
      explanation: [
        "Menu biasanya disimpan sebagai resource, tetapi CMenu juga bisa membuat atau mengubahnya saat program berjalan. Untuk context menu, OnContextMenu menerima lokasi klik dan TrackPopupMenu menampilkan pilihan. Command yang dipilih masuk lagi lewat WM_COMMAND dan message map. Klik kanan dari keyboard dapat memberi koordinat `(-1, -1)`, jadi tentukan posisi menu dari kontrol yang sedang fokus.",
        "CMenu membungkus handle HMENU. Tentukan siapa yang memiliki menu karena Attach() dan Detach() dapat mengubah siapa yang bertanggung jawab menghancurkannya. Menu dari resource dikelola melalui lifecycle CMenu. Untuk popup sementara, ikuti pola MFC agar handle dilepas saat wrapper selesai dipakai.",
      ],
      rows: [
        ["CMenu::CreatePopupMenu", "BOOL CreatePopupMenu()", "BOOL", "Membuat menu popup kosong."],
        ["CMenu::AppendMenu", "BOOL AppendMenu(UINT flags, UINT_PTR id, LPCTSTR text)", "BOOL", "Menambah command, separator, atau submenu."],
        ["CMenu::TrackPopupMenu", "BOOL TrackPopupMenu(UINT flags, int x, int y, CWnd* owner)", "BOOL", "Menampilkan popup dan mengirim command ke owner."],
        ["CWnd::OnContextMenu", "afx_msg void OnContextMenu(CWnd* window, CPoint point)", "void", "Handler context menu; point biasanya dalam screen coordinates."],
      ],
      header: `#pragma once
#include <afxwin.h>
#include "resource.h"

class CCanvasView : public CView
{
protected:
    afx_msg void OnContextMenu(CWnd* window, CPoint point);
    afx_msg void OnClearSelection();
    DECLARE_MESSAGE_MAP()
};`,
      implementation: `#include "stdafx.h"
#include "CanvasView.h"

BEGIN_MESSAGE_MAP(CCanvasView, CView)
    ON_WM_CONTEXTMENU()
    ON_COMMAND(ID_EDIT_CLEAR_SELECTION, &CCanvasView::OnClearSelection)
END_MESSAGE_MAP()

void CCanvasView::OnContextMenu(CWnd*, CPoint point)
{
    if (point == CPoint(-1, -1)) {
        GetCursorPos(&point); // Context menu dari keyboard.
    }
    CMenu popup;
    popup.CreatePopupMenu();
    popup.AppendMenu(MF_STRING, ID_EDIT_CLEAR_SELECTION, _T("Hapus seleksi"));
    popup.TrackPopupMenu(TPM_LEFTALIGN | TPM_RIGHTBUTTON, point.x, point.y, this);
}

void CCanvasView::OnClearSelection()
{
    Invalidate(FALSE);
}`,
      pitfalls: [
        "TrackPopupMenu menerima screen coordinates; jangan mengirim client coordinates tanpa ClientToScreen.",
        "Untuk context menu keyboard, point dapat bernilai (-1,-1); tentukan anchor dari caret/fokus atau cursor.",
        "Gunakan command ID unik dan pastikan command handler berada pada command target yang menerima route.",
      ],
    }),
    lesson({
      id: "bab-7-2",
      title: "7.2 CToolBar, CStatusBar, dan Pane Indicators",
      explanation: [
        "Pada antarmuka klasik, CMainFrame biasanya membuat toolbar dan status bar. Tombol toolbar dapat memakai command ID yang sama dengan menu, sehingga aksinya konsisten. CreateEx() atau LoadToolBar() menyiapkan toolbar dari resource, sementara SetIndicators() menghubungkan pane status bar ke ID dan string. Atur lebar pane agar teks status tidak terpotong.",
        "Di OnCreate(), panggil implementasi base class terlebih dahulu, lalu buat dan pasang toolbar serta status bar. Kalau toolbar harus bisa dock, aktifkan docking pada frame dan toolbar. Satu command ID dapat menghubungkan menu, shortcut, toolbar, handler, dan pembaruan status UI.",
      ],
      rows: [
        ["CToolBar::CreateEx", "BOOL CreateEx(CWnd* parent, DWORD style, DWORD exStyle = 0)", "BOOL", "Membuat toolbar dan mengatur extended style."],
        ["CToolBar::LoadToolBar", "BOOL LoadToolBar(UINT resourceID)", "BOOL", "Memuat definisi tombol toolbar dari resource."],
        ["CStatusBar::SetIndicators", "BOOL SetIndicators(const UINT* indicators, int count)", "BOOL", "Membuat pane status berdasarkan ID indikator."],
        ["CStatusBar::SetPaneInfo", "void SetPaneInfo(int index, UINT id, UINT style, int width)", "void", "Mengatur ID, gaya, dan lebar sebuah pane."],
      ],
      header: `#pragma once
#include <afxwin.h>
#include "resource.h"

class CMainFrame : public CFrameWnd
{
protected:
    CToolBar m_toolbar;
    CStatusBar m_status;
    afx_msg int OnCreate(LPCREATESTRUCT create);
    DECLARE_MESSAGE_MAP()
};`,
      implementation: `#include "stdafx.h"
#include "MainFrm.h"

BEGIN_MESSAGE_MAP(CMainFrame, CFrameWnd)
    ON_WM_CREATE()
END_MESSAGE_MAP()

int CMainFrame::OnCreate(LPCREATESTRUCT create)
{
    if (CFrameWnd::OnCreate(create) == -1) return -1;
    if (!m_toolbar.CreateEx(this) || !m_toolbar.LoadToolBar(IDR_MAINFRAME))
        return -1;
    static const UINT indicators[] = {
        ID_SEPARATOR, ID_INDICATOR_CAPS, ID_INDICATOR_NUM, ID_INDICATOR_SCRL
    };
    if (!m_status.Create(this) ||
        !m_status.SetIndicators(indicators, _countof(indicators))) return -1;
    m_toolbar.EnableDocking(CBRS_ALIGN_ANY);
    EnableDocking(CBRS_ALIGN_ANY);
    DockControlBar(&m_toolbar);
    return 0;
}`,
      pitfalls: [
        "Jangan memakai resource toolbar/menu tanpa command ID yang sama; jika ID tidak cocok, command tidak menemukan handler.",
        "SetIndicators hanya menerima pane ID yang tersedia/valid; ID_SEPARATOR dipakai untuk pane status utama.",
        "Panggil base OnCreate dan cek hasil Create/LoadToolBar/SetIndicators; startup harus gagal secara eksplisit bila resource penting tidak ada.",
      ],
    }),
    lesson({
      id: "bab-7-3",
      title: "7.3 ON_UPDATE_COMMAND_UI dan State Machine CCmdUI",
      explanation: [
        "MFC memeriksa keadaan menu dan toolbar secara berkala. Handler ON_UPDATE_COMMAND_UI menerima CCmdUI* agar kamu bisa memanggil Enable(), SetCheck(), SetRadio(), atau SetText(). Misalnya, tombol Save aktif hanya saat dokumen berubah. Pisahkan tugas ini dari ON_COMMAND: handler command menjalankan aksi, sedangkan update handler menggambarkan apakah aksi tersedia.",
        "Karena update handler dapat dipanggil berulang kali, buatlah singkat dan tanpa side effect. Jangan mengubah data model di sana. Kontrol biasa di dialog tidak selalu mengikuti mekanisme auto-update menu dan toolbar, jadi ubah state-nya secara eksplisit saat keadaan aplikasi berubah.",
      ],
      rows: [
        ["ON_UPDATE_COMMAND_UI", "ON_UPDATE_COMMAND_UI(id, memberFxn)", "macro", "Mendaftarkan handler pembaruan state command."],
        ["CCmdUI::Enable", "virtual void Enable(BOOL on = TRUE)", "void", "Mengaktifkan atau menonaktifkan item."],
        ["CCmdUI::SetCheck", "virtual void SetCheck(int check = 1)", "void", "Menetapkan status check."],
        ["CCmdUI::SetRadio", "virtual void SetRadio(BOOL radio = TRUE)", "void", "Menandai item sebagai pilihan radio."],
        ["CCmdUI::SetText", "virtual void SetText(LPCTSTR text)", "void", "Mengubah label command UI."],
      ],
      header: `#pragma once
#include <afxwin.h>
#include "resource.h"

class CEditorView : public CView
{
protected:
    BOOL m_hasSelection;
    CEditorView() : m_hasSelection(FALSE) {}
    afx_msg void OnEditCut();
    afx_msg void OnUpdateEditCut(CCmdUI* commandUI);
    DECLARE_MESSAGE_MAP()
};`,
      implementation: `#include "stdafx.h"
#include "EditorView.h"

BEGIN_MESSAGE_MAP(CEditorView, CView)
    ON_COMMAND(ID_EDIT_CUT, &CEditorView::OnEditCut)
    ON_UPDATE_COMMAND_UI(ID_EDIT_CUT, &CEditorView::OnUpdateEditCut)
END_MESSAGE_MAP()

void CEditorView::OnEditCut()
{
    // Pindahkan selection ke clipboard lalu ubah document.
}

void CEditorView::OnUpdateEditCut(CCmdUI* commandUI)
{
    const BOOL hasSelection = m_hasSelection;
    commandUI->Enable(hasSelection);
    commandUI->SetCheck(FALSE);
}`,
      pitfalls: [
        "Signature update handler harus menerima CCmdUI*; ON_COMMAND biasa tidak menerima parameter.",
        "Jangan menjalankan operasi mahal, mengubah dokumen, atau membuka modal dialog dari ON_UPDATE_COMMAND_UI.",
        "Untuk dialog, jangan mengandalkan idle update menu; perbarui CButton/CWnd secara eksplisit sesuai perubahan state.",
      ],
    }),
    lesson({
      id: "bab-7-4",
      title: "7.4 Accelerator Table dan Translasi Keyboard",
      explanation: [
        "Accelerator table menghubungkan kombinasi tombol ke command ID, bukan langsung ke fungsi. MFC membaca shortcut sebelum mengirim pesan jendela biasa, lalu command yang dihasilkan masuk ke jalur routing yang sama dengan menu dan toolbar. Karena ID-nya sama, status aktif atau nonaktifnya juga bisa konsisten.",
        "Resource Editor menyimpan accelerator table di file .rc, sering dengan IDR_MAINFRAME. Jika kamu membuat HACCEL sendiri, lepaskan handle saat tidak digunakan. Ctrl+F tidak otomatis membuat fitur pencarian; command ID-nya tetap perlu handler dan, bila perlu, update UI.",
      ],
      rows: [
        ["LoadAccelerators", "HACCEL LoadAccelerators(HINSTANCE instance, LPCTSTR tableName)", "HACCEL", "Memuat tabel accelerator resource."],
        ["TranslateAccelerator", "int TranslateAccelerator(HWND window, HACCEL table, LPMSG message)", "int", "Mengubah keystroke menjadi WM_COMMAND bila cocok."],
        ["CFrameWnd::LoadFrame", "virtual BOOL LoadFrame(UINT resourceID, DWORD style = WS_OVERLAPPEDWINDOW, CWnd* parent = NULL, CCreateContext* context = NULL)", "BOOL", "Memuat resource frame termasuk menu, icon, dan accelerator yang sesuai."],
        ["CWinApp::PreTranslateMessage", "virtual BOOL PreTranslateMessage(MSG* message)", "BOOL", "Hook sebelum dispatch; custom accelerator harus menghindari pemrosesan ganda."],
      ],
      header: `#pragma once
#include <afxwin.h>
#include "resource.h"

class CMainFrame : public CFrameWnd
{
public:
    BOOL CreateFrame();
protected:
    afx_msg void OnFind();
    DECLARE_MESSAGE_MAP()
};`,
      implementation: `#include "stdafx.h"
#include "MainFrm.h"

BEGIN_MESSAGE_MAP(CMainFrame, CFrameWnd)
    ON_COMMAND(ID_EDIT_FIND, &CMainFrame::OnFind)
END_MESSAGE_MAP()

BOOL CMainFrame::CreateFrame()
{
    // Resource IDR_MAINFRAME merujuk menu, icon, dan Accelerator Table.
    return LoadFrame(IDR_MAINFRAME);
}

void CMainFrame::OnFind()
{
    // Shortcut Ctrl+F dan menu Edit > Find memakai command yang sama.
}`,
      pitfalls: [
        "Accelerator hanya menghasilkan command ID; command tersebut tetap membutuhkan handler dan resource ID yang benar.",
        "Jangan memproses accelerator yang sama di PreTranslateMessage dan frame sekaligus sehingga command dieksekusi dua kali.",
        "Periksa resource accelerator benar-benar dimasukkan ke resource frame yang dimuat oleh LoadFrame.",
      ],
    }),
  ],
};

export const chapter8 = {
  id: "bab-8",
  number: 8,
  partId: "part-2",
  title: "Bab 8: MFC Feature Pack dan Antarmuka Office 2007/2010",
  status: "ready",
  estimatedMinutes: 85,
  summary:
    "Kita akan melihat kelas Ex, visual manager, Ribbon, docking pane, dan property grid, sambil menjaga urutan migrasi proyek VS2010 tetap aman.",
  subChapters: [
    lesson({
      id: "bab-8-1",
      title: "8.1 CWinAppEx, CFrameWndEx, dan CMFCVisualManager",
      explanation: [
        "MFC Feature Pack menambahkan kelas Ex dan kontrol visual yang lebih kaya, termasuk docking dan pengaturan tema. Migrasi bukan sekadar mengganti nama base class; periksa juga deklarasi aplikasi, frame, resource, urutan inisialisasi, dan penyimpanan state UI. Kelas lama tetap bisa dipakai, jadi migrasikan bertahap dan pertahankan ID resource yang sudah digunakan.",
        "CMFCVisualManager memilih gaya gambar untuk control bar, menu, dan Ribbon. Untuk tampilan Office 2007, misalnya, gunakan CMFCVisualManagerOffice2007 lalu pilih tema Blue, Black, atau Silver. Visual manager tidak mengganti bitmap atau ikon resource. Atur temanya sebelum membuat jendela agar tampilan awal konsisten.",
      ],
      rows: [
        ["CWinAppEx::InitInstance", "virtual BOOL InitInstance()", "BOOL", "Inisialisasi aplikasi Feature Pack, state UI, dan frame."],
        ["CFrameWndEx::OnCreate", "afx_msg int OnCreate(LPCREATESTRUCT create)", "int", "Membangun control bars/docking pane setelah frame tercipta."],
        ["CMFCVisualManager::SetDefaultManager", "static void SetDefaultManager(CRuntimeClass* managerClass)", "void", "Memilih kelas visual manager default untuk control UI MFC."],
        ["CMFCVisualManagerOffice2007::SetStyle", "static void SetStyle(Office2007Style style)", "void", "Memilih tema Blue, Black, atau Silver."],
      ],
      header: `#pragma once
#include <afxwin.h>
#include <afxwinappex.h>
#include <afxframewndex.h>
#include "resource.h"

class CModernApp : public CWinAppEx
{
public:
    virtual BOOL InitInstance();
};

class CModernFrame : public CFrameWndEx
{
protected:
    afx_msg int OnCreate(LPCREATESTRUCT create);
    DECLARE_MESSAGE_MAP()
};`,
      implementation: `#include "stdafx.h"
#include "ModernApp.h"
#include <afxvisualmanager.h>
#include <afxvisualmanageroffice2007.h>

CModernApp theApp;

BOOL CModernApp::InitInstance()
{
    CMFCVisualManager::SetDefaultManager(
        RUNTIME_CLASS(CMFCVisualManagerOffice2007));
    CMFCVisualManagerOffice2007::SetStyle(
        CMFCVisualManagerOffice2007::Office2007_LunaBlue);
    return CWinAppEx::InitInstance();
}

BEGIN_MESSAGE_MAP(CModernFrame, CFrameWndEx)
    ON_WM_CREATE()
END_MESSAGE_MAP()

int CModernFrame::OnCreate(LPCREATESTRUCT create)
{
    if (CFrameWndEx::OnCreate(create) == -1) return -1;
    return 0;
}`,
      pitfalls: [
        "Periksa MFC Feature Pack/header dan konfigurasi target VS2010; kelas Ex tidak tersedia pada semua versi MFC lama.",
        "Pilih visual manager sebelum membuat frame/control bars agar theme state diterapkan konsisten.",
        "Migrasi wizard mengubah class/resource layout; jangan mengganti base class tanpa memeriksa inisialisasi frame dan ownership control bar.",
      ],
    }),
    lesson({
      id: "bab-8-2",
      title: "8.2 Ribbon: Category, Panel, dan Button",
      explanation: [
        "CMFCRibbonBar menyusun perintah sebagai tab atau category, panel, lalu elemen seperti button. Tombol tetap memakai command ID, sehingga routing dan ON_UPDATE_COMMAND_UI masih bisa digunakan. Untuk antarmuka besar, resource Ribbon Editor biasanya lebih mudah dirawat; pembuatan lewat kode cocok untuk UI dinamis atau contoh kecil.",
        "Frame mengatur posisi Ribbon sebagai control bar. Category mengelompokkan jenis pekerjaan, panel mengumpulkan aksi terkait, dan tombol bisa berupa push button, checkbox, atau split button. Siapkan resource gambar dengan ukuran yang sesuai. Inisialisasikan Ribbon dan visual manager sebelum menampilkan window.",
      ],
      rows: [
        ["CMFCRibbonBar::Create", "BOOL Create(CFrameWnd* parentFrame)", "BOOL", "Membuat ribbon bar dan mengaitkannya dengan frame."],
        ["CMFCRibbonBar::AddCategory", "CMFCRibbonCategory* AddCategory(LPCTSTR name, UINT smallImages, UINT largeImages)", "CMFCRibbonCategory*", "Menambah tab/category Ribbon."],
        ["CMFCRibbonCategory::AddPanel", "CMFCRibbonPanel* AddPanel(LPCTSTR name, HICON icon = NULL)", "CMFCRibbonPanel*", "Menambah grup command pada category."],
        ["CMFCRibbonPanel::Add", "void Add(CMFCRibbonBaseElement* element)", "void", "Menambahkan button/element ke panel."],
      ],
      header: `#pragma once
#include <afxwin.h>
#include <afxframewndex.h>
#include <afxribbonbar.h>
#include "resource.h"

class CRibbonFrame : public CFrameWndEx
{
protected:
    CMFCRibbonBar m_ribbon;
    afx_msg int OnCreate(LPCREATESTRUCT create);
    afx_msg void OnExport();
    DECLARE_MESSAGE_MAP()
};`,
      implementation: `#include "stdafx.h"
#include "RibbonFrame.h"

BEGIN_MESSAGE_MAP(CRibbonFrame, CFrameWndEx)
    ON_WM_CREATE()
    ON_COMMAND(ID_FILE_EXPORT, &CRibbonFrame::OnExport)
END_MESSAGE_MAP()

int CRibbonFrame::OnCreate(LPCREATESTRUCT create)
{
    if (CFrameWndEx::OnCreate(create) == -1) return -1;
    if (!m_ribbon.Create(this)) return -1;
    CMFCRibbonCategory* home = m_ribbon.AddCategory(
        _T("Home"), IDB_RIBBON_SMALL, IDB_RIBBON_LARGE);
    if (!home) return -1;
    CMFCRibbonPanel* filePanel = home->AddPanel(_T("File"));
    if (!filePanel) return -1;
    filePanel->Add(new CMFCRibbonButton(ID_FILE_EXPORT, _T("Export"), 0));
    return 0;
}

void CRibbonFrame::OnExport()
{
    // Jalankan command export yang juga dapat dipakai dari menu/accelerator.
}`,
      pitfalls: [
        "Ribbon element memakai command ID; jangan membuat ID khusus yang tidak terhubung ke command handler/update handler.",
        "Pastikan bitmap/icon resource untuk AddCategory tersedia dengan ukuran yang sesuai.",
        "Jangan menambahkan ulang Ribbon element tanpa mengelola object lifecycle dan rebuild state secara benar.",
      ],
    }),
    lesson({
      id: "bab-8-3",
      title: "8.3 CDockablePane dan Layout Docking",
      explanation: [
        "CDockablePane adalah panel yang bisa ditempelkan ke sisi frame, dibuat mengambang, atau disembunyikan otomatis. Aktifkan docking pada frame dan pane, lalu berikan Control ID yang stabil agar layout bisa disimpan dan dipulihkan. Pane biasanya menampung child control seperti tree atau list; biarkan kontrol itu mengurus tampilannya sendiri.",
        "MFC menghitung ulang ukuran dan posisi pane saat layout berubah. Simpan konfigurasi docking, bukan koordinat layar mentah, supaya layout dapat dipulihkan dengan benar. Buat child control dengan ID valid dan sesuaikan ukurannya saat pane berubah. CFrameWndEx dan CWinAppEx menyediakan fasilitas untuk menyimpan state UI jika aplikasimu membutuhkannya.",
      ],
      rows: [
        ["CDockablePane::Create", "BOOL Create(LPCTSTR title, CWnd* parent, const RECT& rect, BOOL hasGripper, UINT id, DWORD style, DWORD tabbedStyle = AFX_CBRS_REGULAR_TABS, DWORD controlBarStyle = AFX_DEFAULT_DOCKING_PANE_STYLE, CCreateContext* context = NULL)", "BOOL", "Membuat pane dockable dengan ID stabil dan mengatur gaya tab/control bar."],
        ["CFrameWndEx::EnableDocking", "void EnableDocking(DWORD align)", "void", "Mengatur sisi frame yang menerima docking."],
        ["CFrameWndEx::DockPane", "void DockPane(CBasePane* pane, UINT dockBarID = 0, LPCRECT rect = NULL)", "void", "Dock pane ke frame atau dock bar."],
        ["CBasePane::EnableAutoHideMode", "void EnableAutoHideMode(BOOL enable = TRUE, DWORD align = CBRS_ALIGN_ANY)", "void", "Mengaktifkan mode auto-hide pada pane."],
      ],
      header: `#pragma once
#include <afxwin.h>
#include <afxdockablepane.h>
#include "resource.h"

class COutputPane : public CDockablePane
{
public:
    BOOL CreatePane(CWnd* parent);
protected:
    CListBox m_output;
    afx_msg int OnCreate(LPCREATESTRUCT create);
    afx_msg void OnSize(UINT type, int cx, int cy);
    DECLARE_MESSAGE_MAP()
};`,
      implementation: `#include "stdafx.h"
#include "OutputPane.h"

BEGIN_MESSAGE_MAP(COutputPane, CDockablePane)
    ON_WM_CREATE()
    ON_WM_SIZE()
END_MESSAGE_MAP()

BOOL COutputPane::CreatePane(CWnd* parent)
{
    return Create(_T("Output"), parent, CRect(0, 0, 240, 180),
                  TRUE, AFX_IDW_PANE_FIRST + 10,
                  WS_CHILD | WS_VISIBLE | CBRS_RIGHT);
}

int COutputPane::OnCreate(LPCREATESTRUCT create)
{
    if (CDockablePane::OnCreate(create) == -1) return -1;
    return m_output.Create(WS_CHILD | WS_VISIBLE | LBS_NOINTEGRALHEIGHT,
                           CRect(0, 0, 0, 0), this, 1) ? 0 : -1;
}

void COutputPane::OnSize(UINT type, int cx, int cy)
{
    CDockablePane::OnSize(type, cx, cy);
    if (m_output.GetSafeHwnd()) m_output.MoveWindow(0, 0, cx, cy);
}`,
      pitfalls: [
        "Setiap pane harus memiliki control ID stabil dan unik; AFX_IDW_PANE_FIRST adalah rentang ID pane, bukan ID command menu.",
        "Resize child control pada WM_SIZE; jangan mengasumsikan ukuran pane tetap.",
        "Jangan memanggil DockPane sebelum frame dan pane berhasil dibuat serta docking di-enable.",
      ],
    }),
    lesson({
      id: "bab-8-4",
      title: "8.4 CMFCPropertyGridCtrl untuk Editor Properti",
      explanation: [
        "CMFCPropertyGridCtrl membuat panel properti berisi kategori dan editor nilai. Kamu menambahkan setiap property sebagai CMFCPropertyGridProperty. Grid tidak otomatis mengubah model aplikasi, jadi tangani event perubahan: baca nilai, validasi, lalu terapkan ke objek yang sesuai.",
        "Nilai property memakai VARIANT atau COleVariant agar tipe seperti teks, integer, boolean, dan tanggal bisa diedit. Simpan identitas model bila kamu perlu tahu objek mana yang sedang diubah. Jika nilainya tidak valid, beri tahu pengguna dan pulihkan nilai lama; jangan menerapkan sebagian perubahan sebelum semua validasi selesai.",
      ],
      rows: [
        ["CMFCPropertyGridCtrl::AddProperty", "BOOL AddProperty(CMFCPropertyGridProperty* property, BOOL redraw = TRUE, BOOL adjustLayout = TRUE)", "BOOL", "Menambahkan property/category; grid mengambil ownership property."],
        ["CMFCPropertyGridProperty::SetValue", "void SetValue(const COleVariant& value)", "void", "Mengatur nilai editor property."],
        ["CMFCPropertyGridProperty::GetValue", "const COleVariant& GetValue() const", "const COleVariant&", "Membaca nilai saat ini setelah user mengedit."],
        ["CMFCPropertyGridCtrl::EnableHeaderCtrl", "void EnableHeaderCtrl(BOOL enable, LPCTSTR left = NULL, LPCTSTR right = NULL)", "void", "Menampilkan header kolom nama/nilai."],
      ],
      header: `#pragma once
#include <afxwin.h>
#include <afxpropertygridctrl.h>
#include "resource.h"

class CInspectorDlg : public CDialog
{
public:
    enum { IDD = IDD_INSPECTOR };
    CInspectorDlg() : CDialog(IDD) {}
protected:
    CMFCPropertyGridCtrl m_grid;
    virtual BOOL OnInitDialog();
    afx_msg void OnPropertyChanged(NMHDR* header, LRESULT* result);
    DECLARE_MESSAGE_MAP()
};`,
      implementation: `#include "stdafx.h"
#include "InspectorDlg.h"

BEGIN_MESSAGE_MAP(CInspectorDlg, CDialog)
    ON_REGISTERED_MESSAGE(AFX_WM_PROPERTY_CHANGED,
                          &CInspectorDlg::OnPropertyChanged)
END_MESSAGE_MAP()

BOOL CInspectorDlg::OnInitDialog()
{
    CDialog::OnInitDialog();
    m_grid.Create(WS_CHILD | WS_VISIBLE | WS_TABSTOP,
                  CRect(8, 8, 360, 260), this, IDC_PROPERTY_GRID);
    CMFCPropertyGridProperty* category =
        new CMFCPropertyGridProperty(_T("Dokumen"));
    category->AddSubItem(new CMFCPropertyGridProperty(
        _T("Judul"), COleVariant(_T("Laporan"))));
    m_grid.AddProperty(category);
    return TRUE;
}

void CInspectorDlg::OnPropertyChanged(NMHDR*, LRESULT* result)
{
    // Validasi nilai property lalu commit ke model aplikasi.
    *result = 0;
}`,
      pitfalls: [
        "Grid mengambil ownership object property setelah AddProperty; jangan delete pointer property secara manual sesudahnya.",
        "AFX_WM_PROPERTY_CHANGED adalah registered message; handler perlu signature dan ON_REGISTERED_MESSAGE yang sesuai.",
        "Validasi VARIANT sebelum cast; jangan mengasumsikan semua editor menghasilkan tipe string.",
      ],
    }),
  ],
};

export const part2Chapters = [chapter5, chapter6, chapter7, chapter8];

export default part2Chapters;
