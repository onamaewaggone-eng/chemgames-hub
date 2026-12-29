import React, { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { Move, PenTool, RotateCcw, Trash2, X } from './Icons';
import { createAnnotateEngine, annotateCursor } from '../utils/annotateEngine';
import {
  ANNOTATE_CHANNEL_NAME,
  ANNOTATE_COLORS,
  ANNOTATE_SIZE_PRESETS,
  ANNOTATE_TOOLS,
  LASER_MODE_OPTIONS,
  SPOTLIGHT_RADIUS_PX,
  applyAnnotateEvent,
  createAnnotateEvent,
  createInitialAnnotateState,
  createStrokeId,
  findHitStrokeId,
  getAnnotateSizePreset,
  isEditableEventTarget,
  shouldAcceptLaserMove,
} from '../utils/annotateStore';

const ChemAnnotateOverlay = forwardRef(function ChemAnnotateOverlay(
  {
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
    registerRemoteReceiver = null,
    onRaiseHandSync,
    onAllowStudentDrawSync,
    externalRaiseHandTrigger = null,
    externalAllowStudentDrawEvent = null,
    elevated = false,
  },
  ref,
) {
  const baseCanvasRef = useRef(null);
  const liveCanvasRef = useRef(null);
  const engineRef = useRef(null);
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
  const activeQuestionKey = String(questionId || 'home');

  // Vị trí kéo thả của thanh toolbar nổi
  const [toolbarOffset, setToolbarOffset] = useState({ x: 0, y: 0 });
  const dragRef = useRef(null);

  // Trạng thái thao tác con trỏ cục bộ (không đi qua state để không re-render khi di chuột)
  const activePointerIdRef = useRef(null);
  const activeDrawMetaRef = useRef(null); // { type, color, width }
  const localSpotActiveRef = useRef(false);
  const erasePrevRef = useRef(null);
  const erasedInDragRef = useRef(new Set());
  const hoverStrokeIdRef = useRef(createStrokeId('hoverlaser'));

  // Lưu các giá trị mới nhất trong ref để engine chỉ tạo đúng 1 lần duy nhất
  const latestRef = useRef({});
  latestRef.current = {
    enabled,
    tool,
    sizeId,
    laserMode,
    penColor,
    laserColor,
    activeSize,
    activeQuestionKey,
    author,
    onEmitStroke,
    onRaiseHandSync,
    onAllowStudentDrawSync,
  };

  const postRemote = useCallback((evt) => {
    try {
      channelRef.current?.postMessage(evt);
    } catch {
      /* ignore BroadcastChannel errors */
    }
    latestRef.current.onEmitStroke?.(evt);
  }, []);

  const emitAndApply = useCallback((rawEvent) => {
    const evt = { ...rawEvent, senderId: instanceIdRef.current };
    setState((prev) => applyAnnotateEvent(prev, evt));
    postRemote(evt);
  }, [postRemote]);

  // Xử lý sự kiện đến từ phòng P2P hoặc BroadcastChannel:
  // Laser & Spotlight đẩy thẳng vào engine (KHÔNG gọi setState -> không re-render).
  const handleIncomingRemoteEvent = useCallback((evt) => {
    if (!evt || typeof evt !== 'object' || !evt.type) return;
    if (evt.senderId && evt.senderId === instanceIdRef.current) return;
    const cur = latestRef.current;

    if (evt.type === 'laser') {
      if (evt.questionId && evt.questionId !== cur.activeQuestionKey && !evt.meta?.globalLaser && !evt.meta?.remoteP2P) {
        return;
      }
      const remotePreset = evt.meta?.size ? getAnnotateSizePreset(evt.meta.size) : null;
      const tailWidth = Number(evt.width) || remotePreset?.laserTailWidth || cur.activeSize.laserTailWidth;
      const headRadius = Number(evt.meta?.laserRadius) || remotePreset?.laserRadius || cur.activeSize.laserRadius;
      engineRef.current?.remoteLaser(evt, { width: tailWidth, radius: headRadius });
      return;
    }

    if (evt.type === 'spotlight') {
      if (evt.questionId && evt.questionId !== cur.activeQuestionKey && !evt.meta?.remoteP2P) {
        return;
      }
      const pt = Array.isArray(evt.points) && evt.points[0] ? evt.points[0] : null;
      if (!pt || evt.meta?.active === false) {
        engineRef.current?.remoteSpotlight(null);
      } else {
        engineRef.current?.remoteSpotlight(pt, Number(evt.meta?.radiusPx) || SPOTLIGHT_RADIUS_PX);
      }
      return;
    }

    // Các sự kiện còn lại (pen, highlight, erase, undo, clear, raise_hand) qua functional setState đúng thứ tự
    setState((prev) => applyAnnotateEvent(prev, evt));
    if (evt.type === 'raise_hand') {
      cur.onRaiseHandSync?.(evt);
      if (evt.meta?.allowStudentAnnotate !== undefined) {
        cur.onAllowStudentDrawSync?.(Boolean(evt.meta.allowStudentAnnotate));
      }
    }
  }, []);

  // Đăng ký kênh nhận trực tiếp với App (không qua setState ở App)
  useEffect(() => {
    if (typeof registerRemoteReceiver !== 'function') return undefined;
    registerRemoteReceiver(handleIncomingRemoteEvent);
    return () => registerRemoteReceiver(null);
  }, [registerRemoteReceiver, handleIncomingRemoteEvent]);

  useImperativeHandle(
    ref,
    () => ({
      dispatchRemoteEvent: handleIncomingRemoteEvent,
      getEngine: () => engineRef.current,
    }),
    [handleIncomingRemoteEvent],
  );

  // Tạo máy vẽ 2 lớp đúng 1 lần khi mount, hủy khi unmount
  useEffect(() => {
    const base = baseCanvasRef.current;
    const live = liveCanvasRef.current;
    if (!base || !live) return undefined;

    const engine = createAnnotateEngine({
      base,
      live,
      onLaser: (points) => {
        const cur = latestRef.current;
        if (!Array.isArray(points) || points.length === 0) return;
        const tail = points[points.length - 1];
        const hoverEvt = createAnnotateEvent({
          type: 'laser',
          questionId: cur.activeQuestionKey,
          strokeId: hoverStrokeIdRef.current,
          points,
          color: cur.laserColor,
          width: cur.activeSize.laserTailWidth,
          author: cur.author,
          meta: {
            laserRadius: cur.activeSize.laserRadius,
            size: cur.sizeId,
            nx: tail[0],
            ny: tail[1],
            globalLaser: true,
          },
        });
        postRemote({ ...hoverEvt, senderId: instanceIdRef.current });
      },
      onSpotlight: (pt) => {
        const cur = latestRef.current;
        const spotEvt = createAnnotateEvent({
          type: 'spotlight',
          questionId: cur.activeQuestionKey,
          author: cur.author,
          points: pt ? [pt] : [],
          meta: pt ? { active: true, radiusPx: SPOTLIGHT_RADIUS_PX } : { active: false },
        });
        postRemote({ ...spotEvt, senderId: instanceIdRef.current });
      },
    });

    engineRef.current = engine;
    engine.resize();
    engine.setStrokes(stateRef.current.strokesByQuestion[latestRef.current.activeQuestionKey] || []);

    const onWinResize = () => engine.resize();
    window.addEventListener('resize', onWinResize);

    let observer = null;
    if (typeof ResizeObserver === 'function') {
      observer = new ResizeObserver(() => engine.resize());
      if (document.documentElement) observer.observe(document.documentElement);
      if (contentRef?.current) observer.observe(contentRef.current);
    }

    return () => {
      window.removeEventListener('resize', onWinResize);
      observer?.disconnect();
      engine.destroy();
      if (engineRef.current === engine) engineRef.current = null;
    };
  }, [contentRef, postRemote]);

  // Gọi resize mỗi khi bật bút
  useEffect(() => {
    if (enabled) {
      engineRef.current?.resize();
    }
  }, [enabled]);

  // Kết nối BroadcastChannel('chemgames-annotate-v1') cho đồng bộ 2 cửa sổ / trình chiếu
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.BroadcastChannel !== 'function') return undefined;
    const bc = new window.BroadcastChannel(ANNOTATE_CHANNEL_NAME);
    channelRef.current = bc;
    bc.onmessage = (msg) => {
      const data = msg?.data;
      if (!data || data.senderId === instanceIdRef.current) return;
      handleIncomingRemoteEvent(data);
    };
    return () => {
      channelRef.current = null;
      bc.close();
    };
  }, [handleIncomingRemoteEvent]);

  // Giữ prop externalStroke tương thích với test / caller cũ
  useEffect(() => {
    if (!externalStroke || typeof externalStroke !== 'object') return;
    handleIncomingRemoteEvent(externalStroke);
  }, [externalStroke, handleIncomingRemoteEvent]);

  // Phát sự kiện Giơ tay / cho phép HS vẽ khi bấm nút từ App.jsx
  const prevRaiseTriggerRef = useRef(externalRaiseHandTrigger);
  useEffect(() => {
    if (!externalRaiseHandTrigger || externalRaiseHandTrigger === prevRaiseTriggerRef.current) return;
    prevRaiseTriggerRef.current = externalRaiseHandTrigger;
    const evt = createAnnotateEvent({
      type: 'raise_hand',
      questionId: activeQuestionKey,
      author: externalRaiseHandTrigger.author || author,
      meta: externalRaiseHandTrigger.meta,
    });
    emitAndApply(evt);
  }, [externalRaiseHandTrigger, activeQuestionKey, author, emitAndApply]);

  const prevAllowTriggerRef = useRef(externalAllowStudentDrawEvent);
  useEffect(() => {
    if (!externalAllowStudentDrawEvent || externalAllowStudentDrawEvent === prevAllowTriggerRef.current) return;
    prevAllowTriggerRef.current = externalAllowStudentDrawEvent;
    const evt = createAnnotateEvent({
      type: 'raise_hand',
      questionId: activeQuestionKey,
      author: 'teacher',
      meta: {
        active: Boolean(externalAllowStudentDrawEvent.active),
        allowStudentAnnotate: Boolean(externalAllowStudentDrawEvent.allowStudentAnnotate),
      },
    });
    emitAndApply(evt);
  }, [externalAllowStudentDrawEvent, activeQuestionKey, emitAndApply]);

  const currentStrokes = useMemo(
    () => state.strokesByQuestion[activeQuestionKey] || [],
    [state.strokesByQuestion, activeQuestionKey],
  );

  // Đồng bộ nét đã xong của câu hiện tại xuống lớp base (KHÔNG chạy khi đang di chuột)
  useEffect(() => {
    engineRef.current?.setStrokes(currentStrokes);
  }, [currentStrokes]);

  // Đổi công cụ, đổi câu hoặc tắt bút: hủy nét đang vẽ dở, tắt laser/spotlight cũ
  useEffect(() => {
    if (activeDrawMetaRef.current) {
      activeDrawMetaRef.current = null;
      activePointerIdRef.current = null;
      engineRef.current?.cancel();
    }
    erasePrevRef.current = null;
    erasedInDragRef.current.clear();

    if (!enabled || tool !== 'laser') {
      engineRef.current?.laserOff();
    }
    if (!enabled || tool !== 'spotlight') {
      if (localSpotActiveRef.current) {
        localSpotActiveRef.current = false;
        engineRef.current?.spotlight(null);
      }
    }
  }, [enabled, tool, activeQuestionKey]);

  // Khi đổi câu hỏi thì tắt spotlight (cả cục bộ lẫn từ xa) của câu trước
  const prevQuestionKeyRef = useRef(activeQuestionKey);
  useEffect(() => {
    if (prevQuestionKeyRef.current !== activeQuestionKey) {
      prevQuestionKeyRef.current = activeQuestionKey;
      if (localSpotActiveRef.current) {
        localSpotActiveRef.current = false;
        engineRef.current?.spotlight(null);
      } else {
        engineRef.current?.remoteSpotlight(null);
      }
    }
  }, [activeQuestionKey]);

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
      if (document.querySelector('dialog.lk-bang[open]')) return;
      if (isEditableEventTarget(e.target)) return;

      const key = String(e.key || '').toLowerCase();
      if (key === 'escape') {
        e.preventDefault();
        e.stopImmediatePropagation();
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
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [enabled, handleUndo, onToggleEnabled]);

  // Lắng nghe pointermove / pointerdown trên window khi bật Laser để chạy liên tục toàn màn hình (bỏ qua trên thanh bút)
  useEffect(() => {
    if (!enabled || tool !== 'laser' || typeof window === 'undefined') {
      return undefined;
    }

    const onWindowPointerDown = (e) => {
      if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;
      if (e.target?.closest?.('dialog.lk-bang[open]')) return;
      const inToolbar = Boolean(e.target?.closest?.('[data-testid="chem-annotate-toolbar"]'));
      if (inToolbar) return;

      activePointerIdRef.current = e.pointerId;
      const cur = latestRef.current;
      engineRef.current?.laserMove(e, {
        color: cur.laserColor,
        width: cur.activeSize.laserTailWidth,
        radius: cur.activeSize.laserRadius,
      });
    };

    const onWindowPointerMove = (e) => {
      if (e.target?.closest?.('dialog.lk-bang[open]')) return;
      const inToolbar = Boolean(e.target?.closest?.('[data-testid="chem-annotate-toolbar"]'));
      if (inToolbar) return;

      const cur = latestRef.current;
      const ok = shouldAcceptLaserMove({
        enabled: cur.enabled,
        tool: cur.tool,
        laserMode: cur.laserMode,
        pointerType: e.pointerType || 'mouse',
        activePointerId: activePointerIdRef.current,
        eventPointerId: e.pointerId,
      });
      if (!ok) return;

      engineRef.current?.laserMove(e, {
        color: cur.laserColor,
        width: cur.activeSize.laserTailWidth,
        radius: cur.activeSize.laserRadius,
      });
    };

    const onWindowPointerUp = (e) => {
      if (activePointerIdRef.current !== e.pointerId) return;
      activePointerIdRef.current = null;
      const cur = latestRef.current;
      if (cur.laserMode === 'hold' || e.pointerType !== 'mouse') {
        engineRef.current?.laserEnd();
      }
    };

    const onWindowMouseOut = (e) => {
      if (!e.relatedTarget) {
        activePointerIdRef.current = null;
        engineRef.current?.laserEnd();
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
  }, [enabled, tool]);

  const runEraseAtEvent = useCallback((nativeEv) => {
    const engine = engineRef.current;
    if (!engine) return;
    const { points, last } = engine.erasePath(nativeEv, erasePrevRef.current);
    erasePrevRef.current = last;
    if (!points.length) return;

    const rect = liveCanvasRef.current?.getBoundingClientRect?.();
    const dims = {
      width: rect?.width > 0 ? rect.width : (typeof window !== 'undefined' ? window.innerWidth || 1000 : 1000),
      height: rect?.height > 0 ? rect.height : (typeof window !== 'undefined' ? window.innerHeight || 800 : 800),
    };
    const qKey = latestRef.current.activeQuestionKey;
    const curAuthor = latestRef.current.author;
    let remaining = (stateRef.current.strokesByQuestion[qKey] || []).filter(
      (s) => !erasedInDragRef.current.has(s.strokeId),
    );

    for (const pt of points) {
      if (!remaining.length) break;
      const hitId = findHitStrokeId(remaining, pt, dims);
      if (hitId && !erasedInDragRef.current.has(hitId)) {
        erasedInDragRef.current.add(hitId);
        remaining = remaining.filter((s) => s.strokeId !== hitId);
        emitAndApply(createAnnotateEvent({
          type: 'erase',
          questionId: qKey,
          author: curAuthor,
          points: [pt],
          meta: { targetStrokeId: hitId },
        }));
      }
    }
  }, [emitAndApply]);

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

    if (tool === 'erase') {
      erasePrevRef.current = null;
      erasedInDragRef.current.clear();
      runEraseAtEvent(e.nativeEvent);
      return;
    }

    if (tool === 'spotlight') {
      localSpotActiveRef.current = true;
      engineRef.current?.spotlight(e.nativeEvent, SPOTLIGHT_RADIUS_PX);
      return;
    }

    const strokeWidth = tool === 'highlight' ? activeSize.highlightWidth : activeSize.penWidth;
    activeDrawMetaRef.current = {
      type: tool,
      color: penColor,
      width: strokeWidth,
      questionId: activeQuestionKey,
    };
    engineRef.current?.start(tool, { color: penColor, width: strokeWidth }, e.nativeEvent);
  };

  const handlePointerMove = (e) => {
    if (!enabled || tool === 'laser') return;

    if (tool === 'spotlight') {
      if (activePointerIdRef.current === e.pointerId || e.pointerType === 'mouse') {
        localSpotActiveRef.current = true;
        engineRef.current?.spotlight(e.nativeEvent, SPOTLIGHT_RADIUS_PX);
      }
      return;
    }

    if (activePointerIdRef.current !== e.pointerId) return;

    if (tool === 'erase') {
      runEraseAtEvent(e.nativeEvent);
      return;
    }

    if (!activeDrawMetaRef.current) return;
    engineRef.current?.move(e.nativeEvent);
  };

  const finalizeActiveStroke = (e) => {
    if (tool === 'laser') return;
    if (activePointerIdRef.current !== e.pointerId) return;
    e.currentTarget?.releasePointerCapture?.(e.pointerId);
    activePointerIdRef.current = null;

    if (tool === 'erase') {
      erasePrevRef.current = null;
      erasedInDragRef.current.clear();
      return;
    }

    if (tool === 'spotlight') {
      if (e.pointerType !== 'mouse') {
        localSpotActiveRef.current = false;
        engineRef.current?.spotlight(null);
      }
      return;
    }

    const drawMeta = activeDrawMetaRef.current;
    activeDrawMetaRef.current = null;
    const finished = engineRef.current?.end();
    if (drawMeta && finished?.points?.length) {
      emitAndApply(createAnnotateEvent({
        type: drawMeta.type,
        questionId: drawMeta.questionId,
        points: finished.points,
        color: drawMeta.color,
        width: drawMeta.width,
        author,
        meta: finished.meta,
      }));
    }
  };

  const handlePointerLeave = (e) => {
    if (!enabled) return;
    if (tool === 'spotlight' && e.pointerType === 'mouse') {
      if (localSpotActiveRef.current) {
        localSpotActiveRef.current = false;
        engineRef.current?.spotlight(null);
      }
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

  const liveCursor = useMemo(() => {
    if (!enabled) return undefined;
    return annotateCursor(tool, {
      color: tool === 'laser' ? laserColor : penColor,
      width: tool === 'highlight' ? activeSize.highlightWidth : activeSize.penWidth,
      radius: activeSize.laserRadius,
    });
  }, [enabled, tool, laserColor, penColor, activeSize]);

  const canvasZClass = elevated ? 'z-[55]' : 'z-40';
  const toolbarZClass = elevated ? 'z-[58]' : 'z-[45]';

  return (
    <>
      <canvas
        ref={baseCanvasRef}
        aria-hidden="true"
        style={{ pointerEvents: 'none' }}
        className={`fixed inset-0 w-screen h-screen ${canvasZClass}`}
      />
      <canvas
        ref={liveCanvasRef}
        data-testid="chem-annotate-canvas"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finalizeActiveStroke}
        onPointerCancel={finalizeActiveStroke}
        onPointerLeave={handlePointerLeave}
        style={{
          pointerEvents: enabled ? 'auto' : 'none',
          touchAction: enabled ? 'none' : 'auto',
          cursor: liveCursor,
        }}
        className={`fixed inset-0 w-screen h-screen ${canvasZClass}`}
      />

      {enabled && (
        <div
          data-testid="chem-annotate-toolbar"
          style={{
            transform: `translate3d(${toolbarOffset.x}px, ${toolbarOffset.y}px, 0)`,
          }}
          className={`no-print fixed bottom-4 right-4 ${toolbarZClass} bg-[#1B263B]/95 backdrop-blur text-white rounded-2xl border border-white/20 shadow-2xl p-2.5 max-w-[calc(100vw-2rem)] space-y-2 text-xs`}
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
});

export default ChemAnnotateOverlay;
