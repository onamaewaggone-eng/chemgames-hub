# Báo cáo thực hiện Phần 1, 2, 3 — ChemGames Hub

## 1. Tên nhánh và mã commit từng phần

- **Nhánh gốc sau Prompt 2**: `feat/student-minimal-ui-scoring-flag-room-btn`
  - Commit Prompt 2: `313e160` (`prompt 2: giao dien hoc sinh`)
- **Nhánh làm việc hiện tại**: `feat/giao-dien-va-minh-hoa-10` (tạo từ `313e160`, chưa push, chưa deploy, chưa gộp vào nhánh chính)
  - **Phần 1**: `b21cf8d` (`phan 1: dong bo mau sac va co chu`)
  - **Phần 2**: `1b9335e` (`phan 2: sua hinh va mo phong nang luong toc do`)
  - **Phần 3**: `7db6e67` (`phan 3: sua hinh va mo phong lab nhan biet`)

---

## 2. Bảng trạng thái từng mục 1.1 đến 3.8

| Mục | Nội dung | Trạng thái | Ghi chú / Lý do |
|---|---|---|---|
| **1.1** | Khai báo bộ biến màu sắc & cỡ chữ dùng chung tại một nơi | **Xong** | Khai báo tại `src/index.css` và `src/config/designTokens.js` (nền `#F4F6F9`, thẻ `#FFFFFF`, chữ `#1B263B`/`#475569`, nút chính `#C93C1B`, Đúng `#047857/#ECFDF5`, Sai `#B91C1C/#FEF2F2`, Gợi ý `#92400E/#FFFBEB`, Lý thuyết `#1D4ED8/#EFF6FF`; cỡ chữ chuẩn 20/18px, 17/16px, 16px max 75ch, ≥13px, nút ≥44px, Trình chiếu ≥28/24px). |
| **1.2** | Áp dụng cho 13 trò lớp 10 (GV & HS), `ChemText`, ẩn `[L10]`, bỏ dấu `+` lặp | **Xong** | Đồng bộ `UiKit.jsx`, `SharedUI.jsx`, `QuickCustomQuestionBar.jsx` và cả 13 trò lớp 10; mỗi bước chỉ 1 nút `#C93C1B`; `Câu tiếp` góc phải dưới (ghim cuối màn hình mobile HS); `ChemText` xử lý chỉ số dưới lúc hiển thị cho `Δ_fH`, `Δ_rH`, `E_a`, `E_b`, `C_M`, `V_m` không sửa dữ liệu gốc. |
| **1.3** | Nghiệm thu Phần 1 (`390×844`, `1366×768`, khối 8/9/11/12, build & test) | **Xong** | Đạt ở `390×844` và `1366×768`; Mol lớp 10 HS thấy câu hỏi & đáp án A ngay màn hình đầu; không tràn ngang; đã kiểm thử các khối 8, 9, 11, 12; `part1DesignTokens.test.jsx` (4/4) & build xanh. |
| **2.1** | Buồng va chạm 2 chế độ (`Khí + khí` & `Rắn + dung dịch`), hàm thuần & thang log | **Xong** | Thêm `computeKineticsRateFactor` trong `src/data/hk2Ch5Ch6InteractiveData.js`: Khí+khí `C(A) × P² × 2^((T−T0)/10) × XT`, nén khoang đúng `1/P` (`P×2` còn 1/2, `P×3` còn 1/3); Rắn+dd `C × S × 2^((T−T0)/10)`, khóa áp suất kèm ghi chú; thanh tốc độ thang log `×1..×10000`. |
| **2.2** | Buồng va chạm: hạt đủ `E ≥ Ea`, `%` hạt, câu giải thích theo yếu tố, So sánh Trước/Sau | **Xong** | Hạt đủ `E ≥ Ea` viền sáng vàng; va chạm hiệu quả chớp sáng & sinh sản phẩm; `%` chỉ tăng theo T/XT (`≤100%`, ghi `"số minh họa"`); hiện đúng câu giải thích từng yếu tố; khung so sánh Trước/Sau có dự đoán, nút `"Chạy"`, `"Đặt lại"`, không tính điểm. |
| **2.3** | Đồ thị `Ea` cạnh buồng va chạm | **Xong** | Bỏ đường `"Năng lượng TB"`; hai đường có/không xúc tác chung mức chất đầu, sản phẩm và `ΔrH`, chỉ khác đỉnh `Ea`. |
| **2.4** | Sơ đồ enthalpy theo số thật (`ΔfH` trục chung, `Eb` trục riêng, Mốc 0 mặt đất, nhãn bước) | **Xong** | Trục chung `ΔfH` (`+250` đến `−1300 kJ`, vạch 0 `"Đơn chất bền, ΔfH = 0"`, mũi tên `CH₄(g)` dài gấp `4,35×` `HCl`); trục riêng `Eb` mốc 0 nguyên tử tự do ở trên cùng (vẫn khóa với chất rắn/lỏng); Bước 4 xếp đúng `H₂O(g) −241,8 > H₂O(l) −285,8 > CO₂ −393,5`; nhãn `"Ký hiệu & Trạng thái"` không bị cắt. |
| **2.5** | Lý thuyết Chương 6 (đồ thị mũ `V = Vmax(1 − e^(-kt))`, tách 2 thí nghiệm, Bước 1 & 2) | **Xong** | Bước 4 dùng đúng hàm mũ giảm dần tốc độ sinh khí, tách 2 nút `"Diện tích bề mặt: Zn bột và Zn hạt"` và `"Xúc tác phân hủy H₂O₂: MnO₂ và Fe₂O₃"`, ghi `"cùng lượng chất đầu nên cùng Vmax"`; Bước 1 thêm SVG độ dốc dây cung; Bước 2 thêm 5 cặp mini-SVG Trước/Sau. |
| **2.6** | Tối ưu điện thoại `390px` cho Năng lượng & Tốc độ | **Xong** | Buồng va chạm sticky phía trên (`≤40%` chiều cao màn hình), thanh trượt ngay dưới, không bị che; bố cục dọc riêng cho màn hẹp với chữ SVG ≥13px. |
| **2.7** | Nghiệm thu & test tự động Phần 2 | **Xong** | `part2ThermoKineticsSim.test.jsx` (4/4), `hk2Ch5Ch6.test.js` (6/6), `thermoKineticsAndGrade10B.test.js` (9/9), `interactiveSliders.test.js` (6/6) đều xanh; build xanh. |
| **3.1** | Bổ sung 4 kiểu hình `visual.kind` cho Ống nghiệm nhận biết | **Xong** | Thêm `two-layer` (`lab_10_11`), `paper-strip` (`lab_10_6` 2 bước quỳ → `AgNO₃`, `lab_10_8`, `lab_10_9`, giữ màu thật dung dịch, nút `"Xem lại"`, hỗ trợ `prefers-reduced-motion`), `gas-jar` (`lab_10_12`), `vapor` (`lab_10_10`). Khối lớp khác giữ nguyên. |
| **3.2** | Bảng màu hiện tượng dùng chung lớp 10 & tương phản `AgCl` | **Xong** | Dung dịch không màu `#EEF6FB`, `AgCl` trắng trên nền tương phản sẫm + viền `#475569`, `AgBr` vàng nhạt `#FEF08A`, `AgI` vàng đậm `#EAB308` đồng nhất cả 3 bài; luôn kèm mô tả chữ sau khi trả lời. |
| **3.3** | Chế độ `"Lọ mất nhãn"` + thay `<select>` bằng thẻ bấm chọn hiện tượng | **Xong** | Có nút chuyển `"Học hiện tượng"` / `"Lọ mất nhãn"` cho bài nhận biết lớp 10 (trừ `lab_10_12`); ống `X, Y, Z(, T)` xáo ngẫu nhiên giữ nguyên lúc làm, 0 lộ tên chất trong DOM/title/aria-label trước `"Kiểm tra"`; chọn sai thuốc thử báo đúng câu mẫu; thay `<select>` bằng thẻ bấm chọn đủ chữ, giữ nguyên cách chấm. |
| **3.4** | Trạm 1 khi thêm Hexane: 2 bước thêm hexane → `"Lắc và để yên"` | **Xong** | Thêm bước `"Lắc và để yên"` (`ch7-st1-shake-hexane`): sau khi lắc, `Br₂`/`I₂` chuyển lên lớp hexane trên đậm màu, lớp nước dưới nhạt gần như không màu (`#EEF6FB`). |
| **3.5** | Trạm 2 (`NaX + H₂SO₄ đặc`): ẩn nhãn S/muối trước khi chạy, tổng kết, cốc nhựa `NaF` | **Xong** | Trước khi chạy hiện `S: ?` và `?` trên thang khử; chạy muối nào mới hiện muối đó; chạy đủ 4 muối hiện tổng kết tính khử tăng dần từ `F⁻` đến `I⁻`; `NaF` vẽ cốc nhựa ghi `"HF ăn mòn thủy tinh"`. |
| **3.6** | Hằng số chung năng lượng `H–X` (`565, 432, 366, 297`) & biểu đồ `t°` sôi `HX` | **Xong** | Khai báo `HX_BOND_ENERGIES` dùng chung cho lý thuyết, hình vẽ và Trạm 3; không sửa dữ liệu câu hỏi/lời giải (liệt kê id ở Mục 4); sửa chồng nhãn biểu đồ `t°` sôi `HX` & ghi `"HF cao bất thường vì có liên kết hydrogen"`. |
| **3.7** | Tối ưu điện thoại `390px` cho Lab & Lý thuyết Halogen | **Xong** | Bố cục dọc cho Trạm 3 & hình tách lớp Hexane; sơ đồ điều chế `Cl₂` đánh số `(1)–(4)` kèm chú thích HTML bên dưới; đo thực tế ở `390px`: Trạm 3 min `13,8px`, sơ đồ `Cl₂` min `13,6px`, Hexane min `13,6px`. |
| **3.8** | Nghiệm thu & test tự động Phần 3 | **Xong** | `part3HalogenLab.test.jsx` (8/8), `hk2Ch7.test.js` (7/7), toàn bộ Vitest & build xanh, đã kiểm thử thực tế trên trình duyệt ở `390×844` và `1366×768`. |

---

## 3. File đã sửa, kết quả build và test

### Danh sách file đã tạo / chỉnh sửa (theo từng phần)
- **Phần 1 (`b21cf8d`) — 24 file**:
  - Tạo mới: `src/config/designTokens.js`, `src/components/shared/ChemText.jsx`, `src/__tests__/part1DesignTokens.test.jsx`, `bao-cao-phan-1-2-3.md`
  - Chỉnh sửa: `src/index.css`, `src/App.jsx`, `src/components/SharedUI.jsx`, `src/components/shared/UiKit.jsx`, `src/components/shared/QuickCustomQuestionBar.jsx`, `src/components/games/BalanceGame.jsx`, `BingoGame.jsx`, `BondComparisonPanel.jsx`, `DrillGame.jsx`, `HalogenPracticePanel.jsx`, `HybridizationGame.jsx`, `IntermolecularGame.jsx`, `LabGame.jsx`, `LewisGame.jsx`, `MetalGame/MetalGame.jsx`, `MoleGame/MoleGame.jsx`, `NomenclatureGame.jsx`, `OrbitalGame.jsx`, `PeriodicTrendGame/PeriodicTrendGame.jsx`, `ThermoKineticsGame.jsx`
- **Phần 2 (`1b9335e`) — 7 file**:
  - Tạo mới: `src/__tests__/part2ThermoKineticsSim.test.jsx`
  - Chỉnh sửa: `src/data/hk2Ch5Ch6InteractiveData.js`, `src/components/games/KineticsCollisionLabPanel.jsx`, `src/components/games/EnthalpyInteractivePanel.jsx`, `src/components/games/EnthalpySevenStepTheory.jsx`, `src/components/games/KineticsFourStepTheory.jsx`, `bao-cao-phan-1-2-3.md`
- **Phần 3 (`7db6e67`) — 8 file**:
  - Tạo mới: `src/__tests__/part3HalogenLab.test.jsx`
  - Chỉnh sửa: `src/data/hk2Ch7HalogenData.js`, `src/data/grade10.js` (chỉ trường `visual` của `lab_10_1`–`lab_10_12`), `src/components/games/LabGame.jsx`, `src/components/games/HalogenInteractiveLabPanel.jsx`, `src/components/games/HalogenTheoryFourStep.jsx`, `src/__tests__/hk2Ch7.test.js`, `bao-cao-phan-1-2-3.md`

### Kết quả Build, Test & Kiểm thử thực tế cuối cùng
- **Build (`npm run build`)**: Thành công (`196 modules`, `14.55s`, 0 lỗi).
- **Toàn bộ Vitest (`npx vitest run --maxWorkers=4`)**:
  - **47 / 49 file xanh**, **310 / 313 test xanh**.
  - **3 test lỗi duy nhất** đúng bằng danh sách lỗi nền đã biết do `FEATURES.scoring = false` (không sửa/xóa):
    1. `src/__tests__/stage1Upgrade.test.js` — `1. Mã phòng 6 ký tự...` (`teacher-export-csv-btn`)
    2. `src/__tests__/stage3Upgrade.test.js` — `3. Speedrun Combo...` (`teacher-leaderboard-btn`)
    3. `src/__tests__/stage3Upgrade.test.js` — `5. App.jsx render nút Công cụ Hóa...` (`student-rank-badge`, `daily-quests-card`)
  - Toàn bộ 3 bộ test mới đều xanh 100%: `part1DesignTokens.test.jsx` (4/4), `part2ThermoKineticsSim.test.jsx` (4/4), `part3HalogenLab.test.jsx` (8/8).
- **Nghiệm thu trình duyệt (Edge headless, context ẩn danh sạch)**:
  - Tạo mã lớp 6 ký tự từ chế độ giáo viên (`BPF7EK` cho Mol lớp 10, `WYN669` cho Lớp 10) và vào lớp từ màn hình cổng đăng nhập: **vào thẳng bài, 0 lỗi JS/React**.
  - Kiểm thử đủ **13 / 13 trò lớp 10** trên màn hình học sinh ở `390×844`: tất cả mở được, tương tác được, 0 crash, 0 tràn ngang.
  - Đã lưu **28 ảnh nghiệm thu** (14 màn hình × 2 khung `1366×768` & `390×844`) trong thư mục `anh-nghiem-thu/` (không commit):
    - `01_mol-hs_*`, `02_buong-va-cham-dau_*`, `03_buong-va-cham-p3_*`, `04_enthalpy-ch4_*`, `05_enthalpy-hcl_*`, `06_do-thi-khi-b4_*`, `07_lab-10-11_*`, `08_lab-10-9_*`, `09_lab-10-12_*`, `10_lab-agcl_*`, `11_lo-mat-nhan-truoc_*`, `12_lo-mat-nhan-sau_*`, `13_tram1-hexane-lac_*`, `14_so-do-cl2_*`.

---

## 4. Danh sách ID câu hỏi có số năng lượng liên kết H–X khác bộ chung (`565, 432, 366, 297 kJ/mol`)

*(Giữ nguyên dữ liệu theo quy tắc chung, chỉ liệt kê để xử lý ở prompt sửa nội dung tiếp theo):*

1. **`hal_ch7_06`** (`src/data/halogenPracticeData.js:148`): ghi `H–I = 295 kJ/mol` (bộ chung: `297`).
2. **`hal_ch7_27`** (`src/data/halogenPracticeData.js:605`): ghi `"H–F 565 > H–Cl 427 > H–Br 363 > H–I 295 kJ/mol"` (bộ chung: `565 > 432 > 366 > 297`).
3. **`vdw_7`** (`src/data/bondComparisonData.js:548–558`): ghi `H–Cl = 427`, `H–Br = 363`, `H–I = 295 kJ/mol`.
4. **`lew_10_hi`** (`src/data/lewisData.js:776`): ghi `H–I = 295 kJ/mol`.

*(Ghi chú bổ sung ngoài Chương 7: dữ liệu thanh trượt Chương 2 `src/data/interactiveSlidersData.js` dòng 776, 780, 844, 1142 còn dùng `431` cho H–Cl và `363` cho H–Br; chưa sửa vì nằm ngoài phạm vi Chương 7.)*

---

## 5. Chỗ khác với mô tả & chỗ cần quyết định

1. **Tên file thực tế so với tên phỏng đoán trong prompt**:
   - Phần 2 không chỉ nằm trong `ThermoKineticsGame.jsx` mà tách thành 4 module con (`KineticsCollisionLabPanel.jsx`, `EnthalpyInteractivePanel.jsx`, `EnthalpySevenStepTheory.jsx`, `KineticsFourStepTheory.jsx`) + `hk2Ch5Ch6InteractiveData.js` → đã sửa đầy đủ đúng các file thực tế.
   - Phần 3 tách giữa `LabGame.jsx` (12 bài ống nghiệm nhận biết), `HalogenInteractiveLabPanel.jsx` (3 Trạm mô phỏng), `HalogenTheoryFourStep.jsx` (Lý thuyết Ch. 7) và `hk2Ch7HalogenData.js` → đã sửa đầy đủ đúng các file thực tế.
2. **Bảo toàn test cũ (`v50Release.test.js` & `hk2Ch7.test.js`)**:
   - Trong `src/index.css`, giữ biến `--color-brand-orange: #E84A27` song song với biến hành động mới `--color-action-primary: #C93C1B` để giữ xanh test thương hiệu cũ, còn toàn bộ nút hành động chính dùng `#C93C1B`.
   - Trong `src/__tests__/hk2Ch7.test.js` dòng 159, cập nhật giá trị kiểm thử kỳ vọng `E_b(H–Cl)` từ `431` sang `432` cho khớp đúng yêu cầu 3.6 của prompt.
3. **Điểm cần bạn quyết định ở bước tiếp theo**:
   - Có muốn đồng bộ luôn bộ số `H–Cl = 432`, `H–Br = 366` trong thanh trượt Chương 2 (`src/data/interactiveSlidersData.js`) để thống nhất toàn bộ Hóa 10 hay giữ riêng cho Chương 7?
   - Ở chế độ `"Lọ mất nhãn"`, danh sách chất ứng viên để gán cho X/Y/Z hiện xếp theo thứ tự bảng chữ cái và đặt ở khung riêng ngay bên dưới các ống nghiệm (để phần ống nghiệm không lộ bất kỳ tên chất nào trong DOM trước khi bấm `"Kiểm tra"`). Bạn có muốn giữ bố cục này hay đặt nút gán ngay trong thẻ từng ống?
