// BAGIAN IV: Sistem, File & Komunikasi (Bab 12-15)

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

export const chapter12 = {
  id: "bab-12",
  number: 12,
  partId: "part-4",
  title: "Bab 12: File I/O, Windows Registry & Clipboard",
  status: "ready",
  estimatedMinutes: 100,
  summary:
    "Kamu akan membaca dan menulis file, memilih berkas lewat dialog, menyimpan preferensi di Registry, serta bertukar data melalui Clipboard dan drag-and-drop.",
  subChapters: [
    lesson({
      id: "bab-12-1",
      title: "12.1 CFile, CStdioFile, CMemFile & Error Handling",
      explanation: [
        "CFile membungkus HANDLE file Win32. Saat memanggil Open(), kamu memilih flag seperti modeCreate, modeRead, modeWrite, atau shareDenyWrite untuk menentukan cara file dibuka dan apakah proses lain boleh mengaksesnya. Read() dan Write() bekerja pada byte. Kalau menyimpan data biner, tentukan ukuran serta urutan field dan gunakan tipe berukuran tetap. Hindari menulis struct mentah yang berisi pointer, padding, atau CString karena layout-nya bisa berbeda antar-build.",
        "Untuk file teks, CStdioFile menyediakan ReadString() dan WriteString(). Kamu tetap perlu memvalidasi format baris, jumlah kolom, encoding, dan newline. CMemFile memakai buffer memori dengan antarmuka mirip CFile, jadi bisa dipakai saat serialisasi ke file maupun data sementara. Batasi ukuran buffer dan jelaskan siapa yang memilikinya, terutama untuk input besar.",
        "Di Visual C++ 2010, error file sering dilaporkan sebagai CFileException*. Setelah menangkap exception, gunakan informasinya lalu panggil Delete(). Periksa jumlah byte yang benar-benar dibaca; jangan menganggap file terpotong sebagai record lengkap. Untuk format yang akan dipakai lama, simpan versi dan panjang data, serta pertimbangkan checksum.",
      ],
      rows: [
        ["CFile::Open", "BOOL Open(LPCTSTR path, UINT flags, CFileException* error = NULL)", "BOOL", "Membuka file sesuai mode akses, mode sharing, dan tipe data yang dipilih."],
        ["CFile::Read", "UINT Read(void* buffer, UINT count)", "UINT", "Membaca paling banyak count byte; hasil lebih kecil dapat menandakan EOF."],
        ["CFile::Write", "void Write(const void* buffer, UINT count)", "void", "Menulis byte mentah; panggil Flush bila perlu memastikan buffer OS dikirim."],
        ["CStdioFile::ReadString", "BOOL ReadString(CString& line)", "BOOL", "Membaca satu baris teks; FALSE berarti tidak ada baris lagi."],
        ["CStdioFile::WriteString", "void WriteString(LPCTSTR text)", "void", "Menulis string; newline harus ditambahkan eksplisit bila dibutuhkan."],
        ["CMemFile::GetLength", "ULONGLONG GetLength() const", "ULONGLONG", "Mengambil panjang buffer memory file tanpa membuat file fisik."],
      ],
      header: `#pragma once
#include <afx.h>

struct CPointRecord
{
    LONG x;
    LONG y;
};

class CFileSamples
{
public:
    static BOOL SaveBinary(LPCTSTR path, const CPointRecord& record);
    static BOOL ReadBinary(LPCTSTR path, CPointRecord& record);
    static BOOL SaveText(LPCTSTR path, const CString& line);
    static BOOL TestMemoryFile(CString& result);
};`,
      implementation: `#include "stdafx.h"
#include "FileSamples.h"
      #include <atlconv.h>

BOOL CFileSamples::SaveBinary(LPCTSTR path, const CPointRecord& record)
{
    TRY
    {
        CFile file(path, CFile::modeCreate | CFile::modeWrite |
                         CFile::shareDenyWrite | CFile::typeBinary);
        file.Write(&record, sizeof(record));
        file.Flush();
        file.Close();
        return TRUE;
    }
    CATCH(CFileException, error)
    {
        error->ReportError();
        error->Delete();
        return FALSE;
    }
    END_CATCH
    return FALSE;
}

BOOL CFileSamples::ReadBinary(LPCTSTR path, CPointRecord& record)
{
    TRY
    {
        CFile file(path, CFile::modeRead | CFile::shareDenyWrite |
                         CFile::typeBinary);
        if (file.Read(&record, sizeof(record)) != sizeof(record))
        {
            file.Close();
            return FALSE; // Record terpotong atau file kosong.
        }
        file.Close();
        return TRUE;
    }
    CATCH(CFileException, error)
    {
        error->ReportError();
        error->Delete();
        return FALSE;
    }
    END_CATCH
    return FALSE;
}

BOOL CFileSamples::SaveText(LPCTSTR path, const CString& line)
{
    TRY
    {
        CStdioFile file(path, CFile::modeCreate | CFile::modeWrite |
                              CFile::shareDenyWrite | CFile::typeText);
        file.WriteString(line);
        file.WriteString(_T("\\r\\n"));
        file.Close();
        return TRUE;
    }
    CATCH(CFileException, error)
    {
        error->ReportError();
        error->Delete();
        return FALSE;
    }
    END_CATCH
    return FALSE;
}

BOOL CFileSamples::TestMemoryFile(CString& result)
{
    CMemFile memory;
    const char bytes[] = "MFC memory buffer";
    memory.Write(bytes, static_cast<UINT>(sizeof(bytes)));
    memory.SeekToBegin();
    char copy[sizeof(bytes)] = { 0 };
    if (memory.Read(copy, static_cast<UINT>(sizeof(copy))) != sizeof(copy))
        return FALSE;
    result = CString(CA2T(copy));
    return TRUE;
}`,
      pitfalls: [
        "modeCreate | modeWrite truncates an existing file; use it only when replacement is intentional.",
        "CFile::Read may return fewer bytes than requested at EOF. Validate lengths before using the destination structure.",
        "Do not serialize pointers or compiler-dependent raw class layouts. Define a stable on-disk schema and handle its version.",
        "CATCH captures an MFC exception pointer; call Delete() after reporting it so the exception object does not leak.",
      ],
    }),
    lesson({
      id: "bab-12-2",
      title: "12.2 CFileDialog & Penelusuran Direktori dengan CFileFind",
      explanation: [
        "CFileDialog membuka dialog standar Windows untuk memilih file. Hasilnya adalah path, bukan file handle yang terus terbuka. Atur ekstensi, filter, flag, dan parent window sesuai kebutuhan. Gunakan OFN_FILEMUSTEXIST saat membuka file dan OFN_OVERWRITEPROMPT saat menyimpan agar pengguna diminta konfirmasi sebelum menimpa file. Setelah pengguna memilih, aplikasi tetap perlu memeriksa ekstensi dan hak akses.",
        "Untuk mencari file, CFileFind memakai FindFile() lalu FindNextFile(). Periksa apakah hasilnya direktori atau entri khusus `.` dan `..` sebelum diproses. Jika kamu menelusuri subdirektori, waspadai junction atau reparse point yang dapat membuat pencarian berputar. Tutup handle dengan Close() atau biarkan destructor bekerja. Jangan menganggap semua path muat dalam batas MAX_PATH.",
      ],
      rows: [
        ["CFileDialog", "CFileDialog(BOOL open, LPCTSTR ext, LPCTSTR name, DWORD flags, LPCTSTR filter, CWnd* parent)", "object", "Membuat dialog file Open/Save; open=TRUE berarti Open."],
        ["CFileDialog::DoModal", "INT_PTR DoModal()", "IDOK / IDCANCEL", "Menampilkan dialog modal dan menunggu pilihan pengguna."],
        ["CFileDialog::GetPathName", "CString GetPathName() const", "CString", "Mengembalikan path penuh setelah dialog berhasil."],
        ["CFileDialog::GetFileName", "CString GetFileName() const", "CString", "Mengembalikan nama file tanpa direktori."],
        ["CFileFind::FindFile", "virtual BOOL FindFile(LPCTSTR mask, DWORD flags = 0)", "BOOL", "Memulai pencarian wildcard; panggil FindNextFile untuk mengambil hasil."],
        ["CFileFind::FindNextFile", "virtual BOOL FindNextFile()", "BOOL", "Memajukan cursor hasil pencarian ke entry berikutnya."],
        ["CFileFind::IsDirectory", "BOOL IsDirectory() const", "BOOL", "Menguji atribut entry aktif sebelum aplikasi mencoba membuka file."],
      ],
      header: `#pragma once
#include <afx.h>
#include <afxdlgs.h>

class CFilePicker
{
public:
    static BOOL ChooseOpenPath(CWnd* owner, CString& path);
    static BOOL ChooseSavePath(CWnd* owner, CString& path);
    static BOOL ListFiles(LPCTSTR folder, CStringArray& paths);
};`,
      implementation: `#include "stdafx.h"
#include "FilePicker.h"

BOOL CFilePicker::ChooseOpenPath(CWnd* owner, CString& path)
{
    LPCTSTR filter = _T("MFC data (*.mfcdata)|*.mfcdata|All files (*.*)|*.*||");
    CFileDialog dialog(TRUE, _T("mfcdata"), NULL,
        OFN_FILEMUSTEXIST | OFN_PATHMUSTEXIST, filter, owner);
    if (dialog.DoModal() != IDOK)
        return FALSE;
    path = dialog.GetPathName();
    return !path.IsEmpty();
}

BOOL CFilePicker::ChooseSavePath(CWnd* owner, CString& path)
{
    LPCTSTR filter = _T("MFC data (*.mfcdata)|*.mfcdata|All files (*.*)|*.*||");
    CFileDialog dialog(FALSE, _T("mfcdata"), NULL,
        OFN_PATHMUSTEXIST | OFN_OVERWRITEPROMPT, filter, owner);
    if (dialog.DoModal() != IDOK)
        return FALSE;
    path = dialog.GetPathName();
    return !path.IsEmpty();
}

BOOL CFilePicker::ListFiles(LPCTSTR folder, CStringArray& paths)
{
    CString mask(folder);
    if (!mask.IsEmpty() && mask.Right(1) != _T("\\\\"))
        mask += _T("\\\\");
    mask += _T("*.*");

    CFileFind finder;
    BOOL hasEntry = finder.FindFile(mask);
    while (hasEntry)
    {
        hasEntry = finder.FindNextFile();
        if (!hasEntry)
            break;
        if (finder.IsDots() || finder.IsDirectory())
            continue;
        paths.Add(finder.GetFilePath());
    }
    finder.Close();
    return TRUE;
}`,
      pitfalls: [
        "Filter CFileDialog harus memakai pasangan deskripsi/pola dan diakhiri dua separator '|'.",
        "Jangan gunakan GetPathName ketika DoModal tidak mengembalikan IDOK.",
        "FindFile hanya memulai enumerasi; ambil setiap item dengan FindNextFile dan lewati IsDots().",
        "Periksa IsDirectory sebelum memperlakukan entry sebagai file; tutup CFileFind setelah enumerasi.",
      ],
    }),
    lesson({
      id: "bab-12-3",
      title: "12.3 Registry, Clipboard Unicode & File Drag-and-Drop",
      explanation: [
        "Untuk preferensi aplikasi, CWinApp punya WriteProfileInt/String() dan GetProfileInt/String(). Setelah SetRegistryKey() menetapkan nama vendor, MFC menyimpan profile tersebut di Registry. Gunakan nama section dan key yang stabil serta nilai default yang masuk akal. Jangan simpan rahasia tanpa perlindungan. CRegKey dari ATL memberi kontrol lebih langsung; tutup key yang kamu buka dan jaga ownership handle tetap jelas.",
        "Clipboard adalah tempat bersama yang dikelola Windows. Buka dengan OpenClipboard(), kosongkan bila perlu, lalu siapkan blok GMEM_MOVEABLE berisi teks dan kirim lewat SetClipboardData(). Setelah berhasil, ownership HGLOBAL pindah ke Windows, jadi jangan dibebaskan lagi oleh aplikasi. CF_UNICODETEXT membutuhkan teks UTF-16. Tutup clipboard dengan CloseClipboard() pada semua jalur.",
        "Windows mengirim HDROP melalui WM_DROPFILES setelah kamu memanggil DragAcceptFiles(TRUE). Gunakan DragQueryFile() untuk membaca jumlah dan path, lalu panggil DragFinish() tepat sekali untuk melepas data drop. Di MFC, ON_WM_DROPFILES menghubungkan pesan ke handler. Perlakukan path sebagai input dari luar: file bisa saja hilang atau tidak dapat diakses.",
      ],
      rows: [
        ["CWinApp::SetRegistryKey", "void SetRegistryKey(LPCTSTR companyName)", "void", "Memilih root perusahaan untuk profile settings MFC."],
        ["CWinApp::WriteProfileInt", "BOOL WriteProfileInt(LPCTSTR section, LPCTSTR entry, int value)", "BOOL", "Menyimpan integer pada profile backend aplikasi."],
        ["CWinApp::GetProfileString", "CString GetProfileString(LPCTSTR section, LPCTSTR entry, LPCTSTR defaultValue)", "CString", "Membaca string dan memakai nilai default bila key belum tersedia."],
        ["CRegKey::Create / SetDWORDValue", "LONG Create(HKEY root, LPCTSTR subkey); LONG SetDWORDValue(LPCTSTR name, DWORD value)", "LONG", "ATL API untuk mengelola key/value secara eksplisit; hasilnya kode status."],
        ["OpenClipboard / SetClipboardData", "BOOL OpenClipboard(HWND owner); HANDLE SetClipboardData(UINT format, HANDLE data)", "BOOL / HANDLE", "Membuka clipboard dan mentransfer ownership handle saat SetClipboardData berhasil."],
        ["DragQueryFile", "UINT DragQueryFile(HDROP drop, UINT index, LPTSTR path, UINT capacity)", "UINT", "Mengambil jumlah/path file yang diserahkan melalui WM_DROPFILES."],
        ["DragFinish", "void DragFinish(HDROP drop)", "void", "Melepas HDROP setelah semua nama file selesai dibaca."],
      ],
      header: `#pragma once
#include <afxwin.h>
      #include <afxcmn.h>
      #include <afxmt.h>
#include <shellapi.h>

class CSettingsApp : public CWinApp
{
public:
    virtual BOOL InitInstance();
    BOOL SaveGridPreference(int enabled);
    int ReadGridPreference();
    BOOL SaveZoomWithAtl(DWORD percent);
};

BOOL CopyUnicodeTextToClipboard(HWND owner, const CString& text);

class CFileDropWindow : public CWnd
{
public:
    void EnableFileDrop();
protected:
    afx_msg void OnDropFiles(HDROP drop);
    DECLARE_MESSAGE_MAP()
};`,
      implementation: `#include "stdafx.h"
#include "SystemData.h"
#include <atlbase.h>
#include <string.h>

CSettingsApp theApp;

BOOL CSettingsApp::InitInstance()
{
    SetRegistryKey(_T("MfcAcademy"));
    return CWinApp::InitInstance();
}

BOOL CSettingsApp::SaveGridPreference(int enabled)
{
    return WriteProfileInt(_T("Editor"), _T("ShowGrid"), enabled);
}

int CSettingsApp::ReadGridPreference()
{
    return GetProfileInt(_T("Editor"), _T("ShowGrid"), 1);
}

BOOL CSettingsApp::SaveZoomWithAtl(DWORD percent)
{
    CRegKey key;
    LONG status = key.Create(HKEY_CURRENT_USER,
        _T("Software\\\\MfcAcademy\\\\DirectSettings"));
    if (status != ERROR_SUCCESS)
        return FALSE;
    return key.SetDWORDValue(_T("ZoomPercent"), percent) == ERROR_SUCCESS;
}

BOOL CopyUnicodeTextToClipboard(HWND owner, const CString& text)
{
    if (!::OpenClipboard(owner))
        return FALSE;

    BOOL copied = FALSE;
    if (::EmptyClipboard())
    {
        CStringW wide(text);
        const SIZE_T bytes = (static_cast<SIZE_T>(wide.GetLength()) + 1) *
                             sizeof(WCHAR);
        HGLOBAL memory = ::GlobalAlloc(GMEM_MOVEABLE, bytes);
        if (memory != NULL)
        {
            WCHAR* target = static_cast<WCHAR*>(::GlobalLock(memory));
            if (target != NULL)
            {
                memcpy(target, wide.GetString(), bytes);
                ::GlobalUnlock(memory);
                if (::SetClipboardData(CF_UNICODETEXT, memory) != NULL)
                    copied = TRUE; // Clipboard kini memiliki HGLOBAL.
                else
                    ::GlobalFree(memory);
            }
            else
            {
                ::GlobalFree(memory);
            }
        }
    }
    ::CloseClipboard();
    return copied;
}

BEGIN_MESSAGE_MAP(CFileDropWindow, CWnd)
    ON_WM_DROPFILES()
END_MESSAGE_MAP()

void CFileDropWindow::EnableFileDrop()
{
    DragAcceptFiles(TRUE);
}

void CFileDropWindow::OnDropFiles(HDROP drop)
{
    const UINT count = ::DragQueryFile(drop, 0xFFFFFFFF, NULL, 0);
    for (UINT index = 0; index < count; ++index)
    {
        const UINT length = ::DragQueryFile(drop, index, NULL, 0);
        CString path;
        LPTSTR buffer = path.GetBuffer(static_cast<int>(length) + 1);
        ::DragQueryFile(drop, index, buffer, length + 1);
        path.ReleaseBuffer();
        TRACE(_T("Dropped file: %s\\n"), path.GetString());
    }
    ::DragFinish(drop);
}`,
      pitfalls: [
        "SetRegistryKey harus dipanggil sebelum membaca/menulis profile agar lokasi settings tidak berpindah tanpa sengaja.",
        "SetClipboardData sukses berarti ownership HGLOBAL pindah; jangan GlobalFree handle tersebut setelah transfer.",
        "CF_UNICODETEXT harus berisi UTF-16 null-terminated, bukan buffer CStringA atau teks tanpa terminator.",
        "Selalu panggil DragFinish untuk HDROP dan jangan simpan HDROP setelah handler selesai.",
      ],
    }),
  ],
};

export const chapter13 = {
  id: "bab-13",
  number: 13,
  partId: "part-4",
  title: "Bab 13: Multithreading & Sinkronisasi Proses",
  status: "ready",
  estimatedMinutes: 105,
  summary:
    "Kita akan memisahkan pekerjaan latar dari UI, mengirim hasil dengan aman, lalu memilih primitive sinkronisasi yang tepat untuk data bersama.",
  subChapters: [
    lesson({
      id: "bab-13-1",
      title: "13.1 Worker Thread, UI Thread & PostMessage yang Aman",
      explanation: [
        "Worker thread cocok untuk komputasi atau I/O di belakang layar dan bisa dimulai dengan AfxBeginThread(MyThreadProc, ...). Ia tidak punya message pump untuk UI. Sebaliknya, UI thread turunan CWinThread dapat memiliki message loop sendiri. Jangan letakkan pekerjaan lama di UI thread karena jendela akan berhenti merespons input dan paint.",
        "Jangan memanggil kontrol lewat CWnd* dari worker thread. MFC menyimpan handle map per thread, sehingga wrapper CWnd di thread lain belum tentu valid. Cara aman: kirim data lewat ::PostMessage ke HWND milik UI, petakan pesan WM_APP dengan ON_MESSAGE, lalu ubah kontrol di handler UI thread.",
        "Tentukan lifetime context dan target window dengan jelas. Data heap yang diberikan ke AfxBeginThread harus dibebaskan thread pada semua jalur selesai. Untuk berhenti dengan rapi, beri sinyal lewat CEvent, tunggu thread, baru hancurkan event atau dialog. Jangan mem-post pointer ke variabel stack yang mungkin sudah hilang saat pesan diproses.",
      ],
      rows: [
        ["AfxBeginThread worker", "CWinThread* AfxBeginThread(AFX_THREADPROC proc, LPVOID param, int priority, UINT stack, DWORD flags, LPSECURITY_ATTRIBUTES security)", "CWinThread*", "Membuat worker; flags CREATE_SUSPENDED memungkinkan konfigurasi sebelum ResumeThread."],
        ["AfxBeginThread UI", "CWinThread* AfxBeginThread(CRuntimeClass* threadClass, int priority, UINT stack, DWORD flags, LPSECURITY_ATTRIBUTES security)", "CWinThread*", "Membuat turunan CWinThread melalui runtime class dengan message pump."],
        ["::PostMessage", "BOOL PostMessage(HWND hwnd, UINT message, WPARAM wParam, LPARAM lParam)", "BOOL", "Mengantrekan pesan asynchronous ke thread pemilik window; tidak menunggu handler."],
        ["ON_MESSAGE", "ON_MESSAGE(messageId, memberFxn)", "macro", "Menghubungkan custom message WM_APP/WM_USER ke handler LRESULT(WPARAM, LPARAM)."],
        ["CEvent::SetEvent", "BOOL SetEvent()", "BOOL", "Menandai event sebagai signaled agar worker yang menunggu dapat berhenti."],
        ["CWinThread::ResumeThread", "DWORD ResumeThread()", "DWORD", "Melanjutkan thread yang sebelumnya dibuat dalam keadaan suspended."],
      ],
      header: `#pragma once
#include <afxwin.h>
#include <afxcmn.h>
#include <afxmt.h>

#define WM_APP_PROGRESS (WM_APP + 20)
#define WM_APP_WORKER_DONE (WM_APP + 21)

struct CWorkerContext
{
    HWND targetWindow;
    HANDLE stopEvent;
};

UINT MyThreadProc(LPVOID parameter);

class CMainDlg : public CDialog
{
public:
    CMainDlg();
    BOOL StartWorker();
    void StopWorker();
protected:
    CProgressCtrl m_progress;
    CEvent m_stopEvent;
    CWinThread* m_workerThread;
    virtual void DoDataExchange(CDataExchange* pDX);
    afx_msg LRESULT OnWorkerProgress(WPARAM value, LPARAM unused);
    afx_msg LRESULT OnWorkerDone(WPARAM, LPARAM);
    afx_msg void OnDestroy();
    DECLARE_MESSAGE_MAP()
};

class CUiMonitorThread : public CWinThread
{
public:
    DECLARE_DYNCREATE(CUiMonitorThread)
protected:
    virtual BOOL InitInstance();
};

CWinThread* StartUiMonitorThread();`,
      implementation: `#include "stdafx.h"
#include "MainDlg.h"

BEGIN_MESSAGE_MAP(CMainDlg, CDialog)
    ON_MESSAGE(WM_APP_PROGRESS, &CMainDlg::OnWorkerProgress)
    ON_MESSAGE(WM_APP_WORKER_DONE, &CMainDlg::OnWorkerDone)
    ON_WM_DESTROY()
END_MESSAGE_MAP()

CMainDlg::CMainDlg()
    : CDialog(IDD_MAIN_DIALOG), m_stopEvent(FALSE, TRUE),
      m_workerThread(NULL)
{
}

void CMainDlg::DoDataExchange(CDataExchange* pDX)
{
    CDialog::DoDataExchange(pDX);
    DDX_Control(pDX, IDC_PROGRESS, m_progress);
}

BOOL CMainDlg::StartWorker()
{
    if (m_workerThread != NULL)
        return FALSE;
    m_stopEvent.ResetEvent();
    CWorkerContext* context = new CWorkerContext;
    context->targetWindow = GetSafeHwnd();
    context->stopEvent = m_stopEvent.m_hObject;

    CWinThread* thread = AfxBeginThread(MyThreadProc, context,
        THREAD_PRIORITY_NORMAL, 0, CREATE_SUSPENDED);
    if (thread == NULL)
    {
        delete context;
        return FALSE;
    }
    thread->m_bAutoDelete = FALSE;
    m_workerThread = thread;
    thread->ResumeThread();
    return TRUE;
}

UINT MyThreadProc(LPVOID parameter)
{
    CWorkerContext* context = static_cast<CWorkerContext*>(parameter);
    for (WPARAM value = 0; value <= 100; value += 5)
    {
        if (::WaitForSingleObject(context->stopEvent, 0) == WAIT_OBJECT_0)
            break;
        if (!::PostMessage(context->targetWindow, WM_APP_PROGRESS, value, 0))
            break;
        ::Sleep(40);
    }
    ::PostMessage(context->targetWindow, WM_APP_WORKER_DONE, 0, 0);
    delete context;
    return 0;
}

LRESULT CMainDlg::OnWorkerProgress(WPARAM value, LPARAM)
{
    m_progress.SetPos(static_cast<int>(value)); // Handler berjalan di UI thread.
    return 0;
}

LRESULT CMainDlg::OnWorkerDone(WPARAM, LPARAM)
{
    if (m_workerThread != NULL)
    {
        ::WaitForSingleObject(m_workerThread->m_hThread, INFINITE);
        delete m_workerThread;
        m_workerThread = NULL;
    }
    return 0;
}

void CMainDlg::StopWorker()
{
    m_stopEvent.SetEvent();
    if (m_workerThread != NULL)
    {
        ::WaitForSingleObject(m_workerThread->m_hThread, INFINITE);
        delete m_workerThread;
        m_workerThread = NULL;
    }
    m_stopEvent.ResetEvent();
}

void CMainDlg::OnDestroy()
{
    StopWorker();
    CDialog::OnDestroy();
}

IMPLEMENT_DYNCREATE(CUiMonitorThread, CWinThread)

BOOL CUiMonitorThread::InitInstance()
{
    return TRUE; // CWinThread::Run owns this thread's message pump.
}

CWinThread* StartUiMonitorThread()
{
    return AfxBeginThread(RUNTIME_CLASS(CUiMonitorThread));
}`,
      pitfalls: [
        "Akses langsung pDlg->m_progress.SetPos dari worker dapat memicu ASSERT(::IsWindow(m_hWnd)) atau melanggar thread affinity; kirim HWND + WM_APP lalu ubah kontrol di ON_MESSAGE.",
        "Jangan menyimpan CWnd* dalam context lintas-thread. Pass HWND dan nilai salinan, bukan wrapper MFC.",
        "CREATE_SUSPENDED memberi kesempatan mengatur m_bAutoDelete sebelum thread berjalan; setelah join, hapus CWinThread jika auto-delete dimatikan.",
        "Stop worker dan tunggu completion sebelum dialog/event dihancurkan; cek return PostMessage karena target window dapat sudah ditutup.",
      ],
    }),
    lesson({
      id: "bab-13-2",
      title: "13.2 CCriticalSection, CSingleLock, CMutex & CSemaphore",
      explanation: [
        "CCriticalSection melindungi data yang dipakai beberapa thread dalam satu proses. CSingleLock membungkus lock dengan pola RAII: constructor mengambil lock dan destructor melepasnya bila masih dimiliki. Buat scope lock sesingkat mungkin. Jangan menunggu I/O, memanggil callback yang belum kamu kenal, atau mengirim pesan UI synchronous saat lock masih dipegang; kombinasi itu bisa membuat deadlock.",
        "CMutex bisa mengatur akses antar-thread dan antar-proses bila proses memakai nama objek yang sama. Jika pemilik mutex berhenti secara tidak normal, hasil WAIT_ABANDONED berarti data yang dilindungi perlu diperiksa. CSemaphore membatasi jumlah pemakai resource dengan counter. Atur nilai awal dan maksimum sesuai kapasitas nyata agar aplikasi tidak melepas slot lebih banyak daripada yang tersedia.",
        "CSyncObject menyediakan pola Lock/Unlock yang dipakai berbagai objek sinkronisasi. Periksa hasil Lock(): timeout atau abandoned state bukan izin aman untuk langsung masuk ke bagian kritis. Pilih alat sesuai tujuan: CCriticalSection untuk penguncian lokal, CMutex untuk sinkronisasi bernama antarproses, dan CSemaphore untuk beberapa slot resource.",
      ],
      rows: [
        ["CCriticalSection", "void Lock(); BOOL Unlock()", "void / BOOL", "Mutual exclusion intra-process dengan lock/unlock cepat."],
        ["CSingleLock::Lock", "BOOL Lock(DWORD timeout = INFINITE)", "BOOL", "Mengambil synchronization object dengan batas waktu opsional."],
        ["CSingleLock::Unlock", "BOOL Unlock()", "BOOL", "Melepas lock lebih awal; destructor juga melepas bila masih dimiliki."],
        ["CMutex", "CMutex(BOOL initiallyOwned = FALSE, LPCTSTR name = NULL)", "object", "Mutex kernel; nama memungkinkan koordinasi lintas-proses."],
        ["CSemaphore", "CSemaphore(LONG initial, LONG maximum, LPCTSTR name = NULL)", "object", "Mengizinkan sejumlah thread sesuai counter resource."],
        ["CSyncObject::Lock", "virtual BOOL Lock(DWORD timeout = INFINITE)", "BOOL", "Menunggu objek sinkronisasi; cek timeout/abandoned result sesuai API yang dipakai."],
      ],
      header: `#pragma once
#include <afxmt.h>

class CSharedCounter
{
public:
    CSharedCounter();
    void Add(long amount);
    long Get();
    static BOOL UseOneWorkerSlot();
private:
    CCriticalSection m_guard;
    long m_value;
};`,
      implementation: `#include "stdafx.h"
#include "SharedCounter.h"

CSharedCounter::CSharedCounter()
    : m_value(0)
{
}

void CSharedCounter::Add(long amount)
{
    CSingleLock lock(&m_guard, TRUE);
    m_value += amount;
} // Destructor CSingleLock melepas CCriticalSection.

long CSharedCounter::Get()
{
    CSingleLock lock(&m_guard, TRUE);
    return m_value;
}

BOOL CSharedCounter::UseOneWorkerSlot()
{
    CSemaphore slots(2, 2, _T("Local\\\\MfcAcademyWorkerSlots"));
    CSingleLock slot(&slots, FALSE);
    if (!slot.Lock(1000))
        return FALSE;

    // Kerjakan satu tugas yang memakai resource terbatas di sini.
    ::Sleep(10);
    return TRUE; // Destructor slot melepas satu counter semaphore.
}`,
      pitfalls: [
        "Pasangkan setiap akuisisi lock dengan pelepasan; CSingleLock mengurangi risiko lupa Unlock saat return/exception.",
        "Jangan menahan CCriticalSection saat memanggil SendMessage, melakukan file/network I/O, atau menunggu thread lain.",
        "CSemaphore harus dilepas tepat sebanyak slot yang diambil; gunakan satu objek semaphore bersama bila membatasi resource yang sama.",
        "CMutex bernama dapat dibuka proses lain; validasi WAIT_ABANDONED dan state data setelah pemilik sebelumnya crash.",
      ],
    }),
    lesson({
      id: "bab-13-3",
      title: "13.3 CEvent, Pembatalan & Lifecycle Thread yang Bersih",
      explanation: [
        "CEvent memberi sinyal antar-thread; ia tidak membawa data. Manual-reset event tetap aktif sampai ResetEvent(), sehingga beberapa thread bisa terbangun. Auto-reset biasanya membangunkan satu waiter lalu kembali nonaktif. Worker bisa menunggu event stop dengan timeout agar dapat dibatalkan tanpa polling terus-menerus.",
        "Pastikan ada pemilik yang jelas untuk thread object, context, dan handle sinkronisasi. Kalau AfxBeginThread dimulai dalam keadaan suspended, atur m_bAutoDelete sebelum ResumeThread(). Saat aplikasi ditutup, beri sinyal stop, tunggu thread selesai, lalu lepaskan objek yang dipakainya. Thread tidak boleh menyentuh resource setelah pemiliknya dihancurkan.",
        "UI thread tetap berkomunikasi melalui message queue; membuat thread UI bukan alasan untuk mengakses kontrol milik thread lain. PostThreadMessage() baru bisa dipakai setelah queue tersedia. Untuk memberi tahu window tertentu, kirim PostMessage() ke HWND-nya. Jangan kirim pointer ke objek stack kecuali lifetime dan sinkronisasinya benar-benar terjamin.",
      ],
      rows: [
        ["CEvent", "CEvent(BOOL manualReset = FALSE, BOOL initialState = FALSE, LPCTSTR name = NULL)", "object", "Membuat event manual/auto-reset untuk sinyal antar-thread."],
        ["CEvent::SetEvent", "BOOL SetEvent()", "BOOL", "Mengubah event ke signaled state."],
        ["CEvent::ResetEvent", "BOOL ResetEvent()", "BOOL", "Mengubah manual-reset event kembali ke nonsignaled state."],
        ["WaitForSingleObject", "DWORD WaitForSingleObject(HANDLE handle, DWORD timeout)", "DWORD", "Menunggu signaled, timeout, atau kegagalan; periksa nilai hasil."],
        ["CWinThread::m_bAutoDelete", "BOOL m_bAutoDelete", "member", "Menentukan apakah object CWinThread dihapus otomatis setelah thread selesai."],
        ["CWinThread::m_hThread", "HANDLE m_hThread", "HANDLE", "Handle OS untuk join/menunggu thread; jangan tutup saat thread masih berjalan."],
      ],
      header: `#pragma once
#include <afxwin.h>
#include <afxmt.h>

struct CCancelableWork
{
    HANDLE stopEvent;
    HWND notifyWindow;
};

UINT CCancelableThread(LPVOID parameter);

class CWorkOwner
{
public:
    CWorkOwner();
    ~CWorkOwner();
    BOOL Start(HWND notifyWindow);
    void StopAndJoin();
private:
    CEvent m_stop;
    CWinThread* m_thread;
};`,
      implementation: `#include "stdafx.h"
#include "CancelableWork.h"

CWorkOwner::CWorkOwner()
    : m_stop(FALSE, TRUE), m_thread(NULL)
{
}

CWorkOwner::~CWorkOwner()
{
    StopAndJoin();
}

BOOL CWorkOwner::Start(HWND notifyWindow)
{
    if (m_thread != NULL)
        return FALSE;
    m_stop.ResetEvent();
    CCancelableWork* work = new CCancelableWork;
    work->stopEvent = m_stop.m_hObject;
    work->notifyWindow = notifyWindow;

    m_thread = AfxBeginThread(CCancelableThread, work,
        THREAD_PRIORITY_NORMAL, 0, CREATE_SUSPENDED);
    if (m_thread == NULL)
    {
        delete work;
        return FALSE;
    }
    m_thread->m_bAutoDelete = FALSE;
    m_thread->ResumeThread();
    return TRUE;
}

UINT CCancelableThread(LPVOID parameter)
{
    CCancelableWork* work = static_cast<CCancelableWork*>(parameter);
    for (int step = 0; step < 100; ++step)
    {
        if (::WaitForSingleObject(work->stopEvent, 50) == WAIT_OBJECT_0)
            break;
        // Jalankan satu unit kerja singkat sebelum memeriksa sinyal lagi.
    }
    ::PostMessage(work->notifyWindow, WM_APP + 22, 0, 0);
    delete work;
    return 0;
}

void CWorkOwner::StopAndJoin()
{
    m_stop.SetEvent();
    if (m_thread != NULL)
    {
        ::WaitForSingleObject(m_thread->m_hThread, INFINITE);
        delete m_thread;
        m_thread = NULL;
    }
    m_stop.ResetEvent();
}`,
      pitfalls: [
        "WaitForSingleObject dapat mengembalikan WAIT_TIMEOUT atau WAIT_FAILED; hanya WAIT_OBJECT_0 yang berarti sinyal diterima.",
        "Jangan ResetEvent sebelum worker selesai mengamati sinyal stop; urutan stop, join, cleanup harus deterministik.",
        "UI thread dan worker thread punya message queue/lifecycle berbeda. Jangan menganggap PostThreadMessage berhasil sebelum queue dibuat.",
        "Jangan menunggu thread yang sedang menunggu synchronous callback dari UI thread yang sedang memanggil StopAndJoin; desain shutdown agar tidak saling menunggu.",
      ],
    }),
  ],
};

export const chapter14 = {
  id: "bab-14",
  number: 14,
  partId: "part-4",
  title: "Bab 14: Pemrograman Jaringan & Akses Database",
  status: "ready",
  estimatedMinutes: 105,
  summary:
    "Di sini kamu akan menyiapkan WinSock, memahami socket TCP dan UDP, lalu menghubungkan aplikasi ke database lewat ODBC.",
  subChapters: [
    lesson({
      id: "bab-14-1",
      title: "14.1 AfxSocketInit & State Machine CAsyncSocket",
      explanation: [
        "Panggil AfxSocketInit() di InitInstance() sebelum membuat socket. Fungsi ini menyiapkan WinSock; kalau gagal, hentikan inisialisasi daripada meneruskan dengan socket yang tidak siap. CAsyncSocket memakai pola non-blocking dan event-driven. Message pump MFC memanggil callback seperti OnAccept, OnConnect, OnReceive, OnSend, dan OnClose saat event terjadi.",
        "Alur server biasanya Create(), Bind(), Listen(), lalu menerima koneksi lewat OnAccept() dan Accept(). Client membuat socket lalu Connect(). OnReceive() hanya memberi tahu bahwa data tersedia, bukan berarti satu pesan lengkap sudah datang. Receive() bisa memberi byte lebih sedikit dari permintaan atau WSAEWOULDBLOCK. Siapkan buffer per koneksi dan aturan framing, misalnya panjang pesan atau delimiter.",
        "CAsyncSocket cocok saat aplikasi harus tetap responsif dalam satu message loop. Jaga callback tetap singkat dan jangan menahan UI. Jika parsing memakan waktu, salin data lalu proses di tempat lain. Tutup socket dengan Close() dan bersihkan state di OnClose(). Selalu validasi ukuran serta isi data jaringan sebelum mengalokasikan buffer.",
      ],
      rows: [
        ["AfxSocketInit", "BOOL AfxSocketInit(WSADATA* data = NULL)", "BOOL", "Memulai dukungan WinSock MFC; periksa hasilnya di InitInstance."],
        ["CAsyncSocket::Create", "BOOL Create(UINT port = 0, int type = SOCK_STREAM, long events = defaultEvents, LPCTSTR address = NULL)", "BOOL", "Membuat socket dan mengatur tipe serta event yang dilaporkan."],
        ["CAsyncSocket::Listen", "BOOL Listen(int backlog = 5)", "BOOL", "Mengubah TCP socket bound menjadi listener."],
        ["CAsyncSocket::Accept", "BOOL Accept(CAsyncSocket& connected, SOCKADDR* address = NULL, int* length = NULL)", "BOOL", "Menerima koneksi baru ke object socket lain."],
        ["CAsyncSocket::Receive", "int Receive(void* buffer, int length, int flags = 0)", "int", "Menerima byte tersedia; periksa GetLastError saat SOCKET_ERROR."],
        ["OnReceive / OnAccept / OnClose", "virtual void OnReceive(int errorCode)", "void", "Callback event-driven untuk data masuk, koneksi baru, atau peer yang menutup koneksi."],
        ["OnConnect / OnSend", "virtual void OnConnect(int errorCode); virtual void OnSend(int errorCode)", "void", "Callback saat connect selesai atau socket siap menerima pengiriman lanjutan."],
      ],
      header: `#pragma once
#include <afxwin.h>
#include <afxsock.h>

#define WM_APP_SOCKET_DATA (WM_APP + 30)

class CPeerSocket : public CAsyncSocket
{
public:
    CPeerSocket();
    void SetNotifyWindow(HWND window);
protected:
    HWND m_notifyWindow;
    virtual void OnReceive(int errorCode);
    virtual void OnClose(int errorCode);
};

class CListenSocket : public CAsyncSocket
{
public:
    BOOL Start(UINT port);
protected:
    CPeerSocket m_peer;
    virtual void OnAccept(int errorCode);
};

class CNetworkApp : public CWinApp
{
public:
    virtual BOOL InitInstance();
};`,
      implementation: `#include "stdafx.h"
#include "AsyncSockets.h"

BOOL CNetworkApp::InitInstance()
{
    if (!AfxSocketInit())
        return FALSE;
    return CWinApp::InitInstance();
}

CPeerSocket::CPeerSocket()
    : m_notifyWindow(NULL)
{
}

void CPeerSocket::SetNotifyWindow(HWND window)
{
    m_notifyWindow = window;
}

void CPeerSocket::OnReceive(int errorCode)
{
    if (errorCode != 0)
    {
        Close();
        return;
    }
    char buffer[512];
    const int received = Receive(buffer, sizeof(buffer));
    if (received == SOCKET_ERROR)
    {
        if (GetLastError() != WSAEWOULDBLOCK)
            Close();
        return;
    }
    if (received > 0 && ::IsWindow(m_notifyWindow))
        ::PostMessage(m_notifyWindow, WM_APP_SOCKET_DATA, received, 0);
    // TCP adalah byte stream; aplikasi nyata harus merangkai frame lengkap.
}

void CPeerSocket::OnClose(int errorCode)
{
    if (errorCode != 0)
        TRACE(_T("Socket closed with error %d\\n"), errorCode);
    Close();
}

BOOL CListenSocket::Start(UINT port)
{
    return Create(port, SOCK_STREAM, FD_ACCEPT | FD_CLOSE) && Listen();
}

void CListenSocket::OnAccept(int errorCode)
{
    if (errorCode != 0)
        return;
    if (Accept(m_peer))
    {
        m_peer.AsyncSelect(FD_READ | FD_CLOSE);
        CWnd* mainWindow = AfxGetMainWnd();
        if (mainWindow != NULL)
            m_peer.SetNotifyWindow(mainWindow->GetSafeHwnd());
        else
            m_peer.Close();
    }
}`,
      pitfalls: [
        "Tanpa AfxSocketInit di InitInstance, Create/Connect dapat gagal walau kode callback terlihat benar.",
        "OnReceive tidak menjamin satu callback sama dengan satu pesan aplikasi; TCP dapat memecah atau menggabungkan byte.",
        "Jangan melakukan operasi blocking lama di callback CAsyncSocket; message pump harus tetap memproses event.",
        "Saat Receive mengembalikan SOCKET_ERROR, bedakan WSAEWOULDBLOCK dari error fatal menggunakan GetLastError().",
      ],
    }),
    lesson({
      id: "bab-14-2",
      title: "14.2 CSocket, CSocketFile & CArchive untuk TCP",
      explanation: [
        "CSocket memberi API synchronous di atas CAsyncSocket. Server bisa Create(), Listen(), dan Accept(); client Create() lalu Connect(). Keduanya kemudian memakai Send() dan Receive(). Panggilan synchronous dapat menahan UI atau memicu reentrancy, jadi jalankan komunikasi lama di worker thread atau pastikan UI tidak terjebak menunggu jaringan.",
        "CSocketFile membuat socket terlihat seperti CFile, sehingga CArchive bisa membaca dan menulis tipe MFC seperti CString. Namun, aplikasi tetap perlu menyepakati batas pesan, urutan request/response, versi protokol, timeout, dan apa yang terjadi saat koneksi putus. Flush output sebelum menunggu balasan, dan atur urutan penutupan archive, file, lalu socket.",
        "TCP adalah stream byte, bukan kumpulan pesan yang batasnya selalu sama dengan paket jaringan. Kedua sisi harus sepakat pada format data. Tangani CSocketException dan CArchiveException, lalu tutup objek dalam urutan yang benar. Jangan percaya ukuran payload dari peer sebelum memeriksa batasnya dan mengalokasikan memori.",
      ],
      rows: [
        ["CSocket::Create", "BOOL Create(UINT port = 0, int type = SOCK_STREAM, long events = defaultEvents, LPCTSTR address = NULL)", "BOOL", "Membuat socket untuk operasi client/server."],
        ["CSocket::Connect", "BOOL Connect(LPCTSTR address, UINT port)", "BOOL", "Membuka koneksi TCP; dapat menunggu sambil memompa pesan MFC."],
        ["CSocket::Accept", "BOOL Accept(CSocket& connected, SOCKADDR* address = NULL, int* length = NULL)", "BOOL", "Menerima satu client pada socket yang sudah Listen."],
        ["CSocketFile", "CSocketFile(CSocket* socket, BOOL archiveCompatible = TRUE)", "object", "Membungkus socket sebagai CFile untuk dipakai CArchive."],
        ["CArchive", "CArchive(CFile* file, UINT mode, int bufferSize = 4096)", "object", "Serialisasi data dalam arah load/store."],
        ["CArchive::Flush", "void Flush()", "void", "Mengirim buffer archive output ke lapisan CSocketFile."],
        ["CSocket::Close", "virtual void Close()", "void", "Menutup koneksi dan melepas state socket."],
      ],
      header: `#pragma once
#include <afxwin.h>
#include <afxsock.h>

class CTcpArchiveSample
{
public:
    static BOOL SendOneMessage(LPCTSTR host, UINT port, const CString& text);
    static BOOL ReceiveOneMessage(UINT port, CString& text);
};`,
      implementation: `#include "stdafx.h"
#include "TcpArchiveSample.h"

BOOL CTcpArchiveSample::SendOneMessage(
    LPCTSTR host, UINT port, const CString& text)
{
    CSocket socket;
    if (!socket.Create() || !socket.Connect(host, port))
        return FALSE;

    BOOL sent = FALSE;
    try
    {
        CSocketFile file(&socket);
        CArchive output(&file, CArchive::store);
        output << text;
        output.Flush();
        output.Close();
        file.Close();
        sent = TRUE;
    }
    catch (CException* error)
    {
        error->Delete();
    }
    socket.Close();
    return sent;
}

BOOL CTcpArchiveSample::ReceiveOneMessage(UINT port, CString& text)
{
    CSocket listener;
    if (!listener.Create(port) || !listener.Listen())
        return FALSE;

    CSocket client;
    if (!listener.Accept(client))
    {
        listener.Close();
        return FALSE;
    }

    BOOL received = FALSE;
    try
    {
        CSocketFile file(&client);
        CArchive input(&file, CArchive::load);
        input >> text;
        input.Close();
        file.Close();
        received = TRUE;
    }
    catch (CException* error)
    {
        error->Delete();
    }
    client.Close();
    listener.Close();
    return received;
}`,
      pitfalls: [
        "CSocket::Connect/Receive dapat menunggu; jangan jalankan transaksi jaringan panjang pada handler UI.",
        "Pasangkan archive store dengan load dan gunakan protokol/schema yang sama pada kedua peer.",
        "Flush output sebelum peer menunggu data; jangan mengasumsikan operator << langsung mengirim semua byte.",
        "Tangani exception pointer MFC dan tutup object dalam urutan archive, CSocketFile, lalu socket.",
      ],
    }),
    lesson({
      id: "bab-14-3",
      title: "14.3 Datagram UDP dengan SendTo & ReceiveFrom",
      explanation: [
        "UDP mengirim datagram tanpa membangun koneksi stream. Buat socket SOCK_DGRAM, lalu SendTo() mengirim satu datagram dan ReceiveFrom() menerima satu beserta alamat pengirim. UDP tidak menjamin data sampai, urut, atau hanya diterima sekali. Kalau aplikasi butuh keandalan, tambahkan acknowledgement, timeout, nomor urut, dan retry, atau gunakan TCP.",
        "Ukuran datagram aman bergantung pada jaringan dan MTU. Datagram besar bisa terpecah dan gagal seluruhnya jika satu fragmen hilang. Batasi ukuran, periksa alamat pengirim, dan jangan menganggap payload selalu string dengan null terminator. Pada CAsyncSocket, FD_READ dapat memicu OnReceive() ketika data tersedia.",
        "Broadcast dan multicast membutuhkan pengaturan socket tambahan. SendTo() dan ReceiveFrom() mengembalikan jumlah byte atau SOCKET_ERROR. WSAEWOULDBLOCK pada socket asynchronous biasanya berarti data belum siap, bukan kegagalan permanen. Setelah selesai, panggil Close() dan pastikan pemilik socket mengatur lifetime-nya.",
      ],
      rows: [
        ["CAsyncSocket::Create", "BOOL Create(UINT port, int type, long events, LPCTSTR address = NULL)", "BOOL", "Untuk UDP, gunakan SOCK_DGRAM dan event FD_READ yang diperlukan."],
        ["CAsyncSocket::SendTo", "int SendTo(const void* data, int length, UINT port, LPCTSTR address, int flags = 0)", "int", "Mengirim satu datagram ke peer tertentu."],
        ["CAsyncSocket::ReceiveFrom", "int ReceiveFrom(void* buffer, int length, CString& address, UINT& port, int flags = 0)", "int", "Menerima satu datagram dan mengisi alamat/port pengirim."],
        ["CAsyncSocket::OnReceive", "virtual void OnReceive(int errorCode)", "void", "Callback saat datagram tersedia pada socket asynchronous."],
        ["CAsyncSocket::GetLastError", "static int GetLastError()", "int", "Mengambil error WinSock terakhir, misalnya WSAEWOULDBLOCK."],
        ["CAsyncSocket::Close", "virtual void Close()", "void", "Menutup socket UDP dan membatalkan registrasi event."],
      ],
      header: `#pragma once
#include <afxwin.h>
#include <afxsock.h>

class CUdpChannel : public CAsyncSocket
{
public:
    BOOL Start(UINT localPort);
    int SendText(LPCTSTR host, UINT remotePort, const CString& text);
protected:
    virtual void OnReceive(int errorCode);
};`,
      implementation: `#include "stdafx.h"
#include "UdpChannel.h"

BOOL CUdpChannel::Start(UINT localPort)
{
    return Create(localPort, SOCK_DGRAM, FD_READ | FD_CLOSE);
}

int CUdpChannel::SendText(
    LPCTSTR host, UINT remotePort, const CString& text)
{
    CStringA payload(text);
    return SendTo(payload.GetString(), payload.GetLength(),
                  remotePort, host);
}

void CUdpChannel::OnReceive(int errorCode)
{
    if (errorCode != 0)
    {
        Close();
        return;
    }

    char buffer[1200];
    CString address;
    UINT port = 0;
    const int bytes = ReceiveFrom(buffer, sizeof(buffer),
                                  address, port);
    if (bytes == SOCKET_ERROR)
    {
        if (GetLastError() != WSAEWOULDBLOCK)
            TRACE(_T("UDP receive failed.\\n"));
        return;
    }
    TRACE(_T("Received %d bytes from %s:%u\\n"),
          bytes, address.GetString(), port);
}`,
      pitfalls: [
        "UDP tidak menjamin paket sampai atau berurutan; jangan gunakan SendTo sebagai pengganti protokol reliable tanpa kebutuhan yang jelas.",
        "ReceiveFrom memberikan panjang payload; jangan membaca melewati jumlah byte yang diterima atau menganggap buffer berisi terminator.",
        "Batasi datagram agar tidak bergantung pada fragmentasi IP dan validasi alamat/isi dari pengirim.",
        "Panggil AfxSocketInit sebelum membuat socket, dan tangani WSAEWOULDBLOCK pada model asynchronous.",
      ],
    }),
  ],
};

const databaseLessons = {
  id: "bab-14",
  number: 14,
  partId: "part-4",
  title: "Bab 14: Akses Database dengan ODBC & MFC",
  status: "ready",
  estimatedMinutes: 110,
  summary:
    "Kamu akan membuka koneksi ODBC, mengikat kolom melalui RFX, menjalankan operasi CRUD, dan mengamankan perubahan dengan transaksi.",
  subChapters: [
    lesson({
      id: "bab-14-4",
      title: "14.4 CDatabase, DSN & OpenEx",
      explanation: [
        "ODBC MFC memakai CDatabase dan CRecordset serta membutuhkan driver yang tersedia di komputer tujuan. DSN menyimpan pengaturan koneksi di ODBC Data Source Administrator; connection string tanpa DSN menyebut driver dan alamat server langsung. CDatabase::OpenEx() bisa menampilkan dialog driver, kecuali kamu meminta noOdbcDialog. Untuk aplikasi otomatis, berikan konfigurasi eksplisit dan laporkan CDBException jika koneksi gagal.",
        "CDatabase memegang koneksi yang dipakai recordset. Gunakan kembali koneksi untuk operasi yang saling terkait dan tutup recordset sebelum koneksinya. Jangan menaruh password di source code atau arsip proyek. Pastikan driver, kredensial, TLS, dan arsitektur 32/64-bit sesuai lingkungan deployment.",
        "OpenEx() hanya membuka koneksi; ia tidak memastikan schema atau query-mu benar. Periksa IsOpen(), lalu tutup koneksi dengan Close() atau biarkan destructor. Uji driver dan connection string di lingkungan yang sama dengan deployment. Hindari menyusun SQL dari input pengguna mentah; gunakan parameterisasi yang didukung.",
      ],
      rows: [
        ["CDatabase::OpenEx", "BOOL OpenEx(LPCTSTR connectString, DWORD options = 0, BOOL readOnly = FALSE)", "BOOL", "Membuka koneksi ODBC dari DSN atau connection string."],
        ["CDatabase::IsOpen", "BOOL IsOpen() const", "BOOL", "Menguji apakah koneksi database aktif."],
        ["CDatabase::Close", "void Close()", "void", "Menutup koneksi; recordset harus ditutup lebih dahulu."],
        ["CDatabase::ExecuteSQL", "void ExecuteSQL(LPCTSTR sql)", "void", "Menjalankan perintah SQL non-rowset; tidak mengembalikan recordset."],
        ["CDatabase::BeginTrans", "BOOL BeginTrans()", "BOOL", "Memulai transaksi bila driver/database mendukungnya."],
        ["CDBException", "m_strError; m_nRetCode", "members", "Membawa pesan ODBC dan kode error untuk diagnostik."],
      ],
      header: `#pragma once
#include <afxdb.h>

class CAcademyDatabase
{
public:
    CAcademyDatabase();
    BOOL OpenDsn();
    BOOL OpenDsnLess(LPCTSTR server, LPCTSTR database);
    void Close();
    CDatabase& GetDatabase();
private:
    CDatabase m_database;
};`,
      implementation: `#include "stdafx.h"
#include "AcademyDatabase.h"

CAcademyDatabase::CAcademyDatabase()
{
}

BOOL CAcademyDatabase::OpenDsn()
{
    if (m_database.IsOpen())
        return TRUE;
    return m_database.OpenEx(
        _T("DSN=MfcAcademy;Trusted_Connection=Yes;"),
        CDatabase::noOdbcDialog);
}

BOOL CAcademyDatabase::OpenDsnLess(
    LPCTSTR server, LPCTSTR database)
{
    CString connection;
    connection.Format(
        _T("DRIVER={SQL Server};SERVER=%s;DATABASE=%s;Trusted_Connection=Yes;"),
        server, database);
    return m_database.OpenEx(connection, CDatabase::noOdbcDialog);
}

void CAcademyDatabase::Close()
{
    if (m_database.IsOpen())
        m_database.Close();
}

CDatabase& CAcademyDatabase::GetDatabase()
{
    return m_database;
}`,
      pitfalls: [
        "Nama DSN/driver dan arsitektur driver (32-bit vs 64-bit) harus cocok dengan proses MFC yang menjalankannya.",
        "Jangan menanamkan password produksi pada connection string di source, log, atau file backup.",
        "Tangkap CDBException* pada operasi ODBC dan panggil Delete() setelah membaca pesan diagnostik.",
        "Jangan menutup CDatabase ketika CRecordset yang menggunakannya masih terbuka.",
      ],
    }),
    lesson({
      id: "bab-14-5",
      title: "14.5 CRecordset, Record Field Exchange & Operasi CRUD",
      explanation: [
        "CRecordset membawa baris hasil query ke member C++ dan mengelola cursor. Pilih snapshot, dynaset, atau forwardOnly sesuai kebutuhan dan dukungan driver. Di kelas turunan, DoFieldExchange() memakai RFX_Text, RFX_Long, RFX_Date, dan makro sejenis untuk menghubungkan kolom ke member. Pastikan nama field dan tipe C++ cocok dengan schema.",
        "Open() membuka query, lalu IsEOF() dan MoveNext() membantu menelusuri hasil. AddNew() menyiapkan baris baru; Edit() menyiapkan perubahan; Update() mengirimnya ke database; Delete() menghapus baris aktif. Perubahan belum tersimpan sebelum Update() berhasil. Tangani constraint, nilai null, konflik perubahan, dan kolom identity.",
        "Snapshot cocok untuk pembacaan yang stabil, forwardOnly untuk scan satu arah yang hemat resource, dan dynaset untuk melihat perubahan sesuai dukungan driver. Tutup recordset setelah dipakai. RFX mengurus pertukaran serta konversi data, bukan aturan bisnis, jadi tetap validasi nilai dan hak akses sebelum menyimpan.",
      ],
      rows: [
        ["CRecordset::Open", "virtual BOOL Open(UINT type, LPCTSTR sql = NULL, DWORD options = none)", "BOOL", "Membuka cursor dari tabel/query dengan mode recordset tertentu."],
        ["CRecordset::MoveNext", "virtual void MoveNext()", "void", "Memindahkan cursor ke baris berikutnya."],
        ["CRecordset::IsEOF", "BOOL IsEOF() const", "BOOL", "TRUE jika cursor sudah melewati baris terakhir."],
        ["CRecordset::AddNew / Edit", "virtual void AddNew(); virtual void Edit()", "void", "Memulai buffer record baru atau mengedit record aktif."],
        ["CRecordset::Update", "virtual BOOL Update()", "BOOL", "Mengirim buffer AddNew/Edit ke database."],
        ["CRecordset::Delete", "virtual void Delete()", "void", "Menghapus record aktif; cursor tidak otomatis pindah ke record berikut."],
        ["RFX_Text / RFX_Long / RFX_Date", "void RFX_*(CFieldExchange* fx, LPCTSTR name, TYPE& value)", "void", "Mengikat field ODBC ke member pada DoFieldExchange."],
      ],
      header: `#pragma once
#include <afxdb.h>

class CStudentRecordset : public CRecordset
{
public:
    CStudentRecordset(CDatabase* database = NULL);
    CString m_name;
    LONG m_id;
    CTime m_created;
protected:
    virtual void DoFieldExchange(CFieldExchange* fieldExchange);
};

BOOL ReadStudents(CDatabase& database, CStringArray& names);
BOOL AddStudent(CDatabase& database, LONG id, const CString& name);
BOOL RenameStudent(CDatabase& database, LONG id, LPCTSTR name);
BOOL DeleteStudent(CDatabase& database, LONG id);`,
      implementation: `#include "stdafx.h"
#include "StudentRecordset.h"

CStudentRecordset::CStudentRecordset(CDatabase* database)
    : CRecordset(database), m_id(0)
{
    m_nFields = 3;
}

void CStudentRecordset::DoFieldExchange(CFieldExchange* fieldExchange)
{
    fieldExchange->SetFieldType(CFieldExchange::outputColumn);
    RFX_Long(fieldExchange, _T("[StudentId]"), m_id);
    RFX_Text(fieldExchange, _T("[Name]"), m_name);
    RFX_Date(fieldExchange, _T("[CreatedAt]"), m_created);
}

BOOL ReadStudents(CDatabase& database, CStringArray& names)
{
    CStudentRecordset rows(&database);
    rows.Open(CRecordset::snapshot,
        _T("SELECT StudentId, Name, CreatedAt FROM Students"),
        CRecordset::readOnly);
    while (!rows.IsEOF())
    {
        names.Add(rows.m_name);
        rows.MoveNext();
    }
    rows.Close();
    return TRUE;
}

BOOL AddStudent(CDatabase& database, LONG id, const CString& name)
{
    CStudentRecordset rows(&database);
    rows.Open(CRecordset::dynaset,
        _T("SELECT StudentId, Name, CreatedAt FROM Students"));
    rows.AddNew();
    rows.m_id = id;
    rows.m_name = name;
    rows.m_created = CTime::GetCurrentTime();
    const BOOL saved = rows.Update();
    rows.Close();
    return saved;
}

BOOL RenameStudent(CDatabase& database, LONG id, LPCTSTR name)
{
    CString sql;
    sql.Format(_T("SELECT StudentId, Name, CreatedAt FROM Students WHERE StudentId=%ld"), id);
    CStudentRecordset rows(&database);
    rows.Open(CRecordset::dynaset, sql);
    if (rows.IsEOF())
    {
        rows.Close();
        return FALSE;
    }
    rows.Edit();
    rows.m_name = name;
    const BOOL saved = rows.Update();
    rows.Close();
    return saved;
}

BOOL DeleteStudent(CDatabase& database, LONG id)
{
    CString sql;
    sql.Format(_T("SELECT StudentId, Name, CreatedAt FROM Students WHERE StudentId=%ld"), id);
    CStudentRecordset rows(&database);
    rows.Open(CRecordset::dynaset, sql);
    if (rows.IsEOF())
    {
        rows.Close();
        return FALSE;
    }
    rows.Delete();
    rows.Close();
    return TRUE;
}`,
      pitfalls: [
        "m_nFields harus konsisten dengan jumlah field RFX dan nama kolom harus sesuai query.",
        "AddNew/Edit hanya mengubah buffer recordset; lupa Update() berarti perubahan tidak dikirim ke database.",
        "Setelah Delete, jangan langsung membaca field record yang telah dihapus; lakukan MoveNext atau refresh sesuai cursor.",
        "Tangani nilai SQL NULL dan konversi tipe secara eksplisit bila skema mengizinkan null.",
      ],
    }),
    lesson({
      id: "bab-14-6",
      title: "14.6 SQL Langsung, Transaksi & Konsistensi Data",
      explanation: [
        "ExecuteSQL() menjalankan perintah seperti UPDATE, DELETE, atau DDL yang tidak menghasilkan baris untuk dibaca. Untuk hasil SELECT, gunakan CRecordset. Jangan merangkai SQL dari input pengguna karena rawan injection dan kesalahan quoting. Gunakan parameter binding atau stored procedure yang tervalidasi.",
        "Transaksi membuat beberapa perubahan menjadi satu unit jika database mendukungnya. Periksa CanTransact(), mulai dengan BeginTrans(), lalu CommitTrans() setelah semua langkah berhasil. Jika ada kegagalan, jalankan Rollback(). Periksa nilai balik dan pastikan jalur exception juga membatalkan transaksi. Perilaku transaksi bersarang berbeda antar-driver.",
        "Isolation level, locking, autocommit, dan deadlock bergantung pada database yang dipakai; ODBC tidak menghapus perbedaan itu. Tangani CDBException dan catat template query serta kode error, tanpa kredensial atau data sensitif. Jaga transaksi tetap singkat supaya lock tidak ditahan terlalu lama.",
      ],
      rows: [
        ["CDatabase::CanTransact", "BOOL CanTransact()", "BOOL", "Menguji dukungan transaksi dari driver aktif."],
        ["CDatabase::BeginTrans", "BOOL BeginTrans()", "BOOL", "Memulai unit transaksi pada koneksi."],
        ["CDatabase::CommitTrans", "BOOL CommitTrans()", "BOOL", "Mengesahkan perubahan transaksi."],
        ["CDatabase::Rollback", "BOOL Rollback()", "BOOL", "Membatalkan perubahan yang belum di-commit."],
        ["CDatabase::ExecuteSQL", "void ExecuteSQL(LPCTSTR sql)", "void", "Menjalankan statement tanpa hasil baris; error disampaikan sebagai CDBException."],
        ["CRecordset::Requery", "virtual void Requery()", "void", "Menjalankan ulang query recordset sesuai state dan parameter yang aktif."],
      ],
      header: `#pragma once
#include <afxdb.h>

class CDatabaseBatch
{
public:
    explicit CDatabaseBatch(CDatabase& database);
    BOOL ArchiveGraduatedStudents();
private:
    CDatabase& m_database;
};`,
      implementation: `#include "stdafx.h"
#include "DatabaseBatch.h"

CDatabaseBatch::CDatabaseBatch(CDatabase& database)
    : m_database(database)
{
}

BOOL CDatabaseBatch::ArchiveGraduatedStudents()
{
    if (!m_database.IsOpen() || !m_database.CanTransact())
        return FALSE;
    if (!m_database.BeginTrans())
        return FALSE;

    TRY
    {
        m_database.ExecuteSQL(
            _T("UPDATE Students SET Active=0 WHERE Status='Graduated'"));
        if (!m_database.CommitTrans())
        {
            m_database.Rollback();
            return FALSE;
        }
        return TRUE;
    }
    CATCH(CDBException, error)
    {
        m_database.Rollback();
        error->ReportError();
        error->Delete();
        return FALSE;
    }
    END_CATCH
    return FALSE;
}`,
      pitfalls: [
        "Contoh ExecuteSQL di atas hanya untuk input tepercaya; jangan format nilai pengguna langsung ke SQL. Gunakan parameterized command/stored procedure.",
        "Pastikan Rollback terjadi pada seluruh jalur gagal setelah BeginTrans dan periksa hasil CommitTrans/Rollback.",
        "Tidak semua ODBC driver mendukung transaksi atau nested transaction dengan semantik yang sama; cek CanTransact.",
        "Jangan menahan transaksi selama operasi UI, jaringan, atau interaksi pengguna; hal itu memperpanjang lock database.",
      ],
    }),
  ],
};

chapter14.subChapters.push(...databaseLessons.subChapters);

export const part4Chapters = [chapter12, chapter13, chapter14];
export default part4Chapters;
