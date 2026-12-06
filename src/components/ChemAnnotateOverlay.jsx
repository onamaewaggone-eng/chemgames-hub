import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Move, PenTool, RotateCcw, Trash2, X } from './Icons';
import {
  ANNOTATE_CHANNEL_NAME,
  ANNOTATE_COLORS,
  ANNOTATE_TOOLS,
  ANNOTATE_WIDTH_PRESETS,
  HIGHLIGHT_ALPHA,
  LASER_TTL_MS,
  SPOTLIGHT_DIM_COLOR,
  SPOTLIGHT_RADIUS_PX,
  applyAnnotateEvent,
  computeHiDpiCanvasSize,
  createAnnotateEvent,
  createInitialAnnotateState,
  createStrokeId,
  denormalizePoint,
  findHitStrokeId,
  isEditableEventTarget,
  normalizePoint,
  pruneExpiredLasers,
} from '../utils/annotateEngine';

function drawSmoothPoints(ctx, points, widthPx, heightPx) {
  if (!Array.isArray(points) || points.length === 0) return;
  const pxPoints = points.map(([nx, ny]) => denormalizePoint(nx, ny, widthPx, heightPx));
  if (pxPoints.length === 1) {
    ctx.beginPath();
    ctx.arc(pxPoints[0][0], pxPoints[0][1], Math.max(1.5, ctx.lineWidth / 2), 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  ctx.beginPath();
  ctx.moveTo(pxPoints[0][0], pxPoints[0][1]);
  for (let i = 1; i < pxPoints.length - 1; i += 1) {
    const midX = (pxPoints[i][0] + pxPoints[i + 1][0]) / 2;
    const midY = (pxPoints[i][1] + pxPoints[i + 1][1]) / 2;
    ctx.quadraticCurveTo(pxPoints[i][0], pxPoints[i][1], midX, midY);
  }
  const last = pxPoints[pxPoints.length - 1];
  ctx.lineTo(last[0], last[1]);
  ctx.stroke();
}

export default function ChemAnnotateOverlay({
  contentRef,
  questionId = 'home',
  enabled = false,
  onToggleEnabled,
  author = 'teacher',
  onEmitStroke,
  externalStroke = null,
  onRaiseHandSync,
  onAllowStudentDrawSync,
  externalRaiseHandTrigger = null,
  externalAllowStudentDrawEvent = null,
}) {
  const canvasRef = useRef(null);
  const channelRef = useRef(null);
  const instanceIdRef = useRef(createStrokeId('tab'));

  const [state, setState] = useState(() => createInitialAnnotateState());
  const stateRef = useRef(state);
  stateRef.current = state;

  const [tool, setTool] = useState('pen'); // 'laser' | 'pen' | 'highlight' | 'spotlight' | 'erase'
  const [penColor, setPenColor] = useState('#DC2626');
  const [penWidth, setPenWidth] = useState(2.5);
  const [laserColor, setLaserColor] = useState('#E84A27');
  const [collapsed, setCollapsed] = useState(false);

  // Vị trí kéo thả của thanh toolbar nổi
  const [toolbarOffset, setToolbarOffset] = useState({ x: 0, y: 0 });
  const dragRef = useRef(null);

  // Nét vẽ đang kéo (live preview trước khi chốt stroke)
  const activeStrokeRef = useRef(null);
  const activePointerIdRef = useRef(null);
  const lastEmitMsRef = useRef(0);
  const rafRef = useRef(null);

  // Kích thước thực của vùng nội dung bài tập (scrollWidth × scrollHeight)
  const [canvasDims, setCanvasDims] = useState({ cssWidth: 800, cssHeight: 500, pixelWidth: 800, pixelHeight: 500, dpr: 1 });

  const emitAndApply = useCallback((rawEvent) => {
    const evt = { ...rawEvent, senderId: instanceIdRef.current };
    setState((prev) => applyAnnotateEvent(prev, evt));

    try {
      channelRef.current?.postMessage(evt);
    } catch {
      /* ignore BroadcastChannel errors */
    }
    if (onEmitStroke) {
      onEmitStroke(evt);
    }
  }, [onEmitStroke]);

  // Kết nối BroadcastChannel('chemgames-annotate-v1') cho đồng bộ 2 cửa sổ / trình chiếu
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.BroadcastChannel !== 'function') return undefined;
    const bc = new window.BroadcastChannel(ANNOTATE_CHANNEL_NAME);
    channelRef.current = bc;
    bc.onmessage = (msg) => {
      const data = msg?.data;
      if (!data || data.senderId === instanceIdRef.current) return;
      setState((prev) => applyAnnotateEvent(prev, data));
      if (data.type === 'raise_hand') {
        onRaiseHandSync?.(data);
        if (data.meta?.allowStudentAnnotate !== undefined) {
          onAllowStudentDrawSync?.(Boolean(data.meta.allowStudentAnnotate));
        }
      }
    };
    return () => {
      channelRef.current = null;
      bc.close();
    };
  }, [onRaiseHandSync, onAllowStudentDrawSync]);

  // Nhận stroke từ callback bên ngoài (WebRTC DataChannel / Realtime server)
  useEffect(() => {
    if (!externalStroke || typeof externalStroke !== 'object') return;
    setState((prev) => applyAnnotateEvent(prev, externalStroke));
    if (externalStroke.type === 'raise_hand') {
      onRaiseHandSync?.(externalStroke);
      if (externalStroke.meta?.allowStudentAnnotate !== undefined) {
        onAllowStudentDrawSync?.(Boolean(externalStroke.meta.allowStudentAnnotate));
      }
    }
  }, [externalStroke, onRaiseHandSync, onAllowStudentDrawSync]);

  // Phát sự kiện Giơ tay / cho phép HS vẽ khi bấm nút từ App.jsx
  const prevRaiseTriggerRef = useRef(externalRaiseHandTrigger);
  useEffect(() => {
    if (!externalRaiseHandTrigger || externalRaiseHandTrigger === prevRaiseTriggerRef.current) return;
    prevRaiseTriggerRef.current = externalRaiseHandTrigger;
    const evt = createAnnotateEvent({
      type: 'raise_hand',
      questionId,
      author: externalRaiseHandTrigger.author || author,
      meta: externalRaiseHandTrigger.meta,
    });
    emitAndApply(evt);
  }, [externalRaiseHandTrigger, questionId, author, emitAndApply]);

  const prevAllowTriggerRef = useRef(externalAllowStudentDrawEvent);
  useEffect(() => {
    if (!externalAllowStudentDrawEvent || externalAllowStudentDrawEvent === prevAllowTriggerRef.current) return;
    prevAllowTriggerRef.current = externalAllowStudentDrawEvent;
    const evt = createAnnotateEvent({
      type: 'raise_hand',
      questionId,
      author: 'teacher',
      meta: {
        active: Boolean(externalAllowStudentDrawEvent.active),
        allowStudentAnnotate: Boolean(externalAllowStudentDrawEvent.allowStudentAnnotate),
      },
    });
    emitAndApply(evt);
  }, [externalAllowStudentDrawEvent, questionId, emitAndApply]);

  // Đo kích thước khung bài tập (scrollWidth × scrollHeight + DPR)
  const syncDimensions = useCallback(() => {
    const container = contentRef?.current;
    if (!container || typeof window === 'undefined') return;
    const w = Math.max(container.scrollWidth || 0, container.clientWidth || 0, 1);
    const h = Math.max(container.scrollHeight || 0, container.clientHeight || 0, 1);
    const next = computeHiDpiCanvasSize(w, h, window.devicePixelRatio || 1);
    setCanvasDims((prev) => (
      prev.cssWidth === next.cssWidth &&
      prev.cssHeight === next.cssHeight &&
      prev.dpr === next.dpr
        ? prev
        : next
    ));
  }, [contentRef]);

  useEffect(() => {
    syncDimensions();
    if (typeof window === 'undefined') return undefined;
    window.addEventListener('resize', syncDimensions);
    const container = contentRef?.current;
    let observer = null;
    if (container && typeof ResizeObserver === 'function') {
      observer = new ResizeObserver(() => syncDimensions());
      observer.observe(container);
    }
    const tick = window.setInterval(syncDimensions, 650);
    return () => {
      window.removeEventListener('resize', syncDimensions);
      observer?.disconnect();
      window.clearInterval(tick);
    };
  }, [syncDimensions, contentRef, questionId]);

  const activeQuestionKey = String(questionId || 'home');
  const currentStrokes = useMemo(
    () => state.strokesByQuestion[activeQuestionKey] || [],
    [state.strokesByQuestion, activeQuestionKey],
  );
  const currentSpotlight = state.spotlightsByQuestion[activeQuestionKey] || null;

  const handleUndo = useCallback(() => {
    emitAndApply(createAnnotateEvent({
      type: 'undo',
      questionId: activeQuestionKey,
      author,
    }));
  }, [activeQuestionKey, author, emitAndApply]);

  const handleClear = useCallback(() => {
    emitAndApply(createAnnotateEvent({
      type: 'clear',
      questionId: activeQuestionKey,
      author,
    }));
  }, [activeQuestionKey, author, emitAndApply]);

  // Phím tắt L, P, H, S, E, Ctrl+Z, Esc (vô hiệu hóa tự động khi đang focus input/textarea)
  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return undefined;
    const onKeyDown = (e) => {
      if (isEditableEventTarget(e.target)) return;

      const key = String(e.key || '').toLowerCase();
      if (key === 'escape') {
        e.preventDefault();
        onToggleEnabled?.(false);
        return;
      }
      if ((e.ctrlKey || e.metaKey) && key === 'z') {
        e.preventDefault();
        handleUndo();
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      if (key === 'l') { e.preventDefault(); setTool('laser'); }
      else if (key === 'p') { e.preventDefault(); setTool('pen'); }
      else if (key === 'h') { e.preventDefault(); setTool('highlight'); }
      else if (key === 's') { e.preventDefault(); setTool('spotlight'); }
      else if (key === 'e') { e.preventDefault(); setTool('erase'); }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [enabled, handleUndo, onToggleEnabled]);

  // Tắt Spotlight cục bộ nếu tắt chế độ vẽ
  useEffect(() => {
    if (!enabled && stateRef.current.spotlightsByQuestion[activeQuestionKey]) {
      emitAndApply(createAnnotateEvent({
        type: 'spotlight',
        questionId: activeQuestionKey,
        author,
        meta: { active: false },
      }));
    }
  }, [enabled, activeQuestionKey, author, emitAndApply]);

  // Vẽ toàn bộ nét vẽ, spotlight và laser mờ dần lên <canvas>
  const renderCanvas = useCallback((nowMs = Date.now()) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext?.('2d');
    if (!ctx) return;

    const { cssWidth, cssHeight, pixelWidth, pixelHeight, dpr } = canvasDims;
    if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
    if (canvas.height !== pixelHeight) canvas.height = pixelHeight;

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssWidth, cssHeight);

    const drawList = [...currentStrokes];
    if (activeStrokeRef.current && (activeStrokeRef.current.type === 'pen' || activeStrokeRef.current.type === 'highlight')) {
      drawList.push(activeStrokeRef.current);
    }

    for (const s of drawList) {
      if (!s || !Array.isArray(s.points) || s.points.length === 0) continue;
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      if (s.type === 'highlight') {
        ctx.globalAlpha = HIGHLIGHT_ALPHA;
        ctx.lineWidth = s.width || 18;
      } else {
        ctx.globalAlpha = 1;
        ctx.lineWidth = s.width || 2.5;
      }
      ctx.strokeStyle = s.color || '#DC2626';
      ctx.fillStyle = s.color || '#DC2626';
      drawSmoothPoints(ctx, s.points, cssWidth, cssHeight);
      ctx.restore();
    }

    // Vẽ Spotlight (phủ tối mờ xung quanh và khoét vòng tròn sáng)
    if (currentSpotlight?.point) {
      const [sx, sy] = denormalizePoint(currentSpotlight.point[0], currentSpotlight.point[1], cssWidth, cssHeight);
      const radius = currentSpotlight.radiusPx || SPOTLIGHT_RADIUS_PX;
      ctx.save();
      ctx.fillStyle = SPOTLIGHT_DIM_COLOR;
      ctx.fillRect(0, 0, cssWidth, cssHeight);
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.arc(sx, sy, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.85)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(sx, sy, radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Vẽ Laser Pointer kèm đuôi mờ dần sau ~1.8 giây
    const activeLasers = [
      ...pruneExpiredLasers(stateRef.current.lasers.filter((l) => l.questionId === activeQuestionKey), nowMs, LASER_TTL_MS),
      ...(activeStrokeRef.current?.type === 'laser' ? [activeStrokeRef.current] : []),
    ];

    for (const laser of activeLasers) {
      const age = Math.max(0, nowMs - (laser.ts || nowMs));
      const alpha = Math.max(0, 1 - age / LASER_TTL_MS);
      if (alpha <= 0 || !laser.points?.length) continue;

      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = laser.color || '#E84A27';
      ctx.fillStyle = laser.color || '#E84A27';
      ctx.shadowColor = laser.color || '#E84A27';
      ctx.shadowBlur = 14;
      ctx.globalAlpha = alpha * 0.88;
      ctx.lineWidth = 5;
      drawSmoothPoints(ctx, laser.points, cssWidth, cssHeight);

      const head = laser.points[laser.points.length - 1];
      const [hx, hy] = denormalizePoint(head[0], head[1], cssWidth, cssHeight);
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(hx, hy, 6.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.shadowBlur = 0;
      ctx.beginPath();
      ctx.arc(hx, hy, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }, [canvasDims, currentStrokes, currentSpotlight, activeQuestionKey]);

  // Vòng lặp animation mượt cho Laser Pointer (tự dừng ngay khi hết laser)
  useEffect(() => {
    renderCanvas(Date.now());
    const hasLasers = state.lasers.some((l) => l.questionId === activeQuestionKey);
    if (!hasLasers) return undefined;

    let cancelled = false;
    const step = () => {
      if (cancelled) return;
      const now = Date.now();
      const kept = pruneExpiredLasers(stateRef.current.lasers, now, LASER_TTL_MS);
      renderCanvas(now);
      if (kept.length !== stateRef.current.lasers.length) {
        setState((prev) => ({
          ...prev,
          lasers: pruneExpiredLasers(prev.lasers, now, LASER_TTL_MS),
        }));
      }
      if (kept.some((l) => l.questionId === activeQuestionKey) || activeStrokeRef.current?.type === 'laser') {
        rafRef.current = window.requestAnimationFrame(step);
      }
    };
    rafRef.current = window.requestAnimationFrame(step);
    return () => {
      cancelled = true;
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, [state.lasers, currentStrokes, currentSpotlight, activeQuestionKey, renderCanvas]);

  const getNormalizedPointer = (e) => {
    const canvas = canvasRef.current;
    const container = contentRef?.current;
    const rect = canvas?.getBoundingClientRect?.() || container?.getBoundingClientRect?.() || { left: 0, top: 0 };
    return normalizePoint(e.clientX, e.clientY, {
      left: rect.left,
      top: rect.top,
      scrollWidth: canvasDims.cssWidth,
      scrollHeight: canvasDims.cssHeight,
    });
  };

  const handlePointerDown = (e) => {
    if (!enabled) return;
    if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;
    e.preventDefault();
    e.currentTarget?.setPointerCapture?.(e.pointerId);
    activePointerIdRef.current = e.pointerId;

    const pt = getNormalizedPointer(e);

    if (tool === 'erase') {
      const hitId = findHitStrokeId(currentStrokes, pt, {
        width: canvasDims.cssWidth,
        height: canvasDims.cssHeight,
      });
      if (hitId) {
        emitAndApply(createAnnotateEvent({
          type: 'erase',
          questionId: activeQuestionKey,
          author,
          points: [pt],
          meta: { targetStrokeId: hitId },
        }));
      }
      return;
    }

    if (tool === 'spotlight') {
      emitAndApply(createAnnotateEvent({
        type: 'spotlight',
        questionId: activeQuestionKey,
        author,
        points: [pt],
        meta: { active: true, radiusPx: SPOTLIGHT_RADIUS_PX },
      }));
      return;
    }

    const strokeColor = tool === 'laser' ? laserColor : penColor;
    const strokeWidth = tool === 'highlight' ? 18 : tool === 'laser' ? 5 : penWidth;
    activeStrokeRef.current = createAnnotateEvent({
      type: tool,
      questionId: activeQuestionKey,
      points: [pt],
      color: strokeColor,
      width: strokeWidth,
      author,
    });
    renderCanvas(Date.now());
  };

  const handlePointerMove = (e) => {
    if (!enabled) return;
    const pt = getNormalizedPointer(e);

    if (tool === 'spotlight') {
      if (activePointerIdRef.current === e.pointerId || e.pointerType === 'mouse') {
        const now = Date.now();
        if (now - lastEmitMsRef.current >= 24) {
          lastEmitMsRef.current = now;
          emitAndApply(createAnnotateEvent({
            type: 'spotlight',
            questionId: activeQuestionKey,
            author,
            points: [pt],
            meta: { active: true, radiusPx: SPOTLIGHT_RADIUS_PX },
          }));
        }
      }
      return;
    }

    if (activePointerIdRef.current !== e.pointerId) return;

    if (tool === 'erase') {
      const hitId = findHitStrokeId(currentStrokes, pt, {
        width: canvasDims.cssWidth,
        height: canvasDims.cssHeight,
      });
      if (hitId) {
        emitAndApply(createAnnotateEvent({
          type: 'erase',
          questionId: activeQuestionKey,
          author,
          points: [pt],
          meta: { targetStrokeId: hitId },
        }));
      }
      return;
    }

    if (!activeStrokeRef.current) return;
    const pts = activeStrokeRef.current.points;
    if (activeStrokeRef.current.type === 'laser' && pts.length > 26) {
      pts.shift();
    }
    pts.push(pt);
    activeStrokeRef.current.ts = Date.now();

    if (activeStrokeRef.current.type === 'laser' && Date.now() - lastEmitMsRef.current >= 40) {
      lastEmitMsRef.current = Date.now();
      try {
        channelRef.current?.postMessage({ ...activeStrokeRef.current, senderId: instanceIdRef.current });
      } catch {
        /* ignore */
      }
    }
    renderCanvas(Date.now());
  };

  const finalizeActiveStroke = (e) => {
    if (activePointerIdRef.current !== e.pointerId) return;
    e.currentTarget?.releasePointerCapture?.(e.pointerId);
    activePointerIdRef.current = null;

    if (tool === 'spotlight') {
      if (e.pointerType !== 'mouse') {
        emitAndApply(createAnnotateEvent({
          type: 'spotlight',
          questionId: activeQuestionKey,
          author,
          meta: { active: false },
        }));
      }
      return;
    }

    const finished = activeStrokeRef.current;
    activeStrokeRef.current = null;
    if (finished && finished.points?.length > 0) {
      emitAndApply(finished);
    }
  };

  const handlePointerLeave = (e) => {
    if (!enabled) return;
    if (tool === 'spotlight' && e.pointerType === 'mouse') {
      emitAndApply(createAnnotateEvent({
        type: 'spotlight',
        questionId: activeQuestionKey,
        author,
        meta: { active: false },
      }));
    }
  };

  // Kéo thả thanh công cụ nổi
  const handleDragStart = (e) => {
    e.preventDefault();
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      baseX: toolbarOffset.x,
      baseY: toolbarOffset.y,
    };
    const onMove = (ev) => {
      if (!dragRef.current) return;
      setToolbarOffset({
        x: dragRef.current.baseX + (ev.clientX - dragRef.current.startX),
        y: dragRef.current.baseY + (ev.clientY - dragRef.current.startY),
      });
    };
    const onUp = () => {
      dragRef.current = null;
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  return (
    <>
      <canvas
        ref={canvasRef}
        data-testid="chem-annotate-canvas"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finalizeActiveStroke}
        onPointerCancel={finalizeActiveStroke}
        onPointerLeave={handlePointerLeave}
        style={{
          width: `${canvasDims.cssWidth}px`,
          height: `${canvasDims.cssHeight}px`,
          pointerEvents: enabled ? 'auto' : 'none',
          touchAction: enabled ? 'none' : 'auto',
        }}
        className={`absolute top-0 left-0 z-20 ${
          enabled
            ? tool === 'erase'
              ? 'cursor-cell'
              : 'cursor-crosshair'
            : ''
        }`}
      />

      {enabled && (
        <div
          data-testid="chem-annotate-toolbar"
          style={{
            transform: `translate3d(${toolbarOffset.x}px, ${toolbarOffset.y}px, 0)`,
          }}
          className="no-print fixed bottom-4 right-4 z-30 bg-[#1B263B]/95 backdrop-blur text-white rounded-2xl border border-white/20 shadow-2xl p-2.5 max-w-[calc(100vw-2rem)] space-y-2 text-xs"
        >
          <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-white/15">
            <button
              type="button"
              onPointerDown={handleDragStart}
              className="flex items-center gap-1.5 text-[11px] font-extrabold text-amber-300 cursor-grab active:cursor-grabbing select-none"
              title="Kéo để di chuyển thanh công cụ"
            >
              <Move className="w-3.5 h-3.5" />
              <PenTool className="w-3.5 h-3.5" />
              <span>Bút giảng bài ({currentStrokes.length} nét)</span>
            </button>

            <div className="flex items-center gap-1">
              <button
                type="button"
                data-testid="annotate-collapse-btn"
                onClick={() => setCollapsed((c) => !c)}
                className="px-2 py-0.5 rounded-lg bg-white/10 hover:bg-white/20 font-extrabold cursor-pointer"
                title={collapsed ? 'Mở rộng thanh bút' : 'Thu gọn thanh bút'}
              >
                {collapsed ? '▴' : '▾'}
              </button>
              <button
                type="button"
                data-testid="annotate-close-btn"
                onClick={() => onToggleEnabled?.(false)}
                className="p-1 rounded-lg bg-[#E84A27] hover:bg-[#d13f1e] text-white cursor-pointer"
                title="Đóng bút vẽ (Esc)"
                aria-label="Đóng công cụ bút vẽ"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {!collapsed && (
            <div className="space-y-2">
              {/* Chọn công cụ (L, P, H, S, E) */}
              <div className="flex flex-wrap items-center gap-1">
                {ANNOTATE_TOOLS.map((t) => {
                  const active = tool === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      data-testid={`annotate-tool-${t.id}`}
                      onClick={() => setTool(t.id)}
                      className={`px-2.5 py-1.5 rounded-xl font-extrabold flex items-center gap-1 cursor-pointer transition ${
                        active
                          ? 'bg-[#E84A27] text-white shadow-xs'
                          : 'bg-white/10 text-slate-200 hover:bg-white/20'
                      }`}
                    >
                      <span>{t.label}</span>
                      <span className="text-[10px] opacity-75">[{t.shortcut}]</span>
                    </button>
                  );
                })}
              </div>

              {/* Chọn màu & nét vẽ */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  {tool === 'laser' ? (
                    [
                      { id: 'laser-red', label: 'Đỏ', hex: '#E84A27' },
                      { id: 'laser-blue', label: 'Xanh', hex: '#38BDF8' },
                    ].map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setLaserColor(c.hex)}
                        className={`px-2 py-1 rounded-lg text-[11px] font-bold border cursor-pointer ${
                          laserColor === c.hex ? 'border-white bg-white/20' : 'border-white/15 bg-white/5'
                        }`}
                      >
                        <span className="inline-block w-2.5 h-2.5 rounded-full mr-1" style={{ backgroundColor: c.hex }} />
                        {c.label}
                      </button>
                    ))
                  ) : (
                    <>
                      {ANNOTATE_COLORS.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          data-testid={`annotate-color-${c.id}`}
                          onClick={() => setPenColor(c.hex)}
                          title={c.label}
                          aria-label={`Chọn màu ${c.label}`}
                          className={`w-6 h-6 rounded-full cursor-pointer border-2 transition ${
                            penColor === c.hex ? 'border-white scale-110' : 'border-transparent opacity-80 hover:opacity-100'
                          }`}
                          style={{ backgroundColor: c.hex }}
                        />
                      ))}

                      {tool === 'pen' && (
                        <div className="flex items-center gap-1 ml-1 border-l border-white/15 pl-2">
                          {ANNOTATE_WIDTH_PRESETS.map((w) => (
                            <button
                              key={w.id}
                              type="button"
                              onClick={() => setPenWidth(w.width)}
                              className={`px-2 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                                penWidth === w.width ? 'bg-amber-400 text-[#1B263B]' : 'bg-white/10 text-slate-200'
                              }`}
                            >
                              {w.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </div>

                <div className="flex items-center gap-1.5 ml-auto">
                  <button
                    type="button"
                    data-testid="annotate-undo-btn"
                    onClick={handleUndo}
                    className="px-2.5 py-1 rounded-xl bg-white/10 hover:bg-white/20 font-bold flex items-center gap-1 cursor-pointer"
                    title="Hoàn tác bước gần nhất (Ctrl+Z)"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Hoàn tác</span>
                  </button>
                  <button
                    type="button"
                    data-testid="annotate-clear-btn"
                    onClick={handleClear}
                    className="px-2.5 py-1 rounded-xl bg-red-500/25 hover:bg-red-600 text-red-100 hover:text-white font-bold flex items-center gap-1 cursor-pointer"
                    title="Xóa tất cả nét vẽ trên câu này"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Xóa tất cả</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
}
