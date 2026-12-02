// ==================== MODULE 3: DATA_GRADE_9 ====================
export const DATA_GRADE_9 = [
  // Balance (12 PT — Vô cơ & Hữu cơ KHTN 9 KNTT)
  {
    id: 'bal_9_1', gameId: 'balance', grade: 9, chapterId: 'k9_c6', title: 'Fe + O₂ → Fe₃O₄',
    reactants: [{ f: 'Fe', a: { Fe: 1 } }, { f: 'O₂', a: { O: 2 } }],
    products: [{ f: 'Fe₃O₄', a: { Fe: 3, O: 4 } }],
    stepByStepHint: [
      'Đếm O ở Fe₃O₄ là 4 nên đặt hệ số 2 trước O₂.',
      'Đếm Fe ở Fe₃O₄ là 3 nên đặt hệ số 3 trước Fe.'
    ],
    coreExplanation: 'Bảo toàn số nguyên tử mỗi nguyên tố trước và sau phản ứng. Fe₃O₄ là oxide hỗn hợp (FeO·Fe₂O₃) tạo thành khi sắt cháy trong oxygen.'
  },
  {
    id: 'bal_9_2', gameId: 'balance', grade: 9, chapterId: 'k9_c6', title: 'Al + HCl → AlCl₃ + H₂',
    reactants: [{ f: 'Al', a: { Al: 1 } }, { f: 'HCl', a: { H: 1, Cl: 1 } }],
    products: [{ f: 'AlCl₃', a: { Al: 1, Cl: 3 } }, { f: 'H₂', a: { H: 2 } }],
    stepByStepHint: [
      'BCNN của 3 (Cl trong AlCl₃) và 2 (H trong H₂) là 6 → đặt 6 trước HCl.',
      'Cân bằng 2 AlCl₃, 3 H₂ và 2 Al để đủ hai vế.'
    ],
    coreExplanation: 'Al đứng trước H trong dãy hoạt động hóa học nên đẩy được H₂ ra khỏi acid loãng, tạo muối AlCl₃ (Al hóa trị III).'
  },
  {
    id: 'bal_9_3', gameId: 'balance', grade: 9, chapterId: 'k9_c6', title: 'Al(OH)₃ + H₂SO₄ → Al₂(SO₄)₃ + H₂O',
    reactants: [{ f: 'Al(OH)₃', a: { Al: 1, O: 3, H: 3 } }, { f: 'H₂SO₄', a: { H: 2, S: 1, O: 4 } }],
    products: [{ f: 'Al₂(SO₄)₃', a: { Al: 2, S: 3, O: 12 } }, { f: 'H₂O', a: { H: 2, O: 1 } }],
    stepByStepHint: [
      'Cân theo nhóm SO₄ (đặt 3 trước H₂SO₄) và Al (đặt 2 trước Al(OH)₃).',
      'Tổng 12 nguyên tử H ở vế trái tạo 6 phân tử H₂O ở vế phải.'
    ],
    coreExplanation: 'Phản ứng trung hòa giữa base Al(OH)₃ và acid mạnh H₂SO₄; cân bằng nhanh nhất bằng cách giữ nguyên nhóm (=SO₄) và (–OH).'
  },
  {
    id: 'bal_9_4', gameId: 'balance', grade: 9, chapterId: 'k9_c6', title: 'Fe₂O₃ + CO → Fe + CO₂',
    reactants: [{ f: 'Fe₂O₃', a: { Fe: 2, O: 3 } }, { f: 'CO', a: { C: 1, O: 1 } }],
    products: [{ f: 'Fe', a: { Fe: 1 } }, { f: 'CO₂', a: { C: 1, O: 2 } }],
    stepByStepHint: [
      'Fe₂O₃ có 3 nguyên tử O, mỗi phân tử CO nhận 1 O để thành CO₂ → đặt 3 CO và 3 CO₂.',
      'Đặt hệ số 2 trước Fe để cân bằng sắt.'
    ],
    coreExplanation: 'Phản ứng luyện gang trong lò cao: khí CO khử oxide kim loại trung bình (Fe₂O₃) ở nhiệt độ cao để thu kim loại Fe.'
  },
  {
    id: 'bal_9_5', gameId: 'balance', grade: 9, chapterId: 'k9_c6', title: 'Cu + AgNO₃ → Cu(NO₃)₂ + Ag',
    reactants: [{ f: 'Cu', a: { Cu: 1 } }, { f: 'AgNO₃', a: { Ag: 1, N: 1, O: 3 } }],
    products: [{ f: 'Cu(NO₃)₂', a: { Cu: 1, N: 2, O: 6 } }, { f: 'Ag', a: { Ag: 1 } }],
    stepByStepHint: [
      'Trong Cu(NO₃)₂ có 2 nhóm NO₃ nên đặt hệ số 2 trước AgNO₃.',
      'Cân bằng 2 Ag ở vế phải; Cu giữ nguyên hệ số 1.'
    ],
    coreExplanation: 'Cu đứng trước Ag trong dãy hoạt động hóa học nên đẩy được kim loại Ag ra khỏi dung dịch muối AgNO₃, tạo dung dịch xanh lam Cu(NO₃)₂.'
  },
  {
    id: 'bal_9_6', gameId: 'balance', grade: 9, chapterId: 'k9_c6', title: 'CuO + C → Cu + CO₂',
    reactants: [{ f: 'CuO', a: { Cu: 1, O: 1 } }, { f: 'C', a: { C: 1 } }],
    products: [{ f: 'Cu', a: { Cu: 1 } }, { f: 'CO₂', a: { C: 1, O: 2 } }],
    stepByStepHint: [
      'CO₂ cần 2 nguyên tử O nên đặt hệ số 2 trước CuO.',
      'Đặt hệ số 2 trước Cu để cân bằng đồng.'
    ],
    coreExplanation: 'Phương pháp nhiệt luyện tách kim loại hoạt động trung bình/yếu: carbon khử CuO ở nhiệt độ cao tạo kim loại Cu màu đỏ và khí CO₂.'
  },
  {
    id: 'bal_9_7', gameId: 'balance', grade: 9, chapterId: 'k9_c6', title: 'Fe + Cl₂ → FeCl₃',
    reactants: [{ f: 'Fe', a: { Fe: 1 } }, { f: 'Cl₂', a: { Cl: 2 } }],
    products: [{ f: 'FeCl₃', a: { Fe: 1, Cl: 3 } }],
    stepByStepHint: [
      'BCNN của 2 (Cl₂) và 3 (FeCl₃) là 6 → đặt 3 trước Cl₂ và 2 trước FeCl₃.',
      'Đặt hệ số 2 trước Fe để cân bằng.'
    ],
    coreExplanation: 'Phi kim mạnh Cl₂ oxi hóa trực tiếp Fe lên hóa trị cao nhất là III (khác với HCl chỉ tạo muối sắt(II) FeCl₂).'
  },
  {
    id: 'bal_9_8', gameId: 'balance', grade: 9, chapterId: 'k9_c7', title: 'CH₄ + O₂ → CO₂ + H₂O',
    reactants: [{ f: 'CH₄', a: { C: 1, H: 4 } }, { f: 'O₂', a: { O: 2 } }],
    products: [{ f: 'CO₂', a: { C: 1, O: 2 } }, { f: 'H₂O', a: { H: 2, O: 1 } }],
    stepByStepHint: [
      'Cân C (1 CO₂) và H (4 H trong CH₄ → 2 H₂O).',
      'Tổng O vế phải = 2 + 2 = 4 → đặt hệ số 2 trước O₂.'
    ],
    coreExplanation: 'Methane là thành phần chính của khí thiên nhiên và biogas; khi cháy hoàn toàn tỏa nhiều nhiệt tạo CO₂ và H₂O.'
  },
  {
    id: 'bal_9_9', gameId: 'balance', grade: 9, chapterId: 'k9_c7', title: 'C₂H₄ + O₂ → CO₂ + H₂O',
    reactants: [{ f: 'C₂H₄', a: { C: 2, H: 4 } }, { f: 'O₂', a: { O: 2 } }],
    products: [{ f: 'CO₂', a: { C: 1, O: 2 } }, { f: 'H₂O', a: { H: 2, O: 1 } }],
    stepByStepHint: [
      'Cân 2 CO₂ (theo 2 C) và 2 H₂O (theo 4 H).',
      'Tổng O vế phải = 2×2 + 2 = 6 → đặt hệ số 3 trước O₂.'
    ],
    coreExplanation: 'Đốt cháy hoàn toàn alkene (CₙH₂ₙ) luôn thu được số mol CO₂ bằng đúng số mol H₂O.'
  },
  {
    id: 'bal_9_10', gameId: 'balance', grade: 9, chapterId: 'k9_c8', title: 'C₂H₅OH + O₂ → CO₂ + H₂O',
    reactants: [{ f: 'C₂H₅OH', a: { C: 2, H: 6, O: 1 } }, { f: 'O₂', a: { O: 2 } }],
    products: [{ f: 'CO₂', a: { C: 1, O: 2 } }, { f: 'H₂O', a: { H: 2, O: 1 } }],
    stepByStepHint: [
      'Cân 2 CO₂ và 3 H₂O (tổng 6 H trong C₂H₅OH).',
      'Vế phải có 4 + 3 = 7 O; trừ 1 O sẵn trong C₂H₅OH còn 6 O → đặt 3 trước O₂.'
    ],
    coreExplanation: 'Ethylic alcohol cháy với ngọn lửa màu xanh nhạt, tỏa nhiều nhiệt nên được dùng làm nhiên liệu sinh học (xăng E5).'
  },
  {
    id: 'bal_9_11', gameId: 'balance', grade: 9, chapterId: 'k9_c8', title: 'CH₃COOH + Na₂CO₃ → CH₃COONa + CO₂ + H₂O',
    reactants: [{ f: 'CH₃COOH', a: { C: 2, H: 4, O: 2 } }, { f: 'Na₂CO₃', a: { Na: 2, C: 1, O: 3 } }],
    products: [{ f: 'CH₃COONa', a: { C: 2, H: 3, O: 2, Na: 1 } }, { f: 'CO₂', a: { C: 1, O: 2 } }, { f: 'H₂O', a: { H: 2, O: 1 } }],
    stepByStepHint: [
      'Na₂CO₃ có 2 Na nên đặt 2 trước CH₃COONa và 2 trước CH₃COOH.',
      'Kiểm tra nhanh H (2×4 = 8 = 2×3 + 2) và O (4 + 3 = 7 = 4 + 2 + 1) đã bằng.'
    ],
    coreExplanation: 'Acetic acid có tính acid mạnh hơn carbonic acid (H₂CO₃) nên đẩy được khí CO₂ ra khỏi muối carbonate.'
  },
  {
    id: 'bal_9_12', gameId: 'balance', grade: 9, chapterId: 'k9_c9', title: 'C₆H₁₂O₆ → C₂H₅OH + CO₂ (Lên men)',
    reactants: [{ f: 'C₆H₁₂O₆', a: { C: 6, H: 12, O: 6 } }],
    products: [{ f: 'C₂H₅OH', a: { C: 2, H: 6, O: 1 } }, { f: 'CO₂', a: { C: 1, O: 2 } }],
    stepByStepHint: [
      'C₆H₁₂O₆ có 12 H → cần 2 phân tử C₂H₅OH (2×6 = 12 H).',
      'Còn lại 6 - 4 = 2 C → đặt hệ số 2 trước CO₂.'
    ],
    coreExplanation: 'Phản ứng lên men rượu dưới tác dụng của enzyme (men rượu) chuyển hóa glucose thành ethylic alcohol và khí CO₂.'
  },
  // Isomer / CTCT (6 chất cơ bản KHTN 9)
  {
    id: 'iso_9_ch4', gameId: 'isomer', grade: 9, chapterId: 'k9_c7', title: 'CH₄ (Methane – 1 CTCT)',
    formula: 'CH₄', target: 1, C: 1, H: 4, O: 0, N: 0, acyclic: true,
    desc: 'Tạo cấu tạo của phân tử methane CH₄ (hệ thống tự điền 4 H đủ hóa trị IV).',
    stepByStepHint: [
      'Đặt 1 nguyên tử C lên bảng vẽ.',
      'Không cần nối thêm nguyên tử nào: C tự liên kết đơn với 4 H tạo CH₄.'
    ],
    coreExplanation: 'Methane (CH₄) là alkane đơn giản nhất, chỉ chứa 4 liên kết đơn C–H bền vững nên không làm mất màu nước bromine.',
    sample: () => ({ nodes: [{ id: 'c1', el: 'C', x: 250, y: 175 }], edges: [] }),
  },
  {
    id: 'iso_9_c2h4', gameId: 'isomer', grade: 9, chapterId: 'k9_c7', title: 'C₂H₄ (Ethylene – 1 CTCT)',
    formula: 'C₂H₄', target: 1, C: 2, H: 4, O: 0, N: 0, acyclic: true,
    desc: 'Vẽ công thức cấu tạo ethylene CH₂=CH₂ (nhấp 2 lần giữa 2 C để tạo nối đôi).',
    stepByStepHint: [
      'Đặt 2 nguyên tử C lên khung vẽ.',
      'Nối đơn rồi nhấp lại cặp C–C lần nữa để nâng thành liên kết đôi C=C (tự điền thành CH₂=CH₂).'
    ],
    coreExplanation: 'Liên kết đôi C=C trong ethylene gồm 1 liên kết bền và 1 liên kết kém bền dễ đứt ra khi tham gia phản ứng cộng Br₂ và trùng hợp tạo PE.',
    sample: () => ({
      nodes: [{ id: 'c1', el: 'C', x: 185, y: 175 }, { id: 'c2', el: 'C', x: 325, y: 175 }],
      edges: [{ id: 'e1', from: 'c1', to: 'c2', type: 'double' }],
    }),
  },
  {
    id: 'iso_9_c4h10', gameId: 'isomer', grade: 9, chapterId: 'k9_c7', title: 'C₄H₁₀ (Butane – 2 CTCT)',
    formula: 'C₄H₁₀', target: 2, C: 4, H: 10, O: 0, N: 0, acyclic: true,
    desc: 'Săn đủ 2 công thức cấu tạo (mạch thẳng và mạch nhánh) của C₄H₁₀ (tự điền H).',
    stepByStepHint: [
      'Vẽ mạch thẳng gồm 4 nguyên tử C nối đơn liên tiếp (butane).',
      'Cắt 1 nguyên tử C làm nhánh gắn vào C ở giữa mạch 3C (2-methylpropane).'
    ],
    coreExplanation: 'Trong hợp chất hữu cơ, carbon luôn có hóa trị IV (4 liên kết cộng hóa trị). Thay đổi trật tự liên kết mạch C tạo ra đồng phân mạch carbon.',
    sample: () => ({
      nodes: [{ id: 'c1', el: 'C', x: 110, y: 170 }, { id: 'c2', el: 'C', x: 210, y: 170 }, { id: 'c3', el: 'C', x: 310, y: 170 }, { id: 'c4', el: 'C', x: 210, y: 85 }],
      edges: [{ id: 'e1', from: 'c1', to: 'c2', type: 'single' }, { id: 'e2', from: 'c2', to: 'c3', type: 'single' }, { id: 'e3', from: 'c2', to: 'c4', type: 'single' }],
    }),
  },
  {
    id: 'iso_9_c2h5oh', gameId: 'isomer', grade: 9, chapterId: 'k9_c8', title: 'C₂H₅OH (Ethylic alcohol – 1 CTCT)',
    formula: 'C₂H₅OH', target: 1, C: 2, H: 6, O: 1, N: 0, acyclic: true, requireGroup: 'alcohol',
    desc: 'Vẽ CTCT ethylic alcohol CH₃–CH₂–OH (chú ý gắn O ở đầu mạch để tạo nhóm –OH).',
    stepByStepHint: [
      'Đặt 2 nguyên tử C và 1 nguyên tử O lên khung vẽ.',
      'Nối mạch liên tiếp C–C–O (không đặt O vào giữa 2 C vì sẽ thành ether).'
    ],
    coreExplanation: 'Nhóm chức –OH liên kết trực tiếp với gốc ethyl tạo nên tính chất đặc trưng của ethylic alcohol (như phản ứng giải phóng khí H₂ với Na).',
    sample: () => ({
      nodes: [{ id: 'c1', el: 'C', x: 140, y: 175 }, { id: 'c2', el: 'C', x: 250, y: 175 }, { id: 'o1', el: 'O', x: 360, y: 175 }],
      edges: [{ id: 'e1', from: 'c1', to: 'c2', type: 'single' }, { id: 'e2', from: 'c2', to: 'o1', type: 'single' }],
    }),
  },
  {
    id: 'iso_9_ch3cooh', gameId: 'isomer', grade: 9, chapterId: 'k9_c8', title: 'CH₃COOH (Acetic acid – 1 CTCT)',
    formula: 'CH₃COOH', target: 1, C: 2, H: 4, O: 2, N: 0, acyclic: true, requireGroup: 'carboxylic-acid',
    desc: 'Vẽ CTCT acetic acid CH₃–C(=O)–OH (gồm 1 nối đôi C=O và 1 nối đơn C–OH).',
    stepByStepHint: [
      'Nối đơn 2 nguyên tử C với nhau.',
      'Gắn vào C thứ hai 1 O bằng nối đôi (=) và 1 O còn lại bằng nối đơn (tự điền thành –OH).'
    ],
    coreExplanation: 'Nhóm carboxyl (–COOH) kết hợp nhóm C=O hút electron mạnh làm liên kết O–H phân cực mạnh, quyết định tính acid của giấm ăn.',
    sample: () => ({
      nodes: [{ id: 'c1', el: 'C', x: 145, y: 185 }, { id: 'c2', el: 'C', x: 255, y: 185 }, { id: 'o1', el: 'O', x: 255, y: 90 }, { id: 'o2', el: 'O', x: 365, y: 185 }],
      edges: [{ id: 'e1', from: 'c1', to: 'c2', type: 'single' }, { id: 'e2', from: 'c2', to: 'o1', type: 'double' }, { id: 'e3', from: 'c2', to: 'o2', type: 'single' }],
    }),
  },
  {
    id: 'iso_9_ch3cooc2h5', gameId: 'isomer', grade: 9, chapterId: 'k9_c8', title: 'CH₃COOC₂H₅ (Ethyl acetate – 1 CTCT)',
    formula: 'CH₃COOC₂H₅', target: 1, C: 4, H: 8, O: 2, N: 0, acyclic: true, requireGroup: 'ester',
    desc: 'Vẽ CTCT ester ethyl acetate CH₃–C(=O)–O–CH₂–CH₃ tạo từ phản ứng ester hóa.',
    stepByStepHint: [
      'Dựng phần gốc acid bên trái: C–C(=O)–O.',
      'Nối tiếp gốc ethyl (–C–C) vào nguyên tử O cầu nối bên phải.'
    ],
    coreExplanation: 'Phản ứng ester hóa giữa CH₃COOH và C₂H₅OH (xúc tác H₂SO₄ đặc, đun nóng) tách H₂O tạo ester CH₃COOC₂H₅ có mùi thơm dễ chịu, ít tan trong nước.',
    sample: () => ({
      nodes: [
        { id: 'c1', el: 'C', x: 80, y: 185 }, { id: 'c2', el: 'C', x: 175, y: 185 },
        { id: 'o1', el: 'O', x: 175, y: 95 }, { id: 'o2', el: 'O', x: 270, y: 185 },
        { id: 'c3', el: 'C', x: 365, y: 185 }, { id: 'c4', el: 'C', x: 455, y: 185 },
      ],
      edges: [
        { id: 'e1', from: 'c1', to: 'c2', type: 'single' }, { id: 'e2', from: 'c2', to: 'o1', type: 'double' },
        { id: 'e3', from: 'c2', to: 'o2', type: 'single' }, { id: 'e4', from: 'o2', to: 'c3', type: 'single' },
        { id: 'e5', from: 'c3', to: 'c4', type: 'single' },
      ],
    }),
  },
  // Nomenclature (10 chất cơ bản + tên thường lớp 9)
  {
    id: 'nom_9_1', gameId: 'nomenclature', grade: 9, chapterId: 'k9_c8', title: 'CH₃COOH (Ethanoic acid / Acetic acid)',
    answer: 'ethanoic acid', chips: ['methan', 'ethan', 'propan', 'oic ', 'acid'],
    nodes: [{ id: 1, l: 'CH₃', x: 150, y: 105, m: true, c: '2' }, { id: 2, l: 'C', x: 255, y: 105, m: true, c: '1' }, { id: 3, l: 'O', x: 255, y: 38, m: false }, { id: 4, l: 'OH', x: 360, y: 105, m: false }],
    bonds: [[1, 2, 1], [2, 3, 2], [2, 4, 1]],
    stepByStepHint: [
      'Nhận diện nhóm chức –COOH (carboxylic acid).',
      'Đếm tổng 2 C (tính cả C trong –COOH) → ethan + oic acid (tên thường: acetic acid).'
    ],
    coreExplanation: 'Nhóm chức –COOH quyết định tính acid yếu của giấm ăn (CH₃COOH). Tên hệ thống lấy tên alkane tương ứng (ethane) đổi đuôi -e thành -oic acid.'
  },
  {
    id: 'nom_9_2', gameId: 'nomenclature', grade: 9, chapterId: 'k9_c8', title: 'CH₃COOC₂H₅ (Ethyl ethanoate / Ethyl acetate)',
    answer: 'ethyl ethanoate', chips: ['ethyl ', 'methyl ', 'ethanoate', 'propanoate'],
    nodes: [{ id: 1, l: 'CH₃', x: 80, y: 110, m: true, c: '2' }, { id: 2, l: 'C', x: 175, y: 110, m: true, c: '1' }, { id: 3, l: 'O', x: 175, y: 42, m: false }, { id: 4, l: 'O', x: 265, y: 110, m: false }, { id: 5, l: 'CH₂', x: 355, y: 110, m: false }, { id: 6, l: 'CH₃', x: 440, y: 110, m: false }],
    bonds: [[1, 2, 1], [2, 3, 2], [2, 4, 1], [4, 5, 1], [5, 6, 1]],
    stepByStepHint: [
      'Cắt giữa nhóm –COO–: phần gắn O là gốc –C₂H₅ đọc là ethyl.',
      'Phần acid CH₃COO– có 2C đọc là ethanoate → ghép thành ethyl ethanoate (tên thường: ethyl acetate).'
    ],
    coreExplanation: 'Ester tạo bởi phản ứng ester hóa giữa ethanoic acid và ethanol; tên gọi luôn đặt gốc hydrocarbon của alcohol lên trước, sau đó đến tên gốc acid đuôi -oate.'
  },
  {
    id: 'nom_9_3', gameId: 'nomenclature', grade: 9, chapterId: 'k9_c7', title: 'CH₄ (Methane)',
    answer: 'methane', chips: ['meth', 'eth', 'prop', 'ane', 'ene'],
    nodes: [{ id: 1, l: 'CH₄', x: 255, y: 95, m: true, c: '1' }],
    bonds: [],
    stepByStepHint: [
      'Alkane có 1 nguyên tử C dùng tiền tố "meth-".',
      'Chỉ có liên kết đơn (alkane) nên ghép đuôi "-ane" → methane.'
    ],
    coreExplanation: 'Methane (CH₄) là thành phần chủ yếu của khí thiên nhiên và khí bùn ao (biogas), thuộc dãy đồng đẳng alkane.'
  },
  {
    id: 'nom_9_4', gameId: 'nomenclature', grade: 9, chapterId: 'k9_c7', title: 'CH₃–CH₃ (Ethane)',
    answer: 'ethane', chips: ['meth', 'eth', 'prop', 'ane', 'ene'],
    nodes: [{ id: 1, l: 'CH₃', x: 185, y: 95, m: true, c: '1' }, { id: 2, l: 'CH₃', x: 325, y: 95, m: true, c: '2' }],
    bonds: [[1, 2, 1]],
    stepByStepHint: [
      'Mạch chính có 2 nguyên tử C dùng tiền tố "eth-".',
      'Giữa 2 C là liên kết đơn → đuôi "-ane" → ethane.'
    ],
    coreExplanation: 'Ethane (C₂H₆) là alkane bậc 2 trong dãy đồng đẳng CₙH₂ₙ₊₂, có tính chất hóa học đặc trưng là phản ứng thế halogen và phản ứng cháy.'
  },
  {
    id: 'nom_9_5', gameId: 'nomenclature', grade: 9, chapterId: 'k9_c7', title: 'CH₃–CH₂–CH₃ (Propane)',
    answer: 'propane', chips: ['eth', 'prop', 'but', 'ane', 'ene'],
    nodes: [{ id: 1, l: 'CH₃', x: 140, y: 95, m: true, c: '1' }, { id: 2, l: 'CH₂', x: 255, y: 95, m: true, c: '2' }, { id: 3, l: 'CH₃', x: 370, y: 95, m: true, c: '3' }],
    bonds: [[1, 2, 1], [2, 3, 1]],
    stepByStepHint: [
      'Đếm mạch carbon liên tiếp gồm 3 nguyên tử C → tiền tố "prop-".',
      'Toàn bộ là liên kết đơn → ghép "-ane" thành propane.'
    ],
    coreExplanation: 'Propane (C₃H₈) cùng với butane là hai thành phần chính của khí dầu mỏ hóa lỏng (LPG – gas đun bếp).'
  },
  {
    id: 'nom_9_6', gameId: 'nomenclature', grade: 9, chapterId: 'k9_c7', title: 'CH₃–CH₂–CH₂–CH₃ (Butane)',
    answer: 'butane', chips: ['prop', 'but', 'pent', 'ane', 'ene'],
    nodes: [{ id: 1, l: 'CH₃', x: 95, y: 95, m: true, c: '1' }, { id: 2, l: 'CH₂', x: 200, y: 95, m: true, c: '2' }, { id: 3, l: 'CH₂', x: 305, y: 95, m: true, c: '3' }, { id: 4, l: 'CH₃', x: 410, y: 95, m: true, c: '4' }],
    bonds: [[1, 2, 1], [2, 3, 1], [3, 4, 1]],
    stepByStepHint: [
      'Đếm mạch thẳng không nhánh gồm 4 nguyên tử C → tiền tố "but-".',
      'Chỉ chứa liên kết đơn (alkane) → butane.'
    ],
    coreExplanation: 'Butane (C₄H₁₀) dễ hóa lỏng dưới áp suất nhẹ nên thường được nạp trong bật lửa gas và bình gas mini.'
  },
  {
    id: 'nom_9_7', gameId: 'nomenclature', grade: 9, chapterId: 'k9_c7', title: 'CH₂=CH₂ (Ethene / Ethylene)',
    answer: 'ethene', chips: ['meth', 'eth', 'prop', 'ane', 'ene'],
    nodes: [{ id: 1, l: 'CH₂', x: 185, y: 95, m: true, c: '1' }, { id: 2, l: 'CH₂', x: 325, y: 95, m: true, c: '2' }],
    bonds: [[1, 2, 2]],
    stepByStepHint: [
      'Có 2 nguyên tử C (eth-) nối với nhau bằng 1 liên kết đôi C=C.',
      'Alkene dùng đuôi "-ene" → ethene (tên thường: ethylene).'
    ],
    coreExplanation: 'Ethene (ethylene) là nguyên liệu sản xuất nhựa PE và là hormone thực vật giúp kích thích quả mau chín.'
  },
  {
    id: 'nom_9_8', gameId: 'nomenclature', grade: 9, chapterId: 'k9_c7', title: 'CH₂=CH–CH₃ (Propene / Propylene)',
    answer: 'propene', chips: ['eth', 'prop', 'but', 'ane', 'ene'],
    nodes: [{ id: 1, l: 'CH₂', x: 140, y: 95, m: true, c: '1' }, { id: 2, l: 'CH', x: 255, y: 95, m: true, c: '2' }, { id: 3, l: 'CH₃', x: 370, y: 95, m: true, c: '3' }],
    bonds: [[1, 2, 2], [2, 3, 1]],
    stepByStepHint: [
      'Mạch chính có 3 nguyên tử C (prop-) và chứa 1 liên kết đôi C=C.',
      'Ghép đuôi alkene "-ene" → propene (tên thường: propylene).'
    ],
    coreExplanation: 'Propene (C₃H₆) có 1 nối đôi duy nhất nên không cần chỉ số vị trí; trùng hợp propene thu được nhựa polypropylene (PP).'
  },
  {
    id: 'nom_9_9', gameId: 'nomenclature', grade: 9, chapterId: 'k9_c8', title: 'CH₃–CH₂–OH (Ethanol / Ethylic alcohol)',
    answer: 'ethanol', chips: ['methan', 'ethan', 'propan', 'ol', 'al'],
    nodes: [{ id: 1, l: 'CH₃', x: 140, y: 95, m: true, c: '2' }, { id: 2, l: 'CH₂', x: 255, y: 95, m: true, c: '1' }, { id: 3, l: 'OH', x: 365, y: 95, m: false }],
    bonds: [[1, 2, 1], [2, 3, 1]],
    stepByStepHint: [
      'Mạch carbon có 2 C (ethane) gắn nhóm chức alcohol –OH.',
      'Bỏ đuôi -e của ethane và thêm "-ol" → ethanol (tên thường: ethylic alcohol).'
    ],
    coreExplanation: 'Nhóm –OH phân cực tạo liên kết hydrogen với nước giúp ethanol tan vô hạn trong nước và dễ cháy tỏa nhiệt.'
  },
  {
    id: 'nom_9_10', gameId: 'nomenclature', grade: 9, chapterId: 'k9_c8', title: 'HCOOH (Methanoic acid / Formic acid)',
    answer: 'methanoic acid', chips: ['methan', 'ethan', 'oic ', 'acid', 'ol'],
    nodes: [{ id: 1, l: 'H', x: 150, y: 105, m: false }, { id: 2, l: 'C', x: 255, y: 105, m: true, c: '1' }, { id: 3, l: 'O', x: 255, y: 38, m: false }, { id: 4, l: 'OH', x: 360, y: 105, m: false }],
    bonds: [[1, 2, 1], [2, 3, 2], [2, 4, 1]],
    stepByStepHint: [
      'Phân tử chỉ có 1 nguyên tử C nằm ngay trong nhóm –COOH.',
      'Tên alkane 1C (methane) đổi đuôi thành "-oic acid" → methanoic acid (tên thường: formic acid).'
    ],
    coreExplanation: 'Methanoic acid (formic acid) có trong nọc kiến và ong; là carboxylic acid đơn giản nhất.'
  },
  // Bingo (1 bộ lớp 9)
  {
    id: 'bng_9_1', gameId: 'bingo', grade: 9, chapterId: 'k9_c6', title: 'Bộ Bingo KHTN 9 (16 ô)',
    stepByStepHint: [
      'Đọc kỹ từ khóa về màu kết tủa (BaSO₄ trắng, Cu(OH)₂ xanh, Fe(OH)₃ nâu đỏ).',
      'Đối chiếu nhanh tính chất acid–base và hợp chất hữu cơ cơ bản để chọn đúng ô.'
    ],
    coreExplanation: 'Tổng hợp nhận biết chất vô cơ và hợp chất hữu cơ cơ bản (KHTN 9 – KNTT) dựa trên màu sắc kết tủa, quỳ tím và nhóm chức đặc trưng.',
    cards: [
      { c: 'H₂SO₄', q: 'Acid mạnh, dạng đặc háo nước mạnh.' }, { c: 'NaOH', q: 'Base mạnh (xút), làm quỳ tím hóa xanh.' },
      { c: 'CaCO₃', q: 'Đá vôi, gặp HCl sủi bọt khí CO₂.' }, { c: 'AgNO₃', q: 'Nhận biết Cl⁻ (tạo kết tủa trắng AgCl).' },
      { c: 'BaCl₂', q: 'Nhận biết SO₄²⁻ (kết tủa trắng BaSO₄).' }, { c: 'HCl', q: 'Acid có trong dịch vị dạ dày.' },
      { c: 'Ca(OH)₂', q: 'Nước vôi trong, bị đục bởi khí CO₂.' }, { c: 'Cu(OH)₂', q: 'Kết tủa màu xanh lam.' },
      { c: 'Fe(OH)₃', q: 'Kết tủa màu nâu đỏ.' }, { c: 'Al(OH)₃', q: 'Kết tủa keo trắng, có tính lưỡng tính.' },
      { c: 'NaCl', q: 'Muối ăn, dung dịch không đổi màu quỳ tím.' }, { c: 'CuO', q: 'Oxide base màu đen.' },
      { c: 'SO₂', q: 'Oxide acid mùi hắc, gây mưa acid.' }, { c: 'Fe', q: 'Kim loại đẩy được Cu ra khỏi dung dịch CuSO₄.' },
      { c: 'CH₃COOH', q: 'Acetic acid có trong giấm ăn.' }, { c: 'C₂H₅OH', q: 'Ethylic alcohol cháy ngọn lửa xanh nhạt.' },
    ],
  },
  // Drill (20 câu tốc độ & Đúng/Sai phủ kín KHTN 9 KNTT)
  {
    id: 'drl_9_1', gameId: 'drill', grade: 9, chapterId: 'k9_c6', title: 'Dãy hoạt động: Fe + CuSO₄',
    topic: 'Dãy hoạt động hóa học',
    q: 'Cho đinh sắt (Fe) vào dung dịch CuSO₄ màu xanh lam. Hiện tượng quan sát được là gì?',
    options: ['Có kim loại đỏ bám ngoài đinh sắt, màu xanh nhạt dần', 'Không có hiện tượng gì xảy ra', 'Có khí không màu thoát ra mạnh', 'Xuất hiện kết tủa trắng'],
    ans: 0,
    stepByStepHint: [
      'So sánh vị trí Fe và Cu trong dãy hoạt động hóa học (Fe đứng trước Cu).',
      'Viết phản ứng thế Fe + CuSO₄ → FeSO₄ + Cu↓ (màu đỏ).'
    ],
    coreExplanation: 'Kim loại hoạt động mạnh hơn (Fe) dễ nhường electron hơn nên đẩy được kim loại yếu hơn (Cu) ra khỏi dung dịch muối, tạo lớp đồng màu đỏ.'
  },
  {
    id: 'drl_9_2', gameId: 'drill', grade: 9, chapterId: 'k9_c6', title: 'Dãy hoạt động: Cu + HCl',
    topic: 'Dãy hoạt động hóa học',
    q: 'Cho lá đồng (Cu) vào dung dịch HCl loãng. Phản ứng có xảy ra không?',
    options: ['Có, tạo khí H₂', 'Không xảy ra phản ứng', 'Có, tạo dung dịch xanh lam', 'Có, tạo kết tủa CuCl₂'],
    ans: 1,
    stepByStepHint: [
      'Kiểm tra vị trí Cu so với H trong dãy hoạt động hóa học.',
      'Chỉ kim loại đứng trước H mới đẩy được H₂ khỏi HCl loãng.'
    ],
    coreExplanation: 'Cu đứng sau H trong dãy hoạt động hóa học nên không thể khử ion H⁺ trong dung dịch acid loãng (HCl, H₂SO₄ loãng) thành khí H₂.'
  },
  {
    id: 'drl_9_3', gameId: 'drill', grade: 9, chapterId: 'k9_c6', title: 'Nhận biết gốc SO₄²⁻',
    topic: 'Tính tan & Nhận biết',
    q: 'Thuốc thử đặc trưng để nhận biết dung dịch chứa gốc sulfate (SO₄²⁻) là gì?',
    options: ['Dung dịch BaCl₂ (tạo kết tủa trắng BaSO₄)', 'Dung dịch NaCl', 'Quỳ tím', 'Dung dịch NaOH'],
    ans: 0,
    stepByStepHint: [
      'Tìm cation tạo muối không tan bền với gốc SO₄²⁻.',
      'Ba²⁺ + SO₄²⁻ → BaSO₄↓ trắng không tan trong acid.'
    ],
    coreExplanation: 'BaSO₄ có năng lượng mạng tinh thể lớn nên hầu như không tan trong nước và các dung dịch acid mạnh, giúp nhận biết chọn lọc ion SO₄²⁻.'
  },
  {
    id: 'drl_9_4', gameId: 'drill', grade: 9, chapterId: 'k9_c9', title: 'Phân biệt tinh bột bằng I₂',
    topic: 'Carbohydrate (KHTN 9)',
    q: 'Nhỏ vài giọt dung dịch iodine (I₂) lên mặt cắt củ khoai lang thấy xuất hiện màu gì?',
    options: ['Màu đỏ gạch', 'Màu xanh tím đặc trưng', 'Màu vàng chanh', 'Không đổi màu'],
    ans: 1,
    stepByStepHint: [
      'Khoai lang chứa nhiều tinh bột.',
      'Nhớ phản ứng màu đặc trưng giữa hồ tinh bột và dung dịch iodine (I₂).'
    ],
    coreExplanation: 'Mạch amylose của tinh bột có cấu trúc xoắn lò xo hấp phụ các phân tử I₂ vào bên trong tạo hợp chất bọc có màu xanh tím đặc trưng.'
  },
  {
    id: 'drl_9_5', gameId: 'drill', grade: 9, chapterId: 'k9_c6', title: 'Tách kim loại Al bằng điện phân nóng chảy',
    topic: 'Tách kim loại',
    q: 'Trong công nghiệp, kim loại nhôm (Al) được tách từ quặng bauxite (Al₂O₃) bằng phương pháp nào?',
    options: ['Điện phân nóng chảy Al₂O₃', 'Khử Al₂O₃ bằng khí CO', 'Dùng Fe đẩy Al ra khỏi muối', 'Nung nóng Al₂O₃ cho tự phân hủy'],
    ans: 0,
    stepByStepHint: [
      'Al là kim loại hoạt động hóa học mạnh (đầu dãy hoạt động).',
      'Kim loại mạnh (K, Na, Ca, Mg, Al) chỉ tách được bằng điện phân nóng chảy.'
    ],
    coreExplanation: 'Liên kết trong Al₂O₃ rất bền nên các chất khử thông thường (C, CO, H₂) không khử được; buộc phải dùng dòng điện một chiều điện phân nóng chảy.'
  },
  {
    id: 'drl_9_6', gameId: 'drill', grade: 9, chapterId: 'k9_c6', title: 'Thành phần của Gang và Thép',
    topic: 'Hợp kim',
    q: 'Điểm khác nhau cơ bản nhất về thành phần giữa gang và thép là gì?',
    options: ['Gang có hàm lượng carbon (2–5%) cao hơn thép (< 2%)', 'Thép chứa nhiều carbon hơn gang', 'Gang không chứa sắt', 'Thép là hợp kim của đồng và thiếc'],
    ans: 0,
    stepByStepHint: [
      'Cả gang và thép đều là hợp kim của Fe với C và một số nguyên tố khác.',
      'Quá trình luyện thép thực chất là oxi hóa bớt tạp chất, hạ hàm lượng C xuống dưới 2%.'
    ],
    coreExplanation: 'Hàm lượng carbon thấp (< 2%) giúp thép cứng, đàn hồi và dẻo dai hơn gang (2–5% C, cứng nhưng giòn).'
  },
  {
    id: 'drl_9_7', gameId: 'drill', grade: 9, chapterId: 'k9_c6', title: 'Đúng/Sai: Phi kim & Kim loại',
    topic: 'Đúng / Sai — Kim loại & Phi kim',
    q: 'Nhận định sau ĐÚNG hay SAI: "Ở điều kiện thường, tất cả các kim loại đều ở thể rắn và tất cả phi kim đều dẫn điện tốt."',
    options: ['Đúng hoàn toàn', 'Sai (Hg là kim loại lỏng; đa số phi kim cách điện trừ than chì)', 'Đúng với mọi phi kim', 'Sai chỉ vì sắt là chất lỏng'],
    ans: 1,
    stepByStepHint: [
      'Nhớ ngoại lệ của kim loại ở nhiệt độ phòng: thủy ngân (Hg) ở thể lỏng.',
      'Phi kim thường không dẫn điện (trừ than chì/graphite).'
    ],
    coreExplanation: 'Thủy ngân (Hg) nóng chảy ở -39 °C nên lỏng ở nhiệt độ thường; phi kim giữ chặt electron hóa trị nên hầu như không có electron tự do để dẫn điện.'
  },
  {
    id: 'drl_9_8', gameId: 'drill', grade: 9, chapterId: 'k9_c6', title: 'Tài nguyên vỏ Trái Đất: Đá vôi',
    topic: 'Khai thác tài nguyên vỏ Trái Đất',
    q: 'Thành phần hóa học chính của đá vôi dùng để sản xuất vôi sống (CaO) và xi măng là gì?',
    options: ['CaCO₃', 'SiO₂', 'NaCl', 'Al₂O₃'],
    ans: 0,
    stepByStepHint: [
      'Nung đá vôi ở nhiệt độ cao tạo vôi sống CaO và khí CO₂.',
      'Công thức muối calcium carbonate là CaCO₃.'
    ],
    coreExplanation: 'Đá vôi (CaCO₃) phân bố rất rộng trong vỏ Trái Đất; khi nung (~1000 °C) bị nhiệt phân: CaCO₃ → CaO + CO₂↑.'
  },
  {
    id: 'drl_9_9', gameId: 'drill', grade: 9, chapterId: 'k9_c6', title: 'Silicon & Công nghiệp silicate',
    topic: 'Khai thác tài nguyên vỏ Trái Đất',
    q: 'Nguyên tố nào phổ biến thứ hai trong vỏ Trái Đất (sau oxygen), có trong cát trắng (SiO₂) dùng làm thủy tinh?',
    options: ['Silicon (Si)', 'Carbon (C)', 'Sulfur (S)', 'Nitrogen (N)'],
    ans: 0,
    stepByStepHint: [
      'Cát trắng thạch anh có thành phần chính là silicon dioxide (SiO₂).',
      'Thứ tự nguyên tố phổ biến trong vỏ Trái Đất: O > Si > Al > Fe.'
    ],
    coreExplanation: 'Silicon tồn tại chủ yếu dưới dạng oxide (SiO₂) và muối silicate, là nền tảng của công nghiệp thủy tinh, gốm sứ và chip bán dẫn.'
  },
  {
    id: 'drl_9_10', gameId: 'drill', grade: 9, chapterId: 'k9_c7', title: 'Phản ứng đặc trưng của Alkene',
    topic: 'Hydrocarbon (KHTN 9)',
    q: 'Khí ethylene (C₂H₄) làm mất màu dung dịch nước bromine màu vàng nâu do xảy ra loại phản ứng nào?',
    options: ['Phản ứng cộng vào liên kết đôi C=C', 'Phản ứng thế nguyên tử H', 'Phản ứng trung hòa', 'Phản ứng thủy phân'],
    ans: 0,
    stepByStepHint: [
      'Ethylene có 1 liên kết đôi C=C gồm 1 liên kết kém bền.',
      'Phân tử Br₂ cộng trực tiếp vào 2 C nối đôi tạo CH₂Br–CH₂Br không màu.'
    ],
    coreExplanation: 'Liên kết π trong nối đôi C=C kém bền dễ bị phá vỡ để gắn thêm nguyên tử Br vào hai nguyên tử carbon, làm mất màu dung dịch bromine.'
  },
  {
    id: 'drl_9_11', gameId: 'drill', grade: 9, chapterId: 'k9_c7', title: 'Đúng/Sai: Nhiên liệu hóa thạch',
    topic: 'Đúng / Sai — Nhiên liệu',
    q: 'Nhận định: "Than mỏ, dầu mỏ và khí thiên nhiên là các nguồn nhiên liệu tái tạo vô hạn, cháy không thải khí nhà kính." Nhận định này:',
    options: ['Đúng', 'Sai — Chúng là nhiên liệu hóa thạch không tái tạo và khi cháy sinh CO₂ gây hiệu ứng nhà kính', 'Đúng riêng với dầu mỏ', 'Đúng riêng với khí thiên nhiên'],
    ans: 1,
    stepByStepHint: [
      'Nhiên liệu hóa thạch cần hàng triệu năm hình thành nên không thể tái tạo nhanh.',
      'Mọi hợp chất chứa C khi đốt cháy đều giải phóng khí CO₂.'
    ],
    coreExplanation: 'Than, dầu mỏ và khí thiên nhiên có trữ lượng hữu hạn và phát thải CO₂ khi đốt, do đó cần tiết kiệm và chuyển dịch sang năng lượng tái tạo.'
  },
  {
    id: 'drl_9_12', gameId: 'drill', grade: 9, chapterId: 'k9_c8', title: 'Độ cồn của dung dịch ethylic alcohol',
    topic: 'Ethylic alcohol',
    q: 'Trên nhãn chai cồn sát khuẩn ghi "70°". Điều này có nghĩa là trong 100 mL dung dịch cồn đó có chứa bao nhiêu mL ethylic alcohol nguyên chất?',
    options: ['70 mL', '30 mL', '7 mL', '70 gam'],
    ans: 0,
    stepByStepHint: [
      'Độ cồn = (V_rượu nguyên chất / V_dung dịch) × 100.',
      'Với V_dung dịch = 100 mL và độ cồn 70° ⇒ V_rượu = 70 mL.'
    ],
    coreExplanation: 'Độ cồn biểu thị phần trăm theo THỂ TÍCH của ethylic alcohol nguyên chất có trong 100 mL hỗn hợp alcohol với nước.'
  },
  {
    id: 'drl_9_13', gameId: 'drill', grade: 9, chapterId: 'k9_c8', title: 'Xúc tác phản ứng ester hóa',
    topic: 'Acetic acid & Ester hóa',
    q: 'Khi đun nóng CH₃COOH với C₂H₅OH để điều chế ester CH₃COOC₂H₅, người ta thường thêm chất xúc tác nào?',
    options: ['H₂SO₄ đặc', 'Dung dịch NaOH loãng', 'Dung dịch NaCl', 'Nước vôi trong'],
    ans: 0,
    stepByStepHint: [
      'Phản ứng ester hóa là phản ứng thuận nghịch tách nước H₂O.',
      'Cần chất vừa làm xúc tác vừa hút nước mạnh để tăng hiệu suất.'
    ],
    coreExplanation: 'H₂SO₄ đặc vừa đóng vai trò xúc tác tăng tốc độ phản ứng vừa hút nước tạo thành giúp cân bằng chuyển dịch theo chiều tạo nhiều ester hơn.'
  },
  {
    id: 'drl_9_14', gameId: 'drill', grade: 9, chapterId: 'k9_c9', title: 'Bản chất hóa học của Chất béo (Lipid)',
    topic: 'Lipid & Chất béo',
    q: 'Chất béo (dầu thực vật, mỡ động vật) là triester của glycerol với chất nào sau đây?',
    options: ['Các acid béo (carboxylic acid mạch C dài, không phân nhánh)', 'Ethanol', 'Acetic acid', 'Glucose'],
    ans: 0,
    stepByStepHint: [
      'Nhớ công thức chung chất béo: (RCOO)₃C₃H₅.',
      'Thành phần gồm glycerol C₃H₅(OH)₃ và các acid béo RCOOH.'
    ],
    coreExplanation: 'Chất béo có khối lượng phân tử lớn, mạch hydrocarbon dài không phân cực nên nhẹ hơn nước và không tan trong nước, nhưng tan tốt trong dung môi hữu cơ.'
  },
  {
    id: 'drl_9_15', gameId: 'drill', grade: 9, chapterId: 'k9_c9', title: 'Phản ứng xà phòng hóa chất béo',
    topic: 'Lipid & Chất béo',
    q: 'Đun nóng chất béo với dung dịch NaOH thu được sản phẩm gồm xà phòng (muối sodium của acid béo) và chất nào?',
    options: ['Glycerol', 'Glucose', 'Ethanol', 'Khí CO₂'],
    ans: 0,
    stepByStepHint: [
      'Viết sơ đồ: (RCOO)₃C₃H₅ + 3NaOH —(t°)→ 3RCOONa + C₃H₅(OH)₃.',
      'C₃H₅(OH)₃ chính là glycerol.'
    ],
    coreExplanation: 'Thủy phân chất béo trong môi trường kiềm (NaOH/KOH) xảy ra một chiều tạo muối của acid béo (xà phòng) và tái tạo alcohol đa chức glycerol.'
  },
  {
    id: 'drl_9_16', gameId: 'drill', grade: 9, chapterId: 'k9_c9', title: 'Glucose và phản ứng tráng bạc',
    topic: 'Carbohydrate (KHTN 9)',
    q: 'Đun nóng dung dịch glucose với AgNO₃ trong dung dịch NH₃ thấy xuất hiện lớp kim loại sáng bóng bám trên thành ống nghiệm. Kim loại đó là:',
    options: ['Bạc (Ag)', 'Đồng (Cu)', 'Nhôm (Al)', 'Kẽm (Zn)'],
    ans: 0,
    stepByStepHint: [
      'Phản ứng này gọi là phản ứng tráng bạc (tráng gương).',
      'Ion Ag⁺ bị glucose khử tạo kim loại Ag bám mịn lên thành thủy tinh.'
    ],
    coreExplanation: 'Glucose (C₆H₁₂O₆) có tính khử đặc trưng nên khử được ion Ag⁺ trong NH₃ thành Ag, được ứng dụng để tráng gương và ruột phích.'
  },
  {
    id: 'drl_9_17', gameId: 'drill', grade: 9, chapterId: 'k9_c9', title: 'Thủy phân Saccharose',
    topic: 'Carbohydrate (KHTN 9)',
    q: 'Khi thủy phân hoàn toàn saccharose (C₁₂H₂₂O₁₁) trong môi trường acid đun nóng thu được hai đường đơn nào?',
    options: ['Glucose và Fructose', 'Chỉ toàn Glucose', 'Tinh bột và Cellulose', 'Ethanol và CO₂'],
    ans: 0,
    stepByStepHint: [
      'Saccharose là disaccharide tạo từ 1 đơn vị α-glucose và 1 đơn vị β-fructose.',
      'C₁₂H₂₂O₁₁ + H₂O —(H⁺, t°)→ C₆H₁₂O₆ (glucose) + C₆H₁₂O₆ (fructose).'
    ],
    coreExplanation: 'Saccharose không có phản ứng tráng bạc trực tiếp nhưng dung dịch sau khi thủy phân bằng acid lại tráng bạc được nhờ tạo ra glucose và fructose.'
  },
  {
    id: 'drl_9_18', gameId: 'drill', grade: 9, chapterId: 'k9_c9', title: 'Nhận biết Protein bằng nhiệt & mùi khét',
    topic: 'Protein (KHTN 9)',
    q: 'Hiện tượng nào sau đây là đặc trưng của Protein (lòng trắng trứng, tơ tằm, len)?',
    options: ['Đông tụ khi đun nóng và khi đốt có mùi khét như tóc cháy', 'Tan vô hạn và chuyển xanh tím với I₂', 'Cháy ngọn lửa xanh không mùi', 'Không bị biến đổi khi gặp acid hoặc nhiệt độ cao'],
    ans: 0,
    stepByStepHint: [
      'Nhớ hiện tượng luộc trứng gà (lòng trắng đặc lại) và đốt sợi tơ tằm.',
      'Protein chứa nguyên tố N (và S) nên khi đốt có mùi khét đặc trưng.'
    ],
    coreExplanation: 'Dưới tác dụng của nhiệt, acid hoặc base mạnh, cấu trúc không gian của protein bị phá vỡ gây đông tụ; khi đốt cháy phân hủy tạo hợp chất chứa N có mùi khét.'
  },
  {
    id: 'drl_9_19', gameId: 'drill', grade: 9, chapterId: 'k9_c9', title: 'Phân loại Polymer thiên nhiên & tổng hợp',
    topic: 'Polymer (KHTN 9)',
    q: 'Dãy nào sau đây chỉ gồm các polymer THIÊN NHIÊN?',
    options: ['Tinh bột, cellulose, tơ tằm', 'Polyethylene (PE), PVC, tơ nylon', 'Tinh bột, nhựa PE, cao su buna', 'PVC, tơ tằm, cellulose'],
    ans: 0,
    stepByStepHint: [
      'Polymer thiên nhiên có sẵn trong thực vật, động vật (tinh bột, cellulose, tơ tằm, len, cao su thiên nhiên).',
      'PE, PVC, PP, nylon là polymer tổng hợp do con người chế tạo.'
    ],
    coreExplanation: 'Tinh bột và cellulose được tổng hợp tự nhiên nhờ quá trình quang hợp ở thực vật, còn tơ tằm là protein tự nhiên do con tằm tiết ra.'
  },
  {
    id: 'drl_9_20', gameId: 'drill', grade: 9, chapterId: 'k9_c9', title: 'Đúng/Sai: Rác thải nhựa (Polymer)',
    topic: 'Đúng / Sai — Polymer & Môi trường',
    q: 'Nhận định: "Các loại nhựa tổng hợp như PE, PP, PVC rất khó phân hủy sinh học nên biện pháp tối ưu là tái chế và giảm thiểu (3R) thay vì đốt bừa bãi." Nhận định này:',
    options: ['Đúng — Đốt nhựa (nhất là PVC) sinh khí độc HCl, dioxin gây ô nhiễm nặng', 'Sai — Nên đốt tất cả rác thải nhựa ở bãi rác lộ thiên', 'Sai — Túi nylon PE tự phân hủy hoàn toàn sau 1 tuần', 'Chỉ đúng với tinh bột'],
    ans: 0,
    stepByStepHint: [
      'Nhựa PE, PP, PVC có mạch carbon dài rất trơ về mặt hóa học nên mất hàng trăm năm phân hủy.',
      'PVC chứa chlorine nên khi đốt tạo khí độc hại cho sức khỏe và môi trường.'
    ],
    coreExplanation: 'Cấu trúc mạch đại phân tử bền vững khiến nhựa tổng hợp tồn tại hàng thế kỉ trong đất và biển; nguyên tắc 3R (Giảm thiểu – Tái sử dụng – Tái chế) là giải pháp bền vững nhất.'
  },
  // Game 10: Phòng Lab Nhận biết & Thuốc thử (6 bài lớp 9)
  {
    id: 'lab_9_1', gameId: 'lab', grade: 9, chapterId: 'k9_c6', title: 'Phân biệt kim loại Al và Fe',
    prompt: 'Phân biệt 2 ống nghiệm đựng bột kim loại mất nhãn: Al và Fe.',
    reagents: ['Dung dịch NaOH', 'Dung dịch HCl loãng', 'Nước cất (H₂O)', 'Dung dịch I₂'],
    correctReagent: 'Dung dịch NaOH',
    tubes: [
      { substance: 'Al', correctPhenom: 'Tan dần, sủi bọt khí không màu (H₂)', visual: { liquid: '#E0F2FE', precip: null, gas: true, mirror: false, badge: '↑ Khí H₂' } },
      { substance: 'Fe', correctPhenom: 'Không phản ứng, kim loại lắng đáy', visual: { liquid: '#F1F5F9', precip: '#64748B', gas: false, mirror: false, badge: 'Không tan' } },
    ],
    phenomPool: ['Tan dần, sủi bọt khí không màu (H₂)', 'Không phản ứng, kim loại lắng đáy', 'Tạo kết tủa nâu đỏ', 'Dung dịch hóa xanh lam'],
    stepByStepHint: [
      'Cả Al và Fe đều tác dụng với HCl loãng tạo khí H₂ nên HCl không phân biệt được.',
      'Chọn dung dịch kiềm NaOH: chỉ Al phản ứng giải phóng khí H₂ (2Al + 2NaOH + 2H₂O → 2NaAlO₂ + 3H₂↑).'
    ],
    coreExplanation: 'Lớp màng oxide và hydroxide của Al (Al₂O₃, Al(OH)₃) có tính lưỡng tính nên tan được trong dung dịch kiềm NaOH, còn Fe không phản ứng với NaOH.'
  },
  {
    id: 'lab_9_2', gameId: 'lab', grade: 9, chapterId: 'k9_c6', title: 'Phân biệt H₂SO₄, NaOH, NaCl',
    prompt: 'Phân biệt 3 dung dịch không màu mất nhãn: H₂SO₄, NaOH, NaCl.',
    reagents: ['Quỳ tím', 'Dung dịch AgNO₃', 'Dung dịch Na₂CO₃', 'Nước Br₂'],
    correctReagent: 'Quỳ tím',
    tubes: [
      { substance: 'H₂SO₄', correctPhenom: 'Làm quỳ tím hóa đỏ', visual: { liquid: '#FECACA', precip: null, gas: false, mirror: false, badge: 'Đỏ (Acid)' } },
      { substance: 'NaOH', correctPhenom: 'Làm quỳ tím hóa xanh', visual: { liquid: '#BFDBFE', precip: null, gas: false, mirror: false, badge: 'Xanh (Base)' } },
      { substance: 'NaCl', correctPhenom: 'Quỳ tím không đổi màu', visual: { liquid: '#EDE9FE', precip: null, gas: false, mirror: false, badge: 'Trung tính' } },
    ],
    phenomPool: ['Làm quỳ tím hóa đỏ', 'Làm quỳ tím hóa xanh', 'Quỳ tím không đổi màu', 'Xuất hiện kết tủa trắng'],
    stepByStepHint: [
      'Xác định môi trường từng chất: H₂SO₄ (acid), NaOH (base), NaCl (muối trung tính).',
      'Dùng chất chỉ thị quỳ tím phân biệt đồng thời cả 3 dung dịch chỉ trong 1 bước.'
    ],
    coreExplanation: 'Ion H⁺ trong dung dịch acid làm chất chỉ thị quỳ tím chuyển màu đỏ, ion OH⁻ trong dung dịch base chuyển sang xanh, còn NaCl trung hòa nên giữ nguyên màu tím.'
  },
  {
    id: 'lab_9_3', gameId: 'lab', grade: 9, chapterId: 'k9_c9', title: 'Phân biệt Hồ tinh bột & Glucose',
    prompt: 'Phân biệt 2 ống nghiệm đựng: Hồ tinh bột và dung dịch Glucose (C₆H₁₂O₆).',
    reagents: ['Dung dịch I₂', 'Quỳ tím', 'Dung dịch HCl', 'Dung dịch BaCl₂'],
    correctReagent: 'Dung dịch I₂',
    tubes: [
      { substance: 'Hồ tinh bột', correctPhenom: 'Xuất hiện màu xanh tím đặc trưng', visual: { liquid: '#4338CA', precip: null, gas: false, mirror: false, badge: 'Xanh tím' } },
      { substance: 'Glucose', correctPhenom: 'Không chuyển màu xanh tím', visual: { liquid: '#FEF3C7', precip: null, gas: false, mirror: false, badge: 'Màu vàng nhạt I₂' } },
    ],
    phenomPool: ['Xuất hiện màu xanh tím đặc trưng', 'Không chuyển màu xanh tím', 'Sủi bọt khí CO₂', 'Tạo kết tủa trắng'],
    stepByStepHint: [
      'Tìm thuốc thử đặc trưng nhất cho tinh bột trong chương trình KHTN 9.',
      'Nhỏ dung dịch iodine (I₂): hồ tinh bột lập tức chuyển màu xanh tím.'
    ],
    coreExplanation: 'Chuỗi xoắn amylose của phân tử tinh bột hấp phụ phân tử I₂ vào lõi xoắn tạo phức màu xanh tím; phân tử glucose mạch ngắn không có cấu trúc xoắn này.'
  },
  {
    id: 'lab_9_4', gameId: 'lab', grade: 9, chapterId: 'k9_c6', title: 'Phân biệt Na₂SO₄ và NaCl',
    prompt: 'Phân biệt 2 dung dịch muối không màu mất nhãn: Na₂SO₄ và NaCl.',
    reagents: ['Dung dịch BaCl₂', 'Quỳ tím', 'Dung dịch NaOH', 'Kim loại Cu'],
    correctReagent: 'Dung dịch BaCl₂',
    tubes: [
      { substance: 'Na₂SO₄', correctPhenom: 'Tạo kết tủa trắng (BaSO₄)', visual: { liquid: '#F8FAFC', precip: '#FFFFFF', gas: false, mirror: false, badge: '↓ Trắng BaSO₄' } },
      { substance: 'NaCl', correctPhenom: 'Không có hiện tượng xảy ra', visual: { liquid: '#F1F5F9', precip: null, gas: false, mirror: false, badge: 'Không hiện tượng' } },
    ],
    phenomPool: ['Tạo kết tủa trắng (BaSO₄)', 'Không có hiện tượng xảy ra', 'Sủi bọt khí không màu', 'Tạo kết tủa xanh lam'],
    stepByStepHint: [
      'Cả 2 muối đều có cation Na⁺ và môi trường trung tính → cần nhận biết gốc SO₄²⁻.',
      'Dùng dung dịch chứa Ba²⁺ (BaCl₂): chỉ Na₂SO₄ tạo kết tủa trắng bền BaSO₄↓.'
    ],
    coreExplanation: 'Ion Ba²⁺ kết hợp với gốc SO₄²⁻ tạo kết tủa trắng BaSO₄ không tan trong nước và acid, trong khi BaCl₂ và NaCl cùng chứa gốc Cl⁻ nên không phản ứng.'
  },
  {
    id: 'lab_9_5', gameId: 'lab', grade: 9, chapterId: 'k9_c7', title: 'Phân biệt khí Ethylene (C₂H₄) và Methane (CH₄)',
    prompt: 'Phân biệt 2 ống nghiệm khí không màu mất nhãn: Ethylene (C₂H₄) và Methane (CH₄).',
    reagents: ['Dung dịch nước Br₂', 'Quỳ tím ẩm', 'Dung dịch BaCl₂', 'Dung dịch NaOH'],
    correctReagent: 'Dung dịch nước Br₂',
    tubes: [
      { substance: 'C₂H₄', correctPhenom: 'Làm mất màu vàng nâu của nước Br₂', visual: { liquid: '#F8FAFC', precip: null, gas: false, mirror: false, badge: 'Mất màu Br₂' } },
      { substance: 'CH₄', correctPhenom: 'Không làm mất màu nước Br₂', visual: { liquid: '#FDBA74', precip: null, gas: false, mirror: false, badge: 'Giữ màu Br₂' } },
    ],
    phenomPool: ['Làm mất màu vàng nâu của nước Br₂', 'Không làm mất màu nước Br₂', 'Xuất hiện kết tủa trắng', 'Làm quỳ tím hóa đỏ'],
    stepByStepHint: [
      'Ethylene có liên kết đôi C=C dễ tham gia phản ứng cộng.',
      'Dẫn từng khí qua nước bromine: chỉ C₂H₄ làm mất màu vàng nâu của Br₂.'
    ],
    coreExplanation: 'Liên kết kém bền trong nối đôi C=C của ethylene cộng trực tiếp Br₂ tạo dibromoethane không màu; methane chỉ có liên kết đơn bền nên không phản ứng.'
  },
  {
    id: 'lab_9_6', gameId: 'lab', grade: 9, chapterId: 'k9_c8', title: 'Phân biệt Acetic acid & Ethylic alcohol',
    prompt: 'Phân biệt 2 chất lỏng không màu mất nhãn: Acetic acid (CH₃COOH) và Ethylic alcohol (C₂H₅OH).',
    reagents: ['Dung dịch Na₂CO₃', 'Kim loại Na', 'Dung dịch NaCl', 'Nước cất'],
    correctReagent: 'Dung dịch Na₂CO₃',
    tubes: [
      { substance: 'CH₃COOH', correctPhenom: 'Sủi bọt khí không màu (CO₂)', visual: { liquid: '#E0F2FE', precip: null, gas: true, mirror: false, badge: '↑ Khí CO₂' } },
      { substance: 'C₂H₅OH', correctPhenom: 'Không có hiện tượng sủi bọt khí', visual: { liquid: '#F1F5F9', precip: null, gas: false, mirror: false, badge: 'Không hiện tượng' } },
    ],
    phenomPool: ['Sủi bọt khí không màu (CO₂)', 'Không có hiện tượng sủi bọt khí', 'Tạo kết tủa xanh lam', 'Xuất hiện màu xanh tím'],
    stepByStepHint: [
      'Không dùng Na vì cả CH₃COOH và C₂H₅OH đều phản ứng với Na giải phóng khí H₂.',
      'Dùng muối carbonate (Na₂CO₃ hoặc đá vôi CaCO₃): chỉ CH₃COOH có tính acid mới sủi bọt khí CO₂.'
    ],
    coreExplanation: 'Nhóm –COOH của acetic acid phân li H⁺ đủ mạnh để đẩy H₂CO₃ (phân hủy thành CO₂↑ + H₂O) ra khỏi muối carbonate, còn nhóm –OH của alcohol trung tính nên không phản ứng.'
  },
];

