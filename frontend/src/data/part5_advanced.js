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
    "Memilih tipe DLL MFC, menjaga module/resource state lintas batas modul, dan merancang ekspor API C maupun kelas C++ MFC yang kompatibel.",
  subChapters: [
    lesson({
      id: "bab-15-1",
      title: "15.1 Regular DLL Statis, Regular DLL Dinamis & Extension DLL",
      explanation: [
        "Regular DLL statically linked to MFC membawa salinan library MFC statis di dalam DLL. Ia sesuai untuk API fungsi yang tidak melewatkan object MFC melintasi boundary; ukuran bertambah dan state/allocator MFC DLL terpisah dari aplikasi. Regular DLL dynamically linked to MFC menggunakan shared MFC DLL, biasanya dibangun sebagai MFC DLL regular dengan konfigurasi _USRDLL dan _AFXDLL. API yang diekspor tetap sebaiknya berkontrak C/opaque handle agar klien tidak bergantung pada layout class MFC.",
        "MFC Extension DLL berbeda: ia dirancang untuk memperluas aplikasi MFC dan dapat mengekspor class turunan CObject/CWnd, runtime class, serta resource. Build extension memakai shared MFC (_AFXDLL); konfigurasi extension umumnya mendefinisikan _AFXEXT sehingga AFX_EXT_CLASS menjadi dllexport di DLL dan dllimport di client. Client harus aplikasi MFC dengan versi toolset, MFC runtime, CRT, konfigurasi Debug/Release, dan ownership yang kompatibel. _AFXDLL sendiri menunjukkan shared MFC linkage, bukan satu-satunya penanda extension DLL.",
        "Pilih arsitektur berdasarkan batas ABI dan deployment: API C sederhana untuk aplikasi non-MFC/plugin lintas bahasa; Regular DLL untuk fungsi/resource privat; Extension DLL untuk class MFC yang benar-benar berbagi framework. Jangan mengekspor STL/CString/CWnd sebagai API universal. Pastikan model runtime library konsisten dan dokumentasikan siapa yang membuat serta membebaskan memory/handle.",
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
        "MFC menyimpan state per module/thread seperti current application, resource handle, runtime class, dan factory pada AFX_MODULE_STATE. Saat fungsi Regular DLL dipanggil dari executable, thread masuk dengan state aplikasi pemanggil. Tanpa switch, DoModal, LoadString, dan pencarian resource MFC dapat melihat HINSTANCE/resource chain yang salah. AFX_MANAGE_STATE(AfxGetStaticModuleState()) diletakkan pada baris pertama fungsi ekspor; macro menyimpan state sebelumnya, memasang state DLL selama scope, lalu memulihkannya otomatis.",
        "HINSTANCE modul DLL dan resource handle aktif bukan konsep yang sama: AfxGetInstanceHandle mengembalikan instance modul aplikasi sesuai state, sementara AfxGetResourceHandle/AfxSetResourceHandle mengelola sumber resource MFC. Regular DLL menggunakan manage-state pada setiap boundary ekspor yang memasuki MFC. AFX_MANAGE_STATE tidak perlu disebar pada setiap helper internal jika sudah berada dalam scope ekspor yang benar.",
        "MFC Extension DLL menggunakan pola registrasi berbeda. AfxInitExtensionModule menginisialisasi AFX_EXTENSION_MODULE; CDynLinkLibrary menambahkan extension ke dynamic link/resource chain aplikasi sehingga class/resource DLL dapat ditemukan. Extension module mengikuti startup/shutdown yang dihasilkan wizard; jangan menaruh kerja berat, alokasi kompleks, atau pemanggilan arbitrary COM di bawah loader lock.",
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
        "Linker menamai simbol C++ dengan dekorasi yang menyandikan namespace, overload, class, dan calling convention. Karena itu nama yang terlihat pada source belum tentu sama dengan export table. extern \"C\" menghindari C++ mangling, sedangkan __declspec(dllexport/dllimport) menandai simbol pada build DLL/client. File module-definition (.def) memberi kontrol eksplisit atas nama publik, ordinal, NONAME, dan alias internal; alias decorated name dapat berbeda pada x86/x64 sehingga verifikasi dengan DUMPBIN /EXPORTS.",
        "AFX_EXT_CLASS merupakan pola MFC untuk mengekspor atau mengimpor class extension DLL, bukan dekorator ABI universal. Class yang diekspor perlu interface virtual/layout, base class, CRT/MFC runtime, compiler setting, dan ownership yang kompatibel. Hindari inline implementation yang mengasumsikan private layout berbeda pada versi DLL dan gunakan versioned C interface bila kompatibilitas jangka panjang lebih penting.",
        "Export library (.lib) hasil link DLL dipakai consumer saat link-time; file DLL harus tersedia saat runtime. Untuk fungsi C stabil, sediakan header API dan kontrak error/version. Jika memakai .def, pastikan nama publik sesuai konsumen dan jangan mengekspor seluruh simbol internal tanpa kebutuhan.",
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
    "Membangun interface COM/Automation MFC, mengendalikan ActiveX dan event sink, lalu menemukan kebocoran heap dengan DEBUG_NEW, CMemoryState, ASSERT_VALID, TRACE, dan CRT allocation break.",
  subChapters: [
    lesson({
      id: "bab-16-1",
      title: "16.1 IUnknown, IDispatch & Interface/Dispatch Maps",
      explanation: [
        "COM memisahkan kontrak dari implementasi melalui interface berbasis IID. IUnknown menyediakan QueryInterface untuk meminta interface, AddRef untuk menambah reference count, dan Release untuk melepasnya; pemanggil wajib mengikuti aturan AddRef/Release agar object tidak leak atau dihancurkan terlalu cepat. IDispatch menambahkan type information berbasis DISPID/Automation sehingga client seperti VB/VBA dapat memanggil method lewat Invoke dan VARIANT tanpa mengetahui class C++ konkret.",
        "CCmdTarget MFC menyediakan interface map dan dukungan Automation. DECLARE_INTERFACE_MAP/BEGIN_INTERFACE_MAP menghubungkan IID ke interface part yang dideklarasikan dengan BEGIN_INTERFACE_PART/END_INTERFACE_PART; METHOD_PROLOGUE mendapatkan object pemilik untuk implementasi interface. CCmdTarget mengatur bridge QueryInterface/reference counting untuk interface part. DECLARE_DISPATCH_MAP/BEGIN_DISPATCH_MAP bersama DISP_FUNCTION memetakan nama method, VARTYPE return, signature parameter, dan DISPID yang dipakai IDispatch.",
        "Interface COM harus mempertahankan urutan vtable dan semantik HRESULT; jangan melempar exception C++ melewati boundary COM. Validasi pointer output, kembalikan HRESULT bermakna, dan tulis nilai output hanya jika valid. Automation memakai VARIANT/BSTR dan parameter map; perubahan nama/DISPID dapat mematahkan client late-bound sehingga interface perlu versioning yang disiplin.",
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
        "ActiveX control adalah COM object yang di-host dalam container window dan dapat menyediakan Automation serta outgoing event interface. Dialog MFC biasanya menempatkan control dari resource editor, lalu DDX_Control mengikatnya ke CWnd wrapper. COleDispatchDriver membungkus IDispatch untuk pemanggilan Automation; InvokeHelper mengemas DISPID, invoke flags, return VARTYPE, parameter map VTS_*, dan varargs menjadi IDispatch::Invoke.",
        "Event dari control berjalan melalui connection point. MFC event sink map menghubungkan control ID resource dan DISPID event ke handler: DECLARE_EVENTSINK_MAP/BEGIN_EVENTSINK_MAP serta ON_EVENT menyatakan parameter map VTS_* yang harus persis cocok dengan event type library. Untuk WebBrowser, contoh Navigate dipanggil via dispatch wrapper dan NavigateComplete2 ditangkap sebagai event sink. Kontrol OCX pihak ketiga dapat memiliki DISPIDs/signature berbeda; gunakan Object Browser/type library sebagai sumber kebenaran.",
        "Pastikan OLE initialization dilakukan oleh aplikasi MFC, control terdaftar/tersedia pada arsitektur bitness yang cocok, dan object dispatch dilepas sesuai ownership. Jangan memanggil InvokeHelper sebelum control membuat IDispatch. Automation call dapat re-enter UI atau gagal melalui HRESULT/exception COM; tangani error, validasi input URL/parameter, dan hindari menaruh operasi lambat di handler event.",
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
        "Pada Debug build MFC, pola #define new DEBUG_NEW mengalihkan alokasi C++ ke operator debug yang mencatat file dan nomor baris. Letakkan sesudah include pada file .cpp agar makro tidak mengubah deklarasi header/template atau overload placement new secara tidak sengaja. Saat leak dump aktif, CRT/MFC melaporkan allocation sequence seperti {148}, tipe block, alamat, dan lokasi source bila allocation tracking tersedia. Jangan memakai output Debug sebagai satu-satunya validasi Release.",
        "CMemoryState menyediakan snapshot yang membandingkan alokasi sebelum/sesudah satu operasi. Checkpoint mengumpulkan state, Difference(old,new) menguji perubahan, DumpStatistics memberi ringkasan, dan DumpAllObjectsSince(old) menampilkan object yang muncul sesudah checkpoint. Snapshot perlu berada di scope dan kondisi workload yang sama; object cache/global yang memang hidup lebih lama dapat terlihat sebagai delta walau bukan leak permanen.",
        "ASSERT_VALID memanggil pemeriksaan AssertValid object pada Debug build; TRACE0 sampai TRACE3 mengirim diagnostic ke Output window dengan jumlah format argument yang sesuai. Untuk laporan CRT allocation {n}, _CrtSetBreakAlloc(n) meminta debugger berhenti saat nomor alokasi itu terjadi pada run berikutnya. Nomor allocation dapat berubah karena urutan startup, sehingga ulangi skenario reproduksi, bersihkan allocation yang tidak relevan, dan jangan meninggalkan break number tetap di production code.",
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
