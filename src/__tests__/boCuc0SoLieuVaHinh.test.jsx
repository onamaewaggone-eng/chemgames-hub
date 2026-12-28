// @vitest-environment jsdom
import React from 'react';
import { describe, expect, it, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { HinhIonSvg, HinhBanKinhIonSvg, HinhMucSvg } from '../components/shared/Grade10TheoryDiagrams';
import LewisBondTheoryPanel from '../components/games/LewisBondTheoryPanel';
import RedoxLesson15Panel from '../components/games/RedoxLesson15Panel';
import ChemText from '../components/shared/ChemText';
import { computeEnthalpyCurveProfile } from '../utils/chem3dRenderer';
import { resolveItem3DModel } from '../utils/chem3dMapper';
import { CHEM_3D_BY_ID } from '../data/chem3dCatalog';
import { ALL_DATA } from '../data/index';
import { DATA_LEWIS } from '../data/lewisData';
import { BOILING_SERIES, VDW_AND_SOLUBILITY_VISUAL_DATA } from '../data/bondComparisonData';
import { INTERMOLECULAR_THEORY_TABLES } from '../data/intermolecularData';
import { DATA_HALOGEN_PRACTICE } from '../data/halogenPracticeData';

afterEach(() => cleanup());

describe('Phần 0: Thống nhất số liệu & sửa lỗi hình minh họa', () => {
  it('0.1 Thống nhất nhiệt độ nóng chảy MgO = 2852 °C và nhiệt độ sôi I₂ = 184 °C', () => {
    const mgoDrill = ALL_DATA.find((q) => q.id === 'drl_10_82');
    expect(mgoDrill?.q).toContain('2852 °C');
    expect(mgoDrill?.q).not.toContain('2850');

    const i2Series = BOILING_SERIES.halogens.items.find((x) => x.formula === 'I₂');
    expect(i2Series?.bp).toBe(184);

    const i2Vdw = VDW_AND_SOLUBILITY_VISUAL_DATA.halogens.find((x) => x.formula === 'I₂');
    expect(i2Vdw?.bp).toBe('+184 °C');

    const i2Inter = INTERMOLECULAR_THEORY_TABLES.halogens.find((x) => x.formula === 'I₂');
    expect(i2Inter?.bp).toBe('184 °C');

    const hal18 = DATA_HALOGEN_PRACTICE.find((q) => q.id === 'hal_ch7_18');
    expect(hal18?.question).toContain('+184 °C');
  });

  it('0.2 Hình NaCl trước liên kết: Cl có 7e lớp ngoài + 1 chỗ trống nét đứt bên trái; sau liên kết đủ 8e; bảng Na cập nhật', () => {
    const { container: cBefore } = render(<HinhIonSvg isAfter={false} />);
    expect(cBefore.querySelectorAll('[data-cl-outer-e]').length).toBe(7);
    const vacancy = cBefore.querySelector('[data-cl-vacancy="true"]');
    expect(vacancy).toBeTruthy();
    expect(vacancy.getAttribute('stroke-dasharray')).toBeTruthy();
    // Vị trí trống nằm bên trái nguyên tử Cl (cx = 252 - 52 = 200)
    expect(Number(vacancy.getAttribute('cx'))).toBeCloseTo(200, 1);

    const { container: cAfter } = render(<HinhIonSvg isAfter />);
    expect(cAfter.querySelectorAll('[data-cl-outer-e]').length).toBe(8);
    expect(cAfter.querySelector('[data-cl-received-e="true"]')).toBeTruthy();

    render(<LewisBondTheoryPanel />);
    expect(screen.getByText(/lớp ngoài cùng có 8e, giống Ne/i)).toBeTruthy();
  });

  it('0.3 Giản đồ enthalpy: phản ứng tỏa/thu đổi đúng theo dấu ΔrH và đỉnh xúc tác thấp hơn nhưng luôn cao hơn cả CĐ và SP', () => {
    for (const s of [0, 20, 50]) {
      const p = computeEnthalpyCurveProfile({ sliderVal: s, topY: 50, baseY: 290 });
      expect(p.isExo).toBe(true);
      expect(p.energyProd).toBeLessThan(p.energyReact);
      expect(p.energyPeakNoCat).toBeGreaterThan(p.energyPeakCat);
      expect(p.energyPeakCat).toBeGreaterThan(Math.max(p.energyReact, p.energyProd));
    }
    for (const s of [80, 100]) {
      const p = computeEnthalpyCurveProfile({ sliderVal: s, topY: 50, baseY: 290 });
      expect(p.isExo).toBe(false);
      expect(p.energyProd).toBeGreaterThan(p.energyReact);
      expect(p.energyPeakNoCat).toBeGreaterThan(p.energyPeakCat);
      expect(p.energyPeakCat).toBeGreaterThan(Math.max(p.energyReact, p.energyProd));
    }
  });

  it('0.4 ChemText hiển thị chỉ số dưới cho C_A và C_B kể cả khi kèm số mũ', () => {
    const { container } = render(<ChemText text="v = k · C_Aᵃ · C_Bᵇ" />);
    const subs = Array.from(container.querySelectorAll('sub')).map((el) => el.textContent);
    expect(subs).toContain('A');
    expect(subs).toContain('B');
    expect(container.textContent).not.toContain('C_A');
    expect(container.textContent).not.toContain('C_B');
  });

  it('0.5 & 0.8 Bài 15: trục Fe chia đều tuyến tính (Fe₃O₄ đúng ở +8/3), nhãn Tính khử / Tính oxi hóa, dấu trừ Unicode, TOC 1 dòng vuốt ngang', () => {
    const { container } = render(<RedoxLesson15Panel />);
    expect(container.textContent).toContain('Tính khử');
    expect(container.textContent).toContain('Tính oxi hóa');
    expect(container.textContent).toContain('S (−2)');
    expect(container.textContent).not.toContain('S (-2)');
    expect(container.textContent).toContain('+8/3 (trung bình)');

    // Kiểm tra trục Fe tuyến tính tuyệt đối: x(FeO) - x(Fe) = 2*(x(Fe2O3) - x(FeO)), và Fe3O4 ở 8/3
    const pt = (key) => Number(container.querySelector(`[data-ox-point="${key}"]`)?.getAttribute('data-ox-x'));
    const x0 = pt('Fe:Fe');
    const x2 = pt('Fe:FeO');
    const x83 = pt('Fe:Fe₃O₄');
    const x3 = pt('Fe:Fe₂O₃');
    expect(x2 - x0).toBeCloseTo(2 * (x3 - x2), 0);
    expect((x83 - x0) / (x3 - x0)).toBeCloseTo(8 / 9, 2);

    const toc = screen.getByTestId('lesson15-toc-bar');
    expect(toc.className).toContain('overflow-x-auto');
  });

  it('0.5 Hình bán kính ion có đơn vị pm; giản đồ mức năng lượng đặt nhãn 4s thấp hơn 3d gần 4s/3d', () => {
    const { container: cIon } = render(<HinhBanKinhIonSvg />);
    expect(cIon.textContent).toContain('pm');

    const { container: cMuc } = render(<HinhMucSvg />);
    const txt4s = Array.from(cMuc.querySelectorAll('text')).find((el) => el.textContent.includes('4s thấp hơn 3d'));
    expect(txt4s).toBeTruthy();
    expect(Number(txt4s.getAttribute('y'))).toBeLessThan(90);
  });

  it('0.6 & 0.7 Lewis NaCl luôn ánh xạ sang mol_nacl_lattice; câu lý thuyết Ch.5/Ch.6 Drill mở lại nút 3D hợp lệ', () => {
    const naclItem = DATA_LEWIS.find((m) => m.formula === 'NaCl');
    expect(naclItem?.formula).toBe('NaCl');
    const mTeacher = resolveItem3DModel(naclItem, { studentSafe: false });
    const mStudent = resolveItem3DModel(naclItem, { studentSafe: true, studentAnswered: false });
    expect(mTeacher?.id).toBe('mol_nacl_lattice');
    expect(mStudent?.id).toBe('mol_nacl_lattice');

    const drl11 = ALL_DATA.find((q) => q.id === 'drl_10_11');
    const drl20 = ALL_DATA.find((q) => q.id === 'drl_10_20');
    expect(resolveItem3DModel(drl11)?.id).toBe('sim_enthalpy_exo');
    expect(resolveItem3DModel(drl20)?.id).toBe('sim_kinetics_collision');

    // Kiểm tra thêm org_acetic_acid trong 0.6a tồn tại
    expect(CHEM_3D_BY_ID.org_acetic_acid).toBeTruthy();
  });
});
