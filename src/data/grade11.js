import { DATA_BALANCE_GRADE_11 } from './balancingData';

// ==================== MODULE 3: DATA_GRADE_11 ====================
const RAW_DATA_GRADE_11 = [
  // Balance (16 PT — 8 Oxi hóa – Khử Nitrogen/Sulfur/Alkene + 8 Thường 11 KNTT)
  ...DATA_BALANCE_GRADE_11,
  // IR + MS (8 phổ lớp 11: Alcohol, Phenol, Aldehyde, Ketone, Carboxylic acid)
  {
    id: 'ir_11_ethanol', gameId: 'ir', grade: 11, chapterId: 'k11_c5', title: 'Ethanol (M⁺ = 46)',
    name: 'Ethanol (CH₃CH₂OH)', ms: 46,
    options: ['Ethanol (CH₃CH₂OH)', 'Propanone (CH₃COCH₃)', 'Acetic acid (CH₃COOH)', 'Ethylamine (CH₃CH₂NH₂)'],
    peaks: [
      { wn: 3340, depth: 62, width: 170, label: '–OH (tù, rộng)', note: 'Dao động O–H alcohol (3200–3650 cm⁻¹).' },
      { wn: 2960, depth: 46, width: 55, label: 'C–H (no)', note: 'Dao động C–H gốc alkyl.' },
      { wn: 1050, depth: 56, width: 45, label: 'C–O', note: 'Dao động C–O alcohol (1050–1300 cm⁻¹).' },
    ],
    stepByStepHint: [
      'Thấy mũi tù rộng rất rõ vùng 3340 cm⁻¹ và KHÔNG có mũi C=O (~1715 cm⁻¹).',
      'Đối chiếu đỉnh ion phân tử M⁺ = 46 → Ethanol (C₂H₅OH).'
    ],
    coreExplanation: 'Liên kết hydrogen liên phân tử giữa các nhóm –OH của alcohol làm dải hấp thụ O–H mở rộng và tù ở vùng 3200–3650 cm⁻¹.'
  },
  {
    id: 'ir_11_propanone', gameId: 'ir', grade: 11, chapterId: 'k11_c6', title: 'Propanone (M⁺ = 58)',
    name: 'Propanone / Acetone (CH₃COCH₃)', ms: 58,
    options: ['Ethanol (CH₃CH₂OH)', 'Propanone / Acetone (CH₃COCH₃)', 'Ethyl acetate (CH₃COOC₂H₅)', 'Propanal (CH₃CH₂CHO)'],
    peaks: [
      { wn: 2960, depth: 36, width: 50, label: 'C–H (no)', note: 'Dao động C–H nhóm –CH₃.' },
      { wn: 1715, depth: 82, width: 32, label: 'C=O (mạnh)', note: 'Mũi C=O ketone ở ~1715 cm⁻¹.' },
    ],
    stepByStepHint: [
      'Mũi nhọn mạnh 1715 cm⁻¹ báo hiệu nhóm carbonyl C=O.',
      'Không có cặp mũi C–H aldehyde ở 2720–2820 cm⁻¹ và M⁺ = 58 → Propanone.'
    ],
    coreExplanation: 'Nhóm carbonyl (C=O) có độ phân cực lớn tạo mũi hấp thụ cường độ rất mạnh, sắc nhọn quanh 1715 cm⁻¹; ketone không có liên kết C–H gắn trực tiếp vào C=O.'
  },
  {
    id: 'ir_11_acetic', gameId: 'ir', grade: 11, chapterId: 'k11_c6', title: 'Acetic acid (M⁺ = 60)',
    name: 'Acetic acid (CH₃COOH)', ms: 60,
    options: ['Acetic acid (CH₃COOH)', 'Ethanol (CH₃CH₂OH)', 'Ethyl acetate (CH₃COOC₂H₅)', 'Propanal (CH₃CH₂CHO)'],
    peaks: [
      { wn: 3000, depth: 64, width: 320, label: '–OH acid (rất rộng)', note: 'Dải cực rộng 2500–3300 cm⁻¹ đặc trưng carboxylic acid.' },
      { wn: 1715, depth: 80, width: 35, label: 'C=O', note: 'Mũi C=O mạnh vùng 1700–1725 cm⁻¹.' },
    ],
    stepByStepHint: [
      'Tìm đồng thời 2 dấu hiệu: dải –OH trải cực rộng 2500–3300 cm⁻¹ và mũi C=O 1715 cm⁻¹.',
      'Khớp M⁺ = 60 → Acetic acid (CH₃COOH).'
    ],
    coreExplanation: 'Carboxylic acid tạo liên kết hydrogen dạng dimer rất bền giữa hai nhóm –COOH nên dải hấp thụ O–H dịch về số sóng thấp và rộng bất thường (2500–3300 cm⁻¹).'
  },
  {
    id: 'ir_11_propanal', gameId: 'ir', grade: 11, chapterId: 'k11_c6', title: 'Propanal (M⁺ = 58)',
    name: 'Propanal (CH₃CH₂CHO)', ms: 58,
    options: ['Propanone (CH₃COCH₃)', 'Propanal (CH₃CH₂CHO)', 'Ethanol (CH₃CH₂OH)', 'Ethylamine (CH₃CH₂NH₂)'],
    peaks: [
      { wn: 2820, depth: 40, width: 28, label: 'C–H aldehyde (1)', note: 'Cặp mũi đôi Fermi của nhóm –CHO.' },
      { wn: 2720, depth: 42, width: 28, label: 'C–H aldehyde (2)', note: 'Mũi 2720 cm⁻¹ giúp phân biệt aldehyde với ketone cùng M = 58!' },
      { wn: 1725, depth: 80, width: 32, label: 'C=O aldehyde', note: 'Mũi C=O mạnh ở ~1725 cm⁻¹.' },
    ],
    stepByStepHint: [
      'Cùng M⁺ = 58 với propanone nhưng soi vùng 2720–2820 cm⁻¹ có cặp mũi đôi C–H.',
      'Kết hợp mũi C=O (1725 cm⁻¹) → xác nhận Propanal.'
    ],
    coreExplanation: 'Liên kết C–H trong nhóm –CHO bị nhóm C=O hút electron làm yếu đi so với C–H alkane, xuất hiện cặp mũi đặc trưng ở 2720 & 2820 cm⁻¹.'
  },
  {
    id: 'ir_11_phenol', gameId: 'ir', grade: 11, chapterId: 'k11_c5', title: 'Phenol (M⁺ = 94)',
    name: 'Phenol (C₆H₅OH)', ms: 94,
    options: ['Phenol (C₆H₅OH)', 'Benzaldehyde (C₆H₅CHO)', 'Benzoic acid (C₆H₅COOH)', 'Butan-1-ol (C₄H₉OH)'],
    peaks: [
      { wn: 3350, depth: 66, width: 165, label: '–OH phenol (rộng)', note: 'Dao động O–H vùng 3200–3650 cm⁻¹, KHÔNG có mũi C=O.' },
      { wn: 1600, depth: 52, width: 32, label: 'C=C vòng thơm', note: 'Mũi dao động khung vòng benzene (1600 & 1500 cm⁻¹).' },
      { wn: 1230, depth: 64, width: 42, label: 'C–O phenol', note: 'Mũi C–O gắn vòng thơm mạnh quanh 1230 cm⁻¹.' },
    ],
    stepByStepHint: [
      'Có dải –OH rộng ở 3350 cm⁻¹ và mũi vòng thơm 1600 cm⁻¹, hoàn toàn không có mũi C=O (~1700 cm⁻¹).',
      'Khớp đỉnh ion phân tử M⁺ = 94 → Phenol (C₆H₅OH).'
    ],
    coreExplanation: 'Phenol có nhóm –OH liên kết trực tiếp với vòng benzene (tạo mũi C–O dịch lên ~1230 cm⁻¹ do liên hợp) và không chứa nhóm carbonyl C=O.'
  },
  {
    id: 'ir_11_butanone', gameId: 'ir', grade: 11, chapterId: 'k11_c6', title: 'Butanone (M⁺ = 72)',
    name: 'Butanone (CH₃COCH₂CH₃)', ms: 72,
    options: ['Butanone (CH₃COCH₂CH₃)', 'Butanal (CH₃CH₂CH₂CHO)', 'Butan-1-ol (C₄H₉OH)', 'Propanoic acid (C₂H₅COOH)'],
    peaks: [
      { wn: 2975, depth: 44, width: 55, label: 'C–H (alkyl)', note: 'Dao động C–H gốc hydrocarbon no, không có mũi 2720 cm⁻¹.' },
      { wn: 1718, depth: 84, width: 30, label: 'C=O ketone', note: 'Mũi C=O cực mạnh và sắc nhọn tại 1718 cm⁻¹.' },
      { wn: 1170, depth: 45, width: 40, label: 'C–C(=O)–C', note: 'Dao động khung ketone.' },
    ],
    stepByStepHint: [
      'Cả butanone và butanal đều có M⁺ = 72 và mũi C=O (~1718 cm⁻¹).',
      'Không có cặp mũi C–H aldehyde ở 2720–2820 cm⁻¹ và không có –OH → Butanone.'
    ],
    coreExplanation: 'Phổ MS cho biết phân tử khối M = 72 (C₄H₈O), còn phổ IR loại trừ nhóm –CHO (vắng cặp mũi 2720–2820 cm⁻¹) để khẳng định đồng phân ketone.'
  },
  {
    id: 'ir_11_benzaldehyde', gameId: 'ir', grade: 11, chapterId: 'k11_c6', title: 'Benzaldehyde (M⁺ = 106)',
    name: 'Benzaldehyde (C₆H₅CHO)', ms: 106,
    options: ['Benzaldehyde (C₆H₅CHO)', 'Phenol (C₆H₅OH)', 'Acetophenone (C₆H₅COCH₃)', 'Propanoic acid (C₂H₅COOH)'],
    peaks: [
      { wn: 2820, depth: 38, width: 26, label: 'C–H aldehyde (1)', note: 'Mũi C–H nhóm –CHO ở 2820 cm⁻¹.' },
      { wn: 2735, depth: 40, width: 26, label: 'C–H aldehyde (2)', note: 'Mũi 2735 cm⁻¹ xác nhận chắc chắn chức aldehyde.' },
      { wn: 1700, depth: 82, width: 32, label: 'C=O liên hợp', note: 'C=O liên hợp vòng thơm hơi hạ số sóng về ~1700 cm⁻¹.' },
      { wn: 1595, depth: 50, width: 30, label: 'C=C thơm', note: 'Mũi khung vòng benzene.' },
    ],
    stepByStepHint: [
      'Nhận diện cặp mũi đôi C–H đặc trưng aldehyde ở 2820 & 2735 cm⁻¹ kèm C=O mạnh 1700 cm⁻¹.',
      'Khớp M⁺ = 106 (và mũi vòng thơm 1595 cm⁻¹) → Benzaldehyde.'
    ],
    coreExplanation: 'Sự liên hợp giữa nối đôi C=O và vòng benzene làm giảm nhẹ bậc liên kết C=O nên mũi hấp thụ dịch từ ~1725 cm⁻¹ xuống ~1700 cm⁻¹.'
  },
  {
    id: 'ir_11_propanoic', gameId: 'ir', grade: 11, chapterId: 'k11_c6', title: 'Propanoic acid (M⁺ = 74)',
    name: 'Propanoic acid (CH₃CH₂COOH)', ms: 74,
    options: ['Propanoic acid (CH₃CH₂COOH)', 'Butan-1-ol (C₄H₉OH)', 'Butanone (CH₃COCH₂CH₃)', 'Butanal (C₃H₇CHO)'],
    peaks: [
      { wn: 2980, depth: 66, width: 310, label: '–OH acid (cực rộng)', note: 'Dải O–H phủ trùm vùng 2500–3300 cm⁻¹ của –COOH.' },
      { wn: 1712, depth: 82, width: 34, label: 'C=O acid', note: 'Mũi C=O cực mạnh quanh 1712 cm⁻¹.' },
      { wn: 1240, depth: 58, width: 42, label: 'C–O acid', note: 'Dao động hóa trị C–O của nhóm carboxyl.' },
    ],
    stepByStepHint: [
      'M⁺ = 74 có thể là C₄H₁₀O (alcohol) hoặc C₃H₆O₂ (acid/ester).',
      'Sự có mặt đồng thời của dải –OH siêu rộng 2500–3300 cm⁻¹ và mũi C=O 1712 cm⁻¹ khẳng định Propanoic acid.'
    ],
    coreExplanation: 'Phổ IR phân biệt cực sắc giữa alcohol (–OH ở 3200–3650, không C=O) và carboxylic acid (–OH cực rộng 2500–3300 + C=O ~1712 cm⁻¹) dù có cùng phân tử khối M = 74.'
  },
  {
    id: 'ir_11_benzyl_alcohol', gameId: 'ir', grade: 11, chapterId: 'k11_c5', lesson: 'k11_b20', difficulty: 4,
    title: 'Benzyl alcohol (C₆H₅CH₂OH · M⁺ = 108) vs Anisole',
    name: 'Benzyl alcohol (C₆H₅CH₂OH)', ms: 108,
    options: ['Benzyl alcohol (C₆H₅CH₂OH)', 'Anisole (C₆H₅OCH₃)', 'Phenol (C₆H₅OH)', 'Benzaldehyde (C₆H₅CHO)'],
    peaks: [
      { wn: 3340, depth: 66, width: 170, label: '–OH alcohol (tù, rộng)', note: 'Dải O–H 3200–3650 cm⁻¹ giúp loại ngay ether (Anisole, M = 108)!' },
      { wn: 1600, depth: 46, width: 32, label: 'C=C vòng thơm', note: 'Dao động khung vòng benzene C₆H₅–.' },
      { wn: 1030, depth: 62, width: 42, label: 'C–O alcohol bậc I', note: 'Liên kết C–O gắn trên nhóm –CH₂– (gần 1050 cm⁻¹, thấp hơn C–O phenol 1230 cm⁻¹).' },
    ],
    stepByStepHint: [
      'Đỉnh M⁺ = 108 khớp với công thức C₇H₈O (có thể là Benzyl alcohol, Cresol hoặc Anisole).',
      'Thấy dải tù rộng –OH (3340 cm⁻¹) ⇒ loại Anisole (ether C₆H₅OCH₃); mũi C–O nằm quanh 1030 cm⁻¹ đặc trưng nhóm –CH₂OH.',
    ],
    coreExplanation: 'Cặp đồng phân cùng C₇H₈O (M⁺ = 108) thường ra đề TN THPT: Benzyl alcohol có dải –OH rộng ở 3200–3650 cm⁻¹, trong khi ether (Anisole) hoàn toàn vắng mũi này.',
  },
  // Isomer / CTCT Lớp 11 (chuẩn hóa theo từng bài curriculumKNTT.js, ≥ 5 ví dụ/bài)
  // --- Bài 15: Alkane (6 ví dụ) ---
  {
    id: 'iso_11_b15_c4h10', gameId: 'isomer', grade: 11, chapterId: 'k11_c4', lesson: 'k11_b15',
    title: 'C₄H₁₀ (Butane – 2 ĐP)', substanceName: 'butane hoặc 2-methylpropane', exactMatch: false,
    formula: 'C₄H₁₀', target: 2, C: 4, H: 10, O: 0, N: 0, acyclic: true,
    desc: 'Săn đủ 2 đồng phân mạch carbon của butane (C₄H₁₀): mạch thẳng và mạch nhánh.',
    stepByStepHint: [
      'Mạch thẳng 4 C: butane (CH₃–CH₂–CH₂–CH₃).',
      'Mạch chính 3 C + 1 nhánh –CH₃ ở C2: 2-methylpropane.'
    ],
    coreExplanation: 'Từ C₄H₁₀ trở đi, alkane bắt đầu xuất hiện đồng phân mạch carbon (không phân nhánh và phân nhánh).',
    sample: () => ({
      nodes: [{ id: 'c1', el: 'C', x: 105, y: 175 }, { id: 'c2', el: 'C', x: 205, y: 175 }, { id: 'c3', el: 'C', x: 305, y: 175 }, { id: 'c4', el: 'C', x: 405, y: 175 }],
      edges: [{ id: 'e1', from: 'c1', to: 'c2', type: 'single' }, { id: 'e2', from: 'c2', to: 'c3', type: 'single' }, { id: 'e3', from: 'c3', to: 'c4', type: 'single' }],
    }),
  },
  {
    id: 'iso_11_c5h12', gameId: 'isomer', grade: 11, chapterId: 'k11_c4', lesson: 'k11_b15',
    title: 'C₅H₁₂ (Pentane – 3 ĐP)', substanceName: 'pentane hoặc đồng phân C₅H₁₂', exactMatch: false,
    formula: 'C₅H₁₂', target: 3, C: 5, H: 12, O: 0, N: 0, acyclic: true,
    desc: 'Săn đủ 3 đồng phân mạch carbon của pentane (C₅H₁₂).',
    stepByStepHint: [
      'Mạch thẳng 5C (pentane).',
      'Mạch chính 4C + 1 nhánh –CH₃ ở C2 (2-methylbutane).',
      'Mạch chính 3C + 2 nhánh –CH₃ cùng ở C2 (2,2-dimethylpropane).'
    ],
    coreExplanation: 'Alkane chỉ chứa liên kết đơn C–C, C–H (bậc bất bão hòa k = 0) nên chỉ có đồng phân mạch carbon (pentane, 2-methylbutane, 2,2-dimethylpropane).',
    sample: () => ({
      nodes: [{ id: 'c1', el: 'C', x: 130, y: 175 }, { id: 'c2', el: 'C', x: 230, y: 175 }, { id: 'c3', el: 'C', x: 330, y: 175 }, { id: 'c4', el: 'C', x: 230, y: 90 }, { id: 'c5', el: 'C', x: 230, y: 260 }],
      edges: [{ id: 'e1', from: 'c1', to: 'c2', type: 'single' }, { id: 'e2', from: 'c2', to: 'c3', type: 'single' }, { id: 'e3', from: 'c2', to: 'c4', type: 'single' }, { id: 'e4', from: 'c2', to: 'c5', type: 'single' }],
    }),
  },
  {
    id: 'iso_11_b15_2me_propane', gameId: 'isomer', grade: 11, chapterId: 'k11_c4', lesson: 'k11_b15',
    title: '2-methylpropane (Isobutane)', substanceName: '2-methylpropane', exactMatch: true,
    formula: 'C₄H₁₀', target: 1, C: 4, H: 10, O: 0, N: 0, acyclic: true,
    desc: 'Vẽ đúng CTCT của 2-methylpropane (CH₃–CH(CH₃)–CH₃).',
    stepByStepHint: [
      'Lập mạch chính 3 C liên tiếp.',
      'Gắn thêm 1 C làm nhánh tại vị trí C2 (nguyên tử C ở giữa).'
    ],
    coreExplanation: '2-methylpropane (isobutane) là đồng phân mạch nhánh của butane, có nhiệt độ sôi thấp hơn butane do diện tích tiếp xúc phân tử nhỏ hơn.',
    sample: () => ({
      nodes: [{ id: 'c1', el: 'C', x: 145, y: 190 }, { id: 'c2', el: 'C', x: 245, y: 190 }, { id: 'c3', el: 'C', x: 345, y: 190 }, { id: 'c4', el: 'C', x: 245, y: 100 }],
      edges: [{ id: 'e1', from: 'c1', to: 'c2', type: 'single' }, { id: 'e2', from: 'c2', to: 'c3', type: 'single' }, { id: 'e3', from: 'c2', to: 'c4', type: 'single' }],
    }),
  },
  {
    id: 'iso_11_b15_2me_butane', gameId: 'isomer', grade: 11, chapterId: 'k11_c4', lesson: 'k11_b15',
    title: '2-methylbutane (Isopentane)', substanceName: '2-methylbutane', exactMatch: true,
    formula: 'C₅H₁₂', target: 1, C: 5, H: 12, O: 0, N: 0, acyclic: true,
    desc: 'Vẽ đúng CTCT của 2-methylbutane: mạch chính 4 C và nhánh –CH₃ ở C2.',
    stepByStepHint: [
      'Vẽ mạch chính 4 C (C1–C2–C3–C4).',
      'Gắn 1 nhánh –CH₃ vào nguyên tử C2 (không gắn ở C1 vì sẽ kéo dài mạch thành pentane).'
    ],
    coreExplanation: '2-methylbutane (isopentane) là một trong 3 đồng phân của C₅H₁₂ với 1 mạch chính 4 C và 1 nhánh methyl.',
    sample: () => ({
      nodes: [{ id: 'c1', el: 'C', x: 115, y: 190 }, { id: 'c2', el: 'C', x: 210, y: 190 }, { id: 'c3', el: 'C', x: 305, y: 190 }, { id: 'c4', el: 'C', x: 400, y: 190 }, { id: 'c5', el: 'C', x: 210, y: 100 }],
      edges: [{ id: 'e1', from: 'c1', to: 'c2', type: 'single' }, { id: 'e2', from: 'c2', to: 'c3', type: 'single' }, { id: 'e3', from: 'c3', to: 'c4', type: 'single' }, { id: 'e4', from: 'c2', to: 'c5', type: 'single' }],
    }),
  },
  {
    id: 'iso_11_b15_22dime_propane', gameId: 'isomer', grade: 11, chapterId: 'k11_c4', lesson: 'k11_b15',
    title: '2,2-dimethylpropane (Neopentane)', substanceName: '2,2-dimethylpropane', exactMatch: true,
    formula: 'C₅H₁₂', target: 1, C: 5, H: 12, O: 0, N: 0, acyclic: true,
    desc: 'Vẽ đúng CTCT của 2,2-dimethylpropane: C trung tâm gắn 4 nhóm –CH₃ xung quanh.',
    stepByStepHint: [
      'Đặt 1 C trung tâm, dựng mạch chính 3 C.',
      'Gắn thêm cả 2 C còn lại vào C ở giữa (C2) tạo hình chữ thập.'
    ],
    coreExplanation: '2,2-dimethylpropane (neopentane) chứa một C bậc IV ở trung tâm, khi thế Cl₂ theo tỉ lệ 1:1 chỉ cho duy nhất 1 sản phẩm thế monochloro.',
    sample: () => ({
      nodes: [{ id: 'c1', el: 'C', x: 155, y: 185 }, { id: 'c2', el: 'C', x: 255, y: 185 }, { id: 'c3', el: 'C', x: 355, y: 185 }, { id: 'c4', el: 'C', x: 255, y: 95 }, { id: 'c5', el: 'C', x: 255, y: 275 }],
      edges: [{ id: 'e1', from: 'c1', to: 'c2', type: 'single' }, { id: 'e2', from: 'c2', to: 'c3', type: 'single' }, { id: 'e3', from: 'c2', to: 'c4', type: 'single' }, { id: 'e4', from: 'c2', to: 'c5', type: 'single' }],
    }),
  },
  {
    id: 'iso_11_c6h14', gameId: 'isomer', grade: 11, chapterId: 'k11_c4', lesson: 'k11_b15',
    title: 'C₆H₁₄ (Hexane – 5 ĐP nhánh)', substanceName: '2,3-dimethylbutane hoặc đồng phân C₆H₁₄', exactMatch: false,
    formula: 'C₆H₁₄', target: 5, C: 6, H: 14, O: 0, N: 0, acyclic: true,
    desc: 'Săn đủ 5 đồng phân mạch carbon của hexane (C₆H₁₄) — mạch 6C, 5C và 4C.',
    stepByStepHint: [
      'Mạch thẳng 6C (1 ĐP): hexane.',
      'Mạch chính 5C + 1 nhánh –CH₃ (2 ĐP): gắn ở C2 (2-methylpentane) và C3 (3-methylpentane).',
      'Mạch chính 4C + 2 nhánh –CH₃ (2 ĐP): 2,2-dimethylbutane và 2,3-dimethylbutane.'
    ],
    coreExplanation: 'Càng tăng số nguyên tử carbon, số đồng phân mạch carbon của alkane tăng rất nhanh theo tổ hợp phân nhánh (C₄: 2, C₅: 3, C₆: 5 đồng phân).',
    sample: () => ({
      nodes: [
        { id: 'c1', el: 'C', x: 100, y: 185 }, { id: 'c2', el: 'C', x: 195, y: 185 },
        { id: 'c3', el: 'C', x: 290, y: 185 }, { id: 'c4', el: 'C', x: 385, y: 185 },
        { id: 'c5', el: 'C', x: 195, y: 95 }, { id: 'c6', el: 'C', x: 290, y: 95 },
      ],
      edges: [
        { id: 'e1', from: 'c1', to: 'c2', type: 'single' }, { id: 'e2', from: 'c2', to: 'c3', type: 'single' },
        { id: 'e3', from: 'c3', to: 'c4', type: 'single' }, { id: 'e4', from: 'c2', to: 'c5', type: 'single' },
        { id: 'e5', from: 'c3', to: 'c6', type: 'single' },
      ],
    }),
  },

  // --- Bài 16: Hydrocarbon không no (8 ví dụ) ---
  {
    id: 'iso_11_c4h8', gameId: 'isomer', grade: 11, chapterId: 'k11_c4', lesson: 'k11_b16',
    title: 'C₄H₈ (Alkene – 3 ĐP cấu tạo)', substanceName: 'but-2-ene hoặc alkene C₄H₈', exactMatch: false,
    formula: 'C₄H₈ (alkene)', target: 3, C: 4, H: 8, O: 0, N: 0, acyclic: true,
    desc: 'Săn đủ 3 đồng phân cấu tạo mạch hở (alkene) của C₄H₈.',
    stepByStepHint: [
      'Mạch thẳng 4C, đặt nối đôi ở đầu (but-1-ene) và ở giữa (but-2-ene).',
      'Mạch nhánh 3C + 1 nhánh –CH₃, đặt 1 nối đôi (2-methylpropene).'
    ],
    coreExplanation: 'C₄H₈ có k = 1 (1 liên kết đôi C=C ở mạch hở) nên vừa có đồng phân vị trí liên kết đôi vừa có đồng phân mạch carbon.',
    sample: () => ({
      nodes: [{ id: 'c1', el: 'C', x: 100, y: 175 }, { id: 'c2', el: 'C', x: 205, y: 175 }, { id: 'c3', el: 'C', x: 310, y: 175 }, { id: 'c4', el: 'C', x: 415, y: 175 }],
      edges: [{ id: 'e1', from: 'c1', to: 'c2', type: 'single' }, { id: 'e2', from: 'c2', to: 'c3', type: 'double' }, { id: 'e3', from: 'c3', to: 'c4', type: 'single' }],
    }),
  },
  {
    id: 'iso_11_b16_c5h10', gameId: 'isomer', grade: 11, chapterId: 'k11_c4', lesson: 'k11_b16',
    title: 'C₅H₁₀ (Alkene – 5 ĐP cấu tạo)', substanceName: 'pent-1-ene hoặc alkene C₅H₁₀', exactMatch: false,
    formula: 'C₅H₁₀ (alkene)', target: 5, C: 5, H: 10, O: 0, N: 0, acyclic: true,
    desc: 'Săn đủ 5 đồng phân cấu tạo mạch hở (alkene) của C₅H₁₀ (2 mạch thẳng + 3 mạch nhánh).',
    stepByStepHint: [
      'Mạch thẳng 5C (2 ĐP): pent-1-ene và pent-2-ene.',
      'Mạch nhánh 4C + 1 nhánh –CH₃ (3 ĐP): 2-methylbut-1-ene, 3-methylbut-1-ene và 2-methylbut-2-ene.'
    ],
    coreExplanation: 'Khi giữ k = 1 và mạch hở với 5 nguyên tử C, C₅H₁₀ có 5 đồng phân cấu tạo alkene (trong đó pent-2-ene còn có đồng phân hình học cis/trans).',
    sample: () => ({
      nodes: [{ id: 'c1', el: 'C', x: 85, y: 185 }, { id: 'c2', el: 'C', x: 185, y: 185 }, { id: 'c3', el: 'C', x: 285, y: 185 }, { id: 'c4', el: 'C', x: 385, y: 185 }, { id: 'c5', el: 'C', x: 485, y: 185 }],
      edges: [{ id: 'e1', from: 'c1', to: 'c2', type: 'double' }, { id: 'e2', from: 'c2', to: 'c3', type: 'single' }, { id: 'e3', from: 'c3', to: 'c4', type: 'single' }, { id: 'e4', from: 'c4', to: 'c5', type: 'single' }],
    }),
  },
  {
    id: 'iso_11_b16_but1ene', gameId: 'isomer', grade: 11, chapterId: 'k11_c4', lesson: 'k11_b16',
    title: 'But-1-ene (CH₂=CH–CH₂–CH₃)', substanceName: 'but-1-ene', exactMatch: true,
    formula: 'C₄H₈', target: 1, C: 4, H: 8, O: 0, N: 0, acyclic: true,
    desc: 'Vẽ đúng CTCT của but-1-ene (nối đôi C=C ở đầu mạch 4 C).',
    stepByStepHint: [
      'Vẽ mạch thẳng 4 C.',
      'Đặt liên kết đôi C1=C2 tại đầu mạch.'
    ],
    coreExplanation: 'But-1-ene có nối đôi C=C đầu mạch; khi cộng HBr tuân theo quy tắc Markovnikov cho sản phẩm chính 2-bromobutane.',
    sample: () => ({
      nodes: [{ id: 'c1', el: 'C', x: 100, y: 175 }, { id: 'c2', el: 'C', x: 205, y: 175 }, { id: 'c3', el: 'C', x: 310, y: 175 }, { id: 'c4', el: 'C', x: 415, y: 175 }],
      edges: [{ id: 'e1', from: 'c1', to: 'c2', type: 'double' }, { id: 'e2', from: 'c2', to: 'c3', type: 'single' }, { id: 'e3', from: 'c3', to: 'c4', type: 'single' }],
    }),
  },
  {
    id: 'iso_11_but2ene_cis_trans', gameId: 'isomer', grade: 11, chapterId: 'k11_c4', lesson: 'k11_b16',
    title: 'But-2-ene (Đồng phân cis / trans)', substanceName: 'but-2-ene', exactMatch: true,
    formula: 'CH₃–CH=CH–CH₃ (cis/trans)', target: 1, C: 4, H: 8, O: 0, N: 0, acyclic: true, requireGroup: 'cis-trans-but2ene',
    desc: 'Vẽ đúng đồng phân alkene duy nhất của C₄H₈ CÓ đồng phân hình học cis–trans (but-2-ene).',
    stepByStepHint: [
      'Điều kiện có đồng phân hình học ở C(ab)=C(cd): a ≠ b và c ≠ d.',
      'Đặt mạch 4C thẳng và cho liên kết đôi C=C vào giữa (C2=C3) để mỗi C nối đôi gắn 1 H và 1 –CH₃.'
    ],
    coreExplanation: 'Liên kết π trong C=C cản trở sự quay tự do quanh trục C–C. Trong but-2-ene, mỗi C nối đôi đều gắn 2 nhóm khác nhau (–H ≠ –CH₃) nên tồn tại đồng phân cis (cùng phía) và trans (khác phía).',
    sample: () => ({
      nodes: [{ id: 'c1', el: 'C', x: 120, y: 125 }, { id: 'c2', el: 'C', x: 205, y: 205 }, { id: 'c3', el: 'C', x: 315, y: 205 }, { id: 'c4', el: 'C', x: 400, y: 125 }],
      edges: [{ id: 'e1', from: 'c1', to: 'c2', type: 'single' }, { id: 'e2', from: 'c2', to: 'c3', type: 'double' }, { id: 'e3', from: 'c3', to: 'c4', type: 'single' }],
    }),
  },
  {
    id: 'iso_11_c4h6', gameId: 'isomer', grade: 11, chapterId: 'k11_c4', lesson: 'k11_b16',
    title: 'C₄H₆ (Alkyne – 2 ĐP)', substanceName: 'but-1-yne hoặc but-2-yne', exactMatch: false,
    formula: 'C₄H₆ (Alkyne)', target: 2, C: 4, H: 6, O: 0, N: 0, acyclic: true, requireGroup: 'alkyne',
    desc: 'Săn đủ 2 đồng phân ALKYNE (có nối ba ≡) của C₄H₆: but-1-yne và but-2-yne.',
    stepByStepHint: [
      'Nối mạch thẳng 4C bằng công cụ Đơn (—), rồi chọn công cụ Ba (≡) nối C1≡C2 tạo but-1-yne.',
      'Chuyển liên kết ba vào giữa mạch (C2≡C3) tạo but-2-yne.'
    ],
    coreExplanation: 'Alkyne chứa 1 liên kết ba C≡C (k = 2); riêng đồng phân alk-1-yne (but-1-yne) có nguyên tử H linh động ở đầu mạch nên tạo kết tủa vàng nhạt với AgNO₃/NH₃.',
    sample: () => ({
      nodes: [{ id: 'c1', el: 'C', x: 100, y: 175 }, { id: 'c2', el: 'C', x: 205, y: 175 }, { id: 'c3', el: 'C', x: 310, y: 175 }, { id: 'c4', el: 'C', x: 415, y: 175 }],
      edges: [{ id: 'e1', from: 'c1', to: 'c2', type: 'triple' }, { id: 'e2', from: 'c2', to: 'c3', type: 'single' }, { id: 'e3', from: 'c3', to: 'c4', type: 'single' }],
    }),
  },
  {
    id: 'iso_11_b16_propyne', gameId: 'isomer', grade: 11, chapterId: 'k11_c4', lesson: 'k11_b16',
    title: 'Propyne (CH≡C–CH₃)', substanceName: 'propyne', exactMatch: true,
    formula: 'C₃H₄', target: 1, C: 3, H: 4, O: 0, N: 0, acyclic: true, requireGroup: 'alkyne',
    desc: 'Vẽ đúng CTCT của propyne (CH≡C–CH₃): 3 C chứa 1 liên kết ba.',
    stepByStepHint: [
      'Đặt 3 nguyên tử C thành mạch thẳng.',
      'Nối ba (≡) cặp C1≡C2 và nối đơn (—) cặp C2–C3.'
    ],
    coreExplanation: 'Propyne thuộc nhóm alk-1-yne, nguyên tử H gắn với C≡ có tính linh động nên tạo kết tủa vàng với dung dịch AgNO₃ trong NH₃.',
    sample: () => ({
      nodes: [{ id: 'c1', el: 'C', x: 155, y: 175 }, { id: 'c2', el: 'C', x: 265, y: 175 }, { id: 'c3', el: 'C', x: 375, y: 175 }],
      edges: [{ id: 'e1', from: 'c1', to: 'c2', type: 'triple' }, { id: 'e2', from: 'c2', to: 'c3', type: 'single' }],
    }),
  },
  {
    id: 'iso_11_b16_but1yne', gameId: 'isomer', grade: 11, chapterId: 'k11_c4', lesson: 'k11_b16',
    title: 'But-1-yne (CH≡C–CH₂–CH₃)', substanceName: 'but-1-yne', exactMatch: true,
    formula: 'C₄H₆', target: 1, C: 4, H: 6, O: 0, N: 0, acyclic: true, requireGroup: 'alkyne',
    desc: 'Vẽ đúng CTCT của but-1-yne (nối ba C≡C ở vị trí đầu mạch 4 C).',
    stepByStepHint: [
      'Đặt mạch thẳng 4 C.',
      'Chọn công cụ Ba (≡) nối C1≡C2 và Đơn (—) nối C2–C3–C4.'
    ],
    coreExplanation: 'Khác với but-2-yne, but-1-yne vẫn còn nhóm ≡C–H nên cho kết tủa vàng nhạt với AgNO₃/NH₃.',
    sample: () => ({
      nodes: [{ id: 'c1', el: 'C', x: 100, y: 175 }, { id: 'c2', el: 'C', x: 205, y: 175 }, { id: 'c3', el: 'C', x: 310, y: 175 }, { id: 'c4', el: 'C', x: 415, y: 175 }],
      edges: [{ id: 'e1', from: 'c1', to: 'c2', type: 'triple' }, { id: 'e2', from: 'c2', to: 'c3', type: 'single' }, { id: 'e3', from: 'c3', to: 'c4', type: 'single' }],
    }),
  },
  {
    id: 'iso_11_c5h8', gameId: 'isomer', grade: 11, chapterId: 'k11_c4', lesson: 'k11_b16',
    title: 'C₅H₈ (Alkyne – 3 ĐP)', substanceName: '3-methylbut-1-yne hoặc alkyne C₅H₈', exactMatch: false,
    formula: 'C₅H₈ (Alkyne)', target: 3, C: 5, H: 8, O: 0, N: 0, acyclic: true, requireGroup: 'alkyne',
    desc: 'Săn đủ 3 đồng phân ALKYNE của C₅H₈ (pent-1-yne, pent-2-yne, 3-methylbut-1-yne).',
    stepByStepHint: [
      'Mạch thẳng 5C: đặt nối ba C≡C ở vị trí C1 (pent-1-yne) và C2 (pent-2-yne).',
      'Mạch nhánh 4C + 1 nhánh –CH₃ ở C3, nối ba ở C1 (3-methylbut-1-yne; chú ý C nối ba không thể gắn thêm nhánh vì đủ hóa trị IV).'
    ],
    coreExplanation: 'Do mỗi C trong nối ba C≡C đã dùng hết 3 hóa trị nên chỉ còn tối đa 1 liên kết đơn nữa; từ C₅ trở đi alkyne mới bắt đầu xuất hiện đồng phân mạch nhánh.',
    sample: () => ({
      nodes: [
        { id: 'c1', el: 'C', x: 95, y: 185 }, { id: 'c2', el: 'C', x: 195, y: 185 },
        { id: 'c3', el: 'C', x: 295, y: 185 }, { id: 'c4', el: 'C', x: 395, y: 185 },
        { id: 'c5', el: 'C', x: 295, y: 95 },
      ],
      edges: [
        { id: 'e1', from: 'c1', to: 'c2', type: 'triple' }, { id: 'e2', from: 'c2', to: 'c3', type: 'single' },
        { id: 'e3', from: 'c3', to: 'c4', type: 'single' }, { id: 'e4', from: 'c3', to: 'c5', type: 'single' },
      ],
    }),
  },

  // --- Bài 17: Arene (Hydrocarbon thơm) (7 ví dụ) ---
  {
    id: 'iso_11_b17_benzene', gameId: 'isomer', grade: 11, chapterId: 'k11_c4', lesson: 'k11_b17',
    title: 'Benzene (C₆H₆)', substanceName: 'benzene', exactMatch: true,
    formula: 'C₆H₆', target: 1, C: 6, H: 6, O: 0, N: 0, acyclic: false, requireGroup: 'arene',
    desc: 'Vẽ CTCT của benzene (C₆H₆): vòng lục giác 6 C với 3 liên kết đôi xen kẽ 3 liên kết đơn.',
    stepByStepHint: [
      'Đặt 6 C thành hình lục giác hoặc bấm + Vòng benzen ở chế độ ChemDraw.',
      'Nối luân phiên đơn (—) và đôi (=) khép kín vòng 6 cạnh.'
    ],
    coreExplanation: 'Benzene là arene đơn giản nhất có 6 nguyên tử C đồng phẳng, vòng thơm bền vững nên dễ tham gia phản ứng thế hơn phản ứng cộng.',
    sample: () => ({
      nodes: [
        { id: 'c1', el: 'C', x: 260, y: 95 }, { id: 'c2', el: 'C', x: 335, y: 138 },
        { id: 'c3', el: 'C', x: 335, y: 222 }, { id: 'c4', el: 'C', x: 260, y: 265 },
        { id: 'c5', el: 'C', x: 185, y: 222 }, { id: 'c6', el: 'C', x: 185, y: 138 },
      ],
      edges: [
        { id: 'e1', from: 'c1', to: 'c2', type: 'double' }, { id: 'e2', from: 'c2', to: 'c3', type: 'single' },
        { id: 'e3', from: 'c3', to: 'c4', type: 'double' }, { id: 'e4', from: 'c4', to: 'c5', type: 'single' },
        { id: 'e5', from: 'c5', to: 'c6', type: 'double' }, { id: 'e6', from: 'c6', to: 'c1', type: 'single' },
      ],
    }),
  },
  {
    id: 'iso_11_b17_toluene', gameId: 'isomer', grade: 11, chapterId: 'k11_c4', lesson: 'k11_b17',
    title: 'Toluene (Methylbenzene – C₇H₈)', substanceName: 'toluene (methylbenzene)', exactMatch: true,
    formula: 'C₇H₈', target: 1, C: 7, H: 8, O: 0, N: 0, acyclic: false, requireGroup: 'arene',
    desc: 'Vẽ CTCT của toluene (C₆H₅–CH₃): vòng benzene gắn 1 nhóm methyl –CH₃.',
    stepByStepHint: [
      'Dựng vòng benzene 6 C (3 nối đôi xen kẽ 3 nối đơn).',
      'Gắn thêm 1 C bên ngoài nối đơn với 1 đỉnh vòng benzene.'
    ],
    coreExplanation: 'Nhóm –CH₃ đẩy electron làm hoạt hóa vòng benzene ở vị trí ortho và para, đồng thời bản thân nhóm –CH₃ bị KMnO₄ đun nóng oxi hóa.',
    sample: () => ({
      nodes: [
        { id: 'c1', el: 'C', x: 215, y: 100 }, { id: 'c2', el: 'C', x: 290, y: 143 },
        { id: 'c3', el: 'C', x: 290, y: 227 }, { id: 'c4', el: 'C', x: 215, y: 270 },
        { id: 'c5', el: 'C', x: 140, y: 227 }, { id: 'c6', el: 'C', x: 140, y: 143 },
        { id: 'c7', el: 'C', x: 375, y: 143 },
      ],
      edges: [
        { id: 'e1', from: 'c1', to: 'c2', type: 'double' }, { id: 'e2', from: 'c2', to: 'c3', type: 'single' },
        { id: 'e3', from: 'c3', to: 'c4', type: 'double' }, { id: 'e4', from: 'c4', to: 'c5', type: 'single' },
        { id: 'e5', from: 'c5', to: 'c6', type: 'double' }, { id: 'e6', from: 'c6', to: 'c1', type: 'single' },
        { id: 'e7', from: 'c2', to: 'c7', type: 'single' },
      ],
    }),
  },
  {
    id: 'iso_11_b17_ethylbenzene', gameId: 'isomer', grade: 11, chapterId: 'k11_c4', lesson: 'k11_b17',
    title: 'Ethylbenzene (C₈H₁₀)', substanceName: 'ethylbenzene', exactMatch: true,
    formula: 'C₈H₁₀', target: 1, C: 8, H: 10, O: 0, N: 0, acyclic: false, requireGroup: 'arene',
    desc: 'Vẽ đúng CTCT của ethylbenzene (vòng benzene gắn 1 nhánh ethyl –C₂H₅).',
    stepByStepHint: [
      'Dựng vòng benzene 6 C.',
      'Gắn mạch 2 C (–CH₂–CH₃) vào 1 đỉnh của vòng.'
    ],
    coreExplanation: 'Ethylbenzene (C₆H₅–CH₂–CH₃) là nguyên liệu công nghiệp quan trọng để điều chế styrene (sản xuất nhựa PS).',
    sample: () => ({
      nodes: [
        { id: 'c1', el: 'C', x: 210, y: 105 }, { id: 'c2', el: 'C', x: 285, y: 145 },
        { id: 'c3', el: 'C', x: 285, y: 225 }, { id: 'c4', el: 'C', x: 210, y: 265 },
        { id: 'c5', el: 'C', x: 135, y: 225 }, { id: 'c6', el: 'C', x: 135, y: 145 },
        { id: 'c7', el: 'C', x: 365, y: 115 }, { id: 'c8', el: 'C', x: 440, y: 160 },
      ],
      edges: [
        { id: 'e1', from: 'c1', to: 'c2', type: 'double' }, { id: 'e2', from: 'c2', to: 'c3', type: 'single' },
        { id: 'e3', from: 'c3', to: 'c4', type: 'double' }, { id: 'e4', from: 'c4', to: 'c5', type: 'single' },
        { id: 'e5', from: 'c5', to: 'c6', type: 'double' }, { id: 'e6', from: 'c6', to: 'c1', type: 'single' },
        { id: 'e7', from: 'c2', to: 'c7', type: 'single' }, { id: 'e8', from: 'c7', to: 'c8', type: 'single' },
      ],
    }),
  },
  {
    id: 'iso_11_b17_oxylene', gameId: 'isomer', grade: 11, chapterId: 'k11_c4', lesson: 'k11_b17',
    title: 'o-xylene (1,2-dimethylbenzene)', substanceName: 'o-xylene', exactMatch: true,
    formula: 'C₈H₁₀', target: 1, C: 8, H: 10, O: 0, N: 0, acyclic: false, requireGroup: 'arene',
    desc: 'Vẽ đúng CTCT của o-xylene: vòng benzene gắn 2 nhóm –CH₃ ở 2 đỉnh kề nhau (1,2).',
    stepByStepHint: [
      'Dựng vòng benzene 6 C.',
      'Gắn 2 nguyên tử C (2 nhóm –CH₃) vào 2 đỉnh C liền kề nhau trên vòng (vị trí ortho: 1,2).'
    ],
    coreExplanation: 'Trên vòng benzene hai nhánh kề nhau ở vị trí 1,2 gọi là đồng phân ortho- (o-xylene).',
    sample: () => ({
      nodes: [
        { id: 'c1', el: 'C', x: 230, y: 105 }, { id: 'c2', el: 'C', x: 305, y: 145 },
        { id: 'c3', el: 'C', x: 305, y: 225 }, { id: 'c4', el: 'C', x: 230, y: 265 },
        { id: 'c5', el: 'C', x: 155, y: 225 }, { id: 'c6', el: 'C', x: 155, y: 145 },
        { id: 'c7', el: 'C', x: 230, y: 38 },  { id: 'c8', el: 'C', x: 385, y: 115 },
      ],
      edges: [
        { id: 'e1', from: 'c1', to: 'c2', type: 'double' }, { id: 'e2', from: 'c2', to: 'c3', type: 'single' },
        { id: 'e3', from: 'c3', to: 'c4', type: 'double' }, { id: 'e4', from: 'c4', to: 'c5', type: 'single' },
        { id: 'e5', from: 'c5', to: 'c6', type: 'double' }, { id: 'e6', from: 'c6', to: 'c1', type: 'single' },
        { id: 'e7', from: 'c1', to: 'c7', type: 'single' }, { id: 'e8', from: 'c2', to: 'c8', type: 'single' },
      ],
    }),
  },
  {
    id: 'iso_11_b17_pxylene', gameId: 'isomer', grade: 11, chapterId: 'k11_c4', lesson: 'k11_b17',
    title: 'p-xylene (1,4-dimethylbenzene)', substanceName: 'p-xylene', exactMatch: true,
    formula: 'C₈H₁₀', target: 1, C: 8, H: 10, O: 0, N: 0, acyclic: false, requireGroup: 'arene',
    desc: 'Vẽ đúng CTCT của p-xylene: vòng benzene gắn 2 nhóm –CH₃ đối diện nhau (vị trí 1,4).',
    stepByStepHint: [
      'Dựng vòng benzene 6 C.',
      'Gắn 2 nhánh –CH₃ ở 2 đỉnh đối xứng xuyên tâm qua vòng (C1 và C4).'
    ],
    coreExplanation: 'p-xylene (1,4-dimethylbenzene) có hai nhóm methyl ở vị trí đối nhau (para), độ đối xứng cao nên dễ kết tinh.',
    sample: () => ({
      nodes: [
        { id: 'c1', el: 'C', x: 245, y: 110 }, { id: 'c2', el: 'C', x: 320, y: 150 },
        { id: 'c3', el: 'C', x: 320, y: 230 }, { id: 'c4', el: 'C', x: 245, y: 270 },
        { id: 'c5', el: 'C', x: 170, y: 230 }, { id: 'c6', el: 'C', x: 170, y: 150 },
        { id: 'c7', el: 'C', x: 245, y: 42 },  { id: 'c8', el: 'C', x: 245, y: 338 },
      ],
      edges: [
        { id: 'e1', from: 'c1', to: 'c2', type: 'double' }, { id: 'e2', from: 'c2', to: 'c3', type: 'single' },
        { id: 'e3', from: 'c3', to: 'c4', type: 'double' }, { id: 'e4', from: 'c4', to: 'c5', type: 'single' },
        { id: 'e5', from: 'c5', to: 'c6', type: 'double' }, { id: 'e6', from: 'c6', to: 'c1', type: 'single' },
        { id: 'e7', from: 'c1', to: 'c7', type: 'single' }, { id: 'e8', from: 'c4', to: 'c8', type: 'single' },
      ],
    }),
  },
  {
    id: 'iso_11_b17_styrene', gameId: 'isomer', grade: 11, chapterId: 'k11_c4', lesson: 'k11_b17',
    title: 'Styrene (Phenylethylene – C₈H₈)', substanceName: 'styrene', exactMatch: true,
    formula: 'C₈H₈', target: 1, C: 8, H: 8, O: 0, N: 0, acyclic: false, requireGroup: 'arene',
    desc: 'Vẽ đúng CTCT của styrene (C₆H₅–CH=CH₂): vòng benzene gắn nhóm vinyl (–CH=CH₂).',
    stepByStepHint: [
      'Dựng vòng benzene 6 C.',
      'Gắn ra ngoài nhánh 2 C có 1 liên kết đôi C=C ở nhánh (vòng–CH=CH₂).'
    ],
    coreExplanation: 'Styrene vừa có vòng benzene bền vừa có liên kết đôi C=C ở nhánh nên làm mất màu dung dịch Br₂ ở điều kiện thường và trùng hợp tạo nhựa polystyrene (PS).',
    sample: () => ({
      nodes: [
        { id: 'c1', el: 'C', x: 205, y: 110 }, { id: 'c2', el: 'C', x: 280, y: 150 },
        { id: 'c3', el: 'C', x: 280, y: 230 }, { id: 'c4', el: 'C', x: 205, y: 270 },
        { id: 'c5', el: 'C', x: 130, y: 230 }, { id: 'c6', el: 'C', x: 130, y: 150 },
        { id: 'c7', el: 'C', x: 365, y: 150 }, { id: 'c8', el: 'C', x: 455, y: 150 },
      ],
      edges: [
        { id: 'e1', from: 'c1', to: 'c2', type: 'double' }, { id: 'e2', from: 'c2', to: 'c3', type: 'single' },
        { id: 'e3', from: 'c3', to: 'c4', type: 'double' }, { id: 'e4', from: 'c4', to: 'c5', type: 'single' },
        { id: 'e5', from: 'c5', to: 'c6', type: 'double' }, { id: 'e6', from: 'c6', to: 'c1', type: 'single' },
        { id: 'e7', from: 'c2', to: 'c7', type: 'single' }, { id: 'e8', from: 'c7', to: 'c8', type: 'double' },
      ],
    }),
  },
  {
    id: 'iso_11_c8h10', gameId: 'isomer', grade: 11, chapterId: 'k11_c4', lesson: 'k11_b17',
    title: 'C₈H₁₀ (Arene vòng thơm – 4 ĐP)', substanceName: 'ethylbenzene hoặc o-/m-/p-xylene', exactMatch: false,
    formula: 'C₈H₁₀ (Arene)', target: 4, C: 8, H: 10, O: 0, N: 0, acyclic: false, requireGroup: 'arene',
    desc: 'Săn đủ 4 đồng phân ARENE (chứa vòng benzene 6 cạnh, 3 nối đôi xen kẽ) của C₈H₁₀.',
    stepByStepHint: [
      'Vẽ vòng lục giác 6C với 3 liên kết đôi xen kẽ 3 liên kết đơn (vòng benzene).',
      '1 nhánh ethyl (–C₂H₅): ethylbenzene (1 ĐP).',
      '2 nhánh methyl (–CH₃) ở các vị trí 1,2 (ortho-), 1,3 (meta-), 1,4 (para-xylene) → thêm 3 ĐP.'
    ],
    coreExplanation: 'Vòng thơm benzene có bậc bất bão hòa k = 4; với 2 nguyên tử C ngoài vòng tạo ra 1 đồng phân 1 nhánh (ethylbenzene) và 3 đồng phân vị trí tương đối o-, m-, p-xylene.',
    sample: () => ({
      nodes: [
        { id: 'c1', el: 'C', x: 210, y: 105 }, { id: 'c2', el: 'C', x: 285, y: 145 },
        { id: 'c3', el: 'C', x: 285, y: 225 }, { id: 'c4', el: 'C', x: 210, y: 265 },
        { id: 'c5', el: 'C', x: 135, y: 225 }, { id: 'c6', el: 'C', x: 135, y: 145 },
        { id: 'c7', el: 'C', x: 365, y: 115 }, { id: 'c8', el: 'C', x: 435, y: 165 },
      ],
      edges: [
        { id: 'e1', from: 'c1', to: 'c2', type: 'double' }, { id: 'e2', from: 'c2', to: 'c3', type: 'single' },
        { id: 'e3', from: 'c3', to: 'c4', type: 'double' }, { id: 'e4', from: 'c4', to: 'c5', type: 'single' },
        { id: 'e5', from: 'c5', to: 'c6', type: 'double' }, { id: 'e6', from: 'c6', to: 'c1', type: 'single' },
        { id: 'e7', from: 'c2', to: 'c7', type: 'single' }, { id: 'e8', from: 'c7', to: 'c8', type: 'single' },
      ],
    }),
  },

  // --- Bài 19: Dẫn xuất halogen (5 ví dụ) ---
  {
    id: 'iso_11_b19_ch3cl', gameId: 'isomer', grade: 11, chapterId: 'k11_c5', lesson: 'k11_b19',
    title: 'CH₃Cl (Chloromethane)', substanceName: 'chloromethane', exactMatch: true,
    formula: 'CH₃Cl', target: 1, C: 1, H: 3, O: 0, N: 0, Cl: 1, acyclic: true,
    desc: 'Vẽ CTCT thu gọn của chloromethane (CH₃–Cl): 1 C nối đơn với 1 Cl.',
    stepByStepHint: [
      'Đặt 1 nguyên tử C và 1 nguyên tử Cl lên bảng vẽ.',
      'Nối đơn C–Cl (hệ thống tự điền 3 H thành CH₃–Cl).'
    ],
    coreExplanation: 'Chloromethane (CH₃Cl) là dẫn xuất monohalogen đơn giản nhất thu được khi cho methane tác dụng với chlorine.',
    sample: () => ({
      nodes: [{ id: 'c1', el: 'C', x: 215, y: 185 }, { id: 'cl1', el: 'Cl', x: 325, y: 185 }],
      edges: [{ id: 'e1', from: 'c1', to: 'cl1', type: 'single' }],
    }),
  },
  {
    id: 'iso_11_b19_c2h5cl', gameId: 'isomer', grade: 11, chapterId: 'k11_c5', lesson: 'k11_b19',
    title: 'C₂H₅Cl (Chloroethane)', substanceName: 'chloroethane', exactMatch: true,
    formula: 'C₂H₅Cl', target: 1, C: 2, H: 5, O: 0, N: 0, Cl: 1, acyclic: true,
    desc: 'Vẽ CTCT thu gọn của chloroethane (CH₃–CH₂–Cl).',
    stepByStepHint: [
      'Đặt 2 nguyên tử C và 1 nguyên tử Cl.',
      'Nối đơn C–C–Cl (tạo thành CH₃–CH₂–Cl).'
    ],
    coreExplanation: 'Chloroethane (C₂H₅Cl) có nhiệt độ sôi thấp (12,3 °C), bay hơi nhanh làm lạnh cục bộ nên được dùng làm thuốc xịt giảm đau chấn thương thể thao.',
    sample: () => ({
      nodes: [{ id: 'c1', el: 'C', x: 165, y: 185 }, { id: 'c2', el: 'C', x: 265, y: 185 }, { id: 'cl1', el: 'Cl', x: 365, y: 185 }],
      edges: [{ id: 'e1', from: 'c1', to: 'c2', type: 'single' }, { id: 'e2', from: 'c2', to: 'cl1', type: 'single' }],
    }),
  },
  {
    id: 'iso_11_b19_c3h7cl', gameId: 'isomer', grade: 11, chapterId: 'k11_c5', lesson: 'k11_b19',
    title: 'C₃H₇Cl (Dẫn xuất – 2 ĐP vị trí)', substanceName: '1-chloropropane hoặc 2-chloropropane', exactMatch: false,
    formula: 'C₃H₇Cl', target: 2, C: 3, H: 7, O: 0, N: 0, Cl: 1, acyclic: true,
    desc: 'Săn đủ 2 đồng phân cấu tạo của C₃H₇Cl (1-chloropropane và 2-chloropropane).',
    stepByStepHint: [
      'Dựng mạch 3 C nối đơn (C–C–C).',
      'Gắn Cl ở C1 (đầu mạch) và C2 (giữa mạch) để có 2 đồng phân vị trí nguyên tử halogen.'
    ],
    coreExplanation: 'Dẫn xuất halogen no C₃H₇Cl có 2 đồng phân vị trí nhóm thế Cl: bậc I (1-chloropropane) và bậc II (2-chloropropane).',
    sample: () => ({
      nodes: [{ id: 'c1', el: 'C', x: 145, y: 185 }, { id: 'c2', el: 'C', x: 245, y: 185 }, { id: 'c3', el: 'C', x: 345, y: 185 }, { id: 'cl1', el: 'Cl', x: 440, y: 185 }],
      edges: [{ id: 'e1', from: 'c1', to: 'c2', type: 'single' }, { id: 'e2', from: 'c2', to: 'c3', type: 'single' }, { id: 'e3', from: 'c3', to: 'cl1', type: 'single' }],
    }),
  },
  {
    id: 'iso_11_b19_c4h9cl', gameId: 'isomer', grade: 11, chapterId: 'k11_c5', lesson: 'k11_b19',
    title: 'C₄H₉Cl (Dẫn xuất – 4 ĐP)', substanceName: '2-chloro-2-methylpropane hoặc đồng phân C₄H₉Cl', exactMatch: false,
    formula: 'C₄H₉Cl', target: 4, C: 4, H: 9, O: 0, N: 0, Cl: 1, acyclic: true,
    desc: 'Săn đủ 4 đồng phân cấu tạo của C₄H₉Cl (2 đồng phân mạch thẳng + 2 đồng phân mạch nhánh).',
    stepByStepHint: [
      'Mạch thẳng 4 C: gắn Cl tại C1 (1-chlorobutane) và C2 (2-chlorobutane).',
      'Mạch nhánh 3 C + 1 –CH₃: gắn Cl ở C đầu (1-chloro-2-methylpropane) và gắn ở C giữa (2-chloro-2-methylpropane).'
    ],
    coreExplanation: 'Số đồng phân gốc butyl –C₄H₉ là 4 nên dẫn xuất monohalogen C₄H₉Cl có đúng 4 đồng phân cấu tạo (tương tự alcohol C₄H₁₀O).',
    sample: () => ({
      nodes: [{ id: 'c1', el: 'C', x: 150, y: 195 }, { id: 'c2', el: 'C', x: 250, y: 195 }, { id: 'c3', el: 'C', x: 350, y: 195 }, { id: 'c4', el: 'C', x: 250, y: 275 }, { id: 'cl1', el: 'Cl', x: 250, y: 105 }],
      edges: [{ id: 'e1', from: 'c1', to: 'c2', type: 'single' }, { id: 'e2', from: 'c2', to: 'c3', type: 'single' }, { id: 'e3', from: 'c2', to: 'c4', type: 'single' }, { id: 'e4', from: 'c2', to: 'cl1', type: 'single' }],
    }),
  },
  {
    id: 'iso_11_b19_vinylcl', gameId: 'isomer', grade: 11, chapterId: 'k11_c5', lesson: 'k11_b19',
    title: 'Vinyl chloride (CH₂=CH–Cl)', substanceName: 'vinyl chloride (chloroethene)', exactMatch: true,
    formula: 'C₂H₃Cl', target: 1, C: 2, H: 3, O: 0, N: 0, Cl: 1, acyclic: true,
    desc: 'Vẽ CTCT thu gọn của vinyl chloride (CH₂=CH–Cl): nối đôi C=C gắn trực tiếp Cl.',
    stepByStepHint: [
      'Đặt 2 nguyên tử C và 1 nguyên tử Cl.',
      'Nối đôi C1=C2 và nối đơn C2–Cl.'
    ],
    coreExplanation: 'Vinyl chloride (chloroethene) là monomer dùng để trùng hợp tạo nhựa PVC (poly(vinyl chloride)); liên kết C(sp²)–Cl bền hơn dẫn xuất no nên khó bị thủy phân ở điều kiện thường.',
    sample: () => ({
      nodes: [{ id: 'c1', el: 'C', x: 165, y: 185 }, { id: 'c2', el: 'C', x: 265, y: 185 }, { id: 'cl1', el: 'Cl', x: 365, y: 185 }],
      edges: [{ id: 'e1', from: 'c1', to: 'c2', type: 'double' }, { id: 'e2', from: 'c2', to: 'cl1', type: 'single' }],
    }),
  },

  // --- Bài 20: Alcohol (5 ví dụ) ---
  {
    id: 'iso_11_b20_c2h5oh', gameId: 'isomer', grade: 11, chapterId: 'k11_c5', lesson: 'k11_b20',
    title: 'C₂H₅OH (Ethanol)', substanceName: 'ethanol', exactMatch: true,
    formula: 'C₂H₅OH', target: 1, C: 2, H: 6, O: 1, N: 0, acyclic: true, requireGroup: 'alcohol',
    desc: 'Vẽ CTCT thu gọn của ethanol (CH₃–CH₂–OH).',
    stepByStepHint: [
      'Đặt 2 nguyên tử C và 1 nguyên tử O.',
      'Nối đơn liên tiếp C–C–O (không chèn O vào giữa 2 C).'
    ],
    coreExplanation: 'Ethanol là alcohol no, đơn chức, bậc I, dễ tan vô hạn trong nước nhờ tạo liên kết hydrogen.',
    sample: () => ({
      nodes: [{ id: 'c1', el: 'C', x: 165, y: 185 }, { id: 'c2', el: 'C', x: 265, y: 185 }, { id: 'o1', el: 'O', x: 365, y: 185 }],
      edges: [{ id: 'e1', from: 'c1', to: 'c2', type: 'single' }, { id: 'e2', from: 'c2', to: 'o1', type: 'single' }],
    }),
  },
  {
    id: 'iso_11_c3h8o', gameId: 'isomer', grade: 11, chapterId: 'k11_c5', lesson: 'k11_b20',
    title: 'C₃H₈O (Alcohol/Ether – 3 ĐP)', substanceName: 'propan-1-ol hoặc đồng phân C₃H₈O', exactMatch: false,
    formula: 'C₃H₈O', target: 3, C: 3, H: 8, O: 1, N: 0, acyclic: true,
    desc: 'Săn đủ 3 đồng phân cấu tạo của C₃H₈O (2 alcohol + 1 ether).',
    stepByStepHint: [
      'Gắn O đầu mạch C–C–C–O (propan-1-ol) và giữa mạch C–C(O)–C (propan-2-ol).',
      'Chèn O vào giữa mạch C–O–C–C để tạo đồng phân ether.'
    ],
    coreExplanation: 'Với k = 0 và 1 nguyên tử O, thay đổi vị trí nguyên tử O (đầu mạch tạo nhóm –OH hay giữa 2 gốc C tạo –O–) sinh ra đồng phân vị trí nhóm chức và đồng phân loại nhóm chức.',
    sample: () => ({
      nodes: [{ id: 'c1', el: 'C', x: 120, y: 175 }, { id: 'c2', el: 'C', x: 225, y: 175 }, { id: 'c3', el: 'C', x: 330, y: 175 }, { id: 'o1', el: 'O', x: 225, y: 90 }],
      edges: [{ id: 'e1', from: 'c1', to: 'c2', type: 'single' }, { id: 'e2', from: 'c2', to: 'c3', type: 'single' }, { id: 'e3', from: 'c2', to: 'o1', type: 'single' }],
    }),
  },
  {
    id: 'iso_11_c4h10o', gameId: 'isomer', grade: 11, chapterId: 'k11_c5', lesson: 'k11_b20',
    title: 'C₄H₁₀O (Alcohol bậc I–II–III · 4 ĐP)', substanceName: '2-methylpropan-2-ol hoặc alcohol C₄H₁₀O', exactMatch: false,
    formula: 'C₄H₁₀O (Alcohol)', target: 4, C: 4, H: 10, O: 1, N: 0, acyclic: true, requireGroup: 'alcohol',
    desc: 'Săn đủ 4 đồng phân ALCOHOL của C₄H₁₀O (gồm đủ bậc I, bậc II và bậc III).',
    stepByStepHint: [
      'Mạch thẳng 4C: gắn –OH ở C1 (butan-1-ol, bậc I) và C2 (butan-2-ol, bậc II).',
      'Mạch nhánh 3C + 1 –CH₃: gắn –OH vào C đầu mạch (2-methylpropan-1-ol, bậc I) và vào C giữa (2-methylpropan-2-ol, bậc III).'
    ],
    coreExplanation: 'Bậc của alcohol bằng bậc của nguyên tử carbon liên kết trực tiếp với nhóm –OH. Alcohol bậc I bị CuO oxi hóa thành aldehyde, bậc II thành ketone, còn bậc III không bị oxi hóa êm dịu.',
    sample: () => ({
      nodes: [
        { id: 'c1', el: 'C', x: 140, y: 185 }, { id: 'c2', el: 'C', x: 245, y: 185 },
        { id: 'c3', el: 'C', x: 350, y: 185 }, { id: 'c4', el: 'C', x: 245, y: 270 },
        { id: 'o1', el: 'O', x: 245, y: 95 },
      ],
      edges: [
        { id: 'e1', from: 'c1', to: 'c2', type: 'single' }, { id: 'e2', from: 'c2', to: 'c3', type: 'single' },
        { id: 'e3', from: 'c2', to: 'c4', type: 'single' }, { id: 'e4', from: 'c2', to: 'o1', type: 'single' },
      ],
    }),
  },
  {
    id: 'iso_11_b20_glycol', gameId: 'isomer', grade: 11, chapterId: 'k11_c5', lesson: 'k11_b20',
    title: 'Ethylene glycol (HO–CH₂–CH₂–OH)', substanceName: 'ethylene glycol (ethane-1,2-diol)', exactMatch: true,
    formula: 'C₂H₆O₂', target: 1, C: 2, H: 6, O: 2, N: 0, acyclic: true, requireGroup: 'alcohol',
    desc: 'Vẽ CTCT thu gọn ethylene glycol (HO–CH₂–CH₂–OH): alcohol 2 chức kề nhau.',
    stepByStepHint: [
      'Nối đơn 2 nguyên tử C (C–C).',
      'Gắn vào mỗi nguyên tử C một nguyên tử O (tự điền thành –OH).'
    ],
    coreExplanation: 'Ethylene glycol có 2 nhóm –OH gắn vào 2 nguyên tử C kề nhau nên hòa tan Cu(OH)₂ tạo dung dịch phức màu xanh lam đậm.',
    sample: () => ({
      nodes: [{ id: 'o1', el: 'O', x: 120, y: 185 }, { id: 'c1', el: 'C', x: 215, y: 185 }, { id: 'c2', el: 'C', x: 310, y: 185 }, { id: 'o2', el: 'O', x: 405, y: 185 }],
      edges: [{ id: 'e1', from: 'o1', to: 'c1', type: 'single' }, { id: 'e2', from: 'c1', to: 'c2', type: 'single' }, { id: 'e3', from: 'c2', to: 'o2', type: 'single' }],
    }),
  },
  {
    id: 'iso_11_b20_glycerol', gameId: 'isomer', grade: 11, chapterId: 'k11_c5', lesson: 'k11_b20',
    title: 'Glycerol (Propane-1,2,3-triol)', substanceName: 'glycerol (propane-1,2,3-triol)', exactMatch: true,
    formula: 'C₃H₈O₃', target: 1, C: 3, H: 8, O: 3, N: 0, acyclic: true, requireGroup: 'alcohol',
    desc: 'Vẽ CTCT thu gọn glycerol: 3 nguyên tử C nối đơn, mỗi C gắn 1 nhóm –OH.',
    stepByStepHint: [
      'Dựng mạch 3 C liên tiếp (C1–C2–C3).',
      'Gắn mỗi C đúng 1 nguyên tử O nối đơn (tạo 3 nhóm –OH kề nhau).'
    ],
    coreExplanation: 'Glycerol là polyalcohol 3 chức rất nhớt, vị ngọt, hòa tan Cu(OH)₂ tạo phức xanh lam đặc trưng và tạo gốc triester của chất béo.',
    sample: () => ({
      nodes: [
        { id: 'c1', el: 'C', x: 165, y: 155 }, { id: 'c2', el: 'C', x: 265, y: 155 }, { id: 'c3', el: 'C', x: 365, y: 155 },
        { id: 'o1', el: 'O', x: 165, y: 245 }, { id: 'o2', el: 'O', x: 265, y: 245 }, { id: 'o3', el: 'O', x: 365, y: 245 },
      ],
      edges: [
        { id: 'e1', from: 'c1', to: 'c2', type: 'single' }, { id: 'e2', from: 'c2', to: 'c3', type: 'single' },
        { id: 'e3', from: 'c1', to: 'o1', type: 'single' }, { id: 'e4', from: 'c2', to: 'o2', type: 'single' }, { id: 'e5', from: 'c3', to: 'o3', type: 'single' },
      ],
    }),
  },

  // --- Bài 21: Phenol (5 ví dụ) ---
  {
    id: 'iso_11_phenol', gameId: 'isomer', grade: 11, chapterId: 'k11_c5', lesson: 'k11_b21',
    title: 'Phenol (C₆H₅OH – 1 CTCT)', substanceName: 'phenol', exactMatch: true,
    formula: 'C₆H₅OH (Phenol)', target: 1, C: 6, H: 6, O: 1, N: 0, acyclic: false, requireGroup: 'phenol',
    desc: 'Vẽ công thức cấu tạo Phenol: vòng benzene 6C (3 nối đôi xen kẽ) gắn trực tiếp nhóm –OH.',
    stepByStepHint: [
      'Tạo vòng 6 nguyên tử C khép kín với 3 liên kết đôi xen kẽ 3 liên kết đơn.',
      'Gắn 1 nguyên tử O nối đơn trực tiếp vào 1 đỉnh C của vòng (hệ thống tự điền thành –OH).'
    ],
    coreExplanation: 'Do cặp electron tự do của O liên hợp với hệ π vòng thơm nên liên kết O–H phân cực hơn alcohol (phenol có tính acid yếu, tan trong NaOH) và vòng thơm dễ thế Br₂.',
    sample: () => ({
      nodes: [
        { id: 'c1', el: 'C', x: 215, y: 95 }, { id: 'c2', el: 'C', x: 290, y: 140 },
        { id: 'c3', el: 'C', x: 290, y: 220 }, { id: 'c4', el: 'C', x: 215, y: 265 },
        { id: 'c5', el: 'C', x: 140, y: 220 }, { id: 'c6', el: 'C', x: 140, y: 140 },
        { id: 'o1', el: 'O', x: 375, y: 140 },
      ],
      edges: [
        { id: 'e1', from: 'c1', to: 'c2', type: 'double' }, { id: 'e2', from: 'c2', to: 'c3', type: 'single' },
        { id: 'e3', from: 'c3', to: 'c4', type: 'double' }, { id: 'e4', from: 'c4', to: 'c5', type: 'single' },
        { id: 'e5', from: 'c5', to: 'c6', type: 'double' }, { id: 'e6', from: 'c6', to: 'c1', type: 'single' },
        { id: 'e7', from: 'c2', to: 'o1', type: 'single' },
      ],
    }),
  },
  {
    id: 'iso_11_b21_ocresol', gameId: 'isomer', grade: 11, chapterId: 'k11_c5', lesson: 'k11_b21',
    title: 'o-cresol (2-methylphenol)', substanceName: 'o-cresol (2-methylphenol)', exactMatch: true,
    formula: 'C₇H₈O', target: 1, C: 7, H: 8, O: 1, N: 0, acyclic: false, requireGroup: 'phenol',
    desc: 'Vẽ đúng CTCT o-cresol (2-methylphenol): nhóm –OH và nhóm –CH₃ kề nhau (vị trí 1,2) trên vòng benzene.',
    stepByStepHint: [
      'Dựng vòng benzene gắn nhóm –OH tại C1.',
      'Gắn thêm nhánh –CH₃ vào C2 kề ngay cạnh C1.'
    ],
    coreExplanation: 'Cresol (CH₃C₆H₄OH) là dẫn xuất methyl của phenol; đồng phân o-cresol có nhóm –CH₃ ở vị trí ortho kề –OH.',
    sample: () => ({
      nodes: [
        { id: 'c1', el: 'C', x: 230, y: 105 }, { id: 'c2', el: 'C', x: 305, y: 145 },
        { id: 'c3', el: 'C', x: 305, y: 225 }, { id: 'c4', el: 'C', x: 230, y: 265 },
        { id: 'c5', el: 'C', x: 155, y: 225 }, { id: 'c6', el: 'C', x: 155, y: 145 },
        { id: 'o1', el: 'O', x: 230, y: 40 },  { id: 'c7', el: 'C', x: 385, y: 115 },
      ],
      edges: [
        { id: 'e1', from: 'c1', to: 'c2', type: 'double' }, { id: 'e2', from: 'c2', to: 'c3', type: 'single' },
        { id: 'e3', from: 'c3', to: 'c4', type: 'double' }, { id: 'e4', from: 'c4', to: 'c5', type: 'single' },
        { id: 'e5', from: 'c5', to: 'c6', type: 'double' }, { id: 'e6', from: 'c6', to: 'c1', type: 'single' },
        { id: 'e7', from: 'c1', to: 'o1', type: 'single' }, { id: 'e8', from: 'c2', to: 'c7', type: 'single' },
      ],
    }),
  },
  {
    id: 'iso_11_b21_mcresol', gameId: 'isomer', grade: 11, chapterId: 'k11_c5', lesson: 'k11_b21',
    title: 'm-cresol (3-methylphenol)', substanceName: 'm-cresol (3-methylphenol)', exactMatch: true,
    formula: 'C₇H₈O', target: 1, C: 7, H: 8, O: 1, N: 0, acyclic: false, requireGroup: 'phenol',
    desc: 'Vẽ đúng CTCT m-cresol (3-methylphenol): nhóm –OH (C1) và –CH₃ (C3) cách nhau 1 đỉnh C trên vòng.',
    stepByStepHint: [
      'Dựng vòng benzene gắn nhóm –OH tại C1.',
      'Đếm cách 1 đỉnh C rồi gắn nhánh –CH₃ vào vị trí meta (C3).'
    ],
    coreExplanation: 'm-cresol có nhóm –CH₃ ở vị trí số 3 so với nhóm –OH của phenol.',
    sample: () => ({
      nodes: [
        { id: 'c1', el: 'C', x: 230, y: 105 }, { id: 'c2', el: 'C', x: 305, y: 145 },
        { id: 'c3', el: 'C', x: 305, y: 225 }, { id: 'c4', el: 'C', x: 230, y: 265 },
        { id: 'c5', el: 'C', x: 155, y: 225 }, { id: 'c6', el: 'C', x: 155, y: 145 },
        { id: 'o1', el: 'O', x: 230, y: 40 },  { id: 'c7', el: 'C', x: 385, y: 255 },
      ],
      edges: [
        { id: 'e1', from: 'c1', to: 'c2', type: 'double' }, { id: 'e2', from: 'c2', to: 'c3', type: 'single' },
        { id: 'e3', from: 'c3', to: 'c4', type: 'double' }, { id: 'e4', from: 'c4', to: 'c5', type: 'single' },
        { id: 'e5', from: 'c5', to: 'c6', type: 'double' }, { id: 'e6', from: 'c6', to: 'c1', type: 'single' },
        { id: 'e7', from: 'c1', to: 'o1', type: 'single' }, { id: 'e8', from: 'c3', to: 'c7', type: 'single' },
      ],
    }),
  },
  {
    id: 'iso_11_b21_pcresol', gameId: 'isomer', grade: 11, chapterId: 'k11_c5', lesson: 'k11_b21',
    title: 'p-cresol (4-methylphenol)', substanceName: 'p-cresol (4-methylphenol)', exactMatch: true,
    formula: 'C₇H₈O', target: 1, C: 7, H: 8, O: 1, N: 0, acyclic: false, requireGroup: 'phenol',
    desc: 'Vẽ đúng CTCT p-cresol (4-methylphenol): nhóm –OH (C1) và –CH₃ (C4) đối xứng nhau qua tâm vòng.',
    stepByStepHint: [
      'Dựng vòng benzene gắn nhóm –OH ở đỉnh C1.',
      'Gắn nhóm –CH₃ vào đỉnh C4 đối diện với C1.'
    ],
    coreExplanation: 'p-cresol có nhóm –CH₃ nằm ở vị trí para (1,4) so với –OH.',
    sample: () => ({
      nodes: [
        { id: 'c1', el: 'C', x: 245, y: 110 }, { id: 'c2', el: 'C', x: 320, y: 150 },
        { id: 'c3', el: 'C', x: 320, y: 230 }, { id: 'c4', el: 'C', x: 245, y: 270 },
        { id: 'c5', el: 'C', x: 170, y: 230 }, { id: 'c6', el: 'C', x: 170, y: 150 },
        { id: 'o1', el: 'O', x: 245, y: 42 },  { id: 'c7', el: 'C', x: 245, y: 338 },
      ],
      edges: [
        { id: 'e1', from: 'c1', to: 'c2', type: 'double' }, { id: 'e2', from: 'c2', to: 'c3', type: 'single' },
        { id: 'e3', from: 'c3', to: 'c4', type: 'double' }, { id: 'e4', from: 'c4', to: 'c5', type: 'single' },
        { id: 'e5', from: 'c5', to: 'c6', type: 'double' }, { id: 'e6', from: 'c6', to: 'c1', type: 'single' },
        { id: 'e7', from: 'c1', to: 'o1', type: 'single' }, { id: 'e8', from: 'c4', to: 'c7', type: 'single' },
      ],
    }),
  },
  {
    id: 'iso_11_b21_tribromophenol', gameId: 'isomer', grade: 11, chapterId: 'k11_c5', lesson: 'k11_b21',
    title: '2,4,6-tribromophenol (Kết tủa trắng)', substanceName: '2,4,6-tribromophenol', exactMatch: true,
    formula: 'C₆H₂Br₃OH', target: 1, C: 6, H: 3, O: 1, N: 0, Br: 3, acyclic: false, requireGroup: 'phenol',
    desc: 'Vẽ CTCT 2,4,6-tribromophenol: vòng phenol mang thêm 3 nguyên tử Br ở vị trí ortho và para (2, 4, 6).',
    stepByStepHint: [
      'Dựng vòng benzene và gắn –OH tại C1.',
      'Gắn 3 nguyên tử Br vào C2, C4 và C6 (2 vị trí ortho kề –OH và 1 vị trí para đối diện –OH).'
    ],
    coreExplanation: 'Nhóm –OH làm tăng mạnh mật độ electron ở các vị trí ortho (2,6) và para (4) trên vòng thơm, giúp phenol phản ứng dễ dàng với nước bromine tạo kết tủa trắng 2,4,6-tribromophenol.',
    sample: () => ({
      nodes: [
        { id: 'c1', el: 'C', x: 255, y: 115 }, { id: 'c2', el: 'C', x: 330, y: 155 },
        { id: 'c3', el: 'C', x: 330, y: 235 }, { id: 'c4', el: 'C', x: 255, y: 275 },
        { id: 'c5', el: 'C', x: 180, y: 235 }, { id: 'c6', el: 'C', x: 180, y: 155 },
        { id: 'o1', el: 'O', x: 255, y: 48 },
        { id: 'br1', el: 'Br', x: 405, y: 120 }, { id: 'br2', el: 'Br', x: 255, y: 342 }, { id: 'br3', el: 'Br', x: 105, y: 120 },
      ],
      edges: [
        { id: 'e1', from: 'c1', to: 'c2', type: 'double' }, { id: 'e2', from: 'c2', to: 'c3', type: 'single' },
        { id: 'e3', from: 'c3', to: 'c4', type: 'double' }, { id: 'e4', from: 'c4', to: 'c5', type: 'single' },
        { id: 'e5', from: 'c5', to: 'c6', type: 'double' }, { id: 'e6', from: 'c6', to: 'c1', type: 'single' },
        { id: 'e7', from: 'c1', to: 'o1', type: 'single' },
        { id: 'e8', from: 'c2', to: 'br1', type: 'single' }, { id: 'e9', from: 'c4', to: 'br2', type: 'single' }, { id: 'e10', from: 'c6', to: 'br3', type: 'single' },
      ],
    }),
  },

  // --- Bài 23: Hợp chất carbonyl (5 ví dụ) ---
  {
    id: 'iso_11_b23_hcho', gameId: 'isomer', grade: 11, chapterId: 'k11_c6', lesson: 'k11_b23',
    title: 'HCHO (Methanal / Formaldehyde)', substanceName: 'methanal (formaldehyde)', exactMatch: true,
    formula: 'HCHO', target: 1, C: 1, H: 2, O: 1, N: 0, acyclic: true, requireGroup: 'carbonyl',
    desc: 'Vẽ CTCT thu gọn của methanal (H–CH=O): 1 C nối đôi = với 1 O.',
    stepByStepHint: [
      'Đặt 1 nguyên tử C và 1 nguyên tử O.',
      'Chọn Đôi (=) nối C=O (hệ thống tự điền 2 H thành H₂C=O).'
    ],
    coreExplanation: 'Methanal (HCHO) là aldehyde đơn giản nhất; dung dịch 37–40% trong nước gọi là formalin, phân tử có thể tạo tới 4 mol Ag khi tráng bạc.',
    sample: () => ({
      nodes: [{ id: 'c1', el: 'C', x: 215, y: 185 }, { id: 'o1', el: 'O', x: 325, y: 185 }],
      edges: [{ id: 'e1', from: 'c1', to: 'o1', type: 'double' }],
    }),
  },
  {
    id: 'iso_11_b23_ch3cho', gameId: 'isomer', grade: 11, chapterId: 'k11_c6', lesson: 'k11_b23',
    title: 'CH₃CHO (Ethanal / Acetaldehyde)', substanceName: 'ethanal (acetaldehyde)', exactMatch: true,
    formula: 'CH₃CHO', target: 1, C: 2, H: 4, O: 1, N: 0, acyclic: true, requireGroup: 'carbonyl',
    desc: 'Vẽ CTCT thu gọn của ethanal (CH₃–CH=O): 2 C và nhóm =O ở C đầu.',
    stepByStepHint: [
      'Nối đơn 2 nguyên tử C (C1–C2).',
      'Dùng Đôi (=) nối C2 với O (tạo nhóm –CHO).'
    ],
    coreExplanation: 'Ethanal (CH₃CHO) vừa có phản ứng tráng bạc (tạo 2 Ag), vừa có phản ứng iodoform tạo kết tủa vàng CHI₃ với I₂/NaOH.',
    sample: () => ({
      nodes: [{ id: 'c1', el: 'C', x: 165, y: 190 }, { id: 'c2', el: 'C', x: 270, y: 190 }, { id: 'o1', el: 'O', x: 375, y: 190 }],
      edges: [{ id: 'e1', from: 'c1', to: 'c2', type: 'single' }, { id: 'e2', from: 'c2', to: 'o1', type: 'double' }],
    }),
  },
  {
    id: 'iso_11_b23_c2h5cho', gameId: 'isomer', grade: 11, chapterId: 'k11_c6', lesson: 'k11_b23',
    title: 'C₂H₅CHO (Propanal – Aldehyde 3C)', substanceName: 'propanal', exactMatch: true,
    formula: 'C₂H₅CHO', target: 1, C: 3, H: 6, O: 1, N: 0, acyclic: true, requireGroup: 'carbonyl',
    desc: 'Vẽ đúng CTCT của propanal (CH₃–CH₂–CH=O): nối đôi C=O nằm ở đầu mạch 3 C.',
    stepByStepHint: [
      'Nối đơn mạch 3 C.',
      'Nối đôi =O vào C đầu mạch (không đặt ở C giữa vì sẽ thành acetone).'
    ],
    coreExplanation: 'Propanal và propanone (acetone) là hai đồng phân nhóm chức khác nhau cùng CTPT C₃H₆O.',
    sample: () => ({
      nodes: [{ id: 'c1', el: 'C', x: 135, y: 195 }, { id: 'c2', el: 'C', x: 235, y: 195 }, { id: 'c3', el: 'C', x: 335, y: 195 }, { id: 'o1', el: 'O', x: 335, y: 105 }],
      edges: [{ id: 'e1', from: 'c1', to: 'c2', type: 'single' }, { id: 'e2', from: 'c2', to: 'c3', type: 'single' }, { id: 'e3', from: 'c3', to: 'o1', type: 'double' }],
    }),
  },
  {
    id: 'iso_11_b23_acetone', gameId: 'isomer', grade: 11, chapterId: 'k11_c6', lesson: 'k11_b23',
    title: 'CH₃COCH₃ (Propanone / Acetone)', substanceName: 'propanone (acetone)', exactMatch: true,
    formula: 'CH₃COCH₃', target: 1, C: 3, H: 6, O: 1, N: 0, acyclic: true, requireGroup: 'carbonyl',
    desc: 'Vẽ đúng CTCT của propanone / acetone (CH₃–C(=O)–CH₃): nối đôi C=O nằm ở C giữa mạch.',
    stepByStepHint: [
      'Nối đơn mạch 3 C.',
      'Nối đôi =O vào nguyên tử C ở giữa (C2) để tạo nhóm ketone.'
    ],
    coreExplanation: 'Acetone (propanone) là ketone đơn giản nhất, dung môi hữu cơ phổ biến, không tráng bạc nhưng tham gia phản ứng tạo kết tủa vàng iodoform CHI₃.',
    sample: () => ({
      nodes: [{ id: 'c1', el: 'C', x: 155, y: 205 }, { id: 'c2', el: 'C', x: 260, y: 205 }, { id: 'c3', el: 'C', x: 365, y: 205 }, { id: 'o1', el: 'O', x: 260, y: 110 }],
      edges: [{ id: 'e1', from: 'c1', to: 'c2', type: 'single' }, { id: 'e2', from: 'c2', to: 'c3', type: 'single' }, { id: 'e3', from: 'c2', to: 'o1', type: 'double' }],
    }),
  },
  {
    id: 'iso_11_c4h8o', gameId: 'isomer', grade: 11, chapterId: 'k11_c6', lesson: 'k11_b23',
    title: 'C₄H₈O (Aldehyde & Ketone – 3 ĐP)', substanceName: 'butan-2-one hoặc carbonyl C₄H₈O', exactMatch: false,
    formula: 'C₄H₈O (Carbonyl)', target: 3, C: 4, H: 8, O: 1, N: 0, acyclic: true, requireGroup: 'carbonyl',
    desc: 'Săn đủ 3 đồng phân CARBONYL (chứa nối đôi C=O) của C₄H₈O: 2 aldehyde + 1 ketone.',
    stepByStepHint: [
      'Aldehyde (C=O ở đầu mạch): mạch thẳng 4C (butanal) và mạch nhánh 3C + 1 –CH₃ (2-methylpropanal).',
      'Ketone (C=O ở giữa mạch): mạch thẳng 4C với C=O tại C2 (butanone).'
    ],
    coreExplanation: 'Với công thức CₙH₂ₙO (k = 1), đặt nối đôi C=O ở đầu mạch tạo aldehyde (–CHO, tráng bạc được), còn đặt ở giữa hai gốc hydrocarbon tạo ketone (–CO–, không tráng bạc).',
    sample: () => ({
      nodes: [
        { id: 'c1', el: 'C', x: 100, y: 195 }, { id: 'c2', el: 'C', x: 205, y: 195 },
        { id: 'c3', el: 'C', x: 310, y: 195 }, { id: 'c4', el: 'C', x: 415, y: 195 },
        { id: 'o1', el: 'O', x: 205, y: 100 },
      ],
      edges: [
        { id: 'e1', from: 'c1', to: 'c2', type: 'single' }, { id: 'e2', from: 'c2', to: 'c3', type: 'single' },
        { id: 'e3', from: 'c3', to: 'c4', type: 'single' }, { id: 'e4', from: 'c2', to: 'o1', type: 'double' },
      ],
    }),
  },

  // --- Bài 24: Carboxylic acid (5 ví dụ) ---
  {
    id: 'iso_11_b24_hcooh', gameId: 'isomer', grade: 11, chapterId: 'k11_c6', lesson: 'k11_b24',
    title: 'HCOOH (Methanoic acid / Formic acid)', substanceName: 'methanoic acid (formic acid)', exactMatch: true,
    formula: 'HCOOH', target: 1, C: 1, H: 2, O: 2, N: 0, acyclic: true, requireGroup: 'carboxylic-acid',
    desc: 'Vẽ CTCT thu gọn của methanoic acid (H–COOH): 1 C nối =O và –OH.',
    stepByStepHint: [
      'Đặt 1 C và 2 O.',
      'Nối đôi (=) với O₁ và nối đơn (—) với O₂ (hệ thống tự điền 1 H ở C và 1 H ở O₂ thành HCOOH).'
    ],
    coreExplanation: 'Methanoic acid (HCOOH) vừa chứa nhóm chức –COOH (tính acid) vừa chứa phần –CHO nên có khả năng tham gia phản ứng tráng bạc.',
    sample: () => ({
      nodes: [{ id: 'c1', el: 'C', x: 215, y: 205 }, { id: 'o1', el: 'O', x: 215, y: 110 }, { id: 'o2', el: 'O', x: 325, y: 205 }],
      edges: [{ id: 'e1', from: 'c1', to: 'o1', type: 'double' }, { id: 'e2', from: 'c1', to: 'o2', type: 'single' }],
    }),
  },
  {
    id: 'iso_11_b24_ch3cooh', gameId: 'isomer', grade: 11, chapterId: 'k11_c6', lesson: 'k11_b24',
    title: 'CH₃COOH (Ethanoic acid / Acetic acid)', substanceName: 'ethanoic acid (acetic acid)', exactMatch: true,
    formula: 'CH₃COOH', target: 1, C: 2, H: 4, O: 2, N: 0, acyclic: true, requireGroup: 'carboxylic-acid',
    desc: 'Vẽ CTCT thu gọn của ethanoic acid (CH₃–COOH).',
    stepByStepHint: [
      'Nối đơn 2 C (C2–C1).',
      'Trên C1 nối đôi (=) với O₁ và nối đơn (—) với O₂.'
    ],
    coreExplanation: 'Acetic acid (ethanoic acid) là acid hữu cơ quan trọng tạo vị chua đặc trưng (2–5%) của giấm ăn, nhiệt độ sôi cao (118 °C) nhờ tạo cặp dimer liên kết hydrogen bền.',
    sample: () => ({
      nodes: [{ id: 'c1', el: 'C', x: 145, y: 195 }, { id: 'c2', el: 'C', x: 255, y: 195 }, { id: 'o1', el: 'O', x: 255, y: 100 }, { id: 'o2', el: 'O', x: 365, y: 195 }],
      edges: [{ id: 'e1', from: 'c1', to: 'c2', type: 'single' }, { id: 'e2', from: 'c2', to: 'o1', type: 'double' }, { id: 'e3', from: 'c2', to: 'o2', type: 'single' }],
    }),
  },
  {
    id: 'iso_11_b24_c2h5cooh', gameId: 'isomer', grade: 11, chapterId: 'k11_c6', lesson: 'k11_b24',
    title: 'C₂H₅COOH (Propanoic acid)', substanceName: 'propanoic acid', exactMatch: true,
    formula: 'C₂H₅COOH', target: 1, C: 3, H: 6, O: 2, N: 0, acyclic: true, requireGroup: 'carboxylic-acid',
    desc: 'Vẽ CTCT thu gọn của propanoic acid (CH₃–CH₂–COOH).',
    stepByStepHint: [
      'Nối đơn mạch 3 C (C3–C2–C1).',
      'Lập nhóm –COOH tại C1 (gắn =O và –OH).'
    ],
    coreExplanation: 'Propanoic acid là carboxylic acid no, đơn chức, mạch hở có 3 nguyên tử C.',
    sample: () => ({
      nodes: [{ id: 'c1', el: 'C', x: 115, y: 195 }, { id: 'c2', el: 'C', x: 215, y: 195 }, { id: 'c3', el: 'C', x: 315, y: 195 }, { id: 'o1', el: 'O', x: 315, y: 100 }, { id: 'o2', el: 'O', x: 420, y: 195 }],
      edges: [{ id: 'e1', from: 'c1', to: 'c2', type: 'single' }, { id: 'e2', from: 'c2', to: 'c3', type: 'single' }, { id: 'e3', from: 'c3', to: 'o1', type: 'double' }, { id: 'e4', from: 'c3', to: 'o2', type: 'single' }],
    }),
  },
  {
    id: 'iso_11_c4h8o2', gameId: 'isomer', grade: 11, chapterId: 'k11_c6', lesson: 'k11_b24',
    title: 'C₃H₇COOH (C₄H₈O₂ – Acid 2 ĐP)', substanceName: '2-methylpropanoic acid hoặc butanoic acid', exactMatch: false,
    formula: 'C₄H₈O₂ (Acid)', target: 2, C: 4, H: 8, O: 2, N: 0, acyclic: true, requireGroup: 'carboxylic-acid',
    desc: 'Săn đủ 2 đồng phân CARBOXYLIC ACID (chứa nhóm –COOH) của C₄H₈O₂.',
    stepByStepHint: [
      'Dựng nhóm –COOH ở đầu mạch (1 C nối đôi =O và nối đơn –OH).',
      'Gắn gốc propyl thẳng (3C) → butanoic acid; gắn gốc isopropyl nhánh (3C) → 2-methylpropanoic acid.'
    ],
    coreExplanation: 'Số đồng phân carboxylic acid no, đơn chức, mạch hở (R–COOH) bằng đúng số gốc alkyl (R–) tương ứng; gốc –C₃H₇ có 2 dạng nên C₄H₈O₂ có 2 đồng phân acid.',
    sample: () => ({
      nodes: [
        { id: 'c3', el: 'C', x: 110, y: 195 }, { id: 'c2', el: 'C', x: 210, y: 195 },
        { id: 'c4', el: 'C', x: 210, y: 105 }, { id: 'c1', el: 'C', x: 315, y: 195 },
        { id: 'o1', el: 'O', x: 315, y: 105 }, { id: 'o2', el: 'O', x: 420, y: 195 },
      ],
      edges: [
        { id: 'e1', from: 'c3', to: 'c2', type: 'single' }, { id: 'e2', from: 'c2', to: 'c4', type: 'single' },
        { id: 'e3', from: 'c2', to: 'c1', type: 'single' }, { id: 'e4', from: 'c1', to: 'o1', type: 'double' },
        { id: 'e5', from: 'c1', to: 'o2', type: 'single' },
      ],
    }),
  },
  {
    id: 'iso_11_b24_acrylic', gameId: 'isomer', grade: 11, chapterId: 'k11_c6', lesson: 'k11_b24',
    title: 'Acrylic acid (CH₂=CH–COOH)', substanceName: 'acrylic acid (propenoic acid)', exactMatch: true,
    formula: 'C₃H₄O₂', target: 1, C: 3, H: 4, O: 2, N: 0, acyclic: true, requireGroup: 'carboxylic-acid',
    desc: 'Vẽ CTCT thu gọn của acrylic acid (CH₂=CH–COOH): vừa có nối đôi C=C vừa có nhóm –COOH.',
    stepByStepHint: [
      'Dựng mạch 3 C với nối đôi C3=C2 và nối đơn C2–C1.',
      'Gắn nhóm –COOH tại C1 (=O và –OH).'
    ],
    coreExplanation: 'Acrylic acid (propenoic acid) là carboxylic acid không no có liên kết đôi C=C nên vừa có tính acid vừa tham gia phản ứng cộng Br₂ và trùng hợp.',
    sample: () => ({
      nodes: [{ id: 'c3', el: 'C', x: 120, y: 195 }, { id: 'c2', el: 'C', x: 220, y: 195 }, { id: 'c1', el: 'C', x: 320, y: 195 }, { id: 'o1', el: 'O', x: 320, y: 100 }, { id: 'o2', el: 'O', x: 425, y: 195 }],
      edges: [{ id: 'e1', from: 'c3', to: 'c2', type: 'double' }, { id: 'e2', from: 'c2', to: 'c1', type: 'single' }, { id: 'e3', from: 'c1', to: 'o1', type: 'double' }, { id: 'e4', from: 'c1', to: 'o2', type: 'single' }],
    }),
  },
  // Nomenclature (15 chất lớp 11 — chuẩn IUPAC tiếng Anh GDPT 2018)
  {
    id: 'nom_11_1', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c4', title: '2-methylbutane',
    answer: '2-methylbutane', chips: ['2-', '3-', 'methyl', 'but', 'prop', 'ane'],
    nodes: [{ id: 1, l: 'CH₃', x: 90, y: 110, m: true, c: '1' }, { id: 2, l: 'CH', x: 190, y: 110, m: true, c: '2' }, { id: 3, l: 'CH₂', x: 290, y: 110, m: true, c: '3' }, { id: 4, l: 'CH₃', x: 390, y: 110, m: true, c: '4' }, { id: 5, l: 'CH₃', x: 190, y: 42, m: false }],
    bonds: [[1, 2, 1], [2, 3, 1], [3, 4, 1], [2, 5, 1]],
    stepByStepHint: [
      'Chọn mạch C dài nhất có 4C (butane).',
      'Đánh số từ đầu gần nhánh –CH₃ nhất → vị trí số 2.'
    ],
    coreExplanation: 'Quy tắc IUPAC ưu tiên mạch carbon dài nhất, sau đó đánh số sao cho chỉ số vị trí nhánh là nhỏ nhất.'
  },
  {
    id: 'nom_11_2', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c4', title: '2,2-dimethylpropane',
    answer: '2,2-dimethylpropane', chips: ['2,2-', '2-', 'di', 'methyl', 'prop', 'ane'],
    nodes: [{ id: 1, l: 'CH₃', x: 130, y: 100, m: true, c: '1' }, { id: 2, l: 'C', x: 240, y: 100, m: true, c: '2' }, { id: 3, l: 'CH₃', x: 350, y: 100, m: true, c: '3' }, { id: 4, l: 'CH₃', x: 240, y: 38, m: false }, { id: 5, l: 'CH₃', x: 240, y: 162, m: false }],
    bonds: [[1, 2, 1], [2, 3, 1], [2, 4, 1], [2, 5, 1]],
    stepByStepHint: [
      'Mạch chính dài nhất là 3C (propane).',
      'Có 2 nhánh –CH₃ cùng gắn ở C2 nên ghi lặp "2,2-dimethyl".'
    ],
    coreExplanation: 'Khi nhiều nhánh giống nhau cùng gắn vào 1 nguyên tử C, phải lặp lại chỉ số vị trí cách nhau bằng dấu phẩy và thêm tiền tố di-, tri-.'
  },
  {
    id: 'nom_11_3', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c4', title: '2-methylbut-1-ene',
    answer: '2-methylbut-1-ene', chips: ['2-', '3-', 'methyl', 'but', '-1-ene', '-2-ene'],
    nodes: [{ id: 1, l: 'CH₂', x: 90, y: 110, m: true, c: '1' }, { id: 2, l: 'C', x: 190, y: 110, m: true, c: '2' }, { id: 3, l: 'CH₂', x: 290, y: 110, m: true, c: '3' }, { id: 4, l: 'CH₃', x: 390, y: 110, m: true, c: '4' }, { id: 5, l: 'CH₃', x: 190, y: 42, m: false }],
    bonds: [[1, 2, 2], [2, 3, 1], [3, 4, 1], [2, 5, 1]],
    stepByStepHint: [
      'Chọn mạch dài nhất chứa liên kết đôi (4C).',
      'Đánh số từ đầu gần nối đôi nhất → nối đôi ở C1 (-1-ene), nhánh ở C2.'
    ],
    coreExplanation: 'Với alkene, mạch chính bắt buộc chứa liên kết đôi C=C và ưu tiên đánh số nhỏ nhất cho vị trí liên kết đôi trước nhánh alkyl.'
  },
  {
    id: 'nom_11_4', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c4', title: 'but-2-yne',
    answer: 'but-2-yne', chips: ['but', 'prop', '-1-yne', '-2-yne', '-2-ene'],
    nodes: [{ id: 1, l: 'CH₃', x: 90, y: 95, m: true, c: '1' }, { id: 2, l: 'C', x: 190, y: 95, m: true, c: '2' }, { id: 3, l: 'C', x: 290, y: 95, m: true, c: '3' }, { id: 4, l: 'CH₃', x: 390, y: 95, m: true, c: '4' }],
    bonds: [[1, 2, 1], [2, 3, 3], [3, 4, 1]],
    stepByStepHint: [
      'Mạch thẳng 4C (but-) có liên kết ba (đuôi -yne).',
      'Liên kết ba nằm giữa C2 và C3 → chỉ số 2.'
    ],
    coreExplanation: 'But-2-yne là alkyne không có nguyên tử H gắn trực tiếp vào C nối ba nên không tạo kết tủa vàng với dung dịch AgNO₃/NH₃.'
  },
  {
    id: 'nom_11_5', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c5', title: 'propan-2-ol',
    answer: 'propan-2-ol', chips: ['propan', 'butan', '-1-ol', '-2-ol', 'al'],
    nodes: [{ id: 1, l: 'CH₃', x: 130, y: 110, m: true, c: '1' }, { id: 2, l: 'CH', x: 240, y: 110, m: true, c: '2' }, { id: 3, l: 'CH₃', x: 350, y: 110, m: true, c: '3' }, { id: 4, l: 'OH', x: 240, y: 42, m: false }],
    bonds: [[1, 2, 1], [2, 3, 1], [2, 4, 1]],
    stepByStepHint: [
      'Mạch chính 3C (propan-), nhóm chức alcohol –OH (đuôi -ol).',
      'Nhóm –OH gắn ở C số 2 → propan-2-ol.'
    ],
    coreExplanation: 'Nhóm –OH gắn vào C bậc II tạo alcohol bậc II; khi bị oxi hóa bởi CuO đun nóng tạo ketone (propanone).'
  },
  {
    id: 'nom_11_6', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c6', title: '3-methylbutanal',
    answer: '3-methylbutanal', chips: ['2-', '3-', 'methyl', 'butan', 'al', 'one'],
    nodes: [{ id: 1, l: 'CH₃', x: 85, y: 110, m: true, c: '4' }, { id: 2, l: 'CH', x: 185, y: 110, m: true, c: '3' }, { id: 3, l: 'CH₂', x: 285, y: 110, m: true, c: '2' }, { id: 4, l: 'CHO', x: 385, y: 110, m: true, c: '1' }, { id: 5, l: 'CH₃', x: 185, y: 42, m: false }],
    bonds: [[1, 2, 1], [2, 3, 1], [3, 4, 1], [2, 5, 1]],
    stepByStepHint: [
      'Đánh số 1 bắt buộc từ C của nhóm –CHO.',
      'Mạch chính 4C (butanal), nhánh –CH₃ ở C3 → 3-methylbutanal.'
    ],
    coreExplanation: 'Nhóm aldehyde (–CHO) luôn nằm ở đầu mạch (vị trí số 1) nên không cần ghi số 1 trước đuôi -al.'
  },
  {
    id: 'nom_11_7', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c4', title: '2,3-dimethylpentane',
    answer: '2,3-dimethylpentane', chips: ['2,3-', '3,4-', 'di', 'methyl', 'pent', 'ane'],
    nodes: [
      { id: 1, l: 'CH₃', x: 65, y: 115, m: true, c: '1' }, { id: 2, l: 'CH', x: 160, y: 115, m: true, c: '2' },
      { id: 3, l: 'CH', x: 255, y: 115, m: true, c: '3' }, { id: 4, l: 'CH₂', x: 350, y: 115, m: true, c: '4' },
      { id: 5, l: 'CH₃', x: 445, y: 115, m: true, c: '5' }, { id: 6, l: 'CH₃', x: 160, y: 45, m: false },
      { id: 7, l: 'CH₃', x: 255, y: 45, m: false },
    ],
    bonds: [[1, 2, 1], [2, 3, 1], [3, 4, 1], [4, 5, 1], [2, 6, 1], [3, 7, 1]],
    stepByStepHint: [
      'Mạch dài nhất gồm 5C (pentane) có 2 nhánh –CH₃.',
      'Đánh số từ trái sang phải để bộ chỉ số nhánh là (2,3) nhỏ hơn (3,4) → 2,3-dimethylpentane.'
    ],
    coreExplanation: 'Khi alkane có nhiều nhánh, chọn chiều đánh số sao cho tổng (và chỉ số đầu tiên) vị trí các nhánh nhỏ nhất.'
  },
  {
    id: 'nom_11_8', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c4', title: '3-methylpent-2-ene',
    answer: '3-methylpent-2-ene', chips: ['3-', '2-', 'methyl', 'pent', '-2-ene', '-3-ene'],
    nodes: [
      { id: 1, l: 'CH₃', x: 65, y: 115, m: true, c: '1' }, { id: 2, l: 'CH', x: 160, y: 115, m: true, c: '2' },
      { id: 3, l: 'C', x: 255, y: 115, m: true, c: '3' }, { id: 4, l: 'CH₂', x: 350, y: 115, m: true, c: '4' },
      { id: 5, l: 'CH₃', x: 445, y: 115, m: true, c: '5' }, { id: 6, l: 'CH₃', x: 255, y: 45, m: false },
    ],
    bonds: [[1, 2, 1], [2, 3, 2], [3, 4, 1], [4, 5, 1], [3, 6, 1]],
    stepByStepHint: [
      'Chọn mạch chính 5C chứa nối đôi C=C và đánh số từ đầu gần nối đôi hơn (trái → phải).',
      'Nối đôi ở C2 (-2-ene), nhánh –CH₃ ở C3 → 3-methylpent-2-ene.'
    ],
    coreExplanation: 'Trong danh pháp alkene theo chuẩn GDPT 2018, chỉ số vị trí nối đôi đặt ngay trước đuôi "-ene" và luôn ưu tiên đánh số nhỏ nhất cho nối đôi.'
  },
  {
    id: 'nom_11_9', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c4', title: '3-methylbut-1-yne',
    answer: '3-methylbut-1-yne', chips: ['3-', '2-', 'methyl', 'but', '-1-yne', '-3-yne'],
    nodes: [
      { id: 1, l: 'CH', x: 95, y: 115, m: true, c: '1' }, { id: 2, l: 'C', x: 195, y: 115, m: true, c: '2' },
      { id: 3, l: 'CH', x: 295, y: 115, m: true, c: '3' }, { id: 4, l: 'CH₃', x: 395, y: 115, m: true, c: '4' },
      { id: 5, l: 'CH₃', x: 295, y: 45, m: false },
    ],
    bonds: [[1, 2, 3], [2, 3, 1], [3, 4, 1], [3, 5, 1]],
    stepByStepHint: [
      'Đánh số 1 từ đầu gần liên kết ba C≡C nhất → mạch chính 4C (-1-yne).',
      'Nhánh –CH₃ gắn ở C3 → 3-methylbut-1-yne.'
    ],
    coreExplanation: 'Liên kết ba được ưu tiên đánh số nhỏ nhất trước nhánh alkyl nên phải đánh từ trái sang phải (nối ba ở 1, nhánh ở 3).'
  },
  {
    id: 'nom_11_10', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c5', title: '2-chlorobutane (Dẫn xuất halogen)',
    answer: '2-chlorobutane', chips: ['2-', '3-', 'chloro', 'bromo', 'but', 'ane'],
    nodes: [
      { id: 1, l: 'CH₃', x: 95, y: 115, m: true, c: '1' }, { id: 2, l: 'CH', x: 195, y: 115, m: true, c: '2' },
      { id: 3, l: 'CH₂', x: 295, y: 115, m: true, c: '3' }, { id: 4, l: 'CH₃', x: 395, y: 115, m: true, c: '4' },
      { id: 5, l: 'Cl', x: 195, y: 45, m: false },
    ],
    bonds: [[1, 2, 1], [2, 3, 1], [3, 4, 1], [2, 5, 1]],
    stepByStepHint: [
      'Mạch chính 4C (butane), nguyên tử thế là Cl (tiền tố "chloro").',
      'Đánh số từ đầu gần nguyên tử Cl hơn → vị trí số 2 → 2-chlorobutane.'
    ],
    coreExplanation: 'Trong danh pháp thay thế dẫn xuất halogen, nguyên tử halogen (fluoro, chloro, bromo, iodo) được gọi như nhánh đặt trước tên hydrocarbon mạch chính.'
  },
  {
    id: 'nom_11_11', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c5', title: '1-bromo-2-methylpropane',
    answer: '1-bromo-2-methylpropane', chips: ['1-', '2-', 'bromo-', 'methyl', 'prop', 'ane'],
    nodes: [
      { id: 1, l: 'Br', x: 80, y: 115, m: false }, { id: 2, l: 'CH₂', x: 175, y: 115, m: true, c: '1' },
      { id: 3, l: 'CH', x: 275, y: 115, m: true, c: '2' }, { id: 4, l: 'CH₃', x: 375, y: 115, m: true, c: '3' },
      { id: 5, l: 'CH₃', x: 275, y: 45, m: false },
    ],
    bonds: [[1, 2, 1], [2, 3, 1], [3, 4, 1], [3, 5, 1]],
    stepByStepHint: [
      'Mạch chính 3C (propane), đánh số 1 từ đầu gắn Br (bộ vị trí 1,2 nhỏ hơn 2,3).',
      'Xếp nhánh theo thứ tự chữ cái Alphabet: "b" (bromo) đứng trước "m" (methyl) → 1-bromo-2-methylpropane.'
    ],
    coreExplanation: 'Khi có đồng thời nhánh halogen và nhánh alkyl, gọi tên các nhóm thế theo thứ tự bảng chữ cái tiếng Anh (bromo trước methyl).'
  },
  {
    id: 'nom_11_12', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c5', title: '2-methylpropan-2-ol (Alcohol bậc III)',
    answer: '2-methylpropan-2-ol', chips: ['2-', 'methyl', 'propan', '-2-ol', '-1-ol', 'butan'],
    nodes: [
      { id: 1, l: 'CH₃', x: 130, y: 100, m: true, c: '1' }, { id: 2, l: 'C', x: 245, y: 100, m: true, c: '2' },
      { id: 3, l: 'CH₃', x: 360, y: 100, m: true, c: '3' }, { id: 4, l: 'OH', x: 245, y: 38, m: false },
      { id: 5, l: 'CH₃', x: 245, y: 162, m: false },
    ],
    bonds: [[1, 2, 1], [2, 3, 1], [2, 4, 1], [2, 5, 1]],
    stepByStepHint: [
      'Mạch chính dài nhất chứa C gắn –OH có 3C (propan-).',
      'Cả nhánh –CH₃ và nhóm –OH đều gắn tại C2 → 2-methylpropan-2-ol.'
    ],
    coreExplanation: 'Đây là alcohol bậc III (tert-butyl alcohol): có tới 3 gốc methyl gắn vào C mang –OH nên không bị oxi hóa bởi CuO đun nóng.'
  },
  {
    id: 'nom_11_13', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c6', title: 'pentan-2-one (Ketone)',
    answer: 'pentan-2-one', chips: ['pentan', 'butan', '-2-one', '-4-one', '-2-ol'],
    nodes: [
      { id: 1, l: 'CH₃', x: 65, y: 115, m: true, c: '1' }, { id: 2, l: 'C', x: 160, y: 115, m: true, c: '2' },
      { id: 3, l: 'CH₂', x: 255, y: 115, m: true, c: '3' }, { id: 4, l: 'CH₂', x: 350, y: 115, m: true, c: '4' },
      { id: 5, l: 'CH₃', x: 445, y: 115, m: true, c: '5' }, { id: 6, l: 'O', x: 160, y: 45, m: false },
    ],
    bonds: [[1, 2, 1], [2, 3, 1], [3, 4, 1], [4, 5, 1], [2, 6, 2]],
    stepByStepHint: [
      'Mạch chính 5C (pentan-), chứa nhóm chức ketone (C=O giữa mạch → đuôi "-one").',
      'Đánh số từ đầu gần C=O hơn → vị trí số 2 → pentan-2-one.'
    ],
    coreExplanation: 'Ketone có nhóm CH₃–CO– (methyl ketone như pentan-2-one) tham gia được phản ứng tạo kết tủa vàng iodoform (CHI₃) với I₂ trong NaOH.'
  },
  {
    id: 'nom_11_14', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c6', title: '2-methylpropanoic acid',
    answer: '2-methylpropanoic acid', chips: ['2-', '3-', 'methyl', 'propan', 'oic ', 'acid'],
    nodes: [
      { id: 1, l: 'CH₃', x: 105, y: 115, m: true, c: '3' }, { id: 2, l: 'CH', x: 205, y: 115, m: true, c: '2' },
      { id: 3, l: 'C', x: 305, y: 115, m: true, c: '1' }, { id: 4, l: 'O', x: 305, y: 45, m: false },
      { id: 5, l: 'OH', x: 405, y: 115, m: false }, { id: 6, l: 'CH₃', x: 205, y: 45, m: false },
    ],
    bonds: [[1, 2, 1], [2, 3, 1], [3, 4, 2], [3, 5, 1], [2, 6, 1]],
    stepByStepHint: [
      'Đánh số 1 bắt buộc từ nguyên tử C trong nhóm –COOH → mạch chính 3C (propanoic acid).',
      'Nhánh –CH₃ gắn vào C số 2 → 2-methylpropanoic acid.'
    ],
    coreExplanation: 'Trong mọi carboxylic acid mạch hở, nguyên tử C của nhóm chức –COOH luôn được ưu tiên đánh số 1.'
  },
  {
    id: 'nom_11_15', gameId: 'nomenclature', grade: 11, chapterId: 'k11_c6', title: 'butanoic acid',
    answer: 'butanoic acid', chips: ['propan', 'butan', 'pentan', 'oic ', 'acid'],
    nodes: [
      { id: 1, l: 'CH₃', x: 70, y: 115, m: true, c: '4' }, { id: 2, l: 'CH₂', x: 160, y: 115, m: true, c: '3' },
      { id: 3, l: 'CH₂', x: 250, y: 115, m: true, c: '2' }, { id: 4, l: 'C', x: 340, y: 115, m: true, c: '1' },
      { id: 5, l: 'O', x: 340, y: 45, m: false }, { id: 6, l: 'OH', x: 430, y: 115, m: false },
    ],
    bonds: [[1, 2, 1], [2, 3, 1], [3, 4, 1], [4, 5, 2], [4, 6, 1]],
    stepByStepHint: [
      'Đếm tổng số C mạch thẳng tính cả C của nhóm –COOH: 4C (butan-).',
      'Ghép đuôi carboxylic acid → butanoic acid (tên thường: butyric acid).'
    ],
    coreExplanation: 'Butanoic acid (C₃H₇COOH) là acid có trong bơ ôi, tạo liên kết hydrogen bền nên có nhiệt độ sôi cao hơn hẳn các alcohol và ester cùng khối lượng phân tử.'
  },
  // Bingo (1 bộ lớp 11)
  {
    id: 'bng_11_1', gameId: 'bingo', grade: 11, chapterId: 'k11_c2', title: 'Bộ Bingo Hóa 11 (16 ô)',
    stepByStepHint: [
      'Nắm chắc tính chất đặc trưng của N₂/NH₃/HNO₃/SO₂ và nguyên lí Le Chatelier.',
      'Phân biệt các thuốc thử hữu cơ (Br₂, Cu(OH)₂, AgNO₃/NH₃).'
    ],
    coreExplanation: 'Hệ thống hóa nhanh Hóa vô cơ (Cân bằng, Nitrogen–Sulfur) và Hóa hữu cơ 11 (Hydrocarbon, Alcohol, Phenol, Carbonyl, Carboxylic acid).',
    cards: [
      { c: 'N₂', q: 'Khí trơ ở nhiệt độ thường do liên kết N≡N bền.' }, { c: 'NH₃', q: 'Khí mùi khai, có tính base yếu theo Brønsted–Lowry.' },
      { c: 'HNO₃', q: 'Acid mạnh, có 1 liên kết cho–nhận N→O.' }, { c: 'SO₂', q: 'Khí vừa có tính khử, vừa có tính oxi hóa.' },
      { c: 'Oleum', q: 'Sản phẩm hấp thụ SO₃ vào H₂SO₄ đặc (H₂SO₄·nSO₃).' }, { c: 'pH < 7', q: 'Môi trường dung dịch có tính acid.' },
      { c: 'Le Chatelier', q: 'Nguyên lí dự đoán chiều chuyển dịch cân bằng.' }, { c: 'CH₄', q: 'Alkane đơn giản nhất, cấu trúc tứ diện đều.' },
      { c: 'C₂H₄', q: 'Alkene làm mất màu Br₂, kích thích quả chín.' }, { c: 'C₂H₂', q: 'Alkyne tạo kết tủa vàng nhạt với AgNO₃/NH₃.' },
      { c: 'C₆H₆', q: 'Benzene — arene vòng thơm 6 cạnh bền.' }, { c: 'Phenol', q: '–OH gắn trực tiếp vòng benzene, tạo kết tủa trắng với Br₂.' },
      { c: 'Glycerol', q: 'Alcohol đa chức hòa tan Cu(OH)₂ thành phức xanh lam.' }, { c: 'HCHO', q: 'Aldehyde đơn giản nhất (formalin).' },
      { c: 'Acetone', q: 'Ketone phổ biến nhất (propanone).' }, { c: 'HCOOH', q: 'Formic acid — acid duy nhất có phản ứng tráng bạc.' },
    ],
  },
  // Drill (25 câu tốc độ & Đúng/Sai chuẩn KNTT 11 — Markovnikov, Zaitsev, mưa acid, phú dưỡng, H₂SO₄ đặc háo nước...)
  {
    id: 'drl_11_1', hidden: true, gameId: 'drill', grade: 11, chapterId: 'k11_c1', title: 'Le Chatelier: Tăng áp suất',
    topic: 'Cân bằng Le Chatelier',
    q: 'Xét cân bằng N₂(g) + 3H₂(g) ⇌ 2NH₃(g) (ΔᵣH°₂₉₈ < 0). Khi TĂNG áp suất, cân bằng chuyển dịch theo chiều nào?',
    options: ['Chiều thuận (tạo thêm NH₃)', 'Chiều nghịch', 'Không chuyển dịch', 'Phản ứng dừng lại'], ans: 0,
    stepByStepHint: [
      'Đếm tổng hệ số chất khí 2 vế (trái: 1+3 = 4 mol; phải: 2 mol).',
      'Tăng áp suất → cân bằng dịch sang chiều GIẢM số mol khí (chiều thuận).'
    ],
    coreExplanation: 'Theo nguyên lí Le Chatelier, hệ luôn chuyển dịch theo chiều chống lại tác động bên ngoài: tăng P thì hệ giảm số phân tử khí (4 → 2, chiều thuận).'
  },
  {
    id: 'drl_11_2', gameId: 'drill', grade: 11, chapterId: 'k11_c1', title: 'Le Chatelier: Tăng nhiệt độ',
    topic: 'Cân bằng Le Chatelier',
    q: 'Với cân bằng tỏa nhiệt N₂(g) + 3H₂(g) ⇌ 2NH₃(g) (ΔᵣH°₂₉₈ = -91,8 kJ), khi TĂNG nhiệt độ cân bằng chuyển dịch theo chiều nào?',
    options: ['Chiều thuận', 'Chiều nghịch (chiều thu nhiệt)', 'Không chuyển dịch', 'Chỉ tăng tốc độ chiều thuận'], ans: 1,
    stepByStepHint: [
      'ΔᵣH°₂₉₈ < 0 nghĩa là chiều thuận tỏa nhiệt, chiều nghịch thu nhiệt.',
      'Tăng nhiệt độ → dịch chuyển theo chiều thu nhiệt (chiều nghịch).'
    ],
    coreExplanation: 'Tăng nhiệt độ làm cân bằng dịch chuyển theo chiều hấp thụ nhiệt lượng (ΔᵣH > 0) để làm giảm sự tăng nhiệt, tức chiều nghịch.'
  },
  {
    id: 'drl_11_3', hidden: true, gameId: 'drill', grade: 11, chapterId: 'k11_c1', title: 'Tính pH dung dịch HCl 0,01M',
    topic: 'Tính pH',
    q: 'Giá trị pH của dung dịch HCl nồng độ 0,01 M là bao nhiêu?',
    options: ['pH = 1', 'pH = 2', 'pH = 12', 'pH = 0,01'], ans: 1,
    stepByStepHint: [
      'HCl là acid mạnh điện li hoàn toàn nên [H⁺] = 0,01 = 10⁻² M.',
      'Tính pH = -lg[H⁺] = -lg(10⁻²) = 2.'
    ],
    coreExplanation: 'Acid mạnh phân li 100% trong nước tạo ion H⁺ (H₃O⁺); thang pH là hàm logarit âm cơ số 10 của nồng độ H⁺.'
  },
  {
    id: 'drl_11_4', hidden: true, gameId: 'drill', grade: 11, chapterId: 'k11_c1', title: 'Tính pH dung dịch NaOH 0,001M',
    topic: 'Tính pH',
    q: 'Giá trị pH của dung dịch NaOH nồng độ 0,001 M ở 25 °C là bao nhiêu?',
    options: ['pH = 3', 'pH = 10', 'pH = 11', 'pH = 13'], ans: 2,
    stepByStepHint: [
      'NaOH điện li hoàn toàn → [OH⁻] = 10⁻³ M ⇒ pOH = 3.',
      'Ở 25 °C, pH + pOH = 14 ⇒ pH = 11.'
    ],
    coreExplanation: 'Tích số ion của nước ở 25 °C là [H⁺][OH⁻] = 10⁻¹⁴ nên [H⁺] = 10⁻¹¹ M, suy ra pH = 11 (môi trường base mạnh).'
  },
  {
    id: 'drl_11_5', gameId: 'drill', grade: 11, chapterId: 'k11_c1', title: 'Chuẩn độ Acid – Base với Phenolphthalein',
    topic: 'Ch. 1: Chuẩn độ dung dịch',
    q: 'Khi chuẩn độ dung dịch HCl (dưới bình tam giác, có phenolphthalein) bằng dung dịch NaOH chuẩn từ burette, điểm kết thúc chuẩn độ được nhận biết khi dung dịch chuyển từ:',
    options: ['Không màu sang hồng nhạt bền trong ~30 giây', 'Màu xanh sang màu đỏ', 'Màu hồng sang không màu', 'Không màu sang vàng đậm'], ans: 0,
    stepByStepHint: [
      'Phenolphthalein không màu ở pH < 8,2 và chuyển màu hồng ở môi trường base (pH > 8,2).',
      'Khi nhỏ dư đúng 1 giọt NaOH tại điểm tương đương, dung dịch hóa hồng nhạt bền.'
    ],
    coreExplanation: 'Chuẩn độ dựa trên phản ứng trung hòa H⁺ + OH⁻ → H₂O; sự đổi màu đột ngột của chất chỉ thị gần điểm tương đương giúp tính chính xác nồng độ dung dịch chưa biết.'
  },
  {
    id: 'drl_11_6', gameId: 'drill', grade: 11, chapterId: 'k11_c2', title: 'Nguyên nhân tính trơ của khí N₂',
    topic: 'Ch. 2: Đơn chất Nitrogen',
    q: 'Ở nhiệt độ thường, khí nitrogen (N₂) khá trơ về mặt hóa học là do nguyên nhân nào sau đây?',
    options: ['Phân tử N₂ chứa liên kết ba N≡N có năng lượng liên kết rất lớn (945 kJ/mol)', 'Nitrogen có độ âm điện nhỏ nhất chu kì 2', 'Phân tử N₂ có liên kết ion bền', 'N₂ có khối lượng phân tử rất lớn'], ans: 0,
    stepByStepHint: [
      'Nhớ công thức cấu tạo của N₂: N≡N (1 liên kết σ và 2 liên kết π).',
      'Liên kết ba rất ngắn và có năng lượng phá vỡ lên tới 945 kJ/mol.'
    ],
    coreExplanation: 'Cần năng lượng hoạt hóa rất lớn (nhiệt độ cao ~3000 °C hoặc tia lửa điện) mới bẻ gãy được liên kết ba N≡N, nên N₂ trơ ở điều kiện thường.'
  },
  {
    id: 'drl_11_7', gameId: 'drill', grade: 11, chapterId: 'k11_c2', title: 'Hiện tượng Phú dưỡng (Eutrophication)',
    topic: 'Ch. 2: Môi trường & Phú dưỡng',
    q: 'Hiện tượng phú dưỡng ở ao, hồ (tảo nở hoa dày đặc, cá chết hàng loạt) chủ yếu do dư thừa hàm lượng hợp chất của hai nguyên tố dinh dưỡng nào?',
    options: ['Nitrogen (N) và Phosphorus (P)', 'Carbon (C) và Sulfur (S)', 'Sodium (Na) và Potassium (K)', 'Iron (Fe) và Copper (Cu)'], ans: 0,
    stepByStepHint: [
      'Nguồn gây phú dưỡng là nước thải sinh hoạt, phân bón hóa học dư rửa trôi vào ao hồ.',
      'Hai nguyên tố kích thích tảo sinh sôi ồ ạt là N (NO₃⁻, NH₄⁺) và P (PO₄³⁻).'
    ],
    coreExplanation: 'Dư thừa N và P làm tảo phát triển bùng phát che ánh sáng; khi tảo chết bị vi khuẩn phân hủy tiêu thụ cạn kiệt O₂ hòa tan trong nước gây chết sinh vật thủy sinh.'
  },
  {
    id: 'drl_11_8', gameId: 'drill', grade: 11, chapterId: 'k11_c2', title: 'Tác nhân chính gây Mưa acid',
    topic: 'Ch. 2: Mưa acid',
    q: 'Hai loại khí thải công nghiệp nào là tác nhân chính gây ra hiện tượng mưa acid (nước mưa có pH < 5,6)?',
    options: ['SO₂ và các oxide của nitrogen (NOₓ)', 'CH₄ và H₂', 'O₂ và N₂', 'He và Ar'], ans: 0,
    stepByStepHint: [
      'Đốt than đá, dầu mỏ và khí thải động cơ phát thải SO₂ và NOₓ.',
      'Trong khí quyển, chúng bị oxi hóa và hòa tan vào nước mưa tạo H₂SO₄ và HNO₃.'
    ],
    coreExplanation: 'SO₂ và NO₂ phản ứng với O₂ và hơi nước trong khí quyển sinh ra các acid mạnh (H₂SO₄, HNO₃) làm hạ pH nước mưa xuống dưới 5,6, ăn mòn công trình và hủy hoại hệ sinh thái.'
  },
  {
    id: 'drl_11_9', gameId: 'drill', grade: 11, chapterId: 'k11_c2', title: 'Tính háo nước của H₂SO₄ đặc',
    topic: 'Ch. 2: Sulfuric acid đặc',
    q: 'Nhỏ vài giọt H₂SO₄ đặc vào đường saccharose (C₁₂H₂₂O₁₁) thấy đường hóa đen, sau đó khối rắn xốp trào dâng kèm bọt khí. Hiện tượng hóa đen là do tính chất nào của H₂SO₄ đặc?',
    options: ['Tính háo nước mạnh (tách nước tạo than C) rồi oxi hóa một phần C thành CO₂, SO₂', 'Tính base mạnh', 'Tính dễ bay hơi', 'Tính khử mạnh'], ans: 0,
    stepByStepHint: [
      'C₁₂H₂₂O₁₁ bị H₂SO₄ đặc rút toàn bộ H₂O thành carbon đen: C₁₂H₂₂O₁₁ → 12C + 11H₂O.',
      'Sau đó H₂SO₄ đặc oxi hóa một phần C tạo khí CO₂ và SO₂ đẩy cột than trào lên.'
    ],
    coreExplanation: 'H₂SO₄ đặc có ái lực cực lớn với nước nên hút nước mạnh từ hợp chất hữu cơ (gây bỏng da rất sâu); khi pha loãng BẮT BUỘC rót từ từ H₂SO₄ đặc vào nước.'
  },
  {
    id: 'drl_11_10', gameId: 'drill', grade: 11, chapterId: 'k11_c2', title: 'Đúng/Sai: Quy tắc pha loãng H₂SO₄ đặc',
    topic: 'Đúng / Sai — An toàn phòng Lab',
    q: 'Nhận định: "Để pha loãng H₂SO₄ đặc an toàn, ta rót từ từ NƯỚC vào bình đựng H₂SO₄ đặc và khuấy nhẹ." Nhận định này:',
    options: ['Sai hoàn toàn — Phải rót từ từ H₂SO₄ đặc vào nước và khuấy đều', 'Đúng hoàn toàn', 'Đúng nếu dùng nước nóng', 'Cách nào cũng an toàn như nhau'], ans: 0,
    stepByStepHint: [
      'H₂SO₄ đặc nặng hơn nước và khi hòa tan tỏa nhiệt cực mạnh.',
      'Nếu rót nước vào acid, nước nổi lên trên sôi đột ngột bắn tung tóe giọt acid gây bỏng nguy hiểm.'
    ],
    coreExplanation: 'Rót từ từ acid đặc (nặng hơn) xuống nước giúp acid chìm dần và khuếch tán nhiệt lượng ra toàn bộ khối nước có nhiệt dung lớn, đảm bảo an toàn tuyệt đối.'
  },
  {
    id: 'drl_11_11', gameId: 'drill', grade: 11, chapterId: 'k11_c3', title: 'Phương pháp tách tinh dầu sả / chanh',
    topic: 'Ch. 3: Tách & Tinh chế HCHC',
    q: 'Để tách tinh dầu sả hoặc tinh dầu vỏ bưởi (nhẹ hơn nước, không tan trong nước) khỏi hỗn hợp nước sau chưng cất lôi cuốn hơi nước, người ta dùng kỹ thuật nào?',
    options: ['Chiết lỏng – lỏng (bằng phễu chiết)', 'Kết tinh', 'Lọc qua giấy lọc thường', 'Cô cạn ở nhiệt độ cao'], ans: 0,
    stepByStepHint: [
      'Tinh dầu không tan trong nước và nhẹ hơn nước nên nổi thành lớp riêng phía trên.',
      'Dùng phễu chiết mở khóa xả lớp nước phía dưới, thu lớp tinh dầu phía trên.'
    ],
    coreExplanation: 'Phương pháp chiết lỏng – lỏng tách các chất lỏng không trộn lẫn vào nhau dựa trên sự khác biệt về độ tan và khối lượng riêng.'
  },
  {
    id: 'drl_11_12', gameId: 'drill', grade: 11, chapterId: 'k11_c4', title: 'Quy tắc Markovnikov: Cộng HBr vào Propene',
    topic: 'Ch. 4: Quy tắc Markovnikov',
    q: 'Theo quy tắc Markovnikov, sản phẩm CHÍNH của phản ứng cộng HBr vào propene (CH₂=CH–CH₃) là chất nào?',
    options: ['CH₃–CHBr–CH₃ (2-bromopropane)', 'CH₂Br–CH₂–CH₃ (1-bromopropane)', 'CH₂Br–CHBr–CH₃', 'CH₃–CH₂–CH₃'], ans: 0,
    stepByStepHint: [
      'Quy tắc Markovnikov: Nguyên tử H (phần dương) ưu tiên cộng vào C nối đôi có NHIỀU H hơn (CH₂=).',
      'Nguyên tử Br (phần âm) cộng vào C nối đôi có ÍT H hơn (=CH–) → tạo 2-bromopropane.'
    ],
    coreExplanation: 'Cơ chế cộng electrophile đi qua carbocation trung gian bậc II (CH₃–CH⁺–CH₃) bền vững hơn nhiều so với carbocation bậc I nên tạo sản phẩm chính 2-bromopropane.'
  },
  {
    id: 'drl_11_13', gameId: 'drill', grade: 11, chapterId: 'k11_c4', title: 'Quy tắc Markovnikov: Hydrate hóa Propene',
    topic: 'Ch. 4: Quy tắc Markovnikov',
    q: 'Sản phẩm CHÍNH khi cho propene (CH₂=CH–CH₃) cộng H₂O (xúc tác H₃PO₄, t°) là alcohol nào?',
    options: ['Propan-2-ol (CH₃–CH(OH)–CH₃)', 'Propan-1-ol (CH₃–CH₂–CH₂OH)', 'Ethanol', 'Propanal'], ans: 0,
    stepByStepHint: [
      'Tách H₂O thành H–OH: H gắn vào =CH₂ (nhiều H hơn), nhóm –OH gắn vào =CH– (ít H hơn).',
      'Thu được sản phẩm chính là alcohol bậc II: propan-2-ol.'
    ],
    coreExplanation: 'Nhờ hiệu ứng đẩy electron của 2 nhóm –CH₃ làm bền hóa carbocation bậc II, phản ứng cộng nước vào alkene bất đối xứng tuân thủ chặt chẽ quy tắc Markovnikov.'
  },
  {
    id: 'drl_11_14', gameId: 'drill', grade: 11, chapterId: 'k11_c4', title: 'Điều kiện có Đồng phân hình học (cis–trans)',
    topic: 'Ch. 4: Đồng phân hình học',
    q: 'Alkene nào sau đây CÓ đồng phân hình học (cis – trans)?',
    options: ['Pent-2-ene (CH₃–CH=CH–CH₂–CH₃)', 'Propene (CH₂=CH–CH₃)', '2-methylpropene (CH₂=C(CH₃)₂)', 'But-1-ene (CH₂=CH–CH₂–CH₃)'], ans: 0,
    stepByStepHint: [
      'Điều kiện: mỗi nguyên tử C mang nối đôi C=C phải gắn 2 nguyên tử/nhóm nguyên tử KHÁC NHAU (a ≠ b và c ≠ d).',
      'Các alk-1-ene có đầu =CH₂ (2 H giống nhau) nên bị loại ngay → chỉ còn pent-2-ene.'
    ],
    coreExplanation: 'Trong pent-2-ene, C2 gắn (–H, –CH₃) và C3 gắn (–H, –C₂H₅) đều khác nhau từng đôi một nên tạo được đồng phân cis và trans.'
  },
  {
    id: 'drl_11_15', gameId: 'drill', grade: 11, chapterId: 'k11_c4', title: 'Oxi hóa Arene bằng KMnO₄ đun nóng',
    topic: 'Ch. 4: Arene (Hydrocarbon thơm)',
    q: 'Khi đun nóng với dung dịch KMnO₄, chất nào sau đây làm mất màu tím của KMnO₄ và xuất hiện kết tủa nâu đen MnO₂?',
    options: ['Toluene (C₆H₅CH₃)', 'Benzene (C₆H₆)', 'Methane (CH₄)', 'Propane (C₃H₈)'], ans: 0,
    stepByStepHint: [
      'Benzene có vòng thơm cực bền nên không làm mất màu KMnO₄ dù đun nóng.',
      'Toluene có nhánh –CH₃ gắn vào vòng thơm bị oxi hóa bởi KMnO₄ đun nóng thành muối potassium benzoate (C₆H₅COOK).'
    ],
    coreExplanation: 'Vòng thơm làm hoạt hóa liên kết C–H ở vị trí benzyl (nhóm –CH₃) khiến toluene bị oxi hóa bởi KMnO₄ khi đun nóng, giúp phân biệt toluene với benzene.'
  },
  {
    id: 'drl_11_16', gameId: 'drill', grade: 11, chapterId: 'k11_c4', title: 'Cracking & Reforming trong lọc dầu',
    topic: 'Ch. 4: Chế biến dầu mỏ',
    q: 'Trong công nghiệp lọc dầu, quá trình biến đổi alkane mạch không nhánh thành alkane mạch nhánh hoặc hydrocarbon thơm nhằm tăng chỉ số octane của xăng gọi là gì?',
    options: ['Reforming', 'Hydrogen hóa', 'Xà phòng hóa', 'Trùng ngưng'], ans: 0,
    stepByStepHint: [
      'Cracking là bẻ gãy mạch C dài thành mạch ngắn hơn.',
      'Reforming là "tái cấu trúc" mạch thẳng thành mạch nhánh/vòng thơm mà giữ gần nguyên số C.'
    ],
    coreExplanation: 'Alkane mạch phân nhánh và arene cháy êm hơn trong động cơ đốt trong (chỉ số octane cao hơn) nên reforming giúp nâng cao chất lượng xăng thương phẩm.'
  },
  {
    id: 'drl_11_17', gameId: 'drill', grade: 11, chapterId: 'k11_c5', title: 'Quy tắc Zaitsev: Tách HBr từ 2-bromobutane',
    topic: 'Ch. 5: Quy tắc Zaitsev',
    q: 'Đun nóng 2-bromobutane (CH₃–CHBr–CH₂–CH₃) với KOH trong ethanol. Theo quy tắc Zaitsev, sản phẩm alkene CHÍNH thu được là:',
    options: ['But-2-ene (CH₃–CH=CH–CH₃)', 'But-1-ene (CH₂=CH–CH₂–CH₃)', 'Butan-2-ol', 'But-2-yne'], ans: 0,
    stepByStepHint: [
      'Quy tắc Zaitsev: Nguyên tử Br tách ra cùng nguyên tử H ở nguyên tử C bên cạnh có BẬC CAO HƠN (ít H hơn).',
      'C3 (–CH₂–) ít H hơn C1 (–CH₃) → nối đôi hình thành giữa C2 và C3 tạo but-2-ene.'
    ],
    coreExplanation: 'Alkene có nhiều nhóm thế alkyl gắn vào nối đôi C=C (but-2-ene) bền nhiệt động hơn alkene đầu mạch (but-1-ene) nên là sản phẩm tách chính.'
  },
  {
    id: 'drl_11_18', gameId: 'drill', grade: 11, chapterId: 'k11_c5', title: 'Quy tắc Zaitsev: Tách nước từ Butan-2-ol',
    topic: 'Ch. 5: Quy tắc Zaitsev',
    q: 'Đun nóng butan-2-ol với H₂SO₄ đặc ở 170 °C xảy ra phản ứng tách nước tạo sản phẩm alkene CHÍNH là:',
    options: ['But-2-ene', 'But-1-ene', 'Dibutyl ether', 'Butanone'], ans: 0,
    stepByStepHint: [
      'Ở 170 °C (H₂SO₄ đặc), alcohol tách nước nội phân tử tạo alkene (140 °C mới tạo ether).',
      'Áp dụng quy tắc Zaitsev: tách –OH ở C2 cùng H ở C3 (ít H hơn C1) → but-2-ene.'
    ],
    coreExplanation: 'Tương tự phản ứng tách HX của dẫn xuất halogen, phản ứng tách H₂O của alcohol bất đối xứng ưu tiên tạo alkene thế nhiều hơn (bền hơn) là but-2-ene.'
  },
  {
    id: 'drl_11_19', gameId: 'drill', grade: 11, chapterId: 'k11_c5', title: 'Đúng/Sai: Tác hại của dẫn xuất CFC',
    topic: 'Đúng / Sai — Dẫn xuất halogen',
    q: 'Nhận định: "Các hợp chất CFC (chlorofluorocarbon) từng dùng làm chất sinh hàn rất trơ ở tầng đối lưu nhưng khi lên tầng bình lưu tạo gốc tự do Cl• phá hủy tầng ozone." Nhận định này:',
    options: ['Đúng', 'Sai — CFC giúp làm dày thêm tầng ozone', 'Sai — CFC tan hoàn toàn trong nước mưa ngay tầng mặt đất', 'Sai — CFC là hydrocarbon không chứa halogen'], ans: 0,
    stepByStepHint: [
      'Dưới tia UV ở tầng bình lưu, liên kết C–Cl trong CFC đứt tạo gốc Cl•.',
      'Mỗi gốc Cl• xúc tác phân hủy hàng chục nghìn phân tử O₃ thành O₂.'
    ],
    coreExplanation: 'Do cơ chế dây chuyền phá hủy tầng ozone của gốc Cl•, Nghị định thư Montreal đã cấm sản xuất CFC và thay thế bằng các môi chất làm lạnh thân thiện hơn.'
  },
  {
    id: 'drl_11_20', gameId: 'drill', grade: 11, chapterId: 'k11_c5', title: 'Oxi hóa Alcohol bậc I và bậc II bằng CuO',
    topic: 'Ch. 5: Alcohol',
    q: 'Đun nóng propan-2-ol (CH₃–CH(OH)–CH₃) với bột CuO màu đen thu được sản phẩm hữu cơ chính là gì?',
    options: ['Propanone (CH₃–CO–CH₃)', 'Propanal (CH₃–CH₂–CHO)', 'Propanoic acid', 'Propene'], ans: 0,
    stepByStepHint: [
      'Xác định bậc của propan-2-ol: nhóm –OH gắn ở C bậc II.',
      'Alcohol bậc I + CuO (t°) → Aldehyde; Alcohol bậc II + CuO (t°) → Ketone.'
    ],
    coreExplanation: 'Nguyên tử C bậc II mang nhóm –OH chỉ còn 1 nguyên tử H nên khi bị CuO oxi hóa (tách hydrogen) tạo nhóm C=O nằm giữa mạch (ketone: propanone).'
  },
  {
    id: 'drl_11_21', gameId: 'drill', grade: 11, chapterId: 'k11_c5', title: 'Tính acid rất yếu của Phenol',
    topic: 'Ch. 5: Phenol',
    q: 'Phát biểu nào sau đây ĐÚNG khi nói về tính acid của Phenol (C₆H₅OH)?',
    options: ['Phenol tác dụng được với dung dịch NaOH nhưng KHÔNG làm đổi màu quỳ tím', 'Phenol làm quỳ tím hóa đỏ mạnh hơn HCl', 'Phenol tác dụng mạnh với NaHCO₃ giải phóng khí CO₂', 'Phenol hoàn toàn không phản ứng với NaOH'], ans: 0,
    stepByStepHint: [
      'So sánh lực acid: CH₃COOH > H₂CO₃ > C₆H₅OH > H₂O > C₂H₅OH.',
      'Phenol yếu hơn cả H₂CO₃ nên không đẩy được CO₂ từ NaHCO₃ và không đổi màu quỳ, nhưng vẫn phản ứng với base mạnh NaOH.'
    ],
    coreExplanation: 'Phenol có hằng số phân li acid rất nhỏ (Kₐ ≈ 10⁻¹⁰) nên đủ phản ứng trung hòa với NaOH tạo sodium phenolate tan, nhưng quá yếu để đổi màu quỳ tím hay phản ứng với NaHCO₃.'
  },
  {
    id: 'drl_11_22', gameId: 'drill', grade: 11, chapterId: 'k11_c6', title: 'Điều kiện phản ứng tạo Iodoform (CHI₃)',
    topic: 'Ch. 6: Hợp chất Carbonyl',
    q: 'Hợp chất carbonyl nào sau đây KHÔNG cho kết tủa vàng sáng iodoform (CHI₃) khi đun với I₂ trong dung dịch NaOH?',
    options: ['Methanal (HCHO)', 'Ethanal (CH₃CHO)', 'Propanone (CH₃COCH₃)', 'Butanone (CH₃COCH₂CH₃)'], ans: 0,
    stepByStepHint: [
      'Điều kiện phản ứng iodoform: phân tử phải chứa nhóm methyl carbonyl (CH₃–CO–).',
      'Ethanal, propanone và butanone đều có nhóm CH₃–CO–; riêng HCHO không có nhóm –CH₃.'
    ],
    coreExplanation: 'Các hợp chất chứa nhóm CH₃–CO– (acetaldehyde và mọi methyl ketone) bị halogen hóa ở nhóm –CH₃ rồi cắt mạch trong kiềm tạo kết tủa vàng CHI₃ có mùi đặc trưng.'
  },
  {
    id: 'drl_11_23', gameId: 'drill', grade: 11, chapterId: 'k11_c6', title: 'Đúng/Sai: So sánh Aldehyde & Ketone',
    topic: 'Đúng / Sai — Hợp chất Carbonyl',
    q: 'Nhận định: "Khử aldehyde bằng NaBH₄ hoặc LiAlH₄ thu được alcohol bậc I, còn khử ketone thu được alcohol bậc II." Nhận định này:',
    options: ['Đúng', 'Sai — Khử ketone thu được alcohol bậc III', 'Sai — Khử aldehyde thu được carboxylic acid', 'Sai — Ketone không bị khử bởi NaBH₄'], ans: 0,
    stepByStepHint: [
      'R–CHO + 2[H] → R–CH₂OH (alcohol bậc I).',
      'R–CO–R\' + 2[H] → R–CH(OH)–R\' (alcohol bậc II).'
    ],
    coreExplanation: 'Phản ứng khử cộng H₂ vào nối đôi C=O chuyển hóa nhóm –CHO đầu mạch thành –CH₂OH (bậc I) và nhóm –CO– giữa mạch thành –CH(OH)– (bậc II).'
  },
  {
    id: 'drl_11_24', gameId: 'drill', grade: 11, chapterId: 'k11_c6', title: 'Nhiệt độ sôi vượt trội của Carboxylic acid',
    topic: 'Ch. 6: Carboxylic acid',
    q: 'So sánh nhiệt độ sôi của 3 chất có phân tử khối gần bằng nhau: CH₃COOH (60), C₃H₇OH (60), CH₃CH₂CHO (58). Chất có nhiệt độ sôi CAO NHẤT là:',
    options: ['CH₃COOH (118 °C)', 'C₃H₇OH (97 °C)', 'CH₃CH₂CHO (49 °C)', 'Cả 3 có nhiệt độ sôi bằng nhau'], ans: 0,
    stepByStepHint: [
      'Aldehyde không tạo được liên kết hydrogen liên phân tử nên sôi thấp nhất.',
      'Carboxylic acid tạo liên kết hydrogen mạnh hơn alcohol (tạo dạng dimer vòng 2 liên kết H).'
    ],
    coreExplanation: 'Hai phân tử carboxylic acid liên kết chặt với nhau bằng 2 liên kết hydrogen tạo dạng dimer bền vững, làm nhiệt độ sôi cao hơn hẳn alcohol và aldehyde cùng phân tử khối.'
  },
  {
    id: 'drl_11_25', gameId: 'drill', grade: 11, chapterId: 'k11_c6', title: 'Acid đặc biệt có phản ứng tráng bạc',
    topic: 'Ch. 6: Carboxylic acid',
    q: 'Carboxylic acid nào sau đây vừa làm đỏ quỳ tím, vừa có phản ứng tráng bạc với thuốc thử Tollens ([Ag(NH₃)₂]OH)?',
    options: ['Formic acid (HCOOH)', 'Acetic acid (CH₃COOH)', 'Propanoic acid (C₂H₅COOH)', 'Oxalic acid (HOOC–COOH)'], ans: 0,
    stepByStepHint: [
      'Viết rõ công thức cấu tạo của HCOOH: H–C(=O)–OH.',
      'Nhận thấy phân tử chứa đồng thời nhóm chức acid (–COOH) và cấu trúc giống aldehyde (H–C=O).'
    ],
    coreExplanation: 'Formic acid (methanoic acid) là carboxylic acid duy nhất có nguyên tử H gắn trực tiếp vào C=O nên thể hiện tính khử của aldehyde (tráng bạc và làm mất màu nước Br₂).'
  },
  {
    id: 'drl_11_26', gameId: 'drill', grade: 11, chapterId: 'k11_c1', lesson: 'k11_b1', title: 'Biểu thức Hằng số cân bằng Kc (Bỏ chất rắn)',
    topic: 'Ch. 1: Hằng số cân bằng Kc',
    q: 'Cho phản ứng thuận nghịch dị thể: C(s) + CO₂(g) ⇌ 2CO(g). Biểu thức hằng số cân bằng Kc ĐÚNG của phản ứng trên là biểu thức nào?',
    options: [
      'Kc = [CO]² / [CO₂]  (không đưa chất rắn C(s) vào Kc)',
      'Kc = [CO]² / ([C]·[CO₂])',
      'Kc = [CO] / [CO₂]',
      'Kc = [C]·[CO₂] / [CO]²',
    ],
    ans: 0,
    stepByStepHint: [
      'Biểu thức Kc chỉ chứa nồng độ mol ở trạng thái cân bằng của các CHẤT KHÍ và CHẤT TAN trong dung dịch.',
      'Chất rắn nguyên chất như C(s), CaCO₃(s), CaO(s) không có mặt trong biểu thức hằng số cân bằng Kc.',
    ],
    coreExplanation: 'Nồng độ của chất rắn nguyên chất coi như hằng số không đổi nên được gộp sẵn vào Kc; với CaCO₃(s) ⇌ CaO(s) + CO₂(g) thì biểu thức đơn giản chỉ là Kc = [CO₂].'
  },
  {
    id: 'drl_11_27', gameId: 'drill', grade: 11, chapterId: 'k11_c1', lesson: 'k11_b1', title: 'Bản chất Kc & Tác dụng của Chất xúc tác',
    topic: 'Ch. 1: Cân bằng hóa học & Kc',
    q: 'Phát biểu nào sau đây ĐÚNG về hằng số cân bằng Kc và ảnh hưởng của chất xúc tác đối với cân bằng hóa học?',
    options: [
      'Kc chỉ phụ thuộc vào nhiệt độ & bản chất phản ứng; chất xúc tác KHÔNG làm chuyển dịch cân bằng',
      'Thêm chất xúc tác làm giá trị hằng số cân bằng Kc tăng gấp đôi',
      'Tăng nồng độ chất tham gia làm giá trị Kc tăng theo',
      'Chất xúc tác chỉ làm tăng tốc độ phản ứng thuận, giữ nguyên tốc độ phản ứng nghịch',
    ],
    ans: 0,
    stepByStepHint: [
      'Trong cùng phản ứng, hằng số Kc chỉ thay đổi khi thay đổi NHIỆT ĐỘ.',
      'Xúc tác làm tăng tốc độ chiều thuận và chiều nghịch với hệ số NHƯ NHAU nên cân bằng chỉ được thiết lập nhanh hơn chứ KHÔNG dịch chuyển.',
    ],
    coreExplanation: 'Chú ý phân biệt giữa tốc độ phản ứng (có phụ thuộc xúc tác và nồng độ) với hằng số cân bằng Kc (chỉ phụ thuộc nhiệt độ) và vị trí cân bằng.'
  },
  {
    id: 'drl_11_28', gameId: 'drill', grade: 11, chapterId: 'k11_c1', lesson: 'k11_b2', title: 'Thuyết Brønsted–Lowry: Chất lưỡng tính & Cặp liên hợp',
    topic: 'Ch. 1: Thuyết Brønsted–Lowry',
    q: 'Theo thuyết acid–base của Brønsted–Lowry, dãy ion/phân tử nào sau đây đều có tính LƯỠNG TÍNH (vừa nhường được H⁺ vừa nhận được H⁺)?',
    options: [
      'HCO₃⁻, HSO₃⁻, H₂O',
      'CO₃²⁻, SO₄²⁻, Cl⁻',
      'HCl, HNO₃, H₂SO₄',
      'NaOH, NH₃, CH₃COO⁻',
    ],
    ans: 0,
    stepByStepHint: [
      'Chất lưỡng tính theo Brønsted–Lowry phải vừa có khả năng cho proton H⁺ (tính acid) vừa nhận proton H⁺ (tính base).',
      'Ví dụ: HCO₃⁻ + OH⁻ → CO₃²⁻ + H₂O (acid) và HCO₃⁻ + H⁺ → H₂CO₃ (base).',
    ],
    coreExplanation: 'Theo Brønsted–Lowry, nước (H₂O) và các anion gốc acid yếu còn H phân li được (HCO₃⁻, HSO₃⁻, H₂PO₄⁻, HPO₄²⁻) đều là chất lưỡng tính, khác hẳn với CO₃²⁻ hay SO₄²⁻ chỉ nhận H⁺.'
  },
  {
    id: 'drl_11_29', gameId: 'drill', grade: 11, chapterId: 'k11_c4', lesson: 'k11_b16', title: 'Quy tắc Markovnikov: Cộng HCl vào 2-methylpropene',
    topic: 'Ch. 4: Quy tắc Markovnikov',
    q: 'Cho 2-methylpropene (CH₂=C(CH₃)₂) tác dụng với HCl. Theo quy tắc Markovnikov, sản phẩm CHÍNH thu được là chất nào?',
    options: [
      '2-chloro-2-methylpropane ((CH₃)₃C–Cl)',
      '1-chloro-2-methylpropane (ClCH₂–CH(CH₃)₂)',
      '1,2-dichloro-2-methylpropane',
      '2-methylbutane',
    ],
    ans: 0,
    stepByStepHint: [
      'C=C gồm =CH₂ (2 nguyên tử H) và =C(CH₃)₂ (0 nguyên tử H).',
      'Theo Markovnikov: H cộng vào =CH₂ (nhiều H hơn) thành –CH₃; Cl cộng vào =C(CH₃)₂ (ít H hơn) tạo dẫn xuất halogen bậc III bền.',
    ],
    coreExplanation: 'Carbocation trung gian bậc III (CH₃)₃C⁺ được bền hóa tối đa nhờ 3 nhóm –CH₃ đẩy electron, khiến 2-chloro-2-methylpropane chiếm tỉ lệ áp đảo.'
  },
  {
    id: 'drl_11_30', gameId: 'drill', grade: 11, chapterId: 'k11_c5', lesson: 'k11_b20', title: 'Quy tắc Zaitsev: Tách nước từ 2-methylbutan-2-ol',
    topic: 'Ch. 5: Quy tắc Zaitsev',
    q: 'Đun nóng alcohol bậc III là 2-methylbutan-2-ol (CH₃–C(OH)(CH₃)–CH₂–CH₃) với H₂SO₄ đặc ở 170 °C. Theo quy tắc Zaitsev, sản phẩm alkene CHÍNH là:',
    options: [
      '2-methylbut-2-ene ((CH₃)₂C=CH–CH₃)',
      '2-methylbut-1-ene (CH₂=C(CH₃)–CH₂–CH₃)',
      '3-methylbut-1-ene',
      'Pent-2-ene',
    ],
    ans: 0,
    stepByStepHint: [
      'Nhóm –OH ở C2 có thể tách cùng H ở C1 (nhóm –CH₃, bậc I, nhiều H) hoặc H ở C3 (nhóm –CH₂–, bậc II, ít H hơn).',
      'Theo quy tắc Zaitsev: tách H ở C bậc cao hơn (ít H hơn) là C3 → nối đôi hình thành giữa C2=C3 tạo 2-methylbut-2-ene.',
    ],
    coreExplanation: '2-methylbut-2-ene có 3 nhóm thế alkyl quanh nối đôi C=C nên bền nhiệt động hơn 2-methylbut-1-ene (chỉ có 2 nhóm thế alkyl).'
  },
  {
    id: 'drl_11_31', gameId: 'drill', grade: 11, chapterId: 'k11_c1', lesson: 'k11_b2', difficulty: 2,
    title: 'Phân biệt Chất điện li mạnh, Chất điện li yếu & Chất không điện li',
    topic: 'Bài 2: Sự điện li',
    q: 'Dãy nào sau đây gồm toàn các CHẤT ĐIỆN LI YẾU trong dung dịch nước?',
    options: [
      'CH₃COOH, HF, H₂S, NH₃·H₂O',
      'HCl, NaOH, NaCl, Ba(NO₃)₂',
      'C₂H₅OH, C₁₂H₂₂O₁₁ (saccharose), C₆H₁₂O₆ (glucose)',
      'H₂SO₄, HNO₃, KOH, NH₄Cl',
    ],
    ans: 0,
    misconception: 'Cẩn thận bẫy "tan tốt trong nước là điện li mạnh"! Đường saccharose và ethanol tan vô hạn nhưng KHÔNG điện li (không phân li thành ion); ngược lại BaSO₄ tuy ít tan nhưng phần tan phân li 100% là chất điện li mạnh!',
    stepByStepHint: [
      'Chất điện li mạnh: acid mạnh (HCl, HNO₃, H₂SO₄, HClO₄), base tan mạnh (NaOH, KOH, Ba(OH)₂) và hầu hết muối tan.',
      'Chất điện li yếu: acid yếu (CH₃COOH, HF, H₂S, H₂CO₃) và base yếu (NH₃ trong nước).',
    ],
    coreExplanation: 'Khả năng điện li (phân li thành ion) khác với độ tan: hợp chất phân tử không phân cực/hữu cơ trung tính (đường, cồn, urea) tan trong nước vẫn tồn tại dạng phân tử, không dẫn điện.',
  },
  {
    id: 'drl_11_32', gameId: 'drill', grade: 11, chapterId: 'k11_c1', lesson: 'k11_b2', difficulty: 3,
    title: 'Thuyết Brønsted–Lowry: Môi trường pH của dung dịch Muối (Thủy phân ion)',
    topic: 'Bài 2: Brønsted–Lowry & Thủy phân muối',
    q: 'Theo thuyết Brønsted–Lowry, cặp dung dịch muối nào sau đây lần lượt làm quỳ tím hóa ĐỎ (pH < 7) và hóa XANH (pH > 7)?',
    options: [
      'NH₄Cl (hoặc FeCl₃) hóa đỏ; Na₂CO₃ (hoặc CH₃COONa) hóa xanh',
      'Na₂CO₃ hóa đỏ; NH₄Cl hóa xanh',
      'NaCl hóa đỏ; KNO₃ hóa xanh',
      'FeCl₃ và Na₂CO₃ đều có pH = 7 không đổi màu quỳ',
    ],
    ans: 0,
    misconception: 'Không phải mọi dung dịch muối đều trung tính pH = 7! Cation gốc base yếu (NH₄⁺, Fe³⁺, Al³⁺) nhường H⁺ cho nước là ACID (pH < 7); anion gốc acid yếu (CO₃²⁻, CH₃COO⁻, S²⁻) nhận H⁺ của nước tạo OH⁻ là BASE (pH > 7).',
    stepByStepHint: [
      'NH₄⁺ + H₂O ⇌ NH₃ + H₃O⁺ (tạo môi trường acid, pH < 7).',
      'CO₃²⁻ + H₂O ⇌ HCO₃⁻ + OH⁻ (tạo môi trường kiềm, pH > 7).',
    ],
    coreExplanation: 'Thuyết Brønsted–Lowry mở rộng khái niệm acid–base sang các ion: chỉ muối của acid mạnh và base mạnh (NaCl, KNO₃, Na₂SO₄) mới trung tính pH = 7.',
  },
  {
    id: 'drl_11_33', gameId: 'drill', grade: 11, chapterId: 'k11_c1', lesson: 'k11_b1', difficulty: 4,
    title: 'Bẫy Hằng số cân bằng Kc: Chất rắn (s) và yếu tố ảnh hưởng',
    topic: 'Bài 1: Hằng số cân bằng Kc',
    q: 'Cho cân bằng dị thể: CaCO₃(s) ⇌ CaO(s) + CO₂(g). Biểu thức hằng số cân bằng Kc và yếu tố DUY NHẤT làm thay đổi giá trị Kc của một phản ứng cho trước là gì?',
    options: [
      'Kc = [CO₂]; Kc CHỈ phụ thuộc vào NHIỆT ĐỘ (T)',
      'Kc = ([CaO]·[CO₂]) / [CaCO₃]; Kc tăng khi nén tăng áp suất',
      'Kc = [CO₂]; thêm chất xúc tác làm giá trị Kc tăng lên',
      'Kc = [CaO]·[CO₂]; thêm CaCO₃ rắn làm Kc tăng',
    ],
    ans: 0,
    misconception: 'Hai lỗi sai kinh điển về Kc: (1) Đưa nồng độ chất rắn (s) vào biểu thức Kc; (2) Nghĩ tăng áp suất hoặc thêm nồng độ chất đầu làm Kc thay đổi — thực ra Kc là HẰNG SỐ chỉ phụ thuộc vào bản chất phản ứng và NHIỆT ĐỘ!',
    stepByStepHint: [
      'Quy ước KNTT: Nồng độ chất rắn nguyên chất không đổi nên lược bỏ khỏi Kc.',
      'Thay đổi nồng độ hay áp suất chỉ làm hệ tự dịch chuyển để tỉ số quay về ĐÚNG hằng số Kc cũ (ở nhiệt độ không đổi).',
    ],
    coreExplanation: 'Không có chất rắn (s) trong biểu thức Kc; cũng đừng quên khi tính số giá trị Kc phải chia số mol lúc cân bằng (không phải ban đầu) cho thể tích bình V.',
  },
  {
    id: 'drl_11_34', gameId: 'drill', grade: 11, chapterId: 'k11_c2', lesson: 'k11_b8', difficulty: 3,
    title: 'Thụ động hóa Al, Fe, Cr trong H₂SO₄ đặc nguội & HNO₃ đặc nguội',
    topic: 'Bài 8: Sulfuric acid đặc',
    q: 'Vì sao có thể dùng bồn thép (chứa Fe) hoặc bình nhôm (Al) để đựng và vận chuyển acid H₂SO₄ ĐẶC (hoặc HNO₃ ĐẶC) ở nhiệt độ thường (nguội)?',
    options: [
      'Do Al, Fe (và Cr) bị THỤ ĐỘNG HÓA tạo lớp màng oxide bền bảo vệ ngăn acid tiếp xúc sâu vào kim loại',
      'Vì Al và Fe là kim loại kém hoạt động đứng sau Cu',
      'Vì H₂SO₄ đặc không có tính oxi hóa ở nhiệt độ thường',
      'Vì nước trong H₂SO₄ đặc làm đông cứng bề mặt sắt',
    ],
    ans: 0,
    misconception: 'Cẩn thận đừng lẫn: Al, Fe, Cr phản ứng MÃNH LIỆT với H₂SO₄ loãng và với H₂SO₄ đặc ĐUN NÓNG; chúng chỉ bị thụ động hóa trong H₂SO₄ đặc NGUỘI và HNO₃ đặc NGUỘI!',
    stepByStepHint: [
      'Nhớ bộ ba thụ động: Al, Fe, Cr trong H₂SO₄ đặc nguội hoặc HNO₃ đặc nguội.',
      'Khi đun nóng, màng oxide bị phá hủy và kim loại phản ứng mạnh sinh khí SO₂ hoặc NO₂.',
    ],
    coreExplanation: 'Hiện tượng thụ động hóa tạo lớp màng oxide trơ rất mỏng và kín trên bề mặt giúp lưu trữ an toàn H₂SO₄ đặc (> 96%) trong bồn chứa bằng thép cacbon.',
  },
  {
    id: 'drl_11_35', gameId: 'drill', grade: 11, chapterId: 'k11_c3', lesson: 'k11_b13', difficulty: 2,
    title: 'Phân biệt Đồng đẳng vs Đồng phân (Bẫy C₂H₄O₂ và CH₃OH)',
    topic: 'Bài 13: Đồng đẳng & Đồng phân',
    q: 'Cặp chất nào sau đây thuộc cùng một DÃY ĐỒNG ĐẲNG (hơn kém nhau một hay nhiều nhóm –CH₂– và có tính chất hóa học tương tự nhau)?',
    options: [
      'CH₃OH và C₂H₅OH (cùng dãy alcohol no, đơn chức, mạch hở)',
      'C₂H₅OH và CH₃OCH₃ (cùng công thức C₂H₆O)',
      'CH₃COOH và HCOOCH₃ (cùng công thức C₂H₄O₂)',
      'CH₃COOH và C₂H₅OH (cùng có nguyên tử oxygen)',
    ],
    ans: 0,
    misconception: 'Không chỉ nhìn hơn kém CH₂! Phải cùng nhóm chức và cấu tạo tương tự mới là ĐỒNG ĐẲNG; còn cùng công thức phân tử nhưng khác cấu tạo (như CH₃COOH và HCOOCH₃) là ĐỒNG PHÂN.',
    stepByStepHint: [
      'Đồng đẳng: hơn kém k nhóm –CH₂– VÀ có cấu tạo hóa học tương tự (ví dụ đều là R–OH no, đơn chức).',
      'C₂H₅OH vs CH₃OCH₃, hoặc CH₃COOH vs HCOOCH₃ cùng CTPT nên là đồng phân khác loại nhóm chức.',
    ],
    coreExplanation: 'Ví dụ bẫy kinh điển: C₂H₆ và CH₂=CH₂ không cùng dãy đồng đẳng; CH₃COOCH₃ là đồng đẳng với CH₃COOC₂H₅ chứ không phải đồng đẳng với CH₃COOH.',
  },
  {
    id: 'drl_11_36', gameId: 'drill', grade: 11, chapterId: 'k11_c5', lesson: 'k11_b21', difficulty: 3,
    title: 'Phân biệt Phenol (C₆H₅–OH) và Benzyl alcohol (C₆H₅–CH₂–OH)',
    topic: 'Bài 21: Bẫy Phenol vs Alcohol thơm',
    q: 'Cùng công thức gần giống nhau nhưng tính chất hóa học khác hẳn: điểm khác biệt ĐÚNG giữa Phenol (C₆H₅OH) và Benzyl alcohol (C₆H₅CH₂OH) là gì?',
    options: [
      'Phenol có nhóm –OH gắn trực tiếp vòng benzene nên tác dụng được với NaOH và tạo ↓ trắng với nước Br₂; Benzyl alcohol KHÔNG tác dụng NaOH và KHÔNG mất màu nước Br₂',
      'Cả phenol và benzyl alcohol đều tác dụng mạnh với Na₂CO₃ giải phóng khí CO₂',
      'Benzyl alcohol có tính acid mạnh hơn phenol nên hòa tan được trong NaOH',
      'Phenol làm quỳ tím hóa đỏ chói ngay lập tức',
    ],
    ans: 0,
    misconception: 'Rất hay nhầm vòng benzene luôn phản ứng NaOH! Trong C₆H₅–CH₂–OH, nhóm –CH₂– cách li làm mất hiệu ứng liên hợp nên benzyl alcohol mang tính chất của một alcohol bình thường (chỉ tác dụng Na, không tác dụng NaOH hay Br₂).',
    stepByStepHint: [
      'Trong phenol: –OH gắn trực tiếp C(sp²) của vòng benzene → H⁺ linh động yếu (tan trong NaOH, nhưng yếu hơn cả nấc 1 H₂CO₃ nên không làm đổi màu quỳ và không đẩy CO₂ khỏi muối carbonate).',
      'Nhóm –OH còn hoạt hóa vòng benzene tại o, p giúp phenol thế dễ với nước Br₂.',
    ],
    coreExplanation: 'Phenol là acid rất yếu (pKₐ ≈ 10, yếu hơn H₂CO₃ nên sục CO₂ vào dung dịch C₆H₅ONa làm vẩn đục phenol trở lại); khác hẳn carboxylic acid tan dễ và sủi bọt khí với NaHCO₃.',
  },
  {
    id: 'drl_11_37', gameId: 'drill', grade: 11, chapterId: 'k11_c5', lesson: 'k11_b20', difficulty: 4,
    title: 'Bẫy Polyalcohol với Cu(OH)₂: Propane-1,2-diol vs Propane-1,3-diol',
    topic: 'Bài 20: Bẫy Polyalcohol',
    q: 'Nhỏ vài giọt dung dịch muối đồng tạo Cu(OH)₂ kết tủa xanh nhạt vào hai ống nghiệm chứa riêng rẽ propane-1,2-diol và propane-1,3-diol (t° thường). Hiện tượng đúng là:',
    options: [
      'Chỉ propane-1,2-diol (2 nhóm –OH liền kề) hòa tan Cu(OH)₂ tạo dung dịch xanh lam thẫm; propane-1,3-diol KHÔNG hòa tan được',
      'Cả hai diol đều hòa tan Cu(OH)₂ vì đều có 2 nhóm –OH',
      'Cả hai đều tạo kết tủa đỏ gạch Cu₂O ngay ở nhiệt độ thường',
      'Chỉ propane-1,3-diol mới tạo phức xanh lam',
    ],
    ans: 0,
    misconception: 'Không phải hễ có từ 2 nhóm –OH trở lên là hòa tan được Cu(OH)₂! Điều kiện BẮT BUỘC là phải có ít nhất 2 nhóm –OH gắn ở 2 C LIỀN KỀ nhau (tạo được vòng phức 5 cạnh bền với Cu²⁺).',
    stepByStepHint: [
      'Propane-1,2-diol: HO–CH₂–CH(OH)–CH₃ (hai nhóm –OH ở C1 và C2 kề nhau → hòa tan Cu(OH)₂).',
      'Propane-1,3-diol: HO–CH₂–CH₂–CH₂–OH (cách nhau bởi nhóm –CH₂– ở giữa → KHÔNG phản ứng).',
    ],
    coreExplanation: 'Phản ứng tạo phức đồng xanh lam thẫm ở nhiệt độ thường là thuốc thử chuẩn phân biệt các polyalcohol có nhóm –OH kề nhau (ethylene glycol, glycerol, glucose, saccharose) với diol không kề hay alcohol đơn chức.',
  },
  {
    id: 'drl_11_38', gameId: 'drill', grade: 11, chapterId: 'k11_c6', lesson: 'k11_b23', difficulty: 4,
    title: 'Bẫy Tráng bạc HCHO (tỉ lệ 1 : 4 Ag) vs Aldehyde đơn chức (1 : 2 Ag)',
    topic: 'Bài 23: Hợp chất Carbonyl',
    q: 'Cho 1 mol methanal (HCHO) tác dụng hoàn toàn với lượng dư thuốc thử Tollens [Ag(NH₃)₂]OH đun nóng. Số mol kim loại Ag tối đa thu được là:',
    options: ['4 mol Ag', '2 mol Ag', '1 mol Ag', '3 mol Ag'],
    ans: 0,
    misconception: 'Bẫy số mol bạc! Mọi aldehyde đơn chức RCHO (trừ HCHO) chỉ cho tỉ lệ 1 : 2 Ag; riêng HCHO (O=CH₂) có 2 nguyên tử H đều gắn trực tiếp trên C=O nên bị oxi hóa cả 2 nấc tới (NH₄)₂CO₃, cho tới 4 mol Ag!',
    stepByStepHint: [
      'PTHH: HCHO + 4[Ag(NH₃)₂]OH —t°→ (NH₄)₂CO₃ + 4Ag↓ + 6NH₃ + 2H₂O.',
      'Chú ý tương tự cho hợp chất chứa H–COO– (HCOOH, HCOOR): cho 2 Ag; riêng hỗn hợp có HCHO phải nhân 4.',
    ],
    coreExplanation: 'Nắm chắc tỉ lệ mol bạc (HCHO: 4 Ag; RCHO hoặc HCOOH/HCOOR\' khác: 2 Ag) là chìa khóa giải nhanh bài tập aldehyde lớp 11.',
  },
  {
    id: 'drl_11_39', gameId: 'drill', grade: 11, chapterId: 'k11_c6', lesson: 'k11_b23', difficulty: 4,
    title: 'Phạm vi Phản ứng Iodoform (CHI₃): Cả Alcohol CH₃–CH(OH)–R!',
    topic: 'Bài 23: Phản ứng Iodoform CHI₃',
    q: 'Ngoài acetaldehyde (CH₃CHO) và các methyl ketone (CH₃–CO–R), chất nào dưới đây CŨNG tạo kết tủa vàng iodoform (CHI₃↓) khi đun với I₂ trong NaOH?',
    options: [
      'Ethanol (CH₃CH₂OH) và Propan-2-ol (CH₃–CH(OH)–CH₃)',
      'Methanol (CH₃OH) và Propan-1-ol (CH₃CH₂CH₂OH)',
      'Propanal (CH₃CH₂CHO) và Methanal (HCHO)',
      'Phenol (C₆H₅OH) và Benzoic acid',
    ],
    ans: 0,
    misconception: 'Đừng nghĩ chỉ mỗi aldehyde/ketone mới có phản ứng iodoform! Vì I₂/NaOH đóng vai trò chất oxi hóa nhẹ chuyển nhóm CH₃–CH(OH)– thành CH₃–CO– ngay trong bình phản ứng, nên các alcohol dạng CH₃–CH(OH)–R (gồm cả ethanol!) đều dương tính CHI₃↓.',
    stepByStepHint: [
      'Nhận diện nhóm mục tiêu tạo CHI₃: (1) CH₃–C(=O)–R (với R là H, C) hoặc (2) CH₃–CH(OH)–R (với R là H, C).',
      'Ethanol chính là CH₃–CH(OH)–H; propan-2-ol có CH₃–CH(OH)–CH₃ ⇒ cả 2 đều cho ↓ vàng CHI₃!',
    ],
    coreExplanation: 'Đây là điểm nhấn mới rất hay ra đề trong SGK Hóa 11 KNTT: dùng I₂/NaOH nhận biết được cả ethanol và các ancol bậc II dạng methyl carbinol (khác biệt hẳn methanol hay propan-1-ol).',
  },
  // Game 10: Phòng Lab Nhận biết & Thuốc thử (8 bài lớp 11)
  {
    id: 'lab_11_1', gameId: 'lab', grade: 11, chapterId: 'k11_c4', title: 'Phân biệt But-1-yne và But-2-yne',
    prompt: 'Phân biệt 2 ống nghiệm khí đồng phân alkyne: But-1-yne và But-2-yne.',
    reagents: ['Dung dịch AgNO₃/NH₃', 'Nước Br₂', 'Quỳ tím', 'Dung dịch HCl'],
    correctReagent: 'Dung dịch AgNO₃/NH₃',
    tubes: [
      { substance: 'But-1-yne', correctPhenom: 'Xuất hiện kết tủa vàng nhạt', visual: { liquid: '#FEFCE8', precip: '#FACC15', gas: false, mirror: false, badge: '↓ Vàng nhạt' } },
      { substance: 'But-2-yne', correctPhenom: 'Không có hiện tượng xảy ra', visual: { liquid: '#F1F5F9', precip: null, gas: false, mirror: false, badge: 'Không ↓' } },
    ],
    phenomPool: ['Xuất hiện kết tủa vàng nhạt', 'Không có hiện tượng xảy ra', 'Tạo lớp bạc sáng bóng', 'Tạo phức xanh lam thẫm'],
    stepByStepHint: [
      'Cả 2 alkyne đều làm mất màu nước Br₂ nên không dùng nước Br₂ được.',
      'But-1-yne là alk-1-yne (có liên kết ba đầu mạch ≡C–H) nên thế được bằng ion Ag⁺ trong AgNO₃/NH₃ tạo kết tủa vàng nhạt.'
    ],
    coreExplanation: 'Nguyên tử C lai hóa sp có độ âm điện lớn kéo cặp e liên kết C–H về phía mình làm H đầu mạch của alk-1-yne linh động, dễ bị thế bởi Ag⁺ tạo kết tủa vàng nhạt.'
  },
  {
    id: 'lab_11_2', gameId: 'lab', grade: 11, chapterId: 'k11_c5', title: 'Phân biệt Glycerol và Ethanol',
    prompt: 'Phân biệt 2 chất lỏng không màu mất nhãn: Glycerol và Ethanol.',
    reagents: ['Cu(OH)₂ / OH⁻', 'Kim loại Na', 'Nước Br₂', 'Quỳ tím'],
    correctReagent: 'Cu(OH)₂ / OH⁻',
    tubes: [
      { substance: 'Glycerol', correctPhenom: 'Hòa tan Cu(OH)₂ thành phức xanh lam thẫm', visual: { liquid: '#1D4ED8', precip: null, gas: false, mirror: false, badge: 'Phức xanh lam' } },
      { substance: 'Ethanol', correctPhenom: 'Không hòa tan được Cu(OH)₂', visual: { liquid: '#E0F2FE', precip: '#38BDF8', gas: false, mirror: false, badge: 'Cu(OH)₂ không tan' } },
    ],
    phenomPool: ['Hòa tan Cu(OH)₂ thành phức xanh lam thẫm', 'Không hòa tan được Cu(OH)₂', 'Tạo kết tủa trắng', 'Sủi bọt khí không màu'],
    stepByStepHint: [
      'Cả ethanol và glycerol đều tác dụng với Na tạo khí H₂.',
      'Glycerol là polyalcohol có các nhóm –OH liền kề nên hòa tan Cu(OH)₂ ở nhiệt độ thường tạo dung dịch màu xanh lam đặc trưng.'
    ],
    coreExplanation: 'Các nhóm –OH kề nhau trong phân tử glycerol phối trí với ion Cu²⁺ tạo phức chất vòng càng màu xanh lam đậm tan trong nước — phản ứng đặc trưng của polyalcohol.'
  },
  {
    id: 'lab_11_3', gameId: 'lab', grade: 11, chapterId: 'k11_c5', title: 'Phân biệt Phenol và Ethanol',
    prompt: 'Phân biệt 2 dung dịch mất nhãn: Phenol (C₆H₅OH) và Ethanol (C₂H₅OH).',
    reagents: ['Nước Br₂', 'Cu(OH)₂', 'Dung dịch AgNO₃', 'Dung dịch BaCl₂'],
    correctReagent: 'Nước Br₂',
    tubes: [
      { substance: 'Phenol', correctPhenom: 'Mất màu nước Br₂, tạo kết tủa trắng', visual: { liquid: '#F8FAFC', precip: '#FFFFFF', gas: false, mirror: false, badge: '↓ Trắng' } },
      { substance: 'Ethanol', correctPhenom: 'Không tạo kết tủa, giữ màu nâu đỏ Br₂', visual: { liquid: '#FED7AA', precip: null, gas: false, mirror: false, badge: 'Không phản ứng' } },
    ],
    phenomPool: ['Mất màu nước Br₂, tạo kết tủa trắng', 'Không tạo kết tủa, giữ màu nâu đỏ Br₂', 'Xuất hiện màu xanh tím', 'Tạo phức màu tím'],
    stepByStepHint: [
      'Nhóm –OH gắn trực tiếp vào vòng benzene làm tăng mạnh mật độ electron ở các vị trí ortho, para.',
      'Do đó phenol phản ứng thế rất dễ với nước Br₂ ngay ở nhiệt độ thường tạo kết tủa trắng 2,4,6-tribromophenol.'
    ],
    coreExplanation: 'Cặp electron tự do trên nguyên tử O của nhóm –OH liên hợp vào vòng benzene làm vòng thơm giàu electron, dễ tham gia phản ứng thế bromine tạo kết tủa trắng.'
  },
  {
    id: 'lab_11_4', gameId: 'lab', grade: 11, chapterId: 'k11_c6', title: 'Phân biệt Propanal và Propanone',
    prompt: 'Phân biệt 2 hợp chất carbonyl đồng phân (M = 58): Propanal và Propanone.',
    reagents: ['Thuốc thử Tollens [Ag(NH₃)₂]OH', 'Quỳ tím', 'Dung dịch BaCl₂', 'Dung dịch I₂'],
    correctReagent: 'Thuốc thử Tollens [Ag(NH₃)₂]OH',
    tubes: [
      { substance: 'Propanal', correctPhenom: 'Tạo lớp bạc sáng bóng bám thành ống (tráng bạc)', visual: { liquid: '#E2E8F0', precip: '#CBD5E1', gas: false, mirror: true, badge: '✨ Gương bạc Ag' } },
      { substance: 'Propanone', correctPhenom: 'Không có phản ứng tráng bạc', visual: { liquid: '#F1F5F9', precip: null, gas: false, mirror: false, badge: 'Không hiện tượng' } },
    ],
    phenomPool: ['Tạo lớp bạc sáng bóng bám thành ống (tráng bạc)', 'Không có hiện tượng xảy ra', 'Không có phản ứng tráng bạc', 'Tạo kết tủa trắng'],
    stepByStepHint: [
      'Propanal là aldehyde (có nhóm –CHO), còn propanone là ketone (nhóm –CO– giữa mạch).',
      'Đun nóng nhẹ với thuốc thử Tollens: chỉ aldehyde bị oxi hóa tạo lớp bạc sáng bóng.'
    ],
    coreExplanation: 'Aldehyde có liên kết C–H trong nhóm –CHO nên dễ bị chất oxi hóa êm dịu như phức [Ag(NH₃)₂]⁺ oxi hóa thành muối ammonium và giải phóng kim loại Ag; ketone không có phản ứng này.'
  },
  {
    id: 'lab_11_5', gameId: 'lab', grade: 11, chapterId: 'k11_c2', title: 'Nhận biết ion SO₄²⁻ (Na₂SO₄, Na₂CO₃, NaCl)',
    prompt: 'Phân biệt 3 dung dịch muối không màu mất nhãn: Na₂SO₄, Na₂CO₃ và NaCl.',
    reagents: ['Dung dịch BaCl₂ + HCl dư', 'Quỳ tím', 'Dung dịch NaOH', 'Nước Br₂'],
    correctReagent: 'Dung dịch BaCl₂ + HCl dư',
    tubes: [
      { substance: 'Na₂SO₄', correctPhenom: 'Tạo kết tủa trắng BaSO₄ không tan trong HCl', visual: { liquid: '#F8FAFC', precip: '#FFFFFF', gas: false, mirror: false, badge: '↓ Trắng BaSO₄' } },
      { substance: 'Na₂CO₃', correctPhenom: 'Sủi bọt khí không màu (CO₂) khi thêm HCl', visual: { liquid: '#E0F2FE', precip: null, gas: true, mirror: false, badge: '↑ Khí CO₂' } },
      { substance: 'NaCl', correctPhenom: 'Không kết tủa, không sủi bọt khí', visual: { liquid: '#F1F5F9', precip: null, gas: false, mirror: false, badge: 'Không hiện tượng' } },
    ],
    phenomPool: ['Tạo kết tủa trắng BaSO₄ không tan trong HCl', 'Sủi bọt khí không màu (CO₂) khi thêm HCl', 'Không kết tủa, không sủi bọt khí', 'Tạo kết tủa vàng đậm'],
    stepByStepHint: [
      'Nếu chỉ dùng BaCl₂ thì cả Na₂SO₄ (BaSO₄) và Na₂CO₃ (BaCO₃) đều tạo kết tủa trắng.',
      'Thêm acid HCl dư: chỉ kết tủa BaSO₄ bền không tan, còn BaCO₃ tan và sủi bọt khí CO₂.'
    ],
    coreExplanation: 'Nhận biết chính xác ion SO₄²⁻ luôn cần dung dịch chứa Ba²⁺ kèm môi trường acid mạnh (HCl/HNO₃) để loại bỏ nhiễu từ các anion CO₃²⁻, SO₃²⁻.'
  },
  {
    id: 'lab_11_6', gameId: 'lab', grade: 11, chapterId: 'k11_c2', title: 'Nhận biết ion NH₄⁺ (NH₄Cl và NaCl)',
    prompt: 'Phân biệt 2 dung dịch muối không màu mất nhãn: NH₄Cl và NaCl.',
    reagents: ['Dung dịch NaOH (đun nóng + quỳ ẩm)', 'Dung dịch AgNO₃', 'Dung dịch BaCl₂', 'Dung dịch HCl'],
    correctReagent: 'Dung dịch NaOH (đun nóng + quỳ ẩm)',
    tubes: [
      { substance: 'NH₄Cl', correctPhenom: 'Có khí mùi khai (NH₃) làm xanh giấy quỳ tím ẩm', visual: { liquid: '#E0F2FE', precip: null, gas: true, mirror: false, badge: '↑ NH₃ mùi khai' } },
      { substance: 'NaCl', correctPhenom: 'Không có khí mùi khai thoát ra', visual: { liquid: '#F1F5F9', precip: null, gas: false, mirror: false, badge: 'Không hiện tượng' } },
    ],
    phenomPool: ['Có khí mùi khai (NH₃) làm xanh giấy quỳ tím ẩm', 'Không có khí mùi khai thoát ra', 'Xuất hiện kết tủa trắng', 'Dung dịch hóa xanh lam'],
    stepByStepHint: [
      'Cả 2 muối đều chứa ion Cl⁻ nên AgNO₃ đều tạo kết tủa trắng AgCl.',
      'Đun nóng với kiềm NaOH: ion NH₄⁺ phản ứng với OH⁻ giải phóng khí NH₃ mùi khai đặc trưng làm xanh quỳ ẩm.'
    ],
    coreExplanation: 'Theo phương trình ion rút gọn NH₄⁺ + OH⁻ —(t°)→ NH₃↑ + H₂O, đây là phản ứng chuẩn nhận biết mọi muối ammonium (và giải thích vì sao không bón phân đạm ammonium chung với vôi).'
  },
  {
    id: 'lab_11_7', gameId: 'lab', grade: 11, chapterId: 'k11_c6', title: 'Phản ứng Iodoform: Ethanal vs Methanal',
    prompt: 'Phân biệt 2 dung dịch aldehyde không màu: Ethanal (CH₃CHO) và Methanal (HCHO).',
    reagents: ['I₂ trong dung dịch NaOH', 'Thuốc thử Tollens', 'Dung dịch BaCl₂', 'Quỳ tím'],
    correctReagent: 'I₂ trong dung dịch NaOH',
    tubes: [
      { substance: 'CH₃CHO', correctPhenom: 'Xuất hiện kết tủa vàng sáng iodoform (CHI₃)', visual: { liquid: '#FEF9C3', precip: '#FACC15', gas: false, mirror: false, badge: '↓ Vàng CHI₃' } },
      { substance: 'HCHO', correctPhenom: 'Không tạo kết tủa vàng iodoform', visual: { liquid: '#F1F5F9', precip: null, gas: false, mirror: false, badge: 'Không ↓ vàng' } },
    ],
    phenomPool: ['Xuất hiện kết tủa vàng sáng iodoform (CHI₃)', 'Không tạo kết tủa vàng iodoform', 'Tạo phức màu xanh lam', 'Sủi bọt khí CO₂'],
    stepByStepHint: [
      'Cả CH₃CHO và HCHO đều là aldehyde nên đều tráng bạc với Tollens.',
      'Chỉ CH₃CHO có nhóm CH₃–CO– nên tham gia phản ứng tạo kết tủa vàng sáng CHI₃ với I₂/NaOH.'
    ],
    coreExplanation: 'Phản ứng iodoform (I₂/NaOH) chọn lọc nhận diện nhóm chức CH₃–CO– (acetaldehyde và các methyl ketone), tạo kết tủa tinh thể màu vàng sáng CHI₃ có mùi sát trùng đặc trưng.'
  },
  {
    id: 'lab_11_8', gameId: 'lab', grade: 11, chapterId: 'k11_c6', title: 'Phân biệt CH₃COOH, CH₃CHO và C₂H₅OH',
    prompt: 'Phân biệt 3 chất lỏng mất nhãn: Acetic acid (CH₃COOH), Ethanal (CH₃CHO) và Ethanol (C₂H₅OH).',
    reagents: ['Cu(OH)₂ / OH⁻ (t° thường rồi đun nóng)', 'Dung dịch NaCl', 'Dung dịch BaCl₂', 'Dung dịch I₂'],
    correctReagent: 'Cu(OH)₂ / OH⁻ (t° thường rồi đun nóng)',
    tubes: [
      { substance: 'CH₃COOH', correctPhenom: 'Hòa tan Cu(OH)₂ ngay ở t° thường thành dd xanh lam nhạt', visual: { liquid: '#38BDF8', precip: null, gas: false, mirror: false, badge: 'dd Xanh lam' } },
      { substance: 'CH₃CHO', correctPhenom: 'Khi đun nóng tạo kết tủa đỏ gạch (Cu₂O)', visual: { liquid: '#FED7AA', precip: '#DC2626', gas: false, mirror: false, badge: '↓ Đỏ gạch Cu₂O' } },
      { substance: 'C₂H₅OH', correctPhenom: 'Không hòa tan Cu(OH)₂ kể cả khi đun nóng', visual: { liquid: '#E0F2FE', precip: '#38BDF8', gas: false, mirror: false, badge: 'Không phản ứng' } },
    ],
    phenomPool: ['Hòa tan Cu(OH)₂ ngay ở t° thường thành dd xanh lam nhạt', 'Khi đun nóng tạo kết tủa đỏ gạch (Cu₂O)', 'Không hòa tan Cu(OH)₂ kể cả khi đun nóng', 'Tạo kết tủa trắng'],
    stepByStepHint: [
      'Ở nhiệt độ thường: CH₃COOH trung hòa base Cu(OH)₂ tạo dung dịch xanh lam (CH₃COO)₂Cu.',
      'Đun nóng 2 ống còn lại: CH₃CHO khử Cu(OH)₂ tạo kết tủa đỏ gạch Cu₂O, còn ethanol không phản ứng.'
    ],
    coreExplanation: 'Cu(OH)₂/OH⁻ là thuốc thử đa năng bậc nhất Hóa hữu cơ 11: phân biệt được đồng thời acid (tan ở t° thường), aldehyde (đỏ gạch khi đun nóng) và alcohol đơn chức (không tan).'
  },
  {
    id: 'lab_11_9', gameId: 'lab', grade: 11, chapterId: 'k11_c5', lesson: 'k11_b20', difficulty: 4,
    title: 'Bẫy OH liền kề: Phân biệt Propane-1,2-diol & Propane-1,3-diol',
    prompt: 'Phân biệt 2 đồng phân diol không màu: Propane-1,2-diol (HO–CH₂–CH(OH)–CH₃) và Propane-1,3-diol (HO–CH₂–CH₂–CH₂–OH).',
    reagents: ['Cu(OH)₂ / OH⁻ ở nhiệt độ thường', 'Kim loại Na', 'Nước Br₂', 'Quỳ tím'],
    correctReagent: 'Cu(OH)₂ / OH⁻ ở nhiệt độ thường',
    tubes: [
      { substance: 'Propane-1,2-diol', correctPhenom: 'Hòa tan Cu(OH)₂ tạo dung dịch phức xanh lam thẫm', visual: { liquid: '#1D4ED8', precip: null, gas: false, mirror: false, badge: 'Phức xanh lam' } },
      { substance: 'Propane-1,3-diol', correctPhenom: 'Không hòa tan Cu(OH)₂ (vẫn còn kết tủa xanh nhạt)', visual: { liquid: '#E0F2FE', precip: '#38BDF8', gas: false, mirror: false, badge: 'Không hòa tan' } },
    ],
    phenomPool: ['Hòa tan Cu(OH)₂ tạo dung dịch phức xanh lam thẫm', 'Không hòa tan Cu(OH)₂ (vẫn còn kết tủa xanh nhạt)', 'Tạo kết tủa trắng', 'Sủi bọt khí không màu'],
    stepByStepHint: [
      'Cả hai đều có 2 nhóm –OH nên tác dụng với Na cho cùng lượng khí H₂.',
      'Chỉ có đồng phân chứa 2 nhóm –OH gắn ở 2 nguyên tử carbon KỀ NHAU (1,2-diol) mới hòa tan Cu(OH)₂.',
    ],
    coreExplanation: 'Hai nhóm –OH cách xa nhau ở vị trí 1,3 không khép được vòng càng chelate bền quanh ion Cu²⁺ nên propane-1,3-diol không hòa tan Cu(OH)₂ ở nhiệt độ thường.',
  },
  {
    id: 'lab_11_10', gameId: 'lab', grade: 11, chapterId: 'k11_c5', lesson: 'k11_b21', difficulty: 3,
    title: 'Phân biệt Phenol (C₆H₅OH) & Benzyl alcohol (C₆H₅CH₂OH)',
    prompt: 'Phân biệt 2 ống nghiệm mất nhãn: Phenol (C₆H₅OH) và Benzyl alcohol (C₆H₅CH₂OH).',
    reagents: ['Nước Br₂', 'Kim loại Na', 'Dung dịch NaCl', 'Quỳ tím'],
    correctReagent: 'Nước Br₂',
    tubes: [
      { substance: 'Phenol (C₆H₅OH)', correctPhenom: 'Mất màu nước Br₂ và xuất hiện kết tủa trắng', visual: { liquid: '#F8FAFC', precip: '#FFFFFF', gas: false, mirror: false, badge: '↓ Trắng 2,4,6-triBr' } },
      { substance: 'Benzyl alcohol', correctPhenom: 'Không mất màu nước Br₂, không có kết tủa trắng', visual: { liquid: '#FED7AA', precip: null, gas: false, mirror: false, badge: 'Giữ màu Br₂' } },
    ],
    phenomPool: ['Mất màu nước Br₂ và xuất hiện kết tủa trắng', 'Không mất màu nước Br₂, không có kết tủa trắng', 'Sủi bọt khí CO₂', 'Tạo gương bạc Ag'],
    stepByStepHint: [
      'Cả phenol và benzyl alcohol đều tác dụng với Na tạo H₂.',
      'Ở phenol, nhóm –OH gắn trực tiếp lên vòng benzene nên hoạt hóa vòng thế ngay Br₂ tạo ↓ trắng 2,4,6-tribromophenol; ở benzyl alcohol có cầu –CH₂– ngăn liên hợp nên không phản ứng.',
    ],
    coreExplanation: 'Sự có mặt của cầu –CH₂– làm benzyl alcohol mang tính chất của một alcohol thơm (trung tính với NaOH và trơ với nước Br₂), khác hoàn toàn với phenol.',
  },
  // Game 11: Mô phỏng Cân bằng Le Chatelier (6 bài) & Acid–Base / pH (6 bài) = 12 bài lớp 11
  {
    id: 'eq_11_1', gameId: 'electro_eq', mode: 'lechatelier', grade: 11, chapterId: 'k11_c1', title: 'Le Chatelier: N₂ + 3H₂ ⇌ 2NH₃ (Tăng P)',
    equation: 'N₂(g) + 3H₂(g) ⇌ 2NH₃(g)', enthalpy: 'ΔᵣH°₂₉₈ = -91,8 kJ',
    action: 'TĂNG áp suất của hệ phản ứng (nhiệt độ không đổi)',
    correctShift: 'forward',
    stepByStepHint: [
      'Đếm tổng số mol phân tử khí mỗi vế: vế trái = 1 + 3 = 4 mol; vế phải = 2 mol.',
      'Khi TĂNG áp suất, cân bằng chuyển dịch theo chiều làm GIẢM số mol khí (từ 4 → 2, tức chiều thuận).'
    ],
    coreExplanation: 'Theo nguyên lí Le Chatelier, tăng áp suất kích thích hệ dịch chuyển về phía ít phân tử khí hơn để tự giảm áp suất (tăng hiệu suất tổng hợp NH₃ trong công nghiệp).'
  },
  {
    id: 'eq_11_2', gameId: 'electro_eq', mode: 'lechatelier', grade: 11, chapterId: 'k11_c1', title: 'Le Chatelier: 2NO₂ ⇌ N₂O₄ (Tăng T)',
    equation: '2NO₂(g, nâu đỏ) ⇌ N₂O₄(g, không màu)', enthalpy: 'ΔᵣH°₂₉₈ = -58,0 kJ',
    action: 'TĂNG nhiệt độ (ngâm ống nghiệm vào nước nóng)',
    correctShift: 'reverse',
    stepByStepHint: [
      'ΔᵣH°₂₉₈ = -58 kJ < 0 ⇒ chiều thuận tỏa nhiệt, chiều nghịch thu nhiệt.',
      'Khi TĂNG nhiệt độ, cân bằng chuyển dịch theo chiều thu nhiệt (chiều nghịch → màu nâu đỏ đậm lên).'
    ],
    coreExplanation: 'Tăng nhiệt độ làm hệ ưu tiên quá trình hấp thụ nhiệt lượng (ΔᵣH > 0) để chống lại sự tăng nhiệt, phân hủy N₂O₄ tạo thêm khí NO₂ màu nâu đỏ.'
  },
  {
    id: 'eq_11_3', gameId: 'electro_eq', mode: 'lechatelier', grade: 11, chapterId: 'k11_c1', title: 'Le Chatelier: CaCO₃ ⇌ CaO + CO₂ (Tăng T)',
    equation: 'CaCO₃(s) ⇌ CaO(s) + CO₂(g)', enthalpy: 'ΔᵣH°₂₉₈ = +179,2 kJ',
    action: 'TĂNG nhiệt độ lò nung vôi',
    correctShift: 'forward',
    stepByStepHint: [
      'ΔᵣH°₂₉₈ = +179,2 kJ > 0 ⇒ chiều thuận là chiều thu nhiệt.',
      'Tăng nhiệt độ → cân bằng chuyển dịch theo chiều thu nhiệt (chiều thuận, sinh nhiều CaO và CO₂).'
    ],
    coreExplanation: 'Phản ứng nung đá vôi thu nhiệt mạnh (ΔᵣH°₂₉₈ > 0) nên cung cấp nhiệt độ cao làm cân bằng dịch sang chiều thuận để hấp thụ bớt nhiệt.'
  },
  {
    id: 'eq_11_4', gameId: 'electro_eq', mode: 'lechatelier', grade: 11, chapterId: 'k11_c1', title: 'Le Chatelier: 2SO₂ + O₂ ⇌ 2SO₃ (Xúc tác)',
    equation: '2SO₂(g) + O₂(g) ⇌ 2SO₃(g)', enthalpy: 'ΔᵣH°₂₉₈ = -198 kJ',
    action: 'THÊM chất xúc tác V₂O₅ vào hệ đang cân bằng',
    correctShift: 'none',
    stepByStepHint: [
      'Nhớ bản chất của chất xúc tác trong phản ứng thuận nghịch.',
      'Chất xúc tác làm tăng tốc độ cả chiều thuận và chiều nghịch NHƯ NHAU ⇒ không làm chuyển dịch cân bằng.'
    ],
    coreExplanation: 'Chất xúc tác chỉ hạ năng lượng hoạt hóa giúp hệ nhanh đạt tới trạng thái cân bằng hơn, hoàn toàn không làm thay đổi hằng số cân bằng Kc hay thành phần cân bằng.'
  },
  {
    id: 'eq_11_7', gameId: 'electro_eq', mode: 'lechatelier', grade: 11, chapterId: 'k11_c1', title: 'Le Chatelier: Ester hóa (Tăng nồng độ C₂H₅OH)',
    equation: 'CH₃COOH(l) + C₂H₅OH(l) ⇌ CH₃COOC₂H₅(l) + H₂O(l)', enthalpy: 'Phản ứng ester hóa',
    action: 'TĂNG nồng độ C₂H₅OH (lấy dư alcohol) hoặc hút bớt H₂O bằng H₂SO₄ đặc',
    correctShift: 'forward',
    stepByStepHint: [
      'Tăng nồng độ chất tham gia (vế trái) hoặc giảm nồng độ sản phẩm (vế phải).',
      'Hệ chuyển dịch theo chiều tiêu thụ bớt chất vừa thêm → chiều thuận (tăng hiệu suất tạo ester).'
    ],
    coreExplanation: 'Theo nguyên lí Le Chatelier, thêm dư một chất phản ứng (alcohol) hoặc loại bớt nước sản phẩm buộc cân bằng dịch sang phải để lập lại tỉ lệ hằng số cân bằng Kc.'
  },
  {
    id: 'eq_11_8', gameId: 'electro_eq', mode: 'lechatelier', grade: 11, chapterId: 'k11_c1', title: 'Le Chatelier: H₂ + I₂ ⇌ 2HI (Tăng P)',
    equation: 'H₂(g) + I₂(g) ⇌ 2HI(g)', enthalpy: 'ΔᵣH°₂₉₈ = -9,5 kJ',
    action: 'TĂNG áp suất chung của bình kín (ở nhiệt độ không đổi)',
    correctShift: 'none',
    stepByStepHint: [
      'Đếm tổng số mol khí hai vế: vế trái = 1 + 1 = 2 mol; vế phải = 2 mol.',
      'Tổng số mol khí hai vế BẰNG NHAU (Δn = 0) ⇒ thay đổi áp suất KHÔNG làm chuyển dịch cân bằng.'
    ],
    coreExplanation: 'Áp suất chỉ ảnh hưởng đến cân bằng khi tổng số mol phân tử khí trước và sau phản ứng khác nhau; với H₂ + I₂ ⇌ 2HI thì cả hai vế đều có 2 mol khí.'
  },
  {
    id: 'eq_11_5', gameId: 'electro_eq', mode: 'acidbase', grade: 11, chapterId: 'k11_c1', title: 'Brønsted–Lowry: Cân bằng NH₃ + H₂O',
    equation: 'NH₃(aq) + H₂O(l) ⇌ NH₄⁺(aq) + OH⁻(aq)',
    phValue: 11,
    q1Label: 'Theo thuyết Brønsted–Lowry, chất nào đóng vai trò BASE ở chiều thuận?',
    q1Options: ['NH₃ (nhận proton H⁺)', 'H₂O (nhường proton H⁺)', 'Cả hai đều là acid', 'Không chất nào'],
    q1Ans: 0,
    q2Label: 'Môi trường và khoảng giá trị pH của dung dịch NH₃ là gì?',
    q2Options: ['Môi trường acid (pH < 7)', 'Môi trường trung tính (pH = 7)', 'Môi trường base (pH > 7)', 'pH = 0'],
    q2Ans: 2,
    stepByStepHint: [
      'Theo Brønsted–Lowry: Acid là chất cho H⁺, Base là chất nhận H⁺.',
      'NH₃ nhận H⁺ từ H₂O để thành NH₄⁺ (NH₃ là base) và giải phóng OH⁻ nên dung dịch có pH > 7.'
    ],
    coreExplanation: 'Cặp electron chưa liên kết trên nguyên tử N của NH₃ tạo liên kết cho–nhận với proton H⁺ từ nước, làm tăng nồng độ [OH⁻] nên dung dịch có tính base yếu (pH > 7).'
  },
  {
    id: 'eq_11_6', gameId: 'electro_eq', mode: 'acidbase', grade: 11, chapterId: 'k11_c1', title: 'Tính nhanh pH: Dung dịch Ba(OH)₂ 0,005 M',
    equation: 'Ba(OH)₂ → Ba²⁺ + 2OH⁻   (C = 0,005 M ở 25 °C)',
    phValue: 12,
    q1Label: 'Nồng độ ion [OH⁻] trong dung dịch Ba(OH)₂ 0,005 M là bao nhiêu?',
    q1Options: ['0,005 M (5×10⁻³ M)', '0,01 M (10⁻² M)', '0,0025 M', '0,1 M'],
    q1Ans: 1,
    q2Label: 'Giá trị pH của dung dịch Ba(OH)₂ 0,005 M ở 25 °C bằng bao nhiêu?',
    q2Options: ['pH = 2', 'pH = 11', 'pH = 12', 'pH = 13'],
    q2Ans: 2,
    stepByStepHint: [
      '1 phân tử Ba(OH)₂ điện li hoàn toàn cho 2 ion OH⁻ ⇒ [OH⁻] = 2 × 0,005 = 0,01 = 10⁻² M.',
      'Tính pOH = -lg(10⁻²) = 2 ⇒ pH = 14 - pOH = 12.'
    ],
    coreExplanation: 'Cẩn thận bẫy hóa trị nhóm –OH: Ba(OH)₂ là base mạnh 2 nấc nên nồng độ OH⁻ gấp đôi nồng độ dung dịch, suy ra [H⁺] = 10⁻¹⁴ / 10⁻² = 10⁻¹² M (pH = 12).'
  },
  {
    id: 'eq_11_9', gameId: 'electro_eq', mode: 'acidbase', grade: 11, chapterId: 'k11_c1', title: 'Brønsted–Lowry: CH₃COOH + H₂O',
    equation: 'CH₃COOH(aq) + H₂O(l) ⇌ CH₃COO⁻(aq) + H₃O⁺(aq)',
    phValue: 3,
    q1Label: 'Ở chiều thuận, chất nào là ACID (nhường proton H⁺) theo Brønsted–Lowry?',
    q1Options: ['CH₃COOH', 'H₂O', 'CH₃COO⁻', 'H₃O⁺'],
    q1Ans: 0,
    q2Label: 'Dung dịch CH₃COOH 0,1 M (acid yếu) có giá trị pH nằm trong khoảng nào?',
    q2Options: ['pH = 1', '1 < pH < 7 (khoảng 2,9)', 'pH = 7', 'pH > 7'],
    q2Ans: 1,
    stepByStepHint: [
      'CH₃COOH nhường H⁺ cho H₂O tạo CH₃COO⁻ và H₃O⁺ nên CH₃COOH là acid.',
      'Vì CH₃COOH chỉ điện li một phần (acid yếu) nên [H⁺] < 0,1 M ⇒ 1 < pH < 7.'
    ],
    coreExplanation: 'Acetic acid điện li không hoàn toàn trong nước nên ở cùng nồng độ 0,1 M, nồng độ [H⁺] nhỏ hơn HCl 0,1 M, do đó pH lớn hơn 1 nhưng vẫn nhỏ hơn 7.'
  },
  {
    id: 'eq_11_10', gameId: 'electro_eq', mode: 'acidbase', grade: 11, chapterId: 'k11_c1', title: 'Thủy phân muối Na₂CO₃ (CO₃²⁻ + H₂O)',
    equation: 'CO₃²⁻(aq) + H₂O(l) ⇌ HCO₃⁻(aq) + OH⁻(aq)',
    phValue: 11,
    q1Label: 'Trong cân bằng thủy phân trên, ion CO₃²⁻ đóng vai trò gì theo thuyết Brønsted–Lowry?',
    q1Options: ['Base (nhận proton H⁺ từ nước)', 'Acid (nhường proton H⁺)', 'Chất trung tính', 'Chất oxi hóa'],
    q1Ans: 0,
    q2Label: 'Dung dịch muối Na₂CO₃ (soda) làm quỳ tím chuyển sang màu gì?',
    q2Options: ['Màu xanh (môi trường base, pH > 7)', 'Màu đỏ (môi trường acid, pH < 7)', 'Không đổi màu (pH = 7)', 'Mất màu hoàn toàn'],
    q2Ans: 0,
    stepByStepHint: [
      'CO₃²⁻ nhận H⁺ của H₂O để chuyển thành HCO₃⁻ ⇒ CO₃²⁻ là base.',
      'Quá trình thủy phân sinh ra ion OH⁻ nên dung dịch có pH > 7 (hóa xanh quỳ tím).'
    ],
    coreExplanation: 'Muối tạo bởi cation base mạnh (Na⁺) và anion gốc acid yếu (CO₃²⁻) bị thủy phân tạo ion OH⁻, giải thích tính kiềm tẩy dầu mỡ của dung dịch soda (Na₂CO₃).'
  },
  {
    id: 'eq_11_11', gameId: 'electro_eq', mode: 'acidbase', grade: 11, chapterId: 'k11_c1', title: 'Tính nhanh pH: Dung dịch H₂SO₄ 0,005 M',
    equation: 'H₂SO₄ → 2H⁺ + SO₄²⁻   (C = 0,005 M)',
    phValue: 2,
    q1Label: 'Giả sử H₂SO₄ điện li hoàn toàn cả 2 nấc, nồng độ ion [H⁺] bằng bao nhiêu?',
    q1Options: ['0,005 M', '0,01 M (10⁻² M)', '0,0025 M', '0,1 M'],
    q1Ans: 1,
    q2Label: 'Giá trị pH của dung dịch H₂SO₄ 0,005 M là bao nhiêu?',
    q2Options: ['pH = 2', 'pH = 3', 'pH = 12', 'pH = 5'],
    q2Ans: 0,
    stepByStepHint: [
      '1 phân tử H₂SO₄ tạo 2 ion H⁺ ⇒ [H⁺] = 2 × 0,005 = 0,01 = 10⁻² M.',
      'Áp dụng pH = -lg[H⁺] = -lg(10⁻²) = 2.'
    ],
    coreExplanation: 'Luôn nhân hệ số số lượng ion H⁺ phân li từ công thức acid (H₂SO₄ nhân 2) trước khi lấy -lg để tránh sai lệch giá trị pH.'
  },
  {
    id: 'eq_11_12', gameId: 'electro_eq', mode: 'acidbase', grade: 11, chapterId: 'k11_c1', title: 'Pha loãng dung dịch HCl (pH = 2) gấp 10 lần',
    equation: 'Thêm nước cất vào dd HCl (pH = 2) để thể tích tăng gấp 10 lần',
    phValue: 3,
    q1Label: 'Khi thể tích dung dịch tăng gấp 10 lần, nồng độ [H⁺] thay đổi thế nào?',
    q1Options: ['Giảm 10 lần (từ 10⁻² M xuống 10⁻³ M)', 'Tăng 10 lần (lên 10⁻¹ M)', 'Không đổi', 'Giảm về 0 M'],
    q1Ans: 0,
    q2Label: 'Giá trị pH của dung dịch HCl sau khi pha loãng 10 lần bằng bao nhiêu?',
    q2Options: ['pH = 1', 'pH = 3', 'pH = 12', 'pH = 20'],
    q2Ans: 1,
    stepByStepHint: [
      'Ban đầu pH = 2 ⇒ [H⁺]₁ = 10⁻² M.',
      'Pha loãng 10 lần ⇒ [H⁺]₂ = 10⁻² / 10 = 10⁻³ M ⇒ pH = 3 (tăng thêm 1 đơn vị).'
    ],
    coreExplanation: 'Do thang pH mang tính logarit cơ số 10, pha loãng dung dịch acid mạnh gấp 10 lần sẽ làm pH tăng đúng 1 đơn vị (tiến gần về 7); pha loãng base mạnh 10 lần làm pH giảm 1 đơn vị.'
  },
  {
    id: 'eq_11_13', gameId: 'electro_eq', mode: 'lechatelier', grade: 11, chapterId: 'k11_c1', lesson: 'k11_b1', title: 'Le Chatelier: C(s) + H₂O(g) ⇌ CO(g) + H₂(g) (Thêm chất rắn C)',
    equation: 'C(s) + H₂O(g) ⇌ CO(g) + H₂(g)', enthalpy: 'ΔᵣH°₂₉₈ = +131,3 kJ · Hệ dị thể có chất rắn',
    action: 'THÊM thêm than rắn C(s) vào bình đang cân bằng (V, T không đổi)',
    correctShift: 'none',
    stepByStepHint: [
      'Chất rắn nguyên chất C(s) có nồng độ hầu như không đổi và KHÔNG có mặt trong biểu thức Kc = ([CO]·[H₂]) / [H₂O].',
      'Do đó việc thêm hay bớt lượng chất rắn C(s) hoàn toàn KHÔNG làm chuyển dịch cân bằng.',
    ],
    coreExplanation: 'Đây là bẫy rất hay gặp trong chương Cân bằng hóa học 11: thay đổi lượng chất rắn (C, CaCO₃, CaO...) không ảnh hưởng tới nồng độ khí hay áp suất riêng phần nên cân bằng không dịch chuyển.'
  },
  {
    id: 'eq_11_14', gameId: 'electro_eq', mode: 'lechatelier', grade: 11, chapterId: 'k11_c1', lesson: 'k11_b1', title: 'Le Chatelier: Tổng hợp NH₃ khi thêm xúc tác Fe',
    equation: 'N₂(g) + 3H₂(g) ⇌ 2NH₃(g)', enthalpy: 'ΔᵣH°₂₉₈ = -91,8 kJ',
    action: 'THÊM bột sắt hoạt hóa (chất xúc tác) vào hệ đang ở trạng thái cân bằng',
    correctShift: 'none',
    stepByStepHint: [
      'Xúc tác Fe làm giảm năng lượng hoạt hóa cho cả hai chiều thuận và nghịch như nhau.',
      'Tốc độ thuận và tốc độ nghịch tăng lên cùng hệ số ⇒ cân bằng KHÔNG chuyển dịch và Kc không đổi.',
    ],
    coreExplanation: 'Chất xúc tác giúp quá trình sản xuất nhanh đạt trạng thái cân bằng hơn (tiết kiệm thời gian công nghiệp), nhưng không làm tăng hiệu suất cân bằng của phản ứng thuận nghịch.'
  },
  {
    id: 'eq_11_15', gameId: 'electro_eq', mode: 'acidbase', grade: 11, chapterId: 'k11_c1', lesson: 'k11_b2', title: 'Brønsted–Lowry: Tính lưỡng tính của ion HCO₃⁻',
    equation: '(1) HCO₃⁻ + H₂O ⇌ H₂CO₃ + OH⁻   |   (2) HCO₃⁻ + H₂O ⇌ CO₃²⁻ + H₃O⁺',
    phValue: 8,
    q1Label: 'Trong phương trình (1) khi tạo ra H₂CO₃ và OH⁻, ion HCO₃⁻ đóng vai trò gì theo Brønsted–Lowry?',
    q1Options: ['Base (nhận proton H⁺ từ H₂O)', 'Acid (nhường proton H⁺)', 'Chất oxi hóa', 'Chất xúc tác'],
    q1Ans: 0,
    q2Label: 'Trong thực tế dung dịch NaHCO₃ loãng (baking soda) có tính kiềm nhẹ (pH ≈ 8,3) vì sao?',
    q2Options: [
      'Quá trình (1) nhận H⁺ tạo OH⁻ chiếm ưu thế hơn quá trình (2) nhường H⁺',
      'Vì ion Na⁺ thủy phân rất mạnh tạo NaOH đặc',
      'Vì HCO₃⁻ chỉ có tính acid mạnh',
      'Vì CO₃²⁻ không bao giờ tồn tại',
    ],
    q2Ans: 0,
    stepByStepHint: [
      'Theo (1): HCO₃⁻ + H⁺ → H₂CO₃ nên HCO₃⁻ nhận H⁺ ⇒ đóng vai trò BASE.',
      'Với dung dịch NaHCO₃, mức độ nhận H⁺ tạo OH⁻ trội hơn mức độ phân li H⁺ nên pH ≈ 8,3 > 7.',
    ],
    coreExplanation: 'HCO₃⁻ vừa nhận H⁺ (ở cân bằng 1) vừa nhường H⁺ (ở cân bằng 2) nên là ion lưỡng tính điển hình; chính tính kiềm nhẹ giúp baking soda trung hòa acid dạ dày êm dịu.'
  },
];

export const DATA_GRADE_11 = RAW_DATA_GRADE_11.map((it) => ({
  ...it,
  difficulty: Number.isInteger(it.difficulty)
    ? it.difficulty
    : it.gameId === 'bingo'
      ? 2
      : it.gameId === 'ir'
        ? 3
        : it.gameId === 'lab'
          ? (it.tubes?.length >= 3 ? 3 : 2)
          : it.gameId === 'electro_eq'
            ? (it.id === 'eq_11_13' || it.id === 'eq_11_14' || it.id === 'eq_11_15' || it.mode === 'acidbase' ? 3 : 2)
            : it.gameId === 'isomer'
              ? (it.target >= 3 ? 4 : it.target >= 2 ? 3 : 2)
              : it.topic?.includes('Đúng / Sai') || it.id === 'drl_11_29' || it.id === 'drl_11_30'
                ? 3
                : 2,
}));

