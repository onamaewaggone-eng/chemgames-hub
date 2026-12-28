// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, afterEach } from 'vitest';
import { render, fireEvent, cleanup } from '@testing-library/react';
import { ATOM_PALETTE, LUC } from '../config/chemVisualPalette';
import { CHEM_3D_BY_ID } from '../data/chem3dCatalog';
import { getInitialCameraForModel, renderChem3DScene } from '../utils/chem3dRenderer';
import { HBondLine, VdwLine, GuideLine } from '../components/shared/ChemSvgPrimitives';
import { HinhHaiLucSvg, HinhVdwSvg } from '../components/shared/Grade10TheoryDiagrams';
import { IntermolecularTheoryPanel } from '../components/games/IntermolecularGame';

afterEach(() => cleanup());

describe('hinh 2.1 — Quy ước nét LUC, Van der Waals 3 bước & Mạng nước 3D', () => {
  it('1.3b Quy ước nét LUC.hb (đỏ dày), LUC.vdw (xanh dương mảnh), LUC.khung (tím mảnh) khớp hinh-mau-2.js ở cả 2D và 3D', () => {
    expect(LUC.hb).toEqual({ mau: '#D61F1F', day: 4.5, dut: '8 6' });
    expect(LUC.vdw).toEqual({ mau: '#1D4ED8', day: 2.4, dut: '5 5' });
    expect(LUC.khung).toEqual({ mau: '#7C5CBF', day: 2, dut: '6 6' });
    expect(LUC.hb.day).toBeGreaterThan(LUC.vdw.day);

    // Kiểm tra 2D primitives
    const { container } = render(
      <svg viewBox="0 0 200 100">
        <HBondLine x1={10} y1={20} x2={190} y2={20} />
        <VdwLine x1={10} y1={50} x2={190} y2={50} />
        <GuideLine x1={10} y1={80} x2={190} y2={80} />
      </svg>,
    );
    const hbPath = container.querySelector('path[data-force-kind="hb"]');
    const vdwPath = container.querySelector('path[data-force-kind="vdw"]');
    const khungPath = container.querySelector('path[data-force-kind="khung"]');
    expect(hbPath.getAttribute('stroke')).toBe(LUC.hb.mau);
    expect(hbPath.getAttribute('stroke-dasharray')).toBe(LUC.hb.dut);
    expect(Number(hbPath.getAttribute('stroke-width'))).toBe(LUC.hb.day);
    expect(vdwPath.getAttribute('stroke')).toBe(LUC.vdw.mau);
    expect(vdwPath.getAttribute('stroke-dasharray')).toBe(LUC.vdw.dut);
    expect(Number(vdwPath.getAttribute('stroke-width'))).toBe(LUC.vdw.day);
    expect(khungPath.getAttribute('stroke')).toBe(LUC.khung.mau);
    expect(khungPath.getAttribute('stroke-dasharray')).toBe(LUC.khung.dut);

    // Kiểm tra 3D renderer gọi đúng màu LUC.hb, LUC.vdw, LUC.khung với lineCap = 'butt'
    const recordedStrokes = [];
    const mockCtx = {
      save() {}, restore() {}, clearRect() {}, beginPath() {}, closePath() {},
      moveTo() {}, lineTo() {}, arc() {}, ellipse() {}, fill() {}, fillRect() {}, fillText() {},
      measureText: () => ({ width: 10 }),
      createLinearGradient: () => ({ addColorStop() {} }),
      createRadialGradient: () => ({ addColorStop() {} }),
      setTransform() {}, scale() {}, translate() {}, rotate() {}, roundRect() {},
      _dash: [],
      setLineDash(d) { this._dash = [...d]; },
      stroke() {
        recordedStrokes.push({
          strokeStyle: this.strokeStyle,
          lineWidth: this.lineWidth,
          lineCap: this.lineCap,
          dash: [...this._dash],
        });
      },
    };
    const fakeCanvas = {
      width: 400, height: 320,
      clientWidth: 400, clientHeight: 320,
      getBoundingClientRect: () => ({ width: 400, height: 320 }),
      getContext: () => mockCtx,
    };

    renderChem3DScene(fakeCanvas, CHEM_3D_BY_ID.hbond_h2o_network, { rotX: 0.4, rotY: 2.75, zoom: 1.2 });
    expect(recordedStrokes.some((s) => s.strokeStyle === LUC.hb.mau && s.lineCap === 'butt' && s.dash.length === 2)).toBe(true);
    expect(recordedStrokes.some((s) => s.strokeStyle === LUC.khung.mau && s.lineCap === 'butt' && s.dash.length === 2)).toBe(true);

    recordedStrokes.length = 0;
    renderChem3DScene(fakeCanvas, CHEM_3D_BY_ID.vdw_hcl, { rotX: 0.2, rotY: 0.5, zoom: 1 });
    expect(recordedStrokes.some((s) => s.strokeStyle === LUC.vdw.mau && s.lineCap === 'butt' && s.dash.length === 2)).toBe(true);
  });

  it('2.1 Ở mỗi nút van der Waals, hình và chữ khớp 100% với nút đang chọn; có HinhHaiLuc và 3D Pentane/Neopentane', () => {
    const view = render(<IntermolecularTheoryPanel onStartPractice={() => {}} soundEnabled={false} />);

    // Mặc định mở ở bước 1
    expect(view.getByTestId('svg-vdw-nature-general').getAttribute('data-vdw-step')).toBe('0');
    expect(view.getByTestId('svg-vdw-nature-general').textContent).toContain('1. Electron phân bố đều');
    expect(view.getByTestId('vdw-step-caption').textContent).toContain('Bước 1');

    // Bước 2
    fireEvent.click(view.getByTestId('vdw-nature-state-shifted'));
    expect(view.getByTestId('svg-vdw-nature-general').getAttribute('data-vdw-step')).toBe('1');
    expect(view.getByTestId('svg-vdw-nature-general').textContent).toContain('2. Electron dồn sang một bên');
    expect(view.getByTestId('vdw-step-caption').textContent).toContain('Bước 2');

    // Bước 3
    fireEvent.click(view.getByTestId('vdw-nature-mode-general'));
    expect(view.getByTestId('svg-vdw-nature-general').getAttribute('data-vdw-step')).toBe('2');
    expect(view.getByTestId('svg-vdw-nature-general').textContent).toContain('3. Đầu δ− hút đầu δ+');
    expect(view.getByTestId('vdw-step-caption').textContent).toContain('Bước 3');
    expect(view.getByTestId('vdw-attraction-lines')).toBeTruthy();

    // Không còn thanh tự chạy hay nút He vs Xe thừa
    expect(view.queryByTestId('vdw-loop-controls')).toBeNull();
    expect(view.queryByTestId('vdw-nature-mode-he_xe')).toBeNull();

    // Có đủ 3 thẻ bên dưới (HCl, He/Xe, 3D Pentane/Neopentane) và HinhHaiLuc
    expect(view.getByTestId('inter-theory-luongcuc-svg')).toBeTruthy();
    expect(view.getByTestId('inter-theory-hexe-svg')).toBeTruthy();
    expect(view.getByTestId('inter-vdw-pentane-3d')).toBeTruthy();
    expect(view.getByTestId('inter-theory-hailuc-svg')).toBeTruthy();

    // HinhHaiLuc chứa đồng thời nét đỏ dày (hb) và xanh dương mảnh (vdw)
    const haiLuc = view.getByTestId('inter-theory-hailuc-svg');
    expect(haiLuc.querySelector('path[data-force-kind="hb"]')?.getAttribute('stroke')).toBe(LUC.hb.mau);
    expect(haiLuc.querySelector('path[data-force-kind="vdw"]')?.getAttribute('stroke')).toBe(LUC.vdw.mau);
  });

  it('2.2 Mạng nước mở bằng khung 3D xoay được (3 nút Nước đá / HF / Ethanol và nước), không còn hình phẳng; mẫu Nước có 4 số 1–4 và 6 cạnh dựng hình tím nối 4 O ngoài', () => {
    expect(ATOM_PALETTE.so).toBeTruthy();
    const net = CHEM_3D_BY_ID.hbond_h2o_network;
    const cam = getInitialCameraForModel(net);
    expect(cam.rotX).toBeCloseTo(0.4, 2);
    expect(cam.rotY).toBeCloseTo(2.75, 2);
    expect(cam.zoom).toBeCloseTo(1.2, 2);

    // 4 hạt đánh số 1, 2, 3, 4
    const numAtoms = net.atoms.filter((a) => a.el === 'so');
    expect(numAtoms.map((a) => a.label)).toEqual(['1', '2', '3', '4']);

    // 4 O ngoài -> đúng C(4,2) = 6 cạnh tím ('khung'), không đi vào O trung tâm (index 0)
    const outerOIndices = net.atoms
      .map((a, idx) => (a.el === 'O' && idx !== 0 ? idx : -1))
      .filter((idx) => idx >= 0);
    expect(outerOIndices).toHaveLength(4);
    const khungEdges = net.bonds.filter((b) => b.order === 'khung');
    expect(khungEdges).toHaveLength(6);
    for (const e of khungEdges) {
      expect(e.a).not.toBe(0);
      expect(e.b).not.toBe(0);
      expect(outerOIndices).toContain(e.a);
      expect(outerOIndices).toContain(e.b);
    }

    // UI mở bằng khung 3D xoay được và không còn hình phẳng svg-h2o-tetrahedral
    const view = render(<IntermolecularTheoryPanel onStartPractice={() => {}} soundEnabled={false} initialExpanded={{ waterNet: true }} />);
    expect(view.getByTestId('inter-water-network-3d')).toBeTruthy();
    expect(view.queryByTestId('svg-h2o-tetrahedral')).toBeNull();
    expect(view.getByTestId('inter-water-network-3d').textContent).toContain('Nét tím là đường dựng hình, không phải liên kết');
  });
});
