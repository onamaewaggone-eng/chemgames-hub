import React, { useState } from 'react';
import { Sliders, ChevronDown, AlertTriangle } from '../Icons';
import { BOND_POLARITY_PRESETS, classifyDeltaChi } from '../../data/interactiveSlidersData';
import { playSound } from '../../utils/helpers';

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

  // Tọa độ dịch chuyển đám mây electron & cặp e chung cho trạng thái cộng hóa trị (kể cả HF)
  const covRatio = Math.min(1, result.value / 1.78); // 0 (giữa) → 1 (lệch hẳn về B)
  const pairX = Math.round((260 + covRatio * 48) * 10) / 10;
  const bulgeCx = Math.round((260 + covRatio * 34) * 10) / 10;
  const bulgeRx = Math.round((118 + covRatio * 12) * 10) / 10;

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
                viewBox="0 0 520 186"
                className="w-full h-auto"
                role="img"
                aria-label={`Mô phỏng đám mây electron với Δχ = ${formatDelta(result.value)}: ${result.label}`}
                data-testid="bp-cloud-svg"
              >
                <defs>
                  <linearGradient id="bp-cloud-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#38BDF8" stopOpacity={Math.max(0.18, 0.42 - covRatio * 0.2)} />
                    <stop offset="55%" stopColor="#94A3B8" stopOpacity="0.16" />
                    <stop offset="100%" stopColor="#F97316" stopOpacity={Math.min(0.68, 0.22 + covRatio * 0.45)} />
                  </linearGradient>
                </defs>

                {!isIonic ? (
                  <g>
                    {/* Đám mây electron dùng chung dịch dần về B */}
                    <ellipse
                      cx={bulgeCx}
                      cy="102"
                      rx={bulgeRx}
                      ry={Math.round(44 + covRatio * 7)}
                      fill="url(#bp-cloud-grad)"
                      stroke={result.isException ? '#D97706' : '#0284C7'}
                      strokeWidth="1.6"
                      strokeDasharray="5 4"
                    />

                    {/* Trục liên kết CHT rút gọn tới mép vòng tròn nguyên tử */}
                    <line x1="196" y1="102" x2="324" y2="102" stroke="#1B263B" strokeWidth="3" />

                    {/* Cặp electron dùng chung (••) dịch từ giữa sang phải theo Δχ */}
                    <circle cx={pairX} cy="94" r="4.5" fill="#E84A27" stroke="#FFFFFF" strokeWidth="1.2" />
                    <circle cx={pairX} cy="110" r="4.5" fill="#E84A27" stroke="#FFFFFF" strokeWidth="1.2" />

                    {/* Nguyên tử A (trái) */}
                    <circle cx="174" cy="102" r="22" fill="#FFFFFF" stroke="#1B263B" strokeWidth="2.4" />
                    <text x="174" y="107" textAnchor="middle" fontSize="15" fontWeight="900" fill="#1B263B">
                      {atomA}
                    </text>

                    {/* Nguyên tử B (phải) */}
                    <circle cx="346" cy="102" r="22" fill="#FFFFFF" stroke="#1B263B" strokeWidth="2.4" />
                    <text x="346" y="107" textAnchor="middle" fontSize="15" fontWeight="900" fill="#1B263B">
                      {atomB}
                    </text>

                    {/* Nhãn điện tích từng phần δ⁺ / δ⁻ nhích cao rõ ràng, không chạm viền đám mây */}
                    {result.value >= 0.4 ? (
                      <>
                        <text x="174" y="38" textAnchor="middle" fontSize="13.5" fontWeight="900" fill="#0369A1">
                          δ⁺
                        </text>
                        <text x="346" y="38" textAnchor="middle" fontSize="13.5" fontWeight="900" fill="#EA580C">
                          δ⁻
                        </text>
                        <text x="260" y="168" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1B263B">
                          {result.isException
                            ? 'Cặp e chung lệch mạnh về F (vẫn dùng chung giữa 2 phi kim)'
                            : `Cặp e chung lệch về phía ${atomB} (độ âm điện lớn hơn)`}
                        </text>
                      </>
                    ) : (
                      <text x="260" y="168" textAnchor="middle" fontSize="11" fontWeight="800" fill="#047857">
                        Cặp e dùng chung phân bố đối xứng giữa {atomA} và {atomB}
                      </text>
                    )}
                  </g>
                ) : (
                  <g>
                    {/* Trạng thái Liên kết ion: tách hẳn thành cation [A]⁺ và anion [B]⁻ */}
                    {/* Quầng tĩnh điện tím-cam, TUYỆT ĐỐI không dùng nét đỏ LK Hydrogen */}
                    <polyline
                      points="212,92 232,84 252,96 274,84 294,96 312,90"
                      fill="none"
                      stroke="#7C3AED"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <polyline
                      points="212,106 234,114 254,102 276,114 296,102 312,108"
                      fill="none"
                      stroke="#E84A27"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />

                    {/* Cation [A]⁺ bên trái */}
                    <circle cx="164" cy="98" r="28" fill="#EFF6FF" stroke="#1D4ED8" strokeWidth="2.4" />
                    <text x="164" y="103" textAnchor="middle" fontSize="14" fontWeight="900" fill="#1B263B">
                      [{atomA}]⁺
                    </text>

                    {/* Anion [B]⁻ bên phải: nới r=42 và tách đủ 8 chấm electron (4 cặp: trên, dưới, trái, phải) chuẩn Octet */}
                    <circle cx="362" cy="98" r="42" fill="#F5F3FF" stroke="#7C3AED" strokeWidth="2.4" />
                    <text x="362" y="103" textAnchor="middle" fontSize="13.5" fontWeight="900" fill="#5B21B6">
                      [{atomB}]⁻
                    </text>
                    {/* Cặp trên */}
                    <circle data-octet-dot="true" cx="356" cy="64" r="3.4" fill="#7C3AED" stroke="#FFFFFF" strokeWidth="0.8" />
                    <circle data-octet-dot="true" cx="368" cy="64" r="3.4" fill="#7C3AED" stroke="#FFFFFF" strokeWidth="0.8" />
                    {/* Cặp dưới */}
                    <circle data-octet-dot="true" cx="356" cy="132" r="3.4" fill="#7C3AED" stroke="#FFFFFF" strokeWidth="0.8" />
                    <circle data-octet-dot="true" cx="368" cy="132" r="3.4" fill="#7C3AED" stroke="#FFFFFF" strokeWidth="0.8" />
                    {/* Cặp trái */}
                    <circle data-octet-dot="true" cx="328" cy="92" r="3.4" fill="#7C3AED" stroke="#FFFFFF" strokeWidth="0.8" />
                    <circle data-octet-dot="true" cx="328" cy="104" r="3.4" fill="#7C3AED" stroke="#FFFFFF" strokeWidth="0.8" />
                    {/* Cặp phải */}
                    <circle data-octet-dot="true" cx="396" cy="92" r="3.4" fill="#7C3AED" stroke="#FFFFFF" strokeWidth="0.8" />
                    <circle data-octet-dot="true" cx="396" cy="104" r="3.4" fill="#7C3AED" stroke="#FFFFFF" strokeWidth="0.8" />

                    <text x="260" y="68" textAnchor="middle" fontSize="11" fontWeight="900" fill="#5B21B6">
                      ⚡ lực hút tĩnh điện ion
                    </text>
                    <text x="260" y="168" textAnchor="middle" fontSize="11" fontWeight="800" fill="#5B21B6">
                      Electron chuyển hẳn từ {atomA} sang {atomB} → hai ion trái dấu hút nhau
                    </text>
                  </g>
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
