import {
  Atom, Scale, Activity, Hexagon, Type, Sparkles, Grid3X3, Zap,
  LayoutGrid, FlaskConical, BatteryCharging, Calculator, Shield, Table2, Flame, Thermometer,
} from '../components/Icons';

export const GAMES = [
  // Nền tảng KHTN 8 (Ch. I–II) xuyên suốt THCS 8–9 & THPT 10–12
  { id: 'mole', num: 1, title: 'Tính toán Hóa học', short: '1. Mol – Nồng độ', icon: Calculator, grades: [8, 9, 10, 11, 12], levelTag: 'KHTN 8 – Hóa 12', desc: 'Bài toán tính mol (đkc 24,79 L/mol), độ tan S, C% & C_M, tốc độ phản ứng, hằng số Kc, hiệu suất H%, ΔᵣH°₂₉₈, pH, xà phòng hóa & điện phân qua 3 chế độ giải.' },
  { id: 'drill', num: 2, title: 'Luyện nhanh trọng tâm', short: '2. Trọng tâm 8–12', icon: Zap, grades: [8, 9, 10, 11, 12], levelTag: 'Lớp 8–12', desc: 'Trọng tâm 8–12: Độ tan & Phân bón (8), Dãy hoạt động & Chuyển hóa (9), Enthalpy & Tốc độ (10), Kc, Brønsted–Lowry & Markovnikov (11), Điện di, Pin & Phức chất (12).' },
  { id: 'nomenclature', num: 3, title: 'Danh pháp hóa học', short: '3. Danh pháp 8–12', icon: Type, grades: [8, 9, 10, 11, 12], levelTag: 'THCS 8–9 & THPT 10–12', desc: 'Full danh pháp Vô cơ (8, 10) & Hữu cơ (9, 11, 12) chuẩn SGK KNTT. Lọc nhiều chuyên đề & 4 kiểu chơi: Ghép thẻ, Gõ tên, Ghép cặp, Vẽ CTCT.' },
  { id: 'balance', num: 4, title: 'Cân bằng PT', short: '4. Cân bằng PT', icon: Scale, grades: [8, 9, 10, 11, 12], levelTag: 'THCS 8–9 & THPT 10–12', desc: '103 phương trình lớp 8–12 (KNTT), lọc theo Khối lớp & Dạng phản ứng, luyện Thăng bằng Electron từng bước và cân nguyên tử realtime.' },
  { id: 'lab', num: 5, title: 'Lab Nhận biết & Thuốc thử', short: '5. Lab Nhận biết', icon: FlaskConical, grades: [8, 9, 10, 11, 12], levelTag: 'Lớp 8–12 · Ống nghiệm', desc: 'Phòng thí nghiệm ảo 2–3 ống nghiệm: nhận biết phân bón, acid–base, ion halide, carbohydrate, Biuret và phức chất thế phối tử Cu²⁺.' },

  // KHTN 9 (Ch. VI Kim loại – Ch. VII–VIII Hữu cơ mở đầu) & THPT
  { id: 'metal', num: 6, title: 'Kim loại & Phi kim', short: '6. Kim loại – Phi kim', icon: Shield, grades: [9, 10, 11, 12], levelTag: 'KHTN 9 – Hóa 12', desc: '63 câu hỏi KHTN 9, Hóa 10, Hóa 11 & Hóa 12: Dãy hoạt động, Thế điện cực E°, Halogen, Nitrogen–Sulfur, H₂SO₄, Gang/Thép, Kiềm–Kiềm thổ, Al–Fe qua 3 dạng bài.' },
  { id: 'isomer', num: 7, title: 'CTCT & Đồng phân', short: '7. CTCT & Đồng phân', icon: Hexagon, grades: [9, 11, 12], levelTag: 'Lớp 9 · 11 · 12', desc: '3 chế độ: Tìm đồng phân, Yêu cầu vẽ CTCT (kèm phát âm TTS & bắt lỗi mạch/nhánh/nhóm chức) và Vẽ tự do (Sandbox ChemDraw zig-zag, vòng benzen, k).' },

  // Hóa học 10 KNTT theo tiến trình Ch. 1 → Ch. 2 → Ch. 3 → CĐ 1 → Ch. 5–6
  { id: 'orbital', num: 8, title: 'Ô lượng tử & Tuần hoàn', short: '8. Ô lượng tử & BTH', icon: LayoutGrid, grades: [10, 12], levelTag: 'THPT · Lớp 10 & 12', desc: 'Tab A: Điền ô lượng tử 1s→3d cho nguyên tử trung hòa & ion (cation/anion) bắt lỗi Vững bền, Pauli, Hund và bẫy mất e ở 4s trước 3d. Tab B: Sắp xếp quy luật Bảng tuần hoàn.' },
  { id: 'periodic_trend', num: 9, title: 'Quy luật Tuần hoàn', short: '9. Bảng tuần hoàn', icon: Table2, grades: [10], levelTag: 'Hóa học 10', desc: '28 thử thách tương tác 2 pha: Xếp nguyên tố lên lưới Chu kỳ × Nhóm, chốt thứ tự tăng/giảm và soi thông số đa chiều χ, R, Acid/Base.' },
  { id: 'lewis', num: 10, title: 'Công thức Lewis & e', short: '10. Lewis & Electron', icon: Atom, grades: [10], levelTag: 'THPT · Lớp 10', desc: '3 chế độ CT electron · Lewis · CTCT, tia điện Ion (⚡), 60 phân tử/ion/muối phân theo 4 nhóm liên kết kèm sơ đồ ngoặc vuông ghi vở.' },
  { id: 'intermolecular', num: 11, title: 'LK Hydrogen & van der Waals', short: '11. Hydrogen & t° sôi', icon: Flame, grades: [10], levelTag: 'Hóa học 10', desc: 'Tab Lý thuyết trực quan (nước đá, 4 kiểu LK H trong C₂H₅OH/H₂O, van der Waals) & BTLT 4 dạng: Sắp xếp t° sôi/nc (bảng số liệu °C), Trắc nghiệm, Đúng/Sai 2025 & Trả lời ngắn.' },
  { id: 'hybridization', num: 12, title: 'Xen phủ & Lai hóa', short: '12. Xen phủ & Lai hóa', icon: Sparkles, grades: [10], badgeTag: '[Chuyên đề]', levelTag: 'Lớp 10 [Chuyên đề]', desc: 'Xen phủ σ/π (liên kết ba 2.5D, thử xoay 90°), Máy xay giọt nước + AO p dư, Đếm σ–π & VSEPR chống lộ đáp án kèm Zoom/Pan vector.' },
  { id: 'thermo_kinetics', num: 13, title: 'Năng lượng & Tốc độ PƯ', short: '13. Năng lượng & Tốc độ', icon: Thermometer, grades: [10], levelTag: 'Hóa học 10', desc: 'Hóa học 10 KNTT (Ch. 5 & Ch. 6): Lý thuyết trực quan (giản đồ Enthalpy ΔᵣH°₂₉₈, hàng rào E_a có xúc tác, Van\'t Hoff γ) & BTLT 3 dạng (Trắc nghiệm, Đúng/Sai 4 ý, Tính toán thực tiễn lon CaO, túi lạnh NH₄NO₃, bình gas).' },

  // Tổng ôn liên chương & Chuyên sâu Hóa 11–12
  { id: 'bingo', num: 14, title: 'Bingo 4.0', short: '14. Bingo 4.0', icon: Grid3X3, grades: [9, 10, 11, 12], levelTag: 'THCS 9 & THPT 10–12', desc: '4 bộ thẻ 4×4 bám sát SGK Kết nối tri thức lớp 9, 10, 11, 12 với chế độ Solo & Phòng lớp học.' },
  { id: 'electro_eq', num: 15, title: 'Cân bằng & Pin – Điện phân', short: '15. Cân bằng & Pin', icon: BatteryCharging, grades: [11, 12], levelTag: 'THPT · Lớp 11–12', desc: 'Lớp 11: Cân nghiêng Le Chatelier (gồm xúc tác & chất rắn) & Brønsted–Lowry/pH. Lớp 12: Sơ đồ Pin Galvani (E°pin), Điện phân & Phức chất.' },
  { id: 'ir', num: 16, title: 'Phổ IR & MS', short: '16. Phổ IR & MS', icon: Activity, grades: [11, 12], levelTag: 'THPT · Lớp 11–12', desc: 'Phổ hồng ngoại tương tác kết hợp đỉnh ion phân tử M⁺ (MS) chuẩn cấu trúc đề thi TN THPT.' },
];

export const GRADE_FILTERS = [
  { id: 'all', label: 'Tất cả' },
  { id: '8', label: 'THCS 8' },
  { id: '9', label: 'THCS 9' },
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