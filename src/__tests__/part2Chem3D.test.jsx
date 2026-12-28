import { describe, it, expect } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import Chem3DViewerModal from '../components/Chem3DViewerModal';
import { CHEM_3D_BY_ID, CHEM_3D_CATALOG, getChem3DModelById } from '../data/chem3dCatalog';
import { gocDo } from '../config/chemVisualPalette';
import {
  computeEnthalpyCurveProfile,
  shouldDefaultShowAxes,
} from '../utils/chem3dRenderer';
import { resolveItem3DModel } from '../utils/chem3dMapper';
import { ALL_DATA } from '../data';

describe('Phần 2 — Thư viện 3D nền sáng, hình học chuẩn, trục x/y/z & bộ ánh xạ chem3dMapper', () => {
  it('1. Toàn bộ 54 mẫu lớp 10 cũ + 3 mẫu van der Waals mới mở được đầy đủ và có góc liên kết đúng chuẩn', () => {
    const g10Models = CHEM_3D_CATALOG.filter((m) => Array.isArray(m.grades) && m.grades.includes(10));
    expect(g10Models.length).toBeGreaterThanOrEqual(57);
    expect(getChem3DModelById('vdw_hcl')).toBeTruthy();
    expect(getChem3DModelById('vdw_pentane')).toBeTruthy();
    expect(getChem3DModelById('vdw_neopentane')).toBeTruthy();

    // Kiểm tra góc liên kết tính trực tiếp từ tọa độ (sai số <= 1°)
    expect(Math.abs(gocDo(CHEM_3D_BY_ID.mol_h2o, 1, 0, 2) - 104.5)).toBeLessThanOrEqual(1);
    expect(Math.abs(gocDo(CHEM_3D_BY_ID.mol_nh3, 1, 0, 2) - 107)).toBeLessThanOrEqual(1);
    expect(Math.abs(gocDo(CHEM_3D_BY_ID.mol_co2, 1, 0, 2) - 180)).toBeLessThanOrEqual(1);
    expect(Math.abs(gocDo(CHEM_3D_BY_ID.mol_so2, 1, 0, 2) - 119.5)).toBeLessThanOrEqual(1);
    expect(Math.abs(gocDo(CHEM_3D_BY_ID.hyb_sp2_bf3, 1, 0, 2) - 120)).toBeLessThanOrEqual(1);
    expect(Math.abs(gocDo(CHEM_3D_BY_ID.hyb_sp3_ch4, 1, 0, 2) - 109.5)).toBeLessThanOrEqual(1);
    expect(Math.abs(gocDo(CHEM_3D_BY_ID.bond_dative_nh4, 1, 0, 2) - 109.5)).toBeLessThanOrEqual(1);
    expect(Math.abs(gocDo(CHEM_3D_BY_ID.bond_dative_h3o, 1, 0, 2) - 113)).toBeLessThanOrEqual(2);

    // H2SO4: tứ diện quanh S (mọi góc O–S–O trong 104°–119°)
    const h2so4 = CHEM_3D_BY_ID.mol_h2so4;
    for (const [a, b] of [[1, 2], [1, 3], [1, 5], [2, 3], [2, 5], [3, 5]]) {
      const deg = gocDo(h2so4, a, 0, b);
      expect(deg).toBeGreaterThanOrEqual(104);
      expect(deg).toBeLessThanOrEqual(119);
    }

    // Mạng lưới nước & ethanol-nước: mọi góc H–O–H = 104,5°
    const hbW = CHEM_3D_BY_ID.hbond_h2o_network;
    hbW.atoms.forEach((a, idx) => {
      if (a.el !== 'O') return;
      const hs = hbW.bonds
        .filter((b) => b.order === 'single' && (b.a === idx || b.b === idx))
        .map((b) => (b.a === idx ? b.b : b.a));
      if (hs.length === 2) {
        expect(Math.abs(gocDo(hbW, hs[0], idx, hs[1]) - 104.5)).toBeLessThanOrEqual(1);
      }
    });

    // NaCl: Cl⁻ lớn hơn Na⁺, tâm có 6 ion trái dấu, nhãn Na⁺ và Cl⁻
    const nacl = CHEM_3D_BY_ID.mol_nacl_lattice;
    const naAtom = nacl.atoms.find((a) => a.el === 'Na');
    const clAtom = nacl.atoms.find((a) => a.el === 'Cl');
    expect(clAtom.r).toBeGreaterThan(naAtom.r);
    expect(naAtom.label).toBe('Na⁺');
    expect(clAtom.label).toBe('Cl⁻');
    const centerIdx = nacl.atoms.findIndex((a) => a.pos[0] === 0 && a.pos[1] === 0 && a.pos[2] === 0);
    const centerNeighbors = nacl.bonds.filter((b) => b.a === centerIdx || b.b === centerIdx);
    expect(centerNeighbors).toHaveLength(6);

    // NaOH & CaCO3: không có thanh liên kết cộng hóa trị nối với kim loại
    expect(CHEM_3D_BY_ID.mol_naoh.bonds.some((b) => b.a === 0 || b.b === 0)).toBe(false);
    expect(CHEM_3D_BY_ID.mol_caco3.bonds.some((b) => b.a === 0 || b.b === 0)).toBe(false);

    // Bohr có câu ghi chú mô hình hiện đại
    for (const id of ['atom_bohr_c', 'atom_bohr_na', 'atom_bohr_cl']) {
      expect(CHEM_3D_BY_ID[id].desc).toContain('Theo mô hình hiện đại, electron chuyển động trong các orbital.');
    }
  });

  it('2. Giản đồ enthalpy 3D: đỉnh có xúc tác thấp hơn không xúc tác nhưng vẫn cao hơn cả chất đầu và sản phẩm', () => {
    for (const isExo of [true, false]) {
      const p = computeEnthalpyCurveProfile({ isExo });
      expect(p.energyPeakNoCat).toBeGreaterThan(p.energyPeakCat);
      expect(p.energyPeakCat).toBeGreaterThan(Math.max(p.energyReact, p.energyProd));
    }
  });

  it('3. Quy ước trục x/y/z mặc định & nhãn sạch: không Cyan, không mã hex, không p₂ (và HCl dùng 3pₓ)', () => {
    expect(shouldDefaultShowAxes(CHEM_3D_BY_ID.ao_pz)).toBe(true);
    expect(shouldDefaultShowAxes(CHEM_3D_BY_ID.hyb_sp_becl2)).toBe(true);
    expect(shouldDefaultShowAxes(CHEM_3D_BY_ID.hyb_sp2_c2h4)).toBe(true);
    expect(shouldDefaultShowAxes(CHEM_3D_BY_ID.ovl_sp_hcl)).toBe(true);
    expect(shouldDefaultShowAxes(CHEM_3D_BY_ID.mol_h2o)).toBe(false);
    expect(shouldDefaultShowAxes(CHEM_3D_BY_ID.hyb_sp3_ch4)).toBe(false);

    expect(CHEM_3D_BY_ID.ovl_sp_hcl.formula).toBe('H(1s) + Cl(3pₓ) → H–Cl (σ)');
    expect(CHEM_3D_BY_ID.ao_pz.formula).toBe('AO 2p_z');

    for (const m of CHEM_3D_CATALOG) {
      const text = `${m.title} ${m.formula} ${m.bondAngle || ''} ${m.desc || ''}`;
      expect(text, `Phát hiện Cyan ở ${m.id}`).not.toMatch(/\bCyan\b|Cyan–Teal/i);
      expect(text, `Phát hiện mã hex hiển thị ở ${m.id}`).not.toMatch(/\(#[0-9A-Fa-f]{6}\)/);
      expect(text, `Phát hiện p₂ sai chỉ số ở ${m.id}`).not.toContain('p₂');
    }
  });

  it('4. chem3dMapper: không khớp nhầm "khi"/"chi" sang HCl, ẩn câu không có mẫu 3D & chống lộ đáp án ở màn hình học sinh', () => {
    // Câu có chữ "khi" nhưng không nói về HX không được trả về mol_hcl
    const dummy = { id: 'test_khi', gameId: 'drill', grade: 10, title: 'Khi đun nóng', question: 'Khi tăng nhiệt độ chỉ số thay đổi ra sao?' };
    expect(resolveItem3DModel(dummy)).toBeNull();

    // Câu hỏi về HCl phải trả về mol_hcl
    const hclQ = { id: 'test_hcl', gameId: 'drill', grade: 10, title: 'Phân tử HCl', question: 'Liên kết trong phân tử HCl là gì?' };
    expect(resolveItem3DModel(hclQ)?.id).toBe('mol_hcl');

    // 3 ví dụ sai cũ trong mục 2.4 giờ phải ẩn (null)
    for (const id of ['drl_10_5', 'mole_10_17', 'pt_01']) {
      const it = ALL_DATA.find((x) => x.id === id);
      expect(resolveItem3DModel(it), `${id} không được gán mẫu 3D sai`).toBeNull();
    }

    // Chống lộ đáp án trên màn hình học sinh trước khi nộp ở Ô lượng tử, Lab, Lai hóa
    const orbItem = ALL_DATA.find((x) => x.gameId === 'orbital' && x.grade === 10 && x.z);
    expect(resolveItem3DModel(orbItem, { studentSafe: true, studentAnswered: false })).toBeNull();
    expect(resolveItem3DModel(orbItem, { studentSafe: true, studentAnswered: true })).toBeTruthy();

    const labItem = ALL_DATA.find((x) => x.gameId === 'lab' && x.grade === 10);
    expect(resolveItem3DModel(labItem, { studentSafe: true, studentAnswered: false })).toBeNull();
    expect(resolveItem3DModel(labItem, { studentSafe: true, studentAnswered: true })).toBeTruthy();

    const hybItem = ALL_DATA.find((x) => x.gameId === 'hybridization' && x.grade === 10);
    expect(resolveItem3DModel(hybItem, { studentSafe: true, studentAnswered: false })).toBeNull();
    expect(resolveItem3DModel(hybItem, { studentSafe: true, studentAnswered: true })).toBeTruthy();
  });

  it('5. Giao diện Chem3DViewerModal: màn hình học sinh tối giản, hướng dẫn nằm ngoài canvas, có nút Trục x, y, z & Chọn mẫu', () => {
    const teacherHtml = renderToStaticMarkup(
      React.createElement(Chem3DViewerModal, {
        open: true,
        model: getChem3DModelById('ao_pz'),
        libraryMode: true,
        isStudentView: false,
      }),
    );
    expect(teacherHtml).toContain('data-testid="chem3d-toggle-axes-btn"');
    expect(teacherHtml).toContain('data-testid="chem3d-mobile-picker-btn"');
    expect(teacherHtml).toContain('data-testid="chem3d-interaction-hint"');
    expect(teacherHtml).toContain('<sub'); // AO 2p_z hiển thị chỉ số dưới z thật

    const studentHtml = renderToStaticMarkup(
      React.createElement(Chem3DViewerModal, {
        open: true,
        model: getChem3DModelById('mol_h2o'),
        libraryMode: false,
        isStudentView: true,
      }),
    );
    expect(studentHtml).toContain('data-testid="chem3d-student-desc"');
    expect(studentHtml).toContain('data-testid="chem3d-autorotate-btn"');
    expect(studentHtml).toContain('data-testid="chem3d-close-btn"');
    expect(studentHtml).not.toContain('data-testid="chem3d-toggle-library-btn"');
    expect(studentHtml).not.toContain('data-testid="chem3d-layer-toggles"');
  });
});
