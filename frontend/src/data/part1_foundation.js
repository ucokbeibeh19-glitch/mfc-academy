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
    "Memahami posisi MFC di atas Win32 API, menelusuri alur eksekusi tersembunyi dari WinMain hingga message loop, konfigurasi linking proyek di VS2010, serta manajemen karakter Unicode/Multi-Byte yang menjadi sumber bug klasik pada codebase lama.",
  subChapters: [
    {
      id: "bab-1-1",
      title: "1.1 Perbandingan Win32 API Murni vs MFC",
      blocks: [
        {
          type: "paragraph",
          text:
            "Sebelum memahami MFC, penting untuk menyadari bahwa MFC (Microsoft Foundation Class Library) bukanlah bahasa atau platform baru: ia adalah lapisan abstraksi berorientasi objek (object-oriented wrapper) di atas Win32 API murni yang berbasis C prosedural. Setiap pemanggilan metode MFC seperti pWnd->ShowWindow(SW_SHOW) pada akhirnya tetap memanggil fungsi Win32 ::ShowWindow(hWnd, SW_SHOW) di baliknya. MFC tidak menggantikan Win32, ia MEMBUNGKUSNYA.",
        },
        {
          type: "paragraph",
          text:
            "Pada pemrograman Win32 murni, developer harus menulis WinMain() secara eksplisit, mendaftarkan WNDCLASSEX lewat RegisterClassEx(), membuat jendela dengan CreateWindowEx(), lalu menulis message loop manual (GetMessage/TranslateMessage/DispatchMessage) dan sebuah WindowProc() raksasa berisi switch-case untuk setiap pesan (WM_PAINT, WM_COMMAND, WM_DESTROY, dst). Pendekatan ini sangat eksplisit namun cepat menjadi tidak terkelola (unmaintainable) ketika aplikasi memiliki puluhan jendela dan ratusan jenis pesan: switch-case tunggal yang sangat panjang dan rawan kesalahan logika percabangan.",
        },
        {
          type: "paragraph",
          text:
            "MFC memecah masalah ini dengan tiga pilar: (1) Encapsulation: setiap HWND dibungkus objek C++ CWnd beserta turunannya sehingga state & perilaku jendela terorganisir per-kelas; (2) Message Map: menggantikan switch-case WindowProc raksasa dengan tabel pemetaan statis yang di-generate macro, dicari secara efisien saat runtime; (3) Document/View Architecture: memisahkan secara arsitektural data aplikasi (Document) dari representasi visualnya (View), pola yang tidak disediakan Win32 API sama sekali dan harus dibangun manual oleh developer jika dibutuhkan.",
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
            "Salah satu pertanyaan paling umum dari developer yang baru pindah dari Win32 murni ke MFC adalah: 'Di mana fungsi main() atau WinMain() saya?' Jawabannya: WinMain() tetap ada, tetapi ia didefinisikan DI DALAM library MFC itu sendiri (sebagai AfxWinMain), bukan di kode proyek Anda. Linker akan tetap mencari symbol WinMain sebagai entry point proses Windows, dan MFC menyediakannya secara otomatis selama Anda sudah mendefinisikan sebuah objek CWinApp global.",
        },
        {
          type: "paragraph",
          text:
            "Mekanisme ini bekerja lewat trik C++ yang elegan: constructor CWinApp (dipanggil otomatis karena instance seperti 'CMyApp theApp;' dideklarasikan di scope global) mendaftarkan dirinya ke sebuah variabel pointer global tersembunyi milik framework bernama pModuleState atau diakses lewat AfxGetApp(). Saat proses dimulai, runtime C/C++ memanggil WinMain -> yang sebenarnya adalah AfxWinMain (didefinisikan di winmain.cpp dalam source MFC) -> yang kemudian mencari instance CWinApp yang sudah terdaftar itu dan mulai memanggil rangkaian virtual function pada dirinya.",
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
            "Saat membuat proyek MFC baru di Visual Studio 2010 lewat MFC Application Wizard, salah satu pilihan paling krusial (dan sering disepelekan) adalah 'Use MFC in a Static Library' vs 'Use MFC in a Shared DLL'. Pilihan ini terletak di Project Properties -> General -> 'MFC/MFT Use', dan sangat memengaruhi ukuran file, kecepatan startup, serta kemudahan distribusi aplikasi Anda.",
        },
        {
          type: "paragraph",
          text:
            "Dengan 'Use MFC in a Static Library', seluruh kode MFC yang dibutuhkan aplikasi Anda disalin (linked) langsung ke dalam file .exe final saat compile time. Hasilnya adalah satu file executable yang besar (bisa 1-2 MB lebih besar) namun TIDAK memerlukan dependency runtime MFC tambahan di komputer pengguna: aplikasi bisa langsung dijalankan selama Visual C++ Runtime dasar tersedia.",
        },
        {
          type: "paragraph",
          text:
            "Dengan 'Use MFC in a Shared DLL', file .exe Anda menjadi jauh lebih kecil karena hanya berisi kode spesifik aplikasi Anda; seluruh fungsionalitas framework MFC dipanggil secara dinamis dari mfc100.dll (Release) atau mfc100d.dll (Debug), ditambah mfc100XXX.dll untuk lokalisasi bahasa tertentu. Konsekuensinya: komputer target WAJIB memiliki Microsoft Visual C++ 2010 Redistributable Package terpasang, atau aplikasi gagal start dengan error 'the program can't start because MFC100.dll is missing'.",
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
            "Sejak Visual Studio 2005, seluruh proyek MFC Application Wizard secara default dikonfigurasi sebagai 'Use Unicode Character Set': artinya setiap karakter string internal direpresentasikan sebagai wchar_t (2 byte per karakter, UTF-16) alih-alih char (1 byte, MBCS/ANSI) seperti era Windows 95/98/ME. Namun, codebase lama, library pihak ketiga, dan beberapa Windows API legacy masih memakai konvensi MBCS (Multi-Byte Character Set). Untuk menjembatani keduanya TANPA harus menulis dua versi kode terpisah, Microsoft menciptakan sistem tipe generik berbasis makro bernama TCHAR.",
        },
        {
          type: "paragraph",
          text:
            "TCHAR bukan tipe data sungguhan: ia adalah typedef kondisional: jika simbol preprocessor _UNICODE terdefinisi, TCHAR menjadi alias dari wchar_t; jika tidak, ia menjadi alias dari char biasa. Seluruh ekosistem tipe string MFC/Win32 dibangun di atas konsep generik ini: LPTSTR (pointer TCHAR writable), LPCTSTR (pointer TCHAR read-only/const), dan tentu saja kelas CString itu sendiri yang merupakan instansiasi dari template CStringT<TCHAR, ...>.",
        },
        {
          type: "paragraph",
          text:
            "Masalah paling umum muncul saat developer menulis literal string biasa seperti \"Halo\" alih-alih membungkusnya dengan makro _T(\"Halo\"). Pada build Unicode, literal string tanpa awalan L akan selalu bertipe const char[], BUKAN const wchar_t[]: ini menyebabkan compiler error (tipe tidak cocok) ketika string tersebut dioper ke parameter LPCTSTR yang sebenarnya mengharapkan const wchar_t* pada build Unicode. Makro _T() secara otomatis menambahkan prefix L di depan literal HANYA jika _UNICODE terdefinisi, menjaga portabilitas kode yang sama persis di kedua mode build.",
        },
        {
          type: "paragraph",
          text:
            "Selain tipe generik TCHAR yang mengikuti setting proyek, MFC juga menyediakan dua varian CString yang TIDAK generik: CStringA (selalu narrow char, selalu 8-bit per karakter) dan CStringW (selalu wide wchar_t, selalu UTF-16). Keduanya berguna saat Anda sengaja perlu memaksa satu representasi tertentu: misalnya saat berinteraksi dengan library eksternal yang API-nya secara eksplisit meminta UTF-8/ANSI narrow string terlepas dari pengaturan proyek Anda.",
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
    "Membedah internal CObject sebagai akar hierarki MFC: RTTI kustom via CRuntimeClass, serialization, diagnostic dumping: dilanjutkan dengan CCmdTarget/CWnd, perbandingan collection classes template vs non-template, serta kelas utilitas geometri dan waktu.",
  subChapters: [
    {
      id: "bab-2-1",
      title: "2.1 Bedah Internal CObject: Serialization, CRuntimeClass/RUNTIME_CLASS, Dump & AssertValid",
      blocks: [
        {
          type: "paragraph",
          text:
            "CObject adalah akar dari hampir seluruh hierarki kelas MFC (kecuali beberapa kelas utilitas ringan seperti CString, CPoint, CRect yang sengaja TIDAK diturunkan dari CObject demi performa: akan dibahas di sub-bab 2.4). CObject sendiri tidak memiliki data member apapun yang signifikan secara ukuran; perannya murni menyediakan tiga kapabilitas infrastruktur: (1) Run-Time Type Information kustom MFC melalui CRuntimeClass, (2) Serialization biner terintegrasi via CArchive, dan (3) Diagnostic Dumping untuk debugging.",
        },
        {
          type: "paragraph",
          text:
            "Mengapa MFC menciptakan sistem RTTI sendiri (CRuntimeClass) alih-alih mengandalkan dynamic_cast dan typeid bawaan C++? Jawabannya adalah alasan historis dan teknis: MFC pertama kali dirilis tahun 1992, sebelum RTTI distandarisasi penuh dalam C++ (bahkan sebelum ISO C++98). Selain itu, CRuntimeClass menyediakan fitur yang TIDAK dimiliki RTTI standar C++: kemampuan membuat instance objek secara dinamis dari STRING nama kelas atau dari pointer CRuntimeClass itu sendiri, tanpa compiler perlu tahu tipe konkretnya di compile-time: fitur esensial yang dipakai CDocTemplate untuk membuat CDocument/CView baru saat runtime.",
        },
        {
          type: "paragraph",
          text:
            "Terdapat tiga tingkatan macro deklarasi RTTI dengan kapabilitas berjenjang: DECLARE_DYNAMIC hanya mengaktifkan IsKindOf()/GetRuntimeClass() (RTTI murni, TANPA bisa membuat objek dinamis); DECLARE_DYNCREATE adalah superset yang menambahkan kemampuan CreateObject() dinamis; dan DECLARE_SERIAL adalah superset tertinggi yang menambahkan dukungan Serialization penuh via CArchive. Ketiganya WAJIB dipasangkan dengan macro IMPLEMENT_* yang sepadan di file .cpp.",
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
            "CCmdTarget adalah kelas turunan langsung CObject yang menambahkan SATU kapabilitas krusial: kemampuan memiliki Message Map dan berpartisipasi dalam Command Routing. Ini adalah titik percabangan konseptual penting dalam hierarki MFC: bukan hanya objek VISUAL (berjendela) yang bisa menerima pesan/perintah, tetapi juga objek NON-VISUAL seperti CDocument dan CWinThread, karena keduanya juga turunan CCmdTarget.",
        },
        {
          type: "paragraph",
          text:
            "CWnd kemudian menjadi turunan CCmdTarget yang menambahkan SATU hal lagi: asosiasi dengan sebuah HWND (handle jendela Win32 sesungguhnya) melalui data member m_hWnd. Inilah sebabnya CWnd disebut sebagai 'wrapper': setiap pemanggilan method CWnd pada akhirnya memanipulasi m_hWnd lewat pemanggilan fungsi Win32 API yang sesungguhnya. Pemahaman relasi CCmdTarget -> CWnd ini esensial untuk mengerti mengapa CDocument (yang TIDAK punya jendela) tetap bisa 'menerima perintah' lewat Command Routing: karena basisnya CCmdTarget, bukan CWnd.",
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
            "MFC menyediakan dua generasi collection classes. Generasi pertama (non-template, 'tipe-spesifik') seperti CStringArray, CObArray, CPtrArray, CWordArray diciptakan sebelum C++ template distandarisasi penuh di compiler Microsoft: masing-masing adalah kelas konkret terpisah untuk SATU tipe data spesifik. Generasi kedua (template generik) seperti CArray<TYPE, ARG_TYPE>, CList<TYPE, ARG_TYPE>, CMap<KEY, ARG_KEY, VALUE, ARG_VALUE> memungkinkan Anda menyimpan TIPE APAPUN, termasuk struct/class kustom Anda sendiri, lengkap dengan type-safety compile-time.",
        },
        {
          type: "paragraph",
          text:
            "Pemilihan collection class yang tepat sangat memengaruhi kompleksitas algoritmik (Big-O) operasi aplikasi Anda. CArray/CStringArray menyimpan data secara kontigu di memori (mirip std::vector): akses elemen by-index adalah O(1) sangat cepat, namun InsertAt() di tengah array adalah O(n) karena harus menggeser seluruh elemen setelahnya. CList menyimpan data sebagai doubly-linked list: insert/delete di posisi manapun (jika sudah punya POSITION/iterator-nya) adalah O(1), namun akses by-index acak adalah O(n) karena harus menelusuri node satu per satu dari awal/akhir. CMap adalah hash table: pencarian by-key rata-rata O(1), namun tidak menjaga urutan penyisipan data.",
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
            "Berbeda dengan sebagian besar kelas MFC lainnya, lima kelas utilitas ini: CPoint, CRect, CSize, CTime, CTimeSpan: SENGAJA TIDAK diturunkan dari CObject. Alasannya murni performa: kelas-kelas ini dipakai dalam jumlah sangat besar dan dalam konteks perhitungan yang sering (misalnya setiap kali menggambar ulang layar), sehingga overhead vtable (virtual function table) dari pewarisan CObject akan menjadi beban yang tidak perlu. Sebagai gantinya, CPoint, CRect, dan CSize bahkan secara biner KOMPATIBEL langsung dengan struct Win32 POINT, RECT, dan SIZE: bisa saling di-cast tanpa konversi.",
        },
        {
          type: "paragraph",
          text:
            "CPoint membungkus koordinat (x, y); CSize membungkus dimensi (cx, cy); dan CRect membungkus empat batas persegi (left, top, right, bottom) sekaligus menyediakan operasi geometri siap pakai seperti PtInRect(), IntersectRect(), dan NormalizeRect(). Sementara itu, CTime dan CTimeSpan menangani representasi waktu absolut (titik waktu kalender) dan durasi relatif (selisih waktu) secara terpisah namun saling berinteraksi lewat operator aritmatika yang intuitif (CTime - CTime = CTimeSpan, CTime + CTimeSpan = CTime).",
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
    "Memahami filosofi pemisahan data dan tampilan sebagai pola arsitektur inti MFC, peran CWinApp/CFrameWnd/CDocument/CView, siklus hidup Document Template SDI/MDI, mekanisme komunikasi antar-objek, hingga serialisasi biner lewat CArchive.",
  subChapters: [
    {
      id: "bab-3-1",
      title: "3.1 Filosofi Pemisahan Data dan Tampilan",
      blocks: [
        {
          type: "paragraph",
          text:
            "Arsitektur Document/View adalah kontribusi arsitektural paling signifikan dari MFC yang tidak dimiliki Win32 API murni. Filosofinya sederhana namun mendalam: data aplikasi (apa yang disimpan & dimanipulasi) harus dipisahkan secara tegas dari representasi visualnya (bagaimana data itu ditampilkan ke pengguna). CDocument bertanggung jawab PENUH atas data: menyimpannya di memori, memuat/menyimpannya dari/ke disk, dan menjaga konsistensinya. CView bertanggung jawab PENUH atas presentasi: menggambar data ke layar dan menangkap input pengguna yang berkaitan dengan presentasi tersebut.",
        },
        {
          type: "paragraph",
          text:
            "Keuntungan arsitektural dari pemisahan ini baru terasa jelas ketika kebutuhan aplikasi berkembang: bayangkan aplikasi pengolah data yang awalnya hanya punya satu CView untuk menampilkan tabel data. Ketika kebutuhan baru muncul: misalnya menambahkan tampilan grafik chart dari data yang SAMA: developer cukup membuat CView BARU yang terhubung ke CDocument yang SAMA, tanpa perlu menyentuh satu baris pun logika penyimpanan/pemuatan data. Satu CDocument bisa memiliki BANYAK CView aktif secara bersamaan (multiple views of the same data), dan MFC menyediakan mekanisme notifikasi (UpdateAllViews) agar seluruh view tersebut tetap sinkron ketika data berubah dari view manapun.",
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
            "Empat kelas ini bekerja sama sebagai sebuah 'kuartet' dalam setiap aplikasi Document/View MFC. CWinApp (dibahas tuntas di Bab 1) adalah konduktor keseluruhan: ia mendaftarkan Document Template pada InitInstance() yang menjadi 'resep' bagaimana Document, Frame, dan View saling terhubung. CFrameWnd adalah jendela bingkai (menu, toolbar, status bar) yang menjadi WADAH tempat CView ditampilkan; pada aplikasi SDI, satu CFrameWnd (biasanya diberi nama CMainFrame) cukup untuk seluruh aplikasi.",
        },
        {
          type: "paragraph",
          text:
            "Pada aplikasi MDI (Multiple Document Interface), strukturnya sedikit lebih kompleks: CMDIFrameWnd adalah jendela induk TINGKAT TERTINGGI yang menampung area kerja MDI client, sementara setiap dokumen yang dibuka mendapat CMDIChildWnd masing-masing: jendela child DI DALAM area kerja MDI client tersebut, dan setiap CMDIChildWnd barulah menampung satu CView yang terhubung ke satu CDocument spesifik. Jadi hierarkinya: CMDIFrameWnd (induk tunggal) -> banyak CMDIChildWnd (satu per dokumen terbuka) -> satu CView per child -> satu CDocument per child.",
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
            "CDocTemplate (dan dua turunannya: CSingleDocTemplate untuk SDI, CMultiDocTemplate untuk MDI) adalah 'resep' atau 'blueprint' yang memberi tahu framework MFC TIGA hal sekaligus: kelas CDocument mana yang harus dibuat, kelas CFrameWnd mana yang menjadi bingkainya, dan kelas CView mana yang akan ditampilkan di dalamnya. Resep ini didaftarkan SEKALI di CWinApp::InitInstance() lewat AddDocTemplate(), dan dari titik itu, framework bisa membuat kombinasi Document-Frame-View yang konsisten berulang kali tanpa Anda perlu menulis kode factory manual.",
        },
        {
          type: "paragraph",
          text:
            "Keajaiban di balik AddDocTemplate() bergantung sepenuhnya pada mekanisme RUNTIME_CLASS() dan DECLARE_DYNCREATE yang dibahas di Bab 2: CDocTemplate menyimpan tiga CRuntimeClass* (bukan instance konkret), dan baru benar-benar memanggil CreateObject() pada masing-masing saat pengguna memilih File -> New atau File -> Open. Inilah contoh nyata mengapa sistem RTTI kustom MFC dirancang mampu membuat objek dinamis: tanpa itu, CDocTemplate tidak akan tahu CARA membuat instance CDocument/CView/CFrameWnd turunan Anda yang spesifik.",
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
            "Tiga fungsi ini membentuk siklus komunikasi dua-arah antara CView dan CDocument yang menjadi inti kerja arsitektur Document/View sehari-hari. GetDocument() adalah fungsi helper (digenerate otomatis oleh Wizard, biasanya inline di header) yang memberikan akses TYPE-SAFE dari sebuah CView ke CDocument pasangannya: alih-alih melakukan cast manual yang rawan error, GetDocument() mengembalikan pointer dengan tipe CDocument turunan Anda secara langsung.",
        },
        {
          type: "paragraph",
          text:
            "Ketika data berubah (misalnya pengguna mengedit sesuatu lewat salah satu CView), konvensi arsitekturnya adalah: CView memanggil method pada CDocument untuk MENGUBAH data (bukan mengubah data secara langsung dari luar), lalu CDocument itu sendiri yang memanggil UpdateAllViews() untuk memberi tahu SEMUA CView yang terhubung (termasuk CView yang memicu perubahan tadi, kecuali di-exclude lewat parameter pSender) bahwa data telah berubah dan perlu digambar ulang. Setiap CView yang menerima notifikasi ini akan otomatis dipanggil method OnUpdate()-nya oleh framework, tempat Anda biasanya cukup memanggil Invalidate() untuk memicu WM_PAINT ulang.",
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
            "CArchive adalah abstraksi stream biner MFC yang menjembatani objek CFile (representasi file fisik) dengan operator serialisasi objek C++. Satu objek CArchive hanya bisa beroperasi dalam SATU arah pada satu waktu: baik mode menyimpan (CArchive::store) ATAU mode memuat (CArchive::load), ditentukan saat konstruksi dan dicek lewat IsStoring()/IsLoading() di dalam fungsi Serialize() Anda.",
        },
        {
          type: "paragraph",
          text:
            "Pola standar penulisan Serialize() adalah: panggil dulu Serialize() dari base class (konvensi untuk mendukung inheritance data yang konsisten), lalu cek IsStoring(): jika TRUE, tulis setiap data member memakai operator<< (dalam urutan yang Anda tentukan); jika FALSE (berarti loading), baca kembali dalam URUTAN YANG SAMA PERSIS memakai operator>>. Urutan ini KRUSIAL: CArchive adalah stream sekuensial murni, tidak ada konsep 'nama field' seperti JSON/XML, sehingga kesalahan urutan baca/tulis akan menyebabkan data ter-korupsi secara diam-diam (silent corruption) tanpa error yang jelas.",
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
    "Membedah pemetaan pesan MFC, bentuk pesan Windows dan notifikasi kontrol, serta perjalanan command melalui View, Document, Frame, dan Application.",
  subChapters: [
    {
      id: "bab-4-1",
      title: "4.1 Message Map vs C++ Virtual Functions",
      blocks: [
        {
          type: "paragraph",
          text:
            "Windows menyampaikan event melalui Window Procedure berbasis C: sebuah HWND menerima nomor pesan beserta WPARAM dan LPARAM. C++ tidak memiliki mekanisme standar untuk menghubungkan nomor pesan runtime ke metode anggota. MFC menyediakan message map sebagai metadata statis per kelas yang menghubungkan tuple pesan (message, code, ID) dengan member function. Window Procedure MFC terlebih dahulu memberi kesempatan pada virtual hook seperti PreTranslateMessage dan WindowProc; pencarian handler message map hanya dilakukan ketika pesan mencapai dispatch normal.",
        },
        {
          type: "paragraph",
          text:
            "Message map bukan pengganti seluruh virtual function dan tidak membuat setiap handler menjadi virtual. Handler biasa dapat berupa fungsi anggota non-virtual; tabel message map menyimpan descriptor dan thunk yang meneruskan pemanggilan dengan signature yang sesuai. Ini menghindari satu virtual slot untuk setiap kemungkinan event pada setiap kelas, tetapi bukan berarti message map selalu lebih cepat: ia melakukan lookup saat dispatch dan merupakan mekanisme terpisah dari virtual dispatch C++.",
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
            "Macro message map membentuk deklarasi dan definisi metadata kelas. DECLARE_MESSAGE_MAP() diletakkan di deklarasi kelas; BEGIN_MESSAGE_MAP(Kelas, KelasDasar) dan END_MESSAGE_MAP() membungkus daftar entry di satu translation unit .cpp. Macro ON_WM_PAINT, ON_COMMAND, ON_BN_CLICKED, dan lainnya mengisi descriptor yang sesuai dengan signature handler. Kelas dasar yang ditulis di BEGIN_MESSAGE_MAP harus benar-benar base class langsung agar rantai pencarian ke map induk tetap valid.",
        },
        {
          type: "paragraph",
          text:
            "Makro tersebut memerlukan deklarasi handler di kelas: biasanya diberi anotasi afx_msg untuk keterbacaan dan dukungan tooling Class Wizard. afx_msg sendiri bukan keyword compiler dan tidak mengubah calling convention. IMPLEMENT_DYNAMIC/DECLARE_DYNAMIC berkaitan dengan runtime class information; keduanya bukan prasyarat umum untuk setiap message map.",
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
            "Ketiganya dapat dikirim melalui infrastruktur pesan Windows, tetapi makna dan jalur dispatch-nya berbeda. Window message seperti WM_PAINT atau WM_LBUTTONDOWN ditujukan ke sebuah HWND. Control notification seperti BN_CLICKED atau EN_CHANGE dikirim kontrol child kepada parent dan biasanya dikemas sebagai WM_COMMAND dengan control ID serta notification code. Command message seperti ID_FILE_SAVE juga menggunakan WM_COMMAND, tetapi mewakili aksi aplikasi dari menu, toolbar, accelerator, atau kontrol: MFC dapat merutekannya melalui objek command target.",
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
            "Command routing adalah pencarian handler untuk command tingkat aplikasi. Dalam pola Document/View MFC, command dari UI biasanya mulai ditawarkan kepada View aktif, lalu Document, Frame, dan Application. Setiap command target memeriksa message map-nya; jika tidak menangani command, pencarian berlanjut. Urutan efektif dapat dipengaruhi kelas turunan, parent chain, active view, serta override OnCmdMsg, sehingga anggap urutan tersebut sebagai pola standar Document/View, bukan aturan universal untuk semua jenis pesan.",
        },
        {
          type: "paragraph",
          text:
            "Window message seperti WM_PAINT bukan command dan tidak mengikuti rantai View–Document–Frame–Application. Command UI update juga bagian dari siklus command: framework mengirim pembaruan sebelum menu/toolbar ditampilkan agar handler ON_UPDATE_COMMAND_UI dapat mengaktifkan, menonaktifkan, atau mencentang item berdasarkan keadaan dokumen.",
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

