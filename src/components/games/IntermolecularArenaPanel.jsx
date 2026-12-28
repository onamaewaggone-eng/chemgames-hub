import React, { useState } from 'react';
import {
  Check,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Eye,
  Flame,
  Zap,
  Sparkles,
} from '../Icons';
import {
  ARENA_BP_SERIES_GROUPS,
  ARENA_THREE_TIER_FUNNEL,
  ARENA_ALKANE_SLOTS,
  ARENA_ALKANE_CHIPS,
  ARENA_QUICK_DUELS,
} from '../../data/intermolecularArenaData';
import { playSound } from '../../utils/helpers';
import { useIsNarrowViewport } from '../../utils/useIsNarrowViewport';
import { CHEM_INK } from '../../config/chemVisualPalette';

/**
 * Component con: Đấu trường So sánh t°s / t°nc (Mục 6)
 * Gồm: Biểu đồ cột HF nhảy vọt > 0 °C, Phễu 3 tầng, Ghép mốc Alkane (Kéo–Thả & Tap-to-Place) và 4 thẻ đối đầu 1 chạm.
 */
export default function IntermolecularArenaPanel({
  soundEnabled = true,
  teacherMode = false,
  onAwardPoints,
}) {
  const [seriesId, setSeriesId] = useState('viia');
  const [selectedHx, setSelectedHx] = useState('HF');
  // Ghép 4 mốc alkane: { ch4: '−164 °C' | null, ... }
  const [alkanePlaced, setAlkanePlaced] = useState({});
  const [pickedChip, setPickedChip] = useState(null);
  const [dragChip, setDragChip] = useState(null);
  const [alkaneCheck, setAlkaneCheck] = useState(null); // { ok, msg }

  // 4 thẻ đối đầu 1 chạm: { [duelId]: optionId }
  const [duelPicks, setDuelPicks] = useState({});
  const isNarrow = useIsNarrowViewport();

  const activeSeries =
    ARENA_BP_SERIES_GROUPS.find((g) => g.id === seriesId) || ARENA_BP_SERIES_GROUPS[0];
  const activeItems = activeSeries.items;
  const activeHxObj = activeItems.find((x) => x.formula === selectedHx) || activeItems[0];

  const usedChips = new Set(Object.values(alkanePlaced).filter(Boolean));
  const allAlkaneFilled = ARENA_ALKANE_SLOTS.every((s) => Boolean(alkanePlaced[s.id]));

  const assignChipToSlot = (slotId, bpLabel) => {
    if (!bpLabel) return;
    setAlkanePlaced((prev) => {
      const next = { ...prev };
      for (const k of Object.keys(next)) {
        if (next[k] === bpLabel) delete next[k];
      }
      next[slotId] = bpLabel;
      return next;
    });
    setPickedChip(null);
    setDragChip(null);
    setAlkaneCheck(null);
    playSound('click', soundEnabled);
  };

  const handleSlotTap = (slotId) => {
    if (pickedChip) {
      assignChipToSlot(slotId, pickedChip);
      return;
    }
    if (alkanePlaced[slotId]) {
      setAlkanePlaced((prev) => {
        const next = { ...prev };
        delete next[slotId];
        return next;
      });
      setAlkaneCheck(null);
      playSound('click', soundEnabled);
    }
  };

  const handleCheckAlkane = () => {
    if (!allAlkaneFilled) {
      playSound('wrong', soundEnabled);
      setAlkaneCheck({
        ok: false,
        msg: 'Hãy ghép đủ 4 mốc nhiệt độ sôi vào cả 4 alkane trước khi kiểm tra!',
      });
      return;
    }
    const rightCount = ARENA_ALKANE_SLOTS.filter((s) => alkanePlaced[s.id] === s.answerBp).length;
    if (rightCount === ARENA_ALKANE_SLOTS.length) {
      playSound('correct', soundEnabled);
      setAlkaneCheck({
        ok: true,
        msg: 'Chuẩn xác 4/4! M tăng (CH₄ 16 → C₄H₁₀ 58) làm tương tác van der Waals tăng đều nên t°s tăng từ −164 °C → 0 °C.',
      });
      onAwardPoints?.(
        { id: 'arena_alkane_match', title: 'Đấu trường · Ghép 4 mốc t°s Alkane' },
        15,
      );
    } else {
      playSound('wrong', soundEnabled);
      setAlkaneCheck({
        ok: false,
        msg: `Mới khớp ${rightCount}/4 mốc — nhớ mẹo: alkane nhẹ nhất (CH₄, M = 16) sôi thấp nhất (−164 °C), tăng dần tới C₄H₁₀ (0 °C).`,
      });
    }
  };

  const handleTeacherFillAlkane = () => {
    if (!teacherMode) return;
    const filled = {};
    ARENA_ALKANE_SLOTS.forEach((s) => {
      filled[s.id] = s.answerBp;
    });
    setAlkanePlaced(filled);
    setPickedChip(null);
    setAlkaneCheck({
      ok: true,
      msg: 'Đáp án mẫu (GV): CH₄ (−164 °C) < C₂H₆ (−88 °C) < C₃H₈ (−42 °C) < C₄H₁₀ (0 °C).',
    });
    playSound('snap', soundEnabled);
  };

  const handleResetAlkane = () => {
    setAlkanePlaced({});
    setPickedChip(null);
    setDragChip(null);
    setAlkaneCheck(null);
    playSound('click', soundEnabled);
  };

  const handlePickDuel = (duel, optionId) => {
    setDuelPicks((prev) => ({ ...prev, [duel.id]: optionId }));
    const isOk = optionId === duel.correctId;
    if (isOk) {
      playSound('correct', soundEnabled);
      onAwardPoints?.(
        { id: `arena_${duel.id}`, title: `Đấu trường · ${duel.badge}` },
        10,
      );
    } else {
      playSound('wrong', soundEnabled);
    }
  };

  // Tọa độ biểu đồ cột quanh trục 0 °C (tự scale mượt theo từng dãy trong 4 dãy)
  const maxPos = Math.max(20, ...activeItems.map((x) => (x.bp > 0 ? x.bp : 0)));
  const maxNeg = Math.max(20, ...activeItems.map((x) => (x.bp < 0 ? Math.abs(x.bp) : 0)));
  const topMargin = 38;
  const availH = 212;
  const posRatio = Math.max(0.28, Math.min(0.68, maxPos / (maxPos + maxNeg)));
  const posZoneH = Math.round(availH * posRatio);
  const negZoneH = availH - posZoneH;
  const yZero = topMargin + posZoneH;
  const posScale = (posZoneH - 8) / maxPos;
  const negScale = (negZoneH - 8) / maxNeg;

  const colCount = activeItems.length;
  const svgW = isNarrow ? 340 : 600;
  const svgH = isNarrow ? 276 : 284;
  const plotLeft = isNarrow ? 54 : 74;
  const plotW = isNarrow ? 276 : 500;
  const stepX = plotW / Math.max(1, colCount);
  const colW = Math.min(isNarrow ? 42 : 68, Math.floor(stepX * 0.56));
  const pillW = Math.min(isNarrow ? 64 : 78, Math.floor(stepX - 4));

  return (
    <div className="space-y-4" data-testid="inter-arena-panel">
      {/* 1. BIỂU ĐỒ CỘT QUANH TRỤC 0 °C (4 DÃY KINH ĐIỂN HK1) */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
          <div className="flex items-center gap-2 text-[#1B263B] font-black text-base min-w-0">
            <span className="w-7 h-7 shrink-0 rounded-xl bg-[#E84A27] text-white flex items-center justify-center text-xs font-black">
              1
            </span>
            <span>Biểu đồ cột quanh trục 0 °C — So sánh nhiều dãy chất</span>
          </div>
          <span className="max-w-full whitespace-normal break-words px-2.5 py-1 rounded-2xl bg-orange-50 border border-orange-200 text-[#E84A27] text-xs font-extrabold">
            {activeSeries.badge}
          </span>
        </div>

        {/* 4 nút chọn nhanh dãy so sánh */}
        <div className="flex flex-wrap gap-1.5" data-testid="arena-series-selector">
          {ARENA_BP_SERIES_GROUPS.map((grp) => (
            <button
              key={grp.id}
              type="button"
              data-testid={`arena-series-${grp.id}`}
              onClick={() => {
                setSeriesId(grp.id);
                setSelectedHx(grp.items[0]?.formula || 'HF');
                playSound('click', soundEnabled);
              }}
              className={`px-3 py-1.5 rounded-xl border text-xs font-extrabold cursor-pointer transition ${
                seriesId === grp.id
                  ? 'bg-[#1B263B] text-white border-[#1B263B]'
                  : 'bg-[#F4F6F9] text-[#1B263B] border-slate-200 hover:border-[#E84A27]'
              }`}
            >
              {grp.label}
            </button>
          ))}
        </div>

        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3">
          <svg
            viewBox={`0 0 ${svgW} ${svgH}`}
            className="w-full max-h-[285px] h-auto"
            data-testid="arena-hx-barchart"
            fontFamily="Inter, system-ui, sans-serif"
          >
            {/* Lưới ngang tham chiếu */}
            <line x1={plotLeft - 8} y1={topMargin} x2={svgW - 14} y2={topMargin} stroke="#E2E8F0" strokeWidth="1" strokeDasharray="3 3" />
            <text x={plotLeft - 12} y={topMargin + 4} textAnchor="end" fontSize={isNarrow ? '14' : '12'} fontWeight="600" fill={CHEM_INK.phu}>
              +{Math.round(maxPos)}°
            </text>

            <line x1={plotLeft - 8} y1={yZero + negZoneH * 0.5} x2={svgW - 14} y2={yZero + negZoneH * 0.5} stroke="#E2E8F0" strokeWidth="1" strokeDasharray="3 3" />
            <text x={plotLeft - 12} y={yZero + negZoneH * 0.5 + 4} textAnchor="end" fontSize={isNarrow ? '14' : '12'} fontWeight="600" fill={CHEM_INK.phu}>
              −{Math.round(maxNeg * 0.5)}°
            </text>

            <line x1={plotLeft - 8} y1={yZero + negZoneH} x2={svgW - 14} y2={yZero + negZoneH} stroke="#E2E8F0" strokeWidth="1" strokeDasharray="3 3" />
            <text x={plotLeft - 12} y={yZero + negZoneH + 4} textAnchor="end" fontSize={isNarrow ? '14' : '12'} fontWeight="600" fill={CHEM_INK.phu}>
              −{Math.round(maxNeg)}°
            </text>

            {/* Trục đứng */}
            <line x1={plotLeft - 8} y1="20" x2={plotLeft - 8} y2="262" stroke="#94A3B8" strokeWidth="1.6" />

            {/* Đường trục mốc 0 °C đậm rõ */}
            <line x1={plotLeft - 10} y1={yZero} x2={svgW - 12} y2={yZero} stroke={CHEM_INK.navy} strokeWidth="1.8" />
            <rect x="4" y={yZero - 11} width={plotLeft - 16} height="22" rx="6" fill={CHEM_INK.navy} />
            <text x={(plotLeft - 16) / 2 + 4} y={yZero + 4} textAnchor="middle" fontSize={isNarrow ? '13' : '11.5'} fontWeight="800" fill="#FFFFFF">
              0 °C
            </text>

            {activeItems.map((item, idx) => {
              const cx = Math.round(plotLeft + stepX * (idx + 0.5));
              const isPos = item.bp >= 0;
              const barH = Math.max(8, isPos ? item.bp * posScale : Math.abs(item.bp) * negScale);
              const barY = isPos ? yZero - barH : yZero;
              const isSel = selectedHx === item.formula;
              // Một màu xanh xám thống nhất (#8FA3BD) cho các cột thường (HCl, HBr, HI...) và tô nổi cam (#C93C1B) cho chất có LK Hydrogen vượt trội (HF, H₂O...)
              const isHighlightBar = seriesId === 'viia' ? idx === 0 : isPos;
              const barFill = isHighlightBar ? CHEM_INK.cam : '#8FA3BD';

              return (
                <g
                  key={item.formula}
                  data-testid={`arena-hx-bar-${item.formula}`}
                  data-bar-fill={barFill}
                  onClick={() => {
                    setSelectedHx(item.formula);
                    playSound('click', soundEnabled);
                  }}
                  className="cursor-pointer"
                >
                  <rect
                    x={cx - colW / 2}
                    y={barY}
                    width={colW}
                    height={barH}
                    rx={5}
                    fill={barFill}
                    stroke={isSel ? CHEM_INK.navy : 'none'}
                    strokeWidth={isSel ? 2.5 : 0}
                  />
                  {/* Nhãn giá trị nhiệt độ có nền nhẹ tránh lưới ngang cắt chữ */}
                  <rect
                    x={cx - pillW / 2}
                    y={(isPos ? barY - 10 : barY + barH + 18) - 13}
                    width={pillW}
                    height={17}
                    rx={4}
                    fill="#F8FAFC"
                  />
                  <text
                    x={cx}
                    y={isPos ? barY - 10 : barY + barH + 18}
                    textAnchor="middle"
                    fontSize={isNarrow ? (colCount >= 6 ? '13.5' : '14') : (colCount >= 6 ? '12' : '13')}
                    fontWeight="700"
                    fill={isHighlightBar ? CHEM_INK.cam : CHEM_INK.navy}
                  >
                    {item.bpLabel}
                  </text>

                  {/* Nhãn công thức đặt ở phía đối diện trục 0 °C */}
                  <text
                    x={cx}
                    y={isPos ? yZero + 20 : yZero - 10}
                    textAnchor="middle"
                    fontSize={isNarrow ? (colCount >= 6 ? '13' : '14') : (colCount >= 6 ? '12.5' : '14')}
                    fontWeight="800"
                    fill={isHighlightBar ? CHEM_INK.cam : CHEM_INK.navy}
                  >
                    {item.formula}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2 text-xs text-amber-950 font-semibold">
          🎯 <b>{activeHxObj.formula} ({activeHxObj.bpLabel}):</b> {activeHxObj.note}
        </div>
      </div>

      {/* 2. PHỄU GIẢI THÍCH 3 TẦNG TRỰC QUAN */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-xs space-y-3" data-testid="arena-funnel-card">
        <div className="flex items-center gap-2 text-[#1B263B] font-black text-base">
          <span className="w-7 h-7 rounded-xl bg-[#1B263B] text-amber-300 flex items-center justify-center text-xs font-black">
            2
          </span>
          <span>Phễu giải thích 3 tầng t°s &amp; Nhánh Tinh thể Ion</span>
        </div>

        <div className="flex flex-col items-center gap-2">
          {ARENA_THREE_TIER_FUNNEL.map((t, idx) => {
            const widthCls = idx === 0 ? 'w-full' : idx === 1 ? 'w-full lg:w-[88%]' : 'w-full lg:w-[76%]';
            const cardCls =
              idx === 0
                ? 'bg-orange-50/85 border-orange-300 text-[#1B263B]'
                : idx === 1
                ? 'bg-sky-50/85 border-sky-300 text-[#1B263B]'
                : 'bg-emerald-50/85 border-emerald-300 text-[#1B263B]';
            const badgeCls =
              idx === 0
                ? 'bg-[#E84A27] text-white'
                : idx === 1
                ? 'bg-[#1B263B] text-white'
                : 'bg-emerald-700 text-white';
            return (
              <div key={t.tier} className={`${widthCls} rounded-2xl border-2 px-4 py-2.5 text-xs ${cardCls}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className={`px-2.5 py-0.5 rounded-lg font-black text-[11px] ${badgeCls}`}>{t.title}</span>
                  <span className="font-bold text-slate-700">{t.examples}</span>
                </div>
                <p className="mt-1 font-semibold text-slate-700">{t.rule}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. GHÉP 4 MỐC t°s ALKANE (HỖ TRỢ KÉO–THẢ + TAP-TO-PLACE TRÊN ĐIỆN THOẠI) */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-xs space-y-3.5" data-testid="arena-alkane-match">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[#1B263B] font-black text-base">
            <span className="w-7 h-7 rounded-xl bg-indigo-600 text-white flex items-center justify-center text-xs font-black">
              3
            </span>
            <span>Ghép 4 mốc t°s vào dãy Alkane (Kéo–Thả hoặc Chạm để thả)</span>
          </div>
          <span className="text-xs font-bold text-slate-500">Chạm mốc bên dưới rồi chạm vào ô alkane</span>
        </div>

        {/* Kho 4 mốc nhiệt độ */}
        <div className="flex flex-wrap items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl p-2.5">
          <span className="text-[11px] font-extrabold text-slate-500 mr-1">Mốc t°s:</span>
          {ARENA_ALKANE_CHIPS.map((bp) => {
            const isUsed = usedChips.has(bp);
            const isSel = pickedChip === bp;
            return (
              <button
                key={bp}
                type="button"
                draggable={!isUsed}
                data-testid={`alkane-chip-${bp}`}
                onDragStart={() => {
                  setDragChip(bp);
                  setPickedChip(bp);
                }}
                onDragEnd={() => setDragChip(null)}
                onClick={() => {
                  if (isUsed) return;
                  setPickedChip((prev) => (prev === bp ? null : bp));
                  playSound('click', soundEnabled);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border-2 transition ${
                  isUsed
                    ? 'bg-slate-100 text-slate-400 border-slate-200 line-through cursor-default'
                    : isSel
                    ? 'bg-[#E84A27] text-white border-[#E84A27] shadow-xs cursor-pointer'
                    : 'bg-white text-[#1B263B] border-slate-300 hover:border-[#E84A27] cursor-grab active:cursor-grabbing'
                }`}
              >
                {bp}
              </button>
            );
          })}
        </div>

        {/* 4 ô Alkane thả mốc */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          {ARENA_ALKANE_SLOTS.map((slot) => {
            const placed = alkanePlaced[slot.id] || null;
            const isRight = alkaneCheck && placed === slot.answerBp;
            const isWrong = alkaneCheck && placed && placed !== slot.answerBp;
            return (
              <button
                key={slot.id}
                type="button"
                data-testid={`alkane-slot-${slot.id}`}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const incoming = dragChip || pickedChip;
                  if (incoming) assignChipToSlot(slot.id, incoming);
                }}
                onClick={() => handleSlotTap(slot.id)}
                className={`rounded-2xl border-2 p-3 text-left transition cursor-pointer space-y-1.5 ${
                  isRight
                    ? 'bg-emerald-50 border-emerald-400'
                    : isWrong
                    ? 'bg-rose-50 border-rose-400'
                    : pickedChip
                    ? 'bg-orange-50/40 border-dashed border-[#E84A27]'
                    : 'bg-slate-50 border-slate-200 hover:border-[#1B263B]'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-base font-black text-[#1B263B]">{slot.formula}</span>
                  <span className="text-[11px] font-bold text-slate-500">M = {slot.m} · {slot.electrons}e</span>
                </div>
                <div
                  className={`rounded-xl px-2.5 py-2 text-center text-xs font-extrabold border ${
                    placed
                      ? 'bg-[#1B263B] text-white border-[#1B263B]'
                      : 'bg-white text-slate-400 border-dashed border-slate-300'
                  }`}
                >
                  {placed ? `${placed} (bấm gỡ)` : pickedChip ? `Chạm đặt ${pickedChip}` : 'Thả / Chạm đặt mốc'}
                </div>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-testid="alkane-check-btn"
            onClick={handleCheckAlkane}
            className="bg-[#E84A27] hover:bg-[#d13f1e] text-white text-xs sm:text-sm font-extrabold px-4 py-2 rounded-xl cursor-pointer flex items-center gap-1.5"
          >
            <Check className="w-4 h-4" /> Kiểm tra ghép Alkane
          </button>
          <button
            type="button"
            onClick={handleResetAlkane}
            className="bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-bold px-3.5 py-2 rounded-xl border border-slate-200 cursor-pointer flex items-center gap-1.5"
          >
            <RotateCcw className="w-4 h-4" /> Làm lại
          </button>
          {teacherMode && (
            <button
              type="button"
              data-testid="alkane-teacher-solve-btn"
              onClick={handleTeacherFillAlkane}
              className="bg-indigo-50 hover:bg-indigo-100 text-indigo-800 text-xs font-extrabold px-3.5 py-2 rounded-xl border border-indigo-200 cursor-pointer flex items-center gap-1.5"
            >
              <Eye className="w-4 h-4" /> Đáp án mẫu (GV)
            </button>
          )}
        </div>

        {alkaneCheck && (
          <div
            data-testid="alkane-feedback"
            className={`rounded-xl px-3.5 py-2.5 border text-xs sm:text-sm font-bold flex items-start gap-2 ${
              alkaneCheck.ok
                ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                : 'bg-rose-50 border-rose-300 text-rose-950'
            }`}
          >
            {alkaneCheck.ok ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            ) : (
              <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            )}
            <span>{alkaneCheck.msg}</span>
          </div>
        )}
      </div>

      {/* 4. 4 THẺ ĐỐI ĐẦU NHANH 1 CHẠM */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-xs space-y-3" data-testid="arena-duels-grid">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[#1B263B] font-black text-base">
            <span className="w-7 h-7 rounded-xl bg-amber-500 text-white flex items-center justify-center text-xs font-black">
              4
            </span>
            <span>4 Thẻ đối đầu nhanh 1 chạm (So kèo thực nghiệm)</span>
          </div>
          <span className="text-xs font-bold text-slate-500">Chạm trực tiếp vào chất thắng cuộc</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {ARENA_QUICK_DUELS.map((duel) => {
            const chosenId = duelPicks[duel.id];
            const isCorrectPick = chosenId === duel.correctId;
            return (
              <div
                key={duel.id}
                data-testid={`arena-duel-${duel.id}`}
                className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2 py-0.5 rounded-lg bg-[#1B263B] text-amber-300 text-[10.5px] font-black">
                    {duel.badge}
                  </span>
                  {chosenId && (
                    <span
                      className={`text-[11px] font-extrabold ${
                        isCorrectPick ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {isCorrectPick ? '✓ Chính xác' : '✕ Chưa đúng'}
                    </span>
                  )}
                </div>

                <div className="text-xs font-extrabold text-[#1B263B]">{duel.prompt}</div>

                <div className="grid grid-cols-2 gap-2">
                  {duel.options.map((opt) => {
                    const isThisChosen = chosenId === opt.id;
                    const isTrueWinner = opt.id === duel.correctId;
                    let cls = 'bg-white border-slate-200 hover:border-[#E84A27] text-[#1B263B]';
                    if (chosenId) {
                      if (isTrueWinner) {
                        cls = 'bg-emerald-50 border-emerald-400 text-emerald-950';
                      } else if (isThisChosen) {
                        cls = 'bg-rose-50 border-rose-400 text-rose-950';
                      } else {
                        cls = 'bg-white/70 border-slate-200 text-slate-500';
                      }
                    }
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        data-testid={`duel-opt-${duel.id}-${opt.id}`}
                        onClick={() => handlePickDuel(duel, opt.id)}
                        className={`rounded-xl border-2 p-2.5 text-left cursor-pointer transition space-y-0.5 ${cls}`}
                      >
                        <div className="text-xs sm:text-sm font-black">{opt.title}</div>
                        {chosenId ? (
                          <>
                            <div className="text-[11px] font-extrabold text-[#E84A27]">{opt.temp}</div>
                            <div className="text-[10.5px] font-semibold opacity-85">{opt.force}</div>
                          </>
                        ) : (
                          <div className="text-[10.5px] font-semibold text-slate-400">Chạm chọn chất thắng</div>
                        )}
                      </button>
                    );
                  })}
                </div>

                {chosenId && (
                  <div className="bg-white rounded-xl border border-slate-200 px-2.5 py-1.5 text-[11px] text-slate-700 font-semibold leading-relaxed">
                    💡 {duel.explain}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
