// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, fireEvent, cleanup } from '@testing-library/react';

import LewisGame from '../components/games/LewisGame';
import HydrogenBondPanel from '../components/games/HydrogenBondPanel';
import { DATA_LEWIS } from '../data/lewisData';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const TARGET_OXY_SALT_FORMULAS = ['NaNO₃', 'Na₂SO₄', 'CaCO₃', 'NaClO', 'Na₂O₂'];

function getRenderedLewisEdges(container) {
  const canvas = container.querySelector('[data-testid="lewis-canvas"]');
  if (!canvas) return [];
  return Array.from(canvas.querySelectorAll('[data-bond-type]'));
}

function getRenderedLewisNodes(container) {
  const canvas = container.querySelector('[data-testid="lewis-canvas"]');
  if (!canvas) return [];
  return Array.from(canvas.querySelectorAll('[data-testid^="lewis-node-"]'));
}

describe('LewisGame — Chặn tự bung đáp án muối có oxygen khi chuyển chế độ ion ↔ ctct_dative', () => {
  it('Chế độ học sinh: chuyển qua lại ion ↔ ctct_dative trên NaNO₃, Na₂SO₄, CaCO₃, NaClO, Na₂O₂ luôn giữ edges rỗng (0 cạnh) và không gọi mol.sample', () => {
    for (const formula of TARGET_OXY_SALT_FORMULAS) {
      const salt = DATA_LEWIS.find((m) => m.formula === formula);
      expect(salt, `Không tìm thấy muối ${formula}`).toBeDefined();
      expect(salt.isSalt).toBe(true);

      const sampleSpy = vi.spyOn(salt, 'sample');

      const { container, getByText, queryByTestId, unmount } = render(
        <LewisGame
          items={[salt]}
          onScore={() => {}}
          soundEnabled={false}
          teacherMode={false}
          globalStreak={0}
          gradeFilter="10"
        />,
      );

      // Học sinh không có nút Đáp án mẫu
      expect(queryByTestId('lewis-solve-btn')).toBeNull();
      expect(getRenderedLewisEdges(container)).toHaveLength(0);

      // 1. Chuyển từ 'Bản chất Ion (⚡)' -> 'CTCT Octet quy ước'
      fireEvent.click(getByText('CTCT Octet quy ước'));
      expect(sampleSpy).not.toHaveBeenCalled();
      expect(getRenderedLewisEdges(container)).toHaveLength(0);
      expect(queryByTestId('lewis-feedback')).toBeNull();

      // 2. Ngay cả khi học sinh đã đặt thử nguyên tử và nối cạnh, chuyển ngược 'ctct_dative' -> 'ion' phải xóa sạch cạnh về nguyên tử rời rạc
      const atomBtns = Array.from(container.querySelectorAll('button[draggable="true"]'));
      const metalEl = Object.keys(salt.atoms)[0];
      const metalBtn = atomBtns.find((b) => b.textContent.startsWith(`${metalEl}(`));
      const oxyBtn = atomBtns.find((b) => b.textContent.startsWith('O('));
      fireEvent.click(metalBtn);
      fireEvent.click(oxyBtn);

      fireEvent.click(container.querySelector('[data-testid="lewis-tool-single"]'));
      const renderedNodes = getRenderedLewisNodes(container);
      expect(renderedNodes).toHaveLength(2);
      fireEvent.pointerDown(renderedNodes[0], { button: 0 });
      fireEvent.pointerDown(renderedNodes[1], { button: 0 });
      expect(getRenderedLewisEdges(container)).toHaveLength(1);

      // Chuyển ngược 'ctct_dative' -> 'ion': edges bắt buộc về 0, không gọi sample
      fireEvent.click(getByText('Bản chất Ion (⚡)'));
      expect(sampleSpy).not.toHaveBeenCalled();
      expect(getRenderedLewisEdges(container)).toHaveLength(0);
      expect(getRenderedLewisNodes(container)).toHaveLength(2);
      expect(queryByTestId('lewis-feedback')).toBeNull();

      sampleSpy.mockRestore();
      unmount();
    }
  });

  it('Chế độ giáo viên: chuyển ion ↔ ctct_dative trên 10 muối có oxygen chuyển chế độ luôn reset edges về 0; chỉ nạp cạnh đáp án khi chủ động bấm "Đáp án mẫu" (đủ 12 isSalt)', () => {
    const allSalts = DATA_LEWIS.filter((m) => m.isSalt);
    expect(allSalts.length).toBe(12);
    const switchableSalts = allSalts.filter((s) => !s.disallowCovalentMetalBridge);
    expect(switchableSalts.length).toBe(10);
    for (const reqFormula of TARGET_OXY_SALT_FORMULAS) {
      expect(switchableSalts.some((s) => s.formula === reqFormula)).toBe(true);
    }

    for (const salt of switchableSalts) {
      const sampleSpy = vi.spyOn(salt, 'sample');
      const expectedIonEdges = salt.sample('ion').edges;
      const expectedCtctEdges = salt.sample('ctct_dative').edges;
      sampleSpy.mockClear();

      const { container, getByText, getByTestId, queryByTestId, unmount } = render(
        <LewisGame
          items={[salt]}
          onScore={() => {}}
          soundEnabled={false}
          teacherMode={true}
          globalStreak={0}
          gradeFilter="10"
        />,
      );

      // 1. Chuyển 'ion' -> 'ctct_dative' khi chưa bấm Đáp án mẫu: 0 cạnh, không gọi sample
      fireEvent.click(getByText('CTCT Octet quy ước'));
      expect(sampleSpy).not.toHaveBeenCalled();
      expect(getRenderedLewisEdges(container)).toHaveLength(0);
      expect(queryByTestId('lewis-feedback')).toBeNull();

      // 2. Bấm "Đáp án mẫu" ở tab 'ctct_dative' -> hiện đúng số cạnh cộng hóa trị/cho–nhận (0 tia ion)
      fireEvent.click(getByTestId('lewis-solve-btn'));
      expect(sampleSpy).toHaveBeenCalledTimes(1);
      expect(sampleSpy).toHaveBeenLastCalledWith('ctct_dative');
      const ctctRenderedEdges = getRenderedLewisEdges(container);
      expect(ctctRenderedEdges).toHaveLength(expectedCtctEdges.length);
      expect(
        ctctRenderedEdges.filter((el) => el.getAttribute('data-bond-type') === 'ionic'),
      ).toHaveLength(0);

      // 3. Chuyển từ 'ctct_dative' -> 'ion': phải xóa toàn bộ cạnh đáp án cũ (edges.length === 0), reset về nguyên tử rời rạc trung hòa, KHÔNG tự nạp sample('ion')
      sampleSpy.mockClear();
      fireEvent.click(getByText('Bản chất Ion (⚡)'));
      expect(sampleSpy).not.toHaveBeenCalled();
      expect(getRenderedLewisEdges(container)).toHaveLength(0);
      expect(queryByTestId('lewis-feedback')).toBeNull();

      // Các nguyên tử trên bảng trở về trung hòa (không còn nhãn điện tích ⁺ / ⁻)
      const neutralNodesText = getRenderedLewisNodes(container)
        .map((n) => n.textContent)
        .join(' ');
      expect(neutralNodesText).not.toMatch(/[⁺⁻]/);

      // 4. Chỉ khi bấm "Đáp án mẫu" ở tab 'ion' mới nạp cạnh đáp án Bản chất Ion (có tia điện ⚡)
      fireEvent.click(getByTestId('lewis-solve-btn'));
      expect(sampleSpy).toHaveBeenCalledTimes(1);
      expect(sampleSpy).toHaveBeenLastCalledWith('ion');
      const ionRenderedEdges = getRenderedLewisEdges(container);
      expect(ionRenderedEdges).toHaveLength(expectedIonEdges.length);
      expect(
        ionRenderedEdges.filter((el) => el.getAttribute('data-bond-type') === 'ionic').length,
      ).toBeGreaterThan(0);

      // 5. Chuyển lại 'ion' -> 'ctct_dative' một lần nữa: edges lại về 0, sạch nhãn điện tích ion
      sampleSpy.mockClear();
      fireEvent.click(getByText('CTCT Octet quy ước'));
      expect(sampleSpy).not.toHaveBeenCalled();
      expect(getRenderedLewisEdges(container)).toHaveLength(0);
      expect(queryByTestId('lewis-feedback')).toBeNull();
      const afterSecondSwitchText = getRenderedLewisNodes(container)
        .map((n) => n.textContent)
        .join(' ');
      expect(afterSecondSwitchText).not.toMatch(/[⁺⁻]/);

      sampleSpy.mockRestore();
      unmount();
    }
  });
});

describe('HydrogenBondPanel — Nút "Xóa hết" (data-testid="hbond-clear-all")', () => {
  it('xóa sạch toàn bộ phân tử, liên kết hydrogen, vùng chọn và kết quả kiểm tra về bảng trống (và tự disabled khi bảng trống)', () => {
    const { container, getByTestId, queryByTestId } = render(
      <HydrogenBondPanel
        onScore={() => {}}
        soundEnabled={false}
        teacherMode={false}
        scoredIds={new Set()}
        onMarkScored={() => {}}
      />,
    );

    const getCanvasNodes = () =>
      container.querySelectorAll('[data-testid="hbond-canvas"] [data-testid^="hbond-node-"]');
    const getCanvasEdges = () =>
      container.querySelectorAll(
        '[data-testid="hbond-canvas"] [data-bond-type], [data-testid="hbond-canvas"] [data-testid="hydrogen-bond-edge"]',
      );

    // Tải sơ đồ mẫu có đầy đủ cả phân tử lẫn liên kết hydrogen (···)
    fireEvent.click(getByTestId('hbond-load-sample-btn'));
    expect(getCanvasNodes().length).toBeGreaterThan(0);
    expect(container.querySelectorAll('[data-testid="hydrogen-bond-edge"]').length).toBeGreaterThan(0);

    // Bấm chọn 1 nguyên tử và bấm Kiểm tra để sinh cả trạng thái chọn lẫn hộp feedback
    fireEvent.pointerDown(getCanvasNodes()[0], { button: 0 });
    fireEvent.click(getByTestId('hbond-check-btn'));
    expect(getByTestId('hbond-feedback')).toBeTruthy();

    const clearBtn = getByTestId('hbond-clear-all');
    expect(clearBtn.getAttribute('aria-label')).toBe('Xóa hết');
    expect(clearBtn.disabled).toBe(false);

    // Nhấn "Xóa hết" -> bảng vẽ trở về rỗng hoàn toàn, xóa feedback và vô hiệu hóa nút "Xóa hết"
    fireEvent.click(clearBtn);
    expect(getCanvasNodes()).toHaveLength(0);
    expect(getCanvasEdges()).toHaveLength(0);
    expect(container.querySelectorAll('[data-testid="hydrogen-bond-edge"]')).toHaveLength(0);
    expect(queryByTestId('hbond-feedback')).toBeNull();
    expect(getByTestId('hbond-count-badge').textContent).toContain('0');
    expect(clearBtn.disabled).toBe(true);

    // Thả thêm hỗn hợp phân tử mới lên bảng -> nút "Xóa hết" tự bật lại -> bấm "Xóa hết" lại rỗng hoàn toàn
    fireEvent.click(getByTestId('hbond-mix-replace-btn'));
    expect(getCanvasNodes().length).toBeGreaterThan(0);
    expect(clearBtn.disabled).toBe(false);

    fireEvent.click(clearBtn);
    expect(getCanvasNodes()).toHaveLength(0);
    expect(getCanvasEdges()).toHaveLength(0);
    expect(clearBtn.disabled).toBe(true);
  });
});
