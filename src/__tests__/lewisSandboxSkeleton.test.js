import { describe, it, expect } from 'vitest';
import {
  KNOWN_SKELETONS,
  buildOptimalLewisSolution,
  validateLewisStructure,
} from '../utils/chemEngine';

function getNeighborsOf(nodeId, nodes, edges) {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  return edges
    .filter((e) => e.from === nodeId || e.to === nodeId)
    .map((e) => ({
      edge: e,
      neighbor: byId.get(e.from === nodeId ? e.to : e.from),
    }))
    .filter((x) => x.neighbor);
}

describe('Việc 4 — Sandbox dựng khung chuẩn (KNOWN_SKELETONS), giới hạn liên kết, lọc FC & cảnh báo khung sai', () => {
  it('dựng đúng khung nguyên tử, số H trên từng tâm nặng và bậc liên kết cho CH₃OH, HCHO/CH₂O, CH₃Cl, NH₂OH, HCOOH, HOCN; N₂O₄ không rò câu nội bộ', () => {
    expect(KNOWN_SKELETONS).toBeTruthy();

    // 1. CH₃OH (cả ASCII lẫn Unicode): C nối 3 H và 1 O (đơn); O nối C và 1 H, tất cả FC = 0
    for (const f of ['CH3OH', 'CH₃OH']) {
      const sol = buildOptimalLewisSolution(f);
      expect(sol.ok, `${f} phải ok:true`).toBe(true);
      expect(sol.isOptimalFC).toBe(true);
      const c = sol.nodes.find((n) => n.el === 'C');
      const o = sol.nodes.find((n) => n.el === 'O');
      const cNbs = getNeighborsOf(c.id, sol.nodes, sol.edges);
      const oNbs = getNeighborsOf(o.id, sol.nodes, sol.edges);
      expect(cNbs.filter((x) => x.neighbor.el === 'H' && x.edge.type === 'single')).toHaveLength(3);
      expect(cNbs.filter((x) => x.neighbor.el === 'O' && x.edge.type === 'single')).toHaveLength(1);
      expect(oNbs.filter((x) => x.neighbor.el === 'H' && x.edge.type === 'single')).toHaveLength(1);
      expect(o.loneE).toBe(4);
      expect(sol.formalCharges.every((d) => d.fc === 0)).toBe(true);

      const recheck = validateLewisStructure(f, { nodes: sol.nodes, edges: sol.edges });
      expect(recheck.ok).toBe(true);
      expect(recheck.isOptimalFC).toBe(true);
      expect(recheck.feedback).toContain('Chuẩn xác');
      expect(recheck.feedback).toContain('FC tối ưu');
    }

    // 2. HCHO & CH₂O: C nối 2 H và =O (double)
    for (const f of ['HCHO', 'CH2O', 'CH₂O']) {
      const sol = buildOptimalLewisSolution(f);
      expect(sol.ok, `${f} phải ok:true`).toBe(true);
      expect(sol.isOptimalFC).toBe(true);
      const c = sol.nodes.find((n) => n.el === 'C');
      const o = sol.nodes.find((n) => n.el === 'O');
      const cNbs = getNeighborsOf(c.id, sol.nodes, sol.edges);
      const oNbs = getNeighborsOf(o.id, sol.nodes, sol.edges);
      expect(cNbs.filter((x) => x.neighbor.el === 'H' && x.edge.type === 'single')).toHaveLength(2);
      expect(cNbs.filter((x) => x.neighbor.el === 'O' && x.edge.type === 'double')).toHaveLength(1);
      expect(oNbs.filter((x) => x.neighbor.el === 'H')).toHaveLength(0);
      expect(o.loneE).toBe(4);
      expect(validateLewisStructure(f, { nodes: sol.nodes, edges: sol.edges }).ok).toBe(true);
    }

    // 3. CH₃Cl: C nối 3 H và 1 Cl (single); Cl chỉ có đúng 1 liên kết đơn và 6e tự do
    for (const f of ['CH3Cl', 'CH₃Cl']) {
      const sol = buildOptimalLewisSolution(f);
      expect(sol.ok, `${f} phải ok:true`).toBe(true);
      expect(sol.isOptimalFC).toBe(true);
      const c = sol.nodes.find((n) => n.el === 'C');
      const cl = sol.nodes.find((n) => n.el === 'Cl');
      const cNbs = getNeighborsOf(c.id, sol.nodes, sol.edges);
      const clNbs = getNeighborsOf(cl.id, sol.nodes, sol.edges);
      expect(cNbs.filter((x) => x.neighbor.el === 'H' && x.edge.type === 'single')).toHaveLength(3);
      expect(cNbs.filter((x) => x.neighbor.el === 'Cl' && x.edge.type === 'single')).toHaveLength(1);
      expect(clNbs).toHaveLength(1);
      expect(clNbs[0].edge.type).toBe('single');
      expect(cl.loneE).toBe(6);
      expect(validateLewisStructure(f, { nodes: sol.nodes, edges: sol.edges }).ok).toBe(true);
    }

    // 4. NH₂OH: N nối 2 H và 1 O (single); O nối N và 1 H; tất cả FC = 0
    for (const f of ['NH2OH', 'NH₂OH']) {
      const sol = buildOptimalLewisSolution(f);
      expect(sol.ok, `${f} phải ok:true`).toBe(true);
      expect(sol.isOptimalFC).toBe(true);
      const n = sol.nodes.find((x) => x.el === 'N');
      const o = sol.nodes.find((x) => x.el === 'O');
      const nNbs = getNeighborsOf(n.id, sol.nodes, sol.edges);
      const oNbs = getNeighborsOf(o.id, sol.nodes, sol.edges);
      expect(nNbs.filter((x) => x.neighbor.el === 'H' && x.edge.type === 'single')).toHaveLength(2);
      expect(nNbs.filter((x) => x.neighbor.el === 'O' && x.edge.type === 'single')).toHaveLength(1);
      expect(oNbs.filter((x) => x.neighbor.el === 'H' && x.edge.type === 'single')).toHaveLength(1);
      expect(n.loneE).toBe(2);
      expect(o.loneE).toBe(4);
      expect(sol.formalCharges.every((d) => d.fc === 0)).toBe(true);
      expect(validateLewisStructure(f, { nodes: sol.nodes, edges: sol.edges }).ok).toBe(true);
    }

    // 5. HCOOH: H–C(=O)–O–H (C nối 1 H, 1 =O và 1 –O–H)
    const hcooh = buildOptimalLewisSolution('HCOOH');
    expect(hcooh.ok, hcooh.error).toBe(true);
    expect(hcooh.isOptimalFC).toBe(true);
    const cFormic = hcooh.nodes.find((n) => n.el === 'C');
    const cFormicNbs = getNeighborsOf(cFormic.id, hcooh.nodes, hcooh.edges);
    expect(cFormicNbs.filter((x) => x.neighbor.el === 'H' && x.edge.type === 'single')).toHaveLength(1);
    expect(cFormicNbs.filter((x) => x.neighbor.el === 'O' && x.edge.type === 'double')).toHaveLength(1);
    expect(cFormicNbs.filter((x) => x.neighbor.el === 'O' && x.edge.type === 'single')).toHaveLength(1);
    expect(hcooh.formalCharges.every((d) => d.fc === 0)).toBe(true);
    expect(validateLewisStructure('HCOOH', { nodes: hcooh.nodes, edges: hcooh.edges }).ok).toBe(true);

    // 6. HOCN: H–O–C≡N (O nối H và C; C nối ba với N)
    const hocn = buildOptimalLewisSolution('HOCN');
    expect(hocn.ok, hocn.error).toBe(true);
    expect(hocn.isOptimalFC).toBe(true);
    const cCyanic = hocn.nodes.find((n) => n.el === 'C');
    const oCyanic = hocn.nodes.find((n) => n.el === 'O');
    const cCyanicNbs = getNeighborsOf(cCyanic.id, hocn.nodes, hocn.edges);
    const oCyanicNbs = getNeighborsOf(oCyanic.id, hocn.nodes, hocn.edges);
    expect(oCyanicNbs.filter((x) => x.neighbor.el === 'H' && x.edge.type === 'single')).toHaveLength(1);
    expect(cCyanicNbs.filter((x) => x.neighbor.el === 'O' && x.edge.type === 'single')).toHaveLength(1);
    expect(cCyanicNbs.filter((x) => x.neighbor.el === 'N' && x.edge.type === 'triple')).toHaveLength(1);
    expect(hocn.formalCharges.every((d) => d.fc === 0)).toBe(true);
    expect(validateLewisStructure('HOCN', { nodes: hocn.nodes, edges: hocn.edges }).ok).toBe(true);

    // 7. N₂O₄: trả lỗi thân thiện không chứa câu nội bộ 'mới có' của validateLewisStructure
    for (const f of ['N2O4', 'N₂O₄']) {
      const n2o4 = buildOptimalLewisSolution(f);
      if (!n2o4.ok) {
        expect(typeof n2o4.error).toBe('string');
        expect(n2o4.error.length).toBeGreaterThan(10);
        expect(n2o4.error).not.toContain('mới có');
        expect(n2o4.error).toContain('khung nhiều tâm');
      } else {
        expect(validateLewisStructure(f, { nodes: n2o4.nodes, edges: n2o4.edges }).ok).toBe(true);
      }
    }
  });

  it('hồi quy toàn bộ 43 công thức cộng hóa trị / mở rộng Octet / ion phức và 5 hợp chất ion chuẩn đều đạt ok:true & qua validator', () => {
    const covalentAndIonList = [
      'H2O', 'CO2', 'NH4+', 'SO4^2-', 'CO3^2-', 'NO3-', 'HNO3', 'H2SO4',
      'NO2', 'O3', 'XeF4', 'PCl5', 'SF6', 'BF3', 'ClO3-', 'N2', 'HCN', 'C2H4',
      'CO', 'AlCl3', 'BeCl2', 'N2H4', 'H2O2', 'HOCl', 'HClO2', 'HClO3', 'HClO4',
      'SO2Cl2', 'SOCl2', 'POCl3', 'XeF2', 'ICl', 'NO2-', 'OH-', 'CN-', 'SO3^2-',
      'H2CO3', 'N2O', 'CH2Cl2', 'CHCl3', 'CH3NH2', 'ClF3', 'IF5',
    ];

    for (const formula of covalentAndIonList) {
      const sol = buildOptimalLewisSolution(formula);
      expect(sol.ok, `buildOptimalLewisSolution thất bại trên ${formula}: ${sol.error}`).toBe(true);
      const checked = validateLewisStructure(formula, { nodes: sol.nodes, edges: sol.edges });
      expect(checked.ok, `validateLewisStructure thất bại trên ${formula}: ${checked.feedback}`).toBe(true);
    }

    const ionicList = ['NaCl', 'MgCl2', 'CaO', 'Na2O', 'Al2O3'];
    for (const formula of ionicList) {
      const sol = buildOptimalLewisSolution(formula);
      expect(sol.ok, `buildOptimalLewisSolution thất bại trên hợp chất ion ${formula}`).toBe(true);
      expect(sol.edges.every((e) => e.type === 'ionic')).toBe(true);
      expect(validateLewisStructure(formula, { nodes: sol.nodes, edges: sol.edges }).ok).toBe(true);
    }
  });

  it('validateLewisStructure chấp nhận cấu trúc đủ e & Octet nhưng cảnh báo "khung liên kết có thể chưa đúng" (isOptimalFC:false) khi vẽ sai khung H₂C–OH₂, C=Cl–H hoặc |FC| ≥ 2', () => {
    // 1. CH₃OH vẽ sai kiểu H₂C–OH₂ (C nối 2 H + O, loneE=2, FC=-1; O nối C + 2 H, loneE=2, FC=+1)
    const wrongCh3oh = validateLewisStructure('CH3OH', {
      nodes: [
        { id: 'c', el: 'C', loneE: 2 },
        { id: 'o', el: 'O', loneE: 2 },
        { id: 'h1', el: 'H', loneE: 0 },
        { id: 'h2', el: 'H', loneE: 0 },
        { id: 'h3', el: 'H', loneE: 0 },
        { id: 'h4', el: 'H', loneE: 0 },
      ],
      edges: [
        { id: 'e1', from: 'c', to: 'o', type: 'single' },
        { id: 'e2', from: 'c', to: 'h1', type: 'single' },
        { id: 'e3', from: 'c', to: 'h2', type: 'single' },
        { id: 'e4', from: 'o', to: 'h3', type: 'single' },
        { id: 'e5', from: 'o', to: 'h4', type: 'single' },
      ],
    });
    expect(wrongCh3oh.ok).toBe(true);
    expect(wrongCh3oh.isOptimalFC).toBe(false);
    expect(wrongCh3oh.feedback).toContain('khung liên kết có thể chưa đúng');

    // 2. CH₃Cl vẽ sai kiểu H₂C=Cl–H (Cl mở rộng 10e với loneE=4, tổng bậc LK = 3 khi nối với C và H, FC=0 giả tạo)
    const wrongCh3cl = validateLewisStructure('CH3Cl', {
      nodes: [
        { id: 'c', el: 'C', loneE: 0 },
        { id: 'cl', el: 'Cl', loneE: 4 },
        { id: 'h1', el: 'H', loneE: 0 },
        { id: 'h2', el: 'H', loneE: 0 },
        { id: 'h3', el: 'H', loneE: 0 },
      ],
      edges: [
        { id: 'e1', from: 'c', to: 'cl', type: 'double' },
        { id: 'e2', from: 'c', to: 'h1', type: 'single' },
        { id: 'e3', from: 'c', to: 'h2', type: 'single' },
        { id: 'e4', from: 'cl', to: 'h3', type: 'single' },
      ],
    });
    expect(wrongCh3cl.ok).toBe(true);
    expect(wrongCh3cl.isOptimalFC).toBe(false);
    expect(wrongCh3cl.feedback).toContain('khung liên kết có thể chưa đúng');

    // 3. NH₂OH vẽ sai kiểu N–OH₃ (N: loneE=6, FC=-2; O: 3 H + 1 N, loneE=0, FC=+2)
    const wrongNh2oh = validateLewisStructure('NH2OH', {
      nodes: [
        { id: 'n', el: 'N', loneE: 6 },
        { id: 'o', el: 'O', loneE: 0 },
        { id: 'h1', el: 'H', loneE: 0 },
        { id: 'h2', el: 'H', loneE: 0 },
        { id: 'h3', el: 'H', loneE: 0 },
      ],
      edges: [
        { id: 'e1', from: 'n', to: 'o', type: 'single' },
        { id: 'e2', from: 'o', to: 'h1', type: 'single' },
        { id: 'e3', from: 'o', to: 'h2', type: 'single' },
        { id: 'e4', from: 'o', to: 'h3', type: 'single' },
      ],
    });
    expect(wrongNh2oh.ok).toBe(true);
    expect(wrongNh2oh.isOptimalFC).toBe(false);
    expect(wrongNh2oh.feedback).toContain('khung liên kết có thể chưa đúng');
  });
});
