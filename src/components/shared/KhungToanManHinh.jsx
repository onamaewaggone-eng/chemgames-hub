import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Maximize2, Minimize2, PenTool } from '../Icons';
import { useIsStudentView, useTeacherSessionInfo } from '../../utils/worksheetContext';

const ZOOM_LEVELS = [100, 125, 150];
const ZOOM_STORAGE_KEY = 'chemgames_theory_fullscreen_zoom';

let memoryZoomLevel = 125;

export function readSessionZoomLevel() {
  if (typeof window !== 'undefined') {
    try {
      const saved = Number(window.sessionStorage?.getItem(ZOOM_STORAGE_KEY));
      if (ZOOM_LEVELS.includes(saved)) {
        memoryZoomLevel = saved;
        return saved;
      }
    } catch {
      /* ignore storage errors */
    }
  }
  return memoryZoomLevel;
}

export function writeSessionZoomLevel(level) {
  const safe = ZOOM_LEVELS.includes(level) ? level : 125;
  memoryZoomLevel = safe;
  if (typeof window !== 'undefined') {
    try {
      window.sessionStorage?.setItem(ZOOM_STORAGE_KEY, String(safe));
    } catch {
      /* ignore storage errors */
    }
  }
  return safe;
}

export function resetSessionZoomForTests() {
  memoryZoomLevel = 125;
  if (typeof window !== 'undefined') {
    try {
      window.sessionStorage?.removeItem(ZOOM_STORAGE_KEY);
    } catch {
      /* ignore */
    }
  }
}

export function useCanShowTheoryFullscreen(teacherModeProp = undefined, isTeacherProp = undefined) {
  const isStudentView = useIsStudentView();
  const teacherSession = useTeacherSessionInfo();
  if (isStudentView) return false;
  if (typeof teacherModeProp === 'boolean' || typeof isTeacherProp === 'boolean') {
    return Boolean(teacherModeProp || isTeacherProp || teacherSession?.isTeacher || teacherSession?.teacherMode);
  }
  return Boolean(teacherSession?.teacherMode || teacherSession?.isTeacher);
}

/**
 * Nút bật chế độ Toàn màn hình cho lý thuyết (chỉ hiện ở chế độ giáo viên).
 */
export function NutToanManHinh({
  onClick,
  tone = 'dark', // 'dark' (trên thanh tab nền tối / header modal) | 'light' (trên thanh trắng)
  className = '',
  testId = 'theory-fullscreen-btn',
  teacherMode,
  isTeacher,
}) {
  const canShow = useCanShowTheoryFullscreen(teacherMode, isTeacher);
  if (!canShow) return null;

  const toneCls =
    tone === 'dark'
      ? 'bg-white/15 hover:bg-white/25 text-white border border-white/20'
      : 'bg-slate-100 hover:bg-slate-200 text-[#1B263B] border border-slate-300';

  return (
    <button
      type="button"
      data-testid={testId}
      aria-label="Xem lý thuyết toàn màn hình"
      title="Xem lý thuyết toàn màn hình"
      onClick={onClick}
      className={`min-h-[44px] px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition shrink-0 ${toneCls} ${className}`}
    >
      <Maximize2 className="w-4 h-4 shrink-0" />
      <span>Toàn màn hình</span>
    </button>
  );
}

/**
 * Thanh trên gọn 1 hàng khi đang xem lý thuyết toàn màn hình.
 */
export function ThanhToanManHinh({
  title = 'Lý thuyết',
  zoomLevel = 125,
  onZoomChange,
  hasLessonNav = false,
  hasPrevLesson = false,
  hasNextLesson = false,
  onPrevLesson,
  onNextLesson,
  onExit,
  annotateEnabled = false,
  canUseAnnotate = false,
  onToggleAnnotate,
}) {
  const zoomIdx = Math.max(0, ZOOM_LEVELS.indexOf(zoomLevel));
  const canZoomOut = zoomIdx > 0;
  const canZoomIn = zoomIdx < ZOOM_LEVELS.length - 1;

  return (
    <div
      data-testid="khung-tmh-toolbar"
      className="no-print w-full bg-[#1B263B] text-white border-b border-slate-700 px-3 sm:px-5 py-2 flex flex-wrap items-center justify-between gap-2 shrink-0"
    >
      <div className="min-w-0 flex-1 basis-[180px] flex items-center gap-2">
        <span
          data-testid="khung-tmh-title"
          className="font-bold text-sm sm:text-base leading-snug truncate"
          title={title}
        >
          {title}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-1.5 max-w-full">
        {hasLessonNav && (
          <div className="inline-flex items-center gap-1">
            <button
              type="button"
              data-testid="khung-tmh-prev-lesson"
              aria-label="Bài trước"
              disabled={!hasPrevLesson}
              onClick={onPrevLesson}
              className="min-h-[44px] px-2.5 sm:px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold bg-white/12 hover:bg-white/22 disabled:opacity-40 disabled:cursor-not-allowed text-white cursor-pointer transition whitespace-nowrap"
            >
              Bài trước
            </button>
            <button
              type="button"
              data-testid="khung-tmh-next-lesson"
              aria-label="Bài sau"
              disabled={!hasNextLesson}
              onClick={onNextLesson}
              className="min-h-[44px] px-2.5 sm:px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold bg-white/12 hover:bg-white/22 disabled:opacity-40 disabled:cursor-not-allowed text-white cursor-pointer transition whitespace-nowrap"
            >
              Bài sau
            </button>
          </div>
        )}

        <div
          className="inline-flex items-center bg-white/10 rounded-xl border border-white/15 overflow-hidden"
          role="group"
          aria-label="Cỡ chữ"
        >
          <button
            type="button"
            data-testid="khung-tmh-zoom-out"
            aria-label="Giảm cỡ chữ"
            disabled={!canZoomOut}
            onClick={() => canZoomOut && onZoomChange?.(ZOOM_LEVELS[zoomIdx - 1])}
            className="min-h-[44px] min-w-[40px] sm:min-w-[44px] px-2 text-sm font-bold text-white hover:bg-white/15 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition"
          >
            A−
          </button>
          <span
            data-testid="khung-tmh-zoom-value"
            className="px-1.5 sm:px-2 text-xs sm:text-sm font-bold tabular-nums text-amber-300 select-none"
          >
            {zoomLevel}%
          </span>
          <button
            type="button"
            data-testid="khung-tmh-zoom-in"
            aria-label="Tăng cỡ chữ"
            disabled={!canZoomIn}
            onClick={() => canZoomIn && onZoomChange?.(ZOOM_LEVELS[zoomIdx + 1])}
            className="min-h-[44px] min-w-[40px] sm:min-w-[44px] px-2 text-sm font-bold text-white hover:bg-white/15 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition"
          >
            A+
          </button>
        </div>

        {canUseAnnotate && typeof onToggleAnnotate === 'function' && (
          <button
            type="button"
            data-testid="khung-tmh-annotate-btn"
            aria-label={annotateEnabled ? 'Tắt bút giảng bài' : 'Bật bút giảng bài'}
            onClick={() => onToggleAnnotate()}
            className={`min-h-[44px] px-2.5 sm:px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer transition whitespace-nowrap ${
              annotateEnabled
                ? 'bg-[#C93C1B] text-white'
                : 'bg-white/15 hover:bg-white/25 text-white'
            }`}
          >
            <PenTool className="w-4 h-4 shrink-0" />
            <span>Bút giảng bài</span>
          </button>
        )}

        <button
          type="button"
          data-testid="khung-tmh-exit-btn"
          aria-label="Thu nhỏ khỏi toàn màn hình"
          onClick={onExit}
          className="min-h-[44px] px-2.5 sm:px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold bg-amber-400 hover:bg-amber-300 text-[#1B263B] inline-flex items-center gap-1.5 cursor-pointer transition whitespace-nowrap"
        >
          <Minimize2 className="w-4 h-4 shrink-0" />
          <span>Thu nhỏ</span>
        </button>
      </div>
    </div>
  );
}

/**
 * Hook quản lý trạng thái Toàn màn hình dùng chung cho cả KhungToanManHinh và KhoKienThuc modal:
 * - Gọi document.documentElement.requestFullscreen() (không gọi lên phần tử con để Bút giảng bài luôn hiển thị).
 * - Khi trình duyệt từ chối hoặc không hỗ trợ (iPhone), vẫn phủ kín cửa sổ mà không báo lỗi.
 * - Đồng bộ với sự kiện fullscreenchange.
 * - Xử lý Esc theo đúng thứ tự: Bút giảng bài tắt trước -> Thu nhỏ toàn màn hình -> (đóng modal nếu có).
 * - Tự thoát toàn màn hình khi đổi trò chơi hoặc unmount.
 */
export function useToanManHinh({
  isOpen = false,
  onOpenChange,
  scrollRef = null,
} = {}) {
  const teacherSession = useTeacherSessionInfo();
  const [internalOpen, setInternalOpen] = useState(false);
  const controlled = typeof onOpenChange === 'function';
  const isFullscreen = controlled ? Boolean(isOpen) : internalOpen;

  const [zoomLevel, setZoomLevel] = useState(() => readSessionZoomLevel());
  const requestedNativeRef = useRef(false);
  const isFullscreenRef = useRef(isFullscreen);
  isFullscreenRef.current = isFullscreen;

  const annotateEnabledRef = useRef(Boolean(teacherSession?.annotateEnabled));
  annotateEnabledRef.current = Boolean(teacherSession?.annotateEnabled);

  const setOpenSafe = useCallback(
    (next) => {
      if (controlled) {
        onOpenChange(next);
      } else {
        setInternalOpen(next);
      }
    },
    [controlled, onOpenChange],
  );

  const handleZoomChange = useCallback((nextLevel) => {
    const safe = writeSessionZoomLevel(nextLevel);
    setZoomLevel(safe);
  }, []);

  const requestNativeFullscreen = useCallback(() => {
    if (typeof document === 'undefined') return;
    const rootEl = document.documentElement;
    if (rootEl && typeof rootEl.requestFullscreen === 'function' && !document.fullscreenElement) {
      try {
        const p = rootEl.requestFullscreen();
        requestedNativeRef.current = true;
        if (p && typeof p.catch === 'function') {
          p.catch(() => {
            requestedNativeRef.current = false;
          });
        }
      } catch {
        requestedNativeRef.current = false;
      }
    }
  }, []);

  const exitNativeFullscreen = useCallback(() => {
    requestedNativeRef.current = false;
    if (typeof document !== 'undefined' && document.fullscreenElement && typeof document.exitFullscreen === 'function') {
      try {
        const p = document.exitFullscreen();
        if (p && typeof p.catch === 'function') {
          p.catch(() => {});
        }
      } catch {
        /* ignore */
      }
    }
  }, []);

  const enterFullscreen = useCallback(() => {
    setZoomLevel(readSessionZoomLevel());
    setOpenSafe(true);
    requestNativeFullscreen();
  }, [setOpenSafe, requestNativeFullscreen]);

  const exitFullscreen = useCallback(() => {
    setOpenSafe(false);
    exitNativeFullscreen();
  }, [setOpenSafe, exitNativeFullscreen]);

  // Đồng bộ chế độ controlled (khi isOpen chuyển từ false -> true hoặc true -> false từ nút ngoài KhungToanManHinh)
  const prevControlledFsRef = useRef(isFullscreen);
  useEffect(() => {
    const prev = prevControlledFsRef.current;
    prevControlledFsRef.current = isFullscreen;
    if (!prev && isFullscreen) {
      setZoomLevel(readSessionZoomLevel());
      if (!requestedNativeRef.current) {
        requestNativeFullscreen();
      }
    } else if (prev && !isFullscreen) {
      exitNativeFullscreen();
    }
  }, [isFullscreen, requestNativeFullscreen, exitNativeFullscreen]);

  // Thông báo lên AppShell để nâng z-index cho Bút giảng bài và Hộp thoại mở từ đây
  const notifyApp = teacherSession?.onFullscreenTheoryChange;
  useEffect(() => {
    if (!isFullscreen || typeof notifyApp !== 'function') return undefined;
    notifyApp(true);
    return () => notifyApp(false);
  }, [isFullscreen, notifyApp]);

  // Khóa cuộn nền body khi phủ kín cửa sổ (chỉ tác động khi không có modal ngoài khóa sẵn)
  useEffect(() => {
    if (!isFullscreen || typeof document === 'undefined') return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isFullscreen]);

  // Nghe fullscreenchange để đồng bộ khi người dùng thoát toàn màn hình trình duyệt
  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    const onFsChange = () => {
      if (!document.fullscreenElement && isFullscreenRef.current && requestedNativeRef.current) {
        requestedNativeRef.current = false;
        setOpenSafe(false);
      }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, [setOpenSafe]);

  // Phím Esc: nếu bút đang bật thì để bút xử lý trước; nếu bút tắt thì thu nhỏ toàn màn hình và chặn lan xuống modal
  useEffect(() => {
    if (!isFullscreen || typeof window === 'undefined') return undefined;
    const onKeyDown = (e) => {
      if (e.key !== 'Escape') return;
      if (document.querySelector('dialog.lk-bang[open]')) return;
      if (annotateEnabledRef.current) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      exitFullscreen();
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [isFullscreen, exitFullscreen]);

  // Chuyển trò chơi -> tự thoát toàn màn hình
  const activeGame = teacherSession?.activeGame;
  const prevActiveGameRef = useRef(activeGame);
  useEffect(() => {
    if (prevActiveGameRef.current !== activeGame) {
      prevActiveGameRef.current = activeGame;
      if (isFullscreenRef.current) {
        exitFullscreen();
      }
    }
  }, [activeGame, exitFullscreen]);

  // Unmount -> tự thoát toàn màn hình trình duyệt nếu đang bật
  useEffect(() => {
    return () => {
      if (isFullscreenRef.current && typeof document !== 'undefined' && document.fullscreenElement) {
        if (typeof document.exitFullscreen === 'function') {
          try {
            const p = document.exitFullscreen();
            if (p && typeof p.catch === 'function') p.catch(() => {});
          } catch {
            /* ignore */
          }
        }
      }
    };
  }, []);

  const scrollToTop = useCallback(() => {
    scrollRef?.current?.scrollTo?.({ top: 0, behavior: 'auto' });
  }, [scrollRef]);

  return {
    isFullscreen,
    zoomLevel,
    setZoomLevel: handleZoomChange,
    enterFullscreen,
    exitFullscreen,
    scrollToTop,
    annotateEnabled: Boolean(teacherSession?.annotateEnabled),
    canUseAnnotate: Boolean(teacherSession?.canUseAnnotate),
    onToggleAnnotate: teacherSession?.onToggleAnnotate,
  };
}

/**
 * Component bọc quanh phần lý thuyết:
 * Giữ nguyên cây DOM con khi bật/tắt toàn màn hình để không mất trạng thái (bài mở, tab, từ khóa, lời giải, vị trí cuộn).
 */
export default function KhungToanManHinh({
  isOpen,
  onOpenChange,
  title = 'Lý thuyết',
  hasLessonNav = false,
  hasPrevLesson = false,
  hasNextLesson = false,
  onPrevLesson,
  onNextLesson,
  className = '',
  testId = 'khung-toan-man-hinh',
  children,
}) {
  const scrollRef = useRef(null);
  const {
    isFullscreen,
    zoomLevel,
    setZoomLevel,
    exitFullscreen,
    scrollToTop,
    annotateEnabled,
    canUseAnnotate,
    onToggleAnnotate,
  } = useToanManHinh({
    isOpen,
    onOpenChange,
    scrollRef,
  });

  const handlePrev = () => {
    onPrevLesson?.();
    scrollToTop();
  };

  const handleNext = () => {
    onNextLesson?.();
    scrollToTop();
  };

  return (
    <div
      data-testid={testId}
      data-fullscreen={isFullscreen ? 'true' : 'false'}
      className={
        isFullscreen
          ? 'khung-tmh-overlay !m-0 fixed inset-0 z-50 bg-[#F4F6F9] flex flex-col overflow-hidden rounded-none'
          : className
      }
    >
      {isFullscreen && (
        <ThanhToanManHinh
          title={title}
          zoomLevel={zoomLevel}
          onZoomChange={setZoomLevel}
          hasLessonNav={hasLessonNav}
          hasPrevLesson={hasPrevLesson}
          hasNextLesson={hasNextLesson}
          onPrevLesson={handlePrev}
          onNextLesson={handleNext}
          onExit={exitFullscreen}
          annotateEnabled={annotateEnabled}
          canUseAnnotate={canUseAnnotate}
          onToggleAnnotate={onToggleAnnotate}
        />
      )}
      <div
        ref={scrollRef}
        data-testid={`${testId}-scroll`}
        className={
          isFullscreen
            ? 'khung-tmh-scroll flex-1 overflow-y-auto overflow-x-hidden p-4 sm:p-6'
            : ''
        }
      >
        <div
          data-testid={`${testId}-content`}
          data-zoom={isFullscreen ? String(zoomLevel) : '100'}
          className={isFullscreen ? 'khung-tmh-content w-full max-w-none' : ''}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
