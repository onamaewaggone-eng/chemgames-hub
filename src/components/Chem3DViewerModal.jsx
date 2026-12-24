import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Maximize2, Minimize2, RotateCcw, Sparkles, X } from './Icons';
import {
  CHEM_3D_CATEGORIES,
  CHEM_3D_CATALOG,
  CPK_COLORS,
  HYBRID_QUICK_PRESETS,
  SCIENTIFIC_ORBITAL_PALETTE,
  getChem3DModelById,
} from '../data/chem3dCatalog';
import {
  clamp3DZoom,
  computeBondAngleArc3D,
  computeOverlapState,
  hitTestProjectedAtoms,
  interpolateHybridOrbitals,
  projectPoint3D,
  sortPrimitivesByDepth,
} from '../utils/chem3dEngine';
import { searchChem3DCatalog } from '../utils/chem3dMapper';

const GRADE_PILLS = [
  { id: 'all', label: 'Tất cả 8–12' },
  { id: '8', label: 'THCS 8' },
  { id: '9', label: 'THCS 9' },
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

function drawShadedSphere(
  ctx,
  x,
  y,
  r,
  hexColor,
  labelText = '',
  isHighlighted = false,
  borderColor = null,
) {
  const safeR = Math.max(4, r);
  ctx.save();

  if (isHighlighted) {
    ctx.beginPath();
    ctx.arc(x, y, safeR + 7, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(250, 204, 21, 0.35)';
    ctx.shadowColor = '#FACC15';
    ctx.shadowBlur = 16;
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#FACC15';
    ctx.stroke();
    ctx.shadowBlur = 0;
  }

  const isLightHydrogen = hexColor === '#F8FAFC' || hexColor === '#E2E8F0';
  const isDarkCarbon = hexColor === '#1E293B';

  const grad = ctx.createRadialGradient(
    x - safeR * 0.34,
    y - safeR * 0.34,
    safeR * 0.1,
    x,
    y,
    safeR,
  );
  if (isLightHydrogen) {
    // Trắng bạc có đổ bóng xám bạc tinh tế (không viền đen đặc)
    grad.addColorStop(0, '#FFFFFF');
    grad.addColorStop(0.45, '#F8FAFC');
    grad.addColorStop(0.82, '#CBD5E1');
    grad.addColorStop(1, '#94A3B8');
  } else if (isDarkCarbon) {
    // Carbon xám than chì #1E293B kèm specular highlight sáng & viền sáng #94A3B8 nổi bật trên nền tối
    grad.addColorStop(0, '#94A3B8');
    grad.addColorStop(0.26, '#475569');
    grad.addColorStop(0.68, '#1E293B');
    grad.addColorStop(1, '#0F172A');
  } else {
    grad.addColorStop(0, '#FFFFFF');
    grad.addColorStop(0.3, hexColor);
    grad.addColorStop(1, '#0B1120');
  }

  ctx.beginPath();
  ctx.arc(x, y, safeR, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.lineWidth = isDarkCarbon ? 1.5 : 1.25;
  ctx.strokeStyle = borderColor || (isDarkCarbon || isLightHydrogen ? '#94A3B8' : 'rgba(226, 232, 240, 0.42)');
  ctx.stroke();

  if (labelText && safeR >= 8.5) {
    ctx.fillStyle =
      isLightHydrogen || hexColor === '#FACC15' || hexColor === '#A3E635' ? '#0F172A' : '#FFFFFF';
    ctx.font = `900 ${Math.max(9, Math.min(14, Math.round(safeR * 0.72)))}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(labelText, x, y + 0.5);
  }

  ctx.restore();
}

function drawOrbitalLobe2D(
  ctx,
  cx,
  cy,
  tx,
  ty,
  widthR,
  colorStart,
  alpha = 0.62,
  phaseSign = '',
  {
    coreColor = '#FFFFFF',
    colorEnd = null,
    strokeColor = null,
    glow = false,
  } = {},
) {
  const dx = tx - cx;
  const dy = ty - cy;
  const len = Math.hypot(dx, dy);
  if (len < 3) return;
  const ang = Math.atan2(dy, dx);

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(ang);
  ctx.globalAlpha = alpha;

  if (glow) {
    ctx.shadowColor = strokeColor || colorStart;
    ctx.shadowBlur = 14;
  }

  const grad = ctx.createRadialGradient(
    len * 0.58,
    -widthR * 0.14,
    widthR * 0.08,
    len * 0.54,
    0,
    Math.max(len * 0.68, widthR * 1.05),
  );
  grad.addColorStop(0, coreColor);
  grad.addColorStop(0.38, colorStart);
  grad.addColorStop(1, colorEnd || 'rgba(11, 17, 32, 0.18)');

  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(len * 0.34, -widthR, len * 1.05, -widthR * 0.88, len, 0);
  ctx.bezierCurveTo(len * 1.05, widthR * 0.88, len * 0.34, widthR, 0, 0);
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.lineWidth = 1.3;
  ctx.strokeStyle = strokeColor || colorStart;
  ctx.stroke();

  if (phaseSign && len > 26) {
    ctx.globalAlpha = Math.min(0.95, alpha + 0.3);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(phaseSign, len * 0.68, 0);
  }
  ctx.restore();
}

function drawLonePairLobeWithDots(ctx, cx, cy, tx, ty, widthR, zoom = 1) {
  const dx = tx - cx;
  const dy = ty - cy;
  const len = Math.hypot(dx, dy);
  if (len < 4) return;
  const ang = Math.atan2(dy, dx);
  const pal = SCIENTIFIC_ORBITAL_PALETTE.lonePair;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(ang);

  // Thùy cặp e tự do màu Vàng Chanh phát sáng (#FACC15)
  ctx.globalAlpha = 0.64;
  ctx.shadowColor = pal.start;
  ctx.shadowBlur = 16;

  const grad = ctx.createRadialGradient(
    len * 0.62,
    -widthR * 0.12,
    widthR * 0.08,
    len * 0.58,
    0,
    Math.max(len * 0.72, widthR * 1.15),
  );
  grad.addColorStop(0, pal.core);
  grad.addColorStop(0.42, pal.start);
  grad.addColorStop(1, pal.end);

  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(len * 0.3, -widthR * 1.15, len * 1.08, -widthR * 0.95, len, 0);
  ctx.bezierCurveTo(len * 1.08, widthR * 0.95, len * 0.3, widthR * 1.15, 0, 0);
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = pal.stroke;
  ctx.stroke();

  // 2 hạt chấm electron sáng rõ nằm bên trong thùy
  ctx.globalAlpha = 0.98;
  const dotR = Math.max(2.6, 3.5 * zoom);
  const dotX = len * 0.66;
  const sepY = Math.max(4.2, widthR * 0.34);

  for (const sign of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(dotX, sign * sepY, dotR + 1.8, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(250, 204, 21, 0.55)';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(dotX, sign * sepY, dotR, 0, Math.PI * 2);
    ctx.fillStyle = pal.dot;
    ctx.fill();
    ctx.lineWidth = 1.1;
    ctx.strokeStyle = pal.dotRing;
    ctx.stroke();
  }

  ctx.restore();
}

function drawPiCloudBridge(ctx, p1Top, p2Top, p1Center, p2Center, paletteEntry, alpha = 0.42, badgeText = '') {
  const midTopX = (p1Top.sx + p2Top.sx) / 2;
  const midTopY = (p1Top.sy + p2Top.sy) / 2;
  const midCenX = (p1Center.sx + p2Center.sx) / 2;
  const midCenY = (p1Center.sy + p2Center.sy) / 2;
  const bulgeX = midTopX + (midTopX - midCenX) * 0.28;
  const bulgeY = midTopY + (midTopY - midCenY) * 0.28;
  const innerX = midCenX + (midTopX - midCenX) * 0.35;
  const innerY = midCenY + (midTopY - midCenY) * 0.35;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.shadowColor = paletteEntry.stroke;
  ctx.shadowBlur = 14;

  const rGrad = Math.max(24, Math.hypot(p2Top.sx - p1Top.sx, p2Top.sy - p1Top.sy) * 0.72);
  const grad = ctx.createRadialGradient(midTopX, midTopY, rGrad * 0.08, midTopX, midTopY, rGrad);
  grad.addColorStop(0, paletteEntry.core);
  grad.addColorStop(0.42, paletteEntry.start);
  grad.addColorStop(1, paletteEntry.end);

  ctx.beginPath();
  ctx.moveTo(p1Center.sx + (p1Top.sx - p1Center.sx) * 0.32, p1Center.sy + (p1Top.sy - p1Center.sy) * 0.32);
  ctx.quadraticCurveTo(p1Top.sx, p1Top.sy, (p1Top.sx + bulgeX) / 2, (p1Top.sy + bulgeY) / 2);
  ctx.quadraticCurveTo(bulgeX, bulgeY, (p2Top.sx + bulgeX) / 2, (p2Top.sy + bulgeY) / 2);
  ctx.quadraticCurveTo(
    p2Top.sx,
    p2Top.sy,
    p2Center.sx + (p2Top.sx - p2Center.sx) * 0.32,
    p2Center.sy + (p2Top.sy - p2Center.sy) * 0.32,
  );
  ctx.quadraticCurveTo(innerX, innerY, p1Center.sx + (p1Top.sx - p1Center.sx) * 0.32, p1Center.sy + (p1Top.sy - p1Center.sy) * 0.32);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = paletteEntry.stroke;
  ctx.stroke();

  if (badgeText) {
    ctx.globalAlpha = Math.min(0.95, alpha + 0.42);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(badgeText, (midTopX + innerX) / 2, (midTopY + innerY) / 2);
  }
  ctx.restore();
}

function draw3DFloorGrid(ctx, camera, w, h) {
  const yFloor = -1.72;
  const span = 2.4;
  const steps = [-2.4, -1.6, -0.8, 0, 0.8, 1.6, 2.4];
  ctx.save();
  ctx.strokeStyle = SCIENTIFIC_ORBITAL_PALETTE.gridStroke;
  ctx.lineWidth = 1;

  for (const gx of steps) {
    const a = projectPoint3D([gx, yFloor, -span], { ...camera, width: w, height: h });
    const b = projectPoint3D([gx, yFloor, span], { ...camera, width: w, height: h });
    ctx.beginPath();
    ctx.moveTo(a.sx, a.sy);
    ctx.lineTo(b.sx, b.sy);
    ctx.stroke();
  }
  for (const gz of steps) {
    const a = projectPoint3D([-span, yFloor, gz], { ...camera, width: w, height: h });
    const b = projectPoint3D([span, yFloor, gz], { ...camera, width: w, height: h });
    ctx.beginPath();
    ctx.moveTo(a.sx, a.sy);
    ctx.lineTo(b.sx, b.sy);
    ctx.stroke();
  }
  ctx.restore();
}

function draw3DAxes(ctx, camera, w, h) {
  const origin = projectPoint3D([0, 0, 0], { ...camera, width: w, height: h });
  const axes = [
    { end: [2.25, 0, 0], label: 'x', color: '#38BDF8' },
    { end: [0, 2.25, 0], label: 'y', color: '#34D399' },
    { end: [0, 0, 2.25], label: 'z', color: '#FB7185' },
  ];
  for (const ax of axes) {
    const p = projectPoint3D(ax.end, { ...camera, width: w, height: h });
    const n = projectPoint3D([-ax.end[0] * 0.78, -ax.end[1] * 0.78, -ax.end[2] * 0.78], {
      ...camera,
      width: w,
      height: h,
    });
    ctx.save();
    ctx.strokeStyle = ax.color;
    ctx.globalAlpha = 0.22;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(n.sx, n.sy);
    ctx.lineTo(origin.sx, origin.sy);
    ctx.stroke();

    ctx.globalAlpha = 0.65;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(origin.sx, origin.sy);
    ctx.lineTo(p.sx, p.sy);
    ctx.stroke();

    ctx.fillStyle = ax.color;
    ctx.globalAlpha = 0.88;
    ctx.font = '800 11px system-ui, sans-serif';
    ctx.fillText(ax.label, p.sx + 5, p.sy - 4);
    ctx.restore();
  }
}

function draw3DReferencePlaneAndAngle(ctx, activeModel, camera, zoom = 1) {
  const spec = activeModel?.angleArcSpec;
  if (!spec) return;

  // 1. Vẽ mặt phẳng tham chiếu hoặc đường trục tham chiếu 3D
  if (spec.planeType === 'xy') {
    const r = activeModel.hasAromaticPi ? 2.15 : 1.75;
    const pts = [];
    for (let i = 0; i <= 32; i += 1) {
      const ang = (i / 32) * Math.PI * 2;
      pts.push(projectPoint3D([Math.cos(ang) * r, Math.sin(ang) * r, 0], camera));
    }
    ctx.save();
    ctx.beginPath();
    pts.forEach((pt, idx) => {
      if (idx === 0) ctx.moveTo(pt.sx, pt.sy);
      else ctx.lineTo(pt.sx, pt.sy);
    });
    ctx.closePath();
    ctx.fillStyle = SCIENTIFIC_ORBITAL_PALETTE.planeFill;
    ctx.fill();
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.32)';
    ctx.stroke();
    ctx.restore();
  } else if (spec.planeType === 'linear') {
    const a = projectPoint3D([-2.25, 0, 0], camera);
    const b = projectPoint3D([2.25, 0, 0], camera);
    ctx.save();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.38)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(a.sx, a.sy);
    ctx.lineTo(b.sx, b.sy);
    ctx.stroke();
    ctx.restore();
  } else if (spec.planeType === 'tetra' && Array.isArray(activeModel.atoms) && activeModel.atoms.length >= 3) {
    const outer = activeModel.atoms.slice(1).map((at) => projectPoint3D(at.pos, camera));
    if (outer.length >= 3) {
      ctx.save();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.24)';
      ctx.fillStyle = 'rgba(6, 182, 212, 0.06)';
      ctx.lineWidth = 1.1;
      for (let i = 0; i < outer.length; i += 1) {
        for (let j = i + 1; j < outer.length; j += 1) {
          ctx.beginPath();
          ctx.moveTo(outer[i].sx, outer[i].sy);
          ctx.lineTo(outer[j].sx, outer[j].sy);
          ctx.stroke();
        }
      }
      ctx.restore();
    }
  }

  // 2. Cung góc liên kết 3D
  const arcData = computeBondAngleArc3D(spec.vecA, spec.vecB, {
    center: spec.center || [0, 0, 0],
    radius: 0.78,
    segments: 24,
  });
  const centerProj = projectPoint3D(spec.center || [0, 0, 0], camera);
  const arcProj = arcData.arcPoints3D.map((pt) => projectPoint3D(pt, camera));
  const labelProj = projectPoint3D(arcData.midPoint3D, camera);

  ctx.save();
  // Quạt góc bán trong suốt
  ctx.beginPath();
  ctx.moveTo(centerProj.sx, centerProj.sy);
  arcProj.forEach((pt) => ctx.lineTo(pt.sx, pt.sy));
  ctx.closePath();
  ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
  ctx.fill();

  // Viền cung tròn phát sáng sắc nét
  ctx.beginPath();
  arcProj.forEach((pt, idx) => {
    if (idx === 0) ctx.moveTo(pt.sx, pt.sy);
    else ctx.lineTo(pt.sx, pt.sy);
  });
  ctx.strokeStyle = SCIENTIFIC_ORBITAL_PALETTE.angleArc;
  ctx.lineWidth = 2.4 * Math.min(1.3, zoom);
  ctx.shadowColor = SCIENTIFIC_ORBITAL_PALETTE.angleArc;
  ctx.shadowBlur = 8;
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Nhãn độ góc nổi sắc nét (180°, 120°, 109,5°, 107°, 104,5°)
  const text = spec.label || `${arcData.degrees}°`;
  ctx.font = '900 11px system-ui, sans-serif';
  const tw = ctx.measureText(text).width + 12;
  const th = 19;
  ctx.fillStyle = 'rgba(11, 17, 32, 0.88)';
  ctx.strokeStyle = '#38BDF8';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(labelProj.sx - tw / 2, labelProj.sy - th / 2, tw, th, 9);
  } else {
    ctx.rect(labelProj.sx - tw / 2, labelProj.sy - th / 2, tw, th);
  }
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#E0F2FE';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, labelProj.sx, labelProj.sy + 0.5);
  ctx.restore();
}

export default function Chem3DViewerModal({
  open = false,
  inline = false,
  model = null,
  libraryMode = false,
  initialGrade = 'all',
  externalSyncState = null,
  onSyncStateChange,
  onClose,
}) {
  const canvasRef = useRef(null);
  const projectedAtomsRef = useRef([]);
  const dragStateRef = useRef(null);
  const animPhaseRef = useRef(0);

  const resolvedInitialModel = model ? getChem3DModelById(model.id) || model : CHEM_3D_CATALOG[0];
  const initialIsHyb = isHybridStageOrOverlapModel(resolvedInitialModel);

  const [showLibrary, setShowLibrary] = useState(Boolean(libraryMode));
  const [fullscreen, setFullscreen] = useState(Boolean(!inline && (libraryMode || initialIsHyb)));
  const [gradeTab, setGradeTab] = useState(initialGrade || 'all');
  const [catTab, setCatTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedModelId, setSelectedModelId] = useState(model?.id || CHEM_3D_CATALOG[0].id);

  const [rotX, setRotX] = useState(0.36);
  const [rotY, setRotY] = useState(-0.48);
  const [rotZ, setRotZ] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [autoRotate, setAutoRotate] = useState(Boolean(initialIsHyb));

  const [sliderVal, setSliderVal] = useState(resolvedInitialModel?.isHybridStage ? 100 : 85);
  const [secondSliderVal, setSecondSliderVal] = useState(55);
  const [activeGroupId, setActiveGroupId] = useState(null);
  const [selectedAtomIdx, setSelectedAtomIdx] = useState(null);
  const [layers, setLayers] = useState(DEFAULT_LAYERS);
  const [tickCount, setTickCount] = useState(0);

  useEffect(() => {
    setShowLibrary(Boolean(libraryMode));
    if (libraryMode) setFullscreen(true);
  }, [libraryMode, open]);

  useEffect(() => {
    if (!open) return;
    if (model?.id) {
      const nextMod = getChem3DModelById(model.id) || model;
      const nextIsHyb = isHybridStageOrOverlapModel(nextMod);
      setSelectedModelId(model.id);
      setActiveGroupId(null);
      setSelectedAtomIdx(null);
      if (nextIsHyb) {
        setFullscreen(true);
        setAutoRotate(true);
        setSliderVal(nextMod.isHybridStage ? 100 : 85);
        setLayers(DEFAULT_LAYERS);
      }
    }
  }, [model?.id, open]);

  // Đồng bộ góc xoay / thanh trượt / lớp hiển thị / nhóm chức từ Giáo viên qua WebRTC P2P
  useEffect(() => {
    if (!externalSyncState || typeof externalSyncState !== 'object') return;
    if (externalSyncState.modelId) setSelectedModelId(externalSyncState.modelId);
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
    if (model && model.id === selectedModelId) return getChem3DModelById(model.id) || model;
    return getChem3DModelById(selectedModelId) || model || CHEM_3D_CATALOG[0];
  }, [model, selectedModelId]);

  const isHybridView = isHybridStageOrOverlapModel(activeModel);

  const filteredCatalog = useMemo(
    () => searchChem3DCatalog({ query: searchQuery, grade: gradeTab, category: catTab }),
    [searchQuery, gradeTab, catTab],
  );

  const emitSync = useCallback(
    (patch = {}, immediate = false) => {
      if (!onSyncStateChange) return;
      onSyncStateChange(
        {
          modelId: patch.modelId ?? activeModel?.id ?? '',
          open: true,
          fullscreen: patch.fullscreen ?? fullscreen,
          rotX: patch.rotX ?? rotX,
          rotY: patch.rotY ?? rotY,
          rotZ: patch.rotZ ?? rotZ,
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
      rotX,
      rotY,
      rotZ,
      zoom,
      sliderVal,
      secondSliderVal,
      activeGroupId,
      selectedAtomIdx,
      layers,
    ],
  );

  const toggleLayer = (key) => {
    const nextLayers = { ...layers, [key]: !layers[key] };
    setLayers(nextLayers);
    emitSync({ layers: nextLayers }, true);
  };

  const selectHybridPreset = (presetId) => {
    const nextMod = getChem3DModelById(presetId);
    setSelectedModelId(presetId);
    setActiveGroupId(null);
    setSelectedAtomIdx(null);
    const nextSlider = nextMod?.isHybridStage ? 100 : 85;
    setSliderVal(nextSlider);
    setLayers(DEFAULT_LAYERS);
    emitSync(
      {
        modelId: presetId,
        sliderVal: nextSlider,
        activeGroupId: null,
        selectedAtomIdx: null,
        layers: DEFAULT_LAYERS,
      },
      true,
    );
  };

  const needsContinuousAnim = Boolean(
    open &&
      (autoRotate ||
        activeModel?.renderKind === 'bohr_atom' ||
        activeModel?.renderKind === 'metallic_lattice' ||
        activeModel?.renderKind?.startsWith('sim_')),
  );

  useEffect(() => {
    if (!needsContinuousAnim || typeof window === 'undefined') return undefined;
    const id = window.setInterval(() => {
      animPhaseRef.current += 0.055;
      if (autoRotate) {
        // Tự động xoay chậm mượt mà 360° quanh trục Y
        setRotY((prev) => Math.round((prev + 0.016) * 1000) / 1000);
      } else {
        setTickCount((c) => (c + 1) % 10000);
      }
    }, 42);
    return () => window.clearInterval(id);
  }, [needsContinuousAnim, autoRotate]);

  // Vẽ toàn bộ sân khấu 3D lên <canvas> với bảng màu Studio Khoa Học Tương Phản Cao
  useEffect(() => {
    if (!open) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext?.('2d');
    if (!canvas || !ctx) return;

    const dpr = Math.min(2.5, Math.max(1, (typeof window !== 'undefined' && window.devicePixelRatio) || 1));
    const cssW = canvas.clientWidth || (fullscreen || inline ? 720 : 450);
    const cssH = canvas.clientHeight || (fullscreen ? 420 : inline ? 340 : 285);
    const targetW = Math.round(cssW * dpr);
    const targetH = Math.round(cssH * dpr);
    if (canvas.width !== targetW) canvas.width = targetW;
    if (canvas.height !== targetH) canvas.height = targetH;

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Nền sân khấu Studio Khoa Học tối sâu mượt (#111827 -> #0B1120)
    const bgGrad = ctx.createRadialGradient(
      cssW * 0.5,
      cssH * 0.44,
      24,
      cssW * 0.5,
      cssH * 0.5,
      Math.max(cssW, cssH) * 0.76,
    );
    bgGrad.addColorStop(0, SCIENTIFIC_ORBITAL_PALETTE.stageBgInner);
    bgGrad.addColorStop(1, SCIENTIFIC_ORBITAL_PALETTE.stageBgOuter);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, cssW, cssH);

    const camera = { rotX, rotY, rotZ, zoom, width: cssW, height: cssH };
    const phase = animPhaseRef.current;
    projectedAtomsRef.current = [];

    const kind = activeModel?.renderKind || 'molecule';
    const isSim2D = kind.startsWith('sim_');
    if (!isSim2D) {
      draw3DFloorGrid(ctx, camera, cssW, cssH);
    }

    if (kind === 'bohr_atom') {
      draw3DAxes(ctx, camera, cssW, cssH);
      const center = projectPoint3D([0, 0, 0], camera);
      const shells = activeModel.shells || [2, 4];

      shells.forEach((eCount, sIdx) => {
        const radius3D = 0.85 + sIdx * 0.62;
        const tilt = sIdx * 0.42;
        ctx.save();
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        for (let step = 0; step <= 48; step += 1) {
          const a = (step / 48) * Math.PI * 2;
          const pt = projectPoint3D(
            [Math.cos(a) * radius3D, Math.sin(a) * radius3D * Math.cos(tilt), Math.sin(a) * radius3D * Math.sin(tilt)],
            camera,
          );
          if (step === 0) ctx.moveTo(pt.sx, pt.sy);
          else ctx.lineTo(pt.sx, pt.sy);
        }
        ctx.stroke();
        ctx.restore();

        for (let k = 0; k < eCount; k += 1) {
          const a = (k / eCount) * Math.PI * 2 + phase * (1.2 - sIdx * 0.22);
          const ep = projectPoint3D(
            [Math.cos(a) * radius3D, Math.sin(a) * radius3D * Math.cos(tilt), Math.sin(a) * radius3D * Math.sin(tilt)],
            camera,
          );
          drawShadedSphere(ctx, ep.sx, ep.sy, Math.max(5, 6.5 * ep.scale), '#FACC15', '');
        }
      });

      drawShadedSphere(ctx, center.sx, center.sy, Math.max(16, 22 * center.scale), '#EF4444', `+${activeModel.atomicZ || 6}`);
    } else if (kind === 'atomic_orbital') {
      draw3DAxes(ctx, camera, cssW, cssH);
      const center = projectPoint3D([0, 0, 0], camera);
      const aoColor = activeModel.aoColor || '#3B82F6';

      if (activeModel.aoType === 's') {
        ctx.save();
        const r = Math.min(cssW, cssH) * 0.24 * zoom;
        const g = ctx.createRadialGradient(center.sx - r * 0.28, center.sy - r * 0.28, r * 0.08, center.sx, center.sy, r);
        g.addColorStop(0, 'rgba(255,255,255,0.92)');
        g.addColorStop(0.45, 'rgba(59, 130, 246, 0.72)');
        g.addColorStop(1, 'rgba(30, 64, 175, 0.12)');
        ctx.beginPath();
        ctx.arc(center.sx, center.sy, r, 0, Math.PI * 2);
        ctx.fillStyle = g;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#60A5FA';
        ctx.stroke();
        ctx.restore();
      } else if (activeModel.aoType === 'd') {
        const dDirs = [
          [1.35, 1.35, 0, '+'],
          [-1.35, -1.35, 0, '+'],
          [-1.35, 1.35, 0, '−'],
          [1.35, -1.35, 0, '−'],
        ];
        dDirs
          .map(([dx, dy, dz, sign]) => ({ ...projectPoint3D([dx, dy, dz], camera), sign }))
          .sort((a, b) => a.depth - b.depth)
          .forEach((tip) => {
            drawOrbitalLobe2D(ctx, center.sx, center.sy, tip.sx, tip.sy, 26 * zoom, aoColor, 0.68, tip.sign);
          });
      } else {
        const axisVec =
          activeModel.aoType === 'py' ? [0, 1.85, 0] : activeModel.aoType === 'pz' ? [0, 0, 1.85] : [1.85, 0, 0];
        const posTip = { ...projectPoint3D(axisVec, camera), sign: '+' };
        const negTip = { ...projectPoint3D([-axisVec[0], -axisVec[1], -axisVec[2]], camera), sign: '−' };
        [posTip, negTip]
          .sort((a, b) => a.depth - b.depth)
          .forEach((tip) => {
            drawOrbitalLobe2D(ctx, center.sx, center.sy, tip.sx, tip.sy, 34 * zoom, aoColor, 0.72, tip.sign);
          });
      }
      drawShadedSphere(ctx, center.sx, center.sy, 7, '#F8FAFC', '');
    } else if (kind === 'hybridization') {
      draw3DAxes(ctx, camera, cssW, cssH);
      const t = Math.max(0, Math.min(1, sliderVal / 100));
      const palSigma = SCIENTIFIC_ORBITAL_PALETTE.sigma;
      const palPi1 = SCIENTIFIC_ORBITAL_PALETTE.pi1;
      const palPi2 = SCIENTIFIC_ORBITAL_PALETTE.pi2;

      if (layers.showAngles && t >= 0.2) {
        draw3DReferencePlaneAndAngle(ctx, activeModel, camera, zoom);
      }

      const atoms = activeModel.atoms || [{ el: 'C', pos: [0, 0, 0], note: 'Nguyên tử trung tâm' }];
      const bonds = activeModel.bonds || [];
      const interp = interpolateHybridOrbitals(activeModel.hybType || 'sp3', sliderVal);
      const drawables = [];

      const projected = atoms.map((atom, idx) => {
        const p = projectPoint3D(atom.pos, camera);
        const meta = CPK_COLORS[atom.el] || CPK_COLORS.C;
        const pixelRadius = Math.max(8, meta.radius * p.unitPx * 0.56);
        return {
          ...p,
          atomIndex: idx,
          atom,
          meta,
          pixelRadius,
          isHighlighted: selectedAtomIdx === idx,
        };
      });
      projectedAtomsRef.current = projected;

      // AO s thuần mờ dần khi lai hóa 0% -> 100%
      if (layers.showSigma && interp.sSphereWeight > 0.05) {
        const c0 = projected[0] || projectPoint3D([0, 0, 0], camera);
        drawables.push({
          depth: c0.depth - 0.1,
          draw: () => {
            ctx.save();
            ctx.globalAlpha = interp.sSphereWeight * 0.45;
            const r = 38 * zoom;
            const g = ctx.createRadialGradient(c0.sx - r * 0.25, c0.sy - r * 0.25, r * 0.1, c0.sx, c0.sy, r);
            g.addColorStop(0, '#E0F2FE');
            g.addColorStop(0.5, '#06B6D4');
            g.addColorStop(1, 'rgba(2, 132, 199, 0.1)');
            ctx.beginPath();
            ctx.arc(c0.sx, c0.sy, r, 0, Math.PI * 2);
            ctx.fillStyle = g;
            ctx.fill();
            ctx.restore();
          },
        });
      }

      // 1. Khung liên kết σ & các thùy orbital lai hóa Cyan–Teal (#06B6D4 -> #0284C7, lõi sáng #CFFAFE)
      if (layers.showSigma) {
        if (bonds.length > 0 && t > 0.12) {
          for (const bd of bonds) {
            const pa = projected[bd.a];
            const pb = projected[bd.b];
            if (!pa || !pb) continue;
            const mid3D = [
              atoms[bd.a].pos[0] + (atoms[bd.b].pos[0] - atoms[bd.a].pos[0]) * (0.35 + 0.35 * t),
              atoms[bd.a].pos[1] + (atoms[bd.b].pos[1] - atoms[bd.a].pos[1]) * (0.35 + 0.35 * t),
              atoms[bd.a].pos[2] + (atoms[bd.b].pos[2] - atoms[bd.a].pos[2]) * (0.35 + 0.35 * t),
            ];
            const tipProj = projectPoint3D(mid3D, camera);

            drawables.push({
              depth: (pa.depth + pb.depth) / 2 - 0.05,
              draw: () => {
                // Thùy lai hóa giọt nước hướng dọc liên kết σ
                drawOrbitalLobe2D(ctx, pa.sx, pa.sy, tipProj.sx, tipProj.sy, 20 * zoom, palSigma.start, 0.56 * t, '', {
                  coreColor: palSigma.core,
                  colorEnd: palSigma.end,
                  strokeColor: palSigma.stroke,
                  glow: true,
                });

                // Trục khung xương liên kết σ sắc nét
                ctx.save();
                ctx.globalAlpha = 0.25 + 0.72 * t;
                ctx.lineCap = 'round';
                ctx.strokeStyle = palSigma.end;
                ctx.lineWidth = 6 * zoom;
                ctx.beginPath();
                ctx.moveTo(pa.sx, pa.sy);
                ctx.lineTo(pb.sx, pb.sy);
                ctx.stroke();

                ctx.strokeStyle = palSigma.core;
                ctx.lineWidth = 2.2 * zoom;
                ctx.beginPath();
                ctx.moveTo(pa.sx, pa.sy);
                ctx.lineTo(pb.sx, pb.sy);
                ctx.stroke();
                ctx.restore();
              },
            });
          }
        }

        // Các thùy AO đang tổ hợp quanh nguyên tử trung tâm (nổi rõ ở 0% -> 75% hoặc mô hình đơn tâm)
        if (bonds.length === 0 || t < 0.85) {
          const baseCenter3D = atoms[0]?.pos || [0, 0, 0];
          const baseProj = projected[0] || projectPoint3D(baseCenter3D, camera);
          const blendAlpha = bonds.length === 0 ? 0.74 : 0.68 * (1 - t * 0.65);

          for (const lb of interp.hybridLobes) {
            const fTip = projectPoint3D(
              [
                baseCenter3D[0] + lb.dir[0] * 1.48 * lb.frontScale,
                baseCenter3D[1] + lb.dir[1] * 1.48 * lb.frontScale,
                baseCenter3D[2] + lb.dir[2] * 1.48 * lb.frontScale,
              ],
              camera,
            );
            drawables.push({
              depth: fTip.depth,
              draw: () =>
                drawOrbitalLobe2D(ctx, baseProj.sx, baseProj.sy, fTip.sx, fTip.sy, 26 * zoom, palSigma.start, blendAlpha, 'σ', {
                  coreColor: palSigma.core,
                  colorEnd: palSigma.end,
                  strokeColor: palSigma.stroke,
                }),
            });
          }
        }
      }

      // 2. Các AO p thuần & Mây liên kết π₁ (Hồng San Hô #F43F5E -> #E11D48, alpha ~ 0.42) & π₂ (Vàng Hổ Phách #F59E0B -> #D97706)
      if (Array.isArray(activeModel.piBridges) && activeModel.piBridges.length > 0) {
        for (const br of activeModel.piBridges) {
          const isPi2 = br.kind === 'pi2';
          if (isPi2 && !layers.showPi2) continue;
          if (!isPi2 && !layers.showPi1) continue;
          const pal = isPi2 ? palPi2 : palPi1;
          const badge = isPi2 ? 'π₂' : 'π₁';

          const c1 = projectPoint3D(br.p1, camera);
          const c2 = projectPoint3D(br.p2, camera);

          for (const sign of [1, -1]) {
            const t1 = projectPoint3D(
              [br.p1[0] + br.axis[0] * sign, br.p1[1] + br.axis[1] * sign, br.p1[2] + br.axis[2] * sign],
              camera,
            );
            const t2 = projectPoint3D(
              [br.p2[0] + br.axis[0] * sign, br.p2[1] + br.axis[1] * sign, br.p2[2] + br.axis[2] * sign],
              camera,
            );

            // Thùy AO p thuần trên từng nguyên tử
            drawables.push({
              depth: t1.depth - 0.02,
              draw: () =>
                drawOrbitalLobe2D(ctx, c1.sx, c1.sy, t1.sx, t1.sy, 19 * zoom, pal.start, pal.alpha, '', {
                  coreColor: pal.core,
                  colorEnd: pal.end,
                  strokeColor: pal.stroke,
                }),
            });
            drawables.push({
              depth: t2.depth - 0.02,
              draw: () =>
                drawOrbitalLobe2D(ctx, c2.sx, c2.sy, t2.sx, t2.sy, 19 * zoom, pal.start, pal.alpha, '', {
                  coreColor: pal.core,
                  colorEnd: pal.end,
                  strokeColor: pal.stroke,
                }),
            });

            // Đám mây xen phủ bên π₁ / π₂ mượt mà không viền nét đứt
            if (t >= 0.2) {
              drawables.push({
                depth: (t1.depth + t2.depth) / 2,
                draw: () =>
                  drawPiCloudBridge(
                    ctx,
                    t1,
                    t2,
                    c1,
                    c2,
                    pal,
                    pal.alpha * Math.min(1, t * 1.15),
                    sign === 1 ? badge : '',
                  ),
              });
            }
          }
        }
      } else if (activeModel.hasAromaticPi && layers.showPi1) {
        // Hệ vòng mây π₁ giải tỏa trên & dưới mặt phẳng vòng thơm Benzene (C₆H₆)
        const ringAtoms = atoms.slice(0, 6);
        for (const at of ringAtoms) {
          const cProj = projectPoint3D(at.pos, camera);
          for (const sign of [1, -1]) {
            const pTip = projectPoint3D([at.pos[0], at.pos[1], sign * 0.92], camera);
            drawables.push({
              depth: pTip.depth - 0.03,
              draw: () =>
                drawOrbitalLobe2D(ctx, cProj.sx, cProj.sy, pTip.sx, pTip.sy, 15 * zoom, palPi1.start, 0.34, '', {
                  coreColor: palPi1.core,
                  colorEnd: palPi1.end,
                  strokeColor: palPi1.stroke,
                }),
            });
          }
        }

        if (t >= 0.22) {
          for (const zOff of [0.68, -0.68]) {
            const ringPts = [];
            for (let s = 0; s <= 36; s += 1) {
              const ang = (s / 36) * Math.PI * 2;
              ringPts.push(projectPoint3D([Math.cos(ang) * 1.18, Math.sin(ang) * 1.18, zOff], camera));
            }
            const avgDepth = ringPts.reduce((acc, p) => acc + p.depth, 0) / ringPts.length;
            drawables.push({
              depth: avgDepth,
              draw: () => {
                ctx.save();
                ctx.globalAlpha = palPi1.alpha * Math.min(1, t * 1.15);
                ctx.strokeStyle = palPi1.start;
                ctx.shadowColor = palPi1.stroke;
                ctx.shadowBlur = 14;
                ctx.lineWidth = 14 * zoom;
                ctx.lineJoin = 'round';
                ctx.lineCap = 'round';
                ctx.beginPath();
                ringPts.forEach((pt, idx) => {
                  if (idx === 0) ctx.moveTo(pt.sx, pt.sy);
                  else ctx.lineTo(pt.sx, pt.sy);
                });
                ctx.closePath();
                ctx.stroke();

                ctx.shadowBlur = 0;
                ctx.globalAlpha = 0.52 * t;
                ctx.strokeStyle = palPi1.core;
                ctx.lineWidth = 4 * zoom;
                ctx.stroke();
                ctx.restore();
              },
            });
          }
        }
      } else {
        // AO p thuần trống trên BeCl₂ (sp) hoặc BF₃ (sp²)
        const c0 = atoms[0]?.pos || [0, 0, 0];
        const cProj = projected[0] || projectPoint3D(c0, camera);
        for (const unhyb of interp.unhybridized) {
          const isPi2 = unhyb.piKind === 'pi2';
          if (isPi2 && !layers.showPi2) continue;
          if (!isPi2 && !layers.showPi1) continue;
          const pal = isPi2 ? palPi2 : palPi1;
          for (const sign of [1, -1]) {
            const pTip = projectPoint3D(
              [c0[0] + unhyb.dir[0] * 1.32 * sign, c0[1] + unhyb.dir[1] * 1.32 * sign, c0[2] + unhyb.dir[2] * 1.32 * sign],
              camera,
            );
            drawables.push({
              depth: pTip.depth,
              draw: () =>
                drawOrbitalLobe2D(ctx, cProj.sx, cProj.sy, pTip.sx, pTip.sy, 19 * zoom, pal.start, pal.alpha, sign === 1 ? 'p' : '', {
                  coreColor: pal.core,
                  colorEnd: pal.end,
                  strokeColor: pal.stroke,
                }),
            });
          }
        }
      }

      // 3. Cặp electron tự do (Lone pair Vàng Chanh #FACC15 + 2 chấm sáng rõ bên trong thùy)
      if (layers.showLonePairs && Array.isArray(activeModel.lonePairDirs)) {
        const c0 = atoms[0]?.pos || [0, 0, 0];
        const cProj = projected[0] || projectPoint3D(c0, camera);
        const lpScale = 0.55 + 0.45 * t;
        for (const lpVec of activeModel.lonePairDirs) {
          const lpTip = projectPoint3D(
            [c0[0] + lpVec[0] * lpScale, c0[1] + lpVec[1] * lpScale, c0[2] + lpVec[2] * lpScale],
            camera,
          );
          drawables.push({
            depth: lpTip.depth,
            draw: () => drawLonePairLobeWithDots(ctx, cProj.sx, cProj.sy, lpTip.sx, lpTip.sy, 24 * zoom, zoom),
          });
        }
      }

      // 4. Các quả cầu nguyên tử 3D (Carbon #1E293B viền #94A3B8, Hydrogen #F8FAFC bạc, N #2563EB, O #EF4444)
      for (const pAtom of projected) {
        const atomAlpha = pAtom.atomIndex === 0 ? 1 : 0.35 + 0.65 * t;
        drawables.push({
          depth: pAtom.depth + 0.02,
          draw: () => {
            ctx.save();
            ctx.globalAlpha = atomAlpha;
            drawShadedSphere(
              ctx,
              pAtom.sx,
              pAtom.sy,
              pAtom.pixelRadius,
              pAtom.meta.hex,
              pAtom.atom.el,
              pAtom.isHighlighted,
              pAtom.meta.border,
            );
            ctx.restore();
          },
        });
      }

      sortPrimitivesByDepth(drawables).forEach((d) => d.draw());
    } else if (kind === 'orbital_overlap') {
      const ovl = computeOverlapState(activeModel.overlapKind, sliderVal);
      const leftC = projectPoint3D([-ovl.halfDist, 0, 0], camera);
      const rightC = projectPoint3D([ovl.halfDist, 0, 0], camera);
      const midC = projectPoint3D([0, 0, 0], camera);
      const palSigma = SCIENTIFIC_ORBITAL_PALETTE.sigma;
      const palPi1 = SCIENTIFIC_ORBITAL_PALETTE.pi1;
      const palPi2 = SCIENTIFIC_ORBITAL_PALETTE.pi2;

      const kindOvl = activeModel.overlapKind;
      if (layers.showSigma) {
        if (kindOvl === 'ss' || kindOvl === 'sp') {
          ctx.save();
          ctx.globalAlpha = 0.56;
          const r = 42 * zoom;
          const g = ctx.createRadialGradient(leftC.sx - r * 0.25, leftC.sy - r * 0.25, r * 0.1, leftC.sx, leftC.sy, r);
          g.addColorStop(0, palSigma.core);
          g.addColorStop(0.5, palSigma.start);
          g.addColorStop(1, palSigma.end);
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(leftC.sx, leftC.sy, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else {
          const lIn = projectPoint3D([-ovl.halfDist + 1.15, 0, 0], camera);
          const lOut = projectPoint3D([-ovl.halfDist - 0.95, 0, 0], camera);
          drawOrbitalLobe2D(ctx, leftC.sx, leftC.sy, lIn.sx, lIn.sy, 26 * zoom, palSigma.start, 0.65, 'σ', {
            coreColor: palSigma.core,
            colorEnd: palSigma.end,
            strokeColor: palSigma.stroke,
          });
          drawOrbitalLobe2D(ctx, leftC.sx, leftC.sy, lOut.sx, lOut.sy, 18 * zoom, palSigma.start, 0.35, '', {
            coreColor: palSigma.core,
            colorEnd: palSigma.end,
            strokeColor: palSigma.stroke,
          });
        }

        if (kindOvl === 'ss') {
          ctx.save();
          ctx.globalAlpha = 0.56;
          const r = 42 * zoom;
          const g = ctx.createRadialGradient(rightC.sx - r * 0.25, rightC.sy - r * 0.25, r * 0.1, rightC.sx, rightC.sy, r);
          g.addColorStop(0, palSigma.core);
          g.addColorStop(0.5, palSigma.start);
          g.addColorStop(1, palSigma.end);
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(rightC.sx, rightC.sy, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else {
          const rIn = projectPoint3D([ovl.halfDist - 1.15, 0, 0], camera);
          const rOut = projectPoint3D([ovl.halfDist + 0.95, 0, 0], camera);
          drawOrbitalLobe2D(ctx, rightC.sx, rightC.sy, rIn.sx, rIn.sy, 26 * zoom, palSigma.start, 0.65, 'σ', {
            coreColor: palSigma.core,
            colorEnd: palSigma.end,
            strokeColor: palSigma.stroke,
          });
          drawOrbitalLobe2D(ctx, rightC.sx, rightC.sy, rOut.sx, rOut.sy, 18 * zoom, palSigma.start, 0.35, '', {
            coreColor: palSigma.core,
            colorEnd: palSigma.end,
            strokeColor: palSigma.stroke,
          });
        }
      }

      // Đám mây xen phủ bên tạo liên kết π₁ (Hồng San Hô) & π₂ (Vàng Hổ Phách)
      if (ovl.piCount >= 1 && layers.showPi1) {
        const lTop = projectPoint3D([-ovl.halfDist, 1.32, 0], camera);
        const rTop = projectPoint3D([ovl.halfDist, 1.32, 0], camera);
        const lBot = projectPoint3D([-ovl.halfDist, -1.32, 0], camera);
        const rBot = projectPoint3D([ovl.halfDist, -1.32, 0], camera);
        drawOrbitalLobe2D(ctx, leftC.sx, leftC.sy, lTop.sx, lTop.sy, 19 * zoom, palPi1.start, palPi1.alpha, '', {
          coreColor: palPi1.core,
          colorEnd: palPi1.end,
          strokeColor: palPi1.stroke,
        });
        drawOrbitalLobe2D(ctx, rightC.sx, rightC.sy, rTop.sx, rTop.sy, 19 * zoom, palPi1.start, palPi1.alpha, '', {
          coreColor: palPi1.core,
          colorEnd: palPi1.end,
          strokeColor: palPi1.stroke,
        });
        drawOrbitalLobe2D(ctx, leftC.sx, leftC.sy, lBot.sx, lBot.sy, 19 * zoom, palPi1.start, palPi1.alpha, '', {
          coreColor: palPi1.core,
          colorEnd: palPi1.end,
          strokeColor: palPi1.stroke,
        });
        drawOrbitalLobe2D(ctx, rightC.sx, rightC.sy, rBot.sx, rBot.sy, 19 * zoom, palPi1.start, palPi1.alpha, '', {
          coreColor: palPi1.core,
          colorEnd: palPi1.end,
          strokeColor: palPi1.stroke,
        });

        if (ovl.piStrength > 0.1) {
          drawPiCloudBridge(ctx, lTop, rTop, leftC, rightC, palPi1, ovl.piStrength * palPi1.alpha, 'π₁');
          drawPiCloudBridge(ctx, lBot, rBot, leftC, rightC, palPi1, ovl.piStrength * palPi1.alpha, '');
        }
      }

      if (ovl.piCount >= 2 && layers.showPi2) {
        const lZ1 = projectPoint3D([-ovl.halfDist, 0, 1.32], camera);
        const rZ1 = projectPoint3D([ovl.halfDist, 0, 1.32], camera);
        const lZ2 = projectPoint3D([-ovl.halfDist, 0, -1.32], camera);
        const rZ2 = projectPoint3D([ovl.halfDist, 0, -1.32], camera);
        drawOrbitalLobe2D(ctx, leftC.sx, leftC.sy, lZ1.sx, lZ1.sy, 18 * zoom, palPi2.start, palPi2.alpha, '', {
          coreColor: palPi2.core,
          colorEnd: palPi2.end,
          strokeColor: palPi2.stroke,
        });
        drawOrbitalLobe2D(ctx, rightC.sx, rightC.sy, rZ1.sx, rZ1.sy, 18 * zoom, palPi2.start, palPi2.alpha, '', {
          coreColor: palPi2.core,
          colorEnd: palPi2.end,
          strokeColor: palPi2.stroke,
        });
        drawOrbitalLobe2D(ctx, leftC.sx, leftC.sy, lZ2.sx, lZ2.sy, 18 * zoom, palPi2.start, palPi2.alpha, '', {
          coreColor: palPi2.core,
          colorEnd: palPi2.end,
          strokeColor: palPi2.stroke,
        });
        drawOrbitalLobe2D(ctx, rightC.sx, rightC.sy, rZ2.sx, rZ2.sy, 18 * zoom, palPi2.start, palPi2.alpha, '', {
          coreColor: palPi2.core,
          colorEnd: palPi2.end,
          strokeColor: palPi2.stroke,
        });

        if (ovl.piStrength > 0.1) {
          drawPiCloudBridge(ctx, lZ1, rZ1, leftC, rightC, palPi2, ovl.piStrength * palPi2.alpha, 'π₂');
          drawPiCloudBridge(ctx, lZ2, rZ2, leftC, rightC, palPi2, ovl.piStrength * palPi2.alpha, '');
        }
      }

      if (layers.showSigma && ovl.sigmaStrength > 0.05) {
        ctx.save();
        ctx.globalAlpha = ovl.sigmaStrength * 0.88;
        ctx.fillStyle = palSigma.core;
        ctx.shadowColor = palSigma.stroke;
        ctx.shadowBlur = 18;
        ctx.beginPath();
        ctx.ellipse(midC.sx, midC.sy, 18 * zoom, 11 * zoom, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      drawShadedSphere(ctx, leftC.sx, leftC.sy, 9.5 * leftC.scale, '#1E293B', '', false, '#94A3B8');
      drawShadedSphere(ctx, rightC.sx, rightC.sy, 9.5 * rightC.scale, '#1E293B', '', false, '#94A3B8');
    } else if (kind === 'sim_enthalpy') {
      const padX = 52;
      const baseY = cssH - 42;
      const topY = 44;
      const isExo = activeModel.simSubtype === 'exo_combustion' ? true : sliderVal <= 50;
      const reactY = isExo ? topY + 75 : baseY - 65;
      const prodY = isExo ? baseY - 52 : topY + 70;
      const peakY = topY + 18;
      const catPeakY = topY + 55;

      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(padX, topY - 10);
      ctx.lineTo(padX, baseY);
      ctx.lineTo(cssW - 28, baseY);
      ctx.stroke();

      ctx.save();
      ctx.setLineDash([6, 5]);
      ctx.strokeStyle = '#10B981';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(padX + 20, reactY);
      ctx.lineTo(padX + 95, reactY);
      ctx.quadraticCurveTo(cssW * 0.5, catPeakY, cssW - 125, prodY);
      ctx.lineTo(cssW - 42, prodY);
      ctx.stroke();
      ctx.restore();

      ctx.strokeStyle = isExo ? '#F97316' : '#38BDF8';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(padX + 20, reactY);
      ctx.lineTo(padX + 95, reactY);
      ctx.quadraticCurveTo(cssW * 0.5, peakY - 22, cssW - 125, prodY);
      ctx.lineTo(cssW - 42, prodY);
      ctx.stroke();

      ctx.fillStyle = '#F8FAFC';
      ctx.font = '800 12px system-ui, sans-serif';
      ctx.fillText('Chất đầu (CD)', padX + 22, reactY - 10);
      ctx.fillText('Sản phẩm (SP)', cssW - 125, prodY - 10);
      ctx.fillStyle = isExo ? '#FB923C' : '#38BDF8';
      ctx.font = '900 13px system-ui, sans-serif';
      ctx.fillText(
        isExo ? 'ΔᵣH°₂₉₈ < 0 (Phản ứng TỎA NHIỆT)' : 'ΔᵣH°₂₉₈ > 0 (Phản ứng THU NHIỆT)',
        cssW * 0.5 - 95,
        baseY + 26,
      );
      ctx.fillStyle = '#34D399';
      ctx.font = '700 11px system-ui, sans-serif';
      ctx.fillText('Đường nét đứt xanh: Có chất xúc tác (giảm Eₐ)', padX + 16, topY - 14);
    } else if (kind === 'sim_kinetics') {
      const speedFactor = 0.5 + (sliderVal / 100) * 2.2;
      const boxM = 36;
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.5)';
      ctx.lineWidth = 2;
      ctx.strokeRect(boxM, boxM, cssW - boxM * 2, cssH - boxM * 2 - 18);

      const count = 10 + Math.floor(sliderVal / 12);
      for (let i = 0; i < count; i += 1) {
        const px =
          boxM +
          22 +
          ((Math.sin(phase * speedFactor * (0.8 + (i % 4) * 0.25) + i * 1.7) + 1) * 0.5) * (cssW - boxM * 2 - 44);
        const py =
          boxM +
          22 +
          ((Math.cos(phase * speedFactor * (0.7 + (i % 3) * 0.3) + i * 2.3) + 1) * 0.5) * (cssH - boxM * 2 - 62);
        const isA = i % 2 === 0;
        drawShadedSphere(
          ctx,
          px,
          py,
          10,
          isA ? '#38BDF8' : '#F97316',
          isA ? 'A' : 'B',
          sliderVal > 70 && i % 5 === 0,
        );
      }
      ctx.fillStyle = '#FACC15';
      ctx.font = '800 12px system-ui, sans-serif';
      ctx.fillText(
        `Tốc độ va chạm hiệu quả: ×${speedFactor.toFixed(1)} (Tăng C, T, P, diện tích bề mặt & xúc tác)`,
        boxM,
        cssH - 14,
      );
    } else if (kind === 'sim_lechatelier') {
      const isNo2 = activeModel.eqSubtype === 'no2_n2o4';
      const tempPct = sliderVal;
      const pressPct = secondSliderVal;
      const no2Fraction = Math.max(0.08, Math.min(0.95, 0.5 + (tempPct - 50) * 0.007 - (pressPct - 50) * 0.005));

      const cylW = Math.min(260, cssW * 0.56);
      const cylX = (cssW - cylW) / 2;
      const pistonTop = 36 + (pressPct / 100) * 65;
      const cylBot = cssH - 46;

      ctx.save();
      ctx.fillStyle = isNo2
        ? `rgba(180, 52, 18, ${0.12 + no2Fraction * 0.76})`
        : `rgba(56, 189, 248, ${0.15 + (1 - no2Fraction) * 0.45})`;
      ctx.fillRect(cylX, pistonTop, cylW, cylBot - pistonTop);
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(cylX, 32, cylW, cylBot - 32);

      ctx.fillStyle = '#94A3B8';
      ctx.fillRect(cylX + 3, pistonTop - 10, cylW - 6, 10);
      ctx.fillRect(cylX + cylW / 2 - 6, 14, 12, pistonTop - 24);
      ctx.restore();

      for (let i = 0; i < 12; i += 1) {
        const gx = cylX + 20 + ((Math.sin(phase + i * 2.1) + 1) * 0.5) * (cylW - 40);
        const gy =
          pistonTop + 18 + ((Math.cos(phase * 0.9 + i * 1.4) + 1) * 0.5) * Math.max(24, cylBot - pistonTop - 36);
        const isProduct = i / 12 > no2Fraction;
        drawShadedSphere(
          ctx,
          gx,
          gy,
          isProduct ? 11 : 8,
          isNo2 ? (isProduct ? '#E2E8F0' : '#EA580C') : isProduct ? '#2563EB' : '#F8FAFC',
          isNo2 ? (isProduct ? 'N₂O₄' : 'NO₂') : isProduct ? 'NH₃' : 'N₂/H₂',
        );
      }

      ctx.fillStyle = '#F8FAFC';
      ctx.font = '800 12px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(
        isNo2
          ? `Tỉ lệ màu nâu đỏ NO₂: ${Math.round(no2Fraction * 100)}% · N₂O₄ không màu: ${Math.round((1 - no2Fraction) * 100)}%`
          : `Hiệu suất chuyển dịch tạo NH₃ tương đối: ${Math.round((1 - no2Fraction) * 100)}%`,
        cssW / 2,
        cssH - 16,
      );
    } else if (kind === 'sim_electrochem') {
      const isGalv = activeModel.cellSubtype === 'galvanic';
      const midX = cssW / 2;
      const topWireY = 38;
      const beakerTop = 96;
      const beakerBot = cssH - 42;

      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 2;
      if (isGalv) {
        ctx.fillStyle = 'rgba(148, 163, 184, 0.16)';
        ctx.fillRect(48, beakerTop + 22, midX - 72, beakerBot - beakerTop - 22);
        ctx.strokeRect(48, beakerTop, midX - 72, beakerBot - beakerTop);

        ctx.fillStyle = 'rgba(14, 165, 233, 0.28)';
        ctx.fillRect(midX + 24, beakerTop + 22, midX - 72, beakerBot - beakerTop - 22);
        ctx.strokeRect(midX + 24, beakerTop, midX - 72, beakerBot - beakerTop);

        ctx.strokeStyle = '#FACC15';
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.moveTo(midX - 42, beakerTop + 48);
        ctx.lineTo(midX - 42, beakerTop - 8);
        ctx.lineTo(midX + 42, beakerTop - 8);
        ctx.lineTo(midX + 42, beakerTop + 48);
        ctx.stroke();
      } else {
        ctx.fillStyle = 'rgba(14, 165, 233, 0.25)';
        ctx.fillRect(72, beakerTop + 22, cssW - 144, beakerBot - beakerTop - 22);
        ctx.strokeRect(72, beakerTop, cssW - 144, beakerBot - beakerTop);
      }

      const leftElecX = isGalv ? 92 : 130;
      const rightElecX = isGalv ? cssW - 108 : cssW - 146;

      ctx.fillStyle = isGalv ? '#94A3B8' : '#EA580C';
      ctx.fillRect(leftElecX - 10, beakerTop - 16, 20, beakerBot - beakerTop - 12);
      ctx.fillStyle = isGalv ? '#EA580C' : '#475569';
      ctx.fillRect(rightElecX - 10, beakerTop - 16, 20, beakerBot - beakerTop - 12);

      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(leftElecX, beakerTop - 16);
      ctx.lineTo(leftElecX, topWireY);
      ctx.lineTo(rightElecX, topWireY);
      ctx.lineTo(rightElecX, beakerTop - 16);
      ctx.stroke();

      for (let k = 0; k < 5; k += 1) {
        const t = (phase * 0.28 + k * 0.2) % 1;
        const dirT = isGalv ? t : 1 - t;
        const ex = leftElecX + dirT * (rightElecX - leftElecX);
        drawShadedSphere(ctx, ex, topWireY, 6.5, '#FACC15', '');
      }

      if (!isGalv) {
        for (let b = 0; b < 5; b += 1) {
          const by = beakerBot - 24 - ((phase * 28 + b * 24) % Math.max(40, beakerBot - beakerTop - 40));
          drawShadedSphere(ctx, rightElecX + 16 + (b % 2) * 7, by, 5, '#22C55E', '');
        }
      }

      ctx.fillStyle = '#F8FAFC';
      ctx.font = '800 11px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(isGalv ? 'Anode (−) Zn → Zn²⁺ + 2e' : 'Cathode (−) Cu²⁺ + 2e → Cu', leftElecX + 18, cssH - 16);
      ctx.fillText(isGalv ? 'Cathode (+) Cu²⁺ + 2e → Cu' : 'Anode (+) 2Cl⁻ → Cl₂↑ + 2e', rightElecX - 18, cssH - 16);
      ctx.fillStyle = '#FACC15';
      ctx.fillText(isGalv ? 'Dòng e⁻ (E°pin = 1,10 V) →' : '← Nguồn điện DC một chiều', midX, topWireY - 12);
    } else if (kind === 'sim_lab_tubes' || kind === 'sim_redox_transfer') {
      if (kind === 'sim_redox_transfer') {
        const leftX = cssW * 0.28;
        const rightX = cssW * 0.72;
        const midY = cssH * 0.52;
        drawShadedSphere(ctx, leftX, midY, 32, '#3B82F6', 'Khử');
        drawShadedSphere(ctx, rightX, midY, 32, '#EF4444', 'OXH');
        for (let k = 0; k < 4; k += 1) {
          const t = (phase * 0.25 + k * 0.25) % 1;
          const ex = leftX + (rightX - leftX) * t;
          const ey = midY - Math.sin(t * Math.PI) * 68;
          drawShadedSphere(ctx, ex, ey, 8, '#FACC15', 'e');
        }
        ctx.fillStyle = '#FACC15';
        ctx.font = '800 12px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Chất khử nhường electron → Chất oxi hóa nhận electron', cssW / 2, cssH - 20);
      } else {
        const tubeXs = [cssW * 0.25, cssW * 0.5, cssW * 0.75];
        const labels = ['Khí bay lên ↑', 'Kết tủa trắng ↓', 'Đổi màu phức / chỉ thị'];
        const colors = ['rgba(56,189,248,0.35)', 'rgba(248,250,252,0.82)', 'rgba(37,99,235,0.68)'];
        tubeXs.forEach((tx, idx) => {
          ctx.strokeStyle = '#CBD5E1';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.roundRect?.(tx - 24, 62, 48, cssH - 122, [4, 4, 24, 24]);
          ctx.stroke();
          ctx.fillStyle = colors[idx];
          ctx.fillRect(tx - 21, cssH - 128, 42, 64);

          if (idx === 0) {
            for (let b = 0; b < 4; b += 1) {
              const by = cssH - 76 - ((phase * 25 + b * 18) % 58);
              drawShadedSphere(ctx, tx - 6 + b * 4, by, 4.5, '#F8FAFC', '');
            }
          }
          ctx.fillStyle = '#E2E8F0';
          ctx.font = '700 11px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(labels[idx], tx, cssH - 22);
        });
      }
    } else {
      // Render phân tử 3D chuẩn màu CPK, tinh thể & phức chất
      const atoms = activeModel?.atoms || [];
      const bonds = activeModel?.bonds || [];
      const highlightedIndices = new Set(
        activeModel?.groups?.find((g) => g.id === activeGroupId)?.atomIndices || [],
      );

      const projected = atoms.map((atom, idx) => {
        const p = projectPoint3D(atom.pos, camera);
        const meta = CPK_COLORS[atom.el] || CPK_COLORS.C;
        const pixelRadius = Math.max(7, meta.radius * p.unitPx * 0.56);
        return {
          ...p,
          atomIndex: idx,
          atom,
          meta,
          pixelRadius,
          isHighlighted: highlightedIndices.has(idx) || selectedAtomIdx === idx,
        };
      });

      projectedAtomsRef.current = projected;

      // Vòng mây π giải tỏa mượt mà của nhân thơm Benzene / Arenes (không viền nét đứt)
      if (activeModel?.hasAromaticRing && projected.length >= 6) {
        ctx.save();
        ctx.strokeStyle = 'rgba(244, 63, 94, 0.42)';
        ctx.shadowColor = '#FB7185';
        ctx.shadowBlur = 10;
        ctx.lineWidth = 8.5 * zoom;
        ctx.lineJoin = 'round';
        ctx.beginPath();
        for (let i = 0; i <= 6; i += 1) {
          const pt = projected[i % 6];
          const cx = projected.slice(0, 6).reduce((s, a) => s + a.sx, 0) / 6;
          const cy = projected.slice(0, 6).reduce((s, a) => s + a.sy, 0) / 6;
          const vx = cx + (pt.sx - cx) * 0.65;
          const vy = cy + (pt.sy - cy) * 0.65;
          if (i === 0) ctx.moveTo(vx, vy);
          else ctx.lineTo(vx, vy);
        }
        ctx.stroke();
        ctx.restore();
      }

      if (kind === 'metallic_lattice') {
        for (let eIdx = 0; eIdx < 14; eIdx += 1) {
          const ep = projectPoint3D(
            [
              Math.sin(phase * 1.1 + eIdx * 1.7) * 1.45,
              Math.cos(phase * 0.9 + eIdx * 2.3) * 1.45,
              Math.sin(phase * 0.8 + eIdx * 0.9) * 1.45,
            ],
            camera,
          );
          drawShadedSphere(ctx, ep.sx, ep.sy, 4.5, '#38BDF8', '');
        }
      }

      const primitives = [];

      for (const bd of bonds) {
        const pa = projected[bd.a];
        const pb = projected[bd.b];
        if (!pa || !pb) continue;
        primitives.push({
          depth: (pa.depth + pb.depth) / 2 - 0.04,
          draw: () => {
            const dx = pb.sx - pa.sx;
            const dy = pb.sy - pa.sy;
            const len = Math.hypot(dx, dy) || 1;
            const nx = -dy / len;
            const ny = dx / len;

            ctx.save();
            ctx.lineCap = 'round';
            if (bd.order === 'hbond') {
              ctx.setLineDash([4, 5]);
              ctx.strokeStyle = '#38BDF8';
              ctx.lineWidth = 2.6 * zoom;
              ctx.beginPath();
              ctx.moveTo(pa.sx, pa.sy);
              ctx.lineTo(pb.sx, pb.sy);
              ctx.stroke();
            } else if (bd.order === 'ionic' || bd.order === 'metallic') {
              ctx.setLineDash([3, 4]);
              ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
              ctx.lineWidth = 1.8 * zoom;
              ctx.beginPath();
              ctx.moveTo(pa.sx, pa.sy);
              ctx.lineTo(pb.sx, pb.sy);
              ctx.stroke();
            } else if (bd.order === 'lp') {
              drawLonePairLobeWithDots(ctx, pa.sx, pa.sy, pb.sx, pb.sy, 18 * zoom, zoom);
            } else if (bd.order === 'double') {
              const off = 4.2 * zoom;
              ctx.strokeStyle = '#06B6D4';
              ctx.lineWidth = 4 * zoom;
              ctx.beginPath();
              ctx.moveTo(pa.sx + nx * off, pa.sy + ny * off);
              ctx.lineTo(pb.sx + nx * off, pb.sy + ny * off);
              ctx.stroke();

              ctx.strokeStyle = '#F43F5E';
              ctx.lineWidth = 3.6 * zoom;
              ctx.beginPath();
              ctx.moveTo(pa.sx - nx * off, pa.sy - ny * off);
              ctx.lineTo(pb.sx - nx * off, pb.sy - ny * off);
              ctx.stroke();
            } else if (bd.order === 'triple') {
              const off = 5.5 * zoom;
              ctx.strokeStyle = '#06B6D4';
              ctx.lineWidth = 3.8 * zoom;
              ctx.beginPath();
              ctx.moveTo(pa.sx, pa.sy);
              ctx.lineTo(pb.sx, pb.sy);
              ctx.stroke();

              ctx.strokeStyle = '#F43F5E';
              ctx.lineWidth = 3 * zoom;
              ctx.beginPath();
              ctx.moveTo(pa.sx + nx * off, pa.sy + ny * off);
              ctx.lineTo(pb.sx + nx * off, pb.sy + ny * off);
              ctx.stroke();

              ctx.strokeStyle = '#F59E0B';
              ctx.lineWidth = 3 * zoom;
              ctx.beginPath();
              ctx.moveTo(pa.sx - nx * off, pa.sy - ny * off);
              ctx.lineTo(pb.sx - nx * off, pb.sy - ny * off);
              ctx.stroke();
            } else if (bd.order === 'dative' || bd.order === 'coord') {
              ctx.strokeStyle = bd.order === 'coord' ? '#38BDF8' : '#FACC15';
              ctx.lineWidth = 4.2 * zoom;
              ctx.beginPath();
              ctx.moveTo(pa.sx, pa.sy);
              ctx.lineTo(pb.sx, pb.sy);
              ctx.stroke();
              const mx = (pa.sx + pb.sx) / 2;
              const my = (pa.sy + pb.sy) / 2;
              const ang = Math.atan2(dy, dx);
              ctx.fillStyle = bd.order === 'coord' ? '#38BDF8' : '#FACC15';
              ctx.beginPath();
              ctx.moveTo(mx + Math.cos(ang) * 7, my + Math.sin(ang) * 7);
              ctx.lineTo(mx - Math.cos(ang - 0.6) * 7, my - Math.sin(ang - 0.6) * 7);
              ctx.lineTo(mx - Math.cos(ang + 0.6) * 7, my - Math.sin(ang + 0.6) * 7);
              ctx.closePath();
              ctx.fill();
            } else {
              ctx.strokeStyle = bd.order === 'aromatic' ? '#06B6D4' : '#CBD5E1';
              ctx.lineWidth = 4.8 * zoom;
              ctx.beginPath();
              ctx.moveTo(pa.sx, pa.sy);
              ctx.lineTo(pb.sx, pb.sy);
              ctx.stroke();
            }
            ctx.restore();
          },
        });
      }

      for (const pAtom of projected) {
        if (pAtom.atom.el === 'LP' && bonds.some((b) => b.b === pAtom.atomIndex && b.order === 'lp')) {
          continue;
        }
        primitives.push({
          depth: pAtom.depth,
          draw: () => {
            if (pAtom.atom.el === 'LP') {
              const originProj = projected[0] || projectPoint3D([0, 0, 0], camera);
              drawLonePairLobeWithDots(ctx, originProj.sx, originProj.sy, pAtom.sx, pAtom.sy, 17 * zoom, zoom);
              return;
            }
            drawShadedSphere(
              ctx,
              pAtom.sx,
              pAtom.sy,
              pAtom.pixelRadius,
              pAtom.meta.hex,
              pAtom.atom.el,
              pAtom.isHighlighted,
              pAtom.meta.border,
            );
          },
        });
      }

      sortPrimitivesByDepth(primitives).forEach((item) => item.draw());
    }

    ctx.restore();
  }, [
    open,
    activeModel,
    rotX,
    rotY,
    rotZ,
    zoom,
    sliderVal,
    secondSliderVal,
    activeGroupId,
    selectedAtomIdx,
    layers,
    fullscreen,
    tickCount,
  ]);

  if (!open) return null;

  const handleStagePointerDown = (e) => {
    // Tự dừng xoay tự động ngay khi người dùng chạm hoặc kéo chuột trên sân khấu 3D
    if (autoRotate) setAutoRotate(false);
    const rect = canvasRef.current?.getBoundingClientRect?.() || { left: 0, top: 0 };
    dragStateRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      baseRotX: rotX,
      baseRotY: rotY,
      baseRotZ: rotZ,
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
      setRotZ(nextZ);
      emitSync({ rotZ: nextZ });
    } else {
      const nextY = Math.round((st.baseRotY + dx * 0.011) * 1000) / 1000;
      const nextX = Math.round((st.baseRotX + dy * 0.011) * 1000) / 1000;
      setRotY(nextY);
      setRotX(nextX);
      emitSync({ rotX: nextX, rotY: nextY });
    }
  };

  const handleStagePointerUp = (e) => {
    const st = dragStateRef.current;
    dragStateRef.current = null;
    e.currentTarget?.releasePointerCapture?.(e.pointerId);
    if (st && !st.moved) {
      const localX = e.clientX - st.rect.left;
      const localY = e.clientY - st.rect.top;
      const hit = hitTestProjectedAtoms(projectedAtomsRef.current, localX, localY);
      const nextIdx = hit ? hit.atomIndex : null;
      setSelectedAtomIdx(nextIdx);
      emitSync({ selectedAtomIdx: nextIdx }, true);
    }
  };

  const handleStageWheel = (e) => {
    e.preventDefault();
    const nextZoom = clamp3DZoom(zoom + (e.deltaY < 0 ? 0.12 : -0.12));
    setZoom(nextZoom);
    emitSync({ zoom: nextZoom });
  };

  const selectedAtomObj =
    Number.isInteger(selectedAtomIdx) && activeModel?.atoms?.[selectedAtomIdx]
      ? activeModel.atoms[selectedAtomIdx]
      : null;

  const selectedGroupObj = activeModel?.groups?.find((g) => g.id === activeGroupId) || null;

  // Căn giữa trong phần không gian bài học (lg:left-72 tránh đè Sidebar trái w-72) & đặt z-[38] dưới ChemAnnotateOverlay (z-40)
  return (
    <div
      data-testid="chem3d-viewer-container"
      className={
        fullscreen
          ? 'no-print fixed inset-y-0 right-0 left-0 lg:left-72 z-[38] bg-slate-950/65 backdrop-blur-[2px] flex items-center justify-center p-2 sm:p-4'
          : inline
          ? 'no-print w-full min-h-[340px]'
          : 'no-print fixed bottom-4 left-4 lg:left-[19rem] z-[38] w-[calc(100vw-2rem)] sm:w-[500px]'
      }
    >
      <div
        data-testid="chem3d-viewer-panel"
        className={`bg-white overflow-hidden flex flex-col ${
          fullscreen
            ? showLibrary
              ? 'rounded-3xl border-2 border-[#1B263B]/20 shadow-2xl w-full max-w-6xl max-h-[92vh]'
              : 'rounded-3xl border-2 border-[#1B263B]/20 shadow-2xl w-full max-w-4xl max-h-[92vh]'
            : inline
            ? 'w-full border-t border-slate-200'
            : 'rounded-3xl border-2 border-[#1B263B]/20 shadow-2xl max-h-[84vh]'
        }`}
      >
        {/* Thanh tiêu đề */}
        <div className="bg-[#0B1120] text-white px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 shrink-0 border-b border-slate-800">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-base">🧊</span>
              <h3 className="font-extrabold text-xs sm:text-sm truncate">{activeModel.title}</h3>
              {activeModel.iupac && (
                <span className="hidden md:inline-block px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-[10px] font-bold">
                  IUPAC: {activeModel.iupac}
                </span>
              )}
            </div>
            <div className="text-[11px] text-slate-300 font-semibold truncate">
              {activeModel.formula} · {activeModel.bondAngle}
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              data-testid="chem3d-toggle-library-btn"
              onClick={() => {
                const nextLib = !showLibrary;
                setShowLibrary(nextLib);
                if (nextLib) setFullscreen(true);
              }}
              className={`px-2.5 py-1 rounded-xl text-[11px] font-extrabold cursor-pointer transition ${
                showLibrary ? 'bg-amber-400 text-[#0B1120]' : 'bg-white/15 hover:bg-white/25 text-white'
              }`}
            >
              📚 Thư viện 8–12 ({CHEM_3D_CATALOG.length})
            </button>
            <button
              type="button"
              data-testid="chem3d-toggle-fullscreen-btn"
              onClick={() => {
                const nextFs = !fullscreen;
                setFullscreen(nextFs);
                emitSync({ fullscreen: nextFs }, true);
              }}
              className="p-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white cursor-pointer"
              title={fullscreen ? 'Thu gọn thành cửa sổ nổi cạnh đề bài' : 'Mở rộng sân khấu 3D'}
            >
              {fullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              data-testid="chem3d-close-btn"
              onClick={onClose}
              className="p-1.5 rounded-xl bg-[#E84A27] hover:bg-red-600 text-white cursor-pointer"
              title="Đóng mô hình 3D"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Thanh chuyển nhanh 1-click giữa các kiểu Lai hóa & Phân tử mẫu (sp / sp² / sp³) */}
        {isHybridView && (
          <div
            data-testid="chem3d-hybrid-presets"
            className="bg-[#111827] border-b border-slate-800 px-3 py-2 flex flex-wrap items-center gap-1.5 shrink-0"
          >
            {HYBRID_QUICK_PRESETS.map((grp) => (
              <div
                key={grp.group}
                className="flex items-center gap-1 bg-slate-900/90 border border-slate-700/80 rounded-xl px-2 py-1"
              >
                <span className="text-[10px] font-black text-cyan-400 mr-0.5">{grp.group}:</span>
                {grp.items.map((it) => {
                  const isCurrent = activeModel.id === it.id;
                  return (
                    <button
                      key={it.id}
                      type="button"
                      data-testid={`chem3d-preset-${it.id}`}
                      onClick={() => selectHybridPreset(it.id)}
                      className={`px-2 py-0.5 rounded-lg text-[11px] font-extrabold transition cursor-pointer ${
                        isCurrent
                          ? 'bg-cyan-500 text-slate-950 shadow-sm'
                          : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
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

        {/* Nội dung chính: Cột Thư viện (nếu bật) + Sân khấu 3D tương tác */}
        <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden">
          {showLibrary && (
            <div
              data-testid="chem3d-library-sidebar"
              className="w-full lg:w-80 border-b lg:border-b-0 lg:border-r border-slate-200 bg-slate-50 p-3 flex flex-col gap-2 max-h-60 lg:max-h-none overflow-hidden shrink-0"
            >
              <input
                type="text"
                data-testid="chem3d-search-input"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm chất, công thức, thí nghiệm (VD: C₂H₄, C₂H₂, Cisplatin, sp³)..."
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-800 focus:outline-none focus:border-[#E84A27]"
              />

              <div className="flex flex-wrap gap-1">
                {GRADE_PILLS.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    data-testid={`chem3d-grade-pill-${g.id}`}
                    onClick={() => setGradeTab(g.id)}
                    className={`px-2 py-0.5 rounded-lg text-[10px] font-extrabold cursor-pointer ${
                      gradeTab === g.id ? 'bg-[#1B263B] text-white' : 'bg-white border border-slate-200 text-slate-600'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap gap-1">
                {CHEM_3D_CATEGORIES.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setCatTab(c.id)}
                    className={`px-2 py-0.5 rounded-lg text-[10px] font-bold cursor-pointer ${
                      catTab === c.id ? 'bg-[#E84A27] text-white' : 'bg-white border border-slate-200 text-slate-600'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>

              <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
                {filteredCatalog.map((item) => {
                  const active = item.id === activeModel.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setSelectedModelId(item.id);
                        setActiveGroupId(null);
                        setSelectedAtomIdx(null);
                        const nextSlider = item.isHybridStage ? 100 : 85;
                        setSliderVal(nextSlider);
                        emitSync(
                          { modelId: item.id, sliderVal: nextSlider, activeGroupId: null, selectedAtomIdx: null },
                          true,
                        );
                      }}
                      className={`w-full text-left p-2 rounded-xl border text-xs transition cursor-pointer ${
                        active
                          ? 'bg-[#1B263B] text-white border-[#1B263B]'
                          : 'bg-white hover:border-[#E84A27] border-slate-200 text-slate-800'
                      }`}
                    >
                      <div className="font-extrabold truncate">{item.title}</div>
                      <div
                        className={`text-[10px] mt-0.5 flex items-center justify-between ${
                          active ? 'text-amber-300' : 'text-slate-500'
                        }`}
                      >
                        <span className="truncate">{item.formula}</span>
                        <span className="shrink-0 ml-1">Lớp {item.grades?.join(',')}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Sân khấu 3D & Bảng điều khiển trực tiếp */}
          <div className="flex-1 min-w-0 flex flex-col overflow-y-auto">
            <div className="relative bg-[#0B1120] select-none">
              <canvas
                ref={canvasRef}
                data-testid="chem3d-stage-canvas"
                onPointerDown={handleStagePointerDown}
                onPointerMove={handleStagePointerMove}
                onPointerUp={handleStagePointerUp}
                onWheel={handleStageWheel}
                className={`w-full block cursor-grab active:cursor-grabbing touch-none ${
                  fullscreen ? 'h-[340px] sm:h-[410px]' : inline ? 'h-[320px] sm:h-[360px]' : 'h-[260px]'
                }`}
              />

              {/* Điều khiển nhanh góc xoay & Zoom nổi trên góc sân khấu */}
              <div className="absolute top-2.5 right-2.5 flex flex-wrap items-center gap-1">
                <button
                  type="button"
                  data-testid="chem3d-autorotate-btn"
                  onClick={() => setAutoRotate((v) => !v)}
                  className={`px-2.5 py-1 rounded-xl text-[10px] font-extrabold border cursor-pointer ${
                    autoRotate
                      ? 'bg-cyan-400 border-cyan-300 text-[#0B1120]'
                      : 'bg-slate-900/85 border-white/20 text-white hover:bg-slate-800'
                  }`}
                >
                  <Sparkles className="w-3 h-3 inline mr-1" />
                  {autoRotate ? 'Đang xoay 360°' : 'Tự xoay 360°'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const nextZoom = clamp3DZoom(zoom + 0.2);
                    setZoom(nextZoom);
                    emitSync({ zoom: nextZoom }, true);
                  }}
                  className="px-2 py-1 rounded-xl bg-slate-900/85 border border-white/20 text-white text-[11px] font-black cursor-pointer"
                  title="Phóng to"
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
                  className="px-2 py-1 rounded-xl bg-slate-900/85 border border-white/20 text-white text-[11px] font-black cursor-pointer"
                  title="Thu nhỏ"
                >
                  −
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRotX(0.36);
                    setRotY(-0.48);
                    setRotZ(0);
                    setZoom(1);
                    setSelectedAtomIdx(null);
                    emitSync({ rotX: 0.36, rotY: -0.48, rotZ: 0, zoom: 1, selectedAtomIdx: null }, true);
                  }}
                  className="px-2 py-1 rounded-xl bg-slate-900/85 border border-white/20 text-white text-[10px] font-bold cursor-pointer flex items-center gap-1"
                  title="Đặt lại góc chuẩn"
                >
                  <RotateCcw className="w-3 h-3" /> Đặt lại
                </button>
              </div>

              <div className="absolute bottom-2 left-3 text-[10px] font-semibold text-slate-300 bg-slate-950/70 border border-slate-800 px-2.5 py-0.5 rounded-full pointer-events-none">
                Kéo chuột xoay 360° (tự dừng quay) · Shift+Kéo xoay trục Z · Lăn chuột Zoom · Bấm nguyên tử xem chú thích
              </div>

              {/* Chú thích nổi khi click vào nguyên tử hoặc nhóm chức */}
              {(selectedAtomObj || selectedGroupObj) && (
                <div
                  data-testid="chem3d-atom-callout"
                  className="absolute top-2.5 left-2.5 max-w-[280px] bg-slate-950/92 border border-cyan-400/70 text-white rounded-2xl px-3 py-2 text-[11px] shadow-xl"
                >
                  {selectedAtomObj && (
                    <div>
                      <div className="font-black text-cyan-300">
                        {CPK_COLORS[selectedAtomObj.el]?.name || selectedAtomObj.el}
                      </div>
                      <div className="text-slate-200 mt-0.5 leading-snug">{selectedAtomObj.note}</div>
                    </div>
                  )}
                  {selectedGroupObj && (
                    <div className={selectedAtomObj ? 'mt-1.5 pt-1.5 border-t border-white/15' : ''}>
                      <div className="font-black text-emerald-300">{selectedGroupObj.label}</div>
                      <div className="text-[10px] text-slate-300">Danh pháp IUPAC: {selectedGroupObj.iupac}</div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Bảng điều khiển Lớp Hiển Thị (Layer Toggles) + Thanh trượt Quá trình Lai hóa */}
            <div className="p-3.5 bg-white space-y-2.5 text-xs">
              {(activeModel.renderKind === 'hybridization' || activeModel.renderKind === 'orbital_overlap') && (
                <div
                  data-testid="chem3d-layer-toggles"
                  className="bg-slate-900 text-white rounded-2xl p-2.5 flex flex-wrap items-center gap-1.5"
                >
                  <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 mr-1">
                    Bật/Tắt từng lớp 3D:
                  </span>
                  <button
                    type="button"
                    data-testid="chem3d-layer-sigma"
                    onClick={() => toggleLayer('showSigma')}
                    className={`px-2.5 py-1 rounded-xl text-[11px] font-extrabold border flex items-center gap-1.5 cursor-pointer transition ${
                      layers.showSigma
                        ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                        : 'bg-slate-800/70 border-slate-700 text-slate-400'
                    }`}
                  >
                    <span className="w-2.5 h-2.5 rounded-full bg-[#06B6D4] inline-block" />
                    {layers.showSigma ? '✓' : '○'} Khung liên kết σ
                  </button>

                  <button
                    type="button"
                    data-testid="chem3d-layer-pi1"
                    onClick={() => toggleLayer('showPi1')}
                    className={`px-2.5 py-1 rounded-xl text-[11px] font-extrabold border flex items-center gap-1.5 cursor-pointer transition ${
                      layers.showPi1
                        ? 'bg-rose-500/20 border-rose-400 text-rose-200'
                        : 'bg-slate-800/70 border-slate-700 text-slate-400'
                    }`}
                  >
                    <span className="w-2.5 h-2.5 rounded-full bg-[#F43F5E] inline-block" />
                    {layers.showPi1 ? '✓' : '○'} Mây liên kết π₁
                  </button>

                  <button
                    type="button"
                    data-testid="chem3d-layer-pi2"
                    onClick={() => toggleLayer('showPi2')}
                    className={`px-2.5 py-1 rounded-xl text-[11px] font-extrabold border flex items-center gap-1.5 cursor-pointer transition ${
                      layers.showPi2
                        ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                        : 'bg-slate-800/70 border-slate-700 text-slate-400'
                    }`}
                  >
                    <span className="w-2.5 h-2.5 rounded-full bg-[#F59E0B] inline-block" />
                    {layers.showPi2 ? '✓' : '○'} Mây liên kết π₂
                  </button>

                  <button
                    type="button"
                    data-testid="chem3d-layer-angle"
                    onClick={() => toggleLayer('showAngles')}
                    className={`px-2.5 py-1 rounded-xl text-[11px] font-extrabold border flex items-center gap-1.5 cursor-pointer transition ${
                      layers.showAngles
                        ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                        : 'bg-slate-800/70 border-slate-700 text-slate-400'
                    }`}
                  >
                    <span className="w-2.5 h-2.5 rounded-full bg-[#38BDF8] inline-block" />
                    {layers.showAngles ? '✓' : '○'} Hiển thị góc liên kết & mặt phẳng
                  </button>

                  <button
                    type="button"
                    data-testid="chem3d-layer-lp"
                    onClick={() => toggleLayer('showLonePairs')}
                    className={`px-2.5 py-1 rounded-xl text-[11px] font-extrabold border flex items-center gap-1.5 cursor-pointer transition ${
                      layers.showLonePairs
                        ? 'bg-yellow-400/20 border-yellow-400 text-yellow-200'
                        : 'bg-slate-800/70 border-slate-700 text-slate-400'
                    }`}
                  >
                    <span className="w-2.5 h-2.5 rounded-full bg-[#FACC15] inline-block" />
                    {layers.showLonePairs ? '✓' : '○'} Cặp e tự do
                  </button>
                </div>
              )}

              {activeModel.sliderLabel && (
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-2.5 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 font-extrabold text-[#1B263B] text-[11px]">
                    <span>🎛️ {activeModel.sliderLabel}</span>
                    <span className="text-cyan-700 font-black tabular-nums">{sliderVal}%</span>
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
                    className="w-full accent-cyan-600 cursor-pointer"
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
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold border cursor-pointer transition ${
                            Math.abs(sliderVal - step.val) <= 8
                              ? 'bg-cyan-600 border-cyan-600 text-white'
                              : 'bg-white hover:bg-cyan-50 border-slate-200 text-slate-700'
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
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 space-y-1.5">
                  <div className="flex items-center justify-between font-extrabold text-[#1B263B] text-[11px]">
                    <span>⚙️ {activeModel.secondSliderLabel}</span>
                    <span className="text-indigo-700 tabular-nums">{secondSliderVal}%</span>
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
                    className="w-full accent-indigo-600 cursor-pointer"
                  />
                </div>
              )}

              {Array.isArray(activeModel.groups) && activeModel.groups.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-extrabold text-slate-500">
                    {activeModel.category === 'organic' || String(activeModel.id || '').startsWith('org_')
                      ? 'Tô sáng cấu trúc / IUPAC:'
                      : 'Tô sáng cấu trúc:'}
                  </span>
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
                        className={`px-2.5 py-1 rounded-xl text-[11px] font-extrabold border cursor-pointer transition ${
                          isOn
                            ? 'bg-amber-400 border-amber-500 text-[#1B263B] shadow-xs'
                            : 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-[#1B263B]'
                        }`}
                      >
                        ✨ {grp.label}
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="text-xs text-slate-700 leading-relaxed bg-sky-50/70 border border-sky-200 rounded-xl p-2.5">
                <b className="text-[#1B263B]">Bản chất cấu tạo & Thực nghiệm:</b> {activeModel.desc}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
