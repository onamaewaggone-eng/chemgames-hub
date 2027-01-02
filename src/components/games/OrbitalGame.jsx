import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Check, ArrowRight, Eye, Lightbulb, RotateCcw, BookOpen } from '../Icons';
import { TeacherPanel, EmptyFilterState, GameHUD, QuickGuideCard } from '../SharedUI';
import CurriculumFilterBar, { useCurriculumFilter } from '../CurriculumFilterBar';
import SandboxModeBar from '../shared/SandboxModeBar';
import { Ch1AtomicGuideAndStepsPanel, Ch1AtomicTrapsPanel } from '../shared/Grade10StagePanels';
import { HinhDongViSvg, HinhHundSvg } from '../shared/Grade10TheoryDiagrams';
import {
  OrbitalEnergyDiagramPanel,
  OrbitalIonRemovalBar,
  removeOneElectronStep,
  addOneElectronStep,
  cloneBoxes,
} from './OrbitalEnergyAndIonSim';
import { getElectronConfig, validateOrbitalFill, ELEMENTS_BY_Z, AUFBAU_SUBSHELLS_36 } from '../../utils/chemEngine';
import { playSound, useGameTimer, getChapterLabel } from '../../utils/helpers';
import { useIsStudentView, usePhamVi } from '../../utils/worksheetContext';
import { duocXemPhamVi } from '../../utils/phamVi';
import { useStudentTheoryState, renderStudentTheoryDrawer, StudentStickyActionBar, formatShortChapterLabel } from '../shared/StudentMinimalUI';
import ThanhCau from '../shared/ThanhCau';
import { useLuuBaiLam } from '../../utils/luuBaiLam';
import { duocXemDapAn } from '../../utils/xemDapAn';
import { FEATURES, formatPointsSuffix, formatAlreadyScoredNote } from '../../config/features';
import ChemText from '../shared/ChemText';
import KhungToanManHinh, { NutToanManHinh } from '../shared/KhungToanManHinh';
import { Button, FeedbackBanner } from '../shared/UiKit';

/* ---------- GAME 9: VẼ Ô LƯỢNG TỬ (ORBITAL AO — NGUYÊN TỬ & ION) & TUẦN HOÀN ---------- */
export const ORBITAL_SUBSHELLS = [
  { key: '1s', label: '1s', boxes: 1, capacity: 2, n: 1, l: 0, nPlusL: 1 },
  { key: '2s', label: '2s', boxes: 1, capacity: 2, n: 2, l: 0, nPlusL: 2 },
  { key: '2p', label: '2p', boxes: 3, capacity: 6, n: 2, l: 1, nPlusL: 3 },
  { key: '3s', label: '3s', boxes: 1, capacity: 2, n: 3, l: 0, nPlusL: 3 },
  { key: '3p', label: '3p', boxes: 3, capacity: 6, n: 3, l: 1, nPlusL: 4 },
  { key: '4s', label: '4s', boxes: 1, capacity: 2, n: 4, l: 0, nPlusL: 4 },
  { key: '3d', label: '3d', boxes: 5, capacity: 10, n: 3, l: 2, nPlusL: 5 },
  { key: '4p', label: '4p', boxes: 3, capacity: 6, n: 4, l: 1, nPlusL: 5 },
];

export const ORBITAL_SUBSHELLS_BY_SHELL = [
  ORBITAL_SUBSHELLS[0], // 1s
  ORBITAL_SUBSHELLS[1], // 2s
  ORBITAL_SUBSHELLS[2], // 2p
  ORBITAL_SUBSHELLS[3], // 3s
  ORBITAL_SUBSHELLS[4], // 3p
  ORBITAL_SUBSHELLS[6], // 3d
  ORBITAL_SUBSHELLS[5], // 4s
  ORBITAL_SUBSHELLS[7], // 4p
];

export const ORBITAL_SHELL_GROUPS = [
  { n: 1, name: 'Lớp 1 (K)', keys: ['1s'] },
  { n: 2, name: 'Lớp 2 (L)', keys: ['2s', '2p'] },
  { n: 3, name: 'Lớp 3 (M)', keys: ['3s', '3p', '3d'] },
  { n: 4, name: 'Lớp 4 (N)', keys: ['4s', '4p'] },
];

export const COMPACT_AR_SUBSHELLS = [
  { key: '3d', label: '3d', boxes: 5, capacity: 10, n: 3, l: 2, nPlusL: 5 },
  { key: '4s', label: '4s', boxes: 1, capacity: 2, n: 4, l: 0, nPlusL: 4 },
];

export function shouldShow4pSubshell(item, boxes = null, forceShow4p = false) {
  if (forceShow4p) return true;
  if (Number(item?.z) > 30 || getTargetElectrons(item) > 30) return true;
  if (boxes && (boxes['4p'] || []).some((v) => v > 0)) return true;
  return false;
}

export function getOrderedOrbitalSubshells(item, { orderMode = 'energy', show4p = false, boxes = null } = {}) {
  if (usesCompactArCore(item)) return COMPACT_AR_SUBSHELLS;
  const include4p = shouldShow4pSubshell(item, boxes, show4p);
  const base = orderMode === 'shell' ? ORBITAL_SUBSHELLS_BY_SHELL : ORBITAL_SUBSHELLS;
  return include4p ? base : base.filter((s) => s.key !== '4p');
}

export function createEmptyOrbitals() {
  const obj = {};
  ORBITAL_SUBSHELLS.forEach((s) => {
    obj[s.key] = Array(s.boxes).fill(0);
  });
  return obj;
}

/**
 * Tính tổng số electron cần điền cho nguyên tử hoặc ion (Z − điện tích).
 */
export function getTargetElectrons(item) {
  if (!item) return 0;
  if (Number.isInteger(item.targetElectrons)) return item.targetElectrons;
  const z = Number(item.z) || 0;
  const charge = Number(item.charge) || 0;
  return Math.max(0, z - charge);
}

/**
 * Xác định các ion kim loại chuyển tiếp dãy 1 (Z > 20) dùng chế độ rút gọn lõi [Ar] + 3d + 4s.
 */
export function usesCompactArCore(item) {
  if (!item) return false;
  if (item.compactCore === 'Ar') return true;
  const charge = Number(item.charge) || 0;
  const z = Number(item.z) || 0;
  return charge > 0 && z > 20;
}

/**
 * Tính tổng số electron học sinh đã xếp vào các ô lượng tử (tự cộng 18e lõi [Ar] khi ở chế độ rút gọn).
 */
export function getPlacedElectrons(item, boxes) {
  if (!boxes) return 0;
  if (usesCompactArCore(item)) {
    const dSum = (boxes['3d'] || []).reduce((a, b) => a + b, 0);
    const sSum = (boxes['4s'] || []).reduce((a, b) => a + b, 0);
    return 18 + dSum + sSum;
  }
  return ORBITAL_SUBSHELLS.reduce(
    (sum, s) => sum + (boxes[s.key] || []).reduce((a, b) => a + b, 0),
    0,
  );
}

function fillBoxesByHund(boxCount, electrons) {
  const arr = Array(boxCount).fill(0);
  let rem = Math.max(0, electrons);
  for (let i = 0; i < boxCount && rem > 0; i++) {
    arr[i] = 1;
    rem--;
  }
  for (let i = 0; i < boxCount && rem > 0; i++) {
    arr[i] = 2;
    rem--;
  }
  return arr;
}

/**
 * Tạo sơ đồ ô lượng tử đáp án chuẩn cho nguyên tử trung hòa hoặc ion (Z hoặc object item).
 */
export function buildSolutionOrbitals(itemOrZ) {
  const obj = createEmptyOrbitals();
  const isObj = typeof itemOrZ === 'object' && itemOrZ !== null;
  const item = isObj ? itemOrZ : { z: Number(itemOrZ) || 0, charge: 0 };
  const charge = Number(item.charge) || 0;
  const isIon = charge !== 0;
  const targetE = getTargetElectrons(item);

  // Ngoai lệ nguyên tử trung hòa Cr (Z=24) và Cu (Z=29)
  if (!isIon && item.z === 24) {
    obj['1s'] = [2]; obj['2s'] = [2]; obj['2p'] = [2, 2, 2];
    obj['3s'] = [2]; obj['3p'] = [2, 2, 2];
    obj['4s'] = [1]; obj['3d'] = [1, 1, 1, 1, 1];
    return obj;
  }
  if (!isIon && item.z === 29) {
    obj['1s'] = [2]; obj['2s'] = [2]; obj['2p'] = [2, 2, 2];
    obj['3s'] = [2]; obj['3p'] = [2, 2, 2];
    obj['4s'] = [1]; obj['3d'] = [2, 2, 2, 2, 2];
    return obj;
  }

  // Ion kim loại chuyển tiếp dãy 1: [Ar] 3dᵏ (4s trống hoàn toàn vì mất 4s trước)
  if (usesCompactArCore(item)) {
    obj['1s'] = [2]; obj['2s'] = [2]; obj['2p'] = [2, 2, 2];
    obj['3s'] = [2]; obj['3p'] = [2, 2, 2];
    obj['4s'] = [0];
    obj['3d'] = fillBoxesByHund(5, Math.min(10, Math.max(0, targetE - 18)));
    return obj;
  }

  // Nguyên tử thông thường và Cation/Anion nhóm A (đạt cấu hình khí hiếm / bình thường theo Aufbau)
  let rem = targetE;
  for (const s of ORBITAL_SUBSHELLS) {
    if (rem <= 0) break;
    const take = Math.min(s.capacity, rem);
    obj[s.key] = fillBoxesByHund(s.boxes, take);
    rem -= take;
  }
  return obj;
}

/**
 * Phát hiện lỗi sai đặc trưng (Misconceptions) khi điền ô lượng tử nguyên tử & ion:
 * 1) Quên nhường/nhận e (điền đúng bằng Z của nguyên tử trung hòa).
 * 2) Bẫy hay gặp mất e ở 3d trước 4s với cation kim loại chuyển tiếp (Fe²⁺, Fe³⁺, Cu⁺, Cu²⁺, Cr³⁺, Zn²⁺).
 * 3) Vi phạm nguyên lý Pauli, quy tắc Hund, nguyên lý vững bền (Aufbau), hoặc ngoại lệ Cr/Cu.
 */
export function detectOrbitalMisconception(item, boxes) {
  if (!item || !boxes) return null;
  const charge = Number(item.charge) || 0;
  const isIon = charge !== 0;
  const targetE = getTargetElectrons(item);
  const placedE = getPlacedElectrons(item, boxes);
  const isCompactAr = usesCompactArCore(item);

  // 1. Bẫy quên nhường/nhận electron (điền bằng đúng Z của nguyên tử trung hòa)
  if (isIon && placedE === item.z) {
    const absC = Math.abs(charge);
    const actionWord = charge > 0 ? 'nhường' : 'nhận';
    return `Bạn đang điền theo nguyên tử trung hòa (${item.z} electron). Đây là ion ${item.symbol}, cần ${actionWord} ${absC} electron!`;
  }

  // 2. Bẫy hay gặp: tổng e đúng nhưng vẫn để electron trong ô 4s thay vì bứt 4s trước 3d
  const s4Sum = (boxes['4s'] || []).reduce((a, b) => a + b, 0);
  if (isIon && isCompactAr && placedE === targetE && s4Sum > 0) {
    return 'Bẫy hay gặp. Khi tạo cation, nguyên tử luôn mất electron ở lớp ngoài cùng (4s) trước rồi mới đến phân lớp 3d.';
  }

  // 3. Kiểm tra Nguyên lý loại trừ Pauli
  const visibleSubshells = isCompactAr ? COMPACT_AR_SUBSHELLS : ORBITAL_SUBSHELLS;
  const pauliBad = visibleSubshells.some((s) =>
    (boxes[s.key] || []).some((v) => v < 0 || v > 2),
  );
  if (pauliBad) {
    return 'Vi phạm Nguyên lý loại trừ Pauli: Mỗi AO chỉ chứa tối đa 2 electron có spin ngược chiều.';
  }

  // 4. Kiểm tra Quy tắc Hund (ghép đôi trong khi còn ô trống cùng phân lớp p hoặc d)
  for (const s of visibleSubshells) {
    if (s.boxes > 1) {
      const arr = boxes[s.key] || [];
      if (arr.some((v) => v === 2) && arr.some((v) => v === 0)) {
        return `Vi phạm Quy tắc Hund tại phân lớp ${s.label}: Phải rải electron độc thân (↑) cùng chiều spin vào hết các ô trống trước khi ghép đôi (↑↓).`;
      }
    }
  }

  // 5. Kiểm tra Nguyên lý vững bền (Aufbau) cho sơ đồ đầy đủ 1s -> 3d
  if (!isCompactAr) {
    const isSpecialD =
      !isIon &&
      ((item.z === 24 &&
        boxes['4s']?.[0] === 1 &&
        (boxes['3d'] || []).reduce((a, b) => a + b, 0) === 5) ||
        (item.z === 29 &&
          boxes['4s']?.[0] === 1 &&
          (boxes['3d'] || []).reduce((a, b) => a + b, 0) === 10));

    let foundIncomplete = null;
    for (const s of ORBITAL_SUBSHELLS) {
      const subSum = (boxes[s.key] || []).reduce((a, b) => a + b, 0);
      if (isSpecialD && s.key === '3d' && foundIncomplete?.key === '4s') {
        continue;
      }
      if (foundIncomplete && subSum > 0) {
        return `Vi phạm Nguyên lý vững bền (Aufbau): Phân lớp ${foundIncomplete.label} chưa điền đầy mà đã điền sang ${s.label}!`;
      }
      if (subSum < s.capacity && !foundIncomplete) {
        foundIncomplete = s;
      }
    }

    if (!isIon && (item.z === 24 || item.z === 29) && !isSpecialD && placedE === targetE) {
      return item.z === 24
        ? 'Chú ý trường hợp đặc biệt Cr (Z = 24): 1e từ 4s nhảy sang 3d để đạt cấu hình bán bão hòa bền vững 3d⁵ 4s¹.'
        : 'Chú ý trường hợp đặc biệt Cu (Z = 29): 1e từ 4s nhảy sang 3d để đạt cấu hình bão hòa bền vững 3d¹⁰ 4s¹.';
    }
  }

  // 6. Kiểm tra tổng số electron không khớp (các trường hợp lệch khác)
  if (placedE !== targetE) {
    if (isIon) {
      const formulaHint = charge > 0 ? `Z − ${charge}` : `Z + ${Math.abs(charge)}`;
      return `Sai tổng số electron: bạn đang điền ${placedE}e (Ion ${item.symbol} có Z = ${item.z} ⇒ cần ${formulaHint} = ${targetE}e).`;
    }
    return `Sai tổng số electron: bạn đang điền ${placedE}e (nguyên tử ${item.symbol} có Z = ${item.z}e).`;
  }

  return null;
}

export default function OrbitalGame({
  items,
  onScore,
  soundEnabled,
  teacherMode,
  globalStreak,
  onResetFilter,
  gradeFilter = 'all',
  initialTab = 'ao',
  onTheoryViewChange,
}) {
  const {
    filteredItems,
    resetCurriculumFilter,
    filterProps,
  } = useCurriculumFilter(items, { gradeFilter });

  const aoItems = useMemo(() => filteredItems.filter((i) => i.subTab === 'ao'), [filteredItems]);
  const trendItems = useMemo(() => filteredItems.filter((i) => i.subTab === 'trend'), [filteredItems]);

  const [tab, setTab] = useState(
    ['trend', 'ch1_guide', 'ch1_traps'].includes(initialTab) ? initialTab : 'ao',
  );
  useEffect(() => {
    if (['ao', 'trend', 'ch1_guide', 'ch1_traps'].includes(initialTab)) {
      setTab(initialTab);
    }
  }, [initialTab]);
  const isStudentView = useIsStudentView();
  const studentTheoryState = useStudentTheoryState();
  const [practiceMode, setPracticeMode] = useState('kntt'); // 'kntt' | 'sandbox'
  const [sbZ, setSbZ] = useState(26);
  const [sbCharge, setSbCharge] = useState(2);
  const [sbBoxes, setSbBoxes] = useState(() => Object.fromEntries(AUFBAU_SUBSHELLS_36.map((s) => [s.key, Array(s.boxes).fill(0)])));
  const [sbFeedback, setSbFeedback] = useState(null);
  const [sbShowAnswer, setSbShowAnswer] = useState(false);
  const [sbShowHint, setSbShowHint] = useState(false);

  const [aoIdx, setAoIdx] = useState(0);
  const [trendIdx, setTrendIdx] = useState(0);

  // Tự chuyển tab khi lọc chỉ còn 1 chuyên đề
  useEffect(() => {
    if (tab === 'ao' && aoItems.length === 0 && trendItems.length > 0) setTab('trend');
    else if (tab === 'trend' && trendItems.length === 0 && aoItems.length > 0) setTab('ao');
  }, [tab, aoItems.length, trendItems.length]);

  const baiLamAo = useLuuBaiLam('orbital_ao', aoItems);
  const baiLamTrend = useLuuBaiLam('orbital_trend', trendItems);

  const filterKey = useMemo(() => filteredItems.map((it) => it.id).join('|'), [filteredItems]);
  const prevFilterKeyRef = useRef(null);

  useEffect(() => {
    const isInitial = prevFilterKeyRef.current === null;
    prevFilterKeyRef.current = filterKey;
    setAoIdx(isInitial ? baiLamAo.savedInitialIndex : 0);
    setTrendIdx(isInitial ? baiLamTrend.savedInitialIndex : 0);
  }, [filterKey]);

  // Tab A state
  const [boxes, setBoxes] = useState(createEmptyOrbitals);
  const [outerAns, setOuterAns] = useState('');
  const [unpairedAns, setUnpairedAns] = useState('');
  const [aoFeedback, setAoFeedback] = useState(null);
  const [showTargetHint, setShowTargetHint] = useState(false);
  const [showCh1Theory, setShowCh1Theory] = useState(false);
  const [orderMode, setOrderMode] = useState('energy'); // 'energy' | 'shell'
  const [show4pManual, setShow4pManual] = useState(false);
  const [showEnergyDiagram, setShowEnergyDiagram] = useState(false);
  const [ionSimActive, setIonSimActive] = useState(false);
  const [ionSimBoxes, setIonSimBoxes] = useState(null);
  const [ionSimRemovedStack, setIonSimRemovedStack] = useState([]);
  const [ionSimAddedStack, setIonSimAddedStack] = useState([]);
  const [lastSimEvent, setLastSimEvent] = useState(null);
  const prevOrderModeRef = useRef('energy');

  // Tab B state
  const [selectedOrder, setSelectedOrder] = useState([]);
  const [trendFeedback, setTrendFeedback] = useState(null);

  const [localScore, setLocalScore] = useState(0);
  const [scoredIds, setScoredIds] = useState(() => new Set());
  const timer = useGameTimer(300);
  const { setRunning: setTimerRunning } = timer;
  const isTheoryTab = tab === 'ch1_guide' || tab === 'ch1_traps';
  const [theoryFullscreen, setTheoryFullscreen] = useState(false);
  useEffect(() => {
    if (!isTheoryTab) setTheoryFullscreen(false);
  }, [isTheoryTab]);

  useEffect(() => {
    setTimerRunning(!isTheoryTab);
    onTheoryViewChange?.(isTheoryTab);
    return () => onTheoryViewChange?.(false);
  }, [isTheoryTab, setTimerRunning, onTheoryViewChange]);

  const safeAoIdx = aoItems.length > 0 ? Math.min(aoIdx, aoItems.length - 1) : 0;
  const safeTrendIdx = trendItems.length > 0 ? Math.min(trendIdx, trendItems.length - 1) : 0;
  const curAo = aoItems[safeAoIdx];
  const curTrend = trendItems[safeTrendIdx];
  const activeItem = tab === 'ao' ? curAo : curTrend;
  const activeGlobalIndex = filteredItems.findIndex((it) => it.id === activeItem?.id);

  const hydratedAoIdRef = useRef('');
  const hydratedTrendIdRef = useRef('');

  // Khi chuyển bài hoặc tải lại trang, khôi phục bài làm nếu đã lưu
  useEffect(() => {
    if (!curAo?.id) return;
    baiLamAo.setLastPosition(curAo.id, safeAoIdx);
    const saved = baiLamAo.getSaved(curAo.id);
    if (saved) {
      setBoxes(saved.boxes || createEmptyOrbitals());
      setOuterAns(saved.outerAns ?? '');
      setUnpairedAns(saved.unpairedAns ?? '');
      setOrderMode(saved.orderMode === 'shell' ? 'shell' : 'energy');
      setAoFeedback(saved.aoFeedback ?? null);
      setShowTargetHint(Boolean(saved.showTargetHint));
    } else {
      setBoxes(createEmptyOrbitals());
      setOuterAns('');
      setUnpairedAns('');
      setOrderMode('energy');
      setAoFeedback(null);
      setShowTargetHint(false);
    }
    setIonSimActive(false);
    setIonSimBoxes(null);
    setIonSimRemovedStack([]);
    setIonSimAddedStack([]);
    setLastSimEvent(null);
    hydratedAoIdRef.current = curAo.id;
  }, [curAo?.id]);

  // Tự lưu bài làm dở và kết quả (kể cả chế độ xếp energy/shell) theo từng câu
  useEffect(() => {
    if (!curAo?.id || hydratedAoIdRef.current !== curAo.id) return;
    const hasBoxes = Object.values(boxes || {}).some((arr) => Array.isArray(arr) && arr.some((v) => v > 0));
    const hasDraft = hasBoxes || Boolean(outerAns) || Boolean(unpairedAns) || orderMode !== 'energy' || Boolean(aoFeedback) || showTargetHint;
    if (!hasDraft && !baiLamAo.getSaved(curAo.id)) return;
    const result = aoFeedback ? (aoFeedback.ok ? 'dung' : 'sai') : null;
    baiLamAo.recordState(curAo.id, {
      boxes,
      outerAns,
      unpairedAns,
      orderMode,
      aoFeedback,
      showTargetHint,
      result,
    });
  }, [curAo?.id, boxes, outerAns, unpairedAns, orderMode, aoFeedback, showTargetHint]);

  useEffect(() => {
    if (!curTrend?.id) return;
    baiLamTrend.setLastPosition(curTrend.id, safeTrendIdx);
    const saved = baiLamTrend.getSaved(curTrend.id);
    if (saved) {
      setSelectedOrder(Array.isArray(saved.selectedOrder) ? saved.selectedOrder : []);
      setTrendFeedback(saved.trendFeedback ?? null);
    } else {
      setSelectedOrder([]);
      setTrendFeedback(null);
    }
    hydratedTrendIdRef.current = curTrend.id;
  }, [curTrend?.id]);

  useEffect(() => {
    if (!curTrend?.id || hydratedTrendIdRef.current !== curTrend.id) return;
    if (selectedOrder.length === 0 && !trendFeedback && !baiLamTrend.getSaved(curTrend.id)) return;
    const result = trendFeedback ? (trendFeedback.ok ? 'dung' : 'sai') : null;
    baiLamTrend.recordState(curTrend.id, {
      selectedOrder: [...selectedOrder],
      trendFeedback,
      result,
    });
  }, [curTrend?.id, selectedOrder, trendFeedback]);

  if (!items || !items.length) return <EmptyFilterState onReset={onResetFilter} />;

  const resetAo = (newIdx) => {
    setAoIdx(Math.max(0, Math.min(Number(newIdx) || 0, Math.max(0, aoItems.length - 1))));
  };

  const resetTrend = (newIdx) => {
    setTrendIdx(Math.max(0, Math.min(Number(newIdx) || 0, Math.max(0, trendItems.length - 1))));
  };

  const handleRedoAo = () => {
    if (curAo?.id) baiLamAo.clearState(curAo.id);
    setBoxes(createEmptyOrbitals());
    setOuterAns('');
    setUnpairedAns('');
    setOrderMode('energy');
    setAoFeedback(null);
    setShowTargetHint(false);
  };

  const handleRedoTrend = () => {
    if (curTrend?.id) baiLamTrend.clearState(curTrend.id);
    setSelectedOrder([]);
    setTrendFeedback(null);
  };

  const handleTeacherJump = (globalIdx) => {
    const target = filteredItems[globalIdx];
    if (!target) return;
    if (target.subTab === 'ao') {
      setTab('ao');
      const i = aoItems.findIndex((x) => x.id === target.id);
      if (i >= 0) resetAo(i);
    } else {
      setTab('trend');
      const i = trendItems.findIndex((x) => x.id === target.id);
      if (i >= 0) resetTrend(i);
    }
  };

  const toggleBox = (subKey, boxIdx) => {
    playSound('click', soundEnabled);
    setBoxes((prev) => {
      const nextSub = [...prev[subKey]];
      nextSub[boxIdx] = (nextSub[boxIdx] + 1) % 3; // 0 (Trống) -> 1 (↑) -> 2 (↑↓) -> 0
      return { ...prev, [subKey]: nextSub };
    });
    setAoFeedback(null);
  };

  const charge = Number(curAo?.charge) || 0;
  const isIon = charge !== 0;
  const isCompactAr = usesCompactArCore(curAo);
  const targetE = getTargetElectrons(curAo);
  const totalPlacedE = getPlacedElectrons(curAo, boxes);
  const displayBoxes = ionSimActive && ionSimBoxes ? ionSimBoxes : boxes;
  const keep4pForSim = Boolean(ionSimActive && lastSimEvent?.subKey === '4p');
  const include4p = shouldShow4pSubshell(curAo, displayBoxes, show4pManual || keep4pForSim);
  const visibleSubshells = getOrderedOrbitalSubshells(curAo, {
    orderMode,
    show4p: show4pManual || keep4pForSim,
    boxes: displayBoxes,
  });
  const targetVisible = !isIon || showTargetHint || Boolean(aoFeedback?.ok);

  const handleToggleIonSim = () => {
    if (ionSimActive) {
      setIonSimActive(false);
      setIonSimBoxes(null);
      setIonSimRemovedStack([]);
      setIonSimAddedStack([]);
      setLastSimEvent(null);
      setOrderMode(prevOrderModeRef.current || 'energy');
      playSound('click', soundEnabled);
      return;
    }
    if (!curAo) return;
    prevOrderModeRef.current = orderMode;
    setOrderMode('shell');
    const baseNeutral = buildSolutionOrbitals({ z: curAo.z, charge: 0 });
    setIonSimBoxes(cloneBoxes(baseNeutral));
    setIonSimRemovedStack([]);
    setIonSimAddedStack([]);
    setLastSimEvent(null);
    setIonSimActive(true);
    playSound('snap', soundEnabled);
  };

  const handleIonSimRemoveOne = () => {
    if (!ionSimBoxes || !curAo) return;
    // Nếu đang ở chiều anion (e > Z): tháo ngược đúng electron vừa nhận thêm
    if (ionSimAddedStack.length > 0) {
      const top = ionSimAddedStack[ionSimAddedStack.length - 1];
      const nextSubTotal = (top.prevBoxes?.[top.addedTo.subKey] || []).reduce((a, b) => a + b, 0);
      setIonSimBoxes(top.prevBoxes);
      setIonSimAddedStack((prev) => prev.slice(0, -1));
      setLastSimEvent({
        kind: 'remove',
        subKey: top.addedTo.subKey,
        boxIdx: top.addedTo.boxIdx,
        note:
          nextSubTotal === 0
            ? `Tháo 1e vừa nhận từ phân lớp ${top.addedTo.subKey} (${top.addedTo.subKey} hiện đã trống).`
            : `Tháo 1e vừa nhận từ phân lớp ${top.addedTo.subKey}.`,
      });
      playSound('click', soundEnabled);
      return;
    }
    const step = removeOneElectronStep(ionSimBoxes, { symbol: curAo.symbol });
    if (!step.ok) return;
    setIonSimRemovedStack((prev) => [
      ...prev,
      { prevBoxes: cloneBoxes(ionSimBoxes), removedFrom: step.removedFrom, note: step.note },
    ]);
    setIonSimBoxes(step.boxes);
    setLastSimEvent({
      kind: 'remove',
      subKey: step.removedFrom.subKey,
      boxIdx: step.removedFrom.boxIdx,
      note: step.note,
    });
    playSound('click', soundEnabled);
  };

  const handleIonSimAddOne = () => {
    if (!ionSimBoxes || !curAo) return;
    // Nếu đang ở chiều cation (e < Z): trả lại đúng electron vừa rút (vd Fe²⁺ +1e → trả vào 4s, KHÔNG vào 3d)
    if (ionSimRemovedStack.length > 0) {
      const top = ionSimRemovedStack[ionSimRemovedStack.length - 1];
      setIonSimBoxes(top.prevBoxes);
      setIonSimRemovedStack((prev) => prev.slice(0, -1));
      setLastSimEvent({
        kind: 'add',
        subKey: top.removedFrom.subKey,
        boxIdx: top.removedFrom.boxIdx,
        note: `Trả lại 1e vào đúng phân lớp ${top.removedFrom.subKey} vừa rút.`,
      });
      playSound('click', soundEnabled);
      return;
    }
    const step = addOneElectronStep(ionSimBoxes, { z: curAo.z, symbol: curAo.symbol });
    if (!step.ok) return;
    setIonSimAddedStack((prev) => [
      ...prev,
      { prevBoxes: cloneBoxes(ionSimBoxes), addedTo: step.addedTo, note: step.note },
    ]);
    setIonSimBoxes(step.boxes);
    setLastSimEvent({
      kind: 'add',
      subKey: step.addedTo.subKey,
      boxIdx: step.addedTo.boxIdx,
      note: step.note,
    });
    playSound('click', soundEnabled);
  };

  const handleIonSimReset = () => {
    if (!curAo) return;
    setIonSimBoxes(cloneBoxes(buildSolutionOrbitals({ z: curAo.z, charge: 0 })));
    setIonSimRemovedStack([]);
    setIonSimAddedStack([]);
    setLastSimEvent(null);
    playSound('click', soundEnabled);
  };

  const sbConfig = useMemo(() => getElectronConfig(sbZ, sbCharge), [sbZ, sbCharge]);
  const sbCompactAr = Boolean(sbConfig.valid && sbConfig.useCompactAr);
  const sbVisibleSubshells = useMemo(() => {
    if (!sbConfig.valid) return AUFBAU_SUBSHELLS_36.slice(0, 7);
    if (sbCompactAr) {
      return sbConfig.z > 30
        ? [
            { key: '3d', label: '3d', boxes: 5, capacity: 10 },
            { key: '4s', label: '4s', boxes: 1, capacity: 2 },
            { key: '4p', label: '4p', boxes: 3, capacity: 6 },
          ]
        : [
            { key: '3d', label: '3d', boxes: 5, capacity: 10 },
            { key: '4s', label: '4s', boxes: 1, capacity: 2 },
          ];
    }
    return AUFBAU_SUBSHELLS_36;
  }, [sbConfig, sbCompactAr]);

  const sbPlacedE = useMemo(() => {
    let sum = sbCompactAr ? 18 : 0;
    for (const s of sbVisibleSubshells) {
      sum += (sbBoxes[s.key] || []).reduce((a, b) => a + b, 0);
    }
    return sum;
  }, [sbCompactAr, sbVisibleSubshells, sbBoxes]);

  const resetSandboxBoxes = () => {
    setSbBoxes(Object.fromEntries(AUFBAU_SUBSHELLS_36.map((s) => [s.key, Array(s.boxes).fill(0)])));
    setSbFeedback(null);
    setSbShowAnswer(false);
    setSbShowHint(false);
  };

  const toggleSbBox = (subKey, boxIdx) => {
    playSound('click', soundEnabled);
    setSbBoxes((prev) => {
      const nextSub = [...(prev[subKey] || [])];
      nextSub[boxIdx] = (nextSub[boxIdx] + 1) % 3;
      return { ...prev, [subKey]: nextSub };
    });
    setSbFeedback(null);
  };

  const handleCheckSandbox = () => {
    if (!sbConfig.valid) return;
    const res = validateOrbitalFill(sbZ, sbCharge, sbBoxes, { compactAr: sbCompactAr });
    if (res.ok) {
      playSound('correct', soundEnabled);
      onScore(20, true, { id: `sb_orb_${sbZ}_${sbCharge}`, topic: 'Bài tập Tự do – Ô lượng tử', title: sbConfig.symbol });
      setSbFeedback({ ok: true, msg: `${res.feedback}${formatPointsSuffix(20)}` });
    } else {
      playSound('wrong', soundEnabled);
      onScore(0, false, { id: `sb_orb_${sbZ}_${sbCharge}`, topic: 'Bài tập Tự do – Ô lượng tử', title: sbConfig.symbol, misconception: res.misconception });
      setSbFeedback({ ok: false, msg: res.feedback });
    }
  };

  const checkOrbital = () => {
    if (!curAo) return;
    const errors = [];
    const primaryMisconception = detectOrbitalMisconception(curAo, boxes);
    if (primaryMisconception) {
      errors.push(primaryMisconception);
    }

    // Bổ sung thông báo sai tổng electron nếu detector ưu tiên lỗi Hund/Pauli trước đó
    if (totalPlacedE !== targetE) {
      const neutralTrapActive = isIon && totalPlacedE === curAo.z;
      const totalMsg = isIon
        ? `Tổng số electron hiện tại là ${totalPlacedE}e (Ion ${curAo.symbol} có Z = ${curAo.z}, cần ${charge > 0 ? `nhường ${charge}e` : `nhận ${Math.abs(charge)}e`} ⇒ ${targetE}e).`
        : `Sai tổng số electron: bạn đang điền ${totalPlacedE}e (nguyên tử ${curAo.symbol} có Z = ${curAo.z}e).`;
      if (!neutralTrapActive && !errors.some((m) => m.includes('tổng số electron') || m.includes('cần Z'))) {
        errors.push(totalMsg);
      }
    }

    if (errors.length > 0) {
      playSound('wrong', soundEnabled);
      onScore(0, false, {
        id: curAo.id,
        topic: curAo.topicName || curAo.title,
        title: curAo.title,
        misconception: primaryMisconception || curAo.misconception || '',
      });
      const errAoFb = { ok: false, msgs: errors };
      setAoFeedback(errAoFb);
      baiLamAo.recordState(curAo.id, { boxes, outerAns, unpairedAns, orderMode, aoFeedback: errAoFb, showTargetHint, result: 'sai' });
      return;
    }

    // Check 2 câu chốt nhanh
    const expectedOuter =
      isCompactAr && curAo.dElectrons !== undefined ? curAo.dElectrons : curAo.outerE;
    const outerOk = Number(outerAns) === expectedOuter;
    const unpOk = Number(unpairedAns) === curAo.unpairedE;
    if (!outerAns || !unpairedAns || !outerOk || !unpOk) {
      playSound('wrong', soundEnabled);
      const errFb = {
        ok: false,
        msgs: [
          '✓ Sơ đồ ô lượng tử đã chuẩn cả 3 quy tắc (Vững bền, Pauli, Hund).',
          !outerOk
            ? isCompactAr
              ? `Kiểm tra lại số electron ở phân lớp ngoài cùng 3d của ${curAo.symbol}.`
              : `Kiểm tra lại số electron lớp ngoài cùng của ${curAo.symbol} (gợi ý: chú ý lớp có số n lớn nhất).`
            : isCompactAr
              ? '✓ Số electron ở phân lớp ngoài cùng 3d chính xác.'
              : '✓ Số electron lớp ngoài cùng chính xác.',
          !unpOk
            ? 'Kiểm tra lại số electron độc thân (đếm số ô chỉ có 1 mũi tên ↑).'
            : '✓ Số electron độc thân chính xác.',
        ],
      };
      setAoFeedback(errFb);
      onScore(0, false, { id: curAo.id, topic: curAo.topicName || curAo.title, title: curAo.title });
      baiLamAo.recordState(curAo.id, { boxes, outerAns, unpairedAns, orderMode, aoFeedback: errFb, showTargetHint, result: 'sai' });
      return;
    }

    playSound('correct', soundEnabled);
    const alreadyScored = scoredIds.has(curAo.id);
    if (!alreadyScored) {
      setScoredIds((prev) => new Set(prev).add(curAo.id));
      if (FEATURES.scoring) setLocalScore((s) => s + 20);
    }
    onScore(alreadyScored ? 0 : 20, true, {
      id: curAo.id,
      topic: curAo.topicName || curAo.title,
      title: curAo.title,
    });
    const summaryText =
      isCompactAr && curAo.dElectrons !== undefined
        ? `3d có ${curAo.dElectrons}e (tổng lớp ngoài cùng n = 3 là ${curAo.outerE}e) · ${curAo.unpairedE}e độc thân`
        : `${curAo.outerE}e lớp ngoài cùng · ${curAo.unpairedE}e độc thân`;

    const okFb = {
      ok: true,
      msgs: [
        `Đúng. Đạt chuẩn Nguyên lý vững bền, Pauli & Quy tắc Hund cho ${curAo.symbol} (${curAo.configText}).`,
        `Kết luận: ${summaryText}.${alreadyScored ? formatAlreadyScoredNote() : formatPointsSuffix(20)}`,
      ],
    };
    setAoFeedback(okFb);
    baiLamAo.recordState(curAo.id, { boxes, outerAns, unpairedAns, orderMode, aoFeedback: okFb, showTargetHint, result: 'dung' });
  };

  const loadAoSample = () => {
    if (!curAo) return;
    setBoxes(buildSolutionOrbitals(curAo));
    setOuterAns(String(isCompactAr && curAo.dElectrons !== undefined ? curAo.dElectrons : curAo.outerE));
    setUnpairedAns(String(curAo.unpairedE));
    setShowTargetHint(true);
    setAoFeedback({
      ok: true,
      msgs: [
        `Đã điền đáp án mẫu ${curAo.symbol} (Z = ${curAo.z}, ${targetE}e): ${curAo.configText}${curAo.fullConfigText ? ` (${curAo.fullConfigText})` : ''}.`,
      ],
    });
    playSound('snap', soundEnabled);
  };

  const handleTrendPick = (el) => {
    if (selectedOrder.includes(el)) return;
    playSound('click', soundEnabled);
    setSelectedOrder((p) => [...p, el]);
    setTrendFeedback(null);
  };

  const handleTrendCheck = () => {
    if (!curTrend) return;
    if (selectedOrder.length < curTrend.correctOrder.length) {
      playSound('wrong', soundEnabled);
      return setTrendFeedback({
        ok: false,
        incomplete: true,
        msg: 'Hãy chọn đủ tất cả các nguyên tố theo thứ tự tăng dần trước khi nộp bài.',
      });
    }
    const isRight = curTrend.correctOrder.every((v, i) => selectedOrder[i] === v);
    if (isRight) {
      playSound('correct', soundEnabled);
      const alreadyScored = scoredIds.has(curTrend.id);
      if (!alreadyScored) {
        setScoredIds((prev) => new Set(prev).add(curTrend.id));
        if (FEATURES.scoring) {
          setLocalScore((s) => s + 15);
        }
      }
      onScore(alreadyScored ? 0 : 15, true, {
        id: curTrend.id,
        topic: curTrend.property || curTrend.title,
        title: curTrend.title,
      });
      const okFb = {
        ok: true,
        msg: `✓ Đúng – Thứ tự chuẩn: ${curTrend.correctOrder.join(' < ')}.${alreadyScored ? formatAlreadyScoredNote() : formatPointsSuffix(15)}`,
      };
      setTrendFeedback(okFb);
      baiLamTrend.recordState(curTrend.id, { selectedOrder: [...selectedOrder], trendFeedback: okFb, result: 'dung' });
    } else {
      playSound('wrong', soundEnabled);
      onScore(0, false, {
        id: curTrend.id,
        topic: curTrend.property || curTrend.title,
        title: curTrend.title,
      });
      const errFb = {
        ok: false,
        msg: isStudentView
          ? 'Chưa đúng, em xếp lại rồi nộp nhé'
          : `✗ Sai – Đáp án đúng: ${curTrend.correctOrder.join(' < ')}.`,
      };
      setTrendFeedback(errFb);
      baiLamTrend.recordState(curTrend.id, { selectedOrder: [...selectedOrder], trendFeedback: errFb, result: 'sai' });
    }
  };

  const outerButtons = isCompactAr
    ? [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
    : [1, 2, 3, 4, 5, 6, 7, 8];

  const phamVi = usePhamVi();
  const allowCh1Theory = duocXemPhamVi(phamVi, { grade: 10, chapterId: 'k10_c1' });

  const studentTheory = renderStudentTheoryDrawer({
    state: studentTheoryState,
    soundEnabled,
    tabs: allowCh1Theory
      ? [
          {
            id: 'ch1_guide',
            label: 'Lý thuyết & Ví dụ Ch. 1',
            render: ({ close }) => (
              <Ch1AtomicGuideAndStepsPanel soundEnabled={soundEnabled} onGoStage={() => close()} />
            ),
          },
          {
            id: 'ch1_traps',
            label: 'Bẫy hay gặp (4)',
            render: ({ close }) => (
              <Ch1AtomicTrapsPanel soundEnabled={soundEnabled} onGoStage={() => close()} />
            ),
          },
        ]
      : [],
  });

  const studentOrbitalLine = tab === 'ao' && curAo
    ? `Câu ${safeAoIdx + 1}/${aoItems.length} · ${formatShortChapterLabel(getChapterLabel(curAo.grade, curAo.chapterId)) || 'Chương 1'}`
    : curTrend
      ? `Câu ${safeTrendIdx + 1}/${trendItems.length} · ${formatShortChapterLabel(getChapterLabel(curTrend.grade, curTrend.chapterId)) || 'Chương 2'}`
      : 'Ô lượng tử';

  return (
    <div className="space-y-4">
      {/* Thanh chuyển chặng chính nằm TRÊN CÙNG (ẩn ở màn hình học sinh tối giản) */}
      {!isStudentView && (
      <div
        data-testid="orbital-subtab-bar"
        className="w-full bg-[#1B263B] rounded-2xl p-2 flex flex-wrap items-center gap-1.5 shadow-xs"
      >
        <button
          type="button"
          data-testid="orbital-tab-ch1-guide"
          onClick={() => { setTab('ch1_guide'); playSound('click', soundEnabled); }}
          className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer flex items-center gap-1.5 transition ${
            tab === 'ch1_guide' ? 'bg-amber-400 text-[#1B263B]' : 'bg-white/15 text-slate-200 hover:bg-white/25'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" /> 1. Lý thuyết &amp; Ví dụ Ch. 1
        </button>
        <button
          type="button"
          data-testid="orbital-tab-ch1-traps"
          onClick={() => { setTab('ch1_traps'); playSound('click', soundEnabled); }}
          className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer flex items-center gap-1.5 transition ${
            tab === 'ch1_traps' ? 'bg-amber-400 text-[#1B263B]' : 'bg-white/15 text-slate-200 hover:bg-white/25'
          }`}
        >
          2. Bẫy hay gặp (4)
        </button>
        {aoItems.length > 0 && (
          <button
            type="button"
            data-testid="orbital-tab-ao"
            onClick={() => { setTab('ao'); playSound('click', soundEnabled); }}
            className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer transition ${
              tab === 'ao' ? 'bg-[#C93C1B] text-white' : 'bg-white/15 text-slate-200 hover:bg-white/25'
            }`}
          >
            3. Ô lượng tử ({aoItems.length})
          </button>
        )}
        {trendItems.length > 0 && (
          <button
            type="button"
            data-testid="orbital-tab-trend"
            onClick={() => { setTab('trend'); playSound('click', soundEnabled); }}
            className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer transition ${
              tab === 'trend' ? 'bg-[#C93C1B] text-white' : 'bg-white/15 text-slate-200 hover:bg-white/25'
            }`}
          >
            4. Quy luật BTH ({trendItems.length})
          </button>
        )}
        {isTheoryTab && (
          <NutToanManHinh
            onClick={() => setTheoryFullscreen(true)}
            tone="dark"
            teacherMode={teacherMode}
            className="ml-auto"
            testId="orbital-fullscreen-btn"
          />
        )}
      </div>
      )}

      {(!isTheoryTab || isStudentView) && (
      <GameHUD
        studentLine={studentOrbitalLine}
        studentTheoryButton={studentTheory?.button}
        label={
          practiceMode === 'sandbox'
            ? 'Bài tập Tự do • Ô lượng tử & Cấu hình Electron (Z = 1 → 36)'
            : 'THPT · Lớp 10 & 12 • Ô lượng tử (Nguyên tử & Ion) & Quy luật BTH'
        }
        title={
          practiceMode === 'sandbox'
            ? sbConfig.valid
              ? `${sbConfig.symbol} (Z = ${sbConfig.z})`
              : `Z = ${sbZ} (chọn lại điện tích)`
            : tab === 'ao' && curAo
              ? `${curAo.symbol} (Z = ${curAo.z})`
              : curTrend?.property || 'Quy luật BTH'
        }
        subtitle={
          practiceMode === 'sandbox'
            ? sbConfig.valid
              ? `${sbConfig.name} • ${sbConfig.totalElectrons}e`
              : 'Tổ hợp Z & điện tích không hợp lệ'
            : tab === 'ao' && curAo
              ? curAo.name
              : trendItems.length
                ? `Bài ${safeTrendIdx + 1}/${trendItems.length}`
                : '0 bài'
        }
        timer={timer}
        score={localScore}
        streak={globalStreak}
      />
      )}

      {isStudentView && studentTheory?.panel}

      {!isStudentView && isTheoryTab ? (
        <KhungToanManHinh
          isOpen={theoryFullscreen}
          onOpenChange={setTheoryFullscreen}
          title={
            tab === 'ch1_guide'
              ? 'Ô lượng tử và BTH · Lý thuyết và ví dụ Chương 1'
              : 'Ô lượng tử và BTH · Bẫy hay gặp Chương 1'
          }
          testId="orbital-fullscreen-frame"
        >
          {tab === 'ch1_guide' ? (
            <Ch1AtomicGuideAndStepsPanel
              soundEnabled={soundEnabled}
              onGoStage={(next) => setTab(next)}
            />
          ) : (
            <Ch1AtomicTrapsPanel
              soundEnabled={soundEnabled}
              onGoStage={(next) => setTab(next)}
            />
          )}
        </KhungToanManHinh>
      ) : (
      <>
      <SandboxModeBar
        mode={practiceMode}
        onChange={(m) => {
          setPracticeMode(m);
          setSbFeedback(null);
          setSbShowAnswer(false);
          setAoFeedback(null);
          setTrendFeedback(null);
          setShowTargetHint(false);
          if (m === 'sandbox') {
            resetSandboxBoxes();
          }
          playSound('click', soundEnabled);
        }}
        testPrefix="orbital"
      />

      {practiceMode === 'sandbox' ? (
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-5" data-testid="orbital-sandbox-panel">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="text-xs font-extrabold uppercase text-[#1B263B]">
                1. Chọn nguyên tố (Z = 1 → 36)
              </div>
              <div className="flex items-center gap-2">
                <select
                  data-testid="orbital-sandbox-z-select"
                  value={sbZ}
                  onChange={(e) => { setSbZ(Number(e.target.value)); resetSandboxBoxes(); }}
                  className="flex-1 px-3.5 py-2.5 rounded-xl border-2 border-slate-200 focus:border-[#C93C1B] text-sm font-extrabold text-[#1B263B] bg-white outline-none"
                >
                  {Array.from({ length: 36 }, (_, idxZ) => idxZ + 1).map((zNum) => {
                    const elInfo = ELEMENTS_BY_Z[zNum];
                    return (
                      <option key={zNum} value={zNum}>
                        Z = {zNum} · {elInfo.symbol} ({elInfo.name})
                      </option>
                    );
                  })}
                </select>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[6, 8, 11, 16, 17, 24, 26, 29, 30, 32, 35].map((zQuick) => (
                  <button
                    key={zQuick}
                    type="button"
                    onClick={() => { setSbZ(zQuick); resetSandboxBoxes(); playSound('click', soundEnabled); }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-extrabold border cursor-pointer ${
                      sbZ === zQuick ? 'bg-[#1B263B] text-white border-[#1B263B]' : 'bg-slate-50 text-slate-700 border-slate-200'
                    }`}
                  >
                    {ELEMENTS_BY_Z[zQuick].symbol} ({zQuick})
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-extrabold uppercase text-[#1B263B]">
                2. Chọn điện tích Ion (0 = Nguyên tử trung hòa)
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[-3, -2, -1, 0, 1, 2, 3, 4, 5, 6].map((chg) => (
                  <button
                    key={chg}
                    type="button"
                    data-testid={`orbital-sandbox-charge-${chg}`}
                    onClick={() => { setSbCharge(chg); resetSandboxBoxes(); playSound('click', soundEnabled); }}
                    className={`px-3 py-2 rounded-xl text-xs font-extrabold border-2 cursor-pointer transition ${
                      sbCharge === chg
                        ? chg > 0
                          ? 'bg-[#C93C1B] text-white border-[#C93C1B]'
                          : chg < 0
                            ? 'bg-blue-600 text-white border-blue-600'
                            : 'bg-[#1B263B] text-white border-[#1B263B]'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-[#1B263B]'
                    }`}
                  >
                    {chg === 0 ? '0 (Trung hòa)' : chg > 0 ? `+${chg}` : `${chg}`}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {sbConfig.valid ? (
            <>
              <div className="rounded-2xl border border-amber-200 bg-amber-50/75 p-3.5 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-3 py-1.5 rounded-xl bg-[#1B263B] text-white text-base font-black">{sbConfig.symbol}</span>
                  <span className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-extrabold text-[#1B263B]">
                    Z = {sbConfig.z} · {sbConfig.name}
                  </span>
                  {sbCharge !== 0 && (
                    <span className="px-2.5 py-1 rounded-lg bg-orange-100 border border-orange-300 text-xs font-extrabold text-[#C93C1B]">
                      {sbCharge > 0 ? `Cation: nhường ${sbCharge}e` : `Anion: nhận ${Math.abs(sbCharge)}e`}
                    </span>
                  )}
                </div>
                <span className="px-3 py-1 rounded-xl bg-white border border-slate-200 text-xs font-extrabold text-slate-700 tabular-nums">
                  Đã điền: {sbPlacedE} / {sbConfig.totalElectrons} e
                </span>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 overflow-x-auto">
                <div className="flex flex-wrap items-end gap-4">
                  {sbCompactAr && (
                    <div className="px-3.5 py-2 rounded-xl border-2 border-[#1B263B]/25 bg-slate-200/80 text-[#1B263B] flex flex-col items-center justify-center shrink-0 min-h-[48px]">
                      <span className="text-sm font-black">[Ar]</span>
                      <span className="text-[13px] font-bold text-slate-600">18e lõi</span>
                    </div>
                  )}
                  {sbVisibleSubshells.map((sub) => {
                    const subArr = sbBoxes[sub.key] || [];
                    const subTotal = subArr.reduce((a, b) => a + b, 0);
                    return (
                      <div key={sub.key} className="flex flex-col items-center gap-1.5">
                        <div className="flex items-center">
                          {subArr.map((val, bi) => (
                            <button
                              key={bi}
                              type="button"
                              onClick={() => toggleSbBox(sub.key, bi)}
                              aria-label={`Sandbox ${sub.label} ô ${bi + 1}`}
                              className={`w-11 h-11 border-2 flex items-center justify-center text-lg font-black transition cursor-pointer select-none ${
                                bi > 0 ? '-ml-[2px]' : 'rounded-l-lg'
                              } ${bi === subArr.length - 1 ? 'rounded-r-lg' : ''} ${
                                val === 0
                                  ? 'bg-white border-slate-300 text-slate-300 hover:border-[#C93C1B]'
                                  : val === 1
                                    ? 'bg-amber-50 border-amber-400 text-[#C93C1B]'
                                    : 'bg-blue-50 border-blue-500 text-[#1B263B]'
                              }`}
                            >
                              {val === 0 ? '' : val === 1 ? '↑' : '↑↓'}
                            </button>
                          ))}
                        </div>
                        <div className="text-xs font-extrabold text-[#1B263B]">
                          {sub.label}<sup className="text-[#C93C1B]">{subTotal > 0 ? subTotal : ''}</sup>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  data-testid="orbital-sandbox-check-btn"
                  onClick={handleCheckSandbox}
                  className="bg-[#C93C1B] text-white font-bold px-5 py-2.5 rounded-xl cursor-pointer flex items-center gap-2"
                >
                  <Check className="w-4 h-4" /> Kiểm tra
                </button>
                <button
                  type="button"
                  data-testid="orbital-sandbox-reset-btn"
                  onClick={resetSandboxBoxes}
                  className="bg-white border border-slate-200 text-slate-700 font-semibold px-4 py-2.5 rounded-xl cursor-pointer flex items-center gap-1.5"
                >
                  <RotateCcw className="w-4 h-4" /> Làm lại
                </button>
                <button
                  type="button"
                  data-testid="orbital-sandbox-hint-btn"
                  onClick={() => { setSbShowHint((h) => !h); playSound('click', soundEnabled); }}
                  className="bg-indigo-50 text-indigo-700 border border-indigo-200 font-bold text-xs px-4 py-2.5 rounded-xl cursor-pointer flex items-center gap-1.5"
                >
                  <Lightbulb className="w-4 h-4" /> Gợi ý
                </button>
                {teacherMode && (
                  <button
                    type="button"
                    data-testid="orbital-sandbox-solve-btn"
                    onClick={() => {
                      setSbBoxes(sbConfig.boxes);
                      setSbShowAnswer(true);
                      setSbFeedback({
                        ok: true,
                        msg: `Đáp án mẫu ${sbConfig.symbol}: ${sbConfig.shortConfig} (${sbConfig.fullConfig}) · ${sbConfig.outerShellE}e lớp ngoài cùng · ${sbConfig.unpairedE}e độc thân.`,
                      });
                      playSound('snap', soundEnabled);
                    }}
                    className="bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold text-xs px-4 py-2.5 rounded-xl cursor-pointer flex items-center gap-1.5"
                  >
                    <Eye className="w-4 h-4" /> Đáp án mẫu
                  </button>
                )}
              </div>

              {sbShowHint && !sbFeedback && (
                <div className="rounded-2xl p-3.5 bg-indigo-50 border border-indigo-200 text-xs sm:text-sm text-indigo-950 font-semibold">
                  <b>Gợi ý điền ô:</b>{' '}
                  {sbCharge > 0
                    ? `Viết cấu hình nguyên tử trung hòa Z = ${sbZ} theo trật tự năng lượng 1s → 2s → 2p → 3s → 3p → 4s → 3d → 4p rồi bứt ${sbCharge}e từ lớp ngoài cùng n lớn nhất (4s trước 3d nếu là kim loại chuyển tiếp).`
                    : sbCharge < 0
                      ? `Anion nhận thêm ${Math.abs(sbCharge)}e vào phân lớp còn trống (Z = ${sbZ} ⇒ ${sbConfig.totalElectrons}e), nhớ rải đều mũi tên ↑ trước khi ghép đôi ↑↓ (Hund).`
                      : `Tổng cần điền ${sbZ}e theo nguyên lý Aufbau (${sbZ === 24 ? 'lưu ý ngoại lệ Cr: 3d⁵ 4s¹' : sbZ === 29 ? 'lưu ý ngoại lệ Cu: 3d¹⁰ 4s¹' : '3d sau 4s'}), tối đa 2e ngược spin/ô (Pauli) và rải ↑ hết phân lớp trước khi ghép đôi (Hund).`}
                </div>
              )}

              {sbFeedback && (
                <div className={`rounded-2xl p-4 border text-sm font-semibold ${sbFeedback.ok ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-red-50 border-red-200 text-red-900'}`}>
                  {sbFeedback.msg}
                  {sbShowAnswer && !sbFeedback.ok && (
                    <div className="mt-1 text-xs">{sbConfig.shortConfig}</div>
                  )}
                </div>
              )}
            </>
          ) : (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm font-semibold text-red-800">
              {sbConfig.error}
            </div>
          )}
        </div>
      ) : (
        <>
      <CurriculumFilterBar {...filterProps} />

      {filteredItems.length === 0 ? (
        <EmptyFilterState onReset={resetCurriculumFilter} />
      ) : (
        <TeacherPanel
          enabled={teacherMode}
          items={filteredItems}
          currentIndex={Math.max(0, activeGlobalIndex)}
          onSelectIndex={handleTeacherJump}
          currentItem={activeItem}
          studentAnswered={Boolean(tab === 'ao' ? aoFeedback : trendFeedback)}
        />
      )}

      {tab === 'ao' && curAo && (
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-5">
          {/* Thẻ Lý thuyết trọng tâm Chương 1 KNTT (Click-to-Expand thu gọn mặc định) */}
          <div className="bg-[#F4F6F9] border border-slate-200 rounded-2xl overflow-hidden">
            <button
              type="button"
              data-testid="orbital-ch1-theory-toggle"
              onClick={() => { setShowCh1Theory((v) => !v); playSound('click', soundEnabled); }}
              className="w-full px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-left cursor-pointer hover:bg-slate-100/80 transition"
            >
              <span className="flex items-center gap-2 text-xs font-extrabold text-[#1B263B]">
                <BookOpen className="w-4 h-4 text-[#C93C1B] shrink-0" />
                <span>Lý thuyết Chương 1: 1 amu · Đồng vị &amp; Phổ MS · Trạng thái kích thích vs Pauli · Electron hóa trị Cr, Cu</span>
              </span>
              <span className="text-[13px] font-extrabold text-[#C93C1B]">
                {showCh1Theory ? '▴ Thu gọn' : '▾ Xem lý thuyết'}
              </span>
            </button>
            {showCh1Theory && (
              <div className="px-4 pb-3.5 pt-2 border-t border-slate-200 bg-white grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs text-slate-700 leading-relaxed" data-testid="orbital-ch1-theory-body">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="font-black text-[#1B263B]">1. Đơn vị amu, Đồng vị H &amp; Phổ khối lượng (MS)</div>
                  <div className="bg-white rounded-xl border border-slate-200 p-2 flex items-center justify-center min-h-[172px]">
                    <HinhDongViSvg testId="orbital-acc-dongvi-svg" className="w-full max-w-[480px] max-h-[160px] h-auto block select-none" />
                  </div>
                  <div>• <b>1 amu</b> = 1/12 khối lượng nguyên tử <ChemText text="¹²₆C" /> ≈ <b>1,6605 × 10⁻²⁷ kg</b> = <b>1,6605 × 10⁻²⁴ g</b>.</div>
                  <div>• Chỉ protium (<b><ChemText text="¹₁H" /></b>) <b>không có neutron</b>; deuterium (<ChemText text="²₁H" />) có 1n, tritium (<ChemText text="³₁H" />) có 2n.</div>
                  <div>• Đồng vị giống tính chất hóa học (cùng cấu hình e), khác tính chất vật lí (M, tỉ khối, t°s). Ion <b>z &gt; 1</b> (VD Mg²⁺) trên phổ MS có số khối <b>A = (m/z) × z</b>.</div>
                </div>
                <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 space-y-2">
                  <div className="font-black text-[#1B263B]">2. Cơ bản vs Kích thích vs Sai Pauli · Electron hóa trị</div>
                  <div className="bg-white rounded-xl border border-amber-200 p-2 flex items-center justify-center min-h-[172px]">
                    <HinhHundSvg testId="orbital-acc-hund-svg" className="w-full max-w-[480px] max-h-[160px] h-auto block select-none" />
                  </div>
                  <div>• <b>Trạng thái kích thích</b> (1s²2s²2p⁵3s¹): đúng Pauli, KHÔNG sai. <b>Cấu hình sai Pauli</b>: 1s²2s³ hoặc 2 mũi tên cùng chiều ↑↑.</div>
                  <div>• <b>Thuận từ</b> (còn e độc thân: Cu 3d¹⁰4s¹) vs <b>Nghịch từ</b> (ghép đôi hết: Cu⁺ [Ar]3d¹⁰).</div>
                  <div>• <b>Electron hóa trị</b>: nguyên tố s, p = e lớp ngoài cùng; nguyên tố d = <b>ns + (n−1)d</b> (khi d chưa bão hòa). Ngoại lệ: <b>Cr ([Ar]3d⁵4s¹)</b>, <b>Cu ([Ar]3d¹⁰4s¹)</b>.</div>
                </div>
              </div>
            )}
          </div>

          {/* Chọn nhanh nguyên tử hoặc ion (tách rõ 2 nhóm hàng: Nguyên tử trung hòa & Ion) */}
          <div className="flex flex-col gap-2.5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="flex-1 min-w-0 space-y-2">
                {(() => {
                  const neutralList = aoItems
                    .map((el, i) => ({ el, i }))
                    .filter(({ el }) => !(Number(el.charge) || 0));
                  const ionList = aoItems
                    .map((el, i) => ({ el, i }))
                    .filter(({ el }) => Boolean(Number(el.charge) || 0));
                  const renderPill = ({ el, i }) => {
                    const elCharge = Number(el.charge) || 0;
                    const active = safeAoIdx === i;
                    return (
                      <button
                        key={el.id}
                        type="button"
                        onClick={() => resetAo(i)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border-2 cursor-pointer transition flex items-center gap-1 ${
                          active
                            ? 'bg-[#1B263B] text-white border-[#1B263B]'
                            : elCharge > 0
                              ? 'bg-orange-50/70 text-[#1B263B] border-orange-200 hover:border-[#C93C1B]'
                              : elCharge < 0
                                ? 'bg-blue-50/70 text-[#1B263B] border-blue-200 hover:border-blue-500'
                                : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-[#1B263B]'
                        }`}
                      >
                        <span>{el.symbol}</span>
                        <span className={`text-[13px] ${active ? 'text-amber-300' : 'text-slate-500'}`}>
                          (Z={el.z})
                        </span>
                      </button>
                    );
                  };
                  return (
                    <>
                      {neutralList.length > 0 && (
                        <div data-testid="orbital-neutral-group" className="space-y-1">
                          <div className="text-[13px] font-extrabold text-slate-500 uppercase tracking-wide">
                            Nguyên tử trung hòa ({neutralList.length})
                          </div>
                          <div className="flex flex-wrap gap-1.5">{neutralList.map(renderPill)}</div>
                        </div>
                      )}
                      {ionList.length > 0 && (
                        <div data-testid="orbital-ion-group" className="space-y-1">
                          <div className="text-[13px] font-extrabold text-[#C93C1B] uppercase tracking-wide">
                            Ion ({ionList.length})
                          </div>
                          <div className="flex flex-wrap gap-1.5">{ionList.map(renderPill)}</div>
                        </div>
                      )}
                    </>
                  );
                })()}
              </div>
            </div>
          </div>

          {/* Thẻ thông tin Ion (hiện khi câu đang chọn là Cation hoặc Anion) */}
          {isIon && (
            <div
              data-testid="orbital-ion-banner"
              className="rounded-2xl border border-amber-200 bg-amber-50/70 p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3"
            >
              <div className="flex flex-wrap items-center gap-2.5">
                <span
                  data-testid="orbital-ion-symbol"
                  className="px-3 py-1.5 rounded-xl bg-[#1B263B] text-white text-base sm:text-lg font-black tracking-wide shadow-2xs"
                >
                  {curAo.symbol}
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-extrabold text-[#1B263B]">
                  Z = {curAo.z}
                </span>
                <span
                  data-testid="orbital-ion-type"
                  className={`px-2.5 py-1 rounded-lg border text-xs font-extrabold ${
                    charge > 0
                      ? 'bg-orange-100 text-[#C93C1B] border-orange-300'
                      : 'bg-blue-100 text-blue-800 border-blue-300'
                  }`}
                >
                  {charge > 0
                    ? `Cation: nhường ${charge}e`
                    : `Anion: nhận ${Math.abs(charge)}e`}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {targetVisible ? (
                  <span
                    data-testid="orbital-target-e-revealed"
                    className="px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-300 text-xs font-extrabold text-emerald-800 tabular-nums"
                  >
                    Tổng số e cần điền: {targetE}e ({curAo.z} {charge > 0 ? '−' : '+'} {Math.abs(charge)} = {targetE})
                  </span>
                ) : (
                  <button
                    type="button"
                    data-testid="orbital-target-hint-btn"
                    onClick={() => setShowTargetHint(true)}
                    className="px-3 py-1.5 rounded-xl bg-white hover:bg-amber-100 border border-amber-300 text-xs font-extrabold text-amber-950 cursor-pointer flex items-center gap-1.5 transition"
                  >
                    <Lightbulb className="w-3.5 h-3.5 text-[#F59E0B]" />
                    <span>Tổng e cần điền: ? (Bấm xem gợi ý Z − điện tích)</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Dãy ô lượng tử (1s -> 4p đầy đủ hoặc lõi [Ar] + 3d + 4s cho ion chuyển tiếp Z > 20) */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 overflow-x-auto space-y-3">
            {/* Thanh gạt 2 chế độ xếp dải ô lượng tử (① Thứ tự điền e ↔ ② Xếp theo lớp) */}
            {!isCompactAr && (
              <div
                data-testid="orbital-order-mode-toggle"
                className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-200/80"
              >
                <div className="inline-flex flex-wrap items-center gap-1.5 bg-white p-1 rounded-xl border border-slate-200 shadow-2xs">
                  <button
                    type="button"
                    data-testid="orbital-mode-energy"
                    onClick={() => {
                      setOrderMode('energy');
                      playSound('click', soundEnabled);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer transition ${
                      orderMode === 'energy'
                        ? 'bg-[#1B263B] text-white shadow-2xs'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    ① Thứ tự điền e (mức năng lượng)
                  </button>
                  <button
                    type="button"
                    data-testid="orbital-mode-shell"
                    onClick={() => {
                      setOrderMode('shell');
                      playSound('click', soundEnabled);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer transition ${
                      orderMode === 'shell'
                        ? 'bg-[#C93C1B] text-white shadow-2xs'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    ② Xếp theo lớp (cấu hình e)
                  </button>
                </div>

                {Number(curAo?.z) <= 30 && (
                  <button
                    type="button"
                    data-testid="orbital-toggle-4p-btn"
                    onClick={() => {
                      setShow4pManual((v) => !v);
                      playSound('click', soundEnabled);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[13px] font-bold border cursor-pointer transition ${
                      include4p
                        ? 'bg-amber-100 text-amber-950 border-amber-300'
                        : 'bg-white text-slate-600 border-slate-200 hover:border-[#1B263B]'
                    }`}
                  >
                    {include4p ? 'Ẩn phân lớp 4p' : '+ Mở rộng 4p (3 ô)'}
                  </button>
                )}
              </div>
            )}

            <div className="text-[13px] font-bold text-slate-500 flex flex-wrap items-center justify-between gap-2">
              <span>
                {isCompactAr
                  ? 'Chế độ rút gọn lõi [Ar] (18e): Bấm các ô 3d và 4s để xếp phần electron hóa trị của ion.'
                  : orderMode === 'shell'
                    ? 'Đang gom theo số thứ tự lớp (n = 1 → 4) để đọc cấu hình e và số e lớp ngoài cùng.'
                    : 'Bấm từng ô lượng tử để xoay vòng: Trống → ↑ → ↑↓ → Trống (Thứ tự mức năng lượng tăng dần)'}
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                  Pauli: tối đa 2e ngược spin ↑↓ / AO
                </span>
                {!isCompactAr && (
                  <>
                    <button
                      type="button"
                      data-testid="orbital-energy-diagram-btn"
                      onClick={() => {
                        setShowEnergyDiagram((v) => !v);
                        playSound('click', soundEnabled);
                      }}
                      className={`px-2.5 py-0.5 rounded-md border font-extrabold cursor-pointer transition ${
                        showEnergyDiagram
                          ? 'bg-[#1B263B] text-white border-[#1B263B]'
                          : 'bg-white text-[#1B263B] border-slate-300 hover:border-[#C93C1B]'
                      }`}
                    >
                      {showEnergyDiagram ? '▴ Ẩn sơ đồ năng lượng' : '▾ Sơ đồ năng lượng'}
                    </button>
                    <button
                      type="button"
                      data-testid="orbital-ion-sim-toggle"
                      onClick={handleToggleIonSim}
                      className={`px-2.5 py-0.5 rounded-md border font-extrabold cursor-pointer transition ${
                        ionSimActive
                          ? 'bg-[#C93C1B] text-white border-[#C93C1B]'
                          : 'bg-orange-50 text-[#C93C1B] border-orange-200 hover:bg-orange-100'
                      }`}
                    >
                      {ionSimActive ? 'Đang mô phỏng ion' : 'Mất / Nhận e'}
                    </button>
                  </>
                )}
                <div
                  data-testid="orbital-e-counter"
                  className={`px-2.5 py-0.5 rounded-md text-xs font-extrabold border tabular-nums shrink-0 ${
                    targetVisible && totalPlacedE === targetE
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                      : 'bg-white text-[#1B263B] border-slate-300'
                  }`}
                >
                  Đã điền: {totalPlacedE}
                  {targetVisible ? ` / ${targetE}` : ''} e
                </div>
              </div>
            </div>

            {ionSimActive && !isCompactAr && ionSimBoxes && (
              <OrbitalIonRemovalBar
                baseItem={curAo}
                simBoxes={ionSimBoxes}
                lastSimEvent={lastSimEvent}
                onRemoveOne={handleIonSimRemoveOne}
                onAddOne={handleIonSimAddOne}
                onResetSim={handleIonSimReset}
                onClose={handleToggleIonSim}
              />
            )}

            {orderMode === 'shell' && !isCompactAr ? (
              <div className="flex flex-wrap items-end gap-3" data-testid="orbital-shell-groups-container">
                {ORBITAL_SHELL_GROUPS.map((grp) => {
                  const grpSubs = grp.keys
                    .map((k) => visibleSubshells.find((s) => s.key === k))
                    .filter(Boolean);
                  if (grpSubs.length === 0) return null;
                  const grpTotalE = grpSubs.reduce(
                    (sum, s) => sum + (displayBoxes[s.key] || []).reduce((a, b) => a + b, 0),
                    0,
                  );
                  // Xác định lớp ngoài cùng đang có electron (hoặc Lớp 4 nếu Z > 18)
                  const occupiedShells = ORBITAL_SHELL_GROUPS.filter((g) =>
                    g.keys.some((k) => (displayBoxes[k] || []).some((v) => v > 0)),
                  );
                  const maxOccupiedN = occupiedShells.length
                    ? Math.max(...occupiedShells.map((g) => g.n))
                    : Number(curAo?.z) > 18 ? 4 : Number(curAo?.z) > 10 ? 3 : Number(curAo?.z) > 2 ? 2 : 1;
                  const isOuterShell = grp.n === maxOccupiedN;
                  return (
                    <div
                      key={grp.n}
                      data-testid={`orbital-shell-group-${grp.n}`}
                      className={`rounded-xl p-2.5 border transition ${
                        isOuterShell
                          ? 'bg-orange-50/80 border-[#C93C1B] shadow-2xs'
                          : 'bg-white/90 border-slate-200'
                      }`}
                    >
                      <div className={`flex items-center justify-between gap-2 ${ionSimActive ? 'mb-5' : 'mb-2'}`}>
                        <span
                          className={`text-[13px] font-extrabold ${
                            isOuterShell ? 'text-[#C93C1B]' : 'text-[#1B263B]'
                          }`}
                        >
                          {grp.name}
                          {isOuterShell ? ' – ngoài cùng' : ''}
                        </span>
                        <span
                          className={`px-1.5 py-0.5 rounded-md text-[13px] font-extrabold font-mono ${
                            isOuterShell
                              ? 'bg-[#C93C1B] text-white'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {grpTotalE}e
                        </span>
                      </div>
                      <div className="flex flex-wrap items-end gap-3">
                        {grpSubs.map((sub) => {
                          const subArr = displayBoxes[sub.key] || [];
                          const subTotal = subArr.reduce((a, b) => a + b, 0);
                          return (
                            <div key={sub.key} data-testid={`orbital-subshell-${sub.key}`} className="flex flex-col items-center gap-1">
                              <div className="flex items-center">
                                {subArr.map((val, bi) => {
                                  const isJustRemoved =
                                    ionSimActive &&
                                    lastSimEvent?.kind === 'remove' &&
                                    lastSimEvent.subKey === sub.key &&
                                    lastSimEvent.boxIdx === bi;
                                  const isJustAdded =
                                    ionSimActive &&
                                    lastSimEvent?.kind === 'add' &&
                                    lastSimEvent.subKey === sub.key &&
                                    lastSimEvent.boxIdx === bi;
                                  return (
                                    <button
                                      key={bi}
                                      type="button"
                                      onClick={() => { if (!ionSimActive) toggleBox(sub.key, bi); }}
                                      aria-label={`Phân lớp ${sub.label} ô ${bi + 1}: ${
                                        val === 0 ? 'trống' : val === 1 ? '1 electron độc thân' : '2 electron ghép đôi'
                                      }`}
                                      className={`relative w-10 h-10 sm:w-11 sm:h-11 border-2 flex items-center justify-center text-base sm:text-lg font-black transition select-none ${
                                        ionSimActive ? 'cursor-default' : 'cursor-pointer'
                                      } ${bi > 0 ? '-ml-[2px]' : 'rounded-l-lg'} ${
                                        bi === subArr.length - 1 ? 'rounded-r-lg' : ''
                                      } ${
                                        isJustRemoved
                                          ? 'bg-red-50 border-red-500 text-red-600 z-10'
                                          : isJustAdded
                                            ? 'bg-emerald-50 border-emerald-500 text-emerald-700 z-10'
                                            : val === 0
                                              ? 'bg-white border-slate-300 text-slate-300 hover:border-[#C93C1B]'
                                              : val === 1
                                                ? 'bg-amber-50 border-amber-400 text-[#C93C1B]'
                                                : 'bg-blue-50 border-blue-500 text-[#1B263B]'
                                      }`}
                                      title={`Phân lớp ${sub.label} – ô #${bi + 1} (n = ${sub.n}, l = ${sub.l})`}
                                    >
                                      {isJustRemoved && (
                                        <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 text-[13px] font-black text-red-600 whitespace-nowrap">
                                          ↗−1e
                                        </span>
                                      )}
                                      {isJustAdded && (
                                        <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 text-[13px] font-black text-emerald-700 whitespace-nowrap">
                                          ↙+1e
                                        </span>
                                      )}
                                      {val === 0 ? '' : val === 1 ? '↑' : '↑↓'}
                                    </button>
                                  );
                                })}
                              </div>
                              <div className="text-xs font-extrabold text-[#1B263B]">
                                {sub.label}
                                <sup className="text-[#C93C1B]">{subTotal > 0 ? subTotal : ''}</sup>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="flex flex-wrap items-end gap-4" data-testid="orbital-energy-order-container">
                {isCompactAr && (
                  <div
                    data-testid="orbital-compact-ar-core"
                    className="px-3.5 py-2 rounded-xl border-2 border-[#1B263B]/25 bg-slate-200/80 text-[#1B263B] flex flex-col items-center justify-center shrink-0 min-h-[48px]"
                    title="Lõi khí hiếm Argon: 1s² 2s² 2p⁶ 3s² 3p⁶ (18 electron cố định)"
                  >
                    <span className="text-sm sm:text-base font-black">[Ar]</span>
                    <span className="text-[13px] font-bold text-slate-600">18e lõi cố định</span>
                  </div>
                )}

                {visibleSubshells.map((sub) => {
                  const subArr = displayBoxes[sub.key] || [];
                  const subTotal = subArr.reduce((a, b) => a + b, 0);
                  return (
                    <div key={sub.key} data-testid={`orbital-subshell-${sub.key}`} className="flex flex-col items-center gap-1">
                      <div className="flex items-center">
                        {subArr.map((val, bi) => {
                          const isJustRemoved =
                            ionSimActive &&
                            lastSimEvent?.kind === 'remove' &&
                            lastSimEvent.subKey === sub.key &&
                            lastSimEvent.boxIdx === bi;
                          const isJustAdded =
                            ionSimActive &&
                            lastSimEvent?.kind === 'add' &&
                            lastSimEvent.subKey === sub.key &&
                            lastSimEvent.boxIdx === bi;
                          return (
                            <button
                              key={bi}
                              type="button"
                              onClick={() => { if (!ionSimActive) toggleBox(sub.key, bi); }}
                              aria-label={`Phân lớp ${sub.label} ô ${bi + 1}: ${
                                val === 0 ? 'trống' : val === 1 ? '1 electron độc thân' : '2 electron ghép đôi'
                              }`}
                              className={`relative w-11 h-11 sm:w-12 sm:h-12 border-2 flex items-center justify-center text-lg sm:text-xl font-black transition select-none ${
                                ionSimActive ? 'cursor-default' : 'cursor-pointer'
                              } ${bi > 0 ? '-ml-[2px]' : 'rounded-l-lg'} ${
                                bi === subArr.length - 1 ? 'rounded-r-lg' : ''
                              } ${
                                isJustRemoved
                                  ? 'bg-red-50 border-red-500 text-red-600 z-10'
                                  : isJustAdded
                                    ? 'bg-emerald-50 border-emerald-500 text-emerald-700 z-10'
                                    : val === 0
                                      ? 'bg-white border-slate-300 text-slate-300 hover:border-[#C93C1B]'
                                      : val === 1
                                        ? 'bg-amber-50 border-amber-400 text-[#C93C1B]'
                                        : 'bg-blue-50 border-blue-500 text-[#1B263B]'
                              }`}
                              title={`Phân lớp ${sub.label} – ô #${bi + 1} (n + l = ${sub.nPlusL})`}
                            >
                              {isJustRemoved && (
                                <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 text-[13px] font-black text-red-600 whitespace-nowrap">
                                  ↗−1e
                                </span>
                              )}
                              {isJustAdded && (
                                <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 text-[13px] font-black text-emerald-700 whitespace-nowrap">
                                  ↙+1e
                                </span>
                              )}
                              {val === 0 ? '' : val === 1 ? '↑' : '↑↓'}
                            </button>
                          );
                        })}
                      </div>
                      <div className="text-xs font-extrabold text-[#1B263B]">
                        {sub.label}
                        <sup className="text-[#C93C1B]">{subTotal > 0 ? subTotal : ''}</sup>
                      </div>
                      {!isCompactAr && (
                        <span
                          className="text-[13px] font-mono font-semibold text-slate-500"
                          title={`Số lượng tử chính n = ${sub.n}, số lượng tử phụ l = ${sub.l} → n + l = ${sub.nPlusL}`}
                        >
                          n+l={sub.nPlusL}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {showEnergyDiagram && !isCompactAr && (
              <OrbitalEnergyDiagramPanel
                boxes={displayBoxes}
                highlightEvent={ionSimActive ? lastSimEvent : null}
                show4p={true}
              />
            )}

            {!isCompactAr && (
              <div
                data-testid="orbital-order-explanation"
                className="text-[13px] sm:text-xs text-slate-600 bg-white/90 border border-slate-200/80 rounded-xl px-3 py-2 leading-relaxed"
              >
                <b className="text-[#1B263B]">Ghi nhớ:</b> Điền vào phân lớp trống theo năng lượng (<b>4s → 3d → 4p</b>). Khi viết cấu hình e, gom theo số thứ tự lớp (<b>n = 1 → 2 → 3 → 4</b>) nên <b>3d đứng trước 4s</b> – khi 3d đã có e, năng lượng 3d thường hạ thấp hơn 4s.
              </div>
            )}
          </div>

          {/* 2 câu hỏi chốt nhanh */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 space-y-2">
              <div className="text-xs font-extrabold text-[#1B263B]">
                {isCompactAr
                  ? `1. Số electron ở phân lớp ngoài cùng (3d) của ${curAo.symbol}:`
                  : `1. Số electron lớp ngoài cùng của ${curAo.symbol}:`}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {outerButtons.map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => {
                      setOuterAns(String(num));
                      setAoFeedback(null);
                    }}
                    className={`w-9 h-9 rounded-xl text-sm font-extrabold border-2 cursor-pointer ${
                      outerAns === String(num)
                        ? 'bg-[#C93C1B] text-white border-[#C93C1B]'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-[#1B263B]'
                    }`}
                  >
                    {num}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 space-y-2">
              <div className="text-xs font-extrabold text-[#1B263B]">
                2. Số electron độc thân của {curAo.symbol}:
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[0, 1, 2, 3, 4, 5, 6].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => {
                      setUnpairedAns(String(num));
                      setAoFeedback(null);
                    }}
                    className={`w-9 h-9 rounded-xl text-sm font-extrabold border-2 cursor-pointer ${
                      unpairedAns === String(num)
                        ? 'bg-[#1B263B] text-white border-[#1B263B]'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-[#1B263B]'
                    }`}
                  >
                    {num}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <StudentStickyActionBar isStudentView={isStudentView} className="flex flex-wrap gap-2">
            <Button
              variant={aoFeedback?.ok ? 'secondary' : 'primary'}
              size="md"
              data-testid="orbital-check-btn"
              onClick={checkOrbital}
              leftIcon={<Check className="w-4 h-4" />}
            >
              Kiểm tra
            </Button>
            <Button
              variant="secondary"
              size="md"
              onClick={() => {
                setBoxes(createEmptyOrbitals());
                setOuterAns('');
                setUnpairedAns('');
                setAoFeedback(null);
              }}
            >
              Xóa hết
            </Button>
            {!isStudentView && (
            <Button variant="secondary" size="md" onClick={loadAoSample} leftIcon={<Eye className="w-4 h-4" />}>
              Đáp án mẫu
            </Button>
            )}
          </StudentStickyActionBar>

          <ThanhCau
            index={safeAoIdx}
            total={aoItems.length}
            statuses={baiLamAo.statuses}
            onChangeIndex={resetAo}
            canRedo={Boolean(aoFeedback)}
            onRedo={handleRedoAo}
            soundEnabled={soundEnabled}
          />

          {aoFeedback && (
            <FeedbackBanner
              tone={aoFeedback.ok ? 'ok' : 'bad'}
              title={aoFeedback.ok ? '✓ Đúng' : '✗ Sai'}
            >
              {aoFeedback.msgs.map((m, i) => (
                <div key={i} className="font-medium">
                  <ChemText text={m} />
                </div>
              ))}
              {aoFeedback.ok && (
                <div className="pt-1 text-[#1B263B]">
                  <b>Bản chất:</b> <ChemText text={curAo.coreExplanation} />
                </div>
              )}
            </FeedbackBanner>
          )}
        </div>
      )}

      {tab === 'trend' && curTrend && (
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="px-3 py-1 rounded-lg bg-[#FFFBEB] text-[#92400E] border border-amber-200 text-[13px] font-bold">
              {curTrend.property}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {trendItems.map((tr, i) => (
                <button
                  key={tr.id}
                  type="button"
                  onClick={() => resetTrend(i)}
                  className={`min-h-[38px] px-3 py-1 rounded-xl text-[13px] font-bold border cursor-pointer ${
                    safeTrendIdx === i
                      ? 'bg-[#1B263B] text-white border-[#1B263B]'
                      : 'bg-slate-50 text-[#475569] border-slate-200'
                  }`}
                >
                  Bài {i + 1}
                </button>
              ))}
            </div>
          </div>

          <h3 className="chem-question-text"><ChemText text={curTrend.prompt} /></h3>

          {/* Khung sắp xếp theo thứ tự tăng dần */}
          <div className="bg-slate-50 border-2 border-dashed border-slate-300 rounded-2xl p-4 flex flex-wrap items-center justify-center gap-2 min-h-[76px]">
            {curTrend.correctOrder.map((_, slotIdx) => {
              const chosen = selectedOrder[slotIdx];
              return (
                <React.Fragment key={slotIdx}>
                  {slotIdx > 0 && <span className="text-xl font-bold text-[#C93C1B]">&lt;</span>}
                  <button
                    type="button"
                    onClick={() => chosen && setSelectedOrder((p) => p.filter((x) => x !== chosen))}
                    className={`min-h-[44px] min-w-[105px] px-3.5 py-2.5 rounded-xl border-2 text-[16px] font-semibold transition cursor-pointer ${
                      chosen
                        ? 'bg-[#1B263B] text-white border-[#1B263B] hover:bg-[#B91C1C] hover:border-[#B91C1C]'
                        : 'bg-white text-[#475569] border-dashed border-slate-300'
                    }`}
                    title={chosen ? 'Bấm để bỏ chọn' : 'Chưa chọn'}
                  >
                    {chosen || `Vị trí #${slotIdx + 1}`}
                  </button>
                </React.Fragment>
              );
            })}
          </div>

          {/* Kho thẻ nguyên tố */}
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            {curTrend.pool.map((el) => {
              const used = selectedOrder.includes(el);
              return (
                <button
                  key={el}
                  type="button"
                  disabled={used}
                  onClick={() => handleTrendPick(el)}
                  className={`min-h-[44px] px-4 py-2.5 rounded-xl border-2 text-[16px] font-medium transition ${
                    used
                      ? 'bg-slate-100 text-[#475569] opacity-50 border-slate-200 cursor-not-allowed'
                      : 'bg-white hover:border-[#1B263B] text-[#1B263B] border-slate-300 cursor-pointer'
                  }`}
                >
                  {el}
                </button>
              );
            })}
          </div>

          <StudentStickyActionBar isStudentView={isStudentView} className="flex flex-wrap gap-2">
            <Button
              variant={trendFeedback && !trendFeedback.incomplete ? 'secondary' : 'primary'}
              size="md"
              onClick={handleTrendCheck}
              leftIcon={<Check className="w-4 h-4" />}
            >
              Kiểm tra thứ tự
            </Button>
            <Button
              variant="secondary"
              size="md"
              onClick={() => {
                setSelectedOrder([]);
                setTrendFeedback(null);
              }}
            >
              Làm lại
            </Button>
            {!isStudentView && (
            <Button
              variant="secondary"
              size="md"
              onClick={() => {
                setSelectedOrder([...curTrend.correctOrder]);
                setTrendFeedback({
                  ok: true,
                  msg: `Đáp án chuẩn: ${curTrend.correctOrder.join(' < ')}.`,
                });
              }}
              leftIcon={<Eye className="w-4 h-4" />}
            >
              Đáp án mẫu
            </Button>
            )}
          </StudentStickyActionBar>

          <ThanhCau
            index={safeTrendIdx}
            total={trendItems.length}
            statuses={baiLamTrend.statuses}
            onChangeIndex={resetTrend}
            canRedo={Boolean(trendFeedback && !trendFeedback.incomplete)}
            onRedo={handleRedoTrend}
            soundEnabled={soundEnabled}
          />

          {trendFeedback && (() => {
            const canViewTrendAnswer = duocXemDapAn({
              laGiaoVien: !isStudentView,
              daDung: Boolean(!trendFeedback.incomplete && trendFeedback.ok),
            });
            return (
            <FeedbackBanner
              tone={trendFeedback.incomplete ? 'hint' : trendFeedback.ok ? 'ok' : 'bad'}
              title={
                trendFeedback.incomplete || trendFeedback.ok || canViewTrendAnswer
                  ? trendFeedback.msg
                  : 'Chưa đúng, em xếp lại rồi nộp nhé'
              }
            >
              {!trendFeedback.incomplete && canViewTrendAnswer && curTrend.coreExplanation && (
                <div className="mt-1 text-[#1B263B]">
                  <b>Giải thích bản chất:</b> <ChemText text={curTrend.coreExplanation} />
                </div>
              )}
            </FeedbackBanner>
            );
          })()}
        </div>
      )}

      <QuickGuideCard
        steps={[
          'Tab A: Bấm liên tiếp vào mỗi ô lượng tử để xoay vòng Trống → ↑ → ↑↓ → Trống. Với ion cation/anion cần tự tính tổng số e (Z − điện tích); đặc biệt với cation kim loại chuyển tiếp (Fe²⁺, Fe³⁺, Cu⁺, Cu²⁺, Cr³⁺, Zn²⁺) luôn mất e ở lớp ngoài cùng 4s trước rồi mới đến 3d (6 ion chuyển tiếp hiển thị ở bộ lọc Tất cả / Lớp 12 hoặc xem trong nút Mất / Nhận e).',
          'Tab B: Bấm lần lượt các thẻ nguyên tố từ nhỏ nhất đến lớn nhất để xếp dãy tăng dần; bấm thẻ đã đặt để gỡ ra.',
        ]}
      />
        </>
      )}
      </>
      )}
    </div>
  );
}
