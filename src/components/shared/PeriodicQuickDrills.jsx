import React, { useMemo, useState } from 'react';
import { CheckCircle2, XCircle, RotateCcw, ArrowRight } from '../Icons';
import {
  PERIODIC_DRILL_BANK,
  PERIODIC_DRILL_CATEGORIES,
} from '../../data/interactiveSlidersData';
import { playSound } from '../../utils/helpers';

/**
 * Tab 6 — Luyện bẫy nhanh Chương 2 (16 câu chia 4 dạng, không trùng 28 bài kéo thả cũ).
 * Riêng Dạng A hiển thị sơ đồ E — O — H kèm 3 nút bấm trực tiếp chọn vị trí đứt.
 */
const PeriodicQuickDrills = React.memo(function PeriodicQuickDrills({ soundEnabled = false }) {
  const [category, setCategory] = useState('all');
  const [idx, setIdx] = useState(0);
  const [answersById, setAnswersById] = useState({});

  const filtered = useMemo(() => {
    if (category === 'all') return PERIODIC_DRILL_BANK;
    return PERIODIC_DRILL_BANK.filter((q) => q.category === category);
  }, [category]);

  const safeIdx = Math.min(idx, Math.max(0, filtered.length - 1));
  const item = filtered[safeIdx];

  const correctCount = useMemo(
    () =>
      PERIODIC_DRILL_BANK.filter((q) => answersById[q.id] && answersById[q.id] === q.answerId).length,
    [answersById],
  );

  const pickedId = item ? answersById[item.id] : null;
  const isAnswered = Boolean(pickedId);
  const isCorrect = isAnswered && pickedId === item.answerId;

  const handlePickOption = (optId) => {
    if (!item) return;
    setAnswersById((prev) => ({ ...prev, [item.id]: optId }));
    playSound(optId === item.answerId ? 'correct' : 'wrong', soundEnabled);
  };

  return (
    <div className="space-y-3" data-testid="p3-tab-drills-panel">
      {/* Thanh lọc 4 dạng + điểm tiến độ */}
      <div className="bg-white rounded-xl p-3 border border-slate-200 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {PERIODIC_DRILL_CATEGORIES.map((cat) => {
            const active = cat.id === category;
            return (
              <button
                key={cat.id}
                type="button"
                data-testid={`pdr-cat-${cat.id}`}
                onClick={() => {
                  setCategory(cat.id);
                  setIdx(0);
                  playSound('click', soundEnabled);
                }}
                className={`px-2.5 py-1 rounded-lg text-xs font-extrabold border cursor-pointer transition ${
                  active
                    ? 'bg-[#1B263B] text-white border-[#1B263B]'
                    : 'bg-slate-50 text-[#1B263B] border-slate-200 hover:border-[#E84A27]'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <span
            data-testid="pdr-score-badge"
            className="px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-extrabold"
          >
            Đúng {correctCount} / {PERIODIC_DRILL_BANK.length} câu
          </span>
          {Object.keys(answersById).length > 0 && (
            <button
              type="button"
              onClick={() => {
                setAnswersById({});
                playSound('click', soundEnabled);
              }}
              className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer inline-flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" /> Làm lại
            </button>
          )}
        </div>
      </div>

      {/* Thẻ câu hỏi hiện tại */}
      {item && (
        <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-3" data-testid={`pdr-card-${item.id}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-orange-50 text-[#E84A27] border border-orange-200 text-[11px] font-extrabold">
              Câu {safeIdx + 1} / {filtered.length} · {item.title}
            </span>
            <div className="flex items-center gap-1 flex-wrap">
              {filtered.map((q, qIdx) => {
                const ans = answersById[q.id];
                const ok = ans && ans === q.answerId;
                const wrong = ans && ans !== q.answerId;
                return (
                  <button
                    key={q.id}
                    type="button"
                    data-testid={`pdr-jump-${q.id}`}
                    onClick={() => {
                      setIdx(qIdx);
                      playSound('click', soundEnabled);
                    }}
                    className={`w-6 h-6 rounded-md text-[11px] font-extrabold border cursor-pointer transition ${
                      qIdx === safeIdx
                        ? 'bg-[#1B263B] text-white border-[#1B263B]'
                        : ok
                          ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                          : wrong
                            ? 'bg-red-100 text-red-800 border-red-300'
                            : 'bg-slate-50 text-slate-600 border-slate-200'
                    }`}
                  >
                    {qIdx + 1}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="text-sm font-bold text-[#1B263B] leading-relaxed">{item.question}</div>

          {/* Sơ đồ trực quan (cụm tâm — O — H) cho Dạng A */}
          {item.category === 'cleavage' && (
            <div className="rounded-xl bg-[#F4F6F9] border border-slate-200 p-3 space-y-1.5">
              <div className="text-center text-xs font-extrabold text-[#1B263B] font-mono">
                {item.hydroxideFormula}
              </div>
              <svg viewBox="0 0 420 92" className="w-full max-w-md mx-auto h-auto" role="img" aria-label={`Sơ đồ nhóm liên kết của ${item.hydroxideFormula}`}>
                <line x1="132" y1="46" x2="196" y2="46" stroke="#1B263B" strokeWidth="3" />
                <line x1="240" y1="46" x2="310" y2="46" stroke="#1B263B" strokeWidth="3" />

                {isAnswered && (item.answerId === 'E-O' || item.answerId === 'both') && (
                  <line x1="164" y1="14" x2="164" y2="78" stroke="#E84A27" strokeWidth="3" strokeDasharray="5 3" />
                )}
                {isAnswered && (item.answerId === 'O-H' || item.answerId === 'both') && (
                  <line x1="275" y1="14" x2="275" y2="78" stroke="#E84A27" strokeWidth="3" strokeDasharray="5 3" />
                )}

                <rect x="48" y="24" width="84" height="44" rx="14" fill="#EFF6FF" stroke="#1B263B" strokeWidth="2.2" />
                <text x="90" y="51" textAnchor="middle" fontSize="13" fontWeight="900" fill="#1B263B">
                  {item.coreGroupLabel || item.elementSymbol}
                </text>

                <circle cx="218" cy="46" r="22" fill="#FEF2F2" stroke="#DC2626" strokeWidth="2.2" />
                <text x="218" y="51" textAnchor="middle" fontSize="14" fontWeight="900" fill="#B91C1C">
                  O
                </text>

                <circle cx="328" cy="46" r="18" fill="#FFFFFF" stroke="#1B263B" strokeWidth="2.2" />
                <text x="328" y="51" textAnchor="middle" fontSize="14" fontWeight="900" fill="#1B263B">
                  H
                </text>
              </svg>
            </div>
          )}

          {/* Các nút đáp án */}
          <div className={`grid grid-cols-1 ${item.category === 'cleavage' ? 'sm:grid-cols-3' : 'sm:grid-cols-2'} gap-2`}>
            {item.options.map((opt) => {
              const selected = pickedId === opt.id;
              const isRightOpt = opt.id === item.answerId;
              let btnCls = 'bg-slate-50 text-[#1B263B] border-slate-200 hover:border-[#E84A27] hover:bg-orange-50/40';
              if (isAnswered) {
                if (isRightOpt) {
                  btnCls = 'bg-emerald-50 text-emerald-900 border-emerald-400 ring-1 ring-emerald-400';
                } else if (selected && !isRightOpt) {
                  btnCls = 'bg-red-50 text-red-900 border-red-400';
                } else {
                  btnCls = 'bg-slate-50 text-slate-500 border-slate-200 opacity-75';
                }
              }
              return (
                <button
                  key={opt.id}
                  type="button"
                  data-testid={`pdr-opt-${opt.id}`}
                  onClick={() => handlePickOption(opt.id)}
                  className={`p-3 rounded-xl border text-left text-xs font-bold cursor-pointer transition ${btnCls}`}
                >
                  <div>{opt.label}</div>
                  {opt.subLabel && (
                    <div className="text-[10.5px] font-medium opacity-75 mt-0.5">{opt.subLabel}</div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Phản hồi & giải thích bản chất */}
          {isAnswered && (
            <div
              data-testid="pdr-feedback"
              className={`rounded-xl p-3 border text-xs leading-relaxed flex items-start gap-2 ${
                isCorrect
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                  : 'bg-red-50 border-red-200 text-red-950'
              }`}
            >
              {isCorrect ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              )}
              <div>
                <div className="font-extrabold mb-0.5">
                  {isCorrect ? '✓ Chính xác!' : '✗ Chưa chính xác — xem bản chất hóa học:'}
                </div>
                <div>{item.explanation}</div>
              </div>
            </div>
          )}

          {/* Điều hướng câu trước / câu tiếp */}
          <div className="flex items-center justify-between pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => {
                setIdx((i) => (i - 1 + filtered.length) % filtered.length);
                playSound('click', soundEnabled);
              }}
              className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#1B263B] text-xs font-bold cursor-pointer"
            >
              Câu trước
            </button>
            <button
              type="button"
              onClick={() => {
                setIdx((i) => (i + 1) % filtered.length);
                playSound('click', soundEnabled);
              }}
              className="px-4 py-1.5 rounded-xl bg-[#1B263B] hover:bg-[#E84A27] text-white text-xs font-extrabold cursor-pointer inline-flex items-center gap-1 transition"
            >
              Câu tiếp <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
});

export default PeriodicQuickDrills;
