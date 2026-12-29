// @vitest-environment jsdom
import React from 'react';
import { describe, expect, it } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import {
  ATOM_BUILD_ELEMENTS,
  DATA_ATOM_BUILD,
  validateBuiltAtom,
  buildGuessOptionsForElement,
} from '../data/atomBuildData';
import { getChem3DModelById } from '../data/chem3dCatalog';
import AtomBuildGame from '../components/games/AtomBuildGame';
import { TeacherSessionContext } from '../utils/worksheetContext';

describe('Lớp 7 — Phần 3: Trò Dựng nguyên tử (atom_build)', () => {
  it('có đủ 20 nguyên tố H đến Ca và đủ 20 mô hình 3D trong catalog', () => {
    expect(ATOM_BUILD_ELEMENTS).toHaveLength(20);
    expect(DATA_ATOM_BUILD).toHaveLength(20);
    expect(ATOM_BUILD_ELEMENTS[0].symbol).toBe('H');
    expect(ATOM_BUILD_ELEMENTS[19].symbol).toBe('Ca');

    for (const el of ATOM_BUILD_ELEMENTS) {
      expect(el.shells.reduce((a, b) => a + b, 0)).toBe(el.z);
      const m = getChem3DModelById(el.model3dId);
      expect(m, `Thiếu mô hình 3D cho ${el.symbol}`).toBeTruthy();
      expect(m.renderKind).toBe('bohr_atom');
      expect(m.atomicZ).toBe(el.z);
      expect(m.shells).toEqual(el.shells);
      expect(m.desc).toContain('Mô hình minh họa, không đúng tỉ lệ kích thước');
    }
  });

  it('validateBuiltAtom kiểm tra đúng thứ tự ưu tiên lỗi (p -> n -> e -> vỏ)', () => {
    const na = ATOM_BUILD_ELEMENTS.find((e) => e.symbol === 'Na');

    // 1. Sai proton (dù neutron, e, vỏ cũng sai)
    const r1 = validateBuiltAtom({ target: na, protons: 10, neutrons: 0, shells: [0, 0, 0, 0] });
    expect(r1.ok).toBe(false);
    expect(r1.field).toBe('protons');
    expect(r1.msg).toContain('Số proton quyết định nguyên tố, cần 11');

    // 2. Đúng proton, sai neutron
    const r2 = validateBuiltAtom({ target: na, protons: 11, neutrons: 11, shells: [0, 0, 0, 0] });
    expect(r2.ok).toBe(false);
    expect(r2.field).toBe('neutrons');

    // 3. Đúng p, n nhưng sai tổng e
    const r3 = validateBuiltAtom({ target: na, protons: 11, neutrons: 12, shells: [2, 8, 0, 0] });
    expect(r3.ok).toBe(false);
    expect(r3.field).toBe('electrons');
    expect(r3.msg).toContain('Nguyên tử phải trung hòa về điện');

    // 4. Đúng tổng e nhưng lớp 1 vượt quá 2
    const r4 = validateBuiltAtom({ target: na, protons: 11, neutrons: 12, shells: [3, 8, 0, 0] });
    expect(r4.ok).toBe(false);
    expect(r4.field).toBe('shells');
    expect(r4.msg).toContain('Lớp 1 chỉ chứa tối đa 2 electron');

    // 5. Đúng tổng e nhưng bỏ trống lớp trong
    const r5 = validateBuiltAtom({ target: na, protons: 11, neutrons: 12, shells: [2, 7, 2, 0] });
    expect(r5.ok).toBe(false);
    expect(r5.field).toBe('shells');
    expect(r5.msg).toContain('Xếp đầy lớp trong trước');

    // 6. Đúng hoàn toàn
    const r6 = validateBuiltAtom({ target: na, protons: 11, neutrons: 12, shells: [2, 8, 1, 0] });
    expect(r6.ok).toBe(true);
    expect(r6.msg).toContain('Chu kì 3');
    expect(r6.msg).toContain('nhóm IA');
  });

  it('Helium báo nhóm VIIIA, trường hợp riêng: 2 electron lớp ngoài cùng', () => {
    const he = ATOM_BUILD_ELEMENTS.find((e) => e.symbol === 'He');
    const res = validateBuiltAtom({ target: he, protons: 2, neutrons: 2, shells: [2, 0, 0, 0] });
    expect(res.ok).toBe(true);
    expect(res.msg).toContain('nhóm VIIIA, trường hợp riêng: 2 electron lớp ngoài cùng');
  });

  it('chế độ Đoán tạo 4 lựa chọn có Z gần nhau và chứa đáp án đúng', () => {
    for (const el of ATOM_BUILD_ELEMENTS) {
      const opts = buildGuessOptionsForElement(el);
      expect(opts).toHaveLength(4);
      expect(opts.some((o) => o.z === el.z)).toBe(true);
      const uniqueZs = new Set(opts.map((o) => o.z));
      expect(uniqueZs.size).toBe(4);
      for (const o of opts) {
        expect(Math.abs(o.z - el.z)).toBeLessThanOrEqual(4);
      }
    }
  });

  it('AtomBuildGame dựng thành công H (Z=1, n=0, vỏ 1) và hiện nút Xem 3D', () => {
    let openedModel = null;
    const { getByTestId } = render(
      <TeacherSessionContext.Provider value={{ onOpenChem3D: (m) => { openedModel = m; } }}>
        <AtomBuildGame items={DATA_ATOM_BUILD} soundEnabled={false} />
      </TeacherSessionContext.Provider>,
    );
    expect(getByTestId('atom-build-game')).toBeTruthy();

    fireEvent.click(getByTestId('atom-p-plus'));
    fireEvent.click(getByTestId('atom-shell-0-plus'));
    fireEvent.click(getByTestId('atom-check-btn'));

    const btn3d = getByTestId('atom-open-3d-btn');
    expect(btn3d).toBeTruthy();
    fireEvent.click(btn3d);
    expect(openedModel?.id).toBe('atom_bohr_h');
  });
});
