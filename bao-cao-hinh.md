# Báo cáo nâng cấp Hình minh họa SVG & Mô hình 3D Hóa 10 (Prompt C)

- **Nhánh git**: `hinh-minh-hoa-3d-10` (tách từ `noi-dung-hoa-10-b` tại `34d85d5`)
- **File mẫu**: `hinh-mau.html` đã ghép từ 6 phần, kiểm tra SHA-256 **6/6 phần ĐÚNG** và **Cả file ĐÚNG** (`8d46c1a0b071ff55861c24433413b0f6b6cd7845833b9273068fc615a6ae3d79`). Đã xóa `hinh-mau-1..6.txt` và `ghep-hinh-mau.cjs`; không commit `hinh-mau.html`.

## Lịch sử commit từng phần
| Phần | Commit | Mô tả |
|---|---|---|
| Phần 6 (`hinh 0`) | `be8724b` | `hinh 0: sua not` |
| Phần 1 (`hinh 1`) | *(đang hoàn tất)* | `hinh 1: bo ve dung chung` |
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

## Bảng tiến độ Phần 1 (1.1 → 1.7)
| Mục | Trạng thái | Ghi chú |
|---|---|---|
| 1.1 Bảng nguyên tử dùng chung SVG & 3D (`ATOM_PALETTE`) | **Xong** | Tạo `src/config/chemVisualPalette.js` từ bảng `ATOM` trong `hinh-mau.html` (Na `#7C5CE0`, Cl `#2B9348`, F `#1F9E8F`, O `#D93A32`, N `#3566DB`, C `#56637A`...) kèm đầy đủ nguyên tố 3D/nhóm A khác (`K, Fe, Co, Pt, Ag, He..Xe`); đồng bộ `CPK_COLORS` (`chem3dCatalog.js`) và `ELEMENT_META` (`constants.js`). |
| 1.2 Bảng bán kính ion riêng (`ION_RADII_PM`) | **Xong** | Đầy đủ bảng `ION` chuẩn (pm) kèm `getIonRadiusPm()`: cation luôn nhỏ hơn nguyên tử (`Na⁺ 102 < 166`, `Mg²⁺ 72 < 141`, `Al³⁺ 54 < 121`), anion luôn lớn hơn nguyên tử (`Cl⁻ 181 > 102`, `F⁻ 133 > 57`, `O²⁻ 140 > 66`). |
| 1.3 Component SVG chung (`ChemSvgPrimitives.jsx`) | **Xong** | `AtomBall` (ánh sáng góc trên trái `0.34, 0.3`), `BondStick` (đơn/đôi/ba cùng màu xám), `ElectronDot`, `LonePairLobe`, `HBondLine` (`#1D4ED8`), `VdwLine` (`#047857`), `ChemArrow`, `ChemSvgLabel`, `ElectronShells2D`, `WaterMolecule2D`, `ChemTestTube`, `TestTubeRackBg`. |
| 1.4 Hàm tính góc liên kết từ số độ | **Xong** | `computeBentCoords2D`, `computeRegularPolygon2D`, `chop3D`, `T4_DIRS`, `T3_DIRS`, `rotateAroundAxis3D`, `buildScene3D`, `measureAngle2D`, `measureAngle3D`, `gocDo` — test xác nhận H₂O 104,5°, NH₃ 107°, CH₄ 109,47°, BF₃ 120°, CO₂ 180° (sai số `< 0,05°`). |
| 1.5 Id gradient/clipPath duy nhất bằng `useId()` | **Xong** | `useSvgUid()` trong `AtomBall` và `ChemTestTube`, test xác nhận không trùng id khi vẽ nhiều hình cùng trang. |
| 1.6 Không phân biệt chỉ bằng màu | **Xong** | `HBondLine` (chấm thưa xanh dương `1 9`), `VdwLine` (chấm xanh lá `1 8`), các quả cầu/nhãn luôn kèm ký hiệu/dấu điện tích. |
| 1.7 CTCT & Lewis vẽ phẳng | **Xong** | Chỉ đồng bộ bảng màu phẳng `ELEMENT_META` theo `ATOM_PALETTE`, không biến Lewis/CTCT thành quả cầu bóng. |
