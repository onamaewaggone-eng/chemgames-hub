// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { DATA_DRILL_GRADE_7 } from '../data/grade7';
import { ALL_DATA } from '../data';
import { DRILL_THEORY_BY_GRADE } from '../data/drillTheory789';
import AtomModel from '../components/shared/AtomModel';
import DrillGame from '../components/games/DrillGame';
import { TeacherSessionContext } from '../utils/worksheetContext';

describe('Lớp 7, Phần 2 — 120 câu trắc nghiệm, AtomModel, ô nguyên tố và tab lý thuyết', () => {
  it('đủ 120 câu lớp 7, phân bố theo bài 2..7 đúng 18, 18, 22, 20, 22, 20', () => {
    expect(DATA_DRILL_GRADE_7).toHaveLength(120);
    const byLesson = {};
    for (const q of DATA_DRILL_GRADE_7) {
      byLesson[q.lesson] = (byLesson[q.lesson] || 0) + 1;
      expect(q.gameId).toBe('drill');
      expect(q.grade).toBe(7);
      expect(['k7_c1', 'k7_c2']).toContain(q.chapterId);
      expect(q.options).toHaveLength(4);
      expect(new Set(q.options).size).toBe(4);
      expect(q.ans).toBeGreaterThanOrEqual(0);
      expect(q.ans).toBeLessThanOrEqual(3);
    }
    expect(byLesson).toEqual({
      k7_b2: 18,
      k7_b3: 18,
      k7_b4: 22,
      k7_b5: 20,
      k7_b6: 22,
      k7_b7: 20,
    });
  });

  it('không có id lớp 7 nào trùng lặp trong toàn bộ ALL_DATA', () => {
    const g7Ids = new Set(DATA_DRILL_GRADE_7.map((q) => q.id));
    expect(g7Ids.size).toBe(120);
    let matches = 0;
    for (const item of ALL_DATA) {
      if (g7Ids.has(item.id)) matches += 1;
    }
    expect(matches).toBe(120);
  });

  it('AtomModel vẽ đúng số electron theo từng lớp, tâm ghi +p, không hiện tên nguyên tố ở câu hỏi', () => {
    const { container } = render(<AtomModel p={11} n={12} shells={[2, 8, 1]} />);
    expect(container.textContent).toContain('+11');
    expect(container.textContent).not.toMatch(/Sodium|Natri/i);
    const electrons = container.querySelectorAll('[data-testid="atom-model-svg-electron"]');
    expect(electrons).toHaveLength(11);
  });

  it('câu có hình nguyên tử chỉ hiện nút Xem mô hình 3D sau khi nộp bài; câu ô nguyên tố hiện đúng z, k, n, m', () => {
    const atomQ = DATA_DRILL_GRADE_7.find((q) => q.id === 'drl_7_204');
    const cellQ = DATA_DRILL_GRADE_7.find((q) => q.id === 'drl_7_402');
    expect(atomQ?.visual?.t).toBe('atom');
    expect(cellQ?.visual?.t).toBe('cell');

    const openedModels = [];
    const { unmount } = render(
      <TeacherSessionContext.Provider value={{ onOpenChem3D: (m) => openedModels.push(m) }}>
        <DrillGame
          items={[atomQ]}
          onScore={() => {}}
          soundEnabled={false}
          teacherMode={false}
          gradeFilter="7"
        />
      </TeacherSessionContext.Provider>,
    );
    expect(screen.getByTestId('drill-visual-atom')).toBeTruthy();
    expect(screen.queryByTestId('drill-atom-3d-btn')).toBeNull();
    fireEvent.click(screen.getByTestId('drill-choice-0'));
    fireEvent.click(screen.getByTestId('drill-submit-btn'));
    const btn3d = screen.getByTestId('drill-atom-3d-btn');
    fireEvent.click(btn3d);
    expect(openedModels.length).toBe(1);
    unmount();

    render(
      <DrillGame
        items={[cellQ]}
        onScore={() => {}}
        soundEnabled={false}
        teacherMode={false}
        gradeFilter="7"
      />,
    );
    const cell = screen.getByTestId('drill-cell-card');
    expect(cell.textContent).toContain('11');
    expect(cell.textContent).toContain('Na');
    expect(cell.textContent).toContain('Sodium');
    expect(cell.textContent).toContain('23');
  });

  it('tab lý thuyết lớp 7 có đủ 6 bài (Bài 2 đến Bài 7) với đúng văn bản chuẩn', () => {
    expect(DRILL_THEORY_BY_GRADE[7]).toHaveLength(6);
    expect(DRILL_THEORY_BY_GRADE[7].map((c) => c.lesson)).toEqual([
      'k7_b2', 'k7_b3', 'k7_b4', 'k7_b5', 'k7_b6', 'k7_b7',
    ]);
  });
});
