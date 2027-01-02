// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import {
  ROOM_HOURS,
  createTimedCode,
  readTimedCode,
  formatRoomCode,
  normalizeRoomCode,
} from '../utils/maPhongCoHan';
import {
  cleanName,
  studentToken,
  buildKeys,
  checkStudent,
  duplicateNames,
  parseStudentList,
} from '../utils/matKhauHocSinh';
import { roomNow, syncRoomClock } from '../utils/gioMayChu';
import {
  GAMES,
} from '../data/constants';
import {
  CHO_LOP_12,
  ROOM_CHAPTER_BIT_SLOTS,
  encodeRoomScope,
  decodeRoomScope,
  createTimedRoomCode,
  decodeRoomCode,
  buildRoomJoinUrl,
  buildStudentShareUrl,
  resolveAccessState,
  unlockWithRoomCode,
  formatStudentZaloReport,
  LEGACY_LINK_BLOCKED_MSG,
  STORAGE_ROOM_KEY,
  TEACHER_SECRET,
} from '../utils/accessControl';
import { normalizeLiveRoomCode, getLiveRoomTopic } from '../utils/liveRoomSync';
import {
  LEGACY_TEACHER_MODE_STORAGE_KEY,
  TEACHER_MODE_STORAGE_KEY,
  readPersistedTeacherMode,
  writePersistedTeacherMode,
} from '../utils/teacherModePersist';
import App from '../App';

function createMemoryStorage() {
  const store = new Map();
  return {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
    clear: () => store.clear(),
  };
}

describe('PROMPT CHEMGAMES-KHOA-LINK', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
    window.history.replaceState({}, '', '/');
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  describe('1. Ba file phụ lục: maPhongCoHan, matKhauHocSinh, gioMayChu', () => {
    it('tạo và đọc lại đúng phạm vi, needPin, hạn; còn 1 ms thì được, đúng giờ hết hạn thì bị từ chối', () => {
      expect(ROOM_HOURS).toEqual([12, 24]);
      const baseNow = Date.UTC(2027, 0, 1, 2, 0, 0);
      for (const hours of [12, 24]) {
        for (const needPin of [false, true]) {
          const scope = 0x5A3C;
          const { code, expiresAt } = createTimedCode({ scope, hours, needPin, turn: 2, now: baseNow });
          expect(code).toHaveLength(8);
          expect(formatRoomCode(code)).toMatch(/^[2-9A-HJ-NP-Z]{4}-[2-9A-HJ-NP-Z]{4}$/);
          expect(normalizeRoomCode(`  ${formatRoomCode(code).toLowerCase()}  `)).toBe(code);

          // Còn 1 ms thì vẫn hợp lệ
          const okRes = readTimedCode(formatRoomCode(code), expiresAt - 1);
          expect(okRes.ok).toBe(true);
          expect(okRes.scope).toBe(scope);
          expect(okRes.needPin).toBe(needPin);
          expect(okRes.expiresAt).toBe(expiresAt);

          // Đúng giờ hết hạn thì bị từ chối
          const expRes = readTimedCode(code, expiresAt);
          expect(expRes.ok).toBe(false);
          expect(expRes.expired).toBe(true);
        }
      }
    });

    it('quá 24 giờ hoặc khác 12/24 giờ không tạo được; turn khác nhau ra mã khác nhau', () => {
      const baseNow = Date.UTC(2027, 0, 1, 2, 0, 0);
      expect(() => createTimedCode({ scope: 12, hours: 25, now: baseNow })).toThrow();
      expect(() => createTimedCode({ scope: 12, hours: 48, now: baseNow })).toThrow();
      expect(() => createTimedCode({ scope: 12, hours: 168, now: baseNow })).toThrow();

      const codes = new Set();
      for (let turn = 0; turn < 8; turn += 1) {
        const { code } = createTimedCode({ scope: 123, hours: 12, needPin: true, turn, now: baseNow });
        codes.add(code);
      }
      expect(codes.size).toBe(8);
    });

    it('tên có dấu, không dấu, hoa, thường ra cùng dấu kiểm tra; khác mã phòng thì không dùng được', () => {
      const roomA = 'TAMF7PX9';
      const roomB = 'K8PL2M4N';
      const k1 = studentToken({ room: roomA, name: 'Nam Nguyễn', pass: 'nam2k9' });
      const k2 = studentToken({ room: 'tamf-7px9', name: 'nam nguyen', pass: 'NAM2K9' });
      const k3 = studentToken({ room: roomA, name: '  NAM   NGUYỄN ', pass: 'nam 2k9' });
      expect(k1).toHaveLength(4);
      expect(k2).toBe(k1);
      expect(k3).toBe(k1);
      expect(checkStudent({ room: roomA, name: 'nam nguyen', pass: 'NAM2K9', keys: k1 })).toBe(true);
      expect(checkStudent({ room: roomB, name: 'Nam Nguyễn', pass: 'nam2k9', keys: k1 })).toBe(false);
      expect(cleanName('Đặng Thị Ánh')).toBe('dang thi anh');

      const parsed = parseStudentList('An Nguyễn\nan nguyen\nBình Trần');
      expect(parsed).toHaveLength(3);
      expect(duplicateNames(parsed)).toEqual([true, true, false]);
    });

    it('gioMayChu: roomNow() và syncRoomClock() đồng bộ an toàn khi fetch lỗi hoặc có header Date', async () => {
      expect(typeof roomNow()).toBe('number');
      vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
        headers: { get: () => new Date(Date.now()).toUTCString() },
      });
      const synced = await syncRoomClock(500);
      expect(Math.abs(synced - Date.now())).toBeLessThan(5000);
    });
  });

  describe('2. Scope 16 bit: mọi khối, mọi trò, từng chương và mã 8 ký tự đồng bộ trực tiếp', () => {
    it('mã hóa và giải mã chính xác mọi khối lớp, mọi trò chơi và từng chương (kể cả lớp 7, k10_c0, trò riêng lớp 12)', () => {
      const now = Date.UTC(2027, 0, 1, 2, 0, 0);

      for (const g of ['all', '7', '8', '9', '10', '11', '12']) {
        const s = encodeRoomScope({ grade: g, gameId: 'home', chapterIds: [] });
        const d = decodeRoomScope(s);
        expect(d.valid).toBe(true);
        expect(d.grade).toBe(g);
        expect(d.gameId).toBe('home');
        expect(d.chapterIds).toEqual([]);
      }

      // Mọi trò cơ bản trong 29 slot đầu
      for (const game of GAMES.slice(0, 29)) {
        const grade = String(game.grades?.[0] ?? '10');
        const created = createTimedRoomCode({ grade, gameId: game.id, chapterIds: [], hours: 12, now });
        const decoded = decodeRoomCode(created.code, now + 1000);
        expect(decoded.valid).toBe(true);
        expect(decoded.grade).toBe(grade);
        expect(decoded.gameId).toBe(game.id);
        expect(normalizeLiveRoomCode(created.formattedCode)).toBe(created.code);
        expect(getLiveRoomTopic(created.formattedCode)).toBe(`chemgames-live-${created.code}`);
      }

      // Các trò riêng lớp 12 trong CHO_LOP_12
      for (const gameId of Object.keys(CHO_LOP_12)) {
        const created = createTimedRoomCode({ grade: '12', gameId, chapterIds: ['k12_c1'], hours: 24, now });
        const decoded = decodeRoomCode(created.code, now + 1000);
        expect(decoded.valid).toBe(true);
        expect(decoded.grade).toBe('12');
        expect(decoded.gameId).toBe(gameId);
        expect(decoded.chapterIds).toEqual(['k12_c1']);
      }

      // Từng chương của các khối 7..12 + chương Mở đầu k10_c0
      for (const [gradeStr, chapters] of Object.entries(ROOM_CHAPTER_BIT_SLOTS)) {
        for (const chId of chapters) {
          const s = encodeRoomScope({ grade: gradeStr, gameId: 'drill', chapterIds: [chId] });
          const d = decodeRoomScope(s);
          expect(d.valid).toBe(true);
          expect(d.grade).toBe(gradeStr);
          expect(d.gameId).toBe('drill');
          expect(d.chapterIds).toEqual([chId]);
        }
      }
      const c0Scope = encodeRoomScope({ grade: '10', gameId: 'drill', chapterIds: ['k10_c0', 'k10_c1'] });
      const c0Dec = decodeRoomScope(c0Scope);
      expect(c0Dec.valid).toBe(true);
      expect(c0Dec.grade).toBe('10');
      expect(c0Dec.chapterIds).toEqual(['k10_c0', 'k10_c1']);
    });

    it('link gửi học sinh không chứa mã phòng hay mật khẩu; báo cáo Zalo có tên học sinh', () => {
      const base = buildRoomJoinUrl({ origin: 'https://chemgames.local' });
      expect(base).toBe('https://chemgames.local/join');
      const personal = buildRoomJoinUrl({ studentName: 'Nam Nguyễn', origin: 'https://chemgames.local' });
      expect(personal).toBe('https://chemgames.local/join?ten=Nam%20Nguy%E1%BB%85n');
      expect(personal).not.toContain('code=');
      expect(personal).not.toContain('pin=');

      const report = formatStudentZaloReport({
        studentName: 'Nam Nguyễn',
        gameTitle: 'Lewis & Electron',
        gradeLabel: 'Lớp 10',
        correctCount: 8,
        doneCount: 10,
      });
      expect(report).toContain('Nam Nguyễn');
      expect(report).toContain('8/10');
    });
  });

  describe('3. Khóa tất cả cách vào cũ và giữ nguyên ?teacher=1', () => {
    it('mọi link cũ (lock=1, sig, exp, ?code= 6 hoặc 8 ký tự, ?guest=1, ?preview=, ?key=) đều bị khóa', () => {
      const now = Date.UTC(2027, 0, 1, 2, 0, 0);
      const valid8 = createTimedRoomCode({ grade: '10', gameId: 'lewis', hours: 12, now }).code;
      const oldLockUrl = new URL(
        buildStudentShareUrl({ gameId: 'lewis', grade: '10', expiresInHours: 24, origin: 'https://chemgames.local', nowMs: now }),
      );

      const blockedCases = [
        { search: oldLockUrl.search, pathname: '/' },
        { search: '?code=NN643E', pathname: '/join' },
        { search: '?code=A7K3M9', pathname: '/' },
        { search: `?code=${valid8}`, pathname: '/join' },
        { search: '?guest=1', pathname: '/' },
        { search: '?preview=1', pathname: '/' },
        { search: `?key=${TEACHER_SECRET}`, pathname: '/' },
      ];

      for (const c of blockedCases) {
        const storage = createMemoryStorage();
        const st = resolveAccessState(c.search, storage, now, '', c.pathname, createMemoryStorage());
        expect(st.isLocked).toBe(true);
        expect(st.isRoomStudent).toBe(false);
        expect(st.isScopedStudent).toBe(false);
        expect(st.isGuestPreview).toBe(false);
        expect(st.isTeacher).toBe(false);
        expect(st.legacyLinkBlocked).toBe(true);
        expect(st.noticeMessage).toBe(LEGACY_LINK_BLOCKED_MSG);
      }

      // Mã 6 ký tự gõ tay cũng bị từ chối
      const manual6 = unlockWithRoomCode('A7K3M9', createMemoryStorage(), { now });
      expect(manual6.ok).toBe(false);
    });

    it('xóa toàn bộ khóa phiên cũ trong sessionStorage và localStorage khi mở trang', () => {
      const session = createMemoryStorage();
      const local = createMemoryStorage();
      session.setItem('chemgames_scoped_access', JSON.stringify({ allowedGame: 'lewis' }));
      session.setItem('chemgames_guest_preview', 'default_guest_preview');
      session.setItem('chemgames_room_session', JSON.stringify({ code: 'A7K3M9' }));
      session.setItem('chemgames_teacher_key', TEACHER_SECRET);
      local.setItem(LEGACY_TEACHER_MODE_STORAGE_KEY, '1');

      const st = resolveAccessState('', session, Date.now(), '', '/', local);
      expect(st.isLocked).toBe(true);
      expect(session.getItem('chemgames_scoped_access')).toBeNull();
      expect(session.getItem('chemgames_guest_preview')).toBeNull();
      expect(session.getItem('chemgames_room_session')).toBeNull();
      expect(session.getItem('chemgames_teacher_key')).toBeNull();
      expect(local.getItem(LEGACY_TEACHER_MODE_STORAGE_KEY)).toBeNull();
      expect(readPersistedTeacherMode({ localStorage: local })).toBe(false);

      writePersistedTeacherMode(true, { localStorage: local });
      expect(local.getItem(TEACHER_MODE_STORAGE_KEY)).toBe('1');
      expect(readPersistedTeacherMode({ localStorage: local })).toBe(true);
    });

    it('?teacher=1 vẫn mở được chế độ giáo viên và mở phòng mới không cần link cũ', () => {
      window.history.replaceState({}, '', '/?teacher=1');
      render(<App />);
      expect(screen.getByTestId('header-create-room-code-btn')).toBeTruthy();
    });

    it('phiên phòng mới lưu trong chemgames_phong_v3 và kiểm tra lại mỗi lần mở trang', () => {
      const now = Date.UTC(2027, 0, 1, 2, 0, 0);
      const created = createTimedRoomCode({ grade: '10', gameId: 'lewis', hours: 12, needPin: true, now });
      const keys = buildKeys({ room: created.code, students: [{ name: 'Nam Nguyễn', pass: 'nam2k9' }] });
      const session = createMemoryStorage();

      const res = unlockWithRoomCode(created.formattedCode, session, {
        name: 'Nam Nguyễn',
        pass: 'nam2k9',
        keys,
        fromLinkName: true,
        now,
      });
      expect(res.ok).toBe(true);
      expect(res.accessState.studentName).toBe('Nam Nguyễn');
      expect(session.getItem(STORAGE_ROOM_KEY)).toBeTruthy();

      // Mở lại trang khi còn hạn -> vào lại bài
      const restored = resolveAccessState('', session, now + 60000, '', '/', createMemoryStorage());
      expect(restored.isLocked).toBe(false);
      expect(restored.isRoomStudent).toBe(true);
      expect(restored.studentName).toBe('Nam Nguyễn');

      // Mở lại trang khi đã hết hạn -> đẩy ra màn hình nhập mã
      const expired = resolveAccessState('', session, created.expiresAt + 1000, '', '/', createMemoryStorage());
      expect(expired.isLocked).toBe(true);
      expect(expired.isExpired).toBe(true);
      expect(session.getItem(STORAGE_ROOM_KEY)).toBeNull();
    });
  });
});
