// @vitest-environment jsdom
import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { describe, it, expect, afterEach } from 'vitest';
import { render, fireEvent, cleanup } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';

import { ALL_DATA } from '../data';
import {
  simulateHalogenTubeExperiment,
  evaluateHalogenQuickPrediction,
  NAX_H2SO4_TUBES,
  getActiveSulfurStates,
  HX_BOND_ACID_SERIES,
  HX_CLASSIC_TRAPS,
} from '../data/hk2Ch7HalogenData';
import LabGame from '../components/games/LabGame';
import HalogenInteractiveLabPanel from '../components/games/HalogenInteractiveLabPanel';

const LATEX_RE = /\$(?!\{)[^$\n]+\$|\\frac|\\rightarrow|\\text\{/;
const HEX_COLOR_RE = /#[0-9A-Fa-f]{3,6}\b/;

afterEach(() => {
  cleanup();
});

describe('Hóa 10 KNTT — Chương 7: Mô phỏng & Bẫy Nhóm Halogen (3 Trạm)', () => {
  it('hk2Ch7HalogenData.js thuần Hóa học: 0 HEX, 0 CSS, 0 LaTeX và số oxi hóa dấu trước số sau', () => {
    const raw = fs.readFileSync(
      path.resolve(process.cwd(), 'src/data/hk2Ch7HalogenData.js'),
      'utf8',
    );
    expect(raw).not.toMatch(HEX_COLOR_RE);
    expect(raw).not.toMatch(LATEX_RE);
    expect(raw).not.toMatch(/className\s*=|bg-slate-|text-\[/);
  });

  it('LabGame.jsx render sub-tab Mô phỏng & Bẫy Halogen (Ch. 7) và giữ nguyên đủ 12 bài Lab Lớp 10 cũ', () => {
    const lab10Items = ALL_DATA.filter((it) => it.gameId === 'lab' && it.grade === 10);
    expect(lab10Items).toHaveLength(12);
    for (let i = 1; i <= 12; i++) {
      expect(lab10Items.some((it) => it.id === `lab_10_${i}`), `Thiếu lab_10_${i}`).toBe(true);
    }

    const { getByTestId, queryByTestId } = render(
      React.createElement(LabGame, {
        items: lab10Items,
        onScore: () => {},
        soundEnabled: false,
        teacherMode: true,
        isTeacher: true,
        globalStreak: 0,
        gradeFilter: '10',
      }),
    );

    // Mặc định vẫn là tab ống nghiệm nhận biết cũ
    expect(getByTestId('lab-tab-classic')).toBeTruthy();
    expect(getByTestId('lab-tab-halogen-ch7')).toBeTruthy();
    expect(queryByTestId('halogen-interactive-lab-panel')).toBeNull();

    // Bấm sang sub-tab Ch. 7 và chuyển qua cả 3 Trạm
    fireEvent.click(getByTestId('lab-tab-halogen-ch7'));
    expect(getByTestId('halogen-interactive-lab-panel')).toBeTruthy();
    expect(getByTestId('ch7-station1-area')).toBeTruthy();

    fireEvent.click(getByTestId('ch7-station-2'));
    expect(getByTestId('ch7-station2-area')).toBeTruthy();
    expect(getByTestId('ch7-sulfur-ladder')).toBeTruthy();

    fireEvent.click(getByTestId('ch7-station-3'));
    expect(getByTestId('ch7-station3-area')).toBeTruthy();
    expect(getByTestId('ch7-st3-micro-svg')).toBeTruthy();

    // Kiểm tra nút gạt thả vào nước (Phân li H⁺)
    fireEvent.click(getByTestId('ch7-st3-water-toggle'));
    expect(getByTestId('ch7-st3-micro-svg').textContent).toContain('Phân li 100%');

    // Kiểm tra 0 LaTeX trong HTML render
    const html = renderToStaticMarkup(
      React.createElement(HalogenInteractiveLabPanel, { soundEnabled: false }),
    );
    expect(html).not.toMatch(LATEX_RE);
  });

  it('Trạm 1: đúng bẫy F₂ + H₂O, Br₂ + NaCl không PƯ, AgF tan vs AgCl/AgBr/AgI, Hexane & Hồ tinh bột với I₂', () => {
    // 1. Bẫy F₂ + NaCl (aq): phản ứng với nước giải phóng O₂↑, không đẩy Cl₂
    const f2Trap = simulateHalogenTubeExperiment({ reagent: 'F₂', salt: 'NaCl', withHexane: true });
    expect(f2Trap.trapType).toBe('f2_water_trap');
    expect(f2Trap.displacedHalogen).toBeNull();
    expect(f2Trap.hasGas).toBe(true);
    expect(f2Trap.equation).toContain('2F₂ + 2H₂O → 4HF + O₂↑');
    expect(evaluateHalogenQuickPrediction(f2Trap, 'displace').ok).toBe(false);
    expect(evaluateHalogenQuickPrediction(f2Trap, 'no_displace').ok).toBe(true);

    // 2. Bẫy không phản ứng: Br₂ + NaCl và I₂ + NaBr
    const brNoReact = simulateHalogenTubeExperiment({ reagent: 'Br₂', salt: 'NaCl' });
    expect(brNoReact.reacted).toBe(false);
    expect(brNoReact.trapType).toBe('weaker_oxidizer_trap');

    const iNoReact = simulateHalogenTubeExperiment({ reagent: 'I₂', salt: 'NaBr' });
    expect(iNoReact.reacted).toBe(false);
    expect(iNoReact.trapType).toBe('weaker_oxidizer_trap');

    // 3. Đẩy I₂: Cl₂ + NaI kèm Hexane (tím) & Hồ tinh bột (xanh tím)
    const clNaI = simulateHalogenTubeExperiment({
      reagent: 'Cl₂',
      salt: 'NaI',
      withHexane: true,
      withStarch: true,
    });
    expect(clNaI.reacted).toBe(true);
    expect(clNaI.displacedHalogen).toBe('I₂');
    expect(clNaI.hexaneLayerKey).toBe('i2_violet');
    expect(clNaI.starchBlue).toBe(true);

    // 4. AgNO₃ nhận biết 4 ion X⁻ + Chiếu ánh sáng
    const agF = simulateHalogenTubeExperiment({ reagent: 'AgNO₃', salt: 'NaF', withSunlight: true });
    expect(agF.hasPrecipitate).toBe(false);
    expect(agF.trapType).toBe('agf_soluble_trap');
    expect(agF.sunlightDarkened).toBe(false);

    const agCl = simulateHalogenTubeExperiment({ reagent: 'AgNO₃', salt: 'NaCl' });
    expect(agCl.hasPrecipitate).toBe(true);
    expect(agCl.precipitateFormula).toBe('AgCl');
    expect(agCl.precipitateKey).toBe('agcl_white');

    const agBrSun = simulateHalogenTubeExperiment({ reagent: 'AgNO₃', salt: 'NaBr', withSunlight: true });
    expect(agBrSun.precipitateFormula).toBe('AgBr');
    expect(agBrSun.sunlightDarkened).toBe(true);
    expect(agBrSun.precipitateKey).toBe('dark_ag');

    const agI = simulateHalogenTubeExperiment({ reagent: 'AgNO₃', salt: 'NaI' });
    expect(agI.precipitateFormula).toBe('AgI');
    expect(agI.precipitateKey).toBe('agi_deep_yellow');
  });

  it('Trạm 2: 4 ống NaX (rắn) + H₂SO₄ đặc khớp đúng bậc oxi hóa Sulfur (+6, +4, 0, -2)', () => {
    expect(NAX_H2SO4_TUBES.map((t) => t.id)).toEqual(['naf', 'nacl', 'nabr', 'nai']);

    const byId = Object.fromEntries(NAX_H2SO4_TUBES.map((t) => [t.id, t]));
    expect(byId.naf.sulfurOxStates).toEqual(['+6']);
    expect(byId.naf.canPreparePureHX).toBe(true);
    expect(byId.nacl.sulfurOxStates).toEqual(['+6']);
    expect(byId.nacl.canPreparePureHX).toBe(true);
    expect(byId.nabr.sulfurOxStates).toEqual(['+4']);
    expect(byId.nabr.canPreparePureHX).toBe(false);
    expect(byId.nai.sulfurOxStates).toEqual(['0', '-2']);
    expect(byId.nai.canPreparePureHX).toBe(false);

    expect(getActiveSulfurStates(['nacl', 'nabr', 'nai'])).toEqual(['+6', '+4', '0', '-2']);
  });

  it('Trạm 3: đúng dãy HF < HCl < HBr < HI, thông số d(H–X) & E_b(H–X) ngược chiều và bẫy SiO₂ + oxoacid', () => {
    expect(HX_BOND_ACID_SERIES.map((m) => m.formula)).toEqual(['HF', 'HCl', 'HBr', 'HI']);
    expect(HX_BOND_ACID_SERIES.map((m) => m.bondLengthPm)).toEqual([92, 127, 141, 161]);
    expect(HX_BOND_ACID_SERIES.map((m) => m.bondEnergyKj)).toEqual([565, 431, 366, 297]);
    expect(HX_BOND_ACID_SERIES.map((m) => m.acidRank)).toEqual([1, 2, 3, 4]);

    const glassTrap = HX_CLASSIC_TRAPS.find((t) => t.id === 'hf_glass_etch');
    const oxoTrap = HX_CLASSIC_TRAPS.find((t) => t.id === 'oxoacid_reverse');
    expect(glassTrap.equation).toContain('SiO₂ + 4HF → SiF₄↑ + 2H₂O');
    expect(oxoTrap.equation).toContain('HClO₄ > HBrO₄ > HIO₄');
  });
});
