import { describe, it, expect } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import {
  ALL_DATA,
  DATA_GRADE_10,
  DATA_MOLE,
  DATA_BALANCE,
  DATA_HYBRIDIZATION,
  DATA_INTERMOLECULAR,
  DATA_THERMO_KINETICS,
} from '../data';
import { DATA_PERIODIC_TREND } from '../data/periodicTrendData';
import { PRACTICE_QUESTIONS } from '../data/bondComparisonData';
import OrbitalGame from '../components/games/OrbitalGame';
import PeriodicTrendGame from '../components/games/PeriodicTrendGame/PeriodicTrendGame';
import BondComparisonPanel from '../components/games/BondComparisonPanel';
import HybridLessonPanel from '../components/games/HybridLessonPanel';
import BalanceGame from '../components/games/BalanceGame';
import IntermolecularGame, { evaluateIntermolecularAnswer } from '../components/games/IntermolecularGame';

const LATEX_RE = /\\frac|\\rightarrow|\\text|\$(?!\{)[^$\n]+\$/;

describe('Gói nâng cấp Hóa học 10 KNTT toàn diện (Chương 1 → Chương 7)', () => {
  it('Chương 1 (k10_c1): OrbitalGame lý thuyết + 4 câu Drill + 3 câu Mole MS/doping đúng schema và 0 LaTeX', () => {
    const ch1Drills = ['drl_10_60', 'drl_10_61', 'drl_10_62', 'drl_10_63'];
    for (const id of ch1Drills) {
      const q = DATA_GRADE_10.find((x) => x.id === id);
      expect(q, `Thiếu ${id}`).toBeDefined();
      expect(q.chapterId).toBe('k10_c1');
      expect(JSON.stringify(q)).not.toMatch(LATEX_RE);
    }

    const moleChecks = [
      ['mole_10_34', 24.32],
      ['mole_10_35', 91.32],
      ['mole_10_36', 0.98],
    ];
    for (const [id, ans] of moleChecks) {
      const m = DATA_MOLE.find((x) => x.id === id);
      expect(m, `Thiếu ${id}`).toBeDefined();
      expect(m.chapterId).toBe('k10_c1');
      expect(m.answer).toBeCloseTo(ans, 2);
      expect(JSON.stringify(m)).not.toMatch(LATEX_RE);
    }

    const orbHtml = renderToStaticMarkup(
      React.createElement(OrbitalGame, {
        items: DATA_GRADE_10.filter((x) => x.gameId === 'orbital'),
        onScore: () => {},
        soundEnabled: false,
        teacherMode: false,
        gradeFilter: '10',
      }),
    );
    expect(orbHtml).toContain('data-testid="orbital-ch1-theory-toggle"');
    expect(orbHtml).not.toMatch(LATEX_RE);
  });

  it('Chương 2 (k10_c2): PeriodicTrendGame lý thuyết + pt_27..28 + 4 Drill + 2 Mole đủ chuẩn và 0 LaTeX', () => {
    for (const id of ['pt_27', 'pt_28']) {
      const pt = DATA_PERIODIC_TREND.find((x) => x.id === id);
      expect(pt, `Thiếu ${id}`).toBeDefined();
      expect(pt.chapterId).toBe('k10_c2');
      expect(JSON.stringify(pt)).not.toMatch(LATEX_RE);
    }

    for (const id of ['drl_10_64', 'drl_10_65', 'drl_10_66', 'drl_10_67']) {
      const q = DATA_GRADE_10.find((x) => x.id === id);
      expect(q, `Thiếu ${id}`).toBeDefined();
      expect(q.chapterId).toBe('k10_c2');
      expect(JSON.stringify(q)).not.toMatch(LATEX_RE);
    }

    expect(DATA_MOLE.find((x) => x.id === 'mole_10_37')?.answer).toBe(31);
    expect(DATA_MOLE.find((x) => x.id === 'mole_10_38')?.answer).toBe(28);

    const ptHtml = renderToStaticMarkup(
      React.createElement(PeriodicTrendGame, {
        items: DATA_PERIODIC_TREND,
        onScore: () => {},
        soundEnabled: false,
        teacherMode: false,
      }),
    );
    expect(ptHtml).toContain('data-testid="pt-ch2-theory-toggle"');
    expect(ptHtml).not.toMatch(LATEX_RE);
  });

  it('Chương 3 (k10_c3): BondComparisonPanel ngoại lệ Octet/Δχ + Intermolecular 6 câu mới + Hybridization 4 phân tử σ-π mới', () => {
    const collapsedPanel = renderToStaticMarkup(
      React.createElement(BondComparisonPanel, { soundEnabled: false }),
    );
    expect(collapsedPanel).toContain('data-testid="ch3-octet-rules-toggle"');
    expect(collapsedPanel).not.toContain('data-testid="ch3-octet-deep-dive"');

    const expandedPanel = renderToStaticMarkup(
      React.createElement(BondComparisonPanel, { soundEnabled: false, initialDetailOpen: true }),
    );
    expect(expandedPanel).toContain('data-testid="ch3-octet-deep-dive"');
    expect(expandedPanel).toContain('BeH₂');
    expect(expandedPanel).toContain('NH₄Cl');
    expect(expandedPanel).toContain('Na⁺H⁻');

    for (const id of ['mix_10', 'mix_11', 'mix_12', 'mix_13', 'mix_14', 'mix_15', 'mix_16']) {
      const pq = PRACTICE_QUESTIONS.find((x) => x.id === id);
      expect(pq, `Thiếu PRACTICE_QUESTIONS ${id}`).toBeDefined();
      expect(JSON.stringify(pq)).not.toMatch(LATEX_RE);
    }

    for (const id of ['inter_sort_15', 'inter_mc_16', 'inter_mc_17', 'inter_mc_18', 'inter_tf_07', 'inter_sa_09']) {
      const iq = DATA_INTERMOLECULAR.find((x) => x.id === id);
      expect(iq, `Thiếu DATA_INTERMOLECULAR ${id}`).toBeDefined();
      expect(iq.chapterId).toBe('k10_c3');
      expect(JSON.stringify(iq)).not.toMatch(LATEX_RE);
    }

    expect(evaluateIntermolecularAnswer(
      DATA_INTERMOLECULAR.find((x) => x.id === 'inter_sort_15'),
      ['CH₃OCH₃', 'C₂H₅OH', 'H₂O', 'HOCH₂CH₂OH'],
    ).ok).toBe(true);
    expect(evaluateIntermolecularAnswer(
      DATA_INTERMOLECULAR.find((x) => x.id === 'inter_tf_07'),
      { a: true, b: false, c: true, d: true },
    ).ok).toBe(true);
    expect(evaluateIntermolecularAnswer(
      DATA_INTERMOLECULAR.find((x) => x.id === 'inter_sa_09'),
      '4',
    ).ok).toBe(true);

    const hybAdded = [
      ['hyb_cnt_but2yne', 9, 2],
      ['hyb_cnt_vinylacetylene', 7, 3],
      ['hyb_cnt_propadiene', 6, 2],
      ['hyb_cnt_h2o2', 3, 0],
    ];
    for (const [id, sig, pi] of hybAdded) {
      const hq = DATA_HYBRIDIZATION.find((x) => x.id === id);
      expect(hq, `Thiếu ${id}`).toBeDefined();
      expect(hq.sigma).toBe(sig);
      expect(hq.pi).toBe(pi);
      expect(hq.chapterId).toBe('k10_c3');
    }

    const hybLessonHtml = renderToStaticMarkup(
      React.createElement(HybridLessonPanel, { onGoPractice: () => {} }),
    );
    expect(hybLessonHtml).toContain('but-2-yne');
    expect(hybLessonHtml).toContain('propadiene');
  });

  it('Chương 4 (k10_c4): BalanceGame lý thuyết ngoại lệ + 3 PT oxi hóa-khử mới (bal_10_20..22) + 3 Drill (drl_10_68..70)', () => {
    for (const id of ['bal_10_20', 'bal_10_21', 'bal_10_22']) {
      const eq = DATA_BALANCE.find((x) => x.id === id);
      expect(eq, `Thiếu ${id}`).toBeDefined();
      expect(eq.grade).toBe(10);
      expect(eq.chapterId).toBe('k10_c4');
      expect(eq.isRedox).toBe(true);
    }

    for (const id of ['drl_10_68', 'drl_10_69', 'drl_10_70']) {
      const q = DATA_GRADE_10.find((x) => x.id === id);
      expect(q, `Thiếu ${id}`).toBeDefined();
      expect(q.chapterId).toBe('k10_c4');
      expect(JSON.stringify(q)).not.toMatch(LATEX_RE);
    }

    const balHtml = renderToStaticMarkup(
      React.createElement(BalanceGame, {
        items: DATA_BALANCE.filter((x) => x.grade === 10),
        allAllowedItems: DATA_BALANCE,
        onScore: () => {},
        soundEnabled: false,
        teacherMode: false,
        gradeFilter: '10',
      }),
    );
    expect(balHtml).toContain('data-testid="balance-subtab-lesson15"');
    expect(balHtml).not.toContain('data-testid="balance-ch4-theory-toggle"');
    expect(balHtml).not.toContain('data-testid="balance-ch4-theory-panel"');
  });

  it('Chương 5–7 (k10_c5..c7): ThermoKinetics + Lab (Cl₂/Hexane, khóa K) + Drill + Mole (bể bơi 200 g, muối KIO₃ 150 μg)', () => {
    expect(DATA_THERMO_KINETICS.some((x) => x.id === 'tk_c5_10')).toBe(true);
    expect(DATA_THERMO_KINETICS.some((x) => x.id === 'tk_c6_10')).toBe(true);

    for (const id of ['lab_10_11', 'lab_10_12', 'drl_10_71', 'drl_10_72']) {
      const it = DATA_GRADE_10.find((x) => x.id === id);
      expect(it, `Thiếu ${id}`).toBeDefined();
      expect(it.chapterId).toBe('k10_c7');
      expect(JSON.stringify(it)).not.toMatch(LATEX_RE);
      expect(ALL_DATA.some((x) => x.id === id)).toBe(!it.hidden);
    }

    const poolMole = DATA_MOLE.find((x) => x.id === 'mole_10_39');
    const iodMole = DATA_MOLE.find((x) => x.id === 'mole_10_40');
    expect(poolMole?.chapterId).toBe('k10_c7');
    expect(poolMole?.answer).toBe(200);
    expect(iodMole?.chapterId).toBe('k10_c7');
    expect(iodMole?.answer).toBe(150);

    const interHtml = renderToStaticMarkup(
      React.createElement(IntermolecularGame, {
        items: DATA_INTERMOLECULAR,
        onScore: () => {},
        soundEnabled: false,
        teacherMode: false,
        gradeFilter: '10',
      }),
    );
    expect(interHtml).not.toMatch(LATEX_RE);
  });
});
