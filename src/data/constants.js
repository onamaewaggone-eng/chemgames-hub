import {
  Atom, Scale, Activity, Hexagon, Type, Sparkles, Grid3X3, Zap, Link2,
  LayoutGrid, FlaskConical, BatteryCharging, Calculator, Shield, Table2, Flame, Thermometer,
} from '../components/Icons';

export const GAMES = [
  // Nền tảng KHTN 7–8 xuyên suốt THCS 7–9 & THPT 10–12
  { id: 'mole', num: 1, title: 'Tính toán Hóa học', short: '1. Mol – Nồng độ', icon: Calculator, grades: [7, 8, 9, 10, 11, 12], levelTag: 'KHTN 7 – Hóa 12', desc: 'Bài toán tính khối lượng phân tử, % nguyên tố (7), mol (đkc 24,79 L/mol), độ tan S, C% & C_M, tốc độ phản ứng, hằng số Kc, hiệu suất H%, ΔᵣH°₂₉₈, pH, xà phòng hóa & điện phân.' },
  { id: 'drill', num: 2, title: 'Luyện nhanh trọng tâm', short: '2. Trọng tâm 7–12', icon: Zap, grades: [7, 8, 9, 10, 11, 12], levelTag: 'Lớp 7–12', desc: 'Trọng tâm 7–12: Nguyên tử, BTH, Liên kết & Hóa trị (7), Độ tan & Phân bón (8), Dãy hoạt động & Hữu cơ (9), Enthalpy & Tốc độ (10), Kc & Hữu cơ (11), Pin & Phức chất (12).' },
  { id: 'nomenclature', num: 3, title: 'Danh pháp hóa học', short: '3. Danh pháp 7–12', icon: Type, grades: [7, 8, 9, 10, 11, 12], levelTag: 'Lớp 7–12', desc: 'Full danh pháp Nguyên tố & Hợp chất (7), Vô cơ (8, 10) & Hữu cơ (9, 11, 12) chuẩn SGK KNTT. Lọc nhiều chuyên đề & 4 kiểu chơi: Ghép thẻ, Gõ tên, Ghép cặp, Vẽ CTCT.' },
  { id: 'balance', num: 4, title: 'Cân bằng PT', short: '4. Cân bằng PT', icon: Scale, grades: [8, 9, 10, 11, 12], levelTag: 'Lớp 8–12', desc: 'Ngân hàng phương trình lớp 8–12 (KNTT), lọc theo Khối lớp & Dạng phản ứng, luyện Thăng bằng Electron từng bước và cân nguyên tử realtime.' },
  { id: 'lab', num: 5, title: 'Lab Nhận biết & Thuốc thử', short: '5. Lab Nhận biết', icon: FlaskConical, grades: [8, 9, 10, 11, 12], levelTag: 'Lớp 8–12 · Ống nghiệm', desc: 'Phòng thí nghiệm ảo 2–3 ống nghiệm: nhận biết phân bón, acid–base, ion halide, carbohydrate, Biuret và phức chất thế phối tử Cu²⁺.' },

  // KHTN 9 (Ch. VI Kim loại – Ch. VII–VIII Hữu cơ mở đầu) & THPT
  { id: 'metal', num: 6, title: 'Kim loại & Phi kim', short: '6. Kim loại – Phi kim', icon: Shield, grades: [9, 10, 11, 12], levelTag: 'KHTN 9 – Hóa 12', desc: '63 câu hỏi KHTN 9, Hóa 10, Hóa 11 & Hóa 12: Dãy hoạt động, Thế điện cực E°, Halogen, Nitrogen–Sulfur, H₂SO₄, Gang/Thép, Kiềm–Kiềm thổ, Al–Fe qua 3 dạng bài.' },
  { id: 'isomer', num: 7, title: 'CTCT & Đồng phân', short: '7. CTCT & Đồng phân', icon: Hexagon, grades: [9, 11, 12], levelTag: 'Lớp 9 · 11 · 12', desc: '3 chế độ: Tìm đồng phân, Yêu cầu vẽ CTCT (kèm phát âm TTS & bắt lỗi mạch/nhánh/nhóm chức) và Vẽ tự do (ChemDraw zig-zag, vòng benzen, k).' },

  // Hóa học 10 KNTT theo tiến trình Ch. 1 → Ch. 2 → Ch. 3 → CĐ 1 → Ch. 5–6
  { id: 'orbital', num: 8, title: 'Ô lượng tử & BTH', short: '8. Ô lượng tử & BTH', icon: LayoutGrid, grades: [10, 12], levelTag: 'THPT · Lớp 10 & 12', desc: 'Tab A: Điền ô lượng tử 1s→3d cho nguyên tử trung hòa & ion (cation/anion) bắt lỗi Vững bền, Pauli, Hund và bẫy mất e ở 4s trước 3d. Tab B: Sắp xếp quy luật Bảng tuần hoàn.' },
  { id: 'periodic_trend', num: 9, title: 'Bảng tuần hoàn', short: '9. Bảng tuần hoàn', icon: Table2, grades: [7, 10], levelTag: 'KHTN 7 & Hóa 10', desc: 'Lớp 7: Tìm chu kì, nhóm A, bấm đúng ô và phân loại kim loại/phi kim/khí hiếm. Lớp 10: Xếp nguyên tố & soi quy luật χ, R, Acid/Base.' },
  { id: 'lewis', num: 10, title: 'Lewis & Electron', short: '10. Lewis & Electron', icon: Atom, grades: [7, 10], levelTag: 'KHTN 7 & Hóa 10', desc: 'Lớp 7: Mô phỏng hình thành liên kết ion & cộng hóa trị theo lớp vỏ electron. Lớp 10: CT electron · Lewis · CTCT & 60 phân tử/ion/muối.' },
  { id: 'intermolecular', num: 11, title: 'LK Hydrogen & van der Waals', short: '11. Hydrogen & t° sôi', icon: Flame, grades: [10], levelTag: 'Hóa học 10', desc: 'Tab Lý thuyết trực quan (nước đá, 4 kiểu LK H trong C₂H₅OH/H₂O, van der Waals) & BTLT 4 dạng: Sắp xếp t° sôi/nc (bảng số liệu °C), Trắc nghiệm, Đúng/Sai 2025 & Trả lời ngắn.' },
  { id: 'hybridization', num: 12, title: 'Xen phủ & Lai hóa', short: '12. Xen phủ & Lai hóa', icon: Sparkles, grades: [10], badgeTag: '[Chuyên đề]', levelTag: 'Lớp 10 [Chuyên đề]', desc: 'Xen phủ σ/π (liên kết ba 2.5D, thử xoay 90°), Máy xay giọt nước + AO p dư, Đếm σ–π & VSEPR chống lộ đáp án kèm Zoom/Pan vector.' },
  { id: 'thermo_kinetics', num: 13, title: 'Năng lượng & Tốc độ PƯ', short: '13. Năng lượng & Tốc độ', icon: Thermometer, grades: [8, 10], levelTag: 'KHTN 8 & Hóa 10', desc: 'Lớp 8: Thí nghiệm so sánh tốc độ phản ứng (Zn + HCl, H₂O₂ + MnO₂). Lớp 10: Lý thuyết & BTLT Enthalpy ΔᵣH°₂₉₈, hàng rào E_a, Van\'t Hoff γ.' },

  // Tổng ôn liên chương & Chuyên sâu Hóa 11–12
  { id: 'bingo', num: 14, title: 'Bingo 4.0', short: '14. Bingo 4.0', icon: Grid3X3, grades: [7, 8, 9, 10, 11, 12], levelTag: 'THCS 7–9 & THPT 10–12', desc: 'Các bộ thẻ 4×4 bám sát SGK Kết nối tri thức lớp 7, 8, 9, 10, 11, 12 với chế độ Solo & Phòng lớp học.' },
  { id: 'electro_eq', num: 15, title: 'Cân bằng & Pin – Điện phân', short: '15. Cân bằng & Pin', icon: BatteryCharging, grades: [11, 12], levelTag: 'THPT · Lớp 11–12', desc: 'Lớp 11: Cân nghiêng Le Chatelier (gồm xúc tác & chất rắn) & Brønsted–Lowry/pH. Lớp 12: Sơ đồ Pin Galvani (E°pin), Điện phân & Phức chất.' },
  { id: 'ir', num: 16, title: 'Phổ IR & MS', short: '16. Phổ IR & MS', icon: Activity, grades: [11, 12], levelTag: 'THPT · Lớp 11–12', desc: 'Lý thuyết Lưỡi – Kiếm – Răng, bảng số sóng & phổ MS chuẩn 2025, 3 phòng né bẫy, bài tập đề thi, luyện nhanh 3 mức và 3 mô phỏng tự đọc phổ IR, MS, tìm chất.' },

  // Trò chơi mới thêm vào CUỐI danh sách để giữ nguyên chỉ số mã phòng 6 ký tự của các trò 1..16
  { id: 'atom_build', num: 17, title: 'Dựng nguyên tử', short: '17. Dựng nguyên tử', icon: Atom, grades: [7], levelTag: 'KHTN 7', desc: 'Dựng 20 nguyên tử đầu (H → Ca): thêm proton, neutron vào hạt nhân, xếp electron vào từng lớp vỏ 2–8–8–2, chế độ Đoán nguyên tố và xem mô hình 3D.' },
  { id: 'valence', num: 18, title: 'Ghép hóa trị', short: '18. Ghép hóa trị', icon: Link2, grades: [7, 8], levelTag: 'KHTN 7 – 8', desc: 'Ghép mảnh nguyên tố và nhóm nguyên tử theo số móc hóa trị để lập 31 công thức hóa học, rút gọn chỉ số, thêm ngoặc và chế độ Tìm hóa trị.' },
  { id: 'react_check', num: 19, title: 'Có phản ứng không?', short: '19. Có phản ứng không?', icon: FlaskConical, grades: [8, 9], levelTag: 'KHTN 8 – 9', desc: 'Dự đoán phản ứng hóa học giữa hai chất, chọn dấu hiệu (kết tủa, khí, muối-nước, kim loại mới, đổi màu, mùi thơm) kèm hoạt cảnh ống nghiệm và bảng tra.' },
  { id: 'classify', num: 20, title: 'Phân loại chất', short: '20. Phân loại chất', icon: LayoutGrid, grades: [8, 9], levelTag: 'KHTN 8 – 9', desc: 'Kéo thả phân loại Oxide, Acid, Base, Muối (3 mức), hợp chất hữu cơ lớp 9 và thực hành Thang pH 0–14 với quỳ tím, phenolphthalein.' },
  { id: 'reaction_chain', num: 21, title: 'Chuỗi chuyển hóa', short: '21. Chuỗi chuyển hóa', icon: Link2, grades: [9], levelTag: 'KHTN 9', desc: 'Kéo thả chất vào đúng vị trí trong 12 chuỗi chuyển hóa vô cơ và hữu cơ lớp 9, kèm phương trình phản ứng và điều kiện (Dễ / Khó).' },

  // 8 trò chơi kiểu tab mới cho Hóa học 11 (giữ nguyên chỉ số mã phòng 1..21, dùng slot 22..29 trong 5 bit)
  { id: 'can_bang', num: 22, title: 'Cân bằng hoá học', short: '22. Cân bằng hoá học', icon: Scale, grades: [11], levelTag: 'Hóa học 11', desc: 'Lý thuyết, quy trình bảng 3 dòng, bẫy Le Chatelier, bài tập và mô phỏng buồng phản ứng cân bằng hoá học (Bài 1).' },
  { id: 'ph_chuan_do', num: 23, title: 'pH & Chuẩn độ', short: '23. pH & Chuẩn độ', icon: FlaskConical, grades: [11], levelTag: 'Hóa học 11', desc: 'Sự điện li, thuyết Brønsted – Lowry, tính pH, bài tập và mô phỏng chuẩn độ acid – base, pha loãng dung dịch (Bài 2).' },
  { id: 'nito_luu_huynh', num: 24, title: 'Nitrogen – Sulfur', short: '24. Nitrogen – Sulfur', icon: Flame, grades: [11], levelTag: 'Hóa học 11', desc: 'Tổng hợp kiến thức, bảo toàn electron, hiệu suất và mô phỏng kim loại tác dụng với acid (Bài 4–8).' },
  { id: 'ctpt_tach', num: 25, title: 'Công thức & Tách chất', short: '25. Công thức & Tách chất', icon: Activity, grades: [11], levelTag: 'Hóa học 11', desc: 'Nhóm chức, phổ IR/MS, lập CTPT, phương pháp tách chất và mô phỏng tìm công thức, tách hỗn hợp (Bài 10–13).' },
  { id: 'danh_phap_hc', num: 26, title: 'Danh pháp & Đồng phân', short: '26. Danh pháp & Đồng phân', icon: Type, grades: [11], levelTag: 'Hóa học 11', desc: '9 phần quy tắc danh pháp và đồng phân hữu cơ lớp 11 cùng 4 mô phỏng: Gọi tên từng bước, Vẽ theo tên, Tìm đủ đồng phân và Bảng tên cần nhớ.' },
  { id: 'hydrocarbon', num: 27, title: 'Hydrocarbon', short: '27. Hydrocarbon', icon: Hexagon, grades: [11], levelTag: 'Hóa học 11', desc: 'Alkane, alkene, alkyne, arene: quy tắc Markovnikov, thế vòng thơm, bài tập và mô phỏng đoán sản phẩm chính (Bài 15–17).' },
  { id: 'alcohol_phenol', num: 28, title: 'Halogen – Alcohol – Phenol', short: '28. Halogen – Alcohol – Phenol', icon: FlaskConical, grades: [11], levelTag: 'Hóa học 11', desc: 'Dẫn xuất halogen, alcohol, phenol: quy tắc Zaitsev, sơ đồ chuyển hoá, nhiệt độ sôi và đoán sản phẩm (Bài 19–21).' },
  { id: 'carbonyl_acid', num: 29, title: 'Carbonyl – Carboxylic acid', short: '29. Carbonyl – Carboxylic acid', icon: Atom, grades: [11], levelTag: 'Hóa học 11', desc: 'Aldehyde, ketone, carboxylic acid: tráng bạc, iodoform, ester hoá, đoán sản phẩm, nhiệt độ sôi và lọ mất nhãn (Bài 23–24).' },

  // 9 trò chơi kiểu tab mới cho Hóa học 12 (thêm vào cuối danh sách; mã phòng dùng bảng CHO_LOP_12)
  { id: 'ester_lipid', num: 30, title: 'Ester – Lipid', short: '30. Ester – Lipid', icon: FlaskConical, grades: [12], levelTag: 'Hóa học 12', desc: 'Lý thuyết, quy trình giải, bài tập và mô phỏng ghép ester, thuỷ phân ester, lắp chất béo, xà phòng và vết dầu (Bài 1–2).' },
  { id: 'carbohydrate', num: 31, title: 'Carbohydrate', short: '31. Carbohydrate', icon: Hexagon, grades: [12], levelTag: 'Hóa học 12', desc: 'Glucose, fructose, saccharose, maltose, tinh bột, cellulose: mở vòng, lọ mất nhãn và nối mạch polysaccharide (Bài 4–6).' },
  { id: 'amine_protein', num: 32, title: 'Amine – Amino acid – Protein', short: '32. Amine – Amino acid – Protein', icon: Atom, grades: [12], levelTag: 'Hóa học 12', desc: 'Amine, amino acid, peptide, protein và enzyme: điện di theo pH, ghép cắt peptide, cấu trúc và biến tính, lọ mất nhãn (Bài 8–10).' },
  { id: 'polymer', num: 33, title: 'Polymer', short: '33. Polymer', icon: Link2, grades: [12], levelTag: 'Hóa học 12', desc: 'Đại cương và vật liệu polymer: nối monomer trùng hợp – trùng ngưng, lưu hoá cao su và xếp loại vật liệu (Bài 12–13).' },
  { id: 'pin_dien', num: 34, title: 'Pin điện hoá', short: '34. Pin điện hoá', icon: BatteryCharging, grades: [12], levelTag: 'Hóa học 12', desc: 'Thế điện cực chuẩn, dãy điện hoá và nguồn điện hoá học: lắp pin điện hoá và kiểm tra phản ứng tự xảy ra (Bài 15).' },
  { id: 'dien_phan', num: 35, title: 'Điện phân', short: '35. Điện phân', icon: Zap, grades: [12], levelTag: 'Hóa học 12', desc: 'Điện phân nóng chảy và dung dịch, định luật Faraday: mô phỏng bình điện phân, thứ tự điện phân và ứng dụng công nghiệp (Bài 16).' },
  { id: 'kim_loai', num: 36, title: 'Đại cương kim loại', short: '36. Đại cương kim loại', icon: Shield, grades: [12], levelTag: 'Hóa học 12', desc: 'Tinh thể kim loại, tính chất, tách kim loại, hợp kim và ăn mòn: ô mạng 3D, nhúng kim loại vào muối, tách kim loại và ăn mòn (Bài 18–22).' },
  { id: 'nhom_ia_iia', num: 37, title: 'Nhóm IA, IIA', short: '37. Nhóm IA, IIA', icon: Flame, grades: [12], levelTag: 'Hóa học 12', desc: 'Kim loại kiềm, kiềm thổ và hợp chất: màu ngọn lửa, kim loại với nước, nước cứng, CO₂ với nước vôi, Solvay và lọ mất nhãn (Bài 24–25).' },
  { id: 'phuc_chat', num: 38, title: 'Kim loại chuyển tiếp & Phức chất', short: '38. Kim loại chuyển tiếp & Phức chất', icon: Sparkles, grades: [12], levelTag: 'Hóa học 12', desc: 'Kim loại chuyển tiếp dãy thứ nhất và phức chất: hình phức chất 3D, đổi phối tử, xếp electron 3d 4s, chuẩn độ Fe²⁺ và lọ mất nhãn (Bài 27–29).' },
];

export const GRADE_FILTERS = [
  { id: 'all', label: 'Tất cả' },
  { id: '7', label: 'Lớp 7' },
  { id: '8', label: 'Lớp 8' },
  { id: '9', label: 'Lớp 9' },
  { id: '10', label: 'Lớp 10' },
  { id: '11', label: 'Lớp 11' },
  { id: '12', label: 'Lớp 12' },
];

export const ELEMENT_META = {
  H:  { z: 1,  valence: 1, config: '1s¹',                 hex: '#56637A', fill: '#F1F5F9', bg: 'bg-slate-100',  border: 'border-slate-300',  text: 'text-slate-700' },
  C:  { z: 6,  valence: 4, config: '1s² 2s² 2p²',         hex: '#56637A', fill: '#E2E8F0', bg: 'bg-slate-100',  border: 'border-slate-300',  text: 'text-slate-800' },
  N:  { z: 7,  valence: 5, config: '1s² 2s² 2p³',         hex: '#3566DB', fill: '#DBEAFE', bg: 'bg-blue-50',    border: 'border-blue-300',   text: 'text-blue-700' },
  O:  { z: 8,  valence: 6, config: '1s² 2s² 2p⁴',         hex: '#D93A32', fill: '#FEE2E2', bg: 'bg-red-50',     border: 'border-red-300',    text: 'text-red-700' },
  F:  { z: 9,  valence: 7, config: '1s² 2s² 2p⁵',         hex: '#1F9E8F', fill: '#CCFBF1', bg: 'bg-teal-50',    border: 'border-teal-300',   text: 'text-teal-700' },
  Na: { z: 11, valence: 1, config: '[Ne] 3s¹',            hex: '#7C5CE0', fill: '#EDE9FE', bg: 'bg-violet-50',  border: 'border-violet-300', text: 'text-violet-700' },
  Mg: { z: 12, valence: 2, config: '[Ne] 3s²',            hex: '#C94F8E', fill: '#FCE7F3', bg: 'bg-pink-50',    border: 'border-pink-300',   text: 'text-pink-700' },
  Al: { z: 13, valence: 3, config: '[Ne] 3s² 3p¹',        hex: '#5F6B7E', fill: '#E6EAF0', bg: 'bg-slate-100',  border: 'border-slate-300',  text: 'text-slate-700' },
  P:  { z: 15, valence: 5, config: '[Ne] 3s² 3p³',        hex: '#E5852B', fill: '#FFEDD5', bg: 'bg-orange-50',  border: 'border-orange-300', text: 'text-orange-700' },
  S:  { z: 16, valence: 6, config: '[Ne] 3s² 3p⁴',        hex: '#94700A', fill: '#FEF9C3', bg: 'bg-yellow-50',  border: 'border-yellow-400', text: 'text-yellow-800' },
  Cl: { z: 17, valence: 7, config: '[Ne] 3s² 3p⁵',        hex: '#2B9348', fill: '#DCFCE7', bg: 'bg-green-50',   border: 'border-green-300',  text: 'text-green-700' },
  K:  { z: 19, valence: 1, config: '[Ar] 4s¹',            hex: '#7C3AED', fill: '#F3E8FF', bg: 'bg-purple-50',  border: 'border-purple-300', text: 'text-purple-700' },
  Ca: { z: 20, valence: 2, config: '[Ar] 4s²',            hex: '#7A9440', fill: '#ECFCCB', bg: 'bg-lime-50',    border: 'border-lime-300',   text: 'text-lime-800' },
  Br: { z: 35, valence: 7, config: '[Ar] 3d¹⁰ 4s² 4p⁵',  hex: '#9C4221', fill: '#FFEDD5', bg: 'bg-orange-50',  border: 'border-orange-400', text: 'text-orange-800' },
  I:  { z: 53, valence: 7, config: '[Kr] 4d¹⁰ 5s² 5p⁵',  hex: '#7B2C9E', fill: '#F3E8FF', bg: 'bg-purple-50',  border: 'border-purple-300', text: 'text-purple-800' },
};

export const CHARGE_CHIPS = [
  { val: '+3', label: '³⁺' }, { val: '+2', label: '²⁺' }, { val: '+1', label: '⁺' },
  { val: '-1', label: '⁻' }, { val: '-2', label: '²⁻' }, { val: '-3', label: '³⁻' }, { val: '', label: '0' },
];