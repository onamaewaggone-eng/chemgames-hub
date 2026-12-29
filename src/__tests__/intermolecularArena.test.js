import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, it, expect } from 'vitest';
import {
  ARENA_HX_SERIES,
  ARENA_THREE_TIER_FUNNEL,
  ARENA_ALKANE_SLOTS,
  ARENA_ALKANE_CHIPS,
  ARENA_QUICK_DUELS,
  HBOND_FILTER_CARDS,
} from '../data/intermolecularArenaData';
import { DATA_INTERMOLECULAR } from '../data/intermolecularData';
import IntermolecularGame from '../components/games/IntermolecularGame';
import IntermolecularArenaPanel from '../components/games/IntermolecularArenaPanel';
import HBondFilterGridPanel, { MoleculeElectronCloudSvg } from '../components/games/HBondFilterGridPanel';

const LATEX_OR_HEX_REGEX = /#[0-9a-fA-F]{3,6}|\\frac|\\text|\$[^$]+\$|\+I|-I|−I|-C|−C/;

describe('Mục 6 – Phần B: Đấu trường t°s/t°nc & Lưới sàng lọc 11 chất LK Hydrogen', () => {
  it('dữ liệu intermolecularArenaData.js tuân thủ 100% Unicode, 0 LaTeX/HEX/+I/-I/-C và đúng thông số SGK', () => {
    const dump = JSON.stringify({
      ARENA_HX_SERIES,
      ARENA_THREE_TIER_FUNNEL,
      ARENA_ALKANE_SLOTS,
      ARENA_ALKANE_CHIPS,
      ARENA_QUICK_DUELS,
      HBOND_FILTER_CARDS,
    });
    expect(dump).not.toMatch(LATEX_OR_HEX_REGEX);

    expect(ARENA_HX_SERIES.map((x) => x.formula)).toEqual(['HF', 'HCl', 'HBr', 'HI']);
    expect(ARENA_HX_SERIES[0].bp).toBe(19.5);
    expect(ARENA_HX_SERIES[1].bp).toBe(-84.9);
    expect(ARENA_HX_SERIES[2].bp).toBe(-66.7);
    expect(ARENA_HX_SERIES[3].bp).toBe(-35.8);

    expect(ARENA_THREE_TIER_FUNNEL).toHaveLength(3);
    expect(ARENA_ALKANE_SLOTS.map((s) => [s.formula, s.answerBp])).toEqual([
      ['CH₄', '−164 °C'],
      ['C₂H₆', '−88 °C'],
      ['C₃H₈', '−42 °C'],
      ['C₄H₁₀', '0 °C'],
    ]);

    expect(ARENA_QUICK_DUELS).toHaveLength(4);
    expect(ARENA_QUICK_DUELS[0].correctId).toBe('h2o');
    expect(ARENA_QUICK_DUELS[1].correctId).toBe('nh3');
    expect(ARENA_QUICK_DUELS[2].correctId).toBe('etoh');
    expect(ARENA_QUICK_DUELS[3].correctId).toBe('mgo');

    expect(HBOND_FILTER_CARDS).toHaveLength(11);
    expect(HBOND_FILTER_CARDS.filter((c) => c.canForm).map((c) => c.formula)).toEqual([
      'NH₃',
      'HF',
      'CH₃OH',
      'H₂O',
      'CH₃COOH',
    ]);
    expect(HBOND_FILTER_CARDS.filter((c) => !c.canForm).map((c) => c.formula)).toEqual([
      'CH₄',
      'CH₃F',
      'H₂S',
      'PH₃',
      'C₆H₆',
      'CH₃OCH₃',
    ]);
  });

  it('IntermolecularGame hiển thị đủ 2 sub-pill mới cạnh Bài tập & Lý thuyết mà không phá cấu trúc cũ', () => {
    const html = renderToStaticMarkup(
      React.createElement(IntermolecularGame, {
        items: DATA_INTERMOLECULAR,
        onScore: () => {},
        soundEnabled: false,
        teacherMode: false,
        globalStreak: 0,
        onResetFilter: () => {},
        gradeFilter: '10',
        initialTab: 'practice',
      }),
    );
    expect(html).toContain('data-testid="inter-tab-practice"');
    expect(html).toContain('data-testid="inter-tab-theory"');
    expect(html).toContain('data-testid="inter-tab-arena"');
    expect(html).toContain('data-testid="inter-tab-hbond-filter"');
    expect(html).not.toContain('data-testid="inter-mode-shortcut-hbond-filter"');
    expect(html).toContain('So sánh t°s');
    expect(html).toContain('Sàng lọc 11 chất');
  });

  it('IntermolecularArenaPanel và HBondFilterGridPanel render đầy đủ biểu đồ cột HF, Phễu 3 tầng, ghép Alkane, 4 thẻ đối đầu và 11 thẻ lọc', () => {
    const arenaHtml = renderToStaticMarkup(
      React.createElement(IntermolecularArenaPanel, {
        soundEnabled: false,
        teacherMode: true,
        onAwardPoints: () => {},
      }),
    );
    expect(arenaHtml).toContain('data-testid="arena-hx-barchart"');
    expect(arenaHtml).toContain('data-testid="arena-funnel-card"');
    expect(arenaHtml).toContain('data-testid="arena-alkane-match"');
    expect(arenaHtml).toContain('data-testid="arena-duels-grid"');
    expect(arenaHtml).toContain('+19,5');
    expect(arenaHtml).toContain('−84,9');
    expect(arenaHtml).toContain('0 °C');
    expect(arenaHtml).toContain('−164 °C');
    expect(arenaHtml).toContain('Chạm chọn chất thắng');
    expect(arenaHtml).toContain('Nước đá khô CO₂');
    expect(arenaHtml).toContain('MgO (Mg²⁺, O²⁻)');
    expect(ARENA_QUICK_DUELS[0].options[1].temp).toContain('−78,5 °C');

    const filterHtml = renderToStaticMarkup(
      React.createElement(HBondFilterGridPanel, {
        soundEnabled: false,
        teacherMode: true,
        onAwardPoints: () => {},
      }),
    );
    expect(filterHtml).toContain('data-testid="inter-hbond-filter-panel"');
    for (const c of HBOND_FILTER_CARDS) {
      expect(filterHtml).toContain(`data-testid="filter-card-${c.id}"`);
      expect(filterHtml).toContain(`data-testid="filter-inspect-${c.id}"`);
    }

    // Kiểm tra render SVG Đám mây Electron popup cho chất bẫy CH₃F, CH₃OCH₃, PH₃ và vòng lục giác C₆H₆
    for (const f of ['CH₃F', 'CH₃OCH₃', 'PH₃']) {
      const popHtml = renderToStaticMarkup(React.createElement(MoleculeElectronCloudSvg, { formula: f }));
      expect(popHtml).toContain(`data-testid="popup-ecloud-svg-${f}"`);
    }
    const benzHtml = renderToStaticMarkup(React.createElement(MoleculeElectronCloudSvg, { formula: 'C₆H₆' }));
    expect(benzHtml).toContain('data-testid="popup-ecloud-benzene-svg"');
    expect(benzHtml).toContain('C–C &amp; C–H trung hòa');
  });
});
