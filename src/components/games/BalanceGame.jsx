import React, { useState, useEffect, useMemo } from 'react';
import { Check, HelpCircle, ArrowRight, Scale, Plus, Minus, Filter, Layers } from '../Icons';
import { TeacherPanel, EmptyFilterState, GameHUD, QuickGuideCard } from '../SharedUI';
import RedoxPracticePanel from './RedoxPracticePanel';
import { BALANCE_GRADE_PILLS, BALANCE_TYPE_PILLS } from '../../data/balancingData';
import { playSound, gcdArray, useGameTimer, getChapterLabel, renderHintSteps } from '../../utils/helpers';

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
  const pool = allAllowedItems && allAllowedItems.length > 0 ? allAllowedItems : items;

  const [localGrade, setLocalGrade] = useState(
    lockedGrade !== null && lockedGrade !== undefined ? String(lockedGrade) : gradeFilter || 'all',
  );
  const [reactionType, setReactionType] = useState('all'); // 'all' | 'normal' | 'redox'
  const [idx, setIdx] = useState(0);
  const [coeffs, setCoeffs] = useState([]);
  const [status, setStatus] = useState(null);
  const [showHint, setShowHint] = useState(false);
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

  const filteredEquations = useMemo(() => {
    if (!showTypeFilter || reactionType === 'all') return gradeFilteredPool;
    if (reactionType === 'redox') return gradeFilteredPool.filter((it) => Boolean(it.isRedox));
    return gradeFilteredPool.filter((it) => !it.isRedox);
  }, [gradeFilteredPool, showTypeFilter, reactionType]);

  // Reset về câu #1 khi đổi bộ lọc
  const filterKey = `${effectiveGrade}_${reactionType}_${pool.length}`;
  useEffect(() => {
    setIdx(0);
  }, [filterKey]);

  const eq = filteredEquations[idx % Math.max(1, filteredEquations.length)];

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

  const handleCheck = () => {
    if (!eq) return;
    if (!balance.every((b) => b.equal)) {
      playSound('wrong', soundEnabled);
      onScore(0, false);
      return setStatus({
        type: 'err',
        msg: 'Số nguyên tử 2 vế chưa bằng nhau — kiểm tra các ô đỏ bên dưới!',
      });
    }
    const g = gcdArray(coeffs);
    if (g > 1) {
      playSound('click', soundEnabled);
      return setStatus({
        type: 'warn',
        msg: `Đã cân bằng nhưng chưa tối giản — chia tất cả hệ số cho ${g}!`,
      });
    }
    playSound('correct', soundEnabled);
    const alreadyScored = scoredIds.has(eq.id);
    if (!alreadyScored) {
      setScoredIds((prev) => new Set(prev).add(eq.id));
      setLocalScore((s) => s + 15);
      onScore(15, true);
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
          eq
            ? `Lớp ${eq.grade} • ${eq.chapter || getChapterLabel(eq.grade, eq.chapterId)}${
                eq.isRedox ? ' • Oxi hóa – Khử' : ''
              }`
            : 'Cân bằng phương trình hóa học'
        }
        title={filteredEquations.length ? `PT #${(idx % filteredEquations.length) + 1} / ${filteredEquations.length}` : '0 PT'}
        timer={timer}
        score={localScore}
        streak={globalStreak}
        selector={
          filteredEquations.length > 0 && (
            <button
              type="button"
              data-testid="balance-next-btn"
              onClick={() => setIdx((idx + 1) % filteredEquations.length)}
              className="bg-[#E84A27] text-white text-xs font-bold px-3.5 py-2 rounded-xl cursor-pointer flex items-center gap-1"
            >
              PT tiếp <ArrowRight className="w-4 h-4" />
            </button>
          )
        }
      />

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

      {!eq ? (
        <div className="bg-white border-2 border-dashed border-slate-300 rounded-2xl p-8 text-center space-y-3">
          <p className="text-sm font-bold text-slate-600">Không có phương trình nào khớp bộ lọc đang chọn.</p>
          <button
            type="button"
            onClick={() => {
              setReactionType('all');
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
            currentIndex={idx % filteredEquations.length}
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

            <div className="flex flex-wrap items-center justify-center gap-3 py-1" data-testid="balance-equation-row">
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
    </div>
  );
}
