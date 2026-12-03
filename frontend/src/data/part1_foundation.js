// =============================================================================
// PART 1: FONDASI ARSITEKTUR MFC: Bab 1 s/d Bab 4 (Konten Lengkap)
// Setiap sub-bab memakai struktur blocks: paragraph | list | table | code | callout
// Struktur ini dipakai oleh DocumentationReaderView & ContentRenderer.
// =============================================================================

export const chapter1 = {
  id: "bab-1",
  number: 1,
  partId: "part-1",
  title: "Bab 1: Ekosistem Visual Studio 2010 & Anatomi Aplikasi MFC",
  status: "ready",
  estimatedMinutes: 55,
  summary:
    "Di bab ini kamu akan melihat bagaimana MFC membungkus Win32, mengikuti perjalanan aplikasi dari WinMain sampai message loop, memilih cara linking di VS2010, dan menghindari masalah Unicode/Multi-Byte yang sering muncul di codebase lama.",
  subChapters: [
    {
      id: "bab-1-1",
      title: "1.1 Perbandingan Win32 API Murni vs MFC",
      blocks: [
        {
          type: "paragraph",
          text:
            "Kita mulai dari gambaran besarnya: MFC (Microsoft Foundation Class Library) bukan bahasa atau platform baru. MFC adalah lapisan C++ yang membungkus Win32 API, yaitu kumpulan fungsi Windows yang banyak memakai gaya C. Jadi, saat kamu menulis pWnd->ShowWindow(SW_SHOW), MFC tetap memanggil ::ShowWindow(hWnd, SW_SHOW) di balik layar. Anggap MFC sebagai cara yang lebih rapi untuk memakai kemampuan Windows, bukan pengganti Win32.",
        },
        {
          type: "paragraph",
          text:
            "Kalau memakai Win32 langsung, kamu menulis WinMain(), mendaftarkan WNDCLASSEX lewat RegisterClassEx(), membuat jendela dengan CreateWindowEx(), lalu mengurus message loop sendiri dengan GetMessage, TranslateMessage, dan DispatchMessage. Semua pesan seperti WM_PAINT, WM_COMMAND, dan WM_DESTROY juga ditangani di WindowProc(), biasanya memakai switch-case. Cara ini memberi kendali penuh, tetapi satu fungsi bisa cepat membengkak dan sulit dirawat ketika jendela serta pesan makin banyak.",
        },
        {
          type: "paragraph",
          text:
            "MFC merapikan pekerjaan itu lewat tiga ide. Pertama, setiap HWND dibungkus objek CWnd agar keadaan dan perilaku jendela tinggal di kelas yang sesuai. Kedua, Message Map menghubungkan pesan ke handler tanpa menumpuk semua switch-case dalam satu fungsi. Ketiga, Document/View memisahkan data aplikasi dari tampilannya. Win32 tidak menyediakan pola terakhir ini secara langsung, jadi tanpa MFC kamu perlu merancangnya sendiri.",
        },
        {
          type: "table",
          caption: "API dasar yang membedakan pemrograman Win32 dan MFC",
          columns: ["Nama Fungsi", "Signature / Parameter", "Return Type", "Penjelasan"],
          rows: [
            ["CreateWindowEx", "HWND CreateWindowEx(DWORD exStyle, LPCTSTR className, LPCTSTR windowName, DWORD style, ...)", "HWND", "Win32 membuat HWND secara eksplisit; pemanggil mengelola class registration dan parameter window."],
            ["CWnd::Create", "BOOL Create(LPCTSTR className, LPCTSTR windowName, DWORD style, const RECT& rect, CWnd* parent, UINT id)", "BOOL", "MFC mengikat HWND yang dibuat ke objek CWnd dan lifecycle framework."],
            ["GetMessage", "BOOL GetMessage(LPMSG msg, HWND hwnd, UINT min, UINT max)", "BOOL", "Mengambil pesan dari antrean thread pada message loop Win32 manual."],
            ["CWinThread::Run", "virtual int Run()", "int", "Message loop MFC standar; biasanya tidak perlu ditulis ulang oleh aplikasi."],
          ],
        },
        {
          type: "table",
          caption: "Tabel Perbandingan Win32 API Murni vs MFC Framework",
          columns: ["Aspek", "Win32 API Murni", "MFC Framework"],
          rows: [
            ["Paradigma", "Prosedural, berbasis fungsi C & HWND mentah", "Object-Oriented, HWND dibungkus kelas CWnd & turunannya"],
            ["Penanganan Pesan", "Satu WindowProc raksasa dengan switch-case", "Message Map per-kelas (BEGIN/END_MESSAGE_MAP): tersebar rapi, dicari via tabel"],
            ["Struktur Data vs Tampilan", "Tidak ada pola baku, developer bebas (dan rawan campur aduk)", "Document/View Architecture baku: CDocument terpisah tegas dari CView"],
            ["Boilerplate Window Registration", "Manual: WNDCLASSEX, RegisterClassEx, CreateWindowEx", "Tersembunyi di balik CWnd::Create()/CFrameWnd, otomatis terdaftar"],
            ["RTTI & Dynamic Creation", "Tidak tersedia bawaan C++ standar lama", "CRuntimeClass kustom MFC: IsKindOf(), RUNTIME_CLASS(), CreateObject()"],
            ["Serialisasi Data", "Manual fopen/fwrite atau WinAPI file handle", "CArchive dengan operator << / >> terintegrasi RTTI (versioning otomatis)"],
            ["Ukuran Dependency Runtime", "Tidak ada (langsung terhadap Win32 system DLL)", "Membutuhkan MFC100.dll (Shared) atau statis di-link ke .exe"],
          ],
        },
        {
          type: "code",
          caption: "Perbandingan struktur dasar: Win32 murni vs MFC untuk jendela kosong sederhana",
          files: [
            {
              label: "Win32Murni.cpp",
              language: "cpp",
              code: `// ---- Pendekatan Win32 API murni: semuanya eksplisit & prosedural ----
#include <windows.h>

// 1. WindowProc harus ditulis manual sebagai switch-case raksasa
LRESULT CALLBACK WndProc(HWND hWnd, UINT msg, WPARAM wParam, LPARAM lParam)
{
    switch (msg)
    {
    case WM_PAINT:
        // ... logika menggambar manual di sini ...
        return 0;
    case WM_DESTROY:
        PostQuitMessage(0);
        return 0;
    // Setiap pesan baru = tambah satu case lagi. Cepat membengkak.
    }
    return DefWindowProc(hWnd, msg, wParam, lParam);
}

int WINAPI WinMain(HINSTANCE hInstance, HINSTANCE hPrev, LPSTR lpCmdLine, int nCmdShow)
{
    // 2. Registrasi window class WAJIB manual
    WNDCLASSEX wc = { sizeof(WNDCLASSEX) };
    wc.lpfnWndProc   = WndProc;
    wc.hInstance     = hInstance;
    wc.lpszClassName = L"MyWindowClass";
    RegisterClassEx(&wc);

    // 3. Pembuatan jendela manual
    HWND hWnd = CreateWindowEx(0, L"MyWindowClass", L"Judul",
        WS_OVERLAPPEDWINDOW, CW_USEDEFAULT, CW_USEDEFAULT,
        400, 300, NULL, NULL, hInstance, NULL);
    ShowWindow(hWnd, nCmdShow);

    // 4. Message loop manual
    MSG msg;
    while (GetMessage(&msg, NULL, 0, 0))
    {
        TranslateMessage(&msg);
        DispatchMessage(&msg);
    }
    return (int)msg.wParam;
}`,
            },
            {
              label: "AplikasiMFC.cpp",
              language: "cpp",
              code: `// ---- Pendekatan MFC: boilerplate tersembunyi, developer fokus pada perilaku ----
#include <afxwin.h>

// 1. Hanya deklarasikan kelas jendela, turunkan dari CFrameWnd.
class CMainFrame : public CFrameWnd
{
public:
    CMainFrame() { Create(NULL, _T("Judul")); } // Create() membungkus semua step registrasi
protected:
    afx_msg void OnPaint();   // Handler dideklarasikan sebagai fungsi anggota biasa
    DECLARE_MESSAGE_MAP()     // Bukan switch-case: ini tabel pemetaan
};

// 2. Message Map menggantikan switch-case WindowProc
BEGIN_MESSAGE_MAP(CMainFrame, CFrameWnd)
    ON_WM_PAINT()   // Pemetaan WM_PAINT -> OnPaint(), satu baris saja
END_MESSAGE_MAP()

void CMainFrame::OnPaint()
{
    CPaintDC dc(this);
    // ... logika menggambar ...
}

// 3. CWinApp menyembunyikan WinMain, RegisterClassEx, dan message loop sepenuhnya
class CMyApp : public CWinApp
{
public:
    virtual BOOL InitInstance() override
    {
        m_pMainWnd = new CMainFrame();
        m_pMainWnd->ShowWindow(m_nCmdShow);
        return TRUE;
    }
};

CMyApp theApp; // Satu instance global ini SAJA sudah cukup memicu AfxWinMain()`,
            },
            {
              label: "MinimalMfcApp.h",
              language: "cpp",
              code: `#pragma once
#include <afxwin.h>

class CMainFrame : public CFrameWnd
{
public:
    CMainFrame();
};

class CMinimalMfcApp : public CWinApp
{
public:
    virtual BOOL InitInstance() override;
};

extern CMinimalMfcApp theApp;`,
            },
            {
              label: "MinimalMfcApp.cpp",
              language: "cpp",
              code: `#include "stdafx.h"
#include "MinimalMfcApp.h"

CMinimalMfcApp theApp;

CMainFrame::CMainFrame()
{
    Create(NULL, _T("MFC Minimal Application"));
}

BOOL CMinimalMfcApp::InitInstance()
{
    CWinApp::InitInstance();
    CMainFrame* pFrame = new CMainFrame();
    if (pFrame->GetSafeHwnd() == NULL)
    {
        delete pFrame;
        return FALSE;
    }

    m_pMainWnd = pFrame;
    pFrame->ShowWindow(m_nCmdShow);
    pFrame->UpdateWindow();
    return TRUE;
}`,
            },
          ],
        },
        {
          type: "callout",
          variant: "tip",
          title: "Best Practices & Common Pitfalls di VS 2010",
          items: [
            "JANGAN mengira MFC 'lebih lambat' dari Win32 murni: overhead Message Map hanyalah satu pencarian tabel linear/terstruktur saat dispatch, dampaknya nyaris tidak terukur dibanding biaya rendering GDI itu sendiri.",
            "Pitfall umum pemula: mencoba memanggil fungsi Win32 API mentah (misalnya ::GetWindowText) pada HWND yang sebenarnya sudah dibungkus CWnd: gunakan method CWnd::GetWindowText() agar konsisten dengan tipe CString/TCHAR proyek.",
            "Selalu ingat bahwa objek CWnd HANYALAH wrapper; jika HWND dihancurkan oleh Windows di luar sepengetahuan objek C++ (misalnya oleh DestroyWindow dari thread lain), pointer CWnd bisa menjadi 'orphan'. MFC menyediakan m_hWnd = NULL otomatis lewat PostNcDestroy() untuk sebagian besar skenario umum.",
          ],
        },
      ],
    },
    {
      id: "bab-1-2",
      title: "1.2 Alur Tersembunyi: WinMain -> AfxWinMain -> CWinApp::InitInstance -> Run() -> ExitInstance",
      blocks: [
        {
          type: "paragraph",
          text:
            "Kalau kamu baru pindah dari Win32, mungkin kamu bertanya, “WinMain() saya di mana?” Fungsinya tetap ada, tetapi MFC yang menyediakannya sebagai AfxWinMain, jadi kamu tidak perlu menulisnya di proyek. Linker tetap membutuhkan entry point WinMain. MFC menghubungkannya ke aplikasi selama proyek memiliki satu objek CWinApp global.",
        },
        {
          type: "paragraph",
          text:
            "Urutannya begini: sebelum program masuk ke fungsi utama, C++ membuat objek global seperti `CMyApp theApp;`. Constructor CWinApp mendaftarkan instance aplikasi itu agar bisa ditemukan framework. Saat Windows memulai proses, AfxWinMain mengambil instance tersebut, menjalankan inisialisasi MFC, lalu memanggil fungsi virtual milik aplikasi. Kamu cukup menulis kelas turunan dan menyiapkan perilakunya.",
        },
        {
          type: "list",
          items: [
            "AfxWinMain() dipanggil runtime sebagai WinMain sesungguhnya: melakukan inisialisasi low-level (AfxWinInit) lalu memanggil pApp->InitInstance().",
            "CWinApp::InitInstance(): titik masuk LOGIS aplikasi Anda. Di sinilah Anda meng-override untuk membuat jendela utama, mendaftarkan Document Template, memproses command line, dsb. WAJIB mengembalikan TRUE agar aplikasi lanjut berjalan.",
            "CWinThread::Run(): dipanggil setelah InitInstance() sukses. Inilah message loop (pengganti GetMessage/DispatchMessage manual) yang berjalan terus-menerus memproses antrian pesan Windows hingga WM_QUIT diterima.",
            "CWinApp::ExitInstance(): dipanggil otomatis sesaat SEBELUM proses benar-benar berakhir, tempat yang tepat untuk pembersihan resource global (lawan logis dari InitInstance).",
          ],
        },
        {
          type: "table",
          caption: "Tabel Referensi: Fungsi & Metode Kunci dalam Siklus Hidup Aplikasi",
          columns: ["Nama Fungsi/Metode", "Signature", "Return Type", "Penjelasan"],
          rows: [
            ["AfxWinMain", "int AfxWinMain(HINSTANCE hInstance, HINSTANCE hPrevInstance, LPTSTR lpCmdLine, int nCmdShow)", "int", "WinMain sesungguhnya, didefinisikan di dalam source MFC: menjembatani entry point OS ke objek CWinApp Anda."],
            ["CWinApp::InitInstance", "virtual BOOL InitInstance()", "BOOL", "Override wajib di kelas CWinApp turunan Anda. Tempat membuat jendela utama & inisialisasi logis aplikasi."],
            ["CWinThread::Run", "virtual int Run()", "int", "Implementasi message loop utama. Jarang di-override kecuali butuh idle processing kustom."],
            ["CWinApp::ExitInstance", "virtual int ExitInstance()", "int", "Dipanggil sebelum proses berakhir untuk cleanup resource global milik aplikasi."],
            ["AfxGetApp", "CWinApp* AfxGetApp()", "CWinApp*", "Mengakses instance CWinApp aktif dari mana saja dalam kode, tanpa variabel global eksplisit."],
            ["PreTranslateMessage", "virtual BOOL PreTranslateMessage(MSG* pMsg)", "BOOL", "Hook opsional sebelum TranslateMessage/DispatchMessage dipanggil di dalam Run(): umum dipakai menangani accelerator kustom."],
          ],
        },
        {
          type: "code",
          caption: "Implementasi lengkap siklus hidup CWinApp pada aplikasi SDI minimal",
          files: [
            {
              label: "MyApp.h",
              language: "cpp",
              code: `#pragma once
#include "resource.h"

// Deklarasi kelas aplikasi: WAJIB turun dari CWinApp
class CMyApp : public CWinApp
{
public:
    CMyApp();

    // Override virtual function siklus hidup
    virtual BOOL InitInstance() override;
    virtual int ExitInstance() override;

    DECLARE_MESSAGE_MAP()
};

// Deklarasi instance global: baris INI yang memicu seluruh mesin AfxWinMain
extern CMyApp theApp;`,
            },
            {
              label: "MyApp.cpp",
              language: "cpp",
              code: `#include "stdafx.h"
#include "MyApp.h"
#include "MainFrm.h"

// Instance tunggal ini WAJIB ada di global scope: constructor-nya
// mendaftarkan objek ke module state MFC sebelum WinMain dipanggil.
CMyApp theApp;

CMyApp::CMyApp() {}

BEGIN_MESSAGE_MAP(CMyApp, CWinApp)
END_MESSAGE_MAP()

BOOL CMyApp::InitInstance()
{
    // Baris ini WAJIB dipanggil untuk aplikasi ber-UI modern (Common Controls v6)
    CWinApp::InitInstance();
    AfxEnableControlContainer();

    // Membuat jendela utama secara eksplisit (pola paling sederhana tanpa Doc/View)
    CMainFrame* pFrame = new CMainFrame();
    m_pMainWnd = pFrame;
    pFrame->Create(NULL, _T("Aplikasi Siklus Hidup MFC"));

    m_pMainWnd->ShowWindow(m_nCmdShow);
    m_pMainWnd->UpdateWindow();

    return TRUE; // TRUE = lanjut ke Run(). FALSE = aplikasi langsung keluar.
}

int CMyApp::ExitInstance()
{
    // Tempat ideal membersihkan resource global (koneksi, handle, dsb)
    TRACE(_T("Aplikasi akan keluar, cleanup dijalankan di sini.\\n"));
    return CWinApp::ExitInstance();
}`,
            },
          ],
        },
        {
          type: "callout",
          variant: "warning",
          title: "Best Practices & Common Pitfalls di VS 2010",
          items: [
            "JANGAN membuat lebih dari satu instance CWinApp global dalam satu proyek: framework mengasumsikan singleton dan hanya instance pertama yang terdaftar dengan benar ke module state.",
            "Pitfall klasik: lupa memanggil CWinApp::InitInstance() dari base class saat meng-override InitInstance() sendiri. Tanpa ini, beberapa inisialisasi internal MFC (termasuk Common Controls & OLE jika dipakai) tidak berjalan, menyebabkan bug tampilan kontrol yang sulit dilacak.",
            "Mengembalikan FALSE dari InitInstance() TANPA menampilkan pesan error ke pengguna adalah pitfall UX umum: pengguna hanya melihat aplikasi 'tidak terbuka' tanpa penjelasan. Selalu beri AfxMessageBox() sebelum return FALSE jika inisialisasi gagal.",
          ],
        },
      ],
    },
    {
      id: "bab-1-3",
      title: "1.3 Konfigurasi Project Properties VS 2010: Static Library vs Shared DLL",
      blocks: [
        {
          type: "paragraph",
          text:
            "Saat membuat proyek lewat MFC Application Wizard di Visual Studio 2010, kamu akan memilih cara aplikasi memakai MFC: “Use MFC in a Static Library” atau “Use MFC in a Shared DLL”. Pengaturannya ada di Project Properties → General → MFC Use. Pilihan ini memengaruhi ukuran EXE dan apa saja yang harus tersedia di komputer pengguna.",
        },
        {
          type: "paragraph",
          text:
            "Pada mode Static Library, linker memasukkan bagian MFC yang dibutuhkan langsung ke file EXE saat proses build. EXE jadi lebih besar, tetapi tidak perlu mencari DLL MFC terpisah di komputer pengguna. Tetap perhatikan kebutuhan Visual C++ Runtime lain yang dipakai proyek.",
        },
        {
          type: "paragraph",
          text:
            "Pada mode Shared DLL, EXE hanya membawa kode aplikasi, lalu memakai MFC dari DLL seperti mfc100.dll untuk Release atau mfc100d.dll untuk Debug. Ukuran EXE lebih kecil, tetapi komputer tujuan harus memiliki runtime Visual C++ 2010 yang sesuai. Kalau DLL yang dibutuhkan tidak ada, aplikasi gagal dibuka dengan pesan bahwa MFC100.dll hilang.",
        },
        {
          type: "table",
          caption: "Tabel Perbandingan Static Library vs Shared DLL Linking MFC di VS 2010",
          columns: ["Kriteria", "Static Library", "Shared DLL"],
          rows: [
            ["Ukuran file .exe", "Besar (seluruh kode MFC ikut ter-embed)", "Kecil (hanya kode aplikasi spesifik)"],
            ["Dependency saat deployment", "Minimal: tidak perlu redistributable MFC", "Wajib install VC++ 2010 Redistributable Package di mesin target"],
            ["Waktu loading proses", "Sedikit lebih cepat (tidak ada overhead loading DLL eksternal)", "Sedikit overhead loading DLL, namun DLL bisa di-cache OS antar-aplikasi"],
            ["Berbagi memori antar aplikasi", "Tidak: tiap .exe punya salinan kode MFC sendiri di RAM", "Ya: banyak aplikasi MFC berjalan bersamaan bisa berbagi satu salinan DLL di memori"],
            ["Kemudahan patch keamanan MFC", "Sulit: perlu rebuild & redistribusi ulang .exe", "Mudah: cukup update DLL redistributable di sistem"],
            ["Preprocessor define yang aktif", "_AFXDLL TIDAK terdefinisi", "_AFXDLL terdefinisi otomatis oleh Wizard"],
          ],
        },
        {
          type: "table",
          caption: "API yang umum dipakai tanpa bergantung pada mode linking",
          columns: ["Nama Fungsi", "Signature / Parameter", "Return Type", "Penjelasan"],
          rows: [
            ["CWinApp::InitInstance", "virtual BOOL InitInstance()", "BOOL", "Inisialisasi aplikasi tetap menjadi entry point logis baik MFC di-link statis maupun sebagai DLL."],
            ["CWinApp::ExitInstance", "virtual int ExitInstance()", "int", "Hook cleanup aplikasi; mode linking tidak mengubah kontrak lifecycle ini."],
            ["AfxGetApp", "CWinApp* AfxGetApp()", "CWinApp*", "Mengembalikan objek CWinApp aktif; berguna untuk akses state aplikasi."],
            ["AfxGetInstanceHandle", "HINSTANCE AfxGetInstanceHandle()", "HINSTANCE", "Mengambil instance handle modul untuk resource/API Win32."],
          ],
        },
        {
          type: "code",
          caption: "Mendeteksi mode linking MFC secara programatik & dampaknya pada kode",
          files: [
            {
              label: "stdafx.h",
              language: "cpp",
              code: `// Baris ini di stdafx.h menentukan FITUR yang dikompilasi, bukan mode linking,
// namun sering disandingkan dengan pengaturan Shared DLL untuk aplikasi modern.
#ifndef VC_EXTRALEAN
#define VC_EXTRALEAN   // Mengecualikan header jarang-dipakai dari Windows agar build lebih cepat
#endif

#include "targetver.h"
#include <afxwin.h>          // Kelas inti MFC & standard component
#include <afxext.h>          // Ekstensi MFC (CFormView, dsb)

#ifndef _AFX_NO_OLE_SUPPORT
#include <afxdtctl.h>
#endif
#ifndef _AFX_NO_AFXCMN_SUPPORT
#include <afxcmn.h>          // Dukungan Windows Common Controls (CListCtrl, dll)
#endif
#include <afxcontrolbars.h>  // Dukungan MFC Feature Pack: ribbon & control bars (VS2010+)`,
            },
            {
              label: "CheckLinkMode.cpp",
              language: "cpp",
              code: `#include "stdafx.h"

void LogLinkingMode()
{
#ifdef _AFXDLL
    // _AFXDLL otomatis terdefinisi oleh Project Wizard jika Anda memilih
    // "Use MFC in a Shared DLL" di Project Properties -> General.
    TRACE(_T("Build ini LINK terhadap MFC Shared DLL (mfc100.dll / mfc100d.dll)\\n"));
#else
    TRACE(_T("Build ini LINK secara STATIC: kode MFC ikut ter-embed ke .exe\\n"));
#endif
}`,
            },
          ],
        },
        {
          type: "callout",
          variant: "warning",
          title: "Best Practices & Common Pitfalls di VS 2010",
          items: [
            "Untuk aplikasi internal perusahaan yang mendistribusikan di lingkungan terkontrol (sudah pasti ada Redistributable terpasang), Shared DLL lebih disarankan demi ukuran file lebih kecil & kemudahan patch keamanan.",
            "Untuk aplikasi standalone yang dibagikan ke publik luas tanpa jaminan prasyarat sistem, Static Library jauh lebih aman untuk menghindari keluhan 'missing DLL' dari pengguna awam.",
            "Pitfall fatal: mengubah pengaturan ini di tengah proyek besar tanpa melakukan Rebuild Solution penuh (bukan sekadar Build): sisa object file (.obj) lama yang dikompilasi dengan define _AFXDLL berbeda bisa menyebabkan linker error aneh seperti 'unresolved external symbol' atau bahkan crash runtime yang sulit dilacak.",
          ],
        },
      ],
    },
    {
      id: "bab-1-4",
      title: "1.4 Manajemen Karakter Unicode vs Multi-Byte: TCHAR, LPCTSTR, _T(\"\"), CStringW vs CStringA",
      blocks: [
        {
          type: "paragraph",
          text:
            "Proyek MFC baru di Visual Studio biasanya memakai Unicode, dengan karakter berbasis wchar_t dan pengodean UTF-16. Namun, kamu mungkin tetap bertemu codebase lama, library pihak ketiga, atau API yang memakai MBCS. Supaya kode bisa dibangun dalam kedua mode tanpa ditulis dua kali, Windows menyediakan tipe generik seperti TCHAR dan makro terkait.",
        },
        {
          type: "paragraph",
          text:
            "TCHAR menyesuaikan diri dengan pengaturan proyek. Saat _UNICODE aktif, TCHAR setara dengan wchar_t; pada build MBCS, ia setara dengan char. Pola yang sama terlihat pada LPTSTR untuk pointer yang bisa diubah, LPCTSTR untuk pointer baca-saja, dan CString yang mengikuti tipe karakter proyek.",
        },
        {
          type: "paragraph",
          text:
            "Bug yang sering bikin bingung muncul saat kamu menulis literal seperti `\"Halo\"` lalu mengirimkannya ke parameter LPCTSTR. Pada build Unicode, LPCTSTR mengharapkan string lebar, sedangkan literal itu bertipe `const char[]`, sehingga tipe tidak cocok. Tulis `_T(\"Halo\")`; makro tersebut menyesuaikan literal dengan mode proyek dan memungkinkan sumber yang sama dipakai untuk build Unicode maupun MBCS.",
        },
        {
          type: "paragraph",
          text:
            "Kalau sebuah API meminta format tertentu, gunakan CStringA atau CStringW secara eksplisit. CStringA selalu menyimpan karakter `char`, sedangkan CStringW memakai `wchar_t`. Ini berguna saat berhubungan dengan library yang menetapkan format string tertentu, apa pun pengaturan Unicode proyekmu. Ingat, UTF-8 perlu dikonversi dengan benar; CStringA sendiri tidak otomatis berarti teksnya UTF-8.",
        },
        {
          type: "table",
          caption: "Tabel Referensi: Sistem Tipe Karakter Generik MFC/Win32",
          columns: ["Tipe/Makro", "Signature/Definisi", "Representasi saat Unicode", "Representasi saat MBCS"],
          rows: [
            ["TCHAR", "typedef (kondisional via preprocessor)", "wchar_t (2 byte)", "char (1 byte)"],
            ["LPCTSTR", "typedef const TCHAR*", "const wchar_t*", "const char*"],
            ["LPTSTR", "typedef TCHAR*", "wchar_t*", "char*"],
            ["_T(x) / _TEXT(x)", "makro preprocessor pembungkus literal", "L\"x\" (wide literal)", "\"x\" (literal biasa)"],
            ["CString", "CStringT<TCHAR, StrTraitMFC<TCHAR>>", "setara CStringW", "setara CStringA"],
            ["CStringA", "CStringT<char, ...>: TIDAK kondisional", "tetap narrow char", "tetap narrow char"],
            ["CStringW", "CStringT<wchar_t, ...>: TIDAK kondisional", "tetap wide wchar_t", "tetap wide wchar_t"],
          ],
        },
        {
          type: "table",
          caption: "API string MFC dan parameter karakter",
          columns: ["Nama Fungsi", "Signature / Parameter", "Return Type", "Penjelasan"],
          rows: [
            ["CWnd::SetWindowText", "BOOL SetWindowText(LPCTSTR lpszString)", "BOOL", "Menerima string generik yang harus cocok dengan Character Set proyek."],
            ["CString::GetString", "LPCTSTR GetString() const", "LPCTSTR", "Mengakses buffer const dengan representasi TCHAR yang berlaku."],
            ["CString::GetLength", "int GetLength() const", "int", "Mengembalikan jumlah unit karakter CString, bukan jumlah byte UTF-8."],
            ["CString::Format", "void Format(LPCTSTR format, ...)", "void", "Memformat teks; format specifier harus sesuai dengan tipe argumen dan build."],
          ],
        },
        {
          type: "code",
          caption: "Konversi aman antara CString, CStringA, CStringW, dan const char* pada build Unicode",
          files: [
            {
              label: "StringConversion.h",
              language: "cpp",
              code: `#pragma once
#include <afxstr.h>

// Helper mengilustrasikan pola konversi string yang AMAN di build Unicode
class CStringHelperDemo
{
public:
    static void DemoKonversiAman();
};`,
            },
            {
              label: "StringConversion.cpp",
              language: "cpp",
              code: `#include "stdafx.h"
#include "StringConversion.h"
#include <atlconv.h>  // Dibutuhkan untuk makro USES_CONVERSION / W2A / A2W

void CStringHelperDemo::DemoKonversiAman()
{
    // 1. CString generik: otomatis wide pada build Unicode (paling umum dipakai)
    CString strNama = _T("Microsoft Visual Studio 2010");

    // 2. Memaksa representasi SELALU narrow, terlepas setting proyek
    CStringA strNamaAnsi(strNama); // Konversi implisit CString(wide) -> CStringA(narrow)

    // 3. Memaksa representasi SELALU wide
    CStringW strNamaWide(strNama);

    // 4. Konversi ke const char* MURNI (dibutuhkan API/library pihak-ketiga lama)
    //    TIDAK BOLEH langsung: const char* p = strNama; <-- ERROR di build Unicode!
    USES_CONVERSION;
    const char* pszAnsi = T2A(strNama); // Makro ATL, aman untuk konversi sementara

    TRACE(_T("Panjang CString (TCHAR): %d\\n"), strNama.GetLength());
    TRACE(_T("Panjang CStringA (selalu narrow): %d\\n"), strNamaAnsi.GetLength());
}`,
            },
          ],
        },
        {
          type: "callout",
          variant: "danger",
          title: "Best Practices & Common Pitfalls di VS 2010",
          items: [
            "Pitfall #1 paling terkenal: 'CString ke const char*' langsung tanpa konversi eksplisit pada build Unicode. Kode seperti 'const char* p = myCString;' akan GAGAL compile di build Unicode karena operator LPCTSTR mengembalikan const wchar_t*, bukan const char*. Gunakan CT2A/T2A dari <atlconv.h>, atau CStringA(myCString) secara eksplisit.",
            "Pitfall #2: menulis literal string tanpa _T() dan mengopernya langsung ke fungsi ber-parameter LPCTSTR (misal SetWindowText(\"Judul\")). Pada build Unicode VS2010 ini akan error compile. SELALU biasakan _T(\"...\") atau gunakan CString sejak awal penulisan kode baru.",
            "Pitfall #3: menghitung panjang string dengan asumsi 1 byte = 1 karakter (misal strlen() langsung pada buffer TCHAR). Pada build Unicode, gunakan _tcslen() (versi generik dari strlen/wcslen) atau cukup andalkan CString::GetLength() yang sudah correct secara mode build.",
            "Pitfall #4: hardcode ukuran buffer dalam byte, bukan dalam karakter, saat memanggil API seperti GetWindowText(buffer, size): pastikan 'size' dihitung sebagai jumlah TCHAR (karakter), bukan byte mentah, karena pada Unicode 1 karakter = 2 byte.",
          ],
        },
      ],
    },
  ],
};

export const chapter2 = {
  id: "bab-2",
  number: 2,
  partId: "part-1",
  title: "Bab 2: Hierarki Kelas Utama (CObject) & Koleksi Data",
  status: "ready",
  estimatedMinutes: 60,
  summary:
    "Kita akan membedah fasilitas yang diwarisi banyak kelas dari CObject, lalu melihat peran CCmdTarget dan CWnd. Kamu juga akan belajar memilih collection class serta memakai tipe geometri dan waktu yang disediakan MFC.",
  subChapters: [
    {
      id: "bab-2-1",
      title: "2.1 Bedah Internal CObject: Serialization, CRuntimeClass/RUNTIME_CLASS, Dump & AssertValid",
      blocks: [
        {
          type: "paragraph",
          text:
            "Banyak kelas MFC berawal dari CObject, tetapi kelas ringan seperti CString, CPoint, dan CRect sengaja tidak mewarisinya. Alasannya akan kita bahas di sub-bab 2.4. CObject terutama memberi kelas turunannya tiga fasilitas: informasi tipe MFC melalui CRuntimeClass, serialisasi lewat CArchive, dan dukungan diagnostic dumping saat debugging.",
        },
        {
          type: "paragraph",
          text:
            "Mengapa MFC punya CRuntimeClass, padahal C++ juga punya dynamic_cast dan typeid? MFC hadir sebelum RTTI standar C++ matang. Selain faktor sejarah, CRuntimeClass punya kemampuan khusus: framework bisa membuat objek berdasarkan descriptor kelas saat program berjalan. CDocTemplate memanfaatkan kemampuan ini untuk membuat turunan CDocument atau CView tanpa harus mengetahui kelas konkretnya saat compile time.",
        },
        {
          type: "paragraph",
          text:
            "Ada tiga tingkat makro yang bisa kamu pilih sesuai kebutuhan. DECLARE_DYNAMIC memberi akses ke IsKindOf() dan GetRuntimeClass(), tetapi tidak membuat objek. DECLARE_DYNCREATE menambahkan CreateObject(). DECLARE_SERIAL juga menambahkan dukungan CArchive. Pasangkan masing-masing dengan IMPLEMENT_DYNAMIC, IMPLEMENT_DYNCREATE, atau IMPLEMENT_SERIAL di file .cpp.",
        },
        {
          type: "list",
          items: [
            "Dump(CDumpContext& dc) const: virtual function untuk mencetak state internal objek ke jendela Output debugger, hanya aktif pada build _DEBUG.",
            "AssertValid() const: virtual function untuk memvalidasi invariant internal objek (misal pointer tidak NULL, index dalam rentang valid), dipanggil otomatis oleh ASSERT_VALID() macro.",
            "Serialize(CArchive& ar): virtual function tempat Anda menulis logika operator<< dan operator>> kustom untuk menyimpan/memuat state objek dari/ke CArchive.",
            "GetRuntimeClass() const: mengembalikan pointer CRuntimeClass* yang mendeskripsikan tipe konkret objek saat runtime, dasar dari IsKindOf().",
          ],
        },
        {
          type: "table",
          caption: "Tabel Referensi: Tiga Tingkatan Macro RTTI/Serialization CObject",
          columns: ["Macro Pair (Header/Impl)", "Kapabilitas", "Dipakai Untuk", "Contoh Kelas MFC yang Memakai"],
          rows: [
            ["DECLARE_DYNAMIC / IMPLEMENT_DYNAMIC", "IsKindOf(), GetRuntimeClass(): RTTI murni saja", "Kelas yang hanya butuh pengecekan tipe runtime, tanpa factory/serialization", "CWnd dan sebagian besar kelas kontrol UI"],
            ["DECLARE_DYNCREATE / IMPLEMENT_DYNCREATE", "Seluruh kapabilitas DYNAMIC + CreateObject() dinamis", "Kelas yang perlu dibuat instance-nya secara dinamis oleh framework (tanpa tahu tipe konkret)", "CDocument, CView, CFrameWnd turunan pada Document Template"],
            ["DECLARE_SERIAL / IMPLEMENT_SERIAL", "Seluruh kapabilitas DYNCREATE + dukungan CArchive penuh", "Kelas data yang perlu disimpan/dimuat ke file biner", "CDocument turunan Anda sendiri yang menyimpan data ke disk"],
          ],
        },
        {
          type: "table",
          caption: "Tabel Referensi API CObject",
          columns: ["Nama Fungsi", "Signature / Parameter", "Return Type", "Penjelasan"],
          rows: [
            ["GetRuntimeClass", "virtual CRuntimeClass* GetRuntimeClass() const", "CRuntimeClass*", "Mengembalikan metadata kelas runtime objek konkret."],
            ["IsKindOf", "BOOL IsKindOf(const CRuntimeClass* pClass) const", "BOOL", "Memeriksa apakah objek adalah instance kelas atau turunannya."],
            ["Serialize", "virtual void Serialize(CArchive& ar)", "void", "Hook virtual untuk menyimpan/memuat state; kelas harus mengimplementasikan formatnya."],
            ["Dump", "virtual void Dump(CDumpContext& dc) const", "void", "Menulis informasi objek ke diagnostic dump pada build debug."],
            ["AssertValid", "virtual void AssertValid() const", "void", "Memeriksa invariant objek saat debug; tidak menggantikan validasi input produksi."],
          ],
        },
        {
          type: "code",
          caption: "Implementasi lengkap kelas data kustom dengan DECLARE_SERIAL dan diagnostic dumping",
          files: [
            {
              label: "Produk.h",
              language: "cpp",
              code: `#pragma once
#include <afx.h>

// Kelas data murni (bukan UI) yang perlu disimpan ke file & divalidasi saat debug.
class CProduk : public CObject
{
    DECLARE_SERIAL(CProduk)  // Tingkat tertinggi: RTTI + DynCreate + Serialization

public:
    CProduk();                                  // Constructor default WAJIB ada untuk Serialization
    CProduk(const CString& nama, double harga);

    virtual void Serialize(CArchive& ar) override;
    virtual void Dump(CDumpContext& dc) const override;
    virtual void AssertValid() const override;

private:
    CString m_strNama;
    double  m_dHarga;
};`,
            },
            {
              label: "Produk.cpp",
              language: "cpp",
              code: `#include "stdafx.h"
#include "Produk.h"

#ifdef _DEBUG
#define new DEBUG_NEW
#endif

// Parameter ketiga (1) adalah nomor versi skema: WAJIB dinaikkan jika struktur
// data berubah di masa depan, agar file lama tetap bisa dibaca dengan penanganan versi.
IMPLEMENT_SERIAL(CProduk, CObject, 1)

CProduk::CProduk() : m_dHarga(0.0) {}

CProduk::CProduk(const CString& nama, double harga)
    : m_strNama(nama), m_dHarga(harga) {}

void CProduk::Serialize(CArchive& ar)
{
    CObject::Serialize(ar); // Konvensi: selalu panggil base class dulu

    if (ar.IsStoring())
    {
        // operator<< : menulis data KE archive (menyimpan)
        ar << m_strNama << m_dHarga;
    }
    else
    {
        // operator>> : membaca data DARI archive (memuat)
        ar >> m_strNama >> m_dHarga;
    }
}

void CProduk::Dump(CDumpContext& dc) const
{
    CObject::Dump(dc);
    dc << _T("CProduk: nama=") << m_strNama << _T(", harga=") << m_dHarga << _T("\\n");
}

void CProduk::AssertValid() const
{
    CObject::AssertValid();
    ASSERT(m_dHarga >= 0.0); // Invariant: harga tidak boleh negatif
    ASSERT(!m_strNama.IsEmpty());
}`,
            },
          ],
        },
        {
          type: "callout",
          variant: "warning",
          title: "Best Practices & Common Pitfalls di VS 2010",
          items: [
            "Pitfall paling sering: lupa menyediakan constructor default (tanpa parameter) pada kelas ber-DECLARE_SERIAL. Mekanisme CArchive memerlukan constructor default untuk membuat objek kosong sebelum mengisi data lewat Serialize() saat loading: tanpa ini, kompilasi akan gagal pada baris IMPLEMENT_SERIAL.",
            "Pitfall kedua: menaikkan struktur data (menambah/menghapus member) tanpa menaikkan nomor versi skema di IMPLEMENT_SERIAL: menyebabkan file lama yang disimpan versi sebelumnya gagal dibaca (data corrupt/salah baca) tanpa pesan error yang jelas.",
            "Dump() dan AssertValid() HANYA berjalan pada build _DEBUG: kompilasi Release otomatis mengosongkan tubuh fungsinya (atau tidak dipanggil sama sekali via ASSERT_VALID), sehingga TIDAK ADA dampak performa produksi, aman digunakan secara liberal saat development.",
          ],
        },
      ],
    },
    {
      id: "bab-2-2",
      title: "2.2 Kelas Dasar CCmdTarget dan CWnd",
      blocks: [
        {
          type: "paragraph",
          text:
            "CCmdTarget mewarisi CObject lalu menambahkan dukungan Message Map dan Command Routing. Ini menjelaskan satu hal penting: penerima command tidak harus berupa jendela. CDocument dan CWinThread juga bisa menangani command karena keduanya termasuk keluarga CCmdTarget, meskipun keduanya bukan kontrol visual.",
        },
        {
          type: "paragraph",
          text:
            "CWnd menambahkan hubungan dengan HWND lewat member m_hWnd. Karena itu CWnd disebut wrapper: metodenya bekerja pada jendela Windows yang diwakili handle tersebut. Bedakan CWnd dari CCmdTarget. CDocument tidak punya HWND, tetapi tetap dapat menerima command karena mewarisi kemampuan dari CCmdTarget.",
        },
        {
          type: "table",
          caption: "Tabel Referensi Kelas & Metode Kunci: CCmdTarget vs CWnd",
          columns: ["Nama Fungsi/Metode", "Signature", "Return Type", "Penjelasan"],
          rows: [
            ["CCmdTarget::OnCmdMsg", "virtual BOOL OnCmdMsg(UINT nID, int nCode, void* pExtra, AFX_CMDHANDLERINFO* pHandlerInfo)", "BOOL", "Jantung mekanisme Command Routing: dipanggil berantai dari View ke Doc ke Frame ke App hingga ada yang menangani."],
            ["CWnd::Create", "virtual BOOL Create(LPCTSTR lpszClassName, LPCTSTR lpszWindowName, DWORD dwStyle, const RECT& rect, CWnd* pParentWnd, UINT nID, CCreateContext* pContext = NULL)", "BOOL", "Membuat HWND sesungguhnya dan mengikatnya ke objek CWnd: inilah titik di mana m_hWnd terisi."],
            ["CWnd::GetSafeHwnd", "HWND GetSafeHwnd() const", "HWND", "Mengembalikan m_hWnd, atau NULL dengan aman jika objek CWnd* adalah NULL (tidak crash seperti akses langsung this->m_hWnd pada pointer NULL)."],
            ["CWnd::FromHandle", "static CWnd* PASCAL FromHandle(HWND hWnd)", "CWnd*", "Mencari/membuat wrapper CWnd dari sebuah HWND mentah: kebalikan arah dari m_hWnd."],
            ["CCmdTarget::IsKindOf", "BOOL IsKindOf(const CRuntimeClass* pClass) const", "BOOL", "Diwariskan dari CObject: mengecek apakah objek ini merupakan instance dari kelas tertentu atau turunannya."],
          ],
        },
        {
          type: "code",
          caption: "Mengilustrasikan bahwa CDocument (non-window) dan CWnd (window) sama-sama bisa menangani Command",
          files: [
            {
              label: "DemoCmdTarget.h",
              language: "cpp",
              code: `#pragma once
#include <afxwin.h>

// CDocument TIDAK mewarisi CWnd, tapi tetap bisa menangani ON_COMMAND
// karena basisnya adalah CCmdTarget: bukti bahwa Message Map bukan monopoli jendela.
class CLaporanDoc : public CDocument
{
    DECLARE_DYNCREATE(CLaporanDoc)
protected:
    afx_msg void OnExportLaporan();
    DECLARE_MESSAGE_MAP()
};`,
            },
            {
              label: "DemoCmdTarget.cpp",
              language: "cpp",
              code: `#include "stdafx.h"
#include "DemoCmdTarget.h"

IMPLEMENT_DYNCREATE(CLaporanDoc, CDocument)

BEGIN_MESSAGE_MAP(CLaporanDoc, CDocument)
    // Command Message ditangani langsung di objek non-window ini!
    ON_COMMAND(ID_FILE_EXPORT_LAPORAN, &CLaporanDoc::OnExportLaporan)
END_MESSAGE_MAP()

void CLaporanDoc::OnExportLaporan()
{
    // GetSafeHwnd() dipakai hanya jika butuh HWND window aktif, misal via GetView()
    TRACE(_T("Export laporan dieksekusi dari objek CDocument (tanpa HWND sendiri)\\n"));
}`,
            },
          ],
        },
        {
          type: "callout",
          variant: "tip",
          title: "Best Practices & Common Pitfalls di VS 2010",
          items: [
            "Selalu gunakan GetSafeHwnd() alih-alih mengakses m_hWnd secara langsung ketika pointer objek CWnd berpotensi NULL, terutama pada kode yang dijalankan saat urutan inisialisasi/destruksi jendela belum pasti.",
            "Pitfall umum: mengira CDocument bisa langsung memanggil method visual seperti ShowWindow(): ini TIDAK mungkin karena CDocument tidak mewarisi CWnd. Jika butuh manipulasi visual dari CDocument, akses CView terkait lewat GetFirstViewPosition()/GetNextView() terlebih dahulu.",
            "Saat membuat kelas kustom turunan CCmdTarget murni (bukan CWnd) untuk menangani command non-UI, pastikan kelas itu terdaftar dalam rantai OnCmdMsg (biasanya via CDocument atau CWinApp) agar command benar-benar ter-routing ke sana.",
          ],
        },
      ],
    },
    {
      id: "bab-2-3",
      title: "2.3 Template & Non-Template Collection Classes (CArray, CList, CMap, CStringArray)",
      blocks: [
        {
          type: "paragraph",
          text:
            "Koleksi MFC hadir dalam dua gaya. Kelas lama seperti CStringArray, CObArray, dan CPtrArray dibuat untuk tipe tertentu, sebelum dukungan template C++ tersedia luas. Kelas template seperti CArray<TYPE, ARG_TYPE>, CList<TYPE, ARG_TYPE>, dan CMap<KEY, ARG_KEY, VALUE, ARG_VALUE> lebih fleksibel: kamu bisa menentukan tipe elemen sendiri dan compiler membantu memeriksa kecocokannya.",
        },
        {
          type: "paragraph",
          text:
            "Pilih koleksi berdasarkan cara kamu mengakses datanya. CArray dan CStringArray menyimpan elemen berurutan, jadi akses lewat indeks cepat, tetapi menyisipkan di tengah perlu menggeser elemen berikutnya. CList memudahkan sisip atau hapus setelah kamu menemukan POSITION, tetapi pencarian berdasarkan indeks harus menelusuri node. CMap mencari nilai lewat key dengan cepat secara rata-rata, tetapi tidak menjaga urutan penyisipan. Inilah alasan memahami Big-O membantu sebelum memilih koleksi.",
        },
        {
          type: "table",
          caption: "Tabel Referensi: Kompleksitas & Kapan Memakai Setiap Collection Class",
          columns: ["Collection Class", "Struktur Internal", "Akses By-Index", "Insert/Delete di Tengah", "Kapan Dipakai"],
          rows: [
            ["CArray<TYPE,ARG_TYPE>", "Array kontigu (mirip std::vector)", "O(1) sangat cepat", "O(n): harus geser elemen", "Data yang sering diakses by-index / diiterasi berurutan, jarang insert di tengah"],
            ["CList<TYPE,ARG_TYPE>", "Doubly-linked list", "O(n): harus telusuri node", "O(1) jika sudah punya POSITION", "Antrian/stack, data yang sering insert/delete di tengah/ujung"],
            ["CMap<K,AK,V,AV>", "Hash table", "O(1) rata-rata by-key (bukan by-index)", "O(1) rata-rata by-key", "Lookup cepat berdasarkan key unik (mis. ID -> Object)"],
            ["CStringArray", "Array kontigu non-template, khusus CString", "O(1)", "O(n)", "Daftar string sederhana tanpa perlu template, kompatibilitas kode lama"],
            ["CObArray", "Array kontigu non-template, menyimpan CObject*", "O(1)", "O(n)", "Daftar pointer objek CObject turunan pada codebase lama pra-template"],
          ],
        },
        {
          type: "table",
          caption: "Tabel Referensi API koleksi MFC",
          columns: ["Nama Fungsi", "Signature / Parameter", "Return Type", "Penjelasan"],
          rows: [
            ["CArray::Add", "INT_PTR Add(ARG_TYPE newElement)", "INT_PTR", "Menambahkan elemen di akhir dan mengembalikan indeksnya."],
            ["CArray::GetAt", "TYPE& GetAt(INT_PTR nIndex) const", "TYPE&", "Mengakses elemen dengan indeks; akses acak array bersifat konstan."],
            ["CList::AddTail", "POSITION AddTail(ARG_TYPE newElement)", "POSITION", "Menambahkan node di ekor dan mengembalikan posisi node."],
            ["CList::GetNext", "TYPE& GetNext(POSITION& rPosition)", "TYPE&", "Mengambil node dan memajukan POSITION untuk iterasi list."],
            ["CMap::Lookup", "BOOL Lookup(ARG_KEY key, VALUE& value) const", "BOOL", "Mencari value berdasarkan key dan mengembalikan apakah key ditemukan."],
            ["CStringArray::GetAt", "CString GetAt(INT_PTR nIndex) const", "CString", "Mengambil string pada indeks tertentu dari koleksi non-template."],
          ],
        },
        {
          type: "code",
          caption: "Perbandingan penggunaan CArray (template) vs CStringArray (non-template) dan CMap",
          files: [
            {
              label: "KoleksiDemo.h",
              language: "cpp",
              code: `#pragma once
#include <afxtempl.h>  // WAJIB di-include untuk CArray, CList, CMap template
#include <afxcoll.h>   // WAJIB di-include untuk CStringArray, CObArray (non-template)

struct Mahasiswa
{
    CString nama;
    int     nilai;
};

class CKoleksiDemo
{
public:
    void JalankanDemo();

private:
    CArray<Mahasiswa, const Mahasiswa&> m_arrMahasiswa; // Template: tipe custom struct
    CStringArray                         m_arrNamaKelas;  // Non-template: khusus CString
    CMap<int, int, CString, CString&>    m_mapIdKeNama;   // Template: hash table key int -> CString
};`,
            },
            {
              label: "KoleksiDemo.cpp",
              language: "cpp",
              code: `#include "stdafx.h"
#include "KoleksiDemo.h"

void CKoleksiDemo::JalankanDemo()
{
    // --- CArray<Mahasiswa> (template, type-safe, akses by-index O(1)) ---
    Mahasiswa m1 = { _T("Andi"), 90 };
    m_arrMahasiswa.Add(m1);
    m_arrMahasiswa.SetAt(0, m1);           // Akses langsung by-index: sangat cepat
    Mahasiswa mBaca = m_arrMahasiswa.GetAt(0);

    // --- CStringArray (non-template, khusus CString, API mirip CArray) ---
    m_arrNamaKelas.Add(_T("Kelas A"));
    m_arrNamaKelas.Add(_T("Kelas B"));
    CString strKelasPertama = m_arrNamaKelas.GetAt(0);

    // --- CMap<int, CString> (template hash table, lookup by-key O(1) rata-rata) ---
    m_mapIdKeNama.SetAt(101, _T("Andi"));
    m_mapIdKeNama.SetAt(102, _T("Budi"));

    CString strNamaDitemukan;
    if (m_mapIdKeNama.Lookup(101, strNamaDitemukan))
    {
        TRACE(_T("Ditemukan: %s\\n"), strNamaDitemukan);
    }

    // Iterasi CMap WAJIB pakai POSITION, bukan index numerik biasa
    POSITION pos = m_mapIdKeNama.GetStartPosition();
    while (pos != NULL)
    {
        int nKey; CString strValue;
        m_mapIdKeNama.GetNextAssoc(pos, nKey, strValue);
        TRACE(_T("Key=%d, Value=%s\\n"), nKey, strValue);
    }
}`,
            },
          ],
        },
        {
          type: "callout",
          variant: "warning",
          title: "Best Practices & Common Pitfalls di VS 2010",
          items: [
            "Pitfall performa klasik: memanggil InsertAt(0, ...) berulang kali dalam loop besar pada CArray: setiap pemanggilan men-trigger pergeseran O(n) seluruh elemen, mengubah loop menjadi O(n^2). Jika butuh insert depan yang sering, pertimbangkan CList.",
            "Parameter kedua template CArray<TYPE, ARG_TYPE> (ARG_TYPE) sering disalahpahami pemula: ini adalah tipe parameter untuk fungsi seperti Add()/SetAt() guna menghindari copy berlebih pada objek besar; konvensi umum adalah 'const TYPE&' untuk struct/class besar.",
            "Lupa #include <afxtempl.h> adalah penyebab umum error compile 'CArray: no appropriate default constructor' atau sejenisnya: header ini terpisah dari <afxcoll.h> (non-template) dan tidak otomatis ikut ter-include oleh afxwin.h.",
            "CMap TIDAK menjaga urutan penyisipan data saat iterasi via POSITION: jangan berasumsi urutan GetNextAssoc() akan sama dengan urutan SetAt() yang Anda lakukan.",
          ],
        },
      ],
    },
    {
      id: "bab-2-4",
      title: "2.4 Kelas Utilitas: CPoint, CRect, CSize, CTime, CTimeSpan",
      blocks: [
        {
          type: "paragraph",
          text:
            "CPoint, CRect, CSize, CTime, dan CTimeSpan sengaja tidak mewarisi CObject. Kelas-kelas kecil ini sering dipakai dalam jumlah banyak, termasuk saat menggambar ulang layar, jadi menghindari overhead vtable bisa bermanfaat. CPoint, CRect, dan CSize juga dirancang agar tata letak datanya cocok dengan POINT, RECT, dan SIZE milik Win32. Ikuti tipe yang diminta API dan hindari cast sembarangan; gunakan konversi yang sesuai bila tipenya tidak cocok.",
        },
        {
          type: "paragraph",
          text:
            "Gunakan CPoint untuk koordinat, CSize untuk dimensi, dan CRect untuk batas persegi panjang. CRect juga punya helper seperti PtInRect(), IntersectRect(), dan NormalizeRect(). Untuk waktu, CTime mewakili waktu kalender, sedangkan CTimeSpan mewakili durasi. Karena itu, mengurangi dua CTime menghasilkan CTimeSpan, dan menambahkan durasi ke CTime menghasilkan waktu baru.",
        },
        {
          type: "table",
          caption: "Tabel Referensi Kelas & Metode Kunci: Kelas Utilitas Geometri & Waktu",
          columns: ["Kelas/Metode", "Signature", "Return Type", "Penjelasan"],
          rows: [
            ["CRect::PtInRect", "BOOL PtInRect(POINT point) const", "BOOL", "Mengecek apakah sebuah titik koordinat berada di dalam area rectangle: dipakai luas untuk hit-testing mouse click."],
            ["CRect::Width / Height", "int Width() const / int Height() const", "int", "Menghitung lebar (right-left) atau tinggi (bottom-top) rectangle."],
            ["CRect::IntersectRect", "BOOL IntersectRect(LPCRECT lpRect1, LPCRECT lpRect2)", "BOOL", "Menghitung irisan dua rectangle, menyimpan hasilnya ke *this: FALSE jika tidak ada irisan sama sekali."],
            ["CSize::operator+", "CSize operator+(SIZE size) const", "CSize", "Operator overload untuk menjumlahkan dua dimensi ukuran secara intuitif."],
            ["CTime::GetCurrentTime", "static CTime PASCAL GetCurrentTime()", "CTime", "Mengambil waktu sistem saat ini sebagai objek CTime."],
            ["CTime::Format", "CString Format(LPCTSTR pszFormat) const", "CString", "Memformat CTime menjadi CString sesuai format strftime-style (%Y, %m, %d, dst)."],
            ["CTimeSpan::GetTotalSeconds", "LONGLONG GetTotalSeconds() const", "LONGLONG", "Mengonversi keseluruhan durasi CTimeSpan menjadi total detik sebagai satu angka."],
          ],
        },
        {
          type: "code",
          caption: "Operasi umum CRect untuk hit-testing & CTime/CTimeSpan untuk perhitungan durasi",
          files: [
            {
              label: "UtilityDemo.h",
              language: "cpp",
              code: `#pragma once
#include <afxwin.h>

class CUtilityDemo
{
public:
    void DemoGeometri(CPoint ptClick);
    void DemoWaktu();
};`,
            },
            {
              label: "UtilityDemo.cpp",
              language: "cpp",
              code: `#include "stdafx.h"
#include "UtilityDemo.h"

void CUtilityDemo::DemoGeometri(CPoint ptClick)
{
    CRect rcTombol(10, 10, 120, 40); // left, top, right, bottom

    // CPoint & CRect kompatibel biner dengan POINT/RECT Win32: bisa pass langsung
    if (rcTombol.PtInRect(ptClick))
    {
        TRACE(_T("Klik terkena area tombol! Lebar=%d, Tinggi=%d\\n"),
              rcTombol.Width(), rcTombol.Height());
    }

    CRect rcLain(100, 0, 200, 50);
    CRect rcIrisan;
    if (rcIrisan.IntersectRect(&rcTombol, &rcLain))
    {
        TRACE(_T("Dua rectangle beririsan di area tertentu.\\n"));
    }
}

void CUtilityDemo::DemoWaktu()
{
    CTime waktuMulai = CTime::GetCurrentTime();

    // ... proses yang memakan waktu ...

    CTime waktuSelesai = CTime::GetCurrentTime();
    CTimeSpan durasi = waktuSelesai - waktuMulai; // operator- menghasilkan CTimeSpan

    CString strLog;
    strLog.Format(_T("Mulai: %s, Durasi: %lld detik"),
        waktuMulai.Format(_T("%H:%M:%S")),
        durasi.GetTotalSeconds());
    TRACE(_T("%s\\n"), strLog);
}`,
            },
          ],
        },
        {
          type: "callout",
          variant: "tip",
          title: "Best Practices & Common Pitfalls di VS 2010",
          items: [
            "Karena kompatibel biner dengan RECT/POINT/SIZE Win32, Anda bisa langsung mengoper CRect& ke parameter fungsi Win32 API yang mengharapkan LPRECT tanpa konversi: manfaatkan ini untuk interoperabilitas kode lama.",
            "Pitfall umum pada CRect: lupa bahwa 'bottom' secara konvensi Windows biasanya bernilai LEBIH BESAR dari 'top' (sistem koordinat y bertambah ke bawah): rectangle dengan top > bottom dianggap 'empty/invalid' oleh banyak fungsi seperti IntersectRect().",
            "CTime TIDAK dapat merepresentasikan tanggal sebelum tahun 1970 (berbasis time_t 32-bit pada implementasi klasik): untuk rentang tanggal historis yang sangat lampau, pertimbangkan struktur data kustom atau COleDateTime yang punya rentang lebih luas.",
            "Operasi aritmatika CTime +/- CTimeSpan sangat nyaman namun mudah membuat bug off-by-one jika developer lupa bahwa CTimeSpan menyimpan hari/jam/menit/detik sebagai komponen terpisah DAN sebagai total: gunakan GetTotalSeconds() untuk perbandingan durasi yang akurat, bukan membandingkan field individual.",
          ],
        },
      ],
    },
  ],
};


export const chapter3 = {
  id: "bab-3",
  number: 3,
  partId: "part-1",
  title: "Bab 3: Arsitektur Document/View & Serialisasi",
  status: "ready",
  estimatedMinutes: 65,
  summary:
    "Di sini kamu akan melihat cara MFC memisahkan data dari tampilan, bagaimana CWinApp, CFrameWnd, CDocument, dan CView bekerja bersama, serta bagaimana template SDI/MDI, notifikasi antar-objek, dan CArchive menyatukan alurnya.",
  subChapters: [
    {
      id: "bab-3-1",
      title: "3.1 Filosofi Pemisahan Data dan Tampilan",
      blocks: [
        {
          type: "paragraph",
          text:
            "Pegang prinsip Document/View ini: data dan cara menampilkannya punya tugas berbeda. CDocument mengelola data, termasuk perubahan dan penyimpanan. CView membaca data itu untuk menggambar layar dan menerima interaksi yang berkaitan dengan tampilannya. Pemisahan ini memudahkan kamu mengembangkan salah satu sisi tanpa mencampur semuanya dalam satu kelas.",
        },
        {
          type: "paragraph",
          text:
            "Manfaatnya terasa saat kebutuhan berubah. Misalnya, aplikasi awalnya menampilkan data sebagai tabel, lalu kamu ingin menambahkan grafik. Buat CView baru yang membaca CDocument yang sama; logika penyimpanan dokumen tidak perlu ditulis ulang. Satu dokumen dapat memiliki beberapa view sekaligus, dan UpdateAllViews membantu memberi tahu semuanya ketika datanya berubah.",
        },
        {
          type: "list",
          items: [
            "CDocument = SATU sumber kebenaran data (single source of truth): tidak ada view yang menyimpan salinan data sendiri secara independen.",
            "CView = representasi visual yang BISA lebih dari satu untuk document yang sama (tabel, grafik, daftar, dsb: semuanya membaca data dari CDocument yang sama).",
            "Perubahan data SELALU dilakukan lewat/diketahui oleh CDocument terlebih dahulu, baru kemudian CDocument memberi tahu semua CView terkait untuk menggambar ulang.",
            "Pola ini adalah cikal-bakal konseptual dari pola arsitektur modern seperti MVC (Model-View-Controller) dan MVVM yang lebih populer di framework UI masa kini.",
          ],
        },
        {
          type: "table",
          caption: "API yang menegakkan pemisahan Document dan View",
          columns: ["Nama Fungsi", "Signature / Parameter", "Return Type", "Penjelasan"],
          rows: [
            ["CView::GetDocument", "CDocument* GetDocument() const", "CDocument*", "Mengembalikan document yang menjadi sumber data view ini."],
            ["CDocument::UpdateAllViews", "void UpdateAllViews(CView* pSender, LPARAM lHint = 0, CObject* pHint = NULL)", "void", "Menyiarkan perubahan data ke seluruh view yang terhubung."],
            ["CView::OnDraw", "virtual void OnDraw(CDC* pDC) = 0", "void", "Menggambar representasi visual document ke device context."],
            ["CDocument::Serialize", "virtual void Serialize(CArchive& ar)", "void", "Menyimpan atau memuat state document melalui archive."],
          ],
        },
        {
          type: "code",
          caption: "Document menyimpan state; View hanya mengambil data untuk menggambar",
          files: [
            {
              label: "CatatanDocumentView.h",
              language: "cpp",
              code: `#pragma once
#include <afxwin.h>

class CCatatanDoc : public CDocument
{
    DECLARE_DYNCREATE(CCatatanDoc)
protected:
    CCatatanDoc();
public:
    CString GetText() const { return m_text; }
    void SetText(const CString& text);
    virtual void Serialize(CArchive& ar) override;
private:
    CString m_text;
};

class CCatatanView : public CView
{
    DECLARE_DYNCREATE(CCatatanView)
protected:
    CCatatanView();
public:
    CCatatanDoc* GetDocument() const;
    virtual void OnDraw(CDC* pDC) override;
protected:
    DECLARE_MESSAGE_MAP()
};`,
            },
            {
              label: "CatatanDocumentView.cpp",
              language: "cpp",
              code: `#include "stdafx.h"
#include "CatatanDocumentView.h"

IMPLEMENT_DYNCREATE(CCatatanDoc, CDocument)
IMPLEMENT_DYNCREATE(CCatatanView, CView)

BEGIN_MESSAGE_MAP(CCatatanView, CView)
END_MESSAGE_MAP()

CCatatanDoc::CCatatanDoc()
{
}

CCatatanView::CCatatanView()
{
}

void CCatatanDoc::SetText(const CString& text)
{
    m_text = text;
    SetModifiedFlag(TRUE);
    UpdateAllViews(NULL);
}

void CCatatanDoc::Serialize(CArchive& ar)
{
    if (ar.IsStoring())
        ar << m_text;
    else
        ar >> m_text;
}

CCatatanDoc* CCatatanView::GetDocument() const
{
    ASSERT(m_pDocument->IsKindOf(RUNTIME_CLASS(CCatatanDoc)));
    return (CCatatanDoc*)m_pDocument;
}

void CCatatanView::OnDraw(CDC* pDC)
{
    pDC->TextOut(10, 10, GetDocument()->GetText());
}`,
            },
          ],
        },
        {
          type: "callout",
          variant: "tip",
          title: "Best Practices & Common Pitfalls di VS 2010",
          items: [
            "Godaan terbesar developer pemula adalah menyimpan data langsung sebagai data member di dalam CView demi 'kepraktisan': ini merusak keseluruhan manfaat arsitektur Document/View dan membuat multiple-view menjadi mustahil tanpa refactor besar.",
            "Pitfall arsitektural: memanggil logika bisnis/validasi data langsung di handler event CView tanpa melibatkan CDocument sama sekali: menyebabkan data tidak konsisten antar-view jika suatu saat ditambahkan view kedua.",
          ],
        },
      ],
    },
    {
      id: "bab-3-2",
      title: "3.2 Peran CWinApp, CFrameWnd (CMDIFrameWnd/CMDIChildWnd), CDocument, dan CView",
      blocks: [
        {
          type: "paragraph",
          text:
            "Dalam aplikasi Document/View, CWinApp, CFrameWnd, CDocument, dan CView bekerja sebagai satu tim. CWinApp mendaftarkan Document Template saat InitInstance(); template itu menjelaskan kelas dokumen, frame, dan view yang perlu dipasangkan. CFrameWnd menyediakan bingkai untuk menu, toolbar, dan status bar, sekaligus menampung CView. Pada aplikasi SDI, biasanya ada satu frame utama seperti CMainFrame.",
        },
        {
          type: "paragraph",
          text:
            "Pada aplikasi MDI, satu CMDIFrameWnd menjadi jendela induk dan menyediakan area kerja untuk jendela dokumen. Setiap dokumen yang dibuka biasanya mendapat CMDIChildWnd sendiri; di dalamnya ada CView yang terhubung ke CDocument terkait. Bayangkan susunannya sebagai satu jendela utama yang menampung beberapa jendela dokumen, masing-masing dengan tampilan dan datanya.",
        },
        {
          type: "table",
          caption: "Tabel Referensi: Peran & Relasi Empat Kelas Utama Document/View",
          columns: ["Kelas", "Mewarisi Dari", "Tanggung Jawab Utama", "Jumlah Instance Tipikal"],
          rows: [
            ["CWinApp", "CWinThread -> CCmdTarget -> CObject", "Konduktor aplikasi; mendaftarkan Document Template di InitInstance()", "Selalu tepat 1 (singleton konvensi)"],
            ["CFrameWnd / CMDIFrameWnd", "CWnd -> CCmdTarget -> CObject", "Wadah visual: menu, toolbar, status bar, dan area tempat View ditampilkan", "1 untuk SDI; 1 CMDIFrameWnd + N CMDIChildWnd untuk MDI"],
            ["CDocument", "CCmdTarget -> CObject", "Pemilik & penjaga data aplikasi, menangani Serialize()", "1 per dokumen terbuka (bisa banyak untuk MDI)"],
            ["CView", "CWnd -> CCmdTarget -> CObject", "Presentasi visual data dari satu CDocument, menangani OnDraw()", "1 atau lebih per CDocument (multiple view)"],
          ],
        },
        {
          type: "table",
          caption: "Tabel Referensi API empat objek Document/View",
          columns: ["Nama Fungsi", "Signature / Parameter", "Return Type", "Penjelasan"],
          rows: [
            ["CWinApp::AddDocTemplate", "void AddDocTemplate(CDocTemplate* pTemplate)", "void", "Mendaftarkan recipe Document/Frame/View pada aplikasi."],
            ["CFrameWnd::Create", "BOOL Create(LPCTSTR className, LPCTSTR windowName, DWORD style, const RECT& rect, ...)", "BOOL", "Membuat frame window yang menjadi wadah View."],
            ["CDocument::UpdateAllViews", "void UpdateAllViews(CView* pSender, LPARAM hint = 0, CObject* pHint = NULL)", "void", "Memberi notifikasi perubahan kepada semua View terkait."],
            ["CView::OnDraw", "virtual void OnDraw(CDC* pDC) = 0", "void", "Hook gambar wajib yang diimplementasikan oleh View konkret."],
          ],
        },
        {
          type: "code",
          caption: "Struktur kelas kuartet Document/View pada aplikasi SDI sederhana",
          files: [
            {
              label: "MainFrm.h",
              language: "cpp",
              code: `#pragma once
#include <afxwin.h>

class CMainFrame : public CFrameWnd
{
protected:
    CMainFrame();
    DECLARE_DYNCREATE(CMainFrame)

public:
    virtual BOOL PreCreateWindow(CREATESTRUCT& cs) override;

protected:
    CStatusBar  m_wndStatusBar;
    CToolBar    m_wndToolBar;

    afx_msg int OnCreate(LPCREATESTRUCT lpCreateStruct);
    DECLARE_MESSAGE_MAP()
};`,
            },
            {
              label: "CatatanDoc.h",
              language: "cpp",
              code: `#pragma once
#include <afxwin.h>

class CCatatanDoc : public CDocument
{
protected:
    CCatatanDoc();
    DECLARE_DYNCREATE(CCatatanDoc)

public:
    virtual BOOL OnNewDocument() override;
    virtual void Serialize(CArchive& ar) override;

    // Data SESUNGGUHNYA aplikasi tinggal di sini, BUKAN di View
    CString GetIsiCatatan() const { return m_strIsi; }
    void SetIsiCatatan(const CString& str);

private:
    CString m_strIsi;
};`,
            },
            {
              label: "CatatanView.h",
              language: "cpp",
              code: `#pragma once
#include <afxwin.h>

class CCatatanDoc;

class CCatatanView : public CView
{
protected:
    CCatatanView();
    DECLARE_DYNCREATE(CCatatanView)

public:
    CCatatanDoc* GetDocument() const; // Helper type-safe untuk akses CDocument terkait

    virtual void OnDraw(CDC* pDC) override; // WAJIB diimplementasikan (pure virtual)

protected:
    DECLARE_MESSAGE_MAP()
};`,
            },
            {
              label: "MainFrm.cpp",
              language: "cpp",
              code: `#include "stdafx.h"
#include "MainFrm.h"

IMPLEMENT_DYNCREATE(CMainFrame, CFrameWnd)

BEGIN_MESSAGE_MAP(CMainFrame, CFrameWnd)
    ON_WM_CREATE()
END_MESSAGE_MAP()

CMainFrame::CMainFrame()
{
}

BOOL CMainFrame::PreCreateWindow(CREATESTRUCT& cs)
{
    return CFrameWnd::PreCreateWindow(cs);
}

int CMainFrame::OnCreate(LPCREATESTRUCT lpCreateStruct)
{
    if (CFrameWnd::OnCreate(lpCreateStruct) == -1)
        return -1;
    return 0;
}`,
            },
            {
              label: "CatatanDoc.cpp",
              language: "cpp",
              code: `#include "stdafx.h"
#include "CatatanDoc.h"

IMPLEMENT_DYNCREATE(CCatatanDoc, CDocument)

BEGIN_MESSAGE_MAP(CCatatanDoc, CDocument)
END_MESSAGE_MAP()

CCatatanDoc::CCatatanDoc()
{
}

BOOL CCatatanDoc::OnNewDocument()
{
    if (!CDocument::OnNewDocument())
        return FALSE;
    m_strIsi.Empty();
    return TRUE;
}

void CCatatanDoc::SetIsiCatatan(const CString& str)
{
    m_strIsi = str;
    SetModifiedFlag(TRUE);
    UpdateAllViews(NULL);
}

void CCatatanDoc::Serialize(CArchive& ar)
{
    if (ar.IsStoring())
        ar << m_strIsi;
    else
        ar >> m_strIsi;
}`,
            },
            {
              label: "CatatanView.cpp",
              language: "cpp",
              code: `#include "stdafx.h"
#include "CatatanDoc.h"
#include "CatatanView.h"

IMPLEMENT_DYNCREATE(CCatatanView, CView)

BEGIN_MESSAGE_MAP(CCatatanView, CView)
END_MESSAGE_MAP()

CCatatanView::CCatatanView()
{
}

CCatatanDoc* CCatatanView::GetDocument() const
{
    ASSERT(m_pDocument->IsKindOf(RUNTIME_CLASS(CCatatanDoc)));
    return (CCatatanDoc*)m_pDocument;
}

void CCatatanView::OnDraw(CDC* pDC)
{
    pDC->TextOut(10, 10, GetDocument()->GetIsiCatatan());
}`,
            },
          ],
        },
        {
          type: "callout",
          variant: "warning",
          title: "Best Practices & Common Pitfalls di VS 2010",
          items: [
            "Pitfall arsitektural MDI: lupa bahwa CMDIChildWnd BUKAN tempat menyimpan logika tampilan: logika tampilan tetap ada di CView yang ditampung di dalamnya, CMDIChildWnd hanya 'bingkai child' pembungkus.",
            "PreCreateWindow() pada CMainFrame sering jadi tempat kustomisasi style jendela (misalnya mengunci ukuran window dengan menghapus WS_THICKFRAME dari cs.style): lupa memanggil base class CFrameWnd::PreCreateWindow(cs) di akhir fungsi akan membuat style dasar jendela tidak ter-setup dengan benar.",
          ],
        },
      ],
    },
    {
      id: "bab-3-3",
      title: "3.3 Siklus Hidup CSingleDocTemplate (SDI) dan CMultiDocTemplate (MDI)",
      blocks: [
        {
          type: "paragraph",
          text:
            "CDocTemplate adalah cetak biru yang memberi tahu MFC tiga kelas yang harus dipasangkan: CDocument untuk data, CFrameWnd untuk bingkai, dan CView untuk tampilan. CSingleDocTemplate dipakai untuk pola SDI, sedangkan CMultiDocTemplate untuk MDI. Daftarkan template sekali lewat AddDocTemplate() di CWinApp::InitInstance(); setelah itu framework dapat membuat pasangan objek tersebut tanpa factory buatan sendiri.",
        },
        {
          type: "paragraph",
          text:
            "Di balik layar, template menyimpan descriptor CRuntimeClass, bukan objek yang sudah jadi. Saat kamu memilih File → New atau membuka dokumen, MFC memakai descriptor itu dan CreateObject() untuk membuat kelas yang didaftarkan. RUNTIME_CLASS dan DECLARE_DYNCREATE membuat proses ini mungkin; tanpa informasi tersebut, framework tidak tahu kelas turunan mana yang harus dibuat.",
        },
        {
          type: "table",
          caption: "Tabel Referensi: CSingleDocTemplate vs CMultiDocTemplate",
          columns: ["Aspek", "CSingleDocTemplate (SDI)", "CMultiDocTemplate (MDI)"],
          rows: [
            ["Jumlah dokumen aktif bersamaan", "Hanya 1: membuka dokumen baru menutup yang lama", "Banyak: setiap dokumen baru mendapat CMDIChildWnd sendiri"],
            ["Constructor Signature", "CSingleDocTemplate(UINT nIDResource, RUNTIME_CLASS(Doc), RUNTIME_CLASS(Frame), RUNTIME_CLASS(View))", "CMultiDocTemplate(UINT nIDResource, RUNTIME_CLASS(Doc), RUNTIME_CLASS(ChildFrame), RUNTIME_CLASS(View))"],
            ["Kelas Frame yang dipakai", "CFrameWnd (biasanya CMainFrame itu sendiri)", "CMDIChildWnd turunan (frame child, BUKAN CMainFrame)"],
            ["Jumlah AddDocTemplate() dipanggil", "Biasanya 1 kali (1 jenis dokumen)", "Bisa lebih dari 1 kali jika aplikasi mendukung beberapa JENIS dokumen berbeda"],
          ],
        },
        {
          type: "table",
          caption: "Tabel Referensi API siklus Document Template",
          columns: ["Nama Fungsi", "Signature / Parameter", "Return Type", "Penjelasan"],
          rows: [
            ["CWinApp::AddDocTemplate", "void AddDocTemplate(CDocTemplate* pTemplate)", "void", "Memasukkan template SDI/MDI ke daftar template aplikasi."],
            ["CWinApp::ParseCommandLine", "void ParseCommandLine(CCommandLineInfo& rCmdInfo)", "void", "Menganalisis argumen startup menjadi perintah dokumen."],
            ["CWinApp::ProcessShellCommand", "BOOL ProcessShellCommand(CCommandLineInfo& rCmdInfo)", "BOOL", "Menjalankan perintah New/Open/Print berdasarkan command line."],
            ["CDocTemplate::OpenDocumentFile", "CDocument* OpenDocumentFile(LPCTSTR lpszPathName, BOOL bMakeVisible = TRUE)", "CDocument*", "Membuka file melalui kelas dokumen yang terdaftar di template."],
          ],
        },
        {
          type: "code",
          caption: "Deklarasi dan pendaftaran Document Template SDI pada CWinApp",
          files: [
            {
              label: "MyApp.h",
              language: "cpp",
              code: `#pragma once
#include <afxwin.h>

class CMyApp : public CWinApp
{
public:
    virtual BOOL InitInstance() override;
};

extern CMyApp theApp;`,
            },
            {
              label: "MyApp.cpp",
              language: "cpp",
              code: `#include "stdafx.h"
#include "resource.h"
#include "MyApp.h"
#include "MainFrm.h"
#include "CatatanDoc.h"
#include "CatatanView.h"

CMyApp theApp;

BOOL CMyApp::InitInstance()
{
    CWinApp::InitInstance();

    CSingleDocTemplate* pDocTemplate = new CSingleDocTemplate(
        IDR_MAINFRAME,
        RUNTIME_CLASS(CCatatanDoc),
        RUNTIME_CLASS(CMainFrame),
        RUNTIME_CLASS(CCatatanView));
    AddDocTemplate(pDocTemplate);

    CCommandLineInfo cmdInfo;
    ParseCommandLine(cmdInfo);
    if (!ProcessShellCommand(cmdInfo))
        return FALSE;

    m_pMainWnd->ShowWindow(m_nCmdShow);
    m_pMainWnd->UpdateWindow();
    return TRUE;
}`,
            },
          ],
        },
        {
          type: "callout",
          variant: "warning",
          title: "Best Practices & Common Pitfalls di VS 2010",
          items: [
            "Pitfall fatal: salah mengurutkan parameter RUNTIME_CLASS pada constructor CSingleDocTemplate/CMultiDocTemplate (urutannya SELALU Document, Frame, View): kesalahan urutan menyebabkan crash saat runtime ketika framework mencoba membuat instance dengan tipe yang tertukar.",
            "Untuk MDI dengan lebih dari satu jenis dokumen (misalnya aplikasi yang bisa membuka dokumen teks DAN dokumen gambar), setiap jenis memerlukan AddDocTemplate() terpisah dengan CRuntimeClass masing-masing: jangan mencoba memaksakan satu template untuk dua jenis dokumen berbeda.",
            "Lupa IDR_MAINFRAME resource ID yang valid (harus ada entry menu/icon/accelerator dengan ID tersebut di file .rc) menyebabkan aplikasi tetap jalan tapi menu/icon jendela tampil kosong atau default.",
          ],
        },
      ],
    },
    {
      id: "bab-3-4",
      title: "3.4 Komunikasi Antar-Objek: GetDocument(), UpdateAllViews(), OnUpdate()",
      blocks: [
        {
          type: "paragraph",
          text:
            "GetDocument(), UpdateAllViews(), dan OnUpdate() membentuk pola komunikasi yang sering kamu pakai. GetDocument() biasanya dibuat oleh Wizard dan memberi CView akses ke dokumennya dengan tipe turunan yang tepat. Jadi kamu tidak perlu mengulang cast manual yang rawan salah.",
        },
        {
          type: "paragraph",
          text:
            "Saat pengguna mengubah data dari sebuah CView, minta CDocument melakukan perubahan melalui metodenya. Setelah itu dokumen memanggil UpdateAllViews() agar view terkait tahu datanya berubah; parameter pSender bisa mengecualikan view yang memulai perubahan. Framework lalu memanggil OnUpdate() pada view penerima. Di sana, kamu biasanya memanggil Invalidate() supaya Windows menjadwalkan gambar ulang lewat WM_PAINT.",
        },
        {
          type: "table",
          caption: "Tabel Referensi Kelas & Metode: Siklus Komunikasi View <-> Document",
          columns: ["Nama Fungsi", "Signature", "Return Type", "Penjelasan"],
          rows: [
            ["CView::GetDocument", "CMyDoc* GetDocument() const (digenerate Wizard, biasanya inline)", "CMyDoc* (tipe spesifik)", "Akses type-safe dari View ke Document pasangannya, menghindari cast manual."],
            ["CDocument::UpdateAllViews", "void UpdateAllViews(CView* pSender, LPARAM lHint = 0L, CObject* pHint = NULL)", "void", "Memberi tahu SEMUA CView terkait bahwa data berubah. pSender bisa NULL atau view pemicu untuk dikecualikan dari update tertentu."],
            ["CView::OnUpdate", "virtual void OnUpdate(CView* pSender, LPARAM lHint, CObject* pHint)", "void", "Dipanggil framework pada SETIAP view saat UpdateAllViews() dari Document dipicu. Default implementation hanya memanggil Invalidate()."],
            ["CDocument::GetFirstViewPosition / GetNextView", "POSITION GetFirstViewPosition() const; CView* GetNextView(POSITION& rPosition) const", "POSITION / CView*", "Iterasi manual seluruh CView yang terhubung ke satu Document: dipakai internal oleh UpdateAllViews()."],
          ],
        },
        {
          type: "code",
          caption: "Siklus lengkap: View mengubah data lewat Document, Document memberi tahu semua View",
          files: [
            {
              label: "CatatanView.h",
              language: "cpp",
              code: `#pragma once
#include <afxwin.h>

class CCatatanDoc;

class CCatatanView : public CView
{
    DECLARE_DYNCREATE(CCatatanView)
public:
    CCatatanDoc* GetDocument() const;
    virtual void OnDraw(CDC* pDC) override;
    virtual void OnUpdate(CView* pSender, LPARAM lHint, CObject* pHint) override;
protected:
    DECLARE_MESSAGE_MAP()
};`,
            },
            {
              label: "CatatanView.cpp",
              language: "cpp",
              code: `#include "stdafx.h"
#include "CatatanDoc.h"
#include "CatatanView.h"

// Helper type-safe yang digenerate Wizard: biasanya ada di file ini (bukan .h)
CCatatanDoc* CCatatanView::GetDocument() const
{
    ASSERT(m_pDocument->IsKindOf(RUNTIME_CLASS(CCatatanDoc)));
    return (CCatatanDoc*)m_pDocument;
}

void CCatatanView::OnLButtonDown(UINT nFlags, CPoint point)
{
    CCatatanDoc* pDoc = GetDocument();
    ASSERT_VALID(pDoc);

    // KONVENSI PENTING: minta Document yang mengubah data, View tidak langsung mengubah
    pDoc->SetIsiCatatan(_T("Diubah dari klik mouse"));

    CView::OnLButtonDown(nFlags, point);
}

void CCatatanView::OnDraw(CDC* pDC)
{
    CCatatanDoc* pDoc = GetDocument();
    ASSERT_VALID(pDoc);
    pDC->TextOut(10, 10, pDoc->GetIsiCatatan());
}`,
            },
            {
              label: "CatatanDoc.cpp",
              language: "cpp",
              code: `#include "stdafx.h"
#include "CatatanDoc.h"

void CCatatanDoc::SetIsiCatatan(const CString& str)
{
    m_strIsi = str;
    SetModifiedFlag(TRUE); // Tandai dokumen sebagai "dirty" / belum tersimpan

    // Beri tahu SEMUA view (termasuk view lain jika ada) untuk redraw
    UpdateAllViews(NULL); // NULL = tidak ada view yang dikecualikan dari update
}`,
            },
            {
              label: "CatatanView_OnUpdate.cpp",
              language: "cpp",
              code: `// Override OnUpdate() kustom jika butuh logika lebih dari sekadar Invalidate() default
void CCatatanView::OnUpdate(CView* pSender, LPARAM lHint, CObject* pHint)
{
    // lHint/pHint bisa dipakai membawa informasi "apa yang berubah" secara spesifik
    // agar View tidak perlu redraw TOTAL jika hanya sebagian kecil data berubah.
    if (lHint == 0)
    {
        Invalidate(); // Redraw total: paling sederhana, default behaviour
    }
    else
    {
        InvalidateRect(NULL, FALSE); // Contoh: redraw parsial berdasarkan hint
    }
}`,
            },
          ],
        },
        {
          type: "callout",
          variant: "danger",
          title: "Best Practices & Common Pitfalls di VS 2010",
          items: [
            "Pitfall arsitektural paling berbahaya: CView mengubah data CDocument secara LANGSUNG (misal 'pDoc->m_strIsi = ...' mengakses member private/public tanpa lewat setter) TANPA memanggil UpdateAllViews() setelahnya: menyebabkan view lain yang terhubung ke document yang sama tidak pernah tahu data berubah, menampilkan data basi (stale).",
            "Lupa memanggil SetModifiedFlag(TRUE) setelah mengubah data menyebabkan framework mengira dokumen 'belum dimodifikasi': pengguna bisa kehilangan data saat menutup aplikasi karena tidak ada prompt 'Save changes?' yang seharusnya muncul.",
            "UpdateAllViews() yang dipanggil berlebihan (misalnya di dalam loop ketat tanpa throttling) pada data besar bisa menyebabkan redraw berulang-ulang yang terasa lambat: pertimbangkan membatalkan update sementara dan memanggilnya SEKALI di akhir batch perubahan.",
          ],
        },
      ],
    },
    {
      id: "bab-3-5",
      title: "3.5 Serialisasi Biner Menggunakan CArchive (operator << dan >>) di dalam Serialize()",
      blocks: [
        {
          type: "paragraph",
          text:
            "CArchive menghubungkan CFile dengan operator baca-tulis data C++. Satu CArchive bekerja dalam satu arah pada satu waktu: menyimpan atau memuat. Mode itu ditentukan saat objek dibuat dan bisa kamu periksa lewat IsStoring() atau IsLoading() di dalam Serialize().",
        },
        {
          type: "paragraph",
          text:
            "Di Serialize(), panggil implementasi base class terlebih dahulu bila kelasmu mewarisi data yang perlu disimpan. Lalu, saat IsStoring() bernilai TRUE, tulis member dengan operator <<; saat memuat, baca memakai operator >> dalam urutan yang persis sama. CArchive adalah stream berurutan, bukan format bernama seperti JSON, jadi urutan yang berbeda bisa membuat data lama terbaca keliru tanpa pesan yang mudah dipahami.",
        },
        {
          type: "table",
          caption: "Tabel Referensi Kelas & Metode: CArchive dan Operasi Terkait",
          columns: ["Nama Fungsi/Operator", "Signature", "Return Type", "Penjelasan"],
          rows: [
            ["CArchive::IsStoring", "BOOL IsStoring() const", "BOOL", "TRUE jika archive sedang dalam mode menyimpan (menulis ke file)."],
            ["CArchive::IsLoading", "BOOL IsLoading() const", "BOOL", "TRUE jika archive sedang dalam mode memuat (membaca dari file)."],
            ["operator<< (store)", "CArchive& operator<<(CArchive& ar, const CString& str) dan overload untuk tipe primitif", "CArchive&", "Menulis satu nilai ke archive secara biner, mendukung chaining (ar << a << b << c)."],
            ["operator>> (load)", "CArchive& operator>>(CArchive& ar, CString& str) dan overload untuk tipe primitif", "CArchive&", "Membaca satu nilai dari archive secara biner, HARUS sesuai urutan & tipe saat penulisan."],
            ["CObject::Serialize", "virtual void Serialize(CArchive& ar)", "void", "Titik ekstensi utama: override di setiap kelas data Anda untuk menentukan APA yang disimpan/dimuat."],
            ["CArchive::Close", "void Close()", "void", "Menutup archive, memastikan seluruh buffer tertulis ke file fisik sebelum file ditutup."],
          ],
        },
        {
          type: "code",
          caption: "Serialize() lengkap untuk CDocument dengan data campuran (primitif, CString, dan koleksi objek kustom)",
          files: [
            {
              label: "InventoryDoc.h",
              language: "cpp",
              code: `#pragma once
#include "Produk.h" // Kelas CProduk dari Bab 2 (sudah DECLARE_SERIAL)

class CInventoryDoc : public CDocument
{
    DECLARE_DYNCREATE(CInventoryDoc)
public:
    virtual void Serialize(CArchive& ar) override;

private:
    CString            m_strNamaToko;
    int                m_nVersiData;
    CArray<CProduk, const CProduk&> m_arrProduk;
};`,
            },
            {
              label: "InventoryDoc.cpp",
              language: "cpp",
              code: `#include "stdafx.h"
#include "InventoryDoc.h"

void CInventoryDoc::Serialize(CArchive& ar)
{
    if (ar.IsStoring())
    {
        // === MODE MENYIMPAN: urutan penulisan menentukan urutan pembacaan ===
        ar << m_strNamaToko;
        ar << m_nVersiData;

        int nJumlahProduk = (int)m_arrProduk.GetSize();
        ar << nJumlahProduk; // Simpan jumlah elemen DULU, agar tahu berapa kali loop saat load

        for (int i = 0; i < nJumlahProduk; i++)
        {
            m_arrProduk[i].Serialize(ar); // Delegasikan ke Serialize() milik CProduk sendiri
        }
    }
    else
    {
        // === MODE MEMUAT: urutan pembacaan WAJIB SAMA PERSIS dengan urutan penulisan ===
        ar >> m_strNamaToko;
        ar >> m_nVersiData;

        int nJumlahProduk = 0;
        ar >> nJumlahProduk;

        m_arrProduk.RemoveAll();
        for (int i = 0; i < nJumlahProduk; i++)
        {
            CProduk produkBaru;
            produkBaru.Serialize(ar); // Setiap CProduk membaca dirinya sendiri secara berurutan
            m_arrProduk.Add(produkBaru);
        }
    }
}`,
            },
          ],
        },
        {
          type: "callout",
          variant: "danger",
          title: "Best Practices & Common Pitfalls di VS 2010",
          items: [
            "Pitfall #1 (paling umum): urutan operator>> saat loading TIDAK SAMA dengan urutan operator<< saat storing: misalnya menukar urutan ar >> m_nVersiData sebelum ar >> m_strNamaToko padahal saat storing urutannya terbalik. Akibatnya data terbaca sebagai sampah (garbage) tanpa exception yang jelas.",
            "Pitfall #2: menyimpan koleksi (array/list) TANPA menyimpan jumlah elemennya terlebih dahulu: saat loading, program tidak tahu kapan harus berhenti membaca, menyebabkan infinite loop atau crash baca melewati akhir file.",
            "Pitfall #3: mengubah struktur/urutan field Serialize() pada versi aplikasi berikutnya tanpa mekanisme versioning (lihat IMPLEMENT_SERIAL nomor versi dan ar.GetObjectSchema()): file lama yang dibuat versi sebelumnya akan gagal dibaca atau terbaca salah oleh versi aplikasi baru.",
            "SELALU panggil CArchive::Close() (atau pastikan destructor CArchive terpanggil lewat scope block) sebelum menutup CFile terkait, agar seluruh buffer internal benar-benar ter-flush ke disk.",
          ],
        },
      ],
    },
  ],
};

export const chapter4 = {
  id: "bab-4",
  number: 4,
  partId: "part-1",
  title: "Bab 4: Message Maps, Command Routing & Event Handling",
  status: "ready",
  estimatedMinutes: 60,
  summary:
    "Kita akan menelusuri cara Message Map menghubungkan pesan ke handler, membedakan pesan jendela, notifikasi kontrol, dan command, lalu mengikuti perjalanan command di aplikasi Document/View.",
  subChapters: [
    {
      id: "bab-4-1",
      title: "4.1 Message Map vs C++ Virtual Functions",
      blocks: [
        {
          type: "paragraph",
          text:
            "Windows mengirim event sebagai pesan ke Window Procedure milik HWND, lengkap dengan nomor pesan, WPARAM, dan LPARAM. Nomor pesan itu tidak otomatis menunjuk metode anggota C++. Di sinilah Message Map MFC membantu: ia menghubungkan kombinasi pesan, kode notifikasi, atau ID dengan handler kelas. Sebelum pencarian handler normal, framework juga memberi kesempatan pada virtual hook seperti PreTranslateMessage dan WindowProc.",
        },
        {
          type: "paragraph",
          text:
            "Jangan samakan Message Map dengan virtual function. Handler yang didaftarkan lewat message map biasanya cukup menjadi fungsi anggota biasa. Tabel map menyimpan informasi dan penghubung untuk memanggilnya dengan signature yang sesuai. Cara ini menghindari virtual slot untuk setiap event, tetapi tidak otomatis lebih cepat: tetap ada pencarian saat dispatch, dan mekanismenya berbeda dari virtual dispatch C++.",
        },
        {
          type: "table",
          caption: "Perbandingan mekanisme dispatch",
          columns: ["Aspek", "Virtual function C++", "MFC Message Map"],
          rows: [
            ["Kunci dispatch", "Tipe dinamis objek / vtable", "Nomor pesan, notification code, dan/atau command ID"],
            ["Deklarasi", "Fungsi virtual pada deklarasi kelas", "Macro DECLARE_MESSAGE_MAP dan tabel macro ON_*"],
            ["Handler harus virtual?", "Ya, untuk override polymorphic", "Tidak; handler message-map umumnya fungsi anggota biasa"],
            ["Kegunaan umum", "Polimorfisme berdasarkan tipe objek", "Menghubungkan event Windows/command ke handler"],
          ],
        },
        {
          type: "table",
          caption: "API yang terlibat dalam dispatch pesan",
          columns: ["Nama Fungsi", "Signature / Parameter", "Return Type", "Penjelasan"],
          rows: [
            ["CWnd::WindowProc", "LRESULT WindowProc(UINT message, WPARAM wParam, LPARAM lParam)", "LRESULT", "Jalur virtual tingkat jendela yang memproses pesan setelah pesan masuk ke objek CWnd."],
            ["CWnd::OnWndMsg", "BOOL OnWndMsg(UINT message, WPARAM wParam, LPARAM lParam, LRESULT* pResult)", "BOOL", "Dispatcher internal yang memeriksa message map; detail implementasi internal dapat berbeda antar versi MFC."],
            ["CWnd::PreTranslateMessage", "virtual BOOL PreTranslateMessage(MSG* pMsg)", "BOOL", "Kesempatan memproses MSG sebelum diterjemahkan dan dikirim ke WindowProc; bukan pengganti handler normal."],
          ],
        },
        {
          type: "code",
          caption: "Message map minimum untuk pesan jendela dan command",
          files: [
            {
              label: "MainFrm.h",
              language: "cpp",
              code: `#pragma once
#include <afxwin.h>

class CMainFrame : public CFrameWnd
{
public:
    afx_msg void OnPaint();
    afx_msg void OnFileRefresh();

    DECLARE_MESSAGE_MAP()
};`,
            },
            {
              label: "MainFrm.cpp",
              language: "cpp",
              code: `#include "stdafx.h"
#include "MainFrm.h"

BEGIN_MESSAGE_MAP(CMainFrame, CFrameWnd)
    ON_WM_PAINT()
    ON_COMMAND(ID_FILE_REFRESH, &CMainFrame::OnFileRefresh)
END_MESSAGE_MAP()

void CMainFrame::OnPaint()
{
    CPaintDC dc(this); // BeginPaint/EndPaint dikelola oleh CPaintDC
    dc.TextOut(12, 12, _T("MFC message map"));
}

void CMainFrame::OnFileRefresh()
{
    // Perintah aplikasi ditangani sebagai command, bukan ON_WM_*.
    RedrawWindow();
}`,
            },
          ],
        },
        {
          type: "callout",
          variant: "tip",
          title: "Best Practices & Common Pitfalls di VS 2010",
          items: [
            "Jangan menyimpulkan bahwa message map menggantikan virtual dispatch. Override virtual seperti PreTranslateMessage tetap tepat untuk hook framework yang memang virtual.",
            "Jangan menambahkan keyword virtual pada semua handler ON_WM_* tanpa alasan; deklarasikan signature persis seperti yang diharapkan macro handler.",
            "Handler ON_WM_PAINT sebaiknya menggunakan CPaintDC, bukan CClientDC, agar valid region divalidasi dengan pasangan BeginPaint/EndPaint.",
          ],
        },
      ],
    },
    {
      id: "bab-4-2",
      title: "4.2 Anatomi DECLARE_MESSAGE_MAP, BEGIN_MESSAGE_MAP, END_MESSAGE_MAP",
      blocks: [
        {
          type: "paragraph",
          text:
            "Makro message map punya pasangan tempat. Di file header, DECLARE_MESSAGE_MAP() mendeklarasikan map pada kelas. Di file .cpp, BEGIN_MESSAGE_MAP(Kelas, KelasDasar) dan END_MESSAGE_MAP() membungkus daftar handler seperti ON_WM_PAINT, ON_COMMAND, atau ON_BN_CLICKED. Sebutkan base class langsung yang benar supaya pencarian bisa diteruskan ke map induk.",
        },
        {
          type: "paragraph",
          text:
            "Deklarasikan fungsi handler di kelas, biasanya dengan anotasi afx_msg agar mudah dikenali oleh pembaca dan tooling lama seperti Class Wizard. afx_msg bukan keyword khusus compiler dan tidak mengubah cara fungsi dipanggil. DECLARE_DYNAMIC dan IMPLEMENT_DYNAMIC mengatur informasi tipe runtime; keduanya bukan syarat untuk setiap message map.",
        },
        {
          type: "table",
          caption: "Macro Message Map utama",
          columns: ["Macro", "Lokasi", "Fungsi"],
          rows: [
            ["DECLARE_MESSAGE_MAP()", "Deklarasi kelas .h", "Mendeklarasikan metadata message map kelas."],
            ["BEGIN_MESSAGE_MAP(theClass, baseClass)", "Implementasi .cpp", "Memulai definisi map dan menyebut kelas induk langsung."],
            ["ON_WM_PAINT()", "Di dalam map .cpp", "Menghubungkan WM_PAINT ke OnPaint() dengan signature yang ditentukan MFC."],
            ["ON_COMMAND(id, handler)", "Di dalam map .cpp", "Menghubungkan command ID ke handler void tanpa parameter."],
            ["ON_BN_CLICKED(id, handler)", "Di dalam map .cpp", "Menghubungkan notifikasi BN_CLICKED dari kontrol dengan ID tertentu."],
            ["END_MESSAGE_MAP()", "Implementasi .cpp", "Menutup definisi tabel message map."],
          ],
        },
        {
          type: "table",
          caption: "Signature handler yang umum",
          columns: ["Nama Handler", "Signature", "Return Type", "Konteks"],
          rows: [
            ["OnPaint", "afx_msg void OnPaint()", "void", "ON_WM_PAINT()"],
            ["OnLButtonDown", "afx_msg void OnLButtonDown(UINT nFlags, CPoint point)", "void", "ON_WM_LBUTTONDOWN()"],
            ["OnFileOpen", "afx_msg void OnFileOpen()", "void", "ON_COMMAND(ID_FILE_OPEN, ...)"],
            ["OnButtonRun", "afx_msg void OnButtonRun()", "void", "ON_BN_CLICKED(IDC_BUTTON_RUN, ...)"],
            ["OnUpdateSave", "afx_msg void OnUpdateSave(CCmdUI* pCmdUI)", "void", "ON_UPDATE_COMMAND_UI(ID_FILE_SAVE, ...)"],
          ],
        },
        {
          type: "code",
          caption: "Pasangan deklarasi dan implementasi yang konsisten",
          files: [
            {
              label: "CalcDlg.h",
              language: "cpp",
              code: `#pragma once
#include <afxwin.h>

class CCalcDlg : public CDialog
{
public:
    enum { IDD = IDD_CALC_DIALOG };

protected:
    afx_msg void OnBnClickedCalculate();
    afx_msg void OnUpdateCalculate(CCmdUI* pCmdUI);
    DECLARE_MESSAGE_MAP()
};`,
            },
            {
              label: "CalcDlg.cpp",
              language: "cpp",
              code: `#include "stdafx.h"
#include "CalcDlg.h"

BEGIN_MESSAGE_MAP(CCalcDlg, CDialog)
    ON_BN_CLICKED(IDC_CALCULATE, &CCalcDlg::OnBnClickedCalculate)
    ON_UPDATE_COMMAND_UI(IDC_CALCULATE, &CCalcDlg::OnUpdateCalculate)
END_MESSAGE_MAP()

void CCalcDlg::OnBnClickedCalculate()
{
    // Proses input setelah validasi DDX/DDV.
}

void CCalcDlg::OnUpdateCalculate(CCmdUI* pCmdUI)
{
    pCmdUI->Enable(TRUE);
}`,
            },
          ],
        },
        {
          type: "callout",
          variant: "warning",
          title: "Best Practices & Common Pitfalls di VS 2010",
          items: [
            "Pastikan pasangan deklarasi dan definisi cocok: ON_UPDATE_COMMAND_UI memerlukan CCmdUI*, sedangkan ON_COMMAND biasa tidak menerima parameter.",
            "Base class pada BEGIN_MESSAGE_MAP harus sesuai pewarisan langsung. Menuliskan kelas lain dapat memutus pencarian map induk atau memicu error kompilasi.",
            "ID kontrol harus unik dan ada di resource.h/.rc. Salah ID sering terlihat seperti handler yang tidak pernah dipanggil.",
          ],
        },
      ],
    },
    {
      id: "bab-4-3",
      title: "4.3 Windows Messages, Control Notifications & Command Messages",
      blocks: [
        {
          type: "paragraph",
          text:
            "Tiga jenis event ini sama-sama memakai infrastruktur pesan Windows, tetapi sumber dan tujuannya berbeda. WM_PAINT dan WM_LBUTTONDOWN ditujukan ke HWND. BN_CLICKED atau EN_CHANGE dikirim kontrol child ke parent, biasanya lewat WM_COMMAND bersama control ID dan kode notifikasi. ID_FILE_SAVE juga memakai WM_COMMAND, tetapi mewakili aksi aplikasi dari menu, toolbar, accelerator, atau kontrol dan bisa masuk ke Command Routing MFC.",
        },
        {
          type: "table",
          caption: "Mengenali jenis event dari sumber dan handler",
          columns: ["Kategori", "Contoh", "Tujuan / informasi", "Macro MFC"],
          rows: [
            ["Windows message", "WM_PAINT, WM_LBUTTONDOWN", "Pesan ditujukan kepada jendela; wParam/lParam membawa data pesan.", "ON_WM_PAINT, ON_WM_LBUTTONDOWN"],
            ["Control notification", "BN_CLICKED, EN_CHANGE", "Child control memberi tahu parent; control ID dan notification code mengidentifikasi event.", "ON_BN_CLICKED, ON_EN_CHANGE"],
            ["Command message", "ID_FILE_SAVE, ID_EDIT_COPY", "Aksi tingkat aplikasi; dapat berasal dari menu, toolbar, accelerator, atau kontrol.", "ON_COMMAND, ON_UPDATE_COMMAND_UI"],
          ],
        },
        {
          type: "table",
          caption: "Entry point dan parameter handler",
          columns: ["Nama", "Signature", "Return Type", "Penjelasan"],
          rows: [
            ["ON_WM_LBUTTONDOWN", "void OnLButtonDown(UINT nFlags, CPoint point)", "void", "Menerima status tombol/modifier dan koordinat client-area."],
            ["ON_BN_CLICKED", "void OnButtonClicked()", "void", "Notification BN_CLICKED pada tombol tertentu; handler menerima ID dari entry map."],
            ["ON_EN_CHANGE", "void OnEditChanged()", "void", "Notification EN_CHANGE dari edit control yang ID-nya cocok."],
            ["ON_COMMAND", "void OnSave()", "void", "Menangani command ID; routing dapat mencari handler pada beberapa command target."],
            ["UpdateData", "BOOL UpdateData(BOOL bSaveAndValidate = TRUE)", "BOOL", "TRUE mengambil data kontrol ke variabel dan memvalidasi; FALSE mengirim nilai variabel ke kontrol."],
          ],
        },
        {
          type: "code",
          caption: "Membedakan command menu dengan notifikasi tombol",
          files: [
            {
              label: "MainDlg.h",
              language: "cpp",
              code: `class CMainDlg : public CDialog
{
protected:
    afx_msg void OnRunCommand();
    afx_msg void OnInputChanged();
    DECLARE_MESSAGE_MAP()
};`,
            },
            {
              label: "MainDlg.cpp",
              language: "cpp",
              code: `BEGIN_MESSAGE_MAP(CMainDlg, CDialog)
    // Command ID aplikasi: bukan nomor WM_*.
    ON_COMMAND(ID_TOOLS_RUN, &CMainDlg::OnRunCommand)
    // Notification kontrol: tombol dengan ID IDC_RUN.
    ON_BN_CLICKED(IDC_RUN, &CMainDlg::OnRunCommand)
    // Notification edit-control.
    ON_EN_CHANGE(IDC_INPUT, &CMainDlg::OnInputChanged)
END_MESSAGE_MAP()

void CMainDlg::OnRunCommand()
{
    if (!UpdateData(TRUE)) return; // Ambil dan validasi input dahulu.
    // Jalankan operasi memakai variabel anggota yang tervalidasi.
}

void CMainDlg::OnInputChanged()
{
    // Hindari UpdateData(FALSE) tanpa kebutuhan: dapat mengubah caret/input aktif.
}`,
            },
          ],
        },
        {
          type: "callout",
          variant: "tip",
          title: "Best Practices & Common Pitfalls di VS 2010",
          items: [
            "Jangan menganggap BN_CLICKED sebagai WM_* tersendiri. Ia adalah notification code yang umumnya dibawa oleh WM_COMMAND dari child control ke parent.",
            "ON_COMMAND(ID, ...) dan ON_BN_CLICKED(ID, ...) bisa memakai nilai ID yang sama tetapi mencocokkan konteks/kode berbeda; gunakan macro sesuai sumber event.",
            "Periksa nilai balik UpdateData(TRUE). Jika validasi DDV gagal, fungsi mengembalikan FALSE dan fokus biasanya dikembalikan ke kontrol invalid.",
          ],
        },
      ],
    },
    {
      id: "bab-4-4",
      title: "4.4 Command Routing: View -> Document -> Frame -> Application",
      blocks: [
        {
          type: "paragraph",
          text:
            "Command Routing membantu MFC menemukan siapa yang menangani aksi aplikasi. Dalam pola Document/View, command biasanya ditawarkan ke View aktif, lalu Document, Frame, dan Application. Tiap command target memeriksa message map-nya; kalau tidak cocok, pencarian berlanjut. Detailnya bisa berubah karena kelas turunan, parent chain, active view, atau override OnCmdMsg, jadi anggap ini sebagai pola umum, bukan aturan untuk semua pesan.",
        },
        {
          type: "paragraph",
          text:
            "WM_PAINT adalah pesan jendela, bukan command, jadi ia tidak berjalan melalui rantai View–Document–Frame–Application. Ada juga pembaruan status command UI: sebelum menu atau toolbar ditampilkan, framework dapat memanggil ON_UPDATE_COMMAND_UI agar kamu mengaktifkan, menonaktifkan, atau mencentang item sesuai keadaan dokumen.",
        },
        {
          type: "table",
          caption: "Tanggung jawab tiap command target",
          columns: ["Tahap", "Objek", "Contoh tanggung jawab"],
          rows: [
            ["1", "CView aktif", "Operasi yang bergantung pada selection atau konteks visual saat ini."],
            ["2", "CDocument", "Perubahan/penyimpanan data dokumen; misalnya status modified."],
            ["3", "CFrameWnd", "Aksi tingkat frame/jendela seperti layout atau command toolbar."],
            ["4", "CWinApp", "Aksi global aplikasi yang tidak dimiliki view, dokumen, atau frame."],
          ],
        },
        {
          type: "table",
          caption: "API command routing",
          columns: ["Nama Fungsi", "Signature / Parameter", "Return Type", "Penjelasan"],
          rows: [
            ["CCmdTarget::OnCmdMsg", "virtual BOOL OnCmdMsg(UINT nID, int nCode, void* pExtra, AFX_CMDHANDLERINFO* pHandlerInfo)", "BOOL", "Mencari dan meneruskan command kepada target/route berikutnya; detail urutan ditentukan arsitektur framework."],
            ["CFrameWnd::OnCmdMsg", "BOOL OnCmdMsg(UINT nID, int nCode, void* pExtra, AFX_CMDHANDLERINFO* pHandlerInfo)", "BOOL", "Frame Document/View mengintegrasikan target aktif dan parent command route."],
            ["CCmdUI::Enable", "void Enable(BOOL bOn = TRUE)", "void", "Mengaktifkan atau menonaktifkan item command UI."],
            ["CCmdUI::SetCheck", "void SetCheck(int nCheck = 1)", "void", "Mengatur status check pada menu/toolbar command."],
          ],
        },
        {
          type: "code",
          caption: "Handler Save pada Document dan pembaruan status command",
          files: [
            {
              label: "InventoryDoc.h",
              language: "cpp",
              code: `class CInventoryDoc : public CDocument
{
    DECLARE_DYNCREATE(CInventoryDoc)
public:
    afx_msg void OnFileSave();
    afx_msg void OnUpdateFileSave(CCmdUI* pCmdUI);
    DECLARE_MESSAGE_MAP()
};`,
            },
            {
              label: "InventoryDoc.cpp",
              language: "cpp",
              code: `BEGIN_MESSAGE_MAP(CInventoryDoc, CDocument)
    ON_COMMAND(ID_FILE_SAVE, &CInventoryDoc::OnFileSave)
    ON_UPDATE_COMMAND_UI(ID_FILE_SAVE, &CInventoryDoc::OnUpdateFileSave)
END_MESSAGE_MAP()

void CInventoryDoc::OnFileSave()
{
    DoFileSave(); // Jalur penyimpanan standar CDocument.
}

void CInventoryDoc::OnUpdateFileSave(CCmdUI* pCmdUI)
{
    pCmdUI->Enable(IsModified());
}`,
            },
          ],
        },
        {
          type: "callout",
          variant: "warning",
          title: "Best Practices & Common Pitfalls di VS 2010",
          items: [
            "Tempatkan handler pada objek yang memiliki konteks datanya. Handler edit selection biasanya milik View; menyimpan dokumen biasanya milik Document.",
            "Jangan mengandalkan routing command untuk semua pesan Windows. ON_WM_PAINT tetap ditangani oleh jendela penerima, bukan dirutekan lewat Document.",
            "Update UI command bergantung pada idle update loop. Hindari pekerjaan mahal di handler ON_UPDATE_COMMAND_UI karena ia dapat dipanggil berulang kali saat UI diperbarui.",
          ],
        },
      ],
    },
  ],
};

const part1Chapters = [chapter1, chapter2, chapter3, chapter4];

export default part1Chapters;

