// @vitest-environment jsdom
import React from 'react';
import { describe, expect, it } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import {
  VALENCE_COMPOUNDS,
  computeValenceFormula,
  validateValenceBuild,
} from '../data/valenceData';
import ValenceGame from '../components/games/ValenceGame';

describe('Lớp 7 — Phần 4: Trò Ghép hóa trị (valence)', () => {
  it('tính chỉ số bằng BCNN từ hóa trị khớp đúng cả 31 công thức (kể cả ngoặc đơn)', () => {
    expect(VALENCE_COMPOUNDS).toHaveLength(31);
    for (const c of VALENCE_COMPOUNDS) {
      const calc = computeValenceFormula({
        a: c.a,
        valA: c.valA,
        b: c.b,
        valB: c.valB,
      });
      expect(calc.formula, `${c.a}(${c.valA}) + ${c.b}(${c.valB})`).toBe(c.formula);
    }

    // Kiểm tra phân 3 mức Dễ / Vừa / Khó
    const easy = VALENCE_COMPOUNDS.filter((c) => c.level === 'easy');
    const med = VALENCE_COMPOUNDS.filter((c) => c.level === 'medium');
    const hard = VALENCE_COMPOUNDS.filter((c) => c.level === 'hard');
    expect(easy.length).toBe(18);
    expect(med.length).toBe(7);
    expect(hard.length).toBe(6);
    for (const h of hard) {
      expect(h.formula).toContain('(');
      expect(h.formula).toContain(')');
    }
  });

  it('validateValenceBuild báo thừa móc, chưa tối giản và phép tính khi đúng', () => {
    const al2o3 = VALENCE_COMPOUNDS.find((c) => c.formula === 'Al₂O₃');
    const ca3po42 = VALENCE_COMPOUNDS.find((c) => c.formula === 'Ca₃(PO₄)₂');

    // Thừa móc bên Al (1 Al = 3 móc, 1 O = 2 móc -> thừa 1 móc bên Al)
    const r1 = validateValenceBuild({ item: al2o3, countA: 1, countB: 1 });
    expect(r1.ok).toBe(false);
    expect(r1.code).toBe('unbalanced');
    expect(r1.msg).toContain('Bên Al còn thừa 1 móc');

    // Chưa tối giản (4 Al, 6 O -> chia cho 2)
    const r2 = validateValenceBuild({ item: al2o3, countA: 4, countB: 6 });
    expect(r2.ok).toBe(false);
    expect(r2.code).toBe('not_simplified');
    expect(r2.msg).toContain('Chia cả hai chỉ số cho 2');

    // Đúng Al2O3
    const r3 = validateValenceBuild({ item: al2o3, countA: 2, countB: 3 });
    expect(r3.ok).toBe(true);
    expect(r3.eqText).toBe('2 × III = 3 × II');
    expect(r3.msg).toContain('Al₂O₃');
    expect(r3.msg).toContain('aluminium oxide');

    // Đúng Ca3(PO4)2
    const r4 = validateValenceBuild({ item: ca3po42, countA: 3, countB: 2 });
    expect(r4.ok).toBe(true);
    expect(r4.eqText).toBe('3 × II = 2 × III');
    expect(r4.msg).toContain('Ca₃(PO₄)₂');
  });

  it('ValenceGame dựng Al₂O₃ thành công và chạy được chế độ Tìm hóa trị', () => {
    const al2o3 = VALENCE_COMPOUNDS.find((c) => c.formula === 'Al₂O₃');
    const { getByTestId } = render(<ValenceGame items={[al2o3]} soundEnabled={false} />);
    expect(getByTestId('valence-game')).toBeTruthy();

    // 1 Al, 1 O -> thừa móc
    fireEvent.click(getByTestId('valence-check-btn'));
    expect(getByTestId('valence-feedback').textContent).toContain('thừa 1 móc');

    // 2 Al, 3 O -> đúng
    fireEvent.click(getByTestId('valence-a-plus'));
    fireEvent.click(getByTestId('valence-b-plus'));
    fireEvent.click(getByTestId('valence-b-plus'));
    fireEvent.click(getByTestId('valence-check-btn'));
    expect(getByTestId('valence-feedback').textContent).toContain('2 × III = 3 × II');

    // Chế độ Tìm hóa trị
    fireEvent.click(getByTestId('valence-mode-find'));
    fireEvent.click(getByTestId('valence-find-opt-3'));
    fireEvent.click(getByTestId('valence-find-check'));
    expect(getByTestId('valence-find-feedback').textContent).toContain('Đúng');
  });
});
