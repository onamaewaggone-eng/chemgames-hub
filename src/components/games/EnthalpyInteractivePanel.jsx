import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Eye,
  Flame,
  Sliders,
  ArrowRight,
  Lock,
} from '../Icons';
import {
  ENTHALPY_REACTIONS,
  buildCh4WaterVariant,
  computeReactionEnthalpy,
  computeEnthalpyAxisLayout,
  computeEbAxisLayout,
  evaluateEnthalpyAttempt,
  formatChemNumber,
} from '../../data/hk2Ch5Ch6InteractiveData';
import { DrH, DfH, EbSym } from './EnthalpySevenStepTheory';
import { HinhEnthalpySvg, HinhLienKetSvg } from '../shared/Grade10TheoryDiagrams';
import ChemText from '../shared/ChemText';
import { playSound } from '../../utils/helpers';

function cloneReaction(rxn) {
  return {
    ...rxn,
    reactantDfH: (rxn.reactantDfH || []).map((x) => ({ ...x })),
    productDfH: (rxn.productDfH || []).map((x) => ({ ...x })),
    reactantEb: (rxn.reactantEb || []).map((x) => ({ ...x })),
    productEb: (rxn.productEb || []).map((x) => ({ ...x })),
  };
}

function useIsNarrowScreen(maxWidth = 639) {
  const [narrow, setNarrow] = useState(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia(`(max-width: ${maxWidth}px)`).matches
      : false,
  );
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return undefined;
    const mq = window.matchMedia(`(max-width: ${maxWidth}px)`);
    const onChange = (e) => setNarrow(e.matches);
    setNarrow(mq.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, [maxWidth]);
  return narrow;
}

/**
 * Con đường 1 (2.4): Sơ đồ Enthalpy theo ΣΔfH° trên MỘT trục chung duy nhất cho mọi phản ứng.
 * Chiều cao các mức & độ dài mũi tên ΔrH° đúng tỉ lệ số thật (CH4 −802,5 kJ dài gấp ~4,35 lần HCl −184,6 kJ).
 */
function StaircaseEnthalpySvg({ reaction, dfhCalc }) {
  const sumBefore = dfhCalc?.sumBefore ?? 0;
  const sumAfter = dfhCalc?.sumAfter ?? 0;
  const layout = computeEnthalpyAxisLayout(sumBefore, sumAfter, { topY: 62, bottomY: 282 });
  const isHcl = reaction?.id === 'hcl_synth';

  return (
    <div className="space-y-2">
      <div className="bg-white rounded-2xl border border-[#CBD5E1] p-3 flex justify-center">
        <HinhEnthalpySvg
          dau={reaction.reactantsFormula}
          hd={sumBefore}
          sau={reaction.productsFormula}
          hs={sumAfter}
          arrowLengthOverride={layout.arrowLength}
          testId="enthalpy-dynamic-svg"
          className="w-full max-w-[480px] h-auto block select-none"
        />
      </div>
      {isHcl && (
        <div
          data-testid="hcl-dfh-vs-eb-note"
          className="rounded-xl bg-[#FFFBEB] border border-amber-200 px-3 py-2 text-[14px] font-semibold text-[#92400E] leading-relaxed"
        >
          <ChemText text="Tính theo Δ_fH° được −184,6 kJ, theo E_b được −185 kJ vì E_b là giá trị trung bình, làm tròn." />
        </div>
      )}
    </div>
  );
}

/**
 * Con đường 2 (1.8): Dùng nguyên HinhLienKetSvg cho HCl và cùng bố cục cho các phản ứng khí khác.
 */
function BondLegoHorizontalPanel({ reaction, ebCalc }) {
  const isExo = (ebCalc?.deltaH ?? 0) < 0;
  const isDefaultHcl =
    reaction?.id === 'hcl_synth' &&
    Math.abs((ebCalc?.sumBefore || 0) - 679) < 0.5 &&
    Math.abs((ebCalc?.sumAfter || 0) - 864) < 0.5;

  return (
    <div
      data-testid="enthalpy-eb-lego-panel"
      className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 sm:p-4 space-y-3"
    >
      <div className="bg-white rounded-2xl border border-[#CBD5E1] p-3 flex justify-center">
        <HinhLienKetSvg
          testId="enthalpy-eb-axis-svg"
          customReaction={
            isDefaultHcl
              ? null
              : {
                  freeAtomsLabel: reaction.freeAtomsLabel || 'Nguyên tử tự do',
                  reactantsFormula: reaction.reactantsFormula,
                  productsFormula: reaction.productsFormula,
                  sumBefore: ebCalc?.sumBefore || 0,
                  sumAfter: ebCalc?.sumAfter || 0,
                  deltaH: ebCalc?.deltaH || 0,
                }
          }
          className="w-full max-w-[480px] h-auto block select-none"
        />
      </div>
      {reaction?.id === 'hcl_synth' && (
        <div
          data-testid="hcl-eb-vs-dfh-note"
          className="rounded-xl bg-[#FFFBEB] border border-amber-200 px-3 py-2 text-[14px] font-semibold text-[#92400E] leading-relaxed"
        >
          <ChemText text="Tính theo Δ_fH° được −184,6 kJ, theo E_b được −185 kJ vì E_b là giá trị trung bình, làm tròn." />
        </div>
      )}

      <div className="flex flex-col lg:flex-row items-stretch gap-2.5">
        {/* Khối 1: Cắt liên kết cũ (THU +) */}
        <div
          data-testid="enthalpy-eb-block-break"
          className="flex-1 rounded-xl bg-red-50/90 border border-red-200 p-3 flex flex-col justify-between gap-2 min-w-0"
        >
          <div>
            <div className="text-xs font-black text-red-900 flex items-center justify-between gap-1">
              <span>B1: Cắt liên kết cũ</span>
              <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-800 text-[11px] font-extrabold">
                THU (+)
              </span>
            </div>
            <div className="mt-2 space-y-1 text-xs tabular-nums text-red-950">
              {(reaction.reactantEb || []).map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-2">
                  <span className="truncate">
                    {item.count}×({item.label.split(' ')[0]})
                  </span>
                  <span className="font-bold shrink-0">
                    {item.count}×{formatChemNumber(item.val, 1)}
                  </span>
                </div>
              ))}
            </div>
          </div>
          <div className="pt-2 border-t border-red-200 text-xs font-black text-red-800 flex items-center justify-between">
            <span>
              +Σ<EbSym />(trước)
            </span>
            <span className="tabular-nums text-sm">+{formatChemNumber(ebCalc.sumBefore, 1)} kJ</span>
          </div>
        </div>

        {/* Mũi tên ngang → */}
        <div className="flex items-center justify-center text-slate-400 font-black text-xl shrink-0 py-0.5 lg:py-0">
          <span className="lg:hidden">↓</span>
          <span className="hidden lg:inline">→</span>
        </div>

        {/* Khối 2: Lắp liên kết mới (TỎA −) */}
        <div
          data-testid="enthalpy-eb-block-form"
          className="flex-1 rounded-xl bg-emerald-50/90 border border-emerald-200 p-3 flex flex-col justify-between gap-2 min-w-0"
        >
          <div>
            <div className="text-xs font-black text-emerald-900 flex items-center justify-between gap-1">
              <span>B2: Lắp liên kết mới</span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-extrabold">
                TỎA (−)
              </span>
            </div>
            <div className="mt-2 space-y-1 text-xs tabular-nums text-emerald-950">
              {(reaction.productEb || []).map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-2">
                  <span className="truncate">
                    {item.count}×({item.label.split(' ')[0]})
                  </span>
                  <span className="font-bold shrink-0">
                    {item.count}×{formatChemNumber(item.val, 1)}
                  </span>
                </div>
              ))}
            </div>
          </div>
          <div className="pt-2 border-t border-emerald-200 text-xs font-black text-emerald-800 flex items-center justify-between">
            <span>
              −Σ<EbSym />(sau)
            </span>
            <span className="tabular-nums text-sm">−{formatChemNumber(ebCalc.sumAfter, 1)} kJ</span>
          </div>
        </div>

        {/* Dấu = */}
        <div className="flex items-center justify-center text-[#1B263B] font-black text-2xl shrink-0 py-0.5 lg:py-0">
          =
        </div>

        {/* Khối 3: Kết quả theo Eb (tuyệt đối không trộn số liệu ΔfH°) */}
        <div
          data-testid="enthalpy-eb-block-result"
          className="flex-1 rounded-xl bg-[#1B263B] text-white border border-[#1B263B] p-3.5 flex flex-col justify-between gap-2 min-w-0"
        >
          <div className="text-xs font-extrabold text-amber-300 uppercase tracking-wide">
            Kết quả theo <span className="normal-case"><EbSym /></span>
          </div>
          <div className="space-y-1 tabular-nums">
            <div className="text-xs text-slate-200">
              <DrH /> = Trước − Sau
            </div>
            <div className="text-xs text-slate-300">
              = {formatChemNumber(ebCalc.sumBefore, 1)} − {formatChemNumber(ebCalc.sumAfter, 1)}
            </div>
            <div className="text-xl font-black text-amber-300">
              = {formatChemNumber(ebCalc.deltaH, 1, true)} kJ
            </div>
          </div>
          <div
            className={`inline-flex items-center self-start px-2.5 py-1 rounded-lg text-xs font-extrabold ${
              isExo ? 'bg-[#E84A27] text-white' : 'bg-blue-600 text-white'
            }`}
          >
            {isExo ? 'Phản ứng Tỏa nhiệt' : '❄️ Phản ứng Thu nhiệt'}
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Hạng mục 1 — Chương 5: Mô phỏng Giản đồ Enthalpy & 2 Con đường tính ΔrH°298 + Form Bắt bẫy + Modify GV.
 */
export default function EnthalpyInteractivePanel({
  soundEnabled = true,
  teacherMode = false,
  onAwardPoints,
}) {
  const [selectedId, setSelectedId] = useState(ENTHALPY_REACTIONS[0].id);
  const [ch4WaterState, setCh4WaterState] = useState('g'); // 'g' | 'l'
  const [customById, setCustomById] = useState({});
  const [pathMode, setPathMode] = useState('dfh'); // 'dfh' | 'eb' (mặc định mở Chế độ 1)

  // Khung Modify GV
  const [showModify, setShowModify] = useState(false);

  // Khung Luyện tập bắt bẫy ngược dấu
  const [practiceMethod, setPracticeMethod] = useState('dfh'); // 'dfh' | 'eb'
  const [sumBeforeInput, setSumBeforeInput] = useState('');
  const [sumAfterInput, setSumAfterInput] = useState('');
  const [deltaHInput, setDeltaHInput] = useState('');
  const [thermalType, setThermalType] = useState(''); // '' | 'exo' | 'endo'
  const [feedback, setFeedback] = useState(null);

  const baseReaction = useMemo(() => {
    const raw = ENTHALPY_REACTIONS.find((r) => r.id === selectedId) || ENTHALPY_REACTIONS[0];
    return raw.id === 'ch4_combust' ? buildCh4WaterVariant(raw, ch4WaterState) : raw;
  }, [selectedId, ch4WaterState]);

  const activeReaction = useMemo(
    () => customById[selectedId] || baseReaction,
    [customById, selectedId, baseReaction],
  );

  // Tự động khóa & chuyển về Tab 1 / phương pháp ΔfH° khi phản ứng có chất rắn (s) / lỏng (l)
  useEffect(() => {
    if (activeReaction.hasNonGas) {
      if (pathMode === 'eb') setPathMode('dfh');
      if (practiceMethod === 'eb') setPracticeMethod('dfh');
    }
  }, [activeReaction.hasNonGas, pathMode, practiceMethod]);

  const dfhCalc = useMemo(() => computeReactionEnthalpy(activeReaction, 'dfh'), [activeReaction]);
  const ebCalc = useMemo(() => computeReactionEnthalpy(activeReaction, 'eb'), [activeReaction]);

  const resetPracticeInputs = () => {
    setSumBeforeInput('');
    setSumAfterInput('');
    setDeltaHInput('');
    setThermalType('');
    setFeedback(null);
  };

  const handleSelectReaction = (rxnId) => {
    setSelectedId(rxnId);
    resetPracticeInputs();
    playSound('click', soundEnabled);
  };

  const updateCustomReaction = (updater) => {
    setCustomById((prev) => {
      const current = prev[selectedId] ? cloneReaction(prev[selectedId]) : cloneReaction(baseReaction);
      const next = updater(current);
      return { ...prev, [selectedId]: next };
    });
    setFeedback(null);
  };

  const handleResetCustom = () => {
    setCustomById((prev) => {
      const next = { ...prev };
      delete next[selectedId];
      return next;
    });
    resetPracticeInputs();
    playSound('click', soundEnabled);
  };

  const handleCheck = () => {
    const res = evaluateEnthalpyAttempt(activeReaction, {
      method: practiceMethod,
      sumBeforeInput,
      sumAfterInput,
      deltaHInput,
      thermalType,
    });
    setFeedback(res);
    if (res.ok) {
      playSound('correct', soundEnabled);
      onAwardPoints?.(
        {
          id: `ch5_lab_${activeReaction.id}_${practiceMethod}`,
          topicName: 'Ch. 5: Sơ đồ Enthalpy & Bẫy ΔfH° vs Eb',
          title: activeReaction.equation,
        },
        15,
      );
    } else {
      playSound('wrong', soundEnabled);
    }
  };

  const handleTeacherFill = () => {
    const targetMethod = activeReaction.hasNonGas ? 'dfh' : practiceMethod;
    setPracticeMethod(targetMethod);
    const calc = computeReactionEnthalpy(activeReaction, targetMethod);
    if (calc.blockedByNonGas) return;
    setSumBeforeInput(String(calc.sumBefore).replace('.', ','));
    setSumAfterInput(String(calc.sumAfter).replace('.', ','));
    setDeltaHInput(String(calc.deltaH).replace('.', ','));
    setThermalType(calc.thermalType);
    setFeedback({
      ok: true,
      expected: calc,
      msg: `Đáp án mẫu (GV): ΔrH°₂₉₈ = ${formatChemNumber(calc.deltaH, 1, true)} kJ (${calc.thermalType === 'exo' ? 'Tỏa nhiệt' : 'Thu nhiệt'}).`,
    });
    playSound('snap', soundEnabled);
  };

  const isCustomized = Boolean(customById[selectedId]);
  const isEbLocked = Boolean(activeReaction.hasNonGas);

  // Placeholder trung tính theo chế độ đang chọn (không lộ đáp án bài CH₄)
  const placeholders =
    practiceMethod === 'dfh'
      ? {
          after: 'Nhập Σ Sau (kJ)',
          before: 'Nhập Σ Trước (kJ)',
          delta: 'Nhập ΔrH° (kJ)',
        }
      : {
          before: 'Nhập Σ Trước (kJ)',
          after: 'Nhập Σ Sau (kJ)',
          delta: 'Nhập ΔrH° (kJ)',
        };

  return (
    <div className="space-y-4" data-testid="enthalpy-interactive-panel">
      {/* Thanh chọn 4 phản ứng kinh điển */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs font-bold uppercase tracking-wide text-[#E84A27]">
              Hóa học 10 KNTT · Chương 5 · Mô phỏng Sơ đồ Năng lượng
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-[#1B263B]">
              Mô phỏng Giản đồ Enthalpy &amp; 2 Con đường tính <DrH />
            </h2>
          </div>
          <button
            type="button"
            data-testid="enthalpy-modify-toggle"
            onClick={() => {
              setShowModify((v) => !v);
              playSound('click', soundEnabled);
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold border cursor-pointer flex items-center gap-1.5 transition ${
              showModify
                ? 'bg-[#1B263B] text-white border-[#1B263B]'
                : 'bg-amber-50 text-amber-900 border-amber-300 hover:bg-amber-100'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Đổi số liệu (giáo viên)</span>
          </button>
        </div>

        {/* 4 phản ứng mẫu */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2" data-testid="enthalpy-reaction-list">
          {ENTHALPY_REACTIONS.map((rxn) => {
            const active = rxn.id === selectedId;
            const isCh4 = rxn.id === 'ch4_combust';
            const displayRxn = isCh4 ? buildCh4WaterVariant(rxn, ch4WaterState) : rxn;
            return (
              <div
                key={rxn.id}
                role="button"
                tabIndex={0}
                data-testid={`enthalpy-rxn-${rxn.id}`}
                onClick={() => handleSelectReaction(rxn.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleSelectReaction(rxn.id);
                  }
                }}
                className={`text-left p-3 rounded-xl border transition cursor-pointer min-w-0 flex flex-col justify-between gap-2 ${
                  active
                    ? 'bg-[#1B263B] text-white border-[#1B263B] shadow-xs'
                    : 'bg-slate-50 text-[#1B263B] border-slate-200 hover:border-[#E84A27]'
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-start justify-between gap-1.5 mb-1.5">
                    <span className="text-xs font-bold leading-snug">{displayRxn.shortLabel}</span>
                    <span
                      className={`px-1.5 py-0.5 rounded text-[11px] font-semibold shrink-0 ${
                        active
                          ? 'bg-white/15 text-amber-300'
                          : displayRxn.hasNonGas
                            ? 'bg-amber-100 text-amber-900'
                            : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {isCh4 && ch4WaterState === 'l' ? 'Tỏa nhiệt · Có lỏng (l)' : displayRxn.categoryTag}
                    </span>
                  </div>
                  <div className={`text-xs font-medium leading-snug ${active ? 'text-slate-100' : 'text-slate-600'}`}>
                    {displayRxn.equation}
                  </div>
                </div>

                {isCh4 && (
                  <div
                    className={`inline-flex items-center gap-1 p-0.5 rounded-lg border self-start ${
                      active ? 'bg-white/10 border-white/20' : 'bg-white border-slate-200'
                    }`}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      data-testid="enthalpy-ch4-water-g"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedId('ch4_combust');
                        setCh4WaterState('g');
                        setCustomById((prev) => {
                          if (!prev.ch4_combust) return prev;
                          const next = { ...prev };
                          delete next.ch4_combust;
                          return next;
                        });
                        resetPracticeInputs();
                        playSound('click', soundEnabled);
                      }}
                      className={`px-2 py-0.5 rounded-md text-[11px] font-bold cursor-pointer transition ${
                        ch4WaterState === 'g'
                          ? 'bg-[#E84A27] text-white'
                          : active
                            ? 'text-slate-200 hover:bg-white/15'
                            : 'text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      2H<sub>2</sub>O(g)
                    </button>
                    <button
                      type="button"
                      data-testid="enthalpy-ch4-water-l"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedId('ch4_combust');
                        setCh4WaterState('l');
                        setCustomById((prev) => {
                          if (!prev.ch4_combust) return prev;
                          const next = { ...prev };
                          delete next.ch4_combust;
                          return next;
                        });
                        resetPracticeInputs();
                        playSound('click', soundEnabled);
                      }}
                      className={`px-2 py-0.5 rounded-md text-[11px] font-bold cursor-pointer transition ${
                        ch4WaterState === 'l'
                          ? 'bg-[#E84A27] text-white'
                          : active
                            ? 'text-slate-200 hover:bg-white/15'
                            : 'text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      2H<sub>2</sub>O(l)
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Khung Modify GV (chỉnh trực tiếp số liệu & hệ số, đồng bộ cả 2 chế độ) */}
      {showModify && (
        <div
          className="bg-amber-50/90 border border-amber-300 rounded-2xl p-4 space-y-3"
          data-testid="enthalpy-modify-panel"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-sm font-bold text-[#1B263B]">
              Chế độ đổi số liệu (giáo viên đổi số liệu / hệ số – Sơ đồ &amp; bộ chấm tự cập nhật)
            </div>
            <div className="flex items-center gap-2">
              <label className="flex items-center gap-1.5 text-xs font-semibold text-[#1B263B] cursor-pointer">
                <input
                  type="checkbox"
                  data-testid="enthalpy-modify-nongas"
                  checked={Boolean(activeReaction.hasNonGas)}
                  onChange={(e) =>
                    updateCustomReaction((r) => ({ ...r, hasNonGas: e.target.checked }))
                  }
                />
                Có chất rắn/lỏng (khóa <EbSym />)
              </label>
              {isCustomized && (
                <button
                  type="button"
                  data-testid="enthalpy-modify-reset"
                  onClick={handleResetCustom}
                  className="px-2.5 py-1 rounded-lg bg-white border border-amber-300 text-xs font-bold text-amber-900 cursor-pointer"
                >
                  Khôi phục mặc định
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            {/* Bảng sửa ΔfH° */}
            <div className="bg-white rounded-xl p-3 border border-amber-200 space-y-2">
              <div className="text-xs font-bold text-[#1B263B]">
                1. Số liệu <DfH /> (kJ/mol)
              </div>
              <div className="space-y-1.5">
                <div className="text-xs font-semibold text-slate-600">Chất đầu (Trước):</div>
                {activeReaction.reactantDfH.map((item, idx) => (
                  <div key={item.id} className="grid grid-cols-12 gap-1.5 items-center text-xs">
                    <span className="col-span-5 font-semibold text-[#1B263B] truncate">{item.label}</span>
                    <input
                      type="number"
                      step="1"
                      aria-label={`Hệ số ${item.label}`}
                      data-testid={`modify-dfh-r-coeff-${idx}`}
                      value={item.coeff}
                      onChange={(e) =>
                        updateCustomReaction((r) => {
                          r.reactantDfH[idx].coeff = Number(e.target.value);
                          return r;
                        })
                      }
                      className="col-span-3 px-2 py-1 rounded-lg border border-slate-300 font-mono text-center"
                    />
                    <input
                      type="number"
                      step="0.1"
                      aria-label={`ΔfH ${item.label}`}
                      data-testid={`modify-dfh-r-val-${idx}`}
                      value={item.val}
                      onChange={(e) =>
                        updateCustomReaction((r) => {
                          r.reactantDfH[idx].val = Number(e.target.value);
                          return r;
                        })
                      }
                      className="col-span-4 px-2 py-1 rounded-lg border border-slate-300 font-mono text-right"
                    />
                  </div>
                ))}
                <div className="text-xs font-semibold text-slate-600 pt-1">Sản phẩm (Sau):</div>
                {activeReaction.productDfH.map((item, idx) => (
                  <div key={item.id} className="grid grid-cols-12 gap-1.5 items-center text-xs">
                    <span className="col-span-5 font-semibold text-[#1B263B] truncate">{item.label}</span>
                    <input
                      type="number"
                      step="1"
                      aria-label={`Hệ số ${item.label}`}
                      data-testid={`modify-dfh-p-coeff-${idx}`}
                      value={item.coeff}
                      onChange={(e) =>
                        updateCustomReaction((r) => {
                          r.productDfH[idx].coeff = Number(e.target.value);
                          return r;
                        })
                      }
                      className="col-span-3 px-2 py-1 rounded-lg border border-slate-300 font-mono text-center"
                    />
                    <input
                      type="number"
                      step="0.1"
                      aria-label={`ΔfH ${item.label}`}
                      data-testid={`modify-dfh-p-val-${idx}`}
                      value={item.val}
                      onChange={(e) =>
                        updateCustomReaction((r) => {
                          r.productDfH[idx].val = Number(e.target.value);
                          return r;
                        })
                      }
                      className="col-span-4 px-2 py-1 rounded-lg border border-slate-300 font-mono text-right"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Bảng sửa Eb */}
            <div className="bg-white rounded-xl p-3 border border-amber-200 space-y-2">
              <div className="text-xs font-bold text-[#1B263B]">
                2. Số liệu Năng lượng liên kết <EbSym /> (kJ/mol)
              </div>
              {activeReaction.hasNonGas || activeReaction.reactantEb.length === 0 ? (
                <div className="text-xs text-amber-800 bg-amber-50 rounded-lg p-2.5 border border-amber-200">
                  Phản ứng này có chất rắn (s) hoặc lỏng (l) nên không dùng bảng <EbSym />.
                </div>
              ) : (
                <div className="space-y-1.5">
                  <div className="text-xs font-semibold text-slate-600">Liên kết đứt (Chất đầu):</div>
                  {activeReaction.reactantEb.map((item, idx) => (
                    <div key={item.id} className="grid grid-cols-12 gap-1.5 items-center text-xs">
                      <span className="col-span-5 font-semibold text-[#1B263B] truncate">{item.label}</span>
                      <input
                        type="number"
                        step="1"
                        data-testid={`modify-eb-r-count-${idx}`}
                        value={item.count}
                        onChange={(e) =>
                          updateCustomReaction((r) => {
                            r.reactantEb[idx].count = Number(e.target.value);
                            return r;
                          })
                        }
                        className="col-span-3 px-2 py-1 rounded-lg border border-slate-300 font-mono text-center"
                      />
                      <input
                        type="number"
                        step="1"
                        data-testid={`modify-eb-r-val-${idx}`}
                        value={item.val}
                        onChange={(e) =>
                          updateCustomReaction((r) => {
                            r.reactantEb[idx].val = Number(e.target.value);
                            return r;
                          })
                        }
                        className="col-span-4 px-2 py-1 rounded-lg border border-slate-300 font-mono text-right"
                      />
                    </div>
                  ))}
                  <div className="text-xs font-semibold text-slate-600 pt-1">Liên kết tạo thành (Sản phẩm):</div>
                  {activeReaction.productEb.map((item, idx) => (
                    <div key={item.id} className="grid grid-cols-12 gap-1.5 items-center text-xs">
                      <span className="col-span-5 font-semibold text-[#1B263B] truncate">{item.label}</span>
                      <input
                        type="number"
                        step="1"
                        data-testid={`modify-eb-p-count-${idx}`}
                        value={item.count}
                        onChange={(e) =>
                          updateCustomReaction((r) => {
                            r.productEb[idx].count = Number(e.target.value);
                            return r;
                          })
                        }
                        className="col-span-3 px-2 py-1 rounded-lg border border-slate-300 font-mono text-center"
                      />
                      <input
                        type="number"
                        step="1"
                        data-testid={`modify-eb-p-val-${idx}`}
                        value={item.val}
                        onChange={(e) =>
                          updateCustomReaction((r) => {
                            r.productEb[idx].val = Number(e.target.value);
                            return r;
                          })
                        }
                        className="col-span-4 px-2 py-1 rounded-lg border border-slate-300 font-mono text-right"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Khối Hiển thị 2 Con đường gọn đẹp (Tab 1: Giản đồ ΔfH° | Tab 2: Khối Lego Eb) */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-testid="enthalpy-path-dfh"
            onClick={() => {
              setPathMode('dfh');
              playSound('click', soundEnabled);
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold border cursor-pointer transition ${
              pathMode === 'dfh'
                ? 'bg-[#1B263B] text-white border-[#1B263B]'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-[#E84A27]'
            }`}
          >
            Con đường 1: Giản đồ <DfH /> (Sau − Trước)
          </button>

          <button
            type="button"
            data-testid="enthalpy-path-eb"
            disabled={isEbLocked}
            onClick={() => {
              if (isEbLocked) return;
              setPathMode('eb');
              playSound('click', soundEnabled);
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition ${
              isEbLocked
                ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                : pathMode === 'eb'
                  ? 'bg-[#1B263B] text-white border-[#1B263B] cursor-pointer'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-[#E84A27] cursor-pointer'
            }`}
          >
            {isEbLocked && <Lock className="w-3.5 h-3.5 inline-block mr-1 align-[-2px] shrink-0" />}Con đường 2: Bẻ &amp; Lắp liên kết <EbSym /> (Trước − Sau)
          </button>
        </div>

        {/* Banner cảnh báo khóa Eb khi có chất rắn (s) / lỏng (l) */}
        {isEbLocked && (
          <div
            data-testid="enthalpy-eb-locked-pill"
            className="rounded-xl px-3.5 py-2 bg-amber-50 border border-dashed border-amber-500 text-amber-900 text-xs font-extrabold flex items-center gap-2"
          >
            <span>
              Khóa con đường <EbSym />: Phản ứng có chất rắn (s) / lỏng (l) – chỉ được tính theo <DfH />!
            </span>
          </div>
        )}

        {/* Nội dung chính theo chế độ đã chọn (tách biệt số liệu, không trộn lẫn) */}
        {pathMode === 'dfh' || isEbLocked ? (
          <>
            <StaircaseEnthalpySvg reaction={activeReaction} dfhCalc={dfhCalc} />
            <div className="rounded-xl p-3 bg-orange-50/70 border border-orange-200 text-[14px] space-y-1">
              <div className="font-bold text-[#1B263B]">
                Con đường 1 – Theo <DfH /> (Sau − Trước)
              </div>
              <div className="font-bold text-[#C93C1B] tabular-nums">
                <DrH /> = Σ<DfH with298={false} />(sp) − Σ<DfH with298={false} />(cđ) ={' '}
                {formatChemNumber(dfhCalc.sumAfter, 1)} − ({formatChemNumber(dfhCalc.sumBefore, 1)}) ={' '}
                {formatChemNumber(dfhCalc.deltaH, 1, true)} kJ
              </div>
              <div className="text-[#475569] leading-relaxed">
                <ChemText text={activeReaction.note} />
              </div>
            </div>
          </>
        ) : (
          <BondLegoHorizontalPanel reaction={activeReaction} ebCalc={ebCalc} />
        )}
      </div>

      {/* Khung Bảng dữ kiện + Luyện tập Bắt bẫy Ngược dấu */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Bảng dữ kiện số của phản ứng */}
        <div className="lg:col-span-5 bg-white rounded-2xl p-4 border border-slate-200 shadow-xs space-y-3">
          <div className="text-sm font-bold text-[#1B263B] flex items-center gap-1.5">
            <Flame className="w-4 h-4 text-[#E84A27]" />
            <span>Bảng dữ kiện: {activeReaction.equation}</span>
          </div>

          <div className="space-y-2 text-xs">
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-2.5 space-y-1">
              <div className="font-bold text-[#1B263B]">
                1. Enthalpy tạo thành chuẩn <DfH /> (kJ/mol)
              </div>
              <div className="grid grid-cols-2 gap-1.5 pt-0.5">
                <div>
                  <div className="text-slate-500 font-semibold">Chất đầu (Trước):</div>
                  {activeReaction.reactantDfH.map((x) => (
                    <div key={x.id} className="tabular-nums text-slate-700">
                      {x.coeff} × {x.label}: <b>{formatChemNumber(x.val, 1)}</b>
                    </div>
                  ))}
                </div>
                <div>
                  <div className="text-slate-500 font-semibold">Sản phẩm (Sau):</div>
                  {activeReaction.productDfH.map((x) => (
                    <div key={x.id} className="tabular-nums text-slate-700">
                      {x.coeff} × {x.label}: <b>{formatChemNumber(x.val, 1)}</b>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-200 p-2.5 space-y-1">
              <div className="font-bold text-[#1B263B]">
                2. Năng lượng liên kết <EbSym /> (kJ/mol)
              </div>
              {isEbLocked ? (
                <div className="text-amber-800 font-semibold">
                  Phản ứng có {activeReaction.waterState === 'l' ? 'chất lỏng H₂O(l)' : 'chất rắn (s)'} – khóa công thức <EbSym />.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-0.5">
                  <div className="space-y-0.5 min-w-0">
                    <div className="text-slate-500 font-semibold">Đứt (Trước):</div>
                    {activeReaction.reactantEb.map((x) => (
                      <div key={x.id} className="flex items-center justify-between gap-2 tabular-nums text-slate-700">
                        <span className="truncate">
                          {x.count} × {x.label.replace('(trong ', '(')}:
                        </span>
                        <b className="whitespace-nowrap shrink-0">{formatChemNumber(x.val, 1)}</b>
                      </div>
                    ))}
                  </div>
                  <div className="space-y-0.5 min-w-0">
                    <div className="text-slate-500 font-semibold">Tạo (Sau):</div>
                    {activeReaction.productEb.map((x) => (
                      <div key={x.id} className="flex items-center justify-between gap-2 tabular-nums text-slate-700">
                        <span className="truncate">
                          {x.count} × {x.label.replace('(trong ', '(')}:
                        </span>
                        <b className="whitespace-nowrap shrink-0">{formatChemNumber(x.val, 1)}</b>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Khung HS tự tính & bắt bẫy ngược dấu */}
        <div className="lg:col-span-7 bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-xs space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm sm:text-base font-bold text-[#1B263B]">
              Luyện tập Bắt bẫy Ngược dấu (<DfH with298={false} /> vs <EbSym />)
            </h3>
            {teacherMode && (
              <button
                type="button"
                data-testid="enthalpy-teacher-fill"
                onClick={handleTeacherFill}
                className="px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold cursor-pointer flex items-center gap-1"
              >
                <Eye className="w-3.5 h-3.5" /> Đáp án mẫu
              </button>
            )}
          </div>

          {/* Bước 1: Chọn công thức */}
          <div className="space-y-1.5">
            <div className="text-xs font-bold text-slate-600">Bước 1. Chọn công thức áp dụng:</div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                data-testid="enthalpy-method-dfh"
                onClick={() => {
                  setPracticeMethod('dfh');
                  setFeedback(null);
                  playSound('click', soundEnabled);
                }}
                className={`px-3 py-2 rounded-xl text-xs font-bold border cursor-pointer transition ${
                  practiceMethod === 'dfh'
                    ? 'bg-[#1B263B] text-white border-[#1B263B]'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-[#E84A27]'
                }`}
              >
                Theo <DfH /> (Sau − Trước)
              </button>
              <button
                type="button"
                data-testid="enthalpy-method-eb"
                disabled={isEbLocked}
                onClick={() => {
                  if (isEbLocked) return;
                  setPracticeMethod('eb');
                  setFeedback(null);
                  playSound('click', soundEnabled);
                }}
                className={`px-3 py-2 rounded-xl text-xs font-bold border transition ${
                  isEbLocked
                    ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                    : practiceMethod === 'eb'
                      ? 'bg-[#1B263B] text-white border-[#1B263B] cursor-pointer'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-[#E84A27] cursor-pointer'
                }`}
              >
                {isEbLocked && <Lock className="w-3.5 h-3.5 inline-block mr-1 align-[-2px] shrink-0" />}Theo <EbSym /> (Trước − Sau)
              </button>
              {isEbLocked && (
                <span
                  data-testid="enthalpy-method-eb-lock-note"
                  className="text-[11px] font-bold text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-lg"
                >
                  Khóa vì có (s)/(l)
                </span>
              )}
            </div>
          </div>

          {/* Bước 2: Điền đúng chiều phép trừ kèm dấu − và = trực tiếp giữa các ô */}
          <div
            className="flex flex-col sm:flex-row sm:items-end gap-2"
            data-testid="enthalpy-subtraction-row"
          >
            {practiceMethod === 'dfh' ? (
              <>
                <label className="block flex-1 space-y-1 min-w-0">
                  <span className="text-xs font-bold text-emerald-800">
                    Σ Sau (Σ<DfH with298={false} /> sp)
                  </span>
                  <input
                    type="text"
                    data-testid="enthalpy-input-after"
                    value={sumAfterInput}
                    onChange={(e) => {
                      setSumAfterInput(e.target.value);
                      setFeedback(null);
                    }}
                    placeholder={placeholders.after}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:border-[#E84A27] outline-none font-mono text-sm font-bold text-[#1B263B]"
                  />
                </label>
                <div
                  data-testid="enthalpy-op-minus"
                  className="hidden sm:flex items-center justify-center w-7 h-9 text-lg font-black text-[#E84A27] shrink-0 select-none"
                >
                  −
                </div>
                <label className="block flex-1 space-y-1 min-w-0">
                  <span className="text-xs font-bold text-slate-600">
                    Σ Trước (Σ<DfH with298={false} /> cđ)
                  </span>
                  <input
                    type="text"
                    data-testid="enthalpy-input-before"
                    value={sumBeforeInput}
                    onChange={(e) => {
                      setSumBeforeInput(e.target.value);
                      setFeedback(null);
                    }}
                    placeholder={placeholders.before}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:border-[#E84A27] outline-none font-mono text-sm font-bold text-[#1B263B]"
                  />
                </label>
              </>
            ) : (
              <>
                <label className="block flex-1 space-y-1 min-w-0">
                  <span className="text-xs font-bold text-red-800">
                    Σ Trước (Σ<EbSym /> cđ)
                  </span>
                  <input
                    type="text"
                    data-testid="enthalpy-input-before"
                    value={sumBeforeInput}
                    onChange={(e) => {
                      setSumBeforeInput(e.target.value);
                      setFeedback(null);
                    }}
                    placeholder={placeholders.before}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:border-[#E84A27] outline-none font-mono text-sm font-bold text-[#1B263B]"
                  />
                </label>
                <div
                  data-testid="enthalpy-op-minus"
                  className="hidden sm:flex items-center justify-center w-7 h-9 text-lg font-black text-[#E84A27] shrink-0 select-none"
                >
                  −
                </div>
                <label className="block flex-1 space-y-1 min-w-0">
                  <span className="text-xs font-bold text-emerald-800">
                    Σ Sau (Σ<EbSym /> sp)
                  </span>
                  <input
                    type="text"
                    data-testid="enthalpy-input-after"
                    value={sumAfterInput}
                    onChange={(e) => {
                      setSumAfterInput(e.target.value);
                      setFeedback(null);
                    }}
                    placeholder={placeholders.after}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:border-[#E84A27] outline-none font-mono text-sm font-bold text-[#1B263B]"
                  />
                </label>
              </>
            )}

            <div
              data-testid="enthalpy-op-equals"
              className="hidden sm:flex items-center justify-center w-7 h-9 text-lg font-black text-[#1B263B] shrink-0 select-none"
            >
              =
            </div>

            <label className="block flex-1 space-y-1 min-w-0">
              <span className="text-xs font-bold text-[#E84A27]">
                Kết quả <DrH /> (kJ)
              </span>
              <input
                type="text"
                data-testid="enthalpy-input-delta"
                value={deltaHInput}
                onChange={(e) => {
                  setDeltaHInput(e.target.value);
                  setFeedback(null);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleCheck();
                }}
                placeholder={placeholders.delta}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:border-[#E84A27] outline-none font-mono text-sm font-bold text-[#1B263B]"
              />
            </label>
          </div>

          {/* Bước 3: Chọn Tỏa / Thu nhiệt */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-slate-600">Loại phản ứng:</span>
            <button
              type="button"
              data-testid="enthalpy-type-exo"
              onClick={() => {
                setThermalType('exo');
                setFeedback(null);
                playSound('click', soundEnabled);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition ${
                thermalType === 'exo'
                  ? 'bg-[#E84A27] text-white border-[#E84A27]'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-[#E84A27]'
              }`}
            >
              Tỏa nhiệt (<DrH with298={false} /> &lt; 0)
            </button>
            <button
              type="button"
              data-testid="enthalpy-type-endo"
              onClick={() => {
                setThermalType('endo');
                setFeedback(null);
                playSound('click', soundEnabled);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition ${
                thermalType === 'endo'
                  ? 'bg-[#1B263B] text-white border-[#1B263B]'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-[#1B263B]'
              }`}
            >
              ❄️ Thu nhiệt (<DrH with298={false} /> &gt; 0)
            </button>
          </div>

          {/* Nút kiểm tra */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              data-testid="enthalpy-check-btn"
              onClick={handleCheck}
              className="px-4 py-2 rounded-xl bg-[#E84A27] hover:bg-[#d13f1e] text-white text-xs sm:text-sm font-bold cursor-pointer flex items-center gap-1.5 transition"
            >
              <Check className="w-4 h-4" /> Kiểm tra
            </button>
            <button
              type="button"
              data-testid="enthalpy-reset-btn"
              onClick={() => {
                resetPracticeInputs();
                playSound('click', soundEnabled);
              }}
              className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Làm lại
            </button>
            <button
              type="button"
              onClick={() => {
                const idx = ENTHALPY_REACTIONS.findIndex((r) => r.id === selectedId);
                handleSelectReaction(ENTHALPY_REACTIONS[(idx + 1) % ENTHALPY_REACTIONS.length].id);
              }}
              className="ml-auto px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#1B263B] text-xs font-bold cursor-pointer flex items-center gap-1"
            >
              Phản ứng tiếp <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Phản hồi */}
          {feedback && (
            <div
              data-testid="enthalpy-feedback"
              className={`rounded-xl p-3.5 border text-xs sm:text-sm font-semibold flex items-start gap-2 ${
                feedback.incomplete
                  ? 'bg-amber-50 border-amber-300 text-amber-900'
                  : feedback.ok
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                    : 'bg-red-50 border-red-300 text-red-900'
              }`}
            >
              {feedback.ok ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
              ) : (
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              )}
              <span>{feedback.msg}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
