import React, { useEffect, useRef, useState } from 'react';
import { Maximize2, Minus, Plus, RotateCcw } from '../Icons';
import { getChem3DModelById } from '../../data/chem3dCatalog';
import {
  getInitialCameraForModel,
  renderChem3DScene,
  shouldDefaultShowAxes,
} from '../../utils/chem3dRenderer';
import { useTeacherSessionInfo } from '../../utils/worksheetContext';
import ChemText from './ChemText';

function prefersReducedMotion() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Khung 3D tương tác kéo xoay trực tiếp tại chỗ (không cần mở modal, không phải ảnh tĩnh).
 * Mặc định cao 320 px ở điện thoại và 400 px ở máy tính theo chuẩn Phần 1.2.
 * Hỗ trợ thanh nút chuyển mẫu ngay trên khung (VD: Nước đá / HF / Ethanol và nước; Pentane / Neopentane).
 */
export default function InlineChem3DCanvas({
  modelId,
  models = null, // [{ id, label, caption? }]
  initialModelId = null,
  caption = '',
  showAxes: showAxesProp,
  heightClass = 'h-[320px] sm:h-[400px]',
  onOpen3D,
  testId,
  className = '',
  onModelChange,
}) {
  const hasTabs = Array.isArray(models) && models.length > 0;
  const [activeId, setActiveId] = useState(
    initialModelId || (hasTabs ? models[0].id : modelId),
  );

  // Đồng bộ khi modelId bên ngoài thay đổi (khi không dùng tabs nội bộ)
  useEffect(() => {
    if (!hasTabs && modelId) {
      setActiveId(modelId);
    }
  }, [hasTabs, modelId]);

  const activeTab = hasTabs ? models.find((m) => m.id === activeId) || models[0] : null;
  const resolvedId = hasTabs ? activeTab.id : activeId;
  const model = getChem3DModelById(resolvedId);

  const canvasRef = useRef(null);
  const teacherSession = useTeacherSessionInfo();
  const dragRef = useRef(null);
  const rafRef = useRef(null);
  const autoSpinRef = useRef(false);

  const initCam = getInitialCameraForModel(model);
  const [rot, setRot] = useState(() => ({
    rotX: initCam.rotX,
    rotY: initCam.rotY,
    rotZ: initCam.rotZ || 0,
  }));
  const [zoom, setZoom] = useState(() => initCam.zoom || 1);
  const [axesOn, setAxesOn] = useState(() =>
    typeof showAxesProp === 'boolean' ? showAxesProp : shouldDefaultShowAxes(model),
  );

  const rotRef = useRef(rot);
  rotRef.current = rot;
  const zoomRef = useRef(zoom);
  zoomRef.current = zoom;
  const axesRef = useRef(axesOn);
  axesRef.current = axesOn;

  // Khi đổi mẫu, đặt lại đúng góc nhìn & zoom ban đầu của mẫu đó
  useEffect(() => {
    const cam = getInitialCameraForModel(model);
    setRot({ rotX: cam.rotX, rotY: cam.rotY, rotZ: cam.rotZ || 0 });
    setZoom(cam.zoom || 1);
    setAxesOn(typeof showAxesProp === 'boolean' ? showAxesProp : shouldDefaultShowAxes(model));
    autoSpinRef.current = !prefersReducedMotion() && !model?.renderKind?.startsWith('sim_');
  }, [resolvedId, model, showAxesProp]);

  // Vẽ canvas + tự xoay nhẹ (dừng ngay khi người dùng chạm/kéo hoặc prefers-reduced-motion)
  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv || !model) return undefined;

    const draw = () => {
      renderChem3DScene(cv, model, {
        rotX: rotRef.current.rotX,
        rotY: rotRef.current.rotY,
        rotZ: rotRef.current.rotZ,
        zoom: zoomRef.current,
        showAxes: axesRef.current,
        sliderVal: 100,
        compact: false,
      });
    };

    draw();

    let ro = null;
    if (typeof ResizeObserver === 'function') {
      ro = new ResizeObserver(draw);
      ro.observe(cv);
    }

    let cancelled = false;
    let lastTs = 0;
    const tick = (ts) => {
      if (cancelled) return;
      if (autoSpinRef.current && !dragRef.current) {
        const dt = lastTs ? Math.min(48, ts - lastTs) : 16;
        lastTs = ts;
        rotRef.current = {
          ...rotRef.current,
          rotY: rotRef.current.rotY + dt * 0.00022,
        };
        draw();
      } else {
        lastTs = ts;
      }
      if (autoSpinRef.current) {
        rafRef.current = requestAnimationFrame(tick);
      }
    };

    if (autoSpinRef.current && typeof requestAnimationFrame === 'function') {
      rafRef.current = requestAnimationFrame(tick);
    }

    return () => {
      cancelled = true;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      ro?.disconnect();
    };
  }, [model, rot, zoom, axesOn]);

  if (!model) return null;

  const handlePointerDown = (e) => {
    autoSpinRef.current = false;
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    dragRef.current = { x: e.clientX, y: e.clientY };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore in jsdom
    }
  };

  const handlePointerMove = (e) => {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.x;
    const dy = e.clientY - dragRef.current.y;
    dragRef.current = { x: e.clientX, y: e.clientY };
    setRot((prev) => ({
      ...prev,
      rotY: prev.rotY + dx * 0.012,
      rotX: Math.max(-1.45, Math.min(1.45, prev.rotX + dy * 0.012)),
    }));
  };

  const handlePointerUp = () => {
    dragRef.current = null;
  };

  const handleReset = () => {
    autoSpinRef.current = false;
    const cam = getInitialCameraForModel(model);
    setRot({ rotX: cam.rotX, rotY: cam.rotY, rotZ: cam.rotZ || 0 });
    setZoom(cam.zoom || 1);
  };

  const handleOpenFullscreen = () => {
    if (typeof onOpen3D === 'function') {
      onOpen3D(model);
      return;
    }
    teacherSession?.onOpenChem3D?.(model);
  };

  const displayedCaption = activeTab?.caption ?? caption;

  return (
    <div
      data-testid={testId || `inline-3d-${resolvedId}`}
      data-3d-model-id={resolvedId}
      className={`rounded-2xl border border-[#CBD5E1] bg-white p-2.5 sm:p-3 space-y-2.5 ${className}`}
    >
      {/* Thanh nút chọn mẫu + điều khiển thu phóng gọn */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        {hasTabs ? (
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Chọn mô hình 3D">
            {models.map((item) => {
              const isAct = item.id === resolvedId;
              return (
                <button
                  key={item.id}
                  type="button"
                  data-testid={`inline-3d-tab-${item.id}`}
                  onClick={() => {
                    setActiveId(item.id);
                    onModelChange?.(item.id);
                  }}
                  className={`min-h-[38px] px-3 py-1.5 rounded-xl border text-[13px] font-bold cursor-pointer transition ${
                    isAct
                      ? 'bg-[#1B263B] text-white border-[#1B263B] shadow-2xs'
                      : 'bg-white text-[#1B263B] border-slate-300 hover:border-[#1B263B]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        ) : (
          <span className="text-[13px] font-semibold text-[#475569]">
            Kéo để xoay 3D
          </span>
        )}

        <div className="flex items-center gap-1 shrink-0 ml-auto">
          <button
            type="button"
            aria-label="Phóng to mô hình 3D"
            onClick={() => {
              autoSpinRef.current = false;
              setZoom((z) => Math.min(2.2, Number((z + 0.15).toFixed(2))));
            }}
            className="w-8 h-8 rounded-lg border border-slate-300 bg-white hover:border-[#1B263B] text-[#1B263B] flex items-center justify-center cursor-pointer transition"
            title="Phóng to"
          >
            <Plus className="w-4 h-4" />
          </button>
          <button
            type="button"
            aria-label="Thu nhỏ mô hình 3D"
            onClick={() => {
              autoSpinRef.current = false;
              setZoom((z) => Math.max(0.65, Number((z - 0.15).toFixed(2))));
            }}
            className="w-8 h-8 rounded-lg border border-slate-300 bg-white hover:border-[#1B263B] text-[#1B263B] flex items-center justify-center cursor-pointer transition"
            title="Thu nhỏ"
          >
            <Minus className="w-4 h-4" />
          </button>
          <button
            type="button"
            aria-label="Đặt lại góc nhìn 3D"
            onClick={handleReset}
            className="w-8 h-8 rounded-lg border border-slate-300 bg-white hover:border-[#1B263B] text-[#1B263B] flex items-center justify-center cursor-pointer transition"
            title="Đặt lại góc nhìn"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          {(onOpen3D || teacherSession?.onOpenChem3D) && (
            <button
              type="button"
              aria-label="Mở khung 3D toàn màn hình"
              onClick={handleOpenFullscreen}
              className="h-8 px-2.5 rounded-lg border border-slate-300 bg-white hover:border-[#1B263B] text-[#1B263B] text-[13px] font-semibold flex items-center gap-1 cursor-pointer transition"
              title="Mở toàn màn hình"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Phóng to</span>
            </button>
          )}
        </div>
      </div>

      {/* Vùng canvas 3D kéo xoay trực tiếp (không đặt nút đè lên hình) */}
      <div className="rounded-xl overflow-hidden border border-slate-200 bg-[#F8FAFD]">
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={displayedCaption || model.title}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className={`w-full block touch-none select-none cursor-grab active:cursor-grabbing ${heightClass}`}
        />
      </div>

      {displayedCaption && (
        <p className="text-[13.5px] font-medium text-[#475569] leading-relaxed text-center">
          <ChemText text={displayedCaption} />
        </p>
      )}
    </div>
  );
}
