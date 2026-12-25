import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  IR_GROUPS,
  IR_BAND_DEFS,
  IR_CHEAT_SHEET_ROWS,
  IR_LAB_SPECTRA,
  IR_STEP2_SPECTRA,
  IR_LEVEL1_QUESTIONS,
  IR_LEVEL2_QUESTIONS,
  IR_LEVEL3_QUESTIONS,
  evaluateIRTransmittance,
  buildIRCurvePath,
} from '../../data/irSpectrumLabData';
import { playSound } from '../../utils/helpers';

// ==================== HẰNG SỐ ĐỒ THỊ IR GỌN SẠCH (KHÔNG ĐÈ CHỮ) ====================
// PAD_T = 48 tạo 2 làn nhãn riêng (y = 6..23 và y = 26..43) hoàn toàn phía trên đường 100%T
const SVG_W = 820;
const SVG_H = 296;
const PAD_L = 56;
const PAD_R = 22;
const PAD_T = 48;
const PAD_B = 44;
const PLOT_W = SVG_W - PAD_L - PAD_R;
const PLOT_H = SVG_H - PAD_T - PAD_B;

const WN_MIN = 500;
const WN_MAX = 4000;
const wnToX = (wn) => PAD_L + ((WN_MAX - wn) / (WN_MAX - WN_MIN)) * PLOT_W;
const xToWn = (x) => {
  const ratio = Math.max(0, Math.min(1, (x - PAD_L) / PLOT_W));
  return Math.round(WN_MAX - ratio * (WN_MAX - WN_MIN));
};
const tToY = (t) => PAD_T + ((100 - t) / 100) * PLOT_H;

const X_TICKS = [4000, 3500, 3000, 2500, 2000, 1750, 1500, 1000, 500];
const Y_TICKS = [100, 75, 50, 25, 0];

const getSpectrumById = (id) => IR_LAB_SPECTRA.find((s) => s.id === id) || IR_LAB_SPECTRA[0];

// ==================== ĐỒ THỊ PHỔ IR DÙNG CHUNG (DARK MODE · 2 LÀN NHÃN TRÊN 100%T) ====================
function IRSpectrumChart({
  spectrum,
  activeBandIds = [],
  maskFingerprint = false,
  chTrapHighlight = false,
  badgeTitle = '',
  showFormula = false,
}) {
  const [hoverWn, setHoverWn] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const svgRef = useRef(null);

  const curvePath = useMemo(() => buildIRCurvePath(spectrum, wnToX, tToY, 5), [spectrum]);

  const activeBands = useMemo(
    () => activeBandIds.map((id) => IR_BAND_DEFS[id]).filter(Boolean),
    [activeBandIds],
  );

  const updatePointerWn = (e) => {
    const svgEl = svgRef.current;
    if (!svgEl) return;
    let rawSvgX = null;
    if (typeof svgEl.createSVGPoint === 'function' && typeof svgEl.getScreenCTM === 'function') {
      const ctm = svgEl.getScreenCTM();
      if (ctm) {
        const pt = svgEl.createSVGPoint();
        pt.x = e.clientX;
        pt.y = e.clientY;
        const svgP = pt.matrixTransform(ctm.inverse());
        rawSvgX = svgP.x;
      }
    }
    if (rawSvgX === null) {
      const rect = svgEl.getBoundingClientRect();
      if (!rect.width) return;
      rawSvgX = ((e.clientX - rect.left) / rect.width) * SVG_W;
    }
    const clampedX = Math.max(PAD_L, Math.min(SVG_W - PAD_R, rawSvgX));
    setHoverWn(xToWn(clampedX));
  };

  const hoverT = hoverWn !== null ? evaluateIRTransmittance(spectrum, hoverWn) : null;
  const hoverX = hoverWn !== null ? wnToX(hoverWn) : null;
  const hoverY = hoverT !== null ? tToY(hoverT) : null;

  const fpXStart = wnToX(1500);
  const fpXEnd = wnToX(500);
  const fpWidth = fpXEnd - fpXStart;

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-2.5 sm:p-3">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5 px-1">
        <div className="flex items-center gap-2 text-xs">
          <span className="inline-block w-2 h-2 rounded-full bg-red-500 animate-pulse" />
          <span className="font-bold text-slate-200">
            {badgeTitle || (showFormula ? `${spectrum.name} (${spectrum.formula})` : 'Phổ hồng ngoại (IR)')}
          </span>
          {showFormula && badgeTitle && (
            <span className="px-2 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-slate-300 font-semibold">
              {spectrum.formula}
            </span>
          )}
        </div>
        <div className="text-[11px] font-medium text-slate-400">
          {hoverWn !== null ? (
            <span className="text-red-300 font-bold">
              ● {hoverWn} cm⁻¹ · {hoverT.toFixed(0)}%T
            </span>
          ) : (
            'Di chuột hoặc kéo trên phổ để soi số sóng (cm⁻¹)'
          )}
        </div>
      </div>

      <svg
        ref={svgRef}
        viewBox={`0 0 ${SVG_W} ${SVG_H}`}
        data-testid="ir-spectrum-svg"
        className="w-full h-auto lg:max-h-[275px] select-none touch-none cursor-crosshair rounded-xl bg-slate-950 border border-slate-800/90"
        onPointerDown={(e) => {
          setIsDragging(true);
          updatePointerWn(e);
        }}
        onPointerMove={(e) => updatePointerWn(e)}
        onPointerUp={() => setIsDragging(false)}
        onPointerLeave={() => {
          if (!isDragging) setHoverWn(null);
          setIsDragging(false);
        }}
      >
        <defs>
          <pattern id="irFingerprintHatch" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="10" stroke="rgba(248, 113, 113, 0.34)" strokeWidth="2.5" />
          </pattern>
        </defs>

        {/* Khoảng trống header nhãn phía trên 100%T */}
        <rect x={PAD_L} y={0} width={PLOT_W} height={PAD_T} fill="#020617" />
        {/* Khung vẽ chính */}
        <rect x={PAD_L} y={PAD_T} width={PLOT_W} height={PLOT_H} fill="#040b18" stroke="#1e293b" strokeWidth="1" />

        {/* Lưới mờ trục tung %T */}
        {Y_TICKS.map((t) => {
          const y = tToY(t);
          return (
            <g key={`y-${t}`}>
              <line x1={PAD_L} y1={y} x2={PAD_L + PLOT_W} y2={y} stroke="#1e293b" strokeDasharray={t === 0 || t === 100 ? undefined : '3 4'} strokeWidth="1" />
              <text x={PAD_L - 8} y={y + 4} textAnchor="end" fill="#94a3b8" fontSize="10.5" fontWeight="600">
                {t}
              </text>
            </g>
          );
        })}

        {/* Lưới mờ trục hoành Số sóng (4000 → 500 cm⁻¹) */}
        {X_TICKS.map((wn) => {
          const x = wnToX(wn);
          const isKey = wn === 1500 || wn === 3000;
          return (
            <g key={`x-${wn}`}>
              <line
                x1={x}
                y1={PAD_T}
                x2={x}
                y2={PAD_T + PLOT_H}
                stroke={wn === 1500 ? '#475569' : '#1e293b'}
                strokeDasharray={wn === 1500 ? '5 4' : '3 4'}
                strokeWidth={isKey ? '1.3' : '1'}
              />
              <text x={x} y={PAD_T + PLOT_H + 16} textAnchor="middle" fill={wn === 1500 ? '#cbd5e1' : '#94a3b8'} fontSize="10.5" fontWeight={isKey ? '700' : '600'}>
                {wn}
              </text>
            </g>
          );
        })}

        {/* Vùng vân tay (< 1500 cm⁻¹): nền mờ + pill nhỏ gọn ở góc dưới phải (không lẫn răng cưa) */}
        <rect
          x={fpXStart}
          y={PAD_T}
          width={fpWidth}
          height={PLOT_H}
          fill={maskFingerprint ? 'url(#irFingerprintHatch)' : 'rgba(100, 116, 139, 0.08)'}
        />
        {maskFingerprint && (
          <g data-testid="ir-svg-fingerprint-mask">
            <rect
              x={fpXStart}
              y={PAD_T}
              width={fpWidth}
              height={PLOT_H}
              fill="rgba(15, 23, 42, 0.62)"
              stroke="#f87171"
              strokeDasharray="6 4"
              strokeWidth="1.5"
            />
            <rect
              x={fpXStart + fpWidth / 2 - 96}
              y={PAD_T + PLOT_H / 2 - 22}
              width={192}
              height={40}
              rx={8}
              fill="rgba(15, 23, 42, 0.92)"
              stroke="#f87171"
              strokeWidth="1.2"
            />
            <text x={fpXStart + fpWidth / 2} y={PAD_T + PLOT_H / 2 - 4} textAnchor="middle" fill="#fecaca" fontSize="11" fontWeight="800">
              BỎ QUA VÙNG VÂN TAY
            </text>
            <text x={fpXStart + fpWidth / 2} y={PAD_T + PLOT_H / 2 + 11} textAnchor="middle" fill="#cbd5e1" fontSize="9.5">
              (Trừ soi Kiếm 2 C–O ~1200 của Ester)
            </text>
          </g>
        )}

        {/* Các dải Overlay + Nhãn phân 2 làn tầng phía trên 100%T (y = 6..23 và y = 26..43) */}
        {activeBands.map((b) => {
          const x1 = wnToX(b.max);
          const x2 = wnToX(b.min);
          const w = Math.max(10, x2 - x1);
          const cx = (x1 + x2) / 2;
          const badgeW = Math.min(200, Math.max(118, b.tag.length * 6.3 + 16));
          const badgeX = Math.max(PAD_L + 2, Math.min(PAD_L + PLOT_W - badgeW - 2, cx - badgeW / 2));
          const badgeY = b.lane === 0 ? 5 : 26;
          return (
            <g key={b.id} data-testid={`ir-svg-band-${b.id}`}>
              <rect
                x={x1}
                y={PAD_T}
                width={w}
                height={PLOT_H}
                fill={b.fill}
                stroke={b.stroke}
                strokeWidth="1.2"
                strokeDasharray="4 3"
              />
              {/* Đường nối mảnh từ nhãn tầng xuống mép trên 100%T */}
              <line x1={cx} y1={badgeY + 17} x2={cx} y2={PAD_T} stroke={b.stroke} strokeWidth="1.1" strokeDasharray="2 2" opacity="0.85" />
              <rect
                data-testid={`ir-band-badge-${b.id}`}
                x={badgeX}
                y={badgeY}
                width={badgeW}
                height={17}
                rx={5}
                fill={b.badgeBg}
                stroke={b.stroke}
                strokeWidth="1"
              />
              <text x={badgeX + badgeW / 2} y={badgeY + 12} textAnchor="middle" fill="#f8fafc" fontSize="10" fontWeight="700">
                {b.tag}
              </text>
            </g>
          );
        })}

        {/* Bẫy 2: Khoanh đỏ đối chiếu trực tiếp C–H nhọn (~2950) vs Lưỡi O–H tù rộng (3200–3600) */}
        {chTrapHighlight && (
          <g data-testid="ir-lab-ch-trap-highlight">
            {/* Hộp 1: Vùng O–H phẳng */}
            <rect
              x={wnToX(3580)}
              y={PAD_T + 3}
              width={wnToX(3220) - wnToX(3580)}
              height={PLOT_H - 6}
              fill="rgba(239, 68, 68, 0.14)"
              stroke="#ef4444"
              strokeWidth="2"
              strokeDasharray="5 3"
              rx="6"
            />
            <rect x={wnToX(3580) - 2} y={6} width={156} height={18} rx={5} fill="rgba(127, 29, 29, 0.95)" stroke="#f87171" strokeWidth="1" />
            <text x={wnToX(3580) + 76} y={18.5} textAnchor="middle" fill="#fecaca" fontSize="10" fontWeight="800">
              O–H (3200–3600): PHẲNG!
            </text>

            {/* Hộp 2: Mũi C–H nhọn hẹp ~2950 */}
            <rect
              x={wnToX(3040)}
              y={PAD_T + 3}
              width={wnToX(2840) - wnToX(3040)}
              height={PLOT_H - 6}
              fill="rgba(251, 146, 60, 0.22)"
              stroke="#f97316"
              strokeWidth="2.2"
              rx="6"
            />
            <rect x={wnToX(3040) - 24} y={26} width={152} height={18} rx={5} fill="rgba(124, 45, 18, 0.95)" stroke="#fb923c" strokeWidth="1" />
            <text x={wnToX(3040) + 52} y={38.5} textAnchor="middle" fill="#ffedd5" fontSize="10" fontWeight="800">
              C–H (~2950): NHỌN &amp; HẸP!
            </text>
          </g>
        )}

        {/* Đường đồ thị phổ trắng sáng sắc nét */}
        <path
          d={curvePath}
          fill="none"
          stroke="#f8fafc"
          strokeWidth="2.1"
          strokeLinejoin="round"
          strokeLinecap="round"
        />

        {/* Pill "Vùng vân tay (< 1500 cm⁻¹)" gọn ở góc dưới phải (nền tối mờ, không lẫn mũi răng cưa) */}
        <g data-testid="ir-fingerprint-pill">
          <rect
            x={fpXEnd - 156}
            y={PAD_T + PLOT_H - 22}
            width={150}
            height={18}
            rx={9}
            fill="rgba(2, 6, 23, 0.86)"
            stroke="rgba(148, 163, 184, 0.4)"
            strokeWidth="1"
          />
          <text x={fpXEnd - 81} y={PAD_T + PLOT_H - 10} textAnchor="middle" fill="#cbd5e1" fontSize="9.5" fontWeight="700">
            Vùng vân tay (&lt; 1500 cm⁻¹)
          </text>
        </g>

        {/* Chấm đỏ chạy dọc đường phổ + tooltip tọa độ */}
        {hoverWn !== null && hoverX !== null && hoverY !== null && (
          <g data-testid="ir-lab-scrubber">
            <line x1={hoverX} y1={PAD_T} x2={hoverX} y2={PAD_T + PLOT_H} stroke="rgba(239, 68, 68, 0.55)" strokeDasharray="3 3" strokeWidth="1.2" />
            <circle cx={hoverX} cy={hoverY} r="5.5" fill="#ef4444" stroke="#ffffff" strokeWidth="2" />
            <g transform={`translate(${hoverX > SVG_W - 185 ? hoverX - 148 : hoverX + 12}, ${Math.max(PAD_T + 8, Math.min(PAD_T + PLOT_H - 44, hoverY - 18))})`}>
              <rect width="136" height="36" rx="7" fill="rgba(15, 23, 42, 0.95)" stroke="#ef4444" strokeWidth="1.2" />
              <text x="8" y="15" fill="#f8fafc" fontSize="10.5" fontWeight="800">
                {hoverWn} cm⁻¹
              </text>
              <text x="8" y="29" fill="#fca5a5" fontSize="10" fontWeight="600">
                Độ truyền qua: {hoverT.toFixed(0)}%T
              </text>
            </g>
          </g>
        )}

        {/* Tên 2 trục tọa độ */}
        <text x={PAD_L + PLOT_W / 2} y={SVG_H - 8} textAnchor="middle" fill="#cbd5e1" fontSize="11.5" fontWeight="700">
          Số sóng (cm⁻¹) — giảm dần từ 4000 → 500 cm⁻¹
        </text>
        <text
          x={15}
          y={PAD_T + PLOT_H / 2}
          textAnchor="middle"
          fill="#cbd5e1"
          fontSize="11"
          fontWeight="700"
          transform={`rotate(-90 15 ${PAD_T + PLOT_H / 2})`}
        >
          Độ truyền qua (%T)
        </text>
      </svg>
    </div>
  );
}

// ==================== MINI-SVG CHO 4 THẺ HÌNH DÁNG Ở BƯỚC 1 ====================
function SignalMiniSvg({ type }) {
  if (type === 'tongue') {
    return (
      <svg viewBox="0 0 220 74" data-testid="ir-mini-svg-tongue" className="w-full h-[74px] rounded-xl bg-slate-950 border border-pink-500/30">
        <rect x="28" y="10" width="66" height="54" fill="rgba(236,72,153,0.16)" stroke="#f472b6" strokeDasharray="3 2" strokeWidth="1" />
        <path d="M 8 16 L 28 16 Q 60 66 94 16 L 114 16" fill="none" stroke="#f8fafc" strokeWidth="2.2" />
        <text x="61" y="69" textAnchor="middle" fill="#f9a8d4" fontSize="8.5" fontWeight="700">Alcohol: bầu đáy bát</text>
        <rect x="122" y="10" width="88" height="54" fill="rgba(244,63,94,0.16)" stroke="#fb7185" strokeDasharray="3 2" strokeWidth="1" />
        <path d="M 114 16 L 124 16 Q 165 68 208 20 L 214 16" fill="none" stroke="#fda4af" strokeWidth="2.2" />
        <text x="166" y="69" textAnchor="middle" fill="#fda4af" fontSize="8.5" fontWeight="700">Acid: siêu béo trùm C–H</text>
      </svg>
    );
  }
  if (type === 'sword1') {
    return (
      <svg viewBox="0 0 220 74" data-testid="ir-mini-svg-sword1" className="w-full h-[74px] rounded-xl bg-slate-950 border border-sky-500/30">
        <rect x="92" y="10" width="36" height="54" fill="rgba(56,189,248,0.22)" stroke="#38bdf8" strokeDasharray="3 2" strokeWidth="1" />
        <path d="M 10 16 L 96 16 L 106 18 L 110 62 L 114 18 L 124 16 L 210 16" fill="none" stroke="#f8fafc" strokeWidth="2.2" />
        <text x="110" y="70" textAnchor="middle" fill="#7dd3fc" fontSize="8.8" fontWeight="700">1700–1750 cm⁻¹ · mũi nhọn cắm cực sâu</text>
      </svg>
    );
  }
  if (type === 'teeth') {
    return (
      <svg viewBox="0 0 220 74" data-testid="ir-mini-svg-teeth" className="w-full h-[74px] rounded-xl bg-slate-950 border border-amber-500/30">
        <rect x="14" y="10" width="84" height="54" fill="rgba(245,158,11,0.16)" stroke="#fbbf24" strokeDasharray="3 2" strokeWidth="1" />
        <path d="M 8 16 L 28 16 L 34 44 L 40 18 L 48 42 L 54 16 L 76 16 L 81 42 L 86 16 L 106 16" fill="none" stroke="#f8fafc" strokeWidth="2" />
        <text x="56" y="69" textAnchor="middle" fill="#fcd34d" fontSize="8.5" fontWeight="700">–NH₂ (2 răng) · –NH– (1)</text>
        <rect x="122" y="10" width="86" height="54" fill="rgba(250,204,21,0.18)" stroke="#facc15" strokeDasharray="3 2" strokeWidth="1" />
        <path d="M 114 16 L 136 16 L 143 48 L 150 18 L 158 18 L 164 47 L 170 16 L 212 16" fill="none" stroke="#fde047" strokeWidth="2" />
        <text x="165" y="69" textAnchor="middle" fill="#fef08a" fontSize="8.5" fontWeight="700">–CHO: 2 răng thỏ (2700–2830)</text>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 220 74" data-testid="ir-mini-svg-sword2" className="w-full h-[74px] rounded-xl bg-slate-950 border border-emerald-500/30">
      <rect x="46" y="10" width="32" height="54" fill="rgba(56,189,248,0.18)" stroke="#38bdf8" strokeDasharray="3 2" strokeWidth="1" />
      <rect x="124" y="10" width="52" height="54" fill="rgba(16,185,129,0.22)" stroke="#34d399" strokeDasharray="3 2" strokeWidth="1" />
      <path d="M 10 16 L 54 16 L 62 60 L 70 16 L 136 16 L 146 58 L 156 18 L 166 42 L 174 16 L 210 16" fill="none" stroke="#f8fafc" strokeWidth="2.1" />
      <text x="62" y="70" textAnchor="middle" fill="#7dd3fc" fontSize="8.3" fontWeight="700">Kiếm 1 C=O</text>
      <text x="150" y="70" textAnchor="middle" fill="#6ee7b7" fontSize="8.3" fontWeight="700">Kiếm 2 C–O (~1200)</text>
    </svg>
  );
}

// ==================== COMPONENT CHÍNH: 4 SUB-TAB SƯ PHẠM (1 → 2 → 3 → 4) ====================
export default function IRSpectrumLabPanel({ soundEnabled = true, onSubTabChange }) {
  const [activeTab, setActiveTab] = useState('step1'); // 'step1' | 'step2' | 'step3' | 'step4'

  useEffect(() => {
    onSubTabChange?.(activeTab);
  }, [activeTab, onSubTabChange]);

  // --- STATE BƯỚC 1: Accordion xem nhanh phổ mẫu trong Bảng tóm tắt 6 nhóm (mặc định đóng) ---
  const [expandedCheatRowId, setExpandedCheatRowId] = useState(null);

  // --- STATE BƯỚC 2: Từng bước giải bài toán (6 chất đại diện, overlay ĐỘC QUYỀN theo bước) ---
  const [step2SubId, setStep2SubId] = useState(IR_STEP2_SPECTRA[0].id);
  const [wizardStep, setWizardStep] = useState(1);

  // --- STATE BƯỚC 3: 3 Phòng né bẫy ---
  const [trapRoom, setTrapRoom] = useState('trap1'); // 'trap1' | 'trap2' | 'trap3'
  const [trap1Mask, setTrap1Mask] = useState(true);
  const [trap1SubId, setTrap1SubId] = useState('ir_lab_ethanol');
  const [trap2SubId, setTrap2SubId] = useState('ir_lab_butanone');
  const [trap3Arena, setTrap3Arena] = useState('co_trio'); // 'co_trio' | 'oh_vs_nh'
  const [trap3SubId, setTrap3SubId] = useState('ir_lab_acetone');

  // --- STATE BƯỚC 4: Bài tập luyện tập 3 Level ---
  const [level, setLevel] = useState(1); // 1 | 2 | 3
  const [qIdx, setQIdx] = useState(0);
  const [pickedId, setPickedId] = useState(null);
  const [showHint, setShowHint] = useState(false);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [l2ChTrap, setL2ChTrap] = useState(false);

  // Level 3: 60s · 3 tim · Combo ×1 → ×4
  const [l3TimeLeft, setL3TimeLeft] = useState(60);
  const [l3Hearts, setL3Hearts] = useState(3);
  const [l3Finished, setL3Finished] = useState(false);

  // Đồng hồ đếm ngược 60s cho Level 3 (dọn timer sạch khi đổi tab/level/unmount)
  useEffect(() => {
    if (activeTab !== 'step4' || level !== 3 || l3Finished) return undefined;
    const id = setInterval(() => {
      setL3TimeLeft((prev) => {
        if (prev <= 1) {
          setL3Finished(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [activeTab, level, l3Finished]);

  const switchLevel = (lv) => {
    setLevel(lv);
    setQIdx(0);
    setPickedId(null);
    setShowHint(false);
    setScore(0);
    setStreak(0);
    setL2ChTrap(false);
    setL3TimeLeft(60);
    setL3Hearts(3);
    setL3Finished(false);
  };

  // Dữ liệu Bước 2
  const step2Spectrum = useMemo(
    () => IR_STEP2_SPECTRA.find((s) => s.id === step2SubId) || IR_STEP2_SPECTRA[0],
    [step2SubId],
  );
  const currentWizard = step2Spectrum.wizardSteps[wizardStep - 1] || step2Spectrum.wizardSteps[0];

  // Dữ liệu Bước 3
  const trap1Spectrum = getSpectrumById(trap1SubId);
  const trap2Spectrum = getSpectrumById(trap2SubId);
  const trap3Spectrum = getSpectrumById(trap3SubId);
  const trap3BandIds = useMemo(() => {
    if (trap3SubId === 'ir_lab_acetone') return ['sword1'];
    if (trap3SubId === 'ir_lab_propanal') return ['sword1', 'teeth_cho'];
    if (trap3SubId === 'ir_lab_ethyl_acetate') return ['sword1', 'sword2'];
    if (trap3SubId === 'ir_lab_ethanol') return ['tongue_alc'];
    return ['teeth_nh'];
  }, [trap3SubId]);

  // Dữ liệu Bước 4
  const currentBank = level === 1 ? IR_LEVEL1_QUESTIONS : level === 2 ? IR_LEVEL2_QUESTIONS : IR_LEVEL3_QUESTIONS;
  const currentQ = currentBank[qIdx % currentBank.length];
  const currentQSpectrum = getSpectrumById(currentQ?.spectrumId);
  const l3Multiplier = Math.min(4, 1 + Math.floor(streak / 2));

  const handleAnswerLevel = (optId) => {
    if (pickedId || (level === 3 && l3Finished)) return;
    setPickedId(optId);
    const isCorrect = optId === currentQ.correctId;

    if (isCorrect) {
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      const pts = level === 3 ? 10 * Math.min(4, 1 + Math.floor(streak / 2)) : 10;
      setScore((s) => s + pts);
      setL2ChTrap(false);
      if (soundEnabled) playSound('correct');
    } else {
      setStreak(0);
      if (soundEnabled) playSound('wrong');
      if (level === 2 && optId === 'alcohol' && !currentQSpectrum.hasOH) {
        setL2ChTrap(true);
      }
      if (level === 3) {
        setL3Hearts((h) => {
          const next = Math.max(0, h - 1);
          if (next === 0) setL3Finished(true);
          return next;
        });
      }
    }
  };

  const handleNextQuestion = () => {
    if (level === 3 && l3Finished) return;
    setPickedId(null);
    setShowHint(false);
    setL2ChTrap(false);
    setQIdx((prev) => (prev + 1) % currentBank.length);
  };

  const SUBTABS = [
    { id: 'step1', num: '1', label: 'Lý thuyết & Mẹo nhận biết' },
    { id: 'step2', num: '2', label: 'Từng bước giải bài toán' },
    { id: 'step3', num: '3', label: 'Các bẫy hay gặp' },
    { id: 'step4', num: '4', label: 'Bài tập luyện tập' },
  ];

  return (
    <div
      data-testid="ir-spectrum-lab-panel"
      className="bg-slate-950 text-slate-100 rounded-3xl border border-slate-800 shadow-2xl p-3 sm:p-4 space-y-3"
    >
      {/* THANH ĐIỀU HƯỚNG 4 BƯỚC SƯ PHẠM (1 → 2 → 3 → 4) */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 pb-3 border-b border-slate-800/90">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-red-500/20 border border-red-400/40 text-red-200 text-[11px] font-bold">
              HÓA 11–12 · PHỔ HỒNG NGOẠI (IR)
            </span>
            <span className="text-[11px] text-slate-400 font-medium">
              Nhìn hình dáng phổ — không học vẹt bảng số
            </span>
          </div>
          <h2 className="text-base sm:text-lg font-extrabold text-white mt-0.5">
            Đọc Phổ IR — Lưỡi · Kiếm · Răng
          </h2>
        </div>

        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-1.5" role="tablist">
          {SUBTABS.map((t) => {
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                data-testid={`ir-subtab-${t.num}`}
                onClick={() => setActiveTab(t.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border flex items-center gap-1.5 ${
                  active
                    ? 'bg-orange-500 text-white border-orange-400 shadow-md shadow-orange-500/25'
                    : 'bg-slate-900 text-slate-300 border-slate-700/80 hover:border-slate-500 hover:text-white'
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-full text-[11px] font-black inline-flex items-center justify-center shrink-0 ${
                    active ? 'bg-white text-orange-600' : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  {t.num}
                </span>
                <span className="truncate">{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ==================== BƯỚC 1: LÝ THUYẾT & MẸO NHẬN BIẾT ==================== */}
      {activeTab === 'step1' && (
        <div data-testid="ir-panel-step1" className="space-y-3">
          {/* Thanh Thần chú */}
          <div
            data-testid="ir-lab-mantra"
            className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900 to-indigo-950/70 border border-slate-700/80 text-xs"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2 py-0.5 rounded-md bg-orange-500/20 text-orange-300 font-extrabold">
                THẦN CHÚ 3 BƯỚC
              </span>
              <span className="font-extrabold text-white text-sm">Tìm Lưỡi → Tìm Kiếm → Đếm Răng</span>
            </div>
            <div className="text-sky-300 font-bold">
              “Ketone keo kiệt, chỉ cho một thanh kiếm”
            </div>
          </div>

          {/* 4 Thẻ hình dáng tín hiệu cốt lõi kèm Mini-SVG */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            <div className="rounded-2xl bg-slate-900/90 border border-pink-500/35 p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="px-2 py-0.5 rounded-full bg-pink-500/20 text-pink-200 border border-pink-400/40 text-xs font-extrabold">
                  1. [Hồng] LƯỠI O–H
                </span>
                <span className="text-[11px] font-bold text-pink-300">3200–3600 / 2500–3300 cm⁻¹</span>
              </div>
              <SignalMiniSvg type="tongue" />
              <p className="text-xs text-slate-300 leading-relaxed">
                <strong className="text-pink-200">Alcohol:</strong> dải tù bầu rộng như đáy bát (3200–3600 cm⁻¹).{' '}
                <strong className="text-rose-200">Carboxylic acid:</strong> lưỡi siêu rộng 2500–3300 cm⁻¹ trùm cả mũi C–H.
              </p>
            </div>

            <div className="rounded-2xl bg-slate-900/90 border border-sky-500/35 p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-200 border border-sky-400/40 text-xs font-extrabold">
                  2. [Xanh dương] KIẾM 1 (C=O)
                </span>
                <span className="text-[11px] font-bold text-sky-300">1700–1750 cm⁻¹</span>
              </div>
              <SignalMiniSvg type="sword1" />
              <p className="text-xs text-slate-300 leading-relaxed">
                Mũi nhọn sắc cắm cực sâu xuống đáy như thanh kiếm — xuất hiện ở{' '}
                <strong className="text-sky-200">Aldehyde, Ketone, Ester, Carboxylic acid</strong>.
              </p>
            </div>

            <div className="rounded-2xl bg-slate-900/90 border border-amber-500/35 p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-200 border border-amber-400/40 text-xs font-extrabold">
                  3. [Vàng] RĂNG (N–H / –CHO)
                </span>
                <span className="text-[11px] font-bold text-amber-300">3300–3500 · 2700–2830 cm⁻¹</span>
              </div>
              <SignalMiniSvg type="teeth" />
              <p className="text-xs text-slate-300 leading-relaxed">
                <strong className="text-amber-200">Amine (3300–3500):</strong> số H gắn N = số răng (–NH₂: 2 răng, –NH–: 1 răng, –N–: 0).{' '}
                <strong className="text-yellow-200">Aldehyde (2700–2830):</strong> 2 răng thỏ ngay cạnh C–H.
              </p>
            </div>

            <div className="rounded-2xl bg-slate-900/90 border border-emerald-500/35 p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-200 border border-emerald-400/40 text-xs font-extrabold">
                  4. [Xanh lá] KIẾM 2 (C–O)
                </span>
                <span className="text-[11px] font-bold text-emerald-300">1000–1300 cm⁻¹ (~1200)</span>
              </div>
              <SignalMiniSvg type="sword2" />
              <p className="text-xs text-slate-300 leading-relaxed">
                Thanh kiếm thứ 2 cắm rất sâu quanh ~1200 cm⁻¹ đi cặp với Kiếm 1 C=O (~1740 cm⁻¹) ⇒{' '}
                <strong className="text-emerald-200">“Song kiếm” đặc trưng của Ester</strong>.
              </p>
            </div>
          </div>

          {/* Bảng tóm tắt 6 loại chất tương tác — click vào hàng để xổ phổ IR SVG minh họa */}
          <div data-testid="ir-lab-cheatsheet" className="bg-slate-900/90 border border-slate-800 rounded-2xl p-3">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-xs sm:text-sm font-extrabold text-white">
                  Bảng tóm tắt 6 loại chất hữu cơ (1 trang nhìn là thuộc)
                </h3>
                <span className="px-2 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-[11px] font-semibold text-slate-300">
                  Bấm vào từng dòng để xem phổ IR minh họa ▾
                </span>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('step2')}
                className="px-3 py-1 rounded-xl bg-orange-500 hover:bg-orange-400 text-white text-xs font-bold cursor-pointer"
              >
                Sang Bước 2: Giải từng bước →
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-700 text-slate-300 bg-slate-950/70">
                    <th className="py-2 px-2.5 font-extrabold">Nhóm chất</th>
                    <th className="py-2 px-2.5 font-extrabold text-pink-300">Lưỡi O–H</th>
                    <th className="py-2 px-2.5 font-extrabold text-amber-300">Răng N–H / –CHO</th>
                    <th className="py-2 px-2.5 font-extrabold text-sky-300">Kiếm 1 (C=O)</th>
                    <th className="py-2 px-2.5 font-extrabold text-emerald-300">Kiếm 2 (C–O)</th>
                    <th className="py-2 px-2.5 font-extrabold text-orange-300">Mẹo chốt nhanh</th>
                    <th className="py-2 px-2.5 font-extrabold text-slate-300 text-right whitespace-nowrap">Phổ mẫu</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {IR_CHEAT_SHEET_ROWS.map((row) => {
                    const isOpen = expandedCheatRowId === row.groupId;
                    const rowSpectrum = getSpectrumById(row.spectrumId);
                    const toggleRow = () => {
                      setExpandedCheatRowId((prev) => (prev === row.groupId ? null : row.groupId));
                      playSound('click', soundEnabled);
                    };
                    return (
                      <React.Fragment key={row.groupId}>
                        <tr
                          data-testid={`ir-cheat-row-${row.groupId}`}
                          role="button"
                          tabIndex={0}
                          aria-expanded={isOpen}
                          onClick={toggleRow}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              toggleRow();
                            }
                          }}
                          className={`cursor-pointer transition-colors ${
                            isOpen
                              ? 'bg-slate-800/90 ring-1 ring-inset ring-orange-400/50'
                              : 'hover:bg-slate-800/60'
                          }`}
                        >
                          <td className="py-2 px-2.5 font-extrabold text-white whitespace-nowrap">{row.group}</td>
                          <td className="py-2 px-2.5 text-pink-200">{row.tongue}</td>
                          <td className="py-2 px-2.5 text-amber-200">{row.teeth}</td>
                          <td className="py-2 px-2.5 text-sky-200">{row.sword1}</td>
                          <td className="py-2 px-2.5 text-emerald-200">{row.sword2}</td>
                          <td className="py-2 px-2.5 text-slate-200 font-medium">{row.cue}</td>
                          <td className="py-2 px-2.5 text-right whitespace-nowrap">
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border text-[11px] font-bold transition ${
                                isOpen
                                  ? 'bg-orange-500 text-white border-orange-400'
                                  : 'bg-slate-950/80 text-slate-200 border-slate-700 hover:border-orange-400'
                              }`}
                            >
                              {isOpen ? 'Thu gọn ▴' : '👁 Xem phổ ▾'}
                            </span>
                          </td>
                        </tr>

                        {isOpen && (
                          <tr data-testid={`ir-cheat-expand-${row.groupId}`} className="bg-slate-950/90">
                            <td colSpan={7} className="p-3">
                              <div className="rounded-2xl bg-slate-950 border border-slate-700/90 p-3 space-y-2.5">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="px-2.5 py-1 rounded-lg bg-orange-500/20 border border-orange-400/50 text-orange-200 text-xs font-extrabold">
                                      Ví dụ: {row.exampleName} ({row.exampleFormula})
                                    </span>
                                    {(row.highlightBands || []).map((bId) => {
                                      const b = IR_BAND_DEFS[bId];
                                      if (!b) return null;
                                      const pillCls =
                                        bId.startsWith('tongue')
                                          ? 'bg-pink-500/20 text-pink-200 border-pink-400/50'
                                          : bId.startsWith('teeth')
                                            ? 'bg-amber-500/20 text-amber-200 border-amber-400/50'
                                            : bId === 'sword1'
                                              ? 'bg-sky-500/20 text-sky-200 border-sky-400/50'
                                              : 'bg-emerald-500/20 text-emerald-200 border-emerald-400/50';
                                      return (
                                        <span
                                          key={bId}
                                          className={`px-2 py-0.5 rounded-full border text-[11px] font-bold ${pillCls}`}
                                        >
                                          ● {b.tag}
                                        </span>
                                      );
                                    })}
                                  </div>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setExpandedCheatRowId(null);
                                      playSound('click', soundEnabled);
                                    }}
                                    className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-bold cursor-pointer"
                                  >
                                    Đóng ✕
                                  </button>
                                </div>

                                <IRSpectrumChart
                                  spectrum={rowSpectrum}
                                  activeBandIds={row.highlightBands || []}
                                  badgeTitle={`Phổ IR minh họa · ${row.group} — ${row.exampleName} (${row.exampleFormula})`}
                                />

                                <div className="rounded-xl bg-slate-900 border border-slate-800 px-3 py-2 text-xs text-slate-200 leading-relaxed">
                                  <strong className="text-orange-300">Chốt nhanh nhận diện: </strong>
                                  {row.quickRule}
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ==================== BƯỚC 2: TỪNG BƯỚC GIẢI BÀI TOÁN (6 CHẤT ĐẠI DIỆN) ==================== */}
      {activeTab === 'step2' && (
        <div data-testid="ir-panel-step2" className="space-y-3">
          {/* Chọn 1 trong 6 chất đại diện */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-bold text-slate-400 mr-1">Chọn chất mẫu (6 nhóm):</span>
            {IR_STEP2_SPECTRA.map((s) => {
              const active = s.id === step2Spectrum.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  data-testid={`ir-step2-sub-${s.id}`}
                  onClick={() => {
                    setStep2SubId(s.id);
                    setWizardStep(1);
                  }}
                  className={`px-2.5 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    active
                      ? 'bg-white text-slate-950 border-white shadow-sm'
                      : 'bg-slate-900 text-slate-300 border-slate-700/80 hover:border-slate-500'
                  }`}
                >
                  {s.name} <span className={active ? 'text-slate-600' : 'text-slate-400'}>({s.formula})</span>
                </button>
              );
            })}
          </div>

          {/* Đồ thị IR phía trên — CHỈ bật dải độc quyền của bước đang chọn */}
          <IRSpectrumChart
            spectrum={step2Spectrum}
            activeBandIds={currentWizard.exclusiveBands}
            badgeTitle={`${step2Spectrum.name} — Đang soi ${currentWizard.shortTitle}`}
            showFormula
          />

          {/* Khung Wizard 1 → 2 → 3 → 4 + Thanh 4 ô Combo tự động tick */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-3 space-y-2.5">
            {/* Stepper 4 bước */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {step2Spectrum.wizardSteps.map((st) => {
                const active = st.step === wizardStep;
                const done = st.step < wizardStep;
                return (
                  <button
                    key={st.step}
                    type="button"
                    data-testid={`ir-wizard-step-${st.step}`}
                    onClick={() => setWizardStep(st.step)}
                    className={`px-2.5 py-2 rounded-xl text-xs font-bold border text-left transition-all cursor-pointer ${
                      active
                        ? 'bg-orange-500/20 border-orange-400 text-orange-100'
                        : done
                          ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-200'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="truncate">{st.shortTitle}</span>
                      {done && <span className="text-emerald-400">✓</span>}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Nội dung bước đang chọn */}
            <div data-testid="ir-wizard-panel" className="rounded-xl bg-slate-950 border border-slate-800 p-3 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs sm:text-sm font-extrabold text-orange-300">{currentWizard.title}</div>
                <span className="px-2.5 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-xs font-bold text-white">
                  {currentWizard.finding}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">{currentWizard.text}</p>

              {/* Thanh 4 ô Combo tự động tick theo kết quả các bước */}
              <div data-testid="ir-wizard-combo" className="pt-2 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-bold text-slate-400">Combo ghi nhận:</span>
                  {[
                    { key: 'tongue', label: 'Lưỡi O–H', onCls: 'bg-pink-500/25 border-pink-400 text-pink-200' },
                    { key: 'teeth', label: 'Răng N–H / –CHO', onCls: 'bg-amber-500/25 border-amber-400 text-amber-200' },
                    { key: 'sword1', label: 'Kiếm 1 (C=O)', onCls: 'bg-sky-500/25 border-sky-400 text-sky-200' },
                    { key: 'sword2', label: 'Kiếm 2 (C–O)', onCls: 'bg-emerald-500/25 border-emerald-400 text-emerald-200' },
                  ].map((item) => {
                    const checked = Boolean(currentWizard.comboAfterStep?.[item.key]);
                    return (
                      <span
                        key={item.key}
                        data-testid={`ir-wizard-combo-${item.key}`}
                        className={`px-2 py-0.5 rounded-lg border text-[11px] font-bold ${
                          checked ? item.onCls : 'bg-slate-900 border-slate-800 text-slate-500'
                        }`}
                      >
                        {checked ? '✓' : '○'} {item.label}
                      </span>
                    );
                  })}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    data-testid="ir-wizard-prev"
                    disabled={wizardStep <= 1}
                    onClick={() => setWizardStep((w) => Math.max(1, w - 1))}
                    className="px-3 py-1 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-xs font-bold text-slate-200 cursor-pointer"
                  >
                    ← Bước trước
                  </button>
                  <button
                    type="button"
                    data-testid="ir-wizard-next"
                    disabled={wizardStep >= 4}
                    onClick={() => setWizardStep((w) => Math.min(4, w + 1))}
                    className="px-3 py-1 rounded-xl bg-orange-500 hover:bg-orange-400 disabled:opacity-40 text-xs font-bold text-white cursor-pointer"
                  >
                    Bước tiếp →
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== BƯỚC 3: CÁC BẪY HAY GẶP (3 PHÒNG NÉ BẪY) ==================== */}
      {activeTab === 'step3' && (
        <div data-testid="ir-panel-step3" className="space-y-3">
          {/* Chọn 1 trong 3 Phòng né bẫy */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {[
              { id: 'trap1', num: 'Bẫy 1', title: 'Vùng vân tay (< 1500 cm⁻¹)' },
              { id: 'trap2', num: 'Bẫy 2', title: 'Nhầm C–H (~2950) với O–H (~3300)' },
              { id: 'trap3', num: 'Bẫy 3', title: 'Bộ 3 Kiếm C=O & Amine vs Alcohol' },
            ].map((r) => {
              const active = trapRoom === r.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  data-testid={`ir-trap-tab-${r.id.slice(-1)}`}
                  onClick={() => setTrapRoom(r.id)}
                  className={`px-3 py-2 rounded-xl border text-left transition-all cursor-pointer ${
                    active
                      ? 'bg-red-500/20 border-red-400 text-red-100'
                      : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  <div className="text-[11px] font-extrabold text-red-300">{r.num}</div>
                  <div className="text-xs font-bold mt-0.5">{r.title}</div>
                </button>
              );
            })}
          </div>

          {/* PHÒNG BẪY 1: Vùng vân tay (< 1500 cm⁻¹) */}
          {trapRoom === 'trap1' && (
            <div data-testid="ir-trap-room-1" className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900/90 border border-slate-800 rounded-2xl p-2.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    data-testid="ir-trap1-mask-btn"
                    onClick={() => setTrap1Mask((v) => !v)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition-all ${
                      trap1Mask
                        ? 'bg-red-500 text-white border-red-400'
                        : 'bg-slate-800 text-slate-200 border-slate-700 hover:border-slate-500'
                    }`}
                  >
                    {trap1Mask ? '🚫 Đang gạch chéo vùng vân tay' : '👁 Bật gạch chéo vùng vân tay'}
                  </button>
                  {[
                    { id: 'ir_lab_ethanol', label: 'Ethanol (Bỏ qua < 1500)' },
                    { id: 'ir_lab_ethyl_acetate', label: 'Ethyl acetate (Ngoại lệ Ester ~1200)' },
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTrap1SubId(item.id)}
                      className={`px-2.5 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                        trap1SubId === item.id
                          ? 'bg-white text-slate-950 border-white'
                          : 'bg-slate-950 text-slate-300 border-slate-700'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <IRSpectrumChart
                spectrum={trap1Spectrum}
                activeBandIds={trap1SubId === 'ir_lab_ethyl_acetate' ? ['sword1', 'sword2'] : ['tongue_alc']}
                maskFingerprint={trap1Mask}
                showFormula
              />

              <div className="rounded-2xl bg-slate-900/90 border border-red-500/35 p-3 text-xs sm:text-sm text-slate-200 leading-relaxed">
                <strong className="text-red-300">Nguyên tắc né Bẫy 1:</strong> Vùng &lt; 1500 cm⁻¹ là <strong>vùng vân tay</strong> chi chít răng cưa dao động khung C–C, C–H rất rối mắt. Đi thi hãy <strong>bỏ qua hoàn toàn vùng &lt; 1500 cm⁻¹</strong> — ngoại lệ duy nhất là khi đã thấy <strong>Kiếm 1 C=O (~1740 cm⁻¹)</strong> thì liếc xuống <strong>~1200 cm⁻¹</strong> xem có thêm <strong>Kiếm 2 C–O cực sâu của Ester</strong> hay không!
              </div>
            </div>
          )}

          {/* PHÒNG BẪY 2: Nhầm C–H (~2950 cm⁻¹) với Lưỡi O–H (~3300 cm⁻¹) */}
          {trapRoom === 'trap2' && (
            <div data-testid="ir-trap-room-2" className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-1.5 bg-slate-900/90 border border-slate-800 rounded-2xl p-2.5">
                <span className="text-xs font-bold text-slate-400 mr-1">Phổ bẫy C–H sâu:</span>
                {[
                  { id: 'ir_lab_butanone', label: 'Butanone (CH₃COC₂H₅ · C–H cực sâu)' },
                  { id: 'ir_lab_acetone', label: 'Acetone (CH₃COCH₃)' },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTrap2SubId(item.id)}
                    className={`px-2.5 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                      trap2SubId === item.id
                        ? 'bg-orange-500 text-white border-orange-400'
                        : 'bg-slate-950 text-slate-300 border-slate-700 text-slate-300'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <IRSpectrumChart
                spectrum={trap2Spectrum}
                activeBandIds={['sword1']}
                chTrapHighlight
                showFormula
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                <div className="rounded-xl bg-orange-950/40 border border-orange-500/40 p-3">
                  <div className="font-extrabold text-orange-300 mb-1">❌ Mũi C–H (~2950–2970 cm⁻¹) — BẪY!</div>
                  <p className="text-slate-200 leading-relaxed">
                    Nằm ngay dưới 3000 cm⁻¹, dáng <strong>NHỌN &amp; HẸP</strong>. Chất hữu cơ nào có liên kết C–H đều có mũi này, dù cắm sâu cũng <strong>KHÔNG phải O–H</strong>!
                  </p>
                </div>
                <div className="rounded-xl bg-pink-950/40 border border-pink-500/40 p-3">
                  <div className="font-extrabold text-pink-300 mb-1">✓ Lưỡi O–H thật (3200–3600 cm⁻¹)</div>
                  <p className="text-slate-200 leading-relaxed">
                    Nằm bên trái hẳn 3000 cm⁻¹, dáng <strong>TÙ &amp; BẦU RỘNG như đáy bát</strong>. Trên phổ Ketone này, vùng 3200–3600 cm⁻¹ phẳng lỳ!
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* PHÒNG BẪY 3: So sánh trực tiếp Bộ 3 Kiếm C=O & Amine bậc 1 vs Alcohol */}
          {trapRoom === 'trap3' && (
            <div data-testid="ir-trap-room-3" className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900/90 border border-slate-800 rounded-2xl p-2.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    data-testid="ir-trap3-arena-co"
                    onClick={() => {
                      setTrap3Arena('co_trio');
                      setTrap3SubId('ir_lab_acetone');
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                      trap3Arena === 'co_trio'
                        ? 'bg-sky-500 text-slate-950 border-sky-300'
                        : 'bg-slate-950 text-slate-300 border-slate-700'
                    }`}
                  >
                    Bộ 3 có Kiếm C=O (Ketone · Aldehyde · Ester)
                  </button>
                  <button
                    type="button"
                    data-testid="ir-trap3-arena-ohnh"
                    onClick={() => {
                      setTrap3Arena('oh_vs_nh');
                      setTrap3SubId('ir_lab_ethanol');
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                      trap3Arena === 'oh_vs_nh'
                        ? 'bg-pink-500 text-white border-pink-400'
                        : 'bg-slate-950 text-slate-300 border-slate-700'
                    }`}
                  >
                    Alcohol (Lưỡi rộng) vs Amine bậc 1 (2 răng nhọn)
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {(trap3Arena === 'co_trio'
                    ? [
                        { id: 'ir_lab_acetone', label: 'Ketone (1 kiếm)' },
                        { id: 'ir_lab_propanal', label: 'Aldehyde (1 kiếm + 2 răng thỏ)' },
                        { id: 'ir_lab_ethyl_acetate', label: 'Ester (Song kiếm C=O + C–O)' },
                      ]
                    : [
                        { id: 'ir_lab_ethanol', label: 'Alcohol (Lưỡi bầu rộng)' },
                        { id: 'ir_lab_propylamine', label: 'Amine bậc 1 (2 răng nhọn)' },
                      ]
                  ).map((btn) => (
                    <button
                      key={btn.id}
                      type="button"
                      data-testid={`ir-trap3-pick-${btn.id}`}
                      onClick={() => setTrap3SubId(btn.id)}
                      className={`px-2.5 py-1 rounded-xl text-xs font-bold border cursor-pointer ${
                        trap3SubId === btn.id
                          ? 'bg-white text-slate-950 border-white'
                          : 'bg-slate-800 text-slate-200 border-slate-700'
                      }`}
                    >
                      {btn.label}
                    </button>
                  ))}
                </div>
              </div>

              <IRSpectrumChart
                spectrum={trap3Spectrum}
                activeBandIds={trap3BandIds}
                showFormula
              />

              {trap3Arena === 'co_trio' ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs">
                  <div className={`rounded-xl p-2.5 border ${trap3SubId === 'ir_lab_acetone' ? 'bg-indigo-950/60 border-indigo-400' : 'bg-slate-900 border-slate-800'}`}>
                    <div className="font-extrabold text-indigo-300">Ketone (CH₃COCH₃)</div>
                    <p className="text-slate-300 mt-1">Chỉ có <strong>1 thanh Kiếm C=O</strong> (~1715 cm⁻¹). Không 2 răng thỏ, không Kiếm 2 C–O.</p>
                  </div>
                  <div className={`rounded-xl p-2.5 border ${trap3SubId === 'ir_lab_propanal' ? 'bg-sky-950/60 border-sky-400' : 'bg-slate-900 border-slate-800'}`}>
                    <div className="font-extrabold text-sky-300">Aldehyde (CH₃CH₂CHO)</div>
                    <p className="text-slate-300 mt-1"><strong>1 Kiếm C=O</strong> (~1730 cm⁻¹) + <strong>2 răng thỏ –CHO</strong> (2725 &amp; 2820 cm⁻¹).</p>
                  </div>
                  <div className={`rounded-xl p-2.5 border ${trap3SubId === 'ir_lab_ethyl_acetate' ? 'bg-emerald-950/60 border-emerald-400' : 'bg-slate-900 border-slate-800'}`}>
                    <div className="font-extrabold text-emerald-300">Ester (CH₃COOC₂H₅)</div>
                    <p className="text-slate-300 mt-1"><strong>Song kiếm</strong>: Kiếm 1 C=O (~1742 cm⁻¹) + Kiếm 2 C–O cực sâu (~1240 cm⁻¹).</p>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
                  <div className={`rounded-xl p-2.5 border ${trap3SubId === 'ir_lab_ethanol' ? 'bg-pink-950/60 border-pink-400' : 'bg-slate-900 border-slate-800'}`}>
                    <div className="font-extrabold text-pink-300">Alcohol (CH₃CH₂OH)</div>
                    <p className="text-slate-300 mt-1">Liên kết hydrogen mạnh làm mũi O–H (3200–3600 cm⁻¹) <strong>tù, béo và bầu rộng như đáy bát</strong>.</p>
                  </div>
                  <div className={`rounded-xl p-2.5 border ${trap3SubId === 'ir_lab_propylamine' ? 'bg-amber-950/60 border-amber-400' : 'bg-slate-900 border-slate-800'}`}>
                    <div className="font-extrabold text-amber-300">Amine bậc 1 (CH₃CH₂CH₂NH₂)</div>
                    <p className="text-slate-300 mt-1">Cùng vùng 3300–3500 cm⁻¹ nhưng nông và <strong>nhọn tách thành 2 mũi răng</strong> (nhóm –NH₂ có 2 H).</p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ==================== BƯỚC 4: BÀI TẬP LUYỆN TẬP TỪ DỄ ĐẾN KHÓ (3 LEVEL) ==================== */}
      {activeTab === 'step4' && (
        <div data-testid="ir-panel-step4" className="space-y-3">
          {/* Thanh chọn Level + HUD Điểm / Chuỗi / Timer / Tim */}
          <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900/90 border border-slate-800 rounded-2xl p-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { lv: 1, label: 'Level 1 · Dễ (Phổ sạch + Gợi ý)' },
                { lv: 2, label: 'Level 2 · Trung bình (6 nhóm + Bẫy C–H)' },
                { lv: 3, label: 'Level 3 · Khó (60s · CTPT + IR → CTCT)' },
              ].map((item) => (
                <button
                  key={item.lv}
                  type="button"
                  data-testid={`ir-level-btn-${item.lv}`}
                  onClick={() => switchLevel(item.lv)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    level === item.lv
                      ? 'bg-orange-500 text-white border-orange-400 shadow-sm'
                      : 'bg-slate-950 text-slate-300 border-slate-700 hover:border-slate-500'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div data-testid="ir-practice-hud" className="flex flex-wrap items-center gap-2 text-xs font-extrabold">
              <span className="px-2.5 py-1 rounded-xl bg-slate-950 border border-slate-700 text-slate-200">
                Câu {(qIdx % currentBank.length) + 1}/{currentBank.length}
              </span>
              <span data-testid="ir-practice-score" className="px-2.5 py-1 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-200">
                ★ {score} điểm
              </span>
              <span className="px-2.5 py-1 rounded-xl bg-amber-500/20 border border-amber-400/40 text-amber-200">
                🔥 Streak {streak}
              </span>
              {level === 3 && (
                <>
                  <span data-testid="ir-l3-timer" className={`px-2.5 py-1 rounded-xl border ${l3TimeLeft <= 10 ? 'bg-red-500/30 border-red-400 text-red-200' : 'bg-slate-950 border-slate-700 text-sky-200'}`}>
                    ⏱ {l3TimeLeft}s
                  </span>
                  <span data-testid="ir-l3-hearts" className="px-2.5 py-1 rounded-xl bg-rose-500/20 border border-rose-400/40 text-rose-200">
                    {'♥'.repeat(l3Hearts)}{'♡'.repeat(Math.max(0, 3 - l3Hearts))}
                  </span>
                  <span className="px-2.5 py-1 rounded-xl bg-indigo-500/25 border border-indigo-400/50 text-indigo-200">
                    ×{l3Multiplier}
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Màn hình kết thúc Level 3 khi hết 60s hoặc hết 3 tim */}
          {level === 3 && l3Finished ? (
            <div data-testid="ir-l3-summary" className="rounded-2xl bg-slate-900 border border-orange-500/40 p-6 text-center space-y-3">
              <div className="text-lg font-extrabold text-white">
                {l3Hearts === 0 ? '💔 Đã hết 3 tim!' : '⏱ Hết 60 giây thử thách!'}
              </div>
              <div className="text-sm text-slate-300">
                Tổng điểm Level 3 của bạn: <strong className="text-emerald-300 text-base">{score} điểm</strong>
              </div>
              <button
                type="button"
                data-testid="ir-l3-restart"
                onClick={() => switchLevel(3)}
                className="px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-400 text-white text-xs font-extrabold cursor-pointer"
              >
                Chơi lại Level 3 (60s · 3 tim)
              </button>
            </div>
          ) : (
            <>
              {/* Đồ thị IR câu hỏi hiện tại (Level 3 KHÔNG bật sẵn overlay; Level 1 chỉ bật khi bấm Gợi ý) */}
              <IRSpectrumChart
                spectrum={currentQSpectrum}
                activeBandIds={level === 1 && showHint ? currentQ.hintBands || [] : []}
                chTrapHighlight={level === 2 && l2ChTrap}
                badgeTitle={
                  level === 3
                    ? `Thử thách CTPT ${currentQ.molecularFormula} + Phổ IR`
                    : `Phổ IR câu ${(qIdx % currentBank.length) + 1}`
                }
                showFormula={Boolean(pickedId)}
              />

              {/* Khung câu hỏi & lựa chọn */}
              <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-3.5 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="space-y-1">
                    {level === 3 && (
                      <span
                        data-testid="ir-l3-ctpt"
                        className="inline-block px-2.5 py-0.5 rounded-full bg-indigo-500/25 border border-indigo-400/50 text-indigo-200 text-xs font-extrabold"
                      >
                        CTPT: {currentQ.molecularFormula}
                      </span>
                    )}
                    <p data-testid="ir-practice-prompt" className="text-sm font-bold text-white leading-relaxed">
                      {currentQ.prompt}
                    </p>
                  </div>

                  {level === 1 && (
                    <button
                      type="button"
                      data-testid="ir-l1-hint-btn"
                      onClick={() => setShowHint((v) => !v)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer shrink-0 ${
                        showHint
                          ? 'bg-amber-500 text-slate-950 border-amber-300'
                          : 'bg-slate-950 text-amber-300 border-amber-500/40 hover:border-amber-400'
                      }`}
                    >
                      💡 {showHint ? 'Ẩn gợi ý' : 'Gợi ý'}
                    </button>
                  )}
                </div>

                {level === 1 && showHint && (
                  <div data-testid="ir-l1-hint-box" className="rounded-xl bg-amber-950/40 border border-amber-500/40 px-3 py-2 text-xs text-amber-100">
                    <strong>💡 Gợi ý:</strong> {currentQ.hintText}
                  </div>
                )}

                {/* Các nút lựa chọn */}
                {level === 2 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {IR_GROUPS.map((g) => {
                      const chosen = pickedId === g.id;
                      const isRight = g.id === currentQ.correctId;
                      let cls = 'bg-slate-950 border-slate-700 text-slate-100 hover:border-orange-400';
                      if (pickedId) {
                        if (isRight) cls = 'bg-emerald-600/30 border-emerald-400 text-emerald-100';
                        else if (chosen) cls = 'bg-red-600/30 border-red-400 text-red-100';
                        else cls = 'bg-slate-950/50 border-slate-800 text-slate-500';
                      }
                      return (
                        <button
                          key={g.id}
                          type="button"
                          disabled={Boolean(pickedId)}
                          data-testid={`ir-l2-opt-${g.id}`}
                          onClick={() => handleAnswerLevel(g.id)}
                          className={`px-3 py-2.5 rounded-xl border text-left transition-all cursor-pointer disabled:cursor-default ${cls}`}
                        >
                          <div className="text-xs font-extrabold">{g.name}</div>
                          <div className="text-[11px] opacity-80">{g.formulaHint}</div>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {currentQ.options.map((opt) => {
                      const chosen = pickedId === opt.id;
                      const isRight = opt.id === currentQ.correctId;
                      let cls = 'bg-slate-950 border-slate-700 text-slate-100 hover:border-orange-400';
                      if (pickedId) {
                        if (isRight) cls = 'bg-emerald-600/30 border-emerald-400 text-emerald-100';
                        else if (chosen) cls = 'bg-red-600/30 border-red-400 text-red-100';
                        else cls = 'bg-slate-950/50 border-slate-800 text-slate-500';
                      }
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={Boolean(pickedId)}
                          data-testid={`ir-l${level}-opt-${opt.id}`}
                          onClick={() => handleAnswerLevel(opt.id)}
                          className={`px-3 py-2.5 rounded-xl border text-xs font-extrabold text-left transition-all cursor-pointer disabled:cursor-default ${cls}`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Cảnh báo Bẫy C–H khi chọn nhầm Alcohol ở Level 2 */}
                {level === 2 && l2ChTrap && (
                  <div
                    data-testid="ir-l2-ch-trap-banner"
                    className="rounded-xl bg-red-950/70 border border-red-500/60 p-3 text-xs text-red-100 leading-relaxed"
                  >
                    <strong>🚨 Dính Bẫy C–H (~2950 cm⁻¹)!</strong> Đã khoanh đỏ ngay trên đồ thị: mũi ở ~2950 cm⁻¹ là <strong>C–H nhọn &amp; hẹp</strong> (nằm dưới 3000 cm⁻¹), còn vùng Lưỡi O–H (3200–3600 cm⁻¹) đang phẳng lỳ!
                  </div>
                )}

                {/* Giải thích chi tiết + nút Câu tiếp */}
                {pickedId && (
                  <div
                    data-testid="ir-practice-feedback"
                    className={`rounded-xl border p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 ${
                      pickedId === currentQ.correctId
                        ? 'bg-emerald-950/50 border-emerald-500/50 text-emerald-100'
                        : 'bg-rose-950/50 border-rose-500/50 text-rose-100'
                    }`}
                  >
                    <div className="text-xs sm:text-sm leading-relaxed">
                      <strong>{pickedId === currentQ.correctId ? '✓ Chính xác! ' : '✗ Chưa đúng! '}</strong>
                      {currentQ.explain}
                    </div>
                    <button
                      type="button"
                      data-testid="ir-practice-next"
                      onClick={handleNextQuestion}
                      className="px-3.5 py-1.5 rounded-xl bg-orange-500 hover:bg-orange-400 text-white text-xs font-extrabold shrink-0 cursor-pointer"
                    >
                      Câu tiếp →
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
