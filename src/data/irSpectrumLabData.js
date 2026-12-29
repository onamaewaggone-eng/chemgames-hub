// ==================== DỮ LIỆU & BỘ SINH ĐƯỜNG PHỔ HỒNG NGOẠI (IR) — ẨN DỤ "LƯỠI – KIẾM – RĂNG" ====================
// Dành cho Hóa học 11–12 (KNTT · GDPT 2018 · Thống nhất bảng số sóng đề thi tốt nghiệp 2025)
// 100% ký hiệu Unicode chuẩn (cm⁻¹, CH₃COOH, –OH, C=O, N–H, –CHO, C₂H₅OH, CH₃COCH₃, CH₃COOC₂H₅, C₃H₆O, Δ) · 0% LaTeX

export const IR_GROUPS = [
  {
    id: 'alcohol',
    name: 'Alcohol',
    formulaHint: 'R–OH',
    color: 'orange',
    shortRule: 'Có Lưỡi O–H (3200–3650 cm⁻¹), KHÔNG có Kiếm C=O',
  },
  {
    id: 'amine',
    name: 'Amine',
    formulaHint: 'R–NH₂ / R₂NH',
    color: 'teal',
    shortRule: 'Có Răng N–H (3250–3500 cm⁻¹), KHÔNG có Kiếm C=O',
  },
  {
    id: 'acid',
    name: 'Carboxylic acid',
    formulaHint: 'R–COOH',
    color: 'orange',
    shortRule: 'Lưỡi O–H cực rộng (2500–3300 cm⁻¹) + Kiếm C=O (1650–1780 cm⁻¹)',
  },
  {
    id: 'aldehyde',
    name: 'Aldehyde',
    formulaHint: 'R–CHO',
    color: 'amber',
    shortRule: 'Kiếm C=O (1650–1780 cm⁻¹) + 2 răng thỏ –CHO (2695–2830 cm⁻¹)',
  },
  {
    id: 'ketone',
    name: 'Ketone',
    formulaHint: 'R–CO–R′',
    color: 'blue',
    shortRule: 'Chỉ 1 Kiếm C=O (~1715 cm⁻¹), không Lưỡi, không 2 răng thỏ, không Kiếm C–O mạnh',
  },
  {
    id: 'ester',
    name: 'Ester',
    formulaHint: 'R–COO–R′',
    color: 'green',
    shortRule: 'Có 2 Kiếm: Kiếm 1 C=O (~1740 cm⁻¹) + Kiếm 2 C–O (~1200 cm⁻¹), không Lưỡi O–H',
  },
];

/**
 * 6 dải quét chuẩn theo bảng số sóng đề thi 2025, tông đậm dễ đọc trên nền trắng, dải tô độ đậm 13%.
 * Nhãn đặt theo 2 làn tầng (lane 0 & lane 1) phía trên 100%T, tuyệt đối không đè lên đường phổ.
 */
export const IR_BAND_DEFS = {
  tongue_alc: {
    id: 'tongue_alc',
    min: 3200,
    max: 3650,
    tag: 'Lưỡi O–H (3200–3650)',
    fill: 'rgba(194, 65, 12, 0.13)',
    stroke: '#C2410C',
    badgeBg: '#C2410C',
    lane: 0,
  },
  tongue_acid: {
    id: 'tongue_acid',
    min: 2500,
    max: 3300,
    tag: 'Lưỡi O–H Acid (2500–3300)',
    fill: 'rgba(194, 65, 12, 0.13)',
    stroke: '#C2410C',
    badgeBg: '#C2410C',
    lane: 0,
  },
  teeth_nh: {
    id: 'teeth_nh',
    min: 3250,
    max: 3500,
    tag: 'Răng N–H (3250–3500)',
    fill: 'rgba(15, 118, 110, 0.13)',
    stroke: '#0F766E',
    badgeBg: '#0F766E',
    lane: 1,
  },
  teeth_cho: {
    id: 'teeth_cho',
    min: 2695,
    max: 2830,
    tag: '2 răng thỏ –CHO (2695–2830)',
    fill: 'rgba(161, 98, 7, 0.13)',
    stroke: '#A16207',
    badgeBg: '#A16207',
    lane: 1,
  },
  sword1: {
    id: 'sword1',
    min: 1650,
    max: 1780,
    tag: 'Kiếm 1: C=O (1650–1780)',
    fill: 'rgba(29, 78, 216, 0.13)',
    stroke: '#1D4ED8',
    badgeBg: '#1D4ED8',
    lane: 0,
  },
  sword2: {
    id: 'sword2',
    min: 1000,
    max: 1300,
    tag: 'Kiếm 2: C–O (1000–1300)',
    fill: 'rgba(21, 112, 58, 0.13)',
    stroke: '#15703A',
    badgeBg: '#15703A',
    lane: 1,
  },
};

export const IR_OVERLAY_ZONES = [
  {
    id: 'tongue',
    label: 'Lưỡi O–H',
    colorName: 'Cam đất',
    bandIds: ['tongue_alc', 'tongue_acid'],
    badgeCls: 'bg-orange-50 text-[#C2410C] border-[#C2410C]/40',
    activeCls: 'bg-[#C2410C] text-white border-[#C2410C]',
    bands: [IR_BAND_DEFS.tongue_alc, IR_BAND_DEFS.tongue_acid],
    desc: '3200–3650 cm⁻¹: dải tù, rộng, bầu như đáy bát (Alcohol). 2500–3300 cm⁻¹: lưỡi cực rộng trùm lên cả vùng C–H (Carboxylic acid).',
  },
  {
    id: 'teeth',
    label: 'Răng N–H / –CHO',
    colorName: 'Xanh ngọc / Vàng đậm',
    bandIds: ['teeth_nh', 'teeth_cho'],
    badgeCls: 'bg-teal-50 text-[#0F766E] border-[#0F766E]/40',
    activeCls: 'bg-[#0F766E] text-white border-[#0F766E]',
    bands: [IR_BAND_DEFS.teeth_nh, IR_BAND_DEFS.teeth_cho],
    desc: '3250–3500 cm⁻¹: mũi răng nhỏ nhọn (–NH₂: 2 răng, –NH–: 1 răng, –N–: 0 răng). 2695–2830 cm⁻¹: 2 răng thỏ sát bên phải mũi C–H (Aldehyde).',
  },
  {
    id: 'sword1',
    label: 'Kiếm 1 (C=O)',
    colorName: 'Xanh dương',
    bandIds: ['sword1'],
    badgeCls: 'bg-blue-50 text-[#1D4ED8] border-[#1D4ED8]/40',
    activeCls: 'bg-[#1D4ED8] text-white border-[#1D4ED8]',
    bands: [IR_BAND_DEFS.sword1],
    desc: '1650–1780 cm⁻¹: mũi nhọn cắm rất sâu như thanh kiếm — dấu hiệu của Aldehyde, Ketone, Ester, Carboxylic acid.',
  },
  {
    id: 'sword2',
    label: 'Kiếm 2 (C–O)',
    colorName: 'Xanh lá',
    bandIds: ['sword2'],
    badgeCls: 'bg-emerald-50 text-[#15703A] border-[#15703A]/40',
    activeCls: 'bg-[#15703A] text-white border-[#15703A]',
    bands: [IR_BAND_DEFS.sword2],
    desc: '1000–1300 cm⁻¹ (mạnh nhất quanh ~1200 cm⁻¹): thanh kiếm thứ 2 rất rõ ở Ester (đi cặp với Kiếm 1 C=O).',
  },
];

export const IR_CHEAT_SHEET_ROWS = [
  {
    groupId: 'alcohol',
    group: 'Alcohol (R–OH)',
    tongue: '✓ Lưỡi bầu rộng (3200–3650 cm⁻¹)',
    teeth: '—',
    sword1: '— (phẳng lỳ)',
    sword2: 'C–O vừa (~1050 cm⁻¹)',
    cue: 'Chỉ có 1 Lưỡi đáy bát, không có Kiếm C=O',
    spectrumId: 'ir_lab_ethanol',
    exampleName: 'Ethanol',
    exampleFormula: 'CH₃CH₂OH',
    highlightBands: ['tongue_alc'],
    quickRule: 'Thấy Lưỡi O–H tù bầu rộng như đáy bát ở 3200–3650 cm⁻¹ và vùng 1650–1780 cm⁻¹ phẳng lỳ ⇒ chốt ngay Alcohol!',
  },
  {
    groupId: 'amine',
    group: 'Amine (R–NH₂ / R₂NH)',
    tongue: '—',
    teeth: '✓ Răng nhỏ nhọn (3250–3500 cm⁻¹)',
    sword1: '— (phẳng lỳ)',
    sword2: '—',
    cue: 'Số H gắn với N = số răng (–NH₂: 2 răng · –NH–: 1 răng)',
    spectrumId: 'ir_lab_propylamine',
    exampleName: 'Propylamine',
    exampleFormula: 'CH₃CH₂CH₂NH₂',
    highlightBands: ['teeth_nh'],
    quickRule: 'Không có Lưỡi tù rộng, không có Kiếm C=O; vùng 3250–3500 cm⁻¹ mọc 2 mũi răng nhỏ nhọn (–NH₂) hoặc 1 răng (–NH–) ⇒ chốt Amine!',
  },
  {
    groupId: 'acid',
    group: 'Carboxylic acid (R–COOH)',
    tongue: '✓ Lưỡi cực rộng (2500–3300 cm⁻¹)',
    teeth: '—',
    sword1: '✓ Kiếm sâu (~1715 cm⁻¹)',
    sword2: 'C–O (~1280 cm⁻¹)',
    cue: 'Lưỡi siêu béo trùm cả C–H + 1 Kiếm C=O',
    spectrumId: 'ir_lab_acetic',
    exampleName: 'Acetic acid',
    exampleFormula: 'CH₃COOH',
    highlightBands: ['tongue_acid', 'sword1'],
    quickRule: 'Bộ đôi không thể nhầm: Lưỡi O–H siêu béo trải rộng 2500–3300 cm⁻¹ trùm cả mũi C–H đi cùng thanh Kiếm 1 C=O sâu ở ~1715 cm⁻¹!',
  },
  {
    groupId: 'aldehyde',
    group: 'Aldehyde (R–CHO)',
    tongue: '—',
    teeth: '✓ 2 răng thỏ –CHO (2695–2830 cm⁻¹)',
    sword1: '✓ Kiếm sâu (~1730 cm⁻¹)',
    sword2: '—',
    cue: 'Kiếm C=O + 2 răng thỏ ngay sát phải mũi C–H',
    spectrumId: 'ir_lab_propanal',
    exampleName: 'Propanal',
    exampleFormula: 'CH₃CH₂CHO',
    highlightBands: ['sword1', 'teeth_cho'],
    quickRule: 'Có Kiếm 1 C=O (~1730 cm⁻¹) kèm cặp "2 răng thỏ" sắc nét ở 2695–2830 cm⁻¹ ngay sát bên phải mũi C–H ⇒ chốt Aldehyde!',
  },
  {
    groupId: 'ketone',
    group: 'Ketone (R–CO–R′)',
    tongue: '—',
    teeth: '—',
    sword1: '✓ Duy nhất 1 Kiếm (~1715 cm⁻¹)',
    sword2: '—',
    cue: 'Ketone keo kiệt, chỉ cho một thanh kiếm!',
    spectrumId: 'ir_lab_acetone',
    exampleName: 'Acetone',
    exampleFormula: 'CH₃COCH₃',
    highlightBands: ['sword1'],
    quickRule: 'Vùng 3200–3650 cm⁻¹ phẳng lỳ, không 2 răng thỏ, không Kiếm C–O sâu — chỉ duy nhất 1 thanh Kiếm C=O (~1715 cm⁻¹) ⇒ Ketone!',
  },
  {
    groupId: 'ester',
    group: 'Ester (R–COO–R′)',
    tongue: '—',
    teeth: '—',
    sword1: '✓ Kiếm 1 C=O (~1740 cm⁻¹)',
    sword2: '✓ Kiếm 2 C–O mạnh (~1200 cm⁻¹)',
    cue: 'Song kiếm hợp bích (C=O + C–O), vùng 3300 phẳng lỳ',
    spectrumId: 'ir_lab_ethyl_acetate',
    exampleName: 'Ethyl acetate',
    exampleFormula: 'CH₃COOC₂H₅',
    highlightBands: ['sword1', 'sword2'],
    quickRule: 'Vùng 3200–3650 cm⁻¹ phẳng lỳ, sở hữu "Song kiếm" cực sâu: Kiếm 1 C=O (~1740 cm⁻¹) + Kiếm 2 C–O (~1200 cm⁻¹) ⇒ Ester!',
  },
];

/**
 * 8 phổ mẫu chuẩn hóa học (6 chất đại diện + Diethylamine bậc 2 + Butanone bẫy C–H sâu).
 * Mỗi chất có wizardSteps với exclusiveBands (CHỈ bật đúng dải của bước đang chọn) và comboAfterStep.
 */
export const IR_LAB_SPECTRA = [
  {
    id: 'ir_lab_ethanol',
    name: 'Ethanol',
    formula: 'CH₃CH₂OH',
    molecularFormula: 'C₂H₆O',
    groupId: 'alcohol',
    groupLabel: 'Alcohol',
    hasOH: true,
    isCHTrap: false,
    isRepresentative: true,
    seed: 11,
    combo: { tongue: true, teeth: false, sword1: false, sword2: false },
    peaks: [
      { wn: 3340, depth: 72, width: 165, shape: 'broad', label: 'Lưỡi O–H (Alcohol)' },
      { wn: 2975, depth: 46, width: 32, shape: 'gauss', label: 'C–H no' },
      { wn: 2895, depth: 34, width: 28, shape: 'gauss', label: 'C–H no' },
      { wn: 1455, depth: 22, width: 24, shape: 'gauss' },
      { wn: 1380, depth: 26, width: 22, shape: 'gauss' },
      { wn: 1055, depth: 56, width: 28, shape: 'lorentz', label: 'C–O (Alcohol)' },
      { wn: 880, depth: 30, width: 20, shape: 'gauss' },
    ],
    wizardSteps: [
      {
        step: 1,
        shortTitle: '1. Quét Lưỡi / Răng',
        title: 'Bước 1 · Quét vùng 3200–3650 cm⁻¹ (Tìm Lưỡi O–H / Răng N–H)',
        exclusiveBands: ['tongue_alc'],
        comboAfterStep: { tongue: true, teeth: false, sword1: false, sword2: false },
        finding: 'CÓ Lưỡi O–H bầu rộng ở 3340 cm⁻¹',
        text: 'Thấy ngay một dải TÙ, RỘNG, BẦU xuống như đáy bát quanh 3340 cm⁻¹ → chính là Lưỡi O–H do liên kết hydrogen kéo bè rộng!',
      },
      {
        step: 2,
        shortTitle: '2. Quét Kiếm C=O',
        title: 'Bước 2 · Quét vùng 1650–1780 cm⁻¹ (Tìm Kiếm 1: C=O)',
        exclusiveBands: ['sword1'],
        comboAfterStep: { tongue: true, teeth: false, sword1: false, sword2: false },
        finding: 'KHÔNG có Kiếm C=O (vùng 1650–1780 phẳng lỳ)',
        text: 'Vùng 1650–1780 cm⁻¹ phẳng lỳ, không có thanh kiếm nào cắm xuống → loại ngay Carboxylic acid, Aldehyde, Ketone, Ester.',
      },
      {
        step: 3,
        shortTitle: '3. Soi Răng thỏ / Kiếm 2',
        title: 'Bước 3 · Kiểm tra 2 răng thỏ –CHO (2695–2830 cm⁻¹)',
        exclusiveBands: ['teeth_cho'],
        comboAfterStep: { tongue: true, teeth: false, sword1: false, sword2: false },
        finding: 'KHÔNG có 2 răng thỏ –CHO',
        text: 'Vùng 2695–2830 cm⁻¹ không có cặp răng thỏ; vì đã loại hoàn toàn C=O nên không cần soi sâu vùng vân tay < 1500 cm⁻¹.',
      },
      {
        step: 4,
        shortTitle: '4. Chốt chất',
        title: 'Bước 4 · Chốt tên nhóm chức & Công thức',
        exclusiveBands: ['tongue_alc'],
        comboAfterStep: { tongue: true, teeth: false, sword1: false, sword2: false },
        finding: 'Chốt: Alcohol · Ethanol (CH₃CH₂OH)',
        text: 'Có Lưỡi O–H (3200–3650 cm⁻¹) + KHÔNG có Kiếm C=O ⇒ Chốt ngay: Alcohol (Ethanol · CH₃CH₂OH)!',
      },
    ],
    summary: 'Lưỡi O–H bầu rộng ở 3340 cm⁻¹ và vùng 1650–1780 cm⁻¹ phẳng lỳ là dấu hiệu kinh điển của Alcohol (C₂H₅OH).',
  },
  {
    id: 'ir_lab_propylamine',
    name: 'Propylamine',
    formula: 'CH₃CH₂CH₂NH₂',
    molecularFormula: 'C₃H₉N',
    groupId: 'amine',
    groupLabel: 'Amine (bậc 1)',
    hasOH: false,
    isCHTrap: false,
    isRepresentative: true,
    seed: 23,
    combo: { tongue: false, teeth: true, sword1: false, sword2: false },
    peaks: [
      { wn: 3375, depth: 34, width: 22, shape: 'lorentz', label: 'Răng N–H (1)' },
      { wn: 3295, depth: 31, width: 22, shape: 'lorentz', label: 'Răng N–H (2)' },
      { wn: 2960, depth: 62, width: 34, shape: 'gauss', label: 'C–H no' },
      { wn: 2875, depth: 48, width: 30, shape: 'gauss', label: 'C–H no' },
      { wn: 1605, depth: 34, width: 24, shape: 'lorentz', label: 'Uốn N–H' },
      { wn: 1465, depth: 30, width: 24, shape: 'gauss' },
      { wn: 1075, depth: 24, width: 22, shape: 'gauss' },
      { wn: 830, depth: 36, width: 36, shape: 'broad' },
    ],
    wizardSteps: [
      {
        step: 1,
        shortTitle: '1. Quét Lưỡi / Răng',
        title: 'Bước 1 · Quét vùng 3250–3500 cm⁻¹ (Tìm Răng N–H)',
        exclusiveBands: ['teeth_nh'],
        comboAfterStep: { tongue: false, teeth: true, sword1: false, sword2: false },
        finding: 'CÓ 2 mũi Răng N–H nhỏ nhọn ở 3375 & 3295 cm⁻¹',
        text: 'Không có lưỡi bầu rộng như đáy bát; thay vào đó mọc đúng 2 mũi RĂNG nhỏ nhọn → nhóm –NH₂ (Amine bậc 1: 2 H gắn N = 2 răng!).',
      },
      {
        step: 2,
        shortTitle: '2. Quét Kiếm C=O',
        title: 'Bước 2 · Quét vùng 1650–1780 cm⁻¹ (Tìm Kiếm 1: C=O)',
        exclusiveBands: ['sword1'],
        comboAfterStep: { tongue: false, teeth: true, sword1: false, sword2: false },
        finding: 'KHÔNG có Kiếm C=O (trống hoàn toàn)',
        text: 'Vùng 1650–1780 cm⁻¹ trống trơn (mũi ~1605 cm⁻¹ là dao động uốn N–H nằm ngoài vùng C=O) → KHÔNG có C=O.',
      },
      {
        step: 3,
        shortTitle: '3. Soi Răng thỏ / Kiếm 2',
        title: 'Bước 3 · Kiểm tra vùng 2695–2830 cm⁻¹ (Răng thỏ –CHO)',
        exclusiveBands: ['teeth_cho'],
        comboAfterStep: { tongue: false, teeth: true, sword1: false, sword2: false },
        finding: 'KHÔNG có 2 răng thỏ –CHO',
        text: 'Không có 2 răng thỏ ở 2695–2830 cm⁻¹ và cũng không có Kiếm C–O mạnh quanh ~1200 cm⁻¹.',
      },
      {
        step: 4,
        shortTitle: '4. Chốt chất',
        title: 'Bước 4 · Chốt tên nhóm chức & Công thức',
        exclusiveBands: ['teeth_nh'],
        comboAfterStep: { tongue: false, teeth: true, sword1: false, sword2: false },
        finding: 'Chốt: Amine bậc 1 · Propylamine (CH₃CH₂CH₂NH₂)',
        text: 'Có 2 Răng N–H nhọn (3250–3500 cm⁻¹) + KHÔNG có Kiếm C=O ⇒ Chốt ngay: Amine bậc 1 (Propylamine · CH₃CH₂CH₂NH₂)!',
      },
    ],
    summary: 'Mẹo đếm răng Amine: số nguyên tử H gắn trực tiếp với N = số mũi răng ở 3250–3500 cm⁻¹ (–NH₂: 2 răng, –NH–: 1 răng, –N–: 0 răng).',
  },
  {
    id: 'ir_lab_acetic',
    name: 'Acetic acid',
    formula: 'CH₃COOH',
    molecularFormula: 'C₂H₄O₂',
    groupId: 'acid',
    groupLabel: 'Carboxylic acid',
    hasOH: true,
    isCHTrap: false,
    isRepresentative: true,
    seed: 37,
    combo: { tongue: true, teeth: false, sword1: true, sword2: false },
    peaks: [
      { wn: 3060, depth: 68, width: 320, shape: 'broad', label: 'Lưỡi O–H cực rộng (Acid)' },
      { wn: 2940, depth: 22, width: 32, shape: 'gauss', label: 'C–H chìm trong lưỡi' },
      { wn: 2640, depth: 34, width: 135, shape: 'broad', label: 'Đuôi lưỡi O–H (2500–2800)' },
      { wn: 1715, depth: 84, width: 22, shape: 'lorentz', label: 'Kiếm 1: C=O' },
      { wn: 1415, depth: 40, width: 26, shape: 'gauss' },
      { wn: 1290, depth: 58, width: 28, shape: 'lorentz', label: 'C–O (Acid)' },
      { wn: 935, depth: 44, width: 35, shape: 'broad' },
    ],
    wizardSteps: [
      {
        step: 1,
        shortTitle: '1. Quét Lưỡi Acid',
        title: 'Bước 1 · Quét vùng 2500–3300 cm⁻¹ (Lưỡi O–H siêu rộng)',
        exclusiveBands: ['tongue_acid'],
        comboAfterStep: { tongue: true, teeth: false, sword1: false, sword2: false },
        finding: 'CÓ Lưỡi O–H cực rộng 2500–3300 cm⁻¹ trùm cả C–H',
        text: 'Lưỡi O–H trải CỰC RỘNG từ 2500 đến 3300 cm⁻¹, nuốt chửng và trùm lên cả mũi C–H (~2950 cm⁻¹) → dấu hiệu đặc trưng của nhóm –COOH!',
      },
      {
        step: 2,
        shortTitle: '2. Quét Kiếm C=O',
        title: 'Bước 2 · Quét vùng 1650–1780 cm⁻¹ (Tìm Kiếm 1: C=O)',
        exclusiveBands: ['sword1'],
        comboAfterStep: { tongue: true, teeth: false, sword1: true, sword2: false },
        finding: 'CÓ Kiếm 1 (C=O) cắm cực sâu ở 1715 cm⁻¹',
        text: 'Thấy ngay thanh Kiếm C=O cắm cực sâu ở 1715 cm⁻¹! Kết hợp Lưỡi siêu rộng + Kiếm C=O là bộ đôi độc quyền của Carboxylic acid.',
      },
      {
        step: 3,
        shortTitle: '3. Soi Răng thỏ / Kiếm 2',
        title: 'Bước 3 · Kiểm tra 2 răng thỏ –CHO (2695–2830 cm⁻¹)',
        exclusiveBands: ['teeth_cho'],
        comboAfterStep: { tongue: true, teeth: false, sword1: true, sword2: false },
        finding: 'KHÔNG có 2 răng thỏ tách biệt (đang bị đuôi lưỡi O–H phủ)',
        text: 'Vùng 2695–2830 cm⁻¹ nằm trọn trong đuôi lưỡi O–H rộng, không phải 2 răng thỏ tách biệt như Aldehyde.',
      },
      {
        step: 4,
        shortTitle: '4. Chốt chất',
        title: 'Bước 4 · Chốt tên nhóm chức & Công thức',
        exclusiveBands: ['tongue_acid', 'sword1'],
        comboAfterStep: { tongue: true, teeth: false, sword1: true, sword2: false },
        finding: 'Chốt: Carboxylic acid · Acetic acid (CH₃COOH)',
        text: 'Lưỡi O–H cực rộng (2500–3300 cm⁻¹) + Kiếm C=O (1715 cm⁻¹) ⇒ Chốt ngay: Carboxylic acid (Acetic acid · CH₃COOH)!',
      },
    ],
    summary: 'Carboxylic acid (CH₃COOH) có combo "Lưỡi béo siêu rộng 2500–3300 cm⁻¹ + Kiếm C=O 1715 cm⁻¹" — khác hẳn Alcohol (không có Kiếm C=O).',
  },
  {
    id: 'ir_lab_propanal',
    name: 'Propanal',
    formula: 'CH₃CH₂CHO',
    molecularFormula: 'C₃H₆O',
    groupId: 'aldehyde',
    groupLabel: 'Aldehyde',
    hasOH: false,
    isCHTrap: true,
    isRepresentative: true,
    seed: 51,
    combo: { tongue: false, teeth: true, sword1: true, sword2: false },
    peaks: [
      { wn: 2975, depth: 56, width: 30, shape: 'gauss', label: 'C–H no' },
      { wn: 2935, depth: 44, width: 26, shape: 'gauss', label: 'C–H no' },
      { wn: 2820, depth: 44, width: 17, shape: 'lorentz', label: 'Răng thỏ –CHO (1)' },
      { wn: 2725, depth: 42, width: 17, shape: 'lorentz', label: 'Răng thỏ –CHO (2)' },
      { wn: 1730, depth: 86, width: 20, shape: 'lorentz', label: 'Kiếm 1: C=O' },
      { wn: 1460, depth: 28, width: 22, shape: 'gauss' },
      { wn: 1390, depth: 32, width: 20, shape: 'gauss' },
      { wn: 1095, depth: 26, width: 22, shape: 'gauss' },
    ],
    wizardSteps: [
      {
        step: 1,
        shortTitle: '1. Quét Lưỡi / Răng',
        title: 'Bước 1 · Quét vùng 3200–3650 cm⁻¹ (Tìm Lưỡi O–H)',
        exclusiveBands: ['tongue_alc'],
        comboAfterStep: { tongue: false, teeth: false, sword1: false, sword2: false },
        finding: 'KHÔNG có Lưỡi O–H (vùng 3200–3650 phẳng lỳ)',
        text: 'Vùng 3200–3650 cm⁻¹ phẳng lỳ → không có O–H hay N–H (mũi ~2975 cm⁻¹ là C–H nhọn hẹp, đừng nhầm với O–H!).',
      },
      {
        step: 2,
        shortTitle: '2. Quét Kiếm C=O',
        title: 'Bước 2 · Quét vùng 1650–1780 cm⁻¹ (Tìm Kiếm 1: C=O)',
        exclusiveBands: ['sword1'],
        comboAfterStep: { tongue: false, teeth: false, sword1: true, sword2: false },
        finding: 'CÓ Kiếm 1 (C=O) cắm cực sâu ở 1730 cm⁻¹',
        text: 'Thấy 1 thanh Kiếm C=O cắm sâu sắc nét ở 1730 cm⁻¹ → thu hẹp còn 3 ứng viên: Aldehyde, Ketone hoặc Ester.',
      },
      {
        step: 3,
        shortTitle: '3. Soi 2 răng thỏ',
        title: 'Bước 3 · Soi vùng 2695–2830 cm⁻¹ (2 răng thỏ –CHO)',
        exclusiveBands: ['teeth_cho'],
        comboAfterStep: { tongue: false, teeth: true, sword1: true, sword2: false },
        finding: 'CÓ cặp "2 răng thỏ" ở 2820 & 2725 cm⁻¹',
        text: 'Ngay sát bên phải mũi C–H xuất hiện cặp "2 RĂNG THỎ" nhọn sắc ở 2820 & 2725 cm⁻¹ — dấu hiệu độc quyền của liên kết C–H trong nhóm –CHO!',
      },
      {
        step: 4,
        shortTitle: '4. Chốt chất',
        title: 'Bước 4 · Chốt tên nhóm chức & Công thức',
        exclusiveBands: ['sword1', 'teeth_cho'],
        comboAfterStep: { tongue: false, teeth: true, sword1: true, sword2: false },
        finding: 'Chốt: Aldehyde · Propanal (CH₃CH₂CHO)',
        text: 'Kiếm C=O (1730 cm⁻¹) + 2 răng thỏ –CHO (2725 & 2820 cm⁻¹) ⇒ Chốt ngay: Aldehyde (Propanal · CH₃CH₂CHO)!',
      },
    ],
    summary: 'Aldehyde (CH₃CH₂CHO) dễ nhận diện nhất nhờ bộ đôi "Kiếm C=O (~1730 cm⁻¹) + 2 răng thỏ –CHO (2725 & 2820 cm⁻¹)" ngay cạnh mũi C–H.',
  },
  {
    id: 'ir_lab_acetone',
    name: 'Acetone',
    formula: 'CH₃COCH₃',
    molecularFormula: 'C₃H₆O',
    groupId: 'ketone',
    groupLabel: 'Ketone',
    hasOH: false,
    isCHTrap: true,
    isRepresentative: true,
    seed: 67,
    combo: { tongue: false, teeth: false, sword1: true, sword2: false },
    peaks: [
      { wn: 2995, depth: 58, width: 26, shape: 'gauss', label: 'Mũi C–H (bẫy!)' },
      { wn: 2930, depth: 66, width: 28, shape: 'gauss', label: 'Mũi C–H sâu (bẫy!)' },
      { wn: 1715, depth: 88, width: 19, shape: 'lorentz', label: 'Kiếm 1: C=O' },
      { wn: 1425, depth: 34, width: 22, shape: 'gauss' },
      { wn: 1365, depth: 46, width: 20, shape: 'gauss' },
      { wn: 1220, depth: 32, width: 22, shape: 'gauss' },
      { wn: 900, depth: 18, width: 20, shape: 'gauss' },
    ],
    wizardSteps: [
      {
        step: 1,
        shortTitle: '1. Quét Lưỡi / Răng',
        title: 'Bước 1 · Quét vùng 3200–3650 cm⁻¹ (Tránh bẫy C–H!)',
        exclusiveBands: ['tongue_alc'],
        comboAfterStep: { tongue: false, teeth: false, sword1: false, sword2: false },
        finding: 'KHÔNG có Lưỡi O–H (mũi ~2930 là C–H nhọn hẹp!)',
        text: 'Vùng 3200–3650 cm⁻¹ phẳng lỳ! Mũi ở ~2930–2995 cm⁻¹ là C–H NHỌN & HẸP (chất hữu cơ nào cũng có), tuyệt đối KHÔNG phải Lưỡi O–H!',
      },
      {
        step: 2,
        shortTitle: '2. Quét Kiếm C=O',
        title: 'Bước 2 · Quét vùng 1650–1780 cm⁻¹ (Tìm Kiếm 1: C=O)',
        exclusiveBands: ['sword1'],
        comboAfterStep: { tongue: false, teeth: false, sword1: true, sword2: false },
        finding: 'CÓ duy nhất 1 thanh Kiếm C=O cắm sâu ở 1715 cm⁻¹',
        text: 'Thấy 1 thanh Kiếm C=O cắm sâu sắc nét ở 1715 cm⁻¹!',
      },
      {
        step: 3,
        shortTitle: '3. Soi Răng thỏ / Kiếm 2',
        title: 'Bước 3 · Soi Kiếm 2 C–O (1000–1300 cm⁻¹) & Răng thỏ',
        exclusiveBands: ['sword2'],
        comboAfterStep: { tongue: false, teeth: false, sword1: true, sword2: false },
        finding: 'KHÔNG có 2 răng thỏ và KHÔNG có Kiếm 2 C–O sâu',
        text: 'Vùng 2695–2830 cm⁻¹ phẳng (loại Aldehyde); vùng ~1200 cm⁻¹ không có thanh kiếm C–O cắm sâu như Ester (loại Ester).',
      },
      {
        step: 4,
        shortTitle: '4. Chốt chất',
        title: 'Bước 4 · Chốt tên nhóm chức & Công thức',
        exclusiveBands: ['sword1'],
        comboAfterStep: { tongue: false, teeth: false, sword1: true, sword2: false },
        finding: 'Chốt: Ketone · Acetone (CH₃COCH₃)',
        text: 'Đúng thần chú "Ketone keo kiệt, chỉ cho một thanh kiếm"! Duy nhất 1 Kiếm C=O (1715 cm⁻¹) ⇒ Chốt ngay: Ketone (Acetone · CH₃COCH₃)!',
      },
    ],
    summary: 'Ketone (CH₃COCH₃) keo kiệt — chỉ có duy nhất 1 thanh Kiếm C=O ở 1715 cm⁻¹, vùng 3300 cm⁻¹ phẳng lỳ. Đừng để mũi C–H (~2950 cm⁻¹) đánh lừa!',
  },
  {
    id: 'ir_lab_ethyl_acetate',
    name: 'Ethyl acetate',
    formula: 'CH₃COOC₂H₅',
    molecularFormula: 'C₄H₈O₂',
    groupId: 'ester',
    groupLabel: 'Ester',
    hasOH: false,
    isCHTrap: true,
    isRepresentative: true,
    seed: 83,
    combo: { tongue: false, teeth: false, sword1: true, sword2: true },
    peaks: [
      { wn: 2980, depth: 64, width: 30, shape: 'gauss', label: 'Mũi C–H (bẫy!)' },
      { wn: 2910, depth: 46, width: 28, shape: 'gauss', label: 'Mũi C–H' },
      { wn: 1742, depth: 88, width: 19, shape: 'lorentz', label: 'Kiếm 1: C=O' },
      { wn: 1450, depth: 28, width: 22, shape: 'gauss' },
      { wn: 1375, depth: 42, width: 20, shape: 'gauss' },
      { wn: 1240, depth: 82, width: 28, shape: 'lorentz', label: 'Kiếm 2: C–O (cực mạnh)' },
      { wn: 1050, depth: 56, width: 24, shape: 'lorentz', label: 'C–O phụ' },
      { wn: 845, depth: 22, width: 20, shape: 'gauss' },
    ],
    wizardSteps: [
      {
        step: 1,
        shortTitle: '1. Quét Lưỡi / Răng',
        title: 'Bước 1 · Quét vùng 3200–3650 cm⁻¹ (Tìm Lưỡi O–H)',
        exclusiveBands: ['tongue_alc'],
        comboAfterStep: { tongue: false, teeth: false, sword1: false, sword2: false },
        finding: 'KHÔNG có Lưỡi O–H (vùng 3200–3650 phẳng lỳ)',
        text: 'Vùng 3200–3650 cm⁻¹ phẳng lỳ → loại ngay Alcohol & Carboxylic acid (mũi ~2980 cm⁻¹ chỉ là C–H nhọn hẹp).',
      },
      {
        step: 2,
        shortTitle: '2. Quét Kiếm C=O',
        title: 'Bước 2 · Quét vùng 1650–1780 cm⁻¹ (Tìm Kiếm 1: C=O)',
        exclusiveBands: ['sword1'],
        comboAfterStep: { tongue: false, teeth: false, sword1: true, sword2: false },
        finding: 'CÓ Kiếm 1 (C=O) cắm cực sâu ở 1742 cm⁻¹',
        text: 'Thanh Kiếm 1 C=O cắm cực sâu ở 1742 cm⁻¹ (Ester thường lệch trái nhẹ quanh ~1740 cm⁻¹).',
      },
      {
        step: 3,
        shortTitle: '3. Soi Kiếm 2 C–O',
        title: 'Bước 3 · Soi vùng 1000–1300 cm⁻¹ (Tìm Kiếm 2: C–O)',
        exclusiveBands: ['sword2'],
        comboAfterStep: { tongue: false, teeth: false, sword1: true, sword2: true },
        finding: 'CÓ Kiếm 2 (C–O) cắm cực sâu ở 1240 cm⁻¹!',
        text: 'Không có 2 răng thỏ ở 2695–2830 cm⁻¹; nhưng nhìn xuống ~1240 cm⁻¹ thấy ngay thanh KIẾM 2 (C–O) cắm cực sâu ngang ngửa C=O!',
      },
      {
        step: 4,
        shortTitle: '4. Chốt chất',
        title: 'Bước 4 · Chốt tên nhóm chức & Công thức',
        exclusiveBands: ['sword1', 'sword2'],
        comboAfterStep: { tongue: false, teeth: false, sword1: true, sword2: true },
        finding: 'Chốt: Ester · Ethyl acetate (CH₃COOC₂H₅)',
        text: 'Song kiếm hợp bích C=O (1742 cm⁻¹) + C–O mạnh (1240 cm⁻¹), không Lưỡi O–H ⇒ Chốt ngay: Ester (Ethyl acetate · CH₃COOC₂H₅)!',
      },
    ],
    summary: 'Ester (CH₃COOC₂H₅) sở hữu "song kiếm" sắc lẹm: Kiếm 1 C=O (~1740 cm⁻¹) + Kiếm 2 C–O mạnh (~1240 cm⁻¹), vùng 3300 cm⁻¹ phẳng lỳ.',
  },
  {
    id: 'ir_lab_diethylamine',
    name: 'Diethylamine',
    formula: '(C₂H₅)₂NH',
    molecularFormula: 'C₄H₁₁N',
    groupId: 'amine',
    groupLabel: 'Amine (bậc 2)',
    hasOH: false,
    isCHTrap: true,
    isRepresentative: false,
    seed: 97,
    combo: { tongue: false, teeth: true, sword1: false, sword2: false },
    peaks: [
      { wn: 3315, depth: 36, width: 22, shape: 'lorentz', label: '1 Răng N–H (Amine bậc 2)' },
      { wn: 2965, depth: 68, width: 32, shape: 'gauss', label: 'Mũi C–H sâu (bẫy!)' },
      { wn: 2875, depth: 50, width: 30, shape: 'gauss', label: 'C–H no' },
      { wn: 1455, depth: 32, width: 24, shape: 'gauss' },
      { wn: 1380, depth: 28, width: 22, shape: 'gauss' },
      { wn: 1140, depth: 38, width: 26, shape: 'gauss' },
      { wn: 740, depth: 30, width: 30, shape: 'broad' },
    ],
    wizardSteps: [
      {
        step: 1,
        shortTitle: '1. Quét Răng N–H',
        title: 'Bước 1 · Quét vùng 3250–3500 cm⁻¹ (Đếm số răng)',
        exclusiveBands: ['teeth_nh'],
        comboAfterStep: { tongue: false, teeth: true, sword1: false, sword2: false },
        finding: 'CÓ đúng 1 mũi Răng N–H nhọn ở 3315 cm⁻¹',
        text: 'Thấy đúng 1 mũi RĂNG nhỏ nhọn ở 3315 cm⁻¹ (không tù rộng như đáy bát Alcohol) → nhóm –NH– có 1 H gắn N nên mọc đúng 1 răng!',
      },
      {
        step: 2,
        shortTitle: '2. Quét Kiếm C=O',
        title: 'Bước 2 · Quét vùng 1650–1780 cm⁻¹ (Kiếm 1: C=O)',
        exclusiveBands: ['sword1'],
        comboAfterStep: { tongue: false, teeth: true, sword1: false, sword2: false },
        finding: 'KHÔNG có Kiếm C=O',
        text: 'Vùng 1650–1780 cm⁻¹ hoàn toàn phẳng lỳ → KHÔNG có C=O.',
      },
      {
        step: 3,
        shortTitle: '3. Soi bẫy C–H',
        title: 'Bước 3 · Kiểm tra vùng 2695–2830 cm⁻¹',
        exclusiveBands: ['teeth_cho'],
        comboAfterStep: { tongue: false, teeth: true, sword1: false, sword2: false },
        finding: 'KHÔNG có 2 răng thỏ –CHO (2965 là C–H no)',
        text: 'Mũi sâu 2965 cm⁻¹ là C–H no của 2 gốc –C₂H₅, nằm dưới 3000 cm⁻¹ nên không phải O–H.',
      },
      {
        step: 4,
        shortTitle: '4. Chốt chất',
        title: 'Bước 4 · Chốt tên nhóm chức',
        exclusiveBands: ['teeth_nh'],
        comboAfterStep: { tongue: false, teeth: true, sword1: false, sword2: false },
        finding: 'Chốt: Amine bậc 2 · Diethylamine ((C₂H₅)₂NH)',
        text: '1 Răng N–H (3315 cm⁻¹) + KHÔNG có Kiếm C=O ⇒ Chốt ngay: Amine bậc 2 (Diethylamine · (C₂H₅)₂NH)!',
      },
    ],
    summary: 'Nhớ mẹo đếm răng Amine: –NH₂ (bậc 1) = 2 răng; –NH– (bậc 2) = 1 răng (3315 cm⁻¹); –N– (bậc 3) = 0 răng.',
  },
  {
    id: 'ir_lab_butanone',
    name: 'Butanone',
    formula: 'CH₃COC₂H₅',
    molecularFormula: 'C₄H₈O',
    groupId: 'ketone',
    groupLabel: 'Ketone (Bẫy C–H sâu)',
    hasOH: false,
    isCHTrap: true,
    isRepresentative: false,
    seed: 113,
    combo: { tongue: false, teeth: false, sword1: true, sword2: false },
    peaks: [
      { wn: 2970, depth: 74, width: 30, shape: 'gauss', label: 'Mũi C–H rất sâu (bẫy!)' },
      { wn: 2935, depth: 62, width: 26, shape: 'gauss', label: 'Mũi C–H (bẫy!)' },
      { wn: 1718, depth: 89, width: 19, shape: 'lorentz', label: 'Kiếm 1: C=O' },
      { wn: 1460, depth: 36, width: 22, shape: 'gauss' },
      { wn: 1368, depth: 44, width: 20, shape: 'gauss' },
      { wn: 1175, depth: 28, width: 22, shape: 'gauss' },
    ],
    wizardSteps: [
      {
        step: 1,
        shortTitle: '1. Quét Lưỡi O–H',
        title: 'Bước 1 · Soi kỹ vùng 3200–3650 cm⁻¹ vs ~2970 cm⁻¹',
        exclusiveBands: ['tongue_alc'],
        comboAfterStep: { tongue: false, teeth: false, sword1: false, sword2: false },
        finding: 'KHÔNG có Lưỡi O–H (2970 cm⁻¹ là bẫy C–H nhọn!)',
        text: 'Mũi ở 2970 cm⁻¹ cắm rất sâu nhưng NHỌN & HẸP (nằm dưới 3000 cm⁻¹) → đó là C–H, KHÔNG phải Lưỡi O–H!',
      },
      {
        step: 2,
        shortTitle: '2. Quét Kiếm C=O',
        title: 'Bước 2 · Quét vùng 1650–1780 cm⁻¹ (Kiếm 1: C=O)',
        exclusiveBands: ['sword1'],
        comboAfterStep: { tongue: false, teeth: false, sword1: true, sword2: false },
        finding: 'CÓ 1 thanh Kiếm C=O cực sắc ở 1718 cm⁻¹',
        text: 'Một thanh Kiếm C=O cực sắc cắm sâu ở 1718 cm⁻¹!',
      },
      {
        step: 3,
        shortTitle: '3. Soi Kiếm 2 C–O',
        title: 'Bước 3 · Kiểm tra 2 răng thỏ –CHO & Kiếm 2 C–O',
        exclusiveBands: ['sword2'],
        comboAfterStep: { tongue: false, teeth: false, sword1: true, sword2: false },
        finding: 'KHÔNG có 2 răng thỏ và KHÔNG có Kiếm 2 C–O sâu',
        text: 'Không có 2 răng thỏ ở 2695–2830 cm⁻¹, không có Kiếm 2 C–O mạnh quanh ~1200 cm⁻¹.',
      },
      {
        step: 4,
        shortTitle: '4. Chốt chất',
        title: 'Bước 4 · Chốt tên nhóm chức',
        exclusiveBands: ['sword1'],
        comboAfterStep: { tongue: false, teeth: false, sword1: true, sword2: false },
        finding: 'Chốt: Ketone · Butanone (CH₃COC₂H₅)',
        text: 'Ketone keo kiệt chỉ cho duy nhất 1 thanh Kiếm C=O (1718 cm⁻¹) ⇒ Chốt ngay: Ketone (Butanone · CH₃COC₂H₅)!',
      },
    ],
    summary: 'Bẫy kinh điển: mũi C–H (~2970 cm⁻¹) dù rất sâu vẫn nhọn & hẹp, luôn nằm < 3000 cm⁻¹ ≠ Lưỡi O–H tù rộng ở 3200–3650 cm⁻¹.',
  },
];

/** 6 chất đại diện (giữ nguyên để tương thích) */
export const IR_STEP2_SPECTRA = IR_LAB_SPECTRA.filter((s) => s.isRepresentative);

/**
 * Ngân hàng Bước 4 — LEVEL 1 (Dễ · Phổ sạch, 2–3 lựa chọn nhanh, câu cũ chuyển vào nút Gợi ý)
 */
export const IR_LEVEL1_QUESTIONS = [
  {
    id: 'l1_1',
    spectrumId: 'ir_lab_ethanol',
    prompt: 'Phổ này thuộc loại chất nào?',
    options: [
      { id: 'alcohol', label: 'Alcohol (R–OH)' },
      { id: 'ketone', label: 'Ketone (R–CO–R′)' },
      { id: 'acid', label: 'Carboxylic acid (R–COOH)' },
    ],
    correctId: 'alcohol',
    hintBands: ['tongue_alc', 'sword1'],
    hintText: 'Có 1 dải tù bầu rộng ở ~3340 cm⁻¹ (vùng 3200–3650 cm⁻¹) và vùng 1650–1780 cm⁻¹ phẳng lỳ (không có Kiếm C=O).',
    explain: 'Chỉ có 1 Lưỡi O–H bầu rộng (3340 cm⁻¹) và KHÔNG có Kiếm C=O (1650–1780 cm⁻¹) ⇒ Chắc chắn là Alcohol (Ethanol · CH₃CH₂OH).',
  },
  {
    id: 'l1_2',
    spectrumId: 'ir_lab_acetone',
    prompt: 'Phổ này thuộc loại chất nào?',
    options: [
      { id: 'alcohol', label: 'Alcohol (R–OH)' },
      { id: 'ketone', label: 'Ketone (R–CO–R′)' },
    ],
    correctId: 'ketone',
    hintBands: ['sword1'],
    hintText: 'Vùng 3200–3650 cm⁻¹ phẳng lỳ, chỉ có duy nhất 1 mũi nhọn cắm rất sâu ở 1715 cm⁻¹. Thần chú: "Ketone keo kiệt, chỉ cho một thanh kiếm"!',
    explain: 'Duy nhất 1 thanh Kiếm C=O ở 1715 cm⁻¹, vùng 3200–3650 cm⁻¹ phẳng lỳ ⇒ Ketone (Acetone · CH₃COCH₃).',
  },
  {
    id: 'l1_3',
    spectrumId: 'ir_lab_acetic',
    prompt: 'Phổ này thuộc loại chất nào?',
    options: [
      { id: 'alcohol', label: 'Alcohol (R–OH)' },
      { id: 'acid', label: 'Carboxylic acid (R–COOH)' },
      { id: 'ester', label: 'Ester (R–COO–R′)' },
    ],
    correctId: 'acid',
    hintBands: ['tongue_acid', 'sword1'],
    hintText: 'Phổ có Lưỡi O–H siêu béo trải rộng 2500–3300 cm⁻¹ (trùm cả mũi C–H) đi kèm Kiếm C=O sâu ở 1715 cm⁻¹.',
    explain: 'Lưỡi O–H cực rộng 2500–3300 cm⁻¹ + Kiếm C=O 1715 cm⁻¹ ⇒ Carboxylic acid (Acetic acid · CH₃COOH).',
  },
  {
    id: 'l1_4',
    spectrumId: 'ir_lab_ethyl_acetate',
    prompt: 'Phổ này thuộc loại chất nào?',
    options: [
      { id: 'ester', label: 'Ester (R–COO–R′)' },
      { id: 'acid', label: 'Carboxylic acid (R–COOH)' },
      { id: 'alcohol', label: 'Alcohol (R–OH)' },
    ],
    correctId: 'ester',
    hintBands: ['sword1', 'sword2'],
    hintText: 'Phổ có cặp "Song kiếm" cực sâu ở 1742 cm⁻¹ (C=O) và 1240 cm⁻¹ (C–O), vùng 3200–3650 cm⁻¹ phẳng lỳ.',
    explain: 'Song kiếm C=O (1742 cm⁻¹) + C–O rất mạnh (1240 cm⁻¹) và không có Lưỡi O–H ⇒ Ester (Ethyl acetate · CH₃COOC₂H₅).',
  },
  {
    id: 'l1_5',
    spectrumId: 'ir_lab_propanal',
    prompt: 'Phổ này thuộc loại chất nào?',
    options: [
      { id: 'aldehyde', label: 'Aldehyde (R–CHO)' },
      { id: 'ketone', label: 'Ketone (R–CO–R′)' },
      { id: 'ester', label: 'Ester (R–COO–R′)' },
    ],
    correctId: 'aldehyde',
    hintBands: ['sword1', 'teeth_cho'],
    hintText: 'Có Kiếm C=O sâu ở 1730 cm⁻¹ kèm cặp "2 răng thỏ" nhọn sắc ở 2820 & 2725 cm⁻¹ (vùng 2695–2830 cm⁻¹) ngay cạnh mũi C–H.',
    explain: 'Kiếm C=O (~1730 cm⁻¹) + 2 răng thỏ –CHO (2725 & 2820 cm⁻¹) ⇒ Aldehyde (Propanal · CH₃CH₂CHO).',
  },
  {
    id: 'l1_6',
    spectrumId: 'ir_lab_propylamine',
    prompt: 'Phổ này thuộc loại chất nào?',
    options: [
      { id: 'amine', label: 'Amine bậc 1 (R–NH₂)' },
      { id: 'alcohol', label: 'Alcohol (R–OH)' },
      { id: 'aldehyde', label: 'Aldehyde (R–CHO)' },
    ],
    correctId: 'amine',
    hintBands: ['teeth_nh'],
    hintText: 'Vùng 3250–3500 cm⁻¹ mọc 2 mũi răng nhỏ nhọn (không tù rộng), vùng 1650–1780 cm⁻¹ trống trơn: 2 răng = nhóm –NH₂.',
    explain: '2 mũi răng N–H nhọn ở 3375 & 3295 cm⁻¹ và không có Kiếm C=O ⇒ Amine bậc 1 (Propylamine · CH₃CH₂CH₂NH₂).',
  },
];

/**
 * Ngân hàng Bước 4 — LEVEL 2 (Trung bình · Đủ 6 nhóm chức + bẫy C–H ~2950 cm⁻¹ sâu, mô tả dấu hiệu chuyển vào Gợi ý)
 */
export const IR_LEVEL2_QUESTIONS = [
  {
    id: 'l2_1',
    spectrumId: 'ir_lab_butanone',
    prompt: 'Phổ này thuộc loại chất nào?',
    correctId: 'ketone',
    hintText: 'Cẩn thận bẫy mũi sâu gần 2970 cm⁻¹ (< 3000 cm⁻¹ là C–H)! Soi vùng 3200–3650 cm⁻¹ và vùng 1650–1780 cm⁻¹.',
    explain: 'Mũi 2970 cm⁻¹ nhọn & hẹp (< 3000 cm⁻¹) chỉ là C–H, KHÔNG phải Lưỡi O–H! Phổ chỉ có 1 Kiếm C=O (1718 cm⁻¹) ⇒ Ketone (Butanone).',
  },
  {
    id: 'l2_2',
    spectrumId: 'ir_lab_diethylamine',
    prompt: 'Phổ này thuộc loại chất nào?',
    correctId: 'amine',
    hintText: 'Quan sát kỹ vùng 3250–3500 cm⁻¹ (mũi nhọn nhỏ) và tránh bẫy C–H ở 2965 cm⁻¹.',
    explain: 'Có đúng 1 mũi răng nhỏ nhọn ở 3315 cm⁻¹ (nhóm –NH– bậc 2) và vùng 1650–1780 cm⁻¹ phẳng lỳ ⇒ Amine (Diethylamine · (C₂H₅)₂NH).',
  },
  {
    id: 'l2_3',
    spectrumId: 'ir_lab_ethyl_acetate',
    prompt: 'Phổ này thuộc loại chất nào?',
    correctId: 'ester',
    hintText: 'Phân biệt trong bộ 3 có Kiếm C=O (Ketone / Aldehyde / Ester): soi thêm vùng 2695–2830 cm⁻¹ và 1000–1300 cm⁻¹.',
    explain: 'Không Lưỡi O–H, không 2 răng thỏ; có đủ Song kiếm C=O (1742 cm⁻¹) + C–O rất mạnh (1240 cm⁻¹) ⇒ Ester (CH₃COOC₂H₅).',
  },
  {
    id: 'l2_4',
    spectrumId: 'ir_lab_propanal',
    prompt: 'Phổ này thuộc loại chất nào?',
    correctId: 'aldehyde',
    hintText: 'Có Kiếm C=O cắm sâu ở 1730 cm⁻¹ — hãy soi kỹ vùng 2695–2830 cm⁻¹ ngay sát bên phải mũi C–H.',
    explain: 'Cặp "2 răng thỏ" ở 2820 & 2725 cm⁻¹ đi cùng Kiếm C=O (1730 cm⁻¹) xác nhận chắc chắn Aldehyde (Propanal · CH₃CH₂CHO).',
  },
  {
    id: 'l2_5',
    spectrumId: 'ir_lab_acetic',
    prompt: 'Phổ này thuộc loại chất nào?',
    correctId: 'acid',
    hintText: 'Quan sát cả vùng 2500–3300 cm⁻¹ lẫn 1650–1780 cm⁻¹ để phân biệt với Alcohol.',
    explain: 'Lưỡi O–H siêu rộng 2500–3300 cm⁻¹ trùm cả C–H kết hợp Kiếm C=O (1715 cm⁻¹) ⇒ Carboxylic acid (CH₃COOH).',
  },
  {
    id: 'l2_6',
    spectrumId: 'ir_lab_ethanol',
    prompt: 'Phổ này thuộc loại chất nào?',
    correctId: 'alcohol',
    hintText: 'Quan sát dải tù bầu rộng ở 3200–3650 cm⁻¹ và kiểm tra vùng 1650–1780 cm⁻¹.',
    explain: 'Lưỡi O–H bầu rộng như đáy bát ở 3340 cm⁻¹ và vùng 1650–1780 cm⁻¹ phẳng lỳ ⇒ Alcohol (Ethanol · CH₃CH₂OH).',
  },
  {
    id: 'l2_7',
    spectrumId: 'ir_lab_propylamine',
    prompt: 'Phổ này thuộc loại chất nào?',
    correctId: 'amine',
    hintText: 'Phân biệt giữa Lưỡi O–H bầu rộng (Alcohol) và 2 mũi Răng N–H nhỏ nhọn ở 3250–3500 cm⁻¹ (Amine).',
    explain: '2 mũi răng nhỏ nhọn ở 3375 & 3295 cm⁻¹ (không bầu rộng như O–H), không có C=O ⇒ Amine bậc 1 (CH₃CH₂CH₂NH₂).',
  },
  {
    id: 'l2_8',
    spectrumId: 'ir_lab_acetone',
    prompt: 'Phổ này thuộc loại chất nào?',
    correctId: 'ketone',
    hintText: 'Mũi ~2930 cm⁻¹ cắm khá sâu là C–H (< 3000 cm⁻¹) — kiểm tra vùng 3200–3650 cm⁻¹ và số thanh kiếm!',
    explain: 'Vùng 3200–3650 cm⁻¹ phẳng lỳ (2930 cm⁻¹ là C–H), chỉ có duy nhất 1 thanh Kiếm C=O (1715 cm⁻¹) ⇒ Ketone (Acetone · CH₃COCH₃).',
  },
];

/**
 * Ngân hàng Bước 4 — LEVEL 3 (Khó · KHÔNG bật sẵn overlay · Kết hợp CTPT + Phổ IR → chọn CTCT)
 * Câu l3_2, l3_6, l3_7, l3_8 chỉ giữ CTPT và câu hỏi, phần nhắc số sóng chuyển vào Gợi ý; l3_5 bỏ CH₃CHO.
 */
export const IR_LEVEL3_QUESTIONS = [
  {
    id: 'l3_1',
    spectrumId: 'ir_lab_acetone',
    molecularFormula: 'C₃H₆O',
    prompt: 'Hợp chất X có CTPT C₃H₆O và phổ IR dưới đây. Công thức cấu tạo đúng của X là:',
    options: [
      { id: 'ch3coch3', label: 'CH₃COCH₃ (Acetone)' },
      { id: 'ch3ch2cho', label: 'CH₃CH₂CHO (Propanal)' },
      { id: 'ch2chch2oh', label: 'CH₂=CH–CH₂OH (Allyl alcohol)' },
    ],
    correctId: 'ch3coch3',
    hintText: 'Soi vùng 3200–3650 cm⁻¹ (O–H), vùng 1650–1780 cm⁻¹ (C=O) và vùng 2695–2830 cm⁻¹ (2 răng thỏ –CHO).',
    explain: 'C₃H₆O có 3 đồng phân phổ biến: phổ KHÔNG có Lưỡi O–H (loại alcohol), KHÔNG có 2 răng thỏ 2695–2830 cm⁻¹ (loại Propanal), chỉ có duy nhất 1 Kiếm C=O (1715 cm⁻¹) ⇒ CH₃COCH₃!',
  },
  {
    id: 'l3_2',
    spectrumId: 'ir_lab_propanal',
    molecularFormula: 'C₃H₆O',
    prompt: 'Hợp chất X có CTPT C₃H₆O và phổ IR dưới đây. Công thức cấu tạo đúng của X là:',
    options: [
      { id: 'ch3coch3', label: 'CH₃COCH₃ (Acetone)' },
      { id: 'ch3ch2cho', label: 'CH₃CH₂CHO (Propanal)' },
      { id: 'ch2chch2oh', label: 'CH₂=CH–CH₂OH (Allyl alcohol)' },
    ],
    correctId: 'ch3ch2cho',
    hintText: 'Phổ IR xuất hiện thêm đặc trưng ở 2725 & 2820 cm⁻¹ (vùng 2695–2830 cm⁻¹).',
    explain: 'Có Kiếm C=O (1730 cm⁻¹) kèm cặp "2 răng thỏ" ở 2820 & 2725 cm⁻¹ ⇒ chắc chắn là Aldehyde CH₃CH₂CHO (Propanal)!',
  },
  {
    id: 'l3_3',
    spectrumId: 'ir_lab_acetic',
    molecularFormula: 'C₂H₄O₂',
    prompt: 'Hợp chất Y có CTPT C₂H₄O₂ và phổ IR sau. Công thức cấu tạo đúng của Y là:',
    options: [
      { id: 'ch3cooh', label: 'CH₃COOH (Acetic acid)' },
      { id: 'hcooch3', label: 'HCOOCH₃ (Methyl formate)' },
      { id: 'hoch2cho', label: 'HO–CH₂–CHO (Hydroxyacetaldehyde)' },
    ],
    correctId: 'ch3cooh',
    hintText: 'Kiểm tra dải O–H cực rộng 2500–3300 cm⁻¹ đi kèm C=O ở 1650–1780 cm⁻¹.',
    explain: 'C₂H₄O₂: có Lưỡi O–H siêu rộng 2500–3300 cm⁻¹ trùm cả C–H + Kiếm C=O (1715 cm⁻¹) ⇒ CH₃COOH (loại ester HCOOCH₃ vì ester không có Lưỡi O–H).',
  },
  {
    id: 'l3_4',
    spectrumId: 'ir_lab_ethyl_acetate',
    molecularFormula: 'C₄H₈O₂',
    prompt: 'Hợp chất Z có CTPT C₄H₈O₂ và phổ IR sau. Công thức cấu tạo đúng của Z là:',
    options: [
      { id: 'ch3cooc2h5', label: 'CH₃COOC₂H₅ (Ethyl acetate)' },
      { id: 'c3h7cooh', label: 'CH₃CH₂CH₂COOH (Butanoic acid)' },
      { id: 'hoch2ch2coch3', label: 'HO–CH₂CH₂–COCH₃' },
    ],
    correctId: 'ch3cooc2h5',
    hintText: 'Vùng 3200–3650 cm⁻¹ phẳng lỳ, kiểm tra cặp song kiếm C=O (1650–1780) và C–O (1000–1300).',
    explain: 'C₄H₈O₂: vùng 3200–3650 cm⁻¹ phẳng lỳ (loại acid & hợp chất có –OH), có Song kiếm C=O (1742 cm⁻¹) + C–O cực sâu (1240 cm⁻¹) ⇒ Ester CH₃COOC₂H₅!',
  },
  {
    id: 'l3_5',
    spectrumId: 'ir_lab_ethanol',
    molecularFormula: 'C₂H₆O',
    prompt: 'Hợp chất E có CTPT C₂H₆O và phổ IR dưới đây. Công thức cấu tạo đúng của E là:',
    options: [
      { id: 'ch3ch2oh', label: 'CH₃CH₂OH (Ethanol)' },
      { id: 'ch3och3', label: 'CH₃–O–CH₃ (Dimethyl ether)' },
    ],
    correctId: 'ch3ch2oh',
    hintText: 'Soi vùng 3200–3650 cm⁻¹ xem có Lưỡi O–H bầu rộng hay không.',
    explain: 'C₂H₆O chỉ có 2 đồng phân là Ethanol và Dimethyl ether: thấy ngay Lưỡi O–H bầu rộng ở 3340 cm⁻¹ ⇒ CH₃CH₂OH (ether không có O–H).',
  },
  {
    id: 'l3_6',
    spectrumId: 'ir_lab_propylamine',
    molecularFormula: 'C₃H₉N',
    prompt: 'Hợp chất A có CTPT C₃H₉N và phổ IR sau. Công thức cấu tạo đúng của A là:',
    options: [
      { id: 'c3h7nh2', label: 'CH₃CH₂CH₂NH₂ (Propylamine · bậc 1)' },
      { id: 'ch3nhc2h5', label: 'CH₃–NH–C₂H₅ (Ethylmethylamine · bậc 2)' },
      { id: 'nch3_3', label: '(CH₃)₃N (Trimethylamine · bậc 3)' },
    ],
    correctId: 'c3h7nh2',
    hintText: 'Dựa vào số mũi răng N–H ở vùng 3250–3500 cm⁻¹ để xác định bậc amine.',
    explain: 'Đếm răng ở 3375 & 3295 cm⁻¹: có đúng 2 mũi răng nhọn ⇒ nhóm –NH₂ (Amine bậc 1 · CH₃CH₂CH₂NH₂)!',
  },
  {
    id: 'l3_7',
    spectrumId: 'ir_lab_diethylamine',
    molecularFormula: 'C₄H₁₁N',
    prompt: 'Hợp chất B có CTPT C₄H₁₁N và phổ IR sau. Công thức cấu tạo đúng của B là:',
    options: [
      { id: 'c4h9nh2', label: 'CH₃(CH₂)₃NH₂ (Butylamine · bậc 1)' },
      { id: 'c2h5_2nh', label: '(C₂H₅)₂NH (Diethylamine · bậc 2)' },
      { id: 'c2h5nch3_2', label: 'C₂H₅N(CH₃)₂ (Amine · bậc 3)' },
    ],
    correctId: 'c2h5_2nh',
    hintText: 'Chú ý số mũi răng N–H ở ~3315 cm⁻¹ (vùng 3250–3500 cm⁻¹).',
    explain: 'Có đúng 1 mũi răng N–H nhọn ở 3315 cm⁻¹ ⇒ Amine bậc 2 có 1 H gắn N: (C₂H₅)₂NH!',
  },
  {
    id: 'l3_8',
    spectrumId: 'ir_lab_butanone',
    molecularFormula: 'C₄H₈O',
    prompt: 'Hợp chất K có CTPT C₄H₈O và phổ IR sau. Công thức cấu tạo đúng của K là:',
    options: [
      { id: 'ch3coc2h5', label: 'CH₃COC₂H₅ (Butanone)' },
      { id: 'c3h7cho', label: 'CH₃CH₂CH₂CHO (Butanal)' },
      { id: 'butenol', label: 'CH₂=CH–CH₂CH₂OH (But-3-en-1-ol)' },
    ],
    correctId: 'ch3coc2h5',
    hintText: 'Cẩn thận bẫy mũi sâu ở 2970 cm⁻¹ (C–H nhọn < 3000 cm⁻¹); soi vùng 3200–3650 và 2695–2830 cm⁻¹.',
    explain: '2970 cm⁻¹ là C–H nhọn (vùng 3200–3650 phẳng lỳ → loại alcohol), không có 2 răng thỏ 2695–2830 (loại Butanal), chỉ có 1 Kiếm C=O ở 1718 cm⁻¹ ⇒ CH₃COC₂H₅!',
  },
];

/** Giữ lại alias tương thích nếu nơi khác import */
export const IR_LIGHTNING_REFLEX_PROMPTS = IR_LEVEL1_QUESTIONS;

/**
 * Hàm tính độ truyền qua %T tại bất kỳ số sóng wn (cm⁻¹) nào trên phổ [4000 → 500].
 * Dùng kết hợp Gaussian (C–H), Lorentzian (mũi sắc C=O, N–H, –CHO, C–O) và hàm rộng bầu (Lưỡi O–H)
 * cộng nhiễu tự nhiên nhỏ có kiểm soát ở vùng vân tay (< 1500 cm⁻¹).
 */
export function evaluateIRTransmittance(spectrum, wn) {
  if (!spectrum) return 96;
  const seed = spectrum.seed || 17;
  let tr = 96.2 - Math.sin(wn * 0.017 + seed) * 0.55 - Math.cos(wn * 0.008 + seed * 0.4) * 0.45;

  for (const p of spectrum.peaks || []) {
    const dx = (wn - p.wn) / p.width;
    if (p.shape === 'broad') {
      const core = Math.exp(-Math.pow(Math.abs(dx), 2.3) * 0.9);
      const skirt = 0.16 / (1 + dx * dx * 1.4);
      tr -= p.depth * Math.min(1, core * 0.9 + skirt);
    } else if (p.shape === 'lorentz') {
      const lor = 1 / (1 + dx * dx * 1.6);
      const gau = Math.exp(-dx * dx * 1.8);
      tr -= p.depth * (0.55 * lor + 0.45 * gau);
    } else {
      tr -= p.depth * Math.exp(-dx * dx * 1.35);
    }
  }

  if (wn < 1500) {
    const fade = Math.min(1, (1500 - wn) / 260);
    const wave1 = Math.pow(Math.abs(Math.sin(wn * 0.043 + seed * 1.3)), 3) * 15;
    const wave2 = Math.pow(Math.abs(Math.cos(wn * 0.071 + seed * 0.7)), 4) * 11;
    const wave3 = Math.pow(Math.abs(Math.sin(wn * 0.115 + seed * 2.1)), 5) * 8;
    tr -= fade * (wave1 + wave2 + wave3);
  }

  return Math.max(4, Math.min(97.5, tr));
}

/**
 * Sinh chuỗi SVG path mượt từ 4000 → 500 cm⁻¹ (bước 5 cm⁻¹ = 701 điểm).
 */
export function buildIRCurvePath(spectrum, wnToX, tToY, step = 5) {
  if (!spectrum) return '';
  const parts = [];
  for (let wn = 4000; wn >= 500; wn -= step) {
    const t = evaluateIRTransmittance(spectrum, wn);
    parts.push(`${wn === 4000 ? 'M' : 'L'} ${wnToX(wn).toFixed(1)} ${tToY(t).toFixed(1)}`);
  }
  return parts.join(' ');
}

/**
 * Cây quyết định nhận diện 6 loại chất hữu cơ từ 4 ô checklist:
 * { tongue: Lưỡi O–H, teeth: Răng N–H hoặc –CHO, sword1: Kiếm 1 C=O, sword2: Kiếm 2 C–O }
 */
export function classifyIRChecklist({ tongue = false, teeth = false, sword1 = false, sword2 = false }) {
  if (!tongue && !teeth && !sword1 && !sword2) {
    return {
      groupId: null,
      label: 'Chưa tick đặc trưng nào',
      note: 'Hãy làm theo thần chú: Tìm Lưỡi → Tìm Kiếm → Đếm Răng!',
    };
  }
  if (tongue && sword1) {
    return {
      groupId: 'acid',
      label: 'Carboxylic acid (–COOH)',
      note: 'Lưỡi O–H rất rộng (2500–3300 cm⁻¹) + Kiếm 1 C=O (1650–1780 cm⁻¹).',
    };
  }
  if (tongue && !sword1) {
    return {
      groupId: 'alcohol',
      label: 'Alcohol (–OH)',
      note: 'Có Lưỡi O–H bầu rộng (3200–3650 cm⁻¹) và KHÔNG có Kiếm C=O.',
    };
  }
  if (sword1 && teeth) {
    return {
      groupId: 'aldehyde',
      label: 'Aldehyde (–CHO)',
      note: 'Có Kiếm 1 C=O (1650–1780 cm⁻¹) + 2 răng thỏ –CHO (2695–2830 cm⁻¹), không có Lưỡi O–H.',
    };
  }
  if (sword1 && sword2) {
    return {
      groupId: 'ester',
      label: 'Ester (–COO–)',
      note: 'Có đủ 2 Kiếm: Kiếm 1 C=O (~1740 cm⁻¹) + Kiếm 2 C–O (~1200 cm⁻¹), không có Lưỡi O–H.',
    };
  }
  if (sword1 && !tongue && !teeth && !sword2) {
    return {
      groupId: 'ketone',
      label: 'Ketone (–CO–)',
      note: 'Ketone keo kiệt — chỉ cho duy nhất 1 thanh Kiếm C=O (~1715 cm⁻¹)!',
    };
  }
  if (teeth && !sword1) {
    return {
      groupId: 'amine',
      label: 'Amine (–NH₂ / –NH–)',
      note: 'Có Răng N–H (3250–3500 cm⁻¹) và KHÔNG có Kiếm C=O.',
    };
  }
  return {
    groupId: null,
    label: 'Tổ hợp chưa đặc trưng (chỉ có C–O)',
    note: 'Chỉ có C–O trong vùng vân tay chưa đủ chốt — hãy kiểm tra thêm vùng 3200–3650 và 1650–1780 cm⁻¹!',
  };
}
