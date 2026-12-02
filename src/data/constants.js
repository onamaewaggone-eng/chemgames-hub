import {
  Atom, Scale, Activity, Hexagon, Type, Sparkles, Grid3X3, Zap,
  LayoutGrid, FlaskConical, BatteryCharging,
} from '../components/Icons';

export const GAMES = [
  { id: 'lewis', num: 1, title: 'Công thức Lewis & e', short: '1. Lewis & Electron', icon: Atom, grades: [10], levelTag: 'THPT · Lớp 10', desc: 'Mũi tên cho–nhận (→) rõ nét, e lẻ (•) trùng màu nguyên tử, thêm HNO₃ và muối Al₂(SO₄)₃ (3 chế độ Ion / CTCT đếm nhanh σ, π).' },
  { id: 'balance', num: 2, title: 'Cân bằng PT', short: '2. Cân bằng PT', icon: Scale, grades: [9, 10, 11, 12], levelTag: 'THCS 9 & THPT 10–12', desc: 'Phương trình phân theo chương trình KNTT lớp 9, 10 (Oxi hóa – khử), 11, 12 kèm bảng cân nguyên tử realtime.' },
  { id: 'ir', num: 3, title: 'Phổ IR & MS', short: '3. Phổ IR & MS', icon: Activity, grades: [11, 12], levelTag: 'THPT · Lớp 11–12', desc: 'Phổ hồng ngoại tương tác kết hợp đỉnh ion phân tử M⁺ (MS) chuẩn cấu trúc đề thi TN THPT.' },
  { id: 'isomer', num: 4, title: 'CTCT & Đồng phân', short: '4. CTCT & Đồng phân', icon: Hexagon, grades: [9, 11, 12], levelTag: 'Lớp 9 · 11 · 12', desc: 'Săn đồng phân tự điền H (C, O, N), chống trùng bằng đồ thị: Alkane/Alkene/Alcohol (9, 11) + Ester C₃H₆O₂, Amine C₃H₉N, Gly, Ala (12).' },
  { id: 'nomenclature', num: 5, title: 'Danh pháp hóa học', short: '5. Danh pháp 8–12', icon: Type, grades: [8, 9, 10, 11, 12], levelTag: 'THCS 8–9 & THPT 10–12', desc: 'Full danh pháp Vô cơ (8, 10) & Hữu cơ (9, 11, 12) chuẩn SGK KNTT. Lọc nhiều chuyên đề & 4 kiểu chơi: Ghép thẻ, Gõ tên, Ghép cặp, Vẽ CTCT.' },
  { id: 'hybridization', num: 6, title: 'Xen phủ & Lai hóa', short: '6. Xen phủ & Lai hóa', icon: Sparkles, grades: [10], badgeTag: '[Chuyên đề]', levelTag: 'Lớp 10 [Chuyên đề]', desc: '4 dạng tương tác: Máy xay lai hóa (sp/sp²/sp³), Máy va chạm orbital (s–s, s–p, p–p), Đếm σ–π & VSEPR kèm Bài giảng trực quan.' },
  { id: 'bingo', num: 7, title: 'Bingo 4.0', short: '7. Bingo 4.0', icon: Grid3X3, grades: [9, 10, 11, 12], levelTag: 'THCS 9 & THPT 10–12', desc: '4 bộ thẻ 4×4 bám sát SGK Kết nối tri thức lớp 9, 10, 11, 12 với chế độ Solo & Phòng lớp học.' },
  { id: 'drill', num: 8, title: 'Luyện nhanh trọng tâm', short: '8. Trọng tâm 9–12', icon: Zap, grades: [9, 10, 11, 12], levelTag: 'Lớp 9–12', desc: 'Chuyên đề trọng tâm: Dãy hoạt động (9), Số oxi hóa (10), Le Chatelier & pH (11), Pin Galvani & Quy tắc α (12).' },
  { id: 'orbital', num: 9, title: 'Ô lượng tử & Tuần hoàn', short: '9. Ô lượng tử & BTH', icon: LayoutGrid, grades: [10], levelTag: 'THPT · Lớp 10', desc: 'Tab A: Điền ô lượng tử 1s→3d (bắt lỗi Vững bền, Pauli, Hund) cho 14 nguyên tố. Tab B: Sắp xếp quy luật Bảng tuần hoàn.' },
  { id: 'lab', num: 10, title: 'Lab Nhận biết & Thuốc thử', short: '10. Lab Nhận biết', icon: FlaskConical, grades: [9, 10, 11, 12], levelTag: 'Lớp 9–12 · Ống nghiệm', desc: 'Phòng thí nghiệm ảo 2–3 ống nghiệm: chọn thuốc thử chuẩn và ghép hiện tượng (kết tủa, khí, phức xanh lam, tráng bạc, Biuret).' },
  { id: 'electro_eq', num: 11, title: 'Cân bằng & Pin – Điện phân', short: '11. Cân bằng & Pin', icon: BatteryCharging, grades: [11, 12], levelTag: 'THPT · Lớp 11–12', desc: 'Lớp 11: Cân nghiêng Le Chatelier & Brønsted–Lowry/pH. Lớp 12: Sơ đồ Pin Galvani (E°pin), Điện phân & Phức chất.' },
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
  Na: { z: 11, valence: 1, config: '1s² 2s² 2p⁶ 3s¹',     hex: '#7C3AED', fill: '#EDE9FE', bg: 'bg-violet-50',  border: 'border-violet-300', text: 'text-violet-700' },
  Mg: { z: 12, valence: 2, config: '1s² 2s² 2p⁶ 3s²',     hex: '#BE185D', fill: '#FCE7F3', bg: 'bg-pink-50',    border: 'border-pink-300',   text: 'text-pink-700' },
  Al: { z: 13, valence: 3, config: '1s² 2s² 2p⁶ 3s² 3p¹', hex: '#0891B2', fill: '#CFFAFE', bg: 'bg-cyan-50',    border: 'border-cyan-300',   text: 'text-cyan-700' },
  P:  { z: 15, valence: 5, config: '1s² 2s² 2p⁶ 3s² 3p³', hex: '#EA580C', fill: '#FFEDD5', bg: 'bg-orange-50',  border: 'border-orange-300', text: 'text-orange-600' },
  S:  { z: 16, valence: 6, config: '1s² 2s² 2p⁶ 3s² 3p⁴', hex: '#D97706', fill: '#FEF9C3', bg: 'bg-yellow-50',  border: 'border-yellow-400', text: 'text-yellow-700' },
  Cl: { z: 17, valence: 7, config: '1s² 2s² 2p⁶ 3s² 3p⁵', hex: '#16A34A', fill: '#DCFCE7', bg: 'bg-green-50',   border: 'border-green-300',  text: 'text-green-600' },
};

export const CHARGE_CHIPS = [
  { val: '+3', label: '³⁺' }, { val: '+2', label: '²⁺' }, { val: '+1', label: '⁺' },
  { val: '-1', label: '⁻' }, { val: '-2', label: '²⁻' }, { val: '', label: '0' },
];