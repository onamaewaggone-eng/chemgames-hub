import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Maximize2, Minimize2, RotateCcw, Sparkles, X } from './Icons';
import {
  CHEM_3D_CATEGORIES,
  CHEM_3D_CATALOG,
  CPK_COLORS,
  HYBRID_QUICK_PRESETS,
  getChem3DModelById,
} from '../data/chem3dCatalog';
import { clamp3DZoom, hitTestProjectedAtoms } from '../utils/chem3dEngine';
import {
  computeEnthalpyCurveProfile,
  getInitialCameraForModel,
  renderChem3DScene,
  shouldDefaultShowAxes,
} from '../utils/chem3dRenderer';
import { searchChem3DCatalog } from '../utils/chem3dMapper';
import { useIsStudentView, usePhamVi } from '../utils/worksheetContext';
import { duocXemPhamVi } from '../utils/phamVi';
import ChemText from './shared/ChemText';

const GRADE_PILLS = [
  { id: 'all', label: 'Tất cả 7–12' },
  { id: '7', label: 'Lớp 7' },
  { id: '8', label: 'Lớp 8' },
  { id: '9', label: 'Lớp 9' },
  { id: '10', label: 'Lớp 10' },
  { id: '11', label: 'Lớp 11' },
  { id: '12', label: 'Lớp 12' },
];

const DEFAULT_LAYERS = {
  showSigma: true,
  showPi1: true,
  showPi2: true,
  showAngles: true,
  showLonePairs: true,
};

function isHybridStageOrOverlapModel(m) {
  if (!m) return false;
  return Boolean(
    m.isHybridStage ||
      m.renderKind === 'hybridization' ||
      m.renderKind === 'orbital_overlap' ||
      m.category === 'orbital_hyb',
  );
}

import { giamChuyenDong } from '../utils/chuyenDong';

const STORAGE_3D_AUTOROTATE_KEY = 'chemgames_3d_autorotate';

function isReducedMotionEnabled() {
  return giamChuyenDong();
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

function getDefault3DAutoRotate(mod) {
  if (mod?.renderKind?.startsWith('sim_')) return false;
  const saved = readSaved3DAutoRotate();
  if (saved !== null) return saved;
  return !isReducedMotionEnabled();
}

function extractFirstSentence(text) {
  const clean = String(text || '').trim();
  if (!clean) return '';
  const match = clean.match(/^.*?[.!?](?:\s|$)/);
  return match ? match[0].trim() : clean;
}

export function getDynamic3DModelTitle(model, sliderVal) {
  if (!model) return '';
  if (model.renderKind === 'sim_enthalpy') {
    const prof = computeEnthalpyCurveProfile({
      isExo: model.isExo !== false,
      sliderVal: Number.isFinite(sliderVal) ? sliderVal : undefined,
    });
    return prof.isExo
      ? 'Giản đồ Năng lượng – Phản ứng Tỏa nhiệt (ΔᵣH < 0)'
      : 'Giản đồ Năng lượng – Phản ứng Thu nhiệt (ΔᵣH > 0)';
  }
  return model.title || '';
}

export default function Chem3DViewerModal({
  open = false,
  inline = false,
  model = null,
  libraryMode = false,
  initialGrade = 'all',
  isStudentView: isStudentViewProp,
  elevated = false,
  externalSyncState = null,
  onSyncStateChange,
  onClose,
}) {
  const ctxStudentView = useIsStudentView();
  const isStudentView = typeof isStudentViewProp === 'boolean' ? isStudentViewProp : ctxStudentView;
  const phamVi = usePhamVi();

  const scopedCatalog = useMemo(
    () =>
      phamVi.allAllowed
        ? CHEM_3D_CATALOG
        : CHEM_3D_CATALOG.filter((m) =>
            duocXemPhamVi(phamVi, { grades: m.grades, chapterId: m.chapterId }),
          ),
    [phamVi],
  );

  const visibleGradePills = useMemo(() => {
    if (phamVi.allAllowed) return GRADE_PILLS;
    return GRADE_PILLS.filter((g) => g.id !== 'all' && duocXemPhamVi(phamVi, { grade: Number(g.id) }));
  }, [phamVi]);

  const effectiveInitialGrade = !phamVi.allAllowed
    ? String(phamVi.gradeNum)
    : initialGrade || 'all';

  const canvasRef = useRef(null);
  const panelRef = useRef(null);
  const projectedAtomsRef = useRef([]);
  const dragStateRef = useRef(null);
  const resumeSpinAtRef = useRef(0);
  const animPhaseRef = useRef(0);

  const resolvedInitialModel = model ? getChem3DModelById(model.id) || model : CHEM_3D_CATALOG[0];
  const initialIsHyb = isHybridStageOrOverlapModel(resolvedInitialModel);
  const initialCam = getInitialCameraForModel(resolvedInitialModel);

  const [showLibrary, setShowLibrary] = useState(Boolean(libraryMode));
  const [mobilePickerOpen, setMobilePickerOpen] = useState(false);
  const [fullscreen, setFullscreen] = useState(Boolean(!inline && (libraryMode || initialIsHyb || isStudentView)));
  const [gradeTab, setGradeTab] = useState(effectiveInitialGrade);
  const [catTab, setCatTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedModelId, setSelectedModelId] = useState(model?.id || scopedCatalog[0]?.id || CHEM_3D_CATALOG[0].id);

  const [rotX, setRotX] = useState(initialCam.rotX);
  const [rotY, setRotY] = useState(initialCam.rotY);
  const [rotZ, setRotZ] = useState(initialCam.rotZ);
  const [zoom, setZoom] = useState(initialCam.zoom || 1);
  const [autoRotate, setAutoRotate] = useState(() => getDefault3DAutoRotate(resolvedInitialModel));
  const [simPlaying, setSimPlaying] = useState(() => !isReducedMotionEnabled());
  const [showAxes, setShowAxes] = useState(shouldDefaultShowAxes(resolvedInitialModel));

  const [sliderVal, setSliderVal] = useState(resolvedInitialModel?.isHybridStage ? 100 : 85);
  const [secondSliderVal, setSecondSliderVal] = useState(55);
  const [activeGroupId, setActiveGroupId] = useState(null);
  const [selectedAtomIdx, setSelectedAtomIdx] = useState(null);
  const [layers, setLayers] = useState(DEFAULT_LAYERS);

  const rotRef = useRef({ rotX: initialCam.rotX, rotY: initialCam.rotY, rotZ: initialCam.rotZ });
  rotRef.current = { rotX, rotY, rotZ };
  const zoomRef = useRef(zoom);
  zoomRef.current = zoom;
  const emitSyncRef = useRef(null);

  useEffect(() => {
    setShowLibrary(Boolean(libraryMode));
    setMobilePickerOpen(false);
    if (libraryMode) setFullscreen(true);
    if (!phamVi.allAllowed) {
      setGradeTab(String(phamVi.gradeNum));
      if (!model?.id && scopedCatalog.length > 0 && !scopedCatalog.some((m) => m.id === selectedModelId)) {
        setSelectedModelId(scopedCatalog[0].id);
      }
    }
  }, [libraryMode, open, phamVi, model?.id, scopedCatalog, selectedModelId]);

  useEffect(() => {
    if (!open) return;
    if (model?.id) {
      const nextMod = getChem3DModelById(model.id) || model;
      const nextIsHyb = isHybridStageOrOverlapModel(nextMod);
      const cam = getInitialCameraForModel(nextMod);
      setSelectedModelId(model.id);
      setActiveGroupId(null);
      setSelectedAtomIdx(null);
      setRotX(cam.rotX);
      setRotY(cam.rotY);
      setRotZ(cam.rotZ);
      setZoom(cam.zoom || 1);
      setShowAxes(shouldDefaultShowAxes(nextMod));
      setAutoRotate(getDefault3DAutoRotate(nextMod));
      setSimPlaying(!isReducedMotionEnabled());
      resumeSpinAtRef.current = 0;
      if (nextIsHyb) {
        setFullscreen(true);
        setSliderVal(nextMod.isHybridStage ? 100 : 100);
        setLayers(DEFAULT_LAYERS);
      }
    }
  }, [model?.id, open]);

  // Đồng bộ góc xoay / thanh trượt / lớp hiển thị / nhóm chức từ Giáo viên qua WebRTC P2P
  useEffect(() => {
    if (!externalSyncState || typeof externalSyncState !== 'object') return;
    if (externalSyncState.modelId) {
      setSelectedModelId(externalSyncState.modelId);
      const syncedMod = getChem3DModelById(externalSyncState.modelId);
      if (syncedMod) {
        setShowAxes(shouldDefaultShowAxes(syncedMod));
      }
    }
    if (typeof externalSyncState.fullscreen === 'boolean') setFullscreen(externalSyncState.fullscreen);
    if (Number.isFinite(externalSyncState.rotX)) setRotX(externalSyncState.rotX);
    if (Number.isFinite(externalSyncState.rotY)) setRotY(externalSyncState.rotY);
    if (Number.isFinite(externalSyncState.rotZ)) setRotZ(externalSyncState.rotZ);
    if (Number.isFinite(externalSyncState.zoom)) setZoom(clamp3DZoom(externalSyncState.zoom));
    if (Number.isFinite(externalSyncState.sliderVal)) setSliderVal(externalSyncState.sliderVal);
    if (Number.isFinite(externalSyncState.secondSliderVal)) setSecondSliderVal(externalSyncState.secondSliderVal);
    if (externalSyncState.layers && typeof externalSyncState.layers === 'object') {
      setLayers((prev) => ({ ...prev, ...externalSyncState.layers }));
    }
    setActiveGroupId(externalSyncState.activeGroupId || null);
    setSelectedAtomIdx(Number.isInteger(externalSyncState.selectedAtomIdx) ? externalSyncState.selectedAtomIdx : null);
  }, [externalSyncState]);

  const activeModel = useMemo(() => {
    if (model && model.id === selectedModelId) {
      const cat = getChem3DModelById(model.id);
      return cat ? { ...cat, ...model } : model;
    }
    return getChem3DModelById(selectedModelId) || model || CHEM_3D_CATALOG[0];
  }, [model, selectedModelId]);

  const isHybridView = isHybridStageOrOverlapModel(activeModel);
  const isSim2D = Boolean(activeModel?.renderKind?.startsWith('sim_'));

  const filteredCatalog = useMemo(() => {
    const effectiveGradeFilter = !phamVi.allAllowed ? String(phamVi.gradeNum) : gradeTab;
    const raw = searchChem3DCatalog({ query: searchQuery, grade: effectiveGradeFilter, category: catTab });
    if (phamVi.allAllowed) return raw;
    return raw.filter((m) => duocXemPhamVi(phamVi, { grades: m.grades, chapterId: m.chapterId }));
  }, [searchQuery, gradeTab, catTab, phamVi]);

  const emitSync = useCallback(
    (patch = {}, immediate = false) => {
      if (!onSyncStateChange) return;
      onSyncStateChange(
        {
          modelId: patch.modelId ?? activeModel?.id ?? '',
          open: true,
          fullscreen: patch.fullscreen ?? fullscreen,
          rotX: patch.rotX ?? rotRef.current.rotX,
          rotY: patch.rotY ?? rotRef.current.rotY,
          rotZ: patch.rotZ ?? rotRef.current.rotZ,
          zoom: patch.zoom ?? zoom,
          sliderVal: patch.sliderVal ?? sliderVal,
          secondSliderVal: patch.secondSliderVal ?? secondSliderVal,
          activeGroupId: patch.activeGroupId !== undefined ? patch.activeGroupId : activeGroupId,
          selectedAtomIdx: patch.selectedAtomIdx !== undefined ? patch.selectedAtomIdx : selectedAtomIdx,
          layers: patch.layers ?? layers,
        },
        immediate,
      );
    },
    [
      onSyncStateChange,
      activeModel?.id,
      fullscreen,
      zoom,
      sliderVal,
      secondSliderVal,
      activeGroupId,
      selectedAtomIdx,
      layers,
    ],
  );

  const selectModelById = (nextId) => {
    const nextMod = getChem3DModelById(nextId);
    if (!nextMod) return;
    const cam = getInitialCameraForModel(nextMod);
    const nextSlider =
      nextMod.id === 'sim_enthalpy_exo'
        ? 20
        : nextMod.isHybridStage || nextMod.renderKind === 'orbital_overlap'
          ? 100
          : 85;
    setSelectedModelId(nextId);
    setActiveGroupId(null);
    setSelectedAtomIdx(null);
    setRotX(cam.rotX);
    setRotY(cam.rotY);
    setRotZ(cam.rotZ);
    setZoom(1);
    setShowAxes(shouldDefaultShowAxes(nextMod));
    setSliderVal(nextSlider);
    setLayers(DEFAULT_LAYERS);
    setMobilePickerOpen(false);
    setAutoRotate(getDefault3DAutoRotate(nextMod));
    setSimPlaying(!isReducedMotionEnabled());
    resumeSpinAtRef.current = 0;
    emitSync(
      {
        modelId: nextId,
        rotX: cam.rotX,
        rotY: cam.rotY,
        rotZ: cam.rotZ,
        zoom: 1,
        sliderVal: nextSlider,
        activeGroupId: null,
        selectedAtomIdx: null,
        layers: DEFAULT_LAYERS,
      },
      true,
    );
  };

  const toggleLayer = (key) => {
    const nextLayers = { ...layers, [key]: !layers[key] };
    setLayers(nextLayers);
    emitSync({ layers: nextLayers }, true);
  };

  const isAnimatedSim2D = Boolean(
    activeModel?.renderKind === 'sim_kinetics' ||
      activeModel?.renderKind === 'sim_redox_transfer' ||
      activeModel?.renderKind === 'sim_lab_tubes' ||
      activeModel?.renderKind === 'sim_lechatelier' ||
      activeModel?.renderKind === 'sim_electrochem',
  );

  // Mục 7: Khi nút Xoay 360° hoặc nút Chạy mô phỏng đang bật thì luôn chạy
  const needsContinuousAnim = Boolean(
    open &&
      ((autoRotate && !isSim2D) ||
        (isAnimatedSim2D && simPlaying) ||
        (!isReducedMotionEnabled() &&
          (activeModel?.renderKind === 'bohr_atom' ||
            activeModel?.renderKind === 'metallic_lattice'))),
  );

  emitSyncRef.current = emitSync;

  // Mục 8: Gắn wheel listener với { passive: false } lên canvas (phóng to/thu nhỏ không trượt trang, không lỗi passive)
  // và trên panel (chặn trượt trang phía sau khi cuộn chạm biên hoặc ở phần không cuộn được)
  useEffect(() => {
    if (!open) return undefined;
    const canvas = canvasRef.current;
    const panel = panelRef.current;

    const onCanvasWheel = (e) => {
      e.preventDefault();
      e.stopPropagation();
      const nextZoom = clamp3DZoom(zoomRef.current + (e.deltaY < 0 ? 0.12 : -0.12));
      zoomRef.current = nextZoom;
      setZoom(nextZoom);
      emitSyncRef.current?.({ zoom: nextZoom });
    };

    const onPanelWheel = (e) => {
      if (canvas && (e.target === canvas || canvas.contains(e.target))) return;
      if (!panel) return;
      let node = e.target;
      let scrollable = null;
      while (node && node !== panel) {
        if (node instanceof Element) {
          const style = window.getComputedStyle(node);
          const canScrollY =
            (style.overflowY === 'auto' || style.overflowY === 'scroll') &&
            node.scrollHeight > node.clientHeight + 1;
          if (canScrollY) {
            scrollable = node;
            break;
          }
        }
        node = node.parentNode;
      }
      if (!scrollable) {
        e.preventDefault();
        return;
      }
      const atTop = scrollable.scrollTop <= 0;
      const atBottom = scrollable.scrollTop + scrollable.clientHeight >= scrollable.scrollHeight - 1;
      if ((e.deltaY < 0 && atTop) || (e.deltaY > 0 && atBottom)) {
        e.preventDefault();
      }
    };

    if (canvas) canvas.addEventListener('wheel', onCanvasWheel, { passive: false });
    if (panel) panel.addEventListener('wheel', onPanelWheel, { passive: false });
    return () => {
      if (canvas) canvas.removeEventListener('wheel', onCanvasWheel);
      if (panel) panel.removeEventListener('wheel', onPanelWheel);
    };
  }, [open, activeModel?.id, fullscreen, showLibrary, mobilePickerOpen]);

  // Vẽ bằng requestAnimationFrame: dừng khi khung đóng, khi tab ẩn hoặc khi không có chuyển động
  useEffect(() => {
    if (!open || typeof window === 'undefined') return undefined;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    let rafId = 0;
    let lastTs = 0;
    let liveRotY = rotRef.current.rotY;

    const drawFrame = () => {
      projectedAtomsRef.current = renderChem3DScene(canvas, activeModel, {
        rotX: rotRef.current.rotX,
        rotY: liveRotY,
        rotZ: rotRef.current.rotZ,
        zoom,
        showAxes,
        sliderVal,
        secondSliderVal,
        layers,
        activeGroupId,
        selectedAtomIdx,
        phase: animPhaseRef.current,
      });
    };

    const tick = (ts) => {
      rafId = 0;
      if (typeof document !== 'undefined' && document.hidden) return;

      const dt = lastTs ? Math.min(0.08, (ts - lastTs) / 1000) : 0.016;
      lastTs = ts;

      animPhaseRef.current += dt * 1.45;
      if (
        autoRotate &&
        !isSim2D &&
        !dragStateRef.current &&
        performance.now() >= resumeSpinAtRef.current
      ) {
        liveRotY = Math.round((liveRotY + dt * 0.6) * 10000) / 10000;
        rotRef.current.rotY = liveRotY;
      }

      drawFrame();

      if (needsContinuousAnim) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const startOrDraw = () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      lastTs = 0;
      liveRotY = rotRef.current.rotY;
      if (needsContinuousAnim) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = window.requestAnimationFrame(() => {
          rafId = 0;
          drawFrame();
        });
      }
    };

    startOrDraw();

    const handleVisibility = () => {
      if (typeof document !== 'undefined' && document.hidden) {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else {
        startOrDraw();
      }
    };

    let ro = null;
    if (typeof ResizeObserver === 'function') {
      ro = new ResizeObserver(() => {
        if (!needsContinuousAnim) {
          if (rafId) window.cancelAnimationFrame(rafId);
          rafId = window.requestAnimationFrame(() => {
            rafId = 0;
            drawFrame();
          });
        }
      });
      ro.observe(canvas);
    }

    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', handleVisibility);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      if (ro) ro.disconnect();
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', handleVisibility);
      }
      if (autoRotate && !isSim2D && Math.abs(liveRotY - rotY) > 0.0001) {
        setRotY(liveRotY);
      }
    };
  }, [
    open,
    activeModel,
    rotX,
    rotY,
    rotZ,
    zoom,
    showAxes,
    sliderVal,
    secondSliderVal,
    layers,
    activeGroupId,
    selectedAtomIdx,
    autoRotate,
    simPlaying,
    needsContinuousAnim,
    isSim2D,
    fullscreen,
    showLibrary,
  ]);

  if (!open) return null;

  const handleStagePointerDown = (e) => {
    // Mục 7: Đang giữ chuột/ngón tay để kéo thì tạm dừng xoay; KHÔNG tắt hẳn autoRotate
    const rect = canvasRef.current?.getBoundingClientRect?.() || { left: 0, top: 0 };
    dragStateRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      baseRotX: rotRef.current.rotX,
      baseRotY: rotRef.current.rotY,
      baseRotZ: rotRef.current.rotZ,
      moved: false,
      rect,
    };
    e.currentTarget?.setPointerCapture?.(e.pointerId);
  };

  const handleStagePointerMove = (e) => {
    const st = dragStateRef.current;
    if (!st) return;
    const dx = e.clientX - st.startX;
    const dy = e.clientY - st.startY;
    if (Math.hypot(dx, dy) > 4) st.moved = true;
    if (!st.moved) return;

    if (e.shiftKey) {
      const nextZ = Math.round((st.baseRotZ + dx * 0.01) * 1000) / 1000;
      rotRef.current.rotZ = nextZ;
      setRotZ(nextZ);
      emitSync({ rotZ: nextZ });
    } else {
      const nextY = Math.round((st.baseRotY + dx * 0.011) * 1000) / 1000;
      const nextX = Math.max(-1.45, Math.min(1.45, Math.round((st.baseRotX + dy * 0.011) * 1000) / 1000));
      rotRef.current.rotX = nextX;
      rotRef.current.rotY = nextY;
      setRotY(nextY);
      setRotX(nextX);
      emitSync({ rotX: nextX, rotY: nextY });
    }
  };

  const handleStagePointerUp = (e) => {
    const st = dragStateRef.current;
    dragStateRef.current = null;
    e.currentTarget?.releasePointerCapture?.(e.pointerId);
    if (st && st.moved) {
      // Thả chuột sau khi kéo: tạm dừng 1 giây rồi tự xoay tiếp từ góc vừa kéo
      resumeSpinAtRef.current = performance.now() + 1000;
    } else if (st && !st.moved) {
      // Bấm chọn nguyên tử xem chú thích không tắt xoay
      const localX = e.clientX - st.rect.left;
      const localY = e.clientY - st.rect.top;
      const hit = hitTestProjectedAtoms(projectedAtomsRef.current, localX, localY);
      const nextIdx = hit ? hit.atomIndex : null;
      setSelectedAtomIdx(nextIdx);
      emitSync({ selectedAtomIdx: nextIdx }, true);
    }
  };

  const handleResetView = () => {
    const cam = getInitialCameraForModel(activeModel);
    setRotX(cam.rotX);
    setRotY(cam.rotY);
    setRotZ(cam.rotZ);
    setZoom(1);
    setSelectedAtomIdx(null);
    emitSync({ rotX: cam.rotX, rotY: cam.rotY, rotZ: cam.rotZ, zoom: 1, selectedAtomIdx: null }, true);
  };

  const selectedAtomObj =
    Number.isInteger(selectedAtomIdx) && activeModel?.atoms?.[selectedAtomIdx]
      ? activeModel.atoms[selectedAtomIdx]
      : null;

  const selectedGroupObj = activeModel?.groups?.find((g) => g.id === activeGroupId) || null;
  const studentMinimal = isStudentView && !libraryMode;
  const showDesktopSidebar = showLibrary && !studentMinimal;

  const libraryPickerBody = (
    <>
      <input
        type="text"
        data-testid="chem3d-search-input"
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        placeholder="Tìm chất, công thức, thí nghiệm (VD: H₂O, C₂H₄, NaCl, sp³)..."
        className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-[13px] font-semibold text-[#1B263B] focus:outline-none focus:border-[#C93C1B]"
      />

      {visibleGradePills.length > 1 && (
        <div className="flex flex-wrap gap-1" data-testid="chem3d-grade-pills">
          {visibleGradePills.map((g) => (
            <button
              key={g.id}
              type="button"
              data-testid={`chem3d-grade-pill-${g.id}`}
              onClick={() => setGradeTab(g.id)}
              className={`px-2.5 py-1 rounded-lg text-[13px] font-semibold cursor-pointer ${
                gradeTab === g.id ? 'bg-[#1B263B] text-white' : 'bg-white border border-slate-200 text-[#475569]'
              }`}
            >
              {g.label}
            </button>
          ))}
        </div>
      )}

      <div className="flex flex-wrap gap-1">
        {CHEM_3D_CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setCatTab(c.id)}
            className={`px-2.5 py-1 rounded-lg text-[13px] font-semibold cursor-pointer ${
              catTab === c.id ? 'bg-[#C93C1B] text-white' : 'bg-white border border-slate-200 text-[#475569]'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto space-y-1.5 pr-1 max-h-[42vh] lg:max-h-none">
        {filteredCatalog.map((item) => {
          const active = item.id === activeModel.id;
          return (
            <button
              key={item.id}
              type="button"
              data-testid={`chem3d-item-${item.id}`}
              onClick={() => selectModelById(item.id)}
              className={`w-full text-left p-2.5 rounded-xl border text-[13px] transition cursor-pointer ${
                active
                  ? 'bg-[#1B263B] text-white border-[#1B263B]'
                  : 'bg-white hover:border-[#1B263B] border-slate-200 text-[#1B263B]'
              }`}
            >
              <div className="font-bold truncate">
                <ChemText text={item.title} />
              </div>
              <div
                className={`text-[13px] mt-0.5 flex items-center justify-between gap-2 ${
                  active ? 'text-slate-200' : 'text-[#475569]'
                }`}
              >
                <span className="truncate">
                  <ChemText text={item.formula} />
                </span>
                <span className="shrink-0">
                  {phamVi.allAllowed ? `Lớp ${item.grades?.join(',')}` : `Lớp ${phamVi.gradeNum}`}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </>
  );

  // Căn giữa trong không gian bài học (lg:left-72 tránh đè Sidebar trái w-72) & z-[38] dưới Bút giảng bài (z-40)
  return (
    <div
      data-testid="chem3d-viewer-container"
      className={
        fullscreen
          ? `no-print fixed inset-y-0 right-0 left-0 ${isStudentView || elevated ? '' : 'lg:left-72'} ${elevated ? 'z-[65]' : 'z-[38]'} bg-slate-950/55 backdrop-blur-[2px] flex items-center justify-center p-2 sm:p-4`
          : inline
          ? 'no-print w-full min-h-[340px]'
          : `no-print fixed bottom-4 left-4 ${isStudentView || elevated ? '' : 'lg:left-[19rem]'} ${elevated ? 'z-[65]' : 'z-[38]'} w-[calc(100vw-2rem)] sm:w-[500px]`
      }
    >
      <div
        ref={panelRef}
        data-testid="chem3d-viewer-panel"
        className={`bg-white overflow-hidden flex flex-col overscroll-contain ${
          fullscreen
            ? showDesktopSidebar
              ? 'rounded-2xl sm:rounded-3xl border border-slate-300 shadow-2xl w-full max-w-6xl max-h-[94vh]'
              : 'rounded-2xl sm:rounded-3xl border border-slate-300 shadow-2xl w-full max-w-4xl max-h-[94vh]'
            : inline
            ? 'w-full border-t border-slate-200'
            : 'rounded-2xl sm:rounded-3xl border border-slate-300 shadow-2xl max-h-[86vh]'
        }`}
      >
        {/* Thanh tiêu đề gọn, tương phản cao */}
        <div className="bg-[#1B263B] text-white px-3.5 sm:px-4 py-2.5 flex items-center justify-between gap-2 shrink-0">
          <div className="min-w-0 flex-1">
            <h3 data-testid="chem3d-modal-title" className="font-bold text-sm sm:text-base line-clamp-2 sm:truncate leading-snug">
              <ChemText text={getDynamic3DModelTitle(activeModel, sliderVal)} />
            </h3>
            {!studentMinimal && (
              <div className="text-[13px] text-slate-200 font-medium truncate">
                <ChemText text={`${activeModel.formula}${activeModel.bondAngle ? ` · ${activeModel.bondAngle}` : ''}`} />
              </div>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {!studentMinimal && (
              <>
                {/* Trên điện thoại: gom danh sách mẫu & bộ lọc vào nút "Chọn mẫu" */}
                <button
                  type="button"
                  data-testid="chem3d-mobile-picker-btn"
                  onClick={() => setMobilePickerOpen((v) => !v)}
                  className={`lg:hidden px-3 min-h-[40px] rounded-xl text-[13px] font-bold cursor-pointer transition ${
                    mobilePickerOpen ? 'bg-[#C93C1B] text-white' : 'bg-white/15 hover:bg-white/25 text-white'
                  }`}
                >
                  {mobilePickerOpen ? 'Đóng danh sách' : 'Chọn mẫu'}
                </button>

                <button
                  type="button"
                  data-testid="chem3d-toggle-library-btn"
                  onClick={() => {
                    const nextLib = !showLibrary;
                    setShowLibrary(nextLib);
                    if (nextLib) setFullscreen(true);
                  }}
                  className={`hidden lg:inline-flex items-center px-3 min-h-[38px] rounded-xl text-[13px] font-bold cursor-pointer transition ${
                    showLibrary ? 'bg-amber-400 text-[#1B263B]' : 'bg-white/15 hover:bg-white/25 text-white'
                  }`}
                >
                  Thư viện 3D ({scopedCatalog.length})
                </button>

                {!isStudentView && (
                  <button
                    type="button"
                    data-testid="chem3d-toggle-fullscreen-btn"
                    onClick={() => {
                      const nextFs = !fullscreen;
                      setFullscreen(nextFs);
                      emitSync({ fullscreen: nextFs }, true);
                    }}
                    className="p-2 rounded-xl bg-white/15 hover:bg-white/25 text-white cursor-pointer"
                    title={fullscreen ? 'Thu gọn thành cửa sổ nổi cạnh đề bài' : 'Mở rộng sân khấu 3D'}
                    aria-label={fullscreen ? 'Thu gọn cửa sổ 3D' : 'Mở rộng cửa sổ 3D'}
                  >
                    {fullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                  </button>
                )}
              </>
            )}

            <button
              type="button"
              data-testid="chem3d-close-btn"
              onClick={onClose}
              className="p-2 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl bg-[#C93C1B] hover:bg-red-700 text-white cursor-pointer"
              title="Đóng mô hình 3D"
              aria-label="Đóng mô hình 3D"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Thanh chuyển nhanh giữa các kiểu Lai hóa (chỉ hiện với giáo viên / chế độ đầy đủ) */}
        {!isStudentView && isHybridView && (
          <div
            data-testid="chem3d-hybrid-presets"
            className="bg-[#F4F6F9] border-b border-slate-200 px-3 py-2 flex flex-wrap items-center gap-1.5 shrink-0"
          >
            {HYBRID_QUICK_PRESETS.map((grp) => (
              <div
                key={grp.group}
                className="flex items-center gap-1 bg-white border border-slate-200 rounded-xl px-2 py-1"
              >
                <span className="text-[13px] font-bold text-[#1B263B] mr-0.5">{grp.group}:</span>
                {grp.items.map((it) => {
                  const isCurrent = activeModel.id === it.id;
                  return (
                    <button
                      key={it.id}
                      type="button"
                      data-testid={`chem3d-preset-${it.id}`}
                      onClick={() => selectModelById(it.id)}
                      className={`px-2 py-1 rounded-lg text-[13px] font-bold transition cursor-pointer ${
                        isCurrent
                          ? 'bg-[#1B263B] text-white'
                          : 'bg-slate-100 hover:bg-slate-200 text-[#1B263B]'
                      }`}
                    >
                      {it.short}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        )}

        {/* Nội dung chính: trên điện thoại mô hình 3D luôn nằm trên cùng; danh sách mẫu mở khi bấm "Chọn mẫu" */}
        <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-y-auto lg:overflow-hidden overscroll-contain">
          {showDesktopSidebar && (
            <div
              data-testid="chem3d-library-sidebar"
              className="hidden lg:flex w-80 border-r border-slate-200 bg-[#F4F6F9] p-3 flex-col gap-2 overflow-hidden shrink-0 overscroll-contain"
            >
              {libraryPickerBody}
            </div>
          )}

          {/* Sân khấu 3D & phần mô tả */}
          <div className="flex-1 min-w-0 flex flex-col lg:overflow-y-auto overscroll-contain">
            {/* Khung chọn mẫu gọn cho điện thoại khi bấm "Chọn mẫu" */}
            {mobilePickerOpen && !studentMinimal && (
              <div
                data-testid="chem3d-mobile-picker-drawer"
                className="lg:hidden border-b border-slate-200 bg-[#F4F6F9] p-3 flex flex-col gap-2"
              >
                {libraryPickerBody}
              </div>
            )}

            {/* Sân khấu Canvas 3D nền sáng — trên điện thoại cao ~45% màn hình nằm ngay trên cùng */}
            <div
              className="relative select-none border-b border-slate-200 shrink-0"
              style={{
                background: 'radial-gradient(circle at 50% 38%, #FFFFFF, #F3F7FC 55%, #D5E0EE)',
              }}
            >
              <canvas
                ref={canvasRef}
                data-testid="chem3d-stage-canvas"
                role="img"
                aria-label={activeModel.title}
                onPointerDown={handleStagePointerDown}
                onPointerMove={handleStagePointerMove}
                onPointerUp={handleStagePointerUp}
                onPointerCancel={handleStagePointerUp}
                className={`w-full block cursor-grab active:cursor-grabbing touch-none ${
                  fullscreen
                    ? 'h-[44vh] min-h-[260px] max-h-[380px] lg:h-[400px] lg:max-h-[420px]'
                    : inline
                    ? 'h-[300px] sm:h-[360px]'
                    : 'h-[260px] sm:h-[290px]'
                }`}
              />

              {/* Nút Chạy / Tạm dừng cho các mô phỏng động 2D (sim_...) */}
              {isAnimatedSim2D && (
                <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
                  <button
                    type="button"
                    data-testid="chem3d-sim-play-btn"
                    onClick={() => setSimPlaying((v) => !v)}
                    className={`px-3 min-h-[36px] rounded-xl text-[13px] font-bold border cursor-pointer transition ${
                      simPlaying
                        ? 'bg-[#1B263B] border-[#1B263B] text-white'
                        : 'bg-white/95 border-slate-300 text-[#1B263B] hover:bg-slate-50'
                    }`}
                  >
                    {simPlaying ? 'Tạm dừng' : 'Chạy mô phỏng'}
                  </button>
                </div>
              )}

              {/* Nút điều khiển trên góc phải khung hình (chỉ nút nền sáng tương phản rõ) */}
              {!isSim2D && (
                <div className="absolute top-2.5 right-2.5 flex flex-wrap items-center justify-end gap-1.5 max-w-[calc(100%-1.25rem)]">
                  <button
                    type="button"
                    data-testid="chem3d-autorotate-btn"
                    onClick={() => {
                      setAutoRotate((v) => {
                        const next = !v;
                        writeSaved3DAutoRotate(next);
                        if (next) resumeSpinAtRef.current = 0;
                        return next;
                      });
                    }}
                    className={`px-2.5 min-h-[36px] rounded-xl text-[13px] font-bold border cursor-pointer transition ${
                      autoRotate
                        ? 'bg-[#1B263B] border-[#1B263B] text-white'
                        : 'bg-white/95 border-slate-300 text-[#1B263B] hover:bg-slate-50'
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5 inline mr-1" />
                    {autoRotate ? 'Đang xoay 360°' : 'Xoay 360°'}
                  </button>

                  {!studentMinimal && (
                    <>
                      <button
                        type="button"
                        data-testid="chem3d-toggle-axes-btn"
                        aria-pressed={showAxes}
                        onClick={() => setShowAxes((v) => !v)}
                        className={`px-2.5 min-h-[36px] rounded-xl text-[13px] font-bold border cursor-pointer transition ${
                          showAxes
                            ? 'bg-[#1B263B] border-[#1B263B] text-white'
                            : 'bg-white/95 border-slate-300 text-[#1B263B] hover:bg-slate-50'
                        }`}
                      >
                        Trục x, y, z
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const nextZoom = clamp3DZoom(zoom + 0.2);
                          setZoom(nextZoom);
                          emitSync({ zoom: nextZoom }, true);
                        }}
                        className="min-w-[36px] min-h-[36px] px-2 rounded-xl bg-white/95 border border-slate-300 text-[#1B263B] text-sm font-bold cursor-pointer hover:bg-slate-50"
                        title="Phóng to"
                        aria-label="Phóng to"
                      >
                        +
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const nextZoom = clamp3DZoom(zoom - 0.2);
                          setZoom(nextZoom);
                          emitSync({ zoom: nextZoom }, true);
                        }}
                        className="min-w-[36px] min-h-[36px] px-2 rounded-xl bg-white/95 border border-slate-300 text-[#1B263B] text-sm font-bold cursor-pointer hover:bg-slate-50"
                        title="Thu nhỏ"
                        aria-label="Thu nhỏ"
                      >
                        −
                      </button>
                      <button
                        type="button"
                        onClick={handleResetView}
                        className="px-2.5 min-h-[36px] rounded-xl bg-white/95 border border-slate-300 text-[#1B263B] text-[13px] font-bold cursor-pointer hover:bg-slate-50 inline-flex items-center gap-1"
                        title="Đặt lại góc chuẩn"
                      >
                        <RotateCcw className="w-3.5 h-3.5" /> Đặt lại
                      </button>
                    </>
                  )}
                </div>
              )}

              {/* Chú thích nổi khi bấm vào nguyên tử hoặc nhóm chức */}
              {(selectedAtomObj || selectedGroupObj) && !studentMinimal && (
                <div
                  data-testid="chem3d-atom-callout"
                  className="absolute top-2.5 left-2.5 max-w-[260px] bg-white/95 border border-slate-300 text-[#1B263B] rounded-2xl px-3 py-2 text-[13px] shadow-lg"
                >
                  {selectedAtomObj && (
                    <div>
                      <div className="font-bold text-[#1B263B]">
                        {selectedAtomObj.label || CPK_COLORS[selectedAtomObj.el]?.name || selectedAtomObj.el}
                      </div>
                      <div className="text-[#475569] mt-0.5 leading-snug">
                        <ChemText text={selectedAtomObj.note} />
                      </div>
                    </div>
                  )}
                  {selectedGroupObj && (
                    <div className={selectedAtomObj ? 'mt-1.5 pt-1.5 border-t border-slate-200' : ''}>
                      <div className="font-bold text-[#047857]">
                        <ChemText text={selectedGroupObj.label} />
                      </div>
                      <div className="text-[13px] text-[#475569]">IUPAC: {selectedGroupObj.iupac}</div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Hướng dẫn thao tác đặt NGOÀI khung canvas để không bao giờ đè lên chú thích */}
            {!isSim2D && !studentMinimal && (
              <div
                data-testid="chem3d-interaction-hint"
                className="px-3.5 py-1.5 bg-[#F4F6F9] border-b border-slate-200 text-[13px] text-[#475569] font-medium"
              >
                Kéo để xoay · Lăn chuột hoặc bấm + / − để phóng to · Bấm nguyên tử xem chú thích
              </div>
            )}

            {/* Phần mô tả & bảng điều khiển */}
            <div className="p-3.5 sm:p-4 bg-white space-y-3 text-[15px] leading-relaxed">
              {studentMinimal ? (
                <p data-testid="chem3d-student-desc" className="text-[15px] text-[#1B263B] leading-relaxed">
                  <ChemText text={extractFirstSentence(activeModel.desc)} />
                </p>
              ) : (
                <>
                  {/* Bật/Tắt từng lớp 3D cho mẫu lai hóa / xen phủ (không hiện trên màn hình học sinh) */}
                  {!isStudentView &&
                    (activeModel.renderKind === 'hybridization' || activeModel.renderKind === 'orbital_overlap') && (
                      <div
                        data-testid="chem3d-layer-toggles"
                        className="bg-[#F4F6F9] border border-slate-200 rounded-2xl p-2.5 flex flex-wrap items-center gap-1.5"
                      >
                        <span className="text-[13px] font-bold text-[#475569] mr-1">Bật/Tắt lớp 3D:</span>
                        <button
                          type="button"
                          data-testid="chem3d-layer-sigma"
                          onClick={() => toggleLayer('showSigma')}
                          className={`px-2.5 py-1.5 rounded-xl text-[13px] font-semibold border flex items-center gap-1.5 cursor-pointer transition ${
                            layers.showSigma
                              ? 'bg-[#1B263B] border-[#1B263B] text-white'
                              : 'bg-white border-slate-300 text-[#475569]'
                          }`}
                        >
                          <span className="w-2.5 h-2.5 rounded-full bg-[#0B8F63] inline-block" />
                          {layers.showSigma ? '✓' : '○'} Khung σ &amp; AO lai hóa
                        </button>

                        <button
                          type="button"
                          data-testid="chem3d-layer-pi1"
                          onClick={() => toggleLayer('showPi1')}
                          className={`px-2.5 py-1.5 rounded-xl text-[13px] font-semibold border flex items-center gap-1.5 cursor-pointer transition ${
                            layers.showPi1
                              ? 'bg-[#1B263B] border-[#1B263B] text-white'
                              : 'bg-white border-slate-300 text-[#475569]'
                          }`}
                        >
                          <span className="w-2.5 h-2.5 rounded-full bg-[#3B78E7] inline-block" />
                          {layers.showPi1 ? '✓' : '○'} Mây π₁ (xanh dương)
                        </button>

                        <button
                          type="button"
                          data-testid="chem3d-layer-pi2"
                          onClick={() => toggleLayer('showPi2')}
                          className={`px-2.5 py-1.5 rounded-xl text-[13px] font-semibold border flex items-center gap-1.5 cursor-pointer transition ${
                            layers.showPi2
                              ? 'bg-[#1B263B] border-[#1B263B] text-white'
                              : 'bg-white border-slate-300 text-[#475569]'
                          }`}
                        >
                          <span className="w-2.5 h-2.5 rounded-full bg-[#E8743B] inline-block" />
                          {layers.showPi2 ? '✓' : '○'} Mây π₂ (cam)
                        </button>

                        <button
                          type="button"
                          data-testid="chem3d-layer-angle"
                          onClick={() => toggleLayer('showAngles')}
                          className={`px-2.5 py-1.5 rounded-xl text-[13px] font-semibold border flex items-center gap-1.5 cursor-pointer transition ${
                            layers.showAngles
                              ? 'bg-[#1B263B] border-[#1B263B] text-white'
                              : 'bg-white border-slate-300 text-[#475569]'
                          }`}
                        >
                          <span className="w-2.5 h-2.5 rounded-full bg-[#1D4ED8] inline-block" />
                          {layers.showAngles ? '✓' : '○'} Góc liên kết
                        </button>

                        <button
                          type="button"
                          data-testid="chem3d-layer-lp"
                          onClick={() => toggleLayer('showLonePairs')}
                          className={`px-2.5 py-1.5 rounded-xl text-[13px] font-semibold border flex items-center gap-1.5 cursor-pointer transition ${
                            layers.showLonePairs
                              ? 'bg-[#1B263B] border-[#1B263B] text-white'
                              : 'bg-white border-slate-300 text-[#475569]'
                          }`}
                        >
                          <span className="w-2.5 h-2.5 rounded-full bg-[#F2C230] inline-block" />
                          {layers.showLonePairs ? '✓' : '○'} Cặp e tự do (vàng)
                        </button>
                      </div>
                    )}

                  {/* Thanh trượt quá trình lai hóa / xen phủ / mô phỏng */}
                  {activeModel.sliderLabel && (
                    <div className="bg-[#F4F6F9] border border-slate-200 rounded-2xl p-3 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 font-bold text-[#1B263B] text-[13px]">
                        <span>
                          <ChemText text={activeModel.sliderLabel} />
                        </span>
                        <span className="text-[#C93C1B] font-extrabold tabular-nums">{sliderVal}%</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={sliderVal}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          setSliderVal(val);
                          emitSync({ sliderVal: val });
                        }}
                        className="w-full accent-[#1B263B] cursor-pointer"
                      />
                      {activeModel.renderKind === 'hybridization' && (
                        <div className="flex flex-wrap items-center justify-between gap-1.5 pt-0.5">
                          {[
                            { val: 0, label: '0% AO thuần', testId: 'chem3d-morph-0' },
                            { val: 50, label: '50% Đang tổ hợp', testId: 'chem3d-morph-50' },
                            { val: 100, label: '100% Lai hóa hoàn chỉnh', testId: 'chem3d-morph-100' },
                          ].map((step) => (
                            <button
                              key={step.val}
                              type="button"
                              data-testid={step.testId}
                              onClick={() => {
                                setSliderVal(step.val);
                                emitSync({ sliderVal: step.val }, true);
                              }}
                              className={`px-2.5 py-1.5 rounded-lg text-[13px] font-bold border cursor-pointer transition ${
                                Math.abs(sliderVal - step.val) <= 8
                                  ? 'bg-[#1B263B] border-[#1B263B] text-white'
                                  : 'bg-white hover:bg-slate-100 border-slate-300 text-[#1B263B]'
                              }`}
                            >
                              {step.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {activeModel.secondSliderLabel && (
                    <div className="bg-[#F4F6F9] border border-slate-200 rounded-xl p-3 space-y-1.5">
                      <div className="flex items-center justify-between font-bold text-[#1B263B] text-[13px]">
                        <span>
                          <ChemText text={activeModel.secondSliderLabel} />
                        </span>
                        <span className="text-[#1D4ED8] tabular-nums">{secondSliderVal}%</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={secondSliderVal}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          setSecondSliderVal(val);
                          emitSync({ secondSliderVal: val });
                        }}
                        className="w-full accent-[#1D4ED8] cursor-pointer"
                      />
                    </div>
                  )}

                  {!isStudentView && Array.isArray(activeModel.groups) && activeModel.groups.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[13px] font-bold text-[#475569]">Tô sáng cấu trúc:</span>
                      {activeModel.groups.map((grp) => {
                        const isOn = activeGroupId === grp.id;
                        return (
                          <button
                            key={grp.id}
                            type="button"
                            data-testid={`chem3d-group-btn-${grp.id}`}
                            onClick={() => {
                              const nextGrp = isOn ? null : grp.id;
                              setActiveGroupId(nextGrp);
                              emitSync({ activeGroupId: nextGrp }, true);
                            }}
                            className={`px-3 py-1.5 rounded-xl text-[13px] font-bold border cursor-pointer transition ${
                              isOn
                                ? 'bg-[#1B263B] border-[#1B263B] text-white'
                                : 'bg-white hover:bg-slate-50 border-slate-300 text-[#1B263B]'
                            }`}
                          >
                            <ChemText text={grp.label} />
                          </button>
                        );
                      })}
                    </div>
                  )}

                  <div className="text-[15px] text-[#1B263B] leading-relaxed bg-[#EFF6FF] border border-blue-200 rounded-xl p-3 max-w-[75ch]">
                    <b className="text-[#1D4ED8]">Mô tả: </b>
                    <ChemText text={activeModel.desc} />
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
