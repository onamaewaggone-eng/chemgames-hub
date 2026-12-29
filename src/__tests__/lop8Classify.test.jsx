// @vitest-environment jsdom
import React from 'react';
import { describe, expect, it, afterEach } from 'vitest';
import { render, fireEvent, cleanup } from '@testing-library/react';
import {
  GRADE8_NHOM,
  GRADE8_PH_SAMPLES,
  DATA_CLASSIFY_GRADE_8,
  buildGrade8ClassifyRound,
  validatePhPlacement,
  getIndicatorColorsForPh,
  getGrade8ClassifyReason,
} from '../data/classifyData';
import ClassifyGame from '../components/games/ClassifyGame';

afterEach(() => cleanup());

describe('Lớp 8 — Phần 5: Trò Phân loại chất & Thang pH (classify)', () => {
  it('có đủ 39 chất trong 9 nhóm và 12 mẫu pH; mỗi mức sinh đúng 8 thẻ', () => {
    const total = Object.values(GRADE8_NHOM).reduce((s, arr) => s + arr.length, 0);
    expect(total).toBe(39);
    expect(Object.keys(GRADE8_NHOM)).toHaveLength(9);
    expect(GRADE8_PH_SAMPLES).toHaveLength(12);

    for (const lv of ['easy', 'medium', 'hard']) {
      const r = buildGrade8ClassifyRound(lv, 0);
      expect(r.baskets).toHaveLength(4);
      expect(r.cards).toHaveLength(8);
    }
    expect(getGrade8ClassifyReason('CO', 'oxide_trung_tinh')).toContain('oxide trung tính');
  });

  it('validatePhPlacement tôn trọng sai số ±1, không vượt vạch 7, và nước tinh khiết nhận 6,5–7,5', () => {
    const pureWater = GRADE8_PH_SAMPLES.find((s) => s.name === 'Nước tinh khiết');
    expect(validatePhPlacement(pureWater, 6.5).ok).toBe(true);
    expect(validatePhPlacement(pureWater, 7.5).ok).toBe(true);
    expect(validatePhPlacement(pureWater, 6.4).ok).toBe(false);
    expect(validatePhPlacement(pureWater, 7.6).ok).toBe(false);

    // Sữa tươi [6.4, 6.8] nằm hẳn bên acid -> đặt 7.0 phải SAI
    const milk = GRADE8_PH_SAMPLES.find((s) => s.name === 'Sữa tươi');
    expect(validatePhPlacement(milk, 6.9).ok).toBe(true);
    expect(validatePhPlacement(milk, 7.0).ok).toBe(false);
    expect(validatePhPlacement(milk, 7.2).ok).toBe(false);

    // Máu người [7.35, 7.45] nằm hẳn bên base -> đặt 7.0 phải SAI
    const blood = GRADE8_PH_SAMPLES.find((s) => s.name === 'Máu người');
    expect(validatePhPlacement(blood, 7.1).ok).toBe(true);
    expect(validatePhPlacement(blood, 7.0).ok).toBe(false);
    expect(validatePhPlacement(blood, 6.8).ok).toBe(false);
  });

  it('màu quỳ tím và phenolphthalein đúng mốc 5, 8 và 8,2', () => {
    expect(getIndicatorColorsForPh(4.5).litmus.label).toContain('đỏ');
    expect(getIndicatorColorsForPh(5).litmus.label).toContain('tím');
    expect(getIndicatorColorsForPh(8).litmus.label).toContain('tím');
    expect(getIndicatorColorsForPh(8.5).litmus.label).toContain('xanh');

    expect(getIndicatorColorsForPh(8.1).pheno.label).toContain('không màu');
    expect(getIndicatorColorsForPh(8.2).pheno.label).toContain('hồng');
  });

  it('ClassifyGame chuyển được 3 mức Dễ/Vừa/Khó và chế độ Thang pH', () => {
    const { getByTestId } = render(
      <ClassifyGame items={DATA_CLASSIFY_GRADE_8} gradeFilter="8" soundEnabled={false} />,
    );
    expect(getByTestId('classify-game')).toBeTruthy();
    fireEvent.click(getByTestId('classify-level-medium'));
    expect(getByTestId('classify-zone-oxide_trung_tinh')).toBeTruthy();
    fireEvent.click(getByTestId('classify-tab-ph'));
    expect(getByTestId('classify-ph-panel')).toBeTruthy();
    expect(getByTestId('ph-indicator-strip')).toBeTruthy();
  });
});
