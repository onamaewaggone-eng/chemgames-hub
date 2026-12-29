import { describe, expect, it } from 'vitest';
import { DATA_NOMENCLATURE, NOMENCLATURE_GROUPS } from '../data/nomenclatureData';
import { DATA_MOLE, MOLE_TOPICS } from '../data/moleData';
import { ALL_DATA, GAMES, CURRICULUM_TREE } from '../data';

const LATEX_REGEX = /\\frac|\\rightarrow|\\text|[$]/;

describe('Part A: DATA_NOMENCLATURE expansion & misconceptions', () => {
  it('has unique IDs, valid difficulty 1..5, no LaTeX, and at least 8 items per topicId', () => {
    const ids = DATA_NOMENCLATURE.map((x) => x.id);
    expect(new Set(ids).size).toBe(DATA_NOMENCLATURE.length);

    const topicCounts = {};
    for (const g of NOMENCLATURE_GROUPS) {
      for (const t of g.topics) {
        topicCounts[t.id] = 0;
      }
    }

    for (const item of DATA_NOMENCLATURE) {
      expect(item.gameId).toBe('nomenclature');
      expect([8, 9, 10, 11, 12]).toContain(item.grade);
      expect(Number.isInteger(item.difficulty)).toBe(true);
      expect(item.difficulty).toBeGreaterThanOrEqual(1);
      expect(item.difficulty).toBeLessThanOrEqual(5);
      expect(topicCounts[item.topicId]).toBeDefined();
      topicCounts[item.topicId] += 1;

      const texts = [
        item.title,
        item.formula,
        item.answer,
        ...(item.altAnswers || []),
        item.coreExplanation,
        ...(item.stepByStepHint || []),
        ...((item.misconceptions || []).flatMap((m) => [m.pattern, m.feedback])),
      ];
      for (const t of texts) {
        expect(t).not.toMatch(LATEX_REGEX);
      }
    }

    for (const [topicId, count] of Object.entries(topicCounts)) {
      expect(count, `topicId ${topicId} should have >= 8 items`).toBeGreaterThanOrEqual(8);
    }
  });

  it('fixes the two specified typos and provides >= 15 misconception items', () => {
    const ox7 = DATA_NOMENCLATURE.find((x) => x.id === 'nom_8_ox7');
    expect(ox7).toBeDefined();
    expect(ox7.altAnswers).not.toContain('diphosphorus pentaoxide');
    expect(ox7.answer).toBe('diphosphorus pentoxide');

    const yne1 = DATA_NOMENCLATURE.find((x) => x.id === 'nom_11_yne1');
    expect(yne1).toBeDefined();
    expect(yne1.title).toBe('ethyne (acetylene)');

    const withMisconceptions = DATA_NOMENCLATURE.filter(
      (x) => Array.isArray(x.misconceptions) && x.misconceptions.length > 0,
    );
    expect(withMisconceptions.length).toBeGreaterThanOrEqual(15);
  });
});

describe('Part B: DATA_MOLE & hub integration', () => {
  it('has >= 60 items total and >= 12 items for every grade 8..12', () => {
    expect(DATA_MOLE.length).toBeGreaterThanOrEqual(60);

    const ids = DATA_MOLE.map((x) => x.id);
    expect(new Set(ids).size).toBe(DATA_MOLE.length);

    for (const grade of [8, 9, 10, 11, 12]) {
      const ofGrade = DATA_MOLE.filter((x) => x.grade === grade);
      expect(ofGrade.length, `Grade ${grade} should have >= 12 items`).toBeGreaterThanOrEqual(12);
    }
  });

  it('validates schema, Unicode-only text, chapters, options, and final step values', () => {
    const topicIds = new Set(MOLE_TOPICS.map((t) => t.id));

    for (const item of DATA_MOLE) {
      expect(item.gameId).toBe('mole');
      expect([8, 9, 10, 11, 12]).toContain(item.grade);
      expect(topicIds.has(item.topicId)).toBe(true);
      expect(['choice', 'input', 'step']).toContain(item.mode);
      expect(Number.isInteger(item.difficulty)).toBe(true);
      expect(item.difficulty).toBeGreaterThanOrEqual(1);
      expect(item.difficulty).toBeLessThanOrEqual(5);
      if (item.mode !== 'choice' || item.answer !== undefined) {
        expect(typeof item.answer).toBe('number');
        expect(Number.isFinite(item.answer)).toBe(true);
        expect(typeof item.unit).toBe('string');
        expect(typeof item.tolerance).toBe('number');
      }
      if (item.mode === 'choice' || Array.isArray(item.options)) {
        expect(item.options).toHaveLength(4);
        expect([0, 1, 2, 3]).toContain(item.correctIndex);
      }

      const validChapters = (CURRICULUM_TREE[item.grade]?.chapters || []).map((c) => c.id);
      expect(validChapters).toContain(item.chapterId);

      if (item.mode === 'step' || Array.isArray(item.steps)) {
        expect(Array.isArray(item.steps)).toBe(true);
        expect(item.steps.length).toBeGreaterThan(0);
        const lastStep = item.steps[item.steps.length - 1];
        expect(Math.abs(lastStep.expected - item.answer)).toBeLessThanOrEqual(item.tolerance);
      }

      const texts = [
        item.title,
        item.question,
        item.topicName,
        item.unit,
        item.coreExplanation,
        ...(item.stepByStepHint || []),
        ...(item.options || []),
        ...(item.steps || []).flatMap((s) => [s.label, s.formula, s.hint, s.unit]),
      ].filter((t) => typeof t === 'string');
      for (const t of texts) {
        expect(t).not.toMatch(LATEX_REGEX);
      }
    }
  });

  it('registers MoleGame in GAMES and includes DATA_MOLE in ALL_DATA', () => {
    const moleMeta = GAMES.find((g) => g.id === 'mole');
    expect(moleMeta).toBeDefined();
    expect(moleMeta.title).toBe('Tính toán Hóa học');
    expect(moleMeta.short).toBe('1. Mol – Nồng độ');
    expect(moleMeta.levelTag).toContain('Hóa 12');

    const moleItemsInAll = ALL_DATA.filter((x) => x.gameId === 'mole' && x.grade >= 8);
    expect(moleItemsInAll.length).toBe(DATA_MOLE.filter((x) => !x.hidden).length);
  });
});
