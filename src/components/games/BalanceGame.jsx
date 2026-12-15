import React, { useState, useEffect, useMemo } from 'react';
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
import { Button, Card, Chip, Tabs } from '../shared/UiKit';
import { TeacherPanel, EmptyFilterState, GameHUD, QuickGuideCard } from '../SharedUI';
import CurriculumFilterBar, { useCurriculumFilter } from '../CurriculumFilterBar';
import RedoxPracticePanel from './RedoxPracticePanel';
import RedoxFourStepPanel from './RedoxFourStepPanel';
import { REDOX_FOUR_STEP_DATA } from '../../data/redoxFourStepData';
import SandboxModeBar from '../shared/SandboxModeBar';
import { BALANCE_GRADE_PILLS, BALANCE_TYPE_PILLS } from '../../data/balancingData';
import { sortItemsByCurriculum } from '../../data/curriculum';
import { balanceEquation, validateUserBalance } from '../../utils/chemEngine';
import { playSound, gcdArray, useGameTimer, getChapterLabel, renderHintSteps } from '../../utils/helpers';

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
      msg += ` Lưu ý nhóm nguyên tử trong ngoặc ${parenGroups.join(', ')}: nhớ nhân chỉ số ngoài ngoặc với số nguyên tử ${Array.from(parenEls).join(', ')} bên trong ngoặc!`;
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
}) {
  const [sectionTab, setSectionTab] = useState(
    initialTab === 'redox4step' ? 'redox4step' : 'quick',
  ); // 'quick' | 'redox4step'
  const [redoxIdx, setRedoxIdx] = useState(0);

  useEffect(() => {
    if (initialTab === 'redox4step' || initialTab === 'quick') {
      setSectionTab(initialTab);
    }
  }, [initialTab]);

  const pool = useMemo(
    () => sortItemsByCurriculum(allAllowedItems && allAllowedItems.length > 0 ? allAllowedItems : items),
    [allAllowedItems, items],
  );

  const [localGrade, setLocalGrade] = useState(
    lockedGrade !== null && lockedGrade !== undefined ? String(lockedGrade) : gradeFilter || 'all',
  );
  const [reactionType, setReactionType] = useState('all'); // 'all' | 'normal' | 'redox'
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
  const [showOxTheory, setShowOxTheory] = useState(false);
  const [localScore, setLocalScore] = useState(0);
  const [scoredIds, setScoredIds] = useState(() => new Set());
  const timer = useGameTimer(300);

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
    return pool.filter((it) => String(it.grade) === effectiveGrade);
  }, [pool, effectiveGrade]);

  const typeCounts = useMemo(() => {
    let normal = 0;
    let redox = 0;
    gradeFilteredPool.forEach((it) => {
      if (it.isRedox) redox += 1;
      else normal += 1;
    });
    return { all: gradeFilteredPool.length, normal, redox };
  }, [gradeFilteredPool]);

  const typeFilteredEquations = useMemo(() => {
    if (!showTypeFilter || reactionType === 'all') return gradeFilteredPool;
    if (reactionType === 'redox') return gradeFilteredPool.filter((it) => Boolean(it.isRedox));
    return gradeFilteredPool.filter((it) => !it.isRedox);
  }, [gradeFilteredPool, showTypeFilter, reactionType]);

  const {
    filteredItems: filteredEquations,
    resetCurriculumFilter,
    filterProps,
  } = useCurriculumFilter(typeFilteredEquations, { gradeFilter: effectiveGrade });

  // Reset về câu #1 khi đổi bộ lọc
  const filterKey = useMemo(
    () => `${effectiveGrade}_${reactionType}_${filteredEquations.map((it) => it.id).join('|')}`,
    [effectiveGrade, reactionType, filteredEquations],
  );
  useEffect(() => {
    setIdx(0);
  }, [filterKey]);

  const safeIdx = filteredEquations.length > 0 ? Math.min(idx, filteredEquations.length - 1) : 0;
  const eq = filteredEquations[safeIdx];

  useEffect(() => {
    if (eq) {
      setCoeffs(Array(eq.reactants.length + eq.products.length).fill(1));
      setStatus(null);
      setShowHint(false);
    }
  }, [eq?.id]);

  const handleSelectGradePill = (gId) => {
    if (lockedGrade !== null && lockedGrade !== undefined) return;
    setLocalGrade(gId);
    setIdx(0);
    if (onGradeChange) onGradeChange(gId);
    playSound('click', soundEnabled);
  };

  const handleSelectTypePill = (tId) => {
    setReactionType(tId);
    setIdx(0);
    playSound('click', soundEnabled);
  };

  const handleApplyRedoxCoeffs = (targetEq) => {
    if (!targetEq?.redoxData) return;
    const base = Array(targetEq.reactants.length + targetEq.products.length).fill(1);
    const applyList = [
      ...(targetEq.redoxData.oxidation?.applyCoeffs || []),
      ...(targetEq.redoxData.reduction?.applyCoeffs || []),
    ];
    applyList.forEach(({ side, index, coeff }) => {
      const pos = side === 'r' ? index : targetEq.reactants.length + index;
      if (pos >= 0 && pos < base.length) {
        base[pos] = coeff;
      }
    });
    setCoeffs(base);
    playSound('snap', soundEnabled);
    setStatus({
      type: 'info',
      msg: 'Đã đưa hệ số chất khử & chất oxi hóa lên phương trình! Hãy cân bằng nốt môi trường / H₂O (nếu còn) rồi bấm Kiểm tra.',
    });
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
    setCoeffs((p) => p.map((c, j) => (j === i ? Math.max(1, Math.min(99, Number(v) || 1)) : c)));
    setStatus(null);
  };

  const left = {};
  const right = {};
  const els = new Set();
  if (eq) {
    eq.reactants.forEach((r, i) =>
      Object.entries(r.a).forEach(([k, v]) => {
        els.add(k);
        left[k] = (left[k] || 0) + v * (coeffs[i] || 1);
      }),
    );
    eq.products.forEach((p, i) =>
      Object.entries(p.a).forEach(([k, v]) => {
        els.add(k);
        right[k] = (right[k] || 0) + v * (coeffs[eq.reactants.length + i] || 1);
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
        topic: 'Bài tập Tự do — Cân bằng PTHH',
        title: sandboxSolved.formattedEquation || sandboxEquationStr,
      });
      setSandboxStatus({ type: 'ok', msg: `${res.feedback} (+15 điểm)` });
    } else if (res.isBalanced && !res.isSimplified) {
      playSound('click', soundEnabled);
      setSandboxStatus({ type: 'warn', msg: res.feedback });
    } else {
      playSound('wrong', soundEnabled);
      onScore(0, false, {
        id: `sb_bal_${sandboxEquationStr}`,
        topic: 'Bài tập Tự do — Cân bằng PTHH',
        title: sandboxEquationStr,
        misconception: res.feedback,
      });
      setSandboxStatus({ type: 'err', msg: res.feedback });
    }
  };

  const handleCheck = () => {
    if (!eq) return;
    const mis = detectBalanceMisconception(eq, coeffs, balance);
    if (mis) {
      if (mis.type === 'err') {
        playSound('wrong', soundEnabled);
        onScore(0, false, { id: eq.id, topic: eq.chapter || eq.title, title: eq.title });
      } else {
        playSound('click', soundEnabled);
      }
      return setStatus(mis);
    }
    playSound('correct', soundEnabled);
    const alreadyScored = scoredIds.has(eq.id);
    if (!alreadyScored) {
      setScoredIds((prev) => new Set(prev).add(eq.id));
      setLocalScore((s) => s + 15);
      onScore(15, true, { id: eq.id, topic: eq.chapter || eq.title, title: eq.title });
    }
    setStatus({
      type: 'ok',
      msg: alreadyScored
        ? 'Chính xác! Hệ số nguyên dương tối giản. (Đã ghi nhận điểm bài này)'
        : 'Chính xác! Hệ số nguyên dương tối giản. (+15 điểm)',
    });
  };

  return (
    <div className="space-y-4">
      <GameHUD
        label={
          sectionTab === 'redox4step'
            ? 'Lớp 10 • Ch. 4: Phản ứng oxi hóa – khử • Oxi hóa – Khử'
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
            : practiceMode === 'sandbox'
            ? sandboxSolved.valid
              ? `PT Tự do (${sandboxSolved.reactants.length + sandboxSolved.products.length} chất)`
              : 'PT Tự do (kiểm tra cú pháp)'
            : filteredEquations.length
            ? `PT #${safeIdx + 1} / ${filteredEquations.length}`
            : '0 PT'
        }
        subtitle={
          sectionTab !== 'redox4step' && practiceMode === 'sandbox'
            ? 'Bỏ trống ô hệ số = 1 · Đếm nguyên tố & điện tích realtime'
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
          ) : (
          practiceMode === 'kntt' &&
          filteredEquations.length > 0 && (
            <Button
              variant="primary"
              size="md"
              data-testid="balance-next-btn"
              onClick={() => setIdx((safeIdx + 1) % filteredEquations.length)}
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              PT tiếp
            </Button>
          )
          )
        }
      />

      {/* Thanh Sub-tab: Cân bằng nhanh (8–12) | Oxi hóa – Khử (4 bước KNTT) */}
      <div
        data-testid="balance-subtabs"
        className="flex flex-wrap items-center gap-2 bg-white border border-slate-200 rounded-2xl p-2 shadow-xs"
      >
        <button
          type="button"
          data-testid="balance-subtab-quick"
          onClick={() => {
            setSectionTab('quick');
            playSound('click', soundEnabled);
          }}
          className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold cursor-pointer transition border ${
            sectionTab === 'quick'
              ? 'bg-[#1B263B] text-white border-[#1B263B] shadow-xs'
              : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
          }`}
        >
          ⚖ Cân bằng nhanh (8–12)
        </button>
        <button
          type="button"
          data-testid="balance-subtab-redox4step"
          onClick={() => {
            setSectionTab('redox4step');
            playSound('click', soundEnabled);
          }}
          className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold cursor-pointer transition border ${
            sectionTab === 'redox4step'
              ? 'bg-[#E84A27] text-white border-[#E84A27] shadow-xs'
              : 'bg-orange-50/70 text-[#1B263B] border-orange-200 hover:bg-orange-100/70'
          }`}
        >
          ⚡ Oxi hóa – Khử (4 bước KNTT)
        </button>
      </div>

      {sectionTab === 'redox4step' ? (
        <RedoxFourStepPanel
          onScore={(pts, ok, meta) => {
            if (ok) setLocalScore((s) => s + pts);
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
                  className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 focus:border-[#E84A27] outline-none font-bold font-mono text-sm text-[#1B263B]"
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
                          className="w-12 h-11 text-center text-xl font-bold font-mono tabular-nums text-[#1B263B] bg-white border border-slate-300 focus:border-[#E84A27] rounded-xl outline-none"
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
                            className="w-12 h-11 text-center text-xl font-bold font-mono tabular-nums text-[#1B263B] bg-white border border-slate-300 focus:border-[#E84A27] rounded-xl outline-none"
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
                <span>Cân nguyên tử &amp; điện tích realtime</span>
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
          {/* Bộ lọc nhanh Khối lớp (đồng bộ 2 chiều với Sidebar) + Bộ lọc phụ Dạng phản ứng */}
          <Card padding="sm" className="space-y-2.5">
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

            {showTypeFilter && (
              <div
                className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100"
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
          </Card>

          <CurriculumFilterBar {...filterProps} />

          {/* Gói lý thuyết Click-to-Expand Chương 4 KNTT: Ngoại lệ số oxi hóa & 4 bước thăng bằng e */}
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
                  Số oxi hóa ngoại lệ (<span className="font-mono">KO₂ −1/2, H₂O₂, OF₂, NaH, FeS₂</span>) &amp; Quy tắc Khử – Oxi hóa
                </span>
              </div>
              <span className="text-xs font-bold text-slate-600 shrink-0 inline-flex items-center gap-1">
                <span>{showOxTheory ? 'Thu gọn' : 'Mở rộng'}</span>
                <ChevronDown className={`w-4 h-4 transition-transform ${showOxTheory ? 'rotate-180' : ''}`} />
              </span>
            </button>

            {showOxTheory && (
              <div
                data-testid="balance-ch4-theory-panel"
                className="px-4 pb-4 pt-2 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs"
              >
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 space-y-1.5">
                  <div className="font-bold text-amber-950">1. Quy ước dấu GDPT 2018 &amp; Các ngoại lệ cần nhớ</div>
                  <p className="text-slate-700 leading-relaxed">
                    • Số oxi hóa luôn viết <b>DẤU TRƯỚC, SỐ SAU</b> (<span className="font-mono">+2, −1, +8/3</span>), khác với điện tích ion (<span className="font-mono">Fe²⁺, O²⁻</span>).<br />
                    • <b>Ngoại lệ của O</b> (thường là <span className="font-mono">−2</span>): <b className="font-mono">OF₂</b> (O = <b className="font-mono">+2</b> do F = <span className="font-mono">−1</span>); peroxide <b className="font-mono">H₂O₂, Na₂O₂</b> (O = <b className="font-mono">−1</b>); superoxide <b className="font-mono">KO₂</b> (O = <b className="font-mono">−1/2</b>).<br />
                    • <b>Ngoại lệ của H</b> (thường là <span className="font-mono">+1</span>): hydride kim loại <b className="font-mono">NaH, CaH₂</b> (H = <b className="font-mono">−1</b>).<br />
                    • <b>Hợp chất sắt:</b> <b className="font-mono">FeS₂</b> (cả cụm = 0, Fe = <span className="font-mono">+2</span>, S = <b className="font-mono">−1</b>); <b className="font-mono">Fe₃O₄</b> (số oxi hóa TB của Fe = <b className="font-mono">+8/3</b>).
                  </p>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-1.5">
                  <div className="font-bold text-[#1B263B]">2. Thăng bằng electron &amp; Vai trò chất</div>
                  <p className="text-slate-700 leading-relaxed">
                    • Thần chú: <b>&ldquo;Khử cho — O nhận&rdquo;</b> (Chất khử bị oxi hóa, số oxh <b>TĂNG</b>; Chất oxi hóa bị khử, số oxh <b>GIẢM</b>).<br />
                    • <b>4 bước chuẩn:</b> Xác định số oxh thay đổi → Viết quá trình nhường/nhận e → Tìm bội số thăng bằng Σe nhường = Σe nhận → Đặt hệ số và cân môi trường/H₂O.<br />
                    • <b>Tách chất môi trường:</b> Trong <b className="font-mono">2KMnO₄ + 16HCl → 2KCl + 2MnCl₂ + 5Cl₂ + 8H₂O</b>, chỉ <b className="font-mono">10</b> HCl tạo Cl₂ (khử), <b className="font-mono">6</b> HCl tạo muối (môi trường)! Với <b className="font-mono">3Cl₂ + 6KOH (nóng) → 5KCl + KClO₃ + 3H₂O</b>, Cl₂ vừa khử vừa oxh tỉ lệ <b className="font-mono">5 : 1</b>.
                  </p>
                </div>
              </div>
            )}
          </Card>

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
              />

              {/* Thẻ phương trình chính */}
              <Card padding="lg" className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
                  <div className="text-xs sm:text-sm font-bold text-[#1B263B]">{eq.title}</div>
                  <Chip tone={eq.isRedox ? 'hint' : 'neutral'}>
                    {eq.isRedox ? 'Phản ứng Oxi hóa – Khử' : 'Phản ứng thường'}
                  </Chip>
                </div>

                <div
                  className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 py-1 overflow-x-auto max-w-full"
                  data-testid="balance-equation-row"
                >
                  {eq.reactants.map((r, i) => (
                    <React.Fragment key={`r_${i}`}>
                      {i > 0 && <span className="text-xl font-bold text-slate-500">+</span>}
                      <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-2xl p-2">
                        <div className="flex flex-col gap-0.5">
                          <button
                            type="button"
                            aria-label={`Tăng hệ số của ${r.f}`}
                            onClick={() => setVal(i, (coeffs[i] || 1) + 1)}
                            className="p-1 hover:bg-slate-200 rounded cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            aria-label={`Giảm hệ số của ${r.f}`}
                            onClick={() => setVal(i, (coeffs[i] || 1) - 1)}
                            className="p-1 hover:bg-slate-200 rounded cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                        </div>
                        <input
                          type="number"
                          min={1}
                          max={99}
                          data-testid={`coeff-r-${i}`}
                          value={coeffs[i] || 1}
                          onChange={(e) => setVal(i, e.target.value)}
                          className="w-12 h-11 text-center text-xl font-bold font-mono tabular-nums text-[#1B263B] bg-white border border-slate-300 focus:border-[#E84A27] rounded-xl outline-none"
                        />
                        <span className="text-xl font-bold font-mono text-[#1B263B] px-1.5">{r.f}</span>
                      </div>
                    </React.Fragment>
                  ))}
                  <span className="text-2xl font-bold font-mono text-[#1B263B]">→</span>
                  {eq.products.map((p, i) => {
                    const k = eq.reactants.length + i;
                    return (
                      <React.Fragment key={`p_${i}`}>
                        {i > 0 && <span className="text-xl font-bold text-slate-500">+</span>}
                        <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-2xl p-2">
                          <div className="flex flex-col gap-0.5">
                            <button
                              type="button"
                              aria-label={`Tăng hệ số của ${p.f}`}
                              onClick={() => setVal(k, (coeffs[k] || 1) + 1)}
                              className="p-1 hover:bg-slate-200 rounded cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              aria-label={`Giảm hệ số của ${p.f}`}
                              onClick={() => setVal(k, (coeffs[k] || 1) - 1)}
                              className="p-1 hover:bg-slate-200 rounded cursor-pointer"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                          </div>
                          <input
                            type="number"
                            min={1}
                            max={99}
                            data-testid={`coeff-p-${i}`}
                            value={coeffs[k] || 1}
                            onChange={(e) => setVal(k, e.target.value)}
                            className="w-12 h-11 text-center text-xl font-bold font-mono tabular-nums text-[#1B263B] bg-white border border-slate-300 focus:border-[#E84A27] rounded-xl outline-none"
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
                    data-testid="balance-check-btn"
                    onClick={handleCheck}
                    leftIcon={<Check className="w-4 h-4" />}
                  >
                    Kiểm tra
                  </Button>
                  <Button
                    variant="secondary"
                    size="md"
                    onClick={() => {
                      setCoeffs(Array(eq.reactants.length + eq.products.length).fill(1));
                      setStatus(null);
                    }}
                    leftIcon={<RotateCcw className="w-4 h-4" />}
                  >
                    Đặt về 1
                  </Button>
                  <Button
                    variant={showHint ? 'navy' : 'amber'}
                    size="md"
                    onClick={() => setShowHint((h) => !h)}
                    leftIcon={<HelpCircle className="w-4 h-4" />}
                  >
                    Gợi ý
                  </Button>
                  {filteredEquations.length > 1 && (
                    <Button
                      variant="primary"
                      size="md"
                      onClick={() => setIdx((safeIdx + 1) % filteredEquations.length)}
                      rightIcon={<ArrowRight className="w-4 h-4" />}
                    >
                      Câu tiếp
                    </Button>
                  )}
                </div>

                {status && (
                  <div
                    data-testid="balance-status"
                    className={`rounded-2xl p-3.5 border text-sm font-semibold flex items-start gap-2.5 ${
                      status.type === 'ok'
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                        : status.type === 'warn' || status.type === 'info'
                        ? 'bg-amber-50 border-amber-200 text-amber-900'
                        : 'bg-red-50 border-red-200 text-red-800'
                    }`}
                  >
                    {status.type === 'ok' ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    ) : status.type === 'warn' || status.type === 'info' ? (
                      <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                    )}
                    <div className="space-y-1.5 flex-1">
                      <div>
                        {status.type === 'ok'
                          ? `✓ Đúng — ${status.msg}`
                          : status.type === 'err'
                            ? `✗ Sai — ${status.msg}`
                            : status.msg}
                      </div>
                      {(status.type === 'ok' || status.type === 'err') && eq.coreExplanation && (
                        <div className="text-xs font-normal bg-white/80 border border-slate-200 rounded-xl px-3 py-2 text-slate-800">
                          <b>Giải thích bản chất:</b> {eq.coreExplanation}
                        </div>
                      )}
                    </div>
                  </div>
                )}
                {showHint && (
                  <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3.5 text-sm text-amber-950">
                    <div className="font-bold text-amber-900 mb-1">Gợi ý:</div>
                    {renderHintSteps(eq.stepByStepHint)}
                  </div>
                )}
              </Card>

              {/* Khung luyện Thăng bằng Electron tương tác (chỉ hiện với PT Oxi hóa – khử) */}
              {eq.isRedox && (
                <RedoxPracticePanel
                  eq={eq}
                  teacherMode={teacherMode}
                  soundEnabled={soundEnabled}
                  onApplyCoeffs={handleApplyRedoxCoeffs}
                />
              )}

              {/* Bảng Cân nguyên tử realtime */}
              <Card padding="md">
                <div className="text-xs font-bold text-slate-700 mb-2.5 flex items-center gap-2">
                  <Scale className="w-4 h-4 text-[#1B263B]" />
                  <span>Cân nguyên tử realtime</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
                  {balance.map((b) => (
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

              <QuickGuideCard
                steps={[
                  'Chọn nhanh Khối lớp (Lớp 8–12, đồng bộ 2 chiều với Sidebar) và Dạng phản ứng (Phản ứng thường hoặc Oxi hóa – khử).',
                  'Với PT Oxi hóa – khử: điền số oxi hóa dấu trước số sau (+2, +5, -2, 0) ở Bước 1, cân quá trình nhường–nhận e ở Bước 2 rồi bấm "Đưa hệ số lên phương trình".',
                  'Cân bằng nốt chất môi trường/H₂O để mọi ô trong bảng Cân nguyên tử realtime chuyển xanh lá và bấm Kiểm tra.',
                ]}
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
