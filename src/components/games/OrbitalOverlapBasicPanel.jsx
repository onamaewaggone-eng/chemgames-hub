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
import { XenPhuSvg } from '../shared/Grade10TheoryDiagrams';
import { useSvgUid } from '../shared/ChemSvgPrimitives';
import {
  OVERLAP_BASIC_BUCKETS,
  OVERLAP_BASIC_MOLECULES,
  OVERLAP_BASIC_TRAPS,
  OVERLAP_MODIFY_CHALLENGES,
  OVERLAP_BASIC_Z_GIVEN,
} from '../../data/hk1BasicCh3Data';
import { playSound } from '../../utils/helpers';

/**
 * SVG minh họa 4 kiểu xen phủ orbital cơ bản HK1 dùng clipPath giao hình thật (từ file mẫu hinh-mau.html)
 */
function OverlapDiagramSvg({ bucketId }) {
  const kindMap = {
    ss_sigma: 'ss',
    sp_sigma: 'sp',
    pp_sigma: 'pp',
    pp_pi: 'pi',
  };
  return (
    <div className="w-full rounded-xl bg-slate-50 border border-slate-200 p-1.5 flex items-center justify-center">
      <XenPhuSvg
        kind={kindMap[bucketId] || 'ss'}
        className="w-full max-w-[200px] h-auto block select-none"
        testId={`ov-basic-${bucketId}`}
      />
    </div>
  );
}

/**
 * SVG xem trước động theo 3 thông số học sinh tự chọn (Orbital 1, Orbital 2, Kiểu xen phủ)
 * Dùng clipPath giao hình thật giống bộ vẽ dùng chung.
 */
function LiveOverlapBuilderSvg({ ao1, ao2, overlapMode }) {
  const uid = useSvgUid('liveov');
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

  const leftSigmaShapes =
    ao1 === 's'
      ? [{ cx: 132, cy: 62, rx: 34, ry: 34 }]
      : [
          { cx: 88, cy: 62, rx: 22, ry: 15 },
          { cx: 142, cy: 62, rx: 32, ry: 20 },
        ];
  const rightSigmaShapes =
    ao2 === 's'
      ? [{ cx: 188, cy: 62, rx: 34, ry: 34 }]
      : [
          { cx: 178, cy: 62, rx: 32, ry: 20 },
          { cx: 232, cy: 62, rx: 22, ry: 15 },
        ];

  return (
    <svg
      viewBox="0 0 320 140"
      data-testid="ov-mod-preview-svg"
      className="w-full h-36 rounded-xl bg-white border border-slate-200 select-none"
      role="img"
      aria-label={`Xem trước lắp ghép ${ao1} và ${ao2} kiểu ${overlapMode}`}
      fontFamily='"Inter Variable", Inter, system-ui, sans-serif'
    >
      <defs>
        <radialGradient id={`${uid}a`} cx="0.5" cy="0.5" r="0.55">
          <stop offset="0" stopColor="#BBD3FF" />
          <stop offset="1" stopColor="#3B78E7" />
        </radialGradient>
        <radialGradient id={`${uid}b`} cx="0.5" cy="0.5" r="0.55">
          <stop offset="0" stopColor="#FFD9BF" />
          <stop offset="1" stopColor="#E8743B" />
        </radialGradient>
        <clipPath id={`${uid}sig`}>
          {leftSigmaShapes.map((e, i) => (
            <ellipse key={i} cx={e.cx} cy={e.cy} rx={e.rx} ry={e.ry} />
          ))}
        </clipPath>
        <clipPath id={`${uid}pi`}>
          <ellipse cx="140" cy="34" rx="23" ry="25" />
          <ellipse cx="140" cy="90" rx="23" ry="25" />
        </clipPath>
      </defs>

      <line x1="18" y1="62" x2="302" y2="62" stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="4 4" />

      {(overlapMode === 'sigma' || overlapMode === 'both') && (
        <g opacity={overlapMode === 'both' && !invalidPiWithS ? 0.58 : 1}>
          <g fill={`url(#${uid}a)`} fillOpacity="0.72" stroke="#1D4ED8" strokeWidth="1.6">
            {leftSigmaShapes.map((e, i) => (
              <ellipse key={i} cx={e.cx} cy={e.cy} rx={e.rx} ry={e.ry} />
            ))}
          </g>
          <g fill={`url(#${uid}b)`} fillOpacity="0.72" stroke="#B4481A" strokeWidth="1.6">
            {rightSigmaShapes.map((e, i) => (
              <ellipse key={i} cx={e.cx} cy={e.cy} rx={e.rx} ry={e.ry} />
            ))}
          </g>
          <g clipPath={`url(#${uid}sig)`} fill="#0B8F63" fillOpacity="0.9">
            {rightSigmaShapes.map((e, i) => (
              <ellipse key={i} cx={e.cx} cy={e.cy} rx={e.rx} ry={e.ry} />
            ))}
          </g>
        </g>
      )}

      {(overlapMode === 'pi' || overlapMode === 'both') && !invalidPiWithS && (
        <g>
          <g fill={`url(#${uid}a)`} fillOpacity="0.72" stroke="#1D4ED8" strokeWidth="1.6">
            <ellipse cx="140" cy="34" rx="23" ry="25" />
            <ellipse cx="140" cy="90" rx="23" ry="25" />
          </g>
          <g fill={`url(#${uid}b)`} fillOpacity="0.72" stroke="#B4481A" strokeWidth="1.6">
            <ellipse cx="180" cy="34" rx="23" ry="25" />
            <ellipse cx="180" cy="90" rx="23" ry="25" />
          </g>
          <g clipPath={`url(#${uid}pi)`} fill="#0B8F63" fillOpacity="0.92">
            <ellipse cx="180" cy="34" rx="23" ry="25" />
            <ellipse cx="180" cy="90" rx="23" ry="25" />
          </g>
          <text x="252" y="38" fontSize="13" fontWeight="700" fill="#0B7A55">vùng π</text>
        </g>
      )}

      {overlapMode === 'pi' && invalidPiWithS && (
        <g>
          {ao1 === 's' ? (
            <circle cx="116" cy="62" r="28" fill="#FEF2F2" stroke="#B91C1C" strokeWidth="2" strokeDasharray="4 3" />
          ) : (
            <g fill="#FEF2F2" stroke="#B91C1C" strokeWidth="2" strokeDasharray="4 3">
              <ellipse cx="116" cy="36" rx="18" ry="22" />
              <ellipse cx="116" cy="88" rx="18" ry="22" />
            </g>
          )}
          {ao2 === 's' ? (
            <circle cx="204" cy="62" r="28" fill="#FEF2F2" stroke="#B91C1C" strokeWidth="2" strokeDasharray="4 3" />
          ) : (
            <g fill="#FEF2F2" stroke="#B91C1C" strokeWidth="2" strokeDasharray="4 3">
              <ellipse cx="204" cy="36" rx="18" ry="22" />
              <ellipse cx="204" cy="88" rx="18" ry="22" />
            </g>
          )}
          <text x="160" y="67" textAnchor="middle" fontSize="16" fontWeight="800" fill="#B91C1C">✕</text>
        </g>
      )}

      <circle cx={overlapMode === 'pi' ? 140 : ao1 === 's' ? 132 : 112} cy="62" r="4" fill="#1B263B" />
      <circle cx={overlapMode === 'pi' ? 180 : ao2 === 's' ? 188 : 208} cy="62" r="4" fill="#1B263B" />

      <text x="58" y="20" textAnchor="middle" fontSize="13" fontWeight="700" fill="#1D4ED8">
        AO 1: {ao1}
      </text>
      <text x="262" y="20" textAnchor="middle" fontSize="13" fontWeight="700" fill="#B4481A">
        AO 2: {ao2}
      </text>
      <text
        x="160"
        y="130"
        textAnchor="middle"
        fontSize="13"
        fontWeight="700"
        fill={invalidPiWithS ? '#B91C1C' : '#0B7A55'}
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
