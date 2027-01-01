import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

import App from '../App';
import ChemAnnotateOverlay from '../components/ChemAnnotateOverlay';
import {
  ANNOTATE_CHANNEL_NAME,
  ANNOTATE_COLORS,
  ANNOTATE_SIZE_PRESETS,
  LASER_MODE_OPTIONS,
  LASER_TTL_MS,
  applyAnnotateEvent,
  computeHiDpiCanvasSize,
  createAnnotateEvent,
  createInitialAnnotateState,
  denormalizePoint,
  findHitStrokeId,
  getAnnotateSizePreset,
  isEditableEventTarget,
  normalizePoint,
  pruneExpiredLasers,
  pruneHoverLaserSamples,
  pushHoverLaserSample,
  shouldAcceptLaserMove,
} from '../utils/annotateStore';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const LATEX_RE = /\\frac|\\rightarrow|\\text|\$(?!\{)[^$\n]+\$/;

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
    clear: () => map.clear(),
  };
}

function withSimulatedWindow({ search = '' }, fn) {
  const hadWin = Object.prototype.hasOwnProperty.call(globalThis, 'window');
  const prevWin = globalThis.window;
  globalThis.window = {
    location: { origin: 'https://chemgames.local', pathname: '/', search, hash: '', href: `https://chemgames.local/${search}` },
    sessionStorage: createMemoryStorage(),
    localStorage: createMemoryStorage(),
    history: { replaceState: vi.fn(), pushState: vi.fn() },
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  };
  try {
    return fn();
  } finally {
    if (hadWin) globalThis.window = prevWin;
    else delete globalThis.window;
  }
}

describe('Giai đoạn 2 – Công cụ Bút vẽ, Laser Pointer & Đồng bộ 2 chiều (ChemAnnotateOverlay)', () => {
  it('1. Chuẩn hóa & Giải chuẩn hóa tọa độ (0–1) chính xác theo scrollWidth × scrollHeight và devicePixelRatio', () => {
    const box = { left: 100, top: 50, scrollWidth: 1000, scrollHeight: 800, scrollLeft: 0, scrollTop: 200 };
    const [nx, ny] = normalizePoint(600, 250, box);
    expect(nx).toBeCloseTo(0.5, 4);
    expect(ny).toBeCloseTo(0.5, 4); // (250 - 50 + 200) / 800 = 0.5

    // Clamp an toàn khi chạm vượt ngoài rìa
    expect(normalizePoint(-50, 5000, box)).toEqual([0, 1]);

    // Phóng to / thu nhỏ màn hình giữ đúng tỷ lệ tương đối của chữ/công thức
    expect(denormalizePoint(nx, ny, 1600, 1200)).toEqual([800, 600]);
    expect(denormalizePoint(0.25, 0.75, 360, 740)).toEqual([90, 555]);

    // HiDPI / Retina 2K buffer
    expect(computeHiDpiCanvasSize(800, 500, 2)).toEqual({
      cssWidth: 800,
      cssHeight: 500,
      pixelWidth: 1600,
      pixelHeight: 1000,
      dpr: 2,
    });
  });

  it('2. Neo nét vẽ theo questionId, tẩy từng nét (erase), undo, clear và tự mờ Laser sau 1,8s', () => {
    let state = createInitialAnnotateState();

    // Vẽ 2 nét trên câu hỏi drl_10_1
    const s1 = createAnnotateEvent({
      type: 'pen',
      questionId: 'drl_10_1',
      strokeId: 'stk_1',
      points: [[0.1, 0.2], [0.4, 0.2]],
      color: ANNOTATE_COLORS[0].hex,
      width: 2.5,
      author: 'teacher',
    });
    const s2 = createAnnotateEvent({
      type: 'highlight',
      questionId: 'drl_10_1',
      strokeId: 'stk_2',
      points: [[0.1, 0.6], [0.8, 0.6]],
      color: ANNOTATE_COLORS[3].hex,
      width: 18,
      author: 'teacher',
    });
    state = applyAnnotateEvent(state, s1);
    state = applyAnnotateEvent(state, s2);

    // Chuyển sang câu drl_10_2 vẽ thêm nét mới -> câu cũ drl_10_1 vẫn giữ nguyên 2 nét
    const s3 = createAnnotateEvent({
      type: 'pen',
      questionId: 'drl_10_2',
      strokeId: 'stk_3',
      points: [[0.5, 0.5], [0.7, 0.7]],
      author: 'teacher',
    });
    state = applyAnnotateEvent(state, s3);

    expect(state.strokesByQuestion.drl_10_1).toHaveLength(2);
    expect(state.strokesByQuestion.drl_10_2).toHaveLength(1);

    // Hit-test cục tẩy trúng chính xác nét stk_1, xóa nét stk_1 nhưng giữ lại stk_2
    const hitId = findHitStrokeId(state.strokesByQuestion.drl_10_1, [0.25, 0.205], { width: 1000, height: 800 });
    expect(hitId).toBe('stk_1');
    expect(findHitStrokeId(state.strokesByQuestion.drl_10_1, [0.5, 0.9], { width: 1000, height: 800 })).toBeNull();

    state = applyAnnotateEvent(state, createAnnotateEvent({
      type: 'erase',
      questionId: 'drl_10_1',
      meta: { targetStrokeId: hitId },
    }));
    expect(state.strokesByQuestion.drl_10_1.map((s) => s.strokeId)).toEqual(['stk_2']);

    // Undo trên drl_10_1 gỡ nốt stk_2
    state = applyAnnotateEvent(state, createAnnotateEvent({
      type: 'undo',
      questionId: 'drl_10_1',
      author: 'teacher',
    }));
    expect(state.strokesByQuestion.drl_10_1).toHaveLength(0);
    // drl_10_2 vẫn còn nguyên!
    expect(state.strokesByQuestion.drl_10_2).toHaveLength(1);

    // Clear chỉ xóa câu đang xét
    state = applyAnnotateEvent(state, s1);
    state = applyAnnotateEvent(state, createAnnotateEvent({
      type: 'spotlight',
      questionId: 'drl_10_1',
      points: [[0.5, 0.5]],
      meta: { active: true },
    }));
    expect(state.spotlightsByQuestion.drl_10_1).toBeTruthy();

    state = applyAnnotateEvent(state, createAnnotateEvent({ type: 'clear', questionId: 'drl_10_1' }));
    expect(state.strokesByQuestion.drl_10_1).toEqual([]);
    expect(state.spotlightsByQuestion.drl_10_1).toBeUndefined();
    expect(state.strokesByQuestion.drl_10_2).toHaveLength(1);

    // Laser tự mờ và bị loại sau LASER_TTL_MS (~1800ms)
    const t0 = 1_000_000;
    const laserEvt = createAnnotateEvent({
      type: 'laser',
      questionId: 'drl_10_1',
      strokeId: 'las_1',
      points: [[0.2, 0.3], [0.3, 0.35]],
      ts: t0,
    });
    state = applyAnnotateEvent(state, laserEvt);
    expect(pruneExpiredLasers(state.lasers, t0 + 1000, LASER_TTL_MS)).toHaveLength(1);
    expect(pruneExpiredLasers(state.lasers, t0 + LASER_TTL_MS, LASER_TTL_MS)).toHaveLength(0);

    // Đồng bộ trạng thái Giơ tay + cho phép học sinh vẽ
    state = applyAnnotateEvent(state, createAnnotateEvent({
      type: 'raise_hand',
      questionId: 'drl_10_1',
      author: 'student',
      meta: { active: true, allowStudentAnnotate: true },
    }));
    expect(state.raisedHand?.active).toBe(true);
    expect(state.raisedHand?.allowStudentAnnotate).toBe(true);
    expect(ANNOTATE_CHANNEL_NAME).toBe('chemgames-annotate-v1');
  });

  it('3. Bỏ qua phím tắt (L, P, H, S, E, Ctrl+Z) khi người dùng đang focus vào ô nhập liệu', () => {
    expect(isEditableEventTarget({ tagName: 'INPUT' })).toBe(true);
    expect(isEditableEventTarget({ tagName: 'textarea' })).toBe(true);
    expect(isEditableEventTarget({ tagName: 'SELECT' })).toBe(true);
    expect(isEditableEventTarget({ tagName: 'DIV', isContentEditable: true })).toBe(true);
    expect(isEditableEventTarget({ tagName: 'SPAN', closest: () => ({ tagName: 'INPUT' }) })).toBe(true);

    expect(isEditableEventTarget({ tagName: 'BUTTON', closest: () => null })).toBe(false);
    expect(isEditableEventTarget({ tagName: 'BODY', closest: () => null })).toBe(false);
    expect(isEditableEventTarget(null)).toBe(false);
  });

  it('4. Render ChemAnnotateOverlay (pointer-events none/auto, toolbar 5 công cụ) & tích hợp nút Bút giảng bài + Giơ tay vào App.jsx', () => {
    const offHtml = renderToStaticMarkup(
      React.createElement(ChemAnnotateOverlay, {
        contentRef: { current: null },
        questionId: 'drl_10_1',
        enabled: false,
      }),
    );
    expect(offHtml).toContain('data-testid="chem-annotate-canvas"');
    expect(offHtml).toContain('pointer-events:none');
    expect(offHtml).not.toContain('data-testid="chem-annotate-toolbar"');

    const onHtml = renderToStaticMarkup(
      React.createElement(ChemAnnotateOverlay, {
        contentRef: { current: null },
        questionId: 'drl_10_1',
        enabled: true,
      }),
    );
    expect(onHtml).toContain('pointer-events:auto');
    expect(onHtml).toContain('touch-action:none');
    expect(onHtml).toContain('fixed inset-0 w-screen h-screen z-40');
    expect(onHtml).toContain('data-testid="chem-annotate-toolbar"');
    expect(onHtml).toContain('z-[45]');
    expect(onHtml).toContain('[L]');
    expect(onHtml).toContain('[P]');
    expect(onHtml).toContain('[H]');
    expect(onHtml).toContain('[S]');
    expect(onHtml).toContain('[E]');
    expect(onHtml).toContain('Hoàn tác');
    expect(onHtml).toContain('Xóa tất cả');
    expect(onHtml).not.toMatch(LATEX_RE);

    // Kiểm tra nút Bút giảng bài trên thanh công cụ & nút Giơ tay ở phía học sinh trong App.jsx
    const teacherHomeHtml = withSimulatedWindow({ search: '?teacher=1' }, () => renderToStaticMarkup(React.createElement(App)));
    expect(teacherHomeHtml).toContain('data-testid="toggle-annotate-btn"');
    expect(teacherHomeHtml).toContain('Bút giảng bài');

    const studentGameHtml = withSimulatedWindow({ search: '?guest=1&game=drill' }, () => (
      renderToStaticMarkup(React.createElement(App, {
        initialAccess: { role: 'student', isScopedStudent: true, allowedGame: 'drill', lockedGrade: 10 },
      }))
    ));
    expect(studentGameHtml).toContain('data-testid="raise-hand-btn"');
    expect(studentGameHtml).toContain('Giơ tay / Cần hỗ trợ');

    // Kiểm tra nguồn BroadcastChannel & onEmitStroke / externalStroke đã nối sẵn trong App.jsx
    const appCode = readFileSync(resolve(ROOT, 'src/App.jsx'), 'utf8');
    expect(appCode).toContain('ChemAnnotateOverlay');
    expect(appCode).toContain('onEmitStroke={onAnnotateEmit}');
    expect(appCode).toContain('externalStroke={externalAnnotateStroke}');
    expect(appCode).toContain('useActiveQuestionId');
  });

  it('5. Chế độ Laser "Theo chuột" (hover không cần pointerdown), chuyển sang "Nhấn giữ" & lắng nghe toàn màn hình', () => {
    expect(LASER_MODE_OPTIONS).toEqual([
      { id: 'hover', label: 'Theo chuột' },
      { id: 'hold', label: 'Nhấn giữ' },
    ]);

    // Mặc định "Theo chuột": di chuyển chuột (pointermove khi activePointerId = null) vẫn kích hoạt Laser
    expect(
      shouldAcceptLaserMove({
        enabled: true,
        tool: 'laser',
        laserMode: 'hover',
        pointerType: 'mouse',
        activePointerId: null,
        eventPointerId: 1,
      }),
    ).toBe(true);

    // Chế độ "Nhấn giữ": không nhấn pointerdown -> pointermove không kích hoạt Laser
    expect(
      shouldAcceptLaserMove({
        enabled: true,
        tool: 'laser',
        laserMode: 'hold',
        pointerType: 'mouse',
        activePointerId: null,
        eventPointerId: 1,
      }),
    ).toBe(false);

    // Chế độ "Nhấn giữ": khi đang giữ chuột/bút (activePointerId khớp) -> kích hoạt bình thường
    expect(
      shouldAcceptLaserMove({
        enabled: true,
        tool: 'laser',
        laserMode: 'hold',
        pointerType: 'mouse',
        activePointerId: 2,
        eventPointerId: 2,
      }),
    ).toBe(true);

    // Cảm ứng (touch) trong mode hover vẫn cần chạm giữ
    expect(
      shouldAcceptLaserMove({
        enabled: true,
        tool: 'laser',
        laserMode: 'hover',
        pointerType: 'touch',
        activePointerId: null,
        eventPointerId: 3,
      }),
    ).toBe(false);

    // Tắt overlay hoặc khác công cụ Laser -> bỏ qua
    expect(shouldAcceptLaserMove({ enabled: false, tool: 'laser', laserMode: 'hover' })).toBe(false);
    expect(shouldAcceptLaserMove({ enabled: true, tool: 'pen', laserMode: 'hover' })).toBe(false);

    // Đuôi Laser hover tự mờ từng điểm theo LASER_TTL_MS (~1,6s)
    const t0 = 2_000_000;
    let samples = [];
    samples = pushHoverLaserSample(samples, [0.1, 0.1], t0);
    samples = pushHoverLaserSample(samples, [0.3, 0.25], t0 + 500);
    samples = pushHoverLaserSample(samples, [0.6, 0.45], t0 + 1700);
    expect(samples).toHaveLength(2); // Điểm t0 đã hết hạn 1600ms, giữ lại điểm +500ms & +1700ms
    expect(pruneHoverLaserSamples(samples, t0 + 500 + LASER_TTL_MS, LASER_TTL_MS)).toHaveLength(1);

    // UI Laser Hover dùng con trỏ chấm sáng SVG từ annotateCursor và hiển thị nút "Theo chuột" / "Nhấn giữ"
    const hoverHtml = renderToStaticMarkup(
      React.createElement(ChemAnnotateOverlay, {
        enabled: true,
        defaultTool: 'laser',
        defaultLaserMode: 'hover',
        defaultSizeId: 'md',
      }),
    );
    expect(hoverHtml).toContain('data:image/svg+xml');
    expect(hoverHtml).not.toContain('cursor-crosshair');
    expect(hoverHtml).not.toContain('cursor-none');
    expect(hoverHtml).toContain('data-testid="annotate-laser-mode-hover"');
    expect(hoverHtml).toContain('data-testid="annotate-laser-mode-hold"');
    expect(hoverHtml).toContain('Theo chuột');
    expect(hoverHtml).toContain('Nhấn giữ');
    expect(hoverHtml).not.toMatch(LATEX_RE);

    // UI Laser "Nhấn giữ" dùng con trỏ chấm sáng SVG (không còn cursor-crosshair)
    const holdHtml = renderToStaticMarkup(
      React.createElement(ChemAnnotateOverlay, {
        enabled: true,
        defaultTool: 'laser',
        defaultLaserMode: 'hold',
      }),
    );
    expect(holdHtml).toContain('data:image/svg+xml');
    expect(holdHtml).not.toContain('cursor-crosshair');
    expect(holdHtml).not.toContain('cursor:none');

    // Lắng nghe sự kiện trên window để tia Laser trượt mượt ngang qua cả toolbar
    const overlaySrc = readFileSync(resolve(ROOT, 'src/components/ChemAnnotateOverlay.jsx'), 'utf8');
    expect(overlaySrc).toContain("window.addEventListener('pointermove', onWindowPointerMove)");
    expect(overlaySrc).toContain("window.addEventListener('pointerdown', onWindowPointerDown)");
  });

  it('6. Bộ chọn Kích thước (Nhỏ / Vừa / To) cập nhật đúng bán kính Laser & độ dày nét Bút vẽ / Dạ quang', () => {
    expect(ANNOTATE_SIZE_PRESETS.map((s) => s.id)).toEqual(['sm', 'md', 'lg']);

    const sm = getAnnotateSizePreset('sm');
    const md = getAnnotateSizePreset('md');
    const lg = getAnnotateSizePreset('lg');

    expect(sm).toMatchObject({ label: 'Nhỏ', laserRadius: 6, penWidth: 2.5, highlightWidth: 14 });
    expect(md).toMatchObject({ label: 'Vừa', laserRadius: 11, penWidth: 5, highlightWidth: 22 });
    expect(lg).toMatchObject({ label: 'To', laserRadius: 18, penWidth: 9, highlightWidth: 34 });

    expect(sm.laserTailWidth).toBeLessThan(md.laserTailWidth);
    expect(md.laserTailWidth).toBeLessThan(lg.laserTailWidth);
    expect(sm.penWidth).toBeLessThan(md.penWidth);
    expect(md.penWidth).toBeLessThan(lg.penWidth);
    expect(sm.highlightWidth).toBeLessThan(md.highlightWidth);
    expect(md.highlightWidth).toBeLessThan(lg.highlightWidth);

    const toolbarWithSizeHtml = renderToStaticMarkup(
      React.createElement(ChemAnnotateOverlay, {
        enabled: true,
        defaultTool: 'laser',
        defaultSizeId: 'lg',
      }),
    );
    expect(toolbarWithSizeHtml).toContain('data-testid="annotate-size-selector"');
    expect(toolbarWithSizeHtml).toContain('data-testid="annotate-size-sm"');
    expect(toolbarWithSizeHtml).toContain('data-testid="annotate-size-md"');
    expect(toolbarWithSizeHtml).toContain('data-testid="annotate-size-lg"');
    expect(toolbarWithSizeHtml).toContain('Nhỏ');
    expect(toolbarWithSizeHtml).toContain('Vừa');
    expect(toolbarWithSizeHtml).toContain('To');
    expect(toolbarWithSizeHtml).not.toMatch(LATEX_RE);
  });
});
