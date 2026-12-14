// ==================== DỮ LIỆU THUẦN CHO 3 THANH TRƯỢT TƯƠNG TÁC (CH. 2, CH. 3, MỤC 6) ====================
// Quy chuẩn: 100% Unicode, 0% LaTeX, 0% mã màu HEX, 0% class CSS, 0% ký hiệu hiệu ứng hữu cơ.

export const PERIOD3_RADIUS_NOTE =
  'Giá trị bán kính nguyên tử r (pm) là giá trị tham khảo đồng bộ theo bảng dữ liệu Chu kì 3 của hệ thống; độ âm điện χ theo thang Pauling.';

/**
 * 7 nguyên tố Chu kì 3 (Z = 11 → 17: Na → Cl), khớp 100% với periodicTrendData.js & chemEngine.js.
 * Bán kính giảm đơn điệu (190 → 79 pm), độ âm điện tăng đơn điệu (0,93 → 3,16).
 */
export const PERIOD3_RADIUS_DATA = [
  {
    z: 11,
    symbol: 'Na',
    name: 'Sodium',
    group: 'IA',
    config: '2, 8, 1',
    subshellConfig: '1s²2s²2p⁶3s¹',
    outerElectrons: 1,
    radiusPm: 190,
    en: 0.93,
    typeNote: 'Kim loại rất mạnh',
  },
  {
    z: 12,
    symbol: 'Mg',
    name: 'Magnesium',
    group: 'IIA',
    config: '2, 8, 2',
    subshellConfig: '1s²2s²2p⁶3s²',
    outerElectrons: 2,
    radiusPm: 145,
    en: 1.31,
    typeNote: 'Kim loại mạnh',
  },
  {
    z: 13,
    symbol: 'Al',
    name: 'Aluminium',
    group: 'IIIA',
    config: '2, 8, 3',
    subshellConfig: '1s²2s²2p⁶3s²3p¹',
    outerElectrons: 3,
    radiusPm: 118,
    en: 1.61,
    typeNote: 'Kim loại',
  },
  {
    z: 14,
    symbol: 'Si',
    name: 'Silicon',
    group: 'IVA',
    config: '2, 8, 4',
    subshellConfig: '1s²2s²2p⁶3s²3p²',
    outerElectrons: 4,
    radiusPm: 111,
    en: 1.90,
    typeNote: 'Phi kim yếu',
  },
  {
    z: 15,
    symbol: 'P',
    name: 'Phosphorus',
    group: 'VA',
    config: '2, 8, 5',
    subshellConfig: '1s²2s²2p⁶3s²3p³',
    outerElectrons: 5,
    radiusPm: 98,
    en: 2.19,
    typeNote: 'Phi kim',
  },
  {
    z: 16,
    symbol: 'S',
    name: 'Sulfur',
    group: 'VIA',
    config: '2, 8, 6',
    subshellConfig: '1s²2s²2p⁶3s²3p⁴',
    outerElectrons: 6,
    radiusPm: 88,
    en: 2.58,
    typeNote: 'Phi kim mạnh',
  },
  {
    z: 17,
    symbol: 'Cl',
    name: 'Chlorine',
    group: 'VIIA',
    config: '2, 8, 7',
    subshellConfig: '1s²2s²2p⁶3s²3p⁵',
    outerElectrons: 7,
    radiusPm: 79,
    en: 3.16,
    typeNote: 'Phi kim rất mạnh',
  },
];

/**
 * Các mốc chuẩn hiệu độ âm điện Δχ (0,00 → 3,20, thang Pauling) kèm mốc bẫy ngoại lệ HF (1,78).
 * Luôn xếp atomA có độ âm điện nhỏ hơn hoặc bằng atomB để đám mây electron dịch mượt về phía B.
 */
export const BOND_POLARITY_PRESETS = [
  {
    id: 'cl2',
    label: 'Cl₂',
    pairLabel: 'Cl–Cl',
    atomA: 'Cl',
    atomB: 'Cl',
    enA: 3.16,
    enB: 3.16,
    deltaChi: 0.0,
    isException: false,
    note: 'Hai nguyên tử giống hệt nhau (Δχ = 0,00) → cặp electron dùng chung nằm chính giữa hai hạt nhân, liên kết cộng hóa trị KHÔNG phân cực.',
  },
  {
    id: 'ch',
    label: 'C–H',
    pairLabel: 'H–C (trong CH₄)',
    atomA: 'H',
    atomB: 'C',
    enA: 2.20,
    enB: 2.55,
    deltaChi: 0.35,
    isException: false,
    note: 'Δχ = 2,55 − 2,20 = 0,35 < 0,4 → cặp electron dùng chung lệch rất nhỏ về C, vẫn xếp vào liên kết cộng hóa trị KHÔNG phân cực.',
  },
  {
    id: 'hcl',
    label: 'HCl',
    pairLabel: 'H–Cl',
    atomA: 'H',
    atomB: 'Cl',
    enA: 2.20,
    enB: 3.16,
    deltaChi: 0.96,
    isException: false,
    note: 'Δχ = 3,16 − 2,20 = 0,96 (0,4 ≤ Δχ < 1,7) → cặp electron dùng chung lệch rõ về phía Cl (δ⁻), tạo liên kết cộng hóa trị phân cực.',
  },
  {
    id: 'oh',
    label: 'O–H',
    pairLabel: 'H–O (trong H₂O)',
    atomA: 'H',
    atomB: 'O',
    enA: 2.20,
    enB: 3.44,
    deltaChi: 1.24,
    isException: false,
    note: 'Δχ = 3,44 − 2,20 = 1,24 → cặp electron dùng chung lệch mạnh về phía O (δ⁻), tạo liên kết cộng hóa trị phân cực mạnh.',
  },
  {
    id: 'hf_trap',
    label: 'Bẫy HF (1,78)',
    pairLabel: 'H–F (Ngoại lệ)',
    atomA: 'H',
    atomB: 'F',
    enA: 2.20,
    enB: 3.98,
    deltaChi: 1.78,
    isException: true,
    note: 'Bẫy ngoại lệ SGK: Dù Δχ = 3,98 − 2,20 = 1,78 ≥ 1,7 nhưng hình thành giữa hai phi kim H và F nên HF vẫn là liên kết cộng hóa trị phân cực rất mạnh, KHÔNG phải liên kết ion.',
  },
  {
    id: 'nacl',
    label: 'NaCl',
    pairLabel: 'Na⁺ và Cl⁻',
    atomA: 'Na',
    atomB: 'Cl',
    enA: 0.93,
    enB: 3.16,
    deltaChi: 2.23,
    isException: false,
    note: 'Δχ = 3,16 − 0,93 = 2,23 ≥ 1,7 → electron hóa trị chuyển hẳn từ Na sang Cl tạo ion Na⁺ và Cl⁻ hút nhau bằng lực hút tĩnh điện ion.',
  },
  {
    id: 'naf',
    label: 'NaF',
    pairLabel: 'Na⁺ và F⁻',
    atomA: 'Na',
    atomB: 'F',
    enA: 0.93,
    enB: 3.98,
    deltaChi: 3.05,
    isException: false,
    note: 'Δχ = 3,98 − 0,93 = 3,05 ≥ 1,7 → liên kết ion rất điển hình giữa kim loại mạnh Na và phi kim mạnh nhất F.',
  },
];

/**
 * Phân loại liên kết theo hiệu độ âm điện Δχ (thang Pauling: < 0,4 | 0,4–<1,7 | ≥ 1,7).
 * Ngoại lệ HF (isHfException = true): trả về 'polar' kèm cảnh báo sư phạm.
 */
export function classifyDeltaChi(value, { isHfException = false } = {}) {
  const num = Number(value);
  const clamped = Number.isFinite(num) ? Math.max(0, Math.min(3.2, Math.round(num * 100) / 100)) : 0;
  const polarityPercent = Math.round((clamped / 3.2) * 100);

  if (isHfException) {
    return {
      value: clamped,
      zone: 'polar',
      label: 'Liên kết cộng hóa trị phân cực (Ngoại lệ HF)',
      shortLabel: 'CHT phân cực · Ngoại lệ',
      isException: true,
      warning:
        'Ngoại lệ SGK Hóa 10: Dù Δχ(H–F) = 1,78 ≥ 1,7 nhưng liên kết hình thành giữa hai phi kim H và F vẫn là liên kết cộng hóa trị phân cực rất mạnh (đám mây electron vẫn dùng chung lệch hẳn về F, chưa tách thành ion).',
      polarityPercent,
      sharingPercent: 32,
    };
  }

  if (clamped < 0.4) {
    return {
      value: clamped,
      zone: 'nonpolar',
      label: 'Liên kết cộng hóa trị KHÔNG phân cực',
      shortLabel: 'CHT KHÔNG phân cực',
      isException: false,
      warning: null,
      polarityPercent,
      sharingPercent: Math.round(100 - (clamped / 0.4) * 12),
    };
  }

  if (clamped < 1.7) {
    return {
      value: clamped,
      zone: 'polar',
      label: 'Liên kết cộng hóa trị phân cực',
      shortLabel: 'CHT phân cực',
      isException: false,
      warning: null,
      polarityPercent,
      sharingPercent: Math.round(88 - ((clamped - 0.4) / 1.3) * 58),
    };
  }

  return {
    value: clamped,
    zone: 'ionic',
    label: 'Liên kết ion',
    shortLabel: 'Liên kết ion',
    isException: false,
    warning: null,
    polarityPercent,
    sharingPercent: Math.max(0, Math.round(15 - ((clamped - 1.7) / 1.5) * 15)),
  };
}

/**
 * Dãy đồng đẳng alcohol no, đơn chức, mạch hở CₙH₂ₙ₊₁OH (n = 1 → 6).
 * Minh họa đối nghịch: nhiệt độ sôi t°s tăng đơn điệu (65 → 157 °C), độ tan trong nước giảm đơn điệu.
 */
export const ALCOHOL_CHAIN_DATA = [
  {
    n: 1,
    formula: 'CH₃OH',
    condensedFormula: 'CH₃–OH',
    tailLabel: 'CH₃–',
    name: 'Methanol',
    molarMass: 32,
    bpC: 65,
    solubilityLabel: 'Tan vô hạn',
    solubilityScore: 100,
    vdwCount: 1,
    note: 'Đầu –OH ưa nước chiếm ưu thế tuyệt đối so với đuôi CH₃– rất nhỏ → tạo liên kết hydrogen tự do với H₂O nên tan vô hạn; khối lượng phân tử nhỏ nên t°s = 65 °C.',
  },
  {
    n: 2,
    formula: 'C₂H₅OH',
    condensedFormula: 'CH₃–CH₂–OH',
    tailLabel: 'C₂H₅–',
    name: 'Ethanol',
    molarMass: 46,
    bpC: 78.3,
    solubilityLabel: 'Tan vô hạn',
    solubilityScore: 95,
    vdwCount: 2,
    note: 'Đuôi C₂H₅– còn gọn nên đầu –OH vẫn dễ tạo liên kết hydrogen với H₂O (tan vô hạn); khối lượng phân tử và tương tác van der Waals tăng đưa t°s lên 78,3 °C.',
  },
  {
    n: 3,
    formula: 'C₃H₇OH',
    condensedFormula: 'CH₃–(CH₂)₂–OH',
    tailLabel: 'C₃H₇–',
    name: 'Propan-1-ol',
    molarMass: 60,
    bpC: 97,
    solubilityLabel: 'Tan vô hạn',
    solubilityScore: 86,
    vdwCount: 3,
    note: 'Mốc cuối cùng còn tan vô hạn trong nước: đuôi hydrocarbon C₃H₇– dài hơn làm tăng tương tác van der Waals giữa các mạch, đẩy t°s lên 97 °C.',
  },
  {
    n: 4,
    formula: 'C₄H₉OH',
    condensedFormula: 'CH₃–(CH₂)₃–OH',
    tailLabel: 'C₄H₉–',
    name: 'Butan-1-ol',
    molarMass: 74,
    bpC: 118,
    solubilityLabel: '~7,7 g / 100 g H₂O',
    solubilityScore: 36,
    vdwCount: 4,
    note: 'Bước ngoặt độ tan: đuôi kị nước C₄H₉– dài gây cản trở không gian quanh nhóm –OH và đẩy phân tử nước ra xa → độ tan tụt mạnh xuống ~7,7 g/100 g H₂O, trong khi lực van der Waals tăng mạnh đẩy t°s lên 118 °C.',
  },
  {
    n: 5,
    formula: 'C₅H₁₁OH',
    condensedFormula: 'CH₃–(CH₂)₄–OH',
    tailLabel: 'C₅H₁₁–',
    name: 'Pentan-1-ol',
    molarMass: 88,
    bpC: 138,
    solubilityLabel: '~2,2 g / 100 g H₂O',
    solubilityScore: 15,
    vdwCount: 5,
    note: 'Đuôi kị nước C₅H₁₁– dài át hẳn đầu –OH ưa nước → rất ít tan trong nước (~2,2 g/100 g H₂O); diện tích tiếp xúc giữa các đuôi hydrocarbon lớn đẩy t°s lên 138 °C.',
  },
  {
    n: 6,
    formula: 'C₆H₁₃OH',
    condensedFormula: 'CH₃–(CH₂)₅–OH',
    tailLabel: 'C₆H₁₃–',
    name: 'Hexan-1-ol',
    molarMass: 102,
    bpC: 157,
    solubilityLabel: '~0,6 g / 100 g H₂O',
    solubilityScore: 5,
    vdwCount: 6,
    note: 'Đuôi kị nước C₆H₁₃– chiếm phần lớn phân tử nên hầu như không tan trong nước (~0,6 g/100 g H₂O), còn tổng tương tác van der Waals dọc mạch dài cùng liên kết hydrogen ở đầu –OH đưa t°s lên 157 °C.',
  },
];

// =================================================================================================
// PHẦN 4 — MỞ RỘNG HUB CHU KÌ 3 (OXIDE, HYDROXIDE E–O–H, HC KHÍ VỚI H), NHÓM A & 16 CÂU LUYỆN BẪY
// =================================================================================================

/**
 * Dữ liệu hợp chất Chu kì 3 (Na → Cl): Oxide cao nhất, Hydroxide E–O–H và Hợp chất khí với H.
 * Đồng bộ 100% radiusPm (190 → 79 pm) và độ âm điện χ (0,93 → 3,16) với PERIOD3_RADIUS_DATA.
 */
export const PERIOD3_COMPOUNDS_DATA = [
  {
    z: 11,
    symbol: 'Na',
    name: 'Sodium',
    group: 'IA',
    radiusPm: 190,
    en: 0.93,
    atomicMass: 23,
    valenceO: 1,
    valenceORoman: 'I',
    oxideFormula: 'Na₂O',
    oxideNature: 'basic_strong',
    oxideNatureLabel: 'Basic oxide (Base mạnh)',
    oxideSpectrumScore: 5,
    oxideReaction: 'Na₂O + H₂O → 2NaOH',
    hydroxideFormula: 'NaOH',
    cleavageType: 'E-O',
    releasedIonLabel: 'OH⁻ (Base mạnh)',
    deltaChiEO: 2.51,
    deltaChiOH: 1.24,
    hydroxideNatureLabel: 'Base mạnh',
    hydroxideReaction: 'Làm xanh quỳ tím · NaOH + HCl → NaCl + H₂O',
    oxoStructuralFormula: 'Na–O–H',
    oxoCoreLabel: 'Na',
    oxoPullLabel: null,
    hydroxideNote:
      'Na có bán kính rất lớn (190 pm) và độ âm điện nhỏ (χ = 0,93 << χ(O) = 3,44) nên cặp electron lệch hẳn về O → liên kết Na–O đứt hoàn toàn tại Na|O–H giải phóng OH⁻.',
    hasGaseousHydride: false,
    hydrideFormula: null,
    valenceH: null,
    valenceHRoman: null,
    hydrideSumRule: null,
    hydrideDeltaChi: null,
    hydridePolarityDir: null,
    hydrideWaterBehavior: null,
    hydrideAcidScore: null,
    hydrideNote: 'Kim loại — không tạo hợp chất khí với H (Na chỉ có xu hướng nhường 1e tạo Na⁺).',
  },
  {
    z: 12,
    symbol: 'Mg',
    name: 'Magnesium',
    group: 'IIA',
    radiusPm: 145,
    en: 1.31,
    atomicMass: 24,
    valenceO: 2,
    valenceORoman: 'II',
    oxideFormula: 'MgO',
    oxideNature: 'basic',
    oxideNatureLabel: 'Basic oxide (Base yếu – trung bình)',
    oxideSpectrumScore: 22,
    oxideReaction: 'MgO + 2HCl → MgCl₂ + H₂O (MgO hầu như không tan trong nước)',
    hydroxideFormula: 'Mg(OH)₂',
    cleavageType: 'E-O',
    releasedIonLabel: 'OH⁻ (Base yếu · ít tan)',
    deltaChiEO: 2.13,
    deltaChiOH: 1.24,
    hydroxideNatureLabel: 'Base yếu · ít tan',
    hydroxideReaction: 'Kết tủa trắng ít tan, không làm đổi màu quỳ · Mg(OH)₂ + 2HCl → MgCl₂ + 2H₂O',
    oxoStructuralFormula: 'HO–Mg–OH',
    oxoCoreLabel: 'Mg',
    oxoPullLabel: null,
    hydroxideNote:
      'Mg có χ = 1,31 nhỏ hơn O (3,44) khá nhiều (Δχ = 2,13 > 1,24 của O–H) nên vẫn đứt tại Mg|O–H tách OH⁻, nhưng lực hút Mg²⁺ mạnh hơn Na⁺ nên tính base yếu hơn NaOH.',
    hasGaseousHydride: false,
    hydrideFormula: null,
    valenceH: null,
    valenceHRoman: null,
    hydrideSumRule: null,
    hydrideDeltaChi: null,
    hydridePolarityDir: null,
    hydrideWaterBehavior: null,
    hydrideAcidScore: null,
    hydrideNote: 'Kim loại — không tạo hợp chất khí với H.',
  },
  {
    z: 13,
    symbol: 'Al',
    name: 'Aluminium',
    group: 'IIIA',
    radiusPm: 118,
    en: 1.61,
    atomicMass: 27,
    valenceO: 3,
    valenceORoman: 'III',
    oxideFormula: 'Al₂O₃',
    oxideNature: 'amphoteric',
    oxideNatureLabel: 'Amphoteric oxide (Lưỡng tính)',
    oxideSpectrumScore: 46,
    oxideReaction: 'Al₂O₃ + 6HCl → 2AlCl₃ + 3H₂O · Al₂O₃ + 2NaOH + 3H₂O → 2Na[Al(OH)₄]',
    hydroxideFormula: 'Al(OH)₃',
    cleavageType: 'both',
    releasedIonLabel: 'OH⁻ hoặc H⁺ (Lưỡng tính)',
    deltaChiEO: 1.83,
    deltaChiOH: 1.24,
    hydroxideNatureLabel: 'Lưỡng tính',
    hydroxideReaction: 'Tan được trong cả HCl và NaOH · Al(OH)₃ + 3HCl → AlCl₃ + 3H₂O · Al(OH)₃ + NaOH → Na[Al(OH)₄]',
    oxoStructuralFormula: 'Al(OH)₃',
    oxoCoreLabel: 'Al',
    oxoPullLabel: null,
    hydroxideNote:
      'Al có bán kính nhỏ (118 pm) và độ âm điện trung gian (χ = 1,61) → độ bền hai liên kết Al–O và O–H tương đương nhau, nên Al(OH)₃ đứt được cả Al|O–H (trong acid) lẫn Al–O|H (trong kiềm mạnh).',
    hasGaseousHydride: false,
    hydrideFormula: null,
    valenceH: null,
    valenceHRoman: null,
    hydrideSumRule: null,
    hydrideDeltaChi: null,
    hydridePolarityDir: null,
    hydrideWaterBehavior: null,
    hydrideAcidScore: null,
    hydrideNote: 'Kim loại — không tạo hợp chất khí với H.',
  },
  {
    z: 14,
    symbol: 'Si',
    name: 'Silicon',
    group: 'IVA',
    radiusPm: 111,
    en: 1.90,
    atomicMass: 28,
    valenceO: 4,
    valenceORoman: 'IV',
    oxideFormula: 'SiO₂',
    oxideNature: 'acidic_weak',
    oxideNatureLabel: 'Acidic oxide (Acid rất yếu)',
    oxideSpectrumScore: 62,
    oxideReaction: 'SiO₂ + 2NaOH (đặc, t°) → Na₂SiO₃ + H₂O (không tan trong nước)',
    hydroxideFormula: 'H₂SiO₃',
    cleavageType: 'O-H',
    releasedIonLabel: 'H⁺ (Acid rất yếu)',
    deltaChiEO: 1.54,
    deltaChiOH: 1.24,
    hydroxideNatureLabel: 'Acid rất yếu',
    hydroxideReaction: 'Kết tủa keo không tan, không đổi màu quỳ · H₂SiO₃ + 2NaOH → Na₂SiO₃ + 2H₂O',
    oxoStructuralFormula: 'O=Si(OH)₂',
    oxoCoreLabel: 'O=Si',
    oxoPullLabel: 'Nhóm Si(=O) kéo nhẹ e',
    hydroxideNote:
      'Trong O=Si(OH)₂, nguyên tử Si (hóa trị IV) cùng nguyên tử =O liên kết với nó giữ chặt liên kết Si–O nên ưu tiên đứt ở O–H tạo H⁺ (acid rất yếu, yếu hơn cả H₂CO₃).',
    hasGaseousHydride: true,
    hydrideFormula: 'SiH₄',
    valenceH: 4,
    valenceHRoman: 'IV',
    hydrideSumRule: 'IV (SiO₂) + IV (SiH₄) = 8',
    hydrideDeltaChi: -0.30,
    hydridePolarityDir: 'to_H',
    hydrideWaterBehavior: 'Không tan và không phân li ra H⁺ trong nước (không mang tính acid)',
    hydrideAcidScore: 0,
    hydrideNote:
      'χ(Si) = 1,90 < χ(H) = 2,20 nên cặp electron lệch nhẹ về phía H (|Δχ| = 0,30 < 0,4); liên kết Si–H không thể tách H⁺ trong nước.',
  },
  {
    z: 15,
    symbol: 'P',
    name: 'Phosphorus',
    group: 'VA',
    radiusPm: 98,
    en: 2.19,
    atomicMass: 31,
    valenceO: 5,
    valenceORoman: 'V',
    oxideFormula: 'P₂O₅',
    oxideNature: 'acidic_medium',
    oxideNatureLabel: 'Acidic oxide (Acid trung bình)',
    oxideSpectrumScore: 76,
    oxideReaction: 'P₂O₅ + 3H₂O → 2H₃PO₄',
    hydroxideFormula: 'H₃PO₄',
    cleavageType: 'O-H',
    releasedIonLabel: 'H⁺ (Acid trung bình)',
    deltaChiEO: 1.25,
    deltaChiOH: 1.24,
    hydroxideNatureLabel: 'Acid trung bình',
    hydroxideReaction: 'Làm đỏ quỳ tím · H₃PO₄ + 3NaOH → Na₃PO₄ + 3H₂O',
    oxoStructuralFormula: 'O=P(OH)₃',
    oxoCoreLabel: 'O=P',
    oxoPullLabel: 'Nhóm P(=O) hút mạnh e',
    hydroxideNote:
      'Trong O=P(OH)₃, nguyên tử trung tâm P cùng 1 nguyên tử O nối đôi quanh nó kéo mật độ electron khỏi nhóm –OH, làm liên kết O–H phân cực hơn và đứt ra H⁺ (acid trung bình).',
    hasGaseousHydride: true,
    hydrideFormula: 'PH₃',
    valenceH: 3,
    valenceHRoman: 'III',
    hydrideSumRule: 'V (P₂O₅) + III (PH₃) = 8',
    hydrideDeltaChi: -0.01,
    hydridePolarityDir: 'balanced',
    hydrideWaterBehavior: 'Rất ít tan, thực tế KHÔNG mang tính acid trong nước',
    hydrideAcidScore: 5,
    hydrideNote:
      'Lưu ý quan trọng: χ(P) = 2,19 ≈ χ(H) = 2,20 nên liên kết P–H hầu như không phân cực; PH₃ thực tế không mang tính acid trong nước.',
  },
  {
    z: 16,
    symbol: 'S',
    name: 'Sulfur',
    group: 'VIA',
    radiusPm: 88,
    en: 2.58,
    atomicMass: 32,
    valenceO: 6,
    valenceORoman: 'VI',
    oxideFormula: 'SO₃',
    oxideNature: 'acidic_strong',
    oxideNatureLabel: 'Acidic oxide (Acid mạnh)',
    oxideSpectrumScore: 90,
    oxideReaction: 'SO₃ + H₂O → H₂SO₄',
    hydroxideFormula: 'H₂SO₄',
    cleavageType: 'O-H',
    releasedIonLabel: 'H⁺ (Acid mạnh)',
    deltaChiEO: 0.86,
    deltaChiOH: 1.24,
    hydroxideNatureLabel: 'Acid mạnh',
    hydroxideReaction: 'Làm đỏ quỳ tím · H₂SO₄ + 2NaOH → Na₂SO₄ + 2H₂O',
    oxoStructuralFormula: '(O=)₂S(OH)₂',
    oxoCoreLabel: '(O=)₂S',
    oxoPullLabel: 'Nhóm S(=O)₂ hút mạnh e',
    hydroxideNote:
      'Trong (O=)₂S(OH)₂, nguyên tử trung tâm S cùng 2 nguyên tử O nối đôi quanh nó kéo mạnh mật độ electron khỏi nhóm –OH, làm liên kết O–H dễ dàng đứt ra H⁺ (acid mạnh).',
    hasGaseousHydride: true,
    hydrideFormula: 'H₂S',
    valenceH: 2,
    valenceHRoman: 'II',
    hydrideSumRule: 'VI (SO₃) + II (H₂S) = 8',
    hydrideDeltaChi: 0.38,
    hydridePolarityDir: 'to_E',
    hydrideWaterBehavior: 'Tan ít tạo dung dịch hydrosulfuric acid (acid yếu 2 nấc)',
    hydrideAcidScore: 48,
    hydrideNote:
      'χ(S) = 2,58 > χ(H) = 2,20 và liên kết H–S khá dài nên trong nước phân li một phần ra H⁺ tạo dung dịch acid yếu.',
  },
  {
    z: 17,
    symbol: 'Cl',
    name: 'Chlorine',
    group: 'VIIA',
    radiusPm: 79,
    en: 3.16,
    atomicMass: 35.5,
    valenceO: 7,
    valenceORoman: 'VII',
    oxideFormula: 'Cl₂O₇',
    oxideNature: 'acidic_very_strong',
    oxideNatureLabel: 'Acidic oxide (Acid rất mạnh)',
    oxideSpectrumScore: 100,
    oxideReaction: 'Cl₂O₇ + H₂O → 2HClO₄',
    hydroxideFormula: 'HClO₄',
    cleavageType: 'O-H',
    releasedIonLabel: 'H⁺ (Acid rất mạnh)',
    deltaChiEO: 0.28,
    deltaChiOH: 1.24,
    hydroxideNatureLabel: 'Acid rất mạnh',
    hydroxideReaction: 'Làm đỏ quỳ tím (acid mạnh nhất dãy) · HClO₄ + NaOH → NaClO₄ + H₂O',
    oxoStructuralFormula: '(O=)₃Cl–OH',
    oxoCoreLabel: '(O=)₃Cl',
    oxoPullLabel: 'Nhóm Cl(=O)₃ hút cực mạnh e',
    hydroxideNote:
      'Trong (O=)₃Cl–OH, nguyên tử trung tâm Cl cùng 3 nguyên tử O nối đôi xung quanh kéo cực mạnh mật độ electron khỏi nhóm –OH, làm liên kết O–H rất yếu và đứt hoàn toàn ra H⁺ (acid mạnh nhất Chu kì 3).',
    hasGaseousHydride: true,
    hydrideFormula: 'HCl',
    valenceH: 1,
    valenceHRoman: 'I',
    hydrideSumRule: 'VII (Cl₂O₇) + I (HCl) = 8',
    hydrideDeltaChi: 0.96,
    hydridePolarityDir: 'to_E',
    hydrideWaterBehavior: 'Tan rất nhiều trong nước tạo hydrochloric acid (acid mạnh, phân li hoàn toàn)',
    hydrideAcidScore: 95,
    hydrideNote:
      'Liên kết H–Cl phân cực mạnh về phía Cl (Δχ = 0,96), tan trong nước phân li hoàn toàn thành H⁺ và Cl⁻ tạo dung dịch acid mạnh.',
  },
];

/**
 * Dữ liệu trượt theo chiều dọc 4 nhóm A tiêu biểu: IA, IIA, VIIA, VIA.
 * Giá trị bán kính r (pm) và năng lượng liên kết E_b (kJ/mol) là giá trị tham khảo.
 */
export const GROUP_TRENDS_DATA = {
  IA: {
    id: 'IA',
    tabLabel: 'IA (Hydroxide)',
    title: 'Nhóm IA — Hydroxide kim loại kiềm (LiOH → RbOH)',
    bondModel: 'E-OH',
    metricUpLabel: 'Bán kính r & Tính base (↑)',
    metricDownLabel: 'Độ âm điện χ & Lực giữ OH⁻ (↓)',
    summaryNote:
      'Từ trên xuống dưới nhóm IA, số lớp electron tăng (2 → 5), bán kính tăng nhanh làm liên kết M–OH dài và yếu dần → dễ tách OH⁻ hơn → tính base tăng dần.',
    items: [
      {
        symbol: 'Li',
        formula: 'LiOH',
        period: 2,
        shells: 2,
        radiusPm: 167,
        en: 0.98,
        strengthLabel: 'Base mạnh',
        strengthScore: 68,
        bondHoldScore: 86,
        note: '2 lớp e, bán kính nhỏ nhất nhóm IA nên giữ OH⁻ chặt hơn NaOH, KOH.',
      },
      {
        symbol: 'Na',
        formula: 'NaOH',
        period: 3,
        shells: 3,
        radiusPm: 190,
        en: 0.93,
        strengthLabel: 'Base rất mạnh',
        strengthScore: 80,
        bondHoldScore: 68,
        note: '3 lớp e, phân li hoàn toàn ra OH⁻ trong nước (kiềm mạnh phổ biến).',
      },
      {
        symbol: 'K',
        formula: 'KOH',
        period: 4,
        shells: 4,
        radiusPm: 243,
        en: 0.82,
        strengthLabel: 'Base cực mạnh',
        strengthScore: 92,
        bondHoldScore: 46,
        note: '4 lớp e, bán kính lớn giúp liên kết K–OH tách OH⁻ dễ hơn NaOH.',
      },
      {
        symbol: 'Rb',
        formula: 'RbOH',
        period: 5,
        shells: 5,
        radiusPm: 265,
        en: 0.82,
        strengthLabel: 'Base mạnh nhất dãy',
        strengthScore: 100,
        bondHoldScore: 30,
        note: '5 lớp e, r lớn nhất dãy → lực giữ nhóm OH⁻ yếu nhất, tính base mạnh nhất.',
      },
    ],
  },
  IIA: {
    id: 'IIA',
    tabLabel: 'IIA (Hydroxide)',
    title: 'Nhóm IIA — Hydroxide kim loại kiềm thổ (Be(OH)₂ → Ba(OH)₂)',
    bondModel: 'E-OH',
    metricUpLabel: 'Bán kính r & Tính base (↑)',
    metricDownLabel: 'Độ âm điện χ & Lực giữ OH⁻ (↓)',
    summaryNote:
      'Lưu ý điểm chuyển tiếp đặc biệt: Be(OH)₂ ở đầu nhóm có tính LƯỠNG TÍNH, sau đó tính base và độ tan tăng dần từ Mg(OH)₂ → Ca(OH)₂ → Ba(OH)₂.',
    items: [
      {
        symbol: 'Be',
        formula: 'Be(OH)₂',
        period: 2,
        shells: 2,
        radiusPm: 112,
        en: 1.57,
        strengthLabel: 'Lưỡng tính (Điểm chuyển tiếp!)',
        strengthScore: 22,
        bondHoldScore: 95,
        isTrap: true,
        note: 'Bẫy hay sai: Be có 2 lớp e, r rất nhỏ và χ = 1,57 lớn nên Be(OH)₂ là hydroxide LƯỠNG TÍNH (tan được trong cả HCl và NaOH).',
      },
      {
        symbol: 'Mg',
        formula: 'Mg(OH)₂',
        period: 3,
        shells: 3,
        radiusPm: 145,
        en: 1.31,
        strengthLabel: 'Base yếu – trung bình (ít tan)',
        strengthScore: 48,
        bondHoldScore: 72,
        note: '3 lớp e, tính base tăng rõ so với Be(OH)₂ nhưng ít tan trong nước.',
      },
      {
        symbol: 'Ca',
        formula: 'Ca(OH)₂',
        period: 4,
        shells: 4,
        radiusPm: 194,
        en: 1.00,
        strengthLabel: 'Base khá mạnh (ít tan)',
        strengthScore: 76,
        bondHoldScore: 48,
        note: '4 lớp e, bán kính lớn giúp tách OH⁻ dễ hơn Mg(OH)₂ (nước vôi trong có tính kiềm mạnh).',
      },
      {
        symbol: 'Ba',
        formula: 'Ba(OH)₂',
        period: 6,
        shells: 6,
        radiusPm: 253,
        en: 0.89,
        strengthLabel: 'Base mạnh (tan tốt)',
        strengthScore: 100,
        bondHoldScore: 26,
        note: '6 lớp e, bán kính rất lớn → tan tốt trong nước và có tính base mạnh nhất dãy IIA này.',
      },
    ],
  },
  VIIA: {
    id: 'VIIA',
    tabLabel: 'VIIA (Acid HX)',
    title: 'Nhóm VIIA — Acid không có oxygen (HF → HI)',
    bondModel: 'H-X',
    metricUpLabel: 'Độ dài LK H–X & Tính acid (↑)',
    metricDownLabel: 'Độ âm điện χ & Năng lượng LK E_b (↓)',
    summaryNote:
      'Bẫy ngược độ âm điện: Từ HF → HI độ âm điện χ giảm nhưng bán kính X tăng làm độ dài liên kết H–X tăng, năng lượng liên kết E_b giảm mạnh (~565 → ~298 kJ/mol, giá trị tham khảo) → dễ tách H⁺ hơn → tính acid tăng dần.',
    items: [
      {
        symbol: 'F',
        formula: 'HF',
        period: 2,
        shells: 2,
        radiusPm: 42,
        en: 3.98,
        bondLengthPm: 92,
        bondEnergyKj: 565,
        strengthLabel: 'Acid yếu (Bẫy ngoại lệ!)',
        strengthScore: 18,
        bondHoldScore: 100,
        isTrap: true,
        hasHBondNote: true,
        note: 'Bẫy ngoại lệ: Dù χ(F) = 3,98 lớn nhất nhưng liên kết H–F rất ngắn (92 pm) và cực bền (E_b ≈ 565 kJ/mol, giá trị tham khảo) kèm LK Hydrogen giữ chặt → khó tách H⁺ nên HF là acid YẾU.',
      },
      {
        symbol: 'Cl',
        formula: 'HCl',
        period: 3,
        shells: 3,
        radiusPm: 79,
        en: 3.16,
        bondLengthPm: 127,
        bondEnergyKj: 431,
        strengthLabel: 'Acid mạnh',
        strengthScore: 68,
        bondHoldScore: 76,
        note: '3 lớp e, liên kết H–Cl dài ra (127 pm) và E_b giảm mạnh (~431 kJ/mol) → phân li hoàn toàn H⁺ trong nước.',
      },
      {
        symbol: 'Br',
        formula: 'HBr',
        period: 4,
        shells: 4,
        radiusPm: 94,
        en: 2.96,
        bondLengthPm: 141,
        bondEnergyKj: 366,
        strengthLabel: 'Acid rất mạnh',
        strengthScore: 86,
        bondHoldScore: 64,
        note: '4 lớp e, liên kết H–Br dài (141 pm) và yếu hơn HCl (~366 kJ/mol) → tính acid mạnh hơn HCl.',
      },
      {
        symbol: 'I',
        formula: 'HI',
        period: 5,
        shells: 5,
        radiusPm: 115,
        en: 2.66,
        bondLengthPm: 161,
        bondEnergyKj: 298,
        strengthLabel: 'Acid mạnh nhất dãy HX',
        strengthScore: 100,
        bondHoldScore: 52,
        note: '5 lớp e, liên kết H–I dài nhất (161 pm) và yếu nhất (~298 kJ/mol, giá trị tham khảo) → đứt H⁺ dễ nhất nên HI là acid mạnh nhất dãy.',
      },
    ],
  },
  VIA: {
    id: 'VIA',
    tabLabel: 'VIA (Hydride H₂X)',
    title: 'Nhóm VIA — Hợp chất với Hydrogen (H₂O → H₂Te)',
    bondModel: 'H-X',
    metricUpLabel: 'Bán kính X & Tính acid trong nước (↑)',
    metricDownLabel: 'Độ âm điện χ & Độ bền LK H–X (↓)',
    summaryNote:
      'Từ H₂O → H₂Te, bán kính nguyên tử tăng làm liên kết H–X dài và yếu dần nên tính acid tăng dần; riêng H₂O trung tính và có t°s = 100 °C bất thường do mạng LK Hydrogen (xem thêm Mục 6).',
    items: [
      {
        symbol: 'O',
        formula: 'H₂O',
        period: 2,
        shells: 2,
        radiusPm: 48,
        en: 3.44,
        bondEnergyKj: 464,
        strengthLabel: 'Trung tính (Bẫy t°s = 100 °C)',
        strengthScore: 8,
        bondHoldScore: 100,
        isTrap: true,
        hasHBondNote: true,
        note: 'H₂O trung tính (liên kết O–H rất bền ~464 kJ/mol, khó tự phân li H⁺) và tạo mạng 4 LK Hydrogen bền giúp sôi ở 100 °C — xem thêm Mục 6.',
      },
      {
        symbol: 'S',
        formula: 'H₂S',
        period: 3,
        shells: 3,
        radiusPm: 88,
        en: 2.58,
        bondEnergyKj: 363,
        strengthLabel: 'Acid yếu',
        strengthScore: 42,
        bondHoldScore: 78,
        note: '3 lớp e, liên kết H–S dài và yếu hơn O–H nên dung dịch H₂S có tính acid yếu.',
      },
      {
        symbol: 'Se',
        formula: 'H₂Se',
        period: 4,
        shells: 4,
        radiusPm: 103,
        en: 2.55,
        bondEnergyKj: 305,
        strengthLabel: 'Acid yếu (mạnh hơn H₂S)',
        strengthScore: 70,
        bondHoldScore: 65,
        note: '4 lớp e, bán kính Se lớn hơn S nên H₂Se dễ tách H⁺ hơn H₂S (vẫn yếu hơn HCl).',
      },
      {
        symbol: 'Te',
        formula: 'H₂Te',
        period: 5,
        shells: 5,
        radiusPm: 123,
        en: 2.10,
        bondEnergyKj: 268,
        strengthLabel: 'Acid mạnh hơn H₂Se',
        strengthScore: 95,
        bondHoldScore: 54,
        note: '5 lớp e, liên kết H–Te dài và kém bền nhất dãy VIA → tách H⁺ dễ nhất trong 4 chất.',
      },
    ],
  },
};

function gcdInt(a, b) {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

/**
 * Tính % khối lượng Oxygen trong oxide cao nhất của nguyên tố R có nguyên tử khối atomicMassR
 * và hóa trị cao nhất với Oxygen là valenceO (1 → 7).
 */
export function calcOxideOxyPercent(atomicMassR, valenceO) {
  const mR = Number(atomicMassR);
  const vO = Number(valenceO);
  if (!Number.isFinite(mR) || mR <= 0 || !Number.isFinite(vO) || vO <= 0) return Number.NaN;
  const g = gcdInt(2, vO);
  const subR = 2 / g;
  const subO = vO / g;
  const totalMass = subR * mR + subO * 16;
  return Math.round(((subO * 16) / totalMass) * 10000) / 100;
}

/**
 * Tính % khối lượng Hydrogen trong hợp chất khí với Hydrogen (RH_m / H_mR)
 * của phi kim R có nguyên tử khối atomicMassR và hóa trị với H là valenceH (1 → 4).
 */
export function calcHydrideHPercent(atomicMassR, valenceH) {
  const mR = Number(atomicMassR);
  const vH = Number(valenceH);
  if (!Number.isFinite(mR) || mR <= 0 || !Number.isFinite(vH) || vH <= 0) return Number.NaN;
  const totalMass = mR + vH;
  return Math.round((vH / totalMass) * 10000) / 100;
}

export const PERIODIC_DRILL_CATEGORIES = [
  { id: 'all', label: 'Tất cả (16)' },
  { id: 'cleavage', label: 'Phân loại Base / Lưỡng tính / Acid (Mở rộng E–O–H)' },
  { id: 'formula_pair', label: 'Oxide ↔ HC khí (4)' },
  { id: 'percent_calc', label: 'Tính % tìm R (4)' },
  { id: 'trap_buster', label: 'Phá bẫy (4)' },
];

/**
 * Ngân hàng 16 bài luyện bẫy nhanh (4 dạng × 4 câu), KHÔNG trùng lặp với 28 bài kéo thả DATA_PERIODIC_TREND.
 */
export const PERIODIC_DRILL_BANK = [
  // -------- Dạng A: Phân loại Base / Lưỡng tính / Acid (Mở rộng E–O–H) (4 câu) --------
  {
    id: 'pdr_a1',
    category: 'cleavage',
    title: 'Phân loại hydroxide NaOH',
    elementSymbol: 'Na',
    coreGroupLabel: 'Na',
    hydroxideFormula: 'NaOH',
    question: 'Hydroxide NaOH (từ kim loại kiềm Na, nhóm IA) thuộc loại nào và phân li ra ion gì trong nước?',
    options: [
      { id: 'E-O', label: 'Nhường OH⁻ (Base)', subLabel: 'Mở rộng: đứt tại Na | O–H' },
      { id: 'both', label: 'Lưỡng tính (Cả 2)', subLabel: 'Mở rộng: đứt cả Na | O–H và Na–O | H' },
      { id: 'O-H', label: 'Nhường H⁺ (Acid)', subLabel: 'Mở rộng: đứt tại Na–O | H' },
    ],
    answerId: 'E-O',
    explanation:
      'Na là kim loại rất mạnh (r = 190 pm, χ = 0,93 << χ(O) = 3,44) nên NaOH là base mạnh; mở rộng cấu tạo: liên kết đứt hoàn toàn tại Na|O–H giải phóng OH⁻.',
  },
  {
    id: 'pdr_a2',
    category: 'cleavage',
    title: 'Phân loại hydroxide Al(OH)₃',
    elementSymbol: 'Al',
    coreGroupLabel: 'Al',
    hydroxideFormula: 'Al(OH)₃',
    question: 'Hydroxide Al(OH)₃ (nhóm IIIA, Chu kì 3) thể hiện tính chất nào khi lần lượt gặp dung dịch HCl và dung dịch NaOH?',
    options: [
      { id: 'E-O', label: 'Nhường OH⁻ (Base)', subLabel: 'Mở rộng: chỉ đứt tại Al | O–H' },
      { id: 'both', label: 'Lưỡng tính (Cả 2)', subLabel: 'Mở rộng: đứt cả Al | O–H và Al–O | H' },
      { id: 'O-H', label: 'Nhường H⁺ (Acid)', subLabel: 'Mở rộng: chỉ đứt tại Al–O | H' },
    ],
    answerId: 'both',
    explanation:
      'Al(OH)₃ là hydroxide lưỡng tính (tan trong cả HCl lẫn NaOH). Mở rộng cấu tạo: Al có r và χ trung gian nên đứt Al|O–H trong acid và đứt Al–O|H trong kiềm mạnh.',
  },
  {
    id: 'pdr_a3',
    category: 'cleavage',
    title: 'Phân loại hydroxide cao nhất H₃PO₄',
    elementSymbol: 'P',
    coreGroupLabel: 'O=P',
    hydroxideFormula: 'H₃PO₄ (O=P(OH)₃)',
    question: 'Hydroxide cao nhất của Phosphorus là H₃PO₄ — cấu tạo O=P(OH)₃. Trong dung dịch nước, H₃PO₄ thể hiện tính chất nào?',
    options: [
      { id: 'E-O', label: 'Nhường OH⁻ (Base)', subLabel: 'Mở rộng: đứt tại P | O–H' },
      { id: 'both', label: 'Lưỡng tính (Cả 2)', subLabel: 'Mở rộng: đứt cả 2 vị trí' },
      { id: 'O-H', label: 'Nhường H⁺ (Acid)', subLabel: 'Mở rộng: đứt tại P–O | H' },
    ],
    answerId: 'O-H',
    explanation:
      'P là phi kim nên H₃PO₄ là acid trung bình. Mở rộng cấu tạo: trong O=P(OH)₃, nguyên tử P cùng nguyên tử O nối đôi quanh nó kéo mật độ electron khỏi nhóm –OH làm liên kết O–H đứt ra H⁺.',
  },
  {
    id: 'pdr_a4',
    category: 'cleavage',
    title: 'Phân loại hydroxide cao nhất HClO₄',
    elementSymbol: 'Cl',
    coreGroupLabel: '(O=)₃Cl',
    hydroxideFormula: 'HClO₄ ((O=)₃Cl–OH)',
    question: 'Hydroxide cao nhất của Chlorine là HClO₄ — cấu tạo (O=)₃Cl–OH. Trong dung dịch nước, HClO₄ thể hiện tính chất nào?',
    options: [
      { id: 'E-O', label: 'Nhường OH⁻ (Base)', subLabel: 'Mở rộng: đứt tại Cl | O–H' },
      { id: 'both', label: 'Lưỡng tính (Cả 2)', subLabel: 'Mở rộng: đứt cả 2 vị trí' },
      { id: 'O-H', label: 'Nhường H⁺ (Acid)', subLabel: 'Mở rộng: đứt tại Cl–O | H' },
    ],
    answerId: 'O-H',
    explanation:
      'Cl là phi kim rất mạnh nên HClO₄ là acid mạnh nhất Chu kì 3. Mở rộng cấu tạo: trong (O=)₃Cl–OH, nguyên tử Cl cùng 3 nguyên tử O nối đôi xung quanh kéo cực mạnh mật độ electron khỏi nhóm –OH làm liên kết O–H đứt hoàn toàn ra H⁺.',
  },

  // -------- Dạng B: Cặp công thức Oxide cao nhất ↔ HC khí với H (4 câu) --------
  {
    id: 'pdr_b1',
    category: 'formula_pair',
    title: 'Suy cặp công thức từ Nhóm VA',
    question: 'Nguyên tố phi kim R thuộc nhóm VA. Cặp công thức (Oxide cao nhất ; Hợp chất khí với H) của R lần lượt là gì?',
    options: [
      { id: 'a', label: 'R₂O₅ và RH₃' },
      { id: 'b', label: 'RO₅ và RH₅' },
      { id: 'c', label: 'R₂O₃ và RH₅' },
      { id: 'd', label: 'R₂O₅ và H₂R' },
    ],
    answerId: 'a',
    explanation:
      'Nhóm VA → hóa trị cao nhất với O là V (R₂O₅); theo quy tắc tổng hóa trị = 8, hóa trị với H là 8 − 5 = III → công thức hợp chất khí là RH₃.',
  },
  {
    id: 'pdr_b2',
    category: 'formula_pair',
    title: 'Từ Oxide RO₃ suy ra HC khí với H',
    question: 'Phi kim R có công thức oxide cao nhất là RO₃. Công thức hợp chất khí với Hydrogen của R là:',
    options: [
      { id: 'a', label: 'RH₃' },
      { id: 'b', label: 'H₂R' },
      { id: 'c', label: 'HR' },
      { id: 'd', label: 'RH₄' },
    ],
    answerId: 'b',
    explanation:
      'Từ RO₃ suy ra hóa trị cao nhất với O là VI (nhóm VIA) → hóa trị với H là 8 − 6 = II → hợp chất khí với H có công thức H₂R (ví dụ H₂S).',
  },
  {
    id: 'pdr_b3',
    category: 'formula_pair',
    title: 'Từ HC khí HX suy ra Oxide cao nhất',
    question: 'Một phi kim X (khác Fluorine) tạo hợp chất khí với Hydrogen có công thức HX. Công thức oxide cao nhất của X là:',
    options: [
      { id: 'a', label: 'X₂O' },
      { id: 'b', label: 'XO₃' },
      { id: 'c', label: 'X₂O₅' },
      { id: 'd', label: 'X₂O₇' },
    ],
    answerId: 'd',
    explanation:
      'Hợp chất khí HX có hóa trị với H là I → hóa trị cao nhất với O là 8 − 1 = VII (nhóm VIIA) → oxide cao nhất là X₂O₇ (ví dụ Cl₂O₇).',
  },
  {
    id: 'pdr_b4',
    category: 'formula_pair',
    title: 'Bẫy kim loại nhóm IIA (Mg)',
    question: 'Nguyên tố Mg (Z = 12, nhóm IIA) có oxide cao nhất là MgO. Nhận định nào đúng về hợp chất khí với H của Mg?',
    options: [
      { id: 'a', label: 'MgH₆ (vì tổng hóa trị 2 + 6 = 8)' },
      { id: 'b', label: 'MgH₂ là chất khí bền ở điều kiện thường' },
      { id: 'c', label: 'Mg là kim loại nên không tạo hợp chất khí với H' },
      { id: 'd', label: 'H₂Mg tương tự H₂S' },
    ],
    answerId: 'c',
    explanation:
      'Bẫy kinh điển! Quy tắc tổng hóa trị với O và H bằng 8 chỉ áp dụng cho các phi kim nhóm IVA → VIIA. Kim loại nhóm IA, IIA, IIIA (Na, Mg, Al) không tạo hợp chất khí với H.',
  },

  // -------- Dạng C: Tính % khối lượng tìm nguyên tố R (4 câu) --------
  {
    id: 'pdr_c1',
    category: 'percent_calc',
    title: 'Tìm R từ %H trong H₂R (Nhóm VIA)',
    calcMeta: { kind: 'hydride', atomicMassR: 32, valence: 2, expectedPercent: 5.88 },
    question: 'Phi kim R thuộc nhóm VIA tạo hợp chất khí với H trong đó Hydrogen chiếm 5,88% về khối lượng. Nguyên tố R là:',
    options: [
      { id: 'a', label: 'O (M = 16)' },
      { id: 'b', label: 'S (M = 32)' },
      { id: 'c', label: 'Se (M = 79)' },
      { id: 'd', label: 'P (M = 31)' },
    ],
    answerId: 'b',
    explanation:
      'Nhóm VIA → HC khí là H₂R. Ta có %m_H = 2 / (M_R + 2) × 100% = 5,88% ⇒ M_R ≈ 32 → R là Sulfur (S, công thức H₂S).',
  },
  {
    id: 'pdr_c2',
    category: 'percent_calc',
    title: 'Tìm R từ %O trong R₂O₅ (Nhóm VA)',
    calcMeta: { kind: 'oxide', atomicMassR: 31, valence: 5, expectedPercent: 56.34 },
    question: 'Nguyên tố R thuộc nhóm VA có oxide cao nhất chứa 56,34% Oxygen về khối lượng. Nguyên tố R là:',
    options: [
      { id: 'a', label: 'N (M = 14)' },
      { id: 'b', label: 'P (M = 31)' },
      { id: 'c', label: 'As (M = 75)' },
      { id: 'd', label: 'S (M = 32)' },
    ],
    answerId: 'b',
    explanation:
      'Nhóm VA → oxide cao nhất là R₂O₅. Ta có %m_O = (5 × 16) / (2M_R + 80) × 100% = 56,34% ⇒ 2M_R = 62 ⇒ M_R = 31 → R là Phosphorus (P, công thức P₂O₅).',
  },
  {
    id: 'pdr_c3',
    category: 'percent_calc',
    title: 'Tìm R từ RO₂ và %H = 12,50%',
    calcMeta: { kind: 'hydride', atomicMassR: 28, valence: 4, expectedPercent: 12.5 },
    question: 'Phi kim R có oxide cao nhất dạng RO₂. Trong hợp chất khí với H của R, Hydrogen chiếm đúng 12,50% khối lượng. Nguyên tố R là:',
    options: [
      { id: 'a', label: 'C (M = 12)' },
      { id: 'b', label: 'Si (M = 28)' },
      { id: 'c', label: 'S (M = 32)' },
      { id: 'd', label: 'N (M = 14)' },
    ],
    answerId: 'b',
    explanation:
      'RO₂ (hóa trị IV) → HC khí là RH₄. Ta có %m_H = 4 / (M_R + 4) × 100% = 12,50% ⇒ M_R + 4 = 32 ⇒ M_R = 28 → R là Silicon (Si, công thức SiH₄).',
  },
  {
    id: 'pdr_c4',
    category: 'percent_calc',
    title: 'Tìm R từ RH₄ và %O = 72,73%',
    calcMeta: { kind: 'oxide', atomicMassR: 12, valence: 4, expectedPercent: 72.73 },
    question: 'Phi kim R có hợp chất khí với H dạng RH₄. Trong oxide cao nhất của R, Oxygen chiếm 72,73% về khối lượng. Nguyên tố R là:',
    options: [
      { id: 'a', label: 'C (M = 12)' },
      { id: 'b', label: 'Si (M = 28)' },
      { id: 'c', label: 'S (M = 32)' },
      { id: 'd', label: 'P (M = 31)' },
    ],
    answerId: 'a',
    explanation:
      'RH₄ (hóa trị IV) → oxide cao nhất là RO₂. Ta có %m_O = 32 / (M_R + 32) × 100% = 72,73% ⇒ M_R = 12 → R là Carbon (C, công thức CO₂).',
  },

  // -------- Dạng D: Phá bẫy ngược trực giác (4 câu) --------
  {
    id: 'pdr_d1',
    category: 'trap_buster',
    title: 'Bẫy HF vs HCl (Ngược độ âm điện)',
    question: 'Dù χ(F) = 3,98 > χ(Cl) = 3,16, vì sao trong nước HF là acid YẾU còn HCl là acid MẠNH?',
    options: [
      { id: 'a', label: 'Vì F có bán kính lớn hơn Cl nên hút H⁺ kém hơn' },
      { id: 'b', label: 'Vì liên kết H–F ngắn, E_b rất lớn (~565 kJ/mol) kèm LK Hydrogen giữ chặt nên khó tách H⁺' },
      { id: 'c', label: 'Vì HF là hợp chất ion không tan trong nước' },
      { id: 'd', label: 'Vì HCl tạo được mạng 4 liên kết Hydrogen bền hơn HF' },
    ],
    answerId: 'b',
    explanation:
      'Bán kính F rất nhỏ làm liên kết H–F ngắn (92 pm) và cực bền (E_b ≈ 565 kJ/mol > 431 kJ/mol của H–Cl), cộng thêm LK Hydrogen giữ chặt → HF khó phân li H⁺ hơn HCl.',
  },
  {
    id: 'pdr_d2',
    category: 'trap_buster',
    title: 'Bẫy điểm lưỡng tính Be(OH)₂ & Al(OH)₃',
    question: 'Cặp hydroxide nào dưới đây ĐỀU có tính lưỡng tính (tác dụng được với cả dung dịch HCl và dung dịch NaOH)?',
    options: [
      { id: 'a', label: 'Mg(OH)₂ và Al(OH)₃' },
      { id: 'b', label: 'Be(OH)₂ và Al(OH)₃' },
      { id: 'c', label: 'Be(OH)₂ và Mg(OH)₂' },
      { id: 'd', label: 'NaOH và Mg(OH)₂' },
    ],
    answerId: 'b',
    explanation:
      'Be(OH)₂ (đầu nhóm IIA) và Al(OH)₃ (nhóm IIIA, CK 3) đều là hydroxide lưỡng tính. Học sinh rất hay nhầm Mg(OH)₂ là lưỡng tính (thực tế Mg(OH)₂ chỉ là base, không tan trong NaOH).',
  },
  {
    id: 'pdr_d3',
    category: 'trap_buster',
    title: 'Bẫy tính acid của SiH₄, PH₃ vs H₂S, HCl',
    question: 'Trong 4 hợp chất khí với H của Chu kì 3 (SiH₄, PH₃, H₂S, HCl), những chất nào tạo dung dịch có tính ACID trong nước?',
    options: [
      { id: 'a', label: 'Cả 4 chất SiH₄, PH₃, H₂S, HCl' },
      { id: 'b', label: 'Chỉ PH₃, H₂S và HCl' },
      { id: 'c', label: 'Chỉ H₂S (acid yếu) và HCl (acid mạnh)' },
      { id: 'd', label: 'Chỉ có HCl' },
    ],
    answerId: 'c',
    explanation:
      'SiH₄ không tách H⁺ (χ(Si) < χ(H)), còn PH₃ gần như không phân cực (χ(P) ≈ χ(H)) nên thực tế không mang tính acid trong nước. Chỉ H₂S và HCl tạo dung dịch acid.',
  },
  {
    id: 'pdr_d4',
    category: 'trap_buster',
    title: 'Bẫy số nguyên tố tạo HC khí với H ở Chu kì 3',
    question: 'Trong 7 nguyên tố nhóm A của Chu kì 3 (Na, Mg, Al, Si, P, S, Cl), có bao nhiêu nguyên tố tạo được hợp chất khí với Hydrogen?',
    options: [
      { id: 'a', label: 'Cả 7 nguyên tố' },
      { id: 'b', label: '5 nguyên tố (từ Al đến Cl)' },
      { id: 'c', label: '4 nguyên tố (Si, P, S, Cl)' },
      { id: 'd', label: '3 nguyên tố (P, S, Cl)' },
    ],
    answerId: 'c',
    explanation:
      'Chỉ 4 phi kim (SiH₄, PH₃, H₂S, HCl) tạo hợp chất khí với Hydrogen tuân theo tổng hóa trị O + H = 8. Ba kim loại Na, Mg, Al không tạo hợp chất khí với H.',
  },
];
