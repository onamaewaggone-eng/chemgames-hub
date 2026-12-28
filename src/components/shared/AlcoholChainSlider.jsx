import React, { useState } from 'react';
import { Sliders, ChevronDown } from '../Icons';
import { ALCOHOL_CHAIN_DATA } from '../../data/interactiveSlidersData';
import { playSound } from '../../utils/helpers';
import { useIsNarrowViewport } from '../../utils/useIsNarrowViewport';
import { CHEM_INK } from '../../config/chemVisualPalette';
import { ChemSvgLabel } from './ChemSvgPrimitives';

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
              <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-[#1D4ED8] border border-blue-200">
                ··· Liên kết Hydrogen (đầu –OH ưa nước)
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-[#047857] border border-emerald-200">
                ··· Tương tác van der Waals ({current.vdwCount} vùng dọc đuôi kị nước)
              </span>
            </div>

            {isNarrow ? (
              <svg
                viewBox="0 0 340 246"
                className="w-full h-auto"
                role="img"
                aria-label={`Mô phỏng phân tử ${current.formula} với đầu OH ưa nước tạo liên kết hydrogen và đuôi kị nước ${current.n} carbon tạo tương tác van der Waals`}
                data-testid="alc-chain-svg"
                fontFamily="Inter, system-ui, sans-serif"
              >
                <rect x="8" y="30" width="126" height="162" rx="14" fill="#EFF6FF" fillOpacity="0.65" stroke="#93C5FD" strokeWidth="1.2" />
                <ChemSvgLabel x={71} y={20} size={14} weight={700} fill={CHEM_INK.xanh}>Đầu –OH &amp; H₂O</ChemSvgLabel>

                <rect x="142" y="30" width="190" height="162" rx="14" fill="#ECFDF5" fillOpacity="0.6" stroke="#6EE7B7" strokeWidth="1.4" strokeDasharray="5 4" />
                <ChemSvgLabel x={237} y={20} size={14} weight={700} fill={CHEM_INK.la}>Đuôi {current.tailLabel}</ChemSvgLabel>

                <circle cx="34" cy="76" r="18" fill="#FFFFFF" stroke={CHEM_INK.xanh} strokeWidth="2" />
                <text x="34" y="81" textAnchor="middle" fontSize="13.5" fontWeight="800" fill={CHEM_INK.xanh}>H₂O</text>
                <line x1="54" y1="76" x2="88" y2="76" stroke={CHEM_INK.xanh} strokeWidth="4.5" strokeDasharray="1 8" strokeLinecap="round" />
                <line x1="108" y1="96" x2="108" y2="136" stroke={CHEM_INK.xanh} strokeWidth="4.5" strokeDasharray="1 8" strokeLinecap="round" />

                <circle cx="108" cy="76" r="18" fill="#FFFFFF" stroke={CHEM_INK.xanh} strokeWidth="2.2" />
                <text x="108" y="81" textAnchor="middle" fontSize="13.5" fontWeight="800" fill={CHEM_INK.navy}>HO</text>
                <circle cx="108" cy="156" r="18" fill="#FFFFFF" stroke={CHEM_INK.xanh} strokeWidth="2.2" />
                <text x="108" y="161" textAnchor="middle" fontSize="13.5" fontWeight="800" fill={CHEM_INK.navy}>HO</text>

                {(() => {
                  const nCount = current.n;
                  const step = nCount <= 1 ? 0 : Math.min(34, 146 / (nCount - 1));
                  const startX = nCount <= 2 ? 186 : 162;
                  const ptsTop = Array.from({ length: nCount }, (_, i) => ({
                    x: startX + i * step,
                    y: 76 + (i % 2 === 0 ? -6 : 6),
                  }));
                  const ptsBot = Array.from({ length: nCount }, (_, i) => ({
                    x: startX + i * step,
                    y: 156 + (i % 2 === 0 ? 6 : -6),
                  }));
                  return (
                    <g>
                      <line x1="126" y1="76" x2={ptsTop[0].x} y2={ptsTop[0].y} stroke={CHEM_INK.navy} strokeWidth="2.4" />
                      <line x1="126" y1="156" x2={ptsBot[0].x} y2={ptsBot[0].y} stroke="#475569" strokeWidth="2.2" />
                      {ptsTop.slice(0, -1).map((p, i) => (
                        <line key={`nt-${i}`} x1={p.x} y1={p.y} x2={ptsTop[i + 1].x} y2={ptsTop[i + 1].y} stroke={CHEM_INK.navy} strokeWidth="2.6" />
                      ))}
                      {ptsBot.slice(0, -1).map((p, i) => (
                        <line key={`nb-${i}`} x1={p.x} y1={p.y} x2={ptsBot[i + 1].x} y2={ptsBot[i + 1].y} stroke="#475569" strokeWidth="2.4" />
                      ))}
                      {ptsTop.map((p, i) => (
                        <line
                          key={`nv-${i}`}
                          x1={p.x}
                          y1={p.y + 12}
                          x2={ptsBot[i].x}
                          y2={ptsBot[i].y - 12}
                          stroke={CHEM_INK.la}
                          strokeWidth="2"
                          strokeDasharray="1 6"
                          strokeLinecap="round"
                        />
                      ))}
                      {ptsTop.map((p, i) => (
                        <circle key={`ct-${i}`} cx={p.x} cy={p.y} r="9" fill="#56637A" stroke="#FFFFFF" strokeWidth="1.4" />
                      ))}
                      {ptsBot.map((p, i) => (
                        <circle key={`cb-${i}`} cx={p.x} cy={p.y} r="9" fill="#64748B" stroke="#FFFFFF" strokeWidth="1.4" />
                      ))}
                    </g>
                  );
                })()}

                <ChemSvgLabel x={170} y={214} size={14} weight={700} fill={CHEM_INK.navy}>
                  Mạch C dài hơn → vdW tăng (t°s ↑)
                </ChemSvgLabel>
                <ChemSvgLabel x={170} y={236} size={14} weight={600} fill={CHEM_INK.phu}>
                  Đuôi kị nước lớn → độ tan ↓
                </ChemSvgLabel>
              </svg>
            ) : (
            <svg
              viewBox="0 0 580 232"
              className="w-full h-auto"
              role="img"
              aria-label={`Mô phỏng phân tử ${current.formula} với đầu OH ưa nước tạo liên kết hydrogen và đuôi kị nước ${current.n} carbon tạo tương tác van der Waals`}
              data-testid="alc-chain-svg"
              fontFamily="Inter, system-ui, sans-serif"
            >
              <rect
                x={tailBoxX}
                y="26"
                width={tailBoxW}
                height="162"
                rx="16"
                fill="#ECFDF5"
                stroke="#6EE7B7"
                strokeWidth="1.4"
                strokeDasharray="5 4"
              />
              <ChemSvgLabel x={tailBoxX + tailBoxW / 2} y={18} size={13} weight={700} fill={CHEM_INK.la}>
                Đuôi kị nước ({current.tailLabel})
              </ChemSvgLabel>

              <rect
                x="14"
                y="26"
                width="202"
                height="162"
                rx="16"
                fill="#EFF6FF"
                fillOpacity="0.65"
                stroke="#93C5FD"
                strokeWidth="1.2"
              />
              <ChemSvgLabel x={115} y={18} size={13} weight={700} fill={CHEM_INK.xanh}>
                Đầu –OH ưa nước &amp; H₂O
              </ChemSvgLabel>

              <circle cx="48" cy="74" r="16" fill="#FFFFFF" stroke={CHEM_INK.xanh} strokeWidth="2" />
              <text x="48" y="79" textAnchor="middle" fontSize="12" fontWeight="800" fill={CHEM_INK.xanh}>
                H₂O
              </text>
              <text x="48" y="51" textAnchor="middle" fontSize="11.5" fontWeight="800" fill={CHEM_INK.xanh}>
                H(δ⁺)
              </text>

              <line
                x1="68"
                y1="74"
                x2="148"
                y2="74"
                stroke={CHEM_INK.xanh}
                strokeWidth="4.5"
                strokeDasharray="1 9"
                strokeLinecap="round"
              />
              <text x="108" y="62" textAnchor="middle" fontSize="11.5" fontWeight="800" fill={CHEM_INK.xanh}>
                LK Hydrogen
              </text>

              <line
                x1="176"
                y1="94"
                x2="176"
                y2="136"
                stroke={CHEM_INK.xanh}
                strokeWidth="4.5"
                strokeDasharray="1 9"
                strokeLinecap="round"
              />

              <line x1="194" y1="74" x2={topNodes[0].x - 16} y2={topNodes[0].y} stroke="#1B263B" strokeWidth="2.4" />
              <circle cx="176" cy="74" r="17" fill="#FFFFFF" stroke={CHEM_INK.xanh} strokeWidth="2.2" />
              <text x="176" y="78" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1B263B">
                HO
              </text>
              <text x="176" y="51" textAnchor="middle" fontSize="11.5" fontWeight="800" fill={CHEM_INK.cam}>
                δ⁻
              </text>

              <line x1="194" y1="156" x2={botNodes[0].x - 16} y2={botNodes[0].y} stroke="#1B263B" strokeWidth="2.4" />
              <circle cx="176" cy="156" r="17" fill="#FFFFFF" stroke={CHEM_INK.xanh} strokeWidth="2.2" />
              <text x="176" y="160" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1B263B">
                HO
              </text>

              {topNodes.map((pt, i) => {
                const next = topNodes[i + 1];
                return (
                  <g key={`top-${i}`}>
                    {next && (
                      <line
                        x1={pt.x}
                        y1={pt.y}
                        x2={next.x}
                        y2={next.y}
                        stroke="#1B263B"
                        strokeWidth="2.4"
                      />
                    )}
                  </g>
                );
              })}
              {botNodes.map((pt, i) => {
                const next = botNodes[i + 1];
                return (
                  <g key={`bot-${i}`}>
                    {next && (
                      <line
                        x1={pt.x}
                        y1={pt.y}
                        x2={next.x}
                        y2={next.y}
                        stroke="#475569"
                        strokeWidth="2.2"
                      />
                    )}
                  </g>
                );
              })}

              {topNodes.map((pt, i) => {
                const b = botNodes[i];
                const y1 = pt.y + 17;
                const y2 = b.y - 17;
                const midY = (y1 + y2) / 2;
                return (
                  <path
                    key={`vdw-${i}`}
                    d={`M ${pt.x} ${y1} Q ${pt.x - 5} ${(y1 + midY) / 2} ${pt.x} ${midY} T ${pt.x} ${y2}`}
                    fill="none"
                    stroke={CHEM_INK.la}
                    strokeWidth="2"
                    strokeDasharray="3 4"
                    strokeLinecap="round"
                  />
                );
              })}

              {topNodes.map((pt, i) => (
                <g key={`tnode-${i}`}>
                  <circle cx={pt.x} cy={pt.y} r="16" fill="#FFFFFF" stroke="#1B263B" strokeWidth="2" />
                  <text x={pt.x} y={pt.y + 4} textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#1B263B">
                    {pt.label}
                  </text>
                </g>
              ))}
              {botNodes.map((pt, i) => (
                <g key={`bnode-${i}`}>
                  <circle cx={pt.x} cy={pt.y} r="15" fill="#F8FAFC" stroke="#475569" strokeWidth="1.8" />
                  <text x={pt.x} y={pt.y + 4} textAnchor="middle" fontSize="10" fontWeight="700" fill="#334155">
                    {pt.label}
                  </text>
                </g>
              ))}

              <ChemSvgLabel x={290} y={216} size={13} weight={600} fill={CHEM_INK.phu}>
                Mạch C càng dài → lực vdW xanh lá tăng (t°s ↑), đồng thời cản H₂O (độ tan ↓)
              </ChemSvgLabel>
            </svg>
            )}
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
