// ==================== CÂY CHUYÊN ĐỀ DANH PHÁP (LỚP 8 – 12 · KNTT) ====================
export const NOMENCLATURE_GROUPS = [
  {
    grade: 8,
    label: 'KHTN 8 (Vô cơ)',
    topics: [
      { id: 'g8_acid', label: 'Bài 8 · Acid' },
      { id: 'g8_base', label: 'Bài 9 · Base' },
      { id: 'g8_oxide', label: 'Bài 10 · Oxide' },
      { id: 'g8_salt', label: 'Bài 11 · Muối' },
    ],
  },
  {
    grade: 9,
    label: 'KHTN 9',
    topics: [
      { id: 'g9_hydrocarbon', label: 'Hydrocarbon (Alkane, Alkene)' },
      { id: 'g9_alc_acid', label: 'Alcohol, Acid, Ester, Carbohydrate & Polymer' },
    ],
  },
  {
    grade: 10,
    label: 'Hóa 10 (Vô cơ & Halogen)',
    topics: [
      { id: 'g10_inorg', label: 'Hợp chất vô cơ trọng tâm' },
      { id: 'g10_halogen', label: 'Halogen & Hydrogen halide' },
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
      { id: 'g12_amino', label: 'Amino acid & Peptide' },
      { id: 'g12_polymer', label: 'Polymer' },
    ],
  },
];

// ==================== KHO DỮ LIỆU DANH PHÁP FULL LỚP 8 – 12 ====================
export const DATA_NOMENCLATURE = [
  // ======================== KHTN 8: OXIDE ========================
  {
    id: 'nom_8_ox1', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', lesson: 'k8_b10', topicId: 'g8_oxide', difficulty: 1,
    title: 'Na₂O (Sodium oxide)', formula: 'Na₂O', renderType: 'formula',
    answer: 'sodium oxide', altAnswers: [],
    chips: ['sodium ', 'potassium ', 'oxide', 'hydroxide', 'dioxide'],
    stepByStepHint: ['Na có hóa trị I cố định → không cần kèm số La Mã.', 'Tên kim loại + oxide → sodium oxide.'],
    coreExplanation: 'Oxide của kim loại chỉ có 1 hóa trị (Na, K, Ca, Mg, Ba, Al, Zn) gọi là: Tên kim loại + oxide.',
    misconceptions: [
      { pattern: 'sodium(I) oxide', feedback: 'Na chỉ có hóa trị I cố định nên KHÔNG ghi (I); viết đúng là "sodium oxide".' },
      { pattern: 'disodium oxide', feedback: 'Oxide kim loại KHÔNG dùng tiền tố di-/tri- như oxide phi kim; viết đúng là "sodium oxide".' },
    ],
  },
  {
    id: 'nom_8_ox2', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', lesson: 'k8_b10', topicId: 'g8_oxide', difficulty: 1,
    title: 'CaO (Calcium oxide)', formula: 'CaO', renderType: 'formula',
    answer: 'calcium oxide', altAnswers: ['vôi sống'],
    chips: ['calcium ', 'copper ', 'oxide', 'carbonate'],
    stepByStepHint: ['Ca có hóa trị II cố định → không ghi số La Mã.', 'Ghép tên kim loại + oxide → calcium oxide.'],
    coreExplanation: 'Calcium oxide (CaO, vôi sống) là oxide base phản ứng mạnh với nước tạo dung dịch Ca(OH)₂.'
  },
  {
    id: 'nom_8_ox3', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', lesson: 'k8_b10', topicId: 'g8_oxide', difficulty: 3,
    title: 'Fe₂O₃ (Iron(III) oxide)', formula: 'Fe₂O₃', renderType: 'formula',
    answer: 'iron(III) oxide', altAnswers: ['iron (III) oxide'],
    chips: ['iron', '(II) ', '(III) ', 'oxide', 'copper'],
    stepByStepHint: ['Fe có nhiều hóa trị (II, III); trong Fe₂O₃ sắt có hóa trị III.', 'Tên kim loại + (hóa trị) + oxide → iron(III) oxide.'],
    coreExplanation: 'Kim loại nhiều hóa trị (Fe, Cu, Cr...) phải kèm hóa trị bằng chữ số La Mã trong ngoặc đơn ngay sau tên kim loại.'
    , misconception: 'Hay quên ghi số La Mã "(III)" cho kim loại nhiều hóa trị như Fe, hoặc ngược lại lại ghi nhầm số La Mã cho kim loại hóa trị cố định (Na, Ca, Al).',
    misconceptions: [
      { pattern: 'iron oxide', feedback: 'Thiếu hóa trị La Mã! Fe có nhiều hóa trị (II, III) nên bắt buộc ghi rõ "iron(III) oxide".' },
      { pattern: 'iron(II) oxide', feedback: 'Sai hóa trị của Fe! Trong Fe₂O₃, sắt có hóa trị III (FeO mới là iron(II) oxide).' },
      { pattern: 'diiron trioxide', feedback: 'Không dùng tiền tố di-/tri- cho oxide kim loại! Phải dùng hóa trị La Mã: "iron(III) oxide".' },
    ],
  },
  {
    id: 'nom_8_ox4', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', lesson: 'k8_b10', topicId: 'g8_oxide', difficulty: 2,
    title: 'CuO (Copper(II) oxide)', formula: 'CuO', renderType: 'formula',
    answer: 'copper(II) oxide', altAnswers: ['copper (II) oxide'],
    chips: ['copper', '(I) ', '(II) ', 'oxide', 'iron'],
    stepByStepHint: ['Cu có hóa trị I và II; trong CuO đồng có hóa trị II.', 'Ghép thành copper(II) oxide.'],
    coreExplanation: 'Copper(II) oxide là chất rắn màu đen, thuộc nhóm oxide base không tan trong nước.'
  },
  {
    id: 'nom_8_ox5', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', lesson: 'k8_b10', topicId: 'g8_oxide', difficulty: 2,
    title: 'SO₂ (Sulfur dioxide)', formula: 'SO₂', renderType: 'formula',
    answer: 'sulfur dioxide', altAnswers: [],
    chips: ['sulfur ', 'carbon ', 'di', 'tri', 'oxide'],
    stepByStepHint: ['Oxide phi kim dùng tiền tố chỉ số nguyên tử (mono, di, tri, tetra, penta).', '1 S (bỏ mono) + 2 O (di) → sulfur dioxide.'],
    coreExplanation: 'Sulfur dioxide (SO₂) là oxide acid mùi hắc, là một trong các khí chính gây mưa acid.'
  },
  {
    id: 'nom_8_ox6', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', lesson: 'k8_b10', topicId: 'g8_oxide', difficulty: 3,
    title: 'SO₃ (Sulfur trioxide)', formula: 'SO₃', renderType: 'formula',
    answer: 'sulfur trioxide', altAnswers: [],
    chips: ['sulfur ', 'di', 'tri', 'oxide', 'sulfate'],
    stepByStepHint: ['1 nguyên tử S và 3 nguyên tử O (tiền tố tri-).', 'Ghép thành sulfur trioxide.'],
    coreExplanation: 'SO₃ tác dụng mạnh với nước tạo dung dịch sulfuric acid (H₂SO₄).'
  },
  {
    id: 'nom_8_ox7', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', lesson: 'k8_b10', topicId: 'g8_oxide', difficulty: 4,
    title: 'P₂O₅ (Diphosphorus pentoxide)', formula: 'P₂O₅', renderType: 'formula',
    answer: 'diphosphorus pentoxide', altAnswers: [],
    chips: ['di', 'phosphorus ', 'pent', 'tri', 'oxide'],
    stepByStepHint: ['2 nguyên tử P → diphosphorus; 5 nguyên tử O → pentoxide.', 'Ghép thành diphosphorus pentoxide.'],
    coreExplanation: 'P₂O₅ là oxide acid dạng bột trắng rất háo nước, tan trong nước tạo phosphoric acid H₃PO₄.',
    misconceptions: [
      { pattern: 'phosphorus pentoxide', feedback: 'Quên tiền tố "di-" cho 2 nguyên tử P! Trong P₂O₅ có 2 P và 5 O → "diphosphorus pentoxide".' },
      { pattern: 'diphosphorus pentaoxide', feedback: 'Bỏ chữ "a" của penta trước "oxide" → viết chuẩn là "diphosphorus pentoxide".' },
      { pattern: 'phosphorus(V) oxide', feedback: 'Oxide phi kim (P₂O₅) dùng tiền tố chỉ số nguyên tử (di-, pent-), không dùng số La Mã.' },
      { pattern: 'diphosphorus oxide', feedback: 'Thiếu tiền tố "pent-" chỉ 5 nguyên tử O → "diphosphorus pentoxide".' },
    ],
  },
  {
    id: 'nom_8_ox8', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', lesson: 'k8_b10', topicId: 'g8_oxide', difficulty: 1,
    title: 'CO₂ (Carbon dioxide)', formula: 'CO₂', renderType: 'formula',
    answer: 'carbon dioxide', altAnswers: [],
    chips: ['carbon ', 'mono', 'di', 'oxide'],
    stepByStepHint: ['1 C (bỏ mono) + 2 O (di) → carbon dioxide.'],
    coreExplanation: 'Carbon dioxide (CO₂) là oxide acid làm đục nước vôi trong và là khí nhà kính chủ yếu.'
  },
  {
    id: 'nom_8_ox9', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', lesson: 'k8_b10', topicId: 'g8_oxide', difficulty: 2,
    title: 'Al₂O₃ (Aluminium oxide)', formula: 'Al₂O₃', renderType: 'formula',
    answer: 'aluminium oxide', altAnswers: ['aluminum oxide'],
    chips: ['aluminium ', 'iron', '(III) ', 'oxide', 'tri'],
    stepByStepHint: ['Al có hóa trị III cố định → không ghi số La Mã và không dùng tiền tố di-/tri-.', 'Ghép: aluminium oxide.'],
    coreExplanation: 'Aluminium oxide (Al₂O₃) là oxide lưỡng tính, thành phần chính của quặng bauxite dùng sản xuất nhôm.'
  },
  {
    id: 'nom_8_ox10', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', lesson: 'k8_b10', topicId: 'g8_oxide', difficulty: 5,
    isExtension: true, sortAtEnd: true,
    title: 'N₂O₅ (Dinitrogen pentoxide)', formula: 'N₂O₅', renderType: 'formula',
    answer: 'dinitrogen pentoxide', altAnswers: [],
    chips: ['di', 'nitrogen ', 'pent', 'oxide', 'tetra'],
    stepByStepHint: ['Oxide phi kim có 2 N (di-) và 5 O (pent-) → dinitrogen pentoxide.'],
    coreExplanation: 'N₂O₅ là oxide acid ứng với nitric acid (HNO₃), khi tan trong nước tạo dung dịch HNO₃.'
  },
  {
    id: 'nom_8_ox11', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', lesson: 'k8_b10', topicId: 'g8_oxide', difficulty: 1,
    title: 'MgO (Magnesium oxide)', formula: 'MgO', renderType: 'formula',
    answer: 'magnesium oxide', altAnswers: [],
    chips: ['magnesium ', 'oxide', '(II)', 'hydroxide'],
    stepByStepHint: ['Mg chỉ có hóa trị II nên không ghi số La Mã.'],
    coreExplanation: 'Mg chỉ có hóa trị II nên MgO gọi là magnesium oxide.'
  },
  {
    id: 'nom_8_ox12', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', lesson: 'k8_b10', topicId: 'g8_oxide', difficulty: 2,
    title: 'FeO (Iron(II) oxide)', formula: 'FeO', renderType: 'formula',
    answer: 'iron(II) oxide', altAnswers: ['iron (II) oxide'],
    chips: ['iron', '(II) ', 'oxide', '(III)', 'hydroxide'],
    stepByStepHint: ['1 × II = 1 × II nên Fe có hóa trị II.'],
    coreExplanation: '1 × II = 1 × II nên Fe có hóa trị II; FeO gọi là iron(II) oxide.'
  },
  {
    id: 'nom_8_ox13', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', lesson: 'k8_b10', topicId: 'g8_oxide', difficulty: 1,
    title: 'ZnO (Zinc oxide)', formula: 'ZnO', renderType: 'formula',
    answer: 'zinc oxide', altAnswers: [],
    chips: ['zinc ', 'oxide', '(II)', 'hydroxide'],
    stepByStepHint: ['Zn chỉ có hóa trị II nên không ghi số La Mã.'],
    coreExplanation: 'Zn chỉ có hóa trị II nên ZnO gọi là zinc oxide.'
  },
  {
    id: 'nom_8_ox14', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', lesson: 'k8_b10', topicId: 'g8_oxide', difficulty: 1,
    title: 'BaO (Barium oxide)', formula: 'BaO', renderType: 'formula',
    answer: 'barium oxide', altAnswers: [],
    chips: ['barium ', 'oxide', '(II)', 'hydroxide'],
    stepByStepHint: ['Ba chỉ có hóa trị II nên không ghi số La Mã.'],
    coreExplanation: 'Ba chỉ có hóa trị II nên BaO gọi là barium oxide.'
  },
  {
    id: 'nom_8_ox15', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', lesson: 'k8_b10', topicId: 'g8_oxide', difficulty: 1,
    title: 'K₂O (Potassium oxide)', formula: 'K₂O', renderType: 'formula',
    answer: 'potassium oxide', altAnswers: [],
    chips: ['potassium ', 'oxide', '(II)', 'hydroxide'],
    stepByStepHint: ['K chỉ có hóa trị I nên không ghi số La Mã.'],
    coreExplanation: 'K chỉ có hóa trị I nên K₂O gọi là potassium oxide.'
  },
  {
    id: 'nom_8_ox16', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', lesson: 'k8_b10', topicId: 'g8_oxide', difficulty: 2,
    title: 'CO (Carbon monoxide)', formula: 'CO', renderType: 'formula',
    answer: 'carbon monoxide', altAnswers: [],
    chips: ['carbon ', 'mon', 'oxide', 'di', 'hydroxide'],
    stepByStepHint: ['1 C, 1 O. Tiền tố mono của oxygen vẫn đọc, bỏ bớt một chữ o.'],
    coreExplanation: '1 C, 1 O. Tiền tố mono của oxygen vẫn đọc, bỏ bớt một chữ o → carbon monoxide.'
  },
  {
    id: 'nom_8_ox17', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', lesson: 'k8_b10', topicId: 'g8_oxide', difficulty: 2,
    title: 'SiO₂ (Silicon dioxide)', formula: 'SiO₂', renderType: 'formula',
    answer: 'silicon dioxide', altAnswers: [],
    chips: ['silicon ', 'di', 'oxide', 'tri', 'hydroxide'],
    stepByStepHint: ['1 Si, 2 O → silicon dioxide.'],
    coreExplanation: '1 Si, 2 O. Thành phần chính của cát.'
  },
  {
    id: 'nom_8_ox18', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', lesson: 'k8_b10', topicId: 'g8_oxide', difficulty: 2,
    title: 'NO₂ (Nitrogen dioxide)', formula: 'NO₂', renderType: 'formula',
    answer: 'nitrogen dioxide', altAnswers: [],
    chips: ['nitrogen ', 'di', 'oxide', 'tri', 'hydroxide'],
    stepByStepHint: ['1 N, 2 O → nitrogen dioxide.'],
    coreExplanation: '1 N, 2 O. Khí màu nâu đỏ.'
  },

  // ======================== KHTN 8: ACID ========================
  {
    id: 'nom_8_ac1', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', lesson: 'k8_b8', topicId: 'g8_acid', difficulty: 1,
    title: 'HCl (Hydrochloric acid)', formula: 'HCl', renderType: 'formula',
    answer: 'hydrochloric acid', altAnswers: [],
    chips: ['hydro', 'chlor', 'ic ', 'ous ', 'acid'],
    stepByStepHint: ['Acid không có oxygen: hydro + tên phi kim + ic + acid.', 'Cl → hydrochloric acid.'],
    coreExplanation: 'Hydrochloric acid (HCl) là acid mạnh có trong dịch vị dạ dày giúp tiêu hóa thức ăn.',
    misconceptions: [
      { pattern: 'chloric acid', feedback: 'Thiếu tiền tố "hydro-"! HCl là acid không có oxygen nên phải là "hydrochloric acid" (chloric acid là HClO₃).' },
      { pattern: 'chlorous acid', feedback: 'HCl không có oxygen nên dùng cấu trúc hydro + gốc + ic acid → "hydrochloric acid".' },
      { pattern: 'hydrochloric', feedback: 'Quên từ "acid" ở cuối tên! Viết đủ là "hydrochloric acid".' },
    ],
  },
  {
    id: 'nom_8_ac2', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', lesson: 'k8_b8', topicId: 'g8_acid', difficulty: 1,
    title: 'H₂SO₄ (Sulfuric acid)', formula: 'H₂SO₄', renderType: 'formula',
    answer: 'sulfuric acid', altAnswers: [],
    chips: ['sulfur', 'hydro', 'ic ', 'ous ', 'acid'],
    stepByStepHint: ['Acid có nhiều oxygen của S dùng đuôi "-ic acid".', 'Ghép thành sulfuric acid.'],
    coreExplanation: 'Sulfuric acid (H₂SO₄) là hóa chất nền tảng hàng đầu trong công nghiệp hóa chất.'
  },
  {
    id: 'nom_8_ac3', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', lesson: 'k8_b8', topicId: 'g8_acid', difficulty: 3,
    title: 'H₂SO₃ (Sulfurous acid)', formula: 'H₂SO₃', renderType: 'formula',
    answer: 'sulfurous acid', altAnswers: [],
    chips: ['sulfur', 'ic ', 'ous ', 'acid'],
    stepByStepHint: ['Acid có ít oxygen hơn H₂SO₄ dùng đuôi "-ous acid".', 'Ghép thành sulfurous acid.'],
    coreExplanation: 'Sulfurous acid (H₂SO₃) là acid yếu, kém bền, dễ phân hủy thành SO₂ và H₂O.',
    misconceptions: [
      { pattern: 'sulfuric acid', feedback: 'Nhầm đuôi "-ous" và "-ic"! H₂SO₃ có ít oxygen hơn H₂SO₄ nên phải dùng đuôi "-ous": "sulfurous acid".' },
      { pattern: 'hydrosulfuric acid', feedback: 'Nhầm với H₂S (không có oxygen)! H₂SO₃ có oxygen nên không có tiền tố "hydro-".' },
    ],
  },
  {
    id: 'nom_8_ac4', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', lesson: 'k8_b8', topicId: 'g8_acid', difficulty: 2,
    title: 'HNO₃ (Nitric acid)', formula: 'HNO₃', renderType: 'formula',
    answer: 'nitric acid', altAnswers: [],
    chips: ['nitr', 'sulfur', 'ic ', 'ous ', 'acid'],
    stepByStepHint: ['Gốc NO₃⁻ (nhiều oxygen) → đuôi "-ic acid".', 'Ghép thành nitric acid.'],
    coreExplanation: 'Nitric acid (HNO₃) là acid mạnh có tính oxi hóa rất mạnh.'
  },
  {
    id: 'nom_8_ac5', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', lesson: 'k8_b8', topicId: 'g8_acid', difficulty: 2,
    title: 'H₃PO₄ (Phosphoric acid)', formula: 'H₃PO₄', renderType: 'formula',
    answer: 'phosphoric acid', altAnswers: [],
    chips: ['phosphor', 'nitr', 'ic ', 'ous ', 'acid'],
    stepByStepHint: ['Acid chứa gốc PO₄³⁻ dùng đuôi "-ic acid" → phosphoric acid.'],
    coreExplanation: 'Phosphoric acid (H₃PO₄) là acid trung bình 3 nấc, dùng sản xuất phân bón phosphate.'
  },
  {
    id: 'nom_8_ac6', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', lesson: 'k8_b8', topicId: 'g8_acid', difficulty: 3,
    title: 'H₂CO₃ (Carbonic acid)', formula: 'H₂CO₃', renderType: 'formula',
    answer: 'carbonic acid', altAnswers: [],
    chips: ['carbon', 'ic ', 'ous ', 'acid', 'hydro'],
    stepByStepHint: ['Acid chứa gốc CO₃²⁻ → carbonic acid.'],
    coreExplanation: 'Carbonic acid (H₂CO₃) là acid rất yếu có trong nước giải khát có gas.'
  },
  {
    id: 'nom_8_ac7', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', lesson: 'k8_b8', topicId: 'g8_acid', difficulty: 3,
    title: 'H₂S (Hydrosulfuric acid)', formula: 'H₂S (dung dịch)', renderType: 'formula',
    answer: 'hydrosulfuric acid', altAnswers: [],
    chips: ['hydro', 'sulfur', 'ic ', 'ous ', 'acid'],
    stepByStepHint: ['Dung dịch acid không có oxygen của S: hydro + sulfur + ic + acid → hydrosulfuric acid.'],
    coreExplanation: 'Dung dịch H₂S có tính acid rất yếu (mùi trứng thối); khi ở thể khí gọi là hydrogen sulfide.'
  },
  {
    id: 'nom_8_ac8', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', lesson: 'k8_b8', topicId: 'g8_acid', difficulty: 4,
    isExtension: true, sortAtEnd: true,
    title: 'HNO₂ (Nitrous acid)', formula: 'HNO₂', renderType: 'formula',
    answer: 'nitrous acid', altAnswers: [],
    chips: ['nitr', 'ous ', 'ic ', 'hydro', 'acid'],
    stepByStepHint: ['Acid có ít oxygen hơn HNO₃ dùng đuôi "-ous acid" → nitrous acid.'],
    coreExplanation: 'Nitrous acid (HNO₂) là acid yếu, kém bền, tạo muối nitrite (NO₂⁻).'
  },
  {
    id: 'nom_8_ac10', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', lesson: 'k8_b8', topicId: 'g8_acid', difficulty: 2,
    title: 'HBr (Hydrobromic acid)', formula: 'HBr', renderType: 'formula',
    answer: 'hydrobromic acid', altAnswers: [],
    chips: ['hydro', 'brom', 'ic ', 'acid', 'ous', 'oxide'],
    stepByStepHint: ['Không có oxygen, giống HCl → hydrobromic acid.'],
    coreExplanation: 'Không có oxygen, giống HCl: dung dịch HBr gọi là hydrobromic acid.'
  },

  // ======================== KHTN 8: BASE ========================
  {
    id: 'nom_8_bs1', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', lesson: 'k8_b9', topicId: 'g8_base', difficulty: 1,
    title: 'NaOH (Sodium hydroxide)', formula: 'NaOH', renderType: 'formula',
    answer: 'sodium hydroxide', altAnswers: [],
    chips: ['sodium ', 'potassium ', 'hydroxide', 'oxide'],
    stepByStepHint: ['Base = Tên kim loại (+ hóa trị nếu có nhiều hóa trị) + hydroxide.', 'Na có 1 hóa trị → sodium hydroxide.'],
    coreExplanation: 'Sodium hydroxide (NaOH, xút ăn da) là base mạnh tan tốt trong nước, làm quỳ tím hóa xanh.'
  },
  {
    id: 'nom_8_bs2', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', lesson: 'k8_b9', topicId: 'g8_base', difficulty: 1,
    title: 'Ca(OH)₂ (Calcium hydroxide)', formula: 'Ca(OH)₂', renderType: 'formula',
    answer: 'calcium hydroxide', altAnswers: [],
    chips: ['calcium ', 'magnesium ', 'hydroxide', 'oxide'],
    stepByStepHint: ['Ca chỉ có hóa trị II → calcium hydroxide.'],
    coreExplanation: 'Dung dịch calcium hydroxide (nước vôi trong) dùng nhận biết khí CO₂.'
  },
  {
    id: 'nom_8_bs3', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', lesson: 'k8_b9', topicId: 'g8_base', difficulty: 3,
    title: 'Cu(OH)₂ (Copper(II) hydroxide)', formula: 'Cu(OH)₂', renderType: 'formula',
    answer: 'copper(II) hydroxide', altAnswers: ['copper (II) hydroxide'],
    chips: ['copper', '(I) ', '(II) ', 'hydroxide', 'oxide'],
    stepByStepHint: ['Cu có 2 nhóm OH → hóa trị II → copper(II) hydroxide.'],
    coreExplanation: 'Copper(II) hydroxide là kết tủa màu xanh lam đặc trưng, không tan trong nước.',
    misconceptions: [
      { pattern: 'copper hydroxide', feedback: 'Cu là kim loại nhiều hóa trị (I, II), bắt buộc ghi hóa trị La Mã → "copper(II) hydroxide".' },
      { pattern: 'copper(I) hydroxide', feedback: 'Cu gắn với 2 nhóm –OH nên mang hóa trị II → "copper(II) hydroxide".' },
    ],
  },
  {
    id: 'nom_8_bs4', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', lesson: 'k8_b9', topicId: 'g8_base', difficulty: 3,
    title: 'Fe(OH)₃ (Iron(III) hydroxide)', formula: 'Fe(OH)₃', renderType: 'formula',
    answer: 'iron(III) hydroxide', altAnswers: ['iron (III) hydroxide'],
    chips: ['iron', '(II) ', '(III) ', 'hydroxide', 'oxide'],
    stepByStepHint: ['Fe liên kết với 3 nhóm OH → hóa trị III → iron(III) hydroxide.'],
    coreExplanation: 'Iron(III) hydroxide là kết tủa màu nâu đỏ đặc trưng của ion Fe³⁺.'
  },
  {
    id: 'nom_8_bs5', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', lesson: 'k8_b9', topicId: 'g8_base', difficulty: 1,
    title: 'KOH (Potassium hydroxide)', formula: 'KOH', renderType: 'formula',
    answer: 'potassium hydroxide', altAnswers: [],
    chips: ['potassium ', 'sodium ', 'hydroxide', 'oxide'],
    stepByStepHint: ['K có hóa trị I cố định → potassium hydroxide.'],
    coreExplanation: 'Potassium hydroxide (KOH) là kiềm mạnh tan nhiều trong nước, dùng sản xuất xà phòng mềm.'
  },
  {
    id: 'nom_8_bs6', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', lesson: 'k8_b9', topicId: 'g8_base', difficulty: 2,
    title: 'Ba(OH)₂ (Barium hydroxide)', formula: 'Ba(OH)₂', renderType: 'formula',
    answer: 'barium hydroxide', altAnswers: [],
    chips: ['barium ', 'calcium ', 'hydroxide', 'oxide'],
    stepByStepHint: ['Ba chỉ có hóa trị II cố định → barium hydroxide.'],
    coreExplanation: 'Barium hydroxide là base tan (kiềm), thường dùng nhận biết ion SO₄²⁻ và CO₃²⁻.'
  },
  {
    id: 'nom_8_bs7', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', lesson: 'k8_b9', topicId: 'g8_base', difficulty: 2,
    title: 'Mg(OH)₂ (Magnesium hydroxide)', formula: 'Mg(OH)₂', renderType: 'formula',
    answer: 'magnesium hydroxide', altAnswers: [],
    chips: ['magnesium ', 'manganese ', 'hydroxide', 'oxide'],
    stepByStepHint: ['Mg hóa trị II cố định → magnesium hydroxide.'],
    coreExplanation: 'Magnesium hydroxide là kết tủa trắng không tan trong nước, dùng làm thuốc kháng acid dạ dày.'
  },
  {
    id: 'nom_8_bs8', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', lesson: 'k8_b9', topicId: 'g8_base', difficulty: 4,
    title: 'Al(OH)₃ (Aluminium hydroxide)', formula: 'Al(OH)₃', renderType: 'formula',
    answer: 'aluminium hydroxide', altAnswers: ['aluminum hydroxide'],
    chips: ['aluminium ', '(III) ', 'hydroxide', 'oxide'],
    stepByStepHint: ['Al chỉ có hóa trị III cố định (không ghi số La Mã) → aluminium hydroxide.'],
    coreExplanation: 'Al(OH)₃ là kết tủa keo trắng có tính lưỡng tính, tan được trong cả acid mạnh và kiềm mạnh.'
  },
  {
    id: 'nom_8_bs9', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', lesson: 'k8_b9', topicId: 'g8_base', difficulty: 5,
    title: 'Fe(OH)₂ (Iron(II) hydroxide)', formula: 'Fe(OH)₂', renderType: 'formula',
    answer: 'iron(II) hydroxide', altAnswers: ['iron (II) hydroxide'],
    chips: ['iron', '(II) ', '(III) ', 'hydroxide', 'oxide'],
    stepByStepHint: ['Fe gắn 2 nhóm OH → hóa trị II → iron(II) hydroxide.'],
    coreExplanation: 'Fe(OH)₂ là kết tủa màu trắng xanh, dễ bị oxi hóa bởi O₂ không khí thành Fe(OH)₃ màu nâu đỏ.'
  },
  {
    id: 'nom_8_bs10', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', lesson: 'k8_b9', topicId: 'g8_base', difficulty: 2,
    title: 'Zn(OH)₂ (Zinc hydroxide)', formula: 'Zn(OH)₂', renderType: 'formula',
    answer: 'zinc hydroxide', altAnswers: [],
    chips: ['zinc ', 'hydroxide', '(II)', 'oxide'],
    stepByStepHint: ['Zn chỉ có hóa trị II nên không ghi số La Mã.'],
    coreExplanation: 'Zn chỉ có hóa trị II nên Zn(OH)₂ gọi là zinc hydroxide.'
  },

  // ======================== KHTN 8: MUỐI ========================
  {
    id: 'nom_8_sl1', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', lesson: 'k8_b11', topicId: 'g8_salt', difficulty: 1,
    title: 'NaCl (Sodium chloride)', formula: 'NaCl', renderType: 'formula',
    answer: 'sodium chloride', altAnswers: [],
    chips: ['sodium ', 'chlor', 'ide', 'ate', 'ite'],
    stepByStepHint: ['Gốc acid không có oxygen (–Cl) đổi đuôi thành "-ide" → chloride.', 'Ghép: sodium chloride.'],
    coreExplanation: 'Muối của acid không có oxygen (HCl, HBr, H₂S) có tên gốc acid kết thúc bằng đuôi -ide.',
    misconceptions: [
      { pattern: 'sodium chlorate', feedback: 'Nhầm đuôi "-ide" với "-ate"! Muối gốc Cl⁻ không có oxygen dùng đuôi "-ide" → "sodium chloride" (chlorate là ClO₃⁻).' },
      { pattern: 'sodium chlorite', feedback: 'Gốc Cl⁻ không có oxygen là "chloride", không phải "chlorite" (ClO₂⁻).' },
      { pattern: 'sodium chlorine', feedback: 'Tên gốc halogen trong muối phải đổi "-ine" thành "-ide" → "sodium chloride".' },
    ],
  },
  {
    id: 'nom_8_sl2', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', lesson: 'k8_b11', topicId: 'g8_salt', difficulty: 2,
    title: 'CuSO₄ (Copper(II) sulfate)', formula: 'CuSO₄', renderType: 'formula',
    answer: 'copper(II) sulfate', altAnswers: ['copper (II) sulfate'],
    chips: ['copper', '(II) ', 'sulf', 'ate', 'ite'],
    stepByStepHint: ['Gốc SO₄²⁻ (từ sulfuric acid) đổi "-ic" thành "-ate" → sulfate.', 'Cu hóa trị II → copper(II) sulfate.'],
    coreExplanation: 'Dung dịch copper(II) sulfate có màu xanh lam đặc trưng của ion Cu²⁺.'
  },
  {
    id: 'nom_8_sl3', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', lesson: 'k8_b11', topicId: 'g8_salt', difficulty: 2,
    title: 'Na₂CO₃ (Sodium carbonate)', formula: 'Na₂CO₃', renderType: 'formula',
    answer: 'sodium carbonate', altAnswers: ['soda'],
    chips: ['sodium ', 'carbon', 'ate', 'hydrogencarbonate'],
    stepByStepHint: ['Gốc CO₃²⁻ đọc là carbonate → sodium carbonate.'],
    coreExplanation: 'Sodium carbonate (soda) dùng để làm mềm nước cứng và sản xuất thủy tinh.'
  },
  {
    id: 'nom_8_sl4', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', lesson: 'k8_b11', topicId: 'g8_salt', difficulty: 4,
    title: 'NaHCO₃ (Sodium hydrogencarbonate)', formula: 'NaHCO₃', renderType: 'formula',
    answer: 'sodium hydrogencarbonate', altAnswers: ['sodium bicarbonate', 'baking soda'],
    chips: ['sodium ', 'hydrogen', 'carbonate', 'sulfate'],
    stepByStepHint: ['Gốc HCO₃⁻ còn H nên thêm tiền tố "hydrogen" trước carbonate.'],
    coreExplanation: 'Sodium hydrogencarbonate (baking soda) là muối acid dùng làm bột nở và thuốc giảm đau dạ dày.',
    misconceptions: [
      { pattern: 'sodium carbonate', feedback: 'Quên tiền tố "hydrogen"! Muối NaHCO₃ còn nguyên tử H trong gốc HCO₃⁻ nên phải gọi là "sodium hydrogencarbonate".' },
      { pattern: 'sodium hydrogen carbonate', feedback: 'Theo danh pháp SGK KNTT, viết liền "hydrogencarbonate" → "sodium hydrogencarbonate".' },
    ],
  },
  {
    id: 'nom_8_sl5', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', lesson: 'k8_b11', topicId: 'g8_salt', difficulty: 3,
    title: 'FeCl₃ (Iron(III) chloride)', formula: 'FeCl₃', renderType: 'formula',
    answer: 'iron(III) chloride', altAnswers: ['iron (III) chloride'],
    chips: ['iron', '(II) ', '(III) ', 'chloride', 'chlorate'],
    stepByStepHint: ['Fe gắn 3 Cl → hóa trị III; gốc Cl⁻ đọc là chloride.'],
    coreExplanation: 'Dung dịch FeCl₃ có màu vàng nâu, dùng làm chất keo tụ xử lí nước.'
  },
  {
    id: 'nom_8_sl6', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', lesson: 'k8_b11', topicId: 'g8_salt', difficulty: 1,
    title: 'AgNO₃ (Silver nitrate)', formula: 'AgNO₃', renderType: 'formula',
    answer: 'silver nitrate', altAnswers: [],
    chips: ['silver ', 'nitr', 'ate', 'ite', 'ide'],
    stepByStepHint: ['Ag chỉ có hóa trị I; gốc NO₃⁻ đọc là nitrate → silver nitrate.'],
    coreExplanation: 'Silver nitrate (AgNO₃) là thuốc thử chuẩn nhận biết các ion halide Cl⁻, Br⁻, I⁻.'
  },
  {
    id: 'nom_8_sl7', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', lesson: 'k8_b11', topicId: 'g8_salt', difficulty: 2,
    title: 'CaCO₃ (Calcium carbonate)', formula: 'CaCO₃', renderType: 'formula',
    answer: 'calcium carbonate', altAnswers: [],
    chips: ['calcium ', 'carbon', 'ate', 'hydrogencarbonate'],
    stepByStepHint: ['Ca hóa trị II cố định; gốc CO₃²⁻ là carbonate → calcium carbonate.'],
    coreExplanation: 'Calcium carbonate là thành phần chính của đá vôi, đá phấn và vỏ sò ốc.'
  },
  {
    id: 'nom_8_sl8', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', lesson: 'k8_b11', topicId: 'g8_salt', difficulty: 4,
    title: 'Na₂SO₃ (Sodium sulfite)', formula: 'Na₂SO₃', renderType: 'formula',
    answer: 'sodium sulfite', altAnswers: [],
    chips: ['sodium ', 'sulf', 'ite', 'ate', 'ide'],
    stepByStepHint: ['Gốc SO₃²⁻ xuất phát từ sulfurous acid (-ous) nên đổi thành đuôi "-ite" → sulfite.'],
    coreExplanation: 'Phân biệt gốc của S: S²⁻ (sulfide), SO₃²⁻ (sulfite) và SO₄²⁻ (sulfate).'
  },
  {
    id: 'nom_8_sl9', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', lesson: 'k8_b11', topicId: 'g8_salt', difficulty: 5,
    isExtension: true, sortAtEnd: true,
    title: 'Ca(H₂PO₄)₂ (Calcium dihydrogenphosphate)', formula: 'Ca(H₂PO₄)₂', renderType: 'formula',
    answer: 'calcium dihydrogenphosphate', altAnswers: ['calcium dihydrogen phosphate'],
    chips: ['calcium ', 'di', 'hydrogen', 'phosphate', 'phosphite'],
    stepByStepHint: ['Gốc H₂PO₄⁻ có 2 nguyên tử H → "dihydrogen" + phosphate → calcium dihydrogenphosphate.'],
    coreExplanation: 'Ca(H₂PO₄)₂ tan trong nước, là thành phần chính cung cấp phosphorus trong phân supephosphate.'
  },
  {
    id: 'nom_8_sl10', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', lesson: 'k8_b11', topicId: 'g8_salt', difficulty: 2,
    title: 'FeSO₄ (Iron(II) sulfate)', formula: 'FeSO₄', renderType: 'formula',
    answer: 'iron(II) sulfate', altAnswers: ['iron (II) sulfate'],
    chips: ['iron', '(II) ', 'sulf', 'ate', '(III)', 'ite'],
    stepByStepHint: ['SO₄ hóa trị II nên Fe có hóa trị II → iron(II) sulfate.'],
    coreExplanation: 'SO₄ hóa trị II nên Fe có hóa trị II; FeSO₄ gọi là iron(II) sulfate.'
  },
  {
    id: 'nom_8_sl11', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', lesson: 'k8_b11', topicId: 'g8_salt', difficulty: 3,
    title: 'Fe₂(SO₄)₃ (Iron(III) sulfate)', formula: 'Fe₂(SO₄)₃', renderType: 'formula',
    answer: 'iron(III) sulfate', altAnswers: ['iron (III) sulfate'],
    chips: ['iron', '(III) ', 'sulf', 'ate', '(II)', 'ite'],
    stepByStepHint: ['2 × III = 3 × II nên Fe có hóa trị III → iron(III) sulfate.'],
    coreExplanation: '2 × III = 3 × II nên Fe có hóa trị III; Fe₂(SO₄)₃ gọi là iron(III) sulfate.'
  },
  {
    id: 'nom_8_sl12', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', lesson: 'k8_b11', topicId: 'g8_salt', difficulty: 2,
    title: 'K₃PO₄ (Potassium phosphate)', formula: 'K₃PO₄', renderType: 'formula',
    answer: 'potassium phosphate', altAnswers: [],
    chips: ['potassium ', 'phosph', 'ate', '(II)', 'ite'],
    stepByStepHint: ['Từ phosphoric acid nên gốc là phosphate → potassium phosphate.'],
    coreExplanation: 'Từ phosphoric acid nên gốc PO₄ là phosphate; K₃PO₄ gọi là potassium phosphate.'
  },
  {
    id: 'nom_8_sl13', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', lesson: 'k8_b11', topicId: 'g8_salt', difficulty: 2,
    title: 'Mg(NO₃)₂ (Magnesium nitrate)', formula: 'Mg(NO₃)₂', renderType: 'formula',
    answer: 'magnesium nitrate', altAnswers: [],
    chips: ['magnesium ', 'nitr', 'ate', '(II)', 'ite'],
    stepByStepHint: ['Không đọc số 2 → magnesium nitrate.'],
    coreExplanation: 'Mg chỉ có hóa trị II và không đọc số 2: Mg(NO₃)₂ gọi là magnesium nitrate.'
  },
  {
    id: 'nom_8_sl14', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', lesson: 'k8_b11', topicId: 'g8_salt', difficulty: 1,
    title: 'ZnCl₂ (Zinc chloride)', formula: 'ZnCl₂', renderType: 'formula',
    answer: 'zinc chloride', altAnswers: [],
    chips: ['zinc ', 'chlor', 'ide', '(II)', 'ate'],
    stepByStepHint: ['Zn chỉ có hóa trị II → zinc chloride.'],
    coreExplanation: 'Zn chỉ có hóa trị II nên ZnCl₂ gọi là zinc chloride.'
  },
  {
    id: 'nom_8_sl15', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', lesson: 'k8_b11', topicId: 'g8_salt', difficulty: 2,
    title: 'BaSO₄ (Barium sulfate)', formula: 'BaSO₄', renderType: 'formula',
    answer: 'barium sulfate', altAnswers: [],
    chips: ['barium ', 'sulf', 'ate', '(II)', 'ite'],
    stepByStepHint: ['Ba hóa trị II cố định, gốc SO₄ là sulfate → barium sulfate.'],
    coreExplanation: 'Barium sulfate (BaSO₄) là kết tủa trắng không tan trong nước và acid.'
  },
  {
    id: 'nom_8_sl16', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', lesson: 'k8_b11', topicId: 'g8_salt', difficulty: 2,
    title: 'NH₄Cl (Ammonium chloride)', formula: 'NH₄Cl', renderType: 'formula',
    answer: 'ammonium chloride', altAnswers: [],
    chips: ['ammonium ', 'chlor', 'ide', 'ammonia ', 'ate'],
    stepByStepHint: ['Nhóm NH₄ hóa trị I, đọc là ammonium → ammonium chloride.'],
    coreExplanation: 'Nhóm NH₄ hóa trị I, đọc là ammonium; gốc Cl⁻ đọc là chloride.'
  },
  {
    id: 'nom_8_sl17', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', lesson: 'k8_b11', topicId: 'g8_salt', difficulty: 2,
    title: 'NH₄NO₃ (Ammonium nitrate)', formula: 'NH₄NO₃', renderType: 'formula',
    answer: 'ammonium nitrate', altAnswers: [],
    chips: ['ammonium ', 'nitr', 'ate', 'ammonia ', 'ite'],
    stepByStepHint: ['Nhóm NH₄ là ammonium, gốc NO₃ là nitrate → ammonium nitrate.'],
    coreExplanation: 'Ammonium nitrate (NH₄NO₃) là phân đạm hai lá.'
  },
  {
    id: 'nom_8_sl18', gameId: 'nomenclature', grade: 8, chapterId: 'k8_c2', lesson: 'k8_b11', topicId: 'g8_salt', difficulty: 3,
    title: 'NaHSO₄ (Sodium hydrogensulfate)', formula: 'NaHSO₄', renderType: 'formula',
    answer: 'sodium hydrogensulfate', altAnswers: ['sodium hydrogen sulfate'],
    chips: ['sodium ', 'hydrogen', 'sulf', 'ate', '(II)', 'ite', 'hydro'],
    stepByStepHint: ['Gốc HSO₄ còn 1 H → thêm hydrogen liền trước sulfate.'],
    coreExplanation: 'Gốc HSO₄ còn 1 H nên NaHSO₄ gọi là sodium hydrogensulfate.'
  },

  // ======================== KHTN 9: HYDROCARBON & CƠ BẢN ========================
  {
    id: 'nom_9_1', gameId: 'nomenclature', grade: 9, chapterId: 'k9_c7', topicId: 'g9_hydrocarbon', difficulty: 1,
    title: 'CH₄ (Methane)', formula: 'CH₄', renderType: 'graph',
    answer: 'methane', altAnswers: [],
    chips: ['meth', 'eth', 'prop', 'ane', 'ene'],
    nodes: [{ id: 1, l: 'CH₄', x: 255, y: 95, m: true, c: '1' }], bonds: [],
    drawSpec: { C: 1, H: 4, O: 0, N: 0, doubleBonds: 0, tripleBonds: 0 },
    stepByStepHint: ['1 C dùng tiền tố "meth-", liên kết đơn dùng đuôi "-ane" → methane.'],
    coreExplanation: 'Methane (CH₄) là alkane đơn giản nhất, thành phần chính của khí thiên nhiên và biogas.'
  },
  {
    id: 'nom_9_2', gameId: 'nomenclature', grade: 9, chapterId: 'k9_c7', topicId: 'g9_hydrocarbon', difficulty: 1,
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
    id: 'nom_9_3', gameId: 'nomenclature', grade: 9, chapterId: 'k9_c7', topicId: 'g9_hydrocarbon', difficulty: 2,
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
    id: 'nom_9_4', gameId: 'nomenclature', grade: 9, chapterId: 'k9_c7', topicId: 'g9_hydrocarbon', difficulty: 2,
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
    id: 'nom_9_5', gameId: 'nomenclature', grade: 9, chapterId: 'k9_c7', topicId: 'g9_hydrocarbon', difficulty: 2,
    title: 'CH₂=CH₂ (Ethylene / Ethene)', formula: 'CH₂=CH₂', renderType: 'graph',
    answer: 'ethylene', altAnswers: ['ethene'],
    chips: ['meth', 'eth', 'prop', 'ane', 'ylene'],
    nodes: [{ id: 1, l: 'CH₂', x: 185, y: 95, m: true, c: '1' }, { id: 2, l: 'CH₂', x: 325, y: 95, m: true, c: '2' }],
    bonds: [[1, 2, 2]],
    drawSpec: { C: 2, H: 4, O: 0, N: 0, doubleBonds: 1, tripleBonds: 0 },
    stepByStepHint: ['2 nguyên tử C, có 1 liên kết đôi C=C → ethylene (tên thay thế: ethene).'],
    coreExplanation: 'Ethylene (ethene) làm mất màu nước bromine và dùng làm nguyên liệu sản xuất nhựa PE.'
  },
  {
    id: 'nom_9_6', gameId: 'nomenclature', grade: 9, chapterId: 'k9_c7', topicId: 'g9_hydrocarbon', difficulty: 3,
    title: 'CH₂=CH–CH₃ (Propylene / Propene)', formula: 'CH₂=CH–CH₃', renderType: 'graph',
    answer: 'propylene', altAnswers: ['propene'],
    chips: ['eth', 'prop', 'but', 'ane', 'ylene'],
    nodes: [{ id: 1, l: 'CH₂', x: 140, y: 95, m: true, c: '1' }, { id: 2, l: 'CH', x: 255, y: 95, m: true, c: '2' }, { id: 3, l: 'CH₃', x: 370, y: 95, m: true, c: '3' }],
    bonds: [[1, 2, 2], [2, 3, 1]],
    drawSpec: { C: 3, H: 6, O: 0, N: 0, doubleBonds: 1, tripleBonds: 0 },
    stepByStepHint: ['3 nguyên tử C, có 1 liên kết đôi C=C → propylene (tên thay thế: propene).'],
    coreExplanation: 'Trùng hợp propylene (propene) thu được nhựa polypropylene (PP).'
  },
  {
    id: 'nom_9_10', gameId: 'nomenclature', grade: 9, chapterId: 'k9_c7', topicId: 'g9_hydrocarbon', difficulty: 3,
    title: 'CH₃–[CH₂]₃–CH₃ (Pentane)', formula: 'C₅H₁₂', renderType: 'graph',
    answer: 'pentane', altAnswers: [],
    chips: ['but', 'pent', 'hex', 'ane', 'ene'],
    nodes: [
      { id: 1, l: 'CH₃', x: 65, y: 95, m: true, c: '1' }, { id: 2, l: 'CH₂', x: 160, y: 95, m: true, c: '2' },
      { id: 3, l: 'CH₂', x: 255, y: 95, m: true, c: '3' }, { id: 4, l: 'CH₂', x: 350, y: 95, m: true, c: '4' },
      { id: 5, l: 'CH₃', x: 445, y: 95, m: true, c: '5' },
    ],
    bonds: [[1, 2, 1], [2, 3, 1], [3, 4, 1], [4, 5, 1]],
    drawSpec: { C: 5, H: 12, O: 0, N: 0, doubleBonds: 0, tripleBonds: 0 },
    stepByStepHint: ['5 nguyên tử C mạch không nhánh, toàn liên kết đơn → pentane.'],
    coreExplanation: 'Pentane là alkane đầu tiên ở thể lỏng ở nhiệt độ thường (t°s = 36 °C), thành phần của xăng.'
  },
  {
    id: 'nom_9_11', gameId: 'nomenclature', grade: 9, chapterId: 'k9_c7', topicId: 'g9_hydrocarbon', difficulty: 4,
    isExtension: true, sortAtEnd: true,
    title: 'CH₂=CH–CH₂–CH₃ (But-1-ene)', formula: 'CH₂=CH–CH₂–CH₃', renderType: 'graph',
    answer: 'but-1-ene', altAnswers: ['1-butene'],
    chips: ['but', 'prop', '-1-ene', '-2-ene', 'ane'],
    nodes: [
      { id: 1, l: 'CH₂', x: 95, y: 95, m: true, c: '1' }, { id: 2, l: 'CH', x: 200, y: 95, m: true, c: '2' },
      { id: 3, l: 'CH₂', x: 305, y: 95, m: true, c: '3' }, { id: 4, l: 'CH₃', x: 410, y: 95, m: true, c: '4' },
    ],
    bonds: [[1, 2, 2], [2, 3, 1], [3, 4, 1]],
    drawSpec: { C: 4, H: 8, O: 0, N: 0, doubleBonds: 1, tripleBonds: 0 },
    stepByStepHint: ['4 C, liên kết đôi ở đầu mạch (giữa C1–C2) → but-1-ene.'],
    coreExplanation: 'Từ C₄H₈ trở đi, alkene có đồng phân vị trí liên kết đôi nên phải ghi rõ chỉ số vị trí C=C.'
  },
  {
    id: 'nom_9_12', gameId: 'nomenclature', grade: 9, chapterId: 'k9_c7', topicId: 'g9_hydrocarbon', difficulty: 5,
    isExtension: true, sortAtEnd: true,
    title: 'CH₃–CH=CH–CH₃ (But-2-ene)', formula: 'CH₃–CH=CH–CH₃', renderType: 'graph',
    answer: 'but-2-ene', altAnswers: ['2-butene'],
    chips: ['but', 'pent', '-1-ene', '-2-ene', 'ane'],
    nodes: [
      { id: 1, l: 'CH₃', x: 95, y: 95, m: true, c: '1' }, { id: 2, l: 'CH', x: 200, y: 95, m: true, c: '2' },
      { id: 3, l: 'CH', x: 305, y: 95, m: true, c: '3' }, { id: 4, l: 'CH₃', x: 410, y: 95, m: true, c: '4' },
    ],
    bonds: [[1, 2, 1], [2, 3, 2], [3, 4, 1]],
    drawSpec: { C: 4, H: 8, O: 0, N: 0, doubleBonds: 1, tripleBonds: 0 },
    stepByStepHint: ['4 C, liên kết đôi nằm ở giữa mạch (giữa C2–C3) → but-2-ene.'],
    coreExplanation: 'But-2-ene có liên kết đôi ở vị trí C2 và tồn tại hai đồng phân hình học cis-/trans-.'
  },
  {
    id: 'nom_9_7', gameId: 'nomenclature', grade: 9, chapterId: 'k9_c8', lesson: 'k9_b26', topicId: 'g9_alc_acid', difficulty: 1,
    title: 'C₂H₅OH (Ethylic alcohol / Ethanol)', formula: 'CH₃–CH₂–OH', renderType: 'graph',
    answer: 'ethylic alcohol', altAnswers: ['ethanol', 'ethyl alcohol'],
    chips: ['eth', 'ylic ', 'alcohol', 'ic', 'prop'],
    nodes: [{ id: 1, l: 'CH₃', x: 140, y: 95, m: true, c: '2' }, { id: 2, l: 'CH₂', x: 255, y: 95, m: true, c: '1' }, { id: 3, l: 'OH', x: 365, y: 95, m: false }],
    bonds: [[1, 2, 1], [2, 3, 1]],
    drawSpec: { C: 2, H: 6, O: 1, N: 0 },
    stepByStepHint: ['Gốc C₂H₅ gắn với nhóm –OH → ethylic alcohol (tên thay thế: ethanol).'],
    coreExplanation: 'Ethylic alcohol (ethanol) tan vô hạn trong nước nhờ liên kết hydrogen, là cồn trong rượu, bia và dùng pha xăng E5.',
    misconceptions: [
      { pattern: 'methanol', feedback: 'Nhầm mạch carbon! Công thức có 2 nguyên tử C (gốc ethyl), không phải 1 C (methyl) → "ethylic alcohol" (ethanol).' },
      { pattern: 'methylic alcohol', feedback: 'Nhầm mạch carbon! Gốc C₂H₅– có 2 C là ethyl → "ethylic alcohol" (ethanol).' },
      { pattern: 'methyl alcohol', feedback: 'Gốc C₂H₅– có 2 C là ethyl (không phải methyl) → "ethylic alcohol" (ethanol).' },
      { pattern: 'ethanal', feedback: 'Nhầm nhóm chức! Hợp chất có nhóm –OH là alcohol → "ethylic alcohol" (ethanol).' },
    ],
  },
  {
    id: 'nom_9_8', gameId: 'nomenclature', grade: 9, chapterId: 'k9_c8', lesson: 'k9_b27', topicId: 'g9_alc_acid', difficulty: 2,
    title: 'CH₃COOH (Acetic acid / Ethanoic acid)', formula: 'CH₃–COOH', renderType: 'graph',
    answer: 'acetic acid', altAnswers: ['ethanoic acid'],
    chips: ['acet', 'ic ', 'acid', 'ylic', 'form'],
    nodes: [{ id: 1, l: 'CH₃', x: 150, y: 105, m: true, c: '2' }, { id: 2, l: 'C', x: 255, y: 105, m: true, c: '1' }, { id: 3, l: 'O', x: 255, y: 38, m: false }, { id: 4, l: 'OH', x: 360, y: 105, m: false }],
    bonds: [[1, 2, 1], [2, 3, 2], [2, 4, 1]],
    drawSpec: { C: 2, H: 4, O: 2, N: 0, doubleBonds: 1 },
    stepByStepHint: ['Tính cả C trong nhóm –COOH: có 2 C → acetic acid (tên thay thế: ethanoic acid).'],
    coreExplanation: 'Acetic acid (ethanoic acid) là thành phần tạo vị chua của giấm ăn (nồng độ 2–5%).',
    misconceptions: [
      { pattern: 'methanoic acid', feedback: 'Quên đếm nguyên tử C của nhóm –COOH! Tổng mạch có 2 C (CH₃ + COOH) → "acetic acid" (ethanoic acid).' },
      { pattern: 'formic acid', feedback: 'Quên đếm C của nhóm –COOH! HCOOH mới là formic acid (1 C); CH₃COOH là "acetic acid" (ethanoic acid).' },
    ],
  },
  {
    id: 'nom_9_9', gameId: 'nomenclature', grade: 9, chapterId: 'k9_c8', lesson: 'k9_b27', topicId: 'g9_alc_acid', difficulty: 4,
    title: 'CH₃COOC₂H₅ (Ethyl acetate / Ethyl ethanoate)', formula: 'CH₃COOC₂H₅', renderType: 'graph',
    answer: 'ethyl acetate', altAnswers: ['ethyl ethanoate'],
    chips: ['ethyl ', 'acet', 'ate', 'ic', 'form'],
    nodes: [{ id: 1, l: 'CH₃', x: 80, y: 110, m: true, c: '2' }, { id: 2, l: 'C', x: 175, y: 110, m: true, c: '1' }, { id: 3, l: 'O', x: 175, y: 42, m: false }, { id: 4, l: 'O', x: 265, y: 110, m: false }, { id: 5, l: 'CH₂', x: 355, y: 110, m: false }, { id: 6, l: 'CH₃', x: 440, y: 110, m: false }],
    bonds: [[1, 2, 1], [2, 3, 2], [2, 4, 1], [4, 5, 1], [5, 6, 1]],
    drawSpec: { C: 4, H: 8, O: 2, N: 0, doubleBonds: 1 },
    stepByStepHint: ['Gốc của alcohol (–C₂H₅: ethyl) đọc trước, gốc của acetic acid (CH₃COO–: acetate) đọc sau → ethyl acetate.'],
    coreExplanation: 'Ethyl acetate (ethyl ethanoate) có mùi thơm dễ chịu, tạo thành từ acetic acid và ethylic alcohol.',
    misconceptions: [
      { pattern: 'ethanoate ethyl', feedback: 'Đảo ngược thứ tự đọc ester! Phải đọc gốc gắn O (ethyl) LÊN TRƯỚC gốc acid → "ethyl acetate" (ethyl ethanoate).' },
      { pattern: 'acetate ethyl', feedback: 'Đảo ngược thứ tự! Gốc gắn O (ethyl) đứng trước gốc acid (acetate) → "ethyl acetate".' },
      { pattern: 'methyl propanoate', feedback: 'Cắt nhầm nhóm –COO–! Gốc gắn O là –C₂H₅ (ethyl) đọc trước, gốc CH₃COO– (2 C) là acetate → "ethyl acetate".' },
      { pattern: 'methyl ethanoate', feedback: 'Nhầm gốc alkyl gắn O! Công thức có –C₂H₅ (ethyl), không phải –CH₃ (methyl) → "ethyl acetate".' },
      { pattern: 'methyl acetate', feedback: 'Nhầm gốc alkyl gắn O! Công thức có –C₂H₅ (ethyl), không phải –CH₃ (methyl) → "ethyl acetate".' },
    ],
  },
  {
    id: 'nom_9_13', gameId: 'nomenclature', grade: 9, chapterId: 'k9_c8', lesson: 'k9_b26', topicId: 'g9_alc_acid', difficulty: 1,
    title: 'CH₃OH (Methylic alcohol / Methanol)', formula: 'CH₃–OH', renderType: 'graph',
    answer: 'methylic alcohol', altAnswers: ['methanol', 'methyl alcohol'],
    chips: ['meth', 'ylic ', 'alcohol', 'ic', 'eth'],
    nodes: [{ id: 1, l: 'CH₃', x: 185, y: 95, m: true, c: '1' }, { id: 2, l: 'OH', x: 325, y: 95, m: false }],
    bonds: [[1, 2, 1]],
    drawSpec: { C: 1, H: 4, O: 1, N: 0 },
    stepByStepHint: ['Gốc 1 C (CH₃–) gắn với nhóm –OH → methylic alcohol (tên thay thế: methanol).'],
    coreExplanation: 'Methylic alcohol (methanol) là alcohol đơn giản nhất, rất độc (có thể gây mù mắt nếu lẫn trong rượu uống).'
  },
  {
    id: 'nom_9_14', gameId: 'nomenclature', grade: 9, chapterId: 'k9_c8', lesson: 'k9_b27', topicId: 'g9_alc_acid', difficulty: 2,
    title: 'HCOOH (Formic acid / Methanoic acid)', formula: 'H–COOH', renderType: 'graph',
    answer: 'formic acid', altAnswers: ['methanoic acid'],
    chips: ['form', 'ic ', 'acid', 'ylic', 'acet'],
    nodes: [{ id: 1, l: 'H', x: 150, y: 105, m: false }, { id: 2, l: 'C', x: 255, y: 105, m: true, c: '1' }, { id: 3, l: 'O', x: 255, y: 38, m: false }, { id: 4, l: 'OH', x: 360, y: 105, m: false }],
    bonds: [[1, 2, 1], [2, 3, 2], [2, 4, 1]],
    drawSpec: { C: 1, H: 2, O: 2, N: 0, doubleBonds: 1 },
    stepByStepHint: ['Chỉ có 1 C nằm ngay trong nhóm –COOH → formic acid (tên thay thế: methanoic acid).'],
    coreExplanation: 'Formic acid (methanoic acid) có trong nọc kiến và nọc ong, làm quỳ tím hóa đỏ.'
  },
  {
    id: 'nom_9_15', gameId: 'nomenclature', grade: 9, chapterId: 'k9_c8', lesson: 'k9_b26', topicId: 'g9_alc_acid', difficulty: 3,
    isExtension: true, sortAtEnd: true,
    title: 'CH₃CH₂CH₂OH (Propan-1-ol)', formula: 'CH₃CH₂CH₂OH', renderType: 'graph',
    answer: 'propan-1-ol', altAnswers: ['propyl alcohol'],
    chips: ['propan', 'ethan', '-1-ol', '-2-ol', 'al'],
    nodes: [{ id: 1, l: 'CH₃', x: 95, y: 95, m: true, c: '3' }, { id: 2, l: 'CH₂', x: 200, y: 95, m: true, c: '2' }, { id: 3, l: 'CH₂', x: 305, y: 95, m: true, c: '1' }, { id: 4, l: 'OH', x: 410, y: 95, m: false }],
    bonds: [[1, 2, 1], [2, 3, 1], [3, 4, 1]],
    drawSpec: { C: 3, H: 8, O: 1, N: 0 },
    stepByStepHint: ['3 C, đánh số 1 từ C gắn –OH → propan-1-ol.'],
    coreExplanation: 'Từ alcohol 3 C trở lên phải ghi chỉ số vị trí nhóm –OH (-1-ol hoặc -2-ol).'
  },
  {
    id: 'nom_9_16', gameId: 'nomenclature', grade: 9, chapterId: 'k9_c8', lesson: 'k9_b27', topicId: 'g9_alc_acid', difficulty: 4,
    title: 'CH₃COOCH₃ (Methyl acetate / Methyl ethanoate)', formula: 'CH₃COOCH₃', renderType: 'graph',
    answer: 'methyl acetate', altAnswers: ['methyl ethanoate'],
    chips: ['methyl ', 'acet', 'ate', 'ic', 'form'],
    nodes: [{ id: 1, l: 'CH₃', x: 95, y: 110, m: true, c: '2' }, { id: 2, l: 'C', x: 195, y: 110, m: true, c: '1' }, { id: 3, l: 'O', x: 195, y: 42, m: false }, { id: 4, l: 'O', x: 295, y: 110, m: false }, { id: 5, l: 'CH₃', x: 395, y: 110, m: false }],
    bonds: [[1, 2, 1], [2, 3, 2], [2, 4, 1], [4, 5, 1]],
    drawSpec: { C: 3, H: 6, O: 2, N: 0, doubleBonds: 1 },
    stepByStepHint: ['Gốc gắn O là –CH₃ (methyl) đọc trước, gốc CH₃COO– là acetate đọc sau → methyl acetate.'],
    coreExplanation: 'Methyl acetate (methyl ethanoate) là ester tạo bởi acetic acid và methylic alcohol.'
  },
  {
    id: 'nom_9_17', gameId: 'nomenclature', grade: 9, chapterId: 'k9_c8', lesson: 'k9_b27', topicId: 'g9_alc_acid', difficulty: 5,
    isExtension: true, sortAtEnd: true,
    title: 'HCOOC₂H₅ (Ethyl methanoate / Ethyl formate)', formula: 'HCOOC₂H₅', renderType: 'graph',
    answer: 'ethyl methanoate', altAnswers: ['ethyl formate'],
    chips: ['ethyl ', 'methyl ', 'methanoate', 'ethanoate'],
    nodes: [{ id: 1, l: 'H', x: 75, y: 110, m: false }, { id: 2, l: 'C', x: 165, y: 110, m: true, c: '1' }, { id: 3, l: 'O', x: 165, y: 42, m: false }, { id: 4, l: 'O', x: 255, y: 110, m: false }, { id: 5, l: 'CH₂', x: 345, y: 110, m: false }, { id: 6, l: 'CH₃', x: 435, y: 110, m: false }],
    bonds: [[1, 2, 1], [2, 3, 2], [2, 4, 1], [4, 5, 1], [5, 6, 1]],
    drawSpec: { C: 3, H: 6, O: 2, N: 0, doubleBonds: 1 },
    stepByStepHint: ['Gốc gắn O là –C₂H₅ (ethyl) đọc trước; phần acid HCOO– có 1 C (methanoate) → ethyl methanoate.'],
    coreExplanation: 'Ethyl methanoate có mùi rượu rum nhẹ và là đồng phân khác nhóm chức của methyl acetate (C₃H₆O₂).'
  },
  {
    id: 'nom_9_18', gameId: 'nomenclature', grade: 9, chapterId: 'k9_c8', lesson: 'k9_b27', topicId: 'g9_alc_acid', difficulty: 3,
    title: 'CH₃COONa (Sodium acetate)', formula: 'CH₃COONa', renderType: 'formula',
    answer: 'sodium acetate', altAnswers: ['sodium ethanoate'],
    chips: ['sodium ', 'acet', 'ate', 'ic', 'form'],
    stepByStepHint: ['Đọc tên kim loại trước, dù công thức viết gốc acid trước → sodium acetate.'],
    coreExplanation: 'Đọc tên kim loại trước (sodium), rồi tên gốc của acetic acid (acetate) → sodium acetate.'
  },
  {
    id: 'nom_9_19', gameId: 'nomenclature', grade: 9, chapterId: 'k9_c9', lesson: 'k9_b29', topicId: 'g9_alc_acid', difficulty: 1,
    title: 'C₆H₁₂O₆ (Glucose)', formula: 'C₆H₁₂O₆', renderType: 'formula',
    answer: 'glucose', altAnswers: [],
    chips: ['glucose', 'saccharose', 'cellulose'],
    stepByStepHint: ['Đường có nhiều trong quả nho chín, công thức C₆H₁₂O₆ → glucose.'],
    coreExplanation: 'Glucose (C₆H₁₂O₆) là đường đơn có nhiều trong quả nho chín.'
  },
  {
    id: 'nom_9_20', gameId: 'nomenclature', grade: 9, chapterId: 'k9_c9', lesson: 'k9_b29', topicId: 'g9_alc_acid', difficulty: 2,
    title: 'C₁₂H₂₂O₁₁ (Saccharose / Sucrose)', formula: 'C₁₂H₂₂O₁₁', renderType: 'formula',
    answer: 'saccharose', altAnswers: ['sucrose'],
    chips: ['saccharose', 'glucose', 'cellulose'],
    stepByStepHint: ['Đường mía, đường củ cải, công thức C₁₂H₂₂O₁₁ → saccharose (sucrose).'],
    coreExplanation: 'Saccharose (sucrose, C₁₂H₂₂O₁₁) là đường mía, đường củ cải.'
  },
  {
    id: 'nom_9_21', gameId: 'nomenclature', grade: 9, chapterId: 'k9_c9', lesson: 'k9_b32', topicId: 'g9_alc_acid', difficulty: 2,
    title: '(–CH₂–CH₂–)ₙ (Polyethylene)', formula: '(–CH₂–CH₂–)ₙ', renderType: 'formula',
    answer: 'polyethylene', altAnswers: ['pe', 'polyethene'],
    chips: ['poly', 'ethylene', 'propylene', 'oxide'],
    stepByStepHint: ['Gồm tiền tố poly + tên chất ban đầu (ethylene) → polyethylene.'],
    coreExplanation: 'Polyethylene kí hiệu PE, dùng làm túi, chai nhựa.'
  },
  {
    id: 'nom_9_22', gameId: 'nomenclature', grade: 9, chapterId: 'k9_c9', lesson: 'k9_b32', topicId: 'g9_alc_acid', difficulty: 2,
    title: '(–CH₂–CH(CH₃)–)ₙ (Polypropylene)', formula: '(–CH₂–CH(CH₃)–)ₙ', renderType: 'formula',
    answer: 'polypropylene', altAnswers: ['pp', 'polypropene'],
    chips: ['poly', 'propylene', 'ethylene', 'oxide'],
    stepByStepHint: ['Gồm tiền tố poly + tên chất ban đầu (propylene) → polypropylene.'],
    coreExplanation: 'Polypropylene kí hiệu PP, dùng làm hộp đựng thực phẩm.'
  },

  // ======================== HÓA 10: HALOGEN & VÔ CƠ ========================
  {
    id: 'nom_10_h1', gameId: 'nomenclature', grade: 10, chapterId: 'k10_c7', topicId: 'g10_halogen', difficulty: 1,
    title: 'HF (Hydrogen fluoride)', formula: 'HF (khí)', renderType: 'formula',
    answer: 'hydrogen fluoride', altAnswers: [],
    chips: ['hydrogen ', 'fluor', 'chlor', 'ide', 'ate'],
    stepByStepHint: ['Hợp chất khí HX gọi là: hydrogen + tên gốc halide (-ide).', 'F → hydrogen fluoride.'],
    coreExplanation: 'Hydrogen fluoride tạo liên kết hydrogen liên phân tử rất mạnh nên có t°s (+19,5 °C) cao bất thường.'
  },
  {
    id: 'nom_10_h2', gameId: 'nomenclature', grade: 10, chapterId: 'k10_c7', topicId: 'g10_halogen', difficulty: 2,
    title: 'HBr (Hydrogen bromide)', formula: 'HBr (khí)', renderType: 'formula',
    answer: 'hydrogen bromide', altAnswers: [],
    chips: ['hydrogen ', 'brom', 'iod', 'ide', 'ate'],
    stepByStepHint: ['Khí HBr gọi là hydrogen bromide (dung dịch gọi là hydrobromic acid).'],
    coreExplanation: 'Trong dãy HF → HCl → HBr → HI, độ bền liên kết giảm dần nên tính acid và tính khử tăng dần.'
  },
  {
    id: 'nom_10_h3', gameId: 'nomenclature', grade: 10, chapterId: 'k10_c7', topicId: 'g10_halogen', difficulty: 3,
    title: 'NaClO (Sodium hypochlorite)', formula: 'NaClO', renderType: 'formula',
    answer: 'sodium hypochlorite', altAnswers: [],
    chips: ['sodium ', 'hypo', 'chlor', 'ite', 'ate'],
    stepByStepHint: ['Gốc ClO⁻ (Cl số oxi hóa +1) gọi là hypochlorite → sodium hypochlorite.'],
    coreExplanation: 'NaClO là thành phần hoạt chất tẩy trắng và sát trùng trong nước Javel.'
  },
  {
    id: 'nom_10_h4', gameId: 'nomenclature', grade: 10, chapterId: 'k10_c7', topicId: 'g10_halogen', difficulty: 4,
    title: 'KClO₃ (Potassium chlorate)', formula: 'KClO₃', renderType: 'formula',
    answer: 'potassium chlorate', altAnswers: [],
    chips: ['potassium ', 'sodium ', 'chlor', 'ate', 'ide'],
    stepByStepHint: ['Gốc ClO₃⁻ (Cl số oxi hóa +5) đọc là chlorate → potassium chlorate.'],
    coreExplanation: 'KClO₃ là chất oxi hóa mạnh, dùng sản xuất diêm, pháo hoa và điều chế O₂ trong phòng thí nghiệm.'
  },
  {
    id: 'nom_10_h5', gameId: 'nomenclature', grade: 10, chapterId: 'k10_c7', topicId: 'g10_halogen', difficulty: 1,
    title: 'HCl (Hydrogen chloride)', formula: 'HCl (khí)', renderType: 'formula',
    answer: 'hydrogen chloride', altAnswers: [],
    chips: ['hydrogen ', 'chlor', 'ide', 'ate', 'hydro'],
    stepByStepHint: ['Ở thể khí, HCl gọi là hydrogen chloride (khi tan vào nước mới là hydrochloric acid).'],
    coreExplanation: 'Khí hydrogen chloride tan rất nhiều trong nước tạo dung dịch acid HCl.'
  },
  {
    id: 'nom_10_h6', gameId: 'nomenclature', grade: 10, chapterId: 'k10_c7', topicId: 'g10_halogen', difficulty: 2,
    title: 'HI (Hydrogen iodide)', formula: 'HI (khí)', renderType: 'formula',
    answer: 'hydrogen iodide', altAnswers: [],
    chips: ['hydrogen ', 'iod', 'brom', 'ide', 'ate'],
    stepByStepHint: ['Khí HI gọi là hydrogen iodide.'],
    coreExplanation: 'HI có tính khử mạnh nhất trong dãy hydrogen halide, khử được H₂SO₄ đặc tạo H₂S.'
  },
  {
    id: 'nom_10_h7', gameId: 'nomenclature', grade: 10, chapterId: 'k10_c7', topicId: 'g10_halogen', difficulty: 3,
    title: 'KBr (Potassium bromide)', formula: 'KBr', renderType: 'formula',
    answer: 'potassium bromide', altAnswers: [],
    chips: ['potassium ', 'brom', 'ide', 'ate', 'ite'],
    stepByStepHint: ['K hóa trị I + gốc Br⁻ không oxygen → potassium bromide.'],
    coreExplanation: 'Potassium bromide tác dụng với Cl₂ tạo Br₂ và KCl, minh họa tính oxi hóa Cl₂ > Br₂.'
  },
  {
    id: 'nom_10_h8', gameId: 'nomenclature', grade: 10, chapterId: 'k10_c7', topicId: 'g10_halogen', difficulty: 5,
    title: 'NaClO₄ (Sodium perchlorate)', formula: 'NaClO₄', renderType: 'formula',
    answer: 'sodium perchlorate', altAnswers: [],
    chips: ['sodium ', 'per', 'hypo', 'chlor', 'ate'],
    stepByStepHint: ['Gốc ClO₄⁻ (Cl mức oxi hóa cao nhất +7) dùng tiền tố per- và đuôi -ate → perchlorate.'],
    coreExplanation: 'Phân biệt bộ muối chlorine theo số oxi hóa tăng dần: ClO⁻ (hypochlorite) < ClO₂⁻ (chlorite) < ClO₃⁻ (chlorate) < ClO₄⁻ (perchlorate).'
  },
  {
    id: 'nom_8_ac9', gameId: 'nomenclature', grade: 10, chapterId: 'k10_c7', topicId: 'g10_halogen', difficulty: 4,
    title: 'HClO (Hypochlorous acid)', formula: 'HClO', renderType: 'formula',
    answer: 'hypochlorous acid', altAnswers: [],
    chips: ['hypo', 'chlor', 'ous ', 'ic ', 'acid'],
    stepByStepHint: ['Cl có số oxi hóa +1 trong acid chứa oxygen → tiền tố hypo- và đuôi -ous → hypochlorous acid.'],
    coreExplanation: 'Cl có số oxi hóa +1. Có trong nước chlorine, giúp tẩy màu và diệt khuẩn.'
  },
  {
    id: 'nom_10_h9', gameId: 'nomenclature', grade: 10, chapterId: 'k10_c7', topicId: 'g10_halogen', difficulty: 1,
    title: 'F₂ (Fluorine)', formula: 'F₂', renderType: 'formula',
    answer: 'fluorine', altAnswers: [],
    chips: ['fluor', 'ine', 'ide', 'ate'],
    stepByStepHint: ['Đơn chất halogen dùng đuôi -ine → fluorine.'],
    coreExplanation: 'Fluorine (F₂) là khí màu lục nhạt, phi kim có tính oxi hóa mạnh nhất.'
  },
  {
    id: 'nom_10_h10', gameId: 'nomenclature', grade: 10, chapterId: 'k10_c7', topicId: 'g10_halogen', difficulty: 1,
    title: 'Cl₂ (Chlorine)', formula: 'Cl₂', renderType: 'formula',
    answer: 'chlorine', altAnswers: [],
    chips: ['chlor', 'ine', 'ide', 'ate'],
    stepByStepHint: ['Đơn chất halogen dùng đuôi -ine → chlorine.'],
    coreExplanation: 'Chlorine (Cl₂) là khí màu vàng lục, mùi xốc, rất độc.'
  },
  {
    id: 'nom_10_h11', gameId: 'nomenclature', grade: 10, chapterId: 'k10_c7', topicId: 'g10_halogen', difficulty: 1,
    title: 'Br₂ (Bromine)', formula: 'Br₂', renderType: 'formula',
    answer: 'bromine', altAnswers: [],
    chips: ['brom', 'ine', 'ide', 'ate'],
    stepByStepHint: ['Đơn chất halogen dùng đuôi -ine → bromine.'],
    coreExplanation: 'Bromine (Br₂) là chất lỏng màu nâu đỏ, dễ bay hơi.'
  },
  {
    id: 'nom_10_h12', gameId: 'nomenclature', grade: 10, chapterId: 'k10_c7', topicId: 'g10_halogen', difficulty: 1,
    title: 'I₂ (Iodine)', formula: 'I₂', renderType: 'formula',
    answer: 'iodine', altAnswers: [],
    chips: ['iod', 'ine', 'ide', 'ate'],
    stepByStepHint: ['Đơn chất halogen dùng đuôi -ine → iodine.'],
    coreExplanation: 'Iodine (I₂) là chất rắn màu đen tím, dễ thăng hoa.'
  },
  {
    id: 'nom_10_h13', gameId: 'nomenclature', grade: 10, chapterId: 'k10_c7', topicId: 'g10_halogen', difficulty: 2,
    title: 'HF (Hydrofluoric acid)', formula: 'HF (dung dịch)', renderType: 'formula',
    answer: 'hydrofluoric acid', altAnswers: [],
    chips: ['hydro', 'fluor', 'ic ', 'acid', 'ous', 'oxide'],
    stepByStepHint: ['Dung dịch HX trong nước đọc là hydro + gốc halogen + ic acid → hydrofluoric acid.'],
    coreExplanation: 'Dung dịch HF trong nước gọi là hydrofluoric acid; hòa tan được thủy tinh.'
  },
  {
    id: 'nom_10_h14', gameId: 'nomenclature', grade: 10, chapterId: 'k10_c7', topicId: 'g10_halogen', difficulty: 2,
    title: 'HBr (Hydrobromic acid)', formula: 'HBr (dung dịch)', renderType: 'formula',
    answer: 'hydrobromic acid', altAnswers: [],
    chips: ['hydro', 'brom', 'ic ', 'acid', 'ous', 'oxide'],
    stepByStepHint: ['Dung dịch HBr trong nước đọc là hydrobromic acid.'],
    coreExplanation: 'Dung dịch HBr trong nước gọi là hydrobromic acid.'
  },
  {
    id: 'nom_10_h15', gameId: 'nomenclature', grade: 10, chapterId: 'k10_c7', topicId: 'g10_halogen', difficulty: 2,
    title: 'HI (Hydroiodic acid)', formula: 'HI (dung dịch)', renderType: 'formula',
    answer: 'hydroiodic acid', altAnswers: [],
    chips: ['hydro', 'iod', 'ic ', 'acid', 'ous', 'oxide'],
    stepByStepHint: ['Dung dịch HI trong nước đọc là hydroiodic acid.'],
    coreExplanation: 'Dung dịch HI trong nước là acid mạnh nhất trong bốn hydrohalic acid.'
  },
  {
    id: 'nom_10_h16', gameId: 'nomenclature', grade: 10, chapterId: 'k10_c7', topicId: 'g10_halogen', difficulty: 2,
    title: 'CaF₂ (Calcium fluoride)', formula: 'CaF₂', renderType: 'formula',
    answer: 'calcium fluoride', altAnswers: [],
    chips: ['calcium ', 'fluor', 'ide', '(II)', 'ate'],
    stepByStepHint: ['Ca chỉ có số oxi hóa +2, gốc F⁻ là fluoride → calcium fluoride.'],
    coreExplanation: 'Calcium fluoride (CaF₂) có trong quặng fluorite.'
  },
  {
    id: 'nom_10_h17', gameId: 'nomenclature', grade: 10, chapterId: 'k10_c7', topicId: 'g10_halogen', difficulty: 2,
    title: 'AgCl (Silver chloride)', formula: 'AgCl', renderType: 'formula',
    answer: 'silver chloride', altAnswers: [],
    chips: ['silver ', 'chlor', 'ide', '(II)', 'ate'],
    stepByStepHint: ['Ag + gốc Cl⁻ (chloride) → silver chloride.'],
    coreExplanation: 'Silver chloride (AgCl) là kết tủa trắng.'
  },
  {
    id: 'nom_10_h18', gameId: 'nomenclature', grade: 10, chapterId: 'k10_c7', topicId: 'g10_halogen', difficulty: 2,
    title: 'AgBr (Silver bromide)', formula: 'AgBr', renderType: 'formula',
    answer: 'silver bromide', altAnswers: [],
    chips: ['silver ', 'brom', 'ide', '(II)', 'ate'],
    stepByStepHint: ['Ag + gốc Br⁻ (bromide) → silver bromide.'],
    coreExplanation: 'Silver bromide (AgBr) là kết tủa vàng nhạt.'
  },
  {
    id: 'nom_10_h19', gameId: 'nomenclature', grade: 10, chapterId: 'k10_c7', topicId: 'g10_halogen', difficulty: 2,
    title: 'AgI (Silver iodide)', formula: 'AgI', renderType: 'formula',
    answer: 'silver iodide', altAnswers: [],
    chips: ['silver ', 'iod', 'ide', '(II)', 'ate'],
    stepByStepHint: ['Ag + gốc I⁻ (iodide) → silver iodide.'],
    coreExplanation: 'Silver iodide (AgI) là kết tủa vàng.'
  },
  {
    id: 'nom_10_h20', gameId: 'nomenclature', grade: 10, chapterId: 'k10_c7', topicId: 'g10_halogen', difficulty: 4,
    title: 'HClO₄ (Perchloric acid)', formula: 'HClO₄', renderType: 'formula',
    answer: 'perchloric acid', altAnswers: [],
    chips: ['per', 'chlor', 'ic ', 'acid', 'ous', 'hypo', 'hydro'],
    stepByStepHint: ['Cl có số oxi hóa cao nhất +7 → tiền tố per- và đuôi -ic → perchloric acid.'],
    coreExplanation: 'Trong HClO₄, Cl có số oxi hóa +7 nên gọi là perchloric acid.'
  },
  {
    id: 'nom_10_i1', gameId: 'nomenclature', grade: 10, chapterId: 'k10_c4', topicId: 'g10_inorg', difficulty: 3,
    title: 'KMnO₄ (Potassium permanganate)', formula: 'KMnO₄', renderType: 'formula',
    answer: 'potassium permanganate', altAnswers: ['thuốc tím'],
    chips: ['potassium ', 'per', 'mangan', 'ate', 'ide'],
    stepByStepHint: ['Gốc MnO₄⁻ (Mn mức +7) đọc là permanganate → potassium permanganate.'],
    coreExplanation: 'KMnO₄ (thuốc tím) là chất oxi hóa rất mạnh, dùng sát trùng và chuẩn độ oxi hóa – khử.'
  },
  {
    id: 'nom_10_i2', gameId: 'nomenclature', grade: 10, chapterId: 'k10_c4', topicId: 'g10_inorg', difficulty: 4,
    title: 'K₂Cr₂O₇ (Potassium dichromate)', formula: 'K₂Cr₂O₇', renderType: 'formula',
    answer: 'potassium dichromate', altAnswers: [],
    chips: ['potassium ', 'di', 'chrom', 'ate', 'ite'],
    stepByStepHint: ['Gốc Cr₂O₇²⁻ đọc là dichromate → potassium dichromate.'],
    coreExplanation: 'K₂Cr₂O₇ là tinh thể màu da cam, oxi hóa mạnh trong môi trường acid (Cr⁺⁶ → Cr³⁺ xanh lục).'
  },
  {
    id: 'nom_10_i3', gameId: 'nomenclature', grade: 10, chapterId: 'k10_c3', topicId: 'g10_inorg', difficulty: 1,
    title: 'NH₄Cl (Ammonium chloride)', formula: 'NH₄Cl', renderType: 'formula',
    answer: 'ammonium chloride', altAnswers: [],
    chips: ['ammonium ', 'ammonia ', 'chlor', 'ide', 'ate'],
    stepByStepHint: ['Cation NH₄⁺ đọc là ammonium; anion Cl⁻ đọc là chloride.'],
    coreExplanation: 'Muối ammonium chứa ion NH₄⁺ (có 1 liên kết cho–nhận N→H) và liên kết ion với gốc acid.'
  },
  {
    id: 'nom_10_i4', gameId: 'nomenclature', grade: 10, chapterId: 'k10_c3', topicId: 'g10_inorg', difficulty: 2,
    title: 'Al₂(SO₄)₃ (Aluminium sulfate)', formula: 'Al₂(SO₄)₃', renderType: 'formula',
    answer: 'aluminium sulfate', altAnswers: ['aluminum sulfate'],
    chips: ['aluminium ', 'sulf', 'ate', 'ite', 'ide'],
    stepByStepHint: ['Al chỉ có hóa trị III cố định → aluminium sulfate.'],
    coreExplanation: 'Aluminium sulfate là thành phần chính của phèn nhôm dùng làm trong nước.'
  },
  {
    id: 'nom_10_i5', gameId: 'nomenclature', grade: 10, chapterId: 'k10_c3', topicId: 'g10_inorg', difficulty: 2,
    title: 'NH₄NO₃ (Ammonium nitrate)', formula: 'NH₄NO₃', renderType: 'formula',
    answer: 'ammonium nitrate', altAnswers: [],
    chips: ['ammonium ', 'ammonia ', 'nitr', 'ate', 'ite'],
    stepByStepHint: ['Cation NH₄⁺ là ammonium; gốc NO₃⁻ là nitrate → ammonium nitrate.'],
    coreExplanation: 'NH₄NO₃ chứa đồng thời N(-3) trong NH₄⁺ và N(+5) trong NO₃⁻, là phân đạm có hàm lượng dinh dưỡng cao.'
  },
  {
    id: 'nom_10_i6', gameId: 'nomenclature', grade: 10, chapterId: 'k10_c3', topicId: 'g10_inorg', difficulty: 3,
    title: '(NH₄)₂SO₄ (Ammonium sulfate)', formula: '(NH₄)₂SO₄', renderType: 'formula',
    answer: 'ammonium sulfate', altAnswers: [],
    chips: ['ammonium ', 'di', 'sulf', 'ate', 'ite'],
    stepByStepHint: ['Không dùng tiền tố di- cho muối ion; ghép cation ammonium + gốc sulfate.'],
    coreExplanation: '(NH₄)₂SO₄ (đạm sulfate) tan tốt trong nước, cung cấp cả N và S cho cây trồng.'
  },
  {
    id: 'nom_10_i7', gameId: 'nomenclature', grade: 10, chapterId: 'k10_c4', topicId: 'g10_inorg', difficulty: 4,
    title: 'Cu₂O (Copper(I) oxide)', formula: 'Cu₂O', renderType: 'formula',
    answer: 'copper(I) oxide', altAnswers: ['copper (I) oxide'],
    chips: ['copper', '(I) ', '(II) ', 'oxide', 'dicopper'],
    stepByStepHint: ['Trong Cu₂O, số oxi hóa của Cu là +1 (hóa trị I) → copper(I) oxide.'],
    coreExplanation: 'Cu₂O là kết tủa màu đỏ gạch tạo thành khi đun nóng glucose hoặc aldehyde với Cu(OH)₂ trong môi trường kiềm.'
  },
  {
    id: 'nom_10_i8', gameId: 'nomenclature', grade: 10, chapterId: 'k10_c4', topicId: 'g10_inorg', difficulty: 5,
    title: 'K₂MnO₄ (Potassium manganate)', formula: 'K₂MnO₄', renderType: 'formula',
    answer: 'potassium manganate', altAnswers: [],
    chips: ['potassium ', 'per', 'mangan', 'ate', 'ite'],
    stepByStepHint: ['Trong K₂MnO₄, Mn có số oxi hóa +6 (thấp hơn +7 của KMnO₄) nên bỏ "per-" → potassium manganate.'],
    coreExplanation: 'Phân biệt MnO₄⁻ (permanganate, màu tím) và MnO₄²⁻ (manganate, màu lục).'
  },
  {
    id: 'nom_10_i9', gameId: 'nomenclature', grade: 10, chapterId: 'k10_c4', topicId: 'g10_inorg', difficulty: 3,
    title: 'MnO₂ (Manganese(IV) oxide)', formula: 'MnO₂', renderType: 'formula',
    answer: 'manganese(IV) oxide', altAnswers: ['manganese (IV) oxide'],
    chips: ['manganese', '(IV) ', 'oxide', '(II)', 'hydroxide'],
    stepByStepHint: ['2 O có tổng số oxi hóa −4 nên Mn là +4 → manganese(IV) oxide.'],
    coreExplanation: '2 O có tổng −4 nên Mn có số oxi hóa +4; MnO₂ gọi là manganese(IV) oxide.'
  },
  {
    id: 'nom_10_i10', gameId: 'nomenclature', grade: 10, chapterId: 'k10_c4', topicId: 'g10_inorg', difficulty: 3,
    title: 'Cr₂O₃ (Chromium(III) oxide)', formula: 'Cr₂O₃', renderType: 'formula',
    answer: 'chromium(III) oxide', altAnswers: ['chromium (III) oxide'],
    chips: ['chromium', '(III) ', 'oxide', '(II)', 'hydroxide'],
    stepByStepHint: ['3 O có tổng −6 nên mỗi Cr là +3 → chromium(III) oxide.'],
    coreExplanation: '3 O có tổng −6 nên mỗi Cr có số oxi hóa +3; Cr₂O₃ gọi là chromium(III) oxide.'
  },
  {
    id: 'nom_10_i11', gameId: 'nomenclature', grade: 10, chapterId: 'k10_c4', topicId: 'g10_inorg', difficulty: 3,
    title: 'H₂O₂ (Hydrogen peroxide)', formula: 'H₂O₂', renderType: 'formula',
    answer: 'hydrogen peroxide', altAnswers: [],
    chips: ['hydrogen ', 'per', 'oxide', 'hypo', 'hydroxide', 'hydro'],
    stepByStepHint: ['O có số oxi hóa −1 trong nhóm peroxide → hydrogen peroxide.'],
    coreExplanation: 'Trong H₂O₂, O có số oxi hóa −1 nên gọi là hydrogen peroxide.'
  },

  // ======================== HÓA 11: ALKANE (GỒM ISO-, NEO-) ========================
  {
    id: 'nom_11_alk0', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c4', topicId: 'g11_alkane', difficulty: 1,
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
    id: 'nom_11_alk1', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c4', topicId: 'g11_alkane', difficulty: 2,
    title: '2-methylbutane (Isopentane)', formula: 'CH₃–CH(CH₃)–CH₂–CH₃', renderType: 'graph',
    answer: '2-methylbutane', altAnswers: ['isopentane'],
    chips: ['2-', '3-', 'methyl', 'but', 'prop', 'ane'],
    nodes: [{ id: 1, l: 'CH₃', x: 90, y: 110, m: true, c: '1' }, { id: 2, l: 'CH', x: 190, y: 110, m: true, c: '2' }, { id: 3, l: 'CH₂', x: 290, y: 110, m: true, c: '3' }, { id: 4, l: 'CH₃', x: 390, y: 110, m: true, c: '4' }, { id: 5, l: 'CH₃', x: 190, y: 42, m: false }],
    bonds: [[1, 2, 1], [2, 3, 1], [3, 4, 1], [2, 5, 1]],
    drawSpec: { C: 5, H: 12, O: 0, N: 0, doubleBonds: 0, tripleBonds: 0 },
    stepByStepHint: ['Mạch chính dài nhất 4C (butane), đánh số từ đầu gần nhánh –CH₃ nhất → 2-methylbutane.', 'Tên thường (tổng 5C, 1 nhánh ở C2): isopentane.'],
    coreExplanation: 'Quy tắc IUPAC ưu tiên mạch carbon dài nhất và chỉ số vị trí nhánh nhỏ nhất.',
    misconception: 'Hay đánh số từ đầu xa nhánh (phải sang trái) dẫn tới gọi sai thành "3-methylbutane" thay vì chọn chỉ số vị trí nhỏ nhất là 2.',
    misconceptions: [
      { pattern: '3-methylbutane', feedback: 'Đánh số sai chiều! Phải đánh số từ đầu gần nhánh –CH₃ hơn để được chỉ số nhỏ nhất: "2-methylbutane".' },
      { pattern: 'isobutane', feedback: 'Đếm thiếu C! Khi gọi tên thường iso-, phải đếm TỔNG số C của phân tử (5 C) → "isopentane" (hoặc "2-methylbutane").' },
    ],
  },
  {
    id: 'nom_11_alk2', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c4', topicId: 'g11_alkane', difficulty: 3,
    title: '2,2-dimethylpropane (Neopentane)', formula: 'C(CH₃)₄', renderType: 'graph',
    answer: '2,2-dimethylpropane', altAnswers: ['neopentane'],
    chips: ['2,2-', '2-', 'di', 'methyl', 'prop', 'ane'],
    nodes: [{ id: 1, l: 'CH₃', x: 130, y: 100, m: true, c: '1' }, { id: 2, l: 'C', x: 240, y: 100, m: true, c: '2' }, { id: 3, l: 'CH₃', x: 350, y: 100, m: true, c: '3' }, { id: 4, l: 'CH₃', x: 240, y: 38, m: false }, { id: 5, l: 'CH₃', x: 240, y: 162, m: false }],
    bonds: [[1, 2, 1], [2, 3, 1], [2, 4, 1], [2, 5, 1]],
    drawSpec: { C: 5, H: 12, O: 0, N: 0, doubleBonds: 0, tripleBonds: 0 },
    stepByStepHint: ['Mạch chính 3C (propane), 2 nhánh –CH₃ cùng ở C2 → 2,2-dimethylpropane.', 'Tên thường (có khối (CH₃)₃C– tổng 5C): neopentane.'],
    coreExplanation: 'Hai nhánh giống nhau cùng gắn vào 1 C phải lặp chỉ số (2,2-) và dùng tiền tố di-.',
    misconceptions: [
      { pattern: '2-dimethylpropane', feedback: 'Quên lặp chỉ số vị trí "2,2-"! Hai nhánh giống nhau ở cùng C2 bắt buộc ghi đủ hai chỉ số → "2,2-dimethylpropane".' },
      { pattern: '2,2-methylpropane', feedback: 'Thiếu tiền tố "di-" khi có 2 nhánh methyl giống nhau → "2,2-dimethylpropane".' },
      { pattern: '2-methylpropane', feedback: 'C2 mang tới 2 nhánh –CH₃ nên phải là "2,2-dimethylpropane".' },
    ],
  },
  {
    id: 'nom_11_alk3', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c4', topicId: 'g11_alkane', difficulty: 4,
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
  {
    id: 'nom_11_alk4', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c4', topicId: 'g11_alkane', difficulty: 1,
    title: 'Hexane (C₆H₁₄ mạch thẳng)', formula: 'CH₃–[CH₂]₄–CH₃', renderType: 'formula',
    answer: 'hexane', altAnswers: [],
    chips: ['hex', 'hept', 'pent', 'ane', 'ene'],
    stepByStepHint: ['6 nguyên tử C mạch không nhánh, toàn liên kết đơn → hexane.'],
    coreExplanation: 'Hexane là dung môi hữu cơ không phân cực phổ biến dùng để tách chiết dầu thực vật.'
  },
  {
    id: 'nom_11_alk5', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c4', topicId: 'g11_alkane', difficulty: 2,
    title: '2-methylpentane (Isohexane)', formula: 'CH₃–CH(CH₃)–CH₂–CH₂–CH₃', renderType: 'graph',
    answer: '2-methylpentane', altAnswers: ['isohexane'],
    chips: ['2-', '4-', 'methyl', 'pent', 'hex', 'ane'],
    nodes: [
      { id: 1, l: 'CH₃', x: 65, y: 115, m: true, c: '1' }, { id: 2, l: 'CH', x: 160, y: 115, m: true, c: '2' },
      { id: 3, l: 'CH₂', x: 255, y: 115, m: true, c: '3' }, { id: 4, l: 'CH₂', x: 350, y: 115, m: true, c: '4' },
      { id: 5, l: 'CH₃', x: 445, y: 115, m: true, c: '5' }, { id: 6, l: 'CH₃', x: 160, y: 45, m: false },
    ],
    bonds: [[1, 2, 1], [2, 3, 1], [3, 4, 1], [4, 5, 1], [2, 6, 1]],
    drawSpec: { C: 6, H: 14, O: 0, N: 0, doubleBonds: 0, tripleBonds: 0 },
    stepByStepHint: ['Mạch chính 5C (pentane), nhánh –CH₃ ở C2 → 2-methylpentane (isohexane).'],
    coreExplanation: 'Đánh số từ đầu gần nhánh để nhánh mang chỉ số 2 (nhỏ hơn 4).'
  },
  {
    id: 'nom_11_alk6', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c4', topicId: 'g11_alkane', difficulty: 3,
    title: '3-methylpentane', formula: 'CH₃–CH₂–CH(CH₃)–CH₂–CH₃', renderType: 'graph',
    answer: '3-methylpentane', altAnswers: [],
    chips: ['2-', '3-', 'methyl', 'pent', 'ane'],
    nodes: [
      { id: 1, l: 'CH₃', x: 65, y: 115, m: true, c: '1' }, { id: 2, l: 'CH₂', x: 160, y: 115, m: true, c: '2' },
      { id: 3, l: 'CH', x: 255, y: 115, m: true, c: '3' }, { id: 4, l: 'CH₂', x: 350, y: 115, m: true, c: '4' },
      { id: 5, l: 'CH₃', x: 445, y: 115, m: true, c: '5' }, { id: 6, l: 'CH₃', x: 255, y: 45, m: false },
    ],
    bonds: [[1, 2, 1], [2, 3, 1], [3, 4, 1], [4, 5, 1], [3, 6, 1]],
    drawSpec: { C: 6, H: 14, O: 0, N: 0, doubleBonds: 0, tripleBonds: 0 },
    stepByStepHint: ['Mạch chính 5C đối xứng, nhánh –CH₃ ở chính giữa (C3) → 3-methylpentane.'],
    coreExplanation: '3-methylpentane là đồng phân mạch nhánh của hexane (C₆H₁₄).'
  },
  {
    id: 'nom_11_alk7', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c4', topicId: 'g11_alkane', difficulty: 5,
    title: '2,2,4-trimethylpentane (Isooctane)', formula: '(CH₃)₃C–CH₂–CH(CH₃)₂', renderType: 'formula',
    answer: '2,2,4-trimethylpentane', altAnswers: ['isooctane'],
    chips: ['2,2,4-', '2,4,4-', 'tri', 'methyl', 'pent', 'ane'],
    stepByStepHint: ['Mạch chính 5C (pentane); đánh số từ đầu có 2 nhánh để bộ chỉ số (2,2,4) nhỏ hơn (2,4,4).'],
    coreExplanation: '2,2,4-trimethylpentane (isooctane) là chất chuẩn có chỉ số octane bằng 100 để đánh giá chất lượng xăng.'
  },

  // ======================== HÓA 11: CYCLOALKANE ========================
  {
    id: 'nom_11_cyc1', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c4', topicId: 'g11_cycloalkane', difficulty: 1,
    title: 'Cyclopropane', formula: 'C₃H₆ (vòng 3 cạnh)', renderType: 'ring', ringType: 'cyclo3',
    answer: 'cyclopropane', altAnswers: [],
    chips: ['cyclo', 'prop', 'but', 'ane', 'ene'],
    stepByStepHint: ['Vòng no 3 nguyên tử C: thêm tiền tố "cyclo" trước tên alkane 3C → cyclopropane.'],
    coreExplanation: 'Cycloalkane có công thức chung CₙH₂ₙ (n ≥ 3), tên gọi = cyclo + tên alkane tương ứng.'
  },
  {
    id: 'nom_11_cyc1b', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c4', topicId: 'g11_cycloalkane', difficulty: 1,
    title: 'Cyclobutane', formula: 'C₄H₈ (vòng 4 cạnh)', renderType: 'ring', ringType: 'cyclo4',
    answer: 'cyclobutane', altAnswers: [],
    chips: ['cyclo', 'but', 'prop', 'ane', 'ene'],
    stepByStepHint: ['Vòng vuông no gồm 4 nguyên tử C → cyclobutane.'],
    coreExplanation: 'Cyclobutane là vòng 4 cạnh no, đồng phân mạch vòng của alkene C₄H₈.'
  },
  {
    id: 'nom_11_cyc2', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c4', topicId: 'g11_cycloalkane', difficulty: 2,
    title: 'Cyclopentane', formula: 'C₅H₁₀ (vòng 5 cạnh)', renderType: 'ring', ringType: 'cyclo5',
    answer: 'cyclopentane', altAnswers: [],
    chips: ['cyclo', 'pent', 'hex', 'ane', 'ene'],
    stepByStepHint: ['Vòng no 5 cạnh (5 nguyên tử C) → cyclopentane.'],
    coreExplanation: 'Vòng 5 cạnh cyclopentane khá bền về mặt góc liên kết so với vòng 3, 4 cạnh.'
  },
  {
    id: 'nom_11_cyc3', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c4', topicId: 'g11_cycloalkane', difficulty: 2,
    title: 'Cyclohexane', formula: 'C₆H₁₂ (vòng 6 cạnh)', renderType: 'ring', ringType: 'cyclo6',
    answer: 'cyclohexane', altAnswers: [],
    chips: ['cyclo', 'hex', 'pent', 'ane', 'benzene'],
    stepByStepHint: ['Vòng 6 cạnh chỉ có liên kết đơn (khác benzene có vòng tròn π ở giữa) → cyclohexane.'],
    coreExplanation: 'Cyclohexane là vòng no 6 cạnh bền nhất (dạng ghế không sức căng góc).'
  },
  {
    id: 'nom_11_cyc4', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c4', topicId: 'g11_cycloalkane', difficulty: 3,
    title: 'Methylcyclopropane', formula: 'C₃H₅–CH₃ (vòng 3 cạnh gắn –CH₃)', renderType: 'formula',
    answer: 'methylcyclopropane', altAnswers: ['1-methylcyclopropane'],
    chips: ['methyl', 'cyclo', 'prop', 'but', 'ane'],
    stepByStepHint: ['Vòng 3 cạnh chỉ có 1 nhánh –CH₃ nên không cần ghi số 1 → methylcyclopropane.'],
    coreExplanation: 'Với vòng cycloalkane chỉ có 1 nhóm thế, vị trí nhóm thế mặc định là số 1 và được lược bỏ.'
  },
  {
    id: 'nom_11_cyc5', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c4', topicId: 'g11_cycloalkane', difficulty: 3,
    title: 'Methylcyclopentane', formula: 'C₅H₉–CH₃ (vòng 5 cạnh gắn –CH₃)', renderType: 'formula',
    answer: 'methylcyclopentane', altAnswers: ['1-methylcyclopentane'],
    chips: ['methyl', 'cyclo', 'pent', 'hex', 'ane'],
    stepByStepHint: ['Vòng 5 cạnh no (cyclopentane) gắn 1 nhánh –CH₃ → methylcyclopentane.'],
    coreExplanation: 'Methylcyclopentane (C₆H₁₂) là đồng phân cấu tạo của cyclohexane.'
  },
  {
    id: 'nom_11_cyc6', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c4', topicId: 'g11_cycloalkane', difficulty: 4,
    title: 'Methylcyclohexane', formula: 'C₆H₁₁–CH₃ (vòng 6 cạnh no gắn –CH₃)', renderType: 'formula',
    answer: 'methylcyclohexane', altAnswers: ['1-methylcyclohexane'],
    chips: ['methyl', 'cyclo', 'hex', 'ane', 'toluene'],
    stepByStepHint: ['Vòng no 6 cạnh (cyclohexane) gắn 1 nhánh –CH₃ → methylcyclohexane (không phải toluene!).'],
    coreExplanation: 'Tách hydrogen từ methylcyclohexane thu được toluene (methylbenzene).'
  },
  {
    id: 'nom_11_cyc7', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c4', topicId: 'g11_cycloalkane', difficulty: 5,
    title: '1,2-dimethylcyclohexane', formula: '1,2-(CH₃)₂C₆H₁₀ (vòng no 6 cạnh)', renderType: 'formula',
    answer: '1,2-dimethylcyclohexane', altAnswers: [],
    chips: ['1,2-', 'di', 'methyl', 'cyclo', 'hex', 'ane'],
    stepByStepHint: ['Vòng no 6 cạnh có 2 nhánh –CH₃ kề nhau → 1,2-dimethylcyclohexane (không dùng ortho-/meta-/para- cho vòng no!).'],
    coreExplanation: 'Tiền tố o-/m-/p- chỉ dùng cho vòng thơm benzene, còn vòng no cycloalkane bắt buộc dùng chỉ số 1,2-, 1,3-, 1,4-.'
  },

  // ======================== HÓA 11: ALKENE (GỒM CIS- / TRANS-) ========================
  {
    id: 'nom_11_ene0', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c4', topicId: 'g11_alkene', difficulty: 2,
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
    id: 'nom_11_ene_cis', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c4', topicId: 'g11_alkene', difficulty: 3,
    title: 'cis-but-2-ene (Đồng phân hình học cis)', formula: 'cis-CH₃–CH=CH–CH₃', renderType: 'geom', geomType: 'cis_but2ene',
    answer: 'cis-but-2-ene', altAnswers: ['(Z)-but-2-ene'],
    chips: ['cis-', 'trans-', 'but', '-1-ene', '-2-ene'],
    stepByStepHint: ['Hai nhóm –CH₃ của mạch chính nằm CÙNG MỘT PHÍA so với liên kết đôi C=C → tiền tố cis-.', 'Mạch 4C, nối đôi ở C2 → cis-but-2-ene.'],
    coreExplanation: 'Đồng phân cis- có 2 phần mạch chính nằm cùng một phía mặt phẳng chứa liên kết đôi C=C (hình dạng chữ U).',
    misconception: 'Hay nhầm "cis-" (2 phần mạch chính nằm cùng phía dạng chữ U) với "trans-" (nằm chéo khác phía qua liên kết đôi C=C dạng chữ Z).',
    misconceptions: [
      { pattern: 'trans-but-2-ene', feedback: 'Nhìn kỹ hai nhóm –CH₃: chúng nằm CÙNG MỘT PHÍA so với nối đôi C=C (dạng chữ U) → phải là "cis-but-2-ene".' },
      { pattern: 'but-2-ene', feedback: 'Thiếu tiền tố đồng phân hình học! Hình biểu diễn rõ 2 nhóm –CH₃ nằm cùng phía → "cis-but-2-ene".' },
      { pattern: 'cis-2-butene', feedback: 'Theo chuẩn IUPAC GDPT 2018, chỉ số nối đôi đặt ngay trước đuôi "-ene" → "cis-but-2-ene".' },
    ],
  },
  {
    id: 'nom_11_ene_trans', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c4', topicId: 'g11_alkene', difficulty: 3,
    title: 'trans-but-2-ene (Đồng phân hình học trans)', formula: 'trans-CH₃–CH=CH–CH₃', renderType: 'geom', geomType: 'trans_but2ene',
    answer: 'trans-but-2-ene', altAnswers: ['(E)-but-2-ene'],
    chips: ['cis-', 'trans-', 'but', '-1-ene', '-2-ene'],
    stepByStepHint: ['Hai nhóm –CH₃ của mạch chính nằm KHÁC PHÍA (chéo nhau) qua liên kết đôi C=C → tiền tố trans-.', 'Ghép thành trans-but-2-ene.'],
    coreExplanation: 'Đồng phân trans- có 2 phần mạch chính nằm đối diện chéo qua nối đôi C=C (hình chữ Z), thường bền nhiệt động hơn dạng cis-.'
  },
  {
    id: 'nom_11_ene1', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c4', topicId: 'g11_alkene', difficulty: 4,
    title: '2-methylbut-1-ene', formula: 'CH₂=C(CH₃)–CH₂–CH₃', renderType: 'graph',
    answer: '2-methylbut-1-ene', altAnswers: [],
    chips: ['2-', '3-', 'methyl', 'but', '-1-ene', '-2-ene'],
    nodes: [{ id: 1, l: 'CH₂', x: 90, y: 110, m: true, c: '1' }, { id: 2, l: 'C', x: 190, y: 110, m: true, c: '2' }, { id: 3, l: 'CH₂', x: 290, y: 110, m: true, c: '3' }, { id: 4, l: 'CH₃', x: 390, y: 110, m: true, c: '4' }, { id: 5, l: 'CH₃', x: 190, y: 42, m: false }],
    bonds: [[1, 2, 2], [2, 3, 1], [3, 4, 1], [2, 5, 1]],
    drawSpec: { C: 5, H: 10, O: 0, N: 0, doubleBonds: 1 },
    stepByStepHint: ['Mạch chính 4C chứa nối đôi, đánh số từ đầu gần nối đôi nhất (-1-ene), nhánh ở C2.'],
    coreExplanation: 'Với alkene, luôn ưu tiên đánh số nhỏ nhất cho liên kết đôi C=C trước nhánh alkyl.',
    misconception: 'Thường quên ưu tiên liên kết đôi C=C trước nhánh alkyl, hoặc chọn nhầm mạch dài nhất nhưng không chứa liên kết đôi.',
    misconceptions: [
      { pattern: '3-methylbut-3-ene', feedback: 'Ưu tiên đánh số từ đầu gần nối đôi C=C nhất! Đúng là "2-methylbut-1-ene".' },
      { pattern: '2-methylbut-3-ene', feedback: 'Đánh số nối đôi sai chiều! C=C phải mang chỉ số nhỏ nhất (số 1) → "2-methylbut-1-ene".' },
      { pattern: '3-methylbut-1-ene', feedback: 'Nhánh –CH₃ gắn vào C số 2 (ngay trên nối đôi C1=C2), không phải C3 → "2-methylbut-1-ene".' },
    ],
  },
  {
    id: 'nom_11_ene2', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c4', topicId: 'g11_alkene', difficulty: 4,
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
  {
    id: 'nom_11_ene3', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c4', topicId: 'g11_alkene', difficulty: 1,
    title: 'But-1-ene', formula: 'CH₂=CH–CH₂–CH₃', renderType: 'graph',
    answer: 'but-1-ene', altAnswers: ['1-butene'],
    chips: ['but', 'prop', '-1-ene', '-2-ene', 'ane'],
    nodes: [
      { id: 1, l: 'CH₂', x: 95, y: 95, m: true, c: '1' }, { id: 2, l: 'CH', x: 200, y: 95, m: true, c: '2' },
      { id: 3, l: 'CH₂', x: 305, y: 95, m: true, c: '3' }, { id: 4, l: 'CH₃', x: 410, y: 95, m: true, c: '4' },
    ],
    bonds: [[1, 2, 2], [2, 3, 1], [3, 4, 1]],
    drawSpec: { C: 4, H: 8, O: 0, N: 0, doubleBonds: 1 },
    stepByStepHint: ['Mạch thẳng 4 C, nối đôi ở đầu mạch (vị trí 1) → but-1-ene.'],
    coreExplanation: 'But-1-ene phản ứng cộng HBr cho sản phẩm chính là 2-bromobutane theo quy tắc Markovnikov.'
  },
  {
    id: 'nom_11_ene4', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c4', topicId: 'g11_alkene', difficulty: 2,
    title: 'Pent-1-ene', formula: 'CH₂=CH–CH₂–CH₂–CH₃', renderType: 'graph',
    answer: 'pent-1-ene', altAnswers: ['1-pentene'],
    chips: ['pent', 'but', '-1-ene', '-2-ene', 'ane'],
    nodes: [
      { id: 1, l: 'CH₂', x: 65, y: 95, m: true, c: '1' }, { id: 2, l: 'CH', x: 160, y: 95, m: true, c: '2' },
      { id: 3, l: 'CH₂', x: 255, y: 95, m: true, c: '3' }, { id: 4, l: 'CH₂', x: 350, y: 95, m: true, c: '4' },
      { id: 5, l: 'CH₃', x: 445, y: 95, m: true, c: '5' },
    ],
    bonds: [[1, 2, 2], [2, 3, 1], [3, 4, 1], [4, 5, 1]],
    drawSpec: { C: 5, H: 10, O: 0, N: 0, doubleBonds: 1 },
    stepByStepHint: ['Mạch chính 5 C (pent-), nối đôi ở C1 → pent-1-ene.'],
    coreExplanation: 'Pent-1-ene không có đồng phân hình học vì C1 liên kết với 2 nguyên tử H.'
  },
  {
    id: 'nom_11_ene5', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c4', topicId: 'g11_alkene', difficulty: 5,
    title: 'Buta-1,3-diene (Divinyl)', formula: 'CH₂=CH–CH=CH₂', renderType: 'graph',
    answer: 'buta-1,3-diene', altAnswers: ['1,3-butadiene', 'divinyl'],
    chips: ['buta', '-1,3-', 'di', 'ene', 'yne'],
    nodes: [
      { id: 1, l: 'CH₂', x: 95, y: 95, m: true, c: '1' }, { id: 2, l: 'CH', x: 200, y: 95, m: true, c: '2' },
      { id: 3, l: 'CH', x: 305, y: 95, m: true, c: '3' }, { id: 4, l: 'CH₂', x: 410, y: 95, m: true, c: '4' },
    ],
    bonds: [[1, 2, 2], [2, 3, 1], [3, 4, 2]],
    drawSpec: { C: 4, H: 6, O: 0, N: 0, doubleBonds: 2 },
    stepByStepHint: ['4 C có 2 nối đôi liên hợp ở C1 và C3: giữ nguyên chữ "a" thành buta-1,3-diene.'],
    coreExplanation: 'Buta-1,3-diene là alkadiene liên hợp quan trọng nhất, trùng hợp tạo cao su buna.'
  },

  // ======================== HÓA 11: ALKYNE ========================
  {
    id: 'nom_11_yne1', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c4', topicId: 'g11_alkyne', difficulty: 1,
    title: 'ethyne (acetylene)', formula: 'CH≡CH', renderType: 'graph',
    answer: 'ethyne', altAnswers: ['acetylene'],
    chips: ['eth', 'meth', 'yne', 'ene', 'ane'],
    nodes: [{ id: 1, l: 'CH', x: 185, y: 95, m: true, c: '1' }, { id: 2, l: 'CH', x: 325, y: 95, m: true, c: '2' }],
    bonds: [[1, 2, 3]],
    drawSpec: { C: 2, H: 2, O: 0, N: 0, tripleBonds: 1 },
    stepByStepHint: ['2 C nối ba C≡C → ethyne (tên thường: acetylene).'],
    coreExplanation: 'Ethyne cháy tỏa nhiệt rất cao (~3000 °C) dùng trong đèn xì hàn cắt kim loại.'
  },
  {
    id: 'nom_11_yne2', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c4', topicId: 'g11_alkyne', difficulty: 2,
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
    id: 'nom_11_yne3', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c4', topicId: 'g11_alkyne', difficulty: 4,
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
  {
    id: 'nom_11_yne4', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c4', topicId: 'g11_alkyne', difficulty: 1,
    title: 'Propyne (CH≡C–CH₃)', formula: 'CH≡C–CH₃', renderType: 'graph',
    answer: 'propyne', altAnswers: ['methylacetylene'],
    chips: ['prop', 'eth', 'but', 'yne', 'ene'],
    nodes: [{ id: 1, l: 'CH', x: 140, y: 95, m: true, c: '1' }, { id: 2, l: 'C', x: 255, y: 95, m: true, c: '2' }, { id: 3, l: 'CH₃', x: 370, y: 95, m: true, c: '3' }],
    bonds: [[1, 2, 3], [2, 3, 1]],
    drawSpec: { C: 3, H: 4, O: 0, N: 0, tripleBonds: 1 },
    stepByStepHint: ['3 C có 1 liên kết ba C≡C → propyne (không cần ghi số 1).'],
    coreExplanation: 'Propyne là alk-1-yne nên tạo kết tủa vàng nhạt C₃H₃Ag với dung dịch AgNO₃/NH₃.'
  },
  {
    id: 'nom_11_yne5', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c4', topicId: 'g11_alkyne', difficulty: 2,
    title: 'But-1-yne', formula: 'CH≡C–CH₂–CH₃', renderType: 'graph',
    answer: 'but-1-yne', altAnswers: ['1-butyne', 'ethylacetylene'],
    chips: ['but', 'prop', '-1-yne', '-2-yne', 'ene'],
    nodes: [
      { id: 1, l: 'CH', x: 95, y: 95, m: true, c: '1' }, { id: 2, l: 'C', x: 200, y: 95, m: true, c: '2' },
      { id: 3, l: 'CH₂', x: 305, y: 95, m: true, c: '3' }, { id: 4, l: 'CH₃', x: 410, y: 95, m: true, c: '4' },
    ],
    bonds: [[1, 2, 3], [2, 3, 1], [3, 4, 1]],
    drawSpec: { C: 4, H: 6, O: 0, N: 0, tripleBonds: 1 },
    stepByStepHint: ['Mạch 4 C, nối ba đầu mạch (C1) → but-1-yne.'],
    coreExplanation: 'Khác với but-2-yne, but-1-yne phản ứng thế nguyên tử H linh động với AgNO₃/NH₃.'
  },
  {
    id: 'nom_11_yne6', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c4', topicId: 'g11_alkyne', difficulty: 3,
    title: 'Pent-1-yne', formula: 'CH≡C–CH₂–CH₂–CH₃', renderType: 'graph',
    answer: 'pent-1-yne', altAnswers: ['1-pentyne'],
    chips: ['pent', 'but', '-1-yne', '-2-yne', 'ene'],
    nodes: [
      { id: 1, l: 'CH', x: 65, y: 95, m: true, c: '1' }, { id: 2, l: 'C', x: 160, y: 95, m: true, c: '2' },
      { id: 3, l: 'CH₂', x: 255, y: 95, m: true, c: '3' }, { id: 4, l: 'CH₂', x: 350, y: 95, m: true, c: '4' },
      { id: 5, l: 'CH₃', x: 445, y: 95, m: true, c: '5' },
    ],
    bonds: [[1, 2, 3], [2, 3, 1], [3, 4, 1], [4, 5, 1]],
    drawSpec: { C: 5, H: 8, O: 0, N: 0, tripleBonds: 1 },
    stepByStepHint: ['Mạch 5 C, nối ba ở C1 → pent-1-yne.'],
    coreExplanation: 'Pent-1-yne có H đầu mạch gắn C≡ nên tác dụng với dung dịch AgNO₃/NH₃.'
  },
  {
    id: 'nom_11_yne7', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c4', topicId: 'g11_alkyne', difficulty: 3,
    title: 'Pent-2-yne', formula: 'CH₃–C≡C–CH₂–CH₃', renderType: 'graph',
    answer: 'pent-2-yne', altAnswers: ['2-pentyne'],
    chips: ['pent', 'hex', '-2-yne', '-3-yne', '-1-yne'],
    nodes: [
      { id: 1, l: 'CH₃', x: 65, y: 95, m: true, c: '1' }, { id: 2, l: 'C', x: 160, y: 95, m: true, c: '2' },
      { id: 3, l: 'C', x: 255, y: 95, m: true, c: '3' }, { id: 4, l: 'CH₂', x: 350, y: 95, m: true, c: '4' },
      { id: 5, l: 'CH₃', x: 445, y: 95, m: true, c: '5' },
    ],
    bonds: [[1, 2, 1], [2, 3, 3], [3, 4, 1], [4, 5, 1]],
    drawSpec: { C: 5, H: 8, O: 0, N: 0, tripleBonds: 1 },
    stepByStepHint: ['Đánh số từ trái sang phải để nối ba ở vị trí 2 (nhỏ hơn 3) → pent-2-yne.'],
    coreExplanation: 'Pent-2-yne không có phản ứng thế với AgNO₃/NH₃.'
  },
  {
    id: 'nom_11_yne8', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c4', topicId: 'g11_alkyne', difficulty: 5,
    title: '3,3-dimethylbut-1-yne', formula: 'CH≡C–C(CH₃)₃', renderType: 'formula',
    answer: '3,3-dimethylbut-1-yne', altAnswers: [],
    chips: ['3,3-', '2,2-', 'di', 'methyl', 'but', '-1-yne'],
    stepByStepHint: ['Đánh số 1 từ đầu có C≡C: nối ba ở C1, hai nhánh –CH₃ cùng ở C3 → 3,3-dimethylbut-1-yne.'],
    coreExplanation: 'Luôn ưu tiên đánh số nhỏ nhất cho liên kết ba C≡C trước vị trí các nhánh methyl.'
  },

  // ======================== HÓA 11: ARENE (FULL VÒNG BENZENE · O, M, P) ========================
  {
    id: 'nom_11_ar1', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c4', topicId: 'g11_arene', difficulty: 1,
    title: 'Benzene (C₆H₆)', formula: 'C₆H₆', renderType: 'ring', ringType: 'benzene',
    answer: 'benzene', altAnswers: [],
    chips: ['benz', 'cyclohex', 'ene', 'ane'],
    stepByStepHint: ['Vòng thơm 6 cạnh có hệ liên hợp π (vòng tròn ở giữa) → benzene.'],
    coreExplanation: 'Benzene là hydrocarbon thơm đơn giản nhất, dễ thế, khó cộng, bền với chất oxi hóa.'
  },
  {
    id: 'nom_11_ar2', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c4', topicId: 'g11_arene', difficulty: 1,
    title: 'Methylbenzene (Toluene)', formula: 'C₆H₅–CH₃', renderType: 'ring', ringType: 'toluene',
    answer: 'methylbenzene', altAnswers: ['toluene'],
    chips: ['methyl', 'ethyl', 'benzene', 'phenol'],
    stepByStepHint: ['Vòng benzene gắn 1 nhóm –CH₃ → methylbenzene (tên thường: toluene).'],
    coreExplanation: 'Toluene làm mất màu dung dịch KMnO₄ khi đun nóng, giúp phân biệt với benzene.'
  },
  {
    id: 'nom_11_ar2b', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c4', topicId: 'g11_arene', difficulty: 2,
    title: 'Ethylbenzene', formula: 'C₆H₅–CH₂–CH₃', renderType: 'ring', ringType: 'ethylbenzene',
    answer: 'ethylbenzene', altAnswers: [],
    chips: ['ethyl', 'methyl', 'vinyl', 'benzene'],
    stepByStepHint: ['Vòng benzene gắn 1 gốc ethyl (–CH₂–CH₃) → ethylbenzene.'],
    coreExplanation: 'Ethylbenzene (C₈H₁₀) là đồng phân của các xylene, dùng tách H₂ sản xuất styrene.'
  },
  {
    id: 'nom_11_ar3', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c4', topicId: 'g11_arene', difficulty: 3,
    title: 'Vinylbenzene (Styrene)', formula: 'C₆H₅–CH=CH₂', renderType: 'ring', ringType: 'styrene',
    answer: 'styrene', altAnswers: ['vinylbenzene', 'phenylethene'],
    chips: ['styr', 'vinyl', 'benzene', 'ene'],
    stepByStepHint: ['Vòng benzene gắn nhóm vinyl (–CH=CH₂) → styrene (hoặc vinylbenzene).'],
    coreExplanation: 'Styrene làm mất màu nước Br₂ ngay ở nhiệt độ thường và trùng hợp tạo nhựa PS.'
  },
  {
    id: 'nom_11_ar3b', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c4', topicId: 'g11_arene', difficulty: 4,
    title: 'Isopropylbenzene (Cumene)', formula: 'C₆H₅–CH(CH₃)₂', renderType: 'ring', ringType: 'cumene',
    answer: 'isopropylbenzene', altAnswers: ['cumene', '(1-methylethyl)benzene'],
    chips: ['iso', 'propyl', 'ethyl', 'benzene', 'cumene'],
    stepByStepHint: ['Vòng benzene gắn gốc nhánh 3C isopropyl –CH(CH₃)₂ → isopropylbenzene (tên thường: cumene).'],
    coreExplanation: 'Cumene là nguyên liệu công nghiệp quan trọng để sản xuất đồng thời phenol và acetone.'
  },
  {
    id: 'nom_11_ar_ox', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c4', topicId: 'g11_arene', difficulty: 3,
    title: '1,2-dimethylbenzene (o-xylene)', formula: 'o-C₆H₄(CH₃)₂', renderType: 'ring', ringType: 'o_xylene',
    answer: '1,2-dimethylbenzene', altAnswers: ['o-xylene', 'ortho-xylene'],
    chips: ['1,2-', '1,3-', '1,4-', 'di', 'methyl', 'benzene'],
    stepByStepHint: ['2 nhánh –CH₃ nằm KỀ NHAU trên vòng benzene (vị trí 1,2 = ortho) → 1,2-dimethylbenzene (o-xylene).'],
    coreExplanation: 'Hai nhóm thế nằm kề nhau trên vòng benzene ký hiệu là 1,2- hoặc ortho- (o-).'
  },
  {
    id: 'nom_11_ar_mx', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c4', topicId: 'g11_arene', difficulty: 4,
    title: '1,3-dimethylbenzene (m-xylene)', formula: 'm-C₆H₄(CH₃)₂', renderType: 'ring', ringType: 'm_xylene',
    answer: '1,3-dimethylbenzene', altAnswers: ['m-xylene', 'meta-xylene'],
    chips: ['1,2-', '1,3-', '1,4-', 'di', 'methyl', 'benzene'],
    stepByStepHint: ['2 nhánh –CH₃ CÁCH NHAU 1 ĐỈNH trên vòng benzene (vị trí 1,3 = meta) → 1,3-dimethylbenzene (m-xylene).'],
    coreExplanation: 'Hai nhóm thế cách nhau 1 đỉnh C trên vòng benzene ký hiệu là 1,3- hoặc meta- (m-).',
    misconceptions: [
      { pattern: 'o-xylene', feedback: 'Nhầm vị trí ortho/meta! Hai nhánh –CH₃ cách nhau 1 đỉnh (vị trí 1,3) là meta- ("m-xylene" / "1,3-dimethylbenzene").' },
      { pattern: 'ortho-xylene', feedback: 'Ortho (1,2-) là 2 nhánh kề nhau; vị trí 1,3 cách 1 đỉnh là "1,3-dimethylbenzene" (m-xylene).' },
      { pattern: 'p-xylene', feedback: 'Para (1,4-) là 2 nhánh đối diện; vị trí 1,3 cách 1 đỉnh là meta- ("m-xylene" / "1,3-dimethylbenzene").' },
      { pattern: '1,2-dimethylbenzene', feedback: 'Hai nhánh cách nhau 1 đỉnh (1 và 3), không kề nhau → "1,3-dimethylbenzene".' },
      { pattern: '1,4-dimethylbenzene', feedback: 'Hai nhánh không đối diện nhau; chúng ở vị trí 1,3 → "1,3-dimethylbenzene".' },
    ],
  },
  {
    id: 'nom_11_ar4', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c4', topicId: 'g11_arene', difficulty: 3,
    title: '1,4-dimethylbenzene (p-xylene)', formula: 'p-C₆H₄(CH₃)₂', renderType: 'ring', ringType: 'p_xylene',
    answer: '1,4-dimethylbenzene', altAnswers: ['p-xylene', 'para-xylene'],
    chips: ['1,4-', '1,2-', 'di', 'methyl', 'benzene'],
    stepByStepHint: ['2 nhánh –CH₃ ĐỐI DIỆN nhau trên vòng benzene (vị trí 1,4 = para) → 1,4-dimethylbenzene (p-xylene).'],
    coreExplanation: 'Hai nhóm thế đối diện qua tâm vòng benzene ký hiệu là 1,4- hoặc para- (p-).'
  },
  {
    id: 'nom_11_ar5', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c4', topicId: 'g11_arene', difficulty: 5,
    title: 'Naphthalene (C₁₀H₈ · 2 vòng thơm ghép)', formula: 'C₁₀H₈', renderType: 'ring', ringType: 'naphthalene',
    answer: 'naphthalene', altAnswers: [],
    chips: ['naphthal', 'benz', 'ene', 'ane'],
    stepByStepHint: ['2 vòng benzene ghép chung 1 cạnh (C₁₀H₈, băng phiến) → naphthalene.'],
    coreExplanation: 'Naphthalene là chất rắn tinh thể trắng, dễ thăng hoa ở nhiệt độ thường (băng phiến).'
  },

  // ======================== HÓA 11: DẪN XUẤT HALOGEN ========================
  {
    id: 'nom_11_hal0', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c5', topicId: 'g11_halogen', difficulty: 2,
    title: 'Chloroethene (Vinyl chloride)', formula: 'CH₂=CH–Cl', renderType: 'graph',
    answer: 'chloroethene', altAnswers: ['vinyl chloride'],
    chips: ['chloro', 'vinyl ', 'eth', 'ene', 'chloride'],
    nodes: [{ id: 1, l: 'CH₂', x: 140, y: 100, m: true, c: '2' }, { id: 2, l: 'CH', x: 255, y: 100, m: true, c: '1' }, { id: 3, l: 'Cl', x: 365, y: 100, m: false }],
    bonds: [[1, 2, 2], [2, 3, 1]],
    stepByStepHint: ['Gốc CH₂=CH– là vinyl → tên gốc–chức: vinyl chloride; tên thay thế: chloroethene.'],
    coreExplanation: 'Chloroethene (vinyl chloride) là monomer trùng hợp tạo nhựa PVC.'
  },
  {
    id: 'nom_11_hal1', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c5', topicId: 'g11_halogen', difficulty: 3,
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
    id: 'nom_11_hal2', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c5', topicId: 'g11_halogen', difficulty: 4,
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
    id: 'nom_11_hal3', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c5', topicId: 'g11_halogen', difficulty: 3,
    title: 'Chlorobenzene (Phenyl chloride)', formula: 'C₆H₅–Cl', renderType: 'ring', ringType: 'chlorobenzene',
    answer: 'chlorobenzene', altAnswers: ['phenyl chloride'],
    chips: ['chloro', 'bromo', 'benzene', 'phenol'],
    stepByStepHint: ['Nguyên tử Cl gắn trực tiếp vào vòng benzene → chlorobenzene.'],
    coreExplanation: 'Liên kết C–Cl gắn trực tiếp vòng thơm rất bền nên chlorobenzene chỉ bị thủy phân ở nhiệt độ và áp suất rất cao.'
  },
  {
    id: 'nom_11_hal4', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c5', topicId: 'g11_halogen', difficulty: 1,
    title: 'Bromoethane (Ethyl bromide)', formula: 'CH₃–CH₂–Br', renderType: 'graph',
    answer: 'bromoethane', altAnswers: ['ethyl bromide'],
    chips: ['bromo', 'chloro', 'eth', 'ane', 'bromide'],
    nodes: [{ id: 1, l: 'CH₃', x: 140, y: 100, m: true, c: '2' }, { id: 2, l: 'CH₂', x: 255, y: 100, m: true, c: '1' }, { id: 3, l: 'Br', x: 365, y: 100, m: false }],
    bonds: [[1, 2, 1], [2, 3, 1]],
    stepByStepHint: ['Mạch 2 C (ethane) gắn 1 nguyên tử Br → bromoethane (ethyl bromide).'],
    coreExplanation: 'Bromoethane khi đun nóng với KOH trong ethanol tách HBr tạo khí ethylene.'
  },
  {
    id: 'nom_11_hal5', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c5', topicId: 'g11_halogen', difficulty: 2,
    title: '1-chloropropane', formula: 'Cl–CH₂–CH₂–CH₃', renderType: 'graph',
    answer: '1-chloropropane', altAnswers: ['propyl chloride'],
    chips: ['1-', '2-', 'chloro', 'prop', 'ane'],
    nodes: [
      { id: 1, l: 'Cl', x: 95, y: 100, m: false }, { id: 2, l: 'CH₂', x: 200, y: 100, m: true, c: '1' },
      { id: 3, l: 'CH₂', x: 305, y: 100, m: true, c: '2' }, { id: 4, l: 'CH₃', x: 410, y: 100, m: true, c: '3' },
    ],
    bonds: [[1, 2, 1], [2, 3, 1], [3, 4, 1]],
    stepByStepHint: ['3 C, đánh số 1 tại C đầu mạch gắn Cl → 1-chloropropane.'],
    coreExplanation: 'Từ dẫn xuất halogen 3 C trở lên phải ghi chỉ số vị trí nguyên tử halogen.'
  },
  {
    id: 'nom_11_hal6', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c5', topicId: 'g11_halogen', difficulty: 4,
    title: 'Trichloromethane (Chloroform)', formula: 'CHCl₃', renderType: 'formula',
    answer: 'trichloromethane', altAnswers: ['chloroform'],
    chips: ['tri', 'di', 'chloro', 'meth', 'ane'],
    stepByStepHint: ['Methane thế 3 nguyên tử H bằng 3 nguyên tử Cl → trichloromethane (chloroform).'],
    coreExplanation: 'Trichloromethane (CHCl₃) là chất lỏng không màu, nặng hơn nước, từng được dùng làm chất gây mê và dung môi.'
  },
  {
    id: 'nom_11_hal7', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c5', topicId: 'g11_halogen', difficulty: 5,
    title: '1,2-dibromoethane', formula: 'BrCH₂–CH₂Br', renderType: 'graph',
    answer: '1,2-dibromoethane', altAnswers: ['ethylene dibromide'],
    chips: ['1,2-', 'di', 'bromo', 'eth', 'ane'],
    nodes: [
      { id: 1, l: 'Br', x: 95, y: 100, m: false }, { id: 2, l: 'CH₂', x: 200, y: 100, m: true, c: '1' },
      { id: 3, l: 'CH₂', x: 305, y: 100, m: true, c: '2' }, { id: 4, l: 'Br', x: 410, y: 100, m: false },
    ],
    bonds: [[1, 2, 1], [2, 3, 1], [3, 4, 1]],
    stepByStepHint: ['2 nguyên tử Br ở hai nguyên tử C cạnh nhau của ethane → 1,2-dibromoethane.'],
    coreExplanation: '1,2-dibromoethane là sản phẩm cộng Br₂ vào ethylene (phản ứng làm mất màu nước bromine).'
  },

  // ======================== HÓA 11: ALCOHOL (ISO-, TERT-, ALLYL, BENZYL) ========================
  {
    id: 'nom_11_alc1', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c5', topicId: 'g11_alcohol', difficulty: 2,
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
    id: 'nom_11_alc1b', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c5', topicId: 'g11_alcohol', difficulty: 3,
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
    id: 'nom_11_alc2', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c5', topicId: 'g11_alcohol', difficulty: 4,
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
    coreExplanation: 'Alcohol bậc III (tert-butyl alcohol) không bị oxi hóa êm dịu bởi CuO đun nóng.',
    misconceptions: [
      { pattern: '2-methylpropan-1-ol', feedback: 'Nhóm –OH gắn vào nguyên tử C ở giữa (C số 2, bậc III), không phải C đầu mạch → "2-methylpropan-2-ol".' },
      { pattern: 'butan-2-ol', feedback: 'Chọn sai mạch chính! Mạch thẳng dài nhất chứa C mang –OH chỉ có 3 C (với 1 nhánh –CH₃ ở C2) → "2-methylpropan-2-ol".' },
      { pattern: 'methylpropan-2-ol', feedback: 'Cần ghi rõ chỉ số vị trí nhánh ở C2 → "2-methylpropan-2-ol".' },
    ],
  },
  {
    id: 'nom_11_alc2b', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c5', topicId: 'g11_alcohol', difficulty: 5,
    title: 'prop-2-en-1-ol (Allyl alcohol)', formula: 'CH₂=CH–CH₂–OH', renderType: 'graph',
    answer: 'prop-2-en-1-ol', altAnswers: ['allyl alcohol'],
    chips: ['prop', '-2-en', '-1-ol', '-1-en', 'allyl '],
    nodes: [{ id: 1, l: 'CH₂', x: 95, y: 105, m: true, c: '3' }, { id: 2, l: 'CH', x: 195, y: 105, m: true, c: '2' }, { id: 3, l: 'CH₂', x: 295, y: 105, m: true, c: '1' }, { id: 4, l: 'OH', x: 395, y: 105, m: false }],
    bonds: [[1, 2, 2], [2, 3, 1], [3, 4, 1]],
    drawSpec: { C: 3, H: 6, O: 1, N: 0, doubleBonds: 1 },
    stepByStepHint: ['Ưu tiên đánh số 1 từ C gắn –OH (hơn nối đôi!) → nối đôi ở C2 → prop-2-en-1-ol (allyl alcohol).'],
    coreExplanation: 'Gốc CH₂=CH–CH₂– gọi là gốc allyl; nhóm chức –OH được ưu tiên đánh số nhỏ hơn liên kết đôi C=C.',
    misconception: 'Hay đánh số 1 từ phía liên kết đôi C=C thành "prop-1-en-3-ol"; thực tế nhóm chức –OH được ưu tiên chỉ số nhỏ hơn nối đôi C=C.',
    misconceptions: [
      { pattern: 'prop-1-en-3-ol', feedback: 'Sai chiều đánh số! Nhóm chức –OH được ưu tiên chỉ số nhỏ nhất (số 1) hơn nối đôi C=C → "prop-2-en-1-ol".' },
      { pattern: 'prop-1-en-1-ol', feedback: 'Nhóm –OH ở C1 còn nối đôi nằm ở C2–C3 → "prop-2-en-1-ol".' },
    ],
  },
  {
    id: 'nom_11_alc_bz', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c5', topicId: 'g11_alcohol', difficulty: 4,
    title: 'Benzyl alcohol (Phenylmethanol)', formula: 'C₆H₅–CH₂–OH', renderType: 'ring', ringType: 'benzyl_alcohol',
    answer: 'benzyl alcohol', altAnswers: ['phenylmethanol'],
    chips: ['benzyl ', 'phenyl', 'methanol', 'alcohol', 'phenol'],
    stepByStepHint: ['Có cầu nối –CH₂– giữa vòng benzene và –OH nên là gốc BENZYL (C₆H₅–CH₂–), KHÔNG phải phenol!'],
    coreExplanation: 'Benzyl alcohol (phenylmethanol) là alcohol thơm nên phản ứng với Na nhưng KHÔNG phản ứng với dung dịch NaOH.',
    misconception: 'Hay nhầm gốc benzyl (C₆H₅–CH₂–, có cầu CH₂) với phenyl (C₆H₅–, gắn trực tiếp) nên gọi nhầm sang phenol hoặc phenyl alcohol.',
    misconceptions: [
      { pattern: 'phenol', feedback: 'Cẩn thận bẫy! Có cầu nối –CH₂– giữa vòng benzene và –OH nên là "benzyl alcohol", không phải phenol.' },
      { pattern: 'phenyl alcohol', feedback: 'C₆H₅–CH₂– là gốc benzyl (có cầu –CH₂–), không phải gốc phenyl → gọi đúng là "benzyl alcohol" (phenylmethanol).' },
    ],
  },
  {
    id: 'nom_11_alc3', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c5', topicId: 'g11_alcohol', difficulty: 3,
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
  {
    id: 'nom_11_alc4', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c5', topicId: 'g11_alcohol', difficulty: 1,
    title: 'Butan-1-ol', formula: 'CH₃–CH₂–CH₂–CH₂–OH', renderType: 'graph',
    answer: 'butan-1-ol', altAnswers: ['butyl alcohol'],
    chips: ['butan', 'propan', '-1-ol', '-2-ol', 'al'],
    nodes: [
      { id: 1, l: 'CH₃', x: 65, y: 100, m: true, c: '4' }, { id: 2, l: 'CH₂', x: 160, y: 100, m: true, c: '3' },
      { id: 3, l: 'CH₂', x: 255, y: 100, m: true, c: '2' }, { id: 4, l: 'CH₂', x: 350, y: 100, m: true, c: '1' },
      { id: 5, l: 'OH', x: 445, y: 100, m: false },
    ],
    bonds: [[1, 2, 1], [2, 3, 1], [3, 4, 1], [4, 5, 1]],
    drawSpec: { C: 4, H: 10, O: 1, N: 0 },
    stepByStepHint: ['Mạch thẳng 4 C, nhóm –OH ở C đầu mạch (số 1) → butan-1-ol.'],
    coreExplanation: 'Butan-1-ol là alcohol bậc I, oxi hóa bởi CuO đun nóng tạo butanal.'
  },
  {
    id: 'nom_11_alc5', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c5', topicId: 'g11_alcohol', difficulty: 2,
    title: 'Butan-2-ol', formula: 'CH₃–CH(OH)–CH₂–CH₃', renderType: 'graph',
    answer: 'butan-2-ol', altAnswers: ['sec-butyl alcohol'],
    chips: ['butan', 'propan', '-2-ol', '-1-ol', 'al'],
    nodes: [
      { id: 1, l: 'CH₃', x: 95, y: 115, m: true, c: '1' }, { id: 2, l: 'CH', x: 195, y: 115, m: true, c: '2' },
      { id: 3, l: 'CH₂', x: 295, y: 115, m: true, c: '3' }, { id: 4, l: 'CH₃', x: 395, y: 115, m: true, c: '4' },
      { id: 5, l: 'OH', x: 195, y: 45, m: false },
    ],
    bonds: [[1, 2, 1], [2, 3, 1], [3, 4, 1], [2, 5, 1]],
    drawSpec: { C: 4, H: 10, O: 1, N: 0 },
    stepByStepHint: ['Mạch thẳng 4 C, đánh số từ trái để –OH ở C2 → butan-2-ol.'],
    coreExplanation: 'Đun nóng butan-2-ol với H₂SO₄ đặc ở 170 °C cho sản phẩm chính là but-2-ene theo quy tắc Zaitsev.'
  },
  {
    id: 'nom_11_alc6', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c5', topicId: 'g11_alcohol', difficulty: 5,
    title: 'Ethane-1,2-diol (Ethylene glycol)', formula: 'HO–CH₂–CH₂–OH', renderType: 'graph',
    answer: 'ethane-1,2-diol', altAnswers: ['ethylene glycol'],
    chips: ['ethane', '-1,2-', 'di', 'ol', 'tri'],
    nodes: [
      { id: 1, l: 'OH', x: 95, y: 100, m: false }, { id: 2, l: 'CH₂', x: 200, y: 100, m: true, c: '1' },
      { id: 3, l: 'CH₂', x: 305, y: 100, m: true, c: '2' }, { id: 4, l: 'OH', x: 410, y: 100, m: false },
    ],
    bonds: [[1, 2, 1], [2, 3, 1], [3, 4, 1]],
    drawSpec: { C: 2, H: 6, O: 2, N: 0 },
    stepByStepHint: ['Giữ nguyên chữ "e" của ethane trước "diol" → ethane-1,2-diol (ethylene glycol).'],
    coreExplanation: 'Ethylene glycol hòa tan Cu(OH)₂ tạo phức xanh lam và là chất chống đông trong két nước ô tô.'
  },

  // ======================== HÓA 11: PHENOL ========================
  {
    id: 'nom_11_ph1', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c5', topicId: 'g11_phenol', difficulty: 1,
    title: 'Phenol (C₆H₅OH)', formula: 'C₆H₅OH', renderType: 'ring', ringType: 'phenol',
    answer: 'phenol', altAnswers: ['benzenol'],
    chips: ['phen', 'benz', 'ol', 'ene'],
    stepByStepHint: ['Nhóm –OH gắn TRỰC TIẾP vào nguyên tử C của vòng benzene → phenol.'],
    coreExplanation: 'Phenol có tính acid yếu (tan trong NaOH, không đổi màu quỳ) và tạo kết tủa trắng với nước Br₂.'
  },
  {
    id: 'nom_11_ph2', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c5', topicId: 'g11_phenol', difficulty: 2,
    title: '2-methylphenol (o-cresol)', formula: '2-CH₃–C₆H₄–OH', renderType: 'formula',
    answer: '2-methylphenol', altAnswers: ['o-cresol', 'ortho-cresol'],
    chips: ['2-', '3-', 'methyl', 'phenol', 'cresol'],
    stepByStepHint: ['C gắn –OH luôn là vị trí số 1; nhóm –CH₃ kề bên ở C2 → 2-methylphenol (o-cresol).'],
    coreExplanation: 'Trong dẫn xuất của phenol, nguyên tử C mang nhóm –OH luôn được đánh số 1.'
  },
  {
    id: 'nom_11_ph3', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c5', topicId: 'g11_phenol', difficulty: 2,
    title: '3-methylphenol (m-cresol)', formula: '3-CH₃–C₆H₄–OH', renderType: 'formula',
    answer: '3-methylphenol', altAnswers: ['m-cresol', 'meta-cresol'],
    chips: ['3-', '2-', 'methyl', 'phenol', 'benzene'],
    stepByStepHint: ['C gắn –OH là số 1, nhánh –CH₃ cách 1 đỉnh (vị trí 3) → 3-methylphenol (m-cresol).'],
    coreExplanation: 'Các đồng phân cresol (CH₃C₆H₄OH) đều tan trong dung dịch NaOH tạo muối phenolate.'
  },
  {
    id: 'nom_11_ph4', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c5', topicId: 'g11_phenol', difficulty: 3,
    title: '4-methylphenol (p-cresol)', formula: '4-CH₃–C₆H₄–OH', renderType: 'formula',
    answer: '4-methylphenol', altAnswers: ['p-cresol', 'para-cresol'],
    chips: ['4-', '2-', 'methyl', 'phenol', 'alcohol'],
    stepByStepHint: ['Nhánh –CH₃ đối diện với nhóm –OH (vị trí 4) → 4-methylphenol (p-cresol).'],
    coreExplanation: '4-methylphenol phản ứng với nước bromine thế vào các vị trí 2, 6 còn trống.'
  },
  {
    id: 'nom_11_ph5', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c5', topicId: 'g11_phenol', difficulty: 3,
    title: '2-nitrophenol', formula: '2-O₂N–C₆H₄–OH', renderType: 'formula',
    answer: '2-nitrophenol', altAnswers: ['o-nitrophenol'],
    chips: ['2-', '4-', 'nitro', 'phenol', 'benzene'],
    stepByStepHint: ['C gắn –OH là số 1, nhóm –NO₂ ở vị trí kề bên (số 2) → 2-nitrophenol.'],
    coreExplanation: 'Nhóm –NO₂ hút electron làm tính acid của nitrophenol mạnh hơn phenol.'
  },
  {
    id: 'nom_11_ph6', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c5', topicId: 'g11_phenol', difficulty: 4,
    title: '4-nitrophenol', formula: '4-O₂N–C₆H₄–OH', renderType: 'formula',
    answer: '4-nitrophenol', altAnswers: ['p-nitrophenol'],
    chips: ['4-', '3-', 'nitro', 'phenol', 'aniline'],
    stepByStepHint: ['Nhóm –NO₂ nằm đối diện nhóm –OH (vị trí 4) → 4-nitrophenol.'],
    coreExplanation: '4-nitrophenol thường dùng làm chất chỉ thị acid–base và trung gian tổng hợp dược phẩm.'
  },
  {
    id: 'nom_11_ph7', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c5', topicId: 'g11_phenol', difficulty: 4,
    title: '2,4,6-tribromophenol', formula: '2,4,6-Br₃C₆H₂OH', renderType: 'formula',
    answer: '2,4,6-tribromophenol', altAnswers: [],
    chips: ['2,4,6-', 'tri', 'bromo', 'phenol', 'benzene'],
    stepByStepHint: ['3 nguyên tử Br thế vào 3 vị trí ortho (2,6) và para (4) so với –OH → 2,4,6-tribromophenol.'],
    coreExplanation: '2,4,6-tribromophenol là kết tủa trắng xuất hiện ngay khi nhỏ nước bromine vào dung dịch phenol.'
  },
  {
    id: 'nom_11_ph8', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c5', topicId: 'g11_phenol', difficulty: 5,
    title: '2,4,6-trinitrophenol (Picric acid)', formula: '2,4,6-(O₂N)₃C₆H₂OH', renderType: 'formula',
    answer: '2,4,6-trinitrophenol', altAnswers: ['picric acid'],
    chips: ['2,4,6-', 'tri', 'nitro', 'phenol', 'toluene'],
    stepByStepHint: ['Sản phẩm thế 3 nhóm –NO₂ của phenol với HNO₃ đặc/H₂SO₄ đặc → 2,4,6-trinitrophenol (picric acid).'],
    coreExplanation: '2,4,6-trinitrophenol (picric acid) là tinh thể màu vàng có tính acid khá mạnh và dễ nổ.'
  },

  // ======================== HÓA 11: ALDEHYDE ========================
  {
    id: 'nom_11_ald1', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c6', topicId: 'g11_aldehyde', difficulty: 1,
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
    id: 'nom_11_ald2', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c6', topicId: 'g11_aldehyde', difficulty: 1,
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
    id: 'nom_11_ald3', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c6', topicId: 'g11_aldehyde', difficulty: 4,
    title: '3-methylbutanal', formula: 'CH₃–CH(CH₃)–CH₂–CHO', renderType: 'graph',
    answer: '3-methylbutanal', altAnswers: ['isovaleraldehyde'],
    chips: ['2-', '3-', 'methyl', 'butan', 'al', 'one'],
    nodes: [{ id: 1, l: 'CH₃', x: 85, y: 110, m: true, c: '4' }, { id: 2, l: 'CH', x: 185, y: 110, m: true, c: '3' }, { id: 3, l: 'CH₂', x: 285, y: 110, m: true, c: '2' }, { id: 4, l: 'CHO', x: 385, y: 110, m: true, c: '1' }, { id: 5, l: 'CH₃', x: 185, y: 42, m: false }],
    bonds: [[1, 2, 1], [2, 3, 1], [3, 4, 1], [2, 5, 1]],
    stepByStepHint: ['Đánh số 1 từ C của nhóm –CHO; mạch chính 4C, nhánh –CH₃ ở C3.'],
    coreExplanation: 'Nhóm –CHO luôn ở vị trí số 1 nên không cần ghi chỉ số 1 trước đuôi -al.'
  },
  {
    id: 'nom_11_ald4', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c6', topicId: 'g11_aldehyde', difficulty: 3,
    title: 'Benzaldehyde (C₆H₅–CHO)', formula: 'C₆H₅–CHO', renderType: 'ring', ringType: 'benzaldehyde',
    answer: 'benzaldehyde', altAnswers: ['benzenecarbaldehyde'],
    chips: ['benz', 'acet', 'aldehyde', 'oic acid'],
    stepByStepHint: ['Nhóm –CHO gắn trực tiếp vào vòng benzene → benzaldehyde.'],
    coreExplanation: 'Benzaldehyde là aldehyde thơm đơn giản nhất, có mùi thơm đặc trưng của hạt hạnh nhân.'
  },
  {
    id: 'nom_11_ald5', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c6', topicId: 'g11_aldehyde', difficulty: 2,
    title: 'Propanal (Propionaldehyde)', formula: 'CH₃–CH₂–CHO', renderType: 'graph',
    answer: 'propanal', altAnswers: ['propionaldehyde'],
    chips: ['propan', 'butan', 'ethan', 'al', 'ol'],
    nodes: [{ id: 1, l: 'CH₃', x: 115, y: 105, m: true, c: '3' }, { id: 2, l: 'CH₂', x: 230, y: 105, m: true, c: '2' }, { id: 3, l: 'CHO', x: 350, y: 105, m: true, c: '1' }],
    bonds: [[1, 2, 1], [2, 3, 1]],
    drawSpec: { C: 3, H: 6, O: 1, N: 0, doubleBonds: 1 },
    stepByStepHint: ['Tổng 3 C (kể cả C của nhóm –CHO) → propanal.'],
    coreExplanation: 'Propanal (CH₃CH₂CHO) là đồng phân khác nhóm chức của propanone (CH₃COCH₃).'
  },
  {
    id: 'nom_11_ald6', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c6', topicId: 'g11_aldehyde', difficulty: 2,
    title: 'Butanal (Butyraldehyde)', formula: 'CH₃–CH₂–CH₂–CHO', renderType: 'graph',
    answer: 'butanal', altAnswers: ['butyraldehyde'],
    chips: ['butan', 'propan', 'pentan', 'al', 'one'],
    nodes: [
      { id: 1, l: 'CH₃', x: 80, y: 105, m: true, c: '4' }, { id: 2, l: 'CH₂', x: 185, y: 105, m: true, c: '3' },
      { id: 3, l: 'CH₂', x: 290, y: 105, m: true, c: '2' }, { id: 4, l: 'CHO', x: 400, y: 105, m: true, c: '1' },
    ],
    bonds: [[1, 2, 1], [2, 3, 1], [3, 4, 1]],
    drawSpec: { C: 4, H: 8, O: 1, N: 0, doubleBonds: 1 },
    stepByStepHint: ['Mạch thẳng 4 C có nhóm –CHO ở đầu mạch → butanal.'],
    coreExplanation: 'Butanal bị khử bởi NaBH₄ hoặc LiAlH₄ tạo alcohol bậc I tương ứng là butan-1-ol.'
  },
  {
    id: 'nom_11_ald7', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c6', topicId: 'g11_aldehyde', difficulty: 3,
    title: '2-methylpropanal (Isobutyraldehyde)', formula: 'CH₃–CH(CH₃)–CHO', renderType: 'graph',
    answer: '2-methylpropanal', altAnswers: ['isobutyraldehyde'],
    chips: ['2-', '3-', 'methyl', 'propan', 'al'],
    nodes: [
      { id: 1, l: 'CH₃', x: 115, y: 115, m: true, c: '3' }, { id: 2, l: 'CH', x: 230, y: 115, m: true, c: '2' },
      { id: 3, l: 'CHO', x: 350, y: 115, m: true, c: '1' }, { id: 4, l: 'CH₃', x: 230, y: 42, m: false },
    ],
    bonds: [[1, 2, 1], [2, 3, 1], [2, 4, 1]],
    drawSpec: { C: 4, H: 8, O: 1, N: 0, doubleBonds: 1 },
    stepByStepHint: ['C nhóm –CHO là số 1 → mạch chính 3 C (propanal), nhánh –CH₃ ở C2 → 2-methylpropanal.'],
    coreExplanation: '2-methylpropanal là đồng phân mạch nhánh duy nhất của butanal.'
  },
  {
    id: 'nom_11_ald8', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c6', topicId: 'g11_aldehyde', difficulty: 5,
    title: 'Propenal (Acrolein)', formula: 'CH₂=CH–CHO', renderType: 'graph',
    answer: 'propenal', altAnswers: ['acrolein', 'prop-2-enal'],
    chips: ['propen', 'propan', 'al', 'ol', 'ene'],
    nodes: [{ id: 1, l: 'CH₂', x: 115, y: 105, m: true, c: '3' }, { id: 2, l: 'CH', x: 230, y: 105, m: true, c: '2' }, { id: 3, l: 'CHO', x: 350, y: 105, m: true, c: '1' }],
    bonds: [[1, 2, 2], [2, 3, 1]],
    drawSpec: { C: 3, H: 4, O: 1, N: 0, doubleBonds: 2 },
    stepByStepHint: ['Aldehyde không no 3 C có 1 nối đôi C=C → propenal (tên thường: acrolein).'],
    coreExplanation: 'Acrolein sinh ra khi đun cháy dầu mỡ (do glycerol mất nước), có mùi khét đặc trưng.'
  },

  // ======================== HÓA 11: KETONE ========================
  {
    id: 'nom_11_ket1', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c6', topicId: 'g11_ketone', difficulty: 1,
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
    id: 'nom_11_ket2', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c6', topicId: 'g11_ketone', difficulty: 3,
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
  {
    id: 'nom_11_ket3', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c6', topicId: 'g11_ketone', difficulty: 2,
    title: 'Butanone (Ethyl methyl ketone)', formula: 'CH₃–CO–CH₂–CH₃', renderType: 'graph',
    answer: 'butanone', altAnswers: ['butan-2-one', 'ethyl methyl ketone'],
    chips: ['butan', 'propan', 'one', '-2-one', 'al'],
    nodes: [
      { id: 1, l: 'CH₃', x: 95, y: 115, m: true, c: '1' }, { id: 2, l: 'C', x: 200, y: 115, m: true, c: '2' },
      { id: 3, l: 'CH₂', x: 305, y: 115, m: true, c: '3' }, { id: 4, l: 'CH₃', x: 410, y: 115, m: true, c: '4' },
      { id: 5, l: 'O', x: 200, y: 45, m: false },
    ],
    bonds: [[1, 2, 1], [2, 3, 1], [3, 4, 1], [2, 5, 2]],
    drawSpec: { C: 4, H: 8, O: 1, N: 0, doubleBonds: 1 },
    stepByStepHint: ['Mạch 4 C, nhóm C=O chỉ có thể nằm ở C2 → butanone (hoặc butan-2-one).'],
    coreExplanation: 'Butanone là ketone 4 C duy nhất, cũng tạo kết tủa iodoform CHI₃ vì có nhóm CH₃–CO–.'
  },
  {
    id: 'nom_11_ket4', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c6', topicId: 'g11_ketone', difficulty: 3,
    title: 'Pentan-3-one (Diethyl ketone)', formula: 'CH₃–CH₂–CO–CH₂–CH₃', renderType: 'graph',
    answer: 'pentan-3-one', altAnswers: ['diethyl ketone'],
    chips: ['pentan', 'butan', '-3-one', '-2-one', 'one'],
    nodes: [
      { id: 1, l: 'CH₃', x: 65, y: 115, m: true, c: '1' }, { id: 2, l: 'CH₂', x: 160, y: 115, m: true, c: '2' },
      { id: 3, l: 'C', x: 255, y: 115, m: true, c: '3' }, { id: 4, l: 'CH₂', x: 350, y: 115, m: true, c: '4' },
      { id: 5, l: 'CH₃', x: 445, y: 115, m: true, c: '5' }, { id: 6, l: 'O', x: 255, y: 45, m: false },
    ],
    bonds: [[1, 2, 1], [2, 3, 1], [3, 4, 1], [4, 5, 1], [3, 6, 2]],
    drawSpec: { C: 5, H: 10, O: 1, N: 0, doubleBonds: 1 },
    stepByStepHint: ['Mạch 5 C đối xứng, nhóm C=O ở C chính giữa (C3) → pentan-3-one.'],
    coreExplanation: 'Khác với pentan-2-one, pentan-3-one KHÔNG có nhóm CH₃CO– nên không tạo kết tủa vàng iodoform.'
  },
  {
    id: 'nom_11_ket5', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c6', topicId: 'g11_ketone', difficulty: 4,
    title: '3-methylbutan-2-one', formula: 'CH₃–CO–CH(CH₃)–CH₃', renderType: 'graph',
    answer: '3-methylbutan-2-one', altAnswers: ['isopropyl methyl ketone'],
    chips: ['3-', '2-', 'methyl', 'butan', '-2-one', '-3-one'],
    nodes: [
      { id: 1, l: 'CH₃', x: 95, y: 115, m: true, c: '1' }, { id: 2, l: 'C', x: 195, y: 115, m: true, c: '2' },
      { id: 3, l: 'CH', x: 295, y: 115, m: true, c: '3' }, { id: 4, l: 'CH₃', x: 395, y: 115, m: true, c: '4' },
      { id: 5, l: 'O', x: 195, y: 45, m: false }, { id: 6, l: 'CH₃', x: 295, y: 45, m: false },
    ],
    bonds: [[1, 2, 1], [2, 3, 1], [3, 4, 1], [2, 5, 2], [3, 6, 1]],
    drawSpec: { C: 5, H: 10, O: 1, N: 0, doubleBonds: 1 },
    stepByStepHint: ['Ưu tiên đánh số từ đầu gần C=O (vị trí 2), nhánh –CH₃ ở C3 → 3-methylbutan-2-one.'],
    coreExplanation: 'Nhóm chức –CO– luôn được ưu tiên chỉ số nhỏ hơn nhánh alkyl.'
  },
  {
    id: 'nom_11_ket6', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c6', topicId: 'g11_ketone', difficulty: 4,
    title: 'Hexan-2-one', formula: 'CH₃–CO–[CH₂]₃–CH₃', renderType: 'formula',
    answer: 'hexan-2-one', altAnswers: ['butyl methyl ketone'],
    chips: ['hexan', 'pentan', '-2-one', '-5-one', 'one'],
    stepByStepHint: ['Mạch 6 C, đánh số từ đầu gần C=O → vị trí 2 → hexan-2-one.'],
    coreExplanation: 'Hexan-2-one là ketone mạch thẳng 6 C, không tham gia phản ứng tráng bạc với thuốc thử Tollens.'
  },
  {
    id: 'nom_11_ket7', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c6', topicId: 'g11_ketone', difficulty: 4,
    title: 'Hexan-3-one', formula: 'CH₃–CH₂–CO–CH₂–CH₂–CH₃', renderType: 'formula',
    answer: 'hexan-3-one', altAnswers: ['ethyl propyl ketone'],
    chips: ['hexan', 'pentan', '-3-one', '-4-one', 'al'],
    stepByStepHint: ['Mạch 6 C, đánh số từ trái để C=O ở vị trí 3 (nhỏ hơn 4) → hexan-3-one.'],
    coreExplanation: 'Khử hexan-3-one bằng NaBH₄ thu được alcohol bậc II tương ứng là hexan-3-ol.'
  },
  {
    id: 'nom_11_ket8', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c6', topicId: 'g11_ketone', difficulty: 5,
    title: 'Acetophenone (1-phenylethanone)', formula: 'C₆H₅–CO–CH₃', renderType: 'formula',
    answer: 'acetophenone', altAnswers: ['1-phenylethanone', 'phenylethanone', 'methyl phenyl ketone'],
    chips: ['aceto', 'phen', 'one', 'benz', 'aldehyde'],
    stepByStepHint: ['Ketone thơm đơn giản nhất gồm vòng benzene gắn với nhóm –CO–CH₃ → acetophenone (1-phenylethanone).'],
    coreExplanation: 'Acetophenone có nhóm CH₃–CO– nên vẫn cho phản ứng tạo kết tủa vàng iodoform.'
  },

  // ======================== HÓA 11: CARBOXYLIC ACID ========================
  {
    id: 'nom_11_ac1', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c6', topicId: 'g11_acid', difficulty: 1,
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
    id: 'nom_11_ac2', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c6', topicId: 'g11_acid', difficulty: 3,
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
    id: 'nom_11_ac3', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c6', topicId: 'g11_acid', difficulty: 3,
    title: 'Benzoic acid (C₆H₅–COOH)', formula: 'C₆H₅–COOH', renderType: 'ring', ringType: 'benzoic_acid',
    answer: 'benzoic acid', altAnswers: ['benzenecarboxylic acid'],
    chips: ['benzo', 'acet', 'ic ', 'acid', 'aldehyde'],
    stepByStepHint: ['Nhóm –COOH gắn trực tiếp vào vòng benzene → benzoic acid.'],
    coreExplanation: 'Benzoic acid và muối sodium benzoate được dùng làm chất bảo quản thực phẩm.'
  },
  {
    id: 'nom_11_ac4', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c6', topicId: 'g11_acid', difficulty: 2,
    title: 'Propanoic acid (Propionic acid)', formula: 'CH₃–CH₂–COOH', renderType: 'graph',
    answer: 'propanoic acid', altAnswers: ['propionic acid'],
    chips: ['propan', 'ethan', 'butan', 'oic ', 'acid'],
    nodes: [{ id: 1, l: 'CH₃', x: 115, y: 105, m: true, c: '3' }, { id: 2, l: 'CH₂', x: 230, y: 105, m: true, c: '2' }, { id: 3, l: 'COOH', x: 355, y: 105, m: true, c: '1' }],
    bonds: [[1, 2, 1], [2, 3, 1]],
    drawSpec: { C: 3, H: 6, O: 2, N: 0, doubleBonds: 1 },
    stepByStepHint: ['Tổng 3 C (tính cả C của nhóm –COOH) → propanoic acid.'],
    coreExplanation: 'Propanoic acid là carboxylic acid no, đơn chức, mạch hở có công thức C₂H₅COOH.'
  },
  {
    id: 'nom_11_ac5', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c6', topicId: 'g11_acid', difficulty: 2,
    title: 'Butanoic acid (Butyric acid)', formula: 'CH₃–CH₂–CH₂–COOH', renderType: 'graph',
    answer: 'butanoic acid', altAnswers: ['butyric acid'],
    chips: ['butan', 'propan', 'oic ', 'acid', 'al'],
    nodes: [
      { id: 1, l: 'CH₃', x: 80, y: 105, m: true, c: '4' }, { id: 2, l: 'CH₂', x: 185, y: 105, m: true, c: '3' },
      { id: 3, l: 'CH₂', x: 290, y: 105, m: true, c: '2' }, { id: 4, l: 'COOH', x: 405, y: 105, m: true, c: '1' },
    ],
    bonds: [[1, 2, 1], [2, 3, 1], [3, 4, 1]],
    drawSpec: { C: 4, H: 8, O: 2, N: 0, doubleBonds: 1 },
    stepByStepHint: ['Mạch thẳng 4 C có nhóm –COOH ở đầu → butanoic acid (butyric acid).'],
    coreExplanation: 'Butanoic acid tạo ra mùi bơ ôi, nhưng ester của nó với ethanol (ethyl butyrate) lại có mùi dứa chín.'
  },
  {
    id: 'nom_11_ac6', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c6', topicId: 'g11_acid', difficulty: 4,
    title: 'Propenoic acid (Acrylic acid)', formula: 'CH₂=CH–COOH', renderType: 'graph',
    answer: 'propenoic acid', altAnswers: ['acrylic acid', 'prop-2-enoic acid'],
    chips: ['propen', 'propan', 'oic ', 'acid', 'al'],
    nodes: [{ id: 1, l: 'CH₂', x: 115, y: 105, m: true, c: '3' }, { id: 2, l: 'CH', x: 230, y: 105, m: true, c: '2' }, { id: 3, l: 'COOH', x: 355, y: 105, m: true, c: '1' }],
    bonds: [[1, 2, 2], [2, 3, 1]],
    drawSpec: { C: 3, H: 4, O: 2, N: 0, doubleBonds: 2 },
    stepByStepHint: ['3 C có 1 nối đôi C=C và nhóm –COOH → propenoic acid (tên thường: acrylic acid).'],
    coreExplanation: 'Acrylic acid làm mất màu nước bromine và là acid tạo nên các ester acrylate quan trọng.'
  },
  {
    id: 'nom_11_ac7', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c6', topicId: 'g11_acid', difficulty: 4,
    title: '2-methylpropenoic acid (Methacrylic acid)', formula: 'CH₂=C(CH₃)–COOH', renderType: 'graph',
    answer: '2-methylpropenoic acid', altAnswers: ['methacrylic acid'],
    chips: ['2-', 'methyl', 'propen', 'oic ', 'acid'],
    nodes: [
      { id: 1, l: 'CH₂', x: 115, y: 115, m: true, c: '3' }, { id: 2, l: 'C', x: 230, y: 115, m: true, c: '2' },
      { id: 3, l: 'COOH', x: 355, y: 115, m: true, c: '1' }, { id: 4, l: 'CH₃', x: 230, y: 42, m: false },
    ],
    bonds: [[1, 2, 2], [2, 3, 1], [2, 4, 1]],
    stepByStepHint: ['Mạch chính 3 C chứa nối đôi và –COOH, nhánh –CH₃ ở C2 → 2-methylpropenoic acid (methacrylic acid).'],
    coreExplanation: 'Ester của methacrylic acid với methanol là methyl methacrylate, monomer sản xuất thủy tinh hữu cơ PMMA.'
  },
  {
    id: 'nom_11_ac8', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c6', topicId: 'g11_acid', difficulty: 5,
    title: 'Ethanedioic acid (Oxalic acid)', formula: 'HOOC–COOH', renderType: 'formula',
    answer: 'ethanedioic acid', altAnswers: ['oxalic acid'],
    chips: ['ethane', 'di', 'oic ', 'acid', 'methane'],
    stepByStepHint: ['2 C đều là nhóm –COOH: giữ nguyên "e" của ethane trước "dioic" → ethanedioic acid (oxalic acid).'],
    coreExplanation: 'Oxalic acid là carboxylic acid hai chức đơn giản nhất, có nhiều trong khế chua và lá me đất.'
  },

  // ======================== HÓA 12: ESTER (FULL VINYL, PHENYL, BENZYL, ISOAMYL) ========================
  {
    id: 'nom_12_est1', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c1', topicId: 'g12_ester', difficulty: 1,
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
    id: 'nom_12_est2', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c1', topicId: 'g12_ester', difficulty: 2,
    title: 'CH₃CH₂COOCH₃ (Methyl propanoate)', formula: 'C₂H₅COOCH₃', renderType: 'graph',
    answer: 'methyl propanoate', altAnswers: ['methyl propionate'],
    chips: ['methyl ', 'ethyl ', 'propan', 'ethan', 'oate'],
    nodes: [{ id: 1, l: 'CH₃', x: 65, y: 115, m: true, c: '3' }, { id: 2, l: 'CH₂', x: 155, y: 115, m: true, c: '2' }, { id: 3, l: 'C', x: 245, y: 115, m: true, c: '1' }, { id: 4, l: 'O', x: 245, y: 45, m: false }, { id: 5, l: 'O', x: 340, y: 115, m: false }, { id: 6, l: 'CH₃', x: 435, y: 115, m: false }],
    bonds: [[1, 2, 1], [2, 3, 1], [3, 4, 2], [3, 5, 1], [5, 6, 1]],
    drawSpec: { C: 4, H: 8, O: 2, N: 0, doubleBonds: 1 },
    stepByStepHint: ['Đọc gốc gắn O (methyl) trước, phần acid 3C (propanoate) sau.'],
    coreExplanation: 'Luôn đọc gốc hydrocarbon của alcohol lên trước gốc acid đuôi -oate.',
    misconceptions: [
      { pattern: 'ethyl ethanoate', feedback: 'Cắt nhầm nhóm –COO–! Phần acid C₂H₅COO– có 3 C (propanoate), gốc gắn O là –CH₃ (methyl) → "methyl propanoate".' },
      { pattern: 'propanoate methyl', feedback: 'Đảo ngược thứ tự ester! Đọc gốc gắn O (methyl) lên trước gốc acid (propanoate) → "methyl propanoate".' },
    ],
  },
  {
    id: 'nom_12_est3', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c1', topicId: 'g12_ester', difficulty: 3,
    title: 'CH₂=CH–COOCH₃ (Methyl propenoate)', formula: 'CH₂=CHCOOCH₃', renderType: 'graph',
    answer: 'methyl propenoate', altAnswers: ['methyl acrylate'],
    chips: ['methyl ', 'vinyl ', 'propen', 'ethan', 'oate'],
    nodes: [{ id: 1, l: 'CH₂', x: 65, y: 115, m: true, c: '3' }, { id: 2, l: 'CH', x: 155, y: 115, m: true, c: '2' }, { id: 3, l: 'C', x: 245, y: 115, m: true, c: '1' }, { id: 4, l: 'O', x: 245, y: 45, m: false }, { id: 5, l: 'O', x: 340, y: 115, m: false }, { id: 6, l: 'CH₃', x: 435, y: 115, m: false }],
    bonds: [[1, 2, 2], [2, 3, 1], [3, 4, 2], [3, 5, 1], [5, 6, 1]],
    stepByStepHint: ['Gốc alcohol –CH₃ (methyl) + gốc acid 3C có nối đôi (propenoate / acrylate).'],
    coreExplanation: 'Ester không no có liên kết đôi C=C dễ tham gia phản ứng trùng hợp.'
  },
  {
    id: 'nom_12_est4', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c1', topicId: 'g12_ester', difficulty: 3,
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
    id: 'nom_12_est5', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c1', topicId: 'g12_ester', difficulty: 4,
    title: 'Isoamyl acetate (Mùi chuối chín)', formula: 'CH₃COO–CH₂CH₂CH(CH₃)₂', renderType: 'formula',
    answer: 'isoamyl acetate', altAnswers: ['3-methylbutyl ethanoate', '3-methylbutyl acetate', 'isopentyl acetate'],
    chips: ['iso', 'amyl ', 'ethyl ', 'acetate', 'propanoate'],
    stepByStepHint: ['Gốc 5C có nhánh iso ở cuối –CH₂CH₂CH(CH₃)₂ gọi là isoamyl (hay 3-methylbutyl).', 'Ghép với gốc acetate → isoamyl acetate (mùi chuối chín).'],
    coreExplanation: 'Isoamyl acetate (CH₃COOCH₂CH₂CH(CH₃)₂) là ester kinh điển tạo hương thơm chuối chín trong công nghiệp thực phẩm.'
  },
  {
    id: 'nom_12_est6', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c1', topicId: 'g12_ester', difficulty: 5,
    title: 'Phenyl acetate (CH₃COOC₆H₅)', formula: 'CH₃COO–C₆H₅', renderType: 'ring', ringType: 'phenyl_acetate',
    answer: 'phenyl acetate', altAnswers: ['phenyl ethanoate'],
    chips: ['phenyl ', 'benzyl ', 'acetate', 'benzoate'],
    stepByStepHint: ['Vòng benzene gắn TRỰC TIẾP vào nguyên tử O cầu nối → gốc PHENYL (không phải benzyl!).'],
    coreExplanation: 'Phenyl acetate là ester của phenol nên phản ứng với NaOH theo tỉ lệ 1:2 tạo 2 muối (CH₃COONa, C₆H₅ONa) và H₂O.',
    misconception: 'Thường nhầm vòng benzene gắn trực tiếp nguyên tử O là gốc benzyl; nhớ phân biệt: phenyl (–C₆H₅) không có –CH₂–, còn benzyl (–CH₂–C₆H₅) có cầu –CH₂–.',
    misconceptions: [
      { pattern: 'benzyl acetate', feedback: 'Vòng benzene gắn TRỰC TIẾP vào nguyên tử O (không có cầu –CH₂–) là gốc phenyl → "phenyl acetate".' },
      { pattern: 'benzyl ethanoate', feedback: 'Không có cầu –CH₂– giữa O và vòng benzene nên không phải benzyl → "phenyl acetate" (phenyl ethanoate).' },
    ],
  },
  {
    id: 'nom_12_est7', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c1', topicId: 'g12_ester', difficulty: 4,
    title: 'Benzyl acetate (Mùi hoa nhài)', formula: 'CH₃COO–CH₂–C₆H₅', renderType: 'ring', ringType: 'benzyl_acetate',
    answer: 'benzyl acetate', altAnswers: ['benzyl ethanoate'],
    chips: ['benzyl ', 'phenyl ', 'acetate', 'benzoate'],
    stepByStepHint: ['Có cầu nối –CH₂– giữa O và vòng benzene → gốc BENZYL → benzyl acetate.'],
    coreExplanation: 'Benzyl acetate (CH₃COOCH₂C₆H₅) là ester của benzyl alcohol, có mùi hoa nhài đặc trưng và chỉ phản ứng với NaOH tỉ lệ 1:1.'
  },
  {
    id: 'nom_12_est8', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c1', topicId: 'g12_ester', difficulty: 1,
    title: 'HCOOC₂H₅ (Ethyl methanoate)', formula: 'HCOOC₂H₅', renderType: 'graph',
    answer: 'ethyl methanoate', altAnswers: ['ethyl formate'],
    chips: ['ethyl ', 'methyl ', 'methanoate', 'ethanoate'],
    nodes: [{ id: 1, l: 'H', x: 75, y: 110, m: false }, { id: 2, l: 'C', x: 165, y: 110, m: true, c: '1' }, { id: 3, l: 'O', x: 165, y: 42, m: false }, { id: 4, l: 'O', x: 255, y: 110, m: false }, { id: 5, l: 'CH₂', x: 345, y: 110, m: false }, { id: 6, l: 'CH₃', x: 435, y: 110, m: false }],
    bonds: [[1, 2, 1], [2, 3, 2], [2, 4, 1], [4, 5, 1], [5, 6, 1]],
    drawSpec: { C: 3, H: 6, O: 2, N: 0, doubleBonds: 1 },
    stepByStepHint: ['Gốc gắn O là –C₂H₅ (ethyl) + phần acid HCOO– (1 C: methanoate) → ethyl methanoate.'],
    coreExplanation: 'Ethyl methanoate có phản ứng tráng bạc tương tự aldehyde do còn nhóm chức H–COO–.'
  },
  {
    id: 'nom_12_est9', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c1', topicId: 'g12_ester', difficulty: 5,
    title: 'Methyl methacrylate', formula: 'CH₂=C(CH₃)COOCH₃', renderType: 'formula',
    answer: 'methyl methacrylate', altAnswers: ['methyl 2-methylpropenoate'],
    chips: ['methyl ', 'ethyl ', 'meth', 'acrylate', 'acetate'],
    stepByStepHint: ['Gốc gắn O là –CH₃ (methyl) + gốc acid methacrylic → methyl methacrylate.'],
    coreExplanation: 'Trùng hợp methyl methacrylate tạo poly(methyl methacrylate) (thủy tinh hữu cơ PMMA).'
  },

  // ======================== HÓA 12: CHẤT BÉO ========================
  {
    id: 'nom_12_lip1', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c1', topicId: 'g12_lipid', difficulty: 1,
    title: '(C₁₅H₃₁COO)₃C₃H₅ (Tripalmitin)', formula: '(C₁₅H₃₁COO)₃C₃H₅', renderType: 'formula',
    answer: 'tripalmitin', altAnswers: ['glyceryl tripalmitate'],
    chips: ['tri', 'palmit', 'stear', 'ole', 'in'],
    stepByStepHint: ['Gốc acid béo no C₁₅H₃₁COO– là palmitic acid → chất béo là tripalmitin.'],
    coreExplanation: 'Tripalmitin là chất béo no (rắn ở điều kiện thường), có nhiều trong mỡ động vật.'
  },
  {
    id: 'nom_12_lip2', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c1', topicId: 'g12_lipid', difficulty: 1,
    title: '(C₁₇H₃₅COO)₃C₃H₅ (Tristearin)', formula: '(C₁₇H₃₅COO)₃C₃H₅', renderType: 'formula',
    answer: 'tristearin', altAnswers: ['glyceryl tristearate'],
    chips: ['tri', 'stear', 'ole', 'linole', 'in'],
    stepByStepHint: ['Gốc acid béo no C₁₇H₃₅COO– là stearic acid → tristearin.'],
    coreExplanation: 'Tristearin (M = 890) là chất béo no ở trạng thái rắn.'
  },
  {
    id: 'nom_12_lip3', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c1', topicId: 'g12_lipid', difficulty: 2,
    title: '(C₁₇H₃₃COO)₃C₃H₅ (Triolein)', formula: '(C₁₇H₃₃COO)₃C₃H₅', renderType: 'formula',
    answer: 'triolein', altAnswers: ['glyceryl trioleate'],
    chips: ['tri', 'ole', 'stear', 'palmit', 'in'],
    stepByStepHint: ['Gốc không no C₁₇H₃₃COO– (1 nối đôi C=C) là oleic acid → triolein.'],
    coreExplanation: 'Triolein ở trạng thái lỏng (dầu thực vật), cộng H₂ (Ni, t°) chuyển thành tristearin rắn.'
  },
  {
    id: 'nom_12_lip4', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c1', topicId: 'g12_lipid', difficulty: 3,
    title: '(C₁₇H₃₁COO)₃C₃H₅ (Trilinolein)', formula: '(C₁₇H₃₁COO)₃C₃H₅', renderType: 'formula',
    answer: 'trilinolein', altAnswers: ['glyceryl trilinoleate'],
    chips: ['tri', 'linole', 'ole', 'stear', 'in'],
    stepByStepHint: ['Gốc không no C₁₇H₃₁COO– (2 nối đôi C=C, acid béo omega-6) là linoleic acid → trilinolein.'],
    coreExplanation: 'Trilinolein có tổng cộng 6 liên kết đôi C=C ở các gốc hydrocarbon nên là chất béo lỏng (dầu thực vật).'
  },
  {
    id: 'nom_12_lip5', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c1', topicId: 'g12_lipid', difficulty: 2,
    title: 'Sodium palmitate (Muối xà phòng)', formula: 'C₁₅H₃₁COONa', renderType: 'formula',
    answer: 'sodium palmitate', altAnswers: [],
    chips: ['sodium ', 'potassium ', 'palmit', 'stear', 'ate'],
    stepByStepHint: ['Muối Na của palmitic acid (C₁₅H₃₁COOH) → sodium palmitate.'],
    coreExplanation: 'Sodium palmitate là thành phần chính của xà phòng bánh tạo từ phản ứng xà phòng hóa tripalmitin.'
  },
  {
    id: 'nom_12_lip6', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c1', topicId: 'g12_lipid', difficulty: 3,
    title: 'Sodium stearate (Muối xà phòng)', formula: 'C₁₇H₃₅COONa', renderType: 'formula',
    answer: 'sodium stearate', altAnswers: [],
    chips: ['sodium ', 'stear', 'ole', 'palmit', 'ate'],
    stepByStepHint: ['Muối Na của stearic acid (C₁₇H₃₅COOH) → sodium stearate.'],
    coreExplanation: 'Trong cấu tạo sodium stearate, đầu –COONa ưa nước và đuôi C₁₇H₃₅– kị nước (ưa dầu mỡ).'
  },
  {
    id: 'nom_12_lip7', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c1', topicId: 'g12_lipid', difficulty: 4,
    title: 'Potassium oleate (Xà phòng lỏng)', formula: 'C₁₇H₃₃COOK', renderType: 'formula',
    answer: 'potassium oleate', altAnswers: [],
    chips: ['potassium ', 'sodium ', 'ole', 'stear', 'ate'],
    stepByStepHint: ['Muối K của oleic acid (C₁₇H₃₃COOH) → potassium oleate.'],
    coreExplanation: 'Xà phòng chứa muối potassium (K⁺) thường mềm và dễ tan hơn muối sodium (dùng làm sữa tắm, xà phòng lỏng).'
  },
  {
    id: 'nom_12_lip8', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c1', topicId: 'g12_lipid', difficulty: 5,
    title: '(C₁₇H₂₉COO)₃C₃H₅ (Trilinolenin · Omega-3)', formula: '(C₁₇H₂₉COO)₃C₃H₅', renderType: 'formula',
    answer: 'trilinolenin', altAnswers: ['glyceryl trilinolenate'],
    chips: ['tri', 'linolen', 'linole', 'ole', 'in'],
    stepByStepHint: ['Gốc C₁₇H₂₉COO– có 3 liên kết đôi C=C (linolenic acid, omega-3) → trilinolenin.'],
    coreExplanation: 'Trilinolenin chứa 9 liên kết đôi C=C ở các gốc hydrocarbon (chất béo không no thiết yếu).'
  },

  // ======================== HÓA 12: CARBOHYDRATE (VẼ VÒNG HAWORTH NHƯ SGK) ========================
  {
    id: 'nom_12_cb1', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c2', topicId: 'g12_carb', difficulty: 2,
    title: 'α-glucose (Vòng 6 cạnh · OH ở C1 hướng xuống)', formula: 'C₆H₁₂O₆ (α-glucose)', renderType: 'haworth', haworthType: 'alpha_glucose',
    answer: 'alpha-glucose', altAnswers: ['α-glucose', 'glucose'],
    chips: ['alpha-', 'beta-', 'glucose', 'fructose'],
    stepByStepHint: ['Vòng 6 cạnh pyranose (5C + 1O), nhóm –OH hemiacetal ở C1 hướng XUỐNG → α-glucose.'],
    coreExplanation: 'Trong dung dịch, glucose tồn tại chủ yếu ở dạng vòng 6 cạnh α và β (nhóm –OH ở C1 hướng xuống là α, hướng lên là β).'
  },
  {
    id: 'nom_12_cb2', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c2', topicId: 'g12_carb', difficulty: 2,
    title: 'β-glucose (Vòng 6 cạnh · OH ở C1 hướng lên)', formula: 'C₆H₁₂O₆ (β-glucose)', renderType: 'haworth', haworthType: 'beta_glucose',
    answer: 'beta-glucose', altAnswers: ['β-glucose', 'glucose'],
    chips: ['alpha-', 'beta-', 'glucose', 'fructose'],
    stepByStepHint: ['Vòng 6 cạnh pyranose, nhóm –OH ở C1 hướng LÊN (cùng phía với –CH₂OH) → β-glucose.'],
    coreExplanation: 'Các đơn vị β-glucose liên kết β-1,4-glycoside tạo nên mạch sợi cellulose bền chắc.'
  },
  {
    id: 'nom_12_cb3', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c2', topicId: 'g12_carb', difficulty: 3,
    title: 'β-fructose (Vòng 5 cạnh · Furanose)', formula: 'C₆H₁₂O₆ (β-fructose)', renderType: 'haworth', haworthType: 'beta_fructose',
    answer: 'beta-fructose', altAnswers: ['β-fructose', 'fructose'],
    chips: ['alpha-', 'beta-', 'fructose', 'glucose'],
    stepByStepHint: ['Vòng 5 cạnh furanose (4C + 1O), nhóm –OH ở C2 hướng LÊN → β-fructose.'],
    coreExplanation: 'Fructose có nhiều trong mật ong, vị ngọt sắc hơn glucose và saccharose.'
  },
  {
    id: 'nom_12_cb4', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c2', topicId: 'g12_carb', difficulty: 3,
    title: 'Saccharose (α-glucose + β-fructose)', formula: 'C₁₂H₂₂O₁₁ (Saccharose)', renderType: 'haworth', haworthType: 'saccharose',
    answer: 'saccharose', altAnswers: ['sucrose'],
    chips: ['sacchar', 'malt', 'gluc', 'ose'],
    stepByStepHint: ['Disaccharide ghép từ 1 vòng 6 cạnh (α-glucose) và 1 vòng 5 cạnh (β-fructose) qua cầu α-1,2-glycoside.'],
    coreExplanation: 'Saccharose không còn nhóm –OH hemiacetal tự do nên không mở vòng và không có phản ứng tráng bạc.'
  },
  {
    id: 'nom_12_cb5', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c2', topicId: 'g12_carb', difficulty: 1,
    title: 'Maltose (Đường mạch nha)', formula: 'C₁₂H₂₂O₁₁ (2 gốc α-glucose)', renderType: 'formula',
    answer: 'maltose', altAnswers: [],
    chips: ['malt', 'sacchar', 'gluc', 'fruct', 'ose'],
    stepByStepHint: ['Disaccharide cấu tạo từ 2 đơn vị α-glucose nối qua liên kết α-1,4-glycoside → maltose.'],
    coreExplanation: 'Maltose còn 1 nhóm –OH hemiacetal tự do nên có thể mở vòng và tham gia phản ứng tráng bạc.'
  },
  {
    id: 'nom_12_cb6', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c2', topicId: 'g12_carb', difficulty: 4,
    title: 'Amylose (Thành phần tinh bột mạch không nhánh)', formula: '(C₆H₁₀O₅)ₙ (liên kết α-1,4-glycoside)', renderType: 'formula',
    answer: 'amylose', altAnswers: ['starch'],
    chips: ['amyl', 'cellul', 'pectin', 'ose'],
    stepByStepHint: ['Polysaccharide mạch xoắn không nhánh cấu tạo từ các gốc α-glucose nối α-1,4-glycoside → amylose.'],
    coreExplanation: 'Amylose xoắn lò xo hấp phụ phân tử I₂ tạo hợp chất màu xanh tím đặc trưng.'
  },
  {
    id: 'nom_12_cb7', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c2', topicId: 'g12_carb', difficulty: 4,
    title: 'Cellulose (Mạch sợi thực vật)', formula: '[C₆H₇O₂(OH)₃]ₙ (β-1,4-glycoside)', renderType: 'formula',
    answer: 'cellulose', altAnswers: [],
    chips: ['cellul', 'amyl', 'malt', 'ose'],
    stepByStepHint: ['Polysaccharide mạch thẳng không phân nhánh gồm các gốc β-glucose nối β-1,4-glycoside → cellulose.'],
    coreExplanation: 'Mỗi mắt xích glucose trong cellulose có 3 nhóm –OH tự do, tạo tơ sợi bền chắc và tan trong nước Schweizer.'
  },
  {
    id: 'nom_12_cb8', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c2', topicId: 'g12_carb', difficulty: 5,
    title: 'Amylopectin (Tinh bột phân nhánh)', formula: '(C₆H₁₀O₅)ₙ (α-1,4 và α-1,6-glycoside)', renderType: 'formula',
    answer: 'amylopectin', altAnswers: [],
    chips: ['amyl', 'o', 'pectin', 'ose', 'cellul'],
    stepByStepHint: ['Thành phần tinh bột có mạch PHÂN NHÁNH nhờ thêm liên kết α-1,6-glycoside → amylopectin.'],
    coreExplanation: 'Gạo nếp dẻo hơn gạo tẻ vì chứa hàm lượng amylopectin rất cao (khoảng 95–98%).'
  },

  // ======================== HÓA 12: AMINE ========================
  {
    id: 'nom_12_am1', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c3', topicId: 'g12_amine', difficulty: 1,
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
    id: 'nom_12_am1b', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c3', topicId: 'g12_amine', difficulty: 3,
    title: 'CH₃–CH(NH₂)–CH₃ (Propan-2-amine / Isopropylamine)', formula: '(CH₃)₂CH–NH₂', renderType: 'graph',
    answer: 'propan-2-amine', altAnswers: ['isopropylamine'],
    chips: ['propan', 'butan', '-1-', '-2-', 'amine'],
    nodes: [{ id: 1, l: 'CH₃', x: 135, y: 115, m: true, c: '1' }, { id: 2, l: 'CH', x: 255, y: 115, m: true, c: '2' }, { id: 3, l: 'CH₃', x: 375, y: 115, m: true, c: '3' }, { id: 4, l: 'NH₂', x: 255, y: 42, m: false }],
    bonds: [[1, 2, 1], [2, 3, 1], [2, 4, 1]],
    drawSpec: { C: 3, H: 9, O: 0, N: 1 },
    stepByStepHint: ['Mạch chính 3C, nhóm –NH₂ ở C2 → propan-2-amine (tên gốc–chức: isopropylamine).'],
    coreExplanation: 'Lưu ý: đây vẫn là AMINE BẬC I (vì N chỉ liên kết với 1 nguyên tử C).',
    misconceptions: [
      { pattern: 'propan-1-amine', feedback: 'Nhóm –NH₂ gắn ở C giữa mạch (vị trí 2), không phải C đầu mạch → "propan-2-amine".' },
      { pattern: 'N-methylethanamine', feedback: 'Đây là amine bậc I (nhóm –NH₂ ở C2 mạch 3 C), không phải amine bậc II → "propan-2-amine".' },
    ],
  },
  {
    id: 'nom_12_am2', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c3', topicId: 'g12_amine', difficulty: 4,
    title: 'CH₃–NH–CH₃ (N-methylmethanamine)', formula: '(CH₃)₂NH', renderType: 'graph',
    answer: 'N-methylmethanamine', altAnswers: ['dimethylamine'],
    chips: ['N-', 'methyl', 'methan', 'ethan', 'amine'],
    nodes: [{ id: 1, l: 'CH₃', x: 135, y: 100, m: false }, { id: 2, l: 'NH', x: 255, y: 100, m: false }, { id: 3, l: 'CH₃', x: 375, y: 100, m: true, c: '1' }],
    bonds: [[1, 2, 1], [2, 3, 1]],
    drawSpec: { C: 2, H: 7, O: 0, N: 1 },
    stepByStepHint: ['Mạch chính 1C (methanamine), nhánh –CH₃ gắn trên N ghi là N-methyl.'],
    coreExplanation: 'Amine bậc II có nhóm thế gắn trực tiếp trên nguyên tử N được ký hiệu vị trí bằng N-.',
    misconception: 'Hay quên tiền tố vị trí "N-" khi nhóm methyl gắn trên nguyên tử N của amine bậc II, dẫn tới nhầm với amine bậc I đánh số trên mạch C.',
    misconceptions: [
      { pattern: 'methylmethanamine', feedback: 'Thiếu ký hiệu vị trí "N-"! Nhánh –CH₃ gắn trên nguyên tử N nên phải ghi rõ "N-methylmethanamine".' },
      { pattern: 'ethanamine', feedback: 'Đây là amine bậc II có cầu –NH– giữa 2 nhóm –CH₃, không phải mạch thẳng 2 C → "N-methylmethanamine" (dimethylamine).' },
    ],
  },
  {
    id: 'nom_12_am2b', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c3', topicId: 'g12_amine', difficulty: 4,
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
    id: 'nom_12_am3', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c3', topicId: 'g12_amine', difficulty: 2,
    title: 'C₆H₅NH₂ (Aniline / Benzenamine)', formula: 'C₆H₅NH₂', renderType: 'ring', ringType: 'aniline',
    answer: 'benzenamine', altAnswers: ['aniline', 'phenylamine'],
    chips: ['benzen', 'phenyl', 'methan', 'amine', 'amide'],
    stepByStepHint: ['Vòng benzene gắn trực tiếp nhóm –NH₂ → benzenamine (tên thường: aniline).'],
    coreExplanation: 'Aniline có tính base rất yếu (không đổi màu quỳ tím) và tạo kết tủa trắng với nước Br₂.'
  },
  {
    id: 'nom_12_am4', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c3', topicId: 'g12_amine', difficulty: 1,
    title: 'CH₃NH₂ (Methanamine / Methylamine)', formula: 'CH₃NH₂', renderType: 'graph',
    answer: 'methanamine', altAnswers: ['methylamine'],
    chips: ['methan', 'ethan', 'methyl', 'amine', 'amide'],
    nodes: [{ id: 1, l: 'CH₃', x: 185, y: 100, m: true, c: '1' }, { id: 2, l: 'NH₂', x: 325, y: 100, m: false }],
    bonds: [[1, 2, 1]],
    drawSpec: { C: 1, H: 5, O: 0, N: 1 },
    stepByStepHint: ['Amine đơn giản nhất có 1 C → methanamine (methylamine).'],
    coreExplanation: 'Methanamine là chất khí mùi khai, tan nhiều trong nước và làm quỳ tím hóa xanh.'
  },
  {
    id: 'nom_12_am5', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c3', topicId: 'g12_amine', difficulty: 2,
    title: 'CH₃CH₂CH₂NH₂ (Propan-1-amine)', formula: 'CH₃CH₂CH₂NH₂', renderType: 'graph',
    answer: 'propan-1-amine', altAnswers: ['propylamine'],
    chips: ['propan', 'butan', '-1-', '-2-', 'amine'],
    nodes: [
      { id: 1, l: 'CH₃', x: 95, y: 100, m: true, c: '3' }, { id: 2, l: 'CH₂', x: 200, y: 100, m: true, c: '2' },
      { id: 3, l: 'CH₂', x: 305, y: 100, m: true, c: '1' }, { id: 4, l: 'NH₂', x: 410, y: 100, m: false },
    ],
    bonds: [[1, 2, 1], [2, 3, 1], [3, 4, 1]],
    drawSpec: { C: 3, H: 9, O: 0, N: 1 },
    stepByStepHint: ['Mạch thẳng 3 C, nhóm –NH₂ gắn ở C đầu mạch (số 1) → propan-1-amine.'],
    coreExplanation: 'Propan-1-amine và propan-2-amine là đồng phân vị trí nhóm chức (đều là amine bậc I).'
  },
  {
    id: 'nom_12_am6', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c3', topicId: 'g12_amine', difficulty: 5,
    title: 'CH₃–NH–CH₂–CH₃ (N-methylethanamine)', formula: 'CH₃–NH–C₂H₅', renderType: 'graph',
    answer: 'N-methylethanamine', altAnswers: ['ethylmethylamine'],
    chips: ['N-', 'methyl', 'ethan', 'ethyl', 'amine'],
    nodes: [
      { id: 1, l: 'CH₃', x: 95, y: 100, m: false }, { id: 2, l: 'NH', x: 200, y: 100, m: false },
      { id: 3, l: 'CH₂', x: 305, y: 100, m: true, c: '1' }, { id: 4, l: 'CH₃', x: 410, y: 100, m: true, c: '2' },
    ],
    bonds: [[1, 2, 1], [2, 3, 1], [3, 4, 1]],
    drawSpec: { C: 3, H: 9, O: 0, N: 1 },
    stepByStepHint: ['Chọn mạch dài hơn làm mạch chính: 2 C (ethanamine); nhánh –CH₃ trên N ghi là N-methyl → N-methylethanamine.'],
    coreExplanation: 'Với amine bậc II bất đối xứng, mạch carbon dài hơn được chọn làm mạch chính.'
  },

  // ======================== HÓA 12: AMINO ACID & PEPTIDE ========================
  {
    id: 'nom_12_aa1', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c3', topicId: 'g12_amino', difficulty: 1,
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
    id: 'nom_12_aa2', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c3', topicId: 'g12_amino', difficulty: 2,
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
    id: 'nom_12_aa2b', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c3', topicId: 'g12_amino', difficulty: 3,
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
    id: 'nom_12_aa3', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c3', topicId: 'g12_amino', difficulty: 4,
    title: 'Glutamic acid (2-aminopentanedioic acid)', formula: 'HOOC–(CH₂)₂–CH(NH₂)–COOH', renderType: 'graph',
    answer: '2-aminopentanedioic acid', altAnswers: ['glutamic acid'],
    chips: ['2-', 'amino', 'pentane', 'di', 'oic ', 'acid'],
    nodes: [{ id: 1, l: 'HOOC', x: 65, y: 115, m: true, c: '5' }, { id: 2, l: 'CH₂', x: 160, y: 115, m: true, c: '4' }, { id: 3, l: 'CH₂', x: 255, y: 115, m: true, c: '3' }, { id: 4, l: 'CH', x: 345, y: 115, m: true, c: '2' }, { id: 5, l: 'COOH', x: 440, y: 115, m: true, c: '1' }, { id: 6, l: 'NH₂', x: 345, y: 42, m: false }],
    bonds: [[1, 2, 1], [2, 3, 1], [3, 4, 1], [4, 5, 1], [4, 6, 1]],
    stepByStepHint: ['Mạch 5C có 2 nhóm –COOH (pentanedioic acid), nhóm –NH₂ ở C2.'],
    coreExplanation: 'Glutamic acid làm quỳ tím hóa đỏ; muối monosodium glutamate là bột ngọt (mì chính).',
    misconceptions: [
      { pattern: '2-aminopentandioic acid', feedback: 'Giữ nguyên chữ "e" ở cuối "pentane" trước "dioic" → viết đúng là "2-aminopentanedioic acid".' },
      { pattern: '2-aminopentanoic acid', feedback: 'Phân tử có tới 2 nhóm –COOH nên phải dùng "-dioic acid" → "2-aminopentanedioic acid".' },
    ],
  },
  {
    id: 'nom_12_aa4', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c3', topicId: 'g12_amino', difficulty: 4,
    title: 'Lysine (2,6-diaminohexanoic acid)', formula: 'H₂N–(CH₂)₄–CH(NH₂)–COOH', renderType: 'formula',
    answer: '2,6-diaminohexanoic acid', altAnswers: ['lysine'],
    chips: ['2,6-', 'di', 'amino', 'hexan', 'oic ', 'acid'],
    stepByStepHint: ['Mạch 6C (hexanoic acid) có 2 nhóm –NH₂ ở C2 và C6 → 2,6-diaminohexanoic acid (lysine).'],
    coreExplanation: 'Lysine (M = 146) có 2 nhóm –NH₂ và 1 nhóm –COOH nên làm quỳ tím hóa xanh.'
  },
  {
    id: 'nom_12_aa5', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c3', topicId: 'g12_amino', difficulty: 3,
    title: 'Aspartic acid (2-aminobutanedioic acid)', formula: 'HOOC–CH₂–CH(NH₂)–COOH', renderType: 'formula',
    answer: '2-aminobutanedioic acid', altAnswers: ['aspartic acid'],
    chips: ['2-', 'amino', 'butane', 'di', 'oic ', 'acid'],
    stepByStepHint: ['Mạch 4 C có 2 nhóm –COOH (butanedioic acid) và 1 nhóm –NH₂ ở C2 → 2-aminobutanedioic acid.'],
    coreExplanation: 'Aspartic acid (M = 133) có 2 nhóm –COOH và 1 nhóm –NH₂ nên dung dịch làm quỳ tím hóa đỏ.'
  },
  {
    id: 'nom_12_aa6', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c3', topicId: 'g12_amino', difficulty: 5,
    title: 'Phenylalanine (2-amino-3-phenylpropanoic acid)', formula: 'C₆H₅–CH₂–CH(NH₂)–COOH', renderType: 'formula',
    answer: '2-amino-3-phenylpropanoic acid', altAnswers: ['phenylalanine'],
    chips: ['2-amino-', '3-phenyl', 'propan', 'oic ', 'acid'],
    stepByStepHint: ['Mạch chính 3 C (propanoic acid), nhóm –NH₂ ở C2 và vòng phenyl –C₆H₅ ở C3 → 2-amino-3-phenylpropanoic acid.'],
    coreExplanation: 'Phenylalanine (M = 165) là α-amino acid thiết yếu có chứa vòng thơm benzene.'
  },
  {
    id: 'nom_12_pep1', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c3', topicId: 'g12_amino', difficulty: 3,
    title: 'Dipeptide Gly-Ala (H₂N–CH₂–CO–NH–CH(CH₃)–COOH)', formula: 'Gly-Ala', renderType: 'formula',
    answer: 'glycylalanine', altAnswers: ['gly-ala'],
    chips: ['glycyl', 'alanyl', 'alanine', 'glycine'],
    stepByStepHint: ['Đầu N là Gly (đổi đuôi -ine → -yl thành glycyl), đầu C giữ nguyên tên alanine → glycylalanine (Gly-Ala).'],
    coreExplanation: 'Peptide được gọi tên từ đầu N sang đầu C: các gốc amino acid đầu đổi đuôi -ine thành -yl, gốc cuối giữ nguyên.'
  },
  {
    id: 'nom_12_pep2', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c3', topicId: 'g12_amino', difficulty: 5,
    title: 'Dipeptide Ala-Gly (H₂N–CH(CH₃)–CO–NH–CH₂–COOH)', formula: 'Ala-Gly', renderType: 'formula',
    answer: 'alanylglycine', altAnswers: ['ala-gly'],
    chips: ['alanyl', 'glycyl', 'glycine', 'alanine'],
    stepByStepHint: ['Đầu N là Ala (alanyl), đầu C là Gly (giữ nguyên glycine) → alanylglycine (Ala-Gly), khác với Gly-Ala!'],
    coreExplanation: 'Ala-Gly và Gly-Ala là hai đồng phân cấu tạo khác nhau vì thứ tự đầu N và đầu C bị đảo ngược.'
  },

  // ======================== HÓA 12: POLYMER ========================
  {
    id: 'nom_12_pol1', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c4', topicId: 'g12_polymer', difficulty: 1,
    title: '(–CH₂–CH₂–)ₙ (PE)', formula: '(–CH₂–CH₂–)ₙ', renderType: 'formula',
    answer: 'polyethylene', altAnswers: ['pe', 'polyethene'],
    chips: ['poly', 'ethylene', 'propylene', 'styrene'],
    stepByStepHint: ['Monomer là ethylene (1 từ) → ghép poly + ethylene → polyethylene.'],
    coreExplanation: 'PE là chất dẻo nhiệt dẻo mềm dẻo, cách điện, dùng làm màng bọc và túi nilon.'
  },
  {
    id: 'nom_12_pol2', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c4', topicId: 'g12_polymer', difficulty: 2,
    title: '(–CH₂–CHCl–)ₙ (PVC)', formula: '(–CH₂–CHCl–)ₙ', renderType: 'formula',
    answer: 'poly(vinyl chloride)', altAnswers: ['pvc'],
    chips: ['poly', '(vinyl ', 'chloride)', 'ethylene'],
    stepByStepHint: ['Monomer vinyl chloride gồm 2 từ nên đặt trong ngoặc đơn → poly(vinyl chloride).'],
    coreExplanation: 'PVC cứng, bền cơ học, dùng làm ống dẫn nước và vỏ dây điện.',
    misconceptions: [
      { pattern: 'polyvinyl chloride', feedback: 'Monomer "vinyl chloride" gồm 2 từ nên BẮT BUỘC đặt trong dấu ngoặc đơn: "poly(vinyl chloride)".' },
      { pattern: 'poly vinyl chloride', feedback: 'Viết liền "poly" với tên monomer trong ngoặc đơn → "poly(vinyl chloride)".' },
    ],
  },
  {
    id: 'nom_12_pol2b', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c4', topicId: 'g12_polymer', difficulty: 2,
    title: '(–CH₂–CH(C₆H₅)–)ₙ (PS · Polystyrene)', formula: '(–CH₂–CH(C₆H₅)–)ₙ', renderType: 'formula',
    answer: 'polystyrene', altAnswers: ['ps'],
    chips: ['poly', 'styrene', 'ethylene', '(vinyl '],
    stepByStepHint: ['Monomer styrene gồm 1 từ nên viết liền không ngoặc → polystyrene.'],
    coreExplanation: 'Polystyrene (PS) là nhựa nhiệt dẻo dùng làm hộp xốp, vỏ thiết bị điện.'
  },
  {
    id: 'nom_12_pol2c', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c4', topicId: 'g12_polymer', difficulty: 4,
    title: 'Thủy tinh hữu cơ PMMA', formula: '(–CH₂–C(CH₃)(COOCH₃)–)ₙ', renderType: 'formula',
    answer: 'poly(methyl methacrylate)', altAnswers: ['pmma'],
    chips: ['poly', '(methyl ', 'methacrylate)', 'acrylate)'],
    stepByStepHint: ['Monomer là methyl methacrylate (2 từ) → đóng ngoặc đơn: poly(methyl methacrylate).'],
    coreExplanation: 'PMMA trong suốt, cho ánh sáng truyền qua tốt, bền va đập nên gọi là thủy tinh hữu cơ.'
  },
  {
    id: 'nom_12_pol3', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c4', topicId: 'g12_polymer', difficulty: 4,
    title: 'Tơ Nylon-6,6', formula: '(–NH–[CH₂]₆–NH–CO–[CH₂]₄–CO–)ₙ', renderType: 'formula',
    answer: 'nylon-6,6', altAnswers: ['poly(hexamethylene adipamide)'],
    chips: ['nylon', '-6,6', '-6', 'poly', 'ethylene'],
    stepByStepHint: ['Đồng trùng ngưng 2 monomer đều có 6C → nylon-6,6.'],
    coreExplanation: 'Tơ nylon-6,6 là tơ polyamide tổng hợp bằng phản ứng trùng ngưng.'
  },
  {
    id: 'nom_12_pol4', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c4', topicId: 'g12_polymer', difficulty: 5,
    title: 'Nhựa PPF', formula: 'Polymer trùng ngưng Phenol + Formaldehyde', renderType: 'formula',
    answer: 'poly(phenol-formaldehyde)', altAnswers: ['ppf'],
    chips: ['poly', '(phenol-', 'formaldehyde)', 'vinyl '],
    stepByStepHint: ['Trùng ngưng phenol và formaldehyde → poly(phenol-formaldehyde).'],
    coreExplanation: 'Nhựa PPF có cấu trúc mạng không gian cứng, chịu nhiệt, cách điện tốt.'
  },
  {
    id: 'nom_12_pol5', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c4', topicId: 'g12_polymer', difficulty: 1,
    title: '(–CH₂–CH(CH₃)–)ₙ (PP · Polypropylene)', formula: '(–CH₂–CH(CH₃)–)ₙ', renderType: 'formula',
    answer: 'polypropylene', altAnswers: ['pp', 'polypropene'],
    chips: ['poly', 'propylene', 'ethylene', 'styrene'],
    stepByStepHint: ['Monomer propylene (1 từ) → viết liền: polypropylene (PP).'],
    coreExplanation: 'Nhựa PP chịu nhiệt tốt hơn PE, dùng làm hộp đựng thực phẩm, sợi dệt bao bì.'
  },
  {
    id: 'nom_12_pol6', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c4', topicId: 'g12_polymer', difficulty: 3,
    title: '(–CH₂–CH(CN)–)ₙ (Tơ nitron / olon)', formula: '(–CH₂–CH(CN)–)ₙ', renderType: 'formula',
    answer: 'polyacrylonitrile', altAnswers: ['pan', 'tơ nitron', 'tơ olon'],
    chips: ['poly', 'acrylo', 'nitrile', 'styrene'],
    stepByStepHint: ['Trùng hợp acrylonitrile (CH₂=CH–CN, 1 từ) → polyacrylonitrile.'],
    coreExplanation: 'Polyacrylonitrile dùng kéo sợi tổng hợp tơ nitron (olon) bền với nhiệt và giữ nhiệt tốt (may áo ấm).'
  },
  {
    id: 'nom_12_pol7', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c4', topicId: 'g12_polymer', difficulty: 5,
    title: '(–NH–[CH₂]₅–CO–)ₙ (Tơ capron / Nylon-6)', formula: '(–NH–[CH₂]₅–CO–)ₙ', renderType: 'formula',
    answer: 'nylon-6', altAnswers: ['polycaprolactam', 'capron'],
    chips: ['nylon', '-6', '-6,6', 'poly', 'capro'],
    stepByStepHint: ['Mỗi mắt xích polyamide có 6 nguyên tử C → nylon-6 (tơ capron).'],
    coreExplanation: 'Tơ capron (nylon-6) thuộc loại tơ polyamide, điều chế bằng phản ứng trùng hợp caprolactam hoặc trùng ngưng ε-aminocaproic acid.'
  },
];