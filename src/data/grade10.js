// Helper dựng 3 chế độ hiển thị muối Al₂(SO₄)₃ (dùng trong DATA_GRADE_10)
function buildAl2SO43Sample(saltMode = 'ctct_pi') {
  if (saltMode === 'ion') {
    return {
      nodes: [
        { id: 'al1', el: 'Al', x: 65, y: 135, loneE: 0, charge: '+3' },
        { id: 'al2', el: 'Al', x: 65, y: 255, loneE: 0, charge: '+3' },
        ...[0, 1, 2].flatMap(k => {
          const cx = 205 + k * 145, cy = 195;
          return [
            { id: `s_${k}`, el: 'S', x: cx, y: cy, loneE: 0, charge: '' },
            { id: `ot_${k}`, el: 'O', x: cx, y: cy - 68, loneE: 6, charge: '' },
            { id: `ob_${k}`, el: 'O', x: cx, y: cy + 68, loneE: 6, charge: '' },
            { id: `ol_${k}`, el: 'O', x: cx - 54, y: cy, loneE: 6, charge: '-1' },
            { id: `or_${k}`, el: 'O', x: cx + 54, y: cy, loneE: 6, charge: '-1' },
          ];
        }),
      ],
      edges: [0, 1, 2].flatMap(k => [
        { id: `e1_${k}`, from: `s_${k}`, to: `ot_${k}`, type: 'dative' },
        { id: `e2_${k}`, from: `s_${k}`, to: `ob_${k}`, type: 'dative' },
        { id: `e3_${k}`, from: `s_${k}`, to: `ol_${k}`, type: 'single' },
        { id: `e4_${k}`, from: `s_${k}`, to: `or_${k}`, type: 'single' },
      ]),
    };
  }
  const termType = saltMode === 'ctct_pi' ? 'double' : 'dative';
  const termLone = saltMode === 'ctct_pi' ? 4 : 6;
  return {
    nodes: [
      { id: 'al1', el: 'Al', x: 280, y: 125, loneE: 0, charge: '' },
      { id: 'al2', el: 'Al', x: 280, y: 270, loneE: 0, charge: '' },
      { id: 'o1', el: 'O', x: 185, y: 80, loneE: 4, charge: '' },
      { id: 'o2', el: 'O', x: 185, y: 150, loneE: 4, charge: '' },
      { id: 's1', el: 'S', x: 105, y: 115, loneE: 0, charge: '' },
      { id: 'o1t', el: 'O', x: 42, y: 72, loneE: termLone, charge: '' },
      { id: 'o2t', el: 'O', x: 42, y: 158, loneE: termLone, charge: '' },
      { id: 'o3', el: 'O', x: 375, y: 155, loneE: 4, charge: '' },
      { id: 'o4', el: 'O', x: 375, y: 240, loneE: 4, charge: '' },
      { id: 's2', el: 'S', x: 460, y: 198, loneE: 0, charge: '' },
      { id: 'o3t', el: 'O', x: 530, y: 155, loneE: termLone, charge: '' },
      { id: 'o4t', el: 'O', x: 530, y: 240, loneE: termLone, charge: '' },
      { id: 'o5', el: 'O', x: 185, y: 240, loneE: 4, charge: '' },
      { id: 'o6', el: 'O', x: 185, y: 315, loneE: 4, charge: '' },
      { id: 's3', el: 'S', x: 105, y: 278, loneE: 0, charge: '' },
      { id: 'o5t', el: 'O', x: 42, y: 235, loneE: termLone, charge: '' },
      { id: 'o6t', el: 'O', x: 42, y: 322, loneE: termLone, charge: '' },
    ],
    edges: [
      { id: 'e1', from: 'al1', to: 'o1', type: 'single' }, { id: 'e2', from: 'al1', to: 'o2', type: 'single' }, { id: 'e3', from: 'al1', to: 'o3', type: 'single' },
      { id: 'e4', from: 'al2', to: 'o4', type: 'single' }, { id: 'e5', from: 'al2', to: 'o5', type: 'single' }, { id: 'e6', from: 'al2', to: 'o6', type: 'single' },
      { id: 'e7', from: 'o1', to: 's1', type: 'single' }, { id: 'e8', from: 'o2', to: 's1', type: 'single' }, { id: 'e9', from: 's1', to: 'o1t', type: termType }, { id: 'e10', from: 's1', to: 'o2t', type: termType },
      { id: 'e11', from: 'o3', to: 's2', type: 'single' }, { id: 'e12', from: 'o4', to: 's2', type: 'single' }, { id: 'e13', from: 's2', to: 'o3t', type: termType }, { id: 'e14', from: 's2', to: 'o4t', type: termType },
      { id: 'e15', from: 'o5', to: 's3', type: 'single' }, { id: 'e16', from: 'o6', to: 's3', type: 'single' }, { id: 'e17', from: 's3', to: 'o5t', type: termType }, { id: 'e18', from: 's3', to: 'o6t', type: termType },
    ],
  };
}


// ==================== MODULE 3: DATA_GRADE_10 ====================
export const DATA_GRADE_10 = [
  // Lewis (12 phân tử — Ch. 3 Liên kết hóa học)
  {
    id: 'lew_10_h2o', gameId: 'lewis', grade: 10, chapterId: 'k10_c3', title: 'H₂O (Nước)',
    formula: 'H₂O', name: 'Nước', atoms: { H: 2, O: 1 }, totalValence: 8,
    stepByStepHint: [
      'Tính tổng electron hóa trị = 2×1 + 6 = 8e.',
      'Đặt O ở giữa nối đơn với 2 H (dùng 4e), đặt 2 cặp e tự do (4e) còn lại lên O.'
    ],
    coreExplanation: 'O có độ âm điện lớn (3,44) và 6e hóa trị nên góp chung 2e với 2 H để đạt octet (8e), còn lại 2 cặp e chưa liên kết tạo dạng chữ V.',
    sample: () => ({
      nodes: [{ id: 's1', el: 'H', x: 170, y: 195, loneE: 0, charge: '' }, { id: 's2', el: 'O', x: 280, y: 195, loneE: 4, charge: '' }, { id: 's3', el: 'H', x: 390, y: 195, loneE: 0, charge: '' }],
      edges: [{ id: 'e1', from: 's1', to: 's2', type: 'single' }, { id: 'e2', from: 's2', to: 's3', type: 'single' }],
    }),
    validate: (nodes, edges) => {
      const O = nodes.find(n => n.el === 'O'), Hs = nodes.filter(n => n.el === 'H');
      if (!O || Hs.length !== 2 || edges.length !== 2 || O.loneE !== 4 || Hs.some(h => h.loneE !== 0)) return null;
      return Hs.every(h => edges.some(e => e.type === 'single' && ((e.from === O.id && e.to === h.id) || (e.to === O.id && e.from === h.id))))
        ? 'Chuẩn Octet (2 liên kết đơn O–H, 2 cặp e tự do trên O)' : null;
    },
  },
  {
    id: 'lew_10_nh3', gameId: 'lewis', grade: 10, chapterId: 'k10_c3', title: 'NH₃ (Ammonia)',
    formula: 'NH₃', name: 'Ammonia', atoms: { N: 1, H: 3 }, totalValence: 8,
    stepByStepHint: [
      'Tổng e hóa trị = 5 + 3×1 = 8e.',
      'Đặt N ở giữa nối đơn với 3 H (dùng 6e), đặt 1 cặp e tự do còn lại lên N.'
    ],
    coreExplanation: 'N có 5e hóa trị nên tạo 3 liên kết cộng hóa trị có cực với 3 H để đạt octet; cặp e tự do trên N giải thích tính base và khả năng tạo liên kết cho–nhận.',
    sample: () => ({
      nodes: [
        { id: 's1', el: 'N', x: 280, y: 165, loneE: 2, charge: '' },
        { id: 's2', el: 'H', x: 185, y: 245, loneE: 0, charge: '' },
        { id: 's3', el: 'H', x: 280, y: 268, loneE: 0, charge: '' },
        { id: 's4', el: 'H', x: 375, y: 245, loneE: 0, charge: '' },
      ],
      edges: [{ id: 'e1', from: 's1', to: 's2', type: 'single' }, { id: 'e2', from: 's1', to: 's3', type: 'single' }, { id: 'e3', from: 's1', to: 's4', type: 'single' }],
    }),
    validate: (nodes, edges) => {
      const N = nodes.find(n => n.el === 'N'), Hs = nodes.filter(n => n.el === 'H');
      if (!N || Hs.length !== 3 || edges.length !== 3 || N.loneE !== 2 || Hs.some(h => h.loneE !== 0)) return null;
      return Hs.every(h => edges.some(e => e.type === 'single' && ((e.from === N.id && e.to === h.id) || (e.to === N.id && e.from === h.id))))
        ? 'Chuẩn Octet (3 liên kết đơn N–H, 1 cặp e tự do trên N)' : null;
    },
  },
  {
    id: 'lew_10_n2', gameId: 'lewis', grade: 10, chapterId: 'k10_c3', title: 'N₂ (Nitrogen · N≡N)',
    formula: 'N₂', name: 'Nitrogen (không phân cực)', atoms: { N: 2 }, totalValence: 10,
    stepByStepHint: [
      'Tổng e hóa trị = 2×5 = 10e.',
      'Tạo liên kết ba N≡N (dùng 6e), đặt mỗi nguyên tử N 1 cặp e tự do (2e).'
    ],
    coreExplanation: 'Hai nguyên tử N giống hệt nhau (Δχ = 0) góp chung 3 cặp electron tạo liên kết ba N≡N (1σ, 2π) có năng lượng liên kết rất lớn (945 kJ/mol) nên khí N₂ rất trơ ở nhiệt độ thường.',
    sample: () => ({
      nodes: [{ id: 'n1', el: 'N', x: 210, y: 195, loneE: 2, charge: '' }, { id: 'n2', el: 'N', x: 350, y: 195, loneE: 2, charge: '' }],
      edges: [{ id: 'e1', from: 'n1', to: 'n2', type: 'triple' }],
    }),
    validate: (nodes, edges) => {
      const Ns = nodes.filter(n => n.el === 'N');
      if (Ns.length !== 2 || edges.length !== 1 || Ns.some(n => n.loneE !== 2)) return null;
      return edges[0].type === 'triple' ? 'Chuẩn Octet (N≡N · 1σ, 2π, cộng hóa trị không phân cực)' : null;
    },
  },
  {
    id: 'lew_10_hcl', gameId: 'lewis', grade: 10, chapterId: 'k10_c3', title: 'HCl (Hydrogen chloride)',
    formula: 'HCl', name: 'Hydrogen chloride (phân cực)', atoms: { H: 1, Cl: 1 }, totalValence: 8,
    stepByStepHint: [
      'Tổng e hóa trị = 1 + 7 = 8e.',
      'Nối đơn H–Cl (2e) và đặt 3 cặp e tự do (6e) lên Cl để đạt octet.'
    ],
    coreExplanation: 'Hiệu độ âm điện Δχ = 3,16 - 2,20 = 0,96 (0,4 ≤ Δχ < 1,7) nên H–Cl là liên kết cộng hóa trị có cực, cặp electron dùng chung lệch về phía nguyên tử Cl.',
    sample: () => ({
      nodes: [{ id: 'h1', el: 'H', x: 215, y: 195, loneE: 0, charge: '' }, { id: 'cl1', el: 'Cl', x: 345, y: 195, loneE: 6, charge: '' }],
      edges: [{ id: 'e1', from: 'h1', to: 'cl1', type: 'single' }],
    }),
    validate: (nodes, edges) => {
      const H = nodes.find(n => n.el === 'H'), Cl = nodes.find(n => n.el === 'Cl');
      if (!H || !Cl || edges.length !== 1 || H.loneE !== 0 || Cl.loneE !== 6) return null;
      return edges[0].type === 'single' ? 'Chuẩn Octet (H–Cl · liên kết cộng hóa trị có cực)' : null;
    },
  },
  {
    id: 'lew_10_ch4', gameId: 'lewis', grade: 10, chapterId: 'k10_c3', title: 'CH₄ (Methane)',
    formula: 'CH₄', name: 'Methane', atoms: { C: 1, H: 4 }, totalValence: 8,
    stepByStepHint: [
      'Tổng e hóa trị = 4 + 4×1 = 8e.',
      'Đặt C ở giữa tạo 4 liên kết đơn C–H; không còn e tự do nào.'
    ],
    coreExplanation: 'Nguyên tử C có 4e hóa trị góp chung với 4 H để đạt octet (8e), tạo 4 liên kết đơn C–H đối xứng tứ diện đều nên phân tử CH₄ không phân cực.',
    sample: () => ({
      nodes: [
        { id: 'c1', el: 'C', x: 280, y: 195, loneE: 0, charge: '' },
        { id: 'h1', el: 'H', x: 280, y: 100, loneE: 0, charge: '' },
        { id: 'h2', el: 'H', x: 280, y: 290, loneE: 0, charge: '' },
        { id: 'h3', el: 'H', x: 185, y: 195, loneE: 0, charge: '' },
        { id: 'h4', el: 'H', x: 375, y: 195, loneE: 0, charge: '' },
      ],
      edges: [
        { id: 'e1', from: 'c1', to: 'h1', type: 'single' }, { id: 'e2', from: 'c1', to: 'h2', type: 'single' },
        { id: 'e3', from: 'c1', to: 'h3', type: 'single' }, { id: 'e4', from: 'c1', to: 'h4', type: 'single' },
      ],
    }),
    validate: (nodes, edges) => {
      const C = nodes.find(n => n.el === 'C'), Hs = nodes.filter(n => n.el === 'H');
      if (!C || Hs.length !== 4 || edges.length !== 4 || C.loneE !== 0 || Hs.some(h => h.loneE !== 0)) return null;
      return Hs.every(h => edges.some(e => e.type === 'single' && ((e.from === C.id && e.to === h.id) || (e.to === C.id && e.from === h.id))))
        ? 'Chuẩn Octet (4 liên kết đơn C–H · 4σ, 0π)' : null;
    },
  },
  {
    id: 'lew_10_co2', gameId: 'lewis', grade: 10, chapterId: 'k10_c3', title: 'CO₂ (Carbon dioxide)',
    formula: 'CO₂', name: 'Carbon dioxide', atoms: { C: 1, O: 2 }, totalValence: 16,
    stepByStepHint: [
      'Tổng e hóa trị = 4 + 2×6 = 16e.',
      'Đặt C (độ âm điện nhỏ hơn) ở giữa, tạo 2 nối đôi C=O; mỗi O còn 4e tự do.'
    ],
    coreExplanation: 'C có độ âm điện nhỏ hơn O nên là nguyên tử trung tâm; tạo 2 liên kết đôi đối xứng O=C=O khiến phân tử thẳng và không phân cực.',
    sample: () => ({
      nodes: [{ id: 's1', el: 'O', x: 160, y: 195, loneE: 4, charge: '' }, { id: 's2', el: 'C', x: 280, y: 195, loneE: 0, charge: '' }, { id: 's3', el: 'O', x: 400, y: 195, loneE: 4, charge: '' }],
      edges: [{ id: 'e1', from: 's1', to: 's2', type: 'double' }, { id: 'e2', from: 's2', to: 's3', type: 'double' }],
    }),
    validate: (nodes, edges) => {
      const C = nodes.find(n => n.el === 'C'), Os = nodes.filter(n => n.el === 'O');
      if (!C || Os.length !== 2 || edges.length !== 2 || C.loneE !== 0 || Os.some(o => o.loneE !== 4)) return null;
      return Os.every(o => edges.some(e => e.type === 'double' && ((e.from === C.id && e.to === o.id) || (e.to === C.id && e.from === o.id))))
        ? 'Chuẩn Octet (O=C=O · 2σ, 2π)' : null;
    },
  },
  {
    id: 'lew_10_nh4', gameId: 'lewis', grade: 10, chapterId: 'k10_c3', title: 'NH₄⁺ (Ion ammonium · N→H)',
    formula: 'NH₄⁺', name: 'Ion ammonium (cho–nhận)', atoms: { N: 1, H: 4 }, totalValence: 8,
    stepByStepHint: [
      'Tổng e = 5 + 4×1 - 1 (điện tích +1) = 8e.',
      'Nối N với 3 H bằng liên kết đơn (—) và với H thứ tư bằng mũi tên cho–nhận (N→H).'
    ],
    coreExplanation: 'Ion NH₄⁺ hình thành khi phân tử NH₃ dùng cặp electron chưa liên kết trên N cho vào AO 1s trống của proton H⁺ tạo 1 liên kết cho–nhận (sau khi tạo thành, 4 liên kết N–H hoàn toàn tương đương).',
    sample: () => ({
      nodes: [
        { id: 'n1', el: 'N', x: 280, y: 195, loneE: 0, charge: '+1' },
        { id: 'h1', el: 'H', x: 280, y: 100, loneE: 0, charge: '' },
        { id: 'h2', el: 'H', x: 280, y: 290, loneE: 0, charge: '' },
        { id: 'h3', el: 'H', x: 185, y: 195, loneE: 0, charge: '' },
        { id: 'h4', el: 'H', x: 375, y: 195, loneE: 0, charge: '' },
      ],
      edges: [
        { id: 'e1', from: 'n1', to: 'h1', type: 'dative' }, { id: 'e2', from: 'n1', to: 'h2', type: 'single' },
        { id: 'e3', from: 'n1', to: 'h3', type: 'single' }, { id: 'e4', from: 'n1', to: 'h4', type: 'single' },
      ],
    }),
    validate: (nodes, edges) => {
      const N = nodes.find(n => n.el === 'N'), Hs = nodes.filter(n => n.el === 'H');
      if (!N || Hs.length !== 4 || edges.length !== 4 || N.loneE !== 0 || Hs.some(h => h.loneE !== 0)) return null;
      const connectedAll = Hs.every(h => edges.some(e => (e.from === N.id && e.to === h.id) || (e.to === N.id && e.from === h.id)));
      if (!connectedAll) return null;
      const dativeCount = edges.filter(e => e.type === 'dative' && e.from === N.id).length;
      const singleCount = edges.filter(e => e.type === 'single').length;
      if (dativeCount === 1 && singleCount === 3) return 'Chính xác ion NH₄⁺ (3 liên kết đơn N–H, 1 liên kết cho–nhận N→H)';
      if (singleCount === 4 && N.charge === '+1') return 'Chính xác công thức Lewis ion NH₄⁺ (4 liên kết N–H tương đương, điện tích +1)';
      return null;
    },
  },
  {
    id: 'lew_10_no2', gameId: 'lewis', grade: 10, chapterId: 'k10_c3', title: 'NO₂ (1e lẻ + N→O)',
    formula: 'NO₂', name: 'Nitrogen dioxide (1e lẻ)', atoms: { N: 1, O: 2 }, totalValence: 17,
    stepByStepHint: [
      'Tổng 17e lẻ → chắc chắn có 1e độc thân (•) trên nguyên tử trung tâm N.',
      'N nối đôi 1 O (O còn 4e) và tạo liên kết cho–nhận N→O với O còn lại (O còn 6e).'
    ],
    coreExplanation: 'NO₂ là phân tử có số electron hóa trị lẻ (17e), là gốc tự do nên dễ đime hóa thành N₂O₄. N ở chu kì 2 chỉ tối đa 4 AO nên dùng 1 liên kết cho–nhận N→O.',
    sample: () => ({
      nodes: [{ id: 's1', el: 'O', x: 165, y: 205, loneE: 4, charge: '' }, { id: 's2', el: 'N', x: 280, y: 170, loneE: 1, charge: '' }, { id: 's3', el: 'O', x: 395, y: 205, loneE: 6, charge: '' }],
      edges: [{ id: 'e1', from: 's1', to: 's2', type: 'double' }, { id: 'e2', from: 's2', to: 's3', type: 'dative' }],
    }),
    validate: (nodes, edges) => {
      const N = nodes.find(n => n.el === 'N'), Os = nodes.filter(n => n.el === 'O');
      if (!N || Os.length !== 2 || edges.length !== 2 || N.loneE !== 1) return null;
      const dblO = Os.find(o => o.loneE === 4 && edges.some(e => e.type === 'double' && ((e.from === N.id && e.to === o.id) || (e.to === N.id && e.from === o.id))));
      const datO = Os.find(o => o.id !== dblO?.id && o.loneE === 6 && edges.some(e => e.type === 'dative' && e.from === N.id && e.to === o.id));
      return (dblO && datO) ? 'Chính xác gốc tự do NO₂ (1 nối đôi N=O, 1 mũi tên N→O, 1e lẻ trên N)' : null;
    },
  },
  {
    id: 'lew_10_hno3', gameId: 'lewis', grade: 10, chapterId: 'k10_c3', title: 'HNO₃ (Bắt buộc N→O)',
    formula: 'HNO₃', name: 'Nitric acid', atoms: { H: 1, N: 1, O: 3 }, totalValence: 24,
    stepByStepHint: [
      'Nối khung H–O–N (O này có 4e tự do) và gắn 2 O còn lại vào N.',
      'Dùng 1 nối đôi N=O (O còn 4e) và bắt buộc 1 mũi tên N→O (O còn 6e).'
    ],
    coreExplanation: 'N thuộc chu kì 2 không có phân lớp d nên KHÔNG thể mở rộng octet (tối đa 4 liên kết, cộng hóa trị tối đa bằng 4). Do đó liên kết N–O thứ tư bắt buộc là cho–nhận N→O.',
    sample: () => ({
      nodes: [
        { id: 'h1', el: 'H', x: 110, y: 195, loneE: 0, charge: '' },
        { id: 'o1', el: 'O', x: 200, y: 195, loneE: 4, charge: '' },
        { id: 'n1', el: 'N', x: 300, y: 195, loneE: 0, charge: '' },
        { id: 'o2', el: 'O', x: 395, y: 120, loneE: 4, charge: '' },
        { id: 'o3', el: 'O', x: 395, y: 270, loneE: 6, charge: '' },
      ],
      edges: [
        { id: 'e1', from: 'h1', to: 'o1', type: 'single' }, { id: 'e2', from: 'o1', to: 'n1', type: 'single' },
        { id: 'e3', from: 'n1', to: 'o2', type: 'double' }, { id: 'e4', from: 'n1', to: 'o3', type: 'dative' },
      ],
    }),
    validate: (nodes, edges) => {
      const N = nodes.find(n => n.el === 'N'), H = nodes.find(n => n.el === 'H'), Os = nodes.filter(n => n.el === 'O');
      if (!N || !H || Os.length !== 3 || edges.length !== 4 || N.loneE !== 0 || H.loneE !== 0) return null;
      const ohO = Os.find(o => o.loneE === 4 &&
        edges.some(e => e.type === 'single' && ((e.from === H.id && e.to === o.id) || (e.to === H.id && e.from === o.id))) &&
        edges.some(e => e.type === 'single' && ((e.from === N.id && e.to === o.id) || (e.to === N.id && e.from === o.id)))
      );
      if (!ohO) return null;
      const rem = Os.filter(o => o.id !== ohO.id);
      const dblO = rem.find(o => o.loneE === 4 && edges.some(e => e.type === 'double' && ((e.from === N.id && e.to === o.id) || (e.to === N.id && e.from === o.id))));
      const datO = rem.find(o => o.id !== dblO?.id && o.loneE === 6 && edges.some(e => e.type === 'dative' && e.from === N.id && e.to === o.id));
      return (dblO && datO) ? 'Chính xác HNO₃ chuẩn Octet (H–O–N(=O)→O · 4σ, 1π, 1 cho–nhận)' : null;
    },
  },
  {
    id: 'lew_10_so2', gameId: 'lewis', grade: 10, chapterId: 'k10_c3', title: 'SO₂ (Mũi tên S→O)',
    formula: 'SO₂', name: 'Sulfur dioxide', atoms: { S: 1, O: 2 }, totalValence: 18,
    stepByStepHint: [
      'Tổng 18e, đặt S ở giữa (còn 1 cặp e tự do).',
      'Vẽ 1 nối đôi S=O (O: 4e) và 1 mũi tên S→O (O: 6e) để thỏa mãn Octet (hoặc mở rộng 2 S=O).'
    ],
    coreExplanation: 'S có độ âm điện nhỏ hơn O nên là nguyên tử trung tâm. Viết 1 nối đôi + 1 cho–nhận S→O thỏa mãn đúng quy tắc octet chuẩn SGK KNTT (vẫn chấp nhận mở rộng octet 2 S=O).',
    sample: () => ({
      nodes: [{ id: 's1', el: 'O', x: 165, y: 205, loneE: 4, charge: '' }, { id: 's2', el: 'S', x: 280, y: 170, loneE: 2, charge: '' }, { id: 's3', el: 'O', x: 395, y: 205, loneE: 6, charge: '' }],
      edges: [{ id: 'e1', from: 's1', to: 's2', type: 'double' }, { id: 'e2', from: 's2', to: 's3', type: 'dative' }],
    }),
    validate: (nodes, edges) => {
      const S = nodes.find(n => n.el === 'S'), Os = nodes.filter(n => n.el === 'O');
      if (!S || Os.length !== 2 || edges.length !== 2 || S.loneE !== 2) return null;
      const dblO = Os.find(o => o.loneE === 4 && edges.some(e => e.type === 'double' && ((e.from === S.id && e.to === o.id) || (e.to === S.id && e.from === o.id))));
      const datO = Os.find(o => o.id !== dblO?.id && o.loneE === 6 && edges.some(e => e.type === 'dative' && e.from === S.id && e.to === o.id));
      if (dblO && datO) return 'Chuẩn Octet (1 nối đôi S=O, 1 mũi tên cho–nhận S→O)';
      if (Os.every(o => o.loneE === 4 && edges.some(e => e.type === 'double' && ((e.from === S.id && e.to === o.id) || (e.to === S.id && e.from === o.id))))) {
        return 'Mở rộng Octet (2 liên kết đôi S=O)';
      }
      return null;
    },
  },
  {
    id: 'lew_10_h2so4', gameId: 'lewis', grade: 10, chapterId: 'k10_c3', title: 'H₂SO₄ (Sulfuric acid)',
    formula: 'H₂SO₄', name: 'Sulfuric acid', atoms: { H: 2, S: 1, O: 4 }, totalValence: 32,
    stepByStepHint: [
      'Đặt S ở giữa nối 2 nhóm –OH (mỗi O có 4e tự do).',
      'Nối 2 O còn lại bằng 2 mũi tên S→O (Octet) hoặc 2 nối đôi S=O (mở rộng).'
    ],
    coreExplanation: 'Hai nguyên tử H gắn vào O (không gắn trực tiếp vào S) nên phân tử có 2 nhóm –OH phân cực mạnh, giải thích tính acid mạnh 2 nấc của H₂SO₄.',
    sample: () => ({
      nodes: [
        { id: 'h1', el: 'H', x: 95, y: 195, loneE: 0, charge: '' }, { id: 'o1', el: 'O', x: 185, y: 195, loneE: 4, charge: '' },
        { id: 's1', el: 'S', x: 285, y: 195, loneE: 0, charge: '' }, { id: 'o2', el: 'O', x: 385, y: 195, loneE: 4, charge: '' },
        { id: 'h2', el: 'H', x: 475, y: 195, loneE: 0, charge: '' }, { id: 'o3', el: 'O', x: 285, y: 95, loneE: 6, charge: '' },
        { id: 'o4', el: 'O', x: 285, y: 295, loneE: 6, charge: '' },
      ],
      edges: [
        { id: 'e1', from: 'h1', to: 'o1', type: 'single' }, { id: 'e2', from: 'o1', to: 's1', type: 'single' },
        { id: 'e3', from: 's1', to: 'o2', type: 'single' }, { id: 'e4', from: 'o2', to: 'h2', type: 'single' },
        { id: 'e5', from: 's1', to: 'o3', type: 'dative' }, { id: 'e6', from: 's1', to: 'o4', type: 'dative' },
      ],
    }),
    validate: (nodes, edges) => {
      const S = nodes.find(n => n.el === 'S'), Hs = nodes.filter(n => n.el === 'H'), Os = nodes.filter(n => n.el === 'O');
      if (!S || Hs.length !== 2 || Os.length !== 4 || edges.length !== 6 || S.loneE !== 0 || Hs.some(h => h.loneE !== 0)) return null;
      const ohOs = Os.filter(o => o.loneE === 4 &&
        edges.some(e => e.type === 'single' && ((e.from === S.id && e.to === o.id) || (e.to === S.id && e.from === o.id))) &&
        Hs.some(h => edges.some(e => e.type === 'single' && ((e.from === h.id && e.to === o.id) || (e.to === h.id && e.from === o.id))))
      );
      if (ohOs.length !== 2) return null;
      const termOs = Os.filter(o => !ohOs.some(x => x.id === o.id));
      if (termOs.every(o => o.loneE === 6 && edges.some(e => e.type === 'dative' && e.from === S.id && e.to === o.id))) return 'Chuẩn Octet (2 mũi tên S→O · 6σ, 0π)';
      if (termOs.every(o => o.loneE === 4 && edges.some(e => e.type === 'double' && ((e.from === S.id && e.to === o.id) || (e.to === S.id && e.from === o.id))))) return 'Mở rộng Octet (2 liên kết đôi S=O · 6σ, 2π)';
      return null;
    },
  },
  {
    id: 'lew_10_al2so43', gameId: 'lewis', grade: 10, chapterId: 'k10_c3', title: 'Al₂(SO₄)₃ (Muối · 3 chế độ)',
    formula: 'Al₂(SO₄)₃', name: 'Aluminium sulfate', atoms: { Al: 2, S: 3, O: 12 }, totalValence: 96, isSalt: true,
    stepByStepHint: [
      'Chọn chế độ "Bản chất Ion" để xem 2 Al³⁺ + 3 SO₄²⁻.',
      'Chuyển sang "CTCT Đếm σ, π" để thấy 2 Al ở giữa nối 3 cầu –O– (18σ, 6π) hoặc "CTCT Octet" (18σ, 0π, 6→).'
    ],
    coreExplanation: 'Về bản chất, Al₂(SO₄)₃ chứa liên kết ion giữa Al³⁺ và SO₄²⁻ (bên trong SO₄²⁻ là liên kết cộng hóa trị). Dạng CTCT quy ước giúp học sinh đếm nhanh liên kết σ/π khi làm trắc nghiệm.',
    sample: (saltMode = 'ctct_pi') => buildAl2SO43Sample(saltMode),
    validate: (nodes, edges) => {
      const Als = nodes.filter(n => n.el === 'Al'), Ss = nodes.filter(n => n.el === 'S'), Os = nodes.filter(n => n.el === 'O');
      if (Als.length !== 2 || Ss.length !== 3 || Os.length !== 12) return null;
      const alsIso = Als.every(a => a.loneE === 0 && a.charge === '+3' && !edges.some(e => e.from === a.id || e.to === a.id));
      if (alsIso) return 'Công thức Lewis Ion chuẩn bản chất (2 Al³⁺ + 3 SO₄²⁻)';
      const alsBridged = Als.every(a => edges.filter(e => (e.from === a.id || e.to === a.id) && e.type === 'single').length === 3);
      const ssValid = Ss.every(s => edges.filter(e => e.from === s.id || e.to === s.id).length === 4);
      if (alsBridged && ssValid) return 'CTCT quy ước Al ở giữa chính xác!';
      return null;
    },
  },
  {
    id: 'lew_10_o2', gameId: 'lewis', grade: 10, chapterId: 'k10_c3', title: 'O₂ (Oxygen · CHT không phân cực đôi)',
    formula: 'O₂', name: 'Oxygen (liên kết đôi O=O)', atoms: { O: 2 }, totalValence: 12,
    stepByStepHint: [
      'Tổng e hóa trị = 2×6 = 12e.',
      'Hai nguyên tử O góp chung 2 cặp e tạo liên kết đôi O=O (4e), mỗi O còn 2 cặp e tự do (4e).'
    ],
    coreExplanation: 'Hai nguyên tử O giống hệt nhau (Δχ = 0) tạo liên kết cộng hóa trị không phân cực đôi O=O (1σ, 1π) để cả hai cùng đạt octet bền vững.',
    sample: () => ({
      nodes: [{ id: 'o1', el: 'O', x: 210, y: 195, loneE: 4, charge: '' }, { id: 'o2', el: 'O', x: 350, y: 195, loneE: 4, charge: '' }],
      edges: [{ id: 'e1', from: 'o1', to: 'o2', type: 'double' }],
    }),
    validate: (nodes, edges) => {
      const Os = nodes.filter(n => n.el === 'O');
      if (Os.length !== 2 || edges.length !== 1 || Os.some(o => o.loneE !== 4)) return null;
      return edges[0].type === 'double' ? 'Chuẩn Octet (O=O · 1σ, 1π, CHT không phân cực)' : null;
    },
  },
  {
    id: 'lew_10_cl2', gameId: 'lewis', grade: 10, chapterId: 'k10_c3', title: 'Cl₂ (Chlorine · CHT không phân cực đơn)',
    formula: 'Cl₂', name: 'Chlorine (liên kết đơn Cl–Cl)', atoms: { Cl: 2 }, totalValence: 14,
    stepByStepHint: [
      'Tổng e hóa trị = 2×7 = 14e.',
      'Mỗi Cl góp 1e tạo 1 liên kết đơn Cl–Cl (2e), mỗi Cl còn 3 cặp e tự do (6e).'
    ],
    coreExplanation: 'Liên kết Cl–Cl (Δχ = 0) là liên kết cộng hóa trị không phân cực đơn (1σ); vì chỉ có tương tác van der Waals yếu nên Cl₂ là chất khí ở điều kiện thường (t°s = -34 °C).',
    sample: () => ({
      nodes: [{ id: 'cl1', el: 'Cl', x: 210, y: 195, loneE: 6, charge: '' }, { id: 'cl2', el: 'Cl', x: 350, y: 195, loneE: 6, charge: '' }],
      edges: [{ id: 'e1', from: 'cl1', to: 'cl2', type: 'single' }],
    }),
    validate: (nodes, edges) => {
      const Cls = nodes.filter(n => n.el === 'Cl');
      if (Cls.length !== 2 || edges.length !== 1 || Cls.some(c => c.loneE !== 6)) return null;
      return edges[0].type === 'single' ? 'Chuẩn Octet (Cl–Cl · 1σ, CHT không phân cực)' : null;
    },
  },
  {
    id: 'lew_10_c2h4', gameId: 'lewis', grade: 10, chapterId: 'k10_c3', title: 'C₂H₄ (Ethylene · 5σ, 1π)',
    formula: 'C₂H₄', name: 'Ethylene (nối đôi C=C)', atoms: { C: 2, H: 4 }, totalValence: 12,
    stepByStepHint: [
      'Tổng e hóa trị = 2×4 + 4×1 = 12e.',
      'Nối đôi hai nguyên tử C (C=C), sau đó nối đơn mỗi C với 2 nguyên tử H.'
    ],
    coreExplanation: 'Mỗi C đạt octet nhờ 1 liên kết đôi C=C (1σ + 1π) và 2 liên kết đơn C–H; liên kết π kém bền giúp C₂H₄ dễ tham gia phản ứng cộng.',
    sample: () => ({
      nodes: [
        { id: 'c1', el: 'C', x: 225, y: 195, loneE: 0, charge: '' }, { id: 'c2', el: 'C', x: 335, y: 195, loneE: 0, charge: '' },
        { id: 'h1', el: 'H', x: 155, y: 125, loneE: 0, charge: '' }, { id: 'h2', el: 'H', x: 155, y: 265, loneE: 0, charge: '' },
        { id: 'h3', el: 'H', x: 405, y: 125, loneE: 0, charge: '' }, { id: 'h4', el: 'H', x: 405, y: 265, loneE: 0, charge: '' },
      ],
      edges: [
        { id: 'e1', from: 'c1', to: 'c2', type: 'double' },
        { id: 'e2', from: 'c1', to: 'h1', type: 'single' }, { id: 'e3', from: 'c1', to: 'h2', type: 'single' },
        { id: 'e4', from: 'c2', to: 'h3', type: 'single' }, { id: 'e5', from: 'c2', to: 'h4', type: 'single' },
      ],
    }),
    validate: (nodes, edges) => {
      const Cs = nodes.filter(n => n.el === 'C'), Hs = nodes.filter(n => n.el === 'H');
      if (Cs.length !== 2 || Hs.length !== 4 || edges.length !== 5 || nodes.some(n => n.loneE !== 0)) return null;
      const ccDbl = edges.some(e => e.type === 'double' && ((e.from === Cs[0].id && e.to === Cs[1].id) || (e.to === Cs[0].id && e.from === Cs[1].id)));
      const hEach2 = Cs.every(c => Hs.filter(h => edges.some(e => e.type === 'single' && ((e.from === c.id && e.to === h.id) || (e.to === c.id && e.from === h.id)))).length === 2);
      return (ccDbl && hEach2) ? 'Chuẩn Octet (CH₂=CH₂ · 5σ, 1π)' : null;
    },
  },
  {
    id: 'lew_10_c2h2', gameId: 'lewis', grade: 10, chapterId: 'k10_c3', title: 'C₂H₂ (Acetylene · 3σ, 2π)',
    formula: 'C₂H₂', name: 'Acetylene (nối ba C≡C)', atoms: { C: 2, H: 2 }, totalValence: 10,
    stepByStepHint: [
      'Tổng e hóa trị = 2×4 + 2×1 = 10e.',
      'Nối khung thẳng H–C≡C–H: 1 liên kết ba C≡C ở giữa và 2 liên kết đơn C–H ở hai đầu.'
    ],
    coreExplanation: 'Liên kết ba C≡C gồm 1 liên kết σ bền và 2 liên kết π kém bền, phân tử thẳng (góc 180°) và không phân cực.',
    sample: () => ({
      nodes: [
        { id: 'h1', el: 'H', x: 135, y: 195, loneE: 0, charge: '' }, { id: 'c1', el: 'C', x: 230, y: 195, loneE: 0, charge: '' },
        { id: 'c2', el: 'C', x: 340, y: 195, loneE: 0, charge: '' }, { id: 'h2', el: 'H', x: 435, y: 195, loneE: 0, charge: '' },
      ],
      edges: [
        { id: 'e1', from: 'h1', to: 'c1', type: 'single' }, { id: 'e2', from: 'c1', to: 'c2', type: 'triple' }, { id: 'e3', from: 'c2', to: 'h2', type: 'single' },
      ],
    }),
    validate: (nodes, edges) => {
      const Cs = nodes.filter(n => n.el === 'C'), Hs = nodes.filter(n => n.el === 'H');
      if (Cs.length !== 2 || Hs.length !== 2 || edges.length !== 3 || nodes.some(n => n.loneE !== 0)) return null;
      const ccTrp = edges.some(e => e.type === 'triple' && ((e.from === Cs[0].id && e.to === Cs[1].id) || (e.to === Cs[0].id && e.from === Cs[1].id)));
      const hEach1 = Cs.every(c => Hs.filter(h => edges.some(e => e.type === 'single' && ((e.from === c.id && e.to === h.id) || (e.to === c.id && e.from === h.id)))).length === 1);
      return (ccTrp && hEach1) ? 'Chuẩn Octet (H–C≡C–H · 3σ, 2π)' : null;
    },
  },
  {
    id: 'lew_10_co', gameId: 'lewis', grade: 10, chapterId: 'k10_c3', title: 'CO (Carbon monoxide · C≡O có O→C)',
    formula: 'CO', name: 'Carbon monoxide (2 góp chung + 1 cho–nhận O→C)', atoms: { C: 1, O: 1 }, totalValence: 10,
    stepByStepHint: [
      'Tổng e hóa trị = 4 + 6 = 10e (đẳng electron với N₂!).',
      'Nối ba C≡O (dùng 6e: gồm 2 cặp góp chung + 1 cặp cho–nhận O→C), mỗi nguyên tử còn 1 cặp e tự do (2e).'
    ],
    coreExplanation: 'Để cả C và O cùng đạt octet với chỉ 10e hóa trị, O dùng thêm 1 cặp e tự do tạo liên kết cho–nhận sang C, hình thành liên kết ba rất bền (1072 kJ/mol).',
    sample: () => ({
      nodes: [{ id: 'c1', el: 'C', x: 210, y: 195, loneE: 2, charge: '' }, { id: 'o1', el: 'O', x: 350, y: 195, loneE: 2, charge: '' }],
      edges: [{ id: 'e1', from: 'c1', to: 'o1', type: 'triple' }],
    }),
    validate: (nodes, edges) => {
      const C = nodes.find(n => n.el === 'C'), O = nodes.find(n => n.el === 'O');
      if (!C || !O || edges.length !== 1 || C.loneE !== 2 || O.loneE !== 2) return null;
      return edges[0].type === 'triple' ? 'Chuẩn Octet (:C≡O: · gồm 2 LK góp chung + 1 LK cho–nhận O→C)' : null;
    },
  },
  {
    id: 'lew_10_hf', gameId: 'lewis', grade: 10, chapterId: 'k10_c3', title: 'HF (Hydrogen fluoride · Liên kết Hydrogen)',
    formula: 'HF', name: 'Hydrogen fluoride (phân cực mạnh)', atoms: { H: 1, F: 1 }, totalValence: 8,
    stepByStepHint: [
      'Tổng e hóa trị = 1 + 7 = 8e.',
      'Nối đơn H–F (2e) và đặt 3 cặp e tự do (6e) lên F để đạt octet.'
    ],
    coreExplanation: 'F có độ âm điện lớn nhất (3,98) nên liên kết H–F phân cực rất mạnh, tạo liên kết hydrogen bền giữa các phân tử làm t°s của HF (+19,5 °C) cao bất thường so với HCl (-85 °C).',
    sample: () => ({
      nodes: [{ id: 'h1', el: 'H', x: 215, y: 195, loneE: 0, charge: '' }, { id: 'f1', el: 'F', x: 345, y: 195, loneE: 6, charge: '' }],
      edges: [{ id: 'e1', from: 'h1', to: 'f1', type: 'single' }],
    }),
    validate: (nodes, edges) => {
      const H = nodes.find(n => n.el === 'H'), F = nodes.find(n => n.el === 'F');
      if (!H || !F || edges.length !== 1 || H.loneE !== 0 || F.loneE !== 6) return null;
      return edges[0].type === 'single' ? 'Chuẩn Octet (H–F · phân cực mạnh, tạo liên kết Hydrogen)' : null;
    },
  },
  {
    id: 'lew_10_nacl', gameId: 'lewis', grade: 10, chapterId: 'k10_c3', title: 'NaCl (Liên kết Ion 1:1 · t°nc 801 °C)',
    formula: 'NaCl', name: 'Sodium chloride (Liên kết Ion)', atoms: { Na: 1, Cl: 1 }, totalValence: 8, isIonic: true,
    stepByStepHint: [
      'Liên kết ION KHÔNG vẽ gạch nối góp chung! Đặt 1 Na và 1 Cl tách rời nhau.',
      'Na nhường hẳn 1e → gắn điện tích ⁺ (0e tự do); Cl nhận 1e → gắn điện tích ⁻ (đủ 8e tự do).'
    ],
    coreExplanation: 'Δχ = 3,16 - 0,93 = 2,23 ≥ 1,7: Na nhường 1e tạo Na⁺ và Cl nhận 1e tạo Cl⁻ hút nhau bằng lực tĩnh điện tạo mạng tinh thể ion bền (t°nc = 801 °C).',
    sample: () => ({
      nodes: [{ id: 'na1', el: 'Na', x: 215, y: 195, loneE: 0, charge: '+1' }, { id: 'cl1', el: 'Cl', x: 345, y: 195, loneE: 8, charge: '-1' }],
      edges: [],
    }),
    validate: (nodes, edges) => {
      const Na = nodes.find(n => n.el === 'Na'), Cl = nodes.find(n => n.el === 'Cl');
      if (!Na || !Cl || edges.length !== 0) return null;
      return (Na.charge === '+1' && Na.loneE === 0 && Cl.charge === '-1' && Cl.loneE === 8)
        ? 'Chính xác hợp chất Ion Na⁺ Cl⁻ (không có gạch nối cộng hóa trị)' : null;
    },
  },
  {
    id: 'lew_10_mgo', gameId: 'lewis', grade: 10, chapterId: 'k10_c3', title: 'MgO (Liên kết Ion 2+:2- · t°nc 2852 °C)',
    formula: 'MgO', name: 'Magnesium oxide (Ion điện tích lớn)', atoms: { Mg: 1, O: 1 }, totalValence: 8, isIonic: true,
    stepByStepHint: [
      'Đặt 1 Mg và 1 O tách rời (không nối gạch cộng hóa trị).',
      'Mg nhường 2e → gắn điện tích ²⁺ (0e); O nhận 2e → gắn điện tích ²⁻ (đủ 8e tự do).'
    ],
    coreExplanation: 'Lực hút tĩnh điện giữa Mg²⁺ và O²⁻ (tích điện tích 2×2 = 4, bán kính ion nhỏ) cực kỳ lớn nên MgO có nhiệt độ nóng chảy tới 2852 °C — cao hơn hẳn MgF₂ (1263 °C) và NaCl (801 °C).',
    sample: () => ({
      nodes: [{ id: 'mg1', el: 'Mg', x: 215, y: 195, loneE: 0, charge: '+2' }, { id: 'o1', el: 'O', x: 345, y: 195, loneE: 8, charge: '-2' }],
      edges: [],
    }),
    validate: (nodes, edges) => {
      const Mg = nodes.find(n => n.el === 'Mg'), O = nodes.find(n => n.el === 'O');
      if (!Mg || !O || edges.length !== 0) return null;
      return (Mg.charge === '+2' && Mg.loneE === 0 && O.charge === '-2' && O.loneE === 8)
        ? 'Chính xác hợp chất Ion Mg²⁺ O²⁻ (tích điện tích 2×2 = 4 · t°nc = 2852 °C)' : null;
    },
  },
  {
    id: 'lew_10_mgf2', gameId: 'lewis', grade: 10, chapterId: 'k10_c3', title: 'MgF₂ (Liên kết Ion 1:2 · t°nc 1263 °C)',
    formula: 'MgF₂', name: 'Magnesium fluoride (Ion tỉ lệ 1:2)', atoms: { Mg: 1, F: 2 }, totalValence: 16, isIonic: true,
    stepByStepHint: [
      'Đặt 1 Mg ở giữa và 2 F ở hai bên (tách rời, không nối gạch cộng hóa trị).',
      'Mg nhường 2e cho 2 nguyên tử F → Mg mang điện tích ²⁺ (0e), mỗi F mang điện tích ⁻ (8e tự do).'
    ],
    coreExplanation: 'Mỗi nguyên tử Mg nhường 2e cho 2 nguyên tử F tạo Mg²⁺ và 2 F⁻. Do tích điện tích |q₁·q₂| = 2×1 = 2 (nhỏ hơn một nửa so với MgO = 4) nên t°nc của MgF₂ (1263 °C) thấp hơn MgO (2852 °C) rõ rệt.',
    sample: () => ({
      nodes: [
        { id: 'f1', el: 'F', x: 165, y: 195, loneE: 8, charge: '-1' },
        { id: 'mg1', el: 'Mg', x: 280, y: 195, loneE: 0, charge: '+2' },
        { id: 'f2', el: 'F', x: 395, y: 195, loneE: 8, charge: '-1' },
      ],
      edges: [],
    }),
    validate: (nodes, edges) => {
      const Mg = nodes.find(n => n.el === 'Mg'), Fs = nodes.filter(n => n.el === 'F');
      if (!Mg || Fs.length !== 2 || edges.length !== 0) return null;
      return (Mg.charge === '+2' && Mg.loneE === 0 && Fs.every(f => f.charge === '-1' && f.loneE === 8))
        ? 'Chính xác hợp chất Ion F⁻ Mg²⁺ F⁻ (tỉ lệ 1:2 · t°nc = 1263 °C)' : null;
    },
  },
  // Balance (14 PT — Oxi hóa – khử kinh điển & Nhóm VIIA Halogen)
  {
    id: 'bal_10_1', gameId: 'balance', grade: 10, chapterId: 'k10_c4', title: 'NH₃ + O₂ → NO + H₂O',
    reactants: [{ f: 'NH₃', a: { N: 1, H: 3 } }, { f: 'O₂', a: { O: 2 } }],
    products: [{ f: 'NO', a: { N: 1, O: 1 } }, { f: 'H₂O', a: { H: 2, O: 1 } }],
    stepByStepHint: [
      'Xác định quá trình e: N⁻³ → N⁺² (+5e); O₂⁰ → 2O⁻² (-4e).',
      'Nhân chéo 4 cho N và 5 cho O₂ → 4 NH₃ + 5 O₂ → 4 NO + 6 H₂O.'
    ],
    coreExplanation: 'Nguyên tắc thăng bằng electron: tổng số electron chất khử (NH₃) nhường bằng tổng số electron chất oxi hóa (O₂) nhận.'
  },
  {
    id: 'bal_10_2', gameId: 'balance', grade: 10, chapterId: 'k10_c4', title: 'FeS₂ + O₂ → Fe₂O₃ + SO₂',
    reactants: [{ f: 'FeS₂', a: { Fe: 1, S: 2 } }, { f: 'O₂', a: { O: 2 } }],
    products: [{ f: 'Fe₂O₃', a: { Fe: 2, O: 3 } }, { f: 'SO₂', a: { S: 1, O: 2 } }],
    stepByStepHint: [
      'Coi cả phân tử FeS₂ có tổng số oxi hóa 0 → Fe⁺³ + 2S⁺⁴ (nhường 11e).',
      'O₂ nhận 4e → nhân chéo: 4 FeS₂ + 11 O₂ → 2 Fe₂O₃ + 8 SO₂.'
    ],
    coreExplanation: 'Coi cả phân tử chất khử (FeS₂) như một khối trung hòa (tổng số oxi hóa = 0) giúp tính nhanh số electron nhường mà không cần tách lẻ Fe và S.'
  },
  {
    id: 'bal_10_3', gameId: 'balance', grade: 10, chapterId: 'k10_c4', title: 'Cu + HNO₃ → Cu(NO₃)₂ + NO + H₂O',
    reactants: [{ f: 'Cu', a: { Cu: 1 } }, { f: 'HNO₃', a: { H: 1, N: 1, O: 3 } }],
    products: [{ f: 'Cu(NO₃)₂', a: { Cu: 1, N: 2, O: 6 } }, { f: 'NO', a: { N: 1, O: 1 } }, { f: 'H₂O', a: { H: 2, O: 1 } }],
    stepByStepHint: [
      'Cu → Cu⁺² (+2e); N⁺⁵ → N⁺² (-3e) → đặt 3 Cu và 2 NO.',
      'Tổng N vế phải = 3×2 + 2 = 8 → đặt 8 HNO₃ và 4 H₂O.'
    ],
    coreExplanation: 'HNO₃ vừa là chất oxi hóa (tạo khí NO) vừa là môi trường tạo muối Cu(NO₃)₂ nên hệ số HNO₃ bằng tổng số nguyên tử N ở vế sản phẩm.'
  },
  {
    id: 'bal_10_4', gameId: 'balance', grade: 10, chapterId: 'k10_c4', title: 'Fe + H₂SO₄ → Fe₂(SO₄)₃ + SO₂ + H₂O',
    reactants: [{ f: 'Fe', a: { Fe: 1 } }, { f: 'H₂SO₄', a: { H: 2, S: 1, O: 4 } }],
    products: [{ f: 'Fe₂(SO₄)₃', a: { Fe: 2, S: 3, O: 12 } }, { f: 'SO₂', a: { S: 1, O: 2 } }, { f: 'H₂O', a: { H: 2, O: 1 } }],
    stepByStepHint: [
      '2Fe⁰ → 2Fe⁺³ (+6e); S⁺⁶ → S⁺⁴ (-2e) → tỉ lệ 1:3 → đặt 1 Fe₂(SO₄)₃ và 3 SO₂.',
      'Tổng S vế phải = 3 + 3 = 6 → đặt 6 H₂SO₄, 2 Fe và 6 H₂O.'
    ],
    coreExplanation: 'H₂SO₄ đặc, nóng có tính oxi hóa mạnh (do S⁺⁶) nên oxi hóa Fe lên mức cao nhất là +3 và bị khử thành SO₂.'
  },
  {
    id: 'bal_10_5', gameId: 'balance', grade: 10, chapterId: 'k10_c4', title: 'KMnO₄ + HCl → KCl + MnCl₂ + Cl₂ + H₂O',
    reactants: [{ f: 'KMnO₄', a: { K: 1, Mn: 1, O: 4 } }, { f: 'HCl', a: { H: 1, Cl: 1 } }],
    products: [{ f: 'KCl', a: { K: 1, Cl: 1 } }, { f: 'MnCl₂', a: { Mn: 1, Cl: 2 } }, { f: 'Cl₂', a: { Cl: 2 } }, { f: 'H₂O', a: { H: 2, O: 1 } }],
    stepByStepHint: [
      'Mn⁺⁷ → Mn⁺² (-5e); 2Cl⁻¹ → Cl₂⁰ (+2e) → đặt 2 KMnO₄ và 5 Cl₂.',
      'Cân K (2 KCl), Mn (2 MnCl₂), cộng tổng 16 Cl → 16 HCl và 8 H₂O.'
    ],
    coreExplanation: 'Phản ứng điều chế khí Cl₂ trong phòng thí nghiệm: KMnO₄ oxi hóa mạnh Cl⁻¹ trong HCl đặc thành đơn chất Cl₂.'
  },
  {
    id: 'bal_10_6', gameId: 'balance', grade: 10, chapterId: 'k10_c4', title: 'FeSO₄ + KMnO₄ + H₂SO₄ → ...',
    reactants: [{ f: 'FeSO₄', a: { Fe: 1, S: 1, O: 4 } }, { f: 'KMnO₄', a: { K: 1, Mn: 1, O: 4 } }, { f: 'H₂SO₄', a: { H: 2, S: 1, O: 4 } }],
    products: [{ f: 'Fe₂(SO₄)₃', a: { Fe: 2, S: 3, O: 12 } }, { f: 'K₂SO₄', a: { K: 2, S: 1, O: 4 } }, { f: 'MnSO₄', a: { Mn: 1, S: 1, O: 4 } }, { f: 'H₂O', a: { H: 2, O: 1 } }],
    stepByStepHint: [
      '2Fe⁺² → 2Fe⁺³ (+2e); Mn⁺⁷ → Mn⁺² (-5e) → đặt 5 Fe₂(SO₄)₃ (10 FeSO₄) và 2 KMnO₄.',
      'Cân nhóm SO₄: vế phải có 15+1+2 = 18 nhóm → cần thêm 8 H₂SO₄ và 8 H₂O.'
    ],
    coreExplanation: 'Phản ứng chuẩn độ xác định hàm lượng Fe²⁺ bằng dung dịch KMnO₄ trong môi trường acid H₂SO₄ dư.'
  },
  {
    id: 'bal_10_7', gameId: 'balance', grade: 10, chapterId: 'k10_c4', title: 'Zn + HNO₃ → Zn(NO₃)₂ + N₂O + H₂O',
    reactants: [{ f: 'Zn', a: { Zn: 1 } }, { f: 'HNO₃', a: { H: 1, N: 1, O: 3 } }],
    products: [{ f: 'Zn(NO₃)₂', a: { Zn: 1, N: 2, O: 6 } }, { f: 'N₂O', a: { N: 2, O: 1 } }, { f: 'H₂O', a: { H: 2, O: 1 } }],
    stepByStepHint: [
      'Zn⁰ → Zn⁺² (+2e); 2N⁺⁵ → N₂⁺¹ (-8e) → tỉ lệ 4:1 ⇒ đặt 4 Zn và 1 N₂O.',
      'Tổng N bên phải = 4×2 + 2 = 10 → đặt 10 HNO₃ và 5 H₂O.'
    ],
    coreExplanation: 'Kim loại mạnh như Zn có khả năng khử N⁺⁵ trong HNO₃ loãng xuống mức oxi hóa sâu như N⁺¹ (N₂O) hoặc thậm chí N⁻³ (NH₄NO₃).'
  },
  {
    id: 'bal_10_8', gameId: 'balance', grade: 10, chapterId: 'k10_c4', title: 'Mg + HNO₃ → Mg(NO₃)₂ + NH₄NO₃ + H₂O',
    reactants: [{ f: 'Mg', a: { Mg: 1 } }, { f: 'HNO₃', a: { H: 1, N: 1, O: 3 } }],
    products: [{ f: 'Mg(NO₃)₂', a: { Mg: 1, N: 2, O: 6 } }, { f: 'NH₄NO₃', a: { N: 2, H: 4, O: 3 } }, { f: 'H₂O', a: { H: 2, O: 1 } }],
    stepByStepHint: [
      'Mg⁰ → Mg⁺² (+2e); N⁺⁵ → N⁻³ trong NH₄⁺ (-8e) → đặt 4 Mg và 1 NH₄NO₃.',
      'Tổng N bên phải = 8 + 2 = 10 → đặt 10 HNO₃; còn 10 - 4 = 6 H tạo 3 H₂O.'
    ],
    coreExplanation: 'Trong sản phẩm NH₄NO₃, chỉ 1 nguyên tử N (trong NH₄⁺) bị khử từ +5 xuống -3, còn N trong NO₃⁻ giữ nguyên +5 đóng vai trò tạo muối.'
  },
  {
    id: 'bal_10_9', gameId: 'balance', grade: 10, chapterId: 'k10_c4', title: 'Fe₃O₄ + HNO₃ → Fe(NO₃)₃ + NO + H₂O',
    reactants: [{ f: 'Fe₃O₄', a: { Fe: 3, O: 4 } }, { f: 'HNO₃', a: { H: 1, N: 1, O: 3 } }],
    products: [{ f: 'Fe(NO₃)₃', a: { Fe: 1, N: 3, O: 9 } }, { f: 'NO', a: { N: 1, O: 1 } }, { f: 'H₂O', a: { H: 2, O: 1 } }],
    stepByStepHint: [
      '3Fe⁺⁸/³ → 3Fe⁺³ (+1e); N⁺⁵ → N⁺² (-3e) → đặt 3 Fe₃O₄ (9 Fe(NO₃)₃) và 1 NO.',
      'Tổng N bên phải = 27 + 1 = 28 → đặt 28 HNO₃ và 14 H₂O.'
    ],
    coreExplanation: 'Mỗi phân tử Fe₃O₄ (FeO·Fe₂O₃) chỉ chứa 1 ion Fe²⁺ nên chỉ nhường 1 electron khi bị HNO₃ oxi hóa hoàn toàn lên Fe³⁺.'
  },
  {
    id: 'bal_10_10', gameId: 'balance', grade: 10, chapterId: 'k10_c7', title: 'MnO₂ + HCl → MnCl₂ + Cl₂ + H₂O',
    reactants: [{ f: 'MnO₂', a: { Mn: 1, O: 2 } }, { f: 'HCl', a: { H: 1, Cl: 1 } }],
    products: [{ f: 'MnCl₂', a: { Mn: 1, Cl: 2 } }, { f: 'Cl₂', a: { Cl: 2 } }, { f: 'H₂O', a: { H: 2, O: 1 } }],
    stepByStepHint: [
      'Mn⁺⁴ → Mn⁺² (-2e); 2Cl⁻¹ → Cl₂⁰ (+2e) → tỉ lệ 1:1 (1 MnO₂, 1 Cl₂).',
      'Tổng Cl bên phải = 2 + 2 = 4 → đặt 4 HCl và 2 H₂O.'
    ],
    coreExplanation: 'Phản ứng cổ điển điều chế khí Cl₂ trong phòng thí nghiệm bằng cách đun nóng MnO₂ với dung dịch HCl đặc.'
  },
  {
    id: 'bal_10_11', gameId: 'balance', grade: 10, chapterId: 'k10_c7', title: 'Cl₂ + NaOH → NaCl + NaClO + H₂O',
    reactants: [{ f: 'Cl₂', a: { Cl: 2 } }, { f: 'NaOH', a: { Na: 1, O: 1, H: 1 } }],
    products: [{ f: 'NaCl', a: { Na: 1, Cl: 1 } }, { f: 'NaClO', a: { Na: 1, Cl: 1, O: 1 } }, { f: 'H₂O', a: { H: 2, O: 1 } }],
    stepByStepHint: [
      'Cl₂ tự oxi hóa – khử thành 1 Cl⁻¹ (NaCl) và 1 Cl⁺¹ (NaClO).',
      'Tổng Na vế phải = 2 → đặt hệ số 2 trước NaOH.'
    ],
    coreExplanation: 'Ở nhiệt độ thường, khí Cl₂ phản ứng với dung dịch NaOH tạo nước Javel (NaCl + NaClO) có tính oxi hóa mạnh dùng để tẩy trắng và khử trùng.'
  },
  {
    id: 'bal_10_12', gameId: 'balance', grade: 10, chapterId: 'k10_c7', title: 'Cl₂ + KOH → KCl + KClO₃ + H₂O (100 °C)',
    reactants: [{ f: 'Cl₂', a: { Cl: 2 } }, { f: 'KOH', a: { K: 1, O: 1, H: 1 } }],
    products: [{ f: 'KCl', a: { K: 1, Cl: 1 } }, { f: 'KClO₃', a: { K: 1, Cl: 1, O: 3 } }, { f: 'H₂O', a: { H: 2, O: 1 } }],
    stepByStepHint: [
      'Cl⁰ → Cl⁺⁵ (+5e); Cl⁰ → Cl⁻¹ (-1e) → đặt 5 KCl và 1 KClO₃.',
      'Tổng Cl = 6 → đặt 3 Cl₂; tổng K = 6 → đặt 6 KOH và 3 H₂O.'
    ],
    coreExplanation: 'Khi đun nóng (~100 °C), Cl₂ tự oxi hóa – khử trong kiềm tạo muối chlorate (KClO₃, số oxi hóa Cl = +5) bền nhiệt hơn hypochlorite.'
  },
  {
    id: 'bal_10_13', gameId: 'balance', grade: 10, chapterId: 'k10_c7', title: 'SO₂ + Br₂ + H₂O → H₂SO₄ + HBr',
    reactants: [{ f: 'SO₂', a: { S: 1, O: 2 } }, { f: 'Br₂', a: { Br: 2 } }, { f: 'H₂O', a: { H: 2, O: 1 } }],
    products: [{ f: 'H₂SO₄', a: { H: 2, S: 1, O: 4 } }, { f: 'HBr', a: { H: 1, Br: 1 } }],
    stepByStepHint: [
      'S⁺⁴ → S⁺⁶ (+2e); Br₂⁰ → 2Br⁻¹ (-2e) → đặt 2 HBr và giữ 1 H₂SO₄.',
      'Tổng H vế phải = 2 + 2 = 4 → đặt hệ số 2 trước H₂O.'
    ],
    coreExplanation: 'Nước bromine (Br₂) là chất oxi hóa mạnh nên oxi hóa SO₂ thành H₂SO₄ và bị mất màu nâu đỏ — dùng nhận biết khí SO₂.'
  },
  {
    id: 'bal_10_14', gameId: 'balance', grade: 10, chapterId: 'k10_c4', title: 'K₂Cr₂O₇ + HCl → KCl + CrCl₃ + Cl₂ + H₂O',
    reactants: [{ f: 'K₂Cr₂O₇', a: { K: 2, Cr: 2, O: 7 } }, { f: 'HCl', a: { H: 1, Cl: 1 } }],
    products: [{ f: 'KCl', a: { K: 1, Cl: 1 } }, { f: 'CrCl₃', a: { Cr: 1, Cl: 3 } }, { f: 'Cl₂', a: { Cl: 2 } }, { f: 'H₂O', a: { H: 2, O: 1 } }],
    stepByStepHint: [
      '2Cr⁺⁶ → 2Cr⁺³ (-6e); 2Cl⁻¹ → Cl₂⁰ (+2e) → đặt 1 K₂Cr₂O₇, 2 CrCl₃ và 3 Cl₂.',
      'Cân 2 KCl, tổng Cl bên phải = 2 + 6 + 6 = 14 → đặt 14 HCl và 7 H₂O.'
    ],
    coreExplanation: 'K₂Cr₂O₇ chứa Cr⁺⁶ có tính oxi hóa rất mạnh trong môi trường acid, oxi hóa Cl⁻¹ trong HCl đặc thành khí Cl₂.'
  },
  // Hybridization & Overlap (47 bài — 4 nhóm lớn, 11 mục con, mỗi mục 3–5 ví dụ)
  // ==================== DẠNG 1: MÁY VA CHẠM ORBITAL (16 bài) ====================
  // --- 1A. Xen phủ s – s (3 bài) ---
  {
    id: 'hyb_col_h2', gameId: 'hybridization', mode: 'collision', subCategory: 'col_ss', grade: 10, chapterId: 'k10_c3', isElectiveTopic: false,
    title: 'Va chạm s–s: H–H trong H₂',
    formula: 'H₂', bondName: 'H–H',
    prompt: 'Tạo liên kết H–H trong phân tử H₂: chọn orbital của mỗi nguyên tử và loại liên kết tạo thành.',
    atom1: { sym: 'H', config: 'H: 1s¹' }, atom2: { sym: 'H', config: 'H: 1s¹' },
    reqAO1: 's', reqAO2: 's', reqBond: 'sigma',
    stepByStepHint: [
      'Cả hai nguyên tử H đều có 1 electron độc thân nằm ở orbital 1s (hình cầu).',
      'Hai AO 1s xen phủ dọc theo trục liên kết tạo liên kết σ.'
    ],
    coreExplanation: 'Liên kết đơn H–H được hình thành bởi sự xen phủ trục (s–s) giữa hai orbital 1s của hai nguyên tử H, tạo liên kết σ bền vững.'
  },
  {
    id: 'hyb_col_hd', gameId: 'hybridization', mode: 'collision', subCategory: 'col_ss', grade: 10, chapterId: 'k10_c3', isElectiveTopic: false,
    title: 'Va chạm s–s: H–D trong HD (Hydrogen–Deuterium)',
    formula: 'HD', bondName: 'H–D',
    prompt: 'Tạo liên kết H–D trong phân tử đồng vị HD (Deuterium D là đồng vị ²H): chọn orbital của mỗi nguyên tử và loại liên kết.',
    atom1: { sym: 'H', config: 'H: 1s¹' }, atom2: { sym: 'D', config: 'D (²H): 1s¹' },
    reqAO1: 's', reqAO2: 's', reqBond: 'sigma',
    stepByStepHint: [
      'Đồng vị Deuterium (D) có cùng Z = 1 như H nên vỏ electron vẫn là 1s¹.',
      'Hai AO 1s hình cầu xen phủ dọc trục tạo liên kết σ (s–s).'
    ],
    coreExplanation: 'Các đồng vị của cùng một nguyên tố có cấu hình electron giống hệt nhau (1s¹), nên liên kết H–D tạo thành nhờ xen phủ trục s–s tương tự H₂.'
  },
  {
    id: 'hyb_col_lih', gameId: 'hybridization', mode: 'collision', subCategory: 'col_ss', grade: 10, chapterId: 'k10_c3', isElectiveTopic: false,
    title: 'Va chạm s–s: Li–H trong phân tử khí LiH',
    formula: 'LiH (khí)', bondName: 'Li–H',
    prompt: 'Xét phân tử đơn lẻ LiH ở thể khí: chọn orbital chứa e độc thân của Li (2s¹) và H (1s¹) cùng loại liên kết tạo thành.',
    atom1: { sym: 'Li', config: 'Li: 2s¹' }, atom2: { sym: 'H', config: 'H: 1s¹' },
    reqAO1: 's', reqAO2: 's', reqBond: 'sigma',
    stepByStepHint: [
      'Li có 1e hóa trị ở phân lớp 2s¹, H có 1e ở phân lớp 1s¹ → cả hai đều dùng AO s.',
      'Hai AO hình cầu (2s và 1s) luôn xen phủ dọc trục tạo liên kết σ.'
    ],
    coreExplanation: 'Xen phủ giữa hai orbital hình cầu (s–s) luôn đối xứng quanh trục nối hai hạt nhân nên chỉ có thể tạo liên kết σ (không bao giờ tạo liên kết π).'
  },

  // --- 1B. Xen phủ s – p (4 bài) ---
  {
    id: 'hyb_col_hf', gameId: 'hybridization', mode: 'collision', subCategory: 'col_sp', grade: 10, chapterId: 'k10_c3', isElectiveTopic: false,
    title: 'Va chạm s–p: H–F trong HF',
    formula: 'HF', bondName: 'H–F',
    prompt: 'Tạo H–F trong phân tử HF: chọn orbital của mỗi nguyên tử và loại liên kết.',
    atom1: { sym: 'H', config: 'H: 1s¹' }, atom2: { sym: 'F', config: 'F: 2s² 2p⁵' },
    reqAO1: 's', reqAO2: 'p', reqBond: 'sigma',
    stepByStepHint: [
      'H có 1e độc thân ở 1s (AO s), F có 1e độc thân ở 2p⁵ (AO p).',
      'AO s và AO p xen phủ dọc trục tạo liên kết σ.'
    ],
    coreExplanation: 'AO 1s hình cầu của H xen phủ trục với 1 AO 2p hình số 8 nổi chứa e độc thân của F tạo liên kết σ phân cực mạnh.'
  },
  {
    id: 'hyb_col_hcl', gameId: 'hybridization', mode: 'collision', subCategory: 'col_sp', grade: 10, chapterId: 'k10_c3', isElectiveTopic: false,
    title: 'Va chạm s–p: H–Cl trong HCl',
    formula: 'HCl', bondName: 'H–Cl',
    prompt: 'Tạo H–Cl trong phân tử HCl: chọn orbital chứa e độc thân của mỗi nguyên tử và loại liên kết.',
    atom1: { sym: 'H', config: 'H: 1s¹' }, atom2: { sym: 'Cl', config: 'Cl: 3s² 3p⁵' },
    reqAO1: 's', reqAO2: 'p', reqBond: 'sigma',
    stepByStepHint: [
      'Electron độc thân của H nằm ở 1s (AO s), còn của Cl nằm ở 3p⁵ (AO p).',
      'Xen phủ giữa 1s và 3p luôn là xen phủ trục tạo liên kết σ.'
    ],
    coreExplanation: 'Liên kết H–Cl tạo thành từ xen phủ trục s–p giữa AO 1s của H và AO 3p chứa 1e độc thân của Cl.'
  },
  {
    id: 'hyb_col_hbr', gameId: 'hybridization', mode: 'collision', subCategory: 'col_sp', grade: 10, chapterId: 'k10_c3', isElectiveTopic: false,
    title: 'Va chạm s–p: H–Br trong HBr',
    formula: 'HBr', bondName: 'H–Br',
    prompt: 'Tạo H–Br trong phân tử HBr: chọn orbital của H và Br cùng loại liên kết tạo thành.',
    atom1: { sym: 'H', config: 'H: 1s¹' }, atom2: { sym: 'Br', config: 'Br: 4s² 4p⁵' },
    reqAO1: 's', reqAO2: 'p', reqBond: 'sigma',
    stepByStepHint: [
      'H dùng AO 1s; Br có 1e độc thân ở phân lớp 4p⁵ nên dùng AO p.',
      'Hai AO xen phủ đầu–đầu trên trục liên kết tạo liên kết σ.'
    ],
    coreExplanation: 'Tương tự HF và HCl, liên kết H–Br hình thành do xen phủ trục s–p giữa AO 1s của H và AO 4p của Br.'
  },
  {
    id: 'hyb_col_hi', gameId: 'hybridization', mode: 'collision', subCategory: 'col_sp', grade: 10, chapterId: 'k10_c3', isElectiveTopic: false,
    title: 'Va chạm s–p: H–I trong HI',
    formula: 'HI', bondName: 'H–I',
    prompt: 'Tạo H–I trong phân tử HI: chọn orbital của H và I cùng loại liên kết tạo thành.',
    atom1: { sym: 'H', config: 'H: 1s¹' }, atom2: { sym: 'I', config: 'I: 5s² 5p⁵' },
    reqAO1: 's', reqAO2: 'p', reqBond: 'sigma',
    stepByStepHint: [
      'H dùng AO 1s; I có 1e độc thân ở phân lớp 5p⁵ nên dùng AO p.',
      'Xen phủ trục s–p tạo 1 liên kết σ.'
    ],
    coreExplanation: 'AO 5p của I có kích thước lớn và khuếch tán nên độ xen phủ s–p với 1s của H yếu nhất trong dãy HX, khiến liên kết H–I dễ đứt (HI có tính acid mạnh nhất và tính khử mạnh nhất).'
  },

  // --- 1C. Xen phủ p – p tạo σ (5 bài) ---
  {
    id: 'hyb_col_f2', gameId: 'hybridization', mode: 'collision', subCategory: 'col_pp_sigma', grade: 10, chapterId: 'k10_c3', isElectiveTopic: false,
    title: 'Va chạm p–p (σ): F–F trong F₂',
    formula: 'F₂', bondName: 'F–F',
    prompt: 'Tạo F–F trong phân tử F₂: chọn orbital của mỗi nguyên tử và loại liên kết.',
    atom1: { sym: 'F', config: 'F: 2s² 2p⁵' }, atom2: { sym: 'F', config: 'F: 2s² 2p⁵' },
    reqAO1: 'p', reqAO2: 'p', reqBond: 'sigma',
    stepByStepHint: [
      'Mỗi nguyên tử F có 1e độc thân ở phân lớp 2p⁵ → cả hai đều dùng AO p.',
      'Liên kết đơn F–F tạo thành do xen phủ trục (σ).'
    ],
    coreExplanation: 'Hai AO 2p của hai nguyên tử F xen phủ trục tạo liên kết đơn σ (F–F).'
  },
  {
    id: 'hyb_col_cl2', gameId: 'hybridization', mode: 'collision', subCategory: 'col_pp_sigma', grade: 10, chapterId: 'k10_c3', isElectiveTopic: false,
    title: 'Va chạm p–p (σ): Cl–Cl trong Cl₂',
    formula: 'Cl₂', bondName: 'Cl–Cl',
    prompt: 'Tạo Cl–Cl trong phân tử Cl₂: chọn orbital của mỗi nguyên tử và loại liên kết.',
    atom1: { sym: 'Cl', config: 'Cl: 3s² 3p⁵' }, atom2: { sym: 'Cl', config: 'Cl: 3s² 3p⁵' },
    reqAO1: 'p', reqAO2: 'p', reqBond: 'sigma',
    stepByStepHint: [
      'Mỗi nguyên tử Cl có 1e độc thân ở phân lớp 3p⁵ → cả hai đều dùng AO p.',
      'Liên kết đơn đầu tiên giữa 2 nguyên tử luôn là xen phủ trục (liên kết σ).'
    ],
    coreExplanation: 'Hai AO 3p của hai nguyên tử Cl nằm dọc theo trục nối hai hạt nhân tiến lại xen phủ trục (p–p) tạo liên kết đơn σ bền vững.'
  },
  {
    id: 'hyb_col_br2', gameId: 'hybridization', mode: 'collision', subCategory: 'col_pp_sigma', grade: 10, chapterId: 'k10_c3', isElectiveTopic: false,
    title: 'Va chạm p–p (σ): Br–Br trong Br₂',
    formula: 'Br₂', bondName: 'Br–Br',
    prompt: 'Tạo Br–Br trong phân tử Br₂: chọn orbital của mỗi nguyên tử và loại liên kết.',
    atom1: { sym: 'Br', config: 'Br: 4s² 4p⁵' }, atom2: { sym: 'Br', config: 'Br: 4s² 4p⁵' },
    reqAO1: 'p', reqAO2: 'p', reqBond: 'sigma',
    stepByStepHint: [
      'Cả hai nguyên tử Br đều có 1e độc thân ở phân lớp 4p⁵ → chọn AO p cho cả hai bên.',
      'Liên kết đơn Br–Br hình thành do xen phủ trục (σ).'
    ],
    coreExplanation: 'Tương tự Cl₂, phân tử Br₂ tạo liên kết đơn σ nhờ xen phủ trục giữa hai AO 4p chứa electron độc thân của hai nguyên tử Br.'
  },
  {
    id: 'hyb_col_i2', gameId: 'hybridization', mode: 'collision', subCategory: 'col_pp_sigma', grade: 10, chapterId: 'k10_c3', isElectiveTopic: false,
    title: 'Va chạm p–p (σ): I–I trong I₂',
    formula: 'I₂', bondName: 'I–I',
    prompt: 'Tạo I–I trong phân tử I₂: chọn orbital của mỗi nguyên tử và loại liên kết.',
    atom1: { sym: 'I', config: 'I: 5s² 5p⁵' }, atom2: { sym: 'I', config: 'I: 5s² 5p⁵' },
    reqAO1: 'p', reqAO2: 'p', reqBond: 'sigma',
    stepByStepHint: [
      'Mỗi nguyên tử I có 1e độc thân ở phân lớp 5p⁵ → chọn AO p cho cả hai bên.',
      'Xen phủ dọc trục liên kết tạo liên kết σ.'
    ],
    coreExplanation: 'Hai AO 5p xen phủ trục tạo liên kết đơn σ trong phân tử I₂.'
  },
  {
    id: 'hyb_col_icl', gameId: 'hybridization', mode: 'collision', subCategory: 'col_pp_sigma', grade: 10, chapterId: 'k10_c3', isElectiveTopic: false,
    title: 'Va chạm p–p (σ): I–Cl trong ICl',
    formula: 'ICl', bondName: 'I–Cl',
    prompt: 'Tạo liên kết đơn I–Cl trong phân tử liên halogen ICl: chọn orbital của I và Cl cùng kiểu xen phủ.',
    atom1: { sym: 'I', config: 'I: 5s² 5p⁵' }, atom2: { sym: 'Cl', config: 'Cl: 3s² 3p⁵' },
    reqAO1: 'p', reqAO2: 'p', reqBond: 'sigma',
    stepByStepHint: [
      'Cả I (5p⁵) và Cl (3p⁵) đều có 1e độc thân ở phân lớp p → đều chọn AO p.',
      'Liên kết đơn I–Cl tạo thành từ xen phủ trục p–p (liên kết σ).'
    ],
    coreExplanation: 'Liên kết đơn giữa hai nguyên tử halogen khác loại (I–Cl) vẫn là xen phủ trục p–p tạo 1 liên kết σ có cực.'
  },

  // --- 1D. Xen phủ p – p tạo π (4 bài) ---
  {
    id: 'hyb_col_pi_o2', gameId: 'hybridization', mode: 'collision', subCategory: 'col_pp_pi', grade: 10, chapterId: 'k10_c3', isElectiveTopic: false,
    title: 'Va chạm p–p (π): Liên kết π trong O₂ (O=O)',
    formula: 'O₂', bondName: 'liên kết π trong O=O',
    prompt: 'Tạo liên kết π (liên kết thứ hai trong nối đôi O=O của O₂): chọn orbital của mỗi nguyên tử và kiểu xen phủ.',
    atom1: { sym: 'O', config: 'O: 2s² 2p⁴ (AO 2p⊥)' }, atom2: { sym: 'O', config: 'O: 2s² 2p⁴ (AO 2p⊥)' },
    reqAO1: 'p', reqAO2: 'p', reqBond: 'pi',
    stepByStepHint: [
      'Liên kết π chỉ có thể tạo từ hai AO p song song nhau (vuông góc trục liên kết).',
      'Chọn AO p cho cả hai O và chọn π (xen phủ bên).'
    ],
    coreExplanation: 'Trong nối đôi O=O, sau khi tạo 1 liên kết σ dọc trục, hai AO 2p song song còn lại xen phủ bên ở trên và dưới trục tạo liên kết π.'
  },
  {
    id: 'hyb_col_pi_n2', gameId: 'hybridization', mode: 'collision', subCategory: 'col_pp_pi', grade: 10, chapterId: 'k10_c3', isElectiveTopic: false,
    title: 'Va chạm p–p (π): Liên kết π trong N₂ (N≡N)',
    formula: 'N₂', bondName: 'liên kết π trong N≡N',
    prompt: 'Tạo liên kết π trong nối ba N≡N của phân tử N₂: chọn orbital của mỗi nguyên tử N và kiểu xen phủ.',
    atom1: { sym: 'N', config: 'N: 2s² 2p³ (AO 2p⊥)' }, atom2: { sym: 'N', config: 'N: 2s² 2p³ (AO 2p⊥)' },
    reqAO1: 'p', reqAO2: 'p', reqBond: 'pi',
    stepByStepHint: [
      'Mỗi N có 3e độc thân trên 3 AO 2p vuông góc nhau (2pₓ, 2pᵧ, 2p_z).',
      'Sau 1 xen phủ trục σ, 2 cặp AO 2p song song còn lại xen phủ bên tạo 2 liên kết π.'
    ],
    coreExplanation: 'Liên kết ba N≡N gồm 1 liên kết σ (xen phủ trục) và 2 liên kết π (hai cặp AO 2p xen phủ bên vuông góc nhau).'
  },
  {
    id: 'hyb_col_pi_c2h4', gameId: 'hybridization', mode: 'collision', subCategory: 'col_pp_pi', grade: 10, chapterId: 'k10_c3', isElectiveTopic: false,
    title: 'Va chạm p–p (π): Liên kết π trong C₂H₄ (C=C)',
    formula: 'C₂H₄', bondName: 'liên kết π trong C=C',
    prompt: 'Tạo liên kết π trong nối đôi C=C của ethylene (CH₂=CH₂): chọn orbital không lai hóa của hai nguyên tử C và kiểu xen phủ.',
    atom1: { sym: 'C', config: 'C (sp²): còn 1 AO 2p⊥' }, atom2: { sym: 'C', config: 'C (sp²): còn 1 AO 2p⊥' },
    reqAO1: 'p', reqAO2: 'p', reqBond: 'pi',
    stepByStepHint: [
      'Mỗi nguyên tử C trong C₂H₄ lai hóa sp² nên còn dư đúng 1 AO 2p thuần khiết vuông góc mặt phẳng phân tử.',
      'Hai AO 2p song song nhau xen phủ bên tạo liên kết π.'
    ],
    coreExplanation: 'Liên kết π trong C=C có mật độ electron nằm phía trên và dưới mặt phẳng phân tử, kém bền hơn σ nên dễ bị tấn công trong phản ứng cộng Br₂, H₂, HBr.'
  },
  {
    id: 'hyb_col_pi_hcho', gameId: 'hybridization', mode: 'collision', subCategory: 'col_pp_pi', grade: 10, chapterId: 'k10_c3', isElectiveTopic: false,
    title: 'Va chạm p–p (π): Liên kết π trong HCHO (C=O)',
    formula: 'HCHO', bondName: 'liên kết π trong C=O',
    prompt: 'Tạo liên kết π trong nhóm carbonyl C=O của formaldehyde (H₂C=O): chọn orbital của C và O cùng kiểu xen phủ.',
    atom1: { sym: 'C', config: 'C (sp²): 1 AO 2p⊥' }, atom2: { sym: 'O', config: 'O: 1 AO 2p⊥' },
    reqAO1: 'p', reqAO2: 'p', reqBond: 'pi',
    stepByStepHint: [
      'Cả C và O đều dùng AO 2p vuông góc mặt phẳng phân tử để tạo liên kết thứ hai của nối đôi C=O.',
      'Kiểu xen phủ của hai AO p song song là xen phủ bên (π).'
    ],
    coreExplanation: 'Liên kết π trong nhóm C=O hình thành từ sự xen phủ bên giữa AO 2p của C và AO 2p của O.'
  },

  // ==================== DẠNG 2: ĐẾM LIÊN KẾT σ – π (10 bài) ====================
  // --- 2A. Phân tử nhỏ & Vô cơ (5 bài) ---
  {
    id: 'hyb_cnt_o2', gameId: 'hybridization', mode: 'sigmapi', subCategory: 'cnt_inorg', grade: 10, chapterId: 'k10_c3', isElectiveTopic: false,
    title: 'Đếm σ – π: O₂ (1 σ, 1 π)',
    formula: 'O₂', prompt: 'Phân tử O₂ có bao nhiêu liên kết σ và liên kết π?',
    sigma: 1, pi: 1,
    svgNodes: [{ id: 1, l: 'O', x: 180, y: 80 }, { id: 2, l: 'O', x: 320, y: 80 }],
    svgBonds: [[1, 2, 2]],
    stepByStepHint: [
      'O₂ có 1 liên kết đôi O=O.',
      'Mỗi liên kết đôi luôn gồm 1 liên kết σ (xanh) và 1 liên kết π (đỏ).'
    ],
    coreExplanation: 'Mọi liên kết đôi (X=Y) đều gồm 1 liên kết σ bền (xen phủ trục) và 1 liên kết π kém bền hơn (xen phủ bên).'
  },
  {
    id: 'hyb_cnt_n2', gameId: 'hybridization', mode: 'sigmapi', subCategory: 'cnt_inorg', grade: 10, chapterId: 'k10_c3', isElectiveTopic: false,
    title: 'Đếm σ – π: N₂ (1 σ, 2 π)',
    formula: 'N₂', prompt: 'Phân tử N₂ có bao nhiêu liên kết σ và liên kết π?',
    sigma: 1, pi: 2,
    svgNodes: [{ id: 1, l: 'N', x: 180, y: 80 }, { id: 2, l: 'N', x: 320, y: 80 }],
    svgBonds: [[1, 2, 3]],
    stepByStepHint: [
      'N₂ có 1 liên kết ba N≡N.',
      'Mỗi liên kết ba luôn gồm 1 liên kết σ và 2 liên kết π.'
    ],
    coreExplanation: 'Trong phân tử N₂ có 1 liên kết σ và 2 liên kết π rất bền (945 kJ/mol) khiến khí N₂ trơ ở điều kiện thường.'
  },
  {
    id: 'hyb_cnt_co2', gameId: 'hybridization', mode: 'sigmapi', subCategory: 'cnt_inorg', grade: 10, chapterId: 'k10_c3', isElectiveTopic: false,
    title: 'Đếm σ – π: CO₂ (2 σ, 2 π)',
    formula: 'CO₂', prompt: 'Phân tử CO₂ (O=C=O) có bao nhiêu liên kết σ và liên kết π?',
    sigma: 2, pi: 2,
    svgNodes: [{ id: 1, l: 'O', x: 120, y: 80 }, { id: 2, l: 'C', x: 250, y: 80 }, { id: 3, l: 'O', x: 380, y: 80 }],
    svgBonds: [[1, 2, 2], [2, 3, 2]],
    stepByStepHint: [
      'Phân tử gồm 2 liên kết đôi C=O.',
      'Mỗi liên kết đôi đóng góp 1 σ + 1 π ⇒ tổng 2 σ và 2 π.'
    ],
    coreExplanation: 'CO₂ có 2 liên kết đôi đối xứng O=C=O nên tổng cộng có 2 liên kết σ và 2 liên kết π.'
  },
  {
    id: 'hyb_cnt_hcn', gameId: 'hybridization', mode: 'sigmapi', subCategory: 'cnt_inorg', grade: 10, chapterId: 'k10_c3', isElectiveTopic: false,
    title: 'Đếm σ – π: HCN (2 σ, 2 π)',
    formula: 'HCN', prompt: 'Phân tử hydrogen cyanide (H–C≡N) có bao nhiêu liên kết σ và liên kết π?',
    sigma: 2, pi: 2,
    svgNodes: [{ id: 1, l: 'H', x: 120, y: 80 }, { id: 2, l: 'C', x: 245, y: 80 }, { id: 3, l: 'N', x: 380, y: 80 }],
    svgBonds: [[1, 2, 1], [2, 3, 3]],
    stepByStepHint: [
      'Liên kết đơn H–C có 1 σ; liên kết ba C≡N có 1 σ + 2 π.',
      'Cộng lại: 2 liên kết σ và 2 liên kết π.'
    ],
    coreExplanation: 'Mẹo đếm mạch hở: HCN có 3 nguyên tử ⇒ 3 − 1 = 2 liên kết σ; 1 nối ba C≡N đóng góp 2 liên kết π.'
  },
  {
    id: 'hyb_cnt_hno3', gameId: 'hybridization', mode: 'sigmapi', subCategory: 'cnt_inorg', grade: 10, chapterId: 'k10_c3', isElectiveTopic: false,
    title: 'Đếm σ – π: HNO₃ chuẩn Octet (4 σ, 1 π)',
    formula: 'HNO₃', prompt: 'Phân tử HNO₃ (H–O–N(=O)→O chuẩn Octet) có bao nhiêu liên kết σ và liên kết π?',
    sigma: 4, pi: 1,
    svgNodes: [
      { id: 1, l: 'H', x: 85, y: 85 }, { id: 2, l: 'O', x: 180, y: 85 },
      { id: 3, l: 'N', x: 285, y: 85 }, { id: 4, l: 'O', x: 390, y: 38 },
      { id: 5, l: 'O', x: 390, y: 132 },
    ],
    svgBonds: [[1, 2, 1], [2, 3, 1], [3, 4, 2], [3, 5, 1]],
    stepByStepHint: [
      'Nhớ: Liên kết cho–nhận (N→O) là 1 liên kết σ (không phải nối đôi)!',
      'Tổng 5 nguyên tử mạch hở ⇒ 4 liên kết σ; có 1 nối đôi N=O ⇒ 1 liên kết π.'
    ],
    coreExplanation: 'Trong HNO₃ chuẩn Octet có 3 liên kết đơn (H–O, O–N, cho–nhận N→O) và 1 liên kết đôi (N=O) nên có tổng cộng 4 σ và 1 π.'
  },

  // --- 2B. Phân tử Hữu cơ nhiều nối đôi/ba (5 bài) ---
  {
    id: 'hyb_cnt_c2h4', gameId: 'hybridization', mode: 'sigmapi', subCategory: 'cnt_org', grade: 10, chapterId: 'k10_c3', isElectiveTopic: false,
    title: 'Đếm σ – π: C₂H₄ (5 σ, 1 π)',
    formula: 'C₂H₄', prompt: 'Phân tử ethylene CH₂=CH₂ có bao nhiêu liên kết σ và liên kết π?',
    sigma: 5, pi: 1,
    svgNodes: [
      { id: 1, l: 'C', x: 195, y: 85 }, { id: 2, l: 'C', x: 305, y: 85 },
      { id: 3, l: 'H', x: 130, y: 32 }, { id: 4, l: 'H', x: 130, y: 138 },
      { id: 5, l: 'H', x: 370, y: 32 }, { id: 6, l: 'H', x: 370, y: 138 },
    ],
    svgBonds: [[1, 2, 2], [1, 3, 1], [1, 4, 1], [2, 5, 1], [2, 6, 1]],
    stepByStepHint: [
      'Đếm 4 liên kết đơn C–H (4 σ) + 1 liên kết đôi C=C (1 σ + 1 π).',
      'Tổng: 5 liên kết σ và 1 liên kết π.'
    ],
    coreExplanation: 'Mẹo đếm nhanh cho phân tử mạch hở: Số liên kết σ = (Tổng số nguyên tử) - 1 = (2 + 4) - 1 = 5 σ!'
  },
  {
    id: 'hyb_cnt_c2h2', gameId: 'hybridization', mode: 'sigmapi', subCategory: 'cnt_org', grade: 10, chapterId: 'k10_c3', isElectiveTopic: false,
    title: 'Đếm σ – π: C₂H₂ (3 σ, 2 π)',
    formula: 'C₂H₂', prompt: 'Phân tử acetylene H–C≡C–H có bao nhiêu liên kết σ và liên kết π?',
    sigma: 3, pi: 2,
    svgNodes: [
      { id: 1, l: 'H', x: 95, y: 80 }, { id: 2, l: 'C', x: 195, y: 80 },
      { id: 3, l: 'C', x: 305, y: 80 }, { id: 4, l: 'H', x: 405, y: 80 },
    ],
    svgBonds: [[1, 2, 1], [2, 3, 3], [3, 4, 1]],
    stepByStepHint: [
      'Có 2 liên kết đơn C–H (2 σ) và 1 liên kết ba C≡C (1 σ + 2 π).',
      'Tổng cộng 3 liên kết σ và 2 liên kết π.'
    ],
    coreExplanation: 'Mẹo mạch hở: C₂H₂ có 4 nguyên tử ⇒ 4 - 1 = 3 liên kết σ; 1 nối ba C≡C chứa 2 liên kết π.'
  },
  {
    id: 'hyb_cnt_hcho', gameId: 'hybridization', mode: 'sigmapi', subCategory: 'cnt_org', grade: 10, chapterId: 'k10_c3', isElectiveTopic: false,
    title: 'Đếm σ – π: HCHO (3 σ, 1 π)',
    formula: 'HCHO', prompt: 'Phân tử formaldehyde H₂C=O có bao nhiêu liên kết σ và liên kết π?',
    sigma: 3, pi: 1,
    svgNodes: [
      { id: 1, l: 'H', x: 145, y: 35 }, { id: 2, l: 'H', x: 145, y: 135 },
      { id: 3, l: 'C', x: 225, y: 85 }, { id: 4, l: 'O', x: 355, y: 85 },
    ],
    svgBonds: [[1, 3, 1], [2, 3, 1], [3, 4, 2]],
    stepByStepHint: [
      'Có 2 liên kết đơn C–H (2 σ) và 1 liên kết đôi C=O (1 σ + 1 π).',
      'Tổng cộng 3 liên kết σ và 1 liên kết π.'
    ],
    coreExplanation: 'HCHO có 4 nguyên tử mạch hở nên có 3 liên kết σ và 1 liên kết π nằm ở nhóm chức C=O.'
  },
  {
    id: 'hyb_cnt_acrylo', gameId: 'hybridization', mode: 'sigmapi', subCategory: 'cnt_org', grade: 10, chapterId: 'k10_c3', isElectiveTopic: false,
    title: 'Đếm σ – π: CH₂=CH–C≡N (6 σ, 3 π)',
    formula: 'CH₂=CH–C≡N', prompt: 'Phân tử CH₂=CH–C≡N (acrylonitrile) có bao nhiêu liên kết σ và liên kết π?',
    sigma: 6, pi: 3,
    svgNodes: [
      { id: 1, l: 'H', x: 85, y: 32 }, { id: 2, l: 'H', x: 85, y: 138 },
      { id: 3, l: 'C', x: 155, y: 85 }, { id: 4, l: 'C', x: 245, y: 85 },
      { id: 5, l: 'H', x: 245, y: 24 }, { id: 6, l: 'C', x: 335, y: 85 },
      { id: 7, l: 'N', x: 425, y: 85 },
    ],
    svgBonds: [[1, 3, 1], [2, 3, 1], [3, 4, 2], [4, 5, 1], [4, 6, 1], [6, 7, 3]],
    stepByStepHint: [
      'Đếm nhanh tổng số nguyên tử mạch hở: 3 C + 3 H + 1 N = 7 nguyên tử ⇒ 7 - 1 = 6 liên kết σ.',
      'Đếm π: 1 nối đôi C=C (1 π) + 1 nối ba C≡N (2 π) = 3 liên kết π.'
    ],
    coreExplanation: 'Công thức giải nhanh cho phân tử mạch hở: số σ = (tổng số nguyên tử - 1) = 6; số π = 1 (từ C=C) + 2 (từ C≡N) = 3.'
  },
  {
    id: 'hyb_cnt_butadiene', gameId: 'hybridization', mode: 'sigmapi', subCategory: 'cnt_org', grade: 10, chapterId: 'k10_c3', isElectiveTopic: false,
    title: 'Đếm σ – π: CH₂=CH–CH=CH₂ (9 σ, 2 π)',
    formula: 'CH₂=CH–CH=CH₂', prompt: 'Phân tử buta-1,3-diene CH₂=CH–CH=CH₂ có bao nhiêu liên kết σ và liên kết π?',
    sigma: 9, pi: 2,
    svgNodes: [
      { id: 1, l: 'H', x: 55, y: 36 }, { id: 2, l: 'H', x: 55, y: 134 },
      { id: 3, l: 'C', x: 118, y: 85 }, { id: 4, l: 'C', x: 206, y: 85 },
      { id: 5, l: 'H', x: 206, y: 26 }, { id: 6, l: 'C', x: 294, y: 85 },
      { id: 7, l: 'H', x: 294, y: 144 }, { id: 8, l: 'C', x: 382, y: 85 },
      { id: 9, l: 'H', x: 445, y: 36 }, { id: 10, l: 'H', x: 445, y: 134 },
    ],
    svgBonds: [[1, 3, 1], [2, 3, 1], [3, 4, 2], [4, 5, 1], [4, 6, 1], [6, 7, 1], [6, 8, 2], [8, 9, 1], [8, 10, 1]],
    stepByStepHint: [
      'Tổng số nguyên tử của C₄H₆ (mạch hở) = 4 + 6 = 10 ⇒ số liên kết σ = 10 - 1 = 9 σ.',
      'Có 2 liên kết đôi C=C ⇒ tổng 2 liên kết π.'
    ],
    coreExplanation: 'Buta-1,3-diene có 6 liên kết đơn C–H + 3 liên kết σ trong mạch C (tổng 9 σ) và 2 liên kết π từ hai nối đôi C=C.'
  },

  // ==================== DẠNG 3: MÁY XAY LAI HÓA (13 bài) ====================
  // --- 3A. Lai hóa sp (4 bài) ---
  {
    id: 'hyb_blend_c2h2', gameId: 'hybridization', mode: 'blender', subCategory: 'blend_sp', grade: 10, chapterId: 'k10_cd1', isElectiveTopic: true,
    title: 'Máy xay sp: C trong C₂H₂',
    formula: 'C₂H₂', targetAtom: 'C', config: 'C: 2s² 2p²',
    prompt: 'Mỗi nguyên tử C trong acetylene H–C≡C–H (C: 2s² 2p²) ở trạng thái lai hóa nào? Cho các AO vào máy rồi bấm Xay!',
    reqS: 1, reqP: 1, targetHyb: 'sp', targetAngle: '180°', targetGeom: 'Đường thẳng',
    stepByStepHint: [
      'Mỗi C chỉ có 2 liên kết σ (1 C–H và 1 σ trong C≡C) + 0 cặp e tự do = 2 vùng e.',
      'Cho 1 AO s + 1 AO p vào máy để tạo 2 AO sp (2 AO p còn lại tạo 2 liên kết π).'
    ],
    coreExplanation: 'C trong C₂H₂ lai hóa sp tạo 2 AO thẳng hàng góc 180°; 2 AO 2p chưa lai hóa vuông góc nhau xen phủ bên tạo 2 liên kết π trong nối ba C≡C.'
  },
  {
    id: 'hyb_blend_co2', gameId: 'hybridization', mode: 'blender', subCategory: 'blend_sp', grade: 10, chapterId: 'k10_cd1', isElectiveTopic: true,
    title: 'Máy xay sp: C trong CO₂',
    formula: 'CO₂', targetAtom: 'C', config: 'C: 2s² 2p²',
    prompt: 'Nguyên tử C trung tâm trong O=C=O (C: 2s² 2p²) ở trạng thái lai hóa nào? Cho các AO vào máy rồi bấm Xay!',
    reqS: 1, reqP: 1, targetHyb: 'sp', targetAngle: '180°', targetGeom: 'Đường thẳng',
    stepByStepHint: [
      'C tạo 2 liên kết đôi với 2 O → có 2 liên kết σ và 0 cặp e tự do (SN = 2).',
      'Cho 1 AO s + 1 AO p vào máy để tạo 2 AO lai hóa sp thẳng hàng.'
    ],
    coreExplanation: 'Nguyên tử C trong CO₂ lai hóa sp (1s + 1p) nên phân tử thẳng hàng (180°); 2 AO p còn lại tạo 2 liên kết π với hai nguyên tử O.'
  },
  {
    id: 'hyb_blend_becl2', gameId: 'hybridization', mode: 'blender', subCategory: 'blend_sp', grade: 10, chapterId: 'k10_cd1', isElectiveTopic: true,
    title: 'Máy xay sp: Be trong BeCl₂',
    formula: 'BeCl₂', targetAtom: 'Be', config: 'Be: 2s²',
    prompt: 'Nguyên tử Be trong phân tử BeCl₂ (Cl–Be–Cl, Be: 2s²) ở trạng thái lai hóa nào? Cho các AO vào máy rồi bấm Xay!',
    reqS: 1, reqP: 1, targetHyb: 'sp', targetAngle: '180°', targetGeom: 'Đường thẳng',
    stepByStepHint: [
      'Be tạo 2 liên kết đơn Be–Cl (2 σ) và không còn cặp e tự do nào (SN = 2).',
      'Cho 1 AO s + 1 AO p vào máy để tạo 2 AO lai hóa sp.'
    ],
    coreExplanation: 'BeCl₂ là ví dụ kinh điển của SGK Chuyên đề Hóa 10 cho lai hóa sp: Be kích thích 1e sang 2p rồi lai hóa 1s + 1p tạo 2 AO sp thẳng hàng góc 180°.'
  },
  {
    id: 'hyb_blend_c3_mix', gameId: 'hybridization', mode: 'blender', subCategory: 'blend_sp', grade: 10, chapterId: 'k10_cd1', isElectiveTopic: true,
    title: 'Máy xay sp: C số (3) – nhóm –C≡N trong CH₃–C(=O)–C≡N',
    formula: 'CH₃–C(=O)–C≡N', targetAtom: 'C số (3) – nhóm –C≡N', config: 'C: 2s² 2p²',
    prompt: 'Nguyên tử C số (3) – nhóm –C≡N trong CH₃–C(=O)–C≡N ở trạng thái lai hóa nào? Cho các AO vào máy rồi bấm Xay!',
    reqS: 1, reqP: 1, targetHyb: 'sp', targetAngle: '180°', targetGeom: 'Đường thẳng',
    stepByStepHint: [
      'C số (3) tạo 1 liên kết đơn C–C và 1 liên kết ba C≡N → tổng 2 liên kết σ + 0 cặp e tự do.',
      'SN = 2 → cho 1 AO s + 1 AO p vào máy để tạo 2 AO lai hóa sp.'
    ],
    coreExplanation: 'Nguyên tử C mang liên kết ba (–C≡C– hoặc –C≡N) chỉ có 2 liên kết σ nên lai hóa sp, tạo góc liên kết thẳng 180°.'
  },

  // --- 3B. Lai hóa sp² (4 bài) ---
  {
    id: 'hyb_blend_c2h4', gameId: 'hybridization', mode: 'blender', subCategory: 'blend_sp2', grade: 10, chapterId: 'k10_cd1', isElectiveTopic: true,
    title: 'Máy xay sp²: C trong C₂H₄',
    formula: 'C₂H₄', targetAtom: 'C', config: 'C: 2s² 2p²',
    prompt: 'Mỗi nguyên tử C trong ethylene CH₂=CH₂ (C: 2s² 2p²) ở trạng thái lai hóa nào? Cho các AO vào máy rồi bấm Xay!',
    reqS: 1, reqP: 2, targetHyb: 'sp²', targetAngle: '120°', targetGeom: 'Tam giác phẳng',
    stepByStepHint: [
      'Mỗi C nối với 2 H và 1 C (nối đôi C=C chỉ tính 1 σ) → tổng 3 liên kết σ + 0 cặp e tự do = 3 vùng e.',
      'Cho 1 AO s + 2 AO p vào máy để tạo 3 AO sp².'
    ],
    coreExplanation: 'Mỗi nguyên tử C trong C₂H₄ có 3 liên kết σ đồng phẳng góc 120° (lai hóa sp²); AO 2p thuần khiết còn lại xen phủ bên tạo liên kết π.'
  },
  {
    id: 'hyb_blend_hcho', gameId: 'hybridization', mode: 'blender', subCategory: 'blend_sp2', grade: 10, chapterId: 'k10_cd1', isElectiveTopic: true,
    title: 'Máy xay sp²: C trong HCHO',
    formula: 'HCHO', targetAtom: 'C', config: 'C: 2s² 2p²',
    prompt: 'Nguyên tử C trong formaldehyde H₂C=O (C: 2s² 2p²) ở trạng thái lai hóa nào? Cho các AO vào máy rồi bấm Xay!',
    reqS: 1, reqP: 2, targetHyb: 'sp²', targetAngle: '120°', targetGeom: 'Tam giác phẳng',
    stepByStepHint: [
      'C nối 2 H và nối đôi với 1 O → đếm được 3 liên kết σ + 0 cặp e tự do (SN = 3).',
      'Cho 1 AO s + 2 AO p vào máy để tạo 3 AO lai hóa sp².'
    ],
    coreExplanation: 'Nhóm carbonyl >C=O luôn có nguyên tử C ở trạng thái lai hóa sp² (3 σ đồng phẳng ~120°) và 1 AO p không lai hóa tạo liên kết π với O.'
  },
  {
    id: 'hyb_blend_bf3', gameId: 'hybridization', mode: 'blender', subCategory: 'blend_sp2', grade: 10, chapterId: 'k10_cd1', isElectiveTopic: true,
    title: 'Máy xay sp²: B trong BF₃',
    formula: 'BF₃', targetAtom: 'B', config: 'B: 2s² 2p¹',
    prompt: 'Nguyên tử B trong phân tử BF₃ (B: 2s² 2p¹) ở trạng thái lai hóa nào? Cho các AO vào máy rồi bấm Xay!',
    reqS: 1, reqP: 2, targetHyb: 'sp²', targetAngle: '120°', targetGeom: 'Tam giác phẳng',
    stepByStepHint: [
      'B có 3e hóa trị tạo 3 liên kết đơn B–F (3 σ) và 0 cặp e tự do → SN = 3.',
      'Cho 1 AO s + 2 AO p vào máy để tạo 3 AO lai hóa sp².'
    ],
    coreExplanation: 'BF₃ là ví dụ mẫu chuẩn cho lai hóa sp²: 3 AO sp² hướng về 3 đỉnh tam giác đều phẳng với góc FBF = 120°.'
  },
  {
    id: 'hyb_blend_c2_mix', gameId: 'hybridization', mode: 'blender', subCategory: 'blend_sp2', grade: 10, chapterId: 'k10_cd1', isElectiveTopic: true,
    title: 'Máy xay sp²: C số (2) – nhóm –C(=O)– trong CH₃–C(=O)–C≡N',
    formula: 'CH₃–C(=O)–C≡N', targetAtom: 'C số (2) – nhóm –C(=O)–', config: 'C: 2s² 2p²',
    prompt: 'Nguyên tử C số (2) – nhóm –C(=O)– trong CH₃–C(=O)–C≡N ở trạng thái lai hóa nào? Cho các AO vào máy rồi bấm Xay!',
    reqS: 1, reqP: 2, targetHyb: 'sp²', targetAngle: '120°', targetGeom: 'Tam giác phẳng',
    stepByStepHint: [
      'C số (2) tạo 2 liên kết đơn với 2 C bên cạnh và 1 nối đôi với O → tổng 3 liên kết σ.',
      'SN = 3 → cho 1 AO s + 2 AO p vào máy để tạo 3 AO lai hóa sp².'
    ],
    coreExplanation: 'Nguyên tử C mang 1 liên kết đôi (C=C hoặc C=O) luôn có 3 liên kết σ nên ở trạng thái lai hóa sp².'
  },

  // --- 3C. Lai hóa sp³ (5 bài) ---
  {
    id: 'hyb_blend_ch4', gameId: 'hybridization', mode: 'blender', subCategory: 'blend_sp3', grade: 10, chapterId: 'k10_cd1', isElectiveTopic: true,
    title: 'Máy xay sp³: C trong CH₄',
    formula: 'CH₄', targetAtom: 'C', config: 'C: 2s² 2p²',
    prompt: 'Nguyên tử C trong CH₄ (cấu hình e hóa trị C: 2s² 2p²) ở trạng thái lai hóa nào? Cho các AO vào máy rồi bấm Xay!',
    reqS: 1, reqP: 3, targetHyb: 'sp³', targetAngle: '109,5°', targetGeom: 'Tứ diện đều',
    stepByStepHint: [
      'Đếm số vùng electron quanh C trong CH₄: 4 liên kết đơn C–H (4 σ) + 0 cặp e tự do = 4 vùng e.',
      'Cho 1 AO s + 3 AO p vào máy xay để tạo 4 AO sp³.'
    ],
    coreExplanation: 'C trong CH₄ có 4 liên kết σ và 0 cặp e tự do (SN = 4) nên tổ hợp 1 AO 2s với 3 AO 2p tạo 4 AO lai hóa sp³ hướng về 4 đỉnh tứ diện đều (góc 109,5°).'
  },
  {
    id: 'hyb_blend_nh3', gameId: 'hybridization', mode: 'blender', subCategory: 'blend_sp3', grade: 10, chapterId: 'k10_cd1', isElectiveTopic: true,
    title: 'Máy xay sp³: N trong NH₃ (có 1 cặp e tự do)',
    formula: 'NH₃', targetAtom: 'N', config: 'N: 2s² 2p³',
    prompt: 'Nguyên tử N trong ammonia NH₃ (N: 2s² 2p³) ở trạng thái lai hóa nào? (Chú ý đếm cả cặp e chưa liên kết!)',
    reqS: 1, reqP: 3, targetHyb: 'sp³', targetAngle: '107°', targetGeom: 'Chóp tam giác',
    stepByStepHint: [
      'N tạo 3 liên kết đơn N–H (3 σ) và còn 1 cặp e chưa liên kết → tổng 3 + 1 = 4 vùng e.',
      'Cần 4 AO lai hóa sp³ (1 AO s + 3 AO p).'
    ],
    coreExplanation: 'Dù chỉ liên kết với 3 H, N còn 1 cặp e tự do chiếm 1 orbital lai hóa nên tổng SN = 4 (lai hóa sp³), cặp e tự do đẩy ép góc HNH xuống 107°.'
  },
  {
    id: 'hyb_blend_h2o', gameId: 'hybridization', mode: 'blender', subCategory: 'blend_sp3', grade: 10, chapterId: 'k10_cd1', isElectiveTopic: true,
    title: 'Máy xay sp³: O trong H₂O (có 2 cặp e tự do)',
    formula: 'H₂O', targetAtom: 'O', config: 'O: 2s² 2p⁴',
    prompt: 'Nguyên tử O trong phân tử nước H₂O (O: 2s² 2p⁴) ở trạng thái lai hóa nào? Cho các AO vào máy rồi bấm Xay!',
    reqS: 1, reqP: 3, targetHyb: 'sp³', targetAngle: '104,5°', targetGeom: 'Chữ V (Góc)',
    stepByStepHint: [
      'O tạo 2 liên kết đơn O–H (2 σ) và còn 2 cặp e chưa liên kết → tổng 2 + 2 = 4 vùng e.',
      'Tổ hợp 1 AO s + 3 AO p tạo 4 AO lai hóa sp³.'
    ],
    coreExplanation: 'O trong H₂O có SN = 2 + 2 = 4 nên ở trạng thái lai hóa sp³; hai cặp e tự do đẩy nhau rất mạnh làm góc HOH thu hẹp còn 104,5°.'
  },
  {
    id: 'hyb_blend_c1_mix', gameId: 'hybridization', mode: 'blender', subCategory: 'blend_sp3', grade: 10, chapterId: 'k10_cd1', isElectiveTopic: true,
    title: 'Máy xay sp³: C số (1) – nhóm CH₃ trong CH₃–C(=O)–C≡N',
    formula: 'CH₃–C(=O)–C≡N', targetAtom: 'C số (1) – nhóm CH₃', config: 'C: 2s² 2p²',
    prompt: 'Nguyên tử C số (1) – nhóm CH₃ trong CH₃–C(=O)–C≡N (cấu hình e hóa trị C: 2s² 2p²) ở trạng thái lai hóa nào? Cho các AO vào máy rồi bấm Xay!',
    reqS: 1, reqP: 3, targetHyb: 'sp³', targetAngle: '109,5°', targetGeom: 'Tứ diện',
    stepByStepHint: [
      'Xét riêng nguyên tử C trong nhóm –CH₃: chỉ có toàn liên kết đơn (3 C–H và 1 C–C).',
      'Tổng 4 liên kết σ + 0 cặp e tự do → 1 AO s + 3 AO p = sp³.'
    ],
    coreExplanation: 'Mọi nguyên tử C no (chỉ tạo 4 liên kết đơn, không có nối đôi/ba) trong hợp chất hữu cơ đều ở trạng thái lai hóa sp³.'
  },
  {
    id: 'hyb_blend_ch3oh', gameId: 'hybridization', mode: 'blender', subCategory: 'blend_sp3', grade: 10, chapterId: 'k10_cd1', isElectiveTopic: true,
    title: 'Máy xay sp³: O trong Methanol (CH₃–O–H)',
    formula: 'CH₃OH', targetAtom: 'O', config: 'O: 2s² 2p⁴',
    prompt: 'Nguyên tử O trong phân tử methanol CH₃–O–H (O: 2s² 2p⁴) ở trạng thái lai hóa nào? Cho các AO vào máy rồi bấm Xay!',
    reqS: 1, reqP: 3, targetHyb: 'sp³', targetAngle: '~105°', targetGeom: 'Chữ V (Góc)',
    stepByStepHint: [
      'Nguyên tử O nối đơn với C (1 σ), nối đơn với H (1 σ) và còn 2 cặp e tự do.',
      'Tổng SN = 2 + 2 = 4 → cho 1 AO s + 3 AO p vào máy tạo 4 AO lai hóa sp³.'
    ],
    coreExplanation: 'Tương tự nước H₂O, nguyên tử O trong nhóm –OH của mọi alcohol đều có 2 liên kết σ và 2 cặp e tự do nên lai hóa sp³.'
  },

  // ==================== DẠNG 4: VSEPR & GÓC LIÊN KẾT (8 bài) ====================
  // --- 4A. Dạng thẳng & Tam giác phẳng (sp, sp²) (4 bài) ---
  {
    id: 'hyb_10_co2', gameId: 'hybridization', mode: 'vsepr', subCategory: 'vsepr_sp_sp2', grade: 10, chapterId: 'k10_cd1', isElectiveTopic: true,
    title: 'VSEPR: CO₂ (sp · 180°)',
    formula: 'CO₂', hyb: 'sp', geom: 'Thẳng (180°)', bonds: '2 σ, 2 π', angle: '180°',
    stepByStepHint: [
      'C nối 2 nguyên tử O và không còn e tự do → 2 vùng e → lai hóa sp.',
      'Hai nối đôi C=O tương ứng 2 σ và 2 π.'
    ],
    coreExplanation: 'Nguyên tử C trung tâm lai hóa sp nên O=C=O thẳng hàng (180°); hai momen lưỡng cực C→O ngược chiều triệt tiêu nhau làm CO₂ không phân cực.'
  },
  {
    id: 'hyb_10_c2h2', gameId: 'hybridization', mode: 'vsepr', subCategory: 'vsepr_sp_sp2', grade: 10, chapterId: 'k10_cd1', isElectiveTopic: true,
    title: 'VSEPR: C₂H₂ (sp · 180°)',
    formula: 'C₂H₂', hyb: 'sp', geom: 'Thẳng (180°)', bonds: '3 σ, 2 π', angle: '180°',
    stepByStepHint: [
      'Mỗi C chỉ nối 2 nguyên tử (1 H, 1 C) → 2 vùng e → lai hóa sp.',
      'Nối ba C≡C gồm 1 σ + 2 π, cộng 2 C–H → tổng 3 σ, 2 π.'
    ],
    coreExplanation: 'Lai hóa sp tạo 2 AO thẳng hàng góc 180°. Hai cặp AO p thuần khiết vuông góc nhau xen phủ bên tạo 2 liên kết π.'
  },
  {
    id: 'hyb_10_c2h4', gameId: 'hybridization', mode: 'vsepr', subCategory: 'vsepr_sp_sp2', grade: 10, chapterId: 'k10_cd1', isElectiveTopic: true,
    title: 'VSEPR: C₂H₄ (sp² · 120°)',
    formula: 'C₂H₄', hyb: 'sp²', geom: 'Phẳng tam giác (120°)', bonds: '5 σ, 1 π', angle: '120°',
    stepByStepHint: [
      'Mỗi C nối 3 nguyên tử (2 H, 1 C) → 3 vùng e → lai hóa sp².',
      'Nối đôi C=C gồm 1 σ + 1 π, thêm 4 liên kết đơn C–H → tổng 5 σ, 1 π.'
    ],
    coreExplanation: 'Mỗi C dùng 3 AO sp² tạo khung σ đồng phẳng (120°); 2 AO p không lai hóa song song nhau xen phủ bên tạo liên kết π kém bền.'
  },
  {
    id: 'hyb_10_hcho_vsepr', gameId: 'hybridization', mode: 'vsepr', subCategory: 'vsepr_sp_sp2', grade: 10, chapterId: 'k10_cd1', isElectiveTopic: true,
    title: 'VSEPR: HCHO (sp² · 120°)',
    formula: 'HCHO', hyb: 'sp²', geom: 'Phẳng tam giác (120°)', bonds: '3 σ, 1 π', angle: '120°',
    stepByStepHint: [
      'C nối 2 H và 1 O (0 cặp e tự do) → 3 vùng e → lai hóa sp² (tam giác phẳng ~120°).',
      '2 đơn C–H + 1 đôi C=O ⇒ 3 σ, 1 π.'
    ],
    coreExplanation: 'Phân tử HCHO có 4 nguyên tử cùng nằm trên một mặt phẳng với nguyên tử C lai hóa sp² ở tâm và góc liên kết xấp xỉ 120°.'
  },

  // --- 4B. Dạng Tứ diện, Chóp tam giác & Chữ V (sp³) (4 bài) ---
  {
    id: 'hyb_10_ch4', gameId: 'hybridization', mode: 'vsepr', subCategory: 'vsepr_sp3', grade: 10, chapterId: 'k10_cd1', isElectiveTopic: true,
    title: 'VSEPR: CH₄ (sp³ · 109,5°)',
    formula: 'CH₄', hyb: 'sp³', geom: 'Tứ diện đều (109,5°)', bonds: '4 σ, 0 π', angle: '109,5°',
    stepByStepHint: [
      'C có 4 cặp e liên kết, 0 cặp tự do → tổng 4 vùng e → lai hóa sp³.',
      '4 liên kết đơn C–H tương ứng 4 σ, 0 π.'
    ],
    coreExplanation: '4 AO lai hóa sp³ của C hướng về 4 đỉnh tứ diện đều để lực đẩy giữa các cặp electron liên kết là nhỏ nhất (góc 109,5°).'
  },
  {
    id: 'hyb_10_nh3', gameId: 'hybridization', mode: 'vsepr', subCategory: 'vsepr_sp3', grade: 10, chapterId: 'k10_cd1', isElectiveTopic: true,
    title: 'VSEPR: NH₃ (sp³ · 107°)',
    formula: 'NH₃', hyb: 'sp³', geom: 'Chóp tam giác (107°)', bonds: '3 σ, 0 π', angle: '107°',
    stepByStepHint: [
      'N có 3 liên kết σ + 1 cặp e tự do = 4 vùng e → lai hóa sp³.',
      'Cặp e tự do ép góc liên kết từ 109,5° xuống 107°.'
    ],
    coreExplanation: 'Cặp electron chưa liên kết trên N chỉ chịu lực hút của 1 hạt nhân nên chiếm khoảng không gian lớn hơn, đẩy mạnh 3 cặp e liên kết N–H lại gần nhau.'
  },
  {
    id: 'hyb_10_h2o', gameId: 'hybridization', mode: 'vsepr', subCategory: 'vsepr_sp3', grade: 10, chapterId: 'k10_cd1', isElectiveTopic: true,
    title: 'VSEPR: H₂O (sp³ · 104,5°)',
    formula: 'H₂O', hyb: 'sp³', geom: 'Chữ V / Góc (104,5°)', bonds: '2 σ, 0 π', angle: '104,5°',
    stepByStepHint: [
      'O có 2 liên kết σ + 2 cặp e tự do = 4 vùng e → lai hóa sp³.',
      'Hai cặp e tự do ép góc giảm sâu còn 104,5°.'
    ],
    coreExplanation: 'Lực đẩy giữa 2 cặp electron tự do > cặp tự do – liên kết > cặp liên kết – liên kết, làm phân tử H₂O có dạng chữ V (góc 104,5°) và phân cực mạnh.'
  },
  {
    id: 'hyb_10_nh4_vsepr', gameId: 'hybridization', mode: 'vsepr', subCategory: 'vsepr_sp3', grade: 10, chapterId: 'k10_cd1', isElectiveTopic: true,
    title: 'VSEPR: NH₄⁺ (sp³ · 109,5°)',
    formula: 'NH₄⁺', hyb: 'sp³', geom: 'Tứ diện đều (109,5°)', bonds: '4 σ, 0 π', angle: '109,5°',
    stepByStepHint: [
      'Sau khi cặp e tự do của NH₃ tạo liên kết cho–nhận với H⁺, N có 4 liên kết σ tương đương và 0 cặp e tự do.',
      'Do đó ion NH₄⁺ có lai hóa sp³ và dạng tứ diện đều (góc mở rộng từ 107° lên 109,5°).'
    ],
    coreExplanation: 'Khác với NH₃ (chóp tam giác, 107°), ion NH₄⁺ không còn cặp electron tự do nên 4 liên kết N–H đẩy nhau hoàn toàn đối xứng thành tứ diện đều (109,5°).'
  },
  // Bingo (1 bộ lớp 10)
  {
    id: 'bng_10_1', gameId: 'bingo', grade: 10, chapterId: 'k10_c7', title: 'Bộ Bingo Hóa 10 (16 ô)',
    stepByStepHint: [
      'Liên kết nhanh các khái niệm: cấu tạo nguyên tử, quy tắc octet và dấu ΔᵣH°₂₉₈.',
      'Nhớ trạng thái và màu sắc đặc trưng của nhóm Halogen (F₂, Cl₂, Br₂, I₂).'
    ],
    coreExplanation: 'Củng cố toàn diện 4 trụ cột Hóa 10 (KNTT): Hạt cơ bản & AO, Liên kết hóa học, Biến thiên enthalpy (ΔᵣH°₂₉₈) và Đơn chất – hợp chất Halogen.',
    cards: [
      { c: 'Proton', q: 'Hạt mang điện tích dương (+1) trong hạt nhân.' }, { c: 'Neutron', q: 'Hạt không mang điện trong hạt nhân.' },
      { c: 'Electron', q: 'Hạt mang điện âm (-1) chuyển động ở vỏ nguyên tử.' }, { c: 'Orbital s', q: 'AO có dạng hình cầu đối xứng.' },
      { c: 'Orbital p', q: 'AO có dạng hình số 8 nổi.' }, { c: 'Octet', q: 'Xu hướng đạt 8e lớp ngoài cùng bền vững.' },
      { c: 'Liên kết ion', q: 'Tạo bởi lực hút tĩnh điện giữa các ion trái dấu.' }, { c: 'Cho–nhận →', q: 'Cặp e dùng chung chỉ do 1 nguyên tử đóng góp.' },
      { c: 'Hydrogen', q: 'Liên kết yếu làm nước có nhiệt độ sôi cao bất thường.' }, { c: 'F₂', q: 'Halogen có độ âm điện lớn nhất, tính oxi hóa mạnh nhất.' },
      { c: 'Cl₂', q: 'Khí màu vàng lục dùng khử trùng nước.' }, { c: 'Br₂', q: 'Halogen ở thể lỏng, màu nâu đỏ.' },
      { c: 'I₂', q: 'Chất rắn tím đen, dễ thăng hoa, làm xanh hồ tinh bột.' }, { c: 'HF', q: 'Dung dịch ăn mòn được thủy tinh (SiO₂).' },
      { c: 'ΔᵣH°₂₉₈ < 0', q: 'Dấu hiệu của phản ứng tỏa nhiệt.' }, { c: 'ΔᵣH°₂₉₈ > 0', q: 'Dấu hiệu của phản ứng thu nhiệt.' },
    ],
  },
  // Drill (25 câu tốc độ & Đúng/Sai — Phủ kín 7 chương, đậm Năng lượng & Tốc độ)
  {
    id: 'drl_10_1', gameId: 'drill', grade: 10, chapterId: 'k10_c4', title: 'Số oxi hóa Mn trong KMnO₄',
    topic: 'Số oxi hóa',
    q: 'Số oxi hóa của nguyên tố Mn trong hợp chất KMnO₄ là bao nhiêu?',
    options: ['+2', '+4', '+6', '+7'], ans: 3,
    stepByStepHint: [
      'Đặt số oxi hóa K = +1, O = -2, Mn = x.',
      'Giải phương trình (+1) + x + 4(-2) = 0 ⇒ x = +7.'
    ],
    coreExplanation: 'Tổng số oxi hóa của các nguyên tử trong phân tử trung hòa bằng 0. Mn đạt mức +7 cao nhất nên KMnO₄ chỉ có tính oxi hóa mạnh.'
  },
  {
    id: 'drl_10_2', gameId: 'drill', grade: 10, chapterId: 'k10_c4', title: 'Số oxi hóa Cr trong K₂Cr₂O₇',
    topic: 'Số oxi hóa',
    q: 'Số oxi hóa của nguyên tố Cr trong hợp chất K₂Cr₂O₇ là bao nhiêu?',
    options: ['+3', '+5', '+6', '+7'], ans: 2,
    stepByStepHint: [
      'Đặt K = +1, O = -2, Cr = x.',
      'Giải 2(+1) + 2x + 7(-2) = 0 ⇒ 2x = +12 ⇒ x = +6.'
    ],
    coreExplanation: 'Trong môi trường acid, Cr⁺⁶ trong K₂Cr₂O₇ là chất oxi hóa mạnh, dễ bị khử xuống Cr³⁺ (màu xanh lục).'
  },
  {
    id: 'drl_10_3', gameId: 'drill', grade: 10, chapterId: 'k10_c4', title: 'Bẫy số oxi hóa trong NH₄NO₃',
    topic: 'Số oxi hóa (Hay nhầm!)',
    q: 'Số oxi hóa của hai nguyên tử N trong muối NH₄NO₃ lần lượt là bao nhiêu?',
    options: ['-3 và +5', '+1 và +1', '-3 và +3', '+3 và +5'], ans: 0,
    stepByStepHint: [
      'Tách muối thành 2 ion riêng biệt: NH₄⁺ và NO₃⁻.',
      'Trong NH₄⁺: x + 4(+1) = +1 ⇒ x = -3; trong NO₃⁻: y + 3(-2) = -1 ⇒ y = +5.'
    ],
    coreExplanation: 'Hai nguyên tử N nằm ở hai ion có môi trường liên kết khác hẳn nhau (N–H vs N–O) nên phải tính riêng từng ion, không lấy giá trị trung bình +1.'
  },
  {
    id: 'drl_10_4', gameId: 'drill', grade: 10, chapterId: 'k10_c7', title: 'Cl₂ + NaOH (Tự oxi hóa – khử)',
    topic: 'Halogen & Oxi hóa – khử',
    q: 'Trong phản ứng Cl₂ + 2NaOH → NaCl + NaClO + H₂O, khí Cl₂ đóng vai trò gì?',
    options: ['Chỉ là chất oxi hóa', 'Chỉ là chất khử', 'Vừa là chất oxi hóa, vừa là chất khử', 'Chất tạo môi trường'], ans: 2,
    stepByStepHint: [
      'Xác định số oxi hóa Cl trước (0) và sau (-1 trong NaCl, +1 trong NaClO).',
      'Số oxi hóa vừa tăng vừa giảm ⇒ Cl₂ vừa là chất khử vừa là chất oxi hóa.'
    ],
    coreExplanation: 'Đơn chất Cl₂ có số oxi hóa trung gian (0), trong môi trường kiềm bị phân li tạo nước Javel (NaCl + NaClO) có tính tẩy màu sát khuẩn.'
  },
  {
    id: 'drl_10_5', gameId: 'drill', grade: 10, chapterId: 'k10_c1', title: 'Nguyên tử khối trung bình của Cl',
    topic: 'Ch. 1: Đồng vị',
    q: 'Chlorine có hai đồng vị bền: ³⁵Cl (chiếm 75%) và ³⁷Cl (chiếm 25%). Nguyên tử khối trung bình của Cl là:',
    options: ['35,5', '36,0', '35,25', '36,5'], ans: 0,
    stepByStepHint: [
      'Áp dụng công thức Ā = (35×75 + 37×25) / 100.',
      'Tính nhanh: 35 + 2×0,25 = 35,5.'
    ],
    coreExplanation: 'Nguyên tử khối trung bình là trung bình cộng có trọng số theo phần trăm số nguyên tử của các đồng vị bền trong tự nhiên.'
  },
  {
    id: 'drl_10_6', gameId: 'drill', grade: 10, chapterId: 'k10_c1', title: 'Cấu hình electron của ion Fe²⁺',
    topic: 'Ch. 1: Cấu hình e ion',
    q: 'Fe có Z = 26 ([Ar] 3d⁶ 4s²). Cấu hình electron của ion Fe²⁺ là gì?',
    options: ['[Ar] 3d⁶', '[Ar] 3d⁴ 4s²', '[Ar] 3d⁵ 4s¹', '[Ar] 3d⁵'], ans: 0,
    stepByStepHint: [
      'Khi tạo cation, nguyên tử luôn nhường electron từ lớp ngoài cùng (n lớn nhất) trước.',
      'Fe nhường 2e ở phân lớp 4s² trước → Fe²⁺ còn [Ar] 3d⁶.'
    ],
    coreExplanation: 'Lớp ngoài cùng của Fe là lớp 4 (4s²) nằm xa hạt nhân hơn lớp 3d nên khi bị oxi hóa, electron ở 4s tách ra trước tiên.'
  },
  {
    id: 'drl_10_7', gameId: 'drill', grade: 10, chapterId: 'k10_c1', title: 'Xác định vị trí nguyên tố trong BTH',
    topic: 'Ch. 2: Bảng tuần hoàn',
    q: 'Nguyên tố X có cấu hình electron 1s² 2s² 2p⁶ 3s² 3p⁴ (Z = 16). Vị trí của X trong bảng tuần hoàn là:',
    options: ['Chu kì 3, nhóm VIA', 'Chu kì 3, nhóm IVA', 'Chu kì 4, nhóm VIA', 'Chu kì 3, nhóm VIB'], ans: 0,
    stepByStepHint: [
      'Số lớp electron = 3 ⇒ Chu kì 3.',
      'Nguyên tố họ p có 2 + 4 = 6e lớp ngoài cùng ⇒ Nhóm VIA.'
    ],
    coreExplanation: 'Với nguyên tố nhóm A (họ s, p), số thứ tự chu kì bằng số lớp electron và số thứ tự nhóm A bằng đúng số electron lớp ngoài cùng.'
  },
  {
    id: 'drl_10_8', gameId: 'drill', grade: 10, chapterId: 'k10_c3', title: 'Phân loại liên kết theo hiệu độ âm điện',
    topic: 'Ch. 3: Liên kết hóa học',
    q: 'Cho độ âm điện: Na = 0,93; H = 2,20; Cl = 3,16. Hợp chất nào sau đây có liên kết ION?',
    options: ['NaCl (Δχ = 2,23 ≥ 1,7)', 'HCl (Δχ = 0,96)', 'Cl₂ (Δχ = 0)', 'H₂ (Δχ = 0)'], ans: 0,
    stepByStepHint: [
      'Tính hiệu độ âm điện Δχ = |χ_A - χ_B|.',
      'Quy ước KNTT: Δχ ≥ 1,7 là liên kết ion; 0,4 ≤ Δχ < 1,7 là CHT có cực; < 0,4 là CHT không cực.'
    ],
    coreExplanation: 'Chênh lệch độ âm điện quá lớn (Δχ = 2,23) khiến Na nhường hẳn 1e cho Cl tạo ion Na⁺ và Cl⁻ hút nhau bằng lực tĩnh điện mạnh.'
  },
  {
    id: 'drl_10_9', gameId: 'drill', grade: 10, chapterId: 'k10_c3', title: 'Ảnh hưởng của liên kết Hydrogen',
    topic: 'Ch. 3: Liên kết Hydrogen',
    q: 'Vì sao H₂O (M = 18) có nhiệt độ sôi (100 °C) cao vượt trội so với H₂S (M = 34, sôi ở -60 °C)?',
    options: ['Do giữa các phân tử H₂O tạo được liên kết hydrogen bền vững', 'Do H₂O có khối lượng phân tử lớn hơn H₂S', 'Do H₂O có liên kết ion', 'Do tương tác van der Waals của H₂O mạnh hơn H₂S'], ans: 0,
    stepByStepHint: [
      'Nguyên tử O có độ âm điện rất lớn và kích thước nhỏ nên H trong O–H tích điện dương lớn.',
      'Điều này tạo mạng lưới liên kết hydrogen liên phân tử (…O–H…O–H…) cần nhiều nhiệt để phá vỡ.'
    ],
    coreExplanation: 'Liên kết hydrogen hình thành giữa H linh động (gắn với F, O, N) và cặp e tự do của F, O, N phân tử khác làm tăng mạnh nhiệt độ sôi và độ tan trong nước.'
  },
  {
    id: 'drl_10_10', gameId: 'drill', grade: 10, chapterId: 'k10_c4', title: 'Bẫy số oxi hóa của O trong H₂O₂',
    topic: 'Ch. 4: Số oxi hóa',
    q: 'Số oxi hóa của nguyên tố oxygen trong hydrogen peroxide (H₂O₂) là bao nhiêu?',
    options: ['-1', '-2', '0', '+2'], ans: 0,
    stepByStepHint: [
      'H₂O₂ là hợp chất peroxide (cấu tạo H–O–O–H) — trường hợp ngoại lệ của O.',
      'Đặt H = +1, O = x ⇒ 2(+1) + 2x = 0 ⇒ x = -1.'
    ],
    coreExplanation: 'Do có liên kết O–O không phân cực giữa 2 nguyên tử O nên số oxi hóa của O trong H₂O₂ là -1 (trung gian giữa -2 và 0), khiến H₂O₂ vừa có tính oxi hóa vừa có tính khử.'
  },
  {
    id: 'drl_10_11', gameId: 'drill', grade: 10, chapterId: 'k10_c5', title: 'Dấu ΔᵣH°₂₉₈: Phản ứng tỏa nhiệt / thu nhiệt',
    topic: 'Ch. 5: Năng lượng hóa học',
    q: 'Phản ứng đốt cháy cồn có ΔᵣH°₂₉₈ = -1367 kJ. Phát biểu nào sau đây ĐÚNG?',
    options: ['Phản ứng tỏa nhiệt, năng lượng chất đầu cao hơn sản phẩm', 'Phản ứng thu nhiệt, năng lượng chất đầu cao hơn sản phẩm', 'Phản ứng tỏa nhiệt, năng lượng sản phẩm cao hơn chất đầu', 'Phản ứng không trao đổi nhiệt'], ans: 0,
    stepByStepHint: [
      'ΔᵣH°₂₉₈ < 0 ⇒ Phản ứng tỏa nhiệt (giải phóng nhiệt ra môi trường).',
      'Vì ΔᵣH = H(sản phẩm) - H(chất đầu) < 0 ⇒ H(chất đầu) > H(sản phẩm).'
    ],
    coreExplanation: 'Trong phản ứng tỏa nhiệt (ΔᵣH°₂₉₈ < 0), hệ chuyển từ trạng thái năng lượng cao xuống trạng thái bền vững hơn có năng lượng thấp hơn và tỏa phần chênh lệch ra môi trường.'
  },
  {
    id: 'drl_10_12', gameId: 'drill', grade: 10, chapterId: 'k10_c5', title: 'Enthalpy tạo thành chuẩn của đơn chất bền',
    topic: 'Ch. 5: Năng lượng hóa học',
    q: 'Giá trị enthalpy tạo thành chuẩn (ΔfH°₂₉₈) của đơn chất ở trạng thái bền nhất như O₂(g), N₂(g), C(graphite) bằng bao nhiêu?',
    options: ['0 kJ/mol', '-100 kJ/mol', '+100 kJ/mol', 'Bằng năng lượng liên kết E_b'], ans: 0,
    stepByStepHint: [
      'Nhớ quy ước chuẩn nhiệt động lực học quốc tế trong SGK Hóa 10 KNTT.',
      'ΔfH°₂₉₈ của mọi đơn chất ở dạng bền nhất tại 298 K, 1 bar đều quy ước bằng 0.'
    ],
    coreExplanation: 'Enthalpy tạo thành chuẩn đo nhiệt phản ứng tạo 1 mol chất từ các đơn chất bền nhất; do đó với chính đơn chất bền thì không có biến đổi nên ΔfH°₂₉₈ = 0.'
  },
  {
    id: 'drl_10_13', gameId: 'drill', grade: 10, chapterId: 'k10_c5', title: 'Tính ΔᵣH°₂₉₈ theo ΔfH°: Nung đá vôi',
    topic: 'Ch. 5: Tính ΔᵣH° theo ΔfH°',
    q: 'Cho ΔfH°₂₉₈ (kJ/mol): CaCO₃(s) = -1207; CaO(s) = -635; CO₂(g) = -393,5. Tính ΔᵣH°₂₉₈ của phản ứng CaCO₃(s) → CaO(s) + CO₂(g):',
    options: ['+178,5 kJ (thu nhiệt)', '-178,5 kJ (tỏa nhiệt)', '+2235,5 kJ (thu nhiệt)', '-2235,5 kJ (tỏa nhiệt)'], ans: 0,
    stepByStepHint: [
      'Công thức: ΔᵣH° = ΣΔfH°(sản phẩm) - ΣΔfH°(chất đầu).',
      'Thay số: [(-635) + (-393,5)] - (-1207) = -1028,5 + 1207 = +178,5 kJ.'
    ],
    coreExplanation: 'Luôn lấy TỔNG sản phẩm TRỪ chất đầu khi tính theo nhiệt tạo thành ΔfH°. Kết quả dương (+178,5 kJ) chứng tỏ nung đá vôi cần cung cấp nhiệt liên tục.'
  },
  {
    id: 'drl_10_14', gameId: 'drill', grade: 10, chapterId: 'k10_c5', title: 'Tính ΔᵣH°₂₉₈ theo ΔfH°: Đốt cháy CH₄',
    topic: 'Ch. 5: Tính ΔᵣH° theo ΔfH°',
    q: 'Cho ΔfH°₂₉₈ (kJ/mol): CH₄(g) = -74,6; CO₂(g) = -393,5; H₂O(l) = -285,8. Tính ΔᵣH°₂₉₈ của phản ứng CH₄(g) + 2O₂(g) → CO₂(g) + 2H₂O(l):',
    options: ['-890,5 kJ', '+890,5 kJ', '-604,7 kJ', '-965,1 kJ'], ans: 0,
    stepByStepHint: [
      'Nhớ ΔfH°₂₉₈ của O₂(g) = 0 và phải nhân hệ số 2 cho H₂O(l).',
      'ΔᵣH° = [-393,5 + 2×(-285,8)] - (-74,6) = -965,1 + 74,6 = -890,5 kJ.'
    ],
    coreExplanation: 'Đốt cháy 1 mol khí methane tỏa ra 890,5 kJ nhiệt lượng nên CH₄ là nhiên liệu sạch có năng suất tỏa nhiệt cao.'
  },
  {
    id: 'drl_10_15', gameId: 'drill', grade: 10, chapterId: 'k10_c5', title: 'Tính ΔᵣH°₂₉₈ theo E_b: H₂ + Cl₂ → 2HCl',
    topic: 'Ch. 5: Tính ΔᵣH° theo E_b',
    q: 'Cho năng lượng liên kết E_b (kJ/mol): H–H = 436; Cl–Cl = 243; H–Cl = 432. Tính ΔᵣH°₂₉₈ của phản ứng H₂(g) + Cl₂(g) → 2HCl(g):',
    options: ['-185 kJ', '+185 kJ', '+247 kJ', '-247 kJ'], ans: 0,
    stepByStepHint: [
      'Công thức theo năng lượng liên kết: ΔᵣH° = ΣE_b(chất đầu) - ΣE_b(sản phẩm).',
      'Thay số: (436 + 243) - 2×432 = 679 - 864 = -185 kJ.'
    ],
    coreExplanation: 'Ngược chiều với ΔfH°, khi tính theo E_b phải lấy TỔNG năng lượng phá vỡ (chất đầu) TRỪ năng lượng tỏa ra khi hình thành liên kết mới (sản phẩm).'
  },
  {
    id: 'drl_10_16', gameId: 'drill', grade: 10, chapterId: 'k10_c5', title: 'Tính ΔᵣH°₂₉₈ theo E_b: Tổng hợp NH₃',
    topic: 'Ch. 5: Tính ΔᵣH° theo E_b',
    q: 'Cho E_b (kJ/mol): N≡N = 945; H–H = 436; N–H = 391. Tính ΔᵣH°₂₉₈ của phản ứng N₂(g) + 3H₂(g) → 2NH₃(g):',
    options: ['-93 kJ', '+93 kJ', '-1080 kJ', '+990 kJ'], ans: 0,
    stepByStepHint: [
      'Chất đầu gồm 1 liên kết N≡N và 3 liên kết H–H: 945 + 3×436 = 2253 kJ.',
      '2 phân tử NH₃ chứa 2×3 = 6 liên kết N–H: 6×391 = 2346 kJ ⇒ ΔᵣH° = 2253 - 2346 = -93 kJ.'
    ],
    coreExplanation: 'Cẩn thận đếm đúng tổng số liên kết trong mỗi phân tử (1 phân tử NH₃ có 3 liên kết N–H nên 2 NH₃ có 6 liên kết N–H).'
  },
  {
    id: 'drl_10_17', gameId: 'drill', grade: 10, chapterId: 'k10_c5', title: 'Tính ΔᵣH°₂₉₈ theo E_b: 2H₂ + O₂ → 2H₂O(g)',
    topic: 'Ch. 5: Tính ΔᵣH° theo E_b',
    q: 'Cho E_b (kJ/mol): H–H = 436; O=O = 498; O–H = 464. Tính ΔᵣH°₂₉₈ của phản ứng 2H₂(g) + O₂(g) → 2H₂O(g):',
    options: ['-486 kJ', '+486 kJ', '-243 kJ', '+6 kJ'], ans: 0,
    stepByStepHint: [
      'Tổng E_b(chất đầu) = 2×436 + 498 = 1370 kJ.',
      '2 H₂O có 4 liên kết O–H ⇒ ΣE_b(sản phẩm) = 4×464 = 1856 kJ ⇒ ΔᵣH° = 1370 - 1856 = -486 kJ.'
    ],
    coreExplanation: 'Liên kết O–H trong H₂O rất bền khiến phản ứng tạo nước tỏa nhiệt cực lớn (-486 kJ), được dùng làm nhiên liệu tên lửa.'
  },
  {
    id: 'drl_10_18', gameId: 'drill', grade: 10, chapterId: 'k10_c5', title: 'Đúng/Sai: Biến thiên Enthalpy',
    topic: 'Đúng / Sai — Năng lượng hóa học',
    q: 'Nhận định: "Nếu phản ứng thuận có ΔᵣH°₂₉₈ = -92 kJ thì phản ứng nghịch có ΔᵣH°₂₉₈ = +92 kJ; và phản ứng tỏa nhiệt thường xảy ra thuận lợi hơn thu nhiệt."',
    options: ['Đúng', 'Sai — Phản ứng nghịch cũng có ΔᵣH°₂₉₈ = -92 kJ', 'Sai — Phản ứng thu nhiệt luôn tự xảy ra ở nhiệt độ thường', 'Sai — Đảo chiều phản ứng làm ΔᵣH° bằng 0'], ans: 0,
    stepByStepHint: [
      'Đảo chiều phương trình nhiệt hóa học thì đổi dấu ΔᵣH°₂₉₈.',
      'Hệ có xu hướng tự diễn biến về trạng thái năng lượng thấp hơn (tỏa nhiệt).'
    ],
    coreExplanation: 'Enthalpy là hàm trạng thái nên đảo chiều phản ứng chỉ đảo dấu giá trị ΔᵣH°; phản ứng tỏa nhiệt giải phóng năng lượng nên thường thuận lợi về mặt năng lượng.'
  },
  {
    id: 'drl_10_19', gameId: 'drill', grade: 10, chapterId: 'k10_c6', title: 'Định luật tác dụng khối lượng',
    topic: 'Ch. 6: Tốc độ phản ứng',
    q: 'Xét phản ứng đơn giản: 2NO(g) + O₂(g) → 2NO₂(g) có biểu thức tốc độ v = k·C(NO)²·C(O₂). Nếu tăng nồng độ NO lên 2 lần và giữ nguyên O₂ thì tốc độ phản ứng tăng bao nhiêu lần?',
    options: ['4 lần', '2 lần', '8 lần', 'Không đổi'], ans: 0,
    stepByStepHint: [
      'Thay C\'(NO) = 2·C(NO) vào biểu thức v = k·C(NO)²·C(O₂).',
      'v\' / v = 2² × 1 = 4 lần.'
    ],
    coreExplanation: 'Theo định luật tác dụng khối lượng cho phản ứng sơ cấp, tốc độ tỉ lệ thuận với tích nồng độ các chất tham gia với số mũ bằng hệ số tỉ lượng.'
  },
  {
    id: 'drl_10_20', gameId: 'drill', grade: 10, chapterId: 'k10_c6', title: 'Quy tắc Van\'t Hoff (γ = 2, ΔT = 30 °C)',
    topic: 'Ch. 6: Hệ số Van\'t Hoff γ',
    q: 'Một phản ứng có hệ số nhiệt độ Van\'t Hoff γ = 2. Khi tăng nhiệt độ từ 20 °C lên 50 °C, tốc độ phản ứng tăng lên bao nhiêu lần?',
    options: ['8 lần', '6 lần', '4 lần', '16 lần'], ans: 0,
    stepByStepHint: [
      'Áp dụng công thức Van\'t Hoff: v₂ / v₁ = γ^((T₂ - T₁) / 10).',
      'Thay số: v₂ / v₁ = 2^((50 - 20)/10) = 2³ = 8 lần.'
    ],
    coreExplanation: 'Tăng nhiệt độ làm tăng động năng phân tử và số va chạm hiệu quả; với γ = 2, cứ tăng thêm 10 °C tốc độ phản ứng tăng gấp đôi theo cấp số nhân.'
  },
  {
    id: 'drl_10_21', gameId: 'drill', grade: 10, chapterId: 'k10_c6', title: 'Quy tắc Van\'t Hoff (γ = 3, ΔT = 20 °C)',
    topic: 'Ch. 6: Hệ số Van\'t Hoff γ',
    q: 'Một phản ứng có hệ số nhiệt độ Van\'t Hoff γ = 3. Để tốc độ phản ứng tăng lên 9 lần, cần tăng nhiệt độ thêm bao nhiêu độ C?',
    options: ['Tăng thêm 20 °C', 'Tăng thêm 30 °C', 'Tăng thêm 10 °C', 'Tăng thêm 90 °C'], ans: 0,
    stepByStepHint: [
      'Ta có 3^(ΔT/10) = 9 = 3².',
      'Suy ra ΔT / 10 = 2 ⇒ ΔT = 20 °C.'
    ],
    coreExplanation: 'Mối quan hệ giữa tốc độ và nhiệt độ theo quy tắc Van\'t Hoff là hàm mũ (γ^(ΔT/10)), không phải tỉ lệ tuyến tính.'
  },
  {
    id: 'drl_10_22', gameId: 'drill', grade: 10, chapterId: 'k10_c6', title: 'Tính tốc độ trung bình của phản ứng',
    topic: 'Ch. 6: Tốc độ trung bình',
    q: 'Cho phản ứng A → 2B. Sau 30 giây, nồng độ chất A giảm từ 0,8 M xuống còn 0,2 M. Tốc độ trung bình của phản ứng theo chất A trong khoảng thời gian này là:',
    options: ['0,02 M/s', '0,06 M/s', '0,20 M/s', '0,01 M/s'], ans: 0,
    stepByStepHint: [
      'Công thức tốc độ trung bình theo chất đầu A: v̄ = -ΔC_A / Δt.',
      'Thay số: v̄ = -(0,2 - 0,8) / 30 = 0,6 / 30 = 0,02 M/s.'
    ],
    coreExplanation: 'Tốc độ trung bình luôn mang giá trị dương, đo độ biến thiên nồng độ chất phản ứng (hoặc sản phẩm) chia cho hệ số tỉ lượng trong một đơn vị thời gian.'
  },
  {
    id: 'drl_10_23', gameId: 'drill', grade: 10, chapterId: 'k10_c6', title: 'Các yếu tố ảnh hưởng đến tốc độ phản ứng',
    topic: 'Ch. 6: Tốc độ phản ứng',
    q: 'Khi chẻ nhỏ củi trước khi đốt hoặc đập nhỏ đá vôi trước khi nung, ta đã vận dụng yếu tố nào để làm tăng tốc độ phản ứng?',
    options: ['Tăng diện tích bề mặt tiếp xúc', 'Tăng áp suất', 'Thêm chất xúc tác', 'Giảm nhiệt độ'], ans: 0,
    stepByStepHint: [
      'Phản ứng dị thể giữa chất rắn và khí/lỏng chỉ xảy ra trên bề mặt chất rắn.',
      'Chia nhỏ chất rắn làm tăng tổng diện tích tiếp xúc giữa các chất phản ứng.'
    ],
    coreExplanation: 'Diện tích bề mặt tiếp xúc càng lớn thì số va chạm hiệu quả giữa các hạt chất phản ứng trong một đơn vị thời gian càng nhiều, giúp phản ứng nhanh hơn.'
  },
  {
    id: 'drl_10_24', gameId: 'drill', grade: 10, chapterId: 'k10_c6', title: 'Đúng/Sai: Vai trò của chất xúc tác',
    topic: 'Đúng / Sai — Tốc độ phản ứng',
    q: 'Nhận định: "Chất xúc tác làm tăng tốc độ phản ứng bằng cách hạ thấp năng lượng hoạt hóa và KHÔNG bị tiêu hao sau phản ứng." Nhận định này:',
    options: ['Đúng', 'Sai — Chất xúc tác bị tiêu thụ hoàn toàn thành sản phẩm', 'Sai — Chất xúc tác làm tăng năng lượng hoạt hóa', 'Sai — Xúc tác chỉ có tác dụng với chất khí'], ans: 0,
    stepByStepHint: [
      'Nhớ định nghĩa chất xúc tác trong SGK Hóa 10 KNTT.',
      'Xúc tác mở ra con đường phản ứng mới có năng lượng hoạt hóa thấp hơn và được hoàn nguyên sau phản ứng.'
    ],
    coreExplanation: 'Hạ năng lượng hoạt hóa giúp nhiều phân tử đạt đủ năng lượng va chạm hiệu quả hơn ở cùng nhiệt độ, làm tăng mạnh tốc độ phản ứng mà khối lượng xúc tác vẫn bảo toàn.'
  },
  {
    id: 'drl_10_25', gameId: 'drill', grade: 10, chapterId: 'k10_c7', title: 'Tính khử của dãy ion Halide & HF',
    topic: 'Ch. 7: Nhóm VIIA (Halogen)',
    q: 'Thứ tự TĂNG DẦN tính khử của các ion halide (F⁻, Cl⁻, Br⁻, I⁻) là dãy nào sau đây?',
    options: ['F⁻ < Cl⁻ < Br⁻ < I⁻', 'I⁻ < Br⁻ < Cl⁻ < F⁻', 'Cl⁻ < F⁻ < Br⁻ < I⁻', 'F⁻ < Br⁻ < Cl⁻ < I⁻'], ans: 0,
    stepByStepHint: [
      'Đơn chất có tính oxi hóa giảm dần (F₂ > Cl₂ > Br₂ > I₂).',
      'Suy ra tính khử của ion halide tương ứng tăng dần từ F⁻ đến I⁻.'
    ],
    coreExplanation: 'Bán kính ion tăng nhanh từ F⁻ đến I⁻ làm lực hút hạt nhân với electron lớp ngoài cùng giảm mạnh, khiến ion I⁻ rất dễ nhường electron (tính khử mạnh nhất).'
  },
  // Game 9: Vẽ Ô lượng tử (Tab A: 14 nguyên tố Z=6..29 gồm cả Cr, Cu) & Sắp xếp Quy luật BTH (Tab B: 8 bài)
  {
    id: 'orb_10_c', gameId: 'orbital', subTab: 'ao', grade: 10, chapterId: 'k10_c1', title: 'Ô lượng tử: Carbon (C · Z = 6)',
    symbol: 'C', name: 'Carbon', z: 6, configText: '1s² 2s² 2p²', outerE: 4, unpairedE: 2,
    stepByStepHint: [
      'Điền đủ 2e ghép đôi (↑↓) vào 1s và 2s (hết 4e).',
      'Còn 2e cuối điền vào 2 ô riêng biệt của phân lớp 2p (↑, ↑, trống) theo Quy tắc Hund.'
    ],
    coreExplanation: 'C (Z = 6) có cấu hình 1s² 2s² 2p²: 4 electron lớp ngoài cùng (lớp 2) và 2 electron độc thân ở phân lớp 2p, giải thích hóa trị và khả năng tạo liên kết cộng hóa trị của C.'
  },
  {
    id: 'orb_10_n', gameId: 'orbital', subTab: 'ao', grade: 10, chapterId: 'k10_c1', title: 'Ô lượng tử: Nitrogen (N · Z = 7)',
    symbol: 'N', name: 'Nitrogen', z: 7, configText: '1s² 2s² 2p³', outerE: 5, unpairedE: 3,
    stepByStepHint: [
      'Điền đầy 1s² (↑↓) và 2s² (↑↓), còn lại 3e cho phân lớp 2p.',
      'Theo Quy tắc Hund, đặt 3 mũi tên ↑ đơn lẻ vào cả 3 ô 2p để đạt số e độc thân tối đa.'
    ],
    coreExplanation: 'N (Z = 7) có phân lớp 2p³ bán bão hòa với 3 electron độc thân cùng chiều spin nên bền tương đối và tạo được 3 liên kết cộng hóa trị (như trong NH₃, N₂).'
  },
  {
    id: 'orb_10_o', gameId: 'orbital', subTab: 'ao', grade: 10, chapterId: 'k10_c1', title: 'Ô lượng tử: Oxygen (O · Z = 8)',
    symbol: 'O', name: 'Oxygen', z: 8, configText: '1s² 2s² 2p⁴', outerE: 6, unpairedE: 2,
    stepByStepHint: [
      'Điền đầy 1s² và 2s², còn 4e điền vào 3 ô của phân lớp 2p.',
      'Rải 3e độc thân (↑) vào 3 ô trước, sau đó ghép đôi e thứ 4 vào 1 ô → 1 ô ↑↓ và 2 ô ↑.'
    ],
    coreExplanation: 'O (Z = 8) có 6e lớp ngoài cùng (thiếu 2e để đạt octet) và 2e độc thân ở 2p nên thể hiện tính phi kim mạnh, độ âm điện lớn (3,44).'
  },
  {
    id: 'orb_10_f', gameId: 'orbital', subTab: 'ao', grade: 10, chapterId: 'k10_c1', title: 'Ô lượng tử: Fluorine (F · Z = 9)',
    symbol: 'F', name: 'Fluorine', z: 9, configText: '1s² 2s² 2p⁵', outerE: 7, unpairedE: 1,
    stepByStepHint: [
      'Điền đầy 1s² và 2s², còn 5e cho 3 ô của phân lớp 2p.',
      '2p⁵ gồm 2 ô ghép đôi (↑↓) và đúng 1 ô chứa electron độc thân (↑).'
    ],
    coreExplanation: 'F (Z = 9) thuộc nhóm VIIA (7e lớp ngoài cùng), chỉ còn 1e độc thân và bán kính nhỏ nên hút electron cực mạnh — phi kim mạnh nhất bảng tuần hoàn.'
  },
  {
    id: 'orb_10_ne', gameId: 'orbital', subTab: 'ao', grade: 10, chapterId: 'k10_c1', title: 'Ô lượng tử: Neon (Ne · Z = 10)',
    symbol: 'Ne', name: 'Neon (Khí hiếm)', z: 10, configText: '1s² 2s² 2p⁶', outerE: 8, unpairedE: 0,
    stepByStepHint: [
      'Điền đầy hoàn toàn 1s² (2e), 2s² (2e) và cả 3 ô 2p⁶ (6e).',
      'Tất cả electron đều đã ghép đôi → 8e lớp ngoài cùng, 0e độc thân.'
    ],
    coreExplanation: 'Ne (Z = 10) có lớp vỏ ngoài cùng bão hòa bền vững 2s² 2p⁶ (octet) và không có electron độc thân nên trơ về mặt hóa học (khí hiếm nhóm VIIIA).'
  },
  {
    id: 'orb_10_na', gameId: 'orbital', subTab: 'ao', grade: 10, chapterId: 'k10_c1', title: 'Ô lượng tử: Sodium (Na · Z = 11)',
    symbol: 'Na', name: 'Sodium', z: 11, configText: '1s² 2s² 2p⁶ 3s¹', outerE: 1, unpairedE: 1,
    stepByStepHint: [
      'Điền kín lớp 1 (1s²) và lớp 2 (2s² 2p⁶) hết đúng 10e (cấu hình khí hiếm Ne).',
      'Electron thứ 11 điền đơn lẻ (↑) vào ô lượng tử 3s.'
    ],
    coreExplanation: 'Na (Z = 11) chỉ có 1e lớp ngoài cùng (3s¹) nằm xa hạt nhân và bị chắn mạnh nên rất dễ nhường 1e tạo cation Na⁺ bền vững — kim loại kiềm mạnh.'
  },
  {
    id: 'orb_10_mg', gameId: 'orbital', subTab: 'ao', grade: 10, chapterId: 'k10_c1', title: 'Ô lượng tử: Magnesium (Mg · Z = 12)',
    symbol: 'Mg', name: 'Magnesium', z: 12, configText: '1s² 2s² 2p⁶ 3s²', outerE: 2, unpairedE: 0,
    stepByStepHint: [
      'Điền kín lớp 1 và lớp 2 (10e).',
      '2e cuối cùng ghép đôi (↑↓) vào phân lớp 3s → 2e lớp ngoài cùng, 0e độc thân.'
    ],
    coreExplanation: 'Mg (Z = 12) thuộc nhóm IIA (kim loại kiềm thổ), có 2e ở phân lớp 3s² dễ nhường để đạt cấu hình bền khí hiếm Ne (tạo ion Mg²⁺).'
  },
  {
    id: 'orb_10_al', gameId: 'orbital', subTab: 'ao', grade: 10, chapterId: 'k10_c1', title: 'Ô lượng tử: Aluminium (Al · Z = 13)',
    symbol: 'Al', name: 'Aluminium', z: 13, configText: '1s² 2s² 2p⁶ 3s² 3p¹', outerE: 3, unpairedE: 1,
    stepByStepHint: [
      'Điền đầy 1s², 2s², 2p⁶, 3s² (12e).',
      'Electron thứ 13 điền đơn lẻ (↑) vào 1 ô của phân lớp 3p → 3e lớp ngoài cùng, 1e độc thân.'
    ],
    coreExplanation: 'Al (Z = 13) có cấu hình lớp ngoài cùng 3s² 3p¹ (3e hóa trị), dễ nhường 3e tạo cation Al³⁺ bền vững.'
  },
  {
    id: 'orb_10_p', gameId: 'orbital', subTab: 'ao', grade: 10, chapterId: 'k10_c1', title: 'Ô lượng tử: Phosphorus (P · Z = 15)',
    symbol: 'P', name: 'Phosphorus', z: 15, configText: '1s² 2s² 2p⁶ 3s² 3p³', outerE: 5, unpairedE: 3,
    stepByStepHint: [
      'Điền đầy 1s², 2s², 2p⁶, 3s² (12e).',
      'Còn 3e rải đều vào 3 ô của phân lớp 3p (↑, ↑, ↑) theo Quy tắc Hund.'
    ],
    coreExplanation: 'P (Z = 15) có cấu hình lớp ngoài cùng 3s² 3p³ (5e lớp ngoài cùng, 3e độc thân) tương tự N, thuộc nhóm VA nhưng có thêm phân lớp 3d trống.'
  },
  {
    id: 'orb_10_s', gameId: 'orbital', subTab: 'ao', grade: 10, chapterId: 'k10_c1', title: 'Ô lượng tử: Sulfur (S · Z = 16)',
    symbol: 'S', name: 'Sulfur', z: 16, configText: '1s² 2s² 2p⁶ 3s² 3p⁴', outerE: 6, unpairedE: 2,
    stepByStepHint: [
      'Điền đầy 1s², 2s², 2p⁶, 3s² (12e), còn 4e vào 3 ô phân lớp 3p.',
      'Phân lớp 3p⁴ gồm 1 ô ghép đôi (↑↓) và 2 ô chứa electron độc thân (↑).'
    ],
    coreExplanation: 'S (Z = 16) có 6e lớp ngoài cùng (nhóm VIA) và 2e độc thân ở trạng thái cơ bản; nhờ còn phân lớp 3d trống nên có thể đạt cộng hóa trị IV hoặc VI ở trạng thái kích thích.'
  },
  {
    id: 'orb_10_cl', gameId: 'orbital', subTab: 'ao', grade: 10, chapterId: 'k10_c1', title: 'Ô lượng tử: Chlorine (Cl · Z = 17)',
    symbol: 'Cl', name: 'Chlorine', z: 17, configText: '1s² 2s² 2p⁶ 3s² 3p⁵', outerE: 7, unpairedE: 1,
    stepByStepHint: [
      'Điền đầy 1s² → 3s² (12e), còn 5e cho 3 ô của phân lớp 3p.',
      '3p⁵ gồm 2 ô ghép đôi (↑↓) và 1 ô độc thân (↑) → 7e lớp ngoài cùng, 1e độc thân.'
    ],
    coreExplanation: 'Cl (Z = 17) thuộc nhóm VIIA (Halogen), chỉ thiếu 1 electron để đạt octet bền vững nên có độ âm điện lớn (3,16) và tính oxi hóa mạnh.'
  },
  {
    id: 'orb_10_cr', gameId: 'orbital', subTab: 'ao', grade: 10, chapterId: 'k10_c1', title: 'Ô lượng tử: Chromium (Cr · Z = 24 · Nâng cao)',
    symbol: 'Cr', name: 'Chromium (Bán bão hòa 3d⁵ 4s¹)', z: 24, configText: '1s² 2s² 2p⁶ 3s² 3p⁶ 3d⁵ 4s¹', outerE: 1, unpairedE: 6,
    stepByStepHint: [
      'Ngoại lệ bán bão hòa bền: sau 3p⁶ (18e), thay vì 4s² 3d⁴, 1e từ 4s nhảy sang 3d để đạt 4s¹ 3d⁵!',
      'Đặt 1e (↑) ở ô 4s và 5e độc thân (↑) vào cả 5 ô 3d ⇒ 1e lớp ngoài cùng, 6e độc thân.'
    ],
    coreExplanation: 'Cr (Z = 24) có cấu hình đặc biệt [Ar] 3d⁵ 4s¹ vì phân lớp 3d⁵ bán bão hòa (cả 5 AO đều có 1e cùng chiều spin) có năng lượng thấp và bền vững hơn 3d⁴ 4s².'
  },
  {
    id: 'orb_10_fe', gameId: 'orbital', subTab: 'ao', grade: 10, chapterId: 'k10_c1', title: 'Ô lượng tử: Iron (Fe · Z = 26)',
    symbol: 'Fe', name: 'Iron (Sắt)', z: 26, configText: '1s² 2s² 2p⁶ 3s² 3p⁶ 3d⁶ 4s²', outerE: 2, unpairedE: 4,
    stepByStepHint: [
      'Điền đầy 1s² → 3p⁶ (18e), sau đó theo mức năng lượng phải điền đầy 4s² (↑↓) trước khi sang 3d!',
      'Còn 6e điền vào 5 ô 3d theo Quy tắc Hund: 1 ô ghép đôi (↑↓) và 4 ô độc thân (↑). Lớp ngoài cùng là lớp 4 (4s² → 2e).'
    ],
    coreExplanation: 'Fe (Z = 26) là nguyên tố họ d: mức năng lượng 4s thấp hơn 3d nên điền 4s² trước rồi 3d⁶ (4e độc thân); khi mất e sẽ nhường từ lớp ngoài cùng 4s² trước tạo Fe²⁺, rồi mất tiếp 1e ở 3d tạo Fe³⁺ (3d⁵ bán bão hòa).'
  },
  {
    id: 'orb_10_cu', gameId: 'orbital', subTab: 'ao', grade: 10, chapterId: 'k10_c1', title: 'Ô lượng tử: Copper (Cu · Z = 29 · Nâng cao)',
    symbol: 'Cu', name: 'Copper (Bão hòa 3d¹⁰ 4s¹)', z: 29, configText: '1s² 2s² 2p⁶ 3s² 3p⁶ 3d¹⁰ 4s¹', outerE: 1, unpairedE: 1,
    stepByStepHint: [
      'Ngoại lệ bão hòa bền: sau 3p⁶ (18e), thay vì 4s² 3d⁹, 1e từ 4s chuyển sang 3d để đạt 4s¹ 3d¹⁰!',
      'Đặt 1e (↑) ở ô 4s và điền đầy cả 5 ô 3d (↑↓) ⇒ 1e lớp ngoài cùng, 1e độc thân.'
    ],
    coreExplanation: 'Cu (Z = 29) có cấu hình đặc biệt [Ar] 3d¹⁰ 4s¹ vì phân lớp 3d¹⁰ bão hòa hoàn toàn tạo trạng thái đối xứng cầu rất bền vững về mặt năng lượng.'
  },
  // Tab B: 8 bài sắp xếp Quy luật Bảng tuần hoàn
  {
    id: 'trd_10_1', gameId: 'orbital', subTab: 'trend', grade: 10, chapterId: 'k10_c1', title: 'Quy luật BTH: Bán kính nguyên tử (Chu kì 2)',
    property: 'Bán kính nguyên tử TĂNG DẦN',
    prompt: 'Sắp xếp các nguyên tố chu kì 2 sau theo chiều BÁN KÍNH NGUYÊN TỬ TĂNG DẦN (từ nhỏ nhất → lớn nhất):',
    pool: ['C (Z=6)', 'N (Z=7)', 'O (Z=8)', 'F (Z=9)'],
    correctOrder: ['F (Z=9)', 'O (Z=8)', 'N (Z=7)', 'C (Z=6)'],
    stepByStepHint: [
      'Cả 4 nguyên tố C, N, O, F đều thuộc cùng chu kì 2 (có 2 lớp electron).',
      'Trong một chu kì, từ trái sang phải (Z tăng), điện tích hạt nhân tăng hút vỏ e chặt hơn ⇒ bán kính GIẢM dần.'
    ],
    coreExplanation: 'Cùng số lớp electron nhưng điện tích hạt nhân tăng từ C (+6) đến F (+9) làm lực hút tĩnh điện lên lớp vỏ tăng mạnh, kéo bán kính nguyên tử thu nhỏ dần (r_F < r_O < r_N < r_C).'
  },
  {
    id: 'trd_10_2', gameId: 'orbital', subTab: 'trend', grade: 10, chapterId: 'k10_c1', title: 'Quy luật BTH: Độ âm điện (Chu kì 3)',
    property: 'Độ âm điện TĂNG DẦN',
    prompt: 'Sắp xếp các nguyên tố chu kì 3 sau theo chiều ĐỘ ÂM ĐIỆN TĂNG DẦN:',
    pool: ['Cl (Z=17)', 'Na (Z=11)', 'Al (Z=13)', 'Mg (Z=12)'],
    correctOrder: ['Na (Z=11)', 'Mg (Z=12)', 'Al (Z=13)', 'Cl (Z=17)'],
    stepByStepHint: [
      'Xếp các nguyên tố theo thứ tự tăng dần số hiệu Z trong cùng chu kì 3: Na → Mg → Al → Cl.',
      'Trong một chu kì từ trái sang phải, độ âm điện TĂNG dần.'
    ],
    coreExplanation: 'Từ trái sang phải trong chu kì 3, bán kính nguyên tử giảm và điện tích hạt nhân tăng nên khả năng hút cặp electron liên kết (độ âm điện) tăng dần từ Na (0,93) đến Cl (3,16).'
  },
  {
    id: 'trd_10_3', gameId: 'orbital', subTab: 'trend', grade: 10, chapterId: 'k10_c1', title: 'Quy luật BTH: Tính kim loại tăng dần',
    property: 'Tính kim loại TĂNG DẦN',
    prompt: 'Sắp xếp các kim loại sau theo chiều TÍNH KIM LOẠI TĂNG DẦN:',
    pool: ['K (Z=19)', 'Al (Z=13)', 'Na (Z=11)', 'Mg (Z=12)'],
    correctOrder: ['Al (Z=13)', 'Mg (Z=12)', 'Na (Z=11)', 'K (Z=19)'],
    stepByStepHint: [
      'Trong chu kì 3 (Na, Mg, Al): đi từ trái sang phải tính kim loại giảm ⇒ Al < Mg < Na.',
      'Trong nhóm IA (Na, K): đi từ trên xuống dưới số lớp e tăng nên tính kim loại tăng ⇒ Na < K.'
    ],
    coreExplanation: 'Tính kim loại đặc trưng bởi khả năng nhường electron: bán kính càng lớn và số e lớp ngoài cùng càng ít thì càng dễ tách electron, nên Al < Mg < Na < K.'
  },
  {
    id: 'trd_10_4', gameId: 'orbital', subTab: 'trend', grade: 10, chapterId: 'k10_c1', title: 'Quy luật BTH: Tính phi kim tăng dần',
    property: 'Tính phi kim TĂNG DẦN',
    prompt: 'Sắp xếp các phi kim sau theo chiều TÍNH PHI KIM TĂNG DẦN:',
    pool: ['F (Z=9)', 'P (Z=15)', 'Cl (Z=17)', 'S (Z=16)'],
    correctOrder: ['P (Z=15)', 'S (Z=16)', 'Cl (Z=17)', 'F (Z=9)'],
    stepByStepHint: [
      'Trong chu kì 3: tính phi kim tăng từ trái sang phải ⇒ P < S < Cl.',
      'Trong nhóm VIIA: đi từ dưới lên trên bán kính nhỏ dần nên tính phi kim tăng ⇒ Cl < F.'
    ],
    coreExplanation: 'F có bán kính nhỏ nhất và độ âm điện lớn nhất (3,98) nên khả năng nhận electron (tính phi kim) vượt trội hơn Cl, S và P.'
  },
  {
    id: 'trd_10_5', gameId: 'orbital', subTab: 'trend', grade: 10, chapterId: 'k10_c1', title: 'Quy luật BTH: Bán kính nguyên tử (Nhóm IA)',
    property: 'Bán kính nguyên tử TĂNG DẦN (Nhóm IA)',
    prompt: 'Sắp xếp các nguyên tố kim loại kiềm nhóm IA theo chiều BÁN KÍNH NGUYÊN TỬ TĂNG DẦN:',
    pool: ['K (Z=19)', 'Li (Z=3)', 'Rb (Z=37)', 'Na (Z=11)'],
    correctOrder: ['Li (Z=3)', 'Na (Z=11)', 'K (Z=19)', 'Rb (Z=37)'],
    stepByStepHint: [
      'Cả 4 nguyên tố đều thuộc cùng nhóm IA (1e lớp ngoài cùng).',
      'Đi từ trên xuống dưới trong 1 nhóm A, số lớp electron tăng dần (2 → 3 → 4 → 5) ⇒ bán kính tăng mạnh.'
    ],
    coreExplanation: 'Trong cùng nhóm IA, việc tăng thêm các lớp vỏ electron mới làm khoảng cách từ hạt nhân đến electron ngoài cùng lớn dần: r_Li < r_Na < r_K < r_Rb.'
  },
  {
    id: 'trd_10_6', gameId: 'orbital', subTab: 'trend', grade: 10, chapterId: 'k10_c1', title: 'Quy luật BTH: Độ âm điện (Nhóm VIIA)',
    property: 'Độ âm điện TĂNG DẦN (Nhóm VIIA)',
    prompt: 'Sắp xếp các nguyên tố Halogen (nhóm VIIA) theo chiều ĐỘ ÂM ĐIỆN TĂNG DẦN:',
    pool: ['F (Z=9)', 'I (Z=53)', 'Cl (Z=17)', 'Br (Z=35)'],
    correctOrder: ['I (Z=53)', 'Br (Z=35)', 'Cl (Z=17)', 'F (Z=9)'],
    stepByStepHint: [
      'Trong một nhóm A đi từ trên xuống dưới (F → Cl → Br → I), bán kính tăng nên độ âm điện GIẢM dần.',
      'Đảo ngược lại để được chiều tăng dần: I < Br < Cl < F.'
    ],
    coreExplanation: 'Bán kính nguyên tử càng nhỏ thì hạt nhân hút cặp electron liên kết càng mạnh, nên độ âm điện giảm từ F (3,98) xuống I (2,66).'
  },
  {
    id: 'trd_10_7', gameId: 'orbital', subTab: 'trend', grade: 10, chapterId: 'k10_c1', title: 'Quy luật BTH: Tính acid hydroxide (Chu kì 3)',
    property: 'Tính acid của hydroxide TĂNG DẦN',
    prompt: 'Sắp xếp các hydroxide tương ứng hóa trị cao nhất ở chu kì 3 theo chiều TÍNH ACID TĂNG DẦN:',
    pool: ['H₂SO₄', 'H₂SiO₃', 'HClO₄', 'H₃PO₄'],
    correctOrder: ['H₂SiO₃', 'H₃PO₄', 'H₂SO₄', 'HClO₄'],
    stepByStepHint: [
      'Xếp theo thứ tự tăng dần Z của nguyên tố trung tâm trong chu kì 3: Si (14) → P (15) → S (16) → Cl (17).',
      'Đi từ trái sang phải trong chu kì, tính phi kim tăng ⇒ tính acid của hydroxide tăng dần.'
    ],
    coreExplanation: 'Từ Si đến Cl, độ âm điện và số oxi hóa cao nhất tăng từ +4 đến +7 làm liên kết O–H ngày càng phân cực mạnh, khiến tính acid tăng từ yếu (H₂SiO₃) đến cực mạnh (HClO₄).'
  },
  {
    id: 'trd_10_8', gameId: 'orbital', subTab: 'trend', grade: 10, chapterId: 'k10_c1', title: 'Quy luật BTH: Tính base của hydroxide',
    property: 'Tính base của hydroxide TĂNG DẦN',
    prompt: 'Sắp xếp các hydroxide sau theo chiều TÍNH BASE TĂNG DẦN:',
    pool: ['NaOH', 'Al(OH)₃', 'KOH', 'Mg(OH)₂'],
    correctOrder: ['Al(OH)₃', 'Mg(OH)₂', 'NaOH', 'KOH'],
    stepByStepHint: [
      'Tính base của hydroxide biến đổi cùng chiều với tính kim loại của nguyên tố tương ứng.',
      'Tính kim loại tăng theo thứ tự Al < Mg < Na < K ⇒ Al(OH)₃ < Mg(OH)₂ < NaOH < KOH.'
    ],
    coreExplanation: 'Kim loại càng mạnh (độ âm điện càng nhỏ) thì liên kết M–O càng phân cực ion, càng dễ phân li OH⁻ trong nước nên tính base tăng từ lưỡng tính Al(OH)₃ đến kiềm rất mạnh KOH.'
  },
  // Game 10: Phòng Lab Nhận biết & Thuốc thử (6 bài lớp 10)
  {
    id: 'lab_10_1', gameId: 'lab', grade: 10, chapterId: 'k10_c7', title: 'Nhận biết Halide: NaF, NaCl, NaI',
    prompt: 'Phân biệt 3 dung dịch muối halide mất nhãn: NaF, NaCl và NaI.',
    reagents: ['Dung dịch AgNO₃', 'Quỳ tím', 'Dung dịch BaCl₂', 'Dung dịch NaOH'],
    correctReagent: 'Dung dịch AgNO₃',
    tubes: [
      { substance: 'NaF', correctPhenom: 'Không xuất hiện kết tủa (AgF tan)', visual: { liquid: '#F1F5F9', precip: null, gas: false, mirror: false, badge: 'Không ↓' } },
      { substance: 'NaCl', correctPhenom: 'Kết tủa trắng (AgCl)', visual: { liquid: '#F8FAFC', precip: '#FFFFFF', gas: false, mirror: false, badge: '↓ Trắng' } },
      { substance: 'NaI', correctPhenom: 'Kết tủa vàng đậm (AgI)', visual: { liquid: '#FEF9C3', precip: '#EAB308', gas: false, mirror: false, badge: '↓ Vàng đậm' } },
    ],
    phenomPool: ['Không xuất hiện kết tủa (AgF tan)', 'Kết tủa trắng (AgCl)', 'Kết tủa vàng đậm (AgI)', 'Sủi bọt khí vàng lục'],
    stepByStepHint: [
      'Thuốc thử đặc trưng để phân biệt các ion halide (F⁻, Cl⁻, Br⁻, I⁻) là dung dịch AgNO₃.',
      'Ghi nhớ thang màu: AgF tan, AgCl trắng, AgBr vàng nhạt, AgI vàng đậm.'
    ],
    coreExplanation: 'Ion Ag⁺ tạo với Cl⁻, Br⁻, I⁻ các muối silver halide không tan có màu đậm dần từ trắng đến vàng đậm do độ phân cực ion tăng dần; riêng AgF tan tốt trong nước.'
  },
  {
    id: 'lab_10_2', gameId: 'lab', grade: 10, chapterId: 'k10_c7', title: 'Nhận biết 3 muối: NaCl, NaBr, NaI',
    prompt: 'Phân biệt 3 dung dịch mất nhãn: NaCl, NaBr và NaI chỉ bằng 1 thuốc thử.',
    reagents: ['Dung dịch AgNO₃', 'Dung dịch HCl', 'Quỳ tím', 'Dung dịch NaOH'],
    correctReagent: 'Dung dịch AgNO₃',
    tubes: [
      { substance: 'NaCl', correctPhenom: 'Kết tủa trắng (AgCl)', visual: { liquid: '#F8FAFC', precip: '#FFFFFF', gas: false, mirror: false, badge: '↓ Trắng' } },
      { substance: 'NaBr', correctPhenom: 'Kết tủa vàng nhạt (AgBr)', visual: { liquid: '#FEFCE8', precip: '#FEF08A', gas: false, mirror: false, badge: '↓ Vàng nhạt' } },
      { substance: 'NaI', correctPhenom: 'Kết tủa vàng đậm (AgI)', visual: { liquid: '#FEF9C3', precip: '#CA8A04', gas: false, mirror: false, badge: '↓ Vàng đậm' } },
    ],
    phenomPool: ['Kết tủa trắng (AgCl)', 'Kết tủa vàng nhạt (AgBr)', 'Kết tủa vàng đậm (AgI)', 'Không có hiện tượng'],
    stepByStepHint: [
      'Dùng dung dịch AgNO₃ nhỏ vào cả 3 ống nghiệm.',
      'Quan sát sắc độ kết tủa tăng dần từ Cl⁻ (trắng) → Br⁻ (vàng nhạt) → I⁻ (vàng đậm).'
    ],
    coreExplanation: 'Kích thước anion halide tăng dần (Cl⁻ < Br⁻ < I⁻) làm đám mây electron dễ bị cation Ag⁺ làm biến dạng hơn, tăng tính cộng hóa trị và làm màu kết tủa đậm dần.'
  },
  {
    id: 'lab_10_3', gameId: 'lab', grade: 10, chapterId: 'k10_c7', title: 'Phân biệt Nước Cl₂ và Dung dịch HCl',
    prompt: 'Phân biệt 2 ống nghiệm đựng: Nước chlorine (Cl₂/H₂O) và dung dịch HCl loãng.',
    reagents: ['Dung dịch KI + hồ tinh bột', 'Dung dịch AgNO₃', 'Dung dịch BaCl₂', 'Đá vôi CaCO₃'],
    correctReagent: 'Dung dịch KI + hồ tinh bột',
    tubes: [
      { substance: 'Nước Cl₂', correctPhenom: 'Dung dịch chuyển màu xanh tím', visual: { liquid: '#3730A3', precip: null, gas: false, mirror: false, badge: 'Xanh tím (I₂)' } },
      { substance: 'HCl loãng', correctPhenom: 'Không chuyển màu xanh tím', visual: { liquid: '#F1F5F9', precip: null, gas: false, mirror: false, badge: 'Không đổi màu' } },
    ],
    phenomPool: ['Dung dịch chuyển màu xanh tím', 'Không chuyển màu xanh tím', 'Tạo kết tủa đỏ gạch', 'Có lớp bạc sáng bóng'],
    stepByStepHint: [
      'Cả nước Cl₂ và HCl đều có ion Cl⁻ nên AgNO₃ đều tạo kết tủa trắng AgCl.',
      'Dựa vào tính oxi hóa mạnh của Cl₂: đẩy được I₂ ra khỏi KI (Cl₂ + 2KI → 2KCl + I₂), làm xanh tím hồ tinh bột.'
    ],
    coreExplanation: 'Cl₂ có tính oxi hóa mạnh hơn I₂ nên oxi hóa được ion I⁻ thành đơn chất I₂ tự do, sau đó I₂ tác dụng với hồ tinh bột tạo màu xanh tím đặc trưng.'
  },
  {
    id: 'lab_10_4', gameId: 'lab', grade: 10, chapterId: 'k10_c7', title: 'Phân biệt Nước Br₂ và Dung dịch NaBr',
    prompt: 'Phân biệt 2 ống nghiệm đựng: Nước bromine (Br₂/H₂O) và dung dịch muối NaBr.',
    reagents: ['Dung dịch KI + hồ tinh bột', 'Dung dịch NaCl', 'Dung dịch BaCl₂', 'Nước cất'],
    correctReagent: 'Dung dịch KI + hồ tinh bột',
    tubes: [
      { substance: 'Nước Br₂', correctPhenom: 'Đẩy I₂ tạo màu xanh tím đặc trưng', visual: { liquid: '#3730A3', precip: null, gas: false, mirror: false, badge: 'Xanh tím (I₂)' } },
      { substance: 'NaBr', correctPhenom: 'Không có hiện tượng đổi màu', visual: { liquid: '#F1F5F9', precip: null, gas: false, mirror: false, badge: 'Không hiện tượng' } },
    ],
    phenomPool: ['Đẩy I₂ tạo màu xanh tím đặc trưng', 'Không có hiện tượng đổi màu', 'Sủi bọt khí H₂', 'Tạo kết tủa trắng'],
    stepByStepHint: [
      'Đơn chất Br₂ có tính oxi hóa mạnh hơn I₂, còn ion Br⁻ trong NaBr không có tính oxi hóa.',
      'Nhỏ KI + hồ tinh bột: chỉ nước Br₂ giải phóng I₂ làm dung dịch chuyển màu xanh tím.'
    ],
    coreExplanation: 'Phản ứng Br₂ + 2KI → 2KBr + I₂ chứng minh quy luật giảm dần tính oxi hóa trong nhóm VIIA (Cl₂ > Br₂ > I₂).'
  },
  {
    id: 'lab_10_5', gameId: 'lab', grade: 10, chapterId: 'k10_c7', title: 'Phân biệt Dung dịch NaBr và NaI bằng Nước Br₂',
    prompt: 'Phân biệt 2 dung dịch muối không màu NaBr và NaI mà KHÔNG dùng AgNO₃.',
    reagents: ['Nước Br₂ + hồ tinh bột', 'Dung dịch HCl', 'Quỳ tím', 'Dung dịch NaOH'],
    correctReagent: 'Nước Br₂ + hồ tinh bột',
    tubes: [
      { substance: 'NaI', correctPhenom: 'Dung dịch chuyển màu xanh tím (sinh I₂)', visual: { liquid: '#3730A3', precip: null, gas: false, mirror: false, badge: 'Xanh tím (I₂)' } },
      { substance: 'NaBr', correctPhenom: 'Không chuyển màu xanh tím', visual: { liquid: '#FED7AA', precip: null, gas: false, mirror: false, badge: 'Màu nước Br₂' } },
    ],
    phenomPool: ['Dung dịch chuyển màu xanh tím (sinh I₂)', 'Không chuyển màu xanh tím', 'Tạo kết tủa trắng', 'Sủi bọt khí CO₂'],
    stepByStepHint: [
      'So sánh tính khử: I⁻ mạnh hơn Br⁻ nên chỉ NaI phản ứng được với nước Br₂.',
      'I₂ tạo thành làm hồ tinh bột chuyển ngay sang màu xanh tím.'
    ],
    coreExplanation: 'Do tính oxi hóa của Br₂ mạnh hơn I₂ nên Br₂ oxi hóa chọn lọc được ion I⁻ trong NaI thành I₂, còn với NaBr cùng nguyên tố thì không phản ứng.'
  },
  {
    id: 'lab_10_6', gameId: 'lab', grade: 10, chapterId: 'k10_c7', title: 'Phân biệt Dung dịch HCl, NaCl và NaF',
    prompt: 'Phân biệt 3 dung dịch không màu mất nhãn: HCl, NaCl và NaF.',
    reagents: ['Quỳ tím (kèm AgNO₃)', 'Nước cất', 'Dung dịch Na₂SO₄', 'Hồ tinh bột'],
    correctReagent: 'Quỳ tím (kèm AgNO₃)',
    tubes: [
      { substance: 'HCl', correctPhenom: 'Làm quỳ tím hóa đỏ (và ↓ trắng với AgNO₃)', visual: { liquid: '#FECACA', precip: '#FFFFFF', gas: false, mirror: false, badge: 'Đỏ + ↓ Trắng' } },
      { substance: 'NaCl', correctPhenom: 'Quỳ không đổi màu, tạo ↓ trắng AgCl với AgNO₃', visual: { liquid: '#F8FAFC', precip: '#FFFFFF', gas: false, mirror: false, badge: '↓ Trắng AgCl' } },
      { substance: 'NaF', correctPhenom: 'Không tạo kết tủa với AgNO₃ (AgF tan)', visual: { liquid: '#E0F2FE', precip: null, gas: false, mirror: false, badge: 'Không ↓' } },
    ],
    phenomPool: ['Làm quỳ tím hóa đỏ (và ↓ trắng với AgNO₃)', 'Quỳ không đổi màu, tạo ↓ trắng AgCl với AgNO₃', 'Không tạo kết tủa với AgNO₃ (AgF tan)', 'Tạo kết tủa vàng đậm'],
    stepByStepHint: [
      'Dùng quỳ tím tách ngay được HCl (hóa đỏ).',
      'Cho AgNO₃ vào 2 mẫu còn lại: NaCl tạo kết tủa trắng AgCl, còn NaF không tạo kết tủa (vì AgF tan).'
    ],
    coreExplanation: 'Kết hợp nhận biết tính acid (H⁺) bằng quỳ tím và độ tan đặc biệt của muối silver halide (AgF tan, AgCl kết tủa trắng) giúp phân biệt trọn vẹn cả 3 dung dịch.'
  },
];

