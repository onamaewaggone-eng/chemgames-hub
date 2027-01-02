// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import DrillGame from '../components/games/DrillGame';
import ThanhCau from '../components/shared/ThanhCau';
import { TeacherSessionContext } from '../utils/worksheetContext';
import {
  loadBaiLam,
  saveQuestionState,
  clearAllBaiLam,
  BAILAM_STORAGE_PREFIX,
} from '../utils/luuBaiLam';
import {
  createTimedRoomCode,
  unlockWithRoomCode,
  clearRoomSessionStorage,
} from '../utils/accessControl';

const SAMPLE_DRILL_ITEMS = [
  {
    id: 'test_drl_1',
    gameId: 'drill',
    grade: 10,
    chapterId: 'k10_c1',
    topic: 'Nguyên tử',
    title: 'Câu mẫu 1',
    q: 'Hạt mang điện dương trong hạt nhân là gì?',
    options: ['Proton', 'Electron', 'Neutron', 'Photon'],
    ans: 0,
    coreExplanation: 'Proton mang điện tích dương +1.',
  },
  {
    id: 'test_drl_2',
    gameId: 'drill',
    grade: 10,
    chapterId: 'k10_c1',
    topic: 'Nguyên tử',
    title: 'Câu mẫu 2',
    q: 'Hạt không mang điện trong hạt nhân là gì?',
    options: ['Neutron', 'Proton', 'Electron', 'Ion'],
    ans: 0,
    coreExplanation: 'Neutron không mang điện.',
  },
  {
    id: 'test_drl_3',
    gameId: 'drill',
    grade: 10,
    chapterId: 'k10_c1',
    topic: 'Nguyên tử',
    title: 'Câu mẫu 3',
    q: 'Hạt ở lớp vỏ nguyên tử là gì?',
    options: ['Electron', 'Proton', 'Neutron', 'Hạt nhân'],
    ans: 0,
    coreExplanation: 'Electron chuyển động ở lớp vỏ.',
  },
];

describe('Phần 2: Quay lại câu trước, danh sách câu và lưu bài làm', () => {
  beforeEach(() => {
    window.sessionStorage.clear();
    window.localStorage.clear();
  });

  afterEach(() => {
    cleanup();
  });

  it('Đi tới, quay lại câu cũ còn nguyên đáp án + kết quả; danh sách lọc đúng Câu sai / Chưa làm; làm lại không cộng đôi', () => {
    const scoreCalls = [];
    const onScore = vi.fn((pts, ok, meta) => scoreCalls.push({ pts, ok, id: meta?.id }));
    const ctxVal = { isStudentView: true, isRoomCodeStudent: true, roomCode: 'ROOMAAAA' };

    const { unmount } = render(
      <TeacherSessionContext.Provider value={ctxVal}>
        <DrillGame
          items={SAMPLE_DRILL_ITEMS}
          onScore={onScore}
          soundEnabled={false}
          teacherMode={false}
          globalStreak={0}
          gradeFilter="10"
        />
      </TeacherSessionContext.Provider>,
    );

    // Câu 1: nút Câu trước đang mờ
    expect(screen.getByTestId('thanh-cau-prev').disabled).toBe(true);
    expect(screen.getByTestId('thanh-cau-list-btn').textContent).toContain('Câu 1/3');

    // Làm đúng câu 1 (tìm nút có chữ Proton)
    const protonBtn = screen.getAllByTestId(/^drill-choice-/).find((b) => b.textContent.includes('Proton'));
    fireEvent.click(protonBtn);
    fireEvent.click(screen.getByTestId('drill-submit-btn'));
    expect(screen.getByTestId('drill-feedback').textContent).toContain('Đúng');

    // Sang câu 2, làm sai (chọn phương án không có chữ Neutron)
    fireEvent.click(screen.getByTestId('thanh-cau-next'));
    expect(screen.getByTestId('thanh-cau-list-btn').textContent).toContain('Câu 2/3');
    const wrongBtn = screen.getAllByTestId(/^drill-choice-/).find((b) => !b.textContent.includes('Neutron'));
    fireEvent.click(wrongBtn);
    fireEvent.click(screen.getByTestId('drill-submit-btn'));
    expect(screen.getByTestId('drill-feedback').textContent).toContain('Chưa đúng, em chọn lại nhé');

    // Quay lại câu 1 -> vẫn còn nguyên kết quả đúng và lời giải
    fireEvent.click(screen.getByTestId('thanh-cau-prev'));
    expect(screen.getByTestId('drill-feedback').textContent).toContain('Đúng');
    expect(screen.getByTestId('drill-feedback').textContent).toContain('Proton mang điện tích dương');

    // Mở danh sách câu -> kiểm tra trạng thái, aria-label và bộ lọc Câu sai / Chưa làm
    fireEvent.click(screen.getByTestId('thanh-cau-list-btn'));
    expect(screen.getByTestId('thanh-cau-item-0').getAttribute('aria-label')).toBe('Câu 1, làm đúng');
    expect(screen.getByTestId('thanh-cau-item-1').getAttribute('aria-label')).toBe('Câu 2, làm sai');
    expect(screen.getByTestId('thanh-cau-item-2').getAttribute('aria-label')).toBe('Câu 3, chưa làm');

    fireEvent.click(screen.getByTestId('thanh-cau-filter-sai'));
    expect(screen.queryByTestId('thanh-cau-item-0')).toBeNull();
    expect(screen.getByTestId('thanh-cau-item-1')).toBeTruthy();
    expect(screen.queryByTestId('thanh-cau-item-2')).toBeNull();

    // Bấm ô Câu 2 -> nhảy về câu 2 và đóng danh sách
    fireEvent.click(screen.getByTestId('thanh-cau-item-1'));
    expect(screen.queryByTestId('thanh-cau-drawer')).toBeNull();
    expect(screen.getByTestId('thanh-cau-list-btn').textContent).toContain('Câu 2/3');

    // Bấm "Làm lại câu này" -> làm đúng câu 2
    fireEvent.click(screen.getByTestId('thanh-cau-redo'));
    const neutronBtn = screen.getAllByTestId(/^drill-choice-/).find((b) => b.textContent.includes('Neutron'));
    fireEvent.click(neutronBtn);
    fireEvent.click(screen.getByTestId('drill-submit-btn'));
    expect(screen.getByTestId('drill-feedback').textContent).toContain('Đúng');

    // Kiểm tra làm lại lần nữa câu 2: điểm không cộng đôi (lần đúng thứ 2 gọi onScore với pts=0)
    fireEvent.click(screen.getByTestId('thanh-cau-redo'));
    const neutronBtn2 = screen.getAllByTestId(/^drill-choice-/).find((b) => b.textContent.includes('Neutron'));
    fireEvent.click(neutronBtn2);
    fireEvent.click(screen.getByTestId('drill-submit-btn'));
    const q2RightCalls = scoreCalls.filter((c) => c.id === 'test_drl_2' && c.ok);
    expect(q2RightCalls.length).toBe(2);
    expect(q2RightCalls[0].pts).toBe(15);
    expect(q2RightCalls[1].pts).toBe(0);

    // Tải lại (unmount + remount): vẫn còn nguyên dữ liệu trong sessionStorage
    unmount();
    render(
      <TeacherSessionContext.Provider value={ctxVal}>
        <DrillGame
          items={SAMPLE_DRILL_ITEMS}
          onScore={onScore}
          soundEnabled={false}
          teacherMode={false}
          globalStreak={0}
          gradeFilter="10"
        />
      </TeacherSessionContext.Provider>,
    );
    expect(screen.getByTestId('thanh-cau-list-btn').textContent).toContain('Câu 2/3');
    expect(screen.getByTestId('drill-feedback').textContent).toContain('Đúng');
  });

  it('Đổi phòng hoặc thoát phòng thì xóa sạch bài làm đã lưu trong sessionStorage', () => {
    const now = Date.now();
    const room1 = createTimedRoomCode({ grade: '10', chapterIds: ['k10_c1'], now });
    const room2 = createTimedRoomCode({ grade: '10', chapterIds: ['k10_c2'], now });

    expect(unlockWithRoomCode(room1.code, window.sessionStorage, { now }).ok).toBe(true);
    saveQuestionState(room1.code, 'drill', 'drl_10_1', { result: 'dung', picked: 0 }, window.sessionStorage);
    expect(loadBaiLam(room1.code, 'drill', window.sessionStorage).byId.drl_10_1.result).toBe('dung');

    // Sang phòng khác -> xóa bài làm phòng cũ
    expect(unlockWithRoomCode(room2.code, window.sessionStorage, { now: now + 1000 }).ok).toBe(true);
    expect(loadBaiLam(room1.code, 'drill', window.sessionStorage).byId).toEqual({});

    // Lưu bài ở phòng 2 rồi thoát phòng -> xóa sạch
    saveQuestionState(room2.code, 'drill', 'drl_10_2', { result: 'sai', picked: 1 }, window.sessionStorage);
    clearRoomSessionStorage(window.sessionStorage);
    let remaining = 0;
    for (let i = 0; i < window.sessionStorage.length; i += 1) {
      if (window.sessionStorage.key(i)?.startsWith(BAILAM_STORAGE_PREFIX)) remaining += 1;
    }
    expect(remaining).toBe(0);
    clearAllBaiLam(window.sessionStorage);
  });

  it('Phím mũi tên trái/phải trên ThanhCau chuyển câu và tự bỏ qua khi con trỏ nằm trong ô input', () => {
    const onChangeIndex = vi.fn();
    render(
      <div>
        <input data-testid="typing-box" type="text" />
        <ThanhCau index={1} total={5} statuses={[null, null, null, null, null]} onChangeIndex={onChangeIndex} soundEnabled={false} />
      </div>,
    );

    fireEvent.keyDown(window, { key: 'ArrowRight' });
    expect(onChangeIndex).toHaveBeenCalledWith(2);

    fireEvent.keyDown(window, { key: 'ArrowLeft' });
    expect(onChangeIndex).toHaveBeenCalledWith(0);

    onChangeIndex.mockClear();
    const input = screen.getByTestId('typing-box');
    input.focus();
    fireEvent.keyDown(input, { key: 'ArrowRight' });
    expect(onChangeIndex).not.toHaveBeenCalled();
  });
});
