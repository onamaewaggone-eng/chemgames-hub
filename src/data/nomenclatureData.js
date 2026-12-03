// ==================== CÂY CHUYÊN ĐỀ DANH PHÁP (LỚP 8 – 12 · KNTT) ====================
export const NOMENCLATURE_GROUPS = [
  {
    grade: 8,
    label: 'KHTN 8 (Vô cơ)',
    topics: [
      { id: 'g8_oxide', label: 'Oxide' },
      { id: 'g8_acid', label: 'Acid' },
      { id: 'g8_base', label: 'Base' },
      { id: 'g8_salt', label: 'Muối' },
    ],
  },
  {
    grade: 9,
    label: 'KHTN 9',
    topics: [
      { id: 'g9_hydrocarbon', label: 'Hydrocarbon (Alkane, Alkene)' },
      { id: 'g9_alc_acid', label: 'Alcohol, Acid & Ester cơ bản' },
    ],
  },
  {
    grade: 10,
    label: 'Hóa 10 (Vô cơ & Halogen)',
    topics: [
      { id: 'g10_halogen', label: 'Halogen & Hydrogen halide' },
      { id: 'g10_inorg', label: 'Hợp chất vô cơ trọng tâm' },
    ],
  },
  {
    grade: 11,
    label: 'Hóa 11',
    topics: [
      { id: 'g11_alkane', label: 'Alkane (gồm iso-, neo-)' },
      { id: 'g11_cycloalkane', label: 'Cycloalkane' },
      { id: 'g11_alkene', label: 'Alkene (gồm cis- / trans-)' },
      { id: 'g11_alkyne', label: 'Alkyne' },
      { id: 'g11_arene', label: 'Arene (Vòng Benzene · o, m, p)' },
      { id: 'g11_halogen', label: 'Dẫn xuất halogen' },
      { id: 'g11_alcohol', label: 'Alcohol (iso-, tert-, allyl, benzyl)' },
      { id: 'g11_phenol', label: 'Phenol' },
      { id: 'g11_aldehyde', label: 'Aldehyde (mạch hở & vòng thơm)' },
      { id: 'g11_ketone', label: 'Ketone' },
      { id: 'g11_acid', label: 'Carboxylic acid (mạch hở & thơm)' },
    ],
  },
  {
    grade: 12,
    label: 'Hóa 12',
    topics: [
      { id: 'g12_ester', label: 'Ester (vinyl, phenyl, benzyl, isoamyl)' },
      { id: 'g12_lipid', label: 'Chất béo' },
      { id: 'g12_carb', label: 'Carbohydrate (Vòng Haworth)' },
      { id: 'g12_amine', label: 'Amine' },
      { id: 'g12_amino', label: 'Amino acid' },
      { id: 'g12_polymer', label: 'Polymer' },
    ],
  },
];

// ==================== KHO DỮ LIỆU DANH PHÁP FULL LỚP 8 – 12 ====================
export const DATA_NOMENCLATURE = [
  // ======================== KHTN 8: OXIDE ========================
  {
    id: 'nom_8_ox1', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', topicId: 'g8_oxide',
    title: 'Na₂O (Sodium oxide)', formula: 'Na₂O', renderType: 'formula',
    answer: 'sodium oxide', altAnswers: [],
    chips: ['sodium ', 'potassium ', 'oxide', 'hydroxide', 'dioxide'],
    stepByStepHint: ['Na có hóa trị I cố định → không cần kèm số La Mã.', 'Tên kim loại + oxide → sodium oxide.'],
    coreExplanation: 'Oxide của kim loại chỉ có 1 hóa trị (Na, K, Ca, Mg, Ba, Al, Zn) gọi là: Tên kim loại + oxide.'
  },
  {
    id: 'nom_8_ox2', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', topicId: 'g8_oxide',
    title: 'CaO (Calcium oxide)', formula: 'CaO', renderType: 'formula',
    answer: 'calcium oxide', altAnswers: ['vôi sống'],
    chips: ['calcium ', 'copper ', 'oxide', 'carbonate'],
    stepByStepHint: ['Ca có hóa trị II cố định → không ghi số La Mã.', 'Ghép tên kim loại + oxide → calcium oxide.'],
    coreExplanation: 'Calcium oxide (CaO, vôi sống) là oxide base phản ứng mạnh với nước tạo dung dịch Ca(OH)₂.'
  },
  {
    id: 'nom_8_ox3', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', topicId: 'g8_oxide',
    title: 'Fe₂O₃ (Iron(III) oxide)', formula: 'Fe₂O₃', renderType: 'formula',
    answer: 'iron(III) oxide', altAnswers: ['iron (III) oxide'],
    chips: ['iron', '(II) ', '(III) ', 'oxide', 'copper'],
    stepByStepHint: ['Fe có nhiều hóa trị (II, III); trong Fe₂O₃ sắt có hóa trị III.', 'Tên kim loại + (hóa trị) + oxide → iron(III) oxide.'],
    coreExplanation: 'Kim loại nhiều hóa trị (Fe, Cu, Cr...) phải kèm hóa trị bằng chữ số La Mã trong ngoặc đơn ngay sau tên kim loại.'
    , misconception: 'Hay quên ghi số La Mã "(III)" cho kim loại nhiều hóa trị như Fe, hoặc ngược lại lại ghi nhầm số La Mã cho kim loại hóa trị cố định (Na, Ca, Al).'
  },
  {
    id: 'nom_8_ox4', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', topicId: 'g8_oxide',
    title: 'CuO (Copper(II) oxide)', formula: 'CuO', renderType: 'formula',
    answer: 'copper(II) oxide', altAnswers: ['copper (II) oxide'],
    chips: ['copper', '(I) ', '(II) ', 'oxide', 'iron'],
    stepByStepHint: ['Cu có hóa trị I và II; trong CuO đồng có hóa trị II.', 'Ghép thành copper(II) oxide.'],
    coreExplanation: 'Copper(II) oxide là chất rắn màu đen, thuộc nhóm oxide base không tan trong nước.'
  },
  {
    id: 'nom_8_ox5', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', topicId: 'g8_oxide',
    title: 'SO₂ (Sulfur dioxide)', formula: 'SO₂', renderType: 'formula',
    answer: 'sulfur dioxide', altAnswers: [],
    chips: ['sulfur ', 'carbon ', 'di', 'tri', 'oxide'],
    stepByStepHint: ['Oxide phi kim dùng tiền tố chỉ số nguyên tử (mono, di, tri, tetra, penta).', '1 S (bỏ mono) + 2 O (di) → sulfur dioxide.'],
    coreExplanation: 'Sulfur dioxide (SO₂) là oxide acid mùi hắc, là một trong các khí chính gây mưa acid.'
  },
  {
    id: 'nom_8_ox6', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', topicId: 'g8_oxide',
    title: 'SO₃ (Sulfur trioxide)', formula: 'SO₃', renderType: 'formula',
    answer: 'sulfur trioxide', altAnswers: [],
    chips: ['sulfur ', 'di', 'tri', 'oxide', 'sulfate'],
    stepByStepHint: ['1 nguyên tử S và 3 nguyên tử O (tiền tố tri-).', 'Ghép thành sulfur trioxide.'],
    coreExplanation: 'SO₃ tác dụng mạnh với nước tạo dung dịch sulfuric acid (H₂SO₄).'
  },
  {
    id: 'nom_8_ox7', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', topicId: 'g8_oxide',
    title: 'P₂O₅ (Diphosphorus pentoxide)', formula: 'P₂O₅', renderType: 'formula',
    answer: 'diphosphorus pentoxide', altAnswers: ['diphosphorus pentaoxide'],
    chips: ['di', 'phosphorus ', 'pent', 'tri', 'oxide'],
    stepByStepHint: ['2 nguyên tử P → diphosphorus; 5 nguyên tử O → pentoxide.', 'Ghép thành diphosphorus pentoxide.'],
    coreExplanation: 'P₂O₅ là oxide acid dạng bột trắng rất háo nước, tan trong nước tạo phosphoric acid H₃PO₄.'
  },
  {
    id: 'nom_8_ox8', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', topicId: 'g8_oxide',
    title: 'CO₂ (Carbon dioxide)', formula: 'CO₂', renderType: 'formula',
    answer: 'carbon dioxide', altAnswers: [],
    chips: ['carbon ', 'mono', 'di', 'oxide'],
    stepByStepHint: ['1 C (bỏ mono) + 2 O (di) → carbon dioxide.'],
    coreExplanation: 'Carbon dioxide (CO₂) là oxide acid làm đục nước vôi trong và là khí nhà kính chủ yếu.'
  },

  // ======================== KHTN 8: ACID ========================
  {
    id: 'nom_8_ac1', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', topicId: 'g8_acid',
    title: 'HCl (Hydrochloric acid)', formula: 'HCl', renderType: 'formula',
    answer: 'hydrochloric acid', altAnswers: [],
    chips: ['hydro', 'chlor', 'ic ', 'ous ', 'acid'],
    stepByStepHint: ['Acid không có oxygen: hydro + tên phi kim + ic + acid.', 'Cl → hydrochloric acid.'],
    coreExplanation: 'Hydrochloric acid (HCl) là acid mạnh có trong dịch vị dạ dày giúp tiêu hóa thức ăn.'
  },
  {
    id: 'nom_8_ac2', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', topicId: 'g8_acid',
    title: 'H₂SO₄ (Sulfuric acid)', formula: 'H₂SO₄', renderType: 'formula',
    answer: 'sulfuric acid', altAnswers: [],
    chips: ['sulfur', 'hydro', 'ic ', 'ous ', 'acid'],
    stepByStepHint: ['Acid có nhiều oxygen của S dùng đuôi "-ic acid".', 'Ghép thành sulfuric acid.'],
    coreExplanation: 'Sulfuric acid (H₂SO₄) là hóa chất nền tảng hàng đầu trong công nghiệp hóa chất.'
  },
  {
    id: 'nom_8_ac3', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', topicId: 'g8_acid',
    title: 'H₂SO₃ (Sulfurous acid)', formula: 'H₂SO₃', renderType: 'formula',
    answer: 'sulfurous acid', altAnswers: [],
    chips: ['sulfur', 'ic ', 'ous ', 'acid'],
    stepByStepHint: ['Acid có ít oxygen hơn H₂SO₄ dùng đuôi "-ous acid".', 'Ghép thành sulfurous acid.'],
    coreExplanation: 'Sulfurous acid (H₂SO₃) là acid yếu, kém bền, dễ phân hủy thành SO₂ và H₂O.'
  },
  {
    id: 'nom_8_ac4', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', topicId: 'g8_acid',
    title: 'HNO₃ (Nitric acid)', formula: 'HNO₃', renderType: 'formula',
    answer: 'nitric acid', altAnswers: [],
    chips: ['nitr', 'sulfur', 'ic ', 'ous ', 'acid'],
    stepByStepHint: ['Gốc NO₃⁻ (nhiều oxygen) → đuôi "-ic acid".', 'Ghép thành nitric acid.'],
    coreExplanation: 'Nitric acid (HNO₃) là acid mạnh có tính oxi hóa rất mạnh.'
  },
  {
    id: 'nom_8_ac5', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', topicId: 'g8_acid',
    title: 'H₃PO₄ (Phosphoric acid)', formula: 'H₃PO₄', renderType: 'formula',
    answer: 'phosphoric acid', altAnswers: [],
    chips: ['phosphor', 'nitr', 'ic ', 'ous ', 'acid'],
    stepByStepHint: ['Acid chứa gốc PO₄³⁻ dùng đuôi "-ic acid" → phosphoric acid.'],
    coreExplanation: 'Phosphoric acid (H₃PO₄) là acid trung bình 3 nấc, dùng sản xuất phân bón phosphate.'
  },
  {
    id: 'nom_8_ac6', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', topicId: 'g8_acid',
    title: 'H₂CO₃ (Carbonic acid)', formula: 'H₂CO₃', renderType: 'formula',
    answer: 'carbonic acid', altAnswers: [],
    chips: ['carbon', 'ic ', 'ous ', 'acid', 'hydro'],
    stepByStepHint: ['Acid chứa gốc CO₃²⁻ → carbonic acid.'],
    coreExplanation: 'Carbonic acid (H₂CO₃) là acid rất yếu có trong nước giải khát có gas.'
  },

  // ======================== KHTN 8: BASE ========================
  {
    id: 'nom_8_bs1', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', topicId: 'g8_base',
    title: 'NaOH (Sodium hydroxide)', formula: 'NaOH', renderType: 'formula',
    answer: 'sodium hydroxide', altAnswers: [],
    chips: ['sodium ', 'potassium ', 'hydroxide', 'oxide'],
    stepByStepHint: ['Base = Tên kim loại (+ hóa trị nếu có nhiều hóa trị) + hydroxide.', 'Na có 1 hóa trị → sodium hydroxide.'],
    coreExplanation: 'Sodium hydroxide (NaOH, xút ăn da) là base mạnh tan tốt trong nước, làm quỳ tím hóa xanh.'
  },
  {
    id: 'nom_8_bs2', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', topicId: 'g8_base',
    title: 'Ca(OH)₂ (Calcium hydroxide)', formula: 'Ca(OH)₂', renderType: 'formula',
    answer: 'calcium hydroxide', altAnswers: [],
    chips: ['calcium ', 'magnesium ', 'hydroxide', 'oxide'],
    stepByStepHint: ['Ca chỉ có hóa trị II → calcium hydroxide.'],
    coreExplanation: 'Dung dịch calcium hydroxide (nước vôi trong) dùng nhận biết khí CO₂.'
  },
  {
    id: 'nom_8_bs3', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', topicId: 'g8_base',
    title: 'Cu(OH)₂ (Copper(II) hydroxide)', formula: 'Cu(OH)₂', renderType: 'formula',
    answer: 'copper(II) hydroxide', altAnswers: ['copper (II) hydroxide'],
    chips: ['copper', '(I) ', '(II) ', 'hydroxide', 'oxide'],
    stepByStepHint: ['Cu có 2 nhóm OH → hóa trị II → copper(II) hydroxide.'],
    coreExplanation: 'Copper(II) hydroxide là kết tủa màu xanh lam đặc trưng, không tan trong nước.'
  },
  {
    id: 'nom_8_bs4', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', topicId: 'g8_base',
    title: 'Fe(OH)₃ (Iron(III) hydroxide)', formula: 'Fe(OH)₃', renderType: 'formula',
    answer: 'iron(III) hydroxide', altAnswers: ['iron (III) hydroxide'],
    chips: ['iron', '(II) ', '(III) ', 'hydroxide', 'oxide'],
    stepByStepHint: ['Fe liên kết với 3 nhóm OH → hóa trị III → iron(III) hydroxide.'],
    coreExplanation: 'Iron(III) hydroxide là kết tủa màu nâu đỏ đặc trưng của ion Fe³⁺.'
  },

  // ======================== KHTN 8: MUỐI ========================
  {
    id: 'nom_8_sl1', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', topicId: 'g8_salt',
    title: 'NaCl (Sodium chloride)', formula: 'NaCl', renderType: 'formula',
    answer: 'sodium chloride', altAnswers: [],
    chips: ['sodium ', 'chlor', 'ide', 'ate', 'ite'],
    stepByStepHint: ['Gốc acid không có oxygen (–Cl) đổi đuôi thành "-ide" → chloride.', 'Ghép: sodium chloride.'],
    coreExplanation: 'Muối của acid không có oxygen (HCl, HBr, H₂S) có tên gốc acid kết thúc bằng đuôi -ide.'
  },
  {
    id: 'nom_8_sl2', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', topicId: 'g8_salt',
    title: 'CuSO₄ (Copper(II) sulfate)', formula: 'CuSO₄', renderType: 'formula',
    answer: 'copper(II) sulfate', altAnswers: ['copper (II) sulfate'],
    chips: ['copper', '(II) ', 'sulf', 'ate', 'ite'],
    stepByStepHint: ['Gốc SO₄²⁻ (từ sulfuric acid) đổi "-ic" thành "-ate" → sulfate.', 'Cu hóa trị II → copper(II) sulfate.'],
    coreExplanation: 'Dung dịch copper(II) sulfate có màu xanh lam đặc trưng của ion Cu²⁺.'
  },
  {
    id: 'nom_8_sl3', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', topicId: 'g8_salt',
    title: 'Na₂CO₃ (Sodium carbonate)', formula: 'Na₂CO₃', renderType: 'formula',
    answer: 'sodium carbonate', altAnswers: ['soda'],
    chips: ['sodium ', 'carbon', 'ate', 'hydrogencarbonate'],
    stepByStepHint: ['Gốc CO₃²⁻ đọc là carbonate → sodium carbonate.'],
    coreExplanation: 'Sodium carbonate (soda) dùng để làm mềm nước cứng và sản xuất thủy tinh.'
  },
  {
    id: 'nom_8_sl4', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', topicId: 'g8_salt',
    title: 'NaHCO₃ (Sodium hydrogencarbonate)', formula: 'NaHCO₃', renderType: 'formula',
    answer: 'sodium hydrogencarbonate', altAnswers: ['sodium bicarbonate', 'baking soda'],
    chips: ['sodium ', 'hydrogen', 'carbonate', 'sulfate'],
    stepByStepHint: ['Gốc HCO₃⁻ còn H nên thêm tiền tố "hydrogen" trước carbonate.'],
    coreExplanation: 'Sodium hydrogencarbonate (baking soda) là muối acid dùng làm bột nở và thuốc giảm đau dạ dày.'
  },
  {
    id: 'nom_8_sl5', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', topicId: 'g8_salt',
    title: 'FeCl₃ (Iron(III) chloride)', formula: 'FeCl₃', renderType: 'formula',
    answer: 'iron(III) chloride', altAnswers: ['iron (III) chloride'],
    chips: ['iron', '(II) ', '(III) ', 'chloride', 'chlorate'],
    stepByStepHint: ['Fe gắn 3 Cl → hóa trị III; gốc Cl⁻ đọc là chloride.'],
    coreExplanation: 'Dung dịch FeCl₃ có màu vàng nâu, dùng làm chất keo tụ xử lí nước.'
  },
  {
    id: 'nom_8_sl6', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', topicId: 'g8_salt',
    title: 'AgNO₃ (Silver nitrate)', formula: 'AgNO₃', renderType: 'formula',
    answer: 'silver nitrate', altAnswers: [],
    chips: ['silver ', 'nitr', 'ate', 'ite', 'ide'],
    stepByStepHint: ['Ag chỉ có hóa trị I; gốc NO₃⁻ đọc là nitrate → silver nitrate.'],
    coreExplanation: 'Silver nitrate (AgNO₃) là thuốc thử chuẩn nhận biết các ion halide Cl⁻, Br⁻, I⁻.'
  },

  // ======================== KHTN 9: HYDROCARBON & CƠ BẢN ========================
  {
    id: 'nom_9_1', gameId: 'nomenclature', grade: 9, chapterId: 'k9_c7', topicId: 'g9_hydrocarbon',
    title: 'CH₄ (Methane)', formula: 'CH₄', renderType: 'graph',
    answer: 'methane', altAnswers: [],
    chips: ['meth', 'eth', 'prop', 'ane', 'ene'],
    nodes: [{ id: 1, l: 'CH₄', x: 255, y: 95, m: true, c: '1' }], bonds: [],
    drawSpec: { C: 1, H: 4, O: 0, N: 0, doubleBonds: 0, tripleBonds: 0 },
    stepByStepHint: ['1 C dùng tiền tố "meth-", liên kết đơn dùng đuôi "-ane" → methane.'],
    coreExplanation: 'Methane (CH₄) là alkane đơn giản nhất, thành phần chính của khí thiên nhiên và biogas.'
  },
  {
    id: 'nom_9_2', gameId: 'nomenclature', grade: 9, chapterId: 'k9_c7', topicId: 'g9_hydrocarbon',
    title: 'CH₃–CH₃ (Ethane)', formula: 'C₂H₆', renderType: 'graph',
    answer: 'ethane', altAnswers: [],
    chips: ['meth', 'eth', 'prop', 'ane', 'ene'],
    nodes: [{ id: 1, l: 'CH₃', x: 185, y: 95, m: true, c: '1' }, { id: 2, l: 'CH₃', x: 325, y: 95, m: true, c: '2' }],
    bonds: [[1, 2, 1]],
    drawSpec: { C: 2, H: 6, O: 0, N: 0, doubleBonds: 0, tripleBonds: 0 },
    stepByStepHint: ['2 C dùng tiền tố "eth-", toàn liên kết đơn → ethane.'],
    coreExplanation: 'Ethane là alkane thứ hai trong dãy đồng đẳng CₙH₂ₙ₊₂.'
  },
  {
    id: 'nom_9_3', gameId: 'nomenclature', grade: 9, chapterId: 'k9_c7', topicId: 'g9_hydrocarbon',
    title: 'CH₃–CH₂–CH₃ (Propane)', formula: 'C₃H₈', renderType: 'graph',
    answer: 'propane', altAnswers: [],
    chips: ['eth', 'prop', 'but', 'ane', 'ene'],
    nodes: [{ id: 1, l: 'CH₃', x: 140, y: 95, m: true, c: '1' }, { id: 2, l: 'CH₂', x: 255, y: 95, m: true, c: '2' }, { id: 3, l: 'CH₃', x: 370, y: 95, m: true, c: '3' }],
    bonds: [[1, 2, 1], [2, 3, 1]],
    drawSpec: { C: 3, H: 8, O: 0, N: 0, doubleBonds: 0, tripleBonds: 0 },
    stepByStepHint: ['3 C liên tiếp dùng tiền tố "prop-" + "-ane" → propane.'],
    coreExplanation: 'Propane cùng với butane là hai thành phần chính của khí dầu mỏ hóa lỏng (LPG).'
  },
  {
    id: 'nom_9_4', gameId: 'nomenclature', grade: 9, chapterId: 'k9_c7', topicId: 'g9_hydrocarbon',
    title: 'CH₃–CH₂–CH₂–CH₃ (Butane)', formula: 'C₄H₁₀', renderType: 'graph',
    answer: 'butane', altAnswers: [],
    chips: ['prop', 'but', 'pent', 'ane', 'ene'],
    nodes: [{ id: 1, l: 'CH₃', x: 95, y: 95, m: true, c: '1' }, { id: 2, l: 'CH₂', x: 200, y: 95, m: true, c: '2' }, { id: 3, l: 'CH₂', x: 305, y: 95, m: true, c: '3' }, { id: 4, l: 'CH₃', x: 410, y: 95, m: true, c: '4' }],
    bonds: [[1, 2, 1], [2, 3, 1], [3, 4, 1]],
    drawSpec: { C: 4, H: 10, O: 0, N: 0, doubleBonds: 0, tripleBonds: 0 },
    stepByStepHint: ['4 C mạch không nhánh → butane.'],
    coreExplanation: 'Butane dễ hóa lỏng dưới áp suất nhẹ, thường nạp trong bật lửa và bình gas mini.'
  },
  {
    id: 'nom_9_5', gameId: 'nomenclature', grade: 9, chapterId: 'k9_c7', topicId: 'g9_hydrocarbon',
    title: 'CH₂=CH₂ (Ethene / Ethylene)', formula: 'C₂H₄', renderType: 'graph',
    answer: 'ethene', altAnswers: ['ethylene'],
    chips: ['meth', 'eth', 'prop', 'ane', 'ene'],
    nodes: [{ id: 1, l: 'CH₂', x: 185, y: 95, m: true, c: '1' }, { id: 2, l: 'CH₂', x: 325, y: 95, m: true, c: '2' }],
    bonds: [[1, 2, 2]],
    drawSpec: { C: 2, H: 4, O: 0, N: 0, doubleBonds: 1, tripleBonds: 0 },
    stepByStepHint: ['2 C có 1 liên kết đôi C=C → ethene (tên thường: ethylene).'],
    coreExplanation: 'Ethene làm mất màu nước bromine và dùng làm nguyên liệu sản xuất nhựa PE.'
  },
  {
    id: 'nom_9_6', gameId: 'nomenclature', grade: 9, chapterId: 'k9_c7', topicId: 'g9_hydrocarbon',
    title: 'CH₂=CH–CH₃ (Propene / Propylene)', formula: 'C₃H₆', renderType: 'graph',
    answer: 'propene', altAnswers: ['propylene'],
    chips: ['eth', 'prop', 'but', 'ane', 'ene'],
    nodes: [{ id: 1, l: 'CH₂', x: 140, y: 95, m: true, c: '1' }, { id: 2, l: 'CH', x: 255, y: 95, m: true, c: '2' }, { id: 3, l: 'CH₃', x: 370, y: 95, m: true, c: '3' }],
    bonds: [[1, 2, 2], [2, 3, 1]],
    drawSpec: { C: 3, H: 6, O: 0, N: 0, doubleBonds: 1, tripleBonds: 0 },
    stepByStepHint: ['3 C có 1 nối đôi C=C → propene (không cần chỉ số 1).'],
    coreExplanation: 'Trùng hợp propene thu được nhựa polypropylene (PP).'
  },
  {
    id: 'nom_9_7', gameId: 'nomenclature', grade: 9, chapterId: 'k9_c8', topicId: 'g9_alc_acid',
    title: 'C₂H₅OH (Ethanol / Ethylic alcohol)', formula: 'CH₃CH₂OH', renderType: 'graph',
    answer: 'ethanol', altAnswers: ['ethylic alcohol', 'ethyl alcohol'],
    chips: ['methan', 'ethan', 'propan', 'ol', 'al'],
    nodes: [{ id: 1, l: 'CH₃', x: 140, y: 95, m: true, c: '2' }, { id: 2, l: 'CH₂', x: 255, y: 95, m: true, c: '1' }, { id: 3, l: 'OH', x: 365, y: 95, m: false }],
    bonds: [[1, 2, 1], [2, 3, 1]],
    drawSpec: { C: 2, H: 6, O: 1, N: 0 },
    stepByStepHint: ['2 C gắn nhóm –OH → ethane bỏ -e thêm -ol → ethanol.'],
    coreExplanation: 'Ethanol (ethylic alcohol) tan vô hạn trong nước nhờ liên kết hydrogen, dùng pha chế xăng E5.'
  },
  {
    id: 'nom_9_8', gameId: 'nomenclature', grade: 9, chapterId: 'k9_c8', topicId: 'g9_alc_acid',
    title: 'CH₃COOH (Ethanoic acid / Acetic acid)', formula: 'CH₃COOH', renderType: 'graph',
    answer: 'ethanoic acid', altAnswers: ['acetic acid'],
    chips: ['methan', 'ethan', 'propan', 'oic ', 'acid'],
    nodes: [{ id: 1, l: 'CH₃', x: 150, y: 105, m: true, c: '2' }, { id: 2, l: 'C', x: 255, y: 105, m: true, c: '1' }, { id: 3, l: 'O', x: 255, y: 38, m: false }, { id: 4, l: 'OH', x: 360, y: 105, m: false }],
    bonds: [[1, 2, 1], [2, 3, 2], [2, 4, 1]],
    drawSpec: { C: 2, H: 4, O: 2, N: 0, doubleBonds: 1 },
    stepByStepHint: ['Nhóm –COOH có 2 C tổng cộng → ethanoic acid (tên thường: acetic acid).'],
    coreExplanation: 'Acetic acid là thành phần tạo vị chua của giấm ăn (nồng độ 2–5%).'
  },
  {
    id: 'nom_9_9', gameId: 'nomenclature', grade: 9, chapterId: 'k9_c8', topicId: 'g9_alc_acid',
    title: 'CH₃COOC₂H₅ (Ethyl ethanoate / Ethyl acetate)', formula: 'CH₃COOC₂H₅', renderType: 'graph',
    answer: 'ethyl ethanoate', altAnswers: ['ethyl acetate'],
    chips: ['ethyl ', 'methyl ', 'ethanoate', 'propanoate'],
    nodes: [{ id: 1, l: 'CH₃', x: 80, y: 110, m: true, c: '2' }, { id: 2, l: 'C', x: 175, y: 110, m: true, c: '1' }, { id: 3, l: 'O', x: 175, y: 42, m: false }, { id: 4, l: 'O', x: 265, y: 110, m: false }, { id: 5, l: 'CH₂', x: 355, y: 110, m: false }, { id: 6, l: 'CH₃', x: 440, y: 110, m: false }],
    bonds: [[1, 2, 1], [2, 3, 2], [2, 4, 1], [4, 5, 1], [5, 6, 1]],
    drawSpec: { C: 4, H: 8, O: 2, N: 0, doubleBonds: 1 },
    stepByStepHint: ['Gốc –C₂H₅ gắn O đọc trước (ethyl), phần acid 2C đọc là ethanoate.'],
    coreExplanation: 'Ester có mùi thơm dễ chịu, tạo thành từ phản ứng ester hóa giữa acetic acid và ethanol.'
  },

  // ======================== HÓA 10: HALOGEN & VÔ CƠ ========================
  {
    id: 'nom_10_h1', gameId: 'nomenclature', grade: 10, chapterId: 'k10_c7', topicId: 'g10_halogen',
    title: 'HF (Hydrogen fluoride)', formula: 'HF (khí)', renderType: 'formula',
    answer: 'hydrogen fluoride', altAnswers: ['hydrofluoric acid'],
    chips: ['hydrogen ', 'fluor', 'chlor', 'ide', 'ate'],
    stepByStepHint: ['Hợp chất khí HX gọi là: hydrogen + tên gốc halide (-ide).', 'F → hydrogen fluoride.'],
    coreExplanation: 'Hydrogen fluoride tạo liên kết hydrogen liên phân tử rất mạnh nên có t°s (+19,5 °C) cao bất thường.'
  },
  {
    id: 'nom_10_h2', gameId: 'nomenclature', grade: 10, chapterId: 'k10_c7', topicId: 'g10_halogen',
    title: 'HBr (Hydrogen bromide)', formula: 'HBr (khí)', renderType: 'formula',
    answer: 'hydrogen bromide', altAnswers: ['hydrobromic acid'],
    chips: ['hydrogen ', 'brom', 'iod', 'ide', 'ate'],
    stepByStepHint: ['Khí HBr gọi là hydrogen bromide (dung dịch gọi là hydrobromic acid).'],
    coreExplanation: 'Trong dãy HF → HCl → HBr → HI, độ bền liên kết giảm dần nên tính acid và tính khử tăng dần.'
  },
  {
    id: 'nom_10_h3', gameId: 'nomenclature', grade: 10, chapterId: 'k10_c7', topicId: 'g10_halogen',
    title: 'NaClO (Sodium hypochlorite)', formula: 'NaClO', renderType: 'formula',
    answer: 'sodium hypochlorite', altAnswers: [],
    chips: ['sodium ', 'hypo', 'chlor', 'ite', 'ate'],
    stepByStepHint: ['Gốc ClO⁻ (Cl số oxi hóa +1) gọi là hypochlorite → sodium hypochlorite.'],
    coreExplanation: 'NaClO là thành phần hoạt chất tẩy trắng và sát trùng trong nước Javel.'
  },
  {
    id: 'nom_10_h4', gameId: 'nomenclature', grade: 10, chapterId: 'k10_c7', topicId: 'g10_halogen',
    title: 'KClO₃ (Potassium chlorate)', formula: 'KClO₃', renderType: 'formula',
    answer: 'potassium chlorate', altAnswers: [],
    chips: ['potassium ', 'sodium ', 'chlor', 'ate', 'ide'],
    stepByStepHint: ['Gốc ClO₃⁻ (Cl số oxi hóa +5) đọc là chlorate → potassium chlorate.'],
    coreExplanation: 'KClO₃ là chất oxi hóa mạnh, dùng sản xuất diêm, pháo hoa và điều chế O₂ trong phòng thí nghiệm.'
  },
  {
    id: 'nom_10_i1', gameId: 'nomenclature', grade: 10, chapterId: 'k10_c4', topicId: 'g10_inorg',
    title: 'KMnO₄ (Potassium permanganate)', formula: 'KMnO₄', renderType: 'formula',
    answer: 'potassium permanganate', altAnswers: ['thuốc tím'],
    chips: ['potassium ', 'per', 'mangan', 'ate', 'ide'],
    stepByStepHint: ['Gốc MnO₄⁻ (Mn mức +7) đọc là permanganate → potassium permanganate.'],
    coreExplanation: 'KMnO₄ (thuốc tím) là chất oxi hóa rất mạnh, dùng sát trùng và chuẩn độ oxi hóa – khử.'
  },
  {
    id: 'nom_10_i2', gameId: 'nomenclature', grade: 10, chapterId: 'k10_c4', topicId: 'g10_inorg',
    title: 'K₂Cr₂O₇ (Potassium dichromate)', formula: 'K₂Cr₂O₇', renderType: 'formula',
    answer: 'potassium dichromate', altAnswers: [],
    chips: ['potassium ', 'di', 'chrom', 'ate', 'ite'],
    stepByStepHint: ['Gốc Cr₂O₇²⁻ đọc là dichromate → potassium dichromate.'],
    coreExplanation: 'K₂Cr₂O₇ là tinh thể màu da cam, oxi hóa mạnh trong môi trường acid (Cr⁺⁶ → Cr³⁺ xanh lục).'
  },
  {
    id: 'nom_10_i3', gameId: 'nomenclature', grade: 10, chapterId: 'k10_c3', topicId: 'g10_inorg',
    title: 'NH₄Cl (Ammonium chloride)', formula: 'NH₄Cl', renderType: 'formula',
    answer: 'ammonium chloride', altAnswers: [],
    chips: ['ammonium ', 'ammonia ', 'chlor', 'ide', 'ate'],
    stepByStepHint: ['Cation NH₄⁺ đọc là ammonium; anion Cl⁻ đọc là chloride.'],
    coreExplanation: 'Muối ammonium chứa ion NH₄⁺ (có 1 liên kết cho–nhận N→H) và liên kết ion với gốc acid.'
  },
  {
    id: 'nom_10_i4', gameId: 'nomenclature', grade: 10, chapterId: 'k10_c3', topicId: 'g10_inorg',
    title: 'Al₂(SO₄)₃ (Aluminium sulfate)', formula: 'Al₂(SO₄)₃', renderType: 'formula',
    answer: 'aluminium sulfate', altAnswers: ['aluminum sulfate'],
    chips: ['aluminium ', 'sulf', 'ate', 'ite', 'ide'],
    stepByStepHint: ['Al chỉ có hóa trị III cố định → aluminium sulfate.'],
    coreExplanation: 'Aluminium sulfate là thành phần chính của phèn nhôm dùng làm trong nước.'
  },

  // ======================== HÓA 11: ALKANE (GỒM ISO-, NEO-) ========================
  {
    id: 'nom_11_alk0', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c4', topicId: 'g11_alkane',
    title: '2-methylpropane (Isobutane)', formula: 'CH₃–CH(CH₃)–CH₃', renderType: 'graph',
    answer: '2-methylpropane', altAnswers: ['isobutane', 'methylpropane'],
    chips: ['2-', 'iso', 'methyl', 'prop', 'but', 'ane'],
    nodes: [{ id: 1, l: 'CH₃', x: 140, y: 115, m: true, c: '1' }, { id: 2, l: 'CH', x: 255, y: 115, m: true, c: '2' }, { id: 3, l: 'CH₃', x: 370, y: 115, m: true, c: '3' }, { id: 4, l: 'CH₃', x: 255, y: 42, m: false }],
    bonds: [[1, 2, 1], [2, 3, 1], [2, 4, 1]],
    drawSpec: { C: 4, H: 10, O: 0, N: 0, doubleBonds: 0, tripleBonds: 0 },
    stepByStepHint: ['Mạch chính 3C (propane), 1 nhánh –CH₃ ở C2 → 2-methylpropane.', 'Tổng 4C có đầu nhánh (CH₃)₂CH– nên tên thường là isobutane.'],
    coreExplanation: 'Isobutane là đồng phân mạch nhánh của butane (C₄H₁₀), đại diện đơn giản nhất cho tiền tố iso-.'
  },
  {
    id: 'nom_11_alk1', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c4', topicId: 'g11_alkane',
    title: '2-methylbutane (Isopentane)', formula: 'CH₃–CH(CH₃)–CH₂–CH₃', renderType: 'graph',
    answer: '2-methylbutane', altAnswers: ['isopentane'],
    chips: ['2-', '3-', 'methyl', 'but', 'prop', 'ane'],
    nodes: [{ id: 1, l: 'CH₃', x: 90, y: 110, m: true, c: '1' }, { id: 2, l: 'CH', x: 190, y: 110, m: true, c: '2' }, { id: 3, l: 'CH₂', x: 290, y: 110, m: true, c: '3' }, { id: 4, l: 'CH₃', x: 390, y: 110, m: true, c: '4' }, { id: 5, l: 'CH₃', x: 190, y: 42, m: false }],
    bonds: [[1, 2, 1], [2, 3, 1], [3, 4, 1], [2, 5, 1]],
    drawSpec: { C: 5, H: 12, O: 0, N: 0, doubleBonds: 0, tripleBonds: 0 },
    stepByStepHint: ['Mạch chính dài nhất 4C (butane), đánh số từ đầu gần nhánh –CH₃ nhất → 2-methylbutane.', 'Tên thường (tổng 5C, 1 nhánh ở C2): isopentane.'],
    coreExplanation: 'Quy tắc IUPAC ưu tiên mạch carbon dài nhất và chỉ số vị trí nhánh nhỏ nhất.',
    misconception: 'Hay đánh số từ đầu xa nhánh (phải sang trái) dẫn tới gọi sai thành "3-methylbutane" thay vì chọn chỉ số vị trí nhỏ nhất là 2.'
  },
  {
    id: 'nom_11_alk2', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c4', topicId: 'g11_alkane',
    title: '2,2-dimethylpropane (Neopentane)', formula: 'C(CH₃)₄', renderType: 'graph',
    answer: '2,2-dimethylpropane', altAnswers: ['neopentane'],
    chips: ['2,2-', '2-', 'di', 'methyl', 'prop', 'ane'],
    nodes: [{ id: 1, l: 'CH₃', x: 130, y: 100, m: true, c: '1' }, { id: 2, l: 'C', x: 240, y: 100, m: true, c: '2' }, { id: 3, l: 'CH₃', x: 350, y: 100, m: true, c: '3' }, { id: 4, l: 'CH₃', x: 240, y: 38, m: false }, { id: 5, l: 'CH₃', x: 240, y: 162, m: false }],
    bonds: [[1, 2, 1], [2, 3, 1], [2, 4, 1], [2, 5, 1]],
    drawSpec: { C: 5, H: 12, O: 0, N: 0, doubleBonds: 0, tripleBonds: 0 },
    stepByStepHint: ['Mạch chính 3C (propane), 2 nhánh –CH₃ cùng ở C2 → 2,2-dimethylpropane.', 'Tên thường (có khối (CH₃)₃C– tổng 5C): neopentane.'],
    coreExplanation: 'Hai nhánh giống nhau cùng gắn vào 1 C phải lặp chỉ số (2,2-) và dùng tiền tố di-.'
  },
  {
    id: 'nom_11_alk3', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c4', topicId: 'g11_alkane',
    title: '2,3-dimethylpentane', formula: 'CH₃–CH(CH₃)–CH(CH₃)–CH₂–CH₃', renderType: 'graph',
    answer: '2,3-dimethylpentane', altAnswers: [],
    chips: ['2,3-', '3,4-', 'di', 'methyl', 'pent', 'ane'],
    nodes: [
      { id: 1, l: 'CH₃', x: 65, y: 115, m: true, c: '1' }, { id: 2, l: 'CH', x: 160, y: 115, m: true, c: '2' },
      { id: 3, l: 'CH', x: 255, y: 115, m: true, c: '3' }, { id: 4, l: 'CH₂', x: 350, y: 115, m: true, c: '4' },
      { id: 5, l: 'CH₃', x: 445, y: 115, m: true, c: '5' }, { id: 6, l: 'CH₃', x: 160, y: 45, m: false },
      { id: 7, l: 'CH₃', x: 255, y: 45, m: false },
    ],
    bonds: [[1, 2, 1], [2, 3, 1], [3, 4, 1], [4, 5, 1], [2, 6, 1], [3, 7, 1]],
    stepByStepHint: ['Mạch chính 5C (pentane), đánh số từ trái sang phải để bộ chỉ số (2,3) nhỏ hơn (3,4).'],
    coreExplanation: 'Chọn chiều đánh số sao cho bộ chỉ số vị trí các nhánh nhỏ nhất.'
  },

  // ======================== HÓA 11: CYCLOALKANE ========================
  {
    id: 'nom_11_cyc1', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c4', topicId: 'g11_cycloalkane',
    title: 'Cyclopropane', formula: 'C₃H₆ (vòng 3 cạnh)', renderType: 'ring', ringType: 'cyclo3',
    answer: 'cyclopropane', altAnswers: [],
    chips: ['cyclo', 'prop', 'but', 'ane', 'ene'],
    stepByStepHint: ['Vòng no 3 nguyên tử C: thêm tiền tố "cyclo" trước tên alkane 3C → cyclopropane.'],
    coreExplanation: 'Cycloalkane có công thức chung CₙH₂ₙ (n ≥ 3), tên gọi = cyclo + tên alkane tương ứng.'
  },
  {
    id: 'nom_11_cyc1b', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c4', topicId: 'g11_cycloalkane',
    title: 'Cyclobutane', formula: 'C₄H₈ (vòng 4 cạnh)', renderType: 'ring', ringType: 'cyclo4',
    answer: 'cyclobutane', altAnswers: [],
    chips: ['cyclo', 'but', 'prop', 'ane', 'ene'],
    stepByStepHint: ['Vòng vuông no gồm 4 nguyên tử C → cyclobutane.'],
    coreExplanation: 'Cyclobutane là vòng 4 cạnh no, đồng phân mạch vòng của alkene C₄H₈.'
  },
  {
    id: 'nom_11_cyc2', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c4', topicId: 'g11_cycloalkane',
    title: 'Cyclopentane', formula: 'C₅H₁₀ (vòng 5 cạnh)', renderType: 'ring', ringType: 'cyclo5',
    answer: 'cyclopentane', altAnswers: [],
    chips: ['cyclo', 'pent', 'hex', 'ane', 'ene'],
    stepByStepHint: ['Vòng no 5 cạnh (5 nguyên tử C) → cyclopentane.'],
    coreExplanation: 'Vòng 5 cạnh cyclopentane khá bền về mặt góc liên kết so với vòng 3, 4 cạnh.'
  },
  {
    id: 'nom_11_cyc3', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c4', topicId: 'g11_cycloalkane',
    title: 'Cyclohexane', formula: 'C₆H₁₂ (vòng 6 cạnh)', renderType: 'ring', ringType: 'cyclo6',
    answer: 'cyclohexane', altAnswers: [],
    chips: ['cyclo', 'hex', 'pent', 'ane', 'benzene'],
    stepByStepHint: ['Vòng 6 cạnh chỉ có liên kết đơn (khác benzene có vòng tròn π ở giữa) → cyclohexane.'],
    coreExplanation: 'Cyclohexane là vòng no 6 cạnh bền nhất (dạng ghế không sức căng góc).'
  },

  // ======================== HÓA 11: ALKENE (GỒM CIS- / TRANS-) ========================
  {
    id: 'nom_11_ene0', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c4', topicId: 'g11_alkene',
    title: '2-methylpropene (Isobutylene)', formula: 'CH₂=C(CH₃)₂', renderType: 'graph',
    answer: '2-methylpropene', altAnswers: ['methylpropene', 'isobutylene', 'isobutene'],
    chips: ['2-', 'methyl', 'prop', 'but', 'ene', 'ane'],
    nodes: [{ id: 1, l: 'CH₂', x: 140, y: 115, m: true, c: '1' }, { id: 2, l: 'C', x: 255, y: 115, m: true, c: '2' }, { id: 3, l: 'CH₃', x: 370, y: 115, m: true, c: '3' }, { id: 4, l: 'CH₃', x: 255, y: 42, m: false }],
    bonds: [[1, 2, 2], [2, 3, 1], [2, 4, 1]],
    drawSpec: { C: 4, H: 8, O: 0, N: 0, doubleBonds: 1 },
    stepByStepHint: ['Mạch chính 3C chứa nối đôi (propene), nhánh –CH₃ ở C2 → 2-methylpropene (isobutylene).'],
    coreExplanation: '2-methylpropene không có đồng phân hình học vì C1 gắn 2 nguyên tử H giống nhau.'
  },
  {
    id: 'nom_11_ene_cis', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c4', topicId: 'g11_alkene',
    title: 'cis-but-2-ene (Đồng phân hình học cis)', formula: 'cis-CH₃–CH=CH–CH₃', renderType: 'geom', geomType: 'cis_but2ene',
    answer: 'cis-but-2-ene', altAnswers: ['(Z)-but-2-ene'],
    chips: ['cis-', 'trans-', 'but', '-1-ene', '-2-ene'],
    stepByStepHint: ['Hai nhóm –CH₃ của mạch chính nằm CÙNG MỘT PHÍA so với liên kết đôi C=C → tiền tố cis-.', 'Mạch 4C, nối đôi ở C2 → cis-but-2-ene.'],
    coreExplanation: 'Đồng phân cis- có 2 phần mạch chính nằm cùng một phía mặt phẳng chứa liên kết đôi C=C (hình dạng chữ U).',
    misconception: 'Hay nhầm "cis-" (2 phần mạch chính nằm cùng phía dạng chữ U) với "trans-" (nằm chéo khác phía qua liên kết đôi C=C dạng chữ Z).'
  },
  {
    id: 'nom_11_ene_trans', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c4', topicId: 'g11_alkene',
    title: 'trans-but-2-ene (Đồng phân hình học trans)', formula: 'trans-CH₃–CH=CH–CH₃', renderType: 'geom', geomType: 'trans_but2ene',
    answer: 'trans-but-2-ene', altAnswers: ['(E)-but-2-ene'],
    chips: ['cis-', 'trans-', 'but', '-1-ene', '-2-ene'],
    stepByStepHint: ['Hai nhóm –CH₃ của mạch chính nằm KHÁC PHÍA (chéo nhau) qua liên kết đôi C=C → tiền tố trans-.', 'Ghép thành trans-but-2-ene.'],
    coreExplanation: 'Đồng phân trans- có 2 phần mạch chính nằm đối diện chéo qua nối đôi C=C (hình chữ Z), thường bền nhiệt động hơn dạng cis-.'
  },
  {
    id: 'nom_11_ene1', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c4', topicId: 'g11_alkene',
    title: '2-methylbut-1-ene', formula: 'CH₂=C(CH₃)–CH₂–CH₃', renderType: 'graph',
    answer: '2-methylbut-1-ene', altAnswers: [],
    chips: ['2-', '3-', 'methyl', 'but', '-1-ene', '-2-ene'],
    nodes: [{ id: 1, l: 'CH₂', x: 90, y: 110, m: true, c: '1' }, { id: 2, l: 'C', x: 190, y: 110, m: true, c: '2' }, { id: 3, l: 'CH₂', x: 290, y: 110, m: true, c: '3' }, { id: 4, l: 'CH₃', x: 390, y: 110, m: true, c: '4' }, { id: 5, l: 'CH₃', x: 190, y: 42, m: false }],
    bonds: [[1, 2, 2], [2, 3, 1], [3, 4, 1], [2, 5, 1]],
    drawSpec: { C: 5, H: 10, O: 0, N: 0, doubleBonds: 1 },
    stepByStepHint: ['Mạch chính 4C chứa nối đôi, đánh số từ đầu gần nối đôi nhất (-1-ene), nhánh ở C2.'],
    coreExplanation: 'Với alkene, luôn ưu tiên đánh số nhỏ nhất cho liên kết đôi C=C trước nhánh alkyl.',
    misconception: 'Thường quên ưu tiên liên kết đôi C=C trước nhánh alkyl, hoặc chọn nhầm mạch dài nhất nhưng không chứa liên kết đôi.'
  },
  {
    id: 'nom_11_ene2', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c4', topicId: 'g11_alkene',
    title: '3-methylpent-2-ene', formula: 'CH₃–CH=C(CH₃)–CH₂–CH₃', renderType: 'graph',
    answer: '3-methylpent-2-ene', altAnswers: [],
    chips: ['3-', '2-', 'methyl', 'pent', '-2-ene', '-3-ene'],
    nodes: [
      { id: 1, l: 'CH₃', x: 65, y: 115, m: true, c: '1' }, { id: 2, l: 'CH', x: 160, y: 115, m: true, c: '2' },
      { id: 3, l: 'C', x: 255, y: 115, m: true, c: '3' }, { id: 4, l: 'CH₂', x: 350, y: 115, m: true, c: '4' },
      { id: 5, l: 'CH₃', x: 445, y: 115, m: true, c: '5' }, { id: 6, l: 'CH₃', x: 255, y: 45, m: false },
    ],
    bonds: [[1, 2, 1], [2, 3, 2], [3, 4, 1], [4, 5, 1], [3, 6, 1]],
    stepByStepHint: ['Đánh số từ trái sang phải để nối đôi ở C2 (-2-ene), nhánh –CH₃ ở C3.'],
    coreExplanation: 'Chỉ số vị trí liên kết đôi đặt ngay trước đuôi "-ene" theo chuẩn IUPAC GDPT 2018.'
  },

  // ======================== HÓA 11: ALKYNE ========================
  {
    id: 'nom_11_yne1', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c4', topicId: 'g11_alkyne',
    title: 'ethyne (Acetylene)', formula: 'CH≡CH', renderType: 'graph',
    answer: 'ethyne', altAnswers: ['acetylene'],
    chips: ['eth', 'meth', 'yne', 'ene', 'ane'],
    nodes: [{ id: 1, l: 'CH', x: 185, y: 95, m: true, c: '1' }, { id: 2, l: 'CH', x: 325, y: 95, m: true, c: '2' }],
    bonds: [[1, 2, 3]],
    drawSpec: { C: 2, H: 2, O: 0, N: 0, tripleBonds: 1 },
    stepByStepHint: ['2 C nối ba C≡C → ethyne (tên thường: acetylene).'],
    coreExplanation: 'Ethyne cháy tỏa nhiệt rất cao (~3000 °C) dùng trong đèn xì hàn cắt kim loại.'
  },
  {
    id: 'nom_11_yne2', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c4', topicId: 'g11_alkyne',
    title: 'but-2-yne', formula: 'CH₃–C≡C–CH₃', renderType: 'graph',
    answer: 'but-2-yne', altAnswers: [],
    chips: ['but', 'prop', '-1-yne', '-2-yne', '-2-ene'],
    nodes: [{ id: 1, l: 'CH₃', x: 90, y: 95, m: true, c: '1' }, { id: 2, l: 'C', x: 190, y: 95, m: true, c: '2' }, { id: 3, l: 'C', x: 290, y: 95, m: true, c: '3' }, { id: 4, l: 'CH₃', x: 390, y: 95, m: true, c: '4' }],
    bonds: [[1, 2, 1], [2, 3, 3], [3, 4, 1]],
    drawSpec: { C: 4, H: 6, O: 0, N: 0, tripleBonds: 1 },
    stepByStepHint: ['4C mạch thẳng, nối ba nằm giữa C2 và C3 → but-2-yne.'],
    coreExplanation: 'But-2-yne không có H gắn vào C nối ba nên không tạo kết tủa với AgNO₃/NH₃.'
  },
  {
    id: 'nom_11_yne3', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c4', topicId: 'g11_alkyne',
    title: '3-methylbut-1-yne', formula: 'CH≡C–CH(CH₃)–CH₃', renderType: 'graph',
    answer: '3-methylbut-1-yne', altAnswers: [],
    chips: ['3-', '2-', 'methyl', 'but', '-1-yne', '-3-yne'],
    nodes: [
      { id: 1, l: 'CH', x: 95, y: 115, m: true, c: '1' }, { id: 2, l: 'C', x: 195, y: 115, m: true, c: '2' },
      { id: 3, l: 'CH', x: 295, y: 115, m: true, c: '3' }, { id: 4, l: 'CH₃', x: 395, y: 115, m: true, c: '4' },
      { id: 5, l: 'CH₃', x: 295, y: 45, m: false },
    ],
    bonds: [[1, 2, 3], [2, 3, 1], [3, 4, 1], [3, 5, 1]],
    stepByStepHint: ['Đánh số 1 từ đầu có nối ba C≡C (-1-yne), nhánh –CH₃ ở C3.'],
    coreExplanation: 'Liên kết ba được ưu tiên đánh số nhỏ nhất trước nhánh alkyl.'
  },

  // ======================== HÓA 11: ARENE (FULL VÒNG BENZENE · O, M, P) ========================
  {
    id: 'nom_11_ar1', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c4', topicId: 'g11_arene',
    title: 'Benzene (C₆H₆)', formula: 'C₆H₆', renderType: 'ring', ringType: 'benzene',
    answer: 'benzene', altAnswers: [],
    chips: ['benz', 'cyclohex', 'ene', 'ane'],
    stepByStepHint: ['Vòng thơm 6 cạnh có hệ liên hợp π (vòng tròn ở giữa) → benzene.'],
    coreExplanation: 'Benzene là hydrocarbon thơm đơn giản nhất, dễ thế, khó cộng, bền với chất oxi hóa.'
  },
  {
    id: 'nom_11_ar2', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c4', topicId: 'g11_arene',
    title: 'Methylbenzene (Toluene)', formula: 'C₆H₅–CH₃', renderType: 'ring', ringType: 'toluene',
    answer: 'methylbenzene', altAnswers: ['toluene'],
    chips: ['methyl', 'ethyl', 'benzene', 'phenol'],
    stepByStepHint: ['Vòng benzene gắn 1 nhóm –CH₃ → methylbenzene (tên thường: toluene).'],
    coreExplanation: 'Toluene làm mất màu dung dịch KMnO₄ khi đun nóng, giúp phân biệt với benzene.'
  },
  {
    id: 'nom_11_ar2b', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c4', topicId: 'g11_arene',
    title: 'Ethylbenzene', formula: 'C₆H₅–CH₂–CH₃', renderType: 'ring', ringType: 'ethylbenzene',
    answer: 'ethylbenzene', altAnswers: [],
    chips: ['ethyl', 'methyl', 'vinyl', 'benzene'],
    stepByStepHint: ['Vòng benzene gắn 1 gốc ethyl (–CH₂–CH₃) → ethylbenzene.'],
    coreExplanation: 'Ethylbenzene (C₈H₁₀) là đồng phân của các xylene, dùng tách H₂ sản xuất styrene.'
  },
  {
    id: 'nom_11_ar3', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c4', topicId: 'g11_arene',
    title: 'Vinylbenzene (Styrene)', formula: 'C₆H₅–CH=CH₂', renderType: 'ring', ringType: 'styrene',
    answer: 'styrene', altAnswers: ['vinylbenzene', 'phenylethene'],
    chips: ['styr', 'vinyl', 'benzene', 'ene'],
    stepByStepHint: ['Vòng benzene gắn nhóm vinyl (–CH=CH₂) → styrene (hoặc vinylbenzene).'],
    coreExplanation: 'Styrene làm mất màu nước Br₂ ngay ở nhiệt độ thường và trùng hợp tạo nhựa PS.'
  },
  {
    id: 'nom_11_ar3b', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c4', topicId: 'g11_arene',
    title: 'Isopropylbenzene (Cumene)', formula: 'C₆H₅–CH(CH₃)₂', renderType: 'ring', ringType: 'cumene',
    answer: 'isopropylbenzene', altAnswers: ['cumene', '(1-methylethyl)benzene'],
    chips: ['iso', 'propyl', 'ethyl', 'benzene', 'cumene'],
    stepByStepHint: ['Vòng benzene gắn gốc nhánh 3C isopropyl –CH(CH₃)₂ → isopropylbenzene (tên thường: cumene).'],
    coreExplanation: 'Cumene là nguyên liệu công nghiệp quan trọng để sản xuất đồng thời phenol và acetone.'
  },
  {
    id: 'nom_11_ar_ox', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c4', topicId: 'g11_arene',
    title: '1,2-dimethylbenzene (o-xylene)', formula: 'o-C₆H₄(CH₃)₂', renderType: 'ring', ringType: 'o_xylene',
    answer: '1,2-dimethylbenzene', altAnswers: ['o-xylene', 'ortho-xylene'],
    chips: ['1,2-', '1,3-', '1,4-', 'di', 'methyl', 'benzene'],
    stepByStepHint: ['2 nhánh –CH₃ nằm KỀ NHAU trên vòng benzene (vị trí 1,2 = ortho) → 1,2-dimethylbenzene (o-xylene).'],
    coreExplanation: 'Hai nhóm thế nằm kề nhau trên vòng benzene ký hiệu là 1,2- hoặc ortho- (o-).'
  },
  {
    id: 'nom_11_ar_mx', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c4', topicId: 'g11_arene',
    title: '1,3-dimethylbenzene (m-xylene)', formula: 'm-C₆H₄(CH₃)₂', renderType: 'ring', ringType: 'm_xylene',
    answer: '1,3-dimethylbenzene', altAnswers: ['m-xylene', 'meta-xylene'],
    chips: ['1,2-', '1,3-', '1,4-', 'di', 'methyl', 'benzene'],
    stepByStepHint: ['2 nhánh –CH₃ CÁCH NHAU 1 ĐỈNH trên vòng benzene (vị trí 1,3 = meta) → 1,3-dimethylbenzene (m-xylene).'],
    coreExplanation: 'Hai nhóm thế cách nhau 1 đỉnh C trên vòng benzene ký hiệu là 1,3- hoặc meta- (m-).'
  },
  {
    id: 'nom_11_ar4', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c4', topicId: 'g11_arene',
    title: '1,4-dimethylbenzene (p-xylene)', formula: 'p-C₆H₄(CH₃)₂', renderType: 'ring', ringType: 'p_xylene',
    answer: '1,4-dimethylbenzene', altAnswers: ['p-xylene', 'para-xylene'],
    chips: ['1,4-', '1,2-', 'di', 'methyl', 'benzene'],
    stepByStepHint: ['2 nhánh –CH₃ ĐỐI DIỆN nhau trên vòng benzene (vị trí 1,4 = para) → 1,4-dimethylbenzene (p-xylene).'],
    coreExplanation: 'Hai nhóm thế đối diện qua tâm vòng benzene ký hiệu là 1,4- hoặc para- (p-).'
  },
  {
    id: 'nom_11_ar5', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c4', topicId: 'g11_arene',
    title: 'Naphthalene (C₁₀H₈ · 2 vòng thơm ghép)', formula: 'C₁₀H₈', renderType: 'ring', ringType: 'naphthalene',
    answer: 'naphthalene', altAnswers: [],
    chips: ['naphthal', 'benz', 'ene', 'ane'],
    stepByStepHint: ['2 vòng benzene ghép chung 1 cạnh (C₁₀H₈, băng phiến) → naphthalene.'],
    coreExplanation: 'Naphthalene là chất rắn tinh thể trắng, dễ thăng hoa ở nhiệt độ thường (băng phiến).'
  },

  // ======================== HÓA 11: DẪN XUẤT HALOGEN ========================
  {
    id: 'nom_11_hal0', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c5', topicId: 'g11_halogen',
    title: 'Chloroethene (Vinyl chloride)', formula: 'CH₂=CH–Cl', renderType: 'graph',
    answer: 'chloroethene', altAnswers: ['vinyl chloride'],
    chips: ['chloro', 'vinyl ', 'eth', 'ene', 'chloride'],
    nodes: [{ id: 1, l: 'CH₂', x: 140, y: 100, m: true, c: '2' }, { id: 2, l: 'CH', x: 255, y: 100, m: true, c: '1' }, { id: 3, l: 'Cl', x: 365, y: 100, m: false }],
    bonds: [[1, 2, 2], [2, 3, 1]],
    stepByStepHint: ['Gốc CH₂=CH– là vinyl → tên gốc–chức: vinyl chloride; tên thay thế: chloroethene.'],
    coreExplanation: 'Chloroethene (vinyl chloride) là monomer trùng hợp tạo nhựa PVC.'
  },
  {
    id: 'nom_11_hal1', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c5', topicId: 'g11_halogen',
    title: '2-chlorobutane', formula: 'CH₃–CHCl–CH₂–CH₃', renderType: 'graph',
    answer: '2-chlorobutane', altAnswers: ['sec-butyl chloride'],
    chips: ['2-', '3-', 'chloro', 'bromo', 'but', 'ane'],
    nodes: [
      { id: 1, l: 'CH₃', x: 95, y: 115, m: true, c: '1' }, { id: 2, l: 'CH', x: 195, y: 115, m: true, c: '2' },
      { id: 3, l: 'CH₂', x: 295, y: 115, m: true, c: '3' }, { id: 4, l: 'CH₃', x: 395, y: 115, m: true, c: '4' },
      { id: 5, l: 'Cl', x: 195, y: 45, m: false },
    ],
    bonds: [[1, 2, 1], [2, 3, 1], [3, 4, 1], [2, 5, 1]],
    stepByStepHint: ['Mạch chính 4C (butane), Cl gắn ở C2 → 2-chlorobutane.'],
    coreExplanation: 'Nguyên tử halogen (fluoro, chloro, bromo, iodo) được gọi như nhánh đặt trước tên hydrocarbon.'
  },
  {
    id: 'nom_11_hal2', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c5', topicId: 'g11_halogen',
    title: '1-bromo-2-methylpropane (Isobutyl bromide)', formula: 'BrCH₂–CH(CH₃)–CH₃', renderType: 'graph',
    answer: '1-bromo-2-methylpropane', altAnswers: ['isobutyl bromide'],
    chips: ['1-', '2-', 'bromo-', 'methyl', 'prop', 'ane'],
    nodes: [
      { id: 1, l: 'Br', x: 80, y: 115, m: false }, { id: 2, l: 'CH₂', x: 175, y: 115, m: true, c: '1' },
      { id: 3, l: 'CH', x: 275, y: 115, m: true, c: '2' }, { id: 4, l: 'CH₃', x: 375, y: 115, m: true, c: '3' },
      { id: 5, l: 'CH₃', x: 275, y: 45, m: false },
    ],
    bonds: [[1, 2, 1], [2, 3, 1], [3, 4, 1], [3, 5, 1]],
    stepByStepHint: ['Đánh số 1 từ C gắn Br; xếp chữ cái Alphabet: "b" (bromo) trước "m" (methyl).'],
    coreExplanation: 'Gọi tên các nhóm thế theo thứ tự bảng chữ cái tiếng Anh.'
  },
  {
    id: 'nom_11_hal3', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c5', topicId: 'g11_halogen',
    title: 'Chlorobenzene (Phenyl chloride)', formula: 'C₆H₅–Cl', renderType: 'ring', ringType: 'chlorobenzene',
    answer: 'chlorobenzene', altAnswers: ['phenyl chloride'],
    chips: ['chloro', 'bromo', 'benzene', 'phenol'],
    stepByStepHint: ['Nguyên tử Cl gắn trực tiếp vào vòng benzene → chlorobenzene.'],
    coreExplanation: 'Liên kết C–Cl gắn trực tiếp vòng thơm rất bền nên chlorobenzene chỉ bị thủy phân ở nhiệt độ và áp suất rất cao.'
  },

  // ======================== HÓA 11: ALCOHOL (ISO-, TERT-, ALLYL, BENZYL) ========================
  {
    id: 'nom_11_alc1', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c5', topicId: 'g11_alcohol',
    title: 'propan-2-ol (Isopropyl alcohol)', formula: 'CH₃–CH(OH)–CH₃', renderType: 'graph',
    answer: 'propan-2-ol', altAnswers: ['isopropyl alcohol'],
    chips: ['propan', 'butan', '-1-ol', '-2-ol', 'al'],
    nodes: [{ id: 1, l: 'CH₃', x: 130, y: 110, m: true, c: '1' }, { id: 2, l: 'CH', x: 240, y: 110, m: true, c: '2' }, { id: 3, l: 'CH₃', x: 350, y: 110, m: true, c: '3' }, { id: 4, l: 'OH', x: 240, y: 42, m: false }],
    bonds: [[1, 2, 1], [2, 3, 1], [2, 4, 1]],
    drawSpec: { C: 3, H: 8, O: 1, N: 0 },
    stepByStepHint: ['Mạch 3C, nhóm –OH gắn ở C số 2 → propan-2-ol (tên thường: isopropyl alcohol).'],
    coreExplanation: 'Alcohol bậc II khi bị oxi hóa bởi CuO đun nóng tạo ketone (propanone).'
  },
  {
    id: 'nom_11_alc1b', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c5', topicId: 'g11_alcohol',
    title: '2-methylpropan-1-ol (Isobutyl alcohol)', formula: '(CH₃)₂CH–CH₂–OH', renderType: 'graph',
    answer: '2-methylpropan-1-ol', altAnswers: ['isobutyl alcohol'],
    chips: ['2-', 'methyl', 'propan', '-1-ol', '-2-ol'],
    nodes: [
      { id: 1, l: 'CH₃', x: 95, y: 115, m: true, c: '3' }, { id: 2, l: 'CH', x: 195, y: 115, m: true, c: '2' },
      { id: 3, l: 'CH₂', x: 295, y: 115, m: true, c: '1' }, { id: 4, l: 'OH', x: 395, y: 115, m: false },
      { id: 5, l: 'CH₃', x: 195, y: 45, m: false },
    ],
    bonds: [[1, 2, 1], [2, 3, 1], [3, 4, 1], [2, 5, 1]],
    drawSpec: { C: 4, H: 10, O: 1, N: 0 },
    stepByStepHint: ['Đánh số 1 từ C gắn –OH → mạch chính 3C, nhánh –CH₃ ở C2 → 2-methylpropan-1-ol (isobutyl alcohol).'],
    coreExplanation: 'Đây là alcohol bậc I mạch nhánh (gốc isobutyl –CH₂–CH(CH₃)₂).'
  },
  {
    id: 'nom_11_alc2', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c5', topicId: 'g11_alcohol',
    title: '2-methylpropan-2-ol (tert-butyl alcohol)', formula: '(CH₃)₃C–OH', renderType: 'graph',
    answer: '2-methylpropan-2-ol', altAnswers: ['tert-butyl alcohol'],
    chips: ['2-', 'methyl', 'propan', '-2-ol', '-1-ol', 'butan'],
    nodes: [
      { id: 1, l: 'CH₃', x: 130, y: 100, m: true, c: '1' }, { id: 2, l: 'C', x: 245, y: 100, m: true, c: '2' },
      { id: 3, l: 'CH₃', x: 360, y: 100, m: true, c: '3' }, { id: 4, l: 'OH', x: 245, y: 38, m: false },
      { id: 5, l: 'CH₃', x: 245, y: 162, m: false },
    ],
    bonds: [[1, 2, 1], [2, 3, 1], [2, 4, 1], [2, 5, 1]],
    drawSpec: { C: 4, H: 10, O: 1, N: 0 },
    stepByStepHint: ['Mạch chính 3C chứa C gắn –OH; cả nhánh –CH₃ và –OH cùng ở C2 (gốc tert-butyl).'],
    coreExplanation: 'Alcohol bậc III (tert-butyl alcohol) không bị oxi hóa êm dịu bởi CuO đun nóng.'
  },
  {
    id: 'nom_11_alc2b', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c5', topicId: 'g11_alcohol',
    title: 'prop-2-en-1-ol (Allyl alcohol)', formula: 'CH₂=CH–CH₂–OH', renderType: 'graph',
    answer: 'prop-2-en-1-ol', altAnswers: ['allyl alcohol'],
    chips: ['prop', '-2-en', '-1-ol', '-1-en', 'allyl '],
    nodes: [{ id: 1, l: 'CH₂', x: 95, y: 105, m: true, c: '3' }, { id: 2, l: 'CH', x: 195, y: 105, m: true, c: '2' }, { id: 3, l: 'CH₂', x: 295, y: 105, m: true, c: '1' }, { id: 4, l: 'OH', x: 395, y: 105, m: false }],
    bonds: [[1, 2, 2], [2, 3, 1], [3, 4, 1]],
    drawSpec: { C: 3, H: 6, O: 1, N: 0, doubleBonds: 1 },
    stepByStepHint: ['Ưu tiên đánh số 1 từ C gắn –OH (hơn nối đôi!) → nối đôi ở C2 → prop-2-en-1-ol (allyl alcohol).'],
    coreExplanation: 'Gốc CH₂=CH–CH₂– gọi là gốc allyl; nhóm chức –OH được ưu tiên đánh số nhỏ hơn liên kết đôi C=C.',
    misconception: 'Hay đánh số 1 từ phía liên kết đôi C=C thành "prop-1-en-3-ol"; thực tế nhóm chức –OH được ưu tiên chỉ số nhỏ hơn nối đôi C=C.'
  },
  {
    id: 'nom_11_alc_bz', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c5', topicId: 'g11_alcohol',
    title: 'Benzyl alcohol (Phenylmethanol)', formula: 'C₆H₅–CH₂–OH', renderType: 'ring', ringType: 'benzyl_alcohol',
    answer: 'benzyl alcohol', altAnswers: ['phenylmethanol'],
    chips: ['benzyl ', 'phenyl', 'methanol', 'alcohol', 'phenol'],
    stepByStepHint: ['Có cầu nối –CH₂– giữa vòng benzene và –OH nên là gốc BENZYL (C₆H₅–CH₂–), KHÔNG phải phenol!'],
    coreExplanation: 'Benzyl alcohol (phenylmethanol) là alcohol thơm nên phản ứng với Na nhưng KHÔNG phản ứng với dung dịch NaOH.',
    misconception: 'Hay nhầm gốc benzyl (C₆H₅–CH₂–, có cầu CH₂) với phenyl (C₆H₅–, gắn trực tiếp) nên gọi nhầm sang phenol hoặc phenyl alcohol.'
  },
  {
    id: 'nom_11_alc3', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c5', topicId: 'g11_alcohol',
    title: 'Propane-1,2,3-triol (Glycerol)', formula: 'HOCH₂–CH(OH)–CH₂OH', renderType: 'graph',
    answer: 'propane-1,2,3-triol', altAnswers: ['glycerol'],
    chips: ['propane', '-1,2,3-', 'tri', 'di', 'ol'],
    nodes: [
      { id: 1, l: 'CH₂', x: 140, y: 115, m: true, c: '1' }, { id: 2, l: 'CH', x: 255, y: 115, m: true, c: '2' },
      { id: 3, l: 'CH₂', x: 370, y: 115, m: true, c: '3' },
      { id: 4, l: 'OH', x: 140, y: 45, m: false }, { id: 5, l: 'OH', x: 255, y: 45, m: false }, { id: 6, l: 'OH', x: 370, y: 45, m: false },
    ],
    bonds: [[1, 2, 1], [2, 3, 1], [1, 4, 1], [2, 5, 1], [3, 6, 1]],
    stepByStepHint: ['Giữ nguyên chữ "e" của propane trước "triol" → propane-1,2,3-triol (glycerol).'],
    coreExplanation: 'Polyalcohol có các nhóm –OH liền kề hòa tan Cu(OH)₂ tạo phức xanh lam thẫm.'
  },

  // ======================== HÓA 11: PHENOL ========================
  {
    id: 'nom_11_ph1', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c5', topicId: 'g11_phenol',
    title: 'Phenol (C₆H₅OH)', formula: 'C₆H₅OH', renderType: 'ring', ringType: 'phenol',
    answer: 'phenol', altAnswers: ['benzenol'],
    chips: ['phen', 'benz', 'ol', 'ene'],
    stepByStepHint: ['Nhóm –OH gắn TRỰC TIẾP vào nguyên tử C của vòng benzene → phenol.'],
    coreExplanation: 'Phenol có tính acid yếu (tan trong NaOH, không đổi màu quỳ) và tạo kết tủa trắng với nước Br₂.'
  },

  // ======================== HÓA 11: ALDEHYDE ========================
  {
    id: 'nom_11_ald1', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c6', topicId: 'g11_aldehyde',
    title: 'Methanal (Formaldehyde)', formula: 'HCHO', renderType: 'graph',
    answer: 'methanal', altAnswers: ['formaldehyde'],
    chips: ['methan', 'ethan', 'al', 'ol', 'one'],
    nodes: [{ id: 1, l: 'H', x: 145, y: 105, m: false }, { id: 2, l: 'C', x: 255, y: 105, m: true, c: '1' }, { id: 3, l: 'O', x: 255, y: 38, m: false }, { id: 4, l: 'H', x: 365, y: 105, m: false }],
    bonds: [[1, 2, 1], [2, 3, 2], [2, 4, 1]],
    drawSpec: { C: 1, H: 2, O: 1, N: 0, doubleBonds: 1 },
    stepByStepHint: ['Aldehyde 1C: methane đổi -e thành -al → methanal (tên thường: formaldehyde).'],
    coreExplanation: 'Dung dịch HCHO 37–40% trong nước gọi là formalin, dùng bảo quản mẫu sinh vật.'
  },
  {
    id: 'nom_11_ald2', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c6', topicId: 'g11_aldehyde',
    title: 'Ethanal (Acetaldehyde)', formula: 'CH₃CHO', renderType: 'graph',
    answer: 'ethanal', altAnswers: ['acetaldehyde'],
    chips: ['methan', 'ethan', 'propan', 'al', 'ol'],
    nodes: [{ id: 1, l: 'CH₃', x: 150, y: 105, m: true, c: '2' }, { id: 2, l: 'C', x: 260, y: 105, m: true, c: '1' }, { id: 3, l: 'O', x: 260, y: 38, m: false }, { id: 4, l: 'H', x: 365, y: 105, m: false }],
    bonds: [[1, 2, 1], [2, 3, 2], [2, 4, 1]],
    drawSpec: { C: 2, H: 4, O: 1, N: 0, doubleBonds: 1 },
    stepByStepHint: ['Aldehyde 2C → ethanal (tên thường: acetaldehyde).'],
    coreExplanation: 'Ethanal vừa có phản ứng tráng bạc vừa tạo kết tủa vàng iodoform (CHI₃) với I₂/NaOH.'
  },
  {
    id: 'nom_11_ald3', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c6', topicId: 'g11_aldehyde',
    title: '3-methylbutanal', formula: 'CH₃–CH(CH₃)–CH₂–CHO', renderType: 'graph',
    answer: '3-methylbutanal', altAnswers: ['isovaleraldehyde'],
    chips: ['2-', '3-', 'methyl', 'butan', 'al', 'one'],
    nodes: [{ id: 1, l: 'CH₃', x: 85, y: 110, m: true, c: '4' }, { id: 2, l: 'CH', x: 185, y: 110, m: true, c: '3' }, { id: 3, l: 'CH₂', x: 285, y: 110, m: true, c: '2' }, { id: 4, l: 'CHO', x: 385, y: 110, m: true, c: '1' }, { id: 5, l: 'CH₃', x: 185, y: 42, m: false }],
    bonds: [[1, 2, 1], [2, 3, 1], [3, 4, 1], [2, 5, 1]],
    stepByStepHint: ['Đánh số 1 từ C của nhóm –CHO; mạch chính 4C, nhánh –CH₃ ở C3.'],
    coreExplanation: 'Nhóm –CHO luôn ở vị trí số 1 nên không cần ghi chỉ số 1 trước đuôi -al.'
  },
  {
    id: 'nom_11_ald4', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c6', topicId: 'g11_aldehyde',
    title: 'Benzaldehyde (C₆H₅–CHO)', formula: 'C₆H₅–CHO', renderType: 'ring', ringType: 'benzaldehyde',
    answer: 'benzaldehyde', altAnswers: ['benzenecarbaldehyde'],
    chips: ['benz', 'acet', 'aldehyde', 'oic acid'],
    stepByStepHint: ['Nhóm –CHO gắn trực tiếp vào vòng benzene → benzaldehyde.'],
    coreExplanation: 'Benzaldehyde là aldehyde thơm đơn giản nhất, có mùi thơm đặc trưng của hạt hạnh nhân.'
  },

  // ======================== HÓA 11: KETONE ========================
  {
    id: 'nom_11_ket1', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c6', topicId: 'g11_ketone',
    title: 'Propanone (Acetone)', formula: 'CH₃–CO–CH₃', renderType: 'graph',
    answer: 'propanone', altAnswers: ['acetone', 'propan-2-one'],
    chips: ['propan', 'butan', 'one', 'al', 'ol'],
    nodes: [{ id: 1, l: 'CH₃', x: 140, y: 115, m: true, c: '1' }, { id: 2, l: 'C', x: 255, y: 115, m: true, c: '2' }, { id: 3, l: 'CH₃', x: 370, y: 115, m: true, c: '3' }, { id: 4, l: 'O', x: 255, y: 42, m: false }],
    bonds: [[1, 2, 1], [2, 3, 1], [2, 4, 2]],
    drawSpec: { C: 3, H: 6, O: 1, N: 0, doubleBonds: 1 },
    stepByStepHint: ['Ketone 3C đơn giản nhất → propanone (tên thường: acetone).'],
    coreExplanation: 'Acetone là dung môi phổ biến hòa tan tốt sơn móng tay và nhiều hợp chất hữu cơ.'
  },
  {
    id: 'nom_11_ket2', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c6', topicId: 'g11_ketone',
    title: 'Pentan-2-one', formula: 'CH₃–CO–CH₂–CH₂–CH₃', renderType: 'graph',
    answer: 'pentan-2-one', altAnswers: [],
    chips: ['pentan', 'butan', '-2-one', '-4-one', '-2-ol'],
    nodes: [
      { id: 1, l: 'CH₃', x: 65, y: 115, m: true, c: '1' }, { id: 2, l: 'C', x: 160, y: 115, m: true, c: '2' },
      { id: 3, l: 'CH₂', x: 255, y: 115, m: true, c: '3' }, { id: 4, l: 'CH₂', x: 350, y: 115, m: true, c: '4' },
      { id: 5, l: 'CH₃', x: 445, y: 115, m: true, c: '5' }, { id: 6, l: 'O', x: 160, y: 45, m: false },
    ],
    bonds: [[1, 2, 1], [2, 3, 1], [3, 4, 1], [4, 5, 1], [2, 6, 2]],
    stepByStepHint: ['Mạch 5C, đánh số từ đầu gần C=O hơn → vị trí số 2 → pentan-2-one.'],
    coreExplanation: 'Methyl ketone (CH₃–CO–R) cho phản ứng tạo kết tủa vàng iodoform với I₂/NaOH.'
  },

  // ======================== HÓA 11: CARBOXYLIC ACID ========================
  {
    id: 'nom_11_ac1', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c6', topicId: 'g11_acid',
    title: 'Methanoic acid (Formic acid)', formula: 'HCOOH', renderType: 'graph',
    answer: 'methanoic acid', altAnswers: ['formic acid'],
    chips: ['methan', 'ethan', 'oic ', 'acid', 'al'],
    nodes: [{ id: 1, l: 'H', x: 150, y: 105, m: false }, { id: 2, l: 'C', x: 255, y: 105, m: true, c: '1' }, { id: 3, l: 'O', x: 255, y: 38, m: false }, { id: 4, l: 'OH', x: 360, y: 105, m: false }],
    bonds: [[1, 2, 1], [2, 3, 2], [2, 4, 1]],
    drawSpec: { C: 1, H: 2, O: 2, N: 0, doubleBonds: 1 },
    stepByStepHint: ['Acid 1C → methanoic acid (tên thường: formic acid).'],
    coreExplanation: 'Formic acid là carboxylic acid duy nhất có phản ứng tráng bạc do chứa phần cấu trúc H–C=O.'
  },
  {
    id: 'nom_11_ac2', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c6', topicId: 'g11_acid',
    title: '2-methylpropanoic acid (Isobutyric acid)', formula: 'CH₃–CH(CH₃)–COOH', renderType: 'graph',
    answer: '2-methylpropanoic acid', altAnswers: ['isobutyric acid'],
    chips: ['2-', '3-', 'methyl', 'propan', 'oic ', 'acid'],
    nodes: [
      { id: 1, l: 'CH₃', x: 105, y: 115, m: true, c: '3' }, { id: 2, l: 'CH', x: 205, y: 115, m: true, c: '2' },
      { id: 3, l: 'C', x: 305, y: 115, m: true, c: '1' }, { id: 4, l: 'O', x: 305, y: 45, m: false },
      { id: 5, l: 'OH', x: 405, y: 115, m: false }, { id: 6, l: 'CH₃', x: 205, y: 45, m: false },
    ],
    bonds: [[1, 2, 1], [2, 3, 1], [3, 4, 2], [3, 5, 1], [2, 6, 1]],
    drawSpec: { C: 4, H: 8, O: 2, N: 0, doubleBonds: 1 },
    stepByStepHint: ['Đánh số 1 từ C của –COOH → mạch chính 3C, nhánh –CH₃ ở C2.'],
    coreExplanation: 'Nguyên tử C trong nhóm –COOH luôn được ưu tiên đánh số 1.'
  },
  {
    id: 'nom_11_ac3', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c6', topicId: 'g11_acid',
    title: 'Benzoic acid (C₆H₅–COOH)', formula: 'C₆H₅–COOH', renderType: 'ring', ringType: 'benzoic_acid',
    answer: 'benzoic acid', altAnswers: ['benzenecarboxylic acid'],
    chips: ['benzo', 'acet', 'ic ', 'acid', 'aldehyde'],
    stepByStepHint: ['Nhóm –COOH gắn trực tiếp vào vòng benzene → benzoic acid.'],
    coreExplanation: 'Benzoic acid và muối sodium benzoate được dùng làm chất bảo quản thực phẩm.'
  },

  // ======================== HÓA 12: ESTER (FULL VINYL, PHENYL, BENZYL, ISOAMYL) ========================
  {
    id: 'nom_12_est1', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c1', topicId: 'g12_ester',
    title: 'HCOOCH₃ (Methyl methanoate)', formula: 'HCOOCH₃', renderType: 'graph',
    answer: 'methyl methanoate', altAnswers: ['methyl formate'],
    chips: ['methyl ', 'ethyl ', 'methan', 'ethan', 'oate'],
    nodes: [{ id: 1, l: 'H', x: 95, y: 115, m: false }, { id: 2, l: 'C', x: 185, y: 115, m: true, c: '1' }, { id: 3, l: 'O', x: 185, y: 45, m: false }, { id: 4, l: 'O', x: 280, y: 115, m: false }, { id: 5, l: 'CH₃', x: 380, y: 115, m: false }],
    bonds: [[1, 2, 1], [2, 3, 2], [2, 4, 1], [4, 5, 1]],
    drawSpec: { C: 2, H: 4, O: 2, N: 0, doubleBonds: 1 },
    stepByStepHint: ['Gốc gắn O là –CH₃ (methyl), phần acid 1C là methanoate (formate).'],
    coreExplanation: 'Ester đơn giản nhất, có nhiệt độ sôi rất thấp (32 °C) do không tạo liên kết hydrogen.'
  },
  {
    id: 'nom_12_est2', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c1', topicId: 'g12_ester',
    title: 'CH₃CH₂COOCH₃ (Methyl propanoate)', formula: 'C₂H₅COOCH₃', renderType: 'graph',
    answer: 'methyl propanoate', altAnswers: ['methyl propionate'],
    chips: ['methyl ', 'ethyl ', 'propan', 'ethan', 'oate'],
    nodes: [{ id: 1, l: 'CH₃', x: 65, y: 115, m: true, c: '3' }, { id: 2, l: 'CH₂', x: 155, y: 115, m: true, c: '2' }, { id: 3, l: 'C', x: 245, y: 115, m: true, c: '1' }, { id: 4, l: 'O', x: 245, y: 45, m: false }, { id: 5, l: 'O', x: 340, y: 115, m: false }, { id: 6, l: 'CH₃', x: 435, y: 115, m: false }],
    bonds: [[1, 2, 1], [2, 3, 1], [3, 4, 2], [3, 5, 1], [5, 6, 1]],
    drawSpec: { C: 4, H: 8, O: 2, N: 0, doubleBonds: 1 },
    stepByStepHint: ['Đọc gốc gắn O (methyl) trước, phần acid 3C (propanoate) sau.'],
    coreExplanation: 'Luôn đọc gốc hydrocarbon của alcohol lên trước gốc acid đuôi -oate.'
  },
  {
    id: 'nom_12_est3', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c1', topicId: 'g12_ester',
    title: 'CH₂=CH–COOCH₃ (Methyl propenoate)', formula: 'CH₂=CHCOOCH₃', renderType: 'graph',
    answer: 'methyl propenoate', altAnswers: ['methyl acrylate'],
    chips: ['methyl ', 'vinyl ', 'propen', 'ethan', 'oate'],
    nodes: [{ id: 1, l: 'CH₂', x: 65, y: 115, m: true, c: '3' }, { id: 2, l: 'CH', x: 155, y: 115, m: true, c: '2' }, { id: 3, l: 'C', x: 245, y: 115, m: true, c: '1' }, { id: 4, l: 'O', x: 245, y: 45, m: false }, { id: 5, l: 'O', x: 340, y: 115, m: false }, { id: 6, l: 'CH₃', x: 435, y: 115, m: false }],
    bonds: [[1, 2, 2], [2, 3, 1], [3, 4, 2], [3, 5, 1], [5, 6, 1]],
    stepByStepHint: ['Gốc alcohol –CH₃ (methyl) + gốc acid 3C có nối đôi (propenoate / acrylate).'],
    coreExplanation: 'Ester không no có liên kết đôi C=C dễ tham gia phản ứng trùng hợp.'
  },
  {
    id: 'nom_12_est4', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c1', topicId: 'g12_ester',
    title: 'CH₃COOCH=CH₂ (Vinyl acetate)', formula: 'CH₃COO–CH=CH₂', renderType: 'graph',
    answer: 'vinyl acetate', altAnswers: ['ethenyl ethanoate', 'vinyl ethanoate'],
    chips: ['vinyl ', 'allyl ', 'methyl ', 'acetate', 'acrylate'],
    nodes: [{ id: 1, l: 'CH₃', x: 65, y: 115, m: true, c: '2' }, { id: 2, l: 'C', x: 155, y: 115, m: true, c: '1' }, { id: 3, l: 'O', x: 155, y: 45, m: false }, { id: 4, l: 'O', x: 245, y: 115, m: false }, { id: 5, l: 'CH', x: 340, y: 115, m: false }, { id: 6, l: 'CH₂', x: 435, y: 115, m: false }],
    bonds: [[1, 2, 1], [2, 3, 2], [2, 4, 1], [4, 5, 1], [5, 6, 2]],
    drawSpec: { C: 4, H: 6, O: 2, N: 0, doubleBonds: 2 },
    stepByStepHint: ['Gốc gắn O là –CH=CH₂ (vinyl), phần acid CH₃COO– là acetate → vinyl acetate.'],
    coreExplanation: 'Vinyl acetate thủy phân trong NaOH không tạo alcohol mà tạo aldehyde CH₃CHO (do CH₂=CH–OH không bền).'
  },
  {
    id: 'nom_12_est5', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c1', topicId: 'g12_ester',
    title: 'Isoamyl acetate (Mùi chuối chín)', formula: 'CH₃COO–CH₂CH₂CH(CH₃)₂', renderType: 'formula',
    answer: 'isoamyl acetate', altAnswers: ['3-methylbutyl ethanoate', '3-methylbutyl acetate', 'isopentyl acetate'],
    chips: ['iso', 'amyl ', 'ethyl ', 'acetate', 'propanoate'],
    stepByStepHint: ['Gốc 5C có nhánh iso ở cuối –CH₂CH₂CH(CH₃)₂ gọi là isoamyl (hay 3-methylbutyl).', 'Ghép với gốc acetate → isoamyl acetate (mùi chuối chín).'],
    coreExplanation: 'Isoamyl acetate (CH₃COOCH₂CH₂CH(CH₃)₂) là ester kinh điển tạo hương thơm chuối chín trong công nghiệp thực phẩm.'
  },
  {
    id: 'nom_12_est6', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c1', topicId: 'g12_ester',
    title: 'Phenyl acetate (CH₃COOC₆H₅)', formula: 'CH₃COO–C₆H₅', renderType: 'ring', ringType: 'phenyl_acetate',
    answer: 'phenyl acetate', altAnswers: ['phenyl ethanoate'],
    chips: ['phenyl ', 'benzyl ', 'acetate', 'benzoate'],
    stepByStepHint: ['Vòng benzene gắn TRỰC TIẾP vào nguyên tử O cầu nối → gốc PHENYL (không phải benzyl!).'],
    coreExplanation: 'Phenyl acetate là ester của phenol nên phản ứng với NaOH theo tỉ lệ 1:2 tạo 2 muối (CH₃COONa, C₆H₅ONa) và H₂O.',
    misconception: 'Thường nhầm vòng benzene gắn trực tiếp nguyên tử O là gốc benzyl; nhớ phân biệt: phenyl (–C₆H₅) không có –CH₂–, còn benzyl (–CH₂–C₆H₅) có cầu –CH₂–.'
  },
  {
    id: 'nom_12_est7', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c1', topicId: 'g12_ester',
    title: 'Benzyl acetate (Mùi hoa nhài)', formula: 'CH₃COO–CH₂–C₆H₅', renderType: 'ring', ringType: 'benzyl_acetate',
    answer: 'benzyl acetate', altAnswers: ['benzyl ethanoate'],
    chips: ['benzyl ', 'phenyl ', 'acetate', 'benzoate'],
    stepByStepHint: ['Có cầu nối –CH₂– giữa O và vòng benzene → gốc BENZYL → benzyl acetate.'],
    coreExplanation: 'Benzyl acetate (CH₃COOCH₂C₆H₅) là ester của benzyl alcohol, có mùi hoa nhài đặc trưng và chỉ phản ứng với NaOH tỉ lệ 1:1.'
  },

  // ======================== HÓA 12: CHẤT BÉO ========================
  {
    id: 'nom_12_lip1', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c1', topicId: 'g12_lipid',
    title: '(C₁₅H₃₁COO)₃C₃H₅ (Tripalmitin)', formula: '(C₁₅H₃₁COO)₃C₃H₅', renderType: 'formula',
    answer: 'tripalmitin', altAnswers: ['glyceryl tripalmitate'],
    chips: ['tri', 'palmit', 'stear', 'ole', 'in'],
    stepByStepHint: ['Gốc acid béo no C₁₅H₃₁COO– là palmitic acid → chất béo là tripalmitin.'],
    coreExplanation: 'Tripalmitin là chất béo no (rắn ở điều kiện thường), có nhiều trong mỡ động vật.'
  },
  {
    id: 'nom_12_lip2', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c1', topicId: 'g12_lipid',
    title: '(C₁₇H₃₅COO)₃C₃H₅ (Tristearin)', formula: '(C₁₇H₃₅COO)₃C₃H₅', renderType: 'formula',
    answer: 'tristearin', altAnswers: ['glyceryl tristearate'],
    chips: ['tri', 'stear', 'ole', 'linole', 'in'],
    stepByStepHint: ['Gốc acid béo no C₁₇H₃₅COO– là stearic acid → tristearin.'],
    coreExplanation: 'Tristearin (M = 890) là chất béo no ở trạng thái rắn.'
  },
  {
    id: 'nom_12_lip3', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c1', topicId: 'g12_lipid',
    title: '(C₁₇H₃₃COO)₃C₃H₅ (Triolein)', formula: '(C₁₇H₃₃COO)₃C₃H₅', renderType: 'formula',
    answer: 'triolein', altAnswers: ['glyceryl trioleate'],
    chips: ['tri', 'ole', 'stear', 'palmit', 'in'],
    stepByStepHint: ['Gốc không no C₁₇H₃₃COO– (1 nối đôi C=C) là oleic acid → triolein.'],
    coreExplanation: 'Triolein ở trạng thái lỏng (dầu thực vật), cộng H₂ (Ni, t°) chuyển thành tristearin rắn.'
  },
  {
    id: 'nom_12_lip4', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c1', topicId: 'g12_lipid',
    title: '(C₁₇H₃₁COO)₃C₃H₅ (Trilinolein)', formula: '(C₁₇H₃₁COO)₃C₃H₅', renderType: 'formula',
    answer: 'trilinolein', altAnswers: ['glyceryl trilinoleate'],
    chips: ['tri', 'linole', 'ole', 'stear', 'in'],
    stepByStepHint: ['Gốc không no C₁₇H₃₁COO– (2 nối đôi C=C, acid béo omega-6) là linoleic acid → trilinolein.'],
    coreExplanation: 'Trilinolein có tổng cộng 6 liên kết đôi C=C ở các gốc hydrocarbon nên là chất béo lỏng (dầu thực vật).'
  },

  // ======================== HÓA 12: CARBOHYDRATE (VẼ VÒNG HAWORTH NHƯ SGK) ========================
  {
    id: 'nom_12_cb1', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c2', topicId: 'g12_carb',
    title: 'α-glucose (Vòng 6 cạnh · OH ở C1 hướng xuống)', formula: 'C₆H₁₂O₆ (α-glucose)', renderType: 'haworth', haworthType: 'alpha_glucose',
    answer: 'alpha-glucose', altAnswers: ['α-glucose', 'glucose'],
    chips: ['alpha-', 'beta-', 'glucose', 'fructose'],
    stepByStepHint: ['Vòng 6 cạnh pyranose (5C + 1O), nhóm –OH hemiacetal ở C1 hướng XUỐNG → α-glucose.'],
    coreExplanation: 'Trong dung dịch, glucose tồn tại chủ yếu ở dạng vòng 6 cạnh α và β (nhóm –OH ở C1 hướng xuống là α, hướng lên là β).'
  },
  {
    id: 'nom_12_cb2', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c2', topicId: 'g12_carb',
    title: 'β-glucose (Vòng 6 cạnh · OH ở C1 hướng lên)', formula: 'C₆H₁₂O₆ (β-glucose)', renderType: 'haworth', haworthType: 'beta_glucose',
    answer: 'beta-glucose', altAnswers: ['β-glucose', 'glucose'],
    chips: ['alpha-', 'beta-', 'glucose', 'fructose'],
    stepByStepHint: ['Vòng 6 cạnh pyranose, nhóm –OH ở C1 hướng LÊN (cùng phía với –CH₂OH) → β-glucose.'],
    coreExplanation: 'Các đơn vị β-glucose liên kết β-1,4-glycoside tạo nên mạch sợi cellulose bền chắc.'
  },
  {
    id: 'nom_12_cb3', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c2', topicId: 'g12_carb',
    title: 'β-fructose (Vòng 5 cạnh · Furanose)', formula: 'C₆H₁₂O₆ (β-fructose)', renderType: 'haworth', haworthType: 'beta_fructose',
    answer: 'beta-fructose', altAnswers: ['β-fructose', 'fructose'],
    chips: ['alpha-', 'beta-', 'fructose', 'glucose'],
    stepByStepHint: ['Vòng 5 cạnh furanose (4C + 1O), nhóm –OH ở C2 hướng LÊN → β-fructose.'],
    coreExplanation: 'Fructose có nhiều trong mật ong, vị ngọt sắc hơn glucose và saccharose.'
  },
  {
    id: 'nom_12_cb4', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c2', topicId: 'g12_carb',
    title: 'Saccharose (α-glucose + β-fructose)', formula: 'C₁₂H₂₂O₁₁ (Saccharose)', renderType: 'haworth', haworthType: 'saccharose',
    answer: 'saccharose', altAnswers: ['sucrose'],
    chips: ['sacchar', 'malt', 'gluc', 'ose'],
    stepByStepHint: ['Disaccharide ghép từ 1 vòng 6 cạnh (α-glucose) và 1 vòng 5 cạnh (β-fructose) qua cầu α-1,2-glycoside.'],
    coreExplanation: 'Saccharose không còn nhóm –OH hemiacetal tự do nên không mở vòng và không có phản ứng tráng bạc.'
  },

  // ======================== HÓA 12: AMINE ========================
  {
    id: 'nom_12_am1', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c3', topicId: 'g12_amine',
    title: 'CH₃CH₂NH₂ (Ethanamine)', formula: 'C₂H₅NH₂', renderType: 'graph',
    answer: 'ethanamine', altAnswers: ['ethylamine'],
    chips: ['methan', 'ethan', 'propan', 'amine', 'amide'],
    nodes: [{ id: 1, l: 'CH₃', x: 140, y: 100, m: true, c: '2' }, { id: 2, l: 'CH₂', x: 250, y: 100, m: true, c: '1' }, { id: 3, l: 'NH₂', x: 360, y: 100, m: false }],
    bonds: [[1, 2, 1], [2, 3, 1]],
    drawSpec: { C: 2, H: 7, O: 0, N: 1 },
    stepByStepHint: ['Tên thay thế amine bậc I = tên alkane (bỏ -e) + amine → ethanamine (ethylamine).'],
    coreExplanation: 'Gốc –C₂H₅ đẩy electron làm ethanamine có tính base mạnh hơn NH₃.'
  },
  {
    id: 'nom_12_am1b', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c3', topicId: 'g12_amine',
    title: 'CH₃–CH(NH₂)–CH₃ (Propan-2-amine / Isopropylamine)', formula: '(CH₃)₂CH–NH₂', renderType: 'graph',
    answer: 'propan-2-amine', altAnswers: ['isopropylamine'],
    chips: ['propan', 'butan', '-1-', '-2-', 'amine'],
    nodes: [{ id: 1, l: 'CH₃', x: 135, y: 115, m: true, c: '1' }, { id: 2, l: 'CH', x: 255, y: 115, m: true, c: '2' }, { id: 3, l: 'CH₃', x: 375, y: 115, m: true, c: '3' }, { id: 4, l: 'NH₂', x: 255, y: 42, m: false }],
    bonds: [[1, 2, 1], [2, 3, 1], [2, 4, 1]],
    drawSpec: { C: 3, H: 9, O: 0, N: 1 },
    stepByStepHint: ['Mạch chính 3C, nhóm –NH₂ ở C2 → propan-2-amine (tên gốc–chức: isopropylamine).'],
    coreExplanation: 'Lưu ý: đây vẫn là AMINE BẬC I (vì N chỉ liên kết với 1 nguyên tử C).'
  },
  {
    id: 'nom_12_am2', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c3', topicId: 'g12_amine',
    title: 'CH₃–NH–CH₃ (N-methylmethanamine)', formula: '(CH₃)₂NH', renderType: 'graph',
    answer: 'N-methylmethanamine', altAnswers: ['dimethylamine'],
    chips: ['N-', 'methyl', 'methan', 'ethan', 'amine'],
    nodes: [{ id: 1, l: 'CH₃', x: 135, y: 100, m: false }, { id: 2, l: 'NH', x: 255, y: 100, m: false }, { id: 3, l: 'CH₃', x: 375, y: 100, m: true, c: '1' }],
    bonds: [[1, 2, 1], [2, 3, 1]],
    drawSpec: { C: 2, H: 7, O: 0, N: 1 },
    stepByStepHint: ['Mạch chính 1C (methanamine), nhánh –CH₃ gắn trên N ghi là N-methyl.'],
    coreExplanation: 'Amine bậc II có nhóm thế gắn trực tiếp trên nguyên tử N được ký hiệu vị trí bằng N-.',
    misconception: 'Hay quên tiền tố vị trí "N-" khi nhóm methyl gắn trên nguyên tử N của amine bậc II, dẫn tới nhầm với amine bậc I đánh số trên mạch C.'
  },
  {
    id: 'nom_12_am2b', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c3', topicId: 'g12_amine',
    title: '(CH₃)₃N (Trimethylamine · Bậc III)', formula: '(CH₃)₃N', renderType: 'graph',
    answer: 'trimethylamine', altAnswers: ['N,N-dimethylmethanamine'],
    chips: ['di', 'tri', 'methyl', 'ethyl', 'amine'],
    nodes: [{ id: 1, l: 'CH₃', x: 140, y: 115, m: false }, { id: 2, l: 'N', x: 255, y: 115, m: false }, { id: 3, l: 'CH₃', x: 370, y: 115, m: false }, { id: 4, l: 'CH₃', x: 255, y: 42, m: false }],
    bonds: [[1, 2, 1], [2, 3, 1], [2, 4, 1]],
    drawSpec: { C: 3, H: 9, O: 0, N: 1 },
    stepByStepHint: ['3 gốc –CH₃ gắn vào N → trimethylamine (tên thay thế: N,N-dimethylmethanamine).'],
    coreExplanation: 'Trimethylamine là amine bậc III ở thể khí ở điều kiện thường, gây mùi tanh đặc trưng của cá.'
  },
  {
    id: 'nom_12_am3', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c3', topicId: 'g12_amine',
    title: 'C₆H₅NH₂ (Aniline / Benzenamine)', formula: 'C₆H₅NH₂', renderType: 'ring', ringType: 'aniline',
    answer: 'benzenamine', altAnswers: ['aniline', 'phenylamine'],
    chips: ['benzen', 'phenyl', 'methan', 'amine', 'amide'],
    stepByStepHint: ['Vòng benzene gắn trực tiếp nhóm –NH₂ → benzenamine (tên thường: aniline).'],
    coreExplanation: 'Aniline có tính base rất yếu (không đổi màu quỳ tím) và tạo kết tủa trắng với nước Br₂.'
  },

  // ======================== HÓA 12: AMINO ACID ========================
  {
    id: 'nom_12_aa1', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c3', topicId: 'g12_amino',
    title: 'Glycine (2-aminoethanoic acid)', formula: 'H₂N–CH₂–COOH', renderType: 'graph',
    answer: '2-aminoethanoic acid', altAnswers: ['glycine', 'aminoacetic acid'],
    chips: ['2-', 'amino', 'ethan', 'propan', 'oic ', 'acid'],
    nodes: [{ id: 1, l: 'NH₂', x: 95, y: 105, m: false }, { id: 2, l: 'CH₂', x: 205, y: 105, m: true, c: '2' }, { id: 3, l: 'COOH', x: 325, y: 105, m: true, c: '1' }],
    bonds: [[1, 2, 1], [2, 3, 1]],
    drawSpec: { C: 2, H: 5, O: 2, N: 1, doubleBonds: 1 },
    stepByStepHint: ['Đánh số 1 từ –COOH → mạch 2C, nhóm –NH₂ ở C2 → 2-aminoethanoic acid (glycine).'],
    coreExplanation: 'Glycine là α-amino acid đơn giản nhất, tồn tại dạng ion lưỡng cực ở điều kiện thường.'
  },
  {
    id: 'nom_12_aa2', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c3', topicId: 'g12_amino',
    title: 'Alanine (2-aminopropanoic acid)', formula: 'CH₃–CH(NH₂)–COOH', renderType: 'graph',
    answer: '2-aminopropanoic acid', altAnswers: ['alanine'],
    chips: ['2-', '3-', 'amino', 'propan', 'oic ', 'acid'],
    nodes: [{ id: 1, l: 'CH₃', x: 115, y: 115, m: true, c: '3' }, { id: 2, l: 'CH', x: 230, y: 115, m: true, c: '2' }, { id: 3, l: 'COOH', x: 360, y: 115, m: true, c: '1' }, { id: 4, l: 'NH₂', x: 230, y: 42, m: false }],
    bonds: [[1, 2, 1], [2, 3, 1], [2, 4, 1]],
    drawSpec: { C: 3, H: 7, O: 2, N: 1, doubleBonds: 1 },
    stepByStepHint: ['Mạch 3C (propanoic acid), nhóm –NH₂ ở vị trí C2 → 2-aminopropanoic acid (alanine).'],
    coreExplanation: 'Alanine (M = 89) có 1 nhóm –NH₂ và 1 nhóm –COOH nên dung dịch không làm đổi màu quỳ tím.'
  },
  {
    id: 'nom_12_aa2b', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c3', topicId: 'g12_amino',
    title: 'Valine (2-amino-3-methylbutanoic acid)', formula: '(CH₃)₂CH–CH(NH₂)–COOH', renderType: 'graph',
    answer: '2-amino-3-methylbutanoic acid', altAnswers: ['valine'],
    chips: ['2-amino-', '3-methyl', 'butan', 'propan', 'oic ', 'acid'],
    nodes: [
      { id: 1, l: 'CH₃', x: 80, y: 115, m: true, c: '4' }, { id: 2, l: 'CH', x: 175, y: 115, m: true, c: '3' },
      { id: 3, l: 'CH', x: 275, y: 115, m: true, c: '2' }, { id: 4, l: 'COOH', x: 390, y: 115, m: true, c: '1' },
      { id: 5, l: 'CH₃', x: 175, y: 42, m: false }, { id: 6, l: 'NH₂', x: 275, y: 42, m: false },
    ],
    bonds: [[1, 2, 1], [2, 3, 1], [3, 4, 1], [2, 5, 1], [3, 6, 1]],
    stepByStepHint: ['Mạch chính 4C (butanoic acid), xếp Alphabet: 2-amino trước 3-methyl → 2-amino-3-methylbutanoic acid (valine).'],
    coreExplanation: 'Valine (M = 117) là α-amino acid thiết yếu có mạch nhánh isopropyl, trung tính với quỳ tím.'
  },
  {
    id: 'nom_12_aa3', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c3', topicId: 'g12_amino',
    title: 'Glutamic acid (2-aminopentanedioic acid)', formula: 'HOOC–(CH₂)₂–CH(NH₂)–COOH', renderType: 'graph',
    answer: '2-aminopentanedioic acid', altAnswers: ['glutamic acid'],
    chips: ['2-', 'amino', 'pentane', 'di', 'oic ', 'acid'],
    nodes: [{ id: 1, l: 'HOOC', x: 65, y: 115, m: true, c: '5' }, { id: 2, l: 'CH₂', x: 160, y: 115, m: true, c: '4' }, { id: 3, l: 'CH₂', x: 255, y: 115, m: true, c: '3' }, { id: 4, l: 'CH', x: 345, y: 115, m: true, c: '2' }, { id: 5, l: 'COOH', x: 440, y: 115, m: true, c: '1' }, { id: 6, l: 'NH₂', x: 345, y: 42, m: false }],
    bonds: [[1, 2, 1], [2, 3, 1], [3, 4, 1], [4, 5, 1], [4, 6, 1]],
    stepByStepHint: ['Mạch 5C có 2 nhóm –COOH (pentanedioic acid), nhóm –NH₂ ở C2.'],
    coreExplanation: 'Glutamic acid làm quỳ tím hóa đỏ; muối monosodium glutamate là bột ngọt (mì chính).'
  },
  {
    id: 'nom_12_aa4', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c3', topicId: 'g12_amino',
    title: 'Lysine (2,6-diaminohexanoic acid)', formula: 'H₂N–(CH₂)₄–CH(NH₂)–COOH', renderType: 'formula',
    answer: '2,6-diaminohexanoic acid', altAnswers: ['lysine'],
    chips: ['2,6-', 'di', 'amino', 'hexan', 'oic ', 'acid'],
    stepByStepHint: ['Mạch 6C (hexanoic acid) có 2 nhóm –NH₂ ở C2 và C6 → 2,6-diaminohexanoic acid (lysine).'],
    coreExplanation: 'Lysine (M = 146) có 2 nhóm –NH₂ và 1 nhóm –COOH nên làm quỳ tím hóa xanh.'
  },

  // ======================== HÓA 12: POLYMER ========================
  {
    id: 'nom_12_pol1', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c4', topicId: 'g12_polymer',
    title: '(–CH₂–CH₂–)ₙ (PE)', formula: '(–CH₂–CH₂–)ₙ', renderType: 'formula',
    answer: 'polyethylene', altAnswers: ['pe', 'polyethene'],
    chips: ['poly', 'ethylene', 'propylene', 'styrene'],
    stepByStepHint: ['Monomer là ethylene (1 từ) → ghép poly + ethylene → polyethylene.'],
    coreExplanation: 'PE là chất dẻo nhiệt dẻo mềm dẻo, cách điện, dùng làm màng bọc và túi nilon.'
  },
  {
    id: 'nom_12_pol2', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c4', topicId: 'g12_polymer',
    title: '(–CH₂–CHCl–)ₙ (PVC)', formula: '(–CH₂–CHCl–)ₙ', renderType: 'formula',
    answer: 'poly(vinyl chloride)', altAnswers: ['pvc'],
    chips: ['poly', '(vinyl ', 'chloride)', 'ethylene'],
    stepByStepHint: ['Monomer vinyl chloride gồm 2 từ nên đặt trong ngoặc đơn → poly(vinyl chloride).'],
    coreExplanation: 'PVC cứng, bền cơ học, dùng làm ống dẫn nước và vỏ dây điện.'
  },
  {
    id: 'nom_12_pol2b', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c4', topicId: 'g12_polymer',
    title: '(–CH₂–CH(C₆H₅)–)ₙ (PS · Polystyrene)', formula: '(–CH₂–CH(C₆H₅)–)ₙ', renderType: 'formula',
    answer: 'polystyrene', altAnswers: ['ps'],
    chips: ['poly', 'styrene', 'ethylene', '(vinyl '],
    stepByStepHint: ['Monomer styrene gồm 1 từ nên viết liền không ngoặc → polystyrene.'],
    coreExplanation: 'Polystyrene (PS) là nhựa nhiệt dẻo dùng làm hộp xốp, vỏ thiết bị điện.'
  },
  {
    id: 'nom_12_pol2c', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c4', topicId: 'g12_polymer',
    title: 'Thủy tinh hữu cơ PMMA', formula: '(–CH₂–C(CH₃)(COOCH₃)–)ₙ', renderType: 'formula',
    answer: 'poly(methyl methacrylate)', altAnswers: ['pmma'],
    chips: ['poly', '(methyl ', 'methacrylate)', 'acrylate)'],
    stepByStepHint: ['Monomer là methyl methacrylate (2 từ) → đóng ngoặc đơn: poly(methyl methacrylate).'],
    coreExplanation: 'PMMA trong suốt, cho ánh sáng truyền qua tốt, bền va đập nên gọi là thủy tinh hữu cơ.'
  },
  {
    id: 'nom_12_pol3', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c4', topicId: 'g12_polymer',
    title: 'Tơ Nylon-6,6', formula: '(–NH–[CH₂]₆–NH–CO–[CH₂]₄–CO–)ₙ', renderType: 'formula',
    answer: 'nylon-6,6', altAnswers: ['poly(hexamethylene adipamide)'],
    chips: ['nylon', '-6,6', '-6', 'poly', 'ethylene'],
    stepByStepHint: ['Đồng trùng ngưng 2 monomer đều có 6C → nylon-6,6.'],
    coreExplanation: 'Tơ nylon-6,6 là tơ polyamide tổng hợp bằng phản ứng trùng ngưng.'
  },
  {
    id: 'nom_12_pol4', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c4', topicId: 'g12_polymer',
    title: 'Nhựa PPF', formula: 'Polymer trùng ngưng Phenol + Formaldehyde', renderType: 'formula',
    answer: 'poly(phenol-formaldehyde)', altAnswers: ['ppf'],
    chips: ['poly', '(phenol-', 'formaldehyde)', 'vinyl '],
    stepByStepHint: ['Trùng ngưng phenol và formaldehyde → poly(phenol-formaldehyde).'],
    coreExplanation: 'Nhựa PPF có cấu trúc mạng không gian cứng, chịu nhiệt, cách điện tốt.'
  },
];