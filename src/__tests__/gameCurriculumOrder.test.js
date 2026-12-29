import { describe, it, expect } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  ALL_DATA,
  GAMES,
  getGameCurriculumProgress,
  sortGamesByCurriculum,
  stripGameNumberPrefix,
  getGameDisplayShort,
} from '../data';
import UserGuideModal from '../components/UserGuideModal';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');

const indexById = (sortedList, id) => sortedList.findIndex((g) => g.id === id);

describe('Sắp xếp danh sách 16 game theo đúng trình tự tiến độ chương học SGK KNTT (Lớp 8–12)', () => {
  it('danh sách GAMES mặc định đánh số liên tục 1..N, đồng bộ tiền tố short, giữ nguyên thứ tự 16 trò cũ và thêm trò mới vào cuối', () => {
    expect(GAMES.length).toBeGreaterThanOrEqual(18);

    const nums = GAMES.map((g) => g.num);
    expect(nums).toEqual(GAMES.map((_, i) => i + 1));

    for (const g of GAMES) {
      expect(g.short.startsWith(`${g.num}. `), `${g.id} short "${g.short}" phải bắt đầu bằng "${g.num}. "`).toBe(true);
    }

    const legacyPrefixIds = [
      'mole',
      'drill',
      'nomenclature',
      'balance',
      'lab',
      'metal',
      'isomer',
      'orbital',
      'periodic_trend',
      'lewis',
      'intermolecular',
      'hybridization',
      'thermo_kinetics',
      'bingo',
      'electro_eq',
      'ir',
    ];
    expect(GAMES.slice(0, 16).map((g) => g.id)).toEqual(legacyPrefixIds);
    expect(GAMES[16].id).toBe('atom_build');
    expect(GAMES[17].id).toBe('valence');
    expect(sortGamesByCurriculum(GAMES, ALL_DATA, 'all').map((g) => g.id)).toEqual(GAMES.map((g) => g.id));

    // Lớp 7: đúng 8 trò theo đúng thứ tự yêu cầu
    const g7Games = GAMES.filter((g) => (g.grades || []).includes(7));
    expect(sortGamesByCurriculum(g7Games, ALL_DATA, 7).map((g) => g.id)).toEqual([
      'drill',
      'atom_build',
      'periodic_trend',
      'lewis',
      'valence',
      'mole',
      'nomenclature',
      'bingo',
    ]);

    // Lớp 8: đúng 10 trò theo đúng thứ tự yêu cầu
    const g8Games = GAMES.filter((g) => (g.grades || []).includes(8));
    expect(sortGamesByCurriculum(g8Games, ALL_DATA, 8).map((g) => g.id)).toEqual([
      'drill',
      'balance',
      'mole',
      'thermo_kinetics',
      'react_check',
      'classify',
      'lab',
      'nomenclature',
      'valence',
      'bingo',
    ]);

    // Lớp 9: đúng 11 trò theo đúng thứ tự yêu cầu
    const g9Games = GAMES.filter((g) => (g.grades || []).includes(9));
    expect(sortGamesByCurriculum(g9Games, ALL_DATA, 9).map((g) => g.id)).toEqual([
      'drill',
      'reaction_chain',
      'react_check',
      'classify',
      'balance',
      'mole',
      'metal',
      'isomer',
      'nomenclature',
      'lab',
      'bingo',
    ]);

    // Lớp 11: đúng 18 trò theo đúng thứ tự yêu cầu (gồm 8 trò kiểu tab mới)
    const g11Games = GAMES.filter((g) => (g.grades || []).includes(11));
    expect(sortGamesByCurriculum(g11Games, ALL_DATA, 11).map((g) => g.id)).toEqual([
      'drill',
      'can_bang',
      'ph_chuan_do',
      'nito_luu_huynh',
      'ctpt_tach',
      'danh_phap_hc',
      'nomenclature',
      'isomer',
      'hydrocarbon',
      'alcohol_phenol',
      'carbonyl_acid',
      'mole',
      'electro_eq',
      'ir',
      'metal',
      'balance',
      'lab',
      'bingo',
    ]);

    // Lớp 12: đúng 20 trò theo đúng thứ tự yêu cầu (gồm 9 trò kiểu tab mới)
    const g12Games = GAMES.filter((g) => (g.grades || []).includes(12));
    expect(sortGamesByCurriculum(g12Games, ALL_DATA, 12).map((g) => g.id)).toEqual([
      'drill',
      'ester_lipid',
      'carbohydrate',
      'amine_protein',
      'polymer',
      'nomenclature',
      'isomer',
      'pin_dien',
      'dien_phan',
      'electro_eq',
      'kim_loai',
      'nhom_ia_iia',
      'metal',
      'phuc_chat',
      'orbital',
      'mole',
      'balance',
      'lab',
      'ir',
      'bingo',
    ]);
  });

  it('với khối lớp 10 (sắp xếp động), các game hiển thị được sắp xếp không giảm theo chương học sớm nhất trong ALL_DATA', () => {
    for (const grade of [10]) {
      const available = GAMES.filter((g) => ALL_DATA.some((it) => it.gameId === g.id && it.grade === grade));
      const sorted = sortGamesByCurriculum(available, ALL_DATA, grade);

      expect(sorted.length).toBe(available.length);
      for (let i = 1; i < sorted.length; i += 1) {
        const prevProg = getGameCurriculumProgress(sorted[i - 1].id, ALL_DATA, grade);
        const currProg = getGameCurriculumProgress(sorted[i].id, ALL_DATA, grade);
        expect(
          currProg.earliestChapterOrder,
          `Lớp ${grade}: ${sorted[i].id} (${currProg.earliestChapterOrder}) không thể đứng sau ${sorted[i - 1].id} (${prevProg.earliestChapterOrder})`,
        ).toBeGreaterThanOrEqual(prevProg.earliestChapterOrder);
      }
    }
  });

  it('Lớp 10: đúng trình tự Ch. 1 (orbital) → Ch. 2 (periodic_trend) → Ch. 3 (lewis, intermolecular, hybridization) → Ch. 4 (balance, metal) → Ch. 5–6 (thermo_kinetics) → Ch. 7 (lab, bingo)', () => {
    const g10Avail = GAMES.filter((g) => ALL_DATA.some((it) => it.gameId === g.id && it.grade === 10));
    const g10Sorted = sortGamesByCurriculum(g10Avail, ALL_DATA, 10);

    // Ch. 1 trước Ch. 2 trước Ch. 3
    expect(indexById(g10Sorted, 'orbital')).toBeLessThan(indexById(g10Sorted, 'periodic_trend'));
    expect(indexById(g10Sorted, 'periodic_trend')).toBeLessThan(indexById(g10Sorted, 'lewis'));

    // Trong Ch. 3: Lewis (Bài 8–10) trước LK Hydrogen (Bài 11)
    expect(indexById(g10Sorted, 'lewis')).toBeLessThan(indexById(g10Sorted, 'intermolecular'));

    // Ch. 3 trước Ch. 4
    expect(indexById(g10Sorted, 'hybridization')).toBeLessThan(indexById(g10Sorted, 'balance'));

    // Ch. 4 trước Ch. 5–6 (ThermoKineticsGame) trước Ch. 7 (Lab, Bingo & Metal Ch. 7 Halogen sau khi chuyển 12 câu N–S sang Lớp 11)
    expect(indexById(g10Sorted, 'balance')).toBeLessThan(indexById(g10Sorted, 'thermo_kinetics'));
    expect(indexById(g10Sorted, 'thermo_kinetics')).toBeLessThan(indexById(g10Sorted, 'metal'));
    expect(indexById(g10Sorted, 'thermo_kinetics')).toBeLessThan(indexById(g10Sorted, 'lab'));
    expect(indexById(g10Sorted, 'thermo_kinetics')).toBeLessThan(indexById(g10Sorted, 'bingo'));
    expect(indexById(g10Sorted, 'lab')).toBeLessThan(indexById(g10Sorted, 'bingo'));
  });

  it('Lớp 8, 9, 11, 12 đều sắp xếp đúng mạch kiến thức HK1 → HK2 của riêng khối lớp đó', () => {
    const sortFor = (grade) =>
      sortGamesByCurriculum(
        GAMES.filter((g) => ALL_DATA.some((it) => it.gameId === g.id && it.grade === grade)),
        ALL_DATA,
        grade,
      );

    // Lớp 8: Ch. I (mole, drill) -> Ch. II (nomenclature, balance, lab)
    const g8 = sortFor(8);
    expect(indexById(g8, 'mole')).toBeLessThan(indexById(g8, 'nomenclature'));
    expect(indexById(g8, 'drill')).toBeLessThan(indexById(g8, 'balance'));

    // Lớp 9: Ch. VI Kim loại (metal) -> Ch. VII–VIII Hữu cơ (isomer, nomenclature)
    const g9 = sortFor(9);
    expect(indexById(g9, 'metal')).toBeLessThan(indexById(g9, 'isomer'));
    expect(indexById(g9, 'metal')).toBeLessThan(indexById(g9, 'nomenclature'));

    // Lớp 11: đúng trình tự 18 trò đã định nghĩa cho lớp 11 (8 trò kiểu tab + các trò dùng lại)
    const g11 = sortFor(11);
    expect(indexById(g11, 'can_bang')).toBeLessThan(indexById(g11, 'nito_luu_huynh'));
    expect(indexById(g11, 'danh_phap_hc')).toBeLessThan(indexById(g11, 'nomenclature'));
    expect(indexById(g11, 'nomenclature')).toBeLessThan(indexById(g11, 'isomer'));
    expect(indexById(g11, 'electro_eq')).toBeLessThan(indexById(g11, 'balance'));
    expect(indexById(g11, 'nomenclature')).toBeLessThan(indexById(g11, 'ir'));

    // Lớp 12: đúng trình tự 20 trò đã định nghĩa cho lớp 12 (9 trò kiểu tab + các trò dùng lại)
    const g12 = sortFor(12);
    expect(indexById(g12, 'ester_lipid')).toBeLessThan(indexById(g12, 'carbohydrate'));
    expect(indexById(g12, 'polymer')).toBeLessThan(indexById(g12, 'nomenclature'));
    expect(indexById(g12, 'pin_dien')).toBeLessThan(indexById(g12, 'dien_phan'));
    expect(indexById(g12, 'electro_eq')).toBeLessThan(indexById(g12, 'kim_loai'));
    expect(indexById(g12, 'metal')).toBeLessThan(indexById(g12, 'orbital'));
  });

  it('App.jsx, HDSD.md và UserGuideModal đồng bộ đầy đủ 16 số thứ tự mới và đánh số động 1 → N theo từng khối lớp', () => {
    const appCode = readFileSync(resolve(ROOT, 'src/App.jsx'), 'utf8');
    expect(appCode).toContain('sortGamesByCurriculum(');
    expect(appCode).toContain('getGameDisplayShort');
    expect(appCode).toContain('getGameShortLabel(g, idx + 1)');
    expect(appCode).toContain('currentDisplayNum');

    // Kiểm tra hàm tách tiền tố & đánh số động
    expect(stripGameNumberPrefix('8. Ô lượng tử & BTH')).toBe('Ô lượng tử & BTH');
    expect(stripGameNumberPrefix('15. Cân bằng & Pin')).toBe('Cân bằng & Pin');

    const orbGame = GAMES.find((g) => g.id === 'orbital');
    const eqGame = GAMES.find((g) => g.id === 'electro_eq');
    expect(getGameDisplayShort(orbGame, 1, '10')).toBe('1. Ô lượng tử & BTH');
    expect(getGameDisplayShort(eqGame, 1, '11')).toBe('1. Luyện nhanh cân bằng');
    expect(getGameDisplayShort(eqGame, 5, '12')).toBe('5. Luyện nhanh pin, điện phân, phức chất');
    expect(getGameDisplayShort(eqGame, 15, 'all')).toBe('15. Cân bằng & Pin');

    // Với mọi bộ lọc khối lớp ('8', '9', '10', '11', '12', 'all'), danh sách hiển thị đánh số liên tục 1 → N
    for (const grade of ['8', '9', '10', '11', '12', 'all']) {
      const avail = grade === 'all'
        ? GAMES
        : GAMES.filter((g) => ALL_DATA.some((it) => it.gameId === g.id && String(it.grade) === grade));
      const visible = sortGamesByCurriculum(avail, ALL_DATA, grade);
      const renderedLabels = visible.map((g, i) => getGameDisplayShort(g, i + 1, grade));

      renderedLabels.forEach((lbl, i) => {
        expect(lbl.startsWith(`${i + 1}. `), `grade=${grade}: "${lbl}" phải bắt đầu bằng "${i + 1}. "`).toBe(true);
        expect(stripGameNumberPrefix(lbl)).not.toMatch(/^\d+\.\s*/);
      });

      if (grade === '10') {
        expect(visible).toHaveLength(13);
        expect(renderedLabels[0]).toBe('1. Trọng tâm');
        expect(renderedLabels[1]).toBe('2. Ô lượng tử & BTH');
        expect(renderedLabels[visible.length - 1]).toBe('13. Kim loại – Phi kim');
      }
    }

    const hdsd = readFileSync(resolve(ROOT, 'HDSD.md'), 'utf8');
    expect(hdsd).toContain('1. **Tính toán Hóa học');
    expect(hdsd).toContain('8. **Ô lượng tử & Tuần hoàn');
    expect(hdsd).toContain('13. **Năng lượng & Tốc độ PƯ');
    expect(hdsd).toContain('16. **Phổ IR & MS');

    const guideHtml = renderToStaticMarkup(
      React.createElement(UserGuideModal, { open: true, onClose: () => {}, isTeacher: true }),
    );
    expect(guideHtml).toContain('1. Tính toán Hóa học');
    expect(guideHtml).toContain('13. Năng lượng &amp; Tốc độ PƯ');
    expect(guideHtml).toContain('16. Phổ IR &amp; MS');
  });
});
