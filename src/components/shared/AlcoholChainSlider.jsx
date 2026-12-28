import React, { useState } from 'react';
import { Sliders, ChevronDown } from '../Icons';
import { ALCOHOL_CHAIN_DATA } from '../../data/interactiveSlidersData';
import { playSound } from '../../utils/helpers';
import { useIsNarrowViewport } from '../../utils/useIsNarrowViewport';
import { CHEM_INK, LUC } from '../../config/chemVisualPalette';
import { HinhMachAlcoholSvg } from './Grade10TheoryDiagrams';

function formatNum(val) {
  return String(val).replace('.', ',');
}

/**
 * Thanh trượt tương tác Mục 6 (IntermolecularGame — Mở rộng Hóa 10 → 11):
 * Dãy đồng đẳng alcohol CₙH₂ₙ₊₁OH (C₁ → C₆):
 * Đối nghịch giữa t°s & tương tác van der Waals (tăng ↑) với độ tan trong nước (giảm ↓).
 */
const AlcoholChainSlider = React.memo(function AlcoholChainSlider({ soundEnabled = false, defaultExpanded = false }) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [carbonN, setCarbonN] = useState(2); // Mặc định C₂H₅OH
  const isNarrow = useIsNarrowViewport();

  if (!expanded) {
    return (
      <div
        data-testid="alcohol-chain-slider-card"
        className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden"
      >
        <button
          type="button"
          data-testid="alcohol-chain-slider-toggle"
          onClick={() => {
            setExpanded(true);
            playSound('click', soundEnabled);
          }}
          className="w-full px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-left cursor-pointer hover:bg-slate-50 transition"
        >
          <span className="flex flex-wrap items-center gap-2 text-xs font-extrabold text-[#1B263B]">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-800 border border-indigo-200 text-[11px] font-extrabold shrink-0">
              Mở rộng (Hóa 10 → 11)
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-orange-50 text-[#E84A27] border border-orange-200 text-[11px] font-extrabold shrink-0">
              <Sliders className="w-3 h-3" /> Thanh trượt C₁ → C₆
            </span>
            <span>Dãy đồng đẳng Alcohol CₙH₂ₙ₊₁OH: Đối nghịch t°s (↑) và Độ tan trong nước (↓)</span>
          </span>
          <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-[#E84A27] shrink-0">
            <span>Mở mô phỏng</span>
            <ChevronDown className="w-3.5 h-3.5 transition-transform" />
          </span>
        </button>
      </div>
    );
  }

  const current = ALCOHOL_CHAIN_DATA.find((item) => item.n === carbonN) || ALCOHOL_CHAIN_DATA[1];
  const bpPct = Math.round(((current.bpC - 40) / (165 - 40)) * 100);

  // Tọa độ zig-zag cho mạch carbon n = 1..6 (phân tử trên y ≈ 68..84, phân tử dưới y ≈ 148..164)
  const startX = 248;
  const stepX = 52;
  const topNodes = Array.from({ length: current.n }, (_, i) => ({
    x: startX + i * stepX,
    y: i % 2 === 0 ? 74 : 58,
    label: i === current.n - 1 ? 'CH₃' : 'CH₂',
  }));
  const botNodes = Array.from({ length: current.n }, (_, i) => ({
    x: startX + i * stepX,
    y: i % 2 === 0 ? 156 : 140,
    label: i === current.n - 1 ? 'CH₃' : 'CH₂',
  }));

  const tailBoxX = startX - 24;
  const tailBoxW = Math.max(66, (current.n - 1) * stepX + 52);

  return (
    <div
      data-testid="alcohol-chain-slider-card"
      className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden"
    >
      <button
        type="button"
        data-testid="alcohol-chain-slider-toggle"
        onClick={() => {
          setExpanded((v) => !v);
          playSound('click', soundEnabled);
        }}
        className="w-full px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-left cursor-pointer hover:bg-slate-50 transition"
      >
        <span className="flex flex-wrap items-center gap-2 text-xs font-extrabold text-[#1B263B]">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-800 border border-indigo-200 text-[11px] font-extrabold shrink-0">
            Mở rộng (Hóa 10 → 11)
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-orange-50 text-[#E84A27] border border-orange-200 text-[11px] font-extrabold shrink-0">
            <Sliders className="w-3 h-3" /> Thanh trượt C₁ → C₆
          </span>
          <span>Dãy đồng đẳng Alcohol CₙH₂ₙ₊₁OH: Đối nghịch t°s (↑) và Độ tan trong nước (↓)</span>
        </span>
        <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-[#E84A27] shrink-0">
          <span>{expanded ? 'Thu gọn' : 'Mở mô phỏng'}</span>
          <ChevronDown className={`w-3.5 h-3.5 transition-transform ${expanded ? 'rotate-180' : ''}`} />
        </span>
      </button>

      {expanded && (
        <div
          data-testid="alcohol-chain-slider-body"
          className="px-4 pb-4 pt-3 border-t border-slate-200 bg-[#F4F6F9] space-y-3"
        >
          {/* Thanh chọn nhanh C₁ → C₆ + Range slider */}
          <div className="bg-white rounded-xl p-3 border border-slate-200 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {ALCOHOL_CHAIN_DATA.map((item) => {
                  const active = item.n === current.n;
                  return (
                    <button
                      key={item.n}
                      type="button"
                      data-testid={`alc-pill-${item.n}`}
                      onClick={() => {
                        setCarbonN(item.n);
                        playSound('click', soundEnabled);
                      }}
                      className={`px-2.5 py-1 rounded-lg text-xs font-extrabold border cursor-pointer transition ${
                        active
                          ? 'bg-[#1B263B] text-white border-[#1B263B]'
                          : 'bg-slate-50 text-[#1B263B] border-slate-200 hover:border-[#E84A27]'
                      }`}
                    >
                      C{item.n === 1 ? '₁' : item.n === 2 ? '₂' : item.n === 3 ? '₃' : item.n === 4 ? '₄' : item.n === 5 ? '₅' : '₆'}{' '}
                      ({item.formula})
                    </button>
                  );
                })}
              </div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 border border-slate-200 text-xs font-extrabold text-[#1B263B]">
                {current.name} · {current.condensedFormula} (M = {current.molarMass})
              </span>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-[11px] font-extrabold text-slate-600 shrink-0">C₁ (CH₃OH)</span>
              <input
                type="range"
                min={1}
                max={6}
                step={1}
                value={current.n}
                aria-label="Thanh trượt số nguyên tử carbon trong dãy alcohol từ C1 đến C6"
                data-testid="alc-range-input"
                onChange={(e) => setCarbonN(Number(e.target.value))}
                className="flex-1 accent-[#E84A27] cursor-pointer"
              />
              <span className="text-[11px] font-extrabold text-slate-600 shrink-0">C₆ (C₆H₁₃OH)</span>
            </div>
          </div>

          {/* Mô phỏng SVG động: Trái = H₂O ··· OH (LK Hydrogen xanh dương #1D4ED8), Phải = Đuôi kị nước + vdW xanh lá #047857 */}
          <div className="bg-white rounded-2xl p-3 border border-slate-200 space-y-2">
            <div className="flex flex-wrap items-center justify-center gap-2 text-[13px] font-bold">
              <span className="px-2.5 py-0.5 rounded-full bg-red-50 text-[#D61F1F] border border-red-200">
                --- Liên kết Hydrogen (đỏ, đầu –OH ưa nước)
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-[#1D4ED8] border border-blue-200">
                --- Tương tác van der Waals ({current.vdwCount} vùng dọc đuôi kị nước)
              </span>
            </div>

            <div className="flex justify-center">
              <HinhMachAlcoholSvg
                n={current.n}
                testId="alc-chain-svg"
                className="w-full max-w-[480px] h-auto block select-none"
              />
            </div>
          </div>

          {/* 2 thanh chỉ số HTML chạy ngược chiều */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="bg-white rounded-xl p-3 border border-slate-200 space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-extrabold text-[#1B263B]">Nhiệt độ sôi t°s &amp; lực vdW (↑)</span>
                <span className="font-mono font-black text-[#E84A27]" data-testid="alc-bp-value">
                  {formatNum(current.bpC)} °C
                </span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#E84A27] transition-all duration-200"
                  style={{ width: `${bpPct}%` }}
                />
              </div>
              <div className="text-[11px] text-slate-600 font-medium">
                M = {current.molarMass} g/mol · {current.vdwCount} vùng hút van der Waals giữa các mạch
              </div>
            </div>

            <div className="bg-white rounded-xl p-3 border border-slate-200 space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-extrabold text-[#1B263B]">Độ tan trong nước (~20–25 °C) (↓)</span>
                <span className="font-mono font-black text-[#2563EB]" data-testid="alc-sol-value">
                  {current.solubilityLabel}
                </span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#2563EB] transition-all duration-200"
                  style={{ width: `${current.solubilityScore}%` }}
                />
              </div>
              <div className="text-[11px] text-slate-600 font-medium">
                {current.n <= 3
                  ? 'Đầu –OH ưa nước thắng thế → hòa tan vô hạn với H₂O'
                  : 'Đuôi hydrocarbon kị nước dài lấn át → độ tan giảm mạnh'}
              </div>
            </div>
          </div>

          {/* Thẻ kết luận HTML ngoài SVG */}
          <div
            data-testid="alc-note-box"
            className="rounded-xl bg-white border border-slate-200 px-3.5 py-2.5 text-xs text-slate-700 leading-relaxed"
          >
            <b className="text-[#1B263B]">{current.formula} ({current.name}):</b> {current.note}
          </div>
        </div>
      )}
    </div>
  );
});

export default AlcoholChainSlider;
