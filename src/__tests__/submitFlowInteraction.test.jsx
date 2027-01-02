// @vitest-environment jsdom
import React, { useState } from 'react';
import { describe, it, expect, afterEach } from 'vitest';
import { render, fireEvent, cleanup } from '@testing-library/react';

import { Button } from '../components/shared/UiKit';
import IntermolecularGame from '../components/games/IntermolecularGame';
import PeriodicTrendGame from '../components/games/PeriodicTrendGame/PeriodicTrendGame';
import BondComparisonPanel from '../components/games/BondComparisonPanel';
import HybridizationGame from '../components/games/HybridizationGame';
import BalanceGame from '../components/games/BalanceGame';
import MetalGame from '../components/games/MetalGame/MetalGame';
import ThermoKineticsGame from '../components/games/ThermoKineticsGame';
import DrillGame from '../components/games/DrillGame';

import {
  ALL_DATA,
  DATA_INTERMOLECULAR,
  DATA_PERIODIC_TREND,
  DATA_HYBRIDIZATION,
  DATA_METAL,
  DATA_THERMO_KINETICS,
} from '../data';

afterEach(() => {
  cleanup();
});

/**
 * Wrapper mô phỏng chính xác hành vi App.jsx:
 * Mỗi khi game con gọi `onScore(...)`, parent cập nhật state (score, streak, attempts)
 * và truyền xuống mảng `items` mới (`[...baseItems]`) để kiểm chứng state kết quả
 * Đúng/Sai + Giải thích của game con KHÔNG bị reset trắng sau re-render.
 */
function LiveParentHarness({ Component, baseItems, extraProps = {} }) {
  const [attempts, setAttempts] = useState([]);
  const [streak, setStreak] = useState(0);

  const handleScore = (pts, ok, meta) => {
    setAttempts((prev) => [...prev, { pts, ok, meta }]);
    setStreak((prev) => (ok ? prev + 1 : 0));
  };

  // Cố tình tạo mảng mới mỗi lần parent re-render để bắt tận gốc lỗi dependency useEffect([items])
  const clonedItems = [...baseItems];

  return (
    <div data-testid="live-attempt-count" data-count={attempts.length}>
      <Component
        items={clonedItems}
        onScore={handleScore}
        soundEnabled={false}
        teacherMode={false}
        isTeacher={false}
        globalStreak={streak}
        gradeFilter="all"
        {...extraProps}
      />
    </div>
  );
}

describe('UiKit Button & dây chuyền sự kiện bấm căn bản', () => {
  it('Button mặc định type="button", truyền đầy đủ onClick và tôn trọng disabled', () => {
    let count = 0;
    const { getByTestId, rerender } = render(
      <form
        onSubmit={(e) => {
          e.preventDefault();
          count = -999;
        }}
      >
        <Button data-testid="uikit-btn" onClick={() => { count += 1; }}>
          Nộp bài
        </Button>
      </form>,
    );

    const btn = getByTestId('uikit-btn');
    expect(btn.getAttribute('type')).toBe('button');
    expect(btn.disabled).toBe(false);

    fireEvent.click(btn);
    expect(count).toBe(1);

    rerender(
      <Button data-testid="uikit-btn" disabled onClick={() => { count += 1; }}>
        Nộp bài
      </Button>,
    );
    expect(getByTestId('uikit-btn').disabled).toBe(true);
    fireEvent.click(getByTestId('uikit-btn'));
    expect(count).toBe(1);
  });
});

describe('IntermolecularGame – Tương tác bấm thật (Dạng 1 Sắp xếp & Dạng 2 Trắc nghiệm)', () => {
  it('Dạng 1 (Sắp xếp): ẩn dòng lộ đáp án trước khi nộp, nhắc màu amber khi chưa chọn đủ, và hiện Đúng/Sai + Giải thích sau khi Nộp bài', () => {
    const firstOrderItem = DATA_INTERMOLECULAR.find((it) => it.id === 'inter_sort_01');
    expect(firstOrderItem).toBeDefined();

    const { container, getByTestId, queryByTestId, getByText } = render(
      <LiveParentHarness
        Component={IntermolecularGame}
        baseItems={[firstOrderItem]}
        extraProps={{ initialTab: 'practice' }}
      />,
    );

    // 1. Trước khi nộp bài: TUYỆT ĐỐI ẩn dòng tiêu đề phụ lộ thứ tự đáp án ("Nhiệt độ sôi tăng dần: CH₄, H₂S, H₂O")
    expect(container.textContent).not.toContain(firstOrderItem.title);
    expect(queryByTestId('inter-feedback')).toBeNull();

    // 2. Chưa chọn chất nào mà bấm "Nộp bài" -> hiện cảnh báo màu amber, không im lặng
    fireEvent.click(getByTestId('inter-check-btn'));
    const emptyFeedback = getByTestId('inter-feedback');
    expect(emptyFeedback.className).toContain('amber');
    expect(emptyFeedback.textContent).toContain('Hãy chọn đủ tất cả');

    // 3. Click chọn đúng thứ tự CH₄ -> H₂S -> H₂O rồi bấm "Nộp bài"
    for (const formula of firstOrderItem.answer) {
      const poolBtn = getByTestId(`inter-sub-btn-${formula}`);
      expect(poolBtn).toBeTruthy();
      fireEvent.click(poolBtn);
    }

    fireEvent.click(getByTestId('inter-check-btn'));

    // Sau khi onScore kích hoạt parent re-render: kết quả Đúng + Giải thích + Bảng X-quang vẫn hiển thị nguyên vẹn
    const rightFeedback = getByTestId('inter-feedback');
    expect(rightFeedback.className).toContain('emerald');
    expect(rightFeedback.textContent).toContain('✓ Đúng');
    expect(rightFeedback.textContent).toContain('Giải thích bản chất:');
    expect(rightFeedback.textContent).toContain(firstOrderItem.coreExplanation);
    expect(getByTestId('inter-xray-table')).toBeTruthy();
    expect(getByTestId('live-attempt-count').getAttribute('data-count')).toBe('1');

    // 4. Bấm "Làm lại", chọn thứ tự SAI (ngược lại) rồi bấm "Nộp bài" -> hiện Sai (✗) + Đáp án đúng + Giải thích
    fireEvent.click(getByTestId('inter-reset-btn'));
    expect(queryByTestId('inter-feedback')).toBeNull();

    for (const formula of [...firstOrderItem.answer].reverse()) {
      fireEvent.click(getByTestId(`inter-sub-btn-${formula}`));
    }
    fireEvent.click(getByTestId('inter-check-btn'));

    const wrongFeedback = getByTestId('inter-feedback');
    expect(wrongFeedback.className).toContain('red');
    expect(wrongFeedback.textContent).toContain('✗ Sai');
    expect(wrongFeedback.textContent).toContain('Đáp án đúng');
    expect(wrongFeedback.textContent).toContain('Giải thích bản chất:');
    expect(getByText(firstOrderItem.coreExplanation.replace(/\u00A0/g, ' '), { exact: false })).toBeTruthy();
  });

  it('Dạng 2 (Trắc nghiệm): nhắc màu amber khi chưa chọn đáp án, và hiện Đúng/Sai + Giải thích khi bấm Nộp bài', () => {
    const choiceItem = DATA_INTERMOLECULAR.find((it) => it.mode === 'choice');
    expect(choiceItem).toBeDefined();
    const correctAnswerText = choiceItem.options[choiceItem.ans];

    const { getByTestId, queryByTestId } = render(
      <LiveParentHarness
        Component={IntermolecularGame}
        baseItems={[choiceItem]}
        extraProps={{ initialTab: 'practice' }}
      />,
    );

    // 1. Chưa chọn đáp án mà bấm "Nộp bài" -> hiện thông báo nhắc màu amber
    fireEvent.click(getByTestId('inter-check-btn'));
    const warnBox = getByTestId('inter-feedback');
    expect(warnBox.className).toContain('amber');
    expect(warnBox.textContent).toContain('Vui lòng chọn một phương án');

    // 2. Chọn phương án ĐÚNG -> chưa nộp thì chưa hiện kết quả -> bấm "Nộp bài" -> hiện ✓ Đúng + Giải thích
    const choiceButtons = Array.from(getByTestId('inter-choice-area').querySelectorAll('button'));
    const rightBtn = choiceButtons.find((b) => b.textContent.includes(correctAnswerText));
    const wrongBtn = choiceButtons.find((b) => !b.textContent.includes(correctAnswerText));
    expect(rightBtn).toBeTruthy();
    expect(wrongBtn).toBeTruthy();

    fireEvent.click(rightBtn);
    expect(queryByTestId('inter-feedback')).toBeNull();

    fireEvent.click(getByTestId('inter-check-btn'));
    const okBox = getByTestId('inter-feedback');
    expect(okBox.className).toContain('emerald');
    expect(okBox.textContent).toContain('✓ Đúng');
    expect(okBox.textContent).toContain('Giải thích bản chất:');
    expect(okBox.textContent).toContain(choiceItem.coreExplanation);

    // 3. Bấm "Làm lại" -> chọn phương án SAI -> bấm "Nộp bài" -> hiện ✗ Sai + Đáp án đúng + Giải thích
    fireEvent.click(getByTestId('inter-reset-btn'));
    const refreshedWrongBtn = Array.from(getByTestId('inter-choice-area').querySelectorAll('button')).find(
      (b) => !b.textContent.includes(correctAnswerText),
    );
    fireEvent.click(refreshedWrongBtn);
    fireEvent.click(getByTestId('inter-check-btn'));

    const errBox = getByTestId('inter-feedback');
    expect(errBox.className).toContain('red');
    expect(errBox.textContent).toContain('✗ Sai');
    expect(errBox.textContent).toContain('Đáp án đúng:');
    expect(errBox.textContent).toContain(choiceItem.coreExplanation);
  });
});

describe('Kiểm tra dây chuyền Nộp bài trên các game khác (không mất state khi onScore)', () => {
  it('MetalGame (Sắp xếp & Trắc nghiệm): nhắc amber khi bỏ trống và giữ nguyên Đúng/Sai + Giải thích khi Nộp bài', () => {
    const orderMetal = DATA_METAL.find((it) => it.mode === 'order');
    const choiceMetal = DATA_METAL.find((it) => it.mode === 'choice');

    const { getByTestId, unmount } = render(
      <LiveParentHarness Component={MetalGame} baseItems={[orderMetal]} />,
    );

    // Chưa chọn mảnh kim loại nào -> bấm Nộp bài -> hiện amber
    fireEvent.click(getByTestId('metal-submit-btn'));
    expect(getByTestId('metal-feedback').className).toContain('amber');

    // Chọn đúng thứ tự -> bấm Nộp bài -> hiện ✓ Đúng + Giải thích
    for (const sym of orderMetal.answer) {
      fireEvent.click(getByTestId(`metal-pool-${sym}`));
    }
    fireEvent.click(getByTestId('metal-submit-btn'));
    expect(getByTestId('metal-feedback').textContent).toContain('✓ Đúng');
    expect(getByTestId('metal-feedback').textContent).toContain('Giải thích bản chất:');
    expect(getByTestId('metal-feedback').textContent).toContain(orderMetal.coreExplanation);
    unmount();

    // Dạng trắc nghiệm MetalGame
    const view2 = render(<LiveParentHarness Component={MetalGame} baseItems={[choiceMetal]} />);
    fireEvent.click(view2.getByTestId('metal-submit-btn'));
    expect(view2.getByTestId('metal-feedback').className).toContain('amber');

    fireEvent.click(view2.getByTestId('metal-choice-0'));
    fireEvent.click(view2.getByTestId('metal-submit-btn'));
    const fbText = view2.getByTestId('metal-feedback').textContent;
    expect(fbText.includes('✓ Đúng') || fbText.includes('✗ Sai')).toBe(true);
    expect(fbText).toContain('Giải thích bản chất:');
    expect(fbText).toContain(choiceMetal.coreExplanation);
  });

  it('PeriodicTrendGame: bấm Nộp bài sớm hiện nhắc nhở amber, hoàn tất 2 bước hiện Đúng/Sai + Giải thích', () => {
    const ptItem = DATA_PERIODIC_TREND[0]; // Li, Na, K
    const { getByTestId } = render(
      <LiveParentHarness Component={PeriodicTrendGame} baseItems={[ptItem]} />,
    );

    // Bấm Nộp bài ngay khi chưa chấm BTH -> không im lặng, hiện nhắc màu amber
    fireEvent.click(getByTestId('pt-submit-btn'));
    expect(getByTestId('pt-order-notice').className).toContain('amber');

    // Hoàn thành Bước 1 rồi chọn đủ thứ tự ở Bước 2 và Nộp bài
    fireEvent.click(getByTestId('pt-quick-place-btn'));
    for (const sym of ptItem.answer) {
      fireEvent.click(getByTestId(`pt-pool-${sym}`));
    }
    fireEvent.click(getByTestId('pt-submit-btn'));

    const ptFb = getByTestId('pt-feedback');
    expect(ptFb.textContent).toContain('✓ Đúng');
    expect(ptFb.textContent).toContain(ptItem.coreExplanation);
  });

  it('BondComparisonPanel, HybridizationGame, BalanceGame, ThermoKineticsGame & DrillGame đều hiện nhắc amber và kết quả + giải thích', () => {
    // 1. BondComparisonPanel (Bài tập so sánh liên kết)
    const bondView = render(<BondComparisonPanel soundEnabled={false} onScore={() => {}} />);
    fireEvent.click(bondView.getByTestId('bond-subtab-practice'));
    fireEvent.click(bondView.getByTestId('bond-practice-check-btn'));
    expect(bondView.getByTestId('bond-practice-feedback').className).toContain('amber');
    bondView.unmount();

    // 2. HybridizationGame
    const hybItem = DATA_HYBRIDIZATION.find((it) => it.mode === 'collision');
    const hybView = render(
      <LiveParentHarness
        Component={HybridizationGame}
        baseItems={[hybItem]}
        extraProps={{ initialTab: 'practice' }}
      />,
    );
    fireEvent.click(hybView.getByTestId('collision-submit-btn'));
    expect(hybView.getByTestId('hyb-feedback-area').innerHTML).toContain('bg-amber-50');
    hybView.unmount();

    // 3. BalanceGame
    const balItems = ALL_DATA.filter((it) => it.gameId === 'balance').slice(0, 1);
    const balView = render(<LiveParentHarness Component={BalanceGame} baseItems={balItems} />);
    fireEvent.click(balView.getByTestId('balance-check-btn'));
    const balStatus = balView.getByTestId('balance-status');
    expect(balStatus.textContent.includes('✓ Đúng') || balStatus.textContent.includes('✗ Sai')).toBe(true);
    expect(balStatus.textContent).toContain('Giải thích bản chất:');
    balView.unmount();

    // 4. ThermoKineticsGame (mode choice)
    const tkChoice = DATA_THERMO_KINETICS.find((it) => it.mode === 'choice');
    const tkView = render(<LiveParentHarness Component={ThermoKineticsGame} baseItems={[tkChoice]} />);
    fireEvent.click(tkView.getByTestId('tk-check-btn'));
    expect(tkView.getByTestId('tk-feedback').className).toContain('amber');
    const firstOpt = tkView.getByTestId('tk-choice-area').querySelector('button');
    fireEvent.click(firstOpt);
    fireEvent.click(tkView.getByTestId('tk-check-btn'));
    expect(tkView.getByTestId('tk-feedback').textContent).toContain('Giải thích bản chất:');
    tkView.unmount();

    // 5. DrillGame
    const drillItems = ALL_DATA.filter((it) => it.gameId === 'drill').slice(0, 1);
    const drillView = render(<LiveParentHarness Component={DrillGame} baseItems={drillItems} />);
    fireEvent.click(drillView.getByTestId('drill-submit-btn'));
    expect(drillView.getByTestId('drill-feedback').className).toContain('amber');
    fireEvent.click(drillView.getByTestId('drill-choice-0'));
    fireEvent.click(drillView.getByTestId('drill-submit-btn'));
    expect(drillView.getByTestId('drill-feedback').textContent).toContain('Giải thích bản chất:');
    drillView.unmount();
  });

  it('BondComparisonPanel đồng bộ sơ đồ SVG và giải thích khi bấm thẻ 3 (cc) và thẻ 4 (aw)', () => {
    const view = render(<BondComparisonPanel soundEnabled={false} onScore={() => {}} />);
    const card3 = view.getByTestId('tab2-4types-btn-cc');
    const card4 = view.getByTestId('tab2-4types-btn-aw');
    expect(card3.textContent).toContain('Trung bình yếu');
    expect(card3.textContent).toContain('O(ethanol) ··· H(ethanol)');
    expect(card4.textContent).toContain('Kém bền nhất');
    expect(card4.textContent).toContain('O(nước) ··· H(ethanol)');

    fireEvent.click(card3);
    const svg3 = view.getByTestId('tab2-4types-svg-cc');
    expect(svg3.textContent).toContain('Trung bình yếu: O(ethanol) ··· H(ethanol)');
    expect(svg3.textContent).toContain('δ⁻ lớn (O ethanol)');
    expect(svg3.textContent).toContain('δ⁺ nhỏ (H ethanol)');
    expect(svg3.textContent).toContain('cản trở không gian gốc -C₂H₅');
    expect(view.getByTestId('tab2-4types-hbond-card').textContent).toContain('đạt mức trung bình yếu');

    fireEvent.click(card4);
    const svg4 = view.getByTestId('tab2-4types-svg-aw');
    expect(svg4.textContent).toContain('Kém bền nhất: O(nước) ··· H(ethanol)');
    expect(svg4.textContent).toContain('δ⁻ vừa (O nước)');
    expect(svg4.textContent).toContain('δ⁺ nhỏ nhất (H ethanol)');
    expect(svg4.textContent).toContain('lực hút tĩnh điện yếu nhất');
    expect(view.getByTestId('tab2-4types-hbond-card').textContent).toContain('giảm xuống nhỏ nhất → lực hút tĩnh điện yếu nhất');
    view.unmount();
  });
});
