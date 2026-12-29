import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Clock, Heart, Lightbulb } from '../Icons';
import {
  IR_GROUPS,
  IR_BAND_DEFS,
  IR_CHEAT_SHEET_ROWS,
  IR_LAB_SPECTRA,
  IR_LEVEL1_QUESTIONS,
  IR_LEVEL2_QUESTIONS,
  IR_LEVEL3_QUESTIONS,
  evaluateIRTransmittance,
  buildIRCurvePath,
} from '../../data/irSpectrumLabData';
import { playSound } from '../../utils/helpers';
import { FEATURES } from '../../config/features';
import { useTeacherSessionInfo } from '../../utils/worksheetContext';
import { useIsNarrowViewport } from '../../utils/useIsNarrowViewport';
import { veTheIR } from '../../data/kho/hinhMinhHoa';

// ==================== HẰNG SỐ ĐỒ THỊ IR NỀN SÁNG (KHÔNG ĐÈ CHỮ) ====================
// Bản >= 640px: 820 x 312, PAD_T = 48 tạo 2 làn nhãn riêng phía trên đường 100%T
const WIDE_CHART = {
  svgW: 820,
  svgH: 312,
  padL: 56,
  padR: 22,
  padT: 48,
  padB: 52,
  xTicks: [4000, 3500, 3000, 2500, 2000, 1500, 1000, 500],
};

// Bản < 640px (điện thoại): viewBox 440 x 330 để hình cao >= 220px ở 390px, chữ >= 11px
const NARROW_CHART = {
  svgW: 440,
  svgH: 330,
  padL: 56,
  padR: 16,
  padT: 16,
  padB: 56,
  xTicks: [4000, 3000, 2000, 1500, 1000, 500],
};

const WN_MIN = 500;
const WN_MAX = 4000;
const Y_TICKS = [100, 75, 50, 25, 0];

const getSpectrumById = (id) => IR_LAB_SPECTRA.find((s) => s.id === id) || IR_LAB_SPECTRA[0];

function shuffleArray(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// ==================== ĐỒ THỊ PHỔ IR NỀN SÁNG (2 LÀN NHÃN TRÊN 100%T) ====================
function IRSpectrumChart({
  spectrum,
  activeBandIds = [],
  maskFingerprint = false,
  chTrapHighlight = false,
  badgeTitle = '',
  showFormula = false,
}) {
  const isNarrow = useIsNarrowViewport(639);
  const cfg = isNarrow ? NARROW_CHART : WIDE_CHART;
  const { svgW, svgH, padL, padR, padT, padB, xTicks } = cfg;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;

  const wnToX = (wn) => padL + ((WN_MAX - wn) / (WN_MAX - WN_MIN)) * plotW;
  const xToWn = (x) => {
    const ratio = Math.max(0, Math.min(1, (x - padL) / plotW));
    return Math.round(WN_MAX - ratio * (WN_MAX - WN_MIN));
  };
  const tToY = (t) => padT + ((100 - t) / 100) * plotH;

  const [hoverWn, setHoverWn] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const svgRef = useRef(null);

  const curvePath = useMemo(
    () =>
      buildIRCurvePath(
        spectrum,
        (wn) => padL + ((WN_MAX - wn) / (WN_MAX - WN_MIN)) * plotW,
        (t) => padT + ((100 - t) / 100) * plotH,
        5,
      ),
    [spectrum, padL, plotW, padT, plotH],
  );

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
      rawSvgX = ((e.clientX - rect.left) / rect.width) * svgW;
    }
    const clampedX = Math.max(padL, Math.min(svgW - padR, rawSvgX));
    setHoverWn(xToWn(clampedX));
  };

  const hoverT = hoverWn !== null ? evaluateIRTransmittance(spectrum, hoverWn) : null;
  const hoverX = hoverWn !== null ? wnToX(hoverWn) : null;
  const hoverY = hoverT !== null ? tToY(hoverT) : null;

  const fpXStart = wnToX(1500);
  const fpXEnd = wnToX(500);
  const fpWidth = fpXEnd - fpXStart;

  const tooltipW = isNarrow ? 168 : 154;
  const tooltipH = isNarrow ? 48 : 42;
  const tooltipX =
    hoverX !== null
      ? hoverX > svgW - padR - tooltipW - 14
        ? Math.max(padL + 4, hoverX - tooltipW - 10)
        : Math.min(svgW - padR - tooltipW - 4, hoverX + 10)
      : 0;
  const tooltipY =
    hoverY !== null
      ? Math.max(padT + 8, Math.min(padT + plotH - tooltipH - 6, hoverY - tooltipH / 2))
      : 0;

  return (
    <div className="bg-white border border-[#E2E8F0] rounded-2xl p-3 sm:p-3.5 shadow-2xs">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2 px-0.5">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#C2410C]" />
          <span className="font-bold text-[#0F172A]" data-testid="ir-chart-title">
            {badgeTitle || (showFormula ? `${spectrum.name} (${spectrum.formula})` : 'Phổ hồng ngoại (IR)')}
          </span>
          {showFormula && badgeTitle && (
            <span className="px-2.5 py-0.5 rounded-full bg-[#F1F4F8] border border-[#E2E8F0] text-[#0F172A] text-sm font-semibold">
              {spectrum.name} · {spectrum.formula}
            </span>
          )}
        </div>
        <div className="text-sm font-medium text-[#475569]">
          {hoverWn !== null ? (
            <span className="text-[#C2410C] font-bold">
              ● {hoverWn} cm⁻¹ · {hoverT.toFixed(0)}%T
            </span>
          ) : (
            'Di chuột hoặc kéo trên phổ để xem số sóng (cm⁻¹)'
          )}
        </div>
      </div>

      {/* Màn hẹp (< 640px): nhãn các dải nằm thành hàng chữ HTML ngay trên hình, tự xuống dòng */}
      {isNarrow && (activeBands.length > 0 || chTrapHighlight) && (
        <div
          data-testid="ir-mobile-band-legend"
          className="flex flex-wrap items-center gap-1.5 mb-2"
        >
          {activeBands.map((b) => (
            <span
              key={b.id}
              data-testid={`ir-band-badge-${b.id}`}
              style={{ backgroundColor: b.badgeBg }}
              className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold text-white leading-snug"
            >
              {b.tag}
            </span>
          ))}
          {chTrapHighlight && (
            <>
              <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold text-white bg-[#C2410C] leading-snug">
                O–H (3200–3650): không có.
              </span>
              <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold text-white bg-[#A16207] leading-snug">
                C–H (~2950): nhọn và hẹp.
              </span>
            </>
          )}
        </div>
      )}

      <svg
        ref={svgRef}
        viewBox={`0 0 ${svgW} ${svgH}`}
        data-testid="ir-spectrum-svg"
        className={`w-full h-auto lg:max-h-[300px] select-none touch-none cursor-crosshair rounded-xl bg-white border border-[#E2E8F0] ${
          isNarrow ? 'ir-lab-svg-narrow' : ''
        }`}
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
          <pattern id="irFingerprintHatchLight" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="10" stroke="rgba(194, 65, 12, 0.25)" strokeWidth="2.5" />
          </pattern>
        </defs>

        {/* Khoảng trống header nhãn phía trên 100%T */}
        <rect x={padL} y={0} width={plotW} height={padT} fill="#FFFFFF" />
        {/* Khung vẽ chính nền trắng */}
        <rect x={padL} y={padT} width={plotW} height={plotH} fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.2" />

        {/* Lưới trục tung %T */}
        {Y_TICKS.map((t) => {
          const y = tToY(t);
          return (
            <g key={`y-${t}`}>
              <line x1={padL} y1={y} x2={padL + plotW} y2={y} stroke="#E2E8F0" strokeDasharray={t === 0 || t === 100 ? undefined : '3 4'} strokeWidth="1" />
              <text x={padL - 8} y={y + 5} textAnchor="end" fill="#475569" fontWeight="600" className="ir-lab-axis-tick">
                {t}
              </text>
            </g>
          );
        })}

        {/* Lưới trục hoành Số sóng (4000 → 500 cm⁻¹) */}
        {xTicks.map((wn) => {
          const x = wnToX(wn);
          const isKey = wn === 1500 || wn === 3000;
          return (
            <g key={`x-${wn}`}>
              <line
                x1={x}
                y1={padT}
                x2={x}
                y2={padT + plotH}
                stroke={wn === 1500 ? '#94A3B8' : '#E2E8F0'}
                strokeDasharray={wn === 1500 ? '5 4' : '3 4'}
                strokeWidth={isKey ? '1.3' : '1'}
              />
              <text x={x} y={padT + plotH + (isNarrow ? 22 : 20)} textAnchor="middle" fill={wn === 1500 ? '#0F172A' : '#475569'} fontWeight={isKey ? '700' : '600'} className="ir-lab-axis-tick">
                {wn}
              </text>
            </g>
          );
        })}

        {/* Vùng vân tay (< 1500 cm⁻¹) */}
        <rect
          x={fpXStart}
          y={padT}
          width={fpWidth}
          height={plotH}
          fill={maskFingerprint ? 'url(#irFingerprintHatchLight)' : 'rgba(148, 163, 184, 0.08)'}
        />
        {maskFingerprint && (
          <rect
            x={fpXStart}
            y={padT}
            width={fpWidth}
            height={plotH}
            fill="rgba(255, 255, 255, 0.70)"
            stroke="#C2410C"
            strokeDasharray="6 4"
            strokeWidth="1.5"
          />
        )}

        {/* Các dải Overlay độ đậm 13% (+ nhãn 2 làn tầng trên 100%T khi >= 640px) */}
        {activeBands.map((b) => {
          const x1 = wnToX(b.max);
          const x2 = wnToX(b.min);
          const w = Math.max(10, x2 - x1);
          const cx = (x1 + x2) / 2;
          const badgeW = Math.min(250, Math.max(152, b.tag.length * 7.6 + 20));
          const badgeX = Math.max(padL + 2, Math.min(padL + plotW - badgeW - 2, cx - badgeW / 2));
          const badgeY = b.lane === 0 ? 3 : 25;
          return (
            <g key={b.id} data-testid={`ir-svg-band-${b.id}`}>
              <rect
                x={x1}
                y={padT}
                width={w}
                height={plotH}
                fill={b.fill}
                stroke={b.stroke}
                strokeWidth="1.3"
                strokeDasharray="4 3"
              />
              {!isNarrow && (
                <>
                  <line x1={cx} y1={badgeY + 20} x2={cx} y2={padT} stroke={b.stroke} strokeWidth="1.2" strokeDasharray="2 2" opacity="0.85" />
                  <rect
                    data-testid={`ir-band-badge-${b.id}`}
                    x={badgeX}
                    y={badgeY}
                    width={badgeW}
                    height={20}
                    rx={6}
                    fill={b.badgeBg}
                  />
                  <text x={badgeX + badgeW / 2} y={badgeY + 14} textAnchor="middle" fill="#FFFFFF" fontWeight="700" className="ir-lab-band-text">
                    {b.tag}
                  </text>
                </>
              )}
            </g>
          );
        })}

        {/* Bẫy 2: Khoanh đối chiếu trực tiếp C–H nhọn (~2950) vs Lưỡi O–H tù rộng (3200–3650) */}
        {chTrapHighlight && (
          <g data-testid="ir-lab-ch-trap-highlight">
            <rect
              x={wnToX(3650)}
              y={padT + 3}
              width={wnToX(3200) - wnToX(3650)}
              height={plotH - 6}
              fill="rgba(194, 65, 12, 0.13)"
              stroke="#C2410C"
              strokeWidth="2"
              strokeDasharray="5 3"
              rx="6"
            />
            {!isNarrow && (
              <>
                <rect x={wnToX(3650) - 2} y={3} width={196} height={20} rx={6} fill="#C2410C" />
                <text x={wnToX(3650) + 96} y={17} textAnchor="middle" fill="#FFFFFF" fontWeight="800" className="ir-lab-band-text">
                  O–H (3200–3650): không có.
                </text>
              </>
            )}

            <rect
              x={wnToX(3040)}
              y={padT + 3}
              width={wnToX(2840) - wnToX(3040)}
              height={plotH - 6}
              fill="rgba(161, 98, 7, 0.13)"
              stroke="#A16207"
              strokeWidth="2.2"
              rx="6"
            />
            {!isNarrow && (
              <>
                <rect x={wnToX(3040) - 34} y={25} width={196} height={20} rx={6} fill="#A16207" />
                <text x={wnToX(3040) + 64} y={39} textAnchor="middle" fill="#FFFFFF" fontWeight="800" className="ir-lab-band-text">
                  C–H (~2950): nhọn và hẹp.
                </text>
              </>
            )}
          </g>
        )}

        {/* Đường đồ thị phổ #1B263B sắc nét trên nền trắng */}
        <path
          d={curvePath}
          fill="none"
          stroke="#1B263B"
          strokeWidth="2.2"
          strokeLinejoin="round"
          strokeLinecap="round"
        />

        {/* Hộp chữ BỎ QUA VÙNG VÂN TAY đặt trên đường phổ khi >= 640px */}
        {!isNarrow && maskFingerprint && (
          <g data-testid="ir-svg-fingerprint-mask">
            <rect
              x={fpXStart + fpWidth / 2 - 102}
              y={padT + plotH / 2 - 26}
              width={204}
              height={48}
              rx={8}
              fill="#FFFFFF"
              stroke="#C2410C"
              strokeWidth="1.5"
            />
            <text x={fpXStart + fpWidth / 2} y={padT + plotH / 2 - 5} textAnchor="middle" fill="#9A3412" fontWeight="800" className="ir-lab-band-text">
              BỎ QUA VÙNG VÂN TAY
            </text>
            <text x={fpXStart + fpWidth / 2} y={padT + plotH / 2 + 13} textAnchor="middle" fill="#475569" fontWeight="600" className="ir-lab-pill-text">
              (Trừ xem Kiếm 2 C–O ~1200)
            </text>
          </g>
        )}

        {/* Pill "Vùng vân tay (< 1500 cm⁻¹)" ở góc dưới phải khi >= 640px */}
        {!isNarrow && (
          <g data-testid="ir-fingerprint-pill">
            <rect
              x={fpXEnd - 186}
              y={padT + plotH - 25}
              width={180}
              height={21}
              rx={10}
              fill="rgba(255, 255, 255, 0.94)"
              stroke="#94A3B8"
              strokeWidth="1"
            />
            <text x={fpXEnd - 96} y={padT + plotH - 10} textAnchor="middle" fill="#475569" fontWeight="700" className="ir-lab-pill-text">
              Vùng vân tay (&lt; 1500 cm⁻¹)
            </text>
          </g>
        )}

        {/* Chấm soi chạy dọc đường phổ + tooltip tọa độ */}
        {hoverWn !== null && hoverX !== null && hoverY !== null && (
          <g data-testid="ir-lab-scrubber">
            <line x1={hoverX} y1={padT} x2={hoverX} y2={padT + plotH} stroke="#C2410C" strokeDasharray="3 3" strokeWidth="1.4" />
            <circle cx={hoverX} cy={hoverY} r="5.5" fill="#C2410C" stroke="#FFFFFF" strokeWidth="2" />
            <g transform={`translate(${tooltipX}, ${tooltipY})`}>
              <rect width={tooltipW} height={tooltipH} rx="8" fill="#FFFFFF" stroke="#C2410C" strokeWidth="1.5" />
              <text x="10" y={isNarrow ? 20 : 17} fill="#0F172A" fontWeight="800" className="ir-lab-band-text">
                {hoverWn} cm⁻¹
              </text>
              <text x="10" y={isNarrow ? 39 : 34} fill="#C2410C" fontWeight="700" className="ir-lab-pill-text">
                Truyền qua: {hoverT.toFixed(0)}%T
              </text>
            </g>
          </g>
        )}

        {/* Tên 2 trục tọa độ */}
        <text
          x={isNarrow ? svgW / 2 : padL + plotW / 2}
          y={svgH - 9}
          textAnchor="middle"
          fill="#0F172A"
          fontWeight="700"
          className="ir-lab-axis-title"
        >
          {isNarrow ? 'Số sóng (cm⁻¹), 4000 → 500' : 'Số sóng (cm⁻¹), giảm dần từ 4000 đến 500 cm⁻¹'}
        </text>
        <text
          x={16}
          y={padT + plotH / 2}
          textAnchor="middle"
          fill="#0F172A"
          fontWeight="700"
          className="ir-lab-axis-title"
          transform={`rotate(-90 16 ${padT + plotH / 2})`}
        >
          Độ truyền qua (%T)
        </text>
      </svg>

      {/* Màn hẹp (< 640px): chuyển ghi chú vùng vân tay xuống dưới hình */}
      {isNarrow && (
        <div
          data-testid="ir-mobile-fingerprint-notes"
          className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs leading-snug"
        >
          <span
            data-testid="ir-fingerprint-pill"
            className="inline-flex items-center px-2.5 py-1 rounded-full bg-slate-100 border border-slate-300 text-[#475569] font-bold"
          >
            Vùng vân tay (&lt; 1500 cm⁻¹)
          </span>
          {maskFingerprint && (
            <span
              data-testid="ir-svg-fingerprint-mask"
              className="inline-flex items-center px-2.5 py-1 rounded-lg bg-orange-50 border border-[#C2410C]/40 text-[#9A3412] font-bold"
            >
              Bỏ qua vùng vân tay (trừ khi xem Kiếm 2 C–O ~1200)
            </span>
          )}
        </div>
      )}
    </div>
  );
}

// ==================== MINI-SVG CHO 4 THẺ HÌNH DÁNG Ở BƯỚC 1 (veTheIR) ====================
function SignalMiniSvg({ type }) {
  const html = useMemo(() => veTheIR(type), [type]);
  return <div dangerouslySetInnerHTML={{ __html: html }} />;
}

// ==================== COMPONENT CHÍNH: 4 BƯỚC SƯ PHẠM NỀN SÁNG (1 → 2 → 3 → 4) ====================
export default function IRSpectrumLabPanel({
  soundEnabled = true,
  onSubTabChange,
  externalSection = null,
  onRequestSection = null,
  timerEnabled = null,
}) {
  const teacherSession = useTeacherSessionInfo();
  const isL3TimerEnabled =
    typeof timerEnabled === 'boolean'
      ? timerEnabled
      : Boolean(teacherSession?.teacherTimerActive);

  const [internalTab, setInternalTab] = useState('step1'); // 'step1' | 'step2' | 'step3' | 'step4'
  const activeTab = externalSection || internalTab;

  const goSection = (sec) => {
    if (externalSection && onRequestSection) {
      onRequestSection(sec);
    } else {
      setInternalTab(sec);
    }
  };

  useEffect(() => {
    onSubTabChange?.(activeTab);
  }, [activeTab, onSubTabChange]);

  // --- STATE BƯỚC 1: Accordion xem nhanh phổ mẫu trong Bảng tóm tắt 6 nhóm (mặc định đóng) ---
  const [expandedCheatRowId, setExpandedCheatRowId] = useState(null);

  // --- STATE BƯỚC 2: Từng bước giải bài toán (đủ cả 8 phổ mẫu) ---
  const [step2SubId, setStep2SubId] = useState(IR_LAB_SPECTRA[0].id);
  const [wizardStep, setWizardStep] = useState(1);

  // --- STATE BƯỚC 3: 3 Phòng né bẫy ---
  const [trapRoom, setTrapRoom] = useState('trap1'); // 'trap1' | 'trap2' | 'trap3'
  const [trap1Mask, setTrap1Mask] = useState(true);
  const [trap1SubId, setTrap1SubId] = useState('ir_lab_ethanol');
  const [trap2SubId, setTrap2SubId] = useState('ir_lab_butanone');
  const [trap3Arena, setTrap3Arena] = useState('co_trio'); // 'co_trio' | 'oh_vs_nh'
  const [trap3SubId, setTrap3SubId] = useState('ir_lab_acetone');

  // --- STATE BƯỚC 4: Bài tập luyện tập 3 Level (22 câu) ---
  const [level, setLevel] = useState(1); // 1 | 2 | 3
  const [qIdx, setQIdx] = useState(0);
  const [shuffleNonce, setShuffleNonce] = useState(1);
  const [pickedId, setPickedId] = useState(null);
  const [showHint, setShowHint] = useState(false);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [l2ChTrap, setL2ChTrap] = useState(false);

  // Level 3: 60s · 3 tim chỉ hoạt động khi giáo viên bật hẹn giờ, mặc định không giới hạn
  const [l3TimeLeft, setL3TimeLeft] = useState(60);
  const [l3Hearts, setL3Hearts] = useState(3);
  const [l3Finished, setL3Finished] = useState(false);

  useEffect(() => {
    if (activeTab !== 'step4' || level !== 3 || !isL3TimerEnabled || l3Finished) return undefined;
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
  }, [activeTab, level, isL3TimerEnabled, l3Finished]);

  const switchLevel = (lv) => {
    setLevel(lv);
    setQIdx(0);
    setShuffleNonce((n) => n + 1);
    setPickedId(null);
    setShowHint(false);
    setScore(0);
    setStreak(0);
    setL2ChTrap(false);
    setL3TimeLeft(60);
    setL3Hearts(3);
    setL3Finished(false);
  };

  // Dữ liệu Bước 2 (cả 8 phổ mẫu)
  const step2Spectrum = useMemo(
    () => IR_LAB_SPECTRA.find((s) => s.id === step2SubId) || IR_LAB_SPECTRA[0],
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

  // Dữ liệu Bước 4 (xáo thứ tự lựa chọn mỗi lượt, giữ ổn định trong lúc làm câu)
  const currentBank = level === 1 ? IR_LEVEL1_QUESTIONS : level === 2 ? IR_LEVEL2_QUESTIONS : IR_LEVEL3_QUESTIONS;
  const currentQ = currentBank[qIdx % currentBank.length];
  const currentQSpectrum = getSpectrumById(currentQ?.spectrumId);
  const l3Multiplier = Math.min(4, 1 + Math.floor(streak / 2));

  const shuffledL2Groups = useMemo(
    () => shuffleArray(IR_GROUPS),
    [level, qIdx, shuffleNonce],
  );

  const shuffledChoiceOptions = useMemo(
    () => (currentQ?.options ? shuffleArray(currentQ.options) : []),
    [currentQ, level, qIdx, shuffleNonce],
  );

  const handleAnswerLevel = (optId) => {
    if (pickedId || (level === 3 && isL3TimerEnabled && l3Finished)) return;
    setPickedId(optId);
    const isCorrect = optId === currentQ.correctId;

    if (isCorrect) {
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      if (FEATURES.scoring) {
        const pts = level === 3 ? 10 * Math.min(4, 1 + Math.floor(streak / 2)) : 10;
        setScore((s) => s + pts);
      }
      setL2ChTrap(false);
      if (soundEnabled) playSound('correct');
    } else {
      setStreak(0);
      if (soundEnabled) playSound('wrong');
      if (level === 2 && optId === 'alcohol' && !currentQSpectrum.hasOH) {
        setL2ChTrap(true);
      }
      if (level === 3 && isL3TimerEnabled) {
        setL3Hearts((h) => {
          const next = Math.max(0, h - 1);
          if (next === 0) setL3Finished(true);
          return next;
        });
      }
    }
  };

  const handleNextQuestion = () => {
    if (level === 3 && isL3TimerEnabled && l3Finished) return;
    setPickedId(null);
    setShowHint(false);
    setL2ChTrap(false);
    setQIdx((prev) => (prev + 1) % currentBank.length);
  };

  const SUBTABS = [
    { id: 'step1', num: '1', label: 'Lý thuyết và Mẹo nhận biết' },
    { id: 'step2', num: '2', label: 'Từng bước giải bài toán' },
    { id: 'step3', num: '3', label: 'Các bẫy hay gặp' },
    { id: 'step4', num: '4', label: 'Bài tập luyện tập' },
  ];

  return (
    <div
      data-testid="ir-spectrum-lab-panel"
      className="bg-[#F1F4F8] text-[#0F172A] rounded-3xl border border-[#E2E8F0] p-3.5 sm:p-4 space-y-3.5"
    >
      {/* Thanh điều hướng nội bộ chỉ hiện khi dùng độc lập (không nhúng trong thanh 7 tab của IRGame) */}
      {!externalSection && (
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-[#E2E8F0]">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-orange-50 border border-[#C2410C]/30 text-[#C2410C] text-sm font-bold">
                HÓA 11–12 · PHỔ HỒNG NGOẠI (IR)
              </span>
              <span className="text-sm text-[#475569] font-medium">
                Nhìn hình dáng phổ để nhận ra nhóm chức
              </span>
            </div>
            <h2 className="text-lg font-extrabold text-[#0F172A] mt-1">
              Đọc phổ IR: Lưỡi, Kiếm, Răng
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-1.5" role="tablist">
            {SUBTABS.map((t) => {
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  data-testid={`ir-subtab-${t.num}`}
                  onClick={() => goSection(t.id)}
                  className={`min-h-[44px] px-3 py-2 rounded-xl text-sm font-bold transition-all cursor-pointer border flex items-center gap-1.5 ${
                    active
                      ? 'bg-[#1B263B] text-white border-[#1B263B]'
                      : 'bg-white text-[#0F172A] border-[#E2E8F0] hover:border-slate-400'
                  }`}
                >
                  <span
                    className={`w-5 h-5 rounded-full text-sm font-black inline-flex items-center justify-center shrink-0 ${
                      active ? 'bg-amber-400 text-[#1B263B]' : 'bg-[#F1F4F8] text-[#0F172A]'
                    }`}
                  >
                    {t.num}
                  </span>
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ==================== BƯỚC 1: LÝ THUYẾT & MẸO NHẬN BIẾT ==================== */}
      {activeTab === 'step1' && (
        <div data-testid="ir-panel-step1" className="space-y-3.5">
          {/* Thanh Cách nhớ 3 bước */}
          <div
            data-testid="ir-lab-mantra"
            className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 rounded-2xl bg-white border border-[#E2E8F0] text-sm shadow-2xs"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-lg bg-[#C2410C]/10 text-[#C2410C] font-extrabold">
                CÁCH NHỚ 3 BƯỚC
              </span>
              <span className="font-extrabold text-[#0F172A] text-base">Tìm Lưỡi, Tìm Kiếm, Đếm Răng</span>
            </div>
            <div className="text-[#1D4ED8] font-bold">
              “Ketone keo kiệt, chỉ cho một thanh kiếm”
            </div>
          </div>

          {/* 4 Thẻ hình dáng tín hiệu cốt lõi kèm hình veTheIR (2 cột ở >= 1024px, 1 cột ở màn hẹp hơn) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            <div className="rounded-2xl bg-white border border-[#E2E8F0] p-3.5 space-y-2.5 shadow-2xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-orange-50 text-[#C2410C] border border-[#C2410C]/35 text-sm font-extrabold">
                  1. Lưỡi O–H
                </span>
                <span className="text-sm font-bold text-[#C2410C]">3200–3650 / 2500–3300 cm⁻¹</span>
              </div>
              <SignalMiniSvg type="tongue" />
              <p className="text-sm text-[#475569] leading-relaxed">
                <strong className="text-[#0F172A]">Alcohol:</strong> dải rộng như đáy bát (3200–3650 cm⁻¹).{' '}
                <strong className="text-[#0F172A]">Carboxylic acid:</strong> lưỡi rất rộng 2500–3300 cm⁻¹ trùm cả mũi C–H.
              </p>
            </div>

            <div className="rounded-2xl bg-white border border-[#E2E8F0] p-3.5 space-y-2.5 shadow-2xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-[#1D4ED8] border border-[#1D4ED8]/35 text-sm font-extrabold">
                  2. Kiếm 1 (C=O)
                </span>
                <span className="text-sm font-bold text-[#1D4ED8]">1650–1780 cm⁻¹</span>
              </div>
              <SignalMiniSvg type="sword1" />
              <p className="text-sm text-[#475569] leading-relaxed">
                Mũi nhọn, rất sâu như thanh kiếm. Có ở{' '}
                <strong className="text-[#0F172A]">Aldehyde, Ketone, Ester, Carboxylic acid</strong>.
              </p>
            </div>

            <div className="rounded-2xl bg-white border border-[#E2E8F0] p-3.5 space-y-2.5 shadow-2xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-teal-50 text-[#0F766E] border border-[#0F766E]/35 text-sm font-extrabold">
                  3. Răng (N–H / –CHO)
                </span>
                <span className="text-sm font-bold text-[#0F766E]">3250–3500 · 2695–2830 cm⁻¹</span>
              </div>
              <SignalMiniSvg type="teeth" />
              <p className="text-sm text-[#475569] leading-relaxed">
                <strong className="text-[#0F766E]">Amine (3250–3500):</strong> số H gắn N = số răng (–NH₂: 2 răng, –NH–: 1 răng, –N–: 0).{' '}
                <strong className="text-[#A16207]">Aldehyde (2695–2830):</strong> 2 răng thỏ ngay cạnh C–H.
              </p>
            </div>

            <div className="rounded-2xl bg-white border border-[#E2E8F0] p-3.5 space-y-2.5 shadow-2xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-[#15703A] border border-[#15703A]/35 text-sm font-extrabold">
                  4. Kiếm 2 (C–O)
                </span>
                <span className="text-sm font-bold text-[#15703A]">1000–1300 cm⁻¹ (~1200)</span>
              </div>
              <SignalMiniSvg type="sword2" />
              <p className="text-sm text-[#475569] leading-relaxed">
                Thanh kiếm thứ 2 cắm rất sâu quanh ~1200 cm⁻¹ đi cặp với Kiếm 1 C=O (~1740 cm⁻¹), gọi là{' '}
                <strong className="text-[#15703A]">“hai kiếm” đặc trưng của Ester</strong>.
              </p>
            </div>
          </div>

          {/* Bảng tóm tắt 6 loại chất: trên máy tính là bảng 7 cột, trên điện thoại tự chuyển thành từng thẻ (không kéo ngang) */}
          <div data-testid="ir-lab-cheatsheet" className="bg-white border border-[#E2E8F0] rounded-2xl p-3.5 sm:p-4 shadow-2xs space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-extrabold text-[#0F172A]">
                  Bảng tóm tắt 6 loại chất hữu cơ
                </h3>
                <span className="px-2.5 py-0.5 rounded-full bg-[#F1F4F8] border border-[#E2E8F0] text-sm font-semibold text-[#475569]">
                  Bấm vào từng dòng để xem phổ IR minh họa ▾
                </span>
              </div>
              <button
                type="button"
                onClick={() => goSection('step2')}
                className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#C93C1B] hover:bg-[#AE3215] text-white text-sm font-bold cursor-pointer"
              >
                Sang Bước 2: Giải từng bước →
              </button>
            </div>

            {/* Tiêu đề cột trên màn hình lớn */}
            <div className="hidden lg:grid lg:grid-cols-[1.15fr_1.15fr_1.15fr_1fr_1fr_1.5fr_auto] gap-2 px-3 py-2.5 rounded-xl bg-[#F1F4F8] border border-[#E2E8F0] text-sm font-extrabold">
              <div className="text-[#0F172A]">Nhóm chất</div>
              <div className="text-[#C2410C]">Lưỡi O–H</div>
              <div className="text-[#0F766E]">Răng N–H / –CHO</div>
              <div className="text-[#1D4ED8]">Kiếm 1 (C=O)</div>
              <div className="text-[#15703A]">Kiếm 2 (C–O)</div>
              <div className="text-[#0F172A]">Dấu hiệu nhớ</div>
              <div className="text-[#475569] text-right">Phổ mẫu</div>
            </div>

            {/* 6 dòng (Desktop: dạng hàng bảng · Mobile: dạng thẻ dọc, không kéo ngang) */}
            <div className="space-y-2.5 lg:space-y-1.5">
              {IR_CHEAT_SHEET_ROWS.map((row) => {
                const isOpen = expandedCheatRowId === row.groupId;
                const rowSpectrum = getSpectrumById(row.spectrumId);
                const toggleRow = () => {
                  setExpandedCheatRowId((prev) => (prev === row.groupId ? null : row.groupId));
                  playSound('click', soundEnabled);
                };
                return (
                  <div
                    key={row.groupId}
                    className={`rounded-2xl border transition-colors ${
                      isOpen
                        ? 'border-[#C2410C]/60 bg-orange-50/35'
                        : 'border-[#E2E8F0] bg-white hover:bg-[#F8FAFC]'
                    }`}
                  >
                    <div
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
                      className="p-3 lg:grid lg:grid-cols-[1.15fr_1.15fr_1.15fr_1fr_1fr_1.5fr_auto] lg:items-center gap-2 cursor-pointer text-sm space-y-2 lg:space-y-0"
                    >
                      <div className="flex items-center justify-between gap-2 lg:block">
                        <span className="font-extrabold text-[#0F172A]">{row.group}</span>
                        <span
                          className={`lg:hidden inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border text-sm font-bold whitespace-nowrap shrink-0 ${
                            isOpen
                              ? 'bg-[#1B263B] text-white border-[#1B263B]'
                              : 'bg-[#F1F4F8] text-[#0F172A] border-[#E2E8F0]'
                          }`}
                        >
                          {isOpen ? 'Thu gọn ▴' : 'Xem phổ ▾'}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 lg:contents">
                        <div className="text-[#C2410C] font-medium">
                          <span className="lg:hidden font-bold text-[#475569]">Lưỡi O–H: </span>
                          {row.tongue}
                        </div>
                        <div className="text-[#0F766E] font-medium">
                          <span className="lg:hidden font-bold text-[#475569]">Răng: </span>
                          {row.teeth}
                        </div>
                        <div className="text-[#1D4ED8] font-medium">
                          <span className="lg:hidden font-bold text-[#475569]">Kiếm 1 (C=O): </span>
                          {row.sword1}
                        </div>
                        <div className="text-[#15703A] font-medium">
                          <span className="lg:hidden font-bold text-[#475569]">Kiếm 2 (C–O): </span>
                          {row.sword2}
                        </div>
                      </div>

                      <div className="text-[#0F172A] font-medium">
                        <span className="lg:hidden font-bold text-[#475569]">Cách nhận ra: </span>
                        {row.cue}
                      </div>

                      <div className="hidden lg:flex justify-end">
                        <span
                          className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border text-sm font-bold whitespace-nowrap transition ${
                            isOpen
                              ? 'bg-[#1B263B] text-white border-[#1B263B]'
                              : 'bg-[#F1F4F8] text-[#0F172A] border-[#E2E8F0] hover:border-slate-400'
                          }`}
                        >
                          {isOpen ? 'Thu gọn ▴' : 'Xem phổ ▾'}
                        </span>
                      </div>
                    </div>

                    {isOpen && (
                      <div data-testid={`ir-cheat-expand-${row.groupId}`} className="px-3 pb-3 pt-1 border-t border-[#E2E8F0] bg-[#F1F4F8]/70 rounded-b-2xl space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="px-3 py-1 rounded-xl bg-white border border-[#C2410C]/40 text-[#C2410C] text-sm font-extrabold">
                              Ví dụ: {row.exampleName} ({row.exampleFormula})
                            </span>
                            {(row.highlightBands || []).map((bId) => {
                              const b = IR_BAND_DEFS[bId];
                              if (!b) return null;
                              return (
                                <span
                                  key={bId}
                                  className="px-2.5 py-1 rounded-full text-sm font-bold text-white"
                                  style={{ backgroundColor: b.badgeBg }}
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
                            className="min-h-[40px] px-3 py-1 rounded-xl bg-white border border-[#E2E8F0] hover:border-slate-400 text-[#0F172A] text-sm font-bold cursor-pointer"
                          >
                            Đóng ✕
                          </button>
                        </div>

                        <IRSpectrumChart
                          spectrum={rowSpectrum}
                          activeBandIds={row.highlightBands || []}
                          badgeTitle={`Phổ IR minh họa · ${row.group} — ${row.exampleName} (${row.exampleFormula})`}
                        />

                        <div className="rounded-xl bg-white border border-[#E2E8F0] px-3.5 py-2.5 text-sm text-[#0F172A] leading-relaxed">
                          <strong className="text-[#C2410C]">Cách nhận ra: </strong>
                          {row.quickRule}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ==================== BƯỚC 2: TỪNG BƯỚC GIẢI BÀI TOÁN (ĐỦ CẢ 8 PHỔ MẪU) ==================== */}
      {activeTab === 'step2' && (
        <div data-testid="ir-panel-step2" className="space-y-3.5">
          {/* Chọn 1 trong 8 chất mẫu */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-sm font-bold text-[#475569] mr-1">Chọn chất mẫu (8 phổ):</span>
            {IR_LAB_SPECTRA.map((s) => {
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
                  className={`min-h-[44px] px-3 py-1.5 rounded-xl text-sm font-bold border transition-all cursor-pointer ${
                    active
                      ? 'bg-[#1B263B] text-white border-[#1B263B]'
                      : 'bg-white text-[#0F172A] border-[#E2E8F0] hover:border-slate-400'
                  }`}
                >
                  {s.name} <span className={active ? 'text-slate-300' : 'text-[#475569]'}>({s.formula})</span>
                </button>
              );
            })}
          </div>

          {/* Đồ thị IR phía trên — CHỈ bật dải độc quyền của bước đang chọn */}
          <IRSpectrumChart
            spectrum={step2Spectrum}
            activeBandIds={currentWizard.exclusiveBands}
            badgeTitle={`${step2Spectrum.name} – Đang soi ${currentWizard.shortTitle}`}
            showFormula
          />

          {/* Khung Wizard 1 → 2 → 3 → 4 + Thanh 4 ô Combo tự động tick */}
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-3.5 space-y-3 shadow-2xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
              {step2Spectrum.wizardSteps.map((st) => {
                const active = st.step === wizardStep;
                const done = st.step < wizardStep;
                return (
                  <button
                    key={st.step}
                    type="button"
                    data-testid={`ir-wizard-step-${st.step}`}
                    onClick={() => setWizardStep(st.step)}
                    className={`min-h-[44px] px-3 py-2 rounded-xl text-sm font-bold border text-left transition-all cursor-pointer ${
                      active
                        ? 'bg-orange-50 border-[#C2410C] text-[#9A3412]'
                        : done
                          ? 'bg-emerald-50 border-[#15703A]/50 text-[#15703A]'
                          : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#475569] hover:border-slate-400'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span>{st.shortTitle}</span>
                      {done && <span className="text-[#15703A] font-black">✓</span>}
                    </div>
                  </button>
                );
              })}
            </div>

            <div data-testid="ir-wizard-panel" className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3.5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-base font-extrabold text-[#C2410C]">{currentWizard.title}</div>
                <span className="px-3 py-1 rounded-full bg-white border border-[#E2E8F0] text-sm font-bold text-[#0F172A]">
                  {currentWizard.finding}
                </span>
              </div>
              <p className="text-sm text-[#0F172A] leading-relaxed">{currentWizard.text}</p>

              <div data-testid="ir-wizard-combo" className="pt-2.5 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-sm font-bold text-[#475569]">Đã tìm được:</span>
                  {[
                    { key: 'tongue', label: 'Lưỡi O–H', color: '#C2410C' },
                    { key: 'teeth', label: 'Răng N–H / –CHO', color: '#0F766E' },
                    { key: 'sword1', label: 'Kiếm 1 (C=O)', color: '#1D4ED8' },
                    { key: 'sword2', label: 'Kiếm 2 (C–O)', color: '#15703A' },
                  ].map((item) => {
                    const checked = Boolean(currentWizard.comboAfterStep?.[item.key]);
                    return (
                      <span
                        key={item.key}
                        data-testid={`ir-wizard-combo-${item.key}`}
                        className="px-2.5 py-1 rounded-lg border text-sm font-bold"
                        style={
                          checked
                            ? { backgroundColor: `${item.color}18`, borderColor: item.color, color: item.color }
                            : { backgroundColor: '#FFFFFF', borderColor: '#E2E8F0', color: '#64748B' }
                        }
                      >
                        {checked ? '✓' : '○'} {item.label}
                      </span>
                    );
                  })}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    data-testid="ir-wizard-prev"
                    disabled={wizardStep <= 1}
                    onClick={() => setWizardStep((w) => Math.max(1, w - 1))}
                    className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-[#E2E8F0] hover:border-slate-400 disabled:opacity-40 text-sm font-bold text-[#0F172A] cursor-pointer"
                  >
                    ← Bước trước
                  </button>
                  <button
                    type="button"
                    data-testid="ir-wizard-next"
                    disabled={wizardStep >= 4}
                    onClick={() => setWizardStep((w) => Math.min(4, w + 1))}
                    className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#C93C1B] hover:bg-[#AE3215] disabled:opacity-40 text-sm font-bold text-white cursor-pointer"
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
        <div data-testid="ir-panel-step3" className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {[
              { id: 'trap1', num: 'Bẫy 1', title: 'Vùng vân tay (< 1500 cm⁻¹)' },
              { id: 'trap2', num: 'Bẫy 2', title: 'Nhầm C–H (~2950) với O–H (~3300)' },
              { id: 'trap3', num: 'Bẫy 3', title: 'Bộ 3 Kiếm C=O, amine và alcohol' },
            ].map((r) => {
              const active = trapRoom === r.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  data-testid={`ir-trap-tab-${r.id.slice(-1)}`}
                  onClick={() => setTrapRoom(r.id)}
                  className={`min-h-[52px] px-3.5 py-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                    active
                      ? 'bg-orange-50 border-[#C2410C] text-[#9A3412]'
                      : 'bg-white border-[#E2E8F0] text-[#0F172A] hover:border-slate-400'
                  }`}
                >
                  <div className="text-sm font-extrabold text-[#C2410C]">{r.num}</div>
                  <div className="text-sm font-bold mt-0.5">{r.title}</div>
                </button>
              );
            })}
          </div>

          {/* PHÒNG BẪY 1 */}
          {trapRoom === 'trap1' && (
            <div data-testid="ir-trap-room-1" className="space-y-3">
              <div className="flex flex-wrap items-center gap-2 bg-white border border-[#E2E8F0] rounded-2xl p-3">
                <button
                  type="button"
                  data-testid="ir-trap1-mask-btn"
                  onClick={() => setTrap1Mask((v) => !v)}
                  className={`min-h-[44px] px-3.5 py-2 rounded-xl text-sm font-bold border cursor-pointer transition-all ${
                    trap1Mask
                      ? 'bg-[#C2410C] text-white border-[#C2410C]'
                      : 'bg-[#F1F4F8] text-[#0F172A] border-[#E2E8F0] hover:border-slate-400'
                  }`}
                >
                  {trap1Mask ? 'Đang gạch chéo vùng vân tay' : 'Bật gạch chéo vùng vân tay'}
                </button>
                {[
                  { id: 'ir_lab_ethanol', label: 'Ethanol (Bỏ qua < 1500)' },
                  { id: 'ir_lab_ethyl_acetate', label: 'Ethyl acetate (Ngoại lệ Ester ~1200)' },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTrap1SubId(item.id)}
                    className={`min-h-[44px] px-3 py-2 rounded-xl text-sm font-bold border cursor-pointer ${
                      trap1SubId === item.id
                        ? 'bg-[#1B263B] text-white border-[#1B263B]'
                        : 'bg-white text-[#0F172A] border-[#E2E8F0] hover:border-slate-400'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <IRSpectrumChart
                spectrum={trap1Spectrum}
                activeBandIds={trap1SubId === 'ir_lab_ethyl_acetate' ? ['sword1', 'sword2'] : ['tongue_alc']}
                maskFingerprint={trap1Mask}
                showFormula
              />

              <div className="rounded-2xl bg-white border border-[#C2410C]/35 p-3.5 text-sm text-[#0F172A] leading-relaxed">
                <strong className="text-[#C2410C]">Cách tránh bẫy 1:</strong> Vùng &lt; 1500 cm⁻¹ là <strong>vùng vân tay</strong> có rất nhiều tín hiệu của khung C–C, C–H. Khi làm bài hãy <strong>bỏ qua hoàn toàn vùng &lt; 1500 cm⁻¹</strong>, ngoại lệ duy nhất là khi đã thấy <strong>Kiếm 1 C=O (~1740 cm⁻¹)</strong> thì nhìn xuống <strong>~1200 cm⁻¹</strong> xem có thêm <strong>Kiếm 2 C–O rất sâu của Ester</strong>  hay không.
              </div>
            </div>
          )}

          {/* PHÒNG BẪY 2 */}
          {trapRoom === 'trap2' && (
            <div data-testid="ir-trap-room-2" className="space-y-3">
              <div className="flex flex-wrap items-center gap-2 bg-white border border-[#E2E8F0] rounded-2xl p-3">
                <span className="text-sm font-bold text-[#475569] mr-1">Phổ bẫy C–H sâu:</span>
                {[
                  { id: 'ir_lab_butanone', label: 'Butanone (CH₃COC₂H₅ · C–H rất sâu)' },
                  { id: 'ir_lab_acetone', label: 'Acetone (CH₃COCH₃)' },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTrap2SubId(item.id)}
                    className={`min-h-[44px] px-3 py-2 rounded-xl text-sm font-bold border cursor-pointer ${
                      trap2SubId === item.id
                        ? 'bg-[#1B263B] text-white border-[#1B263B]'
                        : 'bg-white text-[#0F172A] border-[#E2E8F0] hover:border-slate-400'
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                <div className="rounded-xl bg-amber-50 border border-[#A16207]/40 p-3.5">
                  <div className="font-extrabold text-[#A16207] mb-1">Mũi C–H (~2950–2970 cm⁻¹): bẫy.</div>
                  <p className="text-[#0F172A] leading-relaxed">
                    Nằm ngay dưới 3000 cm⁻¹, dáng <strong>Nhọn và hẹp</strong>. Chất hữu cơ nào có liên kết C–H đều có mũi này, dù cắm sâu cũng <strong>Không phải O–H</strong>!
                  </p>
                </div>
                <div className="rounded-xl bg-orange-50 border border-[#C2410C]/40 p-3.5">
                  <div className="font-extrabold text-[#C2410C] mb-1">✓ Lưỡi O–H thật (3200–3650 cm⁻¹)</div>
                  <p className="text-[#0F172A] leading-relaxed">
                    Nằm bên trái hẳn 3000 cm⁻¹, dáng <strong>Tù, bầu rộng như đáy bát</strong>. Trên phổ Ketone này, vùng 3200–3650 cm⁻¹ không có tín hiệu.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* PHÒNG BẪY 3 */}
          {trapRoom === 'trap3' && (
            <div data-testid="ir-trap-room-3" className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 bg-white border border-[#E2E8F0] rounded-2xl p-3">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    data-testid="ir-trap3-arena-co"
                    onClick={() => {
                      setTrap3Arena('co_trio');
                      setTrap3SubId('ir_lab_acetone');
                    }}
                    className={`min-h-[44px] px-3 py-2 rounded-xl text-sm font-bold border cursor-pointer ${
                      trap3Arena === 'co_trio'
                        ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                        : 'bg-[#F8FAFC] text-[#0F172A] border-[#E2E8F0]'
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
                    className={`min-h-[44px] px-3 py-2 rounded-xl text-sm font-bold border cursor-pointer ${
                      trap3Arena === 'oh_vs_nh'
                        ? 'bg-[#0F766E] text-white border-[#0F766E]'
                        : 'bg-[#F8FAFC] text-[#0F172A] border-[#E2E8F0]'
                    }`}
                  >
                    Alcohol (Lưỡi rộng) vs Amine bậc 1 (2 răng nhọn)
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {(trap3Arena === 'co_trio'
                    ? [
                        { id: 'ir_lab_acetone', label: 'Ketone (1 kiếm)' },
                        { id: 'ir_lab_propanal', label: 'Aldehyde (1 kiếm và 2 răng thỏ)' },
                        { id: 'ir_lab_ethyl_acetate', label: 'Ester (hai kiếm C=O và C–O)' },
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
                      className={`min-h-[44px] px-3 py-1.5 rounded-xl text-sm font-bold border cursor-pointer ${
                        trap3SubId === btn.id
                          ? 'bg-[#1B263B] text-white border-[#1B263B]'
                          : 'bg-white text-[#0F172A] border-[#E2E8F0]'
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
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-sm">
                  <div className={`rounded-xl p-3 border ${trap3SubId === 'ir_lab_acetone' ? 'bg-blue-50 border-[#1D4ED8]' : 'bg-white border-[#E2E8F0]'}`}>
                    <div className="font-extrabold text-[#1D4ED8]">Ketone (CH₃COCH₃)</div>
                    <p className="text-[#0F172A] mt-1">Chỉ có <strong>1 thanh Kiếm C=O</strong> (~1715 cm⁻¹). Không 2 răng thỏ, không Kiếm 2 C–O.</p>
                  </div>
                  <div className={`rounded-xl p-3 border ${trap3SubId === 'ir_lab_propanal' ? 'bg-amber-50 border-[#A16207]' : 'bg-white border-[#E2E8F0]'}`}>
                    <div className="font-extrabold text-[#A16207]">Aldehyde (CH₃CH₂CHO)</div>
                    <p className="text-[#0F172A] mt-1"><strong>1 Kiếm C=O</strong> (~1730 cm⁻¹) + <strong>2 răng thỏ –CHO</strong> (2725 &amp; 2820 cm⁻¹).</p>
                  </div>
                  <div className={`rounded-xl p-3 border ${trap3SubId === 'ir_lab_ethyl_acetate' ? 'bg-emerald-50 border-[#15703A]' : 'bg-white border-[#E2E8F0]'}`}>
                    <div className="font-extrabold text-[#15703A]">Ester (CH₃COOC₂H₅)</div>
                    <p className="text-[#0F172A] mt-1"><strong>Hai kiếm</strong>: Kiếm 1 C=O (~1742 cm⁻¹) và Kiếm 2 C–O rất sâu (~1240 cm⁻¹).</p>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-sm">
                  <div className={`rounded-xl p-3 border ${trap3SubId === 'ir_lab_ethanol' ? 'bg-orange-50 border-[#C2410C]' : 'bg-white border-[#E2E8F0]'}`}>
                    <div className="font-extrabold text-[#C2410C]">Alcohol (CH₃CH₂OH)</div>
                    <p className="text-[#0F172A] mt-1">Liên kết hydrogen mạnh làm mũi O–H (3200–3650 cm⁻¹) <strong>tù, béo và bầu rộng như đáy bát</strong>.</p>
                  </div>
                  <div className={`rounded-xl p-3 border ${trap3SubId === 'ir_lab_propylamine' ? 'bg-teal-50 border-[#0F766E]' : 'bg-white border-[#E2E8F0]'}`}>
                    <div className="font-extrabold text-[#0F766E]">Amine bậc 1 (CH₃CH₂CH₂NH₂)</div>
                    <p className="text-[#0F172A] mt-1">Cùng vùng 3250–3500 cm⁻¹ nhưng nông và <strong>nhọn tách thành 2 mũi răng</strong> (nhóm –NH₂ có 2 H).</p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ==================== BƯỚC 4: LUYỆN NHANH 3 MỨC (22 CÂU) ==================== */}
      {activeTab === 'step4' && (
        <div data-testid="ir-panel-step4" className="space-y-3.5">
          {/* Thanh chọn Level + HUD câu (ẩn điểm/streak/hệ số nhân khi FEATURES.scoring = false; tim & 60s chỉ hiện khi GV bật hẹn giờ) */}
          <div className="flex flex-wrap items-center justify-between gap-2 bg-white border border-[#E2E8F0] rounded-2xl p-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { lv: 1, label: 'Level 1 · Dễ (6 câu)' },
                { lv: 2, label: 'Level 2 · Trung bình (8 câu)' },
                { lv: 3, label: 'Level 3 · Khó (8 câu · CTPT + IR)' },
              ].map((item) => (
                <button
                  key={item.lv}
                  type="button"
                  data-testid={`ir-level-btn-${item.lv}`}
                  onClick={() => switchLevel(item.lv)}
                  className={`min-h-[44px] px-3 py-2 rounded-xl text-sm font-bold border transition-all cursor-pointer ${
                    level === item.lv
                      ? 'bg-[#1B263B] text-white border-[#1B263B]'
                      : 'bg-[#F8FAFC] text-[#0F172A] border-[#E2E8F0] hover:border-slate-400'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div data-testid="ir-practice-hud" className="flex flex-wrap items-center gap-2 text-sm font-bold">
              <span className="px-3 py-1.5 rounded-xl bg-[#F1F4F8] border border-[#E2E8F0] text-[#0F172A]">
                Câu {(qIdx % currentBank.length) + 1}/{currentBank.length}
              </span>
              {FEATURES.scoring && (
                <>
                  <span data-testid="ir-practice-score" className="px-3 py-1.5 rounded-xl bg-emerald-50 border border-[#15703A]/40 text-[#15703A]">
                    ★ {score} điểm
                  </span>
                  <span className="px-3 py-1.5 rounded-xl bg-amber-50 border border-[#A16207]/40 text-[#A16207]">
                    Streak {streak}
                  </span>
                  {level === 3 && (
                    <span className="px-3 py-1.5 rounded-xl bg-blue-50 border border-[#1D4ED8]/40 text-[#1D4ED8]">
                      ×{l3Multiplier}
                    </span>
                  )}
                </>
              )}
              {level === 3 && isL3TimerEnabled && (
                <>
                  <span data-testid="ir-l3-timer" className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border ${l3TimeLeft <= 10 ? 'bg-red-50 border-red-400 text-red-700' : 'bg-blue-50 border-[#1D4ED8]/40 text-[#1D4ED8]'}`}>
                    <Clock className="w-3.5 h-3.5 shrink-0" />
                    <span>{l3TimeLeft}s</span>
                  </span>
                  <span data-testid="ir-l3-hearts" aria-label={`Còn ${l3Hearts} trên 3 lượt`} className="inline-flex items-center gap-0.5 px-3 py-1.5 rounded-xl bg-rose-50 border border-rose-300 text-rose-700">
                    {[0, 1, 2].map((i) => (
                      <Heart key={i} filled={i < l3Hearts} className="w-3.5 h-3.5 shrink-0" />
                    ))}
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Màn hình kết thúc Level 3 (chỉ khi giáo viên bật hẹn giờ) */}
          {level === 3 && isL3TimerEnabled && l3Finished ? (
            <div data-testid="ir-l3-summary" className="rounded-2xl bg-white border border-[#E2E8F0] p-6 text-center space-y-3">
              <div className="text-lg font-extrabold text-[#0F172A]">
                {l3Hearts === 0 ? 'Đã hết 3 lượt thử.' : 'Hết 60 giây thử thách.'}
              </div>
              {FEATURES.scoring && (
                <div className="text-sm text-[#475569]">
                  Tổng điểm Level 3: <strong className="text-[#15703A] text-base">{score} điểm</strong>
                </div>
              )}
              <button
                type="button"
                data-testid="ir-l3-restart"
                onClick={() => switchLevel(3)}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-[#C93C1B] hover:bg-[#AE3215] text-white text-sm font-extrabold cursor-pointer"
              >
                Làm lại Level 3
              </button>
            </div>
          ) : (
            <>
              {/* Đồ thị IR câu hỏi: KHÔNG chứa tên chất trước khi trả lời */}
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
              <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 space-y-3.5 shadow-2xs">
                <div className="flex flex-wrap items-start justify-between gap-2.5">
                  <div className="space-y-1.5">
                    {level === 3 && (
                      <span
                        data-testid="ir-l3-ctpt"
                        className="inline-block px-3 py-0.5 rounded-full bg-blue-50 border border-[#1D4ED8]/35 text-[#1D4ED8] text-sm font-extrabold"
                      >
                        CTPT: {currentQ.molecularFormula}
                      </span>
                    )}
                    <p data-testid="ir-practice-prompt" className="text-base font-bold text-[#0F172A] leading-relaxed">
                      {currentQ.prompt}
                    </p>
                  </div>

                  {currentQ?.hintText && (
                    <button
                      type="button"
                      data-testid={level === 1 ? 'ir-l1-hint-btn' : `ir-l${level}-hint-btn`}
                      onClick={() => setShowHint((v) => !v)}
                      className={`min-h-[44px] px-3.5 py-2 rounded-xl text-sm font-bold border cursor-pointer shrink-0 inline-flex items-center gap-1.5 ${
                        showHint
                          ? 'bg-[#A16207] text-white border-[#A16207]'
                          : 'bg-amber-50 text-[#A16207] border-[#A16207]/40 hover:border-[#A16207]'
                      }`}
                    >
                      <Lightbulb className="w-4 h-4 shrink-0" />
                      <span>{showHint ? 'Ẩn gợi ý' : 'Gợi ý'}</span>
                    </button>
                  )}
                </div>

                {showHint && currentQ?.hintText && (
                  <div
                    data-testid={level === 1 ? 'ir-l1-hint-box' : `ir-l${level}-hint-box`}
                    className="rounded-xl bg-amber-50 border border-[#A16207]/40 px-3.5 py-2.5 text-sm text-[#0F172A] leading-relaxed"
                  >
                    <strong className="text-[#A16207]">Gợi ý:</strong> {currentQ.hintText}
                  </div>
                )}

                {/* Các nút lựa chọn (đã xáo thứ tự mỗi lượt) */}
                {level === 2 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {shuffledL2Groups.map((g) => {
                      const chosen = pickedId === g.id;
                      const isRight = g.id === currentQ.correctId;
                      let cls = 'bg-white border-[#E2E8F0] text-[#0F172A] hover:border-[#1B263B]';
                      if (pickedId) {
                        if (isRight) cls = 'bg-emerald-50 border-[#15703A] text-[#14532D]';
                        else if (chosen) cls = 'bg-red-50 border-red-500 text-red-900';
                        else cls = 'bg-[#F8FAFC] border-[#E2E8F0] text-[#475569]';
                      }
                      return (
                        <button
                          key={g.id}
                          type="button"
                          disabled={Boolean(pickedId)}
                          data-testid={`ir-l2-opt-${g.id}`}
                          onClick={() => handleAnswerLevel(g.id)}
                          className={`min-h-[52px] px-3.5 py-2.5 rounded-xl border-2 text-left transition-all cursor-pointer disabled:cursor-default ${cls}`}
                        >
                          <div className="text-sm font-extrabold">{g.name}</div>
                          <div className="text-sm text-[#475569]">{g.formulaHint}</div>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {shuffledChoiceOptions.map((opt) => {
                      const chosen = pickedId === opt.id;
                      const isRight = opt.id === currentQ.correctId;
                      let cls = 'bg-white border-[#E2E8F0] text-[#0F172A] hover:border-[#1B263B]';
                      if (pickedId) {
                        if (isRight) cls = 'bg-emerald-50 border-[#15703A] text-[#14532D]';
                        else if (chosen) cls = 'bg-red-50 border-red-500 text-red-900';
                        else cls = 'bg-[#F8FAFC] border-[#E2E8F0] text-[#475569]';
                      }
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={Boolean(pickedId)}
                          data-testid={`ir-l${level}-opt-${opt.id}`}
                          onClick={() => handleAnswerLevel(opt.id)}
                          className={`min-h-[52px] px-3.5 py-2.5 rounded-xl border-2 text-sm font-extrabold text-left transition-all cursor-pointer disabled:cursor-default ${cls}`}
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
                    className="rounded-xl bg-red-50 border border-red-300 p-3.5 text-sm text-red-900 leading-relaxed"
                  >
                    <strong>Nhầm C–H (~2950 cm⁻¹) với O–H.</strong> Đã khoanh vùng trên đồ thị: mũi ở ~2950 cm⁻¹ là <strong>C–H nhọn và hẹp</strong>  (nằm dưới 3000 cm⁻¹), còn vùng Lưỡi O–H (3200–3650 cm⁻¹) đang không có tín hiệu.
                  </div>
                )}

                {/* Giải thích chi tiết + nút Câu tiếp */}
                {pickedId && (
                  <div
                    data-testid="ir-practice-feedback"
                    className={`rounded-xl border-2 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      pickedId === currentQ.correctId
                        ? 'bg-emerald-50 border-[#15703A] text-[#14532D]'
                        : 'bg-red-50 border-red-400 text-red-900'
                    }`}
                  >
                    <div className="text-sm leading-relaxed">
                      <strong>{pickedId === currentQ.correctId ? 'Chính xác. ' : 'Chưa đúng. '}</strong>
                      {currentQ.explain}
                    </div>
                    <button
                      type="button"
                      data-testid="ir-practice-next"
                      onClick={handleNextQuestion}
                      className="min-h-[44px] px-4 py-2 rounded-xl bg-[#C93C1B] hover:bg-[#AE3215] text-white text-sm font-extrabold shrink-0 cursor-pointer"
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
