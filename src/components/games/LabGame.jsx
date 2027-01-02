import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Check, ArrowRight, Eye, FlaskConical, BookOpen, Zap, RotateCcw } from '../Icons';
import { TeacherPanel, EmptyFilterState, GameHUD, QuickGuideCard } from '../SharedUI';
import CurriculumFilterBar, { useCurriculumFilter } from '../CurriculumFilterBar';
import QuickCustomQuestionBar from '../shared/QuickCustomQuestionBar';
import HalogenInteractiveLabPanel from './HalogenInteractiveLabPanel';
import HalogenTheoryFourStep from './HalogenTheoryFourStep';
import { HalogenStepsPanel, HalogenTrapsPanel } from './HalogenGuidedAndTrapsPanel';
import HalogenPracticePanel from './HalogenPracticePanel';
import { DATA_HALOGEN_PRACTICE } from '../../data/halogenPracticeData';
import { filterVisibleItems } from '../../data';
import { playSound, useGameTimer, getChapterLabel } from '../../utils/helpers';
import { useIsStudentView, usePhamVi } from '../../utils/worksheetContext';
import { duocXemPhamVi } from '../../utils/phamVi';
import { useStudentTheoryState, renderStudentTheoryDrawer, StudentStickyActionBar, formatShortChapterLabel } from '../shared/StudentMinimalUI';
import ThanhCau from '../shared/ThanhCau';
import { useLuuBaiLam } from '../../utils/luuBaiLam';
import { duocXemDapAn } from '../../utils/xemDapAn';
import { FEATURES, formatPointsSuffix, formatAlreadyScoredNote } from '../../config/features';
import ChemText from '../shared/ChemText';
import KhungToanManHinh, { NutToanManHinh } from '../shared/KhungToanManHinh';
import { Button, FeedbackBanner } from '../shared/UiKit';
import { useSvgUid } from '../shared/ChemSvgPrimitives';
import { CHEM_INK } from '../../config/chemVisualPalette';
import { giamChuyenDong, MOTION_CHANGE_EVENT } from '../../utils/chuyenDong';

const BLIND_LABELS = ['X', 'Y', 'Z', 'T'];

function useReducedMotionFlag() {
  const [reduced, setReduced] = useState(() => giamChuyenDong());
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const onChange = () => setReduced(giamChuyenDong());
    window.addEventListener(MOTION_CHANGE_EVENT, onChange);
    return () => window.removeEventListener(MOTION_CHANGE_EVENT, onChange);
  }, []);
  return reduced;
}

function shuffleBySeed(arr = [], seedStr = '') {
  const out = [...arr];
  let hash = 2166136261;
  for (let i = 0; i < seedStr.length; i += 1) {
    hash ^= seedStr.charCodeAt(i);
    hash = Math.imul(hash, 16777619) >>> 0;
  }
  for (let i = out.length - 1; i > 0; i -= 1) {
    hash = (Math.imul(hash, 1664525) + 1013904223) >>> 0;
    const j = hash % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function shuffleIndices(n) {
  const arr = Array.from({ length: n }, (_, i) => i);
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function getOneSentenceReason(text) {
  if (!text) return '';
  const trimmed = String(text).trim();
  const idx = trimmed.indexOf('. ');
  if (idx > 25) return `${trimmed.slice(0, idx + 1)}`;
  return trimmed;
}

/**
 * Trả về chú thích hiện tượng thuần quan sát (không chứa tên/công thức chất ẩn)
 * để dùng trong chế độ "Lọ mất nhãn" trước khi bấm "Kiểm tra".
 */
function getBlindObservableCaption(v) {
  if (!v) return '';
  if (v.kind === 'two-layer') {
    if (v.hexaneColor === '#EA580C') return 'Lớp trên da cam/nâu đỏ · Lớp dưới không màu';
    if (v.hexaneColor === '#9333EA') return 'Lớp trên tím · Lớp dưới không màu';
    return 'Cả hai lớp gần như không màu';
  }
  if (v.kind === 'paper-strip') {
    const stages = Array.isArray(v.paperStages) ? v.paperStages : [];
    const seq = stages.map((s) => s.label).join(' → ');
    if (v.twoStep) {
      return `${seq || 'Thử quỳ tím'} · ${v.precip ? '↓ Trắng' : 'Không ↓'}`;
    }
    return seq || 'Quan sát giấy quỳ';
  }
  if (v.kind === 'vapor') {
    if (v.vaporColor === '#C2410C') return 'Hơi màu nâu đỏ';
    if (v.vaporColor === '#7E22CE') return 'Hơi màu tím + chất rắn vàng';
    return 'Khí không màu';
  }
  if (v.precip === '#FFFFFF') return '↓ Trắng';
  if (v.precip === '#FEF08A') return '↓ Vàng nhạt';
  if (v.precip === '#EAB308') return '↓ Vàng đậm';
  if (v.liquid === '#3730A3') return 'Dung dịch xanh tím';
  if (v.liquid === '#FED7AA') return 'Dung dịch màu vàng cam nhạt';
  return 'Không có kết tủa / không đổi màu';
}

/* ---------- GAME 10: PHÒNG LAB NHẬN BIẾT & THUỐC THỬ (LỚP 9–12) ---------- */
function TestTubeSVG({
  tube,
  reacted,
  displayLabel,
  safeKey,
  hideRealIdentity = false,
  paperStep = 2,
  reducedMotion = false,
  uniformBackdrop = false,
}) {
  const uid = useSvgUid('labtube');
  const v = tube.visual || {};
  const shownLabel = displayLabel || tube.substance;
  const safeId = safeKey || tube.substance.replace(/\W/g, '_');
  const ariaLabel = hideRealIdentity
    ? `${shownLabel}`
    : `Ống nghiệm ${tube.substance}`;
  const badgeText = hideRealIdentity ? getBlindObservableCaption(v) : v.badge;
  const precipGrains = [
    [35, 134],
    [45, 140],
    [57, 133],
    [65, 140],
    [51, 149],
    [39, 145],
  ];

  // 1) HAI LỚP CHẤT LỎNG (two-layer — lab_10_11: nước Cl₂ + hexane)
  if (v.kind === 'two-layer') {
    const upperColor = reacted ? (v.hexaneColor || '#F6F8FB') : null;
    const lowerColor = reacted ? (v.waterColor || '#EDF4FA') : '#EDF4FA';
    const rawUpper = hideRealIdentity
      ? (v.hexaneColor === '#EA580C' ? 'da cam / nâu đỏ' : v.hexaneColor === '#9333EA' ? 'tím' : 'không màu')
      : (v.hexaneLabel || 'không màu');
    const rawLower = hideRealIdentity
      ? 'gần như không màu'
      : (v.waterLabel || 'gần như không màu');
    const upperDesc = String(rawUpper).replace(/^hexane\s*:\s*/i, '');
    const lowerDesc = String(rawLower).replace(/^nước\s*:\s*/i, '');

    return (
      <div className="flex flex-col items-center w-full" data-visual-kind="two-layer">
        <svg viewBox="0 0 184 176" className="w-[184px] max-w-full h-auto" role="img" aria-label={ariaLabel} fontFamily='"Inter Variable", Inter, system-ui, sans-serif'>
          <defs>
            <clipPath id={`${uid}_clip`}>
              <path d="M 32 36 L 32 132 A 23 23 0 0 0 78 132 L 78 36 Z" />
            </clipPath>
          </defs>

          {/* Nền chung #DDE6F0 như hàm ong() */}
          <rect x="12" y="20" width="86" height="148" rx="14" fill="#DDE6F0" />

          {reacted && (
            <g>
              <path d="M 50 4 L 60 4 L 57 20 L 53 20 Z" fill="#E2E8F0" stroke={CHEM_INK.kinh} strokeWidth="1.3" />
              <circle cx="55" cy="27" r="3" fill="#38BDF8" />
            </g>
          )}

          <path d="M 32 36 L 32 132 A 23 23 0 0 0 78 132 L 78 36 Z" fill="#FFFFFF" fillOpacity="0.55" />
          <g clipPath={`url(#${uid}_clip)`}>
            {reacted && upperColor ? (
              <>
                <rect
                  data-testid={`tube-layer-hexane-${safeId}`}
                  x="30"
                  y="68"
                  width="50"
                  height="41"
                  fill={upperColor}
                  opacity="0.94"
                />
                <ellipse cx="55" cy="68" rx="23" ry="4.5" fill={upperColor} stroke={CHEM_INK.kinh} strokeOpacity="0.45" />
                <rect
                  data-testid={`tube-layer-water-${safeId}`}
                  x="30"
                  y="108"
                  width="50"
                  height="52"
                  fill={lowerColor}
                  opacity="0.92"
                />
                <ellipse cx="55" cy="108" rx="23" ry="4.2" fill={lowerColor} stroke={CHEM_INK.kinh} strokeOpacity="0.55" />
              </>
            ) : (
              <>
                <rect x="30" y="82" width="50" height="78" fill={lowerColor} opacity="0.72" />
                <ellipse cx="55" cy="82" rx="23" ry="4.5" fill={lowerColor} stroke={CHEM_INK.kinh} strokeOpacity="0.45" />
              </>
            )}
          </g>

          <path d="M 32 36 L 32 132 A 23 23 0 0 0 78 132 L 78 36 Z" fill="none" stroke={CHEM_INK.kinh} strokeWidth="2.4" />
          <ellipse cx="55" cy="36" rx="27" ry="5.5" fill="#FFFFFF" fillOpacity="0.88" stroke={CHEM_INK.kinh} strokeWidth="2.4" />
          <path d="M 39 48 V 126" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" strokeOpacity="0.75" />

          {reacted && (
            <g>
              <line x1="80" y1="88" x2="96" y2="88" stroke="#1B263B" strokeWidth="1.5" />
              <text x="100" y="85" fontSize="13" fontWeight="800" fill="#1B263B">Hexane</text>
              <text x="100" y="100" fontSize="13" fontWeight="600" fill="#475569">(lớp trên)</text>
              <line x1="80" y1="132" x2="96" y2="132" stroke="#475569" strokeWidth="1.4" />
              <text x="100" y="130" fontSize="13" fontWeight="800" fill="#475569">Nước</text>
              <text x="100" y="145" fontSize="13" fontWeight="600" fill="#475569">(lớp dưới)</text>
            </g>
          )}
        </svg>

        <div className="mt-1 px-3 py-1 rounded-lg bg-[#1B263B] text-white text-[13px] sm:text-sm font-extrabold">
          {shownLabel}
        </div>
        {reacted && (
          <div className="mt-1.5 w-full rounded-xl bg-amber-50 border border-amber-300 px-2.5 py-1.5 text-[13px] text-[#92400E] space-y-0.5 text-left">
            <div><b>Lớp trên (hexane):</b> {upperDesc}</div>
            <div><b>Lớp dưới (nước):</b> {lowerDesc}</div>
          </div>
        )}
      </div>
    );
  }

  // 2) GIẤY QUỲ NHÚNG DUNG DỊCH (paper-strip — lab_10_6, lab_10_8, lab_10_9)
  if (v.kind === 'paper-strip') {
    const stages = Array.isArray(v.paperStages) && v.paperStages.length > 0
      ? v.paperStages
      : [{ color: '#8B5CF6', label: 'Tím' }];
    const activeIdx = reacted ? Math.min(paperStep, stages.length - 1) : 0;
    const activeStage = stages[activeIdx] || stages[0];
    const trueLiquid = v.liquid || '#EDF4FA';
    const hasPrecip = Boolean(reacted && v.precip);

    return (
      <div className="flex flex-col items-center w-full" data-visual-kind="paper-strip">
        <svg viewBox="0 0 120 176" className="w-28 sm:w-32 h-auto" role="img" aria-label={ariaLabel} fontFamily='"Inter Variable", Inter, system-ui, sans-serif'>
          <defs>
            <clipPath id={`${uid}_clip`}>
              <path d="M 37 36 L 37 132 A 23 23 0 0 0 83 132 L 83 36 Z" />
            </clipPath>
          </defs>

          {/* Nền chung #DDE6F0 cho mọi ống để AgCl nổi rõ mà không lộ đáp án */}
          <rect
            data-testid={(uniformBackdrop || (v.darkBackdrop && hasPrecip)) ? `dark-backdrop-${safeId}` : undefined}
            x="16"
            y="14"
            width="88"
            height="154"
            rx="14"
            fill="#DDE6F0"
          />

          <path d="M 37 36 L 37 132 A 23 23 0 0 0 83 132 L 83 36 Z" fill="#FFFFFF" fillOpacity="0.55" />
          {/* Dung dịch giữ màu thật, có mặt thoáng cong & kết tủa có hạt */}
          <g clipPath={`url(#${uid}_clip)`}>
            <rect
              data-testid={`tube-liquid-${safeId}`}
              x="35"
              y="82"
              width="50"
              height="78"
              fill={trueLiquid}
              opacity="0.94"
            />
            <ellipse cx="60" cy="82" rx="23" ry="4.5" fill={trueLiquid} stroke={CHEM_INK.kinh} strokeOpacity="0.45" />
            {hasPrecip && (
              <>
                <path
                  d="M 33 130 Q 45 120 60 126 T 87 124 V 162 H 33 Z"
                  fill={v.precip}
                  stroke={v.precipBorder || '#8A6F2A'}
                  strokeOpacity="0.6"
                  strokeWidth="1.5"
                />
                {precipGrains.map(([gx, gy], gi) => (
                  <circle key={gi} cx={gx + 10} cy={gy} r="3.2" fill="#FFFFFF" fillOpacity="0.5" stroke="#8A6F2A" strokeOpacity="0.3" />
                ))}
              </>
            )}
          </g>

          {/* Mẩu giấy quỳ tím nhúng vào dung dịch */}
          <g data-testid={`paper-strip-${safeId}`}>
            <rect x="53" y="18" width="14" height="68" rx="2" fill="#8B5CF6" stroke="#5B21B6" strokeWidth="1.2" />
            <rect
              x="53"
              y="84"
              width="14"
              height="38"
              rx="1.5"
              fill={activeStage.color}
              stroke="#475569"
              strokeWidth="1.2"
              style={reducedMotion ? undefined : { transition: 'fill 380ms ease' }}
            />
          </g>

          {reacted && v.twoStep && (
            <g>
              <path d="M 88 8 L 98 8 L 95 22 L 91 22 Z" fill="#E2E8F0" stroke={CHEM_INK.kinh} strokeWidth="1.2" />
              <circle cx="93" cy="29" r="3" fill="#38BDF8" />
            </g>
          )}

          {/* Thành ống nghiệm thủy tinh có độ dày + vành + vệt sáng trắng */}
          <path d="M 37 36 L 37 132 A 23 23 0 0 0 83 132 L 83 36 Z" fill="none" stroke={CHEM_INK.kinh} strokeWidth="2.4" />
          <ellipse cx="60" cy="36" rx="27" ry="5.5" fill="#FFFFFF" fillOpacity="0.88" stroke={CHEM_INK.kinh} strokeWidth="2.4" />
          <path d="M 44 48 V 126" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" strokeOpacity="0.75" />
        </svg>

        <div className="mt-1 px-3 py-1 rounded-lg bg-[#1B263B] text-white text-[13px] sm:text-sm font-extrabold">
          {shownLabel}
        </div>

        {reacted && (
          <div className="mt-1.5 flex flex-col items-center gap-1 w-full">
            {v.twoStep && (
              <span className="text-[13px] font-bold text-[#475569]">
                Bước 1: Quỳ tím · Bước 2: AgNO₃
              </span>
            )}
            {/* Các giai đoạn màu quỳ (khi reducedMotion hoặc bình thường đều hiển thị rõ cạnh nhau) */}
            <div className="flex flex-wrap items-center justify-center gap-1" data-testid={`paper-stages-${safeId}`}>
              {stages.map((st, sIdx) => {
                const isCurrent = reducedMotion || sIdx === activeIdx;
                return (
                  <React.Fragment key={`${safeId}_st_${sIdx}`}>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[13px] font-bold border ${
                        isCurrent
                          ? 'bg-amber-50 border-amber-400 text-[#92400E]'
                          : 'bg-slate-50 border-slate-200 text-[#475569]'
                      }`}
                    >
                      <span
                        className="inline-block w-3 h-3 rounded-xs border border-slate-500 shrink-0"
                        style={{ backgroundColor: st.color }}
                      />
                      {st.label}
                    </span>
                    {sIdx < stages.length - 1 && <span className="text-[13px] font-bold text-[#475569]">→</span>}
                  </React.Fragment>
                );
              })}
            </div>
            {/* Chỉ hiện nhãn bổ sung cho bài 2 bước (kết tủa AgNO₃), tránh lặp chuỗi đổi màu giấy quỳ */}
            {v.twoStep && (
              <span className="px-2.5 py-0.5 rounded-full bg-amber-50 text-[#92400E] border border-amber-300 text-[13px] font-bold text-center">
                {v.precip
                  ? (hideRealIdentity ? '↓ Trắng' : '↓ Trắng AgCl')
                  : 'Không ↓'}
              </span>
            )}
          </div>
        )}
      </div>
    );
  }

  // 3) BÌNH KHÍ Cl₂ TREO MẨU GIẤY (gas-jar — lab_10_12)
  if (v.kind === 'gas-jar') {
    const stages = Array.isArray(v.paperStages) && v.paperStages.length > 0
      ? v.paperStages
      : [{ color: '#F43F5E', label: 'Giấy màu' }];
    const activeIdx = reacted ? Math.min(paperStep, stages.length - 1) : 0;
    const activeStage = stages[activeIdx] || stages[0];

    return (
      <div className="flex flex-col items-center w-full" data-visual-kind="gas-jar">
        <svg viewBox="0 0 132 178" className="w-32 h-auto" role="img" aria-label={ariaLabel}>
          <defs>
            <linearGradient id={`jar_gas_${safeId}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={v.jarGasColor || '#D9F99D'} stopOpacity="0.45" />
              <stop offset="100%" stopColor={v.jarGasColor || '#D9F99D'} stopOpacity="0.88" />
            </linearGradient>
          </defs>

          {/* Nút cao su đậy bình */}
          <rect x="44" y="14" width="44" height="14" rx="4" fill="#475569" />
          {/* Dây treo mẩu giấy */}
          <line x1="66" y1="28" x2="66" y2="62" stroke="#334155" strokeWidth="2" />

          {/* Thân bình khí Cl₂ màu vàng lục */}
          <path
            d="M 46 28 L 46 44 L 24 62 L 24 150 Q 24 162 36 162 L 96 162 Q 108 162 108 150 L 108 62 L 86 44 L 86 28 Z"
            fill={`url(#jar_gas_${safeId})`}
            stroke="#475569"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />

          {/* Mẩu giấy treo trong bình */}
          <rect
            x="55"
            y="62"
            width="22"
            height="62"
            rx="2.5"
            fill={activeStage.color}
            stroke="#334155"
            strokeWidth="1.6"
            style={reducedMotion ? undefined : { transition: 'fill 380ms ease' }}
          />
          <circle cx="66" cy="67" r="2.2" fill="#334155" />

          {/* Nhãn khí Cl₂ trong bình */}
          <text x="66" y="150" textAnchor="middle" fontSize="13" fontWeight="900" fill="#365314">
            Khí Cl₂
          </text>
          <line x1="33" y1="68" x2="33" y2="145" stroke="#FFFFFF" strokeWidth="3" opacity="0.55" strokeLinecap="round" />
        </svg>

        <div className="mt-1 px-3 py-1 rounded-lg bg-[#1B263B] text-white text-[13px] font-extrabold text-center">
          {shownLabel}
        </div>
        {reacted && (
          <div className="mt-1.5 flex flex-col items-center gap-1">
            <div className="flex flex-wrap items-center justify-center gap-1">
              {stages.map((st, sIdx) => (
                <React.Fragment key={`${safeId}_jar_${sIdx}`}>
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[13px] font-bold border ${
                      reducedMotion || sIdx === activeIdx
                        ? 'bg-amber-50 border-amber-400 text-[#92400E]'
                        : 'bg-slate-50 border-slate-200 text-[#475569]'
                    }`}
                  >
                    <span
                      className="inline-block w-3 h-3 rounded-xs border border-slate-500 shrink-0"
                      style={{ backgroundColor: st.color }}
                    />
                    {st.label}
                  </span>
                  {sIdx < stages.length - 1 && <span className="text-[13px] font-bold text-[#475569]">→</span>}
                </React.Fragment>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // 4) HƠI MÀU PHÍA TRÊN HỖN HỢP (vapor — lab_10_10: NaX rắn + H₂SO₄ đặc)
  if (v.kind === 'vapor') {
    return (
      <div className="flex flex-col items-center w-full" data-visual-kind="vapor">
        <svg viewBox="0 0 116 176" className="w-28 h-auto" role="img" aria-label={ariaLabel} fontFamily='"Inter Variable", Inter, system-ui, sans-serif'>
          <defs>
            <clipPath id={`${uid}_clip`}>
              <path d="M 35 46 L 35 132 A 23 23 0 0 0 81 132 L 81 46 Z" />
            </clipPath>
          </defs>

          <rect x="14" y="28" width="88" height="140" rx="14" fill="#DDE6F0" />

          {/* Làn hơi màu bốc lên miệng ống giống Trạm 2 */}
          {reacted && (
            <g opacity="0.88" data-testid={`vapor-cloud-${safeId}`}>
              <ellipse cx="50" cy="28" rx="13" ry="8" fill={v.vaporColor || '#E2E8F0'} />
              <ellipse cx="66" cy="18" rx="15" ry="9" fill={v.vaporColor || '#E2E8F0'} />
              <ellipse cx="58" cy="39" rx="17" ry="7" fill={v.vaporColor || '#E2E8F0'} />
            </g>
          )}

          <path d="M 35 46 L 35 132 A 23 23 0 0 0 81 132 L 81 46 Z" fill="#FFFFFF" fillOpacity="0.55" />

          <g clipPath={`url(#${uid}_clip)`}>
            {reacted && v.vaporColor && v.vaporColor !== '#E2E8F0' && (
              <rect x="33" y="46" width="50" height="44" fill={v.vaporColor} opacity="0.45" />
            )}
            <rect
              x="33"
              y="88"
              width="50"
              height="72"
              fill={reacted ? (v.liquid || '#EDF4FA') : '#EDF4FA'}
              opacity={reacted ? 0.94 : 0.6}
            />
            <ellipse cx="58" cy="88" rx="23" ry="4.5" fill={reacted ? (v.liquid || '#EDF4FA') : '#EDF4FA'} stroke={CHEM_INK.kinh} strokeOpacity="0.45" />
            {/* Muối rắn ở đáy */}
            <path
              d="M 35 128 Q 58 121 81 128 L 81 160 L 35 160 Z"
              fill={reacted ? (v.solidBottom || '#FFFFFF') : '#FFFFFF'}
              stroke={CHEM_INK.kinh}
              strokeWidth="1.4"
            />
            {/* Chất rắn vàng S cho NaI */}
            {reacted && v.sulfurPrecip && (
              <g fill="#EAB308" stroke="#A16207" strokeWidth="1">
                <circle cx="48" cy="135" r="4.5" />
                <circle cx="60" cy="138" r="5" />
                <circle cx="68" cy="132" r="4" />
              </g>
            )}
            {reacted && (
              <g fill="#FFFFFF" stroke="#475569" strokeWidth="1.1">
                <circle cx="50" cy="112" r="3.2" />
                <circle cx="64" cy="102" r="3.6" />
                <circle cx="55" cy="92" r="2.8" />
              </g>
            )}
          </g>

          <path d="M 35 46 L 35 132 A 23 23 0 0 0 81 132 L 81 46 Z" fill="none" stroke={CHEM_INK.kinh} strokeWidth="2.4" />
          <ellipse cx="58" cy="46" rx="27" ry="5.5" fill="#FFFFFF" fillOpacity="0.88" stroke={CHEM_INK.kinh} strokeWidth="2.4" />
          <path d="M 42 56 V 126" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" strokeOpacity="0.75" />
        </svg>

        <div className="mt-1 px-3 py-1 rounded-lg bg-[#1B263B] text-white text-[13px] sm:text-sm font-extrabold">
          {shownLabel}
        </div>
        {reacted && badgeText && (
          <span className="mt-1.5 px-2.5 py-0.5 rounded-full bg-amber-50 text-[#92400E] border border-amber-300 text-[13px] font-bold text-center">
            {badgeText}
          </span>
        )}
      </div>
    );
  }

  // 5) ỐNG NGHIỆM CHUẨN (giữ nguyên toàn bộ khối 9, 11, 12; đồng bộ hàm ong: nền chung #DDE6F0, vệt sáng, mặt cong, hạt kết tủa)
  const liquidColor = reacted ? (v.liquid || '#EDF4FA') : (v.initialLiquid || '#EDF4FA');
  const needsDarkBackdrop = Boolean(uniformBackdrop || (v.darkBackdrop && reacted && v.precip));

  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 100 172" className="w-24 sm:w-28 h-auto" role="img" aria-label={ariaLabel} fontFamily='"Inter Variable", Inter, system-ui, sans-serif'>
        <defs>
          <clipPath id={`${uid}_clip`}>
            <path d="M 27 36 L 27 132 A 23 23 0 0 0 73 132 L 73 36 Z" />
          </clipPath>
        </defs>

        {/* Nền chung #DDE6F0 cho mọi ống trong thí nghiệm để AgCl trắng luôn nổi bật mà không lộ đáp án */}
        <rect
          data-testid={needsDarkBackdrop ? `dark-backdrop-${safeId}` : undefined}
          x="6"
          y="14"
          width="88"
          height="152"
          rx="14"
          fill="#DDE6F0"
        />

        {/* Pipet nhỏ giọt thuốc thử phía trên khi đã thực hiện phản ứng */}
        {reacted && (
          <g>
            <path d="M 45 2 L 55 2 L 52 18 L 48 18 Z" fill="#E2E8F0" stroke={CHEM_INK.kinh} strokeWidth="1.3" />
            <circle cx="50" cy="25" r="3" fill="#38BDF8" />
          </g>
        )}

        <path d="M 27 36 L 27 132 A 23 23 0 0 0 73 132 L 73 36 Z" fill="#FFFFFF" fillOpacity="0.55" />

        {/* Chất lỏng mặt cong, tráng bạc, kết tủa hạt lắng đáy & bọt khí */}
        <g clipPath={`url(#${uid}_clip)`}>
          <rect
            x="25"
            y="82"
            width="50"
            height="78"
            fill={liquidColor}
            opacity={reacted ? 0.94 : 0.6}
          />
          <ellipse
            cx="50"
            cy="82"
            rx="23"
            ry="4.5"
            fill={liquidColor}
            stroke={CHEM_INK.kinh}
            strokeOpacity="0.45"
          />
          {reacted && v.floatingOil && (
            <g data-testid={`tube-oil-layer-${safeId}`}>
              <rect x="25" y="72" width="50" height="16" fill="#FEF08A" opacity="0.95" />
              <line x1="25" y1="88" x2="75" y2="88" stroke="#CA8A04" strokeWidth="1.2" />
              <ellipse cx="50" cy="72" rx="23" ry="4.5" fill="#FEF9C3" stroke="#CA8A04" strokeOpacity="0.7" />
            </g>
          )}
          {reacted && v.mirror && (
            <>
              <rect x="27" y="82" width="6" height="72" fill="#94A3B8" opacity="0.88" />
              <rect x="67" y="82" width="6" height="72" fill="#94A3B8" opacity="0.88" />
              <ellipse cx="50" cy="138" rx="19" ry="12" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="2" />
            </>
          )}
          {reacted && v.precip && (
            <>
              <path
                d="M 23 130 Q 35 120 50 126 T 77 124 V 162 H 23 Z"
                fill={v.precip}
                stroke={v.precipBorder || '#8A6F2A'}
                strokeOpacity="0.6"
                strokeWidth={v.precipBorder ? '1.8' : '1.4'}
              />
              {precipGrains.map(([gx, gy], gi) => (
                <circle
                  key={gi}
                  cx={gx}
                  cy={gy}
                  r="3.2"
                  fill="#FFFFFF"
                  fillOpacity="0.52"
                  stroke="#8A6F2A"
                  strokeOpacity="0.32"
                />
              ))}
            </>
          )}
          {reacted && v.gas && (
            <g fill="#FFFFFF" stroke="#0284C7" strokeWidth="1.2">
              <circle cx="42" cy="118" r="3.6" />
              <circle cx="57" cy="106" r="4" />
              <circle cx="46" cy="93" r="3.2" />
              <circle cx="58" cy="70" r="2.8" />
              <circle cx="44" cy="56" r="2.5" />
            </g>
          )}
        </g>

        {/* Thân ống nghiệm thủy tinh dày, vành miệng tròn & vệt sáng trắng bên trái (chuẩn hàm ong) */}
        <path
          d="M 27 36 L 27 132 A 23 23 0 0 0 73 132 L 73 36 Z"
          fill="none"
          stroke={CHEM_INK.kinh}
          strokeWidth="2.4"
        />
        <ellipse cx="50" cy="36" rx="27" ry="5.5" fill="#FFFFFF" fillOpacity="0.88" stroke={CHEM_INK.kinh} strokeWidth="2.4" />
        <path d="M 34 48 V 126" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" strokeOpacity="0.75" />
      </svg>
      <div className="mt-1 px-3 py-1 rounded-lg bg-[#1B263B] text-white text-[13px] sm:text-sm font-extrabold">
        {shownLabel}
      </div>
      {reacted && badgeText && (
        <span className="mt-1.5 px-2.5 py-0.5 rounded-full bg-amber-50 text-[#92400E] border border-amber-300 text-[13px] font-bold text-center">
          {badgeText}
        </span>
      )}
    </div>
  );
}

export default function LabGame({
  items,
  onScore,
  soundEnabled,
  teacherMode,
  isTeacher = false,
  globalStreak,
  onResetFilter,
  gradeFilter = 'all',
  initialSectionTab = 'classic',
  onTheoryViewChange,
}) {
  const isStudentView = useIsStudentView();
  const studentTheoryState = useStudentTheoryState();
  const reducedMotion = useReducedMotionFlag();
  const {
    filteredItems,
    resetCurriculumFilter,
    filterProps,
  } = useCurriculumFilter(items, { gradeFilter });

  const showHalogenCh7Tab = gradeFilter === 'all' || String(gradeFilter) === '10';
  const [sectionTab, setSectionTab] = useState(
    showHalogenCh7Tab ? initialSectionTab : 'classic',
  );

  useEffect(() => {
    if (
      showHalogenCh7Tab &&
      ['halogen_ch7', 'classic', 'halogen_practice', 'halogen_theory', 'halogen_steps', 'halogen_traps'].includes(initialSectionTab)
    ) {
      setSectionTab(initialSectionTab);
    }
  }, [initialSectionTab, showHalogenCh7Tab]);

  useEffect(() => {
    if (!showHalogenCh7Tab && sectionTab !== 'classic') {
      setSectionTab('classic');
    }
  }, [showHalogenCh7Tab, sectionTab]);

  const [idx, setIdx] = useState(0);
  const [labMode, setLabMode] = useState('learn'); // 'learn' | 'blind'
  const [pickedReagent, setPickedReagent] = useState('');
  const [phenomMap, setPhenomMap] = useState({});
  const [reacted, setReacted] = useState(false);
  const [result, setResult] = useState(null);
  const [localScore, setLocalScore] = useState(0);
  const [scoredIds, setScoredIds] = useState(() => new Set());

  // State riêng cho chế độ "Lọ mất nhãn"
  const [blindOrder, setBlindOrder] = useState([]);
  const [blindDropped, setBlindDropped] = useState(false);
  const [blindDropMsg, setBlindDropMsg] = useState('');
  const [blindGuesses, setBlindGuesses] = useState({});
  const [blindChecked, setBlindChecked] = useState(false);

  // State chuyển giai đoạn cho giấy quỳ / bình khí
  const [paperStep, setPaperStep] = useState(0);
  const [replayTick, setReplayTick] = useState(0);

  const timer = useGameTimer(300);
  const { setRunning: setTimerRunning } = timer;
  const isTheoryTab =
    showHalogenCh7Tab && ['halogen_theory', 'halogen_steps', 'halogen_traps'].includes(sectionTab);
  const [theoryFullscreen, setTheoryFullscreen] = useState(false);
  useEffect(() => {
    if (!isTheoryTab) setTheoryFullscreen(false);
  }, [isTheoryTab]);

  useEffect(() => {
    setTimerRunning(!isTheoryTab);
    onTheoryViewChange?.(isTheoryTab);
    return () => onTheoryViewChange?.(false);
  }, [isTheoryTab, setTimerRunning, onTheoryViewChange]);

  const baiLam = useLuuBaiLam('lab', filteredItems);

  const filterKey = useMemo(() => filteredItems.map((it) => it.id).join('|'), [filteredItems]);
  const prevFilterKeyRef = React.useRef(null);
  useEffect(() => {
    const isInitial = prevFilterKeyRef.current === null;
    prevFilterKeyRef.current = filterKey;
    setIdx(isInitial ? baiLam.savedInitialIndex : 0);
  }, [filterKey]);

  const safeIdx = filteredItems.length > 0 ? Math.min(idx, filteredItems.length - 1) : 0;
  const lab = filteredItems[safeIdx];
  const currentLabId = lab?.id || '';

  const supportsBlindMode = Boolean(
    lab && lab.grade === 10 && lab.id !== 'lab_10_12' && Array.isArray(lab.tubes) && lab.tubes.length >= 2,
  );
  const effectiveLabMode = supportsBlindMode ? labMode : 'learn';

  // Khởi tạo / khôi phục bài làm khi đổi bài hoặc tải lại trang
  useEffect(() => {
    if (!lab) return;
    baiLam.setLastPosition(lab.id, safeIdx);
    if (!supportsBlindMode && labMode === 'blind') {
      setLabMode('learn');
    }
    const saved = baiLam.getSaved(lab.id);
    if (saved) {
      setPickedReagent(saved.pickedReagent ?? '');
      setPhenomMap(saved.phenomMap || {});
      setReacted(Boolean(saved.reacted));
      setResult(saved.resultObj ?? null);
      setBlindOrder(Array.isArray(saved.blindOrder) && saved.blindOrder.length === (lab.tubes?.length || 0) ? saved.blindOrder : shuffleIndices(lab.tubes?.length || 0));
      setBlindDropped(Boolean(saved.blindDropped));
      setBlindDropMsg('');
      setBlindGuesses(saved.blindGuesses || {});
      setBlindChecked(Boolean(saved.blindChecked));
    } else {
      setPickedReagent('');
      setPhenomMap({});
      setReacted(false);
      setResult(null);
      setBlindOrder(shuffleIndices(lab.tubes?.length || 0));
      setBlindDropped(false);
      setBlindDropMsg('');
      setBlindGuesses({});
      setBlindChecked(false);
    }
  }, [currentLabId, supportsBlindMode]);

  const isReactedVisual = effectiveLabMode === 'blind' ? blindDropped : reacted;
  const hasAnimatedPaper = Boolean(
    lab?.tubes?.some((t) => t.visual?.kind === 'paper-strip' || t.visual?.kind === 'gas-jar'),
  );

  useEffect(() => {
    if (!isReactedVisual) {
      setPaperStep(0);
      return undefined;
    }
    if (reducedMotion) {
      setPaperStep(2);
      return undefined;
    }
    setPaperStep(0);
    const t1 = setTimeout(() => setPaperStep(1), 550);
    const t2 = setTimeout(() => setPaperStep(2), 1250);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [isReactedVisual, reducedMotion, replayTick, lab?.id]);

  const blindTubes = useMemo(() => {
    if (!lab?.tubes?.length) return [];
    const order = blindOrder.length === lab.tubes.length ? blindOrder : lab.tubes.map((_, i) => i);
    return order.map((origIdx, slotIdx) => ({
      label: BLIND_LABELS[slotIdx] || `M${slotIdx + 1}`,
      tube: lab.tubes[origIdx],
    }));
  }, [lab, blindOrder]);

  const candidateSubstances = useMemo(() => {
    if (!lab?.tubes?.length) return [];
    return [...lab.tubes.map((t) => t.substance)].sort((a, b) => a.localeCompare(b, 'vi'));
  }, [lab]);

  const resetCurrentAttempt = useCallback((reshuffleBlind = false) => {
    setPickedReagent('');
    setPhenomMap({});
    setReacted(false);
    setResult(null);
    setBlindDropped(false);
    setBlindDropMsg('');
    setBlindGuesses({});
    setBlindChecked(false);
    if (reshuffleBlind && lab?.tubes?.length) {
      setBlindOrder(shuffleIndices(lab.tubes.length));
    }
  }, [lab]);

  if (!items || items.length === 0) return <EmptyFilterState onReset={onResetFilter} />;

  const jump = (i) => {
    const nextIdx = Math.max(0, Math.min(Number(i) || 0, Math.max(0, filteredItems.length - 1)));
    setIdx(nextIdx);
  };

  const handleRedoCurrent = () => {
    if (lab?.id) baiLam.clearState(lab.id);
    resetCurrentAttempt(true);
  };

  const handleModeSwitch = (nextMode) => {
    if (nextMode === effectiveLabMode) return;
    setLabMode(nextMode);
    resetCurrentAttempt(nextMode === 'blind');
    playSound('click', soundEnabled);
  };

  // Kiểm tra chế độ "Học hiện tượng" (giữ nguyên cách chấm cũ)
  const handleCheck = () => {
    if (!pickedReagent) {
      playSound('wrong', soundEnabled);
      return setResult({ ok: false, msg: 'Bước 1: Hãy chọn 1 thuốc thử phù hợp trước.' });
    }
    if (pickedReagent !== lab.correctReagent) {
      playSound('wrong', soundEnabled); onScore(0, false, { id: lab.id, topic: lab.title, title: lab.title });
      const errObj = { ok: false, msg: `Thuốc thử "${pickedReagent}" chưa phân biệt rõ ràng các ống nghiệm này. Hãy chọn thuốc thử khác.` };
      baiLam.recordState(lab.id, { pickedReagent, phenomMap: { ...phenomMap }, reacted: false, resultObj: errObj, result: 'sai' });
      return setResult(errObj);
    }
    const allChosen = lab.tubes.every(t => phenomMap[t.substance]);
    if (!allChosen) {
      playSound('wrong', soundEnabled);
      return setResult({ ok: false, msg: 'Bước 2: Bạn đã chọn đúng thuốc thử. Hãy ghép đủ hiện tượng cho tất cả các ống nghiệm.' });
    }
    setReacted(true);
    const allRight = lab.tubes.every(t => phenomMap[t.substance] === t.correctPhenom);
    if (allRight) {
      playSound('correct', soundEnabled);
      const alreadyScored = scoredIds.has(lab.id);
      if (!alreadyScored) {
        setScoredIds(prev => new Set(prev).add(lab.id));
        if (FEATURES.scoring) {
          setLocalScore(s => s + 20);
        }
      }
      onScore(alreadyScored ? 0 : 20, true, { id: lab.id, topic: lab.title, title: lab.title });
      const okObj = {
        ok: true,
        msg: `Thí nghiệm thành công rực rỡ. Dùng "${lab.correctReagent}" phân biệt hoàn toàn chính xác.${alreadyScored ? formatAlreadyScoredNote() : formatPointsSuffix(20)}`,
      };
      setResult(okObj);
      baiLam.recordState(lab.id, { pickedReagent, phenomMap: { ...phenomMap }, reacted: true, resultObj: okObj, result: 'dung' });
    } else {
      playSound('wrong', soundEnabled); onScore(0, false, { id: lab.id, topic: lab.title, title: lab.title });
      const errObj = { ok: false, msg: 'Đúng thuốc thử nhưng có ống nghiệm ghép sai hiện tượng – quan sát hình ảnh phản ứng trên ống nghiệm và sửa lại.' };
      setResult(errObj);
      baiLam.recordState(lab.id, { pickedReagent, phenomMap: { ...phenomMap }, reacted: true, resultObj: errObj, result: 'sai' });
    }
  };

  // Chế độ "Lọ mất nhãn" — Bước 1: Nhỏ thuốc thử
  const handleBlindDrop = () => {
    if (!pickedReagent) {
      playSound('wrong', soundEnabled);
      setBlindDropMsg('Hãy chọn một thuốc thử trước khi nhỏ vào các ống.');
      return;
    }
    if (pickedReagent !== lab.correctReagent) {
      playSound('wrong', soundEnabled);
      setBlindDropped(false);
      setBlindChecked(false);
      setBlindDropMsg('Thuốc thử này chưa phân biệt được các ống, thử chất khác');
      return;
    }
    setBlindDropped(true);
    setBlindDropMsg('');
    setResult(null);
    playSound('snap', soundEnabled);
  };

  // Chế độ "Lọ mất nhãn" — Bước 3: Kiểm tra gọi tên chất từng ống X, Y, Z(, T)
  const handleBlindCheck = () => {
    if (!blindDropped) {
      playSound('wrong', soundEnabled);
      setResult({ ok: false, msg: 'Hãy chọn thuốc thử đúng và bấm "Nhỏ thuốc thử" để quan sát hiện tượng trước.' });
      return;
    }
    const allAssigned = blindTubes.every((slot) => Boolean(blindGuesses[slot.label]));
    if (!allAssigned) {
      playSound('wrong', soundEnabled);
      setResult({ ok: false, msg: 'Hãy chọn tên chất cho tất cả các ống mất nhãn trước khi kiểm tra.' });
      return;
    }
    setBlindChecked(true);
    const allRight = blindTubes.every((slot) => blindGuesses[slot.label] === slot.tube.substance);
    if (allRight) {
      playSound('correct', soundEnabled);
      const alreadyScored = scoredIds.has(lab.id);
      if (!alreadyScored) {
        setScoredIds((prev) => new Set(prev).add(lab.id));
        if (FEATURES.scoring) {
          setLocalScore((s) => s + 20);
        }
      }
      onScore(alreadyScored ? 0 : 20, true, { id: lab.id, topic: lab.title, title: lab.title });
      const okObj = {
        ok: true,
        msg: `Nhận biết chính xác toàn bộ các lọ mất nhãn.${alreadyScored ? formatAlreadyScoredNote() : formatPointsSuffix(20)}`,
      };
      setResult(okObj);
      baiLam.recordState(lab.id, {
        pickedReagent,
        blindOrder: [...blindOrder],
        blindDropped: true,
        blindGuesses: { ...blindGuesses },
        blindChecked: true,
        resultObj: okObj,
        result: 'dung',
      });
    } else {
      playSound('wrong', soundEnabled);
      onScore(0, false, { id: lab.id, topic: lab.title, title: lab.title });
      const errObj = {
        ok: false,
        msg: 'Có ống gọi sai tên chất – đối chiếu lại hiện tượng quan sát và tên chất thực tế bên trên.',
      };
      setResult(errObj);
      baiLam.recordState(lab.id, {
        pickedReagent,
        blindOrder: [...blindOrder],
        blindDropped: true,
        blindGuesses: { ...blindGuesses },
        blindChecked: true,
        resultObj: errObj,
        result: 'sai',
      });
    }
  };

  const showSample = () => {
    setLabMode('learn');
    setPickedReagent(lab.correctReagent);
    const m = {};
    lab.tubes.forEach(t => { m[t.substance] = t.correctPhenom; });
    setPhenomMap(m);
    setReacted(true);
    setResult({ ok: true, msg: `Mô phỏng mẫu: Nhỏ "${lab.correctReagent}" vào các ống nghiệm.` });
    playSound('snap', soundEnabled);
  };

  const awardHalogenPoints = (meta, points) => {
    if (!meta?.id) return;
    if (!scoredIds.has(meta.id)) {
      setScoredIds((prev) => new Set(prev).add(meta.id));
      if (FEATURES.scoring) {
        setLocalScore((s) => s + points);
      }
      onScore?.(points, true, { id: meta.id, topic: meta.topicName || meta.title, title: meta.title });
    }
  };

  const phamVi = usePhamVi();
  const allowHalogenCh7Theory = showHalogenCh7Tab && duocXemPhamVi(phamVi, { grade: 10, chapterId: 'k10_c7' });

  const studentTheory = renderStudentTheoryDrawer({
    state: studentTheoryState,
    soundEnabled,
    tabs: allowHalogenCh7Theory
      ? [
          {
            id: 'halogen_theory',
            label: 'Lý thuyết Ch. 7',
            render: ({ close }) => <HalogenTheoryFourStep soundEnabled={soundEnabled} onGoStage={() => close()} />,
          },
          {
            id: 'halogen_steps',
            label: 'Quy trình giải',
            render: ({ close }) => <HalogenStepsPanel soundEnabled={soundEnabled} onGoStage={() => close()} />,
          },
          {
            id: 'halogen_traps',
            label: 'Bẫy hay gặp (4)',
            render: ({ close }) => <HalogenTrapsPanel soundEnabled={soundEnabled} onGoStage={() => close()} />,
          },
        ]
      : [],
  });

  const studentLabLine = filteredItems.length > 0 && lab
    ? `Câu ${safeIdx + 1}/${filteredItems.length} · ${formatShortChapterLabel(getChapterLabel(lab.grade, lab.chapterId)) || `Lớp ${lab.grade}`}`
    : 'Lab Nhận biết';

  const blindGridCols = blindTubes.length === 4
    ? 'md:grid-cols-2 lg:grid-cols-4'
    : blindTubes.length === 3
      ? 'md:grid-cols-3'
      : 'md:grid-cols-2';

  const learnGridCols = lab?.tubes?.length === 4
    ? 'md:grid-cols-2'
    : lab?.tubes?.length === 3
      ? 'md:grid-cols-3'
      : 'md:grid-cols-2';

  const hasUniformContrastBackdrop = Boolean(
    lab?.tubes?.some((t) => t.visual?.darkBackdrop),
  );
  const isGrade789Lab = Boolean(lab && [7, 8, 9].includes(Number(lab.grade)));
  const displayedReagents = lab
    ? (isGrade789Lab ? shuffleBySeed(lab.reagents || [], `${lab.id}_r`) : (lab.reagents || []))
    : [];
  const displayedPhenomPool = lab
    ? (isGrade789Lab ? shuffleBySeed(lab.phenomPool || [], `${lab.id}_p`) : (lab.phenomPool || []))
    : [];

  return (
    <div className="space-y-4">
      {/* Thanh chuyển tab chính (ẩn ở màn hình học sinh tối giản; Lý thuyết/Bẫy gom vào nút "Lý thuyết") */}
      {showHalogenCh7Tab && !isStudentView && (
        <div
          data-testid="lab-subtab-bar"
          className="w-full bg-[#1B263B] rounded-2xl p-2 flex items-center gap-2 overflow-x-auto whitespace-nowrap sm:flex-wrap shadow-xs"
        >
          <button
            type="button"
            data-testid="ch7-theory-toggle-btn"
            onClick={() => { setSectionTab('halogen_theory'); playSound('click', soundEnabled); }}
            className={`shrink-0 px-3 py-1.5 rounded-xl text-[13px] font-bold cursor-pointer flex items-center gap-1.5 transition ${
              sectionTab === 'halogen_theory'
                ? 'bg-amber-400 text-[#1B263B]'
                : 'bg-white/15 text-slate-200 hover:bg-white/25'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" /> 1. Lý thuyết Ch. 7
          </button>
          <button
            type="button"
            data-testid="lab-tab-halogen-steps"
            onClick={() => { setSectionTab('halogen_steps'); playSound('click', soundEnabled); }}
            className={`shrink-0 px-3 py-1.5 rounded-xl text-[13px] font-bold cursor-pointer flex items-center gap-1.5 transition ${
              sectionTab === 'halogen_steps'
                ? 'bg-amber-400 text-[#1B263B]'
                : 'bg-white/15 text-slate-200 hover:bg-white/25'
            }`}
          >
            2. Quy trình giải
          </button>
          <button
            type="button"
            data-testid="lab-tab-halogen-traps"
            onClick={() => { setSectionTab('halogen_traps'); playSound('click', soundEnabled); }}
            className={`shrink-0 px-3 py-1.5 rounded-xl text-[13px] font-bold cursor-pointer flex items-center gap-1.5 transition ${
              sectionTab === 'halogen_traps'
                ? 'bg-amber-400 text-[#1B263B]'
                : 'bg-white/15 text-slate-200 hover:bg-white/25'
            }`}
          >
            3. Bẫy hay gặp (4)
          </button>
          <button
            type="button"
            data-testid="lab-tab-halogen-practice"
            onClick={() => { setSectionTab('halogen_practice'); playSound('click', soundEnabled); }}
            className={`shrink-0 px-3 py-1.5 rounded-xl text-[13px] font-bold cursor-pointer flex items-center gap-1.5 transition ${
              sectionTab === 'halogen_practice'
                ? 'bg-emerald-400 text-[#1B263B]'
                : 'bg-white/15 text-slate-200 hover:bg-white/25'
            }`}
          >
            <Zap className="w-3.5 h-3.5" /> 4. Bài tập Ch. 7 ({filterVisibleItems(DATA_HALOGEN_PRACTICE).length})
          </button>
          <button
            type="button"
            data-testid="lab-tab-halogen-ch7"
            onClick={() => { setSectionTab('halogen_ch7'); playSound('click', soundEnabled); }}
            className={`shrink-0 px-3 py-1.5 rounded-xl text-[13px] font-bold cursor-pointer flex items-center gap-1.5 transition ${
              sectionTab === 'halogen_ch7'
                ? 'bg-sky-300 text-[#1B263B]'
                : 'bg-white/15 text-slate-200 hover:bg-white/25'
            }`}
          >
            Mô phỏng 3 Trạm
          </button>
          <button
            type="button"
            data-testid="lab-tab-classic"
            onClick={() => { setSectionTab('classic'); playSound('click', soundEnabled); }}
            className={`shrink-0 px-3 py-1.5 rounded-xl text-[13px] font-bold cursor-pointer flex items-center gap-1.5 transition ${
              sectionTab === 'classic'
                ? 'bg-[#C93C1B] text-white'
                : 'bg-white/15 text-slate-200 hover:bg-white/25'
            }`}
          >
            <FlaskConical className="w-3.5 h-3.5" /> Ống nghiệm nhận biết ({filteredItems.length})
          </button>
          {isTheoryTab && (
            <NutToanManHinh
              onClick={() => setTheoryFullscreen(true)}
              tone="dark"
              teacherMode={teacherMode}
              className="ml-auto"
              testId="lab-fullscreen-btn"
            />
          )}
        </div>
      )}

      {(!isTheoryTab || isStudentView) && (
        <GameHUD
          studentLine={studentLabLine}
          studentTheoryButton={studentTheory?.button}
          label={
            sectionTab === 'halogen_ch7' || sectionTab === 'halogen_practice'
              ? 'Hóa học 10 KNTT · Chương 7 • Nhóm Halogen & Hydrogen Halide'
              : lab
                ? `Phòng Lab Nhận biết • Lớp ${lab.grade}`
                : 'Phòng Lab Nhận biết'
          }
          title={
            sectionTab === 'halogen_ch7'
              ? 'Mô phỏng & Bẫy Nhóm Halogen (3 Trạm)'
              : sectionTab === 'halogen_practice'
                ? `Bài tập Chương 7: Nhóm Halogen (${filterVisibleItems(DATA_HALOGEN_PRACTICE).length} câu)`
                : filteredItems.length
                  ? `Thí nghiệm #${safeIdx + 1} / ${filteredItems.length}`
                  : '0 thí nghiệm'
          }
          subtitle={
            sectionTab === 'halogen_ch7'
              ? 'Đẩy Halogen · AgNO₃ · NaX + H₂SO₄ đặc · Vi mô H–X'
              : sectionTab === 'halogen_practice'
                ? 'Trắc nghiệm · Đúng / Sai · Trả lời ngắn thực tế'
                : lab
                  ? (Number(lab.grade) === 11 || Number(lab.grade) === 12) && !result && !teacherMode
                    ? `Câu ${safeIdx + 1}`
                    : lab.title
                  : 'Chọn bài học'
          }
          timer={timer} score={localScore} streak={globalStreak}
        />
      )}

      {isStudentView && studentTheory?.panel}

      {!isStudentView && isTheoryTab ? (
        <KhungToanManHinh
          isOpen={theoryFullscreen}
          onOpenChange={setTheoryFullscreen}
          title={
            sectionTab === 'halogen_theory'
              ? 'Nhóm Halogen · Lý thuyết Chương 7'
              : sectionTab === 'halogen_steps'
                ? 'Nhóm Halogen · Quy trình giải'
                : 'Nhóm Halogen · Bẫy hay gặp'
          }
          testId="lab-fullscreen-frame"
        >
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            {sectionTab === 'halogen_theory' ? (
              <HalogenTheoryFourStep
                soundEnabled={soundEnabled}
                onGoStage={(stage) => setSectionTab(stage)}
              />
            ) : sectionTab === 'halogen_steps' ? (
              <HalogenStepsPanel
                soundEnabled={soundEnabled}
                onGoStage={(stage) => setSectionTab(stage)}
              />
            ) : (
              <HalogenTrapsPanel
                soundEnabled={soundEnabled}
                onGoStage={(stage) => setSectionTab(stage)}
              />
            )}
          </div>
        </KhungToanManHinh>
      ) : sectionTab === 'halogen_ch7' && showHalogenCh7Tab ? (
        <HalogenInteractiveLabPanel
          soundEnabled={soundEnabled}
          onAwardPoints={awardHalogenPoints}
        />
      ) : sectionTab === 'halogen_practice' && showHalogenCh7Tab ? (
        <HalogenPracticePanel
          soundEnabled={soundEnabled}
          teacherMode={teacherMode}
          onAwardPoints={awardHalogenPoints}
        />
      ) : (
        <>
          <CurriculumFilterBar {...filterProps} />

          <QuickCustomQuestionBar
            gameId="lab"
            gameTitle="Lab Nhận biết & Thuốc thử"
            teacherMode={teacherMode}
            isTeacher={isTeacher}
            onScore={onScore}
            soundEnabled={soundEnabled}
          />

          {!lab ? (
            <EmptyFilterState onReset={resetCurriculumFilter} />
          ) : (
            <>
              <TeacherPanel
                enabled={teacherMode}
                items={filteredItems}
                currentIndex={safeIdx}
                onSelectIndex={jump}
                currentItem={lab}
                studentAnswered={Boolean(result)}
                closedLabel={(Number(lab.grade) === 11 || Number(lab.grade) === 12) && !result ? `Câu ${safeIdx + 1}` : null}
              />

              <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-xs space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-2.5">
                  <h3 className="chem-question-text flex-1 min-w-0">
                    <ChemText text={lab.prompt} />
                  </h3>
                  <div className="flex flex-wrap items-center gap-2 max-w-full">
                    {supportsBlindMode && (
                      <div
                        className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200"
                        role="group"
                        aria-label="Chế độ thí nghiệm"
                        data-testid="lab-mode-toggle"
                      >
                        <button
                          type="button"
                          data-testid="lab-mode-learn"
                          onClick={() => handleModeSwitch('learn')}
                          className={`min-h-[38px] px-3 py-1.5 rounded-lg text-[13px] sm:text-sm font-bold cursor-pointer transition ${
                            effectiveLabMode === 'learn'
                              ? 'bg-[#1B263B] text-white shadow-2xs'
                              : 'text-[#475569] hover:text-[#1B263B]'
                          }`}
                        >
                          Học hiện tượng
                        </button>
                        <button
                          type="button"
                          data-testid="lab-mode-blind"
                          onClick={() => handleModeSwitch('blind')}
                          className={`min-h-[38px] px-3 py-1.5 rounded-lg text-[13px] sm:text-sm font-bold cursor-pointer transition ${
                            effectiveLabMode === 'blind'
                              ? 'bg-[#1B263B] text-white shadow-2xs'
                              : 'text-[#475569] hover:text-[#1B263B]'
                          }`}
                        >
                          Lọ mất nhãn
                        </button>
                      </div>
                    )}
                    {!isStudentView && effectiveLabMode === 'learn' && (
                      <Button variant="secondary" size="sm" onClick={showSample} leftIcon={<Eye className="w-3.5 h-3.5" />}>
                        Mô phỏng mẫu
                      </Button>
                    )}
                  </div>
                </div>

                {/* Bước 1: Chọn lọ thuốc thử */}
                <div className="space-y-2">
                  <div className="text-[13px] font-bold uppercase text-[#475569]">
                    Bước 1: Chọn thuốc thử phù hợp
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {displayedReagents.map((r) => (
                      <button
                        key={r}
                        type="button"
                        data-testid={`lab-reagent-${r}`}
                        onClick={() => {
                          setPickedReagent(r);
                          setResult(null);
                          setBlindDropMsg('');
                          playSound('click', soundEnabled);
                        }}
                        className={`min-h-[44px] p-3 rounded-xl border-2 text-[15px] sm:text-[16px] font-medium transition cursor-pointer flex items-center justify-center gap-1.5 text-center ${
                          pickedReagent === r
                            ? 'bg-[#1B263B] text-white border-[#1B263B] shadow-xs'
                            : 'bg-slate-50 hover:bg-white text-[#1B263B] border-slate-200 hover:border-[#1B263B]'
                        }`}
                      >
                        <FlaskConical className="w-4 h-4 shrink-0" />
                        <span><ChemText text={r} /></span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* ================= CHẾ ĐỘ "LỌ MẤT NHÃN" ================= */}
                {effectiveLabMode === 'blind' ? (
                  <div className="space-y-4">
                    {/* Nút nhỏ thuốc thử ở bước 1 */}
                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        variant={blindDropped ? 'secondary' : 'primary'}
                        size="md"
                        data-testid="lab-blind-drop-btn"
                        onClick={handleBlindDrop}
                        leftIcon={<FlaskConical className="w-4 h-4" />}
                      >
                        Nhỏ thuốc thử
                      </Button>
                      {isReactedVisual && hasAnimatedPaper && (
                        <Button
                          variant="secondary"
                          size="md"
                          data-testid="lab-replay-btn"
                          onClick={() => setReplayTick((t) => t + 1)}
                          leftIcon={<RotateCcw className="w-4 h-4" />}
                        >
                          Xem lại
                        </Button>
                      )}
                      <Button
                        variant="secondary"
                        size="md"
                        onClick={() => resetCurrentAttempt(true)}
                      >
                        Rửa &amp; xáo lại ống
                      </Button>
                    </div>

                    {blindDropMsg && (
                      <div
                        data-testid="lab-blind-drop-msg"
                        className="rounded-xl bg-[#FFFBEB] border border-amber-300 px-3.5 py-2.5 text-[15px] font-semibold text-[#92400E]"
                      >
                        {blindDropMsg}
                      </div>
                    )}

                    {/* Khu vực các ống nghiệm mất nhãn X, Y, Z(, T) — KHÔNG lộ tên chất trước khi Kiểm tra */}
                    <div
                      data-testid="lab-tubes-area"
                      className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="text-[13px] font-bold uppercase text-[#475569]">
                          {blindDropped
                            ? 'Quan sát hiện tượng trên các ống mất nhãn'
                            : 'Chọn thuốc thử đúng rồi bấm "Nhỏ thuốc thử" để xem hiện tượng'}
                        </div>
                      </div>
                      <div className={`grid grid-cols-1 ${blindGridCols} gap-4`}>
                        {blindTubes.map((slot) => {
                          const guessedSub = blindGuesses[slot.label] || '';
                          const isCorrectBottle = blindChecked && guessedSub === slot.tube.substance;
                          const shownLabel = blindChecked
                            ? `Lọ ${slot.label}: ${slot.tube.substance}`
                            : `Lọ ${slot.label}`;
                          return (
                            <div
                              key={`blind_slot_${slot.label}`}
                              data-testid={`blind-tube-${slot.label}`}
                              className={`bg-white rounded-2xl p-4 border-2 flex flex-col items-center gap-2 shadow-2xs ${
                                blindChecked
                                  ? isCorrectBottle
                                    ? 'border-[#047857] bg-[#ECFDF5]/40'
                                    : 'border-[#B91C1C] bg-[#FEF2F2]/40'
                                  : 'border-slate-200'
                              }`}
                            >
                              <TestTubeSVG
                                tube={slot.tube}
                                reacted={blindDropped}
                                displayLabel={shownLabel}
                                safeKey={`blind_${slot.label}`}
                                hideRealIdentity={!blindChecked}
                                paperStep={paperStep}
                                reducedMotion={reducedMotion}
                                uniformBackdrop={hasUniformContrastBackdrop}
                              />
                              {blindChecked && (
                                <span
                                  className={`mt-1 px-2.5 py-1 rounded-lg text-[13px] font-bold text-center ${
                                    isCorrectBottle
                                      ? 'bg-[#ECFDF5] text-[#047857]'
                                      : 'bg-[#FEF2F2] text-[#B91C1C]'
                                  }`}
                                >
                                  {isCorrectBottle
                                    ? `✓ Đúng (${slot.tube.substance})`
                                    : `✗ Bạn chọn: ${guessedSub}. Đáp án: ${slot.tube.substance}`}
                                </span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Khu vực chọn chất cho từng ống X, Y, Z(, T) */}
                    {blindDropped && (
                      <div
                        data-testid="lab-blind-assign-panel"
                        className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3"
                      >
                        <div className="text-[13px] font-bold uppercase text-[#475569]">
                          Bước 2: Chọn tên chất tương ứng cho từng lọ mất nhãn
                        </div>
                        <div className="space-y-2.5">
                          {blindTubes.map((slot) => (
                            <div
                              key={`assign_${slot.label}`}
                              className="flex flex-wrap items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200"
                            >
                              <span className="min-w-[68px] text-[15px] font-extrabold text-[#1B263B]">
                                Lọ {slot.label} là:
                              </span>
                              <div className="flex flex-wrap gap-2 flex-1">
                                {candidateSubstances.map((sub) => {
                                  const selected = blindGuesses[slot.label] === sub;
                                  const isActual = sub === slot.tube.substance;
                                  let btnCls = selected
                                    ? 'bg-[#1B263B] text-white border-[#1B263B]'
                                    : 'bg-white text-[#1B263B] border-slate-200 hover:border-[#1B263B]';
                                  let mark = null;
                                  if (blindChecked) {
                                    if (isActual) {
                                      btnCls = 'bg-[#ECFDF5] text-[#047857] border-[#047857] font-bold';
                                      mark = '✓ ';
                                    } else if (selected && !isActual) {
                                      btnCls = 'bg-[#FEF2F2] text-[#B91C1C] border-[#B91C1C] font-bold';
                                      mark = '✗ ';
                                    } else {
                                      btnCls = 'bg-slate-50 text-[#475569] border-slate-200 opacity-60';
                                    }
                                  }
                                  return (
                                    <button
                                      key={`${slot.label}_${sub}`}
                                      type="button"
                                      data-testid={`blind-assign-${slot.label}-${sub}`}
                                      disabled={blindChecked}
                                      onClick={() => {
                                        setBlindGuesses((prev) => ({ ...prev, [slot.label]: sub }));
                                        setResult(null);
                                        playSound('click', soundEnabled);
                                      }}
                                      className={`min-h-[44px] px-3.5 py-2 rounded-xl border-2 text-[15px] font-medium transition inline-flex items-center gap-1 ${btnCls} ${
                                        blindChecked ? 'cursor-default' : 'cursor-pointer'
                                      }`}
                                    >
                                      {mark && <span aria-hidden="true" className="font-black">{mark}</span>}
                                      <ChemText text={sub} />
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <StudentStickyActionBar isStudentView={isStudentView && !result?.ok} className="flex flex-wrap gap-2">
                      <Button
                        variant={blindDropped && !result?.ok ? 'primary' : 'secondary'}
                        size="md"
                        data-testid="lab-blind-check-btn"
                        onClick={handleBlindCheck}
                        leftIcon={<Check className="w-4 h-4" />}
                        className={isStudentView ? 'flex-1 sm:flex-none' : ''}
                      >
                        Kiểm tra
                      </Button>
                    </StudentStickyActionBar>
                  </div>
                ) : (
                  /* ================= CHẾ ĐỘ "HỌC HIỆN TƯỢNG" (MẶC ĐỊNH) ================= */
                  <>
                    <div
                      data-testid="lab-tubes-area"
                      className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="text-[13px] font-bold uppercase text-[#475569]">
                          Bước 2: Chọn thẻ hiện tượng đặc trưng cho từng ống nghiệm
                        </div>
                        {reacted && hasAnimatedPaper && (
                          <Button
                            variant="secondary"
                            size="sm"
                            data-testid="lab-replay-btn"
                            onClick={() => setReplayTick((t) => t + 1)}
                            leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
                          >
                            Xem lại
                          </Button>
                        )}
                      </div>
                      <div className={`grid grid-cols-1 ${learnGridCols} gap-4`}>
                        {lab.tubes.map((t, i) => {
                          const chosen = phenomMap[t.substance] || '';
                          const vesselTitle = t.visual?.kind === 'gas-jar'
                            ? `Bình #${i + 1}`
                            : `Ống nghiệm #${i + 1}`;
                          return (
                            <div
                              key={t.substance}
                              className="bg-white rounded-2xl p-4 border border-slate-200 flex flex-col items-center gap-3 shadow-2xs min-w-0"
                            >
                              <div className="text-[13px] font-semibold text-[#475569] uppercase">
                                {vesselTitle}
                              </div>
                              <TestTubeSVG
                                tube={t}
                                reacted={reacted}
                                paperStep={paperStep}
                                reducedMotion={reducedMotion}
                                uniformBackdrop={hasUniformContrastBackdrop}
                              />
                              {/* Thẻ bấm chọn hiện tượng (hiển thị đủ chữ, không bị cắt như select) */}
                              <div
                                className="w-full space-y-1.5"
                                role="radiogroup"
                                aria-label={`Chọn hiện tượng cho ${t.substance}`}
                              >
                                {displayedPhenomPool.map((ph, phIdx) => {
                                  const isPicked = chosen === ph;
                                  const isRightPicked = reacted && isPicked && ph === t.correctPhenom;
                                  const isWrongPicked = reacted && isPicked && ph !== t.correctPhenom;
                                  const cls = isRightPicked
                                    ? 'bg-[#ECFDF5] border-[#047857] text-[#047857]'
                                    : isWrongPicked
                                      ? 'bg-[#FEF2F2] border-[#B91C1C] text-[#B91C1C]'
                                      : isPicked
                                        ? 'bg-[#1B263B] border-[#1B263B] text-white'
                                        : 'bg-slate-50 hover:bg-white border-slate-200 text-[#1B263B] hover:border-[#1B263B]';
                                  return (
                                    <button
                                      key={`${t.substance}_ph_${phIdx}`}
                                      type="button"
                                      role="radio"
                                      aria-checked={isPicked}
                                      data-testid={`lab-phenom-card-${i}-${phIdx}`}
                                      onClick={() => {
                                        setPhenomMap((p) => ({ ...p, [t.substance]: ph }));
                                        setResult(null);
                                        playSound('click', soundEnabled);
                                      }}
                                      className={`w-full min-h-[44px] px-3 py-2 rounded-xl border-2 text-left text-[15px] sm:text-[16px] font-medium leading-snug break-words cursor-pointer transition ${cls}`}
                                    >
                                      <ChemText text={ph} />
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <StudentStickyActionBar isStudentView={isStudentView && !result?.ok} className="flex flex-wrap gap-2">
                      <Button
                        variant={result?.ok ? 'secondary' : 'primary'}
                        size="md"
                        data-testid="lab-check-btn"
                        onClick={handleCheck}
                        leftIcon={<Check className="w-4 h-4" />}
                        className={isStudentView ? 'flex-1 sm:flex-none' : ''}
                      >
                        Nhỏ thuốc thử &amp; Kiểm tra
                      </Button>
                      <Button
                        variant="secondary"
                        size="md"
                        onClick={() => resetCurrentAttempt(false)}
                      >
                        Rửa ống nghiệm
                      </Button>
                    </StudentStickyActionBar>
                  </>
                )}

                {result && (
                  <div className="space-y-3">
                    <FeedbackBanner
                      tone={result.ok ? 'ok' : 'bad'}
                      testId="lab-feedback"
                      title={result.ok ? `✓ Đúng – ${result.msg}` : `✗ Sai — ${result.msg}`}
                    >
                      {duocXemDapAn({ laGiaoVien: !isStudentView, daDung: Boolean(result.ok) }) &&
                        (result.ok || (effectiveLabMode === 'blind' && blindChecked)) && (
                        <div className="text-[#1B263B] chem-explanation-text">
                          <b>Giải thích:</b>{' '}
                          <ChemText
                            text={
                              effectiveLabMode === 'blind'
                                ? getOneSentenceReason(lab.coreExplanation)
                                : lab.coreExplanation
                            }
                          />
                        </div>
                      )}
                    </FeedbackBanner>
                  </div>
                )}

                <ThanhCau
                  index={safeIdx}
                  total={filteredItems.length}
                  statuses={baiLam.statuses}
                  onChangeIndex={jump}
                  canRedo={Boolean(result)}
                  onRedo={handleRedoCurrent}
                  soundEnabled={soundEnabled}
                />
              </div>
            </>
          )}

          <QuickGuideCard steps={
            (lab && [8, 9].includes(Number(lab.grade))) || ['8', '9'].includes(String(gradeFilter))
              ? [
                  'Bước 1 chọn thuốc thử duy nhất phân biệt được cả 2–3 ống nghiệm, Bước 2 bấm chọn thẻ hiện tượng tương ứng bên dưới từng ống nghiệm.',
                  'Chuyển sang chế độ "Lọ mất nhãn" để tự thử nghiệm với các lọ X, Y, Z (không lộ tên chất trước khi kiểm tra).',
                ]
              : [
                  'Bước 1 chọn thuốc thử duy nhất phân biệt được cả 2–3 ống nghiệm, Bước 2 bấm chọn thẻ hiện tượng tương ứng bên dưới từng ống nghiệm.',
                  'Chuyển sang chế độ "Lọ mất nhãn" để tự thử nghiệm với các lọ X, Y, Z (không lộ tên chất trước khi kiểm tra).',
                  'Mẹo Chương 7 Halogen: nhớ AgF tan – AgCl trắng – AgBr vàng nhạt – AgI vàng đậm; dùng nước Cl₂ + Hexane (tầng nâu đỏ Br₂ vs tầng tím I₂) khi không có AgNO₃, và Cl₂ khô không tẩy giấy khô.'
                ]
          } />
        </>
      )}
    </div>
  );
}
