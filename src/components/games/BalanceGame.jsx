import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Check,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  HelpCircle,
  ArrowRight,
  Scale,
  Plus,
  Minus,
  Filter,
  Layers,
  Eye,
  RotateCcw,
  ChevronDown,
} from '../Icons';
import { Button, Card, Chip, Tabs, FeedbackBanner, HintBox } from '../shared/UiKit';
import KhungToanManHinh, { NutToanManHinh } from '../shared/KhungToanManHinh';
import ChemText from '../shared/ChemText';
import { TeacherPanel, EmptyFilterState, GameHUD, QuickGuideCard } from '../SharedUI';
import CurriculumFilterBar, { useCurriculumFilter } from '../CurriculumFilterBar';
import RedoxPracticePanel from './RedoxPracticePanel';
import RedoxFourStepPanel from './RedoxFourStepPanel';
import RedoxTheoryFourStep from './RedoxTheoryFourStep';
import SymbolicBalanceCard from './SymbolicBalanceCard';
import RedoxLesson15Panel from './RedoxLesson15Panel';
import RedoxRealWorldPanel from './RedoxRealWorldPanel';
import { Ch4RedoxTrapsPanel } from '../shared/Grade10StagePanels';
import { DATA_REDOX_REALWORLD } from '../../data/redoxRealWorldData';
import { REDOX_FOUR_STEP_DATA } from '../../data/redoxFourStepData';
import SandboxModeBar from '../shared/SandboxModeBar';
import {
  BALANCE_GRADE_PILLS,
  BALANCE_TYPE_PILLS,
  REDOX_CATEGORY_META,
  DIFFICULTY_LEVEL_META,
  SYMBOLIC_SUB_FILTERS,
  DATA_BALANCE_SYMBOLIC,
} from '../../data/balancingData';
import { sortItemsByCurriculum } from '../../data/curriculum';
import { balanceEquation, validateUserBalance } from '../../utils/chemEngine';
import { playSound, gcdArray, useGameTimer, getChapterLabel, renderHintSteps } from '../../utils/helpers';
import { useIsStudentView, usePhamVi } from '../../utils/worksheetContext';
import { duocXemPhamVi } from '../../utils/phamVi';
import { useStudentTheoryState, renderStudentTheoryDrawer, StudentStickyActionBar, formatShortChapterLabel } from '../shared/StudentMinimalUI';
import ThanhCau from '../shared/ThanhCau';
import { useLuuBaiLam, clearQuestionState } from '../../utils/luuBaiLam';
import { duocXemDapAn, locGoiYChoHocSinh } from '../../utils/xemDapAn';
import { FEATURES, formatPointsSuffix, formatAlreadyScoredNote } from '../../config/features';

/**
 * Phát hiện lỗi sai đặc trưng khi cân bằng phương trình hóa học:
 * 1) Chỉ rõ từng nguyên tố bị lệch số nguyên tử ở 2 vế, nhắc riêng nhóm nguyên tử trong ngoặc như (SO₄)₃, (OH)₂
 * 2) Phát hiện hệ số đã cân bằng nhưng tổng hệ số chưa tối giản (chia hết cho 2, 3 hoặc g > 1)
 */
export function detectBalanceMisconception(eq, coeffs, balance) {
  if (!eq || !Array.isArray(balance)) return null;
  const imbalanced = balance.filter((b) => !b.equal);
  if (imbalanced.length > 0) {
    const mismatchList = imbalanced
      .map((b) => `${b.el} (Trái: ${b.left} ≠ Phải: ${b.right})`)
      .join(', ');
    const formulas = [...(eq.reactants || []), ...(eq.products || [])].map((t) => t.f || '');
    const parenGroups = [];
    const parenEls = new Set();
    const mismatchedElSet = new Set(imbalanced.map((b) => b.el));

    for (const f of formulas) {
      const matches = f.matchAll(/\(([^)]+)\)[₀-₉\d]*/g);
      for (const m of matches) {
        if (!parenGroups.includes(m[0])) parenGroups.push(m[0]);
        const inner = m[1] || '';
        const elsInGroup = inner.match(/[A-Z][a-z]?/g) || [];
        for (const el of elsInGroup) {
          if (mismatchedElSet.has(el)) parenEls.add(el);
        }
      }
    }

    let msg = `Mất cân bằng nguyên tử: ${mismatchList}.`;
    if (parenGroups.length > 0 && parenEls.size > 0) {
      msg += ` Lưu ý nhóm nguyên tử trong ngoặc ${parenGroups.join(', ')}: nhớ nhân chỉ số ngoài ngoặc với số nguyên tử ${Array.from(parenEls).join(', ')} bên trong ngoặc.`;
    }
    return { type: 'err', msg };
  }

  const g = gcdArray(coeffs);
  if (g > 1) {
    const coeffSum = coeffs.reduce((s, c) => s + (Number(c) || 0), 0);
    const minSum = coeffSum / g;
    const divHint = g % 2 === 0 ? ' (chia hết cho 2)' : g % 3 === 0 ? ' (chia hết cho 3)' : '';
    return {
      type: 'warn',
      msg: `Các hệ số đã cân bằng nhưng tổng hệ số chưa tối giản (${coeffSum} thay vì ${minSum}) vì đều chia hết cho ${g}${divHint}! Hãy chia tất cả hệ số cho ${g}.`,
    };
  }
  return null;
}

/* ---------- GAME: CÂN BẰNG PHƯƠNG TRÌNH & THĂNG BẰNG ELECTRON (DESIGN SYSTEM v5.0) ---------- */
export default function BalanceGame({
  items,
  allAllowedItems,
  onScore,
  soundEnabled,
  teacherMode,
  globalStreak,
  onResetFilter,
  lockedGrade = null,
  allowedGrades = [8, 9, 10, 11, 12],
  gradeFilter = 'all',
  onGradeChange,
  initialTab = 'quick',
  onTheoryViewChange,
}) {
  const isStudentView = useIsStudentView();
  const studentTheoryState = useStudentTheoryState();
  const [sectionTab, setSectionTab] = useState(
    ['redox4step', 'lesson15', 'redox_traps', 'redox_realworld'].includes(initialTab) ? initialTab : 'quick',
  ); // 'quick' | 'redox4step' | 'lesson15' | 'redox_traps' | 'redox_realworld'
  const [redoxIdx, setRedoxIdx] = useState(0);
  const pendingJumpIdRef = useRef(null);

  useEffect(() => {
    if (['redox4step', 'quick', 'lesson15', 'redox_traps', 'redox_realworld'].includes(initialTab)) {
      setSectionTab(initialTab);
    }
  }, [initialTab]);

  const basePool = useMemo(
    () => sortItemsByCurriculum(allAllowedItems && allAllowedItems.length > 0 ? allAllowedItems : items),
    [allAllowedItems, items],
  );
  const hasGrade10Allowed = Array.isArray(allowedGrades) ? allowedGrades.includes(10) : true;
  const pool = useMemo(() => {
    const canIncludeSymbolic =
      (lockedGrade === null || lockedGrade === undefined || Number(lockedGrade) === 10) &&
      hasGrade10Allowed;
    if (!canIncludeSymbolic) return basePool;
    const hasSym = basePool.some((x) => x.isSymbolic);
    return hasSym ? basePool : [...basePool, ...DATA_BALANCE_SYMBOLIC];
  }, [basePool, lockedGrade, hasGrade10Allowed]);

  const [localGrade, setLocalGrade] = useState(
    lockedGrade !== null && lockedGrade !== undefined ? String(lockedGrade) : gradeFilter || 'all',
  );
  const [reactionType, setReactionType] = useState('all'); // 'all' | 'normal' | 'redox' | 'symbolic'
  const [symbolicSubFilter, setSymbolicSubFilter] = useState('all'); // 'all' | 'basic_var' | 'multi_step'
  const [practiceMode, setPracticeMode] = useState('kntt'); // 'kntt' | 'sandbox'
  const [sandboxInput, setSandboxInput] = useState('FeS2 + O2 -> Fe2O3 + SO2');
  const [sandboxEquationStr, setSandboxEquationStr] = useState('FeS2 + O2 -> Fe2O3 + SO2');
  const [sandboxCoeffs, setSandboxCoeffs] = useState([1, 1, 1, 1]);
  const [sandboxStatus, setSandboxStatus] = useState(null);
  const [sandboxShowAnswer, setSandboxShowAnswer] = useState(false);

  const [idx, setIdx] = useState(0);
  const [coeffs, setCoeffs] = useState([]);
  const [status, setStatus] = useState(null);
  const [showHint, setShowHint] = useState(false);
  const [appliedMeta, setAppliedMeta] = useState(null);
  const equationCardRef = useRef(null);
  const coeffInputRefs = useRef([]);
  const pulseTimerRef = useRef(null);
  const [showOxTheory, setShowOxTheory] = useState(false);
  const [redoxWorkMode, setRedoxWorkMode] = useState('steps'); // 'steps' | 'quick'
  const [localScore, setLocalScore] = useState(0);
  const [scoredIds, setScoredIds] = useState(() => new Set());
  const timer = useGameTimer(300);
  const { setRunning: setTimerRunning } = timer;
  const isTheoryTab = sectionTab === 'lesson15' || sectionTab === 'redox_traps';
  const [theoryFullscreen, setTheoryFullscreen] = useState(false);
  useEffect(() => {
    if (!isTheoryTab) setTheoryFullscreen(false);
  }, [isTheoryTab]);
  const showGrade10RedoxTabs =
    hasGrade10Allowed &&
    (lockedGrade === null || lockedGrade === undefined || Number(lockedGrade) === 10) &&
    (gradeFilter === 'all' || String(gradeFilter) === '10');

  useEffect(() => {
    if (!showGrade10RedoxTabs && sectionTab !== 'quick') {
      setSectionTab('quick');
    }
  }, [showGrade10RedoxTabs, sectionTab]);

  useEffect(() => {
    setTimerRunning(!isTheoryTab);
    onTheoryViewChange?.(isTheoryTab);
    return () => onTheoryViewChange?.(false);
  }, [isTheoryTab, setTimerRunning, onTheoryViewChange]);

  // Đồng bộ 2 chiều với bộ lọc Khối lớp ở Sidebar (App.jsx)
  useEffect(() => {
    if (lockedGrade !== null && lockedGrade !== undefined) {
      setLocalGrade(String(lockedGrade));
    } else {
      setLocalGrade(gradeFilter || 'all');
    }
  }, [lockedGrade, gradeFilter]);

  const effectiveGrade =
    lockedGrade !== null && lockedGrade !== undefined ? String(lockedGrade) : localGrade;

  // Khi chuyển về Lớp 8 hoặc Lớp 9 (chỉ có phản ứng thường), reset bộ lọc phụ về 'all'
  const showTypeFilter = effectiveGrade === 'all' || ['10', '11', '12'].includes(effectiveGrade);
  useEffect(() => {
    if (!showTypeFilter && reactionType !== 'all') {
      setReactionType('all');
    }
  }, [showTypeFilter, reactionType]);

  // Danh sách pill khối lớp khả dụng theo quyền truy cập
  const visibleGradePills = useMemo(() => {
    if (lockedGrade !== null && lockedGrade !== undefined) {
      return BALANCE_GRADE_PILLS.filter((g) => g.id === String(lockedGrade));
    }
    return BALANCE_GRADE_PILLS.filter(
      (g) => g.id === 'all' || allowedGrades.includes(Number(g.id)),
    );
  }, [lockedGrade, allowedGrades]);

  const gradeCounts = useMemo(() => {
    const map = { all: pool.length, 8: 0, 9: 0, 10: 0, 11: 0, 12: 0 };
    pool.forEach((it) => {
      if (map[it.grade] !== undefined) map[it.grade] += 1;
    });
    return map;
  }, [pool]);

  const gradeFilteredPool = useMemo(() => {
    if (effectiveGrade === 'all') return pool;
    const list = pool.filter((it) => String(it.grade) === effectiveGrade);
    if (effectiveGrade === '10') {
      return [...list].sort((a, b) => {
        const symDiff = (a.isSymbolic ? 1 : 0) - (b.isSymbolic ? 1 : 0);
        if (symDiff !== 0) return symDiff;
        if (a.isSymbolic && b.isSymbolic) return 0; // giữ nguyên thứ tự dễ → khó Bậc 1..4 của SYMBOLIC_EQUATIONS
        const ordDiff = (a.order10 || 999) - (b.order10 || 999);
        if (ordDiff !== 0) return ordDiff;
        return (a.difficulty || 3) - (b.difficulty || 3);
      });
    }
    return list;
  }, [pool, effectiveGrade]);

  const typeCounts = useMemo(() => {
    let normal = 0;
    let redox = 0;
    let symbolic = 0;
    gradeFilteredPool.forEach((it) => {
      if (it.isSymbolic) symbolic += 1;
      else if (it.isRedox) redox += 1;
      else normal += 1;
    });
    return { all: gradeFilteredPool.length, normal, redox, symbolic };
  }, [gradeFilteredPool]);

  const symbolicSubCounts = useMemo(() => {
    const syms = gradeFilteredPool.filter((it) => Boolean(it.isSymbolic));
    return {
      all: syms.length,
      basic_var: syms.filter((it) => it.symbolicSubType !== 'multi_step').length,
      multi_step: syms.filter((it) => it.symbolicSubType === 'multi_step').length,
    };
  }, [gradeFilteredPool]);

  const typeFilteredEquations = useMemo(() => {
    if (!showTypeFilter || reactionType === 'all') return gradeFilteredPool;
    if (reactionType === 'symbolic') {
      const syms = gradeFilteredPool.filter((it) => Boolean(it.isSymbolic));
      if (symbolicSubFilter === 'basic_var') {
        return syms.filter((it) => it.symbolicSubType !== 'multi_step');
      }
      if (symbolicSubFilter === 'multi_step') {
        return syms.filter((it) => it.symbolicSubType === 'multi_step');
      }
      return syms;
    }
    if (reactionType === 'redox') return gradeFilteredPool.filter((it) => Boolean(it.isRedox && !it.isSymbolic));
    return gradeFilteredPool.filter((it) => !it.isRedox);
  }, [gradeFilteredPool, showTypeFilter, reactionType, symbolicSubFilter]);

  const {
    filteredItems: filteredEquations,
    resetCurriculumFilter,
    filterProps,
  } = useCurriculumFilter(typeFilteredEquations, { gradeFilter: effectiveGrade });

  // Reset về câu #1 khi đổi bộ lọc (hoặc nhảy đúng câu nếu bấm "Luyện tương tự" từ Bài 15)
  const filterKey = useMemo(
    () => `${effectiveGrade}_${reactionType}_${symbolicSubFilter}_${filteredEquations.map((it) => it.id).join('|')}`,
    [effectiveGrade, reactionType, symbolicSubFilter, filteredEquations],
  );
  useEffect(() => {
    if (pendingJumpIdRef.current) {
      const targetIdx = filteredEquations.findIndex((it) => it.id === pendingJumpIdRef.current);
      if (targetIdx >= 0) {
        setIdx(targetIdx);
        pendingJumpIdRef.current = null;
        return;
      }
    }
    setIdx(0);
  }, [filterKey]);

  const handlePracticeSimilarFromLesson = (targetEqId) => {
    const isSymTarget = String(targetEqId || '').startsWith('sym_');
    pendingJumpIdRef.current = targetEqId;
    setSectionTab('quick');
    setPracticeMode('kntt');
    setReactionType(isSymTarget ? 'symbolic' : 'all');
    setSymbolicSubFilter('all');
    setRedoxWorkMode('steps');
    if (lockedGrade === null || lockedGrade === undefined) {
      setLocalGrade('10');
      if (onGradeChange) onGradeChange('10');
    }
    const directIdx = filteredEquations.findIndex((it) => it.id === targetEqId);
    if (directIdx >= 0) {
      setIdx(directIdx);
      pendingJumpIdRef.current = null;
    }
    playSound('click', soundEnabled);
  };

  const baiLam = useLuuBaiLam('balance', filteredEquations);
  const hydratedEqIdRef = useRef('');
  const [redoxRedoSeq, setRedoxRedoSeq] = useState(0);

  const safeIdx = filteredEquations.length > 0 ? Math.min(idx, filteredEquations.length - 1) : 0;
  const eq = filteredEquations[safeIdx];
  const currentEqId = eq?.id || '';
  const prevEqListKeyRef = useRef(null);
  const eqListKey = useMemo(() => filteredEquations.map((it) => it.id).join('|'), [filteredEquations]);

  useEffect(() => {
    const isInitial = prevEqListKeyRef.current === null;
    prevEqListKeyRef.current = eqListKey;
    if (isInitial && baiLam.savedInitialIndex > 0) {
      setIdx(baiLam.savedInitialIndex);
    }
  }, [eqListKey]);

  useEffect(() => {
    if (eq) {
      baiLam.setLastPosition(eq.id, safeIdx);
      const saved = baiLam.getSaved(eq.id);
      const expectedLen = eq.reactants.length + eq.products.length;
      if (saved && Array.isArray(saved.coeffs) && saved.coeffs.length === expectedLen) {
        setCoeffs(saved.coeffs);
        setStatus(saved.status ?? null);
        setShowHint(Boolean(saved.showHint));
        setAppliedMeta(saved.appliedMeta ?? null);
      } else {
        setCoeffs(Array(expectedLen).fill(1));
        setStatus(null);
        setShowHint(false);
        setAppliedMeta(null);
      }
      hydratedEqIdRef.current = eq.id;
    }
    return () => {
      if (pulseTimerRef.current) {
        clearTimeout(pulseTimerRef.current);
        pulseTimerRef.current = null;
      }
    };
  }, [currentEqId]);

  useEffect(() => {
    if (!currentEqId || hydratedEqIdRef.current !== currentEqId) return;
    const expectedLen = eq ? eq.reactants.length + eq.products.length : 0;
    if (coeffs.length !== expectedLen) return;
    const hasCustomCoeff = coeffs.some((c) => c === '' || Number(c) !== 1);
    if (!hasCustomCoeff && !status && !showHint && !appliedMeta && !baiLam.getSaved(currentEqId)) return;
    const result = status?.type === 'ok' ? 'dung' : status?.type === 'err' ? 'sai' : null;
    baiLam.recordState(currentEqId, {
      coeffs: [...coeffs],
      status,
      showHint,
      appliedMeta,
      result,
    });
  }, [currentEqId, coeffs, status, showHint, appliedMeta]);

  const handleRedoCurrentEq = () => {
    if (!eq) return;
    baiLam.clearState(eq.id);
    clearQuestionState(baiLam.roomCode, 'balance_redox_steps', eq.id);
    setRedoxRedoSeq((s) => s + 1);
    setCoeffs(Array(eq.reactants.length + eq.products.length).fill(1));
    setStatus(null);
    setShowHint(false);
    setAppliedMeta(null);
  };

  const handleSelectGradePill = (gId) => {
    if (lockedGrade !== null && lockedGrade !== undefined) return;
    setLocalGrade(gId);
    setIdx(0);
    if (onGradeChange) onGradeChange(gId);
    playSound('click', soundEnabled);
  };

  const handleSelectTypePill = (tId) => {
    setReactionType(tId);
    if (tId !== 'symbolic') setSymbolicSubFilter('all');
    setIdx(0);
    playSound('click', soundEnabled);
  };

  const handleApplyRedoxCoeffs = (targetEq) => {
    if (!targetEq?.redoxData) return;
    const rLen = targetEq.reactants.length;
    const totalLen = rLen + targetEq.products.length;
    const base = Array(totalLen).fill(1);
    const terms = {};

    const oxProc = targetEq.redoxData.oxidation;
    const redProc = targetEq.redoxData.reduction;

    const assignFromProc = (proc, kind) => {
      const mul = Number(proc?.multiplier) || 1;
      (proc?.applyCoeffs || []).forEach(({ side, index, coeff }) => {
        const pos = side === 'r' ? index : rLen + index;
        if (pos >= 0 && pos < base.length) {
          base[pos] = coeff;
          const factor = coeff % mul === 0 ? coeff / mul : coeff;
          const badge = coeff % mul === 0 ? `${mul}×${factor} = ${coeff}` : `${coeff}`;
          terms[pos] = { kind, badge };
        }
      });
    };

    assignFromProc(oxProc, 'ox');
    assignFromProc(redProc, 'red');

    let firstPendingPos = -1;
    for (let pos = 0; pos < totalLen; pos++) {
      if (!terms[pos]) {
        const term = pos < rLen ? targetEq.reactants[pos] : targetEq.products[pos - rLen];
        const formula = term?.f || '';
        const needsBalance = (targetEq.answerCoeffs?.[pos] ?? 1) !== 1 || formula === 'H₂O' || Boolean(targetEq.redoxData?.acidRole);
        if (needsBalance) {
          terms[pos] = {
            kind: 'pending',
            pendingLabel: formula === 'H₂O' ? 'Tự cân bằng H₂O' : 'Cần cân bằng môi trường',
          };
          if (firstPendingPos === -1) firstPendingPos = pos;
        }
      }
    }

    setCoeffs(base);
    setAppliedMeta({ eqId: targetEq.id, pulsing: true, terms });
    playSound('snap', soundEnabled);
    setStatus({
      type: 'info',
      msg:
        firstPendingPos >= 0
          ? 'Đã đưa hệ số chất khử & chất oxi hóa lên phương trình. Hãy cân bằng nốt các ô viền nét đứt màu vàng cam rồi bấm Kiểm tra.'
          : 'Đã đưa toàn bộ hệ số từ thăng bằng electron lên phương trình. Hãy bấm Kiểm tra để xác nhận.',
    });

    if (pulseTimerRef.current) clearTimeout(pulseTimerRef.current);
    pulseTimerRef.current = setTimeout(() => {
      setAppliedMeta((prev) => (prev ? { ...prev, pulsing: false } : null));
    }, 1800);

    // Trên màn hình nhỏ 1 cột (< 1024px) tự động cuộn mượt lên PTHH; laptop/desktop 2 cột (≥ 1024px) không cuộn
    if (typeof window !== 'undefined') {
      window.requestAnimationFrame(() => {
        if ((window.innerWidth || 0) < 1024) {
          equationCardRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
        }
        if (firstPendingPos >= 0) {
          setTimeout(() => {
            const inputEl = coeffInputRefs.current[firstPendingPos];
            inputEl?.focus?.();
            inputEl?.select?.();
          }, 180);
        }
      });
    }
  };

  const sandboxSolved = useMemo(() => balanceEquation(sandboxEquationStr), [sandboxEquationStr]);

  const sandboxBalance = useMemo(() => {
    if (!sandboxSolved.valid) return [];
    const { reactants, products, isIonic } = sandboxSolved;
    const sEls = new Set();
    const sLeft = {};
    const sRight = {};
    let lCharge = 0;
    let rCharge = 0;
    const readCoeff = (val) => (val === '' || val === null || val === undefined ? 1 : Number(val) || 0);
    reactants.forEach((r, i) => {
      const c = readCoeff(sandboxCoeffs[i]);
      lCharge += (r.charge || 0) * c;
      Object.entries(r.a).forEach(([k, v]) => {
        sEls.add(k);
        sLeft[k] = (sLeft[k] || 0) + v * c;
      });
    });
    products.forEach((p, i) => {
      const c = readCoeff(sandboxCoeffs[reactants.length + i]);
      rCharge += (p.charge || 0) * c;
      Object.entries(p.a).forEach(([k, v]) => {
        sEls.add(k);
        sRight[k] = (sRight[k] || 0) + v * c;
      });
    });
    const rows = Array.from(sEls).map((el) => ({
      el,
      left: sLeft[el] || 0,
      right: sRight[el] || 0,
      equal: (sLeft[el] || 0) === (sRight[el] || 0),
    }));
    if (isIonic) {
      rows.push({ el: 'Điện tích', left: lCharge, right: rCharge, equal: lCharge === rCharge });
    }
    return rows;
  }, [sandboxSolved, sandboxCoeffs]);

  if (!pool.length) {
    return <EmptyFilterState onReset={onResetFilter} />;
  }

  const setVal = (i, v) => {
    const rawStr = String(v ?? '').replace(/\D+/g, '');
    if (rawStr === '') {
      setCoeffs((p) => p.map((c, j) => (j === i ? '' : c)));
      setStatus(null);
      return;
    }
    const parsed = parseInt(rawStr, 10);
    const next = Number.isFinite(parsed) ? Math.max(1, Math.min(99, parsed)) : 1;
    setCoeffs((p) => p.map((c, j) => (j === i ? next : c)));
    setStatus(null);
  };

  const normalizedCoeffs = coeffs.map((c) => {
    const num = Number(c);
    return Number.isFinite(num) && num >= 1 ? num : 1;
  });

  const left = {};
  const right = {};
  const els = new Set();
  if (eq && !eq.isSymbolic) {
    eq.reactants.forEach((r, i) =>
      Object.entries(r.a || {}).forEach(([k, v]) => {
        els.add(k);
        left[k] = (left[k] || 0) + v * (normalizedCoeffs[i] || 1);
      }),
    );
    eq.products.forEach((p, i) =>
      Object.entries(p.a || {}).forEach(([k, v]) => {
        els.add(k);
        right[k] = (right[k] || 0) + v * (normalizedCoeffs[eq.reactants.length + i] || 1);
      }),
    );
  }
  const balance = Array.from(els).map((el) => ({
    el,
    left: left[el] || 0,
    right: right[el] || 0,
    equal: (left[el] || 0) === (right[el] || 0),
  }));

  const applySandboxEquation = (rawEq) => {
    const clean = String(rawEq ?? '').trim();
    setSandboxInput(clean);
    setSandboxEquationStr(clean);
    const parsed = balanceEquation(clean);
    const len = parsed.valid ? parsed.reactants.length + parsed.products.length : 0;
    setSandboxCoeffs(Array(len).fill(1));
    setSandboxStatus(
      parsed.valid
        ? null
        : { type: 'err', msg: parsed.error || 'Phương trình chưa đúng cú pháp.' },
    );
    setSandboxShowAnswer(false);
    playSound('click', soundEnabled);
  };

  const setSandboxVal = (i, v) => {
    const rawStr = String(v ?? '').trim();
    if (rawStr === '') {
      setSandboxCoeffs((p) => p.map((c, j) => (j === i ? '' : c)));
      setSandboxStatus(null);
      return;
    }
    const parsed = Number(rawStr);
    const next = Number.isFinite(parsed) ? Math.max(0, Math.min(99, Math.trunc(parsed))) : 1;
    setSandboxCoeffs((p) => p.map((c, j) => (j === i ? next : c)));
    setSandboxStatus(null);
  };

  const handleSandboxCheck = () => {
    if (!sandboxSolved.valid) return;
    const res = validateUserBalance(sandboxEquationStr, sandboxCoeffs);
    if (res.ok) {
      playSound('correct', soundEnabled);
      onScore(15, true, {
        id: `sb_bal_${sandboxEquationStr}`,
        topic: 'Bài tập Tự do – Cân bằng PTHH',
        title: sandboxSolved.formattedEquation || sandboxEquationStr,
      });
      setSandboxStatus({ type: 'ok', msg: `${res.feedback}${formatPointsSuffix(15)}` });
    } else if (res.isBalanced && !res.isSimplified) {
      playSound('click', soundEnabled);
      setSandboxStatus({ type: 'warn', msg: res.feedback });
    } else {
      playSound('wrong', soundEnabled);
      onScore(0, false, {
        id: `sb_bal_${sandboxEquationStr}`,
        topic: 'Bài tập Tự do – Cân bằng PTHH',
        title: sandboxEquationStr,
        misconception: res.feedback,
      });
      setSandboxStatus({ type: 'err', msg: res.feedback });
    }
  };

  const handleCheck = () => {
    if (!eq) return;
    setCoeffs(normalizedCoeffs);
    const mis = detectBalanceMisconception(eq, normalizedCoeffs, balance);
    if (mis) {
      if (mis.type === 'err') {
        playSound('wrong', soundEnabled);
        onScore(0, false, {
          id: eq.id,
          topic: eq.chapter || eq.title,
          title: eq.title,
          answerSignature: `coeffs:${normalizedCoeffs.join(',')}`,
        });
        baiLam.recordState(eq.id, {
          coeffs: [...normalizedCoeffs],
          status: mis,
          showHint,
          appliedMeta,
          result: 'sai',
        });
      } else {
        playSound('click', soundEnabled);
      }
      return setStatus(mis);
    }
    playSound('correct', soundEnabled);
    const alreadyScored = scoredIds.has(eq.id);
    if (!alreadyScored) {
      setScoredIds((prev) => new Set(prev).add(eq.id));
      if (FEATURES.scoring) {
        setLocalScore((s) => s + 15);
      }
    }
    onScore(alreadyScored ? 0 : 15, true, { id: eq.id, topic: eq.chapter || eq.title, title: eq.title });
    const okStatus = {
      type: 'ok',
      msg: alreadyScored
        ? `Chính xác. Hệ số nguyên dương tối giản.${formatAlreadyScoredNote()}`
        : `Chính xác. Hệ số nguyên dương tối giản.${formatPointsSuffix(15)}`,
    };
    setStatus(okStatus);
    baiLam.recordState(eq.id, {
      coeffs: [...normalizedCoeffs],
      status: okStatus,
      showHint,
      appliedMeta,
      result: 'dung',
    });
  };

  const phamVi = usePhamVi();
  const allowCh4RedoxTheory = duocXemPhamVi(phamVi, { grade: 10, chapterId: 'k10_c4' });

  const studentTheory = renderStudentTheoryDrawer({
    state: studentTheoryState,
    soundEnabled,
    tabs: !allowCh4RedoxTheory
      ? []
      : showGrade10RedoxTabs
        ? [
            {
              id: 'lesson15',
              label: 'Lý thuyết Bài 15',
              render: ({ close }) => (
                <RedoxLesson15Panel
                  soundEnabled={soundEnabled}
                  onPracticeSimilar={(item) => {
                    close();
                    handlePracticeSimilarFromLesson(item);
                  }}
                />
              ),
            },
            {
              id: 'redox_traps',
              label: 'Bẫy OXH–K (4)',
              render: ({ close }) => (
                <Ch4RedoxTrapsPanel
                  soundEnabled={soundEnabled}
                  onGoStage={() => close()}
                />
              ),
            },
          ]
        : [
            {
              id: 'ox_theory',
              label: 'Lý thuyết Chương 4',
              render: () => <RedoxTheoryFourStep soundEnabled={soundEnabled} />,
            },
          ],
  });

  const studentLineText =
    sectionTab === 'redox4step'
      ? `Câu ${redoxIdx + 1}/${REDOX_FOUR_STEP_DATA.length} · Chương 4`
      : filteredEquations.length > 0
        ? `Câu ${safeIdx + 1}/${filteredEquations.length}${eq ? ` · ${formatShortChapterLabel(eq.chapter || getChapterLabel(eq.grade, eq.chapterId))}` : ''}`
        : 'Cân bằng PT';

  return (
    <div className="space-y-4">
      {/* Thanh Sub-tab nền tối đồng bộ (ẩn ở màn hình học sinh tối giản; Lý thuyết/Bẫy gom vào 1 nút "Lý thuyết") */}
      {!isStudentView && (
      <div
        data-testid="balance-subtabs"
        className="w-full bg-[#1B263B] rounded-2xl p-2 flex flex-wrap items-center gap-1.5 shadow-xs"
      >
        {showGrade10RedoxTabs ? (
          <>
            <button
              type="button"
              data-testid="balance-subtab-lesson15"
              onClick={() => {
                setSectionTab('lesson15');
                playSound('click', soundEnabled);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer whitespace-nowrap transition ${
                sectionTab === 'lesson15'
                  ? 'bg-amber-400 text-[#1B263B]'
                  : 'bg-white/15 text-slate-200 hover:bg-white/25'
              }`}
            >
              1. Lý thuyết Bài 15
            </button>
            <button
              type="button"
              data-testid="balance-subtab-redox-traps"
              onClick={() => {
                setSectionTab('redox_traps');
                playSound('click', soundEnabled);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer whitespace-nowrap transition ${
                sectionTab === 'redox_traps'
                  ? 'bg-amber-400 text-[#1B263B]'
                  : 'bg-white/15 text-slate-200 hover:bg-white/25'
              }`}
            >
              2. Bẫy OXH–K (4)
            </button>
            <button
              type="button"
              data-testid="balance-subtab-redox4step"
              onClick={() => {
                setSectionTab('redox4step');
                playSound('click', soundEnabled);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer whitespace-nowrap transition ${
                sectionTab === 'redox4step'
                  ? 'bg-[#C93C1B] text-white'
                  : 'bg-white/15 text-slate-200 hover:bg-white/25'
              }`}
            >
              3. Luyện OXH–K (4 bước)
            </button>
            <button
              type="button"
              data-testid="balance-subtab-quick"
              onClick={() => {
                setSectionTab('quick');
                playSound('click', soundEnabled);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer whitespace-nowrap transition ${
                sectionTab === 'quick'
                  ? 'bg-[#C93C1B] text-white'
                  : 'bg-white/15 text-slate-200 hover:bg-white/25'
              }`}
            >
              4. {gradeFilter && gradeFilter !== 'all' ? 'Cân bằng nhanh' : 'Cân bằng nhanh (7–12)'}
            </button>
            <button
              type="button"
              data-testid="balance-subtab-realworld"
              onClick={() => {
                setSectionTab('redox_realworld');
                playSound('click', soundEnabled);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer whitespace-nowrap transition ${
                sectionTab === 'redox_realworld'
                  ? 'bg-emerald-400 text-[#1B263B]'
                  : 'bg-white/15 text-slate-200 hover:bg-white/25'
              }`}
            >
              5. Đ/S &amp; TLN Thực tế ({DATA_REDOX_REALWORLD.length})
            </button>
            {isTheoryTab && (
              <NutToanManHinh
                onClick={() => setTheoryFullscreen(true)}
                tone="dark"
                teacherMode={teacherMode}
                className="ml-auto"
                testId="balance-fullscreen-btn"
              />
            )}
          </>
        ) : (
          <button
            type="button"
            data-testid="balance-subtab-quick"
            onClick={() => {
              setSectionTab('quick');
              playSound('click', soundEnabled);
            }}
            className="px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer whitespace-nowrap bg-[#C93C1B] text-white"
          >
            {gradeFilter && gradeFilter !== 'all' ? 'Cân bằng nhanh' : 'Cân bằng nhanh (7–12)'}
          </button>
        )}
      </div>
      )}

      {(!isTheoryTab || isStudentView) && (
      <GameHUD
        studentLine={studentLineText}
        studentTheoryButton={studentTheory?.button}
        label={
          sectionTab === 'redox4step'
            ? 'Lớp 10 • Ch. 4: Phản ứng oxi hóa – khử • Oxi hóa – Khử'
            : sectionTab === 'redox_realworld'
            ? 'Lớp 10 • Ch. 4: Phản ứng oxi hóa – khử • Bài tập Thực tế'
            : practiceMode === 'sandbox'
            ? 'Bài tập Tự do • Khử Gauss BigInt (PT Thường · Redox · PT Ion)'
            : eq
            ? `Lớp ${eq.grade} • ${eq.chapter || getChapterLabel(eq.grade, eq.chapterId)}${
                eq.isRedox ? ' • Oxi hóa – Khử' : ''
              }`
            : 'Cân bằng phương trình hóa học'
        }
        title={
          sectionTab === 'redox4step'
            ? `Bài ${redoxIdx + 1} / ${REDOX_FOUR_STEP_DATA.length} · 4 bước KNTT`
            : sectionTab === 'redox_realworld'
            ? `Bài tập Đúng/Sai & TLN Thực tế (${DATA_REDOX_REALWORLD.length} câu)`
            : practiceMode === 'sandbox'
            ? sandboxSolved.valid
              ? `PT Tự do (${sandboxSolved.reactants.length + sandboxSolved.products.length} chất)`
              : 'PT Tự do (kiểm tra cú pháp)'
            : filteredEquations.length
            ? `PT #${safeIdx + 1} / ${filteredEquations.length}`
            : '0 PT'
        }
        subtitle={
          sectionTab === 'redox_realworld'
            ? 'Máy đo cồn · Túi khí NaN₃ · Bình lặn KO₂ · Nhiệt nhôm · Chuẩn độ KMnO₄'
            : sectionTab !== 'redox4step' && practiceMode === 'sandbox'
            ? 'Bỏ trống ô hệ số = 1 · Tự động đếm nguyên tố & điện tích'
            : undefined
        }
        timer={timer}
        score={localScore}
        streak={globalStreak}
        selector={
          sectionTab === 'redox4step' ? (
            <Button
              variant="primary"
              size="md"
              data-testid="balance-redox-next-btn"
              onClick={() => setRedoxIdx((redoxIdx + 1) % REDOX_FOUR_STEP_DATA.length)}
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              Bài tiếp →
            </Button>
          ) : null
        }
      />
      )}

      {isStudentView && studentTheory?.panel}

      {!isStudentView && isTheoryTab ? (
        <KhungToanManHinh
          isOpen={theoryFullscreen}
          onOpenChange={setTheoryFullscreen}
          title={
            sectionTab === 'lesson15'
              ? 'Phản ứng oxi hóa – khử · Lý thuyết Bài 15'
              : 'Phản ứng oxi hóa – khử · Bẫy hay gặp'
          }
          testId="balance-fullscreen-frame"
        >
          {sectionTab === 'lesson15' ? (
            <RedoxLesson15Panel
              soundEnabled={soundEnabled}
              onPracticeSimilar={handlePracticeSimilarFromLesson}
            />
          ) : (
            <Ch4RedoxTrapsPanel
              soundEnabled={soundEnabled}
              onGoStage={(next) => setSectionTab(next)}
            />
          )}
        </KhungToanManHinh>
      ) : sectionTab === 'redox_realworld' ? (
        <RedoxRealWorldPanel
          soundEnabled={soundEnabled}
          onAwardPoints={(meta, pts) => {
            if (!meta?.id || scoredIds.has(meta.id)) return;
            setScoredIds((prev) => new Set(prev).add(meta.id));
            if (FEATURES.scoring) {
              setLocalScore((s) => s + pts);
            }
            onScore?.(pts, true, { id: meta.id, topic: meta.topicName || meta.title, title: meta.title });
          }}
        />
      ) : sectionTab === 'redox4step' ? (
        <RedoxFourStepPanel
          onScore={(pts, ok, meta) => {
            if (ok && FEATURES.scoring) setLocalScore((s) => s + pts);
            onScore?.(pts, ok, meta);
          }}
          soundEnabled={soundEnabled}
          teacherMode={teacherMode}
          activeIndex={redoxIdx}
          onIndexChange={setRedoxIdx}
        />
      ) : (
        <>
      <SandboxModeBar
        mode={practiceMode}
        onChange={(m) => {
          setPracticeMode(m);
          setSandboxStatus(null);
          setSandboxShowAnswer(false);
          setStatus(null);
          setShowHint(false);
          if (m === 'sandbox' && sandboxSolved.valid) {
            setSandboxCoeffs(Array(sandboxSolved.reactants.length + sandboxSolved.products.length).fill(1));
          }
          playSound('click', soundEnabled);
        }}
        testPrefix="balance"
      />

      {practiceMode === 'sandbox' ? (
        <div className="space-y-4" data-testid="balance-sandbox-panel">
          <Card padding="lg" className="space-y-4">
            <div className="space-y-2">
              <div className="text-xs font-bold text-[#1B263B] flex items-center justify-between gap-2 flex-wrap">
                <span>
                  Nhập phương trình hóa học bất kỳ (gõ ASCII như{' '}
                  <code className="font-mono bg-slate-100 text-slate-800 px-1.5 py-0.5 rounded">
                    FeS2 + O2 -&gt; Fe2O3 + SO2
                  </code>
                  )
                </span>
              </div>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  data-testid="balance-sandbox-input"
                  value={sandboxInput}
                  onChange={(e) => setSandboxInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') applySandboxEquation(sandboxInput);
                  }}
                  placeholder="Ví dụ: KMnO4 + HCl -> KCl + MnCl2 + Cl2 + H2O"
                  className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 focus:border-[#C93C1B] outline-none font-bold font-mono text-sm text-[#1B263B]"
                />
                <Button
                  variant="navy"
                  size="md"
                  data-testid="balance-sandbox-parse-btn"
                  onClick={() => applySandboxEquation(sandboxInput)}
                  className="shrink-0"
                >
                  Phân tích PT
                </Button>
              </div>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {[
                  'FeS2 + O2 -> Fe2O3 + SO2',
                  'KMnO4 + HCl -> KCl + MnCl2 + Cl2 + H2O',
                  'Cu + HNO3 -> Cu(NO3)2 + NO + H2O',
                  'Fe3O4 + HNO3 -> Fe(NO3)3 + NO + H2O',
                  'MnO4- + Fe2+ + H+ -> Mn2+ + Fe3+ + H2O',
                ].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => applySandboxEquation(preset)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-mono border cursor-pointer transition ${
                      sandboxEquationStr === preset
                        ? 'bg-[#1B263B] border-[#1B263B] text-white font-bold'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100 font-semibold'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            {sandboxSolved.valid ? (
              <>
                <div className="flex flex-wrap items-center justify-center gap-3 py-2" data-testid="balance-sandbox-row">
                  {sandboxSolved.reactants.map((r, i) => (
                    <React.Fragment key={`sb_r_${i}`}>
                      {i > 0 && <span className="text-xl font-bold text-slate-500">+</span>}
                      <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-2xl p-2">
                        <div className="flex flex-col gap-0.5">
                          <button
                            type="button"
                            aria-label={`Tăng hệ số của ${r.f}`}
                            onClick={() => setSandboxVal(i, (Number(sandboxCoeffs[i]) || 1) + 1)}
                            className="p-1 hover:bg-slate-200 rounded cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            aria-label={`Giảm hệ số của ${r.f}`}
                            onClick={() => setSandboxVal(i, Math.max(1, (Number(sandboxCoeffs[i]) || 1) - 1))}
                            className="p-1 hover:bg-slate-200 rounded cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                        </div>
                        <input
                          type="number"
                          min={1}
                          max={99}
                          placeholder="1"
                          value={sandboxCoeffs[i] === '' ? '' : (sandboxCoeffs[i] ?? 1)}
                          onChange={(e) => setSandboxVal(i, e.target.value)}
                          className="w-12 h-11 text-center text-xl font-bold font-mono tabular-nums text-[#1B263B] bg-white border border-slate-300 focus:border-[#C93C1B] rounded-xl outline-none"
                        />
                        <span className="text-xl font-bold font-mono text-[#1B263B] px-1.5">{r.f}</span>
                      </div>
                    </React.Fragment>
                  ))}
                  <span className="text-2xl font-bold font-mono text-[#1B263B]">→</span>
                  {sandboxSolved.products.map((p, i) => {
                    const k = sandboxSolved.reactants.length + i;
                    return (
                      <React.Fragment key={`sb_p_${i}`}>
                        {i > 0 && <span className="text-xl font-bold text-slate-500">+</span>}
                        <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-2xl p-2">
                          <div className="flex flex-col gap-0.5">
                            <button
                              type="button"
                              aria-label={`Tăng hệ số của ${p.f}`}
                              onClick={() => setSandboxVal(k, (Number(sandboxCoeffs[k]) || 1) + 1)}
                              className="p-1 hover:bg-slate-200 rounded cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              aria-label={`Giảm hệ số của ${p.f}`}
                              onClick={() => setSandboxVal(k, Math.max(1, (Number(sandboxCoeffs[k]) || 1) - 1))}
                              className="p-1 hover:bg-slate-200 rounded cursor-pointer"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                          </div>
                          <input
                            type="number"
                            min={1}
                            max={99}
                            placeholder="1"
                            value={sandboxCoeffs[k] === '' ? '' : (sandboxCoeffs[k] ?? 1)}
                            onChange={(e) => setSandboxVal(k, e.target.value)}
                            className="w-12 h-11 text-center text-xl font-bold font-mono tabular-nums text-[#1B263B] bg-white border border-slate-300 focus:border-[#C93C1B] rounded-xl outline-none"
                          />
                          <span className="text-xl font-bold font-mono text-[#1B263B] px-1.5">{p.f}</span>
                        </div>
                      </React.Fragment>
                    );
                  })}
                </div>

                <div className="flex flex-wrap justify-center gap-2">
                  <Button
                    variant="primary"
                    size="md"
                    data-testid="balance-sandbox-check-btn"
                    onClick={handleSandboxCheck}
                    leftIcon={<Check className="w-4 h-4" />}
                  >
                    Kiểm tra
                  </Button>
                  <Button
                    variant="secondary"
                    size="md"
                    data-testid="balance-sandbox-reset-btn"
                    onClick={() => {
                      setSandboxCoeffs(Array(sandboxSolved.reactants.length + sandboxSolved.products.length).fill(1));
                      setSandboxStatus(null);
                      setSandboxShowAnswer(false);
                      playSound('click', soundEnabled);
                    }}
                    leftIcon={<RotateCcw className="w-4 h-4" />}
                  >
                    Làm lại
                  </Button>
                  {teacherMode && (
                    <Button
                      variant="amber"
                      size="md"
                      data-testid="balance-sandbox-solve-btn"
                      onClick={() => {
                        setSandboxCoeffs([...sandboxSolved.coeffs]);
                        setSandboxShowAnswer(true);
                        setSandboxStatus({
                          type: 'info',
                          msg: `Đáp án mẫu (Khử Gauss BigInt): ${sandboxSolved.formattedEquation}`,
                        });
                        playSound('snap', soundEnabled);
                      }}
                      leftIcon={<Eye className="w-4 h-4" />}
                    >
                      Đáp án mẫu
                    </Button>
                  )}
                </div>

                {sandboxStatus && (
                  <div
                    className={`rounded-2xl p-3.5 border text-sm font-semibold flex items-start gap-2.5 ${
                      sandboxStatus.type === 'ok'
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                        : sandboxStatus.type === 'warn' || sandboxStatus.type === 'info'
                        ? 'bg-amber-50 border-amber-200 text-amber-900'
                        : 'bg-red-50 border-red-200 text-red-800'
                    }`}
                  >
                    {sandboxStatus.type === 'ok' ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    ) : sandboxStatus.type === 'warn' || sandboxStatus.type === 'info' ? (
                      <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <div>{sandboxStatus.msg}</div>
                      {sandboxShowAnswer && (
                        <div className="mt-1 text-xs font-bold font-mono text-[#1B263B]">
                          PT đã cân bằng: {sandboxSolved.formattedEquation}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm font-semibold text-red-800 flex items-center gap-2">
                <XCircle className="w-4 h-4 text-red-600 shrink-0" />
                <span>{sandboxSolved.error}</span>
              </div>
            )}
          </Card>

          {sandboxSolved.valid && (
            <Card padding="md">
              <div className="text-xs font-bold text-slate-700 mb-2.5 flex items-center gap-2">
                <Scale className="w-4 h-4 text-[#1B263B]" />
                <span>Đếm nguyên tử &amp; điện tích hai vế</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
                {sandboxBalance.map((b) => (
                  <div
                    key={b.el}
                    className={`rounded-xl p-2.5 border ${
                      b.equal
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : 'bg-red-50 border-red-200 text-red-900'
                    }`}
                  >
                    <div className="flex items-center justify-between font-bold font-mono text-sm text-[#1B263B]">
                      <span>{b.el}</span>
                      {b.equal ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      ) : (
                        <XCircle className="w-4 h-4 text-red-600 shrink-0" />
                      )}
                    </div>
                    <div className="flex justify-between text-xs font-mono tabular-nums text-slate-700 mt-1">
                      <span>
                        Trái: <b>{b.left}</b>
                      </span>
                      <span>
                        Phải: <b>{b.right}</b>
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      ) : (
        <>
          {/* Bộ lọc nhanh Khối lớp (chỉ hiện khi Sidebar đang chọn Tất cả) + Dạng phản ứng — ẩn ở màn hình học sinh tối giản */}
          {!isStudentView && (gradeFilter === 'all' || showTypeFilter) && (
          <Card padding="sm" className="space-y-2">
            {gradeFilter === 'all' && (
              <div className="flex flex-wrap items-center gap-2" data-testid="balance-grade-pills">
                <span className="text-xs font-bold text-slate-600 mr-1 flex items-center gap-1">
                  <Filter className="w-3.5 h-3.5 text-[#1B263B]" />
                  <span>Khối lớp:</span>
                </span>
                <Tabs
                  value={effectiveGrade}
                  onChange={handleSelectGradePill}
                  items={visibleGradePills.map((gp) => ({
                    id: gp.id,
                    label: gp.label,
                    badge: gradeCounts[gp.id] ?? 0,
                    testId: `balance-grade-pill-${gp.id}`,
                  }))}
                />
              </div>
            )}

            {showTypeFilter && (
              <div
                className={`flex flex-wrap items-center gap-2 ${gradeFilter === 'all' ? 'pt-2 border-t border-slate-100' : ''}`}
                data-testid="balance-type-pills"
              >
                <span className="text-xs font-bold text-slate-600 mr-1 flex items-center gap-1">
                  <Layers className="w-3.5 h-3.5 text-[#1B263B]" />
                  <span>Dạng phản ứng:</span>
                </span>
                <Tabs
                  value={reactionType}
                  onChange={handleSelectTypePill}
                  items={BALANCE_TYPE_PILLS.map((tp) => ({
                    id: tp.id,
                    label: tp.label,
                    badge: typeCounts[tp.id] ?? 0,
                    testId: `balance-type-pill-${tp.id}`,
                  }))}
                />
              </div>
            )}

            {showTypeFilter && reactionType === 'symbolic' && (
              <div
                className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100"
                data-testid="symbolic-sub-filters"
              >
                <span className="text-xs font-bold text-fuchsia-800 mr-1">
                  Phân loại Dạng 6 (Ẩn x, y, n):
                </span>
                <Tabs
                  value={symbolicSubFilter}
                  onChange={(subId) => {
                    setSymbolicSubFilter(subId);
                    setIdx(0);
                    playSound('click', soundEnabled);
                  }}
                  items={SYMBOLIC_SUB_FILTERS.map((sf) => ({
                    id: sf.id,
                    label: sf.label.replace(/\s*\(\d+\)$/, ''),
                    badge: symbolicSubCounts[sf.id] ?? 0,
                    testId: `symbolic-sub-pill-${sf.id}`,
                  }))}
                />
              </div>
            )}
          </Card>
          )}

          <CurriculumFilterBar {...filterProps} />

          {/* Ẩn thanh Lý thuyết Chương 4 khi đang ở Lớp 8–9, khi đã có tab Bài 15 hoặc ở màn hình học sinh */}
          {!showGrade10RedoxTabs && !isStudentView && effectiveGrade !== '8' && effectiveGrade !== '9' && (
          <Card padding="none" className="overflow-hidden">
            <button
              type="button"
              data-testid="balance-ch4-theory-toggle"
              onClick={() => setShowOxTheory((v) => !v)}
              className="w-full px-4 py-3 flex items-center justify-between gap-2 text-left hover:bg-slate-50 transition cursor-pointer"
            >
              <div className="flex flex-wrap items-center gap-2">
                <Chip tone="hint">Lý thuyết Chương 4 KNTT</Chip>
                <span className="text-xs sm:text-sm font-bold text-[#1B263B]">
                  4 Quy tắc số oxi hóa, Ngoại lệ (KO<sub>2</sub>, OF<sub>2</sub>, Fe<sub>3</sub>O<sub>4</sub>) &amp; 4 Bước thăng bằng e
                </span>
              </div>
              <span className="text-xs font-bold text-slate-600 shrink-0 inline-flex items-center gap-1">
                <span>{showOxTheory ? 'Thu gọn' : 'Mở Lý thuyết'}</span>
                <ChevronDown className={`w-4 h-4 transition-transform ${showOxTheory ? 'rotate-180' : ''}`} />
              </span>
            </button>

            {showOxTheory && <RedoxTheoryFourStep soundEnabled={soundEnabled} />}
          </Card>
          )}

          {!eq ? (
            <Card padding="lg" className="text-center space-y-3">
              <p className="text-sm font-bold text-slate-600">Không có phương trình nào khớp bộ lọc đang chọn.</p>
              <Button
                variant="primary"
                size="md"
                onClick={() => {
                  setReactionType('all');
                  resetCurriculumFilter();
                  if (lockedGrade === null && onGradeChange) onGradeChange('all');
                }}
              >
                Xem tất cả dạng phản ứng
              </Button>
            </Card>
          ) : (
            <>
              <TeacherPanel
                enabled={teacherMode}
                items={filteredEquations}
                currentIndex={safeIdx}
                onSelectIndex={setIdx}
                currentItem={eq}
                hide3D
                hideStepPresentation
              />

              {/* DẠNG 6 (ẨN x, y, n) HOẶC BỐ CỤC 2 CỘT SONG SONG TỪ lg (>= 1024px) */}
              {eq.isSymbolic ? (
                <div className="space-y-3">
                  <SymbolicBalanceCard
                    eq={eq}
                    teacherMode={teacherMode}
                    soundEnabled={soundEnabled}
                    onScore={(pts, ok, meta) => {
                      if (ok && FEATURES.scoring) setLocalScore((s) => s + pts);
                      if (eq?.id) baiLam.recordState(eq.id, { result: ok ? 'dung' : 'sai' });
                      onScore?.(pts, ok, meta);
                    }}
                    onNext={() => setIdx((safeIdx + 1) % filteredEquations.length)}
                    hasNext={filteredEquations.length > 1}
                  />
                  <ThanhCau
                    index={safeIdx}
                    total={filteredEquations.length}
                    statuses={baiLam.statuses}
                    onChangeIndex={(nextIdx) => setIdx(nextIdx)}
                    soundEnabled={soundEnabled}
                  />
                </div>
              ) : (() => {
                const isTwoColRedox = Boolean(eq.isRedox && redoxWorkMode === 'steps');
                return (
                  <div className="space-y-3">
                    {eq.isRedox && !isStudentView && (
                      <div
                        data-testid="balance-redox-mode-bar"
                        className="bg-white border border-slate-200 rounded-2xl px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 shadow-2xs"
                      >
                        <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                          <span className="text-xs sm:text-sm font-bold text-[#1B263B]">{eq.title}</span>
                          {eq.redoxCategory && REDOX_CATEGORY_META[eq.redoxCategory] && (
                            <span
                              data-testid="redox-category-badge"
                              className={`px-2 py-0.5 rounded-lg text-[13px] font-bold border whitespace-nowrap ${REDOX_CATEGORY_META[eq.redoxCategory].badgeCls}`}
                            >
                              {REDOX_CATEGORY_META[eq.redoxCategory].shortLabel}
                            </span>
                          )}
                          {eq.levelTag && DIFFICULTY_LEVEL_META[eq.levelTag] && (
                            <span
                              data-testid="balance-difficulty-badge"
                              className={`px-2 py-0.5 rounded-lg text-[13px] font-bold border whitespace-nowrap ${DIFFICULTY_LEVEL_META[eq.levelTag].badgeCls}`}
                            >
                              {DIFFICULTY_LEVEL_META[eq.levelTag].label}
                            </span>
                          )}
                        </div>
                        <Tabs
                          value={redoxWorkMode}
                          onChange={(nextMode) => {
                            setRedoxWorkMode(nextMode);
                            playSound('click', soundEnabled);
                          }}
                          data-testid="redox-mode-toggle"
                          items={[
                            { id: 'steps', label: 'Luyện từng bước e' },
                            { id: 'quick', label: 'Cân nhanh hệ số' },
                          ]}
                        />
                      </div>
                    )}
                  <div
                    data-testid={isTwoColRedox ? 'balance-redox-two-col' : 'balance-single-col'}
                    className={
                      isTwoColRedox
                        ? 'grid grid-cols-1 lg:grid-cols-12 gap-4 items-start'
                        : 'space-y-4'
                    }
                  >
                    {/* Cột trái trên laptop/desktop >= 1024px (dưới PTHH trên mobile): Khung luyện Thăng bằng Electron */}
                    {isTwoColRedox && (
                      <div className="lg:col-span-6 order-2 lg:order-1 min-w-0">
                        <RedoxPracticePanel
                          eq={eq}
                          mode={redoxWorkMode}
                          teacherMode={teacherMode}
                          soundEnabled={soundEnabled}
                          onApplyCoeffs={handleApplyRedoxCoeffs}
                          redoSeq={redoxRedoSeq}
                        />
                      </div>
                    )}

                    {/* Cột phải sticky bám ngay dưới header trong suốt lúc cuộn các bước bên trái */}
                    <div
                      data-testid={isTwoColRedox ? 'balance-sticky-right-col' : undefined}
                      className={
                        isTwoColRedox
                          ? 'lg:col-span-6 lg:sticky lg:top-16 lg:max-h-[calc(100vh-80px)] lg:overflow-y-auto flex flex-col py-1 order-1 lg:order-2 min-w-0'
                          : 'space-y-4'
                      }
                    >
                      <div className={isTwoColRedox ? 'space-y-2.5' : 'space-y-4'}>
                      {/* Thẻ phương trình chính */}
                      <div ref={equationCardRef}>
                      <Card padding="md" className={isTwoColRedox ? 'space-y-2.5 p-3' : 'space-y-3.5 p-3 sm:p-4'}>
                        {(!eq.isRedox || isStudentView) && (
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
                          <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                            <div className="text-sm sm:text-base font-bold text-[#1B263B] leading-snug">{eq.title}</div>
                            {eq.levelTag && DIFFICULTY_LEVEL_META[eq.levelTag] && (
                              <span
                                data-testid="balance-difficulty-badge"
                                className={`px-2 py-0.5 rounded-lg text-[13px] font-bold border whitespace-nowrap ${DIFFICULTY_LEVEL_META[eq.levelTag].badgeCls}`}
                              >
                                {DIFFICULTY_LEVEL_META[eq.levelTag].label}
                              </span>
                            )}
                          </div>
                          {!eq.isRedox && Number(eq.grade) >= 10 && (
                            <Chip tone="neutral" data-testid="balance-nonredox-badge">
                              Không có sự thay đổi số oxi hóa → Cân bằng trực tiếp
                            </Chip>
                          )}
                        </div>
                        )}

                        <div
                          className={`flex flex-wrap items-center justify-center max-w-full ${
                            isTwoColRedox
                              ? 'gap-x-1.5 gap-y-10 py-6'
                              : 'gap-x-2.5 sm:gap-x-3 gap-y-14 py-9'
                          }`}
                          data-testid="balance-equation-row"
                        >
                          {eq.reactants.map((r, i) => {
                            const meta = appliedMeta?.eqId === eq.id ? appliedMeta.terms?.[i] : null;
                            const boxCls =
                              meta?.kind === 'ox'
                                ? `bg-orange-50 border-2 border-[#C93C1B] shadow-sm ${appliedMeta?.pulsing ? 'animate-pulse ring-2 ring-orange-300' : ''}`
                                : meta?.kind === 'red'
                                  ? `bg-indigo-50 border-2 border-indigo-600 shadow-sm ${appliedMeta?.pulsing ? 'animate-pulse ring-2 ring-indigo-300' : ''}`
                                  : meta?.kind === 'pending'
                                    ? 'bg-amber-50/80 border-2 border-dashed border-amber-500'
                                    : 'bg-slate-50 border border-slate-200';
                            return (
                              <React.Fragment key={`r_${i}`}>
                                {i > 0 && <span className={`${isTwoColRedox ? 'text-lg' : 'text-xl'} font-bold text-slate-500`}>+</span>}
                                <div className="relative inline-flex items-center">
                                  {meta?.badge && (
                                    <span
                                      data-testid={`coeff-badge-r-${i}`}
                                      className={`absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap px-2 py-0.5 rounded-md text-[13px] font-mono font-extrabold ${
                                        meta.kind === 'ox'
                                          ? 'bg-[#C93C1B] text-white'
                                          : 'bg-indigo-600 text-white'
                                      }`}
                                    >
                                      {meta.badge}
                                    </span>
                                  )}
                                  <div className={`flex items-center rounded-2xl transition ${isTwoColRedox ? 'gap-1 px-2 py-1.5' : 'gap-1.5 p-2'} ${boxCls}`}>
                                    <div className="flex flex-col gap-0.5">
                                      <button
                                        type="button"
                                        tabIndex={-1}
                                        aria-label={`Tăng hệ số của ${r.f}`}
                                        onClick={() => setVal(i, (normalizedCoeffs[i] || 1) + 1)}
                                        className="p-0.5 hover:bg-slate-200 rounded cursor-pointer"
                                      >
                                        <Plus className="w-3 h-3" />
                                      </button>
                                      <button
                                        type="button"
                                        tabIndex={-1}
                                        aria-label={`Giảm hệ số của ${r.f}`}
                                        onClick={() => setVal(i, Math.max(1, (normalizedCoeffs[i] || 1) - 1))}
                                        className="p-0.5 hover:bg-slate-200 rounded cursor-pointer"
                                      >
                                        <Minus className="w-3 h-3" />
                                      </button>
                                    </div>
                                    <input
                                      ref={(el) => { coeffInputRefs.current[i] = el; }}
                                      type="text"
                                      inputMode="numeric"
                                      pattern="[0-9]*"
                                      aria-label={`Hệ số của ${r.f}`}
                                      data-testid={`coeff-r-${i}`}
                                      value={coeffs[i] === '' ? '' : String(coeffs[i] ?? 1)}
                                      onFocus={(e) => e.target.select()}
                                      onBlur={() => {
                                        if (coeffs[i] === '') setVal(i, 1);
                                      }}
                                      onChange={(e) => setVal(i, e.target.value)}
                                      onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                          e.preventDefault();
                                          handleCheck();
                                        }
                                      }}
                                      className={`${
                                        isTwoColRedox ? 'w-11 h-10 text-lg' : 'w-12 h-11 text-xl'
                                      } text-center font-bold font-mono tabular-nums text-[#1B263B] bg-white border border-slate-300 focus:border-[#C93C1B] rounded-xl outline-none`}
                                    />
                                    <span className={`${isTwoColRedox ? 'text-base sm:text-lg px-1' : 'text-xl px-1.5'} font-bold font-mono text-[#1B263B]`}>
                                      {r.f}
                                    </span>
                                  </div>
                                  {meta?.pendingLabel && (
                                    <span
                                      data-testid={`coeff-pending-r-${i}`}
                                      className="absolute -bottom-7 left-1/2 -translate-x-1/2 whitespace-nowrap text-[13px] font-bold text-amber-800 bg-amber-100 border border-amber-300 px-2 py-0.5 rounded-md"
                                    >
                                      {meta.pendingLabel}
                                    </span>
                                  )}
                                </div>
                              </React.Fragment>
                            );
                          })}
                          <span className={`${isTwoColRedox ? 'text-xl' : 'text-2xl'} font-bold font-mono text-[#1B263B]`}>→</span>
                          {eq.products.map((p, i) => {
                            const k = eq.reactants.length + i;
                            const meta = appliedMeta?.eqId === eq.id ? appliedMeta.terms?.[k] : null;
                            const boxCls =
                              meta?.kind === 'ox'
                                ? `bg-orange-50 border-2 border-[#C93C1B] shadow-sm ${appliedMeta?.pulsing ? 'animate-pulse ring-2 ring-orange-300' : ''}`
                                : meta?.kind === 'red'
                                  ? `bg-indigo-50 border-2 border-indigo-600 shadow-sm ${appliedMeta?.pulsing ? 'animate-pulse ring-2 ring-indigo-300' : ''}`
                                  : meta?.kind === 'pending'
                                    ? 'bg-amber-50/80 border-2 border-dashed border-amber-500'
                                    : 'bg-slate-50 border border-slate-200';
                            return (
                              <React.Fragment key={`p_${i}`}>
                                {i > 0 && <span className={`${isTwoColRedox ? 'text-lg' : 'text-xl'} font-bold text-slate-500`}>+</span>}
                                <div className="relative inline-flex items-center">
                                  {meta?.badge && (
                                    <span
                                      data-testid={`coeff-badge-p-${i}`}
                                      className={`absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap px-2 py-0.5 rounded-md text-[13px] font-mono font-extrabold ${
                                        meta.kind === 'ox'
                                          ? 'bg-[#C93C1B] text-white'
                                          : 'bg-indigo-600 text-white'
                                      }`}
                                    >
                                      {meta.badge}
                                    </span>
                                  )}
                                  <div className={`flex items-center rounded-2xl transition ${isTwoColRedox ? 'gap-1 px-2 py-1.5' : 'gap-1.5 p-2'} ${boxCls}`}>
                                    <div className="flex flex-col gap-0.5">
                                      <button
                                        type="button"
                                        tabIndex={-1}
                                        aria-label={`Tăng hệ số của ${p.f}`}
                                        onClick={() => setVal(k, (normalizedCoeffs[k] || 1) + 1)}
                                        className="p-0.5 hover:bg-slate-200 rounded cursor-pointer"
                                      >
                                        <Plus className="w-3 h-3" />
                                      </button>
                                      <button
                                        type="button"
                                        tabIndex={-1}
                                        aria-label={`Giảm hệ số của ${p.f}`}
                                        onClick={() => setVal(k, Math.max(1, (normalizedCoeffs[k] || 1) - 1))}
                                        className="p-0.5 hover:bg-slate-200 rounded cursor-pointer"
                                      >
                                        <Minus className="w-3 h-3" />
                                      </button>
                                    </div>
                                    <input
                                      ref={(el) => { coeffInputRefs.current[k] = el; }}
                                      type="text"
                                      inputMode="numeric"
                                      pattern="[0-9]*"
                                      aria-label={`Hệ số của ${p.f}`}
                                      data-testid={`coeff-p-${i}`}
                                      value={coeffs[k] === '' ? '' : String(coeffs[k] ?? 1)}
                                      onFocus={(e) => e.target.select()}
                                      onBlur={() => {
                                        if (coeffs[k] === '') setVal(k, 1);
                                      }}
                                      onChange={(e) => setVal(k, e.target.value)}
                                      onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                          e.preventDefault();
                                          handleCheck();
                                        }
                                      }}
                                      className={`${
                                        isTwoColRedox ? 'w-11 h-10 text-lg' : 'w-12 h-11 text-xl'
                                      } text-center font-bold font-mono tabular-nums text-[#1B263B] bg-white border border-slate-300 focus:border-[#C93C1B] rounded-xl outline-none`}
                                    />
                                    <span className={`${isTwoColRedox ? 'text-base sm:text-lg px-1' : 'text-xl px-1.5'} font-bold font-mono text-[#1B263B]`}>
                                      {p.f}
                                    </span>
                                  </div>
                                  {meta?.pendingLabel && (
                                    <span
                                      data-testid={`coeff-pending-p-${i}`}
                                      className="absolute -bottom-7 left-1/2 -translate-x-1/2 whitespace-nowrap text-[13px] font-bold text-amber-800 bg-amber-100 border border-amber-300 px-2 py-0.5 rounded-md"
                                    >
                                      {meta.pendingLabel}
                                    </span>
                                  )}
                                </div>
                              </React.Fragment>
                            );
                          })}
                        </div>

                        <StudentStickyActionBar isStudentView={isStudentView} className="flex flex-wrap items-center gap-2">
                          <Button
                            variant={status?.type === 'ok' ? 'secondary' : 'primary'}
                            size="md"
                            className="whitespace-nowrap"
                            data-testid="balance-check-btn"
                            onClick={handleCheck}
                            leftIcon={<Check className="w-4 h-4" />}
                          >
                            Kiểm tra
                          </Button>
                          <Button
                            variant="secondary"
                            size="md"
                            className="whitespace-nowrap"
                            onClick={handleRedoCurrentEq}
                            leftIcon={<RotateCcw className="w-4 h-4" />}
                          >
                            Đặt về 1
                          </Button>
                          <Button
                            variant={showHint ? 'navy' : 'amber'}
                            size="md"
                            className="whitespace-nowrap"
                            onClick={() => setShowHint((h) => !h)}
                            leftIcon={<HelpCircle className="w-4 h-4" />}
                          >
                            Gợi ý
                          </Button>
                        </StudentStickyActionBar>

                        <ThanhCau
                          index={safeIdx}
                          total={filteredEquations.length}
                          statuses={baiLam.statuses}
                          onChangeIndex={(nextIdx) => setIdx(nextIdx)}
                          canRedo={Boolean(status && (status.type === 'ok' || status.type === 'err'))}
                          onRedo={handleRedoCurrentEq}
                          soundEnabled={soundEnabled}
                        />

                        {status && (
                          <FeedbackBanner
                            tone={status.type === 'ok' ? 'ok' : status.type === 'warn' || status.type === 'info' ? 'hint' : 'bad'}
                            testId="balance-status"
                            title={
                              status.type === 'ok'
                                ? `✓ Đúng – ${status.msg}`
                                : status.type === 'err'
                                  ? `✗ Sai — ${status.msg}`
                                  : status.msg
                            }
                          >
                            {(status.type === 'ok' || status.type === 'err') &&
                              duocXemDapAn({ laGiaoVien: !isStudentView, daDung: status.type === 'ok' }) &&
                              eq.coreExplanation && (
                              <div className="bg-white/90 border border-slate-200 rounded-xl px-3 py-2 text-[#1B263B]">
                                <b>Giải thích bản chất:</b> <ChemText text={eq.coreExplanation} />
                              </div>
                            )}
                          </FeedbackBanner>
                        )}
                        {showHint && (
                          <HintBox title="Gợi ý" testId="balance-hint-box">
                            {renderHintSteps(
                              locGoiYChoHocSinh(eq, eq.stepByStepHint, { laGiaoVien: !isStudentView }),
                            )}
                            {(!isStudentView || status?.type === 'ok') && eq.environmentNote && (
                              <div
                                data-testid="balance-hint-environment-note"
                                className="rounded-xl bg-white/90 border border-amber-300 px-3 py-2 text-[15px] font-medium text-[#92400E]"
                              >
                                <b>Vai trò chất &amp; Môi trường:</b> <ChemText text={eq.environmentNote} />
                              </div>
                            )}
                          </HintBox>
                        )}
                      </Card>
                      </div>

                      {/* Bảng Đếm nguyên tử hai vế đặt ngay dưới khung phương trình */}
                      <Card padding="md" data-testid="balance-atom-counter" className={isTwoColRedox ? 'p-3' : undefined}>
                        <div className={`text-xs font-bold text-slate-700 flex items-center gap-2 ${isTwoColRedox ? 'mb-2' : 'mb-2.5'}`}>
                          <Scale className="w-4 h-4 text-[#1B263B]" />
                          <span>Đếm nguyên tử hai vế</span>
                        </div>
                        <div
                          className={`grid gap-2 ${
                            isTwoColRedox
                              ? 'grid-cols-2 sm:grid-cols-3'
                              : 'grid-cols-2 sm:grid-cols-3 md:grid-cols-6'
                          }`}
                        >
                          {balance.map((b) => (
                            <div
                              key={b.el}
                              className={`rounded-xl border ${isTwoColRedox ? 'p-2' : 'p-2.5'} ${
                                b.equal
                                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                                  : 'bg-red-50 border-red-200 text-red-900'
                              }`}
                            >
                              <div className="flex items-center justify-between font-bold font-mono text-sm text-[#1B263B]">
                                <span>{b.el}</span>
                                {b.equal ? (
                                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                                ) : (
                                  <XCircle className="w-4 h-4 text-red-600 shrink-0" />
                                )}
                              </div>
                              <div className="flex justify-between text-xs font-mono tabular-nums text-slate-700 mt-1">
                                <span>
                                  Trái: <b>{b.left}</b>
                                </span>
                                <span>
                                  Phải: <b>{b.right}</b>
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </Card>
                      </div>
                    </div>
                  </div>
                  </div>
                );
              })()}

              <QuickGuideCard
                steps={
                  effectiveGrade === '8' || effectiveGrade === '9'
                    ? [
                        'Gõ hệ số nguyên dương tối giản (hoặc bấm nút +/−) trước mỗi công thức hóa học; không thay đổi chỉ số nguyên tử trong công thức.',
                        'Theo dõi bảng Đếm nguyên tử hai vế chuyển xanh lá toàn bộ và bấm Kiểm tra.',
                      ]
                    : [
                        'Chọn khối lớp và dạng phản ứng muốn luyện (phản ứng thường hoặc oxi hóa – khử).',
                        'Với PT Oxi hóa – khử: chọn "Luyện từng bước e" để điền số oxi hóa dấu trước số sau (+2, +5, −2, 0) ở Bước 1, cân quá trình nhường–nhận e ở Bước 2 rồi bấm "Đưa hệ số lên phương trình"; hoặc chọn "Cân nhanh hệ số" để cân trực tiếp.',
                        'Theo dõi bảng Đếm nguyên tử hai vế chuyển xanh lá toàn bộ và bấm Kiểm tra.',
                      ]
                }
              />
            </>
          )}
        </>
      )}
        </>
      )}
    </div>
  );
}
