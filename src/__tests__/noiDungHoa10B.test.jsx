// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest';
import React from 'react';
import { render, fireEvent, cleanup, within } from '@testing-library/react';
import {
  ALL_DATA,
  CURRICULUM_TREE,
  DATA_GRADE_10,
  DATA_MOLE,
  DATA_THERMO_KINETICS,
} from '../data';
import { DATA_HALOGEN_PRACTICE } from '../data/halogenPracticeData';
import DrillGame from '../components/games/DrillGame';
import MoleGame from '../components/games/MoleGame/MoleGame';
import ThermoKineticsGame from '../components/games/ThermoKineticsGame';
import HalogenPracticePanel from '../components/games/HalogenPracticePanel';
import { RoomCodeGeneratorPanel } from '../components/SharedUI';
import { computeCurriculumGroups, computeChapterGroups } from '../components/CurriculumFilterBar';
import { decodeRoomCode } from '../utils/accessControl';

afterEach(() => {
  cleanup();
});

const NEW_27_MANIFEST = [
  // Mở đầu (3)
  { id: 'drl_10_73', gameId: 'drill', chapterId: 'k10_c0', mode: 'choice', expectedAns: 1 },
  { id: 'drl_10_74', gameId: 'drill', chapterId: 'k10_c0', mode: 'choice', expectedAns: 2 },
  { id: 'drl_10_75', gameId: 'drill', chapterId: 'k10_c0', mode: 'true_false' },
  // Chương 1 (4)
  { id: 'mole_10_41', gameId: 'mole', chapterId: 'k10_c1', mode: 'input', answer: 1.97, tolerance: 0.02, unit: 'Å' },
  { id: 'mole_10_42', gameId: 'mole', chapterId: 'k10_c1', mode: 'input', answer: 600, tolerance: 1, unit: 'm' },
  { id: 'drl_10_76', gameId: 'drill', chapterId: 'k10_c1', mode: 'true_false' },
  { id: 'drl_10_77', gameId: 'drill', chapterId: 'k10_c1', mode: 'true_false' },
  // Chương 2 (4)
  { id: 'mole_10_43', gameId: 'mole', chapterId: 'k10_c2', mode: 'choice', expectedAns: 1 },
  { id: 'mole_10_44', gameId: 'mole', chapterId: 'k10_c2', mode: 'input', answer: 54.5, tolerance: 0.2, unit: '%' },
  { id: 'drl_10_78', gameId: 'drill', chapterId: 'k10_c2', mode: 'true_false' },
  { id: 'drl_10_79', gameId: 'drill', chapterId: 'k10_c2', mode: 'true_false' },
  // Chương 3 (4)
  { id: 'drl_10_80', gameId: 'drill', chapterId: 'k10_c3', mode: 'true_false' },
  { id: 'drl_10_81', gameId: 'drill', chapterId: 'k10_c3', mode: 'choice', expectedAns: 2 },
  { id: 'drl_10_82', gameId: 'drill', chapterId: 'k10_c3', mode: 'choice', expectedAns: 3 },
  { id: 'mole_10_45', gameId: 'mole', chapterId: 'k10_c3', mode: 'input', answer: 101, tolerance: 1, unit: 'ppm' },
  // Chương 4 (4)
  { id: 'drl_10_83', gameId: 'drill', chapterId: 'k10_c4', mode: 'true_false' },
  { id: 'drl_10_84', gameId: 'drill', chapterId: 'k10_c4', mode: 'true_false' },
  { id: 'mole_10_46', gameId: 'mole', chapterId: 'k10_c4', mode: 'input', answer: 0.06, tolerance: 0.001, unit: 'M' },
  { id: 'mole_10_47', gameId: 'mole', chapterId: 'k10_c4', mode: 'input', answer: 10.0, tolerance: 0.1, unit: 'mg' },
  // Chương 5 (2)
  { id: 'tk_c5_39', gameId: 'thermo_kinetics', chapterId: 'k10_c5', mode: 'short_answer', answer: 53, tolerance: 0, unit: 'ấm' },
  { id: 'tk_c5_40', gameId: 'thermo_kinetics', chapterId: 'k10_c5', mode: 'short_answer', answer: 11.3, tolerance: 0.1, unit: '°C' },
  // Chương 6 (4)
  { id: 'tk_c6_37', gameId: 'thermo_kinetics', chapterId: 'k10_c6', mode: 'short_answer', answer: 12, tolerance: 0.1, unit: 'giờ' },
  { id: 'tk_c6_38', gameId: 'thermo_kinetics', chapterId: 'k10_c6', mode: 'short_answer', answer: 1.72, tolerance: 0.01, unit: '× 10⁻⁵ M/h' },
  { id: 'tk_c6_39', gameId: 'thermo_kinetics', chapterId: 'k10_c6', mode: 'short_answer', answer: 2.1, tolerance: 0.05, unit: '' },
  { id: 'tk_c6_40', gameId: 'thermo_kinetics', chapterId: 'k10_c6', mode: 'true_false' },
  // Chương 7 (2)
  { id: 'hal_ch7_52', gameId: 'halogen', chapterId: 'k10_c7', mode: 'choice', expectedAns: 2 },
  { id: 'hal_ch7_53', gameId: 'halogen', chapterId: 'k10_c7', mode: 'short_answer', answer: 114, tolerance: 1, unit: 'mL' },
];

const COMBINED_BY_ID = Object.fromEntries(
  [...ALL_DATA, ...DATA_HALOGEN_PRACTICE].map((it) => [it.id, it]),
);

describe('Prompt B (nhánh noi-dung-hoa-10-b): Chương Mở đầu k10_c0 & 27 câu mới Hóa 10', () => {
  it('Đủ đúng 27 câu mới, phân bổ đúng chương (Mở đầu 3; Ch.1–4,6 mỗi chương 4; Ch.5,7 mỗi chương 2) và không trùng id', () => {
    expect(NEW_27_MANIFEST).toHaveLength(27);

    const byChapter = {};
    for (const meta of NEW_27_MANIFEST) {
      const found = COMBINED_BY_ID[meta.id];
      expect(found, `Không tìm thấy câu ${meta.id}`).toBeDefined();
      expect(found.chapterId).toBe(meta.chapterId);
      expect(found.grade).toBe(10);
      expect(found.mode).toBe(meta.mode);
      expect(Array.isArray(found.stepByStepHint) && found.stepByStepHint.length >= 1).toBe(true);
      expect(Boolean(found.coreExplanation && found.coreExplanation.length > 10)).toBe(true);
      byChapter[meta.chapterId] = (byChapter[meta.chapterId] || 0) + 1;
    }

    expect(byChapter).toEqual({
      k10_c0: 3,
      k10_c1: 4,
      k10_c2: 4,
      k10_c3: 4,
      k10_c4: 4,
      k10_c5: 2,
      k10_c6: 4,
      k10_c7: 2,
    });

    // Kiểm tra tổng id không trùng lặp trên toàn kho dữ liệu
    const allIds = [...DATA_GRADE_10, ...DATA_MOLE, ...DATA_THERMO_KINETICS, ...DATA_HALOGEN_PRACTICE].map((x) => x.id);
    expect(new Set(allIds).size).toBe(allIds.length);
  });

  it('Việc 2: Chương Mở đầu k10_c0 đứng trước k10_c1, chỉ hiện ở bộ lọc của trò chơi có câu k10_c0, và RoomCodeGeneratorPanel khóa k10_c0 khi game không có câu Mở đầu', () => {
    const g10Chapters = CURRICULUM_TREE[10].chapters;
    expect(g10Chapters[0].id).toBe('k10_c0');
    expect(g10Chapters[0].label).toBe('Mở đầu');
    expect(g10Chapters[1].id).toBe('k10_c1');

    // Bộ lọc chương: Drill có k10_c0 ở đầu, còn Mole/Lab/ThermoKinetics/Balance không có k10_c0
    const drillChapters = computeChapterGroups(
      computeCurriculumGroups(ALL_DATA.filter((it) => it.gameId === 'drill' && it.grade === 10)),
    ).map((c) => c.chapterId);
    expect(drillChapters[0]).toBe('k10_c0');

    for (const gId of ['mole', 'lab', 'thermo_kinetics', 'balance', 'lewis', 'orbital']) {
      const chIds = computeChapterGroups(
        computeCurriculumGroups(ALL_DATA.filter((it) => it.gameId === gId && it.grade === 10)),
      ).map((c) => c.chapterId);
      expect(chIds, `Game ${gId} không có câu k10_c0 nên không được hiện k10_c0`).not.toContain('k10_c0');
    }

    // RoomCodeGeneratorPanel ở trang chủ: cho chọn riêng Mở đầu -> sinh mã giải mã ra đúng ['k10_c0']
    const homeView = render(
      React.createElement(RoomCodeGeneratorPanel, {
        initialGrade: '10',
        initialChapterIds: [],
        gameId: 'home',
        hideGameToggle: true,
      }),
    );
    fireEvent.click(homeView.getByTestId('room-tab-assign'));
    const introBtnHome = homeView.getByTestId('room-gen-chapter-k10_c0');
    expect(introBtnHome.disabled).toBe(false);
    fireEvent.click(introBtnHome);
    fireEvent.click(homeView.getByTestId('create-room-code-btn'));
    const introOnlyCode = homeView.getByTestId('generated-room-code').textContent.trim();
    expect(introOnlyCode.replace(/-/g, '')).toHaveLength(8);
    expect(decodeRoomCode(introOnlyCode)).toMatchObject({
      valid: true,
      grade: '10',
      chapterIds: ['k10_c0'],
      gameId: 'home',
      guest: true,
    });
    cleanup();

    // RoomCodeGeneratorPanel ở trò Lewis (không có câu Mở đầu) với checkbox mở thẳng game này bật -> khóa nút Mở đầu
    const lewisView = render(
      React.createElement(RoomCodeGeneratorPanel, {
        initialGrade: '10',
        initialChapterIds: [],
        gameId: 'lewis',
        hideGameToggle: false,
      }),
    );
    fireEvent.click(lewisView.getByTestId('room-tab-assign'));
    expect(lewisView.getByTestId('room-gen-chapter-k10_c0').disabled).toBe(true);
    // Bỏ chọn "Mở thẳng game này" -> cho chọn lại Mở đầu
    const onlyGameCheckbox = lewisView.container.querySelector('input[type="checkbox"]');
    fireEvent.click(onlyGameCheckbox);
    expect(lewisView.getByTestId('room-gen-chapter-k10_c0').disabled).toBe(false);
    cleanup();

    // RoomCodeGeneratorPanel ở trò Drill (có 3 câu Mở đầu) -> cho chọn Mở đầu
    const drillView = render(
      React.createElement(RoomCodeGeneratorPanel, {
        initialGrade: '10',
        initialChapterIds: [],
        gameId: 'drill',
        hideGameToggle: false,
      }),
    );
    fireEvent.click(drillView.getByTestId('room-tab-assign'));
    expect(drillView.getByTestId('room-gen-chapter-k10_c0').disabled).toBe(false);
    cleanup();

    // Mã 6 ký tự cũ không còn vào được nữa
    expect(decodeRoomCode('RCKULG').valid).toBe(false);
    expect(decodeRoomCode('E67L6M').valid).toBe(false);
  });

  it('Chấm thử tương tác đầy đủ 12 câu Drill mới (4 choice có ans ≠ 0 + 8 true_false): đúng, sai, gợi ý & lời giải', () => {
    const drillIds = NEW_27_MANIFEST.filter((m) => m.gameId === 'drill').map((m) => m.id);
    expect(drillIds).toHaveLength(12);

    for (const id of drillIds) {
      const item = COMBINED_BY_ID[id];
      const { getByTestId, queryByTestId } = render(
        React.createElement(DrillGame, {
          items: [item],
          onScore: () => {},
          soundEnabled: false,
          teacherMode: false,
          globalStreak: 0,
          gradeFilter: '10',
        }),
      );

      // Mở gợi ý -> hiện đầy đủ stepByStepHint
      fireEvent.click(getByTestId('drill-hint-btn'));
      expect(getByTestId('drill-hint-box').textContent).toContain(item.stepByStepHint[0]);

      if (item.mode === 'choice') {
        const correctText = item.options[item.ans];
        const optBtns = [0, 1, 2, 3].map((i) => getByTestId(`drill-choice-${i}`));
        const rightBtnIdx = optBtns.findIndex((b) => b.textContent.includes(correctText));
        expect(rightBtnIdx, `${id}: không tìm thấy đáp án đúng sau khi trộn`).toBeGreaterThanOrEqual(0);
        const wrongBtnIdx = rightBtnIdx === 0 ? 1 : 0;

        // 1. Chọn đáp án SAI -> chấm sai
        fireEvent.click(optBtns[wrongBtnIdx]);
        fireEvent.click(getByTestId('drill-submit-btn'));
        expect(getByTestId('drill-feedback').textContent).toContain('✗ Sai');
        expect(getByTestId('drill-feedback').textContent).toContain(item.coreExplanation);

        // 2. Làm lại -> chọn đáp án ĐÚNG -> chấm đúng
        fireEvent.click(getByTestId('drill-reset-btn'));
        expect(queryByTestId('drill-feedback')).toBeNull();
        fireEvent.click(getByTestId(`drill-choice-${rightBtnIdx}`));
        fireEvent.click(getByTestId('drill-submit-btn'));
        expect(getByTestId('drill-feedback').textContent).toContain('✓ Đúng');
        expect(getByTestId('drill-feedback').textContent).toContain(item.coreExplanation);
      } else {
        // true_false: 1. Chọn 1 ý sai -> chấm sai
        item.statements.forEach((st, idx) => {
          const pick = idx === 0 ? !st.isTrue : st.isTrue;
          fireEvent.click(getByTestId(`drill-tf-${st.id}-${pick ? 'true' : 'false'}`));
        });
        fireEvent.click(getByTestId('drill-submit-btn'));
        expect(getByTestId('drill-feedback').textContent).toContain('✗ Sai');
        expect(getByTestId('drill-feedback').textContent).toContain(item.coreExplanation);

        // 2. Làm lại -> chọn cả 4 ý đúng -> chấm đúng + hiện giải thích từng ý
        fireEvent.click(getByTestId('drill-reset-btn'));
        item.statements.forEach((st) => {
          fireEvent.click(getByTestId(`drill-tf-${st.id}-${st.isTrue ? 'true' : 'false'}`));
        });
        fireEvent.click(getByTestId('drill-submit-btn'));
        expect(getByTestId('drill-feedback').textContent).toContain('✓ Đúng');
        expect(getByTestId('drill-feedback').textContent).toContain(item.coreExplanation);
        item.statements.forEach((st) => {
          expect(getByTestId(`drill-tf-row-${st.id}`).textContent).toContain(st.explain);
        });
      }

      cleanup();
    }
  });

  it('Chấm thử tương tác đầy đủ 7 câu Mole mới (1 choice + 6 input nhận cả dấu phẩy và dấu chấm): đúng, sai, gợi ý & lời giải', () => {
    const moleIds = NEW_27_MANIFEST.filter((m) => m.gameId === 'mole').map((m) => m.id);
    expect(moleIds).toHaveLength(7);

    for (const id of moleIds) {
      const item = COMBINED_BY_ID[id];
      const { getByTestId } = render(
        React.createElement(MoleGame, {
          items: [item],
          onScore: () => {},
          soundEnabled: false,
          teacherMode: false,
          globalStreak: 0,
        }),
      );

      // Mở gợi ý
      fireEvent.click(getByTestId('mole-hint-btn'));
      expect(getByTestId('mole-hint-box').textContent).toContain(item.stepByStepHint[0]);

      if (item.mode === 'choice') {
        const correctText = item.options[item.correctIndex];
        const optBtns = [0, 1, 2, 3].map((i) => getByTestId(`mole-choice-${i}`));
        const rightIdx = optBtns.findIndex((b) => b.textContent.includes(correctText));
        expect(rightIdx).toBeGreaterThanOrEqual(0);
        const wrongIdx = rightIdx === 0 ? 1 : 0;

        // Chọn sai
        fireEvent.click(optBtns[wrongIdx]);
        fireEvent.click(getByTestId('mole-choice-submit-btn'));
        expect(getByTestId('mole-choice-feedback').textContent).toContain('✗ Sai');
        expect(getByTestId('mole-choice-feedback').textContent).toContain(correctText);
        expect(getByTestId('mole-solution-box').textContent).toContain(item.coreExplanation);
        cleanup();
        sessionStorage.clear();

        // Chọn đúng
        const view2 = render(
          React.createElement(MoleGame, {
            items: [item],
            onScore: () => {},
            soundEnabled: false,
            teacherMode: false,
            globalStreak: 0,
          }),
        );
        const optBtns2 = [0, 1, 2, 3].map((i) => view2.getByTestId(`mole-choice-${i}`));
        const rightIdx2 = optBtns2.findIndex((b) => b.textContent.includes(correctText));
        fireEvent.click(optBtns2[rightIdx2]);
        fireEvent.click(view2.getByTestId('mole-choice-submit-btn'));
        expect(view2.getByTestId('mole-choice-feedback').textContent).toContain('✓ Đúng');
        expect(view2.getByTestId('mole-solution-box').textContent).toContain(item.coreExplanation);
      } else {
        const input = getByTestId('mole-input-field').querySelector('input');
        const checkBtn = getByTestId('mole-input-check-btn');

        // 1. Nhập sai
        fireEvent.change(input, { target: { value: '99999' } });
        fireEvent.click(checkBtn);
        expect(getByTestId('mole-input-feedback').textContent).toContain('Chưa đúng');

        // 2. Nhập đúng bằng dấu chấm (1.97, 54.5, 0.06, 10)
        fireEvent.change(input, { target: { value: String(item.answer) } });
        fireEvent.click(checkBtn);
        expect(getByTestId('mole-input-feedback').textContent).toContain('Chính xác');
        expect(getByTestId('mole-solution-box').textContent).toContain(item.coreExplanation);

        // 3. Nhập đúng bằng dấu phẩy (1,97, 54,5, 0,06, 10,0)
        const commaStr = Number.isInteger(item.answer) ? `${item.answer},0` : String(item.answer).replace('.', ',');
        fireEvent.change(input, { target: { value: commaStr } });
        fireEvent.click(checkBtn);
        expect(getByTestId('mole-input-feedback').textContent).toContain('Chính xác');
      }

      cleanup();
    }
  });

  it('Chấm thử tương tác đầy đủ 6 câu ThermoKinetics mới (5 short_answer nhận cả phẩy/chấm + 1 true_false): đúng, sai, gợi ý & lời giải', () => {
    const tkIds = NEW_27_MANIFEST.filter((m) => m.gameId === 'thermo_kinetics').map((m) => m.id);
    expect(tkIds).toHaveLength(6);

    for (const id of tkIds) {
      const item = COMBINED_BY_ID[id];
      const { getByTestId, container } = render(
        React.createElement(ThermoKineticsGame, {
          items: [item],
          onScore: () => {},
          soundEnabled: false,
          teacherMode: false,
          globalStreak: 0,
        }),
      );

      // Chuyển sang tab Luyện tập
      fireEvent.click(getByTestId('tk-tab-practice'));

      // Mở gợi ý
      fireEvent.click(getByTestId('tk-hint-btn'));
      expect(container.textContent).toContain(item.stepByStepHint[0]);

      if (item.mode === 'short_answer') {
        const getTkInput = () => getByTestId('tk-short-input').querySelector('input');

        // 1. Nhập sai (riêng tk_c5_39 có tolerance = 0 nên 54 phải sai)
        const wrongVal = id === 'tk_c5_39' ? '54' : '99999';
        fireEvent.change(getTkInput(), { target: { value: wrongVal } });
        fireEvent.click(getByTestId('tk-check-btn'));
        expect(container.textContent).toContain('Chưa đúng');
        expect(container.textContent).toContain(item.coreExplanation);

        // 2. Làm lại -> nhập đúng bằng dấu phẩy
        fireEvent.click(getByTestId('tk-reset-btn'));
        const commaVal = Number.isInteger(item.answer) ? String(item.answer) : String(item.answer).replace('.', ',');
        fireEvent.change(getTkInput(), { target: { value: commaVal } });
        fireEvent.click(getByTestId('tk-check-btn'));
        expect(container.textContent).toContain('Chính xác');
        expect(container.textContent).toContain(item.coreExplanation);

        // 3. Làm lại -> nhập đúng bằng dấu chấm
        fireEvent.click(getByTestId('tk-reset-btn'));
        fireEvent.change(getTkInput(), { target: { value: String(item.answer) } });
        fireEvent.click(getByTestId('tk-check-btn'));
        expect(container.textContent).toContain('Chính xác');
      } else {
        const tfArea = getByTestId('tk-tf-area');
        const rows = Array.from(tfArea.children);
        expect(rows).toHaveLength(4);

        // 1. Chọn 1 ý sai -> chấm sai
        item.statements.forEach((st, i) => {
          const pick = i === 0 ? !st.isTrue : st.isTrue;
          fireEvent.click(within(rows[i]).getByRole('button', { name: pick ? 'Đúng' : 'Sai' }));
        });
        fireEvent.click(getByTestId('tk-check-btn'));
        expect(container.textContent).toContain('Bạn làm đúng 3/4 ý');
        expect(container.textContent).toContain(item.coreExplanation);

        // 2. Làm lại -> chọn cả 4 ý đúng -> chấm đúng + hiện giải thích từng ý
        fireEvent.click(getByTestId('tk-reset-btn'));
        const rows2 = Array.from(getByTestId('tk-tf-area').children);
        item.statements.forEach((st, i) => {
          fireEvent.click(within(rows2[i]).getByRole('button', { name: st.isTrue ? 'Đúng' : 'Sai' }));
        });
        fireEvent.click(getByTestId('tk-check-btn'));
        expect(container.textContent).toContain('Đúng. Bạn xác định đúng cả 4/4 nhận định');
        expect(container.textContent).toContain(item.coreExplanation);
        item.statements.forEach((st) => {
          expect(container.textContent).toContain(st.explain);
        });
      }

      cleanup();
    }
  });

  it('Chấm thử tương tác đầy đủ 2 câu Halogen mới (hal_ch7_52 choice ans=2 & hal_ch7_53 short_answer=114): đúng, sai, gợi ý & lời giải', () => {
    const hal52 = COMBINED_BY_ID.hal_ch7_52;
    const hal53 = COMBINED_BY_ID.hal_ch7_53;

    // 1. Kiểm tra hal_ch7_52 (choice, ans = 2)
    {
      const { getByTestId, container } = render(
        React.createElement(HalogenPracticePanel, { soundEnabled: false, teacherMode: false }),
      );
      fireEvent.click(getByTestId('ch7-mode-choice'));
      // Chọn đúng câu hal_ch7_52 bằng cách duyệt qua các nút số câu hoặc dropdown
      const nextBtn = within(container).getByRole('button', { name: /Câu tiếp/i });
      let found52 = container.textContent.includes(hal52.question);
      for (let step = 0; step < 30 && !found52; step++) {
        fireEvent.click(nextBtn);
        found52 = container.textContent.includes(hal52.question);
      }
      expect(found52, 'Không tìm thấy hal_ch7_52 trong HalogenPracticePanel').toBe(true);

      // Mở gợi ý
      fireEvent.click(getByTestId('ch7-hint-btn'));
      expect(getByTestId('ch7-hint-box').textContent).toContain(hal52.stepByStepHint[0]);

      const correctText = hal52.options[hal52.ans];
      const optBtns = [0, 1, 2, 3].map((i) => getByTestId(`ch7-choice-${i}`));
      const rightIdx = optBtns.findIndex((b) => b.textContent.includes(correctText));
      expect(rightIdx).toBeGreaterThanOrEqual(0);
      const wrongIdx = rightIdx === 0 ? 1 : 0;

      // Chọn sai
      fireEvent.click(optBtns[wrongIdx]);
      fireEvent.click(getByTestId('ch7-submit-btn'));
      expect(getByTestId('ch7-feedback').textContent).toContain('✗ Chưa chính xác');
      expect(getByTestId('ch7-answer-box').textContent).toContain(hal52.coreExplanation);

      // Làm lại -> chọn đúng
      fireEvent.click(getByTestId('ch7-reset-btn'));
      fireEvent.click(getByTestId(`ch7-choice-${rightIdx}`));
      fireEvent.click(getByTestId('ch7-submit-btn'));
      expect(getByTestId('ch7-feedback').textContent).toContain('✓ Chính xác');
      expect(getByTestId('ch7-answer-box').textContent).toContain(hal52.coreExplanation);
      cleanup();
    }

    // 2. Kiểm tra hal_ch7_53 (short_answer, answer = 114, tolerance = 1)
    {
      const { getByTestId, container } = render(
        React.createElement(HalogenPracticePanel, { soundEnabled: false, teacherMode: false }),
      );
      fireEvent.click(getByTestId('ch7-mode-short_answer'));
      const nextBtn = within(container).getByRole('button', { name: /Câu tiếp/i });
      let found53 = container.textContent.includes(hal53.question);
      for (let step = 0; step < 20 && !found53; step++) {
        fireEvent.click(nextBtn);
        found53 = container.textContent.includes(hal53.question);
      }
      expect(found53, 'Không tìm thấy hal_ch7_53 trong HalogenPracticePanel').toBe(true);

      // Mở gợi ý
      fireEvent.click(getByTestId('ch7-hint-btn'));
      expect(getByTestId('ch7-hint-box').textContent).toContain(hal53.stepByStepHint[0]);

      // Nhập sai
      const getHalInput = () => getByTestId('ch7-sa-input').querySelector('input');
      fireEvent.change(getHalInput(), { target: { value: '999' } });
      fireEvent.click(getByTestId('ch7-submit-btn'));
      expect(getByTestId('ch7-feedback').textContent).toContain('✗ Chưa chính xác');
      expect(getByTestId('ch7-answer-box').textContent).toContain(hal53.coreExplanation);

      // Nhập đúng bằng dấu chấm và dấu phẩy
      fireEvent.change(getHalInput(), { target: { value: '114' } });
      fireEvent.click(getByTestId('ch7-submit-btn'));
      expect(getByTestId('ch7-feedback').textContent).toContain('✓ Chính xác');

      fireEvent.click(getByTestId('ch7-reset-btn'));
      fireEvent.change(getHalInput(), { target: { value: '114,0' } });
      fireEvent.click(getByTestId('ch7-submit-btn'));
      expect(getByTestId('ch7-feedback').textContent).toContain('✓ Chính xác');
      cleanup();
    }
  });
});
