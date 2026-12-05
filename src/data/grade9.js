import { DATA_BALANCE_GRADE_9 } from './balancingData';

// ==================== MODULE 3: DATA_GRADE_9 ====================
const RAW_DATA_GRADE_9 = [
  // Balance (12 PT — Vô cơ & Hữu cơ KHTN 9 KNTT)
  ...DATA_BALANCE_GRADE_9,
  // Isomer / CTCT khai triển đầy đủ KHTN 9 (chuẩn hóa theo từng bài curriculumKNTT.js, ≥ 5 ví dụ/bài)
  // --- Bài 22: Giới thiệu về hợp chất hữu cơ (5 ví dụ) ---
  {
    id: 'iso_9_b22_ch4', gameId: 'isomer', grade: 9, chapterId: 'k9_c7', lesson: 'k9_b22',
    title: 'CH₄ (Methane – Bài 22)', substanceName: 'methane', exactMatch: true,
    formula: 'CH₄', target: 1, C: 1, H: 4, O: 0, N: 0, acyclic: true,
    desc: 'Vẽ CTCT khai triển của methane (CH₄): 1 C liên kết đơn với 4 H.',
    stepByStepHint: [
      'Đặt 1 nguyên tử C (hóa trị IV) và 4 nguyên tử H (hóa trị I) lên bảng vẽ.',
      'Dùng công cụ Đơn (—) nối C với từng nguyên tử H để C đủ 4 gạch liên kết.'
    ],
    coreExplanation: 'Methane (CH₄) là hợp chất hữu cơ đơn giản nhất, phân tử gồm 1 C trung tâm tạo 4 liên kết đơn cộng hóa trị C–H bền vững.',
    sample: () => ({
      nodes: [
        { id: 'c1', el: 'C', x: 280, y: 200 },
        { id: 'h1', el: 'H', x: 280, y: 115 }, { id: 'h2', el: 'H', x: 280, y: 285 },
        { id: 'h3', el: 'H', x: 195, y: 200 }, { id: 'h4', el: 'H', x: 365, y: 200 },
      ],
      edges: [
        { id: 'e1', from: 'c1', to: 'h1', type: 'single' }, { id: 'e2', from: 'c1', to: 'h2', type: 'single' },
        { id: 'e3', from: 'c1', to: 'h3', type: 'single' }, { id: 'e4', from: 'c1', to: 'h4', type: 'single' },
      ],
    }),
  },
  {
    id: 'iso_9_b22_c2h6', gameId: 'isomer', grade: 9, chapterId: 'k9_c7', lesson: 'k9_b22',
    title: 'C₂H₆ (Ethane – Bài 22)', substanceName: 'ethane', exactMatch: true,
    formula: 'C₂H₆', target: 1, C: 2, H: 6, O: 0, N: 0, acyclic: true,
    desc: 'Vẽ CTCT khai triển của ethane (C₂H₆): 2 C nối đơn với nhau, mỗi C gắn 3 H.',
    stepByStepHint: [
      'Đặt 2 nguyên tử C và 6 nguyên tử H lên bảng vẽ.',
      'Nối đơn C–C ở giữa, sau đó gắn mỗi nguyên tử C với 3 H cho đủ hóa trị IV.'
    ],
    coreExplanation: 'Các nguyên tử C có khả năng liên kết trực tiếp với nhau tạo mạch carbon; mỗi C luôn đảm bảo đúng hóa trị IV (4 liên kết).',
    sample: () => ({
      nodes: [
        { id: 'c1', el: 'C', x: 220, y: 200 }, { id: 'c2', el: 'C', x: 325, y: 200 },
        { id: 'h1', el: 'H', x: 145, y: 200 }, { id: 'h2', el: 'H', x: 220, y: 115 }, { id: 'h3', el: 'H', x: 220, y: 285 },
        { id: 'h4', el: 'H', x: 325, y: 115 }, { id: 'h5', el: 'H', x: 325, y: 285 }, { id: 'h6', el: 'H', x: 400, y: 200 },
      ],
      edges: [
        { id: 'e1', from: 'c1', to: 'c2', type: 'single' },
        { id: 'e2', from: 'c1', to: 'h1', type: 'single' }, { id: 'e3', from: 'c1', to: 'h2', type: 'single' }, { id: 'e4', from: 'c1', to: 'h3', type: 'single' },
        { id: 'e5', from: 'c2', to: 'h4', type: 'single' }, { id: 'e6', from: 'c2', to: 'h5', type: 'single' }, { id: 'e7', from: 'c2', to: 'h6', type: 'single' },
      ],
    }),
  },
  {
    id: 'iso_9_b22_ch3cl', gameId: 'isomer', grade: 9, chapterId: 'k9_c7', lesson: 'k9_b22',
    title: 'CH₃Cl (Chloromethane – Dẫn xuất)', substanceName: 'chloromethane', exactMatch: true,
    formula: 'CH₃Cl', target: 1, C: 1, H: 3, O: 0, N: 0, Cl: 1, acyclic: true,
    desc: 'Vẽ CTCT khai triển dẫn xuất halogen chloromethane (CH₃Cl): 1 C gắn 3 H và 1 Cl.',
    stepByStepHint: [
      'Đặt 1 C (hóa trị IV), 3 H (hóa trị I) và 1 Cl (hóa trị I).',
      'Nối đơn C với cả 3 H và 1 nguyên tử Cl.'
    ],
    coreExplanation: 'CH₃Cl là dẫn xuất của hydrocarbon thu được khi thay thế 1 nguyên tử H trong CH₄ bằng 1 nguyên tử Cl (hóa trị I).',
    sample: () => ({
      nodes: [
        { id: 'c1', el: 'C', x: 280, y: 200 },
        { id: 'h1', el: 'H', x: 280, y: 115 }, { id: 'h2', el: 'H', x: 280, y: 285 },
        { id: 'h3', el: 'H', x: 195, y: 200 }, { id: 'cl1', el: 'Cl', x: 375, y: 200 },
      ],
      edges: [
        { id: 'e1', from: 'c1', to: 'h1', type: 'single' }, { id: 'e2', from: 'c1', to: 'h2', type: 'single' },
        { id: 'e3', from: 'c1', to: 'h3', type: 'single' }, { id: 'e4', from: 'c1', to: 'cl1', type: 'single' },
      ],
    }),
  },
  {
    id: 'iso_9_b22_ch3oh', gameId: 'isomer', grade: 9, chapterId: 'k9_c7', lesson: 'k9_b22',
    title: 'CH₃OH (Methanol – Dẫn xuất có O)', substanceName: 'methanol', exactMatch: true,
    formula: 'CH₃OH', target: 1, C: 1, H: 4, O: 1, N: 0, acyclic: true, requireGroup: 'alcohol',
    desc: 'Vẽ CTCT khai triển methanol (CH₃OH): 1 C gắn 3 H và nhóm –O–H.',
    stepByStepHint: [
      'Đặt 1 C, 1 O và 4 H lên khung vẽ.',
      'Nối đơn C–O–H, rồi gắn 3 H còn lại vào nguyên tử C.'
    ],
    coreExplanation: 'Hợp chất hữu cơ chứa thêm nguyên tố oxygen với hóa trị II; trong CH₃OH, O nối 1 gạch với C và 1 gạch với H tạo nhóm –OH.',
    sample: () => ({
      nodes: [
        { id: 'h1', el: 'H', x: 140, y: 200 }, { id: 'c1', el: 'C', x: 220, y: 200 },
        { id: 'h2', el: 'H', x: 220, y: 115 }, { id: 'h3', el: 'H', x: 220, y: 285 },
        { id: 'o1', el: 'O', x: 320, y: 200 }, { id: 'h4', el: 'H', x: 400, y: 200 },
      ],
      edges: [
        { id: 'e1', from: 'c1', to: 'h1', type: 'single' }, { id: 'e2', from: 'c1', to: 'h2', type: 'single' },
        { id: 'e3', from: 'c1', to: 'h3', type: 'single' }, { id: 'e4', from: 'c1', to: 'o1', type: 'single' },
        { id: 'e5', from: 'o1', to: 'h4', type: 'single' },
      ],
    }),
  },
  {
    id: 'iso_9_b22_c2h6o', gameId: 'isomer', grade: 9, chapterId: 'k9_c7', lesson: 'k9_b22',
    title: 'C₂H₆O (2 CTCT khác nhau: C–C–O & C–O–C)', substanceName: 'ethanol hoặc dimethyl ether', exactMatch: false,
    formula: 'C₂H₆O', target: 2, C: 2, H: 6, O: 1, N: 0, acyclic: true,
    desc: 'Săn đủ 2 CTCT khai triển của C₂H₆O (C–C–O–H và C–O–C) để thấy sự khác biệt trật tự liên kết.',
    stepByStepHint: [
      'Cấu tạo #1 (Ethanol): nối mạch C–C–O–H và gắn đủ 5 H vào 2 nguyên tử C.',
      'Cấu tạo #2 (Dimethyl ether): đặt O vào giữa 2 nguyên tử C (C–O–C), mỗi C gắn 3 H.'
    ],
    coreExplanation: 'Cùng công thức phân tử C₂H₆O nhưng thay đổi trật tự liên kết tạo ra 2 chất khác hẳn nhau: ethylic alcohol (lỏng, tác dụng Na) và dimethyl ether (khí, không tác dụng Na).',
    sample: () => ({
      nodes: [
        { id: 'c1', el: 'C', x: 165, y: 205 }, { id: 'c2', el: 'C', x: 265, y: 205 }, { id: 'o1', el: 'O', x: 365, y: 205 },
        { id: 'h1', el: 'H', x: 90, y: 205 },  { id: 'h2', el: 'H', x: 165, y: 120 }, { id: 'h3', el: 'H', x: 165, y: 290 },
        { id: 'h4', el: 'H', x: 265, y: 120 }, { id: 'h5', el: 'H', x: 265, y: 290 }, { id: 'h6', el: 'H', x: 445, y: 205 },
      ],
      edges: [
        { id: 'e1', from: 'c1', to: 'c2', type: 'single' }, { id: 'e2', from: 'c2', to: 'o1', type: 'single' },
        { id: 'e3', from: 'c1', to: 'h1', type: 'single' }, { id: 'e4', from: 'c1', to: 'h2', type: 'single' }, { id: 'e5', from: 'c1', to: 'h3', type: 'single' },
        { id: 'e6', from: 'c2', to: 'h4', type: 'single' }, { id: 'e7', from: 'c2', to: 'h5', type: 'single' }, { id: 'e8', from: 'o1', to: 'h6', type: 'single' },
      ],
    }),
  },

  // --- Bài 23: Alkane (6 mục: CH₄, C₂H₆, C₃H₈, butane, isobutane + săn 2 ĐP C₄H₁₀) ---
  {
    id: 'iso_9_ch4', gameId: 'isomer', grade: 9, chapterId: 'k9_c7', lesson: 'k9_b23',
    title: 'CH₄ (Methane – CTCT khai triển)', substanceName: 'methane', exactMatch: true,
    formula: 'CH₄', target: 1, C: 1, H: 4, O: 0, N: 0, acyclic: true,
    desc: 'Vẽ CTCT khai triển của methane CH₄: đặt 1 C, 4 H và nối 4 liên kết đơn C–H.',
    stepByStepHint: [
      'Đặt 1 nguyên tử C (hóa trị IV) và 4 nguyên tử H (hóa trị I) lên khung vẽ.',
      'Chọn công cụ Đơn (—), nối lần lượt từng nguyên tử H với C sao cho C đủ 4 gạch liên kết.'
    ],
    coreExplanation: 'Methane (CH₄) là alkane đơn giản nhất, chỉ chứa 4 liên kết đơn C–H bền vững nên không làm mất màu nước bromine.',
    sample: () => ({
      nodes: [
        { id: 'c1', el: 'C', x: 280, y: 200 },
        { id: 'h1', el: 'H', x: 280, y: 115 }, { id: 'h2', el: 'H', x: 280, y: 285 },
        { id: 'h3', el: 'H', x: 195, y: 200 }, { id: 'h4', el: 'H', x: 365, y: 200 },
      ],
      edges: [
        { id: 'e1', from: 'c1', to: 'h1', type: 'single' }, { id: 'e2', from: 'c1', to: 'h2', type: 'single' },
        { id: 'e3', from: 'c1', to: 'h3', type: 'single' }, { id: 'e4', from: 'c1', to: 'h4', type: 'single' },
      ],
    }),
  },
  {
    id: 'iso_9_b23_c2h6', gameId: 'isomer', grade: 9, chapterId: 'k9_c7', lesson: 'k9_b23',
    title: 'C₂H₆ (Ethane – Alkane 2C)', substanceName: 'ethane', exactMatch: true,
    formula: 'C₂H₆', target: 1, C: 2, H: 6, O: 0, N: 0, acyclic: true,
    desc: 'Vẽ CTCT khai triển của ethane (C₂H₆) thuộc dãy alkane.',
    stepByStepHint: [
      'Nối đơn 2 nguyên tử C (C–C).',
      'Gắn vào mỗi nguyên tử C đúng 3 nguyên tử H (C=4, H=1).'
    ],
    coreExplanation: 'Ethane (C₂H₆) là đồng đẳng kế tiếp của methane trong dãy alkane CₙH₂ₙ₊₂, chỉ gồm liên kết đơn σ bền vững.',
    sample: () => ({
      nodes: [
        { id: 'c1', el: 'C', x: 220, y: 200 }, { id: 'c2', el: 'C', x: 325, y: 200 },
        { id: 'h1', el: 'H', x: 145, y: 200 }, { id: 'h2', el: 'H', x: 220, y: 115 }, { id: 'h3', el: 'H', x: 220, y: 285 },
        { id: 'h4', el: 'H', x: 325, y: 115 }, { id: 'h5', el: 'H', x: 325, y: 285 }, { id: 'h6', el: 'H', x: 400, y: 200 },
      ],
      edges: [
        { id: 'e1', from: 'c1', to: 'c2', type: 'single' },
        { id: 'e2', from: 'c1', to: 'h1', type: 'single' }, { id: 'e3', from: 'c1', to: 'h2', type: 'single' }, { id: 'e4', from: 'c1', to: 'h3', type: 'single' },
        { id: 'e5', from: 'c2', to: 'h4', type: 'single' }, { id: 'e6', from: 'c2', to: 'h5', type: 'single' }, { id: 'e7', from: 'c2', to: 'h6', type: 'single' },
      ],
    }),
  },
  {
    id: 'iso_9_b23_c3h8', gameId: 'isomer', grade: 9, chapterId: 'k9_c7', lesson: 'k9_b23',
    title: 'C₃H₈ (Propane – Khí gas hóa lỏng)', substanceName: 'propane', exactMatch: true,
    formula: 'C₃H₈', target: 1, C: 3, H: 8, O: 0, N: 0, acyclic: true,
    desc: 'Vẽ CTCT khai triển của propane (C₃H₈): 3 C nối đơn liên tiếp và 8 H.',
    stepByStepHint: [
      'Nối đơn mạch thẳng C–C–C.',
      'Gắn 3 H cho mỗi C đầu mạch và 2 H cho C ở giữa (tổng 8 H).'
    ],
    coreExplanation: 'Propane (C₃H₈) là thành phần chính của khí dầu mỏ hóa lỏng (LPG – bình gas đun nấu).',
    sample: () => ({
      nodes: [
        { id: 'c1', el: 'C', x: 190, y: 200 }, { id: 'c2', el: 'C', x: 285, y: 200 }, { id: 'c3', el: 'C', x: 380, y: 200 },
        { id: 'h1', el: 'H', x: 115, y: 200 }, { id: 'h2', el: 'H', x: 190, y: 120 }, { id: 'h3', el: 'H', x: 190, y: 280 },
        { id: 'h4', el: 'H', x: 285, y: 120 }, { id: 'h5', el: 'H', x: 285, y: 280 },
        { id: 'h6', el: 'H', x: 380, y: 120 }, { id: 'h7', el: 'H', x: 380, y: 280 }, { id: 'h8', el: 'H', x: 455, y: 200 },
      ],
      edges: [
        { id: 'e1', from: 'c1', to: 'c2', type: 'single' }, { id: 'e2', from: 'c2', to: 'c3', type: 'single' },
        { id: 'e3', from: 'c1', to: 'h1', type: 'single' }, { id: 'e4', from: 'c1', to: 'h2', type: 'single' }, { id: 'e5', from: 'c1', to: 'h3', type: 'single' },
        { id: 'e6', from: 'c2', to: 'h4', type: 'single' }, { id: 'e7', from: 'c2', to: 'h5', type: 'single' },
        { id: 'e8', from: 'c3', to: 'h6', type: 'single' }, { id: 'e9', from: 'c3', to: 'h7', type: 'single' }, { id: 'e10', from: 'c3', to: 'h8', type: 'single' },
      ],
    }),
  },
  {
    id: 'iso_9_b23_butane', gameId: 'isomer', grade: 9, chapterId: 'k9_c7', lesson: 'k9_b23',
    title: 'Butane (C₄H₁₀ – mạch không nhánh)', substanceName: 'butane', exactMatch: true,
    formula: 'C₄H₁₀', target: 1, C: 4, H: 10, O: 0, N: 0, acyclic: true,
    desc: 'Vẽ CTCT khai triển của butane (C₄H₁₀ mạch thẳng 4 C) đủ 10 H.',
    stepByStepHint: [
      'Nối thẳng 4 nguyên tử C liên tiếp nhau: C–C–C–C.',
      'Điền 3 H vào 2 C đầu mạch và 2 H vào mỗi C ở giữa.'
    ],
    coreExplanation: 'Butane có mạch carbon không phân nhánh dài 4 C, dễ hóa lỏng dùng trong bật lửa ga và bếp ga du lịch.',
    sample: () => ({
      nodes: [
        { id: 'c1', el: 'C', x: 150, y: 200 }, { id: 'c2', el: 'C', x: 245, y: 200 },
        { id: 'c3', el: 'C', x: 340, y: 200 }, { id: 'c4', el: 'C', x: 435, y: 200 },
        { id: 'h1', el: 'H', x: 75, y: 200 },  { id: 'h2', el: 'H', x: 150, y: 115 }, { id: 'h3', el: 'H', x: 150, y: 285 },
        { id: 'h4', el: 'H', x: 245, y: 115 }, { id: 'h5', el: 'H', x: 245, y: 285 },
        { id: 'h6', el: 'H', x: 340, y: 115 }, { id: 'h7', el: 'H', x: 340, y: 285 },
        { id: 'h8', el: 'H', x: 435, y: 115 }, { id: 'h9', el: 'H', x: 435, y: 285 }, { id: 'h10', el: 'H', x: 510, y: 200 },
      ],
      edges: [
        { id: 'e1', from: 'c1', to: 'c2', type: 'single' }, { id: 'e2', from: 'c2', to: 'c3', type: 'single' }, { id: 'e3', from: 'c3', to: 'c4', type: 'single' },
        { id: 'e4', from: 'c1', to: 'h1', type: 'single' }, { id: 'e5', from: 'c1', to: 'h2', type: 'single' }, { id: 'e6', from: 'c1', to: 'h3', type: 'single' },
        { id: 'e7', from: 'c2', to: 'h4', type: 'single' }, { id: 'e8', from: 'c2', to: 'h5', type: 'single' },
        { id: 'e9', from: 'c3', to: 'h6', type: 'single' }, { id: 'e10', from: 'c3', to: 'h7', type: 'single' },
        { id: 'e11', from: 'c4', to: 'h8', type: 'single' }, { id: 'e12', from: 'c4', to: 'h9', type: 'single' }, { id: 'e13', from: 'c4', to: 'h10', type: 'single' },
      ],
    }),
  },
  {
    id: 'iso_9_b23_isobutane', gameId: 'isomer', grade: 9, chapterId: 'k9_c7', lesson: 'k9_b23',
    title: 'Isobutane / 2-methylpropane (C₄H₁₀ – mạch nhánh)', substanceName: '2-methylpropane (isobutane)', exactMatch: true,
    formula: 'C₄H₁₀', target: 1, C: 4, H: 10, O: 0, N: 0, acyclic: true,
    desc: 'Vẽ CTCT khai triển của 2-methylpropane / isobutane (mạch chính 3 C + 1 nhánh –CH₃).',
    stepByStepHint: [
      'Tạo mạch chính 3 C (C1–C2–C3), gắn C thứ tư vào C giữa (C2).',
      'Gắn 3 H cho mỗi C xung quanh (C1, C3, C nhánh) và 1 H cho C2 ở tâm.'
    ],
    coreExplanation: 'Isobutane (2-methylpropane) có mạch carbon phân nhánh nhưng cùng CTPT C₄H₁₀ với butane.',
    sample: () => ({
      nodes: [
        { id: 'c1', el: 'C', x: 170, y: 235 }, { id: 'c2', el: 'C', x: 275, y: 235 }, { id: 'c3', el: 'C', x: 380, y: 235 }, { id: 'c4', el: 'C', x: 275, y: 145 },
        { id: 'h1', el: 'H', x: 95, y: 235 },  { id: 'h2', el: 'H', x: 170, y: 165 }, { id: 'h3', el: 'H', x: 170, y: 305 },
        { id: 'h4', el: 'H', x: 380, y: 165 }, { id: 'h5', el: 'H', x: 380, y: 305 }, { id: 'h6', el: 'H', x: 455, y: 235 },
        { id: 'h7', el: 'H', x: 275, y: 315 },
        { id: 'h8', el: 'H', x: 275, y: 75 },  { id: 'h9', el: 'H', x: 208, y: 118 }, { id: 'h10', el: 'H', x: 342, y: 118 },
      ],
      edges: [
        { id: 'e1', from: 'c1', to: 'c2', type: 'single' }, { id: 'e2', from: 'c2', to: 'c3', type: 'single' }, { id: 'e3', from: 'c2', to: 'c4', type: 'single' },
        { id: 'e4', from: 'c1', to: 'h1', type: 'single' }, { id: 'e5', from: 'c1', to: 'h2', type: 'single' }, { id: 'e6', from: 'c1', to: 'h3', type: 'single' },
        { id: 'e7', from: 'c3', to: 'h4', type: 'single' }, { id: 'e8', from: 'c3', to: 'h5', type: 'single' }, { id: 'e9', from: 'c3', to: 'h6', type: 'single' },
        { id: 'e10', from: 'c2', to: 'h7', type: 'single' },
        { id: 'e11', from: 'c4', to: 'h8', type: 'single' }, { id: 'e12', from: 'c4', to: 'h9', type: 'single' }, { id: 'e13', from: 'c4', to: 'h10', type: 'single' },
      ],
    }),
  },
  {
    id: 'iso_9_c4h10', gameId: 'isomer', grade: 9, chapterId: 'k9_c7', lesson: 'k9_b23',
    title: 'C₄H₁₀ (Săn đủ 2 ĐP khai triển)', substanceName: 'butane hoặc 2-methylpropane', exactMatch: false,
    formula: 'C₄H₁₀', target: 2, C: 4, H: 10, O: 0, N: 0, acyclic: true,
    desc: 'Vẽ đủ 2 CTCT khai triển (mạch thẳng và mạch nhánh) của C₄H₁₀ với đủ 4 C và 10 H.',
    stepByStepHint: [
      'Cấu tạo #1 (mạch thẳng): nối 4 C liên tiếp bằng gạch đơn (—), rồi điền đủ 10 H xung quanh (C đầu gắn 3 H, C giữa gắn 2 H).',
      'Cấu tạo #2 (mạch nhánh): lập mạch chính 3 C, gắn C thứ 4 vào C giữa rồi điền đủ 10 H để mọi C đều đạt hóa trị IV.'
    ],
    coreExplanation: 'Trong hợp chất hữu cơ, carbon luôn có hóa trị IV (4 liên kết cộng hóa trị). Thay đổi trật tự liên kết mạch C tạo ra đồng phân mạch carbon.',
    sample: () => ({
      nodes: [
        { id: 'c1', el: 'C', x: 150, y: 200 }, { id: 'c2', el: 'C', x: 245, y: 200 },
        { id: 'c3', el: 'C', x: 340, y: 200 }, { id: 'c4', el: 'C', x: 435, y: 200 },
        { id: 'h1', el: 'H', x: 75, y: 200 },  { id: 'h2', el: 'H', x: 150, y: 115 }, { id: 'h3', el: 'H', x: 150, y: 285 },
        { id: 'h4', el: 'H', x: 245, y: 115 }, { id: 'h5', el: 'H', x: 245, y: 285 },
        { id: 'h6', el: 'H', x: 340, y: 115 }, { id: 'h7', el: 'H', x: 340, y: 285 },
        { id: 'h8', el: 'H', x: 435, y: 115 }, { id: 'h9', el: 'H', x: 435, y: 285 }, { id: 'h10', el: 'H', x: 510, y: 200 },
      ],
      edges: [
        { id: 'e1', from: 'c1', to: 'c2', type: 'single' }, { id: 'e2', from: 'c2', to: 'c3', type: 'single' }, { id: 'e3', from: 'c3', to: 'c4', type: 'single' },
        { id: 'e4', from: 'c1', to: 'h1', type: 'single' }, { id: 'e5', from: 'c1', to: 'h2', type: 'single' }, { id: 'e6', from: 'c1', to: 'h3', type: 'single' },
        { id: 'e7', from: 'c2', to: 'h4', type: 'single' }, { id: 'e8', from: 'c2', to: 'h5', type: 'single' },
        { id: 'e9', from: 'c3', to: 'h6', type: 'single' }, { id: 'e10', from: 'c3', to: 'h7', type: 'single' },
        { id: 'e11', from: 'c4', to: 'h8', type: 'single' }, { id: 'e12', from: 'c4', to: 'h9', type: 'single' }, { id: 'e13', from: 'c4', to: 'h10', type: 'single' },
      ],
    }),
  },

  // --- Bài 24: Alkene (5 ví dụ: C₂H₄, C₃H₆, but-1-ene, but-2-ene, methylpropene) ---
  {
    id: 'iso_9_c2h4', gameId: 'isomer', grade: 9, chapterId: 'k9_c7', lesson: 'k9_b24',
    title: 'C₂H₄ (Ethylene – CTCT khai triển)', substanceName: 'ethylene (ethene)', exactMatch: true,
    formula: 'C₂H₄', target: 1, C: 2, H: 4, O: 0, N: 0, acyclic: true,
    desc: 'Vẽ CTCT khai triển của ethylene CH₂=CH₂: nối đôi C=C và gắn mỗi C với 2 H.',
    stepByStepHint: [
      'Đặt 2 nguyên tử C và 4 nguyên tử H lên khung vẽ.',
      'Chọn công cụ Đôi (=) để nối C=C, sau đó chọn Đơn (—) gắn mỗi C với 2 nguyên tử H.'
    ],
    coreExplanation: 'Liên kết đôi C=C trong ethylene gồm 1 liên kết bền và 1 liên kết kém bền dễ đứt ra khi tham gia phản ứng cộng Br₂ và trùng hợp tạo PE.',
    sample: () => ({
      nodes: [
        { id: 'c1', el: 'C', x: 225, y: 200 }, { id: 'c2', el: 'C', x: 335, y: 200 },
        { id: 'h1', el: 'H', x: 160, y: 130 }, { id: 'h2', el: 'H', x: 160, y: 270 },
        { id: 'h3', el: 'H', x: 400, y: 130 }, { id: 'h4', el: 'H', x: 400, y: 270 },
      ],
      edges: [
        { id: 'e1', from: 'c1', to: 'c2', type: 'double' },
        { id: 'e2', from: 'c1', to: 'h1', type: 'single' }, { id: 'e3', from: 'c1', to: 'h2', type: 'single' },
        { id: 'e4', from: 'c2', to: 'h3', type: 'single' }, { id: 'e5', from: 'c2', to: 'h4', type: 'single' },
      ],
    }),
  },
  {
    id: 'iso_9_b24_c3h6', gameId: 'isomer', grade: 9, chapterId: 'k9_c7', lesson: 'k9_b24',
    title: 'C₃H₆ (Propene – Alkene 3C)', substanceName: 'propene', exactMatch: true,
    formula: 'C₃H₆', target: 1, C: 3, H: 6, O: 0, N: 0, acyclic: true,
    desc: 'Vẽ CTCT khai triển của propene (CH₂=CH–CH₃) đủ 3 C, 6 H và 1 liên kết đôi C=C.',
    stepByStepHint: [
      'Nối 3 C liên tiếp với 1 nối đôi (C1=C2) và 1 nối đơn (C2–C3).',
      'Gắn 2 H vào C1, 1 H vào C2 và 3 H vào C3.'
    ],
    coreExplanation: 'Propene (CH₂=CH–CH₃) là nguyên liệu sản xuất nhựa polypropylene (PP) phổ biến trong đời sống.',
    sample: () => ({
      nodes: [
        { id: 'c1', el: 'C', x: 185, y: 205 }, { id: 'c2', el: 'C', x: 280, y: 205 }, { id: 'c3', el: 'C', x: 375, y: 205 },
        { id: 'h1', el: 'H', x: 125, y: 140 }, { id: 'h2', el: 'H', x: 125, y: 270 },
        { id: 'h3', el: 'H', x: 280, y: 125 },
        { id: 'h4', el: 'H', x: 375, y: 125 }, { id: 'h5', el: 'H', x: 375, y: 285 }, { id: 'h6', el: 'H', x: 450, y: 205 },
      ],
      edges: [
        { id: 'e1', from: 'c1', to: 'c2', type: 'double' }, { id: 'e2', from: 'c2', to: 'c3', type: 'single' },
        { id: 'e3', from: 'c1', to: 'h1', type: 'single' }, { id: 'e4', from: 'c1', to: 'h2', type: 'single' },
        { id: 'e5', from: 'c2', to: 'h3', type: 'single' },
        { id: 'e6', from: 'c3', to: 'h4', type: 'single' }, { id: 'e7', from: 'c3', to: 'h5', type: 'single' }, { id: 'e8', from: 'c3', to: 'h6', type: 'single' },
      ],
    }),
  },
  {
    id: 'iso_9_b24_but1ene', gameId: 'isomer', grade: 9, chapterId: 'k9_c7', lesson: 'k9_b24',
    title: 'But-1-ene (C₄H₈ – nối đôi đầu mạch)', substanceName: 'but-1-ene', exactMatch: true,
    formula: 'C₄H₈', target: 1, C: 4, H: 8, O: 0, N: 0, acyclic: true,
    desc: 'Vẽ CTCT khai triển but-1-ene (CH₂=CH–CH₂–CH₃): đặt nối đôi C=C ở đầu mạch.',
    stepByStepHint: [
      'Nối thẳng 4 C với nối đôi C1=C2 và các nối đơn C2–C3–C4.',
      'Điền đủ 8 H: C1 (2 H), C2 (1 H), C3 (2 H), C4 (3 H).'
    ],
    coreExplanation: 'But-1-ene có liên kết đôi C=C nằm ở đầu mạch (giữa C1 và C2).',
    sample: () => ({
      nodes: [
        { id: 'c1', el: 'C', x: 140, y: 205 }, { id: 'c2', el: 'C', x: 235, y: 205 }, { id: 'c3', el: 'C', x: 330, y: 205 }, { id: 'c4', el: 'C', x: 425, y: 205 },
        { id: 'h1', el: 'H', x: 82, y: 145 },  { id: 'h2', el: 'H', x: 82, y: 265 },
        { id: 'h3', el: 'H', x: 235, y: 125 },
        { id: 'h4', el: 'H', x: 330, y: 125 }, { id: 'h5', el: 'H', x: 330, y: 285 },
        { id: 'h6', el: 'H', x: 425, y: 125 }, { id: 'h7', el: 'H', x: 425, y: 285 }, { id: 'h8', el: 'H', x: 498, y: 205 },
      ],
      edges: [
        { id: 'e1', from: 'c1', to: 'c2', type: 'double' }, { id: 'e2', from: 'c2', to: 'c3', type: 'single' }, { id: 'e3', from: 'c3', to: 'c4', type: 'single' },
        { id: 'e4', from: 'c1', to: 'h1', type: 'single' }, { id: 'e5', from: 'c1', to: 'h2', type: 'single' },
        { id: 'e6', from: 'c2', to: 'h3', type: 'single' },
        { id: 'e7', from: 'c3', to: 'h4', type: 'single' }, { id: 'e8', from: 'c3', to: 'h5', type: 'single' },
        { id: 'e9', from: 'c4', to: 'h6', type: 'single' }, { id: 'e10', from: 'c4', to: 'h7', type: 'single' }, { id: 'e11', from: 'c4', to: 'h8', type: 'single' },
      ],
    }),
  },
  {
    id: 'iso_9_b24_but2ene', gameId: 'isomer', grade: 9, chapterId: 'k9_c7', lesson: 'k9_b24',
    title: 'But-2-ene (C₄H₈ – nối đôi giữa mạch)', substanceName: 'but-2-ene', exactMatch: true,
    formula: 'C₄H₈', target: 1, C: 4, H: 8, O: 0, N: 0, acyclic: true,
    desc: 'Vẽ CTCT khai triển but-2-ene (CH₃–CH=CH–CH₃): đặt nối đôi C=C ở giữa mạch.',
    stepByStepHint: [
      'Nối thẳng 4 C với nối đôi ở giữa (C2=C3).',
      'Điền đủ 8 H: C1 (3 H), C2 (1 H), C3 (1 H), C4 (3 H).'
    ],
    coreExplanation: 'Chuyển vị trí liên kết đôi C=C từ đầu mạch sang giữa mạch tạo đồng phân vị trí nối đôi but-2-ene.',
    sample: () => ({
      nodes: [
        { id: 'c1', el: 'C', x: 145, y: 205 }, { id: 'c2', el: 'C', x: 240, y: 205 }, { id: 'c3', el: 'C', x: 335, y: 205 }, { id: 'c4', el: 'C', x: 430, y: 205 },
        { id: 'h1', el: 'H', x: 72, y: 205 },  { id: 'h2', el: 'H', x: 145, y: 125 }, { id: 'h3', el: 'H', x: 145, y: 285 },
        { id: 'h4', el: 'H', x: 240, y: 125 }, { id: 'h5', el: 'H', x: 335, y: 125 },
        { id: 'h6', el: 'H', x: 430, y: 125 }, { id: 'h7', el: 'H', x: 430, y: 285 }, { id: 'h8', el: 'H', x: 503, y: 205 },
      ],
      edges: [
        { id: 'e1', from: 'c1', to: 'c2', type: 'single' }, { id: 'e2', from: 'c2', to: 'c3', type: 'double' }, { id: 'e3', from: 'c3', to: 'c4', type: 'single' },
        { id: 'e4', from: 'c1', to: 'h1', type: 'single' }, { id: 'e5', from: 'c1', to: 'h2', type: 'single' }, { id: 'e6', from: 'c1', to: 'h3', type: 'single' },
        { id: 'e7', from: 'c2', to: 'h4', type: 'single' }, { id: 'e8', from: 'c3', to: 'h5', type: 'single' },
        { id: 'e9', from: 'c4', to: 'h6', type: 'single' }, { id: 'e10', from: 'c4', to: 'h7', type: 'single' }, { id: 'e11', from: 'c4', to: 'h8', type: 'single' },
      ],
    }),
  },
  {
    id: 'iso_9_b24_methylpropene', gameId: 'isomer', grade: 9, chapterId: 'k9_c7', lesson: 'k9_b24',
    title: '2-methylpropene (C₄H₈ – mạch nhánh)', substanceName: '2-methylpropene (isobutylene)', exactMatch: true,
    formula: 'C₄H₈', target: 1, C: 4, H: 8, O: 0, N: 0, acyclic: true,
    desc: 'Vẽ CTCT khai triển 2-methylpropene (CH₂=C(CH₃)₂): mạch chính 3 C chứa C=C và 1 nhánh C.',
    stepByStepHint: [
      'Vẽ mạch 3 C gồm C1=C2–C3 và gắn nhánh C thứ tư vào C2.',
      'Chú ý C2 đã đủ 4 hóa trị (2+1+1) nên không gắn H; gắn 2 H vào C1 và 3 H vào mỗi nhóm –CH₃.'
    ],
    coreExplanation: '2-methylpropene là đồng phân mạch nhánh của C₄H₈, trong đó nguyên tử C trung tâm không còn nguyên tử H nào.',
    sample: () => ({
      nodes: [
        { id: 'c1', el: 'C', x: 160, y: 235 }, { id: 'c2', el: 'C', x: 265, y: 235 }, { id: 'c3', el: 'C', x: 370, y: 235 }, { id: 'c4', el: 'C', x: 265, y: 145 },
        { id: 'h1', el: 'H', x: 100, y: 175 }, { id: 'h2', el: 'H', x: 100, y: 295 },
        { id: 'h3', el: 'H', x: 370, y: 165 }, { id: 'h4', el: 'H', x: 370, y: 305 }, { id: 'h5', el: 'H', x: 445, y: 235 },
        { id: 'h6', el: 'H', x: 265, y: 75 },  { id: 'h7', el: 'H', x: 198, y: 118 }, { id: 'h8', el: 'H', x: 332, y: 118 },
      ],
      edges: [
        { id: 'e1', from: 'c1', to: 'c2', type: 'double' }, { id: 'e2', from: 'c2', to: 'c3', type: 'single' }, { id: 'e3', from: 'c2', to: 'c4', type: 'single' },
        { id: 'e4', from: 'c1', to: 'h1', type: 'single' }, { id: 'e5', from: 'c1', to: 'h2', type: 'single' },
        { id: 'e6', from: 'c3', to: 'h3', type: 'single' }, { id: 'e7', from: 'c3', to: 'h4', type: 'single' }, { id: 'e8', from: 'c3', to: 'h5', type: 'single' },
        { id: 'e9', from: 'c4', to: 'h6', type: 'single' }, { id: 'e10', from: 'c4', to: 'h7', type: 'single' }, { id: 'e11', from: 'c4', to: 'h8', type: 'single' },
      ],
    }),
  },

  // --- Bài 26: Ethylic alcohol (5 ví dụ: CH₃OH, C₂H₅OH, propan-1-ol, propan-2-ol, CH₃–O–CH₃) ---
  {
    id: 'iso_9_b26_ch3oh', gameId: 'isomer', grade: 9, chapterId: 'k9_c8', lesson: 'k9_b26',
    title: 'CH₃OH (Methyl alcohol – Methanol)', substanceName: 'methanol', exactMatch: true,
    formula: 'CH₃OH', target: 1, C: 1, H: 4, O: 1, N: 0, acyclic: true, requireGroup: 'alcohol',
    desc: 'Vẽ CTCT khai triển methanol (CH₃OH): alcohol đơn giản nhất gồm 1 C, 1 O và 4 H.',
    stepByStepHint: [
      'Nối đơn C–O–H để tạo nhóm chức alcohol –OH.',
      'Gắn 3 H còn lại vào nguyên tử C.'
    ],
    coreExplanation: 'Methanol (CH₃OH) cùng nhóm chức –OH như ethylic alcohol nhưng rất độc, không được dùng pha chế đồ uống.',
    sample: () => ({
      nodes: [
        { id: 'h1', el: 'H', x: 140, y: 200 }, { id: 'c1', el: 'C', x: 220, y: 200 },
        { id: 'h2', el: 'H', x: 220, y: 115 }, { id: 'h3', el: 'H', x: 220, y: 285 },
        { id: 'o1', el: 'O', x: 320, y: 200 }, { id: 'h4', el: 'H', x: 400, y: 200 },
      ],
      edges: [
        { id: 'e1', from: 'c1', to: 'h1', type: 'single' }, { id: 'e2', from: 'c1', to: 'h2', type: 'single' },
        { id: 'e3', from: 'c1', to: 'h3', type: 'single' }, { id: 'e4', from: 'c1', to: 'o1', type: 'single' },
        { id: 'e5', from: 'o1', to: 'h4', type: 'single' },
      ],
    }),
  },
  {
    id: 'iso_9_c2h5oh', gameId: 'isomer', grade: 9, chapterId: 'k9_c8', lesson: 'k9_b26',
    title: 'C₂H₅OH (Ethylic alcohol – CTCT khai triển)', substanceName: 'ethylic alcohol (ethanol)', exactMatch: true,
    formula: 'C₂H₅OH', target: 1, C: 2, H: 6, O: 1, N: 0, acyclic: true, requireGroup: 'alcohol',
    desc: 'Vẽ CTCT khai triển ethylic alcohol (2 C, 1 O, 6 H): mạch C–C–O–H đủ hóa trị C=4, O=2, H=1.',
    stepByStepHint: [
      'Đặt 2 nguyên tử C, 1 nguyên tử O và 6 nguyên tử H lên khung vẽ.',
      'Dùng công cụ Đơn (—) nối khung C–C–O, gắn 1 H vào O (tạo nhóm –O–H) và 5 H còn lại vào 2 C.'
    ],
    coreExplanation: 'Nhóm chức –OH liên kết trực tiếp với gốc ethyl tạo nên tính chất đặc trưng của ethylic alcohol (như phản ứng giải phóng khí H₂ với Na).',
    sample: () => ({
      nodes: [
        { id: 'c1', el: 'C', x: 165, y: 205 }, { id: 'c2', el: 'C', x: 265, y: 205 }, { id: 'o1', el: 'O', x: 365, y: 205 },
        { id: 'h1', el: 'H', x: 90, y: 205 },  { id: 'h2', el: 'H', x: 165, y: 120 }, { id: 'h3', el: 'H', x: 165, y: 290 },
        { id: 'h4', el: 'H', x: 265, y: 120 }, { id: 'h5', el: 'H', x: 265, y: 290 }, { id: 'h6', el: 'H', x: 445, y: 205 },
      ],
      edges: [
        { id: 'e1', from: 'c1', to: 'c2', type: 'single' }, { id: 'e2', from: 'c2', to: 'o1', type: 'single' },
        { id: 'e3', from: 'c1', to: 'h1', type: 'single' }, { id: 'e4', from: 'c1', to: 'h2', type: 'single' }, { id: 'e5', from: 'c1', to: 'h3', type: 'single' },
        { id: 'e6', from: 'c2', to: 'h4', type: 'single' }, { id: 'e7', from: 'c2', to: 'h5', type: 'single' }, { id: 'e8', from: 'o1', to: 'h6', type: 'single' },
      ],
    }),
  },
  {
    id: 'iso_9_b26_propan1ol', gameId: 'isomer', grade: 9, chapterId: 'k9_c8', lesson: 'k9_b26',
    title: 'Propan-1-ol (C₃H₇OH – nhóm –OH đầu mạch)', substanceName: 'propan-1-ol', exactMatch: true,
    formula: 'C₃H₇OH', target: 1, C: 3, H: 8, O: 1, N: 0, acyclic: true, requireGroup: 'alcohol',
    desc: 'Vẽ CTCT khai triển propan-1-ol (CH₃–CH₂–CH₂–OH): nhóm –OH gắn vào C đầu mạch 3 C.',
    stepByStepHint: [
      'Nối mạch liên tiếp C–C–C–O–H.',
      'Điền 3 H vào C đầu trái, 2 H vào mỗi C còn lại.'
    ],
    coreExplanation: 'Propan-1-ol là alcohol no, đơn chức, mạch hở có nhóm –OH gắn ở nguyên tử C số 1.',
    sample: () => ({
      nodes: [
        { id: 'c1', el: 'C', x: 125, y: 205 }, { id: 'c2', el: 'C', x: 215, y: 205 }, { id: 'c3', el: 'C', x: 305, y: 205 },
        { id: 'o1', el: 'O', x: 395, y: 205 }, { id: 'h8', el: 'H', x: 468, y: 205 },
        { id: 'h1', el: 'H', x: 55, y: 205 },  { id: 'h2', el: 'H', x: 125, y: 130 }, { id: 'h3', el: 'H', x: 125, y: 280 },
        { id: 'h4', el: 'H', x: 215, y: 130 }, { id: 'h5', el: 'H', x: 215, y: 280 },
        { id: 'h6', el: 'H', x: 305, y: 130 }, { id: 'h7', el: 'H', x: 305, y: 280 },
      ],
      edges: [
        { id: 'e1', from: 'c1', to: 'c2', type: 'single' }, { id: 'e2', from: 'c2', to: 'c3', type: 'single' },
        { id: 'e3', from: 'c3', to: 'o1', type: 'single' }, { id: 'e4', from: 'o1', to: 'h8', type: 'single' },
        { id: 'e5', from: 'c1', to: 'h1', type: 'single' }, { id: 'e6', from: 'c1', to: 'h2', type: 'single' }, { id: 'e7', from: 'c1', to: 'h3', type: 'single' },
        { id: 'e8', from: 'c2', to: 'h4', type: 'single' }, { id: 'e9', from: 'c2', to: 'h5', type: 'single' },
        { id: 'e10', from: 'c3', to: 'h6', type: 'single' }, { id: 'e11', from: 'c3', to: 'h7', type: 'single' },
      ],
    }),
  },
  {
    id: 'iso_9_b26_propan2ol', gameId: 'isomer', grade: 9, chapterId: 'k9_c8', lesson: 'k9_b26',
    title: 'Propan-2-ol (C₃H₇OH – nhóm –OH giữa mạch)', substanceName: 'propan-2-ol', exactMatch: true,
    formula: 'C₃H₇OH', target: 1, C: 3, H: 8, O: 1, N: 0, acyclic: true, requireGroup: 'alcohol',
    desc: 'Vẽ CTCT khai triển propan-2-ol (CH₃–CH(OH)–CH₃): gắn nhóm –O–H vào C ở giữa mạch 3 C.',
    stepByStepHint: [
      'Nối mạch C–C–C và gắn nhóm –O–H vào C ở giữa (C2).',
      'Gắn 1 H vào C2 và 3 H vào mỗi C hai đầu (tổng 8 H).'
    ],
    coreExplanation: 'Propan-2-ol (rượu isopropyl dùng sát khuẩn) là đồng phân vị trí nhóm chức –OH của propan-1-ol.',
    sample: () => ({
      nodes: [
        { id: 'c1', el: 'C', x: 170, y: 235 }, { id: 'c2', el: 'C', x: 275, y: 235 }, { id: 'c3', el: 'C', x: 380, y: 235 },
        { id: 'o1', el: 'O', x: 275, y: 145 }, { id: 'h8', el: 'H', x: 275, y: 75 },
        { id: 'h1', el: 'H', x: 95, y: 235 },  { id: 'h2', el: 'H', x: 170, y: 160 }, { id: 'h3', el: 'H', x: 170, y: 310 },
        { id: 'h4', el: 'H', x: 275, y: 315 },
        { id: 'h5', el: 'H', x: 380, y: 160 }, { id: 'h6', el: 'H', x: 380, y: 310 }, { id: 'h7', el: 'H', x: 455, y: 235 },
      ],
      edges: [
        { id: 'e1', from: 'c1', to: 'c2', type: 'single' }, { id: 'e2', from: 'c2', to: 'c3', type: 'single' },
        { id: 'e3', from: 'c2', to: 'o1', type: 'single' }, { id: 'e4', from: 'o1', to: 'h8', type: 'single' },
        { id: 'e5', from: 'c1', to: 'h1', type: 'single' }, { id: 'e6', from: 'c1', to: 'h2', type: 'single' }, { id: 'e7', from: 'c1', to: 'h3', type: 'single' },
        { id: 'e8', from: 'c2', to: 'h4', type: 'single' },
        { id: 'e9', from: 'c3', to: 'h5', type: 'single' }, { id: 'e10', from: 'c3', to: 'h6', type: 'single' }, { id: 'e11', from: 'c3', to: 'h7', type: 'single' },
      ],
    }),
  },
  {
    id: 'iso_9_b26_dm_ether', gameId: 'isomer', grade: 9, chapterId: 'k9_c8', lesson: 'k9_b26',
    title: 'CH₃–O–CH₃ (Dimethyl ether – So sánh C₂H₅OH)', substanceName: 'dimethyl ether (methoxymethane)', exactMatch: true,
    formula: 'CH₃OCH₃', target: 1, C: 2, H: 6, O: 1, N: 0, acyclic: true, requireGroup: 'ether',
    desc: 'Vẽ CTCT khai triển dimethyl ether (CH₃–O–CH₃): đặt O nằm giữa 2 nguyên tử C.',
    stepByStepHint: [
      'Nối khung C–O–C (mỗi đầu nối đơn với O).',
      'Gắn 3 H vào mỗi C; lúc này không có liên kết O–H nào nên không phản ứng với Na.'
    ],
    coreExplanation: 'Chính vì nguyên tử O nằm giữa 2 C mà không có nhóm –OH linh động nên CH₃–O–CH₃ khác hoàn toàn tính chất với C₂H₅OH.',
    sample: () => ({
      nodes: [
        { id: 'c1', el: 'C', x: 170, y: 205 }, { id: 'o1', el: 'O', x: 270, y: 205 }, { id: 'c2', el: 'C', x: 370, y: 205 },
        { id: 'h1', el: 'H', x: 95, y: 205 },  { id: 'h2', el: 'H', x: 170, y: 125 }, { id: 'h3', el: 'H', x: 170, y: 285 },
        { id: 'h4', el: 'H', x: 370, y: 125 }, { id: 'h5', el: 'H', x: 370, y: 285 }, { id: 'h6', el: 'H', x: 445, y: 205 },
      ],
      edges: [
        { id: 'e1', from: 'c1', to: 'o1', type: 'single' }, { id: 'e2', from: 'o1', to: 'c2', type: 'single' },
        { id: 'e3', from: 'c1', to: 'h1', type: 'single' }, { id: 'e4', from: 'c1', to: 'h2', type: 'single' }, { id: 'e5', from: 'c1', to: 'h3', type: 'single' },
        { id: 'e6', from: 'c2', to: 'h4', type: 'single' }, { id: 'e7', from: 'c2', to: 'h5', type: 'single' }, { id: 'e8', from: 'c2', to: 'h6', type: 'single' },
      ],
    }),
  },

  // --- Bài 27: Acetic acid (5 ví dụ: HCOOH, CH₃COOH, C₂H₅COOH, CH₃COOCH₃, CH₃COOC₂H₅) ---
  {
    id: 'iso_9_b27_hcooh', gameId: 'isomer', grade: 9, chapterId: 'k9_c8', lesson: 'k9_b27',
    title: 'HCOOH (Formic acid – Methanoic acid)', substanceName: 'formic acid (methanoic acid)', exactMatch: true,
    formula: 'HCOOH', target: 1, C: 1, H: 2, O: 2, N: 0, acyclic: true, requireGroup: 'carboxylic-acid',
    desc: 'Vẽ CTCT khai triển của formic acid (HCOOH): 1 H gắn vào C của nhóm –C(=O)–O–H.',
    stepByStepHint: [
      'Đặt 1 C trung tâm, dùng Đôi (=) nối với O₁ và Đơn (—) nối O₂–H.',
      'Nối đơn H còn lại trực tiếp vào nguyên tử C cho đủ hóa trị IV.'
    ],
    coreExplanation: 'Formic acid (HCOOH, có trong nọc kiến) là carboxylic acid đơn giản nhất nhưng vẫn mang đầy đủ nhóm –COOH.',
    sample: () => ({
      nodes: [
        { id: 'h1', el: 'H', x: 145, y: 215 }, { id: 'c1', el: 'C', x: 235, y: 215 },
        { id: 'o1', el: 'O', x: 235, y: 120 }, { id: 'o2', el: 'O', x: 335, y: 215 }, { id: 'h2', el: 'H', x: 415, y: 215 },
      ],
      edges: [
        { id: 'e1', from: 'h1', to: 'c1', type: 'single' }, { id: 'e2', from: 'c1', to: 'o1', type: 'double' },
        { id: 'e3', from: 'c1', to: 'o2', type: 'single' }, { id: 'e4', from: 'o2', to: 'h2', type: 'single' },
      ],
    }),
  },
  {
    id: 'iso_9_ch3cooh', gameId: 'isomer', grade: 9, chapterId: 'k9_c8', lesson: 'k9_b27',
    title: 'CH₃COOH (Acetic acid – CTCT khai triển)', substanceName: 'acetic acid (ethanoic acid)', exactMatch: true,
    formula: 'CH₃COOH', target: 1, C: 2, H: 4, O: 2, N: 0, acyclic: true, requireGroup: 'carboxylic-acid',
    desc: 'Vẽ CTCT khai triển acetic acid (2 C, 2 O, 4 H): gồm nhóm –COOH (1 C=O, 1 –O–H) và 3 H ở –CH₃.',
    stepByStepHint: [
      'Nối đơn C–C, sau đó gắn 3 H vào nguyên tử C thứ nhất.',
      'Trên C thứ hai: dùng công cụ Đôi (=) nối với O₁ (C=O), và dùng Đơn (—) nối C–O₂–H.'
    ],
    coreExplanation: 'Nhóm carboxyl (–COOH) kết hợp nhóm C=O hút electron mạnh làm liên kết O–H phân cực mạnh, quyết định tính acid của giấm ăn.',
    sample: () => ({
      nodes: [
        { id: 'c1', el: 'C', x: 165, y: 215 }, { id: 'c2', el: 'C', x: 275, y: 215 },
        { id: 'o1', el: 'O', x: 275, y: 120 }, { id: 'o2', el: 'O', x: 375, y: 215 },
        { id: 'h1', el: 'H', x: 90, y: 215 },  { id: 'h2', el: 'H', x: 165, y: 130 }, { id: 'h3', el: 'H', x: 165, y: 300 },
        { id: 'h4', el: 'H', x: 455, y: 215 },
      ],
      edges: [
        { id: 'e1', from: 'c1', to: 'c2', type: 'single' }, { id: 'e2', from: 'c2', to: 'o1', type: 'double' },
        { id: 'e3', from: 'c2', to: 'o2', type: 'single' }, { id: 'e4', from: 'o2', to: 'h4', type: 'single' },
        { id: 'e5', from: 'c1', to: 'h1', type: 'single' }, { id: 'e6', from: 'c1', to: 'h2', type: 'single' }, { id: 'e7', from: 'c1', to: 'h3', type: 'single' },
      ],
    }),
  },
  {
    id: 'iso_9_b27_c2h5cooh', gameId: 'isomer', grade: 9, chapterId: 'k9_c8', lesson: 'k9_b27',
    title: 'C₂H₅COOH (Propanoic acid – 3C)', substanceName: 'propanoic acid', exactMatch: true,
    formula: 'C₂H₅COOH', target: 1, C: 3, H: 6, O: 2, N: 0, acyclic: true, requireGroup: 'carboxylic-acid',
    desc: 'Vẽ CTCT khai triển propanoic acid (CH₃–CH₂–COOH): 3 C, 2 O và 6 H đủ hóa trị.',
    stepByStepHint: [
      'Nối mạch C1–C2–C3 bằng liên kết đơn.',
      'Trên C3 lập nhóm –C(=O)–O–H; gắn 3 H vào C1 và 2 H vào C2.'
    ],
    coreExplanation: 'Propanoic acid là carboxylic acid no, đơn chức mạch 3 C kế tiếp acetic acid.',
    sample: () => ({
      nodes: [
        { id: 'h1', el: 'H', x: 55, y: 215 },  { id: 'c1', el: 'C', x: 125, y: 215 },
        { id: 'h2', el: 'H', x: 125, y: 135 }, { id: 'h3', el: 'H', x: 125, y: 295 },
        { id: 'c2', el: 'C', x: 210, y: 215 }, { id: 'h4', el: 'H', x: 210, y: 135 }, { id: 'h5', el: 'H', x: 210, y: 295 },
        { id: 'c3', el: 'C', x: 295, y: 215 }, { id: 'o1', el: 'O', x: 295, y: 125 },
        { id: 'o2', el: 'O', x: 380, y: 215 }, { id: 'h6', el: 'H', x: 455, y: 215 },
      ],
      edges: [
        { id: 'e1', from: 'c1', to: 'c2', type: 'single' }, { id: 'e2', from: 'c2', to: 'c3', type: 'single' },
        { id: 'e3', from: 'c3', to: 'o1', type: 'double' }, { id: 'e4', from: 'c3', to: 'o2', type: 'single' }, { id: 'e5', from: 'o2', to: 'h6', type: 'single' },
        { id: 'e6', from: 'c1', to: 'h1', type: 'single' }, { id: 'e7', from: 'c1', to: 'h2', type: 'single' }, { id: 'e8', from: 'c1', to: 'h3', type: 'single' },
        { id: 'e9', from: 'c2', to: 'h4', type: 'single' }, { id: 'e10', from: 'c2', to: 'h5', type: 'single' },
      ],
    }),
  },
  {
    id: 'iso_9_b27_ch3cooch3', gameId: 'isomer', grade: 9, chapterId: 'k9_c8', lesson: 'k9_b27',
    title: 'CH₃COOCH₃ (Methyl acetate – Ester)', substanceName: 'methyl acetate', exactMatch: true,
    formula: 'CH₃COOCH₃', target: 1, C: 3, H: 6, O: 2, N: 0, acyclic: true, requireGroup: 'methyl-acetate',
    desc: 'Vẽ CTCT khai triển methyl acetate (CH₃–C(=O)–O–CH₃): ester tạo từ acetic acid và methanol.',
    stepByStepHint: [
      'Dựng phần gốc acetic bên trái: CH₃–C(=O)–O–.',
      'Gắn vào O cầu nối nhóm –CH₃ (1 C và 3 H).'
    ],
    coreExplanation: 'Khi thay H của nhóm –COOH trong acetic acid bằng gốc hydrocarbon (–CH₃ hoặc –C₂H₅) ta thu được ester không còn tính acid.',
    sample: () => ({
      nodes: [
        { id: 'h1', el: 'H', x: 65, y: 215 },  { id: 'c1', el: 'C', x: 135, y: 215 },
        { id: 'h2', el: 'H', x: 135, y: 135 }, { id: 'h3', el: 'H', x: 135, y: 295 },
        { id: 'c2', el: 'C', x: 225, y: 215 }, { id: 'o1', el: 'O', x: 225, y: 125 },
        { id: 'o2', el: 'O', x: 315, y: 215 }, { id: 'c3', el: 'C', x: 405, y: 215 },
        { id: 'h4', el: 'H', x: 405, y: 135 }, { id: 'h5', el: 'H', x: 405, y: 295 }, { id: 'h6', el: 'H', x: 480, y: 215 },
      ],
      edges: [
        { id: 'e1', from: 'c1', to: 'c2', type: 'single' }, { id: 'e2', from: 'c2', to: 'o1', type: 'double' },
        { id: 'e3', from: 'c2', to: 'o2', type: 'single' }, { id: 'e4', from: 'o2', to: 'c3', type: 'single' },
        { id: 'e5', from: 'c1', to: 'h1', type: 'single' }, { id: 'e6', from: 'c1', to: 'h2', type: 'single' }, { id: 'e7', from: 'c1', to: 'h3', type: 'single' },
        { id: 'e8', from: 'c3', to: 'h4', type: 'single' }, { id: 'e9', from: 'c3', to: 'h5', type: 'single' }, { id: 'e10', from: 'c3', to: 'h6', type: 'single' },
      ],
    }),
  },
  {
    id: 'iso_9_ch3cooc2h5', gameId: 'isomer', grade: 9, chapterId: 'k9_c8', lesson: 'k9_b27',
    title: 'CH₃COOC₂H₅ (Ethyl acetate – CTCT khai triển)', substanceName: 'ethyl acetate', exactMatch: true,
    formula: 'CH₃COOC₂H₅', target: 1, C: 4, H: 8, O: 2, N: 0, acyclic: true, requireGroup: 'ethyl-acetate',
    desc: 'Vẽ CTCT khai triển ethyl acetate (4 C, 2 O, 8 H): mạch CH₃–C(=O)–O–CH₂–CH₃ đủ mọi gạch H.',
    stepByStepHint: [
      'Dựng phần gốc acid bên trái C–C(=O)–O và gắn 3 H vào C đầu tiên (–CH₃).',
      'Nối tiếp cầu –O– với 2 C bên phải (–C–C) rồi điền nốt 5 H vào 2 C này.'
    ],
    coreExplanation: 'Phản ứng ester hóa giữa CH₃COOH và C₂H₅OH (xúc tác H₂SO₄ đặc, đun nóng) tách H₂O tạo ester CH₃COOC₂H₅ có mùi thơm dễ chịu, ít tan trong nước.',
    sample: () => ({
      nodes: [
        { id: 'h1', el: 'H', x: 60, y: 220 },  { id: 'c1', el: 'C', x: 130, y: 220 },
        { id: 'h2', el: 'H', x: 130, y: 140 }, { id: 'h3', el: 'H', x: 130, y: 300 },
        { id: 'c2', el: 'C', x: 215, y: 220 }, { id: 'o1', el: 'O', x: 215, y: 135 },
        { id: 'o2', el: 'O', x: 295, y: 220 }, { id: 'c3', el: 'C', x: 375, y: 220 },
        { id: 'h4', el: 'H', x: 375, y: 140 }, { id: 'h5', el: 'H', x: 375, y: 300 },
        { id: 'c4', el: 'C', x: 460, y: 220 },
        { id: 'h6', el: 'H', x: 460, y: 140 }, { id: 'h7', el: 'H', x: 460, y: 300 }, { id: 'h8', el: 'H', x: 530, y: 220 },
      ],
      edges: [
        { id: 'e1', from: 'c1', to: 'c2', type: 'single' }, { id: 'e2', from: 'c2', to: 'o1', type: 'double' },
        { id: 'e3', from: 'c2', to: 'o2', type: 'single' }, { id: 'e4', from: 'o2', to: 'c3', type: 'single' },
        { id: 'e5', from: 'c3', to: 'c4', type: 'single' },
        { id: 'e6', from: 'c1', to: 'h1', type: 'single' }, { id: 'e7', from: 'c1', to: 'h2', type: 'single' }, { id: 'e8', from: 'c1', to: 'h3', type: 'single' },
        { id: 'e9', from: 'c3', to: 'h4', type: 'single' }, { id: 'e10', from: 'c3', to: 'h5', type: 'single' },
        { id: 'e11', from: 'c4', to: 'h6', type: 'single' }, { id: 'e12', from: 'c4', to: 'h7', type: 'single' }, { id: 'e13', from: 'c4', to: 'h8', type: 'single' },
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
  {
    id: 'drl_9_21', gameId: 'drill', grade: 9, chapterId: 'k9_c8', lesson: 'k9_b27', title: 'Chuyển hóa cơ bản: C₂H₅OH → CH₃COOH → CH₃COOC₂H₅',
    topic: 'Ethylic alcohol & Acetic acid',
    q: 'Trong sơ đồ chuyển hóa: C₂H₅OH —(1)→ CH₃COOH —(2)→ CH₃COOC₂H₅. Điều kiện tương ứng cho giai đoạn (1) và giai đoạn (2) lần lượt là gì?',
    options: [
      '(1) + O₂, men giấm (25–30 °C); (2) + C₂H₅OH, H₂SO₄ đặc, đun nóng',
      '(1) + NaOH, đun nóng; (2) + H₂, Ni, t°',
      '(1) + H₂SO₄ đặc ở 170 °C; (2) + Cl₂, ánh sáng',
      '(1) Đốt cháy trong O₂ dư; (2) + CaCO₃',
    ],
    ans: 0,
    stepByStepHint: [
      'Giai đoạn (1) lên men giấm: oxi hóa nhẹ ethylic alcohol bằng O₂ không khí nhờ men giấm tạo acetic acid.',
      'Giai đoạn (2) phản ứng ester hóa: CH₃COOH + C₂H₅OH ⇌ CH₃COOC₂H₅ + H₂O (xúc tác H₂SO₄ đặc, t°).',
    ],
    coreExplanation: 'Đây là chuỗi phản ứng hữu cơ trọng tâm của Chương VIII KHTN 9 KNTT: từ tinh bột/đường lên men thành ethylic alcohol → lên men giấm thành acetic acid → ester hóa tạo ethyl acetate có mùi thơm hoa quả.'
  },
  {
    id: 'drl_9_22', gameId: 'drill', grade: 9, chapterId: 'k9_c8', lesson: 'k9_b27', title: 'Tẩy cặn ấm đun nước bằng Giấm ăn (CH₃COOH)',
    topic: 'Acetic acid & Thực tiễn',
    q: 'Để tẩy lớp cặn trắng CaCO₃ bám dưới đáy ấm đun nước, người ta dùng dung dịch giấm ăn (CH₃COOH) chứ KHÔNG dùng cồn (C₂H₅OH) vì sao?',
    options: [
      'CH₃COOH có tính acid đẩy được CO₂ ra khỏi CaCO₃, còn C₂H₅OH trung tính không phản ứng',
      'C₂H₅OH tạo kết tủa CaCO₃ dày hơn',
      'CH₃COOH nhẹ hơn nước nên nổi trên bề mặt',
      'C₂H₅OH chỉ phản ứng với CaCO₃ khi có Cu(OH)₂',
    ],
    ans: 0,
    stepByStepHint: [
      'Cặn ấm nước chủ yếu là muối không tan CaCO₃ (và MgCO₃).',
      '2CH₃COOH + CaCO₃ → (CH₃COO)₂Ca (tan) + CO₂↑ + H₂O; nhóm –OH của C₂H₅OH không có tính acid.',
    ],
    coreExplanation: 'Nhóm carboxyl (–COOH) tạo tính acid yếu cho acetic acid, mạnh hơn carbonic acid H₂CO₃ nên hòa tan sạch cặn carbonate thành muối acetate tan.'
  },
  {
    id: 'drl_9_23', gameId: 'drill', grade: 9, chapterId: 'k9_c7', lesson: 'k9_b24', difficulty: 2,
    title: 'So sánh Phản ứng thế Alkane vs Phản ứng cộng Alkene',
    topic: 'Bài 23–24: Alkane & Alkene',
    q: 'Phản ứng đặc trưng nhất giúp phân biệt Ethylene (C₂H₄) với Methane (CH₄) ở điều kiện thường là gì?',
    options: [
      'C₂H₄ tham gia phản ứng CỘNG làm mất màu dung dịch nước Br₂ ngay ở nhiệt độ thường; CH₄ chỉ THẾ khi có ánh sáng',
      'CH₄ làm mất màu nước Br₂ nhanh hơn C₂H₄',
      'Cả hai đều không tác dụng với dung dịch Br₂ và KMnO₄',
      'Chỉ CH₄ có phản ứng cháy tỏa nhiệt với O₂',
    ],
    ans: 0,
    misconception: 'Đừng nhầm phản ứng của methane với Cl₂ (cần ánh sáng, phản ứng thế) sang dung dịch Br₂ ở điều kiện thường!',
    stepByStepHint: [
      'Methane chỉ chứa liên kết đơn bền vững nên không tác dụng nước Br₂ ở điều kiện thường.',
      'Ethylene chứa 1 liên kết đôi C=C kém bền dễ bẻ gãy tham gia phản ứng cộng: C₂H₄ + Br₂ → C₂H₄Br₂.',
    ],
    coreExplanation: 'Liên kết đôi C=C quyết định tính chất đặc trưng của alkene (phản ứng cộng H₂, Br₂, trùng hợp), khác hẳn liên kết đơn no của alkane (chỉ thế halogen khi chiếu sáng/đun nóng).',
  },
  {
    id: 'drl_9_24', gameId: 'drill', grade: 9, chapterId: 'k9_c6', lesson: 'k9_b19', difficulty: 3,
    title: 'Bẫy Kim loại kiềm (K, Na, Ca, Ba) vào dung dịch muối CuSO₄',
    topic: 'Bài 19: Dãy hoạt động hóa học',
    q: 'Thả mẩu kim loại Na (hoặc Ba) vào cốc chứa dung dịch CuSO₄ dư. Hiện tượng và kết tủa thu được là gì?',
    options: [
      'Kim loại tan, sủi bọt khí H₂ không màu và xuất hiện kết tủa xanh lam Cu(OH)₂ (nếu dùng Ba có thêm ↓ trắng BaSO₄)',
      'Đẩy ngay kim loại Cu màu đỏ bám ra, không có bọt khí',
      'Chỉ có bọt khí O₂ bay ra, không tạo kết tủa',
      'Không xảy ra phản ứng hóa học nào',
    ],
    ans: 0,
    misconception: 'Cảnh giác bẫy "kim loại đứng trước đẩy kim loại đứng sau"! K, Na, Ca, Ba tan trong nước trước tạo kiềm + H₂↑, sau đó kiềm mới phản ứng trao đổi tạo Cu(OH)₂↓.',
    stepByStepHint: [
      'Bước 1: 2Na + 2H₂O → 2NaOH + H₂↑ (sủi bọt khí không màu).',
      'Bước 2: 2NaOH + CuSO₄ → Cu(OH)₂↓ (xanh lam) + Na₂SO₄.',
    ],
    coreExplanation: 'Quy tắc kim loại mạnh đẩy kim loại yếu ra khỏi dung dịch muối chỉ áp dụng từ Mg trở đi (không tan trực tiếp trong nước ở điều kiện thường).',
  },
  {
    id: 'drl_9_25', gameId: 'drill', grade: 9, chapterId: 'k9_c9', lesson: 'k9_b29', difficulty: 4,
    title: 'Bẫy Tỉ lệ tráng bạc khi Thủy phân Saccharose và Tinh bột',
    topic: 'Bài 29–30: Carbohydrate',
    q: 'Saccharose (C₁₂H₂₂O₁₁) ban đầu không tráng bạc, nhưng sau khi đun với acid loãng để thủy phân hoàn toàn thì 1 mol saccharose cho tối đa bao nhiêu mol Ag khi tác dụng Tollens?',
    options: [
      '4 mol Ag (vì sinh ra cả 1 mol glucose và 1 mol fructose)',
      '2 mol Ag (vì tưởng chỉ sinh ra 1 mol glucose)',
      '0 mol Ag (vì vẫn không phản ứng)',
      '1 mol Ag',
    ],
    ans: 0,
    misconception: 'Nhiều học sinh chỉ nhớ Glucose tráng bạc mà quên Fructose trong môi trường kiềm NH₃ (Tollens) cũng chuyển hóa thành Glucose nên 1 saccharose → 2 monosaccharide → 4 Ag!',
    stepByStepHint: [
      'Thủy phân 1 mol saccharose: C₁₂H₂₂O₁₁ + H₂O —(H⁺)→ C₆H₁₂O₆ (glucose) + C₆H₁₂O₆ (fructose).',
      '1 mol glucose → 2 Ag và 1 mol fructose → 2 Ag ⇒ Tổng = 4 mol Ag.',
    ],
    coreExplanation: 'Trong khi 1 mol tinh bột [(C₆H₁₀O₅)ₙ] thủy phân mỗi mắt xích cho 1 glucose (2 Ag), thì 1 mol disaccharide saccharose cho đồng thời cả glucose và fructose nên thu được tới 4 mol Ag.',
  },
  {
    id: 'drl_9_26', gameId: 'drill', grade: 9, chapterId: 'k9_c9', lesson: 'k9_b28', difficulty: 3,
    title: 'So sánh Thủy phân Chất béo trong Acid vs trong Kiềm',
    topic: 'Bài 28: Lipid & Chất béo',
    q: 'Điểm khác nhau cốt lõi giữa phản ứng thủy phân chất béo trong môi trường ACID (H⁺) và trong môi trường KIỀM (NaOH — xà phòng hóa) là gì?',
    options: [
      'Thủy phân trong acid là phản ứng thuận nghịch (⇌) tạo acid béo; trong kiềm là phản ứng một chiều (→) tạo muối xà phòng',
      'Cả hai đều chỉ tạo muối sodium và nước',
      'Chỉ thủy phân trong môi trường acid mới sinh ra glycerol C₃H₅(OH)₃',
      'Thủy phân trong kiềm cần ánh sáng mặt trời và không tạo glycerol',
    ],
    ans: 0,
    misconception: 'Không nhầm lẫn phản ứng xà phòng hóa (một chiều, không còn nhóm –COOH tự do để tái ester hóa) với thủy phân thuận nghịch trong H⁺!',
    stepByStepHint: [
      'Cả hai phản ứng đều sinh ra sản phẩm chung là glycerol C₃H₅(OH)₃.',
      'Trong NaOH dư, acid béo lập tức bị trung hòa hoàn toàn thành muối RCOONa (phản ứng 1 chiều).',
    ],
    coreExplanation: 'Chất béo là triester của glycerol và acid béo; thủy phân bằng kiềm NaOH/KOH gọi là phản ứng xà phòng hóa (1 chiều hoàn toàn, hiệu suất cao hơn thủy phân acid).',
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

export const DATA_GRADE_9 = RAW_DATA_GRADE_9.map((it) => ({
  ...it,
  difficulty: Number.isInteger(it.difficulty)
    ? it.difficulty
    : it.gameId === 'bingo'
      ? 2
      : it.gameId === 'lab'
        ? 2
        : it.gameId === 'isomer'
          ? (it.target >= 2 ? 3 : 2)
          : it.topic?.includes('Đúng / Sai')
            ? 3
            : 2,
}));

