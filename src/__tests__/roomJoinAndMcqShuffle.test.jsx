// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, fireEvent, cleanup, waitFor } from '@testing-library/react';

import App from '../App';
import ErrorBoundary from '../components/ErrorBoundary';
import DrillGame from '../components/games/DrillGame';
import BondComparisonPanel from '../components/games/BondComparisonPanel';
import HalogenPracticePanel from '../components/games/HalogenPracticePanel';
import IRGame from '../components/games/IRGame';
import ElectroEqGame from '../components/games/ElectroEqGame';
import { ALL_DATA } from '../data';
import { PRACTICE_QUESTIONS } from '../data/bondComparisonData';
import { DATA_HALOGEN_PRACTICE } from '../data/halogenPracticeData';
import {
  ADMIN_USER,
  ADMIN_PASS,
  encodeRoomCode,
  formatRoomCode,
} from '../utils/accessControl';

beforeEach(() => {
  window.sessionStorage.clear();
  window.localStorage.clear();
  window.history.replaceState(null, '', '/');
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('Lỗi 1: Vào lớp bằng mã 6 ký tự, đăng nhập & thoát chế độ giáo viên không dính React error #310', () => {
  it('Vào lớp bằng mã 6 ký tự 3 lần liên tiếp từ màn hình khóa (ẩn danh), không có lỗi console hay ErrorBoundary', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const roomCodes = [
      encodeRoomCode({ grade: '10', chapterIds: ['k10_c4'], gameId: 'drill', guest: true }),
      encodeRoomCode({ grade: '10', chapterIds: ['k10_c1'], gameId: 'orbital', guest: true }),
      encodeRoomCode({ grade: '10', chapterIds: ['k10_c3'], gameId: 'lewis', guest: true }),
    ];

    for (let attempt = 0; attempt < 3; attempt += 1) {
      window.sessionStorage.clear();
      window.localStorage.clear();
      window.history.replaceState(null, '', '/');

      const { getByTestId, container, unmount } = render(
        <ErrorBoundary isGlobal label="hệ thống ChemGames Hub">
          <App />
        </ErrorBoundary>,
      );

      // Trang chủ hiện thẳng ô nhập mã phòng (không còn tab chuyển)
      fireEvent.change(getByTestId('room-code-input'), { target: { value: roomCodes[attempt] } });
      fireEvent.click(getByTestId('room-code-submit'));

      await waitFor(() => {
        expect(getByTestId('room-code-active-badge').textContent).toContain(formatRoomCode(roomCodes[attempt]));
      });
      expect(container.textContent).not.toContain('Đã xảy ra lỗi khi hiển thị');

      // Thoát phòng (chuyển isLocked false -> true) cũng không gây lỗi hook (#300)
      fireEvent.click(getByTestId('exit-guest-preview-btn'));
      await waitFor(() => {
        expect(getByTestId('room-code-input')).toBeTruthy();
      });
      expect(container.textContent).not.toContain('Đã xảy ra lỗi khi hiển thị');

      unmount();
    }

    expect(errorSpy).not.toHaveBeenCalled();
  });

  it('Đăng nhập giáo viên từ /?giaovien=1, bật/tắt & thoát chế độ giáo viên và đăng xuất không có lỗi hook', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    window.history.replaceState(null, '', '/?giaovien=1');

    const { getByPlaceholderText, getByText, getByTestId, container } = render(
      <ErrorBoundary isGlobal label="hệ thống ChemGames Hub">
        <App />
      </ErrorBoundary>,
    );

    fireEvent.change(getByPlaceholderText('Nhập tài khoản giáo viên...'), { target: { value: ADMIN_USER } });
    fireEvent.change(getByPlaceholderText('Nhập mật khẩu...'), { target: { value: ADMIN_PASS } });
    fireEvent.click(getByText('Đăng nhập hệ thống'));

    await waitFor(() => {
      expect(getByTestId('header-teacher-menu-btn')).toBeTruthy();
    });
    expect(container.textContent).not.toContain('Đã xảy ra lỗi khi hiển thị');

    // Bật chế độ giáo viên -> hiện nút "Thoát chế độ giáo viên" -> bấm thoát
    fireEvent.click(getByTestId('header-teacher-menu-btn'));
    fireEvent.click(getByTestId('toggle-teacher-mode-btn'));
    await waitFor(() => {
      expect(getByTestId('exit-teacher-mode-btn')).toBeTruthy();
    });

    fireEvent.click(getByTestId('exit-teacher-mode-btn'));
    await waitFor(() => {
      expect(getByTestId('guest-preview-badge')).toBeTruthy();
    });
    expect(container.textContent).not.toContain('Đã xảy ra lỗi khi hiển thị');

    // Thoát chế độ xem thử / Khóa lại về màn hình nhập mã phòng
    fireEvent.click(getByTestId('exit-guest-preview-btn'));
    await waitFor(() => {
      expect(getByTestId('room-join-form')).toBeTruthy();
    });
    expect(container.textContent).not.toContain('Đã xảy ra lỗi khi hiển thị');
    expect(errorSpy).not.toHaveBeenCalled();
  });
});

describe('Lỗi 2: Trộn đáp án xác định cho DrillGame và các trò trắc nghiệm còn lại', () => {
  it('Mở 20 câu drill lớp 10: không sửa dữ liệu gốc, phân bố đủ A/B/C/D, giữ nguyên thứ tự sau nộp và chấm đúng theo chữ cái hiển thị', () => {
    const grade10Drills = ALL_DATA.filter((it) => it.gameId === 'drill' && it.grade === 10).slice(0, 20);
    expect(grade10Drills).toHaveLength(20);

    const originalSnapshots = grade10Drills.map((it) => ({
      id: it.id,
      options: [...it.options],
      ans: it.ans,
    }));

    const letterCounts = { A: 0, B: 0, C: 0, D: 0 };
    const letters = ['A', 'B', 'C', 'D'];

    for (let qIndex = 0; qIndex < grade10Drills.length; qIndex += 1) {
      const item = grade10Drills[qIndex];
      const expectedCorrectText = item.options[item.ans];
      const scoreCalls = [];

      const { getByTestId, unmount } = render(
        <DrillGame
          items={[item]}
          onScore={(pts, ok, meta) => scoreCalls.push({ pts, ok, meta })}
          soundEnabled={false}
          teacherMode={false}
          globalStreak={0}
          gradeFilter="10"
        />,
      );

      // Đọc 4 nút phương án trước khi nộp
      const beforeTexts = [0, 1, 2, 3].map((i) => getByTestId(`drill-choice-${i}`).textContent);
      const displayedCorrectIdx = [0, 1, 2, 3].find((i) => {
        const btn = getByTestId(`drill-choice-${i}`);
        return btn.querySelector('span:last-child')?.textContent === expectedCorrectText;
      });
      expect(displayedCorrectIdx).toBeGreaterThanOrEqual(0);
      expect(displayedCorrectIdx).toBeLessThanOrEqual(3);

      const displayedLetter = letters[displayedCorrectIdx];
      letterCounts[displayedLetter] += 1;

      // 1) Chọn phương án SAI trước -> kiểm tra chấm sai và dòng "Đáp án đúng là <chữ cái hiển thị>."
      const wrongIdx = (displayedCorrectIdx + 1) % 4;
      fireEvent.click(getByTestId(`drill-choice-${wrongIdx}`));
      fireEvent.click(getByTestId('drill-submit-btn'));

      const wrongFeedback = getByTestId('drill-feedback').textContent;
      expect(wrongFeedback).toContain(`✗ Sai – Đáp án đúng là ${displayedLetter}.`);
      expect(scoreCalls[scoreCalls.length - 1].ok).toBe(false);

      // Thứ tự hiển thị phải giữ nguyên sau khi nộp
      const afterWrongTexts = [0, 1, 2, 3].map((i) => getByTestId(`drill-choice-${i}`).textContent);
      expect(afterWrongTexts).toEqual(beforeTexts);

      // 2) Bấm Làm lại -> chọn phương án ĐÚNG -> chấm đúng (+15 điểm)
      fireEvent.click(getByTestId('drill-reset-btn'));
      fireEvent.click(getByTestId(`drill-choice-${displayedCorrectIdx}`));
      fireEvent.click(getByTestId('drill-submit-btn'));

      const rightFeedback = getByTestId('drill-feedback').textContent;
      expect(rightFeedback).toContain('✓ Đúng – Chính xác.');
      expect(scoreCalls[scoreCalls.length - 1].ok).toBe(true);
      expect(scoreCalls[scoreCalls.length - 1].pts).toBe(15);

      // Thứ tự hiển thị vẫn giữ nguyên sau khi nộp đúng
      const afterRightTexts = [0, 1, 2, 3].map((i) => getByTestId(`drill-choice-${i}`).textContent);
      expect(afterRightTexts).toEqual(beforeTexts);

      unmount();
    }

    // Đáp án đúng phải phân bố ở CẢ 4 vị trí A, B, C, D
    expect(letterCounts.A).toBeGreaterThan(0);
    expect(letterCounts.B).toBeGreaterThan(0);
    expect(letterCounts.C).toBeGreaterThan(0);
    expect(letterCounts.D).toBeGreaterThan(0);

    // Dữ liệu gốc tuyệt đối không bị thay đổi
    grade10Drills.forEach((it, idx) => {
      expect(it.options).toEqual(originalSnapshots[idx].options);
      expect(it.ans).toBe(originalSnapshots[idx].ans);
    });
  });

  it('DrillGame vẫn nhận diện đúng bẫy kiến thức (misconception) khi đáp án đã bị trộn', () => {
    const nh4no3 = ALL_DATA.find((it) => it.id === 'drl_10_3');
    expect(nh4no3).toBeDefined();

    const { getByTestId } = render(
      <DrillGame
        items={[nh4no3]}
        onScore={() => {}}
        soundEnabled={false}
        teacherMode={false}
        globalStreak={0}
        gradeFilter="10"
      />,
    );

    const trapBtnIdx = [0, 1, 2, 3].find((i) =>
      getByTestId(`drill-choice-${i}`).textContent.includes('+1 và +1'),
    );
    expect(trapBtnIdx).toBeGreaterThanOrEqual(0);

    fireEvent.click(getByTestId(`drill-choice-${trapBtnIdx}`));
    fireEvent.click(getByTestId('drill-submit-btn'));
    expect(getByTestId('drill-feedback').textContent).toContain('trung bình cộng số oxi hóa');
  });

  it('HalogenPracticePanel & BondComparisonPanel trộn đáp án MCQ phân bố A/B/C/D và chấm đúng', () => {
    // Kiểm tra HalogenPracticePanel (27 câu trắc nghiệm đều ans: 0 trong data gốc, sắp theo difficulty tăng dần)
    const halChoiceQs = DATA_HALOGEN_PRACTICE
      .filter((q) => q.mode === 'choice')
      .sort((a, b) => Number(a.difficulty || 2) - Number(b.difficulty || 2));
    const halOrigFirst = [...halChoiceQs[0].options];

    const halView = render(<HalogenPracticePanel soundEnabled={false} />);
    fireEvent.click(halView.getByTestId('ch7-mode-choice'));

    const halLetters = new Set();
    const firstQCorrectText = halChoiceQs[0].options[halChoiceQs[0].ans];
    const buttons = Array.from(halView.container.querySelectorAll('button')).filter((b) =>
      /^[ABCD]/.test(b.textContent.trim()) && b.querySelector('span.rounded-lg'),
    );
    expect(buttons).toHaveLength(4);
    const rightBtn = buttons.find((b) => b.textContent.includes(firstQCorrectText));
    expect(rightBtn).toBeTruthy();
    const displayedLetter = rightBtn.querySelector('span')?.textContent?.trim();
    halLetters.add(displayedLetter);
    fireEvent.click(rightBtn);
    fireEvent.click(halView.getByText('Nộp bài'));
    expect(halView.container.textContent).toContain('✓ Chính xác.');
    expect(halView.container.textContent).toContain(`ĐÁP ÁN CHUẨN: ${displayedLetter}. ${firstQCorrectText}`);
    expect(halChoiceQs[0].options).toEqual(halOrigFirst);
    halView.unmount();

    // Kiểm tra BondComparisonPanel (33 câu MCQ đều ans: 0 trong data gốc)
    const bondMcq = PRACTICE_QUESTIONS.find((q) => q.type === 'mcq');
    const bondOrig = [...bondMcq.options];
    const bondView = render(<BondComparisonPanel soundEnabled={false} onScore={() => {}} />);
    fireEvent.click(bondView.getByTestId('bond-subtab-practice'));
    // Chọn câu MCQ đầu tiên qua nút số câu nếu câu đầu là sort
    const firstMcqIdx = PRACTICE_QUESTIONS.findIndex((q) => q.type === 'mcq');
    const numButtons = Array.from(bondView.container.querySelectorAll('button')).filter(
      (b) => b.textContent.trim() === String(firstMcqIdx + 1),
    );
    if (numButtons.length > 0) fireEvent.click(numButtons[0]);

    const bondCorrectText = bondMcq.options[bondMcq.ans];
    const bondChoiceBtns = Array.from(bondView.container.querySelectorAll('button')).filter((b) =>
      /^[ABCD]/.test(b.textContent.trim()) && b.querySelector('span.rounded-lg'),
    );
    expect(bondChoiceBtns).toHaveLength(4);
    const bondRightBtn = bondChoiceBtns.find((b) => b.textContent.includes(bondCorrectText));
    expect(bondRightBtn).toBeTruthy();
    const bondLetter = bondRightBtn.querySelector('span')?.textContent?.trim();
    fireEvent.click(bondRightBtn);
    fireEvent.click(bondView.getByTestId('bond-practice-check-btn'));
    expect(bondView.getByTestId('bond-practice-feedback').textContent).toContain('✓ Đúng');
    expect(bondView.container.textContent).toContain(`ĐÁP ÁN CHUẨN: ${bondLetter}. ${bondCorrectText}`);
    expect(bondMcq.options).toEqual(bondOrig);
    bondView.unmount();
  });

  it('IRGame & ElectroEqGame trộn đáp án mà vẫn chấm đúng và giữ nguyên dữ liệu gốc', () => {
    const irItems = ALL_DATA.filter((it) => it.gameId === 'ir' && Array.isArray(it.peaks));
    const irOrig = [...irItems[0].options];
    const irView = render(
      <IRGame
        items={[irItems[0]]}
        onScore={() => {}}
        soundEnabled={false}
        teacherMode={false}
        globalStreak={0}
        initialTab="ms"
      />,
    );
    const irBtns = [0, 1, 2, 3].map((i) => irView.getByTestId(`hoctab-choice-${i}`));
    const irShortName = irItems[0].name.split('(')[0].trim();
    const irRightBtn = irBtns.find((b) => b.textContent.includes(irShortName));
    expect(irRightBtn).toBeTruthy();
    fireEvent.click(irRightBtn);
    fireEvent.click(irView.getByTestId('hoctab-check-btn'));
    expect(irView.getByTestId('hoctab-feedback').textContent).toContain('✓ Đúng');
    expect(irView.getByTestId('hoctab-explanation')).toBeTruthy();
    expect(irItems[0].options).toEqual(irOrig);
    irView.unmount();

    const elecItem = ALL_DATA.find((it) => it.gameId === 'electro_eq' && it.mode === 'electrolysis');
    const catOrig = [...elecItem.cathodeOptions];
    const anOrig = [...elecItem.anodeOptions];
    const elecView = render(
      <ElectroEqGame
        items={[elecItem]}
        onScore={() => {}}
        soundEnabled={false}
        teacherMode={false}
        globalStreak={0}
      />,
    );
    const cathodeMatches = elecView.getAllByText(elecItem.correctCathode);
    fireEvent.click(cathodeMatches[0]);
    const anodeMatches = elecView.getAllByText(elecItem.correctAnode);
    fireEvent.click(anodeMatches[anodeMatches.length - 1]);
    fireEvent.click(elecView.getByTestId('electro-check-btn'));
    expect(elecView.getByTestId('electro-feedback').textContent).toContain('✓ Đúng');
    expect(elecItem.cathodeOptions).toEqual(catOrig);
    expect(elecItem.anodeOptions).toEqual(anOrig);
    elecView.unmount();
  });
});
