// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react';
import {
  cleanName,
  cleanPass,
  passError,
  studentToken,
  buildKeys,
  checkStudent,
  randomPass,
  parseStudentList,
  duplicateNames,
} from '../utils/matKhauHocSinh';
import {
  CLASSES_STORAGE_KEY,
  LEGACY_GRADE_STUDENTS_KEY,
  loadClasses,
  buildPersonalRoomMessage,
  buildGroupRoomMessage,
} from '../utils/lopHoc';
import {
  ADMIN_USER,
  ADMIN_PASS,
  TEACHER_SECRET,
  LEGACY_LINK_BLOCKED_MSG,
  MISSING_ROOM_KEYS_MSG,
  STORAGE_ROOM_KEY,
  createTimedRoomCode,
  resolveAccessState,
  unlockWithRoomCode,
  buildRoomJoinUrl,
  buildStudentShareUrl,
} from '../utils/accessControl';
import App from '../App';

function createMemoryStorage() {
  const store = new Map();
  return {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
    clear: () => store.clear(),
  };
}

describe('PHẦN 1: Màn hình học sinh, mật khẩu tự gõ và Quản lý lớp', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
    window.history.replaceState({}, '', '/');
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('checkStudent: đúng, sai tên, sai mật khẩu, thiếu k, k của phòng khác, xóa em rồi tạo mã mới', () => {
    const now = Date.UTC(2027, 0, 2, 2, 0, 0);
    const room1 = createTimedRoomCode({ grade: '10', gameId: 'lewis', hours: 12, needPin: true, turn: 0, now }).code;
    const room2 = createTimedRoomCode({ grade: '10', gameId: 'lewis', hours: 12, needPin: true, turn: 1, now }).code;
    const students = [
      { name: 'Nam Nguyễn', pass: 'nam2k9' },
      { name: 'Lan Trần', pass: '1234' },
    ];
    const keys1 = buildKeys({ room: room1, students });
    const namKey1 = studentToken({ room: room1, name: 'Nam Nguyễn', pass: 'nam2k9' });

    expect(cleanPass('  NAM 2K9 ')).toBe('nam2k9');
    expect(passError('123')).not.toBe('');
    expect(passError('1234567890123')).not.toBe('');
    expect(passError('nam2k9')).toBe('');

    // Đúng tên (kể cả không dấu/hoa thường) và mật khẩu
    expect(checkStudent({ room: room1, name: 'Nam Nguyễn', pass: 'nam2k9', keys: keys1 })).toBe(true);
    expect(checkStudent({ room: room1, name: 'nam nguyen', pass: 'NAM2K9', keys: keys1 })).toBe(true);
    expect(checkStudent({ room: room1, name: 'nam nguyen', pass: 'nam2k9', keys: namKey1 })).toBe(true);

    // Sai tên, sai mật khẩu, thiếu k, k của phòng khác
    expect(checkStudent({ room: room1, name: 'Minh Phạm', pass: 'nam2k9', keys: keys1 })).toBe(false);
    expect(checkStudent({ room: room1, name: 'Nam Nguyễn', pass: 'sai123', keys: keys1 })).toBe(false);
    expect(checkStudent({ room: room1, name: 'Nam Nguyễn', pass: 'nam2k9', keys: '' })).toBe(false);
    expect(checkStudent({ room: room2, name: 'Nam Nguyễn', pass: 'nam2k9', keys: keys1 })).toBe(false);

    // Xóa Lan Trần khỏi danh sách và tạo mã mới -> Lan không vào được phòng mới
    const remaining = [{ name: 'Nam Nguyễn', pass: 'nam2k9' }];
    const keys2 = buildKeys({ room: room2, students: remaining });
    expect(checkStudent({ room: room2, name: 'Nam Nguyễn', pass: 'nam2k9', keys: keys2 })).toBe(true);
    expect(checkStudent({ room: room2, name: 'Lan Trần', pass: '1234', keys: keys2 })).toBe(false);

    // Thiếu k khi unlockWithRoomCode -> báo đúng câu nhắc mở đúng link
    const noKeys = unlockWithRoomCode(room1, createMemoryStorage(), { name: 'Nam Nguyễn', pass: 'nam2k9', keys: '', now });
    expect(noKeys.ok).toBe(false);
    expect(noKeys.missingKeys).toBe(true);
    expect(noKeys.error).toBe(MISSING_ROOM_KEYS_MSG);
  });

  it('parseStudentList đủ 3 kiểu và duplicateNames nhận ra tên trùng; chuyển danh sách cũ sang lớp mới', () => {
    const parsed = parseStudentList('Nam Nguyễn\nLan Trần: lan2027\nMinh Phạm\t9876\n\n  An A : 5555  ');
    expect(parsed).toEqual([
      { name: 'Nam Nguyễn', pass: '' },
      { name: 'Lan Trần', pass: 'lan2027' },
      { name: 'Minh Phạm', pass: '9876' },
      { name: 'An A', pass: '5555' },
    ]);
    expect(duplicateNames([{ name: 'An Nguyễn' }, { name: 'an nguyen' }, { name: 'Bình' }])).toEqual([true, true, false]);
    expect(randomPass()).toMatch(/^\d{4}$/);

    // Chuyển danh sách cũ từ chemgames_ds_hs_theo_khoi_v1 -> chemgames_lop_v1, giữ nguyên khóa cũ
    const local = createMemoryStorage();
    local.setItem(LEGACY_GRADE_STUDENTS_KEY, JSON.stringify({ 10: 'Nam Nguyễn\nLan Trần', 11: 'Huy Lê' }));
    const migrated = loadClasses(local);
    expect(migrated).toHaveLength(2);
    expect(migrated[0].name).toBe('Lớp 10');
    expect(migrated[0].students).toHaveLength(2);
    expect(migrated[0].students[0].pass).toMatch(/^\d{4}$/);
    expect(migrated[1].name).toBe('Lớp 11');
    expect(local.getItem(CLASSES_STORAGE_KEY)).toBeTruthy();
    expect(local.getItem(LEGACY_GRADE_STUDENTS_KEY)).toBeTruthy();

    // Link copy khi chạy localhost dùng https://chemgames-hub.vercel.app và không chứa mã/mật khẩu
    const linkLocal = buildRoomJoinUrl({ studentName: 'Nam Nguyễn', keys: 'ABCD', origin: 'http://localhost:5173' });
    expect(linkLocal).toBe('https://chemgames-hub.vercel.app/join?ten=Nam%20Nguy%E1%BB%85n&k=ABCD');
    const msg1 = buildGroupRoomMessage({
      roomCode: 'TAMF7PX9',
      expiresAt: Date.UTC(2027, 0, 2, 14, 0, 0),
      grade: '10',
      needPin: true,
      students: [{ name: 'Nam Nguyễn', pass: 'nam2k9' }],
      origin: 'http://127.0.0.1:4173',
    });
    expect(msg1).toContain('Xin chào Nam Nguyễn');
    expect(msg1).toContain('https://chemgames-hub.vercel.app/join?ten=Nam%20Nguy%E1%BB%85n&k=');
    expect(msg1).toContain('Mật khẩu: nam2k9');

    const msgGroup = buildGroupRoomMessage({
      roomCode: 'TAMF7PX9',
      expiresAt: Date.UTC(2027, 0, 2, 14, 0, 0),
      grade: '10',
      needPin: true,
      students: [
        { name: 'Nam Nguyễn', pass: 'nam2k9' },
        { name: 'Lan Trần', pass: '1234' },
      ],
      origin: 'http://localhost:5173',
    });
    expect(msgGroup).toContain('Mật khẩu: thầy gửi riêng cho từng em');
    expect(msgGroup).not.toContain('nam2k9');
    expect(msgGroup).not.toContain('1234');
    expect(buildPersonalRoomMessage({
      roomCode: 'TAMF7PX9',
      expiresAt: Date.UTC(2027, 0, 2, 14, 0, 0),
      student: { name: 'Nam Nguyễn', pass: 'nam2k9' },
      origin: 'http://localhost:5173',
    })).toContain('https://chemgames-hub.vercel.app/join?ten=Nam%20Nguy%E1%BB%85n&k=');
  });

  it('Trang chủ, /join và trong bài của học sinh KHÔNG có form hay nút giáo viên; /?giaovien=1 và ?teacher=1 hoạt động đúng', async () => {
    // 1. Trang chủ '/' -> chỉ có ô nhập mã phòng, không có tab/form/nút giáo viên
    window.history.replaceState({}, '', '/');
    const homeView = render(<App />);
    expect(homeView.getByTestId('room-join-form')).toBeTruthy();
    expect(homeView.queryByTestId('teacher-login-form')).toBeNull();
    expect(homeView.queryByTestId('gate-tab-teacher')).toBeNull();
    expect(homeView.container.textContent).not.toContain('Đăng nhập Giáo viên');
    homeView.unmount();

    // 2. '/join' -> chỉ có ô nhập mã phòng
    window.history.replaceState({}, '', '/join');
    const joinView = render(<App />);
    expect(joinView.getByTestId('room-join-form')).toBeTruthy();
    expect(joinView.queryByTestId('teacher-login-form')).toBeNull();
    joinView.unmount();

    // 3. '/?giaovien=1' -> chỉ hiện form đăng nhập giáo viên, không có ô nhập mã; sai từ chối, đúng vào được
    window.history.replaceState({}, '', '/?giaovien=1');
    const gvView = render(<App />);
    expect(gvView.getByTestId('teacher-login-form')).toBeTruthy();
    expect(gvView.queryByTestId('room-join-form')).toBeNull();

    fireEvent.change(gvView.getByPlaceholderText('Nhập tài khoản giáo viên...'), { target: { value: 'sai' } });
    fireEvent.change(gvView.getByPlaceholderText('Nhập mật khẩu...'), { target: { value: 'sai' } });
    fireEvent.click(gvView.getByText('Đăng nhập hệ thống'));
    expect(gvView.container.textContent).toContain('chưa chính xác');

    fireEvent.change(gvView.getByPlaceholderText('Nhập tài khoản giáo viên...'), { target: { value: ADMIN_USER } });
    fireEvent.change(gvView.getByPlaceholderText('Nhập mật khẩu...'), { target: { value: ADMIN_PASS } });
    fireEvent.click(gvView.getByText('Đăng nhập hệ thống'));
    await waitFor(() => {
      expect(gvView.getByTestId('header-create-room-code-btn')).toBeTruthy();
    });
    gvView.unmount();

    // 4. '?teacher=1' vẫn vào thẳng
    window.sessionStorage.clear();
    window.localStorage.clear();
    window.history.replaceState({}, '', '/?teacher=1');
    const tView = render(<App />);
    expect(tView.getByTestId('header-create-room-code-btn')).toBeTruthy();
    tView.unmount();

    // 5. Trong bài học sinh: không có nút giáo viên, nút thoát ghi "Thoát phòng"
    window.sessionStorage.clear();
    window.localStorage.clear();
    const room = createTimedRoomCode({ grade: '10', gameId: 'lewis', hours: 12, needPin: false }).code;
    unlockWithRoomCode(room, window.sessionStorage);
    window.history.replaceState({}, '', '/');
    const stuView = render(<App />);
    expect(stuView.getByTestId('student-minimal-header')).toBeTruthy();
    expect(stuView.queryByTestId('header-teacher-menu-btn')).toBeNull();
    expect(stuView.queryByTestId('header-create-room-code-btn')).toBeNull();
    fireEvent.click(stuView.getByTestId('student-overflow-menu-btn'));
    expect(stuView.getByTestId('student-overflow-menu').textContent).toContain('Thoát phòng');
    stuView.unmount();
  });

  it('Phiên chemgames_phong_v3, xóa chemgames_phong_v2 cũ, mở link khác k bỏ phiên cũ, các link cũ vẫn bị khóa', () => {
    const now = Date.UTC(2027, 0, 2, 2, 0, 0);
    const roomA = createTimedRoomCode({ grade: '10', gameId: 'lewis', hours: 12, needPin: true, turn: 0, now }).code;
    const keyA = studentToken({ room: roomA, name: 'Nam Nguyễn', pass: 'nam2k9' });
    const session = createMemoryStorage();
    session.setItem('chemgames_phong_v2', JSON.stringify({ code: roomA, name: 'Nam Nguyễn', pin: '1234' }));

    // Mở trang tự xóa chemgames_phong_v2 cũ
    const afterCleanup = resolveAccessState('', session, now, '', '/', createMemoryStorage());
    expect(afterCleanup.isLocked).toBe(true);
    expect(session.getItem('chemgames_phong_v2')).toBeNull();

    // Vào phòng bằng chemgames_phong_v3
    const ok = unlockWithRoomCode(roomA, session, { name: 'Nam Nguyễn', pass: 'nam2k9', keys: keyA, fromLinkName: true, now });
    expect(ok.ok).toBe(true);
    expect(session.getItem(STORAGE_ROOM_KEY)).toBeTruthy();

    // Mở lại đúng link cùng k -> vẫn ở trong bài
    const sameK = resolveAccessState(`?ten=Nam%20Nguy%E1%BB%85n&k=${keyA}`, session, now + 5000, '', '/join', createMemoryStorage());
    expect(sameK.isLocked).toBe(false);
    expect(sameK.studentName).toBe('Nam Nguyễn');

    // Mở link có k khác -> bỏ phiên cũ và hỏi mã lại
    const diffK = resolveAccessState('?k=ZZZZ', session, now + 5000, '', '/join', createMemoryStorage());
    expect(diffK.isLocked).toBe(true);
    expect(session.getItem(STORAGE_ROOM_KEY)).toBeNull();

    // Các link cũ vẫn bị khóa
    const oldLock = new URL(buildStudentShareUrl({ gameId: 'lewis', grade: '10', origin: 'https://chemgames.local', nowMs: now })).search;
    for (const qs of [oldLock, '?guest=1', '?preview=1', `?key=${TEACHER_SECRET}`, `?code=${roomA}`, '?code=WYN669']) {
      const res = resolveAccessState(qs, createMemoryStorage(), now, '', '/', createMemoryStorage());
      expect(res.isLocked).toBe(true);
      expect(res.noticeMessage).toBe(LEGACY_LINK_BLOCKED_MSG);
    }
  });
});
