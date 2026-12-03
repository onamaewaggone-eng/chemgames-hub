import { describe, it, expect } from 'vitest';
import {
  DATA_HYBRIDIZATION,
  HYB_FILTER_TREE,
  VSEPR_GEOM_OPTIONS,
  VSEPR_BOND_OPTIONS,
  VSEPR_SP3_COMPARISON,
  VSEPR_QUICK_TABLE,
} from '../data/hybridizationData';
import { findLessonById } from '../data/curriculumKNTT';
import { clampZoom, clientToSvgPoint } from '../components/shared/ZoomableSvg';

const ALL_SUB_IDS = new Set(HYB_FILTER_TREE.flatMap((g) => g.children.map((c) => c.id)));
const LATEX_OR_RAW_SUB_REGEX = /(\$|\\frac|\\sigma|\\pi|_{|\^{|_[0-9a-zA-Z]|\^[0-9a-zA-Z])/;
const HEX_COLOR_REGEX = /#[0-9a-fA-F]{3,8}\b/;

describe('DATA_HYBRIDIZATION & Vector Zoom/Pan utilities', () => {
  it('không trùng ID, ánh xạ chuẩn bài học KNTT, 100% Unicode (0 LaTeX) và không nhúng màu CSS/HEX trong data', () => {
    expect(DATA_HYBRIDIZATION.length).toBeGreaterThanOrEqual(50);

    const ids = new Set();
    for (const item of DATA_HYBRIDIZATION) {
      expect(ids.has(item.id), `Duplicate ID: ${item.id}`).toBe(false);
      ids.add(item.id);

      expect(item.gameId).toBe('hybridization');
      expect(item.grade).toBe(10);
      expect(findLessonById(item.lesson), `Invalid lesson ${item.lesson} on ${item.id}`).toBeTruthy();
      expect(ALL_SUB_IDS.has(item.subCategory), `Invalid subCategory ${item.subCategory} on ${item.id}`).toBe(true);

      const userFacingTexts = [
        item.title,
        item.formula,
        item.bondName,
        item.prompt,
        item.coreExplanation,
        item.misconception,
        item.causalReason,
        item.config,
        item.targetHyb,
        item.targetAngle,
        item.targetGeom,
        item.hyb,
        item.geom,
        item.bonds,
        item.angle,
        item.atom1?.config,
        item.atom2?.config,
        ...(item.stepByStepHint || []),
      ]
        .filter(Boolean)
        .join(' | ');
      expect(
        LATEX_OR_RAW_SUB_REGEX.test(userFacingTexts),
        `Found LaTeX/raw subscript in ${item.id}: ${userFacingTexts}`,
      ).toBe(false);
      expect(HEX_COLOR_REGEX.test(JSON.stringify(item)), `Found HEX color in pure chemistry data ${item.id}`).toBe(false);
    }
  });

  it('mọi câu Đếm liên kết σ – π đều có số σ và π khớp tuyệt đối với đồ thị svgBonds', () => {
    const sigmaPiItems = DATA_HYBRIDIZATION.filter((it) => it.mode === 'sigmapi');
    expect(sigmaPiItems.length).toBeGreaterThanOrEqual(10);

    for (const item of sigmaPiItems) {
      const nodeIds = new Set(item.svgNodes.map((n) => n.id));
      let calcSigma = 0;
      let calcPi = 0;
      for (const [a, b, order] of item.svgBonds) {
        expect(nodeIds.has(a), `Missing node ${a} in ${item.id}`).toBe(true);
        expect(nodeIds.has(b), `Missing node ${b} in ${item.id}`).toBe(true);
        expect(order).toBeGreaterThanOrEqual(1);
        expect(order).toBeLessThanOrEqual(3);
        calcSigma += 1;
        calcPi += order - 1;
      }
      expect(calcSigma, `Sigma mismatch on ${item.formula}`).toBe(item.sigma);
      expect(calcPi, `Pi mismatch on ${item.formula}`).toBe(item.pi);
    }
  });

  it('mọi câu Máy xay lai hóa đều khớp bảo toàn 4 AO hóa trị (1s + 3p), kiểu lai hóa và góc chuẩn', () => {
    const blenderItems = DATA_HYBRIDIZATION.filter((it) => it.mode === 'blender');
    expect(blenderItems.length).toBeGreaterThanOrEqual(13);

    for (const item of blenderItems) {
      expect(item.reqS).toBe(1);
      expect([1, 2, 3]).toContain(item.reqP);
      const expectedHyb = item.reqP === 1 ? 'sp' : item.reqP === 2 ? 'sp²' : 'sp³';
      expect(item.targetHyb, `Hybridization mismatch on ${item.id}`).toBe(expectedHyb);
      expect(item.molKey, `Missing molKey for Tab 2 on ${item.id}`).toBeTruthy();
    }
  });

  it('mọi câu VSEPR (gồm CO₂, BeCl₂, C₂H₂, BF₃, C₂H₄, HCHO, SO₂, CH₄, NH₃, H₂O, NH₄⁺) khớp SN, lai hóa, góc và tùy chọn UI', () => {
    const vseprItems = DATA_HYBRIDIZATION.filter((it) => it.mode === 'vsepr');
    const formulas = vseprItems.map((it) => it.formula);
    for (const mustHave of ['CO₂', 'BeCl₂', 'C₂H₂', 'BF₃', 'C₂H₄', 'HCHO', 'SO₂', 'CH₄', 'NH₃', 'H₂O', 'NH₄⁺']) {
      expect(formulas, `Missing VSEPR molecule ${mustHave}`).toContain(mustHave);
    }

    for (const item of vseprItems) {
      const sn = item.bondDomains + item.lonePairs;
      const expectedHyb = sn === 2 ? 'sp' : sn === 3 ? 'sp²' : 'sp³';
      expect(item.hyb, `SN -> hyb mismatch on ${item.formula}`).toBe(expectedHyb);
      expect(VSEPR_GEOM_OPTIONS, `Geom option missing for ${item.formula}`).toContain(item.geom);
      expect(VSEPR_BOND_OPTIONS, `Bonds option missing for ${item.formula}`).toContain(item.bonds);
      expect(item.geom).toContain(item.angle);
    }

    expect(VSEPR_SP3_COMPARISON.map((x) => x.formula)).toEqual(['CH₄', 'NH₃', 'H₂O']);
    expect(VSEPR_QUICK_TABLE.length).toBe(6);
  });

  it('có đầy đủ trường misconception (tối thiểu 8 câu trọng tâm) và đủ bài liên kết ba 2.5D (N₂, C₂H₂)', () => {
    const withMisconception = DATA_HYBRIDIZATION.filter(
      (it) => typeof it.misconception === 'string' && it.misconception.trim().length > 20,
    );
    expect(withMisconception.length).toBeGreaterThanOrEqual(15);

    const tripleItems = DATA_HYBRIDIZATION.filter(
      (it) => it.mode === 'collision' && it.bondOrderType === 'triple',
    );
    expect(tripleItems.map((x) => x.formula)).toEqual(expect.arrayContaining(['N₂', 'C₂H₂']));
  });

  it('clientToSvgPoint & clampZoom quy đổi chính xác tọa độ chuột khi SVG đang Zoom 200% và Pan dịch chuyển', () => {
    expect(clampZoom(0.2)).toBe(0.5);
    expect(clampZoom(3.4)).toBe(2.5);
    expect(clampZoom(1.8)).toBe(1.8);

    // Giả lập khung SVG rộng 600×400 px trên màn hình tại (left=100, top=50), đang zoom 200% (viewBox: 80 40 300 200)
    const mockSvg = {
      getBoundingClientRect: () => ({ left: 100, top: 50, width: 600, height: 400 }),
      viewBox: { baseVal: { x: 80, y: 40, width: 300, height: 200 } },
    };
    // Bấm chính giữa khung màn hình (clientX = 400, clientY = 250) -> tâm viewBox (80 + 150 = 230, 40 + 100 = 140)
    const pt = clientToSvgPoint(mockSvg, 400, 250);
    expect(pt.x).toBeCloseTo(230, 5);
    expect(pt.y).toBeCloseTo(140, 5);
  });
});
