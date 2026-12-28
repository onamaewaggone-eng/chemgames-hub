// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, afterEach } from 'vitest';
import { render, fireEvent, cleanup } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import Period3RadiusSlider from '../components/shared/Period3RadiusSlider';
import { Ch1AtomicGuideAndStepsPanel } from '../components/shared/Grade10StagePanels';
import PhaseBreakDiagram from '../components/shared/PhaseBreakDiagram';
import BondComparisonPanel from '../components/games/BondComparisonPanel';
import BondPolaritySlider from '../components/shared/BondPolaritySlider';
import { WaterTetrahedralSvg, PentaneVsNeopentaneSvg } from '../components/games/IntermolecularTheorySvgs';
import IntermolecularArenaPanel from '../components/games/IntermolecularArenaPanel';
import { HinhIonSvg, XenPhuSvg } from '../components/shared/Grade10TheoryDiagrams';
import { VseprMoleculeSvgContent } from '../components/games/HybridSvgDiagrams';
import { ZoomableSvgFrame } from '../components/shared/ZoomableSvg';
import BondEnergyPanel from '../components/games/BondEnergyPanel';
import EnthalpySevenStepTheory from '../components/games/EnthalpySevenStepTheory';
import LabGame from '../components/games/LabGame';
import { DATA_GRADE_10 } from '../data/index';

afterEach(() => {
  cleanup();
});

describe('Phần 3 — Đồng bộ hình SVG theo từng trò lớp 10', () => {
  it('3.1 p3-bohr-svg: dòng "3 lớp e..." không chạm vòng ngoài & 2 nguyên tử so sánh dùng chung tỉ lệ', () => {
    const view = render(<Period3RadiusSlider defaultExpanded soundEnabled={false} />);
    fireEvent.click(view.getByTestId('p3-pill-Cl'));
    const svg = view.getByTestId('p3-bohr-svg');
    const html = svg.outerHTML;
    expect(html).toContain('3 lớp e (2, 8, 7)');
    // Vòng ngoài tối đa cy=94 + r3Max=80 = 174; chữ ở y=224 -> cách nhau >= 50px
    expect(html).toContain('y="224"');
    expect(html).toContain('Na · 190 pm');
    expect(html).toContain('Cl · 79 pm');
  });

  it('3.2 ch1-klechkovski-svg vẽ đầu mũi tên đè lên trên ngoài ô; phổ khối MS Cu dùng vạch mảnh giữ 69,15% và 30,85%', () => {
    const html = renderToStaticMarkup(<Ch1AtomicGuideAndStepsPanel soundEnabled={false} />);
    expect(html).toContain('data-testid="ch1-klechkovski-svg"');
    expect(html).toContain('data-klech-arrowhead="true"');
    expect(html).toContain('data-testid="ch1-ms-svg"');
    expect(html).toContain('69,15%');
    expect(html).toContain('30,85%');
    // Vạch phổ mảnh width="4" (không còn cột dày width="24")
    expect(html).toContain('width="4"');
    expect(html).not.toContain('width="24"');
  });

  it('3.3 Lewis: Na+ nhỏ hơn Cl-, Mg2+ tỉ lệ 72/140 với O2- và đặt nhãn ngoài vòng nhỏ, CO2 không bị che chữ', () => {
    const afterIonHtml = renderToStaticMarkup(<HinhIonSvg isAfter />);
    expect(afterIonHtml).toContain('Na⁺ (2, 8)');
    expect(afterIonHtml).toContain('Cl⁻ (2, 8, 8)');

    const mgoHtml = renderToStaticMarkup(<PhaseBreakDiagram formula="MgO" showSelector={false} />);
    expect(mgoHtml).toContain('data-ion-sym="Mg²⁺"');
    expect(mgoHtml).toContain('data-ion-r="13.3"');
    expect(mgoHtml).toContain('data-ion-sym="O²⁻"');
    expect(mgoHtml).toContain('data-ion-r="25.9"');
    // Tỉ lệ bán kính 13.3 / 25.9 = 0.5135 khớp 72 / 140 = 0.5143 (sai số < 0.5%)
    expect(Math.abs(13.3 / 25.9 - 72 / 140)).toBeLessThan(0.005);

    const co2Html = renderToStaticMarkup(<BondComparisonPanel subTab="types" />);
    expect(co2Html).toContain('2 lực kéo ngược chiều bằng nhau → triệt tiêu');
    expect(co2Html).toContain('y="100"');
    expect(co2Html).toContain('y="116"');

    const bpHtml = renderToStaticMarkup(<BondPolaritySlider defaultExpanded />);
    expect(bpHtml).toContain('data-testid="bp-cloud-svg"');
  });

  it('3.4 Hydrogen & t° sôi: mạng H2O góc 104,5° có 4 phân tử thật, arena-hx một màu HCl/HBr/HI + nổi HF, pentane ghi minh họa', () => {
    const waterHtml = renderToStaticMarkup(<WaterTetrahedralSvg />);
    expect(waterHtml).toContain('104,5°');
    expect(waterHtml).not.toContain('O(H₂O)');
    expect(waterHtml).not.toContain('H(H₂O)');

    const arena = render(<IntermolecularArenaPanel soundEnabled={false} />);
    const hfFill = arena.getByTestId('arena-hx-bar-HF').getAttribute('data-bar-fill');
    const hclFill = arena.getByTestId('arena-hx-bar-HCl').getAttribute('data-bar-fill');
    const hbrFill = arena.getByTestId('arena-hx-bar-HBr').getAttribute('data-bar-fill');
    const hiFill = arena.getByTestId('arena-hx-bar-HI').getAttribute('data-bar-fill');
    expect(hclFill).toBe('#8FA3BD');
    expect(hbrFill).toBe('#8FA3BD');
    expect(hiFill).toBe('#8FA3BD');
    expect(hfFill).toBe('#C93C1B');
    expect(hfFill).not.toBe(hclFill);

    const pentHtml = renderToStaticMarkup(<PentaneVsNeopentaneSvg />);
    expect(pentHtml).toContain('data-testid="svg-pentane-neopentane"');
    expect(pentHtml).toContain('minh họa');
  });

  it('3.5 Xen phủ clipPath, VSEPR H2O đúng 104,5°, nút Phóng to tách khỏi SVG, F–F đủ 3 cặp e riêng, đồ thị H2 trơn', () => {
    for (const kind of ['ss', 'sp', 'pp', 'pi']) {
      const html = renderToStaticMarkup(<XenPhuSvg kind={kind} />);
      expect(html).toContain('<clipPath');
      expect(html).toContain(`data-overlap-intersection="${kind}"`);
    }
    const piHtml = renderToStaticMarkup(<XenPhuSvg kind="pi" />);
    // Vùng giao π nằm ở cy=31 và cy=85 (trên & dưới trục y=58), không có ellipse giao ở cy=58
    expect(piHtml).toContain('cy="31"');
    expect(piHtml).toContain('cy="85"');

    // Đo góc thực tế H–O–H trong VseprMoleculeSvgContent('H2O')
    const vsepr = render(
      <svg viewBox="0 0 340 230">
        <VseprMoleculeSvgContent vseprKey="H2O" angle="104,5°" revealed />
      </svg>,
    );
    const leftBond = vsepr.container.querySelector('[data-vsepr-bond="left"]');
    const rightBond = vsepr.container.querySelector('[data-vsepr-bond="right"]');
    const ox = Number(leftBond.getAttribute('x1'));
    const oy = Number(leftBond.getAttribute('y1'));
    const v1 = [Number(leftBond.getAttribute('x2')) - ox, Number(leftBond.getAttribute('y2')) - oy];
    const v2 = [Number(rightBond.getAttribute('x2')) - ox, Number(rightBond.getAttribute('y2')) - oy];
    const cosA = (v1[0] * v2[0] + v1[1] * v2[1]) / (Math.hypot(...v1) * Math.hypot(...v2));
    const deg = (Math.acos(cosA) * 180) / Math.PI;
    expect(Math.abs(deg - 104.5)).toBeLessThan(0.15);

    // ZoomableSvgFrame: nút Phóng to không còn absolute đè lên SVG
    const zf = render(
      <ZoomableSvgFrame testId="vsepr-builder-svg">
        <circle cx="50" cy="50" r="10" />
      </ZoomableSvgFrame>,
    );
    const fsBtn = zf.getByTestId('vsepr-builder-svg-fullscreen-btn');
    expect(fsBtn.parentElement.className).not.toContain('absolute');

    // BondEnergyPanel: F–F đủ 3 cặp e riêng mỗi F (6 chấm/nguyên tử) & đồ thị H2 trơn giữ -432, 74 pm
    const eb = render(<BondEnergyPanel soundEnabled={false} />);
    const fLeftDots = eb.container.querySelectorAll('[data-lone-pairs-atom="F-left"] circle');
    const fRightDots = eb.container.querySelectorAll('[data-lone-pairs-atom="F-right"] circle');
    expect(fLeftDots.length).toBe(6);
    expect(fRightDots.length).toBe(6);
    const h2Svg = eb.getByTestId('h2-potential-curve-svg');
    expect(h2Svg.textContent).toContain('−432');
    expect(h2Svg.textContent).toContain('r₀ = 74 pm');
    const morsePath = h2Svg.querySelector('[data-morse-curve="true"]').getAttribute('d');
    expect(morsePath.split(' L ').length).toBeGreaterThanOrEqual(40);
  });

  it('3.6 Enthalpy thay emoji bằng SVG icon; Lab dùng nền chung #DDE6F0 & ống nghiệm có mặt cong/vệt sáng', () => {
    const ch5View = render(<EnthalpySevenStepTheory soundEnabled={false} />);
    const step1SvgHtml = ch5View.getByTestId('ch5-step1-svg').outerHTML;
    expect(step1SvgHtml).not.toContain('🔥');
    expect(step1SvgHtml).not.toContain('❄️');
    expect(step1SvgHtml).toContain('Tỏa nhiệt');
    expect(step1SvgHtml).toContain('Thu nhiệt');
    expect(step1SvgHtml).toContain('Môi trường nóng lên');

    const labItems = DATA_GRADE_10.filter((x) => x.gameId === 'lab');
    const labView = render(
      <LabGame
        items={labItems}
        gradeFilter="10"
        initialSectionTab="classic"
        soundEnabled={false}
        onScore={() => {}}
      />,
    );
    const tubesHtml = labView.getByTestId('lab-tubes-area').innerHTML;
    expect(tubesHtml).toContain('fill="#DDE6F0"');
    expect(tubesHtml).toContain('stroke-opacity="0.75"');
  });
});
