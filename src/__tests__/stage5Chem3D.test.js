import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

import App from '../App';
import Chem3DViewerModal from '../components/Chem3DViewerModal';
import { TeacherPanel } from '../components/SharedUI';
import HybridLessonPanel from '../components/games/HybridLessonPanel';
import HybridizationGame from '../components/games/HybridizationGame';
import {
  HybridAtomicSvgContent,
  MoleculeHybridOverlapSvgContent,
  CollisionOrbitalSvgContent,
  VseprMoleculeSvgContent,
} from '../components/games/HybridSvgDiagrams';
import { TeacherSessionContext } from '../utils/worksheetContext';
import { ALL_DATA, GAMES } from '../data';
import {
  CHEM_3D_BY_ID,
  CHEM_3D_CATALOG,
  CPK_COLORS,
  HYBRID_QUICK_PRESETS,
  SCIENTIFIC_ORBITAL_PALETTE,
  getChem3DModelById,
} from '../data/chem3dCatalog';
import {
  clamp3DZoom,
  computeBondAngleArc3D,
  computeOverlapState,
  extractStepByStepReveal,
  hitTestProjectedAtoms,
  interpolateHybridOrbitals,
  projectPoint3D,
  rotatePoint3D,
  sortPrimitivesByDepth,
} from '../utils/chem3dEngine';
import { resolveItem3DModel, searchChem3DCatalog } from '../utils/chem3dMapper';
import {
  buildChem3DSyncPacket,
  buildRevealSyncPacket,
  createLiveRoomSession,
} from '../utils/liveRoomSync';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const LATEX_RE = /\\frac|\\rightarrow|\\text|\$(?!\{)[^$\n]+\$/;

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
    clear: () => map.clear(),
  };
}

function withSimulatedWindow({ pathname = '/', search = '' }, fn) {
  const hadWin = Object.prototype.hasOwnProperty.call(globalThis, 'window');
  const prevWin = globalThis.window;
  globalThis.window = {
    location: {
      origin: 'https://chemgames.local',
      pathname,
      search,
      hash: '',
      href: `https://chemgames.local${pathname}${search}`,
    },
    sessionStorage: createMemoryStorage(),
    localStorage: createMemoryStorage(),
    history: { replaceState: vi.fn(), pushState: vi.fn() },
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  };
  try {
    return fn();
  } finally {
    if (hadWin) globalThis.window = prevWin;
    else delete globalThis.window;
  }
}

function createMockP2PBus() {
  const peers = new Map();
  let seq = 0;
  return (config, topic) => {
    seq += 1;
    const myId = `p_${seq}_${topic}`;
    const handlers = new Map();
    const joinHandlers = new Set();
    const existing = Array.from(peers.values());
    const rec = { id: myId, handlers, joinHandlers };
    peers.set(myId, rec);

    return {
      makeAction: (ns) => ({
        send: (data) => {
          for (const [id, other] of peers.entries()) {
            if (id !== myId) other.handlers.get(ns)?.(data, { peerId: myId });
          }
          return Promise.resolve();
        },
        onMessage: (fn) => {
          handlers.set(ns, fn);
          return () => handlers.delete(ns);
        },
      }),
      onPeerJoin: (fn) => {
        joinHandlers.add(fn);
        existing.forEach((o) => {
          fn({ peerId: o.id });
          o.joinHandlers.forEach((jh) => jh({ peerId: myId }));
        });
        return () => joinHandlers.delete(fn);
      },
      onPeerLeave: () => () => {},
      onError: () => () => {},
      leave: () => peers.delete(myId),
    };
  };
}

describe('Giai đoạn 5 — Hệ thống Minh họa 3D Tương tác (8–12) & Trình chiếu Từng Bước phủ 100% 1.079 học liệu', () => {
  it('1. Bao phủ toàn bộ 1.079 học liệu (16 trò chơi, Lớp 8–12): ánh xạ 3D chính xác (ẩn khi không có mẫu phù hợp), Trình chiếu 3 bước đủ 100% và 0 LaTeX', () => {
    expect(ALL_DATA.length).toBeGreaterThanOrEqual(1079);
    expect(GAMES.length).toBeGreaterThanOrEqual(16);

    const seenGameIds = new Set();
    const seenGrades = new Set();
    let matched3DCount = 0;

    for (const item of ALL_DATA) {
      seenGameIds.add(item.gameId);
      seenGrades.add(item.grade);

      const mod = resolveItem3DModel(item);
      if (mod) {
        matched3DCount += 1;
        expect(typeof mod.id).toBe('string');
        expect(mod.id.length).toBeGreaterThan(2);
        expect(typeof mod.title).toBe('string');
        expect(mod.title.length).toBeGreaterThan(3);
        expect(LATEX_RE.test(`${mod.title} ${mod.formula} ${mod.desc || ''}`)).toBe(false);
      }

      const rev = extractStepByStepReveal(item);
      expect(rev.step1Prompt.length, `Thiếu đề Bước 1 ở ${item.id}`).toBeGreaterThan(0);
      expect(Array.isArray(rev.step2Hints)).toBe(true);
      expect(rev.step3Answer.length, `Thiếu đáp án Bước 3 ở ${item.id}`).toBeGreaterThan(0);
      expect(LATEX_RE.test(`${rev.step1Prompt} ${rev.step2Hints.join(' ')} ${rev.step3Answer} ${rev.step3Core}`)).toBe(false);
    }

    expect(matched3DCount).toBeGreaterThan(500);
    expect(seenGameIds.size).toBe(GAMES.length);
    expect([...seenGrades].sort((a, b) => a - b)).toEqual([7, 8, 9, 10, 11, 12]);
  });

  it('2. Dữ liệu hình học 3D chuẩn: AO (s, p, d), Lai hóa (sp, sp², sp³), Xen phủ σ/π, Hữu cơ CPK, Pin điện & Phức chất 12', () => {
    expect(CPK_COLORS.C).toMatchObject({ hex: '#56637A', border: '#2B3648' });
    expect(CPK_COLORS.H.hex).toBe('#E3E9F1');
    expect(CPK_COLORS.N.hex).toBe('#3566DB');
    expect(CPK_COLORS.O.hex).toBe('#D93A32');
    expect(CPK_COLORS.LP.hex).toBe('#F2C230');

    expect(CHEM_3D_BY_ID.ao_s.aoType).toBe('s');
    expect(CHEM_3D_BY_ID.ao_px.aoType).toBe('px');
    expect(CHEM_3D_BY_ID.ao_py.aoType).toBe('py');
    expect(CHEM_3D_BY_ID.ao_pz.aoType).toBe('pz');
    expect(CHEM_3D_BY_ID.ao_d.aoType).toBe('d');

    // Lai hóa sp (2 thùy + 2 AO p thuần), sp² (3 thùy + 1 AO p thuần), sp³ (4 thùy tứ diện)
    const sp = interpolateHybridOrbitals('sp', 100);
    const sp2 = interpolateHybridOrbitals('sp2', 100);
    const sp3 = interpolateHybridOrbitals('sp3', 100);
    expect(sp.hybridLobes).toHaveLength(2);
    expect(sp.unhybridized).toHaveLength(2);
    expect(sp2.hybridLobes).toHaveLength(3);
    expect(sp2.unhybridized).toHaveLength(1);
    expect(sp3.hybridLobes).toHaveLength(4);
    expect(sp3.unhybridized).toHaveLength(0);

    // Xen phủ σ / π tiến lại gần 0% -> 100%
    const far = computeOverlapState('triple', 0);
    const near = computeOverlapState('triple', 100);
    expect(near.separation).toBeLessThan(far.separation);
    expect(far.sigmaStrength).toBe(0);
    expect(near.sigmaStrength).toBe(1);
    expect(near.piCount).toBe(2);
    expect(near.piStrength).toBe(1);

    // Phức chất Lớp 12 đủ 3 hình học: Tứ diện, Vuông phẳng (Cisplatin), Bát diện
    expect(getChem3DModelById('coord_zn_oh4').coordGeometry).toBe('tetrahedral');
    expect(getChem3DModelById('coord_co_cl4').coordGeometry).toBe('tetrahedral');
    expect(getChem3DModelById('coord_cisplatin').coordGeometry).toBe('square_planar');
    expect(getChem3DModelById('coord_cu_h2o6').coordGeometry).toBe('octahedral');
    expect(getChem3DModelById('coord_fe_cn6').coordGeometry).toBe('octahedral');

    // Tìm kiếm thư viện theo lớp & từ khóa
    expect(searchChem3DCatalog({ query: 'Cisplatin', grade: '12' }).some((m) => m.id === 'coord_cisplatin')).toBe(true);
    expect(searchChem3DCatalog({ query: 'Glucose', grade: '12' }).some((m) => m.id === 'org_glucose')).toBe(true);
    expect(searchChem3DCatalog({ query: 'NO₂', grade: '11' }).some((m) => m.id === 'sim_lechatelier_no2')).toBe(true);

    // Kiểm tra 0 LaTeX trên toàn bộ các file Giai đoạn 5 & module Lai hóa
    for (const relPath of [
      'src/data/chem3dCatalog.js',
      'src/utils/chem3dEngine.js',
      'src/utils/chem3dMapper.js',
      'src/components/Chem3DViewerModal.jsx',
      'src/components/games/HybridSvgDiagrams.jsx',
      'src/components/games/HybridLessonPanel.jsx',
      'src/components/games/HybridizationGame.jsx',
    ]) {
      const content = readFileSync(path.resolve(ROOT, relPath), 'utf8');
      expect(LATEX_RE.test(content), `Phát hiện LaTeX trong ${relPath}`).toBe(false);
    }
  });

  it('3. Phép quay 3D 3 trục (rotX, rotY, rotZ) bảo toàn độ dài liên kết, Zoom, Depth-Sort & Hit-Test nguyên tử', () => {
    const v = [1.25, -0.84, 0.96];
    const lenBefore = Math.hypot(...v);
    const rotated = rotatePoint3D(v, { rotX: 0.72, rotY: -1.15, rotZ: 0.44 });
    const lenAfter = Math.hypot(...rotated);
    expect(lenAfter).toBeCloseTo(lenBefore, 6);

    const pZoom1 = projectPoint3D([1, 0, 0], { rotX: 0, rotY: 0, rotZ: 0, zoom: 1, width: 600, height: 400 });
    const pZoom2 = projectPoint3D([1, 0, 0], { rotX: 0, rotY: 0, rotZ: 0, zoom: 1.8, width: 600, height: 400 });
    expect(pZoom2.sx - 300).toBeGreaterThan(pZoom1.sx - 300);
    expect(clamp3DZoom(99)).toBe(2.6);
    expect(clamp3DZoom(0.05)).toBe(0.45);

    const sorted = sortPrimitivesByDepth([{ id: 'front', depth: 1.5 }, { id: 'back', depth: -1.2 }]);
    expect(sorted.map((x) => x.id)).toEqual(['back', 'front']);

    const hit = hitTestProjectedAtoms(
      [
        { atomIndex: 0, sx: 200, sy: 200, depth: -0.8, pixelRadius: 16 },
        { atomIndex: 1, sx: 202, sy: 201, depth: 0.9, pixelRadius: 16 },
      ],
      201,
      200,
    );
    expect(hit.atomIndex).toBe(1); // Ưu tiên nguyên tử ở phía trước camera
  });

  it('4. Đồng bộ góc xoay 3D & Trình chiếu Từng Bước (Step 1 -> 2 -> 3) qua WebRTC P2P + Render UI không lộ đáp án', async () => {
    const joinRoomImpl = createMockP2PBus();
    const student3DLog = [];
    const studentRevealLog = [];

    const teacher = await createLiveRoomSession({
      roomCode: 'C3D812',
      role: 'teacher',
      joinRoomImpl,
    });
    const student = await createLiveRoomSession({
      roomCode: 'C3D812',
      role: 'student',
      joinRoomImpl,
      onChem3DSync: (pkt) => student3DLog.push(pkt),
      onRevealSync: (pkt) => studentRevealLog.push(pkt),
    });

    teacher.sendChem3D(
      {
        modelId: 'coord_cisplatin',
        open: true,
        fullscreen: true,
        rotX: 0.65,
        rotY: -1.12,
        rotZ: 0.2,
        zoom: 1.35,
        sliderVal: 90,
        activeGroupId: 'cis_cl',
        layers: { showSigma: true, showPi1: false, showPi2: true, showAngles: true, showLonePairs: true },
      },
      { immediate: true },
    );
    expect(student3DLog).toHaveLength(1);
    expect(student3DLog[0]).toMatchObject({
      kind: 'chem3d',
      modelId: 'coord_cisplatin',
      open: true,
      fullscreen: true,
      rotX: 0.65,
      rotY: -1.12,
      zoom: 1.35,
      activeGroupId: 'cis_cl',
      layers: { showSigma: true, showPi1: false, showPi2: true, showAngles: true, showLonePairs: true },
    });

    teacher.sendReveal({
      active: true,
      step: 2,
      questionId: 'drl_10_1',
      modelId: 'atom_bohr_c',
    });
    expect(studentRevealLog).toHaveLength(1);
    expect(studentRevealLog[0]).toMatchObject({
      kind: 'reveal',
      active: true,
      step: 2,
      questionId: 'drl_10_1',
    });

    expect(buildChem3DSyncPacket({ modelId: 'mol_h2o', zoom: 5 }).zoom).toBe(2.6);
    expect(buildRevealSyncPacket({ active: true, step: 9 }).step).toBe(3);

    teacher.close();
    student.close();

    // Kiểm tra render Chem3DViewerModal (z-[38] dưới Laser z-40)
    const viewerHtml = renderToStaticMarkup(
      React.createElement(Chem3DViewerModal, {
        open: true,
        model: CHEM_3D_CATALOG[0],
        libraryMode: true,
      }),
    );
    expect(viewerHtml).toContain('data-testid="chem3d-viewer-container"');
    expect(viewerHtml).toContain('z-[38]');
    expect(viewerHtml).toContain('data-testid="chem3d-stage-canvas"');
    expect(viewerHtml).toContain('data-testid="chem3d-library-sidebar"');
    expect(viewerHtml).toContain('data-testid="chem3d-search-input"');
    expect(LATEX_RE.test(viewerHtml)).toBe(false);

    // Chế độ Học sinh: hiện nút "🧊 Minh họa 3D: ...", ẩn TeacherPanel & ẩn nút Trình chiếu GV, nhưng nhận được Bước 2 từ P2P
    const sampleItem = ALL_DATA.find((x) => x.gameId === 'electro_eq' && x.grade === 12) || ALL_DATA[0];
    const studentQuestionBarHtml = renderToStaticMarkup(
      React.createElement(
        TeacherSessionContext.Provider,
        {
          value: {
            isTeacher: false,
            syncedStepReveal: { active: true, step: 2, questionId: sampleItem.id },
          },
        },
        React.createElement(TeacherPanel, {
          enabled: false,
          items: [sampleItem],
          currentIndex: 0,
          onSelectIndex: () => {},
          currentItem: sampleItem,
        }),
      ),
    );
    expect(studentQuestionBarHtml).toContain('data-testid="open-chem3d-inline-btn"');
    expect(studentQuestionBarHtml).toContain('Minh họa 3D:');
    expect(studentQuestionBarHtml).not.toContain('data-testid="toggle-step-reveal-btn"');
    expect(studentQuestionBarHtml).not.toContain('CHẾ ĐỘ GIÁO VIÊN');
    expect(studentQuestionBarHtml).toContain('data-testid="step-by-step-reveal-panel"');
    expect(studentQuestionBarHtml).toContain('data-testid="reveal-step-2-content"');
    expect(studentQuestionBarHtml).not.toContain('data-testid="reveal-step-3-content"');

    // Header App.jsx có nút Thư viện 3D (8–12)
    const appHtml = withSimulatedWindow({ search: '?guest=1' }, () => renderToStaticMarkup(React.createElement(App)));
    expect(appHtml).toContain('data-testid="open-chem3d-library-btn"');
    expect(appHtml).toContain('Thư viện 3D (8–12)');
    expect(appHtml).not.toContain('role="dialog"');
    expect(LATEX_RE.test(appHtml)).toBe(false);
  });

  it('5. Bảng màu nền sáng đồng bộ (σ xanh lá, π₁ xanh dương, π₂ cam, cặp e tự do vàng), Sân khấu 3D Lai hóa, Layer Toggles, Cung góc 3D & Đồng bộ SVG 2D', () => {
    // 5.1 Kiểm tra bảng màu nền sáng đồng bộ hinh-mau.html (MAUTHUY)
    expect(SCIENTIFIC_ORBITAL_PALETTE.stageBgInner).toBe('#FFFFFF');
    expect(SCIENTIFIC_ORBITAL_PALETTE.stageBgOuter).toBe('#D5E0EE');
    expect(SCIENTIFIC_ORBITAL_PALETTE.sigma).toMatchObject({
      core: '#CDF3E2',
      start: '#0B8F63',
      end: '#0B7A55',
    });
    expect(SCIENTIFIC_ORBITAL_PALETTE.pi1).toMatchObject({
      start: '#3B78E7',
      end: '#1D4ED8',
    });
    expect(SCIENTIFIC_ORBITAL_PALETTE.pi2).toMatchObject({
      start: '#E8743B',
      end: '#B4481A',
    });
    expect(SCIENTIFIC_ORBITAL_PALETTE.lonePair).toMatchObject({
      start: '#F2C230',
      dot: '#6B4E05',
    });

    // Tách màu rạch ròi giữa các thùy lai hóa σ (xanh lá) và 2 mặt phẳng AO p thuần vuông góc (π₁ xanh dương vs π₂ cam)
    const spFull = interpolateHybridOrbitals('sp', 100);
    expect(spFull.hybridLobes.every((l) => l.color === '#0B8F63')).toBe(true);
    expect(spFull.unhybridized[0]).toMatchObject({ color: '#3B78E7', piKind: 'pi1' });
    expect(spFull.unhybridized[1]).toMatchObject({ color: '#E8743B', piKind: 'pi2' });

    // 5.2 Kiểm tra cung đo góc liên kết 3D trên toàn bộ 10 mẫu lai hóa trọng tâm
    const requiredHybIds = [
      ['hyb_sp_becl2', 180],
      ['hyb_sp_c2h2', 180],
      ['hyb_sp_co2', 180],
      ['hyb_sp2_bf3', 120],
      ['hyb_sp2_c2h4', 120],
      ['hyb_sp2_c6h6', 120],
      ['hyb_sp2_so2', 119.5],
      ['hyb_sp3_ch4', 109.5],
      ['hyb_sp3_nh3', 107],
      ['hyb_sp3_h2o', 104.5],
    ];
    for (const [id, approxDeg] of requiredHybIds) {
      const m = getChem3DModelById(id);
      expect(m, `Thiếu mẫu 3D ${id}`).toBeTruthy();
      expect(m.isHybridStage).toBe(true);
      expect(m.angleArcSpec).toBeTruthy();
      const arc = computeBondAngleArc3D(m.angleArcSpec.vecA, m.angleArcSpec.vecB, {
        center: m.angleArcSpec.center,
      });
      expect(arc.arcPoints3D.length).toBeGreaterThan(10);
      expect(Math.abs(arc.degrees - approxDeg)).toBeLessThan(0.8);
    }

    // 5.3 Sân khấu 3D Lai hóa tự mở rộng max-w-4xl căn giữa vùng bài học (lg:left-72 không che Sidebar), bật sẵn tự xoay & đủ 5 Layer Toggles + Presets
    const hybModalHtml = renderToStaticMarkup(
      React.createElement(Chem3DViewerModal, {
        open: true,
        model: getChem3DModelById('hyb_sp_c2h2'),
        libraryMode: false,
      }),
    );
    expect(hybModalHtml).toContain('lg:left-72');
    expect(hybModalHtml).toContain('max-w-4xl');
    expect(hybModalHtml).toContain('Đang xoay 360°');
    expect(hybModalHtml).toContain('data-testid="chem3d-hybrid-presets"');
    for (const grp of HYBRID_QUICK_PRESETS) {
      for (const preset of grp.items) {
        expect(hybModalHtml).toContain(`data-testid="chem3d-preset-${preset.id}"`);
      }
    }
    for (const toggleId of [
      'chem3d-layer-toggles',
      'chem3d-layer-sigma',
      'chem3d-layer-pi1',
      'chem3d-layer-pi2',
      'chem3d-layer-angle',
      'chem3d-layer-lp',
      'chem3d-morph-0',
      'chem3d-morph-50',
      'chem3d-morph-100',
    ]) {
      expect(hybModalHtml).toContain(`data-testid="${toggleId}"`);
    }

    // 5.4 Kiểm tra đồng bộ bảng màu mới trên SVG 2D (loại bỏ tím cũ #A855F7 / #8B5CF6) & nút mở thẳng 3D trong bài giảng + game
    const svgMarkup = renderToStaticMarkup(
      React.createElement(
        'svg',
        null,
        React.createElement(HybridAtomicSvgContent, { sCount: 1, pCount: 1 }),
        React.createElement(MoleculeHybridOverlapSvgContent, { molKey: 'C2H2', formula: 'C₂H₂', pCount: 1 }),
        React.createElement(MoleculeHybridOverlapSvgContent, { molKey: 'NH3', formula: 'NH₃', pCount: 3 }),
        React.createElement(CollisionOrbitalSvgContent, {
          item: {
            formula: 'C₂H₂',
            bondOrderType: 'triple',
            atom1: { sym: 'C', config: '2s²2p²' },
            atom2: { sym: 'C', config: '2s²2p²' },
          },
          colAO1: 'p',
          colAO2: 'p',
          colBond: 'pi',
          collided: true,
          tripleLayer: 'all',
        }),
        React.createElement(VseprMoleculeSvgContent, { vseprKey: 'H2O', angle: '104,5°', revealed: false }),
        React.createElement(VseprMoleculeSvgContent, { vseprKey: 'H2O', angle: '104,5°', revealed: true }),
      ),
    );
    expect(svgMarkup).toContain('#0B8F63');
    expect(svgMarkup).toContain('#3B78E7');
    expect(svgMarkup).toContain('#E8743B');
    expect(svgMarkup).toContain('#F2C230');
    expect(svgMarkup).not.toContain('#A855F7');
    expect(svgMarkup).not.toContain('#8B5CF6');
    expect(svgMarkup).not.toContain('Cyan');
    expect(svgMarkup).toContain('?°'); // Chống lộ đáp án khi revealed = false
    expect(svgMarkup).toContain('104,5°'); // Hiện góc & cặp e tự do khi revealed = true

    const lessonHtml = renderToStaticMarkup(React.createElement(HybridLessonPanel, { onGoPractice: () => {} }));
    expect(lessonHtml).toContain('data-testid="scientific-palette-legend"');
    expect(lessonHtml).toContain('data-testid="lesson-open-3d-btn"');

    const hybItems = ALL_DATA.filter((x) => x.gameId === 'hybridization');
    const hybGameHtml = renderToStaticMarkup(
      React.createElement(HybridizationGame, {
        items: hybItems,
        onScore: () => {},
        soundEnabled: false,
        teacherMode: false,
        globalStreak: 0,
        onResetFilter: () => {},
        initialTab: 'practice',
      }),
    );
    expect(hybGameHtml).toContain('data-testid="hyb-direct-3d-btn"');
    expect(LATEX_RE.test(hybGameHtml)).toBe(false);
  });
});
