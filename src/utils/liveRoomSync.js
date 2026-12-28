// ==================== ĐỒNG BỘ 2 MÁY THỜI GIAN THỰC QUA WEBRTC P2P (ZERO-CONFIG) THEO MÃ PHÒNG 6 KÝ TỰ ====================
import { clamp01 } from './annotateEngine';

export const APP_SYNC_ID = 'chemgames-hub-v5';
export const LIVE_ROOM_PREFIX = 'chemgames-live-';
export const ACTIVE_ROOM_CODE_KEY = 'chemgames_active_room_code';
export const LASER_THROTTLE_MS = 35; // ~28 FPS cho luồng Laser mượt không nghẽn WebRTC DataChannel

/**
 * Chuẩn hóa mã phòng 6 ký tự (in hoa, bỏ khoảng trắng/ký tự lạ).
 */
export function normalizeLiveRoomCode(rawCode = '') {
  const clean = String(rawCode || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  return clean.length === 6 ? clean : '';
}

export function getLiveRoomTopic(roomCode = '') {
  const clean = normalizeLiveRoomCode(roomCode);
  return clean ? `${LIVE_ROOM_PREFIX}${clean}` : '';
}

export function persistActiveRoomCode(rawCode, storage = typeof window !== 'undefined' ? window.sessionStorage : null) {
  const clean = normalizeLiveRoomCode(rawCode);
  if (!storage || !clean) return '';
  try {
    storage.setItem(ACTIVE_ROOM_CODE_KEY, clean);
    return clean;
  } catch {
    return clean;
  }
}

export function readActiveRoomCode(storage = typeof window !== 'undefined' ? window.sessionStorage : null) {
  if (!storage) return '';
  try {
    return normalizeLiveRoomCode(storage.getItem(ACTIVE_ROOM_CODE_KEY) || '');
  } catch {
    return '';
  }
}

export function clearActiveRoomCode(storage = typeof window !== 'undefined' ? window.sessionStorage : null) {
  if (!storage) return;
  try {
    storage.removeItem(ACTIVE_ROOM_CODE_KEY);
  } catch {
    /* ignore */
  }
}

export function isWebRtcAvailable(win = typeof window !== 'undefined' ? window : null) {
  return Boolean(win && typeof win.RTCPeerConnection === 'function');
}

/**
 * Nhãn trạng thái kết nối P2P gọn nhẹ hiển thị trên toolbar & badge phòng học.
 */
export function formatLiveSyncStatusBadge({
  status = 'offline',
  roomCode = '',
  peerCount = 0,
  role = 'teacher',
} = {}) {
  const cleanCode = normalizeLiveRoomCode(roomCode);
  if (status === 'connected' && peerCount > 0) {
    if (role === 'student') {
      return cleanCode ? `🟢 Đã nối 1-1 (${cleanCode})` : '🟢 Đã nối 1-1 (GV)';
    }
    return peerCount === 1 ? '🟢 Đã nối 1-1 (1 HS)' : `🟢 Đã nối (${peerCount} HS)`;
  }
  if (status === 'waiting' && cleanCode) {
    return role === 'student'
      ? `🟡 Đang chờ kết nối mã ${cleanCode}...`
      : `🟡 Đang chờ HS vào mã ${cleanCode}...`;
  }
  return '⚪ Ngoại tuyến / Cục bộ';
}

/**
 * Bộ điều tiết throttle (mặc định 35ms ~ 28 FPS, gồm cả leading + trailing edge)
 * giúp gửi tọa độ cuối cùng chính xác mà không làm quá tải kênh DataChannel.
 */
export function createLaserThrottle(
  fn,
  intervalMs = LASER_THROTTLE_MS,
  nowProvider = () => Date.now(),
) {
  const safeInterval = Math.max(1, Number(intervalMs) || LASER_THROTTLE_MS);
  let lastRunAt = null;
  let timerId = null;
  let pendingArgs = null;

  const invoke = (args) => {
    lastRunAt = nowProvider();
    pendingArgs = null;
    fn(...args);
  };

  function throttled(...args) {
    const now = nowProvider();
    const elapsed = lastRunAt === null ? safeInterval : now - lastRunAt;

    if (elapsed >= safeInterval) {
      if (timerId !== null) {
        clearTimeout(timerId);
        timerId = null;
      }
      invoke(args);
      return true;
    }

    pendingArgs = args;
    if (timerId === null) {
      const waitMs = Math.max(1, safeInterval - elapsed);
      timerId = setTimeout(() => {
        timerId = null;
        if (pendingArgs) {
          invoke(pendingArgs);
        }
      }, waitMs);
    }
    return false;
  }

  throttled.cancel = () => {
    if (timerId !== null) {
      clearTimeout(timerId);
      timerId = null;
    }
    pendingArgs = null;
  };

  throttled.flush = () => {
    if (timerId !== null) {
      clearTimeout(timerId);
      timerId = null;
    }
    if (pendingArgs) {
      invoke(pendingArgs);
      return true;
    }
    return false;
  };

  return throttled;
}

/**
 * Đóng gói sự kiện bút vẽ / laser (bảo đảm tọa độ chuẩn hóa (nx, ny) ∈ [0, 1], size và color).
 */
export function buildAnnotateSyncPacket(rawEvent, role = 'teacher') {
  if (!rawEvent || typeof rawEvent !== 'object' || !rawEvent.type) return null;
  const senderRole = role === 'student' ? 'student' : 'teacher';

  if (rawEvent.type === 'laser') {
    const pts = Array.isArray(rawEvent.points) ? rawEvent.points : [];
    const tail = pts[pts.length - 1] || [rawEvent.meta?.nx ?? 0, rawEvent.meta?.ny ?? 0];
    const nx = clamp01(tail[0]);
    const ny = clamp01(tail[1]);
    const size = rawEvent.meta?.size || 'md';
    const color = String(rawEvent.color || '#E84A27');

    return {
      kind: 'annotate',
      role: senderRole,
      sentAt: Number(rawEvent.ts) || Date.now(),
      event: {
        ...rawEvent,
        color,
        points: pts.map(([x, y]) => [clamp01(x), clamp01(y)]),
        meta: {
          ...(rawEvent.meta || {}),
          nx,
          ny,
          size,
          remoteP2P: true,
        },
      },
    };
  }

  return {
    kind: 'annotate',
    role: senderRole,
    sentAt: Number(rawEvent.ts) || Date.now(),
    event: {
      ...rawEvent,
      meta: rawEvent.meta ? { ...rawEvent.meta, remoteP2P: true } : { remoteP2P: true },
    },
  };
}

/**
 * Đóng gói sự kiện điều hướng (chuyển game / khối lớp / bài học / câu hỏi) từ Giáo viên -> Học sinh.
 */
export function buildNavSyncPacket({
  gameId = 'home',
  gradeFilter = 'all',
  lessonFilter = 'all',
  questionId = null,
  seq = 1,
  sentAt = Date.now(),
} = {}) {
  return {
    kind: 'nav',
    gameId: String(gameId || 'home'),
    gradeFilter: String(gradeFilter || 'all'),
    lessonFilter: String(lessonFilter || 'all'),
    questionId: questionId ? String(questionId) : null,
    seq: Number(seq) || 1,
    sentAt: Number(sentAt) || Date.now(),
  };
}

/**
 * Đóng gói góc xoay 3D (rotX, rotY, rotZ, zoom), thanh trượt biến hình & nhóm chức tô sáng qua P2P.
 */
export function buildChem3DSyncPacket({
  modelId = '',
  open = true,
  fullscreen = false,
  rotX = 0.38,
  rotY = -0.52,
  rotZ = 0,
  zoom = 1,
  sliderVal = 85,
  secondSliderVal = 50,
  activeGroupId = null,
  selectedAtomIdx = null,
  layers = null,
  sentAt = Date.now(),
} = {}) {
  const round3 = (n) => Math.round((Number(n) || 0) * 1000) / 1000;
  const normalizedLayers =
    layers && typeof layers === 'object'
      ? {
          showSigma: layers.showSigma !== false,
          showPi1: layers.showPi1 !== false,
          showPi2: layers.showPi2 !== false,
          showAngles: layers.showAngles !== false,
          showLonePairs: layers.showLonePairs !== false,
        }
      : undefined;
  return {
    kind: 'chem3d',
    modelId: String(modelId || ''),
    open: Boolean(open),
    fullscreen: Boolean(fullscreen),
    rotX: round3(rotX),
    rotY: round3(rotY),
    rotZ: round3(rotZ),
    zoom: Math.max(0.45, Math.min(2.6, round3(zoom || 1))),
    sliderVal: Math.max(0, Math.min(100, Math.round(Number(sliderVal) ?? 85))),
    secondSliderVal: Math.max(0, Math.min(100, Math.round(Number(secondSliderVal) ?? 50))),
    activeGroupId: activeGroupId ? String(activeGroupId) : null,
    selectedAtomIdx: Number.isInteger(selectedAtomIdx) ? selectedAtomIdx : null,
    ...(normalizedLayers ? { layers: normalizedLayers } : {}),
    sentAt: Number(sentAt) || Date.now(),
  };
}

/**
 * Đóng gói trạng thái "Trình chiếu Từng Bước Giải (Step 1 -> 2 -> 3)" cho buổi dạy 1-1.
 */
export function buildRevealSyncPacket({
  active = false,
  step = 1,
  questionId = null,
  open3d = false,
  modelId = null,
  sentAt = Date.now(),
} = {}) {
  const safeStep = Math.max(1, Math.min(3, Math.floor(Number(step) || 1)));
  return {
    kind: 'reveal',
    active: Boolean(active),
    step: safeStep,
    questionId: questionId ? String(questionId) : null,
    open3d: Boolean(open3d),
    modelId: modelId ? String(modelId) : null,
    sentAt: Number(sentAt) || Date.now(),
  };
}

/**
 * Đóng gói trạng thái đồng hồ hẹn giờ giáo viên gửi sang máy học sinh trong phòng.
 * Chỉ gửi trạng thái và số giây còn lại (remainingSec), KHÔNG gửi giờ máy giáo viên để tránh lệch đồng hồ giữa 2 máy.
 */
export function buildTimerSyncPacket({
  status = 'off',
  remainingSec = 0,
  seq = 1,
} = {}) {
  const allowed = ['off', 'running', 'paused', 'finished'];
  const safeStatus = allowed.includes(status) ? status : 'off';
  const safeSec = Math.max(0, Math.min(5459, Math.round(Number(remainingSec) || 0)));
  return {
    kind: 'timer',
    status: safeStatus,
    remainingSec: safeStatus === 'off' ? 0 : safeSec,
    seq: Number(seq) || 1,
  };
}

function resolveMakeAction(room, namespace) {
  const act = room?.makeAction?.(namespace);
  if (!act) return null;
  if (Array.isArray(act)) {
    return { send: act[0], onMessage: act[1] };
  }
  if (typeof act.send === 'function' && typeof act.onMessage === 'function') {
    return act;
  }
  return null;
}

function createOfflineController(roomCode, role, onStatusChange) {
  const statusObj = {
    status: 'offline',
    roomCode,
    peerCount: 0,
    role,
    label: formatLiveSyncStatusBadge({ status: 'offline', roomCode, peerCount: 0, role }),
  };
  onStatusChange?.(statusObj);
  return {
    roomCode,
    roomTopic: getLiveRoomTopic(roomCode),
    role,
    sendAnnotate: () => false,
    sendNavigation: () => false,
    sendChem3D: () => false,
    sendReveal: () => false,
    sendTimer: () => false,
    getStatus: () => statusObj,
    close: () => {},
  };
}

/**
 * Khởi tạo phiên kết nối P2P serverless qua Trystero gắn trực tiếp với mã phòng 6 ký tự.
 * An toàn 100% trong môi trường Node/Vitest hoặc khi mạng / WebRTC bị chặn.
 */
export async function createLiveRoomSession({
  roomCode = '',
  role = 'teacher',
  onStatusChange,
  onAnnotateEvent,
  onNavigationSync,
  onChem3DSync,
  onRevealSync,
  onTimerSync,
  onHelloPeer,
  joinRoomImpl = null,
  throttleMs = LASER_THROTTLE_MS,
  nowProvider = () => Date.now(),
} = {}) {
  const cleanCode = normalizeLiveRoomCode(roomCode);
  const topic = getLiveRoomTopic(cleanCode);
  if (!cleanCode || !topic) {
    return createOfflineController('', role, onStatusChange);
  }

  let joinFn = typeof joinRoomImpl === 'function' ? joinRoomImpl : null;
  if (!joinFn) {
    if (!isWebRtcAvailable()) {
      return createOfflineController(cleanCode, role, onStatusChange);
    }
    try {
      const mod = await import('trystero');
      joinFn = mod?.joinRoom;
    } catch {
      return createOfflineController(cleanCode, role, onStatusChange);
    }
  }

  if (typeof joinFn !== 'function') {
    return createOfflineController(cleanCode, role, onStatusChange);
  }

  let room = null;
  let action = null;
  try {
    room = joinFn({ appId: APP_SYNC_ID }, topic);
    action = resolveMakeAction(room, 'chemgames_v5_sync');
  } catch {
    return createOfflineController(cleanCode, role, onStatusChange);
  }

  if (!room || !action) {
    try {
      await room?.leave?.();
    } catch {
      /* ignore */
    }
    return createOfflineController(cleanCode, role, onStatusChange);
  }

  let closed = false;
  const peers = new Set();
  let navSeq = 0;
  let timerSeq = 0;

  const getStatus = () => {
    const peerCount = peers.size;
    const status = closed ? 'offline' : peerCount > 0 ? 'connected' : 'waiting';
    return {
      status,
      roomCode: cleanCode,
      peerCount,
      role,
      label: formatLiveSyncStatusBadge({ status, roomCode: cleanCode, peerCount, role }),
    };
  };

  const notifyStatus = () => {
    onStatusChange?.(getStatus());
  };

  const safeSend = (packet) => {
    if (closed || !packet) return false;
    try {
      const res = action.send(packet);
      if (res && typeof res.catch === 'function') {
        res.catch(() => {});
      }
      return true;
    } catch {
      return false;
    }
  };

  const throttledLaserSend = createLaserThrottle(
    (packet) => safeSend(packet),
    throttleMs,
    nowProvider,
  );

  const throttledChem3DSend = createLaserThrottle(
    (packet) => safeSend(packet),
    45,
    nowProvider,
  );

  const unsubError = room.onError?.(() => {
    // Giữ trạng thái an toàn khi một relay công cộng tạm ngắt
  });

  const unsubMsg = action.onMessage((packet, ctx) => {
    if (closed || !packet || typeof packet !== 'object') return;
    if (packet.kind === 'hello') {
      onHelloPeer?.({ peerId: ctx?.peerId, role: packet.role || 'student' });
      return;
    }
    if (packet.kind === 'annotate' && packet.event) {
      onAnnotateEvent?.(packet.event, ctx);
      return;
    }
    if (packet.kind === 'nav') {
      onNavigationSync?.(packet, ctx);
      return;
    }
    if (packet.kind === 'chem3d') {
      onChem3DSync?.(packet, ctx);
      return;
    }
    if (packet.kind === 'reveal') {
      onRevealSync?.(packet, ctx);
      return;
    }
    if (packet.kind === 'timer') {
      onTimerSync?.(packet, ctx);
    }
  });

  const unsubJoin = room.onPeerJoin?.((ctx) => {
    if (closed) return;
    const peerId = typeof ctx === 'string' ? ctx : ctx?.peerId;
    if (peerId) peers.add(peerId);
    notifyStatus();
    safeSend({ kind: 'hello', role, sentAt: nowProvider() });
  });

  const unsubLeave = room.onPeerLeave?.((ctx) => {
    if (closed) return;
    const peerId = typeof ctx === 'string' ? ctx : ctx?.peerId;
    if (peerId) peers.delete(peerId);
    notifyStatus();
  });

  notifyStatus();

  return {
    roomCode: cleanCode,
    roomTopic: topic,
    role,
    sendAnnotate: (rawEvent) => {
      if (closed) return false;
      const packet = buildAnnotateSyncPacket(rawEvent, role);
      if (!packet) return false;
      if (packet.event?.type === 'laser') {
        throttledLaserSend(packet);
        return true;
      }
      return safeSend(packet);
    },
    sendNavigation: (navState) => {
      if (closed) return false;
      navSeq += 1;
      const packet = buildNavSyncPacket({
        ...navState,
        seq: navSeq,
        sentAt: nowProvider(),
      });
      return safeSend(packet);
    },
    sendChem3D: (state3d, { immediate = false } = {}) => {
      if (closed) return false;
      const packet = buildChem3DSyncPacket({
        ...state3d,
        sentAt: nowProvider(),
      });
      if (immediate || !packet.open) {
        throttledChem3DSend.cancel();
        return safeSend(packet);
      }
      throttledChem3DSend(packet);
      return true;
    },
    sendReveal: (revealState) => {
      if (closed) return false;
      const packet = buildRevealSyncPacket({
        ...revealState,
        sentAt: nowProvider(),
      });
      return safeSend(packet);
    },
    sendTimer: (timerState) => {
      if (closed) return false;
      timerSeq += 1;
      const packet = buildTimerSyncPacket({
        ...timerState,
        seq: timerSeq,
      });
      return safeSend(packet);
    },
    getStatus,
    close: () => {
      if (closed) return;
      closed = true;
      throttledLaserSend.cancel();
      throttledChem3DSend.cancel();
      try { unsubMsg?.(); } catch { /* ignore */ }
      try { unsubJoin?.(); } catch { /* ignore */ }
      try { unsubLeave?.(); } catch { /* ignore */ }
      try { unsubError?.(); } catch { /* ignore */ }
      try {
        const leaveRes = room?.leave?.();
        if (leaveRes && typeof leaveRes.catch === 'function') {
          leaveRes.catch(() => {});
        }
      } catch {
        /* ignore */
      }
      peers.clear();
      notifyStatus();
    },
  };
}
