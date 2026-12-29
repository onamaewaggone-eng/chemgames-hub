// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, afterEach } from 'vitest';
import { render, fireEvent, cleanup } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';

import {
  IR_GROUPS,
  IR_BAND_DEFS,
  IR_OVERLAY_ZONES,
  IR_CHEAT_SHEET_ROWS,
  IR_LAB_SPECTRA,
  IR_STEP2_SPECTRA,
  IR_LEVEL1_QUESTIONS,
  IR_LEVEL2_QUESTIONS,
  IR_LEVEL3_QUESTIONS,
  evaluateIRTransmittance,
  buildIRCurvePath,
  classifyIRChecklist,
} from '../data/irSpectrumLabData';
import IRSpectrumLabPanel from '../components/games/IRSpectrumLabPanel';
import IRGame from '../components/games/IRGame';
import { ALL_DATA } from '../data';

const LATEX_RE = /\\frac|\\rightarrow|\\text|\$(?!\{)[^$\n]+\$/;

afterEach(() => {
  cleanup();
});

describe('Đọc Phổ IR – Lưỡi · Kiếm · Răng (Data & Spectrum Engine)', () => {
  it('có đủ 6 nhóm chức, 6 chất đại diện Bước 2, 3 ngân hàng Level 1–3, 0% LaTeX và đường phổ %T mượt', () => {
    expect(IR_GROUPS.map((g) => g.id)).toEqual(['alcohol', 'amine', 'acid', 'aldehyde', 'ketone', 'ester']);
    expect(IR_OVERLAY_ZONES.map((z) => z.id)).toEqual(['tongue', 'teeth', 'sword1', 'sword2']);
    expect(Object.keys(IR_BAND_DEFS)).toHaveLength(6);
    expect(IR_CHEAT_SHEET_ROWS).toHaveLength(6);
    expect(IR_STEP2_SPECTRA).toHaveLength(6);
    expect(IR_LEVEL1_QUESTIONS.length).toBeGreaterThanOrEqual(6);
    expect(IR_LEVEL2_QUESTIONS.length).toBeGreaterThanOrEqual(6);
    expect(IR_LEVEL3_QUESTIONS.length).toBeGreaterThanOrEqual(6);

    const formulas = IR_STEP2_SPECTRA.map((s) => s.formula);
    for (const f of ['CH₃CH₂OH', 'CH₃CH₂CH₂NH₂', 'CH₃COOH', 'CH₃CH₂CHO', 'CH₃COCH₃', 'CH₃COOC₂H₅']) {
      expect(formulas, `Thiếu chất đại diện ${f}`).toContain(f);
    }

    expect(JSON.stringify(IR_LAB_SPECTRA)).not.toMatch(LATEX_RE);
    expect(JSON.stringify(IR_LEVEL1_QUESTIONS)).not.toMatch(LATEX_RE);
    expect(JSON.stringify(IR_LEVEL2_QUESTIONS)).not.toMatch(LATEX_RE);
    expect(JSON.stringify(IR_LEVEL3_QUESTIONS)).not.toMatch(LATEX_RE);

    // Ethanol: có Lưỡi O–H sâu ở 3340, phẳng ở 1720
    const ethanol = IR_LAB_SPECTRA.find((s) => s.id === 'ir_lab_ethanol');
    expect(evaluateIRTransmittance(ethanol, 3340)).toBeLessThan(35);
    expect(evaluateIRTransmittance(ethanol, 1720)).toBeGreaterThan(88);

    // Acetone: phẳng ở 3340, bẫy C–H ở 2930, Kiếm C=O ở 1715
    const acetone = IR_LAB_SPECTRA.find((s) => s.id === 'ir_lab_acetone');
    expect(evaluateIRTransmittance(acetone, 3340)).toBeGreaterThan(88);
    expect(evaluateIRTransmittance(acetone, 2930)).toBeLessThan(40);
    expect(evaluateIRTransmittance(acetone, 1715)).toBeLessThan(20);

    // Ethyl acetate: song kiếm 1742 & 1240
    const ester = IR_LAB_SPECTRA.find((s) => s.id === 'ir_lab_ethyl_acetate');
    expect(evaluateIRTransmittance(ester, 1742)).toBeLessThan(20);
    expect(evaluateIRTransmittance(ester, 1240)).toBeLessThan(22);

    const pathStr = buildIRCurvePath(ethanol, (w) => 56 + ((4000 - w) / 3500) * 742, (t) => 48 + ((100 - t) / 100) * 204);
    expect(pathStr.startsWith('M ')).toBe(true);
    expect(pathStr.split(' L ').length).toBeGreaterThan(600);
  });

  it('classifyIRChecklist phân loại chính xác toàn bộ 6 loại chất hữu cơ', () => {
    expect(classifyIRChecklist({ tongue: true, teeth: false, sword1: false, sword2: false }).groupId).toBe('alcohol');
    expect(classifyIRChecklist({ tongue: false, teeth: true, sword1: false, sword2: false }).groupId).toBe('amine');
    expect(classifyIRChecklist({ tongue: true, teeth: false, sword1: true, sword2: false }).groupId).toBe('acid');
    expect(classifyIRChecklist({ tongue: false, teeth: true, sword1: true, sword2: false }).groupId).toBe('aldehyde');
    expect(classifyIRChecklist({ tongue: false, teeth: false, sword1: true, sword2: false }).groupId).toBe('ketone');
    expect(classifyIRChecklist({ tongue: false, teeth: false, sword1: true, sword2: true }).groupId).toBe('ester');
  });
});

describe('Đọc Phổ IR – Lộ trình 4 bước sư phạm (1 → 2 → 3 → 4)', () => {
  it('Bước 1 (Lý thuyết + 4 Mini-SVG + Bảng 6 nhóm) & Bước 2 (Wizard độc quyền từng dải, nhãn trên 100%T, Combo tự tick)', () => {
    const { getByTestId, queryByTestId } = render(
      React.createElement(IRSpectrumLabPanel, { soundEnabled: false }),
    );

    // Mặc định mở Bước 1
    expect(getByTestId('ir-panel-step1')).toBeTruthy();
    expect(getByTestId('ir-lab-mantra').textContent).toContain('Tìm Lưỡi, Tìm Kiếm, Đếm Răng');
    expect(getByTestId('ir-mini-svg-tongue')).toBeTruthy();
    expect(getByTestId('ir-mini-svg-sword1')).toBeTruthy();
    expect(getByTestId('ir-mini-svg-teeth')).toBeTruthy();
    expect(getByTestId('ir-mini-svg-sword2')).toBeTruthy();
    expect(getByTestId('ir-lab-cheatsheet').textContent).toContain('Ketone keo kiệt');

    // Bảng tóm tắt 6 loại chất tương tác: mặc định đóng tất cả, click hàng mở phổ SVG highlight đúng màu & click lại thu gọn
    expect(queryByTestId('ir-cheat-expand-ester')).toBeNull();
    fireEvent.click(getByTestId('ir-cheat-row-ester'));
    const esterExpand = getByTestId('ir-cheat-expand-ester');
    expect(esterExpand.textContent).toContain('CH₃COOC₂H₅');
    expect(esterExpand.textContent).toContain('Cách nhận ra');
    expect(getByTestId('ir-svg-band-sword1')).toBeTruthy();
    expect(getByTestId('ir-svg-band-sword2')).toBeTruthy();
    // Click lại hàng đang mở -> thu gọn
    fireEvent.click(getByTestId('ir-cheat-row-ester'));
    expect(queryByTestId('ir-cheat-expand-ester')).toBeNull();
    // Click hàng khác (Aldehyde) -> mở ví dụ Propanal (CH₃CH₂CHO) + highlight C=O & 2 răng thỏ
    fireEvent.click(getByTestId('ir-cheat-row-aldehyde'));
    expect(getByTestId('ir-cheat-expand-aldehyde').textContent).toContain('CH₃CH₂CHO');
    expect(getByTestId('ir-svg-band-sword1')).toBeTruthy();
    expect(getByTestId('ir-svg-band-teeth_cho')).toBeTruthy();
    fireEvent.click(getByTestId('ir-cheat-row-aldehyde'));
    expect(queryByTestId('ir-cheat-expand-aldehyde')).toBeNull();

    // Chuyển sang Bước 2 (Từng bước giải bài toán) -> mặc định Ethanol Bước 1
    fireEvent.click(getByTestId('ir-subtab-2'));
    expect(getByTestId('ir-panel-step2')).toBeTruthy();
    expect(getByTestId('ir-fingerprint-pill')).toBeTruthy();

    // Dải độc quyền Bước 1 của Ethanol: chỉ có tongue_alc, KHÔNG có sword1; nhãn nằm trên 100%T (y < 48)
    const badge1 = getByTestId('ir-band-badge-tongue_alc');
    expect(Number(badge1.getAttribute('y'))).toBeLessThan(48);
    expect(queryByTestId('ir-svg-band-sword1')).toBeNull();

    // Sang Bước 2 của Ethanol: chuyển độc quyền sang sword1, tắt tongue_alc
    fireEvent.click(getByTestId('ir-wizard-next'));
    expect(getByTestId('ir-svg-band-sword1')).toBeTruthy();
    expect(queryByTestId('ir-svg-band-tongue_alc')).toBeNull();

    // Đổi sang Ethyl acetate -> Bước 3 tự tick cả sword1 & sword2 trên thanh Combo
    fireEvent.click(getByTestId('ir-step2-sub-ir_lab_ethyl_acetate'));
    fireEvent.click(getByTestId('ir-wizard-step-3'));
    expect(getByTestId('ir-svg-band-sword2')).toBeTruthy();
    expect(getByTestId('ir-wizard-combo-sword1').textContent).toContain('✓');
    expect(getByTestId('ir-wizard-combo-sword2').textContent).toContain('✓');
  });

  it('Bước 3 (3 Phòng né bẫy) & Bước 4 (3 Level: Gợi ý L1, Bẫy C–H L2, CTPT→CTCT L3) + tích hợp IRGame.jsx (7 tab thống nhất)', () => {
    const irItems = ALL_DATA.filter((x) => x.gameId === 'ir');
    const { getByTestId, queryByTestId } = render(
      React.createElement(IRGame, {
        items: irItems,
        onScore: () => {},
        soundEnabled: false,
        teacherMode: true,
        isTeacher: true,
        globalStreak: 0,
        onResetFilter: () => {},
      }),
    );

    // Thanh 7 tab thống nhất
    expect(getByTestId('ir-main-tabs')).toBeTruthy();
    expect(getByTestId('ir-tab-theory')).toBeTruthy();
    expect(getByTestId('ir-tab-steps')).toBeTruthy();
    expect(getByTestId('ir-tab-traps')).toBeTruthy();
    expect(getByTestId('ir-tab-practice')).toBeTruthy();
    expect(getByTestId('ir-tab-sim-0')).toBeTruthy();
    expect(getByTestId('ir-tab-sim-1')).toBeTruthy();
    expect(getByTestId('ir-tab-sim-2')).toBeTruthy();
    expect(getByTestId('ir-spectrum-lab-panel')).toBeTruthy();

    // Tab 2: Từng bước có đủ cả 8 phổ mẫu (gồm cả Diethylamine và Butanone)
    fireEvent.click(getByTestId('ir-tab-steps'));
    expect(getByTestId('ir-step2-sub-ir_lab_diethylamine')).toBeTruthy();
    expect(getByTestId('ir-step2-sub-ir_lab_butanone')).toBeTruthy();

    // Tab 3: kiểm tra cả 3 Phòng né bẫy
    fireEvent.click(getByTestId('ir-tab-traps'));
    expect(getByTestId('ir-trap-room-1')).toBeTruthy();
    expect(getByTestId('ir-svg-fingerprint-mask')).toBeTruthy();
    fireEvent.click(getByTestId('ir-trap1-mask-btn'));
    expect(queryByTestId('ir-svg-fingerprint-mask')).toBeNull();

    fireEvent.click(getByTestId('ir-trap-tab-2'));
    expect(getByTestId('ir-trap-room-2')).toBeTruthy();
    expect(getByTestId('ir-lab-ch-trap-highlight')).toBeTruthy();

    fireEvent.click(getByTestId('ir-trap-tab-3'));
    expect(getByTestId('ir-trap-room-3')).toBeTruthy();
    fireEvent.click(getByTestId('ir-trap3-arena-ohnh'));
    fireEvent.click(getByTestId('ir-trap3-pick-ir_lab_propylamine'));
    expect(getByTestId('ir-svg-band-teeth_nh')).toBeTruthy();

    // Tab 4: Bài tập -> mặc định Câu theo đề thi, có nút QuickCustomQuestionBar
    fireEvent.click(getByTestId('ir-tab-practice'));
    expect(getByTestId('ir-practice-sub-exam')).toBeTruthy();
    expect(getByTestId('quick-custom-open-btn')).toBeTruthy();

    // Chuyển sang Luyện nhanh 3 mức (22 câu)
    fireEvent.click(getByTestId('ir-practice-sub-lab'));
    expect(getByTestId('ir-panel-step4')).toBeTruthy();
    // Điểm ẩn khi FEATURES.scoring = false
    expect(queryByTestId('ir-practice-score')).toBeNull();
    // Level 1: câu hỏi không lộ dấu hiệu, bấm Gợi ý bật overlay & trả lời đúng câu 1 (Alcohol)
    expect(getByTestId('ir-practice-prompt').textContent).toBe('Phổ này thuộc loại chất nào?');
    fireEvent.click(getByTestId('ir-l1-hint-btn'));
    expect(getByTestId('ir-l1-hint-box')).toBeTruthy();
    expect(getByTestId('ir-svg-band-tongue_alc')).toBeTruthy();
    fireEvent.click(getByTestId('ir-l1-opt-alcohol'));
    expect(getByTestId('ir-practice-feedback').textContent).toContain('Chính xác');

    // Level 2: câu 1 là Butanone (bẫy C–H sâu) -> chọn nhầm Alcohol kích hoạt khoanh đỏ Bẫy C–H
    fireEvent.click(getByTestId('ir-level-btn-2'));
    fireEvent.click(getByTestId('ir-l2-opt-alcohol'));
    expect(getByTestId('ir-l2-ch-trap-banner')).toBeTruthy();
    expect(getByTestId('ir-lab-ch-trap-highlight')).toBeTruthy();

    // Level 3: mặc định không giới hạn tim/giờ khi GV chưa bật hẹn giờ; KHÔNG bật sẵn overlay; CTPT C₃H₆O -> chọn CH₃COCH₃
    fireEvent.click(getByTestId('ir-level-btn-3'));
    expect(queryByTestId('ir-l3-timer')).toBeNull();
    expect(queryByTestId('ir-l3-hearts')).toBeNull();
    expect(getByTestId('ir-l3-ctpt').textContent).toContain('C₃H₆O');
    expect(queryByTestId('ir-svg-band-sword1')).toBeNull();
    fireEvent.click(getByTestId('ir-l3-opt-ch3coch3'));
    expect(getByTestId('ir-practice-feedback').textContent).toContain('Chính xác');

    // Quay lại Câu theo đề thi hoạt động bình thường
    fireEvent.click(getByTestId('ir-practice-sub-exam'));
    expect(queryByTestId('ir-spectrum-lab-panel')).toBeNull();

    // 0% LaTeX trong SSR
    const ssrHtml = renderToStaticMarkup(
      React.createElement(IRSpectrumLabPanel, { soundEnabled: false }),
    );
    expect(ssrHtml).not.toMatch(LATEX_RE);
  });

  it('chấm đỏ trên SVG dùng createSVGPoint + getScreenCTM().inverse() bám khít con trỏ và clamp trong [PAD_L, SVG_W - PAD_R]', () => {
    const { getByTestId } = render(
      React.createElement(IRSpectrumLabPanel, { soundEnabled: false }),
    );

    // Mở Bước 2 để hiển thị đồ thị SVG
    fireEvent.click(getByTestId('ir-subtab-2'));
    const svgEl = getByTestId('ir-spectrum-svg');

    // Giả lập màn hình rộng có khoảng trống letterbox 2 bên (offsetX = 220px, scale = 0.9)
    svgEl.getScreenCTM = () => ({
      inverse: () => ({ a: 1 / 0.9, e: -220 / 0.9 }),
    });
    svgEl.createSVGPoint = () => ({
      x: 0,
      y: 0,
      matrixTransform(m) {
        return { x: this.x * m.a + m.e, y: this.y };
      },
    });

    // Di chuột tại clientX = 220 + 427 * 0.9 = 604.3 => svgP.x = 427 (giữa phổ, ~2250 cm⁻¹)
    fireEvent.pointerMove(svgEl, { clientX: 220 + 427 * 0.9, clientY: 150 });
    const circleMid = getByTestId('ir-lab-scrubber').querySelector('circle');
    expect(Math.abs(Number(circleMid.getAttribute('cx')) - 427)).toBeLessThan(1);

    // Di chuột vượt mép trái (svgP.x = 10 < PAD_L = 56) => clamp về 56 (4000 cm⁻¹)
    fireEvent.pointerMove(svgEl, { clientX: 220 + 10 * 0.9, clientY: 150 });
    const circleLeft = getByTestId('ir-lab-scrubber').querySelector('circle');
    expect(Number(circleLeft.getAttribute('cx'))).toBeCloseTo(56, 1);

    // Di chuột vượt mép phải (svgP.x = 815 > SVG_W - PAD_R = 798) => clamp về 798 (500 cm⁻¹)
    fireEvent.pointerMove(svgEl, { clientX: 220 + 815 * 0.9, clientY: 150 });
    const circleRight = getByTestId('ir-lab-scrubber').querySelector('circle');
    expect(Number(circleRight.getAttribute('cx'))).toBeCloseTo(798, 1);
  });

  it('ở màn hẹp (< 640px): dùng viewBox 440x330, 6 mốc trục ngang, nhãn dải HTML trên hình, ghi chú vân tay dưới hình và kéo đọc số sóng đúng', () => {
    const origMatchMedia = window.matchMedia;
    window.matchMedia = (query) => ({
      matches: /max-width:\s*639px/.test(query),
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
    });
    try {
      const { getByTestId } = render(
        React.createElement(IRSpectrumLabPanel, { soundEnabled: false }),
      );
      // Mở Bước 2 (Ethanol, có dải tongue_alc)
      fireEvent.click(getByTestId('ir-subtab-2'));
      const svgEl = getByTestId('ir-spectrum-svg');
      expect(svgEl.getAttribute('viewBox')).toBe('0 0 440 330');

      const xTickTexts = Array.from(svgEl.querySelectorAll('.ir-lab-axis-tick'))
        .map((el) => el.textContent)
        .filter((t) => Number(t) >= 500);
      expect(xTickTexts).toEqual(['4000', '3000', '2000', '1500', '1000', '500']);

      // Nhãn dải chuyển lên hàng HTML phía trên SVG
      const legend = getByTestId('ir-mobile-band-legend');
      expect(legend.textContent).toContain('Lưỡi O–H');
      expect(svgEl.querySelector('[data-testid="ir-band-badge-tongue_alc"]')).toBeNull();

      // Ghi chú vùng vân tay nằm ở HTML dưới SVG
      const notes = getByTestId('ir-mobile-fingerprint-notes');
      expect(notes.textContent).toContain('Vùng vân tay (< 1500 cm⁻¹)');

      // Kéo trên viewBox 440x330 tại giữa plot (padL=56, plotW=368 -> mid = 240 => 2250 cm⁻¹)
      svgEl.getScreenCTM = () => ({ inverse: () => ({ a: 1, e: 0 }) });
      svgEl.createSVGPoint = () => ({
        x: 0,
        y: 0,
        matrixTransform(m) {
          return { x: this.x * m.a + m.e, y: this.y };
        },
      });
      fireEvent.pointerMove(svgEl, { clientX: 240, clientY: 150 });
      expect(getByTestId('ir-lab-scrubber').textContent).toContain('2250 cm⁻¹');

      // Mở Bước 3 (Bẫy 1 có maskFingerprint): ghi chú bỏ qua vùng vân tay nằm dưới hình
      fireEvent.click(getByTestId('ir-subtab-3'));
      expect(getByTestId('ir-mobile-fingerprint-notes').textContent).toContain(
        'Bỏ qua vùng vân tay (trừ khi xem Kiếm 2 C–O ~1200)',
      );
    } finally {
      window.matchMedia = origMatchMedia;
    }
  });

  it('HDSD và bảng 6 loại chất không còn "học thần chú" và "Duy nhất 1 Kiếm"', () => {
    const ketoneRow = IR_CHEAT_SHEET_ROWS.find((r) => r.groupId === 'ketone');
    expect(ketoneRow.sword1).toContain('Chỉ 1 Kiếm');
    expect(ketoneRow.sword1).not.toContain('Duy nhất 1 Kiếm');

    const irItems = ALL_DATA.filter((x) => x.gameId === 'ir');
    const { container } = render(
      React.createElement(IRGame, {
        items: irItems,
        onScore: () => {},
        soundEnabled: false,
        teacherMode: true,
        isTeacher: true,
        globalStreak: 0,
        onResetFilter: () => {},
      }),
    );
    expect(container.textContent).toContain('học cách nhớ');
    expect(container.textContent).not.toContain('học thần chú');
  });
});
