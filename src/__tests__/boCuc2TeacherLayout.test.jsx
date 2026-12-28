// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, afterEach } from 'vitest';
import { render, fireEvent, cleanup } from '@testing-library/react';
import CurriculumFilterBar from '../components/CurriculumFilterBar';
import DrillGame from '../components/games/DrillGame';
import BalanceGame from '../components/games/BalanceGame';
import HybridizationGame from '../components/games/HybridizationGame';
import HBondFilterGridPanel from '../components/games/HBondFilterGridPanel';
import { ALL_DATA, GAMES } from '../data/index';
import { DATA_HYBRIDIZATION } from '../data/hybridizationData';

afterEach(() => cleanup());

describe('Phần 2: Bố cục màn hình giáo viên các trò lớp 10 còn lại', () => {
  it('2.1 CurriculumFilterBar mặc định đóng gọn trong 1 dòng tóm tắt và mở/đóng qua nút "Đổi bộ lọc"', () => {
    const drill10 = ALL_DATA.filter((it) => it.gameId === 'drill' && Number(it.grade) === 10);
    const view = render(
      <DrillGame items={drill10} onScore={() => {}} soundEnabled={false} teacherMode={true} gradeFilter="10" />,
    );
    const summary = view.getByTestId('curriculum-filter-summary');
    expect(summary.textContent).toContain('Đang lọc:');
    expect(summary.textContent).toContain(`(${drill10.length} câu)`);

    const panel = view.getByTestId('curriculum-filter-panel');
    expect(panel.hidden).toBe(true);

    fireEvent.click(view.getByTestId('curriculum-filter-toggle-btn'));
    expect(view.getByTestId('curriculum-filter-panel').hidden).toBe(false);

    // Thanh GV hợp nhất thành 1 khung duy nhất (không có question-chem3d-bar tách rời bên trên)
    expect(view.getByTestId('teacher-unified-bar')).toBeTruthy();
    expect(view.queryByTestId('question-chem3d-bar')).toBeNull();
  });

  it('2.2 DrillGame chỉ còn 1 nút "Câu tiếp" ở dưới câu hỏi (đã bỏ nút lặp trên thanh xanh đen)', () => {
    const drill10 = ALL_DATA.filter((it) => it.gameId === 'drill' && Number(it.grade) === 10);
    const view = render(
      <DrillGame items={drill10} onScore={() => {}} soundEnabled={false} teacherMode={true} gradeFilter="10" />,
    );
    const nextButtons = view.getAllByText(/Câu tiếp/);
    expect(nextButtons.length).toBe(1);
  });

  it('2.3 HybridizationGame: Bảng dựng VSEPR mặc định đóng ngay cả ở chế độ GV; bấm nút mới mở', () => {
    const view = render(
      <HybridizationGame
        items={DATA_HYBRIDIZATION}
        onScore={() => {}}
        soundEnabled={false}
        teacherMode={true}
        initialTab="practice"
      />,
    );
    expect(view.queryByTestId('teacher-vsepr-builder')).toBeNull();
    fireEvent.click(view.getByTestId('toggle-vsepr-builder-btn'));
    expect(view.getByTestId('teacher-vsepr-builder')).toBeTruthy();
  });

  it('2.3 BalanceGame: ẩn thanh Khối lớp khi đã lọc Lớp 10, hiện khi Tất cả; nút chuyển chế độ e nằm trên 2 cột', () => {
    const allBal = ALL_DATA.filter((it) => it.gameId === 'balance');
    const bal10 = allBal.filter((it) => Number(it.grade) === 10);

    const view10 = render(
      <BalanceGame
        items={bal10}
        allAllowedItems={allBal}
        onScore={() => {}}
        soundEnabled={false}
        teacherMode={true}
        gradeFilter="10"
      />,
    );
    expect(view10.queryByTestId('balance-grade-pills')).toBeNull();
    expect(view10.getByTestId('balance-redox-mode-bar')).toBeTruthy();
    view10.unmount();

    const viewAll = render(
      <BalanceGame
        items={allBal}
        allAllowedItems={allBal}
        onScore={() => {}}
        soundEnabled={false}
        teacherMode={true}
        gradeFilter="all"
      />,
    );
    expect(viewAll.getByTestId('balance-grade-pills')).toBeTruthy();
  });

  it('2.3 HBondFilterGridPanel: nút kiểm tra không làm lộ số chất đúng', () => {
    const view = render(<HBondFilterGridPanel soundEnabled={false} teacherMode={true} />);
    const btn = view.getByTestId('filter-check-btn');
    expect(btn.textContent.trim()).toBe('Kiểm tra');
    expect(btn.textContent).not.toContain('5 chất đúng');
  });

  it('2.5 Thống nhất tên hiển thị của Lewis, Ô lượng tử và Bảng tuần hoàn theo tên cột trái', () => {
    expect(GAMES.find((g) => g.id === 'lewis')?.title).toBe('Lewis & Electron');
    expect(GAMES.find((g) => g.id === 'orbital')?.title).toBe('Ô lượng tử & BTH');
    expect(GAMES.find((g) => g.id === 'periodic_trend')?.title).toBe('Bảng tuần hoàn');
  });
});
