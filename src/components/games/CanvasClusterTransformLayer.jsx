import React, { useState, useRef, useCallback, useEffect, useMemo } from 'react';
import { Copy, RotateCcw, ArrowLeftRight, Trash2 } from '../Icons';
import {
  getClusterBoundingBox,
  getNodesInMarquee,
  rotateNodesAroundCenter,
  flipNodesAcrossAxis,
  extractClusterSnapshot,
  instantiateClusterSnapshot,
  findConnectedMoleculeIds,
} from '../../data/hydrogenBondData';
import { playSound } from '../../utils/helpers';

/**
 * Hook quản lý trọn bộ thao tác Cụm phân tử trên Canvas SVG:
 * - Khoanh vùng chọn (Marquee Selection) & chọn nhanh cả phân tử
 * - Di chuyển cả cụm phân tử (Cluster Move)
 * - Nhân bản nhanh (Copy Ctrl+C, Paste Ctrl+V, nút Nhân bản liên tiếp ×2, ×3...)
 * - Xoay tự do 0°–360° bằng tay cầm trên Bounding Box + Xoay nhanh 45° / 90°
 * - Lật ngang (Flip Horizontal) & Lật dọc (Flip Vertical) giữ nguyên chiều chữ ký hiệu nguyên tố
 */
export function useCanvasClusterTools({
  active = true,
  nodes,
  edges,
  setNodes,
  setEdges,
  pushHistory,
  zoomPan,
  soundEnabled,
  singleSelectedNodeId = null,
  onClearSingleSelect,
  onFeedback,
}) {
  const [selectedGroupIds, setSelectedGroupIds] = useState([]);
  const [marqueeRect, setMarqueeRect] = useState(null);
  const [liveRotateDeg, setLiveRotateDeg] = useState(null);
  const [hasClipboard, setHasClipboard] = useState(false);

  const clipboardRef = useRef(null);
  const pasteStepRef = useRef(0);
  const interactionRef = useRef(null); // { mode: 'marquee' | 'move_group' | 'rotate_group', ... }

  const selectedIdSet = useMemo(() => new Set(selectedGroupIds), [selectedGroupIds]);

  const selectedNodes = useMemo(
    () => (nodes || []).filter((n) => selectedIdSet.has(n.id)),
    [nodes, selectedIdSet],
  );

  const boundingBox = useMemo(
    () => (selectedNodes.length > 0 ? getClusterBoundingBox(selectedNodes, 28) : null),
    [selectedNodes],
  );

  // Loại bỏ ID đã bị xóa khỏi selectedGroupIds nếu nodes thay đổi
  useEffect(() => {
    if (selectedGroupIds.length === 0) return;
    const validIds = new Set((nodes || []).map((n) => n.id));
    const filtered = selectedGroupIds.filter((id) => validIds.has(id));
    if (filtered.length !== selectedGroupIds.length) {
      setSelectedGroupIds(filtered);
    }
  }, [nodes, selectedGroupIds]);

  const clearGroupSelection = useCallback(() => {
    interactionRef.current = null;
    setSelectedGroupIds([]);
    setMarqueeRect(null);
    setLiveRotateDeg(null);
  }, []);

  // Xác định tập nguyên tử mục tiêu cho Copy / Nhân bản (ưu tiên vùng chọn Marquee; nếu chỉ đang chọn 1 nguyên tử thì lấy cả phân tử chứa nó)
  const resolveTargetIds = useCallback(() => {
    if (selectedGroupIds.length > 0) return new Set(selectedGroupIds);
    if (singleSelectedNodeId) {
      const molSet = findConnectedMoleculeIds(singleSelectedNodeId, edges);
      if (molSet.size > 0) return molSet;
    }
    return new Set();
  }, [selectedGroupIds, singleSelectedNodeId, edges]);

  const selectWholeMoleculeOf = useCallback(
    (nodeId) => {
      const molSet = findConnectedMoleculeIds(nodeId, edges);
      if (molSet.size > 0) {
        onClearSingleSelect?.();
        setSelectedGroupIds(Array.from(molSet));
        playSound('click', soundEnabled);
      }
    },
    [edges, onClearSingleSelect, soundEnabled],
  );

  const selectAllNodes = useCallback(() => {
    if (!nodes || nodes.length === 0) return;
    onClearSingleSelect?.();
    setSelectedGroupIds(nodes.map((n) => n.id));
    playSound('click', soundEnabled);
  }, [nodes, onClearSingleSelect, soundEnabled]);

  const copySelection = useCallback(() => {
    const targetSet = resolveTargetIds();
    if (targetSet.size === 0) {
      onFeedback?.({
        ok: false,
        msg: 'Hãy dùng công cụ "Khoanh vùng" kéo chọn cụm phân tử (hoặc bấm vào 1 nguyên tử) trước khi Sao chép!',
      });
      return false;
    }
    const snap = extractClusterSnapshot(nodes, edges, targetSet);
    clipboardRef.current = snap;
    pasteStepRef.current = 0;
    setHasClipboard(true);
    if (selectedGroupIds.length === 0) {
      setSelectedGroupIds(Array.from(targetSet));
    }
    playSound('click', soundEnabled);
    onFeedback?.({
      ok: true,
      msg: `Đã sao chép cụm ${snap.nodes.length} nguyên tử vào bộ nhớ tạm (bấm Ctrl+V hoặc nút "Dán / Nhân bản" để đặt bản sao).`,
    });
    return true;
  }, [resolveTargetIds, nodes, edges, selectedGroupIds.length, soundEnabled, onFeedback]);

  const pasteSelection = useCallback(() => {
    if (!clipboardRef.current || clipboardRef.current.nodes.length === 0) {
      return false;
    }
    pasteStepRef.current += 1;
    const step = pasteStepRef.current;
    // Dịch vị trí thông minh theo bậc thang gọn trong khung vẽ để nhân đôi, nhân ba dễ nhìn
    const dx = 92 * ((step - 1) % 3 + 1) * (step % 2 === 0 ? -0.65 : 1);
    const dy = 38 * ((step - 1) % 3 + 1);

    pushHistory(nodes, edges);
    const { addedNodes, addedEdges, newSelectedIds } = instantiateClusterSnapshot(
      clipboardRef.current,
      { dx: Math.round(dx), dy: Math.round(dy) },
    );
    setNodes((prev) => [...prev, ...addedNodes]);
    setEdges((prev) => [...prev, ...addedEdges]);
    onClearSingleSelect?.();
    setSelectedGroupIds(newSelectedIds);
    playSound('snap', soundEnabled);
    return true;
  }, [nodes, edges, pushHistory, setNodes, setEdges, onClearSingleSelect, soundEnabled]);

  const duplicateSelection = useCallback(() => {
    let targetSet = resolveTargetIds();
    // Nếu chưa chọn gì mà trên bảng chỉ có 1 cụm phân tử duy nhất -> tự chọn cụm đó để nhân bản ngay!
    if (targetSet.size === 0 && nodes.length > 0) {
      const firstMol = findConnectedMoleculeIds(nodes[0].id, edges);
      if (firstMol.size === nodes.length) {
        targetSet = firstMol;
      }
    }
    if (targetSet.size === 0) {
      onFeedback?.({
        ok: false,
        msg: 'Hãy khoanh vùng chọn cụm phân tử (hoặc bấm chọn 1 nguyên tử trong phân tử) trước khi Nhân bản!',
      });
      return false;
    }
    const snap = extractClusterSnapshot(nodes, edges, targetSet);
    clipboardRef.current = snap;
    pasteStepRef.current = 1;
    setHasClipboard(true);

    pushHistory(nodes, edges);
    const { addedNodes, addedEdges, newSelectedIds } = instantiateClusterSnapshot(snap, {
      dx: 108,
      dy: 36,
    });
    setNodes((prev) => [...prev, ...addedNodes]);
    setEdges((prev) => [...prev, ...addedEdges]);
    onClearSingleSelect?.();
    setSelectedGroupIds(newSelectedIds);
    playSound('snap', soundEnabled);
    return true;
  }, [resolveTargetIds, nodes, edges, pushHistory, setNodes, setEdges, onClearSingleSelect, soundEnabled, onFeedback]);

  const rotateByDegrees = useCallback(
    (deg) => {
      const targetSet = resolveTargetIds();
      if (targetSet.size < 2) {
        onFeedback?.({
          ok: false,
          msg: 'Hãy khoanh vùng chọn ít nhất 2 nguyên tử của phân tử để thực hiện Xoay!',
        });
        return;
      }
      if (selectedGroupIds.length === 0) {
        setSelectedGroupIds(Array.from(targetSet));
      }
      pushHistory(nodes, edges);
      setNodes((prev) => rotateNodesAroundCenter(prev, targetSet, deg));
      playSound('click', soundEnabled);
    },
    [resolveTargetIds, selectedGroupIds.length, pushHistory, nodes, edges, setNodes, soundEnabled, onFeedback],
  );

  const flipSelection = useCallback(
    (axis) => {
      const targetSet = resolveTargetIds();
      if (targetSet.size < 2) {
        onFeedback?.({
          ok: false,
          msg: 'Hãy khoanh vùng chọn ít nhất 2 nguyên tử của phân tử để Lật hình!',
        });
        return;
      }
      if (selectedGroupIds.length === 0) {
        setSelectedGroupIds(Array.from(targetSet));
      }
      pushHistory(nodes, edges);
      setNodes((prev) => flipNodesAcrossAxis(prev, targetSet, axis));
      playSound('click', soundEnabled);
    },
    [resolveTargetIds, selectedGroupIds.length, pushHistory, nodes, edges, setNodes, soundEnabled, onFeedback],
  );

  const deleteGroupSelection = useCallback(() => {
    if (selectedGroupIds.length === 0) return false;
    const delSet = new Set(selectedGroupIds);
    pushHistory(nodes, edges);
    setNodes((prev) => prev.filter((n) => !delSet.has(n.id)));
    setEdges((prev) => prev.filter((e) => !delSet.has(e.from) && !delSet.has(e.to)));
    setSelectedGroupIds([]);
    playSound('click', soundEnabled);
    return true;
  }, [selectedGroupIds, pushHistory, nodes, edges, setNodes, setEdges, soundEnabled]);

  // Phím tắt Ctrl+C / Ctrl+V / Delete / Escape khi tab đang hoạt động
  useEffect(() => {
    if (!active) return undefined;
    const onKeyDown = (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      const isMod = e.ctrlKey || e.metaKey;
      if (isMod && (e.key === 'c' || e.key === 'C')) {
        if (selectedGroupIds.length > 0 || singleSelectedNodeId) {
          e.preventDefault();
          copySelection();
        }
        return;
      }
      if (isMod && (e.key === 'v' || e.key === 'V')) {
        if (clipboardRef.current) {
          e.preventDefault();
          pasteSelection();
        }
        return;
      }
      if (isMod && (e.key === 'd' || e.key === 'D')) {
        if (selectedGroupIds.length > 0 || singleSelectedNodeId) {
          e.preventDefault();
          duplicateSelection();
        }
        return;
      }
      if (e.key === 'Escape' && selectedGroupIds.length > 0) {
        setSelectedGroupIds([]);
        setMarqueeRect(null);
        return;
      }
      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedGroupIds.length > 0) {
        e.preventDefault();
        deleteGroupSelection();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    active,
    selectedGroupIds.length,
    singleSelectedNodeId,
    copySelection,
    pasteSelection,
    duplicateSelection,
    deleteGroupSelection,
  ]);

  // Bắt đầu kéo chọn vùng chữ nhật Marquee
  const startMarquee = useCallback(
    (clientX, clientY) => {
      const pt = zoomPan.toWorldPoint(clientX, clientY);
      onClearSingleSelect?.();
      interactionRef.current = {
        mode: 'marquee',
        startX: pt.x,
        startY: pt.y,
        lastX: pt.x,
        lastY: pt.y,
      };
      setMarqueeRect({ x1: pt.x, y1: pt.y, x2: pt.x, y2: pt.y });
    },
    [zoomPan, onClearSingleSelect],
  );

  // Bắt đầu di chuyển cả cụm phân tử đang chọn
  const startMoveGroup = useCallback(
    (clientX, clientY, customIds = null) => {
      const ids = customIds || selectedGroupIds;
      if (!ids || ids.length === 0) return;
      const idSet = new Set(ids);
      const pt = zoomPan.toWorldPoint(clientX, clientY);
      pushHistory(nodes, edges);
      interactionRef.current = {
        mode: 'move_group',
        startWorldX: pt.x,
        startWorldY: pt.y,
        idSet,
        startPositions: new Map(
          nodes.filter((n) => idSet.has(n.id)).map((n) => [n.id, { x: n.x, y: n.y }]),
        ),
      };
    },
    [selectedGroupIds, zoomPan, pushHistory, nodes, edges],
  );

  // Bắt đầu xoay tự do 0°–360° từ tay cầm trên Bounding Box
  const startRotateGroup = useCallback(
    (e) => {
      e.stopPropagation();
      if (!boundingBox || selectedGroupIds.length === 0) return;
      const pt = zoomPan.toWorldPoint(e.clientX, e.clientY);
      const { cx, cy } = boundingBox;
      const startRad = Math.atan2(pt.y - cy, pt.x - cx);
      const idSet = new Set(selectedGroupIds);
      pushHistory(nodes, edges);
      interactionRef.current = {
        mode: 'rotate_group',
        cx,
        cy,
        startRad,
        idSet,
        snapshotNodes: nodes.map((n) => ({ ...n })),
      };
      setLiveRotateDeg(0);
    },
    [boundingBox, selectedGroupIds, zoomPan, pushHistory, nodes, edges],
  );

  // Xử lý di chuột chung cho Marquee / Move Group / Free Rotate
  const handleClusterPointerMove = useCallback(
    (e) => {
      const inter = interactionRef.current;
      if (!inter) return false;
      const pt = zoomPan.toWorldPoint(e.clientX, e.clientY);

      if (inter.mode === 'marquee') {
        inter.lastX = pt.x;
        inter.lastY = pt.y;
        setMarqueeRect({
          x1: inter.startX,
          y1: inter.startY,
          x2: pt.x,
          y2: pt.y,
        });
        return true;
      }

      if (inter.mode === 'move_group') {
        const dx = pt.x - inter.startWorldX;
        const dy = pt.y - inter.startWorldY;
        setNodes((prev) =>
          prev.map((n) => {
            const orig = inter.startPositions.get(n.id);
            if (!orig) return n;
            return {
              ...n,
              x: Math.round((orig.x + dx) * 10) / 10,
              y: Math.round((orig.y + dy) * 10) / 10,
            };
          }),
        );
        return true;
      }

      if (inter.mode === 'rotate_group') {
        const curRad = Math.atan2(pt.y - inter.cy, pt.x - inter.cx);
        let deltaDeg = ((curRad - inter.startRad) * 180) / Math.PI;
        // Quy đổi góc hiển thị về khoảng [0°, 360°)
        const normalizedDeg = ((Math.round(deltaDeg) % 360) + 360) % 360;
        setLiveRotateDeg(normalizedDeg);
        setNodes(
          rotateNodesAroundCenter(inter.snapshotNodes, inter.idSet, deltaDeg, {
            cx: inter.cx,
            cy: inter.cy,
          }),
        );
        return true;
      }

      return false;
    },
    [zoomPan, setNodes],
  );

  const handleClusterPointerUp = useCallback(() => {
    const inter = interactionRef.current;
    if (!inter) return false;
    interactionRef.current = null;

    if (inter.mode === 'marquee') {
      const finalRect = {
        x1: inter.startX,
        y1: inter.startY,
        x2: inter.lastX,
        y2: inter.lastY,
      };
      setMarqueeRect(null);
      const span = Math.hypot(finalRect.x2 - finalRect.x1, finalRect.y2 - finalRect.y1);
      if (span > 8) {
        const picked = getNodesInMarquee(nodes, finalRect);
        setSelectedGroupIds(picked);
        if (picked.length > 0) playSound('click', soundEnabled);
      } else {
        setSelectedGroupIds([]);
      }
      return true;
    }

    if (inter.mode === 'rotate_group') {
      setLiveRotateDeg(null);
      playSound('snap', soundEnabled);
      return true;
    }

    if (inter.mode === 'move_group') {
      return true;
    }

    return false;
  }, [nodes, soundEnabled]);

  return {
    selectedGroupIds,
    setSelectedGroupIds,
    selectedIdSet,
    boundingBox,
    marqueeRect,
    liveRotateDeg,
    hasClipboard,
    isInteracting: Boolean(interactionRef.current),
    clearGroupSelection,
    selectWholeMoleculeOf,
    selectAllNodes,
    copySelection,
    pasteSelection,
    duplicateSelection,
    rotateByDegrees,
    flipSelection,
    deleteGroupSelection,
    startMarquee,
    startMoveGroup,
    startRotateGroup,
    handleClusterPointerMove,
    handleClusterPointerUp,
  };
}

/**
 * Lớp SVG hiển thị khung bao Bounding Box, tay cầm xoay tự do (0°–360°) và vùng kéo Marquee.
 */
export function CanvasClusterSvgOverlay({
  cluster,
  onStartMoveBox,
}) {
  const { boundingBox: box, marqueeRect, liveRotateDeg, startRotateGroup, selectedGroupIds } = cluster;

  return (
    <g data-testid="canvas-cluster-overlay">
      {box && selectedGroupIds.length > 0 && (
        <g data-testid="cluster-bounding-box">
          {/* Nền trong suốt cho phép kéo di chuyển cả cụm phân tử */}
          <rect
            x={box.minX}
            y={box.minY}
            width={box.width}
            height={box.height}
            rx={14}
            fill="#0EA5E9"
            fillOpacity={0.05}
            stroke="#0284C7"
            strokeWidth={1.8}
            strokeDasharray="6 4"
            className="cursor-move"
            onPointerDown={(e) => {
              if (e.button !== 0) return;
              e.stopPropagation();
              onStartMoveBox?.(e);
            }}
          />

          {/* 4 chốt góc khung bao Bounding Box */}
          {[
            [box.minX, box.minY],
            [box.maxX, box.minY],
            [box.minX, box.maxY],
            [box.maxX, box.maxY],
          ].map(([hx, hy], idx) => (
            <rect
              key={idx}
              x={hx - 4.5}
              y={hy - 4.5}
              width={9}
              height={9}
              rx={2}
              fill="#FFFFFF"
              stroke="#0284C7"
              strokeWidth={2}
              className="pointer-events-none"
            />
          ))}

          {/* Tay cầm xoay tự do 0°–360° (chỉ hiện khi cụm có từ 2 nguyên tử trở lên) */}
          {selectedGroupIds.length >= 2 && (
            <g>
              <line
                x1={box.cx}
                y1={box.minY}
                x2={box.cx}
                y2={box.minY - 26}
                stroke="#0284C7"
                strokeWidth={1.8}
                strokeDasharray="3 2"
              />
              <g
                data-testid="cluster-rotate-handle"
                transform={`translate(${box.cx}, ${box.minY - 30})`}
                onPointerDown={startRotateGroup}
                className="cursor-grab"
              >
                <circle r={11} fill="#F59E0B" stroke="#FFFFFF" strokeWidth={2} />
                <text
                  y={4}
                  textAnchor="middle"
                  fontSize="12"
                  fontWeight="900"
                  fill="#1B263B"
                  className="pointer-events-none"
                >
                  ↻
                </text>
              </g>
              {liveRotateDeg !== null && (
                <g transform={`translate(${box.cx}, ${box.minY - 52})`} className="pointer-events-none">
                  <rect x={-26} y={-10} width={52} height={19} rx={6} fill="#1B263B" />
                  <text y={3.5} textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#FDE047">
                    {liveRotateDeg}°
                  </text>
                </g>
              )}
            </g>
          )}
        </g>
      )}

      {marqueeRect && (
        <rect
          data-testid="marquee-selection-rect"
          x={Math.min(marqueeRect.x1, marqueeRect.x2)}
          y={Math.min(marqueeRect.y1, marqueeRect.y2)}
          width={Math.max(1, Math.abs(marqueeRect.x2 - marqueeRect.x1))}
          height={Math.max(1, Math.abs(marqueeRect.y2 - marqueeRect.y1))}
          rx={6}
          fill="#3B82F6"
          fillOpacity={0.12}
          stroke="#2563EB"
          strokeWidth={1.6}
          strokeDasharray="5 3"
          className="pointer-events-none"
        />
      )}
    </g>
  );
}

/**
 * Thanh thao tác nhanh cho Cụm phân tử đang chọn (Nhân bản, Copy/Paste, Xoay 45°/90°, Lật ngang/Lật dọc, Xóa cụm).
 */
export function CanvasClusterActionBar({ cluster, hasSingleNode = false }) {
  const count = cluster.selectedGroupIds.length;
  const canAct = count > 0 || hasSingleNode;
  const canTransform = count >= 2 || hasSingleNode;

  return (
    <div
      data-testid="cluster-action-bar"
      className="flex flex-wrap items-center gap-1.5 bg-sky-50/90 border border-sky-200 rounded-2xl px-3 py-2 text-xs"
    >
      <span className="font-extrabold text-sky-900 mr-1">
        {count > 0
          ? `Vùng chọn: ${count} nguyên tử`
          : hasSingleNode
          ? 'Đang chọn 1 NT (tự nhận cả phân tử)'
          : 'Thao tác cụm phân tử:'}
      </span>

      <button
        type="button"
        data-testid="cluster-duplicate-btn"
        onClick={cluster.duplicateSelection}
        title="Nhân bản nhanh cụm phân tử đang chọn (Ctrl+D / Ctrl+C → Ctrl+V)"
        className="px-2.5 py-1 rounded-lg font-extrabold bg-[#1B263B] hover:bg-[#E84A27] text-white flex items-center gap-1 cursor-pointer transition"
      >
        <Copy className="w-3.5 h-3.5" /> Nhân bản
      </button>

      <button
        type="button"
        data-testid="cluster-copy-btn"
        disabled={!canAct}
        onClick={cluster.copySelection}
        title="Sao chép cụm đang chọn (Ctrl+C)"
        className="px-2 py-1 rounded-lg font-bold bg-white disabled:opacity-45 text-slate-700 border border-slate-200 hover:bg-slate-100 cursor-pointer"
      >
        Copy (Ctrl+C)
      </button>

      <button
        type="button"
        data-testid="cluster-paste-btn"
        disabled={!cluster.hasClipboard}
        onClick={cluster.pasteSelection}
        title="Dán cụm phân tử từ bộ nhớ tạm (Ctrl+V)"
        className="px-2 py-1 rounded-lg font-bold bg-white disabled:opacity-45 text-slate-700 border border-slate-200 hover:bg-slate-100 cursor-pointer"
      >
        Dán (Ctrl+V)
      </button>

      <span className="text-sky-300 hidden sm:inline">|</span>

      <button
        type="button"
        data-testid="cluster-rotate-45-btn"
        disabled={!canTransform}
        onClick={() => cluster.rotateByDegrees(45)}
        title="Xoay cụm phân tử 45° (giữ nguyên chiều chữ nguyên tố)"
        className="px-2.5 py-1 rounded-lg font-extrabold bg-amber-50 disabled:opacity-45 text-amber-900 border border-amber-300 hover:bg-amber-100 cursor-pointer"
      >
        ↻ 45°
      </button>

      <button
        type="button"
        data-testid="cluster-rotate-90-btn"
        disabled={!canTransform}
        onClick={() => cluster.rotateByDegrees(90)}
        title="Xoay cụm phân tử 90° (giữ nguyên chiều chữ nguyên tố)"
        className="px-2.5 py-1 rounded-lg font-extrabold bg-amber-50 disabled:opacity-45 text-amber-900 border border-amber-300 hover:bg-amber-100 cursor-pointer"
      >
        ↻ 90°
      </button>

      <button
        type="button"
        data-testid="cluster-flip-h-btn"
        disabled={!canTransform}
        onClick={() => cluster.flipSelection('horizontal')}
        title="Lật ngang cụm phân tử (Flip Horizontal)"
        className="px-2.5 py-1 rounded-lg font-extrabold bg-white disabled:opacity-45 text-sky-900 border border-sky-300 hover:bg-sky-100 flex items-center gap-1 cursor-pointer"
      >
        <ArrowLeftRight className="w-3.5 h-3.5" /> Lật ngang
      </button>

      <button
        type="button"
        data-testid="cluster-flip-v-btn"
        disabled={!canTransform}
        onClick={() => cluster.flipSelection('vertical')}
        title="Lật dọc cụm phân tử (Flip Vertical)"
        className="px-2.5 py-1 rounded-lg font-extrabold bg-white disabled:opacity-45 text-sky-900 border border-sky-300 hover:bg-sky-100 cursor-pointer"
      >
        ⇅ Lật dọc
      </button>

      {count > 0 && (
        <button
          type="button"
          data-testid="cluster-delete-btn"
          onClick={cluster.deleteGroupSelection}
          title="Xóa cụm phân tử đang chọn (Delete)"
          className="ml-auto px-2.5 py-1 rounded-lg font-bold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 flex items-center gap-1 cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" /> Xóa vùng chọn
        </button>
      )}
    </div>
  );
}
