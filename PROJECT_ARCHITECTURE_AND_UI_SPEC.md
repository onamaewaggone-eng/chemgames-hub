# PROJECT ARCHITECTURE & UI SPECIFICATION — CHEMGAMES HUB (v5.0 Modular)

> **Mục đích tài liệu (Handoff Specification):**  
> Đây là tài liệu kiến trúc kỹ thuật, hệ thống thiết kế giao diện (Design System), luồng dữ liệu và bộ quy tắc Hóa học cốt lõi của dự án **ChemGames Hub (KHTN 8–9 & Hóa học 10–11–12 theo chương trình GDPT 2018 — SGK Kết nối tri thức với cuộc sống)**.  
> Bất kỳ AI lập trình hoặc kỹ sư phần mềm nào tiếp nhận dự án **BẮT BUỘC** đọc kỹ tài liệu này (cùng `ARCHITECTURE.md`) trước khi thêm tính năng, chỉnh sửa giao diện hoặc bổ sung học liệu để không phá vỡ các ràng buộc bất biến của hệ thống.

---

## PHẦN 1. TỔNG QUAN DỰ ÁN & TECH STACK

### 1.1. Công nghệ & Thư viện Cốt lõi (`package.json`, `vite.config.js`)
| Thành phần | Phiên bản / Cấu hình | Vai trò trong dự án |
| :--- | :--- | :--- |
| **React & React DOM** | `^19.0.0` (ESM, `"type": "module"`) | UI Library chính; dùng Functional Components + Hooks (`useState`, `useMemo`, `useCallback`, `useEffect`, `useRef`) và Code-splitting qua `React.lazy` + `Suspense`. |
| **Bundler (Vite)** | `^6.0.0` + `@vitejs/plugin-react@^4.3.4` | Build & Dev server tốc độ cao; cấu hình `base: './'` trong `vite.config.js` để hỗ trợ cả deploy gốc (Vercel) lẫn nhúng iframe (`embed-example.html`). |
| **Styling (Tailwind CSS v4)** | `tailwindcss@^4.0.0` + `@tailwindcss/vite@^4.0.0` | CSS-first qua `@import "tailwindcss";` trong `src/index.css` kết hợp CSS custom properties (`--color-brand-navy`, `--color-brand-orange`, `--color-brand-bg`, `--color-brand-amber`). Không cần `tailwind.config.js` kiểu cũ. |
| **Hệ thống Icon (`Icons.jsx`)** | Inline SVG nội bộ (`src/components/Icons.jsx`) | Bộ icon phong cách Lucide (`Atom`, `Scale`, `Sparkles`, `Flame`, `Hand`, `Layers`, `Zap`...) được viết trực tiếp dạng component SVG thuần để tương thích tuyệt đối React 18/19 và không phát sinh lỗi peer-dependency. |
| **Đồng bộ Thời gian thực (P2P)** | `trystero@^0.27.0` (`src/utils/liveRoomSync.js`) | Đồng bộ phòng học 1-1 / lớp học qua WebRTC serverless bằng mã phòng 6 ký tự (đồng bộ bút vẽ Laser, giơ tay, chuyển câu hỏi, mô hình 3D và trình chiếu từng bước). |
| **Âm thanh & Đồ họa** | Web Audio API + Inline SVG 2D + Canvas/SVG 3D Engine | Âm thanh tổng hợp qua singleton `AudioContext` (`src/utils/helpers.jsx`); bảng vẽ phân tử 2D vector (`ZoomableSvg.jsx`) và mô hình không gian 3D tương tác (`Chem3DViewerModal.jsx` + `chem3dEngine.js`). |
| **Testing Framework** | `vitest@^5.1.2` + `react-dom/server` (`renderToStaticMarkup`) | 39 file kiểm thử tự động (259 test) trong `src/__tests__/` (`*.test.js`, `*.test.jsx`, dùng thêm `@testing-library/react` + `jsdom` cho test click thật) kiểm tra toàn vẹn dữ liệu Hóa học, chống LaTeX/HEX rò rỉ, thuật toán chấm bài, SSR markup và các ràng buộc hóa học. |
| **Deployment** | `vercel.json` | SPA rewrite `/(.*) -> /index.html`, `trailingSlash: false`. |

### 1.2. Lệnh Chạy, Kiểm thử & Lưu ý Môi trường
```bash
# Chạy môi trường phát triển (Dev Server)
npm run dev

# Chạy toàn bộ bộ kiểm thử tự động (39 test suites / 259 tests)
npm test
# Hoặc chạy nhanh tái sử dụng worker (khuyến nghị khi verify liên tục):
npx vitest run --no-isolate

# Đóng gói bản dựng Production ra thư mục dist/
npm run build

# Xem thử bản build Production cục bộ
npm run preview
```

**Lưu ý môi trường quan trọng:**
1. **Windows / PowerShell 5.1**: Khi chạy lệnh trên Windows PowerShell 5.1, dùng `;` kèm kiểm tra `$LASTEXITCODE` thay cho `&&`.
2. **ESM Imports trong `src/`**: Vite hỗ trợ import không đuôi `.js`/`.jsx` (ví dụ `import { GAMES } from './constants'`), nên luôn chạy kiểm thử qua `npx vitest run` thay vì `node -e` trực tiếp trên các file không ghi đuôi mở rộng.
3. **Zero External Font/API Blocking**: App hoạt động độc lập, dùng font hệ thống ưu tiên `Inter` và lưu tiến độ/cấu hình cục bộ qua `localStorage` (có bọc `try/catch` an toàn cho môi trường sandbox/SSR).

---

## PHẦN 2. CÂY THƯ MỤC & VAI TRÒ TỪNG FILE (DIRECTORY STRUCTURE)

### 2.1. Cây Thư mục Đầy đủ
```text
chemgames-hub-v4.5/
├── index.html                                    # HTML gốc + vùng ẩn #chem-worksheet-print-root phục vụ in A4
├── package.json                                  # Khai báo scripts (dev, build, preview, test) & dependencies
├── vite.config.js                                # Cấu hình Vite + React + Tailwind v4 (base: './')
├── vercel.json                                   # Cấu hình SPA rewrite trên Vercel
├── ARCHITECTURE.md                               # Quy chuẩn cốt lõi (Phân quyền khối lớp, KNTT, Unicode, Tách Data/UI)
├── PROJECT_ARCHITECTURE_AND_UI_SPEC.md           # Tài liệu Handoff toàn diện (file này)
├── HDSD.md                                       # Tài liệu Hướng dẫn sử dụng cho Giáo viên & Học sinh
├── embed-example.html                            # Mẫu nhúng iframe ChemGames Hub vào LMS / Website
└── src/
    ├── main.jsx                                  # Entry point bọc <ErrorBoundary> toàn cục quanh <App />
    ├── index.css                                 # @import "tailwindcss", biến màu thương hiệu & CSS @media print A4
    ├── App.jsx                                   # AppShell trung tâm: Auth/AccessGate, Sidebar, Header, Speedrun, P2P, Deep-link
    ├── components/
    │   ├── AccessGate.jsx                        # Cổng đăng nhập GV / Mã lớp 6 ký tự / Chế độ Xem thử (Khách)
    │   ├── Chem3DViewerModal.jsx                 # Modal mô hình 3D phân tử, orbital lai hóa & thí nghiệm tương tác (z-[38])
    │   ├── ChemAnnotateOverlay.jsx               # Lớp phủ Bút giảng bài, Highlighter & Laser Pointer đồng bộ P2P (z-40)
    │   ├── ChemToolkitModal.jsx                  # Công cụ tra cứu nhanh: Tính M, % khối lượng, Bảng tính tan, Đổi mol (24,79 L)
    │   ├── CurriculumFilterBar.jsx               # Thanh lọc 2 tầng chuẩn KNTT: Chương -> Bài học & Độ khó (trạng thái chọn màu navy chuẩn v5.0) + hook useCurriculumFilter
    │   ├── ErrorBoundary.jsx                     # Bắt lỗi runtime theo từng module game kèm nút Thử lại / Về trang chủ
    │   ├── Icons.jsx                             # Bộ SVG Icons nội bộ tương thích React 19
    │   ├── PeriodicTableModal.jsx                # Bảng tuần hoàn 118 nguyên tố tương tác (cấu hình e, độ âm điện χ, số OXH)
    │   ├── ProgressBackupModal.jsx               # Sao lưu & khôi phục tiến độ XP/Huy hiệu bằng chuỗi mã ẩn danh
    │   ├── SessionRecapModal.jsx                 # Tổng hợp câu sai cuối buổi dạy để GV copy nhận xét gửi Zalo
    │   ├── SharedUI.jsx                          # TeacherPanel (3D + Trình chiếu 3 bước + Mã phòng + CSV), GameHUD, QuickGuideCard
    │   ├── UserGuideModal.jsx                    # Modal Hướng dẫn sử dụng 16 trò chơi ngay trong ứng dụng
    │   ├── WorksheetPrintModal.jsx               # Xuất đề / phiếu bài tập A4 có/không đáp án để in hoặc lưu PDF
    │   ├── shared/
    │   │   ├── ModalShell.jsx                    # Khung modal dùng chung (đóng bằng Esc / backdrop)
    │   │   ├── PhaseBreakDiagram.jsx             # Sơ đồ vị trí đứt gãy liên kết khi nóng chảy/sôi (MgO, MgF₂, NaCl, H₂O, CH₄)
    │   │   ├── QuickCustomQuestionBar.jsx        # Thanh nhập nhanh câu hỏi tự soạn của GV trong buổi dạy (chuyển công thức sang Unicode)
    │   │   ├── SandboxModeBar.jsx                # Thanh chuyển đổi Học liệu SGK KNTT <-> Bài tập Tự do (Sandbox) dùng Card + Tabs navy chuẩn UiKit
    │   │   ├── StructureView.jsx                 # Bộ dựng hiển thị công thức cấu tạo hữu cơ / thu gọn & phóng to
    │   │   ├── UiKit.jsx                         # Hệ thống UI Primitives chuẩn v5.0 (Button luôn truyền đầy đủ onClick, disabled và mặc định type="button" để không vô tình submit form; Chip, Tabs, Card, Menu dropdown đóng Esc/click-outside)
    │   │   └── ZoomableSvg.jsx                   # Engine Pan & Zoom vector (useSvgZoomPan, SvgZoomControls, ZoomableSvgFrame)
    │   └── games/
    │       ├── LewisGame.jsx                     # [Lớp 10: Module 5 | Toàn khóa: #10] Vẽ e · Lewis · CTCT (kèm Lực kéo co) + Tab 2 + Tab 3
    │       ├── LewisPolarityPanel.jsx            # Lớp trực quan "🧲 Lực kéo co nội phân tử" (Δχ vs phân tử phân cực, 2 bước HK1) trên Tab 1 LewisGame
    │       ├── LewisNotebookCard.jsx             # Thẻ tổng kết sơ đồ ngoặc vuông ghi vở cho Liên kết Ion & Muối (ngoặc vuông bám kích thước anion, SVG_H = 242)
    │       ├── BondComparisonPanel.jsx           # Tab 2 của LewisGame: Nền tảng 4 loại LK, t°nc Ion, Biểu đồ t°s & 53 câu bài tập
    │       ├── HydrogenBondPanel.jsx             # Tab 3 của LewisGame: Bảng vẽ tương tác Liên kết Hydrogen (···), Bộ trộn hỗn hợp & Đám mây e (MEP)
    │       ├── CanvasClusterTransformLayer.jsx   # Lớp Khoanh vùng Marquee, Nhân bản (Ctrl+C/V/D), Xoay 0°–360° & Lật cụm phân tử
    │       ├── IntermolecularGame.jsx            # [Lớp 10: Module 6 | Toàn khóa: #11] 5 Tab: Lý thuyết -> Đấu trường -> Sàng lọc 11 chất -> Ion·Tinh thể -> Bài tập
    │       ├── IntermolecularArenaPanel.jsx      # Sub-pill "🏟 Đấu trường So sánh t°s / t°nc": Biểu đồ HF > 0 °C, Phễu 3 tầng, Ghép 4 alkane & 4 cặp đối đầu
    │       ├── HBondFilterGridPanel.jsx          # Sub-pill "🧪 Sàng lọc 11 chất (LK Hydrogen)": Lưới 11 thẻ responsive + popup Đám mây Electron khi chọn nhầm bẫy
    │       ├── BondCrystalPracticePanel.jsx      # Sub-pill "🧱 Ion · Tinh thể · Thực tế": Thanh kéo Δχ, Sàng lọc 10 chất, Tinh thể NaCl 2 trạng thái (phối trí 6), Nối 4 cặp thực tế
    │       ├── IntermolecularTheorySvgs.jsx      # Bộ sơ đồ CTCT SVG chuyên biệt (bẫy HCl, nước đá tứ diện, dimer CH₃COOH, 4 kiểu C₂H₅OH/H₂O, Pentane vs Neopentane)
    │       ├── HybridizationGame.jsx             # [Lớp 10: Module 8 | Toàn khóa: #12] 3 Tab Cơ bản HK1 đứng đầu -> 2 Tab Chuyên đề Lai hóa/VSEPR phía sau
    │       ├── OrbitalOverlapBasicPanel.jsx      # Sub-pill Cơ bản HK1 #1: "🧩 Ghép 4 kiểu xen phủ" (11 chất + 3 câu bắt bẫy, 0% lai hóa/VSEPR)
    │       ├── SigmaPiCounterPanel.jsx           # Sub-pill Cơ bản HK1 #2: "👆 Click đếm σ, π & cặp e" (8 chất sát đề HK1, click từng nét nối & cặp e)
    │       ├── BondEnergyPanel.jsx               # Sub-pill Cơ bản HK1 #3: "⚡ Click tính năng lượng E_b" (5 chất + Khối Ngoại lệ Halogen F–F < Cl–Cl)
    │       ├── HybridLessonPanel.jsx             # Tab bài giảng trực quan Xen phủ & Lai hóa orbital [Chuyên đề] (chuẩn UI v5.0)
    │       ├── HybridSvgDiagrams.jsx             # Sơ đồ SVG 2.5D orbital lai hóa và liên kết đôi/ba [Chuyên đề]
    │       ├── OrbitalGame.jsx                   # [Lớp 10: Module 1 | Toàn khóa: #8] Điền ô lượng tử 1s→3d (nguyên tử & ion) + BTH
    │       ├── PeriodicTrendGame/PeriodicTrendGame.jsx # [Lớp 10: Module 4 | Toàn khóa: #9] Quy luật biến thiên Bảng tuần hoàn 2 pha
    │       ├── ThermoKineticsGame.jsx            # [Lớp 10: Module 11 | Toàn khóa: #13] Biến thiên Enthalpy ΔᵣH°₂₉₈ & Tốc độ phản ứng
    │       ├── MoleGame/MoleGame.jsx             # [Toàn khóa: #1] Tính toán Hóa học (Mol, C%, C_M, H%, Kc, pH, Điện phân)
    │       ├── DrillGame.jsx                     # [Toàn khóa: #2] Luyện nhanh trắc nghiệm trọng tâm 8–12
    │       ├── NomenclatureGame.jsx              # [Lớp 10: Module 7 | Toàn khóa: #3] Danh pháp IUPAC Vô cơ & Hữu cơ 8–12 (4 chế độ chơi)
    │       ├── BalanceGame.jsx                   # [Lớp 10: Module 9 | Toàn khóa: #4] Cân bằng PTHH & Thăng bằng Electron (chuẩn UI v5.0, kèm RedoxPracticePanel.jsx & RedoxFourStepPanel.jsx)
    │       ├── RedoxPracticePanel.jsx            # Panel luyện xác định số oxi hóa và quá trình nhường/nhận e (chuẩn UI v5.0)
    │       ├── RedoxFourStepPanel.jsx            # Panel 4 bước Oxi hóa – Khử chuẩn SGK KNTT Lớp 10 (9 PTHH kinh điển, đặt số oxi hóa trên đầu nguyên tố)
    │       ├── LabGame.jsx                       # [Lớp 10: Module 12 | Toàn khóa: #5] Phòng thí nghiệm ảo nhận biết hóa chất bằng ống nghiệm
    │       ├── MetalGame/MetalGame.jsx           # [Lớp 10: Module 10 | Toàn khóa: #6] Dãy hoạt động kim loại, Halogen, Kiềm–Kiềm thổ, Al–Fe (chuẩn UI v5.0)
    │       ├── IsomerGame.jsx                    # [Toàn khóa: #7] Đồng phân & Vẽ CTCT hữu cơ (kèm IsomerFreeDraw.jsx & isomerUtils.js)
    │       ├── IsomerFreeDraw.jsx                # Bảng vẽ khung mạch carbon zig-zag / vòng benzen tự do
    │       ├── isomerUtils.js                    # Thuật toán chuẩn hóa đồ thị hữu cơ (canonical graph), tính độ bất bão hòa k & bắt lỗi hóa trị
    │       ├── BingoGame.jsx                     # [Toàn khóa: #14] Bingo Hóa học 4×4 tổng ôn lớp 9–12
    │       ├── ElectroEqGame.jsx                 # [Toàn khóa: #15] Cân bằng Le Chatelier / pH (Lớp 11) & Pin Galvani / Điện phân (Lớp 12)
    │       └── IRGame.jsx                        # [Toàn khóa: #16] Giải phổ Hồng ngoại (IR) kết hợp Phổ khối lượng (MS)
    ├── data/
    │   ├── index.js                              # Điểm xuất tập trung (barrel export) cho ALL_DATA, GAMES và toàn bộ dataset
    │   ├── constants.js                          # Danh sách 16 GAMES, GRADE_FILTERS, bảng màu ELEMENT_META (15 nguyên tố) & CHARGE_CHIPS
    │   ├── curriculumKNTT.js                     # Single Source of Truth: Cây chương trình SGK KNTT Lớp 8 → 12 (grade -> chapters -> lessons)
    │   ├── curriculum.js                         # Sắp xếp câu hỏi & sắp xếp động thứ tự Game (1 → N) theo tiến trình chương học từng khối
    │   ├── lewisData.js                          # 60 phân tử/ion/muối cho Tab 1 LewisGame (gồm NaOH, NH₄Cl, CaF₂, HNO₃ chuẩn CHT=4) chia theo 4 nhóm liên kết
    │   ├── lewisPolarityData.js                  # Dữ liệu Hóa học thuần cho lớp "🧲 Lực kéo co nội phân tử" (OF₂ chiều O->F, SO₂ 1 đôi + 1 cho–nhận, CH₄ Δχ = 0,35)
    │   ├── bondComparisonData.js                 # Dữ liệu Hóa học thuần cho Tab 2 Module 5 (53 câu hỏi, chuỗi t°s/t°nc, ngoại lệ, 4 kiểu LK H, vdW, độ tan) + BOND_COMPARISON_THEME
    │   ├── hydrogenBondData.js                   # Dữ liệu & Engine Hóa học cho Tab 3 Module 5 (13 preset gồm CH₃F & PH₃, 6 chip so sánh cặp, MEP Electron Cloud)
    │   ├── intermolecularData.js                 # Dữ liệu cho Module 6 IntermolecularGame (bảng lý thuyết, phân loại độ tan 3 nhóm & 57 câu 4 dạng bài)
    │   ├── intermolecularArenaData.js            # Dữ liệu cho Đấu trường t°s/t°nc (HF > 0 °C, Alkane, 4 thẻ đối đầu) & Sàng lọc 11 chất (LK Hydrogen)
    │   ├── hk1BasicCh3Data.js                    # Dữ liệu thuần Cơ bản HK1 Chủ đề 3 (11 chất xen phủ, 8 chất đếm σ/π, 5 chất tính E_b, Halogen X–X, Δχ, 10 chất Ion/CHT, 4 cặp thực tế; 0% HEX/CSS/LaTeX/lai hóa)
    │   ├── hybridizationData.js                  # Dữ liệu Xen phủ orbital, Lai hóa & hình học VSEPR [Chuyên đề]
    │   ├── balancingData.js                      # 64 phương trình phản ứng & dữ liệu oxi hóa – khử
    │   ├── redoxFourStepData.js                  # 9 phương trình oxi hóa – khử 4 bước chuẩn KNTT Lớp 10 (dữ liệu thuần, 0% HEX/CSS/LaTeX)
    │   ├── thermoKineticsData.js                 # Dữ liệu Enthalpy tạo thành, năng lượng liên kết & tốc độ phản ứng Van't Hoff
    │   ├── periodicTableData.js                  # Dữ liệu tra cứu chi tiết nguyên tố cho PeriodicTableModal
    │   ├── periodicTrendData.js                  # 26 thử thách quy luật tuần hoàn Lớp 10
    │   ├── nomenclatureData.js                   # Ngân hàng danh pháp IUPAC vô cơ & hữu cơ (kèm nomenclatureLessons.js)
    │   ├── nomenclatureLessons.js                # Lý thuyết quy tắc gọi tên IUPAC theo từng nhóm chất
    │   ├── moleData.js                           # Ngân hàng bài toán tính toán Hóa học 8–12
    │   ├── metalData.js                          # Ngân hàng câu hỏi Kim loại & Phi kim 9, 10, 12
    │   ├── chem3dCatalog.js                      # Danh mục mô hình 3D & thí nghiệm tương tác lớp 8–12
    │   ├── grade8.js, grade9.js, grade10.js, grade11.js, grade12.js # Học liệu theo từng khối lớp cho Drill, Lab, Orbital, Isomer, Bingo, ElectroEq, IR
    ├── utils/
    │   ├── accessControl.js                      # Phân quyền GV / Khách / Link giao bài có hạn dùng (?exp=) / Mã phòng 6 ký tự
    │   ├── annotateEngine.js                     # Lưu vết nét vẽ bút giảng bài theo từng questionId & chuẩn hóa tọa độ tương đối
    │   ├── chem3dEngine.js                       # Bộ dựng hình học không gian 3D, orbital lai hóa & trích xuất 3 bước trình chiếu
    │   ├── chem3dMapper.js                       # Ánh xạ tự động hơn 1000 câu hỏi trong ALL_DATA sang mô hình 3D tương ứng
    │   ├── chemEngine.js                         # Engine phân tích công thức, kiểm tra Octet/Duet/Mở rộng Octet, tính FC & tự dựng lời giải Lewis
    │   ├── chemToolkit.js                        # Hàm tính khối lượng mol M, % nguyên tố, tra bảng tính tan & quy đổi mol đkc
    │   ├── csvExport.js                          # Xuất bảng điểm lớp học ra file CSV chuẩn UTF-8 BOM (mở thẳng bằng Excel không lỗi tiếng Việt)
    │   ├── helpers.jsx                           # Singleton Web Audio (playSound), đồng hồ chống trôi (useGameTimer), đếm σ/π/ion/hbond
    │   ├── liveRoomSync.js                       # Kênh P2P WebRTC (Trystero) đồng bộ phòng học theo mã 6 ký tự
    │   ├── speedrunScore.js                      # Tính điểm Combo tốc độ 60s/90s & mã hóa/giải mã chuỗi SCORE-... chống sửa điểm
    │   ├── studentProgress.js                    # Quản lý XP, Rank Hóa học, Chuỗi ngày học, Nhiệm vụ hằng ngày & Danh sách câu hay sai
    │   ├── teacherModePersist.js                 # Nhận diện /?teacher=1 & fallback /teacher=1, lưu localStorage & giữ nguyên params khác khi thoát
    │   └── worksheetContext.jsx                  # Context đồng bộ danh sách câu đang lọc sang WorksheetPrintModal & trạng thái phiên GV
    └── __tests__/                                # 39 bộ kiểm thử đơn vị & tích hợp (Vitest, 259 tests); gồm submitFlowInteraction.test.jsx & grade10P0P1Upgrade.test.jsx
        ├── grade10P0P1Upgrade.test.jsx           # Bộ test tích hợp Đợt P0+P1 Lớp 10 (9 tests): /?teacher=1, Hub 7 Chương, Lewis [ ] & 3D inline, Redox 4 bước
        └── submitFlowInteraction.test.jsx        # Test click thật (@testing-library/react + jsdom, // @vitest-environment jsdom) cho luồng Nộp bài: IntermolecularGame (Dạng 1 Sắp xếp & Dạng 2 Trắc nghiệm), MetalGame, PeriodicTrendGame, BondComparisonPanel, HybridizationGame, BalanceGame, ThermoKineticsGame, DrillGame; bọc trong parent có state thật, clone mảng items mỗi lần onScore để bắt lỗi xóa trắng kết quả
```

### 2.2. Liên kết Dữ liệu Trọng tâm giữa `App.jsx`, Module 5 (`lewis`) và Module 6 (`intermolecular`)

> **Lưu ý quan trọng về đánh số thứ tự Module trên Sidebar (`curriculum.js`):**
> - Toàn hệ thống có **16 trò chơi** (`GAMES` trong `src/data/constants.js`, đánh số gốc `1 → 16`).
> - Khi người dùng chọn lọc một khối lớp cụ thể (ví dụ **Lớp 10** — có **13 chuyên đề khả dụng**, hoặc phạm vi 10 chuyên đề chính), hàm `sortGamesByCurriculum(available, allowedItems, activeGrade)` và `getGameDisplayShort(game, idx + 1, gradeFilter)` tự động sắp xếp lại theo đúng trình tự chương học SGK KNTT và **đánh số liên tục `1 → N`**.
> - Trong chế độ lọc **Lớp 10**:
>   - `1. Ô lượng tử & BTH` (`orbital` — Ch. 1)
>   - `2. Trọng tâm 8–12` (`drill` — Ch. 1+)
>   - `3. Mol – Nồng độ` (`mole` — Ch. 1+)
>   - `4. Bảng tuần hoàn` (`periodic_trend` — Ch. 2)
>   - **`5. Lewis & Electron` (`lewis` — Ch. 3, Bài 8–10)**
>   - **`6. Hydrogen & t° sôi` (`intermolecular` — Ch. 3, Bài 11)**
>   - `7. Xen phủ & Lai hóa [CĐ]` (`hybridization` — Chuyên đề 1)
>   - Tiếp nối Ch. 4 (`Danh pháp`, `Cân bằng PT`, `Kim loại – Phi kim`) → Ch. 5–6 (`Năng lượng & Tốc độ`) → Ch. 7 (`Lab Nhận biết`, `Bingo 4.0`).

```mermaid
flowchart LR
  App["App.jsx<br/>(activeGame, totalScore, teacherMode, lewisNavTarget)"]
  Lewis["LewisGame.jsx<br/>(gameId: 'lewis')"]
  Tab1["Tab 1: Draw / Sandbox<br/>(lewisData.js + chemEngine.js)"]
  Tab2["Tab 2: BondComparisonPanel.jsx<br/>(bondComparisonData.js)"]
  Tab3["Tab 3: HydrogenBondPanel.jsx<br/>(hydrogenBondData.js)"]
  Inter["IntermolecularGame.jsx<br/>(gameId: 'intermolecular' · intermolecularData.js)"]
  Shared["Shared Layers<br/>ZoomableSvg.jsx · CanvasClusterTransformLayer.jsx · PhaseBreakDiagram.jsx"]

  App -->|"items={filteredByGame.lewis}<br/>initialNavigation={lewisNavTarget}"| Lewis
  App -->|"items={filteredByGame.intermolecular}<br/>onOpenHBondModel('hbond_etoh_h2o')"| Inter
  Lewis --> Tab1
  Lewis -->|"onOpenHBondTab(presetId)"| Tab2
  Lewis -->|"requestedPreset={hbondTargetPreset}"| Tab3
  Inter -.->|"Deep-link setLewisNavTarget({tab:'hbond', presetId})"| App
  Tab2 -.->|"Deep-link setSectionTab('hbond') + setHbondTargetPreset"| Tab3
  Shared --- Tab1
  Shared --- Tab3
  Shared --- Inter
```

1. **`App.jsx` (Bộ điều phối trung tâm)**:
   - Đọc quyền truy cập từ `resolveInitialAccess()` (`src/utils/accessControl.js`): phân biệt Giáo viên (`isTeacher`), Học sinh mở link giao bài khóa phạm vi (`isScopedStudent`), Học sinh vào bằng mã phòng 6 ký tự (`isRoomStudent`), hoặc Khách xem thử (`isGuestPreview`). Hỗ trợ URL `?teacher=1` khi không bị khóa quyền học sinh.
   - Quản lý điểm tổng `totalScore`, chuỗi đúng `streak`, danh sách câu sai trong phiên `sessionMistakes` (phục vụ nút `📌 Chốt lỗi`), và state điều hướng sâu `lewisNavTarget` (`{ tab: 'hbond', presetId: 'hbond_etoh_h2o', ts }`).
2. **Module 5 — `LewisGame.jsx` (`gameId: 'lewis'`)**:
   - Đóng vai trò tổ hợp tương tác toàn diện cho **Chương 3 Hóa 10 KNTT** với 3 Tab chính trên `GameHUD`:
     - **Tab 1 (`sectionTab === 'draw' | 'sandbox'`)**: Dựng công thức electron, công thức Lewis, CTCT và liên kết ion (⚡) cho 60 chất trong `lewisData.js` hoặc công thức bất kỳ qua `chemEngine.js`, kèm `LewisNotebookCard.jsx`.
     - **Tab 2 (`sectionTab === 'compare'`)**: Render `BondComparisonPanel.jsx` đọc dữ liệu thuần từ `bondComparisonData.js` (biểu đồ nhiệt độ sôi/nóng chảy, cảnh báo ngoại lệ, thẻ 4 kiểu LK H trong `C₂H₅OH + H₂O`, thẻ van der Waals, sơ đồ phân loại 3 nhóm độ tan trong nước và 53 câu bài tập phân 4 mức).
     - **Tab 3 (`sectionTab === 'hbond'`)**: Render `HydrogenBondPanel.jsx` đọc dữ liệu và luật kiểm tra từ `hydrogenBondData.js`, tích hợp `ZoomableSvg.jsx` và `CanvasClusterTransformLayer.jsx`.
3. **Module 6 — `IntermolecularGame.jsx` (`gameId: 'intermolecular'`)**:
   - Chuyên sâu luyện thi cấu trúc mới GDPT 2018 (Bài 11 Chương 3) dựa trên `intermolecularData.js` (57 câu chia đủ 4 dạng đề thi 2025) và `IntermolecularTheorySvgs.jsx` (hệ thống thẻ Lý thuyết Click-to-Expand trực quan). Dùng chung `PhaseBreakDiagram.jsx` và `PentaneVsNeopentaneSvg` với Tab 2 của Module 5, đồng thời nối thẳng sang Tab 3 của Module 5 qua callback `onOpenHBondModel('hbond_etoh_h2o')`.

---

## PHẦN 3. BỐ CỤC GIAO DIỆN (LAYOUT & HIERARCHY) & HỆ THỐNG TAB

### 3.1. Khung Bố cục Tổng thể (`AppShell` trong `src/App.jsx`)
Ứng dụng sử dụng bố cục 2 cột bất đối xứng trên Desktop (`min-h-screen bg-[#F4F6F9] text-slate-900 flex`) và Drawer trượt trên Mobile (`lg:hidden`):

1. **Sidebar Điều hướng Trái (`w-72 bg-[#1B263B] text-white sticky top-0 h-screen`)**:
   - **Logo Header**: Biểu tượng `Atom` trên nền cam `#E84A27`, tên `ChemGames Hub` và nhãn phiên bản `v5.0 (Full KNTT 8–12)` nền vàng `bg-amber-400 text-[#1B263B]`.
   - **Bộ lọc Khối lớp duy nhất (`GRADE_FILTERS`)**: Đặt duy nhất ở đầu Sidebar dưới dạng lưới 3 cột (`Tất cả`, `THCS 8`, `THCS 9`, `Lớp 10`, `Lớp 11`, `Lớp 12`; đã bỏ bộ lọc trùng thứ 2 trên Trang chủ). Nếu `lockedGrade !== null`, tự động ẩn nút `Tất cả` và khóa cứng khối lớp được phép.
   - **Danh sách Chuyên đề Trò chơi (`visibleGames`)**: Tự động ẩn các game có `0` câu hỏi ở khối lớp đang chọn, sắp xếp theo tiến trình chương học, hiển thị đơn vị **`{count} câu`** rõ ràng (kèm `Ch. 7: Nhóm Halogen` ở `Lab Nhận biết` khi lọc Lớp 10), và bổ sung **lớp gradient mờ đáy kèm nút `"Cuộn xem thêm ↓"`** (`sidebar-scroll-more`) khi danh sách vượt chiều cao. Mục đang chọn dùng nền `bg-white/15` kèm vạch trái cam 3px (`border-l-[3px] border-[#E84A27]`), không tô cam cả khối.
2. **Top Header Dính (`sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200`)**:
   - **Bên trái**: Nút Hamburger (Mobile), Tiêu đề động kèm số thứ tự (`5. Công thức Lewis & e`) và dòng phụ đề trạng thái lọc khối lớp.
   - **Bên phải (Thanh công cụ toàn cục chuẩn v5.0)**:
     - Pill trạng thái **`👨‍🏫 Chế độ Giáo viên`** (`header-teacher-mode-pill`) và nút **`"Thoát chế độ giáo viên"`** (`exit-teacher-mode-btn`) — **chỉ hiển thị khi `effectiveTeacherMode === true`** (khi thoát sẽ tắt quyền GV, xóa `chemgames_teacher_mode` và gỡ `teacher=1` nhưng giữ nguyên `?grade=...&game=...&tab=...`).
     - Menu dropdown **`Công cụ giáo viên`** (`accessState.isTeacher`): Bật/tắt `Chế độ GV`, `Chốt lỗi (N)` (`SessionRecapModal`), `Xuất phiếu` (`WorksheetPrintModal`), `Copy link giao bài` (popover chọn hạn dùng 2h / 24h / 7 ngày / Vĩnh viễn), và trạng thái phòng đồng bộ P2P.
     - Menu dropdown **`Tra cứu`**: `Bảng tuần hoàn`, `Công cụ Hóa`, `Thư viện 3D (8–12)` (mở đè dạng Modal, **không làm mất tiến độ câu đang làm**).
     - Nhóm luôn hiển thị ngoài menu: Cảnh báo `Có HS giơ tay!`, nút `Bút giảng bài`, huy hiệu Tổng điểm (`text-[#1B263B]`), Chuỗi đúng (`slate` trung tính), Bật/Tắt âm thanh (`Volume2`) và `Đăng xuất`.
3. **Khu vực Chơi Chính (`<main className="flex-1 px-4 sm:px-6 py-3 max-w-7xl w-full mx-auto">`)**:
   - **Main Hub Lộ trình 7 Chương Lớp 10 KNTT (`grade10-kntt-roadmap`)**: Khi ở Trang chủ và lọc `Lớp 10` (không ở chế độ phòng khóa chương `isRoomStudent`), hiển thị lưới **Lộ trình 7 Chương + thẻ Chuyên đề `[CĐ]`** (bấm vào từng thẻ đi thẳng tới game & sub-tab qua `?grade=10&game=...&tab=...`) kèm hàng tách riêng **`Ôn tập nền tảng (Dùng chung 8–12)`** (`grade10-foundation-section`), giữ nguyên **16 trò chơi gốc**.
   - **Thanh Chế độ Chơi (`speedrun-mode-bar`)**: Chuyển đổi tức thời giữa `Luyện tập thường`, `Tốc độ 60s` và `Tốc độ 90s` (sinh mã điểm `SCORE-...` có chữ ký chống gian lận để dán lên BXH lớp).
   - **Thanh HUD Trò chơi (`<GameHUD />` trong `SharedUI.jsx`)**:
     - Khối trái (`bg-[#1B263B] text-white rounded-2xl`): Nhãn Chương/Bài, Tiêu đề (`text-xl font-bold`) và vùng `selector` chứa các nút chuyển Tab con của module.
     - Khối giữa (`bg-white rounded-2xl`): Đồng hồ đếm ngược `useGameTimer` (`font-mono tabular-nums`, có nút Tạm dừng/Đặt lại; tự động ẩn ở các tab thuần Lý thuyết qua `hideTimer={true}`).
     - Khối phải (`bg-white rounded-2xl`): Điểm cục bộ của module màu navy (`text-[#1B263B]`) và chuỗi Streak dùng chip `slate` trung tính.
   - **Cơ chế Chống Cộng Điểm Lặp (`scoredIds` Guard)**: Mỗi game duy trì `Set` các ID đã giải đúng (`scoredIds` / `compareSolvedIds`). Khi người học bấm Kiểm tra lại câu đã làm đúng, hệ thống vẫn báo đúng nhưng **không gọi `onScore` cộng điểm lần thứ hai**.

### 3.2. Cấu trúc Chi tiết 3 Tab của Module 5 (`LewisGame.jsx`)
1. **Tab 1 — `Vẽ e · Lewis · CTCT` (`sectionTab === 'draw' | 'sandbox'`)**:
   - Thanh `SandboxModeBar` (`Card` + `Tabs` `size="md"`, trạng thái chọn màu navy `#1B263B`): Chuyển giữa **Theo bài học KNTT** (60 chất lọc theo 4 nhóm: `LK đơn`, `LK đôi & ba`, `LK cho–nhận`, `LK ion & Muối`) và **Bài tập Tự do (Sandbox)** (nhập công thức bất kỳ như `SO4^2-`, `PCl5`, `SF6`, `XeF4`, `NaCl`, `MgO` kèm bảng tính Điện tích hình thức `FC`), đồng thời chứa `lewis-viewmode-tabs` (`size="md"`) ở `rightSlot`.
   - 3 chế độ hiển thị đồng bộ trên cùng một đồ thị phân tử: `(1) Công thức electron` (chỉ hiện các cặp chấm `••`), `(2) Công thức Lewis` (gạch nối + chấm e tự do), `(3) Công thức cấu tạo CTCT` (ẩn e tự do, giữ gạch nối/mũi tên/tia điện ion ⚡).
   - Lưới công cụ thao tác & chấm e (`lone-electron-tools`) chia 3 cột thoáng chữ (`whitespace-nowrap`), các nút thao tác vô hiệu hóa dùng trạng thái rõ nghĩa (`disabled:bg-slate-100 disabled:text-slate-500 disabled:cursor-not-allowed`), nhóm nút hủy/trợ giúp (`Xóa hết`, `Gợi ý`) gom về phải; cuối trang hiển thị `LewisNotebookCard` (`Card` + `Button` chuẩn `UiKit`, chiều cao `SVG_H = 242` và hàm `getAnionLayout` co giãn khung ngoặc vuông `[...]ⁿ⁻` khít kích thước từng loại anion đơn nguyên tử hay gốc acid).
2. **Tab 2 — `Minh họa & t°s, t°nc` (`BondComparisonPanel.jsx`)**:
   - Chia thành **4 Sub-tab** nội bộ:
     - `1. Nền tảng & 4 loại Liên kết` (`subTab === 'types'`): Chìa khóa Độ âm điện χ & Bán kính r; 4 thẻ SVG phân biệt Ion – CHT – LK Hydrogen – van der Waals; Thẻ cảnh báo Ngoại lệ đồng bộ Tab 3; Thẻ tương tác **4 Kiểu LK Hydrogen trong Dung dịch (`C₂H₅OH + H₂O`)**; Thẻ **Ảnh hưởng van der Waals (Halogen & `Pentane vs Neopentane`)**; Sơ đồ **Phân loại 3 nhóm Độ tan trong nước**; Trọng tâm bẫy Octet/Δχ Click-to-Expand và `PhaseBreakDiagram`.
     - `2. t°nc: Ion & 4 loại lực` (`subTab === 'mgo'`): Thanh bar so sánh trực quan `MgO (2852 °C) ≫ MgF₂ (1263 °C) > NaCl (801 °C) > H₂O (0 °C) > CH₄ (−182 °C)` kết hợp `PhaseBreakDiagram` và giải thích lực hút Coulomb `|q₁·q₂|/r²`.
     - `3. Biểu đồ t°s & Quy trình 4 bước` (`subTab === 'boiling'`): Đồ thị đường SVG cho 5 dãy kinh điển (`HX`, `H₂X`, `Halogen`, `Cùng M`, `Ngoại lệ 25 °C & Dimer CH₃COOH`), bảng Quy trình 4 bước và 5 hộp cảnh báo bẫy thi.
     - `4. Bài tập (M/53)` (`subTab === 'practice'`): 53 câu hỏi chia 4 mức độ (`Chỉ LK Ion`, `CHT, Phân cực & vdW`, `LK Hydrogen`, `Hỗn hợp & Bẫy thi`) gồm dạng Sắp xếp kéo/chọn thẻ và Trắc nghiệm, kèm bảng số liệu thực nghiệm minh chứng sau khi nộp.
3. **Tab 3 — `··· Liên kết Hydrogen` (`HydrogenBondPanel.jsx`)**:
   - **Thư viện 11 bài mẫu chia 3 nhóm**: `1. Liên phân tử` (`H₂O`, `C₂H₅OH`, `C₂H₅OH ··· H₂O`, `CH₃COOH`), `2. Nội phân tử` (`o-nitrophenol`, `salicylic acid`), `3. Ngoại lệ & Đối chứng` (`NH₃`, `HF`, `CH₄`, `H₂S`, `HCl`) kèm 3 nút nạp cảnh (`1 phân tử gốc`, `Khung luyện nối (···)`, `Tải sơ đồ mẫu`).
   - **Bộ trộn Hỗn hợp Chất tự do (`hbond-mixture-bar`)**: Hỗ trợ gõ nhiều chất kèm hệ số (ví dụ `2 H2O + C2H5OH`, `2 H2O + CH3OH`, `2 CH3COOH`) với 2 chế độ `Thả hỗn hợp mới (Xóa bảng cũ)` và `+ Thêm vào bảng hiện tại`.
   - **Thanh công cụ Cụm phân tử (`CanvasClusterActionBar`)** + **Cột công cụ trái** (`Liên kết Hydrogen ···`, `Khoanh vùng ⬚`, `Chọn / Kéo`, `Kéo bảng ✋`, bảng nguyên tử `H, O, N, F, C, S, Cl`, `+1 cặp e ••`, liên kết CHT) + **Khung vẽ SVG trung tâm** + **Thanh điều khiển dưới bảng vẽ** (`Kiểm tra Liên kết H`, `Hoàn tác`, `Xóa chọn`, `Xóa nét ···`, **`Xóa hết`** có `data-testid="hbond-clear-all"` & `aria-label="Xóa hết"` để xóa toàn bộ phân tử, liên kết, vùng chọn/kéo và kết quả kiểm tra về bảng trống, tự động `disabled` khi bảng vẽ đã trống) + **Hộp Hướng dẫn từng bước & Bản chất Hóa học** đồng bộ động theo `activeScene`.

### 3.3. Cấu trúc Tab & Dạng bài của Module 6 (`IntermolecularGame.jsx`) và Luồng Deep-Link
- **2 Tab trên `GameHUD`**:
  1. `Bài tập luyện tập (57)` (`sectionTab === 'practice'`): Lọc theo 4 dạng chuẩn cấu trúc đề thi THPT 2025:
     - `1. Sắp xếp t° sôi / t° nc` (`mode: 'order'` — hiện bảng X-Ray thông số thực nghiệm sau khi nộp, phát hiện lỗi xếp ngược chiều giảm dần).
     - `2. Trắc nghiệm nhiều lựa chọn` (`mode: 'choice'` — xáo trộn phương án tất định theo hash của `item.id` qua `getShuffledChoices`).
     - `3. Trắc nghiệm Đúng / Sai (4 ý)` (`mode: 'true_false'` — chấm từng ý `a, b, c, d`).
     - `4. Trả lời ngắn` (`mode: 'short_answer'` — chuẩn hóa dấu âm Unicode `−`, dấu phẩy thập phân `,` qua `parseShortAnswerNumber`).
  2. `Lý thuyết trực quan` (`sectionTab === 'theory'` — `IntermolecularTheoryPanel`): Thiết kế **Click-to-Expand** gọn gàng gồm Mục 1 (Liên kết Hydrogen: Điều kiện & bẫy `HCl`, Mạng tứ diện `H₂O`, Liên phân tử vs Nội phân tử, 4 kiểu LK H trong dung dịch `C₂H₅OH + H₂O`), Mục 2 (Tương tác van der Waals: Halogen/Khí hiếm, Diện tích tiếp xúc `Pentane vs Neopentane`, 2 bẫy `CCl₄ vs CHCl₃` & `CH₃F vs C₂H₆`), Sơ đồ Phân loại 3 nhóm Độ tan trong nước, `PhaseBreakDiagram` và Thang độ bền 4 loại liên kết.
- **Luồng Điều hướng Chéo (Deep-Link Synchronization)**:
  - **Từ Module 6 → Module 5 Tab 3**: Bấm nút `Thực hành ghép nối C₂H₅OH ··· H₂O ở Module 5 (Tab 3)` (`data-testid="inter-open-etoh-h2o-model-btn"`) → gọi `onOpenHBondModel('hbond_etoh_h2o')` ở `App.jsx` → cập nhật `lewisNavTarget = { tab: 'hbond', presetId: 'hbond_etoh_h2o', ts: Date.now() }` và chuyển `activeGame = 'lewis'`.
  - **Từ Module 5 Tab 2 → Module 5 Tab 3**: Bấm nút `Ghép nối C₂H₅OH ··· H₂O ở Tab 3` (`onOpenHBondTab('hbond_etoh_h2o')`) hoặc `Thực hành trên Tab 3 (···)` ở thẻ Ngoại lệ (`onOpenHBondTab('hbond_nh3')`) → `LewisGame.jsx` chuyển `sectionTab = 'hbond'` và truyền `requestedPreset` xuống `HydrogenBondPanel.jsx`.
  - **Tại `HydrogenBondPanel.jsx`**: Khi nhận `requestedPreset`, component tự động xóa `customSceneMeta`, đồng bộ `groupFilter` + `presetId`, tăng `presetReloadTick` để nạp lại khung vẽ, và bật `showHint = true` để hộp **"Hướng dẫn từng bước"** và **"Bản chất Hóa học"** hiển thị đúng chất vừa chuyển tới.

---

## PHẦN 4. HỆ THỐNG MÀU SẮC, TYPOGRAPHY & QUY ƯỚC TRÌNH BÀY (DESIGN SYSTEM)

### 4.1. Bảng Token Màu Ngữ nghĩa & Giao diện Chung (`src/index.css` & `UiKit.jsx`)
Các biến ngữ nghĩa được khai báo trong `@theme` và `:root` của `src/index.css`:

| Vai trò giao diện | Biến CSS / Mã HEX | Class Tailwind tương ứng | Quy ước sử dụng |
| :--- | :--- | :--- | :--- |
| **Brand Navy (Chủ đạo)** | `--color-brand-navy` (`#1B263B`) | `bg-[#1B263B]`, `text-[#1B263B]` | Thương hiệu, Sidebar trái, khối trái `GameHUD`, tiêu đề, điểm số, trạng thái đang chọn của Tab và bộ lọc. |
| **Sidebar Active Item** | `bg-white/15` + `#E84A27` | `bg-white/15 border-l-[3px] border-[#E84A27]` | Mục đang mở trên Sidebar dùng nền trắng mờ kèm vạch trái cam 3px (không tô cam cả khối); badge đếm bài đồng nhất `bg-white/15 text-slate-200`. |
| **Primary CTA & Focus** | `--color-brand-orange` (`#E84A27`) | `bg-[#E84A27]`, `focus:border-[#E84A27]` | **Chỉ dùng** cho nút hành động chính (`Kiểm tra`, `Vào bài tập`, `Chất tiếp`) và vòng focus `:focus-visible`. Không dùng cho điểm số, tab hay cảnh báo. |
| **Nền tổng thể & Trung tính** | `--color-brand-bg` (`#F4F6F9`) | `bg-[#F4F6F9]`, `slate-*` | Nền trang chính, bề mặt Card (`bg-white border border-slate-200`), chip chuỗi đúng và nút Secondary. Không dùng `text-slate-400` trên nền sáng. |
| **Đúng / Thành công (`ok`)** | `--color-ok` (`#059669`), `--color-ok-bg` (`#ECFDF5`) | `bg-emerald-50 border-emerald-200 text-emerald-800` | Phản hồi trả lời đúng (luôn đi kèm icon kiểm `CheckCircle2`), trạng thái phòng đã kết nối, hoàn thành nhiệm vụ. |
| **Sai / Cảnh báo lỗi (`bad`)** | `--color-bad` (`#DC2626`), `--color-bad-bg` (`#FEF2F2`) | `bg-red-50 border-red-200 text-red-800` | Phản hồi sai quy tắc hóa học (luôn đi kèm icon chéo `XCircle`), thao tác xóa/thoát, chương cần củng cố. |
| **Gợi ý / Giáo viên (`hint`)** | `--color-hint` (`#D97706`), `--color-hint-bg` (`#FFFBEB`) | `bg-amber-50 border-amber-200 text-amber-900`, `bg-amber-400 text-[#1B263B]` | Hộp `Gợi ý`, lưu ý, `Chế độ giáo viên`, `TeacherPanel` và bước đang chọn trên khung Trình chiếu từng bước. |
| **Giới hạn bảng màu UI** | Cấm màu trang trí thừa | Không dùng `indigo, teal, violet, purple, blue, sky, cyan, rose, pink, lime, yellow` ở lớp UI đã chuẩn hóa (`App.jsx`, `SharedUI.jsx`, `LewisGame.jsx`, `CurriculumFilterBar.jsx`, `SandboxModeBar.jsx`, `LewisNotebookCard.jsx`, `UiKit.jsx`, `HybridizationGame.jsx`, `HybridLessonPanel.jsx`, `BalanceGame.jsx`, `RedoxPracticePanel.jsx`, `MetalGame/MetalGame.jsx`) | Giữ nguyên đầy đủ bảng màu chuyên môn trên Canvas/Sơ đồ SVG và `ELEMENT_META` theo Mục 4.2 & 4.3. |

> **Trạng thái chuẩn hóa Design System v5.0:** Đã chuẩn hóa hoàn toàn: `App.jsx`, `SharedUI.jsx`, `UiKit.jsx`, `CurriculumFilterBar.jsx`, `SandboxModeBar.jsx`, `LewisGame.jsx`, `LewisNotebookCard.jsx`, `HybridizationGame.jsx`, `HybridLessonPanel.jsx`, `BalanceGame.jsx`, `RedoxPracticePanel.jsx`, `MetalGame/MetalGame.jsx`. Các game còn lại (`ThermoKineticsGame`, `MoleGame`, `DrillGame`, `IntermolecularGame`, `PeriodicTrendGame`, `OrbitalGame`, `ElectroEqGame`, `BondComparisonPanel`...) đã đồng bộ logic Nộp bài (commit `2e2e5b8`) nhưng chưa rà soát xong Design Tokens v5.0 (vẫn còn `font-extrabold`/`font-black`, `text-[Npx]`, màu trang trí cũ).

### 4.2. Bảng Màu Nhận diện Nguyên tố Hóa học (`ELEMENT_META` — `src/data/constants.js`)
Mọi nguyên tử trên Canvas của Tab 1 (`LewisGame`) và Tab 3 (`HydrogenBondPanel`) **bắt buộc** đọc màu viền/chữ (`hex`) và màu tô nền (`fill`) từ `ELEMENT_META`:

| Nguyên tố | Z | e hóa trị | Viền & Chữ (`hex`) | Nền tròn (`fill`) | Nhóm Tailwind Badge (`bg / border / text`) |
| :--- | :---: | :---: | :--- | :--- | :--- |
| **H** | 1 | 1 | `#64748B` (Slate) | `#F1F5F9` | `bg-slate-100 border-slate-300 text-slate-700` |
| **C** | 6 | 4 | `#78350F` (Amber nâu) | `#FEF3C7` | `bg-amber-50 border-amber-300 text-amber-900` |
| **N** | 7 | 5 | `#2563EB` (Blue) | `#DBEAFE` | `bg-blue-50 border-blue-300 text-blue-600` |
| **O** | 8 | 6 | `#DC2626` (Red) | `#FEE2E2` | `bg-red-50 border-red-300 text-red-600` |
| **F** | 9 | 7 | `#0D9488` (Teal) | `#CCFBF1` | `bg-teal-50 border-teal-300 text-teal-700` |
| **Na / K** | 11 / 19 | 1 | `#7C3AED` / `#6D28D9` | `#EDE9FE` / `#F3E8FF` | `bg-violet-50` / `bg-purple-50` |
| **Mg / Ca** | 12 / 20 | 2 | `#BE185D` / `#DB2777` | `#FCE7F3` | `bg-pink-50` / `bg-rose-50` |
| **Al** | 13 | 3 | `#0891B2` (Cyan) | `#CFFAFE` | `bg-cyan-50 border-cyan-300 text-cyan-700` |
| **P / Br** | 15 / 35 | 5 / 7 | `#EA580C` / `#9A3412` | `#FFEDD5` | `bg-orange-50 border-orange-300` |
| **S** | 16 | 6 | `#D97706` (Yellow đậm) | `#FEF9C3` | `bg-yellow-50 border-yellow-400 text-yellow-700` |
| **Cl** | 17 | 7 | `#16A34A` (Green) | `#DCFCE7` | `bg-green-50 border-green-300 text-green-600` |
| **I** | 53 | 7 | `#4F46E5` (Indigo) | `#E0E7FF` | `bg-indigo-50 border-indigo-300 text-indigo-700` |

### 4.3. Quy ước Trình bày Liên kết, Cặp Electron & Nhãn Phân cực trên SVG
1. **Liên kết Cộng hóa trị (`single`, `double`, `triple`)**: Nét liền màu `#1B263B` (`strokeWidth: 2.5–3.3`, `strokeLinecap="round"`), chuyển sang `#E84A27` khi đang được chọn.
2. **Liên kết Cho–nhận (`dative`)**: Nét liền màu xanh dương `#2563EB` có đầu mũi tên `markerEnd` hướng từ nguyên tử cho cặp e sang nguyên tử nhận orbital trống.
3. **Liên kết Ion (`ionic` — `⚡`)**: Vẽ bằng **2 đường tia điện zíc-zắc tĩnh điện đan xen** kèm nhãn điện tích ion `+` / `−` — **tuyệt đối KHÔNG vẽ liên kết ion bằng nét đứt** để học sinh không bao giờ nhầm với liên kết hydrogen!
4. **Liên kết Hydrogen (`hbond` — `···`)**: Vẽ bằng đường chấm tròn nổi bật màu hồng đỏ `#E11D48` (`strokeDasharray="1 7.5"`, `strokeLinecap="round"`, `strokeWidth: 3.8`) nối từ tâm `H(δ⁺)` thẳng vào đúng vị trí thùy cặp electron tự do (`••`) trên `F, O, N`, kèm hào quang tĩnh điện mờ khi bật `showElectrostatic`.
5. **Thùy Cặp Electron Tự do (`lone-pair-lobe`)**: Trên `F, O, N`, mỗi cặp e riêng (`••`) có vầng ellipse định hướng ra xa các liên kết cộng hóa trị:
   - Khi còn trống (sẵn sàng nhận LK H): nền `#ECFEFF`, viền nét đứt `#0891B2`.
   - Khi đã tham gia nhận LK H: chuyển sang nền hồng `#FCE7F3`, viền liền `#E11D48`.
6. **Nhãn Phân cực Từng phần (`δ⁺` / `δ⁻`)**:
   - **`δ⁺` (trên H linh động)**: Nền xanh nhạt `#DBEAFE`, viền `#2563EB`, chữ `#1D4ED8`.
   - **`δ⁻` (trên F, O, N giàu e)**: Nền hồng nhạt `#FFE4E6`, viền `#E11D48`, chữ `#BE123C`.
7. **Quy ước Tách Quỹ đạo Chấm Electron Tự do và Badge Vệ tinh trên Tab Lewis (`LEWIS_ATOM_GEOMETRY` & `computeNodeOverlayLayout` — `src/components/games/LewisGame.jsx`)**:
   - Quanh mỗi nút nguyên tử tâm `(x, y)`, bán kính `R = 20`:
     - **Vòng trong — Chấm electron tự do (`lewis-lone-dot`)**: Nằm sát viền nguyên tử tại bán kính quỹ đạo `r = 26.2` (`R + 6.2`; cặp đôi lệch vuông góc `±4.0` có tâm cách tâm nguyên tử `≈ 26.5` = `R + 6.5`, bán kính chấm `3.1–3.3`), thuộc dải `R + 6 .. R + 8`.
     - **Vòng ngoài — 3 Badge vệ tinh (`pointer-events-none`)**: Đẩy hẳn ra ngoài vòng electron tự do với độ lệch `(±dx, ±dy) = (±31.0, ±31.0)` (khoảng cách tâm badge tới tâm nguyên tử `≈ 43.8 px`, hoàn toàn tách khỏi quỹ đạo chấm e tự do ở mọi góc xoay `0°–360°`), mỗi loại cố định một góc riêng:
       - **Góc trên-phải (`+dx, -dy`)**: Badge điện tích ion trên nguyên tử trần (`lewis-charge-badge`, `r = 13.2`, chữ `fontSize="16"` `fontWeight="800"`: `+`, `–`, `2+`, `2–`, `3+`, `3–`). Riêng khi bật ngoặc vuông `[ ]` (cả `ionGroups` cụm đa nguyên tử lẫn `[ ] Bọc 1 NT`), hiển thị trực tiếp **`<text fontSize="21–22" fontWeight="800">` có viền trắng `paintOrder="stroke"`** ở góc trên-phải bên ngoài ngoặc `]`, **không dùng chấm tròn đen nhỏ**.
       - **Góc dưới-phải (`+dx, +dy`)**: Pill hạn mức gọn (`lewis-quota-pill`, `17 × 13`, `rx = 6.5`: `✓`, số LK còn lại, `⚡`).
       - **Góc trên-trái (`-dx, -dy`)**: Badge Điện tích hình thức (`lewis-fc-badge`, `r = 10.4`, chữ `fontSize="11.5"` `fontWeight="700"`: `FC`).
   - **Nhãn cực `+` / `−` trên tia liên kết ion (`renderIonicSpark`)**: Lùi dọc theo thân tia điện (`≥ 37%` chiều dài cạnh, cách tâm nguyên tử `≥ 40 px` với cạnh chuẩn) và tự chọn phía vuông góc xa các badge vệ tinh nhất để không bao giờ đè lên chấm electron tự do hay badge điện tích/hạn mức.
   - **Thanh thống kê góc trên-phải (`lewis-canvas-stats`)**: Giới hạn bề rộng hợp lý (`left-2.5 right-2.5 xl:left-auto xl:max-w-[74%] flex-wrap justify-end`) để tự xuống dòng gọn trên màn hình laptop 13–14 inch mà không cắt chữ hay chạm chú thích góc trên-trái.

### 4.4. Typography, Spacing, `UiKit.jsx` & Nguyên tắc Tách Data khỏi Theme
- **Font chữ Offline**: Gói `@fontsource-variable/inter` được import trực tiếp trong `src/main.jsx` (`"Inter Variable", Inter, system-ui, ...`), hoạt động hoàn toàn offline kèm đầy đủ subset tiếng Việt (không phụ thuộc CDN ngoài). Công thức hóa học, mã phòng 6 ký tự và bảng số liệu dùng `font-mono` kết hợp `tabular-nums`.
- **Thang Cỡ chữ & Độ đậm chuẩn v5.0**:
  - Chỉ sử dụng **4 nhóm cỡ chữ tối thiểu 12px**: `text-xs` (12px), `text-sm` (14px), `text-base` (16px), và `text-xl` / `text-2xl` cho tiêu đề; **cấm `text-[Npx]`**.
  - Chỉ sử dụng **3 mức độ đậm**: `font-normal`, `font-semibold`, `font-bold`; **cấm `font-extrabold` và `font-black`** trên các thành phần UI đã chuẩn hóa; hạn chế `uppercase tracking-wider` và không dùng `text-slate-400` trên nền sáng.
- **Khung, Bo góc & Bộ thành phần `src/components/shared/UiKit.jsx`**:
  - Card dùng `rounded-2xl border border-slate-200` (không dùng `border-2`), nút và ô nhập dùng `rounded-xl`, chip/badge dùng `rounded-lg`, không dùng gradient nền trên nút hay thanh công cụ.
  - Không dùng emoji trang trí trên nút và tiêu đề (thay bằng SVG từ `src/components/Icons.jsx`), chỉ giữ các ký hiệu chuyên môn Hóa học (`···`, `⚡`, `δ⁺/δ⁻`, `σ`, `π`, `→`).
  - Tái sử dụng `Button` (`primary` / `secondary` / `navy` / `ghost` / `amber`), `Chip`, `Tabs`, `Card` và `Menu` (dropdown đóng bằng `Esc` hoặc click ra ngoài, đầy đủ `aria-haspopup="menu"` và `aria-expanded`) từ `UiKit.jsx`.
- **Quy tắc Tách Data và Presentation (BẮT BUỘC — kiểm tra bởi unit test)**:
  - Các file dữ liệu Hóa học thuần trong `src/data/` (`hydrogenBondData.js`, `intermolecularData.js`, phần câu hỏi/bảng số liệu của `bondComparisonData.js`...) **tuyệt đối KHÔNG chứa chuỗi LaTeX (`$...$`, `\frac`, `\rightarrow`) và KHÔNG trộn mã màu `#HEX` hay class Tailwind**. Nếu cần cấu hình màu biểu đồ, đặt tách biệt trong object theme riêng (như `BOND_COMPARISON_THEME`).

---

## PHẦN 5. CƠ CHẾ TƯƠNG TÁC CANVAS & CÁC QUY TẮC HÓA HỌC BẮT BUỘC (CORE ENGINE & CONSTRAINTS)

> **CẢNH BÁO QUAN TRỌNG:** Các cơ chế dưới đây là "ràng buộc bất khả xâm phạm" đã được kiểm chứng bằng unit test. Mọi chỉnh sửa trong tương lai tuyệt đối không được làm thoái hóa (regress) các hành vi này.

### 5.1. Cơ chế Pan & Zoom Chuẩn Touchpad / Chuột trên `ZoomableSvg.jsx`
File: `src/components/shared/ZoomableSvg.jsx` (`useSvgZoomPan`, `MIN_SVG_ZOOM = 0.5`, `MAX_SVG_ZOOM = 2.5`)
1. **Mặc định Vuốt 2 ngón Touchpad hoặc Lăn chuột (`!e.ctrlKey && !e.metaKey`) = PAN (Kéo vùng nhìn)**:
   - Dịch chuyển `panX`, `panY` theo `e.deltaX` và `e.deltaY` (hỗ trợ `Shift + lăn chuột` để kéo ngang trên chuột rời). **Tuyệt đối không tự động Zoom khi lăn chuột thông thường** để tránh làm trôi mất phân tử khi học sinh dùng laptop touchpad.
2. **Chỉ kích hoạt ZOOM khi giữ `Ctrl` / `Cmd` + cuộn chuột HOẶC chụm/mở 2 ngón Pinch-to-Zoom (`e.ctrlKey === true`)**:
   - Neo điểm phóng to/thu nhỏ đúng tại vị trí con trỏ chuột (`anchorWorldX`, `anchorWorldY`) để hình không bị nhảy lệch tâm.
3. **Đầy đủ 4 cách Pan bổ trợ**: Công cụ Bàn tay (`tool === 'pan'`), giữ phím `Space + Kéo chuột` (`spacePressed`), nhấn giữ chuột giữa (`e.button === 1`), hoặc kéo trên nền lưới trống của Canvas.
4. **Quy đổi tọa độ Vector chính xác**: Mọi thao tác đặt nguyên tử, kéo dây liên kết hoặc khoanh vùng Marquee đều phải đi qua `zoomPan.toWorldPoint(clientX, clientY)` (sử dụng ma trận nghịch đảo `svgEl.getScreenCTM().inverse()`).

### 5.2. Cơ chế Biến đổi Cụm Phân tử trên `CanvasClusterTransformLayer.jsx`
File: `src/components/games/CanvasClusterTransformLayer.jsx` + hàm hình học trong `src/data/hydrogenBondData.js`
1. **Khoanh vùng & Chọn thông minh**:
   - Kéo khung chữ nhật `marquee` (hoặc giữ `Shift + kéo chuột`) chọn nhiều nguyên tử cùng lúc.
   - Bấm đơn vào 1 nguyên tử khi đang bật `Khoanh vùng (⬚)` sẽ tự động duyệt BFS qua các cạnh cộng hóa trị (`findConnectedMoleculeIds`) để chọn trọn vẹn cả phân tử đó.
2. **Nhân bản & Phím tắt (`Ctrl+C`, `Ctrl+V`, `Ctrl+D`, `Delete`, `Esc`)**:
   - Khi nhân bản (`extractClusterSnapshot` → `instantiateClusterSnapshot`), toàn bộ nguyên tử được cấp ID mới và chỉ giữ lại các liên kết nội bộ bên trong cụm, dịch tọa độ theo bậc thang để không đè khít lên phân tử gốc.
3. **Xoay `0°–360°` & Lật Ngang/Dọc KHÔNG BAO GIỜ LẬT NGƯỢC CHỮ**:
   - `rotateNodesAroundCenter` và `flipNodesAcrossAxis` **chỉ biến đổi tọa độ tâm `(x, y)` của từng nguyên tử** quanh tâm khung bao `boundingBox`, **tuyệt đối KHÔNG dùng thuộc tính CSS/SVG `transform="scale(-1, 1)"` hay `rotate(...)` lên thẻ `<text>`**. Nhờ đó ký hiệu nguyên tố (`H`, `O`, `N`, `Cl`...) luôn đứng thẳng, dễ đọc ở mọi góc xoay.

### 5.3. Bộ Luật Hóa học Cốt lõi của Tab 3 (`validateHydrogenBond` — `src/data/hydrogenBondData.js`)
Mỗi khi người dùng kéo nối (Smart Snap) hoặc bấm kiểm tra liên kết hydrogen (`···`), hàm `validateHydrogenBond(nodeA, nodeB, nodes, edges)` thực thi tuần tự 8 chốt chặn Hóa học:
1. **Đúng cặp bản chất `H ↔ {F, O, N}`**: Chặn nối `H···H` hoặc nối trực tiếp hai nguyên tử âm điện `O···O`, `N···O`.
2. **Điều kiện `H(δ⁺)` linh động (`getHydrogenDonorInfo`)**: `H` bắt buộc đang liên kết cộng hóa trị trực tiếp với `F`, `O` hoặc `N`. Nếu `H` gắn với `C` (`CH₄`, gốc `–C₂H₅` của ethanol, gốc `–CH₃` của acetic acid, `CH₃OCH₃`, `CH₃F`), `S` (`H₂S`) hay `Cl/Br/I` (`HCl`), hệ thống từ chối kèm giải thích độ âm điện / bán kính nguyên tử tương ứng.
3. **Không nối vào chính nguyên tử chủ**: Chặn nối `H` quay ngược vào chính nguyên tử `F/O/N` đang liên kết cộng hóa trị với nó.
4. **Điều kiện nguyên tử nhận `{F, O, N}`**: Chặn nhận liên kết H trên `Cl, S, Br, I` (chu kỳ 3+ bán kính lớn, mật độ điện tích âm loãng) và `C`.
5. **Giới hạn hóa trị liên kết H trên mỗi `H(δ⁺)`**: Mỗi nguyên tử `H(δ⁺)` chỉ tham gia tối đa **1** liên kết hydrogen điển hình.
6. **Điều kiện Nội phân tử (Intramolecular)**: Nếu 2 nguyên tử thuộc cùng 1 phân tử (`Number.isFinite(covDist)`), bắt buộc khoảng cách mạch cộng hóa trị `covDist >= 4` (tạo vòng chelate 5–6 cạnh bền như *o*-nitrophenol, salicylic acid, ethylene glycol) và khoảng cách hình học không quá xa (`geomDist <= 215`, loại đồng phân *meta*/*para*).
7. **Giới hạn Cặp Electron Tự do Còn trống (`getAcceptorLonePairInfo`)**: Số liên kết H nhận vào một nguyên tử `F, O, N` không bao giờ vượt quá số cặp electron riêng thực tế của nó (ví dụ `N` trong `NH₃` chỉ có **1 cặp e riêng** → nhận tối đa 1 LK H; `O` trong `H₂O` có **2 cặp e riêng** → nhận tối đa 2 LK H).
8. **Chặn Khép Vòng Đôi 2 Liên kết Hydrogen trên Cùng Cặp Phân tử `sp³` (`SP3_RING_STRAIN_MSG`)**:
   - Giữa **2 phân tử bất kỳ** chỉ được phép tạo **tối đa 1 liên kết hydrogen** (mở rộng dạng chuỗi zig-zag hoặc mạng lưới không gian sang phân tử thứ 3, thứ 4), **NGOẠI TRỪ** trường hợp **cả hai phân tử đều tương tác qua nhóm chức carboxylic acid (`–COOH`: `O=C–O–H` nhận diện bằng `getCarboxylicAcidAtomIds`)** như `CH₃COOH`, `HCOOH` mới được phép tạo **dimer vòng đôi 8 cạnh** (tối đa 2 LK H).
   - Nếu cố nối liên kết H thứ 2 khép vòng giữa hai phân tử `sp³` (như `CH₃OH + H₂O`, `2 H₂O`, `C₂H₅OH + H₂O`, `NH₃`, `HF`), hệ thống bắt buộc từ chối với thông báo chuẩn:  
     > *"Hai phân tử có nguyên tử O/N lai hóa sp³ không thể tự khép vòng 2 liên kết hydrogen với nhau do sức căng góc liên kết lớn — hãy nối sang một phân tử thứ 3 để mở rộng mạng lưới!"*

### 5.4. Các Quy chuẩn Kiến thức Hóa học 10 KNTT Không Được Sai Lệch
1. **Chống học rập khuôn về trạng thái ở 25 °C**: Có liên kết hydrogen làm `t°s` cao bất thường so với chất cùng nhóm, nhưng **KHÔNG mặc định là chất lỏng ở 25 °C**: `NH₃` (`t°s = −33,3 °C`) và `HF` (`t°s = +19,5 °C`) vẫn ở **thể khí ở 25 °C**! Ngược lại `Br₂` (`+59,2 °C`, lỏng) và `I₂` (`+185,5 °C`, rắn) không có LK H nhưng `M` và số e lớn nên lực van der Waals mạnh.
2. **Độ bền 4 kiểu Liên kết Hydrogen trong dung dịch**:
   - **Dung dịch `C₂H₅OH + H₂O`**: Gồm 4 kiểu (2 cùng loại + 2 khác loại). **Bền nhất**: `O(ethanol) ··· H(nước)` (gốc `–C₂H₅` đẩy e `+I` làm `O` của rượu giàu `δ⁻` nhất, ghép với `H` của nước phân cực `δ⁺` mạnh nhất). **Kém bền nhất**: `O(ethanol) ··· H(ethanol)` (do `H` nhóm `–OH` của rượu kém linh động hơn `H` của nước và 2 gốc `–C₂H₅` cồng kềnh gây cản trở không gian).
   - **Dung dịch `NH₃ + H₂O`**: Gồm 4 kiểu; **Bền nhất** là `O–H(nước) ··· N(NH₃)`.
3. **Bẫy Nhiệt độ Nóng chảy vs Nhiệt độ Sôi dãy `HX` & Nhóm VA**:
   - Nhiệt độ sôi `HX`: `HCl (−85,1 °C) < HBr (−66,8 °C) < HI (−35,4 °C) ≪ HF (+19,5 °C)`.
   - Nhiệt độ **nóng chảy** `HX` (đảo vị trí `HF` và `HI`): `HCl (−114,8 °C) < HBr (−88,5 °C) < HF (−83,1 °C) < HI (−50,8 °C)`.
   - Nhóm VA: Khi ra bài kiểm tra quy luật LK H thắng vdW đơn điệu thì dùng bộ 3 chất `PH₃ (−87,7 °C) < AsH₃ (−62,5 °C) ≪ NH₃ (−33,3 °C)`; khi hỏi bẫy thực nghiệm 4 chất mới đưa `SbH₃ (−17,0 °C) > NH₃`.
4. **Quy tắc Độ tan trong nước ("Giống nhau thì hòa tan nhau")**:
   - Khi đếm chất tan tốt trong nước, phải tính **cả 2 nhóm**: **(Nhóm 1)** chất tạo LK H với nước (`CH₃OH, C₂H₅OH, CH₃COOH, NH₃, HF` — lưu ý alcohol mạch dài từ `C₅H₁₁OH` trở đi ít tan do gốc kị nước lớn; ether `CH₃OCH₃` không tự tạo LK H nhưng nguyên tử `O` còn cặp e riêng nhận được LK H từ `H₂O` nên tan một phần) **VÀ (Nhóm 2)** chất phân cực mạnh bị điện li hoàn toàn ra ion trong nước (`HCl, HBr, HI`). Loại **(Nhóm 3)** các phân tử không phân cực (`CH₄, C₂H₆, N₂, O₂, H₂, C₆H₆, I₂` — riêng `I₂` tan tốt trong dung môi không cực như `CCl₄`, `hexane`/xăng).

### 5.5. Luồng Nộp bài & Ổn định State (Submit Flow & State Stability)
1. **Ổn định tham chiếu dữ liệu (`filterKey` & `filteredByGame`)**:
   - Trong `src/App.jsx`, `filteredByGame` **phải giữ nguyên tham chiếu mảng** khi không bật chế độ ôn câu sai (chỉ phụ thuộc `activeWrongFilterKey` / `activeWrongIdSet` khi `wrongReviewMode === true`). `handleScore` bọc `try/catch`, ép kiểu `pts`/`ok`/`meta` an toàn và dùng `streakRef`, để `onScore` không bao giờ ném lỗi làm ngắt `handleCheck`/`handleSubmit` của game con.
   - Tại các game con, `useEffect` reset state (`idx`, `submitState`, `feedback`...) **chỉ được phụ thuộc vào `filterKey`** (chuỗi ghép các ID câu hỏi, kèm bộ lọc chế độ/chủ đề/độ khó nếu có), **tuyệt đối không phụ thuộc trực tiếp vào tham chiếu mảng `items`/`filteredItems`**. Lý do: `onScore` cập nhật `studentProgress` có thể làm tạo mảng mới và xóa trắng kết quả Đúng/Sai ngay khi vừa bấm nộp.
2. **Quy tắc UX nút "Nộp bài" / "Kiểm tra"**:
   - Luôn hiển thị rõ nút "Nộp bài" ở mọi dạng bài (kể cả trắc nghiệm: chọn phương án trước, nộp sau).
   - Chưa chọn đáp án hoặc chưa chọn đủ thứ tự: không được im lặng, bắt buộc hiện thông báo nhắc màu hổ phách (`amber`).
   - Đã nộp bài: hiển thị rõ `✓ Đúng` / `✗ Sai`, tô xanh (`emerald`) / đỏ (`red`) đáp án và mở khung **Giải thích**.
   - Ẩn dòng `item.title` lộ thứ tự đáp án ở Dạng 1 (`IntermolecularGame`) và `PeriodicTrendGame` trước khi học sinh nộp bài.
3. **Kiểm thử bắt buộc**: Mọi thay đổi luồng nộp bài phải có test click thật trong `src/__tests__/submitFlowInteraction.test.jsx` (đầu file `// @vitest-environment jsdom`, mount trong parent có state và clone `items` mỗi lần `onScore`).

### 5.6. Đồng bộ Điện tích & Electron Tự do theo Tia Ion Thực tế (`applyIonicAutoCharge` — `LewisGame.jsx`)
1. **Tính bậc điện tích động theo số tia ion đang nối**:
   - Khi `Auto e tự do` bật, `applyIonicAutoCharge(nodes, edges, ctx)` tính lại trên mỗi lần `nodes`/`edges` thay đổi:
     - **Kim loại tạo ion (`ATOM_LIMITS[el].ionicMetal`)**: Điện tích dương tự động bằng tổng độ lớn điện tích âm của các anion đang nối trực tiếp qua cạnh `ionic`, giới hạn tối đa theo `ATOM_LIMITS[el].ionCharge` (ví dụ `Mg` tối đa `+2`: nối 1 `F` → `'+1'` còn `1e` tự do; nối 2 `F` → `'+2'` còn `0e`; nối 1 `O²⁻`/`S²⁻` → `'+2'` còn `0e`; `Al` tối đa `+3` tăng/giảm tuần tự `+1 ↔ +2 ↔ +3`).
     - **Phi kim đầu bên kia tia ion**: Gán điện tích anion mặc định (`'-1'`, `'-2'`, `'-3'`, hoặc `'-1'` cho đầu `O` nối đơn của gốc muối) kèm cờ `chargeAuto: true`.
     - **Khi xóa bớt hoặc xóa hết tia ion**: Kim loại tự động hạ bậc điện tích và hoàn trả tương ứng electron tự do; khi `ionicCount === 0` trên bất kỳ nguyên tử nào có `chargeAuto === true`, hệ thống xóa sạch `charge = ''` và gỡ cờ `chargeAuto` (kể cả khi người dùng tắt `Auto e` sau đó cũng không bị kẹt điện tích tự động).
     - **Bảo toàn điện tích thủ công**: Tuyệt đối không ghi đè hoặc tự xóa `charge` do người dùng tự tay gắn qua thanh `CHARGE_CHIPS` (không có `chargeAuto: true`).
2. **Khóa hạn mức tia điện ion tối đa trên kim loại (`validateBondQuota`)**:
   - Không cho phép vẽ vượt quá tổng hóa trị ion tối đa của kim loại (ví dụ `Na`/`K` tối đa 1 tia; `Mg`/`Ca` tối đa 2 tia đơn trị hoặc 1 tia hóa trị II; `Al` tối đa 3 tia đơn trị).
3. **Chống tự lộ đáp án khi chuyển chế độ biểu diễn muối có oxygen (`saltMode`: `ion` ↔ `ctct_dative`)**:
   - Trên 10 muối có oxygen (`NaNO₃`, `Mg(NO₃)₂`, `Na₂SO₄`, `MgSO₄`, `Al₂(SO₄)₃`, `Na₃PO₄`, `Na₂CO₃`, `CaCO₃`, `NaClO`, `Na₂O₂`), khi chuyển qua lại giữa hai tab `'Bản chất Ion (⚡)'` (`ion`) và `'CTCT Octet quy ước'` (`ctct_dative`), hệ thống **tuyệt đối không** gọi `mol.sample(nextMode)` để điền sẵn cạnh đáp án mà luôn reset bảng vẽ về các nguyên tử rời rạc trung hòa (`edges = []`, xóa điện tích và phản hồi cũ).
   - Cấu trúc đáp án mẫu (`mol.sample(saltMode)`) **chỉ** được nạp lên bảng vẽ khi đang bật `Chế độ Giáo viên` (`teacherMode === true`) **và** người dùng chủ động nhấn nút **"Đáp án mẫu"** (`data-testid="lewis-solve-btn"`).
---

## PHẦN 6. HƯỚNG DẪN MỞ RỘNG & CHECKLIST KHI AI KHÁC CHỈNH SỬA (GUIDELINES FOR FUTURE AI)

### 6.1. Quy trình Thêm Câu hỏi Mới (Chống Trùng lặp & Đúng Chuẩn KNTT)
1. **Bước 1 — Quét chống trùng lặp (Deduplication Check)**:
   - Trước khi thêm bất kỳ câu hỏi nào vào `bondComparisonData.js`, `intermolecularData.js`, `grade10.js`..., phải tìm kiếm theo **cặp chất / dãy chất cốt lõi** (không chỉ tìm trùng câu chữ). Nếu ý hỏi đã tồn tại, chỉ nâng cấp/chuẩn hóa câu hiện có, tuyệt đối không sinh câu lặp đề.
   - Đảm bảo `id` của câu hỏi là **duy nhất trên toàn bộ `ALL_DATA`** (được kiểm tra tự động bởi `knttMisconceptionsAndExpiry.test.js` và `curriculumFilter.test.js`).
2. **Bước 2 — Đầy đủ Trường Metadata Bắt buộc**:
   ```js
   {
     id: 'inter_mc_21',               // ID duy nhất toàn hệ thống
     gameId: 'intermolecular',        // Khớp với GAMES[].id trong constants.js
     mode: 'choice',                  // 'order' | 'choice' | 'true_false' | 'short_answer'
     grade: 10,                       // 8 | 9 | 10 | 11 | 12
     chapterId: 'k10_c3',             // Khớp CURRICULUM_TREE trong curriculumKNTT.js
     lesson: 'k10_b11',               // Mã bài học hợp lệ trong curriculumKNTT.js
     difficulty: 3,                   // Số nguyên 1..5
     title: 'Tiêu đề ngắn gọn hiển thị trong TeacherPanel',
     question: 'Nội dung câu hỏi dùng 100% ký tự Unicode (H₂O, Δχ, °C, −33,3 °C)...',
     options: ['Đáp án đúng ở vị trí 0 (UI tự xáo trộn theo hash ID)', 'Nhiễu 1', 'Nhiễu 2', 'Nhiễu 3'],
     ans: 0,
     stepByStepHint: ['Bước gợi ý tư duy 1...', 'Bước gợi ý tư duy 2...'],
     coreExplanation: 'Giải thích bản chất hóa học ngắn gọn, súc tích.',
     misconception: 'Chỉ rõ bẫy sai lầm phổ biến của học sinh khi chọn nhầm.',
   }
   ```
   *(Lưu ý: Nếu thêm câu vào `PRACTICE_QUESTIONS` trong `src/data/bondComparisonData.js`, nhớ cập nhật con số tổng trong `PRACTICE_LEVELS[0].shortNote` và `detailNote`).*

### 6.2. Quy trình Thêm Chất Mới vào Module 5 (Tab 1 Lewis hoặc Tab 3 Liên kết Hydrogen)
- **Với Tab 1 (`src/data/lewisData.js`)**: Khai báo `id`, `formula` (Unicode), `name` (IUPAC GDPT 2018), `grade: 10`, `chapterId: 'k10_c3'`, `lesson`, `bondGroup` (`'single' | 'multiple' | 'dative' | 'ionic'`), hàm `sample()` trả về `{ nodes, edges }` chuẩn hóa trị/Octet và kiểm chứng qua `lewisData.test.js`.
- **Với Tab 3 (`src/data/hydrogenBondData.js`)**:
  - Nếu bổ sung mẫu nhóm chức hữu cơ cho Bộ trộn Hỗn hợp tự do, thêm nhánh vào `buildCuratedFunctionalTemplate(normKey)` (tâm quanh `(0, 0)`, điền đúng liên kết CHT; `buildSingleMoleculeForHBond` sẽ tự động tính `loneE` hiệu dụng qua `getEffectiveLoneElectrons`).
  - Mọi sơ đồ `sample()` của chất `sp³` bắt buộc xếp dạng chuỗi/mạng mở (tối đa 1 cạnh `'hbond'` giữa mỗi cặp phân tử), kiểm chứng bằng `validate(sample.nodes, sample.edges).ok === true`.

### 6.3. Quy trình Thêm một Module Game Hoàn toàn Mới
1. Khai báo metadata game trong `GAMES` (`src/data/constants.js`) kèm icon từ `src/components/Icons.jsx` và mảng `grades`.
2. Tạo file dữ liệu thuần trong `src/data/<tenGame>Data.js`, export qua `src/data/index.js` và nối vào mảng `ALL_DATA`.
3. Tạo component trong `src/components/games/<TenGame>.jsx`:
   - Sử dụng `useCurriculumFilter(items, { gradeFilter })`, `<GameHUD />`, `<TeacherPanel />`, `<QuickCustomQuestionBar />` và `Set` `scoredIds` chống cộng điểm lặp.
   - Lazy-load component bằng `React.lazy(...)` ở đầu `src/App.jsx` và render bên trong `<ErrorBoundary><Suspense>` theo `activeGame === '<gameId>'`.
4. Kiểm tra hàm `formatWorksheetQuestion` trong `src/components/WorksheetPrintModal.jsx` và `extractStepByStepReveal` trong `src/utils/chem3dEngine.js` để đảm bảo tính năng **In phiếu A4** và **Trình chiếu 3 bước** hỗ trợ trọn vẹn dạng câu hỏi của game mới.
5. Cập nhật đồng bộ số lượng trò chơi trong `HDSD.md` và `src/components/UserGuideModal.jsx`.

### 6.4. Checklist Bắt buộc Trước Khi Kết thúc Bất kỳ Phiên Chỉnh sửa Nào
- [ ] **0 LaTeX & 0 HEX trong Data**: Không có `$...$`, `\frac`, `\rightarrow` trên toàn bộ app; không có mã màu `#HEX` hay class CSS lọt vào dữ liệu Hóa học thuần.
- [ ] **Không trùng ID & Không lặp ý hỏi**: Mọi `id` trong `ALL_DATA` và `PRACTICE_QUESTIONS` là duy nhất.
- [ ] **Đồng bộ State khi Deep-link**: Mọi nút chuyển nhanh giữa các Module / Tab đều cập nhật đồng bộ cả hình vẽ trên Canvas lẫn hộp `"Hướng dẫn từng bước"` và `"Bản chất Hóa học"`.
- [ ] **Chống lộ đáp án ở Chế độ Học sinh**: Khi `teacherMode === false` và học sinh chưa nộp bài, bảng đáp án/X-Ray và nút giải nhanh của GV tuyệt đối không xuất hiện trong DOM.
- [ ] **Vượt qua 100% Kiểm thử & Build**:
  ```bash
  npx vitest run --no-isolate
  npm run build
  ```
  Cả hai lệnh phải kết thúc với `exit code 0` trước khi bàn giao.

---

## PHẦN 7. CHỦ ĐỀ 3 CƠ BẢN HK1 — KIẾN TRÚC TAB, HDSD & BẢNG TRA CỨU CHUẨN (MỤC 5, MỤC 6, MỤC 8)

### 7.1. Nhật ký nâng cấp kiến trúc & Danh sách file mới / đã sửa

| Module | File thêm mới | File cập nhật | Nội dung trọng tâm |
| :--- | :--- | :--- | :--- |
| **Mục 5 (`LewisGame`)** | `src/data/lewisPolarityData.js`<br/>`src/components/games/LewisPolarityPanel.jsx` | `src/data/lewisData.js`<br/>`src/components/games/LewisNotebookCard.jsx`<br/>`src/components/games/LewisGame.jsx`<br/>`src/data/hydrogenBondData.js`<br/>`src/components/games/HydrogenBondPanel.jsx` | • Tab 1: Bổ sung `NaOH`, `NH₄Cl`, `CaF₂`, ghi chú cộng hóa trị `N = 4` trên `HNO₃`; nút toggle **`🧲 Lực kéo co nội phân tử`** vẽ trực tiếp **Vector tổng hợp lực `F_tổng`** & đường nét đứt hình bình hành (hoặc huy hiệu `ΣF = 0`), hỗ trợ xem đơn chất, so sánh cặp, **3 nhóm so sánh 3–4 chất** (`CH₄ · NH₃ · HCl · H₂O` tăng dần `Δχ`), Modal phóng to (`85%–160%`) và **tự bung Full-width + gập gọn bảng vẽ nháp**.<br/>• Tab 3: Bổ sung `CH₃F`, `PH₃`, **8 cặp so sánh song song** (thêm `H₂O vs HF` & `H₂O vs NH₃`), **☁ Đám mây Electron (MEP)** có viền nét đứt mờ cùng màu và nút lọc độc lập **`🧲 Lực kéo co (hút/đẩy e): TẮT / BẬT`** (mặc định TẮT ở bảng tự do, tự bật khi bấm cặp so sánh). |
| **Mục 6 (`IntermolecularGame`)** | `src/data/intermolecularArenaData.js`<br/>`src/components/games/IntermolecularArenaPanel.jsx`<br/>`src/components/games/HBondFilterGridPanel.jsx`<br/>`src/data/hk1BasicCh3Data.js` (phần Mục 6)<br/>`src/components/games/BondCrystalPracticePanel.jsx` | `src/data/intermolecularData.js`<br/>`src/components/games/IntermolecularTheorySvgs.jsx`<br/>`src/components/games/IntermolecularGame.jsx` | • Tab 1 **Lý thuyết trực quan**: Sửa đúng `CCl₄ = 74e`, `CHCl₃ = 58e`, đồng bộ `HCl = −84,9 °C`, chuẩn hóa `"KHÔNG phân cực"`/`"Phân cực"`; quy ước màu đỏ `···` cho LK H và **tím-lam `~~~` (`#4F46E5`)** cho vdW kèm nút gạt `[Cân bằng ↔ Xô lệch tức thời]` / `[He vs Xe]` và nhãn `CH₃/CH₂` + vỏ viên nang cho Pentane vs Neopentane.<br/>• Tab 2 **`🏟 Đấu trường So sánh t°s / t°nc`**: 4 dãy chọn nhanh quanh trục `0 °C` (**Nhóm VIIA**, **Nhóm VIA**, **Khí hiếm & Hóa lỏng**, **Hữu cơ & Đồng phân**), Phễu 3 tầng, ghép 4 Alkane, 4 thẻ đối đầu.<br/>• Tab 3 **`🧪 Sàng lọc 11 chất`**: Lưới 11 thẻ + popup đơn chất + **Modal so sánh mây e 2–4 chất đồng thời** (4 bộ nhanh + nút `+ So`).<br/>• Tab 4 **`🧱 Ion · Tinh thể · Thực tế`**: Thước `Δχ` đúng tỉ lệ `0 → 3,2` (`0,4` / `1,7`) + sân khấu A–B chạy sống + ghim nhiều chất, phân loại 10 chất, tinh thể `NaCl` (phối trí `6`), mini-SVG tiếp xúc vdW tím-lam & nối 4 cặp thực tế. |
| **Mục 8 (`HybridizationGame`)** | `src/data/hk1BasicCh3Data.js` (phần Mục 8)<br/>`src/components/games/MiniStructureBuilder.jsx`<br/>`src/components/games/OrbitalOverlapBasicPanel.jsx`<br/>`src/components/games/SigmaPiCounterPanel.jsx`<br/>`src/components/games/BondEnergyPanel.jsx` | `src/components/games/HybridizationGame.jsx` | • Đưa **3 Tab Cơ bản HK1** lên đầu thanh điều hướng (0% `sp/sp²/sp³`, 0% VSEPR), mỗi tab đều có **chế độ Modify & Tự chấm** + dữ kiện **`Cho số hiệu nguyên tử (Z)`**:<br/>  1. **`🧩 Ghép 4 kiểu xen phủ`**: 11 phân tử + 3 câu bắt bẫy (có `Z` riêng) + khối **`🔧 Tự lắp ghép xen phủ`**.<br/>  2. **`👆 Click đếm σ, π & cặp e`**: 8 chất mặc định + chế độ **`📝 Tự nhập`** + nút thứ 9 **`➕ Tự tạo bài (Modify)`** tích hợp **`MiniStructureBuilder.jsx`** (5 mẫu nạp nhanh, tự tính 4 đáp án, HS click trực tiếp nét `σ/π` & `(••)` trên SVG).<br/>  3. **`⚡ Click tính năng lượng E_b`**: 5 chất mặc định + **`🔧 Chỉnh bảng số E_b`** + nút thứ 6 **`➕ Tự tạo bài (Modify)`** tích hợp **`MiniStructureBuilder.jsx`** (tự gom nhóm loại liên kết & `E_b` chuẩn, HS click trực tiếp liên kết trên SVG để cộng dồn). |
| **Mục 13 (`ThermoKineticsGame` — Ch. 5 & Ch. 6)** | `src/data/hk2Ch5Ch6InteractiveData.js`<br/>`src/components/games/EnthalpyInteractivePanel.jsx`<br/>`src/components/games/KineticsCollisionLabPanel.jsx` | `src/components/games/ThermoKineticsGame.jsx` | • Giữ nguyên 2 tab cũ (`Bài tập luyện tập (28)` mặc định & `Lý thuyết trực quan`), bổ sung **2 Sub-pill mô phỏng tương tác**:<br/>  1. **`🔥 Sơ đồ Enthalpy & Bẫy Δ_fH° vs E_b`**: Sơ đồ mức năng lượng động 2 con đường (`Δ_fH°` Sau − Trước vs `E_b` Trước − Sau qua đỉnh Nguyên tử tự do) cho 4 phản ứng kinh điển (`CH₄`, `HCl`, `CaCO₃(s)` khóa `E_b`, `NO`) + khung bắt bẫy ngược dấu & **`🔧 Modify (GV đổi số)`**.<br/>  2. **`⚡ Buồng Va chạm (5 yếu tố) & Van't Hoff`**: Buồng hạt `<canvas>` 60fps (`requestAnimationFrame` + `useRef`) với 5 điều khiển độc lập (`C, P, T, S, XT`) đồng bộ giản đồ rào `E_a` (giữ nguyên `Δ_rH°₂₉₈`) + khung Luyện & Modify GV cho **Van't Hoff** (bắt bẫy ngược tỉ lệ thời gian) và **Định luật tác dụng khối lượng** (bắt bẫy chất rắn `(s)`). |
| **Mục 5 (`LabGame` — Ch. 7 Halogen)** | `src/data/hk2Ch7HalogenData.js`<br/>`src/components/games/HalogenInteractiveLabPanel.jsx` | `src/components/games/LabGame.jsx` | • Giữ nguyên 12 bài ống nghiệm nhận biết Lớp 10 cũ (`lab_10_1..12`), bổ sung Sub-tab **`🧪 Mô phỏng & Bẫy Halogen (Ch. 7)`** (hiển thị khi chọn Lớp 10 hoặc Tất cả) gồm **3 Trạm tương tác**:<br/>  1. **Trạm 1**: Bàn thí nghiệm đẩy Halogen (`F₂, Cl₂, Br₂, I₂`) & `AgNO₃` tự do với `NaF..NaI`, kèm công tắc `Hexane`, `Hồ tinh bột`, `Chiếu ánh sáng`, dự đoán nhanh và bắt 3 bẫy (`F₂ + H₂O → O₂↑`, cặp không PƯ, `AgF` tan).<br/>  2. **Trạm 2**: 4 ống `NaX (rắn) + H₂SO₄ đặc` đồng bộ **Thang khử Sulfur (`+6 → +4 → 0 → -2`)**.<br/>  3. **Trạm 3**: Vi mô độ bền `H–X` (`92→161 pm`, `565→297 kJ/mol`), nút gạt **`💧 Thả vào nước (Phân li H⁺)`**, bẫy ăn mòn thủy tinh `SiO₂ + 4HF → SiF₄↑ + 2H₂O` và đối chiếu `HClO₄ > HBrO₄ > HIO₄`. |
| **Kiểm thử tự động** | `src/__tests__/intermolecularArena.test.js`<br/>`src/__tests__/hk1BasicCh3.test.js`<br/>`src/__tests__/hk2Ch5Ch6.test.js`<br/>`src/__tests__/hk2Ch7.test.js` | `src/__tests__/lewisData.test.js`, `lewisDrawOrder.test.js`, `lewisSaltCtct.test.js`, `lewisSaltSwitchAndHBondClear.test.jsx`, `hydrogenBond.test.js`, `submitFlowInteraction.test.jsx`, `chemEngine.test.js`, `stage5Chem3D.test.js`, `intermolecularGame.test.js` | Kiểm tra toàn vẹn số liệu (`74e/58e`, `12` chất `isSalt`), chống LaTeX/HEX, ranh giới 0% lai hóa/VSEPR ở bộ Cơ bản HK1, đồng bộ toàn bộ chế độ so sánh nhiều chất, thứ tự tab mặc định và mô phỏng tương tác Chương 5, Chương 6 & Chương 7. |

---

### 7.2. Sơ đồ thứ tự Tab & Sub-pill chuẩn (Phân tầng Cơ bản HK1 → Chuyên đề)

| Module | Thứ tự Tab hiển thị (Trái → Phải) | Tab mở mặc định | Ranh giới kiến thức |
| :--- | :--- | :--- | :--- |
| **Mục 5 (`LewisGame`)** | `(1) 1. Vẽ e · Lewis · CTCT` → `(2) 2. Minh họa & t°s, t°nc` → `(3) 3. ··· Liên kết Hydrogen` | Tab `(1)` (`Vẽ e · Lewis · CTCT`) | Chương 3 Cơ bản KNTT (Octet, cho–nhận, lực kéo co, LK ion & LK hydrogen). |
| **Mục 6 (`IntermolecularGame`)** | `(1) Lý thuyết trực quan` → `(2) 🏟 Đấu trường So sánh t°s / t°nc` → `(3) 🧪 Sàng lọc 11 chất (LK Hydrogen)` → `(4) 🧱 Ion · Tinh thể · Thực tế` → `(5) Bài tập luyện tập` | Tab `(1)` (`Lý thuyết trực quan`) | 100% Cơ bản HK1 về `Δχ`, tinh thể ion `NaCl`, LK hydrogen & tương tác van der Waals. |
| **Mục 8 (`HybridizationGame`)** | **Nhóm Cơ bản HK1 (đứng đầu):**<br/>`(1) 🧩 Ghép 4 kiểu xen phủ (Cơ bản)` → `(2) 👆 Click đếm σ, π & cặp e (Cơ bản)` → `(3) ⚡ Click tính E_b (Cơ bản)`<br/>**Nhóm Chuyên đề (phía sau):**<br/>`(4) Bài giảng trực quan (Chuyên đề)` → `(5) Luyện tập Lai hóa & VSEPR (Chuyên đề)` | Tab `(1)` (`🧩 Ghép 4 kiểu xen phủ`) | • Tab `(1)–(3)`: Thuần Cơ bản HK1 — **0% `sp/sp²/sp³`, 0% VSEPR** (`H₂O, H₂S, NH₃` xét theo xen phủ trục `s–p`).<br/>• Tab `(4)–(5)` & `<SandboxModeBar>`: Thuần Chuyên đề 1 (`sp → sp³d²`, VSEPR, Sân khấu 3D). |

---

### 7.3. Hướng dẫn sử dụng nhanh (HDSD) trên lớp cho Giáo viên

- **1. Mục 5 · Tab 1 — `🧲 Lực kéo co nội phân tử`:**
  - Chọn phân tử cộng hóa trị bất kỳ (`CO₂`, `SO₂`, `OF₂`, `CCl₄`, `NH₃`, `CH₄`...) rồi bấm **`🧲 Lực kéo co: BẬT`** ngay trên thanh công cụ để hiện lớp mũi tên `δ⁺ ┼──▶ δ⁻` và `Tổng lực kéo`.
  - Dùng hai nút so sánh nhanh **`CO₂ vs SO₂`**, **`SO₂ vs SO₃`** và 3 nút **So sánh nhóm 3–4 chất (`CO₂ · SO₃ · CCl₄`, `SO₂ · H₂O · NH₃`, `CH₄ · NH₃ · HCl · H₂O` tăng dần `Δχ`)**: khu vực so sánh tự động bung **100% chiều ngang** và thu gọn bảng vẽ nháp vào thanh **`✏️ Mở bảng vẽ Lewis nháp bên dưới`** (kèm Modal phóng to `85%–160%`).
- **2. Mục 5 · Tab 3 — `☁ Đám mây Electron (MEP)` & Bộ trộn Hỗn hợp:**
  - Bấm nhanh 1 trong 6 chip **`So sánh cặp (2 chất)`** (như `CH₃OH vs C₂H₅OH`, `HF vs CH₃F`, `H₂O vs H₂S`) để xếp tự động 2 phân tử song song Trái–Phải và tự bật đám mây mật độ e.
  - Bật/tắt **`Nhãn δ⁺/δ⁻`** và **`Cặp e riêng (••)`**, sau đó dùng công cụ nối nét **`···`** (màu đỏ) để học sinh trực tiếp nối `H(δ⁺)` vào cặp `(••)` của `F/O/N`.
- **3. Mục 6 · Tab 1 & Tab 2 — Lý thuyết (`···` đỏ vs `~~~` tím-lam) & `🏟 Đấu trường So sánh t°s / t°nc`:**
  - Ở Tab 1, gạt **`[Cân bằng ↔ Xô lệch tức thời]`** / **`[He vs Xe]`** đầu Mục 2 để phân biệt tia sóng vdW màu **tím-lam (`~~~`)** với chấm **đỏ (`···`)** của LK hydrogen; nhấn mạnh **`CCl₄ (74e)`** > `CHCl₃ (58e)`.
  - Ở Tab 2, chuyển qua lại **4 dãy biểu đồ cột quanh trục `0 °C`** (`Nhóm VIIA`, `Nhóm VIA`, `Khí hiếm & Hóa lỏng`, `Hữu cơ & Đồng phân`), ghép 4 mốc `t°s` Alkane và bấm 4 thẻ đối đầu 1 chạm.
- **4. Mục 6 · Tab 3 — `🧪 Sàng lọc 11 chất (LK Hydrogen)`:**
  - Chiếu lưới 11 chất cho cả lớp sàng lọc và dùng các nút **`+ So`** (hoặc 4 bộ nhanh **`⚖️ So sánh mây e`**) để mở bảng đối chiếu đồng thời 2–4 phân tử cùng tỉ lệ.
- **5. Mục 6 · Tab 4 — `🧱 Ion · Tinh thể · Thực tế`:**
  - Kéo thanh trượt **`Δχ`** đúng tỉ lệ (`0,4` = 12,5% | `1,7` = 53,1%) quan sát sân khấu `A–B` chạy sống và ghim 2–4 chất đồng thời; làm bài phân loại 10 chất (`NaOH`, `NH₄Cl` có **Ion + CHT**).
  - Gạt nút **`Thể rắn ↔ Nóng chảy / Tan`** trên mô hình `NaCl` (số phối trí **`6`**, tránh bẫy `8`), đối chiếu mini-SVG tiếp xúc vdW tím-lam của `Pentane/Butane` và ghép 4 cặp hiện tượng thực tế.
- **6. Mục 8 · Tab 1–3 (`Cơ bản HK1`) — Xen phủ, Đếm `σ / π`, Tính `E_b` & So sánh bậc liên kết:**
  - Cho học sinh ghép 11 chất vào 4 khung xen phủ (`H₂O, H₂S, NH₃` thuần `s–p`) hoặc luyện **`🔧 Tự lắp ghép xen phủ`** (chỉnh `AO 1 / AO 2 / Kiểu xen phủ` xem trước SVG động); click đếm hoặc chuyển **`📝 Tự nhập (Trả lời ngắn)`** ở 8 chất trọng tâm (`HNO₃` có cộng hóa trị `N = 4 ≠ +5`); và click cộng / **`🔧 Chỉnh bảng số E_b`** / tự nhập tổng `E_b` để máy tự bắt lỗi sót liên kết.
  - Chiếu đồng thời khối **`Ngoại lệ Halogen (X–X)`** (`Cl–Cl 243 > Br–Br 193 > F–F 159 > I–I 151`) và khối **`So sánh bậc liên kết`** (`C–C 346 < C=C 612 < C≡C 839 < N≡N 945 kJ/mol`).

---

### 7.4. Bảng tra cứu tổng hợp Ví dụ đặc trưng, Đáp án chuẩn & Bẫy hay sai (Hóa 10 HK1)

#### A. Mục 5 — Công thức Lewis, Phân cực & Đám mây Liên kết Hydrogen

| Chủ đề | Chất / Cặp chất | Đáp án chuẩn & Thông số cốt lõi | Bẫy học sinh hay mắc |
| :--- | :--- | :--- | :--- |
| **Lewis & Muối HK1** | `NaOH`, `NH₄Cl`, `CaF₂`, `HNO₃` | • `NaOH`: `[Na]⁺ [:O:H]⁻` (ion giữa `Na⁺` & `OH⁻`, CHT phân cực `O–H`).<br/>• `NH₄Cl`: `[NH₄]⁺ [:Cl:]⁻` (`3 N–H` + `1 N→H` + LK ion).<br/>• `CaF₂`: `[:F:]⁻ [Ca]²⁺ [:F:]⁻`.<br/>• `HNO₃`: Quanh N có `3σ + 1π` → **Cộng hóa trị N = 4**. | Vẽ gạch CHT nối `Na–O` hoặc nối `N–Cl`; đồng nhất cộng hóa trị của N trong `HNO₃` với số oxi hóa `+5`. |
| **Lực kéo co phân tử** | `CO₂, BF₃, CCl₄, CH₄` vs `H₂O, SO₂, OF₂, NH₃` | • **Không phân cực:** `CO₂, BeCl₂, BF₃, BCl₃, CCl₄, CF₄, SiCl₄` (triệt tiêu lực kéo); `CH₄` (`Δχ = 0,35 < 0,4`: ngay từ lk đã không phân cực).<br/>• **Phân cực:** `H₂O, SO₂` (`1 S=O` + `1 S→O`), `OF₂` (`O → F`), `NH₃`, `HCl`. | Quên chiều `O → F` trong `OF₂` (`χ(F) = 3,98 > χ(O) = 3,44`); nhầm liên kết phân cực đồng nghĩa với phân tử phân cực (`CO₂`, `CCl₄`). |
| **Đám mây e & LK Hydrogen** | `HF, H₂O, NH₃, CH₃OH, C₂H₅OH, HCOOH, CH₃COOH` vs `CH₃F, CH₃OCH₃, H₂S, PH₃, HCl, CH₄` | • **Tự tạo LK H:** Có H gắn trực tiếp `F, O, N` (`H(δ⁺)` màu xanh + `F/O/N(δ⁻)` giàu e).<br/>• **KHÔNG tự tạo LK H:** `CH₃F, CH₃OCH₃` (chỉ có H gắn C mây xám trung hòa, dù F/O nhận được LK H từ nước); `H₂S, PH₃, HCl` (vỏ chu kì 3 to làm `δ⁻` loãng). | Tưởng hễ phân tử chứa `F` hoặc `O` (như `CH₃F`, `CH₃OCH₃`) là tự tạo được LK hydrogen với chính nó; quên `NH₃` & `HF` là chất khí ở `25 °C`. |

#### B. Mục 8 — Xen phủ Orbital, Đếm `σ / π` & Năng lượng liên kết `E_b` (Cơ bản HK1)

| Nhóm bài | Ví dụ đặc trưng | Đáp án chuẩn | Bẫy hay sai |
| :--- | :--- | :--- | :--- |
| **4 kiểu xen phủ (11 chất)** | `H₂` / `HCl, H₂S, H₂O, NH₃` / `F₂, Cl₂, Br₂` / `O₂, N₂, C₂H₄` | • `Trục s–s (σ)`: `H₂`<br/>• `Trục s–p (σ)`: `HCl, H₂S, H₂O, NH₃` (thuần `s–p`, không lai hóa)<br/>• `Trục p–p (σ)`: `F₂, Cl₂, Br₂`<br/>• `Bên p–p (π kèm σ)`: `O₂, N₂, C₂H₄` | Nhầm `HCl` xen phủ bên `p–p`; nhầm orbital `s` có thể xen phủ bên trong `H₂O`; quên `NH₃` xen phủ hai orbital khác loại (`s–p`). |
| **Click đếm `σ, π` & cặp e (8 chất)** | `CH₃COOH` | `7σ, 1π`, `8` cặp e chung, `4` cặp e riêng | Đếm nhầm `6σ, 2π` do tách sai nối đôi `C=O`. |
| | `CH₃–CH=CH–CH₃` | `11σ, 1π`, `12` cặp e chung, `0` cặp e riêng | Quên `1σ` trong nối đôi `C=C` (ra `10σ`) hoặc gộp cả `π` thành `12σ`. |
| | `C₄H₁₀` (Butane) | `13σ, 0π`, `13` cặp e chung (isobutane cũng = `13σ`) | Quên 3 liên kết `C–C` (chỉ đếm `10σ`). |
| | `CO₂` | `2σ, 2π`, `4` cặp e chung, `4` cặp e riêng | Nhầm số cặp e riêng trên 2 O (`4` cặp tổng, mỗi O `2` cặp). |
| | `C₂H₂` | `3σ, 2π`, `5` cặp e chung, `0` cặp e riêng | Thiếu `σ` trong nối ba `C≡C` (`1σ + 2π`). |
| | `HNO₃` | Toàn phân tử: `4σ, 1π, 5` cặp e chung, `7` cặp e riêng; quanh `N`: `3σ + 1π = 4` lk (gồm `N→O`) | Nhầm cộng hóa trị của `N` bằng `+5` (đáp án đúng: **Cộng hóa trị `N = 4`**). |
| | `N₂` | `1σ, 2π`, `3` cặp e chung, **mỗi N còn `1` cặp e riêng** (tổng `2` cặp) | Đếm nhầm mỗi nguyên tử N còn `2` cặp e riêng. |
| | `H₂O` | `2σ, 0π`, `2` cặp e chung, `2` cặp e riêng | Nhầm 2 cặp e riêng trên O thành `2π` (`2σ, 2π`). |
| **Tính tổng `E_b` (5 chất)** | `Butane (C₄H₁₀)` | `10 C–H (414) + 3 C–C (347) = 5181 kJ/mol` | Chỉ lấy `10 × 414 = 4140 kJ/mol` mà bỏ sót `3` liên kết `C–C`. |
| | `Ethyl acetate` | `8 C–H (418) + 2 C–C (346) + 1 C=O (745) + 2 C–O (360) = 5501 kJ/mol` | Đếm thiếu `1` liên kết đơn `C–O` ở nhóm ester `–C(=O)–O–C–`. |
| | `Ethanol (C₂H₅OH)` | `5 C–H (418) + 1 C–C (346) + 1 C–O (360) + 1 O–H (467) = 3263 kJ/mol` | Tính gộp `O–H` vào `C–H` thành `6 C–H`. |
| | `Acetic acid (CH₃COOH)` | `3 C–H (418) + 1 C–C (346) + 1 C=O (745) + 1 C–O (360) + 1 O–H (467) = 3172 kJ/mol` | Gộp sai `C=O` và `C–O` trong nhóm `–COOH`. |
| | `But-2-ene` | `8 C–H (418) + 2 C–C (346) + 1 C=C (612) = 4648 kJ/mol` | Cho rằng `E_b(C=C)` lớn gấp đôi `E_b(C–C)` (`612 < 2 × 346` do `π` yếu hơn `σ`). |
| **Ngoại lệ `E_b` & Bậc liên kết** | `F₂..I₂` và `C–C, C=C, C≡C, N≡N` | • Halogen: `Cl–Cl (243) > Br–Br (193) > F–F (159) > I–I (151)` kJ/mol.<br/>• Bậc lk: `C–C (346) < C=C (612) < C≡C (839) < N≡N (945)` kJ/mol. | Cho rằng `E_b(Cl–Cl)` lớn nhất vì `Cl` nhỏ nhất (sai: `F` nhỏ nhất đẩy nhau mạnh); nghĩ `E_b(C=C) = 2 × E_b(C–C)`. |

#### C. Mục 6 — Lý thuyết tối ưu (`74e/58e`), Đấu trường 4 dãy `t°s`, `Δχ` tỉ lệ thực & Tinh thể `NaCl`

| Hạng mục | Dữ liệu chuẩn | Lưu ý & Bẫy hay gặp |
| :--- | :--- | :--- |
| **Bẫy `vdW` Lý thuyết Tab 1** | `CCl₄ (74e, M = 154, 76,8 °C, KHÔNG phân cực) > CHCl₃ (58e, M = 119,5, 61,2 °C, Phân cực)`;<br/>`CH₃F (18e, Phân cực, −78,3 °C) > C₂H₆ (18e, KHÔNG phân cực, −89,0 °C)` | Ghi nhớ đúng `74e` (`6 + 4×17`) và `58e` (`6 + 1 + 3×17`); dùng chuẩn cụm từ **`KHÔNG phân cực`** / **`Phân cực`**. |
| **4 dãy Đấu trường `t°s`** | • VIIA: `HF (+19,5) >> HI (−35,8) > HBr (−66,7) > HCl (−84,9 °C)`<br/>• VIA: `H₂O (+100) >> H₂Te (−2,2) > H₂Se (−41,3) > H₂S (−60,7 °C)`<br/>• Hóa lỏng: `He (−269) < Ne (−246) < Ar (−186) < CH₄ (−164) < NH₃ (−33,3) < H₂O (+100)`<br/>• Hữu cơ: `CH₃OCH₃ (−24,8) << C₂H₅OH (+78,3) < CH₃COOH (+118 °C)` | Chỉ các chất có H gắn `F/O/N` vọt cao hẳn lên trên dãy tương đồng; `NH₃` dễ hóa lỏng nhất so với `Ar, CH₄`. |
| **4 cặp đối đầu `t°s / t°nc`** | `C₂H₅OH (78,3 °C) > CH₃OCH₃ (−24,8 °C)`; `H₂O (0 °C) > CO₂ (−78,5 °C)`; `NH₃ (−33,3 °C)` vs `Ar, CH₄`; `MgO (2+, 2−) > NaF (1+, 1−)` | Phân biệt nước đá thường (`0 °C`) với nước đá khô `CO₂` thăng hoa ở `−78,5 °C`; đẳng electron `MgO` có điện tích ion gấp đôi `NaF`. |
| **Thước `Δχ` (0 → 3,2) & Phân loại 10 chất** | Mốc `0,4` (12,5%) & `1,7` (53,1%). **Có LK ion:** `CaO, KCl, Na₂O, Al₂O₃`, **`NaOH`**, **`NH₄Cl`**.<br/>**Chỉ CHT:** `PH₃, CH₄, HCl, N₂`. | **`NaOH`** và **`NH₄Cl`** chứa ĐỒNG THỜI cả ion & CHT; khí **`HCl`** (`Δχ = 0,96`) chỉ có LK CHT phân cực. |
| **Mạng tinh thể `NaCl` & Diện tích tiếp xúc** | `1 Na⁺` được bao quanh gần nhất bởi **`6 Cl⁻`**; rắn không dẫn điện, nóng chảy (`800 °C`)/tan dẫn điện. `Pentane (36,1 °C) > Neopentane (9,5 °C)`; `Butane (−0,5 °C) > Isobutane (−11,7 °C)`. | Bẫy hay khoanh số phối trí của `NaCl` bằng `8` (chuẩn là **`6`**); cùng `M` thì mạch thẳng tiếp xúc `~~~` tím-lam rộng hơn mạch nhánh. |
| **4 cặp Thực tế ↔ Bản chất** | Tắc kè bám kính ↔ Lực van der Waals tăng nhờ hàng triệu lông nhỏ;<br/>Nước đá nở/nổi ↔ LK hydrogen tạo mạng tinh thể rỗng;<br/>`N₂` (`−196 °C`) trơ ↔ vdW yếu nhưng `N≡N` (`945 kJ/mol`) cực bền;<br/>`He → Xe` tăng `t°s` ↔ Số e & kích thước tăng làm tăng vdW. | Nhầm tính trơ của `N₂` do lực liên phân tử quyết định (thực ra nhiệt độ sôi thấp do vdW yếu, còn trơ hóa học do nối ba `N≡N` nội phân tử). |

---

## PHẦN 8. TỔNG KẾT BÀN GIAO HÓA 10 CƠ BẢN (CH. 1 → CH. 7) & LUẬT KHÓA CỨNG CHO AI TIẾP THEO

> **Mốc bàn giao:** ChemGames Hub **v5.0** — Hoàn thiện trọn bộ **Hóa học 10 Cơ bản (GDPT 2018 — KNTT)** từ Chương 1 đến Chương 7 + Hub 6 chuyên đề BTH & 3 Thanh trượt tương tác trực quan.
> **Trạng thái kiểm chứng thực tế:** `npx vitest run --no-isolate` đạt **39/39 test files, 259/259 tests PASS (100%)** · `npm run build` sạch lỗi (**176 modules**).

### 8.1. Trạng thái hoàn thiện 7 Chương Hóa 10 Cơ bản (Kèm ranh giới phạm vi)

| Chương (SGK KNTT 2018) | Module / Component chính | Trạng thái & Tính năng cốt lõi | Ranh giới **Cơ bản** (KHÔNG tự ý mở rộng nâng cao/HSG) |
| :--- | :--- | :--- | :--- |
| **Ch. 1 & Ch. 2:** Cấu tạo nguyên tử & Bảng tuần hoàn | `OrbitalGame.jsx`, `PeriodicTrendGame.jsx`, `DrillGame.jsx` (`src/data/grade10.js`) | Đầy đủ cấu hình e (`Z = 1→20`), ô lượng tử AO, đồng vị & phổ khối lượng MS (`z = +1`), xu hướng biến đổi tuần hoàn `R, χ, tính kim loại/phi kim`. | **KHÔNG thêm** bẫy HSG: phổ MS ion `z = +2`, bán kính ion đẳng electron phức tạp, bẫy cấu hình `Cr/Cu` (`4s¹`), hay tổ hợp 12 phân tử `CO₂` từ các đồng vị. |
| **Ch. 3:** Liên kết hóa học (Mục 5, 6, 8) | `LewisGame.jsx`, `LewisPolarityPanel.jsx`, `HydrogenBondPanel.jsx`, `BondComparisonPanel.jsx`, `IntermolecularGame.jsx`, `IntermolecularTheorySvgs.jsx`, `IntermolecularArenaPanel.jsx`, `HBondFilterGridPanel.jsx`, `BondCrystalPracticePanel.jsx`, `PhaseBreakDiagram.jsx`, `HybridizationGame.jsx` (3 tab Cơ bản: `OrbitalOverlapBasicPanel`, `SigmaPiCounterPanel`, `BondEnergyPanel`) | Hoàn thiện 100%: Lewis/CTCT/Ion, Vector tổng hợp lực `F_tổng`, Đám mây Electron + nút lọc `🧲 Lực kéo co`, Sàng lọc 11 chất & so sánh 2–4 chất, Đấu trường 4 dãy `t°s`, thước `Δχ` tỉ lệ thực, mạng tinh thể `NaCl`, 4 kiểu xen phủ cơ bản (`H₂O/H₂S/NH₃` thuần `s–p`), đếm `σ/π` & `E_b` kèm `MiniStructureBuilder` tự vẽ CTCT (gồm cả vòng benzene). | **0% lai hóa `sp/sp²/sp³`, 0% VSEPR** trong các tab Cơ bản HK1; **0% ký hiệu hiệu ứng hữu cơ `(+I)`, `(-I)`, `(-C)`** trong toàn bộ nội dung hiển thị Hóa 10. |
| **Ch. 4:** Phản ứng Oxi hóa – Khử (Mục 9) | `BalanceGame.jsx` (`src/data/balancingData.js`) | Lọc theo khối lớp & phân loại phản ứng thường / oxi hóa – khử; khung luyện **Thăng bằng Electron** 3 bước, đặt số oxi hóa ngay trên đầu nguyên tố (`+1`, `-2`, `-1/2`, `0`). | Giữ chuẩn quy ước số oxi hóa **dấu trước, số sau** (`+6`, `+4`, `0`, `-2`), phân biệt rõ với điện tích ion (`2+`, `3+`). |
| **Ch. 5 & Ch. 6:** Năng lượng hóa học & Tốc độ phản ứng | `ThermoKineticsGame.jsx`, `EnthalpyInteractivePanel.jsx`, `KineticsCollisionLabPanel.jsx` (`src/data/hk2Ch5Ch6Data.js`) | 2 sub-pill tương tác mới (giữ nguyên 2 tab cũ): Sơ đồ mức năng lượng động 2 con đường (`Δ_fH°` Sau−Trước vs `E_b` Trước−Sau, cảnh báo chất rắn `(s)` ở `CaCO₃`, Modify GV) + Buồng Va chạm `<canvas>` 60fps (5 yếu tố + xúc tác hạ `E_a`) & máy tính Van't Hoff / tốc độ tức thời. | Giữ nguyên 4 thẻ chọn phản ứng dùng `flex-wrap` (không `truncate` làm cắt `Nung CaCO₃ (s)`). |
| **Ch. 7:** Nhóm Halogen & Hydrogen halide | `LabGame.jsx`, `HalogenInteractiveLabPanel.jsx` (`src/data/hk2Ch7HalogenData.js`) | Sub-tab **Mô phỏng & Bẫy Halogen (Ch. 7)** với 3 Trạm: (1) Bàn thí nghiệm đẩy Halogen & `AgNO₃` (Hexane, Hồ tinh bột, Ánh sáng); (2) Bẫy `NaX + H₂SO₄ đặc` 4 ống 2×2 + cột **Thang khử Sulfur** (`self-start lg:sticky lg:top-4`); (3) Thang độ bền `H–X` & tính acid `HF < HCl < HBr < HI` + ăn mòn thủy tinh `SiO₂`. | Giữ nguyên 12 bài ống nghiệm nhận biết cũ (`lab_10_1..12`) ở tab mặc định của `LabGame.jsx`. |

### 8.2. Luật khóa cứng Sư phạm & Đồ họa (Bắt buộc cho mọi AI tiếp theo)

1. **Bất khả xâm phạm kiến trúc:**
   - **KHÔNG** sửa `vite.config.js`, **KHÔNG** xóa hoặc đổi ID của 16 trò chơi gốc, **KHÔNG** phá vỡ singleton `AudioContext`, timer `Date.now()`, guard `scoredIds` hay `ErrorBoundary`.
2. **Chuẩn ký hiệu & Thuật ngữ:**
   - **100% Unicode, 0% LaTeX** (`H₂O`, `C₂H₅OH`, `δ⁺`, `δ⁻`, `Δχ`, `Δ_rH°₂₉₈`, `E_b`, `E_a`, `σ`, `π`, `···`, `°C`).
   - Thống nhất cụm **`KHÔNG phân cực`** / **`Phân cực`** (không viết tắt `Không cực`, `Cực`).
   - **0% ký hiệu `(+I)`, `(-I)`, `(-C)`** trong mọi dữ liệu/UI hiển thị Hóa 10.
3. **Quy ước màu & Đường nét thống nhất toàn dự án (đặc biệt Mục 6):**
   - **Liên kết Hydrogen (`···`):** luôn dùng nét đứt đậm màu **Đỏ (`#DC2626`, `strokeWidth: 4`–`4.5`)**. Ngoại lệ duy nhất: bẫy `Cl···H` bị gạch chéo đỏ (KHÔNG tạo LK Hydrogen) phải giữ màu xám nhạt **`#CBD5E1`**.
   - **Tương tác van der Waals (`~~~` / nét đứt):** luôn dùng nét mảnh màu **Xanh dương (`#2563EB`, `strokeWidth: 2`)**. Chỉ áp dụng cho đường biểu diễn lực tương tác vdW, không đổi nhầm viền khung hay vỏ nguyên tử.
   - **Màu thương hiệu:** Navy `#1B263B`, Orange `#E84A27`.
4. **Chuẩn chống tràn/đè chữ SVG & Bố cục Responsive:**
   - Mọi tiêu đề dài, thẻ kết luận hoặc ghi chú dưới sơ đồ phải đặt bằng **thẻ pill/div HTML tự co giãn bên ngoài `<svg>`** (tuyệt đối không nhét chữ dài vào `<rect>` cố định chiều rộng trong SVG như đã dọn ở `EthanolWaterPairSvg` và `PhaseBreakDiagram`).
   - Mọi lưới thẻ dùng responsive grid (`min-w-0`, `box-border`, `flex-wrap`); nét liên kết SVG tự rút gọn 2 đầu tới mép vòng tròn nguyên tử.
5. **Thứ tự chuẩn thống nhất 4 kiểu LK Hydrogen trong dung dịch `C₂H₅OH + H₂O`:**
   1. **Bền nhất (`best`):** `O(ethanol) ··· H(nước)` (`δ⁻` lớn nhất ↔ `δ⁺` lớn nhất).
   2. **Bền nhì (`ww`):** `O(nước) ··· H(nước)` (mạng 4 LK H bền).
   3. **Trung bình yếu (`cc`):** `O(ethanol) ··· H(ethanol)` (`δ⁻` lớn ↔ `δ⁺` nhỏ, cản trở không gian gốc `–C₂H₅`).
   4. **Kém bền nhất (`weakest` / `aw`):** `O(nước) ··· H(ethanol)` (`δ⁻` vừa ↔ `δ⁺` nhỏ nhất → lực hút tĩnh điện yếu nhất).

### 8.3. Danh sách file tinh chỉnh đợt chốt bàn giao v5.0

- **Mục 6 (Đồng bộ màu, dọn SVG & thống nhất 4 kiểu `C₂H₅OH + H₂O`):** `src/components/games/IntermolecularTheorySvgs.jsx`, `src/components/games/IntermolecularGame.jsx`, `src/components/games/BondComparisonPanel.jsx`, `src/components/shared/PhaseBreakDiagram.jsx`, `src/data/intermolecularData.js`, `src/data/bondComparisonData.js`.
- **Ch. 5 & Ch. 7 (Tinh chỉnh bố cục):** `src/components/games/EnthalpyInteractivePanel.jsx`, `src/components/games/HalogenInteractiveLabPanel.jsx`.
- **Kiểm thử & Tài liệu:** `src/__tests__/intermolecularGame.test.js`, `PROJECT_ARCHITECTURE_AND_UI_SPEC.md`.

### 8.4. Bổ sung 3 Thanh trượt tương tác (Ch. 2, Ch. 3, Mục 6) & Mini-fix Khung cam Ch. 5

- **Dữ liệu thuần (0% HEX, 0% CSS, 0% LaTeX, 0% `+I/-I/-C`):** `src/data/interactiveSlidersData.js` (`PERIOD3_RADIUS_DATA`, `BOND_POLARITY_PRESETS`, `classifyDeltaChi`, `ALCOHOL_CHAIN_DATA`).
- **3 Component thanh trượt mặc định thu gọn (`React.memo`, đặt gọn không đẩy xô giao diện bài tập):**
  1. `src/components/shared/Period3RadiusSlider.jsx` — nhúng ngay dưới thanh chuyển chế độ `SandboxModeBar` trong **Mục 4 (`PeriodicTrendGame.jsx`)**: kéo `Z = 11 → 17` (`Na → Cl`), giữ đúng 3 lớp e (`K, L, M`), vòng ngoài co nhỏ mượt (`190 → 79 pm`) khi `χ` tăng (`0,93 → 3,16`).
  2. `src/components/shared/BondPolaritySlider.jsx` — nhúng ngay dưới thẻ chọn chất ở đầu Tab 1 **Mục 5 (`LewisGame.jsx`)**: kéo `Δχ = 0,00 → 3,20`, có mốc **Bẫy ngoại lệ `HF (1,78)`** giữ trạng thái CHT phân cực kèm cảnh báo vàng ngoài SVG, và trạng thái Ion (`≥ 1,7`) dùng lực hút tĩnh điện ion tím-cam (không dùng nét đỏ LK Hydrogen).
  3. `src/components/shared/AlcoholChainSlider.jsx` — nhúng ở cuối Tab 1 `Lý thuyết trực quan` **Mục 6 (`IntermolecularGame.jsx`)**, gắn badge **`Mở rộng (Hóa 10 → 11)`**: kéo `C₁ → C₆` (`CH₃OH` → `C₆H₁₃OH`), minh họa đồng bộ **LK Hydrogen đỏ đậm `#DC2626` (`4.5`)** ở đầu `–OH` và **vdW xanh dương mảnh `#2563EB` (`2`)** dọc đuôi kị nước (`t°s` tăng `65 → 157 °C` ngược chiều độ tan giảm `Tan vô hạn → ~0,6 g/100 g H₂O`).
- **Mini-fix Chương 5 (`src/components/games/EnthalpyInteractivePanel.jsx`):** chuyển cảnh báo `🔒 Khóa con đường E_b: Có chất rắn (s) — chỉ dùng Δ_fH°₂₉₈` và nhãn `⚛️ Đỉnh Nguyên tử tự do` ra thẻ pill HTML tự co giãn đặt ngay phía trên `<svg data-testid="enthalpy-dynamic-svg">`, chống tràn/chạm viền `<rect>` cố định.
- **Kiểm thử bổ sung:** `src/__tests__/interactiveSliders.test.js` (6 tests) — tổng hệ thống **37/37 test files, 245/245 tests PASS**, `npm run build` sạch **170 modules**.

### 8.5. Nâng cấp Hub 6 Sub-tab Chương 2 (Mục 4) & 3 Mini-fix giao diện từ ảnh test

- **Dữ liệu thuần mở rộng (`src/data/interactiveSlidersData.js`):** Bổ sung `PERIOD3_COMPOUNDS_DATA` (`Na₂O → Cl₂O₇`, `NaOH → HClO₄` với cơ chế cắt `E–O–H`, `SiH₄ → HCl` theo quy tắc tổng hóa trị = 8 và khóa `Na/Mg/Al`), `GROUP_TRENDS_DATA` (4 nhóm `IA`, `IIA`, `VIIA`, `VIA` gồm bẫy `Be(OH)₂`, `HF` với `E_b` tham khảo `~565 → ~298 kJ/mol`, `H₂O`), 2 hàm thuần `calcOxideOxyPercent` / `calcHydrideHPercent`, và `PERIODIC_DRILL_BANK` (**16 câu** chia đều 4 dạng không trùng 28 bài kéo thả cũ).
- **Hub 6 Sub-tab trong `Period3RadiusSlider.jsx` (vị trí ngay dưới `SandboxModeBar` của Mục 4, mặc định thu gọn):**
  1. `1. Bán kính & χ` (giữ nguyên toàn bộ UI & `data-testid` cũ, đồng bộ `selectedZ` xuyên suốt Tab 1 → Tab 4).
  2. `2. Oxide cao nhất` · `3. Hydroxide cao nhất` · `4. HC khí với H` (`src/components/shared/Period3CompoundsPanel.jsx`): Tab 2 tối giản cơ bản (0 `Δχ`/cắt lk); Tab 3 mặt tiền mặc định chuẩn Hóa 10 KNTT cơ bản (công thức, quang phổ Base → Lưỡng tính → Acid, phản ứng đặc trưng, câu chốt SGK), còn sơ đồ cắt `E–O–H` (kèm nhóm `O=P(OH)₃`, `(O=)₂S(OH)₂`, `(O=)₃Cl–OH`) đặt trong hộp thu gọn **Mở rộng (Khá/Giỏi)**.
  3. `5. Nhóm A (IA/IIA/VIIA/VIA)` (`src/components/shared/GroupTrendsSlider.jsx`).
  4. `6. Luyện bẫy nhanh (16 câu)` (`src/components/shared/PeriodicQuickDrills.jsx` — Dạng A dùng nhãn thân thiện `Phân loại Base / Lưỡng tính / Acid` với 3 nút `Nhường OH⁻ (Base)`, `Lưỡng tính (Cả 2)`, `Nhường H⁺ (Acid)` và chú thích phụ `E–O–H`).
- **3 Mini-fix giao diện từ ảnh test:**
  1. `BondPolaritySlider.jsx`: Nới `[B]⁻` (`r=42`) hiển thị rõ **đủ 8 chấm electron (4 cặp chuẩn Octet)** không bị chữ `[Cl]⁻` đè; căn thẳng thanh màu 3 vùng theo đúng chiều rộng rãnh `<input type="range">` kèm 4 mốc đúng tỉ lệ `0% / 12,5% / 53,125% / 100%`; nâng `δ⁺ / δ⁻` lên `y=38` tách hẳn viền đám mây.
  2. `AlcoholChainSlider.jsx`: Tăng `viewBox` lên `0 0 580 226` và hạ dòng chú thích xuống `y=213` tạo khoảng thở dưới 2 khung bo đỏ/xanh.
  3. `EnthalpyInteractivePanel.jsx`: Khi mở tab `Con đường 2: E_b` trên phản ứng có chất rắn `(s)`, hiển thị ghi chú xám mờ `"Không áp dụng E_b (có chất rắn s)"` ngay giữa đồ thị.
- **Kiểm thử & Build mới nhất:** Thêm `src/__tests__/periodicHubExtended.test.js` (5 tests) & cập nhật `src/__tests__/interactiveSliders.test.js` — toàn bộ **38/38 test files, 250/250 tests PASS (100%)**, `npm run build` sạch **173 modules**.

### 8.6. Nâng cấp UI/UX Toàn diện Lớp 10 KNTT (P0 + P1): Chế độ GV `/?teacher=1`, Hub 7 Chương, Đại tu Lewis & Oxi hóa – Khử 4 bước

- **Chế độ Giáo viên `/?teacher=1`, Gộp bộ lọc Khối & Sidebar (`src/utils/teacherModePersist.js`, `src/App.jsx`):**
  - Tách module `src/utils/teacherModePersist.js` (giữ `src/utils/accessControl.js` sạch không chứa `localStorage`): tự nhận diện `/?teacher=1` và chuẩn hóa fallback `/teacher=1` → `/?teacher=1`, lưu bền vững `chemgames_teacher_mode = '1'` trong `localStorage` để F5 giữ nguyên trạng thái.
  - Header hiển thị pill trạng thái `👨‍🏫 Chế độ Giáo viên` (`data-testid="header-teacher-mode-pill"`) và nút **`"Thoát chế độ giáo viên"`** (`data-testid="exit-teacher-mode-btn"`): xóa `chemgames_teacher_mode`, tắt quyền GV và bỏ `teacher=1` khỏi URL nhưng **giữ nguyên các tham số khác** (`?grade=10&game=...&tab=...`).
  - Xóa bộ lọc Khối lớp trùng lặp thứ 2 trên Trang chủ (giữ duy nhất bộ lọc ở đầu Sidebar); nâng cấp Sidebar với gradient mờ dần + nút **`"Cuộn xem thêm ↓"`** (`data-testid="sidebar-scroll-more"`), đơn vị rõ ràng **`{count} câu`** kèm `title`, và nhãn phụ **`Ch. 7: Nhóm Halogen`** cho `Lab Nhận biết` khi đang lọc Lớp 10.
- **Main Hub Lộ trình 7 Chương + Chuyên đề Hóa học 10 KNTT (`src/App.jsx`, `OrbitalGame.jsx`, `BalanceGame.jsx`, `ThermoKineticsGame.jsx`, `LabGame.jsx`):**
  - Khi xem Trang chủ ở Lớp 10 (không ở chế độ phòng khóa chương `isRoomStudent`), hiển thị **Lộ trình 7 Chương Hóa 10 KNTT** (Chương 1 → Chương 7, trong đó Chương 3 có 2 nút vào nhanh `Lewis & Electron` & `Hydrogen & t°s`), thẻ **Chuyên đề `[CĐ]`**, và hàng tách riêng **`Ôn tập nền tảng (Dùng chung 8–12)`**; hỗ trợ deep-link `?grade=10&game=...&tab=...` nhảy thẳng vào đúng sub-tab. Giữ nguyên **16 trò chơi gốc** (`GAMES.length === 16`).
- **Đại tu Module Lewis (`src/components/games/LewisGame.jsx`, `src/components/shared/BondPolaritySlider.jsx`):**
  - Gộp `Thanh trượt Δχ (0 → 3,20)` và `Mô phỏng 3D tinh thể` (cả 2 đóng mặc định) lên **1 hàng ngang duy nhất** (`data-testid="lewis-utility-pills-row"`).
  - Thay hộp vàng `TeacherPanel` bằng **`CompactTeacherBar` (~44px, 1 dòng ngang)** (`data-testid="lewis-compact-teacher-bar"`) và xóa dropdown chọn chất trùng lặp → chỉ còn **duy nhất 1 `<select>` (`lewis-mol-select`)**.
  - Palette Nguyên tử 3 cột đồng nhất chống cắt đáy + **Chú giải màu** (`lewis-palette-legend`); bổ sung **Công cụ `[ Ion ]`** (`lewis-ion-tool-group`) hỗ trợ bọc ngoặc vuông `[ ]` + gán điện tích (`+`, `2+`, `3+`, `–`, `2–`, `0`) trực tiếp trên SVG Canvas; nút **`"⇄ Xem CTCT tương ứng"`** (`lewis-toggle-ctct-btn`); **Ghost Placeholder** khi bảng vẽ trống; chuẩn hóa nút **`"Chất kế tiếp →"`**, tên song ngữ KNTT và tooltip cho `e: X/Y`, `→: N`.
- **Sub-tab `⚡ Oxi hóa – Khử (4 bước KNTT)` trong Game 9 (`src/data/redoxFourStepData.js`, `src/components/games/RedoxFourStepPanel.jsx`, `src/components/games/BalanceGame.jsx`):**
  - Tạo dữ liệu thuần `src/data/redoxFourStepData.js` (9 PTHH kinh điển Lớp 10 KNTT, 0% HEX/CSS/LaTeX/`+I/-I/-C`, số oxi hóa viết dấu trước số sau, bảo toàn nguyên tử & electron 100%).
  - Component `RedoxFourStepPanel.jsx` hướng dẫn tuần tự 4 bước chuẩn SGK KNTT (Xác định số oxi hóa thay đổi → Chất khử/Chất oxi hóa → Quá trình nhường–nhận e đặt số oxi hóa ngay trên đầu nguyên tố & nhân chéo BCNN → Cân bằng hệ số & đối chiếu bảo toàn nguyên tử, có guard `scoredIds` chống farm điểm).
- **Kiểm thử & Build mới nhất:** Thêm `src/__tests__/grade10P0P1Upgrade.test.jsx` (9 tests, bao gồm nâng cấp **`[ ] Kéo bọc cụm`** kéo khoanh trực tiếp tạo `ionGroups` đa nguyên tử `NH₄⁺`/`SO₄²⁻`/`PO₄³⁻`, kéo nét ngoặc `[` / `]` dịch cả cụm, gán điện tích `+ / 2+ / 3+ / – / 2– / 3– / 0` góc trên-phải ngoài ngoặc `]`, vá đủ 6 lỗi UI kèm đồng bộ 2 chiều HUD `Bài X / 9` trên `RedoxFourStepPanel.jsx`, cùng 2 nâng cấp cuối: **(a)** điện tích ngoài ngoặc `[ ]` cỡ lớn chuẩn SGK + tự động bọc `[ ]` cho ion đa nguyên tử (`NH₄⁺`, `H₃O⁺`, `OH⁻`, `NO₃⁻`, `SO₄²⁻`, `CO₃²⁻`, `PO₄³⁻`) khi bấm `"Hiện đáp án"`, và **(b)** prop `inline={true}` trên `Chem3DViewerModal.jsx` nhúng trực tiếp sân khấu 3D trong `LewisGame.jsx`) — toàn bộ **39/39 test files, 259/259 tests PASS (100%)**, `npm run build` sạch **176 modules**.

### 8.7. Lộ trình kế tiếp (Đợt P2 Lớp 10 → Đồng bộ khối 8–9–11–12)

1. **Đợt P2 Lớp 10:**
   - Thêm nút **`"▶ Chạy tự động (Cl₂ → NaF)"`** và **`"⚖ So sánh HF (1,78) vs HCl (0,96)"`** trên `BondPolaritySlider`.
   - Thêm nút **`"▶ Bắt đầu hướng dẫn"` / `"Nạp mẫu H₂O"`** ngay trên Ghost Placeholder khi bảng vẽ `LewisGame` còn trống.
   - Bổ sung mini-module tương tác **Chuyên đề 2: Phòng chống cháy nổ**.
   - Lọc dữ liệu đúng phạm vi `grade=10` trên các game dùng chung `8–12` (`Trọng tâm 8–12`, `Mol`, `Kim loại – Phi kim`, `Bingo 4.0`).
2. **Đồng bộ giao diện sang KHTN 8–9 và Hóa 11–12:**
   - Nhân bản chuẩn **Lộ trình theo Chương trên Main Hub**, `CompactTeacherBar` và chuẩn ký hiệu Unicode sang các khối lớp còn lại (giữ nguyên toàn vẹn game `CTCT & Đồng phân` ở Lớp 12).

### 8.8. Mở khóa thêm e⁻ chế độ Ion, Tự động kiểm tra khung `[ ]` & Tinh chỉnh UI `[SO₃]²⁻` (`LewisGame.jsx`)

- **Đã hoàn thành đợt trước (Ưu tiên số 1 + Phần 2 — `src/components/games/LewisGame.jsx`, `src/__tests__/lewisIonValidation.test.jsx`):**
  - Mở khóa 2 nút **`• 1e lẻ`** (`lewis-tool-e1`) và **`•• 1 cặp e`** (`lewis-tool-e2`) cùng bộ nút `+1e / −1e / +2e` trong ngữ cảnh Ion (`hasIonContext`), kể cả khi `Auto e tự do` đang BẬT ở Chế độ Giáo viên; theo dõi số e⁻ thêm bằng `ionAddedE`, tự ghép cặp hoàn chỉnh và đổi nhãn thiếu e⁻ (`1`) sang `✓` khi đạt Octet.
  - Tô màu chấm e⁻ nhận thêm trên ion âm màu xanh dương **`#2563EB`** (`data-ion-added="true"`) trùng màu nhãn điện tích âm; đặt `pointer-events-none` cho handle kéo khung `[` / `]` khi đang bật `• 1e lẻ` hoặc `•• 1 cặp e` để tránh kéo nhầm khung; đảm bảo `Hoàn tác` lùi đúng từng bước thêm e⁻.
  - Bổ sung 2 hàm thuần dùng chung **`normalizeIonChargeInput`** (chuẩn hóa linh hoạt ô nhập tay `lewis-manual-charge-input`) và **`evaluateIonBracketGroup`** (tính `e_cần = Σ(e hóa trị) − q`, `e_vẽ` không đếm trùng mũi tên `→`, kiểm tra Octet/Duet và `FC` chia đôi đúng cặp e⁻ cho–nhận với `ΣFC = q`), hiển thị qua banner mềm **`lewis-ion-validation-banner`** (không khóa bước trung gian), toggle **`Octet mở rộng`** (`lewis-expanded-octet-btn`, mặc định TẮT cho Hóa 10 cơ bản), tooltip rõ nghĩa nhãn `Thiếu e⁻ / LK (Octet)` khác `FC`, và bộ kiểm thử `src/__tests__/lewisIonValidation.test.jsx`.
- **Đã tinh chỉnh & rà soát đợt này:**
  - **5 tinh chỉnh UI trên `[SO₃]²⁻`:**
    1. *Viền khung `[ ]` chưa đổi sang xanh lá khi hợp lệ:* Nguyên nhân do nhánh `isGrpSel ? '#E84A27'` đứng trước `grpVal?.ok ? '#059669'`, nên khi khung vẫn đang được chọn màu đỏ cam luôn ghi đè màu xanh lá → đã đảo ưu tiên `grpVal?.ok ? '#059669'` lên đầu tiên (giữ độ dày `strokeWidth={2.8}` khi đang chọn).
    2. *Cụm đếm `→: 1` ở góc trên phải khung vẽ bị sát/mờ nét:* Chuyển pill thống kê sang `inline-flex items-center gap-1.5 whitespace-nowrap`, tách rõ các dấu `·` và thay `underline` sát chân chữ trên `lewis-dative-stat` bằng `border-b border-dotted border-slate-500 leading-tight`.
    3. *Placeholder ô nhập điện tích bị cắt chữ:* Rút gọn placeholder của `lewis-manual-charge-input` thành `"vd: 2−, +1"`.
    4. *Tránh 2 công cụ cùng active ở cột trái:* Khi bật `• 1e lẻ` / `•• 1 cặp e`, hạ nền active của `[ ] Bọc 1 NT` và `[ ] Kéo bọc cụm` xuống nền phụ nhẹ (`bg-purple-100/80 text-[#1B263B] border-purple-300`), chỉ giữ sáng nút điện tích đang chọn (vd `2−`) để nhắc ngữ cảnh ion.
    5. *Đồng nhất dấu trừ Unicode `−` (`\u2212`) trên banner:* Bổ sung helper `formatUnicodeSigned` và `formatUnicodeChargeDisplay` áp dụng đồng nhất cho `ΣFC`, `q` và chi tiết `FC` (vd `ΣFC = −2 = q (2−)`).
  - **Rà soát 3 case biên:**
    1. *`SO₃²⁻` khi BẬT `Octet mở rộng` (`S=O` + `2 S–O`):* **Đã vá** — bổ sung tham số `allowExpandedOctet` vào `validateBondQuota` (cho phép `S, P, Cl, Br, I, Xe` nối tới 6 bậc LK) và nới `octetTarget = 12` trong `adjustLoneE` để thêm 1 cặp e⁻ lên `S` đạt `10 e⁻` (`FC(S) = 0`, `26/26 e⁻`) cả khi Auto e BẬT lẫn TẮT.
    2. *Trọn vòng `H₂SO₃ → [SO₃]²⁻` với `Kiểm tra` & `Hoàn tác`:* **Pass** — đã kiểm thử đủ 2 nhịp Hoàn tác (`26/26 → 25/26 → 24/26`, chấm xanh `2 → 1 → 0`, nhãn `1` `0 → 1 → 2`, giữ nguyên khung `[ ]`) và nút `Kiểm tra` báo hợp lệ `[SO₃]²⁻`.
    3. *Đa khung ion trên cùng bảng (`[Na]⁺ [OH]⁻`, `[NH₄]⁺ [Cl]⁻`):* **Đã vá** — mở rộng `standaloneCustomIonCheck` và `handleCheck` hỗ trợ chấm độc lập từng khung khi toàn bộ nguyên tử trên bảng được phủ bởi nhiều khung `[ ]` (và ưu tiên hiển thị công thức `[OH]⁻` thay vì `[HO]⁻`).
- **Kết quả kiểm thử & build mới nhất:** `npx vitest run --no-isolate --testTimeout=15000` đạt **40/40 test files, 263/263 tests PASS (100%)** (`lewisIonValidation.test.jsx`: 4/4 tests) · `npm run build` sạch lỗi (**176 modules**).
- **Ghi chú / tồn đọng cho phiên sau:**
  - Bộ test `src/__tests__/lewisSaltSwitchAndHBondClear.test.jsx` lặp render nhiều muối trong 1 `it()` nên đôi lúc sát ngưỡng timeout mặc định 5000ms khi máy tải cao; nên chạy kèm `--testTimeout=15000` hoặc tách nhỏ test ở đợt bảo trì sau.
  - Tiếp tục triển khai các hạng mục **Đợt P2 Lớp 10** ở Mục 8.7 (`BondPolaritySlider` auto-play & so sánh `HF` vs `HCl`, nút nạp mẫu nhanh trên Ghost Placeholder, mini-module Chuyên đề 2: Phòng chống cháy nổ).

### 8.9. Nâng cấp Ô lượng tử (AO) Chương 1: `Ge (Z = 32)` & `4p`, Đảo `3d ↔ 4s`, Sơ đồ năng lượng & Mô phỏng rút e (`OrbitalGame.jsx`, `OrbitalEnergyAndIonSim.jsx`)

- **Giải mã phân bổ ion chuyển tiếp:** 6 ion chuyển tiếp (`Cr³⁺`, `Fe²⁺`, `Fe³⁺`, `Cu⁺`, `Cu²⁺`, `Zn²⁺`) thuộc `src/data/grade12.js` (`grade: 12, chapterId: 'k12_c8'`), nên khi lọc `Lớp 10` hàng thẻ ion hiển thị 10 ion nhóm A tới `Ca²⁺` / `S²⁻` và hiển thị đủ 16 ion khi chọn `Tất cả` hoặc `Lớp 12`.
- **Ưu tiên 1 — Mở rộng phân lớp `4p` (3 ô), thêm `Ge (Z = 32)` & Nút gạt 2 chế độ xếp (`src/data/grade10.js`, `src/components/games/OrbitalGame.jsx`):**
  - Bổ sung `4p` (3 ô, `n = 4, l = 1, n + l = 5`) vào `ORBITAL_SUBSHELLS`, chỉ hiển thị tự động khi `Z > 30` (hoặc khi bật nút `+ Mở rộng 4p (3 ô)`), giữ gọn giao diện cho các nguyên tố `Z ≤ 30`.
  - Thêm thẻ nguyên tố trung hòa **`Ge (Z = 32)`** (`orb_10_ge`, `1s² 2s² 2p⁶ 3s² 3p⁶ 4s² 3d¹⁰ 4p²` → cấu hình theo lớp `[Ar] 3d¹⁰ 4s² 4p²`, `outerE = 4`, `unpairedE = 2`): bộ đếm `32 / 32 e`, nút `Đáp án mẫu` điền đúng quy tắc Hund ở `4p` (`↑ | ↑ | _`) và chấm chính xác 2 câu chốt nhanh (`4` và `2`).
  - Thêm thanh gạt **`orbital-order-mode-toggle`** chuyển mượt giữa **① Thứ tự điền e (mức năng lượng)** (`1s | 2s 2p | 3s 3p | 4s | 3d | 4p` kèm chỉ số `n+l`) và **② Xếp theo lớp (cấu hình e)** (`3d` đảo sang trước `4s`, gom khung theo `Lớp 1 (K) → Lớp 4 (N — ngoài cùng)`, tô sáng cả `4s²` và `4p²` = `4e` ngoài cùng cho `Ge`), **giữ nguyên toàn bộ electron đã điền** khi gạt qua lại và kèm dòng ghi nhớ giải thích ngắn bên dưới.
- **Ưu tiên 2 — Sơ đồ phân mức năng lượng SVG & Mô phỏng tương tác rút e (`src/components/games/OrbitalEnergyAndIonSim.jsx`, `src/components/games/OrbitalGame.jsx`):**
  - **Sơ đồ năng lượng (`orbital-energy-diagram-panel`, gập mặc định):** Nút `▾ Sơ đồ năng lượng` mở SVG bậc thang trục dọc `E` (`1s → 4p`) đồng bộ trực tiếp mũi tên `↑` / `↑↓` với bảng ô AO, kèm nút so sánh trượt động **`Lúc đang điền (4s < 3d < 4p)` ↔ `Khi 3d đã có e (3d < 4s < 4p)`** và mini-tab **`Đường chéo Klechkowski`**.
  - **Mô phỏng rút e `"Mất e thì mất từ đâu?"` (`orbital-ion-sim-panel`, toggle `⚡ Mất e từ đâu?`):** Thanh quy tắc `Điền: 4s → 3d → 4p · Mất: 4p → 4s → 3d` kèm cụm nút `−1e | +1e | Đặt lại`, tô đỏ + mũi tên `↗ −1e` tại đúng ô vừa mất e và cập nhật realtime ký hiệu ion, cấu hình e, số e còn lại & e độc thân cho `Ge` (`4p → 4s`: `Ge²⁺ → Ge⁴⁺`), `Fe` (`4s → 3d` ghép đôi `↑↓`: `Fe²⁺ [Ar] 3d⁶ → Fe³⁺ [Ar] 3d⁵`), `Cr` (`4s¹ → 3d`: `Cr³⁺`), `Cu` (`4s¹ → 3d`: `Cu⁺ → Cu²⁺`). Khi bấm `Thoát mô phỏng`, trả về nguyên trạng bài học đang làm.
- **Kiểm thử & Build mới nhất:** Thêm `src/__tests__/orbitalGeAndSim.test.jsx` (3 tests) và cập nhật số lượng nguyên tử trung hòa trong `src/__tests__/orbitalIon.test.js` (`14 → 15`) — toàn bộ `npx vitest run --no-isolate --testTimeout=15000` đạt **41/41 test files, 266/266 tests PASS (100%)**, `npm run build` sạch **177 modules**.
- **Ghi chú / tồn đọng:**
  - Chế độ rút gọn `[Ar] 3d 4s` cho các ion chuyển tiếp Lớp 12 (`Z > 20`, `charge > 0`) giữ nguyên bố cục tối giản như cũ để không làm rối phần luyện thi Ch. 8 Lớp 12; có thể mở rộng thêm nút gạt Sơ đồ năng lượng cho chế độ Sandbox ở đợt sau nếu cần.

### 8.10. Mở rộng 7 nguyên tố trung hòa (`K → Br`), Tách nhóm Nguyên tử / Ion & Chuẩn hóa câu chữ Sơ đồ năng lượng

- **Bổ sung 7 nguyên tố trung hòa vào `src/data/grade10.js` (sắp xếp theo Z tăng dần, nâng tổng lên 22 nguyên tử trung hòa):** `K (Z = 19, [Ar] 4s¹, outerE = 1, unpairedE = 1)`, `Ca (Z = 20, [Ar] 4s², 2, 0)`, `Sc (Z = 21, [Ar] 3d¹ 4s², 2, 1)`, `Mn (Z = 25, [Ar] 3d⁵ 4s², 2, 5)`, `Zn (Z = 30, [Ar] 3d¹⁰ 4s², 2, 0)`, `As (Z = 33, [Ar] 3d¹⁰ 4s² 4p³, 5, 3)` và `Br (Z = 35, [Ar] 3d¹⁰ 4s² 4p⁵, 7, 1)` — tự động mở `4p` cho `As, Br` và hỗ trợ rút e `Mn → Mn²⁺ ([Ar] 3d⁵)`, `Zn → Zn²⁺ ([Ar] 3d¹⁰)` mất `4s` trước `3d`.
- **Tách riêng 2 nhóm hàng thẻ chọn (`src/components/games/OrbitalGame.jsx`):** Tách `Nguyên tử trung hòa (22)` (`orbital-neutral-group`) và `Ion (10)` (`orbital-ion-group`) thành 2 hàng có nhãn riêng; bổ sung ghi chú ở HDSD 1 về 6 ion chuyển tiếp ở bộ lọc `Tất cả / Lớp 12` hoặc trong nút `⚡ Mất e từ đâu?`.
- **Tinh chỉnh câu chữ trên `src/components/games/OrbitalEnergyAndIonSim.jsx`:** Đổi nhãn khung cam chế độ đầu thành `"Quy tắc điền (xét AO trống): E(4s) < E(3d)"` và chuẩn hóa giải thích trạng thái `"Khi 3d đã có electron"` phân biệt rõ nhóm có `4p` (`4p → 4s → 3d`: `Ge, As, Br`) với nhóm không có `4p` (`4s` trước `3d`: `Fe, Cr, Cu, Mn, Zn`).
- **Tinh chỉnh UX/sư phạm bổ sung (`OrbitalEnergyAndIonSim.jsx`, `OrbitalGame.jsx`):** (1) Thêm cảnh báo mềm nền vàng nhạt (`orbital-sim-soft-warning`, `getIonRemovalSoftWarning`) khi rút vượt mốc cấu hình ion bền thực tế (vd `Ge⁴⁺ [Ar] 3d¹⁰`, `Zn²⁺ [Ar] 3d¹⁰`, `Fe³⁺ [Ar] 3d⁵`) hoặc rút e ở phi kim (`As`, `Br`…); (2) Đổi viền nhấn cặp đảo `4s ↔ 3d` trên SVG bậc thang sang màu xanh dương (`#3B82F6` / `#2563EB`) để màu đỏ đậm (`#DC2626`) + `↗ −1e` chỉ nổi bật duy nhất trên ô vừa mất e; (3) Tự động chuyển dải ô sang chế độ `② Xếp theo lớp (cấu hình e)` khi bật `⚡ Mất e từ đâu?` và khôi phục chế độ cũ khi thoát mô phỏng.
- **Kiểm thử & Build mới nhất:** Cập nhật `src/__tests__/orbitalIon.test.js` (`22` nguyên tử trung hòa) & mở rộng `src/__tests__/orbitalGeAndSim.test.jsx` (4 tests) — toàn bộ `npx vitest run --no-isolate --testTimeout=15000` đạt **41/41 test files, 267/267 tests PASS (100%)**, `npm run build` sạch **177 modules**.

### 8.11. Mở khóa Mô phỏng ion 2 chiều (`−1e` Cation ↔ `+1e` Anion) trên `OrbitalEnergyAndIonSim.jsx` & `OrbitalGame.jsx`

- **Giao diện & Thanh quy tắc 2 chiều:** Đổi tiêu đề sang `Mô phỏng ion: "Mất / Nhận e ở đâu?"`, thanh quy tắc nêu rõ `Mất e (−1e): 4p → 4s → 3d (lớp n ngoài cùng trước) · Nhận e (+1e): điền tiếp theo 4s → 3d → 4p (đúng Hund)`, và bật nút `Đặt lại` bất cứ khi nào `e ≠ Z`.
- **Logic 2 chiều tách lịch sử (`ionSimRemovedStack` / `ionSimAddedStack` + `addOneElectronStep`):**
  - Khi `e < Z` (cation): bấm `+1e` trả lại đúng electron vừa rút (vd `Fe²⁺ [Ar] 3d⁶` → `[Ar] 3d⁶ 4s¹`, không điền vào `3d`).
  - Khi `e ≥ Z` (trung hòa / anion): bấm `+1e` điền tiếp theo thứ tự năng lượng & quy tắc Hund (`Ge → Ge⁻` 3e độc thân; `As → As³⁻` `[Ar] 3d¹⁰ 4s² 4p⁶`; `Br → Br⁻` 36e, 0e độc thân), có trần khí hiếm theo chu kì (`2p⁶/10e`, `3p⁶/18e`, `4p⁶/36e`); bấm `−1e` khi `e > Z` tháo ngược lại đúng electron vừa nhận.
  - Đánh dấu trực quan ô vừa nhận e bằng viền/nền xanh lá + nhãn **`↙ +1e`** (đồng bộ cả bảng AO lẫn SVG bậc thang năng lượng), phân biệt rõ với ô vừa mất e màu đỏ đậm **`↗ −1e`**.
- **Phản hồi sư phạm 2 chiều (`getIonSimStatusFeedback`):** Đạt cấu hình khí hiếm bền hợp lý (`Br⁻, As³⁻, Cl⁻, S²⁻, P³⁻, F⁻, O²⁻, N³⁻`) hiện ghi chú xanh lá nhẹ (`orbital-sim-stable-note`: `"Đạt cấu hình khí hiếm bền!"`); kim loại/á kim nhận e tạo anion hoặc vượt mức thường gặp hiện cảnh báo vàng nhẹ (`orbital-sim-soft-warning`).
- **Tinh chỉnh UI bổ sung (`OrbitalGame.jsx`):** (1) Tăng khoảng đệm `mb-5` dưới hàng tiêu đề lớp khi bật mô phỏng ion để nhãn nổi `↙+1e` / `↗−1e` phía trên ô `4p⁶` không chạm mép dưới badge `8e` (`Ge⁴⁻`); (2) Khi vừa tháo e từ `4p` về trạng thái trống (`Cu²⁻ → Cu⁻`), giữ hiển thị 3 ô `4p` trống với viền đỏ + `↗−1e` (`keep4pForSim`) và ghi rõ `"(4p hiện đã trống)"`, đồng thời tự ẩn lại `4p` khi tháo tiếp từ `4s` (`Cu⁻ → Cu`).
- **Kiểm thử & Build mới nhất:** Mở rộng `src/__tests__/orbitalGeAndSim.test.jsx` (5 tests) — toàn bộ `npx vitest run --no-isolate --testTimeout=15000` đạt **41/41 test files, 268/268 tests PASS (100%)**, `npm run build` sạch **177 modules**.

### 8.12. Đồng bộ `Bản chất Ion (⚡)` ↔ `CTCT Octet quy ước` cho 8 hợp chất ion đơn giản (Game 5) & Di chuyển thẻ đếm `Đã điền` (Game 1)

- **Game 5 — `5. Lewis & Electron` (`src/data/lewisData.js`, `src/components/games/LewisGame.jsx`, `src/__tests__/lewisBinaryIonicModeSwitch.test.jsx`):**
  - Bổ sung cặp nút chuyển chế độ **`Bản chất Ion (⚡)` ↔ `CTCT Octet quy ước`** (`lewis-saltmode-tabs`, mặc định `Bản chất Ion (⚡)` khi mở chất mới) cho đủ **8 hợp chất ion đơn giản đầu tiên** (`NaCl`, `NaF`, `KBr`, `MgO`, `MgF₂`, `MgCl₂`, `Na₂S`, `CaF₂`), đồng bộ với cơ chế của 12 muối gốc acid `isSalt` từ chất số 9 trở đi (giữ nguyên toàn bộ 12 `isSalt`, không gán `isSalt: true` cho 8 chất `isIonic`).
  - **Quy ước hiển thị & chấm bài trên cả 3 tab:**
    - *Chế độ `Bản chất Ion (⚡)`:* Tab 1 (`Công thức electron`) & Tab 2 (`Công thức Lewis`) hiển thị cation kim loại (`+`, `2+`, `0e`), anion phi kim (`−`, `2−`, đủ `8e` octet) và tia điện tĩnh điện `⚡`; Tab 3 (`CTCT`) giữ trạng thái ion & tia `⚡` (ẩn chấm e tự do, không vẽ gạch cộng hóa trị sai bản chất).
    - *Chế độ `CTCT Octet quy ước`:*
      - **Tab 1 (`Công thức electron`):** vẽ đủ các cặp e dùng chung nằm giữa kim loại – phi kim (`1` cặp cho liên kết đơn, `2` cặp cho nối đôi `Mg=O`) kết hợp các cặp e tự do quanh phi kim đủ octet; mọi nguyên tử đạt `✓` (không hiện badge thiếu e `1`, `2`).
      - **Tab 2 (`Công thức Lewis`):** chuyển cặp e dùng chung thành nét gạch nối đơn (`–`) hoặc đôi (`=` cho `Mg=O`) kèm các cặp e tự do quanh `Cl, F, Br, O, S`.
      - **Tab 3 (`CTCT`):** ẩn toàn bộ chấm e tự do, giữ khung gọn gàng (`Na–Cl`, `Na–F`, `K–Br`, `Mg=O`, `F–Mg–F`, `Cl–Mg–Cl`, `Na–S–Na`, `F–Ca–F`) và đồng bộ ngay bộ đếm `σ`, `π`, `e` kèm dải ghi chú sư phạm `lewis-ionic-mode-note`.
  - **Ghi chú kỹ thuật (`LewisGame.jsx`):** Trong `onChange` của `lewis-saltmode-tabs`, riêng với 8 hợp chất `mol.isIonic`, khi bảng vẽ đang có cấu trúc/đáp án (`edges.length > 0` hoặc `teacherMode && nodes.length > 0`) sẽ gọi thẳng `mol.sample(nextMode)` để chuyển đổi tức thì giữa `⚡` và gạch quy ước thay vì xóa trắng `edges` gây đứt rời nguyên tử; 12 muối `mol.isSalt` giữ nguyên cơ chế reset `edges = []`.
- **Game 1 — `1. Ô lượng tử & BTH` (`game=orbital`, `src/components/games/OrbitalGame.jsx`):**
  - Di chuyển thẻ đếm **`Đã điền: X / Y e`** (`orbital-e-counter`) từ góc phải phía trên (cạnh danh sách `Nguyên tử trung hòa`) xuống **góc phải phía trên khung điền ô lượng tử** (cùng hàng với dòng hướng dẫn `"Bấm từng ô lượng tử để xoay vòng..."`, badge `Pauli: tối đa 2e ngược spin ↑↓ / AO`, `▾ Sơ đồ năng lượng` và `⚡ Mất / Nhận e`) giúp học sinh vừa bấm ô vừa theo dõi số electron trực tiếp, gọn gàng.
- **Kiểm thử & Build mới nhất:** Thêm `src/__tests__/lewisBinaryIonicModeSwitch.test.jsx` (3 tests) — tổng hệ thống **42/42 test files, 271/271 tests PASS (100%)**, `npm run build` sạch **177 modules**.

### 8.13. Mở rộng Ngân hàng Oxi hóa – Khử & Ẩn `x, y, n`, Nâng cấp đồ họa van der Waals, Thử thách Bước 7 Chương 5 & Chốt UI/UX

- **Module 9 — Cân bằng PTHH / Oxi hóa – Khử Lớp 10 & Lý thuyết Bài 15 (`BalanceGame.jsx`, `SymbolicBalanceCard.jsx`, `RedoxPracticePanel.jsx`, `RedoxLesson15Panel.jsx`, `balancingData.js`, `symbolicBalanceData.js`):**
  - **`src/data/balancingData.js`:** Bổ sung **13 phương trình OXH–K Lớp 10** (`bal_10_41` → `bal_10_53`), nâng tổng Lớp 10 lên **53 PT nguyên** (**51 OXH–K** + 2 không OXH–K; toàn bộ `DATA_BALANCE` đạt **103 PT**, gồm **69 PT OXH–K**). Phân bổ đầy đủ 5 dạng Lớp 10 (mỗi dạng tối thiểu 7 câu, sắp xếp tăng dần độ khó, 0 trùng lặp theo `getEquationCanonicalKey`): **Dạng 1** (`basic_sub`: 11), **Dạng 2** (`dual_role`: 13), **Dạng 3** (`separate_env`: 12, gồm `bal_10_50`: `5K₂SO₃ + 2KMnO₄ + 6KHSO₄ → 9K₂SO₄ + 2MnSO₄ + 3H₂O` kèm hệ 3 ẩn môi trường `a, b, c`), **Dạng 4** (`disproportionation`: 8), **Dạng 5** (`intramolecular`: 7). Bổ sung `DIFFICULTY_LEVEL_META` (`Cơ bản` / `Trung bình` / `Nâng cao`) gắn trên `levelTag`, giữ nguyên `difficulty` nguyên `1..5` cho các test khung chương trình.
  - **`src/data/symbolicBalanceData.js`:** Mở rộng **Dạng 6 (Cân bằng chứa ẩn `x, y, n`)** lên trọn bộ **19 PT** (`sym_10_01` → `sym_10_19`) chia 4 bậc tăng dần (**13 câu ẩn cơ bản `x, y, n`** + **6 câu giảm nhiều nấc theo tỉ lệ `x : y`**), đầy đủ `symA`, `symbolicHalfReactions`, `symbolicAtomChecks`, `environmentNote`, `ratioNote` và `twoMethodsGuide` (Cách 1 gộp quá trình khử theo `x : y` · Cách 2 tách 2 PT độc lập).
  - **`src/components/games/BalanceGame.jsx` & `SymbolicBalanceCard.jsx`:** Hiển thị badge mức độ (`Cơ bản` / `Trung bình` / `Nâng cao`), thanh lọc con Dạng 6 (`Tất cả ẩn (19)` | `Ẩn cơ bản x, y, n (13)` | `Nhiều nấc tỉ lệ x : y (6)`), khối chuyển tab 2 cách giải cho 6 câu nhiều nấc, và export `evalSimpleAlgebra` phục vụ kiểm thử bảo toàn nguyên tố tự động theo nhiều bộ số nguyên dương `(x, y, n)`.
  - **`src/components/games/RedoxLesson15Panel.jsx`:** Bổ sung khối **Mở rộng nâng cao: Môi trường đại số (`KHSO₄`) & Giảm nhiều nấc (`NO + N₂O`)** ngay trong Mục III với 4 bước lập hệ `(a, b, c)` (`12 + a = 2b`, `a = 2c`, `5 + a = b + 2` → `a = 6, b = 9, c = 3`), đối chiếu Cách 1 / Cách 2 cho `Al + HNO₃ (NO : N₂O = x : y)` và 2 nút **`Luyện câu này →`** nhảy thẳng sang `bal_10_50` và `sym_10_15`.
  - **Fix layout 2 cột & `sticky` (`BalanceGame.jsx`, `SymbolicBalanceCard.jsx`, `RedoxPracticePanel.jsx`):** Đổi wrapper cột phải sang `lg:sticky lg:top-[116px] lg:max-h-[calc(100vh-128px)] lg:overflow-y-auto flex flex-col py-1` + thẻ con bọc nội dung dùng `my-auto` (bỏ `lg:justify-center` trên thẻ cuộn để không bao giờ bị header che/cắt mép trên PTHH). Đưa toggle `Luyện từng bước e / Cân nhanh hệ số` gọn cùng hàng tiêu đề PTHH; khóa `flex-nowrap overflow-x-auto` + `whitespace-nowrap shrink-0` trên 2 hộp `Chất khử:` / `Chất oxi hóa:` của `RedoxPracticePanel.jsx` chống rớt nút xuống dòng.
- **Module 6 — LK Hydrogen & van der Waals (`IntermolecularGame.jsx`, `IntermolecularTheorySvgs.jsx`, `index.css`):**
  - **`src/index.css`:** Bổ sung keyframes `vdwBreathe` (dao động nhẹ đám mây e⁻), `vdwDashPulse` (nhấp nháy nét đứt lực hút van der Waals) và lớp `.vdw-smooth` (tôn trọng `prefers-reduced-motion`).
  - **`src/components/games/IntermolecularTheorySvgs.jsx`:** Nâng cấp `VanDerWaalsNatureInteractiveSvg` với đủ **4 chế độ tương tác** (`⚖ Cân bằng (đối xứng)`, `⚡ Xô lệch tức thời` trễ cảm ứng `0,4s` + nút chạy lại, `🔄 Lưỡng cực chung` có Play/Pause + tốc độ `Chậm 0,5x / Vừa 1x` + chỉ báo 4 chấm pha gọn + cleanup timer sạch, `So sánh He vs Xe` có nút `⚡ Kích thích lệch`). Thẩm mỹ đồ họa mới: `viewBox` thoáng (`0 0 640 250` và `0 0 640 264`), đám mây e⁻ mềm `radialGradient` tan ra `0%` + viền mảnh mờ (`stroke-opacity: 0.26`, `stroke-width: 1.2`), phân cực phủ rộng xanh trời (`δ⁺`) ↔ san hô/đỏ cam (`δ⁻`), 8 chấm e⁻ (phân bố đều khi đối xứng và dồn mật độ `2–6` khi lệch), hạt nhân cầu cam/vàng hổ phách gradient, pill `δ⁺`/`δ⁻` đặt hẳn phía trên bên ngoài đám mây, bỏ chữ viết tắt dính trên cực, và 3 đường nối lực hút mềm (1 thẳng giữa + 2 cong nhẹ) nối trực tiếp mép đám mây. Mô hình **`n-pentane` vs `neopentane`** tích hợp nút `🧲 Kéo lại gần / ↔ Tách ra xa`, nới vòng nét đứt `r = 56` và lùi 4 nhãn `CH₃` nét rõ vào trong có nền trắng. Biểu đồ **2 bẫy nâng cao** dùng **thang tuyến tính chung `-100 °C → +100 °C`** có vạch mốc `0 °C` mảnh ở giữa.
  - **`src/components/games/IntermolecularGame.jsx`:** Giữ bố cục 2 cột song song (`lg:col-span-6` / `lg:col-span-6`) và đồng bộ 2 chiều tức thời giữa 4 chế độ cột trái với 3 mục mở rộng cột phải; thống nhất 1 bộ số liệu duy nhất (0 số kép `/`): **Halogen** `F₂ (-188,1 °C) < Cl₂ (-34,0 °C) < Br₂ (58,8 °C) < I₂ (184,3 °C)`, **Khí hiếm** `He (-268,9 °C) < Ne (-246 °C) < Ar (-186 °C) < Kr (-153 °C) < Xe (-108,1 °C) < Rn (-62 °C)` (`+160,8 °C`), **Cặp 1** `CCl₄ (76,7 °C) > CHCl₃ (61,2 °C)` (`Cao hơn +15,5 °C`), **Cặp 2** `CH₃F (-78,3 °C) > C₂H₆ (-89,0 °C)` (`Cao hơn +10,7 °C`).
- **Module 11 — Năng lượng & Tốc độ PƯ (Chương 5 — Bước 7) & Header chung (`EnthalpySevenStepTheory.jsx`, `App.jsx`):**
  - **`src/components/games/EnthalpySevenStepTheory.jsx`:** Nâng cấp **Bước 7 — 4 Lỗi sai hay gặp khi làm bài** sang dạng **Thử thách tương tác chọn đáp án `A / B / C`**:
    - Mặc định khi vào hoặc chuyển từ Bước 1–6 quay lại Bước 7 tự động reset về trạng thái thử thách: tiêu đề đen trung lập (`Thử thách 1` → `Thử thách 4`), hiển thị `Đề bài & Dữ kiện` (bọc từng cụm giá trị bằng `inline-block whitespace-nowrap` chống gãy dòng sau dấu `=`) + câu hỏi ngắn + 3 phương án `A / B / C` trung lập; **ẩn hoàn toàn** tên bẫy, `Công thức / Quy tắc gốc`, `❌ Sai` và `✅ Đúng`.
    - Khi bấm chọn 1 đáp án: đổi tiêu đề sang tên lỗi chuẩn (gồm **`Lỗi 3 · Nhầm dạng thù hình / đơn chất chưa bền nhất`**), tô màu nút đúng/sai, hiện trạng thái `✅ Chuẩn xác — không dính bẫy!` / `🚨 Dính bẫy rồi!`, mở đồng thời `Công thức / Quy tắc gốc` + `❌ Sai` (tùy biến theo đúng bẫy của phương án vừa chọn) + `✅ Đúng` và nút `↻ Thử lại thẻ này`.
    - Thanh banner header Bước 7 hiển thị bộ đếm **`Đã đúng: X/4`**, nút **`↻ Làm lại 4 câu`** và nút tổng **`👁 Hiện tất cả đáp án` / `🙈 Ẩn tất cả về chế độ thử thách`**.
  - **`src/App.jsx`:** Thu gọn padding/gap thanh công cụ header (`px-3 sm:px-4`, `gap-1.5 min-w-0 max-w-full`) và nút `Thoát chế độ giáo viên` (`px-2 py-1 whitespace-nowrap shrink-0`) chống cắt mép phải trên màn hình laptop.
- **Kiểm thử tự động & Build mới nhất:** Cập nhật `src/__tests__/balancingData.test.js`, `src/__tests__/hk1BasicCh3.test.js`, `src/__tests__/intermolecularGame.test.js`, `src/__tests__/hk2Ch5Ch6.test.js` — toàn bộ `npx vitest run --no-isolate --testTimeout=15000` đạt **42/42 test files, 274/274 tests PASS (100%)**, `npm run build` sạch lỗi (**186 modules**).

### 8.14. Cập nhật kiến trúc, UI/UX & Dữ liệu (12/2026) — Đọc Phổ IR (4 bước), Bơm ngân hàng Ch. 5–6 (74 câu) & Audit toàn Hub

#### 1. Quy chuẩn Layout & HUD cho các tab Lý thuyết (Global UX Spec)
- **Phân cấp giao diện:** Thanh chuyển tab chính (giữa các chế độ Lý thuyết / Sơ đồ / Mô phỏng / Luyện tập) luôn đặt **trên cùng**, ngay dưới tiêu đề module.
- **Ẩn HUD khi đọc lý thuyết (`isTheoryViewActive` + `onTheoryViewChange`):** Tại `src/App.jsx` và tất cả các module có tab Lý thuyết/Sandbox (`NomenclatureGame`, `BalanceGame`, `LabGame`, `IsomerGame`, `LewisGame`, `IntermolecularGame`, `HybridizationGame`, `ThermoKineticsGame`, `IRGame`), khi mở tab Lý thuyết phải:
  - Ẩn hoàn toàn thanh `speedrun-mode-bar` (`Luyện tập thường / Tốc độ 60s / 90s`) và tạm dừng đếm ngược nếu đang chạy.
  - Ẩn `GameHUD` (banner số câu, nút Câu tiếp, đồng hồ, điểm số) và tự động tạm dừng timer nền (`useGameTimer`).
  - Tự động reset tab/bộ lọc phụ thuộc khối lớp khi đổi khối `8–9–10–11–12` (vd: `BalanceGame` thoát tab Lớp 10 về `quick`, `NomenclatureGame` tính `effectiveSelectedTopics` đồng bộ không nháy rỗng).
- **Bộ lọc động & Responsive:**
  - Các bộ lọc Độ khó / Dạng bài (`MoleGame`, `MetalGame`, `PeriodicTrendGame`, `IntermolecularGame`, `ThermoKineticsGame`) tính count động, tự ẩn nút `(0)` và tự reset về `'all'` khi đổi chủ đề/khối lớp.
  - `SearchableQuestionSelect` trong `src/components/SharedUI.jsx` đã thu gọn `min-w` co giãn an toàn trên màn hình `1366×768`.

#### 2. Quy chuẩn Dữ liệu, Đọc Phổ IR & Ngân hàng câu hỏi
- **100% Unicode thuần:** Toàn bộ công thức hóa học và ký hiệu mũ trong `src/data/*` dùng Unicode thuần (VD: `ΔᵣH°₂₉₈`, `ΔfH°₂₉₈`, `Eₐ`, `H₂O`, `SO₄²⁻`, `Fe³⁺`, `2ⁿ⁻²`, `γⁿ`, `→`, `⇌`). Tuyệt đối không dùng cú pháp toán LaTeX và đã dọn sạch các ký tự mũ `^` thô còn sót; cập nhật đúng số câu thực tế trên `constants.js` (`103` PT cân bằng, `28` thử thách BTH, `60` phân tử Lewis) và `LabGame.jsx` (`DATA_HALOGEN_PRACTICE.length`).
- **Module 11 (`thermo_kinetics` — Ch. 5 & Ch. 6):** Đã hoàn thiện **74 câu** (38 câu Ch. 5 + 36 câu Ch. 6; gồm **39 Trắc nghiệm · 9 Đúng/Sai · 26 Trả lời ngắn**), phủ đều `≥ 5` câu Trắc nghiệm ở mọi mức độ (`1–2`, `3`, `4–5`), bổ sung 6 bài toán thực tế (bình gas 12 kg, túi chườm lạnh `NH₄Cl`, dịch truyền glucose 5%, lon tự nóng `CaO`, hệ số nhiệt độ Van't Hoff `γ`).
- **Module 16 (`IRGame.jsx` & `IRSpectrumLabPanel.jsx` — Đọc Phổ IR: Lưỡi · Kiếm · Răng):** Hoàn thiện lộ trình sư phạm 4 bước (`1. Lý thuyết & Mini-SVG` → `2. Từng bước giải 6 chất đại diện` với overlay độc quyền từng bước → `3. 3 Phòng né bẫy` → `4. Bài tập 3 Level` kèm 60s/3 tim/CTPT → CTCT); đồ thị Dark Mode `4000 → 500 cm⁻¹` có 2 làn nhãn phía trên `100%T` (`PAD_T = 48`), pill vùng vân tay góc dưới phải và chấm đỏ soi phổ dùng ma trận chuẩn `svgEl.createSVGPoint()` + `getScreenCTM().inverse()` bám khít con trỏ ở mọi tỉ lệ màn hình.
- **Kiểm thử tự động & Build mới nhất:** Bổ sung `src/__tests__/irSpectrumLab.test.jsx` (5 tests) và `src/__tests__/fullHubAudit.test.jsx` (3 tests) — toàn bộ `npx vitest run --no-isolate --testTimeout=15000` đạt **44/44 test files, 282/282 tests PASS (100%)**, `npm run build` sạch **0 lỗi (188 modules)**.

#### 3. Roadmap & Đồng bộ Barem 4 Chặng toàn bộ Hóa học 10 KNTT (12/2026)
- [x] **Module 12 (`LabGame.jsx` — Ch. 7: Nhóm Halogen & Muối Halide):** Hoàn thiện Barem 4 Chặng (`1. Lý thuyết 2 nhánh A/B` · `2. Quy trình giải & 2 Ví dụ tương tác` · `3. 4 Bẫy kinh điển` · `4. Bài tập Ch. 7` với **51 câu** gồm 27 Trắc nghiệm, 10 Đúng/Sai 4 ý, 14 Trả lời ngắn thực tế; giữ nguyên 12 bài nhận biết cũ & 3 Trạm mô phỏng).
- [x] **Đồng bộ Barem 4 Chặng cho Ch. 1, Ch. 2, Ch. 3 & Ch. 4 (`Grade10StagePanels.jsx`, `redoxRealWorldData.js`, `RedoxRealWorldPanel.jsx`):**
  - **Ch. 1 (`OrbitalGame.jsx`):** Thêm thanh chặng trên cùng (`1–2. Lý thuyết & Quy trình Ch. 1` — Phổ khối MS `Ā(Cu)` & cấu hình e / e độc thân `Z > 20`; `3. 4 Bẫy Ch. 1` — `¹H` không neutron, `4s ↔ 3d` & `Fe²⁺`, ngoại lệ `Cr/Cu`, bẫy `%m` đồng vị; `4. Thực hành Ô lượng tử`), ẩn `GameHUD` & dừng timer trên Chặng 1–3.
  - **Ch. 2 (`PeriodicTrendGame.jsx`):** Thêm thanh 4 chặng trên cùng (`1. Lý thuyết & Thanh trượt Ch. 2`, `2. Quy trình giải mẫu` từ cấu hình e → vị trí → oxide/HC khí với H → acid–base, `3. 4 Bẫy Ch. 2` — `He`, khối d nhóm B, ion đẳng 10e, `ΔZ = 8 / 18 / 32`, `4. Bài tập Quy luật BTH`), ẩn `GameHUD` & dừng timer trên Chặng 1–3.
  - **Ch. 3 (`IntermolecularGame.jsx`):** Bổ sung Chặng 2 (`Quy trình Δχ & Phễu 3 tầng t° sôi`) và Chặng 3 (`4 Bẫy Ch. 3` — `CO₂/BF₃/CCl₄` không phân cực, `HCl vs NH₃`, tinh thể `NaCl` rắn không dẫn điện, đếm `σ/π`), ẩn `GameHUD` & dừng timer ở cả 3 chặng lý thuyết/quy trình/bẫy.
  - **Ch. 4 (`BalanceGame.jsx`):** Bổ sung Chặng 3 (`4 Bẫy OXH–K` — ngoại lệ số oxi hóa `NaH/OF₂/H₂O₂/KO₂/Fe₃O₄`, tự OXH–K vs nội OXH–K, tỉ lệ môi trường `HNO₃/HCl`, `FeS₂` nhường `11e`) và Chặng 4 mở rộng (**10 câu Đúng/Sai & Trả lời ngắn thực tế**: máy đo nồng độ cồn `CrO₃/K₂Cr₂O₇` ngưỡng `0,02%`, túi khí `NaN₃`, bình lặn `Na₂O₂/KO₂`, hàn đường ray nhiệt nhôm, chuẩn độ `KMnO₄`, đốt quặng `FeS₂`, sấm sét tạo đạm `NO₃⁻`).
  - **Ch. 5–6 (`ThermoKineticsGame.jsx`):** Giữ nguyên kiến trúc 4 chặng chuẩn đã hoàn thiện (7 bước Ch. 5 + 4 bước Ch. 6 + 2 phòng mô phỏng + 74 câu).
  - **Kiểm tra trùng lặp tự động:** Bổ sung test chống trùng lặp ID & đề bài toàn khối Lớp 10 trong `src/__tests__/fullHubAudit.test.jsx`.
- [ ] **Nút `Tra cứu` trên Topbar:** Bổ sung popup tra cứu nhanh (Bảng tính tan, Dãy hoạt động kim loại, Công thức tính toán, Tên quặng & phiên âm).
