import React, { useState } from 'react';
import { GROUP_TRENDS_DATA } from '../../data/interactiveSlidersData';
import { playSound } from '../../utils/helpers';

function fmtComma(val) {
  return String(val).replace('.', ',');
}

const GROUP_IDS = ['IA', 'IIA', 'VIIA', 'VIA'];

/**
 * Tab 5 — Thanh trượt xu hướng Nhóm A theo chiều dọc (IA, IIA, VIIA, VIA).
 * Minh họa tăng số lớp electron (2 → 5/6), giãn dài liên kết E–OH / H–X và bẫy ngoại lệ HF, Be(OH)₂, H₂O.
 */
const GroupTrendsSlider = React.memo(function GroupTrendsSlider({ soundEnabled = false }) {
  const [groupId, setGroupId] = useState('VIIA');
  const [stepIdx, setStepIdx] = useState(0);

  const group = GROUP_TRENDS_DATA[groupId] || GROUP_TRENDS_DATA.VIIA;
  const safeIdx = Math.min(stepIdx, group.items.length - 1);
  const current = group.items[safeIdx];

  const handleGroupChange = (nextId) => {
    setGroupId(nextId);
    setStepIdx(0);
    playSound('click', soundEnabled);
  };

  // Tọa độ mô hình lớp vỏ bên trái SVG (tăng số vòng từ 2 → 5/6)
  const shellCx = 132;
  const shellCy = 104;
  const maxOuterR = 24 + current.shells * 11; // 2 lớp → 46px; 5 lớp → 79px; 6 lớp → 90px
  const shellRadii = Array.from({ length: current.shells }, (_, i) => {
    const frac = (i + 1) / current.shells;
    return Math.round((18 + frac * (maxOuterR - 18)) * 10) / 10;
  });

  // Tọa độ mô hình kéo giãn liên kết bên phải SVG
  const leftAtomX = 310;
  const bondLenPx = 68 + safeIdx * 24; // 68 → 140 px giãn dài rõ rệt
  const rightAtomX = leftAtomX + bondLenPx;
  const isHydroxideGroup = group.bondModel === 'E-OH';
  const leftAtomR = isHydroxideGroup ? 17 + safeIdx * 4 : 15;
  const rightAtomR = isHydroxideGroup ? 18 : 16 + safeIdx * 4;

  return (
    <div className="space-y-3" data-testid="p3-tab-groups-panel">
      {/* Sub-pill chọn 4 nhóm A */}
      <div className="bg-white rounded-xl p-3 border border-slate-200 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {GROUP_IDS.map((gid) => {
              const g = GROUP_TRENDS_DATA[gid];
              const active = gid === groupId;
              return (
                <button
                  key={gid}
                  type="button"
                  data-testid={`gt-group-${gid}`}
                  onClick={() => handleGroupChange(gid)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border cursor-pointer transition ${
                    active
                      ? 'bg-[#1B263B] text-white border-[#1B263B]'
                      : 'bg-slate-50 text-[#1B263B] border-slate-200 hover:border-[#E84A27]'
                  }`}
                >
                  {g.tabLabel}
                </button>
              );
            })}
          </div>
          <span className="text-xs font-extrabold text-[#E84A27]">{group.title}</span>
        </div>

        {/* Hàng pill chọn từng chất từ trên xuống dưới + Range slider */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-slate-100">
          {group.items.map((it, idx) => {
            const active = idx === safeIdx;
            return (
              <button
                key={it.formula}
                type="button"
                data-testid={`gt-item-${it.symbol}`}
                onClick={() => {
                  setStepIdx(idx);
                  playSound('click', soundEnabled);
                }}
                className={`px-2.5 py-1 rounded-lg text-xs font-extrabold border cursor-pointer transition ${
                  active
                    ? it.isTrap
                      ? 'bg-amber-500 text-white border-amber-600'
                      : 'bg-[#E84A27] text-white border-[#E84A27]'
                    : it.isTrap
                      ? 'bg-amber-50 text-amber-900 border-amber-300'
                      : 'bg-slate-50 text-[#1B263B] border-slate-200 hover:border-[#E84A27]'
                }`}
              >
                {it.isTrap ? `⚠️ ${it.formula}` : it.formula} (CK {it.period})
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3">
          <span className="text-[11px] font-extrabold text-slate-600 shrink-0">
            Đầu nhóm ({group.items[0].formula})
          </span>
          <input
            type="range"
            min={0}
            max={group.items.length - 1}
            step={1}
            value={safeIdx}
            aria-label="Thanh trượt từ trên xuống dưới trong nhóm A"
            data-testid="gt-range-input"
            onChange={(e) => setStepIdx(Number(e.target.value))}
            className="flex-1 accent-[#E84A27] cursor-pointer"
          />
          <span className="text-[11px] font-extrabold text-slate-600 shrink-0">
            Cuối nhóm ({group.items[group.items.length - 1].formula})
          </span>
        </div>
      </div>

      {/* SVG động: Trái = tăng số lớp e (r phình to), Phải = liên kết giãn dài dễ đứt */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center">
        <div className="lg:col-span-7 bg-white rounded-2xl p-3 border border-slate-200 space-y-2">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="px-3 py-0.5 rounded-full bg-[#1B263B] text-white text-xs font-black font-mono">
              {current.formula} · {current.shells} lớp electron
            </span>
            <span
              className={`px-3 py-0.5 rounded-full border text-xs font-extrabold ${
                current.isTrap
                  ? 'bg-amber-50 text-amber-900 border-amber-300'
                  : 'bg-orange-50 text-[#E84A27] border-orange-200'
              }`}
            >
              {current.strengthLabel}
            </span>
          </div>

          <svg
            viewBox="0 0 540 206"
            className="w-full h-auto"
            role="img"
            aria-label={`Mô phỏng nhóm ${group.id}: ${current.formula} có ${current.shells} lớp electron`}
            data-testid="gt-svg"
          >
            {/* Vòng lớp electron phình to dần từ trên xuống dưới */}
            {shellRadii.map((r, i) => (
              <circle
                key={i}
                cx={shellCx}
                cy={shellCy}
                r={r}
                fill={i === shellRadii.length - 1 ? '#EFF6FF' : 'none'}
                fillOpacity={i === shellRadii.length - 1 ? '0.45' : '0'}
                stroke={i === shellRadii.length - 1 ? '#1B263B' : '#94A3B8'}
                strokeWidth={i === shellRadii.length - 1 ? '2.2' : '1.3'}
              />
            ))}
            <circle cx={shellCx} cy={shellCy} r="15" fill="#1B263B" />
            <text x={shellCx} y={shellCy + 4} textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#FFFFFF">
              {current.symbol}
            </text>
            <text x={shellCx} y="198" textAnchor="middle" fontSize="10" fontWeight="800" fill="#1B263B">
              {current.shells} lớp e · r ≈ {current.radiusPm} pm
            </text>

            {/* Đường phân cách */}
            <line x1="250" y1="18" x2="250" y2="192" stroke="#E2E8F0" strokeWidth="1.2" strokeDasharray="3 3" />

            {/* Khung phải: Liên kết E–OH hoặc H–X giãn dài dần */}
            <text x="395" y="24" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#1B263B">
              {isHydroxideGroup ? 'Độ dài liên kết M–OH (tách OH⁻)' : 'Độ dài liên kết H–X (tách H⁺)'}
            </text>

            {/* Nét liên kết giãn dài & mảnh dần khi đi xuống đáy nhóm */}
            <line
              x1={leftAtomX + leftAtomR}
              y1="104"
              x2={rightAtomX - rightAtomR}
              y2="104"
              stroke={safeIdx >= 2 ? '#E84A27' : '#1B263B'}
              strokeWidth={Math.max(1.8, 3.6 - safeIdx * 0.55)}
              strokeDasharray={safeIdx === 3 ? '6 4' : 'none'}
            />

            {/* Nguyên tử trái */}
            <circle
              cx={leftAtomX}
              cy="104"
              r={leftAtomR}
              fill={isHydroxideGroup ? '#EFF6FF' : '#F8FAFC'}
              stroke="#1B263B"
              strokeWidth="2.2"
            />
            <text x={leftAtomX} y="109" textAnchor="middle" fontSize="13" fontWeight="900" fill="#1B263B">
              {isHydroxideGroup ? current.symbol : 'H'}
            </text>

            {/* Nguyên tử / nhóm phải */}
            <circle
              cx={rightAtomX}
              cy="104"
              r={rightAtomR}
              fill={isHydroxideGroup ? '#FEF2F2' : '#FFF7ED'}
              stroke={isHydroxideGroup ? '#DC2626' : '#E84A27'}
              strokeWidth="2.2"
            />
            <text x={rightAtomX} y="109" textAnchor="middle" fontSize="12.5" fontWeight="900" fill="#1B263B">
              {isHydroxideGroup ? 'OH' : current.symbol}
            </text>

            {/* Nếu là HF hoặc H₂O: hiện thêm nét đứt đỏ #DC2626 LK Hydrogen */}
            {current.hasHBondNote && (
              <g>
                <line
                  x1={rightAtomX + rightAtomR + 4}
                  y1="104"
                  x2={Math.min(526, rightAtomX + rightAtomR + 48)}
                  y2="104"
                  stroke="#DC2626"
                  strokeWidth="4"
                  strokeDasharray="5 4"
                  strokeLinecap="round"
                />
                <text x="395" y="156" textAnchor="middle" fontSize="10" fontWeight="800" fill="#DC2626">
                  ··· Có LK Hydrogen bền giữa các phân tử
                </text>
              </g>
            )}

            <text x="395" y="182" textAnchor="middle" fontSize="10" fontWeight="800" fill="#475569">
              {current.bondEnergyKj ? (
                <>
                  E<tspan dy="2" fontSize="8">b</tspan><tspan dy="-2"> ≈ {current.bondEnergyKj} kJ/mol{current.bondLengthPm ? ` · d = ${current.bondLengthPm} pm` : ''} (tham khảo)</tspan>
                </>
              ) : (
                `r(${current.symbol}) ≈ ${current.radiusPm} pm · χ = ${fmtComma(current.en)}`
              )}
            </text>
          </svg>

          {current.hasHBondNote && (
            <div className="rounded-xl bg-red-50 border border-red-200 px-3 py-1.5 text-[11px] font-bold text-red-900 text-center">
              💡 <b>{current.formula}</b> có Liên kết Hydrogen (···) mạnh — xem mô phỏng trực quan sâu hơn tại <b>Mục 6 (Hydrogen &amp; t° sôi)</b>.
            </div>
          )}
        </div>

        {/* 2 thanh chỉ số ngược chiều + giải thích */}
        <div className="lg:col-span-5 space-y-2.5">
          <div className="bg-white rounded-xl p-3 border border-slate-200 space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-extrabold text-[#1B263B]">{group.metricUpLabel}</span>
              <span className="font-mono font-black text-[#E84A27]">{current.strengthScore}%</span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#E84A27] transition-all duration-200"
                style={{ width: `${current.strengthScore}%` }}
              />
            </div>
          </div>

          <div className="bg-white rounded-xl p-3 border border-slate-200 space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-extrabold text-[#1B263B]">{group.metricDownLabel}</span>
              <span className="font-mono font-black text-[#1B263B]">
                {current.bondEnergyKj ? `${current.bondEnergyKj} kJ/mol` : `χ = ${fmtComma(current.en)}`}
              </span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#1B263B] transition-all duration-200"
                style={{ width: `${current.bondHoldScore}%` }}
              />
            </div>
          </div>

          <div
            className={`rounded-xl p-3 border text-xs leading-relaxed ${
              current.isTrap
                ? 'bg-amber-50 border-amber-300 text-amber-950 font-semibold'
                : 'bg-white border-slate-200 text-slate-700'
            }`}
          >
            <b className="text-[#1B263B]">{current.formula}:</b> {current.note}
          </div>

          <div className="rounded-xl bg-slate-100 border border-slate-200 p-2.5 text-[11px] text-slate-600 leading-relaxed">
            {group.summaryNote}
          </div>
        </div>
      </div>
    </div>
  );
});

export default GroupTrendsSlider;
