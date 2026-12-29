import React, { useEffect, useState } from 'react';
import { AlertTriangle, Lightbulb } from '../Icons';
import { GROUP_TRENDS_DATA } from '../../data/interactiveSlidersData';
import { playSound } from '../../utils/helpers';
import { AtomBall, BondStick, HBondLine } from './ChemSvgPrimitives';
import { CHEM_INK, LUC } from '../../config/chemVisualPalette';
import ChemText from './ChemText';

function fmtComma(val) {
  return String(val).replace('.', ',');
}

function useIsNarrowScreen(maxWidth = 639) {
  const [narrow, setNarrow] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth <= maxWidth;
  });
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const onResize = () => setNarrow(window.innerWidth <= maxWidth);
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [maxWidth]);
  return narrow;
}

const GROUP_IDS = ['IA', 'IIA', 'VIIA', 'VIA'];

/**
 * Tab 5 — Thanh trượt xu hướng Nhóm A theo chiều dọc (IA, IIA, VIIA, VIA).
 * Minh họa tăng số lớp electron (2 → 5/6), giãn dài liên kết E–OH / H–X và bẫy ngoại lệ HF, Be(OH)₂, H₂O.
 */
const GroupTrendsSlider = React.memo(function GroupTrendsSlider({ soundEnabled = false }) {
  const [groupId, setGroupId] = useState('VIIA');
  const [stepIdx, setStepIdx] = useState(0);
  const isNarrow = useIsNarrowScreen(639);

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
                {it.isTrap ? (<span className="inline-flex items-center gap-1"><AlertTriangle className="w-3 h-3 shrink-0" /><span>{it.formula}</span></span>) : it.formula} (CK {it.period})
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
            viewBox={isNarrow ? '0 0 320 356' : '0 0 540 206'}
            className="w-full max-w-[540px] mx-auto h-auto"
            role="img"
            aria-label={`Mô phỏng nhóm ${group.id}: ${current.formula} có ${current.shells} lớp electron`}
            data-testid="gt-svg"
            fontFamily='"Inter Variable", Inter, system-ui, sans-serif'
          >
            {isNarrow ? (
              <>
                {/* Khối trên: Mô hình lớp vỏ electron */}
                {shellRadii.map((r, i) => (
                  <circle
                    key={i}
                    cx={160}
                    cy={92}
                    r={Math.round(r * 0.88 * 10) / 10}
                    fill={i === shellRadii.length - 1 ? '#EFF6FF' : 'none'}
                    fillOpacity={i === shellRadii.length - 1 ? '0.45' : '0'}
                    stroke={i === shellRadii.length - 1 ? CHEM_INK.navy : '#94A3B8'}
                    strokeWidth={i === shellRadii.length - 1 ? '2.2' : '1.3'}
                  />
                ))}
                <AtomBall x={160} y={92} r={16} element={current.symbol} label={current.symbol} fontSize={14} />
                <text x={160} y="190" textAnchor="middle" fontSize="14.5" fontWeight="700" fill={CHEM_INK.navy}>
                  {current.shells} lớp e · r ≈ {current.radiusPm} pm
                </text>

                <line x1="20" y1="204" x2="300" y2="204" stroke="#E2E8F0" strokeWidth="1.2" strokeDasharray="3 3" />

                {/* Khối dưới: Độ dài liên kết */}
                <text x="160" y="228" textAnchor="middle" fontSize="14" fontWeight="700" fill={CHEM_INK.navy}>
                  {isHydroxideGroup ? 'Độ dài liên kết M–OH (tách OH⁻)' : 'Độ dài liên kết H–X (tách H⁺)'}
                </text>
                {(() => {
                  const mBond = Math.min(136, bondLenPx);
                  const mLeft = Math.round(160 - mBond / 2);
                  const mRight = Math.round(160 + mBond / 2);
                  return (
                    <>
                      <BondStick
                        x1={mLeft + leftAtomR - 2}
                        y1={276}
                        x2={mRight - rightAtomR + 2}
                        y2={276}
                        width={Math.max(4, 7 - safeIdx * 0.7)}
                      />
                      <AtomBall
                        x={mLeft}
                        y={276}
                        r={leftAtomR}
                        element={isHydroxideGroup ? current.symbol : 'H'}
                        label={isHydroxideGroup ? current.symbol : 'H'}
                        fontSize={14}
                      />
                      <AtomBall
                        x={mRight}
                        y={276}
                        r={rightAtomR}
                        element={isHydroxideGroup ? 'O' : current.symbol}
                        label={isHydroxideGroup ? 'OH' : current.symbol}
                        fontSize={14}
                      />
                      {current.hasHBondNote && (
                        <>
                          <HBondLine x1={mRight + rightAtomR + 6} y1={276} x2={Math.min(308, mRight + rightAtomR + 40)} y2={276} />
                          <text x="160" y="320" textAnchor="middle" fontSize="14" fontWeight="700" fill={LUC.hb.mau}>
                            Có liên kết hydrogen giữa các phân tử
                          </text>
                        </>
                      )}
                    </>
                  );
                })()}
                <text x="160" y={current.hasHBondNote ? '344' : '334'} textAnchor="middle" fontSize="14" fontWeight="600" fill={CHEM_INK.phu}>
                  {current.bondEnergyKj ? (
                    <>
                      E<tspan dy="3" fontSize="72%">b</tspan><tspan dy="-3">{'\u200B'} ≈ {current.bondEnergyKj} kJ/mol{current.bondLengthPm ? ` · d = ${current.bondLengthPm} pm` : ''}</tspan>
                    </>
                  ) : (
                    `r(${current.symbol}) ≈ ${current.radiusPm} pm · χ = ${fmtComma(current.en)}`
                  )}
                </text>
              </>
            ) : (
              <>
                {/* Vòng lớp electron phình to dần từ trên xuống dưới */}
                {shellRadii.map((r, i) => (
                  <circle
                    key={i}
                    cx={shellCx}
                    cy={shellCy}
                    r={r}
                    fill={i === shellRadii.length - 1 ? '#EFF6FF' : 'none'}
                    fillOpacity={i === shellRadii.length - 1 ? '0.45' : '0'}
                    stroke={i === shellRadii.length - 1 ? CHEM_INK.navy : '#94A3B8'}
                    strokeWidth={i === shellRadii.length - 1 ? '2.2' : '1.3'}
                  />
                ))}
                <AtomBall x={shellCx} y={shellCy} r={16} element={current.symbol} label={current.symbol} fontSize={13.5} />
                <text x={shellCx} y="200" textAnchor="middle" fontSize="13.5" fontWeight="700" fill={CHEM_INK.navy}>
                  {current.shells} lớp e · r ≈ {current.radiusPm} pm
                </text>

                {/* Đường phân cách */}
                <line x1="250" y1="18" x2="250" y2="192" stroke="#E2E8F0" strokeWidth="1.2" strokeDasharray="3 3" />

                {/* Khung phải: Liên kết E–OH hoặc H–X (liên kết cộng hóa trị luôn vẽ nét liền, kể cả H–Te) */}
                <text x="395" y="24" textAnchor="middle" fontSize="13.5" fontWeight="700" fill={CHEM_INK.navy}>
                  {isHydroxideGroup ? 'Độ dài liên kết M–OH (tách OH⁻)' : 'Độ dài liên kết H–X (tách H⁺)'}
                </text>

                <BondStick
                  x1={leftAtomX + leftAtomR - 2}
                  y1={104}
                  x2={rightAtomX - rightAtomR + 2}
                  y2={104}
                  width={Math.max(4, 7 - safeIdx * 0.7)}
                />

                {/* Nguyên tử trái */}
                <AtomBall
                  x={leftAtomX}
                  y={104}
                  r={leftAtomR}
                  element={isHydroxideGroup ? current.symbol : 'H'}
                  label={isHydroxideGroup ? current.symbol : 'H'}
                  fontSize={14}
                />

                {/* Nguyên tử / nhóm phải */}
                <AtomBall
                  x={rightAtomX}
                  y={104}
                  r={rightAtomR}
                  element={isHydroxideGroup ? 'O' : current.symbol}
                  label={isHydroxideGroup ? 'OH' : current.symbol}
                  fontSize={14}
                />

                {/* Nếu là HF hoặc H₂O: hiện thêm nét đứt đỏ chuẩn LUC.hb */}
                {current.hasHBondNote && (
                  <g>
                    <HBondLine
                      x1={rightAtomX + rightAtomR + 6}
                      y1={104}
                      x2={Math.min(526, rightAtomX + rightAtomR + 48)}
                      y2={104}
                    />
                    <text x="395" y="156" textAnchor="middle" fontSize="13.5" fontWeight="700" fill={LUC.hb.mau}>
                      Có liên kết hydrogen giữa các phân tử
                    </text>
                  </g>
                )}

                <text x="395" y="186" textAnchor="middle" fontSize="13.5" fontWeight="600" fill={CHEM_INK.phu}>
                  {current.bondEnergyKj ? (
                    <>
                      E<tspan dy="3" fontSize="70%">b</tspan><tspan dy="-3">{'\u200B'} ≈ {current.bondEnergyKj} kJ/mol{current.bondLengthPm ? ` · d = ${current.bondLengthPm} pm` : ''}</tspan>
                    </>
                  ) : (
                    `r(${current.symbol}) ≈ ${current.radiusPm} pm · χ = ${fmtComma(current.en)}`
                  )}
                </text>
              </>
            )}
          </svg>

          {current.hasHBondNote && (
            <div className="rounded-xl bg-red-50 border border-red-200 px-3 py-1.5 text-[11px] font-bold text-red-900 text-center">
              <Lightbulb className="w-3.5 h-3.5 inline-block mr-1 align-[-2px] text-amber-600 shrink-0" /><b>{current.formula}</b> có Liên kết Hydrogen (···) mạnh – xem mô phỏng trực quan sâu hơn tại <b>Mục 6 (Hydrogen &amp; t° sôi)</b>.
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
              <span className="font-extrabold text-[#1B263B]">
                <ChemText text={group.metricDownLabel} />
              </span>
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
