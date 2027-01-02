// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import {
  taoPhamVi,
  duocXemPhamVi,
  computeChaptersUpTo,
  formatPhamViLabel,
} from '../utils/phamVi';
import {
  createTimedRoomCode,
  decodeRoomCode,
  resolveAccessState,
  exitAccessSession,
  unlockWithRoomCode,
} from '../utils/accessControl';
import { getChaptersByGrade } from '../data/curriculumKNTT';
import QuanLyLop from '../components/QuanLyLop';
import Chem3DViewerModal from '../components/Chem3DViewerModal';
import KhoKienThuc from '../components/KhoKienThuc';
import { TeacherSessionContext } from '../utils/worksheetContext';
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

describe('Phần 1: Phạm vi khối/chương và link chính cho giáo viên', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
    window.history.replaceState({}, '', '/');
  });

  afterEach(() => {
    cleanup();
  });

  it('1B.1 duocXemPhamVi hoạt động đúng với một chương, nhiều chương, cả khối, tất cả khối và giáo viên', () => {
    const pvOne = taoPhamVi({ grade: '10', chapterIds: ['k10_c4'] });
    expect(duocXemPhamVi(pvOne, { grade: 10, chapterId: 'k10_c4' })).toBe(true);
    expect(duocXemPhamVi(pvOne, { grade: 10, chuong: 'Chương 4' })).toBe(true);
    expect(duocXemPhamVi(pvOne, { grade: 10, chapterId: 'k10_c3' })).toBe(false);
    expect(duocXemPhamVi(pvOne, { grade: 11, chapterId: 'k11_c1' })).toBe(false);
    // Phần không gắn chương thì xét theo khối
    expect(duocXemPhamVi(pvOne, { grades: [8, 10] })).toBe(true);
    expect(duocXemPhamVi(pvOne, { grades: [11, 12] })).toBe(false);

    const pvMulti = taoPhamVi({ grade: '10', chapterIds: ['k10_c0', 'k10_c1', 'k10_c2', 'k10_c3', 'k10_c4'] });
    expect(duocXemPhamVi(pvMulti, { grade: 10, chuong: 'Mở đầu' })).toBe(true);
    expect(duocXemPhamVi(pvMulti, { grade: 10, chapterId: 'k10_c2' })).toBe(true);
    expect(duocXemPhamVi(pvMulti, { grade: 10, chapterId: 'k10_c5' })).toBe(false);

    const pvGrade = taoPhamVi({ grade: '12', chapterIds: [] });
    expect(duocXemPhamVi(pvGrade, { grade: 12, chapterId: 'k12_c8' })).toBe(true);
    expect(duocXemPhamVi(pvGrade, { grade: 10, chapterId: 'k10_c1' })).toBe(false);

    const pvAll = taoPhamVi({ grade: 'all' });
    expect(duocXemPhamVi(pvAll, { grade: 7, chapterId: 'k7_c1' })).toBe(true);
    expect(duocXemPhamVi(pvAll, { grade: 12, chapterId: 'k12_c8' })).toBe(true);

    const pvTeacher = taoPhamVi({ isTeacher: true, grade: '10', chapterIds: ['k10_c1'] });
    expect(duocXemPhamVi(pvTeacher, { grade: 12, chapterId: 'k12_c5' })).toBe(true);
  });

  it('1A.1-2 Từ đầu đến chương này cho đủ 6 khối 7–12 tạo mã phòng rồi giải mã đúng danh sách chương', () => {
    const now = Date.now();
    const cases = [
      { grade: 7, anchor: 'k7_c2', expected: ['k7_c1', 'k7_c2'] },
      { grade: 8, anchor: 'k8_c2', expected: ['k8_c1', 'k8_c2'] },
      { grade: 9, anchor: 'k9_c8', expected: ['k9_c6', 'k9_c7', 'k9_c8'] },
      { grade: 10, anchor: 'k10_c4', expected: ['k10_c0', 'k10_c1', 'k10_c2', 'k10_c3', 'k10_c4'] },
      { grade: 10, anchor: 'k10_cd1', expected: ['k10_cd1'] },
      { grade: 11, anchor: 'k11_c4', expected: ['k11_c1', 'k11_c2', 'k11_c3', 'k11_c4'] },
      { grade: 12, anchor: 'k12_c5', expected: ['k12_c1', 'k12_c2', 'k12_c3', 'k12_c4', 'k12_c5'] },
    ];
    for (const c of cases) {
      const chapters = computeChaptersUpTo(c.grade, c.anchor);
      expect(chapters).toEqual(c.expected);
      const created = createTimedRoomCode({ grade: String(c.grade), chapterIds: chapters, now });
      const decoded = decodeRoomCode(created.code, now + 1000);
      expect(decoded.valid).toBe(true);
      expect(decoded.grade).toBe(String(c.grade));
      expect(decoded.chapterIds).toEqual(c.expected);
    }

    // Trò không có câu Mở đầu: loại k10_c0
    expect(computeChaptersUpTo(10, 'k10_c4', { excludeIntro: true })).toEqual([
      'k10_c1',
      'k10_c2',
      'k10_c3',
      'k10_c4',
    ]);
    expect(formatPhamViLabel({ grade: '10', chapterIds: ['k10_c1', 'k10_c2', 'k10_c3', 'k10_c4'] })).toBe(
      'Lớp 10, chương 1 đến 4',
    );
    expect(formatPhamViLabel({ grade: '10', chapterIds: [] })).toBe('Lớp 10, tất cả chương');
    expect(formatPhamViLabel({ grade: 'all', chapterIds: [] })).toBe('Lớp 7 đến 12');
    expect(getChaptersByGrade(10).length).toBeGreaterThanOrEqual(8);
  });

  it('1A UI QuanLyLop: chọn chương mặc định Từ đầu đến chương này, đổi sang Chỉ chương này, hiện dòng Học sinh xem được', () => {
    render(<QuanLyLop initialGrade="10" hideGameToggle />);
    fireEvent.click(screen.getByTestId('room-tab-assign'));
    expect(screen.getByTestId('room-scope-preview').textContent).toContain('Lớp 10, tất cả chương');

    fireEvent.click(screen.getByTestId('room-gen-chapter-k10_c4'));
    expect(screen.getByTestId('room-scope-mode-upto')).toBeTruthy();
    expect(screen.getByTestId('room-scope-preview').textContent).toContain('Mở đầu và chương 1 đến 4');

    fireEvent.click(screen.getByTestId('room-scope-mode-only'));
    expect(screen.getByTestId('room-scope-preview').textContent).toContain('Lớp 10, chương 4');

    // Ở "Chỉ chương này" vẫn bấm thêm được chương khác
    fireEvent.click(screen.getByTestId('room-gen-chapter-k10_c2'));
    expect(screen.getByTestId('room-scope-preview').textContent).toContain('chương 2, 4');

    // Tạo mã phòng -> khung kết quả có dòng phạm vi
    fireEvent.click(screen.getByTestId('create-room-code-btn'));
    expect(screen.getByTestId('generated-room-scope').textContent).toContain('Học sinh xem được:');
  });

  it('1B UI: Thư viện 3D và Kho kiến thức lọc theo phamVi, ẩn hàng chọn khối khi chỉ có 1 khối', () => {
    const pv10Ch4 = taoPhamVi({ grade: '10', chapterIds: ['k10_c4'] });
    const ctxVal = { isStudentView: true, isRoomCodeStudent: true, phamVi: pv10Ch4 };

    const { unmount } = render(
      <TeacherSessionContext.Provider value={ctxVal}>
        <Chem3DViewerModal open libraryMode initialGrade="10" isStudentView onClose={() => {}} />
      </TeacherSessionContext.Provider>,
    );
    expect(screen.queryByTestId('chem3d-grade-pills')).toBeNull();
    expect(screen.queryByTestId('chem3d-grade-pill-12')).toBeNull();
    unmount();

    render(
      <TeacherSessionContext.Provider value={ctxVal}>
        <KhoKienThuc inline initialGrade={10} />
      </TeacherSessionContext.Provider>,
    );
    expect(screen.queryByTestId('kho-grade-filter')).toBeNull();
    expect(screen.queryByText(/Bài 18/i)).toBeNull();
  });

  it('1C: "/" hiện form giáo viên; /join, link cũ, hết hạn, thoát phòng đều về /join chỉ thấy ô nhập mã', () => {
    const now = Date.now();
    const s1 = createMemoryStorage();
    const rootRes = resolveAccessState('', s1, now, '', '/');
    expect(rootRes.isLocked).toBe(true);
    expect(rootRes.teacherLoginRequested).toBe(true);
    expect(rootRes.joinRequested).toBe(false);

    const joinRes = resolveAccessState('', createMemoryStorage(), now, '', '/join');
    expect(joinRes.isLocked).toBe(true);
    expect(joinRes.joinRequested).toBe(true);
    expect(joinRes.teacherLoginRequested).toBe(false);

    for (const qs of ['?lock=1&game=drill', '?code=ABCD1234', '?guest=1', '?preview=1', '?key=abc']) {
      const legacyRes = resolveAccessState(qs, createMemoryStorage(), now, '', '/');
      expect(legacyRes.isLocked).toBe(true);
      expect(legacyRes.joinRequested).toBe(true);
      expect(legacyRes.teacherLoginRequested).toBe(false);
    }

    // Tab đang có phiên học sinh mở "/" vẫn ở trong phòng đó
    const stuStorage = createMemoryStorage();
    const room = createTimedRoomCode({ grade: '10', chapterIds: ['k10_c4'], now });
    const joined = unlockWithRoomCode(room.code, stuStorage, { now });
    expect(joined.ok).toBe(true);
    const stayInRoom = resolveAccessState('', stuStorage, now + 1000, '', '/');
    expect(stayInRoom.isLocked).toBe(false);
    expect(stayInRoom.isRoomStudent).toBe(true);

    // Thoát phòng đưa về /join
    const fakeWin = {
      location: { pathname: '/', hash: '' },
      history: {
        lastUrl: '',
        replaceState(_s, _t, u) {
          this.lastUrl = u;
        },
      },
    };
    const afterExit = exitAccessSession(stuStorage, fakeWin);
    expect(afterExit.joinRequested).toBe(true);
    expect(afterExit.teacherLoginRequested).toBe(false);
    expect(fakeWin.history.lastUrl).toBe('/join');
  });

  it('1C UI App: "/" hiện form đăng nhập giáo viên kèm dòng chữ thường "Học sinh vào bằng link thầy gửi"', () => {
    window.history.replaceState({}, '', '/');
    render(<App />);
    expect(screen.getByTestId('teacher-login-form')).toBeTruthy();
    expect(screen.queryByTestId('room-join-form')).toBeNull();
    const note = screen.getByTestId('teacher-login-student-note');
    expect(note.textContent).toBe('Học sinh vào bằng link thầy gửi');
    expect(note.querySelector('a')).toBeNull();
  });
});
