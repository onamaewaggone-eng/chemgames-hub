// @vitest-environment jsdom
import fs from 'fs';
import path from 'path';
import React, { useState } from 'react';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, fireEvent, cleanup, act } from '@testing-library/react';
import KhoKienThuc from '../components/KhoKienThuc';
import DrillGame from '../components/games/DrillGame';
import HocTabGame from '../components/games/HocTabGame';
import ChemAnnotateOverlay from '../components/ChemAnnotateOverlay';
import { resetSessionZoomForTests } from '../components/shared/KhungToanManHinh';
import { TeacherSessionContext } from '../utils/worksheetContext';
import { ALL_DATA } from '../data';

afterEach(() => {
  cleanup();
  resetSessionZoomForTests();
  vi.restoreAllMocks();
});

function renderWithSession(ui, sessionOverrides = {}) {
  const defaultSession = {
    isTeacher: true,
    teacherMode: true,
    isStudentView: false,
    isRoomCodeStudent: false,
    activeGame: 'home',
    annotateEnabled: false,
    canUseAnnotate: true,
    onToggleAnnotate: vi.fn(),
    onFullscreenTheoryChange: vi.fn(),
    ...sessionOverrides,
  };
  return {
    session: defaultSession,
    ...render(
      <TeacherSessionContext.Provider value={defaultSession}>
        {ui}
      </TeacherSessionContext.Provider>,
    ),
  };
}

describe('PROMPT CHEMGAMES-TOAN-MAN-HINH — Toàn màn hình lý thuyết ở chế độ giáo viên', () => {
  it('1. Nút Toàn màn hình chỉ hiện ở chế độ giáo viên, ẩn ở màn hình học sinh / khách', () => {
    // Giáo viên thấy nút trong Kho kiến thức
    const { getByTestId, unmount } = renderWithSession(
      <KhoKienThuc open onClose={() => {}} initialGrade={10} />,
      { isTeacher: true, teacherMode: true, isStudentView: false },
    );
    const btn = getByTestId('kho-fullscreen-btn');
    expect(btn.getAttribute('aria-label')).toBe('Xem lý thuyết toàn màn hình');
    expect(btn.textContent).toContain('Toàn màn hình');
    unmount();

    // Không ở chế độ giáo viên -> ẩn nút
    const { queryByTestId: qGuest, unmount: unmountGuest } = renderWithSession(
      <KhoKienThuc open onClose={() => {}} initialGrade={10} />,
      { isTeacher: false, teacherMode: false, isStudentView: false },
    );
    expect(qGuest('kho-fullscreen-btn')).toBeNull();
    unmountGuest();

    // Học sinh vào bằng mã lớp trong HocTabGame -> không có nút Toàn màn hình
    const cbItems = ALL_DATA.filter((it) => it.gameId === 'can_bang');
    const { queryByTestId: qStudent } = renderWithSession(
      <HocTabGame gameId="can_bang" items={cbItems} teacherMode={false} isTeacher={false} soundEnabled={false} />,
      { isTeacher: false, teacherMode: false, isStudentView: true, activeGame: 'can_bang' },
    );
    expect(qStudent('hoctab-fullscreen-btn')).toBeNull();
  });

  it('2. Bật rồi tắt Toàn màn hình giữ nguyên bài đang mở, lời giải đang mở, từ khóa tìm kiếm và nhớ cỡ chữ trong phiên', () => {
    const { getByTestId, queryByTestId } = renderWithSession(
      <KhoKienThuc open onClose={() => {}} initialGrade={10} />,
    );

    // Mở Bài 2 lớp 10 và mở 1 lời giải mẫu
    fireEvent.click(getByTestId('kho-lesson-toggle-k10_b2'));
    expect(getByTestId('kho-lesson-content-k10_b2')).toBeTruthy();
    fireEvent.click(getByTestId('kho-sol-btn-k10_b2-0'));
    expect(getByTestId('kho-sol-body-k10_b2-0')).toBeTruthy();

    // Bật Toàn màn hình -> mặc định 125%, bỏ max-w-5xl / max-h-[90vh] / bo góc
    fireEvent.click(getByTestId('kho-fullscreen-btn'));
    const modal = getByTestId('kho-kien-thuc-modal');
    expect(modal.getAttribute('data-fullscreen')).toBe('true');
    expect(modal.className).toContain('rounded-none');
    expect(modal.className).not.toContain('max-w-5xl');
    expect(modal.className).not.toContain('max-h-[90vh]');
    expect(getByTestId('khung-tmh-zoom-value').textContent).toBe('125%');
    expect(getByTestId('khung-tmh-title').textContent).toContain('Bài 2');

    // Bài 2 và lời giải vẫn giữ nguyên đang mở
    expect(getByTestId('kho-lesson-content-k10_b2')).toBeTruthy();
    expect(getByTestId('kho-sol-body-k10_b2-0')).toBeTruthy();

    // Tăng cỡ chữ lên 150%, rồi bấm Bài sau -> mở Bài 3 và đóng Bài 2
    fireEvent.click(getByTestId('khung-tmh-zoom-in'));
    expect(getByTestId('khung-tmh-zoom-value').textContent).toBe('150%');
    fireEvent.click(getByTestId('khung-tmh-next-lesson'));
    expect(queryByTestId('kho-lesson-content-k10_b2')).toBeNull();
    expect(getByTestId('kho-lesson-content-k10_b3')).toBeTruthy();

    // Thu nhỏ -> vẫn giữ Bài 3 đang mở
    fireEvent.click(getByTestId('khung-tmh-exit-btn'));
    expect(modal.getAttribute('data-fullscreen')).toBe('false');
    expect(getByTestId('kho-lesson-content-k10_b3')).toBeTruthy();

    // Bật lại Toàn màn hình -> nhớ mức 150% trong phiên
    fireEvent.click(getByTestId('kho-fullscreen-btn'));
    expect(getByTestId('khung-tmh-zoom-value').textContent).toBe('150%');
  });

  it('3. Esc đúng thứ tự ở mục 5: tắt Bút giảng bài trước -> thu nhỏ toàn màn hình -> đóng Kho kiến thức', () => {
    const onCloseKho = vi.fn();

    function Harness() {
      const [annotateOn, setAnnotateOn] = useState(false);
      return (
        <TeacherSessionContext.Provider
          value={{
            isTeacher: true,
            teacherMode: true,
            isStudentView: false,
            activeGame: 'home',
            annotateEnabled: annotateOn,
            canUseAnnotate: true,
            onToggleAnnotate: (next) => setAnnotateOn((v) => (typeof next === 'boolean' ? next : !v)),
            onFullscreenTheoryChange: () => {},
          }}
        >
          <KhoKienThuc open onClose={onCloseKho} initialGrade={10} />
          <ChemAnnotateOverlay
            enabled={annotateOn}
            elevated
            onToggleEnabled={setAnnotateOn}
          />
        </TeacherSessionContext.Provider>
      );
    }

    const { getByTestId, queryByTestId } = render(<Harness />);

    // Vào Toàn màn hình và bật Bút giảng bài
    fireEvent.click(getByTestId('kho-fullscreen-btn'));
    expect(getByTestId('kho-kien-thuc-modal').getAttribute('data-fullscreen')).toBe('true');

    fireEvent.click(getByTestId('khung-tmh-annotate-btn'));
    expect(getByTestId('chem-annotate-toolbar')).toBeTruthy();
    // Lớp vẽ và thanh bút nâng z-index trên Kho kiến thức (z-50)
    expect(getByTestId('chem-annotate-canvas').className).toContain('z-[55]');
    expect(getByTestId('chem-annotate-toolbar').className).toContain('z-[58]');

    // Esc lần 1: tắt Bút giảng bài, giữ nguyên Toàn màn hình và Kho kiến thức
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(queryByTestId('chem-annotate-toolbar')).toBeNull();
    expect(getByTestId('kho-kien-thuc-modal').getAttribute('data-fullscreen')).toBe('true');
    expect(onCloseKho).not.toHaveBeenCalled();

    // Esc lần 2: thu nhỏ Toàn màn hình, KHÔNG đóng Kho kiến thức
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(getByTestId('kho-kien-thuc-modal').getAttribute('data-fullscreen')).toBe('false');
    expect(onCloseKho).not.toHaveBeenCalled();

    // Esc lần 3: đóng Kho kiến thức
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onCloseKho).toHaveBeenCalledTimes(1);
  });

  it('4. Khi document.documentElement.requestFullscreen bị từ chối hoặc không hỗ trợ, khung vẫn phủ kín và không báo lỗi', async () => {
    const origReq = document.documentElement.requestFullscreen;
    const rejectedSpy = vi.fn(() => Promise.reject(new Error('Fullscreen blocked')));
    document.documentElement.requestFullscreen = rejectedSpy;

    try {
      const drillG10 = ALL_DATA.filter((it) => it.gameId === 'drill' && Number(it.grade) === 10);
      const { getByTestId } = renderWithSession(
        <DrillGame
          items={drillG10}
          gradeFilter="10"
          teacherMode
          isTeacher
          soundEnabled={false}
          onScore={() => {}}
          onResetFilter={() => {}}
        />,
        { isTeacher: true, teacherMode: true, activeGame: 'drill' },
      );

      fireEvent.click(getByTestId('drill-tab-theory'));
      const fsBtn = getByTestId('drill-theory-fullscreen-btn');
      await act(async () => {
        fireEvent.click(fsBtn);
        await Promise.resolve();
      });

      expect(rejectedSpy).toHaveBeenCalledTimes(1);
      const frame = getByTestId('drill-theory-fullscreen-frame');
      expect(frame.getAttribute('data-fullscreen')).toBe('true');
      expect(frame.className).toContain('fixed');
      expect(frame.className).toContain('inset-0');
    } finally {
      document.documentElement.requestFullscreen = origReq;
    }
  });

  it('5. congThuc.css giữ nguyên không xuống dòng cho Kí hiệu / Đơn vị / không có và xếp 2 cột masonry từ 1280px', () => {
    const css = fs.readFileSync(path.resolve(process.cwd(), 'src/data/kho/congThuc.css'), 'utf8');
    expect(css).toContain('.ct-dv thead th:first-child,.ct-dv thead th:last-child,.ct-dv td:last-child{white-space:nowrap}');
    expect(css).toContain('@media(min-width:1280px)');
    expect(css).toContain('column-count:2');
    expect(css).toContain('break-inside:avoid');
    expect(css).toContain('max-width:75ch');
  });
});
