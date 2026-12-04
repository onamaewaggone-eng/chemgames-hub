import { describe, expect, it } from 'vitest';
import {
  DATA_BALANCE,
  DATA_BALANCE_GRADE_8,
  DATA_BALANCE_GRADE_9,
  DATA_BALANCE_GRADE_10,
  DATA_BALANCE_GRADE_11,
  DATA_BALANCE_GRADE_12,
  BALANCE_GRADE_PILLS,
  BALANCE_TYPE_PILLS,
  OXIDATION_FORMAT_REGEX,
  validateOxidationInput,
} from '../data/balancingData';
import { gcd, gcdArray } from '../utils/helpers';

const LATEX_OR_HEX_REGEX = /\\frac|\\rightarrow|\\text|[$]|#[0-9a-fA-F]{3,6}\b/;

describe('DATA_BALANCE integrity & curriculum standards (Grades 8–12)', () => {
  it('has expected grade counts and unique IDs with 64 equations total', () => {
    expect(BALANCE_GRADE_PILLS.map((p) => p.id)).toEqual(['all', '8', '9', '10', '11', '12']);
    expect(BALANCE_TYPE_PILLS.map((p) => p.id)).toEqual(['all', 'normal', 'redox']);

    expect(DATA_BALANCE_GRADE_8).toHaveLength(6);
    expect(DATA_BALANCE_GRADE_9).toHaveLength(12);
    expect(DATA_BALANCE_GRADE_10).toHaveLength(14);
    expect(DATA_BALANCE_GRADE_11).toHaveLength(16);
    expect(DATA_BALANCE_GRADE_12).toHaveLength(16);
    expect(DATA_BALANCE).toHaveLength(64);

    const ids = DATA_BALANCE.map((eq) => eq.id);
    expect(new Set(ids).size).toBe(DATA_BALANCE.length);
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

  it('has 30 redox equations (Grades 10–12) with valid GDPT 2018 redoxData and balanced electron transfer', () => {
    const redoxEqs = DATA_BALANCE.filter((eq) => eq.isRedox);
    expect(redoxEqs).toHaveLength(30);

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
