// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, fireEvent } from '@testing-library/react';
import {
  ATOM_BUILD_ELEMENTS,
  DATA_ATOM_BUILD,
  validateBuiltAtom,
  buildGuessOptionsForElement,
} from '../data/atomBuildData';
import { getChem3DModelById } from '../data/chem3dCatalog';
import AtomBuildGame from '../components/games/AtomBuildGame';
import { TeacherSessionContext } from '../utils/worksheetContext';

afterEach(() => cleanup());

describe('Lớp 7 – Phần 3: Trò Dựng nguyên tử (atom_build)', () => {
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

  it('validateBuiltAtom kiểm tra đúng thứ tự ưu tiên lỗi và 2 nấc lỗi vỏ (p -> n -> e -> vỏ)', () => {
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

    // 4a. Lần sai vỏ thứ 1: chỉ báo lớp sai đầu tiên, KHÔNG lộ quy tắc
    const r4First = validateBuiltAtom({ target: na, protons: 11, neutrons: 12, shells: [3, 8, 0, 0], shellWrongAttempt: 1 });
    expect(r4First.ok).toBe(false);
    expect(r4First.field).toBe('shells');
    expect(r4First.msg).toBe('Số electron ở lớp 1 chưa đúng.');
    expect(r4First.msg).not.toContain('tối đa');

    // 4b. Lần sai vỏ thứ 2: hiện quy tắc lớp 1 tối đa 2e
    const r4Second = validateBuiltAtom({ target: na, protons: 11, neutrons: 12, shells: [3, 8, 0, 0], shellWrongAttempt: 2 });
    expect(r4Second.ok).toBe(false);
    expect(r4Second.field).toBe('shells');
    expect(r4Second.msg).toContain('Lớp 1 chỉ chứa tối đa 2 electron');

    // 5a. Bỏ trống lớp trong: lần 1 báo lớp 2 chưa đúng; lần 2 báo xếp đầy lớp trong trước
    const r5First = validateBuiltAtom({ target: na, protons: 11, neutrons: 12, shells: [2, 7, 2, 0], shellWrongAttempt: 1 });
    expect(r5First.msg).toBe('Số electron ở lớp 2 chưa đúng.');
    const r5Second = validateBuiltAtom({ target: na, protons: 11, neutrons: 12, shells: [2, 7, 2, 0], shellWrongAttempt: 2 });
    expect(r5Second.ok).toBe(false);
    expect(r5Second.field).toBe('shells');
    expect(r5Second.msg).toContain('Xếp đầy lớp trong trước');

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

  it('trước khi Kiểm tra không có chữ "tối đa", hạt nhân ghi "n = 0", và không hiện Đáp án mẫu khi không ở chế độ giáo viên', () => {
    const { container, getByTestId, queryByTestId } = render(
      <AtomBuildGame items={DATA_ATOM_BUILD} soundEnabled={false} teacherMode={false} />,
    );
    expect(container.textContent).not.toContain('tối đa');
    expect(container.textContent).not.toContain('xếp đầy lớp trong trước');
    expect(getByTestId('atom-build-svg-neutrons').textContent).toBe('n = 0');
    expect(queryByTestId('atom-sample-btn')).toBeNull();
  });

  it('gõ 3 vào lớp 1 vẫn nhận, vẽ đủ 3e, sai lần 1 chỉ báo lớp 1 chưa đúng, sai lần 2 mới hiện quy tắc', () => {
    const naItem = DATA_ATOM_BUILD.find((it) => it.element.symbol === 'Na');
    const { getByTestId, container } = render(
      <AtomBuildGame items={[naItem]} soundEnabled={false} />,
    );

    const pInput = getByTestId('atom-p-input');
    const nInput = getByTestId('atom-n-input');
    const s0 = getByTestId('atom-shell-0-input');
    const s1 = getByTestId('atom-shell-1-input');

    fireEvent.change(pInput, { target: { value: '11' } });
    fireEvent.change(nInput, { target: { value: '12' } });
    fireEvent.change(s0, { target: { value: '3' } });
    fireEvent.change(s1, { target: { value: '8' } });

    expect(s0.value).toBe('3');
    // Vẽ đủ 3 electron ở lớp 0
    const ring0Electrons = container.querySelectorAll('[data-testid="atom-build-svg-electron"][data-shell="0"]');
    expect(ring0Electrons.length).toBe(3);

    // Lần 1 bấm Kiểm tra -> chỉ báo lớp 1 chưa đúng
    fireEvent.click(getByTestId('atom-check-btn'));
    expect(getByTestId('atom-feedback').textContent).toContain('Số electron ở lớp 1 chưa đúng');
    expect(getByTestId('atom-feedback').textContent).not.toContain('tối đa');

    // Lần 2 bấm Enter trong ô nhập -> hiện quy tắc tối đa 2 electron
    fireEvent.keyDown(s0, { key: 'Enter' });
    expect(getByTestId('atom-feedback').textContent).toContain('Lớp 1 chỉ chứa tối đa 2 electron');

    // Xóa trống tính là 0 và giới hạn tới 30
    fireEvent.change(s0, { target: { value: '' } });
    expect(s0.value).toBe('0');
    fireEvent.change(s0, { target: { value: '99' } });
    expect(s0.value).toBe('30');
  });

  it('dựng đúng cả 20 nguyên tố chỉ bằng bàn phím và hiện nút Xem 3D', () => {
    let openedModel = null;
    const { getByTestId } = render(
      <TeacherSessionContext.Provider value={{ onOpenChem3D: (m) => { openedModel = m; } }}>
        <AtomBuildGame items={DATA_ATOM_BUILD} soundEnabled={false} />
      </TeacherSessionContext.Provider>,
    );

    for (let i = 0; i < DATA_ATOM_BUILD.length; i += 1) {
      const el = DATA_ATOM_BUILD[i].element;
      fireEvent.change(getByTestId('atom-p-input'), { target: { value: String(el.z) } });
      fireEvent.change(getByTestId('atom-n-input'), { target: { value: String(el.neutrons) } });
      for (let s = 0; s < 4; s += 1) {
        fireEvent.change(getByTestId(`atom-shell-${s}-input`), {
          target: { value: String(el.shells[s] || 0) },
        });
      }
      fireEvent.keyDown(getByTestId('atom-shell-3-input'), { key: 'Enter' });
      expect(getByTestId('atom-feedback').textContent, `Nguyên tố ${el.symbol}`).toContain('Đúng');

      if (i === 0) {
        const btn3d = getByTestId('atom-open-3d-btn');
        fireEvent.click(btn3d);
        expect(openedModel?.id).toBe('atom_bohr_h');
      }
      if (i < DATA_ATOM_BUILD.length - 1) {
        fireEvent.click(getByTestId('thanh-cau-next'));
      }
    }
  });
});
