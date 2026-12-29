// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, fireEvent } from '@testing-library/react';
import {
  VALENCE_COMPOUNDS,
  computeValenceFormula,
  validateValenceBuild,
} from '../data/valenceData';
import ValenceGame from '../components/games/ValenceGame';

afterEach(() => cleanup());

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

    const r1 = validateValenceBuild({ item: al2o3, countA: 1, countB: 1 });
    expect(r1.ok).toBe(false);
    expect(r1.code).toBe('unbalanced');
    expect(r1.msg).toContain('Bên Al còn thừa 1 móc');

    const r2 = validateValenceBuild({ item: al2o3, countA: 4, countB: 6 });
    expect(r2.ok).toBe(false);
    expect(r2.code).toBe('not_simplified');
    expect(r2.msg).toContain('Chia cả hai chỉ số cho 2');

    const r3 = validateValenceBuild({ item: al2o3, countA: 2, countB: 3 });
    expect(r3.ok).toBe(true);
    expect(r3.eqText).toBe('2 × III = 3 × II');
    expect(r3.msg).toContain('Al₂O₃');
    expect(r3.msg).toContain('aluminium oxide');

    const r4 = validateValenceBuild({ item: ca3po42, countA: 3, countB: 2 });
    expect(r4.ok).toBe(true);
    expect(r4.eqText).toBe('3 × II = 2 × III');
    expect(r4.msg).toContain('Ca₃(PO₄)₂');
  });

  it('ValenceGame không hiện công thức trước khi bấm Kiểm tra và gõ số đúng cả 31 hợp chất (giới hạn 0..12)', () => {
    const { getByTestId, queryByTestId, container } = render(
      <ValenceGame items={VALENCE_COMPOUNDS} soundEnabled={false} />,
    );
    expect(getByTestId('valence-game')).toBeTruthy();

    // Kiểm tra giới hạn 0..12 và xóa trống = 0
    const aInput = getByTestId('valence-a-input');
    const bInput = getByTestId('valence-b-input');
    fireEvent.change(aInput, { target: { value: '' } });
    expect(aInput.value).toBe('0');
    fireEvent.change(aInput, { target: { value: '25' } });
    expect(aInput.value).toBe('12');
    fireEvent.change(bInput, { target: { value: '25' } });
    expect(bInput.value).toBe('12');

    // Dựng đúng cả 31 công thức bằng bàn phím
    for (let i = 0; i < VALENCE_COMPOUNDS.length; i += 1) {
      const c = VALENCE_COMPOUNDS[i];
      fireEvent.change(getByTestId('valence-a-input'), { target: { value: String(c.idxA) } });
      fireEvent.change(getByTestId('valence-b-input'), { target: { value: String(c.idxB) } });

      // Trước khi bấm Kiểm tra: không lộ công thức hay tên chất
      expect(queryByTestId('valence-live-formula')).toBeNull();
      expect(container.textContent).not.toContain(c.name);

      fireEvent.keyDown(getByTestId('valence-b-input'), { key: 'Enter' });
      const fb = getByTestId('valence-feedback');
      expect(fb.textContent, `Hợp chất ${c.formula}`).toContain(c.name);
      expect(fb.textContent).toContain('Đúng');

      if (i < VALENCE_COMPOUNDS.length - 1) {
        fireEvent.click(getByTestId('valence-next-btn'));
      }
    }

    // Chế độ Tìm hóa trị
    fireEvent.click(getByTestId('valence-mode-find'));
    const last = VALENCE_COMPOUNDS[VALENCE_COMPOUNDS.length - 1];
    fireEvent.click(getByTestId(`valence-find-opt-${last.valA}`));
    fireEvent.click(getByTestId('valence-find-check'));
    expect(getByTestId('valence-find-feedback').textContent).toContain('Đúng');
  });
});
