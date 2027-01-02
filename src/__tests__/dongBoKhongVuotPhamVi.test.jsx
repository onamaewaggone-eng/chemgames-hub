// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { render, fireEvent, cleanup, waitFor } from '@testing-library/react';
import {
  taoPhamVi,
  duocXemPhamVi,
  resolveStudentNavSync,
  isTeacherViewInRoomScope,
} from '../utils/phamVi';
import { ALL_DATA } from '../data';
import { GAMES } from '../data/constants';
import { createTimedRoomCode } from '../utils/accessControl';
import { studentToken } from '../utils/matKhauHocSinh';
import { persistActiveRoomCode } from '../utils/liveRoomSync';
import AccessGate from '../components/AccessGate';
import App from '../App';

describe('PHẦN 1: Đồng bộ không được vượt phạm vi phòng học sinh', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    window.history.replaceState(null, '', '/');
  });

  afterEach(() => {
    cleanup();
  });

  it('resolveStudentNavSync chặn trò ngoài phạm vi, chương khác, khối khác và câu ngoài phạm vi; chỉ chuyển khi nằm trong phạm vi', () => {
    const pv10Ch3 = taoPhamVi({ isTeacher: false, grade: '10', chapterIds: ['k10_c3'] });
    const allowedItems = ALL_DATA.filter((it) => duocXemPhamVi(pv10Ch3, { grade: it.grade, chapterId: it.chapterId }));
    const validGameIds = new Set(GAMES.map((g) => g.id));

    const tkQ = ALL_DATA.find((it) => it.gameId === 'thermo_kinetics' && it.grade === 10);
    const g11Q = ALL_DATA.find((it) => it.grade === 11);
    const drillCh1Q = ALL_DATA.find((it) => it.gameId === 'drill' && it.grade === 10 && it.chapterId === 'k10_c1');
    const drillCh3Q = allowedItems.find((it) => it.gameId === 'drill' && it.chapterId === 'k10_c3');
    const lewisCh3Q = allowedItems.find((it) => it.gameId === 'lewis' && it.chapterId === 'k10_c3');

    expect(tkQ).toBeTruthy();
    expect(drillCh1Q).toBeTruthy();
    expect(drillCh3Q).toBeTruthy();
    expect(lewisCh3Q).toBeTruthy();

    // 1. Trò ngoài phạm vi (thermo_kinetics thuộc chương 5–6, không thuộc chương 3) kèm lessonFilter: "all"
    expect(
      resolveStudentNavSync({
        navPacket: { gameId: 'thermo_kinetics', gradeFilter: '10', lessonFilter: 'all', questionId: tkQ.id },
        allowedItems,
        allData: ALL_DATA,
        validGameIds,
      }),
    ).toEqual({ apply: false });

    // 2. Cùng trò drill nhưng câu thuộc chương 1 (ngoài chương 3) -> không chuyển!
    expect(
      resolveStudentNavSync({
        navPacket: { gameId: 'drill', gradeFilter: '10', lessonFilter: 'all', questionId: drillCh1Q.id },
        allowedItems,
        allData: ALL_DATA,
        validGameIds,
      }),
    ).toEqual({ apply: false });

    // 3. Khối khác (lớp 11) -> không chuyển!
    expect(
      resolveStudentNavSync({
        navPacket: { gameId: g11Q.gameId, gradeFilter: '11', lessonFilter: 'all', questionId: g11Q.id },
        allowedItems,
        allData: ALL_DATA,
        validGameIds,
      }),
    ).toEqual({ apply: false });

    // 4. Câu và trò NẰM TRONG phạm vi chương 3 (Lewis / Drill chương 3) -> chuyển đúng trò và câu!
    expect(
      resolveStudentNavSync({
        navPacket: { gameId: 'lewis', gradeFilter: '10', lessonFilter: 'all', questionId: lewisCh3Q.id },
        allowedItems,
        allData: ALL_DATA,
        validGameIds,
      }),
    ).toEqual({ apply: true, gameId: 'lewis', questionId: lewisCh3Q.id });

    expect(
      resolveStudentNavSync({
        navPacket: { gameId: 'drill', gradeFilter: '10', lessonFilter: 'all', questionId: drillCh3Q.id },
        allowedItems,
        allData: ALL_DATA,
        validGameIds,
      }),
    ).toEqual({ apply: true, gameId: 'drill', questionId: drillCh3Q.id });

    // 5. "home" -> về trang chọn bài của chính em
    expect(
      resolveStudentNavSync({
        navPacket: { gameId: 'home' },
        allowedItems,
        allData: ALL_DATA,
        validGameIds,
      }),
    ).toEqual({ apply: true, gameId: 'home', questionId: null });
  });

  it('phòng "tất cả chương" của lớp 10 vẫn theo thầy tới mọi trò/câu lớp 10 khi bật đồng bộ', () => {
    const pv10All = taoPhamVi({ isTeacher: false, grade: '10', chapterIds: [] });
    const allowedItems = ALL_DATA.filter((it) => duocXemPhamVi(pv10All, { grade: it.grade, chapterId: it.chapterId }));
    const validGameIds = new Set(GAMES.map((g) => g.id));
    const tkQ = ALL_DATA.find((it) => it.gameId === 'thermo_kinetics' && it.grade === 10);

    expect(
      resolveStudentNavSync({
        navPacket: { gameId: 'thermo_kinetics', gradeFilter: '10', lessonFilter: 'all', questionId: tkQ.id },
        allowedItems,
        allData: ALL_DATA,
        validGameIds,
      }),
    ).toEqual({ apply: true, gameId: 'thermo_kinetics', questionId: tkQ.id });
  });

  it('isTeacherViewInRoomScope phát hiện chính xác khi bài giáo viên mở nằm ngoài phạm vi phòng', () => {
    const tkQ = ALL_DATA.find((it) => it.gameId === 'thermo_kinetics' && it.grade === 10);
    const lewisCh3Q = ALL_DATA.find((it) => it.gameId === 'lewis' && it.grade === 10 && it.chapterId === 'k10_c3');

    expect(
      isTeacherViewInRoomScope({
        roomGrade: '10',
        roomChapterIds: ['k10_c3'],
        roomGameId: 'home',
        activeGame: 'thermo_kinetics',
        liveQuestionId: tkQ.id,
        allData: ALL_DATA,
      }),
    ).toBe(false);

    expect(
      isTeacherViewInRoomScope({
        roomGrade: '10',
        roomChapterIds: ['k10_c3'],
        roomGameId: 'home',
        activeGame: 'lewis',
        liveQuestionId: lewisCh3Q.id,
        allData: ALL_DATA,
      }),
    ).toBe(true);
  });

  it('giáo viên mặc định TẮT đồng bộ; bật khi đang mở bài ngoài phạm vi phòng thì hiện thông báo cho giáo viên', () => {
    const roomCh3 = createTimedRoomCode({ grade: '10', chapterIds: ['k10_c3'], gameId: 'home', hours: 12 });
    persistActiveRoomCode(roomCh3.code);
    window.history.replaceState(null, '', '/?game=thermo_kinetics&grade=10&teacher=1');

    const view = render(<App initialAccess={{ role: 'teacher' }} />);
    // Mở menu Công cụ giáo viên để xem nút Đồng bộ màn hình
    const menuBtn = view.queryByTestId('header-teacher-menu-btn');
    if (menuBtn) fireEvent.click(menuBtn);
    const syncBtn = view.getByTestId('toggle-sync-navigation-btn');
    expect(syncBtn.textContent).toContain('Đồng bộ màn hình: Tắt');
    expect(view.queryByTestId('teacher-sync-out-of-scope')).toBeNull();
    expect(view.queryByTestId('teacher-sync-out-of-scope-menu')).toBeNull();

    // Bật đồng bộ -> vì đang mở Năng lượng & Tốc độ (ngoài chương 3) -> hiện thông báo bên giáo viên
    fireEvent.click(syncBtn);
    expect(syncBtn.textContent).toContain('Đồng bộ màn hình: Bật');
    expect(
      view.queryByTestId('teacher-sync-out-of-scope') || view.queryByTestId('teacher-sync-out-of-scope-menu'),
    ).toBeTruthy();
    expect(view.container.textContent).toContain('Học sinh không được giao phần này nên không chuyển theo.');
  });

  it('ô mật khẩu màn hình nhập mã học sinh không dùng type="password", có id/name riêng, autocomplete="off", che bằng CSS và nút hiện/ẩn vẫn chạy', async () => {
    const pinRoom = createTimedRoomCode({ grade: '10', chapterIds: ['k10_c3'], gameId: 'home', hours: 12, needPin: true });
    const k = studentToken({ room: pinRoom.code, name: 'Nam', pass: '1669' });
    window.history.replaceState(null, '', `/join?ten=Nam&k=${k}`);
    const view = render(
      <AccessGate
        prefillStudentName="Nam"
        roomKeys={k}
        onUnlock={() => false}
        onJoinRoom={() => ({ ok: false })}
      />,
    );
    fireEvent.change(view.getByTestId('room-code-input'), { target: { value: pinRoom.code } });
    fireEvent.submit(view.getByTestId('room-join-form'));
    const pinInput = await waitFor(() => view.getByTestId('room-student-pin-input'));
    expect(pinInput.getAttribute('type')).toBe('text');
    expect(pinInput.getAttribute('autocomplete')).toBe('off');
    expect(pinInput.getAttribute('id')).toBe('student-join-passcode');
    expect(pinInput.getAttribute('name')).toBe('student_room_passcode');
    expect(pinInput.getAttribute('data-masked')).toBe('true');
    expect(pinInput.className).toContain('masked-pass-input');

    fireEvent.click(view.getByTestId('toggle-student-pass-btn'));
    expect(pinInput.getAttribute('data-masked')).toBe('false');
    expect(pinInput.className).not.toContain('masked-pass-input');
  });
});
