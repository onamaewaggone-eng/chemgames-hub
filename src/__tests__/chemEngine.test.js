import { describe, it, expect } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  parseFormula,
  calcMolarMass,
  formatUnicodeFormula,
  balanceEquation,
  validateUserBalance,
  getElectronConfig,
  validateOrbitalFill,
  analyzeLewisFormula,
  validateLewisStructure,
  analyzeVsepr,
  getPeriodicElement,
  validatePeriodicOrder,
  PERIODIC_DATA_36,
} from '../utils/chemEngine';
import { ALL_DATA } from '../data';
import BalanceGame from '../components/games/BalanceGame';
import OrbitalGame from '../components/games/OrbitalGame';
import LewisGame from '../components/games/LewisGame';
import PeriodicTrendGame from '../components/games/PeriodicTrendGame/PeriodicTrendGame';
import MoleGame from '../components/games/MoleGame/MoleGame';
import HybridizationGame from '../components/games/HybridizationGame';
import DrillGame from '../components/games/DrillGame';
import NomenclatureGame from '../components/games/NomenclatureGame';
import IsomerGame from '../components/games/IsomerGame';
import IRGame from '../components/games/IRGame';
import LabGame from '../components/games/LabGame';
import ElectroEqGame from '../components/games/ElectroEqGame';
import MetalGame from '../components/games/MetalGame/MetalGame';
import BingoGame from '../components/games/BingoGame';
import QuickCustomQuestionBar, {
  normalizeCustomAnswer,
  parseAcceptedAnswers,
  evaluateCustomQuestionAnswer,
} from '../components/shared/QuickCustomQuestionBar';

describe('ChemEngine Phần 1.1: Formula Parser, Molar Mass & Unicode Normalization', () => {
  it('parse chính xác ngoặc lồng nhau, tinh thể ngậm nước và ion (ASCII & Unicode)', () => {
    const f1 = parseFormula('Ca3(PO4)2');
    expect(f1.valid).toBe(true);
    expect(f1.atoms).toEqual({ Ca: 3, P: 2, O: 8 });
    expect(f1.charge).toBe(0);
    expect(f1.molarMass).toBe(310);
    expect(f1.unicode).toBe('Ca₃(PO₄)₂');

    const f2 = parseFormula('Fe2(SO4)3');
    expect(f2.valid).toBe(true);
    expect(f2.atoms).toEqual({ Fe: 2, S: 3, O: 12 });
    expect(f2.molarMass).toBe(400);
    expect(f2.unicode).toBe('Fe₂(SO₄)₃');

    const f3 = parseFormula('CuSO4.5H2O');
    expect(f3.valid).toBe(true);
    expect(f3.atoms).toEqual({ Cu: 1, S: 1, O: 9, H: 10 });
    expect(f3.molarMass).toBe(250);
    expect(f3.unicode).toBe('CuSO₄·5H₂O');

    const f4 = parseFormula('SO4^2-');
    expect(f4.valid).toBe(true);
    expect(f4.atoms).toEqual({ S: 1, O: 4 });
    expect(f4.charge).toBe(-2);
    expect(f4.molarMass).toBe(96);
    expect(f4.unicode).toBe('SO₄²⁻');

    const f5 = parseFormula('[Cu(NH3)4]2+');
    expect(f5.valid).toBe(true);
    expect(f5.atoms).toEqual({ Cu: 1, N: 4, H: 12 });
    expect(f5.charge).toBe(2);
    expect(f5.molarMass).toBe(132);
    expect(f5.unicode).toBe('[Cu(NH₃)₄]²⁺');

    const f6 = parseFormula('[Cu(NH3)4]SO4');
    expect(f6.valid).toBe(true);
    expect(f6.atoms).toEqual({ Cu: 1, N: 4, H: 12, S: 1, O: 4 });
    expect(f6.charge).toBe(0);
    expect(f6.molarMass).toBe(228);

    const f7 = parseFormula('NH4+');
    expect(f7.valid).toBe(true);
    expect(f7.atoms).toEqual({ N: 1, H: 4 });
    expect(f7.charge).toBe(1);
    expect(f7.unicode).toBe('NH₄⁺');

    const f8 = parseFormula('MnO4-');
    expect(f8.valid).toBe(true);
    expect(f8.atoms).toEqual({ Mn: 1, O: 4 });
    expect(f8.charge).toBe(-1);
    expect(f8.unicode).toBe('MnO₄⁻');

    const f9 = parseFormula('Fe3+');
    expect(f9.valid).toBe(true);
    expect(f9.atoms).toEqual({ Fe: 1 });
    expect(f9.charge).toBe(3);
    expect(f9.unicode).toBe('Fe³⁺');

    expect(calcMolarMass('Fe2(SO4)3')).toBe(400);
    expect(formatUnicodeFormula('KMnO4 + HCl -> KCl + MnCl2 + Cl2 + H2O')).toBe(
      'KMnO₄ + HCl → KCl + MnCl₂ + Cl₂ + H₂O',
    );
  });

  it('trả về valid: false rõ ràng với công thức lỗi hoặc ngoặc không khớp', () => {
    expect(parseFormula('Fe2(SO4').valid).toBe(false);
    expect(parseFormula('Xx2O3').valid).toBe(false);
    expect(parseFormula('').valid).toBe(false);
    expect(Number.isNaN(calcMolarMass('Ca3(PO4'))).toBe(true);
  });
});

describe('ChemEngine Phần 1.2: Cân bằng PTHH Khử Gauss BigInt', () => {
  it('cân bằng chính xác các PTHH oxi hóa – khử quen thuộc & PT ion', () => {
    const r1 = balanceEquation('FeS2 + O2 -> Fe2O3 + SO2');
    expect(r1.valid).toBe(true);
    expect(r1.coeffs).toEqual([4, 11, 2, 8]);

    const r2 = balanceEquation('KMnO4 + HCl -> KCl + MnCl2 + Cl2 + H2O');
    expect(r2.valid).toBe(true);
    expect(r2.coeffs).toEqual([2, 16, 2, 2, 5, 8]);

    const r3 = balanceEquation('Cu + HNO3 -> Cu(NO3)2 + NO + H2O');
    expect(r3.valid).toBe(true);
    expect(r3.coeffs).toEqual([3, 8, 3, 2, 4]);

    const r4 = balanceEquation('MnO4- + Fe2+ + H+ -> Mn2+ + Fe3+ + H2O');
    expect(r4.valid).toBe(true);
    expect(r4.isIonic).toBe(true);
    expect(r4.coeffs).toEqual([1, 5, 8, 1, 5, 4]);
  });

  it('validateUserBalance kiểm tra từng nguyên tố và bắt lỗi chưa tối giản', () => {
    const eq = 'Cu + HNO3 -> Cu(NO3)2 + NO + H2O';
    const good = validateUserBalance(eq, [3, 8, 3, 2, 4]);
    expect(good.ok).toBe(true);
    expect(good.isBalanced).toBe(true);
    expect(good.isSimplified).toBe(true);

    const notSimplified = validateUserBalance(eq, [6, 16, 6, 4, 8]);
    expect(notSimplified.ok).toBe(false);
    expect(notSimplified.isBalanced).toBe(true);
    expect(notSimplified.isSimplified).toBe(false);
    expect(notSimplified.feedback).toContain('tối giản');

    const unbalanced = validateUserBalance(eq, [1, 4, 1, 1, 2]);
    expect(unbalanced.ok).toBe(false);
    expect(unbalanced.isBalanced).toBe(false);
    expect(unbalanced.unbalancedElements.length).toBeGreaterThan(0);
  });
});

describe('ChemEngine Phần 1.3: Cấu hình Electron & Ô lượng tử (Z = 1..36, Cation & Anion)', () => {
  it('tính đúng ngoại lệ Cr, Cu và cation kim loại chuyển tiếp (nhường 4s trước 3d)', () => {
    const cr = getElectronConfig(24, 0);
    expect(cr.shortConfig).toBe('[Ar] 3d⁵ 4s¹');
    expect(cr.unpairedE).toBe(6);

    const cu = getElectronConfig(29, 0);
    expect(cu.shortConfig).toBe('[Ar] 3d¹⁰ 4s¹');
    expect(cu.unpairedE).toBe(1);

    const fe2 = getElectronConfig(26, 2);
    expect(fe2.shortConfig).toBe('[Ar] 3d⁶');
    expect(fe2.subshells['4s']).toBe(0);
    expect(fe2.subshells['3d']).toBe(6);
    expect(fe2.unpairedE).toBe(4);

    const fe3 = getElectronConfig(26, 3);
    expect(fe3.shortConfig).toBe('[Ar] 3d⁵');
    expect(fe3.subshells['4s']).toBe(0);
    expect(fe3.unpairedE).toBe(5);

    const cr3 = getElectronConfig(24, 3);
    expect(cr3.shortConfig).toBe('[Ar] 3d³');
    expect(cr3.subshells['4s']).toBe(0);
    expect(cr3.unpairedE).toBe(3);

    const cu2 = getElectronConfig(29, 2);
    expect(cu2.shortConfig).toBe('[Ar] 3d⁹');
    expect(cu2.unpairedE).toBe(1);

    const o2m = getElectronConfig(8, -2);
    expect(o2m.fullConfig).toBe('1s² 2s² 2p⁶');
    expect(o2m.unpairedE).toBe(0);

    const ga3 = getElectronConfig(31, 3);
    expect(ga3.shortConfig).toBe('[Ar] 3d¹⁰');
    expect(ga3.subshells['4p']).toBe(0);
    expect(ga3.subshells['4s']).toBe(0);
  });

  it('validateOrbitalFill bắt bẫy mất e ở 3d trước 4s, bẫy Z trung hòa và Hund/Pauli', () => {
    // Chuẩn Fe2+
    const okFe2 = validateOrbitalFill(26, 2, { '3d': [2, 1, 1, 1, 1], '4s': [0] }, { compactAr: true });
    expect(okFe2.ok).toBe(true);

    // Bẫy kinh điển: vẫn giữ e trong 4s ([Ar] 3d⁴ 4s²)
    const trap4s = validateOrbitalFill(26, 2, { '3d': [1, 1, 1, 1, 0], '4s': [2] }, { compactAr: true });
    expect(trap4s.ok).toBe(false);
    expect(trap4s.trap).toBe('4s_before_3d');

    // Bẫy quên nhường e (26e cho Fe3+)
    const trapNeutral = validateOrbitalFill(26, 3, { '3d': [2, 1, 1, 1, 1], '4s': [2] }, { compactAr: true });
    expect(trapNeutral.ok).toBe(false);
    expect(trapNeutral.trap).toBe('neutral_atom_trap');

    // Vi phạm quy tắc Hund
    const trapHund = validateOrbitalFill(26, 2, { '3d': [2, 2, 2, 0, 0], '4s': [0] }, { compactAr: true });
    expect(trapHund.ok).toBe(false);
    expect(trapHund.trap).toBe('hund');

    // Vi phạm Pauli
    const trapPauli = validateOrbitalFill(8, -2, { '1s': [2], '2s': [2], '2p': [3, 2, 1] }, { compactAr: false });
    expect(trapPauli.ok).toBe(false);
    expect(trapPauli.trap).toBe('pauli');
  });
});

describe('ChemEngine Phần 1.4: Lewis Structure & Formal Charge', () => {
  it('phân tích đúng V và nguyên tử trung tâm cho H2O, CO2, NH4+, SO4^2-, NO3-, BF3, PCl5, SF6, XeF4', () => {
    expect(analyzeLewisFormula('H2O')).toMatchObject({ valid: true, totalValence: 8, centralElement: 'O' });
    expect(analyzeLewisFormula('CO2')).toMatchObject({ valid: true, totalValence: 16, centralElement: 'C' });
    expect(analyzeLewisFormula('NH4+')).toMatchObject({ valid: true, totalValence: 8, centralElement: 'N', charge: 1 });
    expect(analyzeLewisFormula('SO4^2-')).toMatchObject({ valid: true, totalValence: 32, centralElement: 'S', charge: -2 });
    expect(analyzeLewisFormula('NO3-')).toMatchObject({ valid: true, totalValence: 24, centralElement: 'N', charge: -1 });
    expect(analyzeLewisFormula('BF3')).toMatchObject({ valid: true, totalValence: 24, centralElement: 'B' });
    expect(analyzeLewisFormula('PCl5')).toMatchObject({ valid: true, totalValence: 40, centralElement: 'P' });
    expect(analyzeLewisFormula('SF6')).toMatchObject({ valid: true, totalValence: 48, centralElement: 'S' });
    expect(analyzeLewisFormula('XeF4')).toMatchObject({ valid: true, totalValence: 36, centralElement: 'Xe' });
  });

  it('chấm đúng cấu trúc hợp lệ, mở rộng Octet chu kỳ 3+ và cảnh báo FC chưa tối ưu', () => {
    // H2O
    const h2o = validateLewisStructure('H2O', {
      nodes: [
        { id: 'o', el: 'O', loneE: 4 },
        { id: 'h1', el: 'H', loneE: 0 },
        { id: 'h2', el: 'H', loneE: 0 },
      ],
      edges: [
        { from: 'o', to: 'h1', type: 'single' },
        { from: 'o', to: 'h2', type: 'single' },
      ],
    });
    expect(h2o.ok).toBe(true);
    expect(h2o.isOptimalFC).toBe(true);

    // BF3 (B thiếu octet 6e nhưng FC = 0)
    const bf3Good = validateLewisStructure('BF3', {
      nodes: [
        { id: 'b', el: 'B', loneE: 0 },
        { id: 'f1', el: 'F', loneE: 6 },
        { id: 'f2', el: 'F', loneE: 6 },
        { id: 'f3', el: 'F', loneE: 6 },
      ],
      edges: [
        { from: 'b', to: 'f1', type: 'single' },
        { from: 'b', to: 'f2', type: 'single' },
        { from: 'b', to: 'f3', type: 'single' },
      ],
    });
    expect(bf3Good.ok).toBe(true);

    // BF3 có nối đôi B=F (F mang FC +1) -> bị từ chối
    const bf3Bad = validateLewisStructure('BF3', {
      nodes: [
        { id: 'b', el: 'B', loneE: 0 },
        { id: 'f1', el: 'F', loneE: 4 },
        { id: 'f2', el: 'F', loneE: 6 },
        { id: 'f3', el: 'F', loneE: 6 },
      ],
      edges: [
        { from: 'b', to: 'f1', type: 'double' },
        { from: 'b', to: 'f2', type: 'single' },
        { from: 'b', to: 'f3', type: 'single' },
      ],
    });
    expect(bf3Bad.ok).toBe(false);

    // SO4^2- tối ưu (2 S=O, 2 S-O) vs all-single (cảnh báo FC)
    const so4Optimal = validateLewisStructure('SO4^2-', {
      nodes: [
        { id: 's', el: 'S', loneE: 0 },
        { id: 'o1', el: 'O', loneE: 4 },
        { id: 'o2', el: 'O', loneE: 4 },
        { id: 'o3', el: 'O', loneE: 6 },
        { id: 'o4', el: 'O', loneE: 6 },
      ],
      edges: [
        { from: 's', to: 'o1', type: 'double' },
        { from: 's', to: 'o2', type: 'double' },
        { from: 's', to: 'o3', type: 'single' },
        { from: 's', to: 'o4', type: 'single' },
      ],
    });
    expect(so4Optimal.ok).toBe(true);
    expect(so4Optimal.isOptimalFC).toBe(true);

    const so4SingleOnly = validateLewisStructure('SO4^2-', {
      nodes: [
        { id: 's', el: 'S', loneE: 0 },
        { id: 'o1', el: 'O', loneE: 6 },
        { id: 'o2', el: 'O', loneE: 6 },
        { id: 'o3', el: 'O', loneE: 6 },
        { id: 'o4', el: 'O', loneE: 6 },
      ],
      edges: [
        { from: 's', to: 'o1', type: 'single' },
        { from: 's', to: 'o2', type: 'single' },
        { from: 's', to: 'o3', type: 'single' },
        { from: 's', to: 'o4', type: 'single' },
      ],
    });
    expect(so4SingleOnly.ok).toBe(true);
    expect(so4SingleOnly.isOptimalFC).toBe(false);
    expect(so4SingleOnly.warning).toContain('FC = +2');

    // NO3- vượt quá octet trên N (chu kỳ 2) -> sai!
    const no3Overflow = validateLewisStructure('NO3-', {
      nodes: [
        { id: 'n', el: 'N', loneE: 0 },
        { id: 'o1', el: 'O', loneE: 4 },
        { id: 'o2', el: 'O', loneE: 4 },
        { id: 'o3', el: 'O', loneE: 6 },
      ],
      edges: [
        { from: 'n', to: 'o1', type: 'double' },
        { from: 'n', to: 'o2', type: 'double' },
        { from: 'n', to: 'o3', type: 'single' },
      ],
    });
    expect(no3Overflow.ok).toBe(false);
    expect(no3Overflow.feedback).toContain('chu kỳ ≤ 2');

    // PCl5 & SF6 mở rộng Octet
    const pcl5 = validateLewisStructure('PCl5', {
      nodes: [
        { id: 'p', el: 'P', loneE: 0 },
        { id: 'c1', el: 'Cl', loneE: 6 },
        { id: 'c2', el: 'Cl', loneE: 6 },
        { id: 'c3', el: 'Cl', loneE: 6 },
        { id: 'c4', el: 'Cl', loneE: 6 },
        { id: 'c5', el: 'Cl', loneE: 6 },
      ],
      edges: [
        { from: 'p', to: 'c1', type: 'single' },
        { from: 'p', to: 'c2', type: 'single' },
        { from: 'p', to: 'c3', type: 'single' },
        { from: 'p', to: 'c4', type: 'single' },
        { from: 'p', to: 'c5', type: 'single' },
      ],
    });
    expect(pcl5.ok).toBe(true);

    const sf6 = validateLewisStructure('SF6', {
      nodes: [
        { id: 's', el: 'S', loneE: 0 },
        { id: 'f1', el: 'F', loneE: 6 },
        { id: 'f2', el: 'F', loneE: 6 },
        { id: 'f3', el: 'F', loneE: 6 },
        { id: 'f4', el: 'F', loneE: 6 },
        { id: 'f5', el: 'F', loneE: 6 },
        { id: 'f6', el: 'F', loneE: 6 },
      ],
      edges: [
        { from: 's', to: 'f1', type: 'single' },
        { from: 's', to: 'f2', type: 'single' },
        { from: 's', to: 'f3', type: 'single' },
        { from: 's', to: 'f4', type: 'single' },
        { from: 's', to: 'f5', type: 'single' },
        { from: 's', to: 'f6', type: 'single' },
      ],
    });
    expect(sf6.ok).toBe(true);
  });
});

describe('ChemEngine Phần 1.5 & 1.6: VSEPR & Bảng Tuần Hoàn Z = 1..36', () => {
  it('analyzeVsepr giải đúng cả sp, sp², sp³ (có & không cặp e tự do) và sp³d / sp³d²', () => {
    expect(analyzeVsepr(2, 0)).toMatchObject({ valid: true, hybridization: 'sp', angle: '180°' });
    expect(analyzeVsepr(3, 0)).toMatchObject({ valid: true, hybridization: 'sp²', angle: '120°' });
    expect(analyzeVsepr(4, 0)).toMatchObject({ valid: true, hybridization: 'sp³', angle: '109,5°' });
    expect(analyzeVsepr(3, 1)).toMatchObject({ valid: true, hybridization: 'sp³', angle: '107°' });
    expect(analyzeVsepr(2, 2)).toMatchObject({ valid: true, hybridization: 'sp³', angle: '104,5°' });
    expect(analyzeVsepr('NH3')).toMatchObject({ valid: true, hybridization: 'sp³', angle: '107°' });
    expect(analyzeVsepr('SO2')).toMatchObject({ valid: true, hybridization: 'sp²', lonePairs: 1 });
    expect(analyzeVsepr('PCl5')).toMatchObject({ valid: true, hybridization: 'sp³d' });
    expect(analyzeVsepr('XeF4')).toMatchObject({ valid: true, hybridization: 'sp³d²', lonePairs: 2 });
  });

  it('PERIODIC_DATA_36 đầy đủ Z=1..36 và validatePeriodicOrder xử lý cặp chéo, đồng giá trị & khí hiếm', () => {
    for (let z = 1; z <= 36; z++) {
      const el = getPeriodicElement(z);
      expect(el, `Thiếu nguyên tố Z=${z}`).toBeDefined();
      expect(el.Z).toBe(z);
    }
    expect(Object.keys(PERIODIC_DATA_36)).toHaveLength(36);

    // Chéo góc độ âm điện: K (0.82) < Na (0.93) < Mg (1.31)
    const diagRes = validatePeriodicOrder(['Mg', 'K', 'Na'], 'electronegativity', 'asc', ['K', 'Na', 'Mg']);
    expect(diagRes.ok).toBe(true);

    // Hai nguyên tố bằng nhau độ âm điện (C = 2.55, Se = 2.55)
    const tieRes1 = validatePeriodicOrder(['C', 'Se', 'O'], 'electronegativity', 'asc', ['C', 'Se', 'O']);
    const tieRes2 = validatePeriodicOrder(['C', 'Se', 'O'], 'electronegativity', 'asc', ['Se', 'C', 'O']);
    expect(tieRes1.ok).toBe(true);
    expect(tieRes2.ok).toBe(true);

    // Loại khí hiếm (Ne) khi xét độ âm điện
    const nobleRes = validatePeriodicOrder(['Li', 'Ne', 'F'], 'electronegativity', 'asc', ['Li', 'F']);
    expect(nobleRes.ok).toBe(true);
    expect(nobleRes.excluded).toContain('Ne');
  });
});

describe('ChemEngine Phần 2 & 3: Sandbox Mode 6 Game Thuật Toán & QuickCustomQuestionBar 8 Game còn lại', () => {
  it('QuickCustomQuestionBar chuẩn hóa Unicode/ASCII, nhiều đáp án ; và chấm Đúng/Sai chính xác', () => {
    expect(normalizeCustomAnswer('  Fe₂(SO₄)₃  ')).toBe(normalizeCustomAnswer('Fe2(SO4)3'));
    expect(normalizeCustomAnswer('SO₄²⁻')).toBe(normalizeCustomAnswer('SO4^2-'));
    expect(normalizeCustomAnswer('24,79 L/mol')).toBe(normalizeCustomAnswer('24.79   l/mol'));

    const accepted = parseAcceptedAnswers('ethyl ethanoate; ethyl acetate ;  CH₃COOC₂H₅ ');
    expect(accepted).toHaveLength(3);

    const textQ = {
      id: 'q1',
      prompt: 'Gọi tên CH₃COOC₂H₅',
      acceptedAnswers: accepted,
      options: [],
    };
    expect(evaluateCustomQuestionAnswer(textQ, 'Ethyl   Acetate').ok).toBe(true);
    expect(evaluateCustomQuestionAnswer(textQ, 'CH3COOC2H5').ok).toBe(true);
    expect(evaluateCustomQuestionAnswer(textQ, 'methyl ethanoate').ok).toBe(false);

    const mcQ = {
      id: 'q2',
      prompt: 'Số e độc thân của Fe³⁺',
      acceptedAnswers: ['5'],
      options: ['3', '4', '5', '6'],
      correctOptionIndex: 2,
    };
    expect(evaluateCustomQuestionAnswer(mcQ, 2).ok).toBe(true);
    expect(evaluateCustomQuestionAnswer(mcQ, 1).ok).toBe(false);
  });

  it('tất cả 6 game thuật toán đều render thanh [Theo bài học KNTT] | [Bài tập Tự do]', () => {
    const commonProps = {
      onScore: () => {},
      soundEnabled: false,
      teacherMode: false,
      globalStreak: 0,
      onResetFilter: () => {},
    };

    const gMap = (id) => ALL_DATA.filter((x) => x.gameId === id);

    const htmlBal = renderToStaticMarkup(React.createElement(BalanceGame, { ...commonProps, items: gMap('balance') }));
    expect(htmlBal).toContain('data-testid="balance-mode-kntt"');
    expect(htmlBal).toContain('data-testid="balance-mode-sandbox"');

    const htmlOrb = renderToStaticMarkup(React.createElement(OrbitalGame, { ...commonProps, items: gMap('orbital') }));
    expect(htmlOrb).toContain('data-testid="orbital-mode-kntt"');
    expect(htmlOrb).toContain('data-testid="orbital-mode-sandbox"');

    const htmlLew = renderToStaticMarkup(React.createElement(LewisGame, { ...commonProps, items: gMap('lewis') }));
    expect(htmlLew).toContain('data-testid="lewis-mode-kntt"');
    expect(htmlLew).toContain('data-testid="lewis-mode-sandbox"');

    const htmlPt = renderToStaticMarkup(React.createElement(PeriodicTrendGame, { ...commonProps, items: gMap('periodic_trend') }));
    expect(htmlPt).toContain('data-testid="periodic-mode-kntt"');
    expect(htmlPt).toContain('data-testid="periodic-mode-sandbox"');

    const htmlMole = renderToStaticMarkup(React.createElement(MoleGame, { ...commonProps, items: gMap('mole') }));
    expect(htmlMole).toContain('data-testid="mole-mode-kntt"');
    expect(htmlMole).toContain('data-testid="mole-mode-sandbox"');

    const htmlHyb = renderToStaticMarkup(React.createElement(HybridizationGame, { ...commonProps, items: gMap('hybridization'), initialTab: 'practice' }));
    expect(htmlHyb).toContain('data-testid="hyb-mode-kntt"');
    expect(htmlHyb).toContain('data-testid="hyb-mode-sandbox"');
  });

  it('8 game còn lại tích hợp QuickCustomQuestionBar (ẩn với HS khóa link, hiện với Giáo viên)', () => {
    const studentHtml = renderToStaticMarkup(
      React.createElement(QuickCustomQuestionBar, {
        gameId: 'drill',
        gameTitle: 'Luyện nhanh trọng tâm',
        teacherMode: false,
        isTeacher: false,
        onScore: () => {},
      }),
    );
    expect(studentHtml).toBe('');

    const teacherBarHtml = renderToStaticMarkup(
      React.createElement(QuickCustomQuestionBar, {
        gameId: 'drill',
        gameTitle: 'Luyện nhanh trọng tâm',
        teacherMode: false,
        isTeacher: true,
        onScore: () => {},
      }),
    );
    expect(teacherBarHtml).toContain('data-testid="quick-custom-open-btn"');

    const gMap = (id) => ALL_DATA.filter((x) => x.gameId === id);
    const teacherProps = {
      onScore: () => {},
      soundEnabled: false,
      teacherMode: true,
      isTeacher: true,
      globalStreak: 0,
      onResetFilter: () => {},
    };

    const comps = [
      [DrillGame, 'drill'],
      [NomenclatureGame, 'nomenclature'],
      [IsomerGame, 'isomer'],
      [IRGame, 'ir'],
      [LabGame, 'lab'],
      [ElectroEqGame, 'electro_eq'],
      [MetalGame, 'metal'],
      [BingoGame, 'bingo'],
    ];
    for (const [Comp, id] of comps) {
      const html = renderToStaticMarkup(React.createElement(Comp, { ...teacherProps, items: gMap(id) }));
      expect(html, `Game ${id} phải hiển thị nút Tạo câu tự do cho Giáo viên`).toContain('data-testid="quick-custom-open-btn"');
    }
  });
});
