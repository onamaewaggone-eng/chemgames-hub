import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  AlertTriangle, Hexagon, MousePointer2, Plus, RotateCcw, Sparkles, Trash2,
} from '../Icons';
import { playSound, getBondOrder, countBondStats, findClosestAtomPair } from '../../utils/helpers';
import { useSvgZoomPan, SvgZoomControls } from '../shared/ZoomableSvg';
import {
  ORGANIC_ATOM_META,
  BOND_TOOLS,
  getOrganicValence,
  getBondSum,
  validateOrganicBondQuota,
  summarizeMoleculeStats,
  getCondensedAtomLabel,
  findNextZigZagPosition,
  createBenzeneRingTemplate,
  isCollinearSingleCarbon,
  autoLayoutMolecule,
} from './isomerUtils';

const CHEMDRAW_ELEMENTS = ['C', 'O', 'N', 'Cl', 'Br'];
const EXPANDED_ELEMENTS = [
  { el: 'H', sub: 'Hóa trị I' },
  { el: 'C', sub: 'Hóa trị IV' },
  { el: 'O', sub: 'Hóa trị II' },
  { el: 'Cl', sub: 'Hóa trị I' },
];

export default function IsomerFreeDraw({ gradeFilter, lockedGrade, soundEnabled }) {
  const resolveDefaultMode = useCallback(() => {
    const g = lockedGrade !== null && lockedGrade !== undefined
      ? Number(lockedGrade)
      : (gradeFilter && gradeFilter !== 'all' ? Number(gradeFilter) : 11);
    return g === 8 || g === 9 ? 'expanded' : 'chemdraw';
  }, [lockedGrade, gradeFilter]);

  const [drawMode, setDrawMode] = useState(resolveDefaultMode);
  const [chemDisplay, setChemDisplay] = useState('skeletal'); // 'skeletal' | 'condensed'
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  const [history, setHistory] = useState([]);

  // Trạng thái công cụ Grade 9 (Khai triển)
  const [expTool, setExpTool] = useState('select'); // 'select' | 'single' | 'double' | 'triple' | 'eraser'
  const [lockValence, setLockValence] = useState(true);
  const [pendingFrom, setPendingFrom] = useState(null);
  const [selected, setSelected] = useState(null);
  const [draggingNode, setDraggingNode] = useState(null);
  const [placePos, setPlacePos] = useState(null);
  const [dragToolPreview, setDragToolPreview] = useState(null);

  // Trạng thái công cụ Grade 11-12 (ChemDraw)
  const [chemTool, setChemTool] = useState('C'); // 'C' | 'O' | 'N' | 'Cl' | 'Br' | 'benzene' | 'eraser'
  const [chemDrag, setChemDrag] = useState(null); // { startNode, startX, startY, curX, curY, moved, targetNode }

  const [msg, setMsg] = useState(null);
  const svgRef = useRef(null);
  const wrapRef = useRef(null);
  const panDragRef = useRef(null);
  const [canvasBase, setCanvasBase] = useState({ w: 620, h: 435 });

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const syncSize = () => {
      const r = el.getBoundingClientRect();
      if (r.width > 60 && r.height > 60) {
        setCanvasBase({ w: Math.round(r.width), h: Math.round(r.height) });
      }
    };
    syncSize();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(syncSize);
      ro.observe(el);
      return () => ro.disconnect();
    }
  }, []);

  const zoomPan = useSvgZoomPan({
    baseWidth: canvasBase.w,
    baseHeight: canvasBase.h,
    svgRef,
    wheelTargetRef: wrapRef,
    cuonTrang: true,
    clampNodes: nodes,
  });

  // Cảm ứng: nếu chạm bắt đầu trên nguyên tử thì chặn cuộn trang khi kéo nguyên tử
  const touchOnAtomRef = useRef(false);
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return undefined;
    const onTouchStart = (e) => {
      touchOnAtomRef.current = Boolean(e.target?.closest?.('[data-atom-node="true"]'));
    };
    const onTouchMove = (e) => {
      if (touchOnAtomRef.current) {
        e.preventDefault();
      }
    };
    const onTouchEnd = () => {
      touchOnAtomRef.current = false;
    };
    el.addEventListener('touchstart', onTouchStart, { passive: true });
    el.addEventListener('touchmove', onTouchMove, { passive: false });
    el.addEventListener('touchend', onTouchEnd, { passive: true });
    el.addEventListener('touchcancel', onTouchEnd, { passive: true });
    return () => {
      el.removeEventListener('touchstart', onTouchStart);
      el.removeEventListener('touchmove', onTouchMove);
      el.removeEventListener('touchend', onTouchEnd);
      el.removeEventListener('touchcancel', onTouchEnd);
    };
  }, []);

  useEffect(() => {
    zoomPan.fitView();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drawMode]);

  useEffect(() => {
    setDrawMode(resolveDefaultMode());
  }, [resolveDefaultMode]);

  const isExpanded = drawMode === 'expanded';
  const isSkeletal = !isExpanded && chemDisplay === 'skeletal';
  const gradeLocked = lockedGrade !== null && lockedGrade !== undefined;

  const pushHistory = useCallback((n, e) => {
    setHistory((prev) => [...prev.slice(-24), { nodes: n, edges: e }]);
  }, []);

  const clearBoard = () => {
    if (nodes.length === 0 && edges.length === 0) return;
    pushHistory(nodes, edges);
    setNodes([]);
    setEdges([]);
    setPendingFrom(null);
    setSelected(null);
    setPlacePos(null);
    setChemDrag(null);
    setMsg(null);
    playSound('click', soundEnabled);
  };

  const handleUndo = () => {
    if (!history.length) return;
    const last = history[history.length - 1];
    setNodes(last.nodes);
    setEdges(last.edges);
    setHistory((prev) => prev.slice(0, -1));
    setSelected(null);
    setPendingFrom(null);
    setChemDrag(null);
    setMsg(null);
    playSound('click', soundEnabled);
  };

  const getBounds = () => ({
    w: Math.max(canvasBase.w, zoomPan.panX + zoomPan.viewW + 120),
    h: Math.max(canvasBase.h, zoomPan.panY + zoomPan.viewH + 120),
  });

  const getLocalCoords = (clientX, clientY) => zoomPan.toWorldPoint(clientX, clientY);

  const removeNodeAndEdges = useCallback((nodeId) => {
    pushHistory(nodes, edges);
    setNodes((p) => p.filter((n) => n.id !== nodeId));
    setEdges((p) => p.filter((e) => e.from !== nodeId && e.to !== nodeId));
    if (selected?.id === nodeId) setSelected(null);
    if (pendingFrom === nodeId) setPendingFrom(null);
    setMsg(null);
    playSound('click', soundEnabled);
  }, [nodes, edges, selected, pendingFrom, pushHistory, soundEnabled]);

  const removeEdgeById = useCallback((edgeId) => {
    pushHistory(nodes, edges);
    setEdges((p) => p.filter((e) => e.id !== edgeId));
    if (selected?.id === edgeId) setSelected(null);
    setMsg(null);
    playSound('click', soundEnabled);
  }, [nodes, edges, selected, pushHistory, soundEnabled]);

  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'Escape') {
        setPendingFrom(null);
        setSelected(null);
        setPlacePos(null);
        setChemDrag(null);
      }
      if ((e.key === 'Delete' || e.key === 'Backspace') && selected) {
        e.preventDefault();
        if (selected.kind === 'node') removeNodeAndEdges(selected.id);
        else removeEdgeById(selected.id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selected, removeNodeAndEdges, removeEdgeById]);

  const handleAutoLayout = () => {
    if (!nodes.length) return;
    pushHistory(nodes, edges);
    const arranged = autoLayoutMolecule(nodes, edges, { w: canvasBase.w, h: canvasBase.h });
    setNodes(arranged);
    zoomPan.fitView();
    setPendingFrom(null);
    setPlacePos(null);
    setChemDrag(null);
    setMsg(null);
    playSound('snap', soundEnabled);
  };

  // --- GRADE 9 EXPANDED ACTIONS ---
  const addExpandedAtom = (el, xOverride, yOverride) => {
    playSound('click', soundEnabled);
    const vcx = zoomPan.panX + zoomPan.viewW / 2;
    const vcy = zoomPan.panY + zoomPan.viewH / 2;
    const angle = (nodes.length * 1.15) % (Math.PI * 2);
    const r = nodes.length === 0 ? 0 : 72 + (nodes.length % 3) * 26;
    const rawX = xOverride ?? placePos?.x ?? (vcx + Math.cos(angle) * r);
    const rawY = yOverride ?? placePos?.y ?? (vcy + Math.sin(angle) * r);
    const nn = {
      id: `sb_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      el,
      x: Math.round(rawX),
      y: Math.round(rawY),
    };
    pushHistory(nodes, edges);
    setNodes((p) => [...p, nn]);
    setSelected({ kind: 'node', id: nn.id });
    setPlacePos(null);
    setMsg(null);
  };

  const upsertExpandedEdge = (fromId, toId, type) => {
    const ex = edges.find((ed) => (ed.from === fromId && ed.to === toId) || (ed.to === fromId && ed.from === toId));
    const otherEdges = edges.filter((ed) => ed.id !== ex?.id);
    const fromNode = nodes.find((n) => n.id === fromId);
    const toNode = nodes.find((n) => n.id === toId);
    if (lockValence) {
      const check = validateOrganicBondQuota(fromNode, toNode, type, otherEdges);
      if (!check.ok) {
        playSound('wrong', soundEnabled);
        setMsg({ ok: false, text: check.reason });
        return;
      }
    }
    pushHistory(nodes, edges);
    if (ex) {
      setEdges((p) => p.map((ed) => (ed.id === ex.id ? { ...ed, from: fromId, to: toId, type } : ed)));
      setSelected({ kind: 'edge', id: ex.id });
    } else {
      const ne = { id: `se_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, from: fromId, to: toId, type };
      setEdges((p) => [...p, ne]);
      setSelected({ kind: 'edge', id: ne.id });
    }
    setMsg(null);
    playSound('snap', soundEnabled);
  };

  // --- CHEMDRAW SANDBOX ACTIONS ---
  const placeChemElement = (el, x, y) => {
    const bounds = getBounds();
    pushHistory(nodes, edges);
    if (el === 'benzene') {
      const tpl = createBenzeneRingTemplate(x, y, null, nodes, edges, bounds);
      setNodes((p) => [...p, ...tpl.newNodes]);
      setEdges((p) => [...p, ...tpl.newEdges]);
    } else {
      const nn = {
        id: `sb_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        el,
        x: Math.round(x),
        y: Math.round(y),
      };
      setNodes((p) => [...p, nn]);
    }
    playSound('snap', soundEnabled);
    setMsg(null);
  };

  const autoGrowFromVertex = (originNode) => {
    const bounds = getBounds();
    pushHistory(nodes, edges);
    if (chemTool === 'benzene') {
      const tpl = createBenzeneRingTemplate(originNode.x, originNode.y, originNode, nodes, edges, bounds);
      setNodes((p) => [...p, ...tpl.newNodes]);
      setEdges((p) => [...p, ...tpl.newEdges]);
      playSound('snap', soundEnabled);
      setMsg(null);
      return;
    }

    const activeEl = CHEMDRAW_ELEMENTS.includes(chemTool) ? chemTool : 'C';
    const nextPos = findNextZigZagPosition(originNode, nodes, edges, bounds, 68);
    const uid = `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const newNode = {
      id: `sb_${uid}`,
      el: activeEl,
      x: nextPos.x,
      y: nextPos.y,
    };
    const newEdge = {
      id: `se_${uid}`,
      from: originNode.id,
      to: newNode.id,
      type: 'single',
    };
    setNodes((p) => [...p, newNode]);
    setEdges((p) => [...p, newEdge]);
    playSound('snap', soundEnabled);
    setMsg(null);
  };

  const connectVertices = (fromNode, toNode) => {
    if (!fromNode || !toNode || fromNode.id === toNode.id) return;
    const existing = edges.find(
      (e) => (e.from === fromNode.id && e.to === toNode.id) || (e.to === fromNode.id && e.from === toNode.id),
    );
    pushHistory(nodes, edges);
    if (existing) {
      const order = ['single', 'double', 'triple'];
      const nextType = order[(order.indexOf(existing.type) + 1) % order.length];
      setEdges((p) => p.map((e) => (e.id === existing.id ? { ...e, type: nextType } : e)));
    } else {
      setEdges((p) => [
        ...p,
        { id: `se_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, from: fromNode.id, to: toNode.id, type: 'single' },
      ]);
    }
    playSound('snap', soundEnabled);
    setMsg(null);
  };

  const cycleEdgeOrder = (edge) => {
    const order = ['single', 'double', 'triple'];
    const nextType = order[(order.indexOf(edge.type) + 1) % order.length];
    pushHistory(nodes, edges);
    setEdges((p) => p.map((e) => (e.id === edge.id ? { ...e, type: nextType } : e)));
    playSound('snap', soundEnabled);
    setMsg(null);
  };

  // --- UNIFIED SVG POINTER HANDLERS ---
  const handleCanvasPointerDown = (e) => {
    if (e.isPrimary === false) return;
    if (e.button === 2) return;
    const isImmediatePan = e.button === 1 || zoomPan.spacePressed;
    const allowBgPan = e.pointerType !== 'touch' || zoomPan.zoomPercent > 100;
    if (allowBgPan) {
      panDragRef.current = {
        startX: e.clientX,
        startY: e.clientY,
        lastX: e.clientX,
        lastY: e.clientY,
        moved: isImmediatePan,
      };
    } else {
      panDragRef.current = null;
    }
    if (isExpanded) {
      setSelected(null);
      setPendingFrom(null);
      if (!isImmediatePan) {
        const pt = getLocalCoords(e.clientX, e.clientY);
        setPlacePos({ x: Math.round(pt.x), y: Math.round(pt.y) });
      }
    }
  };

  const handleNodePointerDown = (e, node) => {
    if (e.isPrimary === false) return;
    if (e.button === 1 || zoomPan.spacePressed) {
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

    if (isExpanded) {
      setPlacePos(null);
      if (expTool === 'eraser') {
        removeNodeAndEdges(node.id);
        return;
      }
      if (['single', 'double', 'triple'].includes(expTool) && !e.shiftKey) {
        if (!pendingFrom) {
          setPendingFrom(node.id);
          setSelected({ kind: 'node', id: node.id });
          playSound('click', soundEnabled);
        } else if (pendingFrom === node.id) {
          setPendingFrom(null);
        } else {
          upsertExpandedEdge(pendingFrom, node.id, expTool);
          setPendingFrom(null);
        }
        return;
      }
      setSelected({ kind: 'node', id: node.id });
      const pt = getLocalCoords(e.clientX, e.clientY);
      setDraggingNode({
        id: node.id,
        offsetX: pt.x - node.x,
        offsetY: pt.y - node.y,
        origNodes: nodes,
        origEdges: edges,
        moved: false,
      });
      return;
    }

    // ChemDraw mode
    if (chemTool === 'eraser') {
      removeNodeAndEdges(node.id);
      return;
    }

    // Kéo chỉnh đỉnh mượt mà (công cụ Kéo đỉnh hoặc giữ Shift)
    if (chemTool === 'move' || e.shiftKey) {
      setSelected({ kind: 'node', id: node.id });
      const pt = getLocalCoords(e.clientX, e.clientY);
      setDraggingNode({
        id: node.id,
        offsetX: pt.x - node.x,
        offsetY: pt.y - node.y,
        origNodes: nodes,
        origEdges: edges,
        moved: false,
      });
      return;
    }

    const pt = getLocalCoords(e.clientX, e.clientY);
    setChemDrag({
      startNode: node,
      startX: pt.x,
      startY: pt.y,
      curX: node.x,
      curY: node.y,
      moved: false,
      targetNode: null,
    });
  };

  const handleEdgePointerDown = (e, edge) => {
    if (e.isPrimary === false) return;
    e.stopPropagation();
    if (e.button === 2) return;

    if (isExpanded) {
      setPlacePos(null);
      setPendingFrom(null);
      if (expTool === 'eraser') {
        removeEdgeById(edge.id);
      } else if (['single', 'double', 'triple'].includes(expTool)) {
        upsertExpandedEdge(edge.from, edge.to, expTool);
      } else {
        setSelected({ kind: 'edge', id: edge.id });
      }
      return;
    }

    // ChemDraw mode: Tẩy hoặc xoay vòng đơn → đôi → ba → đơn
    if (chemTool === 'eraser') {
      removeEdgeById(edge.id);
    } else {
      cycleEdgeOrder(edge);
    }
  };

  const handleCanvasPointerMove = (e) => {
    if (e.isPrimary === false) return;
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

    if (draggingNode && svgRef.current) {
      const pt = getLocalCoords(e.clientX, e.clientY);
      setNodes((p) =>
        p.map((n) =>
          n.id === draggingNode.id
            ? {
                ...n,
                x: Math.round(pt.x - draggingNode.offsetX),
                y: Math.round(pt.y - draggingNode.offsetY),
              }
            : n,
        ),
      );
      if (!draggingNode.moved) {
        setDraggingNode((d) => (d ? { ...d, moved: true } : null));
      }
      return;
    }

    if (isExpanded || !chemDrag) return;
    const pt = getLocalCoords(e.clientX, e.clientY);
    const distFromStart = Math.hypot(pt.x - chemDrag.startX, pt.y - chemDrag.startY);
    const moved = chemDrag.moved || distFromStart > 10;

    let nearest = null;
    let bestD = 34;
    nodes.forEach((n) => {
      if (n.id === chemDrag.startNode.id) return;
      const d = Math.hypot(n.x - pt.x, n.y - pt.y);
      if (d < bestD) {
        bestD = d;
        nearest = n;
      }
    });

    setChemDrag((prev) =>
      prev
        ? {
            ...prev,
            curX: nearest ? nearest.x : pt.x,
            curY: nearest ? nearest.y : pt.y,
            moved,
            targetNode: nearest,
          }
        : null,
    );
  };

  const handleCanvasPointerUp = (e) => {
    if (e && e.isPrimary === false) return;
    if (panDragRef.current) {
      const wasPan = panDragRef.current.moved;
      panDragRef.current = null;
      if (!wasPan && !isExpanded && chemTool !== 'eraser' && chemTool !== 'move' && e?.clientX !== undefined) {
        const pt = getLocalCoords(e.clientX, e.clientY);
        placeChemElement(chemTool, pt.x, pt.y);
      }
      return;
    }
    if (draggingNode) {
      if (draggingNode.moved) {
        pushHistory(draggingNode.origNodes, draggingNode.origEdges);
      }
      setDraggingNode(null);
      return;
    }
    if (isExpanded) return;

    if (!chemDrag) return;
    const snapshot = chemDrag;
    setChemDrag(null);

    if (snapshot.moved && snapshot.targetNode) {
      connectVertices(snapshot.startNode, snapshot.targetNode);
    } else if (!snapshot.moved) {
      autoGrowFromVertex(snapshot.startNode);
    }
  };

  const stats = summarizeMoleculeStats(nodes, edges, isExpanded);
  const bondStats = countBondStats(edges);
  const kFormatted = Number.isInteger(stats.k) ? stats.k : stats.k.toFixed(1);

  const renderEdge = (edge) => {
    const n1 = nodes.find((n) => n.id === edge.from);
    const n2 = nodes.find((n) => n.id === edge.to);
    if (!n1 || !n2) return null;

    const dx = n2.x - n1.x;
    const dy = n2.y - n1.y;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len;
    const uy = dy / len;
    const px = -uy;
    const py = ux;

    const label1 = getCondensedAtomLabel(n1, edges, { isExpanded, isSkeletal });
    const label2 = getCondensedAtomLabel(n2, edges, { isExpanded, isSkeletal });
    const r1 = label1 === '' ? 2 : isExpanded && n1.el === 'H' ? 16 : 20;
    const r2 = label2 === '' ? 2 : isExpanded && n2.el === 'H' ? 16 : 20;

    const x1 = n1.x + ux * r1;
    const y1 = n1.y + uy * r1;
    const x2 = n2.x - ux * r2;
    const y2 = n2.y - uy * r2;

    const blockedByMid = nodes.some((m) => {
      if (m.id === n1.id || m.id === n2.id) return false;
      const t = ((m.x - n1.x) * dx + (m.y - n1.y) * dy) / (len * len);
      if (t <= 0.14 || t >= 0.86) return false;
      return Math.hypot(m.x - (n1.x + t * dx), m.y - (n1.y + t * dy)) < 22;
    });

    const isSel = selected?.kind === 'edge' && selected.id === edge.id;
    const stroke = isSel ? '#E84A27' : '#1B263B';
    const order = getBondOrder(edge.type);
    const offsets = order === 1 ? [0] : order === 2 ? [-4.0, 4.0] : [-5.5, 0, 5.5];
    const strokeW = order === 1 ? 3 : order === 2 ? 2.5 : 2.1;
    const curveAmp = blockedByMid ? 72 : 0;
    const mx = (x1 + x2) / 2 + px * curveAmp;
    const my = (y1 + y2) / 2 + py * curveAmp;

    return (
      <g
        key={edge.id}
        onPointerDown={(e) => handleEdgePointerDown(e, edge)}
        onContextMenu={(e) => {
          e.preventDefault();
          e.stopPropagation();
          removeEdgeById(edge.id);
        }}
        className="cursor-pointer"
      >
        {blockedByMid ? (
          <path d={`M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`} fill="none" stroke={isSel ? '#FED7AA' : 'transparent'} strokeWidth={18} strokeLinecap="round" />
        ) : (
          <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={isSel ? '#FED7AA' : 'transparent'} strokeWidth={18} strokeLinecap="round" />
        )}
        {offsets.map((off, idx) =>
          blockedByMid ? (
            <path
              key={idx}
              d={`M ${x1 + px * off} ${y1 + py * off} Q ${mx + px * off} ${my + py * off} ${x2 + px * off} ${y2 + py * off}`}
              fill="none"
              stroke={stroke}
              strokeWidth={strokeW}
              strokeLinecap="round"
            />
          ) : (
            <line
              key={idx}
              x1={x1 + px * off}
              y1={y1 + py * off}
              x2={x2 + px * off}
              y2={y2 + py * off}
              stroke={stroke}
              strokeWidth={strokeW}
              strokeLinecap="round"
            />
          ),
        )}
      </g>
    );
  };

  return (
    <div className="space-y-3">
      {/* Thanh chế độ trên Sandbox */}
      <div className="bg-white rounded-2xl p-3.5 border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-extrabold uppercase tracking-wide text-[#1B263B] px-1">
            Vẽ tự do
          </span>
          {!gradeLocked ? (
            <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200">
              <button
                type="button"
                onClick={() => {
                  setDrawMode('expanded');
                  setChemDrag(null);
                  setPendingFrom(null);
                }}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                  isExpanded ? 'bg-[#1B263B] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Lớp 9 (Khai triển)
              </button>
              <button
                type="button"
                onClick={() => {
                  setDrawMode('chemdraw');
                  setPlacePos(null);
                  setPendingFrom(null);
                }}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                  !isExpanded ? 'bg-[#1B263B] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Lớp 11–12 (ChemDraw)
              </button>
            </div>
          ) : (
            <span className="px-2.5 py-1 rounded-full text-xs font-extrabold bg-amber-50 text-amber-800 border border-amber-200">
              {isExpanded ? 'Chế độ Lớp 9 (Khai triển)' : `Chế độ Lớp ${lockedGrade} (ChemDraw)`}
            </span>
          )}
        </div>

        {!isExpanded && (
          <div className="inline-flex rounded-xl bg-indigo-50 p-1 border border-indigo-200">
            <button
              type="button"
              onClick={() => setChemDisplay('skeletal')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                chemDisplay === 'skeletal' ? 'bg-indigo-600 text-white shadow-xs' : 'text-indigo-800 hover:bg-indigo-100'
              }`}
            >
              Khung phân tử (Zig-zag)
            </button>
            <button
              type="button"
              onClick={() => setChemDisplay('condensed')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                chemDisplay === 'condensed' ? 'bg-indigo-600 text-white shadow-xs' : 'text-indigo-800 hover:bg-indigo-100'
              }`}
            >
              Thu gọn (CH₃, CH₂...)
            </button>
          </div>
        )}
      </div>

      {/* Thanh công cụ & Bảng vẽ */}
      <div className="grid grid-cols-1 md:grid-cols-12 lg:grid-cols-12 gap-4">
        <div className="md:col-span-4 lg:col-span-3 bg-white rounded-2xl p-3.5 border border-slate-200 shadow-xs space-y-3 h-fit">
          {isExpanded ? (
            <>
              <div>
                <div className="text-[11px] font-extrabold uppercase text-slate-500 mb-1.5">Nguyên tử (Bấm / Kéo)</div>
                <div className="grid grid-cols-2 gap-1.5">
                  {EXPANDED_ELEMENTS.map(({ el, sub }) => {
                    const m = ORGANIC_ATOM_META[el];
                    return (
                      <button
                        key={el}
                        type="button"
                        draggable
                        onDragStart={(e) => {
                          e.dataTransfer.setData('text/plain', `atom:${el}`);
                          window.__chemDragType = `atom:${el}`;
                        }}
                        onDragEnd={() => {
                          setDragToolPreview(null);
                          window.__chemDragType = null;
                        }}
                        onClick={() => addExpandedAtom(el)}
                        className={`${m.bg} ${m.border} ${m.text} border-2 rounded-xl py-2 px-1.5 flex flex-col items-center cursor-grab`}
                      >
                        <span className="font-extrabold text-sm leading-none">{el}</span>
                        <span className="text-[10px] font-bold opacity-80 mt-0.5">{sub}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="text-[11px] font-extrabold uppercase text-slate-500 mb-1.5">Liên kết</div>
                <div className="grid grid-cols-3 gap-1.5">
                  {BOND_TOOLS.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.setData('text/plain', `bond:${t.id}`);
                        window.__chemDragType = `bond:${t.id}`;
                      }}
                      onDragEnd={() => {
                        setDragToolPreview(null);
                        window.__chemDragType = null;
                      }}
                      onClick={() => {
                        setExpTool(t.id);
                        setPendingFrom(null);
                      }}
                      className={`rounded-xl py-1.5 px-1 border-2 flex flex-col items-center cursor-pointer ${
                        expTool === t.id ? 'bg-[#1B263B] text-white border-[#1B263B]' : 'bg-white text-slate-700 border-slate-200'
                      }`}
                    >
                      <span className="text-base font-black leading-none">{t.sym}</span>
                      <span className="text-[10px] font-bold mt-0.5">{t.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setExpTool('select');
                    setPendingFrom(null);
                  }}
                  className={`rounded-xl py-2 px-2 border-2 flex flex-col items-center cursor-pointer ${
                    expTool === 'select' ? 'bg-[#E84A27] text-white border-[#E84A27]' : 'bg-white text-slate-700 border-slate-200'
                  }`}
                >
                  <MousePointer2 className="w-4 h-4" />
                  <span className="text-[10px] font-bold mt-0.5">Chọn / Kéo</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setExpTool('eraser');
                    setPendingFrom(null);
                  }}
                  className={`rounded-xl py-2 px-2 border-2 flex flex-col items-center cursor-pointer ${
                    expTool === 'eraser' ? 'bg-red-600 text-white border-red-600' : 'bg-white text-red-600 border-red-200'
                  }`}
                >
                  <Trash2 className="w-4 h-4" />
                  <span className="text-[10px] font-bold mt-0.5">Tẩy</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => setLockValence((v) => !v)}
                className={`w-full rounded-xl px-3 py-2 text-xs font-bold border transition cursor-pointer ${
                  lockValence ? 'bg-teal-50 border-teal-300 text-teal-800' : 'bg-slate-50 border-slate-200 text-slate-500'
                }`}
              >
                {lockValence ? '✓ Khóa hóa trị: BẬT' : 'Khóa hóa trị: TẮT'}
              </button>
            </>
          ) : (
            <>
              <div>
                <div className="text-[11px] font-extrabold uppercase text-slate-500 mb-1.5">Công cụ nguyên tử &amp; vòng</div>
                <div className="grid grid-cols-2 gap-1.5">
                  {CHEMDRAW_ELEMENTS.map((el) => {
                    const active = chemTool === el;
                    return (
                      <button
                        key={el}
                        type="button"
                        onClick={() => setChemTool(el)}
                        className={`rounded-xl py-2 px-2 border-2 flex items-center justify-center gap-1 text-xs font-extrabold cursor-pointer transition ${
                          active
                            ? 'bg-[#1B263B] text-white border-[#1B263B]'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <Plus className="w-3.5 h-3.5" /> {el}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => setChemTool('benzene')}
                    className={`rounded-xl py-2 px-2 border-2 flex items-center justify-center gap-1 text-xs font-extrabold cursor-pointer transition col-span-2 ${
                      chemTool === 'benzene'
                        ? 'bg-[#E84A27] text-white border-[#E84A27]'
                        : 'bg-orange-50 text-[#E84A27] border-orange-200 hover:bg-orange-100'
                    }`}
                  >
                    <Hexagon className="w-3.5 h-3.5" /> + Vòng benzen
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => setChemTool(chemTool === 'move' ? 'C' : 'move')}
                  className={`rounded-xl py-2 px-2 border-2 flex items-center justify-center gap-1 text-xs font-extrabold cursor-pointer transition ${
                    chemTool === 'move' ? 'bg-[#E84A27] text-white border-[#E84A27]' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <MousePointer2 className="w-3.5 h-3.5" /> Kéo đỉnh
                </button>
                <button
                  type="button"
                  onClick={() => setChemTool(chemTool === 'eraser' ? 'C' : 'eraser')}
                  className={`rounded-xl py-2 px-2 border-2 flex items-center justify-center gap-1 text-xs font-extrabold cursor-pointer transition ${
                    chemTool === 'eraser' ? 'bg-red-600 text-white border-red-600' : 'bg-white text-red-600 border-red-200 hover:bg-red-50'
                  }`}
                >
                  <Trash2 className="w-3.5 h-3.5" /> Tẩy
                </button>
              </div>
            </>
          )}

          <div className="pt-2 border-t border-slate-100 space-y-1.5">
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={handleUndo}
                disabled={!history.length}
                className="flex-1 bg-white disabled:opacity-40 text-slate-700 font-semibold px-2.5 py-2 rounded-xl border border-slate-200 text-xs cursor-pointer flex items-center justify-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Hoàn tác
              </button>
              <button
                type="button"
                data-testid="sandbox-autolayout-btn"
                onClick={handleAutoLayout}
                disabled={!nodes.length}
                className="flex-1 bg-indigo-50 hover:bg-indigo-100 disabled:opacity-40 text-indigo-700 font-bold px-2.5 py-2 rounded-xl border border-indigo-200 text-xs cursor-pointer flex items-center justify-center gap-1"
              >
                <Sparkles className="w-3.5 h-3.5" /> Làm đẹp hình
              </button>
            </div>
            <button
              type="button"
              onClick={clearBoard}
              className="w-full bg-white text-red-600 font-semibold px-2.5 py-2 rounded-xl border border-slate-200 text-xs cursor-pointer"
            >
              Xóa bảng
            </button>
          </div>
        </div>

        {/* Khu vực bảng vẽ */}
        <div className="md:col-span-8 lg:col-span-9 space-y-2.5">
          <div className="bg-white rounded-2xl px-3.5 py-2.5 border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-1 rounded-full text-xs font-extrabold bg-slate-100 text-[#1B263B] border border-slate-200">
                σ = {bondStats.sigma} · π = {bondStats.pi}
              </span>
              {pendingFrom && isExpanded && (
                <span className="text-xs font-bold text-[#E84A27]">
                  Đang nối từ 1 nguyên tử – bấm nguyên tử thứ 2.
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 ml-auto" data-testid="sandbox-live-stats">
              <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-indigo-50 text-indigo-800 border border-indigo-200">
                Đang vẽ: <span className="text-[#1B263B]">{stats.formula}</span>
              </span>
              <span className="px-2.5 py-1 rounded-full text-xs font-extrabold bg-teal-50 text-teal-800 border border-teal-200">
                k = {kFormatted}
              </span>
              {stats.hasOverValence && (
                <span className="px-2.5 py-1 rounded-full text-xs font-extrabold bg-red-600 text-white flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Vượt hóa trị ({stats.overValenceNodes.map((n) => n.el).join(', ')})!
                </span>
              )}
            </div>
          </div>

          <div
            ref={wrapRef}
            onDragOver={(e) => {
              if (!isExpanded || !svgRef.current) return;
              e.preventDefault();
              const dt = window.__chemDragType || '';
              if (dt.startsWith('bond:')) {
                const pt = getLocalCoords(e.clientX, e.clientY);
                setDragToolPreview({ type: dt.slice(5), pair: findClosestAtomPair(pt.x, pt.y, nodes) });
              } else setDragToolPreview(null);
            }}
            onDragLeave={() => setDragToolPreview(null)}
            onDrop={(e) => {
              if (!isExpanded || !svgRef.current) return;
              e.preventDefault();
              setDragToolPreview(null);
              const payload = e.dataTransfer.getData('text/plain');
              if (!payload) return;
              const pt = getLocalCoords(e.clientX, e.clientY);
              if (payload.startsWith('atom:')) addExpandedAtom(payload.slice(5), pt.x, pt.y);
              else if (payload.startsWith('bond:')) {
                const pair = findClosestAtomPair(pt.x, pt.y, nodes);
                if (pair) upsertExpandedEdge(pair.a.id, pair.b.id, payload.slice(5));
              }
              window.__chemDragType = null;
            }}
            onPointerMove={handleCanvasPointerMove}
            onPointerUp={handleCanvasPointerUp}
            onPointerCancel={() => {
              panDragRef.current = null;
              setDraggingNode(null);
              setChemDrag(null);
              touchOnAtomRef.current = false;
            }}
            onPointerLeave={() => {
              panDragRef.current = null;
              handleCanvasPointerUp();
            }}
            style={{
              backgroundImage: 'radial-gradient(#cbd5e1 1.2px, transparent 1.2px)',
              backgroundSize: '20px 20px',
              height: 'clamp(300px, calc(100dvh - 190px), 420px)',
              touchAction: zoomPan.zoomPercent > 100 ? 'none' : 'pan-y',
            }}
            className="w-full bg-white rounded-2xl border-2 border-dashed border-slate-300 relative select-none overflow-hidden"
          >
            <div className="absolute bottom-2.5 right-2.5 z-10">
              <SvgZoomControls
                testId="sandbox-zoom-controls"
                hideWheelHint
                zoomPercent={zoomPan.zoomPercent}
                onZoomOut={zoomPan.zoomOut}
                onReset100={zoomPan.reset100}
                onZoomIn={zoomPan.zoomIn}
                onFitView={() => zoomPan.fitView(nodes)}
              />
            </div>

            <svg
              ref={svgRef}
              viewBox={zoomPan.viewBox}
              data-testid="sandbox-canvas"
              onPointerDown={handleCanvasPointerDown}
              className="w-full h-full cursor-crosshair"
            >
              {dragToolPreview?.pair && (
                <line
                  x1={dragToolPreview.pair.a.x}
                  y1={dragToolPreview.pair.a.y}
                  x2={dragToolPreview.pair.b.x}
                  y2={dragToolPreview.pair.b.y}
                  stroke="#E84A27"
                  strokeWidth={6}
                  strokeDasharray="6 4"
                  opacity={0.75}
                />
              )}

              {isExpanded && placePos && (
                <g className="pointer-events-none">
                  <circle cx={placePos.x} cy={placePos.y} r={18} fill="#FFF7ED" fillOpacity={0.75} stroke="#E84A27" strokeWidth={1.8} strokeDasharray="4 3" />
                  <line x1={placePos.x - 6} y1={placePos.y} x2={placePos.x + 6} y2={placePos.y} stroke="#E84A27" strokeWidth={1.8} />
                  <line x1={placePos.x} y1={placePos.y - 6} x2={placePos.x} y2={placePos.y + 6} stroke="#E84A27" strokeWidth={1.8} />
                </g>
              )}

              {!isExpanded && chemDrag?.moved && (
                <g className="pointer-events-none">
                  <line
                    x1={chemDrag.startNode.x}
                    y1={chemDrag.startNode.y}
                    x2={chemDrag.curX}
                    y2={chemDrag.curY}
                    stroke="#E84A27"
                    strokeWidth={3}
                    strokeDasharray="6 4"
                  />
                  {chemDrag.targetNode && (
                    <circle
                      cx={chemDrag.targetNode.x}
                      cy={chemDrag.targetNode.y}
                      r={18}
                      fill="none"
                      stroke="#E84A27"
                      strokeWidth={2.5}
                    />
                  )}
                </g>
              )}

              {edges.map(renderEdge)}

              {nodes.map((n) => {
                const meta = ORGANIC_ATOM_META[n.el] || ORGANIC_ATOM_META.C;
                const label = getCondensedAtomLabel(n, edges, { isExpanded, isSkeletal });
                const used = getBondSum(n.id, edges);
                const maxV = getOrganicValence(n.el);
                const remVal = maxV - used;
                const isOver = remVal < 0;
                const isSel = selected?.kind === 'node' && selected.id === n.id;
                const isPending = pendingFrom === n.id;

                if (label === '' && isSkeletal) {
                  const collinear = isCollinearSingleCarbon(n, nodes, edges);
                  return (
                    <g
                      key={n.id}
                      data-atom-node="true"
                      data-testid="skeletal-c-vertex"
                      data-collinear={collinear ? 'true' : 'false'}
                      onPointerDown={(e) => handleNodePointerDown(e, n)}
                      onContextMenu={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        removeNodeAndEdges(n.id);
                      }}
                      className={chemTool === 'move' ? 'cursor-grab' : 'cursor-pointer'}
                    >
                      {collinear && <title>Đỉnh carbon (hai liên kết đơn gần thẳng hàng)</title>}
                      <circle cx={n.x} cy={n.y} r={14} fill="transparent" />
                      <circle
                        cx={n.x}
                        cy={n.y}
                        r={isOver ? 7 : isSel ? 5.8 : collinear ? 4.8 : 1.8}
                        fill={isOver ? '#DC2626' : isSel ? '#E84A27' : '#1B263B'}
                        stroke={isOver ? '#FEE2E2' : collinear ? '#FFFFFF' : 'none'}
                        strokeWidth={isOver ? 3 : collinear ? 1.6 : 0}
                      />
                    </g>
                  );
                }

                const radius = isExpanded && n.el === 'H' ? 16 : 21;
                let badgeFill = '#94A3B8';
                let badgeText = '✓';
                if (remVal < 0) {
                  badgeFill = '#DC2626';
                  badgeText = '!';
                } else if (remVal > 0) {
                  badgeFill = '#0D9488';
                  badgeText = String(remVal);
                }

                return (
                  <g
                    key={n.id}
                    data-atom-node="true"
                    onPointerDown={(e) => handleNodePointerDown(e, n)}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      removeNodeAndEdges(n.id);
                    }}
                    className={isExpanded && expTool === 'select' ? 'cursor-grab' : 'cursor-pointer'}
                  >
                    <circle
                      cx={n.x}
                      cy={n.y}
                      r={radius}
                      fill={isOver ? '#FEE2E2' : meta.fill}
                      stroke={isOver ? '#DC2626' : isPending ? '#F59E0B' : isSel ? '#E84A27' : meta.hex}
                      strokeWidth={isOver || isPending || isSel ? 3.2 : 2}
                    />
                    <text
                      x={n.x}
                      y={n.y + 4.8}
                      textAnchor="middle"
                      fontSize={label.length >= 3 ? '11' : isExpanded && n.el === 'H' ? '13' : '14'}
                      fontWeight="800"
                      fill={isOver ? '#DC2626' : meta.hex}
                    >
                      {label}
                    </text>

                    {isExpanded && (
                      <g transform={`translate(${n.x + radius - 2}, ${n.y + radius - 2})`}>
                        <rect x={-9} y={-7} width={18} height={14} rx={7} fill={badgeFill} stroke="#FFFFFF" strokeWidth={1.3} />
                        <text y={2.8} textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#FFFFFF">{badgeText}</text>
                      </g>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>

          <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-medium">
            {isExpanded
              ? 'Cách vẽ Lớp 9: Bấm khoảng trống chọn điểm đặt rồi bấm C/H/O/Cl; chọn Đơn (—), Đôi (=), Ba (≡) và bấm 2 nguyên tử để nối; bấm "Làm đẹp hình" để tự căn đều.'
              : 'Mẹo ChemDraw: Chạm trống = đặt đỉnh/vòng benzen · Chạm đỉnh = mọc zig-zag 120° · Kéo A → B = nối vòng · Chọn "Kéo đỉnh" (hoặc giữ Shift + kéo) để nắn đỉnh · Bấm "Làm đẹp hình" để căn chuẩn 120°/180° (đỉnh C nối đơn thẳng >160° tự hiện chấm tròn).'}
          </p>

          {msg && (
            <div className={`p-3 rounded-2xl border text-xs sm:text-sm font-semibold flex items-start gap-2 ${msg.ok ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-red-50 border-red-200 text-red-800'}`}>
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{msg.text}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
