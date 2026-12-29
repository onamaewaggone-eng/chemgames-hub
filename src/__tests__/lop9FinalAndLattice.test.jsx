// @vitest-environment jsdom
import React from 'react';
import { describe, expect, it, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { DATA_GRADE_9, DATA_METAL } from '../data';
import { getChem3DModelById } from '../data/chem3dCatalog';
import BingoGame from '../components/games/BingoGame';

afterEach(() => cleanup());

describe('Lớp 9 – Phần 6: Bingo hữu cơ (bng_9_2), Mạng tinh thể Fe/Cu/Al & Bộ lọc Kim loại/CTCT', () => {
  it('6.1 giữ nguyên bng_9_1 và thêm bng_9_2 (24 chất hữu cơ, k9_c9, gợi ý rõ C₂H₆ và C₃H₈)', () => {
    const bingos = DATA_GRADE_9.filter((x) => x.gameId === 'bingo');
    expect(bingos.map((b) => b.id)).toEqual(['bng_9_1', 'bng_9_2']);

    const b2 = bingos.find((b) => b.id === 'bng_9_2');
    expect(b2.chapterId).toBe('k9_c9');
    expect(b2.cards).toHaveLength(24);
    expect(new Set(b2.cards.map((c) => c.c)).size).toBe(24);
    expect(b2.cards.find((c) => c.c === 'C₂H₆').q).toContain('2 carbon');
    expect(b2.cards.find((c) => c.c === 'C₃H₈').q).toContain('3 carbon');

    const { container } = render(
      <BingoGame items={[b2]} gradeFilter="9" soundEnabled={false} onScore={() => {}} />,
    );
    expect(container.textContent).toContain('0/16 ô');
  });

  it('6.2 Trò Kim loại và CTCT lớp 9 vẫn có đầy đủ dữ liệu phân theo bài học', () => {
    const g9Metal = DATA_METAL.filter((x) => x.grade === 9);
    const g9Isomer = DATA_GRADE_9.filter((x) => x.gameId === 'isomer');
    expect(g9Metal.length).toBeGreaterThan(0);
    expect(g9Isomer.length).toBeGreaterThan(0);
    expect(g9Isomer.every((x) => Boolean(x.lesson))).toBe(true);
  });

  it('6.3 Mạng tinh thể 3D: Fe là lập phương tâm khối (9 nguyên tử), Cu & Al là lập phương tâm mặt (14 nguyên tử), 12 cạnh khung nét đứt tím', () => {
    const fe = getChem3DModelById('lattice_fe');
    const cu = getChem3DModelById('lattice_cu');
    const al = getChem3DModelById('lattice_al');

    // Fe: 8 đỉnh + 1 tâm khối = 9 nguyên tử
    expect(fe.atoms).toHaveLength(9);
    expect(fe.atoms.some((a) => a.pos[0] === 0 && a.pos[1] === 0 && a.pos[2] === 0)).toBe(true);
    expect(fe.bonds).toHaveLength(12);
    expect(fe.bonds.every((b) => b.order === 'khung')).toBe(true);
    expect(fe.bondAngle).toBe('Lập phương tâm khối');
    expect(fe.grades).toContain(9);
    expect(fe.grades).toContain(12);

    // Cu & Al: 8 đỉnh + 6 tâm mặt = 14 nguyên tử
    for (const [name, m] of [['Cu', cu], ['Al', al]]) {
      expect(m.atoms, `${name} phải có 14 nguyên tử`).toHaveLength(14);
      const faceCenters = m.atoms.filter(
        (a) => a.pos.filter((v) => v === 0).length === 2,
      );
      expect(faceCenters, `${name} phải có 6 tâm mặt`).toHaveLength(6);
      expect(m.bonds).toHaveLength(12);
      expect(m.bonds.every((b) => b.order === 'khung')).toBe(true);
      expect(m.bondAngle).toBe('Lập phương tâm mặt');
      expect(m.grades).toContain(9);
      expect(m.grades).toContain(12);
    }
  });
});
