import { describe, expect, it } from 'vitest';
import {
  DATA_BALANCE,
  DATA_BALANCE_GRADE_8,
  DATA_BALANCE_GRADE_9,
  DATA_BALANCE_GRADE_10,
  DATA_BALANCE_GRADE_11,
  DATA_BALANCE_GRADE_12,
  DATA_BALANCE_SYMBOLIC,
  SYMBOLIC_EQUATIONS,
  SYMBOLIC_SUB_FILTERS,
  DIFFICULTY_LEVEL_META,
  BALANCE_GRADE_PILLS,
  BALANCE_TYPE_PILLS,
  OXIDATION_FORMAT_REGEX,
  validateOxidationInput,
  getEquationCanonicalKey,
} from '../data/balancingData';
import { isSymbolicExprEqual, evalSimpleAlgebra } from '../components/games/SymbolicBalanceCard';
import { gcd, gcdArray } from '../utils/helpers';

const LATEX_OR_HEX_REGEX = /\\frac|\\rightarrow|\\text|[$]|#[0-9a-fA-F]{3,6}\b/;

describe('DATA_BALANCE integrity & curriculum standards (Grades 8–12)', () => {
  it('has expected grade counts and unique IDs with 103 integer + 19 symbolic equations', () => {
    expect(BALANCE_GRADE_PILLS.map((p) => p.id)).toEqual(['all', '8', '9', '10', '11', '12']);
    expect(BALANCE_TYPE_PILLS.map((p) => p.id)).toEqual(['all', 'normal', 'redox', 'symbolic']);
    expect(SYMBOLIC_SUB_FILTERS.map((p) => p.id)).toEqual(['all', 'basic_var', 'multi_step']);

    expect(DATA_BALANCE_GRADE_8).toHaveLength(24);
    expect(DATA_BALANCE_GRADE_9.length).toBeGreaterThanOrEqual(12);
    expect(DATA_BALANCE_GRADE_10).toHaveLength(53);
    expect(DATA_BALANCE_GRADE_11).toHaveLength(16);
    expect(DATA_BALANCE_GRADE_12).toHaveLength(16);
    expect(DATA_BALANCE.length).toBe(
      DATA_BALANCE_GRADE_8.length +
        DATA_BALANCE_GRADE_9.length +
        DATA_BALANCE_GRADE_10.length +
        DATA_BALANCE_GRADE_11.length +
        DATA_BALANCE_GRADE_12.length,
    );
    expect(DATA_BALANCE_SYMBOLIC).toHaveLength(19);
    expect(SYMBOLIC_EQUATIONS).toHaveLength(19);

    // Kiểm tra mỗi Dạng 1 → Dạng 5 trong Lớp 10 đều có tối thiểu 7 câu
    const g10Redox = DATA_BALANCE_GRADE_10.filter((x) => x.isRedox);
    for (const cat of ['basic_sub', 'dual_role', 'separate_env', 'disproportionation', 'intramolecular']) {
      const count = g10Redox.filter((x) => x.redoxCategory === cat).length;
      expect(count, `Dạng ${cat} ở Lớp 10 phải >= 7 câu`).toBeGreaterThanOrEqual(7);
    }

    // Kiểm tra thứ tự dễ → khó Lớp 10, đủ 8 câu Cơ bản, Fe₃O₄ + HNO₃, K₂SO₃ + KMnO₄ + KHSO₄ & tỉ lệ Cl₂ + KOH = 1 : 5
    expect(DATA_BALANCE_GRADE_10.slice(0, 5).map((x) => x.id)).toEqual([
      'bal_10_1',
      'bal_10_8',
      'bal_10_3',
      'bal_10_9',
      'bal_10_19',
    ]);
    expect(DATA_BALANCE_GRADE_10.filter((x) => x.difficulty <= 2)).toHaveLength(8);
    const fe3o4 = DATA_BALANCE_GRADE_10.find((x) => x.id === 'bal_10_23');
    expect(fe3o4).toBeDefined();
    expect(fe3o4.answerCoeffs).toEqual([3, 28, 9, 1, 14]);
    const khso4Eq = DATA_BALANCE_GRADE_10.find((x) => x.id === 'bal_10_50');
    expect(khso4Eq).toBeDefined();
    expect(khso4Eq.answerCoeffs).toEqual([5, 2, 6, 9, 2, 3]);
    expect(khso4Eq.stepByStepHint.join(' ')).toContain('12 + a = 2b');
    const cl2Koh = DATA_BALANCE_GRADE_10.find((x) => x.id === 'bal_10_10');
    expect(cl2Koh.misconception).toContain('1 : 5');
    expect(cl2Koh.redoxData.roleSummary).toContain('1 : 5');

    const ids = [...DATA_BALANCE, ...DATA_BALANCE_SYMBOLIC].map((eq) => eq.id);
    expect(new Set(ids).size).toBe(DATA_BALANCE.length + DATA_BALANCE_SYMBOLIC.length);
  });

  it('uses valid grades (8..12), chapters, Unicode-only text (0 LaTeX), and balanced minimal answerCoeffs', () => {
    for (const eq of DATA_BALANCE) {
      expect(eq.gameId).toBe('balance');
      expect([8, 9, 10, 11, 12]).toContain(eq.grade);
      expect(typeof eq.chapterId).toBe('string');
      expect(eq.chapterId.length).toBeGreaterThan(0);
      expect(typeof eq.chapter).toBe('string');
      expect(eq.chapter.length).toBeGreaterThan(0);
      expect(typeof eq.isRedox).toBe('boolean');

      // Check Unicode-only (no LaTeX or raw hex in data strings)
      const textFields = [
        eq.title,
        eq.coreExplanation,
        ...(eq.stepByStepHint || []),
        ...eq.reactants.map((r) => r.f),
        ...eq.products.map((p) => p.f),
      ];
      for (const txt of textFields) {
        expect(txt).not.toMatch(LATEX_OR_HEX_REGEX);
      }

      // Check answerCoeffs validity & minimal integers
      const totalTerms = eq.reactants.length + eq.products.length;
      expect(eq.answerCoeffs).toHaveLength(totalTerms);
      for (const c of eq.answerCoeffs) {
        expect(Number.isInteger(c)).toBe(true);
        expect(c).toBeGreaterThan(0);
      }
      expect(gcdArray(eq.answerCoeffs)).toBe(1);

      // Atom conservation check across every element
      const leftCounts = {};
      eq.reactants.forEach((term, idx) => {
        const coeff = eq.answerCoeffs[idx];
        for (const [el, count] of Object.entries(term.a)) {
          leftCounts[el] = (leftCounts[el] || 0) + count * coeff;
        }
      });

      const rightCounts = {};
      eq.products.forEach((term, idx) => {
        const coeff = eq.answerCoeffs[eq.reactants.length + idx];
        for (const [el, count] of Object.entries(term.a)) {
          rightCounts[el] = (rightCounts[el] || 0) + count * coeff;
        }
      });

      expect(rightCounts).toEqual(leftCounts);
    }
  });

  it('has 69 redox equations (Grades 10–12) with valid GDPT 2018 redoxData and balanced electron transfer', () => {
    const redoxEqs = DATA_BALANCE.filter((eq) => eq.isRedox);
    expect(redoxEqs).toHaveLength(69);

    for (const eq of redoxEqs) {
      expect([10, 11, 12]).toContain(eq.grade);
      expect(eq.redoxData).toBeDefined();

      const { oxidation, reduction, tokens, reductant, oxidant, roleOptions } = eq.redoxData;
      expect(typeof reductant).toBe('string');
      expect(typeof oxidant).toBe('string');
      expect(roleOptions).toContain(reductant);
      expect(roleOptions).toContain(oxidant);

      // Electron balance and minimal multipliers
      expect(oxidation.eCount).toBeGreaterThan(0);
      expect(reduction.eCount).toBeGreaterThan(0);
      expect(oxidation.multiplier).toBeGreaterThan(0);
      expect(reduction.multiplier).toBeGreaterThan(0);
      expect(gcd(oxidation.multiplier, reduction.multiplier)).toBe(1);
      expect(oxidation.multiplier * oxidation.eCount).toBe(
        reduction.multiplier * reduction.eCount
      );

      // Oxidation states use GDPT 2018 sign-before-number notation
      for (const termTokens of Object.values(tokens)) {
        for (const tok of termTokens) {
          if (tok.expectedOx !== undefined) {
            expect(tok.expectedOx).toMatch(OXIDATION_FORMAT_REGEX);
          }
          expect(tok.text).not.toMatch(LATEX_OR_HEX_REGEX);
        }
      }

      // Every applied coefficient matches answerCoeffs
      const allApply = [...(oxidation.applyCoeffs || []), ...(reduction.applyCoeffs || [])];
      expect(allApply.length).toBeGreaterThan(0);
      for (const item of allApply) {
        const ansIdx =
          item.side === 'r' ? item.index : eq.reactants.length + item.index;
        expect(eq.answerCoeffs[ansIdx]).toBe(item.coeff);
      }
    }
  });
});

describe('validateOxidationInput (GDPT 2018 sign-before-number convention)', () => {
  it('flags ion notation like 2+ or 3- with specific pedagogical guidance', () => {
    const res1 = validateOxidationInput('2+', '+2');
    expect(res1.ok).toBe(false);
    expect(res1.status).toBe('ion_style');
    expect(res1.msg).toContain('+2');

    const res2 = validateOxidationInput('2-', '-2');
    expect(res2.ok).toBe(false);
    expect(res2.status).toBe('ion_style');
  });

  it('flags missing + sign on positive oxidation numbers', () => {
    const res = validateOxidationInput('2', '+2');
    expect(res.ok).toBe(false);
    expect(res.status).toBe('missing_sign');
    expect(res.msg).toContain('+2');
  });

  it('flags +0 or -0 as invalid zero notation', () => {
    const res = validateOxidationInput('+0', '0');
    expect(res.ok).toBe(false);
    expect(res.status).toBe('zero_sign');
  });

  it('accepts valid GDPT 2018 oxidation numbers including fractional +8/3', () => {
    expect(validateOxidationInput('+2', '+2').ok).toBe(true);
    expect(validateOxidationInput('-2', '-2').ok).toBe(true);
    expect(validateOxidationInput('0', '0').ok).toBe(true);
    expect(validateOxidationInput('+8/3', '+8/3').ok).toBe(true);
  });
});

describe('Deduplication & Symbolic Equations (Dạng 6: ẩn x, y, n)', () => {
  it('ensures zero duplicate chemical equations within the same grade (regardless of species order)', () => {
    const seenByGrade = new Set();
    for (const eq of [...DATA_BALANCE, ...DATA_BALANCE_SYMBOLIC]) {
      const key = `${eq.grade}|${getEquationCanonicalKey(eq)}`;
      expect(seenByGrade.has(key), `Trùng PTHH trong Lớp ${eq.grade}: ${eq.id} (${eq.title})`).toBe(false);
      seenByGrade.add(key);
    }
  });

  it('validates all 19 symbolic equations (13 basic_var + 6 multi_step) with automated atom conservation across multiple (x, y, n) tuples', () => {
    expect(DATA_BALANCE_SYMBOLIC).toHaveLength(19);
    const basicVars = DATA_BALANCE_SYMBOLIC.filter((eq) => eq.symbolicSubType === 'basic_var');
    const multiSteps = DATA_BALANCE_SYMBOLIC.filter((eq) => eq.symbolicSubType === 'multi_step');
    expect(basicVars).toHaveLength(13);
    expect(multiSteps).toHaveLength(6);

    const varTuples = [
      { x: 3, y: 4, n: 2 },
      { x: 2, y: 3, n: 3 },
      { x: 5, y: 2, n: 1 },
      { x: 4, y: 5, n: 3 },
    ];

    for (const eq of DATA_BALANCE_SYMBOLIC) {
      expect(eq.isSymbolic).toBe(true);
      expect(DIFFICULTY_LEVEL_META[eq.levelTag]).toBeDefined();
      expect(eq.symbolicCoeffs).toHaveLength(eq.reactants.length + eq.products.length);
      expect(eq.symbolicAtomChecks.length).toBeGreaterThanOrEqual(3);
      expect(eq.environmentNote.length).toBeGreaterThan(10);
      expect(new Set(eq.symbolicBank).size, `${eq.id} symbolicBank có phần tử trùng`).toBe(eq.symbolicBank.length);

      // Kiểm tra Unicode-only (0 LaTeX)
      const texts = [
        eq.title,
        eq.environmentNote,
        eq.coreExplanation,
        ...(eq.stepByStepHint || []),
        ...eq.symbolicCoeffs,
        ...(eq.twoMethodsGuide?.method1 || []),
        ...(eq.twoMethodsGuide?.method2 || []),
      ];
      for (const txt of texts) {
        expect(txt).not.toMatch(LATEX_OR_HEX_REGEX);
      }

      if (eq.symbolicSubType === 'multi_step') {
        expect(eq.ratioNote).toBeTruthy();
        expect(eq.twoMethodsGuide?.method1?.length).toBeGreaterThanOrEqual(2);
        expect(eq.twoMethodsGuide?.method2?.length).toBeGreaterThanOrEqual(2);
      }

      // Thay nhiều bộ số nguyên dương (x, y, n) để kiểm chứng bảo toàn 100% nguyên tố
      for (const vars of varTuples) {
        const leftCounts = {};
        const rightCounts = {};
        eq.reactants.forEach((term, idx) => {
          const coeffVal = evalSimpleAlgebra(eq.symbolicCoeffs[idx], vars);
          expect(Number.isFinite(coeffVal), `${eq.id} r[${idx}] coeff NaN`).toBe(true);
          for (const [el, countExpr] of Object.entries(term.symA || {})) {
            const atomCnt = evalSimpleAlgebra(countExpr, vars);
            expect(Number.isFinite(atomCnt), `${eq.id} r[${idx}].symA.${el} NaN`).toBe(true);
            leftCounts[el] = (leftCounts[el] || 0) + coeffVal * atomCnt;
          }
        });
        eq.products.forEach((term, idx) => {
          const coeffVal = evalSimpleAlgebra(eq.symbolicCoeffs[eq.reactants.length + idx], vars);
          expect(Number.isFinite(coeffVal), `${eq.id} p[${idx}] coeff NaN`).toBe(true);
          for (const [el, countExpr] of Object.entries(term.symA || {})) {
            const atomCnt = evalSimpleAlgebra(countExpr, vars);
            expect(Number.isFinite(atomCnt), `${eq.id} p[${idx}].symA.${el} NaN`).toBe(true);
            rightCounts[el] = (rightCounts[el] || 0) + coeffVal * atomCnt;
          }
        });
        expect(rightCounts, `${eq.id} mất bảo toàn nguyên tố tại ${JSON.stringify(vars)}`).toEqual(leftCounts);
      }
    }

    expect(isSymbolicExprEqual('(6x - 2y)', '6x - 2y')).toBe(true);
    expect(isSymbolicExprEqual('6x-2y', '6x - 2y')).toBe(true);
    expect(isSymbolicExprEqual('15x - 6y', '3(5x - 2y)')).toBe(true);
    expect(isSymbolicExprEqual('6(2x + 5y)', '12x + 30y')).toBe(true);
    expect(isSymbolicExprEqual('6x + 2y', '6x - 2y')).toBe(false);
  });
});
