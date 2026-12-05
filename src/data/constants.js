import {
  Atom, Scale, Activity, Hexagon, Type, Sparkles, Grid3X3, Zap,
  LayoutGrid, FlaskConical, BatteryCharging, Calculator, Shield, Table2,
} from '../components/Icons';

export const GAMES = [
  { id: 'lewis', num: 1, title: 'Công thức Lewis & e', short: '1. Lewis & Electron', icon: Atom, grades: [10], levelTag: 'THPT · Lớp 10', desc: '3 chế độ CT electron · Lewis · CTCT, tia điện Ion (⚡), 53 phân tử/ion/muối phân theo 4 nhóm liên kết kèm sơ đồ ngoặc vuông ghi vở.' },
  { id: 'balance', num: 2, title: 'Cân bằng PT', short: '2. Cân bằng PT', icon: Scale, grades: [8, 9, 10, 11, 12], levelTag: 'THCS 8–9 & THPT 10–12', desc: '64 phương trình lớp 8–12 (KNTT), lọc theo Khối lớp & Dạng phản ứng, luyện Thăng bằng Electron từng bước và cân nguyên tử realtime.' },
  { id: 'ir', num: 3, title: 'Phổ IR & MS', short: '3. Phổ IR & MS', icon: Activity, grades: [11, 12], levelTag: 'THPT · Lớp 11–12', desc: 'Phổ hồng ngoại tương tác kết hợp đỉnh ion phân tử M⁺ (MS) chuẩn cấu trúc đề thi TN THPT.' },
  { id: 'isomer', num: 4, title: 'CTCT & Đồng phân', short: '4. CTCT & Đồng phân', icon: Hexagon, grades: [9, 11, 12], levelTag: 'Lớp 9 · 11 · 12', desc: '3 chế độ: Tìm đồng phân, Yêu cầu vẽ CTCT (kèm phát âm TTS & bắt lỗi mạch/nhánh/nhóm chức) và Vẽ tự do (Sandbox ChemDraw zig-zag, vòng benzen, k).' },
  { id: 'nomenclature', num: 5, title: 'Danh pháp hóa học', short: '5. Danh pháp 8–12', icon: Type, grades: [8, 9, 10, 11, 12], levelTag: 'THCS 8–9 & THPT 10–12', desc: 'Full danh pháp Vô cơ (8, 10) & Hữu cơ (9, 11, 12) chuẩn SGK KNTT. Lọc nhiều chuyên đề & 4 kiểu chơi: Ghép thẻ, Gõ tên, Ghép cặp, Vẽ CTCT.' },
  { id: 'hybridization', num: 6, title: 'Xen phủ & Lai hóa', short: '6. Xen phủ & Lai hóa', icon: Sparkles, grades: [10], badgeTag: '[Chuyên đề]', levelTag: 'Lớp 10 [Chuyên đề]', desc: 'Xen phủ σ/π (liên kết ba 2.5D, thử xoay 90°), Máy xay giọt nước + AO p dư, Đếm σ–π & VSEPR chống lộ đáp án kèm Zoom/Pan vector.' },
  { id: 'bingo', num: 7, title: 'Bingo 4.0', short: '7. Bingo 4.0', icon: Grid3X3, grades: [9, 10, 11, 12], levelTag: 'THCS 9 & THPT 10–12', desc: '4 bộ thẻ 4×4 bám sát SGK Kết nối tri thức lớp 9, 10, 11, 12 với chế độ Solo & Phòng lớp học.' },
  { id: 'drill', num: 8, title: 'Luyện nhanh trọng tâm', short: '8. Trọng tâm 8–12', icon: Zap, grades: [8, 9, 10, 11, 12], levelTag: 'Lớp 8–12', desc: 'Trọng tâm 8–12: Độ tan & Phân bón (8), Dãy hoạt động & Chuyển hóa (9), Enthalpy & Tốc độ (10), Kc, Brønsted–Lowry & Markovnikov (11), Điện di, Pin & Phức chất (12).' },
  { id: 'orbital', num: 9, title: 'Ô lượng tử & Tuần hoàn', short: '9. Ô lượng tử & BTH', icon: LayoutGrid, grades: [10, 12], levelTag: 'THPT · Lớp 10 & 12', desc: 'Tab A: Điền ô lượng tử 1s→3d cho nguyên tử trung hòa & ion (cation/anion) bắt lỗi Vững bền, Pauli, Hund và bẫy mất e ở 4s trước 3d. Tab B: Sắp xếp quy luật Bảng tuần hoàn.' },
  { id: 'lab', num: 10, title: 'Lab Nhận biết & Thuốc thử', short: '10. Lab Nhận biết', icon: FlaskConical, grades: [8, 9, 10, 11, 12], levelTag: 'Lớp 8–12 · Ống nghiệm', desc: 'Phòng thí nghiệm ảo 2–3 ống nghiệm: nhận biết phân bón, acid–base, ion halide, carbohydrate, Biuret và phức chất thế phối tử Cu²⁺.' },
  { id: 'electro_eq', num: 11, title: 'Cân bằng & Pin – Điện phân', short: '11. Cân bằng & Pin', icon: BatteryCharging, grades: [11, 12], levelTag: 'THPT · Lớp 11–12', desc: 'Lớp 11: Cân nghiêng Le Chatelier (gồm xúc tác & chất rắn) & Brønsted–Lowry/pH. Lớp 12: Sơ đồ Pin Galvani (E°pin), Điện phân & Phức chất.' },
  { id: 'mole', num: 12, title: 'Tính toán Hóa học', short: 'Mol – Nồng độ', icon: Calculator, grades: [8, 9, 10, 11, 12], levelTag: 'KHTN 8 – Hóa 12', desc: 'Bài toán tính mol (đkc 24,79 L/mol), độ tan S, C% & C_M, tốc độ phản ứng, hằng số Kc, hiệu suất H%, ΔᵣH°₂₉₈, pH, xà phòng hóa & điện phân qua 3 chế độ giải.' },
  { id: 'metal', num: 13, title: 'Kim loại & Phi kim', short: 'Kim loại – Phi kim', icon: Shield, grades: [9, 10, 12], levelTag: 'KHTN 9 – Hóa 12', desc: '63 câu hỏi KHTN 9, Hóa 10 & Hóa 12: Dãy hoạt động, Thế điện cực E°, Halogen, H₂SO₄, Gang/Thép, Kiềm–Kiềm thổ, Al–Fe qua 3 dạng bài.' },
  { id: 'periodic_trend', num: 14, title: 'Quy luật Tuần hoàn', short: 'Bảng tuần hoàn', icon: Table2, grades: [10], levelTag: 'Hóa học 10', desc: '26 thử thách tương tác 2 pha: Xếp nguyên tố lên lưới Chu kỳ × Nhóm, chốt thứ tự tăng/giảm và soi thông số đa chiều χ, R, Acid/Base.' },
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
  H:  { z: 1,  valence: 1, config: '1s¹',                 hex: '#64748B', fill: '#F1F5F9', bg: 'bg-slate-100',  border: 'border-slate-300',  text: 'text-slate-700' },
  C:  { z: 6,  valence: 4, config: '1s² 2s² 2p²',         hex: '#78350F', fill: '#FEF3C7', bg: 'bg-amber-50',   border: 'border-amber-300',  text: 'text-amber-900' },
  N:  { z: 7,  valence: 5, config: '1s² 2s² 2p³',         hex: '#2563EB', fill: '#DBEAFE', bg: 'bg-blue-50',    border: 'border-blue-300',   text: 'text-blue-600' },
  O:  { z: 8,  valence: 6, config: '1s² 2s² 2p⁴',         hex: '#DC2626', fill: '#FEE2E2', bg: 'bg-red-50',     border: 'border-red-300',    text: 'text-red-600' },
  F:  { z: 9,  valence: 7, config: '1s² 2s² 2p⁵',         hex: '#0D9488', fill: '#CCFBF1', bg: 'bg-teal-50',    border: 'border-teal-300',   text: 'text-teal-700' },
  Na: { z: 11, valence: 1, config: '[Ne] 3s¹',            hex: '#7C3AED', fill: '#EDE9FE', bg: 'bg-violet-50',  border: 'border-violet-300', text: 'text-violet-700' },
  Mg: { z: 12, valence: 2, config: '[Ne] 3s²',            hex: '#BE185D', fill: '#FCE7F3', bg: 'bg-pink-50',    border: 'border-pink-300',   text: 'text-pink-700' },
  Al: { z: 13, valence: 3, config: '[Ne] 3s² 3p¹',        hex: '#0891B2', fill: '#CFFAFE', bg: 'bg-cyan-50',    border: 'border-cyan-300',   text: 'text-cyan-700' },
  P:  { z: 15, valence: 5, config: '[Ne] 3s² 3p³',        hex: '#EA580C', fill: '#FFEDD5', bg: 'bg-orange-50',  border: 'border-orange-300', text: 'text-orange-600' },
  S:  { z: 16, valence: 6, config: '[Ne] 3s² 3p⁴',        hex: '#D97706', fill: '#FEF9C3', bg: 'bg-yellow-50',  border: 'border-yellow-400', text: 'text-yellow-700' },
  Cl: { z: 17, valence: 7, config: '[Ne] 3s² 3p⁵',        hex: '#16A34A', fill: '#DCFCE7', bg: 'bg-green-50',   border: 'border-green-300',  text: 'text-green-600' },
  K:  { z: 19, valence: 1, config: '[Ar] 4s¹',            hex: '#6D28D9', fill: '#F3E8FF', bg: 'bg-purple-50',  border: 'border-purple-300', text: 'text-purple-700' },
  Ca: { z: 20, valence: 2, config: '[Ar] 4s²',            hex: '#DB2777', fill: '#FCE7F3', bg: 'bg-rose-50',    border: 'border-rose-300',   text: 'text-rose-700' },
  Br: { z: 35, valence: 7, config: '[Ar] 3d¹⁰ 4s² 4p⁵',  hex: '#9A3412', fill: '#FFEDD5', bg: 'bg-orange-50',  border: 'border-orange-400', text: 'text-orange-800' },
  I:  { z: 53, valence: 7, config: '[Kr] 4d¹⁰ 5s² 5p⁵',  hex: '#4F46E5', fill: '#E0E7FF', bg: 'bg-indigo-50',  border: 'border-indigo-300', text: 'text-indigo-700' },
};

export const CHARGE_CHIPS = [
  { val: '+3', label: '³⁺' }, { val: '+2', label: '²⁺' }, { val: '+1', label: '⁺' },
  { val: '-1', label: '⁻' }, { val: '-2', label: '²⁻' }, { val: '-3', label: '³⁻' }, { val: '', label: '0' },
];