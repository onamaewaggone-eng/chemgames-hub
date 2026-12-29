// @vitest-environment jsdom
import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { describe, it, expect, afterEach } from 'vitest';
import { render, fireEvent, cleanup } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';

import {
  PERIOD3_COMPOUNDS_DATA,
  GROUP_TRENDS_DATA,
  PERIODIC_DRILL_BANK,
  calcOxideOxyPercent,
  calcHydrideHPercent,
} from '../data/interactiveSlidersData';
import Period3RadiusSlider from '../components/shared/Period3RadiusSlider';
import Period3CompoundsPanel from '../components/shared/Period3CompoundsPanel';
import GroupTrendsSlider from '../components/shared/GroupTrendsSlider';
import PeriodicQuickDrills from '../components/shared/PeriodicQuickDrills';

const LATEX_RE = /\$(?!\{)[^$\n]+\$|\\frac|\\rightarrow|\\text\{/;
const HEX_COLOR_RE = /#[0-9A-Fa-f]{3,6}\b/;
const INDUCTIVE_RE = /\([+-][IC]\)|(?<![A-Za-z])[+-][IC]\b/;

afterEach(() => {
  cleanup();
});

describe('Hub Thanh trượt Chu kì 3 (6 Sub-tab) – Oxide, Hydroxide E–O–H, HC khí, Nhóm A & Luyện bẫy', () => {
  it('PERIOD3_COMPOUNDS_DATA: đủ 7 nguyên tố Na → Cl, đúng valenceO (I → VII), cleavageType & quy tắc tổng hóa trị = 8', () => {
    expect(PERIOD3_COMPOUNDS_DATA).toHaveLength(7);
    expect(PERIOD3_COMPOUNDS_DATA.map((e) => e.symbol)).toEqual(['Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl']);
    expect(PERIOD3_COMPOUNDS_DATA.map((e) => e.valenceORoman)).toEqual(['I', 'II', 'III', 'IV', 'V', 'VI', 'VII']);
    expect(PERIOD3_COMPOUNDS_DATA.map((e) => e.oxideFormula)).toEqual([
      'Na₂O',
      'MgO',
      'Al₂O₃',
      'SiO₂',
      'P₂O₅',
      'SO₃',
      'Cl₂O₇',
    ]);

    // cleavageType: E-O (Na, Mg), both (Al), O-H (Si, P, S, Cl)
    expect(PERIOD3_COMPOUNDS_DATA.map((e) => e.cleavageType)).toEqual([
      'E-O',
      'E-O',
      'both',
      'O-H',
      'O-H',
      'O-H',
      'O-H',
    ]);

    // hasGaseousHydride: false cho Na, Mg, Al; true cho Si, P, S, Cl với valenceO + valenceH = 8
    const metals = PERIOD3_COMPOUNDS_DATA.slice(0, 3);
    const nonmetals = PERIOD3_COMPOUNDS_DATA.slice(3);
    metals.forEach((m) => {
      expect(m.hasGaseousHydride).toBe(false);
      expect(m.hydrideFormula).toBeNull();
    });
    nonmetals.forEach((nm) => {
      expect(nm.hasGaseousHydride).toBe(true);
      expect(nm.valenceO + nm.valenceH).toBe(8);
    });
    expect(nonmetals.map((nm) => nm.hydrideFormula)).toEqual(['SiH₄', 'PH₃', 'H₂S', 'HCl']);
  });

  it('GROUP_TRENDS_DATA: đủ 4 nhóm IA, IIA, VIIA, VIA; VIIA đánh dấu bẫy HF và E_b(H–X) giảm đơn điệu', () => {
    expect(Object.keys(GROUP_TRENDS_DATA)).toEqual(['IA', 'IIA', 'VIIA', 'VIA']);
    const viia = GROUP_TRENDS_DATA.VIIA.items;
    expect(viia.map((x) => x.formula)).toEqual(['HF', 'HCl', 'HBr', 'HI']);
    expect(viia[0].isTrap).toBe(true);
    expect(viia[0].strengthLabel).toContain('Acid yếu');

    for (let i = 1; i < viia.length; i += 1) {
      expect(viia[i].bondEnergyKj).toBeLessThan(viia[i - 1].bondEnergyKj);
      expect(viia[i].bondLengthPm).toBeGreaterThan(viia[i - 1].bondLengthPm);
    }

    // IIA có Be(OH)₂ là điểm lưỡng tính chuyển tiếp
    expect(GROUP_TRENDS_DATA.IIA.items[0].formula).toBe('Be(OH)₂');
    expect(GROUP_TRENDS_DATA.IIA.items[0].isTrap).toBe(true);
  });

  it('calcOxideOxyPercent & calcHydrideHPercent: khớp chính xác toán học (< 0,1%) cho các câu hỏi Dạng C', () => {
    // S trong H₂S: 2 / 34 = 5,88%
    expect(Math.abs(calcHydrideHPercent(32, 2) - 5.88)).toBeLessThan(0.1);
    // P trong P₂O₅: 80 / 142 = 56,34%
    expect(Math.abs(calcOxideOxyPercent(31, 5) - 56.34)).toBeLessThan(0.1);
    // Si trong SiH₄: 4 / 32 = 12,50%
    expect(Math.abs(calcHydrideHPercent(28, 4) - 12.5)).toBeLessThan(0.1);
    // C trong CO₂: 32 / 44 = 72,73%
    expect(Math.abs(calcOxideOxyPercent(12, 4) - 72.73)).toBeLessThan(0.1);

    // Khớp trực tiếp với calcMeta của toàn bộ 4 câu Dạng C trong PERIODIC_DRILL_BANK
    const typeC = PERIODIC_DRILL_BANK.filter((q) => q.category === 'percent_calc');
    expect(typeC).toHaveLength(4);
    typeC.forEach((q) => {
      const computed =
        q.calcMeta.kind === 'oxide'
          ? calcOxideOxyPercent(q.calcMeta.atomicMassR, q.calcMeta.valence)
          : calcHydrideHPercent(q.calcMeta.atomicMassR, q.calcMeta.valence);
      expect(Math.abs(computed - q.calcMeta.expectedPercent)).toBeLessThan(0.1);
    });
  });

  it('PERIODIC_DRILL_BANK: đủ 16 câu chia đều 4 dạng, 0% LaTeX, 0% HEX/CSS trong data thuần và 0% +I/-I/-C toàn bộ file mới', () => {
    expect(PERIODIC_DRILL_BANK).toHaveLength(16);
    const uniqueIds = new Set(PERIODIC_DRILL_BANK.map((q) => q.id));
    expect(uniqueIds.size).toBe(16);

    for (const cat of ['cleavage', 'formula_pair', 'percent_calc', 'trap_buster']) {
      const list = PERIODIC_DRILL_BANK.filter((q) => q.category === cat);
      expect(list).toHaveLength(4);
      list.forEach((q) => {
        expect(q.question.trim().length).toBeGreaterThan(10);
        expect(q.options.some((o) => o.id === q.answerId)).toBe(true);
        expect(q.explanation.trim().length).toBeGreaterThan(10);
      });
    }

    const dataRaw = fs.readFileSync(
      path.resolve(process.cwd(), 'src/data/interactiveSlidersData.js'),
      'utf8',
    );
    expect(dataRaw).not.toMatch(HEX_COLOR_RE);
    expect(dataRaw).not.toMatch(/className\s*=|bg-slate-|text-\[/);
    expect(dataRaw).not.toMatch(LATEX_RE);
    expect(dataRaw).not.toMatch(INDUCTIVE_RE);

    // Quét 0% LaTeX & 0% +I/-I/-C trên toàn bộ 3 component mới
    const renderedAll =
      renderToStaticMarkup(React.createElement(Period3CompoundsPanel, { mode: 'oxide', selectedZ: 13 })) +
      renderToStaticMarkup(React.createElement(Period3CompoundsPanel, { mode: 'hydroxide', selectedZ: 17 })) +
      renderToStaticMarkup(React.createElement(Period3CompoundsPanel, { mode: 'hydride', selectedZ: 16 })) +
      renderToStaticMarkup(React.createElement(GroupTrendsSlider, {})) +
      renderToStaticMarkup(React.createElement(PeriodicQuickDrills, {}));
    expect(renderedAll).not.toMatch(LATEX_RE);
    expect(renderedAll).not.toMatch(INDUCTIVE_RE);
  });

  it('Tương tác UI thật: chuyển đủ 6 sub-tab Hub, kiểm tra Tab 3 cơ bản + mở rộng E–O–H (O=)₃Cl–OH và trả lời Tab 6', () => {
    const { getByTestId, queryByTestId } = render(
      React.createElement(Period3RadiusSlider, { soundEnabled: false, defaultExpanded: true }),
    );

    // Tab 1 (mặc định): Bán kính & χ
    expect(getByTestId('p3-tab-radius-panel')).toBeTruthy();

    // Tab 2: Oxide cao nhất (tối giản chuẩn cơ bản: 0 Δχ, 0 ✂)
    fireEvent.click(getByTestId('p3-hub-tab-oxide'));
    const oxidePanel = getByTestId('p3-tab-oxide-panel');
    expect(oxidePanel).toBeTruthy();
    expect(oxidePanel.textContent).not.toContain('Δχ');
    expect(oxidePanel.textContent).not.toContain('Cắt ');
    fireEvent.click(getByTestId('p3c-pill-Al'));
    expect(getByTestId('p3-oxide-formula').textContent).toBe('Al₂O₃');

    // Tab 3: Hydroxide cao nhất — mặc định hiển thị mặt tiền KNTT cơ bản (quang phổ + phản ứng + nút mở rộng E–O–H đang đóng)
    fireEvent.click(getByTestId('p3-hub-tab-hydroxide'));
    expect(getByTestId('p3-tab-hydroxide-panel')).toBeTruthy();
    expect(getByTestId('p3-hydroxide-formula').textContent).toBe('Al(OH)₃');
    expect(getByTestId('p3-hydroxide-spectrum')).toBeTruthy();
    expect(getByTestId('p3-hydroxide-reaction')).toBeTruthy();
    expect(getByTestId('p3-hydroxide-kntt-summary').textContent).toContain('Từ trái sang phải (Na → Cl)');
    expect(queryByTestId('p3-eoh-svg')).toBeNull();

    // Bấm mở hộp Mở rộng (Khá/Giỏi): hiện sơ đồ E–O–H (Al có cả 2 vạch cắt)
    fireEvent.click(getByTestId('p3-eoh-advanced-toggle'));
    expect(getByTestId('p3-eoh-svg')).toBeTruthy();
    expect(getByTestId('p3-cut-eo')).toBeTruthy();
    expect(getByTestId('p3-cut-oh')).toBeTruthy();

    // Chuyển sang Cl trong phần mở rộng: hiện (O=)₃Cl–OH và Nhóm Cl(=O)₃ (không vẽ mũi tên sai O → Cl trần)
    fireEvent.click(getByTestId('p3c-pill-Cl'));
    expect(getByTestId('p3-oxo-structural-badge').textContent).toContain('(O=)₃Cl–OH');
    expect(getByTestId('p3-eoh-svg').textContent).toContain('Nhóm Cl(=O)₃');

    // Tab 4: HC khí với H — chuyển về Al hiện hộp khóa; chuyển sang S hiện H₂S
    fireEvent.click(getByTestId('p3-hub-tab-hydride'));
    fireEvent.click(getByTestId('p3c-pill-Al'));
    expect(getByTestId('p3-no-hydride-box')).toBeTruthy();
    fireEvent.click(getByTestId('p3c-pill-S'));
    expect(getByTestId('p3-hydride-formula').textContent).toContain('H₂S');
    expect(getByTestId('p3-hydride-sum-rule').textContent).toContain('= 8');

    // Tab 5: Nhóm A (IA/IIA/VIIA/VIA)
    fireEvent.click(getByTestId('p3-hub-tab-groups'));
    expect(getByTestId('p3-tab-groups-panel')).toBeTruthy();
    fireEvent.click(getByTestId('gt-group-IIA'));
    expect(getByTestId('gt-item-Be').textContent).toContain('Be(OH)₂');

    // Tab 6: Luyện bẫy nhanh (16 câu) — kiểm tra nhãn thân thiện Dạng A & trả lời Al(OH)₃ + HF vs HCl
    fireEvent.click(getByTestId('p3-hub-tab-drills'));
    expect(getByTestId('p3-tab-drills-panel')).toBeTruthy();
    expect(getByTestId('pdr-cat-cleavage').textContent).toContain('Phân loại Base / Lưỡng tính / Acid');

    fireEvent.click(getByTestId('pdr-jump-pdr_a2'));
    expect(getByTestId('pdr-opt-both').textContent).toContain('Lưỡng tính (Cả 2)');
    fireEvent.click(getByTestId('pdr-opt-both'));
    expect(getByTestId('pdr-feedback').textContent).toContain('Chính xác');
    expect(getByTestId('pdr-feedback').textContent).toContain('Al(OH)₃');

    fireEvent.click(getByTestId('pdr-cat-trap_buster'));
    expect(getByTestId('pdr-card-pdr_d1')).toBeTruthy();
    fireEvent.click(getByTestId('pdr-opt-b'));
    expect(getByTestId('pdr-feedback').textContent).toContain('Chính xác');
    expect(getByTestId('pdr-score-badge').textContent).toContain('Đúng 2 / 16');
  });
});
