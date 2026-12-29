// @vitest-environment jsdom
import React from 'react';
import { describe, expect, it } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import { DATA_DRILL_GRADE_9_NEW } from '../data/grade9DrillExtra';
import KHO_DATA from '../data/kho/kho.json';
import { ALL_DATA } from '../data';
import DrillGame from '../components/games/DrillGame';

describe('Lớp 9 – Phần 2: 166 câu trắc nghiệm mới & 18 thẻ lý thuyết', () => {
  it('đủ 166 câu mới với số câu từng bài (18..35) đúng 10,10,10,8,10,8,10,8,10,10,8,10,10,8,10,8,8,10', () => {
    expect(DATA_DRILL_GRADE_9_NEW).toHaveLength(166);
    const expected = {
      k9_b18: 10, k9_b19: 10, k9_b20: 10, k9_b21: 8,
      k9_b22: 10, k9_b23: 8, k9_b24: 10, k9_b25: 8,
      k9_b26: 10, k9_b27: 10, k9_b28: 8, k9_b29: 10,
      k9_b30: 10, k9_b31: 8, k9_b32: 10, k9_b33: 8,
      k9_b34: 8, k9_b35: 10,
    };
    const counts = {};
    for (const q of DATA_DRILL_GRADE_9_NEW) {
      expect(q.gameId).toBe('drill');
      expect(q.grade).toBe(9);
      expect(q.options).toHaveLength(4);
      expect(new Set(q.options).size, `Trùng lựa chọn ở ${q.id}`).toBe(4);
      expect([0, 1, 2, 3]).toContain(q.ans);
      counts[q.lesson] = (counts[q.lesson] || 0) + 1;
    }
    expect(counts).toEqual(expected);
  });

  it('ID không trùng trong toàn bộ ALL_DATA', () => {
    const ids = ALL_DATA.map((x) => x.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('Tab lý thuyết lớp 9 đủ 18 bài và hiện đúng thẻ Bài 27 từ kho.json', () => {
    expect(KHO_DATA.filter((b) => b.lop === 9)).toHaveLength(18);
    const { getByTestId, container } = render(
      <DrillGame items={DATA_DRILL_GRADE_9_NEW} gradeFilter="9" soundEnabled={false} onScore={() => {}} />,
    );
    fireEvent.click(getByTestId('drill-tab-theory'));
    expect(container.textContent).toContain('Bài 27. Acetic acid');
    fireEvent.click(getByTestId('kho-lesson-toggle-k9_b27'));
    expect(container.textContent).toContain('hiệu suất dưới 100%');
  });
});
