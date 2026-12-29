// @vitest-environment jsdom
import React from 'react';
import { describe, expect, it } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import { DATA_DRILL_GRADE_8_NEW } from '../data/grade8DrillExtra';
import KHO_DATA from '../data/kho/kho.json';
import { ALL_DATA } from '../data';
import DrillGame from '../components/games/DrillGame';

describe('Lớp 8 — Phần 2: 140 câu trắc nghiệm & Thẻ lý thuyết 12 bài', () => {
  it('đủ 140 câu mới với số câu từng bài (1..12) đúng 8,12,12,12,12,12,14,12,12,10,14,10', () => {
    expect(DATA_DRILL_GRADE_8_NEW).toHaveLength(140);
    const expected = {
      k8_b1: 8, k8_b2: 12, k8_b3: 12, k8_b4: 12, k8_b5: 12, k8_b6: 12,
      k8_b7: 14, k8_b8: 12, k8_b9: 12, k8_b10: 10, k8_b11: 14, k8_b12: 10,
    };
    const counts = {};
    for (const q of DATA_DRILL_GRADE_8_NEW) {
      expect(q.gameId).toBe('drill');
      expect(q.grade).toBe(8);
      expect(q.options).toHaveLength(4);
      expect(new Set(q.options).size, `Trùng lựa chọn ở ${q.id}`).toBe(4);
      expect([0, 1, 2, 3]).toContain(q.ans);
      const num = Number(q.lesson.replace('k8_b', ''));
      expect(q.chapterId).toBe(num <= 7 ? 'k8_c1' : 'k8_c2');
      counts[q.lesson] = (counts[q.lesson] || 0) + 1;
    }
    expect(counts).toEqual(expected);
  });

  it('ID không trùng trong toàn bộ ALL_DATA', () => {
    const ids = ALL_DATA.map((x) => x.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('Tab lý thuyết lớp 8 có đủ 12 bài và hiển thị trên DrillGame từ kho.json', () => {
    expect(KHO_DATA.filter((b) => b.lop === 8)).toHaveLength(12);
    const { getByTestId, container } = render(
      <DrillGame items={DATA_DRILL_GRADE_8_NEW} gradeFilter="8" soundEnabled={false} onScore={() => {}} />,
    );
    fireEvent.click(getByTestId('drill-tab-theory'));
    expect(container.textContent).toContain('Bài 6. Tính theo phương trình hóa học');
    fireEvent.click(getByTestId('kho-lesson-toggle-k8_b6'));
    expect(container.textContent).toContain('Luôn tính theo chất hết.');
  });
});
