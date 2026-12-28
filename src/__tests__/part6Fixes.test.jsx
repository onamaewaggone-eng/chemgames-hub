// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest';
import React from 'react';
import { render, fireEvent, cleanup } from '@testing-library/react';
import KineticsCollisionLabPanel, {
  computeChamberWidthPx,
  createParticles,
  rescaleParticlesForChamberWidth,
} from '../components/games/KineticsCollisionLabPanel';
import EnthalpyInteractivePanel from '../components/games/EnthalpyInteractivePanel';
import HalogenTheoryFourStep from '../components/games/HalogenTheoryFourStep';
import { QuickGuideCard } from '../components/SharedUI';
import { Menu } from '../components/shared/UiKit';

afterEach(() => {
  cleanup();
});

describe('Phần 6 (hinh 0: sua not) — Kiểm thử tự động 6.1 → 6.5', () => {
  it('6.1: Kéo áp suất ×1 → ×3 → ×1 dời hoành độ mọi hạt tỉ lệ thuận, hạt xa nhất bên phải trở lại vị trí cũ (< 1 px) và không đổi số hạt', () => {
    const w1 = computeChamberWidthPx('gas_gas', 1);
    const w3 = computeChamberWidthPx('gas_gas', 3);
    const particles = createParticles('gas_gas', 1, 10 + w1);
    const initialCount = particles.length;
    const initialXs = particles.map((p) => p.x);
    const initialRightmost = Math.max(...initialXs);

    // Nén ×1 -> ×3
    rescaleParticlesForChamberWidth(particles, w1, w3);
    expect(particles).toHaveLength(initialCount);
    const compressedRightmost = Math.max(...particles.map((p) => p.x));
    expect(compressedRightmost).toBeLessThanOrEqual(10 + w3);
    expect(compressedRightmost).toBeLessThan(initialRightmost * 0.5);

    // Giãn ×3 -> ×1
    rescaleParticlesForChamberWidth(particles, w3, w1);
    expect(particles).toHaveLength(initialCount);
    const expandedRightmost = Math.max(...particles.map((p) => p.x));
    expect(Math.abs(expandedRightmost - initialRightmost)).toBeLessThan(1);
    particles.forEach((p, idx) => {
      expect(Math.abs(p.x - initialXs[idx])).toBeLessThan(1);
    });
  });

  it('6.1: Khi prefers-reduced-motion bật, buồng va chạm khởi đầu đứng yên và nút ghi "Chạy"; bấm "Chạy" mới đổi sang "Tạm dừng"; có nhãn tốc độ cạnh V = V₀', () => {
    const origMatchMedia = window.matchMedia;
    window.matchMedia = (q) => ({
      matches: q.includes('prefers-reduced-motion'),
      media: q,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
    });
    try {
      const { getByTestId } = render(
        React.createElement(KineticsCollisionLabPanel, { soundEnabled: false }),
      );
      const toggleBtn = getByTestId('kinetics-play-toggle');
      expect(toggleBtn.textContent.trim()).toBe('Chạy');
      fireEvent.click(toggleBtn);
      expect(toggleBtn.textContent.trim()).toBe('Tạm dừng');

      // Nhãn tốc độ nằm cạnh nhãn thể tích trong khối ghim phía trên
      const legend = getByTestId('kinetics-chamber-legend');
      expect(legend.textContent).toContain('V = V₀');
      expect(getByTestId('kinetics-sticky-rate-badge').textContent).toContain('Tốc độ:');
      expect(getByTestId('kinetics-sticky-rate-badge').textContent).toContain('1,0×');

      // Đồ thị Ea: "Sản phẩm" cách trục hoành y=228 đủ thoáng (y <= 216)
      const eaSvg = getByTestId('kinetics-ea-svg');
      const prodLabel = Array.from(eaSvg.querySelectorAll('text')).find((el) => el.textContent === 'Sản phẩm');
      expect(prodLabel).toBeTruthy();
      expect(Number(prodLabel.getAttribute('y'))).toBeLessThanOrEqual(216);
    } finally {
      window.matchMedia = origMatchMedia;
    }
  });

  it('6.2 & 6.4: Sơ đồ điều chế Cl2 ống vào cắm sâu (y >= 170), chữ Cl₂ khô không bị ống đè, hai khung điện phân dùng font Inter (không font-mono)', () => {
    const { getByTestId, container } = render(
      React.createElement(HalogenTheoryFourStep, { soundEnabled: false }),
    );
    const svg = getByTestId('ch7-cl2-prep-svg');
    const paths = Array.from(svg.querySelectorAll('path')).map((p) => p.getAttribute('d') || '');
    // Bản máy tính mặc định: ống vào bình 2 (x=234) và bình 3 (x=410) cắm sâu xuống y=174 (gần đáy y=184)
    expect(paths.some((d) => d.includes('234 174'))).toBe(true);
    expect(paths.some((d) => d.includes('410 174'))).toBe(true);
    // Chữ Cl₂ khô đặt ngoài ống dẫn (x=652, ống ở x=584)
    const cl2Text = Array.from(svg.querySelectorAll('text')).find((el) => el.textContent === 'Cl₂ khô');
    expect(cl2Text).toBeTruthy();
    expect(Number(cl2Text.getAttribute('x'))).toBeGreaterThanOrEqual(645);

    // Hai khung điện phân dd NaCl không dùng font-mono
    const electroSpans = Array.from(container.querySelectorAll('span')).filter((s) =>
      /2NaCl \+ 2H₂O|NaCl \+ NaClO/.test(s.textContent || ''),
    );
    expect(electroSpans.length).toBeGreaterThanOrEqual(2);
    electroSpans.forEach((s) => {
      expect(s.className).not.toContain('font-mono');
    });
  });

  it('6.3: Menu ở màn hình hẹp 390px dùng vị trí fixed cách hai mép 12px và cuộn dọc được bên trong', () => {
    const origInnerW = window.innerWidth;
    const origInnerH = window.innerHeight;
    Object.defineProperty(window, 'innerWidth', { value: 390, configurable: true });
    Object.defineProperty(window, 'innerHeight', { value: 844, configurable: true });
    try {
      const { getByTestId } = render(
        React.createElement(
          Menu,
          {
            label: 'Công cụ giáo viên',
            buttonTestId: 'test-menu-btn',
            menuTestId: 'test-menu-panel',
            panelClassName: 'w-72',
          },
          React.createElement('div', null, 'Hẹn giờ'),
        ),
      );
      fireEvent.click(getByTestId('test-menu-btn'));
      const panel = getByTestId('test-menu-panel');
      expect(panel.style.position).toBe('fixed');
      expect(panel.style.left).toBe('12px');
      expect(panel.style.right).toBe('12px');
      expect(panel.style.overflowY).toBe('auto');
    } finally {
      Object.defineProperty(window, 'innerWidth', { value: origInnerW, configurable: true });
      Object.defineProperty(window, 'innerHeight', { value: origInnerH, configurable: true });
    }
  });

  it('6.4: QuickGuideCard chuyển V_m, C_M, E_a, E_b sang chỉ số dưới; sơ đồ enthalpy của NO ghi "+180,6 kJ"', () => {
    const { container } = render(
      React.createElement(QuickGuideCard, {
        steps: ['Thể tích mol khí ở đkc là V_m = 24,79 L/mol; nồng độ C_M = n / V.'],
      }),
    );
    expect(container.textContent).not.toContain('V_m');
    expect(container.textContent).not.toContain('C_M');
    expect(container.querySelectorAll('sub').length).toBeGreaterThanOrEqual(2);
    cleanup();

    const entView = render(React.createElement(EnthalpyInteractivePanel, { soundEnabled: false }));
    fireEvent.click(entView.getByTestId('enthalpy-rxn-no_synth'));
    expect(entView.getByTestId('enthalpy-dynamic-svg').textContent).toContain('+180,6 kJ');
  });
});
