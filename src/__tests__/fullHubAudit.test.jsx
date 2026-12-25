// @vitest-environment jsdom
import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, fireEvent, cleanup } from '@testing-library/react';

import { ALL_DATA } from '../data';
import BalanceGame from '../components/games/BalanceGame';
import ThermoKineticsGame from '../components/games/ThermoKineticsGame';
import IntermolecularGame from '../components/games/IntermolecularGame';
import HybridizationGame from '../components/games/HybridizationGame';
import LewisGame from '../components/games/LewisGame';
import LabGame from '../components/games/LabGame';
import IRGame from '../components/games/IRGame';
import NomenclatureGame from '../components/games/NomenclatureGame';

const DATA_DIR = path.resolve(process.cwd(), 'src/data');
const LATEX_RE = /\$[^$\n]+\$|\\(frac|rightarrow|leftarrow|leftrightarrow|rightleftharpoons|text|Delta|times|cdot|alpha|beta|gamma|sigma|pi)|_\{[^}]*\}|\^\{[^}]*\}/;

afterEach(() => {
  cleanup();
});

describe('Audit toàn diện ChemGames Hub — Dữ liệu, HUD Lý thuyết & Đổi khối lớp', () => {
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
    fireEvent.click(ir.getByTestId('ir-subtab-4'));
    expect(irNotify).toHaveBeenLastCalledWith(false);
    cleanup();

    // 2g. LewisGame — Tab Minh họa & t°s, t°nc (Lý thuyết)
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
    fireEvent.click(lewis.getByTestId('lewis-tab-compare'));
    expect(lewis.container.textContent).not.toContain('Thời gian');
    expect(lewisNotify).toHaveBeenLastCalledWith(true);
    cleanup();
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
});
