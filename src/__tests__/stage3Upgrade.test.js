import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

import App from '../App';
import ChemToolkitModal from '../components/ChemToolkitModal';
import { TeacherPanel } from '../components/SharedUI';
import { FEATURES } from '../config/features';
import { encodeRoomCode, resolveAccessState } from '../utils/accessControl';
import {
  STANDARD_MOLAR_VOLUME_25C,
  ACTIVITY_SERIES_METALS,
  SOLUBILITY_ANIONS,
  SOLUBILITY_ROWS,
  analyzeToolkitFormula,
  calcStoichiometryFromInputs,
} from '../utils/chemToolkit';
import {
  getComboMultiplier,
  calcSpeedrunQuestionPoints,
  encodeSpeedrunScoreCode,
  decodeSpeedrunScoreCode,
  parseClassLeaderboardText,
} from '../utils/speedrunScore';
import {
  createEmptyProgress,
  recordStudentAttempt,
  getWrongItemIds,
  getChemRank,
  computeDailyQuests,
  computeTopicAnalytics,
  encodeProgressBackup,
  decodeProgressBackup,
} from '../utils/studentProgress';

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

function withSimulatedWindow({ pathname = '/', search = '' }, fn) {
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

describe('Giai đoạn 3 – Vercel SPA Rewrite, Công cụ Hóa, Speedrun Leaderboard & Daily Quests', () => {
  it('1. Cấu hình vercel.json fix 404 SPA & chặn mọi link /join?code= / ?join=1&code= (kể cả 6 và 8 ký tự)', () => {
    const vercelConfig = JSON.parse(readFileSync(resolve(ROOT, 'vercel.json'), 'utf8'));
    expect(vercelConfig.trailingSlash).toBe(false);
    expect(Array.isArray(vercelConfig.rewrites)).toBe(true);
    expect(vercelConfig.rewrites[0]).toEqual({
      source: '/(.*)',
      destination: '/index.html',
    });

    const code = encodeRoomCode({
      grade: '10',
      chapterIds: ['k10_c3'],
      gameId: 'intermolecular',
    });
    expect(code).toMatch(/^[A-Z2-9]{8}$/);

    // Link có ?code= không tự vào, luôn khóa về màn hình nhập mã
    const r1 = withSimulatedWindow({ pathname: '/join', search: `?code=${code}` }, () => resolveAccessState());
    expect(r1.isLocked).toBe(true);
    expect(r1.isRoomStudent).toBe(false);
    expect(r1.joinRequested).toBe(true);
    expect(r1.legacyLinkBlocked).toBe(true);

    const r2 = withSimulatedWindow({ pathname: '/join/', search: '?code=WYN669' }, () => resolveAccessState());
    expect(r2.isLocked).toBe(true);
    expect(r2.legacyLinkBlocked).toBe(true);

    const r3 = withSimulatedWindow({ pathname: '/', search: `?join=1&code=${code}` }, () => resolveAccessState());
    expect(r3.isLocked).toBe(true);
    expect(r3.legacyLinkBlocked).toBe(true);

    // Mở thẳng /join (không kèm ?code=) -> vào màn hình nhập mã không báo lỗi link cũ
    const r4 = withSimulatedWindow({ pathname: '/join', search: '' }, () => resolveAccessState());
    expect(r4.isLocked).toBe(true);
    expect(r4.joinRequested).toBe(true);
    expect(r4.legacyLinkBlocked).toBe(false);
  });

  it('2. ChemToolkit: Tính M, % khối lượng (Unicode/ASCII/ngậm nước/chữ thường), Bảng tính tan & 24,79 L/mol', () => {
    const h2so4 = analyzeToolkitFormula('H₂SO₄');
    expect(h2so4.valid).toBe(true);
    expect(h2so4.unicode).toBe('H₂SO₄');
    expect(h2so4.molarMass).toBeCloseTo(98, 1);
    const pctSum = h2so4.breakdown.reduce((acc, el) => acc + el.percent, 0);
    expect(pctSum).toBeCloseTo(100, 0);

    const hydrate = analyzeToolkitFormula('CuSO4.5H2O');
    expect(hydrate.valid).toBe(true);
    expect(hydrate.unicode).toBe('CuSO₄·5H₂O');
    expect(hydrate.molarMass).toBeCloseTo(250, 1);

    const feSalt = analyzeToolkitFormula('Fe2(SO4)3');
    expect(feSalt.valid).toBe(true);
    expect(feSalt.molarMass).toBeCloseTo(400, 1);

    const sloppy1 = analyzeToolkitFormula('h2so4');
    expect(sloppy1.valid).toBe(true);
    expect(sloppy1.molarMass).toBeCloseTo(98, 1);

    const sloppy2 = analyzeToolkitFormula('cuso4.5h2o');
    expect(sloppy2.valid).toBe(true);
    expect(sloppy2.molarMass).toBeCloseTo(250, 1);

    expect(STANDARD_MOLAR_VOLUME_25C).toBe(24.79);
    expect(ACTIVITY_SERIES_METALS[0].sym).toBe('K');
    expect(ACTIVITY_SERIES_METALS[ACTIVITY_SERIES_METALS.length - 1].sym).toBe('Au');
    const so4Idx = SOLUBILITY_ANIONS.indexOf('SO₄²⁻');
    expect(so4Idx).toBeGreaterThanOrEqual(0);
    expect(SOLUBILITY_ROWS.find(r => r.cation === 'Ba²⁺')?.vals[so4Idx]).toBe('K');

    const stoich = calcStoichiometryFromInputs({ m: 4.9, M: 98 });
    expect(stoich.n).toBeCloseTo(0.05, 4);
    expect(stoich.V).toBeCloseTo(0.05 * 24.79, 4);

    const modalHtml = renderToStaticMarkup(
      React.createElement(ChemToolkitModal, { open: true, onClose: () => {} }),
    );
    expect(modalHtml).toContain('data-testid="chem-toolkit-modal"');
    expect(modalHtml).toContain('data-testid="toolkit-tab-solubility"');
    expect(modalHtml).toContain('data-testid="toolkit-tab-convert"');
    expect(modalHtml).toContain('CuSO₄·5H₂O');
    expect(modalHtml).toContain('24,79 L');
    expect(LATEX_RE.test(modalHtml)).toBe(false);
  });

  it('3. Speedrun Combo, Mã điểm SCORE-... & Bảng xếp hạng lớp (TeacherPanel Podium Top 3)', () => {
    expect(getComboMultiplier(0)).toBe(1);
    expect(getComboMultiplier(1)).toBe(1);
    expect(getComboMultiplier(2)).toBe(2);
    expect(getComboMultiplier(3)).toBe(3);
    expect(getComboMultiplier(5)).toBe(4);

    expect(calcSpeedrunQuestionPoints({ isCorrect: true, nextStreak: 4, elapsedSinceLastSec: 2 })).toBe(450);
    expect(calcSpeedrunQuestionPoints({ isCorrect: false, nextStreak: 0, elapsedSinceLastSec: 2 })).toBe(0);

    const codeAn = encodeSpeedrunScoreCode({
      grade: '10',
      correctCount: 19,
      totalCount: 20,
      totalPoints: 2450,
      durationSec: 60,
      maxCombo: 6,
    });
    expect(codeAn).toMatch(/^SCORE-K10-9\.5-2450-19-20-60S-X6-[A-Z0-9]{4}$/);

    const decoded = decodeSpeedrunScoreCode(codeAn);
    expect(decoded.valid).toBe(true);
    expect(decoded.gradeLabel).toBe('Lớp 10');
    expect(decoded.score10).toBe(9.5);
    expect(decoded.totalPoints).toBe(2450);

    const tampered = decodeSpeedrunScoreCode(codeAn.replace('-2450-', '-9999-'));
    expect(tampered.valid).toBe(false);

    const codeBinh = encodeSpeedrunScoreCode({
      grade: '10',
      correctCount: 20,
      totalCount: 20,
      totalPoints: 3100,
      durationSec: 60,
      maxCombo: 8,
    });
    const codeChi = encodeSpeedrunScoreCode({
      grade: '10',
      correctCount: 16,
      totalCount: 20,
      totalPoints: 1800,
      durationSec: 90,
      maxCombo: 3,
    });

    const board = parseClassLeaderboardText([
      `[ChemGames Hub] Nguyễn Văn An | ${codeAn}`,
      `Trần Thị Bình: ${codeBinh}`,
      `Lê Minh Chi - ${codeChi}`,
      'Tin nhắn chat bình thường không có mã',
    ].join('\n'));

    expect(board.count).toBe(3);
    expect(board.top3[0].studentName).toBe('Trần Thị Bình');
    expect(board.top3[1].studentName).toBe('Nguyễn Văn An');
    expect(board.top3[2].studentName).toBe('Lê Minh Chi');
    expect(Number(board.averageScore10)).toBeCloseTo((10 + 9.5 + 8) / 3, 1);

    const prevScoring = FEATURES.scoring;
    FEATURES.scoring = true;
    try {
      const panelHtml = renderToStaticMarkup(
        React.createElement(TeacherPanel, {
          enabled: true,
          items: [{ id: 'drl_10_1', grade: 10, chapterId: 'c10_1', gameId: 'drill', topicName: 'Nguyên tử' }],
          currentIndex: 0,
          onSelectIndex: () => {},
          currentItem: { id: 'drl_10_1', grade: 10, chapterId: 'c10_1', gameId: 'drill', topicName: 'Nguyên tử' },
        }),
      );
      expect(panelHtml).toContain('data-testid="teacher-leaderboard-btn"');
      expect(LATEX_RE.test(panelHtml)).toBe(false);
    } finally {
      FEATURES.scoring = prevScoring;
    }
  });

  it('4. Nhiệm vụ hằng ngày, Huy hiệu XP, Phân tích điểm yếu <60% & tương thích ngược mã CGV5-', () => {
    let prog = createEmptyProgress();
    // 1 câu sai ở c10_3, sau đó thêm 2 câu sai nữa => tỷ lệ < 60% ở Chương 3
    prog = recordStudentAttempt(prog, {
      itemId: 'im_10_1',
      isCorrect: false,
      grade: 10,
      chapterId: 'c10_3',
      chapterLabel: 'Chương 3: Liên kết hóa học',
      comboCount: 0,
      dateStr: '2026-12-06',
    });
    prog = recordStudentAttempt(prog, {
      itemId: 'im_10_2',
      isCorrect: false,
      grade: 10,
      chapterId: 'c10_3',
      chapterLabel: 'Chương 3: Liên kết hóa học',
      comboCount: 0,
      dateStr: '2026-12-06',
    });
    prog = recordStudentAttempt(prog, {
      itemId: 'drl_10_1',
      isCorrect: true,
      grade: 10,
      chapterId: 'c10_1',
      chapterLabel: 'Chương 1: Cấu tạo nguyên tử',
      comboCount: 5,
      dateStr: '2026-12-06',
    });

    const analytics = computeTopicAnalytics(prog);
    const ch3 = analytics.find(a => a.chapterId === 'c10_3');
    const ch1 = analytics.find(a => a.chapterId === 'c10_1');
    expect(ch3.needsReview).toBe(true);
    expect(ch3.accuracyPct).toBe(0);
    expect(ch1.needsReview).toBe(false);
    expect(ch1.accuracyPct).toBe(100);

    // Đúng 2 lần liên tiếp im_10_1 => tự gỡ khỏi danh sách sai + cộng wrongReviewedToday
    prog = recordStudentAttempt(prog, {
      itemId: 'im_10_1',
      isCorrect: true,
      grade: 10,
      chapterId: 'c10_3',
      comboCount: 2,
      dateStr: '2026-12-06',
    });
    prog = recordStudentAttempt(prog, {
      itemId: 'im_10_1',
      isCorrect: true,
      grade: 10,
      chapterId: 'c10_3',
      comboCount: 3,
      dateStr: '2026-12-06',
    });
    expect(getWrongItemIds(prog)).toEqual(['im_10_2']);

    const quests = computeDailyQuests(prog, '2026-12-06');
    expect(quests).toHaveLength(3);
    expect(quests.find(q => q.id === 'quest_combo_5').completed).toBe(true);
    expect(quests.find(q => q.id === 'quest_correct_10').current).toBe(3);

    expect(getChemRank(0).title).toBe('Tân binh Phòng Lab');
    expect(getChemRank(650).title).toBe('Bậc thầy Hóa học');

    // Kiểm tra tương thích ngược: encode -> decode giữ nguyên topicStats & xp
    const backup = encodeProgressBackup(prog);
    const restored = decodeProgressBackup(backup);
    expect(restored.ok).toBe(true);
    expect(restored.progress.xp).toBe(prog.xp);
    expect(restored.progress.topicStats['10::c10_3'].total).toBe(4);
  });

  it('5. App.jsx render nút Công cụ Hóa, Daily Quests, Topic Analytics ở Home & thanh Speedrun khi vào game (0 LaTeX)', () => {
    const prevScoring = FEATURES.scoring;
    const prevSpeedrun = FEATURES.speedrun;
    FEATURES.scoring = true;
    FEATURES.speedrun = true;
    try {
      const homeHtml = withSimulatedWindow({ pathname: '/', search: '?teacher=1' }, () =>
        renderToStaticMarkup(React.createElement(App)),
      );
      expect(homeHtml).toContain('data-testid="open-chem-toolkit-btn"');
      expect(homeHtml).toContain('data-testid="student-rank-badge"');
      expect(homeHtml).toContain('data-testid="daily-quests-card"');
      expect(homeHtml).toContain('data-testid="topic-analytics-card"');
      expect(homeHtml).not.toContain('role="dialog"');
      expect(LATEX_RE.test(homeHtml)).toBe(false);

      const gameHtml = withSimulatedWindow({ pathname: '/', search: '?teacher=1&game=lewis&grade=10' }, () =>
        renderToStaticMarkup(React.createElement(App)),
      );
      expect(gameHtml).toContain('data-testid="speedrun-mode-bar"');
      expect(gameHtml).toContain('data-testid="speedrun-start-60-btn"');
      expect(gameHtml).toContain('data-testid="speedrun-start-90-btn"');
      expect(LATEX_RE.test(gameHtml)).toBe(false);
    } finally {
      FEATURES.scoring = prevScoring;
      FEATURES.speedrun = prevSpeedrun;
    }
  });
});
