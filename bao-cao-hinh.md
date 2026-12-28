# Báo cáo nâng cấp Hình minh họa SVG & Mô hình 3D Hóa 10 (Prompt C)

- **Nhánh git**: `hinh-minh-hoa-3d-10` (tách từ `noi-dung-hoa-10-b` tại `34d85d5`)
- **File mẫu**: `hinh-mau.html` đã ghép từ 6 phần, kiểm tra SHA-256 **6/6 phần ĐÚNG** và **Cả file ĐÚNG** (`8d46c1a0b071ff55861c24433413b0f6b6cd7845833b9273068fc615a6ae3d79`). Đã xóa `hinh-mau-1..6.txt` và `ghep-hinh-mau.cjs`; không commit `hinh-mau.html`.

## Lịch sử commit từng phần
| Phần | Commit | Mô tả |
|---|---|---|
| Phần 6 (`hinh 0`) | *(đang hoàn tất)* | `hinh 0: sua not` |
| Phần 1 (`hinh 1`) | *(chờ)* | Bộ vẽ dùng chung SVG & 3D |
| Phần 2 (`hinh 2`) | *(chờ)* | Thư viện 3D, 54+3 mẫu & `chem3dMapper` |
| Phần 3 (`hinh 3`) | *(chờ)* | Đồng bộ hình SVG 13 trò lớp 10 |
| Phần 4 (`hinh 4`) | *(chờ)* | Hình trong các tab lý thuyết lớp 10 |
| Phần 5 (`hinh 5`) | *(chờ)* | Kiểm thử, đối chiếu góc & nghiệm thu |

## Bảng tiến độ Phần 6 (6.1 → 6.6)
| Mục | Trạng thái | Ghi chú / Kết quả kiểm chứng |
|---|---|---|
| 6.1 Buồng va chạm khi đứng yên / reduced-motion / 390px | **Xong** | Thêm `rescaleParticlesForChamberWidth` (kéo `×1 → ×3 → ×1` hạt quay về vị trí cũ `< 1 px`, bảo toàn số hạt); nút `Đặt lại` rải đều lại hạt; khi `prefers-reduced-motion` bật, khởi đầu đứng yên và nút ghi `"Chạy"`, bấm mới chạy; thêm nhãn `Tốc độ: 4,0×` cạnh `V = V₀/2` trong khung ghim 390 px. |
| 6.2 Sơ đồ điều chế Cl₂ | **Xong** | Kéo dài ống vào bình 2 & 3 cắm sâu gần đáy (`y=174 / 184`) có bọt khí nổi từ miệng ống; dời chữ `Cl₂ khô` (desktop) và `Cl₂` (mobile) tách hẳn khỏi ống dẫn. |
| 6.3 Menu "Công cụ giáo viên" & "Tra cứu" ở 390 px | **Xong** | Cập nhật `Menu` trong `src/components/shared/UiKit.jsx`: ở màn `< 640 px` cố định `left: 12px; right: 12px`, cuộn dọc bên trong (`overflow-y: auto`), không bị tràn mép trái/phải. |
| 6.4 Chữ và nhãn (chỉ số dưới, Ea, NO, font Inter) | **Xong** | Bọc `QuickGuideCard` bằng `<ChemText>` (hết `V_m` thô ở trò Mol & mọi trò khác), đồng bộ `C_M`, `E_b`, `E_a`, `Δ_fH` dạng chỉ số dưới ở `App.jsx`, `ChemToolkitModal.jsx`, `MoleGame.jsx`, `BondComparisonPanel.jsx`, `BondEnergyPanel.jsx`, `HybridizationGame.jsx`, `HalogenInteractiveLabPanel.jsx`, `GroupTrendsSlider.jsx`; tăng khoảng trống giữa `"Sản phẩm"` và trục hoành ở đồ thị Ea; thêm dấu `+` thành `+180,6 kJ` cho sơ đồ NO; bỏ `font-mono` ở phương trình Trạm 1 và 2 khung điện phân dd NaCl. |
| 6.5 Đồng hồ hẹn giờ trên máy tính 1366 px | **Xong** | Đặt `headerTimerPill` cạnh tiêu đề trò chơi trên cả desktop lẫn mobile nên hàng nút thanh trên cùng giữ nguyên 1 hàng (`buttonsOnOneRow: true`). |
| 6.6 Nghiệm thu Phần 6 & thử hẹn giờ 2 trình duyệt | **Xong** | Đã chụp đủ ảnh `25`–`29` ở 1366 px & 390 px vào `anh-nghiem-thu-hinh/` (không commit). Đã thử đồng bộ WebRTC P2P thật giữa 3 phiên ẩn danh (phòng `NFXP37`, trạng thái `🟢 Đã nối 1-1`): Bắt đầu (`4:58` ↔ `4:58`), Tạm dừng (`4:58 · Tạm dừng` ↔ `4:58 · Tạm dừng`), Tiếp tục (`4:57` ↔ `4:57`), HS2 vào muộn nhận ngay (`4:49`), Tắt (`null` ↔ `null`), 0 lỗi console. |
