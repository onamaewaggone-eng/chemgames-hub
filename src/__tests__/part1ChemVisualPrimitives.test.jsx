// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest';
import React from 'react';
import { render, cleanup } from '@testing-library/react';
import {
  ATOM_PALETTE,
  ION_RADII_PM,
  CHEM_INK,
  STANDARD_BOND_ANGLES_DEG,
  computeBentCoords2D,
  computeRegularPolygon2D,
  measureAngle2D,
  measureAngle3D,
  chop3D,
  T4_DIRS,
  getIonRadiusPm,
} from '../config/chemVisualPalette';
import {
  AtomBall,
  BondStick,
  HBondLine,
  VdwLine,
  WaterMolecule2D,
  ChemTestTube,
} from '../components/shared/ChemSvgPrimitives';

afterEach(() => {
  cleanup();
});

describe('Phần 1 (hinh 1): Bộ vẽ dùng chung SVG & 3D', () => {
  it('1.1 & 1.2: Bảng nguyên tử thống nhất khớp file mẫu hinh-mau.html và bảng bán kính ion đúng quy luật cation < nguyên tử < anion', () => {
    // Khớp màu chuẩn Na tím, Cl xanh lá, F xanh ngọc
    expect(ATOM_PALETTE.Na.c).toBe('#7C5CE0');
    expect(ATOM_PALETTE.Cl.c).toBe('#2B9348');
    expect(ATOM_PALETTE.F.c).toBe('#1F9E8F');
    expect(ATOM_PALETTE.O.c).toBe('#D93A32');
    expect(ATOM_PALETTE.N.c).toBe('#3566DB');
    expect(ATOM_PALETTE.C.c).toBe('#56637A');

    // Nguyên tố ngoài bảng mẫu vẫn có đủ lt, c, dk, tx, cov
    for (const el of ['K', 'Fe', 'Co', 'Pt', 'Ag']) {
      expect(ATOM_PALETTE[el].lt).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(ATOM_PALETTE[el].c).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(ATOM_PALETTE[el].dk).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(ATOM_PALETTE[el].tx).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(ATOM_PALETTE[el].cov).toBeGreaterThan(0);
    }

    // Cation nhỏ hơn nguyên tử, anion lớn hơn nguyên tử
    expect(getIonRadiusPm('Na⁺')).toBe(102);
    expect(getIonRadiusPm('Na⁺')).toBeLessThan(ATOM_PALETTE.Na.cov);
    expect(getIonRadiusPm('Mg²⁺')).toBe(72);
    expect(getIonRadiusPm('Mg²⁺')).toBeLessThan(ATOM_PALETTE.Mg.cov);
    expect(getIonRadiusPm('Al³⁺')).toBe(54);
    expect(getIonRadiusPm('Al³⁺')).toBeLessThan(ATOM_PALETTE.Al.cov);

    expect(getIonRadiusPm('Cl⁻')).toBe(181);
    expect(getIonRadiusPm('Cl⁻')).toBeGreaterThan(ATOM_PALETTE.Cl.cov);
    expect(getIonRadiusPm('F⁻')).toBe(133);
    expect(getIonRadiusPm('F⁻')).toBeGreaterThan(ATOM_PALETTE.F.cov);
    expect(getIonRadiusPm('O²⁻')).toBe(140);
    expect(getIonRadiusPm('O²⁻')).toBeGreaterThan(ATOM_PALETTE.O.cov);
    expect(ION_RADII_PM['Cl-']).toBeGreaterThan(ION_RADII_PM['Na+']);
  });

  it('1.4: Góc liên kết tính từ hàm đạt chuẩn H2O 104,5°, NH3 107°, CH4 109,5°, BF3 120°, CO2 180°', () => {
    const [h1, h2] = computeBentCoords2D(0, 0, 50, STANDARD_BOND_ANGLES_DEG.H2O, 90);
    expect(Math.abs(measureAngle2D(h1, [0, 0], h2) - 104.5)).toBeLessThan(0.05);

    const [o1, o2] = computeBentCoords2D(0, 0, 50, STANDARD_BOND_ANGLES_DEG.CO2, 90);
    expect(Math.abs(measureAngle2D(o1, [0, 0], o2) - 180)).toBeLessThan(0.05);

    const bf3 = computeRegularPolygon2D(0, 0, 50, 3);
    expect(Math.abs(measureAngle2D(bf3[0], [0, 0], bf3[1]) - 120)).toBeLessThan(0.05);

    const nh3Dirs = chop3D(107, 3);
    expect(Math.abs(measureAngle3D(nh3Dirs[0], [0, 0, 0], nh3Dirs[1]) - 107)).toBeLessThan(0.05);

    expect(Math.abs(measureAngle3D(T4_DIRS[0], [0, 0, 0], T4_DIRS[1]) - 109.47)).toBeLessThan(0.05);
  });

  it('1.3, 1.5 & 1.6: Component SVG dùng useId() không trùng id gradient/clipPath, phân biệt nét H-bond và van der Waals', () => {
    const { container } = render(
      React.createElement(
        'div',
        null,
        React.createElement(
          'svg',
          { viewBox: '0 0 340 200' },
          React.createElement(AtomBall, { x: 40, y: 40, r: 18, element: 'O' }),
          React.createElement(AtomBall, { x: 100, y: 40, r: 18, element: 'O' }),
          React.createElement(BondStick, { x1: 40, y1: 40, x2: 100, y2: 40, order: 2 }),
          React.createElement(HBondLine, { x1: 20, y1: 100, x2: 120, y2: 100 }),
          React.createElement(VdwLine, { x1: 20, y1: 120, x2: 120, y2: 120 }),
          React.createElement(WaterMolecule2D, { x: 220, y: 100 }),
        ),
        React.createElement(
          'svg',
          { viewBox: '0 0 220 190' },
          React.createElement(ChemTestTube, { x: 0, label: 'AgCl', layers: [['#EDF4FA', 88]], precipitateColor: '#FFFFFF' }),
          React.createElement(ChemTestTube, { x: 100, label: 'AgI', layers: [['#EDF4FA', 88]], precipitateColor: '#E6B422' }),
        ),
      ),
    );

    const gradIds = Array.from(container.querySelectorAll('radialGradient')).map((el) => el.getAttribute('id'));
    expect(gradIds.length).toBeGreaterThanOrEqual(5);
    expect(new Set(gradIds).size).toBe(gradIds.length);

    const clipIds = Array.from(container.querySelectorAll('clipPath')).map((el) => el.getAttribute('id'));
    expect(clipIds).toHaveLength(2);
    expect(new Set(clipIds).size).toBe(2);

    const paths = Array.from(container.querySelectorAll('path'));
    expect(paths.some((p) => p.getAttribute('stroke') === CHEM_INK.hBond && p.getAttribute('stroke-dasharray') === '8 6')).toBe(true);
    expect(paths.some((p) => p.getAttribute('stroke') === CHEM_INK.vdw && p.getAttribute('stroke-dasharray') === '5 5')).toBe(true);
  });
});
