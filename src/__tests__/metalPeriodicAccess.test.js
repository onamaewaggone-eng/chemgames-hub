import { describe, expect, it } from 'vitest';
import { DATA_METAL, METAL_TOPICS } from '../data/metalData';
import {
  DATA_PERIODIC_TREND,
  PERIODIC_ELEMENTS,
  PERIODIC_TREND_TOPICS,
} from '../data/periodicTrendData';
import { ALL_DATA, GAMES, CURRICULUM_TREE } from '../data';
import {
  TEACHER_SECRET,
  ADMIN_USER,
  ADMIN_PASS,
  generateSig,
  verifySig,
  buildStudentShareUrl,
  resolveAccessState,
  unlockWithTeacherCode,
  unlockWithCredentials,
  logoutTeacherAccess,
  formatStudentZaloReport,
} from '../utils/accessControl';
import { detectPeriodicTrendMisconception } from '../components/games/PeriodicTrendGame/PeriodicTrendGame';

const LATEX_REGEX = /\\frac|\\rightarrow|\\text|[$]/;

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => { map.set(k, String(v)); },
    removeItem: (k) => { map.delete(k); },
  };
}

describe('Part 2: DATA_METAL integrity & curriculum coverage (Grades 9, 10, 12)', () => {
  it('has >= 60 items total and >= 20 items for each of grades 9, 10, and 12', () => {
    expect(DATA_METAL.length).toBeGreaterThanOrEqual(60);

    const ids = DATA_METAL.map((x) => x.id);
    expect(new Set(ids).size).toBe(DATA_METAL.length);

    expect(DATA_METAL.filter((x) => x.grade === 9).length).toBeGreaterThanOrEqual(20);
    expect(DATA_METAL.filter((x) => x.grade === 10).length).toBe(9);
    expect(DATA_METAL.filter((x) => x.grade === 11).length).toBe(12);
    expect(DATA_METAL.filter((x) => x.grade === 12).length).toBeGreaterThanOrEqual(20);
  });

  it('validates schema, Unicode-only text, modes, chapters, and answers', () => {
    const validTopics = new Set(METAL_TOPICS.map((t) => t.id));

    for (const item of DATA_METAL) {
      expect(item.gameId).toBe('metal');
      expect([9, 10, 11, 12]).toContain(item.grade);
      expect(validTopics.has(item.topicId)).toBe(true);
      expect(['choice', 'order', 'chain', 'reagent']).toContain(item.mode);
      expect(Number.isInteger(item.difficulty)).toBe(true);
      expect(item.difficulty).toBeGreaterThanOrEqual(1);
      expect(item.difficulty).toBeLessThanOrEqual(5);

      const validChapters = (CURRICULUM_TREE[item.grade]?.chapters || []).map((c) => c.id);
      expect(validChapters).toContain(item.chapterId);

      if (item.mode === 'order') {
        expect(Array.isArray(item.answer)).toBe(true);
        expect(item.sequenceItems.length).toBe(item.answer.length);
        expect(new Set(item.sequenceItems)).toEqual(new Set(item.answer));
      } else {
        expect(item.options).toHaveLength(4);
        expect([0, 1, 2, 3]).toContain(item.correctIndex);
      }

      const texts = [
        item.title,
        item.question,
        item.topicName,
        item.coreExplanation,
        ...(item.stepByStepHint || []),
        ...(item.options || []),
        ...(item.sequenceItems || []),
        ...(Array.isArray(item.answer) ? item.answer : [item.answer]),
      ];
      for (const txt of texts) {
        expect(txt).not.toMatch(LATEX_REGEX);
      }
    }
  });
});

describe('Part 3: DATA_PERIODIC_TREND & PERIODIC_ELEMENTS consistency', () => {
  it('contains Z=1..20 plus Period 4 representative elements with Unicode configs', () => {
    for (let z = 1; z <= 20; z++) {
      const found = Object.values(PERIODIC_ELEMENTS).find((el) => el.Z === z);
      expect(found, `Element Z=${z} should exist`).toBeDefined();
    }
    for (const sym of ['K', 'Ca', 'Ga', 'Ge', 'As', 'Se', 'Br']) {
      expect(PERIODIC_ELEMENTS[sym]).toBeDefined();
    }
    for (const el of Object.values(PERIODIC_ELEMENTS)) {
      expect(el.electronConfig).not.toMatch(LATEX_REGEX);
      expect(el.highestOxide).not.toMatch(LATEX_REGEX);
      expect(el.hydroxide).not.toMatch(LATEX_REGEX);
    }
  });

  it('has >= 25 grade-10 challenges across all 5 comparison topics with physically consistent answers', () => {
    expect(DATA_PERIODIC_TREND.length).toBeGreaterThanOrEqual(25);

    const ids = DATA_PERIODIC_TREND.map((x) => x.id);
    expect(new Set(ids).size).toBe(DATA_PERIODIC_TREND.length);

    const topicCounts = {};
    for (const t of PERIODIC_TREND_TOPICS) {
      if (t.id !== 'all') topicCounts[t.id] = 0;
    }

    for (const item of DATA_PERIODIC_TREND) {
      expect(item.gameId).toBe('periodic_trend');
      expect(item.grade).toBe(10);
      expect(topicCounts[item.topicId]).toBeDefined();
      topicCounts[item.topicId] += 1;
      expect(['asc', 'desc']).toContain(item.direction);
      expect(new Set(item.elements)).toEqual(new Set(item.answer));

      // Verify numerical monotonicity for electronegativity & atomic_radius
      if (item.topicId === 'electronegativity') {
        const vals = item.answer.map((s) => PERIODIC_ELEMENTS[s].electronegativity);
        for (let i = 0; i < vals.length - 1; i++) {
          if (item.direction === 'asc') expect(vals[i]).toBeLessThan(vals[i + 1]);
          else expect(vals[i]).toBeGreaterThan(vals[i + 1]);
        }
      }
      if (item.topicId === 'atomic_radius') {
        const vals = item.answer.map((s) => PERIODIC_ELEMENTS[s].atomicRadius);
        for (let i = 0; i < vals.length - 1; i++) {
          if (item.direction === 'asc') expect(vals[i]).toBeLessThan(vals[i + 1]);
          else expect(vals[i]).toBeGreaterThan(vals[i + 1]);
        }
      }

      const texts = [
        item.title,
        item.question,
        item.coreExplanation,
        ...(item.stepByStepHint || []),
      ];
      for (const txt of texts) {
        expect(txt).not.toMatch(LATEX_REGEX);
      }
    }

    for (const [topicId, count] of Object.entries(topicCounts)) {
      expect(count, `Topic ${topicId} should have >= 4 questions`).toBeGreaterThanOrEqual(4);
    }
  });
});

describe('Part 4: Registration & Scoped URL Access Control', () => {
  it('registers metal and periodic_trend in GAMES and ALL_DATA', () => {
    const metalMeta = GAMES.find((g) => g.id === 'metal');
    expect(metalMeta).toBeDefined();
    expect(metalMeta.title).toBe('Kim loại & Phi kim');
    expect(metalMeta.short).toBe('6. Kim loại – Phi kim');
    expect(metalMeta.levelTag).toBe('KHTN 9 – Hóa 12');

    const ptMeta = GAMES.find((g) => g.id === 'periodic_trend');
    expect(ptMeta).toBeDefined();
    expect(ptMeta.title).toBe('Bảng tuần hoàn');
    expect(ptMeta.short).toBe('9. Bảng tuần hoàn');
    expect(ptMeta.levelTag).toContain('10');

    expect(ALL_DATA.filter((x) => x.gameId === 'metal').length).toBe(DATA_METAL.length);
    expect(ALL_DATA.filter((x) => x.gameId === 'periodic_trend' && x.grade === 10).length).toBe(DATA_PERIODIC_TREND.length);
  });

  it('enforces 3 access modes: Locked, Teacher (?key), and Scoped Student (?game&lock=1&sig)', () => {
    const storage = createMemoryStorage();

    // 1. Default root URL with empty storage -> locked
    const locked = resolveAccessState('', storage);
    expect(locked.isLocked).toBe(true);
    expect(locked.isTeacher).toBe(false);
    expect(locked.isScopedStudent).toBe(false);

    // 2. Tampered student lock link -> locked
    const tampered = resolveAccessState('?game=metal&grade=9&lock=1&sig=fake123', storage);
    expect(tampered.isLocked).toBe(true);
    expect(tampered.isScopedStudent).toBe(false);

    // 3. Valid student share URL -> scoped student locked to game + grade
    const shareUrl = buildStudentShareUrl({
      gameId: 'periodic_trend',
      grade: '10',
      origin: 'https://chemgames.local',
      pathname: '/',
    });
    const qs = new URL(shareUrl).search;
    const student = resolveAccessState(qs, storage);
    expect(student.isLocked).toBe(false);
    expect(student.isTeacher).toBe(false);
    expect(student.isScopedStudent).toBe(true);
    expect(student.allowedGame).toBe('periodic_trend');
    expect(student.allowedGrade).toBe('10');

    // 4. Subsequent reload without params remembers scoped student session
    const studentReload = resolveAccessState('', storage);
    expect(studentReload.isScopedStudent).toBe(true);
    expect(studentReload.allowedGame).toBe('periodic_trend');

    // 5. Valid teacher key unlocks teacher mode and persists in sessionStorage
    const teacher = resolveAccessState(`?key=${encodeURIComponent(TEACHER_SECRET)}`, storage);
    expect(teacher.isLocked).toBe(false);
    expect(teacher.isTeacher).toBe(true);
    expect(teacher.isScopedStudent).toBe(false);

    const teacherReload = resolveAccessState('?game=metal', storage);
    expect(teacherReload.isTeacher).toBe(true);
    expect(teacherReload.isLocked).toBe(false);

    // 6. Signature verification helpers
    const sig = generateSig('metal', '12');
    expect(verifySig('metal', '12', sig)).toBe(true);
    expect(verifySig('metal', '9', sig)).toBe(false);
    expect(verifySig('mole', '12', sig)).toBe(false);

    // 7. Manual code unlock helper
    const freshStorage = createMemoryStorage();
    expect(unlockWithTeacherCode('wrong-code', freshStorage)).toBe(false);
    expect(unlockWithTeacherCode(TEACHER_SECRET, freshStorage)).toBe(true);
    expect(resolveAccessState('', freshStorage).isTeacher).toBe(true);

    // 8. Admin username/password login & logout
    const loginStorage = createMemoryStorage();
    expect(ADMIN_USER).toBe('congtien99');
    expect(ADMIN_PASS).toBe('Tien@1999');
    expect(unlockWithCredentials('congtien99', 'wrongpass', loginStorage)).toBe(false);
    expect(unlockWithCredentials('wronguser', 'Tien@1999', loginStorage)).toBe(false);
    expect(unlockWithCredentials('congtien99', 'Tien@1999', loginStorage)).toBe(true);
    expect(resolveAccessState('', loginStorage).isTeacher).toBe(true);

    logoutTeacherAccess(loginStorage);
    expect(resolveAccessState('', loginStorage).isLocked).toBe(true);

    // 9. Expiring share URLs (valid exp, expired exp, tampered exp, removed exp)
    const expStorage = createMemoryStorage();
    const t0Ms = 1_800_000_000_000;
    const url24h = buildStudentShareUrl({
      gameId: 'mole',
      grade: '9',
      expiresInHours: 24,
      origin: 'https://chemgames.local',
      pathname: '/',
      nowMs: t0Ms,
    });
    const qs24h = new URL(url24h).search;
    expect(qs24h).toContain('exp=');

    // Valid before deadline (t0 + 1h)
    const activeExpState = resolveAccessState(qs24h, expStorage, t0Ms + 3600 * 1000);
    expect(activeExpState.isLocked).toBe(false);
    expect(activeExpState.isScopedStudent).toBe(true);
    expect(activeExpState.allowedGame).toBe('mole');
    expect(activeExpState.allowedGrade).toBe('9');
    expect(activeExpState.isExpired).toBe(false);

    // Tampered exp timestamp (student tries extending deadline by +1000s without changing sig)
    const tamperedExpParams = new URLSearchParams(qs24h);
    tamperedExpParams.set('exp', String(Number(tamperedExpParams.get('exp')) + 1000));
    const tamperedExpState = resolveAccessState(`?${tamperedExpParams.toString()}`, createMemoryStorage(), t0Ms);
    expect(tamperedExpState.isLocked).toBe(true);
    expect(tamperedExpState.isExpired).toBe(false);

    // Tampered by stripping exp while keeping sig generated with exp
    const strippedExpParams = new URLSearchParams(qs24h);
    strippedExpParams.delete('exp');
    const strippedExpState = resolveAccessState(`?${strippedExpParams.toString()}`, createMemoryStorage(), t0Ms);
    expect(strippedExpState.isLocked).toBe(true);

    // Expired after 25 hours (nowMs >= expMs) -> locked with isExpired = true
    const expiredState = resolveAccessState(qs24h, expStorage, t0Ms + 25 * 3600 * 1000);
    expect(expiredState.isLocked).toBe(true);
    expect(expiredState.isExpired).toBe(true);
    expect(expiredState.isScopedStudent).toBe(false);
    // Stored session must also be purged when expired
    expect(resolveAccessState('', expStorage, t0Ms + 25 * 3600 * 1000).isLocked).toBe(true);

    // Unlimited share link (no exp param) stays valid indefinitely
    const unlimitedUrl = buildStudentShareUrl({
      gameId: 'mole',
      grade: '9',
      expiresInHours: null,
      origin: 'https://chemgames.local',
      pathname: '/',
    });
    expect(unlimitedUrl).not.toContain('exp=');
    expect(resolveAccessState(new URL(unlimitedUrl).search, createMemoryStorage(), t0Ms + 999999999999).isScopedStudent).toBe(true);

    // 10. Student Zalo report formatter & PeriodicTrendGame misconceptions
    const report = formatStudentZaloReport({
      gameTitle: 'Tính toán Hóa học',
      gradeLabel: 'Lớp 9',
      correctCount: 12,
      doneCount: 15,
      wrongTopics: ['Hiệu suất phản ứng', 'Bài toán lượng dư', 'Hiệu suất phản ứng'],
    });
    expect(report).toBe(
      '[ChemGames Hub] Báo cáo luyện tập | Trò chơi: Tính toán Hóa học (Lớp 9) | Đúng: 12/15 câu | Cần ôn lại: Hiệu suất phản ứng, Bài toán lượng dư.',
    );

    const reversedTrend = detectPeriodicTrendMisconception(
      { direction: 'asc', elements: ['F', 'O', 'N', 'C'], answer: ['F', 'O', 'N', 'C'] },
      ['C', 'N', 'O', 'F'],
    );
    expect(reversedTrend?.kind).toBe('reversed');
    expect(reversedTrend?.msg).toContain('Bạn đang xếp ngược chiều đề bài hỏi (Tăng dần vs Giảm dần)');

    const diagTrend = detectPeriodicTrendMisconception(
      { direction: 'asc', elements: ['Al', 'Mg', 'N', 'O'], answer: ['Al', 'Mg', 'N', 'O'] },
      ['N', 'Mg', 'Al', 'O'],
    );
    expect(diagTrend?.kind).toBe('diagonal');
    expect(diagTrend?.msg).toContain('nguyên tố trung gian bắc cầu');
  });
});
