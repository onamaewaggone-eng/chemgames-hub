import { describe, it, expect, vi, afterEach } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import App from '../App';
import ChemAnnotateOverlay from '../components/ChemAnnotateOverlay';
import { encodeRoomCode, unlockWithRoomCode } from '../utils/accessControl';
import { createAnnotateEvent } from '../utils/annotateStore';
import {
  APP_SYNC_ID,
  LASER_THROTTLE_MS,
  buildAnnotateSyncPacket,
  buildNavSyncPacket,
  clearActiveRoomCode,
  createLaserThrottle,
  createLiveRoomSession,
  formatLiveSyncStatusBadge,
  getLiveRoomTopic,
  normalizeLiveRoomCode,
  persistActiveRoomCode,
  readActiveRoomCode,
} from '../utils/liveRoomSync';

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

function withSimulatedWindow({ pathname = '/', search = '', sessionStorage = createMemoryStorage() }, fn) {
  const hadWin = Object.prototype.hasOwnProperty.call(globalThis, 'window');
  const prevWin = globalThis.window;
  globalThis.window = {
    location: {
      origin: 'https://chemgames.local',
      pathname,
      search,
      hash: '',
      href: `https://chemgames.local${pathname}${search}`,
    },
    sessionStorage,
    localStorage: createMemoryStorage(),
    history: { replaceState: vi.fn(), pushState: vi.fn() },
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  };
  try {
    return fn(globalThis.window);
  } finally {
    if (hadWin) globalThis.window = prevWin;
    else delete globalThis.window;
  }
}

/**
 * Bộ mô phỏng mạng P2P WebRTC (Trystero v0.27 API: makeAction -> { send, onMessage }, onPeerJoin/Leave({ peerId })).
 */
function createMockP2PNetwork() {
  const topics = new Map();
  const joinedConfigLog = [];

  const getTopicPeers = (topic) => {
    if (!topics.has(topic)) topics.set(topic, new Map());
    return topics.get(topic);
  };

  let peerSeq = 0;

  const joinRoomImpl = (config, topic) => {
    joinedConfigLog.push({ config, topic });
    peerSeq += 1;
    const myPeerId = `peer_${peerSeq}`;
    const peersMap = getTopicPeers(topic);

    const peerRecord = {
      peerId: myPeerId,
      messageHandlers: new Map(),
      joinHandlers: new Set(),
      leaveHandlers: new Set(),
      leave: vi.fn(() => {
        if (!peersMap.has(myPeerId)) return;
        peersMap.delete(myPeerId);
        for (const [, other] of peersMap.entries()) {
          other.leaveHandlers.forEach((h) => h({ peerId: myPeerId }));
        }
      }),
    };

    // Báo peer hiện tại biết các peer đã ở sẵn trong phòng, và ngược lại
    const existingPeers = Array.from(peersMap.values());
    peersMap.set(myPeerId, peerRecord);

    const scheduleInitialHandshake = () => {
      for (const other of existingPeers) {
        other.joinHandlers.forEach((h) => h({ peerId: myPeerId }));
        peerRecord.joinHandlers.forEach((h) => h({ peerId: other.peerId }));
      }
    };

    return {
      makeAction: (namespace) => ({
        send: (data) => {
          for (const [pid, other] of peersMap.entries()) {
            if (pid === myPeerId) continue;
            const fn = other.messageHandlers.get(namespace);
            fn?.(data, { peerId: myPeerId });
          }
          return Promise.resolve();
        },
        onMessage: (handler) => {
          peerRecord.messageHandlers.set(namespace, handler);
          return () => peerRecord.messageHandlers.delete(namespace);
        },
      }),
      onPeerJoin: (handler) => {
        peerRecord.joinHandlers.add(handler);
        // Phát sự kiện các peer đã tồn tại ngay sau khi đăng ký handler
        for (const other of existingPeers) {
          handler({ peerId: other.peerId });
          other.joinHandlers.forEach((h) => h({ peerId: myPeerId }));
        }
        return () => peerRecord.joinHandlers.delete(handler);
      },
      onPeerLeave: (handler) => {
        peerRecord.leaveHandlers.add(handler);
        return () => peerRecord.leaveHandlers.delete(handler);
      },
      onError: () => () => {},
      leave: peerRecord.leave,
      _triggerHandshake: scheduleInitialHandshake,
    };
  };

  return { joinRoomImpl, joinedConfigLog };
}

afterEach(() => {
  vi.useRealTimers();
});

describe('Đồng bộ WebRTC Peer-to-Peer 2 máy qua Mã phòng 8 ký tự (liveRoomSync)', () => {
  it('1. Khởi tạo/đóng phòng P2P theo roomCode 8 ký tự, lưu sessionStorage & an toàn khi không có WebRTC', async () => {
    expect(normalizeLiveRoomCode(' nn64-cm23 ')).toBe('NN64CM23');
    expect(getLiveRoomTopic('NN64CM23')).toBe('chemgames-live-NN64CM23');
    expect(getLiveRoomTopic('NN64CM')).toBe('');
    expect(getLiveRoomTopic('ABC')).toBe('');

    // Lưu activeRoomCode khi mở khóa phòng
    const memStore = createMemoryStorage();
    const roomCode = encodeRoomCode({ grade: '10', chapterIds: ['k10_c3'], gameId: 'lewis' });
    const unlocked = unlockWithRoomCode(roomCode, memStore);
    expect(unlocked.ok).toBe(true);
    expect(readActiveRoomCode(memStore)).toBe(roomCode);
    persistActiveRoomCode('NN64CM23', memStore);
    expect(readActiveRoomCode(memStore)).toBe('NN64CM23');
    clearActiveRoomCode(memStore);
    expect(readActiveRoomCode(memStore)).toBe('');

    // An toàn tuyệt đối trong môi trường Node/Vitest (không có RTCPeerConnection) -> trạng thái Ngoại tuyến
    const offlineStatuses = [];
    const offlineSession = await createLiveRoomSession({
      roomCode: 'NN64CM23',
      role: 'teacher',
      onStatusChange: (s) => offlineStatuses.push(s),
    });
    expect(offlineSession.getStatus().status).toBe('offline');
    expect(offlineSession.getStatus().label).toBe('Ngoại tuyến / Cục bộ');
    expect(offlineSession.sendAnnotate({ type: 'pen', points: [[0.1, 0.2]] })).toBe(false);
    offlineSession.close();

    // Mở phòng P2P Giáo viên & Học sinh bằng mock Trystero v0.27
    const net = createMockP2PNetwork();
    const teacherStatuses = [];
    const studentStatuses = [];

    const teacherSession = await createLiveRoomSession({
      roomCode: 'NN64CM23',
      role: 'teacher',
      joinRoomImpl: net.joinRoomImpl,
      onStatusChange: (s) => teacherStatuses.push(s),
    });
    expect(net.joinedConfigLog[0]).toEqual({
      config: { appId: APP_SYNC_ID },
      topic: 'chemgames-live-NN64CM23',
    });
    expect(teacherSession.getStatus().status).toBe('waiting');
    expect(teacherSession.getStatus().label).toBe('Đang chờ HS vào mã NN64CM23...');

    const studentSession = await createLiveRoomSession({
      roomCode: 'NN64CM23',
      role: 'student',
      joinRoomImpl: net.joinRoomImpl,
      onStatusChange: (s) => studentStatuses.push(s),
    });
    expect(teacherSession.getStatus().status).toBe('connected');
    expect(teacherSession.getStatus().peerCount).toBe(1);
    expect(teacherSession.getStatus().label).toBe('Đã nối 1-1 (1 HS)');
    expect(studentSession.getStatus().status).toBe('connected');
    expect(studentSession.getStatus().label).toBe('Đã nối 1-1 (NN64CM23)');

    // Học sinh rời phòng -> Giáo viên quay về "Đang chờ HS..."
    studentSession.close();
    expect(studentSession.getStatus().status).toBe('offline');
    expect(teacherSession.getStatus().status).toBe('waiting');
    expect(teacherSession.getStatus().peerCount).toBe(0);

    // Đóng phòng Giáo viên -> offline
    teacherSession.close();
    expect(teacherSession.getStatus().status).toBe('offline');
    expect(teacherStatuses.length).toBeGreaterThanOrEqual(3);
  });

  it('2. Bộ điều tiết throttle 35ms (~28 FPS) ngăn spam tọa độ Laser và bảo toàn tọa độ (nx, ny), size, color', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(10_000);

    expect(LASER_THROTTLE_MS).toBe(35);

    const sentPackets = [];
    const throttled = createLaserThrottle((pkt) => sentPackets.push(pkt), 35);

    // Phát dồn dập 5 lần trong 20ms -> chỉ phát ngay phát đầu tiên (0ms), các phát sau gộp chờ đúng đủ 35ms
    throttled({ nx: 0.1, ny: 0.1 });
    vi.advanceTimersByTime(5);
    throttled({ nx: 0.2, ny: 0.2 });
    vi.advanceTimersByTime(5);
    throttled({ nx: 0.3, ny: 0.3 });
    vi.advanceTimersByTime(10);
    throttled({ nx: 0.45, ny: 0.55 });

    expect(sentPackets).toHaveLength(1);
    expect(sentPackets[0]).toEqual({ nx: 0.1, ny: 0.1 });

    // Vừa qua ngưỡng 35ms từ lần đầu -> trailing edge tự động gửi tọa độ cuối (0.45, 0.55)
    vi.advanceTimersByTime(20); // tổng 40ms
    expect(sentPackets).toHaveLength(2);
    expect(sentPackets[1]).toEqual({ nx: 0.45, ny: 0.55 });

    // Kiểm tra qua room.sendAnnotate với laser stream
    const net = createMockP2PNetwork();
    const receivedByStudent = [];
    const teacher = await createLiveRoomSession({
      roomCode: 'P2P35M22',
      role: 'teacher',
      joinRoomImpl: net.joinRoomImpl,
    });
    const student = await createLiveRoomSession({
      roomCode: 'P2P35M22',
      role: 'student',
      joinRoomImpl: net.joinRoomImpl,
      onAnnotateEvent: (evt) => receivedByStudent.push(evt),
    });

    for (let i = 0; i < 6; i += 1) {
      teacher.sendAnnotate(createAnnotateEvent({
        type: 'laser',
        questionId: 'drl_10_1',
        points: [[0.1 + i * 0.1, 0.2 + i * 0.08]],
        color: '#38BDF8',
        width: 10,
        author: 'teacher',
        meta: { size: 'lg', laserRadius: 18 },
      }));
      vi.advanceTimersByTime(5); // Tổng 30ms < 35ms
    }
    expect(receivedByStudent).toHaveLength(1);

    vi.advanceTimersByTime(15); // Vượt ngưỡng 35ms -> gửi điểm cuối cùng
    expect(receivedByStudent).toHaveLength(2);
    const lastLaser = receivedByStudent[1];
    expect(lastLaser.type).toBe('laser');
    expect(lastLaser.color).toBe('#38BDF8');
    expect(lastLaser.meta.size).toBe('lg');
    expect(lastLaser.meta.nx).toBeCloseTo(0.6, 4);
    expect(lastLaser.meta.ny).toBeCloseTo(0.6, 4);
    expect(lastLaser.meta.remoteP2P).toBe(true);

    teacher.close();
    student.close();
  });

  it('3. Đồng bộ 2 chiều pen, highlight, undo, clear, cấp quyền HS vẽ & syncNavigation giữa Giáo viên <-> Học sinh', async () => {
    const net = createMockP2PNetwork();
    const studentReceivedAnnotates = [];
    const studentReceivedNavs = [];
    const teacherReceivedAnnotates = [];

    const teacher = await createLiveRoomSession({
      roomCode: 'SYNC8899',
      role: 'teacher',
      joinRoomImpl: net.joinRoomImpl,
      onAnnotateEvent: (evt) => teacherReceivedAnnotates.push(evt),
    });

    const student = await createLiveRoomSession({
      roomCode: 'SYNC8899',
      role: 'student',
      joinRoomImpl: net.joinRoomImpl,
      onAnnotateEvent: (evt) => studentReceivedAnnotates.push(evt),
      onNavigationSync: (nav) => studentReceivedNavs.push(nav),
    });

    // Giáo viên vẽ pen, highlight, undo, clear -> gửi tức thì cho Học sinh
    const penEvt = createAnnotateEvent({
      type: 'pen',
      questionId: 'bal_10_2',
      strokeId: 'stk_p1',
      points: [[0.2, 0.3], [0.4, 0.5]],
      color: '#DC2626',
      width: 5,
      author: 'teacher',
    });
    const highlightEvt = createAnnotateEvent({
      type: 'highlight',
      questionId: 'bal_10_2',
      strokeId: 'stk_h1',
      points: [[0.1, 0.7], [0.8, 0.7]],
      color: '#F59E0B',
      width: 22,
      author: 'teacher',
    });
    const undoEvt = createAnnotateEvent({ type: 'undo', questionId: 'bal_10_2', author: 'teacher' });
    const clearEvt = createAnnotateEvent({ type: 'clear', questionId: 'bal_10_2', author: 'teacher' });

    teacher.sendAnnotate(penEvt);
    teacher.sendAnnotate(highlightEvt);
    teacher.sendAnnotate(undoEvt);
    teacher.sendAnnotate(clearEvt);

    expect(studentReceivedAnnotates.map((e) => e.type)).toEqual(['pen', 'highlight', 'undo', 'clear']);
    expect(studentReceivedAnnotates[0].questionId).toBe('bal_10_2');
    expect(studentReceivedAnnotates[0].strokeId).toBe('stk_p1');

    // Giáo viên chuyển bài / chuyển câu -> syncNavigation đẩy sang máy Học sinh
    teacher.sendNavigation({
      gameId: 'balance',
      gradeFilter: '10',
      lessonFilter: 'all',
      questionId: 'bal_10_2',
    });
    expect(studentReceivedNavs).toHaveLength(1);
    expect(studentReceivedNavs[0]).toMatchObject({
      kind: 'nav',
      gameId: 'balance',
      gradeFilter: '10',
      lessonFilter: 'all',
      questionId: 'bal_10_2',
    });

    // Học sinh giơ tay & vẽ chỉ chỗ sai gửi ngược lại lên màn hình Giáo viên
    const raiseEvt = createAnnotateEvent({
      type: 'raise_hand',
      questionId: 'bal_10_2',
      author: 'student',
      meta: { active: true, allowStudentAnnotate: false },
    });
    const studentDrawEvt = createAnnotateEvent({
      type: 'pen',
      questionId: 'bal_10_2',
      strokeId: 'stk_hs1',
      points: [[0.5, 0.5], [0.6, 0.6]],
      author: 'student',
    });
    student.sendAnnotate(raiseEvt);
    student.sendAnnotate(studentDrawEvt);

    expect(teacherReceivedAnnotates.map((e) => e.type)).toEqual(['raise_hand', 'pen']);
    expect(teacherReceivedAnnotates[1].author).toBe('student');

    expect(buildAnnotateSyncPacket(null)).toBeNull();
    expect(buildNavSyncPacket({ gameId: 'drill', questionId: 'drl_10_1' }).kind).toBe('nav');

    teacher.close();
    student.close();
  });

  it('4. Hiển thị trạng thái P2P gọn nhẹ trên Toolbar & nút "Đồng bộ màn hình bài tập" trong App (0 LaTeX)', () => {
    expect(formatLiveSyncStatusBadge({ status: 'connected', roomCode: 'NN64CM23', peerCount: 1, role: 'teacher' })).toBe('Đã nối 1-1 (1 HS)');
    expect(formatLiveSyncStatusBadge({ status: 'waiting', roomCode: 'NN64CM23', peerCount: 0, role: 'teacher' })).toBe('Đang chờ HS vào mã NN64CM23...');
    expect(formatLiveSyncStatusBadge({ status: 'offline' })).toBe('Ngoại tuyến / Cục bộ');

    const toolbarHtml = renderToStaticMarkup(
      React.createElement(ChemAnnotateOverlay, {
        enabled: true,
        defaultTool: 'laser',
        liveSyncStatus: { status: 'connected', roomCode: 'NN64CM23', peerCount: 1, label: 'Đã nối 1-1 (1 HS)' },
      }),
    );
    expect(toolbarHtml).toContain('data-testid="annotate-live-status"');
    expect(toolbarHtml).toContain('Đã nối 1-1 (1 HS)');
    expect(toolbarHtml).not.toMatch(LATEX_RE);

    const code = encodeRoomCode({ grade: '10', chapterIds: ['k10_c3'], gameId: 'lewis' });
    const store = createMemoryStorage();
    unlockWithRoomCode(code, store);
    const roomAppHtml = withSimulatedWindow(
      { pathname: '/', search: '', sessionStorage: store },
      () => renderToStaticMarkup(React.createElement(App)),
    );
    expect(roomAppHtml).toContain('data-testid="live-sync-status-badge"');
    expect(roomAppHtml).toContain('data-testid="toggle-sync-navigation-btn"');
    expect(roomAppHtml).toContain('Đồng bộ màn hình bài tập');
    expect(roomAppHtml).not.toMatch(LATEX_RE);
  });
});
