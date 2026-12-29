import { describe, expect, it } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import {
  ALL_DATA,
  DATA_GRADE_10,
  DATA_GRADE_12,
  GAMES,
  CURRICULUM_TREE,
  getLessonMeta,
} from '../data';
import {
  computeCurriculumGroups,
  filterItemsBySelection,
} from '../components/CurriculumFilterBar';
import OrbitalGame, {
  getTargetElectrons,
  usesCompactArCore,
  getPlacedElectrons,
  buildSolutionOrbitals,
  detectOrbitalMisconception,
} from '../components/games/OrbitalGame';
import { formatWorksheetQuestion } from '../components/WorksheetPrintModal';

const LATEX_REGEX = /\\frac|\\rightarrow|\\text|[$]/;

describe('OrbitalGame Ion Upgrade – Dữ liệu 16 Ion & Chuẩn KNTT', () => {
  const orbitalAll = ALL_DATA.filter((it) => it.gameId === 'orbital');
  const ionItems = orbitalAll.filter((it) => it.subTab === 'ao' && (Number(it.charge) || 0) !== 0);

  it('giữ nguyên 14 nguyên tử + 8 bài tuần hoàn và bổ sung đủ 16 câu Ion chia đúng 3 nhóm', () => {
    const neutralAo = orbitalAll.filter((it) => it.subTab === 'ao' && !it.charge);
    const trendItems = orbitalAll.filter((it) => it.subTab === 'trend');

    expect(neutralAo).toHaveLength(22);
    expect(trendItems).toHaveLength(8);
    expect(ionItems).toHaveLength(16);

    const expectedSymbols = [
      // Cation nhóm A (Lớp 10)
      'Na⁺', 'Mg²⁺', 'Al³⁺', 'K⁺', 'Ca²⁺',
      // Anion nhóm A (Lớp 10)
      'F⁻', 'O²⁻', 'N³⁻', 'Cl⁻', 'S²⁻',
      // Cation kim loại chuyển tiếp (Lớp 12)
      'Cr³⁺', 'Fe²⁺', 'Fe³⁺', 'Cu⁺', 'Cu²⁺', 'Zn²⁺',
    ];
    for (const sym of expectedSymbols) {
      expect(ionItems.some((it) => it.symbol === sym), `Thiếu ion ${sym}`).toBe(true);
    }

    const grade10Ions = ionItems.filter((it) => it.grade === 10);
    const grade12Ions = ionItems.filter((it) => it.grade === 12);
    expect(grade10Ions).toHaveLength(10);
    expect(grade12Ions).toHaveLength(6);

    const orbitalGameMeta = GAMES.find((g) => g.id === 'orbital');
    expect(orbitalGameMeta?.grades).toEqual(expect.arrayContaining([10, 12]));
  });

  it('kiểm tra tính chính xác số electron, ngoại lệ 4s/3d, curriculum và 0 LaTeX trên cả 16 Ion', () => {
    for (const item of ionItems) {
      expect(Number.isInteger(item.difficulty)).toBe(true);
      expect(item.difficulty).toBeGreaterThanOrEqual(2);
      expect(item.difficulty).toBeLessThanOrEqual(5);

      const validChapters = (CURRICULUM_TREE[item.grade]?.chapters || []).map((c) => c.id);
      expect(validChapters).toContain(item.chapterId);

      const meta = getLessonMeta(item);
      expect(meta.order).toBeLessThan(999999);

      const targetE = getTargetElectrons(item);
      expect(targetE).toBe(item.z - item.charge);

      const sol = buildSolutionOrbitals(item);
      expect(getPlacedElectrons(item, sol)).toBe(targetE);
      expect(detectOrbitalMisconception(item, sol)).toBeNull();

      // Kiểm tra 0 LaTeX
      const fields = [
        item.title,
        item.symbol,
        item.name,
        item.configText,
        item.fullConfigText,
        item.coreExplanation,
        item.misconception,
        ...(item.stepByStepHint || []),
      ].filter((s) => typeof s === 'string');
      for (const f of fields) {
        expect(f, `Phát hiện LaTeX ở ${item.id}: ${f}`).not.toMatch(LATEX_REGEX);
      }
    }

    // Kiểm tra chi tiết cấu hình 3d / 4s của các cation kim loại chuyển tiếp
    const specs = {
      'Cr³⁺': { z: 24, targetE: 21, d: [1, 1, 1, 0, 0], unpairedE: 3 },
      'Fe²⁺': { z: 26, targetE: 24, d: [2, 1, 1, 1, 1], unpairedE: 4 },
      'Fe³⁺': { z: 26, targetE: 23, d: [1, 1, 1, 1, 1], unpairedE: 5 },
      'Cu⁺':  { z: 29, targetE: 28, d: [2, 2, 2, 2, 2], unpairedE: 0 },
      'Cu²⁺': { z: 29, targetE: 27, d: [2, 2, 2, 2, 1], unpairedE: 1 },
      'Zn²⁺': { z: 30, targetE: 28, d: [2, 2, 2, 2, 2], unpairedE: 0 },
    };

    for (const [sym, exp] of Object.entries(specs)) {
      const item = DATA_GRADE_12.find((x) => x.symbol === sym);
      expect(item, `Không tìm thấy ${sym} trong DATA_GRADE_12`).toBeDefined();
      expect(item.z).toBe(exp.z);
      expect(getTargetElectrons(item)).toBe(exp.targetE);
      expect(usesCompactArCore(item)).toBe(true);
      expect(item.unpairedE).toBe(exp.unpairedE);

      const sol = buildSolutionOrbitals(item);
      expect(sol['4s']).toEqual([0]);
      expect(sol['3d']).toEqual(exp.d);
      expect(detectOrbitalMisconception(item, sol)).toBeNull();
    }
  });
});

describe('OrbitalGame Ion Upgrade – Bắt lỗi sai đặc trưng (detectOrbitalMisconception)', () => {
  it('phát hiện Bẫy quên nhường/nhận electron (điền đúng bằng Z nguyên tử trung hòa)', () => {
    const naPlus = DATA_GRADE_10.find((x) => x.id === 'orb_10_ion_na_p'); // Z=11 -> 10e
    const naAtomBoxes = buildSolutionOrbitals({ z: 11, charge: 0 });
    const msgNa = detectOrbitalMisconception(naPlus, naAtomBoxes);
    expect(msgNa).toContain('nguyên tử trung hòa (11 electron)');
    expect(msgNa).toContain('Na⁺');
    expect(msgNa).toContain('nhường 1 electron');

    const o2Minus = DATA_GRADE_10.find((x) => x.id === 'orb_10_ion_o_2m'); // Z=8 -> 10e
    const oAtomBoxes = buildSolutionOrbitals({ z: 8, charge: 0 });
    const msgO = detectOrbitalMisconception(o2Minus, oAtomBoxes);
    expect(msgO).toContain('nguyên tử trung hòa (8 electron)');
    expect(msgO).toContain('O²⁻');
    expect(msgO).toContain('nhận 2 electron');

    const fe2Plus = DATA_GRADE_12.find((x) => x.id === 'orb_12_ion_fe_2p'); // Z=26 -> 24e
    const feAtomBoxes = { '3d': [2, 1, 1, 1, 1], '4s': [2] }; // 18 + 6 + 2 = 26
    const msgFe = detectOrbitalMisconception(fe2Plus, feAtomBoxes);
    expect(msgFe).toContain('nguyên tử trung hòa (26 electron)');
    expect(msgFe).toContain('Fe²⁺');
    expect(msgFe).toContain('nhường 2 electron');
  });

  it('phát hiện Bẫy quen thuộc bứt e ở 3d trước 4s trên Fe²⁺, Fe³⁺, Cu²⁺, Cr³⁺', () => {
    const fe2Plus = DATA_GRADE_12.find((x) => x.id === 'orb_12_ion_fe_2p'); // 24e: sai [Ar] 3d⁴ 4s²
    const fe2Wrong4s = { '3d': [1, 1, 1, 1, 0], '4s': [2] };
    expect(detectOrbitalMisconception(fe2Plus, fe2Wrong4s)).toContain('4s) trước rồi mới đến phân lớp 3d');

    const fe3Plus = DATA_GRADE_12.find((x) => x.id === 'orb_12_ion_fe_3p'); // 23e: sai [Ar] 3d³ 4s²
    const fe3Wrong4s = { '3d': [1, 1, 1, 0, 0], '4s': [2] };
    expect(detectOrbitalMisconception(fe3Plus, fe3Wrong4s)).toContain('4s) trước rồi mới đến phân lớp 3d');

    const cu2Plus = DATA_GRADE_12.find((x) => x.id === 'orb_12_ion_cu_2p'); // 27e: sai [Ar] 3d⁸ 4s¹
    const cu2Wrong4s = { '3d': [2, 2, 2, 1, 1], '4s': [1] };
    expect(detectOrbitalMisconception(cu2Plus, cu2Wrong4s)).toContain('4s) trước rồi mới đến phân lớp 3d');

    const cr3Plus = DATA_GRADE_12.find((x) => x.id === 'orb_12_ion_cr_3p'); // 21e: sai [Ar] 3d² 4s¹
    const cr3Wrong4s = { '3d': [1, 1, 0, 0, 0], '4s': [1] };
    expect(detectOrbitalMisconception(cr3Plus, cr3Wrong4s)).toContain('4s) trước rồi mới đến phân lớp 3d');
  });

  it('vẫn bắt chuẩn Quy tắc Hund & Pauli cho cả Ion và Nguyên tử', () => {
    const fe2Plus = DATA_GRADE_12.find((x) => x.id === 'orb_12_ion_fe_2p'); // [Ar] 3d⁶ đúng là [2,1,1,1,1]
    const hundBad = { '3d': [2, 2, 2, 0, 0], '4s': [0] }; // 24e tổng nhưng ghép đôi bỏ trống 2 ô
    expect(detectOrbitalMisconception(fe2Plus, hundBad)).toContain('Quy tắc Hund');

    const crAtom = DATA_GRADE_10.find((x) => x.id === 'orb_10_cr'); // trung hòa Cr 3d⁵ 4s¹
    const crSol = buildSolutionOrbitals(crAtom);
    expect(detectOrbitalMisconception(crAtom, crSol)).toBeNull();
  });
});

describe('OrbitalGame Ion Upgrade – Tích hợp Bộ lọc, Giao diện & In phiếu A4', () => {
  it('lọc mượt chủ đề Cấu hình & Ô lượng tử Ion qua CurriculumFilterBar và hiển thị được cả Lớp 10 lẫn Lớp 12', () => {
    const allOrbital = ALL_DATA.filter((x) => x.gameId === 'orbital');
    const groups = computeCurriculumGroups(allOrbital);
    expect(groups.map((g) => g.key)).toEqual(['k10_ao', 'k10_ion_ao', 'k10_trend', 'k12_ion_ao']);

    const onlyIons = filterItemsBySelection(allOrbital, {
      selectedLessons: ['k10_ion_ao', 'k12_ion_ao'],
      diffBucket: 'all',
    });
    expect(onlyIons).toHaveLength(16);

    const g12Only = allOrbital.filter((x) => x.grade === 12);
    const html12 = renderToStaticMarkup(
      React.createElement(OrbitalGame, {
        items: g12Only,
        onScore: () => {},
        soundEnabled: false,
        teacherMode: false,
        globalStreak: 0,
        onResetFilter: () => {},
        gradeFilter: '12',
      }),
    );
    expect(html12).toContain('data-testid="orbital-ion-banner"');
    expect(html12).toContain('data-testid="orbital-compact-ar-core"');
    expect(html12).toContain('Cation: nhường');
    expect(html12).toContain('Cr³⁺');
    expect(html12).not.toMatch(LATEX_REGEX);

    const g10IonsOnly = allOrbital.filter((x) => x.topicId === 'k10_ion_ao');
    const html10Ion = renderToStaticMarkup(
      React.createElement(OrbitalGame, {
        items: g10IonsOnly,
        onScore: () => {},
        soundEnabled: false,
        teacherMode: false,
        globalStreak: 0,
        onResetFilter: () => {},
        gradeFilter: '10',
      }),
    );
    expect(html10Ion).toContain('Na⁺');
    expect(html10Ion).toContain('Z = 11');
    expect(html10Ion).toContain('Cation: nhường 1e');
    expect(html10Ion).toContain('Tổng e cần điền: ?');
    expect(html10Ion).not.toContain('data-testid="orbital-compact-ar-core"');
  });

  it('formatWorksheetQuestion hiển thị đúng ký hiệu ion Unicode và 0 LaTeX khi xuất phiếu bài tập', () => {
    const fe3 = DATA_GRADE_12.find((x) => x.id === 'orb_12_ion_fe_3p');
    const printed = formatWorksheetQuestion(fe3);
    expect(printed.promptText).toContain('Fe³⁺');
    expect(printed.promptText).toContain('Z = 26');
    expect(printed.promptText).toContain('Cation: nhường 3e');
    expect(printed.answerText).toContain('[Ar] 3d⁵');
    expect(printed.answerText).toContain('5e độc thân');
    expect(printed.promptText).not.toMatch(LATEX_REGEX);
    expect(printed.answerText).not.toMatch(LATEX_REGEX);
  });
});
