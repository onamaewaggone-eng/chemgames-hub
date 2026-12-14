import React, { useMemo, useState } from 'react';
import {
  Play,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  FlaskConical,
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
  HX_CLASSIC_TRAPS,
} from '../../data/hk2Ch7HalogenData';
import { playSound } from '../../utils/helpers';

// Bảng màu hiển thị riêng tầng Presentation (tách sạch khỏi file data Hóa học)
const LIQUID_FILL_MAP = {
  clear: '#E0F2FE',
  clear_bubbling: '#DBEAFE',
  clear_precip: '#F1F5F9',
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

/* ==================== SVG ỐNG NGHIỆM TRẠM 1 ==================== */
function Station1TubeSvg({ sim, executed, reagent, salt, withHexane, withSunlight }) {
  const liquidColor = executed && sim ? LIQUID_FILL_MAP[sim.liquidToneKey] || '#E0F2FE' : '#E2E8F0';
  const hexaneColor =
    executed && sim && sim.hexaneLayerKey ? HEXANE_FILL_MAP[sim.hexaneLayerKey] || '#F8FAFC' : null;
  const precipColor =
    executed && sim && sim.precipitateKey ? PRECIP_FILL_MAP[sim.precipitateKey] || null : null;
  const hasGas = Boolean(executed && sim?.hasGas);

  return (
    <svg
      viewBox="0 0 220 235"
      className="w-full max-w-[230px] h-auto mx-auto"
      role="img"
      aria-label={`Ống nghiệm mô phỏng ${reagent} tác dụng ${salt}`}
      data-testid="ch7-st1-tube-svg"
    >
      <defs>
        <clipPath id="ch7_st1_clip">
          <path d="M 74 44 L 74 176 A 36 36 0 0 0 146 176 L 146 44 Z" />
        </clipPath>
      </defs>

      {/* Hiệu ứng tia nắng khi bật Chiếu ánh sáng */}
      {withSunlight && (
        <g>
          <text x="186" y="16" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#B45309">
            Ánh sáng
          </text>
          <circle cx="186" cy="36" r="13" fill="#FDE047" stroke="#F59E0B" strokeWidth="1.5" />
          <line x1="168" y1="49" x2="148" y2="69" stroke="#F59E0B" strokeWidth="2" strokeDasharray="4 3" />
          <line x1="176" y1="55" x2="152" y2="88" stroke="#F59E0B" strokeWidth="2" strokeDasharray="4 3" />
        </g>
      )}

      {/* Ống nhỏ giọt phía trên */}
      <path d="M 103 8 L 117 8 L 114 28 L 106 28 Z" fill="#CBD5E1" stroke="#475569" strokeWidth="1.5" />
      <rect x="96" y="4" width="28" height="7" rx="3.5" fill="#1B263B" />
      {executed && (
        <circle cx="110" cy="37" r="4" fill="#E84A27" opacity="0.9" />
      )}
      <text x="40" y="22" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#E84A27">
        + {reagent}
      </text>

      {/* Miệng ống nghiệm */}
      <rect x="66" y="38" width="88" height="8" rx="4" fill="#CBD5E1" stroke="#64748B" strokeWidth="1.5" />

      {/* Nội dung bên trong ống */}
      <g clipPath="url(#ch7_st1_clip)">
        {/* Lớp nước / dung dịch chính */}
        <rect
          x="70"
          y={withHexane && executed ? 114 : 92}
          width="80"
          height="122"
          fill={liquidColor}
          opacity={executed ? 0.94 : 0.45}
        />

        {/* Lớp dung môi hữu cơ Hexane nổi phía trên */}
        {hexaneColor && (
          <g>
            <rect x="70" y="84" width="80" height="30" fill={hexaneColor} opacity="0.92" />
            <line x1="72" y1="114" x2="148" y2="114" stroke="#475569" strokeWidth="1.3" strokeDasharray="3 2" />
          </g>
        )}

        {/* Kết tủa lắng đáy */}
        {precipColor && (
          <path
            d="M 72 174 Q 110 164 148 174 L 148 214 L 72 214 Z"
            fill={precipColor}
            stroke="#64748B"
            strokeWidth="1.2"
          />
        )}

        {/* Bọt khí O₂↑ mãnh liệt khi sục F₂ */}
        {hasGas && (
          <g fill="#FFFFFF" stroke="#0284C7" strokeWidth="1.4">
            <circle cx="94" cy="166" r="5" />
            <circle cx="122" cy="150" r="6" />
            <circle cx="104" cy="132" r="4.5" />
            <circle cx="126" cy="112" r="5.5" />
            <circle cx="98" cy="94" r="4" />
            <circle cx="116" cy="72" r="4.5" />
            <circle cx="106" cy="56" r="3.5" />
          </g>
        )}
      </g>

      {/* Thành ống thủy tinh */}
      <path
        d="M 74 44 L 74 176 A 36 36 0 0 0 146 176 L 146 44"
        fill="none"
        stroke="#475569"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <line x1="83" y1="54" x2="83" y2="170" stroke="#FFFFFF" strokeWidth="3" opacity="0.6" strokeLinecap="round" />

      {/* Nhãn chú thích tầng Hexane nếu đang bật */}
      {hexaneColor && (
        <g>
          <line x1="148" y1="99" x2="162" y2="99" stroke="#475569" strokeWidth="1.2" />
          <text x="165" y="102" fontSize="9.5" fontWeight="800" fill="#1B263B">
            Hexane
          </text>
        </g>
      )}

      {/* Nhãn muối dưới đáy ống */}
      <rect x="74" y="214" width="72" height="19" rx="7" fill="#1B263B" />
      <text x="110" y="227" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#FFFFFF">
        {salt} (aq)
      </text>
    </svg>
  );
}

/* ==================== SVG ỐNG NGHIỆM TRẠM 2 (NaX RẮN + H₂SO₄ ĐẶC) ==================== */
function SolidSaltTubeSvg({ tube, heated }) {
  const vaporCfg = {
    hf_mist: { vapor: '#E2E8F0', liquid: '#F1F5F9', solidBottom: '#F8FAFC', sulfurPrecip: false },
    hcl_mist: { vapor: '#CBD5E1', liquid: '#F1F5F9', solidBottom: '#F8FAFC', sulfurPrecip: false },
    br2_vapor: { vapor: '#EA580C', liquid: '#FDBA74', solidBottom: '#FED7AA', sulfurPrecip: false },
    i2_vapor_sulfur: { vapor: '#7E22CE', liquid: '#DDD6FE', solidBottom: '#FDE047', sulfurPrecip: true },
  }[tube.visualKey] || { vapor: '#CBD5E1', liquid: '#F1F5F9', solidBottom: '#F8FAFC', sulfurPrecip: false };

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
          fill="#E84A27"
          stroke="#F59E0B"
          strokeWidth="1.2"
        />
      )}
    </svg>
  );
}

/* ==================== SVG VI MÔ 4 PHÂN TỬ H–X (TRẠM 3) ==================== */
function MicroHXComparisonSvg({ inWater }) {
  const hR = 11;
  return (
    <svg
      viewBox="0 0 720 198"
      className="w-full h-auto bg-white rounded-2xl border border-slate-200"
      role="img"
      aria-label="So sánh vi mô bán kính nguyên tử X và độ dài liên kết H–X của HF, HCl, HBr, HI"
      data-testid="ch7-st3-micro-svg"
    >
      <rect x="6" y="6" width="708" height="186" rx="14" fill="#F8FAFC" stroke="#E2E8F0" />
      <text x="360" y="26" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1B263B">
        {inWater
          ? 'Trạng thái trong nước (H₂O): HF giữ chặt (acid yếu) · HCl → HI phân li hoàn toàn thành H⁺ + X⁻'
          : 'Tỉ lệ vi mô: Bán kính X tăng (F < Cl < Br < I) → Độ dài H–X tăng (92 → 161 pm) → E_b giảm mạnh'}
      </text>

      {HX_BOND_ACID_SERIES.map((mol, idx) => {
        const boxX = 18 + idx * 174;
        const centerY = 104;
        const xR = mol.atomRadiusPx;
        const style = HALOGEN_ATOM_STYLE[mol.xSymbol];

        // Khoảng cách tâm H -> tâm X tăng tỉ lệ theo độ dài liên kết thực (92 -> 161 pm)
        const baseBondPx = 38 + (mol.bondLengthPm - 92) * 0.62;
        const extraSplit = inWater ? (mol.isWeakAcid ? 4 : 28) : 0;
        const totalDist = baseBondPx + extraSplit;
        const hX = boxX + 82 - totalDist / 2;
        const xX = boxX + 82 + totalDist / 2;

        // Rút gọn 2 đầu nét liên kết tới đúng mép vòng tròn nguyên tử (không xuyên sau chữ)
        const lineX1 = hX + hR + 1;
        const lineX2 = xX - xR - 1;

        return (
          <g key={mol.id}>
            <rect
              x={boxX}
              y="38"
              width="162"
              height="144"
              rx="12"
              fill={inWater ? (mol.isWeakAcid ? '#FFFBEB' : '#EFF6FF') : '#FFFFFF'}
              stroke={inWater ? (mol.isWeakAcid ? '#F59E0B' : '#93C5FD') : '#CBD5E1'}
              strokeWidth="1.3"
            />
            <text x={boxX + 81} y="56" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#1B263B">
              {mol.formula}
            </text>

            {/* Nét liên kết hoặc trạng thái đứt liên kết trong nước */}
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
                {/* HF vẫn giữ nét liên kết bền + nét chấm đỏ LK Hydrogen */}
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
                  x2={boxX + 150}
                  y2={centerY}
                  stroke="#E11D48"
                  strokeWidth="3"
                  strokeDasharray="1 6"
                  strokeLinecap="round"
                />
                <text x={boxX + 81} y="142" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#B45309">
                  Giữ chặt (··· LK Hydrogen)
                </text>
              </g>
            ) : (
              <g>
                {/* HCl, HBr, HI đứt hẳn liên kết phân li ra H⁺ và X⁻ */}
                <line
                  x1={lineX1 + 2}
                  y1={centerY}
                  x2={Math.max(lineX1 + 6, lineX2 - 2)}
                  y2={centerY}
                  stroke="#94A3B8"
                  strokeWidth="1.5"
                  strokeDasharray="3 4"
                />
                <text x={(hX + xX) / 2} y={centerY - 12} textAnchor="middle" fontSize="11" fontWeight="800" fill="#E84A27">
                  ⚡ Đứt
                </text>
                <text x={boxX + 81} y="142" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#1D4ED8">
                  Phân li 100%: H⁺ + {mol.xSymbol}⁻
                </text>
              </g>
            )}

            {/* Nguyên tử H (hoặc ion H⁺) */}
            <circle cx={hX} cy={centerY} r={hR} fill="#F1F5F9" stroke="#475569" strokeWidth="2" />
            <text x={hX} y={centerY + 4} textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#1B263B">
              {inWater && !mol.isWeakAcid ? 'H⁺' : 'H'}
            </text>

            {/* Nguyên tử X (hoặc ion X⁻) */}
            <circle cx={xX} cy={centerY} r={xR} fill={style.fill} stroke={style.stroke} strokeWidth="2.4" />
            <text x={xX} y={centerY + 4.5} textAnchor="middle" fontSize="12.5" fontWeight="800" fill={style.text}>
              {inWater && !mol.isWeakAcid ? `${mol.xSymbol}⁻` : mol.xSymbol}
            </text>

            {/* Ghi chú số liệu gọn dưới mỗi phân tử */}
            <text x={boxX + 81} y="160" textAnchor="middle" fontSize="10" fontWeight="700" fill="#475569">
              d = {mol.bondLengthPm} pm · E_b = {mol.bondEnergyKj}
            </text>
            <text
              x={boxX + 81}
              y="174"
              textAnchor="middle"
              fontSize="10"
              fontWeight="800"
              fill={mol.isWeakAcid ? '#B45309' : '#E84A27'}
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
  const [withStarch, setWithStarch] = useState(false);
  const [withSunlight, setWithSunlight] = useState(false);
  const [prediction, setPrediction] = useState(''); // tùy chọn: '' | 'displace' | 'no_displace' | 'precipitate' | 'no_precipitate'
  const [executed, setExecuted] = useState(false);

  const st1Sim = useMemo(
    () =>
      simulateHalogenTubeExperiment({
        reagent,
        salt,
        withHexane,
        withStarch,
        withSunlight,
      }),
    [reagent, salt, withHexane, withStarch, withSunlight],
  );

  const predictionResult = useMemo(
    () => (executed && prediction ? evaluateHalogenQuickPrediction(st1Sim, prediction) : null),
    [executed, prediction, st1Sim],
  );

  const handleRunStation1 = () => {
    setExecuted(true);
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
          <div className="text-xs font-bold uppercase tracking-wide text-[#E84A27]">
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
              className={`px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold border text-left cursor-pointer transition min-w-0 ${
                station === st.id
                  ? 'bg-[#1B263B] text-white border-[#1B263B] shadow-xs'
                  : 'bg-slate-50 text-[#1B263B] border-slate-200 hover:border-[#E84A27]'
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
              <div className="text-xs font-bold uppercase text-slate-600">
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
                      playSound('click', soundEnabled);
                    }}
                    className={`p-2.5 rounded-xl border text-left cursor-pointer transition min-w-0 box-border ${
                      reagent === r.id
                        ? 'bg-[#E84A27] text-white border-[#E84A27]'
                        : 'bg-slate-50 text-[#1B263B] border-slate-200 hover:border-[#1B263B]'
                    }`}
                  >
                    <div className="text-sm font-bold leading-snug">{r.id}</div>
                    <div className={`text-[11px] leading-tight mt-0.5 ${reagent === r.id ? 'text-orange-100' : 'text-slate-600'}`}>
                      {r.subtitle}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-bold uppercase text-slate-600">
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
                      playSound('click', soundEnabled);
                    }}
                    className={`px-3 py-2.5 rounded-xl border text-xs sm:text-sm font-bold cursor-pointer transition min-w-0 box-border ${
                      salt === s.id
                        ? 'bg-[#1B263B] text-white border-[#1B263B]'
                        : 'bg-slate-50 text-[#1B263B] border-slate-200 hover:border-[#E84A27]'
                    }`}
                  >
                    {s.label} ({s.ion})
                  </button>
                ))}
              </div>
            </div>

            {/* 3 công tắc phụ trợ */}
            <div className="space-y-2">
              <div className="text-xs font-bold uppercase text-slate-600">
                3. Công tắc phụ trợ quan sát hiện tượng:
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  data-testid="ch7-toggle-hexane"
                  onClick={() => {
                    setWithHexane((v) => !v);
                    playSound('click', soundEnabled);
                  }}
                  className={`px-3 py-2 rounded-xl text-xs font-bold border cursor-pointer transition ${
                    withHexane
                      ? 'bg-[#1B263B] text-white border-[#1B263B]'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-[#1B263B]'
                  }`}
                >
                  🧪 Lắc lớp Hexane: {withHexane ? 'BẬT' : 'TẮT'}
                </button>
                <button
                  type="button"
                  data-testid="ch7-toggle-starch"
                  onClick={() => {
                    setWithStarch((v) => !v);
                    playSound('click', soundEnabled);
                  }}
                  className={`px-3 py-2 rounded-xl text-xs font-bold border cursor-pointer transition ${
                    withStarch
                      ? 'bg-[#1B263B] text-white border-[#1B263B]'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-[#1B263B]'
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
                  className={`px-3 py-2 rounded-xl text-xs font-bold border cursor-pointer transition ${
                    withSunlight
                      ? 'bg-amber-400 text-[#1B263B] border-amber-500'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-amber-400'
                  }`}
                >
                  ☀️ Chiếu ánh sáng: {withSunlight ? 'BẬT' : 'TẮT'}
                </button>
              </div>
            </div>

            {/* Chế độ dự đoán nhanh (tùy chọn) */}
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-2">
              <div className="text-xs font-bold text-[#1B263B]">
                Dự đoán nhanh (tùy chọn — có thể bấm thẳng Thực hiện thí nghiệm):
              </div>
              <div className="flex flex-wrap gap-2">
                {reagent === 'AgNO₃' ? (
                  <>
                    <button
                      type="button"
                      data-testid="ch7-pred-precip"
                      onClick={() => setPrediction((p) => (p === 'precipitate' ? '' : 'precipitate'))}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                        prediction === 'precipitate'
                          ? 'bg-[#1B263B] text-white border-[#1B263B]'
                          : 'bg-white text-slate-700 border-slate-300'
                      }`}
                    >
                      Có kết tủa ↓
                    </button>
                    <button
                      type="button"
                      data-testid="ch7-pred-noprecip"
                      onClick={() => setPrediction((p) => (p === 'no_precipitate' ? '' : 'no_precipitate'))}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                        prediction === 'no_precipitate'
                          ? 'bg-[#1B263B] text-white border-[#1B263B]'
                          : 'bg-white text-slate-700 border-slate-300'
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
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                        prediction === 'displace'
                          ? 'bg-[#1B263B] text-white border-[#1B263B]'
                          : 'bg-white text-slate-700 border-slate-300'
                      }`}
                    >
                      Đẩy được Halogen mới
                    </button>
                    <button
                      type="button"
                      data-testid="ch7-pred-nodisplace"
                      onClick={() => setPrediction((p) => (p === 'no_displace' ? '' : 'no_displace'))}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                        prediction === 'no_displace'
                          ? 'bg-[#1B263B] text-white border-[#1B263B]'
                          : 'bg-white text-slate-700 border-slate-300'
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
                className="px-5 py-2.5 rounded-xl bg-[#E84A27] hover:bg-[#d13f1e] text-white text-xs sm:text-sm font-bold cursor-pointer flex items-center gap-1.5 transition"
              >
                <Play className="w-4 h-4" /> Thực hiện thí nghiệm
              </button>
              <button
                type="button"
                data-testid="ch7-reset-st1-btn"
                onClick={() => {
                  setExecuted(false);
                  setPrediction('');
                  playSound('click', soundEnabled);
                }}
                className="px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Rửa ống nghiệm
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
              withSunlight={withSunlight}
            />

            {!executed ? (
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs text-slate-600 text-center">
                Bấm <b>Thực hiện thí nghiệm</b> để nhỏ <b>{reagent}</b> vào ống nghiệm chứa <b>{salt} (aq)</b> và quan sát hiện tượng.
              </div>
            ) : (
              <div className="space-y-2.5 text-xs" data-testid="ch7-st1-result">
                {predictionResult && (
                  <div
                    className={`rounded-xl p-2.5 border font-bold flex items-start gap-2 ${
                      predictionResult.ok
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                        : 'bg-red-50 border-red-300 text-red-900'
                    }`}
                  >
                    {predictionResult.ok ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    )}
                    <span>{predictionResult.msg}</span>
                  </div>
                )}

                <div className="rounded-xl bg-[#1B263B] text-white p-3 space-y-1">
                  <div className="text-[11px] font-bold uppercase text-amber-300">Phương trình hóa học</div>
                  <div className="font-mono text-xs sm:text-sm font-bold leading-relaxed">{st1Sim.equation}</div>
                </div>

                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-1 text-slate-700 leading-relaxed">
                  <div>
                    <b className="text-[#1B263B]">Hiện tượng:</b> {st1Sim.phenomenon}
                  </div>
                  <div>
                    <b className="text-[#1B263B]">Giải thích (F₂ &gt; Cl₂ &gt; Br₂ &gt; I₂):</b> {st1Sim.explanation}
                  </div>
                </div>

                {st1Sim.trapWarning && (
                  <div
                    data-testid="ch7-st1-trap-alert"
                    className="rounded-xl bg-amber-50 border border-amber-300 p-3 text-amber-950 font-semibold flex items-start gap-2"
                  >
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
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
                  4 Ống nghiệm song song: Muối Halide rắn (NaX) + H₂SO₄ đặc, đun nhẹ
                </h3>
                <p className="text-xs text-slate-600">
                  Bấm từng ống hoặc chạy đồng loạt để đối chiếu sức khử tăng dần <b>F⁻ &lt; Cl⁻ &lt; Br⁻ &lt; I⁻</b> trên thang số oxi hóa Sulfur (+6 → +4 → 0 → -2).
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  data-testid="ch7-st2-heat-all"
                  onClick={heatAllTubes}
                  className="px-4 py-2 rounded-xl bg-[#E84A27] hover:bg-[#d13f1e] text-white text-xs font-bold cursor-pointer flex items-center gap-1.5"
                >
                  <Flame className="w-4 h-4" /> Nhỏ H₂SO₄ đặc &amp; Đun cả 4 ống
                </button>
                <button
                  type="button"
                  data-testid="ch7-st2-reset"
                  onClick={() => {
                    setHeatedIds([]);
                    playSound('click', soundEnabled);
                  }}
                  className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer flex items-center gap-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Làm mới
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
              {/* 4 ống nghiệm xếp vuông vắn 2×2 */}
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
                          <span className="text-sm font-bold text-[#1B263B] leading-snug">
                            {tube.saltFormula}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-lg text-[11px] font-bold shrink-0 ${
                              tube.isRedox
                                ? 'bg-red-100 text-red-800'
                                : 'bg-emerald-100 text-emerald-800'
                            }`}
                          >
                            S: {tube.sulfurOxStates.join(', ')}
                          </span>
                        </div>

                        <SolidSaltTubeSvg tube={tube} heated={isHeated} />

                        {!isHeated ? (
                          <div className="text-xs text-slate-500 text-center">
                            Chưa nhỏ H₂SO₄ đặc
                          </div>
                        ) : (
                          <div className="space-y-1.5 text-xs leading-relaxed">
                            <div className="font-bold text-[#1B263B]">{tube.reactionType}</div>
                            <div className="font-mono text-[11px] bg-white border border-slate-200 rounded-lg p-2 text-[#1B263B] break-words">
                              {tube.equation}
                            </div>
                            <div className="text-slate-700">{tube.phenomenon}</div>
                            <div
                              className={`rounded-lg p-2 text-[11px] font-semibold ${
                                tube.canPreparePureHX
                                  ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
                                  : 'bg-amber-50 text-amber-950 border border-amber-300'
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
                        className={`w-full py-2 rounded-xl text-xs font-bold cursor-pointer transition ${
                          isHeated
                            ? 'bg-[#1B263B] text-white'
                            : 'bg-orange-50 hover:bg-[#E84A27] text-[#E84A27] hover:text-white border border-orange-200'
                        }`}
                      >
                        {isHeated ? '✓ Đã nhỏ H₂SO₄ đặc' : '🔥 Nhỏ H₂SO₄ đặc & Đun'}
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Thang bậc oxi hóa của Sulfur (+6 → +4 → 0 → -2) */}
              <div
                className="lg:col-span-4 self-start lg:sticky lg:top-4 rounded-2xl bg-[#1B263B] text-white p-4 flex flex-col gap-3 min-w-0 box-border"
                data-testid="ch7-sulfur-ladder"
              >
                <div className="space-y-0.5">
                  <div className="text-xs font-bold uppercase text-amber-300 flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5" /> Thang khử Sulfur (S)
                  </div>
                  <div className="text-[11px] text-slate-300">
                    Tính khử tăng: F⁻ &lt; Cl⁻ &lt; Br⁻ &lt; I⁻
                  </div>
                </div>

                <div className="space-y-2">
                  {SULFUR_REDUCTION_LADDER.map((rung) => {
                    const lit = activeSulfurStates.includes(rung.state);
                    return (
                      <div
                        key={rung.state}
                        data-testid={`ch7-sulfur-rung-${rung.state}`}
                        className={`rounded-xl p-2.5 border transition ${
                          lit
                            ? 'bg-[#E84A27] border-amber-300 text-white shadow-xs'
                            : 'bg-white/10 border-white/15 text-slate-200'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-sm font-bold">S ({rung.state})</span>
                          <span className="text-[11px] font-bold px-1.5 py-0.5 rounded bg-black/20">
                            {rung.salts.join(', ')}
                          </span>
                        </div>
                        <div className="text-xs font-bold mt-1">{rung.species}</div>
                        <div className="text-[11px] opacity-90">{rung.desc}</div>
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
                <p className="text-xs text-slate-600">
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
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold border cursor-pointer transition ${
                  inWater
                    ? 'bg-[#1B263B] text-white border-[#1B263B]'
                    : 'bg-orange-50 text-[#E84A27] border-orange-300 hover:bg-[#E84A27] hover:text-white'
                }`}
              >
                💧 Thả vào nước (Phân li H⁺): {inWater ? 'ĐANG BẬT' : 'TẮT'}
              </button>
            </div>

            <MicroHXComparisonSvg inWater={inWater} />

            {/* 3 thanh thông số ngược chiều bên dưới từng phân tử (dùng HTML responsive gọn đẹp) */}
            <div
              className="grid gap-3"
              style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))' }}
            >
              {HX_BOND_ACID_SERIES.map((mol) => {
                const lenPct = Math.round((mol.bondLengthPm / 161) * 100);
                const ebPct = Math.round((mol.bondEnergyKj / 565) * 100);
                const acidPct = mol.acidRank * 25;
                return (
                  <div
                    key={mol.id}
                    className="rounded-2xl p-3.5 border border-slate-200 bg-slate-50/70 space-y-2.5 min-w-0 box-border"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <span className="text-base font-bold text-[#1B263B]">{mol.formula}</span>
                      <span
                        className={`px-2 py-0.5 rounded-lg text-[11px] font-bold ${
                          mol.isWeakAcid
                            ? 'bg-amber-100 text-amber-900'
                            : 'bg-[#1B263B] text-white'
                        }`}
                      >
                        Acid: {mol.acidStrength}
                      </span>
                    </div>

                    {/* Thanh 1: Độ dài liên kết d(H–X) tăng */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] font-semibold text-slate-700">
                        <span>Độ dài d(H–X)</span>
                        <span className="font-mono font-bold text-[#1B263B]">{mol.bondLengthPm} pm</span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
                        <div className="h-full bg-[#1B263B] rounded-full" style={{ width: `${lenPct}%` }} />
                      </div>
                    </div>

                    {/* Thanh 2: Năng lượng liên kết E_b(H–X) giảm */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] font-semibold text-slate-700">
                        <span>Năng lượng E_b(H–X)</span>
                        <span className="font-mono font-bold text-[#E84A27]">{mol.bondEnergyKj} kJ/mol</span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
                        <div className="h-full bg-[#E84A27] rounded-full" style={{ width: `${ebPct}%` }} />
                      </div>
                    </div>

                    {/* Thanh 3: Độ mạnh acid tăng */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] font-semibold text-slate-700">
                        <span>Độ mạnh acid</span>
                        <span className="font-bold text-emerald-700">{mol.acidStrength}</span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
                        <div className="h-full bg-emerald-600 rounded-full" style={{ width: `${acidPct}%` }} />
                      </div>
                    </div>

                    <div className="text-[11px] text-slate-600 leading-relaxed pt-0.5">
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
                  className="rounded-2xl p-4 bg-amber-50 border border-amber-300 space-y-1.5 min-w-0 box-border"
                >
                  <div className="text-xs sm:text-sm font-bold text-amber-950 flex items-start gap-1.5 leading-snug">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                    <span>{trap.title}</span>
                  </div>
                  <div className="font-mono text-xs font-bold bg-white border border-amber-200 rounded-lg px-2.5 py-1.5 text-[#1B263B]">
                    {trap.equation}
                  </div>
                  <div className="text-xs text-amber-950/90 leading-relaxed">{trap.detail}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
