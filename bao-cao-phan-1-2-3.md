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

## Phần 3: Lab Nhận biết (Lớp 10, Chương 7 Halogen)
### Kế hoạch ngắn
1. **3.1 & 3.2 Kiểu hình ống nghiệm mới & bảng màu chuẩn lớp 10 (`src/data/grade10.js` trường `visual` + `src/components/games/LabGame.jsx`)**:
   - Tạo bảng màu hiện tượng dùng chung lớp 10 (`COLORLESS_LIQUID`, `AGCL_WHITE` trên nền sẫm + viền rõ, `AGBR_PALE_YELLOW`, `AGI_DEEP_YELLOW` đồng nhất).
   - Bổ sung kiểu hình `visual.kind`:
     - `two-layer` cho `lab_10_11` (lớp hexane trên / lớp nước dưới gần như không màu, ranh giới & nhãn rõ).
     - `paper-strip` cho `lab_10_6`, `lab_10_8`, `lab_10_9` (giấy quỳ đổi màu theo giai đoạn, giữ màu thật dung dịch, nút `"Xem lại"`, hỗ trợ `prefers-reduced-motion` hiện các giai đoạn cạnh nhau; `lab_10_6` vẽ 2 bước quỳ tím rồi `AgNO₃`).
     - `gas-jar` cho `lab_10_12` (bình khí `Cl₂` vàng lục treo mẩu giấy).
     - `vapor` cho `lab_10_10` (hơi màu phía trên hỗn hợp + giữ chất rắn vàng S).
   - Giữ nguyên hiển thị cho thí nghiệm khối lớp khác.
2. **3.3 Chế độ `"Lọ mất nhãn"` + thẻ bấm chọn hiện tượng (`LabGame.jsx`)**:
   - Thêm nút chuyển `"Học hiện tượng"` (mặc định) / `"Lọ mất nhãn"` (trừ `lab_10_12`).
   - Trong `"Lọ mất nhãn"`: nhãn X, Y, Z(, T) xáo ngẫu nhiên cố định trong câu, 0 lộ tên chất trong DOM/title/aria-label trước khi kiểm tra; bấm `"Nhỏ thuốc thử"` mới hiện hiện tượng (sai thuốc thử báo `"Thuốc thử này chưa phân biệt được các ống, thử chất khác"`); học sinh gán tên chất từng ống rồi bấm `"Kiểm tra"`.
   - Thay ô `<select>` chọn hiện tượng bị cắt chữ bằng thẻ bấm chọn hiện đủ chữ.
3. **3.4 & 3.5 Trạm 1 & Trạm 2 (`HalogenInteractiveLabPanel.jsx` + `hk2Ch7HalogenData.js`)**:
   - Trạm 1 khi thêm hexane: tách 2 bước thêm hexane → `"Lắc và để yên"` để `Br₂`/`I₂` chiết lên lớp hexane đậm, lớp nước phía dưới nhạt gần như không màu.
   - Trạm 2: ẩn số oxi hóa của S (`?`) và tên muối trên thang khử trước khi chạy từng muối; chạy đủ 4 muối hiện tổng kết tính khử tăng dần `F⁻ → I⁻`; `NaF` vẽ cốc nhựa ghi `"HF ăn mòn thủy tinh"`.
4. **3.6 & 3.7 Số liệu H–X chung, biểu đồ t° sôi HX & tối ưu mobile 390px (`hk2Ch7HalogenData.js`, `HalogenTheoryFourStep.jsx`, `HalogenGuidedAndTrapsPanel.jsx`, `HalogenInteractiveLabPanel.jsx`)**:
   - Dùng 1 hằng số chung `HX_BOND_ENERGIES = { HF: 565, HCl: 432, HBr: 366, HI: 297 }` ở lý thuyết, hình vẽ, Trạm 3 (không sửa câu hỏi/đáp án/lời giải, chỉ liệt kê id lệch số vào báo cáo).
   - Sửa chồng chữ biểu đồ t° sôi HX và ghi `"HF cao bất thường vì có liên kết hydrogen"`.
   - Tối ưu mobile `390px` (chữ ≥13px) cho sơ đồ điều chế `Cl₂`, hình vi mô Trạm 3 và hình tách lớp hexane.
5. **3.8 Nghiệm thu**: viết test tự động Phần 3, chạy build & test qua, commit Phần 3.
