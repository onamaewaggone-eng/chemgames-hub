// ==================== DỮ LIỆU & HÀM LÕI MÔ PHỎNG CHƯƠNG 7: NHÓM HALOGEN & HYDROGEN HALIDE ====================
// Chuẩn Hóa 10 KNTT (GDPT 2018) · Thuần Hóa học: 100% Unicode, 0% LaTeX, 0% mã màu HEX, 0% class CSS.
// Số oxi hóa viết đúng quy ước dấu trước, số sau (+6, +4, 0, -2, -1).

// =================================================================================================
// TRẠM 1 — BÀN THÍ NGHIỆM ĐẨY HALOGEN & NHẬN BIẾT AgNO₃ TỰ DO
// =================================================================================================

export const HALOGEN_LAB_REAGENTS = [
  { id: 'F₂', label: 'Khí F₂', subtitle: 'Oxi hóa cực mạnh (bẫy H₂O)', kind: 'halogen', rank: 4 },
  { id: 'Cl₂', label: 'Nước Cl₂', subtitle: 'Đẩy được Br⁻, I⁻', kind: 'halogen', rank: 3 },
  { id: 'Br₂', label: 'Nước Br₂', subtitle: 'Đẩy được I⁻', kind: 'halogen', rank: 2 },
  { id: 'I₂', label: 'Dung dịch I₂', subtitle: 'Oxi hóa yếu nhất', kind: 'halogen', rank: 1 },
  { id: 'AgNO₃', label: 'Dung dịch AgNO₃', subtitle: 'Nhận biết 4 ion X⁻', kind: 'silver', rank: 0 },
];

export const HALIDE_SALT_SOLUTIONS = [
  { id: 'NaF', label: 'NaF (aq)', ion: 'F⁻', halogen: 'F₂', rank: 4 },
  { id: 'NaCl', label: 'NaCl (aq)', ion: 'Cl⁻', halogen: 'Cl₂', rank: 3 },
  { id: 'NaBr', label: 'NaBr (aq)', ion: 'Br⁻', halogen: 'Br₂', rank: 2 },
  { id: 'NaI', label: 'NaI (aq)', ion: 'I⁻', halogen: 'I₂', rank: 1 },
];

/**
 * Hằng số dùng chung cho năng lượng liên kết H–X (kJ/mol) theo SGK KNTT (Phần 3.6).
 * Dùng chung ở phần Lý thuyết, hình vẽ và Trạm 3.
 */
export const HX_BOND_ENERGIES = {
  HF: 565,
  HCl: 432,
  HBr: 366,
  HI: 297,
};

const HEXANE_TONE_BY_HALOGEN = {
  'Cl₂': { key: 'cl2_pale_green', label: 'Tầng Hexane trên: vàng lục rất nhạt (Cl₂)' },
  'Br₂': { key: 'br2_orange_red', label: 'Tầng Hexane trên: nâu đỏ / da cam đậm (Br₂)' },
  'I₂': { key: 'i2_violet', label: 'Tầng Hexane trên: tím hồng đặc trưng (I₂)' },
};

/**
 * Mô phỏng hóa học cho Trạm 1: chọn Thuốc thử (F₂, Cl₂, Br₂, I₂, AgNO₃) + Ống nghiệm muối (NaF, NaCl, NaBr, NaI)
 * kèm 3 công tắc phụ trợ: withHexane (tách tầng), hexaneShaken (đã lắc & để yên chiết sang hexane), withStarch (hồ tinh bột), withSunlight (chiếu ánh sáng).
 */
export function simulateHalogenTubeExperiment({
  reagent = 'Cl₂',
  salt = 'NaBr',
  withHexane = false,
  hexaneShaken = true,
  withStarch = false,
  withSunlight = false,
} = {}) {
  const reagentObj = HALOGEN_LAB_REAGENTS.find((r) => r.id === reagent) || HALOGEN_LAB_REAGENTS[1];
  const saltObj = HALIDE_SALT_SOLUTIONS.find((s) => s.id === salt) || HALIDE_SALT_SOLUTIONS[2];

  // 1) BẪY KINH ĐIỂN: F₂ vào bất kỳ dung dịch muối halide nào (NaF, NaCl, NaBr, NaI)
  if (reagentObj.id === 'F₂') {
    return {
      reagent: reagentObj.id,
      salt: saltObj.id,
      kind: 'halogen',
      reacted: true,
      displacedHalogen: null,
      freeHalogenInTube: null,
      hasGas: true,
      gasFormula: 'O₂↑',
      hasPrecipitate: false,
      precipitateFormula: null,
      precipitateKey: null,
      liquidToneKey: 'clear_bubbling',
      hexaneLayerKey: withHexane ? 'clear_organic' : null,
      hexaneLabel: withHexane ? 'Tầng Hexane trên: không màu (không có Cl₂/Br₂/I₂ sinh ra)' : null,
      starchBlue: false,
      sunlightDarkened: false,
      trapType: 'f2_water_trap',
      equation: '2F₂ + 2H₂O → 4HF + O₂↑',
      phenomenon: 'Sủi bọt khí không màu O₂↑ mãnh liệt ngay khi khí F₂ tiếp xúc dung dịch!',
      explanation:
        'Trong dãy tính oxi hóa F₂ > Cl₂ > Br₂ > I₂, F₂ mạnh nhất nhưng KHÔNG đẩy được Cl₂, Br₂, I₂ ra khỏi dung dịch muối vì F₂ phản ứng mãnh liệt ngay với dung môi nước (H₂O) giải phóng khí O₂↑.',
      trapWarning: `Bẫy F₂ trong dung dịch! Dù F₂ có tính oxi hóa mạnh hơn ${saltObj.halogen}, tuyệt đối KHÔNG viết F₂ đẩy muối ${saltObj.id} trong nước — thực tế F₂ bốc cháy/oxi hóa nước tạo HF và O₂↑.`,
    };
  }

  // 2) THUỐC THỬ AgNO₃: Nhận biết 4 ion F⁻, Cl⁻, Br⁻, I⁻
  if (reagentObj.id === 'AgNO₃') {
    if (saltObj.id === 'NaF') {
      return {
        reagent: 'AgNO₃',
        salt: 'NaF',
        kind: 'silver',
        reacted: false,
        displacedHalogen: null,
        freeHalogenInTube: null,
        hasGas: false,
        gasFormula: null,
        hasPrecipitate: false,
        precipitateFormula: null,
        precipitateKey: null,
        liquidToneKey: 'clear',
        hexaneLayerKey: withHexane ? 'clear_organic' : null,
        hexaneLabel: withHexane ? 'Tầng Hexane trên: không màu (không tách halogen đơn chất)' : null,
        starchBlue: false,
        sunlightDarkened: false,
        trapType: 'agf_soluble_trap',
        equation: 'AgNO₃ + NaF → Không tạo kết tủa (AgF tan tốt trong nước)',
        phenomenon: 'Dung dịch vẫn trong suốt, KHÔNG xuất hiện kết tủa.',
        explanation:
          'Khác với AgCl (↓ trắng), AgBr (↓ vàng nhạt) và AgI (↓ vàng đậm), muối AgF tan tốt trong nước nên không tạo kết tủa và cũng không có kết tủa bị hóa đen khi chiếu sáng.',
        trapWarning:
          'Bẫy AgF tan! Học sinh rất hay nhầm cả 4 ion halide đều kết tủa với AgNO₃ — nhớ thang chuẩn: AgF tan (không ↓), AgCl ↓ trắng, AgBr ↓ vàng nhạt, AgI ↓ vàng đậm.',
      };
    }

    const silverMap = {
      NaCl: {
        formula: 'AgCl',
        colorName: 'trắng',
        key: 'agcl_white',
        sunEq: '2AgCl (ánh sáng) → 2Ag↓ (đen) + Cl₂↑',
      },
      NaBr: {
        formula: 'AgBr',
        colorName: 'vàng nhạt',
        key: 'agbr_pale_yellow',
        sunEq: '2AgBr (ánh sáng) → 2Ag↓ (đen) + Br₂',
      },
      NaI: {
        formula: 'AgI',
        colorName: 'vàng đậm',
        key: 'agi_deep_yellow',
        sunEq: '2AgI (ánh sáng) → 2Ag↓ (sẫm đen) + I₂',
      },
    };
    const meta = silverMap[saltObj.id];
    const baseEq = `AgNO₃ + ${saltObj.id} → ${meta.formula}↓ (${meta.colorName}) + NaNO₃`;

    return {
      reagent: 'AgNO₃',
      salt: saltObj.id,
      kind: 'silver',
      reacted: true,
      displacedHalogen: null,
      freeHalogenInTube: null,
      hasGas: false,
      gasFormula: null,
      hasPrecipitate: true,
      precipitateFormula: meta.formula,
      precipitateKey: withSunlight ? 'dark_ag' : meta.key,
      liquidToneKey: 'clear_precip',
      hexaneLayerKey: withHexane ? 'clear_organic' : null,
      hexaneLabel: withHexane ? 'Tầng Hexane trên: không màu (kết tủa AgX nằm ở đáy lớp nước)' : null,
      starchBlue: false,
      sunlightDarkened: Boolean(withSunlight),
      trapType: null,
      equation: withSunlight ? `${baseEq}  |  ${meta.sunEq}` : baseEq,
      phenomenon: withSunlight
        ? `Tạo kết tủa ${meta.formula} (${meta.colorName}), dưới ánh sáng kết tủa phân hủy nhanh chuyển sang màu xám đen (Ag kim loại).`
        : `Xuất hiện kết tủa ${meta.formula} màu ${meta.colorName} lắng xuống đáy ống nghiệm.`,
      explanation: `Ion Ag⁺ kết hợp với ${saltObj.ion} tạo kết tủa ${meta.formula} màu ${meta.colorName} (thang đậm dần: AgCl trắng → AgBr vàng nhạt → AgI vàng đậm).${withSunlight ? ' Ngoài ánh sáng, muối AgX kém bền bị quang phân tạo lớp Ag kim loại màu sẫm đen (ứng dụng trong phim ảnh cổ điển).' : ''}`,
      trapWarning: null,
    };
  }

  // 3) HALOGEN Cl₂, Br₂, I₂ vào dung dịch muối NaF, NaCl, NaBr, NaI
  const canDisplace = reagentObj.rank > saltObj.rank;

  if (canDisplace) {
    const displaced = saltObj.halogen; // 'Br₂' hoặc 'I₂'
    const hexInfo = HEXANE_TONE_BY_HALOGEN[displaced];
    const starchBlue = Boolean(withStarch && displaced === 'I₂');
    const extractedToHexane = Boolean(withHexane && hexaneShaken && !starchBlue);
    const liquidToneKey = starchBlue
      ? 'starch_blue_purple'
      : extractedToHexane
        ? 'clear_after_hexane'
        : displaced === 'Br₂'
          ? 'bromine_water'
          : 'iodine_water';
    const hexaneLayerKey = withHexane && hexInfo
      ? (hexaneShaken ? hexInfo.key : 'clear_organic')
      : null;

    const phenomParts = [];
    if (extractedToHexane) {
      phenomParts.push(
        displaced === 'Br₂'
          ? 'Br₂ chuyển sang lớp hexane ở trên, lớp này có màu da cam / nâu đỏ. Lớp nước ở dưới nhạt gần như không màu.'
          : 'I₂ chuyển sang lớp hexane ở trên, lớp này có màu tím. Lớp nước ở dưới nhạt gần như không màu.',
      );
    } else {
      phenomParts.push(
        displaced === 'Br₂'
          ? 'Dung dịch chuyển màu vàng cam / nâu đỏ do sinh ra Br₂.'
          : 'Dung dịch chuyển màu vàng nâu đậm do sinh ra I₂.',
      );
      if (withHexane && !hexaneShaken) {
        phenomParts.push('Lớp hexane không màu nổi phía trên — bấm "Lắc và để yên" để chiết halogen sang lớp hexane.');
      }
    }
    if (starchBlue) phenomParts.push('Nhỏ hồ tinh bột: xuất hiện phức màu xanh tím đậm đặc trưng của I₂!');

    return {
      reagent: reagentObj.id,
      salt: saltObj.id,
      kind: 'halogen',
      reacted: true,
      displacedHalogen: displaced,
      freeHalogenInTube: displaced,
      hasGas: false,
      gasFormula: null,
      hasPrecipitate: false,
      precipitateFormula: null,
      precipitateKey: null,
      liquidToneKey,
      hexaneLayerKey,
      hexaneShaken: Boolean(withHexane && hexaneShaken),
      hexaneLabel: withHexane && hexInfo ? hexInfo.label : null,
      starchBlue,
      sunlightDarkened: false,
      trapType: null,
      equation: `${reagentObj.id} + 2${saltObj.id} → 2Na${reagentObj.id.replace('₂', '')} + ${displaced}`,
      phenomenon: phenomParts.join(' '),
      explanation: `Theo dãy tính oxi hóa F₂ > Cl₂ > Br₂ > I₂, ${reagentObj.id} có tính oxi hóa mạnh hơn ${displaced} nên oxi hóa được ion ${saltObj.ion} thành đơn chất ${displaced} tự do.`,
      trapWarning: null,
    };
  }

  // KHÔNG ĐẨY ĐƯỢC (tính oxi hóa yếu hơn hoặc cùng nguyên tố)
  const isWeaker = reagentObj.rank < saltObj.rank;
  const freeHalogen = reagentObj.id; // đơn chất thuốc thử ban đầu tan vật lí
  const hexInfo = HEXANE_TONE_BY_HALOGEN[freeHalogen];
  const starchBlue = Boolean(withStarch && freeHalogen === 'I₂');
  const extractedToHexane = Boolean(withHexane && hexaneShaken && !starchBlue);
  const liquidToneKey = starchBlue
    ? 'starch_blue_purple'
    : extractedToHexane
      ? 'clear_after_hexane'
      : freeHalogen === 'Cl₂'
        ? 'chlorine_water'
        : freeHalogen === 'Br₂'
          ? 'bromine_water'
          : 'iodine_water';
  const hexaneLayerKey = withHexane && hexInfo
    ? (hexaneShaken ? hexInfo.key : 'clear_organic')
    : null;

  const phenomParts = [
    `KHÔNG xảy ra phản ứng đẩy halogen (chỉ còn màu vật lí của ${reagentObj.id} ban đầu).`,
  ];
  if (extractedToHexane && hexInfo) {
    if (freeHalogen === 'Br₂') {
      phenomParts.push('Br₂ từ thuốc thử chuyển sang lớp hexane ở trên (màu da cam / nâu đỏ), lớp nước ở dưới nhạt gần như không màu.');
    } else if (freeHalogen === 'I₂') {
      phenomParts.push('I₂ từ thuốc thử chuyển sang lớp hexane ở trên (màu tím), lớp nước ở dưới nhạt gần như không màu.');
    } else {
      phenomParts.push(`${hexInfo.label} (từ chính thuốc thử ${reagentObj.id}).`);
    }
  } else if (withHexane && !hexaneShaken) {
    phenomParts.push('Lớp hexane không màu nổi phía trên — bấm "Lắc và để yên" để quan sát lớp hữu cơ.');
  }
  if (starchBlue) phenomParts.push('Hồ tinh bột chuyển xanh tím do chính thuốc thử I₂ nhỏ vào, không phải I₂ mới sinh.');

  return {
    reagent: reagentObj.id,
    salt: saltObj.id,
    kind: 'halogen',
    reacted: false,
    displacedHalogen: null,
    freeHalogenInTube: freeHalogen,
    hasGas: false,
    gasFormula: null,
    hasPrecipitate: false,
    precipitateFormula: null,
    precipitateKey: null,
    liquidToneKey,
    hexaneLayerKey,
    hexaneShaken: Boolean(withHexane && hexaneShaken),
    hexaneLabel: withHexane && hexInfo ? hexInfo.label : null,
    starchBlue,
    sunlightDarkened: false,
    trapType: isWeaker ? 'weaker_oxidizer_trap' : 'same_element',
    equation: `${reagentObj.id} + ${saltObj.id} → Không phản ứng`,
    phenomenon: phenomParts.join(' '),
    explanation: isWeaker
      ? `Trong nhóm VIIA, tính oxi hóa giảm dần F₂ > Cl₂ > Br₂ > I₂. Vì ${reagentObj.id} có tính oxi hóa yếu hơn ${saltObj.halogen} nên không đẩy được ${saltObj.ion} ra khỏi muối ${saltObj.id}.`
      : `Thuốc thử ${reagentObj.id} và muối ${saltObj.id} chứa cùng một nguyên tố halogen nên không xảy ra phản ứng đẩy.`,
    trapWarning: isWeaker
      ? `Bẫy cặp không phản ứng! ${reagentObj.id} yếu hơn ${saltObj.halogen} nên tuyệt đối không đẩy được ${saltObj.halogen} ra khỏi ${saltObj.id}.`
      : null,
  };
}

/**
 * Đánh giá dự đoán nhanh tùy chọn của học sinh ở Trạm 1.
 */
export function evaluateHalogenQuickPrediction(simResult, prediction) {
  if (!prediction || !simResult) return null;
  if (simResult.kind === 'silver') {
    const actual = simResult.hasPrecipitate ? 'precipitate' : 'no_precipitate';
    const ok = prediction === actual;
    return {
      ok,
      msg: ok
        ? 'Dự đoán chính xác!'
        : simResult.trapType === 'agf_soluble_trap'
          ? 'Dự đoán chưa đúng — dính bẫy AgF! AgF tan hoàn toàn nên không tạo kết tủa.'
          : `Dự đoán chưa đúng — ${simResult.reagent} tạo kết tủa ${simResult.precipitateFormula}↓ với ${simResult.salt}.`,
    };
  }

  // Với Halogen: 'displace' (đẩy tạo halogen mới) vs 'no_displace' (không đẩy halogen mới)
  const actualDisplaced = Boolean(simResult.displacedHalogen);
  const predictedDisplace = prediction === 'displace';
  const ok = actualDisplaced === predictedDisplace;
  return {
    ok,
    msg: ok
      ? 'Dự đoán chính xác!'
      : simResult.trapType === 'f2_water_trap'
        ? 'Dính bẫy kinh điển! F₂ KHÔNG đẩy halogen trong dung dịch mà phản ứng mãnh liệt với H₂O giải phóng O₂↑.'
        : actualDisplaced
          ? `Dự đoán chưa đúng — ${simResult.reagent} oxi hóa mạnh hơn nên đẩy được ${simResult.displacedHalogen}.`
          : `Dự đoán chưa đúng — ${simResult.reagent} không đẩy được ${simResult.salt}.`,
  };
}

// =================================================================================================
// TRẠM 2 — 4 ỐNG NaX (RẮN) + H₂SO₄ ĐẶC & THANG KHỬ SULFUR (+6 → +4 → 0 → -2)
// =================================================================================================

export const NAX_H2SO4_TUBES = [
  {
    id: 'naf',
    saltFormula: 'NaF (rắn)',
    ion: 'F⁻',
    reducingRank: 1,
    reactionType: 'Trao đổi (không oxi hóa – khử)',
    isRedox: false,
    sulfurOxStates: ['+6'],
    sulfurProductLabel: 'S(+6) giữ nguyên trong NaHSO₄ / Na₂SO₄',
    equation: 'NaF(rắn) + H₂SO₄(đặc) → NaHSO₄ + HF↑',
    visualKey: 'hf_mist',
    phenomenon: 'Thoát khí HF↑ không màu, bốc khói nhẹ trong không khí ẩm; S giữ nguyên số oxi hóa +6.',
    canPreparePureHX: true,
    note: 'Lưu ý an toàn: HF ăn mòn thủy tinh (SiO₂ + 4HF → SiF₄↑ + 2H₂O) nên thực tế phải làm trong bình nhựa hoặc chì, không dùng bình thủy tinh thường.',
  },
  {
    id: 'nacl',
    saltFormula: 'NaCl (rắn)',
    ion: 'Cl⁻',
    reducingRank: 2,
    reactionType: 'Trao đổi (điều chế HCl trong PTN)',
    isRedox: false,
    sulfurOxStates: ['+6'],
    sulfurProductLabel: 'S(+6) giữ nguyên trong NaHSO₄ / Na₂SO₄',
    equation: 'NaCl(rắn) + H₂SO₄(đặc, t°) → NaHSO₄ + HCl↑',
    visualKey: 'hcl_mist',
    phenomenon: 'Thoát khí HCl↑ không màu, mùi xốc, làm đỏ giấy quỳ ẩm; Cl⁻ không khử được S(+6).',
    canPreparePureHX: true,
    note: 'Phương pháp chuẩn điều chế khí HCl tinh khiết trong phòng thí nghiệm (phương pháp sulfate).',
  },
  {
    id: 'nabr',
    saltFormula: 'NaBr (rắn)',
    ion: 'Br⁻',
    reducingRank: 3,
    reactionType: 'Oxi hóa – khử (khử S về +4)',
    isRedox: true,
    sulfurOxStates: ['+4'],
    sulfurProductLabel: 'S(+6) bị khử xuống S(+4) trong SO₂↑',
    equation: '2NaBr(rắn) + 2H₂SO₄(đặc, t°) → Na₂SO₄ + Br₂↑ (nâu đỏ) + SO₂↑ + 2H₂O',
    visualKey: 'br2_vapor',
    phenomenon: 'Xuất hiện hơi Br₂ màu nâu đỏ đặc trưng kèm khí SO₂↑ mùi hắc (lẫn ít HBr).',
    canPreparePureHX: false,
    note: 'Bẫy điều chế: Br⁻ có tính khử đủ mạnh khử S(+6) → S(+4) nên KHÔNG thu được HBr tinh khiết bằng H₂SO₄ đặc!',
  },
  {
    id: 'nai',
    saltFormula: 'NaI (rắn)',
    ion: 'I⁻',
    reducingRank: 4,
    reactionType: 'Oxi hóa – khử sâu (khử S về 0 & -2)',
    isRedox: true,
    sulfurOxStates: ['0', '-2'],
    sulfurProductLabel: 'S(+6) bị khử sâu xuống S(0)↓ vàng và S(-2) trong H₂S↑',
    equation: '8NaI(rắn) + 5H₂SO₄(đặc, t°) → 4Na₂SO₄ + 4I₂↑ (tím đen) + H₂S↑ + 4H₂O (kèm S↓ vàng)',
    visualKey: 'i2_vapor_sulfur',
    phenomenon: 'Hơi I₂ màu tím đen dày đặc, khí H₂S↑ mùi trứng thối và xuất hiện chất rắn S↓ màu vàng.',
    canPreparePureHX: false,
    note: 'I⁻ có tính khử mạnh nhất dãy (F⁻ < Cl⁻ < Br⁻ < I⁻), khử sâu H₂SO₄ đặc xuống tận S(0) và H₂S (-2) → KHÔNG thu được HI!',
  },
];

export const SULFUR_REDUCTION_LADDER = [
  {
    state: '+6',
    species: 'H₂SO₄ / HSO₄⁻ / SO₄²⁻',
    desc: 'Không bị khử (phản ứng trao đổi)',
    salts: ['NaF', 'NaCl'],
  },
  {
    state: '+4',
    species: 'SO₂↑ (khí mùi hắc)',
    desc: 'Bị Br⁻ khử xuống bậc +4',
    salts: ['NaBr'],
  },
  {
    state: '0',
    species: 'S↓ (kết tủa vàng)',
    desc: 'Bị I⁻ khử sâu xuống đơn chất S',
    salts: ['NaI'],
  },
  {
    state: '-2',
    species: 'H₂S↑ (mùi trứng thối)',
    desc: 'Mức khử thấp nhất của S (do I⁻ mạnh nhất)',
    salts: ['NaI'],
  },
];

/**
 * Trả về tập các bậc oxi hóa của Sulfur (+6, +4, 0, -2) đang được kích hoạt từ các ống nghiệm đã đun.
 */
export function getActiveSulfurStates(heatedIds = []) {
  const active = new Set();
  for (const id of heatedIds) {
    const tube = NAX_H2SO4_TUBES.find((t) => t.id === id);
    if (tube) {
      tube.sulfurOxStates.forEach((st) => active.add(st));
    }
  }
  return Array.from(active);
}

// =================================================================================================
// TRẠM 3 — VI MÔ ĐỘ BỀN LIÊN KẾT H–X & BẪY TÍNH ACID (HF < HCl < HBr < HI)
// =================================================================================================

export const HX_BOND_ACID_SERIES = [
  {
    id: 'hf',
    formula: 'HF',
    xSymbol: 'F',
    atomRadiusPx: 14,
    bondLengthPm: 92,
    bondEnergyKj: HX_BOND_ENERGIES.HF,
    acidStrength: 'Yếu',
    acidRank: 1,
    electronegativityX: '3,98',
    dissociationEq: 'HF ⇌ H⁺ + F⁻ (phân li một phần nhỏ)',
    dissociationNote: 'Liên kết H–F ngắn (92 pm), rất bền (565 kJ/mol) lại có liên kết Hydrogen giữ chặt → khó tách H⁺.',
    isWeakAcid: true,
  },
  {
    id: 'hcl',
    formula: 'HCl',
    xSymbol: 'Cl',
    atomRadiusPx: 20,
    bondLengthPm: 127,
    bondEnergyKj: HX_BOND_ENERGIES.HCl,
    acidStrength: 'Mạnh',
    acidRank: 2,
    electronegativityX: '3,16',
    dissociationEq: 'HCl → H⁺ + Cl⁻ (phân li hoàn toàn)',
    dissociationNote: 'Bán kính Cl lớn hơn F, liên kết dài ra (127 pm), E_b giảm còn 432 kJ/mol → dễ đứt H⁺ trong nước.',
    isWeakAcid: false,
  },
  {
    id: 'hbr',
    formula: 'HBr',
    xSymbol: 'Br',
    atomRadiusPx: 25,
    bondLengthPm: 141,
    bondEnergyKj: HX_BOND_ENERGIES.HBr,
    acidStrength: 'Rất mạnh',
    acidRank: 3,
    electronegativityX: '2,96',
    dissociationEq: 'HBr → H⁺ + Br⁻ (phân li hoàn toàn)',
    dissociationNote: 'Liên kết H–Br dài hơn (141 pm) và yếu hơn HCl (366 kJ/mol) → tính acid mạnh hơn HCl.',
    isWeakAcid: false,
  },
  {
    id: 'hi',
    formula: 'HI',
    xSymbol: 'I',
    atomRadiusPx: 30,
    bondLengthPm: 161,
    bondEnergyKj: HX_BOND_ENERGIES.HI,
    acidStrength: 'Mạnh nhất',
    acidRank: 4,
    electronegativityX: '2,66',
    dissociationEq: 'HI → H⁺ + I⁻ (đứt H⁺ dễ nhất)',
    dissociationNote: 'Bán kính I lớn nhất làm liên kết H–I dài nhất (161 pm) và kém bền nhất (297 kJ/mol) → tính acid mạnh nhất dãy!',
    isWeakAcid: false,
  },
];

export const HX_CLASSIC_TRAPS = [
  {
    id: 'hf_glass_etch',
    title: 'Bẫy 1 — HF là acid yếu nhất nhưng ăn mòn được thủy tinh',
    equation: 'SiO₂ + 4HF → SiF₄↑ + 2H₂O',
    detail:
      'Dung dịch HF chỉ là acid yếu nhưng có phản ứng đặc trưng hòa tan SiO₂ (thành phần chính của thủy tinh) tạo khí SiF₄↑. Vì vậy dùng HF để khắc chữ trên thủy tinh và bắt buộc đựng HF trong bình nhựa (PE/PTFE), không đựng trong chai thủy tinh!',
  },
  {
    id: 'oxoacid_reverse',
    title: 'Bẫy 2 — Không nhầm chiều với dãy Oxoacid (HClO₄ > HBrO₄ > HIO₄)',
    equation: 'Hydrohalic acid: HF < HCl < HBr < HI   ≠   Oxoacid: HClO₄ > HBrO₄ > HIO₄',
    detail:
      'Trong dung dịch HX, H gắn trực tiếp với X nên độ dài và độ bền liên kết H–X quyết định → tính acid TĂNG từ HF đến HI. Ngược lại, ở acid có oxygen cao nhất (H–O–XO₃), H gắn với O nên độ âm điện X giảm từ Cl → I làm tính acid GIẢM dần.',
  },
];
