// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, afterEach } from 'vitest';
import { render, fireEvent, cleanup } from '@testing-library/react';
import fs from 'node:fs';
import path from 'node:path';
import {
  GAS_VOLUME_FAST_Y,
  GAS_VOLUME_SLOW_Y,
  HinhMucSvg,
  HinhDieuCheSvg,
  HinhDanDienSvg,
  HinhDuongCheoSvg,
} from '../components/shared/Grade10TheoryDiagrams';
import EnthalpySevenStepTheory from '../components/games/EnthalpySevenStepTheory';
import { CatalystActivationSvg, KineticsCurveSvg } from '../components/games/KineticsFourStepTheory';
import { OrbitalEnergyDiagramPanel } from '../components/games/OrbitalEnergyAndIonSim';
import GroupTrendsSlider from '../components/shared/GroupTrendsSlider';
import HalogenTheoryFourStep from '../components/games/HalogenTheoryFourStep';
import BondPolaritySlider from '../components/shared/BondPolaritySlider';

afterEach(() => cleanup());

describe('hinh 2.2 – Thay hình cũ bằng hình mẫu đợt 2 & sửa hình không mẫu sẵn', () => {
  it('3.1 Chương 5 Năng lượng: 6 bước dùng đủ HinhToaThu, HinhKyHieu, 2 HinhDauH cạnh nhau, HinhMoc0, HinhTaoThanh (VD1/VD2) và HinhLienKet', () => {
    const view = render(<EnthalpySevenStepTheory onStartPractice={() => {}} soundEnabled={false} />);
    expect(view.getByTestId('ch5-step1-svg').textContent).toContain('Môi trường nóng lên');

    fireEvent.click(view.getByTestId('ch5-step-btn-2'));
    expect(view.getByTestId('ch5-step2-svg').textContent).toContain('nhiệt độ 298 K');

    fireEvent.click(view.getByTestId('ch5-step-btn-3'));
    expect(view.getByTestId('ch5-step3-exo-svg')).toBeTruthy();
    expect(view.getByTestId('ch5-step3-endo-svg')).toBeTruthy();

    fireEvent.click(view.getByTestId('ch5-step-btn-4'));
    expect(view.getByTestId('ch5-step4-svg').textContent).toContain('Đơn chất bền');

    fireEvent.click(view.getByTestId('ch5-step-btn-5'));
    expect(view.getByTestId('ch5-step5-svg').textContent).toContain('SAU trừ TRƯỚC');
    expect(view.getByTestId('ch5-step5-svg').textContent).toContain('−144,2');
    fireEvent.click(view.getByTestId('ch5-step5-ex-ch4'));
    expect(view.getByTestId('ch5-step5-svg').textContent).toMatch(/−802,5|−890,5/);

    fireEvent.click(view.getByTestId('ch5-step-btn-6'));
    expect(view.getByTestId('ch5-step6-svg').textContent).toContain('679 − 864 = −185 kJ');
  });

  it('3.2 Chương 6 Tốc độ: đường phản ứng chậm trong đồ thị thể tích khí có độ dốc giảm dần và cùng Vmax với đường nhanh', () => {
    // Trong hệ tọa độ SVG (y giảm khi thể tích V tăng), tốc độ tức thời dV/dt tỉ lệ với -(y(x+dx) - y(x))
    const xs = [34, 70, 110, 150, 190, 230, 270, 310];
    const slowSlopes = [];
    const fastSlopes = [];
    for (let i = 0; i < xs.length - 1; i += 1) {
      const dx = xs[i + 1] - xs[i];
      slowSlopes.push(-(GAS_VOLUME_SLOW_Y(xs[i + 1]) - GAS_VOLUME_SLOW_Y(xs[i])) / dx);
      fastSlopes.push(-(GAS_VOLUME_FAST_Y(xs[i + 1]) - GAS_VOLUME_FAST_Y(xs[i])) / dx);
    }
    // Mọi đoạn đều tăng (dV/dt > 0) và độ dốc giảm dần nghiêm ngặt (lõm xuống, không cong ngược hay gãy khúc)
    for (let i = 0; i < slowSlopes.length; i += 1) {
      expect(slowSlopes[i]).toBeGreaterThan(0);
      expect(fastSlopes[i]).toBeGreaterThan(0);
      if (i > 0) {
        expect(slowSlopes[i]).toBeLessThan(slowSlopes[i - 1]);
        expect(fastSlopes[i]).toBeLessThan(fastSlopes[i - 1]);
      }
    }
    // Cùng tiệm cận Vmax (y = 58)
    expect(GAS_VOLUME_FAST_Y(1000)).toBeCloseTo(58, 3);
    expect(GAS_VOLUME_SLOW_Y(1000)).toBeCloseTo(58, 3);

    const view = render(
      <>
        <CatalystActivationSvg />
        <KineticsCurveSvg soundEnabled={false} />
      </>,
    );
    expect(view.getByTestId('ch6-step3-ea-svg').textContent).toContain('Không xúc tác');
    expect(view.getByTestId('ch6-conc-time-svg').textContent).toContain('Phản ứng dừng');
    expect(view.getByTestId('ch6-gas-volume-svg').textContent).toContain('bằng nhau');
  });

  it('3.3, 3.4, 3.5 & 4.1: Đường chéo Klechkowski, HinhMuc có 4p, HinhDieuChe ống ngập sâu, HinhPhanCuc, HinhDanDien và H–Te nét liền', () => {
    const mucView = render(<HinhMucSvg showNPlusL={true} />);
    expect(mucView.getByTestId('hinh-muc-svg').textContent).toContain('4p');
    expect(mucView.getByTestId('hinh-muc-svg').textContent).toContain('n+l=5');

    const klechView = render(<OrbitalEnergyDiagramPanel boxes={{}} />);
    fireEvent.click(klechView.getByTestId('orbital-diagram-tab-klechkowski'));
    expect(klechView.getByTestId('orbital-klechkowski-svg').textContent).toContain('Đi theo từng mũi tên');

    const labView = render(<HalogenTheoryFourStep soundEnabled={false} />);
    expect(labView.getByTestId('ch7-cl2-prep-svg').querySelector('[data-phim="cl2"]')).toBeTruthy();
    expect(labView.getByTestId('ch7-cl2-prep-section').textContent).toContain('dung dịch NaCl bão hòa');
    expect(labView.getByTestId('ch7-cl2-prep-section').textContent).toContain('H₂SO₄ đặc');

    const bpView = render(<BondPolaritySlider defaultExpanded={true} />);
    expect(bpView.getByTestId('bp-cloud-svg').textContent).toContain('Cặp electron lệch về phía Cl');

    const gtView = render(<GroupTrendsSlider soundEnabled={false} />);
    fireEvent.click(gtView.getByTestId('gt-group-VIA'));
    fireEvent.click(gtView.getByTestId('gt-item-Te'));
    const gtSvg = gtView.getByTestId('gt-svg');
    // Liên kết cộng hóa trị H–Te không còn dùng nét đứt 6 4
    expect(gtSvg.innerHTML).not.toContain('stroke-dasharray="6 4"');
    // Nhãn E_b ngoài SVG hiển thị bằng <sub> thay vì chữ thô E_b
    expect(gtView.container.textContent).not.toContain('E_b');

    const danView = render(<HinhDanDienSvg />);
    expect(danView.getByTestId('hinh-dan-dien-svg').textContent).toContain('đèn sáng');
  });

  it('4.6 Không còn mã màu #RRGGBB hiển thị trong văn bản câu hỏi và dữ liệu trò chơi', () => {
    const dataDir = path.resolve(process.cwd(), 'src/data');
    const files = fs.readdirSync(dataDir).filter((f) => f.endsWith('.js'));
    const offenders = [];
    for (const file of files) {
      const src = fs.readFileSync(path.join(dataDir, file), 'utf8');
      const m = src.match(/\(\s*#[0-9A-Fa-f]{6}\s*\)/g);
      if (m) offenders.push(`${file}: ${m.join(', ')}`);
    }
    expect(offenders).toEqual([]);
  });
});
