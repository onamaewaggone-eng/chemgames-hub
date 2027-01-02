import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  RotateCcw, Trash2, Check, HelpCircle, ArrowRight, ArrowLeftRight, BookOpen,
  Eye, CheckCircle2, XCircle, MousePointer2, Layers, Sparkles, Filter, Hand, Sliders, ChevronDown, Box,
} from '../Icons';
import { Button, Card, Tabs, FeedbackBanner, HintBox } from '../shared/UiKit';
import { EmptyFilterState, GameHUD, QuickGuideCard } from '../SharedUI';
import CurriculumFilterBar, { useCurriculumFilter } from '../CurriculumFilterBar';
import SandboxModeBar from '../shared/SandboxModeBar';
import BondPolaritySlider from '../shared/BondPolaritySlider';
import { useReportWorksheetItems, useReportActiveQuestionId, useTeacherSessionInfo, useIsStudentView } from '../../utils/worksheetContext';
import { useStudentTheoryState, renderStudentTheoryDrawer, StudentStickyActionBar, formatShortChapterLabel } from '../shared/StudentMinimalUI';
import ThanhCau from '../shared/ThanhCau';
import { useLuuBaiLam } from '../../utils/luuBaiLam';
import { duocXemDapAn } from '../../utils/xemDapAn';
import { FEATURES, formatPointsSuffix, formatAlreadyScoredNote } from '../../config/features';
import ChemText from '../shared/ChemText';
import { resolveItem3DModel } from '../../utils/chem3dMapper';
import BondComparisonPanel from './BondComparisonPanel';
import LewisBondTheoryPanel, { LewisBeforeAfterBox } from './LewisBondTheoryPanel';
import LewisNotebookCard from './LewisNotebookCard';
import LewisPolarityPanel from './LewisPolarityPanel';
import HydrogenBondPanel from './HydrogenBondPanel';
import Grade7BondingPanel from './Grade7BondingPanel';
import Chem3DViewerModal from '../Chem3DViewerModal';
import {
  useCanvasClusterTools,
  CanvasClusterSvgOverlay,
  CanvasClusterActionBar,
} from './CanvasClusterTransformLayer';
import { analyzeLewisFormula, validateLewisStructure, buildOptimalLewisSolution, ELEMENTS_BY_SYMBOL } from '../../utils/chemEngine';
import {
  playSound, getBondOrder, countBondStats, findClosestAtomPair,
  useGameTimer, getChapterLabel, renderHintSteps,
} from '../../utils/helpers';
import { ELEMENT_META, CHARGE_CHIPS } from '../../data/constants';
import { LEWIS_FILTER_TABS } from '../../data/lewisData';
import { isIonicCompoundFormula, formatFormulaUnicode } from '../../data/lewisPolarityData';
import { useSvgZoomPan, SvgZoomControls } from '../shared/ZoomableSvg';

// Chuẩn hóa hạn mức theo cấu hình electron lớp ngoài cùng (15 nguyên tố):
// normal: số liên kết góp chung tối đa (số e độc thân tạo Octet/Duet)
// dativeOut: số cặp e tự do có thể dùng để CHO trong liên kết cho–nhận (→)
export const ATOM_LIMITS = {
  H:  { normal: 1, dativeOut: 0 },
  C:  { normal: 4, dativeOut: 0 },
  N:  { normal: 3, dativeOut: 1 },
  O:  { normal: 2, dativeOut: 2 },
  F:  { normal: 1, dativeOut: 3 },
  Na: { normal: 1, dativeOut: 0, ionicMetal: true, allowBridgeMode: true, ionCharge: '+1' },
  Mg: { normal: 2, dativeOut: 0, ionicMetal: true, allowBridgeMode: true, ionCharge: '+2' },
  Al: { normal: 3, dativeOut: 0, ionicMetal: true, allowBridgeMode: true, ionCharge: '+3' },
  P:  { normal: 3, dativeOut: 1 },
  S:  { normal: 2, dativeOut: 2 },
  Cl: { normal: 1, dativeOut: 3 },
  K:  { normal: 1, dativeOut: 0, ionicMetal: true, allowBridgeMode: true, ionCharge: '+1' },
  Ca: { normal: 2, dativeOut: 0, ionicMetal: true, allowBridgeMode: true, ionCharge: '+2' },
  Br: { normal: 1, dativeOut: 3 },
  I:  { normal: 1, dativeOut: 3 },
};

// Căn giữa tự động hình mẫu vào tâm thực tế của khung vẽ (không bị lệch trái hay chạm sát mép dưới trên mọi cỡ màn hình)
export function fitSampleToCanvas(rawNodes, rect) {
  if (!Array.isArray(rawNodes) || rawNodes.length === 0) return rawNodes;
  const w = rect?.width || 600;
  const h = rect?.height || 435;
  const xs = rawNodes.map((n) => n.x);
  const ys = rawNodes.map((n) => n.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const curCx = (minX + maxX) / 2;
  const curCy = (minY + maxY) / 2;
  const spanX = maxX - minX;
  const spanY = maxY - minY;

  const padX = 56;
  const padTop = 54;
  const padBottom = 50;
  const availW = Math.max(180, w - padX * 2);
  const availH = Math.max(180, h - padTop - padBottom);
  const scale = Math.min(1, availW / Math.max(1, spanX), availH / Math.max(1, spanY));
  const targetCx = w / 2;
  const targetCy = padTop + availH / 2;

  return rawNodes.map((n) => ({
    ...n,
    x: Math.round(targetCx + (n.x - curCx) * scale),
    y: Math.round(targetCy + (n.y - curCy) * scale),
  }));
}

const VIEW_MODES = [
  { id: 'electron', label: '1. CT electron', title: '1. Công thức electron', ariaLabel: '1. Công thức electron', testId: 'lewis-viewmode-electron' },
  { id: 'lewis', label: '2. CT Lewis', title: '2. Công thức Lewis', ariaLabel: '2. Công thức Lewis', testId: 'lewis-viewmode-lewis' },
  { id: 'ctct', label: '3. CTCT', title: '3. Công thức cấu tạo (CTCT)', ariaLabel: '3. Công thức cấu tạo (CTCT)', testId: 'lewis-viewmode-ctct' },
];

function parseCharge(chargeStr) {
  if (!chargeStr) return 0;
  const n = parseInt(chargeStr, 10);
  return Number.isNaN(n) ? 0 : n;
}

/**
 * Kiểm tra xem công thức Sandbox hiện tại có được cộng điểm lần đầu hay không
 * (khóa chuẩn: `sb_lewis_${formula}`, tách biệt với ID học liệu SGK).
 */
export function shouldAwardSandboxScore(scoredIds, formula) {
  const clean = String(formula ?? '').trim();
  if (!clean) return false;
  const key = `sb_lewis_${clean}`;
  if (scoredIds instanceof Set) {
    return !scoredIds.has(key);
  }
  if (Array.isArray(scoredIds)) {
    return !scoredIds.includes(key);
  }
  return true;
}

export const DEFAULT_ANION_CHARGE = {
  F: '-1',
  Cl: '-1',
  Br: '-1',
  I: '-1',
  O: '-2',
  S: '-2',
  N: '-3',
  P: '-3',
};

const OXY_SALT_CENTER_ELS = new Set(['C', 'N', 'S', 'P', 'Cl']);

function getExpectedIonicAnionCharge(node, edges = [], ctx = {}, allNodes = []) {
  if (!node) return '-1';
  if (node.el === 'O') {
    const myCov = (edges || []).filter((e) => e.type !== 'ionic' && (e.from === node.id || e.to === node.id));
    const hasSingleCov = myCov.length === 1 && myCov[0].type === 'single';
    if (ctx?.isSalt || hasSingleCov) return '-1';

    if (Array.isArray(allNodes) && allNodes.length > 0) {
      const hasOxySaltCenter = allNodes.some((x) => OXY_SALT_CENTER_ELS.has(x.el));
      if (hasOxySaltCenter) return '-1';
      const metals = allNodes.filter((x) => ATOM_LIMITS[x.el]?.ionicMetal);
      const oxys = allNodes.filter((x) => x.el === 'O');
      const totalMetalCap = metals.reduce(
        (s, m) => s + Math.abs(parseCharge(ATOM_LIMITS[m.el]?.ionCharge)),
        0,
      );
      if (metals.length > 0 && oxys.length >= 2 && totalMetalCap === oxys.length) {
        return '-1';
      }
    }
  }
  return DEFAULT_ANION_CHARGE[node.el] || '-1';
}

function clearAutoChargeFlag(node) {
  const next = { ...node, charge: '' };
  delete next.chargeAuto;
  return next;
}

/**
 * Tự gắn & đồng bộ điện tích ion theo đúng số tia điện (ionic) hiện tại khi Auto e bật:
 * - Node không còn cạnh ionic nào (`ionicCount === 0`): nếu `chargeAuto === true` thì trả về trung hòa (`charge = ''`, xóa `chargeAuto`).
 * - Kim loại ion (`ATOM_LIMITS[el].ionicMetal`) có `ionicCount > 0` (và `charge` rỗng hoặc `chargeAuto === true`):
 *   tính tổng độ lớn điện tích âm của các anion đang nối qua tia ion, giới hạn tối đa theo `ATOM_LIMITS[el].ionCharge`
 *   (ví dụ Mg nối 1 F -> '+1' còn 1e; nối 2 F -> '+2' còn 0e; xóa bớt 1 tia -> hạ về '+1' còn 1e; nối 1 O²⁻ -> '+2').
 * - Phi kim đầu kia của cạnh ionic (và `charge` rỗng hoặc `chargeAuto === true`): gán điện tích anion mặc định
 *   ('-1', '-2', '-3', hoặc '-1' với O của gốc muối) kèm `chargeAuto: true`.
 * - Tuyệt đối không ghi đè hoặc tự xóa điện tích do người dùng tự tay gắn (`charge` khác rỗng và không có `chargeAuto: true`).
 */
export function applyIonicAutoCharge(nodes, edges = [], ctx = {}) {
  if (!Array.isArray(nodes) || nodes.length === 0) return nodes || [];
  const allEdges = Array.isArray(edges) ? edges : [];
  const nodeById = new Map(nodes.map((n) => [n.id, n]));

  return nodes.map((n) => {
    const myIonic = allEdges.filter((e) => e.type === 'ionic' && (e.from === n.id || e.to === n.id));
    if (myIonic.length === 0) {
      if (n.chargeAuto) {
        return clearAutoChargeFlag(n);
      }
      return n;
    }

    // Tuyệt đối không ghi đè điện tích thủ công
    if (n.charge && !n.chargeAuto) {
      return n;
    }

    const lim = ATOM_LIMITS[n.el];
    if (lim?.ionicMetal) {
      const maxPos = Math.abs(parseCharge(lim.ionCharge)) || 1;
      let donated = 0;
      for (const e of myIonic) {
        const otherId = e.from === n.id ? e.to : e.from;
        const other = nodeById.get(otherId);
        if (!other || ATOM_LIMITS[other.el]?.ionicMetal) continue;
        const otherCh =
          other.charge && !other.chargeAuto
            ? other.charge
            : getExpectedIonicAnionCharge(other, allEdges, ctx, nodes);
        donated += Math.max(1, Math.abs(parseCharge(otherCh)));
      }
      if (donated <= 0) {
        return n.chargeAuto ? clearAutoChargeFlag(n) : n;
      }
      const nextCharge = `+${Math.min(maxPos, donated)}`;
      if (n.charge === nextCharge && n.chargeAuto === true) return n;
      return { ...n, charge: nextCharge, chargeAuto: true };
    }

    const linkedToMetal = myIonic.some((e) => {
      const otherId = e.from === n.id ? e.to : e.from;
      const other = nodeById.get(otherId);
      return Boolean(other && ATOM_LIMITS[other.el]?.ionicMetal);
    });
    if (!linkedToMetal) {
      return n.chargeAuto ? clearAutoChargeFlag(n) : n;
    }

    if (n.el === 'O' && ctx?.isSalt) {
      const myCov = allEdges.filter((e) => e.type !== 'ionic' && (e.from === n.id || e.to === n.id));
      if (myCov.length > 0 && !(myCov.length === 1 && myCov[0].type === 'single')) {
        return n.chargeAuto ? clearAutoChargeFlag(n) : n;
      }
      if (n.charge === '-1' && n.chargeAuto === true) return n;
      return { ...n, charge: '-1', chargeAuto: true };
    }

    const nextAnionCharge = getExpectedIonicAnionCharge(n, allEdges, ctx, nodes);
    if (n.charge === nextAnionCharge && n.chargeAuto === true) return n;
    return { ...n, charge: nextAnionCharge, chargeAuto: true };
  });
}

function reconcileExistingAutoCharges(nodes, edges = [], ctx = {}) {
  if (!Array.isArray(nodes) || !nodes.some((n) => n.chargeAuto)) return nodes;
  const computed = applyIonicAutoCharge(nodes, edges, ctx);
  return nodes.map((n, idx) => (n.chargeAuto ? computed[idx] : n));
}

/**
 * Kiểm tra điều kiện bật nền xanh (emerald) cho bộ đếm electron `lewis-e-counter`:
 * - Chất cộng hóa trị: tổng e trên bảng bằng totalValence (> 0).
 * - Chất ion (mol.isIonic hoặc muối ở chế độ ion): tổng e được bảo toàn cả trước và sau khi chuyển
 *   nên chỉ hiện nền xanh khi mọi kim loại có 0e kèm đúng điện tích dương VÀ mọi anion đủ Octet 8e kèm điện tích âm.
 */
export function isElectronCounterGreen(mol, nodesToCheck = [], edgesToCheck = [], placedElectrons = 0, saltMode = 'ion') {
  if (!mol || !(mol.totalValence > 0) || placedElectrons !== mol.totalValence) return false;
  const isIonicMode = Boolean((mol.isIonic || mol.isSalt) && saltMode === 'ion');
  if (!isIonicMode) return true;

  if (!Array.isArray(nodesToCheck) || nodesToCheck.length === 0) return false;
  const metals = nodesToCheck.filter((n) => ATOM_LIMITS[n.el]?.ionicMetal);
  const nonMetals = nodesToCheck.filter((n) => !ATOM_LIMITS[n.el]?.ionicMetal);
  if (metals.length === 0 || nonMetals.length === 0) return false;

  const nonIonic = (edgesToCheck || []).filter((e) => e.type !== 'ionic');

  const allMetalsReady = metals.every(
    (m) => (m.loneE || 0) === 0 && m.charge === ATOM_LIMITS[m.el]?.ionCharge,
  );
  if (!allMetalsReady) return false;

  const allNonMetalsOctet = nonMetals.every((a) => {
    const incident = nonIonic.filter((e) => e.from === a.id || e.to === a.id);
    const shared = incident.reduce((s, e) => s + getBondOrder(e.type) * 2, 0);
    const target = a.el === 'H' ? 2 : 8;
    return shared + (a.loneE || 0) === target;
  });
  if (!allNonMetalsOctet) return false;

  if (mol.isSalt) {
    const totalPos = metals.reduce((s, m) => s + Math.abs(parseCharge(ATOM_LIMITS[m.el]?.ionCharge)), 0);
    const chargedAnionOxys = nonMetals.filter((a) => a.el === 'O' && a.charge === '-1');
    return chargedAnionOxys.length === totalPos;
  }

  return nonMetals.every((a) => a.charge === getExpectedIonicAnionCharge(a, edgesToCheck, { isSalt: false }));
}

const EXTRA_SANDBOX_META = {
  Be: { z: 4, valence: 2, config: '1s² 2s²', hex: '#0F766E', fill: '#CCFBF1', bg: 'bg-slate-50', border: 'border-slate-300', text: 'text-slate-800' },
  B:  { z: 5, valence: 3, config: '1s² 2s² 2p¹', hex: '#B45309', fill: '#FEF3C7', bg: 'bg-amber-50', border: 'border-amber-300', text: 'text-amber-800' },
  Si: { z: 14, valence: 4, config: '[Ne] 3s² 3p²', hex: '#475569', fill: '#E2E8F0', bg: 'bg-slate-100', border: 'border-slate-300', text: 'text-slate-700' },
  Xe: { z: 54, valence: 8, config: '[Kr] 4d¹⁰ 5s² 5p⁶', hex: '#4338CA', fill: '#E0E7FF', bg: 'bg-slate-50', border: 'border-slate-300', text: 'text-slate-800' },
};

function getLewisElMeta(el) {
  if (ELEMENT_META[el]) return ELEMENT_META[el];
  if (EXTRA_SANDBOX_META[el]) return EXTRA_SANDBOX_META[el];
  const info = ELEMENTS_BY_SYMBOL[el];
  return {
    z: info?.Z || 0,
    valence: info?.valence ?? 4,
    config: '',
    hex: '#334155',
    fill: '#F1F5F9',
    bg: 'bg-slate-100',
    border: 'border-slate-300',
    text: 'text-slate-700',
  };
}

const CENTRAL_PRIORITY = ['C', 'P', 'S', 'N', 'Cl', 'Br', 'I', 'O', 'F'];

/**
 * Chẩn đoán lỗi sai cụ thể trong Lewis / Electron / CTCT:
 * - Đếm thiếu/thừa tổng số electron hóa trị
 * - Chỉ rõ nguyên tử trung tâm (hoặc nguyên tử biên) đang THIẾU hay THỪA electron so với Octet 8e (Duet 2e với H)
 */
export function detectLewisMisconception(
  mol,
  nodesForCheck,
  edges,
  viewMode = 'lewis',
  placedElectrons = 0,
  saltMode = 'ion',
) {
  if (!mol || !Array.isArray(nodesForCheck) || nodesForCheck.length === 0) return null;
  if (typeof mol.validate === 'function' && mol.validate(nodesForCheck, edges, viewMode, saltMode)) {
    return null;
  }

  const isIonicMode = Boolean((mol.isIonic || mol.isSalt) && saltMode === 'ion');
  const nonIonic = (edges || []).filter((e) => e.type !== 'ionic');

  const annotated = nodesForCheck.map((n) => {
    const incident = nonIonic.filter((e) => e.from === n.id || e.to === n.id);
    const shared = incident.reduce((s, e) => s + getBondOrder(e.type) * 2, 0);
    const shell = shared + (n.loneE || 0);
    return {
      node: n,
      el: n.el,
      degree: incident.length,
      shell,
      isH: n.el === 'H',
      isMetal: Boolean(ATOM_LIMITS[n.el]?.ionicMetal),
    };
  });

  const nonMetalHeavy = annotated
    .filter((a) => !a.isH && !a.isMetal)
    .sort((a, b) => {
      if (b.degree !== a.degree) return b.degree - a.degree;
      const pa = CENTRAL_PRIORITY.indexOf(a.el);
      const pb = CENTRAL_PRIORITY.indexOf(b.el);
      return (pa === -1 ? 99 : pa) - (pb === -1 ? 99 : pb);
    });

  const central = nonMetalHeavy[0] || null;
  const targetCentralOctet = mol.formula === 'NO₂' ? 7 : 8;

  if (isIonicMode) {
    const ionicCount = (edges || []).filter((e) => e.type === 'ionic').length;
    const expectedSparks = mol.isSalt
      ? Object.entries(mol.atoms || {}).reduce(
          (sum, [el, qty]) =>
            ATOM_LIMITS[el]?.ionicMetal ? sum + qty * Math.abs(parseCharge(ATOM_LIMITS[el].ionCharge)) : sum,
          0,
        )
      : Math.max(...Object.values(mol.atoms || { x: 1 }));
    if (ionicCount !== expectedSparks) {
      return `Chưa đủ tia điện Ion (⚡)! Trong ${mol.formula}, cần nối đủ ${expectedSparks} tia điện ⚡ giữa cation và tất cả các đầu mang điện âm (hiện có ${ionicCount}/${expectedSparks} tia ⚡), kèm gắn đủ điện tích ion.`;
    }
    if (mol.isSalt && central && central.shell !== targetCentralOctet) {
      const diff = targetCentralOctet - central.shell;
      return diff > 0
        ? `Nguyên tử trung tâm gốc acid (${central.el}) hiện mới có ${central.shell}e — đang THIẾU ${diff}e so với Octet (${targetCentralOctet}e)! Hãy bổ sung liên kết hoặc cặp e tự do.`
        : `Nguyên tử trung tâm gốc acid (${central.el}) hiện có ${central.shell}e — đang THỪA ${-diff}e vượt quá Octet (${targetCentralOctet}e)!`;
    }

    const ionicEdges = (edges || []).filter((e) => e.type === 'ionic');

    // 1. Kim loại (cation) còn electron tự do chưa nhường
    if (viewMode !== 'ctct') {
      const metalWithE = annotated.find((a) => a.isMetal && (a.node.loneE || 0) > 0);
      if (metalWithE) {
        const remE = metalWithE.node.loneE;
        const expCharge = ATOM_LIMITS[metalWithE.el]?.ionCharge || '+1';
        return `${metalWithE.el} còn ${remE}e tự do: kim loại đã nhường hết e hóa trị, hãy xóa ${remE}e và gắn điện tích ${expCharge}.`;
      }

      // 2. Anion thiếu electron chưa đủ Octet 8e
      const deficitAnion = annotated.find((a) => {
        if (a.isMetal || a.isH) return false;
        if (mol.isSalt) {
          const hasSpark = ionicEdges.some((e) => e.from === a.node.id || e.to === a.node.id);
          if (!hasSpark) return false;
        }
        return a.shell < 8;
      });
      if (deficitAnion) {
        const need = 8 - deficitAnion.shell;
        const expCh = mol.isSalt
          ? '-1'
          : getExpectedIonicAnionCharge(deficitAnion.node, edges, { isSalt: false });
        return `${deficitAnion.el} mới có ${deficitAnion.shell}e: nhận ${need}e từ kim loại để đủ Octet 8e và gắn điện tích ${expCh.replace('-', '−')}.`;
      }

      // Kiểm tra các nguyên tử O khác trong gốc acid nếu thiếu e
      if (mol.isSalt) {
        const otherDeficit = annotated.find((a) => !a.isMetal && !a.isH && a.shell < 8);
        if (otherDeficit) {
          const need = 8 - otherDeficit.shell;
          return `${otherDeficit.el} mới có ${otherDeficit.shell}e: hãy chấm đủ e tự do để đạt Octet 8e.`;
        }
      }
    }

    // 3. Thiếu hoặc sai điện tích trên cation / anion
    for (const a of annotated) {
      if (a.isMetal) {
        const expCharge = ATOM_LIMITS[a.el]?.ionCharge || '+1';
        if (a.node.charge !== expCharge) {
          const curDisp = a.node.charge ? a.node.charge : 'chưa gắn';
          return `Điện tích của ${a.el} phải là ${expCharge} (hiện: ${curDisp}).`;
        }
      }
    }
    for (const a of annotated) {
      if (a.isMetal || a.isH) continue;
      if (mol.isSalt) {
        const hasSpark = ionicEdges.some((e) => e.from === a.node.id || e.to === a.node.id);
        if (hasSpark && a.node.charge !== '-1') {
          const curDisp = a.node.charge ? a.node.charge : 'chưa gắn';
          return `Điện tích của ${a.el} phải là -1 (hiện: ${curDisp}).`;
        }
      } else {
        const expCharge = getExpectedIonicAnionCharge(a.node, edges, { isSalt: false });
        if (a.node.charge !== expCharge) {
          const curDisp = a.node.charge ? a.node.charge : 'chưa gắn';
          return `Điện tích của ${a.el} phải là ${expCharge} (hiện: ${curDisp}).`;
        }
      }
    }

    // 4. Tia ion nối sai cặp (hai cation hoặc hai anion)
    const badPairSpark = ionicEdges.some((e) => {
      const nA = nodesForCheck.find((n) => n.id === e.from);
      const nB = nodesForCheck.find((n) => n.id === e.to);
      if (!nA || !nB) return true;
      const aMetal = Boolean(ATOM_LIMITS[nA.el]?.ionicMetal);
      const bMetal = Boolean(ATOM_LIMITS[nB.el]?.ionicMetal);
      const cA = parseCharge(nA.charge);
      const cB = parseCharge(nB.charge);
      return aMetal === bMetal || (cA > 0 && cB > 0) || (cA < 0 && cB < 0);
    });
    if (badPairSpark) {
      return 'Tia điện ⚡ phải nối cation với anion.';
    }

    return `Chưa chuẩn cấu trúc ${mol.formula}! Hãy kiểm tra điện tích trên cation/anion, khung gốc acid Octet${viewMode !== 'ctct' ? ' và chấm đủ e tự do' : ''}.`;
  }

  let valenceMsg = '';
  if (viewMode !== 'ctct' && typeof mol.totalValence === 'number' && placedElectrons !== mol.totalValence) {
    const diff = mol.totalValence - placedElectrons;
    valenceMsg =
      diff > 0
        ? `Đếm tổng số e hóa trị chưa đúng: hiện có ${placedElectrons}e (đang THIẾU ${diff}e so với chuẩn ${mol.totalValence}e). `
        : `Đếm tổng số e hóa trị chưa đúng: hiện có ${placedElectrons}e (đang THỪA ${-diff}e so với chuẩn ${mol.totalValence}e). `;
  }

  if (central && central.shell !== targetCentralOctet) {
    const diff = targetCentralOctet - central.shell;
    const atomMsg =
      diff > 0
        ? `Nguyên tử trung tâm ${central.el} hiện mới có ${central.shell}e — đang THIẾU ${diff}e để đạt Octet (${targetCentralOctet}e)! Hãy tăng bậc liên kết (nối đôi/ba) hoặc chấm thêm e tự do.`
        : `Nguyên tử trung tâm ${central.el} đang có ${central.shell}e — đang THỪA ${-diff}e vượt quá Octet (${targetCentralOctet}e)! Hãy giảm bớt bậc liên kết (hoặc dùng mũi tên cho–nhận →) / giảm e tự do.`;
    return `${valenceMsg}${atomMsg}`.trim();
  }

  const badOuter = annotated.find((a) => {
    if (a.isMetal) return false;
    if (central && a.node.id === central.node.id) return false;
    const target = a.isH ? 2 : 8;
    return a.shell !== target;
  });

  if (badOuter) {
    const target = badOuter.isH ? 2 : 8;
    const diff = target - badOuter.shell;
    const ruleName = badOuter.isH ? 'Duet (2e)' : 'Octet (8e)';
    const atomMsg =
      diff > 0
        ? `Nguyên tử ${badOuter.el} hiện mới có ${badOuter.shell}e — đang THIẾU ${diff}e so với quy tắc ${ruleName}!`
        : `Nguyên tử ${badOuter.el} đang có ${badOuter.shell}e — đang THỪA ${-diff}e vượt quá quy tắc ${ruleName}!`;
    return `${valenceMsg}${atomMsg}`.trim();
  }

  if (valenceMsg) return valenceMsg.trim();
  if (viewMode === 'ctct') {
    return `Khung liên kết (bậc liên kết hoặc chiều mũi tên cho–nhận →) của ${mol.formula} chưa chính xác!`;
  }
  return `Đủ ${mol.totalValence}e nhưng cách nối liên kết (bậc liên kết hoặc chiều mũi tên cho–nhận →) chưa chuẩn.`;
}

// Tính hạn mức liên kết góp chung, cho–nhận & e tự do còn lại của 1 nguyên tử
export function getAtomQuota(node, edgeList, allNodes = []) {
  const baseValence = ELEMENT_META[node.el]?.valence || 0;
  const chargeNum = parseCharge(node.charge);
  const lim = ATOM_LIMITS[node.el] || { normal: 4, dativeOut: 0 };

  // Tách riêng cạnh cộng hóa trị / cho–nhận (bỏ qua cạnh tia điện 'ionic' vì không góp chung e)
  const covEdges = edgeList.filter((e) => e.type !== 'ionic' && (e.from === node.id || e.to === node.id));
  const hasIonicEdge = edgeList.some((e) => e.type === 'ionic' && (e.from === node.id || e.to === node.id));

  let normalUsed = 0;
  let dativeOut = 0;
  let dativeIn = 0;

  covEdges.forEach((e) => {
    if (e.type === 'dative') {
      if (e.from === node.id) dativeOut += 1;
      else dativeIn += 1;
    } else if (e.type === 'double_dative') {
      normalUsed += 2;
      if (e.from === node.id) dativeOut += 1;
      else dativeIn += 1;
    } else {
      normalUsed += getBondOrder(e.type);
    }
  });

  // Nếu là ion đơn nguyên tử đứng độc lập về mặt CHT (Na⁺, K⁺, Mg²⁺, Ca²⁺, Al³⁺, Cl⁻, F⁻, Br⁻, I⁻, O²⁻, S²⁻)
  const rawEffectiveValence = Math.max(0, baseValence - chargeNum);
  if (chargeNum !== 0 && covEdges.length === 0) {
    if (rawEffectiveValence === 0 || rawEffectiveValence === 8) {
      return {
        valence: rawEffectiveValence,
        maxNormal: 0,
        maxDativeOut: 0,
        normalUsed: 0,
        dativeOut: 0,
        dativeIn: 0,
        remainingNormal: 0,
        freeValenceE: rawEffectiveValence,
        remainingDativeOut: 0,
      };
    }
  }

  // Trường hợp đặc biệt CO nối ba (:C⁻≡O⁺:): chỉ áp dụng khi đối tác của cạnh ba là nguyên tử còn lại của cặp C–O
  const partnerEl = (() => {
    if (covEdges.length !== 1 || covEdges[0].type !== 'triple') return null;
    const otherId = covEdges[0].from === node.id ? covEdges[0].to : covEdges[0].from;
    return (allNodes || []).find((n) => n.id === otherId)?.el ?? null;
  })();
  const isCOTriple =
    partnerEl !== null &&
    ((node.el === 'C' && partnerEl === 'O') || (node.el === 'O' && partnerEl === 'C'));
  if (isCOTriple) {
    return {
      valence: baseValence,
      maxNormal: lim.normal,
      maxDativeOut: lim.dativeOut,
      normalUsed: 3,
      dativeOut: node.el === 'O' ? 1 : 0,
      dativeIn: node.el === 'C' ? 1 : 0,
      remainingNormal: 0,
      freeValenceE: 2,
      remainingDativeOut: 0,
    };
  }

  // Nguyên tử H nhận liên kết cho–nhận (H⁺ nhận từ N trong NH₄⁺ hoặc từ O trong H₃O⁺)
  if (node.el === 'H' && dativeIn > 0) {
    return {
      valence: 0,
      maxNormal: 1,
      maxDativeOut: 0,
      normalUsed: 0,
      dativeOut: 0,
      dativeIn,
      remainingNormal: 0,
      freeValenceE: 0,
      remainingDativeOut: 0,
    };
  }

  // Khi nguyên tử cho cặp e (như N→H ở NH₄⁺ hoặc O→H ở H₃O⁺) kèm gắn nhãn +1 đại diện ion, không trừ lặp 1e
  const effectiveValence =
    dativeOut > 0 && chargeNum > 0 ? baseValence : rawEffectiveValence;

  // Anion mang điện âm trong gốc acid (như –O⁻ có 7e chỉ cần 1 liên kết đơn để đủ Octet 8e)
  let maxNormal = lim.normal;
  if (node.el !== 'H' && chargeNum < 0) {
    maxNormal = Math.max(0, 8 - effectiveValence);
  } else if (node.el !== 'H' && chargeNum > 0 && dativeOut === 0 && !lim.ionicMetal) {
    maxNormal = Math.min(4, Math.max(0, 8 - effectiveValence));
  }

  const acceptorCost = node.el === 'H' ? dativeIn : dativeIn * 2;
  const remainingNormal = Math.max(0, maxNormal - normalUsed - acceptorCost);
  let freeValenceE = Math.max(0, effectiveValence - normalUsed - dativeOut * 2);
  if (hasIonicEdge && !lim.ionicMetal && node.el !== 'H') {
    const totalCovOrder = covEdges.reduce((s, e) => s + getBondOrder(e.type), 0);
    freeValenceE = Math.max(freeValenceE, Math.max(0, 8 - 2 * totalCovOrder));
  }
  const remainingDativeOut =
    dativeIn > 0
      ? 0
      : Math.min(Math.max(0, lim.dativeOut - dativeOut), Math.floor(freeValenceE / 2));

  return {
    valence: effectiveValence,
    maxNormal,
    maxDativeOut: lim.dativeOut,
    normalUsed,
    dativeOut,
    dativeIn,
    remainingNormal,
    minLoneE: 0,
    freeValenceE,
    remainingDativeOut,
  };
}

// Kiểm tra hạn mức liên kết khi vẽ hoặc đổi loại liên kết
export function validateBondQuota(fromNode, toNode, bondType, otherEdges, allowMetalBridge = false, allNodes = [], allowExpandedOctet = false) {
  if (!fromNode || !toNode) return { ok: false, reason: 'Thiếu nguyên tử để nối liên kết.' };
  if (fromNode.id === toNode.id) return { ok: false, reason: 'Không thể nối nguyên tử với chính nó!' };

  const fromIsMetal = Boolean(ATOM_LIMITS[fromNode.el]?.ionicMetal);
  const toIsMetal = Boolean(ATOM_LIMITS[toNode.el]?.ionicMetal);

  if (bondType === 'ionic') {
    const oneMetalOneNonMetal = (fromIsMetal && !toIsMetal) || (!fromIsMetal && toIsMetal);
    const oppositeCharges = parseCharge(fromNode.charge) * parseCharge(toNode.charge) < 0;
    const isPolyCationSide = (n) => {
      if (n.el !== 'N') return false;
      const covDegree = (otherEdges || [])
        .filter((e) => e.type !== 'ionic' && (e.from === n.id || e.to === n.id))
        .reduce((s, e) => s + getBondOrder(e.type), 0);
      return covDegree >= 4;
    };
    const polyCationPair =
      (isPolyCationSide(fromNode) && !toIsMetal) || (isPolyCationSide(toNode) && !fromIsMetal);
    if (!oneMetalOneNonMetal && !oppositeCharges && !polyCationPair) {
      return {
        ok: false,
        reason: 'Liên kết Ion (tia điện ⚡) chỉ nối giữa cation (Na⁺, K⁺, Mg²⁺, Ca²⁺, Al³⁺, NH₄⁺...) và anion phi kim / đầu O⁻ của gốc acid!',
      };
    }
    if (oneMetalOneNonMetal) {
      const metalNode = fromIsMetal ? fromNode : toNode;
      const maxMetalCap = Math.abs(parseCharge(ATOM_LIMITS[metalNode.el]?.ionCharge)) || 1;
      const lookupNodes = Array.isArray(allNodes) && allNodes.length > 0 ? allNodes : [fromNode, toNode];
      const nodeById = new Map(lookupNodes.map((n) => [n.id, n]));
      const existingMetalIonic = (otherEdges || []).filter(
        (e) => e.type === 'ionic' && (e.from === metalNode.id || e.to === metalNode.id),
      );
      let usedCap = 0;
      for (const e of existingMetalIonic) {
        const otherId = e.from === metalNode.id ? e.to : e.from;
        const partner = nodeById.get(otherId);
        let demand = 1;
        if (partner && !ATOM_LIMITS[partner.el]?.ionicMetal) {
          const ch =
            partner.charge && !partner.chargeAuto
              ? partner.charge
              : getExpectedIonicAnionCharge(partner, otherEdges, {}, lookupNodes);
          demand = Math.min(maxMetalCap, Math.max(1, Math.abs(parseCharge(ch))));
        }
        usedCap += demand;
      }
      if (usedCap >= maxMetalCap) {
        return {
          ok: false,
          reason: `Kim loại ${metalNode.el} đã đạt tối đa hạn mức liên kết ion (${ATOM_LIMITS[metalNode.el]?.ionCharge || `+${maxMetalCap}`}) — không thể nối thêm tia điện ⚡!`,
        };
      }
    }
    return { ok: true };
  }

  if (fromIsMetal || toIsMetal) {
    const metalNode = fromIsMetal ? fromNode : toNode;
    const metalLim = ATOM_LIMITS[metalNode.el];
    const canBridge =
      allowMetalBridge &&
      (bondType === 'single' || (bondType === 'double' && (metalLim?.normal || 0) >= 2));
    if (!canBridge) {
      return {
        ok: false,
        reason: `Nhắc nhẹ: Kim loại ${metalNode.el} tạo LIÊN KẾT ION — hãy dùng công cụ Liên kết Ion (⚡) và gắn điện tích (${metalLim?.ionCharge || '+'}) thay vì vẽ gạch cộng hóa trị!`,
      };
    }
  }

  const qFrom = getAtomQuota(fromNode, otherEdges, allNodes);
  const qTo = getAtomQuota(toNode, otherEdges, allNodes);

  // Cho phép :C≡O: (2 góp chung + 1 cho–nhận O→C)
  if (bondType === 'triple') {
    const pairEls = [fromNode.el, toNode.el].sort().join('-');
    const noOtherCov = otherEdges.filter((e) => e.type !== 'ionic').every(
      (e) => e.from !== fromNode.id && e.to !== fromNode.id && e.from !== toNode.id && e.to !== toNode.id,
    );
    if (pairEls === 'C-O' && noOtherCov) {
      return { ok: true };
    }
  }

  // Cho phép tổ hợp 1 nối đôi + 1 mũi tên cho–nhận (chuẩn CO trong SGK Hóa 10 KNTT: O=C kèm O→C)
  if (bondType === 'double_dative') {
    if (qFrom.remainingNormal < 2 || qFrom.remainingDativeOut < 1) {
      return {
        ok: false,
        reason: `Nguyên tử ${fromNode.el} không đủ hạn mức vừa nối đôi vừa cho cặp e riêng — với CO hãy kéo mũi tên Cho–nhận từ O sang C (O → C)!`,
      };
    }
    if (qTo.remainingNormal < 4) {
      return {
        ok: false,
        reason: `Nguyên tử ${toNode.el} không còn đủ chỗ trống để nhận đồng thời 1 nối đôi và 1 mũi tên cho–nhận!`,
      };
    }
    return { ok: true };
  }

  if (bondType === 'dative') {
    if (qFrom.remainingDativeOut < 1) {
      return {
        ok: false,
        reason: `Nguyên tử ${fromNode.el} đã hết cặp e tự do để cho–nhận (tối đa ${qFrom.maxDativeOut} mũi tên →)!`,
      };
    }
    const needSlots = toNode.el === 'H' ? 1 : 2;
    if (qTo.remainingNormal < needSlots) {
      return {
        ok: false,
        reason: `Nguyên tử ${toNode.el} đã đủ hạn mức electron (chỉ còn ${qTo.remainingNormal} LK), không thể nhận thêm mũi tên cho–nhận (→)!`,
      };
    }
    return { ok: true };
  }

  const order = getBondOrder(bondType);
  const fromCanExpand =
    allowExpandedOctet &&
    EXPANDABLE_OCTET_ELS.has(fromNode.el) &&
    qFrom.normalUsed + qFrom.dativeOut + qFrom.dativeIn + order <= 6;
  const toCanExpand =
    allowExpandedOctet &&
    EXPANDABLE_OCTET_ELS.has(toNode.el) &&
    qTo.normalUsed + qTo.dativeOut + qTo.dativeIn + order <= 6;

  if (qFrom.remainingNormal < order && !fromCanExpand) {
    const dativeHint =
      qFrom.remainingDativeOut > 0
        ? ` Nhưng ${fromNode.el} vẫn còn ${qFrom.remainingDativeOut} cặp e tự do — hãy dùng công cụ Cho–nhận (→)!`
        : ' Không thể tạo thêm liên kết!';
    return {
      ok: false,
      reason: `Nguyên tử ${fromNode.el} vượt hạn mức góp chung (còn ${qFrom.remainingNormal}/${qFrom.maxNormal} LK).${dativeHint}`,
    };
  }
  if (qTo.remainingNormal < order && !toCanExpand) {
    const dativeHint =
      qTo.remainingDativeOut > 0
        ? ` Nhưng ${toNode.el} vẫn còn ${qTo.remainingDativeOut} cặp e tự do — có thể dùng công cụ Cho–nhận (→)!`
        : ' Không thể tạo thêm liên kết!';
    return {
      ok: false,
      reason: `Nguyên tử ${toNode.el} vượt hạn mức góp chung (còn ${qTo.remainingNormal}/${qTo.maxNormal} LK).${dativeHint}`,
    };
  }

  return { ok: true };
}

// Thông số hình học chuẩn quanh nút nguyên tử (tách hoàn toàn vòng chấm e tự do và vòng badge vệ tinh):
// - Vòng nguyên tử: R = 20
// - Quỹ đạo chấm electron tự do: r ≈ R + 6.2 .. R + 6.5 (26.2 .. 26.5 px, nằm gọn trong dải R + 6 .. R + 8)
// - Quỹ đạo 3 badge vệ tinh ở 3 góc riêng biệt: hypot(29.7, 29.7) ≈ 42.0 px (R + 22, nằm gọn trong dải R + 21 .. R + 24)
//   + Trên-phải (+dx, -dy): Badge điện tích ion
//   + Dưới-phải (+dx, +dy): Pill hạn mức liên kết
//   + Trên-trái (-dx, -dy): Badge Điện tích hình thức (FC)
export const LEWIS_ATOM_GEOMETRY = {
  atomRadius: 20,
  loneOrbitRadius: 26.2,
  lonePairSpread: 4.0,
  singleDotRadius: 3.3,
  pairDotRadius: 3.1,
  badgeOffsetX: 31.0,
  badgeOffsetY: 31.0,
  chargeBadgeRadius: 13.2,
  fcBadgeRadius: 10.4,
  quotaPillWidth: 17,
  quotaPillHeight: 13,
  quotaPillRx: 6.5,
  quotaPillBoundingRadius: 8.5,
  quotaPillBoxHalfDiag: Math.hypot(8.5, 6.5),
};

// Tính các góc đặt e tự do tránh bị đường liên kết đè khuất
export function computeSmartLoneAngles(node, allNodes, edgeList, slotCount) {
  if (slotCount <= 0) return [];
  const bondAngles = edgeList
    .filter((e) => e.from === node.id || e.to === node.id)
    .map((e) => {
      const other = allNodes.find((n) => n.id === (e.from === node.id ? e.to : e.from));
      if (!other) return null;
      return Math.atan2(other.y - node.y, other.x - node.x);
    })
    .filter((a) => a !== null)
    .sort((a, b) => a - b);

  if (bondAngles.length === 0) {
    const defaults = [-Math.PI / 2, Math.PI / 2, Math.PI, 0];
    return defaults.slice(0, slotCount);
  }

  const gaps = [];
  for (let i = 0; i < bondAngles.length; i++) {
    const start = bondAngles[i];
    const end = i < bondAngles.length - 1 ? bondAngles[i + 1] : bondAngles[0] + Math.PI * 2;
    const size = end - start;
    if (size > 0.05) gaps.push({ start, size, count: 0 });
  }
  if (gaps.length === 0) {
    return [-Math.PI / 2, Math.PI / 2, Math.PI, 0].slice(0, slotCount);
  }

  for (let s = 0; s < slotCount; s++) {
    let bestGap = gaps[0];
    let bestScore = -1;
    for (const g of gaps) {
      const score = g.size / (g.count + 1);
      if (score > bestScore) {
        bestScore = score;
        bestGap = g;
      }
    }
    if (bestGap) bestGap.count += 1;
  }

  const angles = [];
  for (const g of gaps) {
    for (let j = 0; j < g.count; j++) {
      angles.push(g.start + (g.size * (j + 1)) / (g.count + 1));
    }
  }
  return angles;
}

// Tính tọa độ tuyệt đối của toàn bộ chấm electron tự do và 3 badge vệ tinh quanh 1 nguyên tử
export function computeNodeOverlayLayout(node, allNodes = [], edgeList = []) {
  const g = LEWIS_ATOM_GEOMETRY;
  const loneE = Math.max(0, Number(node?.loneE) || 0);
  const slotCount = Math.ceil(loneE / 2);
  const angles = slotCount > 0 ? computeSmartLoneAngles(node, allNodes, edgeList, slotCount) : [];
  const loneDots = [];
  let rem = loneE;

  for (let slot = 0; slot < angles.length && rem > 0; slot++) {
    const count = rem >= 2 ? 2 : 1;
    const a = angles[slot];
    const cx = node.x + Math.cos(a) * g.loneOrbitRadius;
    const cy = node.y + Math.sin(a) * g.loneOrbitRadius;
    if (count === 1) {
      loneDots.push({
        key: `${node.id}_lp_${slot}_0`,
        slot,
        isPair: false,
        cx,
        cy,
        r: g.singleDotRadius,
      });
    } else {
      const px = -Math.sin(a) * g.lonePairSpread;
      const py = Math.cos(a) * g.lonePairSpread;
      loneDots.push(
        {
          key: `${node.id}_lp_${slot}_a`,
          slot,
          isPair: true,
          cx: cx + px,
          cy: cy + py,
          r: g.pairDotRadius,
        },
        {
          key: `${node.id}_lp_${slot}_b`,
          slot,
          isPair: true,
          cx: cx - px,
          cy: cy - py,
          r: g.pairDotRadius,
        },
      );
    }
    rem -= count;
  }

  return {
    atom: { cx: node.x, cy: node.y, r: g.atomRadius },
    loneDots,
    badges: {
      charge: {
        key: 'charge',
        cx: node.x + g.badgeOffsetX,
        cy: node.y - g.badgeOffsetY,
        r: g.chargeBadgeRadius,
      },
      quota: {
        key: 'quota',
        cx: node.x + g.badgeOffsetX,
        cy: node.y + g.badgeOffsetY,
        r: g.quotaPillBoundingRadius,
        boxHalfDiag: g.quotaPillBoxHalfDiag,
        width: g.quotaPillWidth,
        height: g.quotaPillHeight,
        rx: g.quotaPillRx,
      },
      fc: {
        key: 'fc',
        cx: node.x - g.badgeOffsetX,
        cy: node.y - g.badgeOffsetY,
        r: g.fcBadgeRadius,
      },
    },
  };
}

function chooseIonicSparkLabelSide(dirX, dirY, axial, perp) {
  const g = LEWIS_ATOM_GEOMETRY;
  const corners = [
    [g.badgeOffsetX, -g.badgeOffsetY],
    [g.badgeOffsetX, g.badgeOffsetY],
    [-g.badgeOffsetX, -g.badgeOffsetY],
  ];
  const nx = -dirY;
  const ny = dirX;
  const scoreSide = (side) => {
    const lx = dirX * axial + nx * perp * side;
    const ly = dirY * axial + ny * perp * side;
    return Math.min(...corners.map(([bx, by]) => Math.hypot(lx - bx, ly - by)));
  };
  return scoreSide(1) >= scoreSide(-1) ? 1 : -1;
}

const LEWIS_BILINGUAL_NAMES = {
  'NaCl': 'Sodium chloride (NaCl) — Muối ăn',
  'H₂O': 'Water (H₂O) — Nước',
  'CO₂': 'Carbon dioxide (CO₂)',
  'HCl': 'Hydrogen chloride (HCl)',
  'NH₃': 'Ammonia (NH₃)',
  'CH₄': 'Methane (CH₄)',
  'H₂': 'Hydrogen (H₂)',
  'Cl₂': 'Chlorine (Cl₂)',
  'F₂': 'Fluorine (F₂)',
  'O₂': 'Oxygen (O₂)',
  'N₂': 'Nitrogen (N₂)',
  'HF': 'Hydrogen fluoride (HF)',
  'HBr': 'Hydrogen bromide (HBr)',
  'HI': 'Hydrogen iodide (HI)',
  'H₂S': 'Hydrogen sulfide (H₂S)',
  'C₂H₄': 'Ethylene / Ethene (C₂H₄)',
  'C₂H₂': 'Acetylene / Ethyne (C₂H₂)',
  'CCl₄': 'Carbon tetrachloride (CCl₄)',
  'CHCl₃': 'Chloroform (CHCl₃)',
  'SO₂': 'Sulfur dioxide (SO₂)',
  'SO₃': 'Sulfur trioxide (SO₃)',
  'HNO₃': 'Nitric acid (HNO₃)',
  'H₂SO₄': 'Sulfuric acid (H₂SO₄)',
  'H₃PO₄': 'Phosphoric acid (H₃PO₄)',
  'CO': 'Carbon monoxide (CO)',
  'NH₄⁺': 'Ammonium ion (NH₄⁺)',
  'H₃O⁺': 'Hydronium ion (H₃O⁺)',
  'NaF': 'Sodium fluoride (NaF)',
  'KBr': 'Potassium bromide (KBr)',
  'MgO': 'Magnesium oxide (MgO)',
  'MgCl₂': 'Magnesium chloride (MgCl₂)',
  'MgF₂': 'Magnesium fluoride (MgF₂)',
  'CaF₂': 'Calcium fluoride (CaF₂)',
  'Na₂S': 'Sodium sulfide (Na₂S)',
  'NaOH': 'Sodium hydroxide (NaOH)',
  'NH₄Cl': 'Ammonium chloride (NH₄Cl)',
  'CaCO₃': 'Calcium carbonate (CaCO₃) — Đá vôi',
  'MgSO₄': 'Magnesium sulfate (MgSO₄)',
  'Na₂SO₄': 'Sodium sulfate (Na₂SO₄)',
  'Na₂CO₃': 'Sodium carbonate (Na₂CO₃)',
  'Na₃PO₄': 'Sodium phosphate (Na₃PO₄)',
  'Mg(NO₃)₂': 'Magnesium nitrate (Mg(NO₃)₂)',
  'Al₂(SO₄)₃': 'Aluminium sulfate (Al₂(SO₄)₃)',
};

function formatLewisBilingualLabel(mol) {
  if (!mol) return '';
  if (LEWIS_BILINGUAL_NAMES[mol.formula]) return LEWIS_BILINGUAL_NAMES[mol.formula];
  return `${mol.name} (${mol.formula})`;
}

const SUB_TO_ASCII = { '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4', '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9', '⁺': '+', '⁻': '-', '−': '-' };
function normalizeFormulaToken(str) {
  return String(str || '')
    .replace(/[₀-₉⁺⁻−]/g, (ch) => SUB_TO_ASCII[ch] || ch)
    .replace(/\s+/g, '')
    .toLowerCase();
}

function resolveLewis3DDisplay(mol, matched3DModel) {
  if (!matched3DModel) {
    return {
      pillText: mol?.isIonic || mol?.isSalt
        ? 'Mô hình minh họa: Mạng tinh thể Ion (NaCl)'
        : 'Mô hình minh họa 3D phân tử',
      panelTitle: `Trực quan 3D cho ${formatLewisBilingualLabel(mol)}`,
      isDirectMatch: false,
    };
  }
  const molNorm = normalizeFormulaToken(mol?.formula);
  const titleNorm = normalizeFormulaToken(matched3DModel.title);
  const modelFormulaNorm = normalizeFormulaToken(matched3DModel.formula);
  const isDirectMatch = Boolean(
    molNorm &&
      (titleNorm.includes(`(${molNorm})`) ||
        modelFormulaNorm === molNorm ||
        modelFormulaNorm.startsWith(`${molNorm}(`) ||
        modelFormulaNorm.startsWith(`${molNorm} `) ||
        titleNorm.endsWith(molNorm)),
  );

  if (isDirectMatch) {
    return {
      pillText: matched3DModel.title,
      panelTitle: matched3DModel.title,
      isDirectMatch: true,
    };
  }
  if (mol?.isIonic || mol?.isSalt || mol?.bondGroup === 'ionic') {
    return {
      pillText: 'Mô hình minh họa: Mạng tinh thể Ion (NaCl)',
      panelTitle: 'Mô hình minh họa: Mạng tinh thể Ion (NaCl)',
      isDirectMatch: false,
    };
  }
  return {
    pillText: `Mô hình minh họa 3D: ${matched3DModel.title}`,
    panelTitle: `Mô hình minh họa 3D: ${matched3DModel.title}`,
    isDirectMatch: false,
  };
}

const DISPLAY_CHARGE_MAP = {
  '+1': '+',
  '+2': '2+',
  '+3': '3+',
  '-1': '–',
  '-2': '2–',
  '-3': '3–',
};

function formatDisplayCharge(chargeVal) {
  if (!chargeVal) return '';
  return DISPLAY_CHARGE_MAP[chargeVal] || String(chargeVal).replace('-', '–');
}

const SUBSCRIPT_DIGITS = ['₀', '₁', '₂', '₃', '₄', '₅', '₆', '₇', '₈', '₉'];
function toSubscriptNum(n) {
  if (n <= 1) return '';
  return String(n).replace(/\d/g, (d) => SUBSCRIPT_DIGITS[Number(d)] || d);
}

const SUPERSCRIPT_CHARGE_MAP = {
  '+1': '⁺',
  '+2': '²⁺',
  '+3': '³⁺',
  '-1': '⁻',
  '-2': '²⁻',
  '-3': '³⁻',
};

/**
 * Chuẩn hóa chuỗi điện tích nhập tay hoặc chọn từ nút (+, 2+, 3+, −, 2−, 3−, 0).
 * Ví dụ: "2-", "2−", "-2", "−2" → { ok: true, q: -2, canonical: '-2' }.
 */
export function normalizeIonChargeInput(raw) {
  const s = String(raw ?? '').trim().replace(/\s+/g, '').replace(/[−–]/g, '-');
  if (!s || s === '0') {
    return { ok: true, q: 0, canonical: '' };
  }
  const exactMap = {
    '+': 1, '1+': 1, '+1': 1,
    '2+': 2, '+2': 2,
    '3+': 3, '+3': 3,
    '-': -1, '1-': -1, '-1': -1,
    '2-': -2, '-2': -2,
    '3-': -3, '-3': -3,
  };
  if (Object.prototype.hasOwnProperty.call(exactMap, s)) {
    const q = exactMap[s];
    return { ok: true, q, canonical: q > 0 ? `+${q}` : `${q}` };
  }
  return {
    ok: false,
    q: 0,
    canonical: '',
    error: 'Định dạng điện tích chưa hợp lệ (nhập +, 2+, 3+, −, 2−, 3− hoặc 0).',
  };
}

function formatUnicodeSigned(num) {
  if (!num) return '0';
  return num > 0 ? `+${num}` : `−${Math.abs(num)}`;
}

function formatUnicodeChargeDisplay(q) {
  if (!q) return '0';
  if (q === 1) return '+';
  if (q === -1) return '−';
  return q > 0 ? `${q}+` : `${Math.abs(q)}−`;
}

const EXPANDABLE_OCTET_ELS = new Set(['P', 'S', 'Cl', 'Br', 'I', 'Xe']);

/**
 * Tự động kiểm tra một cụm nguyên tử nằm trong khung ngoặc vuông [ ] & điện tích q:
 * - Tính e_cần = Σ(e hóa trị) − q và e_vẽ = Σ(chấm e tự do) + 2×Σ(bậc liên kết trong khung, không đếm trùng →).
 * - Kiểm tra quy tắc Octet/Duet (hỗ trợ tùy chọn Octet mở rộng cho S, P, Cl...).
 * - Tính Điện tích hình thức (FC) chia đôi đúng cặp e của mũi tên cho–nhận →, đảm bảo ΣFC = q.
 */
export function evaluateIonBracketGroup({
  atomIds = [],
  charge = '',
  nodes = [],
  edges = [],
  allowExpandedOctet = false,
}) {
  const idSet = new Set(atomIds);
  const groupNodes = nodes.filter((n) => idSet.has(n.id));
  const internalEdges = edges.filter(
    (e) => e.type !== 'ionic' && idSet.has(e.from) && idSet.has(e.to),
  );
  const parsedCharge = normalizeIonChargeInput(charge);
  const q = parsedCharge.ok ? parsedCharge.q : parseCharge(charge);
  const canonicalCharge = parsedCharge.ok ? parsedCharge.canonical : (q > 0 ? `+${q}` : q < 0 ? `${q}` : '');
  const chargeDisplay = formatUnicodeChargeDisplay(q);
  const chargeSup = SUPERSCRIPT_CHARGE_MAP[canonicalCharge] || '';

  // Dựng công thức hiển thị Unicode gọn cho cụm trong khung (vd [SO₃]²⁻, [NH₄]⁺)
  const counts = {};
  groupNodes.forEach((n) => {
    counts[n.el] = (counts[n.el] || 0) + 1;
  });
  const orderedEls = Object.keys(counts).sort((a, b) => {
    const rank = (el) => (el === 'C' ? 0 : el === 'H' ? 2 : el === 'O' ? 3 : 1);
    const diff = rank(a) - rank(b);
    return diff !== 0 ? diff : a.localeCompare(b);
  });
  const formulaCore =
    orderedEls.length === 2 && counts.O === 1 && counts.H === 1
      ? 'OH'
      : orderedEls.map((el) => `${el}${toSubscriptNum(counts[el])}`).join('') || '?';
  const formulaLabel = `[${formulaCore}]${chargeSup}`;

  const valenceSum = groupNodes.reduce((s, n) => s + (getLewisElMeta(n.el).valence || 0), 0);
  const eRequired = valenceSum - q;
  const loneSum = groupNodes.reduce((s, n) => s + (Number(n.loneE) || 0), 0);
  const bondSum = internalEdges.reduce((s, e) => s + getBondOrder(e.type) * 2, 0);
  const eDrawn = loneSum + bondSum;
  const eDiff = eDrawn - eRequired;

  const atomChecks = groupNodes.map((n) => {
    const valence = getLewisElMeta(n.el).valence || 0;
    const loneE = Number(n.loneE) || 0;
    const bondOrder = internalEdges.reduce(
      (s, e) => (e.from === n.id || e.to === n.id ? s + getBondOrder(e.type) : s),
      0,
    );
    const totalAround = loneE + bondOrder * 2;
    const targetAround = n.el === 'H' ? 2 : 8;
    const canExpand = Boolean(allowExpandedOctet && EXPANDABLE_OCTET_ELS.has(n.el));
    const isIonicMetal = Boolean(ATOM_LIMITS[n.el]?.ionicMetal);
    const octetDeficit = isIonicMetal ? 0 : Math.max(0, targetAround - totalAround);
    const octetExcess = isIonicMetal
      ? 0
      : canExpand
      ? Math.max(0, totalAround - 12)
      : Math.max(0, totalAround - targetAround);
    // Công thức FC chuẩn: e_hóa_trị − e_tự_do − (1/2)e_góp_chung (mũi tên cho–nhận có bondOrder = 1 → chia 1e cho mỗi đầu)
    const fc = valence - loneE - bondOrder;
    return {
      id: n.id,
      el: n.el,
      loneE,
      bondOrder,
      totalAround,
      targetAround,
      octetDeficit,
      octetExcess,
      expandedUsed: canExpand && totalAround > 8 && totalAround <= 12,
      fc,
    };
  });

  const incompleteAtoms = atomChecks.filter((a) => a.octetDeficit > 0);
  const excessAtoms = atomChecks.filter((a) => a.octetExcess > 0);
  const fcSum = atomChecks.reduce((s, a) => s + a.fc, 0);
  const fcMatchesCharge = fcSum === q;

  const warnings = [];
  let electronMessage = '';
  if (eDiff < 0) {
    electronMessage = `Thiếu ${-eDiff} e⁻ cho ion ${chargeDisplay}: hiện có ${eDrawn}/${eRequired} e⁻.`;
    warnings.push(electronMessage);
  } else if (eDiff > 0) {
    electronMessage = `Thừa ${eDiff} e⁻ so với điện tích ${chargeDisplay}: hiện có ${eDrawn}/${eRequired} e⁻.`;
    warnings.push(electronMessage);
  } else {
    electronMessage = `Tổng số e⁻ khớp điện tích ${chargeDisplay} (${eDrawn}/${eRequired} e⁻).`;
  }

  if (incompleteAtoms.length > 0) {
    const byEl = {};
    incompleteAtoms.forEach((a) => {
      byEl[a.el] = (byEl[a.el] || 0) + 1;
    });
    const listStr = Object.entries(byEl)
      .map(([el, cnt]) => (cnt > 1 ? `${cnt} nguyên tử ${el}` : `nguyên tử ${el}`))
      .join(', ');
    warnings.push(`Chưa đủ octet tại ${listStr} (còn nhãn số thiếu e⁻ — dùng • 1e lẻ hoặc •• 1 cặp e để bổ sung).`);
  }

  if (excessAtoms.length > 0) {
    const listStr = excessAtoms.map((a) => `${a.el} (${a.totalAround} e⁻)`).join(', ');
    const hasExpandable = excessAtoms.some((a) => EXPANDABLE_OCTET_ELS.has(a.el));
    warnings.push(
      hasExpandable && !allowExpandedOctet
        ? `Vượt quy tắc octet tại ${listStr} (ưu tiên Hóa 10 cơ bản dùng liên kết cho–nhận →; hoặc bật "Octet mở rộng" trong Tùy chọn vẽ).`
        : `Vượt giới hạn electron hóa trị tại ${listStr}.`,
    );
  }

  const ok =
    groupNodes.length > 0 &&
    eDiff === 0 &&
    incompleteAtoms.length === 0 &&
    excessAtoms.length === 0 &&
    fcMatchesCharge;

  return {
    ok,
    formulaLabel,
    q,
    chargeDisplay,
    eRequired,
    eDrawn,
    eDiff,
    atomChecks,
    incompleteAtoms,
    excessAtoms,
    fcSum,
    fcMatchesCharge,
    electronMessage,
    warnings,
  };
}

function extractNetIonCharge(molObj) {
  if (!molObj) return '';
  if (typeof molObj.charge === 'number' && molObj.charge !== 0) {
    return molObj.charge > 0 ? `+${molObj.charge}` : `${molObj.charge}`;
  }
  const f = String(molObj.formula || '').trim();
  const m = f.match(/([²³23])?([⁺⁻+-])$/);
  if (!m) return '';
  const magMap = { '²': '2', '³': '3', '2': '2', '3': '3' };
  const mag = m[1] ? magMap[m[1]] || '1' : '1';
  const sign = m[2] === '⁺' || m[2] === '+' ? '+' : '-';
  return `${sign}${mag}`;
}

function findCovalentConnectedIds(startId, edges) {
  const visited = new Set([startId]);
  const queue = [startId];
  while (queue.length > 0) {
    const cur = queue.shift();
    for (const ed of edges) {
      if (ed.type === 'ionic') continue;
      if (ed.from === cur && !visited.has(ed.to)) {
        visited.add(ed.to);
        queue.push(ed.to);
      } else if (ed.to === cur && !visited.has(ed.from)) {
        visited.add(ed.from);
        queue.push(ed.from);
      }
    }
  }
  return Array.from(visited);
}

/* ---------- GAME 1: CÔNG THỨC ELECTRON · LEWIS · CTCT & LIÊN KẾT ION (LỚP 7 RIÊNG) ---------- */
export default function LewisGame(props) {
  const isGrade7Only =
    String(props.gradeFilter) === '7' ||
    (Array.isArray(props.items) && props.items.length > 0 && props.items.every((it) => it.grade === 7));
  if (isGrade7Only) {
    return <Grade7BondingPanel {...props} />;
  }
  return <LewisGameInner {...props} />;
}

function LewisGameInner({
  items,
  onScore,
  soundEnabled,
  teacherMode,
  globalStreak,
  onResetFilter,
  gradeFilter = '10',
  initialNavigation = null,
  onTheoryViewChange,
}) {
  const {
    filteredItems: curriculumItems,
    resetCurriculumFilter,
    filterProps,
  } = useCurriculumFilter(items, { gradeFilter, reportWorksheet: false });

  const isStudentView = useIsStudentView();
  const studentTheoryState = useStudentTheoryState();
  const [sectionTab, setSectionTab] = useState(() => initialNavigation?.tab || 'draw'); // 'draw' | 'compare' | 'hbond' | 'sandbox'
  const [hbondTargetPreset, setHbondTargetPreset] = useState(() =>
    initialNavigation?.presetId
      ? { presetId: initialNavigation.presetId, ts: initialNavigation.ts || 1 }
      : null,
  );

  useEffect(() => {
    if (!initialNavigation?.tab) return;
    setSectionTab(initialNavigation.tab);
    if (initialNavigation.presetId) {
      setHbondTargetPreset({
        presetId: initialNavigation.presetId,
        ts: initialNavigation.ts || Date.now(),
      });
    }
  }, [initialNavigation?.tab, initialNavigation?.presetId, initialNavigation?.ts]);
  const [sandboxFormula, setSandboxFormula] = useState('SO4^2-');
  const [sandboxActiveFormula, setSandboxActiveFormula] = useState('SO4^2-');
  const [sandboxFcTable, setSandboxFcTable] = useState(null);
  const [sandboxErrorText, setSandboxErrorText] = useState('');
  const [compareSubTab, setCompareSubTab] = useState('types');
  const [bondFilter, setBondFilter] = useState('all'); // 'all' | 'single' | 'multiple' | 'dative' | 'ionic'
  const [molIdx, setMolIdx] = useState(0);

  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  const [ionGroups, setIonGroups] = useState([]);
  const [selectedIonGroupId, setSelectedIonGroupId] = useState(null);
  const [ionGroupMarquee, setIonGroupMarquee] = useState(null);
  const ionGroupDragRef = useRef(null);
  const [history, setHistory] = useState([]);
  const [viewMode, setViewMode] = useState('lewis'); // 'electron' | 'lewis' | 'ctct'
  const [saltMode, setSaltMode] = useState('ion'); // 'ion' | 'ctct_dative'
  const [showConfig, setShowConfig] = useState(false);
  const [showAllConfigs, setShowAllConfigs] = useState(false);
  const [showFC, setShowFC] = useState(false);
  const [allowExpandedOctet, setAllowExpandedOctet] = useState(false);
  const [manualChargeInput, setManualChargeInput] = useState('');
  const [manualChargeErr, setManualChargeErr] = useState('');
  const [enforceQuota, setEnforceQuota] = useState(true);
  const [autoLoneE, setAutoLoneE] = useState(Boolean(teacherMode));
  const [sbEnforceQuota, setSbEnforceQuota] = useState(false);
  const [sbAutoLoneE, setSbAutoLoneE] = useState(false);
  const [tool, setTool] = useState('select');
  const [pendingFrom, setPendingFrom] = useState(null);
  const [selected, setSelected] = useState(null);
  const [draggingNode, setDraggingNode] = useState(null);
  const [placePos, setPlacePos] = useState(null);
  const [dragToolPreview, setDragToolPreview] = useState(null);
  const [localScore, setLocalScore] = useState(0);
  const [scoredIds, setScoredIds] = useState(() => new Set());
  const [compareSolvedIds, setCompareSolvedIds] = useState(() => new Set());
  const [feedback, setFeedback] = useState(null);
  const [isAnswerShown, setIsAnswerShown] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [showCurriculumFilter, setShowCurriculumFilter] = useState(false);
  const [showDrawOptions, setShowDrawOptions] = useState(false);
  const [showTugOverlay, setShowTugOverlay] = useState(false);
  const [tugPreviewFormula, setTugPreviewFormula] = useState(null);
  const [tugComparePairId, setTugComparePairId] = useState(null);
  const [tugMultiCompareActive, setTugMultiCompareActive] = useState(false);
  const [tugScratchOpen, setTugScratchOpen] = useState(false);
  const [sliderExpanded, setSliderExpanded] = useState(false);
  const [crystal3dOpen, setCrystal3dOpen] = useState(false);
  const prevNonCtctModeRef = useRef('lewis');
  const saltDraftsRef = useRef({ ion: null, ctct_dative: null });
  const teacherSession = useTeacherSessionInfo();

  const isTugFullWidthCompare = Boolean(showTugOverlay && tugMultiCompareActive);

  useEffect(() => {
    if (!showTugOverlay) {
      setTugMultiCompareActive(false);
      setTugScratchOpen(false);
    }
  }, [showTugOverlay]);

  useEffect(() => {
    if (isTugFullWidthCompare) {
      setTugScratchOpen(false);
    }
  }, [isTugFullWidthCompare]);

  const filterCounts = useMemo(() => {
    const map = { all: curriculumItems.length, single: 0, multiple: 0, dative: 0, ionic: 0 };
    curriculumItems.forEach((it) => {
      if (it.bondGroup && map[it.bondGroup] !== undefined) {
        map[it.bondGroup] += 1;
      }
    });
    return map;
  }, [curriculumItems]);

  const filteredItems = useMemo(() => {
    if (bondFilter === 'all') return curriculumItems;
    return curriculumItems.filter((it) => it.bondGroup === bondFilter);
  }, [curriculumItems, bondFilter]);

  const baiLam = useLuuBaiLam('lewis', filteredItems);

  useReportWorksheetItems(filteredItems);

  const filterKey = useMemo(() => `${bondFilter}_${filteredItems.map((it) => it.id).join('|')}`, [bondFilter, filteredItems]);
  const prevLewisFilterKeyRef = useRef(null);
  useEffect(() => {
    const isInitial = prevLewisFilterKeyRef.current === null;
    prevLewisFilterKeyRef.current = filterKey;
    setMolIdx(isInitial ? baiLam.savedInitialIndex : 0);
    saltDraftsRef.current = { ion: null, ctct_dative: null };
    setTugPreviewFormula(null);
    setTugComparePairId(null);
  }, [filterKey]);

  // Khi chuyển sang tab CTCT, tự động thoát công cụ chấm e tự do
  useEffect(() => {
    if (viewMode === 'ctct' && (tool === 'e1' || tool === 'e2')) {
      setTool('select');
    }
  }, [viewMode, tool]);

  const safeMolIdx = filteredItems.length > 0 ? Math.min(molIdx, filteredItems.length - 1) : 0;
  const mol = filteredItems[safeMolIdx];
  const nextMol = filteredItems.length > 1 ? filteredItems[(safeMolIdx + 1) % filteredItems.length] : null;
  useReportActiveQuestionId(mol?.id || null);

  const timer = useGameTimer(300);
  const { setRunning: setTimerRunning } = timer;
  const isTheoryMode = sectionTab === 'theory' || (sectionTab === 'compare' && compareSubTab !== 'practice');

  const pendingTheoryJumpRef = useRef(null);
  const skipNextRestoreForMolRef = useRef(null);

  const openExampleFromTheory = useCallback((targetFormula, targetSaltMode = 'ion') => {
    pendingTheoryJumpRef.current = { formula: targetFormula, saltMode: targetSaltMode };
    setBondFilter('all');
    setSectionTab('draw');
  }, []);

  useEffect(() => {
    setTimerRunning(!isTheoryMode);
    onTheoryViewChange?.(isTheoryMode);
    return () => onTheoryViewChange?.(false);
  }, [isTheoryMode, setTimerRunning, onTheoryViewChange]);

  const handleCompareScore = useCallback(
    (pts, isCorrect, meta = null) => {
      if (isCorrect) setLocalScore((s) => s + pts);
      onScore(pts, isCorrect, meta);
    },
    [onScore],
  );

  const handleMarkCompareSolved = useCallback((questionId) => {
    setCompareSolvedIds((prev) => {
      if (prev.has(questionId)) return prev;
      const next = new Set(prev);
      next.add(questionId);
      return next;
    });
  }, []);

  const handleMarkHBondScored = useCallback((presetId) => {
    setScoredIds((prev) => {
      if (prev.has(presetId)) return prev;
      const next = new Set(prev);
      next.add(presetId);
      return next;
    });
  }, []);

  const canvasRef = useRef(null);
  const svgElRef = useRef(null);
  const panDragRef = useRef(null);
  const [canvasBase, setCanvasBase] = useState({ w: 620, h: 435 });

  useEffect(() => {
    const req = pendingTheoryJumpRef.current;
    if (!req || sectionTab !== 'draw') return;
    const foundIdx = filteredItems.findIndex((m) => m.formula === req.formula);
    if (foundIdx < 0) {
      resetCurriculumFilter();
      return;
    }
    const targetMol = filteredItems[foundIdx];
    pendingTheoryJumpRef.current = null;
    skipNextRestoreForMolRef.current = targetMol?.id || null;
    setMolIdx(foundIdx);
    const supportsSwitch = Boolean((targetMol?.isSalt && !targetMol?.disallowCovalentMetalBridge) || targetMol?.isIonic);
    const nextMode = supportsSwitch ? req.saltMode : saltMode;
    if (supportsSwitch) setSaltMode(nextMode);
    if (typeof targetMol?.sample === 'function') {
      const s = supportsSwitch ? targetMol.sample(nextMode) : targetMol.sample();
      const rect = canvasRef.current?.getBoundingClientRect() || { width: canvasBase.w, height: canvasBase.h };
      const isIonicSample = Boolean((targetMol.isIonic || targetMol.isSalt) && nextMode === 'ion');
      const rawFitted = fitSampleToCanvas(s.nodes, rect);
      const polyNetCharge = !targetMol.isSalt && !targetMol.isIonic && rawFitted.length >= 2 ? extractNetIonCharge(targetMol) : '';
      const fittedNodes = polyNetCharge
        ? rawFitted.map((n) => {
            const next = { ...n, charge: '', ionBracket: false };
            delete next.chargeAuto;
            return next;
          })
        : rawFitted.map((n) => (isIonicSample && n.charge ? { ...n, chargeAuto: true } : n));
      setNodes(fittedNodes);
      setEdges(s.edges);
      if (polyNetCharge) {
        const sampleGrpId = `ig_sample_${targetMol.id}`;
        setIonGroups([{ id: sampleGrpId, atomIds: fittedNodes.map((n) => n.id), charge: polyNetCharge }]);
        setSelectedIonGroupId(sampleGrpId);
      } else {
        setIonGroups([]);
        setSelectedIonGroupId(null);
      }
      setPlacePos(null);
      setPendingFrom(null);
      setSelected(null);
      setIsAnswerShown(true);
      const st = countBondStats(s.edges);
      setFeedback({
        ok: true,
        msg: `Đã mở mẫu ${targetMol.formula} từ Lý thuyết (${st.ionic ? `${st.ionic} tia ion ⚡ · ` : ''}${st.sigma}σ, ${st.pi}π${st.dative ? `, ${st.dative} cho–nhận →` : ''}).`,
      });
    }
  }, [sectionTab, filteredItems, canvasBase.w, canvasBase.h, saltMode, resetCurriculumFilter]);

  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return;
    const syncSize = () => {
      const r = el.getBoundingClientRect();
      if (r.width > 60 && r.height > 60) {
        setCanvasBase({ w: Math.round(r.width), h: Math.round(r.height) });
      }
    };
    syncSize();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(syncSize);
      ro.observe(el);
      return () => ro.disconnect();
    }
  }, [sectionTab]);

  const zoomPan = useSvgZoomPan({
    baseWidth: canvasBase.w,
    baseHeight: canvasBase.h,
    svgRef: svgElRef,
    wheelTargetRef: canvasRef,
  });

  useEffect(() => {
    setAutoLoneE(Boolean(teacherMode));
  }, [teacherMode]);

  const pushHistory = useCallback((n, e, g = ionGroups) => {
    setHistory((prev) => [...prev.slice(-20), { nodes: n, edges: e, ionGroups: g }]);
  }, [ionGroups]);

  // Tự động dọn sạch ionGroups khi nguyên tử bị xóa (qua Del / Xóa chọn / Xóa cụm)
  useEffect(() => {
    if (ionGroups.length === 0) return;
    const validIds = new Set(nodes.map((n) => n.id));
    let changed = false;
    const nextGroups = [];
    for (const grp of ionGroups) {
      const kept = grp.atomIds.filter((id) => validIds.has(id));
      if (kept.length !== grp.atomIds.length) changed = true;
      if (kept.length >= 2) {
        nextGroups.push(kept.length === grp.atomIds.length ? grp : { ...grp, atomIds: kept });
      } else {
        changed = true;
      }
    }
    if (changed) setIonGroups(nextGroups);
  }, [nodes, ionGroups]);

  const toggleNodeIonBracket = useCallback((nodeId) => {
    pushHistory(nodes, edges, ionGroups);
    setNodes((prev) =>
      prev.map((n) => (n.id === nodeId ? { ...n, ionBracket: !n.ionBracket } : n)),
    );
    playSound('click', soundEnabled);
  }, [nodes, edges, ionGroups, pushHistory, soundEnabled]);

  const handleToggleCtctView = useCallback(() => {
    if (viewMode === 'ctct') {
      setViewMode(prevNonCtctModeRef.current || 'lewis');
    } else {
      prevNonCtctModeRef.current = viewMode;
      setViewMode('ctct');
    }
    setFeedback(null);
    playSound('click', soundEnabled);
  }, [viewMode, soundEnabled]);

  const isSandbox = sectionTab === 'sandbox';
  const effectiveEnforceQuota = isSandbox ? sbEnforceQuota : enforceQuota;
  const effectiveAutoLoneE = isSandbox ? sbAutoLoneE : autoLoneE;

  const sandboxAnalysis = useMemo(
    () => (isSandbox ? analyzeLewisFormula(sandboxActiveFormula) : null),
    [isSandbox, sandboxActiveFormula],
  );

  const effectiveMol = useMemo(() => {
    if (!isSandbox) return mol;
    const formattedSandboxFormula = formatFormulaUnicode(sandboxAnalysis?.formula || sandboxActiveFormula || '?');
    if (sandboxAnalysis?.valid) {
      return {
        id: `sb_lewis_${sandboxActiveFormula}`,
        formula: formattedSandboxFormula,
        name: `Tự do · Trung tâm ${sandboxAnalysis.centralElement}`,
        atoms: sandboxAnalysis.atoms,
        charge: sandboxAnalysis.charge,
        totalValence: sandboxAnalysis.totalValence,
        grade: 10,
        chapterId: 'k10_c3',
        isIonic: isIonicCompoundFormula(sandboxActiveFormula),
        isSalt: false,
        stepByStepHint: [
          `Tổng số e hóa trị V = ${sandboxAnalysis.totalValence}e (trung tâm ${sandboxAnalysis.centralElement}).`,
          'Nối các liên kết giữa nguyên tử trung tâm và các nguyên tử biên, chấm cặp e tự do rồi kiểm tra Điện tích hình thức (FC).',
        ],
      };
    }
    return {
      id: 'sb_lewis_invalid',
      formula: formattedSandboxFormula,
      name: 'Công thức chưa hợp lệ',
      atoms: {},
      totalValence: 0,
      grade: 10,
      chapterId: 'k10_c3',
      isIonic: isIonicCompoundFormula(sandboxActiveFormula),
      isSalt: false,
      stepByStepHint: [],
    };
  }, [isSandbox, mol, sandboxAnalysis, sandboxActiveFormula]);

  const isIonicOrSaltCurrent = useMemo(
    () => isIonicCompoundFormula(isSandbox ? sandboxActiveFormula : mol?.formula, isSandbox ? null : mol),
    [isSandbox, sandboxActiveFormula, mol],
  );
  const shouldShowTugPanel = Boolean(showTugOverlay && !isIonicOrSaltCurrent);
  const matched3DModel = useMemo(
    () => resolveItem3DModel(isSandbox ? effectiveMol : mol),
    [isSandbox, effectiveMol, mol],
  );
  const lewis3DDisplay = resolveLewis3DDisplay(isSandbox ? effectiveMol : mol, matched3DModel);

  const isIonicSaltCtx = Boolean(!isSandbox && mol?.isSalt && saltMode === 'ion');

  const hasIonContext =
    ionGroups.length > 0 ||
    tool === 'ion_bracket' ||
    tool === 'ion_group_marquee' ||
    nodes.some((n) => n.ionBracket || Boolean(n.charge));

  const getNodeIonGroup = (nodeId) => ionGroups.find((g) => g.atomIds.includes(nodeId)) || null;
  const isNodeInIonMode = (node) => Boolean(node && (getNodeIonGroup(node.id) || node.ionBracket || node.charge));
  const isNodeNegativeIon = (node) => {
    if (!node) return false;
    const grp = getNodeIonGroup(node.id);
    if (grp && String(grp.charge || '').startsWith('-')) return true;
    if (String(node.charge || '').startsWith('-')) return true;
    return Boolean(node.ionBracket && Number(node.ionAddedE || 0) > 0);
  };

  const effectiveNodes = useMemo(() => {
    if (!effectiveAutoLoneE) return nodes;
    const charged = applyIonicAutoCharge(nodes, edges, { isSalt: isIonicSaltCtx });
    return charged.map((n) => {
      const autoBase = getAtomQuota(n, edges, charged).freeValenceE;
      const added = Number(n.ionAddedE) || 0;
      return { ...n, loneE: Math.max(0, Math.min(8, autoBase + added)) };
    });
  }, [nodes, edges, effectiveAutoLoneE, isIonicSaltCtx]);

  const lewisCluster = useCanvasClusterTools({
    active: sectionTab === 'draw' || sectionTab === 'sandbox',
    nodes: effectiveNodes,
    edges,
    setNodes,
    setEdges,
    pushHistory,
    zoomPan,
    soundEnabled,
    singleSelectedNodeId: selected?.kind === 'node' ? selected.id : null,
    onClearSingleSelect: () => {
      setSelected(null);
      setPendingFrom(null);
    },
    onFeedback: setFeedback,
  });

  // ===== ionGroups: ngoặc vuông cho cụm ion đa nguyên tử (NH₄⁺, SO₄²⁻, PO₄³⁻...) =====
  const currentSelectionIds = (() => {
    if (lewisCluster.selectedGroupIds.length > 0) return lewisCluster.selectedGroupIds;
    if (selected?.kind === 'node') return [selected.id];
    return [];
  })();
  const activeIonGroup =
    (selectedIonGroupId ? ionGroups.find((g) => g.id === selectedIonGroupId) : null) ||
    ionGroups.find((g) => currentSelectionIds.length > 0 && currentSelectionIds.every((id) => g.atomIds.includes(id))) ||
    ionGroups.find((g) => currentSelectionIds.some((id) => g.atomIds.includes(id))) ||
    null;

  const wrapAtomsIntoIonGroup = (rawIds) => {
    const targetIds = Array.from(new Set(rawIds));
    if (targetIds.length < 2) return null;
    const targetSet = new Set(targetIds);
    // Nếu có nguyên tử bên trong đang mang điện tích lẻ đơn thuần, chuyển gọn sang điện tích của cụm để không bị trùng
    const memberNodes = nodes.filter((n) => targetSet.has(n.id));
    const innerCharged = memberNodes.find((n) => n.charge && !n.chargeAuto) || memberNodes.find((n) => n.charge);
    const migratedCharge = innerCharged?.charge || '';
    const newId = `ig_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;

    pushHistory(nodes, edges, ionGroups);
    setIonGroups((prev) => [
      ...prev.filter((g) => !g.atomIds.some((id) => targetSet.has(id))),
      { id: newId, atomIds: targetIds, charge: migratedCharge },
    ]);
    setNodes((prev) =>
      prev.map((n) => {
        if (!targetSet.has(n.id)) return n;
        const next = { ...n, ionBracket: false, charge: '' };
        delete next.chargeAuto;
        return next;
      }),
    );
    lewisCluster.clearGroupSelection();
    setSelected(null);
    setPendingFrom(null);
    setSelectedIonGroupId(newId);
    setTool('select');
    setFeedback(null);
    playSound('snap', soundEnabled);
    return newId;
  };

  const handleToggleIonGroupBracket = () => {
    // 1. Nếu đã khoanh/chọn sẵn ≥ 2 nguyên tử → bọc (hoặc gỡ nếu trùng cụm cũ) ngay lập tức
    if (lewisCluster.selectedGroupIds.length >= 2) {
      const ids = lewisCluster.selectedGroupIds;
      const sameSet = (a, b) => a.length === b.length && a.every((x) => b.includes(x));
      const existing = ionGroups.find((g) => sameSet(g.atomIds, ids));
      if (existing) {
        pushHistory(nodes, edges, ionGroups);
        setIonGroups((prev) => prev.filter((g) => g.id !== existing.id));
        setSelectedIonGroupId(null);
        playSound('click', soundEnabled);
        return;
      }
      wrapAtomsIntoIonGroup(ids);
      return;
    }

    // 2. Nếu đang bật chế độ kéo bọc cụm → bấm lại để tắt về Chọn
    if (tool === 'ion_group_marquee') {
      setTool('select');
      setIonGroupMarquee(null);
      ionGroupDragRef.current = null;
      playSound('click', soundEnabled);
      return;
    }

    // 3. Nếu đang chọn trực tiếp 1 ionGroup (bấm vào ngoặc [ ] hoặc nguyên tử trong cụm) → gỡ ngoặc nhóm đó
    if (activeIonGroup) {
      pushHistory(nodes, edges, ionGroups);
      setIonGroups((prev) => prev.filter((g) => g.id !== activeIonGroup.id));
      setSelectedIonGroupId(null);
      playSound('click', soundEnabled);
      return;
    }

    // 4. Chưa chọn nhiều nguyên tử → bật chế độ kéo khoanh bọc cụm trực tiếp trên Canvas
    setTool('ion_group_marquee');
    setPendingFrom(null);
    setPlacePos(null);
    playSound('click', soundEnabled);
  };

  const startIonGroupMarquee = (clientX, clientY) => {
    const pt = zoomPan.toWorldPoint(clientX, clientY);
    setSelected(null);
    setPendingFrom(null);
    setSelectedIonGroupId(null);
    lewisCluster.clearGroupSelection();
    ionGroupDragRef.current = {
      mode: 'marquee',
      startX: pt.x,
      startY: pt.y,
      lastX: pt.x,
      lastY: pt.y,
    };
    setIonGroupMarquee({ x1: pt.x, y1: pt.y, x2: pt.x, y2: pt.y });
  };

  const startMoveIonGroupBracket = (e, grp) => {
    e.stopPropagation();
    if (e.button === 2) return;
    const pt = zoomPan.toWorldPoint(e.clientX, e.clientY);
    setSelected(null);
    setPendingFrom(null);
    setPlacePos(null);
    lewisCluster.clearGroupSelection();
    setSelectedIonGroupId(grp.id);
    pushHistory(nodes, edges, ionGroups);
    const idSet = new Set(grp.atomIds);
    ionGroupDragRef.current = {
      mode: 'move_bracket',
      groupId: grp.id,
      startX: pt.x,
      startY: pt.y,
      startPositions: new Map(
        nodes.filter((n) => idSet.has(n.id)).map((n) => [n.id, { x: n.x, y: n.y }]),
      ),
    };
    playSound('click', soundEnabled);
  };

  const handleIonGroupPointerMove = (e) => {
    const inter = ionGroupDragRef.current;
    if (!inter) return false;
    const pt = zoomPan.toWorldPoint(e.clientX, e.clientY);
    if (inter.mode === 'marquee') {
      inter.lastX = pt.x;
      inter.lastY = pt.y;
      setIonGroupMarquee({ x1: inter.startX, y1: inter.startY, x2: pt.x, y2: pt.y });
      return true;
    }
    if (inter.mode === 'move_bracket') {
      const dx = Math.round(pt.x - inter.startX);
      const dy = Math.round(pt.y - inter.startY);
      setNodes((prev) =>
        prev.map((n) => {
          const base = inter.startPositions.get(n.id);
          return base ? { ...n, x: base.x + dx, y: base.y + dy } : n;
        }),
      );
      return true;
    }
    return false;
  };

  const finishIonGroupPointer = () => {
    const inter = ionGroupDragRef.current;
    if (!inter) return false;
    ionGroupDragRef.current = null;
    if (inter.mode === 'marquee') {
      setIonGroupMarquee(null);
      const rx1 = Math.min(inter.startX, inter.lastX);
      const rx2 = Math.max(inter.startX, inter.lastX);
      const ry1 = Math.min(inter.startY, inter.lastY);
      const ry2 = Math.max(inter.startY, inter.lastY);
      const pad = 14;
      const pickedIds = effectiveNodes
        .filter((n) => n.x >= rx1 - pad && n.x <= rx2 + pad && n.y >= ry1 - pad && n.y <= ry2 + pad)
        .map((n) => n.id);
      setTool('select');
      if (pickedIds.length >= 2) {
        wrapAtomsIntoIonGroup(pickedIds);
      } else if (pickedIds.length === 1) {
        const connected = findCovalentConnectedIds(pickedIds[0], edges);
        if (connected.length >= 2) {
          wrapAtomsIntoIonGroup(connected);
        } else {
          setFeedback({
            ok: false,
            msg: 'Kéo khung bao quanh ít nhất 2 nguyên tử để bọc cụm Ion [ ].',
          });
        }
      } else {
        setFeedback({
          ok: false,
          msg: 'Chưa có nguyên tử nào nằm trong khung — hãy kéo bao quanh cụm nguyên tử để bọc [ ].',
        });
      }
      return true;
    }
    if (inter.mode === 'move_bracket') {
      return true;
    }
    return false;
  };

  const applyChargeToSelected = (chargeVal) => {
    if (activeIonGroup) {
      const grpSet = new Set(activeIonGroup.atomIds);
      pushHistory(nodes, edges, ionGroups);
      setIonGroups((prev) => prev.map((g) => (g.id === activeIonGroup.id ? { ...g, charge: chargeVal } : g)));
      setNodes((prev) =>
        prev.map((n) => {
          if (!grpSet.has(n.id)) return n;
          if (!n.charge && !n.ionBracket) return n;
          const next = { ...n, charge: '', ionBracket: false };
          delete next.chargeAuto;
          return next;
        }),
      );
      playSound('click', soundEnabled);
      return;
    }
    if (selected?.kind !== 'node') return;
    pushHistory(nodes, edges, ionGroups);
    setNodes((prev) =>
      prev.map((n) => {
        if (n.id !== selected.id) return n;
        const next = { ...n, charge: chargeVal, ionBracket: chargeVal ? true : Boolean(n.ionBracket) };
        delete next.chargeAuto;
        return next;
      }),
    );
    playSound('click', soundEnabled);
  };

  const buildSandboxScaffold = (rawInput) => {
    const clean = String(rawInput ?? '').trim();
    setSandboxFormula(clean);
    setSandboxActiveFormula(clean);
    const res = analyzeLewisFormula(clean);
    setSandboxFcTable(null);
    setFeedback(null);
    setSelected(null);
    setPendingFrom(null);
    setPlacePos(null);
    if (!res.valid) {
      setSandboxErrorText(res.error || 'Công thức hóa học không hợp lệ.');
      setNodes([]);
      setEdges([]);
      setIonGroups([]);
      playSound('wrong', soundEnabled);
      return;
    }
    setSandboxErrorText('');
    const rect = canvasRef.current?.getBoundingClientRect() || { width: canvasBase.w, height: canvasBase.h };
    setNodes(fitSampleToCanvas(res.scaffoldNodes, rect));
    setEdges([]);
    setIonGroups([]);
    setShowFC(true);
    setViewMode('lewis');
    zoomPan.fitView();
    playSound('snap', soundEnabled);
  };

  // Dọn sạch hoặc hạ bậc chargeAuto ngay khi cạnh ionic bị xóa (kể cả khi người dùng tắt Auto e sau đó hoặc xóa qua cụm)
  useEffect(() => {
    if (!nodes.some((n) => n.chargeAuto)) return;
    const reconciled = reconcileExistingAutoCharges(nodes, edges, { isSalt: isIonicSaltCtx });
    const changed = reconciled.some(
      (n, idx) => n.charge !== nodes[idx].charge || Boolean(n.chargeAuto) !== Boolean(nodes[idx].chargeAuto),
    );
    if (changed) {
      setNodes(reconciled);
    }
  }, [nodes, edges, isIonicSaltCtx]);

  const deleteSelected = useCallback(() => {
    if (!selected) return;
    pushHistory(nodes, edges);
    const nextNodesRaw =
      selected.kind === 'node' ? nodes.filter((n) => n.id !== selected.id) : nodes;
    const nextEdges =
      selected.kind === 'node'
        ? edges.filter((e) => e.from !== selected.id && e.to !== selected.id)
        : edges.filter((e) => e.id !== selected.id);
    const nextNodes = effectiveAutoLoneE
      ? applyIonicAutoCharge(nextNodesRaw, nextEdges, { isSalt: isIonicSaltCtx })
      : reconcileExistingAutoCharges(nextNodesRaw, nextEdges, { isSalt: isIonicSaltCtx });
    setNodes(nextNodes);
    setEdges(nextEdges);
    setSelected(null);
    setPendingFrom(null);
    setFeedback(null);
    playSound('click', soundEnabled);
  }, [selected, nodes, edges, pushHistory, soundEnabled, effectiveAutoLoneE, isIonicSaltCtx]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (sectionTab !== 'draw' && sectionTab !== 'sandbox') return;
      if (e.key === 'Escape') {
        setPendingFrom(null);
        setSelected(null);
        setPlacePos(null);
        return;
      }
      if (e.key !== 'Delete' && e.key !== 'Backspace') return;
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (!selected) return;
      e.preventDefault();
      deleteSelected();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [sectionTab, selected, deleteSelected]);

  const currentMolId = mol?.id || '';

  useEffect(() => {
    if (!currentMolId) return;
    baiLam.setLastPosition(currentMolId, safeMolIdx);
    if (skipNextRestoreForMolRef.current === currentMolId) {
      skipNextRestoreForMolRef.current = null;
      return;
    }
    const saved = baiLam.getSaved(currentMolId);
    if (saved) {
      setNodes(Array.isArray(saved.nodes) ? saved.nodes : []);
      setEdges(Array.isArray(saved.edges) ? saved.edges : []);
      setIonGroups(Array.isArray(saved.ionGroups) ? saved.ionGroups : []);
      setFeedback(saved.feedback ?? null);
      setShowHint(Boolean(saved.showHint));
      setHistory([]);
      setSelected(null);
      setPendingFrom(null);
      setPlacePos(null);
      setIsAnswerShown(false);
    } else {
      setNodes([]);
      setEdges([]);
      setIonGroups([]);
      setFeedback(null);
      setShowHint(false);
      setHistory([]);
      setSelected(null);
      setPendingFrom(null);
      setPlacePos(null);
      setIsAnswerShown(false);
    }
  }, [currentMolId]);

  useEffect(() => {
    if (!currentMolId || isSandbox || isAnswerShown) return;
    if (nodes.length === 0 && edges.length === 0 && ionGroups.length === 0 && !feedback) return;
    const prevSaved = baiLam.getSaved(currentMolId);
    const result = feedback && !feedback.incomplete ? (feedback.ok ? 'dung' : 'sai') : (prevSaved?.result || null);
    baiLam.recordState(currentMolId, {
      nodes,
      edges,
      ionGroups,
      feedback,
      showHint,
      result,
    });
  }, [currentMolId, nodes, edges, ionGroups, feedback, showHint, isAnswerShown]);

  const switchMol = (idx) => {
    const clamped = Math.max(0, Math.min(Number(idx) || 0, Math.max(0, filteredItems.length - 1)));
    setMolIdx(clamped);
    setSaltMode('ion');
    saltDraftsRef.current = { ion: null, ctct_dative: null };
    setTugPreviewFormula(null);
    setTugComparePairId(null);
    zoomPan.fitView();
  };

  const handleRedoCurrentMol = () => {
    if (mol?.id) baiLam.clearState(mol.id);
    setNodes([]);
    setEdges([]);
    setIonGroups([]);
    setHistory([]);
    setSelected(null);
    setPendingFrom(null);
    setPlacePos(null);
    setFeedback(null);
    setIsAnswerShown(false);
    setShowHint(false);
    zoomPan.fitView();
  };

  if (!items || items.length === 0) return <EmptyFilterState onReset={onResetFilter} />;

  const supportsIonicModeSwitch = Boolean(
    (mol?.isSalt && !mol?.disallowCovalentMetalBridge) || mol?.isIonic,
  );
  const allowMetalBridge = Boolean(supportsIonicModeSwitch && saltMode !== 'ion');

  const renderSampleForCurrentMol = (overrideSaltMode, { pushToHistory = true, playSnap = true } = {}) => {
    if (!mol || typeof mol.sample !== 'function') return;
    if (pushToHistory) pushHistory(nodes, edges);
    const mode = overrideSaltMode || saltMode;
    const s = supportsIonicModeSwitch ? mol.sample(mode) : mol.sample();
    const rect = canvasRef.current?.getBoundingClientRect() || { width: canvasBase.w, height: canvasBase.h };
    zoomPan.fitView();
    const isIonicSample = Boolean((mol.isIonic || mol.isSalt) && mode === 'ion');
    const rawFitted = fitSampleToCanvas(s.nodes, rect);
    const polyNetCharge = !mol.isSalt && !mol.isIonic && rawFitted.length >= 2 ? extractNetIonCharge(mol) : '';
    const fittedNodes = polyNetCharge
      ? rawFitted.map((n) => {
          const next = { ...n, charge: '', ionBracket: false };
          delete next.chargeAuto;
          return next;
        })
      : rawFitted.map((n) => (isIonicSample && n.charge ? { ...n, chargeAuto: true } : n));
    setNodes(fittedNodes);
    setEdges(s.edges);
    if (polyNetCharge) {
      const sampleGrpId = `ig_sample_${mol.id}`;
      setIonGroups([{ id: sampleGrpId, atomIds: fittedNodes.map((n) => n.id), charge: polyNetCharge }]);
      setSelectedIonGroupId(sampleGrpId);
    } else {
      setIonGroups([]);
      setSelectedIonGroupId(null);
    }
    setPlacePos(null);
    setPendingFrom(null);
    setSelected(null);
    setIsAnswerShown(true);
    const st = countBondStats(s.edges);
    setFeedback({
      ok: true,
      msg: mol.isSalt
        ? `Đang hiển thị ${mol.formula} chế độ "${mode === 'ion' ? 'Bản chất Ion (⚡)' : 'CTCT Octet quy ước'}" — ${st.ionic ? `${st.ionic} tia điện ion ⚡ · ` : ''}${st.sigma}σ, ${st.pi}π, ${st.dative} cho–nhận (→).`
        : mol.isIonic
        ? mode === 'ion'
          ? `Đang hiển thị ${mol.formula} chế độ "Bản chất Ion (⚡)" — ${st.ionic} tia điện tĩnh điện ⚡, không có gạch cộng hóa trị.`
          : `Đang hiển thị ${mol.formula} chế độ "CTCT Octet quy ước" — ${st.sigma}σ, ${st.pi}π (quy ước sư phạm để đối chiếu e / CTCT; bản chất thực vẫn là liên kết ion).`
        : `Đã hiện đáp án mẫu ${mol.formula} (${st.sigma}σ, ${st.pi}π${st.dative ? `, ${st.dative} mũi tên →` : ''}).`,
    });
    if (playSnap) playSound('snap', soundEnabled);
  };

  const loadSample = (overrideSaltMode) => {
    if (!teacherMode || !mol) return;
    renderSampleForCurrentMol(overrideSaltMode, { pushToHistory: true, playSnap: true });
  };

  const loadSandboxSample = () => {
    const res = buildOptimalLewisSolution(sandboxActiveFormula);
    if (!res.ok) {
      playSound('wrong', soundEnabled);
      setFeedback({ ok: false, msg: res.error || 'Chưa tạo được đáp án mẫu cho công thức này.' });
      return;
    }
    pushHistory(nodes, edges);
    const rect = canvasRef.current?.getBoundingClientRect() || { width: canvasBase.w, height: canvasBase.h };
    zoomPan.fitView();
    setSbAutoLoneE(false);
    const sbFittedRaw = fitSampleToCanvas(res.nodes, rect);
    const sbNetCharge = sbFittedRaw.length >= 2 ? extractNetIonCharge(effectiveMol) : '';
    const sbFitted = sbNetCharge
      ? sbFittedRaw.map((n) => {
          const next = { ...n, charge: '', ionBracket: false };
          delete next.chargeAuto;
          return next;
        })
      : sbFittedRaw;
    setNodes(sbFitted);
    setEdges(res.edges);
    if (sbNetCharge) {
      const sbGrpId = `ig_sb_${Date.now()}`;
      setIonGroups([{ id: sbGrpId, atomIds: sbFitted.map((n) => n.id), charge: sbNetCharge }]);
      setSelectedIonGroupId(sbGrpId);
    } else {
      setIonGroups([]);
      setSelectedIonGroupId(null);
    }
    setSandboxFcTable(res.formalCharges || []);
    setShowFC(true);
    setPlacePos(null);
    setPendingFrom(null);
    setSelected(null);
    setFeedback({ ok: true, msg: `Đáp án mẫu ${res.formula}: ${res.feedback}` });
    playSound('snap', soundEnabled);
  };

  const addAtom = (el, xO, yO) => {
    playSound('click', soundEnabled);
    pushHistory(nodes, edges);
    const vcx = zoomPan.panX + zoomPan.viewW / 2;
    const vcy = zoomPan.panY + zoomPan.viewH / 2;
    const angle = (nodes.length * 1.15) % (Math.PI * 2);
    const r = nodes.length === 0 ? 0 : 75 + (nodes.length % 2) * 28;
    const x = Math.round(xO ?? placePos?.x ?? vcx + Math.cos(angle) * r);
    const y = Math.round(yO ?? placePos?.y ?? vcy + Math.sin(angle) * r);
    const nn = { id: `n_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`, el, x, y, loneE: 0, charge: '' };
    setNodes((p) => [...p, nn]);
    setSelected({ kind: 'node', id: nn.id });
    setPlacePos(null);
    setFeedback(null);
    setIsAnswerShown(false);
  };

  const upsertEdge = (fromId, toId, rawType) => {
    const ex = edges.find((ed) => (ed.from === fromId && ed.to === toId) || (ed.to === fromId && ed.from === toId));
    const otherEdges = edges.filter((ed) => ed.id !== ex?.id);
    const fromNode = nodes.find((n) => n.id === fromId);
    const toNode = nodes.find((n) => n.id === toId);

    // Kết hợp tự động 1 nối đôi (=) + 1 mũi tên cho–nhận (→) thành 'double_dative' (chuẩn CO SGK Hóa 10 KNTT)
    let targetFromId = fromId;
    let targetToId = toId;
    let finalType = rawType;

    if (ex && ex.type === 'double' && rawType === 'dative') {
      finalType = 'double_dative';
      targetFromId = fromId;
      targetToId = toId;
    } else if (ex && ex.type === 'dative' && rawType === 'double') {
      finalType = 'double_dative';
      targetFromId = ex.from;
      targetToId = ex.to;
    }

    const effFromNode = nodes.find((n) => n.id === targetFromId);
    const effToNode = nodes.find((n) => n.id === targetToId);

    if (effectiveEnforceQuota) {
      const check = validateBondQuota(effFromNode, effToNode, finalType, otherEdges, allowMetalBridge, nodes, allowExpandedOctet);
      if (!check.ok) {
        playSound('wrong', soundEnabled);
        setFeedback({ ok: false, msg: check.reason });
        return false;
      }
    }

    pushHistory(nodes, edges);
    let nextEdges;
    if (ex) {
      nextEdges = edges.map((ed) =>
        ed.id === ex.id ? { ...ed, from: targetFromId, to: targetToId, type: finalType } : ed,
      );
      setEdges(nextEdges);
      setSelected({ kind: 'edge', id: ex.id });
    } else {
      const ne = {
        id: `e_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        from: targetFromId,
        to: targetToId,
        type: finalType,
      };
      nextEdges = [...edges, ne];
      setEdges(nextEdges);
      setSelected({ kind: 'edge', id: ne.id });
    }

    if (effectiveAutoLoneE) {
      setNodes((prev) => applyIonicAutoCharge(prev, nextEdges, { isSalt: isIonicSaltCtx }));
    } else if (effectiveEnforceQuota && finalType !== 'ionic') {
      setNodes((prev) =>
        prev.map((n) => {
          if (n.id !== targetFromId && n.id !== targetToId) return n;
          const q = getAtomQuota(n, nextEdges, prev);
          return n.loneE > q.freeValenceE ? { ...n, loneE: q.freeValenceE } : n;
        }),
      );
    }

    playSound('snap', soundEnabled);
    setFeedback(null);
    return true;
  };

  const adjustLoneE = (nodeId, delta) => {
    if (viewMode === 'ctct' && !isSandbox) {
      setFeedback({
        ok: false,
        msg: 'Tab "Công thức cấu tạo (CTCT)" không biểu diễn chấm electron tự do. Chuyển sang tab Công thức Lewis hoặc Công thức electron nếu muốn chấm e!',
      });
      return;
    }
    if (effectiveAutoLoneE && !hasIonContext) {
      setFeedback({
        ok: false,
        msg: 'Đang bật "Auto e tự do" (tự hiển thị & trừ e tự do theo liên kết). Tắt nút này nếu muốn tự chấm e thủ công!',
      });
      return;
    }
    const target = nodes.find((n) => n.id === nodeId);
    const effTarget = effectiveNodes.find((n) => n.id === nodeId) || target;
    if (!target || !effTarget) return;

    const inIon = isNodeInIonMode(target) || hasIonContext;
    const q = getAtomQuota(effTarget, edges, effectiveNodes);
    const covOrder = edges
      .filter((e) => e.type !== 'ionic' && (e.from === target.id || e.to === target.id))
      .reduce((s, e) => s + getBondOrder(e.type), 0);
    const canExpandTarget = allowExpandedOctet && EXPANDABLE_OCTET_ELS.has(target.el);
    const octetTarget = target.el === 'H' ? 2 : canExpandTarget ? 12 : 8;
    const octetMaxLone = Math.max(0, octetTarget - 2 * covOrder);
    const currentLone = effTarget.loneE || 0;
    const maxAllowed = inIon || canExpandTarget ? Math.max(q.freeValenceE, octetMaxLone) : q.freeValenceE;

    if (effectiveEnforceQuota && delta > 0) {
      if (currentLone + delta > maxAllowed) {
        playSound('wrong', soundEnabled);
        const hasIonicOnTarget = edges.some(
          (e) => e.type === 'ionic' && (e.from === target.id || e.to === target.id),
        );
        if (hasIonicOnTarget && !ATOM_LIMITS[target.el]?.ionicMetal) {
          const expCh = getExpectedIonicAnionCharge(target, edges, { isSalt: isIonicSaltCtx }).replace('-', '−');
          setFeedback({
            ok: false,
            msg: `${target.el} đã nối tia ion: hãy nhận đủ 8e (Octet) và gắn điện tích ${expCh}`,
          });
        } else {
          setFeedback({
            ok: false,
            msg: `Nguyên tử ${target.el} chỉ có thể chứa tối đa ${maxAllowed}e tự do!`,
          });
        }
        return;
      }
    }
    playSound('click', soundEnabled);
    pushHistory(nodes, edges, ionGroups);
    const nextLone = Math.max(0, Math.min(8, currentLone + delta));
    const nextAdded = effectiveAutoLoneE
      ? nextLone - q.freeValenceE
      : inIon
      ? Math.max(0, nextLone - q.freeValenceE)
      : 0;
    setNodes((p) =>
      p.map((n) =>
        n.id === nodeId
          ? { ...n, loneE: nextLone, ionAddedE: nextAdded }
          : n,
      ),
    );
    setFeedback(null);
  };

  const handleNodePointerDown = (e, node) => {
    if (e.button === 1 || zoomPan.spacePressed || tool === 'pan') {
      e.stopPropagation();
      panDragRef.current = {
        startX: e.clientX,
        startY: e.clientY,
        lastX: e.clientX,
        lastY: e.clientY,
        moved: true,
      };
      return;
    }
    e.stopPropagation();
    if (e.button === 2) return;
    setPlacePos(null);
    if (tool === 'ion_group_marquee') {
      startIonGroupMarquee(e.clientX, e.clientY);
      return;
    }
    if (e.shiftKey) {
      const seed = lewisCluster.selectedGroupIds.length > 0
        ? lewisCluster.selectedGroupIds
        : selected?.kind === 'node' ? [selected.id] : [];
      const nextIds = seed.includes(node.id) ? seed.filter((id) => id !== node.id) : [...seed, node.id];
      lewisCluster.setSelectedGroupIds(nextIds);
      setSelected(null);
      setPendingFrom(null);
      playSound('click', soundEnabled);
      return;
    }
    if (tool === 'ion_bracket') {
      toggleNodeIonBracket(node.id);
      setSelected({ kind: 'node', id: node.id });
      return;
    }
    if (tool === 'e1') return adjustLoneE(node.id, 1);
    if (tool === 'e2') return adjustLoneE(node.id, 2);

    if (tool === 'marquee') {
      if (lewisCluster.selectedIdSet.has(node.id)) {
        lewisCluster.startMoveGroup(e.clientX, e.clientY);
      } else {
        lewisCluster.selectWholeMoleculeOf(node.id);
      }
      return;
    }

    if (tool === 'select' && lewisCluster.selectedIdSet.has(node.id)) {
      lewisCluster.startMoveGroup(e.clientX, e.clientY);
      return;
    }

    if (['single', 'double', 'triple', 'dative', 'ionic'].includes(tool)) {
      if (!pendingFrom) {
        if (effectiveEnforceQuota) {
          if (tool === 'ionic') {
            // Cho phép chọn bất kỳ ion kim loại hoặc phi kim để bắt đầu nối tia điện ⚡
          } else if (
            ATOM_LIMITS[node.el]?.ionicMetal &&
            !(
              allowMetalBridge &&
              (tool === 'single' || (tool === 'double' && (ATOM_LIMITS[node.el]?.normal || 0) >= 2))
            )
          ) {
            playSound('wrong', soundEnabled);
            setSelected({ kind: 'node', id: node.id });
            setFeedback({
              ok: false,
              msg: `Nhắc nhẹ: Kim loại ${node.el} tạo LIÊN KẾT ION — hãy chọn công cụ Liên kết Ion (⚡) và gắn điện tích (${ATOM_LIMITS[node.el]?.ionCharge || '+'})!`,
            });
            return;
          } else {
            const q = getAtomQuota(node, edges, nodes);
            // Cho phép bấm O đang có nối đôi C=O để bồi thêm mũi tên O→C (tạo double_dative cho CO)
            const hasExistingDoubleOnNode = edges.some(
              (ed) => ed.type === 'double' && (ed.from === node.id || ed.to === node.id),
            );
            if (tool === 'dative' && q.remainingDativeOut < 1) {
              playSound('wrong', soundEnabled);
              setSelected({ kind: 'node', id: node.id });
              setFeedback({
                ok: false,
                msg: `Nguyên tử ${node.el} đã hết cặp e tự do để làm nguyên tử CHO (tối đa ${q.maxDativeOut} mũi tên →)!`,
              });
              return;
            }
            const allowCOStart = tool === 'triple' && node.el === 'O' && q.remainingNormal >= 2;
            const allowCombineDouble =
              tool === 'double' &&
              edges.some((ed) => ed.type === 'dative' && (ed.from === node.id || ed.to === node.id));
            if (
              tool !== 'dative' &&
              !allowCOStart &&
              !allowCombineDouble &&
              !hasExistingDoubleOnNode &&
              q.remainingNormal < getBondOrder(tool)
            ) {
              playSound('wrong', soundEnabled);
              setSelected({ kind: 'node', id: node.id });
              const hint =
                q.remainingDativeOut > 0
                  ? ` Còn ${q.remainingDativeOut} cặp e tự do — hãy chọn công cụ Cho–nhận (→)!`
                  : ' Đã khóa liên kết thêm.';
              setFeedback({
                ok: false,
                msg: `Nguyên tử ${node.el} chỉ còn ${q.remainingNormal}/${q.maxNormal} hạn mức liên kết góp chung.${hint}`,
              });
              return;
            }
          }
        }
        setPendingFrom(node.id);
        setSelected({ kind: 'node', id: node.id });
        playSound('click', soundEnabled);
      } else if (pendingFrom === node.id) {
        setPendingFrom(null);
      } else {
        upsertEdge(pendingFrom, node.id, tool);
        setPendingFrom(null);
      }
      return;
    }

    lewisCluster.clearGroupSelection();
    setSelected({ kind: 'node', id: node.id });
    const worldPt = zoomPan.toWorldPoint(e.clientX, e.clientY);
    setDraggingNode({
      id: node.id,
      offsetX: worldPt.x - node.x,
      offsetY: worldPt.y - node.y,
    });
  };

  const bondStats = countBondStats(edges);
  const placedElectrons =
    edges.reduce((s, e) => s + getBondOrder(e.type) * 2, 0) +
    effectiveNodes.reduce((s, n) => s + n.loneE, 0);

  // Tự động kiểm tra realtime toàn bộ các khung ngoặc vuông [ ] (cụm ionGroups & ion đơn bọc [ ] Bọc 1 NT)
  const ionGroupValidations = useMemo(() => {
    const results = [];
    const groupedAtomIds = new Set();
    ionGroups.forEach((grp) => {
      grp.atomIds.forEach((id) => groupedAtomIds.add(id));
      results.push({
        id: grp.id,
        kind: 'group',
        ...evaluateIonBracketGroup({
          atomIds: grp.atomIds,
          charge: grp.charge,
          nodes: effectiveNodes,
          edges,
          allowExpandedOctet,
        }),
      });
    });
    effectiveNodes.forEach((n) => {
      if (n.ionBracket && !groupedAtomIds.has(n.id)) {
        results.push({
          id: `single_${n.id}`,
          kind: 'single',
          ...evaluateIonBracketGroup({
            atomIds: [n.id],
            charge: n.charge,
            nodes: effectiveNodes,
            edges,
            allowExpandedOctet,
          }),
        });
      }
    });
    return results;
  }, [ionGroups, effectiveNodes, edges, allowExpandedOctet]);

  const ionValidationById = useMemo(
    () => new Map(ionGroupValidations.map((v) => [v.id, v])),
    [ionGroupValidations],
  );

  // Nếu toàn bộ nguyên tử trên bảng vẽ nằm gọn trong 1 hoặc nhiều khung ion khác đề gốc (vd H₂SO₃ → [SO₃]²⁻, hoặc cặp [Na]⁺ [OH]⁻)
  const standaloneCustomIonCheck = useMemo(() => {
    if (isSandbox || ionGroupValidations.length === 0 || effectiveNodes.length === 0) return null;
    const coveredIds = new Set();
    ionGroups.forEach((g) => g.atomIds.forEach((id) => coveredIds.add(id)));
    effectiveNodes.forEach((n) => {
      if (n.ionBracket) coveredIds.add(n.id);
    });
    if (coveredIds.size !== effectiveNodes.length) return null;

    const counts = {};
    effectiveNodes.forEach((n) => {
      counts[n.el] = (counts[n.el] || 0) + 1;
    });
    const reqKeys = Object.keys(mol?.atoms || {});
    const matchesLessonMol =
      reqKeys.length === Object.keys(counts).length &&
      reqKeys.every((k) => counts[k] === mol.atoms[k]);
    if (matchesLessonMol) return null;

    if (ionGroupValidations.length === 1) {
      return { ...ionGroupValidations[0], isMulti: false, items: ionGroupValidations };
    }
    const eRequired = ionGroupValidations.reduce((s, v) => s + v.eRequired, 0);
    const eDrawn = ionGroupValidations.reduce((s, v) => s + v.eDrawn, 0);
    const allOk = ionGroupValidations.every((v) => v.ok);
    return {
      isMulti: true,
      ok: allOk,
      eRequired,
      eDrawn,
      items: ionGroupValidations,
      formulaLabel: ionGroupValidations.map((v) => v.formulaLabel).join(' '),
      warnings: ionGroupValidations
        .filter((v) => !v.ok)
        .map((v) => `${v.formulaLabel}: ${v.warnings.join(' ')}`),
    };
  }, [isSandbox, ionGroups, ionGroupValidations, effectiveNodes, mol]);

  const calcFormalCharge = (node) =>
    getLewisElMeta(node.el).valence -
    node.loneE -
    edges
      .filter((e) => e.type !== 'ionic')
      .reduce((s, e) => (e.from === node.id || e.to === node.id ? s + getBondOrder(e.type) : s), 0);

  const handleCheck = () => {
    if (isSandbox) {
      if (!sandboxAnalysis?.valid) {
        playSound('wrong', soundEnabled);
        setFeedback({ ok: false, msg: sandboxAnalysis?.error || 'Công thức chưa hợp lệ.' });
        return;
      }
      const res = validateLewisStructure(sandboxActiveFormula, { nodes: effectiveNodes, edges });
      setSandboxFcTable(res.formalCharges || []);
      const sandboxKey = `sb_lewis_${sandboxActiveFormula}`;
      if (res.ok) {
        playSound('correct', soundEnabled);
        const canAward = shouldAwardSandboxScore(scoredIds, sandboxActiveFormula);
        if (canAward) {
          setScoredIds((prev) => new Set(prev).add(sandboxKey));
          setLocalScore((s) => s + 20);
          onScore(20, true, { id: sandboxKey, topic: 'Bài tập Tự do — Lewis', title: effectiveMol.formula });
        }
        setFeedback({
          ok: true,
          msg: canAward
            ? `${res.feedback}${formatPointsSuffix(20)}`
            : `${res.feedback} (Đã ghi nhận điểm bài này)`,
        });
      } else {
        playSound('wrong', soundEnabled);
        onScore(0, false, { id: sandboxKey, topic: 'Bài tập Tự do — Lewis', title: effectiveMol.formula, misconception: res.feedback });
        setFeedback({ ok: false, msg: res.feedback });
      }
      return;
    }

    const counts = {};
    effectiveNodes.forEach((n) => {
      counts[n.el] = (counts[n.el] || 0) + 1;
    });

    // Nếu giáo viên/học sinh chủ động dựng cụm ion độc lập (1 khung [SO₃]²⁻ hoặc đa khung [Na]⁺ [OH]⁻)
    if (standaloneCustomIonCheck) {
      if (standaloneCustomIonCheck.isMulti) {
        if (standaloneCustomIonCheck.ok) {
          playSound('correct', soundEnabled);
          const summary = standaloneCustomIonCheck.items
            .map((v) => `${v.formulaLabel} (${v.eDrawn}/${v.eRequired} e⁻, ΣFC = ${formatUnicodeSigned(v.fcSum)}) ✓`)
            .join(' · ');
          return setFeedback({
            ok: true,
            msg: `Hợp lệ cho ${standaloneCustomIonCheck.items.length} khung ion: ${summary}.`,
          });
        }
        playSound('wrong', soundEnabled);
        return setFeedback({
          ok: false,
          msg: standaloneCustomIonCheck.warnings.join(' | '),
        });
      }
      if (standaloneCustomIonCheck.ok) {
        playSound('correct', soundEnabled);
        return setFeedback({
          ok: true,
          msg: `Hợp lệ cho ion ${standaloneCustomIonCheck.formulaLabel}: đủ ${standaloneCustomIonCheck.eDrawn}/${standaloneCustomIonCheck.eRequired} e⁻, đạt quy tắc Octet và tổng điện tích hình thức ΣFC = ${formatUnicodeSigned(standaloneCustomIonCheck.fcSum)}.`,
        });
      }
      playSound('wrong', soundEnabled);
      return setFeedback({
        ok: false,
        msg: `${standaloneCustomIonCheck.formulaLabel}: ${standaloneCustomIonCheck.warnings.join(' ')}`,
      });
    }

    const reqKeys = Object.keys(mol.atoms);
    if (reqKeys.length !== Object.keys(counts).length || !reqKeys.every((k) => counts[k] === mol.atoms[k])) {
      playSound('wrong', soundEnabled);
      return setFeedback({
        ok: false,
        msg: `Số nguyên tử chưa khớp! ${mol.formula} cần: ${reqKeys.map((k) => `${mol.atoms[k]} ${k}`).join(', ')}.`,
      });
    }

    // Nhắc nhẹ nếu học sinh nối kim loại với phi kim / gốc acid bằng gạch đơn CHT khi đang ở chế độ Ion
    const accidentalCovalentMetal = edges.find((e) => {
      if (e.type === 'ionic') return false;
      const a = nodes.find((n) => n.id === e.from);
      const b = nodes.find((n) => n.id === e.to);
      return ATOM_LIMITS[a?.el]?.ionicMetal || ATOM_LIMITS[b?.el]?.ionicMetal;
    });
    if (accidentalCovalentMetal && (mol.isIonic || mol.isSalt) && saltMode === 'ion') {
      playSound('wrong', soundEnabled);
      onScore(0, false, { id: mol.id, topic: `${mol.formula} (${mol.name})`, title: mol.title });
      return setFeedback({
        ok: false,
        msg: `Nhắc nhẹ: Giữa cation kim loại và gốc acid / anion trong ${mol.formula} là LIÊN KẾT ION — hãy thay gạch nối cộng hóa trị bằng công cụ Tia điện Ion (⚡) và gắn đủ điện tích ion!`,
      });
    }

    if (mol.isIonic && saltMode === 'ctct_dative' && edges.some((e) => e.type === 'ionic')) {
      playSound('wrong', soundEnabled);
      onScore(0, false, { id: mol.id, topic: `${mol.formula} (${mol.name})`, title: mol.title });
      return setFeedback({
        ok: false,
        msg: `Đang ở chế độ "CTCT Octet quy ước": hãy nối ${mol.formula} bằng gạch liên kết đơn/đôi theo quy ước octet (không gắn điện tích/tia ⚡), hoặc chuyển về "Bản chất Ion (⚡)" để biểu diễn đúng liên kết ion!`,
      });
    }

    // Ở tab CTCT, không yêu cầu chấm e tự do: hệ thống tự đối chiếu khung liên kết, chiều mũi tên → và liên kết ion ⚡
    const nodesForCheck =
      viewMode === 'ctct'
        ? (effectiveAutoLoneE
            ? applyIonicAutoCharge(nodes, edges, { isSalt: isIonicSaltCtx })
            : nodes
          ).map((n, _, arr) => ({ ...n, loneE: getAtomQuota(n, edges, arr).freeValenceE }))
        : effectiveNodes;

    const label = mol.validate(nodesForCheck, edges, viewMode, saltMode);
    if (label) {
      playSound('correct', soundEnabled);
      const alreadyScored = scoredIds.has(mol.id);
      if (!alreadyScored) {
        setScoredIds((prev) => new Set(prev).add(mol.id));
        if (FEATURES.scoring) {
          setLocalScore((s) => s + 20);
        }
        onScore(20, true, { id: mol.id, topic: `${mol.formula} (${mol.name})`, title: mol.title });
      }
      setFeedback({
        ok: true,
        msg: alreadyScored
          ? `Chính xác! ${label}.${formatAlreadyScoredNote()}`
          : `Chính xác! ${label}.${formatPointsSuffix(20)}`,
      });
    } else {
      playSound('wrong', soundEnabled);
      onScore(0, false, { id: mol.id, topic: `${mol.formula} (${mol.name})`, title: mol.title });
      const failMsg =
        detectLewisMisconception(mol, nodesForCheck, edges, viewMode, placedElectrons, saltMode) ||
        `Cấu trúc ${mol.formula} chưa chính xác — hãy kiểm tra lại quy tắc Octet và tổng electron hóa trị.`;
      setFeedback({ ok: false, msg: failMsg });
    }
  };

  const renderLoneElectrons = (node, precomputedDots = null) => {
    if (viewMode === 'ctct' && !isSandbox) return null;
    if (!node.loneE || node.loneE <= 0) return null;
    const color = getLewisElMeta(node.el).hex || '#1B263B';
    const dots = precomputedDots || computeNodeOverlayLayout(node, effectiveNodes, edges).loneDots;
    const extraCount = isNodeNegativeIon(node) ? Math.max(0, Number(node.ionAddedE) || 0) : 0;
    return (
      <g className="pointer-events-none">
        {dots.map((d, dotIdx) => {
          const isIonAddedDot = extraCount > 0 && dotIdx >= dots.length - extraCount;
          return (
            <circle
              key={d.key}
              data-testid="lewis-lone-dot"
              data-ion-added={isIonAddedDot ? 'true' : undefined}
              cx={d.cx}
              cy={d.cy}
              r={d.r}
              fill={isIonAddedDot ? '#2563EB' : color}
              stroke="#fff"
              strokeWidth={d.isPair ? 0.95 : 1.05}
            />
          );
        })}
      </g>
    );
  };

  // Vẽ tia điện tĩnh điện đôi đan xen nhau cho Liên kết Ion (⚡) — TUYỆT ĐỐI KHÔNG DÙNG NÉT ĐỨT
  const renderIonicSpark = (edge, n1, n2, ux, uy, px, py, len, isSel) => {
    const sparkPad = len > 68 ? Math.min(29, Math.max(24, len * 0.23)) : 23;
    const sx1 = n1.x + ux * sparkPad;
    const sy1 = n1.y + uy * sparkPad;
    const sx2 = n2.x - ux * sparkPad;
    const sy2 = n2.y - uy * sparkPad;
    const span = Math.hypot(sx2 - sx1, sy2 - sy1);
    const steps = Math.max(5, Math.min(9, Math.round(span / 16)));
    const pts1 = [];
    const pts2 = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const bx = sx1 + (sx2 - sx1) * t;
      const by = sy1 + (sy2 - sy1) * t;
      const amp1 = i === 0 || i === steps ? 0 : i % 2 === 1 ? 5.0 : -5.0;
      const amp2 = i === 0 || i === steps ? 0 : i % 2 === 1 ? -4.0 : 4.0;
      pts1.push(`${(bx + px * amp1).toFixed(1)},${(by + py * amp1).toFixed(1)}`);
      pts2.push(`${(bx + px * amp2).toFixed(1)},${(by + py * amp2).toFixed(1)}`);
    }

    const c1Num = parseCharge(n1.charge);
    const c2Num = parseCharge(n2.charge);
    const isDivalentPair = Math.abs(c1Num) >= 2 && Math.abs(c2Num) >= 2;
    const n1Positive = c1Num > 0 || ATOM_LIMITS[n1.el]?.ionicMetal;
    const sign1 = isDivalentPair ? (n1Positive ? '2+' : '2−') : n1Positive ? '+' : '−';
    const sign2 = isDivalentPair ? (n1Positive ? '2−' : '2+') : n1Positive ? '−' : '+';

    // Đặt nhãn cực + / − lùi vào thân tia điện (ngoài vòng chấm e tự do r ≈ 26.5) và chọn phía vuông góc xa các badge vệ tinh nhất
    const labelAxial = len >= 96 ? Math.min(54, Math.max(40, len * 0.37)) : Math.max(33, len * 0.37);
    const labelPerp = 12;
    const side1 = chooseIonicSparkLabelSide(ux, uy, labelAxial, labelPerp);
    const side2 = chooseIonicSparkLabelSide(-ux, -uy, labelAxial, labelPerp);
    const lx1 = n1.x + ux * labelAxial + px * labelPerp * side1;
    const ly1 = n1.y + uy * labelAxial + py * labelPerp * side1;
    const lx2 = n2.x - ux * labelAxial - px * labelPerp * side2;
    const ly2 = n2.y - uy * labelAxial - py * labelPerp * side2;

    return (
      <g
        key={edge.id}
        data-testid="ionic-spark-edge"
        data-bond-type="ionic"
        onPointerDown={(e) => {
          e.stopPropagation();
          setPlacePos(null);
          setSelected({ kind: 'edge', id: edge.id });
        }}
        className="cursor-pointer"
      >
        <line x1={sx1} y1={sy1} x2={sx2} y2={sy2} stroke={isSel ? '#FED7AA' : 'transparent'} strokeWidth={18} strokeLinecap="round" />
        <polyline
          points={pts1.join(' ')}
          fill="none"
          stroke={isSel ? '#E84A27' : '#7C3AED'}
          strokeWidth={2.4}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <polyline
          points={pts2.join(' ')}
          fill="none"
          stroke={isSel ? '#F59E0B' : '#06B6D4'}
          strokeWidth={1.9}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <text
          x={lx1}
          y={ly1 + 3.8}
          textAnchor="middle"
          fontSize="11"
          fontWeight="900"
          fill={sign1 === '+' || sign1 === '2+' ? '#7C3AED' : '#0891B2'}
          className="pointer-events-none"
        >
          {sign1}
        </text>
        <text
          x={lx2}
          y={ly2 + 3.8}
          textAnchor="middle"
          fontSize="11"
          fontWeight="900"
          fill={sign2 === '+' || sign2 === '2+' ? '#7C3AED' : '#0891B2'}
          className="pointer-events-none"
        >
          {sign2}
        </text>
      </g>
    );
  };

  const renderEdge = (edge) => {
    const n1 = effectiveNodes.find((n) => n.id === edge.from);
    const n2 = effectiveNodes.find((n) => n.id === edge.to);
    if (!n1 || !n2) return null;
    const dx = n2.x - n1.x;
    const dy = n2.y - n1.y;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len;
    const uy = dy / len;
    const px = -uy;
    const py = ux;
    const pad = 23;
    const x1 = n1.x + ux * pad;
    const y1 = n1.y + uy * pad;
    const x2 = n2.x - ux * pad;
    const y2 = n2.y - uy * pad;
    const isSel = selected?.kind === 'edge' && selected.id === edge.id;
    const stroke = isSel ? '#E84A27' : '#1B263B';

    // Liên kết Ion (tia điện ⚡) hiển thị xuyên suốt cả 3 chế độ và tuyệt đối không dùng nét đứt
    if (edge.type === 'ionic') {
      return renderIonicSpark(edge, n1, n2, ux, uy, px, py, len, isSel);
    }

    if (viewMode === 'electron') {
      const order = getBondOrder(edge.type);
      const midX = (n1.x + n2.x) / 2;
      const midY = (n1.y + n2.y) / 2;
      const c1 = ELEMENT_META[n1.el]?.hex || '#1B263B';
      const c2 = ELEMENT_META[n2.el]?.hex || '#1B263B';
      const offsets = order === 1 ? [0] : order === 2 ? [-5.5, 5.5] : [-9, 0, 9];
      return (
        <g
          key={edge.id}
          onPointerDown={(e) => {
            e.stopPropagation();
            setPlacePos(null);
            setSelected({ kind: 'edge', id: edge.id });
          }}
          className="cursor-pointer"
        >
          <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={isSel ? '#FED7AA' : 'transparent'} strokeWidth={16} />
          {offsets.map((off, i) => {
            const isDativePair = edge.type === 'dative' || (edge.type === 'double_dative' && i === 2);
            const dot2Color = isDativePair ? c1 : c2;
            return (
              <g key={i} data-testid="lewis-shared-pair">
                <circle cx={midX - ux * 5.2 + px * off} cy={midY - uy * 5.2 + py * off} r={3.8} fill={c1} stroke="#fff" strokeWidth={0.9} />
                <circle cx={midX + ux * 5.2 + px * off} cy={midY + uy * 5.2 + py * off} r={3.8} fill={dot2Color} stroke="#fff" strokeWidth={0.9} />
              </g>
            );
          })}
        </g>
      );
    }

    return (
      <g
        key={edge.id}
        data-bond-type={edge.type}
        onPointerDown={(e) => {
          e.stopPropagation();
          setPlacePos(null);
          setSelected({ kind: 'edge', id: edge.id });
        }}
        onDoubleClick={(e) => {
          e.stopPropagation();
          const ord = ['single', 'double', 'triple', 'dative'];
          const otherEdges = edges.filter((ed) => ed.id !== edge.id);
          const curIdx = Math.max(0, ord.indexOf(edge.type));
          let chosenType = ord[(curIdx + 1) % ord.length];
          if (effectiveEnforceQuota) {
            let found = null;
            for (let step = 1; step <= ord.length; step++) {
              const cand = ord[(curIdx + step) % ord.length];
              if (validateBondQuota(n1, n2, cand, otherEdges, allowMetalBridge, effectiveNodes).ok) {
                found = cand;
                break;
              }
            }
            if (!found) {
              playSound('wrong', soundEnabled);
              setFeedback({ ok: false, msg: `Không thể đổi bậc liên kết giữa ${n1.el} và ${n2.el} vì đã chạm hạn mức!` });
              return;
            }
            chosenType = found;
          }
          pushHistory(nodes, edges);
          setEdges((p) => p.map((ed) => (ed.id === edge.id ? { ...ed, type: chosenType } : ed)));
          playSound('click', soundEnabled);
        }}
        className="cursor-pointer"
      >
        <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={isSel ? '#FED7AA' : 'transparent'} strokeWidth={18} />
        {edge.type === 'single' && (
          <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={stroke} strokeWidth={3.4} strokeLinecap="round" />
        )}
        {edge.type === 'double' && (
          <>
            <line x1={x1 + px * 4.5} y1={y1 + py * 4.5} x2={x2 + px * 4.5} y2={y2 + py * 4.5} stroke={stroke} strokeWidth={3} strokeLinecap="round" />
            <line x1={x1 - px * 4.5} y1={y1 - py * 4.5} x2={x2 - px * 4.5} y2={y2 - py * 4.5} stroke={stroke} strokeWidth={3} strokeLinecap="round" />
          </>
        )}
        {edge.type === 'triple' && (
          <>
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={stroke} strokeWidth={2.5} strokeLinecap="round" />
            <line x1={x1 + px * 6.5} y1={y1 + py * 6.5} x2={x2 + px * 6.5} y2={y2 + py * 6.5} stroke={stroke} strokeWidth={2.5} strokeLinecap="round" />
            <line x1={x1 - px * 6.5} y1={y1 - py * 6.5} x2={x2 - px * 6.5} y2={y2 - py * 6.5} stroke={stroke} strokeWidth={2.5} strokeLinecap="round" />
          </>
        )}
        {edge.type === 'dative' && (
          <line
            x1={x1}
            y1={y1}
            x2={x2 - ux * 4}
            y2={y2 - uy * 4}
            stroke={isSel ? '#E84A27' : '#2563EB'}
            strokeWidth={3.4}
            strokeLinecap="round"
            markerEnd={isSel ? 'url(#arr-sel)' : 'url(#arr-dative)'}
          />
        )}
        {edge.type === 'double_dative' && (
          <>
            <line x1={x1 - px * 6.2} y1={y1 - py * 6.2} x2={x2 - px * 6.2} y2={y2 - py * 6.2} stroke={stroke} strokeWidth={2.6} strokeLinecap="round" />
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={stroke} strokeWidth={2.6} strokeLinecap="round" />
            <line
              x1={x1 + px * 6.5}
              y1={y1 + py * 6.5}
              x2={x2 - ux * 4 + px * 6.5}
              y2={y2 - uy * 4 + py * 6.5}
              stroke={isSel ? '#E84A27' : '#2563EB'}
              strokeWidth={2.8}
              strokeLinecap="round"
              markerEnd={isSel ? 'url(#arr-sel)' : 'url(#arr-dative)'}
            />
          </>
        )}
      </g>
    );
  };

  const activeNodeId = selected?.kind === 'node' ? selected.id : pendingFrom;
  const selectedNode = activeNodeId ? effectiveNodes.find((n) => n.id === activeNodeId) : null;
  const selectedQuota = selectedNode ? getAtomQuota(selectedNode, edges, effectiveNodes) : null;
  const selectedEdge = selected?.kind === 'edge' ? edges.find((e) => e.id === selected.id) : null;

  const studentTheory = renderStudentTheoryDrawer({
    state: studentTheoryState,
    soundEnabled,
    tabs: [
      {
        id: 'theory',
        label: 'Lý thuyết Liên kết',
        render: ({ close }) => (
          <LewisBondTheoryPanel
            soundEnabled={soundEnabled}
            onOpenOnBoard={(ex) => {
              close();
              openExampleFromTheory(ex);
            }}
          />
        ),
      },
    ],
  });

  useEffect(() => {
    if (!isStudentView) return undefined;
    teacherSession?.onReportQuestion3DModel?.(matched3DModel || null);
    return () => teacherSession?.onReportQuestion3DModel?.(null);
  }, [isStudentView, matched3DModel, teacherSession?.onReportQuestion3DModel]);

  const studentLewisLine = filteredItems.length > 0 && mol
    ? `Câu ${safeMolIdx + 1}/${filteredItems.length} · ${formatShortChapterLabel(getChapterLabel(mol.grade, mol.chapterId)) || 'Chương 3'}`
    : 'Công thức Lewis';

  return (
    <div className="space-y-2">
      {/* Thanh chuyển 4 tab chính nền tối (ẩn ở màn hình học sinh tối giản) */}
      {!isStudentView && (
      <div
        data-testid="lewis-subtab-bar"
        className="w-full bg-[#1B263B] rounded-2xl p-2 flex flex-wrap items-center gap-1.5 shadow-xs"
      >
        <button
          type="button"
          data-testid="lewis-tab-theory"
          onClick={() => { setSectionTab('theory'); playSound('click', soundEnabled); }}
          className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap transition ${
            sectionTab === 'theory' ? 'bg-amber-400 text-[#1B263B]' : 'bg-white/15 text-slate-200 hover:bg-white/25'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5 shrink-0" /> 1. Lý thuyết Liên kết (Ion · CHT · Cho–Nhận)
        </button>
        <button
          type="button"
          data-testid="lewis-tab-draw"
          onClick={() => { setSectionTab('draw'); playSound('click', soundEnabled); }}
          className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer whitespace-nowrap transition ${
            sectionTab === 'draw' || sectionTab === 'sandbox' ? 'bg-[#C93C1B] text-white' : 'bg-white/15 text-slate-200 hover:bg-white/25'
          }`}
        >
          2. Vẽ e · Lewis · CTCT ({items.length})
        </button>
        <button
          type="button"
          data-testid="lewis-tab-compare"
          onClick={() => { setSectionTab('compare'); playSound('click', soundEnabled); }}
          className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap transition ${
            sectionTab === 'compare' ? 'bg-amber-400 text-[#1B263B]' : 'bg-white/15 text-slate-200 hover:bg-white/25'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 shrink-0" /> 3. Minh họa &amp; t°s, t°nc
        </button>
        <button
          type="button"
          data-testid="lewis-tab-hbond"
          onClick={() => { setSectionTab('hbond'); playSound('click', soundEnabled); }}
          className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap transition ${
            sectionTab === 'hbond' ? 'bg-sky-300 text-[#1B263B]' : 'bg-white/15 text-slate-200 hover:bg-white/25'
          }`}
        >
          <span className="font-mono font-bold">···</span> 4. Liên kết Hydrogen
        </button>
      </div>
      )}

      {(!isTheoryMode || isStudentView) && (
      <GameHUD
        studentLine={studentLewisLine}
        studentTheoryButton={studentTheory?.button}
        label={
          sectionTab === 'hbond'
            ? 'Lớp 10 • Ch. 3: Liên kết hóa học (Bài 11)'
            : isSandbox
            ? 'Bài tập Tự do • Phân tích & Chấm Lewis + Điện tích hình thức (FC)'
            : mol
            ? `Lớp 10 • ${getChapterLabel(mol.grade, mol.chapterId)}`
            : 'Lớp 10 • Liên kết hóa học'
        }
        title={
          sectionTab === 'hbond'
            ? 'Liên kết Hydrogen'
            : sectionTab === 'compare'
            ? 'Bài tập t°s, t°nc'
            : effectiveMol?.formula || 'Công thức Lewis'
        }
        subtitle={
          sectionTab === 'hbond'
            ? '(Mô phỏng ··· · Độ phân cực δ⁺/δ⁻ & Đối chứng)'
            : sectionTab === 'compare'
            ? '(Sắp xếp & Bản chất · Đang bấm giờ)'
            : effectiveMol
            ? `(${isSandbox ? effectiveMol.name : formatLewisBilingualLabel(effectiveMol)})`
            : '(Chưa có chất khớp bộ lọc)'
        }
        selector={
          sectionTab !== 'theory' && sectionTab !== 'compare' && sectionTab !== 'hbond' ? (
            <Tabs
              aria-label="Chọn chế độ luyện tập"
              tone="onDark"
              size="sm"
              value={isSandbox ? 'sandbox' : 'kntt'}
              onChange={(m) => {
                setShowHint(false);
                setTool('select');
                setHistory([]);
                setIonGroups([]);
                saltDraftsRef.current = { ion: null, ctct_dative: null };
                setSelected(null);
                setPendingFrom(null);
                setPlacePos(null);
                setFeedback(null);
                setIsAnswerShown(false);
                setSandboxFcTable(null);
                lewisCluster.clearGroupSelection();
                if (m === 'sandbox') {
                  setSbEnforceQuota(false);
                  setSbAutoLoneE(false);
                  setSectionTab('sandbox');
                  buildSandboxScaffold(sandboxFormula);
                } else {
                  setSectionTab('draw');
                  setNodes([]);
                  setEdges([]);
                }
                playSound('click', soundEnabled);
              }}
              items={[
                { id: 'kntt', label: 'Theo bài học KNTT', testId: 'lewis-mode-kntt' },
                { id: 'sandbox', label: 'Bài tập Tự do (Sandbox)', testId: 'lewis-mode-sandbox' },
              ]}
            />
          ) : null
        }
        timer={timer}
        score={localScore}
        streak={globalStreak}
      />
      )}

      {isStudentView && studentTheory?.panel}

      {!isStudentView && sectionTab === 'theory' ? (
        <LewisBondTheoryPanel
          soundEnabled={soundEnabled}
          onOpenOnBoard={openExampleFromTheory}
        />
      ) : sectionTab === 'hbond' ? (
        <HydrogenBondPanel
          onScore={handleCompareScore}
          soundEnabled={soundEnabled}
          teacherMode={teacherMode}
          scoredIds={scoredIds}
          onMarkScored={handleMarkHBondScored}
          requestedPreset={hbondTargetPreset}
        />
      ) : sectionTab === 'compare' ? (
        <BondComparisonPanel
          subTab={compareSubTab}
          onSubTabChange={setCompareSubTab}
          onScore={handleCompareScore}
          solvedIds={compareSolvedIds}
          onMarkSolved={handleMarkCompareSolved}
          soundEnabled={soundEnabled}
          teacherMode={teacherMode}
          onOpenHBondTab={(targetPresetId) => {
            if (typeof targetPresetId === 'string' && targetPresetId) {
              setHbondTargetPreset({ presetId: targetPresetId, ts: Date.now() });
            }
            setSectionTab('hbond');
          }}
        />
      ) : (
        <>
          {isSandbox ? (
            <Card padding="sm" className="space-y-2" data-testid="lewis-sandbox-bar">
              <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2">
                <input
                  type="text"
                  data-testid="lewis-sandbox-formula-input"
                  value={sandboxFormula}
                  onChange={(e) => setSandboxFormula(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') buildSandboxScaffold(sandboxFormula); }}
                  placeholder="Nhập công thức: SO₄²⁻, NO₂⁻, PCl₅, SF₆, XeF₄, NaCl, MgO..."
                  className="flex-1 min-w-52 px-3.5 py-2 rounded-xl border border-slate-200 focus:border-[#C93C1B] outline-none font-bold text-sm text-[#1B263B] placeholder-slate-500"
                />
                <Button
                  variant="navy"
                  size="md"
                  data-testid="lewis-sandbox-build-btn"
                  onClick={() => buildSandboxScaffold(sandboxFormula)}
                >
                  Dựng khung phân tử
                </Button>
                {teacherMode && (
                  <Button
                    variant="secondary"
                    size="sm"
                    data-testid="lewis-sandbox-solve-btn"
                    onClick={loadSandboxSample}
                    leftIcon={<Eye className="w-3.5 h-3.5" />}
                  >
                    Đáp án mẫu
                  </Button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { raw: 'SO4^2-', label: 'SO₄²⁻' },
                  { raw: 'NO2-', label: 'NO₂⁻' },
                  { raw: 'PCl5', label: 'PCl₅' },
                  { raw: 'SF6', label: 'SF₆' },
                  { raw: 'XeF4', label: 'XeF₄' },
                  { raw: 'NaCl', label: 'NaCl' },
                  { raw: 'MgO', label: 'MgO' },
                  { raw: 'NH4+', label: 'NH₄⁺' },
                ].map((preset) => (
                  <button
                    key={preset.raw}
                    type="button"
                    data-testid={`lewis-sandbox-preset-${preset.raw}`}
                    onClick={() => buildSandboxScaffold(preset.raw)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer transition ${
                      sandboxActiveFormula === preset.raw
                        ? 'bg-[#1B263B] border-[#1B263B] text-white font-bold'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
                {sandboxAnalysis?.valid && (
                  <span className="ml-auto px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-900">
                    V = {sandboxAnalysis.totalValence}e hóa trị · Trung tâm: {sandboxAnalysis.centralElement}
                  </span>
                )}
              </div>

              {/* Hàng điều khiển cố định: trái là Kéo co (chỉ chất CHT) + Tùy chọn vẽ; phải là 3 nút loại công thức */}
              <div
                data-testid="lewis-fixed-controls-row"
                className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100"
              >
                <div className="flex flex-wrap items-center gap-1.5">
                  {!isIonicOrSaltCurrent && (
                    <Button
                      variant={showTugOverlay ? 'orange' : 'secondary'}
                      size="sm"
                      data-testid="lewis-tug-toggle-btn"
                      onClick={() => setShowTugOverlay((v) => !v)}
                    >
                      🧲 Lực kéo co nội phân tử: {showTugOverlay ? 'BẬT' : 'TẮT'}
                    </Button>
                  )}
                  <Button
                    variant={showDrawOptions ? 'navy' : 'secondary'}
                    size="sm"
                    data-testid="lewis-draw-options-btn"
                    onClick={() => setShowDrawOptions((v) => !v)}
                    leftIcon={<Sliders className="w-3.5 h-3.5" />}
                    rightIcon={<ChevronDown className={`w-3.5 h-3.5 transition-transform ${showDrawOptions ? 'rotate-180' : ''}`} />}
                  >
                    Tùy chọn vẽ
                  </Button>
                </div>

                <div className="ml-auto max-w-full">
                  <Tabs
                    data-testid="lewis-viewmode-tabs"
                    tone="light"
                    size="sm"
                    value={viewMode}
                    onChange={(vmId) => {
                      setViewMode(vmId);
                      setFeedback(null);
                      playSound('click', soundEnabled);
                    }}
                    items={VIEW_MODES}
                  />
                </div>
              </div>

              {sandboxErrorText && (
                <div className="text-xs font-semibold text-red-800 bg-red-50 border border-red-200 rounded-xl px-3 py-2 flex items-center gap-1.5">
                  <XCircle className="w-4 h-4 text-red-600 shrink-0" />
                  <span>{sandboxErrorText}</span>
                </div>
              )}

              <div
                data-testid="lewis-draw-options-panel"
                hidden={!showDrawOptions}
                className={showDrawOptions ? 'pt-2 border-t border-slate-100 flex flex-wrap items-center gap-2 text-xs' : 'hidden'}
              >
                <button
                  type="button"
                  data-testid="lewis-sandbox-autolone-btn"
                  onClick={() => {
                    setSbAutoLoneE((a) => !a);
                    playSound('click', soundEnabled);
                    setFeedback(null);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer transition ${
                    effectiveAutoLoneE
                      ? 'bg-[#1B263B] text-white border-[#1B263B] font-bold'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  Auto e tự do: {effectiveAutoLoneE ? 'BẬT' : 'TẮT'}
                </button>

                <button
                  type="button"
                  data-testid="lewis-sandbox-quota-btn"
                  onClick={() => {
                    setSbEnforceQuota((q) => !q);
                    playSound('click', soundEnabled);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer transition ${
                    effectiveEnforceQuota
                      ? 'bg-[#1B263B] text-white border-[#1B263B] font-bold'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  Khóa hạn mức: {effectiveEnforceQuota ? 'BẬT' : 'TẮT'}
                </button>

                <button
                  type="button"
                  onClick={() => setShowFC((s) => !s)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer transition ${
                    showFC
                      ? 'bg-[#1B263B] text-white border-[#1B263B] font-bold'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  Hiện FC: {showFC ? 'BẬT' : 'TẮT'}
                </button>

                {!effectiveEnforceQuota && (
                  <span className="text-xs font-semibold text-slate-600">
                    (Tắt khóa hạn mức giúp vẽ phân tử mở rộng Octet: PCl₅, SF₆, SO₄²⁻, XeF₄)
                  </span>
                )}
              </div>
            </Card>
          ) : (
            /* Card gọn cố định hàng (ẩn ở màn hình học sinh tối giản) */
            !isStudentView ? (
            <Card padding="none" className="px-3 py-2 space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5" data-testid="lewis-filter-tabs">
                  <span className="text-xs font-semibold text-slate-600 mr-1 flex items-center gap-1">
                    <Filter className="w-3.5 h-3.5" /> Nhóm liên kết:
                  </span>
                  {LEWIS_FILTER_TABS.map((ft) => {
                    const active = bondFilter === ft.id;
                    return (
                      <button
                        key={ft.id}
                        type="button"
                        onClick={() => {
                          setBondFilter(ft.id);
                          playSound('click', soundEnabled);
                        }}
                        className={`px-2.5 py-1 rounded-lg text-xs border transition cursor-pointer ${
                          active
                            ? 'bg-[#1B263B] text-white border-[#1B263B] font-bold shadow-xs'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100 font-semibold'
                        }`}
                      >
                        {ft.label} (<span className="tabular-nums">{filterCounts[ft.id] || 0}</span>)
                      </button>
                    );
                  })}
                </div>

                <Button
                  variant={showCurriculumFilter ? 'navy' : 'secondary'}
                  size="sm"
                  data-testid="lewis-curriculum-toggle-btn"
                  onClick={() => setShowCurriculumFilter((v) => !v)}
                  leftIcon={<Filter className="w-3.5 h-3.5" />}
                  rightIcon={<ChevronDown className={`w-3.5 h-3.5 transition-transform ${showCurriculumFilter ? 'rotate-180' : ''}`} />}
                >
                  Lọc bài học / Độ khó
                </Button>
              </div>

              <div hidden={!showCurriculumFilter} className={showCurriculumFilter ? 'pt-1' : 'hidden'}>
                <CurriculumFilterBar {...filterProps} />
              </div>

              {/* Hàng chọn chất duy nhất (1 cặp Trước / Chất kế tiếp không lặp ở thanh GV) */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-slate-100">
                {filteredItems.length > 0 ? (
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-semibold text-slate-600">Chọn chất:</span>
                    <select
                      data-testid="lewis-mol-select"
                      value={safeMolIdx}
                      onChange={(e) => switchMol(Number(e.target.value))}
                      className="bg-slate-50 text-[#1B263B] text-xs sm:text-sm font-bold rounded-xl px-3 py-1.5 border border-slate-200 outline-none cursor-pointer max-w-[340px]"
                    >
                      {filteredItems.map((m, i) => (
                        <option key={m.id} value={i}>
                          {i + 1}. {formatLewisBilingualLabel(m)}
                        </option>
                      ))}
                    </select>
                    <Button
                      variant="secondary"
                      size="sm"
                      data-testid="lewis-prev-mol-btn"
                      onClick={() => switchMol((safeMolIdx - 1 + filteredItems.length) % filteredItems.length)}
                    >
                      ◀ Trước
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      data-testid="lewis-next-mol-btn"
                      title={nextMol ? `Chuyển sang: ${formatLewisBilingualLabel(nextMol)}` : 'Chuyển chất kế tiếp'}
                      onClick={() => switchMol((safeMolIdx + 1) % filteredItems.length)}
                    >
                      Chất kế tiếp →
                    </Button>
                  </div>
                ) : (
                  <div className="text-xs font-semibold text-slate-600">Không có phân tử nào khớp cả 2 bộ lọc.</div>
                )}
              </div>

              {/* Hàng điều khiển cố định: không nhảy vị trí khi đổi chất ion ↔ cộng hóa trị */}
              <div
                data-testid="lewis-fixed-controls-row"
                className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-slate-100"
              >
                <div className="flex flex-wrap items-center gap-1.5">
                  {isIonicOrSaltCurrent ? (
                    supportsIonicModeSwitch && (
                      <Tabs
                        data-testid="lewis-saltmode-tabs"
                        tone="light"
                        value={saltMode}
                        onChange={(nextMode) => {
                          if (nextMode === saltMode) return;
                          const prevMode = saltMode;
                          setSaltMode(nextMode);
                          if (isAnswerShown && !isSandbox && mol) {
                            renderSampleForCurrentMol(nextMode, { pushToHistory: false, playSnap: true });
                            lewisCluster.clearGroupSelection();
                            return;
                          }
                          // Lưu riêng bài vẽ & lịch sử của chế độ cũ, khôi phục bài vẽ của chế độ mới (KHÔNG tự điền đáp án)
                          saltDraftsRef.current[prevMode] = {
                            nodes,
                            edges,
                            ionGroups,
                            history,
                          };
                          const restored = saltDraftsRef.current[nextMode];
                          setNodes(restored?.nodes || []);
                          setEdges(restored?.edges || []);
                          setIonGroups(restored?.ionGroups || []);
                          setHistory(restored?.history || []);
                          setPlacePos(null);
                          setPendingFrom(null);
                          setSelected(null);
                          setFeedback(null);
                          lewisCluster.clearGroupSelection();
                          playSound('click', soundEnabled);
                        }}
                        items={[
                          { id: 'ion', label: 'Bản chất Ion (⚡)', testId: 'lewis-saltmode-ion' },
                          { id: 'ctct_dative', label: 'CTCT Octet quy ước', testId: 'lewis-saltmode-ctct_dative' },
                        ]}
                      />
                    )
                  ) : (
                    <Button
                      variant={showTugOverlay ? 'orange' : 'secondary'}
                      size="sm"
                      data-testid="lewis-tug-toggle-btn"
                      onClick={() => setShowTugOverlay((v) => !v)}
                    >
                      🧲 Lực kéo co nội phân tử: {showTugOverlay ? 'BẬT' : 'TẮT'}
                    </Button>
                  )}

                  <Button
                    variant={showDrawOptions ? 'navy' : 'secondary'}
                    size="sm"
                    data-testid="lewis-draw-options-btn"
                    onClick={() => setShowDrawOptions((v) => !v)}
                    leftIcon={<Sliders className="w-3.5 h-3.5" />}
                    rightIcon={<ChevronDown className={`w-3.5 h-3.5 transition-transform ${showDrawOptions ? 'rotate-180' : ''}`} />}
                  >
                    Tùy chọn vẽ
                  </Button>
                </div>

                <div className="ml-auto max-w-full">
                  <Tabs
                    data-testid="lewis-viewmode-tabs"
                    tone="light"
                    size="sm"
                    value={viewMode}
                    onChange={(vmId) => {
                      setViewMode(vmId);
                      if (isAnswerShown && !isSandbox && mol) {
                        renderSampleForCurrentMol(saltMode, { pushToHistory: false, playSnap: false });
                      } else {
                        setFeedback(null);
                      }
                      playSound('click', soundEnabled);
                    }}
                    items={VIEW_MODES}
                  />
                </div>
              </div>

              {supportsIonicModeSwitch && (
                <div
                  data-testid="lewis-ionic-mode-note"
                  className={`rounded-xl px-3 py-1.5 text-xs font-medium border flex flex-wrap items-center gap-1.5 ${
                    saltMode === 'ion'
                      ? 'bg-violet-50/70 border-violet-200 text-violet-950'
                      : 'bg-amber-50/80 border-amber-200 text-amber-950'
                  }`}
                >
                  <span className="font-bold">
                    {saltMode === 'ion' ? '⚡ Bản chất Ion:' : '📏 CTCT Octet quy ước:'}
                  </span>
                  <span>
                    {saltMode === 'ion'
                      ? viewMode === 'ctct'
                        ? 'Giữ nguyên trạng thái ion và lực hút tĩnh điện (⚡) giữa các ion trái dấu — không vẽ gạch nối cộng hóa trị sai bản chất.'
                        : 'Cation kim loại (+, 2+, 3+) nhường hết e hóa trị, anion đạt đủ octet (8e) và hút tĩnh điện bằng tia ⚡.'
                      : viewMode === 'electron'
                      ? 'Biểu diễn cặp e dùng chung & e tự do theo quy ước octet để đối chiếu số e hóa trị (lưu ý: bản chất thực vẫn là liên kết ion).'
                      : viewMode === 'lewis'
                      ? 'Hiện các cặp e không liên kết quanh phi kim và gạch nối quy ước giữa kim loại – phi kim (lưu ý: chỉ là quy ước sư phạm, bản chất vẫn là liên kết ion).'
                      : 'Chỉ hiện khung gạch nối đơn/đôi theo quy ước octet, ẩn cặp e tự do (lưu ý: chỉ là quy ước sư phạm, bản chất vẫn là liên kết ion).'}
                  </span>
                </div>
              )}

              <div
                data-testid="lewis-draw-options-panel"
                hidden={!showDrawOptions}
                className={showDrawOptions ? 'pt-2 border-t border-slate-100 flex flex-wrap items-center gap-2 text-xs' : 'hidden'}
              >
                {viewMode !== 'ctct' && (
                  <button
                    type="button"
                    data-testid="lewis-autolone-btn"
                    onClick={() => {
                      setAutoLoneE((a) => !a);
                      playSound('click', soundEnabled);
                      setFeedback(null);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer transition ${
                      effectiveAutoLoneE
                        ? 'bg-[#1B263B] text-white border-[#1B263B] font-bold'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    Auto e tự do: {effectiveAutoLoneE ? 'BẬT' : 'TẮT'}
                  </button>
                )}

                <button
                  type="button"
                  data-testid="lewis-quota-btn"
                  onClick={() => {
                    setEnforceQuota((q) => !q);
                    playSound('click', soundEnabled);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer transition ${
                    effectiveEnforceQuota
                      ? 'bg-[#1B263B] text-white border-[#1B263B] font-bold'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  Khóa hạn mức: {effectiveEnforceQuota ? 'BẬT' : 'TẮT'}
                </button>

                <button
                  type="button"
                  data-testid="lewis-config-toggle-btn"
                  onClick={() => setShowConfig((s) => !s)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer inline-flex items-center gap-1.5 transition ${
                    showConfig
                      ? 'bg-[#1B263B] text-white border-[#1B263B] font-bold'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>Cấu hình e: {showConfig ? 'BẬT' : 'TẮT'}</span>
                </button>

                {viewMode !== 'ctct' && (
                  <button
                    type="button"
                    onClick={() => setShowFC((s) => !s)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer transition ${
                      showFC
                        ? 'bg-[#1B263B] text-white border-[#1B263B] font-bold'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    Điện tích hình thức (FC): {showFC ? 'BẬT' : 'TẮT'}
                  </button>
                )}

                {viewMode !== 'ctct' && (
                  <button
                    type="button"
                    data-testid="lewis-expanded-octet-btn"
                    onClick={() => {
                      setAllowExpandedOctet((v) => !v);
                      playSound('click', soundEnabled);
                    }}
                    title="Chế độ nâng cao: cho phép S, P, Cl... vượt 8 e⁻ (vd S=O trong SO₃²⁻). Hóa 10 cơ bản ưu tiên TẮT (dùng liên kết cho–nhận →)."
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer transition ${
                      allowExpandedOctet
                        ? 'bg-[#1B263B] text-white border-[#1B263B] font-bold'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    Octet mở rộng: {allowExpandedOctet ? 'BẬT' : 'TẮT'}
                  </button>
                )}
              </div>
            </Card>
            ) : null
          )}

          {/* Hàng công cụ trực quan thu gọn (ẩn ở màn hình học sinh tối giản; trong Sandbox chỉ hiện 3D nếu chất có mẫu khớp) */}
          {!isStudentView && (
          <div
            data-testid="lewis-utility-pills-row"
            className={`grid grid-cols-1 ${!isSandbox || matched3DModel ? 'md:grid-cols-2' : ''} gap-2 items-stretch`}
          >
            <div className={sliderExpanded ? 'md:col-span-2 min-w-0' : 'min-w-0'}>
              <BondPolaritySlider
                soundEnabled={soundEnabled}
                onExpandedChange={setSliderExpanded}
              />
            </div>

            {(!isSandbox || matched3DModel) && (
            <div className={crystal3dOpen ? 'md:col-span-2 min-w-0' : 'min-w-0'}>
              <div className={`bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden ${crystal3dOpen ? '' : 'h-full'}`}>
                <button
                  type="button"
                  data-testid="lewis-3d-crystal-toggle"
                  onClick={() => {
                    setCrystal3dOpen((v) => !v);
                    playSound('click', soundEnabled);
                  }}
                  className={`w-full ${crystal3dOpen ? '' : 'h-full'} min-h-[42px] px-3.5 py-2 flex items-center justify-between gap-2 text-left cursor-pointer hover:bg-slate-50 transition`}
                >
                  <span className="flex items-center gap-2 min-w-0 flex-1 text-xs font-extrabold text-[#1B263B]">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 text-[#1B263B] border border-slate-200 text-[13px] font-extrabold shrink-0 whitespace-nowrap">
                      <Box className="w-3 h-3 text-[#C93C1B]" /> Mô phỏng 3D
                    </span>
                    <span className="truncate min-w-0" data-testid="lewis-3d-pill-title">
                      {lewis3DDisplay.pillText}
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-1 text-[13px] font-extrabold text-[#1B263B] shrink-0 whitespace-nowrap">
                    <span>{crystal3dOpen ? 'Thu gọn' : 'Mở'}</span>
                    <ChevronDown className={`w-3.5 h-3.5 transition-transform ${crystal3dOpen ? 'rotate-180' : ''}`} />
                  </span>
                </button>

                {crystal3dOpen && (
                  <div data-testid="lewis-3d-inline-body" className="w-full min-h-[340px]">
                    <Chem3DViewerModal
                      open={true}
                      inline={true}
                      model={matched3DModel}
                      initialGrade="10"
                      onClose={() => setCrystal3dOpen(false)}
                    />
                  </div>
                )}
              </div>
            </div>
            )}
          </div>
          )}

          {!isSandbox && !mol ? (
            <EmptyFilterState onReset={() => { setBondFilter('all'); resetCurriculumFilter(); }} />
          ) : (
            <>
              {/* Compact Teacher Bar gọn, bỏ các nút lặp Trước / Chất kế tiếp / Xóa bảng / 3D */}
              {!isSandbox && teacherMode && (
                <div
                  data-testid="lewis-compact-teacher-bar"
                  className="min-h-[44px] bg-amber-50 border border-amber-300 rounded-xl px-3 py-1.5 flex flex-wrap items-center justify-between gap-2 text-xs shadow-2xs"
                >
                  <div className="flex items-center gap-2 font-bold text-[#1B263B]">
                    <span className="px-2 py-0.5 rounded-lg bg-amber-400 text-[#1B263B] font-extrabold">
                      👨‍🏫 GV
                    </span>
                    <span className="text-amber-950 font-bold">
                      {safeMolIdx + 1}/{filteredItems.length} · {mol.formula}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      data-testid="lewis-solve-btn"
                      onClick={() => loadSample()}
                      className="px-3 py-1.5 rounded-lg bg-[#1B263B] hover:bg-[#273854] text-white font-bold cursor-pointer inline-flex items-center gap-1.5 transition"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Hiện đáp án</span>
                    </button>
                  </div>
                </div>
              )}

          {!isSandbox && showConfig && mol && (
            <div
              data-testid="lewis-config-panel"
              className="bg-slate-50 border border-slate-200 rounded-2xl p-3 space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#1B263B]">
                  Cấu hình electron &amp; Khuynh hướng liên kết
                </span>
                <div className="flex items-center gap-1 bg-white p-0.5 rounded-lg border border-slate-200">
                  <button
                    type="button"
                    onClick={() => setShowAllConfigs(false)}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                      !showAllConfigs ? 'bg-[#1B263B] text-white font-bold' : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    Trong {mol.formula} ({Object.keys(mol.atoms).length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAllConfigs(true)}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                      showAllConfigs ? 'bg-[#1B263B] text-white font-bold' : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    Tất cả 15 nguyên tố
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                {(showAllConfigs
                  ? Object.keys(ELEMENT_META).map((el) => [el, mol.atoms[el] || null])
                  : Object.entries(mol.atoms)
                ).map(([el, qty]) => {
                  const m = ELEMENT_META[el];
                  const lim = ATOM_LIMITS[el];
                  if (!m || !lim) return null;
                  const ionSup = CHARGE_CHIPS.find((c) => c.val === lim.ionCharge)?.label || '⁺';
                  const needGain = 8 - m.valence;
                  const roleText = lim.ionicMetal
                    ? `Nhường ${m.valence}e → ${el}${ionSup} (${Math.abs(parseCharge(lim.ionCharge))} tia ⚡)`
                    : mol.isIonic && !showAllConfigs
                    ? `Nhận ${needGain}e → ${el}${needGain === 1 ? '⁻' : '²⁻'} (8e · ${needGain}⚡)`
                    : `${m.valence}e hóa trị → ${lim.normal} LK${lim.dativeOut > 0 ? ` · ${lim.dativeOut}→` : ''}`;
                  return (
                    <div
                      key={el}
                      className="bg-white rounded-xl px-3 py-2 border border-slate-200 flex items-center gap-2 text-xs"
                    >
                      <span
                        className="w-7 h-7 rounded-lg font-bold font-mono flex items-center justify-center shrink-0"
                        style={{ backgroundColor: m.fill, color: m.hex, border: `1.5px solid ${m.hex}` }}
                      >
                        {el}
                      </span>
                      <div className="min-w-0">
                        <div className="font-bold text-slate-800 font-mono">
                          {el} (Z={m.z}){qty ? ` × ${qty}` : ''}
                        </div>
                        <div className="font-mono text-xs text-slate-700 truncate" title={`${m.config} → ${roleText}`}>
                          {m.config} → <b>{roleText}</b>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className={`grid grid-cols-1 lg:grid-cols-12 gap-3 ${isStudentView ? 'pb-24 sm:pb-0' : ''}`}>
            {/* Panel Lực kéo co nội phân tử — chỉ hiện với chất cộng hóa trị (ẩn với hợp chất ion/muối) */}
            {shouldShowTugPanel && (
              <div
                data-testid="lewis-tug-slot"
                className={
                  isTugFullWidthCompare
                    ? 'lg:col-span-12 min-w-0 order-1'
                    : 'lg:col-span-9 lg:col-start-4 lg:row-start-1 min-w-0 order-1'
                }
              >
                <LewisPolarityPanel
                  activeFormula={isSandbox ? sandboxActiveFormula : mol?.formula}
                  activeMolMeta={isSandbox ? null : mol}
                  previewFormula={tugPreviewFormula}
                  comparePairId={tugComparePairId}
                  onCompareLayoutChange={setTugMultiCompareActive}
                  onSelectTrapFormula={(f) => {
                    setTugComparePairId(null);
                    const matchIdx = filteredItems.findIndex((it) => it.formula === f);
                    if (!isSandbox && matchIdx >= 0) {
                      switchMol(matchIdx);
                    } else {
                      setTugPreviewFormula(f);
                    }
                  }}
                  onSelectComparePair={(pairId) => setTugComparePairId(pairId)}
                  onResetToActiveMol={() => {
                    setTugPreviewFormula(null);
                    setTugComparePairId(null);
                  }}
                />
              </div>
            )}

            {/* Thanh gập bảng vẽ Lewis nháp (mặc định ĐÓNG khi đang so sánh cặp/nhóm kéo co) */}
            {shouldShowTugPanel && isTugFullWidthCompare && (
              <div className="lg:col-span-12 order-2">
                <button
                  type="button"
                  data-testid="lewis-scratch-toggle-btn"
                  onClick={() => {
                    setTugScratchOpen((v) => !v);
                    playSound('click', soundEnabled);
                  }}
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 bg-white hover:bg-slate-50 text-[#1B263B] font-bold text-xs sm:text-sm flex items-center justify-between gap-2 cursor-pointer transition shadow-xs"
                >
                  <span>
                    {tugScratchOpen
                      ? '✏️ Thu gọn bảng vẽ Lewis nháp bên dưới'
                      : '✏️ Mở bảng vẽ Lewis nháp bên dưới'}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-600 transition-transform ${
                      tugScratchOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
              </div>
            )}

            {/* Thanh công cụ nguyên tử & liên kết (trên điện thoại xếp dưới bảng vẽ để HS thấy ngay bảng vẽ trên cùng) */}
            <div
              data-testid="lewis-left-toolbar"
              className={`${
                shouldShowTugPanel && isTugFullWidthCompare && !tugScratchOpen ? 'hidden' : 'lg:col-span-3'
              } ${
                !(shouldShowTugPanel && isTugFullWidthCompare) ? 'lg:col-start-1 lg:row-start-1 lg:row-span-2' : ''
              } order-2 lg:order-1 bg-white rounded-2xl p-3 border border-slate-200 shadow-xs space-y-2.5 h-fit`}
            >
              <div>
                <div className="text-[13px] font-bold text-[#1B263B] mb-1.5">Nguyên tử (Bấm / Kéo)</div>
                <div className="grid grid-cols-3 gap-1.5">
                  {Object.entries(isSandbox ? { ...ELEMENT_META, ...EXTRA_SANDBOX_META } : ELEMENT_META).map(([el, m]) => {
                    const lim = ATOM_LIMITS[el] || { normal: m.valence, dativeOut: 0 };
                    return (
                      <button
                        key={el}
                        type="button"
                        draggable
                        onDragStart={(e) => {
                          e.dataTransfer.setData('text/plain', `atom:${el}`);
                          window.__chemDragType = `atom:${el}`;
                        }}
                        onClick={() => addAtom(el)}
                        title={
                          lim.ionicMetal
                            ? `Kim loại tạo Ion (${lim.ionCharge || `+${m.valence}`})`
                            : `Hạn mức góp chung: ${lim.normal} LK · Cho–nhận tối đa: ${lim.dativeOut} cặp`
                        }
                        style={{ backgroundColor: m.fill, color: m.hex, borderColor: m.hex }}
                        className="border rounded-xl py-1.5 px-1 flex flex-col items-center justify-center cursor-grab transition hover:opacity-90"
                      >
                        <div className="flex items-center gap-0.5">
                          <span className="font-bold text-sm leading-none">{el}</span>
                          <span className="text-[13px] font-semibold text-[#1B263B]">({m.valence}e)</span>
                        </div>
                        <span className="text-[13px] font-semibold text-[#1B263B] mt-0.5 leading-tight text-center">
                          {lim.ionicMetal
                            ? `Ion ${lim.ionCharge}`
                            : `${lim.normal}LK${lim.dativeOut > 0 ? `·${lim.dativeOut}→` : ''}`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Công cụ [ Ion ] — bọc ngoặc vuông [ ] và gán điện tích ion trực tiếp trên Canvas */}
              <div data-testid="lewis-ion-tool-group" className="pt-1 border-t border-slate-100 space-y-1.5">
                <div className="text-xs font-bold text-slate-700">Công cụ [ Ion ] &amp; Điện tích</div>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    data-testid="lewis-ion-bracket-btn"
                    onClick={() => {
                      if (selected?.kind === 'node') {
                        toggleNodeIonBracket(selected.id);
                      } else {
                        setTool((prev) => (prev === 'ion_bracket' ? 'select' : 'ion_bracket'));
                        setPendingFrom(null);
                        playSound('click', soundEnabled);
                      }
                    }}
                    title="Bọc hoặc gỡ ngoặc vuông [ ... ] quanh 1 nguyên tử tạo ion (như [Na]⁺, [Cl]⁻)"
                    className={`px-1.5 py-1.5 rounded-xl border text-[13px] font-bold cursor-pointer flex items-center justify-center gap-1 whitespace-nowrap transition ${
                      tool === 'ion_bracket'
                        ? 'bg-[#1B263B] text-white border-[#1B263B]'
                        : selectedNode && selectedNode.ionBracket
                        ? tool === 'e1' || tool === 'e2'
                          ? 'bg-purple-100/80 text-[#1B263B] border-purple-300'
                          : 'bg-[#1B263B] text-white border-[#1B263B]'
                        : 'bg-purple-50 text-purple-900 border-purple-200 hover:bg-purple-100'
                    }`}
                  >
                    <span className="font-mono whitespace-nowrap">[ ]</span>
                    <span className="whitespace-nowrap">Bọc 1 NT</span>
                  </button>
                  <button
                    type="button"
                    data-testid="lewis-ion-group-bracket-btn"
                    onClick={handleToggleIonGroupBracket}
                    title="Kéo khung bao quanh cụm nguyên tử để bọc ngoặc vuông [ ] (hoặc bấm ngay sau khi đã chọn ≥ 2 nguyên tử)"
                    className={`px-1.5 py-1.5 rounded-xl border text-[13px] font-bold cursor-pointer flex items-center justify-center gap-1 whitespace-nowrap transition ${
                      tool === 'ion_group_marquee'
                        ? 'bg-[#1B263B] text-white border-[#1B263B]'
                        : activeIonGroup
                        ? tool === 'e1' || tool === 'e2'
                          ? 'bg-purple-100/80 text-[#1B263B] border-purple-300'
                          : 'bg-[#1B263B] text-white border-[#1B263B]'
                        : 'bg-purple-50 text-purple-900 border-purple-200 hover:bg-purple-100'
                    }`}
                  >
                    <span className="font-mono whitespace-nowrap">[ ]</span>
                    <span className="whitespace-nowrap">Kéo bọc cụm</span>
                  </button>
                </div>
                {tool === 'ion_group_marquee' && (
                  <div
                    data-testid="lewis-ion-group-marquee-hint"
                    className="text-[13px] font-semibold text-purple-900 bg-purple-50 border border-purple-200 rounded-lg px-2 py-1 leading-snug"
                  >
                    Kéo khung bao quanh cụm nguyên tử để bọc [ ]
                  </div>
                )}
                <div className="grid grid-cols-7 gap-1">
                  {[
                    { val: '+1', label: '+' },
                    { val: '+2', label: '2+' },
                    { val: '+3', label: '3+' },
                    { val: '-1', label: '–' },
                    { val: '-2', label: '2–' },
                    { val: '-3', label: '3–' },
                    { val: '', label: '0' },
                  ].map((ch) => {
                    const canCharge = selected?.kind === 'node' || Boolean(activeIonGroup);
                    const currentChargeVal = activeIonGroup ? activeIonGroup.charge : selectedNode?.charge;
                    return (
                      <button
                        key={ch.label}
                        type="button"
                        data-testid={`lewis-ion-charge-${ch.val || '0'}`}
                        disabled={!canCharge}
                        onClick={() => applyChargeToSelected(ch.val)}
                        title={
                          canCharge
                            ? `Gán điện tích ${ch.label} cho ${activeIonGroup ? 'cụm ion đang chọn' : 'nguyên tử đang chọn'}`
                            : 'Bấm chọn 1 nguyên tử (hoặc cụm ion) trên bảng vẽ để gán điện tích'
                        }
                        className={`py-1 rounded-lg text-[13px] font-bold font-mono border transition ${
                          !canCharge
                            ? 'bg-slate-50 text-slate-400 border-slate-200 cursor-not-allowed'
                            : (currentChargeVal || '') === ch.val
                            ? 'bg-[#C93C1B] text-white border-[#C93C1B] cursor-pointer'
                            : 'bg-white text-[#1B263B] border-slate-200 hover:bg-slate-100 cursor-pointer'
                        }`}
                      >
                        {ch.label}
                      </button>
                    );
                  })}
                </div>
                {(selected?.kind === 'node' || Boolean(activeIonGroup)) && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const norm = normalizeIonChargeInput(manualChargeInput);
                      if (!norm.ok) {
                        setManualChargeErr(norm.error);
                        playSound('wrong', soundEnabled);
                        return;
                      }
                      setManualChargeErr('');
                      applyChargeToSelected(norm.canonical);
                      setManualChargeInput('');
                    }}
                    className="space-y-1 pt-0.5"
                  >
                    <div className="flex items-center gap-1">
                      <input
                        type="text"
                        data-testid="lewis-manual-charge-input"
                        value={manualChargeInput}
                        onChange={(e) => {
                          setManualChargeInput(e.target.value);
                          if (manualChargeErr) setManualChargeErr('');
                        }}
                        placeholder="vd: 2−, +1"
                        className="flex-1 min-w-0 px-2 py-1 rounded-lg border border-slate-200 bg-white text-[13px] font-mono text-[#1B263B] outline-none focus:border-[#1B263B]"
                      />
                      <button
                        type="submit"
                        data-testid="lewis-manual-charge-apply"
                        className="px-2 py-1 rounded-lg bg-[#1B263B] hover:bg-[#273854] text-white text-[13px] font-bold cursor-pointer whitespace-nowrap"
                      >
                        Gán
                      </button>
                    </div>
                    {manualChargeErr && (
                      <div data-testid="lewis-manual-charge-err" className="text-[13px] font-semibold text-amber-800 leading-snug">
                        {manualChargeErr}
                      </div>
                    )}
                  </form>
                )}
              </div>

              <div>
                <div className="text-xs font-bold text-slate-600 mb-1.5">Liên kết (Bấm 2 NT / Kéo)</div>
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    { id: 'single', label: 'Đơn (σ)', sym: '—' },
                    { id: 'double', label: 'Đôi (σ+π)', sym: '=' },
                    { id: 'triple', label: 'Ba (σ+2π)', sym: '≡' },
                    { id: 'dative', label: 'Cho–nhận', sym: '→' },
                    { id: 'ionic', label: 'Liên kết Ion (⚡)', sym: '⚡', span2: true },
                  ].map((t) => {
                    const active = tool === t.id;
                    const cls = active
                      ? 'bg-[#1B263B] text-white border-[#1B263B] font-bold'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50 font-semibold';
                    return (
                      <button
                        key={t.id}
                        type="button"
                        data-testid={`lewis-tool-${t.id}`}
                        draggable
                        onDragStart={(e) => {
                          e.dataTransfer.setData('text/plain', `bond:${t.id}`);
                          window.__chemDragType = t.id;
                        }}
                        onDragEnd={() => {
                          setDragToolPreview(null);
                          window.__chemDragType = null;
                        }}
                        onClick={() => {
                          setTool(t.id);
                          setPendingFrom(null);
                        }}
                        className={`${t.span2 ? 'col-span-2 flex-row gap-2 py-1.5' : 'flex-col py-1.5'} rounded-xl px-1.5 border flex items-center justify-center cursor-grab transition ${cls}`}
                      >
                        <span className="text-base font-bold font-mono leading-none">{t.sym}</span>
                        <span className="text-xs">{t.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {viewMode === 'ctct' ? (
                <div className="space-y-1.5">
                  <div className="grid grid-cols-3 gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setTool('select');
                        setPendingFrom(null);
                      }}
                      className={`rounded-xl py-1.5 px-1 border flex flex-col items-center justify-center text-xs cursor-pointer transition ${
                        tool === 'select'
                          ? 'bg-[#1B263B] text-white border-[#1B263B] font-bold'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50 font-semibold'
                      }`}
                    >
                      <MousePointer2 className="w-4 h-4" />
                      <span className="text-xs mt-0.5">Chọn lẻ</span>
                    </button>
                    <button
                      type="button"
                      data-testid="lewis-tool-marquee"
                      onClick={() => {
                        setTool('marquee');
                        setPendingFrom(null);
                      }}
                      className={`rounded-xl py-1.5 px-1 border flex flex-col items-center justify-center text-xs cursor-pointer transition ${
                        tool === 'marquee'
                          ? 'bg-[#1B263B] text-white border-[#1B263B] font-bold'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50 font-semibold'
                      }`}
                    >
                      <span className="text-sm font-bold leading-none">⬚</span>
                      <span className="text-xs mt-0.5">Khoanh</span>
                    </button>
                    <button
                      type="button"
                      data-testid="lewis-tool-pan"
                      onClick={() => {
                        setTool('pan');
                        setPendingFrom(null);
                      }}
                      title="Bàn tay kéo vùng nhìn Canvas (hoặc giữ phím Space + kéo / vuốt 2 ngón Touchpad)"
                      className={`rounded-xl py-1.5 px-1 border flex flex-col items-center justify-center text-xs cursor-pointer transition ${
                        tool === 'pan'
                          ? 'bg-[#1B263B] text-white border-[#1B263B] font-bold'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50 font-semibold'
                      }`}
                    >
                      <Hand className="w-4 h-4" />
                      <span className="text-xs mt-0.5">Kéo bảng</span>
                    </button>
                  </div>
                  <div
                    data-testid="ctct-lone-hidden-note"
                    className="text-xs text-slate-700 bg-slate-100 border border-slate-200 rounded-xl px-2.5 py-1.5 font-semibold text-center"
                  >
                    Chế độ CTCT: đã ẩn công cụ chấm e tự do
                  </div>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <div className="grid grid-cols-3 gap-1.5" data-testid="lone-electron-tools">
                    {[
                      { id: 'select', label: 'Chọn', sym: <MousePointer2 className="w-4 h-4" /> },
                      { id: 'marquee', label: 'Khoanh', sym: <span className="text-sm font-bold leading-none">⬚</span>, testId: 'lewis-tool-marquee' },
                      { id: 'pan', label: 'Kéo bảng', sym: <Hand className="w-4 h-4" />, testId: 'lewis-tool-pan' },
                      { id: 'e1', label: '1e lẻ', sym: <span className="text-base font-bold leading-none">•</span>, testId: 'lewis-tool-e1' },
                      { id: 'e2', label: '1 cặp e', sym: <span className="text-base font-bold leading-none">••</span>, testId: 'lewis-tool-e2' },
                    ].map((t) => {
                      const isManipTool = t.id === 'select' || t.id === 'marquee' || t.id === 'pan';
                      const disabledByAuto = effectiveAutoLoneE && !isManipTool && !hasIonContext;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          data-testid={t.testId}
                          draggable={!disabledByAuto && !isManipTool}
                          onDragStart={(e) => {
                            if (!disabledByAuto && !isManipTool) {
                              e.dataTransfer.setData('text/plain', t.id);
                              window.__chemDragType = t.id;
                            }
                          }}
                          onClick={() => {
                            if (disabledByAuto) {
                              setFeedback({
                                ok: false,
                                msg: 'Đang bật "Auto e tự do" — tắt nút này trong ngăn Tùy chọn vẽ nếu muốn học sinh tự chấm e tự do!',
                              });
                              return;
                            }
                            setTool((prev) => (!isManipTool && prev === t.id ? 'select' : t.id));
                            setPendingFrom(null);
                          }}
                          className={`rounded-xl py-1.5 px-0.5 border flex flex-col items-center justify-center transition ${
                            disabledByAuto
                              ? 'bg-slate-50 text-slate-500 opacity-55 border-slate-200 cursor-not-allowed'
                              : tool === t.id
                              ? 'bg-[#1B263B] text-white border-[#1B263B] font-bold cursor-pointer'
                              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50 font-semibold cursor-pointer'
                          }`}
                        >
                          {t.sym}
                          <span className="text-xs mt-0.5 leading-tight text-center whitespace-nowrap">{t.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Cột bảng vẽ chính (trên điện thoại xếp trên cùng ngay dưới yêu cầu bài) */}
            <div
              data-testid="lewis-canvas-workspace"
              className={`${
                shouldShowTugPanel && isTugFullWidthCompare && !tugScratchOpen ? 'hidden' : 'lg:col-span-9'
              } ${
                !(shouldShowTugPanel && isTugFullWidthCompare) ? 'lg:col-start-4' : ''
              } order-1 lg:order-2 flex flex-col gap-2.5 min-w-0`}
            >
              {isStudentView && !isSandbox && mol && (
                <div
                  data-testid="lewis-student-prompt"
                  className="bg-white border border-slate-200 rounded-2xl px-3.5 py-2.5 text-[17px] sm:text-[18px] font-semibold text-[#1B263B] leading-snug shadow-2xs"
                >
                  Vẽ{' '}
                  {viewMode === 'electron'
                    ? 'công thức electron'
                    : viewMode === 'ctct'
                    ? 'công thức cấu tạo'
                    : 'công thức Lewis'}{' '}
                  của <b>{mol.formula}</b>
                  {mol.name ? ` (${String(mol.name).split('·')[0].trim()})` : ''}
                </div>
              )}
              <div
                ref={canvasRef}
                onDragOver={(e) => {
                  e.preventDefault();
                  if (!canvasRef.current) return;
                  const dt = window.__chemDragType;
                  if (['single', 'double', 'triple', 'dative', 'ionic'].includes(dt)) {
                    const pt = zoomPan.toWorldPoint(e.clientX, e.clientY);
                    setDragToolPreview({
                      type: dt,
                      pair: findClosestAtomPair(pt.x, pt.y, nodes),
                    });
                  } else setDragToolPreview(null);
                }}
                onDragLeave={() => setDragToolPreview(null)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragToolPreview(null);
                  const payload = e.dataTransfer.getData('text/plain');
                  if (!payload || !canvasRef.current) return;
                  const pt = zoomPan.toWorldPoint(e.clientX, e.clientY);
                  if (payload.startsWith('atom:')) {
                    addAtom(payload.slice(5), Math.round(pt.x), Math.round(pt.y));
                  } else if (payload.startsWith('bond:')) {
                    const pair = findClosestAtomPair(pt.x, pt.y, nodes);
                    if (pair) upsertEdge(pair.a.id, pair.b.id, payload.slice(5));
                  } else if ((payload === 'e1' || payload === 'e2') && viewMode !== 'ctct') {
                    const t = nodes.find((n) => Math.hypot(n.x - pt.x, n.y - pt.y) < 34);
                    if (t) adjustLoneE(t.id, payload === 'e1' ? 1 : 2);
                  }
                  window.__chemDragType = null;
                }}
                onPointerMove={(e) => {
                  if (handleIonGroupPointerMove(e)) return;
                  if (lewisCluster.handleClusterPointerMove(e)) return;
                  if (panDragRef.current) {
                    const dx = e.clientX - panDragRef.current.lastX;
                    const dy = e.clientY - panDragRef.current.lastY;
                    const totalMove = Math.hypot(
                      e.clientX - panDragRef.current.startX,
                      e.clientY - panDragRef.current.startY,
                    );
                    panDragRef.current.lastX = e.clientX;
                    panDragRef.current.lastY = e.clientY;
                    if (panDragRef.current.moved || totalMove > 6) {
                      panDragRef.current.moved = true;
                      setPlacePos(null);
                      zoomPan.panByClientDelta(dx, dy);
                    }
                    return;
                  }
                  if (!draggingNode || !canvasRef.current) return;
                  const pt = zoomPan.toWorldPoint(e.clientX, e.clientY);
                  setNodes((p) =>
                    p.map((n) =>
                      n.id === draggingNode.id
                        ? {
                            ...n,
                            x: Math.round(pt.x - draggingNode.offsetX),
                            y: Math.round(pt.y - draggingNode.offsetY),
                          }
                        : n,
                    ),
                  );
                }}
                onPointerUp={() => {
                  if (finishIonGroupPointer()) return;
                  if (lewisCluster.handleClusterPointerUp()) return;
                  panDragRef.current = null;
                  setDraggingNode(null);
                }}
                onPointerLeave={() => {
                  finishIonGroupPointer();
                  lewisCluster.handleClusterPointerUp();
                  panDragRef.current = null;
                  setDraggingNode(null);
                }}
                onPointerDown={(e) => {
                  if (e.button === 2) return;
                  setSelected(null);
                  setPendingFrom(null);
                  setSelectedIonGroupId(null);
                  const isImmediatePan = e.button === 1 || zoomPan.spacePressed || tool === 'pan';
                  if (isImmediatePan) {
                    panDragRef.current = {
                      startX: e.clientX,
                      startY: e.clientY,
                      lastX: e.clientX,
                      lastY: e.clientY,
                      moved: true,
                    };
                    return;
                  }
                  if (tool === 'ion_group_marquee') {
                    startIonGroupMarquee(e.clientX, e.clientY);
                    return;
                  }
                  if (tool === 'marquee' || e.shiftKey) {
                    lewisCluster.startMarquee(e.clientX, e.clientY);
                    return;
                  }
                  lewisCluster.clearGroupSelection();
                  panDragRef.current = {
                    startX: e.clientX,
                    startY: e.clientY,
                    lastX: e.clientX,
                    lastY: e.clientY,
                    moved: false,
                  };
                  if (canvasRef.current) {
                    const pt = zoomPan.toWorldPoint(e.clientX, e.clientY);
                    setPlacePos({
                      x: Math.round(pt.x),
                      y: Math.round(pt.y),
                    });
                  }
                }}
                style={{ backgroundImage: 'radial-gradient(#cbd5e1 1.3px, transparent 1.3px)', backgroundSize: '20px 20px' }}
                className={`relative w-full min-h-[280px] h-[44vh] max-h-[380px] lg:min-h-[420px] lg:h-[56vh] lg:max-h-[580px] bg-white rounded-2xl border border-dashed border-slate-300 overflow-hidden select-none touch-none shadow-inner ${
                  tool === 'pan' || zoomPan.spacePressed
                    ? 'cursor-grab'
                    : tool === 'marquee' || tool === 'ion_group_marquee'
                    ? 'cursor-crosshair'
                    : ''
                }`}
              >
                <div
                  className="absolute top-2.5 left-2.5 hidden xl:flex items-center gap-1.5 pointer-events-auto cursor-help text-xs font-semibold text-slate-600 bg-white/95 px-2.5 py-1 rounded-lg border border-slate-200 z-10"
                  title="Nhãn số màu xanh (vd: 1, 2) biểu thị số e⁻ / liên kết cộng hóa trị còn thiếu để đạt Octet — KHÔNG phải điện tích hình thức (FC). Nhãn ✓ nghĩa là nguyên tử đã đủ Octet."
                >
                  <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-600" /> Thiếu e⁻ / LK (Octet)
                  <span className="inline-block w-2.5 h-2.5 rounded-full bg-slate-500 ml-1" /> Đủ Octet (✓)
                </div>

                <div
                  data-testid="lewis-canvas-stats"
                  className="absolute top-2.5 left-2.5 right-2.5 xl:left-auto xl:max-w-[74%] flex flex-wrap items-center justify-end gap-1.5 pointer-events-none z-10"
                >
                  {isStudentView && !isSandbox && (
                    <button
                      type="button"
                      data-testid="lewis-toggle-ctct-btn"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleCtctView();
                      }}
                      title="Chuyển nhanh giữa Công thức Lewis (hiện chấm e riêng) và Công thức cấu tạo CTCT (chỉ hiện gạch liên kết —, =, ≡)"
                      className={`pointer-events-auto px-2.5 py-1 rounded-lg text-xs font-bold border cursor-pointer transition shadow-2xs ${
                        viewMode === 'ctct'
                          ? 'bg-[#C93C1B] text-white border-[#C93C1B]'
                          : 'bg-white/95 hover:bg-slate-100 text-[#1B263B] border-slate-300'
                      }`}
                    >
                      {viewMode === 'ctct' ? '⇄ Quay lại Lewis' : '⇄ Xem CTCT tương ứng'}
                    </button>
                  )}
                  <span
                    className="pointer-events-auto inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold font-mono tabular-nums bg-slate-100/95 text-[#1B263B] border border-slate-200 whitespace-nowrap"
                    title="Số liên kết sigma (σ, xen phủ trục), liên kết pi (π, xen phủ bên) và liên kết cho – nhận (→)"
                  >
                    {bondStats.ionic > 0 && (
                      <>
                        <span>⚡ ion: {bondStats.ionic}</span>
                        <span className="text-slate-400">·</span>
                      </>
                    )}
                    <span>σ: {bondStats.sigma}</span>
                    <span className="text-slate-400">·</span>
                    <span>π: {bondStats.pi}</span>
                    <span className="text-slate-400">·</span>
                    <span
                      data-testid="lewis-dative-stat"
                      title="Số liên kết cho – nhận (phối trí): cặp electron chung chỉ do 1 nguyên tử đóng góp"
                      className="inline-flex items-center gap-0.5 border-b border-dotted border-slate-500 leading-tight cursor-help"
                    >
                      <span>→:</span>
                      <span>{bondStats.dative}</span>
                    </span>
                  </span>
                  {!isSandbox && viewMode === 'ctct' ? (
                    <span className="px-2 sm:px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100/95 text-slate-700 border border-slate-200 whitespace-nowrap">
                      CTCT (ẩn e tự do)
                    </span>
                  ) : (
                    <span
                      data-testid="lewis-e-counter"
                      title="Tổng số electron hóa trị đã đặt trên bảng vẽ so với quy tắc octet (mục tiêu mỗi nguyên tử 8e, riêng H là 2e)"
                      className={`pointer-events-auto px-2 sm:px-2.5 py-1 rounded-lg text-xs font-bold font-mono tabular-nums border whitespace-nowrap cursor-help ${
                        (standaloneCustomIonCheck
                          ? standaloneCustomIonCheck.ok
                          : isElectronCounterGreen(effectiveMol, effectiveNodes, edges, placedElectrons, saltMode))
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : 'bg-slate-100/95 text-slate-700 border-slate-200'
                      }`}
                    >
                      {standaloneCustomIonCheck ? (
                        <>e: {placedElectrons}/{standaloneCustomIonCheck.eRequired}</>
                      ) : (
                        <>e: {placedElectrons}/{effectiveMol.totalValence}</>
                      )}
                    </span>
                  )}
                </div>

                {/* Ghost Placeholder hướng dẫn khi bảng vẽ trống */}
                {effectiveNodes.length === 0 && (
                  <div
                    data-testid="lewis-empty-placeholder"
                    className="pointer-events-none absolute inset-0 flex items-center justify-center p-6 z-0"
                  >
                    <div className="max-w-sm text-center px-5 py-4 rounded-2xl bg-slate-50/85 border border-dashed border-slate-300 text-slate-500 text-xs sm:text-sm font-semibold leading-relaxed">
                      Bấm hoặc kéo nguyên tử từ cột trái vào đây để bắt đầu lắp phân tử
                    </div>
                  </div>
                )}


                <div className="absolute bottom-2.5 right-2.5 z-10">
                  <SvgZoomControls
                    testId="lewis-zoom-controls"
                    zoomPercent={zoomPan.zoomPercent}
                    onZoomOut={zoomPan.zoomOut}
                    onReset100={zoomPan.reset100}
                    onZoomIn={zoomPan.zoomIn}
                    onFitView={() => zoomPan.fitView(nodes)}
                  />
                </div>

                <svg ref={svgElRef} viewBox={zoomPan.viewBox} className="w-full h-full" data-testid="lewis-canvas">
                  <defs>
                    <marker id="arr-dative" viewBox="0 0 12 12" refX="9" refY="6" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                      <path d="M 1 1.5 L 11 6 L 1 10.5 L 3.2 6 z" fill="#2563EB" />
                    </marker>
                    <marker id="arr-sel" viewBox="0 0 12 12" refX="9" refY="6" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                      <path d="M 1 1.5 L 11 6 L 1 10.5 L 3.2 6 z" fill="#E84A27" />
                    </marker>
                  </defs>

                  <CanvasClusterSvgOverlay
                    cluster={lewisCluster}
                    onStartMoveBox={(e) => {
                      if (tool === 'pan' || zoomPan.spacePressed) {
                        panDragRef.current = {
                          startX: e.clientX,
                          startY: e.clientY,
                          lastX: e.clientX,
                          lastY: e.clientY,
                          moved: true,
                        };
                        return;
                      }
                      lewisCluster.startMoveGroup(e.clientX, e.clientY);
                    }}
                  />

                  {dragToolPreview?.pair && (
                    <line
                      x1={dragToolPreview.pair.a.x}
                      y1={dragToolPreview.pair.a.y}
                      x2={dragToolPreview.pair.b.x}
                      y2={dragToolPreview.pair.b.y}
                      stroke="#7C3AED"
                      strokeWidth={5}
                      opacity={0.45}
                    />
                  )}

                  {placePos && (
                    <g className="pointer-events-none">
                      <circle cx={placePos.x} cy={placePos.y} r={18} fill="#FFF7ED" fillOpacity={0.75} stroke="#E84A27" strokeWidth={1.8} />
                      <line x1={placePos.x - 6} y1={placePos.y} x2={placePos.x + 6} y2={placePos.y} stroke="#E84A27" strokeWidth={1.8} />
                      <line x1={placePos.x} y1={placePos.y - 6} x2={placePos.x} y2={placePos.y + 6} stroke="#E84A27" strokeWidth={1.8} />
                    </g>
                  )}

                  {edges.map(renderEdge)}
                  {effectiveNodes.map((node) => {
                    const m = getLewisElMeta(node.el);
                    const isSel = (selected?.kind === 'node' && selected.id === node.id) || lewisCluster.selectedIdSet.has(node.id);
                    const isPending = pendingFrom === node.id;
                    const fc = calcFormalCharge(node);
                    const chLab = CHARGE_CHIPS.find((c) => c.val === node.charge)?.label;
                    const q = getAtomQuota(node, edges, effectiveNodes);

                    const covOrderOfNode = edges
                      .filter((e) => e.type !== 'ionic' && (e.from === node.id || e.to === node.id))
                      .reduce((s, e) => s + getBondOrder(e.type), 0);
                    const totalAroundAtom = covOrderOfNode * 2 + (node.loneE || 0);
                    const octetTarget = node.el === 'H' ? 2 : 8;
                    const satisfiedByIonLoneE =
                      isNodeInIonMode(node) && !ATOM_LIMITS[node.el]?.ionicMetal && totalAroundAtom >= octetTarget;

                    let badgeFill = '#94A3B8';
                    let badgeText = '✓';
                    if (ATOM_LIMITS[node.el]?.ionicMetal && !allowMetalBridge) {
                      const expected = ATOM_LIMITS[node.el].ionCharge;
                      const reqSparks = Math.abs(parseCharge(expected));
                      const curSparks = edges.filter(
                        (e) => e.type === 'ionic' && (e.from === node.id || e.to === node.id),
                      ).length;
                      const doneIon = node.charge === expected && curSparks >= reqSparks;
                      badgeFill = doneIon ? '#7C3AED' : '#64748B';
                      badgeText = doneIon ? '✓' : '⚡';
                    } else if (!satisfiedByIonLoneE && q.remainingNormal > 0) {
                      badgeFill = '#0D9488';
                      badgeText = String(q.remainingNormal);
                    }

                    const overlay = computeNodeOverlayLayout(node, effectiveNodes, edges);
                    const { quota: quotaPos, charge: chargePos, fc: fcPos } = overlay.badges;

                    return (
                      <g
                        key={node.id}
                        data-testid={`lewis-node-${node.el}`}
                        onPointerDown={(e) => handleNodePointerDown(e, node)}
                        onContextMenu={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          if (viewMode !== 'ctct' || isSandbox) adjustLoneE(node.id, -1);
                        }}
                        className="cursor-grab"
                      >
                        {node.ionBracket && (() => {
                          const br = node.loneE > 0 && viewMode !== 'ctct' ? 35 : 27;
                          const arm = 7;
                          const bracketCharge = formatDisplayCharge(node.charge);
                          const isPos = String(node.charge || '').startsWith('+');
                          return (
                            <g data-testid="lewis-ion-bracket-svg" className="pointer-events-none">
                              <path
                                d={`M ${node.x - br + arm} ${node.y - br} L ${node.x - br} ${node.y - br} L ${node.x - br} ${node.y + br} L ${node.x - br + arm} ${node.y + br}`}
                                fill="none"
                                stroke="#1B263B"
                                strokeWidth={2.2}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                              <path
                                d={`M ${node.x + br - arm} ${node.y - br} L ${node.x + br} ${node.y - br} L ${node.x + br} ${node.y + br} L ${node.x + br - arm} ${node.y + br}`}
                                fill="none"
                                stroke="#1B263B"
                                strokeWidth={2.2}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                              {bracketCharge && (
                                <text
                                  data-testid="lewis-ion-bracket-charge"
                                  x={node.x + br + 6}
                                  y={node.y - br + 10}
                                  textAnchor="start"
                                  fontSize="21"
                                  fontWeight="800"
                                  fill={isPos ? '#E84A27' : '#2563EB'}
                                  paintOrder="stroke"
                                  stroke="#FFFFFF"
                                  strokeWidth={4}
                                  strokeLinejoin="round"
                                >
                                  {bracketCharge}
                                </text>
                              )}
                            </g>
                          );
                        })()}
                        {renderLoneElectrons(node, overlay.loneDots)}
                        <circle
                          cx={node.x}
                          cy={node.y}
                          r={LEWIS_ATOM_GEOMETRY.atomRadius}
                          fill={m.fill}
                          stroke={isPending ? '#F59E0B' : isSel ? '#E84A27' : m.hex}
                          strokeWidth={isSel || isPending ? 3.5 : 2.2}
                        />
                        <text x={node.x} y={node.y + 5.5} textAnchor="middle" fill={m.hex} fontSize="15" fontWeight="800">
                          {node.el}
                        </text>

                        {effectiveEnforceQuota && (
                          <g
                            data-testid="lewis-quota-pill"
                            transform={`translate(${quotaPos.cx}, ${quotaPos.cy})`}
                            className="pointer-events-none"
                          >
                            <rect
                              x={-quotaPos.width / 2}
                              y={-quotaPos.height / 2}
                              width={quotaPos.width}
                              height={quotaPos.height}
                              rx={quotaPos.rx}
                              fill={badgeFill}
                              stroke="#FFFFFF"
                              strokeWidth={1.2}
                            />
                            <text y={3} textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#FFFFFF">
                              {badgeText}
                            </text>
                          </g>
                        )}

                        {node.charge && !node.ionBracket && (() => {
                          const isPos = String(node.charge).startsWith('+');
                          return (
                            <g
                              data-testid="lewis-charge-badge"
                              transform={`translate(${chargePos.cx}, ${chargePos.cy})`}
                              className="pointer-events-none"
                            >
                              <circle
                                r={chargePos.r}
                                fill={isPos ? '#FFF7ED' : '#EFF6FF'}
                                stroke={isPos ? '#E84A27' : '#2563EB'}
                                strokeWidth={1.8}
                              />
                              <text
                                y={7.5}
                                textAnchor="middle"
                                fontSize="16"
                                fontWeight="800"
                                fill={isPos ? '#C2410C' : '#1D4ED8'}
                              >
                                {chLab}
                              </text>
                            </g>
                          );
                        })()}
                        {showFC && viewMode !== 'ctct' && (
                          <g
                            data-testid="lewis-fc-badge"
                            transform={`translate(${fcPos.cx}, ${fcPos.cy})`}
                            className="pointer-events-none"
                          >
                            <circle
                              r={fcPos.r}
                              fill={fc === 0 ? '#E2E8F0' : fc > 0 ? '#DBEAFE' : '#FEE2E2'}
                              stroke="#94A3B8"
                              strokeWidth={1.2}
                            />
                            <text
                              y={3.9}
                              textAnchor="middle"
                              fontSize="11.5"
                              fontWeight="700"
                              fill={fc === 0 ? '#475569' : fc > 0 ? '#1D4ED8' : '#DC2626'}
                            >
                              {fc > 0 ? `+${fc}` : fc}
                            </text>
                          </g>
                        )}
                      </g>
                    );
                  })}
                  {ionGroupMarquee && (
                    <rect
                      data-testid="lewis-ion-marquee-rect"
                      x={Math.min(ionGroupMarquee.x1, ionGroupMarquee.x2)}
                      y={Math.min(ionGroupMarquee.y1, ionGroupMarquee.y2)}
                      width={Math.abs(ionGroupMarquee.x2 - ionGroupMarquee.x1)}
                      height={Math.abs(ionGroupMarquee.y2 - ionGroupMarquee.y1)}
                      rx={8}
                      fill="#7C3AED"
                      fillOpacity={0.08}
                      stroke="#7C3AED"
                      strokeWidth={1.8}
                      strokeDasharray="5 4"
                      className="pointer-events-none"
                    />
                  )}
                  {ionGroups.map((grp) => {
                    const members = effectiveNodes.filter((n) => grp.atomIds.includes(n.id));
                    if (members.length < 2) return null;
                    const padX = viewMode !== 'ctct' ? 40 : 32;
                    const padY = viewMode !== 'ctct' ? 40 : 32;
                    const minX = Math.min(...members.map((n) => n.x)) - padX;
                    const maxX = Math.max(...members.map((n) => n.x)) + padX;
                    const minY = Math.min(...members.map((n) => n.y)) - padY;
                    const maxY = Math.max(...members.map((n) => n.y)) + padY;
                    const arm = 10;
                    const chargeLabel = formatDisplayCharge(grp.charge);
                    const isPosGrp = String(grp.charge || '').startsWith('+');
                    const showCharge = Boolean(grp.charge && chargeLabel);
                    const isGrpSel = activeIonGroup?.id === grp.id;
                    const grpVal = ionValidationById.get(grp.id);
                    const bracketStroke = grpVal?.ok
                      ? '#059669'
                      : isGrpSel
                      ? '#E84A27'
                      : grpVal
                      ? '#D97706'
                      : '#1B263B';
                    const leftPath = `M ${minX + arm} ${minY} L ${minX} ${minY} L ${minX} ${maxY} L ${minX + arm} ${maxY}`;
                    const rightPath = `M ${maxX - arm} ${minY} L ${maxX} ${minY} L ${maxX} ${maxY} L ${maxX - arm} ${maxY}`;
                    return (
                      <g key={grp.id} data-testid="lewis-ion-group-svg">
                        <path
                          d={leftPath}
                          fill="none"
                          stroke={bracketStroke}
                          strokeWidth={isGrpSel ? 2.8 : 2.4}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="pointer-events-none"
                        />
                        <path
                          data-testid="lewis-ion-group-handle-left"
                          d={leftPath}
                          fill="none"
                          stroke="transparent"
                          strokeWidth={16}
                          className={tool === 'e1' || tool === 'e2' ? 'pointer-events-none' : 'cursor-move'}
                          onPointerDown={(e) => {
                            if (tool === 'e1' || tool === 'e2') return;
                            startMoveIonGroupBracket(e, grp);
                          }}
                        />
                        <path
                          d={rightPath}
                          fill="none"
                          stroke={bracketStroke}
                          strokeWidth={isGrpSel ? 2.8 : 2.4}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="pointer-events-none"
                        />
                        <path
                          data-testid="lewis-ion-group-handle-right"
                          d={rightPath}
                          fill="none"
                          stroke="transparent"
                          strokeWidth={16}
                          className={tool === 'e1' || tool === 'e2' ? 'pointer-events-none' : 'cursor-move'}
                          onPointerDown={(e) => {
                            if (tool === 'e1' || tool === 'e2') return;
                            startMoveIonGroupBracket(e, grp);
                          }}
                        />
                        {showCharge && (
                          <text
                            data-testid="lewis-ion-group-charge"
                            x={maxX + 8}
                            y={minY + 12}
                            textAnchor="start"
                            fontSize="22"
                            fontWeight="800"
                            fill={isPosGrp ? '#E84A27' : '#2563EB'}
                            paintOrder="stroke"
                            stroke="#FFFFFF"
                            strokeWidth={4}
                            strokeLinejoin="round"
                            className={tool === 'e1' || tool === 'e2' ? 'pointer-events-none' : 'cursor-move'}
                            onPointerDown={(e) => {
                              if (tool === 'e1' || tool === 'e2') return;
                              startMoveIonGroupBracket(e, grp);
                            }}
                          >
                            {chargeLabel}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </svg>
              </div>
                {selectedNode && selectedQuota && (
                  <div
                    onPointerDown={(e) => e.stopPropagation()}
                    data-testid="lewis-selected-atom-bar" className="bg-[#1B263B] text-white rounded-xl px-3 py-2 flex flex-wrap items-center gap-2 shadow-sm text-xs"
                  >
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold font-mono text-amber-300 text-sm">{selectedNode.el}</span>
                      {ATOM_LIMITS[selectedNode.el]?.ionicMetal ? (
                        <span className="px-2 py-0.5 rounded-lg font-semibold bg-amber-500/25 text-amber-200 border border-amber-400/40">
                          Kim loại tạo Ion ({ATOM_LIMITS[selectedNode.el]?.ionCharge})
                        </span>
                      ) : (
                        <>
                          <span
                            className={`px-2 py-0.5 rounded-lg font-semibold font-mono ${
                              selectedQuota.remainingNormal > 0
                                ? 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/40'
                                : 'bg-slate-700 text-slate-200'
                            }`}
                          >
                            LK góp chung: {selectedQuota.remainingNormal}/{selectedQuota.maxNormal}
                          </span>
                          {selectedQuota.maxDativeOut > 0 && selectedQuota.dativeIn === 0 && (
                            <span
                              className={`px-2 py-0.5 rounded-lg font-semibold font-mono ${
                                selectedQuota.remainingDativeOut > 0
                                  ? 'bg-amber-500/25 text-amber-200 border border-amber-400/40'
                                  : 'bg-slate-700 text-slate-300'
                              }`}
                            >
                              Cho–nhận (→): {selectedQuota.remainingDativeOut}/{selectedQuota.maxDativeOut}
                            </span>
                          )}
                        </>
                      )}
                    </div>

                    {viewMode !== 'ctct' && (
                      <>
                        <span className="text-slate-500 hidden sm:inline">|</span>
                        <div className="flex items-center gap-1">
                          <span className="text-slate-200 font-semibold font-mono">
                            {selectedNode.loneE}e tự do{effectiveAutoLoneE ? ' (Auto)' : ''}:
                          </span>
                          {(!effectiveAutoLoneE || hasIonContext) && (
                            <>
                              <button type="button" onClick={() => adjustLoneE(selectedNode.id, 1)} className="bg-white/15 hover:bg-white/25 px-2 py-0.5 rounded-lg font-bold font-mono cursor-pointer">
                                +1e
                              </button>
                              <button type="button" onClick={() => adjustLoneE(selectedNode.id, -1)} className="bg-white/15 hover:bg-white/25 px-2 py-0.5 rounded-lg font-bold font-mono cursor-pointer">
                                -1e
                              </button>
                              <button type="button" onClick={() => adjustLoneE(selectedNode.id, 2)} className="bg-white/15 hover:bg-white/25 px-2 py-0.5 rounded-lg font-bold font-mono cursor-pointer">
                                +2e
                              </button>
                            </>
                          )}
                        </div>
                      </>
                    )}

                  </div>
                )}

              <CanvasClusterActionBar cluster={lewisCluster} hasSingleNode={selected?.kind === 'node'} />

              {viewMode !== 'ctct' && ionGroupValidations.length > 0 && (
                <div data-testid="lewis-ion-validation-banner" className="space-y-1.5">
                  {ionGroupValidations.map((val) => {
                    const fcSumText = formatUnicodeSigned(val.fcSum);
                    const fcDetail = val.atomChecks
                      .map((a) => `${a.el}(${formatUnicodeSigned(a.fc)})`)
                      .join(' · ');
                    return (
                      <div
                        key={val.id}
                        data-testid={`lewis-ion-val-${val.ok ? 'ok' : 'warn'}`}
                        className={`rounded-xl px-3.5 py-2.5 border text-xs leading-relaxed flex flex-col gap-1 ${
                          val.ok
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                            : 'bg-amber-50 border-amber-300 text-amber-950'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-bold font-mono text-xs sm:text-sm">
                            {val.ok ? '✓' : '⚠'} Khung ion {val.formulaLabel}: {val.eDrawn}/{val.eRequired} e⁻
                          </span>
                          <span className="font-mono text-[13px] font-semibold opacity-85">
                            ΣFC = {fcSumText} {val.fcMatchesCharge ? '=' : '≠'} q ({val.chargeDisplay})
                          </span>
                        </div>
                        {val.ok ? (
                          <div className="font-semibold">
                            {val.electronMessage} Toàn bộ nguyên tử trong khung đạt quy tắc Octet.
                          </div>
                        ) : (
                          <ul className="list-disc pl-4 space-y-0.5 font-semibold">
                            {val.warnings.map((w, wi) => (
                              <li key={wi}>{w}</li>
                            ))}
                          </ul>
                        )}
                        {showFC && val.atomChecks.length > 0 && (
                          <div className="text-[13px] font-mono text-slate-700 pt-0.5 border-t border-black/10">
                            Điện tích hình thức (FC): {fcDetail}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              <StudentStickyActionBar isStudentView={isStudentView} className="flex flex-wrap items-center gap-2">
                <Button
                  variant={feedback?.ok ? 'secondary' : 'primary'}
                  size="md"
                  data-testid="lewis-check-btn"
                  onClick={handleCheck}
                  leftIcon={<Check className="w-4 h-4" />}
                >
                  Kiểm tra
                </Button>
                <button
                  type="button"
                  onClick={() => {
                    if (!history.length) return;
                    const l = history[history.length - 1];
                    setNodes(l.nodes);
                    setEdges(l.edges);
                    setIonGroups(l.ionGroups || []);
                    setHistory((h) => h.slice(0, -1));
                  }}
                  disabled={!history.length}
                  className="bg-white hover:bg-slate-50 disabled:bg-slate-100 disabled:hover:bg-slate-100 disabled:text-slate-500 disabled:cursor-not-allowed text-slate-700 font-semibold text-xs sm:text-sm px-3.5 py-2 rounded-xl border border-slate-200 cursor-pointer flex items-center gap-1.5"
                >
                  <RotateCcw className="w-4 h-4" /> Hoàn tác
                </button>
                <button
                  type="button"
                  onClick={deleteSelected}
                  disabled={!selected}
                  title="Phím tắt: Delete hoặc Backspace"
                  className="bg-white hover:bg-slate-50 disabled:bg-slate-100 disabled:hover:bg-slate-100 disabled:text-slate-500 disabled:cursor-not-allowed text-slate-700 font-semibold text-xs sm:text-sm px-3.5 py-2 rounded-xl border border-slate-200 cursor-pointer flex items-center gap-1.5"
                >
                  <Trash2 className="w-4 h-4" /> Xóa chọn (Del)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!selectedEdge || (selectedEdge.type !== 'dative' && selectedEdge.type !== 'double_dative')) return;
                    if (effectiveEnforceQuota) {
                      const otherEdges = edges.filter((e) => e.id !== selectedEdge.id);
                      const newFrom = nodes.find((n) => n.id === selectedEdge.to);
                      const newTo = nodes.find((n) => n.id === selectedEdge.from);
                      const chk = validateBondQuota(newFrom, newTo, selectedEdge.type, otherEdges, allowMetalBridge, nodes);
                      if (!chk.ok) {
                        playSound('wrong', soundEnabled);
                        setFeedback({ ok: false, msg: `Không thể đổi chiều →: ${chk.reason}` });
                        return;
                      }
                    }
                    pushHistory(nodes, edges);
                    setEdges((p) =>
                      p.map((e) => (e.id === selectedEdge.id ? { ...e, from: e.to, to: e.from } : e)),
                    );
                    setFeedback(null);
                  }}
                  disabled={!selectedEdge || (selectedEdge.type !== 'dative' && selectedEdge.type !== 'double_dative')}
                  className="bg-white hover:bg-slate-50 disabled:bg-slate-100 disabled:hover:bg-slate-100 disabled:text-slate-500 disabled:cursor-not-allowed text-slate-700 font-semibold text-xs sm:text-sm px-3.5 py-2 rounded-xl border border-slate-200 cursor-pointer flex items-center gap-1.5"
                >
                  <ArrowLeftRight className="w-4 h-4" /> Đổi chiều →
                </button>
                {isSandbox && (
                  <button
                    type="button"
                    data-testid="lewis-sandbox-reset-btn"
                    onClick={() => buildSandboxScaffold(sandboxActiveFormula)}
                    className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs sm:text-sm px-3.5 py-2 rounded-xl border border-slate-200 cursor-pointer flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-4 h-4" /> Làm lại
                  </button>
                )}
                <div className="ml-auto flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      pushHistory(nodes, edges, ionGroups);
                      setNodes([]);
                      setEdges([]);
                      setIonGroups([]);
                      setSelected(null);
                      setPendingFrom(null);
                      setPlacePos(null);
                      setFeedback(null);
                      setIsAnswerShown(false);
                    }}
                    className="bg-white hover:bg-red-50 text-red-700 font-semibold text-xs sm:text-sm px-3.5 py-2 rounded-xl border border-slate-200 hover:border-red-200 cursor-pointer"
                  >
                    Xóa hết
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowHint((h) => !h)}
                    className={`font-semibold text-xs sm:text-sm px-4 py-2 rounded-xl border cursor-pointer flex items-center gap-1.5 transition ${
                      showHint
                        ? 'bg-[#1B263B] text-white border-[#1B263B] font-bold'
                        : 'bg-amber-50 text-amber-900 border-amber-200 hover:bg-amber-100'
                    }`}
                  >
                    <HelpCircle className="w-4 h-4" /> Gợi ý
                  </button>
                </div>
              </StudentStickyActionBar>

              {!isSandbox && (
                <ThanhCau
                  index={safeMolIdx}
                  total={filteredItems.length}
                  statuses={baiLam.statuses}
                  onChangeIndex={switchMol}
                  canRedo={Boolean(feedback || nodes.length > 0)}
                  onRedo={handleRedoCurrentMol}
                  soundEnabled={soundEnabled}
                  disabledKeyboard
                />
              )}

              {feedback && (
                <FeedbackBanner
                  tone={feedback.ok ? 'ok' : 'bad'}
                  testId="lewis-feedback"
                  title={feedback.ok ? `✓ Đúng — ${feedback.msg}` : `✗ Sai — ${feedback.msg}`}
                />
              )}
              {feedback?.ok && effectiveNodes.length > 0 && (
                <LewisBeforeAfterBox
                  mol={effectiveMol}
                  nodes={effectiveNodes}
                  edges={edges}
                  saltMode={saltMode}
                />
              )}
              {showHint && (
                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3.5 text-sm text-amber-950">
                  <div className="font-bold text-amber-900 mb-1">Gợi ý ({effectiveMol.formula}):</div>
                  {renderHintSteps(effectiveMol.stepByStepHint)}
                </div>
              )}

              {isSandbox && sandboxFcTable && sandboxFcTable.length > 0 && (
                <div
                  data-testid="lewis-sandbox-fc-table"
                  className="bg-white border border-slate-200 rounded-2xl p-3.5 overflow-x-auto space-y-2"
                >
                  <div className="text-xs font-bold text-[#1B263B]">
                    Bảng Điện tích hình thức (FC = V − e tự do − Bậc liên kết)
                  </div>
                  <table className="w-full text-xs text-left border-collapse font-mono tabular-nums">
                    <thead>
                      <tr className="bg-slate-100 text-slate-700 font-bold">
                        <th className="px-2.5 py-1.5 rounded-l-lg">Nguyên tử</th>
                        <th className="px-2.5 py-1.5">Lớp vỏ (e)</th>
                        <th className="px-2.5 py-1.5">e tự do</th>
                        <th className="px-2.5 py-1.5">Bậc LK</th>
                        <th className="px-2.5 py-1.5 rounded-r-lg">FC</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sandboxFcTable.map((row) => (
                        <tr key={row.id} className="border-t border-slate-100 font-semibold text-[#1B263B]">
                          <td className="px-2.5 py-1.5 font-bold">{row.el}</td>
                          <td className="px-2.5 py-1.5">{row.shellE}e</td>
                          <td className="px-2.5 py-1.5">{row.loneE}</td>
                          <td className="px-2.5 py-1.5">{row.bondOrderSum}</td>
                          <td className={`px-2.5 py-1.5 font-bold ${row.fc === 0 ? 'text-emerald-700' : row.fc > 0 ? 'text-amber-700' : 'text-red-700'}`}>
                            {row.fc > 0 ? `+${row.fc}` : row.fc}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Thẻ Tổng kết ghi vở – Bản chất liên kết (mặc định thu gọn 1 dòng; học sinh chỉ thấy khi làm đúng) */}
              {!isSandbox && mol && duocXemDapAn({ laGiaoVien: !isStudentView, daDung: Boolean(feedback?.ok) }) && (
                <LewisNotebookCard
                  mol={mol}
                  autoExpand={Boolean(feedback?.ok || isAnswerShown)}
                  hidden={false}
                />
              )}
            </div>
          </div>

              <QuickGuideCard
                steps={[
                  '3 chế độ đúng chuẩn SGK Hóa 10 KNTT: (1) Công thức electron, (2) Công thức Lewis (hiện gạch liên kết + chấm e tự do), (3) Công thức cấu tạo CTCT (chỉ hiện khung liên kết, tự ẩn e tự do).',
                  'Liên kết Ion (⚡): vẽ bằng 2 đường tia điện tĩnh điện đan xen kèm cực + / − (tuyệt đối không dùng nét đứt để tránh nhầm liên kết hydrogen). Với muối gốc acid (CaCO₃, Al₂(SO₄)₃...), nối tia điện ⚡ giữa cation kim loại và O⁻ của gốc acid.',
                  'Bài CO chuẩn SGK: vẽ 1 nối đôi (=) rồi chọn Cho–nhận (→) kéo từ O sang C (O→C); hệ thống chấm đúng cả dạng C=O + O→C lẫn :C⁻≡O⁺:.',
                  `Lọc nhanh ${filterCounts.all} chất không trùng lặp theo 4 nhóm: LK đơn (${filterCounts.single}), LK đôi & ba (${filterCounts.multiple}), LK cho–nhận (${filterCounts.dative}), LK ion & Muối (${filterCounts.ionic}) kèm thẻ Tổng kết ghi vở ngoặc vuông ở cuối trang.`,
                ]}
              />
            </>
          )}
        </>
      )}
    </div>
  );
}
