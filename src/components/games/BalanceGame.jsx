import React, { useState, useEffect, useMemo } from 'react';
import { Check, HelpCircle, ArrowRight, Scale, Plus, Minus, Filter, Layers, Eye, RotateCcw } from '../Icons';
import { TeacherPanel, EmptyFilterState, GameHUD, QuickGuideCard } from '../SharedUI';
import CurriculumFilterBar, { useCurriculumFilter } from '../CurriculumFilterBar';
import RedoxPracticePanel from './RedoxPracticePanel';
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

/* ---------- GAME 2: CÂN BẰNG PHƯƠNG TRÌNH & THĂNG BẰNG ELECTRON ---------- */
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
}) {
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
      onScore(15, true, { id: `sb_bal_${sandboxEquationStr}`, topic: 'Bài tập Tự do — Cân bằng PTHH', title: sandboxSolved.formattedEquation || sandboxEquationStr });
      setSandboxStatus({ type: 'ok', msg: `${res.feedback} (+15 điểm)` });
    } else if (res.isBalanced && !res.isSimplified) {
      playSound('click', soundEnabled);
      setSandboxStatus({ type: 'warn', msg: res.feedback });
    } else {
      playSound('wrong', soundEnabled);
      onScore(0, false, { id: `sb_bal_${sandboxEquationStr}`, topic: 'Bài tập Tự do — Cân bằng PTHH', title: sandboxEquationStr, misconception: res.feedback });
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
          practiceMode === 'sandbox'
            ? 'Bài tập Tự do • Khử Gauss BigInt (PT Thường · Redox · PT Ion)'
            : eq
              ? `Lớp ${eq.grade} • ${eq.chapter || getChapterLabel(eq.grade, eq.chapterId)}${
                  eq.isRedox ? ' • Oxi hóa – Khử' : ''
                }`
              : 'Cân bằng phương trình hóa học'
        }
        title={
          practiceMode === 'sandbox'
            ? sandboxSolved.valid
              ? `PT Tự do (${sandboxSolved.reactants.length + sandboxSolved.products.length} chất)`
              : 'PT Tự do (kiểm tra cú pháp)'
            : filteredEquations.length
              ? `PT #${safeIdx + 1} / ${filteredEquations.length}`
              : '0 PT'
        }
        subtitle={
          practiceMode === 'sandbox'
            ? 'Bỏ trống ô hệ số = 1 · Đếm nguyên tố & điện tích realtime'
            : undefined
        }
        timer={timer}
        score={localScore}
        streak={globalStreak}
        selector={
          practiceMode === 'kntt' && filteredEquations.length > 0 && (
            <button
              type="button"
              data-testid="balance-next-btn"
              onClick={() => setIdx((safeIdx + 1) % filteredEquations.length)}
              className="bg-[#E84A27] text-white text-xs font-bold px-3.5 py-2 rounded-xl cursor-pointer flex items-center gap-1"
            >
              PT tiếp <ArrowRight className="w-4 h-4" />
            </button>
          )
        }
      />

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
          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-4">
            <div className="space-y-2">
              <div className="text-xs font-extrabold uppercase text-[#1B263B] flex items-center justify-between gap-2 flex-wrap">
                <span>Nhập phương trình hóa học bất kỳ (gõ ASCII như <code className="text-[#E84A27]">FeS2 + O2 -&gt; Fe2O3 + SO2</code>)</span>
              </div>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  data-testid="balance-sandbox-input"
                  value={sandboxInput}
                  onChange={(e) => setSandboxInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') applySandboxEquation(sandboxInput); }}
                  placeholder="Ví dụ: KMnO4 + HCl -> KCl + MnCl2 + Cl2 + H2O"
                  className="flex-1 px-4 py-2.5 rounded-xl border-2 border-slate-200 focus:border-[#E84A27] outline-none font-bold text-sm text-[#1B263B]"
                />
                <button
                  type="button"
                  data-testid="balance-sandbox-parse-btn"
                  onClick={() => applySandboxEquation(sandboxInput)}
                  className="px-5 py-2.5 rounded-xl bg-[#1B263B] hover:bg-[#E84A27] text-white text-xs sm:text-sm font-extrabold cursor-pointer transition shrink-0"
                >
                  Phân tích PT
                </button>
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
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer transition ${
                      sandboxEquationStr === preset
                        ? 'bg-orange-50 border-[#E84A27] text-[#E84A27]'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-[#1B263B]'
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
                      {i > 0 && <span className="text-xl font-bold text-slate-400">+</span>}
                      <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-2xl p-2">
                        <div className="flex flex-col gap-0.5">
                          <button type="button" onClick={() => setSandboxVal(i, (Number(sandboxCoeffs[i]) || 1) + 1)} className="p-1 hover:bg-slate-200 rounded cursor-pointer"><Plus className="w-3 h-3" /></button>
                          <button type="button" onClick={() => setSandboxVal(i, Math.max(1, (Number(sandboxCoeffs[i]) || 1) - 1))} className="p-1 hover:bg-slate-200 rounded cursor-pointer"><Minus className="w-3 h-3" /></button>
                        </div>
                        <input
                          type="number"
                          min={1}
                          max={99}
                          placeholder="1"
                          value={sandboxCoeffs[i] === '' ? '' : (sandboxCoeffs[i] ?? 1)}
                          onChange={(e) => setSandboxVal(i, e.target.value)}
                          className="w-12 h-11 text-center text-xl font-extrabold text-[#E84A27] bg-white border-2 border-slate-200 rounded-xl outline-none"
                        />
                        <span className="text-xl font-extrabold text-[#1B263B] px-1.5">{r.f}</span>
                      </div>
                    </React.Fragment>
                  ))}
                  <span className="text-2xl font-black text-[#E84A27]">→</span>
                  {sandboxSolved.products.map((p, i) => {
                    const k = sandboxSolved.reactants.length + i;
                    return (
                      <React.Fragment key={`sb_p_${i}`}>
                        {i > 0 && <span className="text-xl font-bold text-slate-400">+</span>}
                        <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-2xl p-2">
                          <div className="flex flex-col gap-0.5">
                            <button type="button" onClick={() => setSandboxVal(k, (Number(sandboxCoeffs[k]) || 1) + 1)} className="p-1 hover:bg-slate-200 rounded cursor-pointer"><Plus className="w-3 h-3" /></button>
                            <button type="button" onClick={() => setSandboxVal(k, Math.max(1, (Number(sandboxCoeffs[k]) || 1) - 1))} className="p-1 hover:bg-slate-200 rounded cursor-pointer"><Minus className="w-3 h-3" /></button>
                          </div>
                          <input
                            type="number"
                            min={1}
                            max={99}
                            placeholder="1"
                            value={sandboxCoeffs[k] === '' ? '' : (sandboxCoeffs[k] ?? 1)}
                            onChange={(e) => setSandboxVal(k, e.target.value)}
                            className="w-12 h-11 text-center text-xl font-extrabold text-[#E84A27] bg-white border-2 border-slate-200 rounded-xl outline-none"
                          />
                          <span className="text-xl font-extrabold text-[#1B263B] px-1.5">{p.f}</span>
                        </div>
                      </React.Fragment>
                    );
                  })}
                </div>

                <div className="flex flex-wrap justify-center gap-2">
                  <button
                    type="button"
                    data-testid="balance-sandbox-check-btn"
                    onClick={handleSandboxCheck}
                    className="bg-[#E84A27] text-white font-bold px-6 py-2.5 rounded-xl cursor-pointer flex items-center gap-1.5"
                  >
                    <Check className="w-4 h-4" /> Kiểm tra
                  </button>
                  <button
                    type="button"
                    data-testid="balance-sandbox-reset-btn"
                    onClick={() => {
                      setSandboxCoeffs(Array(sandboxSolved.reactants.length + sandboxSolved.products.length).fill(1));
                      setSandboxStatus(null);
                      setSandboxShowAnswer(false);
                      playSound('click', soundEnabled);
                    }}
                    className="bg-slate-100 text-slate-700 font-semibold px-4 py-2.5 rounded-xl cursor-pointer flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-4 h-4" /> Làm lại
                  </button>
                  {teacherMode && (
                    <button
                      type="button"
                      data-testid="balance-sandbox-solve-btn"
                      onClick={() => {
                        setSandboxCoeffs([...sandboxSolved.coeffs]);
                        setSandboxShowAnswer(true);
                        setSandboxStatus({ type: 'info', msg: `Đáp án mẫu (Khử Gauss BigInt): ${sandboxSolved.formattedEquation}` });
                        playSound('snap', soundEnabled);
                      }}
                      className="bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold px-4 py-2.5 rounded-xl cursor-pointer flex items-center gap-1.5"
                    >
                      <Eye className="w-4 h-4" /> Đáp án mẫu
                    </button>
                  )}
                </div>

                {sandboxStatus && (
                  <div
                    className={`rounded-2xl p-3.5 border text-sm font-semibold ${
                      sandboxStatus.type === 'ok'
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                        : sandboxStatus.type === 'warn'
                          ? 'bg-amber-50 border-amber-300 text-amber-800'
                          : sandboxStatus.type === 'info'
                            ? 'bg-indigo-50 border-indigo-200 text-indigo-900'
                            : 'bg-red-50 border-red-200 text-red-800'
                    }`}
                  >
                    {sandboxStatus.msg}
                    {sandboxShowAnswer && (
                      <div className="mt-1 text-xs font-extrabold text-[#1B263B]">
                        PT đã cân bằng: {sandboxSolved.formattedEquation}
                      </div>
                    )}
                  </div>
                )}
              </>
            ) : (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm font-semibold text-red-800">
                {sandboxSolved.error}
              </div>
            )}
          </div>

          {sandboxSolved.valid && (
            <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs">
              <div className="text-xs font-extrabold uppercase text-slate-500 mb-2.5 flex items-center gap-2">
                <Scale className="w-4 h-4 text-[#E84A27]" /> Cân nguyên tử &amp; điện tích realtime
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
                {sandboxBalance.map((b) => (
                  <div
                    key={b.el}
                    className={`rounded-xl p-2.5 border-2 ${b.equal ? 'bg-emerald-50 border-emerald-300' : 'bg-red-50 border-red-200'}`}
                  >
                    <div className="flex justify-between font-extrabold text-sm text-[#1B263B]">
                      <span>{b.el}</span>
                      <span className={b.equal ? 'text-emerald-600' : 'text-red-600'}>{b.equal ? '✓' : '≠'}</span>
                    </div>
                    <div className="flex justify-between text-xs text-slate-600 mt-1">
                      <span>Trái: <b>{b.left}</b></span>
                      <span>Phải: <b>{b.right}</b></span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <>
      {/* Bộ lọc nhanh Khối lớp (đồng bộ 2 chiều với Sidebar) + Bộ lọc phụ Dạng phản ứng */}
      <div className="bg-white rounded-2xl p-3 sm:p-3.5 border border-slate-200 shadow-xs space-y-2.5">
        <div className="flex flex-wrap items-center gap-1.5" data-testid="balance-grade-pills">
          <span className="text-[11px] font-extrabold uppercase text-slate-400 mr-1 flex items-center gap-1">
            <Filter className="w-3 h-3 text-[#E84A27]" /> Khối lớp:
          </span>
          {visibleGradePills.map((gp) => {
            const active = effectiveGrade === gp.id;
            const count = gradeCounts[gp.id] ?? 0;
            return (
              <button
                key={gp.id}
                type="button"
                data-testid={`balance-grade-pill-${gp.id}`}
                onClick={() => handleSelectGradePill(gp.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border transition cursor-pointer ${
                  active
                    ? 'bg-[#1B263B] text-white border-[#1B263B] shadow-xs'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {gp.label} ({count})
              </button>
            );
          })}
        </div>

        {showTypeFilter && (
          <div
            className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100"
            data-testid="balance-type-pills"
          >
            <span className="text-[11px] font-extrabold uppercase text-slate-400 mr-1 flex items-center gap-1">
              <Layers className="w-3 h-3 text-indigo-600" /> Dạng phản ứng:
            </span>
            {BALANCE_TYPE_PILLS.map((tp) => {
              const active = reactionType === tp.id;
              const count = typeCounts[tp.id] ?? 0;
              return (
                <button
                  key={tp.id}
                  type="button"
                  data-testid={`balance-type-pill-${tp.id}`}
                  onClick={() => handleSelectTypePill(tp.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border transition cursor-pointer ${
                    active
                      ? tp.id === 'redox'
                        ? 'bg-[#E84A27] text-white border-[#E84A27] shadow-xs'
                        : 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {tp.label} ({count})
                </button>
              );
            })}
          </div>
        )}
      </div>

      <CurriculumFilterBar {...filterProps} />

      {/* Gói lý thuyết Click-to-Expand Chương 4 KNTT: Ngoại lệ số oxi hóa & 4 bước thăng bằng e */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <button
          type="button"
          data-testid="balance-ch4-theory-toggle"
          onClick={() => setShowOxTheory((v) => !v)}
          className="w-full px-4 py-3 flex items-center justify-between gap-2 text-left hover:bg-slate-50 transition cursor-pointer"
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 text-[11px] font-black uppercase">
              Lý thuyết Chương 4 KNTT
            </span>
            <span className="text-xs sm:text-sm font-extrabold text-[#1B263B]">
              Số oxi hóa ngoại lệ (KO₂ −1/2, H₂O₂, OF₂, NaH, FeS₂) &amp; Quy tắc Khử – Oxi hóa
            </span>
          </div>
          <span className="text-xs font-extrabold text-[#E84A27] shrink-0">
            {showOxTheory ? 'Thu gọn ▲' : 'Mở rộng ▼'}
          </span>
        </button>

        {showOxTheory && (
          <div data-testid="balance-ch4-theory-panel" className="px-4 pb-4 pt-2 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-3 space-y-1.5">
              <div className="font-black text-amber-950">1. Quy ước dấu GDPT 2018 &amp; Các ngoại lệ cần nhớ</div>
              <p className="text-slate-700 leading-relaxed">
                • Số oxi hóa luôn viết <b>DẤU TRƯỚC, SỐ SAU</b> (+2, −1, +8/3), khác với điện tích ion (Fe²⁺, O²⁻).<br />
                • <b>Ngoại lệ của O</b> (thường là −2): <b>OF₂</b> (O = <b>+2</b> do F = −1); peroxide <b>H₂O₂, Na₂O₂</b> (O = <b>−1</b>); superoxide <b>KO₂</b> (O = <b>−1/2</b>).<br />
                • <b>Ngoại lệ của H</b> (thường là +1): hydride kim loại <b>NaH, CaH₂</b> (H = <b>−1</b>).<br />
                • <b>Hợp chất sắt:</b> <b>FeS₂</b> (cả cụm = 0, Fe = +2, S = <b>−1</b>); <b>Fe₃O₄</b> (số oxi hóa TB của Fe = <b>+8/3</b>).
              </p>
            </div>
            <div className="bg-sky-50/70 border border-sky-200 rounded-xl p-3 space-y-1.5">
              <div className="font-black text-sky-950">2. Thăng bằng electron &amp; Vai trò chất</div>
              <p className="text-slate-700 leading-relaxed">
                • Thần chú: <b>"Khử cho — O nhận"</b> (Chất khử bị oxi hóa, số oxh <b>TĂNG</b>; Chất oxi hóa bị khử, số oxh <b>GIẢM</b>).<br />
                • <b>4 bước chuẩn:</b> Xác định số oxh thay đổi → Viết quá trình nhường/nhận e → Tìm bội số thăng bằng Σe nhường = Σe nhận → Đặt hệ số và cân môi trường/H₂O.<br />
                • <b>Tách chất môi trường:</b> Trong <b>2KMnO₄ + 16HCl → 2KCl + 2MnCl₂ + 5Cl₂ + 8H₂O</b>, chỉ <b>10</b> HCl tạo Cl₂ (khử), <b>6</b> HCl tạo muối (môi trường)! Với <b>3Cl₂ + 6KOH (nóng) → 5KCl + KClO₃ + 3H₂O</b>, Cl₂ vừa khử vừa oxh tỉ lệ <b>5 : 1</b>.
              </p>
            </div>
          </div>
        )}
      </div>

      {!eq ? (
        <div className="bg-white border-2 border-dashed border-slate-300 rounded-2xl p-8 text-center space-y-3">
          <p className="text-sm font-bold text-slate-600">Không có phương trình nào khớp bộ lọc đang chọn.</p>
          <button
            type="button"
            onClick={() => {
              setReactionType('all');
              resetCurriculumFilter();
              if (lockedGrade === null && onGradeChange) onGradeChange('all');
            }}
            className="bg-[#E84A27] text-white text-xs font-bold px-4 py-2 rounded-xl cursor-pointer"
          >
            Xem tất cả dạng phản ứng
          </button>
        </div>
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
          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
              <div className="text-xs sm:text-sm font-extrabold text-[#1B263B]">{eq.title}</div>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold border ${
                  eq.isRedox
                    ? 'bg-orange-50 text-[#E84A27] border-orange-200'
                    : 'bg-slate-100 text-slate-700 border-slate-200'
                }`}
              >
                {eq.isRedox ? 'Phản ứng Oxi hóa – Khử' : 'Phản ứng thường'}
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 py-1 overflow-x-auto max-w-full" data-testid="balance-equation-row">
              {eq.reactants.map((r, i) => (
                <React.Fragment key={`r_${i}`}>
                  {i > 0 && <span className="text-xl font-bold text-slate-400">+</span>}
                  <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-2xl p-2">
                    <div className="flex flex-col gap-0.5">
                      <button
                        type="button"
                        onClick={() => setVal(i, (coeffs[i] || 1) + 1)}
                        className="p-1 hover:bg-slate-200 rounded cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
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
                      className="w-12 h-11 text-center text-xl font-extrabold text-[#E84A27] bg-white border-2 border-slate-200 rounded-xl outline-none"
                    />
                    <span className="text-xl font-extrabold text-[#1B263B] px-1.5">{r.f}</span>
                  </div>
                </React.Fragment>
              ))}
              <span className="text-2xl font-black text-[#E84A27]">→</span>
              {eq.products.map((p, i) => {
                const k = eq.reactants.length + i;
                return (
                  <React.Fragment key={`p_${i}`}>
                    {i > 0 && <span className="text-xl font-bold text-slate-400">+</span>}
                    <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-2xl p-2">
                      <div className="flex flex-col gap-0.5">
                        <button
                          type="button"
                          onClick={() => setVal(k, (coeffs[k] || 1) + 1)}
                          className="p-1 hover:bg-slate-200 rounded cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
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
                        className="w-12 h-11 text-center text-xl font-extrabold text-[#E84A27] bg-white border-2 border-slate-200 rounded-xl outline-none"
                      />
                      <span className="text-xl font-extrabold text-[#1B263B] px-1.5">{p.f}</span>
                    </div>
                  </React.Fragment>
                );
              })}
            </div>

            <div className="flex flex-wrap justify-center gap-2">
              <button
                type="button"
                data-testid="balance-check-btn"
                onClick={handleCheck}
                className="bg-[#E84A27] text-white font-bold px-6 py-2.5 rounded-xl cursor-pointer flex items-center gap-1.5"
              >
                <Check className="w-4 h-4" /> Kiểm tra
              </button>
              <button
                type="button"
                onClick={() => {
                  setCoeffs(Array(eq.reactants.length + eq.products.length).fill(1));
                  setStatus(null);
                }}
                className="bg-slate-100 text-slate-700 font-semibold px-4 py-2.5 rounded-xl cursor-pointer"
              >
                Đặt về 1
              </button>
              <button
                type="button"
                onClick={() => setShowHint((h) => !h)}
                className="bg-indigo-50 text-indigo-700 font-semibold px-4 py-2.5 rounded-xl border border-indigo-200 cursor-pointer flex items-center gap-1.5"
              >
                <HelpCircle className="w-4 h-4" /> Gợi ý
              </button>
            </div>

            {status && (
              <div
                data-testid="balance-status"
                className={`rounded-2xl p-3.5 border text-sm font-semibold ${
                  status.type === 'ok'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : status.type === 'warn'
                    ? 'bg-amber-50 border-amber-300 text-amber-800'
                    : status.type === 'info'
                    ? 'bg-indigo-50 border-indigo-200 text-indigo-900'
                    : 'bg-red-50 border-red-200 text-red-800'
                }`}
              >
                {status.msg}
              </div>
            )}
            {showHint && (
              <div className="rounded-xl bg-indigo-50 border border-indigo-200 p-3.5 text-sm text-indigo-950">
                <div className="font-bold mb-1">Gợi ý:</div>
                {renderHintSteps(eq.stepByStepHint)}
              </div>
            )}
          </div>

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
          <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs">
            <div className="text-xs font-extrabold uppercase text-slate-500 mb-2.5 flex items-center gap-2">
              <Scale className="w-4 h-4 text-[#E84A27]" /> Cân nguyên tử realtime
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
              {balance.map((b) => (
                <div
                  key={b.el}
                  className={`rounded-xl p-2.5 border-2 ${
                    b.equal ? 'bg-emerald-50 border-emerald-300' : 'bg-red-50 border-red-200'
                  }`}
                >
                  <div className="flex justify-between font-extrabold text-sm text-[#1B263B]">
                    <span>{b.el}</span>
                    <span className={b.equal ? 'text-emerald-600' : 'text-red-600'}>
                      {b.equal ? '✓' : '≠'}
                    </span>
                  </div>
                  <div className="flex justify-between text-xs text-slate-600 mt-1">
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
          </div>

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
    </div>
  );
}
