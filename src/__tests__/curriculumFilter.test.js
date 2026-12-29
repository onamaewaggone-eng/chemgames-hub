import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  ALL_DATA,
  CURRICULUM_TREE,
  CURRICULUM_ORDER,
  GAMES,
  DATA_GRADE_8,
  DATA_GRADE_9,
  DATA_GRADE_10,
  DATA_GRADE_11,
  DATA_GRADE_12,
  DATA_MOLE,
  MOLE_TOPICS,
  NOMENCLATURE_GROUPS,
  METAL_TOPICS,
  PERIODIC_TREND_TOPICS,
  getLessonMeta,
  getLessonOrder,
  getLessonLabel,
  sortItemsByCurriculum,
} from '../data';
import CurriculumFilterBar, {
  computeCurriculumGroups,
  filterItemsBySelection,
  reconcileSelectedLessons,
} from '../components/CurriculumFilterBar';
import { detectMoleMisconception } from '../components/games/MoleGame/MoleGame';
import { detectElectroEqMisconception } from '../components/games/ElectroEqGame';
import { detectDrillMisconception } from '../components/games/DrillGame';

const LATEX_REGEX = /\\frac|\\rightarrow|\\text|[$]/;

describe('PHẦN 1 & 4: Toàn vẹn dữ liệu 14 Game, Độ khó 1–5 & Bẫy KNTT 2018', () => {
  it('verifies all 14 games have valid unique items, integer difficulty 1..5, mappable lesson metadata, and 0 LaTeX', () => {
    const ids = ALL_DATA.map((x) => x.id);
    expect(new Set(ids).size).toBe(ALL_DATA.length);

    for (const game of GAMES) {
      const subset = ALL_DATA.filter((it) => it.gameId === game.id);
      expect(subset.length, `Game ${game.id} should not be empty`).toBeGreaterThan(0);

      for (const item of subset) {
        expect([7, 8, 9, 10, 11, 12]).toContain(item.grade);
        const validChapters = (CURRICULUM_TREE[item.grade]?.chapters || []).map((c) => c.id);
        expect(validChapters, `Invalid chapterId ${item.chapterId} on ${item.id}`).toContain(item.chapterId);

        expect(Number.isInteger(item.difficulty), `Missing integer difficulty on ${item.id} (${item.gameId})`).toBe(true);
        expect(item.difficulty).toBeGreaterThanOrEqual(1);
        expect(item.difficulty).toBeLessThanOrEqual(5);

        const meta = getLessonMeta(item);
        expect(meta.order).toBeGreaterThan(0);
        expect(meta.order, `Unmapped curriculum order on ${item.id}`).toBeLessThan(999999);
        expect(typeof meta.label).toBe('string');
        expect(meta.label.length).toBeGreaterThan(1);

        const textFields = [
          item.title,
          item.topic,
          item.topicName,
          item.q,
          item.question,
          item.prompt,
          item.desc,
          item.equation,
          item.action,
          item.coreExplanation,
          item.misconception,
          ...(item.stepByStepHint || []),
          ...(item.options || []),
        ].filter((v) => typeof v === 'string');

        for (const t of textFields) {
          expect(t, `LaTeX or $ detected in ${item.id}: ${t}`).not.toMatch(LATEX_REGEX);
        }
      }
    }
  });

  it('confirms new KNTT 2018 trap questions & pairs exist across Grades 8–12', () => {
    // Grade 8
    expect(DATA_GRADE_8.some((x) => x.id === 'drl_8_7')).toBe(true);
    expect(DATA_GRADE_8.some((x) => x.id === 'drl_8_8' && /CO và NO/.test(x.options[0]))).toBe(true);
    expect(DATA_GRADE_8.some((x) => x.id === 'drl_8_9' && /Cu\(OH\)₂/.test(x.options[0]))).toBe(true);
    expect(DATA_GRADE_8.some((x) => x.id === 'drl_8_10')).toBe(true);
    expect(DATA_MOLE.some((x) => x.id === 'mole_8_17' && x.answer === 106.3)).toBe(true);
    expect(DATA_MOLE.some((x) => x.id === 'mole_8_18' && x.answer === 4.5)).toBe(true);

    // Grade 9
    expect(DATA_GRADE_9.some((x) => x.id === 'drl_9_23')).toBe(true);
    expect(DATA_GRADE_9.some((x) => x.id === 'drl_9_24')).toBe(true);
    expect(DATA_GRADE_9.some((x) => x.id === 'drl_9_25' && /4 mol Ag/.test(x.options[0]))).toBe(true);
    expect(DATA_GRADE_9.some((x) => x.id === 'drl_9_26')).toBe(true);
    expect(DATA_MOLE.some((x) => x.id === 'mole_9_15' && x.answer === 0.8)).toBe(true);
    expect(DATA_MOLE.some((x) => x.id === 'mole_9_16' && x.answer === 21.6)).toBe(true);

    // Grade 10
    expect(DATA_GRADE_10.some((x) => x.id === 'drl_10_28' && /AlCl₃/.test(x.title))).toBe(true);
    expect(DATA_GRADE_10.some((x) => x.id === 'drl_10_29')).toBe(true);
    expect(DATA_GRADE_10.some((x) => x.id === 'drl_10_30' && /-1 và \+2/.test(x.options[0]))).toBe(true);
    expect(DATA_GRADE_10.some((x) => x.id === 'drl_10_31')).toBe(true);
    expect(DATA_GRADE_10.some((x) => x.id === 'drl_10_32')).toBe(true);
    expect(DATA_GRADE_10.some((x) => x.id === 'drl_10_33')).toBe(true);
    expect(DATA_MOLE.some((x) => x.id === 'mole_10_16' && x.answer === -802)).toBe(true);

    // Gói Hóa 10A (Chương 1, 2, 4: MoleGame + DrillGame + BalanceGame)
    for (const [mId, expectedAns] of [
      ['mole_10_17', 13],
      ['mole_10_18', 11],
      ['mole_10_19', 29],
      ['mole_10_20', 15],
      ['mole_10_21', 35.48],
      ['mole_10_22', 8.92],
      ['mole_10_23', 20],
      ['mole_10_24', 38],
      ['mole_10_25', 28],
      ['mole_10_26', 14],
      ['mole_10_27', 27],
      ['mole_10_28', 20],
      ['mole_10_29', 11.4],
    ]) {
      expect(DATA_MOLE.some((x) => x.id === mId && x.answer === expectedAns), `Thiếu/sai ${mId}`).toBe(true);
    }
    for (let n = 45; n <= 55; n++) {
      expect(DATA_GRADE_10.some((x) => x.id === `drl_10_${n}` && typeof x.misconception === 'string' && x.misconception.length > 10), `Thiếu drl_10_${n}`).toBe(true);
    }
    for (let b = 15; b <= 19; b++) {
      expect(DATA_GRADE_10.some((x) => x.id === `bal_10_${b}` && x.isRedox), `Thiếu bal_10_${b}`).toBe(true);
    }

    // Grade 11
    expect(DATA_GRADE_11.some((x) => x.id === 'ir_11_benzyl_alcohol' && x.ms === 108)).toBe(true);
    expect(DATA_GRADE_11.some((x) => x.id === 'drl_11_31')).toBe(true);
    expect(DATA_GRADE_11.some((x) => x.id === 'drl_11_32')).toBe(true);
    expect(DATA_GRADE_11.some((x) => x.id === 'drl_11_33')).toBe(true);
    expect(DATA_GRADE_11.some((x) => x.id === 'drl_11_34')).toBe(true);
    expect(DATA_GRADE_11.some((x) => x.id === 'drl_11_35')).toBe(true);
    expect(DATA_GRADE_11.some((x) => x.id === 'drl_11_36')).toBe(true);
    expect(DATA_GRADE_11.some((x) => x.id === 'drl_11_37')).toBe(true);
    expect(DATA_GRADE_11.some((x) => x.id === 'drl_11_38' && /4 mol Ag/.test(x.options[0]))).toBe(true);
    expect(DATA_GRADE_11.some((x) => x.id === 'drl_11_39')).toBe(true);
    expect(DATA_GRADE_11.some((x) => x.id === 'lab_11_9')).toBe(true);
    expect(DATA_GRADE_11.some((x) => x.id === 'lab_11_10')).toBe(true);
    expect(DATA_MOLE.some((x) => x.id === 'mole_11_16' && x.answer === 0.08)).toBe(true);
    expect(DATA_MOLE.some((x) => x.id === 'mole_11_17' && x.answer === 12)).toBe(true);

    // Grade 12
    expect(DATA_GRADE_12.some((x) => x.id === 'ir_12_methyl_acrylate' && x.ms === 86)).toBe(true);
    expect(DATA_GRADE_12.some((x) => x.id === 'drl_12_36')).toBe(true);
    expect(DATA_GRADE_12.some((x) => x.id === 'drl_12_37')).toBe(true);
    expect(DATA_GRADE_12.some((x) => x.id === 'drl_12_38')).toBe(true);
    expect(DATA_GRADE_12.some((x) => x.id === 'drl_12_39')).toBe(true);
    expect(DATA_GRADE_12.some((x) => x.id === 'drl_12_40')).toBe(true);
    expect(DATA_GRADE_12.some((x) => x.id === 'drl_12_41')).toBe(true);
    expect(DATA_GRADE_12.some((x) => x.id === 'el_12_16')).toBe(true);
    expect(DATA_GRADE_12.some((x) => x.id === 'el_12_17' && x.correctEPin === '0,78 V')).toBe(true);
    expect(DATA_MOLE.some((x) => x.id === 'mole_12_14' && x.answer === 23.8)).toBe(true);
    expect(DATA_MOLE.some((x) => x.id === 'mole_12_15' && x.answer === 0.125)).toBe(true);
  });

  it('verifies new misconceptions detectors in MoleGame, ElectroEqGame, and DrillGame', () => {
    // MoleGame extended misconceptions
    const enthItem = DATA_MOLE.find((x) => x.id === 'mole_10_16'); // answer = -802
    expect(detectMoleMisconception(enthItem, 802, enthItem.answer)).toMatch(/Ngược dấu/);

    const h2so4Item = DATA_MOLE.find((x) => x.id === 'mole_11_16'); // answer = 0.08
    expect(detectMoleMisconception(h2so4Item, 0.04, h2so4Item.answer)).toMatch(/hệ số 2/);

    const phMixItem = DATA_MOLE.find((x) => x.id === 'mole_11_17'); // answer = 12
    expect(detectMoleMisconception(phMixItem, 2, phMixItem.answer)).toMatch(/pOH/);

    const kmno4Item = DATA_MOLE.find((x) => x.id === 'mole_12_15'); // answer = 0.125
    expect(detectMoleMisconception(kmno4Item, 0.025, kmno4Item.answer)).toMatch(/5Fe²⁺/);

    const phenylItem = DATA_MOLE.find((x) => x.id === 'mole_12_14'); // answer = 23.8
    expect(detectMoleMisconception(phenylItem, 25.6, phenylItem.answer)).toMatch(/trừ khối lượng nước|H₂O/);

    // ElectroEqGame misconceptions
    const eqCat = DATA_GRADE_11.find((x) => x.id === 'eq_11_14'); // xúc tác -> 'none'
    expect(detectElectroEqMisconception(eqCat, { shiftPick: 'forward' })).toMatch(/xúc tác/i);

    const gal = DATA_GRADE_12.find((x) => x.id === 'el_12_17');
    expect(detectElectroEqMisconception(gal, { galAnode: 'Cu', galCathode: 'Fe' })).toMatch(/Ngược cực Pin Galvani/);
    expect(detectElectroEqMisconception(gal, { galAnode: 'Fe', galCathode: 'Cu', galFlow: 'Fe → Cu', galEPin: '0,10 V' })).toMatch(/E°pin/);

    // DrillGame misconceptions
    const trapDrill = DATA_GRADE_11.find((x) => x.id === 'drl_11_37');
    expect(detectDrillMisconception(trapDrill, trapDrill.ans)).toBeNull();
    expect(detectDrillMisconception(trapDrill, 1)).toMatch(/liền kề/i);
  });
});

describe('PHẦN 2: Thứ tự bài học chuẩn SGK KNTT 8–12 (curriculum.js & topic arrays)', () => {
  it('exports CURRICULUM_ORDER, getLessonOrder, getLessonLabel, sortItemsByCurriculum and sorts strictly by KNTT order', () => {
    expect(CURRICULUM_ORDER.chapters).toBeTruthy();
    expect(CURRICULUM_ORDER.lessons).toBeTruthy();
    expect(CURRICULUM_ORDER.topics).toBeTruthy();

    expect(getLessonOrder('k8_b8')).toBeLessThan(getLessonOrder('k8_b9'));
    expect(getLessonOrder('g8_acid')).toBeLessThan(getLessonOrder('g8_base'));
    expect(getLessonOrder('g8_base')).toBeLessThan(getLessonOrder('g8_oxide'));
    expect(getLessonOrder('g8_oxide')).toBeLessThan(getLessonOrder('g8_salt'));
    expect(getLessonOrder('g11_kc')).toBeLessThan(getLessonOrder('g11_dilute_ph'));
    expect(getLessonOrder('g11_dilute_ph')).toBeLessThan(getLessonOrder('g11_yield'));
    expect(getLessonLabel('k8_b8')).toContain('Acid');

    const shuffled = [
      { id: 'z', grade: 12, chapterId: 'k12_c8', difficulty: 3 },
      { id: 'd2', grade: 10, chapterId: 'k10_c1', difficulty: 4 },
      { id: 'd1', grade: 10, chapterId: 'k10_c1', difficulty: 1 },
      { id: 'b', grade: 8, chapterId: 'k8_c2', lesson: 'k8_b10', difficulty: 2 },
      { id: 'a', grade: 8, chapterId: 'k8_c2', lesson: 'k8_b8', difficulty: 2 },
    ];
    const sorted = sortItemsByCurriculum(shuffled);
    expect(sorted.map((x) => x.id)).toEqual(['a', 'b', 'd1', 'd2', 'z']);
  });

  it('matches SGK KNTT progression inside NOMENCLATURE_GROUPS, MOLE_TOPICS, METAL_TOPICS, PERIODIC_TREND_TOPICS', () => {
    const g8Nom = NOMENCLATURE_GROUPS.find((g) => g.grade === 8).topics.map((t) => t.id);
    expect(g8Nom).toEqual(['g8_acid', 'g8_base', 'g8_oxide', 'g8_salt']);

    const moleG8 = MOLE_TOPICS.filter((t) => t.grade === 8).map((t) => t.id);
    expect(moleG8).toEqual(['g8_convert', 'g8_density', 'g8_solubility', 'g8_conc', 'g8_pha', 'g8_btkl', 'g8_pt', 'g8_chat_du']);

    const moleG11 = MOLE_TOPICS.filter((t) => t.grade === 11).map((t) => t.id);
    expect(moleG11).toEqual(['g11_kc', 'g11_dilute_ph', 'g11_yield']);

    const metalOrder = METAL_TOPICS.filter((t) => t.id !== 'all').map((t) => getLessonOrder(t.id));
    for (let i = 1; i < metalOrder.length; i += 1) {
      expect(metalOrder[i]).toBeGreaterThanOrEqual(metalOrder[i - 1]);
    }

    const ptOrder = PERIODIC_TREND_TOPICS.filter((t) => t.id !== 'all').map((t) => getLessonOrder(t.id));
    for (let i = 1; i < ptOrder.length; i += 1) {
      expect(ptOrder[i]).toBeGreaterThanOrEqual(ptOrder[i - 1]);
    }
  });
});

describe('PHẦN 3: CurriculumFilterBar, Multi-select, Difficulty Filter & 14/14 Game Integration', () => {
  it('groups lessons in KNTT order (never alphabetical), supports multi-select + difficulty filter, and reconciles cleanly across grade changes', () => {
    const sample = [
      { id: '3', grade: 8, chapterId: 'k8_c2', lesson: 'k8_b10', difficulty: 4 },
      { id: '1', grade: 8, chapterId: 'k8_c2', lesson: 'k8_b8', difficulty: 1 },
      { id: '2', grade: 8, chapterId: 'k8_c2', lesson: 'k8_b9', difficulty: 3 },
    ];
    const groups = computeCurriculumGroups(sample);
    expect(groups.map((g) => g.key)).toEqual(['k8_b8', 'k8_b9', 'k8_b10']);

    // Multi-select bài 8 + bài 10
    const multi = filterItemsBySelection(sample, { selectedLessons: ['k8_b8', 'k8_b10'], diffBucket: 'all' });
    expect(multi.map((x) => x.id)).toEqual(['1', '3']);

    // Kết hợp lọc độ khó Nâng cao (4-5)
    const multiAdv = filterItemsBySelection(sample, { selectedLessons: ['k8_b8', 'k8_b10'], diffBucket: 'advanced' });
    expect(multiAdv.map((x) => x.id)).toEqual(['3']);

    // Giữ nguyên filter khi items re-render cùng khối lớp
    const sameRef = ['k8_b8', 'k8_b10'];
    expect(reconcileSelectedLessons(sameRef, ['k8_b8', 'k8_b9', 'k8_b10'])).toBe(sameRef);

    // Tự reset khi đổi khối lớp (keys cũ không còn tồn tại)
    expect(reconcileSelectedLessons(sameRef, ['k10_c4', 'k10_c7'])).toEqual([]);

    // Render SSR kiểm tra thứ tự nút trong CurriculumFilterBar
    const html = renderToStaticMarkup(
      React.createElement(CurriculumFilterBar, {
        groups,
        totalCount: 3,
        filteredCount: 2,
        selectedLessons: ['k8_b8'],
        onToggleLesson: () => {},
        onSelectAllLessons: () => {},
        diffBucket: 'all',
        onSelectDiff: () => {},
        diffCounts: { all: 3, basic: 1, apply: 1, advanced: 1 },
        hasMultipleDifficulties: true,
        onReset: () => {},
      }),
    );
    const idx8 = html.indexOf('Bài 8');
    const idx9 = html.indexOf('Bài 9');
    const idx10 = html.indexOf('Bài 10');
    expect(idx8).toBeGreaterThan(-1);
    expect(idx9).toBeGreaterThan(idx8);
    expect(idx10).toBeGreaterThan(idx9);
    expect(html).toContain('Tất cả bài (3)');
    expect(html).toContain('Nâng cao (4–5)');
  });

  it('verifies all 14 games integrate either CurriculumFilterBar or sortItemsByCurriculum', () => {
    const gamesRoot = path.resolve(process.cwd(), 'src/components/games');
    const barGames = [
      'BalanceGame.jsx',
      'LewisGame.jsx',
      'DrillGame.jsx',
      'IsomerGame.jsx',
      'LabGame.jsx',
      'ElectroEqGame.jsx',
      'IRGame.jsx',
      'OrbitalGame.jsx',
      'HybridizationGame.jsx',
      'BingoGame.jsx',
    ];
    for (const file of barGames) {
      let code = fs.readFileSync(path.join(gamesRoot, file), 'utf8');
      if (file === 'IRGame.jsx' && code.includes('Grade11ExerciseView')) {
        code += '\n' + fs.readFileSync(path.join(gamesRoot, 'Grade11ExerciseView.jsx'), 'utf8');
      }
      expect(code, `${file} must import and use CurriculumFilterBar`).toContain('useCurriculumFilter');
      expect(code, `${file} must render CurriculumFilterBar`).toContain('<CurriculumFilterBar');
    }

    const customSortedGames = [
      'NomenclatureGame.jsx',
      'MoleGame/MoleGame.jsx',
      'MetalGame/MetalGame.jsx',
      'PeriodicTrendGame/PeriodicTrendGame.jsx',
    ];
    for (const rel of customSortedGames) {
      const code = fs.readFileSync(path.join(gamesRoot, rel), 'utf8');
      expect(code, `${rel} must use sortItemsByCurriculum`).toContain('sortItemsByCurriculum');
    }
  });
});
