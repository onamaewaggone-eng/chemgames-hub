// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import {
  HinhTocDoTBSvg,
  TOC_DO_TB_CURVE,
  TOC_DO_TB_POINTS,
  HinhMuoiVoiAcidSvg,
} from '../components/shared/Grade10TheoryDiagrams';
import Chem3DViewerModal, { getDynamic3DModelTitle } from '../components/Chem3DViewerModal';
import { getChem3DModelById } from '../data/chem3dCatalog';
import { renderChem3DScene } from '../utils/chem3dRenderer';
import { HBOND_PRESETS } from '../data/hydrogenBondData';

function splitCovalentComponents(nodes, edges) {
  const adj = new Map(nodes.map((n) => [n.id, []]));
  for (const e of edges) {
    if (e.type === 'hbond') continue;
    if (adj.has(e.from)) adj.get(e.from).push(e.to);
    if (adj.has(e.to)) adj.get(e.to).push(e.from);
  }
  const visited = new Set();
  const components = [];
  for (const n of nodes) {
    if (visited.has(n.id)) continue;
    const queue = [n.id];
    visited.add(n.id);
    const comp = [];
    while (queue.length > 0) {
      const cur = queue.shift();
      comp.push(nodes.find((item) => item.id === cur));
      for (const nxt of adj.get(cur) || []) {
        if (!visited.has(nxt)) {
          visited.add(nxt);
          queue.push(nxt);
        }
      }
    }
    components.push(comp);
  }
  return components;
}

describe('Nghiệm thu Hình 3.1 (hinh-mau-3.js + 4 yêu cầu tự động)', () => {
  it('1. Hai chấm và dây cung của HinhTocDoTBSvg nằm chính xác trên đường cong TOC_DO_TB_CURVE', () => {
    const view = render(<HinhTocDoTBSvg />);
    const svg = view.getByTestId('ch6-step1-avg-rate-svg');
    const circles = Array.from(svg.querySelectorAll('circle'));
    expect(circles.length).toBe(2);

    const [p1, p2] = circles.map((c) => ({
      cx: Number(c.getAttribute('cx')),
      cy: Number(c.getAttribute('cy')),
    }));

    expect(p1.cx).toBeCloseTo(TOC_DO_TB_POINTS.a, 2);
    expect(p1.cy).toBeCloseTo(TOC_DO_TB_CURVE(p1.cx), 1);

    expect(p2.cx).toBeCloseTo(TOC_DO_TB_POINTS.b, 2);
    expect(p2.cy).toBeCloseTo(TOC_DO_TB_CURVE(p2.cx), 1);

    const chordPath = view.getByTestId('toc-do-tb-chord');
    expect(chordPath).toBeTruthy();
    expect(Number(chordPath.getAttribute('data-x1'))).toBeCloseTo(p1.cx, 1);
    expect(Number(chordPath.getAttribute('data-y1'))).toBeCloseTo(p1.cy, 1);
    expect(Number(chordPath.getAttribute('data-x2'))).toBeCloseTo(p2.cx, 1);
    expect(Number(chordPath.getAttribute('data-y2'))).toBeCloseTo(p2.cy, 1);
  });

  it('2. Tiêu đề giản đồ năng lượng 3D đổi khớp dấu ΔH theo thanh trượt', () => {
    const model = getChem3DModelById('sim_enthalpy_exo');
    expect(model).toBeTruthy();

    const exoTitle = getDynamic3DModelTitle(model, 20);
    expect(exoTitle).toContain('Tỏa nhiệt');
    expect(exoTitle).toContain('ΔᵣH < 0');

    const endoTitle = getDynamic3DModelTitle(model, 80);
    expect(endoTitle).toContain('Thu nhiệt');
    expect(endoTitle).toContain('ΔᵣH > 0');

    const view = render(<Chem3DViewerModal open={true} model={model} onClose={() => {}} />);
    const titleEl = view.getByTestId('chem3d-modal-title');
    // Mặc định sliderVal = 85 -> Thu nhiệt (ΔᵣH > 0)
    expect(titleEl.textContent).toContain('Thu nhiệt');
    expect(titleEl.textContent).toContain('ΔᵣH > 0');

    const slider = view.container.querySelector('input[type="range"]');
    expect(slider).toBeTruthy();
    fireEvent.change(slider, { target: { value: '20' } });
    expect(titleEl.textContent).toContain('Tỏa nhiệt');
    expect(titleEl.textContent).toContain('ΔᵣH < 0');

    // Xác nhận renderChem3DScene vẽ giản đồ enthalpy ở cả tỏa nhiệt (20) và thu nhiệt (80) không ném ReferenceError
    const drawnTexts = [];
    const mockCtx = {
      save() {}, restore() {}, beginPath() {}, moveTo() {}, lineTo() {}, bezierCurveTo() {},
      stroke() {}, fill() {}, closePath() {}, setLineDash() {}, translate() {}, rotate() {},
      clearRect() {}, fillRect() {}, strokeRect() {}, rect() {}, roundRect() {}, arc() {}, setTransform() {}, scale() {},
      createLinearGradient: () => ({ addColorStop() {} }),
      createRadialGradient: () => ({ addColorStop() {} }),
      measureText: (txt) => ({ width: String(txt || '').length * 7 }),
      fillText: (txt) => drawnTexts.push(String(txt || '')),
    };
    const makeCanvas = (w, h) => ({
      width: w,
      height: h,
      getBoundingClientRect: () => ({ width: w, height: h }),
      getContext: () => mockCtx,
    });
    expect(() => renderChem3DScene(makeCanvas(640, 380), model, { sliderVal: 20 })).not.toThrow();
    expect(() => renderChem3DScene(makeCanvas(340, 300), model, { sliderVal: 80 })).not.toThrow();
    expect(drawnTexts.join(' ')).toContain('Chất đầu');
    expect(drawnTexts.join(' ')).toContain('Sản phẩm');
  });

  it('3. Cả 3 muối rắn NaCl, NaBr, NaI trong HinhMuoiVoiAcidSvg đều tô trắng và I₂ ghi "hơi tím"', () => {
    const view = render(<HinhMuoiVoiAcidSvg />);
    const svg = view.getByTestId('ch7-halide-h2so4-svg');
    const salts = ['NaCl', 'NaBr', 'NaI'];
    for (const salt of salts) {
      const el = svg.querySelector(`[data-salt-solid="${salt}"]`);
      expect(el).toBeTruthy();
      expect((el.getAttribute('fill') || '').toUpperCase()).toBe('#FFFFFF');
    }
    expect(svg.textContent).toContain('hơi tím');
    expect(svg.textContent).not.toContain('hơi tím đen');
  });

  it('4. Mẫu C₂H₅OH ··· H₂O (hbond_etoh_h2o) có đúng 1 phân tử nước và 1 phân tử ethanol', () => {
    const preset = HBOND_PRESETS.find((p) => p.id === 'hbond_etoh_h2o');
    expect(preset).toBeTruthy();

    const scaffold = preset.scaffold();
    const scaffoldMols = splitCovalentComponents(scaffold.nodes, scaffold.edges);
    expect(scaffoldMols.length).toBe(2);

    const waterMols = scaffoldMols.filter(
      (mol) =>
        mol.length === 3 &&
        mol.filter((a) => a.el === 'O').length === 1 &&
        mol.filter((a) => a.el === 'H').length === 2,
    );
    const ethanolMols = scaffoldMols.filter(
      (mol) =>
        mol.length === 9 &&
        mol.filter((a) => a.el === 'C').length === 2 &&
        mol.filter((a) => a.el === 'O').length === 1 &&
        mol.filter((a) => a.el === 'H').length === 6,
    );
    expect(waterMols.length).toBe(1);
    expect(ethanolMols.length).toBe(1);

    const sample = preset.sample();
    const sampleMols = splitCovalentComponents(sample.nodes, sample.edges);
    expect(sampleMols.length).toBe(2);
    expect(sample.edges.filter((e) => e.type === 'hbond').length).toBeGreaterThanOrEqual(1);
    expect(preset.validate(sample.nodes, sample.edges).ok).toBe(true);
  });
});
