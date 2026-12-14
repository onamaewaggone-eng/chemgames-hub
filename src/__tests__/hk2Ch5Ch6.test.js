// @vitest-environment jsdom
import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { describe, it, expect, afterEach } from 'vitest';
import { render, fireEvent, cleanup } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';

import { DATA_THERMO_KINETICS } from '../data/thermoKineticsData';
import {
  ENTHALPY_REACTIONS,
  computeReactionEnthalpy,
  evaluateEnthalpyAttempt,
  computeCollisionMetrics,
  VANT_HOFF_PRESETS,
  computeVantHoff,
  evaluateVantHoffAttempt,
  MASS_ACTION_PRESETS,
  computeMassActionFactor,
  evaluateMassActionAttempt,
} from '../data/hk2Ch5Ch6InteractiveData';
import ThermoKineticsGame from '../components/games/ThermoKineticsGame';
import EnthalpyInteractivePanel from '../components/games/EnthalpyInteractivePanel';
import KineticsCollisionLabPanel from '../components/games/KineticsCollisionLabPanel';

const LATEX_RE = /\$(?!\{)[^$\n]+\$|\\frac|\\rightarrow|\\text\{/;
const HEX_COLOR_RE = /#[0-9A-Fa-f]{3,6}\b/;

afterEach(() => {
  cleanup();
});

describe('Hóa 10 KNTT — Chương 5 & Chương 6: Mô phỏng Tương tác & Bắt bẫy', () => {
  it('hk2Ch5Ch6InteractiveData.js thuần Hóa học: 0 HEX, 0 CSS, 0 LaTeX', () => {
    const raw = fs.readFileSync(
      path.resolve(process.cwd(), 'src/data/hk2Ch5Ch6InteractiveData.js'),
      'utf8',
    );
    expect(raw).not.toMatch(HEX_COLOR_RE);
    expect(raw).not.toMatch(LATEX_RE);
    expect(raw).not.toMatch(/className\s*=|bg-slate-|text-\[/);
  });

  it('ThermoKineticsGame render đủ 2 sub-pill mới và không làm hỏng 2 tab cũ', () => {
    const { getByTestId, queryByTestId } = render(
      React.createElement(ThermoKineticsGame, {
        items: DATA_THERMO_KINETICS,
        onScore: () => {},
        soundEnabled: false,
        teacherMode: true,
        isTeacher: true,
        globalStreak: 0,
        gradeFilter: '10',
      }),
    );

    // Đủ 4 nút tab trên GameHUD
    expect(getByTestId('tk-tab-enthalpy-lab')).toBeTruthy();
    expect(getByTestId('tk-tab-kinetics-lab')).toBeTruthy();
    expect(getByTestId('tk-tab-practice')).toBeTruthy();
    expect(getByTestId('tk-tab-theory')).toBeTruthy();

    // Mặc định vẫn là tab Bài tập luyện tập (28)
    expect(getByTestId('tk-mode-filters')).toBeTruthy();
    expect(queryByTestId('enthalpy-interactive-panel')).toBeNull();

    // Chuyển sang Sub-pill 1 (Chương 5)
    fireEvent.click(getByTestId('tk-tab-enthalpy-lab'));
    expect(getByTestId('enthalpy-interactive-panel')).toBeTruthy();
    expect(getByTestId('enthalpy-dynamic-svg')).toBeTruthy();

    // Chuyển sang Sub-pill 2 (Chương 6)
    fireEvent.click(getByTestId('tk-tab-kinetics-lab'));
    expect(getByTestId('kinetics-collision-lab-panel')).toBeTruthy();
    expect(getByTestId('kinetics-collision-canvas')).toBeTruthy();
    expect(getByTestId('kinetics-ea-svg')).toBeTruthy();

    // Quay lại 2 tab cũ hoạt động nguyên vẹn
    fireEvent.click(getByTestId('tk-tab-theory'));
    expect(getByTestId('tk-theory-panel')).toBeTruthy();
    fireEvent.click(getByTestId('tk-tab-practice'));
    expect(getByTestId('tk-mode-filters')).toBeTruthy();

    // Kiểm tra 0 LaTeX trong HTML render của cả 2 panel mới
    const htmlCh5 = renderToStaticMarkup(
      React.createElement(EnthalpyInteractivePanel, { soundEnabled: false, teacherMode: true }),
    );
    const htmlCh6 = renderToStaticMarkup(
      React.createElement(KineticsCollisionLabPanel, { soundEnabled: false, teacherMode: true }),
    );
    expect(htmlCh5).not.toMatch(LATEX_RE);
    expect(htmlCh6).not.toMatch(LATEX_RE);
  });

  it('Chương 5: tính đúng Δ_rH° theo Δ_fH° & E_b, phát hiện bẫy ngược dấu và khóa chất rắn (s)', () => {
    const ch4 = ENTHALPY_REACTIONS.find((r) => r.id === 'ch4_combust');
    const hcl = ENTHALPY_REACTIONS.find((r) => r.id === 'hcl_synth');
    const caco3 = ENTHALPY_REACTIONS.find((r) => r.id === 'caco3_decomp');
    const no = ENTHALPY_REACTIONS.find((r) => r.id === 'no_synth');

    // CH4: Δ_fH° = -802.5 kJ; E_b = -802 kJ
    expect(computeReactionEnthalpy(ch4, 'dfh').deltaH).toBe(-802.5);
    expect(computeReactionEnthalpy(ch4, 'eb').deltaH).toBe(-802);

    // HCl: Δ_fH° = -184.6 kJ; E_b = 678 - 862 = -184 kJ
    expect(computeReactionEnthalpy(hcl, 'dfh').deltaH).toBe(-184.6);
    expect(computeReactionEnthalpy(hcl, 'eb').deltaH).toBe(-184);

    // NO: thu nhiệt dương
    expect(computeReactionEnthalpy(no, 'dfh').deltaH).toBe(180.6);
    expect(computeReactionEnthalpy(no, 'eb').deltaH).toBe(181);
    expect(computeReactionEnthalpy(no, 'eb').thermalType).toBe('endo');

    // CaCO3(s): khóa khi dùng E_b, tính bình thường khi dùng Δ_fH°
    const blocked = computeReactionEnthalpy(caco3, 'eb');
    expect(blocked.blockedByNonGas).toBe(true);
    expect(blocked.warning).toContain('chất rắn (s)');
    expect(computeReactionEnthalpy(caco3, 'dfh').deltaH).toBe(178.3);

    const blockedAttempt = evaluateEnthalpyAttempt(caco3, {
      method: 'eb',
      sumBeforeInput: '0',
      sumAfterInput: '0',
      deltaHInput: '178,3',
      thermalType: 'endo',
    });
    expect(blockedAttempt.ok).toBe(false);
    expect(blockedAttempt.blockedByNonGas).toBe(true);

    // Bẫy ngược dấu: nhập +184 thay vì -184 cho H2 + Cl2 -> 2HCl theo E_b
    const oppTrap = evaluateEnthalpyAttempt(hcl, {
      method: 'eb',
      sumBeforeInput: '678',
      sumAfterInput: '862',
      deltaHInput: '+184',
      thermalType: 'endo',
    });
    expect(oppTrap.ok).toBe(false);
    expect(oppTrap.oppositeSignTrap).toBe(true);
    expect(oppTrap.msg).toContain('Bẫy ngược dấu');

    // Nhập chuẩn cho HCl theo E_b -> Đúng
    const okRes = evaluateEnthalpyAttempt(hcl, {
      method: 'eb',
      sumBeforeInput: '678',
      sumAfterInput: '862',
      deltaHInput: '-184',
      thermalType: 'exo',
    });
    expect(okRes.ok).toBe(true);
  });

  it('Chương 5 UI: Modify GV đổi số liệu cập nhật bộ chấm và cảnh báo CaCO3(s)', () => {
    const { getByTestId } = render(
      React.createElement(EnthalpyInteractivePanel, { soundEnabled: false, teacherMode: true }),
    );

    // Chọn CaCO3(s) -> hiện banner cảnh báo chất rắn (s)
    fireEvent.click(getByTestId('enthalpy-rxn-caco3_decomp'));
    expect(getByTestId('enthalpy-nongas-banner').textContent).toContain('chất rắn (s)');

    // Chọn HCl và mở Modify GV đổi Δ_fH°(HCl) từ -92.3 thành -100 -> Δ_rH° = -200 kJ
    fireEvent.click(getByTestId('enthalpy-rxn-hcl_synth'));
    fireEvent.click(getByTestId('enthalpy-modify-toggle'));
    fireEvent.change(getByTestId('modify-dfh-p-val-0'), { target: { value: '-100' } });

    fireEvent.change(getByTestId('enthalpy-input-before'), { target: { value: '0' } });
    fireEvent.change(getByTestId('enthalpy-input-after'), { target: { value: '-200' } });
    fireEvent.change(getByTestId('enthalpy-input-delta'), { target: { value: '-200' } });
    fireEvent.click(getByTestId('enthalpy-type-exo'));
    fireEvent.click(getByTestId('enthalpy-check-btn'));

    expect(getByTestId('enthalpy-feedback').textContent).toContain('Chính xác');
    expect(getByTestId('enthalpy-feedback').textContent).toContain('−200 kJ');
  });

  it("Chương 6: Thuyết va chạm 5 yếu tố, Van't Hoff (v₂/v₁ & t₂ + bẫy ngược tỉ lệ) và Tác dụng khối lượng (bỏ qua rắn)", () => {
    // 1. Thuyết va chạm 5 yếu tố
    const base = computeCollisionMetrics({ conc: 1, pressure: 1, tempC: 20, surfaceMode: 'block', hasCatalyst: false });
    const moreC = computeCollisionMetrics({ conc: 2, pressure: 1, tempC: 20, surfaceMode: 'block', hasCatalyst: false });
    const moreP = computeCollisionMetrics({ conc: 1, pressure: 2, tempC: 20, surfaceMode: 'block', hasCatalyst: false });
    const moreT = computeCollisionMetrics({ conc: 1, pressure: 1, tempC: 60, surfaceMode: 'block', hasCatalyst: false });
    const powder = computeCollisionMetrics({ conc: 1, pressure: 1, tempC: 20, surfaceMode: 'powder', hasCatalyst: false });
    const cat = computeCollisionMetrics({ conc: 1, pressure: 1, tempC: 20, surfaceMode: 'block', hasCatalyst: true });

    expect(moreC.effectiveRatePerSec).toBeGreaterThan(base.effectiveRatePerSec);
    expect(moreP.effectiveRatePerSec).toBeGreaterThan(base.effectiveRatePerSec);
    expect(moreT.effectiveRatePerSec).toBeGreaterThan(base.effectiveRatePerSec);
    expect(powder.effectiveRatePerSec).toBeGreaterThan(base.effectiveRatePerSec);
    expect(cat.effectiveRatePerSec).toBeGreaterThan(base.effectiveRatePerSec);
    expect(cat.eaBarrier).toBeLessThan(base.eaBarrier);
    expect(cat.deltaH).toBe(base.deltaH);

    // 2. Van't Hoff: tỉ số v₂/v₁ và thời gian t₂
    const vhRate = computeVantHoff(VANT_HOFF_PRESETS[0]); // γ=2, 20->50 => 8
    expect(vhRate.answer).toBe(8);
    expect(evaluateVantHoffAttempt(VANT_HOFF_PRESETS[0], '8').ok).toBe(true);

    const vhTime = computeVantHoff(VANT_HOFF_PRESETS[1]); // γ=3, 20->50, t1=81 => t2=3
    expect(vhTime.answer).toBe(3);
    expect(evaluateVantHoffAttempt(VANT_HOFF_PRESETS[1], '3').ok).toBe(true);

    // Bẫy ngược tỉ lệ thời gian: lấy 81 * 27 = 2187 thay vì 81 / 27 = 3
    const vhTrap = evaluateVantHoffAttempt(VANT_HOFF_PRESETS[1], '2187');
    expect(vhTrap.ok).toBe(false);
    expect(vhTrap.inverseTimeTrap).toBe(true);
    expect(vhTrap.msg).toContain('Bẫy ngược tỉ lệ thời gian');

    // Hạ nhiệt độ: 30->10 °C, γ=2, t1=6h => t2=24h
    expect(computeVantHoff(VANT_HOFF_PRESETS[2]).answer).toBe(24);

    // 3. Định luật tác dụng khối lượng (nén khí + bỏ qua chất rắn (s))
    const noO2 = MASS_ACTION_PRESETS.find((p) => p.id === 'ma_no_o2');
    expect(computeMassActionFactor(noO2).correctFactor).toBe(27);

    const carbon = MASS_ACTION_PRESETS.find((p) => p.id === 'ma_carbon_solid');
    const carbonCalc = computeMassActionFactor(carbon);
    expect(carbonCalc.rateLawText).toBe('v = k·C(O₂)');
    expect(carbonCalc.correctFactor).toBe(2); // bỏ qua C(s) tăng 3 lần

    // Học sinh tick nhầm C(s) hoặc nhân thành 6 lần -> bắt bẫy includedSolidTrap
    const solidTrapByNum = evaluateMassActionAttempt(carbon, { selectedIds: ['r2'], factorInput: '6' });
    expect(solidTrapByNum.ok).toBe(false);
    expect(solidTrapByNum.includedSolidTrap).toBe(true);

    const solidTrapByTick = evaluateMassActionAttempt(carbon, { selectedIds: ['r1', 'r2'], factorInput: '2' });
    expect(solidTrapByTick.ok).toBe(false);
    expect(solidTrapByTick.includedSolidTrap).toBe(true);

    const solidOk = evaluateMassActionAttempt(carbon, { selectedIds: ['r2'], factorInput: '2' });
    expect(solidOk.ok).toBe(true);
  });
});
