// @vitest-environment jsdom
import React from 'react';
import { describe, expect, it } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import {
  DATA_PERIODIC_GRADE_7,
  GRADE7_CLASSIFY_ELEMENTS,
  DATA_LEWIS_GRADE_7,
  DATA_MOLE_GRADE_7,
  DATA_NOMENCLATURE_GRADE_7,
  DATA_BINGO_GRADE_7,
} from '../data/grade7ReusedData';
import { getChem3DModelById } from '../data/chem3dCatalog';
import PeriodicTrendGame from '../components/games/PeriodicTrendGame/PeriodicTrendGame';
import LewisGame from '../components/games/LewisGame';
import MoleGame from '../components/games/MoleGame/MoleGame';
import NomenclatureGame from '../components/games/NomenclatureGame';
import BingoGame from '../components/games/BingoGame';
import { TeacherSessionContext } from '../utils/worksheetContext';

describe('Lớp 7 — Phần 5: Sáu trò dùng lại', () => {
  it('5.1 Bảng tuần hoàn lớp 7: 3 dạng, có Br/Hg lỏng, KHÔNG có Ge/As/Sb/Te, ẩn tab bán kính/χ/IE', () => {
    const clsSymbols = GRADE7_CLASSIFY_ELEMENTS.map((e) => e.symbol);
    for (const forbidden of ['Ge', 'As', 'Sb', 'Te']) {
      expect(clsSymbols).not.toContain(forbidden);
    }
    for (const extra of ['Fe', 'Cu', 'Zn', 'Ag', 'Au', 'Hg', 'Br', 'I']) {
      expect(clsSymbols).toContain(extra);
    }
    const br = GRADE7_CLASSIFY_ELEMENTS.find((e) => e.symbol === 'Br');
    const hg = GRADE7_CLASSIFY_ELEMENTS.find((e) => e.symbol === 'Hg');
    expect(br.kind).toBe('nonmetal');
    expect(br.note).toContain('phi kim lỏng');
    expect(hg.kind).toBe('metal');
    expect(hg.note).toContain('kim loại lỏng');

    const { getByTestId, queryByText } = render(
      <PeriodicTrendGame items={DATA_PERIODIC_GRADE_7} gradeFilter="7" soundEnabled={false} />,
    );
    expect(getByTestId('grade7-periodic-game')).toBeTruthy();
    expect(queryByText(/Độ âm điện/i)).toBeNull();
    expect(queryByText(/Năng lượng ion hóa/i)).toBeNull();
  });

  it('5.2 Liên kết lớp 7: 3 chất ion + 7 chất cộng hóa trị, AtomModel từng bước + nút 3D ở bước cuối', () => {
    expect(DATA_LEWIS_GRADE_7).toHaveLength(10);
    const formulas = DATA_LEWIS_GRADE_7.map((d) => d.formula);
    expect(formulas).toEqual(['NaCl', 'MgO', 'MgCl₂', 'H₂', 'Cl₂', 'O₂', 'N₂', 'H₂O', 'NH₃', 'CO₂']);

    for (const item of DATA_LEWIS_GRADE_7) {
      expect(item.steps).toHaveLength(3);
      if (item.model3dId) {
        expect(getChem3DModelById(item.model3dId), `Thiếu 3D cho ${item.formula}`).toBeTruthy();
      }
    }

    let opened3D = null;
    const { getByTestId, queryByTestId } = render(
      <TeacherSessionContext.Provider value={{ onOpenChem3D: (m) => { opened3D = m; } }}>
        <LewisGame items={DATA_LEWIS_GRADE_7} gradeFilter="7" soundEnabled={false} />
      </TeacherSessionContext.Provider>,
    );
    expect(getByTestId('grade7-bonding-game')).toBeTruthy();
    expect(queryByTestId('g7-bond-open-3d')).toBeNull();
    fireEvent.click(getByTestId('g7-bond-next-step'));
    fireEvent.click(getByTestId('g7-bond-next-step'));
    expect(getByTestId('g7-bond-noble-note').textContent).toContain('Ne');
    expect(getByTestId('g7-bond-noble-note').textContent).toContain('Ar');
    fireEvent.click(getByTestId('g7-bond-open-3d'));
    expect(opened3D?.id).toBe('mol_nacl_lattice');
  });

  it('5.3 Khối lượng lớp 7: đủ 16 khối lượng phân tử (amu) & 11 phần trăm (%), không có mol/thể tích khí', () => {
    const mmass = DATA_MOLE_GRADE_7.filter((d) => d.topicId === 'g7_mmass');
    const pct = DATA_MOLE_GRADE_7.filter((d) => d.topicId === 'g7_percent');
    expect(mmass).toHaveLength(16);
    expect(pct).toHaveLength(11);

    const expectedMass = {
      'H₂O': 18, 'CO₂': 44, 'NH₃': 17, 'CH₄': 16, 'SO₂': 64, 'HCl': 36.5, 'NaCl': 58.5,
      'MgO': 40, 'CuO': 80, 'CaCO₃': 100, 'Al₂O₃': 102, 'Fe₂O₃': 160, 'H₂SO₄': 98,
      'NaHCO₃': 84, '(NH₂)₂CO': 60, 'C₆H₁₂O₆': 180,
    };
    for (const [f, val] of Object.entries(expectedMass)) {
      const found = mmass.find((m) => m.title.includes(f));
      expect(found, `Thiếu ${f}`).toBeTruthy();
      expect(found.answer).toBe(val);
      expect(found.unit).toBe('amu');
    }

    const expectedPct = [
      ['O', 'H₂O', 88.89], ['C', 'CO₂', 27.27], ['N', 'NH₃', 82.35],
      ['Mg', 'MgO', 60], ['Cu', 'CuO', 80], ['Ca', 'CaCO₃', 40],
      ['Fe', 'Fe₂O₃', 70], ['Al', 'Al₂O₃', 52.94], ['O', 'H₂SO₄', 65.31],
      ['C', 'NaHCO₃', 14.29], ['N', '(NH₂)₂CO', 46.67],
    ];
    for (const [el, f, val] of expectedPct) {
      const found = pct.find((p) => p.title.includes(`${el} trong ${f}`));
      expect(found, `Thiếu % ${el} trong ${f}`).toBeTruthy();
      expect(found.answer).toBe(val);
      expect(found.tolerance).toBe(0.1);
    }

    for (const it of DATA_MOLE_GRADE_7) {
      expect(it.question).not.toMatch(/\bmol\b|24,79|thể tích khí/i);
    }

    const { queryByTestId } = render(
      <MoleGame items={DATA_MOLE_GRADE_7} gradeFilter="7" soundEnabled={false} />,
    );
    expect(queryByTestId('mole-sandbox-panel')).toBeNull();
  });

  it('5.4 Danh pháp lớp 7: 32 nguyên tố + 31 hợp chất, hỗ trợ 2 chiều', () => {
    expect(DATA_NOMENCLATURE_GRADE_7).toHaveLength(63);
    const els = DATA_NOMENCLATURE_GRADE_7.filter((d) => d.category === 'element');
    const cmps = DATA_NOMENCLATURE_GRADE_7.filter((d) => d.category === 'compound');
    expect(els).toHaveLength(32);
    expect(cmps).toHaveLength(31);

    const { getByTestId } = render(
      <NomenclatureGame items={DATA_NOMENCLATURE_GRADE_7} gradeFilter="7" soundEnabled={false} />,
    );
    expect(getByTestId('grade7-nomenclature-game')).toBeTruthy();
    fireEvent.change(getByTestId('g7-nom-input'), { target: { value: 'Hydrogen' } });
    fireEvent.click(getByTestId('g7-nom-check'));
    expect(getByTestId('g7-nom-feedback').textContent).toContain('Đúng');
  });

  it('5.5 Bingo lớp 7: đủ 16 ô kí hiệu duy nhất, gợi ý không trùng', () => {
    expect(DATA_BINGO_GRADE_7).toHaveLength(1);
    const deck = DATA_BINGO_GRADE_7[0];
    expect(deck.cards).toHaveLength(16);
    expect(new Set(deck.cards.map((c) => c.c)).size).toBe(16);
    expect(new Set(deck.cards.map((c) => c.q)).size).toBe(16);

    const { container } = render(
      <BingoGame items={DATA_BINGO_GRADE_7} gradeFilter="7" soundEnabled={false} onScore={() => {}} />,
    );
    expect(container.textContent).toContain('Bingo 4.0');
  });
});
