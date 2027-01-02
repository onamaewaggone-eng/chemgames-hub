import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Plus, Minus, Maximize2, X } from '../Icons';

export const MIN_SVG_ZOOM = 0.5;
export const MAX_SVG_ZOOM = 2.5;

export function clampZoom(z, min = MIN_SVG_ZOOM, max = MAX_SVG_ZOOM) {
  return Math.max(min, Math.min(max, Math.round(z * 100) / 100));
}

/**
 * Giữ khung nhìn (panX, panY) luôn nằm trong hình chữ nhật nhỏ nhất bao quanh khung gốc
 * (0, 0, baseWidth, baseHeight) và mọi nguyên tử cộng lề padding (mặc định 68).
 * Nếu khung nhìn lớn hơn vùng bao thì đặt giữa.
 */
export function clampPanToBounds({
  panX = 0,
  panY = 0,
  zoom = 1,
  baseWidth = 600,
  baseHeight = 420,
  nodes = null,
  padding = 68,
}) {
  const bw = Math.max(1, Number(baseWidth) || 600);
  const bh = Math.max(1, Number(baseHeight) || 420);
  const z = Math.max(0.1, Number(zoom) || 1);

  let minX = 0;
  let minY = 0;
  let maxX = bw;
  let maxY = bh;

  if (Array.isArray(nodes)) {
    for (const n of nodes) {
      if (n && Number.isFinite(n.x) && Number.isFinite(n.y)) {
        if (n.x - padding < minX) minX = n.x - padding;
        if (n.x + padding > maxX) maxX = n.x + padding;
        if (n.y - padding < minY) minY = n.y - padding;
        if (n.y + padding > maxY) maxY = n.y + padding;
      }
    }
  }

  const viewW = bw / z;
  const viewH = bh / z;
  const regionW = maxX - minX;
  const regionH = maxY - minY;

  const clampedX =
    viewW >= regionW
      ? minX + (regionW - viewW) / 2
      : Math.max(minX, Math.min(maxX - viewW, panX));
  const clampedY =
    viewH >= regionH
      ? minY + (regionH - viewH) / 2
      : Math.max(minY, Math.min(maxY - viewH, panY));

  return { panX: clampedX, panY: clampedY };
}

/**
 * Quy đổi tọa độ con trỏ màn hình (clientX, clientY) sang tọa độ thực trên hệ trục SVG
 * thông qua ma trận nghịch đảo getScreenCTM().inverse() (chuẩn vector khi đang Zoom / Pan).
 */
export function clientToSvgPoint(svgEl, clientX, clientY) {
  if (!svgEl) return { x: clientX, y: clientY };

  if (typeof svgEl.createSVGPoint === 'function' && typeof svgEl.getScreenCTM === 'function') {
    try {
      const ctm = svgEl.getScreenCTM();
      if (ctm) {
        const pt = svgEl.createSVGPoint();
        pt.x = clientX;
        pt.y = clientY;
        const world = pt.matrixTransform(ctm.inverse());
        if (Number.isFinite(world.x) && Number.isFinite(world.y)) {
          return { x: world.x, y: world.y };
        }
      }
    } catch {
      // Fallback sang tính toán trực tiếp theo viewBox bên dưới
    }
  }

  const rect = svgEl.getBoundingClientRect?.();
  const vb = svgEl.viewBox?.baseVal;
  if (rect && rect.width > 0 && rect.height > 0 && vb && vb.width > 0 && vb.height > 0) {
    return {
      x: vb.x + ((clientX - rect.left) / rect.width) * vb.width,
      y: vb.y + ((clientY - rect.top) / rect.height) * vb.height,
    };
  }

  return {
    x: clientX - (rect?.left || 0),
    y: clientY - (rect?.top || 0),
  };
}

/**
 * Hook dùng chung quản lý Zoom (50% - 250%) & Pan động trên viewBox của SVG.
 */
export function useSvgZoomPan({
  baseWidth = 600,
  baseHeight = 420,
  minZoom = MIN_SVG_ZOOM,
  maxZoom = MAX_SVG_ZOOM,
  svgRef: externalSvgRef,
  wheelTargetRef: externalWheelRef,
  cuonTrang = false,
  clampNodes = null,
} = {}) {
  const internalSvgRef = useRef(null);
  const svgRef = externalSvgRef || internalSvgRef;
  const wheelRef = externalWheelRef || svgRef;

  const [viewState, setViewState] = useState({ zoom: 1, panX: 0, panY: 0 });
  const [spacePressed, setSpacePressed] = useState(false);
  const stateRef = useRef(viewState);
  stateRef.current = viewState;

  const sizeRef = useRef({ baseWidth, baseHeight });
  sizeRef.current = { baseWidth, baseHeight };

  const clampNodesRef = useRef(clampNodes);
  clampNodesRef.current = clampNodes;

  const applyClampIfNeeded = useCallback(
    (nextState, explicitNodes = undefined) => {
      if (!cuonTrang) return nextState;
      const { baseWidth: bw, baseHeight: bh } = sizeRef.current;
      const targetNodes = explicitNodes !== undefined ? explicitNodes : clampNodesRef.current;
      const clamped = clampPanToBounds({
        panX: nextState.panX,
        panY: nextState.panY,
        zoom: nextState.zoom,
        baseWidth: bw,
        baseHeight: bh,
        nodes: targetNodes,
        padding: 68,
      });
      return { zoom: nextState.zoom, panX: clamped.panX, panY: clamped.panY };
    },
    [cuonTrang],
  );

  // Theo dõi phím Space để hỗ trợ Space + Kéo (Pan) trên các bảng vẽ tương tác mà không bị cuộn trang
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.code !== 'Space') return;
      const activeEl = document.activeElement;
      const tag = activeEl?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON' || activeEl?.isContentEditable) return;
      e.preventDefault();
      setSpacePressed(true);
    };
    const onKeyUp = (e) => {
      if (e.code === 'Space') setSpacePressed(false);
    };
    const onBlur = () => setSpacePressed(false);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, []);

  // Tương tác Touchpad / Chuột chuẩn Figma/Canvas:
  // - Mặc định vuốt 2 ngón Touchpad / lăn chuột (không giữ Ctrl/Cmd): Kéo vùng nhìn (Pan theo deltaX, deltaY) — KHÔNG tự động Zoom.
  // - Chỉ kích hoạt Phóng to / Thu nhỏ (Zoom) khi giữ Ctrl/Cmd + cuộn chuột hoặc thao tác chụm/mở 2 ngón pinch-to-zoom (e.ctrlKey === true).
  useEffect(() => {
    const el = wheelRef.current;
    if (!el) return;

    const handleWheel = (e) => {
      if (cuonTrang) {
        // Khi bật cuonTrang: lăn chuột thường để trang tự cuộn; Ctrl/Cmd + cuộn chỉ chặn phóng to trình duyệt, không đổi tỉ lệ
        if (e.ctrlKey || e.metaKey) {
          e.preventDefault();
        }
        return;
      }

      e.preventDefault();
      e.stopPropagation();

      const { baseWidth: bw, baseHeight: bh } = sizeRef.current;
      const cur = stateRef.current;
      const svgEl = svgRef.current || el;
      const rect = svgEl.getBoundingClientRect();
      const curW = bw / cur.zoom;
      const curH = bh / cur.zoom;

      // 1. Chế độ ZOOM: giữ phím Ctrl/Cmd hoặc pinch-to-zoom trên Touchpad (trình duyệt phát e.ctrlKey === true)
      if (e.ctrlKey || e.metaKey) {
        if (e.deltaY === 0) return;
        const absDy = Math.abs(e.deltaY);
        let rawTargetZoom;
        if (e.deltaMode === 0 && absDy < 40) {
          const factor = Math.exp(-e.deltaY * 0.012);
          const candidate = cur.zoom * factor;
          const minStep = e.deltaY < 0 ? 0.01 : -0.01;
          rawTargetZoom = Math.abs(candidate - cur.zoom) < 0.01 ? cur.zoom + minStep : candidate;
        } else {
          const factor = e.deltaY < 0 ? 1.14 : 1 / 1.14;
          rawTargetZoom = cur.zoom * factor;
        }

        const nextZoom = clampZoom(rawTargetZoom, minZoom, maxZoom);
        if (nextZoom === cur.zoom) return;

        const nextW = bw / nextZoom;
        const nextH = bh / nextZoom;

        let fx = 0.5;
        let fy = 0.5;
        if (rect.width > 0 && rect.height > 0) {
          fx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
          fy = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
        }

        const anchorWorldX = cur.panX + fx * curW;
        const anchorWorldY = cur.panY + fy * curH;

        setViewState({
          zoom: nextZoom,
          panX: anchorWorldX - fx * nextW,
          panY: anchorWorldY - fy * nextH,
        });
        return;
      }

      // 2. Chế độ PAN mặc định: vuốt 2 ngón trên Touchpad hoặc cuộn chuột thông thường (Shift + cuộn chuột = kéo ngang)
      const modeMultiplier = e.deltaMode === 1 ? 18 : e.deltaMode === 2 ? 320 : 1;
      const rawDx = e.shiftKey && e.deltaX === 0 ? e.deltaY : e.deltaX;
      const rawDy = e.shiftKey && e.deltaX === 0 ? 0 : e.deltaY;
      const dxPx = rawDx * modeMultiplier;
      const dyPx = rawDy * modeMultiplier;
      if (dxPx === 0 && dyPx === 0) return;

      const rW = rect.width || bw;
      const rH = rect.height || bh;
      setViewState((prev) => {
        const vW = bw / prev.zoom;
        const vH = bh / prev.zoom;
        return {
          ...prev,
          panX: prev.panX + (dxPx / Math.max(1, rW)) * vW,
          panY: prev.panY + (dyPx / Math.max(1, rH)) * vH,
        };
      });
    };

    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, [wheelRef, svgRef, minZoom, maxZoom, cuonTrang]);

  // Khi bật cuonTrang, giữ khung nhìn luôn trong vùng hợp lệ sau khi đổi cỡ khung hoặc kéo nguyên tử
  useEffect(() => {
    if (!cuonTrang) return;
    setViewState((cur) => {
      const next = applyClampIfNeeded(cur, clampNodes);
      if (Math.abs(next.panX - cur.panX) < 0.01 && Math.abs(next.panY - cur.panY) < 0.01) {
        return cur;
      }
      return next;
    });
  }, [cuonTrang, baseWidth, baseHeight, clampNodes, applyClampIfNeeded]);

  const zoomAroundCenter = useCallback(
    (targetZoom) => {
      const { baseWidth: bw, baseHeight: bh } = sizeRef.current;
      setViewState((cur) => {
        const nextZoom = clampZoom(targetZoom, minZoom, maxZoom);
        const curW = bw / cur.zoom;
        const curH = bh / cur.zoom;
        const nextW = bw / nextZoom;
        const nextH = bh / nextZoom;
        const cx = cur.panX + curW / 2;
        const cy = cur.panY + curH / 2;
        return applyClampIfNeeded({
          zoom: nextZoom,
          panX: cx - nextW / 2,
          panY: cy - nextH / 2,
        });
      });
    },
    [minZoom, maxZoom, applyClampIfNeeded],
  );

  const zoomIn = useCallback(() => {
    zoomAroundCenter(stateRef.current.zoom + 0.25);
  }, [zoomAroundCenter]);

  const zoomOut = useCallback(() => {
    zoomAroundCenter(stateRef.current.zoom - 0.25);
  }, [zoomAroundCenter]);

  const reset100 = useCallback(() => {
    setViewState((cur) => {
      const { baseWidth: bw, baseHeight: bh } = sizeRef.current;
      const curW = bw / cur.zoom;
      const curH = bh / cur.zoom;
      const cx = cur.panX + curW / 2;
      const cy = cur.panY + curH / 2;
      return applyClampIfNeeded({
        zoom: 1,
        panX: cx - bw / 2,
        panY: cy - bh / 2,
      });
    });
  }, [applyClampIfNeeded]);

  const fitView = useCallback(
    (nodesList = null, padding = 68) => {
      const { baseWidth: bw, baseHeight: bh } = sizeRef.current;
      if (!Array.isArray(nodesList) || nodesList.length === 0) {
        setViewState(applyClampIfNeeded({ zoom: 1, panX: 0, panY: 0 }, nodesList));
        return;
      }
      const xs = nodesList.map((n) => n.x);
      const ys = nodesList.map((n) => n.y);
      const minX = Math.min(...xs) - padding;
      const maxX = Math.max(...xs) + padding;
      const minY = Math.min(...ys) - padding;
      const maxY = Math.max(...ys) + padding;
      const boxW = Math.max(160, maxX - minX);
      const boxH = Math.max(140, maxY - minY);
      const fitZ = clampZoom(Math.min(1.25, bw / boxW, bh / boxH), minZoom, maxZoom);
      const viewW = bw / fitZ;
      const viewH = bh / fitZ;
      const cx = (minX + maxX) / 2;
      const cy = (minY + maxY) / 2;
      setViewState(
        applyClampIfNeeded(
          {
            zoom: fitZ,
            panX: cx - viewW / 2,
            panY: cy - viewH / 2,
          },
          nodesList,
        ),
      );
    },
    [minZoom, maxZoom, applyClampIfNeeded],
  );

  const panByClientDelta = useCallback(
    (dxPx, dyPx) => {
      const svgEl = svgRef.current;
      const rect = svgEl?.getBoundingClientRect();
      const { baseWidth: bw, baseHeight: bh } = sizeRef.current;
      const rW = rect?.width || bw;
      const rH = rect?.height || bh;
      setViewState((cur) => {
        const viewW = bw / cur.zoom;
        const viewH = bh / cur.zoom;
        return applyClampIfNeeded({
          ...cur,
          panX: cur.panX - (dxPx / Math.max(1, rW)) * viewW,
          panY: cur.panY - (dyPx / Math.max(1, rH)) * viewH,
        });
      });
    },
    [svgRef, applyClampIfNeeded],
  );

  const toWorldPoint = useCallback(
    (clientX, clientY) => clientToSvgPoint(svgRef.current, clientX, clientY),
    [svgRef],
  );

  const viewW = baseWidth / viewState.zoom;
  const viewH = baseHeight / viewState.zoom;
  const viewBox = `${viewState.panX.toFixed(2)} ${viewState.panY.toFixed(2)} ${viewW.toFixed(2)} ${viewH.toFixed(2)}`;
  const zoomPercent = Math.round(viewState.zoom * 100);

  return {
    svgRef,
    zoom: viewState.zoom,
    zoomPercent,
    panX: viewState.panX,
    panY: viewState.panY,
    viewW,
    viewH,
    viewBox,
    spacePressed,
    zoomIn,
    zoomOut,
    reset100,
    fitView,
    setViewState,
    panByClientDelta,
    toWorldPoint,
  };
}

/**
 * Cụm nút nổi điều khiển Zoom & Vừa khung ở góc dưới phải khung SVG.
 */
export function SvgZoomControls({
  zoomPercent,
  onZoomOut,
  onReset100,
  onZoomIn,
  onFitView,
  minPercent = 50,
  maxPercent = 250,
  hideWheelHint = false,
  className = '',
  testId = 'svg-zoom-controls',
}) {
  return (
    <div
      data-testid={testId}
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
      className={`inline-flex items-center gap-0.5 bg-white/95 backdrop-blur-xs border border-slate-200 rounded-xl px-1.5 py-1 shadow-sm text-[11px] font-extrabold text-slate-700 select-none ${className}`}
    >
      <button
        type="button"
        data-testid={`${testId}-out`}
        onClick={onZoomOut}
        disabled={zoomPercent <= minPercent}
        title={hideWheelHint ? 'Thu nhỏ -25%' : 'Thu nhỏ -25% (hoặc giữ Ctrl + cuộn chuột)'}
        className="w-6 h-6 rounded-lg hover:bg-slate-100 disabled:opacity-35 flex items-center justify-center cursor-pointer"
      >
        <Minus className="w-3.5 h-3.5" />
      </button>
      <button
        type="button"
        data-testid={`${testId}-pct`}
        onClick={onReset100}
        title="Đặt về tỉ lệ 100%"
        className="px-1.5 h-6 rounded-lg hover:bg-slate-100 tabular-nums text-[#1B263B] cursor-pointer"
      >
        {zoomPercent}%
      </button>
      <button
        type="button"
        data-testid={`${testId}-in`}
        onClick={onZoomIn}
        disabled={zoomPercent >= maxPercent}
        title={hideWheelHint ? 'Phóng to +25%' : 'Phóng to +25% (hoặc giữ Ctrl + cuộn chuột)'}
        className="w-6 h-6 rounded-lg hover:bg-slate-100 disabled:opacity-35 flex items-center justify-center cursor-pointer"
      >
        <Plus className="w-3.5 h-3.5" />
      </button>
      <span className="w-px h-3.5 bg-slate-200 mx-0.5" />
      <button
        type="button"
        data-testid={`${testId}-fit`}
        onClick={onFitView}
        title="Căn giữa và vừa khít khung nhìn"
        className="px-2 h-6 rounded-lg bg-slate-100 hover:bg-[#1B263B] hover:text-white text-[#1B263B] transition cursor-pointer"
      >
        Vừa khung
      </button>
    </div>
  );
}

/**
 * Khung SVG chỉ đọc/tương tác trực quan cho Module 6 (hỗ trợ sẵn cuộn chuột Zoom 50–250%, kéo Pan và mở Modal toàn màn hình).
 */
function InnerPanZoomSvg({
  baseWidth,
  baseHeight,
  svgClassName = 'w-full h-auto',
  testId = 'zoomable-svg',
  resetKey = '',
  topRightAction = null,
  children,
}) {
  const zp = useSvgZoomPan({ baseWidth, baseHeight });
  const dragRef = useRef(null);
  const [panning, setPanning] = useState(false);

  useEffect(() => {
    zp.fitView();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetKey, baseWidth, baseHeight]);

  const handlePointerDown = (e) => {
    if (e.button === 2) return;
    if (e.target?.closest?.('button, a, input, select')) return;
    dragRef.current = { lastX: e.clientX, lastY: e.clientY };
    setPanning(true);
    try {
      e.currentTarget.setPointerCapture?.(e.pointerId);
    } catch {
      // Ignore synthetic events in headless automation
    }
  };

  const handlePointerMove = (e) => {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.lastX;
    const dy = e.clientY - dragRef.current.lastY;
    dragRef.current = { lastX: e.clientX, lastY: e.clientY };
    if (dx !== 0 || dy !== 0) {
      zp.panByClientDelta(dx, dy);
    }
  };

  const handlePointerUp = () => {
    dragRef.current = null;
    setPanning(false);
  };

  return (
    <div className="relative w-full flex flex-col items-center justify-center select-none touch-none">
      {topRightAction && (
        <div className="w-full flex justify-end mb-1.5">
          {topRightAction}
        </div>
      )}
      <svg
        ref={zp.svgRef}
        data-testid={testId}
        viewBox={zp.viewBox}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className={`${svgClassName} ${panning ? 'cursor-grabbing' : 'cursor-grab'}`}
      >
        {typeof children === 'function' ? children(zp) : children}
      </svg>
      <div className="w-full flex justify-end mt-1.5 pr-1">
        <SvgZoomControls
          testId={`${testId}-controls`}
          zoomPercent={zp.zoomPercent}
          onZoomOut={zp.zoomOut}
          onReset100={zp.reset100}
          onZoomIn={zp.zoomIn}
          onFitView={() => zp.fitView()}
        />
      </div>
    </div>
  );
}

export function ZoomableSvgFrame({
  baseWidth = 520,
  baseHeight = 200,
  svgClassName = 'w-full max-w-xl h-auto',
  modalSvgClassName = 'w-full max-h-[68vh] h-auto',
  containerClassName = 'bg-slate-50 border border-slate-200 rounded-2xl p-3 sm:p-4 w-full',
  title = 'Hình minh họa Orbital & Phân tử',
  subtitle = '',
  enableModal = true,
  resetKey = '',
  testId = 'hyb-svg',
  modalFooter = null,
  children,
}) {
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    if (!modalOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setModalOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [modalOpen]);

  return (
    <>
      <div className={containerClassName}>
        <InnerPanZoomSvg
          baseWidth={baseWidth}
          baseHeight={baseHeight}
          svgClassName={svgClassName}
          testId={testId}
          resetKey={resetKey}
          topRightAction={
            enableModal ? (
              <button
                type="button"
                data-testid={`${testId}-fullscreen-btn`}
                onClick={() => setModalOpen(true)}
                title="Phóng to toàn màn hình để trình chiếu giảng bài"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/95 hover:bg-[#1B263B] hover:text-white text-slate-700 border border-slate-200 shadow-xs text-[11px] font-extrabold transition cursor-pointer"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Phóng to</span>
              </button>
            ) : null
          }
        >
          {children}
        </InnerPanZoomSvg>
      </div>

      {modalOpen && (
        <div
          data-testid={`${testId}-modal`}
          onClick={() => setModalOpen(false)}
          className="fixed inset-0 z-50 bg-slate-900/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden"
          >
            <div className="bg-[#1B263B] text-white px-5 py-3.5 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-sm sm:text-base font-extrabold truncate">{title}</div>
                {subtitle && <div className="text-xs text-slate-300 truncate">{subtitle}</div>}
              </div>
              <button
                type="button"
                data-testid={`${testId}-modal-close`}
                onClick={() => setModalOpen(false)}
                title="Đóng (Esc)"
                className="p-2 rounded-xl bg-white/15 hover:bg-red-500 text-white cursor-pointer transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-50 flex flex-col items-center justify-center">
              <div className="w-full bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
                <InnerPanZoomSvg
                  baseWidth={baseWidth}
                  baseHeight={baseHeight}
                  svgClassName={modalSvgClassName}
                  testId={`${testId}-modal-svg`}
                  resetKey={`${resetKey}_modal`}
                >
                  {children}
                </InnerPanZoomSvg>
              </div>
              {modalFooter && <div className="w-full mt-3">{modalFooter}</div>}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
