import React, { useMemo, useState } from 'react';
import {
  Check,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Eye,
  Flame,
  Sliders,
  Play,
  ArrowRight,
} from '../Icons';
import {
  ENTHALPY_REACTIONS,
  computeReactionEnthalpy,
  evaluateEnthalpyAttempt,
  formatChemNumber,
} from '../../data/hk2Ch5Ch6InteractiveData';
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
 * Sơ đồ mức năng lượng động 2 con đường:
 * - Con đường 1 (Δ_fH°₂₉₈): H(cđ) → H(sp) (Sau − Trước)
 * - Con đường 2 (E_b): H(cđ) ↑ Nguyên tử tự do (+ΣE_b cđ) ↓ H(sp) (−ΣE_b sp) (Trước − Sau)
 */
function DynamicEnthalpySvg({ reaction, dfhCalc, ebCalc, pathMode, animStep }) {
  const isExo = (dfhCalc?.deltaH ?? 0) < 0;
  const hasNonGas = Boolean(reaction?.hasNonGas);
  const showPath1 = pathMode === 'dfh' || pathMode === 'both';
  const showPath2 = (pathMode === 'eb' || pathMode === 'both') && !hasNonGas;

  // Tọa độ mức năng lượng tự động theo dấu Δ_rH°₂₉₈
  const yTop = 44; // Đỉnh Nguyên tử tự do
  const yReactant = isExo ? 152 : 232;
  const yProduct = isExo ? 236 : 152;

  const deltaDisplayDfh = dfhCalc ? `${formatChemNumber(dfhCalc.deltaH, 1, true)} kJ` : '—';
  const deltaDisplayEb =
    ebCalc && !ebCalc.blockedByNonGas ? `${formatChemNumber(ebCalc.deltaH, 1, true)} kJ` : 'Khóa (có rắn)';

  const step1Active = animStep >= 1;
  const step2Active = animStep >= 2;
  const showEbLockedPill = (pathMode === 'eb' || pathMode === 'both') && hasNonGas;

  return (
    <div className="space-y-2">
      {/* Pill HTML tự co giãn đặt ngoài SVG (chống tràn/chạm viền <rect> cố định) */}
      {(showEbLockedPill || showPath2) && (
        <div className="flex flex-wrap items-center justify-center gap-2">
          {showEbLockedPill && (
            <span
              data-testid="enthalpy-eb-locked-pill"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-amber-50 border border-dashed border-amber-500 text-amber-800 text-xs font-extrabold text-center"
            >
              🔒 Khóa con đường E_b: Có chất rắn (s) — chỉ dùng Δ_fH°₂₉₈
            </span>
          )}
          {showPath2 && (
            <span
              data-testid="enthalpy-free-atoms-pill"
              className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-violet-50 border border-violet-300 text-violet-900 text-xs font-extrabold text-center"
            >
              ⚛️ Đỉnh Nguyên tử tự do: {reaction.freeAtomsLabel}
            </span>
          )}
        </div>
      )}

      <svg
        viewBox="0 0 720 304"
        className="w-full h-auto bg-white rounded-2xl border border-slate-200"
        role="img"
        aria-label={`Sơ đồ mức năng lượng động của phản ứng ${reaction.equation}`}
        data-testid="enthalpy-dynamic-svg"
      >
      <defs>
        <marker id="ent-arrow-orange" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
          <polygon points="0,0 8,4 0,8" fill="#E84A27" />
        </marker>
        <marker id="ent-arrow-blue" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
          <polygon points="0,0 8,4 0,8" fill="#2563EB" />
        </marker>
        <marker id="ent-arrow-emerald" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
          <polygon points="0,0 8,4 0,8" fill="#059669" />
        </marker>
        <marker id="ent-arrow-red" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
          <polygon points="0,0 8,4 0,8" fill="#DC2626" />
        </marker>
      </defs>

      {/* Nền tổng thể */}
      <rect x="8" y="8" width="704" height="288" rx="14" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1.2" />

      {/* Trục tung H và trục hoành */}
      <line x1="58" y1="274" x2="58" y2="28" stroke="#475569" strokeWidth="1.8" />
      <polygon points="58,22 53,31 63,31" fill="#475569" />
      <text x="48" y="38" textAnchor="end" fontSize="11" fontWeight="800" fill="#1B263B">
        H
      </text>
      <text x="48" y="51" textAnchor="end" fontSize="9" fontWeight="700" fill="#64748B">
        (kJ)
      </text>
      <line x1="58" y1="274" x2="684" y2="274" stroke="#475569" strokeWidth="1.8" />
      <polygon points="690,274 681,269 681,279" fill="#475569" />
      <text x="680" y="289" textAnchor="end" fontSize="10" fontWeight="700" fill="#64748B">
        Tiến trình phản ứng
      </text>

      {/* Đường gióng ngang mờ từ Chất đầu và Sản phẩm */}
      <line
        x1="230"
        y1={yReactant}
        x2="510"
        y2={yReactant}
        stroke="#94A3B8"
        strokeWidth="1.2"
        strokeDasharray="4 4"
      />
      <line
        x1="230"
        y1={yProduct}
        x2="510"
        y2={yProduct}
        stroke="#94A3B8"
        strokeWidth="1.2"
        strokeDasharray="4 4"
      />

      {/* Đỉnh Nguyên tử tự do (khi bật Con đường 2 theo E_b) */}
      {showPath2 && (
        <g>
          <line
            x1="285"
            y1={yTop}
            x2="455"
            y2={yTop}
            stroke="#7C3AED"
            strokeWidth="3.5"
            strokeLinecap="round"
            opacity={step1Active ? 1 : 0.35}
          />
          <text x="370" y={yTop - 10} textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#5B21B6">
            Mức nguyên tử tự do
          </text>

          {/* Mũi tên Bước 1: Bẻ gãy liên kết cũ (+ΣE_b cđ) */}
          <line
            x1="205"
            y1={yReactant - 4}
            x2="318"
            y2={yTop + 6}
            stroke="#DC2626"
            strokeWidth={step1Active ? 3 : 1.8}
            strokeDasharray={step1Active ? 'none' : '5 4'}
            opacity={step1Active ? 1 : 0.35}
            markerEnd="url(#ent-arrow-red)"
          />
          <rect
            x="96"
            y={Math.min(yReactant - 64, 90)}
            width="168"
            height="34"
            rx="8"
            fill="#FEF2F2"
            stroke="#FCA5A5"
            opacity={step1Active ? 1 : 0.4}
          />
          <text
            x="180"
            y={Math.min(yReactant - 49, 105)}
            textAnchor="middle"
            fontSize="10"
            fontWeight="800"
            fill="#991B1B"
          >
            B1: Đứt LK cũ (+ΣE_b cđ)
          </text>
          <text
            x="180"
            y={Math.min(yReactant - 36, 118)}
            textAnchor="middle"
            fontSize="10.5"
            fontWeight="800"
            fill="#DC2626"
          >
            +{formatChemNumber(ebCalc.sumBefore, 1)} kJ (Thu)
          </text>

          {/* Mũi tên Bước 2: Tạo liên kết mới (−ΣE_b sp) */}
          <line
            x1="422"
            y1={yTop + 4}
            x2="528"
            y2={yProduct - 6}
            stroke="#059669"
            strokeWidth={step2Active ? 3 : 1.8}
            strokeDasharray={step2Active ? 'none' : '5 4'}
            opacity={step2Active ? 1 : 0.35}
            markerEnd="url(#ent-arrow-emerald)"
          />
          <rect
            x="472"
            y={Math.min(yProduct - 66, 90)}
            width="174"
            height="34"
            rx="8"
            fill="#ECFDF5"
            stroke="#6EE7B7"
            opacity={step2Active ? 1 : 0.4}
          />
          <text
            x="559"
            y={Math.min(yProduct - 51, 105)}
            textAnchor="middle"
            fontSize="10"
            fontWeight="800"
            fill="#065F46"
          >
            B2: Tạo LK mới (−ΣE_b sp)
          </text>
          <text
            x="559"
            y={Math.min(yProduct - 38, 118)}
            textAnchor="middle"
            fontSize="10.5"
            fontWeight="800"
            fill="#059669"
          >
            −{formatChemNumber(ebCalc.sumAfter, 1)} kJ (Tỏa)
          </text>
        </g>
      )}

      {/* Bậc Chất đầu H(cđ) */}
      <line x1="78" y1={yReactant} x2="232" y2={yReactant} stroke="#1B263B" strokeWidth="4.5" strokeLinecap="round" />
      <text x="155" y={yReactant + 18} textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#1B263B">
        {reaction.reactantsFormula}
      </text>
      <text x="155" y={yReactant + 32} textAnchor="middle" fontSize="10" fontWeight="700" fill="#475569">
        Chất đầu · ΣΔ_fH° = {formatChemNumber(dfhCalc.sumBefore, 1)} kJ
      </text>

      {/* Bậc Sản phẩm H(sp) */}
      <line
        x1="506"
        y1={yProduct}
        x2="668"
        y2={yProduct}
        stroke={isExo ? '#059669' : '#2563EB'}
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <text
        x="587"
        y={yProduct + 18}
        textAnchor="middle"
        fontSize="11.5"
        fontWeight="800"
        fill={isExo ? '#065F46' : '#1D4ED8'}
      >
        {reaction.productsFormula}
      </text>
      <text x="587" y={yProduct + 32} textAnchor="middle" fontSize="10" fontWeight="700" fill="#475569">
        Sản phẩm · ΣΔ_fH° = {formatChemNumber(dfhCalc.sumAfter, 1)} kJ
      </text>

      {/* Con đường 1: Mũi tên thẳng Δ_rH°₂₉₈ từ H(cđ) sang H(sp) */}
      {showPath1 && (
        <g>
          <line
            x1="370"
            y1={yReactant + (isExo ? 4 : -4)}
            x2="370"
            y2={yProduct + (isExo ? -7 : 7)}
            stroke={isExo ? '#E84A27' : '#2563EB'}
            strokeWidth="3.2"
            markerEnd={isExo ? 'url(#ent-arrow-orange)' : 'url(#ent-arrow-blue)'}
          />
          <rect
            x="258"
            y={(yReactant + yProduct) / 2 - 22}
            width="224"
            height="44"
            rx="10"
            fill={isExo ? '#FFF7ED' : '#EFF6FF'}
            stroke={isExo ? '#FB923C' : '#60A5FA'}
            strokeWidth="1.5"
          />
          <text
            x="370"
            y={(yReactant + yProduct) / 2 - 4}
            textAnchor="middle"
            fontSize="11"
            fontWeight="800"
            fill={isExo ? '#C2410C' : '#1D4ED8'}
          >
            Δ_rH°₂₉₈ = {deltaDisplayDfh}
          </text>
          <text
            x="370"
            y={(yReactant + yProduct) / 2 + 12}
            textAnchor="middle"
            fontSize="9.5"
            fontWeight="700"
            fill="#334155"
          >
            {isExo ? 'Đi xuống: Tỏa nhiệt (Sau − Trước)' : 'Đi lên: Thu nhiệt (Sau − Trước)'}
          </text>
        </g>
      )}

      {/* Nếu chỉ xem Con đường 2 (E_b), hiện mũi tên tổng hợp hiệu số ở giữa */}
      {pathMode === 'eb' && !hasNonGas && (
        <g>
          <line
            x1="370"
            y1={yReactant + (isExo ? 4 : -4)}
            x2="370"
            y2={yProduct + (isExo ? -7 : 7)}
            stroke="#7C3AED"
            strokeWidth="2.8"
            strokeDasharray="5 3"
            markerEnd={isExo ? 'url(#ent-arrow-orange)' : 'url(#ent-arrow-blue)'}
          />
          <rect
            x="252"
            y={(yReactant + yProduct) / 2 - 22}
            width="236"
            height="44"
            rx="10"
            fill="#F5F3FF"
            stroke="#A78BFA"
            strokeWidth="1.5"
          />
          <text x="370" y={(yReactant + yProduct) / 2 - 4} textAnchor="middle" fontSize="11" fontWeight="800" fill="#5B21B6">
            Δ_rH°₂₉₈ (theo E_b) = {deltaDisplayEb}
          </text>
          <text x="370" y={(yReactant + yProduct) / 2 + 12} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#4C1D95">
            ΣE_b(Trước) − ΣE_b(Sau)
          </text>
        </g>
      )}
      {/* Nếu chọn tab Con đường 2 (E_b) trên phản ứng có chất rắn (s) → hiển thị ghi chú mờ giữa 2 đường nét đứt */}
      {pathMode === 'eb' && hasNonGas && (
        <text
          x="370"
          y={(yReactant + yProduct) / 2 + 4}
          textAnchor="middle"
          fontSize="11.5"
          fontWeight="700"
          fill="#94A3B8"
          data-testid="enthalpy-eb-locked-svg-note"
        >
          Không áp dụng E_b (có chất rắn s)
        </text>
      )}
      </svg>
    </div>
  );
}

/**
 * Hạng mục 1 — Chương 5: Sơ đồ Enthalpy động 2 con đường & Khung luyện bắt bẫy ngược dấu + Modify GV.
 */
export default function EnthalpyInteractivePanel({
  soundEnabled = true,
  teacherMode = false,
  onAwardPoints,
}) {
  const [selectedId, setSelectedId] = useState(ENTHALPY_REACTIONS[0].id);
  const [customById, setCustomById] = useState({});
  const [pathMode, setPathMode] = useState('both'); // 'dfh' | 'eb' | 'both'
  const [animStep, setAnimStep] = useState(2); // 0 | 1 | 2

  // Khung Modify GV
  const [showModify, setShowModify] = useState(false);

  // Khung Luyện tập bắt bẫy ngược dấu
  const [practiceMethod, setPracticeMethod] = useState('dfh'); // 'dfh' | 'eb'
  const [sumBeforeInput, setSumBeforeInput] = useState('');
  const [sumAfterInput, setSumAfterInput] = useState('');
  const [deltaHInput, setDeltaHInput] = useState('');
  const [thermalType, setThermalType] = useState(''); // '' | 'exo' | 'endo'
  const [feedback, setFeedback] = useState(null);

  const baseReaction = useMemo(
    () => ENTHALPY_REACTIONS.find((r) => r.id === selectedId) || ENTHALPY_REACTIONS[0],
    [selectedId],
  );

  const activeReaction = useMemo(
    () => customById[selectedId] || baseReaction,
    [customById, selectedId, baseReaction],
  );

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
    setAnimStep(2);
    resetPracticeInputs();
    playSound('click', soundEnabled);
  };

  const handleStepPlay = () => {
    setAnimStep((prev) => (prev >= 2 ? 1 : prev + 1));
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
          topicName: 'Ch. 5: Sơ đồ Enthalpy & Bẫy Δ_fH° vs E_b',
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
      msg: `Đáp án mẫu (GV): Δ_rH°₂₉₈ = ${formatChemNumber(calc.deltaH, 1, true)} kJ (${calc.thermalType === 'exo' ? 'Tỏa nhiệt' : 'Thu nhiệt'}).`,
    });
    playSound('snap', soundEnabled);
  };

  const isCustomized = Boolean(customById[selectedId]);

  return (
    <div className="space-y-4" data-testid="enthalpy-interactive-panel">
      {/* Thanh chọn 4 phản ứng kinh điển */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs font-bold uppercase tracking-wide text-[#E84A27]">
              Hóa học 10 KNTT · Chương 5 · Mô phỏng Sơ đồ Năng lượng động
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-[#1B263B]">
              Sơ đồ Mức Năng lượng 2 Con đường &amp; Bẫy Ngược Dấu Δ_fH° vs E_b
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
            return (
              <button
                key={rxn.id}
                type="button"
                data-testid={`enthalpy-rxn-${rxn.id}`}
                onClick={() => handleSelectReaction(rxn.id)}
                className={`text-left p-3 rounded-xl border transition cursor-pointer min-w-0 ${
                  active
                    ? 'bg-[#1B263B] text-white border-[#1B263B] shadow-xs'
                    : 'bg-slate-50 text-[#1B263B] border-slate-200 hover:border-[#E84A27]'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-1.5 mb-1.5">
                  <span className="text-xs font-bold leading-snug">{rxn.shortLabel}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded text-[11px] font-semibold shrink-0 ${
                      active
                        ? 'bg-white/15 text-amber-300'
                        : rxn.hasNonGas
                          ? 'bg-amber-100 text-amber-900'
                          : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {rxn.categoryTag}
                  </span>
                </div>
                <div className={`text-xs font-mono leading-snug ${active ? 'text-slate-100' : 'text-slate-600'}`}>
                  {rxn.equation}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Khung Modify GV (chỉnh trực tiếp số liệu & hệ số) */}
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
                Có chất rắn/lỏng (khóa E_b)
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
            {/* Bảng sửa Δ_fH° */}
            <div className="bg-white rounded-xl p-3 border border-amber-200 space-y-2">
              <div className="text-xs font-bold text-[#1B263B]">1. Số liệu Δ_fH°₂₉₈ (kJ/mol)</div>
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

            {/* Bảng sửa E_b */}
            <div className="bg-white rounded-xl p-3 border border-amber-200 space-y-2">
              <div className="text-xs font-bold text-[#1B263B]">2. Số liệu Năng lượng liên kết E_b (kJ/mol)</div>
              {activeReaction.hasNonGas || activeReaction.reactantEb.length === 0 ? (
                <div className="text-xs text-amber-800 bg-amber-50 rounded-lg p-2.5 border border-amber-200">
                  Phản ứng này có chất rắn (s) nên không dùng bảng E_b.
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

      {/* Khối Sơ đồ mức năng lượng động 2 con đường */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'both', label: 'Đối chiếu 2 con đường' },
              { id: 'dfh', label: 'Con đường 1: Δ_fH°₂₉₈ (Sau − Trước)' },
              { id: 'eb', label: 'Con đường 2: E_b (Trước − Sau)' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                data-testid={`enthalpy-path-${tab.id}`}
                onClick={() => {
                  setPathMode(tab.id);
                  setAnimStep(2);
                  playSound('click', soundEnabled);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition ${
                  pathMode === tab.id
                    ? 'bg-[#1B263B] text-white border-[#1B263B]'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-[#E84A27]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {!activeReaction.hasNonGas && (pathMode === 'eb' || pathMode === 'both') && (
            <button
              type="button"
              data-testid="enthalpy-step-btn"
              onClick={handleStepPlay}
              className="px-3 py-1.5 rounded-xl bg-orange-50 border border-orange-200 text-[#E84A27] text-xs font-bold cursor-pointer flex items-center gap-1.5 hover:bg-orange-100 transition"
            >
              <Play className="w-3.5 h-3.5" />
              <span>{animStep === 1 ? 'Sang Bước 2 (Tạo LK mới)' : 'Diễn hoạt Bước 1 → Bước 2'}</span>
            </button>
          )}
        </div>

        <DynamicEnthalpySvg
          reaction={activeReaction}
          dfhCalc={dfhCalc}
          ebCalc={ebCalc}
          pathMode={pathMode}
          animStep={animStep}
        />

        {/* Thẻ kết luận HTML gọn bên dưới SVG (chống đè chữ) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div className="rounded-xl p-3 bg-orange-50/70 border border-orange-200 space-y-1">
            <div className="font-bold text-[#1B263B]">
              Con đường 1 — Theo Δ_fH°₂₉₈ (Trạng thái: Sau − Trước)
            </div>
            <div className="font-mono font-bold text-[#E84A27]">
              Δ_rH°₂₉₈ = ΣΔ_fH°(sp) − ΣΔ_fH°(cđ) = {formatChemNumber(dfhCalc.sumAfter, 1)} − (
              {formatChemNumber(dfhCalc.sumBefore, 1)}) = {formatChemNumber(dfhCalc.deltaH, 1, true)} kJ
            </div>
            <div className="text-slate-600">{activeReaction.note}</div>
          </div>

          {activeReaction.hasNonGas ? (
            <div
              className="rounded-xl p-3 bg-amber-50 border border-amber-300 space-y-1 text-amber-950"
              data-testid="enthalpy-nongas-banner"
            >
              <div className="font-bold flex items-center gap-1.5 text-amber-900">
                <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600" />
                <span>Cảnh báo điều kiện thể khí (g)</span>
              </div>
              <div className="font-semibold">
                {activeReaction.nonGasWarning ||
                  'Có chất rắn (s) nên chỉ dùng Δ_fH°₂₉₈, KHÔNG dùng E_b!'}
              </div>
            </div>
          ) : (
            <div className="rounded-xl p-3 bg-slate-50 border border-slate-200 space-y-1">
              <div className="font-bold text-[#1B263B]">
                Con đường 2 — Theo E_b (Đỉnh nguyên tử tự do: Trước − Sau)
              </div>
              <div className="font-mono font-bold text-[#1B263B]">
                Δ_rH°₂₉₈ = ΣE_b(cđ) − ΣE_b(sp) = {formatChemNumber(ebCalc.sumBefore, 1)} −{' '}
                {formatChemNumber(ebCalc.sumAfter, 1)} = {formatChemNumber(ebCalc.deltaH, 1, true)} kJ
              </div>
              <div className="text-slate-600">
                Đi lên bẻ gãy liên kết cũ (+ΣE_b cđ: thu nhiệt), rơi xuống tạo liên kết mới (−ΣE_b sp: tỏa nhiệt).
              </div>
            </div>
          )}
        </div>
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
              <div className="font-bold text-[#1B263B]">1. Enthalpy tạo thành chuẩn Δ_fH°₂₉₈ (kJ/mol)</div>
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
              <div className="font-bold text-[#1B263B]">2. Năng lượng liên kết E_b (kJ/mol)</div>
              {activeReaction.hasNonGas ? (
                <div className="text-amber-800 font-semibold">
                  ⚠️ Phản ứng chứa chất rắn (s) — không cung cấp E_b để tính trực tiếp.
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-1.5 pt-0.5">
                  <div>
                    <div className="text-slate-500 font-semibold">Đứt (Trước):</div>
                    {activeReaction.reactantEb.map((x) => (
                      <div key={x.id} className="font-mono text-slate-700">
                        {x.count} × {x.label}: <b>{formatChemNumber(x.val, 1)}</b>
                      </div>
                    ))}
                  </div>
                  <div>
                    <div className="text-slate-500 font-semibold">Tạo (Sau):</div>
                    {activeReaction.productEb.map((x) => (
                      <div key={x.id} className="font-mono text-slate-700">
                        {x.count} × {x.label}: <b>{formatChemNumber(x.val, 1)}</b>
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
              Luyện tập Bắt bẫy Ngược dấu (Δ_fH° vs E_b)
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
            <div className="flex flex-wrap gap-2">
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
                Theo Δ_fH°₂₉₈ (Sau − Trước)
              </button>
              <button
                type="button"
                data-testid="enthalpy-method-eb"
                onClick={() => {
                  setPracticeMethod('eb');
                  setFeedback(null);
                  playSound('click', soundEnabled);
                }}
                className={`px-3 py-2 rounded-xl text-xs font-bold border cursor-pointer transition ${
                  practiceMethod === 'eb'
                    ? 'bg-[#1B263B] text-white border-[#1B263B]'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-[#E84A27]'
                }`}
              >
                Theo E_b (Trước − Sau)
              </button>
            </div>
          </div>

          {/* Bước 2: Điền Σ Trước, Σ Sau và Δ_rH° */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <label className="block space-y-1">
              <span className="text-xs font-bold text-slate-600">
                Σ Trước ({practiceMethod === 'dfh' ? 'ΣΔ_fH° cđ' : 'ΣE_b cđ'})
              </span>
              <input
                type="text"
                data-testid="enthalpy-input-before"
                value={sumBeforeInput}
                onChange={(e) => {
                  setSumBeforeInput(e.target.value);
                  setFeedback(null);
                }}
                placeholder="VD: -74,6"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:border-[#E84A27] outline-none font-mono text-sm font-bold text-[#1B263B]"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-bold text-slate-600">
                Σ Sau ({practiceMethod === 'dfh' ? 'ΣΔ_fH° sp' : 'ΣE_b sp'})
              </span>
              <input
                type="text"
                data-testid="enthalpy-input-after"
                value={sumAfterInput}
                onChange={(e) => {
                  setSumAfterInput(e.target.value);
                  setFeedback(null);
                }}
                placeholder="VD: -877,1"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:border-[#E84A27] outline-none font-mono text-sm font-bold text-[#1B263B]"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-bold text-slate-600">Kết quả Δ_rH°₂₉₈ (kJ)</span>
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
                placeholder="VD: -802,5"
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
              🔥 Tỏa nhiệt (Δ_rH° &lt; 0)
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
              ❄️ Thu nhiệt (Δ_rH° &gt; 0)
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
