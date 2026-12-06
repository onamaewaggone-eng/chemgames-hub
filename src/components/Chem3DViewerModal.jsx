import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Maximize2, Minimize2, RotateCcw, Sparkles, X } from './Icons';
import {
  CHEM_3D_CATEGORIES,
  CHEM_3D_CATALOG,
  CPK_COLORS,
  getChem3DModelById,
} from '../data/chem3dCatalog';
import {
  clamp3DZoom,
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

function drawShadedSphere(ctx, x, y, r, hexColor, labelText = '', isHighlighted = false) {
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

  const grad = ctx.createRadialGradient(
    x - safeR * 0.35,
    y - safeR * 0.35,
    safeR * 0.12,
    x,
    y,
    safeR,
  );
  grad.addColorStop(0, '#FFFFFF');
  grad.addColorStop(0.28, hexColor);
  grad.addColorStop(1, '#0F172A');

  ctx.beginPath();
  ctx.arc(x, y, safeR, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.55)';
  ctx.stroke();

  if (labelText && safeR >= 9) {
    ctx.fillStyle = hexColor === '#F8FAFC' || hexColor === '#FACC15' || hexColor === '#A3E635' ? '#0F172A' : '#FFFFFF';
    ctx.font = `900 ${Math.max(9, Math.min(14, Math.round(safeR * 0.72)))}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(labelText, x, y + 0.5);
  }

  ctx.restore();
}

function drawOrbitalLobe2D(ctx, cx, cy, tx, ty, widthR, color, alpha = 0.62, phaseSign = '') {
  const dx = tx - cx;
  const dy = ty - cy;
  const len = Math.hypot(dx, dy);
  if (len < 3) return;
  const ang = Math.atan2(dy, dx);

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(ang);
  ctx.globalAlpha = alpha;

  const grad = ctx.createRadialGradient(len * 0.62, 0, widthR * 0.1, len * 0.55, 0, Math.max(len * 0.65, widthR));
  grad.addColorStop(0, '#FFFFFF');
  grad.addColorStop(0.35, color);
  grad.addColorStop(1, 'rgba(15, 23, 42, 0.15)');

  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(len * 0.35, -widthR, len * 1.05, -widthR * 0.88, len, 0);
  ctx.bezierCurveTo(len * 1.05, widthR * 0.88, len * 0.35, widthR, 0, 0);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = color;
  ctx.stroke();

  if (phaseSign && len > 26) {
    ctx.globalAlpha = 0.95;
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(phaseSign, len * 0.66, 0);
  }
  ctx.restore();
}

function draw3DAxes(ctx, camera, w, h) {
  const origin = projectPoint3D([0, 0, 0], { ...camera, width: w, height: h });
  const axes = [
    { end: [2.2, 0, 0], label: 'x', color: '#F97316' },
    { end: [0, 2.2, 0], label: 'y', color: '#10B981' },
    { end: [0, 0, 2.2], label: 'z', color: '#8B5CF6' },
  ];
  for (const ax of axes) {
    const p = projectPoint3D(ax.end, { ...camera, width: w, height: h });
    const n = projectPoint3D([-ax.end[0] * 0.75, -ax.end[1] * 0.75, -ax.end[2] * 0.75], { ...camera, width: w, height: h });
    ctx.save();
    ctx.strokeStyle = ax.color;
    ctx.globalAlpha = 0.42;
    ctx.lineWidth = 1.4;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(n.sx, n.sy);
    ctx.lineTo(origin.sx, origin.sy);
    ctx.stroke();

    ctx.setLineDash([]);
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.moveTo(origin.sx, origin.sy);
    ctx.lineTo(p.sx, p.sy);
    ctx.stroke();

    ctx.fillStyle = ax.color;
    ctx.font = '800 12px system-ui, sans-serif';
    ctx.fillText(ax.label, p.sx + 5, p.sy - 4);
    ctx.restore();
  }
}

export default function Chem3DViewerModal({
  open = false,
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

  const [showLibrary, setShowLibrary] = useState(Boolean(libraryMode));
  const [fullscreen, setFullscreen] = useState(Boolean(libraryMode));
  const [gradeTab, setGradeTab] = useState(initialGrade || 'all');
  const [catTab, setCatTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedModelId, setSelectedModelId] = useState(model?.id || CHEM_3D_CATALOG[0].id);

  const [rotX, setRotX] = useState(0.38);
  const [rotY, setRotY] = useState(-0.52);
  const [rotZ, setRotZ] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [autoRotate, setAutoRotate] = useState(false);

  const [sliderVal, setSliderVal] = useState(85);
  const [secondSliderVal, setSecondSliderVal] = useState(55);
  const [activeGroupId, setActiveGroupId] = useState(null);
  const [selectedAtomIdx, setSelectedAtomIdx] = useState(null);
  const [tickCount, setTickCount] = useState(0);

  // Cập nhật model khi mở từ nút câu hỏi
  useEffect(() => {
    setShowLibrary(Boolean(libraryMode));
    if (libraryMode) setFullscreen(true);
  }, [libraryMode, open]);

  useEffect(() => {
    if (model?.id) {
      setSelectedModelId(model.id);
      setActiveGroupId(null);
      setSelectedAtomIdx(null);
    }
  }, [model?.id]);

  // Đồng bộ góc xoay / thanh trượt / nhóm chức từ Giáo viên qua WebRTC P2P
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
    setActiveGroupId(externalSyncState.activeGroupId || null);
    setSelectedAtomIdx(Number.isInteger(externalSyncState.selectedAtomIdx) ? externalSyncState.selectedAtomIdx : null);
  }, [externalSyncState]);

  const activeModel = useMemo(() => {
    if (model && model.id === selectedModelId) return model;
    return getChem3DModelById(selectedModelId) || model || CHEM_3D_CATALOG[0];
  }, [model, selectedModelId]);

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
        },
        immediate,
      );
    },
    [onSyncStateChange, activeModel?.id, fullscreen, rotX, rotY, rotZ, zoom, sliderVal, secondSliderVal, activeGroupId, selectedAtomIdx],
  );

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
      animPhaseRef.current += 0.065;
      if (autoRotate) {
        setRotY((prev) => Math.round((prev + 0.03) * 1000) / 1000);
      } else {
        setTickCount((c) => (c + 1) % 10000);
      }
    }, 45);
    return () => window.clearInterval(id);
  }, [needsContinuousAnim, autoRotate]);

  // Vẽ toàn bộ khung cảnh 3D lên <canvas>
  useEffect(() => {
    if (!open) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext?.('2d');
    if (!canvas || !ctx) return;

    const dpr = Math.min(2.5, Math.max(1, (typeof window !== 'undefined' && window.devicePixelRatio) || 1));
    const cssW = canvas.clientWidth || (fullscreen ? 680 : 440);
    const cssH = canvas.clientHeight || (fullscreen ? 420 : 285);
    const targetW = Math.round(cssW * dpr);
    const targetH = Math.round(cssH * dpr);
    if (canvas.width !== targetW) canvas.width = targetW;
    if (canvas.height !== targetH) canvas.height = targetH;

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Nền không gian phòng thí nghiệm 3D sâu sắc nét
    const bgGrad = ctx.createRadialGradient(cssW * 0.5, cssH * 0.45, 20, cssW * 0.5, cssH * 0.5, Math.max(cssW, cssH) * 0.72);
    bgGrad.addColorStop(0, '#1E293B');
    bgGrad.addColorStop(1, '#0F172A');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, cssW, cssH);

    const camera = { rotX, rotY, rotZ, zoom, width: cssW, height: cssH };
    const phase = animPhaseRef.current;
    projectedAtomsRef.current = [];

    const kind = activeModel?.renderKind || 'molecule';

    if (kind === 'bohr_atom') {
      draw3DAxes(ctx, camera, cssW, cssH);
      const center = projectPoint3D([0, 0, 0], camera);
      const shells = activeModel.shells || [2, 4];

      // Các lớp vỏ electron quay trên các mặt phẳng nghiêng 3D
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
      const center = projectPoint3D([0, 0, 0], camera);
      const interp = interpolateHybridOrbitals(activeModel.hybType || 'sp3', sliderVal);

      if (interp.sSphereWeight > 0.05) {
        ctx.save();
        ctx.globalAlpha = interp.sSphereWeight * 0.45;
        ctx.beginPath();
        ctx.arc(center.sx, center.sy, 38 * zoom, 0, Math.PI * 2);
        ctx.fillStyle = '#3B82F6';
        ctx.fill();
        ctx.restore();
      }

      const lobeDrawables = [];
      for (const lb of [...interp.hybridLobes, ...interp.unhybridized]) {
        const fTip = projectPoint3D(
          [lb.dir[0] * 1.65 * lb.frontScale, lb.dir[1] * 1.65 * lb.frontScale, lb.dir[2] * 1.65 * lb.frontScale],
          camera,
        );
        lobeDrawables.push({
          depth: fTip.depth,
          draw: () => drawOrbitalLobe2D(ctx, center.sx, center.sy, fTip.sx, fTip.sy, (lb.isUnhybridizedP ? 22 : 30) * zoom, lb.color, lb.isUnhybridizedP ? 0.38 : 0.72, lb.isUnhybridizedP ? 'p' : '+'),
        });
        if (lb.backScale > 0.08) {
          const bTip = projectPoint3D(
            [-lb.dir[0] * 1.2 * lb.backScale, -lb.dir[1] * 1.2 * lb.backScale, -lb.dir[2] * 1.2 * lb.backScale],
            camera,
          );
          lobeDrawables.push({
            depth: bTip.depth,
            draw: () => drawOrbitalLobe2D(ctx, center.sx, center.sy, bTip.sx, bTip.sy, 16 * zoom, lb.color, 0.35, ''),
          });
        }
      }

      sortPrimitivesByDepth(lobeDrawables).forEach((d) => d.draw());
      drawShadedSphere(ctx, center.sx, center.sy, 11 * center.scale, '#FACC15', activeModel.atoms?.[0]?.el || 'A');
    } else if (kind === 'orbital_overlap') {
      const ovl = computeOverlapState(activeModel.overlapKind, sliderVal);
      const leftC = projectPoint3D([-ovl.halfDist, 0, 0], camera);
      const rightC = projectPoint3D([ovl.halfDist, 0, 0], camera);
      const midC = projectPoint3D([0, 0, 0], camera);

      const kindOvl = activeModel.overlapKind;
      if (kindOvl === 'ss' || kindOvl === 'sp') {
        // AO 1s bên trái
        ctx.save();
        ctx.globalAlpha = 0.58;
        ctx.fillStyle = '#3B82F6';
        ctx.beginPath();
        ctx.arc(leftC.sx, leftC.sy, 42 * zoom, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else {
        const lIn = projectPoint3D([-ovl.halfDist + 1.15, 0, 0], camera);
        const lOut = projectPoint3D([-ovl.halfDist - 0.95, 0, 0], camera);
        drawOrbitalLobe2D(ctx, leftC.sx, leftC.sy, lIn.sx, lIn.sy, 26 * zoom, '#06B6D4', 0.65, 'σ');
        drawOrbitalLobe2D(ctx, leftC.sx, leftC.sy, lOut.sx, lOut.sy, 18 * zoom, '#06B6D4', 0.35, '');
      }

      if (kindOvl === 'ss') {
        ctx.save();
        ctx.globalAlpha = 0.58;
        ctx.fillStyle = '#3B82F6';
        ctx.beginPath();
        ctx.arc(rightC.sx, rightC.sy, 42 * zoom, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else {
        const rIn = projectPoint3D([ovl.halfDist - 1.15, 0, 0], camera);
        const rOut = projectPoint3D([ovl.halfDist + 0.95, 0, 0], camera);
        drawOrbitalLobe2D(ctx, rightC.sx, rightC.sy, rIn.sx, rIn.sy, 26 * zoom, '#F97316', 0.65, 'σ');
        drawOrbitalLobe2D(ctx, rightC.sx, rightC.sy, rOut.sx, rOut.sy, 18 * zoom, '#F97316', 0.35, '');
      }

      // Đám mây xen phủ bên tạo liên kết π (1π hoặc 2π)
      if (ovl.piCount >= 1) {
        const lTop = projectPoint3D([-ovl.halfDist, 1.35, 0], camera);
        const rTop = projectPoint3D([ovl.halfDist, 1.35, 0], camera);
        const lBot = projectPoint3D([-ovl.halfDist, -1.35, 0], camera);
        const rBot = projectPoint3D([ovl.halfDist, -1.35, 0], camera);
        drawOrbitalLobe2D(ctx, leftC.sx, leftC.sy, lTop.sx, lTop.sy, 19 * zoom, '#8B5CF6', 0.5, '');
        drawOrbitalLobe2D(ctx, rightC.sx, rightC.sy, rTop.sx, rTop.sy, 19 * zoom, '#8B5CF6', 0.5, '');
        drawOrbitalLobe2D(ctx, leftC.sx, leftC.sy, lBot.sx, lBot.sy, 19 * zoom, '#8B5CF6', 0.5, '');
        drawOrbitalLobe2D(ctx, rightC.sx, rightC.sy, rBot.sx, rBot.sy, 19 * zoom, '#8B5CF6', 0.5, '');

        if (ovl.piStrength > 0.1) {
          ctx.save();
          ctx.globalAlpha = ovl.piStrength * 0.55;
          ctx.strokeStyle = '#C084FC';
          ctx.lineWidth = 14 * zoom;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(lTop.sx, lTop.sy);
          ctx.lineTo(rTop.sx, rTop.sy);
          ctx.moveTo(lBot.sx, lBot.sy);
          ctx.lineTo(rBot.sx, rBot.sy);
          ctx.stroke();
          ctx.restore();
        }
      }

      if (ovl.piCount >= 2) {
        const lZ1 = projectPoint3D([-ovl.halfDist, 0, 1.35], camera);
        const rZ1 = projectPoint3D([ovl.halfDist, 0, 1.35], camera);
        const lZ2 = projectPoint3D([-ovl.halfDist, 0, -1.35], camera);
        const rZ2 = projectPoint3D([ovl.halfDist, 0, -1.35], camera);
        if (ovl.piStrength > 0.1) {
          ctx.save();
          ctx.globalAlpha = ovl.piStrength * 0.48;
          ctx.strokeStyle = '#34D399';
          ctx.lineWidth = 12 * zoom;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(lZ1.sx, lZ1.sy);
          ctx.lineTo(rZ1.sx, rZ1.sy);
          ctx.moveTo(lZ2.sx, lZ2.sy);
          ctx.lineTo(rZ2.sx, rZ2.sy);
          ctx.stroke();
          ctx.restore();
        }
      }

      // Vùng xen phủ trục σ phát sáng rực rỡ khi 2 nguyên tử tiến sát
      if (ovl.sigmaStrength > 0.05) {
        ctx.save();
        ctx.globalAlpha = ovl.sigmaStrength * 0.88;
        ctx.fillStyle = '#FACC15';
        ctx.shadowColor = '#FACC15';
        ctx.shadowBlur = 20;
        ctx.beginPath();
        ctx.ellipse(midC.sx, midC.sy, 18 * zoom, 12 * zoom, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      drawShadedSphere(ctx, leftC.sx, leftC.sy, 9 * leftC.scale, '#F8FAFC', '');
      drawShadedSphere(ctx, rightC.sx, rightC.sy, 9 * rightC.scale, '#F8FAFC', '');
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

      // Đường có xúc tác (hạ E_a)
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

      // Đường không xúc tác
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
        const px = boxM + 22 + ((Math.sin(phase * speedFactor * (0.8 + (i % 4) * 0.25) + i * 1.7) + 1) * 0.5) * (cssW - boxM * 2 - 44);
        const py = boxM + 22 + ((Math.cos(phase * speedFactor * (0.7 + (i % 3) * 0.3) + i * 2.3) + 1) * 0.5) * (cssH - boxM * 2 - 62);
        const isA = i % 2 === 0;
        drawShadedSphere(ctx, px, py, 10, isA ? '#38BDF8' : '#F97316', isA ? 'A' : 'B', sliderVal > 70 && i % 5 === 0);
      }
      ctx.fillStyle = '#FACC15';
      ctx.font = '800 12px system-ui, sans-serif';
      ctx.fillText(`Tốc độ va chạm hiệu quả: ×${speedFactor.toFixed(1)} (Tăng C, T, P, diện tích bề mặt & xúc tác)`, boxM, cssH - 14);
    } else if (kind === 'sim_lechatelier') {
      const isNo2 = activeModel.eqSubtype === 'no2_n2o4';
      const tempPct = sliderVal;
      const pressPct = secondSliderVal;
      // Chiều thuận cả 2 hệ đều tỏa nhiệt & giảm số mol khí -> T thấp & P cao ưu tiên sản phẩm (N2O4 không màu / NH3)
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

      // Piston nén áp suất
      ctx.fillStyle = '#94A3B8';
      ctx.fillRect(cylX + 3, pistonTop - 10, cylW - 6, 10);
      ctx.fillRect(cylX + cylW / 2 - 6, 14, 12, pistonTop - 24);
      ctx.restore();

      for (let i = 0; i < 12; i += 1) {
        const gx = cylX + 20 + ((Math.sin(phase + i * 2.1) + 1) * 0.5) * (cylW - 40);
        const gy = pistonTop + 18 + ((Math.cos(phase * 0.9 + i * 1.4) + 1) * 0.5) * Math.max(24, cylBot - pistonTop - 36);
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

      // Bình điện hóa
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 2;
      if (isGalv) {
        ctx.fillStyle = 'rgba(148, 163, 184, 0.16)';
        ctx.fillRect(48, beakerTop + 22, midX - 72, beakerBot - beakerTop - 22);
        ctx.strokeRect(48, beakerTop, midX - 72, beakerBot - beakerTop);

        ctx.fillStyle = 'rgba(14, 165, 233, 0.28)';
        ctx.fillRect(midX + 24, beakerTop + 22, midX - 72, beakerBot - beakerTop - 22);
        ctx.strokeRect(midX + 24, beakerTop, midX - 72, beakerBot - beakerTop);

        // Cầu muối chữ U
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

      // 2 thanh điện cực
      ctx.fillStyle = isGalv ? '#94A3B8' : '#EA580C';
      ctx.fillRect(leftElecX - 10, beakerTop - 16, 20, beakerBot - beakerTop - 12);
      ctx.fillStyle = isGalv ? '#EA580C' : '#475569';
      ctx.fillRect(rightElecX - 10, beakerTop - 16, 20, beakerBot - beakerTop - 12);

      // Dây dẫn phía trên + hạt electron chạy
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(leftElecX, beakerTop - 16);
      ctx.lineTo(leftElecX, topWireY);
      ctx.lineTo(rightElecX, topWireY);
      ctx.lineTo(rightElecX, beakerTop - 16);
      ctx.stroke();

      for (let k = 0; k < 5; k += 1) {
        const t = ((phase * 0.28 + k * 0.2) % 1);
        const dirT = isGalv ? t : 1 - t;
        const ex = leftElecX + dirT * (rightElecX - leftElecX);
        drawShadedSphere(ctx, ex, topWireY, 6.5, '#FACC15', '');
      }

      // Bọt khí Cl₂ nếu là điện phân ở Anode (+) bên phải
      if (!isGalv) {
        for (let b = 0; b < 5; b += 1) {
          const by = beakerBot - 24 - (((phase * 28 + b * 24) % Math.max(40, beakerBot - beakerTop - 40)));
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

      // Vòng mây π giải tỏa của nhân thơm Benzene
      if (activeModel?.hasAromaticRing && projected.length >= 6) {
        ctx.save();
        ctx.strokeStyle = 'rgba(168, 85, 247, 0.55)';
        ctx.lineWidth = 8 * zoom;
        ctx.setLineDash([6, 4]);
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

      // Hạt electron tự do chuyển động trong mạng tinh thể kim loại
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
              ctx.strokeStyle = 'rgba(250, 204, 21, 0.55)';
              ctx.lineWidth = 2.5 * zoom;
              ctx.beginPath();
              ctx.moveTo(pa.sx, pa.sy);
              ctx.lineTo(pb.sx, pb.sy);
              ctx.stroke();
            } else if (bd.order === 'double') {
              const off = 4.2 * zoom;
              ctx.strokeStyle = '#CBD5E1';
              ctx.lineWidth = 4 * zoom;
              ctx.beginPath();
              ctx.moveTo(pa.sx + nx * off, pa.sy + ny * off);
              ctx.lineTo(pb.sx + nx * off, pb.sy + ny * off);
              ctx.stroke();

              ctx.strokeStyle = '#F97316';
              ctx.lineWidth = 3.6 * zoom;
              ctx.beginPath();
              ctx.moveTo(pa.sx - nx * off, pa.sy - ny * off);
              ctx.lineTo(pb.sx - nx * off, pb.sy - ny * off);
              ctx.stroke();
            } else if (bd.order === 'triple') {
              const off = 5.5 * zoom;
              ctx.strokeStyle = '#E2E8F0';
              ctx.lineWidth = 3.8 * zoom;
              ctx.beginPath();
              ctx.moveTo(pa.sx, pa.sy);
              ctx.lineTo(pb.sx, pb.sy);
              ctx.stroke();

              ctx.strokeStyle = '#8B5CF6';
              ctx.lineWidth = 3 * zoom;
              ctx.beginPath();
              ctx.moveTo(pa.sx + nx * off, pa.sy + ny * off);
              ctx.lineTo(pb.sx + nx * off, pb.sy + ny * off);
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
              // Mũi tên phối trí / cho–nhận ở giữa liên kết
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
              ctx.strokeStyle = bd.order === 'aromatic' ? '#A78BFA' : '#CBD5E1';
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
        primitives.push({
          depth: pAtom.depth,
          draw: () => {
            const label = pAtom.atom.el === 'LP' ? ':' : pAtom.atom.el;
            drawShadedSphere(
              ctx,
              pAtom.sx,
              pAtom.sy,
              pAtom.pixelRadius,
              pAtom.meta.hex,
              label,
              pAtom.isHighlighted,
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
    fullscreen,
    tickCount,
  ]);

  if (!open) return null;

  const handleStagePointerDown = (e) => {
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

  // Đặt z-[38] để nằm TRÊN Header (z-30) nhưng DƯỚI ChemAnnotateOverlay (z-40) -> Giáo viên vừa xoay 3D vừa chỉ Laser trực tiếp lên mô hình!
  return (
    <div
      data-testid="chem3d-viewer-container"
      className={
        fullscreen
          ? 'no-print fixed inset-0 z-[38] bg-slate-950/60 backdrop-blur-[2px] flex items-center justify-center p-2 sm:p-5'
          : 'no-print fixed bottom-4 left-4 z-[38] w-[calc(100vw-2rem)] sm:w-[490px]'
      }
    >
      <div
        data-testid="chem3d-viewer-panel"
        className={`bg-white rounded-3xl border-2 border-[#1B263B]/20 shadow-2xl overflow-hidden flex flex-col ${
          fullscreen ? 'w-full max-w-6xl max-h-[90vh]' : 'max-h-[82vh]'
        }`}
      >
        {/* Thanh tiêu đề */}
        <div className="bg-[#1B263B] text-white px-4 py-3 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-base">🧊</span>
              <h3 className="font-extrabold text-xs sm:text-sm truncate">{activeModel.title}</h3>
              {activeModel.iupac && (
                <span className="hidden md:inline-block px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 text-[10px] font-bold">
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
                showLibrary ? 'bg-amber-400 text-[#1B263B]' : 'bg-white/15 hover:bg-white/25 text-white'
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
              title={fullscreen ? 'Thu gọn thành cửa sổ nổi cạnh đề bài' : 'Phóng to toàn màn hình'}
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
                placeholder="Tìm chất, công thức, thí nghiệm (VD: Glucose, Cisplatin, sp³)..."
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
                        emitSync({ modelId: item.id, activeGroupId: null, selectedAtomIdx: null }, true);
                      }}
                      className={`w-full text-left p-2 rounded-xl border text-xs transition cursor-pointer ${
                        active
                          ? 'bg-[#1B263B] text-white border-[#1B263B]'
                          : 'bg-white hover:border-[#E84A27] border-slate-200 text-slate-800'
                      }`}
                    >
                      <div className="font-extrabold truncate">{item.title}</div>
                      <div className={`text-[10px] mt-0.5 flex items-center justify-between ${active ? 'text-amber-300' : 'text-slate-500'}`}>
                        <span className="truncate">{item.formula}</span>
                        <span className="shrink-0 ml-1">Lớp {item.grades?.join(',')}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Sân khấu 3D & Thanh điều khiển */}
          <div className="flex-1 min-w-0 flex flex-col overflow-y-auto">
            <div className="relative bg-slate-900 select-none">
              <canvas
                ref={canvasRef}
                data-testid="chem3d-stage-canvas"
                onPointerDown={handleStagePointerDown}
                onPointerMove={handleStagePointerMove}
                onPointerUp={handleStagePointerUp}
                onWheel={handleStageWheel}
                className={`w-full block cursor-grab active:cursor-grabbing touch-none ${
                  fullscreen ? 'h-[330px] sm:h-[400px]' : 'h-[255px]'
                }`}
              />

              {/* Điều khiển nhanh góc xoay & Zoom nổi trên góc sân khấu */}
              <div className="absolute top-2.5 right-2.5 flex flex-wrap items-center gap-1">
                <button
                  type="button"
                  onClick={() => setAutoRotate((v) => !v)}
                  className={`px-2.5 py-1 rounded-xl text-[10px] font-extrabold border cursor-pointer ${
                    autoRotate
                      ? 'bg-amber-400 border-amber-400 text-[#1B263B]'
                      : 'bg-slate-900/80 border-white/20 text-white hover:bg-slate-800'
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
                  className="px-2 py-1 rounded-xl bg-slate-900/80 border border-white/20 text-white text-[11px] font-black cursor-pointer"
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
                  className="px-2 py-1 rounded-xl bg-slate-900/80 border border-white/20 text-white text-[11px] font-black cursor-pointer"
                  title="Thu nhỏ"
                >
                  −
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRotX(0.38);
                    setRotY(-0.52);
                    setRotZ(0);
                    setZoom(1);
                    setSelectedAtomIdx(null);
                    emitSync({ rotX: 0.38, rotY: -0.52, rotZ: 0, zoom: 1, selectedAtomIdx: null }, true);
                  }}
                  className="px-2 py-1 rounded-xl bg-slate-900/80 border border-white/20 text-white text-[10px] font-bold cursor-pointer flex items-center gap-1"
                  title="Đặt lại góc chuẩn"
                >
                  <RotateCcw className="w-3 h-3" /> Đặt lại
                </button>
              </div>

              <div className="absolute bottom-2 left-3 text-[10px] font-semibold text-slate-300 bg-slate-950/65 px-2.5 py-0.5 rounded-full pointer-events-none">
                Kéo chuột xoay 360° (Shift+Kéo xoay trục Z) · Lăn chuột Zoom · Bấm vào nguyên tử để xem chi tiết
              </div>

              {/* Chú thích nổi khi click vào nguyên tử hoặc nhóm chức */}
              {(selectedAtomObj || selectedGroupObj) && (
                <div
                  data-testid="chem3d-atom-callout"
                  className="absolute top-2.5 left-2.5 max-w-[270px] bg-slate-950/90 border border-amber-400/70 text-white rounded-2xl px-3 py-2 text-[11px] shadow-xl"
                >
                  {selectedAtomObj && (
                    <div>
                      <div className="font-black text-amber-300">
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

            {/* Thanh trượt biến hình / thí nghiệm & Các nút tô sáng nhóm chức IUPAC */}
            <div className="p-3.5 bg-white space-y-2.5 text-xs">
              {activeModel.sliderLabel && (
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 space-y-1.5">
                  <div className="flex items-center justify-between font-extrabold text-[#1B263B] text-[11px]">
                    <span>🎛️ {activeModel.sliderLabel}</span>
                    <span className="text-[#E84A27] tabular-nums">{sliderVal}%</span>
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
                    className="w-full accent-[#E84A27] cursor-pointer"
                  />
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
                  <span className="text-[11px] font-extrabold text-slate-500">Tô sáng cấu trúc / IUPAC:</span>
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
