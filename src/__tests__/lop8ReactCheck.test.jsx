// @vitest-environment jsdom
import React from 'react';
import { describe, expect, it, afterEach } from 'vitest';
import { render, fireEvent, cleanup } from '@testing-library/react';
import { DATA_REACT_CHECK_GRADE_8 } from '../data/reactCheckData';
import ReactCheckGame from '../components/games/ReactCheckGame';

afterEach(() => cleanup());

describe('Lớp 8 — Phần 4: Trò Có phản ứng không? (react_check)', () => {
  it('có đủ 34 cặp phản ứng lớp 8 với đầy đủ loại và CO₂ + Ca(OH)₂ dư là ket_tua', () => {
    expect(DATA_REACT_CHECK_GRADE_8).toHaveLength(34);
    const validKinds = new Set(['ket_tua', 'khi', 'muoi_nuoc', 'kim_loai', 'khong']);
    for (const r of DATA_REACT_CHECK_GRADE_8) {
      expect(validKinds.has(r.kind), `Loại lạ ở ${r.id}: ${r.kind}`).toBe(true);
      expect(r.grade).toBe(8);
    }
    const co2Caoh2 = DATA_REACT_CHECK_GRADE_8.find((r) => r.id === 'rc_8_13');
    expect(co2Caoh2.kind).toBe('ket_tua');
  });

  it('chơi đủ 2 bước với CuSO₄ + NaOH (kết tủa xanh) và mở được 2 bảng tra', () => {
    const cuso4Naoh = DATA_REACT_CHECK_GRADE_8.find((r) => r.id === 'rc_8_21');
    const { getByTestId, queryByTestId } = render(
      <ReactCheckGame items={[cuso4Naoh]} gradeFilter="8" soundEnabled={false} />,
    );
    expect(getByTestId('react-check-game')).toBeTruthy();

    // Mở Dãy hoạt động hóa học & Bảng tính tan
    fireEvent.click(getByTestId('rc-ref-activity-btn'));
    expect(getByTestId('rc-ref-activity-panel').textContent).toContain('Ag');
    fireEvent.click(getByTestId('rc-ref-solubility-btn'));
    expect(getByTestId('rc-ref-solubility-panel').textContent).toContain('AgCl');

    // Bước 1 -> bấm Kiểm tra mới hiện Bước 2
    expect(queryByTestId('rc-step2-box')).toBeNull();
    fireEvent.click(getByTestId('rc-step1-yes'));
    expect(queryByTestId('rc-step2-box')).toBeNull();
    fireEvent.click(getByTestId('rc-check-btn'));
    expect(getByTestId('rc-step2-box')).toBeTruthy();
    fireEvent.click(getByTestId('rc-sign-ket_tua'));
    fireEvent.click(getByTestId('rc-check-btn'));

    expect(getByTestId('rc-feedback').textContent).toContain('Đúng');
    expect(getByTestId('rc-feedback').textContent).toContain('Cu(OH)₂');
  });

  it('cặp không phản ứng (NaCl + KNO₃) chỉ cần Bước 1 và chấm đúng', () => {
    const naclKno3 = DATA_REACT_CHECK_GRADE_8.find((r) => r.id === 'rc_8_26');
    const { getByTestId } = render(
      <ReactCheckGame items={[naclKno3]} gradeFilter="8" soundEnabled={false} />,
    );
    fireEvent.click(getByTestId('rc-step1-no'));
    fireEvent.click(getByTestId('rc-check-btn'));
    expect(getByTestId('rc-feedback').textContent).toContain('Đúng');
  });
});
