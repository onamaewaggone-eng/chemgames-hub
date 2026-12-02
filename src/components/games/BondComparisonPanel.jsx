import React, { useState } from 'react';
import {
  Flame, Sparkles, Layers, Info, Zap, Check, CheckCircle2,
  AlertTriangle, ArrowRight, RotateCcw, HelpCircle, Lightbulb, Eye, BookOpen,
} from '../Icons';
import { playSound, renderHintSteps } from '../../utils/helpers';

const BOILING_SERIES = {
  hx: {
    title: 'Dãy Hydrogen halide (HF – HCl – HBr – HI)',
    subtitle: 'Liên kết Hydrogen làm HF nhảy vọt bất thường (+19,5 °C); còn HCl → HBr → HI không có LK H nên tăng dần theo tương tác van der Waals.',
    minVal: -110,
    maxVal: 40,
    items: [
      { formula: 'HF', M: 20, bp: 19.5, state: 'Lỏng / Khí (~20 °C)', force: 'Liên kết Hydrogen mạnh', highlight: true, color: '#E84A27' },
      { formula: 'HCl', M: 36.5, bp: -85, state: 'Khí', force: 'Lưỡng cực + vdW (Cl quá to)', highlight: false, color: '#3B82F6' },
      { formula: 'HBr', M: 81, bp: -67, state: 'Khí', force: 'vdW tăng theo M', highlight: false, color: '#2563EB' },
      { formula: 'HI', M: 128, bp: -35, state: 'Khí', force: 'vdW lớn nhất dãy HCl–HI', highlight: false, color: '#1D4ED8' },
    ],
    takeaway: 'Dù M(HF) = 20 nhỏ nhất nhưng F có độ âm điện lớn nhất (3,98) và bán kính nhỏ → tạo liên kết Hydrogen rất bền nên t°s cao vượt trội. Đoạn HCl → HI không có LK H nên tăng đều theo M.',
  },
  h2x: {
    title: 'Dãy Hydride nhóm VIA (H₂O – H₂S – H₂Se – H₂Te)',
    subtitle: 'Vì sao nước (H₂O, M = 18) lỏng ở đkt (sôi 100 °C) trong khi H₂S (M = 34) nặng gần gấp đôi lại là chất khí (−60,7 °C)?',
    minVal: -80,
    maxVal: 120,
    items: [
      { formula: 'H₂O', M: 18, bp: 100, state: 'Lỏng', force: 'Mạng 4 LK Hydrogen / phân tử', highlight: true, color: '#0284C7' },
      { formula: 'H₂S', M: 34, bp: -60.7, state: 'Khí', force: 'Không có LK H (χ_S = 2,58 thấp)', highlight: false, color: '#64748B' },
      { formula: 'H₂Se', M: 81, bp: -41.3, state: 'Khí', force: 'Tương tác vdW tăng theo M', highlight: false, color: '#475569' },
      { formula: 'H₂Te', M: 130, bp: -2, state: 'Khí', force: 'Tương tác vdW lớn nhất dãy', highlight: false, color: '#334155' },
    ],
    takeaway: 'Mỗi phân tử H₂O có 2 H linh động và 2 cặp e tự do trên O (tỉ lệ 1:1) nên tạo được tối đa 4 liên kết Hydrogen với 4 phân tử xung quanh, đòi hỏi nhiệt lượng rất lớn để tách ra khi sôi.',
  },
  halogens: {
    title: 'Đơn chất Halogen (F₂ – Cl₂ – Br₂ – I₂) — Thuần van der Waals',
    subtitle: 'Cả 4 phân tử đều không phân cực (Δχ = 0), không có liên kết Hydrogen → t°s tăng đều theo số electron và khối lượng phân tử M.',
    minVal: -210,
    maxVal: 210,
    items: [
      { formula: 'F₂', M: 38, bp: -188.1, state: 'Khí (vàng lục nhạt)', force: '18e → vdW rất yếu', highlight: false, color: '#14B8A6' },
      { formula: 'Cl₂', M: 71, bp: -34.1, state: 'Khí (vàng lục)', force: '34e → vdW yếu', highlight: false, color: '#16A34A' },
      { formula: 'Br₂', M: 160, bp: 59.2, state: 'Lỏng (nâu đỏ)', force: '70e → vdW trung bình', highlight: true, color: '#EA580C' },
      { formula: 'I₂', M: 254, bp: 185.5, state: 'Rắn (tím đen)', force: '106e → vdW mạnh nhất', highlight: true, color: '#7C3AED' },
    ],
    takeaway: 'Từ F₂ đến I₂, số electron tăng mạnh (18 → 106) làm đám mây electron lớn và dễ xô lệch tạo lưỡng cực tạm thời mạnh → tương tác van der Waals tăng → trạng thái chuyển Khí → Lỏng → Rắn.',
  },
  sameM: {
    title: 'So sánh cùng M ≈ 16–20 (CH₄ – NH₃ – HF – H₂O)',
    subtitle: 'Minh họa Bước 1 & Bước 2: Có LK Hydrogen thắng tuyệt đối vdW; cùng có LK Hydrogen thì xét Số lượng LK H (H₂O: tối đa 4) và Độ âm điện (F > O > N).',
    minVal: -185,
    maxVal: 120,
    items: [
      { formula: 'CH₄', M: 16, bp: -161.6, state: 'Khí', force: 'Không LK H · Chỉ có vdW yếu', highlight: false, color: '#64748B' },
      { formula: 'NH₃', M: 17, bp: -33.4, state: 'Khí', force: 'LK H yếu hơn (χ_N = 3,04 · 1 cặp e)', highlight: false, color: '#2563EB' },
      { formula: 'HF', M: 20, bp: 19.5, state: 'Lỏng/Khí', force: 'LK H rất bền (χ_F = 3,98 · 1 H)', highlight: true, color: '#E84A27' },
      { formula: 'H₂O', M: 18, bp: 100, state: 'Lỏng', force: 'Mạng 3D nhiều LK H nhất (tối đa 4)', highlight: true, color: '#0284C7' },
    ],
    takeaway: 'Dù χ_F (3,98) > χ_O (3,44) nên mỗi đơn lẻ liên kết H···F bền hơn H···O, nhưng H₂O tạo mạng lưới 3D tối đa 4 LK H/phân tử còn HF chỉ có 1 H linh động → t°s: H₂O (100 °C) > HF (19,5 °C) > NH₃ (−33,4 °C) > CH₄ (−161,6 °C).',
  },
};

const MELTING_COMPARE = [
  {
    formula: 'MgO',
    M: 40,
    type: 'Liên kết Ion (2+ : 2−)',
    mp: 2852,
    bp: 3600,
    ions: 'Mg²⁺ & O²⁻',
    qProd: '|+2 × −2| = 4',
    ratio: 'Tỉ lệ 1 : 1 (mạng lập phương xếp khít 6:6)',
    color: '#BE185D',
    barPct: 100,
    note: 'Tích điện tích lớn gấp đôi MgF₂ và gấp 4 lần NaCl, bán kính ion nhỏ → lực hút Coulomb cực đại → dùng làm gạch chịu lửa lót lò luyện thép!',
  },
  {
    formula: 'MgF₂',
    M: 62,
    type: 'Liên kết Ion (2+ : 1−)',
    mp: 1263,
    bp: 2260,
    ions: 'Mg²⁺ & 2 F⁻',
    qProd: '|+2 × −1| = 2',
    ratio: 'Tỉ lệ 1 : 2 (nhiều anion F⁻ hơn → tăng lực đẩy F⁻–F⁻)',
    color: '#0D9488',
    barPct: 47,
    note: 'Dù M(MgF₂) = 62 lớn hơn M(MgO) = 40 nhưng F⁻ chỉ mang điện tích 1− (tích điện tích = 2, bằng một nửa MgO) → t°nc thấp hơn MgO hơn 1500 °C.',
  },
  {
    formula: 'NaCl',
    M: 58.5,
    type: 'Liên kết Ion (1+ : 1−)',
    mp: 801,
    bp: 1465,
    ions: 'Na⁺ & Cl⁻',
    qProd: '|+1 × −1| = 1',
    ratio: 'Tỉ lệ 1 : 1 (bán kính Na⁺, Cl⁻ lớn hơn Mg²⁺, O²⁻)',
    color: '#7C3AED',
    barPct: 32,
    note: 'Điện tích ion nhỏ nhất (+1 / −1) và khoảng cách giữa hai tâm ion lớn hơn → năng lượng mạng tinh thể nhỏ hơn MgF₂ và MgO.',
  },
  {
    formula: 'H₂O',
    M: 18,
    type: 'Tinh thể phân tử · Liên kết Hydrogen',
    mp: 0,
    bp: 100,
    ions: 'Phân tử CHT phân cực (chỉ cắt LK Hydrogen khi nóng chảy/sôi)',
    qProd: 'Không phải ion',
    ratio: 'Tinh thể phân tử (nước đá — cấu trúc tứ diện rỗng)',
    color: '#0284C7',
    barPct: 10,
    note: 'Khi nóng chảy hoặc sôi CHỈ cắt đứt liên kết Hydrogen giữa các phân tử (yếu hơn rất nhiều so với liên kết ion), không phá vỡ liên kết O–H bên trong phân tử.',
  },
  {
    formula: 'CH₄',
    M: 16,
    type: 'Tinh thể phân tử · Tương tác vdW',
    mp: -182,
    bp: -162,
    ions: 'Phân tử CHT không cực (chỉ cắt lực vdW khi nóng chảy/sôi)',
    qProd: 'Không phải ion',
    ratio: 'Chỉ có lực hút van der Waals rất yếu',
    color: '#64748B',
    barPct: 4,
    note: 'Tương tác van der Waals giữa các phân tử CH₄ cực yếu nên dễ dàng tách rời nhau ở nhiệt độ rất âm → tồn tại thể khí ở điều kiện thường.',
  },
];

const BOILING_STEPS = [
  {
    step: 'Bước 1',
    sign: 'Có Liên kết Hydrogen không? (H gắn trực tiếp F, O, N)',
    rule: 'Chất có LK Hydrogen luôn có t°s cao vượt trội chất không có (dù M nhỏ hơn nhiều).',
    example: 'H₂O (100 °C) > H₂S (−60,7 °C); C₂H₅OH (78,3 °C) > C₂H₆ (−89 °C)',
    badge: 'bg-sky-100 text-sky-900',
  },
  {
    step: 'Bước 2',
    sign: 'Các chất ĐỀU CÓ Liên kết Hydrogen',
    rule: '1) Số lượng LK H / phân tử (nhiều hơn → cao hơn). 2) Độ bền theo độ âm điện (F > O > N).',
    example: 'H₂O (100 °C · tối đa 4 LK H) > HF (19,5 °C) > NH₃ (−33,4 °C)',
    badge: 'bg-indigo-100 text-indigo-900',
  },
  {
    step: 'Bước 3',
    sign: 'KHÔNG CÓ LK Hydrogen (chỉ có vdW) & M chênh lệch rõ',
    rule: 'Tạm bỏ qua phân cực → xét M / Tổng số electron: đám mây e càng lớn → lực lưỡng cực tạm thời càng mạnh → áp đảo cả độ phân cực.',
    example: 'Bẫy: CCl₄ (phân tử không cực, M=154, 74e, 76,8 °C) > CHCl₃ (phân tử phân cực, M=119,5, 58e, 61,2 °C)',
    badge: 'bg-amber-100 text-amber-900',
  },
  {
    step: 'Bước 4',
    sign: 'KHÔNG CÓ LK Hydrogen & M xấp xỉ nhau',
    rule: '1) Phân tử phân cực (thêm lưỡng cực vĩnh viễn) > Phân tử không cực. 2) Đồng phân: Mạch thẳng (diện tích tiếp xúc lớn) > Mạch nhánh.',
    example: 'CH₃F (M=34, 18e, −78,3 °C) > C₂H₆ (M=30, 18e, −89 °C); n-pentane (36 °C) > neopentane (9,5 °C)',
    badge: 'bg-emerald-100 text-emerald-900',
  },
];

// 4 Mức độ bài tập từ Dễ → Khó quét kín Chương 3 Hóa 10 KNTT
const PRACTICE_LEVELS = [
  {
    id: 'all',
    label: 'Tất cả',
    shortNote: 'Lộ trình đầy đủ 36 câu từ dễ đến khó: Ion → CHT, Phân cực & vdW → Liên kết Hydrogen → Hỗn hợp & Bẫy thi Chương 3 KNTT.',
    accent: 'bg-[#1B263B] text-white',
  },
  {
    id: 'ion',
    label: 'Mức 1: Chỉ LK Ion',
    shortNote: 'Chiến thuật Mức 1 (Hợp chất Ion): KHÔNG xét M! Xét lực hút tĩnh điện F ∝ |q₁·q₂| / r² → Tích điện tích ion càng lớn, bán kính ion càng nhỏ ⇒ t°nc càng cao.',
    accent: 'bg-violet-700 text-white',
  },
  {
    id: 'vdw',
    label: 'Mức 2: CHT, Phân cực & vdW',
    shortNote: 'Chiến thuật Mức 2: Liên kết CHT (E_b) quyết định ĐỘ BỀN HÓA HỌC (nhiệt phân hủy, tính trơ); còn t°s phụ thuộc lực vdW (M lớn thắng phân cực như CCl₄ > CHCl₃; M bằng nhau mới xét phân cực và diện tích tiếp xúc).',
    accent: 'bg-slate-700 text-white',
  },
  {
    id: 'hbond',
    label: 'Mức 3: LK Hydrogen',
    shortNote: 'Chiến thuật Mức 3 (Liên kết Hydrogen): Bắt buộc H gắn trực tiếp F, O, N (bẫy H gắn C trong CH₃F, CH₃OCH₃, CH₃CHO; bẫy Cl chu kì 3 quá to). Nhớ đếm số kiểu LK H trong hỗn hợp và LK H nội phân tử.',
    accent: 'bg-sky-700 text-white',
  },
  {
    id: 'mixed',
    label: 'Mức 4: Hỗn hợp & Bẫy thi',
    shortNote: 'Chiến thuật Mức 4 (Tổng hợp Chương 3): Kết hợp Quy trình 4 bước, cẩn thận bẫy t°nc khác t°s ở dãy HX (HI nóng chảy cao hơn HF!), độ tan (SO₂ vs CO₂) và hiện tượng thực tế.',
    accent: 'bg-[#E84A27] text-white',
  },
];

// 36 câu hỏi chọn lọc quét kín Chương 3 Hóa 10 KNTT
const PRACTICE_QUESTIONS = [
  // ==================== MỨC 1: CHỈ LIÊN KẾT ION (8 CÂU) ====================
  {
    id: 'ion_1',
    level: 'ion',
    type: 'sort',
    metric: 't°nc',
    tag: 'Mức 1 · Ion (Khác tích điện tích)',
    prompt: 'Sắp xếp 3 hợp chất ion sau theo chiều NHIỆT ĐỘ NÓNG CHẢY TĂNG DẦN (thấp → cao):',
    pool: [
      { formula: 'MgO', M: '40', sub: 'M = 40', value: '2852 °C', force: 'Ion Mg²⁺/O²⁻ (|q₁·q₂| = 4, mạng 1:1)' },
      { formula: 'NaCl', M: '58,5', sub: 'M = 58,5', value: '801 °C', force: 'Ion Na⁺/Cl⁻ (|q₁·q₂| = 1)' },
      { formula: 'MgF₂', M: '62', sub: 'M = 62', value: '1263 °C', force: 'Ion Mg²⁺/2F⁻ (|q₁·q₂| = 2)' },
    ],
    correctOrder: ['NaCl', 'MgF₂', 'MgO'],
    stepByStepHint: [
      'Đừng bị lừa bởi M! Hợp chất ion không xét M mà xét tích điện tích |q₁ · q₂|.',
      'NaCl: 1×1 = 1; MgF₂: 2×1 = 2; MgO: 2×2 = 4 ⇒ lực hút tĩnh điện tăng dần: NaCl < MgF₂ < MgO.',
    ],
    coreExplanation: 'Lực hút Coulomb tỉ lệ thuận với tích điện tích ion |q₁·q₂| nên t°nc tăng mạnh từ NaCl (801 °C) → MgF₂ (1263 °C) → MgO (2852 °C), dù M(MgO) nhỏ nhất.',
  },
  {
    id: 'ion_2',
    level: 'ion',
    type: 'sort',
    metric: 't°nc',
    tag: 'Mức 1 · Ion (Bán kính anion — Dãy NaX)',
    prompt: 'Cùng có điện tích 1+ : 1−, hãy xếp 4 muối sodium halide sau theo chiều NHIỆT ĐỘ NÓNG CHẢY TĂNG DẦN:',
    pool: [
      { formula: 'NaF', M: '42', sub: 'M = 42', value: '993 °C', force: 'r(F⁻) nhỏ nhất → hút chặt nhất' },
      { formula: 'NaI', M: '150', sub: 'M = 150', value: '661 °C', force: 'r(I⁻) lớn nhất → hút yếu nhất' },
      { formula: 'NaCl', M: '58,5', sub: 'M = 58,5', value: '801 °C', force: 'r(Cl⁻) nhỏ hơn Br⁻' },
      { formula: 'NaBr', M: '103', sub: 'M = 103', value: '747 °C', force: 'r(Br⁻) nhỏ hơn I⁻' },
    ],
    correctOrder: ['NaI', 'NaBr', 'NaCl', 'NaF'],
    stepByStepHint: [
      'Cả 4 muối đều có tích điện tích |+1 × −1| = 1 và chung cation Na⁺.',
      'Trong nhóm VIIA, bán kính anion giảm từ I⁻ → Br⁻ → Cl⁻ → F⁻ → khoảng cách 2 tâm ion ngắn dần → lực hút tăng → t°nc tăng (ngược chiều M!).',
    ],
    coreExplanation: 'NaF có M nhỏ nhất (42) nhưng bán kính F⁻ nhỏ nhất nên khoảng cách r giữa Na⁺ và F⁻ ngắn nhất → lực hút Coulomb lớn nhất → t°nc cao nhất (993 °C).',
  },
  {
    id: 'ion_3',
    level: 'ion',
    type: 'sort',
    metric: 't°nc',
    tag: 'Mức 1 · Ion (Kết hợp Điện tích & Bán kính cation)',
    prompt: 'Sắp xếp 4 hợp chất ion sau theo chiều NHIỆT ĐỘ NÓNG CHẢY TĂNG DẦN:',
    pool: [
      { formula: 'CaO', M: '56', sub: 'M = 56', value: '2572 °C', force: 'Ion Ca²⁺/O²⁻ (|q₁·q₂|=4, r(Ca²⁺) > r(Mg²⁺))' },
      { formula: 'KCl', M: '74,5', sub: 'M = 74,5', value: '770 °C', force: 'Ion K⁺/Cl⁻ (|q₁·q₂|=1, r(K⁺) > r(Na⁺))' },
      { formula: 'MgO', M: '40', sub: 'M = 40', value: '2852 °C', force: 'Ion Mg²⁺/O²⁻ (|q₁·q₂|=4, r nhỏ nhất)' },
      { formula: 'NaCl', M: '58,5', sub: 'M = 58,5', value: '801 °C', force: 'Ion Na⁺/Cl⁻ (|q₁·q₂|=1)' },
    ],
    correctOrder: ['KCl', 'NaCl', 'CaO', 'MgO'],
    stepByStepHint: [
      'Tách 2 nhóm điện tích: nhóm 1:1 (KCl, NaCl) thấp hơn hẳn nhóm 2:2 (CaO, MgO).',
      'Trong mỗi nhóm, cation có bán kính nhỏ hơn sẽ hút chặt hơn: r(Na⁺) < r(K⁺) và r(Mg²⁺) < r(Ca²⁺).',
    ],
    coreExplanation: 'Nhóm 1:1 có KCl (770 °C) < NaCl (801 °C); nhóm 2:2 có CaO (2572 °C) < MgO (2852 °C) do bán kính ion giảm làm lực hút tĩnh điện tăng.',
  },
  {
    id: 'ion_4',
    level: 'ion',
    type: 'sort',
    metric: 't°nc',
    tag: 'Mức 1 · Ion (Bẫy SBT · NaCl, NaF, Na₂O, MgO)',
    prompt: 'Sắp xếp 4 hợp chất ion kinh điển sau theo chiều NHIỆT ĐỘ NÓNG CHẢY TĂNG DẦN:',
    pool: [
      { formula: 'Na₂O', M: '62', sub: 'M = 62', value: '1132 °C', force: 'Ion 2Na⁺/O²⁻ (|q₁·q₂| = 2)' },
      { formula: 'MgO', M: '40', sub: 'M = 40', value: '2852 °C', force: 'Ion Mg²⁺/O²⁻ (|q₁·q₂| = 4, r nhỏ nhất)' },
      { formula: 'NaCl', M: '58,5', sub: 'M = 58,5', value: '801 °C', force: 'Ion Na⁺/Cl⁻ (|q₁·q₂| = 1, r(Cl⁻) lớn)' },
      { formula: 'NaF', M: '42', sub: 'M = 42', value: '993 °C', force: 'Ion Na⁺/F⁻ (|q₁·q₂| = 1, r(F⁻) nhỏ)' },
    ],
    correctOrder: ['NaCl', 'NaF', 'Na₂O', 'MgO'],
    stepByStepHint: [
      'Xét theo bậc tích điện tích |q₁·q₂|: nhóm 1 (NaCl, NaF) < nhóm 2 (Na₂O) < nhóm 4 (MgO).',
      'Trong nhóm 1: r(F⁻) < r(Cl⁻) nên NaF nóng chảy cao hơn NaCl.',
    ],
    coreExplanation: 't°nc tăng đều theo lực hút tĩnh điện: NaCl (801 °C) < NaF (993 °C) < Na₂O (1132 °C) < MgO (2852 °C).',
  },
  {
    id: 'ion_5',
    level: 'ion',
    type: 'mcq',
    metric: 't°nc',
    tag: 'Mức 1 · Bản chất Ion (MgO vs MgF₂)',
    prompt: 'Vì sao MgO (M = 40) có nhiệt độ nóng chảy tới 2852 °C, cao hơn gấp đôi MgF₂ (M = 62, t°nc = 1263 °C)?',
    options: [
      'Tích điện tích ion của MgO (|+2 × −2| = 4) gấp đôi MgF₂ (|+2 × −1| = 2) và mạng 1:1 xếp khít ít lực đẩy anion hơn',
      'Vì nguyên tử khối của O nhỏ hơn F nên MgO dễ tạo liên kết Hydrogen hơn',
      'Vì độ âm điện của O lớn hơn độ âm điện của F',
      'Vì MgO có tương tác van der Waals lớn hơn MgF₂',
    ],
    ans: 0,
    evidence: [
      { formula: 'NaCl', M: '58,5', value: '801 °C', force: 'Ion 1+ : 1− (|q₁·q₂| = 1)' },
      { formula: 'MgF₂', M: '62', value: '1263 °C', force: 'Ion 2+ : 1− (|q₁·q₂| = 2)' },
      { formula: 'MgO', M: '40', value: '2852 °C', force: 'Ion 2+ : 2− (|q₁·q₂| = 4)' },
    ],
    stepByStepHint: [
      'Cả MgO và MgF₂ đều là tinh thể ion (không có liên kết Hydrogen hay phân tử riêng lẻ).',
      'So sánh điện tích anion: O²⁻ (2−) so với F⁻ (1−) trong công thức F ∝ |q₁·q₂| / r².',
    ],
    coreExplanation: 'Lực hút tĩnh điện giữa Mg²⁺ và O²⁻ lớn hơn rất nhiều so với Mg²⁺ và F⁻ do điện tích O²⁻ gấp đôi F⁻ và cấu trúc mạng 1:1 xếp khít chặt hơn.',
  },
  {
    id: 'ion_6',
    level: 'ion',
    type: 'mcq',
    metric: 't°nc',
    tag: 'Mức 1 · Bẫy cùng 20e (NaF vs MgO)',
    prompt: 'NaF (M = 42) và MgO (M = 40) đều có tổng 20 electron và khoảng cách tâm ion gần bằng nhau (235 pm vs 215 pm). Vì sao t°nc của MgO (2852 °C) cao gần gấp 3 lần NaF (993 °C)?',
    options: [
      'Ion Mg²⁺ và O²⁻ mang điện tích ±2 nên tích điện tích |q₁·q₂| = 4 gấp 4 lần Na⁺ và F⁻ (|q₁·q₂| = 1)',
      'Vì NaF là hợp chất cộng hóa trị còn MgO là hợp chất ion',
      'Vì MgO có khối lượng mol lớn hơn NaF nên tương tác van der Waals mạnh hơn',
      'Vì bán kính ion Na⁺ nhỏ hơn bán kính ion Mg²⁺',
    ],
    ans: 0,
    evidence: [
      { formula: 'NaF', M: '42 (20e)', value: '993 °C', force: 'Na⁺/F⁻ · d = 235 pm · |q₁·q₂| = 1' },
      { formula: 'MgO', M: '40 (20e)', value: '2852 °C', force: 'Mg²⁺/O²⁻ · d = 215 pm · |q₁·q₂| = 4' },
    ],
    stepByStepHint: [
      'Số electron bằng nhau (20e) và khoảng cách ion gần bằng nhau → yếu tố chênh lệch áp đảo là điện tích ion.',
      'Na⁺ (+1) & F⁻ (−1) vs Mg²⁺ (+2) & O²⁻ (−2).',
    ],
    coreExplanation: 'Tích điện tích |q₁·q₂| tăng gấp 4 lần (từ 1 lên 4) kết hợp khoảng cách r nhỏ hơn một chút làm lực hút Coulomb trong MgO lớn gấp hơn 4 lần NaF.',
  },
  {
    id: 'ion_7',
    level: 'ion',
    type: 'mcq',
    metric: 't°nc',
    tag: 'Mức 1 · Tính chất mạng tinh thể Ion (Giòn & Dẫn điện)',
    prompt: 'Nhận định nào sau đây ĐÚNG về tính chất vật lí của tinh thể muối ăn NaCl (t°nc = 801 °C)?',
    options: [
      'Rắn, cứng nhưng giòn (trượt lớp ion làm các ion cùng dấu đẩy nhau gây vỡ); chỉ dẫn điện khi nóng chảy hoặc tan trong nước',
      'Dẫn điện tốt ở cả trạng thái rắn, lỏng và dung dịch vì chứa sẵn các ion Na⁺ và Cl⁻',
      'Dễ uốn dẻo như kim loại vì các lớp ion dễ trượt lên nhau mà không vỡ mạng',
      'Tan tốt trong dầu hỏa, benzene và CCl₄ vì không phân cực',
    ],
    ans: 0,
    evidence: [
      { formula: 'NaCl (rắn)', M: '58,5', value: 'Không dẫn điện', force: 'Ion bị khóa chặt tại nút mạng tinh thể' },
      { formula: 'NaCl (nóng chảy / dd)', M: '58,5', value: 'Dẫn điện tốt', force: 'Ion Na⁺, Cl⁻ tách ra chuyển động tự do' },
      { formula: 'Khi va đập mạnh', M: 'Mạng FCC', value: 'Giòn, vỡ vụn', force: 'Lớp ion trượt → ion cùng dấu (+/+, −/−) đẩy nhau' },
    ],
    stepByStepHint: [
      'Ở trạng thái rắn, các ion đứng yên (chỉ dao động quanh nút mạng) nên KHÔNG dẫn điện.',
      'Khi bị đập mạnh, 1 lớp ion trượt đi 1 nấc khiến cation đối diện cation, anion đối diện anion → đẩy nhau làm tinh thể vỡ giòn.',
    ],
    coreExplanation: 'Tinh thể ion có lực hút tĩnh điện không định hướng rất mạnh nên rắn, cứng, khó nóng chảy; nhưng dễ vỡ giòn khi trượt lớp ion và chỉ dẫn điện khi ion chuyển động tự do (nóng chảy/dung dịch).',
  },
  {
    id: 'ion_8',
    level: 'ion',
    type: 'mcq',
    metric: 't°nc',
    tag: 'Mức 1 · Bẫy Δχ kinh điển (AlCl₃ vs Al₂O₃)',
    prompt: 'Cho độ âm điện: Al = 1,61; H = 2,20; Cl = 3,16; O = 3,44. Dựa vào thang hiệu độ âm điện (Δχ ≥ 1,7 là ion), có bao nhiêu hợp chất ION trong 4 chất: AlCl₃, HCl, Al₂O₃, H₂O?',
    options: [
      '1 chất (chỉ có Al₂O₃; chú ý bẫy AlCl₃ có Δχ = 1,55 < 1,7!)',
      '2 chất (AlCl₃ và Al₂O₃ vì đều chứa kim loại Al)',
      '3 chất (AlCl₃, Al₂O₃ và HCl)',
      '4 chất (cả 4 chất đều có liên kết ion)',
    ],
    ans: 0,
    evidence: [
      { formula: 'Al₂O₃', M: '102', value: 't°nc = 2072 °C', force: 'Δχ = 3,44 − 1,61 = 1,83 ≥ 1,7 → Liên kết Ion' },
      { formula: 'AlCl₃', M: '133,5', value: 'Thăng hoa 180 °C', force: 'Δχ = 3,16 − 1,61 = 1,55 < 1,7 → CHT phân cực!' },
      { formula: 'H₂O', M: '18', value: 't°nc = 0 °C', force: 'Δχ = 3,44 − 2,20 = 1,24 → CHT phân cực' },
      { formula: 'HCl', M: '36,5', value: 't°nc = −114,8 °C', force: 'Δχ = 3,16 − 2,20 = 0,96 → CHT phân cực' },
    ],
    stepByStepHint: [
      'Đừng thấy kim loại + phi kim là chốt ngay Ion! Phải bấm máy tính Δχ từng chất.',
      'AlCl₃: 3,16 − 1,61 = 1,55 (< 1,7 → CHT phân cực, thực tế AlCl₃ dễ thăng hoa ở 180 °C!); Al₂O₃: 3,44 − 1,61 = 1,83 (≥ 1,7 → Ion).',
    ],
    coreExplanation: 'Đây là bẫy thi rất hay gặp ở Hóa 10 KNTT: AlCl₃ có Δχ = 1,55 < 1,7 nên mang bản chất cộng hóa trị phân cực (thăng hoa ngay ở 180 °C), khác hẳn Al₂O₃ là tinh thể ion nóng chảy tới 2072 °C.',
  },

  // ==================== MỨC 2: CHT, PHÂN CỰC & VAN DER WAALS (10 CÂU) ====================
  {
    id: 'vdw_1',
    level: 'vdw',
    type: 'sort',
    metric: 't°s',
    tag: 'Mức 2 · Thuần vdW (Đơn chất Halogen)',
    prompt: 'Sắp xếp 4 đơn chất halogen (phân tử không phân cực, Δχ = 0) sau theo chiều NHIỆT ĐỘ SÔI TĂNG DẦN:',
    pool: [
      { formula: 'Br₂', M: '160', sub: 'M = 160 · 70e', value: '+59,2 °C (Lỏng)', force: 'vdW trung bình' },
      { formula: 'F₂', M: '38', sub: 'M = 38 · 18e', value: '−188,1 °C (Khí)', force: 'vdW yếu nhất' },
      { formula: 'I₂', M: '254', sub: 'M = 254 · 106e', value: '+185,5 °C (Rắn)', force: 'vdW mạnh nhất' },
      { formula: 'Cl₂', M: '71', sub: 'M = 71 · 34e', value: '−34,1 °C (Khí)', force: 'vdW yếu' },
    ],
    correctOrder: ['F₂', 'Cl₂', 'Br₂', 'I₂'],
    stepByStepHint: [
      'Cả 4 phân tử đều không phân cực, không có LK Hydrogen → chỉ có tương tác van der Waals.',
      'Xếp theo chiều tăng dần phân tử khối M và tổng số electron (18e → 34e → 70e → 106e).',
    ],
    coreExplanation: 'Từ F₂ đến I₂, M và số electron tăng nhanh làm đám mây electron dễ bị xô lệch tạo lưỡng cực tạm thời mạnh hơn → lực vdW tăng → trạng thái chuyển Khí → Lỏng → Rắn.',
  },
  {
    id: 'vdw_2',
    level: 'vdw',
    type: 'sort',
    metric: 't°s',
    tag: 'Mức 2 · Thuần vdW (Khí hiếm nhóm VIIIA)',
    prompt: 'Sắp xếp 5 khí hiếm (đơn nguyên tử, chỉ có lực van der Waals) sau theo chiều NHIỆT ĐỘ SÔI TĂNG DẦN:',
    pool: [
      { formula: 'Ar', M: '40', sub: 'M = 40 · 18e', value: '−186 °C', force: '18e · vdW tăng dần' },
      { formula: 'He', M: '4', sub: 'M = 4 · 2e', value: '−269 °C', force: '2e · vdW nhỏ nhất' },
      { formula: 'Xe', M: '131', sub: 'M = 131 · 54e', value: '−108 °C', force: '54e · vdW lớn nhất dãy' },
      { formula: 'Ne', M: '20', sub: 'M = 20 · 10e', value: '−246 °C', force: '10e · vdW rất nhỏ' },
      { formula: 'Kr', M: '84', sub: 'M = 84 · 36e', value: '−152 °C', force: '36e · vdW lớn hơn Ar' },
    ],
    correctOrder: ['He', 'Ne', 'Ar', 'Kr', 'Xe'],
    stepByStepHint: [
      'Các nguyên tử khí hiếm đều đối xứng cầu, hoàn toàn không phân cực nên chỉ hút nhau bằng lực van der Waals.',
      'Số electron và kích thước nguyên tử tăng dần từ He → Ne → Ar → Kr → Xe ⇒ t°s tăng dần.',
    ],
    coreExplanation: 'Đi từ trên xuống dưới nhóm VIIIA, số electron và kích thước nguyên tử tăng mạnh làm tương tác van der Waals tăng đều từ He (−269 °C) đến Xe (−108 °C).',
  },
  {
    id: 'vdw_3',
    level: 'vdw',
    type: 'sort',
    metric: 't°s',
    tag: 'Mức 2 · Alkane mạch thẳng (SBT KNTT · Dầu mỏ)',
    prompt: 'Trong chưng cất dầu mỏ, sắp xếp 5 alkane mạch thẳng sau theo chiều NHIỆT ĐỘ SÔI TĂNG DẦN (chất bay hơi trước → sau):',
    pool: [
      { formula: 'C₄H₁₀', M: '58', sub: 'Butane · M = 58', value: '−0,5 °C', force: '34e · vdW tăng theo mạch C' },
      { formula: 'CH₄', M: '16', sub: 'Methane · M = 16', value: '−162 °C', force: '10e · bay hơi dễ nhất' },
      { formula: 'C₈H₁₈', M: '114', sub: 'Octane · M = 114', value: '+126 °C', force: '66e · mạch dài, vdW lớn' },
      { formula: 'C₃H₈', M: '44', sub: 'Propane · M = 44', value: '−42 °C', force: '26e · khí gas hóa lỏng' },
      { formula: 'C₂H₆', M: '30', sub: 'Ethane · M = 30', value: '−89 °C', force: '18e · vdW lớn hơn CH₄' },
    ],
    correctOrder: ['CH₄', 'C₂H₆', 'C₃H₈', 'C₄H₁₀', 'C₈H₁₈'],
    stepByStepHint: [
      'Các hydrocarbon chỉ gồm liên kết C–C, C–H nên không tạo được LK Hydrogen, chỉ có tương tác van der Waals.',
      'Mạch C càng dài (M tăng từ 16 → 114) thì lực vdW càng lớn → t°s càng cao (butane C₄H₁₀ bay hơi trước octane C₈H₁₈).',
    ],
    coreExplanation: 'Theo dãy đồng đẳng alkane mạch thẳng, M và diện tích tiếp xúc tăng dần nên t°s tăng đều: CH₄ (−162 °C) < C₂H₆ (−89 °C) < C₃H₈ (−42 °C) < C₄H₁₀ (−0,5 °C) < C₈H₁₈ (+126 °C).',
  },
  {
    id: 'vdw_4',
    level: 'vdw',
    type: 'sort',
    metric: 't°s',
    tag: 'Mức 2 · Bước 4 (Diện tích tiếp xúc · Đồng phân C₅H₁₂)',
    prompt: 'Ba đồng phân của C₅H₁₂ đều có M = 72 (42 electron) và không phân cực. Xếp theo chiều NHIỆT ĐỘ SÔI TĂNG DẦN:',
    pool: [
      { formula: 'n-pentane', M: '72', sub: 'Mạch thẳng · M = 72', value: '+36,0 °C', force: 'Trải dài → diện tích tiếp xúc lớn nhất' },
      { formula: 'neopentane', M: '72', sub: '2 nhánh (cầu) · M = 72', value: '+9,5 °C', force: 'Thu gọn dạng cầu → tiếp xúc nhỏ nhất' },
      { formula: 'isopentane', M: '72', sub: '1 nhánh · M = 72', value: '+28,0 °C', force: 'Diện tích tiếp xúc trung bình' },
    ],
    correctOrder: ['neopentane', 'isopentane', 'n-pentane'],
    stepByStepHint: [
      'Cùng M = 72, cùng không phân cực → áp dụng Bước 4: xét diện tích tiếp xúc bề mặt giữa các phân tử.',
      'Phân tử càng phân nhánh càng thu gọn thành hình cầu → số điểm tiếp xúc ít hơn → lực vdW yếu hơn → t°s thấp hơn (tương tự butane −0,5 °C > isobutane −11,7 °C).',
    ],
    coreExplanation: 'Dù có cùng M = 72, neopentane dạng hình cầu có diện tích tiếp xúc nhỏ nhất (+9,5 °C) < isopentane (+28 °C) < n-pentane mạch thẳng (+36 °C).',
  },
  {
    id: 'vdw_5',
    level: 'vdw',
    type: 'sort',
    metric: 't°s',
    tag: 'Mức 2 · Bẫy Bước 3 & 4 (CCl₄ vs CHCl₃ & CH₃F vs C₂H₆)',
    prompt: 'Cả 4 chất sau ĐỀU KHÔNG CÓ liên kết Hydrogen. Hãy xếp theo chiều NHIỆT ĐỘ SÔI TĂNG DẦN (coi chừng bẫy CCl₄ vs CHCl₃!):',
    pool: [
      { formula: 'CHCl₃', M: '119,5', sub: 'M = 119,5 · 58e · Có cực', value: '+61,2 °C', force: 'Phân tử phân cực nhưng chỉ 58e' },
      { formula: 'CH₃F', M: '34', sub: 'M = 34 · 18e · Có cực', value: '−78,3 °C', force: 'Cùng 18e với C₂H₆ nhưng phân cực' },
      { formula: 'CCl₄', M: '154', sub: 'M = 154 · 74e · Không cực', value: '+76,8 °C', force: 'Đám mây 74e khổng lồ → vdW áp đảo!' },
      { formula: 'C₂H₆', M: '30', sub: 'M = 30 · 18e · Không cực', value: '−89,0 °C', force: '18e, không cực → thấp nhất' },
    ],
    correctOrder: ['C₂H₆', 'CH₃F', 'CHCl₃', 'CCl₄'],
    stepByStepHint: [
      'Cặp nhẹ (cùng 18e, M ≈ 30–34): áp dụng Bước 4 → phân tử phân cực CH₃F có thêm lực hút lưỡng cực vĩnh viễn nên sôi cao hơn C₂H₆ không cực.',
      'Cặp nặng (M chênh lệch lớn): áp dụng Bước 3 → CCl₄ (74e, M = 154) có đám mây electron to hơn hẳn CHCl₃ (58e, M = 119,5) nên lực lưỡng cực tạm thời áp đảo độ phân cực!',
    ],
    coreExplanation: 'Khi M/số e tương đương (18e), độ phân cực giúp CH₃F (−78,3 °C) > C₂H₆ (−89 °C). Khi M chênh lệch lớn, đám mây 74e của CCl₄ tạo lực vdW áp đảo 58e của CHCl₃ (+76,8 °C > +61,2 °C).',
  },
  {
    id: 'vdw_6',
    level: 'vdw',
    type: 'sort',
    metric: 't°s',
    tag: 'Mức 2 · Ứng dụng NMR (Đơn chất khí không phân cực)',
    prompt: 'Thiết bị chụp cộng hưởng từ (NMR) dùng N₂ lỏng (−195,8 °C) để làm lạnh. Xếp 4 đơn chất không phân cực sau theo chiều NHIỆT ĐỘ SÔI TĂNG DẦN:',
    pool: [
      { formula: 'O₂', M: '32', sub: 'M = 32 · 16e', value: '−183,0 °C', force: 'M & số e lớn hơn N₂ → vdW mạnh hơn' },
      { formula: 'Cl₂', M: '71', sub: 'M = 71 · 34e', value: '−34,1 °C', force: '34e → vdW mạnh nhất dãy' },
      { formula: 'H₂', M: '2', sub: 'M = 2 · 2e', value: '−252,9 °C', force: '2e → vdW nhỏ nhất' },
      { formula: 'N₂', M: '28', sub: 'M = 28 · 14e', value: '−195,8 °C', force: '14e (dù N≡N cực bền nhưng t°s vẫn rất thấp!)' },
    ],
    correctOrder: ['H₂', 'N₂', 'O₂', 'Cl₂'],
    stepByStepHint: [
      'Cẩn thận bẫy: N≡N có liên kết CHT bền nhất (945 kJ/mol), nhưng đun sôi chỉ cắt lực vdW giữa các phân tử N₂!',
      'Cả 4 đều là đơn chất không phân cực (Δχ = 0) → xếp theo M và số electron tăng dần: 2 < 14 < 16 < 34.',
    ],
    coreExplanation: 'N₂ có liên kết nội phân tử N≡N bền hơn O=O và Cl–Cl rất nhiều, nhưng t°s của N₂ (−195,8 °C) lại thấp hơn O₂ (−183 °C) và Cl₂ (−34,1 °C) vì t°s chỉ phụ thuộc lực van der Waals (tăng theo M và số e).',
  },
  {
    id: 'vdw_7',
    level: 'vdw',
    type: 'sort',
    metric: 'E_b',
    tag: 'Mức 2 · Phân biệt Lực nội phân tử (Độ bền liên kết CHT E_b)',
    prompt: 'KHÔNG phải so t°s! Hãy xếp 4 phân tử HX theo chiều ĐỘ BỀN LIÊN KẾT CỘNG HÓA TRỊ (năng lượng liên kết E_b bên trong phân tử) TĂNG DẦN:',
    pool: [
      { formula: 'HCl', M: '36,5', sub: 'M = 36,5', value: 'E_b = 427 kJ/mol', force: 'Độ dài H–Cl ngắn hơn H–Br' },
      { formula: 'HI', M: '128', sub: 'M = 128', value: 'E_b = 295 kJ/mol', force: 'Bán kính I lớn nhất → liên kết dài, dễ đứt nhất' },
      { formula: 'HF', M: '20', sub: 'M = 20', value: 'E_b = 565 kJ/mol', force: 'Bán kính F nhỏ nhất → liên kết ngắn, bền nhất' },
      { formula: 'HBr', M: '81', sub: 'M = 81', value: 'E_b = 363 kJ/mol', force: 'Độ dài H–Br lớn hơn H–Cl' },
    ],
    correctOrder: ['HI', 'HBr', 'HCl', 'HF'],
    stepByStepHint: [
      'Đề hỏi ĐỘ BỀN LIÊN KẾT CHT (cắt đứt H–X thành nguyên tử H và X), tức là lực NỘI PHÂN TỬ!',
      'Bán kính nguyên tử X càng nhỏ (F < Cl < Br < I) → độ dài liên kết H–X càng ngắn → năng lượng liên kết E_b càng lớn.',
    ],
    coreExplanation: 'Độ bền liên kết CHT tăng ngược chiều bán kính: HI (295) < HBr (363) < HCl (427) < HF (565 kJ/mol). Hãy so sánh với t°s (HCl < HBr < HI < HF) để thấy lực nội phân tử và lực liên phân tử hoàn toàn khác nhau!',
  },
  {
    id: 'vdw_8',
    level: 'vdw',
    type: 'mcq',
    metric: 'Phân cực',
    tag: 'Mức 2 · Bẫy Liên kết phân cực vs Phân tử phân cực',
    prompt: 'Dãy phân tử nào sau đây ĐỀU CHỨA liên kết cộng hóa trị phân cực (0,4 ≤ Δχ < 1,7) nhưng TOÀN BỘ PHÂN TỬ lại KHÔNG phân cực do đối xứng hình học?',
    options: [
      'CO₂ (thẳng), BF₃ (tam giác phẳng), CCl₄ (tứ diện đều)',
      'H₂O (chữ V), SO₂ (góc), NH₃ (chóp tam giác)',
      'H₂, O₂, N₂, Cl₂',
      'HCl, CHCl₃, CH₃F',
    ],
    ans: 0,
    evidence: [
      { formula: 'CO₂ (O=C=O)', M: '44', value: 'Phân tử KHÔNG cực', force: 'Δχ(C–O)=0,89 (LK có cực), thẳng 180° → triệt tiêu' },
      { formula: 'BF₃', M: '68', value: 'Phân tử KHÔNG cực', force: 'Δχ(B–F)=1,94, tam giác phẳng 120° → triệt tiêu' },
      { formula: 'CCl₄', M: '154', value: 'Phân tử KHÔNG cực', force: 'Δχ(C–Cl)=0,61 (LK có cực), tứ diện đều → triệt tiêu' },
      { formula: 'SO₂ / H₂O / CHCl₃', M: '64 / 18 / 119,5', value: 'Phân tử PHÂN CỰC', force: 'Cấu trúc bất đối xứng → không triệt tiêu' },
    ],
    stepByStepHint: [
      'Phân tử gồm 2 nguyên tử giống nhau (H₂, O₂, N₂, Cl₂) có liên kết KHÔNG phân cực ngay từ đầu.',
      'Tìm nhóm các phân tử có nguyên tử trung tâm đối xứng hoàn toàn, không còn cặp e tự do làm lệch góc.',
    ],
    coreExplanation: 'Liên kết phân cực là xét giữa 2 nguyên tử; phân tử phân cực là tổng hợp vectơ cả phân tử. CO₂, BF₃, CCl₄ có các liên kết phân cực hướng đối xứng tuyệt đối nên tổng momen lưỡng cực bằng 0.',
  },
  {
    id: 'vdw_9',
    level: 'vdw',
    type: 'mcq',
    metric: 't°s',
    tag: 'Mức 2 · Bản chất Lưỡng cực tạm thời (vdW)',
    prompt: 'Nguyên nhân trực tiếp tạo ra các "lưỡng cực tạm thời" trong tương tác van der Waals là gì?',
    options: [
      'Sự chuyển động hỗn loạn, không ngừng của đám mây electron làm xô lệch mật độ điện tích âm trong tích tắc',
      'Sự chuyển động liên tục của proton và neutron trong hạt nhân nguyên tử',
      'Sự góp chung các cặp electron giữa các phân tử lân cận với nhau',
      'Chỉ xảy ra ở các phân tử có độ âm điện lớn như F, O, N',
    ],
    ans: 0,
    evidence: [
      { formula: 'He (khí hiếm)', M: '4 (2e)', value: 't°s = −269 °C', force: 'Vẫn có vdW nên hóa lỏng được ở nhiệt độ thấp' },
      { formula: 'CHCl₃', M: '119,5 (58e)', value: 't°s = +61,2 °C', force: '58e (phân tử phân cực)' },
      { formula: 'CCl₄', M: '154 (74e)', value: 't°s = +76,8 °C', force: '74e rất dễ xô lệch → vdW áp đảo CHCl₃' },
    ],
    stepByStepHint: [
      'Hạt nhân (proton, neutron) nằm ở tâm; hạt chuyển động hỗn loạn tạo vùng δ⁻/δ⁺ tức thời là electron.',
      'Mọi nguyên tử và phân tử (kể cả khí hiếm He, Ne) đều có đám mây electron nên đều có tương tác van der Waals.',
    ],
    coreExplanation: 'Đám mây electron càng nhiều e và kích thước càng lớn thì vỏ ngoài càng xa hạt nhân, càng dễ bị xô lệch tạo lưỡng cực tạm thời và lưỡng cực cảm ứng mạnh.',
  },
  {
    id: 'vdw_10',
    level: 'vdw',
    type: 'mcq',
    metric: 'E_b',
    tag: 'Mức 2 · Bẫy Năng lượng liên kết CHT (N₂ vs Cl₂ & H₂O vs H₂S)',
    prompt: 'Độ âm điện của N (3,04) gần bằng Cl (3,16), nhưng ở điều kiện thường khí N₂ rất trơ còn khí Cl₂ hoạt động mạnh; tương tự H₂O bắt đầu phân hủy thành nguyên tử ở ~1000 °C còn H₂S chỉ ~400 °C. Nguyên nhân là do:',
    options: [
      'Độ bền liên kết CHT nội phân tử (năng lượng liên kết E_b): N≡N (945 kJ/mol) ≫ Cl–Cl (243 kJ/mol) và O–H (464) > S–H (368 kJ/mol)',
      'Vì tương tác van der Waals giữa các phân tử N₂ mạnh hơn Cl₂',
      'Vì giữa các phân tử N₂ có liên kết Hydrogen bền vững',
      'Vì phân tử khối của N₂ lớn hơn phân tử khối của Cl₂',
    ],
    ans: 0,
    evidence: [
      { formula: 'N₂ (N≡N)', M: '28', value: 'E_b = 945 kJ/mol', force: '1σ + 2π rất bền → cực trơ (nhưng t°s = −195,8 °C)' },
      { formula: 'Cl₂ (Cl–Cl)', M: '71', value: 'E_b = 243 kJ/mol', force: '1σ dễ đứt → hoạt động mạnh (t°s = −34,1 °C)' },
      { formula: 'H₂O (2 O–H)', M: '18', value: 'ΣE_b = 928 kJ/mol', force: 'Phân hủy ở ~1000 °C (bền nhiệt hơn H₂S)' },
      { formula: 'H₂S (2 S–H)', M: '34', value: 'ΣE_b = 736 kJ/mol', force: 'Phân hủy ở ~400 °C' },
    ],
    stepByStepHint: [
      'Phản ứng hóa học và nhiệt phân hủy là quá trình CẮT ĐỨT LIÊN KẾT BÊN TRONG phân tử!',
      'Độ bền liên kết CHT tăng theo bậc liên kết (đơn < đôi < ba: C–C 347 < C=C 614 < C≡C 839 kJ/mol) và tỉ lệ nghịch với độ dài liên kết.',
    ],
    coreExplanation: 'Đây là điểm chốt để học sinh không nhầm lẫn: Phản ứng hóa học / phân hủy nhiệt → xét Năng lượng liên kết CHT (E_b). Còn nóng chảy / sôi chất phân tử → xét Lực liên phân tử (LK H & vdW).',
  },

  // ==================== MỨC 3: CHỈ LIÊN KẾT HYDROGEN (9 CÂU) ====================
  {
    id: 'hb_1',
    level: 'hbond',
    type: 'sort',
    metric: 't°s',
    tag: 'Mức 3 · Bước 2 (Số lượng vs Độ bền LK Hydrogen)',
    prompt: 'Cả 3 chất sau đều tạo được liên kết Hydrogen và có M ≈ 17–20. Hãy xếp theo chiều NHIỆT ĐỘ SÔI TĂNG DẦN:',
    pool: [
      { formula: 'HF', M: '20', sub: 'M = 20 · χ_F = 3,98', value: '+19,5 °C', force: '1 H linh động → chuỗi mạch dài (bền nhất)' },
      { formula: 'H₂O', M: '18', sub: 'M = 18 · χ_O = 3,44', value: '+100,0 °C', force: '2 H + 2 cặp e → tối đa 4 LK H/phân tử (mạng 3D)' },
      { formula: 'NH₃', M: '17', sub: 'M = 17 · χ_N = 3,04', value: '−33,4 °C', force: 'Chỉ 1 cặp e trên N (χ_N nhỏ hơn F, O)' },
    ],
    correctOrder: ['NH₃', 'HF', 'H₂O'],
    stepByStepHint: [
      'Xét Bước 2: H₂O có 2 H linh động + 2 cặp e tự do → tạo mạng 3D tới 4 LK Hydrogen/phân tử nên sôi cao nhất!',
      'Giữa HF và NH₃: độ âm điện F (3,98) > N (3,04) nên liên kết H···F bền hơn H···N rất nhiều.',
    ],
    coreExplanation: 'Dù mỗi liên kết H···F đơn lẻ bền hơn H···O, nhưng H₂O tạo được mạng lưới 3D tối đa 4 LK H/phân tử nên sôi cao nhất (100 °C) > HF (+19,5 °C) > NH₃ (−33,4 °C).',
  },
  {
    id: 'hb_2',
    level: 'hbond',
    type: 'sort',
    metric: 't°s',
    tag: 'Mức 3 · Dãy chất có nhóm –OH (SBT KNTT · Chưng cất rượu)',
    prompt: 'Cả 4 chất lỏng sau đều có liên kết Hydrogen rất mạnh. Hãy xếp theo chiều NHIỆT ĐỘ SÔI TĂNG DẦN:',
    pool: [
      { formula: 'H₂O', M: '18', sub: 'Nước · M = 18', value: '+100,0 °C', force: 'Mạng 4 LK H/phân tử cực chặt' },
      { formula: 'CH₃COOH', M: '60', sub: 'Acetic acid · M = 60', value: '+118,0 °C', force: 'Nhóm –COOH tạo vòng dimer 2 LK H cực bền + M = 60' },
      { formula: 'CH₃OH', M: '32', sub: 'Methanol · M = 32', value: '+64,7 °C', force: '1 nhóm –OH + M nhỏ' },
      { formula: 'C₂H₅OH', M: '46', sub: 'Ethanol · M = 46', value: '+78,3 °C', force: '1 nhóm –OH + gốc C₂H₅ lớn hơn CH₃' },
    ],
    correctOrder: ['CH₃OH', 'C₂H₅OH', 'H₂O', 'CH₃COOH'],
    stepByStepHint: [
      'Nhớ thực tế chưng cất rượu: cồn (C₂H₅OH, 78,3 °C) bay hơi trước nước (H₂O, 100 °C) dù M(cồn) = 46 > M(nước) = 18!',
      'Giữa 2 alcohol: M(C₂H₅OH) > M(CH₃OH). Riêng CH₃COOH tạo cặp dimer vòng bền vững nhờ –COOH nên sôi cao nhất (118 °C).',
    ],
    coreExplanation: 'CH₃OH (64,7 °C) < C₂H₅OH (78,3 °C) < H₂O (100 °C, nhờ mạng 4 LK H) < CH₃COOH (118 °C, nhờ liên kết H dạng vòng dimer cực bền của nhóm –COOH).',
  },
  {
    id: 'hb_3',
    level: 'hbond',
    type: 'mcq',
    metric: 't°s',
    tag: 'Mức 3 · Bẫy 1 (Có F, O nhưng H gắn vào C!)',
    prompt: 'Trong 5 chất sau: CH₃F (M=34), CH₃OCH₃ (M=46), CH₃CHO (M=44), C₂H₅OH (M=46), CH₃COOH (M=60), có bao nhiêu chất TỰ tạo được liên kết Hydrogen giữa các phân tử cùng loại?',
    options: [
      '2 chất (chỉ có C₂H₅OH và CH₃COOH)',
      '5 chất (vì chất nào cũng có F hoặc O)',
      '4 chất (chỉ loại CH₃F)',
      '3 chất (CH₃CHO, C₂H₅OH, CH₃COOH)',
    ],
    ans: 0,
    evidence: [
      { formula: 'CH₃F', M: '34', value: '−78,3 °C', force: 'H gắn vào C → KHÔNG tự tạo LK H' },
      { formula: 'CH₃OCH₃', M: '46', value: '−24,0 °C', force: 'H gắn vào C → KHÔNG tự tạo LK H' },
      { formula: 'CH₃CHO', M: '44', value: '+20,2 °C', force: 'H gắn vào C (cả H ở –CHO) → KHÔNG tự tạo LK H' },
      { formula: 'C₂H₅OH', M: '46', value: '+78,3 °C', force: 'Có H gắn trực tiếp O (–OH) → Có LK H' },
      { formula: 'CH₃COOH', M: '60', value: '+118,0 °C', force: 'Có H gắn trực tiếp O (–COOH) → Có LK H' },
    ],
    stepByStepHint: [
      'Cẩn thận Bẫy 1 (hay ra ở đề chuyên!): Thấy F hay O chưa đủ — phải có H gắn TRỰC TIẾP với F, O, N.',
      'Trong CH₃F, CH₃–O–CH₃ và CH₃–CH=O, mọi nguyên tử H đều gắn vào C ("H chết") nên không tự tạo LK H với nhau.',
    ],
    coreExplanation: 'Chỉ C₂H₅OH và CH₃COOH có nguyên tử H linh động gắn trực tiếp với O (nhóm –OH) nên tự tạo được liên kết Hydrogen, khiến t°s nhảy vọt lên +78,3 °C và +118 °C.',
  },
  {
    id: 'hb_4',
    level: 'hbond',
    type: 'mcq',
    metric: 't°s',
    tag: 'Mức 3 · Bẫy Chương 2 (Vì sao Cl không tạo LK H như N?)',
    prompt: 'Nguyên tố Cl (χ = 3,16) có độ âm điện lớn hơn N (χ = 3,04), nhưng vì sao HCl (M = 36,5) lại KHÔNG tạo được liên kết Hydrogen như NH₃ (M = 17)?',
    options: [
      'Cl ở chu kì 3 có bán kính nguyên tử lớn nên mật độ điện tích âm bị loãng, không đủ lực hút tĩnh điện mạnh với H(δ⁺)',
      'Vì HCl có ít nguyên tử H hơn NH₃',
      'Vì Cl không còn cặp electron tự do nào chưa liên kết',
      'Vì liên kết H–Cl là liên kết cộng hóa trị không phân cực',
    ],
    ans: 0,
    evidence: [
      { formula: 'HCl', M: '36,5', value: '−85,0 °C', force: 'χ_Cl = 3,16 nhưng r(Cl) lớn (CK 3) → Không LK H' },
      { formula: 'NH₃', M: '17', value: '−33,4 °C', force: 'χ_N = 3,04 nhưng r(N) nhỏ (CK 2) → Có LK H' },
      { formula: 'HF', M: '20', value: '+19,5 °C', force: 'χ_F = 3,98 và r(F) rất nhỏ (CK 2) → LK H mạnh' },
    ],
    stepByStepHint: [
      'Nhớ Nền tảng Chương 2: Liên kết Hydrogen cần ĐỒNG THỜI độ âm điện lớn VÀ bán kính nguyên tử nhỏ (chỉ F, O, N ở chu kì 2).',
      'Cl nằm ở chu kì 3 (3 lớp electron) nên kích thước vỏ electron to hơn N rất nhiều.',
    ],
    coreExplanation: 'Do bán kính Cl lớn, điện tích âm δ⁻ bị dàn trải trên bề mặt rộng (mật độ điện tích thấp) nên lực hút tĩnh điện với H(δ⁺) rất yếu → HCl sôi ở −85 °C, thấp hơn hẳn NH₃ (−33,4 °C).',
  },
  {
    id: 'hb_5',
    level: 'hbond',
    type: 'mcq',
    metric: 't°s',
    tag: 'Mức 3 · SBT KNTT (H₂O tạo nhiều LK H hơn NH₃)',
    prompt: 'Vì sao mỗi phân tử nước (H₂O) tạo được nhiều liên kết Hydrogen hơn phân tử ammonia (NH₃)?',
    options: [
      'H₂O có 2 H linh động và 2 cặp e tự do trên O (tỉ lệ 1:1 → tối đa 4 LK H), còn NH₃ chỉ có 1 cặp e tự do trên N nên bị thiếu cặp e nhận',
      'Vì phân tử H₂O có nhiều nguyên tử H hơn phân tử NH₃',
      'Vì nguyên tử O có bán kính lớn hơn nguyên tử N',
      'Vì phân tử H₂O nặng hơn phân tử NH₃ rất nhiều',
    ],
    ans: 0,
    evidence: [
      { formula: 'NH₃', M: '17', value: '−33,4 °C', force: '3 H linh động + chỉ 1 cặp e trên N (thiếu cặp e nhận)' },
      { formula: 'HF', M: '20', value: '+19,5 °C', force: '1 H linh động + 3 cặp e trên F (thiếu H linh động)' },
      { formula: 'H₂O', M: '18', value: '+100,0 °C', force: '2 H linh động + 2 cặp e trên O → tối đa 4 LK H' },
    ],
    stepByStepHint: [
      'Mỗi liên kết Hydrogen cần 1 đầu H(δ⁺) ghép với 1 cặp electron tự do của phân tử khác.',
      'Đếm số H linh động và số cặp e tự do trên O (của H₂O) so với N (của NH₃).',
    ],
    coreExplanation: 'NH₃ có 3 H nhưng chỉ có 1 cặp e tự do nên số LK H bị giới hạn bởi số cặp e; H₂O cân bằng hoàn hảo 2 H và 2 cặp e tự do nên liên kết với tối đa 4 phân tử H₂O xung quanh.',
  },
  {
    id: 'hb_6',
    level: 'hbond',
    type: 'mcq',
    metric: 't°s',
    tag: 'Mức 3 · Đếm kiểu LK Hydrogen (Hỗn hợp H₂O + HF)',
    prompt: 'Trong dung dịch hỗn hợp gồm H₂O và HF (hoặc dung dịch NH₃, dung dịch C₂H₅OH), có thể hình thành tối đa bao nhiêu kiểu liên kết Hydrogen giữa các phân tử?',
    options: [
      '4 kiểu (2 kiểu tự hút cùng loại + 2 kiểu hút chéo khác loại)',
      '2 kiểu (chỉ có 2 kiểu hút chéo giữa 2 chất khác nhau)',
      '3 kiểu (bỏ qua 1 chất tự hút chính nó)',
      '1 kiểu (chỉ có 1 chiều hút từ phân tử có độ âm điện lớn hơn)',
    ],
    ans: 0,
    evidence: [
      { formula: 'H₂O ··· H₂O', M: '18', value: 'Kiểu 1', force: 'O(δ⁻) của H₂O hút H(δ⁺) của H₂O' },
      { formula: 'HF ··· HF', M: '20', value: 'Kiểu 2', force: 'F(δ⁻) của HF hút H(δ⁺) của HF' },
      { formula: 'H–O–H ··· F–H', M: 'Chéo 1', value: 'Kiểu 3', force: 'F(δ⁻) của HF hút H(δ⁺) của H₂O' },
      { formula: 'F–H ··· O(H)₂', M: 'Chéo 2', value: 'Kiểu 4', force: 'O(δ⁻) của H₂O hút H(δ⁺) của HF' },
    ],
    stepByStepHint: [
      'Cả H₂O và HF đều có cả "đầu cho H(δ⁺)" và "đầu nhận cặp e tự do (O hoặc F)".',
      'Đếm đủ: (1) A···A, (2) B···B, (3) H(A)···B và (4) H(B)···A.',
    ],
    coreExplanation: 'Mọi hỗn hợp gồm 2 chất đều tự tạo được LK H (như H₂O + HF, H₂O + NH₃, H₂O + C₂H₅OH) đều có đủ 4 kiểu liên kết Hydrogen.',
  },
  {
    id: 'hb_7',
    level: 'hbond',
    type: 'mcq',
    metric: 't°s',
    tag: 'Mức 3 · Bẫy SGK KNTT (Ethanol & Dung dịch Ethanol)',
    prompt: 'Xét phân tử ethanol (CH₃–CH₂–OH) và dung dịch ethanol trong nước. Phát biểu nào sau đây ĐÚNG?',
    options: [
      'Có 5 nguyên tử H (gắn với C) KHÔNG tham gia LK Hydrogen; trong dung dịch cồn–nước, kiểu bền nhất là H(nước)···O(ethanol)',
      'Cả 6 nguyên tử H trong phân tử C₂H₅OH đều tham gia tạo liên kết Hydrogen',
      'Chỉ có 1 nguyên tử H không tham gia LK Hydrogen là H trong nhóm –OH',
      'Ethanol không tan trong nước vì gốc C₂H₅– không phân cực',
    ],
    ans: 0,
    evidence: [
      { formula: '5 H gắn vào C', M: 'Nhóm C₂H₅–', value: 'Không tạo LK H', force: 'Liên kết C–H kém phân cực (Δχ = 0,35) → H không linh động' },
      { formula: '1 H gắn vào O', M: 'Nhóm –OH', value: 'Tạo LK H', force: 'Liên kết O–H phân cực mạnh → H linh động' },
      { formula: 'H(H₂O) ··· O(C₂H₅OH)', M: 'Dung dịch cồn', value: 'Bền nhất (SBT KNTT)', force: 'C₂H₅– đẩy e làm O(cồn) giàu e hơn, H(nước) linh động hơn' },
      { formula: 'H(C₂H₅OH) ··· O(H₂O)', M: 'Dung dịch cồn', value: 'Kém bền nhất', force: 'H(cồn) kém linh động hơn H(nước)' },
    ],
    stepByStepHint: [
      'Trong CH₃–CH₂–O–H chỉ có duy nhất 1 nguyên tử H gắn vào O; 5 nguyên tử H còn lại gắn vào C.',
      'Nhớ đáp án chuẩn SBT KNTT: gốc C₂H₅– đẩy e làm mật độ e trên O của ethanol lớn hơn (δ⁻ mạnh hơn) nhưng làm H của –OH kém linh động hơn H của nước.',
    ],
    coreExplanation: 'Chỉ 1 nguyên tử H ở nhóm –OH tham gia LK Hydrogen (5 H ở C₂H₅– không tham gia). Nhờ tạo LK H chéo với nước, ethanol tan vô hạn trong nước.',
  },
  {
    id: 'hb_8',
    level: 'hbond',
    type: 'mcq',
    metric: 't°s',
    tag: 'Mức 3 · Sơ đồ & Bản chất Liên kết Hydrogen (HF)',
    prompt: 'Sơ đồ nào sau đây biểu diễn ĐÚNG bản chất tĩnh điện của liên kết Hydrogen giữa 2 phân tử HF?',
    options: [
      'H(δ⁺) — F(δ⁻) ··· H(δ⁺) — F(δ⁻)  (lực hút tĩnh điện âm–dương, KHÔNG phải xen phủ orbital)',
      'H(δ⁻) — F(δ⁺) ··· H(δ⁻) — F(δ⁺)',
      'H(δ⁺) — F(δ⁻) ··· F(δ⁻) — H(δ⁺)',
      'H(δ⁺) — F(δ⁻) — H(δ⁺) — F(δ⁻)  (góp chung cặp electron như liên kết CHT)',
    ],
    ans: 0,
    evidence: [
      { formula: 'H(δ⁺)–F(δ⁻)', M: '20', value: 'Nội phân tử (CHT)', force: 'Kí hiệu gạch liền (—): F hút e mạnh hơn H nên F mang δ⁻, H mang δ⁺' },
      { formula: 'F(δ⁻) ··· H(δ⁺)', M: 'Liên phân tử', value: 'Liên kết Hydrogen', force: 'Kí hiệu ba chấm (···): lực hút tĩnh điện trái dấu, không xen phủ AO' },
    ],
    stepByStepHint: [
      'Độ âm điện F (3,98) > H (2,20) nên F luôn mang δ⁻ và H luôn mang δ⁺.',
      'Lực hút tĩnh điện phải là trái dấu (δ⁻ hút δ⁺) và biểu diễn bằng dấu ba chấm (···).',
    ],
    coreExplanation: 'Liên kết Hydrogen không phải là sự góp chung electron hay xen phủ AO, mà là lực hút tĩnh điện giữa H(δ⁺) với cặp e tự do trên F(δ⁻), O(δ⁻), N(δ⁻) của phân tử khác (hoặc cùng phân tử).',
  },
  {
    id: 'hb_9',
    level: 'hbond',
    type: 'mcq',
    metric: 't°s',
    tag: 'Mức 3 · LK Hydrogen Nội phân tử vs Liên phân tử & Sinh học',
    prompt: 'Ethylene glycol (HO–CH₂–CH₂–OH, chất chống đông két nước ô tô) và chuỗi xoắn đôi DNA đều có liên kết Hydrogen. Phát biểu nào ĐÚNG?',
    options: [
      'Ethylene glycol có 2 loại LK Hydrogen (nội phân tử giữa 2 nhóm –OH cùng phân tử và liên phân tử); DNA & protein bền nhờ LK Hydrogen',
      'Ethylene glycol chỉ tạo được liên kết Hydrogen nội phân tử nên không tan trong nước',
      'Liên kết Hydrogen làm bền chuỗi xoắn đôi DNA là liên kết cộng hóa trị không phân cực',
      'Các cụm phân tử (NH₃)₃ đến (NH₃)₆ được giữ với nhau bằng liên kết ion',
    ],
    ans: 0,
    evidence: [
      { formula: 'HO–CH₂–CH₂–OH', M: '62', value: 't°s = +197 °C', force: 'Có 2 nhóm –OH → tạo cả LK H nội phân tử & liên phân tử' },
      { formula: 'DNA / Protein', M: 'Đại phân tử', value: 'Ổn định cấu trúc', force: 'LK H giữa các base nitơ (A–T, G–C) giữ vững xoắn kép' },
      { formula: 'Cụm (NH₃)₃–₆', M: 'Cụm phân tử', value: 'Vòng LK Hydrogen', force: 'H(δ⁺) của NH₃ này hút cặp e tự do trên N của NH₃ kia' },
    ],
    stepByStepHint: [
      'Ethylene glycol có 2 nhóm –OH ở 2 C cạnh nhau → vừa tự hút nhau bên trong 1 phân tử (nội phân tử), vừa hút phân tử khác/nước (liên phân tử).',
      'Các nét đứt (···) giữa cặp base nitơ trong DNA chính là liên kết Hydrogen.',
    ],
    coreExplanation: 'Ethylene glycol can thiệp vào mạng lưới LK H của nước khiến nước khó đóng băng và tan vô hạn trong nước nhờ tạo 2 loại LK H (nội phân tử & liên phân tử).',
  },

  // ==================== MỨC 4: HỖN HỢP & BẪY THI CHƯƠNG 3 (9 CÂU) ====================
  {
    id: 'mix_1',
    level: 'mixed',
    type: 'sort',
    metric: 't°s',
    tag: 'Mức 4 · Hỗn hợp (t°s Dãy HX — LK H vs vdW)',
    prompt: 'Sắp xếp 4 hydrogen halide sau theo chiều NHIỆT ĐỘ SÔI (t°s) TĂNG DẦN:',
    pool: [
      { formula: 'HF', M: '20', sub: 'M = 20', value: '+19,5 °C', force: 'Liên kết Hydrogen (Bước 1)' },
      { formula: 'HI', M: '128', sub: 'M = 128', value: '−35,0 °C', force: 'Không LK H · M lớn nhất nhóm HCl–HI' },
      { formula: 'HCl', M: '36,5', sub: 'M = 36,5', value: '−85,0 °C', force: 'Không LK H · M nhỏ nhất nhóm HCl–HI' },
      { formula: 'HBr', M: '81', sub: 'M = 81', value: '−67,0 °C', force: 'Không LK H · vdW tăng theo M' },
    ],
    correctOrder: ['HCl', 'HBr', 'HI', 'HF'],
    stepByStepHint: [
      'Bước 1: HF có LK Hydrogen nên nhảy vọt lên cao nhất về nhiệt độ sôi.',
      'Bước 3: HCl, HBr, HI không có LK Hydrogen nên xếp theo chiều M tăng dần (36,5 < 81 < 128).',
    ],
    coreExplanation: 'HCl (−85 °C) < HBr (−67 °C) < HI (−35 °C) tăng đều theo tương tác van der Waals; riêng HF (+19,5 °C) sôi cao nhất nhờ liên kết Hydrogen.',
  },
  {
    id: 'mix_2',
    level: 'mixed',
    type: 'sort',
    metric: 't°nc',
    tag: 'Mức 4 · BẪY SIÊU KINH ĐIỂN (t°nc Dãy HX — Khác t°s!)',
    prompt: 'CẨN THẬN BẪY! Đề hỏi NHIỆT ĐỘ NÓNG CHẢY (t°nc), KHÔNG phải t°s. Xếp 4 chất HX theo chiều t°nc TĂNG DẦN:',
    pool: [
      { formula: 'HF', M: '20', sub: 'M = 20', value: '−83,1 °C', force: 'Có LK H nên cao hơn HCl, HBr — nhưng vẫn thấp hơn HI!' },
      { formula: 'HCl', M: '36,5', sub: 'M = 36,5', value: '−114,8 °C', force: 'Không LK H & M nhỏ → thấp nhất' },
      { formula: 'HI', M: '128', sub: 'M = 128', value: '−50,8 °C', force: 'Nguyên tử I cực lớn → vdW trạng thái rắn lớn nhất!' },
      { formula: 'HBr', M: '81', sub: 'M = 81', value: '−88,5 °C', force: 'Không LK H · vdW lớn hơn HCl' },
    ],
    correctOrder: ['HCl', 'HBr', 'HF', 'HI'],
    stepByStepHint: [
      'Ở trạng thái lỏng→khí (sôi), HF cần phá hết LK Hydrogen nên HF (+19,5 °C) cao nhất.',
      'Ở trạng thái rắn→lỏng (nóng chảy), LK Hydrogen của HF chỉ bị nới lỏng 1 phần, còn phân tử HI cực nặng và kích thước I rất lớn nên tương tác vdW trong tinh thể rắn thắng cả HF!',
    ],
    coreExplanation: 'Bẫy cực hay trong SBT & đề Đúng/Sai: về t°s thì HF cao nhất, nhưng về t°nc thì HCl (−114,8) < HBr (−88,5) < HF (−83,1) < HI (−50,8 °C)!',
  },
  {
    id: 'mix_3',
    level: 'mixed',
    type: 'sort',
    metric: 't°s',
    tag: 'Mức 4 · Hỗn hợp (Nhóm VIA — LK H vs vdW)',
    prompt: 'Sắp xếp 4 hợp chất hydride nhóm VIA sau theo chiều NHIỆT ĐỘ SÔI TĂNG DẦN:',
    pool: [
      { formula: 'H₂O', M: '18', sub: 'M = 18', value: '+100,0 °C', force: 'Mạng 4 LK Hydrogen (Bước 1)' },
      { formula: 'H₂Te', M: '130', sub: 'M = 130', value: '−2,0 °C', force: 'Không LK H · vdW lớn nhất nhóm dưới' },
      { formula: 'H₂S', M: '34', sub: 'M = 34', value: '−60,7 °C', force: 'Không LK H · M nhỏ nhất nhóm dưới' },
      { formula: 'H₂Se', M: '81', sub: 'M = 81', value: '−41,3 °C', force: 'Không LK H · vdW tăng theo M' },
    ],
    correctOrder: ['H₂S', 'H₂Se', 'H₂Te', 'H₂O'],
    stepByStepHint: [
      'Bước 1: Chỉ H₂O có liên kết Hydrogen nên cao vượt trội (100 °C).',
      'Bước 3: Đoạn H₂S → H₂Se → H₂Te chỉ có vdW nên tăng dần theo phân tử khối M (34 → 81 → 130).',
    ],
    coreExplanation: 'H₂S (−60,7 °C) < H₂Se (−41,3 °C) < H₂Te (−2 °C) tăng theo tương tác van der Waals; H₂O (+100 °C) vọt hẳn lên nhờ mạng lưới liên kết Hydrogen.',
  },
  {
    id: 'mix_4',
    level: 'mixed',
    type: 'sort',
    metric: 't°s',
    tag: 'Mức 4 · Hỗn hợp (Cùng M ≈ 16–20)',
    prompt: 'Bốn phân tử sau có phân tử khối gần bằng nhau (M = 16–20). Xếp theo chiều NHIỆT ĐỘ SÔI TĂNG DẦN:',
    pool: [
      { formula: 'H₂O', M: '18', sub: 'M = 18', value: '+100,0 °C', force: 'Tối đa 4 LK H / phân tử' },
      { formula: 'CH₄', M: '16', sub: 'M = 16', value: '−161,6 °C', force: 'Không phân cực · Chỉ có vdW' },
      { formula: 'HF', M: '20', sub: 'M = 20', value: '+19,5 °C', force: '1 H linh động · χ_F = 3,98' },
      { formula: 'NH₃', M: '17', sub: 'M = 17', value: '−33,4 °C', force: '1 cặp e tự do · χ_N = 3,04' },
    ],
    correctOrder: ['CH₄', 'NH₃', 'HF', 'H₂O'],
    stepByStepHint: [
      'Bước 1: CH₄ không có liên kết Hydrogen nên thấp nhất (−161,6 °C).',
      'Bước 2: So sánh 3 chất có LK H → H₂O (4 LK H) > HF (F âm điện lớn nhất) > NH₃.',
    ],
    coreExplanation: 'CH₄ (−161,6 °C) ≪ NH₃ (−33,4 °C) < HF (+19,5 °C) < H₂O (+100 °C) minh họa trọn vẹn Bước 1 và Bước 2.',
  },
  {
    id: 'mix_5',
    level: 'mixed',
    type: 'sort',
    metric: 't°s',
    tag: 'Mức 4 · Bẫy hữu cơ cùng M ≈ 44–46 (O gắn C vs O–H)',
    prompt: 'Bốn chất hữu cơ sau đều có M ≈ 44–46. Hãy xếp theo chiều NHIỆT ĐỘ SÔI TĂNG DẦN:',
    pool: [
      { formula: 'C₂H₅OH', M: '46', sub: 'Ethanol · M = 46', value: '+78,3 °C', force: 'Có nhóm –OH → Liên kết Hydrogen' },
      { formula: 'C₃H₈', M: '44', sub: 'Propane · M = 44', value: '−42,0 °C', force: 'Hydrocarbon không phân cực (vdW)' },
      { formula: 'CH₃CHO', M: '44', sub: 'Aldehyde · M = 44', value: '+20,2 °C', force: 'Nhóm C=O phân cực mạnh, không LK H' },
      { formula: 'CH₃OCH₃', M: '46', sub: 'Ether · M = 46', value: '−24,0 °C', force: 'Phân cực yếu (C–O–C), không LK H' },
    ],
    correctOrder: ['C₃H₈', 'CH₃OCH₃', 'CH₃CHO', 'C₂H₅OH'],
    stepByStepHint: [
      'Bước 1: Chỉ C₂H₅OH có H gắn trực tiếp O (–OH) tạo LK Hydrogen nên sôi cao nhất (+78,3 °C).',
      'Bước 4 (M ≈ 44–46, đều không LK H): Không cực C₃H₈ < Phân cực yếu ether CH₃OCH₃ < Phân cực mạnh nhóm C=O của CH₃CHO.',
    ],
    coreExplanation: 'Cùng M ≈ 44–46: C₃H₈ (−42 °C, không cực) < CH₃OCH₃ (−24 °C, phân cực yếu) < CH₃CHO (+20,2 °C, nhóm C=O phân cực mạnh) < C₂H₅OH (+78,3 °C, có LK Hydrogen).',
  },
  {
    id: 'mix_6',
    level: 'mixed',
    type: 'sort',
    metric: 't°s',
    tag: 'Mức 4 · Vận dụng M ≈ 100 (Alkane · Ketone · Alcohol)',
    prompt: 'Ba chất sau có phân tử khối xấp xỉ 100: Heptane (C₇H₁₆), 2-hexanone (C₆H₁₂O) và 1-hexanol (C₆H₁₃OH). Xếp theo chiều NHIỆT ĐỘ SÔI TĂNG DẦN:',
    pool: [
      { formula: '1-hexanol', M: '102', sub: 'C₆H₁₃OH · M = 102', value: '+156,0 °C', force: 'Có nhóm –OH → Liên kết Hydrogen' },
      { formula: 'Heptane', M: '100', sub: 'C₇H₁₆ · M = 100', value: '+98,0 °C', force: 'Không phân cực → chỉ có vdW' },
      { formula: '2-hexanone', M: '100', sub: 'C₆H₁₂O · M = 100', value: '+128,0 °C', force: 'Có nhóm C=O phân cực, không LK H' },
    ],
    correctOrder: ['Heptane', '2-hexanone', '1-hexanol'],
    stepByStepHint: [
      'Ba chất có M ≈ 100 nên lực lưỡng cực tạm thời gần tương đương.',
      'Phân loại theo lực trội: Không cực (Heptane) < Phân cực không LK H (2-hexanone có C=O) < Có LK Hydrogen (1-hexanol có –OH).',
    ],
    coreExplanation: 'Với M ≈ 100, thứ tự luôn là: Không phân cực Heptane (98 °C) < Phân cực C=O 2-hexanone (128 °C) < Có LK Hydrogen 1-hexanol (156 °C).',
  },
  {
    id: 'mix_7',
    level: 'mixed',
    type: 'sort',
    metric: 't°nc',
    tag: 'Mức 4 · Tổng hợp toàn Chương 3 (5 chất · t°nc)',
    prompt: 'Sắp xếp 5 chất đại diện từ vdW → LK Hydrogen → Ion (1:1, 2:1, 2:2) theo chiều NHIỆT ĐỘ NÓNG CHẢY TĂNG DẦN:',
    pool: [
      { formula: 'NaCl', M: '58,5', sub: 'M = 58,5', value: '+801 °C', force: 'Liên kết Ion 1:1 (|q₁·q₂| = 1)' },
      { formula: 'MgO', M: '40', sub: 'M = 40', value: '+2852 °C', force: 'Liên kết Ion 2:2 (|q₁·q₂| = 4)' },
      { formula: 'CH₄', M: '16', sub: 'M = 16', value: '−182 °C', force: 'Tinh thể phân tử · chỉ cắt lực vdW' },
      { formula: 'MgF₂', M: '62', sub: 'M = 62', value: '+1263 °C', force: 'Liên kết Ion 2:1 (|q₁·q₂| = 2)' },
      { formula: 'H₂O', M: '18', sub: 'M = 18', value: '0 °C', force: 'Tinh thể phân tử · cắt LK Hydrogen' },
    ],
    correctOrder: ['CH₄', 'H₂O', 'NaCl', 'MgF₂', 'MgO'],
    stepByStepHint: [
      'Thang lực tăng dần: van der Waals (CH₄) < Liên kết Hydrogen (H₂O) ≪ Liên kết Ion (NaCl, MgF₂, MgO).',
      'Trong nhóm Ion, xếp theo tích điện tích |q₁·q₂|: NaCl (1) < MgF₂ (2) < MgO (4).',
    ],
    coreExplanation: 'Thứ tự phản ánh trọn vẹn thang độ bền Chương 3: CH₄ (−182 °C) < H₂O (0 °C) ≪ NaCl (801 °C) < MgF₂ (1263 °C) < MgO (2852 °C).',
  },
  {
    id: 'mix_8',
    level: 'mixed',
    type: 'mcq',
    metric: 'Độ tan',
    tag: 'Mức 4 · Độ tan ("Giống nhau hòa tan nhau" · SO₂ vs CO₂)',
    prompt: 'Ở 25 °C, độ tan của SO₂ trong nước (94 g/L) gấp hơn 60 lần CO₂ (1,45 g/L), còn dầu hỏa/benzene hầu như không tan trong nước. Giải thích nào ĐÚNG?',
    options: [
      'Nước là dung môi phân cực mạnh nên hòa tan tốt phân tử phân cực SO₂ (dạng góc); còn CO₂ (dạng thẳng) và dầu hỏa/benzene là phân tử không phân cực nên tan kém',
      'Vì CO₂ là hợp chất ion còn SO₂ là hợp chất cộng hóa trị không phân cực',
      'Vì dầu hỏa phân cực mạnh hơn nước nên đẩy nước ra ngoài',
      'Vì CO₂ tạo được nhiều liên kết Hydrogen hơn SO₂',
    ],
    ans: 0,
    evidence: [
      { formula: 'SO₂ (dạng góc)', M: '64', value: 'Tan 94 g/L', force: 'Phân tử phân cực → tan rất tốt trong nước phân cực' },
      { formula: 'CO₂ (dạng thẳng)', M: '44', value: 'Tan 1,45 g/L', force: 'Phân tử không phân cực → tan kém (tăng khi ướp lạnh)' },
      { formula: 'Dầu hỏa / C₆H₆', M: 'Hydrocarbon', value: 'Không tan / H₂O', force: 'Không phân cực → chỉ tan trong CCl₄, hexane' },
      { formula: 'NH₃ / C₂H₅OH / NaCl', M: '17 / 46 / 58,5', value: 'Tan cực tốt', force: 'Tạo LK Hydrogen với nước hoặc là hợp chất ion' },
    ],
    stepByStepHint: [
      'Áp dụng quy tắc "Giống nhau hòa tan nhau": dung môi phân cực (H₂O) hòa tan tốt chất ion, chất tạo LK Hydrogen và phân tử phân cực.',
      'Nhớ lại hình học: CO₂ thẳng (không cực) vs SO₂ góc (phân cực).',
    ],
    coreExplanation: 'Độ tan là ứng dụng quan trọng của tính phân cực phân tử: SO₂ phân cực tan tốt trong H₂O; CO₂, O₂, benzene, dầu hỏa không phân cực nên tan rất kém trong nước.',
  },
  {
    id: 'mix_9',
    level: 'mixed',
    type: 'mcq',
    metric: 'Thực tế',
    tag: 'Mức 4 · Ứng dụng thực tế & Bản chất đun sôi',
    prompt: 'Phát biểu nào sau đây SAI khi giải thích các hiện tượng thực tế bằng liên kết hóa học và lực liên phân tử?',
    options: [
      'Khi đun sôi nước ở 100 °C, nhiệt lượng chủ yếu dùng để cắt đứt liên kết cộng hóa trị O–H bên trong mỗi phân tử H₂O',
      'Không nên ướp lon bia/nước ngọt trong ngăn đá vì nước đông đặc tạo tinh thể tứ diện rỗng (4 LK H) làm nở thể tích gây biến dạng/nổ lon',
      'Con nhện nước đứng trên mặt nước nhờ sức căng bề mặt từ mạng LK Hydrogen; còn con tắc kè bám lên mặt kính trơn nhờ tương tác van der Waals',
      'Khi làm lạnh, nước tạo bông tuyết hình lục giác và nổi trên mặt nước lỏng nhờ liên kết Hydrogen',
    ],
    ans: 0,
    evidence: [
      { formula: 'LK nội phân tử (O–H)', M: 'Bên trong', value: 'E_b ≈ 464 kJ/mol', force: '"Xương khớp" — KHÔNG đứt khi sôi ở 100 °C' },
      { formula: 'LK Hydrogen (H···O)', M: 'Liên phân tử', value: '~20 kJ/mol', force: 'Bị cắt khi sôi; tạo cấu trúc tứ diện rỗng của nước đá & sức căng bề mặt' },
      { formula: 'Tương tác vdW', M: 'Liên phân tử', value: '1–10 kJ/mol', force: 'Giúp bàn chân tắc kè (hàng triệu lông siêu nhỏ) bám chặt mặt kính' },
    ],
    stepByStepHint: [
      'Sôi ở 100 °C là biến đổi vật lí — phân tử H₂O vẫn nguyên vẹn, chỉ tách rời nhau ra thành hơi nước.',
      'Kiểm tra lại cả 3 hiện tượng kinh điển trong SGK/SBT: lon bia ngăn đá (nước đá nở thể tích), nhện nước (LK H), tắc kè (vdW).',
    ],
    coreExplanation: 'Liên kết CHT O–H (~464 kJ/mol) bền gấp hơn 20 lần liên kết Hydrogen (~20 kJ/mol). Đun sôi nước ở 100 °C chỉ cắt đứt liên kết Hydrogen giữa các phân tử H₂O.',
  },
];

export default function BondComparisonPanel({
  subTab: controlledSubTab,
  onSubTabChange,
  onScore,
  soundEnabled = true,
  teacherMode = false,
}) {
  const [internalSubTab, setInternalSubTab] = useState('types');
  const subTab = controlledSubTab ?? internalSubTab;
  const setSubTab = (next) => {
    setInternalSubTab(next);
    if (onSubTabChange) onSubTabChange(next);
  };

  const [seriesKey, setSeriesKey] = useState('hx');
  const [activeMp, setActiveMp] = useState('MgO');

  // State cho Tab 4: Bài tập phân mức
  const [levelFilter, setLevelFilter] = useState('all'); // 'all' | 'ion' | 'vdw' | 'hbond' | 'mixed'
  const [qIdx, setQIdx] = useState(0);
  const [sortOrder, setSortOrder] = useState([]);
  const [mcqChoice, setMcqChoice] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [showHint, setShowHint] = useState(false);
  const [showProof, setShowProof] = useState(false);
  const [solvedIds, setSolvedIds] = useState(() => new Set());

  const series = BOILING_SERIES[seriesKey];
  const selectedMpObj = MELTING_COMPARE.find(x => x.formula === activeMp) || MELTING_COMPARE[0];

  const filteredQuestions = levelFilter === 'all'
    ? PRACTICE_QUESTIONS
    : PRACTICE_QUESTIONS.filter(q => q.level === levelFilter);
  const safeQIdx = Math.min(qIdx, Math.max(0, filteredQuestions.length - 1));
  const currentQ = filteredQuestions[safeQIdx];
  const activeLevelMeta = PRACTICE_LEVELS.find(l => l.id === levelFilter) || PRACTICE_LEVELS[0];

  const bpToY = (val) => {
    const ratio = (val - series.minVal) / (series.maxVal - series.minVal);
    return 185 - ratio * 155;
  };

  const resetQuestionState = () => {
    setSortOrder([]);
    setMcqChoice(null);
    setFeedback(null);
    setShowHint(false);
    setShowProof(false);
  };

  const handleLevelChange = (lvl) => {
    setLevelFilter(lvl);
    setQIdx(0);
    resetQuestionState();
    playSound('click', soundEnabled);
  };

  const switchQuestion = (idx) => {
    setQIdx(idx);
    resetQuestionState();
    playSound('click', soundEnabled);
  };

  const handleSortPick = (formula) => {
    if (sortOrder.includes(formula)) return;
    setSortOrder(prev => [...prev, formula]);
    setFeedback(null);
    playSound('click', soundEnabled);
  };

  const handleSortRemove = (formula) => {
    setSortOrder(prev => prev.filter(x => x !== formula));
    setFeedback(null);
    playSound('click', soundEnabled);
  };

  const getMetricLabel = (metric) => {
    if (metric === 't°nc') return 'Nhiệt độ nóng chảy (t°nc)';
    if (metric === 't°s') return 'Nhiệt độ sôi (t°s)';
    if (metric === 'E_b') return 'Năng lượng liên kết CHT (E_b)';
    if (metric === 'Phân cực') return 'Phân tử phân cực vs Không cực';
    if (metric === 'Độ tan') return 'Độ tan & Phân cực';
    return 'Ứng dụng thực tế';
  };

  const handleCheckPractice = () => {
    if (!currentQ) return;
    let isCorrect = false;

    if (currentQ.type === 'sort') {
      if (sortOrder.length !== currentQ.correctOrder.length) {
        playSound('wrong', soundEnabled);
        setFeedback({ ok: false, msg: `Hãy chọn đủ cả ${currentQ.correctOrder.length} chất vào thứ tự trước khi kiểm tra!` });
        return;
      }
      isCorrect = currentQ.correctOrder.every((val, i) => sortOrder[i] === val);
    } else {
      if (mcqChoice === null) {
        playSound('wrong', soundEnabled);
        setFeedback({ ok: false, msg: 'Hãy chọn 1 đáp án trước khi kiểm tra!' });
        return;
      }
      isCorrect = mcqChoice === currentQ.ans;
    }

    if (isCorrect) {
      playSound('correct', soundEnabled);
      const alreadySolved = solvedIds.has(currentQ.id);
      if (!alreadySolved) {
        setSolvedIds(prev => new Set(prev).add(currentQ.id));
        if (onScore) onScore(15, true);
      }
      setShowProof(true);
      setFeedback({
        ok: true,
        msg: alreadySolved
          ? `Chính xác! Xem bảng số liệu ${currentQ.metric} minh chứng bên dưới.`
          : `Chính xác! (+15 điểm) Xem bảng số liệu ${currentQ.metric} minh chứng bên dưới.`,
      });
    } else {
      playSound('wrong', soundEnabled);
      if (onScore) onScore(0, false);
      setFeedback({
        ok: false,
        msg: currentQ.type === 'sort'
          ? 'Thứ tự chưa chính xác! Bạn có thể xếp lại, xem Gợi ý hoặc bấm "Xem đáp án & Minh chứng" để đối chiếu số liệu thực tế.'
          : 'Chưa đúng! Hãy thử chọn lại, xem Gợi ý hoặc bấm "Xem đáp án & Minh chứng".',
      });
    }
  };

  const getEvidenceRows = (q) => {
    if (!q) return [];
    if (q.type === 'sort') {
      return q.correctOrder.map((formula, idx) => {
        const obj = q.pool.find(p => p.formula === formula);
        return {
          rank: idx + 1,
          formula,
          M: obj?.M || '—',
          value: obj?.value || '—',
          force: obj?.force || '',
        };
      });
    }
    return (q.evidence || []).map((ev, idx) => ({
      rank: idx + 1,
      formula: ev.formula,
      M: ev.M,
      value: ev.value,
      force: ev.force,
    }));
  };

  return (
    <div className="space-y-4">
      {/* Thanh chuyển 3 tab Lý thuyết + 1 tab Bài tập */}
      <div className="bg-white rounded-2xl p-2.5 border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'types', label: '1. Nền tảng & 4 loại Liên kết', icon: Sparkles, isPractice: false },
            { id: 'mgo', label: '2. t°nc: Ion & 4 loại lực', icon: Flame, isPractice: false },
            { id: 'boiling', label: '3. Biểu đồ t°s & Quy trình 4 bước', icon: Layers, isPractice: false },
            { id: 'practice', label: `4. Bài tập (${solvedIds.size}/${PRACTICE_QUESTIONS.length})`, icon: Zap, isPractice: true },
          ].map(t => {
            const Icon = t.icon;
            const active = subTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => { setSubTab(t.id); playSound('click', soundEnabled); }}
                className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold flex items-center gap-1.5 cursor-pointer transition ${
                  active
                    ? t.isPractice
                      ? 'bg-[#E84A27] text-white shadow-xs'
                      : 'bg-[#1B263B] text-white shadow-xs'
                    : t.isPractice
                    ? 'bg-orange-50 text-[#E84A27] border border-orange-200 hover:bg-orange-100'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: NỀN TẢNG CH. 2 → CH. 3 & MINH HỌA 4 LOẠI LIÊN KẾT */}
      {subTab === 'types' && (
        <div className="space-y-4">
          {/* Chìa khóa Chương 2 -> Chương 3 */}
          <div className="bg-white rounded-2xl p-4 border-2 border-indigo-200 shadow-xs space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="px-2.5 py-1 rounded-lg bg-indigo-100 text-indigo-900 text-xs font-black uppercase">
                Chìa khóa Chương 2 → Chương 3: Độ âm điện (χ) &amp; Bán kính nguyên tử
              </span>
              <span className="text-[11px] font-extrabold text-[#E84A27]">
                Đun sôi chất phân tử chỉ cắt "cái nắm tay" (lực liên phân tử), KHÔNG phá "xương khớp" (lực nội phân tử)!
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 text-xs">
              <div className="lg:col-span-7 bg-indigo-50/70 border border-indigo-100 rounded-xl p-3 space-y-1.5">
                <div className="font-extrabold text-indigo-950">1. Độ âm điện (χ) — Sức kéo electron (tạo cực δ⁻ / δ⁺):</div>
                <div className="flex flex-wrap items-center gap-1 font-extrabold text-[11px]">
                  {[
                    ['F', '3,98', 'bg-teal-600 text-white'],
                    ['O', '3,44', 'bg-red-600 text-white'],
                    ['Cl', '3,16', 'bg-green-600 text-white'],
                    ['N', '3,04', 'bg-blue-600 text-white'],
                    ['S', '2,58', 'bg-amber-600 text-white'],
                    ['C', '2,55', 'bg-slate-600 text-white'],
                    ['H', '2,20', 'bg-slate-500 text-white'],
                  ].map(([sym, val, cls], idx, arr) => (
                    <React.Fragment key={sym}>
                      <span className={`px-2 py-0.5 rounded-md ${cls}`}>{sym} ({val})</span>
                      {idx < arr.length - 1 && <span className="text-slate-400">&gt;</span>}
                    </React.Fragment>
                  ))}
                </div>
                <p className="text-slate-700 leading-relaxed">
                  Chênh lệch Δχ tạo liên kết ion (Δχ ≥ 1,7), CHT phân cực (0,4 ≤ Δχ &lt; 1,7) và biến H gắn F/O/N thành đầu <b>H(δ⁺) linh động</b>.
                </p>
              </div>

              <div className="lg:col-span-5 bg-amber-50/80 border border-amber-200 rounded-xl p-3 space-y-1">
                <div className="font-extrabold text-amber-950">2. Bán kính nguyên tử — Bẫy Cl (3,16) vs N (3,04):</div>
                <p className="text-slate-700 leading-relaxed">
                  Bán kính càng nhỏ → mật độ điện tích càng tập trung. Dù <b>χ(Cl) &gt; χ(N)</b>, nhưng <b>Cl ở chu kì 3</b> (bán kính lớn) làm điện tích âm bị loãng → <b>không tạo được liên kết Hydrogen</b> như F, O, N (chu kì 2).
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* 1. Liên kết ION */}
            <div className="bg-white rounded-2xl p-4 border-2 border-violet-200 shadow-xs space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="px-2.5 py-1 rounded-lg bg-violet-100 text-violet-900 text-xs font-black">1. LIÊN KẾT ION (Mạng tinh thể)</span>
                <span className="text-[11px] font-bold text-slate-500">Δχ ≥ 1,7 · Kim loại + Phi kim</span>
              </div>
              <svg viewBox="0 0 320 115" className="w-full h-auto bg-violet-50/40 rounded-xl border border-violet-100">
                <circle cx="60" cy="58" r="22" fill="#EDE9FE" stroke="#7C3AED" strokeWidth="2.2" />
                <text x="60" y="63" textAnchor="middle" fontSize="14" fontWeight="900" fill="#5B21B6">Na</text>
                <circle cx="150" cy="58" r="24" fill="#DCFCE7" stroke="#16A34A" strokeWidth="2.2" />
                <text x="150" y="63" textAnchor="middle" fontSize="14" fontWeight="900" fill="#166534">Cl</text>
                <path d="M 78 36 Q 105 12 132 34" fill="none" stroke="#E84A27" strokeWidth="2.5" markerEnd="url(#arr-demo)" />
                <text x="105" y="18" textAnchor="middle" fontSize="10" fontWeight="800" fill="#E84A27">Nhường hẳn 1e</text>
                <text x="195" y="63" textAnchor="middle" fontSize="16" fontWeight="900" fill="#64748B">→</text>
                <g transform="translate(220, 26)">
                  {[[18, 16, 'Na⁺', '#7C3AED'], [56, 16, 'Cl⁻', '#16A34A'], [18, 52, 'Cl⁻', '#16A34A'], [56, 52, 'Na⁺', '#7C3AED']].map(([x, y, lbl, col], idx) => (
                    <g key={idx}>
                      <circle cx={x} cy={y} r="15" fill={col} />
                      <text x={x} y={y + 4} textAnchor="middle" fontSize="10" fontWeight="800" fill="#fff">{lbl}</text>
                    </g>
                  ))}
                </g>
                <defs>
                  <marker id="arr-demo" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#E84A27" />
                  </marker>
                </defs>
              </svg>
              <p className="text-xs text-slate-700 leading-relaxed">
                <b>Bản chất ("Cho–nhận đứt đoạn"):</b> Nhường/nhận hẳn electron tạo ion trái dấu hút nhau cực chặt trong <b>mạng tinh thể ion</b> (NaCl, CaF₂, K₂O, MgO).
                <br /><b>Tính chất:</b> Rắn, cứng nhưng giòn; <b>t°nc &amp; t°s rất cao</b> (xét |q₁·q₂| và bán kính ion, KHÔNG xét M); chỉ dẫn điện khi nóng chảy/tan trong nước.
              </p>
            </div>

            {/* 2. Liên kết CỘNG HÓA TRỊ */}
            <div className="bg-white rounded-2xl p-4 border-2 border-amber-200 shadow-xs space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-900 text-xs font-black">2. LIÊN KẾT CHT (Nội phân tử)</span>
                <span className="text-[11px] font-bold text-slate-500">Δχ &lt; 1,7 · Phi kim + Phi kim</span>
              </div>
              <svg viewBox="0 0 320 115" className="w-full h-auto bg-amber-50/40 rounded-xl border border-amber-100">
                <text x="80" y="20" textAnchor="middle" fontSize="10" fontWeight="800" fill="#166534">Không cực (0 ≤ Δχ &lt; 0,4)</text>
                <circle cx="52" cy="58" r="22" fill="#DCFCE7" fillOpacity="0.65" stroke="#16A34A" strokeWidth="2" />
                <circle cx="108" cy="58" r="22" fill="#DCFCE7" fillOpacity="0.65" stroke="#16A34A" strokeWidth="2" />
                <text x="44" y="62" textAnchor="middle" fontSize="12" fontWeight="800" fill="#166534">Cl</text>
                <text x="116" y="62" textAnchor="middle" fontSize="12" fontWeight="800" fill="#166534">Cl</text>
                <circle cx="80" cy="53" r="3.2" fill="#16A34A" /><circle cx="80" cy="63" r="3.2" fill="#16A34A" />
                <text x="80" y="98" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#64748B">Cặp e nằm chính giữa</text>

                <line x1="160" y1="14" x2="160" y2="104" stroke="#E2E8F0" strokeWidth="1.5" strokeDasharray="4 3" />

                <text x="240" y="20" textAnchor="middle" fontSize="10" fontWeight="800" fill="#B45309">Có cực (0,4 ≤ Δχ &lt; 1,7)</text>
                <circle cx="212" cy="58" r="18" fill="#F1F5F9" stroke="#64748B" strokeWidth="2" />
                <circle cx="268" cy="58" r="24" fill="#DCFCE7" fillOpacity="0.7" stroke="#16A34A" strokeWidth="2" />
                <text x="206" y="62" textAnchor="middle" fontSize="12" fontWeight="800" fill="#334155">H</text>
                <text x="275" y="62" textAnchor="middle" fontSize="12" fontWeight="800" fill="#166534">Cl</text>
                <text x="204" y="36" textAnchor="middle" fontSize="10" fontWeight="800" fill="#2563EB">δ+</text>
                <text x="276" y="36" textAnchor="middle" fontSize="10" fontWeight="800" fill="#DC2626">δ−</text>
                <circle cx="246" cy="53" r="3.2" fill="#E84A27" /><circle cx="246" cy="63" r="3.2" fill="#E84A27" />
                <text x="240" y="98" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#64748B">Cặp e lệch về phía Cl</text>
              </svg>
              <p className="text-xs text-slate-700 leading-relaxed">
                <b>Áp dụng vào đâu?</b> Độ bền LK CHT (<b>E_b</b>) quyết định <b>tính trơ / nhiệt phân hủy</b> (N≡N 945 &gt; Cl–Cl 243 kJ/mol), <b>KHÔNG</b> quyết định t°s!
                <br /><b>Chú ý đối xứng:</b> CO₂, BF₃, CCl₄ có <b>LK CHT phân cực</b> nhưng cấu trúc đối xứng nên <b>toàn bộ phân tử KHÔNG phân cực</b>.
              </p>
            </div>

            {/* 3. Liên kết HYDROGEN */}
            <div className="bg-white rounded-2xl p-4 border-2 border-sky-200 shadow-xs space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="px-2.5 py-1 rounded-lg bg-sky-100 text-sky-900 text-xs font-black">3. LIÊN KẾT HYDROGEN (Liên phân tử)</span>
                <span className="text-[11px] font-bold text-slate-500">H(δ⁺) gắn F, O, N ··· F, O, N</span>
              </div>
              <svg viewBox="0 0 320 115" className="w-full h-auto bg-sky-50/40 rounded-xl border border-sky-100">
                <line x1="65" y1="62" x2="35" y2="85" stroke="#1B263B" strokeWidth="3" />
                <line x1="65" y1="62" x2="108" y2="62" stroke="#1B263B" strokeWidth="3" />
                <circle cx="65" cy="62" r="15" fill="#FEE2E2" stroke="#DC2626" strokeWidth="2" />
                <text x="65" y="66" textAnchor="middle" fontSize="12" fontWeight="900" fill="#DC2626">O</text>
                <text x="65" y="42" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#DC2626">δ−</text>
                <circle cx="35" cy="85" r="11" fill="#F1F5F9" stroke="#64748B" strokeWidth="1.8" />
                <text x="35" y="89" textAnchor="middle" fontSize="10" fontWeight="800" fill="#334155">H</text>
                <circle cx="108" cy="62" r="11" fill="#F1F5F9" stroke="#64748B" strokeWidth="1.8" />
                <text x="108" y="66" textAnchor="middle" fontSize="10" fontWeight="800" fill="#334155">H</text>
                <text x="108" y="46" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#2563EB">δ+</text>

                <line x1="122" y1="62" x2="188" y2="62" stroke="#0284C7" strokeWidth="3.5" strokeDasharray="5 5" />
                <text x="155" y="48" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#0284C7">LK Hydrogen</text>
                <text x="155" y="82" textAnchor="middle" fontSize="9" fontWeight="700" fill="#0369A1">Hút tĩnh điện yếu</text>

                <line x1="210" y1="62" x2="245" y2="38" stroke="#1B263B" strokeWidth="3" />
                <line x1="210" y1="62" x2="250" y2="82" stroke="#1B263B" strokeWidth="3" />
                <circle cx="210" cy="62" r="15" fill="#FEE2E2" stroke="#DC2626" strokeWidth="2" />
                <text x="210" y="66" textAnchor="middle" fontSize="12" fontWeight="900" fill="#DC2626">O</text>
                <circle cx="192" cy="57" r="2.6" fill="#DC2626" /><circle cx="192" cy="67" r="2.6" fill="#DC2626" />
                <text x="210" y="42" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#DC2626">δ−</text>
                <circle cx="245" cy="38" r="11" fill="#F1F5F9" stroke="#64748B" strokeWidth="1.8" />
                <text x="245" y="42" textAnchor="middle" fontSize="10" fontWeight="800" fill="#334155">H</text>
                <circle cx="250" cy="82" r="11" fill="#F1F5F9" stroke="#64748B" strokeWidth="1.8" />
                <text x="250" y="86" textAnchor="middle" fontSize="10" fontWeight="800" fill="#334155">H</text>
              </svg>
              <p className="text-xs text-slate-700 leading-relaxed">
                <b>Điều kiện kép:</b> Có <b>H gắn trực tiếp F, O, N</b> (H thành δ⁺ linh động) <b>VÀ</b> nguyên tử F, O, N khác còn cặp e tự do.
                <br /><b className="text-red-700">Cảnh báo bẫy:</b> CH₃F, CH₃OCH₃, CH₃CHO có F/O nhưng H gắn vào C ("H chết") → <b>KHÔNG tự tạo LK Hydrogen!</b>
              </p>
            </div>

            {/* 4. Tương tác VAN DER WAALS */}
            <div className="bg-white rounded-2xl p-4 border-2 border-slate-200 shadow-xs space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="px-2.5 py-1 rounded-lg bg-slate-200 text-slate-900 text-xs font-black">4. TƯƠNG TÁC VAN DER WAALS (vdW)</span>
                <span className="text-[11px] font-bold text-slate-500">Mọi phân tử · M, số e &amp; tiếp xúc</span>
              </div>
              <svg viewBox="0 0 320 115" className="w-full h-auto bg-slate-50 rounded-xl border border-slate-200">
                <ellipse cx="82" cy="58" rx="46" ry="26" fill="#E0E7FF" stroke="#6366F1" strokeWidth="2" />
                <text x="58" y="63" textAnchor="middle" fontSize="12" fontWeight="900" fill="#2563EB">δ+</text>
                <text x="106" y="63" textAnchor="middle" fontSize="12" fontWeight="900" fill="#DC2626">δ−</text>
                <text x="82" y="100" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#475569">Lưỡng cực tạm thời</text>

                <line x1="132" y1="58" x2="188" y2="58" stroke="#64748B" strokeWidth="2.5" strokeDasharray="3 4" />
                <text x="160" y="46" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#475569">Lực vdW</text>

                <ellipse cx="238" cy="58" rx="46" ry="26" fill="#E0E7FF" stroke="#6366F1" strokeWidth="2" />
                <text x="214" y="63" textAnchor="middle" fontSize="12" fontWeight="900" fill="#2563EB">δ+</text>
                <text x="262" y="63" textAnchor="middle" fontSize="12" fontWeight="900" fill="#DC2626">δ−</text>
                <text x="238" y="100" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#475569">Lưỡng cực cảm ứng</text>
              </svg>
              <p className="text-xs text-slate-700 leading-relaxed">
                <b>Gồm 2 thành phần:</b> (1) <b>Lưỡng cực tạm thời/cảm ứng</b> do đám mây e xô lệch (có ở mọi phân tử, tăng mạnh theo <b>M &amp; số e</b>); (2) <b>Lưỡng cực vĩnh viễn</b> (tăng thêm ở <b>phân tử phân cực</b> — chỉ thắng khi M ngang nhau!).
              </p>
            </div>
          </div>

          {/* Tóm tắt rạch ròi: Khi nào dùng Lực nội phân tử vs Liên phân tử vs Độ tan */}
          <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-3 space-y-1">
              <div className="font-black text-amber-900 uppercase">1. Khi hỏi Độ bền / Nhiệt phân hủy</div>
              <p className="text-slate-700 leading-relaxed">
                Xét <b>Liên kết CHT nội phân tử (E_b)</b>: Bậc liên kết càng lớn, độ dài càng ngắn → càng bền (<b>N₂</b> trơ hơn Cl₂; <b>HF &gt; HCl &gt; HBr &gt; HI</b>).
              </p>
            </div>
            <div className="bg-sky-50/70 border border-sky-200 rounded-xl p-3 space-y-1">
              <div className="font-black text-sky-900 uppercase">2. Khi hỏi t°s / t°nc chất phân tử</div>
              <p className="text-slate-700 leading-relaxed">
                Chỉ cắt <b>Lực liên phân tử</b>: LK Hydrogen &gt; vdW. Tính phân cực của phân tử chỉ quyết định khi <b>M xấp xỉ nhau</b>; M chênh lớn thì <b>số e áp đảo</b>!
              </p>
            </div>
            <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-3 space-y-1">
              <div className="font-black text-emerald-900 uppercase">3. Khi hỏi Độ tan trong nước</div>
              <p className="text-slate-700 leading-relaxed">
                "Giống nhau hòa tan nhau": Nước phân cực tan tốt <b>chất ion</b>, <b>chất tạo LK H</b> và <b>phân tử phân cực</b> (SO₂ ≫ CO₂; dầu hỏa không tan).
              </p>
            </div>
          </div>

          <div className="bg-[#1B263B] text-white rounded-2xl p-4 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-extrabold text-amber-300 uppercase">Thứ tự độ bền tương tác:</span>
            <div className="flex flex-wrap items-center gap-1.5 font-extrabold">
              <span className="bg-slate-600 px-2.5 py-1 rounded-lg">van der Waals (1–10 kJ/mol)</span>
              <span>&lt;</span>
              <span className="bg-sky-600 px-2.5 py-1 rounded-lg">Liên kết Hydrogen (10–40 kJ/mol)</span>
              <span>≪</span>
              <span className="bg-amber-600 px-2.5 py-1 rounded-lg">Cộng hóa trị (150–950 kJ/mol)</span>
              <span>≤</span>
              <span className="bg-violet-600 px-2.5 py-1 rounded-lg">Liên kết Ion (600–4000 kJ/mol)</span>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: SO SÁNH NHIỆT ĐỘ NÓNG CHẢY MgO vs MgF2 vs NaCl & BÁN KÍNH ION */}
      {subTab === 'mgo' && (
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base sm:text-lg font-black text-[#1B263B]">Vì sao MgO (M=40) nóng chảy ở 2852 °C, gấp hơn đôi MgF₂ (M=62, 1263 °C) và gấp 3,5 lần NaCl (801 °C)?</h3>
              <p className="text-xs text-slate-500 mt-0.5">Bấm vào từng thanh chất bên dưới để xem giải thích lực hút tĩnh điện Coulomb (F ∝ |q₁ · q₂| / r²).</p>
            </div>
            <div className="px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-xs font-extrabold text-amber-900">
              Quy tắc vàng Ion: |q₁ · q₂| càng lớn, bán kính ion r càng nhỏ → t°nc càng cao (KHÔNG xét M)!
            </div>
          </div>

          <div className="space-y-2.5">
            {MELTING_COMPARE.map(item => {
              const isSel = activeMp === item.formula;
              return (
                <button
                  key={item.formula}
                  onClick={() => setActiveMp(item.formula)}
                  className={`w-full text-left p-3 rounded-2xl border-2 transition cursor-pointer ${
                    isSel ? 'bg-slate-50 border-[#1B263B] shadow-xs' : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-base font-black text-[#1B263B] min-w-[54px]">{item.formula}</span>
                      <span className="text-[11px] font-extrabold px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-800 border border-indigo-100">
                        M = {item.M}
                      </span>
                      <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">{item.type}</span>
                      <span className="hidden sm:inline text-xs font-semibold text-slate-500">{item.ions}</span>
                    </div>
                    <div className="text-sm font-black tabular-nums" style={{ color: item.color }}>
                      t°nc = {item.mp} °C <span className="text-xs font-semibold text-slate-400">· t°s = {item.bp} °C</span>
                    </div>
                  </div>
                  <div className="w-full h-3.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{ width: `${item.barPct}%`, backgroundColor: item.color }}
                    />
                  </div>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-6 bg-[#1B263B] text-white rounded-2xl p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-lg font-black text-amber-300">{selectedMpObj.formula} (M = {selectedMpObj.M}) — {selectedMpObj.ions}</span>
                <span className="text-xs font-extrabold bg-white/15 px-2.5 py-1 rounded-lg shrink-0">{selectedMpObj.qProd}</span>
              </div>
              <div className="text-xs text-slate-300 font-semibold">{selectedMpObj.ratio}</div>
              <p className="text-sm text-slate-100 leading-relaxed pt-1">{selectedMpObj.note}</p>
            </div>

            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-800">
              <div className="bg-pink-50/70 border border-pink-200 rounded-2xl p-3.5 space-y-1.5">
                <div className="font-black text-pink-900 uppercase">So sánh Điện tích: MgO vs MgF₂</div>
                <ul className="space-y-1 list-disc list-inside leading-relaxed">
                  <li>O²⁻ (2−) cho tích điện tích <b>2×2 = 4</b>, gấp đôi F⁻ (<b>2×1 = 2</b>).</li>
                  <li>MgO (1:1) xếp khít chặt; MgF₂ (1:2) nhiều anion F⁻ làm tăng lực đẩy F⁻–F⁻.</li>
                </ul>
              </div>
              <div className="bg-violet-50/70 border border-violet-200 rounded-2xl p-3.5 space-y-1.5">
                <div className="font-black text-violet-900 uppercase">So sánh Bán kính (Cùng 1:1): Dãy NaX</div>
                <div className="font-bold text-violet-950">
                  NaF (993 °C) &gt; NaCl (801 °C) &gt; NaBr (747 °C) &gt; NaI (661 °C)
                </div>
                <p className="leading-relaxed">
                  Bán kính ion giảm từ I⁻ → F⁻ làm khoảng cách 2 tâm ion ngắn lại → hút tĩnh điện chặt hơn (ngược chiều tăng M!).
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: BIỂU ĐỒ NHIỆT ĐỘ SÔI + QUY TRÌNH 4 BƯỚC + 4 BẪY KINH ĐIỂN */}
      {subTab === 'boiling' && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'hx', label: 'HF – HCl – HBr – HI' },
                  { id: 'h2x', label: 'H₂O – H₂S – H₂Se – H₂Te' },
                  { id: 'halogens', label: 'F₂ – Cl₂ – Br₂ – I₂ (vdW)' },
                  { id: 'sameM', label: 'CH₄ – NH₃ – HF – H₂O (Cùng M)' },
                ].map(b => (
                  <button
                    key={b.id}
                    onClick={() => setSeriesKey(b.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border-2 cursor-pointer ${
                      seriesKey === b.id ? 'bg-[#E84A27] text-white border-[#E84A27]' : 'bg-slate-50 text-slate-700 border-slate-200'
                    }`}
                  >
                    {b.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-base font-black text-[#1B263B]">{series.title}</h3>
              <p className="text-xs text-slate-500 mt-0.5">{series.subtitle}</p>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 overflow-x-auto">
              <svg viewBox="0 0 600 225" className="w-full min-w-[460px] h-auto">
                <line x1="55" y1={bpToY(0)} x2="570" y2={bpToY(0)} stroke="#94A3B8" strokeWidth="1.2" strokeDasharray="5 4" />
                <text x="48" y={bpToY(0) + 4} textAnchor="end" fontSize="10.5" fontWeight="700" fill="#64748B">0 °C</text>

                <line x1="55" y1="22" x2="55" y2="195" stroke="#CBD5E1" strokeWidth="1.5" />
                <text x="16" y="112" transform="rotate(-90 16 112)" textAnchor="middle" fontSize="11" fontWeight="800" fill="#475569">Nhiệt độ sôi (°C)</text>

                <polyline
                  fill="none"
                  stroke="#1B263B"
                  strokeWidth="3"
                  points={series.items.map((it, i) => `${120 + i * 135},${bpToY(it.bp).toFixed(1)}`).join(' ')}
                />

                {series.items.map((it, i) => {
                  const cx = 120 + i * 135;
                  const cy = bpToY(it.bp);
                  return (
                    <g key={it.formula}>
                      <line x1={cx} y1={cy} x2={cx} y2="195" stroke="#E2E8F0" strokeDasharray="3 3" />
                      <circle cx={cx} cy={cy} r={it.highlight ? 9 : 7} fill={it.color} stroke="#FFFFFF" strokeWidth="2.5" />
                      <rect x={cx - 34} y={cy - 28} width="68" height="18" rx="6" fill={it.highlight ? it.color : '#1B263B'} />
                      <text x={cx} y={cy - 15.5} textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#FFFFFF">
                        {it.bp > 0 ? `+${it.bp}°C` : `${it.bp}°C`}
                      </text>
                      <text x={cx} y="212" textAnchor="middle" fontSize="13" fontWeight="900" fill="#1B263B">{it.formula}</text>
                    </g>
                  );
                })}
              </svg>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
              {series.items.map(it => (
                <div key={it.formula} className={`p-3 rounded-xl border-2 text-xs space-y-1 ${it.highlight ? 'bg-amber-50/70 border-amber-300' : 'bg-slate-50 border-slate-200'}`}>
                  <div className="flex items-center justify-between">
                    <span className="font-black text-sm text-[#1B263B]">{it.formula}</span>
                    <span className="font-bold text-slate-500">M = {it.M}</span>
                  </div>
                  <div className="font-extrabold" style={{ color: it.color }}>t°s = {it.bp} °C · {it.state}</div>
                  <div className="text-[11px] text-slate-600">{it.force}</div>
                </div>
              ))}
            </div>

            <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-3.5 text-xs sm:text-sm text-indigo-950 flex items-start gap-2">
              <Info className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
              <span><b>Chốt bản chất:</b> {series.takeaway}</span>
            </div>
          </div>

          {/* QUY TRÌNH 4 BƯỚC SO SÁNH NHIỆT ĐỘ SÔI */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-3">
            <div className="flex items-center gap-2 text-sm font-black text-[#1B263B] uppercase">
              <BookOpen className="w-4 h-4 text-[#E84A27]" /> Quy trình 4 bước so sánh nhiệt độ sôi (Dành cho chất phân tử)
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100 text-slate-700 uppercase text-[11px]">
                    <th className="p-2.5 rounded-tl-xl font-extrabold w-20">Bước</th>
                    <th className="p-2.5 font-extrabold">Dấu hiệu nhận biết</th>
                    <th className="p-2.5 font-extrabold">Quy luật áp dụng</th>
                    <th className="p-2.5 rounded-tr-xl font-extrabold">Ví dụ chuẩn</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {BOILING_STEPS.map(row => (
                    <tr key={row.step} className="hover:bg-slate-50/70">
                      <td className="p-2.5 align-top">
                        <span className={`px-2 py-1 rounded-lg font-black text-[11px] inline-block ${row.badge}`}>{row.step}</span>
                      </td>
                      <td className="p-2.5 align-top font-bold text-slate-800">{row.sign}</td>
                      <td className="p-2.5 align-top text-slate-700 leading-relaxed">{row.rule}</td>
                      <td className="p-2.5 align-top font-semibold text-[#1B263B] leading-relaxed">{row.example}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* 4 Bẫy hay gặp trong bài thi */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-1">
              <div className="bg-red-50/70 border border-red-200 rounded-xl p-3 text-xs space-y-1">
                <div className="font-black text-red-900">Bẫy 1: Thấy F, O là kết luận có LK Hydrogen</div>
                <p className="text-slate-700 leading-relaxed">
                  <b>CH₃F, CH₃OCH₃, CH₃CHO</b> có F/O nhưng H gắn vào C ("H chết") → <b>KHÔNG</b> tự tạo LK Hydrogen. Tương tự, 5 H gắn vào C trong C₂H₅OH cũng không tạo LK H.
                </p>
              </div>
              <div className="bg-amber-50/80 border border-amber-200 rounded-xl p-3 text-xs space-y-1">
                <div className="font-black text-amber-900">Bẫy 2: Phân cực vs Không cực (CCl₄ &gt; CHCl₃ nhưng CH₃F &gt; C₂H₆)</div>
                <p className="text-slate-700 leading-relaxed">
                  CCl₄ có LK C–Cl phân cực nhưng <b>tứ diện đối xứng → phân tử không cực</b>. Khi <b>M chênh lớn</b>, đám mây <b>74e</b> của CCl₄ (76,8 °C) áp đảo <b>58e</b> của CHCl₃ (61,2 °C). Chỉ khi <b>M ngang nhau</b> (18e) thì phân tử phân cực CH₃F (−78,3 °C) mới thắng C₂H₆ (−89 °C).
                </p>
              </div>
              <div className="bg-sky-50/80 border border-sky-200 rounded-xl p-3 text-xs space-y-1">
                <div className="font-black text-sky-900">Bẫy 3: Ngoại lệ đầu nhóm VA, VIA, VIIA (nhóm IVA thì KHÔNG!)</div>
                <p className="text-slate-700 leading-relaxed">
                  <b>NH₃, H₂O, HF</b> vọt lên cao nhờ LK H (Bước 1); các chất dưới cùng nhóm (H₂S→H₂Te, HCl→HI, PH₃→SbH₃) tăng dần theo M (Bước 3). Riêng <b>nhóm IVA</b> (CH₄→SnH₄) không có LK H nên tăng đều từ đầu đến cuối.
                </p>
              </div>
              <div className="bg-purple-50/80 border border-purple-200 rounded-xl p-3 text-xs space-y-1">
                <div className="font-black text-purple-900">Bẫy 4: Đảo thứ tự ở t°nc của dãy HX &amp; nhầm E_b với t°s</div>
                <p className="text-slate-700 leading-relaxed">
                  <b>t°s:</b> HCl &lt; HBr &lt; HI &lt; <b>HF (+19,5 °C)</b>. Nhưng <b>t°nc:</b> HCl (−114,8) &lt; HBr (−88,5) &lt; HF (−83,1) &lt; <b>HI (−50,8 °C)</b>! Còn độ bền liên kết <b>E_b</b> tăng ngược lại: HI &lt; HBr &lt; HCl &lt; HF.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Nút chuyển nhanh sang Bài tập ở cuối 3 tab Lý thuyết */}
      {subTab !== 'practice' && (
        <div className="bg-gradient-to-r from-[#1B263B] to-slate-800 text-white rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 shadow-xs">
          <div className="space-y-0.5">
            <div className="text-xs font-extrabold text-amber-300 uppercase">Học xong lý thuyết rồi?</div>
            <div className="text-sm font-bold text-slate-100">
              Vào làm {PRACTICE_QUESTIONS.length} bài tập phân 4 mức (Ion → CHT/Phân cực/vdW → LK Hydrogen → Hỗn hợp &amp; Bẫy thi) kèm bảng số liệu minh chứng — đồng hồ sẽ bắt đầu bấm giờ!
            </div>
          </div>
          <button
            onClick={() => { setSubTab('practice'); playSound('click', soundEnabled); }}
            className="bg-[#E84A27] hover:bg-[#d13f1e] text-white px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold flex items-center gap-1.5 cursor-pointer shrink-0 shadow-sm"
          >
            <Zap className="w-4 h-4" /> Vào Bài tập (Bấm giờ) <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* TAB 4: BÀI TẬP PHÂN MỨC TỪ DỄ → KHÓ (36 CÂU · CÓ BẤM GIỜ & BẢNG MINH CHỨNG) */}
      {subTab === 'practice' && currentQ && (
        <div className="space-y-4">
          {/* Bộ lọc 4 Mức độ từ Dễ -> Khó + Chú thích chiến thuật */}
          <div className="bg-white rounded-2xl p-3.5 border border-slate-200 shadow-xs space-y-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              {PRACTICE_LEVELS.map(lvl => {
                const countAll = lvl.id === 'all'
                  ? PRACTICE_QUESTIONS.length
                  : PRACTICE_QUESTIONS.filter(q => q.level === lvl.id).length;
                const countDone = lvl.id === 'all'
                  ? solvedIds.size
                  : PRACTICE_QUESTIONS.filter(q => q.level === lvl.id && solvedIds.has(q.id)).length;
                const active = levelFilter === lvl.id;
                return (
                  <button
                    key={lvl.id}
                    onClick={() => handleLevelChange(lvl.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer transition border ${
                      active
                        ? `${lvl.accent} border-transparent shadow-xs`
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {lvl.label} ({countDone}/{countAll})
                  </button>
                );
              })}
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-700 flex items-start gap-2">
              <Info className="w-4 h-4 text-[#E84A27] shrink-0 mt-0.5" />
              <span className="leading-relaxed font-medium">{activeLevelMeta.shortNote}</span>
            </div>
          </div>

          {/* Thanh chọn câu nhanh trong mức đang lọc */}
          <div className="bg-white rounded-2xl p-3 border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {filteredQuestions.map((q, idx) => {
                const isDone = solvedIds.has(q.id);
                const isCur = idx === safeQIdx;
                return (
                  <button
                    key={q.id}
                    onClick={() => switchQuestion(idx)}
                    className={`w-8 h-8 rounded-xl text-xs font-extrabold cursor-pointer transition border-2 ${
                      isCur
                        ? 'bg-[#1B263B] text-white border-[#1B263B]'
                        : isDone
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300'
                    }`}
                    title={`Câu ${idx + 1}: ${q.tag}`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
            <button
              onClick={() => switchQuestion((safeQIdx + 1) % filteredQuestions.length)}
              className="bg-[#E84A27] text-white px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer flex items-center gap-1 shrink-0"
            >
              Câu tiếp <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Thanh Chế độ GV cho bài tập */}
          {teacherMode && (
            <div className="bg-amber-50/90 border-2 border-amber-300 rounded-2xl p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-extrabold text-amber-900">
                CHẾ ĐỘ GIÁO VIÊN · Câu {safeQIdx + 1}/{filteredQuestions.length} ({currentQ.tag})
              </span>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setShowHint(h => !h)}
                  className={`px-3 py-1.5 rounded-xl font-bold border cursor-pointer flex items-center gap-1 ${showHint ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-indigo-700 border-indigo-300'}`}
                >
                  <HelpCircle className="w-3.5 h-3.5" /> Gợi ý từng bước
                </button>
                <button
                  onClick={() => setShowProof(p => !p)}
                  className={`px-3 py-1.5 rounded-xl font-bold border cursor-pointer flex items-center gap-1 ${showProof ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-emerald-700 border-emerald-300'}`}
                >
                  <Lightbulb className="w-3.5 h-3.5" /> Đáp án &amp; Số liệu {currentQ.metric}
                </button>
              </div>
            </div>
          )}

          {/* Thẻ câu hỏi chính */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-1 rounded-lg bg-orange-50 text-[#E84A27] border border-orange-200 text-xs font-extrabold">
                  Câu {safeQIdx + 1}/{filteredQuestions.length} · {currentQ.tag}
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-[11px] font-extrabold">
                  Tiêu chí: {getMetricLabel(currentQ.metric)}
                </span>
              </div>
              {solvedIds.has(currentQ.id) && (
                <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-extrabold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Đã hoàn thành
                </span>
              )}
            </div>

            <h3 className="text-base sm:text-lg font-extrabold text-[#1B263B] leading-snug">
              {currentQ.prompt}
            </h3>

            {/* DẠNG SẮP XẾP (3–5 chất kèm M) */}
            {currentQ.type === 'sort' && (
              <div className="space-y-4">
                <div>
                  <div className="text-[11px] font-extrabold uppercase text-slate-500 mb-2">
                    Thứ tự bạn chọn (thấp nhất → cao nhất · bấm thẻ để bỏ ra):
                  </div>
                  <div className="min-h-[70px] p-3 rounded-2xl bg-slate-50 border-2 border-dashed border-slate-300 flex flex-wrap items-center gap-2">
                    {sortOrder.length === 0 ? (
                      <span className="text-xs text-slate-400 font-semibold">Bấm các chất bên dưới theo thứ tự tăng dần ({currentQ.pool.length} chất)...</span>
                    ) : (
                      sortOrder.map((formula, idx) => {
                        const obj = currentQ.pool.find(p => p.formula === formula);
                        return (
                          <React.Fragment key={formula}>
                            <button
                              onClick={() => handleSortRemove(formula)}
                              className="px-3.5 py-2 rounded-xl bg-[#1B263B] text-white shadow-xs hover:bg-red-600 transition cursor-pointer flex flex-col items-center"
                              title="Bấm để bỏ ra"
                            >
                              <span className="font-black text-sm leading-tight">{formula}</span>
                              <span className="text-[10px] font-semibold text-amber-300">{obj?.sub || `M = ${obj?.M}`}</span>
                            </button>
                            {idx < sortOrder.length - 1 && (
                              <span className="text-slate-400 font-black text-base">&lt;</span>
                            )}
                          </React.Fragment>
                        );
                      })
                    )}
                  </div>
                </div>

                <div>
                  <div className="text-[11px] font-extrabold uppercase text-slate-500 mb-2">Chọn chất để xếp vào dãy (đã cho sẵn phân tử khối M):</div>
                  <div className="flex flex-wrap gap-2">
                    {currentQ.pool.map(item => {
                      const picked = sortOrder.includes(item.formula);
                      return (
                        <button
                          key={item.formula}
                          disabled={picked}
                          onClick={() => handleSortPick(item.formula)}
                          className={`px-4 py-2.5 rounded-xl border-2 transition flex flex-col items-center min-w-[92px] ${
                            picked
                              ? 'bg-slate-100 text-slate-300 border-slate-200 cursor-not-allowed'
                              : 'bg-white text-[#1B263B] border-slate-300 hover:border-[#E84A27] hover:bg-orange-50 cursor-pointer'
                          }`}
                        >
                          <span className="font-black text-sm leading-tight">{item.formula}</span>
                          <span className={`text-[11px] font-bold mt-0.5 ${picked ? 'text-slate-300' : 'text-slate-500'}`}>
                            {item.sub || `M = ${item.M}`}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* DẠNG TRẮC NGHIỆM */}
            {currentQ.type === 'mcq' && (
              <div className="grid grid-cols-1 gap-2.5">
                {currentQ.options.map((opt, idx) => {
                  const isSel = mcqChoice === idx;
                  const letter = ['A', 'B', 'C', 'D'][idx];
                  return (
                    <button
                      key={idx}
                      onClick={() => { setMcqChoice(idx); setFeedback(null); playSound('click', soundEnabled); }}
                      className={`w-full text-left p-3.5 rounded-2xl border-2 transition cursor-pointer flex items-start gap-3 ${
                        isSel
                          ? 'bg-orange-50 border-[#E84A27] text-[#1B263B]'
                          : 'bg-white border-slate-200 hover:border-slate-300 text-slate-700'
                      }`}
                    >
                      <span className={`w-7 h-7 rounded-lg font-black text-xs flex items-center justify-center shrink-0 ${
                        isSel ? 'bg-[#E84A27] text-white' : 'bg-slate-100 text-slate-600'
                      }`}>
                        {letter}
                      </span>
                      <span className="text-sm font-semibold leading-relaxed pt-0.5">{opt}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Thanh hành động */}
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={handleCheckPractice}
                className="bg-[#E84A27] text-white font-bold px-5 py-2.5 rounded-xl cursor-pointer flex items-center gap-2"
              >
                <Check className="w-4 h-4" /> Kiểm tra
              </button>
              {currentQ.type === 'sort' && (
                <button
                  onClick={() => { setSortOrder([]); setFeedback(null); playSound('click', soundEnabled); }}
                  className="bg-white text-slate-700 font-semibold px-3.5 py-2.5 rounded-xl border border-slate-200 cursor-pointer flex items-center gap-1.5"
                >
                  <RotateCcw className="w-4 h-4" /> Xếp lại
                </button>
              )}
              <button
                onClick={() => setShowProof(p => !p)}
                className="bg-emerald-50 text-emerald-800 font-semibold px-3.5 py-2.5 rounded-xl border border-emerald-200 cursor-pointer flex items-center gap-1.5"
              >
                <Eye className="w-4 h-4" /> {showProof ? 'Ẩn đáp án' : `Xem đáp án & ${currentQ.metric}`}
              </button>
              <button
                onClick={() => setShowHint(h => !h)}
                className="ml-auto bg-indigo-50 text-indigo-700 font-semibold px-4 py-2.5 rounded-xl border border-indigo-200 cursor-pointer flex items-center gap-1.5"
              >
                <HelpCircle className="w-4 h-4" /> Gợi ý
              </button>
            </div>

            {/* Phản hồi Đúng / Sai */}
            {feedback && (
              <div className={`rounded-2xl p-3.5 border text-sm font-semibold flex flex-wrap items-center justify-between gap-2.5 ${feedback.ok ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-red-50 border-red-200 text-red-800'}`}>
                <div className="flex items-start gap-2.5">
                  {feedback.ok ? <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" /> : <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />}
                  <span>{feedback.msg}</span>
                </div>
                {!feedback.ok && !showProof && (
                  <button
                    onClick={() => setShowProof(true)}
                    className="bg-white text-red-700 border border-red-300 px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer shrink-0 hover:bg-red-100"
                  >
                    Hiện đáp án &amp; số liệu {currentQ.metric}
                  </button>
                )}
              </div>
            )}

            {/* Gợi ý từng bước */}
            {showHint && (
              <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-3.5 text-sm text-indigo-950">
                <div className="font-bold text-indigo-700 mb-1">Gợi ý từng bước:</div>
                {renderHintSteps(currentQ.stepByStepHint)}
              </div>
            )}

            {/* BẢNG ĐÁP ÁN & MINH CHỨNG SỐ LIỆU THỰC NGHIỆM */}
            {showProof && (
              <div className="bg-emerald-50/80 border-2 border-emerald-200 rounded-2xl p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs sm:text-sm font-black text-emerald-900">
                    ĐÁP ÁN CHUẨN:{' '}
                    <span className="text-[#1B263B]">
                      {currentQ.type === 'sort'
                        ? currentQ.correctOrder.join('  <  ')
                        : `${['A', 'B', 'C', 'D'][currentQ.ans]}. ${currentQ.options[currentQ.ans]}`}
                    </span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-lg bg-emerald-600 text-white text-[11px] font-extrabold">
                    Minh chứng: {currentQ.metric}
                  </span>
                </div>

                <div className="overflow-x-auto bg-white rounded-xl border border-emerald-200">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-emerald-100/70 text-emerald-950 uppercase text-[11px]">
                        {currentQ.type === 'sort' && <th className="p-2.5 font-extrabold w-12">Thứ tự</th>}
                        <th className="p-2.5 font-extrabold">Chất / Khái niệm</th>
                        <th className="p-2.5 font-extrabold">M / Thông tin</th>
                        <th className="p-2.5 font-extrabold">Số liệu ({currentQ.metric})</th>
                        <th className="p-2.5 font-extrabold">Bản chất quyết định</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-emerald-100">
                      {getEvidenceRows(currentQ).map(row => (
                        <tr key={`${row.rank}_${row.formula}`} className="hover:bg-emerald-50/40">
                          {currentQ.type === 'sort' && (
                            <td className="p-2.5 font-black text-emerald-700">#{row.rank}</td>
                          )}
                          <td className="p-2.5 font-black text-[#1B263B] text-sm">{row.formula}</td>
                          <td className="p-2.5 font-bold text-slate-600 tabular-nums">{row.M}</td>
                          <td className="p-2.5 font-black text-[#E84A27] tabular-nums">{row.value}</td>
                          <td className="p-2.5 text-slate-700 font-medium">{row.force}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <p className="text-xs sm:text-sm text-emerald-950 leading-relaxed">
                  <b className="text-emerald-800">Giải thích bản chất:</b> {currentQ.coreExplanation}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}