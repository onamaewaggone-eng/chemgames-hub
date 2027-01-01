import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

import App from '../App';
import AccessGate from '../components/AccessGate';
import { TeacherPanel } from '../components/SharedUI';
import PeriodicTableModal from '../components/PeriodicTableModal';
import ProgressBackupModal from '../components/ProgressBackupModal';
import { ALL_DATA, CURRICULUM_TREE } from '../data';
import { FEATURES } from '../config/features';
import {
  ROOM_CODE_ALPHABET,
  encodeRoomCode,
  decodeRoomCode,
  formatRoomCode,
  buildRoomJoinUrl,
  unlockWithRoomCode,
  resolveAccessState,
} from '../utils/accessControl';
import {
  PERIODIC_QUICK_ELEMENTS,
  searchPeriodicElements,
} from '../data/periodicTableData';
import {
  createEmptyProgress,
  recordStudentAttempt,
  getWrongItemIds,
  computeChapterBadges,
  encodeProgressBackup,
  decodeProgressBackup,
} from '../utils/studentProgress';
import {
  SCORE_CSV_HEADERS,
  buildScoreCsvContent,
  formatScoreOnTenScale,
} from '../utils/csvExport';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const readText = (rel) => readFileSync(resolve(ROOT, rel), 'utf8');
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

function withSimulatedWindow({ search = '', pathname = '/', sessionStorage = createMemoryStorage(), localStorage = createMemoryStorage() }, fn) {
  const hadWin = Object.prototype.hasOwnProperty.call(globalThis, 'window');
  const prevWin = globalThis.window;
  globalThis.window = {
    location: { origin: 'https://chemgames.local', pathname, search, hash: '', href: `https://chemgames.local${pathname}${search}` },
    sessionStorage,
    localStorage,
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

describe('Giai đoạn 1 – Trải nghiệm dạy & học ChemGames Hub v5.0', () => {
  it('1. Mã phòng 8 ký tự có hạn: encode/decode không chứa 0/O/1/I, kiểm tra lỗi, chặn link ?code= cũ và mở đúng lớp/chương/game', () => {
    const configs = [
      { grade: '10', chapterIds: ['k10_c3'], gameId: 'lewis' },
      { grade: '11', chapterIds: ['k11_c1', 'k11_c2'], gameId: 'home' },
      { grade: '12', chapterIds: ['k12_c5'], gameId: 'electro_eq' },
      { grade: '8', chapterIds: ['k8_c2'], gameId: 'lab' },
      { grade: 'all', chapterIds: [], gameId: 'balance' },
    ];

    for (const cfg of configs) {
      const code = encodeRoomCode(cfg);
      expect(code).toHaveLength(8);
      expect(code).not.toMatch(/[0O1I]/);
      for (const ch of code) {
        expect(ROOM_CODE_ALPHABET).toContain(ch);
      }

      const decoded = decodeRoomCode(code);
      expect(decoded.valid).toBe(true);
      expect(decoded.grade).toBe(cfg.grade);
      expect(decoded.chapterIds).toEqual(cfg.chapterIds);
      expect(decoded.gameId).toBe(cfg.gameId);
      expect(decoded.guest).toBe(true);

      const joinUrl = buildRoomJoinUrl({ origin: 'https://chemgames.vn' });
      expect(joinUrl).toBe('https://chemgames.vn/join');
      expect(joinUrl).not.toContain(code);
    }

    // Chặn mã sai/tampered/có 0, O, 1, I và mã 6 ký tự cũ
    expect(decodeRoomCode('ABC0E234').valid).toBe(false);
    expect(decodeRoomCode('ABC1E234').valid).toBe(false);
    expect(decodeRoomCode('ABC').valid).toBe(false);
    expect(decodeRoomCode('WYN669').valid).toBe(false);
    const validCode = encodeRoomCode({ grade: '10', chapterIds: ['k10_c3'], gameId: 'home' });
    const tamperedChar = validCode[0] === 'A' ? 'B' : 'A';
    expect(decodeRoomCode(`${tamperedChar}${validCode.slice(1)}`).valid).toBe(false);

    // Mở /join vào thẳng ô nhập mã phòng; ?code=... trên URL bị khóa
    const storage = createMemoryStorage();
    const joinWithoutCode = resolveAccessState('', storage, Date.now(), '', '/join');
    expect(joinWithoutCode.isLocked).toBe(true);
    expect(joinWithoutCode.joinRequested).toBe(true);
    expect(resolveAccessState(`?code=${validCode}`, createMemoryStorage(), Date.now(), '', '/join').isLocked).toBe(true);

    const joinGateHtml = renderToStaticMarkup(
      React.createElement(AccessGate, { onUnlock: () => false, onJoinRoom: () => ({ ok: false }), defaultJoinMode: true }),
    );
    expect(joinGateHtml).toContain('data-testid="room-code-input"');
    expect(joinGateHtml).toContain('Vào lớp làm bài');

    // Khi mở khóa bằng mã chỉ lấy Lớp 10 Chương 3 (home)
    const ch3Code = encodeRoomCode({ grade: '10', chapterIds: ['k10_c3'], gameId: 'home' });
    const roomRes = unlockWithRoomCode(ch3Code, storage);
    expect(roomRes.ok).toBe(true);
    expect(roomRes.accessState.isRoomStudent).toBe(true);
    expect(roomRes.accessState.isTeacher).toBe(false);
    expect(roomRes.accessState.allowedGrade).toBe('10');
    expect(roomRes.accessState.roomChapterIds).toEqual(['k10_c3']);

    const roomAppHtml = withSimulatedWindow({ search: '', pathname: '/', sessionStorage: storage }, () => (
      renderToStaticMarkup(React.createElement(App))
    ));
    expect(roomAppHtml).not.toContain('Đăng nhập Giáo viên');
    expect(roomAppHtml).toContain(`Phòng: ${formatRoomCode(ch3Code)}`);
    expect(roomAppHtml).not.toContain('Chế độ GV:');
    expect(roomAppHtml).toContain('Lewis &amp; Electron');
    expect(roomAppHtml).not.toContain('Phổ IR &amp; MS');

    // TeacherPanel có đủ nút Tạo mã phòng và Xuất bảng điểm CSV (bật cờ tính điểm trong phạm vi test)
    const prevScoring = FEATURES.scoring;
    FEATURES.scoring = true;
    try {
      const tpHtml = renderToStaticMarkup(
        React.createElement(TeacherPanel, {
          enabled: true,
          items: [ALL_DATA.find((x) => x.grade === 10 && x.chapterId === 'k10_c3')],
          currentIndex: 0,
          onSelectIndex: () => {},
          currentItem: ALL_DATA.find((x) => x.grade === 10 && x.chapterId === 'k10_c3'),
        }),
      );
      expect(tpHtml).toContain('data-testid="teacher-room-code-btn"');
      expect(tpHtml).toContain('Tạo mã phòng');
      expect(tpHtml).toContain('data-testid="teacher-export-csv-btn"');
      expect(tpHtml).toContain('Xuất bảng điểm CSV');
    } finally {
      FEATURES.scoring = prevScoring;
    }
  });

  it('2. Widget Bảng tuần hoàn: đủ nhóm A CK 1–6 + Sc..Zn + Ag, Au, Hg, tìm kiếm chuẩn & 0 LaTeX', () => {
    for (const sym of ['H', 'He', 'C', 'N', 'O', 'F', 'Na', 'Cl', 'K', 'Ca', 'Sc', 'Cr', 'Mn', 'Fe', 'Cu', 'Zn', 'Br', 'Ag', 'I', 'Ba', 'Au', 'Hg', 'Rn']) {
      expect(PERIODIC_QUICK_ELEMENTS.some((e) => e.symbol === sym), `Thiếu nguyên tố ${sym}`).toBe(true);
    }
    expect(JSON.stringify(PERIODIC_QUICK_ELEMENTS)).not.toMatch(LATEX_RE);

    expect(searchPeriodicElements('sắt').some((e) => e.symbol === 'Fe')).toBe(true);
    expect(searchPeriodicElements('79').some((e) => e.symbol === 'Au')).toBe(true);
    expect(searchPeriodicElements('cl').some((e) => e.symbol === 'Cl')).toBe(true);

    const ptHtml = renderToStaticMarkup(
      React.createElement(PeriodicTableModal, { open: true, onClose: () => {} }),
    );
    expect(ptHtml).toContain('data-testid="pt-modal-search"');
    expect(ptHtml).toContain('data-testid="pt-detail-card"');
    expect(ptHtml).toContain('Cấu hình electron');
    expect(ptHtml).toContain('Độ âm điện (Pauling)');
    expect(ptHtml).toContain('Số oxi hóa phổ biến');
    expect(ptHtml).toContain('[Ar]3d⁶4s²');
    expect(ptHtml).not.toMatch(LATEX_RE);

    // Thanh công cụ App luôn có nút mở nhanh Bảng tuần hoàn
    const appTeacherHtml = withSimulatedWindow({ search: '?teacher=1' }, () => renderToStaticMarkup(React.createElement(App)));
    expect(appTeacherHtml).toContain('data-testid="open-periodic-table-btn"');
    expect(appTeacherHtml).toContain('Bảng tuần hoàn');
  });

  it('3. Ôn tập câu sai (đúng 2 lần liên tiếp tự gỡ), Streak & Sao lưu/Khôi phục mã ẩn danh', () => {
    let p = createEmptyProgress();

    // Làm sai drl_10_1 -> đưa vào wrongItems
    p = recordStudentAttempt(p, { itemId: 'drl_10_1', isCorrect: false, dateStr: '2026-12-05' });
    expect(getWrongItemIds(p)).toEqual(['drl_10_1']);
    expect(p.streak).toBe(1);
    expect(p.wrongItems.drl_10_1.consecutiveCorrect).toBe(0);

    // Làm đúng lần 1 (sang ngày hôm sau) -> streak tăng lên 2, vẫn giữ trong wrongItems với consecutiveCorrect = 1
    p = recordStudentAttempt(p, { itemId: 'drl_10_1', isCorrect: true, dateStr: '2026-12-06' });
    expect(p.streak).toBe(2);
    expect(getWrongItemIds(p)).toEqual(['drl_10_1']);
    expect(p.wrongItems.drl_10_1.consecutiveCorrect).toBe(1);

    // Nếu lại sai -> reset consecutiveCorrect về 0
    p = recordStudentAttempt(p, { itemId: 'drl_10_1', isCorrect: false, dateStr: '2026-12-06' });
    expect(p.wrongItems.drl_10_1.consecutiveCorrect).toBe(0);

    // Đúng liên tiếp 2 lần -> tự động gỡ khỏi danh sách câu sai!
    p = recordStudentAttempt(p, { itemId: 'drl_10_1', isCorrect: true, dateStr: '2026-12-06' });
    expect(getWrongItemIds(p)).toEqual(['drl_10_1']);
    p = recordStudentAttempt(p, { itemId: 'drl_10_1', isCorrect: true, dateStr: '2026-12-06' });
    expect(getWrongItemIds(p)).toEqual([]);

    // Cộng thêm câu để mở huy hiệu chương
    for (const id of ['drl_10_2', 'drl_10_3', 'drl_10_4']) {
      p = recordStudentAttempt(p, { itemId: id, isCorrect: true, dateStr: '2026-12-06' });
    }
    const badges = computeChapterBadges(p.solvedIds, ALL_DATA, CURRICULUM_TREE);
    expect(badges.length).toBeGreaterThanOrEqual(1);

    // Xuất & khôi phục mã ẩn danh CGV5-...
    const backup = encodeProgressBackup(p);
    expect(backup.startsWith('CGV5-')).toBe(true);
    const restored = decodeProgressBackup(backup);
    expect(restored.ok).toBe(true);
    expect(restored.progress.streak).toBe(2);
    expect(restored.progress.solvedIds).toContain('drl_10_1');
    expect(decodeProgressBackup(`${backup}tamper`).ok).toBe(false);

    const backupHtml = renderToStaticMarkup(
      React.createElement(ProgressBackupModal, { open: true, onClose: () => {}, progress: p, badges }),
    );
    expect(backupHtml).toContain('data-testid="backup-code-output"');
    expect(backupHtml).toContain('data-testid="restore-code-input"');

    // App hiển thị nút Ôn câu hay sai (N câu) khi có câu sai lưu trong localStorage
    const ls = createMemoryStorage();
    const pWithWrong = recordStudentAttempt(createEmptyProgress(), { itemId: 'drl_10_60', isCorrect: false, dateStr: '2026-12-06' });
    ls.setItem('chemgames_student_progress_v1', JSON.stringify(pWithWrong));
    const appHtml = withSimulatedWindow({ search: '?teacher=1', localStorage: ls }, () => (
      renderToStaticMarkup(React.createElement(App))
    ));
    expect(appHtml).toContain('data-testid="wrong-review-toggle-btn"');
    expect(appHtml).toContain('Ôn câu hay sai (1 câu)');
    expect(appHtml).toContain('data-testid="open-backup-modal-btn"');
  });

  it('4. Xuất bảng điểm CSV chuẩn UTF-8 BOM (đầy đủ 6 cột Excel tiếng Việt), thẻ SEO/OG & CSS mobile', () => {
    expect(SCORE_CSV_HEADERS).toEqual([
      'Họ tên/Mã HS',
      'Khối lớp',
      'Trò chơi/Chuyên đề',
      'Số câu đúng/Tổng số câu',
      'Điểm hệ 10',
      'Thời gian hoàn thành',
    ]);
    expect(formatScoreOnTenScale(8, 10)).toBe('8.0');
    expect(formatScoreOnTenScale(9, 12)).toBe('7.5');

    const csv = buildScoreCsvContent([
      {
        studentName: 'Nguyễn Minh Anh - 10A1',
        gradeLabel: 'Lớp 10',
        topicOrGame: 'Ch. 3: Liên kết hóa học (Công thức Lewis)',
        correctCount: 9,
        totalCount: 10,
        completedAt: '4 phút 15 giây',
      },
    ]);
    expect(csv.charCodeAt(0)).toBe(0xFEFF); // UTF-8 BOM cho Excel tiếng Việt
    expect(csv).toContain('Họ tên/Mã HS,Khối lớp,Trò chơi/Chuyên đề,Số câu đúng/Tổng số câu,Điểm hệ 10,Thời gian hoàn thành');
    expect(csv).toContain('Nguyễn Minh Anh - 10A1,Lớp 10,Ch. 3: Liên kết hóa học (Công thức Lewis),9/10,9.0,4 phút 15 giây');

    const htmlDoc = readText('index.html');
    expect(htmlDoc).toContain('property="og:title"');
    expect(htmlDoc).toContain('property="og:description"');
    expect(htmlDoc).toContain('property="og:type"');
    expect(htmlDoc).toContain('name="twitter:card"');
    expect(htmlDoc).toContain('GDPT 2018');
    expect(htmlDoc).toContain('Kết nối tri thức');

    const cssDoc = readText('src/index.css');
    expect(cssDoc).toContain('overflow-x: hidden');
    expect(cssDoc).toContain('.formula-scroll');
  });
});
