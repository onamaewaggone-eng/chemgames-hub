// @vitest-environment jsdom
import React from 'react';
import { describe, expect, it, afterEach } from 'vitest';
import { render, fireEvent, cleanup } from '@testing-library/react';
import {
  DATA_THERMO_GRADE_8,
  DATA_VALENCE_GRADE_8,
  DATA_BINGO_GRADE_8,
} from '../data/grade8ReusedData';
import ThermoKineticsGame from '../components/games/ThermoKineticsGame';
import {
  computeGrade8RateK,
  computeGrade8GasVolume,
  MAX_GAS_VOLUME_ML,
} from '../components/games/Grade8RateSimPanel';
import ValenceGame from '../components/games/ValenceGame';
import BingoGame from '../components/games/BingoGame';

afterEach(() => cleanup());

describe('Lớp 8 — Phần 6: Tốc độ phản ứng & Trò dùng lại', () => {
  it('6.1 Tốc độ phản ứng lớp 8: kẽm viên/bột cùng tiến tới 247,9 mL, H₂O₂ giữ nguyên 1,0 g MnO₂, ẩn kiến thức lớp 10', () => {
    const kVien = computeGrade8RateK('zn', { conc: 1, temp: 25, surface: 'vien' });
    const kBot = computeGrade8RateK('zn', { conc: 1, temp: 25, surface: 'bot' });
    expect(kBot).toBeCloseTo(kVien * 4, 6);
    expect(computeGrade8GasVolume(kVien, 2000)).toBeCloseTo(MAX_GAS_VOLUME_ML, 1);
    expect(computeGrade8GasVolume(kBot, 2000)).toBeCloseTo(MAX_GAS_VOLUME_ML, 1);

    const kNoCat = computeGrade8RateK('h2o2', { catalyst: false });
    const kCat = computeGrade8RateK('h2o2', { catalyst: true });
    expect(kNoCat).toBe(0.0002);
    expect(kCat).toBe(0.02);

    const { getByTestId, container } = render(
      <ThermoKineticsGame items={DATA_THERMO_GRADE_8} gradeFilter="8" soundEnabled={false} />,
    );
    expect(getByTestId('grade8-rate-sim')).toBeTruthy();
    expect(container.textContent).toContain('Mô hình minh họa');
    expect(container.textContent).not.toMatch(/enthalpy|năng lượng hoạt hóa|Van't Hoff/i);

    // Đổi 2 yếu tố cùng lúc -> hiện cảnh báo
    fireEvent.click(getByTestId('g8-rate-B-conc-2'));
    expect(getByTestId('g8-rate-multivar-warn').textContent).toContain('đổi nhiều yếu tố cùng lúc');

    // Chuyển sang H₂O₂ -> ghi MnO₂ 1,0 g trước và sau
    fireEvent.click(getByTestId('g8-rate-tab-h2o2'));
    expect(container.textContent).toContain('trước 1,0 g · sau 1,0 g');
  });

  it('6.3 Ghép hóa trị lớp 8 có đủ 31 chất và mở sẵn mức Vừa', () => {
    expect(DATA_VALENCE_GRADE_8).toHaveLength(31);
    const { container } = render(
      <ValenceGame items={DATA_VALENCE_GRADE_8} gradeFilter="8" soundEnabled={false} />,
    );
    expect(container.textContent).toContain('Mức Vừa');
  });

  it('6.4 Bingo lớp 8 có đủ 24 chất và hiển thị bảng 4×4 (16 ô)', () => {
    expect(DATA_BINGO_GRADE_8).toHaveLength(1);
    expect(DATA_BINGO_GRADE_8[0].cards).toHaveLength(24);
    expect(new Set(DATA_BINGO_GRADE_8[0].cards.map((c) => c.c)).size).toBe(24);

    const { container } = render(
      <BingoGame items={DATA_BINGO_GRADE_8} gradeFilter="8" soundEnabled={false} onScore={() => {}} />,
    );
    expect(container.textContent).toContain('0/16 ô');
  });
});
