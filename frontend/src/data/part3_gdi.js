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

export const chapter9 = {
  id: "bab-9",
  number: 9,
  partId: "part-3",
  title: "Bab 9: Grafis GDI (Graphics Device Interface) & Device Context",
  status: "ready",
  estimatedMinutes: 95,
  summary:
    "Memahami abstraksi CDC, pemilihan GDI object, transformasi logical/device coordinate, serta rendering off-screen untuk menghindari flicker dan kebocoran resource.",
  subChapters: [
    lesson({
      id: "bab-9-1",
      title: "9.1 CDC dan Siklus Hidup Device Context",
      explanation: [
        "GDI memisahkan perintah gambar dari perangkat fisik melalui device context (DC). CDC membungkus HDC dan menyimpan state seperti mapping mode, origin, selected pen/brush/font, clipping region, dan atribut teks. Kode MFC mengeluarkan operasi ke CDC; driver Windows menerjemahkan operasi tersebut ke layar, printer, atau metafile. Satu aturan lifecycle berlaku: DC hasil akuisisi sementara harus dilepas oleh pemiliknya dan tidak boleh disimpan lintas paint message.",
        "CPaintDC adalah RAII wrapper khusus WM_PAINT: constructor memanggil BeginPaint dan destructor memanggil EndPaint sehingga update region divalidasi dengan benar. CClientDC memperoleh DC area client untuk operasi singkat di luar WM_PAINT; hasil gambarnya tidak persisten dan akan hilang saat invalidasi. CWindowDC mencakup non-client area, termasuk border/title bar, dan biasanya tidak dipakai aplikasi biasa. CMetaFileDC merekam primitive GDI menjadi metafile untuk replay/penyimpanan, bukan menggambar langsung ke layar.",
      ],
      rows: [
        ["CDC", "class CDC : public CObject; HDC GetSafeHdc() const", "HDC", "Wrapper stateful untuk operasi GDI; handle valid hanya selama lifecycle DC."],
        ["CPaintDC", "explicit CPaintDC(CWnd* window)", "object", "Pasangan BeginPaint/EndPaint yang hanya dibuat di WM_PAINT/OnPaint."],
        ["CClientDC", "explicit CClientDC(CWnd* window)", "object", "Acquire/release client-area DC untuk operasi singkat di luar paint handler."],
        ["CWindowDC", "explicit CWindowDC(CWnd* window)", "object", "DC seluruh window termasuk non-client area; dibatasi aturan akses window."],
        ["CMetaFileDC", "BOOL Create(LPCTSTR fileName = NULL)", "BOOL", "Merekam drawing commands ke Windows metafile; tutup/finalisasi sebelum memakai hasilnya."],
      ],
      header: `#pragma once
#include <afxwin.h>

class CPreviewWnd : public CWnd
{
protected:
    afx_msg void OnPaint();
    afx_msg void OnMouseMove(UINT flags, CPoint point);
    void DrawMarker(CPoint point);
    DECLARE_MESSAGE_MAP()
};`,
      implementation: `#include "stdafx.h"
#include "PreviewWnd.h"

BEGIN_MESSAGE_MAP(CPreviewWnd, CWnd)
    ON_WM_PAINT()
    ON_WM_MOUSEMOVE()
END_MESSAGE_MAP()

void CPreviewWnd::OnPaint()
{
    CPaintDC dc(this); // BeginPaint/EndPaint mengikuti masa hidup handler.
    CRect client;
    GetClientRect(&client);
    dc.FillSolidRect(client, RGB(250, 250, 250));
    dc.MoveTo(client.left + 12, client.top + 12);
    dc.LineTo(client.right - 12, client.bottom - 12);
}

void CPreviewWnd::OnMouseMove(UINT flags, CPoint point)
{
    CWnd::OnMouseMove(flags, point);
    // CClientDC hanya untuk feedback sementara; OnPaint tetap sumber gambar persisten.
    DrawMarker(point);
}

void CPreviewWnd::DrawMarker(CPoint point)
{
    CClientDC dc(this);
    dc.Ellipse(point.x - 3, point.y - 3, point.x + 3, point.y + 3);
}`,
      pitfalls: [
        "CPaintDC di luar WM_PAINT melanggar pasangan BeginPaint/EndPaint; update region dapat terus invalid dan memicu paint berulang/CPU tinggi.",
        "Jangan menyimpan CClientDC/CWindowDC sebagai member atau memakai HDC setelah destructor wrapper melepasnya.",
        "Gambar yang dibuat dengan CClientDC bersifat sementara; gambar ulang dari model di OnPaint/OnDraw setelah invalidasi atau expose.",
      ],
    }),
    lesson({
      id: "bab-9-2",
      title: "9.2 CGdiObject, SelectObject, dan Resource Ownership",
      explanation: [
        "CPen, CBrush, CFont, CBitmap, dan CRgn mewarisi CGdiObject serta membungkus handle GDI. Buat objek dengan CreatePen/CreateSolidBrush/CreateHatchBrush/CreatePointFont/CreateFontIndirect/CreateCompatibleBitmap atau CreateEllipticRgn, lalu pilih ke DC sebelum dipakai. LOGFONT memberi kontrol rinci atas tinggi, weight, italic, charset, dan face font; CreatePointFont lebih praktis bila hanya ukuran point dan nama face yang diperlukan. SelectObject mengubah state DC dan mengembalikan objek lama; objek baru tidak boleh dihapus selama masih terpilih di DC karena Windows menolak penghapusan atau meninggalkan state/resource yang tidak konsisten.",
        "Pola aman adalah scope lokal: simpan pointer old object, lakukan drawing, lalu pilih kembali old object sebelum custom object keluar scope. Untuk clipping region atau banyak atribut DC, SaveDC/RestoreDC menyimpan dan memulihkan state sekaligus. Hindari membuat pen/brush/font baru pada setiap WM_PAINT tanpa kebutuhan; cache hanya jika lifetime-nya jelas dan selalu restore selection pada DC yang sama.",
      ],
      rows: [
        ["CDC::SelectObject", "CPen* SelectObject(CPen* pen); CBrush* SelectObject(CBrush* brush)", "pointer objek lama", "Memilih GDI object baru dan mengembalikan object sebelumnya untuk dipulihkan."],
        ["CPen::CreatePen", "BOOL CreatePen(int style, int width, COLORREF color)", "BOOL", "Membuat pen; style umum PS_SOLID/PS_DASH dan width dalam device unit."],
        ["CBrush::CreateSolidBrush", "BOOL CreateSolidBrush(COLORREF color)", "BOOL", "Membuat brush warna penuh untuk mengisi interior shape."],
        ["CBrush::CreateHatchBrush", "BOOL CreateHatchBrush(int hatchStyle, COLORREF color)", "BOOL", "Membuat brush hatch untuk mengisi interior shape."],
        ["CFont::CreatePointFont", "BOOL CreatePointFont(int pointSize, LPCTSTR faceName, CDC* dc = NULL)", "BOOL", "Membuat font berdasarkan ukuran point; nama method memakai unit 1/10 point."],
        ["CFont::CreateFontIndirect", "BOOL CreateFontIndirect(const LOGFONT* logFont)", "BOOL", "Membuat font dari struktur LOGFONT saat atribut font perlu dikendalikan secara rinci."],
        ["CBitmap::CreateCompatibleBitmap", "BOOL CreateCompatibleBitmap(CDC* dc, int width, int height)", "BOOL", "Membuat bitmap compatible; pulihkan bitmap lama dari DC sebelum menghancurkan object."],
        ["CDC::SaveDC / RestoreDC", "int SaveDC(); BOOL RestoreDC(int savedState)", "int / BOOL", "Menyimpan dan memulihkan state DC, termasuk clipping dan selected object."],
        ["CRgn::CreateEllipticRgn", "BOOL CreateEllipticRgn(int left, int top, int right, int bottom)", "BOOL", "Membuat region geometri yang dapat dipakai untuk clipping/hit testing."],
      ],
      header: `#pragma once
#include <afxwin.h>

class CShapeWnd : public CWnd
{
protected:
    afx_msg void OnPaint();
    DECLARE_MESSAGE_MAP()
};`,
      implementation: `#include "stdafx.h"
#include "ShapeWnd.h"

BEGIN_MESSAGE_MAP(CShapeWnd, CWnd)
    ON_WM_PAINT()
END_MESSAGE_MAP()

void CShapeWnd::OnPaint()
{
    CPaintDC dc(this);
    CPen pen;
    CBrush brush;
    CFont font;
    CRgn clip;
    if (!pen.CreatePen(PS_DASH, 2, RGB(20, 90, 160))) return;
    if (!brush.CreateHatchBrush(HS_DIAGCROSS, RGB(180, 210, 235))) return;
    if (!font.CreatePointFont(100, _T("Segoe UI"))) return;
    if (!clip.CreateEllipticRgn(20, 20, 220, 140)) return;

    int savedState = dc.SaveDC();
    if (savedState == 0) return;
    CPen* oldPen = dc.SelectObject(&pen);
    CBrush* oldBrush = dc.SelectObject(&brush);
    CFont* oldFont = dc.SelectObject(&font);
    dc.SelectClipRgn(&clip);
    dc.Rectangle(10, 10, 250, 160);
    dc.TextOut(30, 45, _T("GDI object terpilih"));
    dc.SelectObject(oldFont);
    dc.SelectObject(oldBrush);
    dc.SelectObject(oldPen);
    dc.RestoreDC(savedState);
}`,
      pitfalls: [
        "Lupa memilih kembali old pen/brush/font sebelum object lokal dihancurkan dapat membuat object tetap selected dan memicu GDI handle leak.",
        "Periksa return BOOL dari Create*; object gagal dibuat tidak boleh dipakai untuk SelectObject.",
        "Gunakan SaveDC/RestoreDC untuk clipping/state kompleks, tetapi tetap pastikan setiap SaveDC punya RestoreDC yang seimbang.",
      ],
    }),
    lesson({
      id: "bab-9-3",
      title: "9.3 Logical Coordinates, Device Points, dan Mapping Modes",
      explanation: [
        "Device point (DP) menyatakan posisi fisik pada output device, umumnya pixel untuk layar. Logical point (LP) menyatakan koordinat model gambar. SetMapMode menentukan cara GDI memetakan logical ke device units; pada MM_TEXT unit logical setara pixel, sumbu X ke kanan dan Y ke bawah. Mode metrik MM_LOMETRIC/MM_HIMETRIC menggunakan 0.1/0.01 mm, MM_LOENGLISH/MM_HIENGLISH menggunakan 0.01/0.001 inci, sedangkan MM_TWIPS memakai 1/1440 inci; mode-mode ini membalik orientasi Y sehingga koordinat positif bergerak ke atas.",
        "LPtoDP mengubah titik yang disimpan di model ke pixel sebelum positioning; DPtoLP melakukan inverse transform untuk mengubah mouse input dari client/device coordinates menjadi logical coordinates. Transformasi juga dipengaruhi window/viewport origin dan extent, bukan hanya nama mapping mode. Simpan geometri dokumen dalam LP agar ukuran model konsisten pada layar/printer; konversi di batas input/output dan jangan mencampur nilai pixel dengan unit dokumen.",
      ],
      rows: [
        ["CDC::SetMapMode", "int SetMapMode(int mapMode)", "int", "Mengatur mapping mode dan mengembalikan mode sebelumnya."],
        ["CDC::LPtoDP", "BOOL LPtoDP(LPPOINT points, int count = 1) const", "BOOL", "Mengubah logical point(s) menjadi device point(s) sesuai transform DC."],
        ["CDC::DPtoLP", "BOOL DPtoLP(LPPOINT points, int count = 1) const", "BOOL", "Mengubah device point(s) menjadi logical point(s), termasuk arah Y mode."],
        ["CDC::SetWindowOrg", "CPoint SetWindowOrg(int x, int y)", "CPoint", "Mengatur logical origin pada window coordinate system."],
        ["CDC::SetViewportOrg", "CPoint SetViewportOrg(int x, int y)", "CPoint", "Mengatur device origin yang dipetakan dari window origin."],
      ],
      header: `#pragma once
#include <afxwin.h>

class CMappingWnd : public CWnd
{
protected:
    int m_mapMode;
    afx_msg void OnPaint();
    DECLARE_MESSAGE_MAP()
public:
    CMappingWnd() : m_mapMode(MM_LOENGLISH) {}
    void SetDemoMapMode(int mapMode);
};`,
      implementation: `#include "stdafx.h"
#include "MappingWnd.h"

BEGIN_MESSAGE_MAP(CMappingWnd, CWnd)
    ON_WM_PAINT()
END_MESSAGE_MAP()

void CMappingWnd::SetDemoMapMode(int mapMode)
{
    m_mapMode = mapMode;
    Invalidate(FALSE);
}

void CMappingWnd::OnPaint()
{
    CPaintDC dc(this);
    int oldMode = dc.SetMapMode(m_mapMode);
    CPoint devicePoint(120, 80);
    CPoint logicalPoint = devicePoint;
    if (dc.DPtoLP(&logicalPoint)) {
        dc.MoveTo(0, 0);
        dc.LineTo(logicalPoint);
        dc.TextOut(logicalPoint.x, logicalPoint.y,
                   _T("Logical position"));
    }
    dc.SetMapMode(oldMode);
}`,
      pitfalls: [
        "MM_LOENGLISH dan mode metrik membalik Y; koordinat logical yang bernilai positif dapat muncul ke atas dari origin.",
        "Jangan mengirim mouse CPoint dalam pixel langsung ke model CScrollView/metrik; panggil DPtoLP dengan DC yang sudah dipersiapkan.",
        "LPtoDP/DPtoLP dapat gagal; periksa return BOOL sebelum memakai hasil konversi.",
      ],
    }),
    lesson({
      id: "bab-9-4",
      title: "9.4 Flicker, OnEraseBkgnd, dan Double Buffering",
      explanation: [
        "Flicker terjadi ketika Windows menghapus background lalu kode menggambar ulang objek dalam beberapa operasi yang terlihat terpisah. Double buffering menggambar satu frame penuh ke memory device context yang kompatibel, memakai bitmap off-screen, lalu menyalin hasil final dengan satu BitBlt ke screen DC. Pengguna melihat frame hasil lengkap, bukan urutan erase/draw intermediate. Buffer dibuat untuk ukuran client area dan bitmap yang sedang selected harus dikembalikan sebelum dihancurkan.",
        "Untuk mencegah erase terpisah, handler OnEraseBkgnd dapat mengembalikan TRUE hanya bila OnPaint selalu mengecat seluruh area invalid, termasuk background. Jangan sekadar mematikan erase tanpa menggambar background pada buffer karena area lama akan tertinggal. CreateCompatibleDC/CreateCompatibleBitmap dapat gagal dan ukuran client bisa nol; tangani keadaan tersebut, gunakan Save/restore selection, dan BitBlt hanya area yang valid.",
      ],
      rows: [
        ["CDC::CreateCompatibleDC", "BOOL CreateCompatibleDC(CDC* sourceDC)", "BOOL", "Membuat memory DC dengan format compatible terhadap source DC."],
        ["CBitmap::CreateCompatibleBitmap", "BOOL CreateCompatibleBitmap(CDC* dc, int width, int height)", "BOOL", "Membuat bitmap device-dependent untuk menjadi surface buffer."],
        ["CDC::BitBlt", "BOOL BitBlt(int x, int y, int width, int height, CDC* source, int srcX, int srcY, DWORD rasterOp)", "BOOL", "Menyalin pixel antara DC; SRCCOPY menyalin source ke destination."],
        ["CWnd::OnEraseBkgnd", "afx_msg BOOL OnEraseBkgnd(CDC* dc)", "BOOL", "Menghapus background sebelum paint; TRUE menyatakan erase ditangani aplikasi."],
        ["CWnd::Invalidate", "void Invalidate(BOOL erase = TRUE)", "void", "Menandai area untuk WM_PAINT; FALSE meminta Windows melewati erase background."],
      ],
      header: `#pragma once
#include <afxwin.h>

class CBufferedWnd : public CWnd
{
protected:
    afx_msg void OnPaint();
    afx_msg BOOL OnEraseBkgnd(CDC* dc);
    DECLARE_MESSAGE_MAP()
};`,
      implementation: `#include "stdafx.h"
#include "BufferedWnd.h"

BEGIN_MESSAGE_MAP(CBufferedWnd, CWnd)
    ON_WM_PAINT()
    ON_WM_ERASEBKGND()
END_MESSAGE_MAP()

BOOL CBufferedWnd::OnEraseBkgnd(CDC*)
{
    return TRUE; // OnPaint menggambar background penuh ke buffer.
}

void CBufferedWnd::OnPaint()
{
    CPaintDC screenDC(this);
    CRect client;
    GetClientRect(&client);
    if (client.IsRectEmpty()) return;

    CDC memoryDC;
    CBitmap buffer;
    if (!memoryDC.CreateCompatibleDC(&screenDC) ||
        !buffer.CreateCompatibleBitmap(&screenDC, client.Width(), client.Height())) {
        screenDC.FillSolidRect(client, RGB(255, 255, 255));
        screenDC.Ellipse(30, 30, 150, 120);
        return;
    }
    CBitmap* oldBitmap = memoryDC.SelectObject(&buffer);
    memoryDC.FillSolidRect(client, RGB(255, 255, 255));
    memoryDC.Ellipse(30, 30, 150, 120);
    screenDC.BitBlt(0, 0, client.Width(), client.Height(),
                    &memoryDC, 0, 0, SRCCOPY);
    memoryDC.SelectObject(oldBitmap); // Restore sebelum buffer dihancurkan.
}`,
      pitfalls: [
        "Jika lupa memilih kembali old bitmap sebelum CBitmap dihancurkan, bitmap masih selected ke memory DC dan cleanup gagal.",
        "OnEraseBkgnd return TRUE aman hanya bila frame OnPaint mengisi seluruh client area yang diminta.",
        "Pastikan source DC kompatibel, ukuran bitmap positif, dan fallback tetap menggambar area bila alokasi buffer gagal.",
      ],
    }),
  ],
};

export const chapter10 = {
  id: "bab-10",
  number: 10,
  partId: "part-3",
  title: "Bab 10: Scrolling Views, Splitter Windows & Printing",
  status: "ready",
  estimatedMinutes: 105,
  summary:
    "Membangun view dengan logical scroll space, menyusun view melalui splitter statis/dinamis, dan memahami pipeline printing serta print preview.",
  subChapters: [
    lesson({
      id: "bab-10-1",
      title: "10.1 CScrollView, OnPrepareDC, dan Mouse Mapping",
      explanation: [
        "CScrollView menambahkan scroll bars serta transformasi viewport di atas CView. SetScrollSizes menetapkan mapping mode dan ukuran total dokumen dalam logical units; framework menghitung range/page size scroll bars, memperbarui viewport origin saat scroll, dan memanggil OnPrepareDC sebelum OnDraw. Karena itu OnDraw menggambar dalam koordinat dokumen tanpa menambahkan offset scroll manual. Ukuran total harus diperbarui ketika model berubah, biasanya pada OnInitialUpdate atau setelah dokumen dimuat.",
        "Pesan mouse memberi CPoint dalam device/client coordinates lokal terhadap view. Untuk memperoleh lokasi dokumen, buat CClientDC, panggil OnPrepareDC agar mapping/scroll origin sama dengan drawing, lalu DPtoLP. Mengabaikan langkah tersebut menghasilkan selection/hit-test bergeser sebesar posisi scroll; menambahkan offset scroll secara manual sesudah konversi dapat menghitungnya dua kali.",
      ],
      rows: [
        ["CScrollView::SetScrollSizes", "void SetScrollSizes(int mapMode, SIZE totalSize, SIZE pageSize = sizeDefault, SIZE lineSize = sizeDefault)", "void", "Menentukan mapping mode dan ukuran logical dokumen untuk scroll bars."],
        ["CScrollView::OnPrepareDC", "virtual void OnPrepareDC(CDC* dc, CPrintInfo* printInfo = NULL)", "void", "Menyiapkan DC, termasuk scroll origin untuk layar dan page state untuk printing."],
        ["CScrollView::GetScrollPosition", "CPoint GetScrollPosition() const", "CPoint", "Mengambil posisi scroll dalam logical units."],
        ["CScrollView::ScrollToPosition", "void ScrollToPosition(POINT position)", "void", "Mengatur posisi viewport berdasarkan koordinat logical."],
        ["CDC::DPtoLP", "BOOL DPtoLP(LPPOINT points, int count = 1) const", "BOOL", "Mengonversi pointer mouse device ke koordinat model logical."],
      ],
      header: `#pragma once
#include <afxwin.h>
#include <afxext.h>

class CPlanView : public CScrollView
{
protected:
    virtual void OnInitialUpdate();
    virtual void OnDraw(CDC* dc);
    afx_msg void OnLButtonDown(UINT flags, CPoint point);
    DECLARE_MESSAGE_MAP()
};`,
      implementation: `#include "stdafx.h"
#include "PlanView.h"

BEGIN_MESSAGE_MAP(CPlanView, CScrollView)
    ON_WM_LBUTTONDOWN()
END_MESSAGE_MAP()

void CPlanView::OnInitialUpdate()
{
    CScrollView::OnInitialUpdate();
    SetScrollSizes(MM_TEXT, CSize(2400, 1600));
}

void CPlanView::OnDraw(CDC* dc)
{
    dc->Rectangle(100, 100, 420, 260); // DC sudah disiapkan framework.
    dc->TextOut(120, 120, _T("Logical document coordinates"));
}

void CPlanView::OnLButtonDown(UINT flags, CPoint point)
{
    CPoint logicalPoint = point;
    CClientDC dc(this);
    OnPrepareDC(&dc);
    if (dc.DPtoLP(&logicalPoint))
        TRACE(_T("Dokumen LP=(%d,%d)\\n"), logicalPoint.x, logicalPoint.y);
    CScrollView::OnLButtonDown(flags, point);
}`,
      pitfalls: [
        "Jangan memakai CPaintDC sendiri di OnDraw; framework sudah menyiapkan CDC dan memanggil OnPrepareDC.",
        "Mouse point dari WM_LBUTTONDOWN adalah device/client point; panggil OnPrepareDC lalu DPtoLP sebelum hit-test dokumen.",
        "Jangan menambahkan scroll offset lagi setelah DPtoLP; transformasi CScrollView sudah memasukkannya.",
      ],
    }),
    lesson({
      id: "bab-10-2",
      title: "10.2 CSplitterWnd: Static dan Dynamic Splitter",
      explanation: [
        "CSplitterWnd membagi client area frame ke beberapa pane dan mengelola ukuran, splitter bars, serta lifecycle view. Static splitter dibuat dengan CreateStatic(rowCount, columnCount), lalu setiap cell menerima kelas view melalui CreateView; karena class view berbeda dapat ditempatkan per cell, pola ini cocok untuk CTreeView di kiri dan CListView di kanan. View lazim berbagi CDocument melalui CCreateContext yang diteruskan document template.",
        "Dynamic splitter dibuat lewat Create(rows, columns, minSize, context) dan dapat menambah/mengurangi baris/kolom saat user menggeser splitter, umumnya menampilkan kelas view yang sama. Resource ID splitter/pane harus unik dan berada pada rentang yang sesuai. Kelas view hasil CreateView harus dapat dibuat framework (biasanya DECLARE_DYNCREATE/IMPLEMENT_DYNCREATE); jangan membuat view tambahan dengan `new` lalu mengabaikan ownership splitter.",
      ],
      rows: [
        ["CSplitterWnd::CreateStatic", "BOOL CreateStatic(CWnd* parent, int rows, int columns, DWORD style = WS_CHILD | WS_VISIBLE, UINT id = AFX_IDW_PANE_FIRST)", "BOOL", "Membuat grid pane statis dengan jumlah row/column tetap."],
        ["CSplitterWnd::CreateView", "BOOL CreateView(int row, int column, CRuntimeClass* viewClass, SIZE initialSize, CCreateContext* context)", "BOOL", "Membuat view pada cell static splitter dari runtime class dan context."],
        ["CSplitterWnd::Create", "BOOL Create(CWnd* parent, int rows, int columns, SIZE minSize, CCreateContext* context, DWORD style = WS_CHILD | WS_VISIBLE | WS_HSCROLL | WS_VSCROLL | SPLS_DYNAMIC_SPLIT, UINT id = AFX_IDW_PANE_FIRST)", "BOOL", "Membuat splitter dinamis yang dapat menambah/menghapus panes."],
        ["CFrameWnd::OnCreateClient", "virtual BOOL OnCreateClient(LPCREATESTRUCT create, CCreateContext* context)", "BOOL", "Hook frame untuk membuat splitter dan child views saat client area dibuat."],
      ],
      header: `#pragma once
#include <afxwin.h>
#include <afxext.h>
#include "resource.h"

class CMainFrame : public CFrameWnd
{
protected:
    CSplitterWnd m_splitter;
    virtual BOOL OnCreateClient(LPCREATESTRUCT create, CCreateContext* context);
};`,
      implementation: `#include "stdafx.h"
#include "MainFrm.h"
#include <afxcview.h>

BOOL CMainFrame::OnCreateClient(LPCREATESTRUCT, CCreateContext* context)
{
    if (!m_splitter.CreateStatic(this, 1, 2)) return FALSE;
    if (!m_splitter.CreateView(0, 0, RUNTIME_CLASS(CTreeView),
                               CSize(220, 100), context)) return FALSE;
    if (!m_splitter.CreateView(0, 1, RUNTIME_CLASS(CListView),
                               CSize(400, 100), context)) return FALSE;
    return TRUE;
}

// Untuk dynamic splitter, pola alternatif dimulai dengan:
// m_splitter.Create(this, 2, 2, CSize(100, 80), context);`,
      pitfalls: [
        "CreateStatic membutuhkan satu CreateView untuk setiap cell; kegagalan salah satu tahap harus dikembalikan sebagai FALSE.",
        "Pastikan view class yang dibuat melalui RUNTIME_CLASS mendukung dynamic creation dan context meneruskan document yang benar.",
        "Jangan mencampur static dan dynamic setup pada splitter yang sama; pilih satu lifecycle.",
      ],
    }),
    lesson({
      id: "bab-10-3",
      title: "10.3 Pipeline Printing, Print Preview, dan Skala DPI",
      explanation: [
        "Command ID_FILE_PRINT pada CView memulai pipeline printing standar. OnPreparePrinting mengisi CPrintInfo lalu memanggil DoPreparePrinting untuk dialog print/preview; setelah DC printer siap, OnBeginPrinting berjalan sekali. Framework mengulang halaman: menyiapkan CPrintInfo::m_nCurPage, memanggil OnPrepareDC, lalu OnPrint. Setelah seluruh halaman atau pembatalan, OnEndPrinting melepas resource sementara. Print Preview menggunakan pola yang sama dengan DC preview, sehingga OnPrint sebaiknya menjadi sumber layout halaman dan tidak bergantung pada screen-only state.",
        "Pemetaan layar dan printer memiliki DPI berbeda. Untuk dokumen yang memakai logical unit konsisten, atur MM_ANISOTROPIC dengan window extent berbasis unit referensi (misalnya 96 unit per inch) dan viewport extent dari LOGPIXELSX/LOGPIXELSY printer. CPrintInfo::SetMaxPage menetapkan jumlah halaman; untuk jumlah dinamis, hitung berdasarkan ukuran dokumen dan ukuran printable area. Restore state DC setelah mengubah mapping/origin agar state halaman berikutnya tidak bocor.",
      ],
      rows: [
        ["CView::OnPreparePrinting", "virtual BOOL OnPreparePrinting(CPrintInfo* printInfo)", "BOOL", "Menyiapkan print job dan lazim memanggil DoPreparePrinting."],
        ["CView::OnBeginPrinting", "virtual void OnBeginPrinting(CDC* dc, CPrintInfo* printInfo)", "void", "Dipanggil sekali sebelum rendering halaman; alokasikan resource job di sini."],
        ["CView::OnPrepareDC", "virtual void OnPrepareDC(CDC* dc, CPrintInfo* printInfo = NULL)", "void", "Menyiapkan DC untuk halaman saat ini; base class mengatur page/scroll state."],
        ["CView::OnPrint", "virtual void OnPrint(CDC* dc, CPrintInfo* printInfo)", "void", "Menggambar satu halaman ke printer atau preview DC."],
        ["CPrintInfo::SetMaxPage", "void SetMaxPage(UINT maxPage)", "void", "Menetapkan jumlah halaman maksimum untuk print job."],
        ["CDC::GetDeviceCaps", "int GetDeviceCaps(int index) const", "int", "Mengambil kapabilitas perangkat seperti LOGPIXELSX dan LOGPIXELSY."],
      ],
      header: `#pragma once
#include <afxwin.h>
#include <afxext.h>

class CReportView : public CView
{
protected:
    CString m_printTitle;
    virtual BOOL OnPreparePrinting(CPrintInfo* printInfo);
    virtual void OnBeginPrinting(CDC* dc, CPrintInfo* printInfo);
    virtual void OnPrepareDC(CDC* dc, CPrintInfo* printInfo = NULL);
    virtual void OnPrint(CDC* dc, CPrintInfo* printInfo);
    virtual void OnEndPrinting(CDC* dc, CPrintInfo* printInfo);
    virtual void OnDraw(CDC* dc);
};`,
      implementation: `#include "stdafx.h"
#include "ReportView.h"

BOOL CReportView::OnPreparePrinting(CPrintInfo* printInfo)
{
    printInfo->SetMaxPage(2); // Contoh dokumen dua halaman.
    return DoPreparePrinting(printInfo);
}

void CReportView::OnBeginPrinting(CDC*, CPrintInfo*)
{
    m_printTitle = _T("Laporan MFC");
}

void CReportView::OnPrepareDC(CDC* dc, CPrintInfo* printInfo)
{
    CView::OnPrepareDC(dc, printInfo);
    // Framework memanggil fungsi ini untuk setiap halaman.
}

void CReportView::OnPrint(CDC* dc, CPrintInfo* printInfo)
{
    int savedState = dc->SaveDC();
    int dpiX = dc->GetDeviceCaps(LOGPIXELSX);
    int dpiY = dc->GetDeviceCaps(LOGPIXELSY);
    dc->SetMapMode(MM_ANISOTROPIC);
    dc->SetWindowExt(96, 96); // Logical reference: 96 unit per inch.
    dc->SetViewportExt(dpiX, dpiY);
    dc->TextOut(96, 96, m_printTitle);
    CString page;
    page.Format(_T("Halaman %u"), printInfo->m_nCurPage);
    dc->TextOut(96, 132, page);
    dc->RestoreDC(savedState);
}

void CReportView::OnEndPrinting(CDC*, CPrintInfo*)
{
    m_printTitle.Empty();
}

void CReportView::OnDraw(CDC*)
{
    // Implementasi layar/print preview terpisah sesuai model dokumen.
}`,
      pitfalls: [
        "Jangan menggambar seluruh dokumen hanya di OnBeginPrinting; OnPrint dipanggil per halaman dan harus menghormati m_nCurPage.",
        "OnPreparePrinting harus memanggil DoPreparePrinting agar dialog print/preview dan pembatalan ditangani framework.",
        "LOGPIXELSX/Y berasal dari DC aktif; gunakan DC printer saat mencetak dan pulihkan SaveDC state setelah transformasi.",
      ],
    }),
  ],
};

export const chapter11 = {
  id: "bab-11",
  number: 11,
  partId: "part-3",
  title: "Bab 11: Bitmap, GDI+ & Teknik Double Buffering",
  status: "ready",
  summary:
    "Mengelola bitmap device-dependent, membangun back buffer yang aman saat repaint/resize, dan mengintegrasikan GDI+ pada lifecycle aplikasi MFC.",
  subChapters: [
    lesson({
      id: "bab-11-1",
      title: "11.1 CBitmap, Compatible Bitmap & Memory DC",
      explanation: [
        "CBitmap adalah wrapper MFC untuk HBITMAP. Bitmap compatible dibuat dengan CBitmap::CreateCompatibleBitmap menggunakan DC target agar depth/format pixel sesuai perangkat. Pasangan CDC::CreateCompatibleDC membuat memory DC untuk memilih bitmap tersebut; setelah terpilih, primitive GDI dapat menggambar ke surface off-screen tanpa mengubah layar. Memori bitmap bertambah sebanding dengan lebar × tinggi × bytes-per-pixel, sehingga validasi ukuran dan lifecycle penting terutama pada jendela besar atau DPI tinggi.",
        "SelectObject mengubah object aktif pada state DC dan mengembalikan object sebelumnya. Simpan pointer bitmap lama, lalu pulihkan sebelum bitmap baru dihancurkan atau memory DC dilepas. Bitmap yang sedang dipilih tidak boleh dihapus dan satu HBITMAP tidak boleh dipilih serentak ke beberapa DC. Buat compatible bitmap dari DC tujuan sebenarnya; membuatnya dari memory DC kosong dapat menghasilkan bitmap monochrome. Gunakan ukuran client terkini dan tangani kegagalan CreateCompatibleDC/CreateCompatibleBitmap secara eksplisit.",
        "Contoh berikut membuat surface sementara dengan ukuran client, membersihkan background, menggambar shape, lalu menyalinnya ke target. Untuk scene sederhana ini alokasi per paint mudah dipahami; aplikasi yang sering repaint sebaiknya menyimpan bitmap sebagai cache anggota, membuat ulang saat ukuran/format berubah, dan melepasnya setelah dilepas dari DC. HBITMAP hanya menyimpan pixel; file PNG/JPEG memerlukan decoder seperti GDI+ atau WIC.",
      ],
      rows: [
        ["CDC::CreateCompatibleDC", "BOOL CreateCompatibleDC(CDC* sourceDC)", "BOOL", "Membuat memory DC compatible dengan target dan menginisialisasi state DC."],
        ["CBitmap::CreateCompatibleBitmap", "BOOL CreateCompatibleBitmap(CDC* dc, int width, int height)", "BOOL", "Membuat bitmap device-dependent yang sesuai dengan format pixel DC sumber."],
        ["CDC::SelectObject", "CBitmap* SelectObject(CBitmap* bitmap)", "CBitmap*", "Memilih bitmap ke DC dan mengembalikan bitmap lama yang wajib dipulihkan."],
        ["CDC::BitBlt", "BOOL BitBlt(int x, int y, int width, int height, CDC* source, int srcX, int srcY, DWORD rasterOp)", "BOOL", "Menyalin area pixel antar-DC; SRCCOPY memindahkan hasil buffer ke target."],
        ["CBitmap::LoadBitmap", "BOOL LoadBitmap(LPCTSTR resourceName)", "BOOL", "Memuat bitmap dari resource aplikasi; handle menjadi milik wrapper CBitmap."],
        ["CBitmap::DeleteObject", "BOOL DeleteObject()", "BOOL", "Menghapus HBITMAP; jangan panggil saat bitmap masih terpilih pada DC."],
      ],
      header: `#pragma once
#include <afxwin.h>

class CBitmapCanvas : public CWnd
{
protected:
    afx_msg void OnPaint();
    DECLARE_MESSAGE_MAP()
};`,
      implementation: `#include "stdafx.h"
#include "BitmapCanvas.h"

BEGIN_MESSAGE_MAP(CBitmapCanvas, CWnd)
    ON_WM_PAINT()
END_MESSAGE_MAP()

void CBitmapCanvas::OnPaint()
{
    CPaintDC targetDC(this); // BeginPaint/EndPaint dikelola RAII oleh MFC.
    CRect client;
    GetClientRect(&client); // Pakai ukuran aktual, bukan ukuran hard-coded.
    if (client.IsRectEmpty())
        return; // Tidak ada surface yang perlu dialokasikan.

    CDC memoryDC;
    if (!memoryDC.CreateCompatibleDC(&targetDC))
        AfxThrowResourceException(); // Laporkan kegagalan alokasi DC.

    CBitmap bitmap;
    if (!bitmap.CreateCompatibleBitmap(
            &targetDC, client.Width(), client.Height()))
        AfxThrowResourceException(); // Bitmap gagal dibuat; jangan lanjut SelectObject.

    CBitmap* oldBitmap = memoryDC.SelectObject(&bitmap);
    if (oldBitmap == NULL)
        AfxThrowResourceException(); // Pastikan selection berhasil.

    memoryDC.FillSolidRect(&client, GetSysColor(COLOR_WINDOW));
    memoryDC.Rectangle(18, 18, client.Width() - 18, client.Height() - 18);
    memoryDC.Ellipse(38, 38, 150, 112);

    BOOL copied = targetDC.BitBlt(
        0, 0, client.Width(), client.Height(),
        &memoryDC, 0, 0, SRCCOPY);
    memoryDC.SelectObject(oldBitmap); // Restore sebelum bitmap lokal dihancurkan.
    if (!copied)
        AfxThrowResourceException(); // Jangan menyembunyikan kegagalan transfer pixel.
}`,
      pitfalls: [
        "Jangan membuat bitmap compatible dari memory DC yang masih memakai default monochrome; gunakan DC target yang nyata.",
        "Jangan menghancurkan CBitmap sebelum SelectObject(oldBitmap) memulihkan selection DC.",
        "Bitmap besar dapat menghabiskan banyak GDI memory; cek client size, batasi cache, dan buat ulang hanya saat ukuran berubah.",
        "HBITMAP berisi pixel, bukan format file; jangan menafsirkan raw bitmap sebagai PNG/JPEG.",
      ],
    }),
    lesson({
      id: "bab-11-2",
      title: "11.2 Double Buffering, Repaint & Resize",
      explanation: [
        "Flicker sering muncul ketika background dihapus pada WM_ERASEBKGND lalu objek digambar pada WM_PAINT sebagai tahap terpisah. Double buffering menyusun seluruh frame ke memory DC terlebih dahulu dan melakukan satu BitBlt ke screen DC. Urutannya: ambil CPaintDC, pastikan back buffer seukuran client, pilih bitmap, lukis background dan semua objek, copy frame, pulihkan bitmap lama, lalu biarkan object RAII melepas resource.",
        "OnEraseBkgnd boleh mengembalikan TRUE hanya bila OnPaint selalu mengisi seluruh area client yang perlu ditampilkan. Jika area invalid tidak ditutupi, pixel lama akan tertinggal. Pada contoh, buffer dibuat penuh dan dibersihkan setiap repaint. Untuk performa, gunakan persistent back buffer dan buat ulang pada perubahan ukuran atau format; jangan mempertahankan ukuran lama setelah resize. Invalidate(FALSE) dapat menghindari erase terpisah, tetapi bukan pengganti menggambar seluruh frame dengan benar.",
        "Back buffer mengurangi flicker, tetapi tidak membuat drawing otomatis thread-safe dan tidak menghilangkan clipping. Semua GDI operation tetap dilakukan pada UI thread di WM_PAINT; hindari menyimpan CPaintDC setelah handler selesai. Jika tampilan mengandung child window, animasi kompleks, atau konten dengan alpha, pilih strategi komposisi sesuai kebutuhan dan validasi hasil pada printer/remote desktop karena kompatibilitas surface dapat berbeda.",
      ],
      rows: [
        ["CPaintDC", "explicit CPaintDC(CWnd* window)", "object", "Membungkus BeginPaint/EndPaint dan validasi update region pada OnPaint."],
        ["CWnd::OnEraseBkgnd", "virtual BOOL OnEraseBkgnd(CDC* dc)", "BOOL", "Mengontrol penghapusan background; return TRUE hanya jika frame penuh digambar sendiri."],
        ["CWnd::Invalidate", "void Invalidate(BOOL erase = TRUE)", "void", "Menandai area untuk repaint; FALSE menghindari permintaan erase background terpisah."],
        ["CDC::BitBlt", "BOOL BitBlt(int x, int y, int width, int height, CDC* source, int srcX, int srcY, DWORD rasterOp)", "BOOL", "Mempresentasikan buffer off-screen ke screen DC, lazimnya dengan SRCCOPY."],
        ["CDC::FillSolidRect", "void FillSolidRect(const RECT* rect, COLORREF color)", "void", "Mengisi background buffer agar tidak menyisakan pixel dari frame sebelumnya."],
        ["CWnd::GetClientRect", "void GetClientRect(LPRECT rect) const", "void", "Mengambil dimensi area client saat ini untuk ukuran surface dan clipping."],
      ],
      header: `#pragma once
#include <afxwin.h>

class CBufferedCanvas : public CWnd
{
protected:
    void DrawScene(CDC* dc, const CRect& client);
    afx_msg void OnPaint();
    afx_msg BOOL OnEraseBkgnd(CDC* dc);
    DECLARE_MESSAGE_MAP()
};`,
      implementation: `#include "stdafx.h"
#include "BufferedCanvas.h"

BEGIN_MESSAGE_MAP(CBufferedCanvas, CWnd)
    ON_WM_PAINT()
    ON_WM_ERASEBKGND()
END_MESSAGE_MAP()

void CBufferedCanvas::DrawScene(CDC* dc, const CRect& client)
{
    dc->FillSolidRect(&client, GetSysColor(COLOR_WINDOW));
    dc->SetBkMode(TRANSPARENT);
    dc->Ellipse(24, 24, 180, 118);
    dc->TextOut(30, 130, _T("Frame selesai di back buffer"));
}

void CBufferedCanvas::OnPaint()
{
    CPaintDC screenDC(this);
    CRect client;
    GetClientRect(&client);
    if (client.IsRectEmpty())
        return;

    CDC backDC;
    if (!backDC.CreateCompatibleDC(&screenDC))
        AfxThrowResourceException();
    CBitmap backBitmap;
    if (!backBitmap.CreateCompatibleBitmap(
            &screenDC, client.Width(), client.Height()))
        AfxThrowResourceException();
    CBitmap* oldBitmap = backDC.SelectObject(&backBitmap);
    if (oldBitmap == NULL)
        AfxThrowResourceException();

    DrawScene(&backDC, client); // Background dan konten disiapkan di luar layar.
    BOOL copied = screenDC.BitBlt(
        client.left, client.top, client.Width(), client.Height(),
        &backDC, 0, 0, SRCCOPY);
    backDC.SelectObject(oldBitmap); // Lepas selection sebelum backBitmap dihancurkan.
    if (!copied)
        AfxThrowResourceException();
}

BOOL CBufferedCanvas::OnEraseBkgnd(CDC*)
{
    return TRUE; // Aman karena OnPaint mengisi seluruh client area.
}`,
      pitfalls: [
        "Mengembalikan TRUE dari OnEraseBkgnd tanpa mengisi seluruh client di OnPaint meninggalkan artefak frame lama.",
        "Jangan menggunakan CPaintDC di luar WM_PAINT; gunakan CClientDC untuk operasi client sementara.",
        "Buffer yang tidak di-resize menghasilkan clipping atau area kosong; contoh membuatnya dari ukuran client terbaru.",
        "Satu BitBlt mengurangi flicker, tetapi seluruh render tetap harus mematuhi update region dan thread affinity window.",
      ],
    }),
    lesson({
      id: "bab-11-3",
      title: "11.3 Integrasi GDI+ dan Lifecycle Aplikasi MFC",
      explanation: [
        "GDI+ menyediakan primitive high-level untuk antialiasing, path, transformasi, alpha, dan format gambar yang tidak tersedia langsung pada GDI klasik. Gdiplus::Graphics dapat dibangun sementara di atas HDC valid, misalnya dari CDC::GetSafeHdc() di CView::OnDraw. GDI+ dan GDI dapat memakai surface yang sama, tetapi jangan menghapus HDC atau menahan Graphics melampaui masa hidup CDC. Sertakan gdiplus.h dan tautkan gdiplus.lib melalui project linker atau pragma khusus MSVC.",
        "Sebelum object GDI+ digunakan, aplikasi memanggil GdiplusStartup dan menyimpan ULONG_PTR token. Startup paling tepat dilakukan sekali dalam CWinApp::InitInstance; bila gagal, tampilkan error dan gagalkan startup aplikasi. Setelah semua window, Graphics, Image, Pen, Brush, dan object GDI+ lain dihancurkan, panggil GdiplusShutdown(token) dari ExitInstance. Jangan shutdown setelah setiap repaint dan jangan shutdown sebelum view menutup.",
        "Method GDI+ mengembalikan Gdiplus::Status; periksa status operasi yang dapat gagal, terutama startup, load image, dan drawing resource. Objek Pen/Brush lokal memakai RAII, sementara Image dari file memiliki lifecycle sendiri. GDI+ tidak menggantikan CPaintDC atau update-region handling MFC; pada OnPaint, tetap validasi paint dengan CPaintDC dan jangan menghapus background secara terpisah bila frame dikomposisi penuh.",
      ],
      rows: [
        ["GdiplusStartup", "Status GdiplusStartup(ULONG_PTR* token, const GdiplusStartupInput* input, GdiplusStartupOutput* output)", "Status", "Menginisialisasi GDI+ dan menghasilkan token yang dipakai untuk shutdown."],
        ["GdiplusShutdown", "void GdiplusShutdown(ULONG_PTR token)", "void", "Melepas runtime GDI+ setelah semua object GDI+ dan view tidak lagi digunakan."],
        ["Gdiplus::Graphics", "Graphics(HDC device)", "object", "Membungkus target HDC untuk operasi GDI+ sementara selama DC masih hidup."],
        ["Graphics::SetSmoothingMode", "Status SetSmoothingMode(SmoothingMode mode)", "Status", "Mengatur antialiasing/geometri garis pada Graphics."],
        ["Graphics::DrawEllipse", "Status DrawEllipse(const Pen* pen, REAL x, REAL y, REAL width, REAL height)", "Status", "Menggambar outline ellipse dengan koordinat floating point."],
        ["Graphics::FillEllipse", "Status FillEllipse(const Brush* brush, REAL x, REAL y, REAL width, REAL height)", "Status", "Mengisi ellipse dengan brush GDI+ termasuk warna alpha."],
      ],
      header: `#pragma once
#include <afxwin.h>
#include <gdiplus.h>

class CGdiPlusApp : public CWinApp
{
public:
    CGdiPlusApp();
    virtual BOOL InitInstance();
    virtual int ExitInstance();
private:
    ULONG_PTR m_gdiPlusToken;
};

class CGdiPlusView : public CView
{
public:
    DECLARE_DYNCREATE(CGdiPlusView)
protected:
    virtual void OnDraw(CDC* dc);
};`,
      implementation: `#include "stdafx.h"
#include "GdiPlusView.h"
#include <gdiplus.h>

#pragma comment(lib, "gdiplus.lib")

CGdiPlusApp theApp; // Gunakan satu instance CWinApp pada aplikasi.

CGdiPlusApp::CGdiPlusApp()
    : m_gdiPlusToken(0)
{
}

IMPLEMENT_DYNCREATE(CGdiPlusView, CView)

BOOL CGdiPlusApp::InitInstance()
{
    if (!CWinApp::InitInstance())
        return FALSE;

    Gdiplus::GdiplusStartupInput startupInput;
    Gdiplus::Status status = Gdiplus::GdiplusStartup(
        &m_gdiPlusToken, &startupInput, NULL);
    if (status != Gdiplus::Ok)
    {
        AfxMessageBox(_T("GDI+ gagal diinisialisasi."));
        return FALSE; // Jangan jalankan view tanpa runtime GDI+.
    }
    return TRUE;
}

int CGdiPlusApp::ExitInstance()
{
    if (m_gdiPlusToken != 0)
    {
        Gdiplus::GdiplusShutdown(m_gdiPlusToken);
        m_gdiPlusToken = 0;
    }
    return CWinApp::ExitInstance();
}

void CGdiPlusView::OnDraw(CDC* dc)
{
    Gdiplus::Graphics graphics(dc->GetSafeHdc());
    Gdiplus::Status status =
        graphics.SetSmoothingMode(Gdiplus::SmoothingModeAntiAlias);
    if (status != Gdiplus::Ok)
    {
        TRACE1(_T("SetSmoothingMode gagal: %d\\n"), (int)status);
        return;
    }

    Gdiplus::Pen outline(Gdiplus::Color(255, 24, 96, 150), 3.0f);
    Gdiplus::SolidBrush fill(Gdiplus::Color(150, 90, 180, 220));
    status = graphics.FillEllipse(&fill, 32.0f, 32.0f, 150.0f, 90.0f);
    if (status == Gdiplus::Ok)
        status = graphics.DrawEllipse(&outline, 32.0f, 32.0f, 150.0f, 90.0f);
    if (status != Gdiplus::Ok)
        TRACE1(_T("GDI+ draw gagal: %d\\n"), (int)status);
}`,
      pitfalls: [
        "Jangan memanggil GdiplusStartup dari setiap OnDraw; runtime diinisialisasi sekali dan token dipasangkan dengan satu shutdown.",
        "Shutdown harus terjadi setelah view dan seluruh GDI+ object dihancurkan; token nol menandakan startup gagal/tidak aktif.",
        "Graphics hanya boleh hidup selama HDC valid; jangan menyimpan Graphics yang dibuat dari CPaintDC ke member.",
        "Periksa Gdiplus::Status dan pastikan gdiplus.lib tertaut; include header saja tidak menyelesaikan linker dependency.",
      ],
    }),
  ],
};

export const part3Chapters = [chapter9, chapter10, chapter11];

export default part3Chapters;
