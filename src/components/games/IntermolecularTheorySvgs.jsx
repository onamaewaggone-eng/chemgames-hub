import React, { useState, useEffect, useRef } from 'react';
import { playSound } from '../../utils/helpers';

const LOOP_PHASES = [
  { id: 0, label: 'Dao động đối xứng' },
  { id: 1, label: 'Tạo lưỡng cực tạm' },
  { id: 2, label: 'Cảm ứng & hút nhau' },
  { id: 3, label: 'Đảo chiều lưỡng cực' },
];

// Vị trí 8 chấm e⁻ (tọa độ tương đối so với tâm nguyên tử) cho 3 trạng thái: đối xứng, lệch phải, lệch trái
const E_DOTS_SYM = [
  [-46, -24], [-54, 14], [-22, -48], [-18, 46],
  [22, -46], [48, -22], [54, 16], [18, 48],
];
const E_DOTS_RIGHT = [
  [-48, -14], [-42, 22], // 2 chấm thưa phía δ⁺
  [18, -32], [44, -28], [68, -14], [76, 8], [52, 28], [24, 30], // 6 chấm dày phía δ⁻
];
const E_DOTS_LEFT = [
  [48, -14], [42, 22], // 2 chấm thưa phía δ⁺
  [-18, -32], [-44, -28], [-68, -14], [-76, 8], [-52, 28], [-24, 30], // 6 chấm dày phía δ⁻
];

// Chấm e⁻ cho Xe (8 chấm) và He (2 chấm)
const XE_DOTS_SYM = [
  [-32, -18], [-36, 12], [-14, -34], [-12, 34],
  [14, -34], [32, -18], [36, 12], [12, 34],
];
const XE_DOTS_RIGHT = [
  [-32, -10], [-28, 16], // 2 chấm phía δ⁺
  [12, -22], [30, -20], [48, -10], [52, 8], [34, 20], [16, 22], // 6 chấm phía δ⁻
];

/** Tính phần trăm vị trí trên thang tuyến tính chung [-100 °C → +100 °C] */
const linearBpPercent = (tempC) => Math.max(2, Math.min(98, ((tempC + 100) / 200) * 100));

/**
 * Sơ đồ tương tác nâng cao cho Mục 2 — Tương tác van der Waals:
 * - Đám mây electron mềm nhiều điểm dừng radialGradient, viền mảnh mờ (opacity 0.26), chấm e⁻ & hạt nhân cam nổi.
 * - 4 chế độ trực tiếp: Cân bằng (đối xứng) · Xô lệch tức thời (trễ 0,4s) · Lưỡng cực chung (Play/Pause + 0,5x/1x) · So sánh He vs Xe.
 * - 2 chế độ đồng bộ 2 chiều từ cột phải: Diện tích tiếp xúc (Pentane + Kéo lại gần) & 2 bẫy nâng cao (thang tuyến tính -100 °C → +100 °C).
 */
export function VanDerWaalsNatureInteractiveSvg({
  soundEnabled = true,
  syncedStage = null,
  onStageChange = null,
}) {
  const [internalStage, setInternalStage] = useState('shifted'); // 'balanced' | 'shifted' | 'loop' | 'he_xe' | 'area' | 'traps'
  const activeStage = syncedStage || internalStage;

  // Trạng thái nhịp trễ 0,4s cho chế độ "Xô lệch tức thời": 1 = mới lệch NT1, 2 = NT2 đã cảm ứng
  const [shiftStep, setShiftStep] = useState(2);
  const shiftTimerRef = useRef(null);

  // Trạng thái vòng lặp cho chế độ "Lưỡng cực chung"
  const [loopPlaying, setLoopPlaying] = useState(true);
  const [loopSpeed, setLoopSpeed] = useState(1); // 0.5 | 1
  const [loopPhase, setLoopPhase] = useState(2); // 0..3

  // Trạng thái nút "Kích thích lệch" cho "So sánh He vs Xe"
  const [heXeExcited, setHeXeExcited] = useState(true);

  // Trạng thái nút "Kéo lại gần" cho "Diện tích tiếp xúc (Pentane)"
  const [areaApproached, setAreaApproached] = useState(true);

  const clearShiftTimer = () => {
    if (shiftTimerRef.current) {
      clearTimeout(shiftTimerRef.current);
      shiftTimerRef.current = null;
    }
  };

  const triggerShiftSequence = () => {
    clearShiftTimer();
    setShiftStep(1);
    shiftTimerRef.current = setTimeout(() => {
      setShiftStep(2);
      shiftTimerRef.current = null;
    }, 400);
  };

  const selectStage = (nextStage) => {
    clearShiftTimer();
    setInternalStage(nextStage);
    if (onStageChange) onStageChange(nextStage);
    if (nextStage === 'shifted') {
      triggerShiftSequence();
    } else if (nextStage === 'loop') {
      setLoopPhase(0);
      setLoopPlaying(true);
    } else if (nextStage === 'he_xe') {
      setHeXeExcited(true);
    }
    playSound('click', soundEnabled);
  };

  // Cleanup timer khi unmount hoặc đổi stage
  useEffect(() => {
    if (activeStage !== 'shifted') {
      clearShiftTimer();
    }
    return () => clearShiftTimer();
  }, [activeStage]);

  // Vòng lặp tự động cho chế độ "Lưỡng cực chung" (3,6s ở 1x, 7,2s ở 0,5x)
  useEffect(() => {
    if (activeStage !== 'loop' || !loopPlaying) return undefined;
    const stepMs = loopSpeed === 0.5 ? 1800 : 900;
    const id = setInterval(() => {
      setLoopPhase((p) => (p + 1) % 4);
    }, stepMs);
    return () => clearInterval(id);
  }, [activeStage, loopPlaying, loopSpeed]);

  // Trạng thái hiển thị của 2 nguyên tử trong 3 chế độ lưỡng cực ('balanced' | 'shifted' | 'loop')
  const getDipoleVisual = () => {
    if (activeStage === 'balanced') {
      return {
        atom1: 'sym',
        atom2: 'sym',
        attract: false,
        caption: '2 nguyên tử trung hòa: mây e⁻ phân bố đối xứng, dao động nhẹ quanh hạt nhân (+) — chưa có lực hút.',
      };
    }
    if (activeStage === 'shifted') {
      if (shiftStep === 1) {
        return {
          atom1: 'right',
          atom2: 'sym',
          attract: false,
          caption: 'Tức thời (0,0s): Đám mây e⁻ nguyên tử 1 dồn lệch sang phải tạo lưỡng cực tạm thời...',
        };
      }
      return {
        atom1: 'right',
        atom2: 'right',
        attract: true,
        caption: 'Sau ~0,4s: Nguyên tử 2 bị cảm ứng lệch theo → xuất hiện lực hút van der Waals yếu giữa δ⁻ và δ⁺.',
      };
    }
    // loop
    if (loopPhase === 0) return { atom1: 'sym', atom2: 'sym', attract: false };
    if (loopPhase === 1) return { atom1: 'right', atom2: 'sym', attract: false };
    if (loopPhase === 2) return { atom1: 'right', atom2: 'right', attract: true };
    return { atom1: 'left', atom2: 'left', attract: true };
  };

  const dipole = getDipoleVisual();

  const renderPolarityPill = (x, y, type) => {
    const isPos = type === 'pos';
    return (
      <g key={`${type}_${x}_${y}`}>
        <rect
          x={x - 21}
          y={y - 12}
          width="42"
          height="24"
          rx="12"
          fill={isPos ? '#e0f2fe' : '#ffe4e6'}
          stroke={isPos ? '#7dd3fc' : '#fda4af'}
          strokeWidth="1.2"
        />
        <text
          x={x}
          y={y + 4.5}
          textAnchor="middle"
          fontSize="13.5"
          fontWeight="900"
          fill={isPos ? '#0369a1' : '#be123c'}
        >
          {isPos ? 'δ⁺' : 'δ⁻'}
        </text>
      </g>
    );
  };

  const renderSoftAtom = ({ cx, state, isFirst }) => {
    const isSym = state === 'sym';
    const isRight = state === 'right';
    const isLeft = state === 'left';
    const cy = 132;
    const cloudCx = cx + (isRight ? 20 : isLeft ? -20 : 0);
    const rx = isSym ? 72 : 94;
    const ry = isSym ? 72 : 56;
    const nucCx = cx + (isRight ? -24 : isLeft ? 24 : 0);
    const dots = isSym ? E_DOTS_SYM : isRight ? E_DOTS_RIGHT : E_DOTS_LEFT;

    return (
      <g>
        {/* Lớp quầng mây mềm mờ tan ra 0% ở rìa */}
        <ellipse
          cx={cloudCx}
          cy={cy}
          rx={rx + 12}
          ry={ry + 10}
          fill={isSym ? 'url(#vdw-halo-sym)' : isRight ? 'url(#vdw-halo-right)' : 'url(#vdw-halo-left)'}
          className={isSym ? 'vdw-cloud-breathe vdw-smooth' : 'vdw-smooth'}
        />

        {/* Thân đám mây phân cực phủ rộng ra sát rìa, viền mảnh mờ opacity 0.26 */}
        <ellipse
          cx={cloudCx}
          cy={cy}
          rx={rx}
          ry={ry}
          fill={isSym ? 'url(#vdw-cloud-sym)' : isRight ? 'url(#vdw-cloud-right)' : 'url(#vdw-cloud-left)'}
          stroke={isSym ? '#38bdf8' : '#6366f1'}
          strokeOpacity="0.26"
          strokeWidth="1.2"
          className={isSym ? 'vdw-cloud-breathe vdw-smooth' : 'vdw-smooth'}
        />

        {/* 8 chấm electron e⁻ phân bố đều hoặc dồn mật độ dày về phía δ⁻ */}
        {dots.map(([dx, dy], idx) => {
          const isNegSide = (isRight && dx > 0) || (isLeft && dx < 0);
          return (
            <circle
              key={idx}
              cx={cx + dx}
              cy={cy + dy}
              r={isSym ? 3.2 : isNegSide ? 3.5 : 2.8}
              fill={isSym ? '#0284c7' : isNegSide ? '#e11d48' : '#0284c7'}
              fillOpacity={isSym ? '0.68' : isNegSide ? '0.78' : '0.52'}
              stroke="#ffffff"
              strokeWidth="0.9"
              className="vdw-smooth"
            />
          );
        })}

        {/* Hạt nhân (+) cam/vàng hổ phách nổi bật có viền trắng mỏng 1.5px */}
        <circle
          cx={nucCx}
          cy={cy}
          r="14"
          fill="url(#vdw-nucleus-amber)"
          stroke="#ffffff"
          strokeWidth="1.5"
          className="vdw-smooth"
        />
        <text
          x={nucCx}
          y={cy + 5.5}
          textAnchor="middle"
          fontSize="17"
          fontWeight="900"
          fill="#ffffff"
          className="vdw-smooth"
        >
          +
        </text>

        {/* Pill δ⁺ / δ⁻ đặt hẳn PHÍA TRÊN bên ngoài đám mây (cách mép >= 22px) */}
        {isRight && (
          <>
            {renderPolarityPill(cx - 42, 38, 'pos')}
            {renderPolarityPill(cx + 62, 38, 'neg')}
          </>
        )}
        {isLeft && (
          <>
            {renderPolarityPill(cx - 62, 38, 'neg')}
            {renderPolarityPill(cx + 42, 38, 'pos')}
          </>
        )}

        {/* Nhãn sạch thoáng ngay dưới mỗi nguyên tử */}
        <text x={cx} y="220" textAnchor="middle" fontSize="13.5" fontWeight="900" fill="#1B263B">
          {isSym
            ? isFirst
              ? 'Nguyên tử 1'
              : 'Nguyên tử 2'
            : isFirst
              ? 'Lưỡng cực tạm thời'
              : 'Lưỡng cực cảm ứng'}
        </text>
        <text x={cx} y="238" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#64748b">
          {isSym
            ? 'mây e⁻ đối xứng (δ = 0)'
            : isFirst
              ? 'tự xô lệch trước'
              : 'bị hút lệch theo'}
        </text>
      </g>
    );
  };

  // Tọa độ đầu-cuối cho 3 đường nối lực hút nối trực tiếp mép đám mây 1 → mép đám mây 2
  const forceX1 = dipole.atom1 === 'right' ? 282 : 242;
  const forceX2 = dipole.atom2 === 'right' ? 398 : 358;
  const forceMid = (forceX1 + forceX2) / 2;

  return (
    <div className="space-y-2.5" data-testid="vdw-nature-interactive">
      {/* 4 nút chế độ trên cùng */}
      <div className="flex flex-wrap items-center gap-1.5" data-testid="vdw-mode-toolbar">
        {[
          { id: 'balanced', label: '⚖ Cân bằng (đối xứng)', testId: 'vdw-nature-state-balanced', activeCls: 'bg-[#2563EB] text-white border-[#2563EB]' },
          { id: 'shifted', label: '⚡ Xô lệch tức thời', testId: 'vdw-nature-state-shifted', activeCls: 'bg-[#4F46E5] text-white border-[#4F46E5]' },
          { id: 'loop', label: '🔄 Lưỡng cực chung', testId: 'vdw-nature-mode-general', activeCls: 'bg-[#1B263B] text-white border-[#1B263B]' },
          { id: 'he_xe', label: 'So sánh He vs Xe', testId: 'vdw-nature-mode-he_xe', activeCls: 'bg-[#E84A27] text-white border-[#E84A27]' },
        ].map((btn) => {
          const isActive = activeStage === btn.id;
          return (
            <button
              key={btn.id}
              type="button"
              data-testid={btn.testId}
              onClick={() => selectStage(btn.id)}
              className={`px-2.5 py-1.5 rounded-xl border text-xs font-extrabold cursor-pointer transition ${
                isActive
                  ? `${btn.activeCls} shadow-xs`
                  : 'bg-white text-[#1B263B] border-slate-200 hover:border-[#4F46E5]'
              }`}
            >
              {btn.label}
            </button>
          );
        })}
      </div>

      {/* CHẾ ĐỘ 1, 2, 3: MÔ PHỎNG LƯỠNG CỰC TẠM THỜI – CẢM ỨNG */}
      {(activeStage === 'balanced' || activeStage === 'shifted' || activeStage === 'loop') && (
        <div className="space-y-2">
          <svg
            viewBox="0 0 640 250"
            className="w-full h-auto bg-white rounded-xl border border-slate-200"
            data-testid="svg-vdw-nature-general"
            role="img"
            aria-label="Mô phỏng tương tác van der Waals lưỡng cực tạm thời và cảm ứng"
          >
            <defs>
              {/* Hạt nhân cam/vàng hổ phách nổi */}
              <radialGradient id="vdw-nucleus-amber" cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#fde68a" />
                <stop offset="40%" stopColor="#fb923c" />
                <stop offset="100%" stopColor="#ea580c" />
              </radialGradient>

              {/* Đám mây đối xứng: xanh trời tan mượt ra 0% ở rìa */}
              <radialGradient id="vdw-halo-sym" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.28" />
                <stop offset="65%" stopColor="#60a5fa" stopOpacity="0.14" />
                <stop offset="100%" stopColor="#60a5fa" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="vdw-cloud-sym" cx="50%" cy="50%" r="52%">
                <stop offset="0%" stopColor="#e0f2fe" stopOpacity="0.88" />
                <stop offset="52%" stopColor="#7dd3fc" stopOpacity="0.54" />
                <stop offset="84%" stopColor="#38bdf8" stopOpacity="0.26" />
                <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
              </radialGradient>

              {/* Quầng phân cực rộng tan ra 0% */}
              <radialGradient id="vdw-halo-right" cx="68%" cy="50%" r="54%">
                <stop offset="0%" stopColor="#f97316" stopOpacity="0.26" />
                <stop offset="55%" stopColor="#fb7185" stopOpacity="0.14" />
                <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="vdw-halo-left" cx="32%" cy="50%" r="54%">
                <stop offset="0%" stopColor="#f97316" stopOpacity="0.26" />
                <stop offset="55%" stopColor="#fb7185" stopOpacity="0.14" />
                <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
              </radialGradient>

              {/* Thân đám mây phân cực phủ rộng sát rìa: δ⁺ xanh trời mềm ↔ δ⁻ san hô/đỏ cam mềm */}
              <linearGradient id="vdw-cloud-right" x1="0%" y1="50%" x2="100%" y2="50%">
                <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.48" />
                <stop offset="32%" stopColor="#60a5fa" stopOpacity="0.34" />
                <stop offset="64%" stopColor="#fb7185" stopOpacity="0.54" />
                <stop offset="92%" stopColor="#f97316" stopOpacity="0.64" />
                <stop offset="100%" stopColor="#f97316" stopOpacity="0.16" />
              </linearGradient>
              <linearGradient id="vdw-cloud-left" x1="100%" y1="50%" x2="0%" y2="50%">
                <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.48" />
                <stop offset="32%" stopColor="#60a5fa" stopOpacity="0.34" />
                <stop offset="64%" stopColor="#fb7185" stopOpacity="0.54" />
                <stop offset="92%" stopColor="#f97316" stopOpacity="0.64" />
                <stop offset="100%" stopColor="#f97316" stopOpacity="0.16" />
              </linearGradient>
            </defs>

            {/* 3 đường nối lực hút mềm (1 thẳng giữa + 2 cong nhẹ trên/dưới), KHÔNG dùng khung hộp mờ */}
            {dipole.attract ? (
              <g data-testid="vdw-attraction-lines">
                <path
                  d={`M ${forceX1} 112 Q ${forceMid} 102 ${forceX2} 112`}
                  fill="none"
                  stroke="#3b82f6"
                  strokeWidth="2.2"
                  strokeDasharray="6 5"
                  strokeLinecap="round"
                  className="vdw-dash-pulse"
                />
                <line
                  x1={forceX1}
                  y1="132"
                  x2={forceX2}
                  y2="132"
                  stroke="#4f46e5"
                  strokeWidth="3"
                  strokeDasharray="7 5"
                  strokeLinecap="round"
                  className="vdw-dash-pulse"
                />
                <path
                  d={`M ${forceX1} 152 Q ${forceMid} 162 ${forceX2} 152`}
                  fill="none"
                  stroke="#3b82f6"
                  strokeWidth="2.2"
                  strokeDasharray="6 5"
                  strokeLinecap="round"
                  className="vdw-dash-pulse"
                />
                {/* Pill nhãn gọn ngay trên tâm đường nối giữa */}
                <rect
                  x={forceMid - 84}
                  y="72"
                  width="168"
                  height="24"
                  rx="12"
                  fill="#eef2ff"
                  stroke="#a5b4fc"
                  strokeWidth="1.2"
                />
                <text
                  x={forceMid}
                  y="88"
                  textAnchor="middle"
                  fontSize="11.5"
                  fontWeight="900"
                  fill="#3730a3"
                >
                  Lực hút van der Waals yếu
                </text>
              </g>
            ) : (
              <text x="320" y="136" textAnchor="middle" fontSize="13" fontWeight="700" fill="#94a3b8">
                {activeStage === 'balanced' ? 'chưa có lực hút' : 'đang cảm ứng...'}
              </text>
            )}

            {renderSoftAtom({ cx: 165, state: dipole.atom1, isFirst: true })}
            {renderSoftAtom({ cx: 475, state: dipole.atom2, isFirst: false })}
          </svg>

          {/* Thanh điều khiển cho Xô lệch tức thời */}
          {activeStage === 'shifted' && (
            <div className="flex flex-wrap items-center justify-between gap-2 bg-white rounded-xl border border-indigo-200 px-3 py-2 text-xs">
              <span className="font-semibold text-slate-700">{dipole.caption}</span>
              <button
                type="button"
                data-testid="vdw-shift-replay-btn"
                onClick={() => {
                  triggerShiftSequence();
                  playSound('click', soundEnabled);
                }}
                className="px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 font-extrabold cursor-pointer shrink-0 transition"
              >
                ↻ Chạy lại trễ 0,4s
              </button>
            </div>
          )}

          {/* Thanh điều khiển gọn cho Lưỡng cực chung: Play/Pause + tốc độ 0,5x/1x + 4 chấm pha gọn */}
          {activeStage === 'loop' && (
            <div
              className="bg-white rounded-xl border border-slate-200 px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs"
              data-testid="vdw-loop-controls"
            >
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  data-testid="vdw-loop-playpause"
                  onClick={() => {
                    setLoopPlaying((v) => !v);
                    playSound('click', soundEnabled);
                  }}
                  className={`px-2.5 py-1 rounded-lg font-extrabold border cursor-pointer transition ${
                    loopPlaying
                      ? 'bg-[#1B263B] text-white border-[#1B263B]'
                      : 'bg-[#E84A27] text-white border-[#E84A27]'
                  }`}
                >
                  {loopPlaying ? '⏸ Tạm dừng' : '▶ Tiếp tục'}
                </button>
                <div className="inline-flex rounded-lg border border-slate-200 overflow-hidden">
                  {[
                    { val: 0.5, label: 'Chậm 0,5x' },
                    { val: 1, label: 'Vừa 1x' },
                  ].map((sp) => (
                    <button
                      key={sp.val}
                      type="button"
                      data-testid={`vdw-loop-speed-${sp.val}`}
                      onClick={() => {
                        setLoopSpeed(sp.val);
                        playSound('click', soundEnabled);
                      }}
                      className={`px-2 py-1 font-bold cursor-pointer transition ${
                        loopSpeed === sp.val
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {sp.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Chỉ báo 4 chấm pha nhỏ gọn cố định chiều cao */}
              <div className="flex items-center gap-2" data-testid="vdw-loop-phase-dots">
                <div className="flex items-center gap-1.5">
                  {LOOP_PHASES.map((ph) => (
                    <button
                      key={ph.id}
                      type="button"
                      title={ph.label}
                      aria-label={ph.label}
                      onClick={() => {
                        setLoopPhase(ph.id);
                        playSound('click', soundEnabled);
                      }}
                      className={`h-2.5 rounded-full transition-all cursor-pointer ${
                        loopPhase === ph.id
                          ? 'w-6 bg-[#4F46E5]'
                          : 'w-2.5 bg-slate-300 hover:bg-slate-400'
                      }`}
                    />
                  ))}
                </div>
                <span className="font-bold text-[#1B263B] whitespace-nowrap">
                  {LOOP_PHASES[loopPhase]?.label}
                </span>
              </div>
            </div>
          )}

          {activeStage === 'balanced' && (
            <div className="bg-white rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700">
              {dipole.caption}
            </div>
          )}
        </div>
      )}

      {/* CHẾ ĐỘ 4: SO SÁNH HE VS XE (ĐỒNG BỘ VỚI MỤC 1 BÊN PHẢI) */}
      {activeStage === 'he_xe' && (
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 bg-orange-50/70 border border-orange-200 rounded-xl px-3 py-1.5 text-xs">
            <span className="font-extrabold text-[#1B263B]">So sánh biến dạng đám mây e⁻: He (2e) vs Xe (54e)</span>
            <button
              type="button"
              data-testid="vdw-hexe-excite-btn"
              onClick={() => {
                setHeXeExcited((v) => !v);
                playSound('click', soundEnabled);
              }}
              className={`px-2.5 py-1 rounded-lg font-extrabold border cursor-pointer transition ${
                heXeExcited
                  ? 'bg-[#E84A27] text-white border-[#E84A27]'
                  : 'bg-white text-[#E84A27] border-orange-300 hover:bg-orange-100'
              }`}
            >
              {heXeExcited ? '⚖ Về trạng thái tròn' : '⚡ Kích thích lệch'}
            </button>
          </div>

          <svg
            viewBox="0 0 640 264"
            className="w-full h-auto bg-white rounded-xl border border-slate-200"
            data-testid="svg-vdw-nature-hexe"
            role="img"
            aria-label="So sánh tương tác van der Waals giữa Helium và Xenon"
          >
            <defs>
              <radialGradient id="vdw-hexe-nuc" cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#fde68a" />
                <stop offset="40%" stopColor="#fb923c" />
                <stop offset="100%" stopColor="#ea580c" />
              </radialGradient>
              <radialGradient id="vdw-he-soft" cx="50%" cy="50%" r="52%">
                <stop offset="0%" stopColor="#e0f2fe" stopOpacity="0.92" />
                <stop offset="60%" stopColor="#7dd3fc" stopOpacity="0.52" />
                <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="vdw-xe-soft-sym" cx="50%" cy="50%" r="52%">
                <stop offset="0%" stopColor="#e0f2fe" stopOpacity="0.9" />
                <stop offset="56%" stopColor="#818cf8" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="vdw-xe-soft-shifted" x1="0%" y1="50%" x2="100%" y2="50%">
                <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.5" />
                <stop offset="34%" stopColor="#60a5fa" stopOpacity="0.34" />
                <stop offset="66%" stopColor="#fb7185" stopOpacity="0.56" />
                <stop offset="94%" stopColor="#f97316" stopOpacity="0.66" />
                <stop offset="100%" stopColor="#f97316" stopOpacity="0.16" />
              </linearGradient>
            </defs>

            {/* TRÁI: He (M = 4, 2e, -268,9 °C) */}
            <text x="130" y="26" textAnchor="middle" fontSize="14.5" fontWeight="900" fill="#1B263B">
              He (M = 4 · 2e)
            </text>
            <text x="130" y="45" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#64748b">
              t° sôi: -268,9 °C
            </text>

            {/* 1 nét đứt mỏng yếu giữa 2 nguyên tử He */}
            <line
              x1="106"
              y1="142"
              x2="154"
              y2="142"
              stroke="#3b82f6"
              strokeWidth="1.6"
              strokeDasharray="4 4"
              strokeOpacity={heXeExcited ? '0.62' : '0.22'}
              className={heXeExcited ? 'vdw-dash-pulse' : ''}
            />

            {[72, 188].map((hx, idx) => (
              <g key={`he_${idx}`}>
                <ellipse
                  cx={heXeExcited ? hx + 3 : hx}
                  cy="142"
                  rx={heXeExcited ? 32 : 29}
                  ry={heXeExcited ? 27 : 29}
                  fill="url(#vdw-he-soft)"
                  stroke="#38bdf8"
                  strokeOpacity="0.32"
                  strokeWidth="1.2"
                  className="vdw-smooth"
                />
                {/* 2 chấm e⁻ nhỏ gọn */}
                <circle cx={hx - 14 + (heXeExcited ? 4 : 0)} cy="133" r="2.6" fill="#0284c7" fillOpacity="0.7" />
                <circle cx={hx + 15 + (heXeExcited ? 4 : 0)} cy="151" r="2.6" fill="#0284c7" fillOpacity="0.7" />
                {/* Hạt nhân cam nhỏ */}
                <circle cx={hx} cy="142" r="10.5" fill="url(#vdw-hexe-nuc)" stroke="#ffffff" strokeWidth="1.4" />
                <text x={hx} y="146" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#ffffff">He</text>
              </g>
            ))}

            <text x="130" y="220" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#475569">
              Mây e⁻ nhỏ gọn · khó lệch
            </text>
            <text x="130" y="239" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#94a3b8">
              Lực hút van der Waals rất yếu
            </text>

            {/* Vách ngăn */}
            <line x1="256" y1="16" x2="256" y2="248" stroke="#e2e8f0" strokeWidth="1.6" strokeDasharray="4 4" />

            {/* PHẢI: Xe (M = 131, 54e, -108,1 °C) */}
            <text x="450" y="26" textAnchor="middle" fontSize="14.5" fontWeight="900" fill="#3730a3">
              Xe (M = 131 · 54e)
            </text>
            <text x="450" y="45" textAnchor="middle" fontSize="12.5" fontWeight="900" fill="#E84A27">
              t° sôi: -108,1 °C (cao hơn +160,8 °C)
            </text>

            {/* 3 đường lực hút đậm nổi bật giữa 2 Xe (hạ thấp cách xa pill δ⁺ / δ⁻) */}
            <g>
              <path
                d="M 426 126 Q 450 118 474 126"
                fill="none"
                stroke="#3b82f6"
                strokeWidth={heXeExcited ? '2.6' : '1.4'}
                strokeDasharray="6 4"
                strokeLinecap="round"
                strokeOpacity={heXeExcited ? '0.95' : '0.25'}
                className={heXeExcited ? 'vdw-dash-pulse' : ''}
              />
              <line
                x1="424"
                y1="142"
                x2="476"
                y2="142"
                stroke="#4f46e5"
                strokeWidth={heXeExcited ? '3.8' : '1.6'}
                strokeDasharray="7 4"
                strokeLinecap="round"
                strokeOpacity={heXeExcited ? '1' : '0.28'}
                className={heXeExcited ? 'vdw-dash-pulse' : ''}
              />
              <path
                d="M 426 158 Q 450 166 474 158"
                fill="none"
                stroke="#3b82f6"
                strokeWidth={heXeExcited ? '2.6' : '1.4'}
                strokeDasharray="6 4"
                strokeLinecap="round"
                strokeOpacity={heXeExcited ? '0.95' : '0.25'}
                className={heXeExcited ? 'vdw-dash-pulse' : ''}
              />
            </g>

            {/* Cặp nguyên tử Xe mềm rộng, biến dạng mạnh khi kích thích */}
            {[344, 540].map((xx, idx) => {
              const cloudCx = heXeExcited ? xx + 12 : xx;
              const nucCx = heXeExcited ? xx - 14 : xx;
              const dots = heXeExcited ? XE_DOTS_RIGHT : XE_DOTS_SYM;
              return (
                <g key={`xe_${idx}`}>
                  <ellipse
                    cx={cloudCx}
                    cy="142"
                    rx={heXeExcited ? 68 : 54}
                    ry={heXeExcited ? 42 : 48}
                    fill={heXeExcited ? 'url(#vdw-xe-soft-shifted)' : 'url(#vdw-xe-soft-sym)'}
                    stroke="#6366f1"
                    strokeOpacity="0.26"
                    strokeWidth="1.2"
                    className={heXeExcited ? 'vdw-smooth' : 'vdw-cloud-breathe vdw-smooth'}
                  />
                  {dots.map(([dx, dy], dIdx) => (
                    <circle
                      key={dIdx}
                      cx={xx + dx}
                      cy={142 + dy}
                      r={heXeExcited && dx > 0 ? 3.2 : 2.6}
                      fill={heXeExcited && dx > 0 ? '#e11d48' : '#0284c7'}
                      fillOpacity={heXeExcited && dx > 0 ? '0.78' : '0.58'}
                      stroke="#ffffff"
                      strokeWidth="0.8"
                      className="vdw-smooth"
                    />
                  ))}
                  <circle cx={nucCx} cy="142" r="13.5" fill="url(#vdw-hexe-nuc)" stroke="#ffffff" strokeWidth="1.5" className="vdw-smooth" />
                  <text x={nucCx} y="146.5" textAnchor="middle" fontSize="12" fontWeight="900" fill="#ffffff" className="vdw-smooth">
                    Xe
                  </text>
                  {heXeExcited && (
                    <>
                      {renderPolarityPill(xx - 26, 76, 'pos')}
                      {renderPolarityPill(xx + 42, 76, 'neg')}
                    </>
                  )}
                </g>
              );
            })}

            {/* Ngắt 2 dòng gọn có padding thoáng 2 bên, không chạm viền khung */}
            <text x="450" y="220" textAnchor="middle" fontSize="12.5" fontWeight="900" fill="#3730a3">
              Mây e⁻ rộng &amp; mềm · biến dạng mạnh
            </text>
            <text x="450" y="239" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#1d4ed8">
              Nét lực hút đậm rõ hơn hẳn He
            </text>
          </svg>

          <div className="rounded-xl bg-indigo-50 border border-indigo-200 px-3 py-2 text-xs font-extrabold text-indigo-950 text-center">
            ↑ M &amp; số e → đám mây e⁻ dễ biến dạng → lực van der Waals mạnh hơn → ↑ t° sôi
          </div>
        </div>
      )}

      {/* CHẾ ĐỘ ĐỒNG BỘ MỤC 2: DIỆN TÍCH TIẾP XÚC (n-PENTANE vs NEOPENTANE + KÉO LẠI GẦN) */}
      {activeStage === 'area' && (
        <div className="space-y-2" data-testid="vdw-stage-area">
          <div className="flex flex-wrap items-center justify-between gap-2 bg-indigo-50 border border-indigo-200 rounded-xl px-3 py-1.5 text-xs">
            <span className="font-extrabold text-indigo-950">
              Đồng bộ Mục 2 · Diện tích tiếp xúc (C₅H₁₂ · M = 72)
            </span>
            <button
              type="button"
              data-testid="vdw-area-approach-btn"
              onClick={() => {
                setAreaApproached((v) => !v);
                playSound('click', soundEnabled);
              }}
              className={`px-2.5 py-1 rounded-lg font-extrabold border cursor-pointer transition ${
                areaApproached
                  ? 'bg-[#4F46E5] text-white border-[#4F46E5]'
                  : 'bg-white text-[#4F46E5] border-indigo-300 hover:bg-indigo-100'
              }`}
            >
              {areaApproached ? '↔ Tách ra xa' : '🧲 Kéo lại gần'}
            </button>
          </div>

          <svg
            viewBox="0 0 640 256"
            className="w-full h-auto bg-white rounded-xl border border-slate-200"
            role="img"
            aria-label="So sánh diện tích tiếp xúc giữa n-pentane và neopentane"
          >
            <defs>
              <linearGradient id="vdw-rod-grad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#f0f9ff" />
                <stop offset="100%" stopColor="#dbeafe" />
              </linearGradient>
              <radialGradient id="vdw-sphere-grad" cx="38%" cy="32%" r="68%">
                <stop offset="0%" stopColor="#fffbeb" />
                <stop offset="70%" stopColor="#fef3c7" stopOpacity="0.88" />
                <stop offset="100%" stopColor="#fde68a" stopOpacity="0.55" />
              </radialGradient>
              <linearGradient id="vdw-contact-band" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#bae6fd" stopOpacity="0.3" />
                <stop offset="50%" stopColor="#93c5fd" stopOpacity="0.62" />
                <stop offset="100%" stopColor="#bae6fd" stopOpacity="0.3" />
              </linearGradient>
            </defs>

            {/* TRÁI: n-pentane mạch thẳng */}
            <text x="164" y="25" textAnchor="middle" fontSize="14.5" fontWeight="900" fill="#1d4ed8">
              n-pentane (mạch thẳng)
            </text>
            <text x="164" y="44" textAnchor="middle" fontSize="12" fontWeight="700" fill="#475569">
              CH₃–CH₂–CH₂–CH₂–CH₃
            </text>

            {/* Dải tô sáng vùng tiếp xúc rộng khi kéo lại gần */}
            {areaApproached && (
              <g data-testid="vdw-area-contact-wide">
                <rect
                  x="30"
                  y="104"
                  width="268"
                  height="52"
                  rx="14"
                  fill="url(#vdw-contact-band)"
                  stroke="#3b82f6"
                  strokeOpacity="0.4"
                  strokeWidth="1.2"
                  strokeDasharray="5 4"
                />
                {[56, 100, 144, 188, 232, 274].map((xp, idx) => (
                  <line
                    key={idx}
                    x1={xp}
                    y1="106"
                    x2={xp}
                    y2="154"
                    stroke="#2563eb"
                    strokeWidth="2.8"
                    strokeDasharray="5 4"
                    strokeLinecap="round"
                    className="vdw-dash-pulse"
                  />
                ))}
              </g>
            )}

            {/* Thanh viên nang 1 (trên) */}
            <g style={{ transform: areaApproached ? 'translateY(10px)' : 'translateY(-6px)' }} className="vdw-smooth">
              <rect x="24" y="58" width="280" height="40" rx="20" fill="url(#vdw-rod-grad)" stroke="#2563eb" strokeWidth="2.2" />
              <text x="164" y="83" textAnchor="middle" fontSize="13.5" fontWeight="900" fill="#1B263B">
                CH₃ — CH₂ — CH₂ — CH₂ — CH₃
              </text>
            </g>

            {/* Thanh viên nang 2 (dưới) */}
            <g style={{ transform: areaApproached ? 'translateY(-10px)' : 'translateY(6px)' }} className="vdw-smooth">
              <rect x="24" y="162" width="280" height="40" rx="20" fill="url(#vdw-rod-grad)" stroke="#2563eb" strokeWidth="2.2" />
              <text x="164" y="187" textAnchor="middle" fontSize="13.5" fontWeight="900" fill="#1B263B">
                CH₃ — CH₂ — CH₂ — CH₂ — CH₃
              </text>
            </g>

            <rect x="48" y="216" width="232" height="28" rx="14" fill="#fff7ed" stroke="#fb923c" strokeWidth="1.4" />
            <text x="164" y="234.5" textAnchor="middle" fontSize="13.5" fontWeight="900" fill="#c2410c">
              t° sôi: 36,1 °C (tiếp xúc rộng)
            </text>

            {/* Vách ngăn */}
            <line x1="326" y1="16" x2="326" y2="244" stroke="#e2e8f0" strokeWidth="1.6" strokeDasharray="4 4" />

            {/* PHẢI: neopentane mạch nhánh gọn (nới rộng vòng ngoài r=56, lùi CH₃ vào trong + tăng cỡ chữ nét rõ) */}
            <text x="484" y="25" textAnchor="middle" fontSize="14.5" fontWeight="900" fill="#b45309">
              neopentane (mạch nhánh gọn)
            </text>
            <text x="484" y="44" textAnchor="middle" fontSize="12" fontWeight="700" fill="#475569">
              C(CH₃)₄ · dạng hình cầu
            </text>

            {/* Vùng tiếp xúc hẹp duy nhất ở giữa 2 khối cầu */}
            {areaApproached && (
              <g data-testid="vdw-area-contact-narrow">
                <ellipse
                  cx="484"
                  cy="130"
                  rx="18"
                  ry="24"
                  fill="#fef3c7"
                  fillOpacity="0.9"
                  stroke="#f59e0b"
                  strokeOpacity="0.6"
                  strokeWidth="1.2"
                  strokeDasharray="4 3"
                />
                <line x1="468" y1="122" x2="500" y2="122" stroke="#2563eb" strokeWidth="2.6" strokeDasharray="4 3" className="vdw-dash-pulse" />
                <line x1="468" y1="138" x2="500" y2="138" stroke="#2563eb" strokeWidth="2.6" strokeDasharray="4 3" className="vdw-dash-pulse" />
              </g>
            )}

            {/* 2 khối cầu neopentane với CH₃ lùi sâu vào trong, không dính mép nét đứt */}
            {[
              { cx: 404, shift: areaApproached ? 'translateX(14px)' : 'translateX(-6px)' },
              { cx: 564, shift: areaApproached ? 'translateX(-14px)' : 'translateX(6px)' },
            ].map((sp, idx) => (
              <g key={`neo_${idx}`} style={{ transform: sp.shift }} className="vdw-smooth">
                {/* Vỏ cầu nét đứt ngoài rộng rãi (r=56) */}
                <circle
                  cx={sp.cx}
                  cy="130"
                  r="56"
                  fill="url(#vdw-sphere-grad)"
                  stroke="#d97706"
                  strokeOpacity="0.68"
                  strokeWidth="2"
                  strokeDasharray="5 4"
                />
                {/* 4 liên kết ngắn tới 4 nhóm CH₃ */}
                {[
                  [-21, -20],
                  [21, -20],
                  [-21, 20],
                  [21, 20],
                ].map(([dx, dy], bIdx) => (
                  <line
                    key={bIdx}
                    x1={sp.cx}
                    y1="130"
                    x2={sp.cx + dx}
                    y2={130 + dy}
                    stroke="#b45309"
                    strokeOpacity="0.45"
                    strokeWidth="2"
                  />
                ))}
                <circle cx={sp.cx} cy="130" r="11" fill="#ffffff" stroke="#d97706" strokeWidth="1.8" />
                <text x={sp.cx} y="134.5" textAnchor="middle" fontSize="12" fontWeight="900" fill="#78350f">
                  C
                </text>
                {[
                  [-24, -22],
                  [24, -22],
                  [-24, 24],
                  [24, 24],
                ].map(([dx, dy], lIdx) => (
                  <g key={lIdx}>
                    <rect
                      x={sp.cx + dx - 17}
                      y={130 + dy - 10}
                      width="34"
                      height="20"
                      rx="6"
                      fill="#ffffff"
                      fillOpacity="0.92"
                      stroke="#fcd34d"
                      strokeWidth="1"
                    />
                    <text
                      x={sp.cx + dx}
                      y={130 + dy + 4}
                      textAnchor="middle"
                      fontSize="11.5"
                      fontWeight="900"
                      fill="#78350f"
                    >
                      CH₃
                    </text>
                  </g>
                ))}
              </g>
            ))}

            <rect x="368" y="216" width="232" height="28" rx="14" fill="#f1f5f9" stroke="#94a3b8" strokeWidth="1.4" />
            <text x="484" y="234.5" textAnchor="middle" fontSize="13.5" fontWeight="900" fill="#334155">
              t° sôi: 9,5 °C (chạm 1 vùng nhỏ)
            </text>
          </svg>

          <div className="rounded-xl bg-blue-50 border border-blue-200 px-3 py-2 text-xs font-bold text-[#1B263B] text-center">
            Cùng M = 72: mạch thẳng áp sát dọc chiều dài → nhiều nét lực hút van der Waals hơn hẳn khối cầu gọn!
          </div>
        </div>
      )}

      {/* CHẾ ĐỘ ĐỒNG BỘ MỤC 3: 2 BẪY NÂNG CAO (THANG TUYẾN TÍNH CHUNG -100 °C → +100 °C CÓ MỐC 0 °C) */}
      {activeStage === 'traps' && (
        <div className="space-y-2.5" data-testid="vdw-stage-traps">
          <div className="flex flex-wrap items-center justify-between gap-2 bg-amber-50 border border-amber-300 rounded-xl px-3 py-1.5 text-xs">
            <span className="font-extrabold text-amber-950">
              Đồng bộ Mục 3 · Đối chiếu trực quan 2 bẫy nâng cao
            </span>
            <span className="px-2 py-0.5 rounded-lg bg-white border border-amber-200 font-bold text-[11px] text-[#1B263B]">
              Thang tuyến tính chung: -100 °C → +100 °C
            </span>
          </div>

          {[
            {
              key: 'pair1',
              title: 'Cặp 1: M & số e chênh lệch lớn',
              diffBadge: 'Cao hơn +15,5 °C',
              borderCls: 'border-indigo-200',
              noteCls: 'bg-indigo-50/75 text-indigo-950',
              note: '→ M & số e của CCl₄ lớn hơn nhiều nên lực khuếch tán van der Waals áp đảo độ phân cực.',
              items: [
                {
                  formula: 'CCl₄',
                  meta: 'M = 154 · 74e',
                  polarLabel: 'KHÔNG phân cực',
                  polarCls: 'bg-teal-50 border-teal-200 text-teal-800',
                  temp: 76.7,
                  tempText: '76,7 °C',
                  barCls: 'bg-gradient-to-r from-[#4F46E5] to-[#E84A27]',
                  valCls: 'text-[#E84A27]',
                },
                {
                  formula: 'CHCl₃',
                  meta: 'M = 119,5 · 58e',
                  polarLabel: 'Phân cực',
                  polarCls: 'bg-sky-50 border-sky-200 text-sky-800',
                  temp: 61.2,
                  tempText: '61,2 °C',
                  barCls: 'bg-sky-500',
                  valCls: 'text-slate-700',
                },
              ],
            },
            {
              key: 'pair2',
              title: 'Cặp 2: Cùng tổng số electron (18e)',
              diffBadge: 'Cao hơn +10,7 °C',
              borderCls: 'border-sky-200',
              noteCls: 'bg-sky-50/80 text-sky-950',
              note: '→ Cùng 18e nên lực khuếch tán gần tương đương; CH₃F có thêm tương tác lưỡng cực – lưỡng cực (CH₃F không tạo liên kết hydrogen mạnh với chính nó).',
              items: [
                {
                  formula: 'CH₃F',
                  meta: 'M = 34 · 18e',
                  polarLabel: 'Phân cực (δ⁺–δ⁻)',
                  polarCls: 'bg-rose-50 border-rose-200 text-rose-800',
                  temp: -78.3,
                  tempText: '-78,3 °C',
                  barCls: 'bg-gradient-to-r from-[#2563EB] to-[#E84A27]',
                  valCls: 'text-[#E84A27]',
                },
                {
                  formula: 'C₂H₆',
                  meta: 'M = 30 · 18e',
                  polarLabel: 'KHÔNG phân cực',
                  polarCls: 'bg-slate-100 border-slate-300 text-slate-700',
                  temp: -89.0,
                  tempText: '-89,0 °C',
                  barCls: 'bg-slate-400',
                  valCls: 'text-slate-700',
                },
              ],
            },
          ].map((pair) => (
            <div key={pair.key} className={`bg-white rounded-xl border ${pair.borderCls} p-3 space-y-2 text-xs`}>
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <span className="font-black text-[#1B263B]">{pair.title}</span>
                <span className="px-2 py-0.5 rounded-full bg-orange-50 border border-orange-200 text-[#E84A27] font-extrabold text-[11px]">
                  {pair.diffBadge}
                </span>
              </div>

              <div className="space-y-2">
                {pair.items.map((it) => {
                  const pct = linearBpPercent(it.temp);
                  return (
                    <div key={it.formula} className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-black text-sm text-[#1B263B]">{it.formula}</span>
                          <span className="text-[11px] font-bold text-slate-600">{it.meta}</span>
                          <span className={`px-2 py-0.5 rounded-md border font-bold text-[10.5px] ${it.polarCls}`}>
                            {it.polarLabel}
                          </span>
                        </div>
                        <span className={`font-black font-mono ${it.valCls}`}>{it.tempText}</span>
                      </div>
                      {/* Thanh đo tuyến tính [-100 °C → +100 °C] kèm vạch mốc 0 °C mảnh ở giữa */}
                      <div className="relative h-3 w-full rounded-full bg-slate-100 overflow-hidden border border-slate-200/80">
                        <div
                          className={`h-full rounded-full ${it.barCls}`}
                          style={{ width: `${pct.toFixed(1)}%` }}
                        />
                        <div
                          title="Mốc 0 °C"
                          className="absolute top-0 bottom-0 left-1/2 w-[1.5px] bg-slate-500/70"
                        />
                      </div>
                    </div>
                  );
                })}
                {/* Nhãn vạch thước -100 °C | 0 °C | +100 °C */}
                <div className="flex items-center justify-between text-[10px] font-mono font-bold text-slate-500 pt-0.5">
                  <span>-100 °C</span>
                  <span className="text-slate-700">0 °C</span>
                  <span>+100 °C</span>
                </div>
              </div>

              <div className={`text-[11.5px] font-semibold rounded-lg px-2.5 py-1.5 ${pair.noteCls}`}>
                {pair.note}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * Sơ đồ so sánh bán kính nguyên tử N (2 lớp e, r = 75 pm) vs Cl (3 lớp e, r = 100 pm)
 * giải thích vì sao χ(Cl) = 3,16 > χ(N) = 3,04 nhưng HCl KHÔNG tạo liên kết hydrogen.
 */
export function HclTrapRadiusSvg() {
  return (
    <svg
      viewBox="0 0 460 142"
      data-testid="svg-hcl-trap-radius"
      className="w-full h-auto bg-white rounded-xl border border-amber-200"
    >
      {/* N (2 lớp e, r = 75 pm) */}
      <circle cx="80" cy="64" r="24" fill="#DBEAFE" fillOpacity="0.65" stroke="#2563EB" strokeWidth="2.2" />
      <circle cx="80" cy="64" r="13" fill="#EFF6FF" stroke="#3B82F6" strokeWidth="1.2" strokeDasharray="3 2" />
      <text x="80" y="69" textAnchor="middle" fontSize="14" fontWeight="900" fill="#1D4ED8">N</text>
      <text x="80" y="26" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#1E40AF">
        N (2 lớp e · r = 75 pm)
      </text>
      <text x="80" y="102" textAnchor="middle" fontSize="9" fontWeight="800" fill="#1D4ED8">
        δ⁻ tập trung đậm đặc
      </text>

      {/* Cặp e trên N hút mạnh H(δ⁺) */}
      <line x1="106" y1="64" x2="148" y2="64" stroke="#DC2626" strokeWidth="4" strokeDasharray="4 4" />
      <circle cx="164" cy="64" r="12" fill="#F8FAFC" stroke="#1B263B" strokeWidth="1.8" />
      <text x="164" y="68" textAnchor="middle" fontSize="11" fontWeight="900" fill="#1B263B">H</text>
      <text x="164" y="45" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#E84A27">δ⁺</text>
      <text x="122" y="124" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#047857">
        ✓ NH₃ (−33,4 °C): Tạo liên kết hydrogen
      </text>

      {/* Vách ngăn */}
      <line x1="226" y1="14" x2="226" y2="128" stroke="#E2E8F0" strokeWidth="1.5" strokeDasharray="4 3" />

      {/* Cl (3 lớp e, r = 100 pm) */}
      <circle cx="304" cy="64" r="35" fill="#F1F5F9" stroke="#64748B" strokeWidth="2" strokeDasharray="5 3" />
      <circle cx="304" cy="64" r="24" fill="none" stroke="#94A3B8" strokeWidth="1.2" />
      <circle cx="304" cy="64" r="13" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1.1" />
      <text x="304" y="69" textAnchor="middle" fontSize="14" fontWeight="900" fill="#334155">Cl</text>
      <text x="304" y="20" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#334155">
        Cl (3 lớp e · r = 100 pm)
      </text>
      <text x="304" y="108" textAnchor="middle" fontSize="9" fontWeight="700" fill="#64748B">
        Vỏ rộng → δ⁻ bị loãng
      </text>

      <line x1="342" y1="64" x2="386" y2="64" stroke="#CBD5E1" strokeWidth="2.5" strokeDasharray="3 4" />
      <text x="364" y="68" textAnchor="middle" fontSize="14" fontWeight="900" fill="#DC2626">✕</text>
      <circle cx="404" cy="64" r="12" fill="#F8FAFC" stroke="#1B263B" strokeWidth="1.8" />
      <text x="404" y="68" textAnchor="middle" fontSize="11" fontWeight="900" fill="#1B263B">H</text>
      <text x="404" y="45" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#E84A27">δ⁺</text>
      <text x="348" y="124" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#B91C1C">
        ✕ HCl (−85 °C): KHÔNG tạo liên kết hydrogen
      </text>
    </svg>
  );
}

/**
 * Sơ đồ mạng 4 liên kết hydrogen quanh 1 phân tử H₂O.
 */
export function WaterTetrahedralSvg() {
  return (
    <svg viewBox="0 0 420 155" data-testid="svg-h2o-tetrahedral" className="w-full max-w-[420px] mx-auto h-auto">
      <line x1="210" y1="78" x2="128" y2="38" stroke="#1B263B" strokeWidth="2.5" />
      <line x1="210" y1="78" x2="292" y2="38" stroke="#1B263B" strokeWidth="2.5" />
      <line x1="128" y1="38" x2="62" y2="28" stroke="#DC2626" strokeWidth="4" strokeDasharray="3 5" />
      <line x1="292" y1="38" x2="358" y2="28" stroke="#DC2626" strokeWidth="4" strokeDasharray="3 5" />
      <line x1="210" y1="78" x2="145" y2="126" stroke="#DC2626" strokeWidth="4" strokeDasharray="3 5" />
      <line x1="210" y1="78" x2="275" y2="126" stroke="#DC2626" strokeWidth="4" strokeDasharray="3 5" />

      <circle cx="210" cy="78" r="19" fill="#FEE2E2" stroke="#DC2626" strokeWidth="2" />
      <text x="210" y="83" textAnchor="middle" fontSize="13" fontWeight="900" fill="#991B1B">O (δ⁻)</text>
      <circle cx="128" cy="38" r="13" fill="#F1F5F9" stroke="#1B263B" strokeWidth="1.8" />
      <text x="128" y="42" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1B263B">Hδ⁺</text>
      <circle cx="292" cy="38" r="13" fill="#F1F5F9" stroke="#1B263B" strokeWidth="1.8" />
      <text x="292" y="42" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1B263B">Hδ⁺</text>

      <rect x="12" y="12" width="52" height="28" rx="10" fill="#DBEAFE" stroke="#2563EB" strokeWidth="1.5" />
      <text x="38" y="30" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1D4ED8">O(H₂O)</text>
      <rect x="356" y="12" width="52" height="28" rx="10" fill="#DBEAFE" stroke="#2563EB" strokeWidth="1.5" />
      <text x="382" y="30" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1D4ED8">O(H₂O)</text>
      <rect x="92" y="114" width="60" height="28" rx="10" fill="#DBEAFE" stroke="#2563EB" strokeWidth="1.5" />
      <text x="122" y="132" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1D4ED8">H(H₂O)</text>
      <rect x="268" y="114" width="60" height="28" rx="10" fill="#DBEAFE" stroke="#2563EB" strokeWidth="1.5" />
      <text x="298" y="132" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1D4ED8">H(H₂O)</text>
    </svg>
  );
}

/**
 * CTCT SVG minh họa 3 ví dụ Liên phân tử vs Nội phân tử:
 * - 'dimer': Dimer CH₃COOH vòng 8 cạnh qua 2 cầu O–H···O=C
 * - 'glycol': Ethylene glycol HO–CH₂–CH₂–OH tạo cầu nội phân tử O–H···O
 * - 'dna': Cặp A=T (2 LK hydrogen) và G≡C (3 LK hydrogen)
 */
export function StructureExampleSvg({ kind }) {
  if (kind === 'dimer') {
    return (
      <svg
        viewBox="0 0 460 148"
        data-testid="svg-ch3cooh-dimer"
        className="w-full h-auto bg-white rounded-xl border border-sky-200"
      >
        {/* Phân tử 1 (trái) */}
        <line x1="48" y1="74" x2="96" y2="74" stroke="#1B263B" strokeWidth="2.8" />
        <line x1="96" y1="71" x2="142" y2="39" stroke="#1B263B" strokeWidth="2.4" />
        <line x1="101" y1="76" x2="147" y2="44" stroke="#1B263B" strokeWidth="2.4" />
        <line x1="98" y1="74" x2="146" y2="108" stroke="#1B263B" strokeWidth="2.8" />
        <line x1="158" y1="108" x2="196" y2="108" stroke="#1B263B" strokeWidth="2.8" />

        <rect x="14" y="61" width="42" height="26" rx="8" fill="#F1F5F9" stroke="#64748B" strokeWidth="1.5" />
        <text x="35" y="78" textAnchor="middle" fontSize="11" fontWeight="900" fill="#1B263B">CH₃</text>
        <circle cx="98" cy="74" r="13" fill="#FEF3C7" stroke="#92400E" strokeWidth="1.8" />
        <text x="98" y="78" textAnchor="middle" fontSize="12" fontWeight="900" fill="#78350F">C</text>
        <circle cx="150" cy="40" r="13" fill="#FEE2E2" stroke="#DC2626" strokeWidth="1.8" />
        <text x="150" y="44" textAnchor="middle" fontSize="12" fontWeight="900" fill="#991B1B">O</text>
        <text x="150" y="21" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#DC2626">δ⁻</text>
        <circle cx="150" cy="108" r="13" fill="#FEE2E2" stroke="#DC2626" strokeWidth="1.8" />
        <text x="150" y="112" textAnchor="middle" fontSize="12" fontWeight="900" fill="#991B1B">O</text>
        <circle cx="204" cy="108" r="11" fill="#F8FAFC" stroke="#1B263B" strokeWidth="1.8" />
        <text x="204" y="112" textAnchor="middle" fontSize="11" fontWeight="900" fill="#1B263B">H</text>
        <text x="204" y="128" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#0369A1">δ⁺</text>

        {/* 2 cầu liên kết hydrogen O–H···O=C khép vòng 8 cạnh */}
        <line x1="168" y1="40" x2="244" y2="40" stroke="#DC2626" strokeWidth="4" strokeDasharray="3 5" />
        <line x1="218" y1="108" x2="294" y2="108" stroke="#DC2626" strokeWidth="4" strokeDasharray="3 5" />
        <rect x="172" y="64" width="116" height="20" rx="10" fill="#FEF2F2" stroke="#DC2626" strokeWidth="1.3" />
        <text x="230" y="77.5" textAnchor="middle" fontSize="9" fontWeight="900" fill="#B91C1C">
          Vòng 8 cạnh · 2 cầu ···
        </text>

        {/* Phân tử 2 (phải, xoay ngược đối xứng) */}
        <line x1="268" y1="40" x2="302" y2="40" stroke="#1B263B" strokeWidth="2.8" />
        <line x1="318" y1="40" x2="362" y2="74" stroke="#1B263B" strokeWidth="2.8" />
        <line x1="313" y1="104" x2="359" y2="72" stroke="#1B263B" strokeWidth="2.4" />
        <line x1="318" y1="109" x2="364" y2="77" stroke="#1B263B" strokeWidth="2.4" />
        <line x1="362" y1="74" x2="410" y2="74" stroke="#1B263B" strokeWidth="2.8" />

        <circle cx="256" cy="40" r="11" fill="#F8FAFC" stroke="#1B263B" strokeWidth="1.8" />
        <text x="256" y="44" textAnchor="middle" fontSize="11" fontWeight="900" fill="#1B263B">H</text>
        <text x="256" y="23" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#0369A1">δ⁺</text>
        <circle cx="310" cy="40" r="13" fill="#FEE2E2" stroke="#DC2626" strokeWidth="1.8" />
        <text x="310" y="44" textAnchor="middle" fontSize="12" fontWeight="900" fill="#991B1B">O</text>
        <circle cx="310" cy="108" r="13" fill="#FEE2E2" stroke="#DC2626" strokeWidth="1.8" />
        <text x="310" y="112" textAnchor="middle" fontSize="12" fontWeight="900" fill="#991B1B">O</text>
        <text x="310" y="132" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#DC2626">δ⁻</text>
        <circle cx="362" cy="74" r="13" fill="#FEF3C7" stroke="#92400E" strokeWidth="1.8" />
        <text x="362" y="78" textAnchor="middle" fontSize="12" fontWeight="900" fill="#78350F">C</text>
        <rect x="404" y="61" width="42" height="26" rx="8" fill="#F1F5F9" stroke="#64748B" strokeWidth="1.5" />
        <text x="425" y="78" textAnchor="middle" fontSize="11" fontWeight="900" fill="#1B263B">CH₃</text>
      </svg>
    );
  }

  if (kind === 'glycol') {
    return (
      <svg
        viewBox="0 0 460 124"
        data-testid="svg-glycol-intramol"
        className="w-full h-auto bg-white rounded-xl border border-emerald-200"
      >
        {/* Khung mạch C gập lại trong cùng 1 phân tử */}
        <line x1="162" y1="32" x2="298" y2="32" stroke="#1B263B" strokeWidth="3" />
        <line x1="162" y1="32" x2="146" y2="84" stroke="#1B263B" strokeWidth="3" />
        <line x1="298" y1="32" x2="314" y2="84" stroke="#1B263B" strokeWidth="3" />
        <line x1="146" y1="84" x2="104" y2="100" stroke="#1B263B" strokeWidth="2.8" />
        <line x1="314" y1="84" x2="262" y2="84" stroke="#1B263B" strokeWidth="2.8" />

        {/* 2 nhóm CH₂ */}
        <rect x="138" y="18" width="48" height="26" rx="8" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.6" />
        <text x="162" y="35" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#78350F">CH₂</text>
        <rect x="274" y="18" width="48" height="26" rx="8" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.6" />
        <text x="298" y="35" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#78350F">CH₂</text>

        {/* 2 nhóm -OH gập hướng vào nhau tạo cầu nội phân tử */}
        <circle cx="146" cy="84" r="14" fill="#FEE2E2" stroke="#DC2626" strokeWidth="1.8" />
        <text x="146" y="88" textAnchor="middle" fontSize="12" fontWeight="900" fill="#991B1B">O</text>
        <text x="146" y="111" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#DC2626">δ⁻</text>
        <circle cx="96" cy="104" r="11" fill="#F8FAFC" stroke="#1B263B" strokeWidth="1.8" />
        <text x="96" y="108" textAnchor="middle" fontSize="11" fontWeight="900" fill="#1B263B">H</text>

        <circle cx="314" cy="84" r="14" fill="#FEE2E2" stroke="#DC2626" strokeWidth="1.8" />
        <text x="314" y="88" textAnchor="middle" fontSize="12" fontWeight="900" fill="#991B1B">O</text>
        <circle cx="252" cy="84" r="11" fill="#F8FAFC" stroke="#1B263B" strokeWidth="1.8" />
        <text x="252" y="88" textAnchor="middle" fontSize="11" fontWeight="900" fill="#1B263B">H</text>
        <text x="252" y="111" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#0369A1">δ⁺</text>

        {/* Cầu nội phân tử O···H (đỏ đậm chuẩn LK Hydrogen, tách hẳn khỏi δ⁺) */}
        <line x1="164" y1="84" x2="238" y2="84" stroke="#DC2626" strokeWidth="4" strokeDasharray="3 5" />
        <text x="201" y="68" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#B91C1C">
          Cầu nội phân tử (···)
        </text>
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 460 142"
      data-testid="svg-dna-pairs"
      className="w-full h-auto bg-white rounded-xl border border-indigo-200"
    >
      {/* Hai mạch khung xoắn kép trái - phải */}
      <line x1="68" y1="16" x2="68" y2="126" stroke="#1B263B" strokeWidth="5" strokeLinecap="round" />
      <line x1="392" y1="16" x2="392" y2="126" stroke="#1B263B" strokeWidth="5" strokeLinecap="round" />
      <text x="40" y="74" textAnchor="middle" fontSize="10" fontWeight="900" fill="#475569">Mạch 1</text>
      <text x="420" y="74" textAnchor="middle" fontSize="10" fontWeight="900" fill="#475569">Mạch 2</text>

      {/* Cặp A - T (2 liên kết hydrogen) */}
      <line x1="68" y1="44" x2="108" y2="44" stroke="#1B263B" strokeWidth="2.5" />
      <line x1="352" y1="44" x2="392" y2="44" stroke="#1B263B" strokeWidth="2.5" />
      <rect x="108" y="28" width="54" height="32" rx="10" fill="#DBEAFE" stroke="#2563EB" strokeWidth="1.8" />
      <text x="135" y="49" textAnchor="middle" fontSize="14" fontWeight="900" fill="#1D4ED8">A</text>
      <rect x="298" y="28" width="54" height="32" rx="10" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.8" />
      <text x="325" y="49" textAnchor="middle" fontSize="14" fontWeight="900" fill="#B45309">T</text>
      <line x1="166" y1="38" x2="294" y2="38" stroke="#DC2626" strokeWidth="4" strokeDasharray="3 5" />
      <line x1="166" y1="50" x2="294" y2="50" stroke="#DC2626" strokeWidth="4" strokeDasharray="3 5" />
      <rect x="180" y="15" width="100" height="17" rx="8.5" fill="#FEF2F2" stroke="#FCA5A5" strokeWidth="1" />
      <text x="230" y="27" textAnchor="middle" fontSize="9" fontWeight="900" fill="#B91C1C">2 liên kết hydrogen</text>

      {/* Cặp G - C (3 liên kết hydrogen) */}
      <line x1="68" y1="98" x2="108" y2="98" stroke="#1B263B" strokeWidth="2.5" />
      <line x1="352" y1="98" x2="392" y2="98" stroke="#1B263B" strokeWidth="2.5" />
      <rect x="108" y="82" width="54" height="32" rx="10" fill="#DCFCE7" stroke="#16A34A" strokeWidth="1.8" />
      <text x="135" y="103" textAnchor="middle" fontSize="14" fontWeight="900" fill="#166534">G</text>
      <rect x="298" y="82" width="54" height="32" rx="10" fill="#FCE7F3" stroke="#DB2777" strokeWidth="1.8" />
      <text x="325" y="103" textAnchor="middle" fontSize="14" fontWeight="900" fill="#9D174D">C</text>
      <line x1="166" y1="88" x2="294" y2="88" stroke="#DC2626" strokeWidth="4" strokeDasharray="3 5" />
      <line x1="166" y1="98" x2="294" y2="98" stroke="#DC2626" strokeWidth="4" strokeDasharray="3 5" />
      <line x1="166" y1="108" x2="294" y2="108" stroke="#DC2626" strokeWidth="4" strokeDasharray="3 5" />
      <rect x="180" y="118" width="100" height="17" rx="8.5" fill="#FEF2F2" stroke="#FCA5A5" strokeWidth="1" />
      <text x="230" y="130" textAnchor="middle" fontSize="9" fontWeight="900" fill="#B91C1C">3 liên kết hydrogen</text>
    </svg>
  );
}

const ETHANOL_PAIR_SPEC = {
  best: {
    acceptor: 'alcohol',
    donor: 'water',
    badge: '✓ Bền nhất: O(ethanol, δ⁻ lớn nhất) ··· H(nước, δ⁺ lớn nhất)',
    pillCls: 'bg-emerald-50 border-emerald-300 text-emerald-800',
    accDelta: 'δ⁻ lớn nhất (O ethanol)',
    donDelta: 'δ⁺ lớn nhất (H nước)',
    noteUnder: null,
  },
  ww: {
    acceptor: 'water',
    donor: 'water',
    badge: '• Bền nhì: O(nước) ··· H(nước) (mạng 4 LK H → 100 °C)',
    pillCls: 'bg-sky-50 border-sky-300 text-sky-900',
    accDelta: 'δ⁻ vừa (O nước)',
    donDelta: 'δ⁺ lớn (H nước)',
    noteUnder: null,
  },
  cc: {
    acceptor: 'alcohol',
    donor: 'alcohol',
    badge: '• Trung bình yếu: O(ethanol) ··· H(ethanol) (cản trở –C₂H₅)',
    pillCls: 'bg-amber-50 border-amber-300 text-amber-900',
    accDelta: 'δ⁻ lớn (O ethanol)',
    donDelta: 'δ⁺ nhỏ (H ethanol)',
    noteUnder: 'cản trở không gian gốc –C₂H₅',
  },
  weakest: {
    acceptor: 'water',
    donor: 'alcohol',
    badge: '✕ Kém bền nhất: O(nước, δ⁻ vừa) ··· H(ethanol, δ⁺ nhỏ nhất)',
    pillCls: 'bg-rose-50 border-rose-300 text-rose-800',
    accDelta: 'δ⁻ vừa (O nước)',
    donDelta: 'δ⁺ nhỏ nhất (H ethanol)',
    noteUnder: 'lực hút tĩnh điện yếu nhất',
  },
};

/**
 * CTCT SVG cho từng kiểu trong 4 kiểu liên kết hydrogen của dung dịch C₂H₅OH / H₂O.
 * Trái = nguyên tử O nhận LK H, Phải = H–O cho LK H (khớp 100% chiều đọc O(...) ··· H(...)).
 * Tiêu đề đặt ở thẻ pill HTML tự co giãn bên ngoài SVG để không bao giờ tràn khung.
 */
export function EthanolWaterPairSvg({ pairId }) {
  const spec = ETHANOL_PAIR_SPEC[pairId] || ETHANOL_PAIR_SPEC.best;
  const acceptorIsAlc = spec.acceptor === 'alcohol';
  const donorIsAlc = spec.donor === 'alcohol';

  return (
    <div className="space-y-2">
      <div className="flex justify-center">
        <span
          data-testid={`pill-c2h5oh-pair-${pairId}`}
          className={`inline-flex items-center rounded-full border px-3.5 py-1 text-xs sm:text-sm font-bold text-center ${spec.pillCls}`}
        >
          {spec.badge}
        </span>
      </div>
      <svg
        viewBox="0 0 500 112"
        data-testid={`svg-c2h5oh-pair-${pairId}`}
        className="w-full max-w-2xl mx-auto h-auto bg-white rounded-xl border border-indigo-200"
      >
        {/* Bên trái: Nguyên tử O nhận liên kết Hydrogen */}
        {acceptorIsAlc ? (
          <g>
            <rect x="14" y="42" width="60" height="28" rx="8" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.6" />
            <text x="44" y="60" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#78350F">C₂H₅–</text>
            <line x1="76" y1="56" x2="114" y2="56" stroke="#D97706" strokeWidth="2.8" />
            <polygon points="112,51 122,56 112,61" fill="#D97706" />
            <text x="97" y="44" textAnchor="middle" fontSize="9" fontWeight="900" fill="#B45309">đẩy e</text>
            <line x1="140" y1="70" x2="140" y2="92" stroke="#1B263B" strokeWidth="2.4" />
            <text x="140" y="105" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#334155">H</text>
          </g>
        ) : (
          <g>
            <line x1="92" y1="34" x2="126" y2="50" stroke="#1B263B" strokeWidth="2.6" />
            <line x1="92" y1="80" x2="126" y2="62" stroke="#1B263B" strokeWidth="2.6" />
            <circle cx="82" cy="30" r="11" fill="#F8FAFC" stroke="#64748B" strokeWidth="1.6" />
            <text x="82" y="34" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#1B263B">H</text>
            <circle cx="82" cy="84" r="11" fill="#F8FAFC" stroke="#64748B" strokeWidth="1.6" />
            <text x="82" y="88" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#1B263B">H</text>
          </g>
        )}

        <circle cx="140" cy="56" r="16" fill="#FEE2E2" stroke="#DC2626" strokeWidth="2" />
        <text x="140" y="61" textAnchor="middle" fontSize="13" fontWeight="900" fill="#991B1B">O</text>
        <circle cx="161" cy="51" r="2.8" fill="#DC2626" />
        <circle cx="161" cy="61" r="2.8" fill="#DC2626" />
        <text x="140" y="29" textAnchor="middle" fontSize="10" fontWeight="900" fill="#DC2626">
          {spec.accDelta}
        </text>

        {/* Cầu Liên kết Hydrogen ··· luôn đỏ đậm chuẩn hệ thống */}
        <line
          x1="170"
          y1="56"
          x2="286"
          y2="56"
          stroke="#DC2626"
          strokeWidth="4.5"
          strokeDasharray="2 7"
          strokeLinecap="round"
        />
        {spec.noteUnder && (
          <text x="228" y="82" textAnchor="middle" fontSize="9" fontWeight="900" fill="#B45309">
            {spec.noteUnder}
          </text>
        )}

        {/* Bên phải: Nguyên tử H(δ⁺) linh động cho liên kết Hydrogen */}
        <circle cx="304" cy="56" r="12.5" fill="#F8FAFC" stroke="#1B263B" strokeWidth="1.8" />
        <text x="304" y="60.5" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#1B263B">H</text>
        <text x="304" y="32" textAnchor="middle" fontSize="10" fontWeight="900" fill="#1D4ED8">
          {spec.donDelta}
        </text>

        <line x1="317" y1="56" x2="352" y2="56" stroke="#1B263B" strokeWidth="2.8" />
        <circle cx="368" cy="56" r="16" fill="#FEE2E2" stroke="#DC2626" strokeWidth="2" />
        <text x="368" y="61" textAnchor="middle" fontSize="13" fontWeight="900" fill="#991B1B">O</text>

        {donorIsAlc ? (
          <g>
            <line x1="424" y1="56" x2="388" y2="56" stroke="#D97706" strokeWidth="2.8" />
            <polygon points="390,51 381,56 390,61" fill="#D97706" />
            <text x="406" y="44" textAnchor="middle" fontSize="9" fontWeight="900" fill="#B45309">đẩy e</text>
            <rect x="426" y="42" width="60" height="28" rx="8" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.6" />
            <text x="456" y="60" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#78350F">–C₂H₅</text>
          </g>
        ) : (
          <g>
            <line x1="382" y1="62" x2="418" y2="84" stroke="#1B263B" strokeWidth="2.6" />
            <circle cx="428" cy="88" r="11" fill="#F8FAFC" stroke="#64748B" strokeWidth="1.6" />
            <text x="428" y="92" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#1B263B">H</text>
          </g>
        )}
      </svg>
    </div>
  );
}

/**
 * CTCT SVG so sánh Pentane mạch thẳng (t°s = 36,1 °C) nhiều điểm tiếp xúc ~~~
 * với Neopentane dạng hình cầu (t°s = 9,5 °C) chỉ có 2 điểm tiếp xúc giữa các nhóm CH₃.
 * Đồng bộ quy ước màu tím-lam (#4F46E5 / #6366F1) cho tương tác van der Waals.
 */
export function PentaneVsNeopentaneSvg() {
  const pentaneNodes = [
    [42, 46, 'CH₃'],
    [84, 34, 'CH₂'],
    [126, 46, 'CH₂'],
    [168, 34, 'CH₂'],
    [210, 46, 'CH₃'],
  ];

  const trimLine = (x1, y1, r1, x2, y2, r2) => {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const d = Math.hypot(dx, dy) || 1;
    const ux = dx / d;
    const uy = dy / d;
    return { x1: x1 + ux * r1, y1: y1 + uy * r1, x2: x2 - ux * r2, y2: y2 - uy * r2 };
  };

  const renderNeopentaneMol = (cx, cy, prefix) => {
    const branches = [
      [cx - 28, cy - 25],
      [cx - 28, cy + 25],
      [cx + 28, cy - 25],
      [cx + 28, cy + 25],
    ];
    return (
      <g key={prefix}>
        {/* Vỏ cầu bán trong suốt */}
        <circle
          cx={cx}
          cy={cy}
          r="46"
          fill="#EEF2FF"
          fillOpacity="0.6"
          stroke="#6366F1"
          strokeWidth="1.6"
          strokeDasharray="4 3"
        />
        {branches.map(([bx, by], idx) => {
          const seg = trimLine(cx, cy, 9.5, bx, by, 12);
          return <line key={idx} x1={seg.x1} y1={seg.y1} x2={seg.x2} y2={seg.y2} stroke="#1B263B" strokeWidth="2.2" />;
        })}
        <circle cx={cx} cy={cy} r="9.5" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.7" />
        <text x={cx} y={cy + 3.5} textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#78350F">
          C
        </text>
        {branches.map(([bx, by], idx) => (
          <g key={idx}>
            <rect
              x={bx - 15}
              y={by - 8.5}
              width="30"
              height="17"
              rx="5"
              fill="#FFFFFF"
              stroke="#D97706"
              strokeWidth="1.4"
            />
            <text x={bx} y={by + 3.3} textAnchor="middle" fontSize="8.8" fontWeight="900" fill="#78350F">
              CH₃
            </text>
          </g>
        ))}
      </g>
    );
  };

  return (
    <svg
      viewBox="0 0 536 164"
      data-testid="svg-pentane-neopentane"
      className="w-full h-auto bg-white rounded-xl border border-indigo-200"
    >
      {/* Trái: Pentane mạch thẳng, vỏ viên nang song song + vùng tiếp xúc rộng */}
      <text x="126" y="17" textAnchor="middle" fontSize="9" fontWeight="900" fill="#4338CA">
        Pentane mạch thẳng · t°s = 36,1 °C (tiếp xúc rộng)
      </text>

      {/* Vùng sáng tiếp xúc rộng giữa 2 viên nang */}
      <rect x="26" y="54" width="200" height="44" rx="12" fill="#E0E7FF" fillOpacity="0.6" />
      {/* 2 vỏ viên nang bao quanh 2 mạch Pentane */}
      <rect x="20" y="22" width="212" height="36" rx="18" fill="#EEF2FF" fillOpacity="0.82" stroke="#6366F1" strokeWidth="1.6" />
      <rect x="20" y="94" width="212" height="36" rx="18" fill="#EEF2FF" fillOpacity="0.82" stroke="#6366F1" strokeWidth="1.6" />

      {/* 5 tia sóng xanh dương mảnh ~~~ nối giữa 2 mạch */}
      {pentaneNodes.map(([x, y], i) => (
        <path
          key={`wave_${i}`}
          d={`M ${x} ${y + 12} Q ${x - 4} ${y + 26} ${x + 3} ${y + 39} T ${x} ${y + 56}`}
          fill="none"
          stroke="#2563EB"
          strokeWidth="2"
          strokeDasharray="3 2"
        />
      ))}
      <rect x="40" y="67" width="172" height="17" rx="8.5" fill="#FFFFFF" stroke="#6366F1" strokeWidth="1" />
      <text x="126" y="79" textAnchor="middle" fontSize="8" fontWeight="800" fill="#4338CA">
        Vùng tiếp xúc rộng · 5 tia ~~~
      </text>

      {/* Khung liên kết rút gọn + Nhãn CH₃, CH₂ rõ ràng */}
      {pentaneNodes.slice(0, -1).map(([x1, y1], i) => {
        const [x2, y2] = pentaneNodes[i + 1];
        const topSeg = trimLine(x1, y1, 13, x2, y2, 13);
        const botSeg = trimLine(x1, y1 + 72, 13, x2, y2 + 72, 13);
        return (
          <g key={`pseg_${i}`}>
            <line x1={topSeg.x1} y1={topSeg.y1} x2={topSeg.x2} y2={topSeg.y2} stroke="#1B263B" strokeWidth="2.4" />
            <line x1={botSeg.x1} y1={botSeg.y1} x2={botSeg.x2} y2={botSeg.y2} stroke="#1B263B" strokeWidth="2.4" />
          </g>
        );
      })}
      {pentaneNodes.map(([x, y, lbl], i) => (
        <g key={`pnode_${i}`}>
          <rect x={x - 14.5} y={y - 8.5} width="29" height="17" rx="6" fill="#FFFFFF" stroke="#4F46E5" strokeWidth="1.4" />
          <text x={x} y={y + 3.2} textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#1B263B">{lbl}</text>
          <rect x={x - 14.5} y={y + 72 - 8.5} width="29" height="17" rx="6" fill="#FFFFFF" stroke="#4F46E5" strokeWidth="1.4" />
          <text x={x} y={y + 72 + 3.2} textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#1B263B">{lbl}</text>
        </g>
      ))}
      <text x="126" y="151" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#4338CA">
        5 vị trí tiếp xúc ~~~ dọc mạch C₅H₁₂ (tiếp xúc rộng)
      </text>

      <line x1="264" y1="10" x2="264" y2="154" stroke="#E2E8F0" strokeWidth="1.5" strokeDasharray="4 3" />

      {/* Phải: 2 phân tử Neopentane hình cầu, chỉ chạm hẹp */}
      <text x="400" y="17" textAnchor="middle" fontSize="9" fontWeight="900" fill="#B45309">
        Neopentane dạng cầu · t°s = 9,5 °C (ít tiếp xúc)
      </text>
      {renderNeopentaneMol(326, 80, 'neo1')}
      {renderNeopentaneMol(474, 80, 'neo2')}

      {/* 2 tia sóng xanh dương mảnh nối khe hẹp giữa 2 vỏ cầu */}
      <path
        d="M 372 55 Q 379 49 386 55 T 400 55 T 414 55 T 428 55"
        fill="none"
        stroke="#2563EB"
        strokeWidth="2"
        strokeDasharray="4 2"
      />
      <path
        d="M 372 105 Q 379 99 386 105 T 400 105 T 414 105 T 428 105"
        fill="none"
        stroke="#2563EB"
        strokeWidth="2"
        strokeDasharray="4 2"
      />
      <rect x="373" y="71.5" width="54" height="17" rx="8.5" fill="#EEF2FF" stroke="#6366F1" strokeWidth="1" />
      <text x="400" y="83" textAnchor="middle" fontSize="8" fontWeight="900" fill="#4338CA">
        2 tiếp xúc
      </text>

      <text x="400" y="151" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#475569">
        Chỉ có 2 điểm tiếp xúc ~~~ giữa các nhóm CH₃
      </text>
    </svg>
  );
}

/**
 * CTCT SVG cho 2 bẫy nâng cao tương tác van der Waals (sửa đúng 74e & 58e, không tràn vòng tròn):
 * - Bẫy 1: CCl₄ (74e, KHÔNG phân cực, 76,8 °C) > CHCl₃ (58e, Phân cực, 61,2 °C)
 * - Bẫy 2: CH₃F (18e, Phân cực, −78,3 °C) > C₂H₆ (18e, KHÔNG phân cực, −89,0 °C)
 */
export function VanDerWaalsTrapsSvg() {
  return (
    <svg
      viewBox="0 0 500 156"
      data-testid="svg-vdw-traps"
      className="w-full h-auto bg-white rounded-xl border border-amber-200"
    >
      <defs>
        <linearGradient id="trap-ch3f-grad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#DBEAFE" />
          <stop offset="50%" stopColor="#E0E7FF" />
          <stop offset="100%" stopColor="#FECACA" />
        </linearGradient>
      </defs>

      {/* Bẫy 1: CCl₄ (74e) > CHCl₃ (58e) */}
      <rect x="8" y="8" width="236" height="140" rx="12" fill="#FFFBEB" stroke="#FCD34D" strokeWidth="1.4" />
      <text x="126" y="25" textAnchor="middle" fontSize="9.8" fontWeight="900" fill="#92400E">
        Bẫy 1: CCl₄ (74e) &gt; CHCl₃ (58e)
      </text>

      {/* Mây CCl₄ to hơn hẳn */}
      <rect x="20" y="38" width="96" height="44" rx="22" fill="#EEF2FF" stroke="#4F46E5" strokeWidth="2" />
      <text x="68" y="57" textAnchor="middle" fontSize="13" fontWeight="900" fill="#1B263B">CCl₄</text>
      <text x="68" y="72" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4338CA">74e · M = 154</text>
      <rect x="19" y="88" width="98" height="20" rx="10" fill="#FFFFFF" stroke="#0D9488" strokeWidth="1.2" />
      <text x="68" y="101.5" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#0F766E">KHÔNG phân cực</text>
      <text x="68" y="128" textAnchor="middle" fontSize="11" fontWeight="900" fill="#E84A27">76,7 °C</text>

      <text x="130" y="66" textAnchor="middle" fontSize="16" fontWeight="900" fill="#1B263B">&gt;</text>

      {/* Mây CHCl₃ nhỏ hơn */}
      <rect x="148" y="42" width="84" height="36" rx="18" fill="url(#trap-ch3f-grad)" stroke="#0284C7" strokeWidth="1.8" />
      <text x="190" y="58" textAnchor="middle" fontSize="12" fontWeight="900" fill="#0369A1">CHCl₃</text>
      <text x="190" y="71" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#1E40AF">58e · M = 119,5</text>
      <rect x="154" y="88" width="72" height="20" rx="10" fill="#E0F2FE" stroke="#0284C7" strokeWidth="1.2" />
      <text x="190" y="101.5" textAnchor="middle" fontSize="9" fontWeight="800" fill="#0369A1">Phân cực</text>
      <text x="190" y="128" textAnchor="middle" fontSize="11" fontWeight="900" fill="#475569">61,2 °C</text>

      {/* Bẫy 2: Cùng 18e: CH₃F > C₂H₆ */}
      <rect x="256" y="8" width="236" height="140" rx="12" fill="#F0F9FF" stroke="#7DD3FC" strokeWidth="1.4" />
      <text x="374" y="25" textAnchor="middle" fontSize="9.8" fontWeight="900" fill="#0369A1">
        Bẫy 2 (cùng 18e): CH₃F &gt; C₂H₆
      </text>

      {/* Mây CH₃–F phân cực rõ xanh -> đỏ */}
      <rect x="268" y="40" width="90" height="40" rx="20" fill="url(#trap-ch3f-grad)" stroke="#2563EB" strokeWidth="1.8" />
      <text x="313" y="58" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#1B263B">CH₃–F</text>
      <text x="292" y="72" textAnchor="middle" fontSize="9" fontWeight="800" fill="#1D4ED8">δ⁺</text>
      <text x="336" y="72" textAnchor="middle" fontSize="9" fontWeight="800" fill="#DC2626">δ⁻</text>
      <rect x="277" y="88" width="72" height="20" rx="10" fill="#FEE2E2" stroke="#DC2626" strokeWidth="1.2" />
      <text x="313" y="101.5" textAnchor="middle" fontSize="9" fontWeight="800" fill="#B91C1C">Phân cực</text>
      <text x="313" y="128" textAnchor="middle" fontSize="11" fontWeight="900" fill="#E84A27">−78,3 °C</text>

      <text x="372" y="66" textAnchor="middle" fontSize="16" fontWeight="900" fill="#1B263B">&gt;</text>

      {/* Mây CH₃–CH₃ xám trung hòa */}
      <rect x="386" y="40" width="94" height="40" rx="20" fill="#F1F5F9" stroke="#64748B" strokeWidth="1.8" />
      <text x="433" y="58" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#334155">CH₃–CH₃</text>
      <text x="433" y="72" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#64748B">18e · cân đối</text>
      <rect x="384" y="88" width="98" height="20" rx="10" fill="#FFFFFF" stroke="#64748B" strokeWidth="1.2" />
      <text x="433" y="101.5" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#334155">KHÔNG phân cực</text>
      <text x="433" y="128" textAnchor="middle" fontSize="11" fontWeight="900" fill="#475569">−89,0 °C</text>
    </svg>
  );
}
