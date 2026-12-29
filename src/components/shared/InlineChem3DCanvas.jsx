import React, { useEffect, useRef, useState } from 'react';
import { Maximize2, Minus, Plus, RotateCcw, Sparkles } from '../Icons';
import { getChem3DModelById } from '../../data/chem3dCatalog';
import {
  getInitialCameraForModel,
  renderChem3DScene,
  shouldDefaultShowAxes,
} from '../../utils/chem3dRenderer';
import { useTeacherSessionInfo } from '../../utils/worksheetContext';
import ChemText from './ChemText';

const STORAGE_3D_AUTOROTATE_KEY = 'chemgames_3d_autorotate';

function prefersReducedMotion() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

function readSaved3DAutoRotate() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(STORAGE_3D_AUTOROTATE_KEY);
    if (raw === '1') return true;
    if (raw === '0') return false;
  } catch {
    // ignore storage errors
  }
  return null;
}

function writeSaved3DAutoRotate(enabled) {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(STORAGE_3D_AUTOROTATE_KEY, enabled ? '1' : '0');
    }
  } catch {
    // ignore storage errors
  }
}

function getDefaultInlineAutoRotate(mod) {
  if (mod?.renderKind?.startsWith('sim_')) return false;
  const saved = readSaved3DAutoRotate();
  if (saved !== null) return saved;
  return !prefersReducedMotion();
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

  const cardRef = useRef(null);
  const canvasRef = useRef(null);
  const teacherSession = useTeacherSessionInfo();
  const dragRef = useRef(null);
  const resumeSpinAtRef = useRef(0);
  const rafRef = useRef(null);
  const [isCompactToolbar, setIsCompactToolbar] = useState(false);

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return undefined;
    const syncWidth = () => {
      const w = el.getBoundingClientRect?.().width || el.clientWidth || 0;
      if (w > 0) setIsCompactToolbar(w < 340);
    };
    syncWidth();
    if (typeof ResizeObserver === 'function') {
      const ro = new ResizeObserver(syncWidth);
      ro.observe(el);
      return () => ro.disconnect();
    }
    return undefined;
  }, []);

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
  const [autoRotate, setAutoRotate] = useState(() => getDefaultInlineAutoRotate(model));

  const rotRef = useRef(rot);
  rotRef.current = rot;
  const zoomRef = useRef(zoom);
  zoomRef.current = zoom;
  const axesRef = useRef(axesOn);
  axesRef.current = axesOn;

  // Khi đổi mẫu, đặt lại đúng góc nhìn & zoom ban đầu của mẫu đó, giữ lựa chọn Xoay 360° đã lưu
  useEffect(() => {
    const cam = getInitialCameraForModel(model);
    setRot({ rotX: cam.rotX, rotY: cam.rotY, rotZ: cam.rotZ || 0 });
    setZoom(cam.zoom || 1);
    setAxesOn(typeof showAxesProp === 'boolean' ? showAxesProp : shouldDefaultShowAxes(model));
    setAutoRotate(getDefaultInlineAutoRotate(model));
    resumeSpinAtRef.current = 0;
  }, [resolvedId, model, showAxesProp]);

  // Mục 7: Khi autoRotate bật thì luôn xoay ở 0,6 rad/s (không bị prefers-reduced-motion chặn);
  // kéo tạm dừng, thả ra 1 giây sau xoay tiếp từ góc vừa kéo.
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
    const isSim = Boolean(model?.renderKind?.startsWith('sim_'));
    const shouldSpin = autoRotate && !isSim;

    const tick = (ts) => {
      if (cancelled) return;
      const dtSec = lastTs ? Math.min(0.08, (ts - lastTs) / 1000) : 0.016;
      lastTs = ts;
      if (shouldSpin && !dragRef.current && performance.now() >= resumeSpinAtRef.current) {
        rotRef.current = {
          ...rotRef.current,
          rotY: rotRef.current.rotY + dtSec * 0.6,
        };
        draw();
      }
      if (shouldSpin) {
        rafRef.current = requestAnimationFrame(tick);
      }
    };

    if (shouldSpin && typeof requestAnimationFrame === 'function') {
      rafRef.current = requestAnimationFrame(tick);
    }

    return () => {
      cancelled = true;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      ro?.disconnect();
    };
  }, [model, rot, zoom, axesOn, autoRotate]);

  if (!model) return null;

  const isSim = Boolean(model?.renderKind?.startsWith('sim_'));

  const handlePointerDown = (e) => {
    dragRef.current = { x: e.clientX, y: e.clientY, moved: false };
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
    if (Math.hypot(dx, dy) > 2) dragRef.current.moved = true;
    dragRef.current = { x: e.clientX, y: e.clientY, moved: dragRef.current.moved };
    const nextRot = {
      ...rotRef.current,
      rotY: rotRef.current.rotY + dx * 0.012,
      rotX: Math.max(-1.45, Math.min(1.45, rotRef.current.rotX + dy * 0.012)),
    };
    rotRef.current = nextRot;
    setRot(nextRot);
  };

  const handlePointerUp = () => {
    const moved = Boolean(dragRef.current?.moved);
    dragRef.current = null;
    if (moved) {
      resumeSpinAtRef.current = performance.now() + 1000;
    }
  };

  const handleReset = () => {
    const cam = getInitialCameraForModel(model);
    const nextRot = { rotX: cam.rotX, rotY: cam.rotY, rotZ: cam.rotZ || 0 };
    rotRef.current = nextRot;
    setRot(nextRot);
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
      ref={cardRef}
      data-testid={testId || `inline-3d-${resolvedId}`}
      data-3d-model-id={resolvedId}
      className={`rounded-2xl border border-[#CBD5E1] bg-white p-2.5 sm:p-3 space-y-2.5 min-w-0 max-w-full overflow-hidden ${className}`}
    >
      {/* Thanh nút chọn mẫu + điều khiển thu phóng gọn */}
      <div className="flex flex-wrap items-center justify-between gap-1.5 min-w-0">
        {hasTabs ? (
          <div className="flex flex-wrap items-center gap-1.5 min-w-0" role="group" aria-label="Chọn mô hình 3D">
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
          <span className="text-[12.5px] font-semibold text-[#475569] truncate">
            Kéo để xoay 3D
          </span>
        )}

        <div className="flex flex-wrap items-center gap-1 min-w-0 max-w-full ml-auto">
          {!isSim && (
            <button
              type="button"
              data-testid="inline-3d-autorotate-btn"
              aria-label={autoRotate ? 'Tắt tự xoay 360°' : 'Bật tự xoay 360°'}
              onClick={() => {
                setAutoRotate((v) => {
                  const next = !v;
                  writeSaved3DAutoRotate(next);
                  if (next) resumeSpinAtRef.current = 0;
                  return next;
                });
              }}
              className={`h-8 ${isCompactToolbar ? 'w-8 px-0 justify-center' : 'px-2.5 gap-1'} rounded-lg border text-[12.5px] font-bold flex items-center cursor-pointer transition ${
                autoRotate
                  ? 'bg-[#1B263B] text-white border-[#1B263B]'
                  : 'bg-white text-[#1B263B] border-slate-300 hover:border-[#1B263B]'
              }`}
              title={autoRotate ? 'Đang xoay 360° (bấm để dừng)' : 'Bật tự xoay 360°'}
            >
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              {!isCompactToolbar && <span>{autoRotate ? 'Đang xoay 360°' : 'Xoay 360°'}</span>}
            </button>
          )}
          <button
            type="button"
            aria-label="Phóng to mô hình 3D"
            onClick={() => {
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
              className={`h-8 ${isCompactToolbar ? 'w-8 px-0 justify-center' : 'px-2.5 gap-1'} rounded-lg border border-slate-300 bg-white hover:border-[#1B263B] text-[#1B263B] text-[13px] font-semibold flex items-center cursor-pointer transition`}
              title="Mở toàn màn hình"
            >
              <Maximize2 className="w-3.5 h-3.5 shrink-0" />
              {!isCompactToolbar && <span className="hidden sm:inline">Phóng to</span>}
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
