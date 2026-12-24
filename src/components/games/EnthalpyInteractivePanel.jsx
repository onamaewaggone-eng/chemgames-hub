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
} from '../Icons';
import {
  ENTHALPY_REACTIONS,
  buildCh4WaterVariant,
  computeReactionEnthalpy,
  evaluateEnthalpyAttempt,
  formatChemNumber,
} from '../../data/hk2Ch5Ch6InteractiveData';
import { DrH, DfH, EbSym } from './EnthalpySevenStepTheory';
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

/**
 * Con đường 1: Giản đồ bậc thang 1 nhịp chuẩn SGK KNTT (cao tối đa ~255px, chống cắt đáy & chồng chữ).
 */
function StaircaseEnthalpySvg({ reaction, dfhCalc }) {
  const isExo = (dfhCalc?.deltaH ?? 0) < 0;
  const yReactant = isExo ? 68 : 172;
  const yProduct = isExo ? 172 : 68;
  const deltaDisplay = dfhCalc ? `${formatChemNumber(dfhCalc.deltaH, 1, true)} kJ` : '—';
  const midY = (yReactant + yProduct) / 2;

  return (
    <svg
      viewBox="0 0 720 245"
      className="w-full max-h-[260px] h-auto bg-white rounded-2xl border border-slate-200"
      role="img"
      aria-label={`Giản đồ bậc thang enthalpy của phản ứng ${reaction.equation}`}
      data-testid="enthalpy-dynamic-svg"
    >
      <defs>
        <marker id="ent-arrow-orange" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
          <polygon points="0,0 8,4 0,8" fill="#E84A27" />
        </marker>
        <marker id="ent-arrow-blue" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
          <polygon points="0,0 8,4 0,8" fill="#2563EB" />
        </marker>
      </defs>

      <rect x="8" y="8" width="704" height="229" rx="14" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1.2" />

      {/* Trục đứng H (kJ) và trục ngang Tiến trình phản ứng */}
      <line x1="60" y1="216" x2="60" y2="26" stroke="#475569" strokeWidth="1.8" />
      <polygon points="60,20 55,29 65,29" fill="#475569" />
      <text x="50" y="34" textAnchor="end" fontSize="11.5" fontWeight="900" fill="#1B263B">
        H
      </text>
      <text x="50" y="47" textAnchor="end" fontSize="9.5" fontWeight="700" fill="#64748B">
        (kJ)
      </text>
      <line x1="60" y1="216" x2="684" y2="216" stroke="#475569" strokeWidth="1.8" />
      <polygon points="690,216 681,211 681,221" fill="#475569" />
      <text x="680" y="231" textAnchor="end" fontSize="10" fontWeight="700" fill="#64748B">
        Tiến trình phản ứng
      </text>

      {/* Đường gióng ngang nét đứt */}
      <line x1="242" y1={yReactant} x2="486" y2={yReactant} stroke="#94A3B8" strokeWidth="1.2" strokeDasharray="4 4" />
      <line x1="242" y1={yProduct} x2="486" y2={yProduct} stroke="#94A3B8" strokeWidth="1.2" strokeDasharray="4 4" />

      {/* Vạch Chất đầu (Trái) */}
      <line x1="82" y1={yReactant} x2="242" y2={yReactant} stroke="#1B263B" strokeWidth="4.5" strokeLinecap="round" />
      <text x="162" y={yReactant - 12} textAnchor="middle" fontSize="12" fontWeight="900" fill="#1B263B">
        {reaction.reactantsFormula}
      </text>
      <text x="162" y={yReactant + 18} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#475569">
        Chất đầu · ΣΔ<tspan dy="2.5" fontSize="8">f</tspan><tspan dy="-2.5">H° = {formatChemNumber(dfhCalc.sumBefore, 1)} kJ</tspan>
      </text>

      {/* Vạch Sản phẩm (Phải) */}
      <line
        x1="486"
        y1={yProduct}
        x2="664"
        y2={yProduct}
        stroke={isExo ? '#059669' : '#2563EB'}
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <text
        x="575"
        y={yProduct - 12}
        textAnchor="middle"
        fontSize="12"
        fontWeight="900"
        fill={isExo ? '#065F46' : '#1D4ED8'}
      >
        {reaction.productsFormula}
      </text>
      <text x="575" y={yProduct + 18} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#475569">
        Sản phẩm · ΣΔ<tspan dy="2.5" fontSize="8">f</tspan><tspan dy="-2.5">H° = {formatChemNumber(dfhCalc.sumAfter, 1)} kJ</tspan>
      </text>

      {/* Mũi tên thẳng đứng 1 nhịp + hộp kết quả đặt gọn bên phải mũi tên (không đè vạch) */}
      <line
        x1="286"
        y1={yReactant + (isExo ? 4 : -4)}
        x2="286"
        y2={yProduct + (isExo ? -7 : 7)}
        stroke={isExo ? '#E84A27' : '#2563EB'}
        strokeWidth="3.4"
        markerEnd={isExo ? 'url(#ent-arrow-orange)' : 'url(#ent-arrow-blue)'}
      />

      <rect
        x="300"
        y={midY - 26}
        width="174"
        height="52"
        rx="11"
        fill={isExo ? '#FFF7ED' : '#EFF6FF'}
        stroke={isExo ? '#FB923C' : '#60A5FA'}
        strokeWidth="1.6"
      />
      <text
        x="387"
        y={midY - 6}
        textAnchor="middle"
        fontSize="12"
        fontWeight="900"
        fill={isExo ? '#C2410C' : '#1D4ED8'}
      >
        Δ<tspan dy="2.5" fontSize="8.5">r</tspan><tspan dy="-2.5">H°</tspan>
        <tspan dy="2.5" fontSize="8">298</tspan>
        <tspan dy="-2.5"> = {deltaDisplay}</tspan>
      </text>
      <text x="387" y={midY + 13} textAnchor="middle" fontSize="10" fontWeight="800" fill="#334155">
        {isExo ? 'Tỏa nhiệt (Sau − Trước)' : 'Thu nhiệt (Sau − Trước)'}
      </text>
    </svg>
  );
}

/**
 * Con đường 2: Sơ đồ khối ngang 3 phần phong cách Khối Lego (chỉ hiển thị số liệu Eb, gọn ~240px).
 */
function BondLegoHorizontalPanel({ reaction, ebCalc }) {
  const isExo = (ebCalc?.deltaH ?? 0) < 0;
  return (
    <div
      data-testid="enthalpy-eb-lego-panel"
      className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 sm:p-4"
    >
      <div className="flex flex-col lg:flex-row items-stretch gap-2.5">
        {/* Khối 1: Cắt liên kết cũ (THU +) */}
        <div
          data-testid="enthalpy-eb-block-break"
          className="flex-1 rounded-xl bg-red-50/90 border border-red-200 p-3 flex flex-col justify-between gap-2 min-w-0"
        >
          <div>
            <div className="text-xs font-black text-red-900 flex items-center justify-between gap-1">
              <span>✂️ B1: Cắt liên kết cũ</span>
              <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-800 text-[11px] font-extrabold">
                THU (+)
              </span>
            </div>
            <div className="mt-2 space-y-1 text-xs font-mono text-red-950">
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
            <span className="font-mono text-sm">+{formatChemNumber(ebCalc.sumBefore, 1)} kJ</span>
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
              <span>🧩 B2: Lắp liên kết mới</span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-extrabold">
                TỎA (−)
              </span>
            </div>
            <div className="mt-2 space-y-1 text-xs font-mono text-emerald-950">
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
            <span className="font-mono text-sm">−{formatChemNumber(ebCalc.sumAfter, 1)} kJ</span>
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
          <div className="space-y-1">
            <div className="text-xs text-slate-200 font-mono">
              <DrH /> = Trước − Sau
            </div>
            <div className="text-xs text-slate-300 font-mono">
              = {formatChemNumber(ebCalc.sumBefore, 1)} − {formatChemNumber(ebCalc.sumAfter, 1)}
            </div>
            <div className="text-xl font-black font-mono text-amber-300">
              = {formatChemNumber(ebCalc.deltaH, 1, true)} kJ
            </div>
          </div>
          <div
            className={`inline-flex items-center self-start px-2.5 py-1 rounded-lg text-xs font-extrabold ${
              isExo ? 'bg-[#E84A27] text-white' : 'bg-blue-600 text-white'
            }`}
          >
            {isExo ? '🔥 Phản ứng Tỏa nhiệt' : '❄️ Phản ứng Thu nhiệt'}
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
            <span>🔧 Modify (GV đổi số)</span>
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
                  <div className={`text-xs font-mono leading-snug ${active ? 'text-slate-100' : 'text-slate-600'}`}>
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
              🔧 Chế độ Modify (GV đổi số liệu / hệ số — Sơ đồ &amp; bộ chấm tự cập nhật)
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
            {isEbLocked ? '🔒 ' : ''}Con đường 2: Bẻ &amp; Lắp liên kết <EbSym /> (Trước − Sau)
          </button>
        </div>

        {/* Banner cảnh báo khóa Eb khi có chất rắn (s) / lỏng (l) */}
        {isEbLocked && (
          <div
            data-testid="enthalpy-eb-locked-pill"
            className="rounded-xl px-3.5 py-2 bg-amber-50 border border-dashed border-amber-500 text-amber-900 text-xs font-extrabold flex items-center gap-2"
          >
            <span>
              🔒 Khóa con đường <EbSym />: Phản ứng có chất rắn (s) / lỏng (l) — chỉ được tính theo <DfH />!
            </span>
          </div>
        )}

        {/* Nội dung chính theo chế độ đã chọn (tách biệt số liệu, không trộn lẫn) */}
        {pathMode === 'dfh' || isEbLocked ? (
          <>
            <StaircaseEnthalpySvg reaction={activeReaction} dfhCalc={dfhCalc} />
            <div className="rounded-xl p-3 bg-orange-50/70 border border-orange-200 text-xs space-y-1">
              <div className="font-bold text-[#1B263B]">
                Con đường 1 — Theo <DfH /> (Sau − Trước)
              </div>
              <div className="font-mono font-bold text-[#E84A27]">
                <DrH /> = Σ<DfH with298={false} />(sp) − Σ<DfH with298={false} />(cđ) ={' '}
                {formatChemNumber(dfhCalc.sumAfter, 1)} − ({formatChemNumber(dfhCalc.sumBefore, 1)}) ={' '}
                {formatChemNumber(dfhCalc.deltaH, 1, true)} kJ
              </div>
              <div className="text-slate-600">{activeReaction.note}</div>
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
                    <div key={x.id} className="font-mono text-slate-700">
                      {x.coeff} × {x.label}: <b>{formatChemNumber(x.val, 1)}</b>
                    </div>
                  ))}
                </div>
                <div>
                  <div className="text-slate-500 font-semibold">Sản phẩm (Sau):</div>
                  {activeReaction.productDfH.map((x) => (
                    <div key={x.id} className="font-mono text-slate-700">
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
                  🔒 Phản ứng có {activeReaction.waterState === 'l' ? 'chất lỏng H₂O(l)' : 'chất rắn (s)'} — khóa công thức <EbSym />.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-0.5">
                  <div className="space-y-0.5 min-w-0">
                    <div className="text-slate-500 font-semibold">Đứt (Trước):</div>
                    {activeReaction.reactantEb.map((x) => (
                      <div key={x.id} className="flex items-center justify-between gap-2 font-mono text-slate-700">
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
                      <div key={x.id} className="flex items-center justify-between gap-2 font-mono text-slate-700">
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
                {isEbLocked ? '🔒 ' : ''}Theo <EbSym /> (Trước − Sau)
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
              🔥 Tỏa nhiệt (<DrH with298={false} /> &lt; 0)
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
