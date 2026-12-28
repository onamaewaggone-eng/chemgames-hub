// ==================== ENGINE BÚT VẼ, LASER POINTER & ĐỒNG BỘ 2 CHIỀU (CHUẨN HÓA TỌA ĐỘ 0–1) ====================

export const ANNOTATE_CHANNEL_NAME = 'chemgames-annotate-v1';
export const LASER_TTL_MS = 1600;
export const HIGHLIGHT_ALPHA = 0.32;
export const SPOTLIGHT_DIM_COLOR = 'rgba(15, 23, 42, 0.65)';
export const SPOTLIGHT_RADIUS_PX = 96;

export const ANNOTATE_COLORS = [
  { id: 'red', label: 'Đỏ', hex: '#DC2626' },
  { id: 'blue', label: 'Xanh dương', hex: '#2563EB' },
  { id: 'green', label: 'Xanh lá', hex: '#16A34A' },
  { id: 'amber', label: 'Vàng cam', hex: '#F59E0B' },
];

export const ANNOTATE_WIDTH_PRESETS = [
  { id: 'thin', label: 'Mảnh', width: 2.5 },
  { id: 'bold', label: 'Đậm', width: 5.5 },
];

export const LASER_MODE_OPTIONS = [
  { id: 'hover', label: 'Theo chuột' },
  { id: 'hold', label: 'Nhấn giữ' },
];

export const ANNOTATE_SIZE_PRESETS = [
  {
    id: 'sm',
    shortLabel: 'S',
    label: 'Nhỏ',
    laserRadius: 6,
    laserTailWidth: 3.5,
    penWidth: 2.5,
    highlightWidth: 14,
  },
  {
    id: 'md',
    shortLabel: 'M',
    label: 'Vừa',
    laserRadius: 11,
    laserTailWidth: 6,
    penWidth: 5,
    highlightWidth: 22,
  },
  {
    id: 'lg',
    shortLabel: 'L',
    label: 'To',
    laserRadius: 18,
    laserTailWidth: 10,
    penWidth: 9,
    highlightWidth: 34,
  },
];

export function getAnnotateSizePreset(sizeId = 'md') {
  return ANNOTATE_SIZE_PRESETS.find((s) => s.id === sizeId) || ANNOTATE_SIZE_PRESETS[1];
}

export const ANNOTATE_TOOLS = [
  { id: 'laser', shortcut: 'L', label: 'Laser' },
  { id: 'pen', shortcut: 'P', label: 'Bút vẽ' },
  { id: 'highlight', shortcut: 'H', label: 'Dạ quang' },
  { id: 'spotlight', shortcut: 'S', label: 'Spotlight' },
  { id: 'erase', shortcut: 'E', label: 'Tẩy nét' },
];

export function clamp01(val) {
  const n = Number(val);
  if (!Number.isFinite(n)) return 0;
  if (n <= 0) return 0;
  if (n >= 1) return 1;
  return n;
}

function roundCoord(val) {
  return Math.round(clamp01(val) * 100000) / 100000;
}

/**
 * Chuẩn hóa tọa độ điểm về [nx, ny] ∈ [0, 1] theo kích thước khung nội dung bài tập (scrollWidth × scrollHeight).
 */
export function normalizePoint(clientX, clientY, box = {}) {
  const left = Number(box.left) || 0;
  const top = Number(box.top) || 0;
  const scrollLeft = Number(box.scrollLeft) || 0;
  const scrollTop = Number(box.scrollTop) || 0;
  const width = Math.max(1, Number(box.scrollWidth ?? box.width) || 1);
  const height = Math.max(1, Number(box.scrollHeight ?? box.height) || 1);

  const rawX = (Number(clientX) - left + scrollLeft) / width;
  const rawY = (Number(clientY) - top + scrollTop) / height;
  return [roundCoord(rawX), roundCoord(rawY)];
}

/**
 * Giải chuẩn hóa tọa độ [nx, ny] ∈ [0, 1] ra pixel thực tế trên khung đang hiển thị.
 */
export function denormalizePoint(nx, ny, width = 1, height = 1) {
  const safeW = Math.max(1, Number(width) || 1);
  const safeH = Math.max(1, Number(height) || 1);
  return [clamp01(nx) * safeW, clamp01(ny) * safeH];
}

/**
 * Tính kích thước buffer HiDPI (Retina / 2K) chuẩn xác cho thẻ <canvas>.
 */
export function computeHiDpiCanvasSize(contentWidth, contentHeight, dpr = 1) {
  const cssWidth = Math.max(1, Math.round(Number(contentWidth) || 1));
  const cssHeight = Math.max(1, Math.round(Number(contentHeight) || 1));
  const safeDpr = Math.min(3, Math.max(1, Number(dpr) || 1));
  return {
    cssWidth,
    cssHeight,
    pixelWidth: Math.round(cssWidth * safeDpr),
    pixelHeight: Math.round(cssHeight * safeDpr),
    dpr: safeDpr,
  };
}

export function createStrokeId(prefix = 'stk') {
  const rand = Math.random().toString(36).slice(2, 7);
  return `${prefix}_${Date.now().toString(36)}_${rand}`;
}

/**
 * Đóng gói sự kiện vẽ/thao tác dạng JSON gọn nhẹ cho BroadcastChannel & WebRTC DataChannel.
 */
export function createAnnotateEvent({
  type = 'pen',
  questionId = 'home',
  strokeId = createStrokeId(type),
  points = [],
  color = '#DC2626',
  width = 2.5,
  author = 'teacher',
  ts = Date.now(),
  meta = undefined,
} = {}) {
  const normalizedPoints = Array.isArray(points)
    ? points
        .filter((pt) => Array.isArray(pt) && pt.length >= 2)
        .map(([x, y]) => [roundCoord(x), roundCoord(y)])
    : [];

  const evt = {
    type,
    questionId: String(questionId || 'home'),
    strokeId: String(strokeId || createStrokeId(type)),
    points: normalizedPoints,
    color: String(color || '#DC2626'),
    width: Number(width) || 2.5,
    author: author === 'student' ? 'student' : 'teacher',
    ts: Number(ts) || Date.now(),
  };
  if (meta !== undefined) {
    evt.meta = meta;
  }
  return evt;
}

export function pointToSegmentDistancePx(px, py, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) {
    return Math.hypot(px - ax, py - ay);
  }
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lenSq));
  const projX = ax + t * dx;
  const projY = ay + t * dy;
  return Math.hypot(px - projX, py - projY);
}

/**
 * Tìm strokeId gần điểm chạm nhất (ưu tiên nét vẽ trên cùng) để tẩy từng nét chính xác.
 */
export function findHitStrokeId(
  strokes = [],
  normPoint = [0, 0],
  { width = 1000, height = 800, thresholdPx = 14 } = {},
) {
  if (!Array.isArray(strokes) || strokes.length === 0 || !Array.isArray(normPoint)) return null;
  const [px, py] = denormalizePoint(normPoint[0], normPoint[1], width, height);

  for (let sIdx = strokes.length - 1; sIdx >= 0; sIdx -= 1) {
    const stroke = strokes[sIdx];
    const pts = stroke?.points;
    if (!Array.isArray(pts) || pts.length === 0) continue;

    const strokeRadius = Math.max(thresholdPx, (Number(stroke.width) || 3) * 0.65 + 8);
    if (pts.length === 1) {
      const [ax, ay] = denormalizePoint(pts[0][0], pts[0][1], width, height);
      if (Math.hypot(px - ax, py - ay) <= strokeRadius) {
        return stroke.strokeId;
      }
      continue;
    }

    for (let i = 0; i < pts.length - 1; i += 1) {
      const [ax, ay] = denormalizePoint(pts[i][0], pts[i][1], width, height);
      const [bx, by] = denormalizePoint(pts[i + 1][0], pts[i + 1][1], width, height);
      if (pointToSegmentDistancePx(px, py, ax, ay, bx, by) <= strokeRadius) {
        return stroke.strokeId;
      }
    }
  }
  return null;
}

export function createInitialAnnotateState() {
  return {
    strokesByQuestion: {},
    lasers: [],
    spotlightsByQuestion: {},
    raisedHand: null,
  };
}

/**
 * Reducer thuần xử lý cả thao tác vẽ cục bộ lẫn luồng sự kiện JSON từ BroadcastChannel / WebRTC.
 */
export function applyAnnotateEvent(prevState, rawEvent) {
  const state = prevState || createInitialAnnotateState();
  if (!rawEvent || typeof rawEvent !== 'object' || !rawEvent.type) return state;

  const qId = String(rawEvent.questionId || 'home');
  const existingStrokes = state.strokesByQuestion[qId] || [];

  switch (rawEvent.type) {
    case 'pen':
    case 'highlight': {
      if (!Array.isArray(rawEvent.points) || rawEvent.points.length === 0) return state;
      const idx = existingStrokes.findIndex((s) => s.strokeId === rawEvent.strokeId);
      const nextStrokes =
        idx >= 0
          ? [...existingStrokes.slice(0, idx), rawEvent, ...existingStrokes.slice(idx + 1)]
          : [...existingStrokes, rawEvent];
      return {
        ...state,
        strokesByQuestion: {
          ...state.strokesByQuestion,
          [qId]: nextStrokes,
        },
      };
    }

    case 'erase': {
      const targetId = rawEvent.meta?.targetStrokeId || rawEvent.strokeId;
      if (!targetId) return state;
      const nextStrokes = existingStrokes.filter((s) => s.strokeId !== targetId);
      if (nextStrokes.length === existingStrokes.length) return state;
      return {
        ...state,
        strokesByQuestion: {
          ...state.strokesByQuestion,
          [qId]: nextStrokes,
        },
      };
    }

    case 'undo': {
      if (existingStrokes.length === 0) return state;
      const targetId = rawEvent.meta?.targetStrokeId;
      let removeIdx = -1;
      if (targetId) {
        removeIdx = existingStrokes.findIndex((s) => s.strokeId === targetId);
      } else if (rawEvent.author) {
        for (let i = existingStrokes.length - 1; i >= 0; i -= 1) {
          if (existingStrokes[i].author === rawEvent.author) {
            removeIdx = i;
            break;
          }
        }
      }
      if (removeIdx < 0) {
        removeIdx = existingStrokes.length - 1;
      }
      return {
        ...state,
        strokesByQuestion: {
          ...state.strokesByQuestion,
          [qId]: [
            ...existingStrokes.slice(0, removeIdx),
            ...existingStrokes.slice(removeIdx + 1),
          ],
        },
      };
    }

    case 'clear': {
      const nextSpots = { ...state.spotlightsByQuestion };
      delete nextSpots[qId];
      return {
        ...state,
        strokesByQuestion: {
          ...state.strokesByQuestion,
          [qId]: [],
        },
        lasers: state.lasers.filter((l) => l.questionId !== qId),
        spotlightsByQuestion: nextSpots,
      };
    }

    case 'laser': {
      const nextLasers = state.lasers.filter((l) => l.strokeId !== rawEvent.strokeId);
      if (Array.isArray(rawEvent.points) && rawEvent.points.length > 0) {
        nextLasers.push(rawEvent);
      }
      return {
        ...state,
        lasers: nextLasers,
      };
    }

    case 'spotlight': {
      const nextSpots = { ...state.spotlightsByQuestion };
      const pt = Array.isArray(rawEvent.points) && rawEvent.points[0] ? rawEvent.points[0] : null;
      if (pt && rawEvent.meta?.active !== false) {
        nextSpots[qId] = {
          point: pt,
          radiusPx: Number(rawEvent.meta?.radiusPx) || SPOTLIGHT_RADIUS_PX,
          author: rawEvent.author || 'teacher',
          ts: rawEvent.ts || Date.now(),
        };
      } else {
        delete nextSpots[qId];
      }
      return {
        ...state,
        spotlightsByQuestion: nextSpots,
      };
    }

    case 'raise_hand': {
      const active = rawEvent.meta?.active !== undefined ? Boolean(rawEvent.meta.active) : true;
      return {
        ...state,
        raisedHand: active
          ? {
              active: true,
              questionId: qId,
              author: rawEvent.author || 'student',
              allowStudentAnnotate: Boolean(rawEvent.meta?.allowStudentAnnotate),
              ts: rawEvent.ts || Date.now(),
            }
          : null,
      };
    }

    default:
      return state;
  }
}

/**
 * Loại bỏ các vết Laser đã hết thời gian mờ dần (~1,6 giây).
 */
export function pruneExpiredLasers(lasers = [], nowMs = Date.now(), ttlMs = LASER_TTL_MS) {
  if (!Array.isArray(lasers) || lasers.length === 0) return [];
  return lasers.filter((l) => nowMs - (Number(l.ts) || 0) < ttlMs);
}

/**
 * Quyết định con trỏ di chuyển có kích hoạt Laser hay không theo chế độ "Theo chuột" (hover) hoặc "Nhấn giữ" (hold).
 */
export function shouldAcceptLaserMove({
  enabled = false,
  tool = 'pen',
  laserMode = 'hover',
  pointerType = 'mouse',
  activePointerId = null,
  eventPointerId = null,
} = {}) {
  if (!enabled || tool !== 'laser') return false;
  if (laserMode === 'hover') {
    if (pointerType === 'touch') {
      return activePointerId !== null && activePointerId === eventPointerId;
    }
    return true;
  }
  return activePointerId !== null && activePointerId === eventPointerId;
}

/**
 * Loại bỏ các điểm đuôi Laser hover đã quá hạn ttlMs.
 */
export function pruneHoverLaserSamples(samples = [], nowMs = Date.now(), ttlMs = LASER_TTL_MS) {
  if (!Array.isArray(samples) || samples.length === 0) return [];
  return samples.filter((s) => nowMs - (Number(s?.ts) || 0) < ttlMs);
}

/**
 * Thêm điểm mới vào vệt đuôi Laser di theo chuột (kèm timestamp riêng từng điểm để mờ dần mượt mà ~1,6s).
 */
export function pushHoverLaserSample(
  samples = [],
  normPoint = [0, 0],
  nowMs = Date.now(),
  { ttlMs = LASER_TTL_MS, maxPoints = 36 } = {},
) {
  const fresh = pruneHoverLaserSamples(samples, nowMs, ttlMs);
  const next = [
    ...fresh,
    {
      pt: [roundCoord(normPoint[0]), roundCoord(normPoint[1])],
      ts: Number(nowMs) || Date.now(),
    },
  ];
  return next.length > maxPoints ? next.slice(next.length - maxPoints) : next;
}

/**
 * Kiểm tra phần tử đang focus có phải ô nhập liệu không để tự động bỏ qua phím tắt vẽ (L/P/H/S/E/Ctrl+Z).
 */
export function isEditableEventTarget(target) {
  if (!target || typeof target !== 'object') return false;
  const tag = String(target.tagName || '').toUpperCase();
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
    return true;
  }
  if (target.isContentEditable === true || String(target.contentEditable || '').toLowerCase() === 'true') {
    return true;
  }
  if (typeof target.closest === 'function') {
    const editableAncestor = target.closest('input, textarea, select, [contenteditable="true"]');
    if (editableAncestor) return true;
  }
  return false;
}
