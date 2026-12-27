# Báo cáo thực hiện Phần 1, 2, 3 — ChemGames Hub

## 0. Chuẩn bị & Baseline
- **Commit Prompt 2** trên nhánh `feat/student-minimal-ui-scoring-flag-room-btn`: `313e160` (`prompt 2: giao dien hoc sinh`)
- **Nhánh làm việc mới**: `feat/giao-dien-va-minh-hoa-10` (tạo từ `313e160`)
- **Build baseline**: `npm run build` thành công (`195 modules`, `18.51s`).
- **Danh sách test lỗi sẵn (do `FEATURES.scoring = false`, không sửa/xóa):**
  1. `src/__tests__/stage1Upgrade.test.js` — `1. Mã phòng 6 ký tự (kiểu Kahoot)...` (`teacher-export-csv-btn`)
  2. `src/__tests__/stage3Upgrade.test.js` — `3. Speedrun Combo, Mã điểm SCORE-... & Bảng xếp hạng lớp` (`teacher-leaderboard-btn`)
  3. `src/__tests__/stage3Upgrade.test.js` — `5. App.jsx render nút Công cụ Hóa, Daily Quests, Topic Analytics ở Home...` (`student-rank-badge`, `daily-quests-card`)

---

## Phần 1: Đồng bộ màu sắc và cỡ chữ — ĐÃ HOÀN THÀNH (`b21cf8d`)
- **1.1**: Khai báo đủ bộ biến màu & cỡ chữ chuẩn tại `src/index.css` và `src/config/designTokens.js`.
- **1.2**: Chuẩn hóa 13 trò lớp 10 (GV & HS), `ChemText` cho `Δ_fH`, `Δ_rH`, `E_a`, `E_b`, `C_M`, `V_m`, nâng cỡ chữ Trình chiếu (`>=28px / >=24px`), ẩn `[L10]` khi lọc lớp 10, bỏ dấu `+` lặp ở `"Tạo câu tự do"`.
- **1.3**: Build thành công, `part1DesignTokens.test.jsx` (4/4) và `submitFlowInteraction.test.jsx` (7/7) xanh, kiểm tra thực tế `390×844` & `1366×768` đạt (kể cả lớp 8, 9, 11, 12).

---

## Phần 2: Năng lượng & Tốc độ (Lớp 10, Chương 5 & 6) — ĐÃ HOÀN THÀNH
- **2.1 Buồng va chạm 2 chế độ**: Thêm hàm thuần `computeKineticsRateFactor` trong `src/data/hk2Ch5Ch6InteractiveData.js`. Tách 2 chế độ `"Khí + khí"` (`C(A) × P² × 2^((T−T0)/10) × XT`, nén thể tích thật `1/P`, ẩn rắn/bề mặt) và `"Rắn + dung dịch"` (`C × S × 2^((T−T0)/10)`, khóa áp suất kèm giải thích, ẩn xúc tác). Thêm thang tốc độ log (`×1`, `×10`, `×100`, `×1000`, `×10000`).
- **2.2 Giải thích vì sao nhanh hơn**: Hạt đủ năng lượng `E ≥ Ea` có viền sáng vàng; va chạm hiệu quả chớp sáng & sinh hạt sản phẩm xanh lá; `%` hạt đủ năng lượng chỉ tăng theo T/XT (`≤100%`, ghi `"số minh họa"`); câu giải thích đúng theo yếu tố vừa đổi; khung **So sánh Trước / Sau** (chọn yếu tố, dự đoán, bấm `"Chạy"`, xem 2 thanh Trước/Sau + hệ số ×, nút `"Đặt lại"`, không tính điểm).
- **2.3 Đồ thị `Ea`**: Bỏ đường `"Năng lượng TB"`; hai đường có/không xúc tác chung mức chất đầu, sản phẩm và `ΔrH`, chỉ khác đỉnh.
- **2.4 Sơ đồ Enthalpy**: Trục chung `ΔfH` cho mọi phản ứng (vạch 0 `"Đơn chất bền, ΔfH = 0"`, mũi tên `CH4(g)` dài gấp ~4,35 lần `HCl`, bố cục dọc riêng cho màn hẹp 390px); trục riêng `Eb` với mốc 0 nguyên tử tự do ở trên cùng + khóa khi có rắn/lỏng; Bước 4 `"Mốc 0 mặt đất"` xếp đúng bậc `H₂O(g) −241,8 > H₂O(l) −285,8 > CO₂ −393,5`; sửa nhãn bước `"Ký hiệu & Trạng thái"` không bị cắt.
- **2.5 Lý thuyết Chương 6**: Đồ thị khí bước 4 dùng hàm mũ `V(t) = Vmax·(1 − e^(−kt))`, tách 2 nút thí nghiệm (`Zn bột và Zn hạt` vs `MnO₂ và Fe₂O₃`), ghi `"cùng lượng chất đầu nên cùng Vmax"`; thêm hình nhỏ độ dốc dây cung tốc độ trung bình ở Bước 1 và 5 cặp mini-SVG Trước/Sau cho 5 yếu tố ở Bước 2.
- **2.6 Điện thoại & 2.7 Nghiệm thu**: Buồng va chạm dính phía trên trên mobile (`≤40%` màn hình), chữ SVG rõ ≥13px ở `390px`. `part2ThermoKineticsSim.test.jsx` (4/4), `hk2Ch5Ch6.test.js` (6/6), `thermoKineticsAndGrade10B.test.js` (9/9), `interactiveSliders.test.js` (6/6) đều xanh; `npm run build` thành công (`15.14s`).

---

## Phần 3: Lab Nhận biết (Lớp 10, Chương 7 Halogen) — ĐÃ HOÀN THÀNH
- **3.1 & 3.2 Kiểu hình ống nghiệm mới & bảng màu chuẩn lớp 10**:
  - Cập nhật duy nhất trường `visual` của `lab_10_1`–`lab_10_12` trong `src/data/grade10.js` (không đổi câu hỏi/đáp án/lời giải) và bổ sung 4 kiểu vẽ mới trong `src/components/games/LabGame.jsx`: `two-layer` (`lab_10_11`), `paper-strip` (`lab_10_6` 2 bước quỳ tím → `AgNO₃`, `lab_10_8`, `lab_10_9`, có nút `"Xem lại"` và hỗ trợ `prefers-reduced-motion`), `gas-jar` (`lab_10_12`), `vapor` (`lab_10_10`).
  - Thống nhất bảng màu lớp 10: dung dịch không màu `#EEF6FB`, `AgCl` trắng có nền tương phản sẫm + viền `#475569`, `AgBr` vàng nhạt `#FEF08A`, `AgI` vàng đậm `#EAB308`, luôn kèm chữ mô tả. Thí nghiệm các khối lớp khác giữ nguyên ống nghiệm cổ điển.
- **3.3 Chế độ `"Lọ mất nhãn"` + thẻ bấm chọn hiện tượng**:
  - Thêm nút chuyển `"Học hiện tượng"` (mặc định) / `"Lọ mất nhãn"` cho các bài nhận biết lớp 10 (trừ `lab_10_12`). Trong `"Lọ mất nhãn"`: xáo ngẫu nhiên `X, Y, Z(, T)` giữ cố định trong lúc làm, 0 lộ tên chất trong DOM/title/aria-label phần ống nghiệm trước khi bấm `"Kiểm tra"`; nhỏ sai thuốc thử báo `"Thuốc thử này chưa phân biệt được các ống, thử chất khác"`.
  - Thay ô `<select>` hiện tượng bị cắt chữ bằng thẻ bấm chọn hiện đủ chữ, giữ nguyên cách chấm.
- **3.4 Trạm 1 (Hexane 2 bước)**: Tách 2 bước thêm lớp Hexane → bấm `"Lắc và để yên"` (`ch7-st1-shake-hexane`) để `Br₂`/`I₂` chiết lên lớp hexane trên, lớp nước dưới nhạt gần như không màu (`#EEF6FB`).
- **3.5 Trạm 2 (`NaX + H₂SO₄ đặc`)**: Ẩn nhãn số oxi hóa của S (`S: ?`) và tên muối trên thang khử trước khi chạy từng muối; chạy đủ 4 muối hiện tổng kết tính khử tăng dần từ `F⁻` đến `I⁻`; `NaF` vẽ cốc nhựa ghi `"HF ăn mòn thủy tinh"`.
- **3.6 Số liệu H–X & biểu đồ t° sôi HX**: Dùng chung 1 hằng số `HX_BOND_ENERGIES = { HF: 565, HCl: 432, HBr: 366, HI: 297 }` ở lý thuyết (`HalogenTheoryFourStep.jsx`) và Trạm 3 (`HalogenInteractiveLabPanel.jsx`, `hk2Ch7HalogenData.js`). Dời nhãn biểu đồ t° sôi HX hết chồng chữ & ghi `"HF cao bất thường vì có liên kết hydrogen"`.
- **3.7 Điện thoại 390px**: Bố cục dọc / đánh số `(1)–(4)` kèm chú thích HTML cho sơ đồ điều chế `Cl₂`, hình vi mô Trạm 3 và hình tách lớp hexane để chữ hiển thị ≥13px ở `390px`.
- **3.8 Nghiệm thu**: `part3HalogenLab.test.jsx` (8/8), `hk2Ch7.test.js` (7/7), `npm run build` (`14.31s`), toàn bộ Vitest `47/49` file (`310/313` test, chỉ còn đúng 3 test lỗi nền do `FEATURES.scoring = false`).
