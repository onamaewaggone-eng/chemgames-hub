import { describe, it, expect } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  calcMolarMass,
  formatUnicodeFormula,
  balanceEquation,
  validateUserBalance,
  getElectronConfig,
  validateOrbitalFill,
  validateLewisStructure,
  buildOptimalLewisSolution,
  analyzeVsepr,
  validatePeriodicOrder,
  isPeriodicElementEligible,
} from '../utils/chemEngine';

import { ALL_DATA } from '../data';
import MoleGame, { computeSandboxMoleProblem } from '../components/games/MoleGame/MoleGame';
import BalanceGame from '../components/games/BalanceGame';
import OrbitalGame from '../components/games/OrbitalGame';
import LewisGame from '../components/games/LewisGame';
import PeriodicTrendGame from '../components/games/PeriodicTrendGame/PeriodicTrendGame';
import HybridizationGame from '../components/games/HybridizationGame';
import QuickCustomQuestionBar, {
  evaluateCustomQuestionAnswer,
  parseAcceptedAnswers,
} from '../components/shared/QuickCustomQuestionBar';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const readText = (relPath) => readFileSync(resolve(ROOT, relPath), 'utf8');

describe('Audit Phần 3 — Kiểm thử biên & logic Sandbox 6 game thuật toán', () => {
  it('Balance: từ chối PT vô lý, bắt lỗi chưa tối giản và hiểu ô trống là hệ số 1', () => {
    const impossible = balanceEquation('H2 + O2 -> CO2');
    expect(impossible.valid).toBe(false);
    expect(impossible.error).toMatch(/Carbon|C|thiếu/i);

    const notSimplified = validateUserBalance('H2 + Cl2 -> HCl', [2, 2, 4]);
    expect(notSimplified.ok).toBe(false);
    expect(notSimplified.isBalanced).toBe(true);
    expect(notSimplified.isSimplified).toBe(false);

    // Để trống ô hệ số ('', null, undefined) được tính là 1
    const blankOnes = validateUserBalance('H2 + Cl2 -> HCl', ['', '', 2]);
    expect(blankOnes.ok).toBe(true);

    const blankIonicOnes = validateUserBalance('MnO4- + Fe2+ + H+ -> Mn2+ + Fe3+ + H2O', [undefined, 5, 8, null, 5, 4]);
    expect(blankIonicOnes.ok).toBe(true);

    // Nhập explicit 0 hoặc âm phải bị từ chối
    const zeroCoeff = validateUserBalance('H2 + Cl2 -> HCl', [0, 1, 2]);
    expect(zeroCoeff.ok).toBe(false);
  });

  it('Orbital: chặn Z - charge <= 0 và > 36, xử lý chuẩn Fe²⁺, Fe³⁺, Cr³⁺, Cu²⁺', () => {
    expect(getElectronConfig(1, 1).valid).toBe(false); // H⁺: 0e
    expect(getElectronConfig(1, 2).valid).toBe(false); // -1e
    expect(getElectronConfig(2, 3).valid).toBe(false); // -1e
    expect(getElectronConfig(36, -1).valid).toBe(false); // 37e (> 36)
    expect(getElectronConfig(37, 0).valid).toBe(false); // Z > 36

    expect(getElectronConfig(26, 2)).toMatchObject({ valid: true, shortConfig: '[Ar] 3d⁶', unpairedE: 4 });
    expect(getElectronConfig(26, 3)).toMatchObject({ valid: true, shortConfig: '[Ar] 3d⁵', unpairedE: 5 });
    expect(getElectronConfig(24, 3)).toMatchObject({ valid: true, shortConfig: '[Ar] 3d³', unpairedE: 3 });
    expect(getElectronConfig(29, 2)).toMatchObject({ valid: true, shortConfig: '[Ar] 3d⁹', unpairedE: 1 });

    // Bẫy 4s trước 3d khi điền Fe²⁺ (còn 2e trên 4s thay vì bứt sạch 4s)
    const trapFe2 = validateOrbitalFill(26, 2, {
      '3d': [2, 1, 1, 0, 0],
      '4s': [2],
    }, { compactAr: true });
    expect(trapFe2.ok).toBe(false);
    expect(trapFe2.trap).toBe('4s_before_3d');
  });

  it('PeriodicTrend: khóa/cảnh báo khí hiếm khi xét χ, Acid, Base, Kim loại và chặn < 2 nguyên tố có số liệu', () => {
    expect(isPeriodicElementEligible('He', 'electronegativity')).toBe(false);
    expect(isPeriodicElementEligible('Ne', 'acid_strength')).toBe(false);
    expect(isPeriodicElementEligible('Ar', 'base_strength')).toBe(false);
    expect(isPeriodicElementEligible('Kr', 'metal')).toBe(false);
    expect(isPeriodicElementEligible('Fe', 'acid_strength')).toBe(false);
    expect(isPeriodicElementEligible('Ne', 'atomicRadius')).toBe(true);

    // Chỉ chọn toàn khí hiếm cho χ KHÔNG được pass nhầm ok: true
    const onlyNoble = validatePeriodicOrder(['Ne', 'Ar'], 'electronegativity', 'asc', ['Ne', 'Ar']);
    expect(onlyNoble.ok).toBe(false);
    expect(onlyNoble.expectedOrder).toEqual([]);

    // Chỉ có 1 nguyên tố có χ không đủ để so sánh
    const singleComparable = validatePeriodicOrder(['Na', 'Ne'], 'electronegativity', 'asc', ['Na']);
    expect(singleComparable.ok).toBe(false);

    // Tập hợp có >= 2 nguyên tố hợp lệ kèm khí hiếm vẫn chấm đúng và ghi nhận excluded
    const mixed = validatePeriodicOrder(['O', 'Ne', 'F'], 'electronegativity', 'asc', ['O', 'F']);
    expect(mixed.ok).toBe(true);
    expect(mixed.excluded).toEqual(['Ne']);
    expect(mixed.expectedOrder).toEqual(['O', 'F']);
  });

  it('Mole: tính đúng CuSO4.5H2O, Fe2(SO4)3 và chặn dữ kiện <= 0 hoặc C% >= 100%', () => {
    expect(calcMolarMass('CuSO4.5H2O')).toBe(250);
    expect(calcMolarMass('Fe2(SO4)3')).toBe(400);
    expect(formatUnicodeFormula('CuSO4.5H2O')).toBe('CuSO₄·5H₂O');

    const okHydrate = computeSandboxMoleProblem({
      formula: 'CuSO4.5H2O',
      taskType: 'mass_to_mol',
      param1: '25',
    });
    expect(okHydrate.valid).toBe(true);
    expect(okHydrate.expected).toBe(0.1);
    expect(okHydrate.unit).toBe('mol');

    // Biên <= 0
    expect(computeSandboxMoleProblem({ formula: 'H2SO4', taskType: 'mass_to_mol', param1: '0' }).valid).toBe(false);
    expect(computeSandboxMoleProblem({ formula: 'H2SO4', taskType: 'mol_to_mass', param1: '-2' }).valid).toBe(false);
    expect(computeSandboxMoleProblem({ formula: 'CO2', taskType: 'gas_dkc', param1: '0' }).valid).toBe(false);
    expect(computeSandboxMoleProblem({ formula: 'NaOH', taskType: 'c_molar', param1: '4', param2: '0' }).valid).toBe(false);

    // Biên m_ct >= m_dd (C% >= 100%)
    const equalMass = computeSandboxMoleProblem({ formula: 'NaCl', taskType: 'c_percent', param1: '50', param2: '50' });
    expect(equalMass.valid).toBe(false);
    expect(equalMass.error).toContain('100%');

    const overMass = computeSandboxMoleProblem({ formula: 'NaCl', taskType: 'c_percent', param1: '80', param2: '50' });
    expect(overMass.valid).toBe(false);
  });

  it('Hybridization VSEPR: hỗ trợ đủ SN = 2..6 và báo lỗi rõ với m = 0, SN = 7, phân tử 2 nguyên tử', () => {
    const cases = ['BeCl2', 'BF3', 'SO2', 'CH4', 'NH3', 'H2O', 'PCl5', 'SF6', 'XeF4'];
    for (const f of cases) {
      const r = analyzeVsepr(f);
      expect(r.valid, `VSEPR phải hợp lệ cho ${f}`).toBe(true);
      expect(r.stericNumber).toBeGreaterThanOrEqual(2);
      expect(r.stericNumber).toBeLessThanOrEqual(6);
    }

    expect(analyzeVsepr(4, 1)).toMatchObject({ valid: true, notation: 'AX₄E', stericNumber: 5 });
    expect(analyzeVsepr(3, 2)).toMatchObject({ valid: true, notation: 'AX₃E₂', stericNumber: 5 });
    expect(analyzeVsepr(2, 3)).toMatchObject({ valid: true, notation: 'AX₂E₃', stericNumber: 5 });
    expect(analyzeVsepr(5, 1)).toMatchObject({ valid: true, notation: 'AX₅E', stericNumber: 6 });

    expect(analyzeVsepr(0, 2).valid).toBe(false);
    expect(analyzeVsepr(6, 1).valid).toBe(false);
    expect(analyzeVsepr(1, 0).valid).toBe(false);
    expect(analyzeVsepr('HCl').valid).toBe(false);
  });

  it('Lewis Sandbox: buildOptimalLewisSolution sinh đáp án đạt validateLewisStructure trên ≥ 15 phân tử/ion', () => {
    const species = [
      'H2O', 'CO2', 'NH3', 'NH4+', 'SO4^2-', 'NO2-', 'NO3-', 'HCN',
      'BF3', 'BeCl2', 'CO', 'PCl5', 'SF6', 'XeF4', 'C2H4', 'C2H2', 'H2SO4', 'HNO3',
    ];
    for (const f of species) {
      const sol = buildOptimalLewisSolution(f);
      expect(sol.ok, `buildOptimalLewisSolution thất bại cho ${f}: ${sol.error || sol.feedback}`).toBe(true);
      const checked = validateLewisStructure(f, { nodes: sol.nodes, edges: sol.edges });
      expect(checked.ok, `validateLewisStructure thất bại cho ${f}: ${checked.feedback}`).toBe(true);
      expect(checked.isOptimalFC, `FC chưa tối ưu cho ${f}: ${checked.warning}`).toBe(true);
    }
  });
});

describe('Audit Đồng bộ nút GV, Bộ đếm & QuickCustomQuestionBar trên 14 game', () => {
  it('6 game thuật toán đều khóa nút Đáp án mẫu Sandbox sau teacherMode === true & có nút Làm lại', () => {
    const gateChecks = [
      ['src/components/games/BalanceGame.jsx', 'balance-sandbox-solve-btn', 'balance-sandbox-reset-btn'],
      ['src/components/games/OrbitalGame.jsx', 'orbital-sandbox-solve-btn', 'orbital-sandbox-reset-btn'],
      ['src/components/games/LewisGame.jsx', 'lewis-sandbox-solve-btn', 'lewis-sandbox-reset-btn'],
      ['src/components/games/PeriodicTrendGame/PeriodicTrendGame.jsx', 'periodic-sandbox-solve-btn', 'periodic-sandbox-reset-btn'],
      ['src/components/games/MoleGame/MoleGame.jsx', 'mole-sandbox-solve-btn', 'mole-sandbox-reset-btn'],
      ['src/components/games/HybridizationGame.jsx', 'hyb-sandbox-solve-btn', 'hyb-sandbox-reset-btn'],
    ];

    for (const [relPath, solveId, resetId] of gateChecks) {
      const src = readText(relPath);
      expect(src, `${relPath} thiếu nút ${resetId}`).toContain(resetId);
      expect(src, `${relPath} thiếu nút ${solveId}`).toContain(solveId);
      expect(src).toMatch(/(teacherMode|!isSandbox\s*\|\|\s*teacherMode)\s*\)*\s*&&/);
      // Kiểm tra không nhúng cú pháp LaTeX $...$ (loại trừ template string ${...})
      expect(src).not.toMatch(/\$(?!\{)[^$\n]+\$/);
    }

    // LewisGame phải dùng effectiveMol.totalValence thay vì mol.totalValence trên bộ đếm canvas
    const lewisSrc = readText('src/components/games/LewisGame.jsx');
    expect(lewisSrc).toContain('placedElectrons}/{effectiveMol.totalValence}');
    expect(lewisSrc).toContain('lewis-sandbox-autolone-btn');
    expect(lewisSrc).toContain('lewis-sandbox-quota-btn');
    expect(lewisSrc).not.toContain('if (enforceQuota) {');
  });

  it('QuickCustomQuestionBar chuyển đổi công thức nhúng sang Unicode, chấm dấu ; và có Đáp án mẫu theo teacherMode', () => {
    expect(formatUnicodeFormula('Gọi tên CH3COOC2H5 hoặc So sánh Fe2+ và Fe3+')).toBe(
      'Gọi tên CH₃COOC₂H₅ hoặc So sánh Fe²⁺ và Fe³⁺',
    );
    expect(formatUnicodeFormula('Dung dịch H2SO4 phản ứng Ba2+ cho BaSO4↓.')).toBe(
      'Dung dịch H₂SO₄ phản ứng Ba²⁺ cho BaSO₄↓.',
    );
    expect(formatUnicodeFormula('Gọi tên 2-methylbutane và butan-2-ol')).toBe(
      'Gọi tên 2-methylbutane và butan-2-ol',
    );

    const accepted = parseAcceptedAnswers('SO4^2-; ion sulfate');
    const q = { id: 'custom_1', prompt: 'Anion tạo kết tủa với Ba²⁺?', acceptedAnswers: accepted, options: [] };
    const res = evaluateCustomQuestionAnswer(q, 'SO₄²⁻');
    expect(res.ok).toBe(true);
    expect(res.expectedDisplay).toContain('SO₄²⁻');

    const qcSrc = readText('src/components/shared/QuickCustomQuestionBar.jsx');
    expect(qcSrc).toContain('quick-custom-solve-btn');
    expect(qcSrc).toContain('quick-custom-reset-btn');
    expect(qcSrc).toContain('quick-custom-sample-answer');
    expect(qcSrc).toMatch(/teacherMode\s*&&\s*\(\s*<button[\s\S]*quick-custom-solve-btn/);

    // Kiểm tra render SSR cho toàn bộ 6 game thuật toán dưới dạng teacherMode=true/false không lỗi & không chứa LaTeX
    const gMap = (id) => ALL_DATA.filter((x) => x.gameId === id);
    const props = { onScore: () => {}, soundEnabled: false, teacherMode: true, globalStreak: 0, onResetFilter: () => {} };
    for (const [Comp, id] of [
      [BalanceGame, 'balance'],
      [OrbitalGame, 'orbital'],
      [LewisGame, 'lewis'],
      [PeriodicTrendGame, 'periodic_trend'],
      [MoleGame, 'mole'],
      [HybridizationGame, 'hybridization'],
    ]) {
      const html = renderToStaticMarkup(React.createElement(Comp, { ...props, items: gMap(id) }));
      expect(html.length).toBeGreaterThan(100);
      expect(html).not.toMatch(/\$[^$]+\$/);
    }

    // Kiểm tra QuickCustomQuestionBar SSR
    const qcHtml = renderToStaticMarkup(
      React.createElement(QuickCustomQuestionBar, {
        gameId: 'nomenclature',
        gameTitle: 'Danh pháp hóa học',
        teacherMode: true,
        isTeacher: true,
        onScore: () => {},
      }),
    );
    expect(qcHtml).toContain('quick-custom-open-btn');
  });
});
