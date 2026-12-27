// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, afterEach } from 'vitest';
import { render, fireEvent, cleanup } from '@testing-library/react';
import { ALL_DATA } from '../data';
import { HX_BOND_ENERGIES, HX_BOND_ACID_SERIES } from '../data/hk2Ch7HalogenData';
import LabGame from '../components/games/LabGame';
import HalogenInteractiveLabPanel from '../components/games/HalogenInteractiveLabPanel';
import HalogenTheoryFourStep from '../components/games/HalogenTheoryFourStep';

afterEach(() => {
  cleanup();
});

const getLabById = (id) => ALL_DATA.filter((it) => it.id === id);

describe('Phần 3 — Lab Nhận biết & Mô phỏng Halogen lớp 10 (3.1–3.8)', () => {
  it('3.1a & 3.8: lab_10_11 vẽ 2 lớp rõ rệt (NaBr cam/nâu đỏ, NaI tím, lớp nước không màu cả 3 ống)', () => {
    const items = getLabById('lab_10_11');
    const { getByTestId, container } = render(
      React.createElement(LabGame, {
        items,
        onScore: () => {},
        soundEnabled: false,
        teacherMode: true,
        isTeacher: true,
        globalStreak: 0,
        gradeFilter: '10',
      }),
    );

    // Chọn đúng thuốc thử & đủ 3 thẻ hiện tượng để kích hoạt phản ứng
    fireEvent.click(getByTestId('lab-reagent-Nước Cl₂ + Hexane (C₆H₁₄)'));
    fireEvent.click(getByTestId('lab-phenom-card-0-0'));
    fireEvent.click(getByTestId('lab-phenom-card-1-1'));
    fireEvent.click(getByTestId('lab-phenom-card-2-2'));
    fireEvent.click(getByTestId('lab-check-btn'));

    const twoLayers = container.querySelectorAll('[data-visual-kind="two-layer"]');
    expect(twoLayers).toHaveLength(3);

    const hexaneNaBr = container.querySelector('[data-testid="tube-layer-hexane-NaBr__aq_"]');
    const hexaneNaI = container.querySelector('[data-testid="tube-layer-hexane-NaI__aq_"]');
    const waterLayers = container.querySelectorAll('[data-testid^="tube-layer-water-"]');
    expect(hexaneNaBr?.getAttribute('fill')).toBe('#EA580C');
    expect(hexaneNaI?.getAttribute('fill')).toBe('#9333EA');
    expect(waterLayers).toHaveLength(3);
    waterLayers.forEach((w) => expect(w.getAttribute('fill')).toBe('#EEF6FB'));
  });

  it('3.1b & 3.8: lab_10_9 vẽ giấy quỳ nhúng dung dịch giữ màu thật (Nước Cl₂ đỏ rồi mất màu, HCl đỏ bền)', () => {
    const items = getLabById('lab_10_9');
    const { getByTestId, container } = render(
      React.createElement(LabGame, {
        items,
        onScore: () => {},
        soundEnabled: false,
        teacherMode: true,
        isTeacher: true,
        globalStreak: 0,
        gradeFilter: '10',
      }),
    );

    fireEvent.click(getByTestId('lab-reagent-Giấy quỳ tím'));
    fireEvent.click(getByTestId('lab-phenom-card-0-0'));
    fireEvent.click(getByTestId('lab-phenom-card-1-1'));
    fireEvent.click(getByTestId('lab-phenom-card-2-2'));
    fireEvent.click(getByTestId('lab-check-btn'));

    expect(container.querySelectorAll('[data-visual-kind="paper-strip"]')).toHaveLength(3);
    expect(getByTestId('lab-replay-btn')).toBeTruthy();

    // Dung dịch giữ màu thật (HCl không màu #EEF6FB, không bị nhuộm đỏ theo quỳ)
    expect(getByTestId('tube-liquid-HCl').getAttribute('fill')).toBe('#EEF6FB');
    expect(getByTestId('paper-stages-HCl').textContent).toContain('Đỏ bền');
    expect(getByTestId('paper-stages-N__c_Cl_').textContent).toContain('Đỏ');
    expect(getByTestId('paper-stages-N__c_Cl_').textContent).toContain('Mất màu');
  });

  it('3.1c & 3.3: lab_10_12 vẽ bình khí Cl₂ treo giấy và KHÔNG có chế độ Lọ mất nhãn', () => {
    const items = getLabById('lab_10_12');
    const { queryByTestId, container } = render(
      React.createElement(LabGame, {
        items,
        onScore: () => {},
        soundEnabled: false,
        teacherMode: true,
        isTeacher: true,
        globalStreak: 0,
        gradeFilter: '10',
      }),
    );

    expect(queryByTestId('lab-mode-blind')).toBeNull();
    expect(container.querySelectorAll('[data-visual-kind="gas-jar"]')).toHaveLength(3);
  });

  it('3.3 & 3.8: Chế độ "Lọ mất nhãn" không lộ tên chất trong DOM phần ống nghiệm trước khi Kiểm tra', () => {
    const items = getLabById('lab_10_1');
    const { getByTestId } = render(
      React.createElement(LabGame, {
        items,
        onScore: () => {},
        soundEnabled: false,
        teacherMode: false,
        isTeacher: false,
        globalStreak: 0,
        gradeFilter: '10',
      }),
    );

    fireEvent.click(getByTestId('lab-mode-blind'));

    const tubesArea = getByTestId('lab-tubes-area');
    const beforeHtml = tubesArea.innerHTML;
    for (const forbidden of ['NaF', 'NaCl', 'NaI', 'AgF', 'AgCl', 'AgI']) {
      expect(beforeHtml).not.toContain(forbidden);
    }

    // Chọn sai thuốc thử -> báo câu chuẩn, không tự bịa hiện tượng
    fireEvent.click(getByTestId('lab-reagent-Quỳ tím'));
    fireEvent.click(getByTestId('lab-blind-drop-btn'));
    expect(getByTestId('lab-blind-drop-msg').textContent).toContain(
      'Thuốc thử này chưa phân biệt được các ống, thử chất khác',
    );

    // Chọn đúng thuốc thử -> nhỏ thuốc thử hiện tượng xảy ra nhưng ống nghiệm VẪN không lộ tên chất
    fireEvent.click(getByTestId('lab-reagent-Dung dịch AgNO₃'));
    fireEvent.click(getByTestId('lab-blind-drop-btn'));
    const afterDropHtml = getByTestId('lab-tubes-area').innerHTML;
    for (const forbidden of ['NaF', 'NaCl', 'NaI', 'AgF', 'AgCl', 'AgI']) {
      expect(afterDropHtml).not.toContain(forbidden);
    }

    // Chọn chất cho X, Y, Z rồi bấm Kiểm tra -> hiện tên chất và giải thích
    fireEvent.click(getByTestId('blind-assign-X-NaF'));
    fireEvent.click(getByTestId('blind-assign-Y-NaCl'));
    fireEvent.click(getByTestId('blind-assign-Z-NaI'));
    fireEvent.click(getByTestId('lab-blind-check-btn'));

    const afterCheckText = getByTestId('lab-tubes-area').textContent;
    expect(afterCheckText).toContain('NaF');
    expect(afterCheckText).toContain('NaCl');
    expect(afterCheckText).toContain('NaI');
    expect(getByTestId('lab-feedback')).toBeTruthy();
  });

  it('3.4: Trạm 1 bật Hexane có 2 bước; sau khi bấm "Lắc và để yên", lớp nước nhạt gần không màu', () => {
    const { getByTestId } = render(
      React.createElement(HalogenInteractiveLabPanel, { soundEnabled: false }),
    );

    // Mặc định là Cl₂ + NaBr
    fireEvent.click(getByTestId('ch7-toggle-hexane'));
    fireEvent.click(getByTestId('ch7-run-exp-btn'));

    // Trước khi lắc: lớp hexane trên trong (#F8FAFC), nước dưới còn màu bromine (#FDBA74)
    expect(getByTestId('ch7-st1-hexane-rect').getAttribute('fill')).toBe('#F8FAFC');
    expect(getByTestId('ch7-st1-water-rect').getAttribute('fill')).toBe('#FDBA74');

    // Sau khi bấm "Lắc và để yên": Br₂ chuyển lên lớp hexane (#EA580C), nước dưới không màu (#EEF6FB)
    fireEvent.click(getByTestId('ch7-st1-shake-hexane'));
    expect(getByTestId('ch7-st1-hexane-rect').getAttribute('fill')).toBe('#EA580C');
    expect(getByTestId('ch7-st1-water-rect').getAttribute('fill')).toBe('#EEF6FB');
  });

  it('3.5 & 3.8: Trạm 2 lúc mới mở không lộ nhãn số oxi hóa sản phẩm; NaF dùng cốc nhựa; chạy đủ 4 hiện tổng kết', () => {
    const { getByTestId, queryByTestId } = render(
      React.createElement(HalogenInteractiveLabPanel, { soundEnabled: false }),
    );

    fireEvent.click(getByTestId('ch7-station-2'));

    // Không có nhãn số oxi hóa sản phẩm trên các ống hay thang khử trước khi chạy
    expect(getByTestId('ch7-st2-ox-badge-naf').textContent).toBe('S: ?');
    expect(getByTestId('ch7-st2-ox-badge-nabr').textContent).toBe('S: ?');
    expect(getByTestId('ch7-st2-ox-badge-nai').textContent).toBe('S: ?');
    const ladderBefore = getByTestId('ch7-sulfur-ladder').textContent;
    expect(ladderBefore).not.toContain('+6');
    expect(ladderBefore).not.toContain('+4');
    expect(ladderBefore).not.toContain('-2');
    expect(ladderBefore).not.toContain('NaBr');
    expect(ladderBefore).not.toContain('NaI');
    expect(queryByTestId('ch7-st2-summary')).toBeNull();

    // NaF vẽ cốc nhựa + cảnh báo HF ăn mòn thủy tinh
    expect(getByTestId('ch7-st2-plastic-beaker').textContent).toContain('HF ăn mòn thủy tinh');

    // Chạy riêng NaBr -> chỉ lộ +4 và NaBr
    fireEvent.click(getByTestId('ch7-st2-heat-nabr'));
    expect(getByTestId('ch7-st2-ox-badge-nabr').textContent).toContain('+4');
    expect(getByTestId('ch7-st2-ox-badge-nai').textContent).toBe('S: ?');

    // Chạy cả 4 muối -> hiện tổng kết tính khử tăng dần từ F⁻ đến I⁻
    fireEvent.click(getByTestId('ch7-st2-heat-all'));
    expect(getByTestId('ch7-st2-summary').textContent).toContain('Tính khử tăng dần từ F⁻ đến I⁻');
  });

  it('3.6 & 3.8: Lý thuyết và Trạm 3 dùng duy nhất bộ năng lượng liên kết H–X: 565, 432, 366, 297', () => {
    expect(HX_BOND_ENERGIES).toEqual({ HF: 565, HCl: 432, HBr: 366, HI: 297 });
    expect(HX_BOND_ACID_SERIES.map((m) => m.bondEnergyKj)).toEqual([565, 432, 366, 297]);

    const { getByTestId } = render(
      React.createElement(HalogenTheoryFourStep, { soundEnabled: false }),
    );
    fireEvent.click(getByTestId('ch7-branch-b'));
    const ebText = getByTestId('ch7-theory-hx-eb-list').textContent;
    expect(ebText).toContain('565');
    expect(ebText).toContain('432');
    expect(ebText).toContain('366');
    expect(ebText).toContain('297');
    expect(ebText).not.toContain('427');
    expect(ebText).not.toContain('431');
    expect(ebText).not.toContain('363');
    expect(ebText).not.toContain('295');
  });

  it('3.8: Thí nghiệm khối lớp khác (lớp 11/12) vẫn hiển thị ống nghiệm cổ điển bình thường', () => {
    const otherLabs = ALL_DATA.filter((it) => it.gameId === 'lab' && it.grade !== 10);
    expect(otherLabs.length).toBeGreaterThan(0);

    const { queryByTestId, container } = render(
      React.createElement(LabGame, {
        items: [otherLabs[0]],
        onScore: () => {},
        soundEnabled: false,
        teacherMode: false,
        globalStreak: 0,
        gradeFilter: String(otherLabs[0].grade),
      }),
    );

    expect(queryByTestId('lab-mode-blind')).toBeNull();
    expect(container.querySelectorAll('svg[role="img"]').length).toBe(otherLabs[0].tubes.length);
  });
});
