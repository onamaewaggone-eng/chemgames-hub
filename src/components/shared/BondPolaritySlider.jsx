import React, { useState } from 'react';
import { Sliders, ChevronDown, AlertTriangle } from '../Icons';
import { BOND_POLARITY_PRESETS, classifyDeltaChi } from '../../data/interactiveSlidersData';
import { playSound } from '../../utils/helpers';
import { useIsNarrowViewport } from '../../utils/useIsNarrowViewport';
import { AtomBall, BondStick, ChemSvgLabel, ElectronDot, useSvgUid } from './ChemSvgPrimitives';
import { ATOM_PALETTE, CHEM_INK } from '../../config/chemVisualPalette';

function formatDelta(val) {
  return Number(val).toFixed(2).replace('.', ',');
}

/**
 * Thanh trượt tương tác Chương 3 (Mục 5 — Lewis & Electron):
 * Chuyển tiếp liên tục theo hiệu độ âm điện Δχ (0,00 → 3,20) & Bẫy ngoại lệ HF (1,78).
 */
const BondPolaritySlider = React.memo(function BondPolaritySlider({
  soundEnabled = false,
  defaultExpanded = false,
  onExpandedChange = null,
}) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [deltaChi, setDeltaChi] = useState(0.96); // Mặc định HCl (CHT phân cực)
  const [activePresetId, setActivePresetId] = useState('hcl');
  const [isHfException, setIsHfException] = useState(false);
  const isNarrow = useIsNarrowViewport();
  const cloudGradId = useSvgUid('bpcloud');

  const toggleExpanded = (nextVal) => {
    setExpanded(nextVal);
    if (typeof onExpandedChange === 'function') onExpandedChange(nextVal);
  };

  if (!expanded) {
    return (
      <div
        data-testid="bond-polarity-slider-card"
        className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden h-full"
      >
        <button
          type="button"
          data-testid="bond-polarity-slider-toggle"
          onClick={() => {
            toggleExpanded(true);
            playSound('click', soundEnabled);
          }}
          className="w-full h-full min-h-[42px] px-3.5 py-2 flex items-center justify-between gap-2 text-left cursor-pointer hover:bg-slate-50 transition"
        >
          <span className="flex items-center gap-2 min-w-0 flex-1 text-xs font-extrabold text-[#1B263B]">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-orange-50 text-[#E84A27] border border-orange-200 text-[11px] font-extrabold shrink-0 whitespace-nowrap">
              <Sliders className="w-3 h-3" /> Thanh trượt Δχ (0 → 3,20)
            </span>
            <span className="truncate min-w-0">CHT KHÔNG phân cực → Phân cực → Ion &amp; Bẫy HF</span>
          </span>
          <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-[#E84A27] shrink-0 whitespace-nowrap">
            <span>Mở</span>
            <ChevronDown className="w-3.5 h-3.5 transition-transform" />
          </span>
        </button>
      </div>
    );
  }

  const activePreset = BOND_POLARITY_PRESETS.find((p) => p.id === activePresetId) || null;
  const atomA = activePreset ? activePreset.atomA : 'A';
  const atomB = activePreset ? activePreset.atomB : 'B';

  const result = classifyDeltaChi(deltaChi, { isHfException });
  const isIonic = result.zone === 'ionic';
  const markerLeftPct = Math.max(0, Math.min(100, (result.value / 3.2) * 100));

  // Tọa độ dịch chuyển đám mây electron & cặp e chung (luôn nằm giữa 2 nguyên tử, không đè viền nguyên tử B)
  const covRatio = Math.min(1, result.value / 1.78); // 0 (giữa) → 1 (lệch về phía B)
  const ax = isNarrow ? 76 : 162;
  const bx = isNarrow ? 264 : 358;
  const midX = (ax + bx) / 2;
  const atomR = isNarrow ? 21 : 23;
  const maxPairShift = (bx - ax) / 2 - atomR - 14;
  const pairX = Math.round((midX + covRatio * maxPairShift) * 10) / 10;
  const bulgeCx = Math.round((midX + covRatio * (isNarrow ? 18 : 26)) * 10) / 10;
  const bulgeRx = Math.round(((bx - ax) / 2 + atomR + 18 + covRatio * 8) * 10) / 10;
  const atomAEl = ATOM_PALETTE[atomA] ? atomA : 'H';
  const atomBEl = ATOM_PALETTE[atomB] ? atomB : 'Cl';

  const handleSelectPreset = (preset) => {
    setDeltaChi(preset.deltaChi);
    setActivePresetId(preset.id);
    setIsHfException(Boolean(preset.isException));
    playSound('click', soundEnabled);
  };

  const handleRangeChange = (rawVal) => {
    const nextVal = Number(rawVal);
    setDeltaChi(nextVal);
    const exactPreset = BOND_POLARITY_PRESETS.find(
      (p) => !p.isException && Math.abs(p.deltaChi - nextVal) < 0.005,
    );
    setActivePresetId(exactPreset ? exactPreset.id : null);
    setIsHfException(false);
  };

  const zoneBadgeCls =
    result.zone === 'nonpolar'
      ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
      : result.zone === 'polar'
        ? result.isException
          ? 'bg-amber-50 text-amber-900 border-amber-300'
          : 'bg-sky-50 text-sky-900 border-sky-300'
        : 'bg-purple-50 text-purple-900 border-purple-300';

  return (
    <div
      data-testid="bond-polarity-slider-card"
      className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden"
    >
      <button
        type="button"
        data-testid="bond-polarity-slider-toggle"
        onClick={() => {
          toggleExpanded(!expanded);
          playSound('click', soundEnabled);
        }}
        className="w-full px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-left cursor-pointer hover:bg-slate-50 transition"
      >
        <span className="flex flex-wrap items-center gap-2 text-xs font-extrabold text-[#1B263B]">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-orange-50 text-[#E84A27] border border-orange-200 text-[11px] font-extrabold shrink-0">
            <Sliders className="w-3 h-3" /> Thanh trượt Δχ (0 → 3,20)
          </span>
          <span>Chuyển tiếp Cộng hóa trị KHÔNG phân cực → Phân cực → Ion &amp; Bẫy ngoại lệ HF</span>
        </span>
        <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-[#E84A27] shrink-0">
          <span>{expanded ? 'Thu gọn' : 'Mở mô phỏng'}</span>
          <ChevronDown className={`w-3.5 h-3.5 transition-transform ${expanded ? 'rotate-180' : ''}`} />
        </span>
      </button>

      {expanded && (
        <div
          data-testid="bond-polarity-slider-body"
          className="px-4 pb-4 pt-3 border-t border-slate-200 bg-[#F4F6F9] space-y-3"
        >
          {/* Hàng pill mốc chuẩn + thanh trượt Δχ */}
          <div className="bg-white rounded-xl p-3 border border-slate-200 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {BOND_POLARITY_PRESETS.map((p) => {
                  const active = activePresetId === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      data-testid={`bp-preset-${p.id}`}
                      onClick={() => handleSelectPreset(p)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-extrabold border cursor-pointer transition ${
                        active
                          ? p.isException
                            ? 'bg-amber-500 text-white border-amber-600'
                            : 'bg-[#1B263B] text-white border-[#1B263B]'
                          : p.isException
                            ? 'bg-amber-50 text-amber-900 border-amber-300 hover:bg-amber-100'
                            : 'bg-slate-50 text-[#1B263B] border-slate-200 hover:border-[#E84A27]'
                      }`}
                    >
                      {p.isException ? `⚠️ ${p.label}` : `${p.label} (${formatDelta(p.deltaChi)})`}
                    </button>
                  );
                })}
              </div>
              <span
                data-testid="bp-zone-badge"
                className={`inline-flex items-center px-2.5 py-1 rounded-full border text-xs font-extrabold ${zoneBadgeCls}`}
              >
                Δχ = {formatDelta(result.value)} · {result.shortLabel}
              </span>
            </div>

            {/* Thanh kéo & thước phân loại 3 vùng căn thẳng hàng tuyệt đối theo cùng chiều rộng rãnh */}
            <div className="space-y-1.5 px-2">
              <input
                type="range"
                min={0}
                max={3.2}
                step={0.01}
                value={result.value}
                aria-label="Thanh trượt hiệu độ âm điện Δχ từ 0 đến 3,20"
                data-testid="bp-range-input"
                onChange={(e) => handleRangeChange(e.target.value)}
                className="w-full block m-0 accent-[#E84A27] cursor-pointer"
              />

              <div className="relative h-4 rounded-full overflow-hidden flex border border-slate-200">
                <div className="bg-emerald-200 h-full" style={{ width: '12.5%' }} title="0 ≤ Δχ < 0,4" />
                <div className="bg-sky-200 h-full" style={{ width: '40.625%' }} title="0,4 ≤ Δχ < 1,7" />
                <div className="bg-purple-200 h-full" style={{ width: '46.875%' }} title="Δχ ≥ 1,7" />
                <div
                  className="absolute top-0 bottom-0 w-1 bg-[#E84A27] shadow-xs transition-all duration-150"
                  style={{ left: `calc(${markerLeftPct}% - 2px)` }}
                />
              </div>

              {/* 4 mốc chia đặt đúng tỉ lệ thực 0% · 12,5% · 53,125% · 100% */}
              <div className="relative h-4 text-[10.5px] font-mono font-extrabold text-slate-600">
                <span className="absolute left-0">0,0</span>
                <span className="absolute -translate-x-1/2 text-emerald-800" style={{ left: '12.5%' }}>
                  0,4
                </span>
                <span className="absolute -translate-x-1/2 text-purple-800" style={{ left: '53.125%' }}>
                  1,7
                </span>
                <span className="absolute right-0">3,2</span>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2 pt-0.5 text-[10.5px] font-bold">
                <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                  &lt; 0,4: CHT KHÔNG phân cực
                </span>
                <span className="px-2 py-0.5 rounded-full bg-sky-50 text-sky-900 border border-sky-200">
                  0,4 – &lt; 1,7: CHT phân cực
                </span>
                <span className="px-2 py-0.5 rounded-full bg-purple-50 text-purple-900 border border-purple-200">
                  ≥ 1,7: Liên kết ion (trừ bẫy HF)
                </span>
              </div>
            </div>
          </div>

          {/* SVG động + 2 thanh chỉ số HTML */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center">
            <div className="lg:col-span-7 bg-white rounded-2xl p-3 border border-slate-200 space-y-2">
              <div className="flex justify-center">
                <span className={`inline-flex items-center px-3 py-1 rounded-full border text-xs font-extrabold ${zoneBadgeCls}`}>
                  {result.label}
                </span>
              </div>

              <svg
                viewBox={isNarrow ? '0 0 340 202' : '0 0 520 202'}
                className="w-full h-auto"
                role="img"
                aria-label={`Mô phỏng đám mây electron với Δχ = ${formatDelta(result.value)}: ${result.label}`}
                data-testid="bp-cloud-svg"
                fontFamily="Inter, system-ui, sans-serif"
              >
                <defs>
                  <linearGradient id={cloudGradId} x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#3B78E7" stopOpacity={Math.max(0.18, 0.38 - covRatio * 0.16)} />
                    <stop offset="55%" stopColor="#94A3B8" stopOpacity="0.14" />
                    <stop offset="100%" stopColor="#E8743B" stopOpacity={Math.min(0.62, 0.22 + covRatio * 0.38)} />
                  </linearGradient>
                </defs>

                {!isIonic ? (
                  <g>
                    {/* Đám mây electron dùng chung dịch dần về B */}
                    <ellipse
                      cx={bulgeCx}
                      cy="106"
                      rx={bulgeRx}
                      ry={Math.round(42 + covRatio * 5)}
                      fill={`url(#${cloudGradId})`}
                      stroke={result.isException ? '#B45309' : CHEM_INK.xanh}
                      strokeWidth="1.6"
                      strokeDasharray="5 4"
                    />

                    {/* Thanh liên kết giữa hai quả cầu */}
                    <BondStick x1={ax + atomR - 2} y1={106} x2={bx - atomR + 2} y2={106} width={6} />

                    {/* Cặp electron dùng chung (••) nằm giữa hai nguyên tử và lệch về phía B, không chạm viền B */}
                    <ElectronDot x={pairX} y={96} r={4.8} fill={CHEM_INK.cam} />
                    <ElectronDot x={pairX} y={116} r={4.8} fill={CHEM_INK.cam} />

                    {/* Nguyên tử A (trái) và B (phải) dùng bảng màu nguyên tử chung */}
                    <AtomBall x={ax} y={106} r={atomR} element={atomAEl} label={atomA} fontSize={15} />
                    <AtomBall x={bx} y={106} r={atomR} element={atomBEl} label={atomB} fontSize={15} />

                    {/* Nhãn điện tích từng phần δ⁺ / δ⁻ đặt thoáng hẳn phía trên đám mây, không chạm tiêu đề hay viền */}
                    {result.value >= 0.4 ? (
                      <>
                        <ChemSvgLabel x={ax} y={32} size={15} weight={800} fill={CHEM_INK.xanh}>
                          δ+
                        </ChemSvgLabel>
                        <ChemSvgLabel x={bx} y={32} size={15} weight={800} fill={CHEM_INK.cam}>
                          δ−
                        </ChemSvgLabel>
                        <ChemSvgLabel x={midX} y={182} size={14} weight={700}>
                          {isNarrow
                            ? (result.isException ? `Lệch mạnh về ${atomB} (vẫn góp chung)` : `Cặp e lệch về phía ${atomB}`)
                            : (result.isException
                                ? 'Cặp e chung lệch mạnh về F (vẫn dùng chung giữa 2 phi kim)'
                                : `Cặp e chung lệch về phía ${atomB} (độ âm điện lớn hơn)`)}
                        </ChemSvgLabel>
                      </>
                    ) : (
                      <ChemSvgLabel x={midX} y={182} size={14} weight={700} fill={CHEM_INK.la}>
                        {isNarrow
                          ? `Cặp e đối xứng giữa ${atomA} và ${atomB}`
                          : `Cặp e dùng chung phân bố đối xứng giữa ${atomA} và ${atomB}`}
                      </ChemSvgLabel>
                    )}
                  </g>
                ) : (
                  (() => {
                    const catX = isNarrow ? 68 : 154;
                    const anX = isNarrow ? 262 : 364;
                    const bridgeL = catX + 34;
                    const bridgeR = anX - 48;
                    const bridgeMid = (bridgeL + bridgeR) / 2;
                    return (
                      <g>
                        {/* Tia hút tĩnh điện tím-cam, không dùng đỏ LK Hydrogen */}
                        <polyline
                          points={`${bridgeL},96 ${bridgeL + (bridgeR - bridgeL) * 0.25},88 ${bridgeMid},100 ${bridgeL + (bridgeR - bridgeL) * 0.75},88 ${bridgeR},96`}
                          fill="none"
                          stroke="#7C5CE0"
                          strokeWidth="2.4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <polyline
                          points={`${bridgeL},110 ${bridgeL + (bridgeR - bridgeL) * 0.25},118 ${bridgeMid},106 ${bridgeL + (bridgeR - bridgeL) * 0.75},118 ${bridgeR},110`}
                          fill="none"
                          stroke={CHEM_INK.cam}
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />

                        {/* Cation [A]⁺ bên trái (nhỏ hơn anion) */}
                        <AtomBall x={catX} y={102} r={26} element={atomAEl} label={`[${atomA}]⁺`} fontSize={14} />

                        {/* Anion [B]⁻ bên phải (r=40 đủ 8 chấm electron chuẩn Octet) */}
                        <circle cx={anX} cy="102" r="42" fill="#ECFDF5" stroke="#2B9348" strokeWidth="2.4" />
                        <AtomBall x={anX} y={102} r={23} element={atomBEl} label={`[${atomB}]⁻`} fontSize={14} />
                        {/* 4 cặp electron chuẩn Octet quanh anion */}
                        <circle data-octet-dot="true" cx={anX - 6} cy="67" r="3.5" fill="#155C2A" stroke="#FFFFFF" strokeWidth="0.9" />
                        <circle data-octet-dot="true" cx={anX + 6} cy="67" r="3.5" fill="#155C2A" stroke="#FFFFFF" strokeWidth="0.9" />
                        <circle data-octet-dot="true" cx={anX - 6} cy="137" r="3.5" fill="#155C2A" stroke="#FFFFFF" strokeWidth="0.9" />
                        <circle data-octet-dot="true" cx={anX + 6} cy="137" r="3.5" fill="#155C2A" stroke="#FFFFFF" strokeWidth="0.9" />
                        <circle data-octet-dot="true" cx={anX - 34} cy="96" r="3.5" fill="#155C2A" stroke="#FFFFFF" strokeWidth="0.9" />
                        <circle data-octet-dot="true" cx={anX - 34} cy="108" r="3.5" fill="#155C2A" stroke="#FFFFFF" strokeWidth="0.9" />
                        <circle data-octet-dot="true" cx={anX + 34} cy="96" r="3.5" fill="#155C2A" stroke="#FFFFFF" strokeWidth="0.9" />
                        <circle data-octet-dot="true" cx={anX + 34} cy="108" r="3.5" fill="#155C2A" stroke="#FFFFFF" strokeWidth="0.9" />

                        <ChemSvgLabel x={midX} y={36} size={14} weight={700} fill="#472F9C">
                          lực hút tĩnh điện ion
                        </ChemSvgLabel>
                        <ChemSvgLabel x={midX} y={182} size={14} weight={700} fill="#472F9C">
                          {isNarrow
                            ? `${atomA} nhường hẳn e cho ${atomB} → hai ion hút nhau`
                            : `Electron chuyển hẳn từ ${atomA} sang ${atomB} → hai ion trái dấu hút nhau`}
                        </ChemSvgLabel>
                      </g>
                    );
                  })()
                )}
              </svg>
            </div>

            {/* 2 thanh chỉ số ngược chiều + giải thích */}
            <div className="lg:col-span-5 space-y-2.5">
              <div className="bg-white rounded-xl p-3 border border-slate-200 space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-extrabold text-[#1B263B]">Mức độ phân cực (↑)</span>
                  <span className="font-mono font-black text-[#E84A27]">{result.polarityPercent}%</span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#E84A27] transition-all duration-200"
                    style={{ width: `${result.polarityPercent}%` }}
                  />
                </div>
              </div>

              <div className="bg-white rounded-xl p-3 border border-slate-200 space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-extrabold text-[#1B263B]">Mức dùng chung cặp e (↓)</span>
                  <span className="font-mono font-black text-[#1B263B]">{result.sharingPercent}%</span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#1B263B] transition-all duration-200"
                    style={{ width: `${result.sharingPercent}%` }}
                  />
                </div>
              </div>

              <div className="bg-white rounded-xl p-3 border border-slate-200 text-xs text-slate-700 leading-relaxed">
                <b className="text-[#1B263B]">
                  {activePreset ? `${activePreset.pairLabel}:` : `Mốc Δχ = ${formatDelta(result.value)}:`}
                </b>{' '}
                {activePreset
                  ? activePreset.note
                  : isIonic
                    ? 'Hiệu độ âm điện lớn (Δχ ≥ 1,7) thường làm electron chuyển hẳn sang nguyên tử có độ âm điện lớn hơn tạo liên kết ion.'
                    : result.zone === 'polar'
                      ? 'Cặp electron dùng chung lệch rõ về phía nguyên tử có độ âm điện lớn hơn tạo liên kết cộng hóa trị phân cực.'
                      : 'Hiệu độ âm điện nhỏ (< 0,4) nên cặp electron dùng chung hầu như không bị lệch (CHT KHÔNG phân cực).'}
              </div>
            </div>
          </div>

          {/* Hộp cảnh báo ngoại lệ HF ngoài SVG */}
          {result.isException && result.warning && (
            <div
              data-testid="bp-hf-warning"
              className="rounded-xl bg-amber-50 border border-amber-300 px-3.5 py-2.5 text-xs text-amber-950 font-bold flex items-start gap-2 leading-relaxed"
            >
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>{result.warning}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
});

export default BondPolaritySlider;
