// @vitest-environment jsdom
import React from 'react';
import { describe, expect, it, afterEach } from 'vitest';
import { render, fireEvent, cleanup } from '@testing-library/react';
import { DATA_REACT_CHECK_GRADE_9, REACT_TYPE_META } from '../data/reactCheckData';
import { DATA_CLASSIFY_GRADE_9, getGrade9ClassifyReason } from '../data/classifyData';
import ReactCheckGame, { buildSignOptionsForItem } from '../components/games/ReactCheckGame';
import ClassifyGame from '../components/games/ClassifyGame';

afterEach(() => cleanup());

describe('Lớp 9 — Phần 5: Có phản ứng không? (30 cặp) & Phân loại chất (4 bộ)', () => {
  it('5.1 & 5.2 đủ 30 cặp lớp 9, rc_9_25/27 không hiện khung phương trình trống, và quy tắc loại nhiễu đúng', () => {
    expect(DATA_REACT_CHECK_GRADE_9).toHaveLength(30);
    expect(REACT_TYPE_META.doi_mau.label).toBe('Đổi màu');
    expect(REACT_TYPE_META.mui_thom.label).toBe('Tạo chất có mùi thơm');

    for (const item of DATA_REACT_CHECK_GRADE_9) {
      if (!item.reacts) continue;
      const opts = buildSignOptionsForItem(item);
      expect(opts).toHaveLength(4);
      const ids = opts.map((o) => o.id);
      expect(ids).toContain(item.kind);
      if (item.kind === 'kim_loai' || item.kind === 'muoi_nuoc') {
        expect(ids, `${item.id} không được chứa doi_mau`).not.toContain('doi_mau');
      }
      if (item.kind === 'mui_thom') {
        expect(ids, `${item.id} không được chứa muoi_nuoc`).not.toContain('muoi_nuoc');
      }
    }

    // rc_9_25 (tráng bạc glucose) phương trình rỗng -> chỉ hiện giải thích, không hiện khung phương trình trống
    const rc25 = DATA_REACT_CHECK_GRADE_9.find((r) => r.id === 'rc_9_25');
    expect(rc25.equation).toBe('');
    const { getByTestId } = render(
      <ReactCheckGame items={[rc25]} gradeFilter="9" soundEnabled={false} />,
    );
    fireEvent.click(getByTestId('rc-step1-yes'));
    fireEvent.click(getByTestId('rc-check-btn'));
    fireEvent.click(getByTestId('rc-sign-kim_loai'));
    fireEvent.click(getByTestId('rc-check-btn'));
    const fb = getByTestId('rc-feedback');
    expect(fb.textContent).toContain('Đúng');
    expect(fb.textContent).toContain('Lớp bạc sáng như gương');
  });

  it('5.4 & 5.5 đủ 4 bộ phân loại lớp 9, <= 8 thẻ, mỗi giỏ >= 1 thẻ, ẩn Thang pH và lí do NaHCO₃ chuẩn', () => {
    expect(DATA_CLASSIFY_GRADE_9).toHaveLength(4);
    for (const s of DATA_CLASSIFY_GRADE_9) {
      expect(s.cards.length).toBeGreaterThan(0);
      expect(s.cards.length).toBeLessThanOrEqual(8);
      for (const b of s.baskets) {
        const cnt = s.cards.filter((c) => c.basketId === b.id).length;
        expect(cnt, `${s.id} giỏ ${b.title} phải có >= 1 thẻ`).toBeGreaterThanOrEqual(1);
      }
    }

    expect(getGrade9ClassifyReason('huu_co_vo_co', 'Vô cơ', 'NaHCO₃')).toBe(
      'Có carbon nhưng thuộc nhóm ngoại lệ: CO, CO₂, H₂CO₃, muối carbonate',
    );
    expect(getGrade9ClassifyReason('loai_chat_huu_co', 'Alkane', 'CH₄')).toBe('Chỉ có liên kết đơn');
    expect(getGrade9ClassifyReason('loai_chat_huu_co', 'Alkene', 'CH₂=CH₂')).toBe('Có một liên kết đôi C=C');
    expect(getGrade9ClassifyReason('loai_chat_huu_co', 'Dẫn xuất của hydrocarbon', 'C₂H₅OH')).toBe(
      'Ngoài C và H còn có nguyên tố khác',
    );
    expect(getGrade9ClassifyReason('tach_kim_loai', 'Điện phân nóng chảy', 'Na')).toBe(
      'Kim loại hoạt động mạnh, C và CO không khử được oxide',
    );
    expect(getGrade9ClassifyReason('tach_kim_loai', 'Dùng C hoặc CO khử oxide', 'Fe')).toBe(
      'Kim loại hoạt động trung bình hoặc yếu',
    );

    const { queryByTestId, getByTestId } = render(
      <ClassifyGame items={DATA_CLASSIFY_GRADE_9} gradeFilter="9" soundEnabled={false} />,
    );
    expect(getByTestId('classify-g9-sets')).toBeTruthy();
    expect(queryByTestId('classify-tab-ph')).toBeNull();
    expect(queryByTestId('classify-level-tabs')).toBeNull();
  });
});
