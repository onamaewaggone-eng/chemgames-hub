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
| **Testing Framework** | `vitest@^5.1.2` + `react-dom/server` (`renderToStaticMarkup`) | 26 file kiểm thử tự động (186 test) trong `src/__tests__/` (`*.test.js` + `submitFlowInteraction.test.jsx`, dùng thêm `@testing-library/react` + `jsdom` cho test click thật) kiểm tra toàn vẹn dữ liệu Hóa học, chống LaTeX/HEX rò rỉ, thuật toán chấm bài, SSR markup và các ràng buộc hóa học. |
| **Deployment** | `vercel.json` | SPA rewrite `/(.*) -> /index.html`, `trailingSlash: false`. |

### 1.2. Lệnh Chạy, Kiểm thử & Lưu ý Môi trường
```bash
# Chạy môi trường phát triển (Dev Server)
npm run dev

# Chạy toàn bộ bộ kiểm thử tự động (26 test suites / 186 tests)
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
    │       ├── LewisGame.jsx                     # [Lớp 10: Module 5 | Toàn khóa: #10] Vẽ e · Lewis · CTCT + Tab 2 + Tab 3
    │       ├── LewisNotebookCard.jsx             # Thẻ tổng kết sơ đồ ngoặc vuông ghi vở cho Liên kết Ion & Muối (ngoặc vuông bám kích thước anion, SVG_H = 242)
    │       ├── BondComparisonPanel.jsx           # Tab 2 của LewisGame: Nền tảng 4 loại LK, t°nc Ion, Biểu đồ t°s & 53 câu bài tập
    │       ├── HydrogenBondPanel.jsx             # Tab 3 của LewisGame: Bảng vẽ tương tác Liên kết Hydrogen (···) & Bộ trộn hỗn hợp
    │       ├── CanvasClusterTransformLayer.jsx   # Lớp Khoanh vùng Marquee, Nhân bản (Ctrl+C/V/D), Xoay 0°–360° & Lật cụm phân tử
    │       ├── IntermolecularGame.jsx            # [Lớp 10: Module 6 | Toàn khóa: #11] LK Hydrogen, van der Waals & t° sôi (Lý thuyết + 4 dạng bài)
    │       ├── IntermolecularTheorySvgs.jsx      # Bộ sơ đồ CTCT SVG chuyên biệt (bẫy HCl, nước đá tứ diện, dimer CH₃COOH, 4 kiểu C₂H₅OH/H₂O, Pentane vs Neopentane)
    │       ├── HybridizationGame.jsx             # [Lớp 10: Module 8 | Toàn khóa: #12] Xen phủ σ/π, Lai hóa sp/sp²/sp³ & VSEPR (chuẩn UI v5.0)
    │       ├── HybridLessonPanel.jsx             # Tab bài giảng trực quan Xen phủ & Lai hóa orbital (chuẩn UI v5.0)
    │       ├── HybridSvgDiagrams.jsx             # Sơ đồ SVG 2.5D orbital lai hóa và liên kết đôi/ba
    │       ├── OrbitalGame.jsx                   # [Lớp 10: Module 1 | Toàn khóa: #8] Điền ô lượng tử 1s→3d (nguyên tử & ion) + BTH
    │       ├── PeriodicTrendGame/PeriodicTrendGame.jsx # [Lớp 10: Module 4 | Toàn khóa: #9] Quy luật biến thiên Bảng tuần hoàn 2 pha
    │       ├── ThermoKineticsGame.jsx            # [Lớp 10: Module 11 | Toàn khóa: #13] Biến thiên Enthalpy ΔᵣH°₂₉₈ & Tốc độ phản ứng
    │       ├── MoleGame/MoleGame.jsx             # [Toàn khóa: #1] Tính toán Hóa học (Mol, C%, C_M, H%, Kc, pH, Điện phân)
    │       ├── DrillGame.jsx                     # [Toàn khóa: #2] Luyện nhanh trắc nghiệm trọng tâm 8–12
    │       ├── NomenclatureGame.jsx              # [Lớp 10: Module 7 | Toàn khóa: #3] Danh pháp IUPAC Vô cơ & Hữu cơ 8–12 (4 chế độ chơi)
    │       ├── BalanceGame.jsx                   # [Lớp 10: Module 9 | Toàn khóa: #4] Cân bằng PTHH & Thăng bằng Electron (chuẩn UI v5.0, kèm RedoxPracticePanel.jsx)
    │       ├── RedoxPracticePanel.jsx            # Panel luyện xác định số oxi hóa và quá trình nhường/nhận e (chuẩn UI v5.0)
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
    │   ├── lewisData.js                          # 57 phân tử/ion/muối cho Tab 1 LewisGame chia theo 4 nhóm liên kết
    │   ├── bondComparisonData.js                 # Dữ liệu Hóa học thuần cho Tab 2 Module 5 (53 câu hỏi, chuỗi t°s/t°nc, ngoại lệ, 4 kiểu LK H, vdW, độ tan) + BOND_COMPARISON_THEME
    │   ├── hydrogenBondData.js                   # Dữ liệu & Engine Hóa học cho Tab 3 Module 5 (11 preset 3 nhóm, validateHydrogenBond, Smart Snap, biến đổi cụm & Bộ trộn hỗn hợp)
    │   ├── intermolecularData.js                 # Dữ liệu cho Module 6 IntermolecularGame (bảng lý thuyết, phân loại độ tan 3 nhóm & 57 câu 4 dạng bài)
    │   ├── hybridizationData.js                  # Dữ liệu Xen phủ orbital, Lai hóa & hình học VSEPR
    │   ├── balancingData.js                      # 64 phương trình phản ứng & dữ liệu oxi hóa – khử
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
    │   └── worksheetContext.jsx                  # Context đồng bộ danh sách câu đang lọc sang WorksheetPrintModal & trạng thái phiên GV
    └── __tests__/                                # 26 bộ kiểm thử đơn vị & tích hợp (Vitest, 186 tests); gồm submitFlowInteraction.test.jsx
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
     - **Tab 1 (`sectionTab === 'draw' | 'sandbox'`)**: Dựng công thức electron, công thức Lewis, CTCT và liên kết ion (⚡) cho 57 chất trong `lewisData.js` hoặc công thức bất kỳ qua `chemEngine.js`, kèm `LewisNotebookCard.jsx`.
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
   - **Bộ lọc Khối lớp (`GRADE_FILTERS`)**: Lưới 3 cột (`Tất cả`, `THCS 8`, `THCS 9`, `Lớp 10`, `Lớp 11`, `Lớp 12`). Nếu `lockedGrade !== null`, tự động ẩn nút `Tất cả` và khóa cứng khối lớp được phép.
   - **Danh sách Chuyên đề Trò chơi (`visibleGames`)**: Tự động ẩn các game có `0` câu hỏi ở khối lớp đang chọn, sắp xếp theo tiến trình chương học và hiển thị số lượng học liệu ở badge bên phải đồng nhất một màu (`bg-white/15 text-slate-200 font-mono`). Mục đang chọn dùng nền `bg-white/15` kèm vạch trái cam 3px (`border-l-[3px] border-[#E84A27]`), không tô cam cả khối.
2. **Top Header Dính (`sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200`)**:
   - **Bên trái**: Nút Hamburger (Mobile), Tiêu đề động kèm số thứ tự (`5. Công thức Lewis & e`) và dòng phụ đề trạng thái lọc khối lớp.
   - **Bên phải (Thanh công cụ toàn cục chuẩn v5.0)**:
     - Menu dropdown **`Công cụ giáo viên`** (`accessState.isTeacher`): Bật/tắt `Chế độ GV`, `Chốt lỗi (N)` (`SessionRecapModal`), `Xuất phiếu` (`WorksheetPrintModal`), `Copy link giao bài` (popover chọn hạn dùng 2h / 24h / 7 ngày / Vĩnh viễn), và trạng thái phòng đồng bộ P2P.
     - Menu dropdown **`Tra cứu`**: `Bảng tuần hoàn`, `Công cụ Hóa`, `Thư viện 3D (8–12)` (mở đè dạng Modal, **không làm mất tiến độ câu đang làm**).
     - Nhóm luôn hiển thị ngoài menu: Cảnh báo `Có HS giơ tay!`, nút `Bút giảng bài`, huy hiệu Tổng điểm (`text-[#1B263B]`), Chuỗi đúng (`slate` trung tính), Bật/Tắt âm thanh (`Volume2`) và `Đăng xuất`.
3. **Khu vực Chơi Chính (`<main className="flex-1 px-4 sm:px-6 py-3 max-w-7xl w-full mx-auto">`)**:
   - **Thanh Chế độ Chơi (`speedrun-mode-bar`)**: Chuyển đổi tức thời giữa `Luyện tập thường`, `Tốc độ 60s` và `Tốc độ 90s` (sinh mã điểm `SCORE-...` có chữ ký chống gian lận để dán lên BXH lớp).
   - **Thanh HUD Trò chơi (`<GameHUD />` trong `SharedUI.jsx`)**:
     - Khối trái (`bg-[#1B263B] text-white rounded-2xl`): Nhãn Chương/Bài, Tiêu đề (`text-xl font-bold`) và vùng `selector` chứa các nút chuyển Tab con của module.
     - Khối giữa (`bg-white rounded-2xl`): Đồng hồ đếm ngược `useGameTimer` (`font-mono tabular-nums`, có nút Tạm dừng/Đặt lại; tự động ẩn ở các tab thuần Lý thuyết qua `hideTimer={true}`).
     - Khối phải (`bg-white rounded-2xl`): Điểm cục bộ của module màu navy (`text-[#1B263B]`) và chuỗi Streak dùng chip `slate` trung tính.
   - **Cơ chế Chống Cộng Điểm Lặp (`scoredIds` Guard)**: Mỗi game duy trì `Set` các ID đã giải đúng (`scoredIds` / `compareSolvedIds`). Khi người học bấm Kiểm tra lại câu đã làm đúng, hệ thống vẫn báo đúng nhưng **không gọi `onScore` cộng điểm lần thứ hai**.

### 3.2. Cấu trúc Chi tiết 3 Tab của Module 5 (`LewisGame.jsx`)
1. **Tab 1 — `Vẽ e · Lewis · CTCT` (`sectionTab === 'draw' | 'sandbox'`)**:
   - Thanh `SandboxModeBar` (`Card` + `Tabs` `size="md"`, trạng thái chọn màu navy `#1B263B`): Chuyển giữa **Theo bài học KNTT** (57 chất lọc theo 4 nhóm: `LK đơn`, `LK đôi & ba`, `LK cho–nhận`, `LK ion & Muối`) và **Bài tập Tự do (Sandbox)** (nhập công thức bất kỳ như `SO4^2-`, `PCl5`, `SF6`, `XeF4`, `NaCl`, `MgO` kèm bảng tính Điện tích hình thức `FC`), đồng thời chứa `lewis-viewmode-tabs` (`size="md"`) ở `rightSlot`.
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
     - **Vòng ngoài — 3 Badge vệ tinh (`pointer-events-none`)**: Đẩy hẳn ra ngoài vòng electron tự do với độ lệch `(±dx, ±dy) = (±29.7, ±29.7)` (khoảng cách tâm badge tới tâm nguyên tử `≈ 42.0` = `R + 22`, thuộc dải `R + 21 .. R + 24`, đảm bảo khoảng cách tâm-tới-tâm giữa mọi chấm e tự do và mọi badge luôn lớn hơn tổng bán kính của chúng ở mọi góc xoay `0°–360°`), mỗi loại cố định một góc riêng:
       - **Góc trên-phải (`+dx, -dy`)**: Badge điện tích ion (`lewis-charge-badge`, `r = 8.8`: `⁺`, `⁻`, `²⁺`, `²⁻`, `³⁺`, `³⁻`).
       - **Góc dưới-phải (`+dx, +dy`)**: Pill hạn mức gọn (`lewis-quota-pill`, `17 × 13`, `rx = 6.5`: `✓`, số LK còn lại, `⚡`).
       - **Góc trên-trái (`-dx, -dy`)**: Badge Điện tích hình thức (`lewis-fc-badge`, `r = 8.2`: `FC`).
   - **Nhãn cực `+` / `−` trên tia liên kết ion (`renderIonicSpark`)**: Lùi dọc theo thân tia điện (`≥ 37%` chiều dài cạnh, cách tâm nguyên tử `≥ 40 px` với cạnh chuẩn) và tự chọn phía vuông góc xa các badge vệ tinh nhất để không bao giờ đè lên chấm electron tự do hay badge điện tích/hạn mức.
   - **Thanh thống kê góc trên-phải (`lewis-canvas-stats`)**: Giới hạn bề rộng hợp lý (`left-2.5 right-2.5 xl:left-auto xl:max-w-[64%] flex-wrap justify-end`) để tự xuống dòng gọn trên màn hình laptop 13–14 inch mà không cắt chữ hay chạm chú thích góc trên-trái.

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
