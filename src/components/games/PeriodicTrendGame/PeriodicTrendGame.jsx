import React, { useState, useEffect, useMemo } from 'react';
import {
  Check, ArrowRight, RotateCcw, Filter, Sparkles, Eye, CheckCircle2, XCircle, AlertTriangle, X, Zap, BookOpen,
} from '../../Icons';
import { TeacherPanel, EmptyFilterState, GameHUD, QuickGuideCard } from '../../SharedUI';
import CurriculumFilterBar, { DIFFICULTY_BUCKETS } from '../../CurriculumFilterBar';
import SandboxModeBar from '../../shared/SandboxModeBar';
import Period3RadiusSlider from '../../shared/Period3RadiusSlider';
import { Ch2PeriodicStepsPanel, Ch2PeriodicTrapsPanel } from '../../shared/Grade10StagePanels';
import { HinhBanKinhSvg, HinhBanKinhIonSvg, HinhAcidBaseSvg } from '../../shared/Grade10TheoryDiagrams';
import { sortItemsByCurriculum, getLessonOrder } from '../../../data/curriculum';
import { useReportWorksheetItems, useIsStudentView } from '../../../utils/worksheetContext';
import KhungToanManHinh, { NutToanManHinh } from '../../shared/KhungToanManHinh';
import { useStudentTheoryState, renderStudentTheoryDrawer, StudentStickyActionBar, formatShortChapterLabel } from '../../shared/StudentMinimalUI';
import ThanhCau from '../../shared/ThanhCau';
import { useLuuBaiLam } from '../../../utils/luuBaiLam';
import { duocXemDapAn, coTheHienBayHayNham } from '../../../utils/xemDapAn';
import { FEATURES, formatPointsSuffix } from '../../../config/features';
import ChemText from '../../shared/ChemText';
import { Button, FeedbackBanner } from '../../shared/UiKit';
import {
  PERIODIC_DATA_36,
  getPeriodicElement,
  validatePeriodicOrder,
  isPeriodicElementEligible,
} from '../../../utils/chemEngine';
import { playSound, useGameTimer, getChapterLabel } from '../../../utils/helpers';
import {
  PERIODIC_ELEMENTS,
  PERIODIC_TREND_TOPICS,
} from '../../../data/periodicTrendData';
import Grade7PeriodicPanel from './Grade7PeriodicPanel';

const GRID_PERIODS = [1, 2, 3, 4];
const GRID_GROUPS = ['IA', 'IIA', 'IIIA', 'IVA', 'VA', 'VIA', 'VIIA'];

const DIFFICULTY_META = {
  1: { label: 'Mức 1 · Nhận biết', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  2: { label: 'Mức 2 · Thông hiểu', cls: 'bg-sky-50 text-sky-700 border-sky-200' },
  3: { label: 'Mức 3 · Vận dụng', cls: 'bg-amber-50 text-amber-800 border-amber-200' },
  4: { label: 'Mức 4 · Bắc cầu (chéo)', cls: 'bg-orange-50 text-[#C93C1B] border-orange-200' },
  5: { label: 'Mức 5 · Tổng hợp nâng cao', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
};

const XRAY_METRICS = [
  { id: 'electronegativity', label: 'Độ âm điện (χ)' },
  { id: 'atomicRadius', label: 'Bán kính (R, pm)' },
  { id: 'character', label: 'Tính Kim loại / Phi kim' },
  { id: 'acidBase', label: 'Oxide & Hydroxide (Acid / Base)' },
];

function defaultMetricsForItem(item) {
  if (!item) return { electronegativity: true, atomicRadius: false, character: false, acidBase: false };
  return {
    electronegativity: item.metricKey === 'electronegativity' || item.metricKey === 'character',
    atomicRadius: item.metricKey === 'atomicRadius',
    character: item.metricKey === 'character',
    acidBase: item.metricKey === 'acidBase',
  };
}

/**
 * Phân tích thứ tự sắp xếp sai trong Quy luật Tuần hoàn:
 * 1) Xếp ngược hoàn toàn chiều tăng dần ↔ giảm dần
 * 2) Xếp sai cặp chéo góc (khác cả chu kỳ và nhóm A) → gợi ý dùng nguyên tố trung gian bắc cầu trên cùng hàng/cột
 */
export function detectPeriodicTrendMisconception(item, orderPicked, elementsMap = PERIODIC_ELEMENTS) {
  const target = item?.answer || [];
  if (orderPicked.length !== target.length || target.length < 2) return null;

  const isReversed = target.every((sym, i) => orderPicked[target.length - 1 - i] === sym);
  if (isReversed) {
    const expectedDir = item.direction === 'asc' ? 'TĂNG DẦN (<)' : 'GIẢM DẦN (>)';
    return {
      kind: 'reversed',
      msg: `Bạn đang xếp ngược chiều đề bài hỏi (Tăng dần vs Giảm dần). Đề bài đang yêu cầu sắp xếp theo chiều ${expectedDir}.`,
    };
  }

  // Tìm cặp phần tử bị xếp ngược nhau và kiểm tra xem có nằm chéo góc (khác cả CK & Nhóm) không
  for (let i = 0; i < orderPicked.length; i++) {
    for (let j = i + 1; j < orderPicked.length; j++) {
      const a = orderPicked[i];
      const b = orderPicked[j];
      if (target.indexOf(a) > target.indexOf(b)) {
        const elA = elementsMap[a];
        const elB = elementsMap[b];
        if (elA && elB && elA.period !== elB.period && elA.group !== elB.group) {
          const allEls = Object.values(elementsMap);
          const candidateBridges = allEls.filter(
            (e) =>
              (e.period === elA.period && e.group === elB.group) ||
              (e.period === elB.period && e.group === elA.group),
          );
          const inSetBridge = candidateBridges.find((e) => (item.elements || []).includes(e.symbol));
          const bridge = inSetBridge || candidateBridges[0];
          const bridgeHint = bridge
            ? ` (ví dụ bắc cầu qua ${bridge.symbol} ở Chu kỳ ${bridge.period}, Nhóm ${bridge.group})`
            : '';
          return {
            kind: 'diagonal',
            msg: `Lỗi so sánh cặp chéo góc (${a} [CK ${elA.period}, nhóm ${elA.group}] vs ${b} [CK ${elB.period}, nhóm ${elB.group}]): Không so trực tiếp theo đường chéo – hãy dùng nguyên tố trung gian bắc cầu trên cùng hàng (cùng chu kỳ) hoặc cùng cột (cùng nhóm A)${bridgeHint}!`,
          };
        }
      }
    }
  }

  return {
    kind: 'row_col',
    msg: 'Kiểm tra lại thứ tự trong cùng chu kỳ (Z⁺ tăng → R giảm, χ tăng, tính phi kim tăng) hoặc cùng nhóm A (lớp e tăng → R tăng, χ giảm, tính kim loại tăng).',
  };
}

/* ---------- GAME 14: QUY LUẬT TUẦN HOÀN (LỚP 7 RIÊNG & LỚP 10) ---------- */
export default function PeriodicTrendGame(props) {
  const isGrade7Only =
    String(props.gradeFilter) === '7' ||
    (Array.isArray(props.items) && props.items.length > 0 && props.items.every((it) => it.grade === 7));
  if (isGrade7Only) {
    return <Grade7PeriodicPanel {...props} />;
  }
  return <PeriodicTrendGameInner {...props} />;
}

function PeriodicTrendGameInner({
  items,
  onScore,
  soundEnabled,
  teacherMode,
  globalStreak,
  onResetFilter,
  onTheoryViewChange,
}) {
  const isStudentView = useIsStudentView();
  const studentTheoryState = useStudentTheoryState();
  const [sectionTab, setSectionTab] = useState('practice'); // 'ch2_theory' | 'ch2_steps' | 'ch2_traps' | 'practice'
  const [topicFilter, setTopicFilter] = useState('all');
  const [practiceMode, setPracticeMode] = useState('kntt'); // 'kntt' | 'sandbox'
  const [sbElements, setSbElements] = useState(['K', 'Na', 'Mg', 'Al']);
  const [sbProperty, setSbProperty] = useState('electronegativity');
  const [sbDirection, setSbDirection] = useState('asc');
  const [sbPlacedMap, setSbPlacedMap] = useState({});
  const [sbSelectedCard, setSbSelectedCard] = useState(null);
  const [sbCellWarning, setSbCellWarning] = useState(null);
  const [sbOrderPicked, setSbOrderPicked] = useState([]);
  const [sbResult, setSbResult] = useState(null);
  const [sbShowHint, setSbShowHint] = useState(false);
  const [sbXray, setSbXray] = useState({ electronegativity: true, atomicRadius: true, character: false, acidBase: false });

  const [diffBucket, setDiffBucket] = useState('all');
  const [showCh2Theory, setShowCh2Theory] = useState(false);
  const [idx, setIdx] = useState(0);
  const [localScore, setLocalScore] = useState(0);
  const [scoredIds, setScoredIds] = useState(() => new Set());

  // Pha 1: Xếp nguyên tố lên lưới Chu kỳ x Nhóm
  const [showConfig, setShowConfig] = useState(true);
  const [selectedCard, setSelectedCard] = useState(null);
  const [placedMap, setPlacedMap] = useState({}); // { [symbol]: true }
  const [cellWarning, setCellWarning] = useState(null);

  // Pha 2: Chốt thứ tự so sánh
  const [orderPicked, setOrderPicked] = useState([]);
  const [orderNotice, setOrderNotice] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [submitOk, setSubmitOk] = useState(false);
  const [trendMisconception, setTrendMisconception] = useState(null);

  // Soi thông số đa chiều (Multi-Metric X-Ray)
  const [xrayFlags, setXrayFlags] = useState(() => defaultMetricsForItem(items[0]));

  const timer = useGameTimer(480);
  const { setRunning: setTimerRunning } = timer;
  const isTheoryTab = ['ch2_theory', 'ch2_steps', 'ch2_traps'].includes(sectionTab);
  const [theoryFullscreen, setTheoryFullscreen] = useState(false);
  useEffect(() => {
    if (!isTheoryTab) setTheoryFullscreen(false);
  }, [isTheoryTab]);

  useEffect(() => {
    setTimerRunning(!isTheoryTab);
    onTheoryViewChange?.(isTheoryTab);
    return () => onTheoryViewChange?.(false);
  }, [isTheoryTab, setTimerRunning, onTheoryViewChange]);

  const sortedItems = useMemo(() => sortItemsByCurriculum(items), [items]);

  const orderedTopics = useMemo(() => {
    return [...PERIODIC_TREND_TOPICS].sort((a, b) => {
      if (a.id === 'all') return -1;
      if (b.id === 'all') return 1;
      return getLessonOrder(a.id) - getLessonOrder(b.id);
    });
  }, []);

  const diffCounts = useMemo(() => {
    const base = topicFilter === 'all' ? sortedItems : sortedItems.filter((it) => it.topicId === topicFilter);
    const counts = { all: base.length, basic: 0, apply: 0, advanced: 0 };
    base.forEach((it) => {
      const d = Number(it.difficulty) || 2;
      if (d <= 2) counts.basic += 1;
      else if (d === 3) counts.apply += 1;
      else counts.advanced += 1;
    });
    return counts;
  }, [sortedItems, topicFilter]);

  useEffect(() => {
    if (diffBucket !== 'all' && (diffCounts[diffBucket] || 0) === 0) {
      setDiffBucket('all');
    }
  }, [diffBucket, diffCounts]);

  const filteredItems = useMemo(() => {
    const bucket = DIFFICULTY_BUCKETS.find((b) => b.id === diffBucket) || DIFFICULTY_BUCKETS[0];
    return sortedItems.filter((it) => {
      if (topicFilter !== 'all' && it.topicId !== topicFilter) return false;
      if (diffBucket !== 'all' && !bucket.match(Number(it.difficulty) || 2)) return false;
      return true;
    });
  }, [sortedItems, topicFilter, diffBucket]);

  useReportWorksheetItems(filteredItems);

  const baiLam = useLuuBaiLam('periodic_trend', filteredItems);

  const safeIdx = filteredItems.length > 0 ? Math.min(idx, filteredItems.length - 1) : 0;
  const item = filteredItems[safeIdx];
  const currentItemId = item?.id || '';

  const resetForItem = (targetItem) => {
    setSelectedCard(null);
    setPlacedMap({});
    setCellWarning(null);
    setOrderPicked([]);
    setOrderNotice(null);
    setSubmitted(false);
    setSubmitOk(false);
    setTrendMisconception(null);
    setXrayFlags(defaultMetricsForItem(targetItem));
  };

  const filterKey = useMemo(
    () => `${topicFilter}_${diffBucket}_${filteredItems.map((it) => it.id).join('|')}`,
    [topicFilter, diffBucket, filteredItems],
  );

  const prevFilterKeyRef = React.useRef(null);
  useEffect(() => {
    const isInitial = prevFilterKeyRef.current === null;
    prevFilterKeyRef.current = filterKey;
    setIdx(isInitial ? baiLam.savedInitialIndex : 0);
  }, [filterKey]);

  const hydratedItemIdRef = React.useRef('');

  useEffect(() => {
    if (!currentItemId) return;
    baiLam.setLastPosition(currentItemId, safeIdx);
    const saved = baiLam.getSaved(currentItemId);
    if (saved) {
      setSelectedCard(null);
      setPlacedMap(saved.placedMap || {});
      setCellWarning(null);
      setOrderPicked(Array.isArray(saved.orderPicked) ? saved.orderPicked : []);
      setOrderNotice(null);
      setSubmitted(Boolean(saved.submitted));
      setSubmitOk(Boolean(saved.submitOk));
      setTrendMisconception(saved.trendMisconception ?? null);
      setXrayFlags(defaultMetricsForItem(item));
    } else {
      resetForItem(item);
    }
    hydratedItemIdRef.current = currentItemId;
  }, [currentItemId]);

  useEffect(() => {
    if (!currentItemId || hydratedItemIdRef.current !== currentItemId) return;
    const hasDraft = Object.keys(placedMap || {}).length > 0 || orderPicked.length > 0 || submitted;
    if (!hasDraft && !baiLam.getSaved(currentItemId)) return;
    baiLam.recordState(currentItemId, {
      placedMap: { ...placedMap },
      orderPicked: [...orderPicked],
      submitted,
      submitOk,
      trendMisconception,
      result: submitted ? (submitOk ? 'dung' : 'sai') : null,
    });
  }, [currentItemId, placedMap, orderPicked, submitted, submitOk, trendMisconception]);

  const handleRedoCurrent = () => {
    if (item?.id) baiLam.clearState(item.id);
    resetForItem(item);
  };

  if (!items || items.length === 0) return <EmptyFilterState onReset={onResetFilter} />;
  if (!item) {
    return (
      <EmptyFilterState
        onReset={() => {
          setTopicFilter('all');
          setDiffBucket('all');
          if (onResetFilter) onResetFilter();
        }}
      />
    );
  }

  const diffMeta = DIFFICULTY_META[item.difficulty] || DIFFICULTY_META[1];
  const allPlaced = (item.elements || []).every((sym) => placedMap[sym]);

  const jump = (nextIdx) => {
    const clamped = Math.max(0, Math.min(Number(nextIdx) || 0, Math.max(0, filteredItems.length - 1)));
    setIdx(clamped);
    playSound('click', soundEnabled);
  };

  /* ---------- XỬ LÝ PHA 1: ĐẶT NGUYÊN TỐ VÀO Ô LƯỚI ---------- */
  const tryPlaceElement = (symbol, targetPeriod, targetGroup) => {
    const el = PERIODIC_ELEMENTS[symbol];
    if (!el) return;
    if (el.period === targetPeriod && el.group === targetGroup) {
      playSound('snap', soundEnabled);
      setPlacedMap((prev) => ({ ...prev, [symbol]: true }));
      setSelectedCard(null);
      setCellWarning(null);
      setOrderNotice(null);
    } else {
      playSound('wrong', soundEnabled);
      setCellWarning(
        `Chưa đúng ô. ${symbol} (Z = ${el.Z}, cấu hình ${el.electronConfig}) không nằm ở Chu kỳ ${targetPeriod}, Nhóm ${targetGroup}. Gợi ý: Số lớp e = Chu kỳ; Số e lớp ngoài cùng = Nhóm A.`,
      );
    }
  };

  const handleQuickPlaceAll = () => {
    const all = {};
    (item.elements || []).forEach((sym) => { all[sym] = true; });
    setPlacedMap(all);
    setSelectedCard(null);
    setCellWarning(null);
    setOrderNotice(null);
    playSound('snap', soundEnabled);
  };

  /* ---------- XỬ LÝ PHA 2: CHỐT THỨ TỰ SO SÁNH ---------- */
  const handleToggleOrder = (sym) => {
    if (submitted && submitOk) return;
    setSubmitted(false);
    setOrderNotice(null);
    setTrendMisconception(null);
    setOrderPicked((prev) => (prev.includes(sym) ? prev.filter((s) => s !== sym) : [...prev, sym]));
    playSound('click', soundEnabled);
  };

  const handleSubmitOrder = () => {
    const target = item.answer || [];
    if (!allPlaced) {
      playSound('wrong', soundEnabled);
      setOrderNotice('Hãy hoàn thành Pha 1 (xếp các nguyên tố lên lưới BTH hoặc bấm "Xếp nhanh vị trí") trước khi nộp bài.');
      return;
    }
    if (orderPicked.length !== target.length) {
      playSound('wrong', soundEnabled);
      setOrderNotice(`Hãy chọn đủ cả ${target.length} nguyên tố vào thanh thứ tự trước khi nộp bài.`);
      return;
    }
    setCellWarning(null);
    setOrderNotice(null);
    const ok = target.every((sym, i) => orderPicked[i] === sym);
    setSubmitted(true);
    setSubmitOk(ok);
    setXrayFlags(defaultMetricsForItem(item));

    if (ok) {
      playSound('correct', soundEnabled);
      setTrendMisconception(null);
      const already = scoredIds.has(item.id);
      if (!already) {
        setScoredIds((prev) => new Set(prev).add(item.id));
        if (FEATURES.scoring) {
          setLocalScore((s) => s + 25);
        }
      }
      onScore(already ? 0 : 25, true, { id: item.id, topic: item.topicName || item.title, title: item.title });
      baiLam.recordState(item.id, {
        placedMap: { ...placedMap },
        orderPicked: [...orderPicked],
        submitted: true,
        submitOk: true,
        trendMisconception: null,
        result: 'dung',
      });
    } else {
      playSound('wrong', soundEnabled);
      onScore(0, false, { id: item.id, topic: item.topicName || item.title, title: item.title });
      const mis = detectPeriodicTrendMisconception(item, orderPicked);
      setTrendMisconception(mis);
      baiLam.recordState(item.id, {
        placedMap: { ...placedMap },
        orderPicked: [...orderPicked],
        submitted: true,
        submitOk: false,
        trendMisconception: mis,
        result: 'sai',
      });
    }
  };

  const toggleXrayMetric = (key) => {
    setXrayFlags((prev) => ({ ...prev, [key]: !prev[key] }));
    playSound('click', soundEnabled);
  };

  const compareSign = item.direction === 'asc' ? '<' : '>';

  const sbAll36List = useMemo(() => Object.values(PERIODIC_DATA_36).sort((a, b) => a.Z - b.Z), []);
  const sbIneligible = useMemo(
    () => sbElements.filter((sym) => !isPeriodicElementEligible(sym, sbProperty)),
    [sbElements, sbProperty],
  );
  const sbComparableElements = useMemo(
    () => sbElements.filter((sym) => isPeriodicElementEligible(sym, sbProperty)),
    [sbElements, sbProperty],
  );
  const sbAllPlaced = sbElements.length >= 2 && sbElements.every((sym) => sbPlacedMap[sym]);

  const resetSandboxAll = () => {
    setSbPlacedMap({});
    setSbOrderPicked([]);
    setSbSelectedCard(null);
    setSbCellWarning(null);
    setSbResult(null);
    setSbShowHint(false);
    playSound('click', soundEnabled);
  };

  const loadSandboxSample = () => {
    if (sbComparableElements.length < 2) {
      playSound('wrong', soundEnabled);
      setSbResult({
        ok: false,
        expectedOrder: [],
        excluded: sbIneligible,
        feedback: `Cần ít nhất 2 nguyên tố có số liệu cho tiêu chí đang chọn (hiện không xét: ${sbIneligible.join(', ') || 'chưa đủ'}).`,
      });
      return;
    }
    const allPlacedObj = {};
    sbElements.forEach((s) => { allPlacedObj[s] = true; });
    setSbPlacedMap(allPlacedObj);
    setSbSelectedCard(null);
    setSbCellWarning(null);
    const plan = validatePeriodicOrder(sbElements, sbProperty, sbDirection, []);
    setSbOrderPicked(plan.expectedOrder);
    const solved = validatePeriodicOrder(sbElements, sbProperty, sbDirection, plan.expectedOrder);
    setSbResult(solved);
    setSbXray({
      electronegativity: sbProperty === 'electronegativity',
      atomicRadius: sbProperty === 'atomicRadius',
      character: sbProperty === 'metal',
      acidBase: sbProperty === 'acid_strength' || sbProperty === 'base_strength',
    });
    playSound('snap', soundEnabled);
  };

  const toggleSandboxElement = (sym) => {
    const isActive = sbElements.includes(sym);
    if (!isActive && !isPeriodicElementEligible(sym, sbProperty)) {
      playSound('wrong', soundEnabled);
      return;
    }
    setSbResult(null);
    setSbOrderPicked([]);
    setSbPlacedMap({});
    setSbSelectedCard(null);
    setSbCellWarning(null);
    setSbElements((prev) => {
      if (prev.includes(sym)) {
        return prev.length <= 2 ? prev : prev.filter((x) => x !== sym);
      }
      if (prev.length >= 6) return prev;
      return [...prev, sym];
    });
    playSound('click', soundEnabled);
  };

  const applySandboxPreset = (els, prop = 'electronegativity', dir = 'asc') => {
    setSbElements(els);
    setSbProperty(prop);
    setSbDirection(dir);
    setSbPlacedMap({});
    setSbOrderPicked([]);
    setSbSelectedCard(null);
    setSbCellWarning(null);
    setSbResult(null);
    playSound('click', soundEnabled);
  };

  const tryPlaceSbElement = (sym, per, grp) => {
    const el = getPeriodicElement(sym);
    if (!el) return;
    if (el.period === per && el.group === grp) {
      playSound('snap', soundEnabled);
      setSbPlacedMap((p) => ({ ...p, [sym]: true }));
      setSbSelectedCard(null);
      setSbCellWarning(null);
    } else {
      playSound('wrong', soundEnabled);
      setSbCellWarning(`Chưa đúng ô. ${sym} (Z = ${el.Z}, ${el.electronConfig}) nằm ở Chu kỳ ${el.period}, Nhóm ${el.group}.`);
    }
  };

  const handleSubmitSandboxOrder = () => {
    if (sbOrderPicked.length < sbComparableElements.length) {
      playSound('wrong', soundEnabled);
      setSbResult({
        ok: false,
        incomplete: true,
        feedback: `Hãy chọn đủ ${sbComparableElements.length} nguyên tố vào thanh thứ tự trước khi nộp bài.`,
      });
      return;
    }
    const res = validatePeriodicOrder(sbElements, sbProperty, sbDirection, sbOrderPicked);
    setSbResult(res);
    if (res.ok) {
      playSound('correct', soundEnabled);
      onScore(25, true, { id: `sb_pt_${sbElements.join('_')}_${sbProperty}`, topic: 'Bài tập Tự do – Quy luật BTH', title: sbElements.join(', ') });
    } else {
      playSound('wrong', soundEnabled);
      onScore(0, false, { id: `sb_pt_${sbElements.join('_')}_${sbProperty}`, topic: 'Bài tập Tự do – Quy luật BTH', title: sbElements.join(', '), misconception: res.feedback });
    }
  };

  const studentTheory = renderStudentTheoryDrawer({
    state: studentTheoryState,
    soundEnabled,
    tabs: [
      {
        id: 'ch2_theory',
        label: 'Lý thuyết Ch. 2',
        render: () => (
          <div className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-[13.5px] text-slate-700 leading-relaxed">
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-2">
                <div className="font-black text-[#1B263B]">1. Xu hướng bán kính &amp; BTH</div>
                <div className="bg-white rounded-xl border border-slate-200 p-2 flex items-center justify-center min-h-[176px]">
                  <HinhBanKinhSvg className="w-full max-w-[480px] max-h-[164px] h-auto block select-none" />
                </div>
              </div>
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-2">
                <div className="font-black text-[#1B263B]">2. Bán kính ion đẳng e</div>
                <div className="bg-white rounded-xl border border-slate-200 p-2 flex items-center justify-center min-h-[176px]">
                  <HinhBanKinhIonSvg className="w-full max-w-[480px] max-h-[164px] h-auto block select-none" />
                </div>
              </div>
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-2">
                <div className="font-black text-[#1B263B]">3. Tính Acid – Base (CK 3)</div>
                <div className="bg-white rounded-xl border border-slate-200 p-2 flex items-center justify-center min-h-[176px]">
                  <HinhAcidBaseSvg className="w-full max-w-[480px] max-h-[164px] h-auto block select-none" />
                </div>
              </div>
            </div>
            <Period3RadiusSlider soundEnabled={soundEnabled} defaultOpen />
          </div>
        ),
      },
      {
        id: 'ch2_steps',
        label: 'Quy trình giải',
        render: ({ close }) => (
          <Ch2PeriodicStepsPanel soundEnabled={soundEnabled} onGoStage={() => close()} />
        ),
      },
      {
        id: 'ch2_traps',
        label: 'Bẫy hay gặp (4)',
        render: ({ close }) => (
          <Ch2PeriodicTrapsPanel soundEnabled={soundEnabled} onGoStage={() => close()} />
        ),
      },
    ],
  });

  return (
    <div className="space-y-4 min-w-0">
      {/* Thanh chuyển 4 chặng nằm TRÊN CÙNG (ẩn ở màn hình học sinh; gom Lý thuyết/Bẫy vào nút "Lý thuyết") */}
      {!isStudentView && (
      <div
        data-testid="periodic-subtab-bar"
        className="w-full bg-[#1B263B] rounded-2xl p-2 flex flex-wrap items-center gap-1.5 shadow-xs"
      >
        <button
          type="button"
          data-testid="periodic-tab-theory"
          onClick={() => { setSectionTab('ch2_theory'); playSound('click', soundEnabled); }}
          className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer flex items-center gap-1.5 transition ${
            sectionTab === 'ch2_theory' ? 'bg-amber-400 text-[#1B263B]' : 'bg-white/15 text-slate-200 hover:bg-white/25'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" /> 1. Lý thuyết &amp; Thanh trượt Ch. 2
        </button>
        <button
          type="button"
          data-testid="periodic-tab-steps"
          onClick={() => { setSectionTab('ch2_steps'); playSound('click', soundEnabled); }}
          className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer transition ${
            sectionTab === 'ch2_steps' ? 'bg-amber-400 text-[#1B263B]' : 'bg-white/15 text-slate-200 hover:bg-white/25'
          }`}
        >
          2. Quy trình giải mẫu
        </button>
        <button
          type="button"
          data-testid="periodic-tab-traps"
          onClick={() => { setSectionTab('ch2_traps'); playSound('click', soundEnabled); }}
          className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer transition ${
            sectionTab === 'ch2_traps' ? 'bg-amber-400 text-[#1B263B]' : 'bg-white/15 text-slate-200 hover:bg-white/25'
          }`}
        >
          3. Bẫy hay gặp (4)
        </button>
        <button
          type="button"
          data-testid="periodic-tab-practice"
          onClick={() => { setSectionTab('practice'); playSound('click', soundEnabled); }}
          className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer flex items-center gap-1.5 transition ${
            sectionTab === 'practice' ? 'bg-[#C93C1B] text-white' : 'bg-white/15 text-slate-200 hover:bg-white/25'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" /> 4. Bài tập Quy luật BTH ({items.length})
        </button>
        {isTheoryTab && (
          <NutToanManHinh
            onClick={() => setTheoryFullscreen(true)}
            tone="dark"
            teacherMode={teacherMode}
            className="ml-auto"
            testId="periodic-fullscreen-btn"
          />
        )}
      </div>
      )}

      {(!isTheoryTab || isStudentView) && (
      <GameHUD
        studentLine={`Câu ${safeIdx + 1}/${filteredItems.length} · ${formatShortChapterLabel(getChapterLabel(item.grade, item.chapterId)) || 'Chương 2'}`}
        studentTheoryButton={studentTheory?.button}
        label={practiceMode === 'sandbox' ? 'Bài tập tự do • So sánh quy luật BTH (Z = 1 → 36)' : `Hóa học 10 • ${item.topicName}`}
        title={practiceMode === 'sandbox' ? `Tự do (${sbElements.length} nguyên tố)` : `Câu #${safeIdx + 1} / ${filteredItems.length}`}
        subtitle={practiceMode === 'sandbox' ? 'Pha 1: Xếp lưới · Pha 2: Xếp thứ tự · X-Ray 36 nguyên tố' : getChapterLabel(item.grade, item.chapterId)}
        timer={timer}
        score={localScore}
        streak={globalStreak}
        selector={
          <button
            type="button"
            onClick={() => { setShowConfig((v) => !v); playSound('click', soundEnabled); }}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer flex items-center gap-1.5 transition ${
              showConfig ? 'bg-amber-400 text-[#1B263B]' : 'bg-white/15 text-slate-200 hover:bg-white/25'
            }`}
          >
            <Eye className="w-3.5 h-3.5" /> {showConfig ? 'Đang hiện cấu hình e' : 'Hiện cấu hình e'}
          </button>
        }
      />
      )}

      {isStudentView && studentTheory?.panel}

      {!isStudentView && isTheoryTab ? (
        <KhungToanManHinh
          isOpen={theoryFullscreen}
          onOpenChange={setTheoryFullscreen}
          title={
            sectionTab === 'ch2_theory'
              ? 'Bảng tuần hoàn · Lý thuyết Chương 2'
              : sectionTab === 'ch2_steps'
                ? 'Bảng tuần hoàn · Quy trình giải mẫu'
                : 'Bảng tuần hoàn · Bẫy hay gặp'
          }
          testId="periodic-fullscreen-frame"
        >
          {sectionTab === 'ch2_theory' ? (
            <div data-testid="ch2-theory-stage-panel" className="space-y-4">
              <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-extrabold uppercase tracking-wider text-[#C93C1B]">
                      Chặng 1 · Lý thuyết &amp; Minh họa trực quan · Chương 2: Bảng tuần hoàn
                    </div>
                    <div className="text-[15px] sm:text-base font-black text-[#1B263B]">
                      Quy tắc vị trí (Nhóm A / B), Bán kính ion đẳng electron &amp; Quy luật Acid – Base
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => { setSectionTab('ch2_steps'); playSound('click', soundEnabled); }}
                    className="px-3.5 py-2 rounded-xl text-xs font-bold bg-[#1B263B] text-white cursor-pointer"
                  >
                    Sang Chặng 2: Quy trình giải mẫu →
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-[13.5px] text-slate-700 leading-relaxed">
                  <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-2 flex flex-col">
                    <div className="font-black text-[#1B263B]">1. Quy tắc Nhóm B, Xu hướng &amp; Ngoại lệ BTH</div>
                    <div className="bg-white rounded-xl border border-slate-200 p-2 flex items-center justify-center min-h-[188px]">
                      <HinhBanKinhSvg testId="ch2-theory-bankinh-svg" className="w-full max-w-[480px] max-h-[174px] h-auto block select-none" />
                    </div>
                    <div>• Cấu hình <b>(n−1)dˣ nsʸ</b>: x+y ∈ &#123;3..7&#125; → <b>IIIB–VIIB</b>; x+y ∈ &#123;8, 9, 10&#125; → <b>VIIIB</b>; x+y = 11 → <b>IB</b>; x+y = 12 → <b>IIB</b>.</div>
                    <div>• Ngoại lệ: <b>He (1s²)</b> họ s nhưng thuộc nhóm <b>VIIIA</b>; <b>H</b> là phi kim ở <b>IA</b>.</div>
                  </div>
                  <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-2 flex flex-col">
                    <div className="font-black text-[#1B263B]">2. Bán kính ion đẳng e &amp; Cùng NT</div>
                    <div className="bg-white rounded-xl border border-slate-200 p-2 flex items-center justify-center min-h-[188px]">
                      <HinhBanKinhIonSvg testId="ch2-theory-bankinh-ion-svg" className="w-full max-w-[480px] max-h-[174px] h-auto block select-none" />
                    </div>
                    <div>• Đẳng 10e: <b>Al³⁺ &lt; Mg²⁺ &lt; Na⁺ &lt; F⁻ &lt; O²⁻ &lt; N³⁻</b> (cùng số lớp, Z càng lớn hạt nhân hút vỏ càng co nhỏ).</div>
                    <div>• Cùng 1 nguyên tố: <b>r(cation) &lt; r(nguyên tử) &lt; r(anion)</b>.</div>
                  </div>
                  <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-2 flex flex-col">
                    <div className="font-black text-[#1B263B]">3. Tính Acid – Base (CK &amp; Nhóm A)</div>
                    <div className="bg-white rounded-xl border border-slate-200 p-2 flex items-center justify-center min-h-[188px]">
                      <HinhAcidBaseSvg testId="ch2-theory-acidbase-svg" className="w-full max-w-[480px] max-h-[174px] h-auto block select-none" />
                    </div>
                    <div>• Cùng CK (→): Base giảm, Acid tăng (NaOH &gt; Mg(OH)₂ &gt; Al(OH)₃; H₂SiO₃ &lt; H₃PO₄ &lt; H₂SO₄ &lt; HClO₄).</div>
                    <div>• Cùng nhóm A (↓): Base tăng, Oxoacid giảm (trái chiều HX: HF &lt; HCl &lt; HBr &lt; HI).</div>
                  </div>
                </div>
              </div>
              <Period3RadiusSlider soundEnabled={soundEnabled} />
            </div>
          ) : sectionTab === 'ch2_steps' ? (
            <Ch2PeriodicStepsPanel
              soundEnabled={soundEnabled}
              onGoStage={(next) => setSectionTab(next)}
            />
          ) : (
            <Ch2PeriodicTrapsPanel
              soundEnabled={soundEnabled}
              onGoStage={(next) => setSectionTab(next)}
            />
          )}
        </KhungToanManHinh>
      ) : (
      <>
      <SandboxModeBar
        mode={practiceMode}
        onChange={(m) => {
          setPracticeMode(m);
          setSbResult(null);
          setSbCellWarning(null);
          setSbSelectedCard(null);
          setSbPlacedMap({});
          setSbOrderPicked([]);
          resetForItem(item);
          playSound('click', soundEnabled);
        }}
        testPrefix="periodic"
      />

      <Period3RadiusSlider soundEnabled={soundEnabled} />

      {practiceMode === 'sandbox' ? (
        <div className="space-y-4" data-testid="periodic-sandbox-panel">
          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-extrabold uppercase text-[#1B263B]">
                1. Chọn 2–6 nguyên tố từ Z = 1 → 36 (đang chọn: {sbElements.join(', ')})
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { label: 'K, Na, Mg, Al (Chéo)', els: ['K', 'Na', 'Mg', 'Al'], prop: 'electronegativity', dir: 'asc' },
                  { label: 'C, Se, O (Bằng χ)', els: ['C', 'Se', 'O'], prop: 'electronegativity', dir: 'asc' },
                  { label: 'P, S, O, F (Bán kính R)', els: ['P', 'S', 'O', 'F'], prop: 'atomicRadius', dir: 'desc' },
                  { label: 'Cr, Fe, Cu, Zn (3d)', els: ['Cr', 'Fe', 'Cu', 'Zn'], prop: 'atomicRadius', dir: 'desc' },
                ].map((pr) => (
                  <button
                    key={pr.label}
                    type="button"
                    onClick={() => applySandboxPreset(pr.els, pr.prop, pr.dir)}
                    className="px-2.5 py-1 rounded-lg text-[13px] font-bold bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-950 cursor-pointer"
                  >
                    {pr.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto p-2 bg-[#F4F6F9] rounded-xl border border-slate-200">
              {sbAll36List.map((el) => {
                const active = sbElements.includes(el.symbol);
                const eligible = isPeriodicElementEligible(el.symbol, sbProperty);
                const locked = !active && !eligible;
                return (
                  <button
                    key={el.symbol}
                    type="button"
                    disabled={locked}
                    data-testid={`periodic-sb-pick-${el.symbol}`}
                    title={locked ? `${el.symbol} (${el.character}) không có số liệu cho tiêu chí đang chọn` : `${el.symbol} (Z=${el.Z})`}
                    onClick={() => toggleSandboxElement(el.symbol)}
                    className={`px-2 py-1 rounded-lg text-xs font-extrabold border transition ${
                      active
                        ? !eligible
                          ? 'bg-red-600 text-white border-red-700 cursor-pointer'
                          : 'bg-[#1B263B] text-white border-[#1B263B] cursor-pointer'
                        : locked
                          ? 'bg-slate-100 text-slate-400 border-slate-200 opacity-50 cursor-not-allowed'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-[#C93C1B] cursor-pointer'
                    }`}
                  >
                    {el.symbol} <span className="text-[13px] opacity-70">{el.Z}</span>
                    {!eligible && <span className="ml-0.5 text-[13px] opacity-75">✕</span>}
                  </button>
                );
              })}
            </div>

            {sbIneligible.length > 0 && (
              <div
                data-testid="periodic-sandbox-ineligible-warning"
                className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-amber-50 border border-amber-300 text-xs font-bold text-amber-950"
              >
                <span>
                  Khí hiếm / nguyên tố chưa có dữ liệu ở tiêu chí này: <b>{sbIneligible.join(', ')}</b> (ví dụ Khí hiếm He, Ne, Ar, Kr không có giá trị độ âm điện χ hay acid/base chuẩn).
                </span>
                {sbComparableElements.length >= 2 && (
                  <button
                    type="button"
                    onClick={() => {
                      setSbElements(sbComparableElements);
                      setSbOrderPicked((p) => p.filter((s) => sbComparableElements.includes(s)));
                      setSbResult(null);
                      playSound('click', soundEnabled);
                    }}
                    className="px-3 py-1 rounded-lg bg-[#C93C1B] text-white text-xs font-extrabold cursor-pointer shrink-0"
                  >
                    Bỏ {sbIneligible.join(', ')}
                  </button>
                )}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-extrabold text-slate-500 mr-1">Tiêu chí:</span>
                {[
                  { id: 'electronegativity', label: 'Độ âm điện (χ)' },
                  { id: 'atomicRadius', label: 'Bán kính (R)' },
                  { id: 'metal', label: 'Tính Kim loại' },
                  { id: 'acid_strength', label: 'Tính Acid' },
                  { id: 'base_strength', label: 'Tính Base' },
                ].map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => { setSbProperty(c.id); setSbOrderPicked([]); setSbResult(null); }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border cursor-pointer ${
                      sbProperty === c.id ? 'bg-[#C93C1B] text-white border-[#C93C1B]' : 'bg-slate-50 text-slate-700 border-slate-200'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-1.5">
                {[
                  { id: 'asc', label: 'Tăng dần (<)' },
                  { id: 'desc', label: 'Giảm dần (>)' },
                ].map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => { setSbDirection(d.id); setSbOrderPicked([]); setSbResult(null); }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border cursor-pointer ${
                      sbDirection === d.id ? 'bg-[#1B263B] text-white border-[#1B263B]' : 'bg-slate-50 text-slate-700 border-slate-200'
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Pha 1 Sandbox: Xếp vào lưới */}
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-extrabold text-[#1B263B]">
                  Pha 1: Chọn thẻ rồi bấm đúng ô Chu kỳ × Nhóm trên BTH
                </div>
                {!sbAllPlaced && (
                  <button
                    type="button"
                    onClick={() => {
                      const all = {};
                      sbElements.forEach((s) => { all[s] = true; });
                      setSbPlacedMap(all);
                      setSbSelectedCard(null);
                      setSbCellWarning(null);
                    }}
                    className="px-3 py-1 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 text-xs font-extrabold cursor-pointer flex items-center gap-1"
                  >
                    <Zap className="w-3.5 h-3.5" /> Xếp nhanh vị trí
                  </button>
                )}
              </div>

              {!sbAllPlaced && (
                <div className="flex flex-wrap gap-2 bg-slate-50 border border-slate-200 rounded-xl p-2.5">
                  {sbElements.map((sym) => {
                    const el = getPeriodicElement(sym);
                    if (!el) return null;
                    const placed = Boolean(sbPlacedMap[sym]);
                    return (
                      <button
                        key={sym}
                        type="button"
                        disabled={placed}
                        onClick={() => { setSbSelectedCard(sym); setSbCellWarning(null); }}
                        className={`px-3 py-1.5 rounded-xl border-2 text-xs font-extrabold cursor-pointer ${
                          placed
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-700 opacity-50'
                            : sbSelectedCard === sym
                              ? 'bg-orange-50 border-[#C93C1B] text-[#1B263B]'
                              : 'bg-white border-slate-300 text-[#1B263B]'
                        }`}
                      >
                        {el.symbol} (Z={el.Z}){showConfig ? ` · ${el.shortConfig || el.electronConfig}` : ''}
                      </button>
                    );
                  })}
                </div>
              )}

              {sbCellWarning && (
                <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-xs font-bold text-red-800">{sbCellWarning}</div>
              )}

              <div className="overflow-x-auto pb-1">
                <div className="min-w-[680px] bg-[#F4F6F9] border border-slate-200 rounded-2xl p-2.5 space-y-1.5">
                  <div className="grid grid-cols-9 gap-1">
                    <div className="px-1.5 py-1 rounded bg-[#1B263B] text-white text-[13px] font-extrabold text-center">CK \ N</div>
                    {[...GRID_GROUPS, 'VIIIA'].map((g) => (
                      <div key={g} className="px-1.5 py-1 rounded bg-[#1B263B] text-white text-[13px] font-extrabold text-center">{g}</div>
                    ))}
                    {GRID_PERIODS.map((per) => (
                      <React.Fragment key={per}>
                        <div className="px-1.5 py-1.5 rounded bg-slate-200 text-[#1B263B] text-[13px] font-black flex items-center justify-center">CK {per}</div>
                        {[...GRID_GROUPS, 'VIIIA'].map((grp) => {
                          const symHere = sbElements.find((sym) => {
                            const el = getPeriodicElement(sym);
                            return sbPlacedMap[sym] && el && el.period === per && el.group === grp;
                          });
                          const elHere = symHere ? getPeriodicElement(symHere) : null;
                          const invalidEmpty = per === 1 && grp !== 'IA' && grp !== 'VIIIA';
                          return (
                            <button
                              key={`${per}_${grp}`}
                              type="button"
                              disabled={invalidEmpty}
                              onClick={() => { if (sbSelectedCard && !elHere) tryPlaceSbElement(sbSelectedCard, per, grp); }}
                              className={`min-h-[54px] rounded-lg border p-1 text-left transition ${
                                invalidEmpty
                                  ? 'bg-slate-100/40 border-dashed border-slate-200 opacity-30'
                                  : elHere
                                    ? 'bg-white border-2 border-[#1B263B]'
                                    : sbSelectedCard
                                      ? 'bg-orange-50/60 border-dashed border-[#C93C1B] cursor-pointer'
                                      : 'bg-white/70 border-slate-200'
                              }`}
                            >
                              {elHere ? (
                                <div className="text-[13px] leading-tight">
                                  <div className="font-black text-[#1B263B]">{elHere.symbol} <span className="font-normal text-slate-500">{elHere.Z}</span></div>
                                  {sbResult && sbXray.electronegativity && (
                                    <div className="text-indigo-700 font-bold">χ={elHere.electronegativity ?? '—'}</div>
                                  )}
                                  {sbResult && sbXray.atomicRadius && (
                                    <div className="text-sky-700 font-bold">R={elHere.atomicRadius}</div>
                                  )}
                                </div>
                              ) : (
                                <div className="text-[13px] text-slate-300 text-center font-bold">{invalidEmpty ? '' : `${per}${grp}`}</div>
                              )}
                            </button>
                          );
                        })}
                      </React.Fragment>
                    ))}
                  </div>
                  {sbElements.some((s) => getPeriodicElement(s)?.group?.endsWith('B')) && (
                    <div className="pt-1.5 border-t border-slate-200 flex flex-wrap items-center gap-1.5">
                      <span className="text-[13px] font-extrabold text-slate-600">Chuyển tiếp CK 4 (Nhóm B):</span>
                      {['IIIB', 'IVB', 'VB', 'VIB', 'VIIB', 'VIIIB', 'IB', 'IIB'].map((bg) => {
                        const elsHere = sbElements.filter((s) => {
                          const el = getPeriodicElement(s);
                          return sbPlacedMap[s] && el && el.group === bg;
                        });
                        return (
                          <button
                            key={bg}
                            type="button"
                            onClick={() => { if (sbSelectedCard) tryPlaceSbElement(sbSelectedCard, 4, bg); }}
                            className="px-2 py-1 rounded border border-slate-300 bg-white text-[13px] font-bold text-[#1B263B] cursor-pointer"
                          >
                            {bg}{elsHere.length ? `: ${elsHere.join(', ')}` : ''}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Pha 2 Sandbox: Chốt thứ tự */}
            <div className={`space-y-2.5 pt-2 border-t border-slate-100 ${sbAllPlaced ? '' : 'opacity-60 pointer-events-none'}`}>
              <div className="text-xs font-extrabold text-[#1B263B]">
                Pha 2: Chọn thứ tự {sbDirection === 'asc' ? 'TĂNG DẦN (<)' : 'GIẢM DẦN (>)'}
              </div>
              <div className="min-h-[48px] bg-slate-50 border-2 border-dashed border-slate-300 rounded-xl p-2.5 flex flex-wrap items-center gap-2">
                {sbOrderPicked.length === 0 ? (
                  <span className="text-xs text-slate-400">Bấm các nguyên tố bên dưới theo đúng chiều đã chọn...</span>
                ) : (
                  sbOrderPicked.map((sym, i) => (
                    <React.Fragment key={sym}>
                      <button
                        type="button"
                        onClick={() => setSbOrderPicked((p) => p.filter((x) => x !== sym))}
                        className="px-3 py-1.5 rounded-xl bg-[#1B263B] text-white text-xs font-extrabold cursor-pointer"
                      >
                        {sym}
                      </button>
                      {i < sbOrderPicked.length - 1 && (
                        <span className="font-black text-[#C93C1B]">{sbDirection === 'asc' ? '<' : '>'}</span>
                      )}
                    </React.Fragment>
                  ))
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {sbElements.map((sym) => {
                  const used = sbOrderPicked.includes(sym);
                  const eligible = isPeriodicElementEligible(sym, sbProperty);
                  const isDisabled = used || !eligible;
                  return (
                    <button
                      key={sym}
                      type="button"
                      disabled={isDisabled}
                      onClick={() => { setSbOrderPicked((p) => [...p, sym]); setSbResult(null); }}
                      className={`px-3.5 py-2 rounded-xl border-2 text-xs font-extrabold ${
                        !eligible
                          ? 'bg-red-50 text-red-400 border-red-200 cursor-not-allowed line-through'
                          : used
                            ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                            : 'bg-white border-slate-300 hover:border-[#C93C1B] text-[#1B263B] cursor-pointer'
                      }`}
                    >
                      {sym}{!eligible ? ' (Không xét)' : ''}
                    </button>
                  );
                })}
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  data-testid="periodic-sandbox-submit-btn"
                  disabled={sbComparableElements.length < 2}
                  onClick={handleSubmitSandboxOrder}
                  className="bg-[#C93C1B] disabled:opacity-45 text-white font-extrabold text-xs px-5 py-2.5 rounded-xl cursor-pointer flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" /> Nộp bài &amp; Soi X-Ray
                </button>
                <button
                  type="button"
                  onClick={() => { setSbOrderPicked([]); setSbResult(null); playSound('click', soundEnabled); }}
                  className="bg-slate-100 text-slate-700 font-bold text-xs px-4 py-2.5 rounded-xl cursor-pointer"
                >
                  Chọn lại thứ tự
                </button>
                <button
                  type="button"
                  data-testid="periodic-sandbox-reset-btn"
                  onClick={resetSandboxAll}
                  className="bg-white border border-slate-200 text-slate-700 font-bold text-xs px-4 py-2.5 rounded-xl cursor-pointer flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Làm lại
                </button>
                <button
                  type="button"
                  onClick={() => { setSbShowHint((h) => !h); playSound('click', soundEnabled); }}
                  className="bg-indigo-50 text-indigo-700 border border-indigo-200 font-bold text-xs px-4 py-2.5 rounded-xl cursor-pointer"
                >
                  Gợi ý quy luật
                </button>
                {teacherMode && (
                  <button
                    type="button"
                    data-testid="periodic-sandbox-solve-btn"
                    onClick={loadSandboxSample}
                    className="bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold text-xs px-4 py-2.5 rounded-xl cursor-pointer flex items-center gap-1.5"
                  >
                    <Eye className="w-4 h-4" /> Đáp án mẫu
                  </button>
                )}
              </div>
              {sbShowHint && !sbResult && (
                <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-200 text-xs font-semibold text-indigo-900">
                  <b>Gợi ý nhanh:</b> Trong cùng Chu kỳ (trái → phải): Z tăng ⇒ R giảm, χ tăng, tính phi kim/acid tăng, tính kim loại/base giảm. Trong cùng Nhóm A (trên → dưới): số lớp e tăng ⇒ R tăng, χ giảm, tính kim loại/base tăng. Nếu khác cả CK &amp; Nhóm, dùng nguyên tố bắc cầu.
                </div>
              )}
            </div>

            {sbResult && (
              <div
                className={`rounded-2xl p-4 border space-y-2 text-xs sm:text-sm ${
                  sbResult.incomplete
                    ? 'bg-amber-50 border-amber-300 text-amber-900'
                    : sbResult.ok
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                      : 'bg-red-50 border-red-200 text-red-900'
                }`}
              >
                <div className="font-extrabold">{sbResult.feedback}</div>
                {!sbResult.incomplete && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {sbElements.map((sym) => {
                      const el = getPeriodicElement(sym);
                      if (!el) return null;
                      return (
                        <span key={sym} className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-bold text-[#1B263B]">
                          {el.symbol} (Z={el.Z}): χ={el.electronegativity ?? '—'} · R={el.atomicRadius}pm · {el.character}
                        </span>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      ) : (
        <>
      <TeacherPanel
        enabled={teacherMode}
        items={filteredItems}
        currentIndex={safeIdx}
        onSelectIndex={jump}
        currentItem={item}
      />

      {/* Thẻ Lý thuyết trọng tâm Chương 2 KNTT (ẩn ở màn hình học sinh vì đã gom vào nút Lý thuyết) */}
      {!isStudentView && (
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
        <button
          type="button"
          data-testid="pt-ch2-theory-toggle"
          onClick={() => { setShowCh2Theory((v) => !v); playSound('click', soundEnabled); }}
          className="w-full px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-left cursor-pointer hover:bg-slate-50 transition"
        >
          <span className="flex items-center gap-2 text-xs font-extrabold text-[#1B263B]">
            <BookOpen className="w-4 h-4 text-[#C93C1B] shrink-0" />
            <span>Lý thuyết Chương 2: Quy tắc Nhóm B · Bán kính ion đẳng e · Ngoại lệ Acid HF–HI vs HClO₄–HIO₄</span>
          </span>
          <span className="text-[13px] font-extrabold text-[#C93C1B]">
            {showCh2Theory ? '▴ Thu gọn' : '▾ Xem lý thuyết'}
          </span>
        </button>
        {showCh2Theory && (
          <div className="px-4 pb-4 pt-2 border-t border-slate-200 bg-[#F4F6F9] grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs text-slate-700 leading-relaxed" data-testid="pt-ch2-theory-body">
            <div className="bg-white p-3 rounded-xl border border-slate-200 space-y-1">
              <div className="font-black text-[#1B263B]">1. Quy tắc Nhóm B &amp; Ngoại lệ BTH</div>
              <div>• Cấu hình <b>(n−1)dˣnsʸ</b>: x+y ∈ &#123;3..7&#125; → <b>IIIB–VIIB</b>; x+y ∈ &#123;8, 9, 10&#125; → <b>VIIIB</b> (3 cột); x+y = 11 → <b>IB</b>; x+y = 12 → <b>IIB</b>.</div>
              <div>• Hai nguyên tố chu kì 4–5 cách nhau <b>11 đơn vị</b> (VD Ca Z=20 &amp; Ga Z=31) hoặc <b>25 đơn vị</b> ở CK 6–7 (xen 10e d / 14e f).</div>
              <div>• Ngoại lệ: <b>He (1s²)</b> họ s nhưng ở <b>VIIIA</b>; <b>H</b> là phi kim nhưng ở <b>IA</b>.</div>
            </div>
            <div className="bg-white p-3 rounded-xl border border-slate-200 space-y-1">
              <div className="font-black text-[#1B263B]">2. Bán kính ion đẳng e &amp; Cùng nguyên tố</div>
              <div>• Đẳng 10e: <b>N³⁻ &gt; O²⁻ &gt; F⁻ &gt; Ne &gt; Na⁺ &gt; Mg²⁺ &gt; Al³⁺</b>.</div>
              <div>• Đẳng 18e: <b>S²⁻ &gt; Cl⁻ &gt; Ar &gt; K⁺ &gt; Ca²⁺</b> (cùng số lớp, Z càng lớn hạt nhân kéo vỏ càng co nhỏ).</div>
              <div>• Cùng 1 nguyên tố: <b>r(cation) &lt; r(nguyên tử) &lt; r(anion)</b>.</div>
            </div>
            <div className="bg-white p-3 rounded-xl border border-slate-200 space-y-1">
              <div className="font-black text-[#1B263B]">3. Tính Acid – Base (Chu kì &amp; Nhóm A)</div>
              <div>• Trong nhóm A từ trên xuống: tính <b>base TĂNG</b> (Be(OH)₂ &lt; Mg(OH)₂ &lt; Ca(OH)₂), tính <b>acid cao nhất GIẢM</b> (HNO₃ &gt; H₃PO₄ &gt; H₃AsO₄).</div>
              <div>• <b>Bẫy ngược chiều:</b> hydrohalic acid <b>HF &lt; HCl &lt; HBr &lt; HI</b> (tăng xuống dưới), trái ngược với oxoacid <b>HClO₄ &gt; HBrO₄ &gt; HIO₄</b>!</div>
            </div>
          </div>
        )}
      </div>
      )}

      {/* Bộ lọc dạng quy luật — ẩn ở màn hình học sinh tối giản */}
      {!isStudentView && (
      <div className="bg-white rounded-2xl p-3.5 border border-slate-200 shadow-xs space-y-2">
        <div className="flex items-center justify-between gap-2 text-xs font-extrabold text-[#1B263B]">
          <span className="flex items-center gap-1.5 uppercase tracking-wider">
            <Filter className="w-3.5 h-3.5 text-[#C93C1B]" /> Lọc theo dạng quy luật tuần hoàn
          </span>
          {topicFilter !== 'all' && (
            <button
              type="button"
              onClick={() => setTopicFilter('all')}
              className="text-[13px] font-bold text-[#C93C1B] hover:underline cursor-pointer"
            >
              Xem tất cả ({items.length})
            </button>
          )}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {orderedTopics.map((tp) => {
            const count = tp.id === 'all' ? sortedItems.length : sortedItems.filter((it) => it.topicId === tp.id).length;
            if (count === 0) return null;
            return (
              <button
                key={tp.id}
                type="button"
                onClick={() => { setTopicFilter(tp.id); playSound('click', soundEnabled); }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                  topicFilter === tp.id
                    ? 'bg-[#1B263B] text-white border-[#1B263B]'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {tp.label} ({count})
              </button>
            );
          })}
        </div>
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100">
          <span className="text-[13px] font-extrabold uppercase text-slate-400 mr-1">Độ khó:</span>
          {DIFFICULTY_BUCKETS.filter((b) => b.id === 'all' || (diffCounts[b.id] || 0) > 0).map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => { setDiffBucket(b.id); setIdx(0); playSound('click', soundEnabled); }}
              className={`px-2.5 py-1 rounded-xl text-xs font-extrabold border transition cursor-pointer ${
                diffBucket === b.id
                  ? 'bg-[#C93C1B] text-white border-[#C93C1B]'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {b.label} ({diffCounts[b.id] || 0})
            </button>
          ))}
        </div>
      </div>
      )}

      {/* Đề bài */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-xs space-y-4 min-w-0 max-w-full">
        {!isStudentView && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-1 rounded-lg bg-[#1B263B] text-white text-xs font-extrabold">Hóa 10</span>
            <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold">{item.topicName}</span>
            <span className={`px-2.5 py-1 rounded-lg border text-xs font-extrabold ${diffMeta.cls}`}>{diffMeta.label}</span>
          </div>
          <span className="px-2.5 py-1 rounded-lg bg-orange-50 text-[#C93C1B] border border-orange-200 text-xs font-extrabold">
            {item.direction === 'asc' ? 'Chiều: Tăng dần (<)' : 'Chiều: Giảm dần (>)'}
          </span>
        </div>
        )}

        <div className="bg-[#F4F6F9] border border-slate-200 rounded-2xl p-4">
          {submitted && (
            <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-1">{item.title}</div>
          )}
          <h3 className="chem-question-text"><ChemText text={item.question} /></h3>
        </div>

        {/* PHA 1: THẺ NGUYÊN TỐ + LƯỚI BẢNG TUẦN HOÀN TƯƠNG TÁC */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs sm:text-sm font-extrabold text-[#1B263B] flex items-center gap-1.5">
              <span className="w-6 h-6 rounded-full bg-[#C93C1B] text-white text-xs font-black inline-flex items-center justify-center">1</span>
              <span>Pha 1: Kéo thả hoặc bấm chọn thẻ nguyên tố rồi bấm vào đúng ô Chu kỳ × Nhóm</span>
            </div>
            {!allPlaced && (
              <button
                type="button"
                data-testid="pt-quick-place-btn"
                onClick={handleQuickPlaceAll}
                className="px-3 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 text-xs font-extrabold cursor-pointer flex items-center gap-1"
                title="Tự động xếp nhanh các nguyên tố vào đúng vị trí"
              >
                <Zap className="w-3.5 h-3.5" /> Xếp nhanh vị trí
              </button>
            )}
          </div>

          {/* Khay thẻ nguyên tố chưa xếp */}
          {!allPlaced && (
            <div className="flex flex-wrap gap-2.5 bg-slate-50 border border-slate-200 rounded-2xl p-3">
              {(item.elements || []).map((sym) => {
                const el = PERIODIC_ELEMENTS[sym];
                const isPlaced = Boolean(placedMap[sym]);
                const isSel = selectedCard === sym;
                if (!el) return null;
                return (
                  <button
                    key={sym}
                    type="button"
                    draggable={!isPlaced}
                    disabled={isPlaced}
                    onDragStart={(e) => {
                      e.dataTransfer.setData('text/plain', sym);
                      setSelectedCard(sym);
                    }}
                    onClick={() => {
                      setSelectedCard((prev) => (prev === sym ? null : sym));
                      setCellWarning(null);
                      playSound('click', soundEnabled);
                    }}
                    className={`px-3.5 py-2.5 rounded-xl border-2 text-left transition cursor-pointer min-w-[115px] ${
                      isPlaced
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-700 opacity-55 cursor-default'
                        : isSel
                        ? 'bg-orange-50 border-[#C93C1B] text-[#1B263B] shadow-sm scale-[1.02]'
                        : 'bg-white border-slate-300 hover:border-[#1B263B] text-[#1B263B] shadow-2xs'
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-lg font-black">{el.symbol}</span>
                      <span className="text-[13px] font-bold text-slate-500">Z = {el.Z}</span>
                    </div>
                    <div className="text-[13px] font-semibold text-slate-600">{el.name}</div>
                    {showConfig && (
                      <div className="text-[13px] font-extrabold text-indigo-700 mt-0.5">{el.electronConfig}</div>
                    )}
                    {item.displayMode === 'oxide_hydroxide' && (
                      <div className="text-[13px] font-bold text-[#C93C1B] mt-0.5">
                        {el.highestOxide} · {el.hydroxide}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {cellWarning && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs sm:text-sm font-semibold text-red-800">
              {cellWarning}
            </div>
          )}

          {/* Màn hình Soi thông số đa chiều (Multi-Metric X-Ray) ngay sau khi nộp bài */}
          {submitted && (
            <div className="bg-indigo-50/80 border-2 border-indigo-200 rounded-2xl p-3.5 space-y-2">
              <div className="text-xs font-extrabold text-indigo-950 uppercase flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-[#C93C1B]" /> Soi thông số đa chiều (Multi-Metric X-Ray) – Tích chọn nhiều đại lượng để đối chiếu ngay trên ô nguyên tố:
              </div>
              <div className="flex flex-wrap gap-2">
                {XRAY_METRICS.map((m) => (
                  <label
                    key={m.id}
                    className={`px-3 py-1.5 rounded-xl border text-xs font-extrabold cursor-pointer flex items-center gap-2 transition ${
                      xrayFlags[m.id]
                        ? 'bg-[#1B263B] text-white border-[#1B263B]'
                        : 'bg-white text-slate-700 border-slate-300 hover:border-[#1B263B]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(xrayFlags[m.id])}
                      onChange={() => toggleXrayMetric(m.id)}
                      className="w-3.5 h-3.5 accent-[#E84A27]"
                    />
                    <span>{m.label}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Lưới Bảng tuần hoàn Chu kỳ (1–4) × Nhóm (IA–VIIA) */}
          <div className="w-full max-w-full overflow-x-auto pb-1">
            <div className="min-w-[560px] bg-[#F4F6F9] border border-slate-200 rounded-2xl p-2.5 sm:p-3 space-y-2">
              {allPlaced && (
                <div className="flex items-center justify-between text-[13px] font-bold text-indigo-700 bg-indigo-50/90 border border-indigo-200/70 rounded-xl px-3 py-1.5">
                  <span>→ Cùng chu kỳ (trái → phải): Z⁺ tăng, R giảm, χ tăng, tính phi kim &amp; acid tăng</span>
                  <span>↓ Cùng nhóm A (trên → dưới): Lớp e tăng, R tăng, χ giảm, tính kim loại &amp; base tăng</span>
                </div>
              )}

              <div className="grid grid-cols-8 gap-1.5 items-stretch">
                <div className="px-2 py-1.5 rounded-lg bg-[#1B263B] text-white text-[13px] font-extrabold flex items-center justify-center">
                  CK \ Nhóm
                </div>
                {GRID_GROUPS.map((grp) => (
                  <div
                    key={grp}
                    className="px-2 py-1.5 rounded-lg bg-[#1B263B] text-white text-xs font-extrabold text-center"
                  >
                    {grp}
                  </div>
                ))}

                {GRID_PERIODS.map((per) => (
                  <React.Fragment key={per}>
                    <div className="px-2 py-2 rounded-xl bg-slate-200/80 text-[#1B263B] text-xs font-black flex items-center justify-center">
                      CK {per}
                    </div>
                    {GRID_GROUPS.map((grp) => {
                      const placedSym = (item.elements || []).find((sym) => {
                        const el = PERIODIC_ELEMENTS[sym];
                        return placedMap[sym] && el && el.period === per && el.group === grp;
                      });
                      const placedEl = placedSym ? PERIODIC_ELEMENTS[placedSym] : null;
                      const bgEl = Object.values(PERIODIC_ELEMENTS).find(
                        (e) => e.period === per && e.group === grp,
                      );
                      const isDisabledEmpty = per === 1 && grp !== 'IA';

                      return (
                        <div
                          key={`${per}_${grp}`}
                          onDragOver={(e) => {
                            if (!isDisabledEmpty && !placedEl) e.preventDefault();
                          }}
                          onDrop={(e) => {
                            e.preventDefault();
                            if (isDisabledEmpty || placedEl) return;
                            const sym = e.dataTransfer.getData('text/plain') || selectedCard;
                            if (sym) tryPlaceElement(sym, per, grp);
                          }}
                          onClick={() => {
                            if (isDisabledEmpty || placedEl) return;
                            if (selectedCard) tryPlaceElement(selectedCard, per, grp);
                          }}
                          className={`rounded-xl border p-1.5 min-h-[76px] flex flex-col justify-between transition ${
                            isDisabledEmpty
                              ? 'bg-slate-100/50 border-dashed border-slate-200 opacity-30'
                              : placedEl
                              ? 'bg-white border-2 border-[#1B263B] shadow-xs'
                              : selectedCard
                              ? 'bg-orange-50/50 border-2 border-dashed border-[#C93C1B]/60 hover:bg-orange-100/60 cursor-pointer'
                              : 'bg-white/70 border-slate-200'
                          }`}
                        >
                          {placedEl ? (
                            <div className="space-y-1">
                              <div className="flex items-center justify-between gap-1">
                                <span className="text-sm font-black text-[#1B263B]">{placedEl.symbol}</span>
                                <span className="text-[13px] font-bold text-slate-500">Z={placedEl.Z}</span>
                              </div>

                              {!submitted && item.displayMode === 'oxide_hydroxide' && (
                                <div className="text-[13px] font-bold text-[#C93C1B] leading-tight">
                                  {placedEl.highestOxide} · {placedEl.hydroxide}
                                </div>
                              )}

                              {submitted && xrayFlags.electronegativity && (
                                <div className="space-y-0.5">
                                  <div className="text-[13px] font-extrabold text-indigo-700">
                                    χ = {placedEl.electronegativity ?? '—'}
                                  </div>
                                  {placedEl.electronegativity && (
                                    <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                      <div
                                        className="h-full bg-[#C93C1B] rounded-full"
                                        style={{ width: `${Math.min(100, (placedEl.electronegativity / 4) * 100)}%` }}
                                      />
                                    </div>
                                  )}
                                </div>
                              )}

                              {submitted && xrayFlags.atomicRadius && (
                                <div className="flex items-center gap-1.5 pt-0.5">
                                  <span
                                    className="rounded-full bg-sky-100 border border-sky-500 shrink-0 inline-block"
                                    style={{
                                      width: `${Math.max(10, Math.round((placedEl.atomicRadius / 245) * 28))}px`,
                                      height: `${Math.max(10, Math.round((placedEl.atomicRadius / 245) * 28))}px`,
                                    }}
                                    title={`Bán kính ${placedEl.atomicRadius} pm`}
                                  />
                                  <span className="text-[13px] font-extrabold text-sky-800">
                                    {placedEl.atomicRadius} pm
                                  </span>
                                </div>
                              )}

                              {submitted && xrayFlags.character && (
                                <div className="text-[9.5px] font-bold text-emerald-700 leading-tight">
                                  {placedEl.character}
                                </div>
                              )}

                              {submitted && xrayFlags.acidBase && (
                                <div className="text-[9.5px] font-bold text-amber-800 leading-tight">
                                  {placedEl.highestOxide} / {placedEl.hydroxide}
                                  <div className="text-[13px] text-slate-600">{placedEl.acidBaseStrength}</div>
                                </div>
                              )}
                            </div>
                          ) : (
                            <div className="h-full flex items-center justify-center text-[13px] font-bold text-slate-300 select-none">
                              {isDisabledEmpty ? '' : bgEl ? `${per}${grp}` : ''}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </React.Fragment>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* PHA 2: CHỐT THỨ TỰ SO SÁNH */}
        <div className="space-y-3 pt-2 border-t border-slate-100">
          <div className="text-xs sm:text-sm font-extrabold text-[#1B263B] flex items-center gap-1.5">
            <span className="w-6 h-6 rounded-full bg-[#1B263B] text-white text-xs font-black inline-flex items-center justify-center">2</span>
            <span>
              Pha 2: Xếp thứ tự {item.direction === 'asc' ? 'TĂNG DẦN' : 'GIẢM DẦN'} ({allPlaced ? 'bấm lần lượt các nguyên tố bên dưới' : 'hoàn thành Pha 1 hoặc bấm Xếp nhanh vị trí để mở khóa'})
            </span>
          </div>

          <div className={`min-h-[54px] bg-slate-50 border-2 border-dashed border-slate-300 rounded-2xl p-3 flex flex-wrap items-center gap-2 ${allPlaced ? '' : 'opacity-65'}`}>
            {orderPicked.length === 0 ? (
              <span className="text-xs text-slate-500 px-2">
                Chọn lần lượt {(item.elements || []).length} nguyên tố theo chiều {item.direction === 'asc' ? 'tăng dần' : 'giảm dần'}...
              </span>
            ) : (
              orderPicked.map((sym, i) => {
                const el = PERIODIC_ELEMENTS[sym];
                const label =
                  item.displayMode === 'oxide_hydroxide' && el
                    ? `${sym} (${el.hydroxide !== '—' ? el.hydroxide : el.highestOxide})`
                    : sym;
                return (
                  <React.Fragment key={sym}>
                    <button
                      type="button"
                      onClick={() => handleToggleOrder(sym)}
                      className="px-3.5 py-2 rounded-xl bg-[#1B263B] hover:bg-red-600 text-white font-extrabold text-sm cursor-pointer transition"
                    >
                      {label}
                    </button>
                    {i < orderPicked.length - 1 && (
                      <span className="text-base font-black text-[#C93C1B]">{compareSign}</span>
                    )}
                  </React.Fragment>
                );
              })
            )}
            {orderPicked.length > 0 && !(submitted && submitOk) && (
              <button
                type="button"
                onClick={() => { setOrderPicked([]); setSubmitted(false); setOrderNotice(null); }}
                className="ml-auto p-1.5 text-slate-400 hover:text-red-500 cursor-pointer"
                title="Xóa hết thứ tự"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className={`flex flex-wrap gap-2 ${allPlaced ? '' : 'opacity-60 pointer-events-none'}`}>
            {(item.elements || []).map((sym) => {
              const el = PERIODIC_ELEMENTS[sym];
              const used = orderPicked.includes(sym);
              return (
                <button
                  key={sym}
                  type="button"
                  data-testid={`pt-pool-${sym}`}
                  disabled={used || (submitted && submitOk) || !allPlaced}
                  onClick={() => handleToggleOrder(sym)}
                  className={`px-4 py-2.5 rounded-xl border-2 font-extrabold text-sm transition cursor-pointer ${
                    used
                      ? 'bg-slate-100 border-slate-200 text-slate-400 opacity-50 cursor-not-allowed'
                      : 'bg-white border-slate-300 hover:border-[#C93C1B] text-[#1B263B] shadow-2xs'
                  }`}
                >
                  {sym}
                  {item.displayMode === 'oxide_hydroxide' && el && (
                    <span className="ml-1.5 text-xs font-bold text-slate-500">
                      ({el.hydroxide !== '—' ? el.hydroxide : el.highestOxide})
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <StudentStickyActionBar isStudentView={isStudentView && !(submitted && submitOk)} className="flex flex-wrap items-center gap-2">
            {!(submitted && (submitOk || !isStudentView)) && (
              <Button
                variant="primary"
                size="md"
                data-testid="pt-submit-btn"
                onClick={handleSubmitOrder}
                leftIcon={<Check className="w-4 h-4" />}
                className={isStudentView ? 'flex-1 sm:flex-none' : ''}
              >
                Nộp bài
              </Button>
            )}
            <Button
              variant="secondary"
              size="md"
              onClick={() => { setOrderPicked([]); setOrderNotice(null); setSubmitted(false); setSubmitOk(false); setTrendMisconception(null); playSound('click', soundEnabled); }}
              leftIcon={<RotateCcw className="w-4 h-4" />}
            >
              Chọn lại thứ tự
            </Button>
          </StudentStickyActionBar>

          {orderNotice && (
            <FeedbackBanner tone="hint" testId="pt-order-notice" title={orderNotice} />
          )}
        </div>

        {/* Kết quả & Tư duy nhân quả gốc rễ */}
        {submitted && (() => {
          const laGiaoVien = !isStudentView;
          const canViewAnswer = duocXemDapAn({ laGiaoVien, daDung: submitOk });
          const showTrendMis = Boolean(
            !submitOk &&
              trendMisconception?.msg &&
              (canViewAnswer || coTheHienBayHayNham(trendMisconception.msg, item, { laGiaoVien })),
          );
          return (
          <div className="space-y-3">
            <FeedbackBanner
              tone={submitOk ? 'ok' : 'bad'}
              testId="pt-feedback"
              title={
                submitOk
                  ? `✓ Đúng – Chính xác.${formatPointsSuffix(25)} – Đáp án: ${item.answer.join(` ${compareSign} `)}`
                  : canViewAnswer
                    ? `✗ Sai – Chưa đúng thứ tự – Thứ tự chuẩn: ${item.answer.join(` ${compareSign} `)}`
                    : 'Chưa đúng, em xếp lại rồi nộp nhé'
              }
            >
              {showTrendMis && (
                <div className="mb-2 p-2.5 rounded-xl bg-[#FFFBEB] border border-amber-200 text-[#92400E] font-medium">
                  <ChemText text={trendMisconception.msg} />
                </div>
              )}
              {canViewAnswer && (
                <div className="bg-white/90 border border-slate-200 rounded-xl p-3 text-[#1B263B]">
                  <b>Tư duy nhân quả gốc rễ:</b> <ChemText text={item.coreExplanation} />
                </div>
              )}
            </FeedbackBanner>
          </div>
          );
        })()}

        <ThanhCau
          index={safeIdx}
          total={filteredItems.length}
          statuses={baiLam.statuses}
          onChangeIndex={(nextIdx) => jump(nextIdx)}
          canRedo={submitted}
          onRedo={handleRedoCurrent}
          soundEnabled={soundEnabled}
        />
      </div>

      <QuickGuideCard
        steps={[
          'Pha 1: Kéo thả (hoặc bấm chọn thẻ rồi bấm ô lưới) để đặt các nguyên tố vào đúng Chu kỳ (số lớp e) và Nhóm A (số e lớp ngoài cùng).',
          'Pha 2: Xếp thứ tự theo chiều đề yêu cầu rồi bấm Nộp bài để mở khóa màn hình "Soi thông số đa chiều" đối chiếu χ, R và tính Acid/Base ngay trên bảng.',
        ]}
      />
        </>
      )}
      </>
      )}
    </div>
  );
}
