// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { render, fireEvent, cleanup, waitFor } from '@testing-library/react';

import App from '../App';
import { FEATURES } from '../config/features';
import { encodeRoomCode, decodeRoomCode, formatRoomCode } from '../utils/accessControl';
import { STORAGE_PROGRESS_KEY } from '../utils/studentProgress';

beforeEach(() => {
  window.sessionStorage.clear();
  window.localStorage.clear();
  window.history.replaceState(null, '', '/');
  FEATURES.scoring = false;
});

afterEach(() => {
  FEATURES.scoring = false;
  cleanup();
});

describe('Việc A: Màn hình học sinh tối giản (isStudentView)', () => {
  it('Vào bằng mã lớp 6 ký tự: chỉ hiện 1 hàng header gọn + nút "⋯", ẩn bộ lọc/Sandbox/Speedrun/đồng hồ/Đáp án mẫu, menu chứa đủ mục và nút Rời lớp', async () => {
    window.history.replaceState({}, '', '/join');
    const code = encodeRoomCode({ grade: '10', chapterIds: ['k10_c1'], gameId: 'mole', guest: true });
    const { getByTestId, queryByTestId, container } = render(<App />);

    fireEvent.change(getByTestId('room-code-input'), { target: { value: code } });
    fireEvent.click(getByTestId('room-code-submit'));

    await waitFor(() => {
      expect(getByTestId('student-minimal-header')).toBeTruthy();
      expect(getByTestId('student-minimal-progress-line')).toBeTruthy();
      expect(getByTestId('mole-choice-0')).toBeTruthy();
    });

    // Dòng "Câu 1/9 · Chương 1"
    expect(getByTestId('student-minimal-progress-line').textContent).toMatch(/Câu 1\/\d+.*Chương 1/);

    // Ẩn hẳn Speedrun, Sandbox, Bộ lọc, Xem thử (Khách), đồng hồ, điểm
    expect(queryByTestId('speedrun-mode-bar')).toBeNull();
    expect(queryByTestId('mole-mode-sandbox')).toBeNull();
    expect(queryByTestId('curriculum-filter-bar')).toBeNull();
    expect(queryByTestId('guest-preview-badge')).toBeNull();
    expect(container.textContent).not.toContain('Thời gian');
    expect(container.textContent).not.toContain('Xem thử (Khách)');
    expect(container.textContent).not.toContain('Tốc độ 60s');
    expect(container.textContent).not.toContain('Đáp án mẫu');

    // Mở menu "⋯" kiểm tra đủ các mục theo yêu cầu
    fireEvent.click(getByTestId('student-overflow-menu-btn'));
    const overflowText = getByTestId('student-overflow-menu').textContent;
    expect(overflowText).toContain(`Phòng: ${formatRoomCode(code)}`);
    expect(overflowText).toContain('Bảng tuần hoàn');
    expect(overflowText).toContain('Công cụ Hóa');
    expect(overflowText).toContain('Thư viện 3D');
    expect(overflowText).toContain('Âm thanh');
    expect(overflowText).toContain('Giơ tay');
    expect(overflowText).toContain('Hướng dẫn sử dụng');
    expect(overflowText).toContain('Thoát phòng');

    // Bấm Thoát phòng quay về màn hình nhập mã
    fireEvent.click(getByTestId('exit-guest-preview-btn'));
    await waitFor(() => {
      expect(getByTestId('room-code-input')).toBeTruthy();
    });
  });

  it('Trò có Lý thuyết & Bẫy hay gặp (BalanceGame): gom vào 1 nút "Lý thuyết" mặc định đóng', async () => {
    window.history.replaceState({}, '', '/join');
    const code = encodeRoomCode({ grade: '10', chapterIds: ['k10_c4'], gameId: 'balance', guest: true });
    const { getByTestId, queryByTestId } = render(<App />);

    fireEvent.change(getByTestId('room-code-input'), { target: { value: code } });
    fireEvent.click(getByTestId('room-code-submit'));

    await waitFor(() => {
      expect(getByTestId('student-theory-toggle-btn')).toBeTruthy();
    }, { timeout: 5000 });

    expect(queryByTestId('balance-subtabs')).toBeNull();
    expect(queryByTestId('student-theory-panel')).toBeNull();

    // Bấm nút "Lý thuyết" thì mở panel Lý thuyết/Bẫy
    fireEvent.click(getByTestId('student-theory-toggle-btn'));
    expect(getByTestId('student-theory-panel')).toBeTruthy();
  });
});

describe('Việc B: Cờ FEATURES.scoring = false / true', () => {
  it('Khi FEATURES.scoring = false: ẩn toàn bộ phần điểm/XP/huy hiệu/Nhiệm vụ hôm nay/BXH/CSV, vẫn giữ Ôn câu hay sai & không xóa localStorage', async () => {
    // Lưu sẵn tiến độ có XP & streak trong localStorage trước khi mở app
    window.localStorage.setItem(
      STORAGE_PROGRESS_KEY,
      JSON.stringify({
        v: 1,
        streak: 5,
        bestStreak: 7,
        lastStudyDate: '2026-12-26',
        totalCorrect: 12,
        xp: 250,
        wrongItems: { drl_10_1: { wrongCount: 1, consecutiveCorrect: 0, lastWrongAt: 1000 } },
        solvedIds: ['drl_10_2'],
        topicStats: {},
        daily: { dateStr: '2026-12-26', correctToday: 2, maxComboToday: 2, wrongReviewedToday: 0 },
      }),
    );

    const view = render(<App initialAccess={{ role: 'teacher' }} />);
    expect(view.queryByTestId('student-rank-badge')).toBeNull();
    expect(view.queryByTestId('daily-quests-card')).toBeNull();
    expect(view.getByTestId('wrong-review-toggle-btn').textContent).toContain('Ôn câu hay sai (1 câu)');
    expect(view.container.textContent).not.toContain('Nhiệm vụ hôm nay');
    expect(view.container.textContent).not.toContain('Huy hiệu:');
    expect(view.container.textContent).not.toContain('Chuỗi học:');

    // Tiến độ trong localStorage không bị xóa
    const saved = JSON.parse(window.localStorage.getItem(STORAGE_PROGRESS_KEY));
    expect(saved.xp).toBe(250);
    expect(saved.streak).toBe(5);
    view.unmount();

    // Đổi FEATURES.scoring = true -> mọi phần điểm hiện lại ngay
    FEATURES.scoring = true;
    const viewOn = render(<App initialAccess={{ role: 'teacher' }} />);
    expect(viewOn.getByTestId('student-rank-badge').textContent).toContain('250 XP');
    expect(viewOn.getByTestId('daily-quests-card')).toBeTruthy();
    viewOn.unmount();
  });
});

describe('Việc C: Nút "Tạo mã lớp" trên thanh trên cùng cho giáo viên', () => {
  it('Hiện nút "Tạo mã lớp" cạnh Công cụ giáo viên ở Trang chủ (ẩn ô Mở thẳng game này) và ở trò Lewis (có ô Mở thẳng game này)', async () => {
    const view = render(<App initialAccess={{ role: 'teacher' }} />);

    // 1. Ở Trang chủ: bấm "Tạo mã lớp" -> mở modal dùng RoomCodeGeneratorPanel, ẨN ô "Mở thẳng game này"
    const headerBtn = view.getByTestId('header-create-room-code-btn');
    expect(headerBtn.textContent).toContain('Tạo mã lớp');
    fireEvent.click(headerBtn);

    expect(view.getByTestId('header-room-code-modal')).toBeTruthy();
    fireEvent.click(view.getByTestId('room-tab-assign'));
    expect(view.queryByTestId('room-gen-only-game-toggle')).toBeNull();

    // Chọn Lớp 10 + Chương 3 (mặc định "Từ đầu đến chương này") rồi bấm Tạo mã phòng
    fireEvent.click(view.getByTestId('room-gen-grade-10'));
    fireEvent.click(view.getByTestId('room-gen-chapter-k10_c3'));
    fireEvent.click(view.getByTestId('create-room-code-btn'));
    const homeCode = view.getByTestId('generated-room-code').textContent.trim();
    const decodedHome = decodeRoomCode(homeCode);
    expect(decodedHome.valid).toBe(true);
    expect(decodedHome.grade).toBe('10');
    expect(decodedHome.chapterIds).toEqual(['k10_c0', 'k10_c1', 'k10_c2', 'k10_c3']);
    expect(decodedHome.gameId).toBe('home');

    // Đóng modal và chuyển sang trò Lewis
    fireEvent.keyDown(document, { key: 'Escape' });
    view.unmount();

    // 2. Ở trò Lewis: mở "Tạo mã lớp" -> có ô "Mở thẳng game này (lewis)"; không đưa k10_c0 vì Lewis không có câu Mở đầu
    window.history.replaceState(null, '', '/?grade=10&game=lewis&teacher=1');
    const lewisView = render(<App initialAccess={{ role: 'teacher' }} />);
    fireEvent.click(lewisView.getByTestId('header-create-room-code-btn'));
    expect(lewisView.getByTestId('room-gen-only-game-toggle')).toBeTruthy();
    fireEvent.click(lewisView.getByTestId('room-gen-chapter-k10_c3'));
    fireEvent.click(lewisView.getByTestId('create-room-code-btn'));
    const lewisCode = lewisView.getByTestId('generated-room-code').textContent.trim();
    const decodedLewis = decodeRoomCode(lewisCode);
    expect(decodedLewis.valid).toBe(true);
    expect(decodedLewis.grade).toBe('10');
    expect(decodedLewis.chapterIds).toEqual(['k10_c1', 'k10_c2', 'k10_c3']);
    expect(decodedLewis.gameId).toBe('lewis');
    lewisView.unmount();
  });
});
