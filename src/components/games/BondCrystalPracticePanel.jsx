import React, { useMemo, useState } from 'react';
import {
  Check,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Eye,
  AlertTriangle,
  Zap,
  Sparkles,
} from '../Icons';
import { Card, Button, Chip } from '../shared/UiKit';
import {
  DELTA_CHI_ZONES,
  DELTA_CHI_PRESETS,
  DELTA_CHI_PIN_GROUPS,
  BOND_CLASSIFY_Z_GIVEN,
  BOND_CLASSIFY_10_ITEMS,
  POLARITY_RANK_DRILLS,
  CONTACT_AREA_QUICK_DUELS,
  REAL_LIFE_MATCH_PAIRS,
} from '../../data/hk1BasicCh3Data';
import { playSound } from '../../utils/helpers';
import { useIsNarrowViewport } from '../../utils/useIsNarrowViewport';
import { AtomBall, BondStick, ChemSvgLabel, ElectronDot, useSvgUid } from '../shared/ChemSvgPrimitives';
import { CHEM_INK } from '../../config/chemVisualPalette';

const MAX_DELTA_CHI = 3.2;

/**
 * Sân khấu SVG mô phỏng sống liên kết A–B theo giá trị Δχ hiện tại
 */
function DeltaChiLiveStageSvg({ deltaChi }) {
  const isNarrow = useIsNarrowViewport();
  const gradId = useSvgUid('dchi');
  const isNonPolar = deltaChi < 0.4;
  const isIonic = deltaChi >= 1.7;
  // Tỉ lệ lệch trong vùng CHT phân cực [0.4 -> 1.7]
  const polarRatio = isNonPolar ? 0 : isIonic ? 1 : Math.min(1, Math.max(0, (deltaChi - 0.4) / 1.3));
  const w = isNarrow ? 340 : 460;
  const h = isNarrow ? 150 : 128;
  const midX = w / 2;
  const ax = isNarrow ? 82 : 152;
  const bx = isNarrow ? 258 : 308;
  const pairX = midX + polarRatio * (isNarrow ? 38 : 34);

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      data-testid="delta-chi-live-stage"
      className="w-full h-auto bg-white rounded-xl border border-slate-200 select-none"
      role="img"
      aria-label={`Mô phỏng liên kết theo Δχ = ${deltaChi}`}
      fontFamily="Inter, system-ui, sans-serif"
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#DBEAFE" />
          <stop offset={`${Math.round(50 - polarRatio * 18)}%`} stopColor="#E0E7FF" />
          <stop offset="100%" stopColor="#FECACA" />
        </linearGradient>
      </defs>

      {isIonic ? (
        <g>
          <AtomBall x={ax} y={64} r={22} element="Na" label="[A]⁺" fontSize={14} />

          <polyline
            points={`${ax + 32},64 ${midX - 24},54 ${midX - 8},74 ${midX + 8},54 ${midX + 24},72 ${bx - 42},64`}
            fill="none"
            stroke="#7C5CE0"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <ChemSvgLabel x={midX} y={34} size={14} weight={700} fill="#472F9C">
            Hút tĩnh điện ion
          </ChemSvgLabel>

          <circle cx={bx} cy="64" r="34" fill="#ECFDF5" stroke="#2B9348" strokeWidth="2" />
          <AtomBall x={bx} y={64} r={20} element="Cl" label="[B]⁻" fontSize={14} />
          {[
            [bx, 37, 5, 0],
            [bx, 91, 5, 0],
            [bx - 27, 64, 0, 5],
            [bx + 27, 64, 0, 5],
          ].map(([px, py, dx, dy], i) => (
            <g key={`lpB_${i}`}>
              <circle cx={px - dx} cy={py - dy} r="2.8" fill="#155C2A" />
              <circle cx={px + dx} cy={py + dy} r="2.8" fill="#155C2A" />
            </g>
          ))}

          <ChemSvgLabel x={midX} y={h - 14} size={isNarrow ? 14 : 13} weight={700} fill={CHEM_INK.la}>
            {isNarrow
              ? 'Δχ ≥ 1,7: Chuyển hẳn e → [A]⁺ và [B]⁻'
              : 'Δχ ≥ 1,7: Electron chuyển hẳn sang B → [A]⁺ và [B]⁻'}
          </ChemSvgLabel>
        </g>
      ) : (
        <g>
          {isNonPolar ? (
            <rect x={ax - 36} y="32" width={bx - ax + 72} height="60" rx="30" fill="#F1F5F9" stroke="#64748B" strokeWidth="2" />
          ) : (
            <ellipse
              cx={midX + polarRatio * 18}
              cy="62"
              rx={(bx - ax) / 2 + 40}
              ry="34"
              fill={`url(#${gradId})`}
              stroke={CHEM_INK.xanh}
              strokeWidth="2"
            />
          )}

          <BondStick x1={ax + 18} y1={62} x2={bx - 18} y2={62} width={5} />
          <AtomBall x={ax} y={62} r={18} element="H" label="A" fontSize={14} />
          {!isNonPolar && (
            <ChemSvgLabel x={ax} y={108} size={14} weight={800} fill={CHEM_INK.xanh}>
              δ⁺
            </ChemSvgLabel>
          )}

          <AtomBall x={bx} y={62} r={18} element="Cl" label="B" fontSize={14} />
          {!isNonPolar && (
            <ChemSvgLabel x={bx} y={108} size={14} weight={800} fill={CHEM_INK.cam}>
              δ⁻
            </ChemSvgLabel>
          )}

          <ElectronDot x={pairX} y={55} r={4.2} fill={isNonPolar ? CHEM_INK.navy : CHEM_INK.cam} />
          <ElectronDot x={pairX} y={69} r={4.2} fill={isNonPolar ? CHEM_INK.navy : CHEM_INK.cam} />

          {!isNonPolar && (
            <g>
              <line
                x1={ax + 26}
                y1="20"
                x2={Math.round(ax + 54 + polarRatio * (bx - ax - 90))}
                y2="20"
                stroke={CHEM_INK.cam}
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <polygon
                points={`${Math.round(ax + 61 + polarRatio * (bx - ax - 90))},20 ${Math.round(ax + 51 + polarRatio * (bx - ax - 90))},15.5 ${Math.round(ax + 51 + polarRatio * (bx - ax - 90))},24.5`}
                fill={CHEM_INK.cam}
              />
            </g>
          )}

          <ChemSvgLabel x={midX} y={h - 12} size={isNarrow ? 14 : 13} weight={700} fill={isNonPolar ? CHEM_INK.navy : CHEM_INK.cam}>
            {isNonPolar
              ? (isNarrow ? '0 ≤ Δχ < 0,4: Cặp e ở chính giữa' : '0 ≤ Δχ < 0,4: Mây e cân đối · CHT KHÔNG phân cực')
              : (isNarrow ? '0,4 ≤ Δχ < 1,7: Cặp e lệch về B' : '0,4 ≤ Δχ < 1,7: Cặp e lệch về B (CHT phân cực)')}
          </ChemSvgLabel>
        </g>
      )}
    </svg>
  );
}

/**
 * Mini SVG minh họa diện tích tiếp xúc (đồng bộ tím-lam #4F46E5 với Tab Lý thuyết)
 */
function MiniVdwContactSvg({ activeDuelId, onSelectDuel }) {
  const isC4 = activeDuelId === 'ca_c4';
  const straightLabel = isC4 ? 'Butane (−0,5 °C)' : 'Pentane (36,1 °C)';
  const branchLabel = isC4 ? 'Isobutane (−11,7 °C)' : 'Neopentane (9,5 °C)';

  return (
    <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-2.5 space-y-2" data-testid="mini-vdw-contact-svg">
      <div className="flex flex-wrap items-center justify-between gap-1.5">
        <span className="text-xs font-bold text-[#1B263B]">Hình trực quan tiếp xúc van der Waals:</span>
        <div className="flex gap-1">
          {[
            { id: 'ca_c5', label: 'C₅H₁₂ (Pentane)' },
            { id: 'ca_c4', label: 'C₄H₁₀ (Butane)' },
          ].map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => onSelectDuel(b.id)}
              className={`px-2 py-0.5 rounded-md border text-[11px] font-bold cursor-pointer transition ${
                activeDuelId === b.id
                  ? 'bg-[#4F46E5] text-white border-[#4F46E5]'
                  : 'bg-white text-slate-700 border-slate-200'
              }`}
            >
              {b.label}
            </button>
          ))}
        </div>
      </div>

      <svg viewBox="0 0 380 120" className="w-full h-auto bg-white rounded-lg border border-indigo-200 select-none">
        {/* Trái: Mạch thẳng - 2 vỏ viên nang dài + 5 tia tím-lam */}
        <text x="95" y="16" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#4338CA">
          {straightLabel}
        </text>
        <rect x="24" y="44" width="142" height="28" rx="8" fill="#E0E7FF" fillOpacity="0.6" />
        <rect x="20" y="24" width="150" height="22" rx="11" fill="#EEF2FF" stroke="#4F46E5" strokeWidth="1.6" />
        <rect x="20" y="70" width="150" height="22" rx="11" fill="#EEF2FF" stroke="#4F46E5" strokeWidth="1.6" />
        {[38, 66, 95, 124, 152].map((xp, idx) => (
          <path
            key={idx}
            d={`M ${xp} 48 Q ${xp - 3} 54 ${xp + 2} 59 T ${xp} 68`}
            fill="none"
            stroke="#4F46E5"
            strokeWidth="2"
            strokeDasharray="2.5 1.8"
          />
        ))}
        <text x="95" y="109" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4338CA">
          Tiếp xúc rộng · vdW mạnh · t°s cao hơn
        </text>

        <line x1="190" y1="10" x2="190" y2="112" stroke="#E2E8F0" strokeWidth="1.4" strokeDasharray="3 3" />

        {/* Phải: Mạch nhánh - 2 cầu tròn chạm hẹp + 2 tia tím-lam */}
        <text x="285" y="16" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#64748B">
          {branchLabel}
        </text>
        <circle cx="242" cy="58" r="26" fill="#EEF2FF" stroke="#6366F1" strokeWidth="1.6" strokeDasharray="3 2" />
        <text x="242" y="61" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#1B263B">Nhánh</text>
        <circle cx="328" cy="58" r="26" fill="#EEF2FF" stroke="#6366F1" strokeWidth="1.6" strokeDasharray="3 2" />
        <text x="328" y="61" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#1B263B">Nhánh</text>
        <path d="M 271 50 Q 278 46 285 50 T 299 50" fill="none" stroke="#6366F1" strokeWidth="2" />
        <path d="M 271 66 Q 278 62 285 66 T 299 66" fill="none" stroke="#6366F1" strokeWidth="2" />
        <text x="285" y="109" textAnchor="middle" fontSize="9" fontWeight="700" fill="#475569">
          Tiếp xúc hẹp · vdW yếu · t°s thấp hơn
        </text>
      </svg>
    </div>
  );
}

function getDeltaChiZone(val) {
  if (val < 0.4) return DELTA_CHI_ZONES[0];
  if (val < 1.7) return DELTA_CHI_ZONES[1];
  return DELTA_CHI_ZONES[2];
}

function formatViDecimal(num) {
  return Number(num).toFixed(2).replace('.', ',');
}

function trimCoordLine(x1, y1, x2, y2, r1, r2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const d = Math.hypot(dx, dy) || 1;
  const ux = dx / d;
  const uy = dy / d;
  return {
    x1: x1 + ux * r1,
    y1: y1 + uy * r1,
    x2: x2 - ux * r2,
    y2: y2 - uy * r2,
  };
}

// Vị trí 6 ion Cl⁻ (r = 181 pm → 24px) bao quanh 1 ion Na⁺ trung tâm (r = 102 pm → 14px) theo bát diện đều có chiều sâu trước/sau rõ
const NACL_NEIGHBORS = [
  { id: 6, label: '6', x: 256, y: 74, r: 20, role: 'Sau', opacity: 0.62, depth: 'back' },
  { id: 1, label: '1', x: 100, y: 120, r: 24, role: 'Trái', opacity: 1, depth: 'mid' },
  { id: 2, label: '2', x: 300, y: 120, r: 24, role: 'Phải', opacity: 1, depth: 'mid' },
  { id: 3, label: '3', x: 200, y: 36, r: 24, role: 'Trên', opacity: 1, depth: 'mid' },
  { id: 4, label: '4', x: 200, y: 204, r: 24, role: 'Dưới', opacity: 1, depth: 'mid' },
  { id: 5, label: '5', x: 146, y: 164, r: 26, role: 'Trước', opacity: 1, depth: 'front' },
];

/**
 * Mục 6 — Tab 4: 🧱 Ion · Tinh thể · Thực tế
 * Gồm 3 khối: (1) Thanh trượt Δχ + Phân loại 10 chất + 2 bài xếp hạng phân cực;
 * (2) Nút gạt 2 trạng thái NaCl (phối trí 6) + Thẻ đối chiếu 1 chạm Diện tích tiếp xúc;
 * (3) Nối 4 cặp Hiện tượng thực tế ↔ Bản chất (Kéo–Thả & Tap-to-Match).
 */
export default function BondCrystalPracticePanel({
  soundEnabled = true,
  teacherMode = false,
  onAwardPoints,
}) {
  // Khối 1A: Thanh kéo Δχ & ghim nhiều chất đồng thời
  const [deltaChi, setDeltaChi] = useState(0.96);
  const [pinnedFormulas, setPinnedFormulas] = useState(['CH₄', 'NH₃', 'HCl', 'H₂O']);

  // Khối 1B: Sàng lọc 10 chất
  const [classifyAnswers, setClassifyAnswers] = useState({});
  const [classifyCheck, setClassifyCheck] = useState(null);

  // Khối 1C: 2 bài xếp hạng phân cực
  const [rankOrders, setRankOrders] = useState({ rank_hx: [], rank_delta_chi: [] });
  const [rankChecks, setRankChecks] = useState({});

  // Khối 2A: Tinh thể NaCl 2 trạng thái
  const [naclState, setNaclState] = useState('solid'); // 'solid' | 'molten'

  // Khối 2B: Thẻ đối chiếu 1 chạm Diện tích tiếp xúc + đồng bộ mini SVG
  const [duelPicks, setDuelPicks] = useState({});
  const [activeCaDuelId, setActiveCaDuelId] = useState('ca_c5');

  // Khối 3: Ghép 4 cặp Hiện tượng thực tế ↔ Bản chất
  // Order cố định xen kẽ để không thẳng hàng 1-1
  const essenceOptions = useMemo(
    () => [
      REAL_LIFE_MATCH_PAIRS[2], // N2
      REAL_LIFE_MATCH_PAIRS[0], // Gecko
      REAL_LIFE_MATCH_PAIRS[3], // Noble gas
      REAL_LIFE_MATCH_PAIRS[1], // Ice
    ],
    [],
  );
  const [matchAssignments, setMatchAssignments] = useState({}); // { [phenId]: essenceId }
  const [pickedEssenceId, setPickedEssenceId] = useState(null);
  const [dragEssenceId, setDragEssenceId] = useState(null);
  const [matchCheck, setMatchCheck] = useState(null);

  const activeZone = getDeltaChiZone(deltaChi);

  const handleClassifyPick = (itemId, group) => {
    setClassifyAnswers((prev) => ({ ...prev, [itemId]: group }));
    setClassifyCheck(null);
    playSound('click', soundEnabled);
  };

  const handleCheckClassify = () => {
    const answeredCount = BOND_CLASSIFY_10_ITEMS.filter((it) => Boolean(classifyAnswers[it.id])).length;
    if (answeredCount < BOND_CLASSIFY_10_ITEMS.length) {
      playSound('wrong', soundEnabled);
      setClassifyCheck({
        ok: false,
        incomplete: true,
        msg: `Hãy phân loại đủ cả 10 chất (mới chọn ${answeredCount}/10).`,
      });
      return;
    }

    const wrongItems = BOND_CLASSIFY_10_ITEMS.filter((it) => classifyAnswers[it.id] !== it.group);
    if (wrongItems.length === 0) {
      playSound('correct', soundEnabled);
      setClassifyCheck({
        ok: true,
        msg: 'Chính xác 10/10! Nhớ kỹ: NaOH và NH₄Cl có CẢ liên kết ion lẫn liên kết cộng hóa trị; HCl là CHT phân cực.',
      });
      onAwardPoints?.(
        { id: 'hk1_ion_classify_10', title: 'Phân loại 10 chất Δχ & Ion/CHT' },
        20,
      );
    } else {
      playSound('wrong', soundEnabled);
      const first = wrongItems[0];
      setClassifyCheck({
        ok: false,
        msg: `Đúng ${10 - wrongItems.length}/10 chất. Xem lại ${first.formula}: ${first.detail}`,
      });
    }
  };

  const handleTeacherSolveClassify = () => {
    if (!teacherMode) return;
    const filled = {};
    BOND_CLASSIFY_10_ITEMS.forEach((it) => {
      filled[it.id] = it.group;
    });
    setClassifyAnswers(filled);
    setClassifyCheck({
      ok: true,
      msg: 'Đáp án mẫu (GV): Nhóm Có LK ion gồm CaO, KCl, Na₂O, Al₂O₃, NaOH*, NH₄Cl* (*có cả CHT). Nhóm Chỉ CHT gồm PH₃, CH₄, HCl, N₂.',
    });
    playSound('snap', soundEnabled);
  };

  const handleRankTapChip = (drillId, chip) => {
    setRankOrders((prev) => {
      const cur = prev[drillId] || [];
      const next = cur.includes(chip) ? cur.filter((c) => c !== chip) : [...cur, chip];
      return { ...prev, [drillId]: next };
    });
    setRankChecks((prev) => ({ ...prev, [drillId]: null }));
    playSound('click', soundEnabled);
  };

  const handleCheckRank = (drill) => {
    const picked = rankOrders[drill.id] || [];
    if (picked.length < drill.answer.length) {
      playSound('wrong', soundEnabled);
      setRankChecks((prev) => ({
        ...prev,
        [drill.id]: { ok: false, incomplete: true, msg: 'Hãy bấm chọn đủ các chất theo thứ tự giảm dần!' },
      }));
      return;
    }
    const isRight = drill.answer.every((ansVal, idx) => picked[idx] === ansVal);
    if (isRight) {
      playSound('correct', soundEnabled);
      setRankChecks((prev) => ({ ...prev, [drill.id]: { ok: true, msg: `Chính xác! ${drill.explain}` } }));
      onAwardPoints?.(
        { id: `hk1_${drill.id}`, title: `Xếp hạng độ phân cực · ${drill.title}` },
        10,
      );
    } else {
      playSound('wrong', soundEnabled);
      setRankChecks((prev) => ({
        ...prev,
        [drill.id]: { ok: false, msg: `Chưa đúng. Thứ tự chuẩn: ${drill.answer.join(' > ')}. ${drill.explain}` },
      }));
    }
  };

  const assignEssenceToPhen = (phenId, essId) => {
    if (!phenId || !essId) return;
    setMatchAssignments((prev) => {
      const next = { ...prev };
      for (const k of Object.keys(next)) {
        if (next[k] === essId) delete next[k];
      }
      next[phenId] = essId;
      return next;
    });
    setPickedEssenceId(null);
    setDragEssenceId(null);
    setMatchCheck(null);
    playSound('click', soundEnabled);
  };

  const handleCheckRealLifeMatch = () => {
    const filledCount = REAL_LIFE_MATCH_PAIRS.filter((p) => Boolean(matchAssignments[p.id])).length;
    if (filledCount < REAL_LIFE_MATCH_PAIRS.length) {
      playSound('wrong', soundEnabled);
      setMatchCheck({
        ok: false,
        incomplete: true,
        msg: `Hãy ghép đủ 4 cặp Hiện tượng ↔ Bản chất (đã ghép ${filledCount}/4).`,
      });
      return;
    }
    const rightCount = REAL_LIFE_MATCH_PAIRS.filter((p) => matchAssignments[p.id] === p.id).length;
    if (rightCount === REAL_LIFE_MATCH_PAIRS.length) {
      playSound('correct', soundEnabled);
      setMatchCheck({
        ok: true,
        msg: 'Tuyệt vời! Bạn đã giải thích chính xác cả 4 hiện tượng thực tế theo bản chất liên kết.',
      });
      onAwardPoints?.(
        { id: 'hk1_reallife_match_4', title: 'Nối 4 cặp Thực tế ↔ Bản chất' },
        15,
      );
    } else {
      playSound('wrong', soundEnabled);
      setMatchCheck({
        ok: false,
        msg: `Đúng ${rightCount}/4 cặp. Hãy rà kỹ từng hiện tượng: Tắc kè (diện tích tiếp xúc vdW), Nước đá (mạng rỗng LK H), N₂ (vdW yếu + N≡N bền), Khí hiếm (số e tăng).`,
      });
    }
  };

  const handleTeacherSolveRealLife = () => {
    if (!teacherMode) return;
    const filled = {};
    REAL_LIFE_MATCH_PAIRS.forEach((p) => {
      filled[p.id] = p.id;
    });
    setMatchAssignments(filled);
    setPickedEssenceId(null);
    setMatchCheck({
      ok: true,
      msg: 'Đáp án mẫu (GV): Đã nối chuẩn cả 4 cặp Hiện tượng thực tế ↔ Bản chất Hóa học.',
    });
    playSound('snap', soundEnabled);
  };

  const usedEssenceIds = new Set(Object.values(matchAssignments).filter(Boolean));

  return (
    <div className="space-y-4 box-border" data-testid="bond-crystal-practice-panel">
      {/* KHỐI 1: THANH TRƯỢT Δχ + SÀNG LỌC 10 CHẤT + 2 BÀI XẾP HẠNG PHÂN CỰC */}
      <Card padding="md" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <Chip tone="hint">Thang hiệu độ âm điện Δχ</Chip>
            <h3 className="text-sm sm:text-base font-bold text-[#1B263B]">
              Thanh trượt Δχ, Phân loại 10 chất &amp; Xếp hạng độ phân cực liên kết
            </h3>
          </div>
          <Chip tone="navy" className="font-mono tabular-nums">
            Δχ = {formatViDecimal(deltaChi)}
          </Chip>
        </div>

        {/* Thanh trượt tương tác Δχ chuẩn tỉ lệ 0 -> 3,2 + Sân khấu A–B + Ghim nhiều chất */}
        <div className="rounded-2xl border border-slate-200 bg-[#F4F6F9] p-3.5 space-y-3">
          {/* Sân khấu A–B chạy sống theo Δχ */}
          <DeltaChiLiveStageSvg deltaChi={deltaChi} />

          {/* Thước màu tỉ lệ thực: 0 -> 0,4 (12,5%) | 0,4 -> 1,7 (40,625%) | 1,7 -> 3,2 (46,875%) */}
          <div className="space-y-1.5 pt-1">
            {/* Hàng ghim nhiều chất đồng thời trên thước */}
            {pinnedFormulas.length > 0 && (
              <div className="relative h-11 w-full select-none" data-testid="delta-chi-pins-track">
                {[...DELTA_CHI_PRESETS]
                  .filter((p) => pinnedFormulas.includes(p.formula))
                  .sort((a, b) => a.val - b.val)
                  .map((p, idx) => {
                    const pct = Math.min(97, Math.max(3, (p.val / MAX_DELTA_CHI) * 100));
                    const isTopTier = idx % 2 === 0;
                    return (
                      <div
                        key={p.formula}
                        style={{ left: `${pct}%` }}
                        className="absolute -translate-x-1/2 flex flex-col items-center"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setDeltaChi(p.val);
                            playSound('click', soundEnabled);
                          }}
                          style={{ marginTop: isTopTier ? '0px' : '18px' }}
                          className={`px-1.5 py-0.5 rounded-md border text-[10.5px] font-mono font-bold whitespace-nowrap cursor-pointer shadow-2xs transition ${
                            Math.abs(deltaChi - p.val) < 0.01
                              ? 'bg-[#E84A27] text-white border-[#E84A27] z-20'
                              : 'bg-white text-[#1B263B] border-slate-300 hover:border-[#E84A27] z-10'
                          }`}
                        >
                          {p.formula} {formatViDecimal(p.val)}
                        </button>
                        <span className="w-0.5 h-2 bg-slate-400" />
                      </div>
                    );
                  })}
              </div>
            )}

            {/* Dải thước 3 đoạn đúng tỉ lệ */}
            <div className="relative w-full h-5 rounded-full overflow-hidden flex border border-slate-300 text-[10px] font-bold">
              <div
                style={{ width: '12.5%' }}
                className="bg-slate-200 text-slate-800 flex items-center justify-center truncate px-0.5 border-r border-slate-400"
                title="CHT KHÔNG phân cực (0 ≤ Δχ < 0,4)"
              >
                0–0,4
              </div>
              <div
                style={{ width: '40.625%' }}
                className="bg-amber-200 text-amber-950 flex items-center justify-center truncate px-1 border-r border-amber-500"
                title="CHT phân cực (0,4 ≤ Δχ < 1,7)"
              >
                CHT phân cực
              </div>
              <div
                style={{ width: '46.875%' }}
                className="bg-emerald-200 text-emerald-950 flex items-center justify-center truncate px-1"
                title="Liên kết ion (Δχ ≥ 1,7)"
              >
                Liên kết ion (Δχ ≥ 1,7)
              </div>
            </div>

            <input
              type="range"
              min="0"
              max={MAX_DELTA_CHI}
              step="0.01"
              value={deltaChi}
              onChange={(e) => setDeltaChi(parseFloat(e.target.value))}
              aria-label="Thanh trượt hiệu độ âm điện Δχ"
              data-testid="delta-chi-slider"
              className="w-full accent-[#E84A27] cursor-pointer"
            />

            {/* Mốc đứng chuẩn tỉ lệ 0 | 0,4 | 1,7 | 3,2 */}
            <div className="relative h-5 w-full text-[11px] font-mono font-bold text-slate-700">
              <span className="absolute left-0">0</span>
              <span style={{ left: '12.5%' }} className="absolute -translate-x-1/2 text-[#1B263B]">
                │0,4
              </span>
              <span style={{ left: '53.125%' }} className="absolute -translate-x-1/2 text-[#E84A27]">
                │1,7
              </span>
              <span className="absolute right-0">3,2</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
            <span className="text-xs sm:text-sm font-bold text-[#1B263B]" data-testid="delta-chi-zone-label">
              {activeZone.label}
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-semibold text-slate-600">Ghim nhiều chất:</span>
              {DELTA_CHI_PIN_GROUPS.map((grp) => (
                <button
                  key={grp.id}
                  type="button"
                  data-testid={`pin-group-${grp.id}`}
                  onClick={() => {
                    setPinnedFormulas(grp.formulas);
                    const lastPreset = DELTA_CHI_PRESETS.find((x) => x.formula === grp.formulas[grp.formulas.length - 1]);
                    if (lastPreset) setDeltaChi(lastPreset.val);
                    playSound('click', soundEnabled);
                  }}
                  className="px-2 py-0.5 rounded-lg border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-[11px] font-bold text-indigo-900 cursor-pointer transition"
                >
                  {grp.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-semibold text-slate-600 mr-1">Thử &amp; Bấm ghim (2–4 chất):</span>
            {DELTA_CHI_PRESETS.map((p) => {
              const isPinned = pinnedFormulas.includes(p.formula);
              return (
                <button
                  key={p.formula}
                  type="button"
                  onClick={() => {
                    setDeltaChi(p.val);
                    setPinnedFormulas((prev) =>
                      prev.includes(p.formula)
                        ? prev.length > 1
                          ? prev.filter((x) => x !== p.formula)
                          : prev
                        : prev.length >= 4
                        ? [...prev.slice(1), p.formula]
                        : [...prev, p.formula],
                    );
                    playSound('click', soundEnabled);
                  }}
                  className={`px-2 py-1 rounded-lg border text-xs font-mono font-bold cursor-pointer transition ${
                    Math.abs(deltaChi - p.val) < 0.005
                      ? 'bg-[#E84A27] text-white border-[#E84A27]'
                      : isPinned
                      ? 'bg-[#1B263B] text-white border-[#1B263B]'
                      : 'bg-white text-[#1B263B] border-slate-200 hover:border-[#E84A27]'
                  }`}
                >
                  {isPinned ? '📌 ' : ''}
                  {p.formula} ({formatViDecimal(p.val)})
                </button>
              );
            })}
          </div>
        </div>

        {/* Sàng lọc nhanh 10 chất: Có LK ion vs Chỉ CHT */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs sm:text-sm font-bold text-[#1B263B]">
              Bài tập 1: Phân loại nhanh 10 chất tiêu biểu (bấm chọn Có LK Ion hay Chỉ có CHT)
            </div>
            <span className="text-xs text-slate-600 font-semibold">
              Lưu ý: Có chất chứa ĐỒNG THỜI cả ion &amp; CHT!
            </span>
          </div>

          <div
            data-testid="classify-10-z-banner"
            className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-[#1B263B] font-semibold flex flex-wrap items-center gap-1.5"
          >
            <span className="font-bold text-[#E84A27]">Cho số hiệu nguyên tử (Z):</span>
            <span className="font-mono text-slate-800">{BOND_CLASSIFY_Z_GIVEN}.</span>
          </div>

          <div
            className="grid gap-2.5 min-w-0 box-border"
            style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(165px, 1fr))' }}
          >
            {BOND_CLASSIFY_10_ITEMS.map((it) => {
              const picked = classifyAnswers[it.id];
              const isChecked = classifyCheck && !classifyCheck.incomplete;
              const isRight = isChecked && picked === it.group;
              const isWrong = isChecked && picked !== it.group;
              return (
                <div
                  key={it.id}
                  data-testid={`classify-card-${it.id}`}
                  className={`min-w-0 box-border rounded-xl border p-2.5 space-y-2 transition ${
                    isRight
                      ? 'bg-emerald-50/70 border-emerald-300'
                      : isWrong
                      ? 'bg-red-50/70 border-red-300'
                      : 'bg-white border-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-sm font-bold font-mono text-[#1B263B]">{it.formula}</span>
                    {picked === 'has_ionic' && it.hasBoth && (
                      <span
                        data-testid={`both-badge-${it.id}`}
                        className="px-1.5 py-0.5 rounded-md bg-amber-100 border border-amber-300 text-xs font-bold text-amber-900"
                      >
                        Ion + CHT
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      data-testid={`classify-btn-${it.id}-ionic`}
                      onClick={() => handleClassifyPick(it.id, 'has_ionic')}
                      className={`px-2 py-1 rounded-lg border text-xs font-semibold cursor-pointer transition ${
                        picked === 'has_ionic'
                          ? 'bg-[#E84A27] text-white border-[#E84A27]'
                          : 'bg-[#F4F6F9] text-[#1B263B] border-slate-200 hover:border-[#E84A27]'
                      }`}
                    >
                      Có LK Ion
                    </button>
                    <button
                      type="button"
                      data-testid={`classify-btn-${it.id}-cov`}
                      onClick={() => handleClassifyPick(it.id, 'covalent_only')}
                      className={`px-2 py-1 rounded-lg border text-xs font-semibold cursor-pointer transition ${
                        picked === 'covalent_only'
                          ? 'bg-[#1B263B] text-white border-[#1B263B]'
                          : 'bg-[#F4F6F9] text-[#1B263B] border-slate-200 hover:border-[#1B263B]'
                      }`}
                    >
                      Chỉ CHT
                    </button>
                  </div>

                  {picked === 'has_ionic' && it.hasBoth && (
                    <div className="text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-lg px-2 py-1 font-semibold">
                      ⚡ {it.detail}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              variant="primary"
              size="sm"
              data-testid="classify-10-check-btn"
              onClick={handleCheckClassify}
              leftIcon={<Check className="w-4 h-4" />}
            >
              Kiểm tra 10 chất
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setClassifyAnswers({});
                setClassifyCheck(null);
                playSound('click', soundEnabled);
              }}
              leftIcon={<RotateCcw className="w-4 h-4" />}
            >
              Làm lại
            </Button>
            {teacherMode && (
              <Button
                variant="amber"
                size="sm"
                data-testid="classify-10-solve-btn"
                onClick={handleTeacherSolveClassify}
                leftIcon={<Eye className="w-4 h-4" />}
              >
                Đáp án mẫu (GV)
              </Button>
            )}
          </div>

          {classifyCheck && (
            <div
              data-testid="classify-10-feedback"
              className={`rounded-xl border p-3 text-xs sm:text-sm flex items-start gap-2 font-semibold ${
                classifyCheck.incomplete
                  ? 'bg-amber-50 border-amber-200 text-amber-900'
                  : classifyCheck.ok
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-red-50 border-red-200 text-red-900'
              }`}
            >
              {classifyCheck.incomplete ? (
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              ) : classifyCheck.ok ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              )}
              <span>{classifyCheck.msg}</span>
            </div>
          )}
        </div>

        {/* 2 Bài xếp hạng độ phân cực liên kết */}
        <div
          className="grid gap-3 min-w-0 box-border pt-1"
          style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))' }}
        >
          {POLARITY_RANK_DRILLS.map((drill) => {
            const cur = rankOrders[drill.id] || [];
            const res = rankChecks[drill.id];
            return (
              <div
                key={drill.id}
                className="min-w-0 box-border rounded-xl border border-slate-200 bg-[#F4F6F9] p-3.5 space-y-2.5"
              >
                <div className="text-xs sm:text-sm font-bold text-[#1B263B]">{drill.title}</div>
                {drill.givenZ && (
                  <div
                    data-testid={`rank-z-${drill.id}`}
                    className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-white border border-slate-200 px-2 py-0.5 text-xs font-semibold text-[#1B263B]"
                  >
                    <span className="font-bold text-[#E84A27]">Cho Z:</span>
                    <span className="font-mono">{drill.givenZ}</span>
                  </div>
                )}
                <div className="text-xs text-slate-600">{drill.hint}</div>
                <div className="flex flex-wrap gap-1.5">
                  {drill.chips.map((chip) => {
                    const orderIdx = cur.indexOf(chip);
                    return (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => handleRankTapChip(drill.id, chip)}
                        className={`px-3 py-1.5 rounded-xl border text-xs font-bold font-mono cursor-pointer transition ${
                          orderIdx >= 0
                            ? 'bg-[#1B263B] text-white border-[#1B263B]'
                            : 'bg-white text-[#1B263B] border-slate-200 hover:border-[#E84A27]'
                        }`}
                      >
                        {orderIdx >= 0 ? `#${orderIdx + 1} ` : ''}
                        {chip}
                      </button>
                    );
                  })}
                </div>
                <div className="text-xs font-mono font-bold text-[#E84A27]">
                  Thứ tự đang xếp: {cur.length ? cur.join(' > ') : '(bấm từ mạnh nhất → yếu nhất)'}
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button variant="primary" size="sm" onClick={() => handleCheckRank(drill)}>
                    Kiểm tra
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setRankOrders((p) => ({ ...p, [drill.id]: [] }));
                      setRankChecks((p) => ({ ...p, [drill.id]: null }));
                      playSound('click', soundEnabled);
                    }}
                  >
                    Xóa
                  </Button>
                  {teacherMode && (
                    <Button
                      variant="amber"
                      size="sm"
                      onClick={() => {
                        setRankOrders((p) => ({ ...p, [drill.id]: [...drill.answer] }));
                        setRankChecks((p) => ({
                          ...p,
                          [drill.id]: { ok: true, msg: `Đáp án (GV): ${drill.explain}` },
                        }));
                        playSound('snap', soundEnabled);
                      }}
                    >
                      Đáp án (GV)
                    </Button>
                  )}
                </div>
                {res && (
                  <div
                    className={`rounded-xl border p-2.5 text-xs font-semibold ${
                      res.incomplete
                        ? 'bg-amber-50 border-amber-200 text-amber-900'
                        : res.ok
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : 'bg-red-50 border-red-200 text-red-900'
                    }`}
                  >
                    {res.msg}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Card>

      {/* KHỐI 2: TINH THỂ ION NaCl (2 TRẠNG THÁI) + THẺ ĐỐI CHIẾU 1 CHẠM DIỆN TÍCH TIẾP XÚC */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch min-w-0">
        {/* Cột Trái: Tinh thể NaCl 2 trạng thái */}
        <Card padding="md" className="lg:col-span-7 space-y-3 min-w-0 box-border flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm sm:text-base font-bold text-[#1B263B]">
                Mạng tinh thể Ion NaCl (Nút gạt 2 trạng thái &amp; Số phối trí 6)
              </h3>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  data-testid="nacl-solid-btn"
                  onClick={() => {
                    setNaclState('solid');
                    playSound('click', soundEnabled);
                  }}
                  className={`px-3 py-1 rounded-xl border text-xs font-bold cursor-pointer transition ${
                    naclState === 'solid'
                      ? 'bg-[#1B263B] text-white border-[#1B263B]'
                      : 'bg-[#F4F6F9] text-[#1B263B] border-slate-200 hover:border-[#1B263B]'
                  }`}
                >
                  Thể rắn (Tinh thể)
                </button>
                <button
                  type="button"
                  data-testid="nacl-molten-btn"
                  onClick={() => {
                    setNaclState('molten');
                    playSound('click', soundEnabled);
                  }}
                  className={`px-3 py-1 rounded-xl border text-xs font-bold cursor-pointer transition ${
                    naclState === 'molten'
                      ? 'bg-[#E84A27] text-white border-[#E84A27]'
                      : 'bg-[#F4F6F9] text-[#1B263B] border-slate-200 hover:border-[#E84A27]'
                  }`}
                >
                  Nóng chảy (800 °C) / Tan
                </button>
              </div>
            </div>

            <svg
              viewBox="0 0 400 246"
              className="w-full max-h-[250px] rounded-xl bg-slate-50 border border-slate-200 select-none"
              role="img"
              aria-label="Mô hình tinh thể NaCl 2 trạng thái với Cl- lớn hơn Na+ và chiều sâu trước sau"
              fontFamily="Inter, system-ui, sans-serif"
            >
              {naclState === 'solid' ? (
                <g>
                  {/* Khung lập phương gợi phối cảnh nhẹ */}
                  <rect
                    x="100"
                    y="36"
                    width="200"
                    height="168"
                    rx="6"
                    fill="none"
                    stroke="#CBD5E1"
                    strokeWidth="1.2"
                    strokeDasharray="4 4"
                  />

                  {/* Lớp SAU: Ion Cl⁻ #6 nằm phía sau Na⁺ (vẽ trước, nét đứt, hơi mờ) */}
                  {NACL_NEIGHBORS.filter((cl) => cl.depth === 'back').map((cl) => {
                    const seg = trimCoordLine(200, 120, cl.x, cl.y, 15, cl.r);
                    return (
                      <g key={`back_${cl.id}`}>
                        <line x1={seg.x1} y1={seg.y1} x2={seg.x2} y2={seg.y2} stroke="#94A3B8" strokeWidth="2.2" strokeDasharray="4 4" />
                        <g opacity={cl.opacity}>
                          <AtomBall x={cl.x} y={cl.y} r={cl.r} element="Cl" label="Cl⁻" fontSize={13} />
                        </g>
                        <ChemSvgLabel x={cl.x + 28} y={cl.y - 12} anchor="start" size={13} weight={700} fill={CHEM_INK.phu}>
                          Sau (6)
                        </ChemSvgLabel>
                      </g>
                    );
                  })}

                  {/* Lớp GIỮA: 4 đường phối trí + 4 ion Cl⁻ (Trái, Phải, Trên, Dưới) */}
                  {NACL_NEIGHBORS.filter((cl) => cl.depth === 'mid').map((cl) => {
                    const seg = trimCoordLine(200, 120, cl.x, cl.y, 15, cl.r);
                    return (
                      <line
                        key={`midline_${cl.id}`}
                        x1={seg.x1}
                        y1={seg.y1}
                        x2={seg.x2}
                        y2={seg.y2}
                        stroke={CHEM_INK.cam}
                        strokeWidth="2.4"
                      />
                    );
                  })}
                  {NACL_NEIGHBORS.filter((cl) => cl.depth === 'mid').map((cl) => (
                    <g key={`mid_${cl.id}`}>
                      <AtomBall x={cl.x} y={cl.y} r={cl.r} element="Cl" label="Cl⁻" fontSize={13.5} />
                      <circle cx={cl.x + cl.r - 2} cy={cl.y - cl.r + 2} r="8" fill={CHEM_INK.navy} />
                      <text x={cl.x + cl.r - 2} y={cl.y - cl.r + 5.5} textAnchor="middle" fontSize="10" fontWeight="700" fill="#FFFFFF">
                        {cl.label}
                      </text>
                    </g>
                  ))}

                  {/* Ion Na⁺ nhỏ hơn ở tâm (102 pm vs Cl⁻ 181 pm) */}
                  <AtomBall x={200} y={120} r={14} element="Na" label="Na⁺" fontSize={13} />

                  {/* Lớp TRƯỚC: Ion Cl⁻ #5 ở phía trước Na⁺ (vẽ sau cùng, lớn hơn + viền nổi) */}
                  {NACL_NEIGHBORS.filter((cl) => cl.depth === 'front').map((cl) => {
                    const seg = trimCoordLine(200, 120, cl.x, cl.y, 15, cl.r);
                    return (
                      <g key={`front_${cl.id}`}>
                        <line x1={seg.x1} y1={seg.y1} x2={seg.x2} y2={seg.y2} stroke={CHEM_INK.cam} strokeWidth="3.2" />
                        <circle cx={cl.x} cy={cl.y} r={cl.r + 2.5} fill="#FFFFFF" fillOpacity="0.9" />
                        <AtomBall x={cl.x} y={cl.y} r={cl.r} element="Cl" label="Cl⁻" fontSize={14} />
                        <circle cx={cl.x + cl.r - 2} cy={cl.y - cl.r + 2} r="8.5" fill={CHEM_INK.cam} />
                        <text x={cl.x + cl.r - 2} y={cl.y - cl.r + 6} textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#FFFFFF">
                          {cl.label}
                        </text>
                        <ChemSvgLabel x={cl.x - 30} y={cl.y + 34} anchor="end" size={13} weight={700} fill={CHEM_INK.navy}>
                          Trước (5)
                        </ChemSvgLabel>
                      </g>
                    );
                  })}
                </g>
              ) : (
                <g>
                  {/* Hai điện cực Trái (-) và Phải (+) */}
                  <rect x="20" y="34" width="24" height="162" rx="6" fill="#1B263B" />
                  <text x="32" y="120" textAnchor="middle" fontSize="14" fontWeight="700" fill="#FFFFFF">
                    −
                  </text>
                  <rect x="356" y="34" width="24" height="162" rx="6" fill="#E84A27" />
                  <text x="368" y="120" textAnchor="middle" fontSize="14" fontWeight="700" fill="#FFFFFF">
                    +
                  </text>

                  {/* Ion Na⁺ chạy về cực âm (-) */}
                  {[
                    { x: 132, y: 72 },
                    { x: 196, y: 156 },
                  ].map((pos, i) => (
                    <g key={`mna_${i}`}>
                      <circle cx={pos.x} cy={pos.y} r="15" fill="#EDE9FE" stroke="#6D28D9" strokeWidth="2" />
                      <text x={pos.x} y={pos.y + 4} textAnchor="middle" fontSize="11" fontWeight="700" fill="#4C1D95">
                        Na⁺
                      </text>
                      <line x1={pos.x - 19} y1={pos.y} x2={pos.x - 42} y2={pos.y} stroke="#6D28D9" strokeWidth="2" />
                      <polygon
                        points={`${pos.x - 47},${pos.y} ${pos.x - 39},${pos.y - 4} ${pos.x - 39},${pos.y + 4}`}
                        fill="#6D28D9"
                      />
                    </g>
                  ))}

                  {/* Ion Cl⁻ chạy về cực dương (+) */}
                  {[
                    { x: 256, y: 74 },
                    { x: 268, y: 162 },
                  ].map((pos, i) => (
                    <g key={`mcl_${i}`}>
                      <circle cx={pos.x} cy={pos.y} r="17" fill="#DCFCE7" stroke="#15803D" strokeWidth="2" />
                      <text x={pos.x} y={pos.y + 4} textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#14532D">
                        Cl⁻
                      </text>
                      <line x1={pos.x + 21} y1={pos.y} x2={pos.x + 44} y2={pos.y} stroke="#15803D" strokeWidth="2" />
                      <polygon
                        points={`${pos.x + 49},${pos.y} ${pos.x + 41},${pos.y - 4} ${pos.x + 41},${pos.y + 4}`}
                        fill="#15803D"
                      />
                    </g>
                  ))}

                  {/* Bóng đèn sáng */}
                  <circle cx="200" cy="36" r="14" fill="#FEF08A" stroke="#CA8A04" strokeWidth="2" />
                  <text x="200" y="40" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#854D0E">
                    SÁNG
                  </text>
                </g>
              )}
            </svg>
          </div>

          {/* Thẻ kết luận HTML co giãn an toàn bên dưới SVG */}
          <div
            data-testid="nacl-state-verdict"
            className={`rounded-xl border px-3 py-2 text-xs font-semibold flex flex-wrap items-center gap-2 ${
              naclState === 'solid'
                ? 'bg-slate-100 border-slate-300 text-[#1B263B]'
                : 'bg-emerald-50 border-emerald-300 text-emerald-900'
            }`}
          >
            <Zap className="w-4 h-4 text-[#E84A27] shrink-0" />
            {naclState === 'solid' ? (
              <span>
                1 ion Na⁺ được bao quanh gần nhất bởi <b>6 ion Cl⁻</b> (bẫy hay nhầm là 8!) · Tinh thể rắn giữ chặt ion ⇒ <b>KHÔNG dẫn điện</b>.
              </span>
            ) : (
              <span>
                Nóng chảy (800 °C) hoặc tan trong nước làm mạng lưới tách rời ⇒ Ion Na⁺, Cl⁻ chuyển động tự do ⇒ <b>DẪN ĐIỆN mạnh</b>.
              </span>
            )}
          </div>
        </Card>

        {/* Cột Phải: Thẻ đối chiếu 1 chạm Diện tích tiếp xúc (gọn, không lặp lại lý thuyết dài) */}
        <Card padding="md" className="lg:col-span-5 space-y-3 min-w-0 box-border flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#E84A27] shrink-0" />
              <h3 className="text-sm sm:text-base font-bold text-[#1B263B]">
                Đối chiếu 1 chạm: Diện tích tiếp xúc &amp; t°s
              </h3>
            </div>
            <p className="text-xs text-slate-600">
              Cùng khối lượng phân tử M — bấm chọn chất có nhiệt độ sôi <b>CAO HƠN</b>:
            </p>

            <div className="space-y-3">
              {CONTACT_AREA_QUICK_DUELS.map((duel) => {
                const picked = duelPicks[duel.id];
                const isDone = Boolean(picked);
                const isCorrect = picked === duel.winner;
                return (
                  <div
                    key={duel.id}
                    className="rounded-xl border border-slate-200 bg-[#F4F6F9] p-3 space-y-2"
                  >
                    <div className="text-xs font-bold text-[#1B263B]">{duel.title}</div>
                    <div className="grid grid-cols-2 gap-2">
                      {[duel.optionA, duel.optionB].map((opt) => {
                        const chosen = picked === opt.id;
                        const winner = opt.id === duel.winner;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => {
                              setDuelPicks((p) => ({ ...p, [duel.id]: opt.id }));
                              setActiveCaDuelId(duel.id);
                              playSound(winner ? 'correct' : 'wrong', soundEnabled);
                            }}
                            className={`px-2.5 py-2 rounded-xl border text-left text-xs font-semibold cursor-pointer transition ${
                              isDone && winner
                                ? 'bg-emerald-50 border-emerald-400 text-emerald-900'
                                : chosen && !winner
                                ? 'bg-red-50 border-red-400 text-red-900'
                                : 'bg-white border-slate-200 text-[#1B263B] hover:border-[#E84A27]'
                            }`}
                          >
                            <div>{opt.label}</div>
                            {isDone && (
                              <div className="font-mono font-bold text-[#E84A27] mt-0.5">{opt.bp}</div>
                            )}
                          </button>
                        );
                      })}
                    </div>
                    {isDone && (
                      <div
                        className={`text-xs font-semibold ${
                          isCorrect ? 'text-emerald-800' : 'text-red-800'
                        }`}
                      >
                        {isCorrect ? '✓ Chuẩn: ' : '✗ Lưu ý: '}
                        {duel.explain}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <MiniVdwContactSvg activeDuelId={activeCaDuelId} onSelectDuel={setActiveCaDuelId} />
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700">
            Quy tắc: Mạch thẳng trải dài ⇒ diện tích tiếp xúc lớn hơn mạch nhánh thu gọn ⇒ lực van der Waals mạnh hơn ⇒ t°s cao hơn.
          </div>
        </Card>
      </div>

      {/* KHỐI 3: NỐI NHANH 4 CẶP HIỆN TƯỢNG THỰC TẾ ↔ BẢN CHẤT */}
      <Card padding="md" className="space-y-3.5" data-testid="reallife-match-card">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <Chip tone="hint">Ứng dụng thực tế</Chip>
            <h3 className="text-sm sm:text-base font-bold text-[#1B263B]">
              Ghép 4 cặp Hiện tượng thực tế ↔ Bản chất liên kết
            </h3>
          </div>
          <span className="text-xs text-slate-600 font-semibold">
            Kéo thả hoặc chạm thẻ Bản chất bên phải rồi chạm vào Hiện tượng bên trái
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start min-w-0">
          {/* Cột trái: 4 Hiện tượng + Vùng thả */}
          <div className="space-y-2.5 min-w-0">
            <div className="text-xs font-bold text-[#1B263B]">1. Hiện tượng thực tế (4 ô ghép):</div>
            {REAL_LIFE_MATCH_PAIRS.map((pair, idx) => {
              const assignedId = matchAssignments[pair.id];
              const assignedObj = REAL_LIFE_MATCH_PAIRS.find((x) => x.id === assignedId);
              const isChecked = matchCheck && !matchCheck.incomplete;
              const isRight = isChecked && assignedId === pair.id;
              const isWrong = isChecked && assignedId !== pair.id;
              return (
                <div
                  key={pair.id}
                  data-testid={`rl-slot-${pair.id}`}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (dragEssenceId) assignEssenceToPhen(pair.id, dragEssenceId);
                  }}
                  onClick={() => {
                    if (pickedEssenceId) {
                      assignEssenceToPhen(pair.id, pickedEssenceId);
                    } else if (assignedId) {
                      setMatchAssignments((p) => {
                        const n = { ...p };
                        delete n[pair.id];
                        return n;
                      });
                      setMatchCheck(null);
                      playSound('click', soundEnabled);
                    }
                  }}
                  className={`rounded-xl border p-3 space-y-2 transition ${
                    isRight
                      ? 'bg-emerald-50/70 border-emerald-300'
                      : isWrong
                      ? 'bg-red-50/70 border-red-300'
                      : pickedEssenceId
                      ? 'bg-amber-50/40 border-[#E84A27] cursor-pointer'
                      : 'bg-white border-slate-200'
                  }`}
                >
                  <div className="text-xs sm:text-sm font-bold text-[#1B263B]">
                    {idx + 1}. {pair.phenomenon}
                  </div>
                  <div className="rounded-lg bg-[#F4F6F9] border border-dashed border-slate-300 px-2.5 py-2 text-xs">
                    {assignedObj ? (
                      <div className="font-semibold text-[#1B263B]">
                        ↳ {assignedObj.essence} <span className="text-[#E84A27]">(bấm để bỏ)</span>
                      </div>
                    ) : (
                      <span className="text-slate-500">
                        {pickedEssenceId ? 'Chạm vào đây để ghép bản chất đang chọn' : 'Thả hoặc chạm chọn bản chất phù hợp'}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Cột phải: 4 Thẻ bản chất */}
          <div className="space-y-2.5 min-w-0">
            <div className="text-xs font-bold text-[#1B263B]">2. Kho giải thích bản chất:</div>
            {essenceOptions.map((ess) => {
              const isUsed = usedEssenceIds.has(ess.id);
              const isPicked = pickedEssenceId === ess.id;
              return (
                <button
                  key={ess.id}
                  type="button"
                  draggable={!isUsed}
                  data-testid={`rl-essence-${ess.id}`}
                  onDragStart={() => setDragEssenceId(ess.id)}
                  onDragEnd={() => setDragEssenceId(null)}
                  onClick={() => {
                    if (isUsed) return;
                    setPickedEssenceId((prev) => (prev === ess.id ? null : ess.id));
                    playSound('click', soundEnabled);
                  }}
                  disabled={isUsed}
                  className={`w-full text-left rounded-xl border p-3 text-xs sm:text-sm font-semibold transition ${
                    isUsed
                      ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                      : isPicked
                      ? 'bg-[#E84A27] text-white border-[#E84A27] cursor-pointer shadow-xs'
                      : 'bg-white text-[#1B263B] border-slate-200 hover:border-[#E84A27] cursor-pointer'
                  }`}
                >
                  {ess.essence}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap gap-2 pt-1">
          <Button
            variant="primary"
            size="md"
            data-testid="rl-check-btn"
            onClick={handleCheckRealLifeMatch}
            leftIcon={<Check className="w-4 h-4" />}
          >
            Kiểm tra 4 cặp
          </Button>
          <Button
            variant="secondary"
            size="md"
            onClick={() => {
              setMatchAssignments({});
              setPickedEssenceId(null);
              setMatchCheck(null);
              playSound('click', soundEnabled);
            }}
            leftIcon={<RotateCcw className="w-4 h-4" />}
          >
            Làm lại
          </Button>
          {teacherMode && (
            <Button
              variant="amber"
              size="md"
              data-testid="rl-solve-btn"
              onClick={handleTeacherSolveRealLife}
              leftIcon={<Eye className="w-4 h-4" />}
            >
              Đáp án mẫu (GV)
            </Button>
          )}
        </div>

        {matchCheck && (
          <div
            data-testid="rl-feedback"
            className={`rounded-xl border p-3 text-xs sm:text-sm flex items-start gap-2 font-semibold ${
              matchCheck.incomplete
                ? 'bg-amber-50 border-amber-200 text-amber-900'
                : matchCheck.ok
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-red-50 border-red-200 text-red-900'
            }`}
          >
            {matchCheck.incomplete ? (
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            ) : matchCheck.ok ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            ) : (
              <XCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            )}
            <span>{matchCheck.msg}</span>
          </div>
        )}
      </Card>
    </div>
  );
}
