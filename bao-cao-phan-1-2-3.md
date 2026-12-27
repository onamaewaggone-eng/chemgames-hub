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

## Phần 1: Đồng bộ màu sắc và cỡ chữ — ĐÃ HOÀN THÀNH
- **1.1 Bộ biến dùng chung**: Đã khai báo đầy đủ trong `src/index.css` và `src/config/designTokens.js` (nền `#F4F6F9`, thẻ `#FFFFFF`, chữ `#1B263B`/`#475569`, hành động chính `#C93C1B`, Đúng `#047857/#ECFDF5`, Sai `#B91C1C/#FEF2F2`, Gợi ý `#92400E/#FFFBEB`, Lý thuyết `#1D4ED8/#EFF6FF`, `--text-xs: 0.8125rem` = 13px, các lớp chữ chuẩn `.chem-question-text`, `.chem-option-text`, `.chem-explanation-text`, `.chem-presentation-question`, `.chem-presentation-answer`).
- **1.2 Áp dụng cho 13 trò lớp 10 (GV & HS)**:
  - Bổ sung `QuestionCard`, `OptionButton`, `FeedbackBanner`, `HintBox`, `TheoryBox` trong `src/components/shared/UiKit.jsx` (nút cao ≥44px, mỗi bước chỉ 1 nút chính `#C93C1B`, "Câu tiếp" góc phải dưới và ghim cuối trên mobile HS).
  - Tạo `src/components/shared/ChemText.jsx` chuyển `Δ_fH`, `Δ_rH`, `E_a`, `E_b`, `C_M`, `V_m` sang `<sub>` khi hiển thị mà không sửa dữ liệu gốc.
  - Chuẩn hóa câu hỏi (20/18px), đáp án (17/16px — sửa `ThermoKineticsGame` từ 14px lên chuẩn chung), giải thích (16px, `max-w-[75ch]`), bỏ `font-mono` khỏi công thức hóa học trong nội dung, nâng cỡ chữ Trình chiếu từng bước (`>=28px` / `>=24px`).
  - Ẩn nhãn `[L10]` trong `SearchableQuestionSelect` khi chỉ lọc 1 khối lớp; bỏ dấu cộng lặp trong `"Tạo câu tự do"`.
- **1.3 Nghiệm thu**:
  - `npm run build`: thành công (`✓ built in 10.58s`).
  - Test: `part1DesignTokens.test.jsx` (4/4 xanh), `submitFlowInteraction.test.jsx` (7/7 xanh), không có thêm test lỗi mới so với baseline.
  - Đo thực tế trên Edge headless: Mol HS `390×844` (`qFont=18px`, `optFont=16px`, `aBottom=409px <= 844`, `minFont=13px`, `overflow=false`), `1366×768` (`qFont=20px`, `optFont=17px`, `aBottom=290px <= 768`, `overflow=false`); `ThermoKinetics` (`18/16px` & `20/17px`); mở thử lớp 8 (`mole`), 9 (`drill`), 11 (`electro_eq`), 12 (`isomer`) không vỡ giao diện.

---

## Phần 2: Năng lượng & Tốc độ (Lớp 10, Chương 5 & 6)
### Kế hoạch ngắn
1. **2.1 & 2.2 Buồng va chạm (`hk2Ch5Ch6InteractiveData.js` + `KineticsCollisionLabPanel.jsx`)**:
   - Viết hàm thuần `computeKineticsRateFactor({ mode, concFactor, pressureFactor, tempC, t0C, catalystOn, surfaceMode })` đúng công thức:
     - Chế độ `"Khí + khí"` (`gas_gas`): `concFactor * pressureFactor^2 * 2^((tempC - t0C)/10) * (catalystOn ? 4 : 1)` (`v = k·C(A)·C(B)`).
     - Chế độ `"Rắn + dung dịch"` (`solid_solution`): `concFactor * surfaceFactor * 2^((tempC - t0C)/10)` (khóa áp suất, ẩn xúc tác).
   - Nén áp suất thật: `P×2` khoang còn `1/2`, `P×3` khoang còn `1/3`, giữ nguyên số hạt; thanh nồng độ A chỉ đổi số hạt A.
   - Thanh tốc độ thang log có mốc `×1`, `×10`, `×100`, `×1000`, `×10000` (luôn hiện con số).
   - Hạt đủ năng lượng (`E ≥ Ea`) có viền sáng; va chạm hiệu quả chớp sáng & tạo sản phẩm; % đủ năng lượng chỉ tăng theo T / XT (≤100%, ghi "số minh họa").
   - Câu giải thích đúng theo yếu tố vừa đổi + khu vực **So sánh Trước / Sau** (chọn yếu tố → dự đoán nhanh hơn / chậm hơn / không đổi → bấm `"Chạy"` → hiện 2 thanh Trước / Sau + hệ số × + nút `"Đặt lại"`, không tính điểm).
2. **2.3 Đồ thị `Ea` cạnh buồng va chạm**: Bỏ đường `"Năng lượng TB"`; hai đường có và không có xúc tác cùng mức chất đầu, sản phẩm và `ΔrH`, chỉ đỉnh khác nhau.
3. **2.4 Sơ đồ Enthalpy (`EnthalpyInteractivePanel.jsx` + `EnthalpySevenStepTheory.jsx`)**:
   - Trục chung `ΔfH` cho mọi phản ứng với vạch 0 `"Đơn chất bền, ΔfH = 0"`, chiều cao theo số thật (`CH4(g) -74,6 → -877,1`, `CH4(l) -74,6 → -965,1`, `HCl 0 → -184,6`, `CaCO3 -1206,9 → -1028,6`, `NO 0 → +180,6`), nhãn dùng đường dẫn không đè chữ.
   - Trục riêng cho `Eb` (mốc 0 là nguyên tử tự do ở trên cùng, ghi rõ mốc khác, mũi tên lên phá liên kết thu & xuống tạo liên kết tỏa đúng tỉ lệ) + vẫn khóa khi có rắn/lỏng.
   - Mục `"Mốc 0 mặt đất"` bước 4 Ch.5 xếp theo giá trị (`H2O(g) -241,8` cao hơn `H2O(l) -285,8` cao hơn `CO2 -393,5`), sửa nhãn bước `"Ký hiệu & Trạng thái"` không bị cắt.
4. **2.5 Lý thuyết Chương 6 (`KineticsFourStepTheory.jsx`)**:
   - Đồ thị khí bước 4 dùng đúng hàm mũ `V(t) = Vmax·(1 − e^(−kt))` (viết hàm thuần `sampleGasVolumeCurve`), tách 2 nút thí nghiệm (`Zn bột & Zn hạt`, `MnO2 & Fe2O3`), ghi `"cùng lượng chất đầu nên cùng Vmax"`.
   - Bước 1 thêm hình nhỏ tốc độ trung bình (độ dốc dây cung nối 2 điểm trên đồ thị `C(t)`).
   - Bước 2 thêm 5 cặp mini-SVG Trước / Sau cho 5 yếu tố cùng kiểu hạt với buồng va chạm.
5. **2.6 Điện thoại & 2.7 Nghiệm thu**: Buồng va chạm sticky trên mobile (`≤40%` chiều cao màn hình), không bị nút ghim che, chữ SVG ≥13px ở `390px` (có bố cục dọc cho màn hẹp), viết test tự động xác minh toàn bộ công thức & hình vẽ, build/test qua rồi commit Phần 2.
