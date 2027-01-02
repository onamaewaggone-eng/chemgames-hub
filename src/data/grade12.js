import { DATA_BALANCE_GRADE_12 } from './balancingData';

// ==================== MODULE 3: DATA_GRADE_12 ====================
const RAW_DATA_GRADE_12 = [
  // Balance (16 PT — 10 Oxi hóa – Khử Ch. 5–8 + 6 Thường Hữu cơ/Nhiệt phân 12 KNTT)
  ...DATA_BALANCE_GRADE_12,
  // Phổ IR & MS (6 phổ lớp 12: Ester C₃H₆O₂/C₄H₈O₂, Amine bậc I/II/thơm, Amino acid)
  {
    id: 'ir_12_ethyl_acetate', gameId: 'ir', grade: 12, chapterId: 'k12_c1', title: 'Ethyl acetate (C₄H₈O₂ · M⁺ = 88)',
    name: 'Ethyl acetate (CH₃COOC₂H₅)', ms: 88,
    options: ['Propanone (CH₃COCH₃)', 'Ethyl acetate (CH₃COOC₂H₅)', 'Acetic acid (CH₃COOH)', 'Ethanol (CH₃CH₂OH)'],
    peaks: [
      { wn: 2980, depth: 42, width: 55, label: 'C–H (no)', note: 'Dao động C–H gốc alkyl.' },
      { wn: 1740, depth: 82, width: 32, label: 'C=O ester', note: 'Mũi C=O ester đặc trưng ở 1735–1750 cm⁻¹.' },
      { wn: 1240, depth: 74, width: 45, label: 'C–O ester', note: 'Mũi C–O rất mạnh ở 1240 cm⁻¹.' },
    ],
    stepByStepHint: [
      'Không có mũi –OH (>3200 cm⁻¹), có cặp mũi C=O (1740 cm⁻¹) và C–O mạnh (1240 cm⁻¹).',
      'Khớp M⁺ = 88 (C₄H₈O₂) → Ethyl acetate (CH₃COOC₂H₅).'
    ],
    coreExplanation: 'Nguyên tử O của nhóm –OR rút electron cảm ứng làm liên kết C=O của ester bền hơn ketone/acid nên hấp thụ ở số sóng cao hơn (1735–1750 cm⁻¹).'
  },
  {
    id: 'ir_12_ethylamine', gameId: 'ir', grade: 12, chapterId: 'k12_c3', title: 'Ethylamine (Amine bậc I · M⁺ = 45)',
    name: 'Ethylamine (CH₃CH₂NH₂)', ms: 45,
    options: ['Ethanol (CH₃CH₂OH)', 'Ethylamine (CH₃CH₂NH₂)', 'Dimethylamine ((CH₃)₂NH)', 'Ethyl acetate (CH₃COOC₂H₅)'],
    peaks: [
      { wn: 3370, depth: 42, width: 32, label: 'N–H (mũi đôi 1)', note: 'Dao động N–H bất đối xứng của amine bậc I.' },
      { wn: 3290, depth: 38, width: 32, label: 'N–H (mũi đôi 2)', note: 'Hai mũi nhỏ sát nhau vùng 3300–3500 cm⁻¹ đặc trưng nhóm –NH₂.' },
      { wn: 1610, depth: 44, width: 35, label: 'N–H biến dạng', note: 'Mũi biến dạng nhóm –NH₂.' },
    ],
    stepByStepHint: [
      'M⁺ = 45 là số lẻ → phân tử chứa số lẻ nguyên tử N (1 N).',
      'Cặp mũi đôi N–H vùng 3300 cm⁻¹ xác nhận amine bậc I (Ethylamine, khác bậc II chỉ có 1 mũi).'
    ],
    coreExplanation: 'Theo quy tắc Nitrogen, hợp chất hữu cơ chứa 1 nguyên tử N luôn có phân tử khối lẻ; nhóm –NH₂ (2 liên kết N–H) tạo dao động đối xứng và bất đối xứng nên xuất hiện 2 mũi.'
  },
  {
    id: 'ir_12_methyl_acetate', gameId: 'ir', grade: 12, chapterId: 'k12_c1', title: 'Methyl acetate (C₃H₆O₂ · M⁺ = 74)',
    name: 'Methyl acetate (CH₃COOCH₃)', ms: 74,
    options: ['Methyl acetate (CH₃COOCH₃)', 'Propanoic acid (CH₃CH₂COOH)', 'Butan-1-ol (C₄H₉OH)', 'Ethyl acetate (CH₃COOC₂H₅)'],
    peaks: [
      { wn: 2955, depth: 38, width: 48, label: 'C–H (–CH₃)', note: 'Dao động hóa trị C–H gốc methyl, hoàn toàn vắng dải –OH.' },
      { wn: 1745, depth: 84, width: 30, label: 'C=O ester', note: 'Mũi C=O sắc nhọn cường độ rất mạnh vùng 1735–1750 cm⁻¹.' },
      { wn: 1245, depth: 76, width: 42, label: 'C–O ester', note: 'Dao động C–O đặc trưng nhóm ester –COO–.' },
    ],
    stepByStepHint: [
      'M⁺ = 74 ứng với C₃H₆O₂ (có thể là ester hoặc propanoic acid).',
      'Không có dải –OH rộng ở 2500–3300 cm⁻¹ nhưng có C=O (1745) và C–O (1245) → Methyl acetate.'
    ],
    coreExplanation: 'Phổ IR phân biệt dứt khoát đồng phân ester (CH₃COOCH₃) và carboxylic acid (C₂H₅COOH) cùng M = 74 nhờ sự vắng mặt hoàn toàn của dải hấp thụ O–H.'
  },
  {
    id: 'ir_12_dimethylamine', gameId: 'ir', grade: 12, chapterId: 'k12_c3', title: 'Dimethylamine (Amine bậc II · M⁺ = 45)',
    name: 'Dimethylamine ((CH₃)₂NH)', ms: 45,
    options: ['Dimethylamine ((CH₃)₂NH)', 'Ethylamine (CH₃CH₂NH₂)', 'Trimethylamine ((CH₃)₃N)', 'Ethanol (C₂H₅OH)'],
    peaks: [
      { wn: 3340, depth: 44, width: 38, label: 'N–H (1 mũi đơn)', note: 'Nhóm >NH của amine bậc II chỉ cho DUY NHẤT 1 mũi vùng 3300–3400 cm⁻¹.' },
      { wn: 2940, depth: 48, width: 55, label: 'C–H (–CH₃)', note: 'Dao động C–H của hai nhóm methyl.' },
      { wn: 1150, depth: 46, width: 40, label: 'C–N', note: 'Dao động hóa trị liên kết C–N.' },
    ],
    stepByStepHint: [
      'Cùng có M⁺ = 45 (C₂H₇N) với ethylamine nhưng quan sát vùng 3300–3500 cm⁻¹.',
      'Chỉ xuất hiện ĐÚNG 1 mũi đơn N–H (3340 cm⁻¹) → Amine bậc II: Dimethylamine.'
    ],
    coreExplanation: 'Số lượng mũi N–H ở vùng 3300–3500 cm⁻¹ giúp phân biệt bậc amine: bậc I (–NH₂) có 2 mũi đôi, bậc II (>NH) có 1 mũi đơn, còn bậc III (không có N–H) không có mũi nào.'
  },
  {
    id: 'ir_12_aniline', gameId: 'ir', grade: 12, chapterId: 'k12_c3', title: 'Aniline (Amine thơm · M⁺ = 93)',
    name: 'Aniline (C₆H₅NH₂)', ms: 93,
    options: ['Aniline (C₆H₅NH₂)', 'Phenol (C₆H₅OH)', 'Ethylamine (C₂H₅NH₂)', 'Glycine (H₂NCH₂COOH)'],
    peaks: [
      { wn: 3430, depth: 45, width: 30, label: 'N–H (mũi đôi 1)', note: 'Dao động N–H của nhóm –NH₂ gắn vòng thơm.' },
      { wn: 3350, depth: 42, width: 30, label: 'N–H (mũi đôi 2)', note: 'Cặp mũi đôi xác nhận nhóm –NH₂ bậc I.' },
      { wn: 1600, depth: 62, width: 34, label: 'C=C vòng benzene', note: 'Mũi khung vòng thơm kết hợp biến dạng N–H.' },
      { wn: 1275, depth: 54, width: 38, label: 'C–N thơm', note: 'Liên kết C–N liên hợp vòng thơm.' },
    ],
    stepByStepHint: [
      'M⁺ = 93 (số lẻ, phân tử khối lớn) báo hiệu có 1 nguyên tử N và vòng thơm C₆H₅–.',
      'Cặp mũi đôi N–H (3430 & 3350 cm⁻¹) + mũi vòng thơm 1600 cm⁻¹ → Aniline.'
    ],
    coreExplanation: 'Phân tử khối M⁺ = 93 (lẻ) loại trừ Phenol (M = 94, chẵn), đồng thời cặp mũi đôi sắc nét thay vì dải rộng của –OH khẳng định chắc chắn Aniline.'
  },
  {
    id: 'ir_12_glycine', gameId: 'ir', grade: 12, chapterId: 'k12_c3', title: 'Glycine (Amino acid · M⁺ = 75)',
    name: 'Glycine (H₂N–CH₂–COOH)', ms: 75,
    options: ['Glycine (H₂N–CH₂–COOH)', 'Methyl acetate (CH₃COOCH₃)', 'Alanine (CH₃CH(NH₂)COOH)', 'Aniline (C₆H₅NH₂)'],
    peaks: [
      { wn: 3050, depth: 66, width: 290, label: '–NH₃⁺ / O–H (rất rộng)', note: 'Dải rộng đặc trưng ion lưỡng cực H₃N⁺–CH₂–COO⁻ vùng 2500–3300 cm⁻¹.' },
      { wn: 1605, depth: 78, width: 42, label: '–COO⁻ (bất đối xứng)', note: 'Mũi mạnh nhóm carboxylate –COO⁻ ở dạng ion lưỡng cực.' },
      { wn: 1410, depth: 58, width: 38, label: '–COO⁻ (đối xứng)', note: 'Dao động đối xứng của nhóm –COO⁻.' },
    ],
    stepByStepHint: [
      'Đỉnh ion phân tử M⁺ = 75 (số lẻ → chứa 1 nguyên tử N; loại Methyl acetate M = 74 và Alanine M = 89).',
      'Dải hấp thụ rất rộng 2500–3300 cm⁻¹ kèm mũi carboxylate (~1605 cm⁻¹) đặc trưng cho amino acid ở dạng ion lưỡng cực.'
    ],
    coreExplanation: 'Ở trạng thái rắn, Glycine tồn tại dạng ion lưỡng cực H₃N⁺–CH₂–COO⁻ nên xuất hiện dải rộng liên kết hydrogen của –NH₃⁺ và mũi nhóm –COO⁻ ở ~1605 cm⁻¹.'
  },
  {
    id: 'ir_12_methyl_acrylate', gameId: 'ir', grade: 12, chapterId: 'k12_c1', lesson: 'k12_b1', difficulty: 4,
    title: 'Methyl acrylate (Ester không no · C₄H₆O₂ · M⁺ = 86)',
    name: 'Methyl acrylate (CH₂=CH–COOCH₃)', ms: 86,
    options: ['Methyl acrylate (CH₂=CH–COOCH₃)', 'Ethyl acetate (CH₃COOC₂H₅)', 'Propanoic acid (CH₃CH₂COOH)', 'Aniline (C₆H₅NH₂)'],
    peaks: [
      { wn: 1728, depth: 84, width: 32, label: 'C=O (ester)', note: 'Mũi C=O mạnh của ester không có dải rộng –OH acid.' },
      { wn: 1635, depth: 50, width: 28, label: 'C=C (alkene)', note: 'Mũi nối đôi C=C mạch hở của gốc acrylate.' },
      { wn: 1200, depth: 66, width: 42, label: 'C–O (ester)', note: 'Dao động C–O–C ester vùng 1150–1250 cm⁻¹.' },
    ],
    stepByStepHint: [
      'Đỉnh M⁺ = 86 (chẵn, C₄H₆O₂ → độ bất bão hòa k = 2 = 1 C=O + 1 C=C).',
      'Vắng dải –OH (2500–3600 cm⁻¹), có đồng thời mũi C=O (1728 cm⁻¹), C=C (1635 cm⁻¹) và C–O (1200 cm⁻¹) ⇒ Methyl acrylate.',
    ],
    coreExplanation: 'Phối hợp MS (M⁺ = 86 cho ester C₄H₆O₂ không no có 1 nối đôi C=C) và IR (C=O + C=C, không –OH) là dạng câu vận dụng phổ điển hình Hóa 12 KNTT.',
  },
  // Isomer / CTCT Lớp 12 (chuẩn hóa theo từng bài curriculumKNTT.js, ≥ 5 ví dụ/bài)
  // --- Bài 1: Ester - Lipid (6 ví dụ) ---
  {
    id: 'iso_12_b1_c2h4o2', gameId: 'isomer', grade: 12, chapterId: 'k12_c1', lesson: 'k12_b1',
    title: 'Ester C₂H₄O₂ (Methyl formate – HCOOCH₃)', substanceName: 'methyl formate', exactMatch: true,
    formula: 'HCOOCH₃', target: 1, C: 2, H: 4, O: 2, N: 0, acyclic: true, requireGroup: 'ester',
    desc: 'Vẽ đúng CTCT thu gọn của methyl formate (H–C(=O)–O–CH₃): ester đơn giản nhất.',
    stepByStepHint: [
      'Dựng phần C(=O)–O của gốc formate (H–COO–).',
      'Nối tiếp cầu –O– với 1 nguyên tử C (tự điền thành –CH₃).'
    ],
    coreExplanation: 'Methyl formate (HCOOCH₃) là ester đơn giản nhất, vẫn giữ cấu trúc H–COO– nên tham gia được phản ứng tráng bạc.',
    sample: () => ({
      nodes: [{ id: 'c1', el: 'C', x: 175, y: 190 }, { id: 'o1', el: 'O', x: 175, y: 95 }, { id: 'o2', el: 'O', x: 275, y: 190 }, { id: 'c2', el: 'C', x: 375, y: 190 }],
      edges: [{ id: 'e1', from: 'c1', to: 'o1', type: 'double' }, { id: 'e2', from: 'c1', to: 'o2', type: 'single' }, { id: 'e3', from: 'o2', to: 'c2', type: 'single' }],
    }),
  },
  {
    id: 'iso_12_c3h6o2', gameId: 'isomer', grade: 12, chapterId: 'k12_c1', lesson: 'k12_b1',
    title: 'Ester C₃H₆O₂ (2 ĐP ester)', substanceName: 'methyl acetate hoặc ethyl formate', exactMatch: false,
    formula: 'C₃H₆O₂ (Ester)', target: 2, C: 3, H: 6, O: 2, N: 0, acyclic: true, requireGroup: 'ester',
    desc: 'Săn đủ 2 đồng phân ESTER của C₃H₆O₂: HCOOC₂H₅ và CH₃COOCH₃ (tự điền H).',
    stepByStepHint: [
      'Vẽ khung nhóm ester C(=O)–O–C (dùng công cụ Đôi = cho C=O và Đơn – cho C–O).',
      'Gắn C thứ 3 vào đầu acid (CH₃COOCH₃) hoặc đầu alcohol (HCOOC₂H₅).'
    ],
    coreExplanation: 'Nhóm chức ester –COO– bất đối xứng (một bên C=O, một bên –O–) nên khi hoán đổi số C ở hai gốc R và R\' tạo ra các đồng phân ester khác nhau.',
    sample: () => ({
      nodes: [
        { id: 'c1', el: 'C', x: 110, y: 180 }, { id: 'c2', el: 'C', x: 215, y: 180 },
        { id: 'o1', el: 'O', x: 215, y: 90 }, { id: 'o2', el: 'O', x: 320, y: 180 },
        { id: 'c3', el: 'C', x: 425, y: 180 },
      ],
      edges: [
        { id: 'e1', from: 'c1', to: 'c2', type: 'single' }, { id: 'e2', from: 'c2', to: 'o1', type: 'double' },
        { id: 'e3', from: 'c2', to: 'o2', type: 'single' }, { id: 'e4', from: 'o2', to: 'c3', type: 'single' },
      ],
    }),
  },
  {
    id: 'iso_12_c4h8o2', gameId: 'isomer', grade: 12, chapterId: 'k12_c1', lesson: 'k12_b1',
    title: 'Ester C₄H₈O₂ (4 ĐP ester)', substanceName: 'ethyl acetate hoặc đồng phân ester C₄H₈O₂', exactMatch: false,
    formula: 'C₄H₈O₂ (Ester)', target: 4, C: 4, H: 8, O: 2, N: 0, acyclic: true, requireGroup: 'ester',
    desc: 'Săn đủ 4 đồng phân ESTER của C₄H₈O₂ (HCOOC₃H₇ có 2 ĐP, CH₃COOC₂H₅, C₂H₅COOCH₃).',
    stepByStepHint: [
      'Nhóm formate HCOO–C₃H₇: mạch propyl thẳng và mạch nhánh isopropyl (2 ĐP).',
      'Nhóm acetate CH₃COO–C₂H₅ (1 ĐP) và nhóm propionate C₂H₅COO–CH₃ (1 ĐP) → tổng 4 đồng phân ester.'
    ],
    coreExplanation: 'Với ester no đơn chức mạch hở CₙH₂ₙO₂, số đồng phân ester bằng 2ⁿ⁻² (với n < 5): C₂H₄O₂ có 1, C₃H₆O₂ có 2, C₄H₈O₂ có đúng 4 đồng phân ester.',
    sample: () => ({
      nodes: [
        { id: 'c1', el: 'C', x: 90, y: 185 }, { id: 'o1', el: 'O', x: 90, y: 95 },
        { id: 'o2', el: 'O', x: 190, y: 185 }, { id: 'c2', el: 'C', x: 290, y: 185 },
        { id: 'c3', el: 'C', x: 390, y: 140 }, { id: 'c4', el: 'C', x: 390, y: 235 },
      ],
      edges: [
        { id: 'e1', from: 'c1', to: 'o1', type: 'double' }, { id: 'e2', from: 'c1', to: 'o2', type: 'single' },
        { id: 'e3', from: 'o2', to: 'c2', type: 'single' }, { id: 'e4', from: 'c2', to: 'c3', type: 'single' },
        { id: 'e5', from: 'c2', to: 'c4', type: 'single' },
      ],
    }),
  },
  {
    id: 'iso_12_b1_vinyl_acetate', gameId: 'isomer', grade: 12, chapterId: 'k12_c1', lesson: 'k12_b1',
    title: 'Vinyl acetate (CH₃COOCH=CH₂)', substanceName: 'vinyl acetate', exactMatch: true,
    formula: 'C₄H₆O₂', target: 1, C: 4, H: 6, O: 2, N: 0, acyclic: true, requireGroup: 'ester',
    desc: 'Vẽ đúng CTCT của vinyl acetate (CH₃–C(=O)–O–CH=CH₂): ester tạo aldehyde khi thủy phân kiềm.',
    stepByStepHint: [
      'Dựng gốc acetate bên trái: CH₃–C(=O)–O–.',
      'Nối tiếp cầu –O– với nhóm vinyl (–C=C với nối đôi C=C).'
    ],
    coreExplanation: 'Vinyl acetate khi thủy phân trong dung dịch NaOH không tạo alcohol mà tạo muối CH₃COONa và acetaldehyde (CH₃CHO) do alcohol không no CH₂=CH–OH không bền.',
    sample: () => ({
      nodes: [
        { id: 'c1', el: 'C', x: 95, y: 190 }, { id: 'c2', el: 'C', x: 185, y: 190 }, { id: 'o1', el: 'O', x: 185, y: 100 },
        { id: 'o2', el: 'O', x: 275, y: 190 }, { id: 'c3', el: 'C', x: 365, y: 190 }, { id: 'c4', el: 'C', x: 455, y: 190 },
      ],
      edges: [
        { id: 'e1', from: 'c1', to: 'c2', type: 'single' }, { id: 'e2', from: 'c2', to: 'o1', type: 'double' },
        { id: 'e3', from: 'c2', to: 'o2', type: 'single' }, { id: 'e4', from: 'o2', to: 'c3', type: 'single' }, { id: 'e5', from: 'c3', to: 'c4', type: 'double' },
      ],
    }),
  },
  {
    id: 'iso_12_b1_methyl_acrylate', gameId: 'isomer', grade: 12, chapterId: 'k12_c1', lesson: 'k12_b1',
    title: 'Methyl acrylate (CH₂=CHCOOCH₃)', substanceName: 'methyl acrylate', exactMatch: true,
    formula: 'C₄H₆O₂', target: 1, C: 4, H: 6, O: 2, N: 0, acyclic: true, requireGroup: 'ester',
    desc: 'Vẽ đúng CTCT của methyl acrylate (CH₂=CH–C(=O)–O–CH₃).',
    stepByStepHint: [
      'Dựng phần gốc acrylic acid bên trái: C=C–C(=O)–O (nối đôi nằm ở phía gốc acid).',
      'Gắn nhóm –CH₃ vào cầu nối –O– bên phải.'
    ],
    coreExplanation: 'Methyl acrylate là ester của acrylic acid, có nối đôi C=C ở đầu acid nên làm mất màu Br₂ và trùng hợp tạo poly(methyl acrylate).',
    sample: () => ({
      nodes: [
        { id: 'c4', el: 'C', x: 85, y: 190 }, { id: 'c3', el: 'C', x: 175, y: 190 }, { id: 'c2', el: 'C', x: 265, y: 190 },
        { id: 'o1', el: 'O', x: 265, y: 100 }, { id: 'o2', el: 'O', x: 355, y: 190 }, { id: 'c1', el: 'C', x: 445, y: 190 },
      ],
      edges: [
        { id: 'e1', from: 'c4', to: 'c3', type: 'double' }, { id: 'e2', from: 'c3', to: 'c2', type: 'single' },
        { id: 'e3', from: 'c2', to: 'o1', type: 'double' }, { id: 'e4', from: 'c2', to: 'o2', type: 'single' }, { id: 'e5', from: 'o2', to: 'c1', type: 'single' },
      ],
    }),
  },
  {
    id: 'iso_12_triester', gameId: 'isomer', grade: 12, chapterId: 'k12_c1', lesson: 'k12_b1',
    title: 'Khung Triester chất béo (Tristearin/Triolein)', substanceName: 'C₃H₅(OOCH)₃ (Khung triester glycerol)', exactMatch: true,
    formula: 'C₃H₅(OOCH)₃ (C₆H₈O₆)', target: 1, C: 6, H: 8, O: 6, N: 0, acyclic: true, requireGroup: 'triester',
    desc: 'Dựng khung triester glycerol của Tristearin (C₁₇H₃₅COO)₃C₃H₅ & Triolein (C₁₇H₃₃COO)₃C₃H₅ bằng mô hình rút gọn 3 nhánh –O–CH=O.',
    stepByStepHint: [
      'Dựng xương sống 3 nguyên tử C của glycerol (C–C–C) nối đơn với nhau.',
      'Gắn vào mỗi C của glycerol 1 nhóm ester –O–C(=O) (dùng 3 O cầu nối, 3 C acyl và 3 O nối đôi).'
    ],
    coreExplanation: 'Mọi chất béo (triglyceride như tristearin rắn, triolein lỏng) đều có chung lõi glycerol nối với 3 nhóm chức ester –COO–; điểm khác biệt nằm ở gốc acid béo no (C₁₇H₃₅–) hay không no (C₁₇H₃₃–).',
    sample: () => ({
      nodes: [
        { id: 'g1', el: 'C', x: 110, y: 95 }, { id: 'g2', el: 'C', x: 110, y: 180 }, { id: 'g3', el: 'C', x: 110, y: 265 },
        { id: 'ob1', el: 'O', x: 205, y: 95 }, { id: 'ob2', el: 'O', x: 205, y: 180 }, { id: 'ob3', el: 'O', x: 205, y: 265 },
        { id: 'ca1', el: 'C', x: 300, y: 95 }, { id: 'ca2', el: 'C', x: 300, y: 180 }, { id: 'ca3', el: 'C', x: 300, y: 265 },
        { id: 'od1', el: 'O', x: 395, y: 95 }, { id: 'od2', el: 'O', x: 395, y: 180 }, { id: 'od3', el: 'O', x: 395, y: 265 },
      ],
      edges: [
        { id: 'e1', from: 'g1', to: 'g2', type: 'single' }, { id: 'e2', from: 'g2', to: 'g3', type: 'single' },
        { id: 'e3', from: 'g1', to: 'ob1', type: 'single' }, { id: 'e4', from: 'ob1', to: 'ca1', type: 'single' }, { id: 'e5', from: 'ca1', to: 'od1', type: 'double' },
        { id: 'e6', from: 'g2', to: 'ob2', type: 'single' }, { id: 'e7', from: 'ob2', to: 'ca2', type: 'single' }, { id: 'e8', from: 'ca2', to: 'od2', type: 'double' },
        { id: 'e9', from: 'g3', to: 'ob3', type: 'single' }, { id: 'e10', from: 'ob3', to: 'ca3', type: 'single' }, { id: 'e11', from: 'ca3', to: 'od3', type: 'double' },
      ],
    }),
  },

  // --- Bài 8: Amine (5 ví dụ) ---
  {
    id: 'iso_12_b8_ch5n', gameId: 'isomer', grade: 12, chapterId: 'k12_c3', lesson: 'k12_b8',
    title: 'Methanamine (CH₃NH₂ – Methylamine)', substanceName: 'methanamine (methylamine)', exactMatch: true,
    formula: 'CH₅N', target: 1, C: 1, H: 5, O: 0, N: 1, acyclic: true,
    desc: 'Vẽ CTCT thu gọn của methanamine (CH₃–NH₂): amine no bậc I đơn giản nhất.',
    stepByStepHint: [
      'Đặt 1 nguyên tử C và 1 nguyên tử N.',
      'Nối đơn C–N (hệ thống tự điền CH₃–NH₂).'
    ],
    coreExplanation: 'Methanamine (CH₃NH₂) là chất khí mùi khai giống ammonia, có lực base mạnh hơn NH₃ nên làm quỳ tím ẩm hóa xanh và làm dung dịch phenolphthalein hóa hồng.',
    sample: () => ({
      nodes: [{ id: 'c1', el: 'C', x: 215, y: 185 }, { id: 'n1', el: 'N', x: 325, y: 185 }],
      edges: [{ id: 'e1', from: 'c1', to: 'n1', type: 'single' }],
    }),
  },
  {
    id: 'iso_12_b8_c2h7n', gameId: 'isomer', grade: 12, chapterId: 'k12_c3', lesson: 'k12_b8',
    title: 'Amine C₂H₇N (2 ĐP: Bậc I & Bậc II)', substanceName: 'ethanamine hoặc N-methylmethanamine', exactMatch: false,
    formula: 'C₂H₇N', target: 2, C: 2, H: 7, O: 0, N: 1, acyclic: true,
    desc: 'Săn đủ 2 đồng phân AMINE của C₂H₇N (ethanamine bậc I và dimethylamine bậc II).',
    stepByStepHint: [
      'Amine bậc I: nối C–C–N (ethanamine CH₃CH₂NH₂).',
      'Amine bậc II: nối C–N–C (dimethylamine CH₃NHCH₃).'
    ],
    coreExplanation: 'Với 2 nguyên tử C và 1 nguyên tử N, C₂H₇N có 1 đồng phân amine bậc I và 1 đồng phân amine bậc II.',
    sample: () => ({
      nodes: [{ id: 'c1', el: 'C', x: 165, y: 185 }, { id: 'n1', el: 'N', x: 270, y: 185 }, { id: 'c2', el: 'C', x: 375, y: 185 }],
      edges: [{ id: 'e1', from: 'c1', to: 'n1', type: 'single' }, { id: 'e2', from: 'n1', to: 'c2', type: 'single' }],
    }),
  },
  {
    id: 'iso_12_c3h9n', gameId: 'isomer', grade: 12, chapterId: 'k12_c3', lesson: 'k12_b8',
    title: 'Amine C₃H₉N (4 ĐP amine)', substanceName: 'trimethylamine hoặc amine C₃H₉N', exactMatch: false,
    formula: 'C₃H₉N (Amine)', target: 4, C: 3, H: 9, O: 0, N: 1, acyclic: true,
    desc: 'Săn đủ 4 đồng phân AMINE của C₃H₉N (2 bậc I, 1 bậc II, 1 bậc III – tự điền H).',
    stepByStepHint: [
      'Amine bậc I: gắn –NH₂ vào C1 hoặc C2 của mạch 3C (2 đồng phân).',
      'Amine bậc II: chèn N vào giữa mạch C–N–C–C (1 đồng phân).',
      'Amine bậc III: đặt N ở giữa nối 3 nguyên tử C (1 đồng phân).'
    ],
    coreExplanation: 'Bậc của amine bằng số nguyên tử H trong phân tử NH₃ bị thay thế bởi gốc hydrocarbon (N hóa trị III), tạo đồng phân mạch C, vị trí nhóm chức và bậc amine.',
    sample: () => ({
      nodes: [
        { id: 'n1', el: 'N', x: 260, y: 170 }, { id: 'c1', el: 'C', x: 160, y: 225 },
        { id: 'c2', el: 'C', x: 360, y: 225 }, { id: 'c3', el: 'C', x: 260, y: 75 },
      ],
      edges: [
        { id: 'e1', from: 'n1', to: 'c1', type: 'single' }, { id: 'e2', from: 'n1', to: 'c2', type: 'single' },
        { id: 'e3', from: 'n1', to: 'c3', type: 'single' },
      ],
    }),
  },
  {
    id: 'iso_12_c4h11n', gameId: 'isomer', grade: 12, chapterId: 'k12_c3', lesson: 'k12_b8',
    title: 'Amine C₄H₁₁N (8 ĐP bậc I–II–III)', substanceName: 'N,N-dimethylethanamine hoặc amine C₄H₁₁N', exactMatch: false,
    formula: 'C₄H₁₁N (Amine)', target: 8, C: 4, H: 11, O: 0, N: 1, acyclic: true,
    desc: 'Săn đủ 8 đồng phân AMINE của C₄H₁₁N: 4 bậc I + 3 bậc II + 1 bậc III (tự điền H).',
    stepByStepHint: [
      'Bậc I (4 ĐP – gắn –NH₂ vào 4 gốc –C₄H₉): butan-1-amine, butan-2-amine, 2-methylpropan-1-amine, 2-methylpropan-2-amine.',
      'Bậc II (3 ĐP – 2 gốc nối N): C–N–C–C–C, C–N–CH(CH₃)₂ và C–C–N–C–C.',
      'Bậc III (1 ĐP – 3 gốc nối N): (CH₃)₂N–C₂H₅.'
    ],
    coreExplanation: 'Công thức tính nhanh số đồng phân amine no đơn chức mạch hở CₙH₂ₙ₊₃N (n < 5) là 2ⁿ⁻¹: C₂H₇N có 2, C₃H₉N có 4 và C₄H₁₁N có đúng 8 đồng phân.',
    sample: () => ({
      nodes: [
        { id: 'n1', el: 'N', x: 245, y: 175 }, { id: 'c1', el: 'C', x: 155, y: 115 },
        { id: 'c2', el: 'C', x: 155, y: 235 }, { id: 'c3', el: 'C', x: 340, y: 175 },
        { id: 'c4', el: 'C', x: 435, y: 175 },
      ],
      edges: [
        { id: 'e1', from: 'n1', to: 'c1', type: 'single' }, { id: 'e2', from: 'n1', to: 'c2', type: 'single' },
        { id: 'e3', from: 'n1', to: 'c3', type: 'single' }, { id: 'e4', from: 'c3', to: 'c4', type: 'single' },
      ],
    }),
  },
  {
    id: 'iso_12_b8_aniline', gameId: 'isomer', grade: 12, chapterId: 'k12_c3', lesson: 'k12_b8',
    title: 'Aniline (Benzenamine – C₆H₅NH₂)', substanceName: 'aniline (benzenamine)', exactMatch: true,
    formula: 'C₆H₇N', target: 1, C: 6, H: 7, O: 0, N: 1, acyclic: false, requireGroup: 'arene',
    desc: 'Vẽ đúng CTCT của aniline (C₆H₅–NH₂): vòng benzene 6 C gắn trực tiếp nhóm –NH₂.',
    stepByStepHint: [
      'Dựng vòng benzene 6 C (3 liên kết đôi xen kẽ 3 liên kết đơn).',
      'Gắn nguyên tử N nối đơn vào 1 đỉnh C của vòng (tự điền thành –NH₂).'
    ],
    coreExplanation: 'Trong aniline, cặp electron tự do của N liên hợp với vòng benzene khiến lực base rất yếu (không làm đổi màu quỳ tím) và làm vòng thơm dễ thế Br₂ tạo kết tủa trắng 2,4,6-tribromoaniline.',
    sample: () => ({
      nodes: [
        { id: 'c1', el: 'C', x: 215, y: 95 }, { id: 'c2', el: 'C', x: 290, y: 140 },
        { id: 'c3', el: 'C', x: 290, y: 220 }, { id: 'c4', el: 'C', x: 215, y: 265 },
        { id: 'c5', el: 'C', x: 140, y: 220 }, { id: 'c6', el: 'C', x: 140, y: 140 },
        { id: 'n1', el: 'N', x: 375, y: 140 },
      ],
      edges: [
        { id: 'e1', from: 'c1', to: 'c2', type: 'double' }, { id: 'e2', from: 'c2', to: 'c3', type: 'single' },
        { id: 'e3', from: 'c3', to: 'c4', type: 'double' }, { id: 'e4', from: 'c4', to: 'c5', type: 'single' },
        { id: 'e5', from: 'c5', to: 'c6', type: 'double' }, { id: 'e6', from: 'c6', to: 'c1', type: 'single' },
        { id: 'e7', from: 'c2', to: 'n1', type: 'single' },
      ],
    }),
  },

  // --- Bài 9: Amino acid và peptide (7 ví dụ) ---
  {
    id: 'iso_12_gly', gameId: 'isomer', grade: 12, chapterId: 'k12_c3', lesson: 'k12_b9',
    title: 'Glycine (Gly · C₂H₅O₂N)', substanceName: 'glycine', exactMatch: true,
    formula: 'Gly (C₂H₅O₂N)', target: 1, C: 2, H: 5, O: 2, N: 1, acyclic: true, requireGroup: 'alpha-amino-acid',
    desc: 'Vẽ CTCT α-amino acid Glycine: H₂N–CH₂–COOH (2-aminoethanoic acid).',
    stepByStepHint: [
      'Tạo khung 2C nối đơn, gắn nhóm –COOH ở C1 (1 nối đôi C=O và 1 nối đơn C–OH).',
      'Gắn nguyên tử N (tự điền thành –NH₂) vào C2.'
    ],
    coreExplanation: 'Glycine là α-amino acid đơn giản nhất chứa đồng thời nhóm base (–NH₂) và nhóm acid (–COOH) nên có tính lưỡng tính và tồn tại dạng ion lưỡng cực (H₃N⁺–CH₂–COO⁻).',
    sample: () => ({
      nodes: [
        { id: 'n1', el: 'N', x: 110, y: 185 }, { id: 'c2', el: 'C', x: 215, y: 185 },
        { id: 'c1', el: 'C', x: 320, y: 185 }, { id: 'o1', el: 'O', x: 320, y: 95 },
        { id: 'o2', el: 'O', x: 425, y: 185 },
      ],
      edges: [
        { id: 'e1', from: 'n1', to: 'c2', type: 'single' }, { id: 'e2', from: 'c2', to: 'c1', type: 'single' },
        { id: 'e3', from: 'c1', to: 'o1', type: 'double' }, { id: 'e4', from: 'c1', to: 'o2', type: 'single' },
      ],
    }),
  },
  {
    id: 'iso_12_ala', gameId: 'isomer', grade: 12, chapterId: 'k12_c3', lesson: 'k12_b9',
    title: 'Alanine (Ala · C₃H₇O₂N)', substanceName: 'alanine', exactMatch: true,
    formula: 'Ala (C₃H₇O₂N)', target: 1, C: 3, H: 7, O: 2, N: 1, acyclic: true, requireGroup: 'alpha-amino-acid',
    desc: 'Vẽ CTCT α-amino acid Alanine: CH₃–CH(NH₂)–COOH (2-aminopropanoic acid).',
    stepByStepHint: [
      'Vẽ mạch 3C (C3–C2–C1), gắn nhóm –COOH (C=O và C–OH) tại C1.',
      'Gắn N (–NH₂) vào vị trí α (C2, ngay cạnh nhóm –COOH).'
    ],
    coreExplanation: 'Alanine là α-amino acid thiên nhiên (M = 89) có nhóm –NH₂ gắn ở vị trí Cα (C2); số nhóm –NH₂ bằng số nhóm –COOH nên dung dịch gần như trung tính (không đổi màu quỳ).',
    sample: () => ({
      nodes: [
        { id: 'c3', el: 'C', x: 100, y: 195 }, { id: 'c2', el: 'C', x: 205, y: 195 },
        { id: 'n1', el: 'N', x: 205, y: 105 }, { id: 'c1', el: 'C', x: 315, y: 195 },
        { id: 'o1', el: 'O', x: 315, y: 105 }, { id: 'o2', el: 'O', x: 420, y: 195 },
      ],
      edges: [
        { id: 'e1', from: 'c3', to: 'c2', type: 'single' }, { id: 'e2', from: 'c2', to: 'n1', type: 'single' },
        { id: 'e3', from: 'c2', to: 'c1', type: 'single' }, { id: 'e4', from: 'c1', to: 'o1', type: 'double' },
        { id: 'e5', from: 'c1', to: 'o2', type: 'single' },
      ],
    }),
  },
  {
    id: 'iso_12_val', gameId: 'isomer', grade: 12, chapterId: 'k12_c3', lesson: 'k12_b9',
    title: 'Valine (Val · C₅H₁₁O₂N)', substanceName: 'valine', exactMatch: true,
    formula: 'Val (C₅H₁₁O₂N)', target: 1, C: 5, H: 11, O: 2, N: 1, acyclic: true, requireGroup: 'alpha-amino-acid',
    desc: 'Vẽ CTCT α-amino acid mạch nhánh Valine: (CH₃)₂CH–CH(NH₂)–COOH (M = 117).',
    stepByStepHint: [
      'Dựng mạch chính 4C (C4–C3–C2–C1) và gắn thêm nhánh –CH₃ ở C3 để tạo gốc isopropyl (CH₃)₂CH–.',
      'Gắn nhóm –COOH ở C1 và nhóm –NH₂ ở vị trí α (C2).'
    ],
    coreExplanation: 'Valine (2-amino-3-methylbutanoic acid, M = 117) là α-amino acid thiết yếu có mạch nhánh hydrocarbon, dung dịch không làm đổi màu quỳ tím (1 –NH₂, 1 –COOH).',
    sample: () => ({
      nodes: [
        { id: 'c4', el: 'C', x: 80, y: 145 }, { id: 'c5', el: 'C', x: 80, y: 245 },
        { id: 'c3', el: 'C', x: 165, y: 195 }, { id: 'c2', el: 'C', x: 255, y: 195 },
        { id: 'n1', el: 'N', x: 255, y: 105 }, { id: 'c1', el: 'C', x: 350, y: 195 },
        { id: 'o1', el: 'O', x: 350, y: 105 }, { id: 'o2', el: 'O', x: 445, y: 195 },
      ],
      edges: [
        { id: 'e1', from: 'c4', to: 'c3', type: 'single' }, { id: 'e2', from: 'c5', to: 'c3', type: 'single' },
        { id: 'e3', from: 'c3', to: 'c2', type: 'single' }, { id: 'e4', from: 'c2', to: 'n1', type: 'single' },
        { id: 'e5', from: 'c2', to: 'c1', type: 'single' }, { id: 'e6', from: 'c1', to: 'o1', type: 'double' },
        { id: 'e7', from: 'c1', to: 'o2', type: 'single' },
      ],
    }),
  },
  {
    id: 'iso_12_lys', gameId: 'isomer', grade: 12, chapterId: 'k12_c3', lesson: 'k12_b9',
    title: 'Lysine (Lys · C₆H₁₄O₂N₂)', substanceName: 'lysine', exactMatch: true,
    formula: 'Lys (C₆H₁₄O₂N₂)', target: 1, C: 6, H: 14, O: 2, N: 2, acyclic: true, requireGroup: 'alpha-amino-acid',
    desc: 'Vẽ CTCT Lysine: H₂N–(CH₂)₄–CH(NH₂)–COOH (2,6-diaminohexanoic acid, M = 146).',
    stepByStepHint: [
      'Dựng mạch thẳng 6C (C6–C5–C4–C3–C2–C1), gắn nhóm –COOH tại C1.',
      'Gắn 2 nhóm –NH₂ tại vị trí C2 (α) và đầu mạch C6 (ε).'
    ],
    coreExplanation: 'Lysine chứa 2 nhóm base –NH₂ và chỉ 1 nhóm acid –COOH nên dung dịch có tính base yếu (pH > 7, làm quỳ tím hóa xanh) và di chuyển về cực âm trong điện trường ở pH = 6.',
    sample: () => ({
      nodes: [
        { id: 'n2', el: 'N', x: 55, y: 205 }, { id: 'c6', el: 'C', x: 120, y: 205 },
        { id: 'c5', el: 'C', x: 185, y: 205 }, { id: 'c4', el: 'C', x: 250, y: 205 },
        { id: 'c3', el: 'C', x: 315, y: 205 }, { id: 'c2', el: 'C', x: 380, y: 205 },
        { id: 'n1', el: 'N', x: 380, y: 120 }, { id: 'c1', el: 'C', x: 450, y: 205 },
        { id: 'o1', el: 'O', x: 450, y: 120 }, { id: 'o2', el: 'O', x: 515, y: 205 },
      ],
      edges: [
        { id: 'e1', from: 'n2', to: 'c6', type: 'single' }, { id: 'e2', from: 'c6', to: 'c5', type: 'single' },
        { id: 'e3', from: 'c5', to: 'c4', type: 'single' }, { id: 'e4', from: 'c4', to: 'c3', type: 'single' },
        { id: 'e5', from: 'c3', to: 'c2', type: 'single' }, { id: 'e6', from: 'c2', to: 'n1', type: 'single' },
        { id: 'e7', from: 'c2', to: 'c1', type: 'single' }, { id: 'e8', from: 'c1', to: 'o1', type: 'double' },
        { id: 'e9', from: 'c1', to: 'o2', type: 'single' },
      ],
    }),
  },
  {
    id: 'iso_12_glu', gameId: 'isomer', grade: 12, chapterId: 'k12_c3', lesson: 'k12_b9',
    title: 'Glutamic acid (Glu · C₅H₉O₄N)', substanceName: 'glutamic acid', exactMatch: true,
    formula: 'Glu (C₅H₉O₄N)', target: 1, C: 5, H: 9, O: 4, N: 1, acyclic: true, requireGroup: 'alpha-amino-acid',
    desc: 'Vẽ CTCT Glutamic acid: HOOC–(CH₂)₂–CH(NH₂)–COOH (2-aminopentanedioic acid, M = 147).',
    stepByStepHint: [
      'Dựng mạch thẳng 5C (C5–C4–C3–C2–C1) và gắn 2 nhóm –COOH ở hai đầu mạch (C1 và C5).',
      'Gắn 1 nhóm –NH₂ vào vị trí C2 (ngay cạnh nhóm –COOH đầu C1).'
    ],
    coreExplanation: 'Glutamic acid có 2 nhóm –COOH và 1 nhóm –NH₂ nên dung dịch làm quỳ tím hóa đỏ (pH < 7); muối monosodium của nó chính là bột ngọt (mì chính).',
    sample: () => ({
      nodes: [
        { id: 'o4', el: 'O', x: 55, y: 205 }, { id: 'c5', el: 'C', x: 125, y: 205 }, { id: 'o3', el: 'O', x: 125, y: 120 },
        { id: 'c4', el: 'C', x: 195, y: 205 }, { id: 'c3', el: 'C', x: 265, y: 205 },
        { id: 'c2', el: 'C', x: 335, y: 205 }, { id: 'n1', el: 'N', x: 335, y: 120 },
        { id: 'c1', el: 'C', x: 410, y: 205 }, { id: 'o1', el: 'O', x: 410, y: 120 }, { id: 'o2', el: 'O', x: 485, y: 205 },
      ],
      edges: [
        { id: 'e1', from: 'o4', to: 'c5', type: 'single' }, { id: 'e2', from: 'c5', to: 'o3', type: 'double' },
        { id: 'e3', from: 'c5', to: 'c4', type: 'single' }, { id: 'e4', from: 'c4', to: 'c3', type: 'single' },
        { id: 'e5', from: 'c3', to: 'c2', type: 'single' }, { id: 'e6', from: 'c2', to: 'n1', type: 'single' },
        { id: 'e7', from: 'c2', to: 'c1', type: 'single' }, { id: 'e8', from: 'c1', to: 'o1', type: 'double' },
        { id: 'e9', from: 'c1', to: 'o2', type: 'single' },
      ],
    }),
  },
  {
    id: 'iso_12_gly_gly', gameId: 'isomer', grade: 12, chapterId: 'k12_c3', lesson: 'k12_b9',
    title: 'Dipeptide Gly–Gly (C₄H₈O₃N₂)', substanceName: 'Gly-Gly (dipeptide)', exactMatch: true,
    formula: 'Gly–Gly (C₄H₈O₃N₂)', target: 1, C: 4, H: 8, O: 3, N: 2, acyclic: true, requireGroup: 'dipeptide',
    desc: 'Vẽ CTCT dipeptide Gly–Gly: H₂N–CH₂–C(=O)–NH–CH₂–COOH (chứa 1 liên kết peptide –CO–NH–).',
    stepByStepHint: [
      'Nối khung mạch chính liên tiếp: N – C – C – N – C – C – O (đầu N bên trái, đầu C bên phải).',
      'Gắn nối đôi =O vào C2 (tạo liên kết peptide –CO–NH–) và vào C4 (tạo nhóm –COOH).'
    ],
    coreExplanation: 'Dipeptide tạo thành khi 2 phân tử α-amino acid ngưng tụ tách 1 H₂O sinh ra đúng 1 liên kết peptide –CO–NH– (nên chưa có phản ứng màu Biuret).' ,
    sample: () => ({
      nodes: [
        { id: 'n1', el: 'N', x: 65, y: 200 }, { id: 'c1', el: 'C', x: 135, y: 200 },
        { id: 'c2', el: 'C', x: 205, y: 200 }, { id: 'o1', el: 'O', x: 205, y: 115 },
        { id: 'n2', el: 'N', x: 275, y: 200 }, { id: 'c3', el: 'C', x: 345, y: 200 },
        { id: 'c4', el: 'C', x: 415, y: 200 }, { id: 'o2', el: 'O', x: 415, y: 115 },
        { id: 'o3', el: 'O', x: 485, y: 200 },
      ],
      edges: [
        { id: 'e1', from: 'n1', to: 'c1', type: 'single' }, { id: 'e2', from: 'c1', to: 'c2', type: 'single' },
        { id: 'e3', from: 'c2', to: 'o1', type: 'double' }, { id: 'e4', from: 'c2', to: 'n2', type: 'single' },
        { id: 'e5', from: 'n2', to: 'c3', type: 'single' }, { id: 'e6', from: 'c3', to: 'c4', type: 'single' },
        { id: 'e7', from: 'c4', to: 'o2', type: 'double' }, { id: 'e8', from: 'c4', to: 'o3', type: 'single' },
      ],
    }),
  },
  {
    id: 'iso_12_gly_gly_gly', gameId: 'isomer', grade: 12, chapterId: 'k12_c3', lesson: 'k12_b9',
    title: 'Tripeptide Gly–Gly–Gly (C₆H₁₁O₄N₃)', substanceName: 'Gly-Gly-Gly (tripeptide)', exactMatch: true,
    formula: 'Gly–Gly–Gly (C₆H₁₁O₄N₃)', target: 1, C: 6, H: 11, O: 4, N: 3, acyclic: true, requireGroup: 'tripeptide',
    desc: 'Vẽ CTCT tripeptide Gly–Gly–Gly: H₂N–CH₂–CO–NH–CH₂–CO–NH–CH₂–COOH (2 liên kết peptide).',
    stepByStepHint: [
      'Nối chuỗi khung gồm 3 đơn vị Gly: N–C–C(=O)–N–C–C(=O)–N–C–C(=O)–O.',
      'Kiểm tra đủ 2 liên kết peptide –CO–NH– (điều kiện tối thiểu để cho phản ứng màu tím Biuret).'
    ],
    coreExplanation: 'Tripeptide chứa 3 gốc α-amino acid nối với nhau bởi 2 liên kết peptide –CO–NH–; nhờ có ≥ 2 liên kết peptide nên hòa tan Cu(OH)₂/OH⁻ tạo phức màu tím Biuret đặc trưng.',
    sample: () => ({
      nodes: [
        { id: 'n1', el: 'N', x: 45, y: 205 }, { id: 'c1', el: 'C', x: 95, y: 205 },
        { id: 'c2', el: 'C', x: 145, y: 205 }, { id: 'o1', el: 'O', x: 145, y: 120 },
        { id: 'n2', el: 'N', x: 198, y: 205 }, { id: 'c3', el: 'C', x: 250, y: 205 },
        { id: 'c4', el: 'C', x: 302, y: 205 }, { id: 'o2', el: 'O', x: 302, y: 120 },
        { id: 'n3', el: 'N', x: 355, y: 205 }, { id: 'c5', el: 'C', x: 405, y: 205 },
        { id: 'c6', el: 'C', x: 455, y: 205 }, { id: 'o3', el: 'O', x: 455, y: 120 },
        { id: 'o4', el: 'O', x: 512, y: 205 },
      ],
      edges: [
        { id: 'e1', from: 'n1', to: 'c1', type: 'single' }, { id: 'e2', from: 'c1', to: 'c2', type: 'single' }, { id: 'e3', from: 'c2', to: 'o1', type: 'double' },
        { id: 'e4', from: 'c2', to: 'n2', type: 'single' }, { id: 'e5', from: 'n2', to: 'c3', type: 'single' }, { id: 'e6', from: 'c3', to: 'c4', type: 'single' }, { id: 'e7', from: 'c4', to: 'o2', type: 'double' },
        { id: 'e8', from: 'c4', to: 'n3', type: 'single' }, { id: 'e9', from: 'n3', to: 'c5', type: 'single' }, { id: 'e10', from: 'c5', to: 'c6', type: 'single' }, { id: 'e11', from: 'c6', to: 'o3', type: 'double' }, { id: 'e12', from: 'c6', to: 'o4', type: 'single' },
      ],
    }),
  },
  {
    id: 'iso_12_b1_mma', gameId: 'isomer', grade: 12, chapterId: 'k12_c1', lesson: 'k12_b1',
    title: 'Methyl methacrylate (CH₂=C(CH₃)COOCH₃)', substanceName: 'Methyl methacrylate', exactMatch: true,
    formula: 'C₅H₈O₂', target: 1, C: 5, H: 8, O: 2, acyclic: true, requireGroup: 'ester',
    desc: 'Vẽ CTCT methyl methacrylate: CH₂=C(CH₃)–COO–CH₃, monomer dùng để tổng hợp thuỷ tinh hữu cơ.',
    stepByStepHint: [
      'Methacrylic acid là acrylic acid có thêm nhánh CH₃ ở carbon cạnh nhóm COOH.',
      'Thay H của nhóm COOH bằng CH₃ của methanol.',
    ],
    coreExplanation: 'Methyl methacrylate có liên kết đôi C=C ở đầu mạch nên trùng hợp được thành poly(methyl methacrylate).',
    sample: () => ({
      nodes: [
        { id: 'a0', el: 'C', x: 70, y: 239 },
        { id: 'a1', el: 'C', x: 129, y: 205 },
        { id: 'a2', el: 'C', x: 188, y: 239 },
        { id: 'a3', el: 'O', x: 247, y: 205 },
        { id: 'a4', el: 'C', x: 306, y: 239 },
        { id: 'a5', el: 'C', x: 129, y: 137 },
        { id: 'a6', el: 'O', x: 188, y: 307 },
      ],
      edges: [
        { id: 'e0', from: 'a0', to: 'a1', type: 'double' },
        { id: 'e1', from: 'a1', to: 'a2', type: 'single' },
        { id: 'e2', from: 'a2', to: 'a3', type: 'single' },
        { id: 'e3', from: 'a3', to: 'a4', type: 'single' },
        { id: 'e4', from: 'a1', to: 'a5', type: 'single' },
        { id: 'e5', from: 'a2', to: 'a6', type: 'double' },
      ],
    }),
  },
  {
    id: 'iso_12_gly_ala', gameId: 'isomer', grade: 12, chapterId: 'k12_c3', lesson: 'k12_b9',
    title: 'Dipeptide Gly–Ala (C₅H₁₀O₃N₂)', substanceName: 'Gly-Ala (dipeptide)', exactMatch: true,
    formula: 'Gly–Ala (C₅H₁₀O₃N₂)', target: 1, C: 5, H: 10, O: 3, N: 2, acyclic: true, requireGroup: 'dipeptide',
    desc: 'Vẽ CTCT dipeptide Gly–Ala: H₂N–CH₂–CO–NH–CH(CH₃)–COOH.',
    stepByStepHint: [
      'Viết từ đầu N: gốc Gly không có nhánh, gốc Ala có nhánh CH₃.',
      'Nhóm COOH của Gly nối với nhóm NH₂ của Ala tạo CO–NH.',
    ],
    coreExplanation: 'Gly–Ala và Ala–Gly là hai chất khác nhau vì thứ tự các gốc amino acid khác nhau.',
    sample: () => ({
      nodes: [
        { id: 'a0', el: 'N', x: 70, y: 239 },
        { id: 'a1', el: 'C', x: 129, y: 205 },
        { id: 'a2', el: 'C', x: 188, y: 239 },
        { id: 'a3', el: 'N', x: 247, y: 205 },
        { id: 'a4', el: 'C', x: 306, y: 239 },
        { id: 'a5', el: 'C', x: 365, y: 205 },
        { id: 'a6', el: 'O', x: 424, y: 239 },
        { id: 'a7', el: 'O', x: 188, y: 307 },
        { id: 'a8', el: 'C', x: 306, y: 307 },
        { id: 'a9', el: 'O', x: 365, y: 137 },
      ],
      edges: [
        { id: 'e0', from: 'a0', to: 'a1', type: 'single' },
        { id: 'e1', from: 'a1', to: 'a2', type: 'single' },
        { id: 'e2', from: 'a2', to: 'a3', type: 'single' },
        { id: 'e3', from: 'a3', to: 'a4', type: 'single' },
        { id: 'e4', from: 'a4', to: 'a5', type: 'single' },
        { id: 'e5', from: 'a5', to: 'a6', type: 'single' },
        { id: 'e6', from: 'a2', to: 'a7', type: 'double' },
        { id: 'e7', from: 'a4', to: 'a8', type: 'single' },
        { id: 'e8', from: 'a5', to: 'a9', type: 'double' },
      ],
    }),
  },
  {
    id: 'iso_12_gly_ala_gly', gameId: 'isomer', grade: 12, chapterId: 'k12_c3', lesson: 'k12_b9',
    title: 'Tripeptide Gly–Ala–Gly (C₇H₁₃O₄N₃)', substanceName: 'Gly-Ala-Gly (tripeptide)', exactMatch: true,
    formula: 'Gly–Ala–Gly (C₇H₁₃O₄N₃)', target: 1, C: 7, H: 13, O: 4, N: 3, acyclic: true, requireGroup: 'tripeptide',
    desc: 'Vẽ CTCT tripeptide Gly–Ala–Gly: H₂N–CH₂–CO–NH–CH(CH₃)–CO–NH–CH₂–COOH.',
    stepByStepHint: [
      'Mạch lặp lại N–C–C(=O) ba lần.',
      'Chỉ gốc ở giữa có nhánh CH₃.',
    ],
    coreExplanation: 'Tripeptide có hai liên kết peptide nên có phản ứng màu biuret.',
    sample: () => ({
      nodes: [
        { id: 'a0', el: 'N', x: 40, y: 235 },
        { id: 'a1', el: 'C', x: 92, y: 205 },
        { id: 'a2', el: 'C', x: 144, y: 235 },
        { id: 'a3', el: 'N', x: 196, y: 205 },
        { id: 'a4', el: 'C', x: 248, y: 235 },
        { id: 'a5', el: 'C', x: 300, y: 205 },
        { id: 'a6', el: 'N', x: 352, y: 235 },
        { id: 'a7', el: 'C', x: 404, y: 205 },
        { id: 'a8', el: 'C', x: 456, y: 235 },
        { id: 'a9', el: 'O', x: 508, y: 205 },
        { id: 'a10', el: 'O', x: 144, y: 295 },
        { id: 'a11', el: 'C', x: 248, y: 295 },
        { id: 'a12', el: 'O', x: 300, y: 145 },
        { id: 'a13', el: 'O', x: 456, y: 295 },
      ],
      edges: [
        { id: 'e0', from: 'a0', to: 'a1', type: 'single' },
        { id: 'e1', from: 'a1', to: 'a2', type: 'single' },
        { id: 'e2', from: 'a2', to: 'a3', type: 'single' },
        { id: 'e3', from: 'a3', to: 'a4', type: 'single' },
        { id: 'e4', from: 'a4', to: 'a5', type: 'single' },
        { id: 'e5', from: 'a5', to: 'a6', type: 'single' },
        { id: 'e6', from: 'a6', to: 'a7', type: 'single' },
        { id: 'e7', from: 'a7', to: 'a8', type: 'single' },
        { id: 'e8', from: 'a8', to: 'a9', type: 'single' },
        { id: 'e9', from: 'a2', to: 'a10', type: 'double' },
        { id: 'e10', from: 'a4', to: 'a11', type: 'single' },
        { id: 'e11', from: 'a5', to: 'a12', type: 'double' },
        { id: 'e12', from: 'a8', to: 'a13', type: 'double' },
      ],
    }),
  },
  // Nomenclature (15 chất lớp 12 — Ester, Amine gốc-chức & thay thế, Amino acid, Polymer PE/PVC/Nylon-6,6/PPF)
  {
    id: 'nom_12_1', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c3', title: 'CH₃CH₂NH₂ (Ethanamine)',
    answer: 'ethanamine', chips: ['methan', 'ethan', 'propan', 'amine', 'amide'],
    nodes: [{ id: 1, l: 'CH₃', x: 140, y: 100, m: true, c: '2' }, { id: 2, l: 'CH₂', x: 250, y: 100, m: true, c: '1' }, { id: 3, l: 'NH₂', x: 360, y: 100, m: false }],
    bonds: [[1, 2, 1], [2, 3, 1]],
    stepByStepHint: [
      'Tên thay thế amine bậc I = tên alkane (bỏ -e) + amine.',
      'Mạch 2C là ethane → ethanamine (tên gốc–chức: ethylamine).'
    ],
    coreExplanation: 'Nhóm –C₂H₅ đẩy electron về phía nguyên tử N làm tăng mật độ e của cặp e tự do trên N, nên ethanamine có tính base mạnh hơn NH₃.'
  },
  {
    id: 'nom_12_2', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c3', title: 'Glycine (2-aminoethanoic acid)',
    answer: '2-aminoethanoic acid', chips: ['2-', 'amino', 'ethan', 'propan', 'oic ', 'acid'],
    nodes: [{ id: 1, l: 'NH₂', x: 95, y: 105, m: false }, { id: 2, l: 'CH₂', x: 205, y: 105, m: true, c: '2' }, { id: 3, l: 'COOH', x: 325, y: 105, m: true, c: '1' }],
    bonds: [[1, 2, 1], [2, 3, 1]],
    stepByStepHint: [
      'Nhóm –COOH được ưu tiên đánh số 1 → mạch 2C (ethanoic acid).',
      'Nhóm thế –NH₂ ở C2 đọc là "2-amino".'
    ],
    coreExplanation: 'Trong danh pháp thay thế amino acid, nhóm –COOH luôn là nhóm chức chính (đuôi -oic acid), còn nhóm –NH₂ được gọi như tiền tố "amino-".'
  },
  {
    id: 'nom_12_3', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c1', title: 'HCOOCH₃ (Methyl methanoate)',
    answer: 'methyl methanoate', chips: ['methyl ', 'ethyl ', 'methan', 'ethan', 'oate'],
    nodes: [{ id: 1, l: 'H', x: 95, y: 115, m: false }, { id: 2, l: 'C', x: 185, y: 115, m: true, c: '1' }, { id: 3, l: 'O', x: 185, y: 45, m: false }, { id: 4, l: 'O', x: 280, y: 115, m: false }, { id: 5, l: 'CH₃', x: 380, y: 115, m: false }],
    bonds: [[1, 2, 1], [2, 3, 2], [2, 4, 1], [4, 5, 1]],
    stepByStepHint: [
      'Gọi gốc hydrocarbon gắn O (–CH₃) trước: "methyl".',
      'Gốc acid HCOO– có 1C là "methanoate" → methyl methanoate (tên thường: methyl formate).'
    ],
    coreExplanation: 'Methyl methanoate (C₂H₄O₂) là ester đơn giản nhất, có nhiệt độ sôi rất thấp (32 °C) do không tạo được liên kết hydrogen liên phân tử.'
  },
  {
    id: 'nom_12_4', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c1', title: 'CH₃CH₂COOCH₃ (Methyl propanoate)',
    answer: 'methyl propanoate', chips: ['methyl ', 'ethyl ', 'propan', 'ethan', 'oate'],
    nodes: [{ id: 1, l: 'CH₃', x: 65, y: 115, m: true, c: '3' }, { id: 2, l: 'CH₂', x: 155, y: 115, m: true, c: '2' }, { id: 3, l: 'C', x: 245, y: 115, m: true, c: '1' }, { id: 4, l: 'O', x: 245, y: 45, m: false }, { id: 5, l: 'O', x: 340, y: 115, m: false }, { id: 6, l: 'CH₃', x: 435, y: 115, m: false }],
    bonds: [[1, 2, 1], [2, 3, 1], [3, 4, 2], [3, 5, 1], [5, 6, 1]],
    stepByStepHint: [
      'Phần alcohol gắn O là –CH₃ (methyl).',
      'Phần acid CH₃CH₂COO– gồm 3C đọc là "propanoate" → methyl propanoate.'
    ],
    coreExplanation: 'Tránh nhầm giữa methyl propanoate (C₂H₅COOCH₃) và propyl methanoate (HCOOC₃H₇): luôn đọc gốc gắn trực tiếp với nguyên tử O cầu nối trước.'
  },
  {
    id: 'nom_12_5', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c1', title: 'CH₂=CH–COOCH₃ (Methyl propenoate)',
    answer: 'methyl propenoate', chips: ['methyl ', 'vinyl ', 'propen', 'ethan', 'oate'],
    nodes: [{ id: 1, l: 'CH₂', x: 65, y: 115, m: true, c: '3' }, { id: 2, l: 'CH', x: 155, y: 115, m: true, c: '2' }, { id: 3, l: 'C', x: 245, y: 115, m: true, c: '1' }, { id: 4, l: 'O', x: 245, y: 45, m: false }, { id: 5, l: 'O', x: 340, y: 115, m: false }, { id: 6, l: 'CH₃', x: 435, y: 115, m: false }],
    bonds: [[1, 2, 2], [2, 3, 1], [3, 4, 2], [3, 5, 1], [5, 6, 1]],
    stepByStepHint: [
      'Gốc alcohol là –CH₃ (methyl).',
      'Gốc acid không no 3C có nối đôi C=C là "propenoate" (tên thường: methyl acrylate).'
    ],
    coreExplanation: 'Nhờ chứa liên kết đôi C=C ở gốc acid, methyl propenoate (và methyl methacrylate) tham gia phản ứng trùng hợp tạo polymer trong suốt (thủy tinh hữu cơ PMMA).'
  },
  {
    id: 'nom_12_6', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c3', title: 'CH₃–NH–CH₃ (Amine bậc II · Tên thay thế)',
    answer: 'N-methylmethanamine', chips: ['N-', 'methyl', 'methan', 'ethan', 'amine'],
    nodes: [{ id: 1, l: 'CH₃', x: 135, y: 100, m: false }, { id: 2, l: 'NH', x: 255, y: 100, m: false }, { id: 3, l: 'CH₃', x: 375, y: 100, m: true, c: '1' }],
    bonds: [[1, 2, 1], [2, 3, 1]],
    stepByStepHint: [
      'Chọn 1 mạch dài nhất gắn N làm mạch chính (1C: methanamine).',
      'Gốc –CH₃ còn lại gắn trực tiếp vào N được chỉ vị trí bằng "N-" → N-methylmethanamine.'
    ],
    coreExplanation: 'Theo quy tắc IUPAC cho amine bậc II và III, nhóm thế gắn trên nguyên tử N được ký hiệu chỉ vị trí bằng chữ cái in nghiêng/hoa N- trước tên nhánh.'
  },
  {
    id: 'nom_12_7', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c3', title: '(CH₃)₃N (Amine bậc III · Tên gốc–chức)',
    answer: 'trimethylamine', chips: ['di', 'tri', 'methyl', 'ethyl', 'amine'],
    nodes: [{ id: 1, l: 'CH₃', x: 140, y: 115, m: false }, { id: 2, l: 'N', x: 255, y: 115, m: false }, { id: 3, l: 'CH₃', x: 370, y: 115, m: false }, { id: 4, l: 'CH₃', x: 255, y: 42, m: false }],
    bonds: [[1, 2, 1], [2, 3, 1], [2, 4, 1]],
    stepByStepHint: [
      'Tên gốc–chức: ghép tên các gốc hydrocarbon gắn với N + đuôi "amine".',
      'Có 3 gốc –CH₃ giống nhau → trimethylamine (khí có mùi tanh đặc trưng của cá).'
    ],
    coreExplanation: 'Trimethylamine là amine bậc III ở thể khí ở điều kiện thường (cùng với methylamine, dimethylamine, ethylamine), tạo nên mùi tanh đặc trưng của cá biển.'
  },
  {
    id: 'nom_12_8', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c3', title: 'C₆H₅–NH₂ (Aniline · Tên thay thế)',
    answer: 'benzenamine', chips: ['benzen', 'phenyl', 'methan', 'amine', 'amide'],
    nodes: [{ id: 1, l: 'C₆H₅', x: 185, y: 100, m: true, c: '1' }, { id: 2, l: 'NH₂', x: 325, y: 100, m: false }],
    bonds: [[1, 2, 1]],
    stepByStepHint: [
      'Tên thay thế của arylamine: tên hydrocarbon thơm (benzene, bỏ -e) + amine.',
      'Ghép thành "benzenamine" (tên gốc–chức: phenylamine; tên thường: aniline).'
    ],
    coreExplanation: 'Do cặp electron tự do của N liên hợp vào vòng benzene nên mật độ electron trên N giảm mạnh, khiến benzenamine có tính base rất yếu (không làm đổi màu quỳ tím).'
  },
  {
    id: 'nom_12_9', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c3', title: 'CH₃–CH(NH₂)–CH₃ (Propan-2-amine)',
    answer: 'propan-2-amine', chips: ['propan', 'butan', '-1-', '-2-', 'amine'],
    nodes: [{ id: 1, l: 'CH₃', x: 135, y: 115, m: true, c: '1' }, { id: 2, l: 'CH', x: 255, y: 115, m: true, c: '2' }, { id: 3, l: 'CH₃', x: 375, y: 115, m: true, c: '3' }, { id: 4, l: 'NH₂', x: 255, y: 42, m: false }],
    bonds: [[1, 2, 1], [2, 3, 1], [2, 4, 1]],
    stepByStepHint: [
      'Mạch chính 3C (propan-), nhóm –NH₂ gắn ở nguyên tử C số 2.',
      'Chú ý: đây vẫn là amine BẬC I (vì N chỉ gắn 1 nguyên tử C), tên thay thế là propan-2-amine.'
    ],
    coreExplanation: 'Học sinh rất hay nhầm bậc amine với bậc carbon: propan-2-amine có nhóm –NH₂ gắn vào C bậc II nhưng bản thân nó là AMINE BẬC I.'
  },
  {
    id: 'nom_12_10', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c3', title: 'Alanine (2-aminopropanoic acid)',
    answer: '2-aminopropanoic acid', chips: ['2-', '3-', 'amino', 'propan', 'oic ', 'acid'],
    nodes: [{ id: 1, l: 'CH₃', x: 115, y: 115, m: true, c: '3' }, { id: 2, l: 'CH', x: 230, y: 115, m: true, c: '2' }, { id: 3, l: 'COOH', x: 360, y: 115, m: true, c: '1' }, { id: 4, l: 'NH₂', x: 230, y: 42, m: false }],
    bonds: [[1, 2, 1], [2, 3, 1], [2, 4, 1]],
    stepByStepHint: [
      'Đánh số 1 từ nguyên tử C của nhóm –COOH → mạch chính 3C (propanoic acid).',
      'Nhóm –NH₂ gắn ở vị trí số 2 (Cα) → 2-aminopropanoic acid.'
    ],
    coreExplanation: 'Tên bán hệ thống của Alanine là α-aminopropionic acid, còn tên thay thế chuẩn IUPAC tiếng Anh GDPT 2018 là 2-aminopropanoic acid.'
  },
  {
    id: 'nom_12_11', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c3', title: 'Glutamic acid (2-aminopentanedioic acid)',
    answer: '2-aminopentanedioic acid', chips: ['2-', 'amino', 'pentane', 'di', 'oic ', 'acid'],
    nodes: [{ id: 1, l: 'HOOC', x: 65, y: 115, m: true, c: '5' }, { id: 2, l: 'CH₂', x: 160, y: 115, m: true, c: '4' }, { id: 3, l: 'CH₂', x: 255, y: 115, m: true, c: '3' }, { id: 4, l: 'CH', x: 345, y: 115, m: true, c: '2' }, { id: 5, l: 'COOH', x: 440, y: 115, m: true, c: '1' }, { id: 6, l: 'NH₂', x: 345, y: 42, m: false }],
    bonds: [[1, 2, 1], [2, 3, 1], [3, 4, 1], [4, 5, 1], [4, 6, 1]],
    stepByStepHint: [
      'Mạch chính 5C chứa 2 nhóm –COOH (pentanedioic acid – giữ nguyên chữ "e" trước "dioic").',
      'Đánh số từ đầu gần –NH₂ hơn → vị trí C2 → 2-aminopentanedioic acid.'
    ],
    coreExplanation: 'Với dicarboxylic acid (đuôi -dioic acid), tên alkane mạch chính giữ nguyên chữ "e" ở cuối (pentane + dioic acid).'
  },
  {
    id: 'nom_12_12', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c4', title: '(–CH₂–CH₂–)ₙ (PE · Polymer trùng hợp)',
    answer: 'polyethylene', chips: ['poly', 'ethylene', 'propylene', 'styrene'],
    nodes: [{ id: 1, l: '(–CH₂', x: 185, y: 100, m: true, c: '1' }, { id: 2, l: 'CH₂–)ₙ', x: 325, y: 100, m: true, c: '2' }],
    bonds: [[1, 2, 1]],
    stepByStepHint: [
      'Monomer tạo polymer là ethylene (CH₂=CH₂) trùng hợp mở nối đôi.',
      'Tên polymer = poly + tên monomer (1 từ không cần ngoặc) → polyethylene.'
    ],
    coreExplanation: 'Polyethylene (PE) là chất dẻo nhiệt dẻo mềm dẻo, cách điện tốt, không thấm nước, dùng sản xuất màng bọc thực phẩm, túi nilon và ống dẫn nước.'
  },
  {
    id: 'nom_12_13', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c4', title: '(–CH₂–CHCl–)ₙ (PVC · Polymer trùng hợp)',
    answer: 'poly(vinyl chloride)', chips: ['poly', '(vinyl ', 'chloride)', 'ethylene', 'styrene'],
    nodes: [{ id: 1, l: '(–CH₂', x: 180, y: 115, m: true, c: '1' }, { id: 2, l: 'CH–)ₙ', x: 310, y: 115, m: true, c: '2' }, { id: 3, l: 'Cl', x: 310, y: 42, m: false }],
    bonds: [[1, 2, 1], [2, 3, 1]],
    stepByStepHint: [
      'Monomer là vinyl chloride (CH₂=CHCl) gồm 2 từ nên đặt trong ngoặc đơn.',
      'Ghép tiền tố "poly" → poly(vinyl chloride) (viết tắt PVC).'
    ],
    coreExplanation: 'Theo quy ước IUPAC, khi tên monomer gồm từ 2 từ trở lên phải đặt trong dấu ngoặc đơn sau tiền tố poly-; PVC cứng, bền cơ học dùng làm ống dẫn nước và vỏ dây điện.'
  },
  {
    id: 'nom_12_14', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c4', title: 'Tơ Nylon-6,6 (Polymer trùng ngưng)',
    answer: 'nylon-6,6', chips: ['nylon', '-6,6', '-6', 'poly', 'ethylene'],
    nodes: [{ id: 1, l: '(–NH', x: 65, y: 100, m: true }, { id: 2, l: '[CH₂]₆', x: 155, y: 100, m: true, c: '6' }, { id: 3, l: 'NH–CO', x: 255, y: 100, m: true }, { id: 4, l: '[CH₂]₄', x: 355, y: 100, m: true, c: '6' }, { id: 5, l: 'CO–)ₙ', x: 445, y: 100, m: true }],
    bonds: [[1, 2, 1], [2, 3, 1], [3, 4, 1], [4, 5, 1]],
    stepByStepHint: [
      'Đồng trùng ngưng hexamethylenediamine (6C) và adipic acid (6C) tách nước.',
      'Con số "6,6" biểu thị số nguyên tử C của hai monomer → nylon-6,6.'
    ],
    coreExplanation: 'Tơ nylon-6,6 thuộc nhóm tơ polyamide (chứa liên kết –CO–NH–) dai, bền, ít thấm nước nhưng kém bền trong môi trường acid hoặc kiềm mạnh do dễ bị thủy phân.'
  },
  {
    id: 'nom_12_15', gameId: 'nomenclature', grade: 12, chapterId: 'k12_c4', title: 'Nhựa PPF (Polymer trùng ngưng)',
    answer: 'poly(phenol-formaldehyde)', chips: ['poly', '(phenol-', 'formaldehyde)', 'vinyl ', 'chloride)'],
    nodes: [{ id: 1, l: 'Phenol', x: 130, y: 100, m: true }, { id: 2, l: '–CH₂–', x: 255, y: 100, m: true }, { id: 3, l: 'Vòng C₆H₃OH', x: 385, y: 100, m: true }],
    bonds: [[1, 2, 1], [2, 3, 1]],
    stepByStepHint: [
      'Trùng ngưng phenol (C₆H₅OH) với formaldehyde (HCHO) tách phân tử H₂O.',
      'Tên đầy đủ của nhựa PPF là poly(phenol-formaldehyde).'
    ],
    coreExplanation: 'Nhựa poly(phenol-formaldehyde) (PPF) là polymer nhiệt rắn có cấu trúc mạng không gian rất cứng, cách điện và chịu nhiệt cao (dùng làm vỏ ổ cắm, tay cầm nồi).'
  },
  // Bingo (1 bộ lớp 12)
  {
    id: 'bng_12_1', gameId: 'bingo', grade: 12, chapterId: 'k12_c2', title: 'Bộ Bingo Hóa 12 (16 ô)',
    stepByStepHint: [
      'Phân biệt nhanh phản ứng tráng bạc (Glucose vs Saccharose) và màu Biuret (peptide).',
      'Nhớ cực Anode/Cathode pin Galvani và phương pháp điều chế kim loại.'
    ],
    coreExplanation: 'Bao phủ toàn bộ trọng tâm thi TN THPT Hóa 12 (KNTT): Ester, Carbohydrate, Hợp chất chứa N, Polymer, Pin điện hóa và Đại cương kim loại.',
    cards: [
      { c: 'Ester', q: 'Hợp chất tạo mùi thơm hoa quả (RCOOR\').' }, { c: 'Xà phòng hóa', q: 'Thủy phân ester trong môi trường kiềm (một chiều).' },
      { c: 'Glucose', q: 'Đường nho (C₆H₁₂O₆), có phản ứng tráng bạc.' }, { c: 'Saccharose', q: 'Đường mía (C₁₂H₂₂O₁₁), không tráng bạc.' },
      { c: 'Tinh bột', q: 'Polysaccharide tạo màu xanh tím với I₂.' }, { c: 'Cellulose', q: 'Thành phần chính của bông, gỗ, giấy.' },
      { c: 'Aniline', q: 'C₆H₅NH₂, tạo kết tủa trắng với nước Br₂.' }, { c: 'Glycine', q: 'Amino acid nhỏ nhất (2-aminoethanoic acid).' },
      { c: 'Biuret', q: 'Phản ứng tạo màu tím của peptide (≥ 2 liên kết peptide) với Cu(OH)₂.' }, { c: 'PE', q: 'Polymer nhiệt dẻo trùng hợp từ ethylene.' },
      { c: 'Nylon-6,6', q: 'Tơ polyamide tổng hợp bằng phản ứng trùng ngưng.' }, { c: 'Pin Galvani', q: 'Thiết bị chuyển hóa hóa năng thành điện năng.' },
      { c: 'Anode (-)', q: 'Điện cực xảy ra quá trình oxi hóa trong pin Galvani.' }, { c: 'Ag', q: 'Kim loại dẫn điện tốt nhất.' },
      { c: 'Al', q: 'Kim loại điều chế bằng điện phân nóng chảy Al₂O₃.' }, { c: 'Nước cứng', q: 'Nước chứa nhiều ion Ca²⁺ và Mg²⁺.' },
    ],
  },
  // Drill (30 câu tốc độ & Đúng/Sai chuẩn đề thi TN THPT mới — phủ kín 8 chương Hóa 12 KNTT)
  {
    id: 'drl_12_1', hidden: true, gameId: 'drill', grade: 12, chapterId: 'k12_c5', title: 'Tính E°pin Zn–Cu',
    topic: 'Pin điện hóa (Galvani)',
    q: 'Cho E°(Zn²⁺/Zn) = -0,76 V và E°(Cu²⁺/Cu) = +0,34 V. Sức điện động chuẩn E°pin của pin Zn–Cu bằng bao nhiêu?',
    options: ['0,42 V', '1,10 V', '-1,10 V', '0,76 V'], ans: 1,
    stepByStepHint: [
      'So sánh E°: Cu lớn hơn (+0,34 V) là cathode (+), Zn nhỏ hơn (-0,76 V) là anode (-).',
      'Tính E°pin = E°(+) - E°(-) = 0,34 - (-0,76) = 1,10 V.'
    ],
    coreExplanation: 'Sức điện động chuẩn của pin Galvani luôn dương, bằng hiệu thế điện cực chuẩn của cực dương (cathode) trừ cực âm (anode).'
  },
  {
    id: 'drl_12_2', gameId: 'drill', grade: 12, chapterId: 'k12_c5', title: 'Quá trình tại Anode (-) pin Zn–Cu',
    topic: 'Pin điện hóa (Galvani)',
    q: 'Trong pin Galvani Zn–Cu, ở điện cực âm (anode) xảy ra quá trình nào?',
    options: ['Khử ion Cu²⁺ thành Cu', 'Oxi hóa Zn thành Zn²⁺ + 2e', 'Khử ion Zn²⁺ thành Zn', 'Oxi hóa Cu thành Cu²⁺'], ans: 1,
    stepByStepHint: [
      'Nhớ quy tắc "An-Ox" (Anode luôn xảy ra quá trình Oxi hóa).',
      'Cực âm là kim loại mạnh hơn (Zn) nhường 2e tạo thành Zn²⁺.'
    ],
    coreExplanation: 'Zn có thế điện cực chuẩn âm hơn nên dễ nhường electron hơn Cu; dòng electron chạy từ cực âm (Zn) qua dây dẫn sang cực dương (Cu).'
  },
  {
    id: 'drl_12_3', gameId: 'drill', grade: 12, chapterId: 'k12_c5', title: 'Quy tắc Alpha: Cu + Fe³⁺',
    topic: 'Quy tắc Alpha (α)',
    q: 'Cho E°(Fe²⁺/Fe) = -0,44 V; E°(Cu²⁺/Cu) = +0,34 V; E°(Fe³⁺/Fe²⁺) = +0,77 V. Phản ứng nào xảy ra tự phát?',
    options: ['Cu + Fe²⁺ → Cu²⁺ + Fe', 'Cu + 2Fe³⁺ → Cu²⁺ + 2Fe²⁺', 'Fe²⁺ + Cu²⁺ → Fe³⁺ + Cu', 'Không có phản ứng nào'], ans: 1,
    stepByStepHint: [
      'Xếp các cặp theo chiều tăng dần E°: Fe²⁺/Fe < Cu²⁺/Cu < Fe³⁺/Fe²⁺.',
      'Chất oxi hóa mạnh hơn (Fe³⁺) tác dụng chất khử mạnh hơn (Cu).'
    ],
    coreExplanation: 'Theo quy tắc α, phản ứng tự phát tạo ra chất oxi hóa yếu hơn và chất khử yếu hơn; do E°(Fe³⁺/Fe²⁺) > E°(Cu²⁺/Cu) nên dung dịch FeCl₃ hòa tan được Cu.'
  },
  {
    id: 'drl_12_4', gameId: 'drill', grade: 12, chapterId: 'k12_c2', title: 'Tráng bạc Glucose & Fructose',
    topic: 'Ch. 2: Carbohydrate',
    q: 'Cặp chất nào sau đây đều có phản ứng tráng bạc với thuốc thử Tollens ([Ag(NH₃)₂]OH)?',
    options: ['Glucose và Saccharose', 'Glucose và Fructose', 'Saccharose và Tinh bột', 'Cellulose và Fructose'], ans: 1,
    stepByStepHint: [
      'Glucose có nhóm –CHO nên tham gia phản ứng tráng bạc.',
      'Fructose có nhóm C=O nhưng trong môi trường kiềm (NH₃) chuyển hóa thành glucose nên cũng tráng bạc.'
    ],
    coreExplanation: 'Nhóm –CHO dễ bị oxi hóa bởi ion [Ag(NH₃)₂]⁺ thành muối ammonium gluconate và Ag↓. Saccharose không còn nhóm –OH hemiacetal tự do nên không mở vòng được.'
  },
  {
    id: 'drl_12_5', gameId: 'drill', grade: 12, chapterId: 'k12_c1', title: 'So sánh thủy phân Ester trong Acid và Kiềm',
    topic: 'Ch. 1: Ester – Lipid',
    q: 'Điểm khác nhau chính giữa phản ứng thủy phân ester trong môi trường kiềm (xà phòng hóa) so với môi trường acid là gì?',
    options: ['Xà phòng hóa là phản ứng một chiều, còn thủy phân trong môi trường acid là thuận nghịch', 'Cả hai đều là phản ứng thuận nghịch', 'Xà phòng hóa tạo ra carboxylic acid tự do', 'Thủy phân trong acid luôn cho hiệu suất 100%'], ans: 0,
    stepByStepHint: [
      'Trong môi trường kiềm, muối RCOONa tạo thành không phản ứng ngược lại với alcohol R\'OH.',
      'Do đó phản ứng xà phòng hóa xảy ra theo một chiều duy nhất.'
    ],
    coreExplanation: 'Ion carboxylate RCOO⁻ rất bền và không thể tham gia phản ứng ester hóa ngược với alcohol, khiến phản ứng xà phòng hóa là phản ứng một chiều.'
  },
  {
    id: 'drl_12_6', gameId: 'drill', grade: 12, chapterId: 'k12_c1', title: 'Bản chất Acid béo Omega-3 và Omega-6',
    topic: 'Ch. 1: Acid béo Omega-3/6',
    q: 'Trong phân tử acid béo không no omega-3 (như α-linolenic acid), liên kết đôi C=C ĐẦU TIÊN nằm ở vị trí carbon số 3 tính từ đầu nào?',
    options: ['Tính từ đầu nhóm methyl (–CH₃)', 'Tính từ đầu nhóm carboxyl (–COOH)', 'Tính từ giữa mạch carbon', 'Ở nguyên tử carbon số 18'], ans: 0,
    stepByStepHint: [
      'Chữ "omega" (ω) là chữ cái cuối cùng trong bảng chữ cái Hy Lạp, chỉ nguyên tử C xa nhóm –COOH nhất.',
      'Đếm từ đầu nhóm –CH₃ vào: nối đôi đầu tiên ở C số 3 gọi là omega-3, ở C số 6 gọi là omega-6.'
    ],
    coreExplanation: 'Acid béo omega-3 và omega-6 là các acid béo không no thiết yếu (cơ thể không tự tổng hợp được), có lợi cho tim mạch và thị lực nhờ cấu hình cis ở các nối đôi C=C.'
  },
  {
    id: 'drl_12_7', gameId: 'drill', grade: 12, chapterId: 'k12_c1', title: 'Cơ chế giặt rửa của Xà phòng & Nước cứng',
    topic: 'Ch. 1: Xà phòng & Chất giặt rửa',
    q: 'Vì sao xà phòng (muối sodium/potassium của acid béo) giảm mạnh tác dụng giặt rửa khi dùng với nước cứng?',
    options: ['Do anion acid béo (RCOO⁻) tạo kết tủa không tan với Ca²⁺ và Mg²⁺ trong nước cứng', 'Do xà phòng bị bay hơi trong nước cứng', 'Do nước cứng phá hủy đuôi hydrocarbon của xà phòng', 'Do xà phòng không có đầu ưa nước'], ans: 0,
    stepByStepHint: [
      'Nước cứng chứa nồng độ cao ion Ca²⁺ và Mg²⁺.',
      '2RCOO⁻ + Ca²⁺ → (RCOO)₂Ca↓ làm mất tác dụng giặt rửa và bám cặn lên vải.'
    ],
    coreExplanation: 'Khác với xà phòng tạo kết tủa với Ca²⁺/Mg²⁺, chất giặt rửa tổng hợp (muối alkylsulfate, alkylbenzenesulfonate) tạo muối calcium/magnesium tan nên vẫn giặt sạch trong nước cứng.'
  },
  {
    id: 'drl_12_8', gameId: 'drill', grade: 12, chapterId: 'k12_c1', title: 'Đúng/Sai: Hydrogen hóa chất béo lỏng',
    topic: 'Đúng / Sai – Ester & Lipid',
    q: 'Nhận định: "Hydrogen hóa hoàn toàn triolein (chất béo lỏng, có 3 nối đôi C=C) với H₂ (xúc tác Ni, t°, P) thu được tristearin (chất béo rắn)." Nhận định này:',
    options: ['Đúng', 'Sai – Thu được trilinolein lỏng hơn', 'Sai – Triolein không chứa nối đôi C=C', 'Sai – Phản ứng chỉ tạo glycerol'], ans: 0,
    stepByStepHint: [
      'Triolein là (C₁₇H₃₃COO)₃C₃H₅ có 3 liên kết đôi C=C ở 3 gốc oleate.',
      'Cộng 3 mol H₂ bão hòa hết nối đôi tạo tristearin (C₁₇H₃₅COO)₃C₃H₅ ở thể rắn.'
    ],
    coreExplanation: 'Mạch gốc acid béo no xếp khít nhau hơn nên tương tác van der Waals mạnh hơn, làm tăng nhiệt độ nóng chảy – ứng dụng sản xuất bơ thực vật (margarine) từ dầu thực vật.'
  },
  {
    id: 'drl_12_9', gameId: 'drill', grade: 12, chapterId: 'k12_c2', title: 'Nhóm –OH hemiacetal & Khả năng mở vòng',
    topic: 'Ch. 2: Cấu tạo Carbohydrate',
    q: 'Vì sao Saccharose (C₁₂H₂₂O₁₁) KHÔNG có khả năng mở vòng tạo nhóm aldehyde (–CHO) như Glucose hay Maltose?',
    options: ['Do liên kết α-1,2-glycoside đã khóa cả hai nhóm –OH hemiacetal (C1 glucose) và hemiketal (C2 fructose)', 'Do saccharose không chứa nguyên tử oxygen', 'Do saccharose là polysaccharide mạch dài', 'Do saccharose không tan trong nước'], ans: 0,
    stepByStepHint: [
      'Điều kiện mở vòng của đường: còn nhóm –OH hemiacetal (gắn vào C1 nối đồng thời với 2 O) tự do.',
      'Trong saccharose, C1 của α-glucose đã liên kết trực tiếp với C2 của β-fructose.'
    ],
    coreExplanation: 'Không còn nhóm –OH hemiacetal/hemiketal tự do khiến saccharose không chuyển sang dạng mạch hở trong dung dịch, do đó không tráng bạc và không khử Cu(OH)₂ tạo Cu₂O.'
  },
  {
    id: 'drl_12_10', gameId: 'drill', grade: 12, chapterId: 'k12_c2', title: 'Cấu trúc Amylose và Amylopectin',
    topic: 'Ch. 2: Tinh bột',
    q: 'Điểm khác nhau về cấu trúc giữa Amylopectin và Amylose trong tinh bột là gì?',
    options: ['Amylopectin có mạch PHÂN NHÁNH nhờ thêm các liên kết α-1,6-glycoside ngoài α-1,4-glycoside', 'Amylose có mạch phân nhánh nhiều hơn amylopectin', 'Amylopectin được tạo từ các đơn vị β-glucose', 'Amylose chứa liên kết β-1,4-glycoside'], ans: 0,
    stepByStepHint: [
      'Cả amylose và amylopectin đều tạo từ các đơn vị α-glucose.',
      'Amylose mạch không nhánh (chỉ α-1,4); amylopectin có nhánh tại vị trí liên kết α-1,6-glycoside.'
    ],
    coreExplanation: 'Gạo nếp dẻo hơn gạo tẻ vì chứa hàm lượng amylopectin mạch phân nhánh rất cao (tới ~95–98%), dễ trương phồng giữ nước khi nấu chín.'
  },
  {
    id: 'drl_12_11', gameId: 'drill', grade: 12, chapterId: 'k12_c2', title: 'Cấu trúc & Ứng dụng Cellulose',
    topic: 'Ch. 2: Cellulose',
    q: 'Cellulose được cấu tạo từ các đơn vị β-glucose nối với nhau bằng liên kết nào, và có thể tan trong thuốc thử đặc biệt nào?',
    options: ['Liên kết β-1,4-glycoside; tan trong nước Schweizer ([Cu(NH₃)₄](OH)₂)', 'Liên kết α-1,4-glycoside; tan tốt trong nước lạnh', 'Liên kết α-1,6-glycoside; tan trong ethanol', 'Liên kết peptide; tan trong dầu ăn'], ans: 0,
    stepByStepHint: [
      'Cellulose khác tinh bột ở đồng phân β-glucose và liên kết β-1,4-glycoside tạo sợi thẳng bền chắc.',
      'Cellulose không tan trong nước và dung môi hữu cơ thông thường, nhưng tan trong nước Schweizer.'
    ],
    coreExplanation: 'Mạch sợi thẳng không nhánh kết hợp vô số liên kết hydrogen giữa các chuỗi β-1,4-glucan tạo nên độ bền cơ học vượt trội của sợi bông, gỗ và giấy.'
  },
  {
    id: 'drl_12_12', gameId: 'drill', grade: 12, chapterId: 'k12_c2', title: 'Đúng/Sai: Phản ứng của Glucose, Fructose, Saccharose',
    topic: 'Đúng / Sai – Carbohydrate',
    q: 'Nhận định: "Cả ba dung dịch Glucose, Fructose và Saccharose đều hòa tan Cu(OH)₂ ở nhiệt độ thường tạo dung dịch xanh lam, nhưng chỉ Glucose và Fructose làm mất màu nước Br₂." Nhận định này:',
    options: ['Sai – Fructose KHÔNG làm mất màu nước Br₂ (chỉ Glucose có nhóm –CHO mới làm mất màu nước Br₂)', 'Đúng hoàn toàn', 'Sai – Saccharose không hòa tan được Cu(OH)₂', 'Sai – Cả ba đều làm mất màu nước Br₂'], ans: 0,
    stepByStepHint: [
      'Bẫy hay gặp đề TN THPT. Trong môi trường kiềm (Tollens) fructose chuyển hóa thành glucose nên tráng bạc được.',
      'Trong nước Br₂ (môi trường acid nhẹ), fructose KHÔNG chuyển hóa thành glucose nên không phản ứng.'
    ],
    coreExplanation: 'Nước Br₂ là thuốc thử phân biệt trực tiếp Glucose (làm mất màu Br₂ tạo gluconic acid) với Fructose (không làm mất màu Br₂).'
  },
  {
    id: 'drl_12_13', gameId: 'drill', grade: 12, chapterId: 'k12_c3', title: 'So sánh lực Base của dãy Amine',
    topic: 'Ch. 3: Tính chất hóa học Amine',
    q: 'Thứ tự GIẢM DẦN lực base trong dung dịch nước của 4 chất: NH₃, CH₃NH₂, (CH₃)₂NH, C₆H₅NH₂ là:',
    options: ['(CH₃)₂NH > CH₃NH₂ > NH₃ > C₆H₅NH₂', 'C₆H₅NH₂ > NH₃ > CH₃NH₂ > (CH₃)₂NH', 'NH₃ > (CH₃)₂NH > CH₃NH₂ > C₆H₅NH₂', 'CH₃NH₂ > (CH₃)₂NH > C₆H₅NH₂ > NH₃'], ans: 0,
    stepByStepHint: [
      'Gốc alkyl (–CH₃) đẩy electron làm tăng mật độ e trên N → tăng tính base so với NH₃.',
      'Vòng phenyl (–C₆H₅) hút electron liên hợp làm giảm mạnh mật độ e trên N → yếu hơn NH₃.'
    ],
    coreExplanation: 'Mật độ electron của cặp e chưa liên kết trên nguyên tử N càng lớn thì khả năng nhận proton H⁺ càng mạnh, suy ra (CH₃)₂NH > CH₃NH₂ > NH₃ > C₆H₅NH₂.'
  },
  {
    id: 'drl_12_14', gameId: 'drill', grade: 12, chapterId: 'k12_c3', title: 'Điện di (Electrophoresis) Amino acid ở pH = 6',
    topic: 'Ch. 3: Amino acid & Điện di',
    q: 'Đặt hỗn hợp 3 amino acid Gly (pI ≈ 6,0), Lys (pI ≈ 9,7), Glu (pI ≈ 3,2) vào giữa bản điện di ở môi trường đệm pH = 6,0. Khi cấp điện trường, ion nào di chuyển về CỰC ÂM (Cathode)?',
    options: ['Lys (tồn tại chủ yếu dạng cation tích điện dương)', 'Glu (tồn tại dạng anion tích điện âm)', 'Gly (trung hòa điện nên đứng yên)', 'Cả 3 đều chạy về cực dương'], ans: 0,
    stepByStepHint: [
      'So sánh pH môi trường (6,0) với điểm đẳng điện pI của từng chất.',
      'Với Lys: pH < pI (6,0 < 9,7) ⇒ Lys nhận thêm H⁺ mang điện DƯƠNG ⇒ bị hút về cực ÂM.'
    ],
    coreExplanation: 'Ở pH = 6,0: Lys mang điện dương (chạy về cực âm), Glu mang điện âm (chạy về cực dương), còn Gly trung hòa dạng ion lưỡng cực (hầu như đứng yên ở vạch xuất phát).'
  },
  {
    id: 'drl_12_15', gameId: 'drill', grade: 12, chapterId: 'k12_c3', title: 'Đếm số liên kết Peptide trong Tetrapeptide',
    topic: 'Ch. 3: Peptide & Protein',
    q: 'Phân tử tetrapeptide mạch hở Gly–Ala–Val–Gly có bao nhiêu liên kết peptide (–CO–NH–) và có phản ứng màu Biuret không?',
    options: ['3 liên kết peptide; CÓ phản ứng màu tím Biuret', '4 liên kết peptide; CÓ phản ứng màu tím Biuret', '3 liên kết peptide; KHÔNG có phản ứng Biuret', '2 liên kết peptide; KHÔNG có phản ứng Biuret'], ans: 0,
    stepByStepHint: [
      'Phân tử n-peptide mạch hở có (n - 1) liên kết peptide → tetrapeptide (n = 4) có 3 liên kết peptide.',
      'Điều kiện có phản ứng màu Biuret: có từ 2 liên kết peptide trở lên (tripeptide trở lên).'
    ],
    coreExplanation: 'Tetrapeptide có 4 mắt xích α-amino acid liên kết bởi 3 nhóm –CO–NH–, đủ điều kiện tạo phức chất màu tím đặc trưng với Cu(OH)₂ trong môi trường kiềm.'
  },
  {
    id: 'drl_12_16', gameId: 'drill', grade: 12, chapterId: 'k12_c3', title: 'Đúng/Sai: Bản chất & Hoạt tính Enzyme',
    topic: 'Đúng / Sai – Protein & Enzyme',
    q: 'Nhận định: "Hầu hết enzyme có bản chất protein, có tính chọn lọc xúc tác rất cao và bị mất hoạt tính khi đun sôi ở nhiệt độ cao." Nhận định này:',
    options: ['Đúng', 'Sai – Đun sôi ở 100 °C giúp mọi enzyme hoạt động mạnh nhất', 'Sai – Enzyme xúc tác cho mọi phản ứng hóa học vô cơ bất kỳ', 'Sai – Enzyme có bản chất là chất béo'], ans: 0,
    stepByStepHint: [
      'Enzyme là chất xúc tác sinh học có bản chất protein (nên dễ bị đông tụ/biến tính bởi nhiệt).',
      'Mỗi enzyme chỉ khớp chọn lọc với cơ chất đặc thù như "chìa khóa và ổ khóa".'
    ],
    coreExplanation: 'Ở nhiệt độ cao hoặc pH quá khắc nghiệt, cấu trúc bậc ba của protein enzyme bị phá vỡ (biến tính không thuận nghịch) làm trung tâm hoạt động mất khả năng xúc tác.'
  },
  {
    id: 'drl_12_17', gameId: 'drill', grade: 12, chapterId: 'k12_c4', title: 'Phân biệt Polymer Trùng hợp & Trùng ngưng',
    topic: 'Ch. 4: Đại cương Polymer',
    q: 'Dãy polymer nào sau đây ĐỀU được tổng hợp bằng phản ứng TRÙNG NGƯNG?',
    options: ['Nylon-6,6, tơ lapsan (PET), nhựa PPF', 'PE, PVC, PMMA (thủy tinh hữu cơ)', 'PE, nylon-6,6, cao su buna', 'Tơ nitron (olon), PVC, polystyrene (PS)'], ans: 0,
    stepByStepHint: [
      'Trùng hợp: monomer có nối đôi C=C hoặc vòng kém bền (PE, PVC, PS, PMMA, cao su buna, nitron).',
      'Trùng ngưng: monomer có ≥ 2 nhóm chức phản ứng tách phân tử nhỏ như H₂O (nylon-6,6, PET, PPF).'
    ],
    coreExplanation: 'Phản ứng trùng ngưng giải phóng phân tử nhỏ (thường là H₂O) nên phân tử khối polymer không phải là bội số nguyên của phân tử khối monomer ban đầu.'
  },
  {
    id: 'drl_12_18', gameId: 'drill', grade: 12, chapterId: 'k12_c4', title: 'Phân loại Tơ bán tổng hợp (nhân tạo)',
    topic: 'Ch. 4: Vật liệu Polymer (Tơ)',
    q: 'Cặp tơ nào sau đây thuộc loại TƠ BÁN TỔNG HỢP (tơ nhân tạo, xuất phát từ cellulose thiên nhiên)?',
    options: ['Tơ visco và tơ cellulose acetate', 'Tơ tằm và len', 'Tơ nylon-6,6 và tơ nitron (olon)', 'Tơ capron và tơ lapsan'], ans: 0,
    stepByStepHint: [
      'Tơ thiên nhiên: bông, tơ tằm, len. Tơ tổng hợp: nylon-6,6, capron, nitron, lapsan.',
      'Tơ bán tổng hợp chế biến hóa học từ polymer thiên nhiên (cellulose): tơ visco và tơ cellulose acetate.'
    ],
    coreExplanation: 'Tơ visco và tơ cellulose acetate giữ nguyên khung mạch đại phân tử từ cellulose thực vật nhưng được xử lí hóa học để kéo sợi mịn, mềm và bóng.'
  },
  {
    id: 'drl_12_19', gameId: 'drill', grade: 12, chapterId: 'k12_c4', title: 'Bản chất quá trình Lưu hóa cao su',
    topic: 'Ch. 4: Vật liệu Cao su',
    q: 'Khi lưu hóa cao su (đun cao su với 1–3% sulfur ở ~150 °C), cấu trúc mạch polymer biến đổi thế nào?',
    options: ['Chuyển từ mạch không nhánh sang cấu trúc mạng không gian nhờ các cầu nối disulfide (–S–S–)', 'Cắt ngắn mạch polymer thành các monomer isoprene', 'Chuyển từ mạng không gian sang mạch thẳng dễ nóng chảy', 'Tách toàn bộ nguyên tử carbon khỏi mạch'], ans: 0,
    stepByStepHint: [
      'Cao su thô mạch thẳng dễ biến dạng khi nóng và giòn khi lạnh.',
      'Sulfur tạo cầu nối –S–S– gắn các mạch polyisoprene lại thành mạng không gian 3 chiều.'
    ],
    coreExplanation: 'Cấu trúc mạng không gian sau lưu hóa giúp cao su đàn hồi tốt hơn, chịu nhiệt, lâu mài mòn và khó tan trong dung môi hữu cơ (dùng chế tạo lốp xe).'
  },
  {
    id: 'drl_12_20', gameId: 'drill', grade: 12, chapterId: 'k12_c5', title: 'Tính E°pin cặp Cu²⁺/Cu và Fe³⁺/Fe²⁺',
    topic: 'Ch. 5: Pin điện hóa',
    q: 'Cho E°(Cu²⁺/Cu) = +0,34 V và E°(Fe³⁺/Fe²⁺) = +0,77 V. Sức điện động chuẩn E°pin của pin tạo bởi hai cặp oxi hóa – khử này là:',
    options: ['0,43 V', '1,11 V', '-0,43 V', '0,34 V'], ans: 0,
    stepByStepHint: [
      'Cặp có E° lớn hơn (+0,77 V) là Cathode (+); cặp có E° nhỏ hơn (+0,34 V) là Anode (-).',
      'Tính E°pin = 0,77 - 0,34 = 0,43 V.'
    ],
    coreExplanation: 'Phản ứng xảy ra trong pin là Cu + 2Fe³⁺ → Cu²⁺ + 2Fe²⁺; với cặp Fe³⁺/Fe²⁺ cả dạng oxi hóa và khử đều ở dạng ion nên phải dùng điện cực trơ (Pt hoặc graphite).'
  },
  {
    id: 'drl_12_21', gameId: 'drill', grade: 12, chapterId: 'k12_c5', title: 'Vai trò của Cầu muối trong Pin Galvani',
    topic: 'Ch. 5: Pin điện hóa',
    q: 'Trong pin Galvani Zn–Cu, cầu muối (chứa dung dịch bão hòa KCl hoặc KNO₃ trong thạch agar) có chức năng gì?',
    options: ['Khép kín mạch điện và trung hòa điện tích hai dung dịch bán pin bằng cách cho các ion di chuyển qua', 'Dẫn trực tiếp dòng electron từ cực âm sang cực dương', 'Ngăn không cho phản ứng oxi hóa – khử xảy ra', 'Cung cấp thêm kim loại Zn cho điện cực'], ans: 0,
    stepByStepHint: [
      'Electron chỉ chạy trên dây dẫn kim loại ở mạch ngoài, KHÔNG chạy qua dung dịch cầu muối.',
      'Cầu muối để anion (Cl⁻/NO₃⁻) đi về bình anode và cation (K⁺) đi về bình cathode để cân bằng điện tích.'
    ],
    coreExplanation: 'Nếu rút cầu muối ra, mạch điện bị hở và điện tích dương tích tụ ở bình Zn²⁺ làm phản ứng lập tức dừng lại (vôn kế chỉ 0 V).'
  },
  {
    id: 'drl_12_22', gameId: 'drill', grade: 12, chapterId: 'k12_c5', title: 'Đúng/Sai: So sánh Pin Galvani và Bình điện phân',
    topic: 'Đúng / Sai – Pin & Điện phân',
    q: 'Nhận định: "Trong cả Pin Galvani lẫn Bình điện phân, quá trình OXI HÓA luôn xảy ra ở Anode và quá trình KHỬ luôn xảy ra ở Cathode, nhưng dấu (+/–) của hai điện cực ngược nhau." Nhận định này:',
    options: ['Đúng', 'Sai – Ở bình điện phân, quá trình oxi hóa xảy ra ở Cathode', 'Sai – Dấu điện cực của Pin và Bình điện phân hoàn toàn giống nhau', 'Sai – Pin Galvani chuyển điện năng thành hóa năng'], ans: 0,
    stepByStepHint: [
      'Bản chất định nghĩa điện cực không bao giờ đổi: Anode = Oxi hóa (An-Ox), Cathode = Khử (Cat-Red).',
      'Pin Galvani: Anode (-), Cathode (+). Bình điện phân: Anode (+), Cathode (-).'
    ],
    coreExplanation: 'Pin Galvani tự sinh dòng điện (hóa năng → điện năng) nên cực nhường e (anode) là cực âm; bình điện phân nhận dòng điện ngoài (điện năng → hóa năng) nên cực nối với nguồn dương là anode (+).'
  },
  {
    id: 'drl_12_23', gameId: 'drill', grade: 12, chapterId: 'k12_c5', title: 'Tính nhanh khối lượng Cu bám ở Cathode (Faraday)',
    topic: 'Ch. 5: Tính toán Điện phân',
    q: 'Điện phân dung dịch CuSO₄ dư (điện cực trơ) với cường độ dòng điện I = 9,65 A trong thời gian t = 1000 giây (cho F = 96 500 C/mol, Cu = 64). Khối lượng Cu bám trên cathode là:',
    options: ['3,2 gam', '6,4 gam', '1,6 gam', '0,32 gam'], ans: 0,
    stepByStepHint: [
      'Tính số mol electron trao đổi: n_e = (I × t) / F = (9,65 × 1000) / 96 500 = 0,1 mol.',
      'Tại cathode: Cu²⁺ + 2e → Cu ⇒ n_Cu = 0,1 / 2 = 0,05 mol ⇒ m_Cu = 0,05 × 64 = 3,2 gam.'
    ],
    coreExplanation: 'Định luật Faraday: m = (A·I·t)/(n·F). Với Cu²⁺ nhận 2 electron (n = 2), lượng kim loại kết tủa tỉ lệ thuận với điện lượng Q = I·t đi qua bình điện phân.'
  },
  {
    id: 'drl_12_24', gameId: 'drill', grade: 12, chapterId: 'k12_c6', title: 'Nguyên nhân tính chất vật lí chung của Kim loại',
    topic: 'Ch. 6: Đại cương Kim loại',
    q: 'Tính dẻo, tính dẫn điện, tính dẫn nhiệt và ánh kim của kim loại đều có chung nguyên nhân từ yếu tố cấu tạo nào?',
    options: ['Sự chuyển động tự do của các electron hóa trị tự do trong mạng tinh thể kim loại', 'Khối lượng riêng lớn của hạt nhân kim loại', 'Các liên kết hydrogen giữa nguyên tử kim loại', 'Sự tồn tại của phân tử khí bên trong kim loại'], ans: 0,
    stepByStepHint: [
      'Liên kết kim loại gồm các ion dương nút mạng và "biển" electron tự do di chuyển khắp tinh thể.',
      'Khi có điện trường hoặc tác động cơ học, electron tự do dẫn dòng và giữ các lớp ion trượt lên nhau không gãy vỡ.'
    ],
    coreExplanation: 'Chính mạng lưới electron tự do quyết định 4 tính chất vật lí chung của kim loại; thứ tự dẫn điện tốt nhất ở nhiệt độ thường là Ag > Cu > Au > Al > Fe.'
  },
  {
    id: 'drl_12_25', gameId: 'drill', grade: 12, chapterId: 'k12_c6', title: 'Chọn phương pháp tách Kim loại phù hợp',
    topic: 'Ch. 6: Tách Kim loại',
    q: 'Để tách kim loại sắt (Fe) từ quặng hematite (Fe₂O₃) trong lò cao công nghiệp, phương pháp nào được sử dụng?',
    options: ['Phương pháp nhiệt luyện (dùng chất khử CO ở nhiệt độ cao)', 'Điện phân nóng chảy Fe₂O₃', 'Dùng kim loại Na đẩy Fe khỏi dung dịch FeCl₃', 'Cô cạn nước biển'], ans: 0,
    stepByStepHint: [
      'Fe là kim loại hoạt động trung bình (đứng sau Al).',
      'Oxide của kim loại sau Al (Zn, Fe, Pb, Cu...) được khử bằng C hoặc CO ở nhiệt độ cao (nhiệt luyện).'
    ],
    coreExplanation: 'Phương pháp nhiệt luyện kinh tế hơn nhiều so với điện phân để sản xuất sắt thép quy mô lớn (Fe₂O₃ + 3CO —(t°)→ 2Fe + 3CO₂).'
  },
  {
    id: 'drl_12_26', gameId: 'drill', grade: 12, chapterId: 'k12_c6', title: 'Bảo vệ vỏ tàu biển bằng phương pháp điện hóa',
    topic: 'Ch. 6: Ăn mòn & Bảo vệ kim loại',
    q: 'Để chống ăn mòn điện hóa cho vỏ tàu biển bằng thép (Fe–C) ngâm trong nước biển, người ta thường gắn lên vỏ tàu các khối kim loại nào sau đây?',
    options: ['Kẽm (Zn) – đóng vai trò cực âm (anode hy sinh)', 'Đồng (Cu)', 'Bạc (Ag)', 'Chì (Pb)'], ans: 0,
    stepByStepHint: [
      'Muốn bảo vệ thép (Fe) thì phải ghép với kim loại hoạt động MẠNH hơn Fe để kim loại đó bị oxi hóa thay cho Fe.',
      'Trong 4 đáp án, chỉ Zn có tính khử mạnh hơn Fe (E°(Zn²⁺/Zn) = -0,76 V < E°(Fe²⁺/Fe) = -0,44 V).'
    ],
    coreExplanation: 'Phương pháp điện hóa (cathode hóa bảo vệ): khối Zn trở thành anode (-) bị ăn mòn dần theo thời gian, còn vỏ tàu thép trở thành cathode (+) được bảo vệ nguyên vẹn.'
  },
  {
    id: 'drl_12_27', gameId: 'drill', grade: 12, chapterId: 'k12_c6', title: 'Đúng/Sai: Đặc điểm của Hợp kim',
    topic: 'Đúng / Sai – Hợp kim',
    q: 'Nhận định: "Hợp kim thường có độ cứng cao hơn, khả năng chống ăn mòn tốt hơn (như thép không gỉ inox) nhưng dẫn điện và nhiệt độ nóng chảy thường THẤP hơn kim loại nguyên chất thành phần." Nhận định này:',
    options: ['Đúng', 'Sai – Hợp kim luôn mềm hơn và nóng chảy cao hơn mọi kim loại thành phần', 'Sai – Thép không gỉ dẫn điện tốt hơn bạc', 'Sai – Hợp kim là hợp chất ion'], ans: 0,
    stepByStepHint: [
      'Các nguyên tử nguyên tố khác xen vào làm méo mạng tinh thể → cản trở lớp nguyên tử trượt lên nhau (tăng độ cứng) và cản trở electron tự do (giảm độ dẫn điện).',
      'Đồng thời phá vỡ tính đồng đều của mạng tinh thể thường làm hạ nhiệt độ nóng chảy.'
    ],
    coreExplanation: 'Sự có mặt của nguyên tử khác kích thước (C, Cr, Ni, Mg...) làm tăng độ bền cơ học và độ cứng của hợp kim (duralumin, inox, thép) nhưng giảm độ dẫn điện và nhiệt độ nóng chảy.'
  },
  {
    id: 'drl_12_28', gameId: 'drill', grade: 12, chapterId: 'k12_c7', title: 'Màu ngọn lửa & Quy trình Solvay nhóm IA–IIA',
    topic: 'Ch. 7: Nhóm IA & Nhóm IIA',
    q: 'Khi đốt nóng muối của kim loại kiềm trên ngọn lửa đèn khí không màu, hợp chất của Sodium (Na) và Potassium (K) lần lượt cho ngọn lửa màu gì?',
    options: ['Na: màu vàng tươi; K: màu tím nhạt', 'Na: màu đỏ son; K: màu xanh lục', 'Na: màu tím nhạt; K: màu vàng tươi', 'Cả hai đều không tạo màu ngọn lửa'], ans: 0,
    stepByStepHint: [
      'Nhớ bảng màu ngọn lửa đặc trưng SGK Hóa 12 KNTT: Li (đỏ tía), Na (vàng), K (tím nhạt), Ca (đỏ cam), Ba (lục vàng).',
      'Ứng dụng để nhận biết nhanh ion kim loại kiềm và chế tạo pháo hoa.'
    ],
    coreExplanation: 'Khi bị kích thích nhiệt, electron hóa trị của ion Na⁺ và K⁺ nhảy lên mức năng lượng cao rồi chuyển về mức cơ bản, phát ra bức xạ ánh sáng có bước sóng đặc trưng (vàng cho Na, tím nhạt cho K).'
  },
  {
    id: 'drl_12_29', gameId: 'drill', grade: 12, chapterId: 'k12_c7', title: 'Hóa chất làm mềm mọi loại Nước cứng',
    topic: 'Ch. 7: Nước cứng (Nhóm IIA)',
    q: 'Hóa chất nào sau đây có thể làm mềm được CẢ nước cứng tạm thời lẫn nước cứng vĩnh cửu?',
    options: ['Na₂CO₃ hoặc Na₃PO₄', 'Chỉ đun sôi nước', 'Dung dịch HCl', 'Dung dịch NaCl'], ans: 0,
    stepByStepHint: [
      'Đun sôi chỉ làm mềm được nước cứng tạm thời (chứa HCO₃⁻), không loại được CaCl₂/MgSO₄.',
      'Cần anion kết tủa triệt để Ca²⁺ và Mg²⁺ không phụ thuộc anion đi kèm: CO₃²⁻ hoặc PO₄³⁻.'
    ],
    coreExplanation: 'Ion CO₃²⁻ (từ soda Na₂CO₃) và PO₄³⁻ (từ Na₃PO₄) kết hợp trực tiếp với mọi ion Ca²⁺, Mg²⁺ trong nước thành kết tủa không tan (CaCO₃, MgCO₃, Ca₃(PO₄)₂), làm mềm toàn phần nước cứng.'
  },
  {
    id: 'drl_12_30', gameId: 'drill', grade: 12, chapterId: 'k12_c8', title: 'Đúng/Sai: Phản ứng thế phối tử của Phức chất Cu²⁺',
    topic: 'Đúng / Sai – Kim loại chuyển tiếp & Phức chất',
    q: 'Nhận định: "Khi nhỏ từ từ dung dịch NH₃ đến dư vào dung dịch CuSO₄ màu xanh lam nhạt ([Cu(H₂O)₆]²⁺), ban đầu có kết tủa xanh nhạt Cu(OH)₂, sau đó kết tủa tan tạo phức chất [Cu(NH₃)₄(H₂O)₂]²⁺ màu xanh lam đậm." Nhận định này:',
    options: ['Đúng', 'Sai – Kết tủa Cu(OH)₂ không bao giờ tan trong NH₃ dư', 'Sai – Dung dịch chuyển sang màu trắng không màu', 'Sai – Ion Cu²⁺ không thể tạo phức với NH₃'], ans: 0,
    stepByStepHint: [
      'NH₃ dư đóng vai trò phối tử mạnh thay thế 4 phối tử H₂O quanh ion trung tâm Cu²⁺.',
      'Tạo phức chất [Cu(NH₃)₄(H₂O)₂]²⁺ tan tốt, có màu xanh lam thẫm rất đặc trưng.'
    ],
    coreExplanation: 'Phản ứng thế phối tử (thay H₂O bằng NH₃ hoặc Cl⁻) làm thay đổi trường phối tử quanh ion kim loại chuyển tiếp dãy 1 (Cu²⁺), dẫn tới sự đổi màu sắc rõ rệt của dung dịch phức chất.'
  },
  {
    id: 'drl_12_31', gameId: 'drill', grade: 12, chapterId: 'k12_c3', lesson: 'k12_b9', title: 'Điện di Amino acid trong môi trường acid mạnh (pH = 1)',
    topic: 'Ch. 3: Amino acid & Điện di',
    q: 'Đặt hỗn hợp 4 amino acid Gly, Ala, Glu và Lys vào bản điện di ở môi trường đệm acid mạnh có pH = 1,5. Khi đặt dưới điện trường một chiều, cả 4 chất di chuyển về phía nào?',
    options: [
      'Tất cả đều di chuyển về CỰC ÂM (Cathode) do cùng nhận H⁺ thành dạng cation (+)',
      'Tất cả đều di chuyển về cực dương (Anode)',
      'Gly và Ala đứng yên; chỉ Glu chạy về cực dương',
      'Lys chạy về cực dương; Glu, Gly, Ala đứng yên',
    ],
    ans: 0,
    stepByStepHint: [
      'Ở pH = 1,5 rất thấp (nhiều ion H⁺, thấp hơn điểm đẳng điện pI của cả Glu ≈ 3,2; Gly/Ala ≈ 6,0; Lys ≈ 9,7).',
      'Nhóm –NH₂ của cả 4 amino acid bị proton hóa thành –NH₃⁺ (trong khi –COOH chưa phân li) ⇒ tất cả đều mang điện DƯƠNG.',
    ],
    coreExplanation: 'Quy tắc điện di theo pH: nếu pH < pI ⇒ amino acid tích điện dương (+) chạy về cực âm; nếu pH > pI ⇒ amino acid tích điện âm (−) chạy về cực dương. Với pH = 1,5 hay pH = 12, cả 4 chất đi cùng một hướng.'
  },
  {
    id: 'drl_12_32', gameId: 'drill', grade: 12, chapterId: 'k12_c3', lesson: 'k12_b9', title: 'So sánh tốc độ điện di Amino acid ở pH = 12',
    topic: 'Ch. 3: Amino acid & Điện di',
    q: 'Trong dung dịch kiềm mạnh có pH = 12, đặt bản điện di gồm Gly, Ala, Glu và Lys. Phát biểu nào sau đây ĐÚNG về chiều di chuyển của các ion?',
    options: [
      'Cả 4 amino acid đều tồn tại dạng anion tích điện âm nên di chuyển về CỰC DƯƠNG (Anode)',
      'Chỉ duy nhất Glu di chuyển về cực dương, còn Lys chạy về cực âm',
      'Tất cả đều đứng yên không di chuyển vì đều ở dạng ion lưỡng cực',
      'Cả 4 amino acid đều di chuyển về cực âm (Cathode)',
    ],
    ans: 0,
    stepByStepHint: [
      'pH = 12 lớn hơn điểm đẳng điện pI của cả Glu (3,2), Gly (6,0), Ala (6,0) và Lys (9,7).',
      'OH⁻ dư lấy H⁺ từ nhóm –COOH thành –COO⁻ (cả –NH₃⁺ cũng về –NH₂) ⇒ tất cả mang điện ÂM và chạy về cực DƯƠNG.',
    ],
    coreExplanation: 'Ở pH cao (pH = 12), Glu có 2 nhóm –COO⁻ nên mang điện tích 2− và chạy về cực dương nhanh hơn Gly, Ala và Lys (chỉ mang điện tích 1−).'
  },
  {
    id: 'drl_12_33', gameId: 'drill', grade: 12, chapterId: 'k12_c3', lesson: 'k12_b9', title: 'Điều kiện Phản ứng màu Biuret (Từ Tripeptide trở lên)',
    topic: 'Ch. 3: Peptide & Phản ứng Biuret',
    q: 'Cho các chất: (1) Gly–Ala, (2) Gly–Ala–Gly, (3) Ala–Val–Gly–Ala, (4) Albumin (lòng trắng trứng). Những chất nào CÓ phản ứng màu tím Biuret với Cu(OH)₂ trong môi trường kiềm?',
    options: [
      '(2), (3) và (4) – đều có từ 2 liên kết peptide (–CO–NH–) trở lên',
      'Cả (1), (2), (3) và (4)',
      'Chỉ có (4) Albumin, các peptide ngắn không phản ứng',
      'Chỉ có (1) Gly–Ala và (2) Gly–Ala–Gly',
    ],
    ans: 0,
    stepByStepHint: [
      'Dipeptide (1) Gly–Ala chỉ có ĐÚNG 1 liên kết peptide (–CO–NH–) nên KHÔNG cho phức tím Biuret.',
      'Từ tripeptide (có ≥ 2 liên kết peptide) trở lên gồm (2), (3) và protein (4) mới tạo phức màu tím Biuret với Cu²⁺/OH⁻.',
    ],
    coreExplanation: 'Phản ứng màu Biuret đòi hỏi phân tử phải có tối thiểu hai nhóm –CO–NH– gần nhau để phối trí với ion Cu²⁺ trong kiềm, vì vậy dùng để phân biệt dipeptide (và amino acid đơn) với tripeptide trở lên.'
  },
  {
    id: 'drl_12_34', gameId: 'drill', grade: 12, chapterId: 'k12_c8', title: 'Cấu tạo Cầu nội, Cầu ngoại & Số phối trí của Phức chất',
    topic: 'Ch. 8: Đại cương Phức chất',
    q: 'Xét phức chất [Co(NH₃)₅Cl]Cl₂. Thành phần nguyên tử trung tâm, phối tử (cầu nội) và số phối trí của nguyên tử trung tâm lần lượt là:',
    options: [
      'Trung tâm: Co³⁺; Phối tử: 5 NH₃ và 1 Cl⁻; Số phối trí = 6',
      'Trung tâm: Co²⁺; Phối tử: 5 NH₃; Số phối trí = 5',
      'Trung tâm: Co³⁺; Phối tử: 5 NH₃ và 3 Cl⁻; Số phối trí = 8',
      'Trung tâm: Cl⁻; Phối tử: Co³⁺ và NH₃; Số phối trí = 3',
    ],
    ans: 0,
    stepByStepHint: [
      'Phần trong ngoặc vuông [Co(NH₃)₅Cl]²⁺ là CẦU NỘI: gồm ion trung tâm và 5 NH₃ + 1 Cl⁻ (= 6 phối tử đơn càng) ⇒ số phối trí = 6.',
      '2 Cl⁻ nằm ngoài ngoặc vuông thuộc CẦU NGOẠI (dễ tách ra thành ion tự do tạo ↓ AgCl với AgNO₃); trung hòa điện tích: Co³⁺.',
    ],
    coreExplanation: 'Trong biểu diễn phức chất, ngoặc vuông [...] phân định ranh giới cầu nội (liên kết cho–nhận bền giữa ion trung tâm với các phối tử) và cầu ngoại (liên kết ion dễ phân li trong nước).'
  },
  {
    id: 'drl_12_35', gameId: 'drill', grade: 12, chapterId: 'k12_c8', title: 'Phản ứng thế phối tử [Cu(H₂O)₆]²⁺ bằng HCl đặc & NH₃',
    topic: 'Ch. 8: Thế phối tử Phức chất',
    q: 'Khi thêm dần dung dịch HCl đặc (nguồn ion Cl⁻) vào dung dịch CuSO₄ màu xanh lam nhạt chứa [Cu(H₂O)₆]²⁺, cân bằng [Cu(H₂O)₆]²⁺ + 4Cl⁻ ⇌ [CuCl₄]²⁻ + 6H₂O chuyển dịch làm dung dịch đổi sang màu gì và dạng hình học nào?',
    options: [
      'Màu vàng (hoặc xanh lục khi pha trộn), phức [CuCl₄]²⁻ có dạng TỨ DIỆN',
      'Màu đỏ máu, phức bát diện',
      'Kết tủa trắng không tan',
      'Không màu, phức đường thẳng',
    ],
    ans: 0,
    stepByStepHint: [
      '4 phối tử Cl⁻ thay thế 6 phối tử H₂O quanh Cu²⁺ tạo phức mới [CuCl₄]²⁻ có màu vàng.',
      'Số phối trí giảm từ 6 (bát diện) xuống 4 (với ion halide lớn Cl⁻) nên [CuCl₄]²⁻ có dạng hình học tứ diện.',
    ],
    coreExplanation: 'Bản chất của nhiều phản ứng tạo màu trong dung dịch ion kim loại chuyển tiếp là sự thế phối tử H₂O trong phức aqua bằng các phối tử khác như NH₃ (cho [Cu(NH₃)₄(H₂O)₂]²⁺ xanh lam đậm) hoặc Cl⁻ (cho [CuCl₄]²⁻ vàng).'
  },
  {
    id: 'drl_12_36', gameId: 'drill', grade: 12, chapterId: 'k12_c1', lesson: 'k12_b1', difficulty: 4,
    title: 'Ester đặc biệt: Phenyl ester (tỉ lệ 1:2 NaOH) & Vinyl ester',
    topic: 'Ch. 1: Bẫy Ester đặc biệt',
    q: 'Thủy phân hoàn toàn hai ester CH₃COOC₆H₅ (phenyl acetate) và CH₃COOCH=CH₂ (vinyl acetate) bằng dung dịch NaOH dư đun nóng. Phát biểu nào sau đây ĐÚNG?',
    options: [
      'CH₃COOC₆H₅ phản ứng tỉ lệ mol 1 : 2 với NaOH tạo 2 muối và H₂O; CH₃COOCH=CH₂ phản ứng tỉ lệ 1 : 1 tạo muối CH₃COONa và aldehyde CH₃CHO',
      'Cả hai ester đều phản ứng tỉ lệ 1 : 1 với NaOH và đều tạo thành alcohol',
      'Thủy phân vinyl acetate trong NaOH sinh ra vinyl alcohol bền vững',
      'Thủy phân phenyl acetate sinh ra phenol và CH₃COONa không phản ứng tiếp với NaOH',
    ],
    ans: 0,
    misconception: 'Hai chỗ dễ nhầm về ester hay gặp nhất Hóa 12: (1) Ester của phenol (RCOOC₆H₄R\') cần TỚI 2 NaOH tạo 2 muối + H₂O (không sinh alcohol/phenol tự do trong kiềm dư); (2) Ester gốc vinyl (RCOOCH=CH–R\') cho ALDEHYDE hoặc KETONE chứ không thu được alcohol không no kém bền.',
    stepByStepHint: [
      'CH₃COOC₆H₅ + 2NaOH —t°→ CH₃COONa + C₆H₅ONa + H₂O.',
      'CH₃COOCH=CH₂ + NaOH —t°→ CH₃COONa + [CH₂=CH–OH] → CH₃COONa + CH₃CHO.',
    ],
    coreExplanation: 'Nhóm –OH gắn trên vòng thơm (tính acid, tác dụng NaOH) và nhóm –OH gắn trên C mang nối đôi (chuyển vị thành carbonyl) tạo nên sản phẩm xà phòng hóa đặc trưng.',
  },
  {
    id: 'drl_12_37', gameId: 'drill', grade: 12, chapterId: 'k12_c3', lesson: 'k12_b8', difficulty: 3,
    title: 'Bẫy Bậc Amine: Tert-butylamine (CH₃)₃C–NH₂ là amine bậc mấy?',
    topic: 'Ch. 3: Bẫy bậc Amine',
    q: 'Hợp chất (CH₃)₃C–OH là alcohol bậc III. Vậy amine (CH₃)₃C–NH₂ và amine (CH₃)₂NH lần lượt thuộc amine BẬC MẤY?',
    options: [
      '(CH₃)₃C–NH₂ là AMINE BẬC I; (CH₃)₂NH là amine bậc II',
      '(CH₃)₃C–NH₂ là amine bậc III; (CH₃)₂NH là amine bậc II',
      'Cả hai đều là amine bậc I',
      '(CH₃)₃C–NH₂ là amine bậc IV; (CH₃)₂NH là amine bậc III',
    ],
    ans: 0,
    misconception: 'Đừng nhầm cách xác định bậc alcohol (bậc của nguyên tử C mang nhóm –OH) sang bậc amine. Bậc amine được tính bằng SỐ NGUYÊN TỬ HYDROGEN của NH₃ ĐƯỢC THAY THẾ bởi gốc hydrocarbon (số gốc R gắn trực tiếp lên nguyên tử N).',
    stepByStepHint: [
      'Trong (CH₃)₃C–NH₂: nguyên tử N vẫn còn 2 H và chỉ liên kết với 1 nguyên tử C ⇒ AMINE BẬC I (như R–NH₂).',
      'Trong (CH₃)₂NH: N liên kết với 2 gốc –CH₃ ⇒ amine bậc II; trong (CH₃)₃N: amine bậc III.',
    ],
    coreExplanation: 'Amine bậc I (R–NH₂), bậc II (R–NH–R\'), bậc III (R–N(R\')R"); việc nhánh hydrocarbon cồng kềnh như tert-butyl hay vòng phenyl không làm tăng bậc của nhóm –NH₂.',
  },
  {
    id: 'drl_12_38', gameId: 'drill', grade: 12, chapterId: 'k12_c3', lesson: 'k12_b9', difficulty: 4,
    title: 'Thủy phân Peptide chứa Glu / Lys trong NaOH dư & HCl dư',
    topic: 'Ch. 3: Thủy phân Peptide nâng cao',
    q: 'Xét tripeptide X là Gly–Glu–Lys (trong đó Glu có 2 nhóm –COOH, 1 –NH₂; Lys có 1 –COOH, 2 –NH₂; Gly có 1 –COOH, 1 –NH₂). Để thủy phân hoàn toàn 1 mol X cần tối đa bao nhiêu mol NaOH (khi dùng NaOH dư) hoặc bao nhiêu mol HCl (khi dùng HCl dư)?',
    options: [
      '4 mol NaOH (tạo 2 mol H₂O) hoặc 4 mol HCl (cộng thêm 2 mol H₂O)',
      '3 mol NaOH (tạo 1 mol H₂O) hoặc 3 mol HCl',
      '3 mol NaOH (tạo 3 mol H₂O) hoặc 4 mol HCl',
      '4 mol NaOH (tạo 1 mol H₂O) hoặc 3 mol HCl',
    ],
    ans: 0,
    misconception: 'Công thức nhanh "n-peptide + n NaOH → n muối + 1 H₂O" CHỈ ĐÚNG khi mọi mắt xích đều có 1 –COOH và 1 –NH₂ (như Gly, Ala, Val). Khi có thêm Glu (dư 1 –COOH tự do) phải cộng thêm 1 NaOH (và tạo thêm 1 H₂O thành 2 H₂O); khi thủy phân trong HCl dư thì đếm tổng số nhóm –NH₂ / nguyên tử N (Lys đóng góp 2 N ⇒ 1+1+2 = 4 HCl).',
    stepByStepHint: [
      'Đếm với NaOH: có 2 liên kết peptide (tốn 2 OH⁻) + 1 –COOH đầu C (tốn 1 OH⁻ + 1 H₂O) + 1 –COOH nhánh bên của Glu (tốn 1 OH⁻ + 1 H₂O) ⇒ 4 NaOH và sinh 2 H₂O.',
      'Đếm với HCl: thủy phân 2 liên kết peptide cần 2 H₂O, tạo 1 Gly + 1 Glu + 1 Lys với tổng số nguyên tử N = 1 + 1 + 2 = 4 ⇒ cần 4 HCl tạo muối ammonium.',
    ],
    coreExplanation: 'Hiểu bản chất đếm từng nhóm chức –COOH và nhóm –NH₂ trong mạch peptide giúp không bao giờ bị bẫy khi gặp Glu (acidic) hay Lys (basic).',
  },
  {
    id: 'drl_12_39', gameId: 'drill', grade: 12, chapterId: 'k12_c6', difficulty: 3,
    title: 'Điều kiện xảy ra Ăn mòn điện hóa học vs Ăn mòn hóa học',
    topic: 'Ch. 6: Bẫy Ăn mòn kim loại',
    q: 'Trường hợp nào sau đây xảy ra ĂN MÒN ĐIỆN HÓA HỌC (ăn mòn nhanh hơn nhiều so với ăn mòn hóa học)?',
    options: [
      'Thả thanh Zn nguyên chất vào dung dịch HCl có nhỏ thêm vài giọt dung dịch CuSO₄ (hoặc vỏ tàu thép gắn kẽm trong nước biển)',
      'Đốt dây sắt tinh khiết trong bình khí O₂ khô ở nhiệt độ cao',
      'Cho mảnh sắt tinh khiết vào dung dịch HCl loãng nguyên chất (không có tạp chất khác)',
      'Nhúng thanh Cu nguyên chất vào dung dịch FeCl₃',
    ],
    ans: 0,
    misconception: 'Không phải hễ nhúng kim loại vào acid là ăn mòn điện hóa. Sắt tinh khiết trong HCl loãng chỉ bị ăn mòn HÓA HỌC; phải nhỏ CuSO₄ để Cu bám lên Zn/Fe tạo 2 điện cực khác nhau tiếp xúc nhau cùng trong chất điện li HCl mới phát sinh dòng electron ăn mòn điện hóa.',
    stepByStepHint: [
      'Kiểm tra đủ 3 điều kiện đồng thời của ăn mòn điện hóa:',
      '(1) Hai điện cực khác bản chất (ví dụ Zn–Cu hoặc Fe–C); (2) Tiếp xúc trực tiếp hoặc qua dây dẫn; (3) Cùng tiếp xúc dung dịch chất điện li.',
    ],
    coreExplanation: 'Khi nhỏ CuSO₄ vào HCl chứa Zn, Cu đẩy ra bám lên Zn tạo vô số pin điện hóa rất nhỏ (Zn cực âm bị ăn mòn nhanh chóng), minh họa trực quan phương pháp bảo vệ điện hóa dùng Zn làm anode hy sinh cho vỏ tàu thép.',
  },
  {
    id: 'drl_12_40', gameId: 'drill', grade: 12, chapterId: 'k12_c5', difficulty: 5,
    title: 'Điện phân dung dịch hỗn hợp CuSO₄ + NaCl (Thứ tự phóng điện)',
    topic: 'Ch. 5: Bẫy Điện phân hỗn hợp',
    q: 'Tiến hành điện phân với điện cực trơ (có màng ngăn) dung dịch chứa a mol CuSO₄ và 3a mol NaCl. Giả sử dừng điện phân khi vừa có khí thoát ra ở CẢ HAI điện cực thì khí mới bắt đầu xuất hiện ở cực nào sau đây?',
    options: [
      'Giai đoạn đầu cathode bám Cu, anode thoát Cl₂; vì mol Cl⁻ = 3a > 2a nên hết Cu²⁺ trước rồi ở CATHODE bắt đầu thoát khí H₂ (trong khi anode vẫn thoát tiếp Cl₂)',
      'Cả hai điện cực thoát khí H₂ và O₂ ngay từ giây đầu tiên',
      'Anode hết Cl⁻ trước tạo O₂ trong khi cathode vẫn đang bám Cu',
      'Kim loại Na kết tủa trước Cu ở cực âm',
    ],
    ans: 0,
    misconception: 'Lỗi phổ biến là không tính mol e trao đổi ở từng điện cực. Tổng mol e do Cl⁻ cho tối đa = 3a (anode chỉ hết sau khi trao đổi 3a mol e), trong khi Cu²⁺ nhận tối đa 2a mol e (hết sớm hơn ở cathode ⇒ đến lượt H₂O điện phân ở cathode tạo H₂ trong lúc Cl₂ vẫn đang thoát ở anode).',
    stepByStepHint: [
      'Cathode (-): Cu²⁺ + 2e → Cu (cần 2a mol e), sau đó 2H₂O + 2e → H₂↑ + 2OH⁻.',
      'Anode (+): 2Cl⁻ → Cl₂↑ + 2e (cung cấp tới 3a mol e > 2a) nên Cl⁻ vẫn còn dư khi vừa hết Cu²⁺.',
    ],
    coreExplanation: 'Khi giải điện phân dung dịch hỗn hợp Cu²⁺/Na⁺ và Cl⁻/SO₄²⁻, luôn viết riêng nửa phản ứng ở Cathode và Anode rồi so sánh số mol electron nₑ = (I·t)/F.',
  },
  {
    id: 'drl_12_41', gameId: 'drill', grade: 12, chapterId: 'k12_c7', difficulty: 3,
    title: 'Quy luật ngược chiều Độ tan M(OH)₂ vs MSO₄ của kim loại nhóm IIA',
    topic: 'Ch. 7: Quy luật độ tan Nhóm IIA',
    q: 'Đi từ Mg²⁺ đến Ba²⁺ trong nhóm IIA (Mg, Ca, Sr, Ba), độ tan trong nước ở nhiệt độ thường của các hydroxide M(OH)₂ và muối sulfate MSO₄ biến đổi như thế nào?',
    options: [
      'Độ tan M(OH)₂ TĂNG dần (Mg(OH)₂ ↓ → Ba(OH)₂ tan tốt); nhưng độ tan MSO₄ lại GIẢM dần (MgSO₄ tan → BaSO₄ ↓)',
      'Cả M(OH)₂ và MSO₄ đều tăng dần độ tan từ Mg đến Ba',
      'Cả M(OH)₂ và MSO₄ đều giảm dần độ tan từ Mg đến Ba',
      'Độ tan M(OH)₂ giảm dần; độ tan MSO₄ tăng dần',
    ],
    ans: 0,
    misconception: 'Rất nhiều bạn nhầm chiều độ tan MSO₄ tăng giống M(OH)₂. Nhớ cặp đối lập nổi tiếng: Mg(OH)₂ kết tủa trắng, Ba(OH)₂ tan tốt tạo kiềm mạnh; ngược lại MgSO₄ tan tốt, CaSO₄ ít tan (thạch cao), BaSO₄ hầu như không tan.',
    stepByStepHint: [
      'So sánh cặp đối xứng để suy ra toàn dãy: Ba(OH)₂ TAN nhưng BaSO₄ KẾT TỦA.',
      'Mg(OH)₂ KẾT TỦA nhưng MgSO₄ TAN ⇒ hai dãy biến thiên ngược chiều nhau.',
    ],
    coreExplanation: 'Sự ngược chiều giữa độ tan hydroxide (tăng) và sulfate (giảm) giải thích vì sao dùng Ba(OH)₂ (hoặc BaCl₂) nhận biết ion SO₄²⁻, còn dùng NaOH tách được ion Mg²⁺ ra khỏi nước cứng.',
  },
  // Game 10: Phòng Lab Nhận biết & Thuốc thử (8 bài lớp 12)
  {
    id: 'lab_12_1', gameId: 'lab', grade: 12, chapterId: 'k12_c2', title: 'Phân biệt Glucose và Saccharose',
    prompt: 'Phân biệt 2 dung dịch đường mất nhãn: Glucose và Saccharose.',
    reagents: ['Thuốc thử Tollens [Ag(NH₃)₂]OH', 'Cu(OH)₂ nhiệt độ thường', 'Dung dịch I₂', 'Quỳ tím'],
    correctReagent: 'Thuốc thử Tollens [Ag(NH₃)₂]OH',
    tubes: [
      { substance: 'Glucose', correctPhenom: 'Tạo lớp bạc sáng bóng bám thành ống nghiệm', visual: { liquid: '#E2E8F0', precip: '#CBD5E1', gas: false, mirror: true, badge: 'Tráng bạc' } },
      { substance: 'Saccharose', correctPhenom: 'Không có hiện tượng tráng bạc', visual: { liquid: '#F1F5F9', precip: null, gas: false, mirror: false, badge: 'Không tráng bạc' } },
    ],
    phenomPool: ['Tạo lớp bạc sáng bóng bám thành ống nghiệm', 'Không có hiện tượng tráng bạc', 'Chuyển màu xanh tím', 'Tạo kết tủa trắng'],
    stepByStepHint: [
      'Cả glucose và saccharose đều hòa tan Cu(OH)₂ thành phức xanh lam ở nhiệt độ thường.',
      'Dùng thuốc thử Tollens đun nóng: chỉ glucose có nhóm –CHO nên tham gia phản ứng tráng bạc.'
    ],
    coreExplanation: 'Glucose tồn tại cân bằng mở vòng có nhóm –CHO tự do nên khử được [Ag(NH₃)₂]⁺ thành Ag↓; saccharose không còn nhóm –OH hemiacetal nên không mở vòng được.'
  },
  {
    id: 'lab_12_2', gameId: 'lab', grade: 12, chapterId: 'k12_c3', title: 'Phân biệt Aniline và Ethylamine',
    prompt: 'Phân biệt 2 ống nghiệm đựng: Aniline (C₆H₅NH₂) và Ethylamine (C₂H₅NH₂).',
    reagents: ['Nước Br₂', 'Dung dịch HCl', 'Dung dịch NaCl', 'Dung dịch I₂'],
    correctReagent: 'Nước Br₂',
    tubes: [
      { substance: 'Aniline', correctPhenom: 'Mất màu nước Br₂, tạo kết tủa trắng', visual: { liquid: '#F8FAFC', precip: '#FFFFFF', gas: false, mirror: false, badge: '↓ Trắng' } },
      { substance: 'Ethylamine', correctPhenom: 'Không tạo kết tủa trắng với nước Br₂', visual: { liquid: '#FED7AA', precip: null, gas: false, mirror: false, badge: 'Không ↓ trắng' } },
    ],
    phenomPool: ['Mất màu nước Br₂, tạo kết tủa trắng', 'Không tạo kết tủa trắng với nước Br₂', 'Sủi bọt khí CO₂', 'Tạo phức màu tím'],
    stepByStepHint: [
      'Aniline có vòng benzene gắn trực tiếp nhóm –NH₂ (giống cấu trúc phenol).',
      'Nhỏ nước Br₂ vào: aniline lập tức tạo kết tủa trắng 2,4,6-tribromoaniline.'
    ],
    coreExplanation: 'Nhóm –NH₂ đẩy electron vào vòng benzene bằng hiệu ứng liên hợp làm tăng mạnh mật độ e tại vị trí ortho, para, giúp aniline dễ thế bromine tạo kết tủa trắng.'
  },
  {
    id: 'lab_12_3', gameId: 'lab', grade: 12, chapterId: 'k12_c3', title: 'Phản ứng màu Biuret: Tripeptide vs Dipeptide',
    prompt: 'Phân biệt 2 dung dịch peptide mất nhãn: Gly–Ala–Val (tripeptide) và Gly–Ala (dipeptide).',
    reagents: ['Cu(OH)₂ trong môi trường kiềm', 'Quỳ tím', 'Dung dịch BaCl₂', 'Dung dịch I₂'],
    correctReagent: 'Cu(OH)₂ trong môi trường kiềm',
    tubes: [
      { substance: 'Gly–Ala–Val', correctPhenom: 'Tạo dung dịch phức màu tím đặc trưng (Biuret)', visual: { liquid: '#7E22CE', precip: null, gas: false, mirror: false, badge: 'Tím Biuret' } },
      { substance: 'Gly–Ala', correctPhenom: 'Không tạo màu tím Biuret', visual: { liquid: '#E0F2FE', precip: '#38BDF8', gas: false, mirror: false, badge: 'Không tím' } },
    ],
    phenomPool: ['Tạo dung dịch phức màu tím đặc trưng (Biuret)', 'Không tạo màu tím Biuret', 'Tạo lớp bạc sáng bóng', 'Tạo kết tủa vàng đậm'],
    stepByStepHint: [
      'Điều kiện phản ứng màu Biuret: peptide phải có từ 2 liên kết peptide trở lên (từ tripeptide trở lên).',
      'Gly–Ala–Val có 2 liên kết peptide nên cho phức màu tím với Cu(OH)₂/OH⁻; dipeptide Gly–Ala chỉ có 1 liên kết peptide.'
    ],
    coreExplanation: 'Các peptide có ≥ 2 liên kết –CO–NH– (tripeptide trở lên và protein) tạo phức phối trí màu tím với ion Cu²⁺ trong môi trường kiềm (phản ứng màu Biuret).'
  },
  {
    id: 'lab_12_4', gameId: 'lab', grade: 12, chapterId: 'k12_c7', title: 'Nhận biết Nước cứng và Nước mềm',
    prompt: 'Phân biệt 2 mẫu nước: Nước cứng (chứa nhiều Ca²⁺, Mg²⁺) và Nước mềm.',
    reagents: ['Dung dịch Na₂CO₃', 'Dung dịch HCl', 'Quỳ tím', 'Dung dịch NaCl'],
    correctReagent: 'Dung dịch Na₂CO₃',
    tubes: [
      { substance: 'Nước cứng', correctPhenom: 'Xuất hiện kết tủa trắng đục (CaCO₃, MgCO₃)', visual: { liquid: '#F8FAFC', precip: '#E2E8F0', gas: false, mirror: false, badge: '↓ Trắng đục' } },
      { substance: 'Nước mềm', correctPhenom: 'Dung dịch vẫn trong suốt, không kết tủa', visual: { liquid: '#E0F2FE', precip: null, gas: false, mirror: false, badge: 'Trong suốt' } },
    ],
    phenomPool: ['Xuất hiện kết tủa trắng đục (CaCO₃, MgCO₃)', 'Dung dịch vẫn trong suốt, không kết tủa', 'Chuyển màu xanh tím', 'Sủi bọt khí H₂'],
    stepByStepHint: [
      'Nước cứng chứa hàm lượng lớn ion Ca²⁺ và Mg²⁺.',
      'Dùng Na₂CO₃ (soda): ion CO₃²⁻ kết tủa cả Ca²⁺ và Mg²⁺ thành CaCO₃↓, MgCO₃↓ màu trắng (đồng thời làm mềm mọi loại nước cứng).'
    ],
    coreExplanation: 'Na₂CO₃ cung cấp ion CO₃²⁻ kết hợp với Ca²⁺, Mg²⁺ tạo muối carbonate ít tan, vừa giúp nhận biết vừa là hóa chất làm mềm được cả nước cứng tạm thời lẫn vĩnh cửu.'
  },
  {
    id: 'lab_12_5', gameId: 'lab', grade: 12, chapterId: 'k12_c2', title: 'Phân biệt Glucose, Saccharose và Hồ tinh bột',
    prompt: 'Phân biệt 3 dung dịch Carbohydrate mất nhãn chỉ bằng 1 thuốc thử: Glucose, Saccharose và Hồ tinh bột.',
    reagents: ['Cu(OH)₂/OH⁻ (t° thường rồi đun nóng)', 'Quỳ tím', 'Dung dịch BaCl₂', 'Dung dịch HCl'],
    correctReagent: 'Cu(OH)₂/OH⁻ (t° thường rồi đun nóng)',
    tubes: [
      { substance: 'Glucose', correctPhenom: 'Tan thành dd xanh lam, đun nóng tạo ↓ đỏ gạch Cu₂O', visual: { liquid: '#FED7AA', precip: '#DC2626', gas: false, mirror: false, badge: 'Xanh → ↓ Đỏ gạch' } },
      { substance: 'Saccharose', correctPhenom: 'Tan thành dd xanh lam, đun nóng KHÔNG tạo ↓ đỏ gạch', visual: { liquid: '#1D4ED8', precip: null, gas: false, mirror: false, badge: 'dd Xanh lam' } },
      { substance: 'Hồ tinh bột', correctPhenom: 'Không hòa tan Cu(OH)₂ ở t° thường', visual: { liquid: '#E0F2FE', precip: '#38BDF8', gas: false, mirror: false, badge: 'Không tan' } },
    ],
    phenomPool: ['Tan thành dd xanh lam, đun nóng tạo ↓ đỏ gạch Cu₂O', 'Tan thành dd xanh lam, đun nóng KHÔNG tạo ↓ đỏ gạch', 'Không hòa tan Cu(OH)₂ ở t° thường', 'Tạo phức màu tím Biuret'],
    stepByStepHint: [
      'Ở t° thường: Glucose và Saccharose có nhiều –OH kề nhau nên hòa tan Cu(OH)₂ thành dung dịch xanh lam; hồ tinh bột không tan.',
      'Đun nóng hai ống xanh lam: chỉ Glucose có nhóm –CHO khử Cu(OH)₂ tạo kết tủa đỏ gạch Cu₂O.'
    ],
    coreExplanation: 'Dùng Cu(OH)₂ trong môi trường kiềm kết hợp nhiệt độ cho phép phân biệt trọn vẹn cả 3 đại diện monosaccharide, disaccharide và polysaccharide chỉ trong một thuốc thử.'
  },
  {
    id: 'lab_12_6', gameId: 'lab', grade: 12, chapterId: 'k12_c3', title: 'Phân biệt Amino acid: Gly, Lys và Glu',
    prompt: 'Phân biệt 3 dung dịch amino acid không màu mất nhãn: Glycine (Gly), Lysine (Lys) và Glutamic acid (Glu).',
    reagents: ['Quỳ tím', 'Dung dịch AgNO₃', 'Nước Br₂', 'Dung dịch I₂'],
    correctReagent: 'Quỳ tím',
    tubes: [
      { substance: 'Gly', correctPhenom: 'Quỳ tím không đổi màu (trung tính)', visual: { liquid: '#EDE9FE', precip: null, gas: false, mirror: false, badge: 'Không đổi màu' } },
      { substance: 'Lys', correctPhenom: 'Làm quỳ tím hóa xanh (môi trường base)', visual: { liquid: '#93C5FD', precip: null, gas: false, mirror: false, badge: 'Hóa xanh' } },
      { substance: 'Glu', correctPhenom: 'Làm quỳ tím hóa đỏ (môi trường acid)', visual: { liquid: '#FCA5A5', precip: null, gas: false, mirror: false, badge: 'Hóa đỏ' } },
    ],
    phenomPool: ['Quỳ tím không đổi màu (trung tính)', 'Làm quỳ tím hóa xanh (môi trường base)', 'Làm quỳ tím hóa đỏ (môi trường acid)', 'Tạo kết tủa trắng'],
    stepByStepHint: [
      'So sánh số nhóm –NH₂ (base) và nhóm –COOH (acid) trong từng amino acid.',
      'Gly (1:1 → không đổi màu), Lys (2 –NH₂ : 1 –COOH → hóa xanh), Glu (1 –NH₂ : 2 –COOH → hóa đỏ).'
    ],
    coreExplanation: 'Tính acid–base của dung dịch α-amino acid phụ thuộc trực tiếp vào tương quan số lượng nhóm chức –COOH và –NH₂ trong phân tử.'
  },
  {
    id: 'lab_12_7', gameId: 'lab', grade: 12, chapterId: 'k12_c7', title: 'Phân biệt Nước cứng tạm thời & Vĩnh cửu',
    prompt: 'Phân biệt 2 mẫu nước cứng: Nước cứng tạm thời (chứa Ca(HCO₃)₂) và Nước cứng vĩnh cửu (chứa CaCl₂).',
    reagents: ['Đun sôi (nhiệt độ)', 'Quỳ tím', 'Dung dịch NaCl', 'Dung dịch I₂'],
    correctReagent: 'Đun sôi (nhiệt độ)',
    tubes: [
      { substance: 'Nước cứng tạm thời', correctPhenom: 'Có kết tủa trắng (CaCO₃) và bọt khí CO₂', visual: { liquid: '#F8FAFC', precip: '#FFFFFF', gas: true, mirror: false, badge: '↓ CaCO₃ + ↑ CO₂' } },
      { substance: 'Nước cứng vĩnh cửu', correctPhenom: 'Không xuất hiện kết tủa, nước vẫn trong', visual: { liquid: '#E0F2FE', precip: null, gas: false, mirror: false, badge: 'Không ↓' } },
    ],
    phenomPool: ['Có kết tủa trắng (CaCO₃) và bọt khí CO₂', 'Không xuất hiện kết tủa, nước vẫn trong', 'Xuất hiện kết tủa nâu đỏ', 'Chuyển màu xanh tím'],
    stepByStepHint: [
      'Nước cứng tạm thời chứa anion HCO₃⁻ dễ bị nhiệt phân khi đun sôi: Ca(HCO₃)₂ —(t°)→ CaCO₃↓ + CO₂↑ + H₂O.',
      'Nước cứng vĩnh cửu chứa Cl⁻, SO₄²⁻ bền nhiệt nên không tạo kết tủa khi đun sôi.'
    ],
    coreExplanation: 'Phản ứng nhiệt phân Ca(HCO₃)₂ giải thích hiện tượng đóng cặn trắng dưới đáy ấm đun nước và cách làm mềm nước cứng tạm thời bằng đun sôi.'
  },
  {
    id: 'lab_12_8', gameId: 'lab', grade: 12, chapterId: 'k12_c8', title: 'Nhận biết ion chuyển tiếp: Fe²⁺, Fe³⁺, Cu²⁺',
    prompt: 'Phân biệt 3 dung dịch muối kim loại chuyển tiếp: FeSO₄ (Fe²⁺), FeCl₃ (Fe³⁺) và CuSO₄ (Cu²⁺).',
    reagents: ['Dung dịch NaOH', 'Dung dịch HCl', 'Dung dịch NaCl', 'Nước cất'],
    correctReagent: 'Dung dịch NaOH',
    tubes: [
      { substance: 'FeSO₄ (Fe²⁺)', correctPhenom: 'Kết tủa trắng xanh Fe(OH)₂, hóa nâu dần trong không khí', visual: { liquid: '#ECFDF5', precip: '#86EFAC', gas: false, mirror: false, badge: '↓ Trắng xanh' } },
      { substance: 'FeCl₃ (Fe³⁺)', correctPhenom: 'Kết tủa nâu đỏ Fe(OH)₃ ngay lập tức', visual: { liquid: '#FEF3C7', precip: '#9A3412', gas: false, mirror: false, badge: '↓ Nâu đỏ' } },
      { substance: 'CuSO₄ (Cu²⁺)', correctPhenom: 'Kết tủa xanh lam Cu(OH)₂', visual: { liquid: '#DBEAFE', precip: '#2563EB', gas: false, mirror: false, badge: '↓ Xanh lam' } },
    ],
    phenomPool: ['Kết tủa trắng xanh Fe(OH)₂, hóa nâu dần trong không khí', 'Kết tủa nâu đỏ Fe(OH)₃ ngay lập tức', 'Kết tủa xanh lam Cu(OH)₂', 'Sủi bọt khí không màu'],
    stepByStepHint: [
      'Nhỏ dung dịch kiềm NaOH vào cả 3 ống nghiệm để tạo các hydroxide không tan có màu sắc đặc trưng.',
      'Fe(OH)₂ trắng xanh (dễ bị O₂ không khí oxi hóa thành nâu đỏ), Fe(OH)₃ nâu đỏ, Cu(OH)₂ xanh lam.'
    ],
    coreExplanation: 'Các ion kim loại chuyển tiếp dãy thứ nhất (Fe²⁺, Fe³⁺, Cu²⁺) có phân lớp 3d chưa bão hòa nên các hydroxide kết tủa với OH⁻ đều có màu sắc đặc trưng, dễ nhận biết bằng dung dịch kiềm.'
  },
  {
    id: 'lab_12_9', gameId: 'lab', grade: 12, chapterId: 'k12_c8', title: 'Thế phối tử Cu²⁺: Phân biệt dung dịch NH₃ và NaOH dư',
    prompt: 'Dùng dung dịch chứa phức [Cu(H₂O)₆]²⁺ (CuSO₄ xanh lam nhạt) nhỏ từ từ đến dư để phân biệt 2 lọ dung dịch base mất nhãn: Dung dịch NH₃ đặc và Dung dịch NaOH.',
    reagents: ['Dung dịch CuSO₄ nhỏ từ từ đến dư', 'Quỳ tím', 'Dung dịch NaCl', 'Nước cất'],
    correctReagent: 'Dung dịch CuSO₄ nhỏ từ từ đến dư',
    tubes: [
      { substance: 'Dung dịch NH₃ dư', correctPhenom: 'Tạo ↓ xanh nhạt rồi TAN tạo phức [Cu(NH₃)₄(H₂O)₂]²⁺ xanh lam đậm', visual: { liquid: '#1E3A8A', precip: null, gas: false, mirror: false, badge: 'Phức xanh đậm' } },
      { substance: 'Dung dịch NaOH dư', correctPhenom: 'Tạo ↓ xanh lam Cu(OH)₂ KHÔNG tan trong kiềm dư', visual: { liquid: '#DBEAFE', precip: '#2563EB', gas: false, mirror: false, badge: '↓ Cu(OH)₂' } },
    ],
    phenomPool: [
      'Tạo ↓ xanh nhạt rồi TAN tạo phức [Cu(NH₃)₄(H₂O)₂]²⁺ xanh lam đậm',
      'Tạo ↓ xanh lam Cu(OH)₂ KHÔNG tan trong kiềm dư',
      'Tạo phức màu tím Biuret',
      'Sủi bọt khí không màu',
    ],
    stepByStepHint: [
      'Cả NH₃ và NaOH đều làm quỳ tím hóa xanh và đều tạo kết tủa Cu(OH)₂ ban đầu với Cu²⁺.',
      'NH₃ dư tiếp tục xảy ra phản ứng thế phối tử hòa tan kết tủa thành phức [Cu(NH₃)₄(H₂O)₂]²⁺ xanh lam thẫm; NaOH dư thì không.',
    ],
    coreExplanation: 'Phản ứng thế 4 phân tử H₂O bằng 4 phân tử NH₃ tạo phức [Cu(NH₃)₄(H₂O)₂]²⁺ bền và tan tốt trong nước là phản ứng quen thuộc minh họa sự chuyển hóa phức chất ở Hóa 12 KNTT.'
  },
  // Game 11: Pin điện hóa (5 bài) + Điện phân (5 bài) + Phức chất (4 bài) = 14 bài lớp 12
  {
    id: 'el_12_1', gameId: 'electro_eq', mode: 'galvanic', grade: 12, chapterId: 'k12_c5', title: 'Pin Galvani: Zn – Cu (E°pin = 1,10 V)',
    pairA: { metal: 'Zn', ion: 'Zn²⁺', e0: -0.76, label: 'E°(Zn²⁺/Zn) = -0,76 V' },
    pairB: { metal: 'Cu', ion: 'Cu²⁺', e0: +0.34, label: 'E°(Cu²⁺/Cu) = +0,34 V' },
    correctAnode: 'Zn', correctCathode: 'Cu', correctFlow: 'Zn → Cu',
    ePinOptions: ['0,42 V', '1,10 V', '-1,10 V', '0,76 V'], correctEPin: '1,10 V',
    stepByStepHint: [
      'So sánh E°: -0,76 V < +0,34 V ⇒ Zn là Anode (-), Cu là Cathode (+).',
      'Dòng electron chạy mạch ngoài từ cực âm (Zn) sang cực dương (Cu).',
      'Tính E°pin = E°(Cathode) - E°(Anode) = 0,34 - (-0,76) = 1,10 V.'
    ],
    coreExplanation: 'Kim loại có thế điện cực chuẩn nhỏ hơn (Zn) có tính khử mạnh hơn nên bị oxi hóa ở Anode (-), nhường electron qua dây dẫn sang Cathode (+) để khử Cu²⁺ thành Cu.'
  },
  {
    id: 'el_12_2', gameId: 'electro_eq', mode: 'galvanic', grade: 12, chapterId: 'k12_c5', title: 'Pin Galvani: Fe – Ag (E°pin = 1,24 V)',
    pairA: { metal: 'Fe', ion: 'Fe²⁺', e0: -0.44, label: 'E°(Fe²⁺/Fe) = -0,44 V' },
    pairB: { metal: 'Ag', ion: 'Ag⁺', e0: +0.80, label: 'E°(Ag⁺/Ag) = +0,80 V' },
    correctAnode: 'Fe', correctCathode: 'Ag', correctFlow: 'Fe → Ag',
    ePinOptions: ['0,36 V', '1,24 V', '0,80 V', '1,44 V'], correctEPin: '1,24 V',
    stepByStepHint: [
      'So sánh E°: -0,44 V < +0,80 V ⇒ Fe là Anode (-), Ag là Cathode (+).',
      'Electron chuyển từ Fe sang Ag; E°pin = 0,80 - (-0,44) = 1,24 V.'
    ],
    coreExplanation: 'Trong pin Fe–Ag, quá trình tự phát là Fe + 2Ag⁺ → Fe²⁺ + 2Ag; sức điện động chuẩn luôn dương và bằng hiệu thế khử chuẩn của cực dương trừ cực âm.'
  },
  {
    id: 'el_12_8', gameId: 'electro_eq', mode: 'galvanic', grade: 12, chapterId: 'k12_c5', title: 'Pin Galvani: Mg – Cu (E°pin = 2,70 V)',
    pairA: { metal: 'Mg', ion: 'Mg²⁺', e0: -2.36, label: 'E°(Mg²⁺/Mg) = -2,36 V' },
    pairB: { metal: 'Cu', ion: 'Cu²⁺', e0: +0.34, label: 'E°(Cu²⁺/Cu) = +0,34 V' },
    correctAnode: 'Mg', correctCathode: 'Cu', correctFlow: 'Mg → Cu',
    ePinOptions: ['2,02 V', '2,70 V', '2,36 V', '-2,70 V'], correctEPin: '2,70 V',
    stepByStepHint: [
      'So sánh E°: -2,36 V < +0,34 V ⇒ Mg là Anode (-), Cu là Cathode (+).',
      'Dòng electron chạy từ Mg sang Cu; E°pin = 0,34 - (-2,36) = 2,70 V.'
    ],
    coreExplanation: 'Chênh lệch thế điện cực chuẩn giữa Mg và Cu rất lớn nên pin Mg–Cu tạo sức điện động chuẩn cao tới 2,70 V.'
  },
  {
    id: 'el_12_9', gameId: 'electro_eq', mode: 'galvanic', grade: 12, chapterId: 'k12_c5', title: 'Pin Galvani: Zn – Ag (E°pin = 1,56 V)',
    pairA: { metal: 'Zn', ion: 'Zn²⁺', e0: -0.76, label: 'E°(Zn²⁺/Zn) = -0,76 V' },
    pairB: { metal: 'Ag', ion: 'Ag⁺', e0: +0.80, label: 'E°(Ag⁺/Ag) = +0,80 V' },
    correctAnode: 'Zn', correctCathode: 'Ag', correctFlow: 'Zn → Ag',
    ePinOptions: ['0,04 V', '1,56 V', '0,80 V', '1,10 V'], correctEPin: '1,56 V',
    stepByStepHint: [
      'So sánh E°: -0,76 V < +0,80 V ⇒ Zn là Anode (-), Ag là Cathode (+).',
      'Tính E°pin = E°(Ag⁺/Ag) - E°(Zn²⁺/Zn) = 0,80 - (-0,76) = 1,56 V.'
    ],
    coreExplanation: 'Lưu ý quan trọng: Dù phản ứng tổng là Zn + 2Ag⁺ → Zn²⁺ + 2Ag (nhân đôi bán phản ứng Ag⁺/Ag), giá trị thế điện cực chuẩn E° KHÔNG nhân đôi khi tính E°pin.'
  },
  {
    id: 'el_12_10', gameId: 'electro_eq', mode: 'galvanic', grade: 12, chapterId: 'k12_c5', title: 'Pin Galvani: Al – Ni (Cả 2 E° đều âm)',
    pairA: { metal: 'Al', ion: 'Al³⁺', e0: -1.66, label: 'E°(Al³⁺/Al) = -1,66 V' },
    pairB: { metal: 'Ni', ion: 'Ni²⁺', e0: -0.26, label: 'E°(Ni²⁺/Ni) = -0,26 V' },
    correctAnode: 'Al', correctCathode: 'Ni', correctFlow: 'Al → Ni',
    ePinOptions: ['1,92 V', '1,40 V', '-1,40 V', '1,66 V'], correctEPin: '1,40 V',
    stepByStepHint: [
      'Cẩn thận dấu âm: -1,66 V < -0,26 V ⇒ Al là Anode (-), Ni là Cathode (+).',
      'E°pin = E°(Ni²⁺/Ni) - E°(Al³⁺/Al) = (-0,26) - (-1,66) = +1,40 V.'
    ],
    coreExplanation: 'Ngay cả khi cả hai thế điện cực chuẩn đều mang giá trị âm, cặp có E° lớn hơn (-0,26 V) vẫn đóng vai trò Cathode (+) để sức điện động E°pin luôn dương.'
  },
  {
    id: 'el_12_17', gameId: 'electro_eq', mode: 'galvanic', grade: 12, chapterId: 'k12_c5', difficulty: 3,
    title: 'Pin Galvani: Fe – Cu (E°pin = 0,78 V)',
    pairA: { metal: 'Fe', ion: 'Fe²⁺', e0: -0.44, label: 'E°(Fe²⁺/Fe) = -0,44 V' },
    pairB: { metal: 'Cu', ion: 'Cu²⁺', e0: +0.34, label: 'E°(Cu²⁺/Cu) = +0,34 V' },
    correctAnode: 'Fe', correctCathode: 'Cu', correctFlow: 'Fe → Cu',
    ePinOptions: ['0,10 V', '0,78 V', '-0,78 V', '0,44 V'], correctEPin: '0,78 V',
    stepByStepHint: [
      'E°(Fe²⁺/Fe) = -0,44 V < E°(Cu²⁺/Cu) = +0,34 V ⇒ Fe là Anode (-) bị ăn mòn, Cu là Cathode (+).',
      'Cẩn thận dấu âm: E°pin = (+0,34) - (-0,44) = +0,78 V (không lấy 0,34 - 0,44).',
    ],
    coreExplanation: 'Pin Fe–Cu cũng mô phỏng cơ chế ăn mòn điện hóa khi nối sắt với đồng: sắt có thế điện cực nhỏ hơn trở thành cực âm (anode) bị oxi hóa trước thành Fe²⁺.',
  },
  {
    id: 'el_12_3', gameId: 'electro_eq', mode: 'electrolysis', grade: 12, chapterId: 'k12_c5', title: 'Điện phân dd NaCl (có màng ngăn)',
    system: 'Điện phân dung dịch NaCl bão hòa (điện cực trơ, có màng ngăn xốp)',
    cathodeOptions: ['Khí H₂ (và ion OH⁻)', 'Kim loại Na', 'Khí Cl₂', 'Khí O₂'],
    correctCathode: 'Khí H₂ (và ion OH⁻)',
    anodeOptions: ['Khí Cl₂', 'Khí O₂ (và ion H⁺)', 'Kim loại Na', 'Khí H₂'],
    correctAnode: 'Khí Cl₂',
    overallEq: '2NaCl + 2H₂O —(đpdd, cmn)→ 2NaOH + H₂↑ + Cl₂↑',
    stepByStepHint: [
      'Tại Cathode (-): Na⁺ rất khó bị khử trong nước nên H₂O bị khử tạo khí H₂ và OH⁻.',
      'Tại Anode (+): ion Cl⁻ dễ bị oxi hóa hơn H₂O nên tạo khí Cl₂ màu vàng lục.'
    ],
    coreExplanation: 'Quy trình công nghiệp Chlor–Alkali: nước bị khử ở cực âm tạo NaOH + H₂, còn Cl⁻ bị oxi hóa ở cực dương tạo Cl₂; màng ngăn tránh Cl₂ phản ứng với NaOH.'
  },
  {
    id: 'el_12_4', gameId: 'electro_eq', mode: 'electrolysis', grade: 12, chapterId: 'k12_c5', title: 'Điện phân dd CuSO₄ (điện cực trơ)',
    system: 'Điện phân dung dịch CuSO₄ (điện cực graphite trơ)',
    cathodeOptions: ['Kim loại Cu bám lên cực âm', 'Khí H₂', 'Khí SO₂', 'Khí O₂'],
    correctCathode: 'Kim loại Cu bám lên cực âm',
    anodeOptions: ['Khí O₂ (và ion H⁺)', 'Khí SO₂', 'Khí H₂', 'Kim loại Cu'],
    correctAnode: 'Khí O₂ (và ion H⁺)',
    overallEq: '2CuSO₄ + 2H₂O —(đpdd)→ 2Cu↓ + O₂↑ + 2H₂SO₄',
    stepByStepHint: [
      'Tại Cathode (-): Cu²⁺ có thế điện cực dương nên bị khử trước H₂O tạo lớp Cu màu đỏ.',
      'Tại Anode (+): gốc SO₄²⁻ không bị điện phân nên H₂O bị oxi hóa sinh khí O₂ và H⁺.'
    ],
    coreExplanation: 'Cation kim loại sau Al (như Cu²⁺) ưu tiên nhận electron tạo kim loại ở cathode; các anion gốc acid có oxygen (SO₄²⁻, NO₃⁻) bền nên nước bị oxi hóa ở anode tạo O₂.'
  },
  {
    id: 'el_12_5', gameId: 'electro_eq', mode: 'electrolysis', grade: 12, chapterId: 'k12_c6', title: 'Điện phân nóng chảy Al₂O₃',
    system: 'Điện phân nóng chảy Al₂O₃ (có mặt cryolite Na₃AlF₆)',
    cathodeOptions: ['Kim loại Al nóng chảy', 'Khí H₂', 'Khí O₂', 'Kim loại Na'],
    correctCathode: 'Kim loại Al nóng chảy',
    anodeOptions: ['Khí O₂ (ăn mòn cực than tạo CO₂)', 'Khí F₂', 'Kim loại Al', 'Khí H₂'],
    correctAnode: 'Khí O₂ (ăn mòn cực than tạo CO₂)',
    overallEq: '2Al₂O₃ —(đpnc, cryolite)→ 4Al + 3O₂↑',
    stepByStepHint: [
      'Không có nước nên tại Cathode (-): Al³⁺ nhận 3e thành Al nóng chảy.',
      'Tại Anode (+): ion O²⁻ nhường electron tạo khí O₂.'
    ],
    coreExplanation: 'Nhôm là kim loại hoạt động mạnh nên chỉ điều chế bằng điện phân nóng chảy Al₂O₃; thêm cryolite giúp hạ nhiệt độ nóng chảy từ ~2050 °C xuống khoảng 950 °C và tăng độ dẫn điện.'
  },
  {
    id: 'el_12_11', gameId: 'electro_eq', mode: 'electrolysis', grade: 12, chapterId: 'k12_c5', title: 'Điện phân nóng chảy NaCl',
    system: 'Điện phân nóng chảy muối ăn NaCl khan (t° ≈ 801 °C)',
    cathodeOptions: ['Kim loại Na nóng chảy', 'Khí H₂ (và NaOH)', 'Khí Cl₂', 'Khí O₂'],
    correctCathode: 'Kim loại Na nóng chảy',
    anodeOptions: ['Khí Cl₂ (vàng lục)', 'Khí O₂', 'Kim loại Na', 'Khí H₂'],
    correctAnode: 'Khí Cl₂ (vàng lục)',
    overallEq: '2NaCl —(đpnc)→ 2Na + Cl₂↑',
    stepByStepHint: [
      'Vì là điện phân NÓNG CHẢY (không có nước) nên ion Na⁺ bị khử trực tiếp ở Cathode (-) tạo Na.',
      'Tại Anode (+): ion Cl⁻ bị oxi hóa thành khí Cl₂.'
    ],
    coreExplanation: 'Để điều chế kim loại kiềm mạnh như Na, K phải điện phân nóng chảy muối halide khan để tránh nước giành phản ứng khử ở cathode.'
  },
  {
    id: 'el_12_12', gameId: 'electro_eq', mode: 'electrolysis', grade: 12, chapterId: 'k12_c5', title: 'Điện phân dd AgNO₃ (điện cực trơ)',
    system: 'Điện phân dung dịch AgNO₃ (điện cực graphite trơ)',
    cathodeOptions: ['Kim loại Ag bám lên cực âm', 'Khí H₂', 'Khí NO₂', 'Khí O₂'],
    correctCathode: 'Kim loại Ag bám lên cực âm',
    anodeOptions: ['Khí O₂ (và ion H⁺ tạo HNO₃)', 'Khí NO₂', 'Kim loại Ag', 'Khí H₂'],
    correctAnode: 'Khí O₂ (và ion H⁺ tạo HNO₃)',
    overallEq: '4AgNO₃ + 2H₂O —(đpdd)→ 4Ag↓ + O₂↑ + 4HNO₃',
    stepByStepHint: [
      'Tại Cathode (-): Ag⁺ có thế điện cực rất dương (+0,80 V) nên bị khử ngay thành kim loại Ag.',
      'Tại Anode (+): anion NO₃⁻ không bị oxi hóa trong nước nên H₂O bị oxi hóa tạo O₂↑ và H⁺.'
    ],
    coreExplanation: 'Điện phân dung dịch muối kim loại yếu với gốc acid có oxygen (CuSO₄, AgNO₃) luôn thu được kim loại ở cathode, khí O₂ ở anode và acid tương ứng trong dung dịch.'
  },
  {
    id: 'el_12_6', gameId: 'electro_eq', mode: 'complex', grade: 12, chapterId: 'k12_c8', title: 'Phức chất: [Cu(H₂O)₆]²⁺ (Bát diện)',
    formula: '[Cu(H₂O)₆]²⁺', shape: 'octahedral', colorHex: '#2563EB',
    centralOptions: ['Cu²⁺', 'H₂O', 'O²⁻', 'Cu⁺'], correctCentral: 'Cu²⁺',
    ligandOptions: ['H₂O (6 phối tử)', 'OH⁻ (6 phối tử)', 'NH₃ (6 phối tử)', 'Cl⁻ (4 phối tử)'], correctLigand: 'H₂O (6 phối tử)',
    geomOptions: ['Bát diện (Octahedral)', 'Đường thẳng (Linear)', 'Tứ diện (Tetrahedral)', 'Vuông phẳng (Square planar)'], correctGeom: 'Bát diện (Octahedral)',
    stepByStepHint: [
      'Trong công thức [Cu(H₂O)₆]²⁺: ion kim loại chuyển tiếp Cu²⁺ là nguyên tử trung tâm.',
      '6 phân tử trung hòa H₂O là phối tử tạo liên kết cho–nhận với Cu²⁺ ⇒ số phối trí 6 ⇒ dạng bát diện.'
    ],
    coreExplanation: 'Trong dung dịch nước, ion Cu²⁺ không tồn tại trần trụi mà liên kết cho–nhận với 6 phân tử H₂O tạo phức aqua [Cu(H₂O)₆]²⁺ dạng bát diện có màu xanh lam đặc trưng.'
  },
  {
    id: 'el_12_7', gameId: 'electro_eq', mode: 'complex', grade: 12, chapterId: 'k12_c8', title: 'Phức chất: [Ag(NH₃)₂]⁺ (Đường thẳng)',
    formula: '[Ag(NH₃)₂]⁺', shape: 'linear', colorHex: '#475569',
    centralOptions: ['Ag⁺', 'NH₃', 'N³⁻', 'Ag²⁺'], correctCentral: 'Ag⁺',
    ligandOptions: ['NH₃ (2 phối tử)', 'H₂O (2 phối tử)', 'OH⁻ (2 phối tử)', 'Cl⁻ (2 phối tử)'], correctLigand: 'NH₃ (2 phối tử)',
    geomOptions: ['Đường thẳng (Linear)', 'Bát diện (Octahedral)', 'Tứ diện (Tetrahedral)', 'Vuông phẳng (Square planar)'], correctGeom: 'Đường thẳng (Linear)',
    stepByStepHint: [
      'Ion Ag⁺ là nguyên tử trung tâm; 2 phân tử NH₃ (trung hòa điện) là phối tử.',
      'Số phối trí bằng 2 ⇒ phức chất có dạng hình học đường thẳng (góc 180°).'
    ],
    coreExplanation: 'Cặp electron chưa liên kết trên nguyên tử N của 2 phân tử NH₃ tạo 2 liên kết cho–nhận với AO trống của Ag⁺ tạo phức [Ag(NH₃)₂]⁺ dạng thẳng (thành phần thuốc thử Tollens).'
  },
  {
    id: 'el_12_13', gameId: 'electro_eq', mode: 'complex', grade: 12, chapterId: 'k12_c8', title: 'Phức chất: [CoCl₄]²⁻ (Tứ diện)',
    formula: '[CoCl₄]²⁻', shape: 'tetrahedral', colorHex: '#1D4ED8',
    centralOptions: ['Co²⁺', 'Cl⁻', 'Co³⁺', 'Co⁰'], correctCentral: 'Co²⁺',
    ligandOptions: ['Cl⁻ (4 phối tử)', 'H₂O (4 phối tử)', 'NH₃ (4 phối tử)', 'Cl₂ (2 phối tử)'], correctLigand: 'Cl⁻ (4 phối tử)',
    geomOptions: ['Tứ diện (Tetrahedral)', 'Bát diện (Octahedral)', 'Đường thẳng (Linear)', 'Vuông phẳng (Square planar)'], correctGeom: 'Tứ diện (Tetrahedral)',
    stepByStepHint: [
      'Tổng điện tích phức là -2, có 4 phối tử Cl⁻ (mỗi phối tử -1) ⇒ điện tích ion trung tâm Co là +2 (Co²⁺).',
      '4 phối tử Cl⁻ kích thước lớn đẩy nhau tối đa quanh Co²⁺ tạo dạng hình học Tứ diện (màu xanh dương đậm).'
    ],
    coreExplanation: 'Khi thêm HCl đặc vào dung dịch muối Co²⁺ màu hồng ([Co(H₂O)₆]²⁺ bát diện), phối tử Cl⁻ thế H₂O chuyển sang phức tứ diện [CoCl₄]²⁻ màu xanh dương rất đặc trưng.'
  },
  {
    id: 'el_12_14', gameId: 'electro_eq', mode: 'complex', grade: 12, chapterId: 'k12_c8', title: 'Phức chất: [Pt(NH₃)₂Cl₂] (Vuông phẳng)',
    formula: '[Pt(NH₃)₂Cl₂]', shape: 'square_planar', colorHex: '#7C3AED',
    centralOptions: ['Pt²⁺', 'Pt⁴⁺', 'Cl⁻', 'NH₃'], correctCentral: 'Pt²⁺',
    ligandOptions: ['2 NH₃ và 2 Cl⁻ (4 phối tử)', '4 NH₃', '4 Cl⁻', '2 H₂O và 2 Cl⁻'], correctLigand: '2 NH₃ và 2 Cl⁻ (4 phối tử)',
    geomOptions: ['Vuông phẳng (Square planar)', 'Tứ diện (Tetrahedral)', 'Bát diện (Octahedral)', 'Đường thẳng (Linear)'], correctGeom: 'Vuông phẳng (Square planar)',
    stepByStepHint: [
      'Phức trung hòa điện gồm 2 NH₃ (0) và 2 Cl⁻ (-1) ⇒ nguyên tử trung tâm là Pt²⁺.',
      'Phức chất 4 phối trí của ion Pt²⁺ (cấu hình d⁸) có dạng hình học Vuông phẳng.'
    ],
    coreExplanation: 'Nhờ cấu trúc vuông phẳng, [Pt(NH₃)₂Cl₂] tồn tại 2 đồng phân hình học cis và trans; trong đó đồng phân cis (cisplatin) là thuốc hóa trị ung thư nổi tiếng.'
  },
  {
    id: 'el_12_15', gameId: 'electro_eq', mode: 'complex', grade: 12, chapterId: 'k12_c8', title: 'Phức chất: [Cu(NH₃)₄(H₂O)₂]²⁺ (Bát diện xanh đậm)',
    formula: '[Cu(NH₃)₄(H₂O)₂]²⁺', shape: 'octahedral', colorHex: '#1E3A8A',
    centerLabel: 'Cu²⁺',
    ligandLabels: ['H₂O', 'H₂O', 'NH₃', 'NH₃', 'NH₃', 'NH₃'],
    centralOptions: ['Cu²⁺', 'NH₃', 'H₂O', 'Cu⁺'], correctCentral: 'Cu²⁺',
    ligandOptions: ['4 NH₃ và 2 H₂O (6 phối tử)', '6 NH₃', '6 H₂O', '4 NH₃'], correctLigand: '4 NH₃ và 2 H₂O (6 phối tử)',
    geomOptions: ['Bát diện (Octahedral)', 'Tứ diện (Tetrahedral)', 'Vuông phẳng (Square planar)', 'Đường thẳng (Linear)'], correctGeom: 'Bát diện (Octahedral)',
    stepByStepHint: [
      'Sau khi nhỏ dư NH₃ vào [Cu(H₂O)₆]²⁺, 4 phân tử NH₃ thế chỗ 4 phân tử H₂O quanh Cu²⁺.',
      'Tổng số phối tử vẫn là 4 + 2 = 6 (cầu nội gồm 4 NH₃ và 2 H₂O) ⇒ dạng hình học Bát diện màu xanh lam thẫm.',
    ],
    coreExplanation: 'Trong thực tế, NH₃ chỉ thế thuận lợi 4 phối tử H₂O ở mặt phẳng xích đạo của phức aqua, tạo phức [Cu(NH₃)₄(H₂O)₂]²⁺ dạng bát diện có màu xanh lam thẫm đặc trưng (thuốc thử Schweizer).'
  },
  {
    id: 'el_12_16', gameId: 'electro_eq', mode: 'electrolysis', grade: 12, chapterId: 'k12_c5', difficulty: 4,
    title: 'Điện phân hỗn hợp CuSO₄ + NaCl (Giai đoạn 1)',
    system: 'Điện phân dung dịch chứa hỗn hợp CuSO₄ và NaCl (điện cực trơ, khi Cu²⁺ và Cl⁻ đều đang còn dư)',
    cathodeOptions: ['Kim loại Cu bám lên cực âm', 'Khí H₂ (và NaOH)', 'Kim loại Na', 'Khí O₂'],
    correctCathode: 'Kim loại Cu bám lên cực âm',
    anodeOptions: ['Khí Cl₂ (màu vàng lục)', 'Khí O₂ (và ion H⁺)', 'Khí SO₂', 'Khí H₂'],
    correctAnode: 'Khí Cl₂ (màu vàng lục)',
    overallEq: 'Cu²⁺ + 2Cl⁻ —(đpdd)→ Cu↓ + Cl₂↑   (giai đoạn 1)',
    stepByStepHint: [
      'Tại Cathode (-): Cu²⁺ có thế điện cực dương nên bị khử trước H₂O và Na⁺ → bám kim loại Cu.',
      'Tại Anode (+): anion Cl⁻ không chứa O nên dễ bị oxi hóa hơn H₂O và SO₄²⁻ → thoát khí Cl₂.',
    ],
    coreExplanation: 'Trong giai đoạn đầu điện phân hỗn hợp CuSO₄ + NaCl, hai ion dễ điện phân nhất là Cu²⁺ (cathode) và Cl⁻ (anode) tham gia trước, làm màu xanh Cu²⁺ nhạt dần và có khí mùi hắc Cl₂.',
  },
  // Chương 8: 6 Cation kim loại chuyển tiếp dãy thứ nhất (Bẫy nhường e 4s trước 3d)
  {
    id: 'orb_12_ion_cr_3p', gameId: 'orbital', subTab: 'ao', grade: 12, chapterId: 'k12_c8',
    topicId: 'k12_ion_ao', topicName: 'Ch. 8: Cấu hình & Ô lượng tử Ion', difficulty: 5,
    title: 'Ô lượng tử Ion: Cation Chromium(III) (Cr³⁺ · Z = 24)',
    symbol: 'Cr³⁺', name: 'Ion Chromium(III)', z: 24, charge: 3, ionGroup: 'transition_cation', compactCore: 'Ar', targetElectrons: 21,
    configText: '[Ar] 3d³', fullConfigText: '1s² 2s² 2p⁶ 3s² 3p⁶ 3d³', dElectrons: 3, outerE: 11, unpairedE: 3,
    stepByStepHint: [
      'Nguyên tử Cr (Z = 24) có cấu hình đặc biệt [Ar] 3d⁵ 4s¹.',
      'Khi tạo Cr³⁺ (nhường 3e): bứt 1e ở lớp ngoài cùng 4s¹ TRƯỚC, sau đó bứt thêm 2e ở 3d⁵ → còn [Ar] 3d³ (rải 3e ↑ đơn lẻ vào 3 ô 3d theo Quy tắc Hund, 4s trống).'
    ],
    coreExplanation: 'Cr³⁺ (24 − 3 = 21e) có cấu hình [Ar] 3d³ với 3 electron độc thân ở 3d (tổng lớp ngoài cùng n = 3 là 3s² 3p⁶ 3d³ = 11e). Mọi cation chuyển tiếp luôn mất electron ở 4s trước khi mất ở 3d.',
    misconception: 'Bứt nhầm 3e từ 3d để lại [Ar] 3d² 4s¹, hoặc quên nhường 3e (điền đủ 24e).'
  },
  {
    id: 'orb_12_ion_fe_2p', gameId: 'orbital', subTab: 'ao', grade: 12, chapterId: 'k12_c8',
    topicId: 'k12_ion_ao', topicName: 'Ch. 8: Cấu hình & Ô lượng tử Ion', difficulty: 4,
    title: 'Ô lượng tử Ion: Cation Iron(II) (Fe²⁺ · Z = 26)',
    symbol: 'Fe²⁺', name: 'Ion Iron(II)', z: 26, charge: 2, ionGroup: 'transition_cation', compactCore: 'Ar', targetElectrons: 24,
    configText: '[Ar] 3d⁶', fullConfigText: '1s² 2s² 2p⁶ 3s² 3p⁶ 3d⁶', dElectrons: 6, outerE: 14, unpairedE: 4,
    stepByStepHint: [
      'Nguyên tử Fe (Z = 26) có cấu hình [Ar] 3d⁶ 4s².',
      'Để tạo Fe²⁺ (nhường 2e): mất hoàn toàn 2e ở lớp ngoài cùng 4s² TRƯỚC, giữ nguyên phân lớp 3d⁶ (1 ô ghép đôi ↑↓ và 4 ô độc thân ↑ theo Hund).'
    ],
    coreExplanation: 'Fe²⁺ (26 − 2 = 24e) có cấu hình [Ar] 3d⁶ (ô 4s trống hoàn toàn), còn 4 electron độc thân trên 3d và 14e ở lớp ngoài cùng n = 3 (3s² 3p⁶ 3d⁶).',
    misconception: 'Mắc bẫy lấy 2e ở 3d thành [Ar] 3d⁴ 4s² (nhường 3d trước 4s) hoặc quên trừ 2e.'
  },
  {
    id: 'orb_12_ion_fe_3p', gameId: 'orbital', subTab: 'ao', grade: 12, chapterId: 'k12_c8',
    topicId: 'k12_ion_ao', topicName: 'Ch. 8: Cấu hình & Ô lượng tử Ion', difficulty: 5,
    title: 'Ô lượng tử Ion: Cation Iron(III) (Fe³⁺ · Z = 26)',
    symbol: 'Fe³⁺', name: 'Ion Iron(III)', z: 26, charge: 3, ionGroup: 'transition_cation', compactCore: 'Ar', targetElectrons: 23,
    configText: '[Ar] 3d⁵', fullConfigText: '1s² 2s² 2p⁶ 3s² 3p⁶ 3d⁵', dElectrons: 5, outerE: 13, unpairedE: 5,
    stepByStepHint: [
      'Từ Fe ([Ar] 3d⁶ 4s²), nhường 3e để tạo Fe³⁺ (còn 23e).',
      'Bứt 2e ở lớp ngoài cùng 4s² trước, sau đó bứt tiếp 1e ở 3d⁶ → thu được [Ar] 3d⁵ với cả 5 ô 3d đều có 1e độc thân (↑).'
    ],
    coreExplanation: 'Fe³⁺ ([Ar] 3d⁵) đạt phân lớp d bán bão hòa rất bền vững với 5 electron độc thân cùng chiều spin – giải thích vì sao Fe²⁺ dễ bị oxi hóa lên Fe³⁺ bền hơn trong không khí.',
    misconception: 'Bứt nhầm 3e từ 3d tạo [Ar] 3d³ 4s² hoặc điền sai Quy tắc Hund trong 3d⁵.'
  },
  {
    id: 'orb_12_ion_cu_p', gameId: 'orbital', subTab: 'ao', grade: 12, chapterId: 'k12_c8',
    topicId: 'k12_ion_ao', topicName: 'Ch. 8: Cấu hình & Ô lượng tử Ion', difficulty: 4,
    title: 'Ô lượng tử Ion: Cation Copper(I) (Cu⁺ · Z = 29)',
    symbol: 'Cu⁺', name: 'Ion Copper(I)', z: 29, charge: 1, ionGroup: 'transition_cation', compactCore: 'Ar', targetElectrons: 28,
    configText: '[Ar] 3d¹⁰', fullConfigText: '1s² 2s² 2p⁶ 3s² 3p⁶ 3d¹⁰', dElectrons: 10, outerE: 18, unpairedE: 0,
    stepByStepHint: [
      'Chú ý nguyên tử Cu (Z = 29) có cấu hình đặc biệt [Ar] 3d¹⁰ 4s¹.',
      'Khi tạo Cu⁺ (nhường 1e): mất đúng 1e ở phân lớp ngoài cùng 4s¹ → còn [Ar] 3d¹⁰ bão hòa (cả 5 ô 3d ghép đôi ↑↓, ô 4s trống).'
    ],
    coreExplanation: 'Cu⁺ (29 − 1 = 28e) có cấu hình [Ar] 3d¹⁰ bão hòa hoàn toàn (0 electron độc thân, 18e ở lớp ngoài cùng n = 3).',
    misconception: 'Bứt nhầm 1e từ 3d hoặc xuất phát sai từ 3d⁹ 4s² rồi tạo [Ar] 3d⁹ 4s¹.'
  },
  {
    id: 'orb_12_ion_cu_2p', gameId: 'orbital', subTab: 'ao', grade: 12, chapterId: 'k12_c8',
    topicId: 'k12_ion_ao', topicName: 'Ch. 8: Cấu hình & Ô lượng tử Ion', difficulty: 4,
    title: 'Ô lượng tử Ion: Cation Copper(II) (Cu²⁺ · Z = 29)',
    symbol: 'Cu²⁺', name: 'Ion Copper(II)', z: 29, charge: 2, ionGroup: 'transition_cation', compactCore: 'Ar', targetElectrons: 27,
    configText: '[Ar] 3d⁹', fullConfigText: '1s² 2s² 2p⁶ 3s² 3p⁶ 3d⁹', dElectrons: 9, outerE: 17, unpairedE: 1,
    stepByStepHint: [
      'Từ nguyên tử Cu ([Ar] 3d¹⁰ 4s¹), nhường 2e để tạo Cu²⁺ (còn 27e).',
      'Mất 1e ở 4s¹ trước và mất tiếp 1e ở 3d¹⁰ → còn [Ar] 3d⁹ (4 ô ghép đôi ↑↓ và 1 ô độc thân ↑, ô 4s trống).'
    ],
    coreExplanation: 'Cu²⁺ (29 − 2 = 27e) có cấu hình [Ar] 3d⁹ với 1 electron độc thân ở phân lớp 3d (chính sự dịch chuyển electron d–d này góp phần tạo màu xanh lam đặc trưng của muối Cu²⁺ trong dung dịch).',
    misconception: 'Giữ lại 1e trong ô 4s thành [Ar] 3d⁸ 4s¹ hoặc quên nhường 2e.'
  },
  {
    id: 'orb_12_ion_zn_2p', gameId: 'orbital', subTab: 'ao', grade: 12, chapterId: 'k12_c8',
    topicId: 'k12_ion_ao', topicName: 'Ch. 8: Cấu hình & Ô lượng tử Ion', difficulty: 4,
    title: 'Ô lượng tử Ion: Cation Zinc (Zn²⁺ · Z = 30)',
    symbol: 'Zn²⁺', name: 'Ion Zinc', z: 30, charge: 2, ionGroup: 'transition_cation', compactCore: 'Ar', targetElectrons: 28,
    configText: '[Ar] 3d¹⁰', fullConfigText: '1s² 2s² 2p⁶ 3s² 3p⁶ 3d¹⁰', dElectrons: 10, outerE: 18, unpairedE: 0,
    stepByStepHint: [
      'Nguyên tử Zn (Z = 30) có cấu hình [Ar] 3d¹⁰ 4s².',
      'Nhường 2e ở lớp ngoài cùng 4s² tạo ion Zn²⁺ → còn [Ar] 3d¹⁰ (bão hòa cả 5 ô 3d, ô 4s trống hoàn toàn, 0e độc thân).'
    ],
    coreExplanation: 'Zn²⁺ (30 − 2 = 28e) giữ nguyên phân lớp 3d¹⁰ đã bão hòa sau khi mất 2e ở 4s², giải thích vì sao kẽm chỉ có một số oxi hóa bền +2 và muối Zn²⁺ không màu.',
    misconception: 'Để lại electron trong ô 4s thành [Ar] 3d⁸ 4s² hoặc điền đủ 30e như nguyên tử Zn.'
  },
];

export const DATA_GRADE_12 = RAW_DATA_GRADE_12.map((it) => ({
  ...it,
  difficulty: Number.isInteger(it.difficulty)
    ? it.difficulty
    : it.gameId === 'bingo'
      ? 2
      : it.gameId === 'ir'
        ? (it.id === 'ir_12_aniline' || it.id === 'ir_12_glycine' ? 4 : 3)
        : it.gameId === 'lab'
          ? (it.tubes?.length >= 3 ? 3 : 2)
          : it.gameId === 'electro_eq'
            ? (it.mode === 'complex' || it.id === 'el_12_10' ? 4 : 3)
            : it.gameId === 'isomer'
              ? (it.target >= 4 ? 4 : it.target >= 2 ? 3 : 2)
              : it.topic?.includes('Đúng / Sai') || it.id === 'drl_12_34' || it.id === 'drl_12_35'
                ? 3
                : 2,
}));

