import { describe, it, expect } from 'vitest';
import { validateLewisStructure, buildOptimalLewisSolution } from '../utils/chemEngine';
import { shouldAwardSandboxScore } from '../components/games/LewisGame';

describe('Lewis Sandbox v5.0 — Chấm hợp chất ion, tự dựng đáp án mẫu & chống cộng điểm lặp', () => {
  it('1.1 validateLewisStructure chấm ok: true cho 4 hợp chất ion chuẩn (NaCl, MgO, CaCl2, Na2O) và hướng dẫn dùng ⚡ nếu vẽ gạch cộng hóa trị', () => {
    const nacl = validateLewisStructure('NaCl', {
      nodes: [
        { id: 'na', el: 'Na', loneE: 0, charge: '+1' },
        { id: 'cl', el: 'Cl', loneE: 8, charge: '-1' },
      ],
      edges: [{ id: 'e1', from: 'na', to: 'cl', type: 'ionic' }],
    });
    expect(nacl.ok, nacl.feedback).toBe(true);
    expect(nacl.isOptimalFC).toBe(true);

    const mgo = validateLewisStructure('MgO', {
      nodes: [
        { id: 'mg', el: 'Mg', loneE: 0, charge: '+2' },
        { id: 'o', el: 'O', loneE: 8, charge: '-2' },
      ],
      edges: [{ id: 'e1', from: 'mg', to: 'o', type: 'ionic' }],
    });
    expect(mgo.ok, mgo.feedback).toBe(true);

    const cacl2 = validateLewisStructure('CaCl2', {
      nodes: [
        { id: 'cl1', el: 'Cl', loneE: 8, charge: '-1' },
        { id: 'ca', el: 'Ca', loneE: 0, charge: '+2' },
        { id: 'cl2', el: 'Cl', loneE: 8, charge: '-1' },
      ],
      edges: [
        { id: 'e1', from: 'ca', to: 'cl1', type: 'ionic' },
        { id: 'e2', from: 'ca', to: 'cl2', type: 'ionic' },
      ],
    });
    expect(cacl2.ok, cacl2.feedback).toBe(true);

    const na2o = validateLewisStructure('Na2O', {
      nodes: [
        { id: 'na1', el: 'Na', loneE: 0, charge: '+1' },
        { id: 'o', el: 'O', loneE: 8, charge: '-2' },
        { id: 'na2', el: 'Na', loneE: 0, charge: '+1' },
      ],
      edges: [
        { id: 'e1', from: 'na1', to: 'o', type: 'ionic' },
        { id: 'e2', from: 'na2', to: 'o', type: 'ionic' },
      ],
    });
    expect(na2o.ok, na2o.feedback).toBe(true);

    // Nếu vẽ cạnh cộng hóa trị giữa Na và Cl -> từ chối và hướng dẫn dùng tia điện ion (⚡)
    const naclCovalentMistake = validateLewisStructure('NaCl', {
      nodes: [
        { id: 'na', el: 'Na', loneE: 0 },
        { id: 'cl', el: 'Cl', loneE: 6 },
      ],
      edges: [{ id: 'e1', from: 'na', to: 'cl', type: 'single' }],
    });
    expect(naclCovalentMistake.ok).toBe(false);
    expect(naclCovalentMistake.feedback).toContain('⚡');

    // AlCl3 và BeCl2 cộng hóa trị giữ nguyên quy tắc thiếu octet {min: 6, max: 8} và {min: 4, max: 8}
    const alcl3 = validateLewisStructure('AlCl3', {
      nodes: [
        { id: 'al', el: 'Al', loneE: 0 },
        { id: 'cl1', el: 'Cl', loneE: 6 },
        { id: 'cl2', el: 'Cl', loneE: 6 },
        { id: 'cl3', el: 'Cl', loneE: 6 },
      ],
      edges: [
        { id: 'e1', from: 'al', to: 'cl1', type: 'single' },
        { id: 'e2', from: 'al', to: 'cl2', type: 'single' },
        { id: 'e3', from: 'al', to: 'cl3', type: 'single' },
      ],
    });
    expect(alcl3.ok, alcl3.feedback).toBe(true);

    const becl2 = validateLewisStructure('BeCl2', {
      nodes: [
        { id: 'be', el: 'Be', loneE: 0 },
        { id: 'cl1', el: 'Cl', loneE: 6 },
        { id: 'cl2', el: 'Cl', loneE: 6 },
      ],
      edges: [
        { id: 'e1', from: 'be', to: 'cl1', type: 'single' },
        { id: 'e2', from: 'be', to: 'cl2', type: 'single' },
      ],
    });
    expect(becl2.ok, becl2.feedback).toBe(true);
  });

  it('1.2 buildOptimalLewisSolution dựng chuẩn các hợp chất ion (NaCl, MgCl2, CaO, Na2O, Al2O3) và từ chối rõ ràng CH3COOH', () => {
    const ionicFormulas = ['NaCl', 'MgCl2', 'CaO', 'Na2O', 'Al2O3'];
    for (const formula of ionicFormulas) {
      const sol = buildOptimalLewisSolution(formula);
      expect(sol.ok, `buildOptimalLewisSolution thất bại cho ${formula}: ${sol.error}`).toBe(true);
      expect(sol.edges.length).toBeGreaterThan(0);
      expect(sol.edges.every((e) => e.type === 'ionic')).toBe(true);

      const recheck = validateLewisStructure(formula, { nodes: sol.nodes, edges: sol.edges });
      expect(recheck.ok, `validateLewisStructure thất bại cho ${formula}: ${recheck.feedback}`).toBe(true);
    }

    // Kiểm tra chi tiết charge chuỗi chuẩn ('+3', '-2') và chuỗi xen kẽ liên thông của Al2O3
    const al2o3 = buildOptimalLewisSolution('Al2O3');
    const alNodes = al2o3.nodes.filter((n) => n.el === 'Al');
    const oNodes = al2o3.nodes.filter((n) => n.el === 'O');
    expect(alNodes).toHaveLength(2);
    expect(oNodes).toHaveLength(3);
    expect(alNodes.every((n) => n.loneE === 0 && n.charge === '+3')).toBe(true);
    expect(oNodes.every((n) => n.loneE === 8 && n.charge === '-2')).toBe(true);

    // CH3COOH phải trả ok: false kèm error tiếng Việt không rỗng
    const ch3cooh = buildOptimalLewisSolution('CH3COOH');
    expect(ch3cooh.ok).toBe(false);
    expect(typeof ch3cooh.error).toBe('string');
    expect(ch3cooh.error.trim().length).toBeGreaterThan(0);
  });

  it('1.2 & 3 Hồi quy đầy đủ cho phân tử/ion cộng hóa trị, cho–nhận, thiếu/mở rộng octet và các ca sai điển hình', () => {
    // 100% danh sách phân tử/ion chuẩn phải tự dựng ok: true và pass validateLewisStructure
    const regressionBuildList = [
      'H2O', 'CO2', 'NH4+', 'SO4^2-', 'CO3^2-', 'NO3-', 'HNO3', 'H2SO4',
      'NO2', 'O3', 'XeF4', 'PCl5', 'SF6', 'BF3', 'ClO3-', 'N2', 'HCN', 'C2H4',
      'CO', 'AlCl3', 'BeCl2',
    ];
    for (const f of regressionBuildList) {
      const sol = buildOptimalLewisSolution(f);
      expect(sol.ok, `buildOptimalLewisSolution lỗi với ${f}: ${sol.error || sol.feedback}`).toBe(true);
      const checked = validateLewisStructure(f, { nodes: sol.nodes, edges: sol.edges });
      expect(checked.ok, `validateLewisStructure lỗi với ${f}: ${checked.feedback}`).toBe(true);
    }

    // CO nối ba (:C≡O:)
    const coTriple = validateLewisStructure('CO', {
      nodes: [
        { id: 'c', el: 'C', loneE: 2 },
        { id: 'o', el: 'O', loneE: 2 },
      ],
      edges: [{ id: 'e1', from: 'c', to: 'o', type: 'triple' }],
    });
    expect(coTriple.ok, coTriple.feedback).toBe(true);

    // NH4+: cả 4 liên kết đơn VÀ 3 đơn + 1 dative đều đạt ok: true
    const nh4FourSingle = validateLewisStructure('NH4+', {
      nodes: [
        { id: 'n', el: 'N', loneE: 0 },
        { id: 'h1', el: 'H', loneE: 0 },
        { id: 'h2', el: 'H', loneE: 0 },
        { id: 'h3', el: 'H', loneE: 0 },
        { id: 'h4', el: 'H', loneE: 0 },
      ],
      edges: [
        { id: 'e1', from: 'n', to: 'h1', type: 'single' },
        { id: 'e2', from: 'n', to: 'h2', type: 'single' },
        { id: 'e3', from: 'n', to: 'h3', type: 'single' },
        { id: 'e4', from: 'n', to: 'h4', type: 'single' },
      ],
    });
    expect(nh4FourSingle.ok, nh4FourSingle.feedback).toBe(true);

    const nh4Dative = validateLewisStructure('NH4+', {
      nodes: [
        { id: 'n', el: 'N', loneE: 0 },
        { id: 'h1', el: 'H', loneE: 0 },
        { id: 'h2', el: 'H', loneE: 0 },
        { id: 'h3', el: 'H', loneE: 0 },
        { id: 'h4', el: 'H', loneE: 0 },
      ],
      edges: [
        { id: 'e1', from: 'n', to: 'h1', type: 'single' },
        { id: 'e2', from: 'n', to: 'h2', type: 'single' },
        { id: 'e3', from: 'n', to: 'h3', type: 'single' },
        { id: 'e4', from: 'n', to: 'h4', type: 'dative' },
      ],
    });
    expect(nh4Dative.ok, nh4Dative.feedback).toBe(true);

    // BF3: 3 liên kết đơn -> ok: true; có nối đôi B=F (F mang FC dương) -> ok: false
    const bf3Single = validateLewisStructure('BF3', {
      nodes: [
        { id: 'b', el: 'B', loneE: 0 },
        { id: 'f1', el: 'F', loneE: 6 },
        { id: 'f2', el: 'F', loneE: 6 },
        { id: 'f3', el: 'F', loneE: 6 },
      ],
      edges: [
        { id: 'e1', from: 'b', to: 'f1', type: 'single' },
        { id: 'e2', from: 'b', to: 'f2', type: 'single' },
        { id: 'e3', from: 'b', to: 'f3', type: 'single' },
      ],
    });
    expect(bf3Single.ok).toBe(true);

    const bf3DoubleFail = validateLewisStructure('BF3', {
      nodes: [
        { id: 'b', el: 'B', loneE: 0 },
        { id: 'f1', el: 'F', loneE: 4 },
        { id: 'f2', el: 'F', loneE: 6 },
        { id: 'f3', el: 'F', loneE: 6 },
      ],
      edges: [
        { id: 'e1', from: 'b', to: 'f1', type: 'double' },
        { id: 'e2', from: 'b', to: 'f2', type: 'single' },
        { id: 'e3', from: 'b', to: 'f3', type: 'single' },
      ],
    });
    expect(bf3DoubleFail.ok).toBe(false);

    // SO4^2-: 4 đơn -> ok: true nhưng isOptimalFC: false; 2 đôi + 2 đơn -> ok: true và isOptimalFC: true
    const so4AllSingle = validateLewisStructure('SO4^2-', {
      nodes: [
        { id: 's', el: 'S', loneE: 0 },
        { id: 'o1', el: 'O', loneE: 6 },
        { id: 'o2', el: 'O', loneE: 6 },
        { id: 'o3', el: 'O', loneE: 6 },
        { id: 'o4', el: 'O', loneE: 6 },
      ],
      edges: [
        { id: 'e1', from: 's', to: 'o1', type: 'single' },
        { id: 'e2', from: 's', to: 'o2', type: 'single' },
        { id: 'e3', from: 's', to: 'o3', type: 'single' },
        { id: 'e4', from: 's', to: 'o4', type: 'single' },
      ],
    });
    expect(so4AllSingle.ok).toBe(true);
    expect(so4AllSingle.isOptimalFC).toBe(false);

    const so4Optimal = validateLewisStructure('SO4^2-', {
      nodes: [
        { id: 's', el: 'S', loneE: 0 },
        { id: 'o1', el: 'O', loneE: 4 },
        { id: 'o2', el: 'O', loneE: 4 },
        { id: 'o3', el: 'O', loneE: 6 },
        { id: 'o4', el: 'O', loneE: 6 },
      ],
      edges: [
        { id: 'e1', from: 's', to: 'o1', type: 'double' },
        { id: 'e2', from: 's', to: 'o2', type: 'double' },
        { id: 'e3', from: 's', to: 'o3', type: 'single' },
        { id: 'e4', from: 's', to: 'o4', type: 'single' },
      ],
    });
    expect(so4Optimal.ok).toBe(true);
    expect(so4Optimal.isOptimalFC).toBe(true);

    // HCN: H-C≡N: -> ok: true
    const hcn = validateLewisStructure('HCN', {
      nodes: [
        { id: 'h', el: 'H', loneE: 0 },
        { id: 'c', el: 'C', loneE: 0 },
        { id: 'n', el: 'N', loneE: 2 },
      ],
      edges: [
        { id: 'e1', from: 'h', to: 'c', type: 'single' },
        { id: 'e2', from: 'c', to: 'n', type: 'triple' },
      ],
    });
    expect(hcn.ok).toBe(true);

    // H2O mà O có 6e tự do (thừa 2e, O thành 10e) -> ok: false
    const h2oBad = validateLewisStructure('H2O', {
      nodes: [
        { id: 'o', el: 'O', loneE: 6 },
        { id: 'h1', el: 'H', loneE: 0 },
        { id: 'h2', el: 'H', loneE: 0 },
      ],
      edges: [
        { id: 'e1', from: 'o', to: 'h1', type: 'single' },
        { id: 'e2', from: 'o', to: 'h2', type: 'single' },
      ],
    });
    expect(h2oBad.ok).toBe(false);

    // CO2 vẽ lệch C=O + C-O (C chưa đủ Octet hoặc tổng e sai) -> ok: false
    const co2AsymBad = validateLewisStructure('CO2', {
      nodes: [
        { id: 'c', el: 'C', loneE: 0 },
        { id: 'o1', el: 'O', loneE: 4 },
        { id: 'o2', el: 'O', loneE: 6 },
      ],
      edges: [
        { id: 'e1', from: 'c', to: 'o1', type: 'double' },
        { id: 'e2', from: 'c', to: 'o2', type: 'single' },
      ],
    });
    expect(co2AsymBad.ok).toBe(false);
  });

  it('2. shouldAwardSandboxScore: lần 1 -> true, lần 2 cùng công thức -> false, công thức khác -> true', () => {
    const scoredIds = new Set();
    expect(shouldAwardSandboxScore(scoredIds, 'SO4^2-')).toBe(true);

    scoredIds.add('sb_lewis_SO4^2-');
    expect(shouldAwardSandboxScore(scoredIds, 'SO4^2-')).toBe(false);
    expect(shouldAwardSandboxScore(scoredIds, 'NaCl')).toBe(true);
    expect(shouldAwardSandboxScore(scoredIds, '')).toBe(false);
  });
});
