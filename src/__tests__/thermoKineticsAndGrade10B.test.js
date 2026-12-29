import { describe, it, expect } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  ALL_DATA,
  CURRICULUM_TREE,
  GAMES,
  DATA_GRADE_10,
  DATA_MOLE,
  MOLE_TOPICS,
  DATA_PERIODIC_TREND,
  DATA_THERMO_KINETICS,
} from '../data';
import CurriculumFilterBar, {
  computeCurriculumGroups,
  computeChapterGroups,
  filterItemsBySelection,
} from '../components/CurriculumFilterBar';
import ThermoKineticsGame, {
  ThermoKineticsTheoryPanel,
  EnthalpyDiagramSvg,
  CatalystActivationSvg,
  KineticsCurveSvg,
  evaluateThermoKineticsAnswer,
  parseShortAnswerNumber,
} from '../components/games/ThermoKineticsGame';
import WorksheetPrintModal, { formatWorksheetQuestion } from '../components/WorksheetPrintModal';
import UserGuideModal from '../components/UserGuideModal';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const LATEX_RE = /\\frac|\\rightarrow|\\text|\$(?!\{)[^$\n]+\$/;

describe('PHẦN 1: Chuẩn hóa phân loại thẻ Lớp 10 (Ch. 1 → Ch. 7 KNTT)', () => {
  it('CURRICULUM_TREE[10] tách riêng đủ Mở đầu + Chương 1 → Chương 7 + Chuyên đề 1', () => {
    const g10Chapters = CURRICULUM_TREE[10].chapters.map((c) => c.id);
    expect(g10Chapters).toEqual([
      'k10_c0',
      'k10_c1',
      'k10_c2',
      'k10_c3',
      'k10_c4',
      'k10_c5',
      'k10_c6',
      'k10_c7',
      'k10_cd1',
    ]);
  });

  it('100% câu hỏi Lớp 10 (bao gồm Gói 10A + 10B + Game 16) phân bổ đúng chapterId, unique id, integer difficulty 1..5 và 0 LaTeX', () => {
    const validChIds = new Set(CURRICULUM_TREE[10].chapters.map((c) => c.id));
    const g10All = ALL_DATA.filter((it) => it.grade === 10);
    expect(g10All.length).toBeGreaterThanOrEqual(210);

    const seenIds = new Set();
    for (const item of g10All) {
      expect(seenIds.has(item.id), `Trùng id ${item.id}`).toBe(false);
      seenIds.add(item.id);
      expect(validChIds.has(item.chapterId), `${item.id} sai chapterId: ${item.chapterId}`).toBe(true);
      expect(Number.isInteger(item.difficulty) && item.difficulty >= 1 && item.difficulty <= 5, `${item.id} thiếu difficulty 1..5`).toBe(true);
      expect(JSON.stringify(item), `${item.id} còn sót LaTeX`).not.toMatch(LATEX_RE);
    }

    // Kiểm tra Chương 2 tách sạch khỏi Chương 1
    for (const pt of DATA_PERIODIC_TREND) {
      expect(pt.chapterId).toBe('k10_c2');
    }
    for (const id of ['drl_10_7', 'drl_10_49', 'drl_10_50', 'drl_10_51', 'drl_10_52']) {
      expect(DATA_GRADE_10.find((x) => x.id === id)?.chapterId).toBe('k10_c2');
    }
    for (const id of ['trd_10_1', 'trd_10_2', 'trd_10_3', 'trd_10_4', 'trd_10_5', 'trd_10_6', 'trd_10_7', 'trd_10_8']) {
      expect(DATA_GRADE_10.find((x) => x.id === id)?.chapterId).toBe('k10_c2');
    }
    for (const id of ['mole_10_23', 'mole_10_24', 'mole_10_25', 'mole_10_26']) {
      expect(DATA_MOLE.find((x) => x.id === id)?.chapterId).toBe('k10_c2');
    }
    // Chương 1 Gói 10A
    for (const id of ['mole_10_17', 'mole_10_18', 'mole_10_19', 'mole_10_20', 'mole_10_21', 'mole_10_22']) {
      expect(DATA_MOLE.find((x) => x.id === id)?.chapterId).toBe('k10_c1');
    }
    for (const id of ['drl_10_45', 'drl_10_46', 'drl_10_47', 'drl_10_48']) {
      expect(DATA_GRADE_10.find((x) => x.id === id)?.chapterId).toBe('k10_c1');
    }
    // Chương 4 Gói 10A
    for (const id of ['drl_10_53', 'drl_10_54', 'drl_10_55']) {
      expect(DATA_GRADE_10.find((x) => x.id === id)?.chapterId).toBe('k10_c4');
    }
    for (const id of ['mole_10_27', 'mole_10_28', 'mole_10_29']) {
      expect(DATA_MOLE.find((x) => x.id === id)?.chapterId).toBe('k10_c4');
    }
  });

  it('CurriculumFilterBar hiển thị hàng Chương (Mở đầu + Ch. 1 → Ch. 7) đúng tiến độ cho Drill Lớp 10', () => {
    const drill10 = ALL_DATA.filter((it) => it.gameId === 'drill' && it.grade === 10);
    const groups = computeCurriculumGroups(drill10);
    const chapters = computeChapterGroups(groups);
    expect(chapters.map((c) => c.chapterId)).toEqual([
      'k10_c0', 'k10_c1', 'k10_c2', 'k10_c3', 'k10_c4', 'k10_c5', 'k10_c6', 'k10_c7',
    ]);

    const html = renderToStaticMarkup(
      React.createElement(CurriculumFilterBar, {
        groups,
        chapterGroups: chapters,
        totalCount: drill10.length,
        filteredCount: drill10.length,
        selectedLessons: [],
        onToggleLesson: () => {},
        onToggleChapter: () => {},
        onSelectAllLessons: () => {},
        diffBucket: 'all',
        onSelectDiff: () => {},
        diffCounts: { all: drill10.length, basic: 10, apply: 15, advanced: 10 },
        hasMultipleDifficulties: true,
        onReset: () => {},
      }),
    );

    expect(html).toContain('data-testid="curriculum-chapter-chips"');
    const c1 = html.indexOf('Ch. 1: Cấu tạo nguyên tử');
    const c2 = html.indexOf('Ch. 2: Bảng tuần hoàn');
    const c3 = html.indexOf('Ch. 3: Liên kết hóa học');
    const c4 = html.indexOf('Ch. 4: Phản ứng oxi hóa – khử');
    const c5 = html.indexOf('Ch. 5: Năng lượng hóa học');
    const c6 = html.indexOf('Ch. 6: Tốc độ phản ứng');
    const c7 = html.indexOf('Ch. 7: Nhóm Halogen');
    expect(c1).toBeGreaterThan(-1);
    expect(c2).toBeGreaterThan(c1);
    expect(c3).toBeGreaterThan(c2);
    expect(c4).toBeGreaterThan(c3);
    expect(c5).toBeGreaterThan(c4);
    expect(c6).toBeGreaterThan(c5);
    expect(c7).toBeGreaterThan(c6);
  });
});

describe('PHẦN 2: ThermoKineticsGame & DATA_THERMO_KINETICS', () => {
  it('đăng ký đúng ThermoKineticsGame trong GAMES và ALL_DATA (40 Ch.5 + 40 Ch.6 = 80 câu, đủ Trắc nghiệm mọi mức, 0 LaTeX)', () => {
    expect(GAMES.length).toBeGreaterThanOrEqual(16);
    const g16 = GAMES.find((g) => g.id === 'thermo_kinetics');
    expect(g16).toBeDefined();
    expect(g16.num).toBe(13);
    expect(g16.short).toBe('13. Năng lượng & Tốc độ');
    expect(g16.grades).toContain(10);

    expect(DATA_THERMO_KINETICS).toHaveLength(80);
    expect(DATA_THERMO_KINETICS.filter((x) => x.chapterId === 'k10_c5')).toHaveLength(40);
    expect(DATA_THERMO_KINETICS.filter((x) => x.chapterId === 'k10_c6')).toHaveLength(40);

    // Kiểm tra phủ đều Trắc nghiệm 4 lựa chọn cho cả 3 mức (Cơ bản 1-2, Vận dụng 3, Nâng cao 4-5) ở cả Ch. 5 và Ch. 6
    for (const chId of ['k10_c5', 'k10_c6']) {
      const chChoices = DATA_THERMO_KINETICS.filter((x) => x.chapterId === chId && x.mode === 'choice');
      expect(chChoices.filter((x) => x.difficulty <= 2).length, `${chId} Cơ bản thiếu Trắc nghiệm`).toBeGreaterThanOrEqual(5);
      expect(chChoices.filter((x) => x.difficulty === 3).length, `${chId} Vận dụng thiếu Trắc nghiệm`).toBeGreaterThanOrEqual(5);
      expect(chChoices.filter((x) => x.difficulty >= 4).length, `${chId} Nâng cao thiếu Trắc nghiệm`).toBeGreaterThanOrEqual(5);
      for (const c of chChoices) {
        expect(c.options).toHaveLength(4);
        expect(c.ans).toBeGreaterThanOrEqual(0);
        expect(c.ans).toBeLessThan(4);
      }
    }

    // Kiểm tra không trùng lặp đề bài và không đưa chuyển dịch cân bằng Hóa 11 vào 17 câu mới Ch. 6
    const normalizedQuestions = new Set();
    for (const q of DATA_THERMO_KINETICS) {
      const key = q.question.trim().toLowerCase();
      expect(normalizedQuestions.has(key), `Trùng câu hỏi: ${q.id}`).toBe(false);
      normalizedQuestions.add(key);
    }
    const newCh6 = DATA_THERMO_KINETICS.filter((x) => x.chapterId === 'k10_c6' && Number(x.id.split('_').pop()) >= 20);
    expect(newCh6).toHaveLength(21);
    expect(JSON.stringify(newCh6)).not.toMatch(/chuyển dịch cân bằng|Le Chatelier|hằng số cân bằng/i);

    const allInStore = ALL_DATA.filter((x) => x.gameId === 'thermo_kinetics' && x.grade === 10);
    expect(allInStore).toHaveLength(DATA_THERMO_KINETICS.filter((x) => !x.hidden).length);

    for (const q of DATA_THERMO_KINETICS) {
      expect(q.gameId).toBe('thermo_kinetics');
      expect(q.grade).toBe(10);
      expect(q.stepByStepHint.length).toBeGreaterThanOrEqual(1);
      expect(q.coreExplanation.length).toBeGreaterThan(20);
      if (q.mode !== 'true_false' || q.misconception !== undefined) {
        expect(q.misconception.length).toBeGreaterThan(15);
      }
      expect(JSON.stringify(q)).not.toMatch(LATEX_RE);
    }
  });

  it('chấm Đúng/Sai chuẩn xác cho cả 3 dạng (Tính toán thực tiễn, Trắc nghiệm bẫy & Đúng/Sai 4 ý)', () => {
    expect(parseShortAnswerNumber(' −92,3 ')).toBe(-92.3);
    expect(parseShortAnswerNumber('1,36')).toBe(1.36);

    const calcExpectations = [
      ['tk_c5_01', '98,5'],
      ['tk_c5_02', '-92,3'],
      ['tk_c5_03', '80'],
      ['tk_c5_04', '391'],
      ['tk_c5_05', '37'],
      ['tk_c5_06', '18,8'],
      ['tk_c5_07', '40'],
      ['tk_c6_01', '1,36'],
      ['tk_c6_02', '0,518'],
      ['tk_c6_03', '27'],
      ['tk_c6_04', '2,704'],
      ['tk_c6_05', '20'],
    ];

    for (const [id, input] of calcExpectations) {
      const q = DATA_THERMO_KINETICS.find((x) => x.id === id);
      expect(evaluateThermoKineticsAnswer(q, input).ok, `${id} với '${input}' phải đúng`).toBe(true);
      expect(evaluateThermoKineticsAnswer(q, '999999').ok, `${id} với số sai phải false`).toBe(false);
    }

    // Đúng/Sai 4 ý
    const tf = DATA_THERMO_KINETICS.find((x) => x.id === 'tk_c5_09');
    expect(evaluateThermoKineticsAnswer(tf, { a: true, b: false }).incomplete).toBe(true);
    expect(evaluateThermoKineticsAnswer(tf, { a: true, b: false, c: true, d: true }).ok).toBe(true);
    expect(evaluateThermoKineticsAnswer(tf, { a: true, b: true, c: true, d: true }).correctCount).toBe(3);

    // Trắc nghiệm
    const mc = DATA_THERMO_KINETICS.find((x) => x.id === 'tk_c6_07');
    expect(evaluateThermoKineticsAnswer(mc, { isCorrect: true }).ok).toBe(true);
    expect(evaluateThermoKineticsAnswer(mc, { isCorrect: false }).ok).toBe(false);
  });

  it('Tab Lý thuyết trực quan tách 2 sub-tab (Ch. 5 7 bước mặc định & Ch. 6), chuẩn HTML sub/sup (0 dấu _/^ thô) và BTLT không rò đáp án ở chế độ HS', () => {
    // 1. Mặc định mở Chương 5 (7 bước) với Stepper 1->7 và SVG Bước 1
    const defaultHtml = renderToStaticMarkup(
      React.createElement(ThermoKineticsTheoryPanel, {
        soundEnabled: false,
        onStartPractice: () => {},
      }),
    );
    expect(defaultHtml).toContain('data-testid="tk-theory-subtab-ch5"');
    expect(defaultHtml).toContain('data-testid="tk-theory-subtab-ch6"');
    expect(defaultHtml).toContain('data-testid="ch5-seven-step-theory"');
    expect(defaultHtml).toContain('data-testid="ch5-step1-svg"');

    // 2. Mở trực tiếp Chương 6 (Hàng rào Ea SVG & Đồ thị V(t) SVG)
    const catHtml = renderToStaticMarkup(
      React.createElement(ThermoKineticsTheoryPanel, {
        soundEnabled: false,
        onStartPractice: () => {},
        initialOpenId: 'c6_catalyst',
      }),
    );
    expect(catHtml).toContain('<svg');
    expect(catHtml).toContain('Không xúc tác');
    expect(catHtml).toContain('Có xúc tác');
    expect(catHtml).toContain('Tia lửa điện');
    expect(catHtml).not.toContain('E_a');

    expect(renderToStaticMarkup(React.createElement(EnthalpyDiagramSvg))).not.toMatch(LATEX_RE);
    expect(renderToStaticMarkup(React.createElement(CatalystActivationSvg))).not.toMatch(LATEX_RE);
    const curveHtml = renderToStaticMarkup(React.createElement(KineticsCurveSvg));
    expect(curveHtml).toContain('<svg');
    expect(curveHtml).toContain('bằng nhau');
    expect(curveHtml).not.toContain('V_max');
    expect(curveHtml).not.toMatch(LATEX_RE);

    const curveCardHtml = renderToStaticMarkup(
      React.createElement(ThermoKineticsTheoryPanel, {
        soundEnabled: false,
        onStartPractice: () => {},
        initialOpenId: 'c6_curves',
      }),
    );
    expect(curveCardHtml).toContain('data-testid="tk-theory-detail-c6_curves"');
    expect(curveCardHtml).toContain('Zn bột');

    // 3. Chế độ Học sinh (teacherMode: false) KHÔNG lộ nút Đáp án mẫu hay đáp án câu đầu
    const studentHtml = renderToStaticMarkup(
      React.createElement(ThermoKineticsGame, {
        items: DATA_THERMO_KINETICS,
        onScore: () => {},
        soundEnabled: false,
        teacherMode: false,
        isTeacher: false,
        globalStreak: 0,
        gradeFilter: '10',
      }),
    );
    expect(studentHtml).toContain('data-testid="curriculum-filter-bar"');
    expect(studentHtml).toContain('data-testid="tk-mode-filters"');
    expect(studentHtml).not.toContain('data-testid="tk-solve-btn"');
    expect(studentHtml).not.toContain('Đáp án mẫu');
    expect(studentHtml).not.toContain('98,5');
    expect(studentHtml).not.toMatch(LATEX_RE);

    // 4. Chế độ Giáo viên (teacherMode: true) có Đáp án mẫu
    const teacherHtml = renderToStaticMarkup(
      React.createElement(ThermoKineticsGame, {
        items: DATA_THERMO_KINETICS,
        onScore: () => {},
        soundEnabled: false,
        teacherMode: true,
        isTeacher: true,
        globalStreak: 0,
        gradeFilter: '10',
      }),
    );
    expect(teacherHtml).toContain('data-testid="tk-solve-btn"');
    expect(teacherHtml).toContain('Đáp án mẫu');
  });

  it('WorksheetPrintModal format chuẩn cả 3 dạng của ThermoKineticsGame', () => {
    const tfFmt = formatWorksheetQuestion(DATA_THERMO_KINETICS.find((x) => x.id === 'tk_c5_09'));
    expect(tfFmt.choices).toHaveLength(4);
    expect(tfFmt.answerText).toContain('a) Đúng | b) Sai');

    const shortFmt = formatWorksheetQuestion(DATA_THERMO_KINETICS.find((x) => x.id === 'tk_c5_01'));
    expect(shortFmt.answerText).toBe('98,5 kJ');

    const mcFmt = formatWorksheetQuestion(DATA_THERMO_KINETICS.find((x) => x.id === 'tk_c5_08'));
    expect(mcFmt.choices).toHaveLength(4);
    expect(mcFmt.answerText).toContain('A. C(graphite');

    const modalHtml = renderToStaticMarkup(
      React.createElement(WorksheetPrintModal, {
        open: true,
        onClose: () => {},
        gameTitle: GAMES.find((g) => g.id === 'thermo_kinetics').title,
        items: DATA_THERMO_KINETICS.slice(0, 5),
        gradeLabel: 'Hóa 10',
      }),
    );
    expect(modalHtml).toContain('Năng lượng &amp; Tốc độ PƯ');
  });
});

describe('PHẦN 3 & 4: Chương 7 Halogen (Lab, Mole, Drill) & Đồng bộ App + HDSD', () => {
  it('bổ sung đủ 4 Lab + 4 Mole + 4 Drill cho Chương 7 Halogen và xếp đúng g10_halogen', () => {
    for (const id of ['lab_10_7', 'lab_10_8', 'lab_10_9', 'lab_10_10']) {
      const q = DATA_GRADE_10.find((x) => x.id === id);
      expect(q, `Thiếu ${id}`).toBeDefined();
      expect(q.gameId).toBe('lab');
      expect(q.chapterId).toBe('k10_c7');
    }

    for (const id of ['drl_10_56', 'drl_10_57', 'drl_10_58', 'drl_10_59']) {
      const q = DATA_GRADE_10.find((x) => x.id === id);
      expect(q, `Thiếu ${id}`).toBeDefined();
      expect(q.gameId).toBe('drill');
      expect(q.chapterId).toBe('k10_c7');
      expect(q.misconception.length).toBeGreaterThan(20);
    }

    expect(MOLE_TOPICS.some((t) => t.id === 'g10_halogen' && t.grade === 10)).toBe(true);
    for (const id of ['mole_10_02', 'mole_10_03', 'mole_10_30', 'mole_10_31', 'mole_10_32', 'mole_10_33']) {
      const q = DATA_MOLE.find((x) => x.id === id);
      expect(q, `Thiếu ${id}`).toBeDefined();
      expect(q.chapterId).toBe('k10_c7');
      expect(q.topicId).toBe('g10_halogen');
      const lastStep = q.steps[q.steps.length - 1];
      expect(Math.abs(lastStep.expected - q.answer)).toBeLessThanOrEqual(q.tolerance || 0.2);
    }
  });

  it('App.jsx lazy-load ThermoKineticsGame và HDSD.md / UserGuideModal phản ánh đủ 16 trò chơi', () => {
    const appCode = readFileSync(resolve(ROOT, 'src/App.jsx'), 'utf8');
    expect(appCode).toContain("import('./components/games/ThermoKineticsGame')");
    expect(appCode).toContain("activeGame === 'thermo_kinetics'");

    const hdsd = readFileSync(resolve(ROOT, 'HDSD.md'), 'utf8');
    expect(hdsd).toContain('16 trò chơi');
    expect(hdsd).toContain('Năng lượng & Tốc độ PƯ');
    expect(hdsd).toContain('Ch. 1 → Ch. 7');

    const guideHtml = renderToStaticMarkup(
      React.createElement(UserGuideModal, { open: true, onClose: () => {}, isTeacher: true }),
    );
    expect(guideHtml).toContain('29 trò chơi');
    expect(guideHtml).toContain('Năng lượng &amp; Tốc độ PƯ');
    expect(guideHtml).toContain('Ch. 1 → Ch. 7');

    const teacherGuideHtml = renderToStaticMarkup(
      React.createElement(UserGuideModal, { open: true, onClose: () => {}, isTeacher: true, initialTab: 'teacher' }),
    );
    expect(teacherGuideHtml).toContain('Ch. 1 → Ch. 7');

    // Kiểm tra filterItemsBySelection với Game 16 Ch.5 / Ch.6 (đã lọc 2 câu Ch.5 hidden)
    const ch5Only = filterItemsBySelection(DATA_THERMO_KINETICS, {
      selectedLessons: ['g10_enthalpy'],
      diffBucket: 'all',
    });
    expect(ch5Only).toHaveLength(
      DATA_THERMO_KINETICS.filter((x) => x.chapterId === 'k10_c5' && !x.hidden).length,
    );

    // Kiểm tra chấm điểm các câu mở rộng Chương 5 & Chương 6
    expect(evaluateThermoKineticsAnswer(DATA_THERMO_KINETICS.find((x) => x.id === 'tk_c5_11'), '-110,5').ok).toBe(true);
    expect(evaluateThermoKineticsAnswer(DATA_THERMO_KINETICS.find((x) => x.id === 'tk_c5_12'), '8,27').ok).toBe(true);
    expect(evaluateThermoKineticsAnswer(DATA_THERMO_KINETICS.find((x) => x.id === 'tk_c5_13'), '76,1').ok).toBe(true);
    expect(evaluateThermoKineticsAnswer(DATA_THERMO_KINETICS.find((x) => x.id === 'tk_c6_11'), '16').ok).toBe(true);
    expect(evaluateThermoKineticsAnswer(DATA_THERMO_KINETICS.find((x) => x.id === 'tk_c6_12'), '15').ok).toBe(true);
    const c6Tf = DATA_THERMO_KINETICS.find((x) => x.id === 'tk_c6_14');
    expect(evaluateThermoKineticsAnswer(c6Tf, { a: true, b: true, c: false, d: true }).ok).toBe(true);

    // Kiểm tra 6 câu thực tế mới (bình gas 12 kg, NH₄Cl, dịch truyền glucose 5%, lon CaO, Van't Hoff)
    expect(evaluateThermoKineticsAnswer(DATA_THERMO_KINETICS.find((x) => x.id === 'tk_c5_35'), { a: true, b: false, c: true, d: true }).ok).toBe(true);
    expect(evaluateThermoKineticsAnswer(DATA_THERMO_KINETICS.find((x) => x.id === 'tk_c5_36'), '24,5').ok).toBe(true);
    expect(evaluateThermoKineticsAnswer(DATA_THERMO_KINETICS.find((x) => x.id === 'tk_c5_37'), '390').ok).toBe(true);
    expect(evaluateThermoKineticsAnswer(DATA_THERMO_KINETICS.find((x) => x.id === 'tk_c5_38'), { a: true, b: false, c: true, d: true }).ok).toBe(true);
    expect(evaluateThermoKineticsAnswer(DATA_THERMO_KINETICS.find((x) => x.id === 'tk_c6_35'), '2,4').ok).toBe(true);
    expect(evaluateThermoKineticsAnswer(DATA_THERMO_KINETICS.find((x) => x.id === 'tk_c6_36'), { a: true, b: false, c: true, d: true }).ok).toBe(true);
  });
});
