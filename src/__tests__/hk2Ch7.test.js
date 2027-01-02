// @vitest-environment jsdom
import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, fireEvent, cleanup } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';

import { ALL_DATA } from '../data';
import { FEATURES } from '../config/features';
import {
  simulateHalogenTubeExperiment,
  evaluateHalogenQuickPrediction,
  NAX_H2SO4_TUBES,
  getActiveSulfurStates,
  HX_BOND_ACID_SERIES,
  HX_CLASSIC_TRAPS,
} from '../data/hk2Ch7HalogenData';
import { DATA_HALOGEN_PRACTICE } from '../data/halogenPracticeData';
import LabGame from '../components/games/LabGame';
import HalogenInteractiveLabPanel from '../components/games/HalogenInteractiveLabPanel';

const LATEX_RE = /\$(?!\{)[^$\n]+\$|\\frac|\\rightarrow|\\text\{/;
const HEX_COLOR_RE = /#[0-9A-Fa-f]{3,6}\b/;

afterEach(() => {
  cleanup();
});

describe('Hóa 10 KNTT – Chương 7: Mô phỏng & Bẫy Nhóm Halogen (3 Trạm)', () => {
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
    expect(HX_BOND_ACID_SERIES.map((m) => m.bondEnergyKj)).toEqual([565, 432, 366, 297]);
    expect(HX_BOND_ACID_SERIES.map((m) => m.acidRank)).toEqual([1, 2, 3, 4]);

    const glassTrap = HX_CLASSIC_TRAPS.find((t) => t.id === 'hf_glass_etch');
    const oxoTrap = HX_CLASSIC_TRAPS.find((t) => t.id === 'oxoacid_reverse');
    expect(glassTrap.equation).toContain('SiO₂ + 4HF → SiF₄↑ + 2H₂O');
    expect(oxoTrap.equation).toContain('HClO₄ > HBrO₄ > HIO₄');
  });

  it('Ngân hàng Bài tập Ch. 7 (halogenPracticeData.js): đủ 53 câu duy nhất (28 TN + 10 Đ/S + 15 TLN), 0 LaTeX, đủ gợi ý & giải thích', () => {
    expect(DATA_HALOGEN_PRACTICE).toHaveLength(53);

    const ids = DATA_HALOGEN_PRACTICE.map((q) => q.id);
    expect(new Set(ids).size).toBe(53);

    const prompts = DATA_HALOGEN_PRACTICE.map((q) => q.question.trim().toLowerCase());
    expect(new Set(prompts).size).toBe(53);

    const lab10Prompts = new Set(
      ALL_DATA.filter((it) => it.gameId === 'lab' && it.grade === 10).map((it) => (it.prompt || '').trim().toLowerCase()),
    );
    for (const q of DATA_HALOGEN_PRACTICE) {
      expect(lab10Prompts.has(q.question.trim().toLowerCase())).toBe(false);
      expect(Array.isArray(q.stepByStepHint) && q.stepByStepHint.length >= 2, `Thiếu hint ở ${q.id}`).toBe(true);
      expect(Boolean(q.coreExplanation && q.coreExplanation.length > 15), `Thiếu giải thích ở ${q.id}`).toBe(true);
      if (q.mode === 'choice') {
        expect(q.options).toHaveLength(4);
        expect(q.ans).toBeGreaterThanOrEqual(0);
        expect(q.ans).toBeLessThanOrEqual(3);
      }
      if (q.mode === 'true_false') {
        expect(q.statements).toHaveLength(4);
      }
    }

    expect(DATA_HALOGEN_PRACTICE.filter((q) => q.mode === 'choice')).toHaveLength(28);
    expect(DATA_HALOGEN_PRACTICE.filter((q) => q.mode === 'true_false')).toHaveLength(10);
    expect(DATA_HALOGEN_PRACTICE.filter((q) => q.mode === 'short_answer')).toHaveLength(15);

    const byId = Object.fromEntries(DATA_HALOGEN_PRACTICE.map((q) => [q.id, q]));
    expect(byId.hal_ch7_44.answer).toBe(67.4);
    expect(byId.hal_ch7_45.answer).toBe(710);
    expect(byId.hal_ch7_46.answer).toBe(50);
    expect(byId.hal_ch7_47.answer).toBe(79.33);
    expect(byId.hal_ch7_48.answer).toBe(1.07);
    expect(byId.hal_ch7_49.answer).toBe(250);
    expect(byId.hal_ch7_50.answer).toBe(3.72);
    expect(byId.hal_ch7_51.answer).toBe(49.8);

    const raw = fs.readFileSync(path.resolve(process.cwd(), 'src/data/halogenPracticeData.js'), 'utf8');
    expect(raw).not.toMatch(LATEX_RE);
    expect(raw).not.toMatch(/[A-Za-z0-9γ)]\^\(?[0-9nT+-]/);
  });

  it('Barem 4 Chặng trong LabGame: Chặng 1–3 ẩn GameHUD & gọi onTheoryViewChange(true); Chặng 4 mở HUD & lọc động 51 câu không có nút (0)', () => {
    const lab10Items = ALL_DATA.filter((it) => it.gameId === 'lab' && it.grade === 10);
    const prevLegacyTimers = FEATURES.legacyGameTimers;
    FEATURES.legacyGameTimers = true;
    try {
    const notifyTheory = vi.fn();

    const { getByTestId, container } = render(
      React.createElement(LabGame, {
        items: lab10Items,
        onScore: () => {},
        soundEnabled: false,
        teacherMode: false,
        globalStreak: 0,
        gradeFilter: '10',
        onTheoryViewChange: notifyTheory,
      }),
    );

    // Chặng 1: Lý thuyết 2 nhánh
    fireEvent.click(getByTestId('ch7-theory-toggle-btn'));
    expect(getByTestId('ch7-branch-a-panel')).toBeTruthy();
    expect(container.textContent).not.toContain('Thời gian');
    expect(notifyTheory).toHaveBeenLastCalledWith(true);

    // Click thẻ I₂ trên Nhánh A
    fireEvent.click(getByTestId('ch7-hal-card-I2'));
    expect(getByTestId('ch7-hal-detail-box').textContent).toContain('FeI₂');

    // Sang Nhánh B
    fireEvent.click(getByTestId('ch7-branch-b'));
    expect(getByTestId('ch7-branch-b-panel')).toBeTruthy();
    expect(getByTestId('ch7-branch-b-panel').textContent).toContain('SiO₂ + 4HF');

    // Chặng 2: Quy trình giải & 2 ví dụ tương tác
    fireEvent.click(getByTestId('lab-tab-halogen-steps'));
    expect(getByTestId('ch7-steps-panel')).toBeTruthy();
    expect(getByTestId('ch7-ex1-area')).toBeTruthy();
    expect(container.textContent).not.toContain('Thời gian');
    expect(notifyTheory).toHaveBeenLastCalledWith(true);

    fireEvent.click(getByTestId('ch7-ex-tab-2'));
    expect(getByTestId('ch7-ex2-area')).toBeTruthy();
    fireEvent.change(getByTestId('ch7-ex2a-input').querySelector('input'), { target: { value: '0,05' } });
    fireEvent.click(getByTestId('ch7-ex2a-check'));
    expect(getByTestId('ch7-ex2-area').textContent).toContain('Chính xác.');
    fireEvent.change(getByTestId('ch7-ex2b-input').querySelector('input'), { target: { value: '3,2' } });
    fireEvent.click(getByTestId('ch7-ex2b-check'));
    expect(getByTestId('ch7-ex2-area').textContent).toContain('3,2 mol');

    // Chặng 3: 4 bẫy kinh điển
    fireEvent.click(getByTestId('lab-tab-halogen-traps'));
    expect(getByTestId('ch7-traps-panel')).toBeTruthy();
    expect(getByTestId('ch7-trap-card-1')).toBeTruthy();
    expect(getByTestId('ch7-trap-card-4')).toBeTruthy();
    expect(container.textContent).not.toContain('Thời gian');
    expect(notifyTheory).toHaveBeenLastCalledWith(true);
    fireEvent.click(getByTestId('ch7-trap-1-opt-1'));
    expect(getByTestId('ch7-traps-panel').textContent).toContain('Vượt qua: 1/4 bẫy');

    // Chặng 4: Bài tập Ch. 7 (52 câu hiển thị sau khi ẩn hal_ch7_27 và thêm hal_ch7_52, hal_ch7_53)
    fireEvent.click(getByTestId('lab-tab-halogen-practice'));
    expect(getByTestId('ch7-halogen-practice-panel')).toBeTruthy();
    expect(container.textContent).toContain('Thời gian');
    expect(notifyTheory).toHaveBeenLastCalledWith(false);
    expect(getByTestId('ch7-mode-all').textContent).toContain('(52)');
    expect(getByTestId('ch7-mode-choice').textContent).toContain('(27)');
    expect(getByTestId('ch7-mode-true_false').textContent).toContain('(10)');
    expect(getByTestId('ch7-mode-short_answer').textContent).toContain('(15)');
    expect(getByTestId('ch7-diff-filter-bar').textContent).not.toContain('(0)');
    } finally {
      FEATURES.legacyGameTimers = prevLegacyTimers;
    }
  });
});
