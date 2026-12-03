// BAGIAN V: Arsitektur Lanjutan, COM & Diagnostic Debugging (Bab 15-16)

const lesson = ({ id, title, explanation, rows, header, implementation, definition, pitfalls }) => ({
  id,
  title,
  blocks: [
    ...explanation.map((text) => ({ type: "paragraph", text })),
    {
      type: "table",
      caption: "Tabel Referensi Kelas, Fungsi & Makro",
      columns: ["Nama Fungsi / Makro", "Signature / Parameter", "Return Type", "Penjelasan"],
      rows,
    },
    {
      type: "code",
      caption: "Contoh implementasi MFC untuk Visual Studio 2010",
      files: [
        { label: `${id.replaceAll("-", "_")}.h`, language: "cpp", code: header },
        { label: `${id.replaceAll("-", "_")}.cpp`, language: "cpp", code: implementation },
        ...(definition ? [{ label: `${id.replaceAll("-", "_")}.def`, language: "text", code: definition }] : []),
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

export const chapter15 = {
  id: "bab-15",
  number: 15,
  partId: "part-5",
  title: "Bab 15: Dynamic Link Libraries (DLL) di MFC",
  status: "ready",
  estimatedMinutes: 100,
  summary:
    "Kita akan memilih jenis DLL yang tepat, menjaga resource saat melewati batas modul, dan merancang ekspor fungsi atau kelas dengan ABI yang cocok.",
  subChapters: [
    lesson({
      id: "bab-15-1",
      title: "15.1 Regular DLL Statis, Regular DLL Dinamis & Extension DLL",
      explanation: [
        "Ada dua pilihan utama untuk Regular DLL. Pada static linking, DLL membawa salinan MFC sendiri; ukuran bertambah dan state MFC-nya terpisah dari aplikasi. Pada dynamic linking, DLL memakai shared MFC DLL dan biasanya dibangun dengan konfigurasi _USRDLL serta _AFXDLL. Untuk API yang dipakai aplikasi non-MFC, lebih aman mengekspor fungsi bergaya C atau opaque handle daripada mengekspos layout objek MFC.",
        "MFC Extension DLL dibuat khusus untuk memperluas aplikasi MFC, termasuk mengekspor kelas turunan CObject atau CWnd dan resource. Extension memakai shared MFC; konfigurasi umumnya mendefinisikan _AFXEXT agar AFX_EXT_CLASS memilih dllexport atau dllimport sesuai modul. Aplikasi pemakai perlu kompatibel dengan versi MFC, CRT, toolset, konfigurasi Debug/Release, dan aturan ownership. _AFXDLL menunjukkan shared linkage, tetapi sendirian tidak membuktikan DLL itu extension.",
        "Pilih jenis DLL berdasarkan siapa pemakainya dan apa yang melewati batas modul. API C sederhana cocok untuk plugin non-MFC; Regular DLL cocok untuk fungsi dan resource miliknya; Extension DLL cocok saat kedua sisi memang berbagi kelas MFC. Hindari menjadikan STL, CString, atau CWnd sebagai ABI universal. Samakan runtime library dan dokumentasikan siapa yang membuat serta membebaskan setiap resource.",
      ],
      rows: [
        ["Regular DLL statically linked", "MFC Static Library pada project DLL", "DLL", "Setiap DLL membawa salinan MFC sendiri; cocok untuk function API tanpa transfer object MFC."],
        ["Regular DLL dynamically linked", "_USRDLL + shared MFC (_AFXDLL); fungsi ekspor", "DLL", "Memakai shared MFC runtime; exported entry point yang memakai MFC perlu mengelola module state."],
        ["MFC Extension DLL", "_AFXDLL dan konfigurasi extension (_AFXEXT); AFX_EXT_CLASS", "DLL", "Memperluas MFC client dan dapat mengekspor class/runtime/resource chain MFC."],
        ["AFX_EXT_CLASS", "class AFX_EXT_CLASS CMyClass : public CObject", "macro", "Menghasilkan export/import class sesuai konfigurasi extension DLL."],
        ["__declspec(dllexport/dllimport)", "__declspec(dllexport) / __declspec(dllimport)", "macro", "Mengekspor simbol dari DLL atau mengimpor deklarasi pada consumer."],
        ["extern \"C\"", "extern \"C\" ReturnType Function(...)", "linkage", "Menonaktifkan C++ name mangling; calling convention tetap dapat memberi dekorasi ABI."],
      ],
      header: `#pragma once

#ifdef MFC_PLUGIN_BUILD
#define MFC_PLUGIN_API extern "C" __declspec(dllexport)
#else
#define MFC_PLUGIN_API extern "C" __declspec(dllimport)
#endif

// Gunakan tipe sederhana pada API yang tidak berbagi object MFC.
MFC_PLUGIN_API int WINAPI MfcPluginAdd(int left, int right);`,
      implementation: `#include "stdafx.h"

// Definisikan macro build hanya pada project DLL, bukan pada client.
#define MFC_PLUGIN_BUILD
#include "PluginApi.h"

// Fungsi C ABI menjaga nama export bebas dari C++ name mangling.
MFC_PLUGIN_API int WINAPI MfcPluginAdd(int left, int right)
{
    // Hindari mengembalikan CString/CWnd dari Regular DLL ke client non-MFC.
    return left + right;
}`,
      pitfalls: [
        "Jangan menyamakan _AFXDLL dengan Extension DLL: shared-MFC regular DLL juga dapat memakai _AFXDLL; extension project juga memerlukan konfigurasi extension yang tepat.",
        "Mengekspor class CObject/CWnd dari Regular DLL bukan pengganti Extension DLL; client dapat memiliki runtime, allocator, dan module state berbeda.",
        "Static vs shared MFC memengaruhi ukuran, runtime dependency, state, dan deployment; jangan mencampur konfigurasi CRT/MFC antar-modul.",
        "API extern \"C\" tetap harus menetapkan calling convention, ukuran tipe, ownership, error contract, dan aturan kompatibilitas.",
      ],
    }),
    lesson({
      id: "bab-15-2",
      title: "15.2 AFX_MODULE_STATE, HINSTANCE Resource & CDynLinkLibrary",
      explanation: [
        "MFC menyimpan konteks untuk tiap module dan thread, termasuk aplikasi aktif serta resource yang sedang dicari. Saat fungsi Regular DLL dipanggil dari EXE, thread masih membawa state pemanggil. Akibatnya DoModal() atau LoadString() bisa mencari resource di modul yang salah. Letakkan AFX_MANAGE_STATE(AfxGetStaticModuleState()) di awal setiap fungsi ekspor yang masuk ke MFC; makro ini memasang state DLL sementara lalu memulihkan state sebelumnya.",
        "HINSTANCE modul dan resource handle aktif saling terkait, tetapi bukan hal yang sama. AfxGetInstanceHandle() mengambil instance sesuai state saat ini, sedangkan AfxGetResourceHandle()/AfxSetResourceHandle() mengatur pencarian resource MFC. Pastikan setiap batas ekspor Regular DLL berpindah ke module state yang benar. Helper internal tidak perlu mengulang makro bila sudah dipanggil di dalam scope yang tepat.",
        "Extension DLL mendaftarkan dirinya dengan cara berbeda. AfxInitExtensionModule() menyiapkan AFX_EXTENSION_MODULE, lalu CDynLinkLibrary menambahkan kelas dan resource DLL ke chain yang dapat dicari aplikasi. Ikuti urutan startup/shutdown dari Wizard. Hindari pekerjaan berat atau pemanggilan kode yang tidak aman ketika Windows sedang memegang loader lock.",
      ],
      rows: [
        ["AFX_MANAGE_STATE", "AFX_MANAGE_STATE(AfxGetStaticModuleState())", "scope guard", "Mengganti module state aktif sementara dan memulihkan state sebelumnya saat fungsi keluar."],
        ["AfxGetStaticModuleState", "AFX_MODULE_STATE* AfxGetStaticModuleState()", "AFX_MODULE_STATE*", "Mengambil state statis modul pemanggil untuk pola manage-state."],
        ["AfxGetResourceHandle", "HINSTANCE AfxGetResourceHandle()", "HINSTANCE", "Mengambil resource handle yang aktif menurut MFC module state."],
        ["AfxSetResourceHandle", "void AfxSetResourceHandle(HINSTANCE resource)", "void", "Mengubah resource handle aktif; pulihkan kembali bila perubahan hanya sementara."],
        ["AfxInitExtensionModule", "BOOL AfxInitExtensionModule(AFX_EXTENSION_MODULE&, HINSTANCE)", "BOOL", "Menginisialisasi struktur extension module saat DLL attach."],
        ["CDynLinkLibrary", "CDynLinkLibrary(AFX_EXTENSION_MODULE&, BOOL bSystem = FALSE)", "object", "Mendaftarkan extension DLL ke chain dinamis/resource MFC aplikasi."],
      ],
      header: `#pragma once
#include <afxwin.h>

class CPluginDialog : public CDialog
{
public:
    explicit CPluginDialog(CWnd* parent = NULL);
};

#if !defined(PLUGIN_EXTENSION_BUILD)
extern "C" __declspec(dllexport)
BOOL WINAPI ShowDllDialog(HWND owner);
#endif`,
      implementation: `#include "stdafx.h"
#include "PluginDialog.h"
#include "resource.h"
#include <afxext.h>

CPluginDialog::CPluginDialog(CWnd* parent)
    : CDialog(IDD_PLUGIN_SETTINGS, parent)
{
}

#if defined(PLUGIN_EXTENSION_BUILD)
// Pola DllMain Extension DLL yang dibuat/diadaptasi dari project wizard MFC.
static AFX_EXTENSION_MODULE g_extensionModule = { NULL, NULL };

extern "C" int APIENTRY DllMain(
    HINSTANCE instance, DWORD reason, LPVOID reserved)
{
    if (reason == DLL_PROCESS_ATTACH)
    {
        if (!AfxInitExtensionModule(g_extensionModule, instance))
            return 0;
        new CDynLinkLibrary(g_extensionModule);
    }
    else if (reason == DLL_PROCESS_DETACH)
    {
        AfxTermExtensionModule(g_extensionModule);
    }
    return 1;
}
#else
extern "C" __declspec(dllexport)
BOOL WINAPI ShowDllDialog(HWND owner)
{
#if defined(_USRDLL) && defined(_AFXDLL)
    AFX_MANAGE_STATE(AfxGetStaticModuleState());
#endif
    // Module state sudah berpindah sebelum constructor mencari template dialog.
    CPluginDialog dialog(CWnd::FromHandle(owner));
    return dialog.DoModal() == IDOK;
}
#endif`,
      pitfalls: [
        "Memanggil DoModal/LoadString sebelum AFX_MANAGE_STATE dapat membuat MFC mencari resource di executable host atau gagal menemukan dialog.",
        "Tempatkan AFX_MANAGE_STATE sebagai statement pertama exported function, sebelum membuat object/helper MFC.",
        "Jangan menambahkan AFX_MANAGE_STATE sebagai pengganti CDynLinkLibrary pada Extension DLL; keduanya menyelesaikan model integrasi yang berbeda.",
        "Gunakan DllMain minimal dan pola generated extension project; loader lock membatasi operasi yang aman saat attach/detach.",
      ],
    }),
    lesson({
      id: "bab-15-3",
      title: "15.3 Export/Import Simbol C++, AFX_EXT_CLASS & File .def",
      explanation: [
        "Compiler biasanya mengubah nama simbol C++ agar informasi kelas, namespace, overload, dan calling convention ikut terbawa. Jadi nama di source belum tentu sama dengan nama export. `extern \"C\"` meminta nama tanpa C++ name mangling, sedangkan __declspec(dllexport/dllimport) menandai ekspor dan impor simbol. File .def memberi kendali atas nama publik dan ordinal. Periksa hasil akhirnya dengan DUMPBIN /EXPORTS, terutama bila target x86 dan x64 berbeda.",
        "AFX_EXT_CLASS membantu mengekspor kelas untuk MFC Extension DLL; makro ini bukan jaminan ABI universal. Kelas yang diekspor bergantung pada layout, base class, versi compiler, CRT/MFC, dan ownership yang cocok di kedua sisi. Hindari inline code yang bergantung pada private layout. Jika kompatibilitas jangka panjang penting, pertimbangkan API C berversi.",
        "Consumer memakai import library .lib saat link, tetapi DLL tetap harus tersedia saat aplikasi dijalankan. Untuk fungsi C, sediakan header dan jelaskan versi serta cara melaporkan error. Jika memakai .def, cocokkan nama ekspor dengan yang dicari consumer dan ekspor hanya simbol yang memang dibutuhkan.",
      ],
      rows: [
        ["AFX_EXT_CLASS", "class AFX_EXT_CLASS CPluginNode : public CObject", "macro", "Deklarasi export/import class MFC pada Extension DLL."],
        ["__declspec(dllexport)", "__declspec(dllexport) ReturnType Function(...)", "attribute", "Menandai fungsi/data/class untuk diekspor dari DLL."],
        ["__declspec(dllimport)", "__declspec(dllimport) ReturnType Function(...)", "attribute", "Mengoptimalkan referensi consumer ke simbol DLL yang diimpor."],
        ["extern \"C\"", "extern \"C\" int __cdecl GetPluginVersion(void)", "linkage", "Menghilangkan C++ mangling; C calling convention dapat tetap memiliki dekorasi x86."],
        [".def EXPORTS", "EXPORTS PublicName[=InternalName] @ordinal", "linker directive", "Mengatur nama/alias/ordinal simbol pada DLL export table."],
        ["DUMPBIN /EXPORTS", "dumpbin /exports Plugin.dll", "tool", "Memeriksa nama simbol yang benar-benar diekspor oleh linker."],
      ],
      header: `#pragma once
#include <afxwin.h>

class AFX_EXT_CLASS CPluginNode : public CObject
{
    DECLARE_DYNAMIC(CPluginNode)
public:
    CPluginNode();
    int GetValue() const;
private:
    int m_value;
};

#ifdef PLUGIN_C_API_BUILD
#define PLUGIN_C_API extern "C" __declspec(dllexport)
#else
#define PLUGIN_C_API extern "C" __declspec(dllimport)
#endif

PLUGIN_C_API int __cdecl MfcPluginGetVersion(void);`,
      implementation: `#include "stdafx.h"
#define PLUGIN_C_API_BUILD
#include "PluginExports.h"

IMPLEMENT_DYNAMIC(CPluginNode, CObject)

CPluginNode::CPluginNode()
    : m_value(1)
{
}

int CPluginNode::GetValue() const
{
    return m_value;
}

// C linkage memberi nama entry point yang tidak memakai C++ mangling.
extern "C" __declspec(dllexport)
int __cdecl MfcPluginGetVersion(void)
{
    return 1;
}`,
      definition: `LIBRARY "MfcPlugin"
EXPORTS
    ; Nama internal dapat didekorasi pada x86; sesuaikan alias dengan linker.
    MfcPluginGetVersion=_MfcPluginGetVersion`,
      pitfalls: [
        "Jangan menganggap extern \"C\" menghapus dekorasi calling convention; pada x86 __cdecl biasanya tetap memakai underscore internal.",
        "File .def harus menunjuk internal symbol yang benar untuk arsitektur target; verifikasi hasil link dengan DUMPBIN /EXPORTS.",
        "AFX_EXT_CLASS mensyaratkan consumer MFC dan ABI/runtime kompatibel; gunakan C ABI untuk plugin non-MFC.",
        "Perubahan layout class yang diekspor dapat merusak consumer lama; jaga interface stabil dan version-kan API.",
      ],
    }),
  ],
};

export const chapter16 = {
  id: "bab-16",
  number: 16,
  partId: "part-5",
  title: "Bab 16: COM, ActiveX & Diagnostic Memory Debugging",
  status: "ready",
  estimatedMinutes: 120,
  summary:
    "Kamu akan memahami interface COM, mengendalikan ActiveX dan event-nya, lalu memakai alat Debug untuk menelusuri kebocoran memori.",
  subChapters: [
    lesson({
      id: "bab-16-1",
      title: "16.1 IUnknown, IDispatch & Interface/Dispatch Maps",
      explanation: [
        "COM memisahkan kontrak dari kode yang menjalankannya lewat interface dan IID. IUnknown menyediakan QueryInterface() untuk meminta interface, AddRef() untuk menambah reference, dan Release() untuk melepasnya. Ikuti aturan reference counting supaya objek tidak bocor atau dihancurkan terlalu cepat. IDispatch menambahkan Automation, sehingga client seperti VB/VBA bisa memanggil method melalui DISPID, Invoke(), dan VARIANT tanpa mengenal kelas C++ di baliknya.",
        "Di MFC, CCmdTarget menyediakan interface map dan dukungan Automation. DECLARE_INTERFACE_MAP/BEGIN_INTERFACE_MAP menghubungkan IID ke interface part yang dibuat dengan BEGIN_INTERFACE_PART/END_INTERFACE_PART. METHOD_PROLOGUE membantu interface part mengakses objek pemilik. Untuk IDispatch, DECLARE_DISPATCH_MAP dan DISP_FUNCTION memetakan nama, tipe hasil, parameter, serta DISPID.",
        "Pertahankan urutan method pada vtable COM dan kembalikan HRESULT yang sesuai. Jangan biarkan exception C++ menyeberangi batas COM. Validasi pointer output sebelum menulis hasil. Automation memakai VARIANT dan BSTR; perubahan nama atau DISPID bisa merusak client late-bound, jadi rencanakan versioning interface dengan hati-hati.",
      ],
      rows: [
        ["IUnknown::QueryInterface", "HRESULT QueryInterface(REFIID iid, void** object)", "HRESULT", "Meminta interface yang didukung oleh object berdasarkan IID."],
        ["IUnknown::AddRef", "ULONG AddRef()", "ULONG", "Menambah reference count sebelum reference COM disimpan/dipakai."],
        ["IUnknown::Release", "ULONG Release()", "ULONG", "Mengurangi reference count; object dapat dihancurkan saat count mencapai nol."],
        ["DECLARE_INTERFACE_MAP", "DECLARE_INTERFACE_MAP()", "macro", "Mendeklarasikan peta IID/interface pada turunan CCmdTarget."],
        ["BEGIN_INTERFACE_PART", "BEGIN_INTERFACE_PART(localName, interfaceType) ... END_INTERFACE_PART(localName)", "macro", "Membuat interface part MFC yang dijembatani ke object pemilik."],
        ["DECLARE_DISPATCH_MAP / DISP_FUNCTION", "DISP_FUNCTION(class, \"Name\", member, VARTYPE, VTS_ARGS)", "macro", "Mendaftarkan method Automation untuk IDispatch Invoke."],
      ],
      header: `#pragma once
#include <afxdisp.h>

extern const IID IID_ICounter;

interface ICounter : public IUnknown
{
    STDMETHOD(GetValue)(LONG* value) = 0;
};

class CCounterObject : public CCmdTarget
{
    DECLARE_INTERFACE_MAP()
    DECLARE_DISPATCH_MAP()
    BEGIN_INTERFACE_PART(Counter, ICounter)
        STDMETHOD(GetValue)(LONG* value);
    END_INTERFACE_PART(Counter)
public:
    CCounterObject();
    LONG GetValueForAutomation();
private:
    LONG m_value;
};`,
      implementation: `#include "stdafx.h"
#include "CounterObject.h"

const IID IID_ICounter =
{ 0x7d463a20, 0x52c5, 0x4a13, { 0x90, 0x31, 0x12, 0x42, 0x73, 0x55, 0x09, 0x01 } };

CCounterObject::CCounterObject()
    : m_value(0)
{
    EnableAutomation(); // Mengaktifkan surface IDispatch MFC.
}

BEGIN_INTERFACE_MAP(CCounterObject, CCmdTarget)
    INTERFACE_PART(CCounterObject, IID_ICounter, Counter)
END_INTERFACE_MAP()

BEGIN_DISPATCH_MAP(CCounterObject, CCmdTarget)
    DISP_FUNCTION(CCounterObject, "Value", GetValueForAutomation, VT_I4, VTS_NONE)
END_DISPATCH_MAP()

STDMETHODIMP CCounterObject::XCounter::GetValue(LONG* value)
{
    METHOD_PROLOGUE(CCounterObject, Counter);
    if (value == NULL)
        return E_POINTER;
    *value = pThis->m_value;
    return S_OK;
}

LONG CCounterObject::GetValueForAutomation()
{
    return m_value;
}`,
      pitfalls: [
        "Setiap reference COM yang disimpan harus memiliki aturan AddRef/Release seimbang; jangan memanggil delete pada object yang dikelola COM.",
        "Jaga IID dan urutan method interface tetap stabil; perubahan kontrak sebaiknya memakai interface IID baru.",
        "Periksa pointer output dan kembalikan HRESULT; jangan biarkan exception C++ melewati boundary COM.",
        "DISP_FUNCTION signature/VT_* dan VTS_* harus cocok dengan method C++; salah tipe dapat menghasilkan Invoke failure atau data salah.",
      ],
    }),
    lesson({
      id: "bab-16-2",
      title: "16.2 ActiveX Control, COleDispatchDriver & Event Sink",
      explanation: [
        "ActiveX control adalah objek COM yang ditempatkan di dalam aplikasi host dan dapat menyediakan Automation serta event. Di dialog MFC, kamu biasanya menambahkannya lewat resource editor lalu menghubungkannya dengan DDX_Control. COleDispatchDriver membungkus IDispatch; InvokeHelper() mengemas DISPID, jenis pemanggilan, tipe hasil, dan parameter VTS_* sebelum memanggil IDispatch::Invoke().",
        "Event ActiveX dikirim melalui connection point. Event sink map MFC menghubungkan Control ID dan DISPID ke handler lewat DECLARE_EVENTSINK_MAP serta ON_EVENT. Parameter VTS_* harus cocok dengan type library control. Untuk WebBrowser, misalnya, Navigate() memanggil method dan NavigateComplete2 bisa ditangkap sebagai event. Periksa Object Browser atau type library untuk memastikan nama dan signature control pihak ketiga.",
        "Pastikan aplikasi sudah menginisialisasi OLE dan control tersedia dengan arsitektur 32/64-bit yang cocok. Jangan memanggil InvokeHelper() sebelum control menyediakan IDispatch. Panggilan Automation bisa gagal atau memicu reentrancy pada UI; tangani HRESULT/exception, validasi input, dan jangan menjalankan pekerjaan lama di handler event.",
      ],
      rows: [
        ["COleDispatchDriver::AttachDispatch", "void AttachDispatch(LPDISPATCH dispatch, BOOL autoRelease = TRUE)", "void", "Mengikat wrapper ke IDispatch; wrapper dapat melepas reference saat detach/destructor."],
        ["COleDispatchDriver::InvokeHelper", "void InvokeHelper(DISPID id, WORD flags, VARTYPE returnType, void* result, const BYTE* parameterInfo, ...)", "void", "Memanggil Automation method/property menggunakan DISPID dan VTS signature."],
        ["DDX_Control", "DDX_Control(CDataExchange* pDX, int id, CWnd& control)", "void", "Mengikat wrapper window ke ActiveX control yang ditempatkan pada dialog resource."],
        ["DECLARE_EVENTSINK_MAP", "DECLARE_EVENTSINK_MAP()", "macro", "Mendeklarasikan event sink map pada CWnd/dialog container."],
        ["ON_EVENT", "ON_EVENT(class, controlId, dispid, handler, VTS_ARGS)", "macro", "Memetakan event ActiveX berdasarkan control ID dan DISPID ke handler MFC."],
        ["CWnd::GetControlUnknown", "LPUNKNOWN GetControlUnknown()", "LPUNKNOWN", "Mengambil IUnknown dari control site untuk QueryInterface ke IDispatch."],
      ],
      header: `#pragma once
#include <afxdisp.h>
#include <afxwin.h>

class CWebBrowserDispatch : public COleDispatchDriver
{
public:
    void Navigate(LPCTSTR address);
    BOOL IsAttached() const;
};

class CBrowserDlg : public CDialog
{
public:
    CBrowserDlg();
protected:
    CWnd m_browserControl;
    CWebBrowserDispatch m_browser;
    virtual void DoDataExchange(CDataExchange* pDX);
    virtual BOOL OnInitDialog();
    afx_msg void OnNavigateComplete2(LPDISPATCH browser, VARIANT* url);
    DECLARE_EVENTSINK_MAP()
};`,
      implementation: `#include "stdafx.h"
#include "BrowserDlg.h"

void CWebBrowserDispatch::Navigate(LPCTSTR address)
{
    COleVariant target(address);
    COleVariant missing((long)DISP_E_PARAMNOTFOUND, VT_ERROR);
    static BYTE parameters[] =
        VTS_BSTR VTS_PVARIANT VTS_PVARIANT VTS_PVARIANT VTS_PVARIANT;
    InvokeHelper(0x68, DISPATCH_METHOD, VT_EMPTY, NULL, parameters,
        target.bstrVal, &missing, &missing, &missing, &missing);
}

BOOL CWebBrowserDispatch::IsAttached() const
{
    return m_lpDispatch != NULL;
}

CBrowserDlg::CBrowserDlg()
    : CDialog(IDD_BROWSER_DIALOG)
{
}

void CBrowserDlg::DoDataExchange(CDataExchange* pDX)
{
    CDialog::DoDataExchange(pDX);
    DDX_Control(pDX, IDC_WEB_BROWSER, m_browserControl);
}

BOOL CBrowserDlg::OnInitDialog()
{
    CDialog::OnInitDialog();
    LPUNKNOWN unknown = m_browserControl.GetControlUnknown();
    if (unknown != NULL)
    {
        LPDISPATCH dispatch = NULL;
        if (SUCCEEDED(unknown->QueryInterface(IID_IDispatch,
                                               (void**)&dispatch)))
            m_browser.AttachDispatch(dispatch, TRUE);
    }
    if (m_browser.IsAttached())
        m_browser.Navigate(_T("https://example.invalid/"));
    return TRUE;
}

BEGIN_EVENTSINK_MAP(CBrowserDlg, CDialog)
    ON_EVENT(CBrowserDlg, IDC_WEB_BROWSER, 0x70,
        OnNavigateComplete2, VTS_DISPATCH VTS_PVARIANT)
END_EVENTSINK_MAP()

void CBrowserDlg::OnNavigateComplete2(LPDISPATCH, VARIANT*)
{
    TRACE0(_T("WebBrowser NavigateComplete2 event received.\\n"));
}`,
      pitfalls: [
        "Resource control ID, DISPID, and VTS_* signature harus cocok dengan type library; salah satu saja dapat memutus event sink.",
        "Jangan panggil InvokeHelper sebelum AttachDispatch berhasil; validasi control site dan HRESULT QueryInterface.",
        "COleDispatchDriver yang memakai autoRelease mengambil alih reference IDispatch; jangan Release/detach ganda.",
        "OCX harus terdaftar dan bitness-nya cocok dengan executable; jangan mengasumsikan ActiveX tersedia pada semua mesin.",
      ],
    }),
    lesson({
      id: "bab-16-3",
      title: "16.3 DEBUG_NEW, CMemoryState & CRT Memory Leak Tracing",
      explanation: [
        "Di Debug build, `#define new DEBUG_NEW` mengarahkan alokasi ke versi debug yang mencatat file dan baris. Letakkan makro setelah include di file .cpp agar tidak mengubah deklarasi header atau template. Saat program berhenti, CRT/MFC dapat melaporkan nomor alokasi seperti {148}, jenis blok, dan alamat. Gunakan laporan ini untuk menelusuri masalah, tetapi jangan jadikan output Debug satu-satunya pemeriksaan Release.",
        "CMemoryState mengambil snapshot alokasi sebelum dan sesudah suatu operasi. Checkpoint() mencatat keadaan; Difference() membandingkannya; DumpStatistics() memberi ringkasan; dan DumpAllObjectsSince() membantu melihat objek yang muncul setelah snapshot. Ambil snapshot pada kondisi workload yang sebanding. Cache atau objek global yang memang bertahan lama bisa muncul sebagai perbedaan tanpa menjadi kebocoran permanen.",
        "ASSERT_VALID() memanggil pemeriksaan object pada Debug build. TRACE0 sampai TRACE3 mengirim pesan ke Output window dengan jumlah argumen format yang sesuai. Untuk nomor alokasi {n}, _CrtSetBreakAlloc(n) meminta debugger berhenti saat alokasi itu terjadi pada run berikutnya. Nomornya bisa berubah jika urutan startup berubah, jadi reproduksi dulu masalahnya dan jangan tinggalkan breakpoint alokasi tetap di kode production.",
      ],
      rows: [
        ["DEBUG_NEW", "#define new DEBUG_NEW", "macro", "Mencatat file/line pada alokasi Debug agar leak report lebih mudah ditelusuri."],
        ["CMemoryState::Checkpoint", "void Checkpoint()", "void", "Mengambil snapshot allocation state saat ini."],
        ["CMemoryState::Difference", "BOOL Difference(const CMemoryState& old, const CMemoryState& current)", "BOOL", "Membandingkan dua snapshot dan menyimpan perbedaan allocation."],
        ["CMemoryState::DumpAllObjectsSince", "void DumpAllObjectsSince(const CMemoryState& old)", "void", "Mencetak object yang dialokasikan setelah snapshot lama."],
        ["ASSERT_VALID", "ASSERT_VALID(pointer)", "macro", "Memanggil AssertValid object pada Debug untuk memeriksa invariant."],
        ["TRACE0–TRACE3", "TRACE0(format); TRACE1(format,a1); ... TRACE3(format,a1,a2,a3)", "macro", "Mengirim diagnostic variadic terbatas ke Debug Output window."],
        ["_CrtSetBreakAlloc", "long _CrtSetBreakAlloc(long allocationNumber)", "long", "Meminta CRT debugger break pada sequence allocation tertentu."],
      ],
      header: `#pragma once
#include <afx.h>

class CTrackedObject : public CObject
{
    DECLARE_DYNAMIC(CTrackedObject)
public:
    CTrackedObject();
    virtual void AssertValid() const;
private:
    int m_value;
};

void RunMemoryDiagnostics();`,
      implementation: `#include "stdafx.h"
#include "TrackedObject.h"
#include <crtdbg.h>

// Define DEBUG_NEW only after headers so it instruments this .cpp safely.
#ifdef _DEBUG
#define new DEBUG_NEW
#endif

IMPLEMENT_DYNAMIC(CTrackedObject, CObject)

CTrackedObject::CTrackedObject()
    : m_value(42)
{
}

void CTrackedObject::AssertValid() const
{
    CObject::AssertValid();
    ASSERT(m_value >= 0);
}

void RunMemoryDiagnostics()
{
#ifdef _DEBUG
    _CrtSetBreakAlloc(148); // Replace with the allocation number from Output.
    CMemoryState before;
    CMemoryState after;
    CMemoryState difference;
    before.Checkpoint();

    CTrackedObject* leaked = new CTrackedObject; // Intentional leak for lab.
    ASSERT_VALID(leaked);
    TRACE0(_T("TRACE0 diagnostic\\n"));
    TRACE1(_T("object=%p\\n"), leaked);
    TRACE2(_T("pair=%d,%d\\n"), 1, 2);
    TRACE3(_T("triple=%d,%d,%d\\n"), 1, 2, 3);

    after.Checkpoint();
    if (difference.Difference(before, after))
    {
        difference.DumpStatistics();
        difference.DumpAllObjectsSince(before);
    }
    // In production, release owned objects; this lab intentionally leaks one.
#endif
}`,
      pitfalls: [
        "#define new DEBUG_NEW harus setelah include yang diperlukan dan berada di file .cpp; urutan salah dapat merusak deklarasi atau placement new.",
        "CMemoryState Difference mendeteksi delta snapshot, bukan otomatis membuktikan leak; bedakan cache/ownership panjang umur dari object yang hilang.",
        "_CrtSetBreakAlloc hanya efektif pada Debug CRT dan nomor allocation dapat berubah antar-run/build.",
        "ASSERT_VALID dan TRACE umumnya tidak memberi diagnostik Release; jangan menjadikan Debug-only checks sebagai validasi input produksi.",
      ],
    }),
  ],
};

export const part5Chapters = [chapter15, chapter16];
export default part5Chapters;
