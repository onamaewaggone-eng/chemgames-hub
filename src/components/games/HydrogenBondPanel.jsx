import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { formatPointsSuffix } from '../../config/features';
import {
  RotateCcw,
  Trash2,
  Check,
  HelpCircle,
  ArrowRight,
  Eye,
  AlertTriangle,
  CheckCircle2,
  MousePointer2,
  Sparkles,
  Zap,
  Copy,
  Layers,
  Hand,
  Plus,
} from '../Icons';
import { QuickGuideCard } from '../SharedUI';
import { ELEMENT_META } from '../../data/constants';
import {
  HBOND_GROUPS,
  HBOND_PRESETS,
  HBOND_ACTIVE_ELEMENTS,
  HBOND_MIX_QUICK_CHIPS,
  HBOND_PAIR_COMPARE_CHIPS,
  getEffectiveLoneElectrons,
  computeCovalentLoneAngles,
  computeLonePairWorldSlots,
  computePolarityBadgeAngle,
  getHydrogenDonorInfo,
  getAcceptorLonePairInfo,
  validateHydrogenBond,
  computeAtomPartialCharges,
  findNearestHBondSnapTarget,
  buildHBondMixtureScene,
  buildAutoValidHBondSample,
  computeElectronCloudProfile,
} from '../../data/hydrogenBondData';
import {
  playSound,
  getBondOrder,
  countBondStats,
  renderHintSteps,
} from '../../utils/helpers';
import { useSvgZoomPan, SvgZoomControls } from '../shared/ZoomableSvg';
import {
  useCanvasClusterTools,
  CanvasClusterSvgOverlay,
  CanvasClusterActionBar,
} from './CanvasClusterTransformLayer';

const HBOND_PALETTE_ELEMENTS = ['H', 'O', 'N', 'F', 'C', 'S', 'Cl', 'P'];
const HBOND_SET = new Set(HBOND_ACTIVE_ELEMENTS);

function fitSceneToCanvas(rawNodes, width = 760, height = 450) {
  if (!Array.isArray(rawNodes) || rawNodes.length === 0) return [];
  const xs = rawNodes.map((n) => n.x);
  const ys = rawNodes.map((n) => n.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const curCx = (minX + maxX) / 2;
  const curCy = (minY + maxY) / 2;
  const spanX = maxX - minX;
  const spanY = maxY - minY;

  const padX = 68;
  const padY = 72;
  const availW = Math.max(220, width - padX * 2);
  const availH = Math.max(200, height - padY * 2);
  const scale = Math.min(1, availW / Math.max(1, spanX), availH / Math.max(1, spanY));
  const targetCx = width / 2;
  const targetCy = height / 2;

  return rawNodes.map((n) => ({
    ...n,
    x: Math.round((targetCx + (n.x - curCx) * scale) * 10) / 10,
    y: Math.round((targetCy + (n.y - curCy) * scale) * 10) / 10,
  }));
}

/**
 * Tab 3: Liên kết Hydrogen (Hóa học 10 KNTT — Bài 11)
 * Tái sử dụng nền tảng Canvas vẽ nguyên tử, cặp e tự do & liên kết cộng hóa trị của Tab 1,
 * tích hợp Khoanh vùng Marquee, Nhân bản (Ctrl+C/V), Xoay 0°–360° & Lật hình, Bắt dính thông minh & Kiểm tra điều kiện LK Hydrogen.
 */
export default function HydrogenBondPanel({
  onScore,
  soundEnabled,
  teacherMode,
  scoredIds,
  onMarkScored,
  requestedPreset = null,
}) {
  const initialMatchedPreset = useMemo(() => {
    const pid = requestedPreset?.presetId;
    return pid ? HBOND_PRESETS.find((p) => p.id === pid) || null : null;
  }, [requestedPreset?.presetId]);

  const [groupFilter, setGroupFilter] = useState(
    () => initialMatchedPreset?.group || 'intermolecular',
  );
  const [presetId, setPresetId] = useState(
    () => initialMatchedPreset?.id || HBOND_PRESETS[0].id,
  );
  const [customSceneMeta, setCustomSceneMeta] = useState(null);
  const [presetReloadTick, setPresetReloadTick] = useState(0);

  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  const [history, setHistory] = useState([]);

  // Trực quan hóa bản chất Liên kết Hydrogen
  const [showPolarity, setShowPolarity] = useState(true); // δ⁺ / δ⁻
  const [showElectrostatic, setShowElectrostatic] = useState(true); // Lực hút tĩnh điện
  const [showLonePairs, setShowLonePairs] = useState(true); // Hiện chấm cặp e riêng (••)
  const [showElectronCloud, setShowElectronCloud] = useState(false); // Đám mây mật độ electron
  const [showTugVectors, setShowTugVectors] = useState(false); // Mũi tên hút/đẩy e & khung cụm đẩy e (mặc định TẮT ở bảng tự do)
  const [autoLoneE, setAutoLoneE] = useState(true);

  // Công cụ thao tác trên Canvas: 'hbond' | 'marquee' | 'select' | 'pan' | 'single' | 'double' | 'triple' | 'dative' | 'e2'
  const [tool, setTool] = useState('hbond');
  const [mixInput, setMixInput] = useState(() =>
    initialMatchedPreset?.id === 'hbond_etoh_h2o' ? '2 H₂O + C₂H₅OH' : '2 H₂O + NH₃ + HF',
  );
  const [selected, setSelected] = useState(null); // { kind: 'node' | 'edge', id }
  const [pendingFromId, setPendingFromId] = useState(null);
  const [hbondDrag, setHbondDrag] = useState(null); // { fromId, x, y, snap }
  const [draggingNode, setDraggingNode] = useState(null);
  const [placePos, setPlacePos] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [showHint, setShowHint] = useState(() => Boolean(initialMatchedPreset));

  useEffect(() => {
    const pid = requestedPreset?.presetId;
    if (!pid) return;
    const found = HBOND_PRESETS.find((p) => p.id === pid);
    if (found) {
      setCustomSceneMeta(null);
      setGroupFilter(found.group);
      setPresetId(found.id);
      setPresetReloadTick((t) => t + 1);
      setShowHint(true);
      if (found.id === 'hbond_etoh_h2o') {
        setMixInput('2 H₂O + C₂H₅OH');
      }
    }
  }, [requestedPreset?.presetId, requestedPreset?.ts]);

  const canvasRef = useRef(null);
  const svgElRef = useRef(null);
  const panDragRef = useRef(null);
  const [canvasBase, setCanvasBase] = useState({ w: 760, h: 455 });

  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return undefined;
    const syncSize = () => {
      const r = el.getBoundingClientRect();
      if (r.width > 80 && r.height > 80) {
        setCanvasBase({ w: Math.round(r.width), h: Math.round(r.height) });
      }
    };
    syncSize();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(syncSize);
      ro.observe(el);
      return () => ro.disconnect();
    }
    return undefined;
  }, []);

  const zoomPan = useSvgZoomPan({
    baseWidth: canvasBase.w,
    baseHeight: canvasBase.h,
    minZoom: 0.55,
    maxZoom: 2.2,
    svgRef: svgElRef,
    wheelTargetRef: canvasRef,
  });

  // Fit vừa khung: trên màn hẹp (390px) thu lề gọn để phân tử chiếm >= 90% chiều ngang
  const fitCanvasView = useCallback(
    (targetNodes) => {
      const list = Array.isArray(targetNodes) ? targetNodes : [];
      if (list.length === 0) {
        zoomPan.reset100();
        return;
      }
      const isNarrowCanvas = canvasBase.w < 540;
      const pad = isNarrowCanvas ? 28 : list.length <= 10 ? 116 : 92;
      zoomPan.fitView(list, pad);
    },
    [zoomPan, canvasBase.w],
  );

  const pushHistory = useCallback((n, e) => {
    setHistory((prev) => [...prev.slice(-24), { nodes: n, edges: e }]);
  }, []);

  const presetsInGroup = useMemo(
    () => HBOND_PRESETS.filter((p) => p.group === groupFilter),
    [groupFilter],
  );

  const activePreset = useMemo(
    () => HBOND_PRESETS.find((p) => p.id === presetId) || presetsInGroup[0] || HBOND_PRESETS[0],
    [presetId, presetsInGroup],
  );

  // Đối tượng hiển thị hướng dẫn & kiểm tra thực tế đang đồng bộ 100% với phân tử trên Canvas
  const activeScene = customSceneMeta || activePreset;

  // Đồng bộ cặp electron tự do hiệu dụng trên từng nguyên tử
  const effectiveNodes = useMemo(() => {
    if (!autoLoneE) return nodes;
    return nodes.map((n) => ({
      ...n,
      loneE: getEffectiveLoneElectrons(n, edges, true),
    }));
  }, [nodes, edges, autoLoneE]);

  const electronCloudProfile = useMemo(
    () => (showElectronCloud || showTugVectors ? computeElectronCloudProfile(effectiveNodes, edges) : null),
    [showElectronCloud, showTugVectors, effectiveNodes, edges],
  );

  const cluster = useCanvasClusterTools({
    active: true,
    nodes: effectiveNodes,
    edges,
    setNodes,
    setEdges,
    pushHistory,
    zoomPan,
    soundEnabled,
    singleSelectedNodeId: selected?.kind === 'node' ? selected.id : null,
    onClearSingleSelect: () => {
      setSelected(null);
      setPendingFromId(null);
    },
    onFeedback: setFeedback,
  });

  // Khởi tạo / chuyển bài mẫu
  const applyScene = useCallback(
    (sceneBuilder, modeLabel = '') => {
      if (!sceneBuilder) return;
      const raw = sceneBuilder();
      const rect = canvasRef.current?.getBoundingClientRect();
      const w = rect?.width > 80 ? rect.width : canvasBase.w;
      const h = rect?.height > 80 ? rect.height : canvasBase.h;
      const fitted = fitSceneToCanvas(raw.nodes, w, h);
      setNodes(fitted);
      setEdges(raw.edges.map((e) => ({ ...e })));
      setHistory([]);
      setSelected(null);
      setPendingFromId(null);
      setHbondDrag(null);
      setPlacePos(null);
      cluster.clearGroupSelection();
      fitCanvasView(fitted);
      if (modeLabel) {
        setFeedback({ ok: true, msg: modeLabel });
      } else {
        setFeedback(null);
      }
    },
    [canvasBase.w, canvasBase.h, cluster, zoomPan],
  );

  // Tự nạp khung bài tập (hoặc sơ đồ mẫu khi bật Chế độ GV) mỗi khi đổi chất mẫu hoặc nhận Deep-link
  useEffect(() => {
    if (!activePreset) return;
    setCustomSceneMeta(null);
    if (teacherMode) {
      applyScene(
        activePreset.sample,
        `Chế độ GV: Đang hiển thị sơ đồ mẫu chuẩn của ${activePreset.formula} (${activePreset.boilingPoint}).`,
      );
    } else {
      applyScene(activePreset.scaffold);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activePreset.id, teacherMode, presetReloadTick]);

  useEffect(() => {
    if (canvasBase.w > 80 && nodes.length > 0) {
      fitCanvasView(nodes);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canvasBase.w]);

  const switchGroup = (gid) => {
    setCustomSceneMeta(null);
    setGroupFilter(gid);
    const first = HBOND_PRESETS.find((p) => p.group === gid);
    if (first) setPresetId(first.id);
    setPresetReloadTick((t) => t + 1);
    playSound('click', soundEnabled);
  };

  // Trộn & thả hỗn hợp chất tự do ('replace' = xóa bảng cũ, 'append' = thêm vào vùng trống bên cạnh)
  const handleDropMixture = useCallback(
    (mode = 'replace', overrideInput = null, pairMeta = null) => {
      const sourceText = overrideInput !== null ? overrideInput : mixInput;
      const rect = canvasRef.current?.getBoundingClientRect();
      const w = rect?.width > 80 ? rect.width : canvasBase.w;
      const h = rect?.height > 80 ? rect.height : canvasBase.h;

      const res = buildHBondMixtureScene(sourceText, {
        mode,
        existingNodes: effectiveNodes,
        existingEdges: edges,
        canvasWidth: w,
        canvasHeight: h,
      });

      if (!res.ok) {
        playSound('wrong', soundEnabled);
        setFeedback({ ok: false, msg: res.error });
        return;
      }

      pushHistory(nodes, edges);
      setNodes(res.nodes);
      setEdges(res.edges);
      const nextMeta = res.sceneMeta
        ? pairMeta?.compareNote
          ? {
              ...res.sceneMeta,
              boilingPoint: pairMeta.boilingSummary || res.sceneMeta.boilingPoint,
              keyTakeaway: pairMeta.compareNote,
            }
          : res.sceneMeta
        : null;
      setCustomSceneMeta(nextMeta);
      setSelected(null);
      setPendingFromId(null);
      setHbondDrag(null);
      setPlacePos(null);

      if (mode === 'append' && res.addedNodeIds.length > 0) {
        cluster.setSelectedGroupIds(res.addedNodeIds);
        fitCanvasView(res.nodes);
        setFeedback({
          ok: true,
          msg: `Đã thêm ${res.totalAdded} phân tử (${res.summaryLabel}) vào vùng trống bên cạnh! Bạn có thể kéo cụm vừa thêm hoặc chọn (···) để nối liên kết hydrogen.`,
        });
      } else {
        cluster.clearGroupSelection();
        fitCanvasView(res.nodes);
        setTool('hbond');
        setFeedback({
          ok: true,
          msg: `Đã dựng ${res.totalAdded} phân tử (${res.summaryLabel}) kèm sẵn liên kết CHT, cặp e riêng & δ⁺/δ⁻!`,
        });
      }
      playSound('snap', soundEnabled);
    },
    [mixInput, canvasBase.w, canvasBase.h, effectiveNodes, edges, nodes, pushHistory, cluster, fitCanvasView, soundEnabled],
  );

  const handleDropPairComparison = useCallback(
    (pair) => {
      if (!pair) return;
      setMixInput(pair.mix);
      setShowElectronCloud(true);
      setShowTugVectors(true);
      handleDropMixture('replace', pair.mix, pair);
    },
    [handleDropMixture],
  );

  const handleAppendQuickChip = (chipFormula) => {
    setMixInput((prev) => {
      const trimmed = prev.trim();
      if (!trimmed) return chipFormula;
      return `${trimmed} + ${chipFormula}`;
    });
    playSound('click', soundEnabled);
  };

  // Bản đồ điện tích từng phần δ⁺ / δ⁻
  const partialCharges = useMemo(
    () => computeAtomPartialCharges(effectiveNodes, edges),
    [effectiveNodes, edges],
  );

  // Thống kê nhanh H(δ⁺) linh động & Cặp e riêng F/O/N
  const hbondSummary = useMemo(() => {
    let polarH = 0;
    let totalFonPairs = 0;
    let usedFonPairs = 0;
    for (const n of effectiveNodes) {
      if (n.el === 'H' && getHydrogenDonorInfo(n, effectiveNodes, edges).isPolarDonor) {
        polarH += 1;
      } else if (HBOND_SET.has(n.el)) {
        const info = getAcceptorLonePairInfo(n, edges);
        totalFonPairs += info.totalPairs;
        usedFonPairs += Math.min(info.totalPairs, info.usedHBonds);
      }
    }
    const hbondCount = edges.filter((e) => e.type === 'hbond').length;
    return {
      polarH,
      totalFonPairs,
      freeFonPairs: Math.max(0, totalFonPairs - usedFonPairs),
      hbondCount,
    };
  }, [effectiveNodes, edges]);

  // Ánh xạ mỗi liên kết hydrogen vào đúng vị trí cặp electron tự do (••) gần nhất chưa bị chiếm trên nguyên tử F/O/N
  const hbondSlotAssignments = useMemo(() => {
    const map = new Map(); // edgeId -> { x, y, slotKey }
    const occupiedKeys = new Set(); // `${acceptorId}_${slotIndex}`
    const hEdges = edges.filter((e) => e.type === 'hbond');

    for (const he of hEdges) {
      const n1 = effectiveNodes.find((n) => n.id === he.from);
      const n2 = effectiveNodes.find((n) => n.id === he.to);
      if (!n1 || !n2) continue;
      const donor = n1.el === 'H' ? n1 : n2;
      const acceptor = n1.el === 'H' ? n2 : n1;
      const slots = computeLonePairWorldSlots(acceptor, effectiveNodes, edges);
      if (slots.length === 0) continue;

      let chosen = null;
      let bestDist = Infinity;
      for (const s of slots) {
        const key = `${acceptor.id}_${s.slotIndex}`;
        const d = Math.hypot(donor.x - s.x, donor.y - s.y) + (occupiedKeys.has(key) ? 400 : 0);
        if (d < bestDist) {
          bestDist = d;
          chosen = s;
        }
      }
      if (chosen) {
        const key = `${acceptor.id}_${chosen.slotIndex}`;
        occupiedKeys.add(key);
        map.set(he.id, { x: chosen.x, y: chosen.y, slotKey: key, acceptorId: acceptor.id, donorId: donor.id });
      }
    }
    return { byEdge: map, occupiedKeys };
  }, [effectiveNodes, edges]);

  const addAtom = (el, xO, yO) => {
    playSound('click', soundEnabled);
    pushHistory(nodes, edges);
    const vcx = zoomPan.panX + zoomPan.viewW / 2;
    const vcy = zoomPan.panY + zoomPan.viewH / 2;
    const x = Math.round(xO ?? placePos?.x ?? vcx + ((nodes.length % 5) - 2) * 38);
    const y = Math.round(yO ?? placePos?.y ?? vcy + ((nodes.length % 3) - 1) * 34);
    const nn = {
      id: `n_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      el,
      x,
      y,
      loneE: autoLoneE ? getEffectiveLoneElectrons({ el, charge: '' }, [], true) : 0,
      charge: '',
    };
    setNodes((prev) => [...prev, nn]);
    cluster.clearGroupSelection();
    setSelected({ kind: 'node', id: nn.id });
    setPlacePos(null);
    setFeedback(null);
  };

  const tryCreateHydrogenBond = useCallback(
    (idA, idB) => {
      const nodeA = effectiveNodes.find((n) => n.id === idA);
      const nodeB = effectiveNodes.find((n) => n.id === idB);
      const res = validateHydrogenBond(nodeA, nodeB, effectiveNodes, edges);
      if (!res.ok) {
        playSound('wrong', soundEnabled);
        setFeedback({ ok: false, msg: res.reason });
        return false;
      }
      pushHistory(nodes, edges);
      const newEdge = {
        id: `hb_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        from: res.donorH.id,
        to: res.acceptorY.id,
        type: 'hbond',
      };
      setEdges((prev) => [...prev, newEdge]);
      setSelected({ kind: 'edge', id: newEdge.id });
      playSound('snap', soundEnabled);
      setFeedback({ ok: true, msg: res.reason });
      return true;
    },
    [effectiveNodes, edges, nodes, pushHistory, soundEnabled],
  );

  const upsertCovalentEdge = (fromId, toId, bondType) => {
    if (fromId === toId) return;
    pushHistory(nodes, edges);
    const ex = edges.find(
      (e) => e.type !== 'hbond' && ((e.from === fromId && e.to === toId) || (e.from === toId && e.to === fromId)),
    );
    if (ex) {
      setEdges((prev) => prev.map((e) => (e.id === ex.id ? { ...e, from: fromId, to: toId, type: bondType } : e)));
      setSelected({ kind: 'edge', id: ex.id });
    } else {
      const ne = {
        id: `e_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        from: fromId,
        to: toId,
        type: bondType,
      };
      setEdges((prev) => [...prev, ne]);
      setSelected({ kind: 'edge', id: ne.id });
    }
    playSound('snap', soundEnabled);
    setFeedback(null);
  };

  const adjustManualLonePair = (nodeId, delta) => {
    if (autoLoneE) {
      setAutoLoneE(false);
    }
    pushHistory(nodes, edges);
    setNodes((prev) =>
      prev.map((n) => {
        const curLone = autoLoneE ? getEffectiveLoneElectrons(n, edges, true) : n.loneE || 0;
        if (n.id !== nodeId) return autoLoneE ? { ...n, loneE: curLone } : n;
        return { ...n, loneE: Math.max(0, Math.min(8, curLone + delta)) };
      }),
    );
    playSound('click', soundEnabled);
  };

  const handleClearAll = useCallback(() => {
    if (nodes.length === 0 && edges.length === 0) return;
    pushHistory(nodes, edges);
    panDragRef.current = null;
    setNodes([]);
    setEdges([]);
    setSelected(null);
    setPendingFromId(null);
    setHbondDrag(null);
    setDraggingNode(null);
    setPlacePos(null);
    setFeedback(null);
    cluster.clearGroupSelection();
    playSound('click', soundEnabled);
  }, [nodes, edges, pushHistory, cluster, soundEnabled]);

  const deleteSelected = useCallback(() => {
    if (cluster.selectedGroupIds.length > 0) {
      cluster.deleteGroupSelection();
      return;
    }
    if (!selected) return;
    pushHistory(nodes, edges);
    if (selected.kind === 'node') {
      setNodes((p) => p.filter((n) => n.id !== selected.id));
      setEdges((p) => p.filter((e) => e.from !== selected.id && e.to !== selected.id));
    } else {
      setEdges((p) => p.filter((e) => e.id !== selected.id));
    }
    setSelected(null);
    setPendingFromId(null);
    playSound('click', soundEnabled);
  }, [cluster, selected, pushHistory, nodes, edges, soundEnabled]);

  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'Escape') {
        setPendingFromId(null);
        setHbondDrag(null);
        setSelected(null);
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && selected && cluster.selectedGroupIds.length === 0) {
        e.preventDefault();
        deleteSelected();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selected, cluster.selectedGroupIds.length, deleteSelected]);

  const handleNodePointerDown = (e, node) => {
    if (e.button === 1 || zoomPan.spacePressed || tool === 'pan') {
      e.stopPropagation();
      panDragRef.current = {
        startX: e.clientX,
        startY: e.clientY,
        lastX: e.clientX,
        lastY: e.clientY,
        moved: true,
      };
      return;
    }
    e.stopPropagation();
    if (e.button === 2) return;
    setPlacePos(null);

    if (tool === 'e2') {
      adjustManualLonePair(node.id, 2);
      return;
    }

    // Công cụ Khoanh vùng: bấm vào 1 nguyên tử -> chọn nhanh toàn bộ phân tử chứa nguyên tử đó (và kéo ngay được cả cụm!)
    if (tool === 'marquee') {
      if (cluster.selectedIdSet.has(node.id)) {
        cluster.startMoveGroup(e.clientX, e.clientY);
      } else {
        cluster.selectWholeMoleculeOf(node.id);
      }
      return;
    }

    // Nếu nguyên tử đang nằm trong vùng chọn cụm và dùng công cụ Chọn -> kéo cả cụm phân tử
    if (tool === 'select' && cluster.selectedIdSet.has(node.id)) {
      cluster.startMoveGroup(e.clientX, e.clientY);
      return;
    }

    // Công cụ vẽ Liên kết Hydrogen (···): hỗ trợ cả bấm 2 điểm lẫn kéo-thả có Smart Snap
    if (tool === 'hbond') {
      cluster.clearGroupSelection();
      if (pendingFromId && pendingFromId !== node.id) {
        tryCreateHydrogenBond(pendingFromId, node.id);
        setPendingFromId(null);
        setHbondDrag(null);
        return;
      }
      setPendingFromId(node.id);
      setSelected({ kind: 'node', id: node.id });
      setHbondDrag({
        fromId: node.id,
        x: node.x,
        y: node.y,
        snap: null,
      });
      playSound('click', soundEnabled);
      return;
    }

    // Công cụ vẽ Liên kết cộng hóa trị (—, =, ≡, →)
    if (['single', 'double', 'triple', 'dative'].includes(tool)) {
      cluster.clearGroupSelection();
      if (!pendingFromId) {
        setPendingFromId(node.id);
        setSelected({ kind: 'node', id: node.id });
        playSound('click', soundEnabled);
      } else if (pendingFromId === node.id) {
        setPendingFromId(null);
      } else {
        upsertCovalentEdge(pendingFromId, node.id, tool);
        setPendingFromId(null);
      }
      return;
    }

    // Mặc định (tool === 'select'): chọn & kéo 1 nguyên tử
    cluster.clearGroupSelection();
    setSelected({ kind: 'node', id: node.id });
    const worldPt = zoomPan.toWorldPoint(e.clientX, e.clientY);
    pushHistory(nodes, edges);
    setDraggingNode({
      id: node.id,
      offsetX: worldPt.x - node.x,
      offsetY: worldPt.y - node.y,
    });
  };

  const handleCheckPreset = () => {
    if (!activeScene) return;
    const res = activeScene.validate(effectiveNodes, edges);
    if (res.ok) {
      playSound('correct', soundEnabled);
      if (activeScene.isCustomMixture) {
        setFeedback({
          ok: true,
          msg: `Chính xác! ${res.label}.`,
        });
        return;
      }
      const already = scoredIds.has(activeScene.id);
      if (!already) {
        onMarkScored(activeScene.id);
        onScore(20, true, {
          id: activeScene.id,
          topic: `Liên kết Hydrogen — ${activeScene.formula}`,
          title: activeScene.name,
        });
      }
      setFeedback({
        ok: true,
        msg: already
          ? `Chính xác! ${res.label}. (Đã ghi nhận điểm bài này)`
          : `Chính xác! ${res.label}.${formatPointsSuffix(20)}`,
      });
    } else {
      playSound('wrong', soundEnabled);
      if (!activeScene.isCustomMixture) {
        onScore(0, false, {
          id: activeScene.id,
          topic: `Liên kết Hydrogen — ${activeScene.formula}`,
          title: activeScene.name,
          misconception: res.reason,
        });
      }
      setFeedback({ ok: false, msg: res.reason });
    }
  };

  const renderLonePairsForNode = (node) => {
    if (!showLonePairs) return null;
    if (!node.loneE || node.loneE <= 0) return null;
    const m = ELEMENT_META[node.el] || { hex: '#1B263B' };
    const slotCount = Math.ceil(node.loneE / 2);
    const angles = computeCovalentLoneAngles(node, effectiveNodes, edges, slotCount);
    const isFon = HBOND_SET.has(node.el);
    const els = [];
    let rem = node.loneE;

    for (let slot = 0; slot < angles.length && rem > 0; slot++) {
      const count = rem >= 2 ? 2 : 1;
      const a = angles[slot];
      const cx = node.x + Math.cos(a) * 29.5;
      const cy = node.y + Math.sin(a) * 29.5;
      const px = -Math.sin(a) * 4.8;
      const py = Math.cos(a) * 4.8;
      const isEngaged = count === 2 && hbondSlotAssignments.occupiedKeys.has(`${node.id}_${slot}`);
      const deg = (a * 180) / Math.PI;

      els.push(
        <g key={`${node.id}_lp_${slot}`} data-testid={isFon && count === 2 ? `lone-pair-lobe-${node.el}` : undefined}>
          {/* Vầng orbital cặp e riêng (••) trên F, O, N giúp học sinh thấy rõ vị trí bắt dính & giới hạn cặp e riêng */}
          {count === 2 && isFon && (
            <ellipse
              cx={cx}
              cy={cy}
              rx={7.2}
              ry={9.8}
              transform={`rotate(${deg.toFixed(1)} ${cx.toFixed(1)} ${cy.toFixed(1)})`}
              fill={isEngaged ? '#FCE7F3' : '#ECFEFF'}
              stroke={isEngaged ? '#E11D48' : '#0891B2'}
              strokeWidth={isEngaged ? 1.6 : 1.1}
              strokeDasharray={isEngaged ? undefined : '2.5 2'}
              opacity={0.92}
            />
          )}
          {count === 1 ? (
            <circle cx={cx} cy={cy} r={3.8} fill={m.hex} stroke="#FFFFFF" strokeWidth={1} />
          ) : (
            <>
              <circle cx={cx + px} cy={cy + py} r={3.5} fill={m.hex} stroke="#FFFFFF" strokeWidth={1} />
              <circle cx={cx - px} cy={cy - py} r={3.5} fill={m.hex} stroke="#FFFFFF" strokeWidth={1} />
            </>
          )}
        </g>,
      );
      rem -= count;
    }
    return els;
  };

  const renderEdge = (edge) => {
    const n1 = effectiveNodes.find((n) => n.id === edge.from);
    const n2 = effectiveNodes.find((n) => n.id === edge.to);
    if (!n1 || !n2) return null;
    const isSel = selected?.kind === 'edge' && selected.id === edge.id;

    // Vẽ Liên kết Hydrogen (···) nét chấm tròn màu nổi bật bắt dính vào cặp e riêng (••)
    if (edge.type === 'hbond') {
      const donor = n1.el === 'H' ? n1 : n2;
      const acceptor = n1.el === 'H' ? n2 : n1;
      const slotTarget = hbondSlotAssignments.byEdge.get(edge.id);

      const endTargetX = slotTarget ? slotTarget.x : acceptor.x;
      const endTargetY = slotTarget ? slotTarget.y : acceptor.y;
      const dx = endTargetX - donor.x;
      const dy = endTargetY - donor.y;
      const len = Math.hypot(dx, dy) || 1;
      const ux = dx / len;
      const uy = dy / len;

      const x1 = donor.x + ux * 21.5;
      const y1 = donor.y + uy * 21.5;
      const x2 = slotTarget ? endTargetX - ux * 7.5 : acceptor.x - ux * 23;
      const y2 = slotTarget ? endTargetY - uy * 7.5 : acceptor.y - uy * 23;
      const midX = (x1 + x2) / 2;
      const midY = (y1 + y2) / 2;

      return (
        <g
          key={edge.id}
          data-testid="hydrogen-bond-edge"
          data-bond-type="hbond"
          onPointerDown={(e) => {
            if (e.button === 1 || zoomPan.spacePressed || tool === 'pan') {
              e.stopPropagation();
              panDragRef.current = {
                startX: e.clientX,
                startY: e.clientY,
                lastX: e.clientX,
                lastY: e.clientY,
                moved: true,
              };
              return;
            }
            e.stopPropagation();
            cluster.clearGroupSelection();
            setSelected({ kind: 'edge', id: edge.id });
          }}
          className="cursor-pointer"
        >
          <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={isSel ? '#FBCFE8' : 'transparent'} strokeWidth={18} strokeLinecap="round" />

          {/* Dải hào quang lực hút tĩnh điện δ⁺ ··· :δ⁻ */}
          {showElectrostatic && (
            <line
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="#F43F5E"
              strokeWidth={8.5}
              strokeOpacity={0.14}
              strokeLinecap="round"
              data-testid="electrostatic-aura"
            />
          )}

          {/* Nét đứt đỏ Liên kết Hydrogen chuẩn LUC.hb (#D61F1F, 4.5, "8 6") */}
          <line
            className="hb"
            data-force-kind="hb"
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke={isSel ? '#B91C1C' : '#D61F1F'}
            strokeWidth={4.5}
            strokeDasharray="8 6"
            strokeLinecap="butt"
          />

          {showElectrostatic && len > 58 && (
            <g transform={`translate(${midX.toFixed(1)}, ${(midY - 10).toFixed(1)})`} className="pointer-events-none">
              <rect x={-17} y={-8} width={34} height={15} rx={7.5} fill="#FFF1F2" stroke="#FDA4AF" strokeWidth={1} />
              <text y={3.2} textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#BE123C">
                ···
              </text>
            </g>
          )}
        </g>
      );
    }

    // Liên kết cộng hóa trị nét liền chuẩn từ Tab 1
    const dx = n2.x - n1.x;
    const dy = n2.y - n1.y;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len;
    const uy = dy / len;
    const px = -uy;
    const py = ux;
    const pad = 22.5;
    const x1 = n1.x + ux * pad;
    const y1 = n1.y + uy * pad;
    const x2 = n2.x - ux * pad;
    const y2 = n2.y - uy * pad;
    const stroke = isSel ? '#E84A27' : '#1B263B';

    return (
      <g
        key={edge.id}
        data-bond-type={edge.type}
        onPointerDown={(e) => {
          if (e.button === 1 || zoomPan.spacePressed || tool === 'pan') {
            e.stopPropagation();
            panDragRef.current = {
              startX: e.clientX,
              startY: e.clientY,
              lastX: e.clientX,
              lastY: e.clientY,
              moved: true,
            };
            return;
          }
          e.stopPropagation();
          cluster.clearGroupSelection();
          setSelected({ kind: 'edge', id: edge.id });
        }}
        className="cursor-pointer"
      >
        <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={isSel ? '#FED7AA' : 'transparent'} strokeWidth={16} />
        {edge.type === 'single' && (
          <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={stroke} strokeWidth={3.3} strokeLinecap="round" />
        )}
        {edge.type === 'double' && (
          <>
            <line x1={x1 + px * 4.3} y1={y1 + py * 4.3} x2={x2 + px * 4.3} y2={y2 + py * 4.3} stroke={stroke} strokeWidth={2.9} strokeLinecap="round" />
            <line x1={x1 - px * 4.3} y1={y1 - py * 4.3} x2={x2 - px * 4.3} y2={y2 - py * 4.3} stroke={stroke} strokeWidth={2.9} strokeLinecap="round" />
          </>
        )}
        {edge.type === 'triple' && (
          <>
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={stroke} strokeWidth={2.5} strokeLinecap="round" />
            <line x1={x1 + px * 6.2} y1={y1 + py * 6.2} x2={x2 + px * 6.2} y2={y2 + py * 6.2} stroke={stroke} strokeWidth={2.5} strokeLinecap="round" />
            <line x1={x1 - px * 6.2} y1={y1 - py * 6.2} x2={x2 - px * 6.2} y2={y2 - py * 6.2} stroke={stroke} strokeWidth={2.5} strokeLinecap="round" />
          </>
        )}
        {edge.type === 'dative' && (
          <line
            x1={x1}
            y1={y1}
            x2={x2 - ux * 4}
            y2={y2 - uy * 4}
            stroke={isSel ? '#E84A27' : '#2563EB'}
            strokeWidth={3.2}
            strokeLinecap="round"
            markerEnd={isSel ? 'url(#hb-arr-sel)' : 'url(#hb-arr-dative)'}
          />
        )}
      </g>
    );
  };

  const bondStats = countBondStats(edges);
  const currentGroupMeta = HBOND_GROUPS.find((g) => g.id === groupFilter) || HBOND_GROUPS[0];

  return (
    <div className="space-y-3.5" data-testid="hydrogen-bond-panel">
      {/* 1. Bộ thư viện mẫu 3 nhóm & nút Tải sơ đồ mẫu */}
      <div className="bg-white rounded-2xl p-3.5 border border-slate-200 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center gap-1.5" data-testid="hbond-group-tabs">
          {HBOND_GROUPS.map((grp) => {
            const active = groupFilter === grp.id;
            return (
              <button
                key={grp.id}
                type="button"
                data-testid={`hbond-group-${grp.id}`}
                onClick={() => switchGroup(grp.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border transition cursor-pointer ${
                  active
                    ? 'bg-[#1B263B] text-white border-[#1B263B] shadow-xs'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {grp.shortLabel}
              </button>
            );
          })}
          <span className="text-[11px] font-semibold text-slate-500 ml-1 hidden md:inline">
            {currentGroupMeta.subtitle}
          </span>
        </div>

        {/* Các thẻ chọn nhanh chất trong nhóm */}
        <div className="flex flex-wrap items-center gap-1.5" data-testid="hbond-preset-pills">
          {presetsInGroup.map((item) => {
            const active = !customSceneMeta && item.id === activePreset.id;
            const solved = scoredIds.has(item.id);
            return (
              <button
                key={item.id}
                type="button"
                data-testid={`hbond-preset-${item.id}`}
                onClick={() => {
                  setCustomSceneMeta(null);
                  setPresetId(item.id);
                  setPresetReloadTick((t) => t + 1);
                  playSound('click', soundEnabled);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border flex items-center gap-1.5 cursor-pointer transition ${
                  active
                    ? 'bg-rose-600 text-white border-rose-600 shadow-xs'
                    : 'bg-white text-[#1B263B] border-slate-200 hover:border-rose-300'
                }`}
              >
                <span>{item.formula}</span>
                {!item.canFormHBond && (
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded font-bold ${
                      active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    Đối chứng
                  </span>
                )}
                {solved && <Check className="w-3.5 h-3.5 text-emerald-300" />}
              </button>
            );
          })}

          <div className="ml-auto flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              data-testid="hbond-load-single-btn"
              onClick={() => {
                setCustomSceneMeta(null);
                applyScene(
                  activePreset.singleUnit,
                  `Đã đặt 1 phân tử gốc ${activePreset.formula} — hãy dùng Khoanh vùng + Nhân bản (Ctrl+C/V) + Xoay / Lật để tự ghép mạng lưới!`,
                );
                setTool('marquee');
                playSound('click', soundEnabled);
              }}
              className="px-2.5 py-1.5 rounded-xl text-xs font-bold bg-sky-50 text-sky-800 border border-sky-200 hover:bg-sky-100 cursor-pointer flex items-center gap-1"
              title="Đặt 1 phân tử để luyện Khoanh vùng, Nhân bản, Xoay 0°–360° & Lật hình"
            >
              <Copy className="w-3.5 h-3.5" /> 1 phân tử gốc
            </button>
            <button
              type="button"
              data-testid="hbond-load-scaffold-btn"
              onClick={() => {
                if (customSceneMeta) {
                  pushHistory(nodes, edges);
                  setEdges((prev) => prev.filter((e) => e.type !== 'hbond'));
                  setFeedback({
                    ok: true,
                    msg: `Đã xóa các nét ··· để luyện nối lại trên hỗn hợp (${activeScene.formula})!`,
                  });
                } else {
                  applyScene(
                    activePreset.scaffold,
                    `Đã dựng sẵn các phân tử ${activePreset.formula} — hãy dùng công cụ Liên kết Hydrogen (···) để nối đúng vị trí!`,
                  );
                }
                setTool('hbond');
                playSound('click', soundEnabled);
              }}
              className="px-2.5 py-1.5 rounded-xl text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200 hover:bg-slate-200 cursor-pointer"
            >
              Khung luyện nối (···)
            </button>
            <button
              type="button"
              data-testid="hbond-load-sample-btn"
              onClick={() => {
                if (customSceneMeta) {
                  pushHistory(nodes, edges);
                  const autoSample = buildAutoValidHBondSample(effectiveNodes, edges);
                  const hCount = autoSample.edges.filter((e) => e.type === 'hbond').length;
                  setEdges(autoSample.edges);
                  setFeedback({
                    ok: true,
                    msg:
                      hCount > 0
                        ? `Đã tải sơ đồ mẫu dạng chuỗi/mạng mở chuẩn hóa học (${hCount} liên kết H) cho hỗn hợp (${activeScene.formula})!`
                        : `Sơ đồ đối chứng (${activeScene.formula}): 0 liên kết hydrogen.`,
                  });
                } else {
                  applyScene(
                    activePreset.sample,
                    activePreset.canFormHBond
                      ? `Đã tải sơ đồ mẫu ${activePreset.formula}: ${activePreset.keyTakeaway}`
                      : `Sơ đồ đối chứng ${activePreset.formula} (0 liên kết hydrogen): ${activePreset.keyTakeaway}`,
                  );
                }
                playSound('snap', soundEnabled);
              }}
              className="px-3 py-1.5 rounded-xl text-xs font-extrabold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer flex items-center gap-1 shadow-xs"
            >
              <Eye className="w-3.5 h-3.5" /> Tải sơ đồ mẫu
            </button>
          </div>
        </div>

        {/* Thẻ tóm tắt kiến thức & t°s của chất / hỗn hợp đang chọn */}
        <div
          data-testid="hbond-active-summary"
          className="bg-amber-50/75 border border-amber-200 rounded-xl px-3.5 py-2.5 flex flex-col md:flex-row md:items-center justify-between gap-2 text-xs"
        >
          <div className="space-y-0.5">
            <div className="font-extrabold text-[#1B263B] text-sm">
              {activeScene.formula} — {activeScene.name}
            </div>
            <p className="text-slate-700 font-medium leading-relaxed">{activeScene.keyTakeaway}</p>
          </div>
          <div className="flex flex-wrap md:flex-col items-end gap-1.5 shrink-0">
            <span className="px-2.5 py-1 rounded-lg bg-white border border-amber-300 font-extrabold text-amber-950">
              {customSceneMeta ? activeScene.boilingPoint : `t°s: ${activeScene.boilingPoint}`}
            </span>
            <span className="px-2.5 py-0.5 rounded-lg bg-[#1B263B] text-white font-bold text-[11px]">
              {customSceneMeta ? activeScene.stateAt25C : `Ở 25 °C: ${activeScene.stateAt25C}`}
            </span>
          </div>
        </div>
      </div>

      {/* 1B. Bộ trộn & Nhập nhanh Hỗn hợp chất tự do (Sandbox hỗn hợp) */}
      <div
        data-testid="hbond-mixture-bar"
        className="bg-white rounded-2xl p-3.5 border border-rose-200 shadow-xs space-y-2.5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-extrabold text-[#1B263B] flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-rose-600" />
            Bộ trộn Hỗn hợp Chất tự do (hỗ trợ gõ hệ số &amp; nhiều chất cùng lúc)
          </span>
          <span className="text-[11px] font-semibold text-slate-500">
            Ví dụ: <b>H2O + NH3 + HF</b>, <b>2 H2O + C2H5OH</b>, <b>2 H2O + CH3OH</b>, <b>2 CH3COOH</b>
          </span>
        </div>

        <div className="flex flex-col md:flex-row gap-2">
          <input
            type="text"
            data-testid="hbond-mix-input"
            value={mixInput}
            onChange={(e) => setMixInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleDropMixture('replace');
            }}
            placeholder="Nhập hỗn hợp: H2O + NH3 + HF hoặc 2 H2O, C2H5OH..."
            className="flex-1 px-3.5 py-2 rounded-xl border-2 border-slate-200 focus:border-rose-500 outline-none font-extrabold text-xs sm:text-sm text-[#1B263B]"
          />
          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            <button
              type="button"
              data-testid="hbond-mix-replace-btn"
              onClick={() => handleDropMixture('replace')}
              className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold cursor-pointer transition"
            >
              Thả hỗn hợp mới (Xóa bảng cũ)
            </button>
            <button
              type="button"
              data-testid="hbond-mix-append-btn"
              onClick={() => handleDropMixture('append')}
              className="px-3.5 py-2 rounded-xl bg-[#1B263B] hover:bg-[#E84A27] text-white text-xs font-extrabold flex items-center gap-1 cursor-pointer transition"
            >
              <Plus className="w-3.5 h-3.5" /> Thêm vào bảng hiện tại
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5" data-testid="hbond-mix-chips">
          <span className="text-[11px] font-bold text-slate-500 mr-0.5">Ghép nhanh:</span>
          {HBOND_MIX_QUICK_CHIPS.map((chip) => (
            <button
              key={chip}
              type="button"
              data-testid={`hbond-mix-chip-${chip}`}
              onClick={() => handleAppendQuickChip(chip)}
              className="px-2.5 py-1 rounded-lg text-[11px] font-extrabold bg-slate-50 hover:bg-rose-50 text-slate-700 hover:text-rose-700 border border-slate-200 hover:border-rose-300 cursor-pointer transition"
            >
              + {chip}
            </button>
          ))}
          {mixInput && (
            <button
              type="button"
              onClick={() => setMixInput('')}
              className="ml-auto px-2 py-1 rounded-lg text-[11px] font-bold text-slate-500 hover:text-red-600 cursor-pointer"
            >
              Xóa ô nhập
            </button>
          )}
        </div>

        <div className="space-y-1.5 pt-1.5 border-t border-slate-100" data-testid="hbond-pair-compare-row">
          <div className="text-[11px] font-extrabold text-sky-900">
            So sánh cặp (2 chất — tự bật Đám mây e &amp; Lực kéo co):
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-1.5 w-full min-w-0 box-border">
            {HBOND_PAIR_COMPARE_CHIPS.map((pair) => (
              <button
                key={pair.id}
                type="button"
                data-testid={`hbond-pair-chip-${pair.id}`}
                onClick={() => handleDropPairComparison(pair)}
                className="min-w-0 box-border px-2.5 py-1.5 rounded-xl text-left bg-sky-50 hover:bg-sky-100 text-sky-900 border border-sky-200 hover:border-sky-400 cursor-pointer transition flex flex-col gap-0.5"
              >
                <span className="text-[11.5px] font-extrabold leading-tight">{pair.label}</span>
                <span className="text-[10px] font-semibold text-sky-700/90 leading-snug">{pair.tag}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 2. Thanh bật/tắt trực quan hóa Độ phân cực δ⁺/δ⁻, Lực hút tĩnh điện & Cặp e riêng */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-white p-2.5 rounded-2xl border border-slate-200 shadow-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            data-testid="hbond-toggle-polarity"
            onClick={() => {
              setShowPolarity((v) => !v);
              playSound('click', soundEnabled);
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border cursor-pointer transition ${
              showPolarity
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-slate-100 text-slate-600 border-slate-300'
            }`}
          >
            Nhãn phân cực δ⁺ / δ⁻: {showPolarity ? 'BẬT' : 'TẮT'}
          </button>

          <button
            type="button"
            data-testid="hbond-toggle-electrostatic"
            onClick={() => {
              setShowElectrostatic((v) => !v);
              playSound('click', soundEnabled);
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border cursor-pointer flex items-center gap-1 transition ${
              showElectrostatic
                ? 'bg-rose-600 text-white border-rose-600'
                : 'bg-slate-100 text-slate-600 border-slate-300'
            }`}
          >
            <Zap className="w-3.5 h-3.5" /> Lực hút tĩnh điện: {showElectrostatic ? 'BẬT' : 'TẮT'}
          </button>

          <button
            type="button"
            data-testid="hbond-toggle-lonepairs"
            onClick={() => {
              setShowLonePairs((v) => !v);
              playSound('click', soundEnabled);
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border cursor-pointer flex items-center gap-1 transition ${
              showLonePairs
                ? 'bg-teal-600 text-white border-teal-600'
                : 'bg-slate-100 text-slate-600 border-slate-300'
            }`}
          >
            <Layers className="w-3.5 h-3.5" /> Cặp e riêng (••): {showLonePairs ? 'BẬT' : 'TẮT'}
          </button>

          <button
            type="button"
            data-testid="hbond-toggle-ecloud"
            onClick={() => {
              setShowElectronCloud((v) => !v);
              playSound('click', soundEnabled);
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border cursor-pointer flex items-center gap-1 transition ${
              showElectronCloud
                ? 'bg-sky-600 text-white border-sky-600'
                : 'bg-slate-100 text-slate-600 border-slate-300 hover:bg-slate-200/70'
            }`}
          >
            ☁️ Đám mây Electron: {showElectronCloud ? 'BẬT' : 'TẮT'}
          </button>

          <button
            type="button"
            data-testid="hbond-toggle-tug"
            onClick={() => {
              setShowTugVectors((v) => !v);
              playSound('click', soundEnabled);
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border cursor-pointer flex items-center gap-1 transition ${
              showTugVectors
                ? 'bg-[#E84A27] text-white border-[#E84A27]'
                : 'bg-slate-100 text-slate-600 border-slate-300 hover:bg-slate-200/70'
            }`}
          >
            🧲 Lực kéo co (hút/đẩy e): {showTugVectors ? 'BẬT' : 'TẮT'}
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            setAutoLoneE((v) => !v);
            playSound('click', soundEnabled);
          }}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
            autoLoneE
              ? 'bg-violet-50 text-violet-800 border-violet-200'
              : 'bg-slate-100 text-slate-600 border-slate-300'
          }`}
        >
          Auto cặp e riêng: {autoLoneE ? 'BẬT' : 'TẮT'}
        </button>
      </div>

      {/* 3. Thanh công cụ Cụm phân tử (Nhân bản, Copy/Paste, Xoay 45°/90°, Lật ngang/dọc) */}
      <CanvasClusterActionBar cluster={cluster} hasSingleNode={selected?.kind === 'node'} />

      {/* 4. Lưới Công cụ bên trái & Bảng vẽ Canvas bên phải */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-3 bg-white rounded-2xl p-3.5 border border-slate-200 shadow-xs space-y-3 h-fit">
          {/* Công cụ Liên kết Hydrogen & Chọn vùng */}
          <div>
            <div className="text-[11px] font-extrabold uppercase text-slate-500 mb-1.5">
              Công cụ chính (Tab 3)
            </div>
            <div className="space-y-1.5">
              <button
                type="button"
                data-testid="hbond-tool-hbond"
                onClick={() => {
                  setTool('hbond');
                  setPendingFromId(null);
                }}
                className={`w-full rounded-xl py-2.5 px-2.5 border-2 flex items-center justify-center gap-2 font-extrabold text-xs cursor-pointer transition ${
                  tool === 'hbond'
                    ? 'bg-rose-600 text-white border-rose-600 shadow-xs'
                    : 'bg-rose-50 text-rose-800 border-rose-300 hover:bg-rose-100'
                }`}
              >
                <span className="text-base font-black tracking-widest leading-none">···</span>
                <span>Liên kết Hydrogen (···)</span>
              </button>

              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  data-testid="hbond-tool-marquee"
                  onClick={() => {
                    setTool('marquee');
                    setPendingFromId(null);
                  }}
                  className={`rounded-xl py-2 px-1 border-2 flex flex-col items-center justify-center text-xs font-extrabold cursor-pointer transition ${
                    tool === 'marquee'
                      ? 'bg-sky-600 text-white border-sky-600'
                      : 'bg-sky-50 text-sky-900 border-sky-200 hover:bg-sky-100'
                  }`}
                >
                  <span className="text-sm font-black leading-none">⬚</span>
                  <span className="text-[10px] mt-0.5">Khoanh vùng</span>
                </button>

                <button
                  type="button"
                  data-testid="hbond-tool-select"
                  onClick={() => {
                    setTool('select');
                    setPendingFromId(null);
                  }}
                  className={`rounded-xl py-2 px-1 border-2 flex flex-col items-center justify-center text-xs font-extrabold cursor-pointer transition ${
                    tool === 'select'
                      ? 'bg-[#E84A27] text-white border-[#E84A27]'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <MousePointer2 className="w-4 h-4" />
                  <span className="text-[10px] mt-0.5">Chọn lẻ</span>
                </button>

                <button
                  type="button"
                  data-testid="hbond-tool-pan"
                  onClick={() => {
                    setTool('pan');
                    setPendingFromId(null);
                  }}
                  title="Bàn tay kéo di chuyển vùng nhìn Canvas (hoặc giữ phím Space + kéo / vuốt 2 ngón Touchpad)"
                  className={`rounded-xl py-2 px-1 border-2 flex flex-col items-center justify-center text-xs font-extrabold cursor-pointer transition ${
                    tool === 'pan'
                      ? 'bg-amber-500 text-[#1B263B] border-amber-500'
                      : 'bg-amber-50/70 text-amber-900 border-amber-200 hover:bg-amber-100'
                  }`}
                >
                  <Hand className="w-4 h-4" />
                  <span className="text-[10px] mt-0.5">Kéo bảng</span>
                </button>
              </div>
            </div>
          </div>

          {/* Nguyên tử cơ bản */}
          <div>
            <div className="text-[11px] font-extrabold uppercase text-slate-500 mb-1.5">
              Thêm nguyên tử
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {HBOND_PALETTE_ELEMENTS.map((el) => {
                const m = ELEMENT_META[el];
                if (!m) return null;
                return (
                  <button
                    key={el}
                    type="button"
                    data-testid={`hbond-add-atom-${el}`}
                    onClick={() => addAtom(el)}
                    className={`${m.bg} ${m.border} ${m.text} border-2 rounded-xl py-1.5 px-1 flex flex-col items-center justify-center cursor-pointer`}
                  >
                    <span className="font-extrabold text-xs sm:text-sm leading-none">{el}</span>
                    <span className="text-[9px] font-bold opacity-80 mt-0.5">{m.valence}e</span>
                  </button>
                );
              })}
              <button
                type="button"
                data-testid="hbond-tool-e2"
                onClick={() => setTool('e2')}
                className={`rounded-xl py-1.5 px-1 border-2 flex flex-col items-center justify-center cursor-pointer ${
                  tool === 'e2'
                    ? 'bg-[#1B263B] text-white border-[#1B263B]'
                    : 'bg-slate-50 text-slate-700 border-slate-200'
                }`}
              >
                <span className="text-sm font-black leading-none">••</span>
                <span className="text-[9px] font-bold mt-0.5">+1 cặp e</span>
              </button>
            </div>
          </div>

          {/* Liên kết cộng hóa trị nền tảng từ Tab 1 */}
          <div>
            <div className="text-[11px] font-extrabold uppercase text-slate-500 mb-1.5">
              Liên kết cộng hóa trị
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { id: 'single', label: 'Đơn (—)', sym: '—' },
                { id: 'double', label: 'Đôi (=)', sym: '=' },
                { id: 'triple', label: 'Ba (≡)', sym: '≡' },
                { id: 'dative', label: 'Cho–nhận', sym: '→' },
              ].map((b) => (
                <button
                  key={b.id}
                  type="button"
                  data-testid={`hbond-tool-${b.id}`}
                  onClick={() => {
                    setTool(b.id);
                    setPendingFromId(null);
                  }}
                  className={`rounded-xl py-1.5 px-1.5 border-2 flex flex-col items-center justify-center text-xs font-extrabold cursor-pointer ${
                    tool === b.id
                      ? 'bg-[#1B263B] text-white border-[#1B263B]'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <span className="text-sm font-black leading-none">{b.sym}</span>
                  <span className="text-[10px]">{b.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Khung vẽ SVG trung tâm */}
        <div className="lg:col-span-9 flex flex-col gap-3">
          <div
            ref={canvasRef}
            onPointerDown={(e) => {
              if (e.button === 2) return;
              const isImmediatePan = e.button === 1 || zoomPan.spacePressed || tool === 'pan';
              if (isImmediatePan) {
                panDragRef.current = {
                  startX: e.clientX,
                  startY: e.clientY,
                  lastX: e.clientX,
                  lastY: e.clientY,
                  moved: true,
                };
                return;
              }
              setSelected(null);
              setPendingFromId(null);
              setHbondDrag(null);

              // Khi đang chọn công cụ Khoanh vùng (Marquee) hoặc giữ Shift -> kéo khung chọn chữ nhật!
              if (tool === 'marquee' || e.shiftKey) {
                cluster.startMarquee(e.clientX, e.clientY);
                return;
              }

              cluster.clearGroupSelection();
              panDragRef.current = {
                startX: e.clientX,
                startY: e.clientY,
                lastX: e.clientX,
                lastY: e.clientY,
                moved: false,
              };
              const pt = zoomPan.toWorldPoint(e.clientX, e.clientY);
              setPlacePos({ x: Math.round(pt.x), y: Math.round(pt.y) });
            }}
            onPointerMove={(e) => {
              // 1. Ưu tiên xử lý kéo Marquee / Di chuyển cụm / Xoay tự do 0°–360°
              if (cluster.handleClusterPointerMove(e)) return;

              // 2. Đang kéo dây Liên kết Hydrogen (···) có Smart Snap bắt dính vào cặp e riêng ••
              if (hbondDrag) {
                const pt = zoomPan.toWorldPoint(e.clientX, e.clientY);
                const startNode = effectiveNodes.find((n) => n.id === hbondDrag.fromId);
                const snap = findNearestHBondSnapTarget(startNode, pt.x, pt.y, effectiveNodes, edges);
                setHbondDrag({
                  fromId: hbondDrag.fromId,
                  x: snap ? snap.snapX : pt.x,
                  y: snap ? snap.snapY : pt.y,
                  snap,
                });
                return;
              }

              // 3. Pan màn hình
              if (panDragRef.current) {
                const dx = e.clientX - panDragRef.current.lastX;
                const dy = e.clientY - panDragRef.current.lastY;
                const totalMove = Math.hypot(
                  e.clientX - panDragRef.current.startX,
                  e.clientY - panDragRef.current.startY,
                );
                panDragRef.current.lastX = e.clientX;
                panDragRef.current.lastY = e.clientY;
                if (panDragRef.current.moved || totalMove > 6) {
                  panDragRef.current.moved = true;
                  setPlacePos(null);
                  zoomPan.panByClientDelta(dx, dy);
                }
                return;
              }

              // 4. Kéo lẻ 1 nguyên tử
              if (draggingNode) {
                const pt = zoomPan.toWorldPoint(e.clientX, e.clientY);
                setNodes((prev) =>
                  prev.map((n) =>
                    n.id === draggingNode.id
                      ? {
                          ...n,
                          x: Math.round(pt.x - draggingNode.offsetX),
                          y: Math.round(pt.y - draggingNode.offsetY),
                        }
                      : n,
                  ),
                );
              }
            }}
            onPointerUp={() => {
              if (cluster.handleClusterPointerUp()) return;
              if (hbondDrag) {
                if (hbondDrag.snap?.targetNode) {
                  tryCreateHydrogenBond(hbondDrag.fromId, hbondDrag.snap.targetNode.id);
                  setPendingFromId(null);
                }
                setHbondDrag(null);
              }
              panDragRef.current = null;
              setDraggingNode(null);
            }}
            onPointerLeave={() => {
              cluster.handleClusterPointerUp();
              setHbondDrag(null);
              panDragRef.current = null;
              setDraggingNode(null);
            }}
            style={{
              backgroundImage: 'radial-gradient(#cbd5e1 1.3px, transparent 1.3px)',
              backgroundSize: '20px 20px',
            }}
            className={`relative w-full h-[435px] sm:h-[455px] bg-white rounded-2xl border-2 border-dashed border-slate-300 overflow-hidden select-none touch-none shadow-inner ${
              tool === 'pan' || zoomPan.spacePressed ? 'cursor-grab' : tool === 'marquee' ? 'cursor-crosshair' : ''
            }`}
          >
            {/* Hàng chú thích & thống kê đặt NGOÀI khung SVG phía trên để không bao giờ che nhãn nguyên tử */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 border-b border-slate-200 bg-white/95 rounded-t-2xl">
              <div className="hidden md:inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-600">
                <span className="text-blue-700 font-extrabold whitespace-nowrap">δ⁺ H linh động</span>
                <span className="text-slate-300">|</span>
                <span className="text-rose-700 font-extrabold whitespace-nowrap">•• δ⁻ Cặp e riêng F, O, N</span>
                <span className="hidden 2xl:inline text-slate-300">|</span>
                <span className="hidden 2xl:inline text-slate-500 whitespace-nowrap">Vuốt 2 ngón: Kéo · Ctrl+Cuộn: Zoom</span>
              </div>

              <div className="flex flex-wrap justify-end gap-1.5 ml-auto">
                <span
                  data-testid="hbond-capacity-badge"
                  className="px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-slate-100 text-[#1B263B] border border-slate-200 whitespace-nowrap"
                >
                  H(δ⁺): {hbondSummary.polarH} · Cặp e F/O/N trống: {hbondSummary.freeFonPairs}/{hbondSummary.totalFonPairs}
                </span>
                <span
                  data-testid="hbond-count-badge"
                  className="px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-rose-50 text-[#D61F1F] border border-rose-200 whitespace-nowrap"
                >
                  LK Hydrogen (---): {bondStats.hbond}
                </span>
              </div>
            </div>

            <svg ref={svgElRef} viewBox={zoomPan.viewBox} className="w-full h-[360px] sm:h-[420px] block" data-testid="hbond-canvas">
              <defs>
                <marker id="hb-arr-dative" viewBox="0 0 12 12" refX="9" refY="6" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                  <path d="M 1 1.5 L 11 6 L 1 10.5 L 3.2 6 z" fill="#2563EB" />
                </marker>
                <marker id="hb-arr-sel" viewBox="0 0 12 12" refX="9" refY="6" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                  <path d="M 1 1.5 L 11 6 L 1 10.5 L 3.2 6 z" fill="#E84A27" />
                </marker>
                <marker id="hb-eshift-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto">
                  <path d="M 1 1.5 L 9 5 L 1 8.5 L 3 5 z" fill="#EA580C" />
                </marker>
                <filter id="hb-mep-blur" x="-35%" y="-35%" width="170%" height="170%">
                  <feGaussianBlur stdDeviation="8" />
                </filter>
                <radialGradient id="hb-ecloud-red" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#DC2626" stopOpacity="0.68" />
                  <stop offset="48%" stopColor="#EF4444" stopOpacity="0.38" />
                  <stop offset="82%" stopColor="#FCA5A5" stopOpacity="0.12" />
                  <stop offset="100%" stopColor="#EF4444" stopOpacity="0" />
                </radialGradient>
                <radialGradient id="hb-ecloud-blue-strong" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#1D4ED8" stopOpacity="0.72" />
                  <stop offset="50%" stopColor="#0284C7" stopOpacity="0.42" />
                  <stop offset="84%" stopColor="#38BDF8" stopOpacity="0.12" />
                  <stop offset="100%" stopColor="#3B82F6" stopOpacity="0" />
                </radialGradient>
                <radialGradient id="hb-ecloud-blue" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#2563EB" stopOpacity="0.62" />
                  <stop offset="52%" stopColor="#0284C7" stopOpacity="0.34" />
                  <stop offset="100%" stopColor="#60A5FA" stopOpacity="0" />
                </radialGradient>
                <radialGradient id="hb-ecloud-blue-soft" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#0EA5E9" stopOpacity="0.34" />
                  <stop offset="55%" stopColor="#38BDF8" stopOpacity="0.16" />
                  <stop offset="100%" stopColor="#BAE6FD" stopOpacity="0" />
                </radialGradient>
                <radialGradient id="hb-ecloud-grey" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#64748B" stopOpacity="0.4" />
                  <stop offset="58%" stopColor="#94A3B8" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#CBD5E1" stopOpacity="0" />
                </radialGradient>
                <radialGradient id="hb-ecloud-diffuse" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#EF4444" stopOpacity="0.24" />
                  <stop offset="60%" stopColor="#FCA5A5" stopOpacity="0.11" />
                  <stop offset="100%" stopColor="#F87171" stopOpacity="0" />
                </radialGradient>
              </defs>

              {showElectronCloud && electronCloudProfile && (
                <g data-testid="hbond-ecloud-layer" className="pointer-events-none">
                  {/* Lớp 1 (làm mờ mềm MEP): vỏ mây liền khối bọc toàn bộ phân tử & cụm gốc */}
                  <g filter="url(#hb-mep-blur)">
                    {edges
                      .filter((e) => e.type !== 'hbond' && e.type !== 'ionic')
                      .map((e) => {
                        const a = effectiveNodes.find((n) => n.id === e.from);
                        const b = effectiveNodes.find((n) => n.id === e.to);
                        if (!a || !b) return null;
                        const ca = electronCloudProfile.atomClouds[a.id];
                        const cb = electronCloudProfile.atomClouds[b.id];
                        if (!ca || !cb) return null;
                        const bothNeutral = ca.role === 'neutral' && cb.role === 'neutral';
                        const hasRich = ca.role === 'rich_period2' || cb.role === 'rich_period2';
                        const hasPoor =
                          ca.role === 'poor' || ca.role === 'poor_strong' || cb.role === 'poor' || cb.role === 'poor_strong';
                        let capColor = '#94A3B8';
                        let capOpacity = 0.28;
                        if (bothNeutral) {
                          capColor = '#94A3B8';
                          capOpacity = 0.36;
                        } else if (hasRich && hasPoor) {
                          capColor = '#6366F1';
                          capOpacity = 0.28;
                        } else if (hasRich) {
                          capColor = '#EF4444';
                          capOpacity = 0.26;
                        }
                        return (
                          <line
                            key={`mep_cap_${e.id}`}
                            x1={a.x}
                            y1={a.y}
                            x2={b.x}
                            y2={b.y}
                            stroke={capColor}
                            strokeWidth={bothNeutral ? 62 : 52}
                            strokeOpacity={capOpacity}
                            strokeLinecap="round"
                          />
                        );
                      })}

                    {effectiveNodes.map((node) => {
                      const info = electronCloudProfile.atomClouds[node.id];
                      if (!info) return null;
                      const baseR = 44 * info.radiusScale;
                      const gradFill =
                        info.role === 'rich_period2'
                          ? 'url(#hb-ecloud-red)'
                          : info.role === 'poor_strong'
                          ? 'url(#hb-ecloud-blue-strong)'
                          : info.role === 'poor'
                          ? info.strength < 0.6
                            ? 'url(#hb-ecloud-blue-soft)'
                            : 'url(#hb-ecloud-blue)'
                          : info.role === 'diffuse_period3'
                          ? 'url(#hb-ecloud-diffuse)'
                          : 'url(#hb-ecloud-grey)';
                      return (
                        <circle
                          key={`ec_${node.id}`}
                          cx={node.x}
                          cy={node.y}
                          r={baseR}
                          fill={gradFill}
                          opacity={info.role === 'diffuse_period3' ? 0.92 : Math.max(0.65, Math.min(1, 0.45 + info.strength * 0.55))}
                        />
                      );
                    })}
                  </g>

                  {/* Lớp 2 (nét sắc nét): viền nét đứt mờ cùng màu cho đám mây e phân cực & chu kì 3 loãng (bỏ qua vùng trung hòa) */}
                  {effectiveNodes.map((node) => {
                    const info = electronCloudProfile.atomClouds[node.id];
                    if (!info || info.role === 'neutral') return null;

                    if (info.role === 'diffuse_period3') {
                      const ringR = Math.round(44 * info.radiusScale * 0.88 * 10) / 10;
                      return (
                        <circle
                          key={`ec_ring_${node.id}`}
                          data-cloud-ring="diffuse_period3"
                          cx={node.x}
                          cy={node.y}
                          r={ringR}
                          fill="none"
                          stroke="#EF4444"
                          strokeWidth="1.15"
                          strokeDasharray="3.5 3"
                          strokeOpacity="0.36"
                        />
                      );
                    }

                    if (info.role === 'rich_period2') {
                      const ringR =
                        Math.round((27 + info.strength * 13) * (info.radiusScale / 1.15) * 10) / 10;
                      return (
                        <circle
                          key={`ec_ring_${node.id}`}
                          data-cloud-ring="rich_period2"
                          cx={node.x}
                          cy={node.y}
                          r={ringR}
                          fill="none"
                          stroke="#DC2626"
                          strokeWidth="1.25"
                          strokeDasharray="3.5 3"
                          strokeOpacity={(0.42 + info.strength * 0.16).toFixed(2)}
                        />
                      );
                    }

                    if (info.role === 'poor_strong' || info.role === 'poor') {
                      const ringR =
                        Math.round((24.5 + info.strength * 15.5) * (info.radiusScale / 1.05) * 10) / 10;
                      const strokeColor =
                        info.role === 'poor_strong'
                          ? '#1D4ED8'
                          : info.strength < 0.6
                          ? '#0284C7'
                          : '#2563EB';
                      return (
                        <circle
                          key={`ec_ring_${node.id}`}
                          data-cloud-ring="poor_h"
                          cx={node.x}
                          cy={node.y}
                          r={ringR}
                          fill="none"
                          stroke={strokeColor}
                          strokeWidth="1.25"
                          strokeDasharray="3.5 3"
                          strokeOpacity={(0.44 + info.strength * 0.16).toFixed(2)}
                        />
                      );
                    }

                    return null;
                  })}

                  {(electronCloudProfile.components || []).map((comp, idx) => {
                    const cNodes = comp.nodeIds
                      .map((id) => effectiveNodes.find((n) => n.id === id))
                      .filter(Boolean);
                    if (cNodes.length === 0) return null;
                    const minX = Math.min(...cNodes.map((n) => n.x));
                    const maxX = Math.max(...cNodes.map((n) => n.x));
                    let visualMaxY = Math.max(...cNodes.map((n) => n.y + (n.el === 'H' ? 21 : 22)));
                    for (const cn of cNodes) {
                      if (showLonePairs && (cn.loneE || 0) >= 2) {
                        const slots = computeLonePairWorldSlots(cn, effectiveNodes, edges);
                        for (const s of slots) {
                          visualMaxY = Math.max(visualMaxY, s.y + 6);
                        }
                      }
                      const pc = showPolarity ? partialCharges[cn.id] : null;
                      if (pc) {
                        const bAng = computePolarityBadgeAngle(cn, effectiveNodes, edges);
                        const bY = cn.y + Math.sin(bAng) * ((cn.el === 'H' ? 21 : 22) + 15);
                        visualMaxY = Math.max(visualMaxY, bY + 10);
                      }
                    }
                    const cx = (minX + maxX) / 2;
                    const py = Math.ceil(visualMaxY) + 18;

                    const palette =
                      comp.verdictTone === 'blue_max'
                        ? { bg: '#DBEAFE', border: '#1D4ED8', title: '#1E3A8A' }
                        : comp.verdictTone === 'blue_strong'
                        ? { bg: '#E0F2FE', border: '#0284C7', title: '#0369A1' }
                        : comp.verdictTone === 'blue_medium_strong'
                        ? { bg: '#F0F9FF', border: '#0EA5E9', title: '#0284C7' }
                        : comp.verdictTone === 'blue_medium' || comp.verdictTone === 'blue_soft'
                        ? { bg: '#F8FAFC', border: '#64748B', title: '#334155' }
                        : comp.verdictTone === 'diffuse'
                        ? { bg: '#FEF2F2', border: '#F87171', title: '#B91C1C' }
                        : { bg: '#F1F5F9', border: '#94A3B8', title: '#475569' };

                    const textW = Math.max(
                      122,
                      Math.max(comp.verdictTitle.length * 7.2, (comp.verdictSub || '').length * 5.7) + 18,
                    );
                    const boxH = comp.verdictSub ? 32 : 21;
                    return (
                      <g key={`comp_lbl_${idx}`}>
                        <rect
                          x={cx - textW / 2}
                          y={py}
                          width={textW}
                          height={boxH}
                          rx={9}
                          fill={palette.bg}
                          stroke={palette.border}
                          strokeWidth={1.3}
                        />
                        <text
                          x={cx}
                          y={py + 13}
                          textAnchor="middle"
                          fontSize="10.8"
                          fontWeight="800"
                          fill={palette.title}
                        >
                          {comp.verdictTitle}
                        </text>
                        {comp.verdictSub && (
                          <text
                            x={cx}
                            y={py + 25.5}
                            textAnchor="middle"
                            fontSize="9.3"
                            fontWeight="600"
                            fill="#475569"
                          >
                            {comp.verdictSub}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </g>
              )}

              {/* Lớp Lực kéo co (hút/đẩy e) & khung Cụm đẩy e nhỏ / to — điều khiển độc lập bằng nút 🧲 Lực kéo co */}
              {showTugVectors && electronCloudProfile && (
                <g data-testid="hbond-tug-vectors-layer" className="pointer-events-none">
                  {(electronCloudProfile.groupRegions || []).map((reg, idx) => {
                    const rNodes = reg.nodeIds
                      .map((id) => effectiveNodes.find((n) => n.id === id))
                      .filter(Boolean);
                    if (rNodes.length === 0) return null;
                    const isPull = reg.kind === 'pull_strong';
                    const isLargePush = reg.kind === 'push_large';
                    const padSide = isPull ? 40 : 32;
                    const padTop = isPull ? 56 : 36;
                    const padBot = isPull ? 36 : 32;
                    const minX = Math.min(...rNodes.map((n) => n.x)) - padSide;
                    const maxX = Math.max(...rNodes.map((n) => n.x)) + padSide;
                    const minY = Math.min(...rNodes.map((n) => n.y)) - padTop;
                    const maxY = Math.max(...rNodes.map((n) => n.y)) + padBot;
                    const strokeCol = isPull ? '#DC2626' : isLargePush ? '#EA580C' : '#D97706';
                    const fillCol = isPull ? '#FEE2E2' : '#FEF3C7';
                    const lblW = Math.max(96, reg.label.length * 6.5 + 16);
                    const cx = isPull ? (minX + maxX) / 2 - 14 : (minX + maxX) / 2;
                    return (
                      <g key={`greg_${idx}`}>
                        <rect
                          x={minX}
                          y={minY}
                          width={maxX - minX}
                          height={maxY - minY}
                          rx={18}
                          fill={fillCol}
                          fillOpacity={0.14}
                          stroke={strokeCol}
                          strokeWidth={isLargePush || isPull ? 1.8 : 1.4}
                          strokeDasharray="5 4"
                          strokeOpacity={0.78}
                        />
                        <rect
                          x={cx - lblW / 2}
                          y={minY - 17}
                          width={lblW}
                          height={17}
                          rx={8.5}
                          fill="#FFFFFF"
                          stroke={strokeCol}
                          strokeWidth={1.2}
                        />
                        <text
                          x={cx}
                          y={minY - 5}
                          textAnchor="middle"
                          fontSize="9.8"
                          fontWeight="800"
                          fill={strokeCol}
                        >
                          {reg.label}
                        </text>
                      </g>
                    );
                  })}

                  {(electronCloudProfile.shiftArrows || []).map((arr, idx) => {
                    const a = effectiveNodes.find((n) => n.id === arr.fromId);
                    const b = effectiveNodes.find((n) => n.id === arr.toId);
                    if (!a || !b) return null;
                    const dx = b.x - a.x;
                    const dy = b.y - a.y;
                    const dist = Math.hypot(dx, dy) || 1;
                    const ux = dx / dist;
                    const uy = dy / dist;
                    const nx = -uy;
                    const ny = ux;
                    const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
                    const chevCount = arr.chevrons || 1;
                    const isPull = arr.kind === 'carbonyl_pull' || arr.kind === 'polar_pull';
                    const color = isPull ? '#DC2626' : '#EA580C';
                    const off = arr.kind === 'carbonyl_pull' ? -15 : 15;
                    const mx = (a.x + b.x) / 2 + nx * off;
                    const my = (a.y + b.y) / 2 + ny * off;
                    const spacing = 7;
                    const startOffset = -((chevCount - 1) * spacing) / 2;

                    return (
                      <g key={`esa_${idx}`} transform={`translate(${mx}, ${my}) rotate(${angleDeg})`}>
                        <line
                          x1={-16}
                          y1={0}
                          x2={14}
                          y2={0}
                          stroke={color}
                          strokeWidth={isPull || chevCount >= 2 ? 2.2 : 1.7}
                          strokeOpacity={0.85}
                          strokeLinecap="round"
                        />
                        {Array.from({ length: chevCount }).map((_, ci) => {
                          const cxOff = startOffset + ci * spacing + 4;
                          return (
                            <path
                              key={ci}
                              d={`M ${cxOff - 4} -4.5 L ${cxOff + 3} 0 L ${cxOff - 4} 4.5`}
                              fill="none"
                              stroke={color}
                              strokeWidth={2.2}
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          );
                        })}
                      </g>
                    );
                  })}
                </g>
              )}

              {/* Khung bao Bounding Box & Marquee Selection */}
              <CanvasClusterSvgOverlay
                cluster={cluster}
                onStartMoveBox={(e) => {
                  if (tool === 'pan' || zoomPan.spacePressed) {
                    panDragRef.current = {
                      startX: e.clientX,
                      startY: e.clientY,
                      lastX: e.clientX,
                      lastY: e.clientY,
                      moved: true,
                    };
                    return;
                  }
                  cluster.startMoveGroup(e.clientX, e.clientY);
                }}
              />

              {/* Dây preview khi đang kéo nối Liên kết Hydrogen kèm Smart Snap */}
              {hbondDrag && (() => {
                const startNode = effectiveNodes.find((n) => n.id === hbondDrag.fromId);
                if (!startNode) return null;
                const snapValid = hbondDrag.snap ? hbondDrag.snap.valid : true;
                return (
                  <g className="pointer-events-none">
                    <line
                      x1={startNode.x}
                      y1={startNode.y}
                      x2={hbondDrag.x}
                      y2={hbondDrag.y}
                      stroke={snapValid ? '#E11D48' : '#EF4444'}
                      strokeWidth={3.6}
                      strokeDasharray="1 7.5"
                      strokeLinecap="round"
                    />
                    {hbondDrag.snap && (
                      <circle
                        cx={hbondDrag.x}
                        cy={hbondDrag.y}
                        r={13}
                        fill="none"
                        stroke={snapValid ? '#10B981' : '#EF4444'}
                        strokeWidth={2.4}
                      />
                    )}
                  </g>
                );
              })()}

              {edges.map(renderEdge)}

              {effectiveNodes.map((node) => {
                const m = ELEMENT_META[node.el] || {
                  hex: '#334155',
                  fill: '#F1F5F9',
                };
                const isSingleSel = selected?.kind === 'node' && selected.id === node.id;
                const isGroupSel = cluster.selectedIdSet.has(node.id);
                const isPending = pendingFromId === node.id;
                const vbScale =
                  zoomPan.viewBox?.w > 0 && canvasBase.w > 0
                    ? canvasBase.w / zoomPan.viewBox.w
                    : zoomPan.zoom || 1;
                const atomFontSize = Math.max(15, Math.min(26, Math.ceil(12 / Math.max(0.35, vbScale))));
                const showPolarityBadgeHere = 11 * vbScale >= 10.8;
                const pCharge = showPolarity && showPolarityBadgeHere ? partialCharges[node.id] : null;
                const badgeAngle = pCharge ? computePolarityBadgeAngle(node, effectiveNodes, edges) : 0;
                const atomR = node.el === 'H' ? 21 : 22;
                const badgeDist = atomR + 16;
                const badgeX = node.x + Math.cos(badgeAngle) * badgeDist;
                const badgeY = node.y + Math.sin(badgeAngle) * badgeDist;

                return (
                  <g
                    key={node.id}
                    data-testid={`hbond-node-${node.el}`}
                    data-node-id={node.id}
                    onPointerDown={(e) => handleNodePointerDown(e, node)}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      adjustManualLonePair(node.id, -2);
                    }}
                    className="cursor-pointer"
                  >
                    {renderLonePairsForNode(node)}

                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={atomR}
                      fill={m.fill}
                      fillOpacity={showElectronCloud ? 0.52 : 1}
                      stroke={
                        isPending
                          ? '#F59E0B'
                          : isSingleSel || isGroupSel
                          ? '#E84A27'
                          : m.hex
                      }
                      strokeWidth={isSingleSel || isGroupSel || isPending ? 3.4 : 2.2}
                    />

                    {/* Ký hiệu nguyên tố luôn giữ nguyên chiều đọc thẳng chuẩn khi Xoay / Lật và >= 11px trên mobile */}
                    <text
                      x={node.x}
                      y={node.y + atomFontSize * 0.35}
                      textAnchor="middle"
                      fill={m.hex}
                      fontSize={atomFontSize}
                      fontWeight="800"
                    >
                      {node.el}
                    </text>

                    {/* Nhãn độ phân cực từng phần δ⁺ / δ⁻ (ẩn tự động nếu bị thu nhỏ dưới 11 px trên màn hẹp) */}
                    {pCharge && (
                      <g
                        data-testid={`polarity-badge-${pCharge === 'δ⁺' ? 'pos' : 'neg'}`}
                        transform={`translate(${badgeX.toFixed(1)}, ${badgeY.toFixed(1)})`}
                        className="pointer-events-none"
                      >
                        <rect
                          x={-13}
                          y={-9.5}
                          width={26}
                          height={19}
                          rx={9}
                          fill={pCharge === 'δ⁺' ? '#DBEAFE' : '#FFE4E6'}
                          stroke={pCharge === 'δ⁺' ? '#2563EB' : '#E11D48'}
                          strokeWidth={1.2}
                        />
                        <text
                          y={3.8}
                          textAnchor="middle"
                          fontSize="11"
                          fontWeight="800"
                          fill={pCharge === 'δ⁺' ? '#1D4ED8' : '#BE123C'}
                        >
                          {pCharge}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}
            </svg>

            {/* Thanh chú thích mây e & nút thu phóng đặt NGOÀI vùng SVG phía dưới, không che nhãn chất mẫu */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 border-t border-slate-200 bg-white/95 rounded-b-2xl">
              {showElectronCloud ? (
                <div
                  data-testid="hbond-ecloud-legend"
                  className="flex flex-wrap items-center gap-2 text-[11px] font-bold text-slate-700"
                >
                  <span className="inline-flex items-center gap-1 whitespace-nowrap">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-500/80 border border-red-600 inline-block" />
                    Đỏ: giàu e (δ⁻)
                  </span>
                  <span className="inline-flex items-center gap-1 whitespace-nowrap">
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-400/75 border border-slate-500 inline-block" />
                    Xám: trung hòa
                  </span>
                  <span className="inline-flex items-center gap-1 whitespace-nowrap">
                    <span className="w-2.5 h-2.5 rounded-full bg-blue-600/85 border border-blue-700 inline-block" />
                    Xanh: thiếu e (δ⁺)
                  </span>
                  <span className="inline-flex items-center gap-1 text-red-700/85 whitespace-nowrap">
                    <span className="w-3 h-3 rounded-full bg-red-300/45 border border-dashed border-red-400 inline-block" />
                    To nhạt: Cl, S, P
                  </span>
                </div>
              ) : (
                <span className="text-[11px] font-semibold text-slate-500">
                  Kéo vùng trống để dịch bảng · Bấm Vừa khung để căn lại toàn bộ phân tử
                </span>
              )}
              <div className="ml-auto shrink-0">
                <SvgZoomControls
                  testId="hbond-zoom-controls"
                  zoomPercent={zoomPan.zoomPercent}
                  onZoomOut={zoomPan.zoomOut}
                  onReset100={zoomPan.reset100}
                  onZoomIn={zoomPan.zoomIn}
                  onFitView={() => fitCanvasView(effectiveNodes)}
                />
              </div>
            </div>
          </div>

          {/* Hàng nút Kiểm tra, Hoàn tác, Xóa, Gợi ý & Chuyển bài */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-testid="hbond-check-btn"
              onClick={handleCheckPreset}
              className="bg-[#E84A27] hover:bg-[#d13f1e] text-white font-bold px-5 py-2.5 rounded-xl cursor-pointer flex items-center gap-2"
            >
              <Check className="w-4 h-4" />
              {activeScene.canFormHBond ? 'Kiểm tra Liên kết H' : 'Xác nhận Đối chứng (0 LK H)'}
            </button>

            <button
              type="button"
              onClick={() => {
                if (!history.length) return;
                const last = history[history.length - 1];
                setNodes(last.nodes);
                setEdges(last.edges);
                setHistory((h) => h.slice(0, -1));
              }}
              disabled={!history.length}
              className="bg-white disabled:opacity-40 text-slate-700 font-semibold px-3.5 py-2.5 rounded-xl border border-slate-200 cursor-pointer flex items-center gap-1.5"
            >
              <RotateCcw className="w-4 h-4" /> Hoàn tác
            </button>

            <button
              type="button"
              onClick={deleteSelected}
              disabled={!selected && cluster.selectedGroupIds.length === 0}
              className="bg-white disabled:opacity-40 text-slate-700 font-semibold px-3.5 py-2.5 rounded-xl border border-slate-200 cursor-pointer flex items-center gap-1.5"
            >
              <Trash2 className="w-4 h-4" /> Xóa chọn
            </button>

            <button
              type="button"
              onClick={() => {
                pushHistory(nodes, edges);
                setEdges((prev) => prev.filter((e) => e.type !== 'hbond'));
                setFeedback(null);
              }}
              className="bg-white text-rose-700 font-semibold px-3.5 py-2.5 rounded-xl border border-rose-200 cursor-pointer"
            >
              Xóa nét ···
            </button>

            <button
              type="button"
              data-testid="hbond-clear-all"
              aria-label="Xóa hết"
              disabled={nodes.length === 0 && edges.length === 0}
              onClick={handleClearAll}
              className="bg-white hover:bg-red-50 disabled:opacity-40 disabled:cursor-not-allowed text-red-700 font-semibold px-3.5 py-2.5 rounded-xl border border-red-200 cursor-pointer flex items-center gap-1.5 transition"
            >
              <Trash2 className="w-4 h-4" /> Xóa hết
            </button>

            <button
              type="button"
              onClick={() => setShowHint((h) => !h)}
              className="ml-auto bg-indigo-50 text-indigo-700 font-semibold px-4 py-2.5 rounded-xl border border-indigo-200 cursor-pointer flex items-center gap-1.5"
            >
              <HelpCircle className="w-4 h-4" /> Gợi ý &amp; Giải thích
            </button>

            <button
              type="button"
              onClick={() => {
                setCustomSceneMeta(null);
                const curIdx = HBOND_PRESETS.findIndex((p) => p.id === activePreset.id);
                const next = HBOND_PRESETS[(curIdx + 1) % HBOND_PRESETS.length];
                setGroupFilter(next.group);
                setPresetId(next.id);
                setPresetReloadTick((t) => t + 1);
                playSound('click', soundEnabled);
              }}
              className="bg-[#1B263B] text-white font-bold px-3.5 py-2.5 rounded-xl cursor-pointer flex items-center gap-1"
            >
              Chất tiếp <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {feedback && (
            <div
              data-testid="hbond-feedback"
              className={`rounded-2xl p-3.5 border text-sm font-semibold flex items-start gap-2.5 ${
                feedback.ok
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-red-50 border-red-200 text-red-800'
              }`}
            >
              {feedback.ok ? (
                <CheckCircle2 className="w-5 h-5 shrink-0" />
              ) : (
                <AlertTriangle className="w-5 h-5 shrink-0" />
              )}
              <span>{feedback.msg}</span>
            </div>
          )}

          {showHint && (
            <div
              data-testid="hbond-hint-box"
              className="bg-indigo-50 border border-indigo-200 rounded-2xl p-3.5 text-sm text-indigo-950 space-y-2"
            >
              <div>
                <div className="font-bold text-indigo-900 mb-1">
                  Hướng dẫn từng bước ({activeScene.formula}):
                </div>
                {renderHintSteps(activeScene.stepByStepHint)}
              </div>
              <div className="pt-2 border-t border-indigo-200/80 text-xs sm:text-sm">
                <b className="text-emerald-800">Bản chất Hóa học:</b> {activeScene.coreExplanation}
              </div>
            </div>
          )}
        </div>
      </div>

      <QuickGuideCard
        steps={[
          'Điều kiện bắt buộc của Liên kết Hydrogen (···): nối từ nguyên tử H(δ⁺) đang liên kết trực tiếp với F, O hoặc N tới cặp electron tự do (••) còn trống của nguyên tử F, O hoặc N khác.',
          'Khoanh vùng (⬚) & Nhân bản nhanh: kéo chuột khoanh vùng chọn cả phân tử (hoặc bấm vào phân tử khi đang chọn ⬚), bấm "Nhân bản" hoặc Ctrl+C / Ctrl+V để nhân đôi, nhân ba cụm phân tử.',
          'Xoay tự do 0°–360° & Lật hình: kéo tay cầm tròn ↻ phía trên khung Bounding Box hoặc bấm ↻ 45°, ↻ 90°, Lật ngang, Lật dọc — ký hiệu nguyên tố luôn đứng thẳng dễ đọc.',
          'Chống học rập khuôn: So sánh H₂O (tối đa 4 LK H, lỏng 100 °C) với NH₃ (N chỉ có 1 cặp e riêng → tối đa 2 LK H, khí −33,3 °C), HF (mạch zig-zag, 19,5 °C) và đối chứng CH₄, H₂S, HCl (0 LK H).',
        ]}
      />
    </div>
  );
}
