// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, afterEach } from 'vitest';
import { render, fireEvent, cleanup } from '@testing-library/react';
import { hienSo, soO, locDapSo, docDapSo, chamDapSo } from '../utils/dapSo';
import ODapSo from '../components/shared/ODapSo';
import ThermoKineticsGame from '../components/games/ThermoKineticsGame';
import MoleGame from '../components/games/MoleGame/MoleGame';
import Grade11ExerciseView from '../components/games/Grade11ExerciseView';
import { ALL_DATA } from '../data';
import { DATA_HALOGEN_PRACTICE } from '../data/halogenPracticeData';
import { PRACTICE_QUESTIONS as BOND_PRACTICE_QUESTIONS } from '../data/bondComparisonData';
import { DATA_REDOX_REALWORLD } from '../data/redoxRealWorldData';
import TRO_11 from '../data/kho/tro11.json';
import TRO_12 from '../data/kho/tro12.json';

describe('dapSo utils', () => {
  it('đổi dấu chấm thành dấu phẩy và lọc khi dán "-92.3 kJ"', () => {
    expect(locDapSo('1.5', 4)).toBe('1,5');
    expect(locDapSo('-92.3 kJ', 5)).toBe('−92,3');
    expect(locDapSo('–0.0375 mol', 7)).toBe('−0,0375');
    expect(locDapSo('1,2,3', 6)).toBe('1,23');
    expect(locDapSo('12-3', 6)).toBe('123');
  });

  it('đọc số âm, số dương, để trống và chỉ gõ dấu trừ', () => {
    expect(docDapSo('−92,3')).toBeCloseTo(-92.3, 6);
    expect(docDapSo('1,5')).toBeCloseTo(1.5, 6);
    expect(Number.isNaN(docDapSo(''))).toBe(true);
    expect(Number.isNaN(docDapSo('−'))).toBe(true);
    expect(Number.isNaN(docDapSo(','))).toBe(true);
  });

  it('chấm đúng tại sai số biên và sai ngoài sai số biên', () => {
    expect(chamDapSo('1,55', 1.5, 0.05)).toBe(true);
    expect(chamDapSo('1,45', 1.5, 0.05)).toBe(true);
    expect(chamDapSo('1,56', 1.5, 0.05)).toBe(false);
    expect(chamDapSo('−92,3', -92.3, 0.1)).toBe(true);
    expect(chamDapSo('', 0, 0)).toBe(false);
    expect(chamDapSo('−', 0, 0)).toBe(false);
  });

  it('soO trả tối thiểu 4 ô và mở rộng đủ cho đáp số dài hơn 4 ký tự', () => {
    expect(soO(5)).toBe(4);
    expect(soO(12.5)).toBe(4);
    expect(soO(-92.3)).toBe(5);
    expect(soO(0.0375)).toBe(6);
  });
});

describe('ODapSo component và tích hợp vào trò chơi', () => {
  afterEach(() => {
    cleanup();
    sessionStorage.clear();
  });

  it('hiển thị đúng số ô, nút ±, đơn vị và chuyển màu theo trạng thái', () => {
    let val = '';
    const { getByTestId, rerender } = render(
      <ODapSo value={val} onChange={(v) => { val = v; }} dap={-92.3} donVi="kJ" trangThai="" testId="demo-o" />,
    );
    const wrap = getByTestId('demo-o');
    expect(wrap.getAttribute('data-trang-thai')).toBe('chua-nop');
    expect(wrap.querySelectorAll('span[aria-hidden="true"]').length).toBe(5);
    expect(wrap.textContent).toContain('kJ');

    const input = wrap.querySelector('input');
    fireEvent.change(input, { target: { value: '-92.3 kJ' } });
    expect(val).toBe('−92,3');

    rerender(<ODapSo value={val} onChange={() => {}} dap={-92.3} donVi="kJ" trangThai="sai" testId="demo-o" />);
    expect(getByTestId('demo-o').getAttribute('data-trang-thai')).toBe('sai');
    expect(getByTestId('demo-o').textContent).toContain('Chưa đúng, em sửa rồi nộp lại nhé');

    rerender(<ODapSo value={val} onChange={() => {}} dap={-92.3} donVi="kJ" trangThai="dung" testId="demo-o" />);
    expect(getByTestId('demo-o').getAttribute('data-trang-thai')).toBe('dung');
    expect(getByTestId('demo-o').querySelector('input').readOnly).toBe(true);
    expect(getByTestId('demo-o').querySelector('button[aria-label="Thêm hoặc bỏ dấu âm"]')).toBeNull();
  });

  it('ThermoKineticsGame: nút Nộp bài mờ khi trống, nộp sai đỏ, sửa 1 ký tự về màu thường, nộp đúng xanh', () => {
    const tkShort = ALL_DATA.find((x) => x.gameId === 'thermo_kinetics' && x.mode === 'short_answer' && Number(x.answer) < 0);
    expect(tkShort).toBeTruthy();
    const { getByTestId, container } = render(
      <ThermoKineticsGame
        items={[tkShort]}
        onScore={() => {}}
        soundEnabled={false}
        teacherMode={false}
        isTeacher={false}
      />,
    );
    expect(container.textContent).toContain('Dùng dấu phẩy cho số thập phân, ví dụ 1,5');
    const checkBtn = getByTestId('tk-check-btn');
    expect(checkBtn.disabled).toBe(true);

    const wrap = getByTestId('tk-short-input');
    const input = wrap.querySelector('input');
    fireEvent.change(input, { target: { value: '999' } });
    expect(checkBtn.disabled).toBe(false);
    fireEvent.click(checkBtn);
    expect(getByTestId('tk-short-input').getAttribute('data-trang-thai')).toBe('sai');

    // Sửa 1 ký tự -> về màu thường, cho nộp lại
    fireEvent.change(input, { target: { value: hienSo(tkShort.answer) } });
    expect(getByTestId('tk-short-input').getAttribute('data-trang-thai')).toBe('chua-nop');

    fireEvent.click(getByTestId('tk-check-btn'));
    expect(getByTestId('tk-short-input').getAttribute('data-trang-thai')).toBe('dung');
  });

  it('MoleGame chế độ Điền đáp số dùng ODapSo và mờ nút Kiểm tra khi trống', () => {
    const moleItem = ALL_DATA.find((x) => x.gameId === 'mole' && x.mode === 'input' && typeof x.answer === 'number');
    expect(moleItem).toBeTruthy();
    const { getByTestId, container } = render(
      <MoleGame
        items={[moleItem]}
        onScore={() => {}}
        soundEnabled={false}
        teacherMode={false}
        isTeacher={false}
      />,
    );
    expect(container.textContent).toContain('Dùng dấu phẩy cho số thập phân, ví dụ 1,5');
    expect(getByTestId('mole-input-check-btn').disabled).toBe(true);

    const input = getByTestId('mole-input-field').querySelector('input');
    fireEvent.change(input, { target: { value: hienSo(moleItem.answer) } });
    expect(getByTestId('mole-input-check-btn').disabled).toBe(false);
    fireEvent.click(getByTestId('mole-input-check-btn'));
    expect(getByTestId('mole-input-field').getAttribute('data-trang-thai')).toBe('dung');
  });

  it('Grade11ExerciseView dùng ODapSo cho câu trả lời ngắn lớp 11/12', () => {
    const g11Short = ALL_DATA.find((x) => Number(x.grade) === 11 && x.mode === 'short_answer' && typeof x.answer === 'number');
    expect(g11Short).toBeTruthy();
    const { getByTestId, container } = render(
      <Grade11ExerciseView
        gameId={g11Short.gameId}
        gameTitle="Test 11"
        items={[g11Short]}
        onScore={() => {}}
        soundEnabled={false}
        teacherMode={false}
        isTeacher={false}
      />,
    );
    expect(container.textContent).toContain('Dùng dấu phẩy cho số thập phân, ví dụ 1,5');
    expect(getByTestId('hoctab-check-btn').disabled).toBe(true);
    const input = getByTestId('hoctab-short-input').querySelector('input');
    fireEvent.change(input, { target: { value: hienSo(g11Short.answer) } });
    fireEvent.click(getByTestId('hoctab-check-btn'));
    expect(getByTestId('hoctab-short-input').getAttribute('data-trang-thai')).toBe('dung');
  });
});

describe('Quét toàn bộ câu có đáp số trong dữ liệu', () => {
  it('mọi câu trả lời ngắn và bước nhập số đều vừa số ô và chấm đúng khi nhập hienSo(answer)', () => {
    const checked = [];

    // 1. ALL_DATA: short_answer + mole (input / step / choice with answer)
    for (const q of ALL_DATA) {
      if (q.mode === 'short_answer' || (q.gameId === 'mole' && typeof q.answer === 'number')) {
        const tol = typeof q.tolerance === 'number' ? q.tolerance : (q.gameId === 'intermolecular' ? 0.01 : 0.05);
        checked.push({ id: q.id, src: q.gameId, answer: q.answer, tol });
      }
      if (q.gameId === 'mole' && Array.isArray(q.steps)) {
        q.steps.forEach((st, idx) => {
          if (typeof st.expected === 'number') {
            const tol = st.tolerance ?? q.tolerance ?? 0.05;
            checked.push({ id: `${q.id}#step${idx + 1}`, src: 'mole_step', answer: st.expected, tol });
          }
        });
      }
    }

    // 2. DATA_HALOGEN_PRACTICE
    for (const q of DATA_HALOGEN_PRACTICE) {
      if (q.mode === 'short_answer') {
        checked.push({ id: q.id, src: 'halogen', answer: q.answer, tol: q.tolerance ?? 0.05 });
      }
    }

    // 3. BOND_PRACTICE_QUESTIONS
    for (const q of BOND_PRACTICE_QUESTIONS) {
      if (q.type === 'short_answer') {
        checked.push({ id: q.id, src: 'bond_compare', answer: q.answer, tol: q.tolerance ?? 0.05 });
      }
    }

    // 4. DATA_REDOX_REALWORLD
    for (const q of DATA_REDOX_REALWORLD) {
      if (q.mode === 'short_answer') {
        checked.push({ id: q.id, src: 'redox_rw', answer: q.answer, tol: q.tolerance ?? 0.05 });
      }
    }

    // 5. TRO_11 & TRO_12 quyTrinh kieu === 'so'
    for (const [label, troMap] of [['tro11', TRO_11], ['tro12', TRO_12]]) {
      for (const [troId, troObj] of Object.entries(troMap)) {
        for (const qt of (troObj.quyTrinh || [])) {
          (qt.lam || []).forEach((st, idx) => {
            if (st.kieu !== 'chon' && typeof st.dap === 'number') {
              const tol = typeof st.sai === 'number' ? st.sai : Math.max(Math.abs(st.dap) * 0.01, 0);
              checked.push({ id: `${label}:${troId}:${qt.ten}#${idx + 1}`, src: `${label}_quytrinh`, answer: st.dap, tol });
            }
          });
        }
      }
    }

    expect(checked.length).toBeGreaterThan(200);
    const failures = [];
    for (const row of checked) {
      const typed = hienSo(row.answer);
      const boxes = row.src === 'tro12_quytrinh'
        ? Math.max(soO(row.answer), String(row.answer).length)
        : soO(row.answer);
      const filtered = locDapSo(typed, boxes);
      const fits = typed.length <= boxes && filtered === typed;
      const graded = chamDapSo(filtered, row.answer, row.tol);
      if (!fits || !graded) {
        failures.push({ ...row, typed, boxes, filtered, fits, graded });
      }
    }
    expect(failures).toEqual([]);
  });
});
