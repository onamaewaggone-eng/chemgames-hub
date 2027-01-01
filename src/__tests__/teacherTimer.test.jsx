/**
 * @vitest-environment jsdom
 */
import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, fireEvent, cleanup, act } from '@testing-library/react';
import App from '../App';
import { FEATURES } from '../config/features';
import { createLiveRoomSession, buildTimerSyncPacket } from '../utils/liveRoomSync';

describe('Việc 13 – Một đồng hồ hẹn giờ giáo viên thay cho Tốc độ 60s/90s & đồng hồ chạy sẵn', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.clear();
    sessionStorage.clear();
    window.history.replaceState({}, '', '/?teacher=1&game=drill&grade=10');
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('1. Ẩn thanh Tốc độ 60s/90s và đồng hồ chạy sẵn trong từng trò; nhập 0 phút 0 giây không cho bắt đầu', () => {
    expect(FEATURES.speedrun).toBe(false);
    expect(FEATURES.legacyGameTimers).toBe(false);

    const { getByTestId, queryByTestId } = render(<App />);
    // Không còn thanh Tốc độ 60s/90s và mặc định chưa bật hẹn giờ
    expect(queryByTestId('speedrun-mode-bar')).toBeNull();
    expect(queryByTestId('header-active-timer')).toBeNull();

    // Mở Công cụ giáo viên -> Hẹn giờ
    fireEvent.click(getByTestId('header-teacher-menu-btn'));
    fireEvent.click(getByTestId('teacher-timer-menu-btn'));
    expect(getByTestId('teacher-timer-panel')).toBeTruthy();

    // Nhập 0 phút 0 giây -> nút Bắt đầu bị khóa
    fireEvent.change(getByTestId('teacher-timer-min-input'), { target: { value: '0' } });
    fireEvent.change(getByTestId('teacher-timer-sec-input'), { target: { value: '0' } });
    expect(getByTestId('teacher-timer-start-btn').disabled).toBe(true);
  });

  it('2. Nhập 1 phút 30 giây thì bắt đầu ở 1:30, tạm dừng thì đứng yên, hết giờ chỉ báo "Hết giờ" và không đổi trạng thái bài làm', async () => {
    const { getByTestId, queryByTestId } = render(<App />);

    // Đợi lazy DrillGame tải xong nếu cần
    await act(async () => {
      await vi.advanceTimersByTimeAsync(100);
    });

    // Mở Hẹn giờ, nhập 1 phút 30 giây và bấm Bắt đầu
    fireEvent.click(getByTestId('header-teacher-menu-btn'));
    fireEvent.click(getByTestId('teacher-timer-menu-btn'));
    fireEvent.change(getByTestId('teacher-timer-min-input'), { target: { value: '1' } });
    fireEvent.change(getByTestId('teacher-timer-sec-input'), { target: { value: '30' } });
    expect(getByTestId('teacher-timer-start-btn').disabled).toBe(false);
    fireEvent.click(getByTestId('teacher-timer-start-btn'));

    // Hiện đồng hồ nhỏ trên thanh trên cùng ở đúng 1:30
    expect(getByTestId('header-active-timer').textContent).toContain('1:30');

    // Tiến 5 giây -> còn 1:25
    await act(async () => {
      await vi.advanceTimersByTimeAsync(5000);
    });
    expect(getByTestId('header-active-timer').textContent).toContain('1:25');

    // Chọn 1 đáp án trong Drill (chưa nộp) để kiểm tra hết giờ không đổi trạng thái bài làm
    const optBtn = document.querySelector('[data-testid^="drill-option-"]');
    if (optBtn) {
      fireEvent.click(optBtn);
      expect(optBtn.getAttribute('aria-pressed') || optBtn.className).toBeTruthy();
    }

    // Tạm dừng -> chờ 10 giây vẫn đứng yên ở 1:25
    fireEvent.click(getByTestId('teacher-timer-pause-btn'));
    expect(getByTestId('header-active-timer').textContent).toContain('1:25');
    await act(async () => {
      await vi.advanceTimersByTimeAsync(10000);
    });
    expect(getByTestId('header-active-timer').textContent).toContain('1:25');

    // Tiếp tục và cho chạy hết 85 giây còn lại -> báo "Hết giờ", không tự nộp bài
    fireEvent.click(getByTestId('teacher-timer-pause-btn'));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(86000);
    });
    expect(getByTestId('header-timer-expired').textContent).toBe('Hết giờ');

    // Không tự nộp bài: không xuất hiện phản hồi đã chấm (feedback) và nút nộp vẫn còn
    expect(queryByTestId('drill-feedback')).toBeNull();
    if (optBtn) {
      expect(optBtn.disabled).toBe(false);
    }

    // Bấm Tắt -> ẩn đồng hồ
    fireEvent.click(getByTestId('teacher-timer-stop-btn'));
    expect(queryByTestId('header-active-timer')).toBeNull();
  });

  it('3. Kênh phòng P2P sẵn có gửi trạng thái hẹn giờ bằng remainingSec (không gửi giờ máy GV)', async () => {
    const pkt = buildTimerSyncPacket({ status: 'running', remainingSec: 90, seq: 1 });
    expect(pkt).toEqual({ kind: 'timer', status: 'running', remainingSec: 90, seq: 1 });
    expect(pkt).not.toHaveProperty('sentAt');
    expect(pkt).not.toHaveProperty('endTime');

    // Giả lập bus P2P 2 đầu GV <-> HS
    const handlers = [];
    const mockJoinRoom = () => ({
      makeAction: () => [
        (data) => {
          handlers.forEach((h) => h(data));
        },
        (cb) => {
          handlers.push(cb);
          return () => {};
        },
      ],
      onPeerJoin: () => () => {},
      onPeerLeave: () => () => {},
      onError: () => () => {},
      leave: () => {},
    });

    const received = [];
    const teacherSession = await createLiveRoomSession({
      roomCode: 'AB23CD45',
      role: 'teacher',
      joinRoomImpl: mockJoinRoom,
    });
    const studentSession = await createLiveRoomSession({
      roomCode: 'AB23CD45',
      role: 'student',
      joinRoomImpl: mockJoinRoom,
      onTimerSync: (p) => received.push(p),
    });

    teacherSession.sendTimer({ status: 'running', remainingSec: 90 });
    teacherSession.sendTimer({ status: 'paused', remainingSec: 75 });
    teacherSession.sendTimer({ status: 'off', remainingSec: 0 });

    expect(received.map((r) => [r.status, r.remainingSec])).toEqual([
      ['running', 90],
      ['paused', 75],
      ['off', 0],
    ]);

    teacherSession.close();
    studentSession.close();
  });
});
