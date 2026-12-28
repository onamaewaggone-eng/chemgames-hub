# Báo cáo nâng cấp Hình minh họa SVG & Mô hình 3D Hóa 10 (Prompt C)

- **Nhánh git**: `hinh-minh-hoa-3d-10` (tách từ `noi-dung-hoa-10-b` tại `34d85d5`)
- **File mẫu**: `hinh-mau.html` đã ghép từ 6 phần, kiểm tra SHA-256 **6/6 phần ĐÚNG** và **Cả file ĐÚNG** (`8d46c1a0b071ff55861c24433413b0f6b6cd7845833b9273068fc615a6ae3d79`). Đã xóa `hinh-mau-1..6.txt` và `ghep-hinh-mau.cjs`; không commit `hinh-mau.html`.

## Lịch sử commit từng phần
| Phần | Commit | Mô tả |
|---|---|---|
| Phần 6 (`hinh 0`) | `be8724b` | `hinh 0: sua not` |
| Phần 1 (`hinh 1`) | `5df7e93` | `hinh 1: bo ve dung chung` |
| Phần 2 (`hinh 2`) | `1fd9327` | `hinh 2: nang cap thu vien 3d va chem3dMapper` |
| Phần 3 (`hinh 3`) | `cc25dce` | `hinh 3: dong bo hinh svg lop 10` |
| Phần 4 (`hinh 4`) | `d482a0f` | `hinh 4: bo sung hinh tab ly thuyet lop 10` |
| Phần 5 (`hinh 5`) | *(commit cuối cùng)* | `hinh 5: test va nghiem thu hinh 10` |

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


## Bảng tiến độ Phần 2 (2.1 → 2.5)
| Mục | Trạng thái | Ghi chú |
|---|---|---|
| 2.1 Khung nhìn 3D nền sáng, trục x/y/z, auto-fit & `ve3D` | **Xong** | Tạo `src/utils/chem3dRenderer.js` và `src/components/shared/StaticChem3DCanvas.jsx`: nền sáng gradient `#FFFFFF → #F3F7FC → #D5E0EE`, bỏ lưới sàn, bóng đổ mềm, tự canh vừa khung theo bán kính bao (70–85%), nút bật/tắt `Trục x, y, z` (mặc định bật ở orbital, sp/sp²/mây π, xen phủ; tắt ở mẫu còn lại), đổi màu thùy theo `MAUTHUY` (AO lai hóa xanh lá, π₁ xanh dương, π₂ cam, cặp e tự do vàng), thanh liên kết bắt đầu từ mặt quả cầu, liên kết đôi/ba cùng màu xám. |
| 2.2 Thay hình toàn bộ 54 mẫu lớp 10 + 3 mẫu `vdw_*` mới | **Xong** | Thay toàn bộ hình học 54 mẫu lớp 10 bằng bộ tọa độ chuẩn từ `NHOM3D` trong `hinh-mau.html` + bổ sung 3 mẫu mới (`vdw_hcl`, `vdw_pentane`, `vdw_neopentane`, tổng 57 mẫu lớp 10). Sửa hết lỗi góc ở `mol_nh3`, `bond_dative_h3o`, `mol_h2so4`, `hbond_h2o_network`, `hbond_ethanol_water`, `hbond_hf_chain`; `mol_nacl_lattice` 3×3×3 với `r(Cl⁻) > r(Na⁺)` (181 vs 102 pm), nhãn `Na⁺/Cl⁻`, tâm có 6 ion trái dấu; `mol_naoh` & `mol_caco3` tách ion kim loại không vẽ thanh CHT; thêm ghi chú mô hình hiện đại cho `atom_bohr_*`; sửa đường xúc tác `sim_enthalpy` luôn thỏa `peak(không XT) > peak(có XT) > max(CĐ, SP)`. |
| 2.3 Nhãn sạch & chỉ số dưới thật | **Xong** | Xóa sạch mọi mã hex hiển thị (`(#FACC15)`...) và tên màu tiếng Anh (`Cyan`, `Cyan–Teal`) trên toàn mã nguồn (0 kết quả còn sót). Sửa `p₂` → `p_z` hiển thị `<sub>z</sub>` qua `ChemText` / canvas; sửa riêng `ovl_sp_hcl` thành `H(1s) + Cl(3pₓ) → H–Cl (σ)` đúng mục 2.1. Đưa hướng dẫn thao tác ra ngoài khung canvas (`chem3d-interaction-hint`). |
| 2.4 Bộ ánh xạ `chem3dMapper` & chống lộ đáp án | **Xong** | Dùng ranh giới từ Unicode `(?<![\p{L}\p{N}])` / `(?![\p{L}\p{N}])` cờ `/iu` (hết lỗi "khi"/"chi" khớp HCl: giảm từ 116 xuống 11 câu HCl thật); ưu tiên công thức & tiêu đề trước câu hỏi; bỏ fallback gán bừa (trả `null` để ẩn nút 3D với câu không có mẫu thật như `drl_10_5`, `mole_10_17`, `pt_01`); ẩn nút 3D trước khi nộp trên màn hình học sinh ở trò Ô lượng tử, Lab, Lai hóa và câu hỏi về góc/lai hóa. |
| 2.5 Bố cục điện thoại, màn hình học sinh & `requestAnimationFrame` | **Xong** | Điện thoại đặt canvas 3D lên trên cùng (~44% chiều cao màn hình), gom danh sách mẫu & bộ lọc vào nút `Chọn mẫu`. Màn hình học sinh chỉ giữ mô hình, tên, 1 câu mô tả, nút xoay và đóng. Thay `setInterval 42ms` bằng `requestAnimationFrame` (dừng khi đóng modal, tab ẩn, đứng yên hoặc `prefers-reduced-motion`), bỏ hoàn toàn `shadowBlur`, giữ nguyên đồng bộ WebRTC P2P GV→HS. Cập nhật 3 assertion bảng màu tối & fallback cũ trong `src/__tests__/stage5Chem3D.test.js` và thêm `src/__tests__/part2Chem3D.test.jsx` (5/5 qua). |

### Bảng đối chiếu góc liên kết 3D lớp 10 (trước → sau sửa)
| Mẫu 3D | Góc kiểm tra | Trước sửa | Sau sửa | Chuẩn nhãn |
|---|---|---:|---:|---:|
| `mol_h2o` | H–O–H | 104,68° | **104,50°** | 104,5° |
| `mol_nh3` | H–N–H | 89,61° | **107,00°** | 107° |
| `mol_so2` | O–S–O | 120,09° | **119,50°** | 119,5° |
| `mol_h2so4` | O=S=O / O–S–O | 75,39° / 118,22° / 106,59° | **109,47°** (mọi góc) | Tứ diện (104°–119°) |
| `mol_hno3` | O–N–O | 116,55° | **120,00°** | 120° |
| `mol_caco3` | O–C–O | 120,47° | **120,00°** | 120° |
| `bond_dative_nh4` | H–N–H | 109,22° | **109,47°** | 109,5° |
| `bond_dative_h3o` | H–O–H | 92,39° | **113,00°** | ~113° |
| `hbond_h2o_network` | H–O–H (5 phân tử H₂O) | 122,97° / 116,76° / 123,68° | **104,50°–104,51°** | 104,5° |
| `hbond_ethanol_water` | C–O–H / H–O–H | 116,55° / 110,95° | **108,50° / 104,50°** | ~108,5° / 104,5° |
| `hbond_hf_chain` | F–F–F | 124,71° | **116,00°** | 116° |
| `org_propane` | C–C–C | 113,25° | **109,47°** | ~109,5° |
| `org_ethene` | H–C–C | 116,44° | **120,00°** | 120° |
| `org_methanol` | C–O–H | 112,88° | **108,50°** | ~108,5° |
| `org_methanal` | H–C–O | 117,72° | **120,00°** | 120° |

### Bảng ánh xạ mẫu 3D lớp 10 (`chem3dMapper`: 530 câu đang hiển thị)
- Giữ nguyên mẫu phù hợp: **323** câu · Đổi sang mẫu đúng hơn: **53** câu · Ẩn nút 3D (không gán mẫu sai): **154** câu.
- Trên màn hình học sinh trước khi nộp bài: bổ sung ẩn thêm ở các câu Ô lượng tử, Lab nhận biết và Xen phủ/Lai hóa/góc liên kết để không lộ đáp án.

<details>
<summary>Xem đầy đủ bảng ánh xạ 530 câu lớp 10 (id | mẫu cũ | mẫu mới | HS trước khi nộp)</summary>

| ID câu lớp 10 | Mẫu cũ | Mẫu mới | HS trước khi nộp |
|---|---|---|---|
| `lew_10_h2` | mol_h2 | mol_h2 | mol_h2 |
| `lew_10_f2` | mol_cl2 | ẩn | ẩn |
| `lew_10_cl2` | mol_cl2 | mol_cl2 | mol_cl2 |
| `lew_10_br2` | mol_cl2 | ẩn | ẩn |
| `lew_10_i2` | mol_cl2 | ẩn | ẩn |
| `lew_10_c2h6` | org_ethane | org_ethane | org_ethane |
| `lew_10_hf` | hbond_hf_chain | hbond_hf_chain | hbond_hf_chain |
| `lew_10_hcl` | mol_hcl | mol_hcl | mol_hcl |
| `lew_10_hbr` | mol_hcl | ẩn | ẩn |
| `lew_10_hi` | mol_hcl | ẩn | ẩn |
| `lew_10_h2o` | mol_h2o | mol_h2o | mol_h2o |
| `lew_10_h2s` | mol_h2 | ẩn | ẩn |
| `lew_10_nh3` | mol_nh3 | mol_nh3 | mol_nh3 |
| `lew_10_ph3` | mol_h2o | ẩn | ẩn |
| `lew_10_ch4` | org_ethane | org_methane | org_methane |
| `lew_10_ccl4` | mol_h2o | ẩn | ẩn |
| `lew_10_pcl3` | mol_h2o | ẩn | ẩn |
| `lew_10_of2` | mol_cl2 | ẩn | ẩn |
| `lew_10_scl2` | mol_cl2 | ẩn | ẩn |
| `lew_10_o2` | mol_o2 | mol_o2 | mol_o2 |
| `lew_10_n2` | ovl_triple_n2_c2h2 | mol_n2 | mol_n2 |
| `lew_10_co2` | mol_co2 | mol_co2 | mol_co2 |
| `lew_10_cs2` | mol_co2 | mol_co2 | mol_co2 |
| `lew_10_c2h4` | org_ethene | org_ethene | org_ethene |
| `lew_10_c2h2` | org_ethyne | org_ethyne | org_ethyne |
| `lew_10_hcn` | mol_h2 | ẩn | ẩn |
| `lew_10_hcho` | org_methanal | org_methanal | org_methanal |
| `lew_10_co` | mol_h2o | ẩn | ẩn |
| `lew_10_nh4` | bond_dative_nh4 | bond_dative_nh4 | bond_dative_nh4 |
| `lew_10_h3o` | bond_dative_h3o | bond_dative_h3o | bond_dative_h3o |
| `lew_10_o3` | mol_h2o | ẩn | ẩn |
| `lew_10_no2` | mol_o2 | ẩn | ẩn |
| `lew_10_so2` | mol_so2 | mol_so2 | mol_so2 |
| `lew_10_so3` | mol_h2o | ẩn | ẩn |
| `lew_10_hno3` | mol_hno3 | mol_hno3 | mol_hno3 |
| `lew_10_h2so3` | mol_h2 | ẩn | ẩn |
| `lew_10_h2so4` | mol_h2so4 | mol_h2so4 | mol_h2so4 |
| `lew_10_h3po4` | mol_h2o | ẩn | ẩn |
| `lew_10_h2co3` | mol_h2 | ẩn | ẩn |
| `lew_10_hclo4` | mol_h2o | ẩn | ẩn |
| `lew_10_nacl` | mol_nacl_lattice | mol_nacl_lattice | mol_nacl_lattice |
| `lew_10_naf` | mol_nacl_lattice | mol_nacl_lattice | mol_nacl_lattice |
| `lew_10_kbr` | mol_nacl_lattice | mol_nacl_lattice | mol_nacl_lattice |
| `lew_10_mgo` | mol_nacl_lattice | mol_nacl_lattice | mol_nacl_lattice |
| `lew_10_mgf2` | mol_cl2 | mol_nacl_lattice | mol_nacl_lattice |
| `lew_10_mgcl2` | mol_cl2 | mol_nacl_lattice | mol_nacl_lattice |
| `lew_10_na2s` | mol_nacl_lattice | mol_nacl_lattice | mol_nacl_lattice |
| `lew_10_caf2` | mol_cl2 | mol_nacl_lattice | mol_nacl_lattice |
| `lew_10_nano3` | mol_nacl_lattice | mol_nacl_lattice | mol_nacl_lattice |
| `lew_10_mgno32` | mol_nacl_lattice | mol_nacl_lattice | mol_nacl_lattice |
| `lew_10_na2so4` | mol_nacl_lattice | mol_nacl_lattice | mol_nacl_lattice |
| `lew_10_mgso4` | mol_nacl_lattice | mol_nacl_lattice | mol_nacl_lattice |
| `lew_10_al2so43` | lattice_al | mol_nacl_lattice | mol_nacl_lattice |
| `lew_10_na3po4` | mol_nacl_lattice | mol_nacl_lattice | mol_nacl_lattice |
| `lew_10_na2co3` | mol_nacl_lattice | mol_nacl_lattice | mol_nacl_lattice |
| `lew_10_caco3` | mol_caco3 | mol_caco3 | mol_caco3 |
| `lew_10_naclo` | mol_nacl_lattice | mol_nacl_lattice | mol_nacl_lattice |
| `lew_10_na2o2` | mol_o2 | mol_nacl_lattice | mol_nacl_lattice |
| `lew_10_naoh` | mol_naoh | mol_naoh | mol_naoh |
| `lew_10_nh4cl` | bond_dative_nh4 | bond_dative_nh4 | bond_dative_nh4 |
| `bal_10_1` | mol_nh3 | mol_nh3 | mol_nh3 |
| `bal_10_8` | mol_hcl | mol_hcl | mol_hcl |
| `bal_10_3` | mol_hno3 | mol_hno3 | mol_hno3 |
| `bal_10_9` | mol_nacl_lattice | mol_nacl_lattice | mol_nacl_lattice |
| `bal_10_19` | mol_hno3 | mol_hno3 | mol_hno3 |
| `bal_10_11` | mol_h2so4 | mol_h2so4 | mol_h2so4 |
| `bal_10_13` | mol_hcl | mol_h2o | mol_h2o |
| `bal_10_14` | mol_cl2 | ẩn | ẩn |
| `bal_10_18` | mol_hno3 | mol_hno3 | mol_hno3 |
| `bal_10_10` | mol_naoh | mol_naoh | mol_naoh |
| `bal_10_12` | mol_h2so4 | mol_h2so4 | mol_h2so4 |
| `bal_10_4` | mol_hcl | mol_hcl | mol_hcl |
| `bal_10_5` | mol_hno3 | mol_hno3 | mol_hno3 |
| `bal_10_7` | mol_hcl | mol_hcl | mol_hcl |
| `bal_10_21` | mol_h2so4 | mol_h2so4 | mol_h2so4 |
| `bal_10_22` | mol_h2so4 | mol_h2so4 | mol_h2so4 |
| `bal_10_6` | mol_hno3 | mol_hno3 | mol_hno3 |
| `bal_10_20` | mol_h2so4 | mol_h2so4 | mol_h2so4 |
| `bal_10_17` | mol_n2 | mol_n2 | mol_n2 |
| `bal_10_2` | mol_so2 | mol_so2 | mol_so2 |
| `bal_10_23` | mol_hno3 | mol_hno3 | mol_hno3 |
| `bal_10_16` | mol_co2 | mol_co2 | mol_co2 |
| `bal_10_15` | hbond_ethanol_water | hbond_ethanol_water | hbond_ethanol_water |
| `bal_10_24` | mol_co2 | mol_co2 | mol_co2 |
| `bal_10_25` | mol_hcl | mol_cl2 | mol_cl2 |
| `bal_10_26` | org_glucose | org_glucose | org_glucose |
| `bal_10_27` | hbond_ethanol_water | hbond_ethanol_water | hbond_ethanol_water |
| `bal_10_28` | sim_lechatelier_nh3 | sim_lechatelier_nh3 | sim_lechatelier_nh3 |
| `bal_10_29` | org_ethyne | org_ethyne | org_ethyne |
| `bal_10_30` | org_propane | org_propane | org_propane |
| `bal_10_31` | mol_hno3 | mol_hno3 | mol_hno3 |
| `bal_10_32` | mol_h2so4 | mol_h2so4 | mol_h2so4 |
| `bal_10_33` | mol_h2so4 | mol_h2so4 | mol_h2so4 |
| `bal_10_34` | mol_naoh | mol_naoh | mol_naoh |
| `bal_10_35` | mol_hcl | sim_redox_8_9 | sim_redox_8_9 |
| `bal_10_36` | mol_o2 | mol_o2 | mol_o2 |
| `bal_10_37` | hbond_ethanol_water | hbond_ethanol_water | hbond_ethanol_water |
| `bal_10_38` | mol_so2 | mol_so2 | mol_so2 |
| `bal_10_39` | mol_co2 | mol_co2 | mol_co2 |
| `bal_10_40` | mol_h2so4 | mol_h2so4 | mol_h2so4 |
| `bal_10_41` | mol_nh3 | mol_nh3 | mol_nh3 |
| `bal_10_42` | mol_co2 | mol_co2 | mol_co2 |
| `bal_10_43` | mol_so2 | mol_so2 | mol_so2 |
| `bal_10_44` | mol_hcl | sim_redox_8_9 | sim_redox_8_9 |
| `bal_10_45` | mol_hno3 | mol_hno3 | mol_hno3 |
| `bal_10_46` | mol_h2so4 | mol_h2so4 | mol_h2so4 |
| `bal_10_47` | mol_hcl | mol_hcl | mol_hcl |
| `bal_10_48` | mol_naoh | mol_naoh | mol_naoh |
| `bal_10_49` | mol_h2so4 | mol_h2so4 | mol_h2so4 |
| `bal_10_50` | mol_h2o | mol_h2o | mol_h2o |
| `bal_10_51` | sim_redox_8_9 | sim_redox_8_9 | sim_redox_8_9 |
| `bal_10_52` | mol_naoh | mol_naoh | mol_naoh |
| `bal_10_53` | org_saccharose | org_saccharose | org_saccharose |
| `hyb_col_h2` | ovl_ss_h2 | ovl_ss_h2 | ẩn |
| `hyb_col_hd` | ovl_ss_h2 | ovl_ss_h2 | ẩn |
| `hyb_col_lih` | ovl_ss_h2 | ovl_ss_h2 | ẩn |
| `hyb_col_hf` | ovl_sp_hcl | ovl_sp_hcl | ẩn |
| `hyb_col_hcl` | ovl_sp_hcl | ovl_sp_hcl | ẩn |
| `hyb_col_hbr` | ovl_sp_hcl | ovl_sp_hcl | ẩn |
| `hyb_col_hi` | ovl_sp_hcl | ovl_sp_hcl | ẩn |
| `hyb_col_f2` | ovl_pp_cl2 | ovl_pp_cl2 | ẩn |
| `hyb_col_cl2` | ovl_pp_cl2 | ovl_pp_cl2 | ẩn |
| `hyb_col_br2` | ovl_pp_cl2 | ovl_pp_cl2 | ẩn |
| `hyb_col_i2` | ovl_pp_cl2 | ovl_pp_cl2 | ẩn |
| `hyb_col_icl` | ovl_pp_cl2 | ovl_pp_cl2 | ẩn |
| `hyb_col_pi_o2` | ovl_pp_cl2 | ovl_pp_cl2 | ẩn |
| `hyb_col_pi_c2h4` | ovl_double_c2h4 | ovl_double_c2h4 | ẩn |
| `hyb_col_pi_hcho` | ovl_double_c2h4 | ovl_double_c2h4 | ẩn |
| `hyb_col_pi_n2` | ovl_pp_cl2 | ovl_pp_cl2 | ẩn |
| `hyb_col_pi_c2h2` | ovl_triple_n2_c2h2 | ovl_triple_n2_c2h2 | ẩn |
| `hyb_cnt_o2` | mol_hcl | mol_o2 | ẩn |
| `hyb_cnt_n2` | mol_hcl | mol_n2 | ẩn |
| `hyb_cnt_co2` | hyb_sp_co2 | hyb_sp_co2 | ẩn |
| `hyb_cnt_hcn` | hyb_sp_c2h2 | hyb_sp_c2h2 | ẩn |
| `hyb_cnt_hno3` | mol_hno3 | mol_hno3 | ẩn |
| `hyb_cnt_c2h4` | hyb_sp2_c2h4 | hyb_sp2_c2h4 | ẩn |
| `hyb_cnt_c2h2` | hyb_sp_c2h2 | hyb_sp_c2h2 | ẩn |
| `hyb_cnt_hcho` | hyb_sp2_c2h4 | hyb_sp2_c2h4 | ẩn |
| `hyb_cnt_acrylo` | mol_hcl | ẩn | ẩn |
| `hyb_cnt_butadiene` | mol_hcl | ẩn | ẩn |
| `hyb_cnt_but2yne` | org_propyne | org_propyne | ẩn |
| `hyb_cnt_vinylacetylene` | org_ethyne | ẩn | ẩn |
| `hyb_cnt_propadiene` | mol_hcl | ẩn | ẩn |
| `hyb_cnt_h2o2` | hyb_sp3_h2o | ẩn | ẩn |
| `hyb_blend_c2h2` | hyb_sp_c2h2 | hyb_sp_c2h2 | ẩn |
| `hyb_blend_co2` | hyb_sp_co2 | hyb_sp_co2 | ẩn |
| `hyb_blend_becl2` | hyb_sp_becl2 | hyb_sp_becl2 | ẩn |
| `hyb_blend_c3_mix` | hyb_sp_c2h2 | hyb_sp_c2h2 | ẩn |
| `hyb_blend_c2h4` | hyb_sp2_c2h4 | hyb_sp2_c2h4 | ẩn |
| `hyb_blend_hcho` | hyb_sp2_c2h4 | hyb_sp2_c2h4 | ẩn |
| `hyb_blend_bf3` | hyb_sp2_bf3 | hyb_sp2_bf3 | ẩn |
| `hyb_blend_c2_mix` | hyb_sp2_c2h4 | hyb_sp2_c2h4 | ẩn |
| `hyb_blend_ch4` | hyb_sp3_ch4 | hyb_sp3_ch4 | ẩn |
| `hyb_blend_nh3` | hyb_sp3_nh3 | hyb_sp3_nh3 | ẩn |
| `hyb_blend_h2o` | hyb_sp3_h2o | hyb_sp3_h2o | ẩn |
| `hyb_blend_c1_mix` | hyb_sp3_ch4 | hyb_sp3_ch4 | ẩn |
| `hyb_blend_ch3oh` | hyb_sp3_h2o | hyb_sp3_h2o | ẩn |
| `hyb_10_co2` | hyb_sp_co2 | hyb_sp_co2 | ẩn |
| `hyb_10_becl2` | hyb_sp_becl2 | hyb_sp_becl2 | ẩn |
| `hyb_10_c2h2` | hyb_sp_c2h2 | hyb_sp_c2h2 | ẩn |
| `hyb_10_bf3` | hyb_sp2_bf3 | hyb_sp2_bf3 | ẩn |
| `hyb_10_c2h4` | hyb_sp2_c2h4 | hyb_sp2_c2h4 | ẩn |
| `hyb_10_hcho_vsepr` | hyb_sp2_c2h4 | hyb_sp2_c2h4 | ẩn |
| `hyb_10_so2_vsepr` | hyb_sp2_so2 | hyb_sp2_so2 | ẩn |
| `hyb_10_ch4` | hyb_sp3_ch4 | hyb_sp3_ch4 | ẩn |
| `hyb_10_nh3` | hyb_sp3_nh3 | hyb_sp3_nh3 | ẩn |
| `hyb_10_h2o` | hyb_sp3_h2o | hyb_sp3_h2o | ẩn |
| `hyb_10_nh4_vsepr` | bond_dative_nh4 | bond_dative_nh4 | ẩn |
| `hyb_10_cs2_vsepr` | hyb_sp_co2 | hyb_sp_co2 | ẩn |
| `hyb_10_so3_vsepr` | hyb_sp2_bf3 | hyb_sp2_bf3 | ẩn |
| `hyb_10_ccl4_vsepr` | hyb_sp3_ch4 | hyb_sp3_ch4 | ẩn |
| `bng_10_1` | mol_cl2 | ẩn | ẩn |
| `drl_10_1` | mol_hcl | ẩn | ẩn |
| `drl_10_2` | mol_hcl | ẩn | ẩn |
| `drl_10_3` | mol_hcl | ẩn | ẩn |
| `drl_10_4` | mol_nacl_lattice | mol_naoh | mol_naoh |
| `drl_10_5` | mol_hcl | ẩn | ẩn |
| `drl_10_6` | lattice_fe | ẩn | ẩn |
| `drl_10_7` | atom_bohr_na | ẩn | ẩn |
| `drl_10_8` | mol_nacl_lattice | ẩn | ẩn |
| `drl_10_9` | hbond_h2o_network | hbond_h2o_network | hbond_h2o_network |
| `drl_10_10` | mol_hcl | ẩn | ẩn |
| `drl_10_11` | mol_hcl | ẩn | ẩn |
| `drl_10_12` | mol_hcl | mol_n2 | mol_n2 |
| `drl_10_17` | mol_o2 | mol_o2 | mol_o2 |
| `drl_10_18` | mol_hcl | ẩn | ẩn |
| `drl_10_19` | mol_hcl | mol_o2 | mol_o2 |
| `drl_10_20` | mol_hcl | ẩn | ẩn |
| `drl_10_21` | mol_hcl | ẩn | ẩn |
| `drl_10_22` | sim_kinetics_collision | ẩn | ẩn |
| `drl_10_23` | mol_caco3 | mol_caco3 | mol_caco3 |
| `drl_10_24` | sim_kinetics_collision | ẩn | ẩn |
| `drl_10_25` | mol_hcl | ẩn | ẩn |
| `drl_10_26` | mol_so2 | mol_so2 | mol_so2 |
| `drl_10_27` | mol_hcl | ẩn | ẩn |
| `drl_10_28` | mol_hcl | ẩn | ẩn |
| `drl_10_29` | hbond_h2o_network | hbond_h2o_network | hbond_h2o_network |
| `drl_10_31` | lattice_fe | ẩn | ẩn |
| `drl_10_33` | mol_hcl | ẩn | ẩn |
| `drl_10_34` | mol_hcl | ẩn | ẩn |
| `drl_10_35` | org_methane | org_methane | org_methane |
| `drl_10_36` | coord_cu_h2o6 | mol_nacl_lattice | mol_nacl_lattice |
| `drl_10_37` | mol_nacl_lattice | mol_nacl_lattice | mol_nacl_lattice |
| `drl_10_38` | mol_nacl_lattice | mol_nacl_lattice | mol_nacl_lattice |
| `drl_10_39` | mol_hcl | ẩn | ẩn |
| `drl_10_40` | mol_h2o | ẩn | ẩn |
| `drl_10_41` | mol_so2 | mol_so2 | mol_so2 |
| `drl_10_42` | mol_h2o | ẩn | ẩn |
| `drl_10_43` | hbond_h2o_network | hbond_h2o_network | hbond_h2o_network |
| `drl_10_44` | mol_hcl | ẩn | ẩn |
| `drl_10_45` | atom_bohr_c | ẩn | ẩn |
| `drl_10_46` | mol_co2 | mol_co2 | mol_co2 |
| `drl_10_47` | lattice_cu | ẩn | ẩn |
| `drl_10_48` | mol_hcl | ẩn | ẩn |
| `drl_10_49` | mol_hcl | ẩn | ẩn |
| `drl_10_50` | mol_hcl | ẩn | ẩn |
| `drl_10_51` | lattice_cu | ẩn | ẩn |
| `drl_10_53` | mol_hno3 | mol_hno3 | mol_hno3 |
| `drl_10_54` | mol_o2 | ẩn | ẩn |
| `drl_10_55` | mol_hcl | ẩn | ẩn |
| `drl_10_69` | mol_nacl_lattice | mol_naoh | mol_naoh |
| `drl_10_70` | hbond_ethanol_water | mol_o2 | mol_o2 |
| `drl_10_56` | mol_hcl | mol_hcl | mol_hcl |
| `drl_10_57` | mol_naoh | mol_cl2 | mol_cl2 |
| `drl_10_59` | mol_hcl | ẩn | ẩn |
| `drl_10_71` | mol_nacl_lattice | mol_h2so4 | mol_h2so4 |
| `drl_10_60` | mol_h2 | ẩn | ẩn |
| `drl_10_61` | atom_bohr_c | ẩn | ẩn |
| `drl_10_62` | atom_bohr_c | ẩn | ẩn |
| `drl_10_63` | mol_hcl | ẩn | ẩn |
| `drl_10_64` | atom_bohr_na | ẩn | ẩn |
| `drl_10_65` | mol_hcl | ẩn | ẩn |
| `drl_10_66` | mol_hcl | ẩn | ẩn |
| `drl_10_73` | mol_hcl | ẩn | ẩn |
| `drl_10_74` | mol_hcl | ẩn | ẩn |
| `drl_10_75` | mol_hcl | ẩn | ẩn |
| `drl_10_76` | mol_hcl | ẩn | ẩn |
| `drl_10_77` | lattice_fe | ẩn | ẩn |
| `drl_10_78` | atom_bohr_na | ẩn | ẩn |
| `drl_10_79` | atom_bohr_na | ẩn | ẩn |
| `drl_10_80` | mol_nacl_lattice | mol_nacl_lattice | mol_nacl_lattice |
| `drl_10_81` | mol_h2o | ẩn | ẩn |
| `drl_10_82` | mol_nacl_lattice | mol_nacl_lattice | mol_nacl_lattice |
| `drl_10_83` | mol_hcl | mol_hcl | mol_hcl |
| `drl_10_84` | mol_co2 | ẩn | ẩn |
| `orb_10_c` | dyn_atom_z6 | dyn_atom_z6 | ẩn |
| `orb_10_n` | dyn_atom_z7 | dyn_atom_z7 | ẩn |
| `orb_10_o` | dyn_atom_z8 | dyn_atom_z8 | ẩn |
| `orb_10_f` | dyn_atom_z9 | dyn_atom_z9 | ẩn |
| `orb_10_ne` | dyn_atom_z10 | dyn_atom_z10 | ẩn |
| `orb_10_na` | dyn_atom_z11 | dyn_atom_z11 | ẩn |
| `orb_10_mg` | dyn_atom_z12 | dyn_atom_z12 | ẩn |
| `orb_10_al` | dyn_atom_z13 | dyn_atom_z13 | ẩn |
| `orb_10_p` | dyn_atom_z15 | dyn_atom_z15 | ẩn |
| `orb_10_s` | dyn_atom_z16 | dyn_atom_z16 | ẩn |
| `orb_10_cl` | dyn_atom_z17 | dyn_atom_z17 | ẩn |
| `orb_10_k` | dyn_atom_z19 | dyn_atom_z19 | ẩn |
| `orb_10_ca` | dyn_atom_z20 | dyn_atom_z20 | ẩn |
| `orb_10_sc` | dyn_atom_z21 | dyn_atom_z21 | ẩn |
| `orb_10_cr` | dyn_atom_z24 | dyn_atom_z24 | ẩn |
| `orb_10_mn` | dyn_atom_z25 | dyn_atom_z25 | ẩn |
| `orb_10_fe` | dyn_atom_z26 | dyn_atom_z26 | ẩn |
| `orb_10_cu` | dyn_atom_z29 | dyn_atom_z29 | ẩn |
| `orb_10_zn` | dyn_atom_z30 | dyn_atom_z30 | ẩn |
| `orb_10_ge` | dyn_atom_z32 | dyn_atom_z32 | ẩn |
| `orb_10_as` | dyn_atom_z33 | dyn_atom_z33 | ẩn |
| `orb_10_br` | dyn_atom_z35 | dyn_atom_z35 | ẩn |
| `orb_10_ion_na_p` | dyn_atom_z11 | dyn_atom_z11 | ẩn |
| `orb_10_ion_mg_2p` | dyn_atom_z12 | dyn_atom_z12 | ẩn |
| `orb_10_ion_al_3p` | dyn_atom_z13 | dyn_atom_z13 | ẩn |
| `orb_10_ion_k_p` | dyn_atom_z19 | dyn_atom_z19 | ẩn |
| `orb_10_ion_ca_2p` | dyn_atom_z20 | dyn_atom_z20 | ẩn |
| `orb_10_ion_f_m` | dyn_atom_z9 | dyn_atom_z9 | ẩn |
| `orb_10_ion_o_2m` | dyn_atom_z8 | dyn_atom_z8 | ẩn |
| `orb_10_ion_n_3m` | dyn_atom_z7 | dyn_atom_z7 | ẩn |
| `orb_10_ion_cl_m` | dyn_atom_z17 | dyn_atom_z17 | ẩn |
| `orb_10_ion_s_2m` | dyn_atom_z16 | dyn_atom_z16 | ẩn |
| `trd_10_1` | mol_hcl | ẩn | ẩn |
| `trd_10_2` | mol_hcl | ẩn | ẩn |
| `trd_10_3` | mol_hcl | ẩn | ẩn |
| `trd_10_4` | mol_hcl | ẩn | ẩn |
| `trd_10_5` | mol_naoh | ẩn | ẩn |
| `trd_10_6` | mol_hcl | ẩn | ẩn |
| `trd_10_7` | mol_hcl | ẩn | ẩn |
| `trd_10_8` | mol_hcl | ẩn | ẩn |
| `lab_10_1` | sim_acid_metal_base | sim_acid_metal_base | ẩn |
| `lab_10_2` | sim_acid_metal_base | sim_acid_metal_base | ẩn |
| `lab_10_3` | sim_acid_metal_base | sim_acid_metal_base | ẩn |
| `lab_10_4` | sim_acid_metal_base | sim_acid_metal_base | ẩn |
| `lab_10_5` | sim_acid_metal_base | sim_acid_metal_base | ẩn |
| `lab_10_6` | sim_acid_metal_base | sim_acid_metal_base | ẩn |
| `lab_10_7` | sim_acid_metal_base | sim_acid_metal_base | ẩn |
| `lab_10_8` | sim_acid_metal_base | sim_acid_metal_base | ẩn |
| `lab_10_9` | sim_acid_metal_base | sim_acid_metal_base | ẩn |
| `lab_10_10` | sim_acid_metal_base | sim_acid_metal_base | ẩn |
| `lab_10_11` | sim_acid_metal_base | sim_acid_metal_base | ẩn |
| `lab_10_12` | sim_acid_metal_base | sim_acid_metal_base | ẩn |
| `nom_10_h1` | hbond_hf_chain | hbond_hf_chain | hbond_hf_chain |
| `nom_10_h2` | mol_hcl | mol_h2 | mol_h2 |
| `nom_10_h3` | mol_nacl_lattice | ẩn | ẩn |
| `nom_10_h4` | mol_cl2 | ẩn | ẩn |
| `nom_10_h5` | mol_hcl | mol_hcl | mol_hcl |
| `nom_10_h6` | mol_hcl | ẩn | ẩn |
| `nom_10_h7` | mol_cl2 | ẩn | ẩn |
| `nom_10_h8` | mol_nacl_lattice | ẩn | ẩn |
| `nom_10_i1` | sim_redox_8_9 | ẩn | ẩn |
| `nom_10_i2` | mol_cl2 | ẩn | ẩn |
| `nom_10_i3` | bond_dative_nh4 | bond_dative_nh4 | bond_dative_nh4 |
| `nom_10_i4` | lattice_al | ẩn | ẩn |
| `nom_10_i5` | bond_dative_nh4 | bond_dative_nh4 | bond_dative_nh4 |
| `nom_10_i6` | bond_dative_nh4 | bond_dative_nh4 | bond_dative_nh4 |
| `nom_10_i7` | lattice_cu | ẩn | ẩn |
| `nom_10_i8` | sim_redox_8_9 | ẩn | ẩn |
| `mole_10_01` | mol_hcl | ẩn | ẩn |
| `mole_10_02` | mol_hcl | mol_hcl | mol_hcl |
| `mole_10_03` | mol_hcl | mol_cl2 | mol_cl2 |
| `mole_10_04` | mol_hno3 | mol_hno3 | mol_hno3 |
| `mole_10_05` | mol_hno3 | mol_hno3 | mol_hno3 |
| `mole_10_06` | mol_h2so4 | mol_h2so4 | mol_h2so4 |
| `mole_10_07` | mol_h2so4 | mol_h2so4 | mol_h2so4 |
| `mole_10_08` | mol_hcl | mol_o2 | mol_o2 |
| `mole_10_09` | mol_caco3 | mol_caco3 | mol_caco3 |
| `mole_10_10` | org_ethane | org_methane | org_methane |
| `mole_10_11` | mol_cl2 | mol_cl2 | mol_cl2 |
| `mole_10_12` | mol_nh3 | sim_lechatelier_nh3 | sim_lechatelier_nh3 |
| `mole_10_13` | hbond_ethanol_water | org_ethanol | org_ethanol |
| `mole_10_14` | mol_hcl | ẩn | ẩn |
| `mole_10_15` | mol_hcl | mol_o2 | mol_o2 |
| `mole_10_16` | org_ethane | org_methane | org_methane |
| `mole_10_17` | mol_hcl | ẩn | ẩn |
| `mole_10_18` | mol_hcl | ẩn | ẩn |
| `mole_10_19` | mol_hcl | ẩn | ẩn |
| `mole_10_20` | mol_hcl | ẩn | ẩn |
| `mole_10_21` | mol_hcl | ẩn | ẩn |
| `mole_10_22` | mol_hcl | ẩn | ẩn |
| `mole_10_34` | mol_hcl | ẩn | ẩn |
| `mole_10_35` | mol_hcl | ẩn | ẩn |
| `mole_10_36` | mol_hcl | ẩn | ẩn |
| `mole_10_23` | mol_hcl | ẩn | ẩn |
| `mole_10_24` | mol_hcl | ẩn | ẩn |
| `mole_10_25` | mol_hcl | ẩn | ẩn |
| `mole_10_26` | mol_hcl | ẩn | ẩn |
| `mole_10_37` | mol_hcl | ẩn | ẩn |
| `mole_10_38` | mol_hcl | ẩn | ẩn |
| `mole_10_27` | mol_h2so4 | mol_h2so4 | mol_h2so4 |
| `mole_10_28` | mol_h2so4 | mol_h2so4 | mol_h2so4 |
| `mole_10_29` | mol_so2 | mol_o2 | mol_o2 |
| `mole_10_31` | mol_cl2 | ẩn | ẩn |
| `mole_10_39` | mol_hcl | ẩn | ẩn |
| `mole_10_40` | mol_nacl_lattice | mol_nacl_lattice | mol_nacl_lattice |
| `mole_10_41` | mol_hcl | ẩn | ẩn |
| `mole_10_42` | mol_hcl | ẩn | ẩn |
| `mole_10_43` | mol_naoh | mol_h2 | mol_h2 |
| `mole_10_44` | mol_hcl | mol_hcl | mol_hcl |
| `mole_10_45` | mol_hcl | ẩn | ẩn |
| `mole_10_46` | mol_h2so4 | mol_h2so4 | mol_h2so4 |
| `mole_10_47` | mol_h2so4 | mol_h2so4 | mol_h2so4 |
| `met_10_01` | mol_hcl | ẩn | ẩn |
| `met_10_02` | mol_hcl | ẩn | ẩn |
| `met_10_03` | mol_hcl | ẩn | ẩn |
| `met_10_04` | mol_nacl_lattice | mol_nacl_lattice | mol_nacl_lattice |
| `met_10_05` | mol_hcl | mol_cl2 | mol_cl2 |
| `met_10_06` | hbond_hf_chain | hbond_hf_chain | hbond_hf_chain |
| `met_10_07` | mol_h2so4 | mol_h2so4 | mol_h2so4 |
| `met_10_08` | mol_nacl_lattice | mol_nacl_lattice | mol_nacl_lattice |
| `met_10_09` | org_saccharose | org_saccharose | org_saccharose |
| `pt_01` | mol_hcl | ẩn | ẩn |
| `pt_02` | mol_hcl | ẩn | ẩn |
| `pt_03` | mol_hcl | ẩn | ẩn |
| `pt_04` | mol_naoh | ẩn | ẩn |
| `pt_05` | mol_hcl | ẩn | ẩn |
| `pt_06` | mol_hcl | ẩn | ẩn |
| `pt_07` | mol_hcl | ẩn | ẩn |
| `pt_08` | mol_hcl | ẩn | ẩn |
| `pt_09` | mol_hcl | ẩn | ẩn |
| `pt_10` | mol_hcl | ẩn | ẩn |
| `pt_11` | mol_hcl | ẩn | ẩn |
| `pt_12` | mol_hcl | ẩn | ẩn |
| `pt_13` | mol_naoh | ẩn | ẩn |
| `pt_14` | mol_hcl | ẩn | ẩn |
| `pt_15` | mol_hcl | ẩn | ẩn |
| `pt_16` | mol_hcl | ẩn | ẩn |
| `pt_17` | mol_hcl | ẩn | ẩn |
| `pt_18` | mol_h2so4 | ẩn | ẩn |
| `pt_19` | mol_hno3 | ẩn | ẩn |
| `pt_20` | mol_hno3 | ẩn | ẩn |
| `pt_21` | mol_hno3 | ẩn | ẩn |
| `pt_22` | mol_h2so4 | ẩn | ẩn |
| `pt_23` | mol_naoh | ẩn | ẩn |
| `pt_24` | mol_hcl | ẩn | ẩn |
| `pt_25` | mol_naoh | ẩn | ẩn |
| `pt_26` | mol_hcl | ẩn | ẩn |
| `pt_27` | mol_hcl | ẩn | ẩn |
| `pt_28` | mol_h2so4 | ẩn | ẩn |
| `inter_sort_01` | org_methane | org_methane | org_methane |
| `inter_sort_02` | mol_hcl | mol_h2o | mol_h2o |
| `inter_sort_03` | hbond_hf_chain | hbond_hf_chain | hbond_hf_chain |
| `inter_sort_04` | mol_hcl | mol_hcl | mol_hcl |
| `inter_sort_05` | mol_nh3 | mol_nh3 | mol_nh3 |
| `inter_sort_06` | mol_hcl | mol_cl2 | mol_cl2 |
| `inter_sort_07` | mol_hcl | ẩn | ẩn |
| `inter_sort_08` | org_isobutane | org_isobutane | org_isobutane |
| `inter_sort_09` | mol_hcl | vdw_neopentane | vdw_neopentane |
| `inter_sort_10` | org_isobutane | org_isobutane | org_isobutane |
| `inter_sort_11` | hbond_ethanol_water | hbond_ethanol_water | hbond_ethanol_water |
| `inter_sort_12` | org_methanol | org_methanol | org_methanol |
| `inter_sort_13` | mol_hcl | ẩn | ẩn |
| `inter_sort_14` | org_ethane | org_ethane | org_ethane |
| `inter_sort_15` | hbond_ethanol_water | hbond_ethanol_water | hbond_ethanol_water |
| `inter_sort_16` | mol_nh3 | mol_nh3 | mol_nh3 |
| `inter_sort_17` | org_ethanol | org_ethanol | org_ethanol |
| `inter_mc_01` | hbond_h2o_network | hbond_h2o_network | hbond_h2o_network |
| `inter_mc_02` | hbond_h2o_network | hbond_h2o_network | hbond_h2o_network |
| `inter_mc_03` | hbond_h2o_network | mol_nh3 | mol_nh3 |
| `inter_mc_04` | hbond_h2o_network | hbond_h2o_network | hbond_h2o_network |
| `inter_mc_05` | hbond_ethanol_water | hbond_ethanol_water | hbond_ethanol_water |
| `inter_mc_06` | hbond_h2o_network | hbond_h2o_network | hbond_h2o_network |
| `inter_mc_07` | hbond_ethanol_water | org_ethanol | org_ethanol |
| `inter_mc_08` | hbond_h2o_network | hbond_h2o_network | hbond_h2o_network |
| `inter_mc_09` | org_acetic_acid | org_acetic_acid | org_acetic_acid |
| `inter_mc_10` | mol_h2o | ẩn | ẩn |
| `inter_mc_11` | mol_h2o | ẩn | ẩn |
| `inter_mc_12` | hbond_h2o_network | hbond_h2o_network | hbond_h2o_network |
| `inter_mc_13` | mol_hcl | vdw_neopentane | vdw_neopentane |
| `inter_mc_14` | mol_hcl | ẩn | ẩn |
| `inter_mc_15` | org_ethane | org_ethane | org_ethane |
| `inter_mc_16` | mol_h2o | ẩn | ẩn |
| `inter_mc_17` | hbond_ethanol_water | org_ethanol | org_ethanol |
| `inter_mc_18` | mol_hcl | mol_n2 | mol_n2 |
| `inter_mc_19` | hbond_h2o_network | mol_nh3 | mol_nh3 |
| `inter_mc_20` | org_benzene | org_benzene | org_benzene |
| `inter_tf_01` | hbond_h2o_network | hbond_h2o_network | hbond_h2o_network |
| `inter_tf_02` | org_methane | org_methane | org_methane |
| `inter_tf_03` | hbond_ethanol_water | hbond_ethanol_water | hbond_ethanol_water |
| `inter_tf_04` | hbond_hf_chain | ẩn | ẩn |
| `inter_tf_05` | mol_nh3 | hbond_hf_chain | hbond_hf_chain |
| `inter_tf_06` | mol_h2 | vdw_neopentane | vdw_neopentane |
| `inter_tf_07` | hbond_h2o_network | org_isobutane | org_isobutane |
| `inter_tf_08` | org_ethanol | org_ethanol | org_ethanol |
| `inter_sa_01` | hbond_ethanol_water | hbond_h2o_network | hbond_h2o_network |
| `inter_sa_02` | hbond_ethanol_water | hbond_ethanol_water | hbond_ethanol_water |
| `inter_sa_03` | hbond_hf_chain | hbond_h2o_network | hbond_h2o_network |
| `inter_sa_04` | hbond_h2o_network | hbond_h2o_network | hbond_h2o_network |
| `inter_sa_05` | hbond_ethanol_water | hbond_h2o_network | hbond_h2o_network |
| `inter_sa_06` | hbond_h2o_network | org_ethene | org_ethene |
| `inter_sa_07` | org_isobutane | org_ethane | org_ethane |
| `inter_sa_08` | mol_hcl | mol_h2o | mol_h2o |
| `inter_sa_09` | hbond_h2o_network | org_ethene | org_ethene |
| `inter_sa_10` | hbond_h2o_network | org_acetic_acid | org_acetic_acid |
| `inter_sa_11` | org_methanol | org_methanol | org_methanol |
| `inter_sa_12` | hbond_ethanol_water | hbond_ethanol_water | hbond_ethanol_water |
| `inter_choice_ch3_1` | hbond_h2o_network | hbond_h2o_network | hbond_h2o_network |
| `inter_tf_ch3_5` | mol_nh3 | hbond_hf_chain | hbond_hf_chain |
| `tk_c5_01` | sim_enthalpy_exo | sim_enthalpy_exo | sim_enthalpy_exo |
| `tk_c5_02` | sim_enthalpy_exo | sim_enthalpy_exo | sim_enthalpy_exo |
| `tk_c5_03` | sim_enthalpy_exo | sim_enthalpy_exo | sim_enthalpy_exo |
| `tk_c5_04` | sim_enthalpy_exo | sim_enthalpy_exo | sim_enthalpy_exo |
| `tk_c5_06` | sim_enthalpy_exo | sim_enthalpy_exo | sim_enthalpy_exo |
| `tk_c5_07` | sim_enthalpy_exo | sim_enthalpy_exo | sim_enthalpy_exo |
| `tk_c5_08` | sim_enthalpy_exo | sim_enthalpy_exo | sim_enthalpy_exo |
| `tk_c5_09` | sim_enthalpy_exo | sim_enthalpy_exo | sim_enthalpy_exo |
| `tk_c5_10` | sim_enthalpy_exo | sim_enthalpy_exo | sim_enthalpy_exo |
| `tk_c5_11` | sim_enthalpy_exo | sim_enthalpy_exo | sim_enthalpy_exo |
| `tk_c5_12` | sim_enthalpy_exo | sim_enthalpy_exo | sim_enthalpy_exo |
| `tk_c5_13` | sim_enthalpy_exo | sim_enthalpy_exo | sim_enthalpy_exo |
| `tk_c5_14` | sim_enthalpy_exo | sim_enthalpy_exo | sim_enthalpy_exo |
| `tk_c6_01` | sim_kinetics_collision | sim_kinetics_collision | sim_kinetics_collision |
| `tk_c6_02` | sim_kinetics_collision | sim_kinetics_collision | sim_kinetics_collision |
| `tk_c6_03` | sim_kinetics_collision | sim_kinetics_collision | sim_kinetics_collision |
| `tk_c6_04` | sim_kinetics_collision | sim_kinetics_collision | sim_kinetics_collision |
| `tk_c6_05` | sim_kinetics_collision | sim_kinetics_collision | sim_kinetics_collision |
| `tk_c6_06` | sim_kinetics_collision | sim_kinetics_collision | sim_kinetics_collision |
| `tk_c6_07` | sim_kinetics_collision | sim_kinetics_collision | sim_kinetics_collision |
| `tk_c6_08` | sim_kinetics_collision | sim_kinetics_collision | sim_kinetics_collision |
| `tk_c6_09` | sim_kinetics_collision | sim_kinetics_collision | sim_kinetics_collision |
| `tk_c6_10` | sim_kinetics_collision | sim_kinetics_collision | sim_kinetics_collision |
| `tk_c6_11` | sim_kinetics_collision | sim_kinetics_collision | sim_kinetics_collision |
| `tk_c6_12` | sim_kinetics_collision | sim_kinetics_collision | sim_kinetics_collision |
| `tk_c6_13` | sim_kinetics_collision | sim_kinetics_collision | sim_kinetics_collision |
| `tk_c6_14` | sim_kinetics_collision | sim_kinetics_collision | sim_kinetics_collision |
| `tk_c5_15` | sim_enthalpy_exo | sim_enthalpy_exo | sim_enthalpy_exo |
| `tk_c5_16` | sim_enthalpy_exo | sim_enthalpy_exo | sim_enthalpy_exo |
| `tk_c5_17` | sim_enthalpy_exo | sim_enthalpy_exo | sim_enthalpy_exo |
| `tk_c5_18` | sim_enthalpy_exo | sim_enthalpy_exo | sim_enthalpy_exo |
| `tk_c5_19` | sim_enthalpy_exo | sim_enthalpy_exo | sim_enthalpy_exo |
| `tk_c6_15` | sim_kinetics_collision | sim_kinetics_collision | sim_kinetics_collision |
| `tk_c6_17` | sim_kinetics_collision | sim_kinetics_collision | sim_kinetics_collision |
| `tk_c6_18` | sim_kinetics_collision | sim_kinetics_collision | sim_kinetics_collision |
| `tk_c6_19` | sim_kinetics_collision | sim_kinetics_collision | sim_kinetics_collision |
| `tk_c5_20` | sim_enthalpy_exo | sim_enthalpy_exo | sim_enthalpy_exo |
| `tk_c5_21` | sim_enthalpy_exo | sim_enthalpy_exo | sim_enthalpy_exo |
| `tk_c5_22` | sim_enthalpy_exo | sim_enthalpy_exo | sim_enthalpy_exo |
| `tk_c5_23` | sim_enthalpy_exo | sim_enthalpy_exo | sim_enthalpy_exo |
| `tk_c5_24` | sim_enthalpy_exo | sim_enthalpy_exo | sim_enthalpy_exo |
| `tk_c5_25` | sim_enthalpy_exo | sim_enthalpy_exo | sim_enthalpy_exo |
| `tk_c5_26` | sim_enthalpy_exo | sim_enthalpy_exo | sim_enthalpy_exo |
| `tk_c5_28` | sim_enthalpy_exo | sim_enthalpy_exo | sim_enthalpy_exo |
| `tk_c5_29` | sim_enthalpy_exo | sim_enthalpy_exo | sim_enthalpy_exo |
| `tk_c5_30` | sim_enthalpy_exo | sim_enthalpy_exo | sim_enthalpy_exo |
| `tk_c5_31` | sim_enthalpy_exo | sim_enthalpy_exo | sim_enthalpy_exo |
| `tk_c5_32` | sim_enthalpy_exo | sim_enthalpy_exo | sim_enthalpy_exo |
| `tk_c5_33` | sim_enthalpy_exo | sim_enthalpy_exo | sim_enthalpy_exo |
| `tk_c5_34` | sim_enthalpy_exo | sim_enthalpy_exo | sim_enthalpy_exo |
| `tk_c6_20` | sim_kinetics_collision | sim_kinetics_collision | sim_kinetics_collision |
| `tk_c6_21` | sim_kinetics_collision | sim_kinetics_collision | sim_kinetics_collision |
| `tk_c6_22` | sim_kinetics_collision | sim_kinetics_collision | sim_kinetics_collision |
| `tk_c6_23` | sim_kinetics_collision | sim_kinetics_collision | sim_kinetics_collision |
| `tk_c6_24` | sim_kinetics_collision | sim_kinetics_collision | sim_kinetics_collision |
| `tk_c6_25` | sim_kinetics_collision | sim_kinetics_collision | sim_kinetics_collision |
| `tk_c6_26` | sim_kinetics_collision | sim_kinetics_collision | sim_kinetics_collision |
| `tk_c6_27` | sim_kinetics_collision | sim_kinetics_collision | sim_kinetics_collision |
| `tk_c6_28` | sim_kinetics_collision | sim_kinetics_collision | sim_kinetics_collision |
| `tk_c6_29` | sim_kinetics_collision | sim_kinetics_collision | sim_kinetics_collision |
| `tk_c6_30` | sim_kinetics_collision | sim_kinetics_collision | sim_kinetics_collision |
| `tk_c6_31` | sim_kinetics_collision | sim_kinetics_collision | sim_kinetics_collision |
| `tk_c6_32` | sim_kinetics_collision | sim_kinetics_collision | sim_kinetics_collision |
| `tk_c6_33` | sim_kinetics_collision | sim_kinetics_collision | sim_kinetics_collision |
| `tk_c6_34` | sim_kinetics_collision | sim_kinetics_collision | sim_kinetics_collision |
| `tk_c5_35` | sim_enthalpy_exo | sim_enthalpy_exo | sim_enthalpy_exo |
| `tk_c5_36` | sim_enthalpy_exo | sim_enthalpy_exo | sim_enthalpy_exo |
| `tk_c5_37` | sim_enthalpy_exo | sim_enthalpy_exo | sim_enthalpy_exo |
| `tk_c5_38` | sim_enthalpy_exo | sim_enthalpy_exo | sim_enthalpy_exo |
| `tk_c6_35` | sim_kinetics_collision | sim_kinetics_collision | sim_kinetics_collision |
| `tk_c6_36` | sim_kinetics_collision | sim_kinetics_collision | sim_kinetics_collision |
| `tk_c5_39` | sim_enthalpy_exo | sim_enthalpy_exo | sim_enthalpy_exo |
| `tk_c5_40` | sim_enthalpy_exo | sim_enthalpy_exo | sim_enthalpy_exo |
| `tk_c6_37` | sim_kinetics_collision | sim_kinetics_collision | sim_kinetics_collision |
| `tk_c6_38` | sim_kinetics_collision | sim_kinetics_collision | sim_kinetics_collision |
| `tk_c6_39` | sim_kinetics_collision | sim_kinetics_collision | sim_kinetics_collision |
| `tk_c6_40` | sim_kinetics_collision | sim_kinetics_collision | sim_kinetics_collision |

</details>


## Danh mục SVG / Canvas của 13 trò lớp 10 (kiểm kê trước khi sửa Phần 3)
| STT | Trò chơi lớp 10 | File chứa SVG / Canvas | Số lượng | Ghi chú / Lỗi cần sửa ở Phần 3 |
|---:|---|---|---:|---|
| 1 | Ô lượng tử (`orbital`) | `OrbitalEnergyAndIonSim.jsx` (2 SVG), `Grade10StagePanels.jsx` (`ch1-klechkovski-svg`, phổ khối MS Cu — 2 SVG) | 4 SVG | Mũi tên Klechkovski bị ô che; phổ MS Cu cột dày cần thu thành vạch mảnh giữ `69,15%` & `30,85%`. |
| 2 | Bảng tuần hoàn (`periodic_trend`) | `Period3RadiusSlider.jsx` (`p3-bohr-svg`), `Period3CompoundsPanel.jsx` (2 SVG), `GroupTrendsSlider.jsx` (1 SVG), `PeriodicQuickDrills.jsx` (1 SVG) | 5 SVG | `p3-bohr-svg`: chữ `"3 lớp e..."` chạm vòng ngoài, 5,8 px ở 390 px, hai nguyên tử so sánh dùng chung tỉ lệ bán kính. |
| 3 | Lewis & Electron (`lewis`) | `LewisGame.jsx` (`lewis-canvas`), `LewisBondTheoryPanel.jsx` (3 SVG), `BondComparisonPanel.jsx` (8 SVG gồm 4 thẻ, `tab2-4types-svg-*`, CO₂, ion giòn, thang t°nc, đồ thị t°s), `BondPolaritySlider.jsx` (`bp-cloud-svg`), `PhaseBreakDiagram.jsx` (`phase-break-svg-*`), `LewisNotebookCard.jsx` (`notebook-summary-svg`), `LewisPolarityPanel.jsx` (`lewis-tug-svg`) | 16 SVG | Na→Cl 2 bước; 4 thẻ liên kết (`δ−` & cặp e trên Cl); CO₂ bị che chữ `"triệt tiêu"`; `phase-break-svg` `Mg²⁺` tỉ lệ `72/140 pm`; bố cục hẹp 390 px cho `bp-cloud-svg`, `phase-break-svg`, `tab2-4types-svg`, `notebook-summary-svg`; `lewis-canvas` giữ thao tác, đồng bộ màu. |
| 4 | Hydrogen & t° sôi (`intermolecular`) | `IntermolecularTheorySvgs.jsx` (11 SVG gồm `svg-h2o-tetrahedral`, `svg-vdw-nature-general`, `svg-hcl-trap-radius`, `svg-pentane-neopentane`, dimer/glycol/DNA...), `IntermolecularArenaPanel.jsx` (`arena-hx-barchart`), `BondCrystalPracticePanel.jsx` (`delta-chi-live-stage`, `mini-vdw-contact-svg`, NaCl rắn/nóng chảy), `AlcoholChainSlider.jsx` (`alc-chain-svg`), `HydrogenBondPanel.jsx` (1 SVG), `HBondFilterGridPanel.jsx` (2 SVG) | 18 SVG | `svg-h2o-tetrahedral` vẽ lại 104,5° + 4 phân tử H₂O thật; `arena-hx-barchart` 1 màu cho HCl/HBr/HI + tô nổi HF; NaCl `Cl⁻ > Na⁺` rõ trước/sau; pentane/neopentane cùng tỉ lệ & ghi minh họa; bố cục hẹp 390 px cho `svg-pentane-neopentane`, `alc-chain-svg`, `svg-vdw-nature-general`, `svg-hcl-trap-radius`, `delta-chi-live-stage`. |
| 5 | Xen phủ & Lai hóa (`hybridization`) | `HybridizationGame.jsx` + `HybridSvgDiagrams.jsx` (`vsepr-builder-svg`, `hyb-blender-svg`, `hyb-collision-svg`, `hyb-sigmapi-svg`, `hyb-vsepr-svg`), `HybridLessonPanel.jsx` (`lesson-overlap-svg`), `OrbitalOverlapBasicPanel.jsx` (2 SVG), `BondEnergyPanel.jsx` (4 SVG gồm F–F & thế năng H₂), `SigmaPiCounterPanel.jsx` (2 SVG), `ZoomableSvg.jsx` | 15 SVG | 4 hình `xenPhu` dùng `<clipPath>` giao thật; `vsepr-builder-svg` H₂O tính đúng 104,5°, dời nút `Phóng to` khỏi hình; F–F đủ 3 cặp e riêng mỗi F; đồ thị H₂ vẽ đường trơn + dời nhãn trục giữ `−432` & `74 pm`; bố cục hẹp `hyb-collision-svg`. |
| 6 | Cân bằng PT (`balance`) | `RedoxLesson15Panel.jsx` (1 SVG Zn + CuSO₄) | 1 SVG | Đồng bộ cách tô ở Phần 3, thay bằng `HinhZnCuSvg` + trục số oxi hóa ở Phần 4.6. |
| 7 | Năng lượng & Tốc độ (`thermo_kinetics`) | `KineticsCollisionLabPanel.jsx` (`kinetics-collision-canvas` 1 canvas, `kinetics-ea-svg` 1 SVG), `EnthalpyInteractivePanel.jsx` (3 SVG), `EnthalpySevenStepTheory.jsx` (6 SVG), `KineticsFourStepTheory.jsx` (5 SVG), `ThermoKineticsGame.jsx` (1 SVG) | 16 SVG + 1 Canvas | Thay biểu tượng cảm xúc `🔥` / `❄️` trong `ch5-step1-svg` bằng hình vẽ SVG, đồng bộ cách tô nguyên tử/cốc thủy tinh. |
| 8 | Lab Nhận biết (`lab`) | `LabGame.jsx` (5 kiểu `TestTubeSVG`: chuẩn, 2 lớp, giấy quỳ, bình khí, hơi), `HalogenInteractiveLabPanel.jsx` (5 SVG), `HalogenTheoryFourStep.jsx` (7 SVG) | 17 SVG | Nâng cấp `TestTubeSVG` chuẩn `ong` (độ dày thủy tinh, vệt sáng, mặt cong, hạt kết tủa, nền `#DDE6F0` chung cho mọi ống, `useId()`), giữ nguyên toàn bộ hiện tượng & thí nghiệm khối khác. |
| 9–13 | Mol (`mole`), Luyện nhanh trọng tâm (`drill`), Danh pháp (`nomenclature`), Kim loại – Phi kim (`metal`), Bingo (`bingo`) | Chỉ gồm chữ / biểu tượng UI nhỏ (không có sơ đồ SVG/Canvas riêng; `NomenclatureGame` chỉ có icon) | 0 sơ đồ | Giữ gọn, không thêm hình trang trí (mục 3.7). |
| Chung | Thư viện 3D & Bút giảng bài | `Chem3DViewerModal.jsx` (1 Canvas — đã nâng cấp Phần 2), `ChemAnnotateOverlay.jsx` (2 SVG/Canvas) | 1 Canvas | Giữ nguyên kết quả Phần 2. |

### Kết quả thực hiện Phần 3 (3.1 → 3.9)
| Mục | Trạng thái | Ghi chú / Kết quả kiểm chứng |
|---|---|---|
| 3.1 Bảng tuần hoàn (`p3-bohr-svg`) | **Xong** | Đưa dòng `"3 lớp e..."` xuống `y = 216` (cách vòng ngoài ≥ 34 px); hiển thị cạnh nhau `Na` và nguyên tố đang chọn cùng 1 tỉ lệ bán kính (px/pm); đồng bộ `AtomBall` + `useSvgUid`; thêm bố cục dọc 340 px riêng cho màn hẹp (`fontSize ≥ 14`). |
| 3.2 Ô lượng tử (`ch1-klechkovski-svg`, phổ khối MS Cu) | **Xong** | Kéo dài mũi tên chéo ra ngoài ô và vẽ đầu mũi tên đè lên trên (`data-klech-arrowhead="true"`) ở cả `Grade10StagePanels.jsx` và `OrbitalEnergyAndIonSim.jsx`; phổ khối lượng Cu thu cột dày `width=24` thành vạch mảnh `width=4`, giữ `69,15%` và `30,85%`; bố cục dọc 340 px cho màn hẹp. |
| 3.3 Lewis & Electron | **Xong** | Na→Cl dùng `HinhIonSvg` (2 bước, `Na⁺ (2, 8)` nhỏ hơn `Cl⁻ (2, 8, 8)`); 4 thẻ so sánh loại liên kết (`BondComparisonPanel.jsx`) & `bp-cloud-svg` (`BondPolaritySlider.jsx`) đưa `δ−` ra chỗ trống, cặp electron chung nằm giữa 2 nguyên tử và gần Cl; hình CO₂ đưa dòng `"triệt tiêu"` lên trên khung ví dụ; `phase-break-svg` dùng bán kính tỉ lệ thực từ `ION_RADII_PM` (`Mg²⁺ 72 pm` vs `O²⁻ 140 pm`, đặt nhãn ngoài vòng nhỏ); bảng vẽ Lewis (`lewis-canvas`) giữ thao tác, đồng bộ màu nguyên tố. |
| 3.4 Hydrogen & nhiệt độ sôi | **Xong** | `svg-h2o-tetrahedral` vẽ đúng góc **104,5°** với 4 phân tử `WaterMolecule2D` thật quanh H₂O tâm; `arena-hx-barchart` dùng 1 màu `#8FA3BD` cho HCl/HBr/HI và tô nổi `#C93C1B` cho HF; tinh thể NaCl dùng `Cl⁻ > Na⁺` với thứ tự lớp trước/sau rõ ràng; `svg-pentane-neopentane` thay bằng `HinhPentaneSvg` (cùng tỉ lệ, ghi `minh họa`); đồng bộ màu LK hydrogen `#1D4ED8` & vdW `#047857`; thêm bố cục hẹp 340 px cho `alc-chain-svg`, `svg-vdw-nature-general`, `svg-hcl-trap-radius`, `delta-chi-live-stage`. |
| 3.5 Xen phủ & Lai hóa | **Xong** | 4 hình xen phủ (`OrbitalOverlapBasicPanel.jsx`, `HybridLessonPanel.jsx`) dùng `<clipPath>` giao thật (vùng π nằm trên & dưới trục); `vsepr-builder-svg` H₂O tính góc bằng `computeBentCoords2D(..., 104.5)` (đạt 104,50°), dời nút `"Phóng to"` ra ngoài `<svg>` (`ZoomableSvg.jsx`); F–F đủ 3 cặp e riêng mỗi F; đồ thị thế năng H₂ dùng hàm Morse trơn, dời nhãn trục, giữ `−432` và `74 pm`; xóa chuỗi hex `#FACC15` còn sót trong `HybridSvgDiagrams.jsx`. |
| 3.6 Năng lượng & Tốc độ, Lab | **Xong** | Thay biểu tượng `🔥` / `❄️` trong `ch5-step1-svg` bằng vector SVG ngọn lửa & bông tuyết; nâng cấp `TestTubeSVG` (`LabGame.jsx`) chuẩn hàm `ong` (độ dày thủy tinh, vệt sáng, mặt chất lỏng cong, hạt kết tủa, nền chung `#DDE6F0`, `useSvgUid`), giữ nguyên toàn bộ hiện tượng và thí nghiệm khối lớp khác. |
| 3.7 Mol, Trọng tâm, Danh pháp, Cân bằng PT, Kim loại – Phi kim, Bingo | **Xong** | Giữ gọn, không thêm hình trang trí; chỉ đồng bộ bảng màu/biểu tượng đang có (`RedoxLesson15Panel` được nâng cấp hoàn chỉnh ở Phần 4.6). |
| 3.8 Chữ trong SVG ≥ 13 px ở màn 390 px | **Xong** | Tạo hook `src/utils/useIsNarrowViewport.js` và vẽ bố cục dọc 340 px riêng (`fontSize ≥ 13–14`) cho các SVG rộng nhất (`svg-pentane-neopentane`, `alc-chain-svg`, `phase-break-svg`, `svg-vdw-nature-general`, `tab2-4types-svg-*`, `svg-hcl-trap-radius`, `hyb-collision-svg`, `p3-bohr-svg`, `notebook-summary-svg`, `bp-cloud-svg`, `delta-chi-live-stage`). |
| 3.9 Không lộ đáp án trong nhãn hình trên màn hình học sinh | **Xong** | Giữ ẩn nhãn hiện tượng/góc/loại lai hóa trước khi nộp trên màn hình học sinh (`LabGame`, `HybridSvgDiagrams`, `PhaseBreakDiagram`, `chem3dMapper`). |

- **Kiểm thử Phần 3**: thêm `src/__tests__/part3GameSvgs.test.jsx` (6/6 qua). Cập nhật 3 bộ test cũ kiểm tra quy ước trước Prompt C để khớp chuẩn mới (không xóa/skip test): `src/__tests__/interactiveSliders.test.js` (màu nét LK H `#1D4ED8` & vdW `#047857`), `src/__tests__/intermolecularGame.test.js` (bán kính tỉ lệ thực `ION_RADII_PM` trong `PhaseBreakDiagram`, nhãn `minh họa` của `HinhPentaneSvg`, màu nét `#1D4ED8` & `#047857`), `src/__tests__/hydrogenBond.test.js` (nhãn `minh họa` của `HinhPentaneSvg`).
- **Kết quả chạy trước commit**: **57/57** file test qua (**349/349** test), `npm run build` thành công.

## Bảng tiến độ Phần 4 (4.1 → 4.12)
| Mục | Trạng thái | Ghi chú / Kết quả kiểm chứng |
|---|---|---|
| 4.1 Ô lượng tử (`orbital-tab-ch1-guide` & `"Lý thuyết Chương 1"`) | **Xong** | Gắn `HinhDongViSvg`, `HinhMucSvg`, `HinhHundSvg` ngay dưới tiêu đề 3 thẻ cốt lõi trong `Ch1AtomicGuideAndStepsPanel` (chiều cao bằng nhau, `max-w-[480px]`); thêm thẻ 4 hiển thị mẫu 3D tĩnh `ao_s` và 3 AO `ao_px`, `ao_py`, `ao_pz` đặt cạnh nhau cùng góc nhìn (`rotX=0.34, rotY=-0.62`, bật trục `x, y, z`), bấm vào mở đúng mẫu trong `Chem3DViewerModal`; bổ sung `HinhDongViSvg` và `HinhHundSvg` vào accordion `"Lý thuyết Chương 1"` (`OrbitalGame.jsx`). |
| 4.2 Bảng tuần hoàn (`periodic-tab-theory`) | **Xong** | Gắn `HinhBanKinhSvg`, `HinhBanKinhIonSvg`, `HinhAcidBaseSvg` vào 3 thẻ Chặng 1 trong `PeriodicTrendGame.jsx` (cùng chiều cao, `max-w-[480px]`) và đồng bộ luôn trong ngăn `"Lý thuyết Ch. 2"` của học sinh. |
| 4.3 Lewis (`lewis-tab-theory`) | **Xong** | 3 cơ chế (`lewis-mech-ionic`, `lewis-mech-covalent`, `lewis-mech-dative`) dùng `HinhIonSvg`, `HinhGopChungSvg` (đủ Trước: H + Cl đứng riêng / Sau: góp chung) và `HinhChoNhanSvg` (đủ Trước: NH₃ + H⁺ / Sau: `[NH₄]⁺`), giữ nút Trước/Sau. Thay hình tinh thể ion giòn bị cắt chữ bằng `HinhGionSvg`. Thang t°nc (`BondComparisonPanel.jsx`) tô màu thống nhất theo loại chất (ion / LK hydrogen / vdW) kèm chú thích màu rõ ràng. Biểu đồ đường t° sôi tự dời nhãn lên/xuống tránh đè đường gấp khúc và bỏ `min-w-[460px]` để không tràn ngang ở 390 px. |
| 4.4 Hydrogen & t° sôi (`inter-tab-theory`) | **Xong** | Gắn `HinhNuocSvg` ở Thẻ 1 LK hydrogen; gắn 2 mẫu 3D tĩnh `hbond_h2o_network` (Nước) và `hbond_hf_chain` (HF) ở Thẻ 2 (bấm mở 3D); gắn `HinhSoiSvg` cho dãy HX giữ nguyên số liệu web (`+19,5`, `−84,9`, `−66,7`, `−35,8`). Mục van der Waals dùng đủ 4 hình: `HinhVdwSvg` 3 bước (`1. Phân bố đều`, `2. Lệch tạm thời`, `3. Hút nhau`) thay SVG cũ ở `svg-vdw-nature-general`, `HinhLuongCucSvg` (phân tử phân cực), `HinhHeXeSvg` (nhiều electron hơn hút mạnh hơn), `HinhPentaneSvg` (diện tích tiếp xúc, bỏ hình trùng trong tab mở rộng). |
| 4.5 Xen phủ & Lai hóa (`hyb-tab-lesson`) | **Xong** | Thêm lưới 4 hình `XenPhuSvg` (`s–s`, `s–p`, `p–p` trục, `p–p` bên π) ở mục Xen phủ; thêm 3 khung 3D tĩnh cao bằng nhau `hyb_sp_becl2`, `hyb_sp2_bf3`, `hyb_sp3_ch4` ngay dưới tiêu đề 3 thẻ Lai hóa; thêm 3 khung 3D tĩnh cùng góc nhìn (`rotX=0.22, rotY=0.48`) cho `CH₄`, `NH₃`, `H₂O` ngay dưới tiêu đề 3 thẻ VSEPR. |
| 4.6 Cân bằng PT, Bài 15 (`balance-subtab-lesson15`) | **Xong** | Thay hình `Zn + CuSO₄` bằng `HinhZnCuSvg`; thêm 2 cặp thang số oxi hóa `HinhSoOxiSvg` cho **N & S** và **Fe & Cl** (đúng số liệu web gồm `Fe₃O₄ +8/3`), giữ 7 ứng dụng thực tiễn ở dạng chữ. |
| 4.7 Năng lượng & Tốc độ (`tk-tab-theory`) | **Xong** | Đối chiếu giản đồ xúc tác `CatalystActivationSvg` (`ch6-step3-ea-svg`) với `HinhNangLuongSvg`: đã thỏa `đỉnh không XT > đỉnh có XT > max(CĐ, SP)` và cùng tông màu `#1B263B / #047857 / #C93C1B / #1D4ED8`; bổ sung hiển thị `HinhNangLuongSvg` cho màn hẹp (`< 640 px`) để cỡ chữ ≥ 14 px. |
| 4.8 Lab, Chương 7 (`ch7-theory-toggle-btn`) | **Xong** | Gắn `HinhHalogenSvg` ngay trên 4 thẻ chữ `F₂, Cl₂, Br₂, I₂` (giữ nguyên phần chữ & hồ sơ phản ứng bên dưới); thay sơ đồ tách lớp hexane bằng `HinhHexaneSvg`; thay sơ đồ AgNO₃ bằng `HinhKetTuaSvg` (giữ nguyên bảng ion bên dưới). |
| 4.9 Tab `"Bẫy hay gặp"` & `"Quy trình giải"` | **Xong** | Gắn hình tương ứng (`dongvi`, `muc`, `hund`, `bankinh_ion`, `nuoc`, `gion`, `sooxi`) vào các thẻ bẫy phù hợp trong `InteractiveTrapsGrid`, CHỈ hiển thị sau khi người học chọn đáp án hoặc bấm `"Xem bản chất"`; các thẻ không có hình phù hợp giữ nguyên. |
| 4.10 Trình bày (≤ 1 hình/thẻ, dưới tiêu đề, `max-w-[480px]`, cao đều) | **Xong** | Toàn bộ lưới 3 thẻ cạnh nhau (Ch. 1, Ch. 2, Ch. 3 vdW, Lai hóa, VSEPR) đều đặt hình ngay dưới tiêu đề, rộng tối đa 480 px và đồng đều chiều cao khung hình. |
| 4.11 Mẫu 3D vẽ tĩnh & bấm mở 3D | **Xong** | `StaticChem3DCanvas` chỉ vẽ 1 lần khi hiển thị (và khi đổi kích thước qua `ResizeObserver`), không chạy `requestAnimationFrame` vòng lặp; bấm vào gọi `onOpenChem3D` mở đúng mẫu đó trong `Chem3DViewerModal`. |
| 4.12 Ghi nhận số liệu lệch nhau (không tự sửa) | **Xong** | Đã rà toàn mã nguồn và ghi đầy đủ bên dưới (giữ nguyên dữ liệu hiện có). |

### Số liệu lệch nhau ghi nhận trên web (Mục 4.12 — không tự sửa theo quy tắc)
1. **Nhiệt độ nóng chảy của `MgO` (`2852 °C` vs `2850 °C`)**:
   - Ghi **`2852 °C`**: `src/data/bondComparisonData.js` (dòng 113, 243, 252, 284, 292, 303, 312, 320, 331, 346, 356, 990, 1000, 1190), `src/data/grade10.js` (dòng 516, 527), `src/data/intermolecularArenaData.js` (dòng 179, 231), `src/data/lewisData.js` (dòng 1969, 1975), `src/components/shared/PhaseBreakDiagram.jsx` (dòng 27), `src/components/games/BondComparisonPanel.jsx` (dòng 991).
   - Ghi **`2850 °C`**: `src/components/games/BondComparisonPanel.jsx` (dòng 1102 — thang t°nc hợp chất ion tiêu biểu), `src/data/grade10.js` (dòng 1496 — `"khoảng 2850 °C"`).
2. **Nhiệt độ sôi của `I₂` (`184,3 °C` vs `185 °C` vs `185,5 °C`)**:
   - Ghi **`184,3 °C`**: `src/data/bondComparisonData.js` (dòng 101, 427), `src/components/games/IntermolecularGame.jsx` (Mục 2 `vdw_mass`).
   - Ghi **`185 °C`**: `src/data/halogenPracticeData.js` (dòng 402), `src/components/games/HalogenTheoryFourStep.jsx` (dòng 78).
   - Ghi **`185,5 °C`**: `src/data/bondComparisonData.js` (dòng 1691), `src/data/intermolecularData.js` (dòng 18, 216).

- **Kiểm thử Phần 4**: thêm `src/__tests__/part4TheoryDiagrams.test.jsx` (8/8 qua). Toàn bộ **58/58** file test qua (**357/357** test), `npm run build` thành công.

## Bảng tiến độ Phần 5 (5.1 → 5.6)
| Mục | Trạng thái | Ghi chú / Kết quả kiểm chứng |
|---|---|---|
| 5.1 Test tự động (`part5VisualAcceptance.test.jsx`) | **Xong** | **6/6** test qua: (1) Đo góc `gocDo` trực tiếp từ tọa độ cho toàn bộ mẫu lớp 10 có ghi góc (`H₂O 104,5°`, `NH₃ 107°`, `CH₄` & `NH₄⁺ 109,5°`, `BF₃ 120°`, `CO₂`/`BeCl₂`/`C₂H₂ 180°`, `SO₂ 119,5°`, `HNO₃`/`CaCO₃`/`C₂H₄`/`C₆H₆`/`HCHO 120°`, `H₃O⁺ 113°`, `HF 116°`, 5/5 phân tử nước trong `hbond_h2o_network` 104,5°); (2) Đủ 54 id lớp 10 cũ + 3 id `vdw_*` mới mở được; (3) `mol_nacl_lattice` có `r(Cl⁻) > r(Na⁺)` (tỉ lệ `> 1,5`); (4) Giản đồ enthalpy 3D thỏa `peak(không XT) > peak(có XT) > max(CĐ, SP)`; (5) `chem3dMapper` không khớp nhầm `"khi"`/`"chỉ"`/`"khí"` sang `mol_hcl`, câu HCl vẫn ra `mol_hcl`; (6) 0 mã màu `#XXXXXX` hiển thị và 0 chữ `"Cyan"` trong mọi chuỗi hiển thị của `chem3dCatalog` & `src/data/*.js`. |
| 5.2 Kiểm tra bằng mắt ở `1366×768` & `390×844` | **Xong** | Đã mở kiểm tra trực tiếp ảnh chụp trên Edge headless. Đo tự động `scrollWidth <= innerWidth` (**`overflowPx = 0`** ở tất cả màn hình 1366 và 390 px, 0 lỗi console). Phát hiện & sửa ngay 3 lỗi thực tế qua soi ảnh: (a) thêm `import ChemText` bị thiếu trong `src/App.jsx` (từng làm rơi vào ErrorBoundary trên màn hình học sinh khi câu có mẫu 3D); (b) giãn khoảng trục số oxi hóa Fe (`0`, `+2`, `+8/3`, `+3`) trong `RedoxLesson15Panel.jsx` để các số không chạm nhau; (c) dời nhãn `"Có xúc tác"` khỏi đường nét đứt trong `chem3dRenderer.js` và đặt thanh trượt mặc định của `sim_enthalpy_exo` ở `20%` (tỏa nhiệt `ΔrH < 0`). |
| 5.3 Kiểm tra chéo Thư viện 3D lớp 8, 9, 11, 12 trên nền sáng | **Xong** | Mở kiểm tra trực tiếp **22 mẫu** (≥ 5 mẫu mỗi lớp: **Lớp 8**: `lattice_fe`, `lattice_cu`, `lattice_al`, `sim_electrolysis_cucl2`, `mol_nacl_lattice`; **Lớp 9**: `org_methane`, `org_ethane`, `org_isobutane`, `sim_fermentation_ester_9`, `org_glucose`; **Lớp 11**: `sim_lechatelier_no2`, `sim_lechatelier_nh3`, `org_benzene`, `org_toluene`, `org_phenol`, `org_acetone`; **Lớp 12**: `org_fructose`, `org_alanine`, `sim_galvanic_zn_cu`, `coord_cu_h2o6`, `coord_cisplatin`, `coord_fe_cn6`). Kết quả: **22/22** hiển thị rõ nét trên nền sáng, 0 lỗi console. Không phát hiện lỗi hiển thị vỡ/mờ chữ trên nền sáng; riêng các mẫu hữu cơ/phức chất lớp 11–12 chưa thuộc phạm vi chỉnh tọa độ lớp 10 nên giữ nguyên theo quy tắc. |
| 5.4 Build, toàn bộ test & đồng bộ 3D P2P 2 trình duyệt | **Xong** | **59/59** file test qua (**363/363** test), `npm run build` thành công (0 lỗi). Thử đồng bộ 3D thật qua WebRTC P2P giữa 2 ngữ cảnh ẩn danh Edge (phòng `MNJCEG`): (1) Học sinh vào bằng mã lớp mở thẳng Lewis chế độ tối giản (`overflowPx = 0`, 0 lỗi); (2) Giáo viên mở `mol_nh3` → Học sinh tự mở đúng `Phân tử Ammonia (NH₃ — Chóp tam giác 107°)`; (3) Giáo viên đổi sang `hyb_sp2_c2h4` → Học sinh tự cập nhật sang `Lai hóa sp² trong Ethene / Ethylene (C₂H₄ — Khung 5σ + Mây π₁ · 120°)`; (4) Giáo viên đóng 3D → khung 3D trên máy học sinh tự đóng theo. |
| 5.5 Lưu bộ ảnh nghiệm thu `01`–`24` (1366 & 390 px) | **Xong** | Đã lưu đầy đủ nhóm `01`–`24` (cùng `25`–`29` của Phần 6) tại `anh-nghiem-thu-hinh/` (không commit vào git), bao gồm ảnh ghép `22_all_57_grade10_3d_grid_1366.png` chứa trọn **57/57** mẫu 3D lớp 10, `07`/`18` chụp đủ Trước & Sau, `23` chụp đủ 3 bước `hinhVdw` + 3 thẻ `HinhLuongCuc`/`HinhHeXe`/`HinhPentane`, `24` chụp AO `pₓ, p_y, p_z` có trục. |
| 5.6 Hoàn thiện & in báo cáo `bao-cao-hinh.md` | **Xong** | Đã cập nhật đầy đủ mã commit, bảng tiến độ `1.1–5.6` & `6.1–6.6`, bảng góc 3D, bảng ánh xạ `chem3dMapper`, chênh lệch số liệu & danh mục cần quyết định. |

## Chỗ cần bạn quyết định
1. **Chốt một con số thống nhất cho 2 số liệu đang lệch sẵn trong dữ liệu gốc (Mục 4.12 — chưa tự sửa theo quy tắc)**:
   - **Nhiệt độ nóng chảy `MgO`**: đa số chỗ ghi **`2852 °C`**, riêng thang t°nc trong `BondComparisonPanel.jsx:1102` và câu `drl_10_*` (`grade10.js:1496`) ghi **`2850 °C`**. Đề xuất chốt về **`2852 °C`** (giữ `"khoảng 2850 °C"` nếu muốn giữ câu gốc).
   - **Nhiệt độ sôi `I₂`**: rải ở 3 giá trị **`184,3 °C`** (`bondComparisonData.js`, `IntermolecularGame.jsx`), **`185 °C`** (`halogenPracticeData.js`, `HalogenTheoryFourStep.jsx`) và **`185,5 °C`** (`intermolecularData.js`, `bondComparisonData.js:1691`). Đề xuất chốt 1 giá trị thống nhất theo SGK KNTT (ví dụ `184,3 °C` hoặc `185,5 °C`).
2. **Mở rộng nâng cấp tọa độ 3D chuẩn cho các khối 8, 9, 11, 12**: hiện toàn bộ 57 mẫu lớp 10 đã chuẩn góc ≤ 1° và 22 mẫu mẫu thử lớp 8–12 đều đọc rõ trên nền sáng; nếu muốn chuẩn hóa tiếp góc/tọa độ riêng cho các phân tử hữu cơ lớp 11–12 và phức chất lớp 12 thì có thể làm ở một đợt riêng.



