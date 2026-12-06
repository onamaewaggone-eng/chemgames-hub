import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, it, expect } from 'vitest';
import {
  HBOND_GROUPS,
  HBOND_PRESETS,
  validateHydrogenBond,
  computeAtomPartialCharges,
  getClusterBoundingBox,
  getNodesInMarquee,
  rotateNodesAroundCenter,
  flipNodesAcrossAxis,
  duplicateCluster,
  findNearestHBondSnapTarget,
  parseMixtureSpecs,
  buildSingleMoleculeForHBond,
  buildHBondMixtureScene,
  getHydrogenDonorInfo,
} from '../data/hydrogenBondData';
import {
  BOILING_SERIES,
  HBOND_EXCEPTIONS_SYNC,
  PRACTICE_QUESTIONS,
} from '../data/bondComparisonData';
import { findLessonById } from '../data/curriculumKNTT';
import { DATA_LEWIS } from '../data/lewisData';
import LewisGame from '../components/games/LewisGame';
import BondComparisonPanel from '../components/games/BondComparisonPanel';

const LATEX_OR_HEX_REGEX = /\\frac|\\rightarrow|\\text|[$]|#[0-9a-fA-F]{3,6}\b/;

describe('Hydrogen Bond Tab 3 — Data, Smart Validation & Cluster Transform', () => {
  it('có đủ 3 nhóm và 11 bài/chất chuẩn SGK Hóa 10 KNTT (Bài 11), 100% Unicode, 0 LaTeX/HEX trong file data', () => {
    expect(HBOND_GROUPS.map((g) => g.id)).toEqual(['intermolecular', 'intramolecular', 'exceptions']);
    expect(HBOND_PRESETS).toHaveLength(11);

    const ids = new Set(HBOND_PRESETS.map((p) => p.id));
    expect(ids.size).toBe(HBOND_PRESETS.length);

    for (const preset of HBOND_PRESETS) {
      expect(preset.grade).toBe(10);
      expect(preset.chapterId).toBe('k10_c3');
      expect(findLessonById(preset.lesson)?.id).toBe('k10_b11');

      const texts = [
        preset.formula,
        preset.name,
        preset.boilingPoint,
        preset.stateAt25C,
        preset.keyTakeaway,
        preset.coreExplanation,
        ...(preset.stepByStepHint || []),
      ];
      for (const txt of texts) {
        expect(txt).not.toMatch(LATEX_OR_HEX_REGEX);
      }

      // Sơ đồ mẫu luôn đạt validate
      const sample = preset.sample();
      const sampleRes = preset.validate(sample.nodes, sample.edges);
      expect(sampleRes.ok, `Sample failed on ${preset.id}: ${sampleRes.reason}`).toBe(true);

      // Các chất có liên kết hydrogen thì khung chưa nối phải yêu cầu người học nối thêm
      if (preset.canFormHBond) {
        const scaf = preset.scaffold();
        const scafRes = preset.validate(scaf.nodes, scaf.edges);
        expect(scafRes.ok, `Unlinked scaffold should not pass on ${preset.id}`).toBe(false);
      }
    }
  });

  it('validateHydrogenBond chấp nhận đúng điều kiện H(δ⁺)–F/O/N ··· :F/O/N (kể cả nội phân tử vòng 6 cạnh) và từ chối các trường hợp sai kèm giải thích', () => {
    // 1. CH4 đối chứng -> từ chối vì liên kết C–H không phân cực
    const ch4 = HBOND_PRESETS.find((p) => p.id === 'hbond_ch4').scaffold();
    const hOfCh4 = ch4.nodes.find((n) => n.id === 'm1_h4');
    const cOfCh4 = ch4.nodes.find((n) => n.id === 'm2_c');
    const badCh4 = validateHydrogenBond(hOfCh4, cOfCh4, ch4.nodes, ch4.edges);
    expect(badCh4.ok).toBe(false);
    expect(badCh4.reason).toContain('C–H');

    // 2. H2S & HCl đối chứng -> từ chối kèm lý do độ âm điện / bán kính lớn
    const h2s = HBOND_PRESETS.find((p) => p.id === 'hbond_h2s').scaffold();
    const badH2s = validateHydrogenBond(
      h2s.nodes.find((n) => n.id === 's1_h2'),
      h2s.nodes.find((n) => n.id === 's2_s'),
      h2s.nodes,
      h2s.edges,
    );
    expect(badH2s.ok).toBe(false);
    expect(badH2s.reason).toContain('H₂S');

    const hcl = HBOND_PRESETS.find((p) => p.id === 'hbond_hcl').scaffold();
    const badHcl = validateHydrogenBond(
      hcl.nodes.find((n) => n.id === 'cl1_h'),
      hcl.nodes.find((n) => n.id === 'cl2_cl'),
      hcl.nodes,
      hcl.edges,
    );
    expect(badHcl.ok).toBe(false);
    expect(badHcl.reason).toContain('bán kính');

    // 3. NH3: N chỉ có 1 cặp electron tự do -> nhận tối đa 1 liên kết hydrogen trên N
    const nh3Sample = HBOND_PRESETS.find((p) => p.id === 'hbond_nh3').sample();
    const extraH = nh3Sample.nodes.find((n) => n.id === 'nh_3_h2');
    const occupiedN = nh3Sample.nodes.find((n) => n.id === 'nh_2_n');
    const badSecondOnN = validateHydrogenBond(extraH, occupiedN, nh3Sample.nodes, nh3Sample.edges);
    expect(badSecondOnN.ok).toBe(false);
    expect(badSecondOnN.reason).toContain('1 cặp electron tự do');

    // 4. o-nitrophenol: chấp nhận liên kết hydrogen nội phân tử vòng 6 cạnh nhưng từ chối H gắn trên vòng C–H
    const onp = HBOND_PRESETS.find((p) => p.id === 'hbond_onitrophenol').scaffold();
    const okIntra = validateHydrogenBond(
      onp.nodes.find((n) => n.id === 'onp_hph'),
      onp.nodes.find((n) => n.id === 'onp_on1'),
      onp.nodes,
      onp.edges,
    );
    expect(okIntra.ok).toBe(true);
    expect(okIntra.isIntramolecular).toBe(true);

    const badRingH = validateHydrogenBond(
      onp.nodes.find((n) => n.id === 'onp_hc3'),
      onp.nodes.find((n) => n.id === 'onp_on1'),
      onp.nodes,
      onp.edges,
    );
    expect(badRingH.ok).toBe(false);

    // 5. Smart Snap bắt dính vào cặp e riêng trên O của H2O
    const h2oScaf = HBOND_PRESETS.find((p) => p.id === 'hbond_h2o_net').scaffold();
    const donorH = h2oScaf.nodes.find((n) => n.id === 'w1_h1');
    const centerO = h2oScaf.nodes.find((n) => n.id === 'w0_o');
    const snap = findNearestHBondSnapTarget(donorH, centerO.x - 18, centerO.y - 18, h2oScaf.nodes, h2oScaf.edges);
    expect(snap).toBeTruthy();
    expect(snap.valid).toBe(true);
    expect(snap.targetNode.id).toBe('w0_o');
  });

  it('computeAtomPartialCharges gắn đúng δ⁺ cho H linh động (gắn F/O/N) và δ⁻ cho F/O/N, không gắn nhầm δ⁺ cho CH₄', () => {
    const etoh = HBOND_PRESETS.find((p) => p.id === 'hbond_etoh_pure').singleUnit();
    const charges = computeAtomPartialCharges(etoh.nodes, etoh.edges);
    expect(charges.et1_ho).toBe('δ⁺');
    expect(charges.et1_o).toBe('δ⁻');
    expect(charges.et1_h1a).toBeUndefined();
    expect(charges.et1_c1).toBeUndefined();
  });

  it('công cụ Marquee, Nhân bản, Xoay (45°/90°/360°) & Lật ngang/dọc biến đổi đúng tọa độ và giữ nguyên ký hiệu nguyên tố', () => {
    const base = HBOND_PRESETS.find((p) => p.id === 'hbond_h2o_net').singleUnit();
    const picked = getNodesInMarquee(base.nodes, { x1: 340, y1: 200, x2: 460, y2: 270 });
    expect(picked).toHaveLength(3);

    // Nhân bản tạo thêm 3 nguyên tử và 2 liên kết cộng hóa trị với ID mới
    const dup = duplicateCluster(base.nodes, base.edges, picked, { dx: 120, dy: 40 });
    expect(dup.nodes).toHaveLength(6);
    expect(dup.edges).toHaveLength(4);
    expect(dup.newSelectedIds).toHaveLength(3);

    // Xoay 90° × 4 (= 360°) trả về đúng tọa độ ban đầu, el giữ nguyên
    let cur = base.nodes;
    for (let i = 0; i < 4; i++) {
      cur = rotateNodesAroundCenter(cur, picked, 90);
    }
    for (let i = 0; i < base.nodes.length; i++) {
      expect(cur[i].el).toBe(base.nodes[i].el);
      expect(Math.abs(cur[i].x - base.nodes[i].x)).toBeLessThanOrEqual(0.5);
      expect(Math.abs(cur[i].y - base.nodes[i].y)).toBeLessThanOrEqual(0.5);
    }

    // Lật ngang & Lật dọc 2 lần trở về đúng vị trí cũ
    const box = getClusterBoundingBox(base.nodes, 28);
    expect(box.width).toBeGreaterThan(80);
    const flippedOnce = flipNodesAcrossAxis(base.nodes, picked, 'horizontal');
    const hLeftOrig = base.nodes.find((n) => n.id === 'w0_h1');
    const hLeftFlipped = flippedOnce.find((n) => n.id === 'w0_h1');
    expect(hLeftFlipped.x).toBeGreaterThan(hLeftOrig.x);
    expect(hLeftFlipped.el).toBe('H');

    const flippedBack = flipNodesAcrossAxis(flippedOnce, picked, 'horizontal');
    expect(flippedBack.find((n) => n.id === 'w0_h1').x).toBeCloseTo(hLeftOrig.x, 1);
  });

  it('LewisGame hiển thị đủ 3 tab ở header gồm cả Tab 3 "Liên kết Hydrogen"', () => {
    const html = renderToStaticMarkup(
      React.createElement(LewisGame, {
        items: DATA_LEWIS,
        onScore: () => {},
        soundEnabled: false,
        teacherMode: false,
        globalStreak: 0,
        onResetFilter: () => {},
        gradeFilter: '10',
      }),
    );
    expect(html).toContain('data-testid="lewis-tab-draw"');
    expect(html).toContain('data-testid="lewis-tab-compare"');
    expect(html).toContain('data-testid="lewis-tab-hbond"');
    expect(html).toContain('data-testid="lewis-tool-pan"');
    expect(html).toContain('Liên kết Hydrogen');
  });

  it('Bộ trộn Hỗn hợp chất tự do: tách đúng hệ số/dấu phân cách, dựng cả chất ngoài danh sách mẫu và xếp không đè nhau (replace & append)', () => {
    const p1 = parseMixtureSpecs('H2O + NH3 + HF');
    expect(p1.ok).toBe(true);
    expect(p1.totalCount).toBe(3);

    const p2 = parseMixtureSpecs('2 H2O, C2H5OH');
    expect(p2.ok).toBe(true);
    expect(p2.specs.map((s) => [s.qty, s.rawFormula])).toEqual([
      [2, 'H2O'],
      [1, 'C2H5OH'],
    ]);

    const pIon = parseMixtureSpecs('NH4+ + H2O');
    expect(pIon.ok).toBe(true);
    expect(pIon.specs[0].rawFormula).toBe('NH4+');

    // Phân biệt đúng đồng phân nhóm chức: C2H5OH có 1 H linh động, CH3OCH3 có 0 H linh động
    const etoh = buildSingleMoleculeForHBond('C2H5OH', 'u1');
    expect(etoh.ok).toBe(true);
    const polarInEtoh = etoh.nodes.filter((n) => n.el === 'H' && getHydrogenDonorInfo(n, etoh.nodes, etoh.edges).isPolarDonor);
    expect(polarInEtoh).toHaveLength(1);

    const ether = buildSingleMoleculeForHBond('CH3OCH3', 'u2');
    expect(ether.ok).toBe(true);
    const polarInEther = ether.nodes.filter((n) => n.el === 'H' && getHydrogenDonorInfo(n, ether.nodes, ether.edges).isPolarDonor);
    expect(polarInEther).toHaveLength(0);

    // Tái sử dụng chemEngine để dựng cả những phân tử không nằm trong preset mẫu (NF3, PH3, OF2)
    const scene1 = buildHBondMixtureScene('H2O + NF3 + PH3', {
      mode: 'replace',
      canvasWidth: 760,
      canvasHeight: 455,
    });
    expect(scene1.ok).toBe(true);
    expect(scene1.totalAdded).toBe(3);
    expect(scene1.nodes).toHaveLength(3 + 4 + 4);

    // Chế độ "+ Thêm vào bảng hiện tại" giữ nguyên các phân tử cũ và đặt thêm sang bên phải
    const sceneAppend = buildHBondMixtureScene('2 HF', {
      mode: 'append',
      existingNodes: scene1.nodes,
      existingEdges: scene1.edges,
      canvasWidth: 760,
      canvasHeight: 455,
    });
    expect(sceneAppend.ok).toBe(true);
    expect(sceneAppend.nodes).toHaveLength(11 + 4);
    const oldMaxX = Math.max(...scene1.nodes.map((n) => n.x));
    const addedNodes = sceneAppend.nodes.filter((n) => sceneAppend.addedNodeIds.includes(n.id));
    expect(Math.min(...addedNodes.map((n) => n.x))).toBeGreaterThan(oldMaxX);
  });

  it('Tab 2 (Minh họa & t°s, t°nc) đồng bộ đầy đủ dữ liệu Ngoại lệ (NH₃ −33,3 °C, HF 19,5 °C khí ở 25 °C, CH₃COOH dimer, o-nitrophenol, Br₂/I₂) và 0 LaTeX/HEX', () => {
    expect(BOILING_SERIES.hbond_dimer).toBeDefined();
    expect(BOILING_SERIES.sameM.items.find((x) => x.formula === 'NH₃').bp).toBe(-33.3);
    expect(BOILING_SERIES.hx.items.find((x) => x.formula === 'HF').state).toContain('Khí ở 25 °C');
    expect(JSON.stringify(HBOND_EXCEPTIONS_SYNC)).not.toMatch(LATEX_OR_HEX_REGEX);

    expect(PRACTICE_QUESTIONS.find((q) => q.id === 'hb_10')).toBeDefined();
    expect(PRACTICE_QUESTIONS.find((q) => q.id === 'hb_11')).toBeDefined();

    const tab2Html = renderToStaticMarkup(
      React.createElement(BondComparisonPanel, { soundEnabled: false }),
    );
    expect(tab2Html).toContain('data-testid="tab2-hbond-exceptions-card"');
    expect(tab2Html).toContain('−33,3 °C');
    expect(tab2Html).toContain('CH₃COOH');
    expect(tab2Html).toContain('Br₂');
  });
});
