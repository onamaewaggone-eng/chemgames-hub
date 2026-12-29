// ==================== DỮ LIỆU HÓA HỌC THUẦN: ĐẤU TRƯỜNG SO SÁNH t°s/t°nc & SÀNG LỌC 11 CHẤT LK HYDROGEN ====================
// Tuân thủ ARCHITECTURE.md:
// - 100% ký tự Unicode (H₂O, HF, C₂H₅OH, CH₃OCH₃, δ⁺, δ⁻, °C), tuyệt đối không dùng LaTeX, không mã HEX hay CSS class.
// - Không dùng ký hiệu +I, −I, −C.

export const ARENA_HX_SERIES = [
  {
    formula: 'HF',
    bp: 19.5,
    bpLabel: '+19,5 °C',
    m: 20,
    isAnomaly: true,
    note: 'Nhảy vọt hẳn LÊN TRÊN 0 °C nhờ tạo được liên kết hydrogen rất bền (F có χ = 3,98 và bán kính nhỏ).',
  },
  {
    formula: 'HCl',
    bp: -84.9,
    bpLabel: '−84,9 °C',
    m: 36.5,
    isAnomaly: false,
    note: 'Không tạo liên kết hydrogen vì Cl (chu kì 3) có vỏ e to loãng; chủ yếu là tương tác van der Waals.',
  },
  {
    formula: 'HBr',
    bp: -66.7,
    bpLabel: '−66,7 °C',
    m: 81,
    isAnomaly: false,
    note: 'Không có liên kết hydrogen; số electron tăng lên làm lực van der Waals mạnh hơn HCl.',
  },
  {
    formula: 'HI',
    bp: -35.8,
    bpLabel: '−35,8 °C',
    m: 128,
    isAnomaly: false,
    note: 'Phân tử khối lớn nhất và nhiều e nhất trong bộ HCl → HI nên tương tác van der Waals mạnh nhất đoạn dưới 0 °C.',
  },
];

export const ARENA_BP_SERIES_GROUPS = [
  {
    id: 'viia',
    label: '1. Nhóm VIIA (Halogenua)',
    badge: 'HF > 0 °C · HCl–HBr–HI < 0 °C',
    items: ARENA_HX_SERIES,
  },
  {
    id: 'via',
    label: '2. Nhóm VIA (Chalcogenua)',
    badge: 'H₂O (+100 °C) nhảy vọt nhờ 4 LK H',
    items: [
      {
        formula: 'H₂O',
        bp: 100,
        bpLabel: '+100 °C',
        isAnomaly: true,
        note: 'Mỗi phân tử H₂O tạo mạng tới 4 liên kết hydrogen nên sôi ở +100 °C dù M chỉ bằng 18.',
      },
      {
        formula: 'H₂S',
        bp: -60.7,
        bpLabel: '−60,7 °C',
        isAnomaly: false,
        note: 'S chu kì 3 vỏ to loãng không tạo được liên kết hydrogen nên tụt xuống thể khí (−60,7 °C).',
      },
      {
        formula: 'H₂Se',
        bp: -41.3,
        bpLabel: '−41,3 °C',
        isAnomaly: false,
        note: 'M và số electron tăng lên so với H₂S nên lực van der Waals mạnh hơn (−41,3 °C).',
      },
      {
        formula: 'H₂Te',
        bp: -2.2,
        bpLabel: '−2,2 °C',
        isAnomaly: false,
        note: 'Phân tử khối lớn nhất dãy S → Te (130), tiệm cận 0 °C nhờ van der Waals mạnh.',
      },
    ],
  },
  {
    id: 'liquefy',
    label: '3. Khí hiếm & Hóa lỏng',
    badge: 'He → CH₄ (vdW tăng) < NH₃ < H₂O',
    items: [
      {
        formula: 'He',
        bp: -269,
        bpLabel: '−269 °C',
        isAnomaly: false,
        note: 'Chỉ 2e, vỏ cực nhỏ → tương tác van der Waals nhỏ nhất.',
      },
      {
        formula: 'Ne',
        bp: -246,
        bpLabel: '−246 °C',
        isAnomaly: false,
        note: '10e → lực van der Waals nhỉnh hơn He.',
      },
      {
        formula: 'Ar',
        bp: -186,
        bpLabel: '−186 °C',
        isAnomaly: false,
        note: '18e, M = 40 → cao hơn Ne và thấp hơn nhẹ CH₄ nếu tính theo mật độ tiếp xúc bề mặt.',
      },
      {
        formula: 'CH₄',
        bp: -164,
        bpLabel: '−164 °C',
        isAnomaly: false,
        note: 'KHÔNG phân cực, chỉ có van der Waals yếu nên rất khó hóa lỏng.',
      },
      {
        formula: 'NH₃',
        bp: -33.3,
        bpLabel: '−33,3 °C',
        isAnomaly: true,
        note: 'Có liên kết hydrogen → dễ hóa lỏng hơn hẳn CH₄ và Ar khi nén/làm lạnh.',
      },
      {
        formula: 'H₂O',
        bp: 100,
        bpLabel: '+100 °C',
        isAnomaly: true,
        note: 'Mạng 4 LK H/phân tử → thể lỏng ngay điều kiện thường.',
      },
    ],
  },
  {
    id: 'organic',
    label: '4. Hữu cơ & Đồng phân',
    badge: 'CH₃OCH₃ (−24,8) << C₂H₅OH (+78,3) < CH₃COOH (+118)',
    items: [
      {
        formula: 'CH₃OCH₃',
        bp: -24.8,
        bpLabel: '−24,8 °C',
        isAnomaly: false,
        note: 'Không có H gắn O → không tự tạo được LK H (thể khí ở đkt dù đồng phân C₂H₅OH M = 46).',
      },
      {
        formula: 'C₂H₅OH',
        bp: 78.3,
        bpLabel: '+78,3 °C',
        isAnomaly: true,
        note: 'Có 1 nhóm –OH tự tạo liên kết hydrogen nên sôi ở +78,3 °C (thể lỏng).',
      },
      {
        formula: 'CH₃COOH',
        bp: 118,
        bpLabel: '+118 °C',
        isAnomaly: true,
        note: 'Nhóm –COOH hút e làm H(–OH) δ⁺ mạnh và khép vòng dimer 2 LK H rất bền (+118 °C).',
      },
    ],
  },
];

export const ARENA_THREE_TIER_FUNNEL = [
  {
    tier: 1,
    title: 'Tầng 1 · Liên kết Hydrogen (···)',
    rule: 'Có H gắn trực tiếp F, O, N → có nhiệt độ sôi cao hơn chất không có LK H cùng tầm M.',
    examples: 'HF (+19,5 °C), H₂O (100 °C), NH₃ (−33,3 °C), C₂H₅OH (78,3 °C)',
  },
  {
    tier: 2,
    title: 'Tầng 2 · Tương tác van der Waals (theo M & số e)',
    rule: 'Không có LK H → phân tử nặng hơn, nhiều e hơn có vỏ e dễ xô lệch → t°s cao hơn.',
    examples: 'HI > HBr > HCl · C₄H₁₀ > C₃H₈ > C₂H₆ > CH₄ · I₂ > Br₂ > Cl₂ > F₂',
  },
  {
    tier: 3,
    title: 'Tầng 3 · Cùng M xét diện tích tiếp xúc + Nhánh Tinh thể Ion',
    rule: 'Cùng M, mạch thẳng tiếp xúc nhiều > mạch nhánh. Riêng tinh thể Ion hút tĩnh điện giữa ion trái dấu (t°nc rất cao).',
    examples: 'Pentane > Neopentane · Nhánh Ion: MgO (2852 °C, 2+/2−) > NaF (993 °C, 1+/1−)',
  },
];

export const ARENA_ALKANE_SLOTS = [
  { id: 'ch4', formula: 'CH₄', m: 16, electrons: 10, answerBp: '−164 °C' },
  { id: 'c2h6', formula: 'C₂H₆', m: 30, electrons: 18, answerBp: '−88 °C' },
  { id: 'c3h8', formula: 'C₃H₈', m: 44, electrons: 26, answerBp: '−42 °C' },
  { id: 'c4h10', formula: 'C₄H₁₀', m: 58, electrons: 34, answerBp: '0 °C' },
];

export const ARENA_ALKANE_CHIPS = ['0 °C', '−88 °C', '−164 °C', '−42 °C'];

export const ARENA_QUICK_DUELS = [
  {
    id: 'duel_ice_dryice',
    badge: 'Cặp mới · Nước đá vs Đá khô',
    prompt: 'Ở 1 bar, chất nào có nhiệt độ nóng chảy / chuyển thể CAO hơn hẳn?',
    options: [
      { id: 'h2o', title: 'Nước đá H₂O', temp: 't°nc = 0 °C', force: 'Mạng 4 LK Hydrogen / phân tử' },
      { id: 'co2', title: 'Nước đá khô CO₂', temp: 'Thăng hoa −78,5 °C', force: 'Thẳng đối xứng · Chỉ có vdW yếu' },
    ],
    correctId: 'h2o',
    explain: 'H₂O liên kết với nhau bằng mạng liên kết hydrogen bền nên nóng chảy ở 0 °C; CO₂ không phân cực chỉ hút nhau bằng lực van der Waals rất yếu nên thăng hoa ngay ở −78,5 °C.',
  },
  {
    id: 'duel_liquefy',
    badge: 'Cặp mới · Khí dễ hóa lỏng nhất',
    prompt: 'Khi nén và làm lạnh, khí nào DỄ HÓA LỎNG nhất trong bộ 3 chất sau?',
    options: [
      { id: 'nh3', title: 'NH₃', temp: 't°s = −33,3 °C', force: 'Có liên kết hydrogen N–H···N' },
      { id: 'ar_ch4', title: 'Ar / CH₄', temp: '−185,9 °C / −161,5 °C', force: 'Không phân cực · Chỉ có vdW rất yếu' },
    ],
    correctId: 'nh3',
    explain: 'Khí có nhiệt độ sôi càng cao thì càng dễ hóa lỏng khi hạ nhiệt/tăng áp: NH₃ tạo được liên kết hydrogen (t°s = −33,3 °C) ngưng tụ sớm hơn rất nhiều so với CH₄ (−161,5 °C) và Ar (−185,9 °C).',
  },
  {
    id: 'duel_isomer_m46',
    badge: 'Đối chiếu nhanh · Đồng phân M = 46',
    prompt: 'Cùng M = 46, đồng phân nào có nhiệt độ sôi CAO hơn hẳn?',
    options: [
      { id: 'etoh', title: 'C₂H₅OH', temp: 't°s = +78,3 °C', force: 'Có H gắn trực tiếp với O → tự tạo LK H' },
      { id: 'ether', title: 'CH₃OCH₃', temp: 't°s = −24,8 °C', force: 'H chỉ gắn với C → chỉ có lưỡng cực & vdW' },
    ],
    correctId: 'etoh',
    explain: 'C₂H₅OH có nhóm –OH tạo liên kết hydrogen liên phân tử nên sôi ở 78,3 °C; CH₃OCH₃ dù có nguyên tử O nhưng 6 nguyên tử H đều gắn với C nên không tự tạo được LK H (−24,8 °C).',
  },
  {
    id: 'duel_ionic_isoelectron',
    badge: 'Đối chiếu nhanh · Tinh thể Ion đẳng e',
    prompt: 'Cùng có 20e và cùng kiểu mạng NaCl, tinh thể nào có t°nc CAO gần gấp 3 lần?',
    options: [
      { id: 'mgo', title: 'MgO (Mg²⁺, O²⁻)', temp: 't°nc = 2852 °C', force: 'Điện tích ion 2+, 2− hút rất mạnh' },
      { id: 'naf', title: 'NaF (Na⁺, F⁻)', temp: 't°nc = 993 °C', force: 'Điện tích ion 1+, 1−' },
    ],
    correctId: 'mgo',
    explain: 'Lực hút tĩnh điện tăng mạnh theo tích điện tích ion: Mg²⁺ & O²⁻ (2×2 = 4) hút chặt gấp bội Na⁺ & F⁻ (1×1 = 1) dù cùng kiểu mạng tinh thể và tổng số e.',
  },
];

export const HBOND_FILTER_CARDS = [
  {
    id: 'filt_nh3',
    formula: 'NH₃',
    canForm: true,
    bpLabel: '−33,3 °C',
    shortType: 'Có N–H',
    reason: 'H gắn trực tiếp với N(δ⁻) có cặp e riêng → các phân tử NH₃ tự tạo được liên kết hydrogen (t°s = −33,3 °C).',
  },
  {
    id: 'filt_hf',
    formula: 'HF',
    canForm: true,
    bpLabel: '+19,5 °C',
    shortType: 'Có H–F',
    reason: 'H gắn trực tiếp với F có độ âm điện 3,98 → tự tạo liên kết hydrogen mạch zig-zag rất bền (t°s = +19,5 °C).',
  },
  {
    id: 'filt_ch4',
    formula: 'CH₄',
    canForm: false,
    bpLabel: '−164 °C',
    shortType: 'Chỉ có C–H',
    reason: 'Liên kết C–H hầu như không phân cực (mây xám trung hòa) và C không có cặp e riêng → KHÔNG tạo được LK hydrogen.',
  },
  {
    id: 'filt_ch3oh',
    formula: 'CH₃OH',
    canForm: true,
    bpLabel: '+64,7 °C',
    shortType: 'Có nhóm –OH',
    reason: 'Có nguyên tử H(δ⁺) gắn trực tiếp trên O(δ⁻) → tự tạo được liên kết hydrogen liên phân tử (t°s = 64,7 °C).',
  },
  {
    id: 'filt_ch3f',
    formula: 'CH₃F',
    canForm: false,
    bpLabel: '−78,3 °C',
    shortType: 'Bẫy có F · H gắn C',
    reason: 'Dù có nguyên tử F giàu e (mây đỏ δ⁻), cả 3 H đều gắn vào C (mây xám trung hòa) → thiếu H(δ⁺) nên KHÔNG tự tạo LK hydrogen.',
  },
  {
    id: 'filt_h2o',
    formula: 'H₂O',
    canForm: true,
    bpLabel: '+100 °C',
    shortType: 'Có 2 O–H',
    reason: 'Có 2 H(δ⁺) gắn O và O có 2 cặp e riêng → tạo mạng không gian tối đa 4 LK hydrogen/phân tử (t°s = 100 °C).',
  },
  {
    id: 'filt_h2s',
    formula: 'H₂S',
    canForm: false,
    bpLabel: '−60,7 °C',
    shortType: 'Bẫy chu kì 3 (S)',
    reason: 'S ở chu kì 3 có bán kính lớn làm vỏ e phình to, mật độ điện tích loãng và χ = 2,58 nhỏ → KHÔNG tạo LK hydrogen.',
  },
  {
    id: 'filt_ph3',
    formula: 'PH₃',
    canForm: false,
    bpLabel: '−87,7 °C',
    shortType: 'Bẫy chu kì 3 (P)',
    reason: 'P ở chu kì 3 có vỏ e to loãng và độ âm điện rất nhỏ (χ = 2,19 ≈ H) → KHÔNG tạo LK hydrogen (t°s = −87,7 °C).',
  },
  {
    id: 'filt_c6h6',
    formula: 'C₆H₆',
    canForm: false,
    bpLabel: '+80,1 °C',
    shortType: 'Vòng C–H trung hòa',
    reason: 'Benzene chỉ gồm liên kết C–C và C–H trung hòa (mây xám), không có nguyên tử F, O, N → KHÔNG tạo LK hydrogen.',
  },
  {
    id: 'filt_ch3och3',
    formula: 'CH₃OCH₃',
    canForm: false,
    bpLabel: '−24,8 °C',
    shortType: 'Bẫy có O · H gắn C',
    reason: 'Có nguyên tử O giàu e (mây đỏ δ⁻), nhưng cả 6 nguyên tử H đều gắn trực tiếp với C (mây xám trung hòa) → KHÔNG tự tạo LK hydrogen.',
  },
  {
    id: 'filt_ch3cooh',
    formula: 'CH₃COOH',
    canForm: true,
    bpLabel: '+118 °C',
    shortType: 'Có –COOH',
    reason: 'Nhóm carbonyl C=O hút mạnh mật độ e làm H(–OH) mang δ⁺ rất mạnh → tự tạo dimer 2 LK hydrogen bền vững (t°s = 118 °C).',
  },
];

export const HBOND_CLOUD_COMPARE_GROUPS = [
  {
    id: 'grp_3hbond',
    label: '3 chất có LK H: HF · H₂O · NH₃',
    formulas: ['HF', 'H₂O', 'NH₃'],
    takeaway: 'Độ đậm vùng đỏ (δ⁻) và xanh (δ⁺) giảm dần theo chiều χ: F (3,98) > O (3,44) > N (3,04). Riêng H₂O có 2 H(δ⁺) + 2 cặp e riêng tạo mạng 4 LK H nên t°s cao nhất (+100 °C).',
  },
  {
    id: 'grp_p2_p3',
    label: 'Chu kì 2 vs 3: H₂O · NH₃ vs H₂S · PH₃',
    formulas: ['H₂O', 'NH₃', 'H₂S', 'PH₃'],
    takeaway: 'O và N (chu kì 2) nhỏ, đậm đặc tạo LK H; S và P (chu kì 3) có vỏ e phình to làm mật độ δ⁻ loãng (viền nét đứt) → không đủ lực hút tạo LK hydrogen.',
  },
  {
    id: 'grp_hc_trap',
    label: 'Bẫy H gắn C: HF · CH₃F · CH₄',
    formulas: ['HF', 'CH₃F', 'CH₄'],
    takeaway: 'Soi rõ CH₃F: nguyên tử F vẫn đỏ đậm (δ⁻) nhưng 3 nguyên tử H đều gắn C nên mây vẫn xám trung hòa (thiếu Hδ⁺) → KHÔNG tự tạo LK hydrogen như HF.',
  },
  {
    id: 'grp_oxy_series',
    label: 'Nhóm chứa O: CH₃COOH · CH₃OH · CH₃OCH₃',
    formulas: ['CH₃COOH', 'CH₃OH', 'CH₃OCH₃'],
    takeaway: 'H(–OH) xanh đậm mạnh nhất ở CH₃COOH (nhóm C=O hút e), khá mạnh ở CH₃OH, còn CH₃OCH₃ cả 6 H đều gắn C (xám trung hòa) nên không tự tạo LK hydrogen.',
  },
];
