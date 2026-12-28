import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, it, expect } from 'vitest';
import { DATA_LEWIS, LEWIS_FILTER_TABS } from '../data/lewisData';
import { TUG_MOLECULES, TUG_TWO_LAYER_RULE, resolveTugOfWarProfile } from '../data/lewisPolarityData';
import { ELEMENT_META } from '../data/constants';
import { findLessonById } from '../data/curriculumKNTT';
import { getBondOrder } from '../utils/helpers';
import LewisGame, { ATOM_LIMITS, getAtomQuota, validateBondQuota, fitSampleToCanvas } from '../components/games/LewisGame';
import LewisNotebookCard from '../components/games/LewisNotebookCard';
import LewisPolarityPanel from '../components/games/LewisPolarityPanel';

describe('DATA_LEWIS & LewisGame core logic', () => {
  it('có đủ 60 chất không trùng lặp id hoặc formula, phân đúng 4 nhóm lọc và đủ cấu hình e cho 15 nguyên tố', () => {
    expect(LEWIS_FILTER_TABS.map((t) => t.id)).toEqual(['all', 'single', 'multiple', 'dative', 'ionic']);
    expect(DATA_LEWIS.length).toBe(60);

    const requiredElements = ['H', 'Na', 'K', 'Mg', 'Ca', 'Al', 'C', 'N', 'O', 'P', 'S', 'F', 'Cl', 'Br', 'I'];
    for (const el of requiredElements) {
      expect(ELEMENT_META[el], `Missing ELEMENT_META for ${el}`).toBeTruthy();
      expect(ELEMENT_META[el].config, `Missing electron config for ${el}`).toBeTruthy();
      expect(ATOM_LIMITS[el], `Missing ATOM_LIMITS for ${el}`).toBeTruthy();
    }

    const ids = new Set(DATA_LEWIS.map((m) => m.id));
    const formulas = new Set(DATA_LEWIS.map((m) => m.formula));
    expect(ids.size).toBe(DATA_LEWIS.length);
    expect(formulas.size).toBe(DATA_LEWIS.length);

    const groupCounts = { single: 0, multiple: 0, dative: 0, ionic: 0 };
    for (const item of DATA_LEWIS) {
      expect(item.grade).toBe(10);
      expect(findLessonById(item.lesson)).toBeTruthy();
      expect(groupCounts[item.bondGroup]).not.toBeUndefined();
      groupCounts[item.bondGroup] += 1;
      for (const el of Object.keys(item.atoms)) {
        expect(ELEMENT_META[el]).toBeTruthy();
        expect(ATOM_LIMITS[el]).toBeTruthy();
      }
    }
    expect(groupCounts).toEqual({
      single: 19,
      multiple: 8,
      dative: 13,
      ionic: 20,
    });
  });

  it('toàn bộ 60 đáp án mẫu đều khớp số nguyên tử, tổng e hóa trị và pass validate ở cả 3 chế độ (electron, lewis, ctct)', () => {
    for (const item of DATA_LEWIS) {
      const sample = item.isSalt ? item.sample('ion') : item.sample();
      const counts = {};
      sample.nodes.forEach((n) => {
        counts[n.el] = (counts[n.el] || 0) + 1;
      });
      expect(counts, `Atom mismatch on ${item.formula}`).toEqual(item.atoms);

      const totalE =
        sample.edges.reduce((s, e) => s + getBondOrder(e.type) * 2, 0) +
        sample.nodes.reduce((s, n) => s + (n.loneE || 0), 0);
      expect(totalE, `Electron mismatch on ${item.formula}`).toBe(item.totalValence);

      expect(item.validate(sample.nodes, sample.edges, 'electron'), `electron validate failed on ${item.formula}`).toBeTruthy();
      expect(item.validate(sample.nodes, sample.edges, 'lewis'), `lewis validate failed on ${item.formula}`).toBeTruthy();

      // Kiểm tra chế độ CTCT (xóa toàn bộ loneE thủ công, chỉ giữ khung liên kết & điện tích ion)
      const strippedNodes = sample.nodes.map((n) => ({ ...n, loneE: 0 }));
      const ctctNodes = strippedNodes.map((n) => ({
        ...n,
        loneE: getAtomQuota(n, sample.edges).freeValenceE,
      }));
      expect(item.validate(ctctNodes, sample.edges, 'ctct'), `ctct validate failed on ${item.formula}`).toBeTruthy();
    }
  });

  it('bài CO chấp nhận cả 2 kiểu viết: (1) 1 nối đôi + 1 mũi tên O→C chuẩn SGK và (2) nối ba :C≡O:, nhưng từ chối C→O', () => {
    const co = DATA_LEWIS.find((m) => m.formula === 'CO');
    expect(co).toBeTruthy();

    // Kiểu 1: SGK (double_dative từ O sang C)
    const sgkSample = co.sample();
    expect(sgkSample.edges[0].type).toBe('double_dative');
    expect(co.validate(sgkSample.nodes, sgkSample.edges, 'lewis')).toContain('SGK');

    // Kiểu 2: Lewis quốc tế (:C≡O:)
    const intlNodes = [
      { id: 'c1', el: 'C', x: 200, y: 200, loneE: 2, charge: '-1' },
      { id: 'o1', el: 'O', x: 350, y: 200, loneE: 2, charge: '+1' },
    ];
    const intlEdges = [{ id: 'e1', from: 'c1', to: 'o1', type: 'triple' }];
    expect(co.validate(intlNodes, intlEdges, 'lewis')).toContain('Lewis quốc tế');
    expect(co.validate(intlNodes.map((n) => ({ ...n, loneE: 0 })), intlEdges, 'ctct')).toContain('Lewis quốc tế');

    // Sai chiều C→O phải bị từ chối
    const wrongEdges = [{ id: 'e1', from: 'c1', to: 'o1', type: 'double_dative' }];
    expect(co.validate(sgkSample.nodes, wrongEdges, 'lewis')).toBeNull();
  });

  it('bài H₃O⁺ tính đúng 1 cặp e tự do trên O và 0e trên H nhận mũi tên cho–nhận', () => {
    const h3o = DATA_LEWIS.find((m) => m.formula === 'H₃O⁺');
    expect(h3o).toBeTruthy();
    const s = h3o.sample();
    const oNode = s.nodes.find((n) => n.el === 'O');
    const hDatNode = s.nodes.find((n) => s.edges.some((e) => e.type === 'dative' && e.to === n.id));
    expect(getAtomQuota(oNode, s.edges).freeValenceE).toBe(2);
    expect(getAtomQuota(hDatNode, s.edges).freeValenceE).toBe(0);
  });

  it('validateBondQuota chặn nối gạch CHT giữa kim loại (Ca, Na, Al) với O khi ở chế độ Ion nhưng cho phép tia điện ⚡', () => {
    const ca = { id: 'ca1', el: 'Ca', charge: '+2', loneE: 0 };
    const oMinus = { id: 'o1', el: 'O', charge: '-1', loneE: 6 };
    expect(validateBondQuota(ca, oMinus, 'single', [], false).ok).toBe(false);
    expect(validateBondQuota(ca, oMinus, 'ionic', [], false).ok).toBe(true);
  });

  it('mọi chất thuộc nhóm LK ion & Muối đều có cấu hình notebookMeta và nằm chính giữa khung vẽ qua fitSampleToCanvas', () => {
    const ionics = DATA_LEWIS.filter((m) => m.bondGroup === 'ionic');
    expect(ionics.length).toBe(20);
    const canvasRect = { width: 820, height: 435 };
    for (const item of ionics) {
      expect(item.notebookMeta).toBeTruthy();
      expect(item.notebookMeta.cationEl).toBeTruthy();
      expect(item.notebookMeta.anionCharge).toBeTruthy();

      const sample = item.isSalt ? item.sample('ion') : item.sample();
      const fitted = fitSampleToCanvas(sample.nodes, canvasRect);
      const xs = fitted.map((n) => n.x);
      const ys = fitted.map((n) => n.y);
      const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
      const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
      expect(Math.abs(cx - canvasRect.width / 2), `Off-center X on ${item.formula}`).toBeLessThanOrEqual(2);
      expect(Math.abs(cy - (54 + (canvasRect.height - 104) / 2)), `Off-center Y on ${item.formula}`).toBeLessThanOrEqual(2);
      expect(Math.min(...ys), `Too close to top on ${item.formula}`).toBeGreaterThanOrEqual(52);
      expect(Math.max(...ys), `Too close to bottom on ${item.formula}`).toBeLessThanOrEqual(canvasRect.height - 48);
    }
  });

  it('toàn bộ 12 muối, kiềm & peroxide có gốc/cầu anion có số tia điện ion (⚡) bằng đúng tổng điện tích dương của cation và nối kín mọi ion âm', () => {
    const salts = DATA_LEWIS.filter((m) => m.isSalt);
    expect(salts.length).toBe(12);

    const expectedSparkByFormula = {
      'NaNO₃': 1,
      'Mg(NO₃)₂': 2,
      'Na₂SO₄': 2,
      'MgSO₄': 2,
      'Al₂(SO₄)₃': 6,
      'Na₃PO₄': 3,
      'Na₂CO₃': 2,
      'CaCO₃': 2,
      NaClO: 1,
      'Na₂O₂': 2,
      NaOH: 1,
      'NH₄Cl': 1,
    };

    for (const salt of salts) {
      const ionSample = salt.sample('ion');
      const ionicEdges = ionSample.edges.filter((e) => e.type === 'ionic');

      // Tổng điện tích dương của toàn bộ cation trên bảng vẽ (kim loại hoặc [NH₄]⁺)
      const cations = salt.isPolyatomicCationSalt
        ? ionSample.nodes.filter((n) => n.el === 'N')
        : ionSample.nodes.filter((n) => ATOM_LIMITS[n.el]?.ionicMetal);
      const totalPositiveCharge = cations.reduce((sum, c) => sum + parseInt(c.charge, 10), 0);
      expect(totalPositiveCharge, `Unexpected cation charge sum on ${salt.formula}`).toBe(
        expectedSparkByFormula[salt.formula],
      );

      // 1) Số tia điện ⚡ phải bằng đúng tổng điện tích dương của các cation
      expect(ionicEdges.length, `Spark count mismatch on ${salt.formula}`).toBe(totalPositiveCharge);

      // 2) Từng cation hóa trị +n phải nối đủ n tia ⚡
      for (const cat of cations) {
        const deg = ionicEdges.filter((e) => e.from === cat.id || e.to === cat.id).length;
        expect(deg, `Cation ${cat.id} in ${salt.formula} missing sparks`).toBe(parseInt(cat.charge, 10));
      }

      // 3) Mọi đầu mang điện tích -1 (O⁻ hoặc Cl⁻) đều phải có đúng 1 tia ⚡ nối vào
      const anionicEnds = ionSample.nodes.filter((n) => (n.el === 'O' || n.el === 'Cl') && n.charge === '-1');
      expect(anionicEnds.length, `Anion -1 count mismatch on ${salt.formula}`).toBe(totalPositiveCharge);
      for (const ax of anionicEnds) {
        const deg = ionicEdges.filter((e) => e.from === ax.id || e.to === ax.id).length;
        expect(deg, `Unconnected -1 end (${ax.id}) in ${salt.formula}`).toBe(1);
      }

      // 4) Bớt đi 1 tia ⚡ bất kỳ thì validate phải từ chối
      const missingOneSpark = ionSample.edges.filter((e) => e.id !== ionicEdges[0].id);
      expect(salt.validate(ionSample.nodes, missingOneSpark, 'lewis'), `${salt.formula} should reject missing spark`).toBeNull();

      // 5) Nếu hỗ trợ CTCT Octet quy ước thì test 3 tab; ngược lại NaOH chặn hẳn CHT Na–O
      if (!salt.disallowCovalentMetalBridge) {
        const bridgeSample = salt.sample('ctct_dative');
        expect(bridgeSample.edges.filter((e) => e.type === 'ionic').length).toBe(0);
        expect(salt.validate(bridgeSample.nodes, bridgeSample.edges, 'lewis'), `ctct_dative lewis failed on ${salt.formula}`).toBeTruthy();
        expect(salt.validate(bridgeSample.nodes, bridgeSample.edges, 'electron'), `ctct_dative electron failed on ${salt.formula}`).toBeTruthy();
        expect(salt.validate(bridgeSample.nodes, bridgeSample.edges, 'ctct'), `ctct_dative ctct failed on ${salt.formula}`).toBeTruthy();
      } else if (salt.formula === 'NaOH') {
        const na = ionSample.nodes.find((n) => n.el === 'Na');
        const o = ionSample.nodes.find((n) => n.el === 'O');
        expect(validateBondQuota(na, o, 'single', [], false, ionSample.nodes).ok).toBe(false);
      }
    }
  });

  it('8 hợp chất ion 2 nguyên tố nối đối xứng đủ tia ⚡ (1 tia cho 1:1, 2 tia cho Na₂S, MgF₂, MgCl₂, CaF₂) và từ chối nếu thiếu tia', () => {
    const binaries = DATA_LEWIS.filter((m) => m.isIonic);
    expect(binaries.length).toBe(8);
    const expectedSparks = {
      NaCl: 1,
      NaF: 1,
      KBr: 1,
      MgO: 1,
      'MgF₂': 2,
      'MgCl₂': 2,
      'Na₂S': 2,
      'CaF₂': 2,
    };
    for (const item of binaries) {
      const s = item.sample();
      const iEdges = s.edges.filter((e) => e.type === 'ionic');
      expect(iEdges.length, `Binary spark mismatch on ${item.formula}`).toBe(expectedSparks[item.formula]);
      for (const n of s.nodes) {
        expect(iEdges.some((e) => e.from === n.id || e.to === n.id)).toBe(true);
      }
      expect(item.validate(s.nodes, [], 'lewis'), `${item.formula} must require ionic spark`).toBeNull();
    }
  });

  it('HNO₃ ghi rõ cộng hóa trị của N = 4 khác số oxi hóa +5; NaOH / NH₄Cl / CaF₂ render thẻ ghi vở chuẩn; Lực kéo co nội phân tử thỏa 5 quy chuẩn (a)–(e)', () => {
    const hno3 = DATA_LEWIS.find((m) => m.formula === 'HNO₃');
    expect(hno3.coreExplanation).toContain('4');
    expect(hno3.coreExplanation).toContain('+5');

    // Render LewisNotebookCard (trạng thái đã mở) cho NaOH, NH₄Cl, CaF₂
    for (const f of ['NaOH', 'NH₄Cl', 'CaF₂']) {
      const m = DATA_LEWIS.find((x) => x.formula === f);
      const cardHtml = renderToStaticMarkup(React.createElement(LewisNotebookCard, { mol: m, autoExpand: true }));
      expect(cardHtml).toContain('data-testid="notebook-summary-svg"');
      expect(cardHtml).toContain(f);
    }

    // Toggle "Lực kéo co nội phân tử" hiển thị ngay trên thanh công cụ với chất cộng hóa trị (ẩn ở chất ion theo mục 1.2)
    const covalentItems = DATA_LEWIS.filter((x) => !x.isIonic && !x.isSalt);
    const gameHtml = renderToStaticMarkup(
      React.createElement(LewisGame, {
        items: covalentItems,
        onScore: () => {},
        soundEnabled: false,
        teacherMode: false,
        globalStreak: 0,
        onResetFilter: () => {},
        gradeFilter: '10',
      }),
    );
    expect(gameHtml).toContain('data-testid="lewis-tug-toggle-btn"');
    expect(gameHtml).toContain('Lực kéo co nội phân tử');

    // Kiểm tra 0 HEX/CSS/LaTeX & 0 cụm "KHÔNG cực" trong lewisPolarityData + kiểm tra checklist không VSEPR
    const polarityDump = JSON.stringify(TUG_MOLECULES) + JSON.stringify(TUG_TWO_LAYER_RULE);
    expect(polarityDump).not.toMatch(/#[0-9A-Fa-f]{6}|\$|\\frac|\\text/);
    expect(polarityDump).not.toContain('KHÔNG cực');
    expect(polarityDump).not.toMatch(/\bsp²?\b|\bsp³\b|AX₂/);
    expect(TUG_MOLECULES['OF₂'].terminals.every((t) => t.pullDir === 'outward')).toBe(true);
    expect(TUG_MOLECULES['SO₂'].terminals.map((t) => t.bondType)).toEqual(['double', 'dative']);
    expect(TUG_MOLECULES['CH₄'].specialNote).toContain('0,35');

    // Render SVG Kéo co cho OF₂, SO₂, CO₂ và hợp chất ion NaOH
    const of2Html = renderToStaticMarkup(
      React.createElement(LewisPolarityPanel, { activeFormula: 'OF₂', onSelectTrapFormula: () => {}, onSelectComparePair: () => {}, onResetToActiveMol: () => {} }),
    );
    expect(of2Html).toContain('3,98');

    const co2Html = renderToStaticMarkup(
      React.createElement(LewisPolarityPanel, { activeFormula: 'CO₂', onSelectTrapFormula: () => {}, onSelectComparePair: () => {}, onResetToActiveMol: () => {} }),
    );
    expect(co2Html).toContain('KHÔNG phân cực');
    expect(co2Html).not.toContain('KHÔNG cực');

    const ionicProf = resolveTugOfWarProfile('NaOH', DATA_LEWIS.find((m) => m.formula === 'NaOH'));
    expect(ionicProf.isIonicCompound).toBe(true);
  });
});
