import React, { memo, useCallback, useMemo, useRef, useState } from 'react';
import { MousePointer2, Trash2, RotateCcw, Sparkles } from '../Icons';
import { playSound } from '../../utils/helpers';
import {
  parseFormulaToGraph,
  computeFittedViewBox,
} from '../../utils/formulaToGraph';

export const MINI_BUILDER_GRID = 24;
export const MINI_BUILDER_VIEWBOX = '0 0 504 264';
export const MINI_BUILDER_ATOM_R = 18;

export const MINI_BUILDER_ELEMENTS = [
  { el: 'C', lk: '4LK' },
  { el: 'H', lk: '1LK' },
  { el: 'O', lk: '2LK' },
  { el: 'N', lk: '3LK' },
  { el: 'F', lk: '1LK' },
  { el: 'Cl', lk: '1LK' },
  { el: 'Br', lk: '1LK' },
  { el: 'S', lk: '2LK' },
  { el: 'P', lk: '3LK' },
];

const ATOM_STYLES = {
  C: { fill: '#F1F5F9', stroke: '#1B263B', text: '#1B263B' },
  H: { fill: '#FFFFFF', stroke: '#475569', text: '#1B263B' },
  O: { fill: '#FEE2E2', stroke: '#DC2626', text: '#B91C1C' },
  N: { fill: '#DBEAFE', stroke: '#1D4ED8', text: '#1E40AF' },
  F: { fill: '#CCFBF1', stroke: '#0D9488', text: '#0F766E' },
  Cl: { fill: '#DCFCE7', stroke: '#16A34A', text: '#15803D' },
  Br: { fill: '#FFEDD5', stroke: '#C2410C', text: '#9A3412' },
  S: { fill: '#FEF9C3', stroke: '#CA8A04', text: '#854D0E' },
  P: { fill: '#EDE9FE', stroke: '#7C3AED', text: '#5B21B6' },
};

export const DEFAULT_EB_LOOKUP = {
  'C–H': 414,
  'C–C': 347,
  'C=C': 614,
  'C≡C': 839,
  'C–O': 358,
  'C=O': 745,
  'O–H': 467,
  'N–H': 391,
  'N–N': 160,
  'N=N': 418,
  'N≡N': 945,
  'H–Cl': 431,
  'H–F': 565,
  'H–Br': 366,
  'Cl–Cl': 243,
  'Br–Br': 193,
  'F–F': 159,
  'H–H': 436,
  'O=O': 498,
  'S–H': 363,
  'P–H': 322,
  'C–N': 305,
  'C–Cl': 339,
  'C–F': 485,
  'C–Br': 276,
};

const BOND_SYMBOL_BY_ORDER = { 1: '–', 2: '=', 3: '≡' };

const ELEMENT_ORDER_RANK = {
  C: 1,
  N: 2,
  O: 3,
  S: 4,
  P: 5,
  H: 6,
  F: 7,
  Cl: 8,
  Br: 9,
};

/**
 * Chuẩn hóa tên loại liên kết theo đúng thứ tự quen thuộc trong SGK (vd: C–H, C=O, O–H, N–H, H–Cl).
 */
export function canonicalizeBondType(elA, elB, order = 1) {
  const sym = BOND_SYMBOL_BY_ORDER[order] || '–';
  if (elA === elB) return `${elA}${sym}${elB}`;
  const pair = [elA, elB];
  if (pair.includes('H') && (pair.includes('F') || pair.includes('Cl') || pair.includes('Br'))) {
    const other = elA === 'H' ? elB : elA;
    return `H${sym}${other}`;
  }
  const rA = ELEMENT_ORDER_RANK[elA] ?? 50;
  const rB = ELEMENT_ORDER_RANK[elB] ?? 50;
  return rA <= rB ? `${elA}${sym}${elB}` : `${elB}${sym}${elA}`;
}

/**
 * 6 mẫu CTCT nạp nhanh cho chế độ Modify (tọa độ snap lưới 24px)
 */
export const MINI_STRUCTURE_PRESETS = [
  {
    id: 'propane',
    chipLabel: 'C₃H₈',
    label: 'Propane (C₃H₈)',
    formulaHint: 'CH₃–CH₂–CH₃',
    atoms: [
      { id: 'a1', el: 'C', x: 144, y: 144 },
      { id: 'a2', el: 'C', x: 240, y: 144 },
      { id: 'a3', el: 'C', x: 336, y: 144 },
      { id: 'a4', el: 'H', x: 72, y: 144 },
      { id: 'a5', el: 'H', x: 144, y: 72 },
      { id: 'a6', el: 'H', x: 144, y: 216 },
      { id: 'a7', el: 'H', x: 240, y: 72 },
      { id: 'a8', el: 'H', x: 240, y: 216 },
      { id: 'a9', el: 'H', x: 336, y: 72 },
      { id: 'a10', el: 'H', x: 408, y: 144 },
      { id: 'a11', el: 'H', x: 336, y: 216 },
    ],
    bonds: [
      { id: 'b1', from: 'a1', to: 'a2', order: 1 },
      { id: 'b2', from: 'a2', to: 'a3', order: 1 },
      { id: 'b3', from: 'a1', to: 'a4', order: 1 },
      { id: 'b4', from: 'a1', to: 'a5', order: 1 },
      { id: 'b5', from: 'a1', to: 'a6', order: 1 },
      { id: 'b6', from: 'a2', to: 'a7', order: 1 },
      { id: 'b7', from: 'a2', to: 'a8', order: 1 },
      { id: 'b8', from: 'a3', to: 'a9', order: 1 },
      { id: 'b9', from: 'a3', to: 'a10', order: 1 },
      { id: 'b10', from: 'a3', to: 'a11', order: 1 },
    ],
    lonePairs: [],
  },
  {
    id: 'propene',
    chipLabel: 'C₃H₆',
    label: 'Propene (C₃H₆)',
    formulaHint: 'CH₂=CH–CH₃',
    atoms: [
      { id: 'a1', el: 'C', x: 144, y: 144 },
      { id: 'a2', el: 'C', x: 240, y: 144 },
      { id: 'a3', el: 'C', x: 336, y: 144 },
      { id: 'a4', el: 'H', x: 96, y: 72 },
      { id: 'a5', el: 'H', x: 96, y: 216 },
      { id: 'a6', el: 'H', x: 240, y: 72 },
      { id: 'a7', el: 'H', x: 336, y: 72 },
      { id: 'a8', el: 'H', x: 408, y: 144 },
      { id: 'a9', el: 'H', x: 336, y: 216 },
    ],
    bonds: [
      { id: 'b1', from: 'a1', to: 'a2', order: 2 },
      { id: 'b2', from: 'a2', to: 'a3', order: 1 },
      { id: 'b3', from: 'a1', to: 'a4', order: 1 },
      { id: 'b4', from: 'a1', to: 'a5', order: 1 },
      { id: 'b5', from: 'a2', to: 'a6', order: 1 },
      { id: 'b6', from: 'a3', to: 'a7', order: 1 },
      { id: 'b7', from: 'a3', to: 'a8', order: 1 },
      { id: 'b8', from: 'a3', to: 'a9', order: 1 },
    ],
    lonePairs: [],
  },
  {
    id: 'formic_acid',
    chipLabel: 'HCOOH',
    label: 'Formic acid (HCOOH)',
    formulaHint: 'H–C(=O)–O–H',
    atoms: [
      { id: 'a1', el: 'H', x: 120, y: 144 },
      { id: 'a2', el: 'C', x: 216, y: 144 },
      { id: 'a3', el: 'O', x: 216, y: 72 },
      { id: 'a4', el: 'O', x: 312, y: 144 },
      { id: 'a5', el: 'H', x: 384, y: 144 },
    ],
    bonds: [
      { id: 'b1', from: 'a1', to: 'a2', order: 1 },
      { id: 'b2', from: 'a2', to: 'a3', order: 2 },
      { id: 'b3', from: 'a2', to: 'a4', order: 1 },
      { id: 'b4', from: 'a4', to: 'a5', order: 1 },
    ],
    lonePairs: [
      { id: 'lp1', atomId: 'a3', angleDeg: -135 },
      { id: 'lp2', atomId: 'a3', angleDeg: -45 },
      { id: 'lp3', atomId: 'a4', angleDeg: -90 },
      { id: 'lp4', atomId: 'a4', angleDeg: 90 },
    ],
  },
  {
    id: 'propanoic_acid',
    chipLabel: 'C₂H₅COOH',
    label: 'Propanoic acid (C₂H₅COOH)',
    formulaHint: 'CH₃–CH₂–COOH',
    ...(() => {
      const parsed = parseFormulaToGraph('C2H5COOH');
      return {
        atoms: parsed.graph.atoms,
        bonds: parsed.graph.bonds,
        lonePairs: parsed.graph.lonePairs,
        viewBox: parsed.graph.viewBox,
      };
    })(),
  },
  {
    id: 'ammonia',
    chipLabel: 'NH₃',
    label: 'Ammonia (NH₃)',
    formulaHint: 'NH₃',
    atoms: [
      { id: 'a1', el: 'N', x: 240, y: 120 },
      { id: 'a2', el: 'H', x: 168, y: 192 },
      { id: 'a3', el: 'H', x: 240, y: 216 },
      { id: 'a4', el: 'H', x: 312, y: 192 },
    ],
    bonds: [
      { id: 'b1', from: 'a1', to: 'a2', order: 1 },
      { id: 'b2', from: 'a1', to: 'a3', order: 1 },
      { id: 'b3', from: 'a1', to: 'a4', order: 1 },
    ],
    lonePairs: [{ id: 'lp1', atomId: 'a1', angleDeg: -90 }],
  },
  {
    id: 'methanol',
    chipLabel: 'CH₃OH',
    label: 'Methanol (CH₃OH)',
    formulaHint: 'CH₃–O–H',
    atoms: [
      { id: 'a1', el: 'C', x: 192, y: 144 },
      { id: 'a2', el: 'H', x: 120, y: 144 },
      { id: 'a3', el: 'H', x: 192, y: 72 },
      { id: 'a4', el: 'H', x: 192, y: 216 },
      { id: 'a5', el: 'O', x: 288, y: 144 },
      { id: 'a6', el: 'H', x: 360, y: 144 },
    ],
    bonds: [
      { id: 'b1', from: 'a1', to: 'a2', order: 1 },
      { id: 'b2', from: 'a1', to: 'a3', order: 1 },
      { id: 'b3', from: 'a1', to: 'a4', order: 1 },
      { id: 'b4', from: 'a1', to: 'a5', order: 1 },
      { id: 'b5', from: 'a5', to: 'a6', order: 1 },
    ],
    lonePairs: [
      { id: 'lp1', atomId: 'a5', angleDeg: -90 },
      { id: 'lp2', atomId: 'a5', angleDeg: 90 },
    ],
  },
];

export function clonePresetGraph(presetId) {
  const found = MINI_STRUCTURE_PRESETS.find((p) => p.id === presetId) || MINI_STRUCTURE_PRESETS[0];
  const atoms = found.atoms.map((a) => ({ ...a }));
  return {
    atoms,
    bonds: found.bonds.map((b) => ({ ...b })),
    lonePairs: found.lonePairs.map((lp) => ({ ...lp })),
    viewBox: found.viewBox || computeFittedViewBox(atoms),
  };
}

/**
 * Tự động tính 4 đáp án chuẩn (σ, π, cặp e dùng chung, cặp e riêng) từ đồ thị CTCT.
 */
export function computeSigmaPiFromGraph(graph) {
  const bonds = graph?.bonds || [];
  const lonePairs = graph?.lonePairs || [];
  let sigma = 0;
  let pi = 0;
  for (const b of bonds) {
    sigma += 1;
    if (b.order === 2) pi += 1;
    else if (b.order === 3) pi += 2;
  }
  return {
    sigma,
    pi,
    sharedPairs: sigma + pi,
    lonePairs: lonePairs.length,
  };
}

/**
 * Tự động gom nhóm & đếm từng loại liên kết trên đồ thị CTCT kèm tra cứu E_b chuẩn (giữ nguyên giá trị GV đã chỉnh tay).
 */
export function computeBondEnergyRowsFromGraph(graph, existingEnergyMap = {}) {
  const atoms = graph?.atoms || [];
  const bonds = graph?.bonds || [];
  const atomMap = new Map(atoms.map((a) => [a.id, a]));
  const countsByType = new Map();
  const annotatedBonds = [];

  for (const b of bonds) {
    const a1 = atomMap.get(b.from);
    const a2 = atomMap.get(b.to);
    if (!a1 || !a2) continue;
    const bondType = canonicalizeBondType(a1.el, a2.el, b.order || 1);
    const energy =
      existingEnergyMap[bondType] !== undefined && Number(existingEnergyMap[bondType]) > 0
        ? Math.round(Number(existingEnergyMap[bondType]))
        : DEFAULT_EB_LOOKUP[bondType] ?? 350;
    countsByType.set(bondType, (countsByType.get(bondType) || 0) + 1);
    annotatedBonds.push({ ...b, bondType, energy });
  }

  const rows = [];
  let idx = 1;
  for (const [type, count] of countsByType.entries()) {
    const energy =
      existingEnergyMap[type] !== undefined && Number(existingEnergyMap[type]) > 0
        ? Math.round(Number(existingEnergyMap[type]))
        : DEFAULT_EB_LOOKUP[type] ?? 350;
    rows.push({
      id: `cr_g_${idx++}_${type}`,
      type,
      count: String(count),
      energy: String(energy),
    });
  }

  return { rows, annotatedBonds };
}

function trimLineEnds(x1, y1, x2, y2, r) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const d = Math.hypot(dx, dy) || 1;
  const ux = dx / d;
  const uy = dy / d;
  return {
    sx1: x1 + ux * r,
    sy1: y1 + uy * r,
    sx2: x2 - ux * r,
    sy2: y2 - uy * r,
    nx: -uy,
    ny: ux,
  };
}

function pickNextLonePairAngle(atom, allAtoms, bonds, existingLps) {
  const usedAngles = existingLps.map((lp) => ((lp.angleDeg % 360) + 360) % 360);
  const bondAngles = bonds
    .filter((b) => b.from === atom.id || b.to === atom.id)
    .map((b) => {
      const otherId = b.from === atom.id ? b.to : b.from;
      const other = allAtoms.find((a) => a.id === otherId);
      if (!other) return null;
      const deg = (Math.atan2(other.y - atom.y, other.x - atom.x) * 180) / Math.PI;
      return ((deg % 360) + 360) % 360;
    })
    .filter((x) => x !== null);

  const candidates = [-90, 90, 0, 180, -45, -135, 45, 135];
  let best = -90;
  let bestMinDist = -1;
  for (const cand of candidates) {
    const norm = ((cand % 360) + 360) % 360;
    const allBusy = [...usedAngles, ...bondAngles];
    if (allBusy.length === 0) return cand;
    const minDist = Math.min(
      ...allBusy.map((a) => {
        const diff = Math.abs(norm - a);
        return Math.min(diff, 360 - diff);
      }),
    );
    if (minDist > bestMinDist) {
      bestMinDist = minDist;
      best = cand;
    }
  }
  return best;
}

function parseViewBoxNumbers(vb) {
  const parts = String(vb || MINI_BUILDER_VIEWBOX)
    .trim()
    .split(/\s+/)
    .map(Number);
  if (parts.length === 4 && parts.every((n) => Number.isFinite(n))) {
    return { x: parts[0], y: parts[1], w: parts[2], h: parts[3] };
  }
  return { x: 0, y: 0, w: 504, h: 264 };
}

/**
 * Nền lưới chấm SVG tĩnh bằng <pattern> — bọc React.memo để không re-render khi kéo thả nguyên tử.
 */
const MemoDotGridBackground = memo(function MemoDotGridBackground({ x, y, w, h }) {
  return (
    <>
      <defs>
        <pattern
          id="msb-dot-grid"
          width={MINI_BUILDER_GRID}
          height={MINI_BUILDER_GRID}
          patternUnits="userSpaceOnUse"
        >
          <circle cx="12" cy="12" r="1.2" fill="#CBD5E1" />
        </pattern>
      </defs>
      <rect x={x} y={y} width={w} height={h} fill="url(#msb-dot-grid)" />
    </>
  );
});

/**
 * Cột công cụ bên trái kiểu Tab 1 Mục 5 — bọc React.memo để kéo thả trên SVG mượt 60fps.
 */
const MemoBuilderSidebar = memo(function MemoBuilderSidebar({
  tool,
  enableLonePairs,
  hasSelected,
  onSelectTool,
  onDeleteSelected,
  onClearAll,
}) {
  return (
    <div
      data-testid="msb-sidebar"
      className="lg:col-span-3 bg-white rounded-2xl p-3 border border-slate-200 shadow-xs space-y-3 h-fit min-w-0 box-border"
    >
      {/* 1. Nhóm Nguyên tử — lưới 3 cột có nhãn hóa trị nhỏ giống Tab 1 */}
      <div>
        <div className="text-xs font-bold text-slate-600 mb-1.5">Nguyên tử (Bấm đặt lên lưới)</div>
        <div className="grid grid-cols-3 gap-1.5">
          {MINI_BUILDER_ELEMENTS.map(({ el, lk }) => {
            const active = tool === `atom:${el}`;
            const st = ATOM_STYLES[el] || ATOM_STYLES.C;
            return (
              <button
                key={el}
                type="button"
                data-testid={`msb-el-${el}`}
                onClick={() => onSelectTool(active ? 'select' : `atom:${el}`)}
                style={
                  active
                    ? undefined
                    : { backgroundColor: st.fill, color: st.text, borderColor: st.stroke }
                }
                className={`rounded-xl py-1.5 px-1 border flex flex-col items-center justify-center cursor-pointer transition ${
                  active
                    ? 'bg-[#E84A27] text-white border-[#E84A27] shadow-xs'
                    : 'hover:opacity-90'
                }`}
              >
                <span className="font-bold text-xs sm:text-sm font-mono leading-none">{el}</span>
                <span className={`text-[10px] font-semibold font-mono mt-0.5 leading-none ${active ? 'text-white/90' : 'opacity-80'}`}>
                  {lk}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Nhóm Liên kết — 3 nút gọn */}
      <div>
        <div className="text-xs font-bold text-slate-600 mb-1.5">Liên kết (Bấm 2 nguyên tử)</div>
        <div className="grid grid-cols-3 gap-1.5">
          {[
            { order: 1, sym: '—', label: 'Đơn' },
            { order: 2, sym: '=', label: 'Đôi' },
            { order: 3, sym: '≡', label: 'Ba' },
          ].map((b) => {
            const active = tool === `bond:${b.order}`;
            return (
              <button
                key={b.order}
                type="button"
                data-testid={`msb-bond-${b.order}`}
                onClick={() => onSelectTool(active ? 'select' : `bond:${b.order}`)}
                className={`rounded-xl py-1.5 px-1 border flex flex-col items-center justify-center cursor-pointer transition ${
                  active
                    ? 'bg-[#1B263B] text-white border-[#1B263B] font-bold'
                    : 'bg-white text-[#1B263B] border-slate-200 hover:border-[#E84A27] font-semibold'
                }`}
              >
                <span className="text-sm font-bold font-mono leading-none">{b.sym}</span>
                <span className="text-[11px] mt-0.5 leading-none">{b.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Nhóm Thao tác */}
      <div className="space-y-1.5">
        <div className="text-xs font-bold text-slate-600">Thao tác</div>
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            data-testid="msb-tool-select"
            onClick={() => onSelectTool('select')}
            className={`rounded-xl py-1.5 px-2 border text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer transition ${
              tool === 'select'
                ? 'bg-[#1B263B] text-white border-[#1B263B]'
                : 'bg-white text-slate-700 border-slate-200 hover:border-[#1B263B]'
            }`}
          >
            <MousePointer2 className="w-3.5 h-3.5" /> Chọn / Kéo
          </button>

          {enableLonePairs && (
            <button
              type="button"
              data-testid="msb-tool-lp"
              onClick={() => onSelectTool(tool === 'lp' ? 'select' : 'lp')}
              className={`rounded-xl py-1.5 px-2 border text-xs font-bold cursor-pointer transition ${
                tool === 'lp'
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-blue-50 text-blue-900 border-blue-200 hover:bg-blue-100'
              }`}
            >
              +1 cặp e (••)
            </button>
          )}

          <button
            type="button"
            data-testid="msb-delete-selected"
            disabled={!hasSelected}
            onClick={onDeleteSelected}
            className="rounded-xl py-1.5 px-2 border border-slate-200 bg-white hover:bg-red-50 hover:text-red-700 disabled:opacity-40 text-xs font-bold text-slate-700 inline-flex items-center justify-center gap-1 cursor-pointer transition"
          >
            <Trash2 className="w-3.5 h-3.5" /> Xóa chọn
          </button>

          <button
            type="button"
            data-testid="msb-clear-all"
            onClick={onClearAll}
            className="rounded-xl py-1.5 px-2 border border-slate-200 bg-white hover:bg-red-50 text-xs font-bold text-red-700 inline-flex items-center justify-center gap-1 cursor-pointer transition"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Xóa hết
          </button>
        </div>
      </div>
    </div>
  );
});

/**
 * Bảng vẽ CTCT 2 cột giống Tab 1 Mục 5 + Tự vẽ CTCT từ công thức + Kéo thả 60fps.
 */
export default function MiniStructureBuilder({
  graph,
  onChange,
  enableLonePairs = true,
  soundEnabled = true,
  externalFormulaText = '',
}) {
  const [tool, setTool] = useState('select'); // 'select' | 'atom:El' | 'bond:1' | 'bond:2' | 'bond:3' | 'lp'
  const [pendingFromId, setPendingFromId] = useState(null);
  const [selected, setSelected] = useState(null); // { kind: 'atom' | 'bond' | 'lp', id }
  // State kéo thả cục bộ — KHÔNG gọi onChange trong onPointerMove để giữ 60fps mượt
  const [dragState, setDragState] = useState(null); // { id, x, y, origX, origY }
  const [formulaInput, setFormulaInput] = useState('');
  const [parseWarning, setParseWarning] = useState('');
  const svgRef = useRef(null);

  const baseAtoms = graph?.atoms || [];
  const bonds = graph?.bonds || [];
  const lonePairs = graph?.lonePairs || [];
  const activeViewBox = graph?.viewBox || MINI_BUILDER_VIEWBOX;
  const vb = useMemo(() => parseViewBoxNumbers(activeViewBox), [activeViewBox]);

  // Hợp nhất tọa độ tạm của nguyên tử đang kéo để vẽ mượt 60fps ngay trong SVG cục bộ
  const displayAtoms = useMemo(() => {
    if (!dragState) return baseAtoms;
    return baseAtoms.map((a) =>
      a.id === dragState.id ? { ...a, x: dragState.x, y: dragState.y } : a,
    );
  }, [baseAtoms, dragState]);

  const atomMap = useMemo(() => new Map(displayAtoms.map((a) => [a.id, a])), [displayAtoms]);

  const toSvgCoords = (clientX, clientY) => {
    const svg = svgRef.current;
    if (!svg) return { x: vb.x + vb.w / 2, y: vb.y + vb.h / 2 };
    const rect = svg.getBoundingClientRect();
    const rawX = vb.x + ((clientX - rect.left) / (rect.width || vb.w)) * vb.w;
    const rawY = vb.y + ((clientY - rect.top) / (rect.height || vb.h)) * vb.h;
    const snapX = Math.max(
      vb.x + 24,
      Math.min(vb.x + vb.w - 24, Math.round(rawX / MINI_BUILDER_GRID) * MINI_BUILDER_GRID),
    );
    const snapY = Math.max(
      vb.y + 24,
      Math.min(vb.y + vb.h - 24, Math.round(rawY / MINI_BUILDER_GRID) * MINI_BUILDER_GRID),
    );
    return { x: snapX, y: snapY };
  };

  const handleSelectTool = useCallback(
    (nextTool) => {
      setTool(nextTool);
      setPendingFromId(null);
      playSound('click', soundEnabled);
    },
    [soundEnabled],
  );

  const handleAutoDrawFormula = () => {
    const query = formulaInput.trim() || String(externalFormulaText || '').trim();
    const res = parseFormulaToGraph(query);
    if (!res.ok) {
      setParseWarning(res.error);
      playSound('wrong', soundEnabled);
      return;
    }
    setParseWarning('');
    setPendingFromId(null);
    setSelected(null);
    setDragState(null);
    onChange(res.graph, {
      action: 'auto_formula',
      presetTitle: res.displayTitle,
      presetHint: res.condensedHint,
    });
    playSound('snap', soundEnabled);
  };

  const handleLoadPreset = (preset) => {
    setParseWarning('');
    setPendingFromId(null);
    setSelected(null);
    setDragState(null);
    setFormulaInput(preset.chipLabel || preset.formulaHint);
    onChange(clonePresetGraph(preset.id), {
      presetId: preset.id,
      presetTitle: preset.label,
      presetHint: preset.formulaHint,
    });
    playSound('snap', soundEnabled);
  };

  const handleFitView = () => {
    if (!baseAtoms.length) return;
    const fitted = computeFittedViewBox(baseAtoms);
    onChange({ ...graph, viewBox: fitted }, { action: 'fit_view' });
    playSound('click', soundEnabled);
  };

  const handleCanvasClick = (e) => {
    if (!tool.startsWith('atom:')) {
      setSelected(null);
      setPendingFromId(null);
      return;
    }
    const el = tool.slice(5);
    const pt = toSvgCoords(e.clientX, e.clientY);
    const id = `a_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;
    const nextGraph = {
      ...graph,
      atoms: [...baseAtoms, { id, el, x: pt.x, y: pt.y }],
      bonds,
      lonePairs,
      viewBox: activeViewBox,
    };
    setSelected({ kind: 'atom', id });
    onChange(nextGraph, { action: 'add_atom' });
    playSound('click', soundEnabled);
  };

  const handleAtomPointerDown = (e, atom) => {
    e.stopPropagation();

    if (tool.startsWith('bond:')) {
      const order = Number(tool.slice(5)) || 1;
      if (!pendingFromId) {
        setPendingFromId(atom.id);
        setSelected({ kind: 'atom', id: atom.id });
        playSound('click', soundEnabled);
        return;
      }
      if (pendingFromId === atom.id) {
        setPendingFromId(null);
        return;
      }
      const existing = bonds.find(
        (b) => (b.from === pendingFromId && b.to === atom.id) || (b.from === atom.id && b.to === pendingFromId),
      );
      let nextBonds;
      if (existing) {
        nextBonds = bonds.map((b) => (b.id === existing.id ? { ...b, order } : b));
      } else {
        const id = `b_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;
        nextBonds = [...bonds, { id, from: pendingFromId, to: atom.id, order }];
      }
      setPendingFromId(null);
      onChange({ ...graph, atoms: baseAtoms, bonds: nextBonds, lonePairs, viewBox: activeViewBox }, { action: 'upsert_bond' });
      playSound('snap', soundEnabled);
      return;
    }

    if (tool === 'lp' && enableLonePairs) {
      const atomLps = lonePairs.filter((lp) => lp.atomId === atom.id);
      if (atomLps.length >= 4) {
        const removeId = atomLps[atomLps.length - 1].id;
        onChange(
          { ...graph, atoms: baseAtoms, bonds, lonePairs: lonePairs.filter((lp) => lp.id !== removeId), viewBox: activeViewBox },
          { action: 'remove_lp' },
        );
        playSound('click', soundEnabled);
        return;
      }
      const angleDeg = pickNextLonePairAngle(atom, baseAtoms, bonds, atomLps);
      const id = `lp_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;
      onChange(
        { ...graph, atoms: baseAtoms, bonds, lonePairs: [...lonePairs, { id, atomId: atom.id, angleDeg }], viewBox: activeViewBox },
        { action: 'add_lp' },
      );
      setSelected({ kind: 'lp', id });
      playSound('snap', soundEnabled);
      return;
    }

    setSelected({ kind: 'atom', id: atom.id });
    setDragState({ id: atom.id, x: atom.x, y: atom.y, origX: atom.x, origY: atom.y });
  };

  const handleSvgPointerMove = (e) => {
    if (!dragState) return;
    const pt = toSvgCoords(e.clientX, e.clientY);
    if (pt.x === dragState.x && pt.y === dragState.y) return;
    // Chỉ cập nhật state cục bộ khi đổi ô lưới — KHÔNG gọi onChange lên component cha!
    setDragState((prev) => (prev ? { ...prev, x: pt.x, y: pt.y } : null));
  };

  const handleSvgPointerUp = () => {
    if (!dragState) return;
    const { id, x, y, origX, origY } = dragState;
    setDragState(null);
    if (x !== origX || y !== origY) {
      onChange(
        {
          ...graph,
          atoms: baseAtoms.map((a) => (a.id === id ? { ...a, x, y } : a)),
          bonds,
          lonePairs,
          viewBox: activeViewBox,
        },
        { action: 'move_atom' },
      );
    }
  };

  const handleBondClick = (e, bond) => {
    e.stopPropagation();
    setPendingFromId(null);
    if (tool.startsWith('bond:')) {
      const targetOrder = Number(tool.slice(5)) || 1;
      if (bond.order === targetOrder) {
        onChange({ ...graph, atoms: baseAtoms, bonds: bonds.filter((b) => b.id !== bond.id), lonePairs, viewBox: activeViewBox }, { action: 'remove_bond' });
        setSelected(null);
      } else {
        onChange(
          { ...graph, atoms: baseAtoms, bonds: bonds.map((b) => (b.id === bond.id ? { ...b, order: targetOrder } : b)), lonePairs, viewBox: activeViewBox },
          { action: 'update_bond' },
        );
        setSelected({ kind: 'bond', id: bond.id });
      }
      playSound('click', soundEnabled);
      return;
    }
    if (selected?.kind === 'bond' && selected.id === bond.id) {
      if (bond.order < 3) {
        onChange(
          { ...graph, atoms: baseAtoms, bonds: bonds.map((b) => (b.id === bond.id ? { ...b, order: bond.order + 1 } : b)), lonePairs, viewBox: activeViewBox },
          { action: 'cycle_bond' },
        );
      } else {
        onChange({ ...graph, atoms: baseAtoms, bonds: bonds.filter((b) => b.id !== bond.id), lonePairs, viewBox: activeViewBox }, { action: 'remove_bond' });
        setSelected(null);
      }
      playSound('click', soundEnabled);
      return;
    }
    setSelected({ kind: 'bond', id: bond.id });
    playSound('click', soundEnabled);
  };

  const handleLpClick = (e, lp) => {
    e.stopPropagation();
    if (tool === 'lp' && enableLonePairs) {
      const nextAngle = ((lp.angleDeg + 45 + 180) % 360) - 180;
      onChange(
        {
          ...graph,
          atoms: baseAtoms,
          bonds,
          lonePairs: lonePairs.map((item) => (item.id === lp.id ? { ...item, angleDeg: nextAngle } : item)),
          viewBox: activeViewBox,
        },
        { action: 'rotate_lp' },
      );
      setSelected({ kind: 'lp', id: lp.id });
      playSound('click', soundEnabled);
      return;
    }
    setSelected({ kind: 'lp', id: lp.id });
    playSound('click', soundEnabled);
  };

  const handleDeleteSelected = useCallback(() => {
    if (!selected) return;
    if (selected.kind === 'atom') {
      onChange(
        {
          ...graph,
          atoms: baseAtoms.filter((a) => a.id !== selected.id),
          bonds: bonds.filter((b) => b.from !== selected.id && b.to !== selected.id),
          lonePairs: lonePairs.filter((lp) => lp.atomId !== selected.id),
          viewBox: activeViewBox,
        },
        { action: 'delete_atom' },
      );
    } else if (selected.kind === 'bond') {
      onChange(
        { ...graph, atoms: baseAtoms, bonds: bonds.filter((b) => b.id !== selected.id), lonePairs, viewBox: activeViewBox },
        { action: 'delete_bond' },
      );
    } else if (selected.kind === 'lp') {
      onChange(
        { ...graph, atoms: baseAtoms, bonds, lonePairs: lonePairs.filter((lp) => lp.id !== selected.id), viewBox: activeViewBox },
        { action: 'delete_lp' },
      );
    }
    setSelected(null);
    setPendingFromId(null);
    playSound('click', soundEnabled);
  }, [selected, graph, baseAtoms, bonds, lonePairs, activeViewBox, onChange, soundEnabled]);

  const handleClearAll = useCallback(() => {
    setSelected(null);
    setPendingFromId(null);
    setDragState(null);
    setParseWarning('');
    onChange({ atoms: [], bonds: [], lonePairs: [], viewBox: MINI_BUILDER_VIEWBOX }, { action: 'clear_all' });
    playSound('click', soundEnabled);
  }, [onChange, soundEnabled]);

  return (
    <div className="space-y-3 min-w-0 box-border" data-testid="mini-structure-builder">
      {/* Thanh trên gọn: Ô nhập công thức + Nút ✨ Tự vẽ CTCT + 6 chip mẫu nhanh */}
      <div className="rounded-2xl border border-slate-200 bg-white p-3 space-y-2.5">
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            data-testid="msb-formula-input"
            value={formulaInput}
            onChange={(e) => {
              setFormulaInput(e.target.value);
              if (parseWarning) setParseWarning('');
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAutoDrawFormula();
              }
            }}
            placeholder="Gõ công thức để tự vẽ CTCT: C2H5COOH, CH3-CH=CH-CH3, CH3COOCH3, NH3, HNO3..."
            className="flex-1 min-w-0 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white px-3 py-2 text-xs sm:text-sm font-mono font-bold text-[#1B263B] focus:outline-none focus:border-[#E84A27]"
          />
          <button
            type="button"
            data-testid="msb-auto-draw-btn"
            onClick={handleAutoDrawFormula}
            className="px-4 py-2 rounded-xl bg-[#E84A27] hover:bg-[#d13f1e] text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition shrink-0 shadow-xs"
          >
            <Sparkles className="w-4 h-4" /> ✨ Tự vẽ CTCT
          </button>
        </div>

        {parseWarning && (
          <div
            data-testid="msb-parse-warning"
            className="rounded-xl border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900"
          >
            {parseWarning}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-bold text-slate-600">Nạp mẫu nhanh:</span>
          {MINI_STRUCTURE_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              data-testid={`msb-preset-${p.id}`}
              onClick={() => handleLoadPreset(p)}
              className="px-2.5 py-1 rounded-xl border border-slate-200 bg-slate-50 hover:border-[#E84A27] hover:bg-orange-50 text-xs font-bold font-mono text-[#1B263B] cursor-pointer transition"
            >
              {p.chipLabel}
            </button>
          ))}
        </div>
      </div>

      {/* Bố cục 2 cột giống Tab 1 Mục 5: Trái công cụ (3 cột) | Phải bảng vẽ SVG rộng rãi (9 cột) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-start min-w-0">
        <MemoBuilderSidebar
          tool={tool}
          enableLonePairs={enableLonePairs}
          hasSelected={Boolean(selected)}
          onSelectTool={handleSelectTool}
          onDeleteSelected={handleDeleteSelected}
          onClearAll={handleClearAll}
        />

        <div className="lg:col-span-9 rounded-2xl border border-slate-200 bg-white p-2.5 space-y-2 min-w-0 box-border shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 px-1">
            <span>
              {tool.startsWith('atom:')
                ? `Click vào ô lưới để đặt nguyên tử ${tool.slice(5)}`
                : tool.startsWith('bond:')
                ? pendingFromId
                  ? 'Click nguyên tử thứ 2 để nối liên kết'
                  : 'Click lần lượt 2 nguyên tử để nối (hoặc click nét đã có để đổi/xóa)'
                : tool === 'lp'
                ? 'Click vào nguyên tử để thêm cặp (••), hoặc click cặp (••) để xoay góc'
                : 'Kéo thả nguyên tử để sắp xếp mượt · Click nét liên kết 2 lần để đổi bậc'}
            </span>
            <div className="flex items-center gap-1.5 ml-auto">
              <span className="px-2.5 py-0.5 rounded-lg bg-slate-100 border border-slate-200 font-mono font-bold text-[#1B263B] tabular-nums">
                {displayAtoms.length} NT · {bonds.length} LK{enableLonePairs ? ` · ${lonePairs.length} (••)` : ''}
              </span>
              <button
                type="button"
                data-testid="msb-fit-view-btn"
                onClick={handleFitView}
                className="px-2.5 py-0.5 rounded-lg bg-orange-50 hover:bg-orange-100 border border-orange-200 text-xs font-bold text-[#C2410C] cursor-pointer transition"
              >
                Vừa khung
              </button>
            </div>
          </div>

          <svg
            ref={svgRef}
            viewBox={activeViewBox}
            data-testid="msb-svg-canvas"
            onClick={handleCanvasClick}
            onPointerMove={handleSvgPointerMove}
            onPointerUp={handleSvgPointerUp}
            onPointerLeave={handleSvgPointerUp}
            className={`w-full h-[270px] sm:h-[300px] rounded-xl border border-dashed border-slate-300 bg-slate-50/40 select-none touch-none ${
              tool.startsWith('atom:') ? 'cursor-crosshair' : 'cursor-default'
            }`}
            role="img"
            aria-label="Bảng vẽ công thức cấu tạo tự tạo"
          >
            <MemoDotGridBackground x={vb.x} y={vb.y} w={vb.w} h={vb.h} />

            {/* 1. Các nét liên kết đã rút gọn 2 đầu tới mép vòng tròn nguyên tử */}
            {bonds.map((bond) => {
              const a1 = atomMap.get(bond.from);
              const a2 = atomMap.get(bond.to);
              if (!a1 || !a2) return null;
              const { sx1, sy1, sx2, sy2, nx, ny } = trimLineEnds(
                a1.x,
                a1.y,
                a2.x,
                a2.y,
                MINI_BUILDER_ATOM_R + 1,
              );
              const isSel = selected?.kind === 'bond' && selected.id === bond.id;
              const stroke = isSel ? '#E84A27' : '#1B263B';
              const off = bond.order === 3 ? 4.8 : 4;
              return (
                <g
                  key={bond.id}
                  data-testid={`msb-bond-el-${bond.id}`}
                  onClick={(e) => handleBondClick(e, bond)}
                  className="cursor-pointer"
                >
                  <line x1={sx1} y1={sy1} x2={sx2} y2={sy2} stroke="transparent" strokeWidth="18" strokeLinecap="round" />
                  {bond.order === 1 && (
                    <line x1={sx1} y1={sy1} x2={sx2} y2={sy2} stroke={stroke} strokeWidth={isSel ? '4' : '2.8'} strokeLinecap="round" />
                  )}
                  {bond.order === 2 && (
                    <>
                      <line x1={sx1 + nx * off} y1={sy1 + ny * off} x2={sx2 + nx * off} y2={sy2 + ny * off} stroke={stroke} strokeWidth={isSel ? '3.5' : '2.5'} strokeLinecap="round" />
                      <line x1={sx1 - nx * off} y1={sy1 - ny * off} x2={sx2 - nx * off} y2={sy2 - ny * off} stroke={stroke} strokeWidth={isSel ? '3.5' : '2.5'} strokeLinecap="round" />
                    </>
                  )}
                  {bond.order === 3 && (
                    <>
                      <line x1={sx1} y1={sy1} x2={sx2} y2={sy2} stroke={stroke} strokeWidth={isSel ? '3.2' : '2.2'} strokeLinecap="round" />
                      <line x1={sx1 + nx * off} y1={sy1 + ny * off} x2={sx2 + nx * off} y2={sy2 + ny * off} stroke={stroke} strokeWidth={isSel ? '3' : '2.1'} strokeLinecap="round" />
                      <line x1={sx1 - nx * off} y1={sy1 - ny * off} x2={sx2 - nx * off} y2={sy2 - ny * off} stroke={stroke} strokeWidth={isSel ? '3' : '2.1'} strokeLinecap="round" />
                    </>
                  )}
                </g>
              );
            })}

            {/* 2. Cặp electron riêng (••) */}
            {enableLonePairs &&
              lonePairs.map((lp) => {
                const atom = atomMap.get(lp.atomId);
                if (!atom) return null;
                const rad = (lp.angleDeg * Math.PI) / 180;
                const dist = MINI_BUILDER_ATOM_R + 9;
                const cx = atom.x + Math.cos(rad) * dist;
                const cy = atom.y + Math.sin(rad) * dist;
                const tx = -Math.sin(rad) * 3.8;
                const ty = Math.cos(rad) * 3.8;
                const isSel = selected?.kind === 'lp' && selected.id === lp.id;
                return (
                  <g
                    key={lp.id}
                    data-testid={`msb-lp-el-${lp.id}`}
                    onClick={(e) => handleLpClick(e, lp)}
                    className="cursor-pointer"
                  >
                    <circle
                      cx={cx}
                      cy={cy}
                      r="11"
                      fill={isSel ? '#DBEAFE' : 'transparent'}
                      stroke={isSel ? '#2563EB' : 'transparent'}
                      strokeWidth="1.5"
                    />
                    <circle cx={cx - tx} cy={cy - ty} r="2.7" fill={isSel ? '#1D4ED8' : '#334155'} />
                    <circle cx={cx + tx} cy={cy + ty} r="2.7" fill={isSel ? '#1D4ED8' : '#334155'} />
                  </g>
                );
              })}

            {/* 3. Nguyên tử */}
            {displayAtoms.map((atom) => {
              const st = ATOM_STYLES[atom.el] || ATOM_STYLES.C;
              const isSel = selected?.kind === 'atom' && selected.id === atom.id;
              const isPending = pendingFromId === atom.id;
              return (
                <g
                  key={atom.id}
                  data-testid={`msb-atom-el-${atom.id}`}
                  onPointerDown={(e) => handleAtomPointerDown(e, atom)}
                  onClick={(e) => e.stopPropagation()}
                  className="cursor-grab"
                >
                  {(isSel || isPending) && (
                    <circle
                      cx={atom.x}
                      cy={atom.y}
                      r={MINI_BUILDER_ATOM_R + 4}
                      fill="none"
                      stroke={isPending ? '#059669' : '#E84A27'}
                      strokeWidth="2"
                      strokeDasharray="3 2"
                    />
                  )}
                  <circle
                    cx={atom.x}
                    cy={atom.y}
                    r={MINI_BUILDER_ATOM_R}
                    fill={st.fill}
                    stroke={st.stroke}
                    strokeWidth="2"
                  />
                  <text
                    x={atom.x}
                    y={atom.y + 5}
                    textAnchor="middle"
                    fontSize="13.5"
                    fontWeight="700"
                    fill={st.text}
                    pointerEvents="none"
                  >
                    {atom.el}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    </div>
  );
}
