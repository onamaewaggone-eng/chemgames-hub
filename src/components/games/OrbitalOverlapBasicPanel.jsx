import React, { useState } from 'react';
import {
  Check,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Eye,
  AlertTriangle,
  Sparkles,
} from '../Icons';
import { Card, Button, Chip } from '../shared/UiKit';
import {
  OVERLAP_BASIC_BUCKETS,
  OVERLAP_BASIC_MOLECULES,
  OVERLAP_BASIC_TRAPS,
  OVERLAP_MODIFY_CHALLENGES,
  OVERLAP_BASIC_Z_GIVEN,
} from '../../data/hk1BasicCh3Data';
import { playSound } from '../../utils/helpers';

/**
 * SVG minh họa 4 kiểu xen phủ orbital cơ bản HK1 (thuần trục & bên, không đề cập lai hóa)
 */
function OverlapDiagramSvg({ bucketId }) {
  return (
    <svg
      viewBox="0 0 240 104"
      className="w-full h-24 rounded-xl bg-slate-50 border border-slate-200 select-none"
      role="img"
      aria-label={`Minh họa ${bucketId}`}
    >
      {/* Trục liên kết nối tâm */}
      <line
        x1="14"
        y1="52"
        x2="226"
        y2="52"
        stroke="#94A3B8"
        strokeWidth="1.4"
        strokeDasharray="4 4"
      />

      {bucketId === 'ss_sigma' && (
        <g>
          <circle cx="94" cy="52" r="28" fill="#3B82F6" fillOpacity="0.22" stroke="#1D4ED8" strokeWidth="2" />
          <circle cx="146" cy="52" r="28" fill="#F97316" fillOpacity="0.22" stroke="#C2410C" strokeWidth="2" />
          <ellipse cx="120" cy="52" rx="10" ry="20" fill="#10B981" fillOpacity="0.45" stroke="#047857" strokeWidth="1.5" />
          <circle cx="94" cy="52" r="3" fill="#1B263B" />
          <circle cx="146" cy="52" r="3" fill="#1B263B" />
          <text x="64" y="20" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1D4ED8">1s</text>
          <text x="176" y="20" textAnchor="middle" fontSize="11" fontWeight="700" fill="#C2410C">1s</text>
          <text x="120" y="95" textAnchor="middle" fontSize="11" fontWeight="700" fill="#047857">Xen phủ trục s–s (σ)</text>
        </g>
      )}

      {bucketId === 'sp_sigma' && (
        <g>
          <circle cx="78" cy="52" r="26" fill="#3B82F6" fillOpacity="0.22" stroke="#1D4ED8" strokeWidth="2" />
          {/* Orbital p nằm ngang dọc trục */}
          <path
            d="M 142 52 C 142 32, 96 32, 96 52 C 96 72, 142 72, 142 52 Z"
            fill="#F97316"
            fillOpacity="0.24"
            stroke="#C2410C"
            strokeWidth="2"
          />
          <path
            d="M 142 52 C 142 32, 188 32, 188 52 C 188 72, 142 72, 142 52 Z"
            fill="#F97316"
            fillOpacity="0.12"
            stroke="#C2410C"
            strokeWidth="1.8"
          />
          <ellipse cx="101" cy="52" rx="7" ry="16" fill="#10B981" fillOpacity="0.48" stroke="#047857" strokeWidth="1.5" />
          <circle cx="78" cy="52" r="3" fill="#1B263B" />
          <circle cx="142" cy="52" r="3" fill="#1B263B" />
          <text x="52" y="20" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1D4ED8">s (H)</text>
          <text x="174" y="20" textAnchor="middle" fontSize="11" fontWeight="700" fill="#C2410C">p (Cl, O, N, S)</text>
          <text x="120" y="95" textAnchor="middle" fontSize="11" fontWeight="700" fill="#047857">Xen phủ trục s–p (σ)</text>
        </g>
      )}

      {bucketId === 'pp_sigma' && (
        <g>
          {/* p trái */}
          <path
            d="M 78 52 C 78 33, 36 33, 36 52 C 36 71, 78 71, 78 52 Z"
            fill="#3B82F6"
            fillOpacity="0.12"
            stroke="#1D4ED8"
            strokeWidth="1.8"
          />
          <path
            d="M 78 52 C 78 33, 126 33, 126 52 C 126 71, 78 71, 78 52 Z"
            fill="#3B82F6"
            fillOpacity="0.24"
            stroke="#1D4ED8"
            strokeWidth="2"
          />
          {/* p phải */}
          <path
            d="M 162 52 C 162 33, 114 33, 114 52 C 114 71, 162 71, 162 52 Z"
            fill="#F97316"
            fillOpacity="0.24"
            stroke="#C2410C"
            strokeWidth="2"
          />
          <path
            d="M 162 52 C 162 33, 204 33, 204 52 C 204 71, 162 71, 162 52 Z"
            fill="#F97316"
            fillOpacity="0.12"
            stroke="#C2410C"
            strokeWidth="1.8"
          />
          <ellipse cx="120" cy="52" rx="8" ry="15" fill="#10B981" fillOpacity="0.5" stroke="#047857" strokeWidth="1.5" />
          <circle cx="78" cy="52" r="3" fill="#1B263B" />
          <circle cx="162" cy="52" r="3" fill="#1B263B" />
          <text x="56" y="20" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1D4ED8">p</text>
          <text x="184" y="20" textAnchor="middle" fontSize="11" fontWeight="700" fill="#C2410C">p</text>
          <text x="120" y="95" textAnchor="middle" fontSize="11" fontWeight="700" fill="#047857">Xen phủ trục p–p (σ)</text>
        </g>
      )}

      {bucketId === 'pp_pi' && (
        <g>
          {/* 2 AO p dựng thẳng đứng song song */}
          <path
            d="M 92 52 C 74 52, 74 14, 92 14 C 110 14, 110 52, 92 52 Z"
            fill="#7C3AED"
            fillOpacity="0.22"
            stroke="#6D28D9"
            strokeWidth="2"
          />
          <path
            d="M 92 52 C 74 52, 74 90, 92 90 C 110 90, 110 52, 92 52 Z"
            fill="#7C3AED"
            fillOpacity="0.14"
            stroke="#6D28D9"
            strokeWidth="1.8"
          />
          <path
            d="M 148 52 C 130 52, 130 14, 148 14 C 166 14, 166 52, 148 52 Z"
            fill="#E84A27"
            fillOpacity="0.22"
            stroke="#C2410C"
            strokeWidth="2"
          />
          <path
            d="M 148 52 C 130 52, 130 90, 148 90 C 166 90, 166 52, 148 52 Z"
            fill="#E84A27"
            fillOpacity="0.14"
            stroke="#C2410C"
            strokeWidth="1.8"
          />
          {/* 2 vùng giao thoa bên trên & dưới */}
          <ellipse cx="120" cy="28" rx="22" ry="9" fill="#9333EA" fillOpacity="0.32" stroke="#7E22CE" strokeWidth="1.4" />
          <ellipse cx="120" cy="76" rx="22" ry="9" fill="#9333EA" fillOpacity="0.32" stroke="#7E22CE" strokeWidth="1.4" />
          <circle cx="92" cy="52" r="3" fill="#1B263B" />
          <circle cx="148" cy="52" r="3" fill="#1B263B" />
          <text x="196" y="30" fontSize="11" fontWeight="700" fill="#7E22CE">vùng π</text>
          <text x="120" y="99" textAnchor="middle" fontSize="11" fontWeight="700" fill="#7E22CE">Xen phủ bên p–p (π)</text>
        </g>
      )}
    </svg>
  );
}

/**
 * SVG xem trước động theo 3 thông số học sinh tự chọn (Orbital 1, Orbital 2, Kiểu xen phủ)
 */
function LiveOverlapBuilderSvg({ ao1, ao2, overlapMode }) {
  const hasS = ao1 === 's' || ao2 === 's';
  const invalidPiWithS = (overlapMode === 'pi' || overlapMode === 'both') && hasS;
  const modeLabel =
    overlapMode === 'sigma'
      ? `Xen phủ trục ${ao1}–${ao2} (σ)`
      : overlapMode === 'pi'
      ? invalidPiWithS
        ? 'Cảnh báo: Orbital s hình cầu không thể xen phủ bên (π)!'
        : 'Xen phủ bên p–p (chỉ π)'
      : invalidPiWithS
      ? 'Cảnh báo: Có orbital s nên không tạo được xen phủ bên (π)!'
      : 'Xen phủ trục (σ) + Xen phủ bên p–p (π)';

  return (
    <svg
      viewBox="0 0 320 132"
      data-testid="ov-mod-preview-svg"
      className="w-full h-32 rounded-xl bg-white border border-slate-200 select-none"
      role="img"
      aria-label={`Xem trước lắp ghép ${ao1} và ${ao2} kiểu ${overlapMode}`}
    >
      <line
        x1="18"
        y1="62"
        x2="302"
        y2="62"
        stroke="#94A3B8"
        strokeWidth="1.5"
        strokeDasharray="4 4"
      />

      {/* Trường hợp có xen phủ trục (σ) hoặc rơi về hiển thị cảnh báo với s */}
      {(overlapMode === 'sigma' || overlapMode === 'both') && (
        <g opacity={overlapMode === 'both' && !invalidPiWithS ? 0.55 : 1}>
          {ao1 === 's' ? (
            <circle cx="122" cy="62" r="32" fill="#3B82F6" fillOpacity="0.22" stroke="#1D4ED8" strokeWidth="2" />
          ) : (
            <g>
              <path
                d="M 104 62 C 104 42, 54 42, 54 62 C 54 82, 104 82, 104 62 Z"
                fill="#3B82F6"
                fillOpacity="0.14"
                stroke="#1D4ED8"
                strokeWidth="1.8"
              />
              <path
                d="M 104 62 C 104 42, 166 42, 166 62 C 166 82, 104 82, 104 62 Z"
                fill="#3B82F6"
                fillOpacity="0.24"
                stroke="#1D4ED8"
                strokeWidth="2"
              />
            </g>
          )}
          {ao2 === 's' ? (
            <circle cx="198" cy="62" r="32" fill="#F97316" fillOpacity="0.22" stroke="#C2410C" strokeWidth="2" />
          ) : (
            <g>
              <path
                d="M 216 62 C 216 42, 154 42, 154 62 C 154 82, 216 82, 216 62 Z"
                fill="#F97316"
                fillOpacity="0.24"
                stroke="#C2410C"
                strokeWidth="2"
              />
              <path
                d="M 216 62 C 216 42, 266 42, 266 62 C 266 82, 216 82, 216 62 Z"
                fill="#F97316"
                fillOpacity="0.14"
                stroke="#C2410C"
                strokeWidth="1.8"
              />
            </g>
          )}
          {/* Vùng xen phủ trục σ */}
          <ellipse
            cx={ao1 === 's' && ao2 === 'p' ? 150 : ao1 === 'p' && ao2 === 's' ? 170 : 160}
            cy="62"
            rx="11"
            ry="20"
            fill="#10B981"
            fillOpacity="0.48"
            stroke="#047857"
            strokeWidth="1.6"
          />
        </g>
      )}

      {/* Trường hợp chọn xen phủ bên (π) hoặc Cả Trục + Bên */}
      {(overlapMode === 'pi' || overlapMode === 'both') && !invalidPiWithS && (
        <g>
          <path
            d="M 126 62 C 106 62, 106 16, 126 16 C 146 16, 146 62, 126 62 Z"
            fill="#7C3AED"
            fillOpacity="0.22"
            stroke="#6D28D9"
            strokeWidth="2"
          />
          <path
            d="M 126 62 C 106 62, 106 108, 126 108 C 146 108, 146 62, 126 62 Z"
            fill="#7C3AED"
            fillOpacity="0.14"
            stroke="#6D28D9"
            strokeWidth="1.8"
          />
          <path
            d="M 194 62 C 174 62, 174 16, 194 16 C 214 16, 214 62, 194 62 Z"
            fill="#E84A27"
            fillOpacity="0.22"
            stroke="#C2410C"
            strokeWidth="2"
          />
          <path
            d="M 194 62 C 174 62, 174 108, 194 108 C 214 108, 214 62, 194 62 Z"
            fill="#E84A27"
            fillOpacity="0.14"
            stroke="#C2410C"
            strokeWidth="1.8"
          />
          <ellipse cx="160" cy="30" rx="28" ry="10" fill="#9333EA" fillOpacity="0.34" stroke="#7E22CE" strokeWidth="1.4" />
          <ellipse cx="160" cy="94" rx="28" ry="10" fill="#9333EA" fillOpacity="0.34" stroke="#7E22CE" strokeWidth="1.4" />
          <text x="252" y="34" fontSize="11" fontWeight="700" fill="#7E22CE">vùng π</text>
        </g>
      )}

      {/* Trường hợp chọn Bên (π) nhưng có AO s */}
      {overlapMode === 'pi' && invalidPiWithS && (
        <g>
          {ao1 === 's' ? (
            <circle cx="116" cy="62" r="28" fill="#FEE2E2" stroke="#DC2626" strokeWidth="2" strokeDasharray="4 3" />
          ) : (
            <path
              d="M 116 62 C 98 62, 98 20, 116 20 C 134 20, 134 62, 116 62 C 98 62, 98 104, 116 104 C 134 104, 134 62, 116 62 Z"
              fill="#FEE2E2"
              stroke="#DC2626"
              strokeWidth="2"
              strokeDasharray="4 3"
            />
          )}
          {ao2 === 's' ? (
            <circle cx="204" cy="62" r="28" fill="#FEE2E2" stroke="#DC2626" strokeWidth="2" strokeDasharray="4 3" />
          ) : (
            <path
              d="M 204 62 C 186 62, 186 20, 204 20 C 222 20, 222 62, 204 62 C 186 62, 186 104, 204 104 C 222 104, 222 62, 204 62 Z"
              fill="#FEE2E2"
              stroke="#DC2626"
              strokeWidth="2"
              strokeDasharray="4 3"
            />
          )}
          <text x="160" y="66" textAnchor="middle" fontSize="15" fontWeight="700" fill="#DC2626">✕</text>
        </g>
      )}

      {/* Tâm hạt nhân */}
      <circle cx={overlapMode === 'pi' ? 126 : ao1 === 's' ? 122 : 104} cy="62" r="3" fill="#1B263B" />
      <circle cx={overlapMode === 'pi' ? 194 : ao2 === 's' ? 198 : 216} cy="62" r="3" fill="#1B263B" />

      {/* Nhãn AO 1 & AO 2 */}
      <text x="58" y="20" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1D4ED8">
        AO 1: {ao1}
      </text>
      <text x="262" y="20" textAnchor="middle" fontSize="11" fontWeight="700" fill="#C2410C">
        AO 2: {ao2}
      </text>
      <text
        x="160"
        y="124"
        textAnchor="middle"
        fontSize="11"
        fontWeight="700"
        fill={invalidPiWithS ? '#DC2626' : overlapMode === 'sigma' ? '#047857' : '#6D28D9'}
      >
        {modeLabel}
      </text>
    </svg>
  );
}

/**
 * Mục 8 (Cơ bản HK1) — Tab 1: Ghép 4 kiểu xen phủ orbital (11 chất + 3 câu bắt bẫy)
 */
export default function OrbitalOverlapBasicPanel({
  soundEnabled = true,
  teacherMode = false,
  onAwardPoints,
}) {
  // placements: { [moleculeId]: bucketId }
  const [placements, setPlacements] = useState({});
  const [pickedMolId, setPickedMolId] = useState(null);
  const [dragMolId, setDragMolId] = useState(null);
  const [matchResult, setMatchResult] = useState(null);

  // 3 câu hỏi bắt bẫy HK1
  const [trapAnswers, setTrapAnswers] = useState({});
  const [trapChecks, setTrapChecks] = useState({});

  // Khối Modify & Tự chấm: Tự lắp ghép xen phủ (8 chất cơ bản)
  const [modMolId, setModMolId] = useState(OVERLAP_MODIFY_CHALLENGES[0].id);
  const [modAo1, setModAo1] = useState('s');
  const [modAo2, setModAo2] = useState('s');
  const [modOverlap, setModOverlap] = useState('sigma');
  const [modFeedback, setModFeedback] = useState(null);

  const activeModChallenge =
    OVERLAP_MODIFY_CHALLENGES.find((c) => c.id === modMolId) || OVERLAP_MODIFY_CHALLENGES[0];

  const handleSelectModMol = (id) => {
    setModMolId(id);
    setModFeedback(null);
    playSound('click', soundEnabled);
  };

  const handleCheckModify = () => {
    const target = activeModChallenge;
    const chosenPair = [modAo1, modAo2].sort().join('-');
    const targetPair = [target.ao1, target.ao2].sort().join('-');
    const aoOk = chosenPair === targetPair;
    const modeOk = modOverlap === target.overlapMode;

    if (aoOk && modeOk) {
      playSound('correct', soundEnabled);
      setModFeedback({
        ok: true,
        msg: `Chính xác! ${target.formula}: ${target.explain}`,
      });
      onAwardPoints?.(`hk1_ov_mod_${target.id}`, 10, {
        id: `hk1_ov_mod_${target.id}`,
        topic: 'Tự lắp ghép xen phủ orbital (Cơ bản HK1)',
        title: `Lắp ghép ${target.formula}`,
      });
      return;
    }

    playSound('wrong', soundEnabled);
    const reasons = [];
    if ((modOverlap === 'pi' || modOverlap === 'both') && (modAo1 === 's' || modAo2 === 's')) {
      reasons.push('Orbital s có dạng hình cầu đối xứng nên KHÔNG thể tạo xen phủ bên (π).');
    }
    if (!aoOk) {
      const targetAoLabel =
        target.ao1 === target.ao2 ? `2 AO ${target.ao1}` : '1 AO s và 1 AO p';
      reasons.push(`Sai loại orbital: ${target.formula} (${target.targetFocus}) dùng ${targetAoLabel}.`);
    }
    if (!modeOk) {
      if (target.overlapMode === 'sigma') {
        reasons.push(
          `${target.formula} chỉ có liên kết đơn nên chỉ xảy ra xen phủ trục (σ), chưa có xen phủ bên (π).`,
        );
      } else if (modOverlap === 'pi') {
        reasons.push(
          `${target.formula} có liên kết bội nên phải có Cả Trục (σ) + Bên (π), không bao giờ chỉ có riêng π.`,
        );
      } else {
        reasons.push(
          `${target.formula} có liên kết đôi/ba nên ngoài xen phủ trục (σ) bắt buộc phải có thêm xen phủ bên (π) → chọn "Cả Trục (σ) + Bên (π)".`,
        );
      }
    }
    setModFeedback({
      ok: false,
      msg: `Chưa chính xác! ${reasons.join(' ')} ${target.trapHint}`,
    });
  };

  const handleSolveModify = () => {
    if (!teacherMode) return;
    const target = activeModChallenge;
    setModAo1(target.ao1);
    setModAo2(target.ao2);
    setModOverlap(target.overlapMode);
    setModFeedback({
      ok: true,
      msg: `Đáp án mẫu (GV): ${target.explain}`,
    });
    playSound('snap', soundEnabled);
  };

  const unplacedMols = OVERLAP_BASIC_MOLECULES.filter((m) => !placements[m.id]);
  const allPlaced = unplacedMols.length === 0;

  const assignMoleculeToBucket = (molId, bucketId) => {
    if (!molId || !bucketId) return;
    setPlacements((prev) => ({ ...prev, [molId]: bucketId }));
    setPickedMolId(null);
    setDragMolId(null);
    setMatchResult(null);
    playSound('click', soundEnabled);
  };

  const handleRemoveFromBucket = (molId, e) => {
    if (e) e.stopPropagation();
    setPlacements((prev) => {
      const next = { ...prev };
      delete next[molId];
      return next;
    });
    setMatchResult(null);
    playSound('click', soundEnabled);
  };

  const handleCheckBoard = () => {
    if (!allPlaced) {
      playSound('wrong', soundEnabled);
      setMatchResult({
        ok: false,
        incomplete: true,
        msg: `Hãy ghép đủ cả 11 chất vào 4 khung kiểu xen phủ (còn ${unplacedMols.length} chất chưa xếp).`,
      });
      return;
    }

    const wrongItems = OVERLAP_BASIC_MOLECULES.filter((m) => placements[m.id] !== m.bucketId);
    if (wrongItems.length === 0) {
      playSound('correct', soundEnabled);
      setMatchResult({
        ok: true,
        msg: 'Xuất sắc! Bạn đã phân loại đúng 11/11 phân tử theo 4 kiểu xen phủ orbital cơ bản HK1.',
      });
      onAwardPoints?.('hk1_basic_overlap_11', 20, {
        id: 'hk1_basic_overlap_11',
        topic: 'Xen phủ orbital (Cơ bản HK1)',
        title: 'Ghép 11 chất vào 4 kiểu xen phủ',
      });
    } else {
      playSound('wrong', soundEnabled);
      const firstWrong = wrongItems[0];
      setMatchResult({
        ok: false,
        msg: `Đúng ${OVERLAP_BASIC_MOLECULES.length - wrongItems.length}/11 chất. Gợi ý sửa ${firstWrong.formula}: ${firstWrong.explain}`,
      });
    }
  };

  const handleTeacherSolveBoard = () => {
    if (!teacherMode) return;
    const filled = {};
    OVERLAP_BASIC_MOLECULES.forEach((m) => {
      filled[m.id] = m.bucketId;
    });
    setPlacements(filled);
    setPickedMolId(null);
    setMatchResult({
      ok: true,
      msg: 'Đáp án mẫu (GV): H₂ (s–s) · HCl, H₂S, H₂O, NH₃ (s–p) · F₂, Cl₂, Br₂ (trục p–p) · O₂, N₂, C₂H₄ (có bên p–p tạo π).',
    });
    playSound('snap', soundEnabled);
  };

  const handleResetBoard = () => {
    setPlacements({});
    setPickedMolId(null);
    setDragMolId(null);
    setMatchResult(null);
    playSound('click', soundEnabled);
  };

  const handleCheckTrap = (q) => {
    const picked = trapAnswers[q.id];
    if (picked === undefined || picked === null) {
      playSound('wrong', soundEnabled);
      setTrapChecks((prev) => ({
        ...prev,
        [q.id]: { ok: false, incomplete: true, msg: 'Vui lòng chọn một phương án trước khi kiểm tra.' },
      }));
      return;
    }
    const isRight = q.type === 'choice' ? picked === q.ans : picked === q.isTrue;
    if (isRight) {
      playSound('correct', soundEnabled);
      setTrapChecks((prev) => ({ ...prev, [q.id]: { ok: true, msg: `Chính xác! ${q.explain}` } }));
      onAwardPoints?.(`hk1_${q.id}`, 10, {
        id: `hk1_${q.id}`,
        topic: 'Xen phủ orbital (Bẫy HK1)',
        title: q.prompt,
      });
    } else {
      playSound('wrong', soundEnabled);
      setTrapChecks((prev) => ({ ...prev, [q.id]: { ok: false, msg: `Chưa đúng. ${q.explain}` } }));
    }
  };

  return (
    <div className="space-y-4 box-border" data-testid="orbital-overlap-basic-panel">
      {/* Header giới thiệu phạm vi Cơ bản HK1 */}
      <Card padding="md" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <Chip tone="hint">Cơ bản HK1</Chip>
            <h3 className="text-sm sm:text-base font-bold text-[#1B263B]">
              Ghép 11 phân tử vào 4 kiểu xen phủ orbital (s–s, s–p, p–p trục và bên)
            </h3>
          </div>
          <span className="text-xs font-semibold text-slate-600">
            Đã xếp: <span className="font-mono tabular-nums text-[#E84A27]">{11 - unplacedMols.length}/11</span>
          </span>
        </div>

        <p className="text-xs sm:text-sm text-slate-600">
          Kéo thả thẻ chất (hoặc chạm chọn thẻ chất rồi chạm vào khung kiểu xen phủ tương ứng). Lưu ý ở mức cơ bản HK1:
          <b className="text-[#1B263B]"> H₂O, H₂S, NH₃</b> xét theo xen phủ trục <b className="font-mono">1s(H) – p</b>.
        </p>

        {/* Dải dữ kiện Số hiệu nguyên tử Z như đề thi HK1 */}
        <div
          data-testid="ov-basic-z-banner"
          className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-[#1B263B] font-semibold flex flex-wrap items-center gap-1.5"
        >
          <span className="font-bold text-[#E84A27]">Cho số hiệu nguyên tử (Z):</span>
          <span className="font-mono text-slate-800">{OVERLAP_BASIC_Z_GIVEN}.</span>
        </div>

        {/* Khay thẻ chất chưa ghép */}
        <div className="rounded-xl bg-[#F4F6F9] border border-slate-200 p-3 space-y-2">
          <div className="text-xs font-semibold text-slate-700">
            Kho phân tử ({unplacedMols.length} chất chưa xếp):
          </div>
          {unplacedMols.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {unplacedMols.map((mol) => {
                const isSelected = pickedMolId === mol.id;
                return (
                  <button
                    key={mol.id}
                    type="button"
                    draggable
                    data-testid={`ov-chip-${mol.id}`}
                    onDragStart={() => setDragMolId(mol.id)}
                    onDragEnd={() => setDragMolId(null)}
                    onClick={() => {
                      setPickedMolId((prev) => (prev === mol.id ? null : mol.id));
                      playSound('click', soundEnabled);
                    }}
                    className={`px-3 py-1.5 rounded-xl border text-xs sm:text-sm font-bold font-mono cursor-pointer transition select-none ${
                      isSelected
                        ? 'bg-[#E84A27] text-white border-[#E84A27] shadow-sm'
                        : 'bg-white text-[#1B263B] border-slate-300 hover:border-[#E84A27]'
                    }`}
                  >
                    {mol.formula}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="text-xs font-semibold text-emerald-700">
              Đã xếp hết 11 phân tử vào 4 khung bên dưới — bấm &quot;Kiểm tra 11 chất&quot; để chấm điểm.
            </div>
          )}
        </div>

        {/* 4 Rổ kiểu xen phủ — Responsive auto-fit chống tràn ngang */}
        <div
          className="grid gap-3 min-w-0 box-border"
          style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(225px, 1fr))' }}
        >
          {OVERLAP_BASIC_BUCKETS.map((bucket) => {
            const itemsInBucket = OVERLAP_BASIC_MOLECULES.filter(
              (m) => placements[m.id] === bucket.id,
            );
            return (
              <div
                key={bucket.id}
                data-testid={`ov-bucket-${bucket.id}`}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  if (dragMolId) assignMoleculeToBucket(dragMolId, bucket.id);
                }}
                onClick={() => {
                  if (pickedMolId) assignMoleculeToBucket(pickedMolId, bucket.id);
                }}
                className={`min-w-0 box-border rounded-2xl border p-3 space-y-2.5 transition ${
                  pickedMolId
                    ? 'border-[#E84A27] bg-amber-50/40 cursor-pointer'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-bold text-[#1B263B]">
                      ({bucket.code}) {bucket.title}
                    </div>
                    <div className="text-xs text-slate-600">{bucket.subtitle}</div>
                  </div>
                  <span className="shrink-0 px-2 py-0.5 rounded-lg bg-slate-100 text-xs font-mono font-bold text-[#1B263B] tabular-nums">
                    {itemsInBucket.length}
                  </span>
                </div>

                <OverlapDiagramSvg bucketId={bucket.id} />

                <div className="min-h-[44px] rounded-xl bg-[#F4F6F9] border border-dashed border-slate-300 p-2 flex flex-wrap gap-1.5 items-center">
                  {itemsInBucket.length === 0 ? (
                    <span className="text-xs text-slate-500">
                      {pickedMolId ? 'Chạm vào đây để thả chất đang chọn' : bucket.exampleHint}
                    </span>
                  ) : (
                    itemsInBucket.map((mol) => {
                      const isRight = matchResult && !matchResult.incomplete && mol.bucketId === bucket.id;
                      const isWrong = matchResult && !matchResult.incomplete && mol.bucketId !== bucket.id;
                      return (
                        <button
                          key={mol.id}
                          type="button"
                          onClick={(e) => handleRemoveFromBucket(mol.id, e)}
                          title="Bấm để bỏ chất ra khỏi khung"
                          className={`px-2.5 py-1 rounded-lg border text-xs font-bold font-mono cursor-pointer transition ${
                            isRight
                              ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                              : isWrong
                              ? 'bg-red-50 border-red-300 text-red-800'
                              : 'bg-white border-slate-300 text-[#1B263B] hover:border-red-300'
                          }`}
                        >
                          {mol.formula} ×
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Nút kiểm tra & Reset */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <Button
            variant="primary"
            size="md"
            data-testid="ov-basic-check-btn"
            onClick={handleCheckBoard}
            leftIcon={<Check className="w-4 h-4" />}
          >
            Kiểm tra 11 chất
          </Button>
          <Button
            variant="secondary"
            size="md"
            data-testid="ov-basic-reset-btn"
            onClick={handleResetBoard}
            leftIcon={<RotateCcw className="w-4 h-4" />}
          >
            Làm lại
          </Button>
          {teacherMode && (
            <Button
              variant="amber"
              size="md"
              data-testid="ov-basic-solve-btn"
              onClick={handleTeacherSolveBoard}
              leftIcon={<Eye className="w-4 h-4" />}
            >
              Đáp án mẫu (GV)
            </Button>
          )}
        </div>

        {matchResult && (
          <div
            data-testid="ov-basic-feedback"
            className={`rounded-xl border p-3 text-xs sm:text-sm flex items-start gap-2 ${
              matchResult.incomplete
                ? 'bg-amber-50 border-amber-200 text-amber-900'
                : matchResult.ok
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-red-50 border-red-200 text-red-900'
            }`}
          >
            {matchResult.incomplete ? (
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            ) : matchResult.ok ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            ) : (
              <XCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            )}
            <span className="font-semibold">{matchResult.msg}</span>
          </div>
        )}
      </Card>

      {/* Khối Modify & Tự chấm: Tự lắp ghép xen phủ (8 chất cơ bản) */}
      <Card padding="md" className="space-y-3.5" data-testid="ov-modify-builder-card">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <Chip tone="hint">Modify &amp; Tự chấm</Chip>
            <h4 className="text-sm sm:text-base font-bold text-[#1B263B]">
              🔧 Tự lắp ghép xen phủ — Modify &amp; Tự chấm
            </h4>
          </div>
          <span className="text-xs font-semibold text-slate-600">8 phân tử cơ bản HK1</span>
        </div>

        <div
          data-testid="ov-modify-z-banner"
          className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-1.5 text-xs text-[#1B263B] font-semibold flex flex-wrap items-center gap-1.5"
        >
          <span className="font-bold text-[#E84A27]">Cho số hiệu nguyên tử (Z):</span>
          <span className="font-mono text-slate-800">{OVERLAP_BASIC_Z_GIVEN}.</span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {OVERLAP_MODIFY_CHALLENGES.map((item) => {
            const active = item.id === activeModChallenge.id;
            return (
              <button
                key={item.id}
                type="button"
                data-testid={`ov-mod-mol-${item.id}`}
                onClick={() => handleSelectModMol(item.id)}
                className={`px-3 py-1.5 rounded-xl border text-xs sm:text-sm font-bold font-mono cursor-pointer transition ${
                  active
                    ? 'bg-[#E84A27] text-white border-[#E84A27] shadow-xs'
                    : 'bg-white text-[#1B263B] border-slate-200 hover:border-[#E84A27]'
                }`}
              >
                {item.formula}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start min-w-0">
          {/* Cột Trái: 3 thông số tự chỉnh */}
          <div className="lg:col-span-6 space-y-3 rounded-2xl border border-slate-200 bg-[#F4F6F9] p-3.5 min-w-0 box-border">
            <div className="text-xs font-semibold text-slate-700">
              Thử thách: <b className="font-mono text-[#1B263B]">{activeModChallenge.formula}</b> — {activeModChallenge.targetFocus}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="space-y-1.5">
                <div className="text-xs font-bold text-[#1B263B]">Orbital 1</div>
                <div className="grid grid-cols-2 gap-1.5">
                  {['s', 'p'].map((ao) => (
                    <button
                      key={ao}
                      type="button"
                      data-testid={`ov-mod-ao1-${ao}`}
                      onClick={() => {
                        setModAo1(ao);
                        setModFeedback(null);
                        playSound('click', soundEnabled);
                      }}
                      className={`py-1.5 px-2.5 rounded-xl border text-xs font-bold cursor-pointer transition ${
                        modAo1 === ao
                          ? 'bg-[#1B263B] text-white border-[#1B263B]'
                          : 'bg-white text-[#1B263B] border-slate-200 hover:border-[#E84A27]'
                      }`}
                    >
                      AO {ao}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="text-xs font-bold text-[#1B263B]">Orbital 2</div>
                <div className="grid grid-cols-2 gap-1.5">
                  {['s', 'p'].map((ao) => (
                    <button
                      key={ao}
                      type="button"
                      data-testid={`ov-mod-ao2-${ao}`}
                      onClick={() => {
                        setModAo2(ao);
                        setModFeedback(null);
                        playSound('click', soundEnabled);
                      }}
                      className={`py-1.5 px-2.5 rounded-xl border text-xs font-bold cursor-pointer transition ${
                        modAo2 === ao
                          ? 'bg-[#1B263B] text-white border-[#1B263B]'
                          : 'bg-white text-[#1B263B] border-slate-200 hover:border-[#E84A27]'
                      }`}
                    >
                      AO {ao}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-bold text-[#1B263B]">Kiểu xen phủ</div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                {[
                  { id: 'sigma', label: 'Trục (σ)' },
                  { id: 'pi', label: 'Bên (π)' },
                  { id: 'both', label: 'Cả Trục (σ) + Bên (π)' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    data-testid={`ov-mod-mode-${opt.id}`}
                    onClick={() => {
                      setModOverlap(opt.id);
                      setModFeedback(null);
                      playSound('click', soundEnabled);
                    }}
                    className={`py-2 px-2 rounded-xl border text-xs font-bold cursor-pointer transition ${
                      modOverlap === opt.id
                        ? 'bg-[#E84A27] text-white border-[#E84A27]'
                        : 'bg-white text-[#1B263B] border-slate-200 hover:border-[#E84A27]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              <Button
                variant="primary"
                size="sm"
                data-testid="ov-mod-check-btn"
                onClick={handleCheckModify}
                leftIcon={<Check className="w-4 h-4" />}
              >
                Kiểm tra tự động
              </Button>
              {teacherMode && (
                <Button
                  variant="amber"
                  size="sm"
                  data-testid="ov-mod-solve-btn"
                  onClick={handleSolveModify}
                  leftIcon={<Eye className="w-4 h-4" />}
                >
                  Đáp án mẫu (GV)
                </Button>
              )}
            </div>
          </div>

          {/* Cột Phải: SVG xem trước động & kết quả tự chấm */}
          <div className="lg:col-span-6 space-y-2.5 min-w-0 box-border">
            <LiveOverlapBuilderSvg ao1={modAo1} ao2={modAo2} overlapMode={modOverlap} />
            {modFeedback && (
              <div
                data-testid="ov-mod-feedback"
                className={`rounded-xl border p-3 text-xs sm:text-sm flex items-start gap-2 font-semibold ${
                  modFeedback.ok
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-red-50 border-red-200 text-red-900'
                }`}
              >
                {modFeedback.ok ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                )}
                <span>{modFeedback.msg}</span>
              </div>
            )}
          </div>
        </div>
      </Card>

      {/* 3 Câu hỏi bắt bẫy nhanh chuẩn đề HK1 */}
      <Card padding="md" className="space-y-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#E84A27] shrink-0" />
          <h4 className="text-sm font-bold text-[#1B263B]">
            3 Câu hỏi bắt bẫy hay ra thi HK1 (Xen phủ orbital)
          </h4>
        </div>

        <div className="space-y-3">
          {OVERLAP_BASIC_TRAPS.map((q, idx) => {
            const val = trapAnswers[q.id];
            const res = trapChecks[q.id];
            return (
              <div
                key={q.id}
                className="rounded-xl border border-slate-200 bg-[#F4F6F9] p-3.5 space-y-2.5"
              >
                <div className="text-xs sm:text-sm font-bold text-[#1B263B]">
                  Câu {idx + 1}. {q.prompt}
                </div>

                {q.givenZ && (
                  <div
                    data-testid={`ov-trap-z-${q.id}`}
                    className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-white border border-slate-200 px-2.5 py-1 text-xs font-semibold text-[#1B263B]"
                  >
                    <span className="font-bold text-[#E84A27]">Cho Z:</span>
                    <span className="font-mono">{q.givenZ}</span>
                  </div>
                )}

                {q.type === 'choice' ? (
                  <div
                    className="grid gap-2 min-w-0 box-border"
                    style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))' }}
                  >
                    {q.options.map((opt, optIdx) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          setTrapAnswers((p) => ({ ...p, [q.id]: optIdx }));
                          setTrapChecks((p) => ({ ...p, [q.id]: null }));
                          playSound('click', soundEnabled);
                        }}
                        className={`min-w-0 px-3 py-2 rounded-xl border text-xs sm:text-sm font-bold font-mono cursor-pointer transition ${
                          val === optIdx
                            ? 'bg-[#1B263B] text-white border-[#1B263B]'
                            : 'bg-white text-[#1B263B] border-slate-200 hover:border-[#E84A27]'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {[
                      { v: true, label: 'Đúng' },
                      { v: false, label: 'Sai' },
                    ].map((opt) => (
                      <button
                        key={String(opt.v)}
                        type="button"
                        onClick={() => {
                          setTrapAnswers((p) => ({ ...p, [q.id]: opt.v }));
                          setTrapChecks((p) => ({ ...p, [q.id]: null }));
                          playSound('click', soundEnabled);
                        }}
                        className={`px-4 py-1.5 rounded-xl border text-xs sm:text-sm font-semibold cursor-pointer transition ${
                          val === opt.v
                            ? 'bg-[#1B263B] text-white border-[#1B263B]'
                            : 'bg-white text-[#1B263B] border-slate-200 hover:border-[#E84A27]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2">
                  <Button variant="primary" size="sm" onClick={() => handleCheckTrap(q)}>
                    Kiểm tra
                  </Button>
                  {teacherMode && (
                    <Button
                      variant="amber"
                      size="sm"
                      onClick={() => {
                        setTrapAnswers((p) => ({ ...p, [q.id]: q.type === 'choice' ? q.ans : q.isTrue }));
                        setTrapChecks((p) => ({ ...p, [q.id]: { ok: true, msg: `Đáp án (GV): ${q.explain}` } }));
                        playSound('snap', soundEnabled);
                      }}
                    >
                      Hiện đáp án (GV)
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
    </div>
  );
}
