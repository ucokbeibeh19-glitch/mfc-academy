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
    "Kamu akan memakai CDC dan GDI object dengan aman, mengubah koordinat logis ke koordinat perangkat, dan menggambar di luar layar untuk mengurangi flicker.",
  subChapters: [
    lesson({
      id: "bab-9-1",
      title: "9.1 CDC dan Siklus Hidup Device Context",
      explanation: [
        "GDI membuat perintah gambar tidak terikat pada satu perangkat. Kamu menggambar lewat device context; CDC membungkus HDC dan menyimpan pengaturan seperti mapping mode, origin, pen, brush, font, clipping region, dan atribut teks. Driver Windows menerjemahkan perintah itu untuk layar, printer, atau metafile. DC sementara harus dilepas oleh pemiliknya dan jangan disimpan melewati paint message.",
        "Pilih kelas DC sesuai pekerjaannya. CPaintDC dipakai di WM_PAINT; constructor dan destructornya memasangkan BeginPaint()/EndPaint() agar area gambar tervalidasi. CClientDC cocok untuk operasi singkat di area client di luar WM_PAINT, tetapi gambarnya bisa hilang saat window digambar ulang. CWindowDC mencakup border dan title bar. CMetaFileDC merekam perintah gambar agar bisa diputar atau disimpan sebagai metafile.",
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
        "Objek gambar seperti CPen, CBrush, CFont, CBitmap, dan CRgn adalah turunan CGdiObject yang membungkus handle GDI. Buat dengan fungsi Create* yang sesuai, lalu pilih ke DC sebelum dipakai. LOGFONT memberi kontrol detail atas font; CreatePointFont lebih praktis bila kamu hanya perlu ukuran dan nama font. SelectObject() mengembalikan objek lama. Simpan nilai itu dan pulihkan sebelum menghapus objek baru.",
        "Pola aman: simpan old object, gambar, lalu pilih kembali object lama sebelum objek buatanmu keluar dari scope. SaveDC()/RestoreDC() bisa menyimpan dan memulihkan banyak pengaturan sekaligus. Hindari membuat pen, brush, atau font baru pada setiap WM_PAINT tanpa alasan; kalau di-cache, pastikan lifetime dan DC pemakainya jelas.",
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
        "Bedakan koordinat model dengan koordinat layar. Logical point (LP) adalah posisi dalam satuan gambar, sedangkan device point (DP) biasanya posisi pixel. SetMapMode() menentukan hubungan keduanya. Pada MM_TEXT, satu unit sama dengan satu pixel dan sumbu Y bertambah ke bawah. Mode metrik serta inci seperti MM_LOMETRIC, MM_HIMETRIC, MM_LOENGLISH, MM_HIENGLISH, dan MM_TWIPS memakai satuan fisik dan umumnya membuat Y positif bergerak ke atas.",
        "LPtoDP() mengubah koordinat model menjadi posisi perangkat; DPtoLP() melakukan kebalikannya, misalnya untuk menerjemahkan posisi klik mouse. Hasilnya juga dipengaruhi origin dan extent, bukan hanya mapping mode. Simpan geometri dokumen dalam logical units agar konsisten di layar dan printer, lalu konversi saat menerima input atau menggambar.",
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
        "Flicker muncul saat background dihapus lalu objek digambar satu per satu sehingga pengguna sempat melihat frame setengah jadi. Dengan double buffering, gambar seluruh frame ke memory DC dan bitmap tersembunyi, lalu salin hasil akhirnya sekali dengan BitBlt(). Buffer harus mengikuti ukuran area client, dan bitmap lama perlu dipulihkan sebelum bitmap buffer dihancurkan.",
        "OnEraseBkgnd() boleh mengembalikan TRUE jika OnPaint() selalu menggambar seluruh area yang perlu ditampilkan, termasuk background. Kalau tidak, pixel lama akan tertinggal. Periksa juga hasil CreateCompatibleDC() dan CreateCompatibleBitmap(); keduanya bisa gagal, dan ukuran client kadang nol. Pilih bitmap lama kembali sebelum melepas buffer.",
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
    "Kita akan mengatur koordinat pada CScrollView, membagi area kerja dengan splitter, lalu mengikuti alur print dan print preview.",
  subChapters: [
    lesson({
      id: "bab-10-1",
      title: "10.1 CScrollView, OnPrepareDC, dan Mouse Mapping",
      explanation: [
        "CScrollView menambahkan scroll bar dan pengaturan viewport pada CView. Dengan SetScrollSizes(), kamu memberi mapping mode dan ukuran dokumen dalam logical units. Framework menghitung scroll bar, menggeser origin, lalu memanggil OnPrepareDC() sebelum OnDraw(). Jadi gambar tetap memakai koordinat dokumen; jangan menambahkan offset scroll sendiri. Perbarui ukuran total setelah dokumen dimuat atau ukurannya berubah.",
        "Koordinat mouse datang dalam device/client coordinates. Untuk mendapat lokasi di dokumen yang sudah digulir, buat CClientDC, panggil OnPrepareDC(), lalu DPtoLP(). Kalau langkah itu dilewatkan, hit-test bergeser sesuai posisi scroll. Jangan tambahkan offset manual lagi setelah konversi karena scroll bisa terhitung dua kali.",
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
        "CSplitterWnd membagi area frame menjadi beberapa pane dan mengatur ukuran serta lifecycle view di dalamnya. Untuk static splitter, panggil CreateStatic() lalu CreateView() untuk tiap cell. Karena tiap cell bisa memakai kelas berbeda, kamu dapat menaruh CTreeView di kiri dan CListView di kanan. View biasanya berbagi CDocument lewat CCreateContext.",
        "Dynamic splitter dibuat dengan Create() dan memungkinkan pengguna menambah atau mengurangi pane saat menggeser pembatas. Biasanya semua pane memakai kelas view yang sama. Pastikan ID pane unik dan kelas view bisa dibuat oleh framework, umumnya dengan DECLARE_DYNCREATE/IMPLEMENT_DYNCREATE. Biarkan splitter mengelola view; jangan membuat view dengan new lalu kehilangan jejak ownership-nya.",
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
        "Command ID_FILE_PRINT memulai alur cetak standar dari CView. OnPreparePrinting() menyiapkan CPrintInfo dan biasanya memanggil DoPreparePrinting() untuk dialog cetak atau preview. Setelah DC siap, OnBeginPrinting() berjalan sekali. Untuk tiap halaman, framework mengatur m_nCurPage, memanggil OnPrepareDC(), lalu OnPrint(). Terakhir, OnEndPrinting() melepas resource sementara. Gunakan layout OnPrint() untuk cetak dan preview agar hasilnya konsisten.",
        "Layar dan printer punya DPI berbeda. Supaya ukuran gambar tetap masuk akal, atur mapping berdasarkan satuan logis dan DPI printer melalui LOGPIXELSX/LOGPIXELSY. CPrintInfo::SetMaxPage() menetapkan jumlah halaman; kalau jumlahnya dinamis, hitung dari ukuran dokumen dan area cetak. Pulihkan state DC setelah mengubah mapping supaya pengaturan halaman berikutnya tidak ikut berubah.",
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
    "Di bab ini kamu akan membuat bitmap dan back buffer yang aman saat repaint atau resize, lalu menyiapkan GDI+ sesuai lifecycle aplikasi.",
  subChapters: [
    lesson({
      id: "bab-11-1",
      title: "11.1 CBitmap, Compatible Bitmap & Memory DC",
      explanation: [
        "CBitmap membungkus HBITMAP. Buat bitmap yang cocok dengan perangkat memakai CBitmap::CreateCompatibleBitmap() dan DC target. Pasangkan dengan CDC::CreateCompatibleDC() untuk membuat memory DC, lalu gambar ke bitmap tanpa menyentuh layar. Ingat, bitmap besar memakai banyak memori; perkirakan kebutuhan berdasarkan lebar, tinggi, dan jumlah byte per pixel.",
        "SelectObject() mengembalikan bitmap yang sebelumnya dipilih ke DC. Simpan lalu pulihkan bitmap itu sebelum menghancurkan bitmap baru atau memory DC. Jangan hapus bitmap yang masih terpilih, dan jangan pilih satu HBITMAP ke beberapa DC sekaligus. Buat bitmap kompatibel dari DC tujuan yang sebenarnya; DC kosong bisa menghasilkan bitmap monochrome. Periksa juga kegagalan alokasi dan ukuran client.",
        "Contoh berikut menyiapkan buffer seukuran client, menggambar background dan bentuk, lalu menyalin hasilnya ke layar. Untuk contoh sederhana, buffer lokal per paint mudah dipahami. Jika window sering digambar ulang, simpan bitmap sebagai cache dan buat ulang saat ukuran berubah. HBITMAP hanya menyimpan pixel; untuk membaca PNG atau JPEG, gunakan decoder seperti GDI+ atau WIC.",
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
        "Flicker sering terjadi karena background dihapus pada WM_ERASEBKGND, lalu objek digambar setelahnya pada WM_PAINT. Double buffering menggambar satu frame utuh ke memory DC, baru menyalinnya ke screen DC dengan satu BitBlt(). Ambil CPaintDC, siapkan buffer, gambar background dan semua objek, salin frame, lalu pulihkan bitmap lama. RAII membantu melepas resource saat scope selesai.",
        "OnEraseBkgnd() boleh mengembalikan TRUE hanya jika OnPaint() menutup seluruh area client dengan gambar baru. Kalau ada area yang terlewat, pixel lama tetap terlihat. Buffer permanen bisa menghemat kerja, tetapi buat ulang saat ukuran atau format berubah. Invalidate(FALSE) menghindari erase terpisah, namun kamu tetap wajib menggambar frame dengan lengkap.",
        "Back buffer membantu mengurangi flicker, tetapi tidak otomatis membuat GDI thread-safe atau mengatasi clipping. Lakukan operasi gambar pada UI thread di WM_PAINT dan jangan simpan CPaintDC setelah handler selesai. Untuk child window, animasi rumit, atau alpha, pilih cara komposisi yang sesuai dan uji hasilnya pada target seperti printer atau Remote Desktop.",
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
        "GDI+ menyediakan fitur gambar yang lebih modern, seperti antialiasing, path, transformasi, transparansi, dan dukungan format gambar. Kamu bisa membuat Gdiplus::Graphics sementara dari HDC yang valid, misalnya lewat CDC::GetSafeHdc() di OnDraw(). Jangan menahan Graphics lebih lama daripada CDC yang dipakainya. Sertakan gdiplus.h dan tautkan gdiplus.lib pada proyek.",
        "Sebelum memakai objek GDI+, panggil GdiplusStartup() dan simpan token ULONG_PTR. Biasanya startup cukup sekali di CWinApp::InitInstance(). Setelah seluruh window dan objek GDI+ selesai digunakan, panggil GdiplusShutdown() dari ExitInstance(). Jangan memanggilnya pada setiap repaint atau sebelum view ditutup.",
        "Method GDI+ mengembalikan Gdiplus::Status; periksa hasilnya terutama saat startup, membuka gambar, atau membuat resource. Pen dan brush lokal mudah dikelola dengan RAII, sedangkan Image dari file punya lifetime sendiri. GDI+ tidak menggantikan CPaintDC: tetap ikuti alur WM_PAINT MFC dan gambar background dengan benar.",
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
