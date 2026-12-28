/**
 * @vitest-environment jsdom
 */
import React from 'react';
import { describe, it, expect, afterEach } from 'vitest';
import { render, fireEvent, cleanup } from '@testing-library/react';
import {
  ENTHALPY_REACTIONS,
  buildCh4WaterVariant,
  computeReactionEnthalpy,
  computeEnthalpyAxisLayout,
  computeKineticsRateFactor,
  sampleGasVolumeCurve,
} from '../data/hk2Ch5Ch6InteractiveData';
import KineticsCollisionLabPanel, { computeChamberWidthRatio } from '../components/games/KineticsCollisionLabPanel';
import EnthalpyInteractivePanel from '../components/games/EnthalpyInteractivePanel';
import EnthalpySevenStepTheory from '../components/games/EnthalpySevenStepTheory';
import KineticsFourStepTheory from '../components/games/KineticsFourStepTheory';

afterEach(() => {
  cleanup();
});

describe('Phần 2 — Nghiệm thu Năng lượng & Tốc độ (Chương 5 & 6)', () => {
  it('2.1 & 2.7 Hàm thuần tính hệ số tốc độ: Khí+Khí (C×2→×2, P×2→×4, P×3→×9, 20→50°C→×8) & Rắn+DD (đổi P không đổi)', () => {
    expect(computeKineticsRateFactor({ mode: 'gas_gas', concFactor: 1, pressureFactor: 1, tempC: 20 })).toBe(1);
    expect(computeKineticsRateFactor({ mode: 'gas_gas', concFactor: 2, pressureFactor: 1, tempC: 20 })).toBe(2);
    expect(computeKineticsRateFactor({ mode: 'gas_gas', concFactor: 1, pressureFactor: 2, tempC: 20 })).toBe(4);
    expect(computeKineticsRateFactor({ mode: 'gas_gas', concFactor: 1, pressureFactor: 3, tempC: 20 })).toBe(9);
    expect(computeKineticsRateFactor({ mode: 'gas_gas', concFactor: 1, pressureFactor: 1, tempC: 50 })).toBe(8);
    expect(computeKineticsRateFactor({ mode: 'gas_gas', concFactor: 1, pressureFactor: 1, tempC: 20, catalystOn: true })).toBe(4);

    // Rắn + dung dịch: đổi P không đổi tốc độ
    const sP1 = computeKineticsRateFactor({ mode: 'solid_solution', concFactor: 1, pressureFactor: 1, tempC: 20, surfaceMode: 'block' });
    const sP2 = computeKineticsRateFactor({ mode: 'solid_solution', concFactor: 1, pressureFactor: 2, tempC: 20, surfaceMode: 'block' });
    const sP3 = computeKineticsRateFactor({ mode: 'solid_solution', concFactor: 1, pressureFactor: 3, tempC: 20, surfaceMode: 'block' });
    expect(sP1).toBe(1);
    expect(sP2).toBe(1);
    expect(sP3).toBe(1);
    expect(computeKineticsRateFactor({ mode: 'solid_solution', concFactor: 1, pressureFactor: 1, tempC: 20, surfaceMode: 'powder' })).toBe(3);
    expect(computeKineticsRateFactor({ mode: 'solid_solution', concFactor: 1, pressureFactor: 1, tempC: 50, surfaceMode: 'block' })).toBe(8);
  });

  it('Việc 1 (sau nghiệm thu): Hàm thuần tính bề rộng khoang khí P ×1 → 1, P ×2 → 1/2, P ×3 → 1/3; Rắn+DD luôn 1', () => {
    expect(computeChamberWidthRatio('gas_gas', 1)).toBeCloseTo(1, 5);
    expect(computeChamberWidthRatio('gas_gas', 2)).toBeCloseTo(1 / 2, 5);
    expect(computeChamberWidthRatio('gas_gas', 3)).toBeCloseTo(1 / 3, 5);
    expect(computeChamberWidthRatio('solid_solution', 1)).toBe(1);
    expect(computeChamberWidthRatio('solid_solution', 3)).toBe(1);
  });

  it('2.1, 2.2, 2.3 UI Buồng va chạm: 2 chế độ, nén 1/P thật, thang log, bỏ "Năng lượng TB", giải thích yếu tố & so sánh Trước/Sau', () => {
    const { getByTestId } = render(
      <KineticsCollisionLabPanel soundEnabled={false} teacherMode={true} />,
    );

    // Chế độ mặc định Khí + khí: ẩn bề mặt rắn, hiện xúc tác, đồ thị Ea không còn "Năng lượng TB"
    expect(getByTestId('kinetics-mode-equation').textContent).toContain('v = k·C(A)·C(B)');
    expect(getByTestId('kinetics-surface-control').className).toContain('hidden');
    expect(getByTestId('kinetics-ea-svg').textContent).not.toContain('Năng lượng TB');
    expect(getByTestId('kinetics-log-scale-bar').textContent).toContain('×1');
    expect(getByTestId('kinetics-log-scale-bar').textContent).toContain('×10');
    expect(getByTestId('kinetics-log-scale-bar').textContent).toContain('×100');

    // Nén áp suất P = 3 -> khoang còn 1/3 (~33%) & tốc độ ×9
    fireEvent.change(getByTestId('kinetics-ctrl-pressure'), { target: { value: '3' } });
    expect(getByTestId('kinetics-collision-canvas').getAttribute('data-chamber-ratio')).toBe('33');
    expect(getByTestId('kinetics-eff-rate').textContent).toContain('9,0×');
    expect(getByTestId('kinetics-factor-explanation').textContent).toContain('Nhiều hạt hơn trong cùng thể tích');

    // Tăng nhiệt độ -> hiện đúng câu giải thích nhiệt độ
    fireEvent.change(getByTestId('kinetics-ctrl-temp'), { target: { value: '50' } });
    expect(getByTestId('kinetics-factor-explanation').textContent).toContain('Hạt chạy nhanh hơn');

    // Chuyển sang Rắn + dung dịch -> khóa áp suất, ẩn xúc tác, hiện bề mặt rắn
    fireEvent.click(getByTestId('kinetics-mode-solid'));
    expect(getByTestId('kinetics-ctrl-pressure').disabled).toBe(true);
    expect(getByTestId('kinetics-pressure-note').textContent).toContain('Áp suất chỉ ảnh hưởng khi có chất khí tham gia');
    expect(getByTestId('kinetics-catalyst-control').className).toContain('hidden');
    expect(getByTestId('kinetics-surface-control').className).not.toContain('hidden');

    // So sánh Trước / Sau (không tính điểm)
    fireEvent.click(getByTestId('kinetics-predict-faster'));
    fireEvent.click(getByTestId('kinetics-compare-run'));
    expect(getByTestId('kinetics-compare-result').textContent).toContain('Trước');
    expect(getByTestId('kinetics-compare-result').textContent).toContain('Sau');
  });

  it('2.4 & 2.7 Sơ đồ ΔfH trên trục chung: mũi tên CH4 (hơi nước) dài gấp 4,3 đến 4,4 lần HCl; Eb có trục riêng; Bước 4 xếp đúng thứ tự', () => {
    const ch4 = ENTHALPY_REACTIONS.find((r) => r.id === 'ch4_combust');
    const hcl = ENTHALPY_REACTIONS.find((r) => r.id === 'hcl_synth');
    const ch4Calc = computeReactionEnthalpy(ch4, 'dfh');
    const hclCalc = computeReactionEnthalpy(hcl, 'dfh');

    const ch4Layout = computeEnthalpyAxisLayout(ch4Calc.sumBefore, ch4Calc.sumAfter);
    const hclLayout = computeEnthalpyAxisLayout(hclCalc.sumBefore, hclCalc.sumAfter);
    const ratio = ch4Layout.arrowLength / hclLayout.arrowLength;
    expect(ratio).toBeGreaterThanOrEqual(4.3);
    expect(ratio).toBeLessThanOrEqual(4.4);

    // Kiểm tra trên DOM SVG thật
    const { getByTestId } = render(<EnthalpyInteractivePanel soundEnabled={false} teacherMode={true} />);
    const ch4SvgArrow = Number(getByTestId('enthalpy-dynamic-svg').getAttribute('data-arrow-length'));
    expect(getByTestId('enthalpy-dynamic-svg').textContent).toContain('Tỏa nhiệt');
    expect(getByTestId('enthalpy-dynamic-svg').textContent).toContain('−74,6 kJ');

    fireEvent.click(getByTestId('enthalpy-rxn-hcl_synth'));
    const hclSvgArrow = Number(getByTestId('enthalpy-dynamic-svg').getAttribute('data-arrow-length'));
    const domRatio = ch4SvgArrow / hclSvgArrow;
    expect(domRatio).toBeGreaterThanOrEqual(4.3);
    expect(domRatio).toBeLessThanOrEqual(4.4);

    // Chuyển sang Eb -> thấy hình liên kết theo mốc nguyên tử tự do
    fireEvent.click(getByTestId('enthalpy-path-eb'));
    expect(getByTestId('enthalpy-eb-axis-svg').textContent).toContain('Nguyên tử tự do');

    // CH4 nước lỏng khóa Eb
    const ch4Liq = buildCh4WaterVariant(ch4, 'l');
    expect(computeReactionEnthalpy(ch4Liq, 'dfh').deltaH).toBe(-890.5);
    expect(computeReactionEnthalpy(ch4Liq, 'eb').blockedByNonGas).toBe(true);

    // Bước 4 Chương 5: H2O(g) -241,8 cao hơn H2O(l) -285,8 cao hơn CO2 -393,5
    cleanup();
    const step4View = render(<EnthalpySevenStepTheory soundEnabled={false} />);
    fireEvent.click(step4View.getByTestId('ch5-step-btn-4'));
    const yH2Og = Number(step4View.getByTestId('ch5-step4-level-H₂O(g)').getAttribute('data-level-y'));
    const yH2Ol = Number(step4View.getByTestId('ch5-step4-level-H₂O(l)').getAttribute('data-level-y'));
    const yCO2 = Number(step4View.getByTestId('ch5-step4-level-CO₂(g)').getAttribute('data-level-y'));
    expect(yH2Og).toBeLessThan(yH2Ol);
    expect(yH2Ol).toBeLessThan(yCO2);
  });

  it('2.5 & 2.7 Lý thuyết Chương 6: đồ thị khí hàm mũ (lượng khí mỗi khoảng thời gian bằng nhau giảm dần), tách 2 nút, hình Bước 1 & Bước 2', () => {
    for (const k of [0.72, 0.28]) {
      const pts = sampleGasVolumeCurve({ vMax: 100, k, tMax: 10, steps: 5 });
      const deltas = [];
      for (let i = 1; i < pts.length; i++) {
        deltas.push(pts[i].v - pts[i - 1].v);
      }
      for (let i = 1; i < deltas.length; i++) {
        expect(deltas[i]).toBeLessThan(deltas[i - 1]);
      }
    }

    const { getByTestId } = render(<KineticsFourStepTheory soundEnabled={false} initialStep={1} />);
    expect(getByTestId('ch6-step1-avg-rate-svg')).toBeTruthy();

    fireEvent.click(getByTestId('ch6-step-btn-2'));
    expect(getByTestId('ch6-step2-factor-svgs')).toBeTruthy();

    fireEvent.click(getByTestId('ch6-step-btn-4'));
    expect(getByTestId('ch6-curve-exp-surface').textContent).toContain('Zn bột và Zn hạt');
    expect(getByTestId('ch6-curve-exp-catalyst').textContent).toContain('MnO2 và Fe2O3');
    expect(getByTestId('tk-theory-detail-c6_curves').textContent).toContain('cùng lượng chất đầu nên cùng Vmax');

    fireEvent.click(getByTestId('ch6-curve-exp-catalyst'));
    expect(getByTestId('ch6-gas-volume-svg').textContent).toContain('MnO₂');
  });
});
