import React, { useEffect, useMemo, useState } from 'react';
import {
  Play,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Flame,
  Zap,
} from '../Icons';
import {
  HALOGEN_LAB_REAGENTS,
  HALIDE_SALT_SOLUTIONS,
  simulateHalogenTubeExperiment,
  evaluateHalogenQuickPrediction,
  NAX_H2SO4_TUBES,
  SULFUR_REDUCTION_LADDER,
  getActiveSulfurStates,
  HX_BOND_ACID_SERIES,
  HX_BOND_ENERGIES,
  HX_CLASSIC_TRAPS,
} from '../../data/hk2Ch7HalogenData';
import { playSound } from '../../utils/helpers';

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
    const mq = typeof window.matchMedia === 'function' ? window.matchMedia(`(max-width: ${maxWidth}px)`) : null;
    if (mq?.addEventListener) mq.addEventListener('change', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      if (mq?.removeEventListener) mq.removeEventListener('change', onResize);
    };
  }, [maxWidth]);
  return narrow;
}

// Bảng màu hiển thị riêng tầng Presentation (thống nhất với Lab Nhận biết lớp 10)
const LIQUID_FILL_MAP = {
  clear: '#EEF6FB',
  clear_bubbling: '#DBEAFE',
  clear_precip: '#EEF6FB',
  clear_after_hexane: '#EEF6FB',
  chlorine_water: '#ECFCCB',
  bromine_water: '#FDBA74',
  iodine_water: '#D97706',
  starch_blue_purple: '#312E81',
};

const HEXANE_FILL_MAP = {
  clear_organic: '#F8FAFC',
  cl2_pale_green: '#D9F99D',
  br2_orange_red: '#EA580C',
  i2_violet: '#9333EA',
};

const PRECIP_FILL_MAP = {
  agcl_white: '#FFFFFF',
  agbr_pale_yellow: '#FEF08A',
  agi_deep_yellow: '#EAB308',
  dark_ag: '#334155',
};

const HALOGEN_ATOM_STYLE = {
  F: { fill: '#CCFBF1', stroke: '#0D9488', text: '#0F766E' },
  Cl: { fill: '#DCFCE7', stroke: '#16A34A', text: '#15803D' },
  Br: { fill: '#FFEDD5', stroke: '#C2410C', text: '#9A3412' },
  I: { fill: '#E0E7FF', stroke: '#4F46E5', text: '#3730A3' },
};

const REAGENT_DROP_STYLE = {
  'F₂': { fill: '#FEF9C3', stroke: '#CA8A04' },
  'Cl₂': { fill: '#D9F99D', stroke: '#65A30D' },
  'Br₂': { fill: '#EA580C', stroke: '#9A3412' },
  'I₂': { fill: '#B45309', stroke: '#78350F' },
  'AgNO₃': { fill: '#F8FAFC', stroke: '#64748B' },
};

/* ==================== SVG ỐNG NGHIỆM TRẠM 1 ==================== */
function Station1TubeSvg({ sim, executed, reagent, salt, withHexane, hexaneShaken, withSunlight }) {
  const liquidColor = executed && sim ? LIQUID_FILL_MAP[sim.liquidToneKey] || '#EEF6FB' : '#E2E8F0';
  const hexaneColor =
    executed && sim && sim.hexaneLayerKey ? HEXANE_FILL_MAP[sim.hexaneLayerKey] || '#F8FAFC' : null;
  const precipColor =
    executed && sim && sim.precipitateKey ? PRECIP_FILL_MAP[sim.precipitateKey] || null : null;
  const isWhiteAgCl = Boolean(executed && sim?.precipitateKey === 'agcl_white');
  const hasGas = Boolean(executed && sim?.hasGas);

  return (
    <svg
      viewBox="0 0 260 248"
      className="w-full max-w-[260px] h-auto mx-auto"
      role="img"
      aria-label={`Ống nghiệm mô phỏng ${reagent} tác dụng ${salt}`}
      data-testid="ch7-st1-tube-svg"
    >
      <defs>
        <clipPath id="ch7_st1_clip">
          <path d="M 80 46 L 80 178 A 36 36 0 0 0 152 178 L 152 46 Z" />
        </clipPath>
      </defs>

      {/* Nền tương phản sau ống cho kết tủa trắng AgCl */}
      {isWhiteAgCl && (
        <rect x="64" y="128" width="104" height="86" rx="16" fill="#334155" opacity="0.24" />
      )}

      {/* Hiệu ứng tia nắng khi bật Chiếu ánh sáng */}
      {withSunlight && (
        <g>
          <text x="210" y="18" textAnchor="middle" fontSize="13" fontWeight="800" fill="#92400E">
            Ánh sáng
          </text>
          <circle cx="210" cy="39" r="13" fill="#FDE047" stroke="#F59E0B" strokeWidth="1.5" />
          <line x1="192" y1="52" x2="156" y2="74" stroke="#F59E0B" strokeWidth="2" strokeDasharray="4 3" />
          <line x1="200" y1="58" x2="160" y2="92" stroke="#F59E0B" strokeWidth="2" strokeDasharray="4 3" />
        </g>
      )}

      {/* Ống nhỏ giọt phía trên */}
      <path d="M 109 8 L 123 8 L 120 28 L 112 28 Z" fill="#CBD5E1" stroke="#475569" strokeWidth="1.5" />
      <rect x="102" y="4" width="28" height="7" rx="3.5" fill="#1B263B" />
      {executed && (() => {
        const dropStyle = REAGENT_DROP_STYLE[reagent] || REAGENT_DROP_STYLE['AgNO₃'];
        return (
          <circle
            data-testid="ch7-st1-reagent-drop"
            cx="116"
            cy="37"
            r="4.2"
            fill={dropStyle.fill}
            stroke={dropStyle.stroke}
            strokeWidth="1.3"
          />
        );
      })()}
      <text x="44" y="24" textAnchor="middle" fontSize="13" fontWeight="800" fill="#C93C1B">
        + {reagent}
      </text>

      {/* Miệng ống nghiệm */}
      <rect x="72" y="40" width="88" height="8" rx="4" fill="#CBD5E1" stroke="#64748B" strokeWidth="1.5" />

      {/* Nội dung bên trong ống */}
      <g clipPath="url(#ch7_st1_clip)">
        {/* Lớp nước / dung dịch chính */}
        <rect
          data-testid="ch7-st1-water-rect"
          x="76"
          y={withHexane && executed ? 120 : 94}
          width="80"
          height="122"
          fill={liquidColor}
          opacity={executed ? 0.94 : 0.45}
        />

        {/* Lớp dung môi hữu cơ Hexane nổi phía trên */}
        {hexaneColor && (
          <g>
            <rect
              data-testid="ch7-st1-hexane-rect"
              x="76"
              y="84"
              width="80"
              height="36"
              fill={hexaneColor}
              opacity="0.94"
            />
            <line x1="78" y1="120" x2="154" y2="120" stroke="#334155" strokeWidth="1.8" strokeDasharray="3 2" />
          </g>
        )}

        {/* Kết tủa lắng đáy */}
        {precipColor && (
          <path
            d="M 78 176 Q 116 166 154 176 L 154 216 L 78 216 Z"
            fill={precipColor}
            stroke={isWhiteAgCl ? '#475569' : '#64748B'}
            strokeWidth={isWhiteAgCl ? '2.2' : '1.4'}
          />
        )}

        {/* Bọt khí O₂↑ mãnh liệt khi sục F₂ */}
        {hasGas && (
          <g fill="#FFFFFF" stroke="#0284C7" strokeWidth="1.4">
            <circle cx="100" cy="168" r="5" />
            <circle cx="128" cy="152" r="6" />
            <circle cx="110" cy="134" r="4.5" />
            <circle cx="132" cy="114" r="5.5" />
            <circle cx="104" cy="96" r="4" />
            <circle cx="122" cy="74" r="4.5" />
            <circle cx="112" cy="58" r="3.5" />
          </g>
        )}
      </g>

      {/* Thành ống thủy tinh */}
      <path
        d="M 80 46 L 80 178 A 36 36 0 0 0 152 178 L 152 46"
        fill="none"
        stroke="#475569"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <line x1="89" y1="56" x2="89" y2="172" stroke="#FFFFFF" strokeWidth="3" opacity="0.6" strokeLinecap="round" />

      {/* Nhãn chú thích tầng Hexane và lớp Nước */}
      {hexaneColor && (
        <g>
          <line x1="154" y1="102" x2="168" y2="102" stroke="#1B263B" strokeWidth="1.5" />
          <text x="172" y="100" fontSize="13" fontWeight="800" fill="#1B263B">
            Hexane
          </text>
          <text x="172" y="115" fontSize="12" fontWeight="700" fill="#475569">
            {hexaneShaken ? '(đã chiết)' : '(chưa lắc)'}
          </text>

          <line x1="154" y1="154" x2="168" y2="154" stroke="#475569" strokeWidth="1.4" />
          <text x="172" y="152" fontSize="13" fontWeight="800" fill="#475569">
            Nước
          </text>
          <text x="172" y="167" fontSize="12" fontWeight="700" fill="#475569">
            {hexaneShaken ? '(nhạt màu)' : '(lớp dưới)'}
          </text>
        </g>
      )}

      {/* Nhãn muối dưới đáy ống */}
      <rect x="74" y="220" width="84" height="24" rx="8" fill="#1B263B" />
      <text x="116" y="236" textAnchor="middle" fontSize="13" fontWeight="800" fill="#FFFFFF">
        {salt} (aq)
      </text>
    </svg>
  );
}

/* ==================== SVG ỐNG NGHIỆM / CỐC NHỰA TRẠM 2 (NaX RẮN + H₂SO₄ ĐẶC) ==================== */
function SolidSaltTubeSvg({ tube, heated }) {
  const vaporCfg = {
    hf_mist: { vapor: '#CBD5E1', liquid: '#EEF6FB', solidBottom: '#F8FAFC', sulfurPrecip: false },
    hcl_mist: { vapor: '#CBD5E1', liquid: '#EEF6FB', solidBottom: '#F8FAFC', sulfurPrecip: false },
    br2_vapor: { vapor: '#EA580C', liquid: '#FDBA74', solidBottom: '#FED7AA', sulfurPrecip: false },
    i2_vapor_sulfur: { vapor: '#7E22CE', liquid: '#DDD6FE', solidBottom: '#FDE047', sulfurPrecip: true },
  }[tube.visualKey] || { vapor: '#CBD5E1', liquid: '#EEF6FB', solidBottom: '#F8FAFC', sulfurPrecip: false };

  // Riêng NaF: vẽ cốc nhựa (PE) thay cho ống thủy tinh vì HF ăn mòn thủy tinh
  if (tube.id === 'naf') {
    return (
      <div className="flex flex-col items-center gap-1" data-testid="ch7-st2-plastic-beaker">
        <svg
          viewBox="0 0 130 156"
          className="w-28 h-auto mx-auto"
          role="img"
          aria-label="Cốc nhựa chứa NaF rắn tác dụng H₂SO₄ đặc vì HF ăn mòn thủy tinh"
        >
          <defs>
            <clipPath id="ch7_st2_beaker_naf">
              <path d="M 28 42 L 34 130 Q 35 138 44 138 L 86 138 Q 95 138 96 130 L 102 42 Z" />
            </clipPath>
          </defs>

          {heated && (
            <g opacity="0.88">
              <ellipse cx="56" cy="24" rx="13" ry="7" fill={vaporCfg.vapor} />
              <ellipse cx="74" cy="15" rx="15" ry="8" fill={vaporCfg.vapor} />
              <ellipse cx="64" cy="34" rx="18" ry="6" fill={vaporCfg.vapor} />
            </g>
          )}

          {/* Thân cốc nhựa mờ (polyethylene) */}
          <path
            d="M 20 38 L 28 42 L 34 130 Q 35 138 44 138 L 86 138 Q 95 138 96 130 L 102 42 L 106 38 Z"
            fill="#E2E8F0"
            fillOpacity="0.65"
            stroke="#475569"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />

          <g clipPath="url(#ch7_st2_beaker_naf)">
            {heated && (
              <rect x="28" y="84" width="76" height="58" fill={vaporCfg.liquid} opacity="0.92" />
            )}
            <path
              d="M 32 118 Q 65 112 98 118 L 98 140 L 32 140 Z"
              fill="#FFFFFF"
              stroke="#94A3B8"
              strokeWidth="1.2"
            />
            {heated && (
              <g fill="#FFFFFF" stroke="#475569" strokeWidth="1.1">
                <circle cx="56" cy="106" r="3" />
                <circle cx="72" cy="98" r="3.4" />
                <circle cx="63" cy="88" r="2.6" />
              </g>
            )}
          </g>

          {/* Vạch chia và nhãn nhựa PE trên thân cốc */}
          <line x1="82" y1="64" x2="94" y2="64" stroke="#64748B" strokeWidth="1.5" />
          <line x1="84" y1="84" x2="94" y2="84" stroke="#64748B" strokeWidth="1.5" />
          <line x1="84" y1="104" x2="93" y2="104" stroke="#64748B" strokeWidth="1.5" />
          <text x="64" y="76" textAnchor="middle" fontSize="13" fontWeight="900" fill="#1B263B">
            Cốc nhựa
          </text>

          {heated && (
            <path
              d="M 65 154 C 57 154, 56 145, 65 139 C 74 145, 73 154, 65 154 Z"
              fill="#C93C1B"
              stroke="#F59E0B"
              strokeWidth="1.2"
            />
          )}
        </svg>
        <span className="px-2.5 py-0.5 rounded-full bg-[#FFFBEB] border border-amber-300 text-[13px] font-bold text-[#92400E]">
          HF ăn mòn thủy tinh
        </span>
      </div>
    );
  }

  return (
    <svg
      viewBox="0 0 110 155"
      className="w-24 h-auto mx-auto"
      role="img"
      aria-label={`Ống nghiệm ${tube.saltFormula} tác dụng H₂SO₄ đặc`}
    >
      <defs>
        <clipPath id={`ch7_st2_clip_${tube.id}`}>
          <path d="M 32 36 L 32 118 A 23 23 0 0 0 78 118 L 78 36 Z" />
        </clipPath>
      </defs>

      {/* Làn hơi bay lên miệng ống khi đã đun */}
      {heated && (
        <g opacity="0.88">
          <ellipse cx="48" cy="24" rx="11" ry="7" fill={vaporCfg.vapor} />
          <ellipse cx="62" cy="15" rx="13" ry="8" fill={vaporCfg.vapor} />
          <ellipse cx="54" cy="34" rx="15" ry="6" fill={vaporCfg.vapor} />
        </g>
      )}

      {/* Miệng ống */}
      <rect x="26" y="30" width="58" height="6" rx="3" fill="#CBD5E1" stroke="#64748B" strokeWidth="1.4" />

      <g clipPath={`url(#ch7_st2_clip_${tube.id})`}>
        {heated && (
          <rect x="30" y="76" width="50" height="66" fill={vaporCfg.liquid} opacity="0.9" />
        )}
        {/* Tinh thể muối rắn ở đáy ống */}
        <path
          d="M 32 118 Q 55 110 78 118 L 78 144 L 32 144 Z"
          fill={heated ? vaporCfg.solidBottom : '#FFFFFF'}
          stroke="#94A3B8"
          strokeWidth="1.2"
        />
        {/* Cặn vàng S↓ cho ống NaI */}
        {heated && vaporCfg.sulfurPrecip && (
          <g fill="#EAB308" stroke="#A16207" strokeWidth="0.8">
            <circle cx="46" cy="124" r="4" />
            <circle cx="58" cy="127" r="4.5" />
            <circle cx="65" cy="121" r="3.5" />
          </g>
        )}
        {/* Bọt khí thoát ra khi đun */}
        {heated && (
          <g fill="#FFFFFF" stroke="#475569" strokeWidth="1">
            <circle cx="48" cy="102" r="3" />
            <circle cx="60" cy="92" r="3.5" />
            <circle cx="52" cy="82" r="2.6" />
          </g>
        )}
      </g>

      {/* Thành ống */}
      <path d="M 32 36 L 32 118 A 23 23 0 0 0 78 118 L 78 36" fill="none" stroke="#475569" strokeWidth="2.4" />
      <line x1="39" y1="44" x2="39" y2="112" stroke="#FFFFFF" strokeWidth="2.4" opacity="0.6" strokeLinecap="round" />

      {/* Ngọn lửa đun nhẹ dưới đáy ống khi kích hoạt */}
      {heated && (
        <path
          d="M 55 152 C 47 152, 46 143, 55 137 C 64 143, 63 152, 55 152 Z"
          fill="#C93C1B"
          stroke="#F59E0B"
          strokeWidth="1.2"
        />
      )}
    </svg>
  );
}

/* ==================== SVG VI MÔ 4 PHÂN TỬ H–X (TRẠM 3) ==================== */
function MicroHXComparisonSvg({ inWater }) {
  const isNarrow = useIsNarrowScreen(639);
  const hR = 11;

  // Bố cục dọc dành riêng cho màn hình hẹp (390px) để mọi chữ SVG hiển thị >= 13px và không tràn mép
  if (isNarrow) {
    return (
      <svg
        key="micro-hx-narrow"
        viewBox="0 0 360 532"
        className="w-full h-auto bg-white rounded-2xl border border-slate-200"
        role="img"
        aria-label="So sánh vi mô bán kính nguyên tử X và độ dài liên kết H–X của HF, HCl, HBr, HI"
        data-testid="ch7-st3-micro-svg"
        fontFamily='"Inter Variable", Inter, system-ui, sans-serif'
      >
        <rect x="4" y="4" width="352" height="524" rx="12" fill="#F8FAFC" stroke="#E2E8F0" />
        <text x="180" y="25" textAnchor="middle" fontSize="14" fontWeight="800" fill="#1B263B">
          {inWater ? (
            'Trong nước (H₂O): tách H⁺ + X⁻'
          ) : (
            <>
              Bán kính X tăng → d tăng → E<tspan dy="2.5" fontSize="10">b</tspan><tspan dy="-2.5"> giảm</tspan>
            </>
          )}
        </text>

        {HX_BOND_ACID_SERIES.map((mol, idx) => {
          const boxY = 36 + idx * 122;
          const centerY = boxY + 57;
          const xR = Math.min(22, mol.atomRadiusPx);
          const style = HALOGEN_ATOM_STYLE[mol.xSymbol];
          const baseBondPx = 32 + (mol.bondLengthPm - 92) * 0.48;
          const extraSplit = inWater ? (mol.isWeakAcid ? 4 : 20) : 0;
          const totalDist = baseBondPx + extraSplit;
          const hX = 72 - totalDist / 2;
          const xX = 72 + totalDist / 2;
          const lineX1 = hX + hR + 1;
          const lineX2 = xX - xR - 1;

          return (
            <g key={`narrow-${mol.id}`}>
              <rect
                x="12"
                y={boxY}
                width="336"
                height="114"
                rx="12"
                fill={inWater ? (mol.isWeakAcid ? '#FFFBEB' : '#EFF6FF') : '#FFFFFF'}
                stroke={inWater ? (mol.isWeakAcid ? '#F59E0B' : '#93C5FD') : '#CBD5E1'}
                strokeWidth="1.4"
              />

              {/* Liên kết H–X */}
              {!inWater ? (
                <line
                  x1={lineX1}
                  y1={centerY}
                  x2={Math.max(lineX1 + 4, lineX2)}
                  y2={centerY}
                  stroke="#1B263B"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
              ) : mol.isWeakAcid ? (
                <g>
                  <line
                    x1={lineX1}
                    y1={centerY}
                    x2={Math.max(lineX1 + 4, lineX2)}
                    y2={centerY}
                    stroke="#1B263B"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  <line
                    x1={xX + xR + 4}
                    y1={centerY}
                    x2={xX + xR + 24}
                    y2={centerY}
                    stroke="#D61F1F"
                    strokeWidth="3"
                    strokeDasharray="5 4"
                  />
                </g>
              ) : (
                <line
                  x1={lineX1 + 2}
                  y1={centerY}
                  x2={Math.max(lineX1 + 6, lineX2 - 2)}
                  y2={centerY}
                  stroke="#94A3B8"
                  strokeWidth="1.8"
                  strokeDasharray="3 4"
                />
              )}

              {/* H / H⁺ */}
              <circle cx={hX} cy={centerY} r={hR} fill="#F1F5F9" stroke="#475569" strokeWidth="2" />
              <text x={hX} y={centerY + 4.5} textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#1B263B">
                {inWater && !mol.isWeakAcid ? 'H⁺' : 'H'}
              </text>

              {/* X / X⁻ */}
              <circle cx={xX} cy={centerY} r={xR} fill={style.fill} stroke={style.stroke} strokeWidth="2.4" />
              <text x={xX} y={centerY + 5} textAnchor="middle" fontSize="14.5" fontWeight="800" fill={style.text}>
                {inWater && !mol.isWeakAcid ? `${mol.xSymbol}⁻` : mol.xSymbol}
              </text>

              {/* 4 dòng rõ ràng >= 13.5px, không lặp năng lượng */}
              <text x="142" y={boxY + 24} fontSize="14.5" fontWeight="800" fill="#1B263B">
                {inWater ? `${mol.formula} · Acid: ${mol.acidStrength}` : mol.formula}
              </text>
              <text x="142" y={boxY + 48} fontSize="13.5" fontWeight="700" fill="#475569">
                d = {mol.bondLengthPm} pm
              </text>
              <text x="142" y={boxY + 72} fontSize="13.5" fontWeight="700" fill="#475569">
                E<tspan dy="2" fontSize="10.5">b</tspan><tspan dy="-2"> = {mol.bondEnergyKj} kJ/mol</tspan>
              </text>
              <text
                x="142"
                y={boxY + 98}
                fontSize="13.5"
                fontWeight="800"
                fill={
                  inWater
                    ? mol.isWeakAcid
                      ? '#92400E'
                      : '#1D4ED8'
                    : mol.isWeakAcid
                    ? '#92400E'
                    : '#C93C1B'
                }
              >
                {inWater
                  ? mol.isWeakAcid
                    ? 'Giữ chặt (LK Hydrogen)'
                    : `Phân li 100%: H⁺ + ${mol.xSymbol}⁻`
                  : `Acid: ${mol.acidStrength}`}
              </text>
            </g>
          );
        })}
      </svg>
    );
  }

  return (
    <svg
      key="micro-hx-wide"
      viewBox="0 0 760 220"
      className="w-full h-auto bg-white rounded-2xl border border-slate-200"
      role="img"
      aria-label="So sánh vi mô bán kính nguyên tử X và độ dài liên kết H–X của HF, HCl, HBr, HI"
      data-testid="ch7-st3-micro-svg"
      fontFamily='"Inter Variable", Inter, system-ui, sans-serif'
    >
      <rect x="6" y="6" width="748" height="208" rx="14" fill="#F8FAFC" stroke="#E2E8F0" />
      <text x="380" y="28" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#1B263B">
        {inWater
          ? 'Trạng thái trong nước (H₂O): HF giữ chặt (acid yếu) · HCl → HI phân li hoàn toàn thành H⁺ + X⁻'
          : 'Tỉ lệ vi mô: Bán kính X tăng (F < Cl < Br < I) → Độ dài H–X tăng (92 → 161 pm) → E'}
        {!inWater && <tspan dy="2.5" fontSize="10">b</tspan>}
        {!inWater && <tspan dy="-2.5"> giảm mạnh</tspan>}
      </text>

      {HX_BOND_ACID_SERIES.map((mol, idx) => {
        const boxX = 16 + idx * 184;
        const centerY = 104;
        const xR = mol.atomRadiusPx;
        const style = HALOGEN_ATOM_STYLE[mol.xSymbol];

        const baseBondPx = 38 + (mol.bondLengthPm - 92) * 0.62;
        const extraSplit = inWater ? (mol.isWeakAcid ? 4 : 28) : 0;
        const totalDist = baseBondPx + extraSplit;
        const hX = boxX + 86 - totalDist / 2;
        const xX = boxX + 86 + totalDist / 2;

        const lineX1 = hX + hR + 1;
        const lineX2 = xX - xR - 1;

        return (
          <g key={`wide-${mol.id}`}>
            <rect
              x={boxX}
              y="40"
              width="172"
              height="164"
              rx="12"
              fill={inWater ? (mol.isWeakAcid ? '#FFFBEB' : '#EFF6FF') : '#FFFFFF'}
              stroke={inWater ? (mol.isWeakAcid ? '#F59E0B' : '#93C5FD') : '#CBD5E1'}
              strokeWidth="1.3"
            />
            <text x={boxX + 86} y="59" textAnchor="middle" fontSize="14" fontWeight="800" fill="#1B263B">
              {mol.formula}
            </text>

            {!inWater ? (
              <line
                x1={lineX1}
                y1={centerY}
                x2={Math.max(lineX1 + 4, lineX2)}
                y2={centerY}
                stroke="#1B263B"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
            ) : mol.isWeakAcid ? (
              <g>
                <line
                  x1={lineX1}
                  y1={centerY}
                  x2={Math.max(lineX1 + 4, lineX2)}
                  y2={centerY}
                  stroke="#1B263B"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <line
                  x1={xX + xR + 4}
                  y1={centerY}
                  x2={boxX + 158}
                  y2={centerY}
                  stroke="#D61F1F"
                  strokeWidth="3"
                  strokeDasharray="6 4"
                />
                <text x={boxX + 86} y="152" textAnchor="middle" fontSize="12" fontWeight="800" fill="#92400E">
                  Giữ chặt (LK Hydrogen)
                </text>
              </g>
            ) : (
              <g>
                <line
                  x1={lineX1 + 2}
                  y1={centerY}
                  x2={Math.max(lineX1 + 6, lineX2 - 2)}
                  y2={centerY}
                  stroke="#94A3B8"
                  strokeWidth="1.5"
                  strokeDasharray="3 4"
                />
                <text x={(hX + xX) / 2} y={centerY - 12} textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#C93C1B">
                  Đứt
                </text>
                <text x={boxX + 86} y="152" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1D4ED8">
                  Phân li 100%: H⁺ + {mol.xSymbol}⁻
                </text>
              </g>
            )}

            <circle cx={hX} cy={centerY} r={hR} fill="#F1F5F9" stroke="#475569" strokeWidth="2" />
            <text x={hX} y={centerY + 4} textAnchor="middle" fontSize="12" fontWeight="800" fill="#1B263B">
              {inWater && !mol.isWeakAcid ? 'H⁺' : 'H'}
            </text>

            <circle cx={xX} cy={centerY} r={xR} fill={style.fill} stroke={style.stroke} strokeWidth="2.4" />
            <text x={xX} y={centerY + 4.5} textAnchor="middle" fontSize="13.5" fontWeight="800" fill={style.text}>
              {inWater && !mol.isWeakAcid ? `${mol.xSymbol}⁻` : mol.xSymbol}
            </text>

            <text x={boxX + 86} y="173" textAnchor="middle" fontSize="12" fontWeight="700" fill="#475569">
              d = {mol.bondLengthPm} pm · E<tspan dy="2" fontSize="9.5">b</tspan><tspan dy="-2"> = {mol.bondEnergyKj}</tspan>
            </text>
            <text
              x={boxX + 86}
              y="194"
              textAnchor="middle"
              fontSize="11.5"
              fontWeight="800"
              fill={mol.isWeakAcid ? '#92400E' : '#C93C1B'}
            >
              Acid: {mol.acidStrength}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/* ==================== COMPONENT CHÍNH: 3 TRẠM MÔ PHỎNG CHƯƠNG 7 ==================== */
export default function HalogenInteractiveLabPanel({
  soundEnabled = true,
  onAwardPoints,
}) {
  const [station, setStation] = useState('displacement'); // 'displacement' | 'h2so4_solid' | 'hx_acid'

  // ===== TRẠM 1 STATE =====
  const [reagent, setReagent] = useState('Cl₂');
  const [salt, setSalt] = useState('NaBr');
  const [withHexane, setWithHexane] = useState(false);
  const [hexaneShaken, setHexaneShaken] = useState(false);
  const [withStarch, setWithStarch] = useState(false);
  const [withSunlight, setWithSunlight] = useState(false);
  const [prediction, setPrediction] = useState('');
  const [executed, setExecuted] = useState(false);

  const st1Sim = useMemo(
    () =>
      simulateHalogenTubeExperiment({
        reagent,
        salt,
        withHexane,
        hexaneShaken,
        withStarch,
        withSunlight,
      }),
    [reagent, salt, withHexane, hexaneShaken, withStarch, withSunlight],
  );

  const predictionResult = useMemo(
    () => (executed && prediction ? evaluateHalogenQuickPrediction(st1Sim, prediction) : null),
    [executed, prediction, st1Sim],
  );

  const handleRunStation1 = () => {
    setExecuted(true);
    setHexaneShaken(false);
    if (prediction) {
      const check = evaluateHalogenQuickPrediction(st1Sim, prediction);
      if (check?.ok) {
        playSound('correct', soundEnabled);
        onAwardPoints?.(
          {
            id: `ch7_st1_${reagent}_${salt}`,
            topicName: 'Ch. 7: Đẩy Halogen & Nhận biết AgNO₃',
            title: `${reagent} + ${salt}`,
          },
          10,
        );
      } else {
        playSound('wrong', soundEnabled);
      }
    } else {
      playSound('snap', soundEnabled);
    }
  };

  // ===== TRẠM 2 STATE =====
  const [heatedIds, setHeatedIds] = useState([]);
  const activeSulfurStates = useMemo(() => getActiveSulfurStates(heatedIds), [heatedIds]);
  const allTubesHeated = heatedIds.length === NAX_H2SO4_TUBES.length;

  const toggleHeatTube = (tubeId) => {
    setHeatedIds((prev) => (prev.includes(tubeId) ? prev : [...prev, tubeId]));
    playSound('snap', soundEnabled);
  };

  const heatAllTubes = () => {
    setHeatedIds(NAX_H2SO4_TUBES.map((t) => t.id));
    playSound('correct', soundEnabled);
  };

  // ===== TRẠM 3 STATE =====
  const [inWater, setInWater] = useState(false);

  return (
    <div className="space-y-4" data-testid="halogen-interactive-lab-panel">
      {/* Thanh chọn 3 Trạm tương tác */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-xs space-y-3">
        <div>
          <div className="text-[13px] font-bold uppercase tracking-wide text-[#C93C1B]">
            Hóa học 10 KNTT · Chương 7: Nhóm Halogen &amp; Hydrogen Halide
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[#1B263B]">
            Phòng Lab Tương tác &amp; Bắt bẫy Kinh điển Nhóm Halogen
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {[
            { id: 'displacement', testId: 'ch7-station-1', label: '🧪 Trạm 1: Đẩy Halogen & Nhận biết AgNO₃' },
            { id: 'h2so4_solid', testId: 'ch7-station-2', label: '🔥 Trạm 2: 4 ống NaX (rắn) + H₂SO₄ đặc' },
            { id: 'hx_acid', testId: 'ch7-station-3', label: '🔬 Trạm 3: Vi mô H–X & Bẫy Acid HF → HI' },
          ].map((st) => (
            <button
              key={st.id}
              type="button"
              data-testid={st.testId}
              onClick={() => {
                setStation(st.id);
                playSound('click', soundEnabled);
              }}
              className={`min-h-[44px] px-3.5 py-2.5 rounded-xl text-[14px] font-bold border text-left cursor-pointer transition min-w-0 ${
                station === st.id
                  ? 'bg-[#1B263B] text-white border-[#1B263B] shadow-xs'
                  : 'bg-slate-50 text-[#1B263B] border-slate-200 hover:border-[#1B263B]'
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>
      </div>

      {/* ==================== TRẠM 1 ==================== */}
      {station === 'displacement' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4" data-testid="ch7-station1-area">
          {/* Cột điều khiển chọn chất & công tắc phụ trợ */}
          <div className="lg:col-span-7 bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-xs space-y-4">
            <div className="space-y-2">
              <div className="text-[13px] font-bold uppercase text-[#475569]">
                1. Chọn Thuốc thử (F₂, Cl₂, Br₂, I₂ hoặc AgNO₃):
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {HALOGEN_LAB_REAGENTS.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    data-testid={`ch7-reagent-${r.id}`}
                    onClick={() => {
                      setReagent(r.id);
                      setPrediction('');
                      setExecuted(false);
                      setHexaneShaken(false);
                      playSound('click', soundEnabled);
                    }}
                    className={`min-h-[44px] p-2.5 rounded-xl border text-left cursor-pointer transition min-w-0 box-border ${
                      reagent === r.id
                        ? 'bg-[#1B263B] text-white border-[#1B263B]'
                        : 'bg-slate-50 text-[#1B263B] border-slate-200 hover:border-[#1B263B]'
                    }`}
                  >
                    <div className="text-[15px] font-bold leading-snug">{r.id}</div>
                    <div className={`text-[13px] leading-tight mt-0.5 ${reagent === r.id ? 'text-slate-200' : 'text-[#475569]'}`}>
                      {r.subtitle}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-[13px] font-bold uppercase text-[#475569]">
                2. Chọn Ống nghiệm dung dịch muối Halide:
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {HALIDE_SALT_SOLUTIONS.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    data-testid={`ch7-salt-${s.id}`}
                    onClick={() => {
                      setSalt(s.id);
                      setPrediction('');
                      setExecuted(false);
                      setHexaneShaken(false);
                      playSound('click', soundEnabled);
                    }}
                    className={`min-h-[44px] px-3 py-2.5 rounded-xl border text-[15px] font-bold cursor-pointer transition min-w-0 box-border ${
                      salt === s.id
                        ? 'bg-[#1B263B] text-white border-[#1B263B]'
                        : 'bg-slate-50 text-[#1B263B] border-slate-200 hover:border-[#1B263B]'
                    }`}
                  >
                    {s.label} ({s.ion})
                  </button>
                ))}
              </div>
            </div>

            {/* 3 công tắc phụ trợ */}
            <div className="space-y-2">
              <div className="text-[13px] font-bold uppercase text-[#475569]">
                3. Công tắc phụ trợ quan sát hiện tượng:
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  data-testid="ch7-toggle-hexane"
                  onClick={() => {
                    setWithHexane((v) => !v);
                    setHexaneShaken(false);
                    playSound('click', soundEnabled);
                  }}
                  className={`min-h-[44px] px-3.5 py-2 rounded-xl text-[14px] font-bold border cursor-pointer transition ${
                    withHexane
                      ? 'bg-[#1B263B] text-white border-[#1B263B]'
                      : 'bg-slate-50 text-[#1B263B] border-slate-200 hover:border-[#1B263B]'
                  }`}
                >
                  🧪 Thêm lớp Hexane: {withHexane ? 'BẬT' : 'TẮT'}
                </button>
                <button
                  type="button"
                  data-testid="ch7-toggle-starch"
                  onClick={() => {
                    setWithStarch((v) => !v);
                    playSound('click', soundEnabled);
                  }}
                  className={`min-h-[44px] px-3.5 py-2 rounded-xl text-[14px] font-bold border cursor-pointer transition ${
                    withStarch
                      ? 'bg-[#1B263B] text-white border-[#1B263B]'
                      : 'bg-slate-50 text-[#1B263B] border-slate-200 hover:border-[#1B263B]'
                  }`}
                >
                  💧 Nhỏ Hồ tinh bột: {withStarch ? 'BẬT' : 'TẮT'}
                </button>
                <button
                  type="button"
                  data-testid="ch7-toggle-sunlight"
                  onClick={() => {
                    setWithSunlight((v) => !v);
                    playSound('click', soundEnabled);
                  }}
                  className={`min-h-[44px] px-3.5 py-2 rounded-xl text-[14px] font-bold border cursor-pointer transition ${
                    withSunlight
                      ? 'bg-[#FFFBEB] text-[#92400E] border-amber-500'
                      : 'bg-slate-50 text-[#1B263B] border-slate-200 hover:border-amber-400'
                  }`}
                >
                  ☀️ Chiếu ánh sáng: {withSunlight ? 'BẬT' : 'TẮT'}
                </button>
              </div>
            </div>

            {/* Chế độ dự đoán nhanh (tùy chọn) */}
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-2">
              <div className="text-[13px] font-bold text-[#1B263B]">
                Dự đoán nhanh (tùy chọn — có thể bấm thẳng Thực hiện thí nghiệm):
              </div>
              <div className="flex flex-wrap gap-2">
                {reagent === 'AgNO₃' ? (
                  <>
                    <button
                      type="button"
                      data-testid="ch7-pred-precip"
                      onClick={() => setPrediction((p) => (p === 'precipitate' ? '' : 'precipitate'))}
                      className={`min-h-[44px] px-3.5 py-2 rounded-lg text-[14px] font-bold border cursor-pointer ${
                        prediction === 'precipitate'
                          ? 'bg-[#1B263B] text-white border-[#1B263B]'
                          : 'bg-white text-[#1B263B] border-slate-300'
                      }`}
                    >
                      Có kết tủa ↓
                    </button>
                    <button
                      type="button"
                      data-testid="ch7-pred-noprecip"
                      onClick={() => setPrediction((p) => (p === 'no_precipitate' ? '' : 'no_precipitate'))}
                      className={`min-h-[44px] px-3.5 py-2 rounded-lg text-[14px] font-bold border cursor-pointer ${
                        prediction === 'no_precipitate'
                          ? 'bg-[#1B263B] text-white border-[#1B263B]'
                          : 'bg-white text-[#1B263B] border-slate-300'
                      }`}
                    >
                      Không kết tủa
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      data-testid="ch7-pred-displace"
                      onClick={() => setPrediction((p) => (p === 'displace' ? '' : 'displace'))}
                      className={`min-h-[44px] px-3.5 py-2 rounded-lg text-[14px] font-bold border cursor-pointer ${
                        prediction === 'displace'
                          ? 'bg-[#1B263B] text-white border-[#1B263B]'
                          : 'bg-white text-[#1B263B] border-slate-300'
                      }`}
                    >
                      Đẩy được Halogen mới
                    </button>
                    <button
                      type="button"
                      data-testid="ch7-pred-nodisplace"
                      onClick={() => setPrediction((p) => (p === 'no_displace' ? '' : 'no_displace'))}
                      className={`min-h-[44px] px-3.5 py-2 rounded-lg text-[14px] font-bold border cursor-pointer ${
                        prediction === 'no_displace'
                          ? 'bg-[#1B263B] text-white border-[#1B263B]'
                          : 'bg-white text-[#1B263B] border-slate-300'
                      }`}
                    >
                      Không đẩy được Halogen
                    </button>
                  </>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                data-testid="ch7-run-exp-btn"
                onClick={handleRunStation1}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#C93C1B] hover:bg-[#b03316] text-white text-[15px] font-bold cursor-pointer flex items-center gap-1.5 transition"
              >
                <Play className="w-4 h-4" /> Thực hiện thí nghiệm
              </button>
              <button
                type="button"
                data-testid="ch7-reset-st1-btn"
                onClick={() => {
                  setExecuted(false);
                  setHexaneShaken(false);
                  setPrediction('');
                  playSound('click', soundEnabled);
                }}
                className="min-h-[44px] px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-[#1B263B] text-[15px] font-bold cursor-pointer flex items-center gap-1.5"
              >
                <RotateCcw className="w-4 h-4" /> Rửa ống nghiệm
              </button>
            </div>
          </div>

          {/* Cột ống nghiệm SVG & kết quả thí nghiệm */}
          <div className="lg:col-span-5 bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-xs space-y-3">
            <Station1TubeSvg
              sim={st1Sim}
              executed={executed}
              reagent={reagent}
              salt={salt}
              withHexane={withHexane}
              hexaneShaken={hexaneShaken}
              withSunlight={withSunlight}
            />

            {/* Hai bước khi bật lớp Hexane: 1. Thêm hexane -> 2. Lắc và để yên */}
            {executed && withHexane && (
              <div
                data-testid="ch7-st1-hexane-steps"
                className="rounded-xl bg-[#EFF6FF] border border-blue-200 p-3 space-y-2"
              >
                <div className="text-[13px] font-bold text-[#1D4ED8]">
                  Bước 1: Đã thêm lớp Hexane (nhẹ hơn nước, nổi ở lớp trên).
                </div>
                <button
                  type="button"
                  data-testid="ch7-st1-shake-hexane"
                  onClick={() => {
                    setHexaneShaken(true);
                    playSound('snap', soundEnabled);
                  }}
                  className={`w-full min-h-[44px] px-4 py-2 rounded-xl text-[15px] font-bold cursor-pointer transition ${
                    hexaneShaken
                      ? 'bg-[#047857] text-white'
                      : 'bg-[#C93C1B] hover:bg-[#b03316] text-white'
                  }`}
                >
                  {hexaneShaken
                    ? '✓ Đã lắc và để yên (Halogen chiết sang lớp Hexane)'
                    : 'Bước 2: Lắc và để yên'}
                </button>
                {hexaneShaken && (
                  <div className="text-[13px] text-[#1B263B] leading-relaxed">
                    Sau khi lắc và để yên, Br₂ / I₂ không phân cực chuyển lên lớp <b>Hexane (trên)</b> làm đậm màu, còn <b>lớp nước (dưới)</b> nhạt gần như không màu.
                  </div>
                )}
              </div>
            )}

            {!executed ? (
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-[14px] text-[#475569] text-center">
                Bấm <b>Thực hiện thí nghiệm</b> để nhỏ <b>{reagent}</b> vào ống nghiệm chứa <b>{salt} (aq)</b> và quan sát hiện tượng.
              </div>
            ) : (
              <div className="space-y-2.5 text-[14px]" data-testid="ch7-st1-result">
                {predictionResult && (
                  <div
                    className={`rounded-xl p-2.5 border font-bold flex items-start gap-2 ${
                      predictionResult.ok
                        ? 'bg-[#ECFDF5] border-emerald-300 text-[#047857]'
                        : 'bg-[#FEF2F2] border-red-300 text-[#B91C1C]'
                    }`}
                  >
                    {predictionResult.ok ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#047857]" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#B91C1C]" />
                    )}
                    <span>{predictionResult.msg}</span>
                  </div>
                )}

                <div className="rounded-xl bg-[#1B263B] text-white p-3 space-y-1">
                  <div className="text-[13px] font-bold uppercase text-amber-300">Phương trình hóa học</div>
                  <div className="text-[14px] font-bold leading-relaxed">{st1Sim.equation}</div>
                </div>

                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-1.5 text-[#1B263B] leading-relaxed">
                  <div>
                    <b>Hiện tượng:</b> {st1Sim.phenomenon}
                  </div>
                  <div>
                    <b>Giải thích (F₂ &gt; Cl₂ &gt; Br₂ &gt; I₂):</b> {st1Sim.explanation}
                  </div>
                </div>

                {st1Sim.trapWarning && (
                  <div
                    data-testid="ch7-st1-trap-alert"
                    className="rounded-xl bg-[#FFFBEB] border border-amber-300 p-3 text-[#92400E] font-semibold flex items-start gap-2"
                  >
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#92400E]" />
                    <span>{st1Sim.trapWarning}</span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== TRẠM 2: 4 ỐNG NaX (RẮN) + H₂SO₄ ĐẶC ==================== */}
      {station === 'h2so4_solid' && (
        <div className="space-y-4" data-testid="ch7-station2-area">
          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-[#1B263B]">
                  4 Bình/ống nghiệm song song: Muối Halide rắn (NaX) + H₂SO₄ đặc, đun nhẹ
                </h3>
                <p className="text-[14px] text-[#475569]">
                  Bấm từng muối hoặc chạy đồng loạt để quan sát hiện tượng và tự khám phá mức số oxi hóa của Sulfur (S) sau phản ứng.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  data-testid="ch7-st2-heat-all"
                  onClick={heatAllTubes}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-[#C93C1B] hover:bg-[#b03316] text-white text-[14px] font-bold cursor-pointer flex items-center gap-1.5"
                >
                  <Flame className="w-4 h-4" /> Nhỏ H₂SO₄ đặc &amp; Đun cả 4 muối
                </button>
                <button
                  type="button"
                  data-testid="ch7-st2-reset"
                  onClick={() => {
                    setHeatedIds([]);
                    playSound('click', soundEnabled);
                  }}
                  className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-[#1B263B] text-[14px] font-bold cursor-pointer flex items-center gap-1"
                >
                  <RotateCcw className="w-4 h-4" /> Làm mới
                </button>
              </div>
            </div>

            {allTubesHeated && (
              <div
                data-testid="ch7-st2-summary"
                className="rounded-xl bg-[#ECFDF5] border border-emerald-300 px-4 py-3 text-[15px] font-bold text-[#047857]"
              >
                ✓ Tổng kết: Tính khử tăng dần từ F⁻ đến I⁻ (F⁻ &lt; Cl⁻ &lt; Br⁻ &lt; I⁻) — chỉ Br⁻ và I⁻ khử được S(+6) trong H₂SO₄ đặc!
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
              {/* 4 muối xếp vuông vắn 2×2 */}
              <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {NAX_H2SO4_TUBES.map((tube) => {
                  const isHeated = heatedIds.includes(tube.id);
                  return (
                    <div
                      key={tube.id}
                      data-testid={`ch7-st2-tube-${tube.id}`}
                      className={`rounded-2xl p-3.5 border flex flex-col justify-between gap-2.5 min-w-0 box-border ${
                        isHeated
                          ? tube.isRedox
                            ? 'bg-orange-50/70 border-orange-300'
                            : 'bg-slate-50 border-slate-300'
                          : 'bg-white border-slate-200'
                      }`}
                    >
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-start justify-between gap-1.5">
                          <span className="text-[15px] font-bold text-[#1B263B] leading-snug">
                            {tube.saltFormula}
                          </span>
                          {/* Chỉ hiện số oxi hóa S của muối sau khi đã chạy muối đó; trước đó để "?" */}
                          <span
                            data-testid={`ch7-st2-ox-badge-${tube.id}`}
                            className={`px-2.5 py-0.5 rounded-lg text-[13px] font-bold shrink-0 ${
                              !isHeated
                                ? 'bg-slate-100 text-[#475569]'
                                : tube.isRedox
                                  ? 'bg-[#FEF2F2] text-[#B91C1C]'
                                  : 'bg-[#ECFDF5] text-[#047857]'
                            }`}
                          >
                            {isHeated ? `S: ${tube.sulfurOxStates.join(', ')}` : 'S: ?'}
                          </span>
                        </div>

                        <SolidSaltTubeSvg tube={tube} heated={isHeated} />

                        {!isHeated ? (
                          <div className="text-[13px] text-[#475569] text-center">
                            Chưa nhỏ H₂SO₄ đặc
                          </div>
                        ) : (
                          <div className="space-y-1.5 text-[14px] leading-relaxed">
                            <div className="font-bold text-[#1B263B]">{tube.reactionType}</div>
                            <div className="font-mono text-[13px] bg-white border border-slate-200 rounded-lg p-2 text-[#1B263B] break-words">
                              {tube.equation}
                            </div>
                            <div className="text-[#1B263B]">{tube.phenomenon}</div>
                            <div
                              className={`rounded-lg p-2 text-[13px] font-semibold ${
                                tube.canPreparePureHX
                                  ? 'bg-[#ECFDF5] text-[#047857] border border-emerald-200'
                                  : 'bg-[#FFFBEB] text-[#92400E] border border-amber-300'
                              }`}
                            >
                              {tube.note}
                            </div>
                          </div>
                        )}
                      </div>

                      <button
                        type="button"
                        data-testid={`ch7-st2-heat-${tube.id}`}
                        onClick={() => toggleHeatTube(tube.id)}
                        className={`w-full min-h-[44px] py-2 rounded-xl text-[14px] font-bold cursor-pointer transition ${
                          isHeated
                            ? 'bg-[#1B263B] text-white'
                            : 'bg-orange-50 hover:bg-[#C93C1B] text-[#C93C1B] hover:text-white border border-orange-200'
                        }`}
                      >
                        {isHeated ? '✓ Đã nhỏ H₂SO₄ đặc' : '🔥 Nhỏ H₂SO₄ đặc & Đun'}
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Thang bậc oxi hóa của Sulfur: chỉ hiện thông tin của muối đã chạy, trước đó để "?" */}
              <div
                className="lg:col-span-4 self-start lg:sticky lg:top-4 rounded-2xl bg-[#1B263B] text-white p-4 flex flex-col gap-3 min-w-0 box-border"
                data-testid="ch7-sulfur-ladder"
              >
                <div className="space-y-0.5">
                  <div className="text-[13px] font-bold uppercase text-amber-300 flex items-center gap-1.5">
                    <Zap className="w-4 h-4" /> Thang khử Sulfur (S)
                  </div>
                  <div className="text-[13px] text-slate-200">
                    {allTubesHeated
                      ? 'Tính khử tăng dần: F⁻ < Cl⁻ < Br⁻ < I⁻'
                      : `Đã chạy ${heatedIds.length}/${NAX_H2SO4_TUBES.length} muối — chạy để mở khóa bậc khử`}
                  </div>
                </div>

                <div className="space-y-2">
                  {SULFUR_REDUCTION_LADDER.map((rung) => {
                    const lit = activeSulfurStates.includes(rung.state);
                    const revealedSalts = rung.salts.filter((s) => heatedIds.includes(s.toLowerCase()));
                    return (
                      <div
                        key={rung.state}
                        data-testid={`ch7-sulfur-rung-${rung.state}`}
                        className={`rounded-xl p-3 border transition ${
                          lit
                            ? 'bg-[#C93C1B] border-amber-300 text-white shadow-xs'
                            : 'bg-white/10 border-white/15 text-slate-200'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[14px] font-bold">
                            {lit ? `S (${rung.state})` : 'S (?)'}
                          </span>
                          <span className="text-[13px] font-bold px-2 py-0.5 rounded bg-black/25">
                            {revealedSalts.length > 0 ? revealedSalts.join(', ') : '?'}
                          </span>
                        </div>
                        <div className="text-[13px] font-bold mt-1">
                          {lit ? rung.species : '? (Chạy thí nghiệm để quan sát)'}
                        </div>
                        {lit && <div className="text-[13px] opacity-95">{rung.desc}</div>}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== TRẠM 3: VI MÔ ĐỘ BỀN H–X & BẪY ACID HF → HI ==================== */}
      {station === 'hx_acid' && (
        <div className="space-y-4" data-testid="ch7-station3-area">
          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-[#1B263B]">
                  Vi mô Độ bền Liên kết H–X &amp; Bẫy Tính Acid (HF &lt; HCl &lt; HBr &lt; HI)
                </h3>
                <p className="text-[14px] text-[#475569]">
                  Từ F → I, bán kính nguyên tử tăng mạnh làm liên kết H–X dài ra và yếu đi nhanh chóng → dễ phân li H⁺ hơn.
                </p>
              </div>
              <button
                type="button"
                data-testid="ch7-st3-water-toggle"
                onClick={() => {
                  setInWater((v) => !v);
                  playSound('click', soundEnabled);
                }}
                className={`min-h-[44px] px-4 py-2 rounded-xl text-[14px] font-bold border cursor-pointer transition ${
                  inWater
                    ? 'bg-[#1B263B] text-white border-[#1B263B]'
                    : 'bg-[#C93C1B] text-white border-[#C93C1B] hover:bg-[#b03316]'
                }`}
              >
                💧 Thả vào nước (Phân li H⁺): {inWater ? 'ĐANG BẬT' : 'TẮT'}
              </button>
            </div>

            <MicroHXComparisonSvg inWater={inWater} />

            {/* 3 thanh thông số ngược chiều bên dưới từng phân tử */}
            <div
              className="grid gap-3"
              style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))' }}
            >
              {HX_BOND_ACID_SERIES.map((mol) => {
                const lenPct = Math.round((mol.bondLengthPm / 161) * 100);
                const ebPct = Math.round((mol.bondEnergyKj / HX_BOND_ENERGIES.HF) * 100);
                const acidPct = mol.acidRank * 25;
                return (
                  <div
                    key={mol.id}
                    className="rounded-2xl p-3.5 border border-slate-200 bg-slate-50/70 space-y-2.5 min-w-0 box-border"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <span className="text-base font-bold text-[#1B263B]">{mol.formula}</span>
                      <span
                        className={`px-2 py-0.5 rounded-lg text-[13px] font-bold ${
                          mol.isWeakAcid
                            ? 'bg-[#FFFBEB] text-[#92400E] border border-amber-300'
                            : 'bg-[#1B263B] text-white'
                        }`}
                      >
                        Acid: {mol.acidStrength}
                      </span>
                    </div>

                    {/* Thanh 1: Độ dài liên kết d(H–X) tăng */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[13px] font-semibold text-[#475569]">
                        <span>Độ dài d(H–X)</span>
                        <span className="font-mono font-bold text-[#1B263B]">{mol.bondLengthPm} pm</span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
                        <div className="h-full bg-[#1B263B] rounded-full" style={{ width: `${lenPct}%` }} />
                      </div>
                    </div>

                    {/* Thanh 2: Năng lượng liên kết E_b(H–X) giảm */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[13px] font-semibold text-[#475569]">
                        <span>Năng lượng E<sub>b</sub>(H–X)</span>
                        <span className="font-mono font-bold text-[#C93C1B]">{mol.bondEnergyKj} kJ/mol</span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
                        <div className="h-full bg-[#C93C1B] rounded-full" style={{ width: `${ebPct}%` }} />
                      </div>
                    </div>

                    {/* Thanh 3: Độ mạnh acid tăng */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[13px] font-semibold text-[#475569]">
                        <span>Độ mạnh acid</span>
                        <span className="font-bold text-[#047857]">{mol.acidStrength}</span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
                        <div className="h-full bg-[#047857] rounded-full" style={{ width: `${acidPct}%` }} />
                      </div>
                    </div>

                    <div className="text-[13px] text-[#475569] leading-relaxed pt-0.5">
                      <div className="font-mono font-bold text-[#1B263B]">{mol.dissociationEq}</div>
                      <div>{mol.dissociationNote}</div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* 2 thẻ Bẫy kinh điển đặt gọn bên dưới */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3" data-testid="ch7-st3-traps">
              {HX_CLASSIC_TRAPS.map((trap) => (
                <div
                  key={trap.id}
                  className="rounded-2xl p-4 bg-[#FFFBEB] border border-amber-300 space-y-1.5 min-w-0 box-border"
                >
                  <div className="text-[14px] font-bold text-[#92400E] flex items-start gap-1.5 leading-snug">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#92400E]" />
                    <span>{trap.title}</span>
                  </div>
                  <div className="font-mono text-[13px] font-bold bg-white border border-amber-200 rounded-lg px-2.5 py-1.5 text-[#1B263B]">
                    {trap.equation}
                  </div>
                  <div className="text-[14px] text-[#1B263B] leading-relaxed">{trap.detail}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
