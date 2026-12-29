// @vitest-environment jsdom
import React from 'react';
import { describe, expect, it, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { DATA_BALANCE_GRADE_9_EXTRA } from '../data/balancingData';
import { DATA_MOLE_GRADE_9_EXTRA } from '../data/moleData';
import { DATA_LAB_GRADE_9_EXTRA } from '../data/grade9';
import { verifyEquationConservation, countFormulaAtoms } from '../utils/grade789Converters';
import MoleGame from '../components/games/MoleGame/MoleGame';

afterEach(() => cleanup());

describe('Lớp 9 — Phần 3: Cân bằng (17 PT), Tính toán (17 bài), Nhận biết (6 bài)', () => {
  it('3.1 đủ 17 PT lớp 9 mới, isRedox: false, đọc được (C₁₇H₃₅COO)₃C₃H₅ và 100% bảo toàn nguyên tố', () => {
    expect(DATA_BALANCE_GRADE_9_EXTRA).toHaveLength(17);
    expect(countFormulaAtoms('(C₁₇H₃₅COO)₃C₃H₅')).toEqual({ C: 57, H: 110, O: 6 });

    for (const eq of DATA_BALANCE_GRADE_9_EXTRA) {
      expect(eq.grade).toBe(9);
      expect(eq.isRedox).toBe(false);
      const check = verifyEquationConservation(eq.reactants, eq.products, eq.answerCoeffs);
      expect(check.ok, `${eq.id} (${eq.title}): ${check.reason || ''}`).toBe(true);
    }
  });

  it('3.2 đủ 17 bài tính toán lớp 9 mode step và mole_9_32 không hiện ô đơn vị trống', () => {
    expect(DATA_MOLE_GRADE_9_EXTRA).toHaveLength(17);
    for (const m of DATA_MOLE_GRADE_9_EXTRA) {
      expect(m.grade).toBe(9);
      expect(m.mode).toBe('step');
      expect(m.options).toHaveLength(4);
      const last = m.steps[m.steps.length - 1];
      expect(Math.abs(last.expected - m.answer)).toBeLessThanOrEqual(m.tolerance);
    }

    const pvc = DATA_MOLE_GRADE_9_EXTRA.find((m) => m.id === 'mole_9_32');
    expect(pvc.unit).toBe('');
    expect(pvc.steps[1].unit).toBe('');
    const { container } = render(<MoleGame items={[pvc]} gradeFilter="9" soundEnabled={false} />);
    const unitSpans = Array.from(container.querySelectorAll('span.border-l.border-slate-200'));
    for (const sp of unitSpans) {
      expect(sp.textContent.trim().length).toBeGreaterThan(0);
    }
  });

  it('3.3 & 3.4 đủ 6 bài nhận biết lớp 9: lớp bạc mirror đúng và lab_9_11 dầu ăn nổi trên nước', () => {
    expect(DATA_LAB_GRADE_9_EXTRA).toHaveLength(6);
    for (const lab of DATA_LAB_GRADE_9_EXTRA) {
      expect(lab.grade).toBe(9);
      expect(lab.tubes).toHaveLength(3);
      expect(lab.phenomPool).toHaveLength(4);
      expect(new Set(lab.phenomPool).size).toBe(4);
    }

    const lab7 = DATA_LAB_GRADE_9_EXTRA.find((l) => l.id === 'lab_9_7');
    expect(lab7.tubes.find((t) => t.substance === 'Glucose').visual.mirror).toBe(true);

    const lab11 = DATA_LAB_GRADE_9_EXTRA.find((l) => l.id === 'lab_9_11');
    const oilTube = lab11.tubes.find((t) => t.substance === 'Dầu ăn');
    expect(oilTube.visual.floatingOil).toBe(true);
    expect(oilTube.visual.liquid).toBe('#EDF4FA');
  });
});
