import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  RotateCcw, Trash2, Check, HelpCircle, ArrowRight, ArrowLeftRight,
  Eye, AlertTriangle, CheckCircle2, MousePointer2, Layers, Sparkles,
} from '../Icons';
import { TeacherPanel, EmptyFilterState, GameHUD, QuickGuideCard } from '../SharedUI';
import BondComparisonPanel from './BondComparisonPanel';
import {
  playSound, getBondOrder, countBondStats, findClosestAtomPair,
  useGameTimer, getChapterLabel, renderHintSteps,
} from '../../utils/helpers';
import { ELEMENT_META, CHARGE_CHIPS } from '../../data/constants';

// Chuẩn hóa hạn mức theo cấu hình electron lớp ngoài cùng:
// normal: số liên kết góp chung tối đa (số e độc thân tạo Octet/Duet)
// dativeOut: số cặp e tự do có thể dùng để CHO trong liên kết cho–nhận (→)
const ATOM_LIMITS = {
  H:  { normal: 1, dativeOut: 0 },
  C:  { normal: 4, dativeOut: 0 },
  N:  { normal: 3, dativeOut: 1 }, // 2s² 2p³ -> 3e độc thân, 1 cặp tự do
  O:  { normal: 2, dativeOut: 2 }, // 2s² 2p⁴ -> 2e độc thân, 2 cặp tự do
  F:  { normal: 1, dativeOut: 3 }, // 2s² 2p⁵ -> 1e độc thân, 3 cặp tự do
  Na: { normal: 0, dativeOut: 0, ionicMetal: true }, // Kim loại kiềm -> nhường 1e tạo Na⁺
  Mg: { normal: 0, dativeOut: 0, ionicMetal: true }, // Kim loại kiềm thổ -> nhường 2e tạo Mg²⁺
  Al: { normal: 3, dativeOut: 0 },
  P:  { normal: 3, dativeOut: 1 }, // 3s² 3p³ -> 3e độc thân, 1 cặp tự do
  S:  { normal: 2, dativeOut: 2 }, // 3s² 3p⁴ -> 2e độc thân, 2 cặp tự do
  Cl: { normal: 1, dativeOut: 3 }, // 3s² 3p⁵ -> 1e độc thân, 3 cặp tự do
};

function parseCharge(chargeStr) {
  if (!chargeStr) return 0;
  const n = parseInt(chargeStr, 10);
  return Number.isNaN(n) ? 0 : n;
}

// Tính hạn mức liên kết góp chung & cho–nhận còn lại của 1 nguyên tử
function getAtomQuota(node, edgeList) {
  const baseValence = ELEMENT_META[node.el]?.valence || 0;
  const chargeNum = parseCharge(node.charge);
  const effectiveValence = Math.max(0, baseValence - chargeNum);
  const lim = ATOM_LIMITS[node.el] || { normal: 4, dativeOut: 0 };

  let normalUsed = 0;
  let dativeOut = 0;
  let dativeIn = 0;

  edgeList.forEach(e => {
    if (e.from !== node.id && e.to !== node.id) return;
    if (e.type === 'dative') {
      if (e.from === node.id) dativeOut += 1;
      else dativeIn += 1;
    } else {
      normalUsed += getBondOrder(e.type);
    }
  });

  // Nếu là ion đã đạt cấu hình bền khí hiếm (như Na⁺, Mg²⁺: 0e; hoặc Cl⁻, F⁻, O²⁻: 8e) -> không cần nối CHT
  if (chargeNum !== 0 && edgeList.every(e => e.from !== node.id && e.to !== node.id)) {
    if (effectiveValence === 0 || effectiveValence === 8) {
      return {
        valence: effectiveValence,
        maxNormal: 0,
        maxDativeOut: 0,
        normalUsed: 0,
        dativeOut: 0,
        dativeIn: 0,
        remainingNormal: 0,
        freeValenceE: effectiveValence,
        remainingDativeOut: 0,
      };
    }
  }

  // Trường hợp đặc biệt CO (:C≡O:): liên kết ba giữa C và O gồm 2 LK góp chung + 1 cho–nhận O→C
  const isCOBond = edgeList.some(e => e.type === 'triple' && (e.from === node.id || e.to === node.id)) && (node.el === 'C' || node.el === 'O');
  if (isCOBond) {
    const freeE = node.el === 'C' ? 2 : 2;
    return {
      valence: effectiveValence,
      maxNormal: lim.normal,
      maxDativeOut: lim.dativeOut,
      normalUsed: 3,
      dativeOut: node.el === 'O' ? 1 : 0,
      dativeIn: node.el === 'C' ? 1 : 0,
      remainingNormal: 0,
      freeValenceE: freeE,
      remainingDativeOut: 0,
    };
  }

  const acceptorCost = node.el === 'H' ? dativeIn : dativeIn * 2;
  const remainingNormal = Math.max(0, lim.normal - normalUsed - acceptorCost);
  const freeValenceE = Math.max(0, effectiveValence - normalUsed - dativeOut * 2);
  const remainingDativeOut = dativeIn > 0
    ? 0
    : Math.min(Math.max(0, lim.dativeOut - dativeOut), Math.floor(freeValenceE / 2));

  return {
    valence: effectiveValence,
    maxNormal: lim.normal,
    maxDativeOut: lim.dativeOut,
    normalUsed,
    dativeOut,
    dativeIn,
    remainingNormal,
    freeValenceE,
    remainingDativeOut,
  };
}

// Kiểm tra có được phép tạo/đổi liên kết (fromNode -> toNode, bondType) không
function validateBondQuota(fromNode, toNode, bondType, otherEdges) {
  if (!fromNode || !toNode) return { ok: false, reason: 'Thiếu nguyên tử để nối liên kết.' };
  if (ATOM_LIMITS[fromNode.el]?.ionicMetal || ATOM_LIMITS[toNode.el]?.ionicMetal) {
    return {
      ok: false,
      reason: `Kim loại ${ATOM_LIMITS[fromNode.el]?.ionicMetal ? fromNode.el : toNode.el} tạo LIÊN KẾT ION (nhường hẳn e), KHÔNG vẽ gạch nối cộng hóa trị! Hãy bấm chọn nguyên tử để gắn điện tích (+ / −).`,
    };
  }

  const qFrom = getAtomQuota(fromNode, otherEdges);
  const qTo = getAtomQuota(toNode, otherEdges);

  // Cho phép trường hợp kinh điển C≡O (2 góp chung + 1 cho–nhận O→C)
  if (bondType === 'triple') {
    const pairEls = [fromNode.el, toNode.el].sort().join('-');
    if (pairEls === 'C-O' && otherEdges.every(e => e.from !== fromNode.id && e.to !== fromNode.id && e.from !== toNode.id && e.to !== toNode.id)) {
      return { ok: true };
    }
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
  if (qFrom.remainingNormal < order) {
    const dativeHint = qFrom.remainingDativeOut > 0
      ? ` Nhưng ${fromNode.el} vẫn còn ${qFrom.remainingDativeOut} cặp e tự do — hãy dùng công cụ Cho–nhận (→)!`
      : ' Không thể tạo thêm liên kết!';
    return {
      ok: false,
      reason: `Nguyên tử ${fromNode.el} vượt hạn mức góp chung (còn ${qFrom.remainingNormal}/${qFrom.maxNormal} LK).${dativeHint}`,
    };
  }
  if (qTo.remainingNormal < order) {
    const dativeHint = qTo.remainingDativeOut > 0
      ? ` Nhưng ${toNode.el} vẫn còn ${qTo.remainingDativeOut} cặp e tự do — có thể dùng công cụ Cho–nhận (→)!`
      : ' Không thể tạo thêm liên kết!';
    return {
      ok: false,
      reason: `Nguyên tử ${toNode.el} vượt hạn mức góp chung (còn ${qTo.remainingNormal}/${qTo.maxNormal} LK).${dativeHint}`,
    };
  }

  return { ok: true };
}

// Tính các góc đặt e tự do sao cho KHÔNG bao giờ bị các đường liên kết đè khuất
function computeSmartLoneAngles(node, allNodes, edgeList, slotCount) {
  if (slotCount <= 0) return [];
  const bondAngles = edgeList
    .filter(e => e.from === node.id || e.to === node.id)
    .map(e => {
      const other = allNodes.find(n => n.id === (e.from === node.id ? e.to : e.from));
      if (!other) return null;
      return Math.atan2(other.y - node.y, other.x - node.x);
    })
    .filter(a => a !== null)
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

/* ---------- GAME 1: CÔNG THỨC LEWIS, ION & SO SÁNH LIÊN KẾT ---------- */
export default function LewisGame({ items, onScore, soundEnabled, teacherMode, globalStreak, onResetFilter }) {
  const [sectionTab, setSectionTab] = useState('draw'); // 'draw' | 'compare'
  const [compareSubTab, setCompareSubTab] = useState('types'); // 'types' | 'mgo' | 'boiling' | 'practice'
  const [molIdx, setMolIdx] = useState(0);
  useEffect(() => { setMolIdx(0); }, [items.length]);

  const mol = items[molIdx % Math.max(1, items.length)];
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  const [history, setHistory] = useState([]);
  const [viewMode, setViewMode] = useState('lewis');
  const [saltMode, setSaltMode] = useState('ion');
  const [showConfig, setShowConfig] = useState(false);
  const [showFC, setShowFC] = useState(false);
  const [enforceQuota, setEnforceQuota] = useState(true);
  const [autoLoneE, setAutoLoneE] = useState(Boolean(teacherMode));
  const [tool, setTool] = useState('select');
  const [pendingFrom, setPendingFrom] = useState(null);
  const [selected, setSelected] = useState(null);
  const [draggingNode, setDraggingNode] = useState(null);
  const [placePos, setPlacePos] = useState(null);
  const [dragToolPreview, setDragToolPreview] = useState(null);
  const [localScore, setLocalScore] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const [showHint, setShowHint] = useState(false);

  const timer = useGameTimer(300);
  const { setRunning: setTimerRunning } = timer;
  const isTheoryMode = sectionTab === 'compare' && compareSubTab !== 'practice';

  useEffect(() => {
    setTimerRunning(!isTheoryMode);
  }, [isTheoryMode, setTimerRunning]);

  const handleCompareScore = useCallback((pts, isCorrect) => {
    if (isCorrect) setLocalScore(s => s + pts);
    onScore(pts, isCorrect);
  }, [onScore]);

  const canvasRef = useRef(null);

  useEffect(() => {
    setAutoLoneE(Boolean(teacherMode));
  }, [teacherMode]);

  const pushHistory = useCallback((n, e) => {
    setHistory(prev => [...prev.slice(-20), { nodes: n, edges: e }]);
  }, []);

  const effectiveNodes = useMemo(() => {
    if (!autoLoneE) return nodes;
    return nodes.map(n => ({ ...n, loneE: getAtomQuota(n, edges).freeValenceE }));
  }, [nodes, edges, autoLoneE]);

  const deleteSelected = useCallback(() => {
    if (!selected) return;
    pushHistory(nodes, edges);
    if (selected.kind === 'node') {
      setNodes(p => p.filter(n => n.id !== selected.id));
      setEdges(p => p.filter(e => e.from !== selected.id && e.to !== selected.id));
    } else {
      setEdges(p => p.filter(e => e.id !== selected.id));
    }
    setSelected(null);
    setPendingFrom(null);
    setFeedback(null);
    playSound('click', soundEnabled);
  }, [selected, nodes, edges, pushHistory, soundEnabled]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (sectionTab !== 'draw') return;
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

  const switchMol = (idx) => {
    setMolIdx(idx); setNodes([]); setEdges([]); setHistory([]);
    setSelected(null); setPendingFrom(null); setPlacePos(null);
    setFeedback(null); setShowHint(false);
  };

  if (!mol) return <EmptyFilterState onReset={onResetFilter} />;

  const loadSample = (overrideSaltMode) => {
    pushHistory(nodes, edges);
    const mode = overrideSaltMode || saltMode;
    const s = mol.isSalt ? mol.sample(mode) : mol.sample();
    setNodes(s.nodes); setEdges(s.edges); setPlacePos(null);
    const st = countBondStats(s.edges);
    setFeedback({
      ok: true,
      msg: mol.isSalt
        ? `Đang hiển thị Al₂(SO₄)₃ chế độ "${mode === 'ion' ? 'Bản chất Ion' : 'CTCT Octet (S→O)'}" — ${st.sigma}σ, ${st.pi}π, ${st.dative} cho–nhận (→).`
        : mol.isIonic
        ? `Đã hiện đáp án mẫu hợp chất ION ${mol.formula} (không có gạch nối cộng hóa trị).`
        : `Đã hiện đáp án mẫu ${mol.formula} (${st.sigma}σ, ${st.pi}π, ${st.dative} mũi tên →).`,
    });
    playSound('snap', soundEnabled);
  };

  const addAtom = (el, xO, yO) => {
    playSound('click', soundEnabled);
    pushHistory(nodes, edges);
    const rect = canvasRef.current?.getBoundingClientRect();
    const w = rect?.width || 560, h = rect?.height || 390;
    const angle = (nodes.length * 1.15) % (Math.PI * 2);
    const r = nodes.length === 0 ? 0 : 75 + (nodes.length % 2) * 28;
    const targetX = xO ?? placePos?.x ?? (w / 2 + Math.cos(angle) * r);
    const targetY = yO ?? placePos?.y ?? (h / 2 + Math.sin(angle) * r);
    const x = Math.max(40, Math.min(w - 40, targetX));
    const y = Math.max(40, Math.min(h - 40, targetY));
    const nn = { id: `n_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`, el, x, y, loneE: 0, charge: '' };
    setNodes(p => [...p, nn]);
    setSelected({ kind: 'node', id: nn.id });
    setPlacePos(null);
    setFeedback(null);
  };

  const upsertEdge = (fromId, toId, type) => {
    const ex = edges.find(ed => (ed.from === fromId && ed.to === toId) || (ed.to === fromId && ed.from === toId));
    const otherEdges = edges.filter(ed => ed.id !== ex?.id);
    const fromNode = nodes.find(n => n.id === fromId);
    const toNode = nodes.find(n => n.id === toId);

    if (enforceQuota) {
      const check = validateBondQuota(fromNode, toNode, type, otherEdges);
      if (!check.ok) {
        playSound('wrong', soundEnabled);
        setFeedback({ ok: false, msg: check.reason });
        return false;
      }
    }

    pushHistory(nodes, edges);
    let nextEdges;
    if (ex) {
      nextEdges = edges.map(ed => ed.id === ex.id ? { ...ed, from: fromId, to: toId, type } : ed);
      setEdges(nextEdges);
      setSelected({ kind: 'edge', id: ex.id });
    } else {
      const ne = { id: `e_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`, from: fromId, to: toId, type };
      nextEdges = [...edges, ne];
      setEdges(nextEdges);
      setSelected({ kind: 'edge', id: ne.id });
    }

    if (enforceQuota) {
      setNodes(prev => prev.map(n => {
        if (n.id !== fromId && n.id !== toId) return n;
        const q = getAtomQuota(n, nextEdges);
        return n.loneE > q.freeValenceE ? { ...n, loneE: q.freeValenceE } : n;
      }));
    }

    playSound('snap', soundEnabled);
    setFeedback(null);
    return true;
  };

  const adjustLoneE = (nodeId, delta) => {
    if (autoLoneE) {
      setFeedback({
        ok: false,
        msg: 'Đang bật "Auto e tự do" (tự hiển thị & trừ e tự do theo liên kết). Tắt nút này nếu muốn tự chấm e thủ công!',
      });
      return;
    }
    const target = nodes.find(n => n.id === nodeId);
    if (!target) return;
    if (enforceQuota && delta > 0) {
      const q = getAtomQuota(target, edges);
      if (target.loneE + delta > q.freeValenceE) {
        playSound('wrong', soundEnabled);
        setFeedback({
          ok: false,
          msg: `Nguyên tử ${target.el} chỉ còn tối đa ${q.freeValenceE}e tự do chưa liên kết!`,
        });
        return;
      }
    }
    playSound('click', soundEnabled);
    pushHistory(nodes, edges);
    setNodes(p => p.map(n => n.id === nodeId ? { ...n, loneE: Math.max(0, Math.min(8, n.loneE + delta)) } : n));
    setFeedback(null);
  };

  const handleNodePointerDown = (e, node) => {
    e.stopPropagation();
    if (e.button === 2) return;
    setPlacePos(null);
    if (tool === 'e1') return adjustLoneE(node.id, 1);
    if (tool === 'e2') return adjustLoneE(node.id, 2);
    if (['single', 'double', 'triple', 'dative'].includes(tool)) {
      if (!pendingFrom) {
        if (enforceQuota) {
          if (ATOM_LIMITS[node.el]?.ionicMetal) {
            playSound('wrong', soundEnabled);
            setSelected({ kind: 'node', id: node.id });
            setFeedback({ ok: false, msg: `Kim loại ${node.el} tạo LIÊN KẾT ION, không nối gạch cộng hóa trị! Hãy gắn điện tích (+).` });
            return;
          }
          const q = getAtomQuota(node, edges);
          if (tool === 'dative' && q.remainingDativeOut < 1) {
            playSound('wrong', soundEnabled);
            setSelected({ kind: 'node', id: node.id });
            setFeedback({
              ok: false,
              msg: `Nguyên tử ${node.el} đã hết cặp e tự do để làm nguyên tử CHO (tối đa ${q.maxDativeOut} mũi tên →)!`,
            });
            return;
          }
          // Cho phép bấm O đầu tiên khi đang vẽ nối ba C≡O
          const allowCOStart = tool === 'triple' && node.el === 'O' && q.remainingNormal >= 2;
          if (tool !== 'dative' && !allowCOStart && q.remainingNormal < getBondOrder(tool)) {
            playSound('wrong', soundEnabled);
            setSelected({ kind: 'node', id: node.id });
            const hint = q.remainingDativeOut > 0
              ? ` Còn ${q.remainingDativeOut} cặp e tự do — hãy chọn công cụ Cho–nhận (→)!`
              : ' Đã khóa liên kết thêm.';
            setFeedback({
              ok: false,
              msg: `Nguyên tử ${node.el} chỉ còn ${q.remainingNormal}/${q.maxNormal} hạn mức liên kết góp chung.${hint}`,
            });
            return;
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
    setSelected({ kind: 'node', id: node.id });
    const rect = canvasRef.current?.getBoundingClientRect();
    if (rect) {
      setDraggingNode({
        id: node.id,
        offsetX: e.clientX - rect.left - node.x,
        offsetY: e.clientY - rect.top - node.y,
      });
    }
  };

  const bondStats = countBondStats(edges);
  const placedElectrons =
    edges.reduce((s, e) => s + getBondOrder(e.type) * 2, 0) +
    effectiveNodes.reduce((s, n) => s + n.loneE, 0);

  const calcFormalCharge = (node) =>
    (ELEMENT_META[node.el]?.valence || 0) -
    node.loneE -
    edges.reduce((s, e) => (e.from === node.id || e.to === node.id ? s + getBondOrder(e.type) : s), 0);

  const handleCheck = () => {
    const counts = {};
    effectiveNodes.forEach(n => { counts[n.el] = (counts[n.el] || 0) + 1; });
    const reqKeys = Object.keys(mol.atoms);
    if (reqKeys.length !== Object.keys(counts).length || !reqKeys.every(k => counts[k] === mol.atoms[k])) {
      playSound('wrong', soundEnabled);
      return setFeedback({
        ok: false,
        msg: `Số nguyên tử chưa khớp! ${mol.formula} cần: ${reqKeys.map(k => `${mol.atoms[k]} ${k}`).join(', ')}.`,
      });
    }
    const label = mol.validate(effectiveNodes, edges);
    if (label) {
      playSound('correct', soundEnabled); setLocalScore(s => s + 20); onScore(20, true);
      setFeedback({ ok: true, msg: `Chính xác! ${label}. (+20 điểm)` });
    } else {
      playSound('wrong', soundEnabled); onScore(0, false);
      setFeedback({
        ok: false,
        msg: mol.isIonic
          ? `Chưa đúng hợp chất Ion ${mol.formula}! Hãy đặt các nguyên tử tách rời (không gạch nối), gắn đúng điện tích (+/–) và đủ 8e trên anion.`
          : placedElectrons !== mol.totalValence
          ? `Tổng e hiện tại là ${placedElectrons}e (cần ${mol.totalValence}e). Hãy điền đủ e tự do quanh các nguyên tử!`
          : `Đủ ${mol.totalValence}e nhưng cách nối liên kết (hoặc chiều →) chưa chuẩn.`,
      });
    }
  };

  const renderLoneElectrons = (node) => {
    if (!node.loneE || node.loneE <= 0) return null;
    const color = ELEMENT_META[node.el]?.hex || '#1B263B';
    const slotCount = Math.ceil(node.loneE / 2);
    const angles = computeSmartLoneAngles(node, effectiveNodes, edges, slotCount);
    const els = [];
    let rem = node.loneE;

    for (let slot = 0; slot < angles.length && rem > 0; slot++) {
      const count = rem >= 2 ? 2 : 1;
      const a = angles[slot];
      const cx = node.x + Math.cos(a) * 29.5;
      const cy = node.y + Math.sin(a) * 29.5;
      if (count === 1) {
        els.push(
          <circle key={`${node.id}_${slot}`} cx={cx} cy={cy} r={3.9} fill={color} stroke="#fff" strokeWidth={1.1} />
        );
      } else {
        const px = -Math.sin(a) * 4.8;
        const py = Math.cos(a) * 4.8;
        els.push(
          <g key={`${node.id}_${slot}`}>
            <circle cx={cx + px} cy={cy + py} r={3.6} fill={color} stroke="#fff" strokeWidth={1} />
            <circle cx={cx - px} cy={cy - py} r={3.6} fill={color} stroke="#fff" strokeWidth={1} />
          </g>
        );
      }
      rem -= count;
    }
    return els;
  };

  const renderEdge = (edge) => {
    const n1 = effectiveNodes.find(n => n.id === edge.from);
    const n2 = effectiveNodes.find(n => n.id === edge.to);
    if (!n1 || !n2) return null;
    const dx = n2.x - n1.x, dy = n2.y - n1.y, len = Math.hypot(dx, dy) || 1;
    const ux = dx / len, uy = dy / len, px = -uy, py = ux, pad = 23;
    const x1 = n1.x + ux * pad, y1 = n1.y + uy * pad, x2 = n2.x - ux * pad, y2 = n2.y - uy * pad;
    const isSel = selected?.kind === 'edge' && selected.id === edge.id;
    const stroke = isSel ? '#E84A27' : '#1B263B';

    if (viewMode === 'electron') {
      const order = getBondOrder(edge.type), midX = (n1.x + n2.x) / 2, midY = (n1.y + n2.y) / 2;
      const c1 = ELEMENT_META[n1.el]?.hex || '#1B263B';
      const c2 = edge.type === 'dative' ? c1 : (ELEMENT_META[n2.el]?.hex || '#1B263B');
      const offsets = order === 1 ? [0] : order === 2 ? [-5.5, 5.5] : [-9, 0, 9];
      return (
        <g key={edge.id} onPointerDown={(e) => { e.stopPropagation(); setPlacePos(null); setSelected({ kind: 'edge', id: edge.id }); }} className="cursor-pointer">
          <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={isSel ? '#FED7AA' : 'transparent'} strokeWidth={16} />
          {edge.type === 'dative' && <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#2563EB" strokeWidth={1.8} strokeDasharray="3 3" markerEnd="url(#arr-dative)" opacity={0.75} />}
          {offsets.map((off, i) => (
            <g key={i}>
              <circle cx={midX - ux * 5.2 + px * off} cy={midY - uy * 5.2 + py * off} r={3.8} fill={c1} stroke="#fff" strokeWidth={0.9} />
              <circle cx={midX + ux * 5.2 + px * off} cy={midY + uy * 5.2 + py * off} r={3.8} fill={c2} stroke="#fff" strokeWidth={0.9} />
            </g>
          ))}
        </g>
      );
    }

    return (
      <g
        key={edge.id}
        onPointerDown={(e) => { e.stopPropagation(); setPlacePos(null); setSelected({ kind: 'edge', id: edge.id }); }}
        onDoubleClick={(e) => {
          e.stopPropagation();
          const ord = ['single', 'double', 'triple', 'dative'];
          const otherEdges = edges.filter(ed => ed.id !== edge.id);
          const curIdx = ord.indexOf(edge.type);
          let chosenType = ord[(curIdx + 1) % ord.length];
          if (enforceQuota) {
            let found = null;
            for (let step = 1; step <= ord.length; step++) {
              const cand = ord[(curIdx + step) % ord.length];
              if (validateBondQuota(n1, n2, cand, otherEdges).ok) {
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
          setEdges(p => p.map(ed => ed.id === edge.id ? { ...ed, type: chosenType } : ed));
          playSound('click', soundEnabled);
        }}
        className="cursor-pointer"
      >
        <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="transparent" strokeWidth={18} />
        {edge.type === 'single' && <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={stroke} strokeWidth={3.4} strokeLinecap="round" />}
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
          <line x1={x1} y1={y1} x2={x2 - ux * 4} y2={y2 - uy * 4} stroke={isSel ? '#E84A27' : '#2563EB'} strokeWidth={3.4} strokeLinecap="round" markerEnd={isSel ? 'url(#arr-sel)' : 'url(#arr-dative)'} />
        )}
      </g>
    );
  };

  const activeNodeId = selected?.kind === 'node' ? selected.id : pendingFrom;
  const selectedNode = activeNodeId ? effectiveNodes.find(n => n.id === activeNodeId) : null;
  const selectedQuota = selectedNode ? getAtomQuota(selectedNode, edges) : null;

  return (
    <div className="space-y-4">
      <GameHUD
        label={`Lớp 10 • ${getChapterLabel(mol.grade, mol.chapterId)}`}
        title={
          sectionTab === 'draw'
            ? mol.formula
            : compareSubTab === 'practice'
            ? 'Bài tập t°s, t°nc'
            : 'Liên kết & t°s, t°nc'
        }
        subtitle={
          sectionTab === 'draw'
            ? `(${mol.name})`
            : compareSubTab === 'practice'
            ? '(Sắp xếp & Bản chất · Đang bấm giờ)'
            : '(Chế độ Lý thuyết — Không bấm giờ)'
        }
        timer={timer}
        hideTimer={isTheoryMode}
        score={localScore}
        streak={globalStreak}
        selector={
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              onClick={() => setSectionTab('draw')}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer ${sectionTab === 'draw' ? 'bg-[#E84A27] text-white' : 'bg-white/15 text-slate-200'}`}
            >
              Vẽ Lewis &amp; Ion ({items.length})
            </button>
            <button
              onClick={() => setSectionTab('compare')}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer flex items-center gap-1 ${sectionTab === 'compare' ? 'bg-amber-400 text-[#1B263B]' : 'bg-white/15 text-slate-200'}`}
            >
              <Sparkles className="w-3.5 h-3.5" /> Minh họa &amp; t°s, t°nc
            </button>
          </div>
        }
      />

      {sectionTab === 'compare' ? (
        <BondComparisonPanel
          subTab={compareSubTab}
          onSubTabChange={setCompareSubTab}
          onScore={handleCompareScore}
          soundEnabled={soundEnabled}
          teacherMode={teacherMode}
        />
      ) : (
        <>
          {/* Thanh chọn chất nhanh + Chế độ Giáo viên */}
          <div className="bg-white rounded-2xl p-2.5 border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-extrabold text-slate-500 uppercase pl-1">Chọn chất:</span>
              <select value={molIdx} onChange={(e) => switchMol(Number(e.target.value))} className="bg-slate-50 text-[#1B263B] text-xs sm:text-sm font-extrabold rounded-xl px-3 py-1.5 border-2 border-slate-200 outline-none cursor-pointer">
                {items.map((m, i) => <option key={m.id} value={i}>{i + 1}. {m.formula} — {m.name}</option>)}
              </select>
              <button onClick={() => switchMol((molIdx + 1) % items.length)} className="bg-[#E84A27] text-white px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer flex items-center gap-1">Chất tiếp <ArrowRight className="w-3.5 h-3.5" /></button>
            </div>
            <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
              <button onClick={() => setViewMode('lewis')} className={`px-3 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer ${viewMode === 'lewis' ? 'bg-[#1B263B] text-white' : 'text-slate-600'}`}>Công thức Lewis</button>
              <button onClick={() => setViewMode('electron')} className={`px-3 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer ${viewMode === 'electron' ? 'bg-[#E84A27] text-white' : 'text-slate-600'}`}>Công thức electron</button>
            </div>
          </div>

          <TeacherPanel enabled={teacherMode} items={items} currentIndex={molIdx} onSelectIndex={switchMol} currentItem={mol} />

          <div className="flex flex-wrap items-center justify-between gap-2 bg-white p-2.5 rounded-2xl border border-slate-200 shadow-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              {mol.isSalt && (
                <div className="flex flex-wrap items-center gap-1 bg-cyan-50 border border-cyan-200 p-1 rounded-xl">
                  {[
                    { id: 'ion', label: 'Bản chất Ion' },
                    { id: 'ctct_dative', label: 'CTCT Octet (S→O)' },
                  ].map(sm => (
                    <button key={sm.id} onClick={() => { setSaltMode(sm.id); loadSample(sm.id); }} className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold cursor-pointer ${saltMode === sm.id ? 'bg-cyan-700 text-white' : 'text-cyan-900 hover:bg-cyan-100'}`}>{sm.label}</button>
                  ))}
                </div>
              )}
              <button
                onClick={() => { setAutoLoneE(a => !a); playSound('click', soundEnabled); setFeedback(null); }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${autoLoneE ? 'bg-violet-600 text-white border-violet-600' : 'bg-slate-100 text-slate-600 border-slate-300'}`}
                title="BẬT: Tự động hiện và trừ e tự do (dành cho GV giảng nhanh). TẮT: Học sinh tự điền e tự do."
              >
                Auto e tự do: {autoLoneE ? 'BẬT (GV)' : 'TẮT (HS)'}
              </button>
              <button
                onClick={() => { setEnforceQuota(q => !q); playSound('click', soundEnabled); }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${enforceQuota ? 'bg-teal-600 text-white border-teal-600' : 'bg-slate-100 text-slate-600 border-slate-300'}`}
                title="Chặn nối quá hạn mức hóa trị góp chung & số cặp e tự do cho–nhận (→)"
              >
                Khóa hạn mức: {enforceQuota ? 'BẬT' : 'TẮT'}
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <button onClick={() => setShowConfig(s => !s)} className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer flex items-center gap-1 ${showConfig ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-indigo-50 text-indigo-700 border-indigo-200'}`}><Layers className="w-3.5 h-3.5" /> Cấu hình e</button>
              <button onClick={() => setShowFC(s => !s)} className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${showFC ? 'bg-amber-500 text-white border-amber-500' : 'bg-amber-50 text-amber-800 border-amber-200'}`}>FC</button>
              <button onClick={() => loadSample()} className="px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-pointer flex items-center gap-1"><Eye className="w-3.5 h-3.5" /> Đáp án mẫu</button>
            </div>
          </div>

          {showConfig && (
            <div className="bg-indigo-50/80 border border-indigo-200 rounded-2xl p-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
              {Object.entries(mol.atoms).map(([el, qty]) => {
                const m = ELEMENT_META[el];
                const lim = ATOM_LIMITS[el];
                return (
                  <div key={el} className="bg-white rounded-xl px-3 py-2 border border-indigo-100 flex items-center gap-2 text-xs">
                    <span className="w-7 h-7 rounded-lg font-extrabold flex items-center justify-center shrink-0" style={{ backgroundColor: m.fill, color: m.hex, border: `1.5px solid ${m.hex}` }}>{el}</span>
                    <div>
                      <div className="font-bold text-slate-800">{el} (Z={m.z}) × {qty}</div>
                      <div className="font-mono text-[11px] text-indigo-700">
                        {m.config} → <b>{lim.ionicMetal ? `Ion +${m.valence}` : `${lim.normal} LK${lim.dativeOut > 0 ? ` · ${lim.dativeOut}→` : ''}`}</b>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-3 bg-white rounded-2xl p-3.5 border border-slate-200 shadow-xs space-y-3">
              <div>
                <div className="text-[11px] font-extrabold uppercase text-slate-500 mb-1.5">Nguyên tử (Bấm / Kéo)</div>
                <div className="grid grid-cols-4 lg:grid-cols-2 gap-1.5">
                  {Object.entries(ELEMENT_META).map(([el, m]) => {
                    const lim = ATOM_LIMITS[el];
                    return (
                      <button
                        key={el}
                        draggable
                        onDragStart={(e) => { e.dataTransfer.setData('text/plain', `atom:${el}`); window.__chemDragType = `atom:${el}`; }}
                        onClick={() => addAtom(el)}
                        title={lim.ionicMetal ? `Kim loại tạo Ion (+${m.valence})` : `Hạn mức góp chung: ${lim.normal} LK · Cho–nhận tối đa: ${lim.dativeOut} cặp`}
                        className={`${m.bg} ${m.border} ${m.text} border-2 rounded-xl py-1.5 px-1 flex flex-col items-center justify-center cursor-grab`}
                      >
                        <div className="flex items-center gap-1">
                          <span className="font-extrabold text-sm">{el}</span>
                          <span className="text-[10px] font-semibold opacity-75">({m.valence}e)</span>
                        </div>
                        <span className="text-[9.5px] font-bold opacity-80">
                          {lim.ionicMetal ? `Ion (+${m.valence})` : `${lim.normal} LK${lim.dativeOut > 0 ? ` · ${lim.dativeOut}→` : ''}`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="text-[11px] font-extrabold uppercase text-slate-500 mb-1.5">Liên kết (Kéo giữa 2 NT)</div>
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    { id: 'single', label: 'Đơn (σ)', sym: '—' }, { id: 'double', label: 'Đôi (σ+π)', sym: '=' },
                    { id: 'triple', label: 'Ba (σ+2π)', sym: '≡' }, { id: 'dative', label: 'Cho–nhận', sym: '→', blue: true },
                  ].map(t => (
                    <button key={t.id} draggable onDragStart={(e) => { e.dataTransfer.setData('text/plain', `bond:${t.id}`); window.__chemDragType = t.id; }} onDragEnd={() => { setDragToolPreview(null); window.__chemDragType = null; }} onClick={() => { setTool(t.id); setPendingFrom(null); }} className={`rounded-xl py-1.5 px-1.5 border-2 flex flex-col items-center cursor-grab ${tool === t.id ? (t.blue ? 'bg-blue-600 text-white border-blue-600' : 'bg-[#1B263B] text-white border-[#1B263B]') : (t.blue ? 'bg-blue-50 text-blue-700 border-blue-200' : 'bg-white text-slate-700 border-slate-200')}`}>
                      <span className="text-base font-black leading-none">{t.sym}</span><span className="text-[10px] font-bold mt-0.5">{t.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { id: 'select', label: 'Chọn', sym: <MousePointer2 className="w-4 h-4" /> },
                  { id: 'e1', label: '1e lẻ', sym: <span className="text-lg font-black leading-none">•</span> },
                  { id: 'e2', label: '1 cặp e', sym: <span className="text-lg font-black leading-none">••</span> },
                ].map(t => {
                  const disabledByAuto = autoLoneE && t.id !== 'select';
                  return (
                    <button
                      key={t.id}
                      draggable={!disabledByAuto && t.id !== 'select'}
                      onDragStart={(e) => { if (!disabledByAuto && t.id !== 'select') { e.dataTransfer.setData('text/plain', t.id); window.__chemDragType = t.id; } }}
                      onClick={() => {
                        if (disabledByAuto) {
                          setFeedback({ ok: false, msg: 'Đang bật "Auto e tự do" — tắt nút này nếu muốn học sinh tự chấm e tự do!' });
                          return;
                        }
                        setTool(t.id); setPendingFrom(null);
                      }}
                      className={`rounded-xl py-1.5 px-1 border-2 flex flex-col items-center justify-center ${
                        disabledByAuto
                          ? 'bg-slate-50 text-slate-300 border-slate-200 cursor-not-allowed'
                          : tool === t.id
                          ? 'bg-[#E84A27] text-white border-[#E84A27] cursor-pointer'
                          : 'bg-white text-slate-700 border-slate-200 cursor-pointer'
                      }`}
                    >
                      {t.sym}<span className="text-[10px] font-bold mt-0.5">{t.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-9 flex flex-col gap-3">
              <div
                ref={canvasRef}
                onDragOver={(e) => {
                  e.preventDefault();
                  if (!canvasRef.current) return;
                  const dt = window.__chemDragType;
                  if (['single', 'double', 'triple', 'dative'].includes(dt)) {
                    const rect = canvasRef.current.getBoundingClientRect();
                    setDragToolPreview({ type: dt, pair: findClosestAtomPair(e.clientX - rect.left, e.clientY - rect.top, nodes) });
                  } else setDragToolPreview(null);
                }}
                onDragLeave={() => setDragToolPreview(null)}
                onDrop={(e) => {
                  e.preventDefault(); setDragToolPreview(null);
                  const payload = e.dataTransfer.getData('text/plain');
                  if (!payload || !canvasRef.current) return;
                  const rect = canvasRef.current.getBoundingClientRect(), x = e.clientX - rect.left, y = e.clientY - rect.top;
                  if (payload.startsWith('atom:')) addAtom(payload.slice(5), Math.max(36, Math.min(rect.width - 36, x)), Math.max(36, Math.min(rect.height - 36, y)));
                  else if (payload.startsWith('bond:')) { const pair = findClosestAtomPair(x, y, nodes); if (pair) upsertEdge(pair.a.id, pair.b.id, payload.slice(5)); }
                  else if (payload === 'e1' || payload === 'e2') { const t = nodes.find(n => Math.hypot(n.x - x, n.y - y) < 34); if (t) adjustLoneE(t.id, payload === 'e1' ? 1 : 2); }
                  window.__chemDragType = null;
                }}
                onPointerMove={(e) => {
                  if (!draggingNode || !canvasRef.current) return;
                  const rect = canvasRef.current.getBoundingClientRect();
                  setNodes(p => p.map(n => n.id === draggingNode.id ? { ...n, x: Math.max(30, Math.min(rect.width - 30, e.clientX - rect.left - draggingNode.offsetX)), y: Math.max(30, Math.min(rect.height - 30, e.clientY - rect.top - draggingNode.offsetY)) } : n));
                }}
                onPointerUp={() => setDraggingNode(null)} onPointerLeave={() => setDraggingNode(null)}
                onPointerDown={(e) => {
                  setSelected(null);
                  setPendingFrom(null);
                  if (canvasRef.current) {
                    const rect = canvasRef.current.getBoundingClientRect();
                    setPlacePos({
                      x: Math.max(36, Math.min(rect.width - 36, e.clientX - rect.left)),
                      y: Math.max(36, Math.min(rect.height - 36, e.clientY - rect.top)),
                    });
                  }
                }}
                style={{ backgroundImage: 'radial-gradient(#cbd5e1 1.3px, transparent 1.3px)', backgroundSize: '20px 20px' }}
                className="relative w-full h-[390px] bg-white rounded-2xl border-2 border-dashed border-slate-300 overflow-hidden select-none touch-none shadow-inner"
              >
                <div className="absolute top-2.5 left-2.5 hidden sm:flex items-center gap-1.5 pointer-events-none text-[10px] font-bold text-slate-500 bg-white/90 px-2.5 py-1 rounded-full border border-slate-200">
                  <span className="inline-block w-2.5 h-2.5 rounded-full bg-teal-600" /> Còn LK góp chung
                  <span className="inline-block w-2.5 h-2.5 rounded-full bg-slate-400 ml-1" /> Đủ Octet
                  <span className="text-slate-300 mx-0.5">|</span>
                  <span className="text-[#E84A27]">Click khung → chọn nguyên tử để đặt nhanh</span>
                </div>

                <div className="absolute top-2.5 right-2.5 flex flex-wrap justify-end gap-1.5 pointer-events-none">
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-blue-50 text-blue-700 border border-blue-200">σ: {bondStats.sigma} · π: {bondStats.pi} · →: {bondStats.dative}</span>
                  <span className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold border ${placedElectrons === mol.totalValence ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-slate-100 text-slate-600 border-slate-200'}`}>e: {placedElectrons}/{mol.totalValence}</span>
                </div>

                {selectedNode && selectedQuota && (
                  <div onPointerDown={(e) => e.stopPropagation()} className="absolute bottom-2.5 left-2.5 right-2.5 sm:right-auto bg-[#1B263B]/95 text-white rounded-xl px-3 py-2 flex flex-wrap items-center gap-2 shadow-lg text-xs z-10">
                    <div className="flex items-center gap-1.5">
                      <span className="font-extrabold text-amber-300 text-sm">{selectedNode.el}</span>
                      {ATOM_LIMITS[selectedNode.el]?.ionicMetal ? (
                        <span className="px-2 py-0.5 rounded-md font-extrabold bg-violet-500/30 text-violet-200 border border-violet-400/40">
                          Kim loại tạo Ion
                        </span>
                      ) : (
                        <>
                          <span className={`px-2 py-0.5 rounded-md font-extrabold ${
                            selectedQuota.remainingNormal > 0
                              ? 'bg-teal-500/25 text-teal-200 border border-teal-400/40'
                              : 'bg-slate-600/70 text-slate-300'
                          }`}>
                            LK góp chung: {selectedQuota.remainingNormal}/{selectedQuota.maxNormal}
                          </span>
                          {selectedQuota.maxDativeOut > 0 && selectedQuota.dativeIn === 0 && (
                            <span className={`px-2 py-0.5 rounded-md font-extrabold ${
                              selectedQuota.remainingDativeOut > 0
                                ? 'bg-blue-500/30 text-blue-200 border border-blue-400/40'
                                : 'bg-slate-700 text-slate-400'
                            }`}>
                              Cho–nhận (→): {selectedQuota.remainingDativeOut}/{selectedQuota.maxDativeOut}
                            </span>
                          )}
                        </>
                      )}
                    </div>

                    <span className="text-slate-500 hidden sm:inline">|</span>

                    <div className="flex items-center gap-1">
                      <span className="text-slate-300 font-semibold">
                        {selectedNode.loneE}e tự do{autoLoneE ? ' (Auto)' : ''}:
                      </span>
                      {!autoLoneE && (
                        <>
                          <button onClick={() => adjustLoneE(selectedNode.id, 1)} className="bg-white/15 hover:bg-white/25 px-2 py-0.5 rounded font-bold cursor-pointer">+1e</button>
                          <button onClick={() => adjustLoneE(selectedNode.id, -1)} className="bg-white/15 hover:bg-white/25 px-2 py-0.5 rounded font-bold cursor-pointer">-1e</button>
                          <button onClick={() => adjustLoneE(selectedNode.id, 2)} className="bg-white/15 hover:bg-white/25 px-2 py-0.5 rounded font-bold cursor-pointer">+2e</button>
                        </>
                      )}
                    </div>

                    <span className="text-slate-500 hidden sm:inline">|</span>

                    <div className="flex items-center gap-1">
                      {CHARGE_CHIPS.map(c => (
                        <button key={c.label} onClick={() => { pushHistory(nodes, edges); setNodes(p => p.map(n => n.id === selectedNode.id ? { ...n, charge: c.val } : n)); }} className={`px-2 py-0.5 rounded font-bold cursor-pointer ${selectedNode.charge === c.val ? 'bg-[#E84A27]' : 'bg-white/10'}`}>{c.label}</button>
                      ))}
                    </div>
                  </div>
                )}

                <svg className="w-full h-full">
                  <defs>
                    <marker id="arr-dative" viewBox="0 0 12 12" refX="9" refY="6" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 1 1.5 L 11 6 L 1 10.5 L 3.2 6 z" fill="#2563EB" /></marker>
                    <marker id="arr-sel" viewBox="0 0 12 12" refX="9" refY="6" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 1 1.5 L 11 6 L 1 10.5 L 3.2 6 z" fill="#E84A27" /></marker>
                  </defs>
                  {dragToolPreview?.pair && <line x1={dragToolPreview.pair.a.x} y1={dragToolPreview.pair.a.y} x2={dragToolPreview.pair.b.x} y2={dragToolPreview.pair.b.y} stroke="#E84A27" strokeWidth={6} strokeDasharray="6 4" opacity={0.75} />}

                  {placePos && (
                    <g className="pointer-events-none">
                      <circle cx={placePos.x} cy={placePos.y} r={18} fill="#FFF7ED" fillOpacity={0.75} stroke="#E84A27" strokeWidth={1.8} strokeDasharray="4 3" />
                      <line x1={placePos.x - 6} y1={placePos.y} x2={placePos.x + 6} y2={placePos.y} stroke="#E84A27" strokeWidth={1.8} />
                      <line x1={placePos.x} y1={placePos.y - 6} x2={placePos.x} y2={placePos.y + 6} stroke="#E84A27" strokeWidth={1.8} />
                    </g>
                  )}

                  {edges.map(renderEdge)}
                  {effectiveNodes.map(node => {
                    const m = ELEMENT_META[node.el];
                    const isSel = selected?.kind === 'node' && selected.id === node.id;
                    const isPending = pendingFrom === node.id;
                    const fc = calcFormalCharge(node);
                    const chLab = CHARGE_CHIPS.find(c => c.val === node.charge)?.label;
                    const q = getAtomQuota(node, edges);

                    let badgeFill = '#94A3B8';
                    let badgeText = '✓';
                    if (q.remainingNormal > 0) {
                      badgeFill = '#0D9488';
                      badgeText = String(q.remainingNormal);
                    }

                    return (
                      <g key={node.id} onPointerDown={(e) => handleNodePointerDown(e, node)} onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); adjustLoneE(node.id, -1); }} className="cursor-grab">
                        {renderLoneElectrons(node)}
                        <circle cx={node.x} cy={node.y} r={20} fill={m.fill} stroke={isPending ? '#F59E0B' : isSel ? '#E84A27' : m.hex} strokeWidth={isSel || isPending ? 3.5 : 2.2} />
                        <text x={node.x} y={node.y + 5.5} textAnchor="middle" fill={m.hex} fontSize="15" fontWeight="800">{node.el}</text>

                        {enforceQuota && (
                          <g transform={`translate(${node.x + 17}, ${node.y + 17})`}>
                            <rect x={-11} y={-8.5} width={22} height={17} rx={8.5} fill={badgeFill} stroke="#FFFFFF" strokeWidth={1.5} />
                            <text y={3.2} textAnchor="middle" fontSize="9" fontWeight="800" fill="#FFFFFF">{badgeText}</text>
                          </g>
                        )}

                        {node.charge && (
                          <g transform={`translate(${node.x + 16}, ${node.y - 16})`}>
                            <circle r={10} fill="#1B263B" />
                            <text y={3.5} textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#FDE047">{chLab}</text>
                          </g>
                        )}
                        {showFC && (
                          <g transform={`translate(${node.x - 16}, ${node.y - 16})`}>
                            <circle r={9} fill={fc === 0 ? '#E2E8F0' : fc > 0 ? '#DBEAFE' : '#FEE2E2'} stroke="#94A3B8" strokeWidth={1} />
                            <text y={3.5} textAnchor="middle" fontSize="9" fontWeight="700" fill={fc === 0 ? '#475569' : fc > 0 ? '#1D4ED8' : '#DC2626'}>{fc > 0 ? `+${fc}` : fc}</text>
                          </g>
                        )}
                      </g>
                    );
                  })}
                </svg>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button onClick={handleCheck} className="bg-[#E84A27] text-white font-bold px-5 py-2.5 rounded-xl cursor-pointer flex items-center gap-2"><Check className="w-4 h-4" /> Kiểm tra</button>
                <button onClick={() => { if (!history.length) return; const l = history[history.length - 1]; setNodes(l.nodes); setEdges(l.edges); setHistory(h => h.slice(0, -1)); }} disabled={!history.length} className="bg-white disabled:opacity-40 text-slate-700 font-semibold px-3.5 py-2.5 rounded-xl border border-slate-200 cursor-pointer flex items-center gap-1.5"><RotateCcw className="w-4 h-4" /> Hoàn tác</button>
                <button onClick={deleteSelected} disabled={!selected} title="Phím tắt: Delete hoặc Backspace" className="bg-white disabled:opacity-40 text-slate-700 font-semibold px-3.5 py-2.5 rounded-xl border border-slate-200 cursor-pointer flex items-center gap-1.5"><Trash2 className="w-4 h-4" /> Xóa chọn (Del)</button>
                <button
                  onClick={() => {
                    if (selected?.kind !== 'edge') return;
                    const targetEdge = edges.find(e => e.id === selected.id);
                    if (!targetEdge || targetEdge.type !== 'dative') return;
                    if (enforceQuota) {
                      const otherEdges = edges.filter(e => e.id !== targetEdge.id);
                      const newFrom = nodes.find(n => n.id === targetEdge.to);
                      const newTo = nodes.find(n => n.id === targetEdge.from);
                      const chk = validateBondQuota(newFrom, newTo, 'dative', otherEdges);
                      if (!chk.ok) {
                        playSound('wrong', soundEnabled);
                        setFeedback({ ok: false, msg: `Không thể đổi chiều →: ${chk.reason}` });
                        return;
                      }
                    }
                    pushHistory(nodes, edges);
                    setEdges(p => p.map(e => e.id === selected.id ? { ...e, from: e.to, to: e.from } : e));
                    setFeedback(null);
                  }}
                  disabled={selected?.kind !== 'edge' || edges.find(e => e.id === selected.id)?.type !== 'dative'}
                  className="bg-white disabled:opacity-40 text-slate-700 font-semibold px-3.5 py-2.5 rounded-xl border border-slate-200 cursor-pointer flex items-center gap-1.5"
                >
                  <ArrowLeftRight className="w-4 h-4" /> Đổi chiều →
                </button>
                <button onClick={() => { pushHistory(nodes, edges); setNodes([]); setEdges([]); setSelected(null); setPlacePos(null); setFeedback(null); }} className="bg-white text-red-600 font-semibold px-3.5 py-2.5 rounded-xl border border-slate-200 cursor-pointer">Xóa hết</button>
                <button onClick={() => setShowHint(h => !h)} className="ml-auto bg-indigo-50 text-indigo-700 font-semibold px-4 py-2.5 rounded-xl border border-indigo-200 cursor-pointer flex items-center gap-1.5"><HelpCircle className="w-4 h-4" /> Gợi ý</button>
              </div>

              {feedback && (
                <div className={`rounded-2xl p-3.5 border text-sm font-semibold flex items-start gap-2.5 ${feedback.ok ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-red-50 border-red-200 text-red-800'}`}>
                  {feedback.ok ? <CheckCircle2 className="w-5 h-5 shrink-0" /> : <AlertTriangle className="w-5 h-5 shrink-0" />}
                  <span>{feedback.msg}</span>
                </div>
              )}
              {showHint && (
                <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-3.5 text-sm text-indigo-950">
                  <div className="font-bold mb-1">Gợi ý ({mol.formula}):</div>
                  {renderHintSteps(mol.stepByStepHint)}
                </div>
              )}
            </div>
          </div>

          <QuickGuideCard steps={[
            'Click vào vị trí trống trên khung vẽ (hiện tâm ngắm cam) rồi bấm nguyên tử để đặt thẳng vào đúng vị trí. Bấm Delete/Backspace để xóa nhanh.',
            'Đã đủ 21 chất bao trọn: CHT không cực (Cl₂, O₂, N₂, CH₄, C₂H₄, C₂H₂), CHT có cực & cho–nhận (HCl, HF, H₂O, NH₃, CO, NH₄⁺, NO₂, HNO₃, SO₂, H₂SO₄) và Liên kết Ion (NaCl, MgO, MgF₂, Al₂(SO₄)₃). Chuyển sang tab "Minh họa & t°s, t°nc" để giảng sâu hơn!'
          ]} />
        </>
      )}
    </div>
  );
}