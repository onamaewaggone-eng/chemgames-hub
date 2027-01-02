import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Check,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Sparkles,
  GraduationCap,
  Zap,
  ArrowRight,
  Lightbulb,
  AlertTriangle,
} from '../Icons';
import { Button, Card, Chip, Tabs } from '../shared/UiKit';
import { validateOxidationInput } from '../../data/balancingData';
import { useTeacherSessionInfo, useIsStudentView } from '../../utils/worksheetContext';
import { loadBaiLam, saveQuestionState, clearQuestionState } from '../../utils/luuBaiLam';
import { gcd, playSound } from '../../utils/helpers';

const SUP_OX_TO_PLAIN = {
  '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4',
  '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9',
  '⁺': '+', '⁻': '-', '⁄': '/', '/': '/',
};

function decodeSupOx(sup) {
  return String(sup || '').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁄/]/g, (ch) => SUP_OX_TO_PLAIN[ch] || ch);
}

const SUB_TO_NUM = { '₂': 2, '₃': 3, '₄': 4, '₅': 5, '₆': 6, '₇': 7, '₈': 8, '₉': 9 };

function detectSubscriptHint(leftExpr, rightExpr) {
  const combined = `${leftExpr || ''} ${rightExpr || ''}`;
  const m = combined.match(/([A-Z][a-z]?)([₂-₉])/);
  if (!m) return '';
  const el = m[1];
  const subChar = m[2];
  const n = SUB_TO_NUM[subChar] || 2;
  return `${el}${subChar} có chỉ số chân ${n} nên cần nhân ${n} nguyên tử ${el} trước khi tính số e.`;
}

function buildMultiplicationSummary(proc, mulNum, eq, isOxidation) {
  const applyList = proc?.applyCoeffs || [];
  if (!applyList.length || !Number.isFinite(mulNum) || mulNum <= 0) return [];
  const baseMul = Number(proc.multiplier) || 1;
  return applyList.map(({ side, index, coeff }) => {
    const term = side === 'r' ? eq.reactants?.[index] : eq.products?.[index];
    const formula = term?.f || '';
    // Tìm hệ số cơ sở trong bán phản ứng (coeff / baseMul nếu chia hết)
    const factor = coeff % baseMul === 0 ? coeff / baseMul : coeff;
    const computed = coeff % baseMul === 0 ? mulNum * factor : coeff;
    const exprText = coeff % baseMul === 0 ? `${mulNum}×${factor} = ${computed}` : `${computed}`;
    return {
      pos: side === 'r' ? index : (eq.reactants?.length || 0) + index,
      side,
      index,
      formula,
      computed,
      exprText,
      process: isOxidation ? 'ox' : 'red',
    };
  });
}

/**
 * Hiển thị biểu thức bán phản ứng Bước 2 với số oxi hóa đặt ngay chính giữa phía trên đầu nguyên tố,
 * phân biệt rõ màu Hệ số nguyên tử (to, đậm, nổi), Ký hiệu nguyên tố (text-lg..xl), Chỉ số chân (dính sát),
 * và Số oxi hóa (text-sm, chuẩn dấu trước số sau GDPT 2018).
 */
export function renderHalfReactionExpr(expr, coeffColorCls = 'text-[#E84A27]') {
  const raw = String(expr || '').trim();
  if (!raw) return null;

  const parts = raw.split(/\s*\+\s*/);
  return (
    <span className="inline-flex flex-wrap items-end gap-2" data-testid="step2-half-expr">
      {parts.map((part, pIdx) => {
        const coeffMatch = part.match(/^(\d+)?(.*)$/);
        const coeff = coeffMatch?.[1] || '';
        const body = coeffMatch?.[2] || part;

        const segments = [];
        const re = /([A-Z][a-z]?)([₀-₉]*)([⁺⁻⁰][⁰¹²³⁴⁵⁶⁷⁸⁹⁄/]*)/g;
        let lastIdx = 0;
        let m;
        while ((m = re.exec(body)) !== null) {
          if (m.index > lastIdx) {
            segments.push({ kind: 'text', value: body.slice(lastIdx, m.index) });
          }
          segments.push({
            kind: 'ox',
            el: m[1],
            sub: m[2] || '',
            ox: decodeSupOx(m[3]),
          });
          lastIdx = m.index + m[0].length;
        }
        if (lastIdx < body.length) {
          segments.push({ kind: 'text', value: body.slice(lastIdx) });
        }

        const hasOxSeg = segments.some((s) => s.kind === 'ox');

        return (
          <React.Fragment key={`hp_${pIdx}`}>
            {pIdx > 0 && <span className="text-lg sm:text-xl font-bold text-slate-500 leading-none pb-0.5">+</span>}
            {hasOxSeg ? (
              <span className="inline-flex items-end leading-none">
                {coeff ? (
                  <span
                    data-testid="step2-atom-coeff"
                    className={`text-lg sm:text-xl font-extrabold font-mono leading-none mr-0.5 ${coeffColorCls}`}
                    title="Hệ số nguyên tử trong bán phản ứng"
                  >
                    {coeff}
                  </span>
                ) : null}
                {segments.map((seg, sIdx) =>
                  seg.kind === 'ox' ? (
                    <span key={`seg_${sIdx}`} className="inline-flex items-end leading-none">
                      <span className="inline-flex flex-col items-center leading-none">
                        <span
                          data-testid="step2-ox-overhead"
                          className="text-xs sm:text-sm font-extrabold font-mono text-[#E84A27] leading-none mb-1 whitespace-nowrap"
                        >
                          {seg.ox}
                        </span>
                        <span className="text-lg sm:text-xl font-bold font-mono text-[#1B263B] leading-none">
                          {seg.el}
                        </span>
                      </span>
                      {seg.sub ? (
                        <span className="text-base sm:text-lg font-bold font-mono text-[#1B263B] leading-none -ml-0.5">
                          {seg.sub}
                        </span>
                      ) : null}
                    </span>
                  ) : (
                    <span key={`seg_${sIdx}`} className="text-lg sm:text-xl font-bold font-mono text-[#1B263B] leading-none">
                      {seg.value}
                    </span>
                  ),
                )}
              </span>
            ) : (
              <span className="text-lg sm:text-xl font-bold font-mono text-[#1B263B]">{part}</span>
            )}
          </React.Fragment>
        );
      })}
    </span>
  );
}

/**
 * Khung luyện "Thăng bằng Electron" 2 bước cho phương trình Oxi hóa – Khử (Lớp 10–12)
 * Tích hợp Chế độ GV hiển thị toàn bộ số oxi hóa, quá trình e và sơ đồ phân tách vai trò môi trường.
 */
export default function RedoxPracticePanel({
  eq,
  teacherMode,
  soundEnabled,
  onApplyCoeffs,
  mode = 'steps',
  redoSeq = 0,
}) {
  const teacherSession = useTeacherSessionInfo();
  const isStudentView = useIsStudentView();
  const roomCode = teacherSession?.roomCode || 'local';
  const redox = eq?.redoxData;
  const [teacherRevealed, setTeacherRevealed] = useState(false);

  // Bước 1: map { [slotKey]: string }
  const [oxInputs, setOxInputs] = useState({});
  const [step1Unlocked, setStep1Unlocked] = useState(false);
  const [step1Feedback, setStep1Feedback] = useState(null);

  // Bước 2: số e, hệ số nhân chéo, chọn chất khử / chất oxi hóa
  const [oxMul, setOxMul] = useState('');
  const [oxE, setOxE] = useState('');
  const [redMul, setRedMul] = useState('');
  const [redE, setRedE] = useState('');
  const [selReductant, setSelReductant] = useState('');
  const [selOxidant, setSelOxidant] = useState('');
  const [step2Passed, setStep2Passed] = useState(false);
  const [step2Feedback, setStep2Feedback] = useState(null);
  const hydratedEqIdRef = useRef('');
  const lastRedoSeqRef = useRef(redoSeq);

  useEffect(() => {
    const eqId = eq?.id || '';
    const isRedoTrigger = redoSeq !== lastRedoSeqRef.current;
    lastRedoSeqRef.current = redoSeq;
    setTeacherRevealed(false);

    if (!eqId) {
      hydratedEqIdRef.current = '';
      return;
    }

    if (isRedoTrigger) {
      clearQuestionState(roomCode, 'balance_redox_steps', eqId);
    }
    const saved = isRedoTrigger ? null : loadBaiLam(roomCode, 'balance_redox_steps').byId?.[eqId] || null;
    if (saved) {
      setOxInputs(saved.oxInputs && typeof saved.oxInputs === 'object' ? saved.oxInputs : {});
      setStep1Unlocked(Boolean(saved.step1Unlocked));
      setStep1Feedback(saved.step1Feedback ?? null);
      setOxMul(saved.oxMul ?? '');
      setOxE(saved.oxE ?? '');
      setRedMul(saved.redMul ?? '');
      setRedE(saved.redE ?? '');
      setSelReductant(saved.selReductant ?? '');
      setSelOxidant(saved.selOxidant ?? '');
      setStep2Passed(Boolean(saved.step2Passed));
      setStep2Feedback(saved.step2Feedback ?? null);
    } else {
      setOxInputs({});
      setStep1Unlocked(false);
      setStep1Feedback(null);
      setOxMul('');
      setOxE('');
      setRedMul('');
      setRedE('');
      setSelReductant('');
      setSelOxidant('');
      setStep2Passed(false);
      setStep2Feedback(null);
    }
    hydratedEqIdRef.current = eqId;
  }, [eq?.id, redoSeq, roomCode]);

  useEffect(() => {
    const eqId = eq?.id || '';
    if (!eqId || hydratedEqIdRef.current !== eqId) return;
    const hasOx = Object.values(oxInputs || {}).some((v) => String(v || '').trim() !== '');
    const hasAny =
      hasOx ||
      step1Unlocked ||
      Boolean(step1Feedback) ||
      Boolean(oxMul || oxE || redMul || redE || selReductant || selOxidant) ||
      step2Passed ||
      Boolean(step2Feedback);
    if (!hasAny && !loadBaiLam(roomCode, 'balance_redox_steps').byId?.[eqId]) return;
    saveQuestionState(roomCode, 'balance_redox_steps', eqId, {
      oxInputs,
      step1Unlocked,
      step1Feedback,
      oxMul,
      oxE,
      redMul,
      redE,
      selReductant,
      selOxidant,
      step2Passed,
      step2Feedback,
    });
  }, [
    eq?.id,
    roomCode,
    oxInputs,
    step1Unlocked,
    step1Feedback,
    oxMul,
    oxE,
    redMul,
    redE,
    selReductant,
    selOxidant,
    step2Passed,
    step2Feedback,
  ]);

  // Danh sách toàn bộ ô nhập số oxi hóa của phương trình
  const oxSlots = useMemo(() => {
    if (!redox?.tokens) return [];
    const list = [];
    Object.entries(redox.tokens).forEach(([termKey, tokenArr]) => {
      tokenArr.forEach((tok, idx) => {
        if (tok.el && tok.expectedOx !== undefined) {
          list.push({
            slotKey: `${termKey}_${idx}`,
            termKey,
            el: tok.el,
            expectedOx: tok.expectedOx,
          });
        }
      });
    });
    return list;
  }, [redox]);

  if (!eq?.isRedox || !redox || mode === 'quick') return null;

  const isStep2Open = Boolean(teacherMode || step1Unlocked);
  const showTeacherAnswers = Boolean(teacherMode && teacherRevealed);

  const handleCheckStep1 = () => {
    const errors = [];
    let firstPriorityMsg = null;

    for (const slot of oxSlots) {
      const val = oxInputs[slot.slotKey] || '';
      const res = validateOxidationInput(val, slot.expectedOx);
      if (!res.ok) {
        errors.push({ slotKey: slot.slotKey, el: slot.el, res });
        if (!firstPriorityMsg && (res.status === 'ion_style' || res.status === 'missing_sign' || res.status === 'zero_sign')) {
          firstPriorityMsg = res.msg;
        }
      }
    }

    if (errors.length === 0) {
      playSound('correct', soundEnabled);
      setStep1Unlocked(true);
      setStep1Feedback({
        ok: true,
        msg: 'Đúng toàn bộ số oxi hóa theo quy ước GDPT 2018. Đã mở khóa Bước 2 bên dưới.',
      });
    } else {
      playSound('wrong', soundEnabled);
      const first = errors[0];
      setStep1Feedback({
        ok: false,
        msg: firstPriorityMsg || `Kiểm tra lại số oxi hóa của ${first.el}: ${first.res.msg}`,
      });
    }
  };

  const handleHintStep1 = () => {
    const filled = {};
    oxSlots.forEach((s) => {
      filled[s.slotKey] = s.expectedOx;
    });
    setOxInputs(filled);
    setStep1Unlocked(true);
    setStep1Feedback({
      ok: true,
      msg: 'Đã gợi ý đầy đủ số oxi hóa (dấu trước, số sau) và mở khóa Bước 2.',
    });
    playSound('snap', soundEnabled);
  };

  const handleCheckStep2 = () => {
    const numOxE = Number(oxE);
    const numRedE = Number(redE);
    const numOxMul = Number(oxMul);
    const numRedMul = Number(redMul);

    if (!oxE || !redE || !oxMul || !redMul) {
      playSound('wrong', soundEnabled);
      return setStep2Feedback({
        ok: false,
        msg: 'Hãy điền đủ số electron nhường/nhận và hệ số nhân chéo cho cả 2 quá trình.',
      });
    }

    if (numOxE !== redox.oxidation.eCount || numRedE !== redox.reduction.eCount) {
      playSound('wrong', soundEnabled);
      return setStep2Feedback({
        ok: false,
        msg: isStudentView
          ? 'Số electron nhường hoặc nhận chưa khớp (nhớ nhân chỉ số nguyên tử nếu có), em kiểm tra lại rồi sửa nhé.'
          : `Số electron chưa khớp (nhớ nhân chỉ số nguyên tử nếu có: quá trình oxi hóa nhường ${redox.oxidation.eCount}e, quá trình khử nhận ${redox.reduction.eCount}e).`,
      });
    }

    if (numOxMul * numOxE !== numRedMul * numRedE) {
      playSound('wrong', soundEnabled);
      return setStep2Feedback({
        ok: false,
        msg: 'Tổng số electron nhường chưa bằng tổng số electron nhận sau khi nhân chéo.',
      });
    }

    const g = gcd(numOxMul, numRedMul);
    if (g > 1 || numOxMul !== redox.oxidation.multiplier || numRedMul !== redox.reduction.multiplier) {
      playSound('wrong', soundEnabled);
      return setStep2Feedback({
        ok: false,
        msg: isStudentView
          ? `Hệ số nhân chéo chưa tối giản (cùng chia hết cho ${g}), em rút gọn lại nhé.`
          : `Hệ số nhân chéo chưa tối giản (cùng chia hết cho ${g}) – rút gọn về ${redox.oxidation.multiplier} và ${redox.reduction.multiplier}!`,
      });
    }

    if (!selReductant || !selOxidant) {
      playSound('wrong', soundEnabled);
      return setStep2Feedback({
        ok: false,
        msg: 'Hãy bấm chọn đúng Chất khử và Chất oxi hóa ở 2 nút chọn nhanh bên dưới.',
      });
    }

    if (selReductant !== redox.reductant || selOxidant !== redox.oxidant) {
      playSound('wrong', soundEnabled);
      return setStep2Feedback({
        ok: false,
        msg: 'Vai trò Chất khử / Chất oxi hóa chưa đúng ("Khử cho – O nhận": chất có số oxi hóa tăng là chất khử, giảm là chất oxi hóa).',
      });
    }

    playSound('correct', soundEnabled);
    setStep2Passed(true);
    setStep2Feedback({
      ok: true,
      msg: 'Đúng. Đã cân bằng đúng quá trình cho – nhận electron. Hãy bấm "Đưa hệ số lên phương trình" để điền tự động và hoàn tất các chất môi trường.',
    });
  };

  const renderAnnotatedSpecies = (term, termKey) => {
    const tokens = redox.tokens[termKey];
    if (!tokens) {
      return <span className="text-sm sm:text-base font-bold font-mono text-slate-500">{term.f}</span>;
    }

    const allMuted = tokens.every((t) => t.muted);
    if (allMuted) {
      return (
        <div className="flex flex-col items-center justify-end px-2.5 py-1.5 rounded-xl bg-slate-100 border border-slate-200">
          <span className="text-xs font-semibold text-slate-500 leading-none mb-1">không đổi</span>
          <span className="text-sm sm:text-base font-bold font-mono text-slate-700">{term.f}</span>
          {tokens[0]?.envNote && (
            <span className="text-xs font-semibold text-amber-800 mt-0.5">{tokens[0].envNote}</span>
          )}
        </div>
      );
    }

    const envAnnotations = tokens.filter((t) => t.envNote).map((t) => t.envNote);

    return (
      <div className="flex flex-col items-center px-3 py-2 rounded-xl bg-white border border-slate-200 shadow-2xs">
        <div className="flex items-end">
          {tokens.map((tok, i) => {
            if (!tok.el || tok.expectedOx === undefined) {
              const isLeadingSub = /^[₀-₉]/.test(tok.text || '');
              return (
                <span
                  key={i}
                  className={`text-lg sm:text-xl font-bold font-mono text-[#1B263B] pb-0.5 leading-none ${
                    isLeadingSub ? '-ml-0.5' : ''
                  }`}
                >
                  {tok.text}
                </span>
              );
            }
            const slotKey = `${termKey}_${i}`;
            const curVal = showTeacherAnswers ? tok.expectedOx : (oxInputs[slotKey] ?? '');
            const checkRes = curVal ? validateOxidationInput(curVal, tok.expectedOx) : null;
            const inputBorder = showTeacherAnswers
              ? 'border-amber-400 bg-amber-50 text-amber-900'
              : checkRes?.ok
              ? 'border-emerald-400 bg-emerald-50 text-emerald-800'
              : checkRes && !checkRes.ok && step1Feedback && !step1Feedback.ok
              ? 'border-red-400 bg-red-50 text-red-700'
              : 'border-slate-300 bg-slate-50 text-[#1B263B] focus:border-[#E84A27] focus:bg-white';

            return (
              <div key={i} className="inline-flex flex-col items-center mx-0.5">
                <input
                  type="text"
                  data-testid={`ox-input-${slotKey}`}
                  readOnly={showTeacherAnswers}
                  value={curVal}
                  onChange={(e) => {
                    setOxInputs((prev) => ({ ...prev, [slotKey]: e.target.value }));
                    setStep1Feedback(null);
                  }}
                  placeholder={tok.hintBadge ? tok.hintBadge : '?'}
                  aria-label={`Số oxi hóa của ${tok.el} trong ${term.f}`}
                  className={`w-14 h-8 text-center text-sm font-extrabold font-mono rounded-lg border outline-none transition mb-1 ${inputBorder}`}
                />
                <span className="text-lg sm:text-xl font-bold font-mono text-[#1B263B] underline decoration-2 decoration-amber-400 underline-offset-4 leading-none pb-0.5">
                  {tok.text}
                </span>
              </div>
            );
          })}
        </div>
        {envAnnotations.length > 0 && (
          <span className="text-xs font-semibold text-amber-900 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded mt-1">
            {envAnnotations.join(' · ')}
          </span>
        )}
      </div>
    );
  };

  return (
    <Card
      padding="md"
      data-testid="redox-practice-panel"
      className="bg-slate-50/70 space-y-3.5 p-3 sm:p-4"
    >
      {/* Header + nút Điền mẫu GV / Ẩn đáp án */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-[#1B263B] text-amber-300 flex items-center justify-center shrink-0">
            <Zap className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs sm:text-sm font-bold text-[#1B263B]">
              Luyện thăng bằng Electron (Oxi hóa – Khử)
            </div>
            <div className="text-xs font-normal text-slate-600">
              Quy ước GDPT 2018: số oxi hóa viết <b>dấu trước, số sau</b> (<span className="font-mono">+1, +2, +5, −2, 0</span>)
            </div>
          </div>
        </div>

        {teacherMode && (
          <Button
            variant={teacherRevealed ? 'secondary' : 'amber'}
            size="sm"
            data-testid="redox-teacher-reveal-btn"
            onClick={() => {
              setTeacherRevealed((v) => !v);
              playSound('click', soundEnabled);
            }}
            leftIcon={<GraduationCap className="w-3.5 h-3.5" />}
          >
            {teacherRevealed ? 'Ẩn đáp án' : 'Điền mẫu GV'}
          </Button>
        )}
      </div>

      <div className="space-y-4">
          {/* ==================== BƯỚC 1: XÁC ĐỊNH SỐ OXI HÓA ==================== */}
          <Card padding="md" className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Chip tone="navy">Bước 1</Chip>
                <span className="text-xs sm:text-sm font-bold text-[#1B263B]">
                  Điền số oxi hóa trên đầu các nguyên tố thay đổi
                </span>
              </div>
              {!showTeacherAnswers && (
                <div className="flex items-center gap-1.5">
                  <Button
                    variant="amber"
                    size="sm"
                    data-testid="redox-step1-hint-btn"
                    onClick={handleHintStep1}
                    leftIcon={<HelpCircle className="w-3.5 h-3.5" />}
                  >
                    Gợi ý bước 1
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    data-testid="redox-step1-check-btn"
                    onClick={handleCheckStep1}
                    leftIcon={<Check className="w-3.5 h-3.5" />}
                  >
                    Kiểm tra Bước 1
                  </Button>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-end justify-center gap-2 py-2 bg-slate-50 rounded-xl border border-slate-200 px-3">
              {eq.reactants.map((r, i) => (
                <React.Fragment key={`ox_r_${i}`}>
                  {i > 0 && <span className="text-base font-bold text-slate-500 pb-2">+</span>}
                  {renderAnnotatedSpecies(r, `r${i}`)}
                </React.Fragment>
              ))}
              <span className="text-xl font-bold font-mono text-[#1B263B] pb-2 px-1">→</span>
              {eq.products.map((p, i) => (
                <React.Fragment key={`ox_p_${i}`}>
                  {i > 0 && <span className="text-base font-bold text-slate-500 pb-2">+</span>}
                  {renderAnnotatedSpecies(p, `p${i}`)}
                </React.Fragment>
              ))}
            </div>

            {step1Feedback && !showTeacherAnswers && (
              <div
                data-testid="redox-step1-feedback"
                className={`rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold border flex items-start gap-2 ${
                  step1Feedback.ok
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-red-50 border-red-200 text-red-800'
                }`}
              >
                {step1Feedback.ok ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                )}
                <span>{step1Feedback.msg}</span>
              </div>
            )}
          </Card>

          {/* ==================== BƯỚC 2: QUÁ TRÌNH NHƯỜNG – NHẬN E & NHÂN CHÉO ==================== */}
          {isStep2Open ? (
            <Card
              padding="md"
              data-testid="redox-step2-box"
              className="space-y-3.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Chip tone="navy">Bước 2</Chip>
                  <span className="text-xs sm:text-sm font-bold text-[#1B263B]">
                    Viết quá trình nhường – nhận e, nhân chéo &amp; nhận diện vai trò
                  </span>
                </div>
              </div>

              <div className="space-y-3">
                {/* Dòng 1: Quá trình oxi hóa (Chất khử — Tông Cam) */}
                {(() => {
                  const activeOxMul = showTeacherAnswers ? redox.oxidation.multiplier : Number(oxMul);
                  const oxSummary = buildMultiplicationSummary(redox.oxidation, activeOxMul, eq, true);
                  const oxSubHint = detectSubscriptHint(redox.oxidation.leftExpr, redox.oxidation.rightExpr);
                  return (
                    <div className="bg-orange-50/70 border border-orange-200 rounded-xl px-4 py-3.5 space-y-2.5">
                      <div className="flex flex-wrap items-center gap-2.5 text-base">
                        <span className="inline-flex items-center gap-1.5 font-bold text-[#9A3412] text-xs sm:text-sm">
                          <span className="px-2 py-0.5 rounded-lg bg-[#E84A27] text-white text-xs font-extrabold">Oxi hóa</span>
                          <span>Nhường e:</span>
                        </span>
                        <div className="flex flex-wrap items-end gap-2.5 font-mono font-bold text-[#1B263B]">
                          <div className="flex flex-col items-center">
                            <span className="text-[11px] font-sans font-bold text-[#E84A27] mb-0.5">Hệ số nhân</span>
                            <input
                              type="number"
                              min={1}
                              max={99}
                              data-testid="ox-mul-input"
                              readOnly={showTeacherAnswers}
                              value={showTeacherAnswers ? redox.oxidation.multiplier : oxMul}
                              onChange={(e) => {
                                setOxMul(e.target.value);
                                setStep2Passed(false);
                                setStep2Feedback(null);
                              }}
                              placeholder="?"
                              aria-label="Hệ số nhân quá trình oxi hóa"
                              className="w-13 h-10 text-center text-base rounded-xl border-2 border-orange-300 bg-white text-[#E84A27] font-extrabold tabular-nums outline-none focus:border-[#E84A27]"
                            />
                          </div>
                          <span className="text-orange-500 font-extrabold text-lg pb-1.5">× |</span>
                          <span className="pb-1">{renderHalfReactionExpr(redox.oxidation.leftExpr, 'text-[#E84A27]')}</span>
                          <span className="text-lg pb-1">→</span>
                          <span className="pb-1">{renderHalfReactionExpr(redox.oxidation.rightExpr, 'text-[#E84A27]')}</span>
                          <span className="text-lg pb-1">+</span>
                          <div className="flex flex-col items-center">
                            <span className="text-[11px] font-sans font-bold text-[#E84A27] mb-0.5">Số e</span>
                            <input
                              type="number"
                              min={1}
                              max={99}
                              data-testid="ox-e-input"
                              readOnly={showTeacherAnswers}
                              value={showTeacherAnswers ? redox.oxidation.eCount : oxE}
                              onChange={(e) => {
                                setOxE(e.target.value);
                                setStep2Passed(false);
                                setStep2Feedback(null);
                              }}
                              placeholder="?"
                              aria-label="Số electron nhường"
                              className="w-13 h-10 text-center text-base rounded-xl border border-orange-300 bg-white text-[#1B263B] font-extrabold tabular-nums outline-none focus:border-[#E84A27]"
                            />
                          </div>
                          <span className="text-lg pb-1.5">e</span>
                        </div>
                      </div>

                      {oxSubHint && (
                        <div className="text-xs font-semibold text-orange-900/90 bg-white/80 border border-orange-200/80 rounded-lg px-2.5 py-1 inline-block">
                          <Lightbulb className="w-3.5 h-3.5 inline-block mr-1 align-[-2px] text-amber-600 shrink-0" />{oxSubHint}
                        </div>
                      )}

                      {oxSummary.length > 0 && (
                        <div
                          data-testid="ox-multiply-summary"
                          className="flex flex-wrap items-center gap-2 text-xs sm:text-sm bg-white border border-orange-200 rounded-xl px-3 py-2 text-[#1B263B]"
                        >
                          <span className="font-bold text-[#E84A27]">⇒ Nhân lên PTHH:</span>
                          {oxSummary.map((item, idx) => (
                            <span
                              key={`oxs_${idx}`}
                              title={`Phép nhân: ${item.exprText}`}
                              className="inline-flex items-center gap-1 bg-orange-50 border border-orange-200 rounded-lg px-2 py-0.5 font-mono font-bold text-orange-950"
                            >
                              <span>điền <b className="text-[#E84A27]">{item.computed}</b> vào <b>{item.formula}</b></span>
                              <span className="text-[11px] font-semibold text-orange-700">({item.exprText})</span>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })()}

                {/* Dòng 2: Quá trình khử (Chất oxi hóa — Tông Chàm/Tím) */}
                {(() => {
                  const activeRedMul = showTeacherAnswers ? redox.reduction.multiplier : Number(redMul);
                  const redSummary = buildMultiplicationSummary(redox.reduction, activeRedMul, eq, false);
                  const redSubHint = detectSubscriptHint(redox.reduction.leftExpr, redox.reduction.rightExpr);
                  return (
                    <div className="bg-indigo-50/70 border border-indigo-200 rounded-xl px-4 py-3.5 space-y-2.5">
                      <div className="flex flex-wrap items-center gap-2.5 text-base">
                        <span className="inline-flex items-center gap-1.5 font-bold text-indigo-950 text-xs sm:text-sm">
                          <span className="px-2 py-0.5 rounded-lg bg-indigo-600 text-white text-xs font-extrabold">Khử</span>
                          <span>Nhận e:</span>
                        </span>
                        <div className="flex flex-wrap items-end gap-2.5 font-mono font-bold text-[#1B263B]">
                          <div className="flex flex-col items-center">
                            <span className="text-[11px] font-sans font-bold text-indigo-700 mb-0.5">Hệ số nhân</span>
                            <input
                              type="number"
                              min={1}
                              max={99}
                              data-testid="red-mul-input"
                              readOnly={showTeacherAnswers}
                              value={showTeacherAnswers ? redox.reduction.multiplier : redMul}
                              onChange={(e) => {
                                setRedMul(e.target.value);
                                setStep2Passed(false);
                                setStep2Feedback(null);
                              }}
                              placeholder="?"
                              aria-label="Hệ số nhân quá trình khử"
                              className="w-13 h-10 text-center text-base rounded-xl border-2 border-indigo-300 bg-white text-indigo-700 font-extrabold tabular-nums outline-none focus:border-indigo-600"
                            />
                          </div>
                          <span className="text-indigo-500 font-extrabold text-lg pb-1.5">× |</span>
                          <span className="pb-1">{renderHalfReactionExpr(redox.reduction.leftExpr, 'text-indigo-700')}</span>
                          <span className="text-lg pb-1">+</span>
                          <div className="flex flex-col items-center">
                            <span className="text-[11px] font-sans font-bold text-indigo-700 mb-0.5">Số e</span>
                            <input
                              type="number"
                              min={1}
                              max={99}
                              data-testid="red-e-input"
                              readOnly={showTeacherAnswers}
                              value={showTeacherAnswers ? redox.reduction.eCount : redE}
                              onChange={(e) => {
                                setRedE(e.target.value);
                                setStep2Passed(false);
                                setStep2Feedback(null);
                              }}
                              placeholder="?"
                              aria-label="Số electron nhận"
                              className="w-13 h-10 text-center text-base rounded-xl border border-indigo-300 bg-white text-[#1B263B] font-extrabold tabular-nums outline-none focus:border-indigo-600"
                            />
                          </div>
                          <span className="text-lg pb-1.5">e</span>
                          <span className="text-lg pb-1">→</span>
                          <span className="pb-1">{renderHalfReactionExpr(redox.reduction.rightExpr, 'text-indigo-700')}</span>
                        </div>
                      </div>

                      {redSubHint && (
                        <div className="text-xs font-semibold text-indigo-900/90 bg-white/80 border border-indigo-200/80 rounded-lg px-2.5 py-1 inline-block">
                          <Lightbulb className="w-3.5 h-3.5 inline-block mr-1 align-[-2px] text-amber-600 shrink-0" />{redSubHint}
                        </div>
                      )}

                      {redSummary.length > 0 && (
                        <div
                          data-testid="red-multiply-summary"
                          className="flex flex-wrap items-center gap-2 text-xs sm:text-sm bg-white border border-indigo-200 rounded-xl px-3 py-2 text-[#1B263B]"
                        >
                          <span className="font-bold text-indigo-700">⇒ Nhân lên PTHH:</span>
                          {redSummary.map((item, idx) => (
                            <span
                              key={`reds_${idx}`}
                              title={`Phép nhân: ${item.exprText}`}
                              className="inline-flex items-center gap-1 bg-indigo-50 border border-indigo-200 rounded-lg px-2 py-0.5 font-mono font-bold text-indigo-950"
                            >
                              <span>điền <b className="text-indigo-700">{item.computed}</b> vào <b>{item.formula}</b></span>
                              <span className="text-[11px] font-semibold text-indigo-600">({item.exprText})</span>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })()}

                {/* Cảnh báo đặt hệ số sản phẩm trước với chất kiêm môi trường hoặc tự oxi hóa – khử */}
                {(redox.acidRole || eq.redoxCategory === 'dual_role' || eq.redoxCategory === 'disproportionation') && (
                  <div
                    data-testid="dual-role-product-first-note"
                    className="rounded-xl bg-amber-50 border border-amber-300 px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-amber-950"
                  >
                    <AlertTriangle className="w-3.5 h-3.5 inline-block mr-1 align-[-2px] text-amber-700 shrink-0" /><b>Đặt hệ số sơ khởi bên sản phẩm trước.</b> Không đặt thẳng hệ số e vào{' '}
                    <span className="font-mono font-bold">
                      {redox.acidRole?.acidLabel || redox.oxidant}
                    </span>{' '}
                    vì còn phần làm môi trường tạo muối (hoặc tổng hệ số từ hai sản phẩm).
                  </div>
                )}
              </div>

              {/* 2 nút chọn nhanh vai trò Chất khử & Chất oxi hóa */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                <div className="bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 flex items-center gap-1.5 flex-nowrap overflow-x-auto">
                  <span className="text-[11px] font-bold text-[#1B263B] whitespace-nowrap shrink-0">Chất khử:</span>
                  {redox.roleOptions.map((opt) => {
                    const active = showTeacherAnswers ? redox.reductant === opt : selReductant === opt;
                    return (
                      <button
                        key={`rk_${opt}`}
                        type="button"
                        data-testid={`role-reductant-${opt}`}
                        disabled={showTeacherAnswers}
                        onClick={() => {
                          setSelReductant(opt);
                          setStep2Passed(false);
                          setStep2Feedback(null);
                          playSound('click', soundEnabled);
                        }}
                        className={`px-2 py-1 rounded-lg text-xs font-mono border whitespace-nowrap shrink-0 cursor-pointer transition ${
                          active
                            ? 'bg-[#1B263B] text-white border-[#1B263B] font-bold'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100 font-semibold'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 flex items-center gap-1.5 flex-nowrap overflow-x-auto">
                  <span className="text-[11px] font-bold text-[#1B263B] whitespace-nowrap shrink-0">Chất oxi hóa:</span>
                  {redox.roleOptions.map((opt) => {
                    const active = showTeacherAnswers ? redox.oxidant === opt : selOxidant === opt;
                    return (
                      <button
                        key={`oxh_${opt}`}
                        type="button"
                        data-testid={`role-oxidant-${opt}`}
                        disabled={showTeacherAnswers}
                        onClick={() => {
                          setSelOxidant(opt);
                          setStep2Passed(false);
                          setStep2Feedback(null);
                          playSound('click', soundEnabled);
                        }}
                        className={`px-2 py-1 rounded-lg text-xs font-mono border whitespace-nowrap shrink-0 cursor-pointer transition ${
                          active
                            ? 'bg-[#1B263B] text-white border-[#1B263B] font-bold'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100 font-semibold'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {!showTeacherAnswers && (
                  <Button
                    variant="primary"
                    size="md"
                    data-testid="redox-step2-check-btn"
                    onClick={handleCheckStep2}
                    leftIcon={<Check className="w-4 h-4" />}
                  >
                    Kiểm tra Bước 2
                  </Button>
                )}

                {(step2Passed || teacherMode) && (
                  <Button
                    variant="navy"
                    size="md"
                    data-testid="redox-apply-coeffs-btn"
                    onClick={() => onApplyCoeffs(eq)}
                    rightIcon={<ArrowRight className="w-4 h-4" />}
                  >
                    Đưa hệ số lên phương trình
                  </Button>
                )}
              </div>

              {step2Feedback && !showTeacherAnswers && (
                <div
                  data-testid="redox-step2-feedback"
                  className={`rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold border flex items-start gap-2 ${
                    step2Feedback.ok
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : 'bg-red-50 border-red-200 text-red-800'
                  }`}
                >
                  {step2Feedback.ok ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  )}
                  <span>{step2Feedback.msg}</span>
                </div>
              )}

              {/* Phân tích lượng acid làm môi trường vs chất oxi hóa/khử khi bật Chế độ GV */}
              {teacherMode && (
                <div
                  data-testid="teacher-redox-breakdown"
                  className="bg-amber-50 border border-amber-200 rounded-2xl p-3.5 space-y-2 text-xs text-amber-950"
                >
                  <div className="flex items-center gap-1.5 font-bold text-amber-900">
                    <GraduationCap className="w-4 h-4 text-amber-700" />
                    <span>Ghi chú giảng dạy GV – Tách vai trò &amp; Đáp án chuẩn</span>
                  </div>

                  {redox.acidRole ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div className="bg-white rounded-xl p-2.5 border border-amber-200 flex items-start gap-2">
                        <ArrowRight className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                        <div>
                          <div className="font-bold text-[#1B263B]">
                            Tham gia cho/nhận e:{' '}
                            <span className="font-mono">
                              {redox.acidRole.oxQty}/{redox.acidRole.total} {redox.acidRole.acidLabel}
                            </span>
                          </div>
                          <div className="text-slate-600">{redox.acidRole.oxTarget}</div>
                        </div>
                      </div>
                      <div className="bg-white rounded-xl p-2.5 border border-amber-200 flex items-start gap-2">
                        <ArrowRight className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                        <div>
                          <div className="font-bold text-[#1B263B]">
                            Đóng vai trò môi trường:{' '}
                            <span className="font-mono">
                              {redox.acidRole.envQty}/{redox.acidRole.total} {redox.acidRole.acidLabel}
                            </span>
                          </div>
                          <div className="text-slate-600">{redox.acidRole.envTarget}</div>
                        </div>
                      </div>
                    </div>
                  ) : redox.roleSummary ? (
                    <div className="bg-white rounded-xl px-3 py-2 border border-amber-200 font-semibold text-slate-800">
                      <b>Phân tích tách vai trò:</b> {redox.roleSummary}
                    </div>
                  ) : (
                    <div className="bg-white rounded-xl px-3 py-2 border border-amber-200 font-semibold text-slate-800">
                      <b>Phân tích vai trò:</b>{' '}
                      {redox.reductant === redox.oxidant ? (
                        <>
                          <span className="font-mono font-bold">{redox.reductant}</span> tự oxi hóa – khử (nhường{' '}
                          {redox.oxidation.eCount}e × {redox.oxidation.multiplier} và nhận {redox.reduction.eCount}e ×{' '}
                          {redox.reduction.multiplier}).
                        </>
                      ) : (
                        <>
                          Chất khử: <span className="font-mono font-bold">{redox.reductant}</span> (nhường{' '}
                          {redox.oxidation.eCount}e × {redox.oxidation.multiplier}) · Chất oxi hóa:{' '}
                          <span className="font-mono font-bold">{redox.oxidant}</span> (nhận {redox.reduction.eCount}e ×{' '}
                          {redox.reduction.multiplier}).
                        </>
                      )}
                    </div>
                  )}

                  {eq.environmentNote && (
                    <div
                      data-testid="teacher-environment-note"
                      className="bg-white rounded-xl px-3 py-2 border border-amber-200 font-semibold text-slate-800"
                    >
                      <b>Phân vai trò &amp; Chất môi trường:</b> {eq.environmentNote}
                    </div>
                  )}

                  <div className="bg-white rounded-xl px-3 py-2 border border-amber-200 font-bold text-[#1B263B]">
                    Phương trình cân bằng hoàn chỉnh:{' '}
                    <span className="font-mono">
                      {eq.reactants
                        .map((r, i) => `${eq.answerCoeffs[i] > 1 ? `${eq.answerCoeffs[i]} ` : ''}${r.f}`)
                        .join(' + ')}{' '}
                      →{' '}
                      {eq.products
                        .map(
                          (p, i) =>
                            `${
                              eq.answerCoeffs[eq.reactants.length + i] > 1
                                ? `${eq.answerCoeffs[eq.reactants.length + i]} `
                                : ''
                            }${p.f}`,
                        )
                        .join(' + ')}
                    </span>
                  </div>
                </div>
              )}
            </Card>
          ) : (
            <div
              data-testid="redox-step2-locked"
              className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-xs font-semibold text-slate-600 flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
              <span>
                Bước 2 (Viết quá trình cho – nhận e &amp; nhân chéo) sẽ tự động mở sau khi hoàn thành Bước 1 hoặc bấm &ldquo;Gợi ý bước 1&rdquo;.
              </span>
            </div>
          )}
      </div>
    </Card>
  );
}
