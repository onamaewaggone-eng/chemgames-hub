// @vitest-environment jsdom
import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { describe, it, expect, afterEach } from 'vitest';
import { render, fireEvent, cleanup } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';

import {
  PERIOD3_RADIUS_DATA,
  BOND_POLARITY_PRESETS,
  classifyDeltaChi,
  ALCOHOL_CHAIN_DATA,
} from '../data/interactiveSlidersData';
import Period3RadiusSlider from '../components/shared/Period3RadiusSlider';
import BondPolaritySlider from '../components/shared/BondPolaritySlider';
import AlcoholChainSlider from '../components/shared/AlcoholChainSlider';
import EnthalpyInteractivePanel from '../components/games/EnthalpyInteractivePanel';

const LATEX_RE = /\$(?!\{)[^$\n]+\$|\\frac|\\rightarrow|\\text\{/;
const HEX_COLOR_RE = /#[0-9A-Fa-f]{3,6}\b/;
const INDUCTIVE_RE = /\([+-][IC]\)|(?<![A-Za-z])[+-][IC]\b/;

afterEach(() => {
  cleanup();
});

describe('3 Thanh trượt tương tác (Ch. 2, Ch. 3, Mục 6) & Mini-fix Khung cam Ch. 5', () => {
  it('interactiveSlidersData.js thuần Hóa học: 0 HEX, 0 CSS, 0 LaTeX, 0 +I/-I/-C', () => {
    const raw = fs.readFileSync(
      path.resolve(process.cwd(), 'src/data/interactiveSlidersData.js'),
      'utf8',
    );
    expect(raw).not.toMatch(HEX_COLOR_RE);
    expect(raw).not.toMatch(LATEX_RE);
    expect(raw).not.toMatch(/className\s*=|bg-slate-|text-\[/);
    expect(raw).not.toMatch(INDUCTIVE_RE);
  });

  it('PERIOD3_RADIUS_DATA: đủ 7 nguyên tố Z = 11 → 17 (Na → Cl), r giảm đơn điệu và χ tăng đơn điệu', () => {
    expect(PERIOD3_RADIUS_DATA).toHaveLength(7);
    expect(PERIOD3_RADIUS_DATA.map((e) => e.z)).toEqual([11, 12, 13, 14, 15, 16, 17]);
    expect(PERIOD3_RADIUS_DATA.map((e) => e.symbol)).toEqual(['Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl']);

    for (let i = 1; i < PERIOD3_RADIUS_DATA.length; i += 1) {
      expect(PERIOD3_RADIUS_DATA[i].radiusPm).toBeLessThan(PERIOD3_RADIUS_DATA[i - 1].radiusPm);
      expect(PERIOD3_RADIUS_DATA[i].en).toBeGreaterThan(PERIOD3_RADIUS_DATA[i - 1].en);
    }
  });

  it('classifyDeltaChi: đúng 3 vùng (< 0,4 | 0,4–<1,7 | ≥ 1,7) và ngoại lệ HF (1,78) vẫn là polar', () => {
    expect(classifyDeltaChi(0.0).zone).toBe('nonpolar');
    expect(classifyDeltaChi(0.35).zone).toBe('nonpolar');
    expect(classifyDeltaChi(0.4).zone).toBe('polar');
    expect(classifyDeltaChi(0.96).zone).toBe('polar');
    expect(classifyDeltaChi(1.24).zone).toBe('polar');
    expect(classifyDeltaChi(1.69).zone).toBe('polar');
    expect(classifyDeltaChi(1.7).zone).toBe('ionic');
    expect(classifyDeltaChi(2.23).zone).toBe('ionic');
    expect(classifyDeltaChi(3.05).zone).toBe('ionic');

    // Ngoại lệ HF (1,78 ≥ 1,7) vẫn là CHT phân cực kèm cảnh báo
    const hf = classifyDeltaChi(1.78, { isHfException: true });
    expect(hf.zone).toBe('polar');
    expect(hf.isException).toBe(true);
    expect(hf.warning).toContain('1,78');
    expect(hf.warning).toContain('phi kim');

    // Đủ 7 mốc preset gồm Bẫy HF
    expect(BOND_POLARITY_PRESETS.some((p) => p.id === 'hf_trap' && p.isException)).toBe(true);
  });

  it('ALCOHOL_CHAIN_DATA: đủ 6 chất C₁ → C₆ (đúng C₄H₉OH), bpC tăng đơn điệu & solubilityScore giảm đơn điệu', () => {
    expect(ALCOHOL_CHAIN_DATA).toHaveLength(6);
    expect(ALCOHOL_CHAIN_DATA.map((a) => a.n)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(ALCOHOL_CHAIN_DATA.map((a) => a.formula)).toEqual([
      'CH₃OH',
      'C₂H₅OH',
      'C₃H₇OH',
      'C₄H₉OH',
      'C₅H₁₁OH',
      'C₆H₁₃OH',
    ]);
    expect(JSON.stringify(ALCOHOL_CHAIN_DATA)).not.toContain('C₄H₁₀OH');

    for (let i = 1; i < ALCOHOL_CHAIN_DATA.length; i += 1) {
      expect(ALCOHOL_CHAIN_DATA[i].bpC).toBeGreaterThan(ALCOHOL_CHAIN_DATA[i - 1].bpC);
      expect(ALCOHOL_CHAIN_DATA[i].solubilityScore).toBeLessThan(ALCOHOL_CHAIN_DATA[i - 1].solubilityScore);
    }
  });

  it('3 component thanh trượt mặc định thu gọn, mở tương tác mượt, 0 LaTeX, 0 +I/-I/-C và đúng quy ước màu #DC2626 / #2563EB', () => {
    // 1. Period3RadiusSlider
    const p3 = render(React.createElement(Period3RadiusSlider, { soundEnabled: false }));
    expect(p3.queryByTestId('period3-radius-slider-body')).toBeNull();
    fireEvent.click(p3.getByTestId('period3-radius-slider-toggle'));
    expect(p3.getByTestId('period3-radius-slider-body')).toBeTruthy();
    expect(p3.getByTestId('p3-radius-value').textContent).toContain('190 pm');
    fireEvent.click(p3.getByTestId('p3-pill-Cl'));
    expect(p3.getByTestId('p3-radius-value').textContent).toContain('79 pm');
    expect(p3.getByTestId('p3-en-value').textContent).toContain('3,16');
    cleanup();

    // 2. BondPolaritySlider (kiểm tra Bẫy HF & trạng thái Ion không dùng nét đỏ #DC2626)
    const bp = render(React.createElement(BondPolaritySlider, { soundEnabled: false }));
    expect(bp.queryByTestId('bond-polarity-slider-body')).toBeNull();
    fireEvent.click(bp.getByTestId('bond-polarity-slider-toggle'));
    fireEvent.click(bp.getByTestId('bp-preset-hf_trap'));
    expect(bp.getByTestId('bp-hf-warning')).toBeTruthy();
    expect(bp.getByTestId('bp-zone-badge').textContent).toContain('Ngoại lệ');

    fireEvent.click(bp.getByTestId('bp-preset-nacl'));
    expect(bp.queryByTestId('bp-hf-warning')).toBeNull();
    const ionicSvgEl = bp.getByTestId('bp-cloud-svg');
    const ionicSvgHtml = ionicSvgEl.outerHTML;
    expect(ionicSvgHtml).toContain('lực hút tĩnh điện ion');
    expect(ionicSvgHtml).not.toContain('#DC2626');
    // Anion [B]⁻ phải có đủ 8 chấm electron (4 cặp chuẩn octet)
    expect(ionicSvgEl.querySelectorAll('[data-octet-dot="true"]').length).toBe(8);
    cleanup();

    // 3. AlcoholChainSlider (kiểm tra nhãn Mở rộng & màu #DC2626 / #2563EB)
    const alc = render(React.createElement(AlcoholChainSlider, { soundEnabled: false }));
    expect(alc.queryByTestId('alcohol-chain-slider-body')).toBeNull();
    expect(alc.getByTestId('alcohol-chain-slider-toggle').textContent).toContain('Mở rộng (Hóa 10 → 11)');
    fireEvent.click(alc.getByTestId('alcohol-chain-slider-toggle'));
    fireEvent.click(alc.getByTestId('alc-pill-4'));
    expect(alc.getByTestId('alc-bp-value').textContent).toContain('118 °C');
    expect(alc.getByTestId('alc-note-box').textContent).toContain('C₄H₉OH');

    const alcSvgHtml = alc.getByTestId('alc-chain-svg').outerHTML;
    expect(alcSvgHtml).toContain('stroke="#DC2626"');
    expect(alcSvgHtml).toContain('stroke-width="4.5"');
    expect(alcSvgHtml).toContain('stroke="#2563EB"');
    expect(alcSvgHtml).toContain('stroke-width="2"');

    // Kiểm tra static HTML của cả 3 component ở trạng thái mở rộng: 0 LaTeX & 0 +I/-I/-C
    const combinedHtml =
      renderToStaticMarkup(React.createElement(Period3RadiusSlider, { defaultExpanded: true })) +
      renderToStaticMarkup(React.createElement(BondPolaritySlider, { defaultExpanded: true })) +
      renderToStaticMarkup(React.createElement(AlcoholChainSlider, { defaultExpanded: true }));
    expect(combinedHtml).not.toMatch(LATEX_RE);
    expect(combinedHtml).not.toMatch(INDUCTIVE_RE);
  });

  it('Mini-fix Ch. 5: EnthalpyInteractivePanel đặt cảnh báo khóa E_b của CaCO₃(s) ở pill HTML bên ngoài SVG', () => {
    const { getByTestId } = render(
      React.createElement(EnthalpyInteractivePanel, { soundEnabled: false, teacherMode: true }),
    );
    fireEvent.click(getByTestId('enthalpy-rxn-caco3_decomp'));

    const lockedPill = getByTestId('enthalpy-eb-locked-pill');
    expect(lockedPill.textContent).toContain('Khóa con đường E_b');
    expect(lockedPill.textContent).toContain('Δ_fH°₂₉₈');

    const svgEl = getByTestId('enthalpy-dynamic-svg');
    // Cảnh báo đã tách ra HTML pill bên ngoài <svg> (không nằm trong <rect> cố định bên trong SVG)
    expect(svgEl.contains(lockedPill)).toBe(false);
    expect(svgEl.textContent).not.toContain('Khóa con đường E_b');

    // Khi chuyển sang tab Con đường 2 (E_b) trên CaCO₃(s) → hiện dòng ghi chú mờ giữa 2 đường nét đứt
    fireEvent.click(getByTestId('enthalpy-path-eb'));
    expect(getByTestId('enthalpy-eb-locked-svg-note').textContent).toContain('Không áp dụng E_b (có chất rắn s)');
  });
});
