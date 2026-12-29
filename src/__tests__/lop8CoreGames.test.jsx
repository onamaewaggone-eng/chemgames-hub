import { describe, expect, it } from 'vitest';
import { DATA_BALANCE_GRADE_8_EXTRA } from '../data/balancingData';
import { DATA_MOLE_GRADE_8_EXTRA, MOLE_TOPICS } from '../data/moleData';
import { DATA_LAB_GRADE_8_EXTRA } from '../data/grade8';
import { verifyEquationConservation } from '../utils/grade789Converters';

describe('Lớp 8 — Phần 3: Cân bằng (18 PT), Tính toán (14 bài), Nhận biết (5 bài)', () => {
  it('3.1 đủ 18 phương trình lớp 8 mới, isRedox: false và 100% bảo toàn nguyên tố', () => {
    expect(DATA_BALANCE_GRADE_8_EXTRA).toHaveLength(18);
    for (const eq of DATA_BALANCE_GRADE_8_EXTRA) {
      expect(eq.grade).toBe(8);
      expect(eq.isRedox).toBe(false);
      expect(eq.reactants.length).toBeGreaterThan(0);
      expect(eq.products.length).toBeGreaterThan(0);
      const check = verifyEquationConservation(eq.reactants, eq.products, eq.answerCoeffs);
      expect(check.ok, `${eq.id} (${eq.title}): ${check.reason || ''}`).toBe(true);
    }
    const ca3 = DATA_BALANCE_GRADE_8_EXTRA.find((e) => e.id === 'bal_8_24');
    expect(ca3.title).toContain('Ca₃(PO₄)₂');
    expect(ca3.reactants[0].a).toEqual({ Ca: 3, P: 2, O: 8 });
  });

  it('3.2 đủ 14 bài tính toán lớp 8 mode step và có 3 chủ đề mới', () => {
    expect(DATA_MOLE_GRADE_8_EXTRA).toHaveLength(14);
    const topicLabels = MOLE_TOPICS.filter((t) => t.grade === 8).map((t) => t.label);
    expect(topicLabels).toContain('Bảo toàn khối lượng');
    expect(topicLabels).toContain('Tính theo phương trình hóa học');
    expect(topicLabels).toContain('Pha dung dịch');

    for (const m of DATA_MOLE_GRADE_8_EXTRA) {
      expect(m.grade).toBe(8);
      expect(m.mode).toBe('step');
      expect(m.options).toHaveLength(4);
      expect(m.steps.length).toBeGreaterThan(0);
      const last = m.steps[m.steps.length - 1];
      expect(Math.abs(last.expected - m.answer)).toBeLessThanOrEqual(m.tolerance);
    }
  });

  it('3.3 đủ 5 bài nhận biết lớp 8 mới, mirror luôn false và phenomPool 4 mục', () => {
    expect(DATA_LAB_GRADE_8_EXTRA).toHaveLength(5);
    for (const lab of DATA_LAB_GRADE_8_EXTRA) {
      expect(lab.grade).toBe(8);
      expect(lab.reagents).toHaveLength(4);
      expect(lab.reagents).toContain(lab.correctReagent);
      expect(lab.tubes).toHaveLength(3);
      expect(lab.phenomPool).toHaveLength(4);
      expect(new Set(lab.phenomPool).size).toBe(4);
      for (const t of lab.tubes) {
        expect(t.visual.mirror).toBe(false);
        expect(lab.phenomPool).toContain(t.correctPhenom);
      }
    }
  });
});
