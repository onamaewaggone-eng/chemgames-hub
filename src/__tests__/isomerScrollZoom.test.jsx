// @vitest-environment jsdom
import React, { useRef } from 'react';
import { describe, it, expect, afterEach } from 'vitest';
import { render, fireEvent, cleanup, act } from '@testing-library/react';
import { useSvgZoomPan, clampPanToBounds } from '../components/shared/ZoomableSvg';

function ZoomPanHarness({ cuonTrang = false, nodes = null, baseWidth = 600, baseHeight = 400 }) {
  const wrapRef = useRef(null);
  const svgRef = useRef(null);
  const zp = useSvgZoomPan({
    baseWidth,
    baseHeight,
    svgRef,
    wheelTargetRef: wrapRef,
    cuonTrang,
    clampNodes: nodes,
  });
  return (
    <div ref={wrapRef} data-testid="wrap">
      <svg ref={svgRef} viewBox={zp.viewBox} data-testid="svg" />
      <span data-testid="zoom">{zp.zoomPercent}</span>
      <span data-testid="pan">{`${Math.round(zp.panX)},${Math.round(zp.panY)}`}</span>
      <button type="button" data-testid="in" onClick={zp.zoomIn}>+</button>
      <button type="button" data-testid="out" onClick={zp.zoomOut}>-</button>
      <button type="button" data-testid="pan-far" onClick={() => zp.panByClientDelta(-5000, -5000)}>pan-far</button>
      <button type="button" data-testid="pan-neg" onClick={() => zp.panByClientDelta(5000, 5000)}>pan-neg</button>
    </div>
  );
}

describe('PHẦN 2: Khung vẽ CTCT & Đồng phân — cuonTrang & giữ hình trong khung', () => {
  afterEach(() => cleanup());

  it('1. Khi cuonTrang = true: lăn chuột thường không preventDefault và không đổi pan/zoom; Ctrl+cuộn chỉ preventDefault, không đổi tỉ lệ', () => {
    const { getByTestId } = render(<ZoomPanHarness cuonTrang />);
    const wrap = getByTestId('wrap');

    const normalWheel = new WheelEvent('wheel', { deltaY: 120, cancelable: true, bubbles: true });
    act(() => { wrap.dispatchEvent(normalWheel); });
    expect(normalWheel.defaultPrevented).toBe(false);
    expect(getByTestId('zoom').textContent).toBe('100');
    expect(getByTestId('pan').textContent).toBe('0,0');

    const ctrlWheel = new WheelEvent('wheel', { deltaY: -120, ctrlKey: true, cancelable: true, bubbles: true });
    act(() => { wrap.dispatchEvent(ctrlWheel); });
    expect(ctrlWheel.defaultPrevented).toBe(true);
    expect(getByTestId('zoom').textContent).toBe('100');

    // Phóng to bằng nút + vẫn hoạt động bình thường
    fireEvent.click(getByTestId('in'));
    expect(getByTestId('zoom').textContent).toBe('125');
  });

  it('2. Khi cuonTrang = false (mặc định cho Lewis & Lai hóa): lăn chuột vẫn preventDefault & pan/Ctrl+zoom như cũ', () => {
    const { getByTestId } = render(<ZoomPanHarness cuonTrang={false} />);
    const wrap = getByTestId('wrap');

    const normalWheel = new WheelEvent('wheel', { deltaY: 100, cancelable: true, bubbles: true });
    act(() => { wrap.dispatchEvent(normalWheel); });
    expect(normalWheel.defaultPrevented).toBe(true);
    expect(getByTestId('pan').textContent).not.toBe('0,0');

    const ctrlWheel = new WheelEvent('wheel', { deltaY: -120, ctrlKey: true, cancelable: true, bubbles: true });
    act(() => { wrap.dispatchEvent(ctrlWheel); });
    expect(ctrlWheel.defaultPrevented).toBe(true);
    expect(Number(getByTestId('zoom').textContent)).toBeGreaterThan(100);
  });

  it('3. clampPanToBounds giữ khung nhìn luôn trong vùng hợp lệ (khung gốc + mọi nguyên tử lề 68) và đặt giữa khi khung nhìn lớn hơn vùng', () => {
    // Zoom 200% (viewW = 300, viewH = 200) trên khung 600x400 không có nguyên tử -> panX trong [0, 300], panY trong [0, 200]
    expect(clampPanToBounds({ panX: -500, panY: -500, zoom: 2, baseWidth: 600, baseHeight: 400 })).toEqual({ panX: 0, panY: 0 });
    expect(clampPanToBounds({ panX: 999, panY: 999, zoom: 2, baseWidth: 600, baseHeight: 400 })).toEqual({ panX: 300, panY: 200 });

    // Zoom 50% (viewW = 1200 > 600) -> đặt giữa (-300, -200)
    expect(clampPanToBounds({ panX: 400, panY: -100, zoom: 0.5, baseWidth: 600, baseHeight: 400 })).toEqual({ panX: -300, panY: -200 });

    // Có nguyên tử ở (700, 500) -> vùng mở rộng tới maxX = 768, maxY = 568
    expect(clampPanToBounds({
      panX: 999,
      panY: 999,
      zoom: 2,
      baseWidth: 600,
      baseHeight: 400,
      nodes: [{ x: 700, y: 500 }],
    })).toEqual({ panX: 768 - 300, panY: 568 - 200 });

    // Kéo thật trong hook với cuonTrang = true sau khi phóng to 200%: không trôi khỏi [0, 300]
    const { getByTestId } = render(<ZoomPanHarness cuonTrang baseWidth={600} baseHeight={400} />);
    fireEvent.click(getByTestId('in'));
    fireEvent.click(getByTestId('in'));
    fireEvent.click(getByTestId('in'));
    fireEvent.click(getByTestId('in')); // 200%
    expect(getByTestId('zoom').textContent).toBe('200');
    fireEvent.click(getByTestId('pan-far'));
    expect(getByTestId('pan').textContent).toBe('300,200');
    fireEvent.click(getByTestId('pan-neg'));
    expect(getByTestId('pan').textContent).toBe('0,0');
  });
});
