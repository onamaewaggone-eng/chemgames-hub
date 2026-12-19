// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, afterEach } from 'vitest';
import { render, fireEvent, cleanup } from '@testing-library/react';
import { DATA_LEWIS } from '../data/lewisData';
import LewisGame, { isElectronCounterGreen, detectLewisMisconception } from '../components/games/LewisGame';
import { countBondStats, getBondOrder } from '../utils/helpers';

afterEach(() => {
  cleanup();
});

const EIGHT_BINARY_IONIC_SPECS = [
  { formula: 'NaCl', ionicSparks: 1, covType: 'single', covEdges: 1, sigma: 1, pi: 0, nonMetalLone: 6, totalE: 8 },
  { formula: 'NaF', ionicSparks: 1, covType: 'single', covEdges: 1, sigma: 1, pi: 0, nonMetalLone: 6, totalE: 8 },
  { formula: 'KBr', ionicSparks: 1, covType: 'single', covEdges: 1, sigma: 1, pi: 0, nonMetalLone: 6, totalE: 8 },
  { formula: 'MgO', ionicSparks: 1, covType: 'double', covEdges: 1, sigma: 1, pi: 1, nonMetalLone: 4, totalE: 8 },
  { formula: 'MgF₂', ionicSparks: 2, covType: 'single', covEdges: 2, sigma: 2, pi: 0, nonMetalLone: 6, totalE: 16 },
  { formula: 'MgCl₂', ionicSparks: 2, covType: 'single', covEdges: 2, sigma: 2, pi: 0, nonMetalLone: 6, totalE: 16 },
  { formula: 'Na₂S', ionicSparks: 2, covType: 'single', covEdges: 2, sigma: 2, pi: 0, nonMetalLone: 4, totalE: 8 },
  { formula: 'CaF₂', ionicSparks: 2, covType: 'single', covEdges: 2, sigma: 2, pi: 0, nonMetalLone: 6, totalE: 16 },
];

describe('8 hợp chất ion đơn giản — Bản chất Ion (⚡) & CTCT Octet quy ước', () => {
  it('Giữ nguyên toàn bộ 12 muối isSalt từ chất số 9 trở đi và đủ 8 chất isIonic đầu', () => {
    const salts = DATA_LEWIS.filter((m) => m.isSalt);
    expect(salts.length).toBe(12);

    const binaries = DATA_LEWIS.filter((m) => m.isIonic);
    expect(binaries.map((m) => m.formula)).toEqual(EIGHT_BINARY_IONIC_SPECS.map((s) => s.formula));
  });

  it('Data sample() & validate() đúng ở cả 2 chế độ (ion & ctct_dative) trên cả 3 tab (electron, lewis, ctct) cho đủ 8 chất', () => {
    for (const spec of EIGHT_BINARY_IONIC_SPECS) {
      const mol = DATA_LEWIS.find((m) => m.formula === spec.formula);
      expect(mol, `Thiếu ${spec.formula}`).toBeTruthy();

      // 1. Chế độ Bản chất Ion (mặc định)
      const ionSample = mol.sample('ion');
      const ionStats = countBondStats(ionSample.edges);
      expect(ionStats.ionic).toBe(spec.ionicSparks);
      expect(ionStats.sigma).toBe(0);
      expect(ionStats.pi).toBe(0);

      const ionTotalE =
        ionSample.edges.reduce((s, e) => s + getBondOrder(e.type) * 2, 0) +
        ionSample.nodes.reduce((s, n) => s + (n.loneE || 0), 0);
      expect(ionTotalE).toBe(spec.totalE);

      for (const vm of ['electron', 'lewis', 'ctct']) {
        expect(mol.validate(ionSample.nodes, ionSample.edges, vm, 'ion')).toBeTruthy();
        expect(mol.validate(ionSample.nodes, ionSample.edges, vm, 'ctct_dative')).toBeNull();
      }
      expect(isElectronCounterGreen(mol, ionSample.nodes, ionSample.edges, ionTotalE, 'ion')).toBe(true);
      expect(detectLewisMisconception(mol, ionSample.nodes, ionSample.edges, 'lewis', ionTotalE, 'ion')).toBeNull();

      // 2. Chế độ CTCT Octet quy ước
      const ctctSample = mol.sample('ctct_dative');
      const ctctStats = countBondStats(ctctSample.edges);
      expect(ctctStats.ionic).toBe(0);
      expect(ctctStats.sigma).toBe(spec.sigma);
      expect(ctctStats.pi).toBe(spec.pi);
      expect(ctctSample.edges.length).toBe(spec.covEdges);
      expect(ctctSample.edges.every((e) => e.type === spec.covType)).toBe(true);
      expect(ctctSample.nodes.every((n) => n.charge === '')).toBe(true);

      const nonMetalNodes = ctctSample.nodes.filter((n) => !['Na', 'K', 'Mg', 'Ca'].includes(n.el));
      expect(nonMetalNodes.every((n) => n.loneE === spec.nonMetalLone)).toBe(true);

      const ctctTotalE =
        ctctSample.edges.reduce((s, e) => s + getBondOrder(e.type) * 2, 0) +
        ctctSample.nodes.reduce((s, n) => s + (n.loneE || 0), 0);
      expect(ctctTotalE).toBe(spec.totalE);

      for (const vm of ['electron', 'lewis', 'ctct']) {
        expect(mol.validate(ctctSample.nodes, ctctSample.edges, vm, 'ctct_dative')).toBeTruthy();
        expect(mol.validate(ctctSample.nodes, ctctSample.edges, vm, 'ion')).toBeNull();
      }
      expect(isElectronCounterGreen(mol, ctctSample.nodes, ctctSample.edges, ctctTotalE, 'ctct_dative')).toBe(true);
      expect(detectLewisMisconception(mol, ctctSample.nodes, ctctSample.edges, 'lewis', ctctTotalE, 'ctct_dative')).toBeNull();
    }
  });

  it('UI LewisGame: hiện cặp nút chuyển chế độ cho đủ 8 chất, đồng bộ thống kê, Hiện đáp án & 3 tab (electron / lewis / ctct)', () => {
    const view = render(
      <LewisGame
        items={DATA_LEWIS}
        onScore={() => {}}
        soundEnabled={false}
        teacherMode={true}
        userAccess={{ role: 'teacher', lockedGrade: null, allowedGrades: [8, 9, 10, 11, 12] }}
      />,
    );

    const selectEl = view.container.querySelector('select');
    expect(selectEl).toBeTruthy();

    const selectByFormula = (formula) => {
      const opt = Array.from(selectEl.options).find((o) => o.textContent?.includes(`(${formula})`));
      expect(opt, `Không thấy option (${formula})`).toBeTruthy();
      fireEvent.change(selectEl, { target: { value: opt.value } });
    };

    // Kiểm tra cả 8 chất đều có cặp nút chuyển chế độ và mặc định ở Bản chất Ion (⚡)
    for (const spec of EIGHT_BINARY_IONIC_SPECS) {
      selectByFormula(spec.formula);
      expect(view.getByTestId('lewis-saltmode-tabs')).toBeTruthy();
      expect(view.getByTestId('lewis-ionic-mode-note').textContent).toContain('Bản chất Ion');
    }

    // Kiểm tra chi tiết cả 8 chất: bấm Hiện đáp án ở Bản chất Ion rồi bấm thẳng sang CTCT Octet quy ước
    // → tự động chuyển đổi tức thì (không đứt rời, không hiện badge thiếu 1/2, đủ cặp e dùng chung & nét gạch nối ở cả 3 tab)
    for (const spec of EIGHT_BINARY_IONIC_SPECS) {
      selectByFormula(spec.formula);

      // Chế độ Bản chất Ion -> Hiện đáp án
      fireEvent.click(view.getByText('Hiện đáp án'));
      expect(view.getByTestId('lewis-canvas-stats').textContent).toContain(`⚡ ion: ${spec.ionicSparks}`);
      expect(view.getByTestId('lewis-e-counter').textContent).toContain(`e: ${spec.totalE}/${spec.totalE}`);
      expect(view.getAllByTestId('ionic-spark-edge').length).toBe(spec.ionicSparks);

      // Chuyển thẳng sang CTCT Octet quy ước (KHÔNG cần bấm Hiện đáp án lại)
      fireEvent.click(view.getByTestId('lewis-saltmode-ctct_dative'));
      expect(view.getByTestId('lewis-ionic-mode-note').textContent).toContain('CTCT Octet quy ước');
      expect(view.queryAllByTestId('ionic-spark-edge').length).toBe(0);
      expect(view.getByTestId('lewis-canvas-stats').textContent).toContain(`σ: ${spec.sigma}`);
      expect(view.getByTestId('lewis-canvas-stats').textContent).toContain(`π: ${spec.pi}`);
      expect(view.getByTestId('lewis-e-counter').textContent).toContain(`e: ${spec.totalE}/${spec.totalE}`);

      // Không hiện badge thiếu e (1, 2) trên bất kỳ nguyên tử nào — tất cả phải là ✓
      const quotaTexts = view.getAllByTestId('lewis-quota-pill').map((el) => el.textContent?.trim());
      expect(quotaTexts.every((t) => t === '✓')).toBe(true);

      const expectedNonMetalCount = spec.formula === 'MgF₂' || spec.formula === 'MgCl₂' || spec.formula === 'CaF₂' ? 2 : 1;
      const expectedLoneDots = spec.nonMetalLone * expectedNonMetalCount;
      const expectedSharedPairs = spec.covType === 'double' ? 2 : spec.covEdges;

      // Tab 2 (Lewis): có gạch nối đơn/đôi + đủ chấm e tự do quanh phi kim
      expect(view.container.querySelectorAll(`[data-bond-type="${spec.covType}"]`).length).toBe(spec.covEdges);
      expect(view.getAllByTestId('lewis-lone-dot').length).toBe(expectedLoneDots);

      // Tab 1 (Công thức electron): vẽ đúng số cặp e dùng chung giữa kim loại – phi kim + đủ chấm e tự do
      fireEvent.click(view.getByText('1. Công thức electron'));
      expect(view.getAllByTestId('lewis-shared-pair').length).toBe(expectedSharedPairs);
      expect(view.getAllByTestId('lewis-lone-dot').length).toBe(expectedLoneDots);
      expect(view.getByTestId('lewis-e-counter').textContent).toContain(`e: ${spec.totalE}/${spec.totalE}`);

      // Tab 3 (CTCT): ẩn toàn bộ chấm e tự do, giữ gạch nối đơn/đôi và đúng σ, π
      fireEvent.click(view.getByText('3. Công thức cấu tạo (CTCT)'));
      expect(view.queryAllByTestId('lewis-lone-dot').length).toBe(0);
      expect(view.container.querySelectorAll(`[data-bond-type="${spec.covType}"]`).length).toBe(spec.covEdges);
      expect(view.getByTestId('lewis-canvas-stats').textContent).toContain(`σ: ${spec.sigma}`);
      expect(view.getByTestId('lewis-canvas-stats').textContent).toContain(`π: ${spec.pi}`);

      // Chuyển ngược về Bản chất Ion ngay tại Tab 3 → tự động khôi phục tia điện ion ⚡ (không vẽ gạch CHT)
      fireEvent.click(view.getByTestId('lewis-saltmode-ion'));
      expect(view.getAllByTestId('ionic-spark-edge').length).toBe(spec.ionicSparks);
      expect(view.queryAllByTestId('lewis-lone-dot').length).toBe(0);
      expect(view.getByTestId('lewis-canvas-stats').textContent).toContain(`⚡ ion: ${spec.ionicSparks}`);

      // Trả lại Tab 2 (Lewis) cho vòng lặp sau
      fireEvent.click(view.getByText('2. Công thức Lewis'));
    }
  });
});
