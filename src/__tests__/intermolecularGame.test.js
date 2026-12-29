import { describe, it, expect } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  ALL_DATA,
  GAMES,
  DATA_GRADE_10,
  DATA_LEWIS,
  DATA_HYBRIDIZATION,
  DATA_INTERMOLECULAR,
} from '../data';
import IntermolecularGame, {
  IntermolecularTheoryPanel,
  evaluateIntermolecularAnswer,
  parseShortAnswerNumber,
} from '../components/games/IntermolecularGame';
import WorksheetPrintModal, { formatWorksheetQuestion } from '../components/WorksheetPrintModal';
import UserGuideModal from '../components/UserGuideModal';
import BondComparisonPanel from '../components/games/BondComparisonPanel';
import PhaseBreakDiagram, { PHASE_BREAK_KEYS } from '../components/shared/PhaseBreakDiagram';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const readText = (relPath) => readFileSync(resolve(ROOT, relPath), 'utf8');
const LATEX_RE = /\\frac|\\rightarrow|\\text|\$(?!\{)[^$\n]+\$/;

describe('PHẦN 1: Game 15 — IntermolecularGame & DATA_INTERMOLECULAR', () => {
  it('đăng ký đúng Game LK Hydrogen & van der Waals trong GAMES, ALL_DATA, có đủ 4 dạng bài và 0 LaTeX', () => {
    expect(GAMES.length).toBeGreaterThanOrEqual(16);
    const meta = GAMES.find((g) => g.id === 'intermolecular');
    expect(meta).toBeDefined();
    expect(meta.num).toBe(11);
    expect(meta.grades).toEqual([10]);

    const orders = DATA_INTERMOLECULAR.filter((x) => x.mode === 'order');
    const choices = DATA_INTERMOLECULAR.filter((x) => x.mode === 'choice');
    const tfs = DATA_INTERMOLECULAR.filter((x) => x.mode === 'true_false');
    const shorts = DATA_INTERMOLECULAR.filter((x) => x.mode === 'short_answer');

    expect(orders.length).toBeGreaterThanOrEqual(10);
    expect(choices.length).toBeGreaterThanOrEqual(15);
    expect(tfs.length).toBeGreaterThanOrEqual(6);
    expect(shorts.length).toBeGreaterThanOrEqual(8);

    // Đủ 4 dạng xuất hiện trong ALL_DATA (lọc các câu hidden: true)
    expect(ALL_DATA.filter((x) => x.gameId === 'intermolecular').length).toBe(
      DATA_INTERMOLECULAR.filter((x) => !x.hidden).length,
    );

    for (const stItem of tfs) {
      expect(stItem.statements).toHaveLength(4);
      expect(stItem.statements.map((s) => s.id)).toEqual(['a', 'b', 'c', 'd']);
    }

    for (const item of DATA_INTERMOLECULAR) {
      expect(item.grade).toBe(10);
      expect(item.chapterId).toBe('k10_c3');
      expect(item.lesson).toBe('k10_b11');
      expect(Number.isInteger(item.difficulty)).toBe(true);
      expect(JSON.stringify(item)).not.toMatch(LATEX_RE);
    }
  });

  it('evaluateIntermolecularAnswer chấm chính xác cả 4 dạng bài (Sắp xếp, Trắc nghiệm, Đúng/Sai 4 ý, Trả lời ngắn)', () => {
    // 1. Sắp xếp nhiệt độ sôi & nóng chảy (bẫy HCl < HBr < HF < HI)
    const mpTrap = DATA_INTERMOLECULAR.find((x) => x.id === 'inter_sort_04');
    expect(mpTrap.answer).toEqual(['HCl', 'HBr', 'HF', 'HI']);
    expect(evaluateIntermolecularAnswer(mpTrap, ['HCl', 'HBr', 'HF', 'HI']).ok).toBe(true);
    expect(evaluateIntermolecularAnswer(mpTrap, ['HCl', 'HBr', 'HI', 'HF']).ok).toBe(false);
    expect(evaluateIntermolecularAnswer(mpTrap, ['HI', 'HF', 'HBr', 'HCl'])).toMatchObject({ ok: false, isReversed: true });
    expect(evaluateIntermolecularAnswer(mpTrap, ['HCl']).incomplete).toBe(true);

    // 2. Trắc nghiệm nhiều lựa chọn
    const mc = DATA_INTERMOLECULAR.find((x) => x.id === 'inter_mc_03');
    expect(evaluateIntermolecularAnswer(mc, { chosen: { isCorrect: true } }).ok).toBe(true);
    expect(evaluateIntermolecularAnswer(mc, { chosen: { isCorrect: false } }).ok).toBe(false);

    // 3. Đúng / Sai 4 ý chuẩn 2025
    const tf = DATA_INTERMOLECULAR.find((x) => x.id === 'inter_tf_01');
    expect(evaluateIntermolecularAnswer(tf, { a: true, b: true, c: true }).incomplete).toBe(true);
    expect(evaluateIntermolecularAnswer(tf, { a: true, b: true, c: true, d: false })).toMatchObject({ ok: true, correctCount: 4 });
    expect(evaluateIntermolecularAnswer(tf, { a: true, b: true, c: true, d: true })).toMatchObject({ ok: false, correctCount: 3 });

    // 4. Trả lời ngắn (hỗ trợ cả dấu trừ Unicode và dấu phẩy)
    expect(parseShortAnswerNumber('−88')).toBe(-88);
    expect(parseShortAnswerNumber(' -42,0 ')).toBe(-42);
    const saCount = DATA_INTERMOLECULAR.find((x) => x.id === 'inter_sa_01');
    const saEthane = DATA_INTERMOLECULAR.find((x) => x.id === 'inter_sa_07');
    expect(evaluateIntermolecularAnswer(saCount, '3').ok).toBe(true);
    expect(evaluateIntermolecularAnswer(saCount, '4').ok).toBe(false);
    expect(evaluateIntermolecularAnswer(saEthane, '-88').ok).toBe(true);
  });

  it('không lộ đáp án ở chế độ học sinh và hỗ trợ Teacher Mode + QuickCustomQuestionBar', () => {
    const firstOrder = [DATA_INTERMOLECULAR.find((x) => x.id === 'inter_sort_01')];
    const studentHtml = renderToStaticMarkup(
      React.createElement(IntermolecularGame, {
        items: firstOrder,
        onScore: () => {},
        soundEnabled: false,
        teacherMode: false,
        isTeacher: false,
        globalStreak: 0,
        onResetFilter: () => {},
        initialTab: 'practice',
      }),
    );

    expect(studentHtml).toContain('data-testid="inter-tab-practice"');
    expect(studentHtml).toContain('data-testid="inter-tab-theory"');
    expect(studentHtml).toContain('data-testid="inter-check-btn"');
    expect(studentHtml).toContain('data-testid="inter-reset-btn"');
    expect(studentHtml).toContain('data-testid="inter-hint-btn"');
    expect(studentHtml).not.toContain('data-testid="inter-solve-btn"');
    expect(studentHtml).not.toContain('data-testid="inter-xray-table"');
    expect(studentHtml).not.toContain('-161,6 °C');
    expect(studentHtml).not.toContain('data-testid="quick-custom-open-btn"');

    const teacherHtml = renderToStaticMarkup(
      React.createElement(IntermolecularGame, {
        items: DATA_INTERMOLECULAR,
        onScore: () => {},
        soundEnabled: false,
        teacherMode: true,
        isTeacher: true,
        globalStreak: 0,
        onResetFilter: () => {},
        initialTab: 'practice',
      }),
    );
    expect(teacherHtml).toContain('data-testid="inter-solve-btn"');
    expect(teacherHtml).toContain('data-testid="quick-custom-open-btn"');
    expect(teacherHtml).not.toMatch(LATEX_RE);
  });

  it('hoạt động đầy đủ với WorksheetPrintModal trên tất cả 4 dạng bài', () => {
    for (const item of DATA_INTERMOLECULAR) {
      const q = formatWorksheetQuestion(item);
      expect(q.id).toBe(item.id);
      expect(q.promptText.trim().length).toBeGreaterThan(5);
      expect(q.answerText.trim().length).toBeGreaterThan(0);
      expect(q.promptText).not.toMatch(LATEX_RE);
      expect(q.answerText).not.toMatch(LATEX_RE);
    }

    const printHtml = renderToStaticMarkup(
      React.createElement(WorksheetPrintModal, {
        open: true,
        onClose: () => {},
        items: [
          DATA_INTERMOLECULAR.find((x) => x.mode === 'order'),
          DATA_INTERMOLECULAR.find((x) => x.mode === 'choice'),
          DATA_INTERMOLECULAR.find((x) => x.mode === 'true_false'),
          DATA_INTERMOLECULAR.find((x) => x.mode === 'short_answer'),
        ],
        gameTitle: 'LK Hydrogen & van der Waals',
        gradeLabel: 'Lớp 10',
      }),
    );
    expect(printHtml).toContain('PHIẾU BÀI TẬP HÓA HỌC');
    expect(printHtml).not.toMatch(LATEX_RE);
  });
});

describe('PHẦN 2 & 3: Bổ sung Chương 3 (Drill, Lewis, Hybridization) & Hướng dẫn 16 trò chơi', () => {
  it('DrillGame bổ sung đầy đủ các câu Chương 3 còn thiếu (Octet, Mạng ion NaCl, t° nc ion, Độ phân cực, Độ dài & E_b)', () => {
    const addedIds = [
      'drl_10_34', 'drl_10_35', 'drl_10_36', 'drl_10_37', 'drl_10_38',
      'drl_10_39', 'drl_10_40', 'drl_10_41', 'drl_10_42', 'drl_10_43', 'drl_10_44',
    ];
    for (const id of addedIds) {
      const it = DATA_GRADE_10.find((q) => q.id === id);
      expect(it, `Thiếu câu ${id}`).toBeDefined();
      expect(it.gameId).toBe('drill');
      expect(it.chapterId).toBe('k10_c3');
      expect(it.misconception.length).toBeGreaterThan(15);
    }
  });

  it('LewisGame có đủ CS₂, SO₃, SCl₂, HClO₄, NaClO, Na₂O₂ & HybridizationGame có CS₂, SO₃, CCl₄', () => {
    const lewisFormulas = DATA_LEWIS.map((m) => m.formula);
    for (const f of ['CS₂', 'SO₃', 'SCl₂', 'HClO₄', 'NaClO', 'Na₂O₂']) {
      expect(lewisFormulas, `DATA_LEWIS thiếu ${f}`).toContain(f);
    }

    const hybFormulas = DATA_HYBRIDIZATION.map((h) => h.formula);
    for (const f of ['CS₂', 'SO₃', 'CCl₄']) {
      expect(hybFormulas, `DATA_HYBRIDIZATION thiếu ${f}`).toContain(f);
    }
  });

  it('UserGuideModal và HDSD.md cập nhật đồng bộ 16 trò chơi', () => {
    const hdsd = readText('HDSD.md');
    expect(hdsd).toContain('16 trò chơi');
    expect(hdsd).toContain('LK Hydrogen & van der Waals');
    expect(hdsd).toContain('Năng lượng & Tốc độ PƯ');

    const guideHtml = renderToStaticMarkup(
      React.createElement(UserGuideModal, { open: true, onClose: () => {}, isTeacher: true }),
    );
    expect(guideHtml).toContain('29 trò chơi');
    expect(guideHtml).toContain('LK Hydrogen &amp; van der Waals');
    expect(guideHtml).toContain('Năng lượng &amp; Tốc độ PƯ');
  });

  it('PhaseBreakDiagram hiển thị đủ 5 chất (MgO, MgF₂, NaCl, H₂O, CH₄) với quy ước 🔒 Không bị đứt, ✂️ Đứt khi nóng chảy/sôi và đồng bộ BondComparisonPanel + IntermolecularGame', () => {
    expect(PHASE_BREAK_KEYS).toEqual(['MgO', 'MgF₂', 'NaCl', 'H₂O', 'CH₄']);

    const htmlByKey = {};
    for (const key of PHASE_BREAK_KEYS) {
      const html = renderToStaticMarkup(
        React.createElement(PhaseBreakDiagram, { formula: key, onSelectFormula: () => {} }),
      );
      htmlByKey[key] = html;
      expect(html).toContain('data-testid="phase-break-diagram"');
      expect(html).toContain('🔒 Nét liền đậm: LK CHT Không bị đứt');
      expect(html).toContain('✂️ Vị trí bị cắt khi nóng chảy/sôi');
      expect(html).toContain('#E84A27');
      expect(html).not.toMatch(LATEX_RE);
    }

    // Chống tràn mép phải + đồng bộ từ ngữ nét nối lực hút (không còn 'mũi tên')
    expect(htmlByKey['MgO']).toContain('flex-wrap gap-2');
    for (const k of ['MgO', 'MgF₂', 'NaCl']) {
      expect(htmlByKey[k]).not.toContain('mũi tên');
      expect(htmlByKey[k]).toContain('nét nối lực hút');
    }

    // Lưới ion MgO, MgF₂, NaCl dùng nét liền mảnh xám (#94A3B8, 1.8) & bán kính tỉ lệ thực từ ION_RADII_PM (0.185 px/pm)
    expect(htmlByKey['MgO']).toContain('data-testid="phase-break-svg-MgO"');
    expect(htmlByKey['MgO']).toContain('stroke="#94A3B8"');
    expect(htmlByKey['MgO']).toContain('stroke-width="1.8"');
    expect(htmlByKey['MgO']).toContain('r="13.3"');
    expect(htmlByKey['MgO']).toContain('r="25.9"');
    expect(htmlByKey['MgF₂']).toContain('data-testid="phase-break-svg-MgF2"');
    expect(htmlByKey['MgF₂']).toContain('stroke-width="1.8"');
    expect(htmlByKey['MgF₂']).toContain('r="24.6"');
    expect(htmlByKey['MgF₂']).toContain('r = 72 pm');
    expect(htmlByKey['NaCl']).toContain('data-testid="phase-break-svg-NaCl"');
    expect(htmlByKey['NaCl']).toContain('stroke-width="1.8"');
    expect(htmlByKey['NaCl']).toContain('r="18.9"');
    expect(htmlByKey['NaCl']).toContain('r="33.5"');

    // H₂O: chỉ cắt nét đứt đỏ LK Hydrogen, bảo toàn O-H, có nhãn δ⁺ / δ⁻ và không có emoji trong hình SVG
    expect(htmlByKey['H₂O']).toContain('data-testid="phase-break-svg-H2O"');
    const h2oSvg = htmlByKey['H₂O'].match(/<svg[^>]*data-testid="phase-break-svg-H2O"[\s\S]*?<\/svg>/)?.[0] || '';
    expect(h2oSvg).toContain('O–H không bị đứt');
    expect(h2oSvg).not.toContain('🔒');
    expect(h2oSvg).not.toContain('✂');
    expect(h2oSvg).toContain('δ+');
    expect(h2oSvg).toContain('δ−');
    expect(htmlByKey['H₂O']).toContain('Phân tử H₂O vẫn nguyên vẹn — nóng chảy (0 °C) đứt một phần, sôi (100 °C) đứt hoàn toàn nét đứt đỏ Liên kết Hydrogen.');
    expect(htmlByKey['H₂O']).toContain('Liên kết hydrogen bị đứt');

    // CH₄: chỉ cắt lực van der Waals nét đứt xanh dương, bảo toàn C-H, có lưỡng cực tạm thời (δ⁺/δ⁻)
    expect(htmlByKey['CH₄']).toContain('data-testid="phase-break-svg-CH4"');
    const ch4Svg = htmlByKey['CH₄'].match(/<svg[^>]*data-testid="phase-break-svg-CH4"[\s\S]*?<\/svg>/)?.[0] || '';
    expect(ch4Svg).toContain('C–H không bị đứt');
    expect(ch4Svg).not.toContain('🔒');
    expect(ch4Svg).not.toContain('✂');
    expect(htmlByKey['CH₄']).toContain('Nét đứt xanh dương · Tương tác van der Waals');
    expect(htmlByKey['CH₄']).toContain('lưỡng cực tạm thời (δ⁺/δ⁻)');

    // Rà soát các câu đếm 4 kiểu LK hydrogen (H₂O + HF, NH₃ + H₂O, CH₃OH + H₂O)
    for (const saId of ['inter_sa_03', 'inter_sa_04', 'inter_sa_05']) {
      const qItem = DATA_INTERMOLECULAR.find((q) => q.id === saId);
      expect(qItem).toBeTruthy();
      expect(qItem.question).toMatch(/hỗn hợp.*gồm/);
      expect(qItem.coreExplanation).toContain('2 kiểu cùng loại');
      expect(qItem.coreExplanation).toContain('2 kiểu khác loại');
    }

    // Tích hợp trong Tab 2 của BondComparisonPanel (Minh họa & t°s, t°nc của LewisGame — Click-to-Expand)
    const bondTabCompact = renderToStaticMarkup(
      React.createElement(BondComparisonPanel, { subTab: 'mgo' }),
    );
    expect(bondTabCompact).toContain('data-testid="phase-break-diagram"');
    expect(bondTabCompact).toContain('data-testid="mgo-bar-MgO"');
    expect(bondTabCompact).toContain('data-testid="phase-break-svg-MgO"');
    expect(bondTabCompact).toContain('data-testid="mgo-detail-toggle"');
    expect(bondTabCompact).not.toContain('data-testid="mgo-detail-panel"');

    const bondTabExpanded = renderToStaticMarkup(
      React.createElement(BondComparisonPanel, { subTab: 'mgo', initialDetailOpen: true }),
    );
    expect(bondTabExpanded).toContain('data-testid="mgo-detail-panel"');
    expect(bondTabExpanded).toContain('So sánh Điện tích: MgO vs MgF₂');
    expect(bondTabExpanded).toContain('NaF (993 °C) &gt; NaCl (801 °C) &gt; NaBr (747 °C) &gt; NaI (661 °C)');
    expect(bondTabExpanded).not.toMatch(LATEX_RE);

    // Tích hợp trong Tab Lý thuyết của IntermolecularGame
    const interSrc = readText('src/components/games/IntermolecularGame.jsx');
    expect(interSrc).toContain('PhaseBreakDiagram');
    expect(interSrc).toContain('activeBreakFormula');
  });

  it('IntermolecularTheoryPanel thu gọn mặc định theo Click-to-Expand và giữ đủ thông số thực nghiệm, CTCT SVG & 0 LaTeX khi mở rộng', () => {
    const renderTheory = (initialExpanded = {}) =>
      renderToStaticMarkup(
        React.createElement(IntermolecularTheoryPanel, {
          onStartPractice: () => {},
          soundEnabled: false,
          initialExpanded,
        }),
      );

    // 1. Mặc định thu gọn: chỉ hiện tiêu đề, tóm tắt gọn & các nút mở rộng + PhaseBreakDiagram
    const compactHtml = renderTheory();
    expect(compactHtml).toContain('data-testid="inter-theory-panel"');
    expect(compactHtml).toContain('data-testid="inter-solubility-card"');
    expect(compactHtml).toContain('data-testid="phase-break-diagram"');
    expect(compactHtml).toContain('data-testid="toggle-cond-trap"');
    expect(compactHtml).toContain('data-testid="toggle-water-net"');
    expect(compactHtml).toContain('data-testid="chip-hbond-example-dimer"');
    expect(compactHtml).toContain('data-testid="chip-ethanol-pair-best"');
    expect(compactHtml).toContain('data-testid="chip-vdw_area"');
    expect(compactHtml).toContain('data-testid="bond-tier-btn-1"');
    expect(compactHtml).toContain('data-testid="toggle-ref-tables"');
    expect(compactHtml).not.toContain('data-testid="detail-cond-trap"');
    expect(compactHtml).not.toContain('data-testid="detail-water-net"');
    expect(compactHtml).not.toContain('data-testid="ref-tables-content"');
    expect(compactHtml).not.toMatch(LATEX_RE);

    // 2. Mở rộng Mục 1 Thẻ 1 (Điều kiện & Bẫy HCl + SVG bán kính N vs Cl) & Thẻ 2 (khung 3D mạng nước + D nước đá)
    const condAndWaterHtml = renderTheory({ condTrap: true, waterNet: true });
    expect(condAndWaterHtml).toContain('data-testid="svg-hcl-trap-radius"');
    expect(condAndWaterHtml).toContain('data-testid="inter-water-network-3d"');
    expect(condAndWaterHtml).not.toContain('data-testid="svg-h2o-tetrahedral"');
    for (const token of [
      'χ(F) = 3,98 (r = 72 pm)',
      'χ(O) = 3,44 (r = 73 pm)',
      'χ(N) = 3,04 (r = 75 pm)',
      'χ(H) = 2,20',
      'χ(Cl) = 3,16',
      'r(Cl) = 100 pm',
      '-85 °C',
      '-33,4 °C',
      'D(nước đá) = 0,92 g/cm³',
      'D(nước lỏng, 4 °C) = 1,00 g/cm³',
      '~9%',
    ]) {
      expect(condAndWaterHtml, `Thiếu Mục 1 Thẻ 1–2: ${token}`).toContain(token);
    }
    expect(condAndWaterHtml).not.toMatch(LATEX_RE);

    // 3. Mở rộng Thẻ 3: Dimer CH₃COOH (118 °C), Ethylene glycol (197 °C), DNA (A-T / G-C) + CTCT SVG riêng
    for (const [id, testId, expectedText] of [
      ['dimer', 'svg-ch3cooh-dimer', '118 °C'],
      ['glycol', 'svg-glycol-intramol', '197 °C'],
      ['dna', 'svg-dna-pairs', '3 liên kết hydrogen'],
    ]) {
      const h = renderTheory({ exampleId: id });
      expect(h).toContain(`data-testid="${testId}"`);
      expect(h).toContain(expectedText);
      expect(h).not.toMatch(LATEX_RE);
    }

    // 4. Mở rộng Thẻ 4: 4 kiểu C₂H₅OH + H₂O kèm CTCT SVG từng cặp, giải thích đẩy e, mở rộng NH₃ + H₂O & nút mở nhanh sang Tab 3 Module 5
    const compactWithJumpHtml = renderToStaticMarkup(
      React.createElement(IntermolecularTheoryPanel, {
        onStartPractice: () => {},
        onOpenHBondModel: () => {},
        soundEnabled: false,
      }),
    );
    expect(compactWithJumpHtml).toContain('data-testid="inter-open-etoh-h2o-model-btn"');

    for (const pairId of ['best', 'weakest', 'ww', 'cc']) {
      const h = renderTheory({ ethanolPairId: pairId });
      expect(h).toContain(`data-testid="svg-c2h5oh-pair-${pairId}"`);
      expect(h).toContain('đẩy electron');
      expect(h).toContain('H(nước, δ⁺ lớn)···O(cồn, δ⁻ lớn)');
      expect(h).toContain('O(ethanol)···H(ethanol)');
      expect(h).toContain('O–H(nước) ··· N(NH₃)');
      expect(h).not.toMatch(LATEX_RE);
    }

    // 5. Mở rộng Mục 2: 3 tab van der Waals (↑ M & e, CTCT pentane vs neopentane, 2 bẫy nâng cao)
    const vdwMassHtml = renderTheory({ vdwTabId: 'vdw_mass' });
    expect(vdwMassHtml).toContain('-188,1 °C');
    expect(vdwMassHtml).toContain('58,8 °C');
    expect(vdwMassHtml).toContain('184 °C');
    expect(vdwMassHtml).toContain('-268,9 °C');
    expect(vdwMassHtml).toContain('-62 °C');

    const vdwAreaHtml = renderTheory({ vdwTabId: 'vdw_area' });
    expect(vdwAreaHtml).toContain('data-testid="inter-vdw-pentane-3d"');
    expect(vdwAreaHtml).toContain('Pentane');
    expect(vdwAreaHtml).toContain('36,1 °C');
    expect(vdwAreaHtml).toContain('9,5 °C');
    expect(vdwAreaHtml).toContain('Butane (−0,5 °C)');
    expect(vdwAreaHtml).toContain('Isobutane (−11,7 °C)');

    const vdwTrapsHtml = renderTheory({ vdwTabId: 'vdw_traps' });
    expect(vdwTrapsHtml).toContain('data-testid="svg-vdw-traps"');
    expect(vdwTrapsHtml).toContain('74e');
    expect(vdwTrapsHtml).toContain('58e');
    expect(vdwTrapsHtml).toContain('76,7 °C');
    expect(vdwTrapsHtml).toContain('61,2 °C');
    expect(vdwTrapsHtml).toContain('-78,3 °C');
    expect(vdwTrapsHtml).toContain('-89,0 °C');

    // 6. Mở rộng Mục 3: 4 thanh thang độ bền & bảng tra cứu thực nghiệm
    for (const rank of [1, 2, 3, 4]) {
      const h = renderTheory({ bondRank: rank });
      expect(h).toContain(`data-testid="bond-tier-detail-${rank}"`);
    }
    const tablesHtml = renderTheory({ bondRank: 2, refTables: true });
    expect(tablesHtml).toContain('data-testid="ref-tables-content"');
    expect(tablesHtml).toContain('~600–4000 kJ/mol');
    expect(tablesHtml).toContain('~150–950 kJ/mol');
    expect(tablesHtml).toContain('~10–40 kJ/mol');
    expect(tablesHtml).toContain('~1–10 kJ/mol');
    expect(tablesHtml).toContain('464 kJ/mol');
    expect(tablesHtml).toContain('945 kJ/mol');
    expect(tablesHtml).toContain('801 °C');
    expect(tablesHtml).toContain('2852 °C');
    expect(tablesHtml).toContain('-162 °C');
  });

  it('bổ sung không trùng lặp 5 câu còn thiếu ở DATA_INTERMOLECULAR (Dạng A, B, C) và chuẩn hóa độ bền 4 kiểu LK H', () => {
    const ids = DATA_INTERMOLECULAR.map((x) => x.id);
    expect(new Set(ids).size).toBe(ids.length);

    // Dạng A: 3 nguyên tử H gốc CH₃– trong CH₃COOH không tham gia LK H
    const saAcetic = DATA_INTERMOLECULAR.find((x) => x.id === 'inter_sa_10');
    expect(saAcetic).toBeDefined();
    expect(evaluateIntermolecularAnswer(saAcetic, '3').ok).toBe(true);
    expect(evaluateIntermolecularAnswer(saAcetic, '4').ok).toBe(false);

    // Dạng A: 4 kiểu LK H trong C₂H₅OH + H₂O (Bền nhất: O(ethanol)···H(nước), Kém bền nhất: O(nước)···H(ethanol)) & NH₃ + H₂O
    const mcEtoh = DATA_INTERMOLECULAR.find((x) => x.id === 'inter_mc_05');
    expect(mcEtoh.options[0]).toContain('O(ethanol)···H(nước)');
    expect(mcEtoh.options[0]).toContain('O(nước)···H(ethanol)');

    const mcNh3 = DATA_INTERMOLECULAR.find((x) => x.id === 'inter_mc_19');
    expect(mcNh3).toBeDefined();
    expect(mcNh3.options[0]).toContain('O–H(nước) ··· N(NH₃)');

    // Dạng B: Nhóm VA đơn điệu logic (không có SbH₃) & M ≈ 44–46 (C₃H₈ < CH₃OCH₃ < C₂H₅OH)
    const sortVa = DATA_INTERMOLECULAR.find((x) => x.id === 'inter_sort_16');
    expect(sortVa.answer).toEqual(['PH₃', 'AsH₃', 'NH₃']);
    expect(evaluateIntermolecularAnswer(sortVa, ['PH₃', 'AsH₃', 'NH₃']).ok).toBe(true);

    const sortM46 = DATA_INTERMOLECULAR.find((x) => x.id === 'inter_sort_17');
    expect(sortM46.answer).toEqual(['C₃H₈', 'CH₃OCH₃', 'C₂H₅OH']);
    expect(evaluateIntermolecularAnswer(sortM46, ['C₃H₈', 'CH₃OCH₃', 'C₂H₅OH']).ok).toBe(true);

    // Dạng C: Đúng/Sai 4 ý so sánh đồng thời t°s & độ tan C₂H₆, CH₃OCH₃ (nhận LK H từ nước), C₂H₅OH
    const tfSol = DATA_INTERMOLECULAR.find((x) => x.id === 'inter_tf_08');
    expect(tfSol).toBeDefined();
    expect(evaluateIntermolecularAnswer(tfSol, { a: true, b: true, c: true, d: false })).toMatchObject({
      ok: true,
      correctCount: 4,
    });

    // Dạng đếm số chất tan tốt trong nước & quy tắc hòa tan I₂ ("Giống nhau hòa tan nhau")
    const saSol4 = DATA_INTERMOLECULAR.find((x) => x.id === 'inter_sa_11');
    expect(saSol4).toBeDefined();
    expect(evaluateIntermolecularAnswer(saSol4, '4').ok).toBe(true);
    expect(evaluateIntermolecularAnswer(saSol4, '3').ok).toBe(false);

    const saSol3 = DATA_INTERMOLECULAR.find((x) => x.id === 'inter_sa_12');
    expect(saSol3).toBeDefined();
    expect(evaluateIntermolecularAnswer(saSol3, '3').ok).toBe(true);

    const mcIodine = DATA_INTERMOLECULAR.find((x) => x.id === 'inter_mc_20');
    expect(mcIodine).toBeDefined();
    expect(mcIodine.options[0]).toContain('CCl₄');
  });

  it('đồng bộ màu nét LK Hydrogen (#DC2626) & vdW (#2563EB), giữ nguyên thứ tự 4 kiểu C₂H₅OH + H₂O và 0% (+I) ở Hóa 10', () => {
    const htmlBase = renderToStaticMarkup(
      React.createElement(IntermolecularTheoryPanel, {
        onStartPractice: () => {},
        soundEnabled: false,
        initialExpanded: {
          condTrap: true,
          exampleId: 'glycol',
          ethanolPairId: 'cc',
          vdwTabId: 'vdw_area',
        },
      }),
    );

    // 0% ký hiệu (+I) / +I trong nội dung hiển thị Lý thuyết & Bộ câu hỏi
    expect(htmlBase).not.toMatch(/\(\+I\)|\+I\b/);
    expect(JSON.stringify(DATA_INTERMOLECULAR)).not.toMatch(/\(\+I\)|\+I\b/);

    // Thứ tự nút 4 kiểu C₂H₅OH + H₂O: best → ww → cc → weakest
    const idxBest = htmlBase.indexOf('data-testid="chip-ethanol-pair-best"');
    const idxWw = htmlBase.indexOf('data-testid="chip-ethanol-pair-ww"');
    const idxCc = htmlBase.indexOf('data-testid="chip-ethanol-pair-cc"');
    const idxWeakest = htmlBase.indexOf('data-testid="chip-ethanol-pair-weakest"');
    expect(idxBest).toBeGreaterThan(-1);
    expect(idxBest).toBeLessThan(idxWw);
    expect(idxWw).toBeLessThan(idxCc);
    expect(idxCc).toBeLessThan(idxWeakest);

    // Tiêu đề HTML pill nằm ngoài <svg> (chống tràn <rect> cố định)
    expect(htmlBase).toContain('data-testid="pill-c2h5oh-pair-cc"');
    expect(htmlBase).toContain('Trung bình yếu: O(ethanol) ··· H(ethanol)');

    const htmlWeakest = renderToStaticMarkup(
      React.createElement(IntermolecularTheoryPanel, {
        onStartPractice: () => {},
        soundEnabled: false,
        initialExpanded: { ethanolPairId: 'weakest' },
      }),
    );
    expect(htmlWeakest).toContain('data-testid="pill-c2h5oh-pair-weakest"');
    expect(htmlWeakest).toContain('Kém bền nhất: O(nước, δ⁻ vừa) ··· H(ethanol, δ⁺ nhỏ nhất)');

    // Đồng bộ màu theo chuẩn Phần 1.3b: LK Hydrogen đỏ (#D61F1F), bẫy Cl···H giữ xám (#CBD5E1), vdW xanh dương (#1D4ED8)
    expect(htmlBase).toContain('stroke="#D61F1F"');
    expect(htmlBase).toContain('stroke="#CBD5E1"');
    expect(htmlBase).toContain('stroke="#1D4ED8"');
  });
});
