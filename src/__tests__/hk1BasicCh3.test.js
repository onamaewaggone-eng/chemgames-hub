// @vitest-environment jsdom
import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, it, expect, afterEach } from 'vitest';
import { render, fireEvent, cleanup } from '@testing-library/react';

import {
  OVERLAP_BASIC_BUCKETS,
  OVERLAP_BASIC_MOLECULES,
  OVERLAP_BASIC_TRAPS,
  OVERLAP_MODIFY_CHALLENGES,
  SIGMA_PI_COUNTER_MOLECULES,
  BOND_ENERGY_MOLECULES,
  HALOGEN_EB_SERIES,
  HALOGEN_EB_QUESTIONS,
  BOND_CLASSIFY_10_ITEMS,
  POLARITY_RANK_DRILLS,
  CONTACT_AREA_QUICK_DUELS,
  REAL_LIFE_MATCH_PAIRS,
} from '../data/hk1BasicCh3Data';
import { TUG_COMPARISON_GROUPS } from '../data/lewisPolarityData';
import { DATA_LEWIS } from '../data/lewisData';
import { ALL_DATA, DATA_INTERMOLECULAR } from '../data';
import HybridizationGame from '../components/games/HybridizationGame';
import IntermolecularGame, { IntermolecularTheoryPanel } from '../components/games/IntermolecularGame';
import OrbitalOverlapBasicPanel from '../components/games/OrbitalOverlapBasicPanel';
import SigmaPiCounterPanel from '../components/games/SigmaPiCounterPanel';
import BondEnergyPanel from '../components/games/BondEnergyPanel';
import BondCrystalPracticePanel from '../components/games/BondCrystalPracticePanel';
import IntermolecularArenaPanel from '../components/games/IntermolecularArenaPanel';
import HBondFilterGridPanel from '../components/games/HBondFilterGridPanel';
import LewisPolarityPanel from '../components/games/LewisPolarityPanel';
import LewisGame from '../components/games/LewisGame';
import HydrogenBondPanel from '../components/games/HydrogenBondPanel';
import { HBOND_PAIR_COMPARE_CHIPS } from '../data/hydrogenBondData';
import {
  MINI_STRUCTURE_PRESETS,
  clonePresetGraph,
  computeSigmaPiFromGraph,
  computeBondEnergyRowsFromGraph,
} from '../components/games/MiniStructureBuilder';
import { parseFormulaToGraph } from '../utils/formulaToGraph';
import { DATA_BALANCE } from '../data/balancingData';
import RedoxPracticePanel, { renderHalfReactionExpr } from '../components/games/RedoxPracticePanel';

const LATEX_RE = /\$(?!\{)[^$\n]+\$|\\frac|\\rightarrow|\\text\{/;
const HEX_COLOR_RE = /#[0-9A-Fa-f]{3,6}\b/;
const FORBIDDEN_ADV_RE = /sp²|sp³|\bsp\b|VSEPR|\+I\b|−I\b|-I\b|−C\b|-C\b/;

afterEach(() => {
  cleanup();
});

function readSrc(relPath) {
  return fs.readFileSync(path.resolve(process.cwd(), relPath), 'utf8');
}

describe('Chủ đề 3 Cơ bản HK1 — Toàn vẹn dữ liệu & Ranh giới Cơ bản/Chuyên đề', () => {
  it('hk1BasicCh3Data.js thuần Hóa học: 0 HEX, 0 CSS, 0 LaTeX và 0 lai hóa/VSEPR/+I/−I/−C', () => {
    const raw = readSrc('src/data/hk1BasicCh3Data.js');
    expect(raw).not.toMatch(HEX_COLOR_RE);
    expect(raw).not.toMatch(LATEX_RE);
    expect(raw).not.toMatch(FORBIDDEN_ADV_RE);
    expect(raw).not.toMatch(/className\s*=|bg-slate-|text-\[/);

    for (const [Comp, label] of [
      [OrbitalOverlapBasicPanel, 'OrbitalOverlapBasicPanel'],
      [SigmaPiCounterPanel, 'SigmaPiCounterPanel'],
      [BondEnergyPanel, 'BondEnergyPanel'],
    ]) {
      const renderedHtml = renderToStaticMarkup(
        React.createElement(Comp, { soundEnabled: false, teacherMode: true, onAwardPoints: () => {} }),
      );
      const visibleText = renderedHtml.replace(/<[^>]+>/g, ' ');
      expect(renderedHtml, `${label} không được chứa LaTeX`).not.toMatch(LATEX_RE);
      expect(visibleText, `${label} không được chứa sp/sp²/sp³/VSEPR/+I/−I/−C`).not.toMatch(FORBIDDEN_ADV_RE);
    }
  });

  it('Mục 8A (Ghép 4 kiểu xen phủ): đủ 4 nhóm, 11 phân tử (H₂O/H₂S/NH₃ thuần s–p) và 3 câu bắt bẫy', () => {
    expect(OVERLAP_BASIC_BUCKETS).toHaveLength(4);
    expect(OVERLAP_BASIC_MOLECULES).toHaveLength(11);
    expect(new Set(OVERLAP_BASIC_MOLECULES.map((m) => m.formula)).size).toBe(11);

    const bucketMap = Object.fromEntries(OVERLAP_BASIC_MOLECULES.map((m) => [m.formula, m.bucketId]));
    expect(bucketMap['H₂']).toBe('ss_sigma');
    expect(bucketMap['HCl']).toBe('sp_sigma');
    expect(bucketMap['H₂S']).toBe('sp_sigma');
    expect(bucketMap['H₂O']).toBe('sp_sigma');
    expect(bucketMap['NH₃']).toBe('sp_sigma');
    expect(bucketMap['F₂']).toBe('pp_sigma');
    expect(bucketMap['Cl₂']).toBe('pp_sigma');
    expect(bucketMap['Br₂']).toBe('pp_sigma');
    expect(bucketMap['O₂']).toBe('pp_pi');
    expect(bucketMap['N₂']).toBe('pp_pi');
    expect(bucketMap['C₂H₄']).toBe('pp_pi');

    expect(OVERLAP_BASIC_TRAPS).toHaveLength(3);
    expect(OVERLAP_BASIC_TRAPS[0].options[OVERLAP_BASIC_TRAPS[0].ans]).toBe('NH₃');
    expect(OVERLAP_BASIC_TRAPS[1].isTrue).toBe(false);
    expect(OVERLAP_BASIC_TRAPS[2].isTrue).toBe(false);
  });

  it('Mục 8B (Click đếm σ, π & cặp e): khớp tuyệt đối 8 chất sát đề HK1', () => {
    expect(SIGMA_PI_COUNTER_MOLECULES).toHaveLength(8);
    for (const mol of SIGMA_PI_COUNTER_MOLECULES) {
      let sigma = 0;
      let pi = 0;
      for (const b of mol.bonds) {
        sigma += 1;
        if (b.order === 2) pi += 1;
        if (b.order === 3) pi += 2;
      }
      expect(sigma, `${mol.formula} sai số σ`).toBe(mol.target.sigma);
      expect(pi, `${mol.formula} sai số π`).toBe(mol.target.pi);
      expect(sigma + pi, `${mol.formula} sai số cặp e chung`).toBe(mol.target.sharedPairs);
      expect(mol.lonePairs.length, `${mol.formula} sai số cặp e riêng`).toBe(mol.target.lonePairs);
    }

    const hno3 = SIGMA_PI_COUNTER_MOLECULES.find((m) => m.id === 'sp_hno3');
    expect(hno3.target.nAroundSigma).toBe(3);
    expect(hno3.target.nAroundPi).toBe(1);
    expect(hno3.target.covalencySummary).toContain('Cộng hóa trị của N = 4');
  });

  it('Mục 8C (Tính tổng E_b & Ngoại lệ Halogen): tổng đúng 5181, 5501, 3263, 3172, 4648 kJ/mol', () => {
    expect(BOND_ENERGY_MOLECULES.map((m) => m.totalTarget)).toEqual([5181, 5501, 3263, 3172, 4648]);
    for (const mol of BOND_ENERGY_MOLECULES) {
      const bondSum = mol.bonds.reduce((s, b) => s + b.energy, 0);
      expect(bondSum, `${mol.shortName} tổng nét != totalTarget`).toBe(mol.totalTarget);
      for (const row of mol.bondTable) {
        const cnt = mol.bonds.filter((b) => b.bondType === row.type).length;
        expect(cnt, `${mol.shortName} sai số nét ${row.type}`).toBe(row.expectedCount);
      }
    }

    expect(HALOGEN_EB_SERIES.map((x) => `${x.bond}:${x.eb}`)).toEqual([
      'F–F:159',
      'Cl–Cl:243',
      'Br–Br:193',
      'I–I:151',
    ]);
    expect(HALOGEN_EB_QUESTIONS).toHaveLength(2);
    expect(HALOGEN_EB_QUESTIONS[0].isTrue).toBe(false);
  });

  it('Mục 6D (Ion · Tinh thể · Thực tế): đủ 10 chất phân loại, 2 xếp hạng, 2 đối chiếu và 4 cặp thực tế', () => {
    expect(BOND_CLASSIFY_10_ITEMS).toHaveLength(10);
    expect(BOND_CLASSIFY_10_ITEMS.filter((x) => x.group === 'has_ionic').map((x) => x.formula)).toEqual([
      'CaO',
      'KCl',
      'Na₂O',
      'Al₂O₃',
      'NaOH',
      'NH₄Cl',
    ]);
    expect(BOND_CLASSIFY_10_ITEMS.filter((x) => x.hasBoth).map((x) => x.formula)).toEqual(['NaOH', 'NH₄Cl']);
    expect(POLARITY_RANK_DRILLS).toHaveLength(2);
    expect(CONTACT_AREA_QUICK_DUELS).toHaveLength(2);
    expect(REAL_LIFE_MATCH_PAIRS).toHaveLength(4);
  });
});

describe('Sắp xếp Tab & Tương tác UI thật (Mục 6 & Mục 8)', () => {
  it('HybridizationGame mặc định mở tab (1) Ghép 4 kiểu xen phủ và sắp 5 tab đúng thứ tự Cơ bản -> Chuyên đề', () => {
    const hybItems = ALL_DATA.filter((x) => x.gameId === 'hybridization');
    const html = renderToStaticMarkup(
      React.createElement(HybridizationGame, {
        items: hybItems,
        onScore: () => {},
        soundEnabled: false,
        teacherMode: false,
        globalStreak: 0,
        onResetFilter: () => {},
      }),
    );

    const t1 = html.indexOf('data-testid="hyb-tab-basic-overlap"');
    const t2 = html.indexOf('data-testid="hyb-tab-basic-sigmapi"');
    const t3 = html.indexOf('data-testid="hyb-tab-basic-eb"');
    const t4 = html.indexOf('data-testid="hyb-tab-lesson"');
    const t5 = html.indexOf('data-testid="hyb-tab-practice"');

    expect(t1).toBeGreaterThan(-1);
    expect(t2).toBeGreaterThan(t1);
    expect(t3).toBeGreaterThan(t2);
    expect(t4).toBeGreaterThan(t3);
    expect(t5).toBeGreaterThan(t4);

    // Mở mặc định tab Cơ bản (1) -> hiện OrbitalOverlapBasicPanel, ẩn VSEPR Sandbox
    expect(html).toContain('data-testid="orbital-overlap-basic-panel"');
    expect(html).not.toContain('data-testid="hyb-mode-sandbox"');
    expect(html).not.toMatch(LATEX_RE);
  });

  it('IntermolecularGame mặc định mở tab (1) Lý thuyết và sắp 5 tab đúng thứ tự kèm Ion · Tinh thể · Thực tế', () => {
    const html = renderToStaticMarkup(
      React.createElement(IntermolecularGame, {
        items: DATA_INTERMOLECULAR,
        onScore: () => {},
        soundEnabled: false,
        teacherMode: false,
        globalStreak: 0,
        onResetFilter: () => {},
      }),
    );

    const i1 = html.indexOf('data-testid="inter-tab-theory"');
    const i2 = html.indexOf('data-testid="inter-tab-ch3-steps"');
    const i3 = html.indexOf('data-testid="inter-tab-ch3-traps"');
    const i4 = html.indexOf('data-testid="inter-tab-practice"');
    const i5 = html.indexOf('data-testid="inter-tab-arena"');
    const i6 = html.indexOf('data-testid="inter-tab-hbond-filter"');
    const i7 = html.indexOf('data-testid="inter-tab-ion-crystal"');

    expect(i1).toBeGreaterThan(-1);
    expect(i2).toBeGreaterThan(i1);
    expect(i3).toBeGreaterThan(i2);
    expect(i4).toBeGreaterThan(i3);
    expect(i5).toBeGreaterThan(i4);
    expect(i6).toBeGreaterThan(i5);
    expect(i7).toBeGreaterThan(i6);
    expect(html).not.toMatch(LATEX_RE);

    const crystalHtml = renderToStaticMarkup(
      React.createElement(IntermolecularGame, {
        items: DATA_INTERMOLECULAR,
        onScore: () => {},
        soundEnabled: false,
        teacherMode: true,
        globalStreak: 0,
        onResetFilter: () => {},
        initialTab: 'ion_crystal',
      }),
    );
    expect(crystalHtml).toContain('data-testid="bond-crystal-practice-panel"');
    expect(crystalHtml).toContain('6 ion Cl⁻');
  });

  it('Tương tác click thật trên SigmaPiCounterPanel, BondEnergyPanel & BondCrystalPracticePanel', () => {
    // 1. Click nét nối và cặp e trên N₂ trong SigmaPiCounterPanel
    const spView = render(
      React.createElement(SigmaPiCounterPanel, { soundEnabled: false, teacherMode: true, onAwardPoints: () => {} }),
    );
    fireEvent.click(spView.getByTestId('sp-mol-btn-sp_n2'));
    expect(spView.getByTestId('sp-count-sigma').textContent).toBe('0');
    fireEvent.click(spView.getByTestId('sp-stroke-b1_s'));
    fireEvent.click(spView.getByTestId('sp-stroke-b1_p1'));
    fireEvent.click(spView.getByTestId('sp-stroke-b1_p2'));
    fireEvent.click(spView.getByTestId('sp-lp-lp1'));
    fireEvent.click(spView.getByTestId('sp-lp-lp2'));
    expect(spView.getByTestId('sp-count-sigma').textContent).toBe('1');
    expect(spView.getByTestId('sp-count-pi').textContent).toBe('2');
    expect(spView.getByTestId('sp-count-lp').textContent).toBe('2');
    fireEvent.click(spView.getByTestId('sp-check-btn'));
    expect(spView.getByTestId('sp-feedback').className).toContain('emerald');
    spView.unmount();

    // 2. Click liên kết trên Ethanol trong BondEnergyPanel
    const ebView = render(
      React.createElement(BondEnergyPanel, { soundEnabled: false, teacherMode: true, onAwardPoints: () => {} }),
    );
    fireEvent.click(ebView.getByTestId('eb-mol-btn-eb_ethanol'));
    expect(ebView.getByTestId('eb-live-total').textContent).toContain('0 kJ/mol');
    fireEvent.click(ebView.getByTestId('eb-solve-btn'));
    expect(ebView.getByTestId('eb-live-total').textContent).toContain('3263 kJ/mol');
    expect(ebView.getByTestId('eb-feedback').className).toContain('emerald');
    ebView.unmount();

    // 3. Chuyển trạng thái tinh thể NaCl & hiện badge kép NaOH trong BondCrystalPracticePanel
    const bcView = render(
      React.createElement(BondCrystalPracticePanel, { soundEnabled: false, teacherMode: true, onAwardPoints: () => {} }),
    );
    expect(bcView.getByTestId('nacl-state-verdict').textContent).toContain('KHÔNG dẫn điện');
    fireEvent.click(bcView.getByTestId('nacl-molten-btn'));
    expect(bcView.getByTestId('nacl-state-verdict').textContent).toContain('DẪN ĐIỆN');
    fireEvent.click(bcView.getByTestId('classify-btn-cl_naoh-ionic'));
    expect(bcView.getByTestId('both-badge-cl_naoh').textContent).toContain('Ion + CHT');
    bcView.unmount();

    // 4. OrbitalOverlapBasicPanel kiểm tra nhắc nhở khi chưa ghép đủ 11 chất
    const ovView = render(
      React.createElement(OrbitalOverlapBasicPanel, { soundEnabled: false, teacherMode: true, onAwardPoints: () => {} }),
    );
    fireEvent.click(ovView.getByTestId('ov-basic-check-btn'));
    expect(ovView.getByTestId('ov-basic-feedback').className).toContain('amber');
    fireEvent.click(ovView.getByTestId('ov-basic-solve-btn'));
    expect(ovView.getByTestId('ov-basic-feedback').className).toContain('emerald');
    ovView.unmount();
  });

  it('PROJECT_ARCHITECTURE_AND_UI_SPEC.md đã cập nhật Phần 7 đầy đủ & 0 LaTeX', () => {
    const doc = readSrc('PROJECT_ARCHITECTURE_AND_UI_SPEC.md');
    const sec7Idx = doc.indexOf('## PHẦN 7. CHỦ ĐỀ 3 CƠ BẢN HK1');
    expect(sec7Idx).toBeGreaterThan(-1);
    const sec7 = doc.slice(sec7Idx);
    expect(sec7).toContain('7.1. Nhật ký nâng cấp kiến trúc');
    expect(sec7).toContain('7.2. Sơ đồ thứ tự Tab');
    expect(sec7).toContain('7.3. Hướng dẫn sử dụng nhanh (HDSD)');
    expect(sec7).toContain('7.4. Bảng tra cứu tổng hợp');
    expect(sec7).toContain('OrbitalOverlapBasicPanel.jsx');
    expect(sec7).toContain('BondCrystalPracticePanel.jsx');
    expect(sec7).toContain('CCl₄ = 74e');
    expect(sec7).not.toMatch(LATEX_RE);
  });

  it('Việc 0–6: Sửa 74e/58e Lý thuyết, thước Δχ tỉ lệ thực + đa ghim, mini-SVG vdW, so sánh 2–4 đám mây e, Đấu trường 4 dãy, Kéo co 3–4 chất & Bậc liên kết E_b', () => {
    // Việc 0: 0 còn số sai 80e / 64e & nút gạt bản chất vdW + nhãn CH₃/CH₂ + He vs Xe
    const interDataRaw = readSrc('src/data/intermolecularData.js');
    expect(interDataRaw).not.toMatch(/\b80e\b|\b64e\b/);
    expect(interDataRaw).not.toMatch(/Không cực|không cực|không có cực|có cực/);

    const theoryView = render(
      React.createElement(IntermolecularTheoryPanel, {
        soundEnabled: false,
        initialExpanded: { vdwTabId: 'vdw_traps' },
      }),
    );
    expect(theoryView.getByTestId('vdw-nature-interactive')).toBeTruthy();
    expect(theoryView.getByTestId('svg-vdw-nature-general')).toBeTruthy();
    fireEvent.click(theoryView.getByTestId('vdw-nature-mode-he_xe'));
    expect(theoryView.getByTestId('svg-vdw-nature-hexe')).toBeTruthy();
    expect(theoryView.getByTestId('detail-vdw_traps').textContent).toContain('74e');
    expect(theoryView.getByTestId('detail-vdw_traps').textContent).toContain('58e');
    expect(theoryView.getByTestId('detail-vdw_traps').textContent).toContain('KHÔNG phân cực');
    theoryView.unmount();

    // Kiểm tra nâng cấp Mục 2 van der Waals: 4 chế độ animation & đồng bộ 2 chiều với 3 mục cột phải
    const vdwView = render(
      React.createElement(IntermolecularTheoryPanel, { soundEnabled: false }),
    );
    // 1. Cân bằng (đối xứng): không có đường nối lực hút
    fireEvent.click(vdwView.getByTestId('vdw-nature-state-balanced'));
    expect(vdwView.getByTestId('svg-vdw-nature-general')).toBeTruthy();
    expect(vdwView.queryByTestId('vdw-attraction-lines')).toBeNull();

    // 2. Lưỡng cực chung: có nút Play/Pause, tốc độ 0.5x / 1x & chỉ báo 4 chấm pha gọn
    fireEvent.click(vdwView.getByTestId('vdw-nature-mode-general'));
    expect(vdwView.getByTestId('vdw-loop-controls')).toBeTruthy();
    expect(vdwView.getByTestId('vdw-loop-phase-dots')).toBeTruthy();
    const playPauseBtn = vdwView.getByTestId('vdw-loop-playpause');
    expect(playPauseBtn.textContent).toContain('Tạm dừng');
    fireEvent.click(playPauseBtn);
    expect(playPauseBtn.textContent).toContain('Tiếp tục');
    fireEvent.click(vdwView.getByTestId('vdw-loop-speed-0.5'));

    // 3. Đồng bộ Mục 1 (↑ M & số e) -> tự chuyển sang So sánh He vs Xe + bộ số liệu Halogen & Khí hiếm thống nhất
    fireEvent.click(vdwView.getByTestId('chip-vdw_mass'));
    expect(vdwView.getByTestId('svg-vdw-nature-hexe')).toBeTruthy();
    expect(vdwView.getByTestId('vdw-hexe-excite-btn')).toBeTruthy();
    const massTxt = vdwView.getByTestId('detail-vdw_mass').textContent;
    expect(massTxt).toContain('F₂ (-188,1 °C)');
    expect(massTxt).toContain('Cl₂ (-34,0 °C)');
    expect(massTxt).toContain('Br₂ (58,8 °C)');
    expect(massTxt).toContain('I₂ (184 °C)');
    expect(massTxt).toContain('Kr (-153 °C)');

    // 4. Đồng bộ Mục 2 (Diện tích tiếp xúc) -> tự chuyển sang n-pentane vs neopentane + nút Kéo lại gần
    fireEvent.click(vdwView.getByTestId('chip-vdw_area'));
    const areaStage = vdwView.getByTestId('vdw-stage-area');
    expect(areaStage.textContent).toContain('n-pentane');
    expect(areaStage.textContent).toContain('36,1 °C');
    expect(areaStage.textContent).toContain('neopentane');
    expect(areaStage.textContent).toContain('9,5 °C');
    expect(vdwView.getByTestId('vdw-area-contact-wide')).toBeTruthy();
    fireEvent.click(vdwView.getByTestId('vdw-area-approach-btn'));
    expect(vdwView.queryByTestId('vdw-area-contact-wide')).toBeNull();
    fireEvent.click(vdwView.getByTestId('vdw-area-approach-btn'));
    expect(vdwView.getByTestId('vdw-area-contact-wide')).toBeTruthy();

    // 5. Đồng bộ Mục 3 (2 bẫy nâng cao) -> 1 bộ số liệu duy nhất + thang tuyến tính -100 °C → +100 °C
    fireEvent.click(vdwView.getByTestId('chip-vdw_traps'));
    const trapsStage = vdwView.getByTestId('vdw-stage-traps');
    expect(trapsStage.textContent).toContain('Thang tuyến tính chung: -100 °C → +100 °C');
    expect(trapsStage.textContent).toContain('76,7 °C');
    expect(trapsStage.textContent).toContain('61,2 °C');
    expect(trapsStage.textContent).toContain('Cao hơn +15,5 °C');
    expect(trapsStage.textContent).toContain('-78,3 °C');
    expect(trapsStage.textContent).toContain('-89,0 °C');
    expect(trapsStage.textContent).toContain('Cao hơn +10,7 °C');
    expect(vdwView.getByTestId('detail-vdw_traps').textContent).not.toContain('/');
    vdwView.unmount();

    // Việc 1 & 2: Thước Δχ (0 -> 3,2) với sân khấu A–B sống + ghim nhiều chất + mini-SVG tiếp xúc vdW
    const bcView = render(
      React.createElement(BondCrystalPracticePanel, { soundEnabled: false, teacherMode: false, onAwardPoints: () => {} }),
    );
    expect(bcView.getByTestId('delta-chi-live-stage')).toBeTruthy();
    expect(bcView.getByTestId('delta-chi-pins-track')).toBeTruthy();
    expect(bcView.getByTestId('mini-vdw-contact-svg')).toBeTruthy();
    fireEvent.click(bcView.getByTestId('pin-group-pin_hx'));
    expect(bcView.getByTestId('delta-chi-pins-track').textContent).toContain('HI 0,46');
    bcView.unmount();

    // Việc 3: So sánh đồng thời 2–4 đám mây electron
    const hbfView = render(
      React.createElement(HBondFilterGridPanel, { soundEnabled: false, teacherMode: false, onAwardPoints: () => {} }),
    );
    expect(hbfView.getByTestId('hbond-multi-compare-bar')).toBeTruthy();
    fireEvent.click(hbfView.getByTestId('hbond-compare-preset-grp_p2_p3'));
    const modal = hbfView.getByTestId('hbond-multi-compare-modal');
    expect(modal).toBeTruthy();
    expect(hbfView.getByTestId('multi-cloud-card-H₂O')).toBeTruthy();
    expect(hbfView.getByTestId('multi-cloud-card-PH₃')).toBeTruthy();
    hbfView.unmount();

    // Việc 4: Đấu trường t°s 4 dãy quanh trục 0 °C
    const arenaView = render(
      React.createElement(IntermolecularArenaPanel, { soundEnabled: false, teacherMode: false, onAwardPoints: () => {} }),
    );
    fireEvent.click(arenaView.getByTestId('arena-series-via'));
    expect(arenaView.getByTestId('arena-hx-barchart').textContent).toContain('+100 °C');
    fireEvent.click(arenaView.getByTestId('arena-series-liquefy'));
    expect(arenaView.getByTestId('arena-hx-barchart').textContent).toContain('−269 °C');
    fireEvent.click(arenaView.getByTestId('arena-series-organic'));
    expect(arenaView.getByTestId('arena-hx-barchart').textContent).toContain('+118 °C');
    arenaView.unmount();

    // Việc 5: Kéo co nhóm 3–4 chất cùng hàng
    const tugView = render(
      React.createElement(LewisPolarityPanel, {
        activeFormula: 'CO₂',
        onSelectTrapFormula: () => {},
        onSelectComparePair: () => {},
        onResetToActiveMol: () => {},
      }),
    );
    fireEvent.click(tugView.getByTestId('tug-compare-drawer-btn'));
    fireEvent.click(tugView.getByTestId('tug-group-grp_4_trend'));
    const groupWrap = tugView.getByTestId('tug-group-compare-view');
    expect(groupWrap.textContent).toContain('CH₄');
    expect(groupWrap.textContent).toContain('HCl');
    expect(groupWrap.textContent).not.toContain('KHÔNG cực');
    tugView.unmount();

    // Việc 6: Khối so sánh bậc liên kết E_b (C–C / C=C / C≡C / N≡N)
    const ebView = render(
      React.createElement(BondEnergyPanel, { soundEnabled: false, teacherMode: false, onAwardPoints: () => {} }),
    );
    const boCard = ebView.getByTestId('bond-order-eb-card');
    expect(boCard.textContent).toContain('346');
    expect(boCard.textContent).toContain('612');
    expect(boCard.textContent).toContain('839');
    expect(boCard.textContent).toContain('945');
    ebView.unmount();
  });

  it('Phần 1–3 cuối HK1: Thứ tự Δχ Nhóm 3 + Full-width Kéo co, 3 chế độ Modify & Tự chấm Mục 8, và viền nét đứt Đám mây Electron', () => {
    // 1A. Kiểm tra thứ tự Δχ Nhóm 3: CH₄ · NH₃ · HCl · H₂O
    const grpTrend = TUG_COMPARISON_GROUPS.find((g) => g.id === 'grp_4_trend');
    expect(grpTrend.formulas).toEqual(['CH₄', 'NH₃', 'HCl', 'H₂O']);
    expect(grpTrend.label).toContain('CH₄ · NH₃ · HCl · H₂O');
    expect(grpTrend.summary).toContain('0,35');
    expect(grpTrend.summary).toContain('0,84');
    expect(grpTrend.summary).toContain('0,96');
    expect(grpTrend.summary).toContain('1,24');

    // 1B. LewisGame: chọn chất CHT (H₂O) -> bật Kéo co + chọn nhóm so sánh -> full-width & thanh gập bảng vẽ nháp mặc định ĐÓNG
    const lewisView = render(
      React.createElement(LewisGame, {
        items: DATA_LEWIS,
        onScore: () => {},
        soundEnabled: false,
        teacherMode: false,
        globalStreak: 0,
        onResetFilter: () => {},
      }),
    );
    const selEl = lewisView.getByTestId('lewis-mol-select');
    const h2oOpt = Array.from(selEl.options).find((o) => o.textContent?.includes('(H₂O)'));
    fireEvent.change(selEl, { target: { value: h2oOpt.value } });
    fireEvent.click(lewisView.getByTestId('lewis-tug-toggle-btn'));
    expect(lewisView.getByTestId('lewis-left-toolbar').className).not.toContain('hidden');
    fireEvent.click(lewisView.getByTestId('tug-compare-drawer-btn'));
    fireEvent.click(lewisView.getByTestId('tug-group-grp_4_trend'));
    expect(lewisView.getByTestId('lewis-tug-slot').className).toContain('lg:col-span-12');
    expect(lewisView.getByTestId('lewis-left-toolbar').className).toContain('hidden');
    expect(lewisView.getByTestId('lewis-canvas-workspace').className).toContain('hidden');
    const scratchToggle = lewisView.getByTestId('lewis-scratch-toggle-btn');
    expect(scratchToggle.textContent).toContain('Mở bảng vẽ Lewis nháp bên dưới');
    fireEvent.click(scratchToggle);
    expect(lewisView.getByTestId('lewis-canvas-workspace').className).not.toContain('hidden');
    // Bấm Xem riêng 1 chất -> quay lại bố cục đơn chất bình thường
    fireEvent.click(lewisView.getByTestId('tug-group-card-H₂O'));
    expect(lewisView.getByTestId('lewis-left-toolbar').className).not.toContain('hidden');
    expect(lewisView.queryByTestId('lewis-scratch-toggle-btn')).toBeNull();
    lewisView.unmount();

    // 2A. Mục 8 Tab 1: Modify & Tự lắp ghép xen phủ (8 chất)
    expect(OVERLAP_MODIFY_CHALLENGES).toHaveLength(8);
    const ovView = render(
      React.createElement(OrbitalOverlapBasicPanel, { soundEnabled: false, teacherMode: true, onAwardPoints: () => {} }),
    );
    fireEvent.click(ovView.getByTestId('ov-mod-mol-mod_o2'));
    fireEvent.click(ovView.getByTestId('ov-mod-ao1-p'));
    fireEvent.click(ovView.getByTestId('ov-mod-ao2-p'));
    fireEvent.click(ovView.getByTestId('ov-mod-mode-sigma'));
    fireEvent.click(ovView.getByTestId('ov-mod-check-btn'));
    expect(ovView.getByTestId('ov-mod-feedback').className).toContain('red');
    fireEvent.click(ovView.getByTestId('ov-mod-mode-both'));
    fireEvent.click(ovView.getByTestId('ov-mod-check-btn'));
    expect(ovView.getByTestId('ov-mod-feedback').className).toContain('emerald');
    ovView.unmount();

    // 2B. Mục 8 Tab 2: Chế độ Tự nhập (Trả lời ngắn) & bắt lỗi bẫy 6σ, 2π trên CH₃COOH
    const spView = render(
      React.createElement(SigmaPiCounterPanel, { soundEnabled: false, teacherMode: true, onAwardPoints: () => {} }),
    );
    fireEvent.click(spView.getByTestId('sp-mode-input'));
    fireEvent.change(spView.getByTestId('sp-input-sigma'), { target: { value: '6' } });
    fireEvent.change(spView.getByTestId('sp-input-pi'), { target: { value: '2' } });
    fireEvent.change(spView.getByTestId('sp-input-shared'), { target: { value: '8' } });
    fireEvent.change(spView.getByTestId('sp-input-lp'), { target: { value: '4' } });
    fireEvent.click(spView.getByTestId('sp-check-btn'));
    expect(spView.getByTestId('sp-feedback').className).toContain('red');
    expect(spView.getByTestId('sp-feedback').textContent).toContain('7σ, 1π');
    fireEvent.change(spView.getByTestId('sp-input-sigma'), { target: { value: '7' } });
    fireEvent.change(spView.getByTestId('sp-input-pi'), { target: { value: '1' } });
    fireEvent.click(spView.getByTestId('sp-check-btn'));
    expect(spView.getByTestId('sp-feedback').className).toContain('emerald');
    spView.unmount();

    // 2C. Mục 8 Tab 3: Chỉnh bảng số E_b động + Ô nhập tổng E_b tự bắt lỗi thiếu 3 C–C (4140)
    const ebView = render(
      React.createElement(BondEnergyPanel, { soundEnabled: false, teacherMode: true, onAwardPoints: () => {} }),
    );
    fireEvent.change(ebView.getByTestId('eb-manual-total-input'), { target: { value: '4140' } });
    fireEvent.click(ebView.getByTestId('eb-check-btn'));
    expect(ebView.getByTestId('eb-feedback').className).toContain('red');
    expect(ebView.getByTestId('eb-feedback').textContent).toContain('3 liên kết C–C');
    // Chỉnh E_b(C–H) từ 414 -> 418 => tổng mới = 10*418 + 3*347 = 5221
    fireEvent.click(ebView.getByTestId('eb-edit-table-btn'));
    fireEvent.change(ebView.getByTestId('eb-table-input-C–H'), { target: { value: '418' } });
    fireEvent.change(ebView.getByTestId('eb-manual-total-input'), { target: { value: '5221' } });
    fireEvent.click(ebView.getByTestId('eb-check-btn'));
    expect(ebView.getByTestId('eb-feedback').className).toContain('emerald');
    fireEvent.click(ebView.getByTestId('eb-reset-table-btn'));
    ebView.unmount();

    // 3. Viền nét đứt mờ cùng màu cho Đám mây Electron (HBondFilterGridPanel & HydrogenBondPanel)
    const hbfView = render(
      React.createElement(HBondFilterGridPanel, { soundEnabled: false, teacherMode: false, onAwardPoints: () => {} }),
    );
    // Mở so sánh nhóm CH₃COOH · CH₃OH · CH₃OCH₃ (có vòng rich_period2 & poor_h phân tầng)
    fireEvent.click(hbfView.getByTestId('hbond-compare-preset-grp_oxy_series'));
    const acidCard = hbfView.getByTestId('multi-cloud-card-CH₃COOH');
    const meohCard = hbfView.getByTestId('multi-cloud-card-CH₃OH');
    const acidHRing = acidCard.querySelector('circle[data-cloud-ring="poor_h"]');
    const meohHRing = meohCard.querySelector('circle[data-cloud-ring="poor_h"]');
    expect(acidHRing).toBeTruthy();
    expect(meohHRing).toBeTruthy();
    expect(Number(acidHRing.getAttribute('r'))).toBeGreaterThan(Number(meohHRing.getAttribute('r')));
    expect(acidCard.querySelectorAll('circle[data-cloud-ring="rich_period2"]').length).toBe(2);
    // Kiểm tra CH₄ (toàn C–H trung hòa) không vẽ vòng viền nét đứt
    fireEvent.click(hbfView.getByTestId('hbond-multi-compare-modal'));
    fireEvent.click(hbfView.getByTestId('hbond-compare-preset-grp_hc_trap'));
    const ch4Card = hbfView.getByTestId('multi-cloud-card-CH₄');
    expect(ch4Card.querySelectorAll('circle[data-cloud-ring]').length).toBe(0);
    hbfView.unmount();

    const hbView = render(
      React.createElement(HydrogenBondPanel, {
        soundEnabled: false,
        teacherMode: false,
        scoredIds: new Set(),
        onAwardPoints: () => {},
      }),
    );
    fireEvent.click(hbView.getByTestId('hbond-toggle-ecloud'));
    const cloudLayer = hbView.getByTestId('hbond-ecloud-layer');
    expect(cloudLayer.querySelectorAll('circle[data-cloud-ring="rich_period2"]').length).toBeGreaterThan(0);
    expect(cloudLayer.querySelectorAll('circle[data-cloud-ring="poor_h"]').length).toBeGreaterThan(0);
    hbView.unmount();
  });

  it('4 tính năng v5.0: Vector tổng hợp lực F_tổng (H₂O, NH₃, OF₂, HCl, CO₂), Modify tự tạo bài (σ/π & E_b) và dữ kiện số hiệu nguyên tử Z', () => {
    // 1. Vector tổng hợp lực F_tổng & quy ước mũi tên trên LewisPolarityPanel
    const tugH2O = render(
      React.createElement(LewisPolarityPanel, {
        activeFormula: 'H₂O',
        onSelectTrapFormula: () => {},
        onSelectComparePair: () => {},
        onResetToActiveMol: () => {},
      }),
    );
    expect(tugH2O.getByTestId('tug-arrow-convention').textContent).toContain('Chiều mũi tên (+→)');
    expect(tugH2O.getByTestId('tug-f-tong-vector').textContent).toContain('F_tổng');
    expect(tugH2O.getByTestId('tug-parallelogram-guides')).toBeTruthy();
    tugH2O.unmount();

    for (const formula of ['NH₃', 'OF₂', 'HCl']) {
      const v = render(
        React.createElement(LewisPolarityPanel, {
          activeFormula: formula,
          onSelectTrapFormula: () => {},
          onSelectComparePair: () => {},
          onResetToActiveMol: () => {},
        }),
      );
      expect(v.getByTestId('tug-f-tong-vector').textContent).toContain('F_tổng');
      v.unmount();
    }

    const tugCO2 = render(
      React.createElement(LewisPolarityPanel, {
        activeFormula: 'CO₂',
        onSelectTrapFormula: () => {},
        onSelectComparePair: () => {},
        onResetToActiveMol: () => {},
      }),
    );
    expect(tugCO2.getByTestId('tug-zero-sum-badge').textContent).toContain('ΣF = 0 (Triệt tiêu đối xứng)');
    tugCO2.unmount();

    // 2. SigmaPiCounterPanel — nút thứ 9: Tự tạo bài (Modify) 2 bước (GV -> HS ẩn đáp án -> Tự chấm -> Sửa lại đề)
    const spView = render(
      React.createElement(SigmaPiCounterPanel, { soundEnabled: false, teacherMode: true, onAwardPoints: () => {} }),
    );
    fireEvent.click(spView.getByTestId('sp-custom-mode-btn'));
    expect(spView.getByTestId('sp-custom-setup-box')).toBeTruthy();
    fireEvent.change(spView.getByTestId('sp-custom-title-input'), { target: { value: 'Formic acid (HCOOH)' } });
    fireEvent.change(spView.getByTestId('sp-custom-hint-input'), { target: { value: 'H–C(=O)–O–H' } });
    fireEvent.change(spView.getByTestId('sp-custom-ans-sigma'), { target: { value: '4' } });
    fireEvent.change(spView.getByTestId('sp-custom-ans-pi'), { target: { value: '1' } });
    expect(spView.getByTestId('sp-custom-ans-shared').value).toBe('5');
    fireEvent.change(spView.getByTestId('sp-custom-ans-lp'), { target: { value: '4' } });
    fireEvent.click(spView.getByTestId('sp-custom-start-student-btn'));

    const spStuBox = spView.getByTestId('sp-custom-student-box');
    expect(spStuBox.textContent).toContain('Formic acid (HCOOH)');
    expect(spStuBox.textContent).toContain('H–C(=O)–O–H');
    expect(spView.queryByTestId('sp-custom-setup-box')).toBeNull();
    // Nhập thiếu 1 σ -> báo thiếu 1
    fireEvent.change(spView.getByTestId('sp-custom-stu-sigma'), { target: { value: '3' } });
    fireEvent.change(spView.getByTestId('sp-custom-stu-pi'), { target: { value: '1' } });
    fireEvent.change(spView.getByTestId('sp-custom-stu-shared'), { target: { value: '5' } });
    fireEvent.change(spView.getByTestId('sp-custom-stu-lp'), { target: { value: '4' } });
    fireEvent.click(spView.getByTestId('sp-custom-check-btn'));
    expect(spView.getByTestId('sp-custom-feedback').className).toContain('red');
    expect(spView.getByTestId('sp-custom-feedback').textContent).toContain('thiếu 1');
    // Sửa đúng 4 -> báo chính xác
    fireEvent.change(spView.getByTestId('sp-custom-stu-sigma'), { target: { value: '4' } });
    fireEvent.click(spView.getByTestId('sp-custom-check-btn'));
    expect(spView.getByTestId('sp-custom-feedback').className).toContain('emerald');
    // Quay lại sửa đề
    fireEvent.click(spView.getByTestId('sp-custom-edit-btn'));
    expect(spView.getByTestId('sp-custom-setup-box')).toBeTruthy();
    spView.unmount();

    // 3. BondEnergyPanel — nút thứ 6: Tự tạo bài (Modify) 2 bước
    const ebView = render(
      React.createElement(BondEnergyPanel, { soundEnabled: false, teacherMode: true, onAwardPoints: () => {} }),
    );
    fireEvent.click(ebView.getByTestId('eb-custom-mode-btn'));
    expect(ebView.getByTestId('eb-custom-setup-box')).toBeTruthy();
    // Mặc định Propane: 8×414 + 2×347 = 4006 kJ/mol
    expect(ebView.getByTestId('eb-custom-target-total').textContent).toContain('4006');
    fireEvent.click(ebView.getByTestId('eb-custom-start-student-btn'));
    const ebStuBox = ebView.getByTestId('eb-custom-student-box');
    expect(ebStuBox.textContent).toContain('Propane (C₃H₈)');
    expect(ebStuBox.textContent).not.toContain('4006');
    // Học sinh nhập thiếu 1 C–C -> báo thiếu 1 liên kết
    fireEvent.change(ebView.getByTestId('eb-custom-stu-count-0'), { target: { value: '8' } });
    fireEvent.change(ebView.getByTestId('eb-custom-stu-count-1'), { target: { value: '1' } });
    fireEvent.click(ebView.getByTestId('eb-custom-check-btn'));
    expect(ebView.getByTestId('eb-custom-feedback').className).toContain('red');
    expect(ebView.getByTestId('eb-custom-feedback').textContent).toContain('thiếu 1 liên kết');
    // Nhập đúng 2 -> báo chính xác 4006 kJ/mol
    fireEvent.change(ebView.getByTestId('eb-custom-stu-count-1'), { target: { value: '2' } });
    fireEvent.click(ebView.getByTestId('eb-custom-check-btn'));
    expect(ebView.getByTestId('eb-custom-feedback').className).toContain('emerald');
    expect(ebView.getByTestId('eb-custom-feedback').textContent).toContain('4006');
    ebView.unmount();

    // 4. Dữ kiện số hiệu nguyên tử Z trong OrbitalOverlapBasicPanel & BondCrystalPracticePanel
    const ovView = render(
      React.createElement(OrbitalOverlapBasicPanel, { soundEnabled: false, teacherMode: false, onAwardPoints: () => {} }),
    );
    expect(ovView.getByTestId('ov-basic-z-banner').textContent).toContain('Cl (Z = 17)');
    expect(ovView.getByTestId('ov-modify-z-banner').textContent).toContain('Br (Z = 35)');
    expect(ovView.getByTestId('ov-trap-z-trap_ov_1').textContent).toContain('N = 7');
    expect(ovView.getByTestId('ov-trap-z-trap_ov_2').textContent).toContain('Cl = 17');
    expect(ovView.getByTestId('ov-trap-z-trap_ov_3').textContent).toContain('O = 8');
    ovView.unmount();

    const bcView = render(
      React.createElement(BondCrystalPracticePanel, { soundEnabled: false, teacherMode: false, onAwardPoints: () => {} }),
    );
    expect(bcView.getByTestId('classify-10-z-banner').textContent).toContain('Na = 11');
    expect(bcView.getByTestId('classify-10-z-banner').textContent).toContain('Ca = 20');
    expect(bcView.getByTestId('rank-z-rank_hx').textContent).toContain('I = 53');
    bcView.unmount();
  });

  it('Đợt cuối v5.0: Nút 🧲 Lực kéo co + 2 cặp H₂O vs HF / NH₃ (Tab 3 Mục 5) & MiniStructureBuilder (Modify Tab 2 & 3 Mục 8)', () => {
    // 1. Tab 3 Mục 5: đủ 8 cặp so sánh, nút 🧲 Lực kéo co mặc định TẮT, bấm H₂O vs HF & H₂O vs NH₃ tự bật cả Đám mây e & Lực kéo co
    expect(HBOND_PAIR_COMPARE_CHIPS).toHaveLength(8);
    expect(HBOND_PAIR_COMPARE_CHIPS.map((p) => p.id)).toContain('h2o_vs_hf');
    expect(HBOND_PAIR_COMPARE_CHIPS.map((p) => p.id)).toContain('h2o_vs_nh3');

    const hbView = render(
      React.createElement(HydrogenBondPanel, {
        soundEnabled: false,
        teacherMode: false,
        scoredIds: new Set(),
        onAwardPoints: () => {},
      }),
    );
    const tugBtn = hbView.getByTestId('hbond-toggle-tug');
    expect(tugBtn.textContent).toContain('TẮT');
    expect(hbView.queryByTestId('hbond-tug-vectors-layer')).toBeNull();

    // Bấm bật Lực kéo co độc lập -> hiện layer mũi tên
    fireEvent.click(tugBtn);
    expect(tugBtn.textContent).toContain('BẬT');
    expect(hbView.getByTestId('hbond-tug-vectors-layer')).toBeTruthy();

    // Tắt lại rồi bấm cặp H₂O vs HF -> tự bật cả Đám mây e lẫn Lực kéo co
    fireEvent.click(tugBtn);
    expect(hbView.queryByTestId('hbond-tug-vectors-layer')).toBeNull();
    fireEvent.click(hbView.getByTestId('hbond-pair-chip-h2o_vs_hf'));
    expect(hbView.getByTestId('hbond-toggle-ecloud').textContent).toContain('BẬT');
    expect(hbView.getByTestId('hbond-toggle-tug').textContent).toContain('BẬT');
    expect(hbView.getByTestId('hbond-ecloud-layer')).toBeTruthy();
    expect(hbView.getByTestId('hbond-tug-vectors-layer')).toBeTruthy();
    expect(hbView.getByTestId('hbond-active-summary').textContent).toContain('100 °C');
    expect(hbView.getByTestId('hbond-active-summary').textContent).toContain('19,5 °C');

    fireEvent.click(hbView.getByTestId('hbond-pair-chip-h2o_vs_nh3'));
    expect(hbView.getByTestId('hbond-active-summary').textContent).toContain('−33,3 °C');
    hbView.unmount();

    // 2. MiniStructureBuilder — logic thuần túy tự đếm σ, π, cặp e & tự gom loại liên kết E_b cho 6 mẫu nhanh
    expect(MINI_STRUCTURE_PRESETS).toHaveLength(6);
    expect(computeSigmaPiFromGraph(clonePresetGraph('propene'))).toEqual({
      sigma: 8,
      pi: 1,
      sharedPairs: 9,
      lonePairs: 0,
    });
    expect(computeSigmaPiFromGraph(clonePresetGraph('formic_acid'))).toEqual({
      sigma: 4,
      pi: 1,
      sharedPairs: 5,
      lonePairs: 4,
    });
    expect(computeSigmaPiFromGraph(clonePresetGraph('ammonia'))).toEqual({
      sigma: 3,
      pi: 0,
      sharedPairs: 3,
      lonePairs: 1,
    });

    const propeneEb = computeBondEnergyRowsFromGraph(clonePresetGraph('propene'));
    const propeneMap = Object.fromEntries(propeneEb.rows.map((r) => [r.type, { c: Number(r.count), eb: Number(r.energy) }]));
    expect(propeneMap['C–H']).toEqual({ c: 6, eb: 414 });
    expect(propeneMap['C–C']).toEqual({ c: 1, eb: 347 });
    expect(propeneMap['C=C']).toEqual({ c: 1, eb: 614 });

    const methanolEb = computeBondEnergyRowsFromGraph(clonePresetGraph('methanol'));
    const methanolMap = Object.fromEntries(methanolEb.rows.map((r) => [r.type, { c: Number(r.count), eb: Number(r.energy) }]));
    expect(methanolMap['C–H']).toEqual({ c: 3, eb: 414 });
    expect(methanolMap['C–O']).toEqual({ c: 1, eb: 358 });
    expect(methanolMap['O–H']).toEqual({ c: 1, eb: 467 });

    // 3. UI Modify Tab 2 Mục 8: nạp mẫu Ammonia trên MiniStructureBuilder -> tự cập nhật 3σ, 0π, 3 chung, 1 riêng -> chế độ HS có SVG click được
    const spView = render(
      React.createElement(SigmaPiCounterPanel, { soundEnabled: false, teacherMode: true, onAwardPoints: () => {} }),
    );
    fireEvent.click(spView.getByTestId('sp-custom-mode-btn'));
    fireEvent.click(spView.getByTestId('msb-preset-ammonia'));
    expect(spView.getByTestId('sp-custom-ans-sigma').value).toBe('3');
    expect(spView.getByTestId('sp-custom-ans-lp').value).toBe('1');
    fireEvent.click(spView.getByTestId('sp-custom-start-student-btn'));
    expect(spView.getByTestId('sp-custom-student-svg')).toBeTruthy();
    fireEvent.click(spView.getByTestId('sp-custom-stroke-b1_s'));
    fireEvent.click(spView.getByTestId('sp-custom-stroke-b2_s'));
    fireEvent.click(spView.getByTestId('sp-custom-stroke-b3_s'));
    fireEvent.click(spView.getByTestId('sp-custom-lp-lp1'));
    fireEvent.click(spView.getByTestId('sp-custom-check-btn'));
    expect(spView.getByTestId('sp-custom-feedback').className).toContain('emerald');
    spView.unmount();

    // 4. UI Modify Tab 3 Mục 8: nạp mẫu Methanol -> tự gom 3 C–H, 1 C–O, 1 O–H (2067 kJ/mol) -> HS click liên kết trên SVG cộng dồn đúng
    const ebView = render(
      React.createElement(BondEnergyPanel, { soundEnabled: false, teacherMode: true, onAwardPoints: () => {} }),
    );
    fireEvent.click(ebView.getByTestId('eb-custom-mode-btn'));
    fireEvent.click(ebView.getByTestId('msb-preset-methanol'));
    expect(ebView.getByTestId('eb-custom-target-total').textContent).toContain('2067');
    fireEvent.click(ebView.getByTestId('eb-custom-start-student-btn'));
    expect(ebView.getByTestId('eb-custom-student-svg')).toBeTruthy();
    for (const bid of ['b1', 'b2', 'b3', 'b4', 'b5']) {
      fireEvent.click(ebView.getByTestId(`eb-custom-svg-bond-${bid}`));
    }
    expect(ebView.getByTestId('eb-custom-stu-calc-total').textContent).toContain('2067');
    fireEvent.click(ebView.getByTestId('eb-custom-check-btn'));
    expect(ebView.getByTestId('eb-custom-feedback').className).toContain('emerald');
    ebView.unmount();
  });

  it('Tự vẽ CTCT từ công thức (formulaToGraph.js) & bố cục 2 cột 60fps trong SigmaPi & BondEnergy', () => {
    // 1. Kiểm tra parseFormulaToGraph trên các công thức cốt lõi + chống trùng tọa độ nguyên tử
    const cases = [
      {
        input: 'C2H5COOH',
        sigma: 10,
        pi: 1,
        lp: 4,
        ebTotal: 5 * 414 + 2 * 347 + 745 + 358 + 467, // 4334
      },
      {
        input: 'CH3-CH2-COOH',
        sigma: 10,
        pi: 1,
        lp: 4,
        ebTotal: 4334,
      },
      {
        input: 'C3H8',
        sigma: 10,
        pi: 0,
        lp: 0,
        ebTotal: 8 * 414 + 2 * 347, // 4006
      },
      {
        input: 'CH2=CH-CH3',
        sigma: 8,
        pi: 1,
        lp: 0,
        ebTotal: 6 * 414 + 347 + 614, // 3445
      },
      {
        input: 'NH3',
        sigma: 3,
        pi: 0,
        lp: 1,
        ebTotal: 3 * 391, // 1173
      },
      {
        input: 'CH3COOCH3',
        sigma: 10,
        pi: 1,
        lp: 4,
        ebTotal: 6 * 414 + 347 + 745 + 2 * 358, // 4292
      },
      {
        input: 'HNO3',
        sigma: 4,
        pi: 1,
        lp: 7,
        ebTotal: null,
      },
      {
        input: 'CCl4',
        sigma: 4,
        pi: 0,
        lp: 12,
        ebTotal: 4 * 339, // 1356
      },
      {
        input: 'CH3-C≡CH',
        sigma: 6,
        pi: 2,
        lp: 0,
        ebTotal: 4 * 414 + 347 + 839, // 2842
      },
    ];

    for (const tc of cases) {
      const res = parseFormulaToGraph(tc.input);
      expect(res.ok, `parseFormulaToGraph failed for ${tc.input}`).toBe(true);
      const sp = computeSigmaPiFromGraph(res.graph);
      expect(sp.sigma, `${tc.input} sai σ`).toBe(tc.sigma);
      expect(sp.pi, `${tc.input} sai π`).toBe(tc.pi);
      expect(sp.lonePairs, `${tc.input} sai cặp e riêng`).toBe(tc.lp);
      if (tc.ebTotal !== null) {
        const eb = computeBondEnergyRowsFromGraph(res.graph);
        const total = eb.rows.reduce((s, r) => s + Number(r.count) * Number(r.energy), 0);
        expect(total, `${tc.input} sai tổng E_b`).toBe(tc.ebTotal);
      }
      // Chống chồng chéo tọa độ nguyên tử
      const atoms = res.graph.atoms;
      for (let i = 0; i < atoms.length; i += 1) {
        for (let j = i + 1; j < atoms.length; j += 1) {
          const dist = Math.hypot(atoms[i].x - atoms[j].x, atoms[i].y - atoms[j].y);
          expect(dist, `${tc.input} có 2 nguyên tử quá gần nhau`).toBeGreaterThanOrEqual(45);
        }
      }
    }

    // Công thức lạ trả về { ok: false } kèm thông báo thân thiện
    const unknown = parseFormulaToGraph('XYZ999');
    expect(unknown.ok).toBe(false);
    expect(unknown.error).toContain('Chưa nhận diện tự động');

    // 2. UI thực tế trên SigmaPiCounterPanel: gõ C2H5COOH -> bấm ✨ Tự vẽ CTCT -> tự cập nhật 10σ, 1π, 4 lp
    const spView = render(
      React.createElement(SigmaPiCounterPanel, { soundEnabled: false, teacherMode: true, onAwardPoints: () => {} }),
    );
    fireEvent.click(spView.getByTestId('sp-custom-mode-btn'));
    expect(spView.getByTestId('msb-sidebar')).toBeTruthy();
    fireEvent.change(spView.getByTestId('msb-formula-input'), { target: { value: 'C2H5COOH' } });
    fireEvent.click(spView.getByTestId('msb-auto-draw-btn'));
    expect(spView.getByTestId('sp-custom-ans-sigma').value).toBe('10');
    expect(spView.getByTestId('sp-custom-ans-pi').value).toBe('1');
    expect(spView.getByTestId('sp-custom-ans-lp').value).toBe('4');
    // Công thức lạ -> hiện cảnh báo amber và KHÔNG xóa hình đang có
    fireEvent.change(spView.getByTestId('msb-formula-input'), { target: { value: 'XYZ999' } });
    fireEvent.click(spView.getByTestId('msb-auto-draw-btn'));
    expect(spView.getByTestId('msb-parse-warning')).toBeTruthy();
    expect(spView.getByTestId('sp-custom-ans-sigma').value).toBe('10');
    spView.unmount();

    // 3. UI thực tế trên BondEnergyPanel: gõ CH3-CH2-COOH -> bấm ✨ Tự vẽ CTCT -> tổng 4334 kJ/mol -> chuyển HS hiện SVG
    const ebView = render(
      React.createElement(BondEnergyPanel, { soundEnabled: false, teacherMode: true, onAwardPoints: () => {} }),
    );
    fireEvent.click(ebView.getByTestId('eb-custom-mode-btn'));
    fireEvent.change(ebView.getByTestId('msb-formula-input'), { target: { value: 'CH3-CH2-COOH' } });
    fireEvent.click(ebView.getByTestId('msb-auto-draw-btn'));
    expect(ebView.getByTestId('eb-custom-target-total').textContent).toContain('4334');
    fireEvent.click(ebView.getByTestId('eb-custom-start-student-btn'));
    expect(ebView.getByTestId('eb-custom-student-svg')).toBeTruthy();
    ebView.unmount();
  });

  it('Hỗ trợ vòng Benzene (C₆H₆ / C₆H₅–X) trong formulaToGraph.js & số oxi hóa trên đầu nguyên tố ở Bước 2 Mục 9', () => {
    const benzeneCases = [
      { input: 'C6H6', sigma: 12, pi: 3, lp: 0, ebTotal: 6 * 414 + 3 * 347 + 3 * 614 }, // 5367
      { input: 'C6H5COOH', sigma: 15, pi: 4, lp: 4, ebTotal: null },
      { input: 'C6H5-COOH', sigma: 15, pi: 4, lp: 4, ebTotal: null },
      { input: 'C6H5OH', sigma: 13, pi: 3, lp: 2, ebTotal: null },
      { input: 'C6H5CH3', sigma: 15, pi: 3, lp: 0, ebTotal: null },
      { input: 'C6H5NH2', sigma: 14, pi: 3, lp: 1, ebTotal: null },
      { input: 'C6H5CHO', sigma: 14, pi: 4, lp: 2, ebTotal: null },
      { input: 'C6H5Cl', sigma: 12, pi: 3, lp: 3, ebTotal: null },
      { input: 'C6H5Br', sigma: 12, pi: 3, lp: 3, ebTotal: null },
      { input: 'C6H5CH=CH2', sigma: 16, pi: 4, lp: 0, ebTotal: null },
      { input: 'C6H5COOCH3', sigma: 18, pi: 4, lp: 4, ebTotal: null },
      { input: 'C6H5COOC2H5', sigma: 21, pi: 4, lp: 4, ebTotal: null },
    ];

    for (const tc of benzeneCases) {
      const res = parseFormulaToGraph(tc.input);
      expect(res.ok, `parseFormulaToGraph thất bại cho ${tc.input}`).toBe(true);
      const sp = computeSigmaPiFromGraph(res.graph);
      expect(sp.sigma, `${tc.input} sai σ`).toBe(tc.sigma);
      expect(sp.pi, `${tc.input} sai π`).toBe(tc.pi);
      expect(sp.lonePairs, `${tc.input} sai cặp e riêng`).toBe(tc.lp);
      if (tc.ebTotal !== null) {
        const eb = computeBondEnergyRowsFromGraph(res.graph);
        const total = eb.rows.reduce((s, r) => s + Number(r.count) * Number(r.energy), 0);
        expect(total, `${tc.input} sai tổng E_b`).toBe(tc.ebTotal);
      }
      const atoms = res.graph.atoms;
      for (let i = 0; i < atoms.length; i += 1) {
        for (let j = i + 1; j < atoms.length; j += 1) {
          const dist = Math.hypot(atoms[i].x - atoms[j].x, atoms[i].y - atoms[j].y);
          expect(dist, `${tc.input} có 2 nguyên tử trùng/quá sát`).toBeGreaterThanOrEqual(45);
        }
      }
    }

    // Kiểm tra Bước 2 Mục 9 (RedoxPracticePanel): số oxi hóa đặt trên đầu nguyên tố, không còn dạng mũ bên phải
    const ko2Eq = DATA_BALANCE.find((e) => e.id === 'bal_10_16');
    expect(ko2Eq).toBeDefined();
    const redoxView = render(
      React.createElement(RedoxPracticePanel, {
        eq: ko2Eq,
        teacherMode: true,
        soundEnabled: false,
        onApplyCoeffs: () => {},
      }),
    );
    const oxBadges = redoxView.getAllByTestId('step2-ox-overhead').map((el) => el.textContent);
    expect(oxBadges).toEqual(['-1/2', '0', '-1/2', '-2']);
    const halfExprs = redoxView.getAllByTestId('step2-half-expr');
    for (const node of halfExprs) {
      expect(node.textContent).not.toMatch(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻]/);
    }
    redoxView.unmount();

    // Quét kiểm chứng toàn bộ phương trình oxi hóa – khử trong DATA_BALANCE
    const redoxEqs = DATA_BALANCE.filter((e) => e.isRedox && e.redoxData);
    expect(redoxEqs.length).toBe(69);
    for (const eq of redoxEqs) {
      const exprs = [
        eq.redoxData.oxidation.leftExpr,
        eq.redoxData.oxidation.rightExpr,
        eq.redoxData.reduction.leftExpr,
        eq.redoxData.reduction.rightExpr,
      ];
      for (const expr of exprs) {
        const html = renderToStaticMarkup(renderHalfReactionExpr(expr));
        expect(html, `${eq.id}: ${expr} thiếu step2-ox-overhead`).toContain('data-testid="step2-ox-overhead"');
        expect(html, `${eq.id}: ${expr} còn sót ký tự mũ`).not.toMatch(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻]/);
      }
    }
  });
});
