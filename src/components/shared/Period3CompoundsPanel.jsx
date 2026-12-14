import React, { useState } from 'react';
import { ChevronDown } from '../Icons';
import { PERIOD3_COMPOUNDS_DATA } from '../../data/interactiveSlidersData';
import { playSound } from '../../utils/helpers';

function fmtComma(val) {
  return String(val).replace('.', ',');
}

function getNatureBadgeCls(nature) {
  if (nature === 'basic_strong' || nature === 'basic') {
    return 'bg-sky-50 text-sky-900 border-sky-300';
  }
  if (nature === 'amphoteric') {
    return 'bg-purple-50 text-purple-900 border-purple-300';
  }
  return 'bg-orange-50 text-[#E84A27] border-orange-300';
}

/**
 * Component dùng chung cho 3 Tab hợp chất Chu kì 3 (Na → Cl):
 * - mode="oxide": Oxide cao nhất (Na₂O → Cl₂O₇)
 * - mode="hydroxide": Hydroxide cao nhất & cơ chế cắt liên kết E–O–H
 * - mode="hydride": Hợp chất khí với H (Mở rộng / Ôn thi: SiH₄ → HCl, khóa Na/Mg/Al)
 */
const Period3CompoundsPanel = React.memo(function Period3CompoundsPanel({
  mode = 'oxide',
  selectedZ = 11,
  onSelectZ,
  soundEnabled = false,
}) {
  const [showAdvancedEoh, setShowAdvancedEoh] = useState(false);

  const current =
    PERIOD3_COMPOUNDS_DATA.find((el) => el.z === selectedZ) || PERIOD3_COMPOUNDS_DATA[0];

  const handlePickZ = (z) => {
    if (onSelectZ) onSelectZ(z);
    playSound('click', soundEnabled);
  };

  // Nội suy bán kính hiển thị nguyên tử E trong SVG (190 pm → 32 px, 79 pm → 18 px)
  const rNorm = (current.radiusPm - 79) / (190 - 79);
  const atomER = Math.round((18 + rNorm * 14) * 10) / 10;

  return (
    <div className="space-y-3" data-testid={`p3-tab-${mode}-panel`}>
      {/* Thanh chọn nhanh Na → Cl + Slider Z = 11 → 17 dùng chung */}
      <div className="bg-white rounded-xl p-3 border border-slate-200 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {PERIOD3_COMPOUNDS_DATA.map((el) => {
              const active = el.z === current.z;
              const dimmed = mode === 'hydride' && !el.hasGaseousHydride;
              return (
                <button
                  key={el.symbol}
                  type="button"
                  data-testid={`p3c-pill-${el.symbol}`}
                  onClick={() => handlePickZ(el.z)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-extrabold border cursor-pointer transition ${
                    active
                      ? 'bg-[#1B263B] text-white border-[#1B263B]'
                      : dimmed
                        ? 'bg-slate-100 text-slate-500 border-slate-200 hover:border-slate-400'
                        : 'bg-slate-50 text-[#1B263B] border-slate-200 hover:border-[#E84A27]'
                  }`}
                >
                  {el.symbol} <span className="text-[10px] opacity-80">({el.z})</span>
                </button>
              );
            })}
          </div>
          {mode === 'hydride' ? (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-800 border border-indigo-200 text-[11px] font-extrabold">
              Mở rộng / Ôn thi · Quy tắc tổng hóa trị = 8
            </span>
          ) : (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-slate-100 text-[#1B263B] border border-slate-200 text-[11px] font-extrabold">
              {current.symbol} (Nhóm {current.group} · r = {current.radiusPm} pm · χ = {fmtComma(current.en)})
            </span>
          )}
        </div>

        <div className="flex items-center gap-3">
          <span className="text-[11px] font-extrabold text-slate-600 shrink-0">Na (Z=11)</span>
          <input
            type="range"
            min={11}
            max={17}
            step={1}
            value={current.z}
            aria-label="Thanh trượt nguyên tố Chu kì 3 từ Na đến Cl"
            data-testid="p3c-range-input"
            onChange={(e) => onSelectZ && onSelectZ(Number(e.target.value))}
            className="flex-1 accent-[#E84A27] cursor-pointer"
          />
          <span className="text-[11px] font-extrabold text-slate-600 shrink-0">Cl (Z=17)</span>
        </div>
      </div>

      {/* ==================== MODE 1: OXIDE CAO NHẤT ==================== */}
      {mode === 'oxide' && (
        <div className="space-y-3">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-stretch">
            <div className="lg:col-span-5 bg-white rounded-2xl p-4 border border-slate-200 flex flex-col justify-between gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-[#1B263B] text-amber-300 text-xs font-extrabold">
                  Hóa trị cao nhất với O: {current.valenceORoman} ({current.valenceO})
                </span>
                <span className={`px-2.5 py-0.5 rounded-full border text-xs font-extrabold ${getNatureBadgeCls(current.oxideNature)}`}>
                  {current.oxideNatureLabel}
                </span>
              </div>

              <div className="text-center py-3 rounded-xl bg-[#F4F6F9] border border-slate-200">
                <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  Oxide cao nhất của {current.symbol} ({current.name})
                </div>
                <div
                  className="text-3xl sm:text-4xl font-black text-[#1B263B] mt-1 font-mono"
                  data-testid="p3-oxide-formula"
                >
                  {current.oxideFormula}
                </div>
              </div>

              <div className="rounded-xl bg-amber-50/80 border border-amber-200 p-2.5 text-xs text-amber-950">
                <div className="font-extrabold text-[#1B263B] mb-0.5">Phản ứng đặc trưng:</div>
                <div className="font-mono font-bold text-[11.5px] leading-relaxed">{current.oxideReaction}</div>
              </div>
            </div>

            <div className="lg:col-span-7 bg-white rounded-2xl p-4 border border-slate-200 flex flex-col justify-between gap-3">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold text-[#1B263B]">
                  <span>Quang phổ biến đổi tính Base → Lưỡng tính → Acid (Na₂O → Cl₂O₇)</span>
                  <span className="text-[#E84A27]">{current.oxideFormula}</span>
                </div>

                {/* Thanh quang phổ tính chất */}
                <div className="relative h-5 rounded-full overflow-hidden border border-slate-200 bg-gradient-to-r from-sky-500 via-purple-400 to-[#E84A27]">
                  <div
                    className="absolute top-0 bottom-0 w-1.5 bg-[#1B263B] shadow-xs transition-all duration-200"
                    style={{ left: `calc(${current.oxideSpectrumScore}% - 3px)` }}
                  />
                </div>
                <div className="flex justify-between text-[11px] font-bold text-slate-600">
                  <span className="text-sky-800">Base mạnh (Na₂O)</span>
                  <span className="text-purple-800">Lưỡng tính (Al₂O₃)</span>
                  <span className="text-[#E84A27]">Acid rất mạnh (Cl₂O₇)</span>
                </div>
              </div>

              {/* Dải đối chiếu nhanh cả 7 oxide */}
              <div className="grid grid-cols-7 gap-1 pt-1">
                {PERIOD3_COMPOUNDS_DATA.map((el) => {
                  const active = el.z === current.z;
                  return (
                    <button
                      key={el.symbol}
                      type="button"
                      onClick={() => handlePickZ(el.z)}
                      className={`p-1.5 rounded-xl border text-center cursor-pointer transition min-w-0 ${
                        active
                          ? 'bg-[#1B263B] text-white border-[#1B263B] shadow-xs'
                          : 'bg-slate-50 text-[#1B263B] border-slate-200 hover:border-[#E84A27]'
                      }`}
                    >
                      <div className="text-[11px] font-black font-mono truncate">{el.oxideFormula}</div>
                      <div className={`text-[10px] font-bold ${active ? 'text-amber-300' : 'text-slate-500'}`}>
                        {el.valenceORoman}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="rounded-xl bg-[#F4F6F9] border border-slate-200 p-2.5 text-xs text-slate-700 leading-relaxed">
                <b className="text-[#1B263B]">Quy luật Chu kì 3:</b> Từ trái sang phải, hóa trị cao nhất với Oxygen tăng đều từ <b>I đến VII</b>; tính <b>base giảm dần</b> đồng thời tính <b>acid tăng dần</b> (chuyển qua mốc lưỡng tính <b>Al₂O₃</b>).
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== MODE 2: HYDROXIDE CAO NHẤT (CƠ BẢN KNTT + MỞ RỘNG E–O–H THU GỌN) ==================== */}
      {mode === 'hydroxide' && (
        <div className="space-y-3">
          {/* Mặt tiền mặc định chuẩn Hóa 10 KNTT cơ bản */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-stretch">
            <div className="lg:col-span-5 bg-white rounded-2xl p-4 border border-slate-200 flex flex-col justify-between gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-[#1B263B] text-amber-300 text-xs font-extrabold">
                  Nhóm {current.group} · Hóa trị {current.valenceORoman}
                </span>
                <span
                  data-testid="p3-hydroxide-nature-badge"
                  className={`px-2.5 py-0.5 rounded-full border text-xs font-extrabold ${getNatureBadgeCls(current.oxideNature)}`}
                >
                  {current.hydroxideNatureLabel}
                </span>
              </div>

              <div className="text-center py-3 rounded-xl bg-[#F4F6F9] border border-slate-200">
                <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  Hydroxide cao nhất của {current.symbol} ({current.name})
                </div>
                <div
                  className="text-3xl sm:text-4xl font-black text-[#1B263B] mt-1 font-mono"
                  data-testid="p3-hydroxide-formula"
                >
                  {current.hydroxideFormula}
                </div>
              </div>

              <div
                data-testid="p3-hydroxide-reaction"
                className="rounded-xl bg-amber-50/80 border border-amber-200 p-2.5 text-xs text-amber-950"
              >
                <div className="font-extrabold text-[#1B263B] mb-0.5">Phản ứng &amp; tính chất minh họa:</div>
                <div className="font-semibold text-[11.5px] leading-relaxed">{current.hydroxideReaction}</div>
              </div>
            </div>

            <div className="lg:col-span-7 bg-white rounded-2xl p-4 border border-slate-200 flex flex-col justify-between gap-3">
              <div className="space-y-2" data-testid="p3-hydroxide-spectrum">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold text-[#1B263B]">
                  <span>Quang phổ tính Base → Lưỡng tính → Acid (NaOH → HClO₄)</span>
                  <span className="text-[#E84A27]">{current.hydroxideFormula}</span>
                </div>

                <div className="relative h-5 rounded-full overflow-hidden border border-slate-200 bg-gradient-to-r from-sky-500 via-purple-400 to-[#E84A27]">
                  <div
                    className="absolute top-0 bottom-0 w-1.5 bg-[#1B263B] shadow-xs transition-all duration-200"
                    style={{ left: `calc(${current.oxideSpectrumScore}% - 3px)` }}
                  />
                </div>
                <div className="flex justify-between text-[11px] font-bold text-slate-600">
                  <span className="text-sky-800">Base mạnh (NaOH)</span>
                  <span className="text-purple-800">Lưỡng tính (Al(OH)₃)</span>
                  <span className="text-[#E84A27]">Acid rất mạnh (HClO₄)</span>
                </div>
              </div>

              {/* Dải đối chiếu nhanh cả 7 hydroxide */}
              <div className="grid grid-cols-7 gap-1 pt-1">
                {PERIOD3_COMPOUNDS_DATA.map((el) => {
                  const active = el.z === current.z;
                  return (
                    <button
                      key={el.symbol}
                      type="button"
                      onClick={() => handlePickZ(el.z)}
                      className={`p-1.5 rounded-xl border text-center cursor-pointer transition min-w-0 ${
                        active
                          ? 'bg-[#1B263B] text-white border-[#1B263B] shadow-xs'
                          : 'bg-slate-50 text-[#1B263B] border-slate-200 hover:border-[#E84A27]'
                      }`}
                    >
                      <div className="text-[10.5px] font-black font-mono truncate">{el.hydroxideFormula}</div>
                      <div className={`text-[9.5px] font-bold truncate ${active ? 'text-amber-300' : 'text-slate-500'}`}>
                        {el.symbol}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div
                data-testid="p3-hydroxide-kntt-summary"
                className="rounded-xl bg-[#F4F6F9] border border-slate-200 p-2.5 text-xs text-slate-700 leading-relaxed"
              >
                <b className="text-[#1B263B]">Chốt SGK KNTT:</b> Từ trái sang phải (Na → Cl): r giảm, χ tăng (tính kim loại giảm, phi kim tăng) → tính base giảm dần, tính acid tăng dần.
              </div>
            </div>
          </div>

          {/* Hộp thu gọn Mở rộng (Khá/Giỏi): Giải thích sâu bằng cấu tạo E–O–H (mặc định đóng) */}
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <button
              type="button"
              data-testid="p3-eoh-advanced-toggle"
              onClick={() => {
                setShowAdvancedEoh((v) => !v);
                playSound('click', soundEnabled);
              }}
              className="w-full px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-left cursor-pointer hover:bg-slate-50 transition"
            >
              <span className="text-xs font-extrabold text-[#1B263B]">
                {showAdvancedEoh ? '▼' : '▶'} Mở rộng (Khá/Giỏi): Giải thích sâu bằng cấu tạo E–O–H
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-[#E84A27]">
                <span>{showAdvancedEoh ? 'Thu gọn' : 'Xem cấu tạo sâu'}</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showAdvancedEoh ? 'rotate-180' : ''}`} />
              </span>
            </button>

            {showAdvancedEoh && (
              <div
                data-testid="p3-eoh-advanced-body"
                className="px-4 pb-4 pt-3 border-t border-slate-200 bg-[#F4F6F9] grid grid-cols-1 lg:grid-cols-12 gap-3 items-center"
              >
                <div className="lg:col-span-7 bg-white rounded-2xl p-3 border border-slate-200 space-y-2">
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <span
                      data-testid="p3-oxo-structural-badge"
                      className="px-3 py-1 rounded-full bg-[#1B263B] text-white text-xs font-black font-mono"
                    >
                      Cấu tạo: {current.oxoStructuralFormula}
                    </span>
                    <span
                      data-testid="p3-cleavage-badge"
                      className={`px-3 py-1 rounded-full border text-xs font-extrabold ${getNatureBadgeCls(current.oxideNature)}`}
                    >
                      Tách: {current.releasedIonLabel}
                    </span>
                  </div>

                  <svg
                    viewBox="0 0 540 190"
                    className="w-full h-auto"
                    role="img"
                    aria-label={`Mô phỏng cấu tạo E–O–H của ${current.hydroxideFormula} (${current.oxoStructuralFormula})`}
                    data-testid="p3-eoh-svg"
                  >
                    <defs>
                      <marker id="eoh-arrow-blue" markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto">
                        <polygon points="0,0 7,3.5 0,7" fill="#1D4ED8" />
                      </marker>
                      <marker id="eoh-arrow-orange" markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto">
                        <polygon points="0,0 7,3.5 0,7" fill="#E84A27" />
                      </marker>
                    </defs>

                    {current.cleavageType === 'O-H' ? (
                      <g>
                        {/* Với oxoacid (Si, P, S, Cl): vẽ cụm nhóm E(=O)ₙ hút mạnh e khỏi nhóm –OH, KHÔNG vẽ mũi tên từ O sang Cl đơn lẻ */}
                        <line x1="194" y1="96" x2="275" y2="96" stroke="#1B263B" strokeWidth="3.2" />
                        <line x1="317" y1="96" x2="404" y2="96" stroke="#1B263B" strokeWidth="3.2" />

                        {/* Mũi tên hút mật độ e tổng hợp từ nhóm –OH về phía cụm E(=O)ₙ */}
                        <line
                          x1="396"
                          y1="72"
                          x2="206"
                          y2="72"
                          stroke="#E84A27"
                          strokeWidth="2.5"
                          markerEnd="url(#eoh-arrow-orange)"
                        />
                        <text x="296" y="62" textAnchor="middle" fontSize="10" fontWeight="800" fill="#E84A27">
                          {current.oxoPullLabel}
                        </text>

                        {/* Vạch cắt cam #E84A27 tại E–O | H */}
                        <g data-testid="p3-cut-oh">
                          <line
                            x1="362"
                            y1="40"
                            x2="362"
                            y2="144"
                            stroke="#E84A27"
                            strokeWidth="3"
                            strokeDasharray="5 4"
                          />
                          <text x="362" y="32" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#E84A27">
                            ✂️ Đứt E–O | H
                          </text>
                        </g>

                        {/* Cụm nhóm trung tâm E(=O)ₙ */}
                        <rect
                          x="84"
                          y="72"
                          width="110"
                          height="48"
                          rx="16"
                          fill="#FFF7ED"
                          stroke="#1B263B"
                          strokeWidth="2.4"
                        />
                        <text x="139" y="101" textAnchor="middle" fontSize="13.5" fontWeight="900" fill="#1B263B">
                          {current.oxoCoreLabel}
                        </text>
                        <text x="139" y="140" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#475569">
                          {current.oxoStructuralFormula}
                        </text>

                        {/* Nguyên tử O của nhóm –OH */}
                        <circle cx="296" cy="96" r="21" fill="#FEF2F2" stroke="#DC2626" strokeWidth="2.3" />
                        <text x="296" y="101" textAnchor="middle" fontSize="14" fontWeight="900" fill="#B91C1C">
                          O
                        </text>

                        {/* Nguyên tử H */}
                        <circle cx="420" cy="96" r="16" fill="#F8FAFC" stroke="#1B263B" strokeWidth="2.2" />
                        <text x="420" y="101" textAnchor="middle" fontSize="13" fontWeight="900" fill="#1B263B">
                          H
                        </text>

                        <text x="270" y="174" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#1B263B">
                          Cụm {current.oxoCoreLabel} kéo mạnh mật độ e khỏi –OH → O–H phân cực mạnh, đứt ra H⁺
                        </text>
                      </g>
                    ) : (
                      <g>
                        {/* Kim loại (Na, Mg) & Lưỡng tính (Al): vẽ E – O – H */}
                        <line x1={138 + atomER} y1="96" x2="265" y2="96" stroke="#1B263B" strokeWidth="3.2" />
                        <line x1="307" y1="96" x2="398" y2="96" stroke="#1B263B" strokeWidth="3.2" />

                        {current.cleavageType === 'E-O' ? (
                          <line
                            x1={146 + atomER}
                            y1="74"
                            x2="258"
                            y2="74"
                            stroke="#1D4ED8"
                            strokeWidth="2.4"
                            markerEnd="url(#eoh-arrow-blue)"
                          />
                        ) : (
                          <>
                            <line
                              x1={152 + atomER}
                              y1="74"
                              x2="256"
                              y2="74"
                              stroke="#7C3AED"
                              strokeWidth="2"
                              strokeDasharray="4 3"
                            />
                            <line
                              x1="316"
                              y1="74"
                              x2="390"
                              y2="74"
                              stroke="#7C3AED"
                              strokeWidth="2"
                              strokeDasharray="4 3"
                            />
                          </>
                        )}

                        <g data-testid="p3-cut-eo">
                          <line
                            x1="214"
                            y1="44"
                            x2="214"
                            y2="144"
                            stroke="#E84A27"
                            strokeWidth="3"
                            strokeDasharray="5 4"
                          />
                          <text x="214" y="36" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#E84A27">
                            ✂️ Đứt E | O–H
                          </text>
                        </g>

                        {current.cleavageType === 'both' && (
                          <g data-testid="p3-cut-oh">
                            <line
                              x1="352"
                              y1="44"
                              x2="352"
                              y2="144"
                              stroke="#E84A27"
                              strokeWidth="3"
                              strokeDasharray="5 4"
                            />
                            <text x="352" y="36" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#E84A27">
                              ✂️ Đứt E–O | H
                            </text>
                          </g>
                        )}

                        <circle
                          cx="138"
                          cy="96"
                          r={atomER}
                          fill="#EFF6FF"
                          stroke="#1B263B"
                          strokeWidth="2.5"
                          style={{ transition: 'r 220ms ease-out' }}
                        />
                        <text x="138" y="101" textAnchor="middle" fontSize="15" fontWeight="900" fill="#1B263B">
                          {current.symbol}
                        </text>
                        <text x="138" y="152" textAnchor="middle" fontSize="10" fontWeight="800" fill="#475569">
                          r = {current.radiusPm} pm · χ = {fmtComma(current.en)}
                        </text>

                        <circle cx="286" cy="96" r="21" fill="#FEF2F2" stroke="#DC2626" strokeWidth="2.3" />
                        <text x="286" y="101" textAnchor="middle" fontSize="14" fontWeight="900" fill="#B91C1C">
                          O
                        </text>
                        <text x="286" y="152" textAnchor="middle" fontSize="10" fontWeight="700" fill="#64748B">
                          χ = 3,44
                        </text>

                        <circle cx="414" cy="96" r="16" fill="#F8FAFC" stroke="#1B263B" strokeWidth="2.2" />
                        <text x="414" y="101" textAnchor="middle" fontSize="13" fontWeight="900" fill="#1B263B">
                          H
                        </text>
                        <text x="414" y="152" textAnchor="middle" fontSize="10" fontWeight="700" fill="#64748B">
                          χ = 2,20
                        </text>

                        <text x="270" y="178" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#1B263B">
                          {current.cleavageType === 'E-O'
                            ? `Δχ(${current.symbol}–O) = ${fmtComma(current.deltaChiEO)} > Δχ(O–H) = 1,24 → phân li OH⁻`
                            : 'Độ phân cực Al–O và O–H tương đương → cắt được cả 2 kiểu tùy môi trường'}
                        </text>
                      </g>
                    )}
                  </svg>
                </div>

                <div className="lg:col-span-5 space-y-2.5">
                  <div className="bg-white rounded-xl p-3 border border-slate-200 space-y-1.5 text-xs">
                    <div className="font-extrabold text-[#1B263B]">
                      So sánh Δχ tham khảo ({current.symbol}–O và O–H):
                    </div>
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <div className="rounded-lg bg-slate-50 border border-slate-200 p-2">
                        <div className="text-[10.5px] text-slate-500 font-bold">Δχ({current.symbol}–O)</div>
                        <div className="font-mono font-black text-sm text-[#1B263B]">{fmtComma(current.deltaChiEO)}</div>
                      </div>
                      <div className="rounded-lg bg-slate-50 border border-slate-200 p-2">
                        <div className="text-[10.5px] text-slate-500 font-bold">Δχ(O–H)</div>
                        <div className="font-mono font-black text-sm text-[#1B263B]">{fmtComma(current.deltaChiOH)}</div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white rounded-xl p-3 border border-slate-200 text-xs text-slate-700 leading-relaxed">
                    <b className="text-[#1B263B]">Giải thích sâu:</b> {current.hydroxideNote}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== MODE 3: HỢP CHẤT KHÍ VỚI H ==================== */}
      {mode === 'hydride' && (
        <div>
          {!current.hasGaseousHydride ? (
            <div
              data-testid="p3-no-hydride-box"
              className="rounded-2xl bg-slate-100 border border-slate-300 p-5 text-center space-y-2 opacity-90"
            >
              <div className="inline-flex items-center px-3 py-1 rounded-full bg-slate-200 text-slate-700 text-xs font-extrabold">
                {current.symbol} (Nhóm {current.group} · Kim loại)
              </div>
              <div className="text-base font-black text-slate-700">
                Kim loại — không tạo hợp chất khí với H
              </div>
              <p className="text-xs text-slate-600 max-w-xl mx-auto leading-relaxed">
                {current.hydrideNote} Hãy kéo thanh trượt sang phải tới nhóm phi kim <b>Si, P, S, Cl</b> (nhóm IVA → VIIA) để quan sát 4 hợp chất khí bền <b>SiH₄, PH₃, H₂S, HCl</b>.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center">
              <div className="lg:col-span-7 bg-white rounded-2xl p-3.5 border border-slate-200 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    data-testid="p3-hydride-formula"
                    className="px-3 py-1 rounded-full bg-[#1B263B] text-white text-sm font-black font-mono"
                  >
                    {current.hydrideFormula} (Hóa trị với H: {current.valenceHRoman})
                  </span>
                  <span
                    data-testid="p3-hydride-sum-rule"
                    className="px-3 py-1 rounded-full bg-amber-50 border border-amber-300 text-amber-900 text-xs font-extrabold"
                  >
                    Tổng hóa trị = 8: {current.hydrideSumRule}
                  </span>
                </div>

                {/* SVG độ phân cực liên kết E–H */}
                <svg
                  viewBox="0 0 460 132"
                  className="w-full h-auto"
                  role="img"
                  aria-label={`Độ phân cực liên kết ${current.symbol}–H trong ${current.hydrideFormula}`}
                  data-testid="p3-eh-svg"
                >
                  <defs>
                    <marker id="eh-arrow" markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto">
                      <polygon points="0,0 7,3.5 0,7" fill="#E84A27" />
                    </marker>
                  </defs>

                  <line x1={150 + atomER} y1="68" x2="294" y2="68" stroke="#1B263B" strokeWidth="3" />

                  {current.hydridePolarityDir === 'to_H' && (
                    <line
                      x1={158 + atomER}
                      y1="48"
                      x2="286"
                      y2="48"
                      stroke="#E84A27"
                      strokeWidth="2.2"
                      markerEnd="url(#eh-arrow)"
                    />
                  )}
                  {current.hydridePolarityDir === 'to_E' && (
                    <line
                      x1="286"
                      y1="48"
                      x2={158 + atomER}
                      y2="48"
                      stroke="#E84A27"
                      strokeWidth={current.symbol === 'Cl' ? '3.2' : '2.2'}
                      markerEnd="url(#eh-arrow)"
                    />
                  )}
                  {current.hydridePolarityDir === 'balanced' && (
                    <text x="230" y="48" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#64748B">
                      χ(P) = 2,19 ≈ χ(H) = 2,20 (cân bằng)
                    </text>
                  )}

                  <circle cx="150" cy="68" r={atomER} fill="#EFF6FF" stroke="#1B263B" strokeWidth="2.4" />
                  <text x="150" y="73" textAnchor="middle" fontSize="14" fontWeight="900" fill="#1B263B">
                    {current.symbol}
                  </text>
                  <text x="150" y="106" textAnchor="middle" fontSize="10" fontWeight="700" fill="#475569">
                    χ = {fmtComma(current.en)}
                  </text>

                  <circle cx="310" cy="68" r="16" fill="#F8FAFC" stroke="#1B263B" strokeWidth="2.2" />
                  <text x="310" y="73" textAnchor="middle" fontSize="13" fontWeight="900" fill="#1B263B">
                    H
                  </text>
                  <text x="310" y="106" textAnchor="middle" fontSize="10" fontWeight="700" fill="#475569">
                    χ = 2,20
                  </text>

                  <text x="230" y="124" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#1B263B">
                    {current.hydridePolarityDir === 'to_H'
                      ? 'Cặp e lệch nhẹ về H (không tách H⁺)'
                      : current.hydridePolarityDir === 'balanced'
                        ? 'Hầu như không phân cực (thực tế không mang tính acid)'
                        : `Cặp e lệch về ${current.symbol} (Δχ = ${fmtComma(Math.abs(current.hydrideDeltaChi))}) → tách H⁺ trong nước`}
                  </text>
                </svg>
              </div>

              <div className="lg:col-span-5 space-y-2.5">
                <div className="bg-white rounded-xl p-3 border border-slate-200 space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-extrabold text-[#1B263B]">Tính acid của dung dịch trong nước</span>
                    <span className="font-mono font-black text-[#E84A27]">{current.hydrideAcidScore}%</span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#E84A27] transition-all duration-200"
                      style={{ width: `${current.hydrideAcidScore}%` }}
                    />
                  </div>
                  <div className="text-[11px] font-semibold text-slate-600">{current.hydrideWaterBehavior}</div>
                </div>

                <div className="bg-white rounded-xl p-3 border border-slate-200 text-xs text-slate-700 leading-relaxed">
                  <b className="text-[#1B263B]">Giải thích:</b> {current.hydrideNote}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
});

export default Period3CompoundsPanel;
