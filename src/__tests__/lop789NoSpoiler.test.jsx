// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, fireEvent } from '@testing-library/react';
import { WorksheetProvider, TeacherSessionContext } from '../utils/worksheetContext';
import DrillGame from '../components/games/DrillGame';
import Grade7PeriodicPanel from '../components/games/PeriodicTrendGame/Grade7PeriodicPanel';
import Grade7BondingPanel from '../components/games/Grade7BondingPanel';
import Grade8RateSimPanel from '../components/games/Grade8RateSimPanel';
import ReactionChainGame from '../components/games/ReactionChainGame';
import ValenceGame from '../components/games/ValenceGame';
import MoleGame from '../components/games/MoleGame/MoleGame';
import BalanceGame from '../components/games/BalanceGame';
import LabGame from '../components/games/LabGame';
import { DATA_GRADE_7 } from '../data/grade7';
import { DATA_GRADE_8 } from '../data/grade8';
import { DATA_GRADE_9 } from '../data/grade9';
import { DATA_PERIODIC_GRADE_7, DATA_LEWIS_GRADE_7 } from '../data/grade7ReusedData';
import { DATA_REACTION_CHAIN_GRADE_9 } from '../data/reactionChainData';
import { VALENCE_COMPOUNDS } from '../data/valenceData';
import { DATA_MOLE } from '../data/moleData';

afterEach(() => cleanup());

function renderAsStudent(ui) {
  return render(
    <WorksheetProvider>
      <TeacherSessionContext.Provider value={{ isStudentView: true }}>
        {ui}
      </TeacherSessionContext.Provider>
    </WorksheetProvider>,
  );
}

describe('Rà soát không lộ đáp án trước khi trả lời & gõ số bàn phím (Lớp 7, 8, 9)', () => {
  it('2.3 Trọng tâm lớp 7, 8, 9: trước khi trả lời chỉ hiện tên bài, sau khi trả lời mới hiện tiêu đề câu', () => {
    const g8Drills = DATA_GRADE_8.filter((x) => x.gameId === 'drill');
    const targetItem = g8Drills.find((x) => /Bọt khí chưa chắc/i.test(x.title)) || g8Drills[0];
    expect(targetItem).toBeTruthy();

    const { container, getByTestId, queryByTestId } = renderAsStudent(
      <DrillGame items={[targetItem]} gradeFilter="8" soundEnabled={false} onScore={() => {}} />,
    );

    // Trước khi trả lời: hiện tên bài, KHÔNG hiện tiêu đề câu
    expect(getByTestId('drill-lesson-label').textContent).toContain(targetItem.topic);
    expect(queryByTestId('drill-revealed-title')).toBeNull();
    expect(container.textContent).not.toContain(targetItem.title);

    // Chọn đúng đáp án và Nộp bài -> sau khi làm đúng mới hiện tiêu đề câu (GOP-4 Phần 2)
    const rightText = targetItem.options[targetItem.ans ?? 0];
    const rightBtn = [0, 1, 2, 3]
      .map((i) => getByTestId(`drill-choice-${i}`))
      .find((b) => b.textContent.includes(rightText));
    fireEvent.click(rightBtn);
    fireEvent.click(getByTestId('drill-submit-btn'));
    expect(getByTestId('drill-revealed-title').textContent).toContain(targetItem.title);
  });

  it('2.4 Bảng tuần hoàn lớp 7: không lộ vỏ electron hay chu kì/nhóm trước khi trả lời (chỉ mở khi bấm Gợi ý)', () => {
    const { container, getByTestId, queryByTestId } = renderAsStudent(
      <Grade7PeriodicPanel items={DATA_PERIODIC_GRADE_7} soundEnabled={false} onScore={() => {}} />,
    );
    expect(container.textContent).not.toContain('vỏ electron:');
    expect(container.textContent).not.toContain('số lớp electron');
    expect(queryByTestId('g7-pt-hint-box')).toBeNull();

    // Bấm Gợi ý mới mở
    fireEvent.click(getByTestId('g7-pt-hint-btn'));
    expect(getByTestId('g7-pt-hint-box')).toBeTruthy();
  });

  it('2.4 Liên kết lớp 7 ở chế độ học sinh: tiêu đề không lộ "liên kết ion" và ẩn bước Sau trước khi nộp bài', () => {
    const { getByTestId, queryByTestId } = renderAsStudent(
      <Grade7BondingPanel items={DATA_LEWIS_GRADE_7} soundEnabled={false} onScore={() => {}} />,
    );
    expect(getByTestId('g7-bond-title').textContent.toLowerCase()).not.toContain('liên kết ion');
    expect(queryByTestId('g7-bond-next-step')).toBeNull();
    expect(queryByTestId('g7-bond-noble-note')).toBeNull();
  });

  it('2.4 Tốc độ lớp 8: lựa chọn dự đoán không lộ "(247,9 mL)" và đồ thị ẩn đường tiệm cận trước khi chạy', () => {
    const { container, getByTestId } = renderAsStudent(
      <Grade8RateSimPanel soundEnabled={false} />,
    );
    expect(getByTestId('g8-pred-gas-equal').textContent).toBe('Bằng nhau');
    expect(container.textContent).not.toContain('247,9 mL (tối đa)');
  });

  it('2.4 Chuỗi chuyển hóa lớp 9: ẩn tên chuỗi lộ sản phẩm trước khi hoàn thành, vẫn giữ điều kiện ở mức Dễ', () => {
    const ethPlastic = DATA_REACTION_CHAIN_GRADE_9.find((c) => c.id === 'ch_9_10');
    const { getByTestId, container } = renderAsStudent(
      <ReactionChainGame items={[ethPlastic]} gradeFilter="9" soundEnabled={false} onScore={() => {}} />,
    );
    expect(getByTestId('chain-title').textContent).not.toContain(ethPlastic.title);
    expect(container.textContent).not.toContain('Ethylene thành nhựa');
    // Mức Dễ vẫn hiện điều kiện trên mũi tên
    expect(getByTestId('chain-arrow-1').textContent).toContain('H₂SO₄');
  });

  it('2.4 Tính toán lớp 8–9: nhận cả dấu phẩy và dấu chấm, đồng thời không lộ "M là Mg" trước khi giải bước', () => {
    const mgItem = DATA_MOLE.find((m) => m.id === 'mole_9_17');
    expect(mgItem).toBeTruthy();

    const { container } = renderAsStudent(
      <MoleGame items={[mgItem]} gradeFilter="9" soundEnabled={false} onScore={() => {}} />,
    );
    expect(container.textContent).not.toContain('M là Mg');

    // Kiểm tra chế độ điền đáp số nhận cả dấu phẩy (1,2) và dấu chấm (1.2)
    const g8InputItem = DATA_MOLE.find((m) => m.grade === 8 && typeof m.answer === 'number');
    cleanup();
    const commaAns = String(g8InputItem.answer).replace('.', ',');
    const r1 = renderAsStudent(
      <MoleGame items={[{ ...g8InputItem, mode: 'input' }]} gradeFilter="8" soundEnabled={false} onScore={() => {}} />,
    );
    fireEvent.change(r1.getByTestId('mole-input-field').querySelector('input'), { target: { value: commaAns } });
    fireEvent.click(r1.getByTestId('mole-input-check-btn'));
    expect(r1.getByTestId('mole-input-feedback').textContent).toContain('Chính xác');

    cleanup();
    const dotAns = String(g8InputItem.answer);
    const r2 = renderAsStudent(
      <MoleGame items={[{ ...g8InputItem, mode: 'input' }]} gradeFilter="8" soundEnabled={false} onScore={() => {}} />,
    );
    fireEvent.change(r2.getByTestId('mole-input-field').querySelector('input'), { target: { value: dotAns } });
    fireEvent.click(r2.getByTestId('mole-input-check-btn'));
    expect(r2.getByTestId('mole-input-feedback').textContent).toContain('Chính xác');
  });

  it('2.2 Cân bằng PT lớp 9: ô hệ số gõ trực tiếp bằng bàn phím (kể cả xóa trống rồi gõ lại) và Enter kiểm tra được', () => {
    const g9Bals = DATA_GRADE_9.filter((x) => x.gameId === 'balance' && x.id === 'bal_9_13');
    const eq = g9Bals[0] || DATA_GRADE_9.find((x) => x.gameId === 'balance');
    expect(eq).toBeTruthy();

    const { getByTestId } = renderAsStudent(
      <BalanceGame items={[eq]} gradeFilter="9" soundEnabled={false} onScore={() => {}} />,
    );
    const r0 = getByTestId('coeff-r-0');
    fireEvent.change(r0, { target: { value: '' } });
    expect(r0.value).toBe('');
    for (let i = 0; i < eq.reactants.length; i += 1) {
      fireEvent.change(getByTestId(`coeff-r-${i}`), { target: { value: String(eq.answerCoeffs[i]) } });
    }
    for (let i = 0; i < eq.products.length; i += 1) {
      fireEvent.change(getByTestId(`coeff-p-${i}`), {
        target: { value: String(eq.answerCoeffs[eq.reactants.length + i]) },
      });
    }
    fireEvent.keyDown(getByTestId('coeff-p-0'), { key: 'Enter' });
    expect(getByTestId('balance-status').textContent).toContain('Đúng');
  });

  it('2.4 Nhận biết lớp 9: xáo trộn thứ tự nút thuốc thử nên đáp án đúng không luôn ở vị trí đầu', () => {
    const g9Labs = DATA_GRADE_9.filter((x) => x.gameId === 'lab' && /^lab_9_(7|8|9|10|11|12)$/.test(x.id));
    expect(g9Labs).toHaveLength(6);

    const firstPositions = g9Labs.map((lab) => {
      const { container, unmount } = renderAsStudent(
        <LabGame items={[lab]} gradeFilter="9" soundEnabled={false} onScore={() => {}} />,
      );
      const btns = Array.from(container.querySelectorAll('[data-testid^="lab-reagent-"]'));
      const correctIdx = btns.findIndex((b) => b.getAttribute('data-testid') === `lab-reagent-${lab.correctReagent}`);
      unmount();
      return correctIdx;
    });
    // Không phải cả 6 bài đều ở vị trí 0
    expect(firstPositions.some((idx) => idx > 0)).toBe(true);
  });

  it('2.4 Ghép hóa trị (Tìm hóa trị): không hiện sẵn công thức quy tắc trước khi bấm Gợi ý', () => {
    const { getByTestId, queryByTestId, container } = renderAsStudent(
      <ValenceGame items={[VALENCE_COMPOUNDS[2]]} soundEnabled={false} />,
    );
    fireEvent.click(getByTestId('valence-mode-find'));
    expect(container.textContent).not.toContain('a × x = b × y');
    expect(queryByTestId('valence-find-hint-box')).toBeNull();
    fireEvent.click(getByTestId('valence-find-hint-btn'));
    expect(getByTestId('valence-find-hint-box').textContent).toContain('a × x = b × y');
  });
});
