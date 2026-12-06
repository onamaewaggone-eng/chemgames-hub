import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Move, PenTool, RotateCcw, Trash2, X } from './Icons';
import {
  ANNOTATE_CHANNEL_NAME,
  ANNOTATE_COLORS,
  ANNOTATE_SIZE_PRESETS,
  ANNOTATE_TOOLS,
  HIGHLIGHT_ALPHA,
  LASER_MODE_OPTIONS,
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
  getAnnotateSizePreset,
  isEditableEventTarget,
  normalizePoint,
  pruneExpiredLasers,
  pruneHoverLaserSamples,
  pushHoverLaserSample,
  shouldAcceptLaserMove,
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

function drawLaserHead(ctx, x, y, radiusPx, color, alpha = 1) {
  const r = Math.max(4, Number(radiusPx) || 11);
  ctx.save();
  // Vòng hào quang mờ rộng giúp HS nhìn rõ trên điện thoại / Zoom
  ctx.globalAlpha = alpha * 0.28;
  ctx.fillStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = Math.max(16, r * 2);
  ctx.beginPath();
  ctx.arc(x, y, r * 1.55, 0, Math.PI * 2);
  ctx.fill();

  // Đầu chấm Laser sắc nét theo đúng size (6px / 11px / 18px)
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();

  // Tâm trắng rực tạo độ tương phản cao trên mọi nền tối/sáng
  ctx.fillStyle = '#FFFFFF';
  ctx.shadowBlur = 0;
  ctx.beginPath();
  ctx.arc(x, y, Math.max(2, r * 0.36), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export default function ChemAnnotateOverlay({
  contentRef,
  questionId = 'home',
  enabled = false,
  onToggleEnabled,
  author = 'teacher',
  defaultTool = 'pen',
  defaultLaserMode = 'hover',
  defaultSizeId = 'md',
  liveSyncStatus = null,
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

  const [tool, setTool] = useState(defaultTool); // 'laser' | 'pen' | 'highlight' | 'spotlight' | 'erase'
  const [sizeId, setSizeId] = useState(defaultSizeId); // 'sm' (Nhỏ) | 'md' (Vừa) | 'lg' (To)
  const [laserMode, setLaserMode] = useState(defaultLaserMode); // 'hover' (Theo chuột) | 'hold' (Nhấn giữ)
  const [penColor, setPenColor] = useState('#DC2626');
  const [laserColor, setLaserColor] = useState('#E84A27');
  const [collapsed, setCollapsed] = useState(false);

  const activeSize = useMemo(() => getAnnotateSizePreset(sizeId), [sizeId]);

  // Vị trí kéo thả của thanh toolbar nổi
  const [toolbarOffset, setToolbarOffset] = useState({ x: 0, y: 0 });
  const dragRef = useRef(null);

  // Nét vẽ & Laser đang hoạt động (live preview trước khi chốt)
  const activeStrokeRef = useRef(null);
  const activePointerIdRef = useRef(null);
  const hoverLaserSamplesRef = useRef([]);
  const hoverCursorRef = useRef(null);
  const hoverStrokeIdRef = useRef(createStrokeId('hoverlaser'));
  const lastEmitMsRef = useRef(0);
  const rafRef = useRef(null);

  // Kích thước toàn màn hình ứng dụng (viewport CSS × devicePixelRatio)
  const [canvasDims, setCanvasDims] = useState({ cssWidth: 1280, cssHeight: 720, pixelWidth: 1280, pixelHeight: 720, dpr: 1 });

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

  // Đo kích thước toàn bộ viewport ứng dụng (full-app fixed overlay + DPR Retina/2K)
  const syncDimensions = useCallback(() => {
    if (typeof window === 'undefined') return;
    const docEl = typeof document !== 'undefined' ? document.documentElement : null;
    const container = contentRef?.current;
    const w = Math.max(window.innerWidth || 0, docEl?.clientWidth || 0, container?.clientWidth || 0, 1);
    const h = Math.max(window.innerHeight || 0, docEl?.clientHeight || 0, container?.clientHeight || 0, 1);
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
    const docEl = typeof document !== 'undefined' ? document.documentElement : null;
    let observer = null;
    if (docEl && typeof ResizeObserver === 'function') {
      observer = new ResizeObserver(() => syncDimensions());
      observer.observe(docEl);
    }
    const tick = window.setInterval(syncDimensions, 800);
    return () => {
      window.removeEventListener('resize', syncDimensions);
      observer?.disconnect();
      window.clearInterval(tick);
    };
  }, [syncDimensions, questionId]);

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

    // Vẽ Laser Pointer kèm đuôi mờ dần sau ~1,6 giây (từ đồng bộ P2P / nhấn giữ + hover di chuột)
    const activeLasers = [
      ...pruneExpiredLasers(
        stateRef.current.lasers.filter(
          (l) => l.questionId === activeQuestionKey || l.meta?.globalLaser || l.meta?.remoteP2P,
        ),
        nowMs,
        LASER_TTL_MS,
      ),
      ...(activeStrokeRef.current?.type === 'laser' ? [activeStrokeRef.current] : []),
    ];

    for (const laser of activeLasers) {
      const age = Math.max(0, nowMs - (laser.ts || nowMs));
      const alpha = Math.max(0, 1 - age / LASER_TTL_MS);
      if (alpha <= 0 || !laser.points?.length) continue;

      const remotePreset = laser.meta?.size ? getAnnotateSizePreset(laser.meta.size) : null;
      const tailWidth = Number(laser.width) || remotePreset?.laserTailWidth || activeSize.laserTailWidth;
      const headRadius = Number(laser.meta?.laserRadius) || remotePreset?.laserRadius || activeSize.laserRadius;

      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = laser.color || '#E84A27';
      ctx.fillStyle = laser.color || '#E84A27';
      ctx.shadowColor = laser.color || '#E84A27';
      ctx.shadowBlur = Math.max(12, headRadius * 1.4);
      ctx.globalAlpha = alpha * 0.85;
      ctx.lineWidth = tailWidth;
      drawSmoothPoints(ctx, laser.points, cssWidth, cssHeight);
      ctx.restore();

      const head = laser.points[laser.points.length - 1];
      const [hx, hy] = denormalizePoint(head[0], head[1], cssWidth, cssHeight);
      drawLaserHead(ctx, hx, hy, headRadius, laser.color || '#E84A27', alpha);
    }

    // Vẽ Laser ở chế độ "Theo chuột" (đuôi sáng mờ dần từng đoạn theo thời gian ~1,6s + chấm tròn thay con trỏ)
    const freshHover = pruneHoverLaserSamples(hoverLaserSamplesRef.current, nowMs, LASER_TTL_MS);
    hoverLaserSamplesRef.current = freshHover;

    if (freshHover.length >= 2) {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = laserColor;
      ctx.shadowColor = laserColor;
      ctx.shadowBlur = Math.max(12, activeSize.laserRadius * 1.4);

      for (let i = 1; i < freshHover.length; i += 1) {
        const s0 = freshHover[i - 1];
        const s1 = freshHover[i];
        const segAlpha = Math.max(0, 1 - Math.max(0, nowMs - s1.ts) / LASER_TTL_MS);
        if (segAlpha <= 0.02) continue;

        const [x0, y0] = denormalizePoint(s0.pt[0], s0.pt[1], cssWidth, cssHeight);
        const [x1, y1] = denormalizePoint(s1.pt[0], s1.pt[1], cssWidth, cssHeight);
        const progress = i / (freshHover.length - 1);
        ctx.globalAlpha = segAlpha * 0.85;
        ctx.lineWidth = Math.max(1.5, activeSize.laserTailWidth * (0.28 + 0.72 * progress));
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();
      }
      ctx.restore();
    }

    if (enabled && tool === 'laser' && laserMode === 'hover' && hoverCursorRef.current?.pt) {
      const [cx, cy] = denormalizePoint(
        hoverCursorRef.current.pt[0],
        hoverCursorRef.current.pt[1],
        cssWidth,
        cssHeight,
      );
      drawLaserHead(ctx, cx, cy, activeSize.laserRadius, laserColor, 1);
    }

    ctx.restore();
  }, [canvasDims, currentStrokes, currentSpotlight, activeQuestionKey, activeSize, laserColor, enabled, tool, laserMode]);

  const startLaserAnimationLoop = useCallback(() => {
    if (typeof window === 'undefined' || rafRef.current) return;
    const step = () => {
      const now = Date.now();
      const keptSynced = pruneExpiredLasers(stateRef.current.lasers, now, LASER_TTL_MS);
      hoverLaserSamplesRef.current = pruneHoverLaserSamples(hoverLaserSamplesRef.current, now, LASER_TTL_MS);
      renderCanvas(now);

      if (keptSynced.length !== stateRef.current.lasers.length) {
        setState((prev) => ({
          ...prev,
          lasers: pruneExpiredLasers(prev.lasers, now, LASER_TTL_MS),
        }));
      }

      const needsNextFrame =
        keptSynced.some((l) => l.questionId === activeQuestionKey || l.meta?.globalLaser || l.meta?.remoteP2P) ||
        activeStrokeRef.current?.type === 'laser' ||
        hoverLaserSamplesRef.current.length > 0 ||
        (enabled && tool === 'laser' && laserMode === 'hover' && hoverCursorRef.current !== null);

      if (needsNextFrame) {
        rafRef.current = window.requestAnimationFrame(step);
      } else {
        rafRef.current = null;
      }
    };
    rafRef.current = window.requestAnimationFrame(step);
  }, [activeQuestionKey, enabled, tool, laserMode, renderCanvas]);

  // Đồng bộ render và tự dừng Animation Loop khi hết tia Laser
  useEffect(() => {
    renderCanvas(Date.now());
    const hasLasers =
      state.lasers.some((l) => l.questionId === activeQuestionKey || l.meta?.globalLaser || l.meta?.remoteP2P) ||
      hoverLaserSamplesRef.current.length > 0;
    if (hasLasers) {
      startLaserAnimationLoop();
    }
  }, [state.lasers, currentStrokes, currentSpotlight, activeQuestionKey, sizeId, laserColor, laserMode, enabled, tool, renderCanvas, startLaserAnimationLoop]);

  useEffect(() => () => {
    if (rafRef.current && typeof window !== 'undefined') {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const getNormalizedPointer = useCallback((e) => {
    const canvas = canvasRef.current;
    const rect = canvas?.getBoundingClientRect?.();
    const hasRect = rect && rect.width > 0 && rect.height > 0;
    return normalizePoint(e.clientX, e.clientY, {
      left: hasRect ? rect.left : 0,
      top: hasRect ? rect.top : 0,
      scrollLeft: 0,
      scrollTop: 0,
      scrollWidth: hasRect ? rect.width : canvasDims.cssWidth,
      scrollHeight: hasRect ? rect.height : canvasDims.cssHeight,
    });
  }, [canvasDims.cssWidth, canvasDims.cssHeight]);

  // Lắng nghe pointermove / pointerdown trên window khi bật Laser để chạy liên tục toàn màn hình (không ngắt khi qua toolbar)
  useEffect(() => {
    if (!enabled || tool !== 'laser' || typeof window === 'undefined') {
      hoverCursorRef.current = null;
      hoverLaserSamplesRef.current = [];
      return undefined;
    }

    const onWindowPointerDown = (e) => {
      if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;
      const inToolbar = Boolean(e.target?.closest?.('[data-testid="chem-annotate-toolbar"]'));
      if (inToolbar) return;

      activePointerIdRef.current = e.pointerId;
      const pt = getNormalizedPointer(e);
      const now = Date.now();

      if (laserMode === 'hover') {
        hoverCursorRef.current = { pt, ts: now };
        hoverLaserSamplesRef.current = pushHoverLaserSample(hoverLaserSamplesRef.current, pt, now, { ttlMs: LASER_TTL_MS });
        renderCanvas(now);
        startLaserAnimationLoop();
        return;
      }

      // Chế độ "Nhấn giữ"
      activeStrokeRef.current = createAnnotateEvent({
        type: 'laser',
        questionId: activeQuestionKey,
        points: [pt],
        color: laserColor,
        width: activeSize.laserTailWidth,
        author,
        ts: now,
        meta: { laserRadius: activeSize.laserRadius },
      });
      renderCanvas(now);
      startLaserAnimationLoop();
    };

    const onWindowPointerMove = (e) => {
      const ok = shouldAcceptLaserMove({
        enabled,
        tool,
        laserMode,
        pointerType: e.pointerType || 'mouse',
        activePointerId: activePointerIdRef.current,
        eventPointerId: e.pointerId,
      });
      if (!ok) return;

      const pt = getNormalizedPointer(e);
      const now = Date.now();

      if (laserMode === 'hover') {
        hoverCursorRef.current = { pt, ts: now };
        hoverLaserSamplesRef.current = pushHoverLaserSample(hoverLaserSamplesRef.current, pt, now, { ttlMs: LASER_TTL_MS });
        renderCanvas(now);
        startLaserAnimationLoop();

        if (now - lastEmitMsRef.current >= 35) {
          lastEmitMsRef.current = now;
          const hoverEvt = createAnnotateEvent({
            type: 'laser',
            questionId: activeQuestionKey,
            strokeId: hoverStrokeIdRef.current,
            points: hoverLaserSamplesRef.current.map((s) => s.pt),
            color: laserColor,
            width: activeSize.laserTailWidth,
            author,
            ts: now,
            meta: {
              laserRadius: activeSize.laserRadius,
              size: sizeId,
              nx: pt[0],
              ny: pt[1],
              globalLaser: true,
            },
          });
          try {
            channelRef.current?.postMessage({ ...hoverEvt, senderId: instanceIdRef.current });
          } catch {
            /* ignore */
          }
          onEmitStroke?.({ ...hoverEvt, senderId: instanceIdRef.current });
        }
        return;
      }

      if (!activeStrokeRef.current) return;
      const pts = activeStrokeRef.current.points;
      if (pts.length > 28) pts.shift();
      pts.push(pt);
      activeStrokeRef.current.ts = now;
      activeStrokeRef.current.width = activeSize.laserTailWidth;
      activeStrokeRef.current.meta = {
        laserRadius: activeSize.laserRadius,
        size: sizeId,
        nx: pt[0],
        ny: pt[1],
        globalLaser: true,
      };

      if (now - lastEmitMsRef.current >= 35) {
        lastEmitMsRef.current = now;
        const holdEvt = { ...activeStrokeRef.current, senderId: instanceIdRef.current };
        try {
          channelRef.current?.postMessage(holdEvt);
        } catch {
          /* ignore */
        }
        onEmitStroke?.(holdEvt);
      }
      renderCanvas(now);
      startLaserAnimationLoop();
    };

    const onWindowPointerUp = (e) => {
      if (activePointerIdRef.current !== e.pointerId) return;
      activePointerIdRef.current = null;
      if (laserMode === 'hold') {
        const finished = activeStrokeRef.current;
        activeStrokeRef.current = null;
        if (finished && finished.points?.length > 0) {
          emitAndApply(finished);
        }
      }
    };

    const onWindowMouseOut = (e) => {
      if (!e.relatedTarget && laserMode === 'hover') {
        hoverCursorRef.current = null;
        renderCanvas(Date.now());
      }
    };

    window.addEventListener('pointerdown', onWindowPointerDown);
    window.addEventListener('pointermove', onWindowPointerMove);
    window.addEventListener('pointerup', onWindowPointerUp);
    window.addEventListener('pointercancel', onWindowPointerUp);
    window.addEventListener('mouseout', onWindowMouseOut);

    return () => {
      window.removeEventListener('pointerdown', onWindowPointerDown);
      window.removeEventListener('pointermove', onWindowPointerMove);
      window.removeEventListener('pointerup', onWindowPointerUp);
      window.removeEventListener('pointercancel', onWindowPointerUp);
      window.removeEventListener('mouseout', onWindowMouseOut);
    };
  }, [enabled, tool, laserMode, laserColor, activeSize, sizeId, activeQuestionKey, author, getNormalizedPointer, renderCanvas, startLaserAnimationLoop, emitAndApply, onEmitStroke]);

  const handlePointerDown = (e) => {
    if (!enabled) return;
    if (tool === 'laser') {
      if (e.pointerType !== 'mouse') e.preventDefault();
      return;
    }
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

    const strokeWidth = tool === 'highlight' ? activeSize.highlightWidth : activeSize.penWidth;
    activeStrokeRef.current = createAnnotateEvent({
      type: tool,
      questionId: activeQuestionKey,
      points: [pt],
      color: penColor,
      width: strokeWidth,
      author,
    });
    renderCanvas(Date.now());
  };

  const handlePointerMove = (e) => {
    if (!enabled || tool === 'laser') return;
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
    activeStrokeRef.current.points.push(pt);
    activeStrokeRef.current.ts = Date.now();
    renderCanvas(Date.now());
  };

  const finalizeActiveStroke = (e) => {
    if (tool === 'laser') return;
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

  const isHoverLaserActive = enabled && tool === 'laser' && laserMode === 'hover';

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
          pointerEvents: enabled ? 'auto' : 'none',
          touchAction: enabled ? 'none' : 'auto',
          cursor: isHoverLaserActive ? 'none' : undefined,
        }}
        className={`fixed inset-0 w-screen h-screen z-40 ${
          enabled
            ? isHoverLaserActive
              ? 'cursor-none'
              : tool === 'erase'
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
          className="no-print fixed bottom-4 right-4 z-[45] bg-[#1B263B]/95 backdrop-blur text-white rounded-2xl border border-white/20 shadow-2xl p-2.5 max-w-[calc(100vw-2rem)] space-y-2 text-xs"
        >
          <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-white/15">
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                onPointerDown={handleDragStart}
                className="flex items-center gap-1.5 text-[11px] font-extrabold text-amber-300 cursor-grab active:cursor-grabbing select-none shrink-0"
                title="Kéo để di chuyển thanh công cụ"
              >
                <Move className="w-3.5 h-3.5" />
                <PenTool className="w-3.5 h-3.5" />
                <span>Bút giảng bài ({currentStrokes.length} nét)</span>
              </button>
              <span
                data-testid="annotate-live-status"
                className="px-2 py-0.5 rounded-full bg-white/10 text-[10px] font-bold text-slate-100 truncate max-w-[190px]"
                title="Trạng thái đồng bộ P2P WebRTC theo mã phòng 6 ký tự"
              >
                {liveSyncStatus?.label || '⚪ Ngoại tuyến / Cục bộ'}
              </span>
            </div>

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

              {/* Chọn màu, chế độ Laser ("Theo chuột" / "Nhấn giữ") & Kích thước (Nhỏ / Vừa / To) */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {tool === 'laser' ? (
                    <>
                      {[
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
                      ))}

                      <div className="flex items-center gap-1 ml-1 border-l border-white/15 pl-2">
                        {LASER_MODE_OPTIONS.map((m) => (
                          <button
                            key={m.id}
                            type="button"
                            data-testid={`annotate-laser-mode-${m.id}`}
                            onClick={() => setLaserMode(m.id)}
                            className={`px-2 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition ${
                              laserMode === m.id
                                ? 'bg-amber-400 text-[#1B263B]'
                                : 'bg-white/10 text-slate-200 hover:bg-white/20'
                            }`}
                            title={
                              m.id === 'hover'
                                ? 'Di chuyển chuột là hiện tia Laser (không cần nhấn giữ)'
                                : 'Chỉ hiện tia Laser khi bấm giữ chuột / bút cảm ứng'
                            }
                          >
                            {m.label}
                          </button>
                        ))}
                      </div>
                    </>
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
                    </>
                  )}

                  {(tool === 'laser' || tool === 'pen' || tool === 'highlight') && (
                    <div
                      data-testid="annotate-size-selector"
                      className="flex items-center gap-1 ml-1 border-l border-white/15 pl-2"
                    >
                      {ANNOTATE_SIZE_PRESETS.map((sz) => (
                        <button
                          key={sz.id}
                          type="button"
                          data-testid={`annotate-size-${sz.id}`}
                          onClick={() => setSizeId(sz.id)}
                          title={`Kích thước ${sz.label} (${sz.shortLabel}): Laser ${sz.laserRadius}px · Bút ${sz.penWidth}px · Dạ quang ${sz.highlightWidth}px`}
                          className={`px-2 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition ${
                            sizeId === sz.id
                              ? 'bg-emerald-400 text-[#1B263B]'
                              : 'bg-white/10 text-slate-200 hover:bg-white/20'
                          }`}
                        >
                          {sz.label}
                        </button>
                      ))}
                    </div>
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
