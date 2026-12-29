import { describe, expect, it } from 'vitest';
import {
  ALL_DATA,
  CURRICULUM_TREE,
  DATA_GRADE_8,
  DATA_GRADE_9,
  DATA_GRADE_10,
  DATA_GRADE_11,
  DATA_GRADE_12,
  DATA_MOLE,
  GAMES,
} from '../data';
import { detectMoleMisconception } from '../components/games/MoleGame/MoleGame';
import { detectBalanceMisconception } from '../components/games/BalanceGame';
import { detectLewisMisconception } from '../components/games/LewisGame';
import { formatStudentZaloReport } from '../utils/accessControl';

const LATEX_REGEX = /\\frac|\\rightarrow|\\text|[$]/;

describe('PHẦN 1: Chuẩn hóa & Mở rộng Kiến thức KNTT 2018 (Lớp 8–12)', () => {
  it('ensures ALL_DATA IDs are unique, chapters valid, and zero LaTeX across new & existing items', () => {
    const ids = ALL_DATA.map((it) => it.id);
    expect(new Set(ids).size).toBe(ALL_DATA.length);

    for (const item of ALL_DATA) {
      expect([7, 8, 9, 10, 11, 12]).toContain(item.grade);
      const validChapters = (CURRICULUM_TREE[item.grade]?.chapters || []).map((c) => c.id);
      expect(validChapters, `Invalid chapterId ${item.chapterId} on ${item.id}`).toContain(item.chapterId);

      const textFields = [
        item.title,
        item.topic,
        item.topicName,
        item.q,
        item.question,
        item.prompt,
        item.equation,
        item.action,
        item.coreExplanation,
        ...(item.stepByStepHint || []),
        ...(item.options || []),
      ].filter((v) => typeof v === 'string');

      for (const t of textFields) {
        expect(t, `LaTeX detected in ${item.id}: ${t}`).not.toMatch(LATEX_REGEX);
      }
    }
  });

  it('covers new KNTT 2018 topics: Độ tan S, Phân bón, C₂H₅OH→CH₃COOH→CH₃COOC₂H₅, Kc, Brønsted–Lowry, Điện di, Biuret, Phức chất', () => {
    // Grade 8–9
    expect(DATA_GRADE_8.some((x) => x.gameId === 'drill' && /Độ tan/i.test(x.title))).toBe(true);
    expect(DATA_GRADE_8.some((x) => x.gameId === 'drill' && /Phân|Urea/i.test(x.title))).toBe(true);
    expect(DATA_GRADE_8.some((x) => x.gameId === 'lab')).toBe(true);
    expect(DATA_GRADE_9.some((x) => x.id === 'drl_9_21' && x.q.includes('C₂H₅OH'))).toBe(true);
    expect(DATA_MOLE.some((x) => x.id === 'mole_8_14' && x.topicId === 'g8_solubility')).toBe(true);
    expect(DATA_MOLE.some((x) => x.id === 'mole_9_14' && x.title.includes('CH₃COOC₂H₅'))).toBe(true);

    const drillMeta = GAMES.find((g) => g.id === 'drill');
    const labMeta = GAMES.find((g) => g.id === 'lab');
    expect(drillMeta?.grades).toContain(8);
    expect(labMeta?.grades).toContain(8);

    // Grade 10–11
    expect(DATA_GRADE_10.some((x) => x.id === 'drl_10_26')).toBe(true);
    expect(DATA_MOLE.some((x) => x.id === 'mole_10_14' && x.topicId === 'g10_kinetics')).toBe(true);
    expect(DATA_GRADE_11.some((x) => x.id === 'drl_11_26' && /Kc/i.test(x.q))).toBe(true);
    expect(DATA_GRADE_11.some((x) => x.id === 'eq_11_13' && x.correctShift === 'none')).toBe(true);
    expect(DATA_GRADE_11.some((x) => x.id === 'eq_11_14' && x.correctShift === 'none')).toBe(true);
    expect(DATA_GRADE_11.some((x) => x.id === 'eq_11_15' && x.mode === 'acidbase')).toBe(true);
    expect(DATA_MOLE.some((x) => x.id === 'mole_11_14' && x.topicId === 'g11_kc')).toBe(true);
    expect(DATA_MOLE.some((x) => x.id === 'mole_11_15' && x.answer === 0.05)).toBe(true);

    // Grade 12
    expect(DATA_GRADE_12.some((x) => x.id === 'drl_12_31' && /Điện di/i.test(x.title))).toBe(true);
    expect(DATA_GRADE_12.some((x) => x.id === 'drl_12_33' && /Biuret/i.test(x.title))).toBe(true);
    expect(DATA_GRADE_12.some((x) => x.id === 'lab_12_9' && /\[Cu\(NH₃\)₄\(H₂O\)₂\]²⁺/.test(x.tubes[0].correctPhenom))).toBe(true);
    expect(DATA_GRADE_12.some((x) => x.id === 'el_12_15' && x.formula === '[Cu(NH₃)₄(H₂O)₂]²⁺')).toBe(true);
  });
});

describe('PHẦN 2: Phát hiện lỗi sai đặc trưng (Misconceptions) ở 4 game cốt lõi', () => {
  it('MoleGame detects 22.4 vs 24.79, mL vs L (1000x), and yield H% direction errors', () => {
    const gasItem = DATA_MOLE.find((x) => x.id === 'mole_8_03'); // 0.4 * 24.79 = 9.916
    const gasWrong224 = detectMoleMisconception(gasItem, 0.4 * 22.4, gasItem.answer);
    expect(gasWrong224).toContain('24,79 L/mol');

    const mlItem = DATA_MOLE.find((x) => x.id === 'mole_8_12'); // 400 mL -> 0.5 M; forgetting mL->L gives 0.0005 M
    const mlMsg = detectMoleMisconception(mlItem, 0.0005, mlItem.answer);
    expect(mlMsg).toContain('1000 lần');

    const prodYieldItem = DATA_MOLE.find((x) => x.id === 'mole_12_12'); // H=80%, expected=13.44, LT=16.8, reversed=21
    expect(detectMoleMisconception(prodYieldItem, 16.8, prodYieldItem.answer)).toContain('quên nhân hiệu suất');
    expect(detectMoleMisconception(prodYieldItem, 21.0, prodYieldItem.answer)).toContain('Ngược chiều hiệu suất');

    const reactYieldItem = DATA_MOLE.find((x) => x.id === 'mole_12_13'); // H=80%, expected=255, LT=204, reversed=163.2
    expect(detectMoleMisconception(reactYieldItem, 204, reactYieldItem.answer)).toContain('quên CHIA cho hiệu suất');
    expect(detectMoleMisconception(reactYieldItem, 163.2, reactYieldItem.answer)).toContain('Ngược chiều hiệu suất');
  });

  it('BalanceGame detects imbalanced elements (with parenthesized group warning) & unsimplified coefficients', () => {
    const eqWithGroup = {
      reactants: [{ f: 'Al', a: { Al: 1 } }, { f: 'H₂SO₄', a: { H: 2, S: 1, O: 4 } }],
      products: [{ f: 'Al₂(SO₄)₃', a: { Al: 2, S: 3, O: 12 } }, { f: 'H₂', a: { H: 2 } }],
    };
    const errRes = detectBalanceMisconception(eqWithGroup, [2, 1, 1, 1], [
      { el: 'Al', left: 2, right: 2, equal: true },
      { el: 'H', left: 2, right: 2, equal: true },
      { el: 'S', left: 1, right: 3, equal: false },
      { el: 'O', left: 4, right: 12, equal: false },
    ]);
    expect(errRes?.type).toBe('err');
    expect(errRes?.msg).toContain('S (Trái: 1 ≠ Phải: 3)');
    expect(errRes?.msg).toContain('(SO₄)₃');

    const warnRes = detectBalanceMisconception(eqWithGroup, [4, 6, 2, 6], [
      { el: 'Al', left: 4, right: 4, equal: true },
      { el: 'H', left: 12, right: 12, equal: true },
      { el: 'S', left: 6, right: 6, equal: true },
      { el: 'O', left: 24, right: 24, equal: true },
    ]);
    expect(warnRes?.type).toBe('warn');
    expect(warnRes?.msg).toContain('chia hết cho 2');
  });

  it('LewisGame identifies central atom electron deficit/excess vs Octet and total valence mismatch', () => {
    const co2Mol = {
      formula: 'CO₂',
      totalValence: 16,
      atoms: { C: 1, O: 2 },
    };
    const wrongNodes = [
      { id: 'c1', el: 'C', loneE: 0, charge: '' },
      { id: 'o1', el: 'O', loneE: 6, charge: '' },
      { id: 'o2', el: 'O', loneE: 6, charge: '' },
    ];
    const singleEdges = [
      { id: 'e1', from: 'c1', to: 'o1', type: 'single' },
      { id: 'e2', from: 'c1', to: 'o2', type: 'single' },
    ];
    const msgDeficit = detectLewisMisconception(co2Mol, wrongNodes, singleEdges, 'lewis', 16);
    expect(msgDeficit).toContain('Nguyên tử trung tâm C');
    expect(msgDeficit).toContain('THIẾU 4e');

    const msgValence = detectLewisMisconception(co2Mol, wrongNodes, singleEdges, 'lewis', 14);
    expect(msgValence).toContain('THIẾU 2e so với chuẩn 16e');
  });
});

describe('PHẦN 3: Format báo cáo Zalo cho học sinh', () => {
  it('handles zero completed items and clean zero-mistake sessions', () => {
    expect(
      formatStudentZaloReport({ gameTitle: 'Cân bằng PT', gradeLabel: 'Lớp 10', correctCount: 0, doneCount: 0 }),
    ).toContain('Đúng: 0/0 câu');

    expect(
      formatStudentZaloReport({ gameTitle: 'Cân bằng PT', gradeLabel: 'Lớp 10', correctCount: 8, doneCount: 8, wrongTopics: [] }),
    ).toContain('Không có (Hoàn thành tốt!)');
  });
});
