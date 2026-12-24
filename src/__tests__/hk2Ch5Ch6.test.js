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

    // HCl: ΔfH° = -184.6 kJ; Eb = 679 - 864 = -185 kJ (Cl–Cl = 243, H–Cl = 432)
    expect(computeReactionEnthalpy(hcl, 'dfh').deltaH).toBe(-184.6);
    expect(computeReactionEnthalpy(hcl, 'eb').deltaH).toBe(-185);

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

    // Bẫy ngược dấu: nhập +185 thay vì -185 cho H2 + Cl2 -> 2HCl theo Eb
    const oppTrap = evaluateEnthalpyAttempt(hcl, {
      method: 'eb',
      sumBeforeInput: '679',
      sumAfterInput: '864',
      deltaHInput: '+185',
      thermalType: 'endo',
    });
    expect(oppTrap.ok).toBe(false);
    expect(oppTrap.oppositeSignTrap).toBe(true);
    expect(oppTrap.msg).toContain('Bẫy ngược dấu');

    // Nhập chuẩn cho HCl theo Eb -> Đúng
    const okRes = evaluateEnthalpyAttempt(hcl, {
      method: 'eb',
      sumBeforeInput: '679',
      sumAfterInput: '864',
      deltaHInput: '-185',
      thermalType: 'exo',
    });
    expect(okRes.ok).toBe(true);
  });

  it('Chương 5 UI: 2 chế độ độc lập (Giản đồ ΔfH° vs Khối Lego Eb), tự động khóa Eb cho CaCO3(s) & 2H2O(l), Modify GV đồng bộ', () => {
    const { getByTestId, queryByTestId } = render(
      React.createElement(EnthalpyInteractivePanel, { soundEnabled: false, teacherMode: true }),
    );

    // Không còn tab "Đối chiếu 2 con đường", nút Diễn hoạt hay Đỉnh Nguyên tử tự do
    expect(queryByTestId('enthalpy-path-both')).toBeNull();
    expect(queryByTestId('enthalpy-step-btn')).toBeNull();
    expect(queryByTestId('enthalpy-free-atoms-pill')).toBeNull();

    // Mặc định mở Tab 1 (Giản đồ ΔfH°)
    expect(getByTestId('enthalpy-dynamic-svg')).toBeTruthy();

    // Chuyển sang Tab 2 (Khối Lego Eb) trên CH4 (2H2O(g)) → hiển thị 3 khối ngang, không trộn ΔfH°
    fireEvent.click(getByTestId('enthalpy-path-eb'));
    expect(getByTestId('enthalpy-eb-lego-panel')).toBeTruthy();
    expect(getByTestId('enthalpy-eb-block-break').textContent).toContain('4×(C–H)');
    expect(getByTestId('enthalpy-eb-block-result').textContent).toContain('−802 kJ');

    // Gạt CH4 sang 2H2O(l) khi đang ở Tab 2 → tự động khóa Eb, tự chuyển về Tab 1 (-890,5 kJ) & khóa nút Eb ở Form
    fireEvent.click(getByTestId('enthalpy-ch4-water-l'));
    expect(getByTestId('enthalpy-path-eb').disabled).toBe(true);
    expect(getByTestId('enthalpy-method-eb').disabled).toBe(true);
    expect(getByTestId('enthalpy-method-eb-lock-note').textContent).toContain('Khóa vì có (s)/(l)');
    expect(getByTestId('enthalpy-dynamic-svg').textContent).toContain('−890,5 kJ');
    expect(getByTestId('enthalpy-eb-locked-pill').textContent).toContain('Khóa con đường Eb');

    // Chọn CaCO3(s) -> hiện duy nhất 1 banner khóa Eb (không còn banner vàng thứ 2 trùng lặp)
    fireEvent.click(getByTestId('enthalpy-rxn-caco3_decomp'));
    expect(getByTestId('enthalpy-eb-locked-pill').textContent).toContain('Khóa con đường Eb');
    expect(queryByTestId('enthalpy-nongas-banner')).toBeNull();
    expect(getByTestId('enthalpy-path-eb').disabled).toBe(true);

    // Chọn HCl và mở Modify GV đổi ΔfH°(HCl) từ -92.3 thành -100 -> ΔrH° = -200 kJ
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

    // Chuyển phương pháp Eb trên HCl → placeholder trung tính theo Eb (không lộ đáp án) và hiển thị dấu −, =
    fireEvent.click(getByTestId('enthalpy-method-eb'));
    expect(getByTestId('enthalpy-input-before').getAttribute('placeholder')).toBe('Nhập Σ Trước (kJ)');
    expect(getByTestId('enthalpy-input-after').getAttribute('placeholder')).toBe('Nhập Σ Sau (kJ)');
    expect(getByTestId('enthalpy-op-minus').textContent).toContain('−');
    expect(getByTestId('enthalpy-op-equals').textContent).toContain('=');
  });

  it('Tab Lý thuyết trực quan — Chương 5 (7 bước): chuyển đủ 1→7, tương tác VD Bước 5/6, 4 bẫy Bước 7 và 0 ký tự _ hay ^ thô', () => {
    const { getByTestId, container } = render(
      React.createElement(ThermoKineticsGame, {
        items: DATA_THERMO_KINETICS,
        onScore: () => {},
        soundEnabled: false,
        teacherMode: true,
        isTeacher: true,
        globalStreak: 0,
        gradeFilter: '10',
        initialSectionTab: 'theory',
      }),
    );

    expect(getByTestId('ch5-seven-step-theory')).toBeTruthy();

    for (let s = 1; s <= 7; s++) {
      fireEvent.click(getByTestId(`ch5-step-btn-${s}`));
      expect(getByTestId(`ch5-step-content-${s}`)).toBeTruthy();
      const visibleText = container.textContent || '';
      expect(visibleText).not.toMatch(/[_^]/);
    }

    // Kiểm tra tương tác Bước 5: VD1 SO2 (-144,2 kJ) & VD2 CH4 (2H2O(l) -890,5 kJ vs 2H2O(g) -802,5 kJ)
    fireEvent.click(getByTestId('ch5-step-btn-5'));
    expect(getByTestId('ch5-step-content-5').textContent).toContain('−144,2 kJ');
    fireEvent.click(getByTestId('ch5-step5-ex-ch4'));
    expect(getByTestId('ch5-step-content-5').textContent).toContain('−890,5 kJ');
    fireEvent.click(getByTestId('ch5-step5-water-g'));
    expect(getByTestId('ch5-step-content-5').textContent).toContain('−802,5 kJ');

    // Kiểm tra tương tác Bước 6: cảnh báo thể khí + VD1 HCl (-185 kJ) & VD2 C2H4 (-134 kJ)
    fireEvent.click(getByTestId('ch5-step-btn-6'));
    expect(getByTestId('ch5-step6-gas-warning').textContent).toContain('THỂ KHÍ (g)');
    expect(getByTestId('ch5-step-content-6').textContent).toContain('−185 kJ');
    fireEvent.click(getByTestId('ch5-step6-ex-c2h4'));
    expect(getByTestId('ch5-step-content-6').textContent).toContain('−134 kJ');

    // Kiểm tra Bước 7: mặc định là Thử thách A / B / C (CHƯA lộ hộp ❌ Sai, Công thức/Quy tắc, ✅ Đúng và CHƯA lộ tên bẫy)
    fireEvent.click(getByTestId('ch5-step-btn-7'));
    expect(getByTestId('ch5-step7-score-badge').textContent).toContain('Đã đúng: 0/4');
    expect(getByTestId('ch5-step7-toggle-all').textContent).toContain('Hiện tất cả đáp án');
    for (const id of [1, 2, 3, 4]) {
      expect(getByTestId(`ch5-step7-card-title-${id}`).textContent).toContain(`Thử thách ${id}`);
      expect(getByTestId(`ch5-step7-card-title-${id}`).textContent).not.toContain(`Lỗi ${id}`);
      expect(container.querySelector(`[data-testid="ch5-step7-reveal-${id}"]`)).toBeNull();
      expect(container.querySelector(`[data-testid="ch5-step7-wrong-${id}"]`)).toBeNull();
      expect(container.querySelector(`[data-testid="ch5-step7-rule-${id}"]`)).toBeNull();
      expect(container.querySelector(`[data-testid="ch5-step7-correct-${id}"]`)).toBeNull();
    }
    const initialTrapsText = getByTestId('ch5-step7-traps-grid').textContent || '';
    expect(initialTrapsText).toContain('Đề bài:');
    expect(initialTrapsText).toContain('Dữ kiện:');
    expect(initialTrapsText).toContain('+144,2 kJ');
    expect(initialTrapsText).toContain('+247 kJ');
    expect(initialTrapsText).toContain('−215,7 kJ');
    expect(initialTrapsText).toContain('CaCO3(s)');

    // Bấm đáp án SAI (bẫy) ở Thẻ 1 (chọn A: +144,2 kJ) -> lộ tên Lỗi 1, trạng thái Dính bẫy rồi!, Công thức, ❌ Sai & ✅ Đúng
    fireEvent.click(getByTestId('ch5-step7-opt-1-A'));
    expect(getByTestId('ch5-step7-card-title-1').textContent).toContain('Lỗi 1 · Trừ ngược dấu');
    expect(getByTestId('ch5-step7-status-1').textContent).toContain('Dính bẫy rồi!');
    expect(getByTestId('ch5-step7-wrong-1').textContent).toContain('TRƯỚC − SAU');
    expect(getByTestId('ch5-step7-correct-1').textContent).toContain('−144,2 kJ');
    expect(getByTestId('ch5-step7-score-badge').textContent).toContain('Đã đúng: 0/4');

    // Bấm đáp án ĐÚNG ở Thẻ 2 (chọn C: −185 kJ) -> tăng Đã đúng: 1/4 & Chuẩn xác
    fireEvent.click(getByTestId('ch5-step7-opt-2-C'));
    expect(getByTestId('ch5-step7-card-title-2').textContent).toContain('Lỗi 2 · Quên nhân hệ số cân bằng');
    expect(getByTestId('ch5-step7-status-2').textContent).toContain('Chuẩn xác');
    expect(getByTestId('ch5-step7-score-badge').textContent).toContain('Đã đúng: 1/4');

    // Bấm Hiện tất cả đáp án -> mở đủ cả 4 thẻ kèm tên lỗi chuẩn (gồm Lỗi 3 mới)
    fireEvent.click(getByTestId('ch5-step7-toggle-all'));
    expect(getByTestId('ch5-step7-card-title-3').textContent).toContain(
      'Lỗi 3 · Nhầm dạng thù hình / đơn chất chưa bền nhất',
    );
    for (const id of [1, 2, 3, 4]) {
      expect(container.querySelector(`[data-testid="ch5-step7-reveal-${id}"]`)).toBeTruthy();
      expect(container.querySelector(`[data-testid="ch5-step7-rule-${id}"]`)).toBeTruthy();
      expect(container.querySelector(`[data-testid="ch5-step7-correct-${id}"]`)).toBeTruthy();
    }

    // Bấm Làm lại 4 câu -> reset về chưa chọn và Đã đúng: 0/4
    fireEvent.click(getByTestId('ch5-step7-reset-all'));
    expect(getByTestId('ch5-step7-score-badge').textContent).toContain('Đã đúng: 0/4');
    for (const id of [1, 2, 3, 4]) {
      expect(container.querySelector(`[data-testid="ch5-step7-reveal-${id}"]`)).toBeNull();
    }

    // Chọn 1 thẻ rồi chuyển sang Bước 6 và quay lại Bước 7 -> tự động reset về trạng thái thử thách ban đầu
    fireEvent.click(getByTestId('ch5-step7-opt-3-A'));
    expect(getByTestId('ch5-step7-score-badge').textContent).toContain('Đã đúng: 1/4');
    fireEvent.click(getByTestId('ch5-step-btn-6'));
    fireEvent.click(getByTestId('ch5-step-btn-7'));
    expect(getByTestId('ch5-step7-score-badge').textContent).toContain('Đã đúng: 0/4');
    expect(container.querySelector('[data-testid="ch5-step7-reveal-3"]')).toBeNull();

    // Chuyển sang sub-tab Chương 6 (Stepper 4 bước) → kiểm tra đủ 1→4 & 0 ký tự _ hay ^ thô
    fireEvent.click(getByTestId('tk-theory-subtab-ch6'));
    expect(getByTestId('tk-theory-ch6-panel')).toBeTruthy();
    for (let s = 1; s <= 4; s++) {
      fireEvent.click(getByTestId(`ch6-step-btn-${s}`));
      expect(getByTestId(`ch6-step-content-${s}`)).toBeTruthy();
      expect(container.textContent || '').not.toMatch(/[_^]/);
    }

    // Thanh sub-tab không lặp đôi icon emoji 🔥 / ⚡
    expect(getByTestId('tk-tab-enthalpy-lab').textContent).not.toContain('🔥');
    expect(getByTestId('tk-tab-kinetics-lab').textContent).not.toContain('⚡');

    // Chuyển sang Buồng Va chạm Chương 6: 0 ký tự _/^ thô, không còn "Đếm trực tiếp" hay "60fps", đường XT chỉ hiện khi bấm Có XT
    fireEvent.click(getByTestId('tk-tab-kinetics-lab'));
    const kinText = container.textContent || '';
    expect(kinText).not.toMatch(/[_^]/);
    expect(kinText).not.toContain('Đếm trực tiếp');
    expect(kinText).not.toContain('60fps');
    expect(getByTestId('kinetics-chamber-legend').textContent).toContain('Va chạm hiệu quả');
    expect(getByTestId('kinetics-eff-rate').textContent).toContain('1,0×');

    const pctBefore = getByTestId('kinetics-eff-pct').textContent;
    fireEvent.click(getByTestId('kinetics-surface-powder'));
    expect(getByTestId('kinetics-eff-pct').textContent).toBe(pctBefore);

    expect(container.querySelector('[data-testid="kinetics-ea-curve-cat"]')).toBeNull();
    fireEvent.click(getByTestId('kinetics-cat-on'));
    expect(container.querySelector('[data-testid="kinetics-ea-curve-cat"]')).toBeTruthy();
    expect(getByTestId('kinetics-ea-cat-callout').textContent).toContain('Thấp hơn');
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
