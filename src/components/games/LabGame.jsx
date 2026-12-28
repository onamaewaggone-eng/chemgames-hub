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
import { useIsStudentView } from '../../utils/worksheetContext';
import { useStudentTheoryState, renderStudentTheoryDrawer, StudentStickyActionBar, formatShortChapterLabel } from '../shared/StudentMinimalUI';
import { FEATURES, formatPointsSuffix, formatAlreadyScoredNote } from '../../config/features';
import ChemText from '../shared/ChemText';
import { Button, FeedbackBanner } from '../shared/UiKit';

const BLIND_LABELS = ['X', 'Y', 'Z', 'T'];

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e) => setReduced(e.matches);
    if (mq.addEventListener) {
      mq.addEventListener('change', onChange);
      return () => mq.removeEventListener('change', onChange);
    }
    return undefined;
  }, []);
  return reduced;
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
  const v = tube.visual || {};
  const shownLabel = displayLabel || tube.substance;
  const safeId = safeKey || tube.substance.replace(/\W/g, '_');
  const ariaLabel = hideRealIdentity
    ? `${shownLabel}`
    : `Ống nghiệm ${tube.substance}`;
  const badgeText = hideRealIdentity ? getBlindObservableCaption(v) : v.badge;

  // 1) HAI LỚP CHẤT LỎNG (two-layer — lab_10_11: nước Cl₂ + hexane)
  if (v.kind === 'two-layer') {
    const upperColor = reacted ? (v.hexaneColor || '#F8FAFC') : null;
    const lowerColor = reacted ? (v.waterColor || '#EEF6FB') : '#EEF6FB';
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
        <svg viewBox="0 0 184 176" className="w-[184px] max-w-full h-auto" role="img" aria-label={ariaLabel}>
          <defs>
            <clipPath id={`clip_${safeId}`}>
              <path d="M 32 36 L 32 132 A 23 23 0 0 0 78 132 L 78 36 Z" />
            </clipPath>
            <linearGradient id={`glass_${safeId}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.68" />
              <stop offset="28%" stopColor="#FFFFFF" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#CBD5E1" stopOpacity="0.22" />
            </linearGradient>
          </defs>

          {reacted && (
            <g>
              <path d="M 50 4 L 60 4 L 57 22 L 53 22 Z" fill="#E2E8F0" stroke="#64748B" strokeWidth="1.3" />
              <circle cx="55" cy="29" r="3" fill="#38BDF8" />
            </g>
          )}

          <g clipPath={`url(#clip_${safeId})`}>
            {reacted && upperColor ? (
              <>
                <path
                  data-testid={`tube-layer-hexane-${safeId}`}
                  d="M 30 68 Q 55 74 80 68 L 80 108 L 30 108 Z"
                  fill={upperColor}
                  opacity="0.94"
                />
                <rect
                  data-testid={`tube-layer-water-${safeId}`}
                  x="30"
                  y="108"
                  width="50"
                  height="52"
                  fill={lowerColor}
                  opacity="0.9"
                />
                <line x1="30" y1="108" x2="80" y2="108" stroke="#334155" strokeWidth="1.8" strokeDasharray="3 2" />
              </>
            ) : (
              <path d="M 30 82 Q 55 88 80 82 L 80 160 L 30 160 Z" fill={lowerColor} opacity="0.65" />
            )}
          </g>

          <path
            d="M 26 34 Q 30 34 32 39 L 32 132 A 23 23 0 0 0 78 132 L 78 39 Q 80 34 84 34"
            fill={`url(#glass_${safeId})`}
            stroke="#475569"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <ellipse cx="55" cy="34" rx="29" ry="3.6" fill="#F8FAFC" stroke="#475569" strokeWidth="1.6" />
          <line x1="39" y1="45" x2="39" y2="128" stroke="#FFFFFF" strokeWidth="3" opacity="0.65" strokeLinecap="round" />

          {reacted && (
            <g>
              <line x1="80" y1="88" x2="96" y2="88" stroke="#1B263B" strokeWidth="1.5" />
              <text x="100" y="85" fontSize="13" fontWeight="800" fill="#1B263B">Hexane</text>
              <text x="100" y="100" fontSize="12" fontWeight="700" fill="#475569">(lớp trên)</text>
              <line x1="80" y1="132" x2="96" y2="132" stroke="#475569" strokeWidth="1.4" />
              <text x="100" y="130" fontSize="13" fontWeight="800" fill="#475569">Nước</text>
              <text x="100" y="145" fontSize="12" fontWeight="700" fill="#475569">(lớp dưới)</text>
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
    const trueLiquid = v.liquid || '#EEF6FB';
    const hasPrecip = Boolean(reacted && v.precip);

    return (
      <div className="flex flex-col items-center w-full" data-visual-kind="paper-strip">
        <svg viewBox="0 0 120 176" className="w-28 sm:w-32 h-auto" role="img" aria-label={ariaLabel}>
          <defs>
            <clipPath id={`clip_${safeId}`}>
              <path d="M 37 36 L 37 132 A 23 23 0 0 0 83 132 L 83 36 Z" />
            </clipPath>
            <linearGradient id={`glass_${safeId}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.68" />
              <stop offset="28%" stopColor="#FFFFFF" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#CBD5E1" stopOpacity="0.22" />
            </linearGradient>
          </defs>

          {(uniformBackdrop || (v.darkBackdrop && hasPrecip)) && (
            <rect
              data-testid={`dark-backdrop-${safeId}`}
              x="24"
              y="96"
              width="72"
              height="66"
              rx="14"
              fill="#CBD5E1"
              opacity="0.58"
            />
          )}

          {/* Dung dịch giữ màu thật, không nhuộm theo màu quỳ */}
          <g clipPath={`url(#clip_${safeId})`}>
            <path
              data-testid={`tube-liquid-${safeId}`}
              d="M 35 82 Q 60 88 85 82 L 85 160 L 35 160 Z"
              fill={trueLiquid}
              opacity="0.92"
            />
            {hasPrecip && (
              <>
                <path
                  d="M 35 128 Q 60 121 85 128 L 85 160 L 35 160 Z"
                  fill={v.precip}
                  stroke={v.precipBorder || '#475569'}
                  strokeWidth="2"
                />
                <circle cx="50" cy="138" r="2.6" fill="#64748B" opacity="0.45" />
                <circle cx="67" cy="142" r="2.8" fill="#64748B" opacity="0.45" />
              </>
            )}
          </g>

          {/* Mẩu giấy quỳ tím nhúng vào dung dịch */}
          <g data-testid={`paper-strip-${safeId}`}>
            {/* Nửa trên khô giữ màu tím */}
            <rect x="53" y="18" width="14" height="68" rx="2" fill="#8B5CF6" stroke="#5B21B6" strokeWidth="1.2" />
            {/* Nửa dưới nhúng dung dịch đổi màu theo giai đoạn */}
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

          {/* Nếu là bài 2 bước (lab_10_6): vẽ thêm giọt AgNO₃ bên cạnh */}
          {reacted && v.twoStep && (
            <g>
              <path d="M 88 8 L 98 8 L 95 22 L 91 22 Z" fill="#E2E8F0" stroke="#475569" strokeWidth="1.2" />
              <circle cx="93" cy="29" r="3" fill="#38BDF8" />
            </g>
          )}

          {/* Thành ống nghiệm */}
          <path
            d="M 31 34 Q 35 34 37 39 L 37 132 A 23 23 0 0 0 83 132 L 83 39 Q 85 34 89 34"
            fill={`url(#glass_${safeId})`}
            stroke="#475569"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <ellipse cx="60" cy="34" rx="29" ry="3.6" fill="#F8FAFC" stroke="#475569" strokeWidth="1.6" />
          <line x1="44" y1="45" x2="44" y2="128" stroke="#FFFFFF" strokeWidth="3" opacity="0.65" strokeLinecap="round" />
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
        <svg viewBox="0 0 116 176" className="w-28 h-auto" role="img" aria-label={ariaLabel}>
          <defs>
            <clipPath id={`clip_${safeId}`}>
              <path d="M 35 46 L 35 132 A 23 23 0 0 0 81 132 L 81 46 Z" />
            </clipPath>
            <linearGradient id={`glass_${safeId}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.68" />
              <stop offset="28%" stopColor="#FFFFFF" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#CBD5E1" stopOpacity="0.22" />
            </linearGradient>
          </defs>

          {/* Làn hơi màu bốc lên miệng ống giống Trạm 2 */}
          {reacted && (
            <g opacity="0.88" data-testid={`vapor-cloud-${safeId}`}>
              <ellipse cx="50" cy="28" rx="13" ry="8" fill={v.vaporColor || '#E2E8F0'} />
              <ellipse cx="66" cy="18" rx="15" ry="9" fill={v.vaporColor || '#E2E8F0'} />
              <ellipse cx="58" cy="39" rx="17" ry="7" fill={v.vaporColor || '#E2E8F0'} />
            </g>
          )}

          <g clipPath={`url(#clip_${safeId})`}>
            {reacted && v.vaporColor && v.vaporColor !== '#E2E8F0' && (
              <rect x="33" y="46" width="50" height="44" fill={v.vaporColor} opacity="0.45" />
            )}
            <path
              d="M 33 88 Q 58 93 83 88 L 83 160 L 33 160 Z"
              fill={reacted ? (v.liquid || '#EEF6FB') : '#EEF6FB'}
              opacity={reacted ? 0.92 : 0.45}
            />
            {/* Muối rắn ở đáy */}
            <path
              d="M 35 128 Q 58 121 81 128 L 81 160 L 35 160 Z"
              fill={reacted ? (v.solidBottom || '#FFFFFF') : '#FFFFFF'}
              stroke="#64748B"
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

          <path
            d="M 29 44 Q 33 44 35 49 L 35 132 A 23 23 0 0 0 81 132 L 81 49 Q 83 44 87 44"
            fill={`url(#glass_${safeId})`}
            stroke="#475569"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <ellipse cx="58" cy="44" rx="29" ry="3.6" fill="#F8FAFC" stroke="#475569" strokeWidth="1.6" />
          <line x1="42" y1="54" x2="42" y2="128" stroke="#FFFFFF" strokeWidth="3" opacity="0.65" strokeLinecap="round" />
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

  // 5) ỐNG NGHIỆM CHUẨN (giữ nguyên toàn bộ khối 9, 11, 12; dùng cùng nền tương phản cho mọi ống trong bài có AgCl)
  const liquidColor = reacted ? (v.liquid || '#EEF6FB') : (v.initialLiquid || '#E2E8F0');
  const needsDarkBackdrop = Boolean(uniformBackdrop || (v.darkBackdrop && reacted && v.precip));

  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 100 172" className="w-24 sm:w-28 h-auto" role="img" aria-label={ariaLabel}>
        <defs>
          <clipPath id={`clip_${safeId}`}>
            <path d="M 27 36 L 27 132 A 23 23 0 0 0 73 132 L 73 36 Z" />
          </clipPath>
          <linearGradient id={`glass_${safeId}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.68" />
            <stop offset="28%" stopColor="#FFFFFF" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#CBD5E1" stopOpacity="0.22" />
          </linearGradient>
        </defs>

        {/* Nền tương phản chung sau tất cả các ống trong thí nghiệm có kết tủa trắng AgCl để không lộ đáp án mà vẫn nhìn rõ ↓ trắng */}
        {needsDarkBackdrop && (
          <rect
            data-testid={`dark-backdrop-${safeId}`}
            x="14"
            y="84"
            width="72"
            height="76"
            rx="14"
            fill="#CBD5E1"
            opacity="0.58"
          />
        )}

        {/* Pipet nhỏ giọt thuốc thử phía trên khi đã thực hiện phản ứng */}
        {reacted && (
          <g>
            <path d="M 45 4 L 55 4 L 52 22 L 48 22 Z" fill="#E2E8F0" stroke="#64748B" strokeWidth="1.3" />
            <circle cx="50" cy="29" r="3" fill="#38BDF8" />
          </g>
        )}

        {/* Chất lỏng, tráng bạc, kết tủa hạt lắng đáy & bọt khí */}
        <g clipPath={`url(#clip_${safeId})`}>
          <path
            d="M 25 82 Q 50 88 75 82 L 75 160 L 25 160 Z"
            fill={liquidColor}
            opacity={reacted ? 0.9 : 0.45}
          />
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
                d="M 25 128 Q 50 121 75 128 L 75 160 L 25 160 Z"
                fill={v.precip}
                stroke={v.precipBorder || '#94A3B8'}
                strokeWidth={v.precipBorder ? '2' : '1.2'}
              />
              <circle cx="40" cy="137" r="2.6" fill={v.precipBorder || '#94A3B8'} opacity="0.4" />
              <circle cx="56" cy="141" r="2.8" fill={v.precipBorder || '#94A3B8'} opacity="0.4" />
              <circle cx="48" cy="133" r="2.1" fill={v.precipBorder || '#94A3B8'} opacity="0.35" />
            </>
          )}
          {reacted && v.gas && (
            <g fill="#FFFFFF" stroke="#0284C7" strokeWidth="1.1">
              <circle cx="42" cy="118" r="3.6" />
              <circle cx="57" cy="106" r="4" />
              <circle cx="46" cy="93" r="3.2" />
              <circle cx="58" cy="70" r="2.8" />
              <circle cx="44" cy="56" r="2.5" />
            </g>
          )}
        </g>

        {/* Thân ống nghiệm thủy tinh có vành miệng loe nhẹ + ánh phản chiếu */}
        <path
          d="M 21 34 Q 25 34 27 39 L 27 132 A 23 23 0 0 0 73 132 L 73 39 Q 75 34 79 34"
          fill={`url(#glass_${safeId})`}
          stroke="#475569"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <ellipse cx="50" cy="34" rx="29" ry="3.6" fill="#F8FAFC" stroke="#475569" strokeWidth="1.6" />
        <line x1="34" y1="45" x2="34" y2="128" stroke="#FFFFFF" strokeWidth="3" opacity="0.65" strokeLinecap="round" />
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
  const reducedMotion = usePrefersReducedMotion();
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

  useEffect(() => {
    setTimerRunning(!isTheoryTab);
    onTheoryViewChange?.(isTheoryTab);
    return () => onTheoryViewChange?.(false);
  }, [isTheoryTab, setTimerRunning, onTheoryViewChange]);

  const filterKey = useMemo(() => filteredItems.map((it) => it.id).join('|'), [filteredItems]);
  useEffect(() => {
    setIdx(0);
    setPickedReagent('');
    setPhenomMap({});
    setReacted(false);
    setResult(null);
    setBlindDropped(false);
    setBlindDropMsg('');
    setBlindGuesses({});
    setBlindChecked(false);
  }, [filterKey]);

  const safeIdx = filteredItems.length > 0 ? Math.min(idx, filteredItems.length - 1) : 0;
  const lab = filteredItems[safeIdx];

  const supportsBlindMode = Boolean(
    lab && lab.grade === 10 && lab.id !== 'lab_10_12' && Array.isArray(lab.tubes) && lab.tubes.length >= 2,
  );
  const effectiveLabMode = supportsBlindMode ? labMode : 'learn';

  // Khởi tạo thứ tự xáo ngẫu nhiên khi đổi bài hoặc chuyển sang Lọ mất nhãn
  useEffect(() => {
    if (!lab) return;
    if (!supportsBlindMode && labMode === 'blind') {
      setLabMode('learn');
    }
    setBlindOrder(shuffleIndices(lab.tubes?.length || 0));
    setBlindDropped(false);
    setBlindDropMsg('');
    setBlindGuesses({});
    setBlindChecked(false);
  }, [lab?.id, supportsBlindMode]);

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
    setPickedReagent('');
    setPhenomMap({});
    setReacted(false);
    setResult(null);
    setBlindDropped(false);
    setBlindDropMsg('');
    setBlindGuesses({});
    setBlindChecked(false);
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
      return setResult({ ok: false, msg: 'Bước 1: Hãy chọn 1 thuốc thử phù hợp trước!' });
    }
    if (pickedReagent !== lab.correctReagent) {
      playSound('wrong', soundEnabled); onScore(0, false, { id: lab.id, topic: lab.title, title: lab.title });
      return setResult({ ok: false, msg: `Thuốc thử "${pickedReagent}" chưa phân biệt rõ ràng các ống nghiệm này. Hãy chọn thuốc thử khác!` });
    }
    const allChosen = lab.tubes.every(t => phenomMap[t.substance]);
    if (!allChosen) {
      playSound('wrong', soundEnabled);
      return setResult({ ok: false, msg: 'Bước 2: Bạn đã chọn đúng thuốc thử! Hãy ghép đủ hiện tượng cho tất cả các ống nghiệm.' });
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
        onScore(20, true, { id: lab.id, topic: lab.title, title: lab.title });
      }
      setResult({
        ok: true,
        msg: `Thí nghiệm thành công rực rỡ! Dùng "${lab.correctReagent}" phân biệt hoàn toàn chính xác.${alreadyScored ? formatAlreadyScoredNote() : formatPointsSuffix(20)}`,
      });
    } else {
      playSound('wrong', soundEnabled); onScore(0, false, { id: lab.id, topic: lab.title, title: lab.title });
      setResult({ ok: false, msg: 'Đúng thuốc thử nhưng có ống nghiệm ghép sai hiện tượng — quan sát hình ảnh phản ứng trên ống nghiệm và sửa lại!' });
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
      setResult({ ok: false, msg: 'Hãy chọn thuốc thử đúng và bấm "Nhỏ thuốc thử" để quan sát hiện tượng trước!' });
      return;
    }
    const allAssigned = blindTubes.every((slot) => Boolean(blindGuesses[slot.label]));
    if (!allAssigned) {
      playSound('wrong', soundEnabled);
      setResult({ ok: false, msg: 'Hãy chọn tên chất cho tất cả các ống mất nhãn trước khi kiểm tra!' });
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
        onScore(20, true, { id: lab.id, topic: lab.title, title: lab.title });
      }
      setResult({
        ok: true,
        msg: `Nhận biết chính xác toàn bộ các lọ mất nhãn!${alreadyScored ? formatAlreadyScoredNote() : formatPointsSuffix(20)}`,
      });
    } else {
      playSound('wrong', soundEnabled);
      onScore(0, false, { id: lab.id, topic: lab.title, title: lab.title });
      setResult({
        ok: false,
        msg: 'Có ống gọi sai tên chất — đối chiếu lại hiện tượng quan sát và tên chất thực tế bên trên.',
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

  const studentTheory = renderStudentTheoryDrawer({
    state: studentTheoryState,
    soundEnabled,
    tabs: showHalogenCh7Tab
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

  return (
    <div className="space-y-4">
      {/* Thanh chuyển tab chính (ẩn ở màn hình học sinh tối giản; Lý thuyết/Bẫy gom vào nút "Lý thuyết") */}
      {showHalogenCh7Tab && !isStudentView && (
        <div
          data-testid="lab-subtab-bar"
          className="w-full bg-[#1B263B] rounded-2xl p-2 flex flex-wrap items-center gap-2 shadow-xs"
        >
          <button
            type="button"
            data-testid="ch7-theory-toggle-btn"
            onClick={() => { setSectionTab('halogen_theory'); playSound('click', soundEnabled); }}
            className={`px-3 py-1.5 rounded-xl text-[13px] font-bold cursor-pointer flex items-center gap-1.5 transition ${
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
            className={`px-3 py-1.5 rounded-xl text-[13px] font-bold cursor-pointer flex items-center gap-1.5 transition ${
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
            className={`px-3 py-1.5 rounded-xl text-[13px] font-bold cursor-pointer flex items-center gap-1.5 transition ${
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
            className={`px-3 py-1.5 rounded-xl text-[13px] font-bold cursor-pointer flex items-center gap-1.5 transition ${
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
            className={`px-3 py-1.5 rounded-xl text-[13px] font-bold cursor-pointer flex items-center gap-1.5 transition ${
              sectionTab === 'halogen_ch7'
                ? 'bg-sky-300 text-[#1B263B]'
                : 'bg-white/15 text-slate-200 hover:bg-white/25'
            }`}
          >
            🧪 Mô phỏng 3 Trạm
          </button>
          <button
            type="button"
            data-testid="lab-tab-classic"
            onClick={() => { setSectionTab('classic'); playSound('click', soundEnabled); }}
            className={`px-3 py-1.5 rounded-xl text-[13px] font-bold cursor-pointer flex items-center gap-1.5 transition ${
              sectionTab === 'classic'
                ? 'bg-[#C93C1B] text-white'
                : 'bg-white/15 text-slate-200 hover:bg-white/25'
            }`}
          >
            <FlaskConical className="w-3.5 h-3.5" /> Ống nghiệm nhận biết ({filteredItems.length})
          </button>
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
                  ? lab.title
                  : 'Chọn bài học'
          }
          timer={timer} score={localScore} streak={globalStreak}
          selector={
            sectionTab === 'classic' && filteredItems.length > 0 ? (
              <button
                type="button"
                onClick={() => jump((safeIdx + 1) % filteredItems.length)}
                className="bg-[#C93C1B] text-white text-[13px] font-bold px-3.5 py-2 rounded-xl cursor-pointer flex items-center gap-1"
              >
                Bài tiếp <ArrowRight className="w-4 h-4" />
              </button>
            ) : null
          }
        />
      )}

      {isStudentView && studentTheory?.panel}

      {!isStudentView && sectionTab === 'halogen_theory' && showHalogenCh7Tab ? (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <HalogenTheoryFourStep
            soundEnabled={soundEnabled}
            onGoStage={(stage) => setSectionTab(stage)}
          />
        </div>
      ) : !isStudentView && sectionTab === 'halogen_steps' && showHalogenCh7Tab ? (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <HalogenStepsPanel
            soundEnabled={soundEnabled}
            onGoStage={(stage) => setSectionTab(stage)}
          />
        </div>
      ) : !isStudentView && sectionTab === 'halogen_traps' && showHalogenCh7Tab ? (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <HalogenTrapsPanel
            soundEnabled={soundEnabled}
            onGoStage={(stage) => setSectionTab(stage)}
          />
        </div>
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
              />

              <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-xs space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-2.5">
                  <h3 className="chem-question-text flex-1 min-w-0">
                    <ChemText text={lab.prompt} />
                  </h3>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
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
                    Bước 1: Chọn thuốc thử tối ưu
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {lab.reagents.map((r) => (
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
                                {lab.phenomPool.map((ph, phIdx) => {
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
                      title={result.ok ? `✓ Đúng — ${result.msg}` : `✗ Sai — ${result.msg}`}
                    >
                      {(result.ok || (effectiveLabMode === 'blind' && blindChecked)) && (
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
                    {filteredItems.length > 1 && (
                      <StudentStickyActionBar isStudentView={isStudentView && Boolean(result?.ok)} className="flex justify-end">
                        <Button
                          variant={result.ok ? 'primary' : 'secondary'}
                          size="md"
                          data-testid="lab-next-btn"
                          onClick={() => jump((safeIdx + 1) % filteredItems.length)}
                          rightIcon={<ArrowRight className="w-4 h-4" />}
                          className={isStudentView ? 'w-full sm:w-auto' : ''}
                        >
                          Câu tiếp
                        </Button>
                      </StudentStickyActionBar>
                    )}
                  </div>
                )}
              </div>
            </>
          )}

          <QuickGuideCard steps={[
            'Bước 1 chọn thuốc thử duy nhất phân biệt được cả 2–3 ống nghiệm, Bước 2 bấm chọn thẻ hiện tượng tương ứng bên dưới từng ống nghiệm.',
            'Chuyển sang chế độ "Lọ mất nhãn" để tự thử nghiệm với các lọ X, Y, Z (không lộ tên chất trước khi kiểm tra).',
            'Mẹo Chương 7 Halogen: nhớ AgF tan — AgCl trắng — AgBr vàng nhạt — AgI vàng đậm; dùng nước Cl₂ + Hexane (tầng nâu đỏ Br₂ vs tầng tím I₂) khi không có AgNO₃, và Cl₂ khô không tẩy giấy khô.'
          ]} />
        </>
      )}
    </div>
  );
}
