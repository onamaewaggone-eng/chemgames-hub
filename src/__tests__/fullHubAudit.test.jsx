// @vitest-environment jsdom
import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, fireEvent, cleanup } from '@testing-library/react';

import { ALL_DATA } from '../data';
import { FEATURES } from '../config/features';
import BalanceGame from '../components/games/BalanceGame';
import ThermoKineticsGame from '../components/games/ThermoKineticsGame';
import IntermolecularGame from '../components/games/IntermolecularGame';
import HybridizationGame from '../components/games/HybridizationGame';
import LewisGame from '../components/games/LewisGame';
import LabGame from '../components/games/LabGame';
import IRGame from '../components/games/IRGame';
import NomenclatureGame from '../components/games/NomenclatureGame';
import OrbitalGame from '../components/games/OrbitalGame';
import PeriodicTrendGame from '../components/games/PeriodicTrendGame/PeriodicTrendGame';
import { DATA_HALOGEN_PRACTICE } from '../data/halogenPracticeData';
import { DATA_REDOX_REALWORLD } from '../data/redoxRealWorldData';

const DATA_DIR = path.resolve(process.cwd(), 'src/data');
const LATEX_RE = /\$[^$\n]+\$|\\(frac|rightarrow|leftarrow|leftrightarrow|rightleftharpoons|text|Delta|times|cdot|alpha|beta|gamma|sigma|pi)|_\{[^}]*\}|\^\{[^}]*\}/;

afterEach(() => {
  cleanup();
});

describe('Audit toàn diện ChemGames Hub – Dữ liệu, HUD Lý thuyết & Đổi khối lớp', () => {
  it('1. 100% file trong src/data/* sạch LaTeX ($...$, \\frac, \\rightarrow, _{}, ^{}) và không còn dấu mũ ^ thô', () => {
    const files = fs.readdirSync(DATA_DIR).filter((f) => f.endsWith('.js'));
    expect(files.length).toBeGreaterThanOrEqual(25);

    for (const f of files) {
      const lines = fs.readFileSync(path.join(DATA_DIR, f), 'utf8').split(/\r?\n/);
      lines.forEach((rawLine, i) => {
        const trimmed = rawLine.trim();
        if (trimmed.startsWith('//') || trimmed.startsWith('*') || trimmed.startsWith('/*')) return;
        const stripped = rawLine
          .replace(/\$\{[^}]*\}/g, '')
          .replace(/\/(\\.|[^/\n])+\/[gimsuy]*/g, '');
        expect(stripped, `${f}:${i + 1} còn LaTeX`).not.toMatch(LATEX_RE);
        // Loại trừ các chuỗi input mặc định dạng công thức nhập tay như 'SO4^2-' trong sandbox
        if (!stripped.includes('SO4^2-')) {
          expect(stripped, `${f}:${i + 1} còn dấu mũ ^ thô: ${trimmed}`).not.toMatch(/[A-Za-z0-9γ)]\^\(?[0-9nT+-]/);
        }
      });
    }
  });

  it('2. Các module có tab Lý thuyết đều đặt thanh tab trên cùng, ẩn hoàn toàn GameHUD (Thời gian, Điểm, số câu) và báo onTheoryViewChange(true)', () => {
    const prevLegacyTimers = FEATURES.legacyGameTimers;
    FEATURES.legacyGameTimers = true;
    try {
    // 2a. BalanceGame — Tab Lý thuyết Bài 15
    const balNotify = vi.fn();
    const balItems = ALL_DATA.filter((x) => x.gameId === 'balance');
    const bal = render(
      React.createElement(BalanceGame, {
        items: balItems,
        allAllowedItems: balItems,
        onScore: () => {},
        soundEnabled: false,
        teacherMode: false,
        globalStreak: 0,
        gradeFilter: '10',
        onTheoryViewChange: balNotify,
      }),
    );
    expect(bal.getByTestId('balance-subtabs')).toBeTruthy();
    expect(bal.container.textContent).toContain('Thời gian');
    fireEvent.click(bal.getByTestId('balance-subtab-lesson15'));
    expect(bal.container.textContent).not.toContain('Thời gian');
    expect(bal.container.textContent).not.toContain('PT tiếp');
    expect(balNotify).toHaveBeenLastCalledWith(true);
    cleanup();

    // 2b. ThermoKineticsGame — Tab Lý thuyết trực quan
    const tkNotify = vi.fn();
    const tkItems = ALL_DATA.filter((x) => x.gameId === 'thermo_kinetics');
    const tk = render(
      React.createElement(ThermoKineticsGame, {
        items: tkItems,
        onScore: () => {},
        soundEnabled: false,
        teacherMode: false,
        globalStreak: 0,
        gradeFilter: '10',
        onTheoryViewChange: tkNotify,
      }),
    );
    fireEvent.click(tk.getByTestId('tk-tab-theory'));
    expect(tk.container.textContent).not.toContain('Thời gian');
    expect(tkNotify).toHaveBeenLastCalledWith(true);
    cleanup();

    // 2c. IntermolecularGame — Tab Lý thuyết trực quan (mặc định)
    const interNotify = vi.fn();
    const interItems = ALL_DATA.filter((x) => x.gameId === 'intermolecular');
    const inter = render(
      React.createElement(IntermolecularGame, {
        items: interItems,
        onScore: () => {},
        soundEnabled: false,
        teacherMode: false,
        globalStreak: 0,
        gradeFilter: '10',
        onTheoryViewChange: interNotify,
      }),
    );
    expect(inter.getByTestId('inter-subtab-bar')).toBeTruthy();
    expect(inter.container.textContent).not.toContain('Thời gian');
    expect(interNotify).toHaveBeenLastCalledWith(true);
    fireEvent.click(inter.getByTestId('inter-tab-practice'));
    expect(inter.container.textContent).toContain('Thời gian');
    expect(interNotify).toHaveBeenLastCalledWith(false);
    cleanup();

    // 2d. HybridizationGame — Tab Bài giảng trực quan
    const hybNotify = vi.fn();
    const hybItems = ALL_DATA.filter((x) => x.gameId === 'hybridization');
    const hyb = render(
      React.createElement(HybridizationGame, {
        items: hybItems,
        onScore: () => {},
        soundEnabled: false,
        teacherMode: false,
        globalStreak: 0,
        gradeFilter: '10',
        onTheoryViewChange: hybNotify,
      }),
    );
    expect(hyb.getByTestId('hyb-subtab-bar')).toBeTruthy();
    fireEvent.click(hyb.getByTestId('hyb-tab-lesson'));
    expect(hyb.container.textContent).not.toContain('Thời gian');
    expect(hybNotify).toHaveBeenLastCalledWith(true);
    cleanup();

    // 2e. LabGame — Tab Lý thuyết Ch. 7
    const labNotify = vi.fn();
    const labItems = ALL_DATA.filter((x) => x.gameId === 'lab' && x.grade === 10);
    const lab = render(
      React.createElement(LabGame, {
        items: labItems,
        onScore: () => {},
        soundEnabled: false,
        teacherMode: false,
        globalStreak: 0,
        gradeFilter: '10',
        onTheoryViewChange: labNotify,
      }),
    );
    expect(lab.getByTestId('lab-subtab-bar')).toBeTruthy();
    fireEvent.click(lab.getByTestId('ch7-theory-toggle-btn'));
    expect(lab.container.textContent).not.toContain('Thời gian');
    expect(lab.container.textContent).not.toContain('Bài tiếp');
    expect(labNotify).toHaveBeenLastCalledWith(true);
    cleanup();

    // 2f. IRGame — Tab Đọc Phổ IR bước Lý thuyết (Step 1) vs Bước 4 (Luyện tập)
    const irNotify = vi.fn();
    const irItems = ALL_DATA.filter((x) => x.gameId === 'ir');
    const ir = render(
      React.createElement(IRGame, {
        items: irItems,
        onScore: () => {},
        soundEnabled: false,
        teacherMode: false,
        globalStreak: 0,
        gradeFilter: 'all',
        onTheoryViewChange: irNotify,
      }),
    );
    expect(ir.getByTestId('ir-main-tabs')).toBeTruthy();
    expect(irNotify).toHaveBeenLastCalledWith(true);
    fireEvent.click(ir.getByTestId('ir-tab-practice'));
    expect(irNotify).toHaveBeenLastCalledWith(false);
    cleanup();

    // 2g. LewisGame — Tab 1 Lý thuyết Liên kết & Tab 3 Minh họa t°s, t°nc đều ẩn HUD + nút Mở trên Bảng vẽ + Phân tích đếm e Trước→Sau
    const lewisNotify = vi.fn();
    const lewisItems = ALL_DATA.filter((x) => x.gameId === 'lewis');
    const lewis = render(
      React.createElement(LewisGame, {
        items: lewisItems,
        onScore: () => {},
        soundEnabled: false,
        teacherMode: false,
        globalStreak: 0,
        gradeFilter: '10',
        onTheoryViewChange: lewisNotify,
      }),
    );
    expect(lewis.getByTestId('lewis-subtab-bar')).toBeTruthy();
    fireEvent.click(lewis.getByTestId('lewis-tab-theory'));
    expect(lewis.getByTestId('lewis-theory-panel')).toBeTruthy();
    expect(lewis.container.textContent).not.toContain('Thời gian');
    expect(lewisNotify).toHaveBeenLastCalledWith(true);

    // Chuyển qua cơ chế Cho–Nhận (NH₄⁺), đổi Trước ⇄ Sau và bấm "Mở trên Bảng vẽ"
    fireEvent.click(lewis.getByTestId('lewis-mech-dative'));
    fireEvent.click(lewis.getByTestId('lewis-theory-phase-toggle'));
    fireEvent.click(lewis.getByTestId('lewis-theory-open-board-btn'));
    expect(lewis.container.textContent).toContain('Thời gian');
    expect(lewisNotify).toHaveBeenLastCalledWith(false);
    expect(lewis.getByTestId('lewis-before-after-box')).toBeTruthy();
    expect(lewis.getByTestId('lewis-before-after-box').textContent).toContain('NH₄⁺');

    fireEvent.click(lewis.getByTestId('lewis-tab-compare'));
    expect(lewis.container.textContent).not.toContain('Thời gian');
    expect(lewisNotify).toHaveBeenLastCalledWith(true);
    cleanup();
    } finally {
      FEATURES.legacyGameTimers = prevLegacyTimers;
    }
  });

  it('3. Đổi khối lớp (10 → 8, 11 → 8) không làm kẹt tab cũ hoặc trống màn hình ở BalanceGame & NomenclatureGame', () => {
    // BalanceGame: đang ở tab lesson15 (Lớp 10) -> đổi sang Lớp 8 tự động về tab quick
    const balAll = ALL_DATA.filter((x) => x.gameId === 'balance');
    const bal8 = balAll.filter((x) => x.grade === 8);
    const { rerender, queryByTestId, getByTestId } = render(
      React.createElement(BalanceGame, {
        items: balAll.filter((x) => x.grade === 10),
        allAllowedItems: balAll,
        onScore: () => {},
        soundEnabled: false,
        teacherMode: false,
        globalStreak: 0,
        gradeFilter: '10',
        initialTab: 'lesson15',
      }),
    );
    expect(getByTestId('balance-subtab-lesson15')).toBeTruthy();
    rerender(
      React.createElement(BalanceGame, {
        items: bal8,
        allAllowedItems: balAll,
        onScore: () => {},
        soundEnabled: false,
        teacherMode: false,
        globalStreak: 0,
        gradeFilter: '8',
        initialTab: 'lesson15',
      }),
    );
    expect(queryByTestId('balance-subtab-lesson15')).toBeNull();
    expect(getByTestId('balance-subtab-quick')).toBeTruthy();
    cleanup();

    // NomenclatureGame: đang học quy tắc -> báo onTheoryViewChange(true) & đổi khối lớp 11 → 8 không crash
    const nomNotify = vi.fn();
    const nom11 = ALL_DATA.filter((x) => x.gameId === 'nomenclature' && x.grade === 11);
    const nom8 = ALL_DATA.filter((x) => x.gameId === 'nomenclature' && x.grade === 8);
    const nom = render(
      React.createElement(NomenclatureGame, {
        items: nom11,
        onScore: () => {},
        soundEnabled: false,
        teacherMode: false,
        globalStreak: 0,
        gradeFilter: '11',
        onTheoryViewChange: nomNotify,
      }),
    );
    expect(nomNotify).toHaveBeenLastCalledWith(true);
    nom.rerender(
      React.createElement(NomenclatureGame, {
        items: nom8,
        onScore: () => {},
        soundEnabled: false,
        teacherMode: false,
        globalStreak: 0,
        gradeFilter: '8',
        onTheoryViewChange: nomNotify,
      }),
    );
    expect(nom.container.textContent).toContain('Danh pháp hóa học');
  });

  it('4. Barem 4 Chặng toàn bộ Hóa học 10 (Ch. 1, Ch. 2, Ch. 3, Ch. 4): Chặng 1–3 ẩn GameHUD & gọi onTheoryViewChange(true)', () => {
    const prevLegacyTimers = FEATURES.legacyGameTimers;
    FEATURES.legacyGameTimers = true;
    try {
    // Ch. 1 — OrbitalGame
    const orbNotify = vi.fn();
    const orbItems = ALL_DATA.filter((x) => x.gameId === 'orbital');
    const orb = render(
      React.createElement(OrbitalGame, {
        items: orbItems,
        onScore: () => {},
        soundEnabled: false,
        teacherMode: false,
        globalStreak: 0,
        gradeFilter: '10',
        onTheoryViewChange: orbNotify,
      }),
    );
    expect(orb.getByTestId('orbital-subtab-bar')).toBeTruthy();
    fireEvent.click(orb.getByTestId('orbital-tab-ch1-guide'));
    expect(orb.getByTestId('ch1-guide-steps-panel')).toBeTruthy();
    expect(orb.container.textContent).not.toContain('Thời gian');
    expect(orbNotify).toHaveBeenLastCalledWith(true);
    fireEvent.click(orb.getByTestId('orbital-tab-ch1-traps'));
    expect(orb.getByTestId('ch1-traps-panel')).toBeTruthy();
    expect(orb.container.textContent).not.toContain('Thời gian');
    expect(orbNotify).toHaveBeenLastCalledWith(true);
    fireEvent.click(orb.getByTestId('orbital-tab-ao'));
    expect(orb.container.textContent).toContain('Thời gian');
    expect(orbNotify).toHaveBeenLastCalledWith(false);
    cleanup();

    // Ch. 2 — PeriodicTrendGame
    const ptNotify = vi.fn();
    const ptItems = ALL_DATA.filter((x) => x.gameId === 'periodic_trend');
    const pt = render(
      React.createElement(PeriodicTrendGame, {
        items: ptItems,
        onScore: () => {},
        soundEnabled: false,
        teacherMode: false,
        globalStreak: 0,
        onTheoryViewChange: ptNotify,
      }),
    );
    expect(pt.getByTestId('periodic-subtab-bar')).toBeTruthy();
    fireEvent.click(pt.getByTestId('periodic-tab-theory'));
    expect(pt.getByTestId('ch2-theory-stage-panel')).toBeTruthy();
    expect(pt.container.textContent).not.toContain('Thời gian');
    expect(ptNotify).toHaveBeenLastCalledWith(true);
    fireEvent.click(pt.getByTestId('periodic-tab-steps'));
    expect(pt.getByTestId('ch2-steps-panel')).toBeTruthy();
    expect(pt.container.textContent).not.toContain('Thời gian');
    fireEvent.click(pt.getByTestId('periodic-tab-traps'));
    expect(pt.getByTestId('ch2-traps-panel')).toBeTruthy();
    expect(pt.container.textContent).not.toContain('Thời gian');
    fireEvent.click(pt.getByTestId('periodic-tab-practice'));
    expect(pt.container.textContent).toContain('Thời gian');
    expect(ptNotify).toHaveBeenLastCalledWith(false);
    cleanup();

    // Ch. 3 — IntermolecularGame Chặng 2 & 3
    const ch3Notify = vi.fn();
    const interItems = ALL_DATA.filter((x) => x.gameId === 'intermolecular');
    const ch3 = render(
      React.createElement(IntermolecularGame, {
        items: interItems,
        onScore: () => {},
        soundEnabled: false,
        teacherMode: false,
        globalStreak: 0,
        gradeFilter: '10',
        onTheoryViewChange: ch3Notify,
      }),
    );
    fireEvent.click(ch3.getByTestId('inter-tab-ch3-steps'));
    expect(ch3.getByTestId('ch3-steps-panel')).toBeTruthy();
    expect(ch3.container.textContent).not.toContain('Thời gian');
    expect(ch3Notify).toHaveBeenLastCalledWith(true);
    fireEvent.click(ch3.getByTestId('inter-tab-ch3-traps'));
    expect(ch3.getByTestId('ch3-traps-panel')).toBeTruthy();
    expect(ch3.container.textContent).not.toContain('Thời gian');
    expect(ch3Notify).toHaveBeenLastCalledWith(true);
    cleanup();

    // Ch. 4 — BalanceGame Chặng 3 (4 Bẫy) & Chặng 4 mở rộng (10 câu thực tế)
    const ch4Notify = vi.fn();
    const balItems = ALL_DATA.filter((x) => x.gameId === 'balance');
    const ch4 = render(
      React.createElement(BalanceGame, {
        items: balItems,
        allAllowedItems: balItems,
        onScore: () => {},
        soundEnabled: false,
        teacherMode: false,
        globalStreak: 0,
        gradeFilter: '10',
        onTheoryViewChange: ch4Notify,
      }),
    );
    fireEvent.click(ch4.getByTestId('balance-subtab-redox-traps'));
    expect(ch4.getByTestId('ch4-traps-panel')).toBeTruthy();
    expect(ch4.container.textContent).not.toContain('Thời gian');
    expect(ch4Notify).toHaveBeenLastCalledWith(true);
    fireEvent.click(ch4.getByTestId('balance-subtab-realworld'));
    expect(ch4.getByTestId('ch4-redox-realworld-panel')).toBeTruthy();
    expect(ch4.container.textContent).toContain('Thời gian');
    expect(ch4Notify).toHaveBeenLastCalledWith(false);
    cleanup();
    } finally {
      FEATURES.legacyGameTimers = prevLegacyTimers;
    }
  });

  it('5. Chống trùng lặp ID & đề bài trên toàn bộ ngân hàng câu hỏi Hóa học 10 (kể cả Ch. 4 thực tế 10 câu & Ch. 7 Halogen 51 câu)', () => {
    const g10Core = ALL_DATA.filter((it) => it.grade === 10);
    const combined = [
      ...g10Core,
      ...DATA_HALOGEN_PRACTICE,
      ...DATA_REDOX_REALWORLD,
    ];

    // Kiểm tra 100% ID duy nhất toàn bộ Lớp 10
    const seenIds = new Set();
    for (const it of combined) {
      expect(seenIds.has(it.id), `Trùng ID Lớp 10: ${it.id}`).toBe(false);
      seenIds.add(it.id);
    }

    // Kiểm tra 100% câu hỏi/đề bài dài (> 25 ký tự) không trùng nhau chéo giữa các module Lớp 10
    const seenPrompts = new Map();
    for (const it of combined) {
      const rawText = (it.question || it.prompt || '').trim().toLowerCase().replace(/\s+/g, ' ');
      if (rawText.length <= 25) continue;
      // Ngoại trừ các câu dạng kéo thả/sắp xếp dùng chung câu lệnh ngắn hoặc công thức khung giống nhau theo đề tài
      if (it.gameId === 'lewis' || it.gameId === 'orbital' || it.gameId === 'balance') continue;
      expect(
        seenPrompts.has(rawText),
        `Trùng đề bài giữa ${it.id} và ${seenPrompts.get(rawText)}: ${rawText.slice(0, 80)}`,
      ).toBe(false);
      seenPrompts.set(rawText, it.id);
    }

    // Kiểm tra đủ 10 câu thực tế Ch. 4 (5 Đúng/Sai + 5 Trả lời ngắn), đủ gợi ý & giải thích
    expect(DATA_REDOX_REALWORLD).toHaveLength(10);
    expect(DATA_REDOX_REALWORLD.filter((q) => q.mode === 'true_false')).toHaveLength(5);
    expect(DATA_REDOX_REALWORLD.filter((q) => q.mode === 'short_answer')).toHaveLength(5);
    for (const q of DATA_REDOX_REALWORLD) {
      expect(Array.isArray(q.stepByStepHint) && q.stepByStepHint.length >= 2, `Thiếu hint ở ${q.id}`).toBe(true);
      expect(Boolean(q.coreExplanation && q.coreExplanation.length > 20), `Thiếu giải thích ở ${q.id}`).toBe(true);
    }
  });
});
