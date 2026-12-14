import React, { useState, useEffect, useMemo } from 'react';
import {
  Check,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Sparkles,
  GraduationCap,
  Zap,
  ArrowRight,
} from '../Icons';
import { Button, Card, Chip, Tabs } from '../shared/UiKit';
import { validateOxidationInput } from '../../data/balancingData';
import { gcd, playSound } from '../../utils/helpers';

const SUP_OX_TO_PLAIN = {
  '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4',
  '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9',
  '⁺': '+', '⁻': '-', '⁄': '/', '/': '/',
};

function decodeSupOx(sup) {
  return String(sup || '').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁄/]/g, (ch) => SUP_OX_TO_PLAIN[ch] || ch);
}

/**
 * Hiển thị biểu thức bán phản ứng Bước 2 với số oxi hóa đặt ngay chính giữa phía trên đầu nguyên tố
 * (đồng bộ quy ước GDPT 2018 dấu trước, số sau; hỗ trợ cả phân số như -1/2, +8/3 và biểu thức nhiều hạng tử).
 */
export function renderHalfReactionExpr(expr) {
  const raw = String(expr || '').trim();
  if (!raw) return null;

  const parts = raw.split(/\s*\+\s*/);
  return (
    <span className="inline-flex flex-wrap items-center gap-1.5" data-testid="step2-half-expr">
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
            {pIdx > 0 && <span className="leading-none">+</span>}
            {hasOxSeg ? (
              <span className="inline-flex items-end leading-none">
                {coeff ? <span className="leading-none mr-px">{coeff}</span> : null}
                {segments.map((seg, sIdx) =>
                  seg.kind === 'ox' ? (
                    <span key={`seg_${sIdx}`} className="inline-flex items-end leading-none">
                      <span className="inline-flex flex-col items-center leading-none">
                        <span
                          data-testid="step2-ox-overhead"
                          className="text-[10px] font-bold font-mono text-[#E84A27] leading-none mb-0.5 whitespace-nowrap"
                        >
                          {seg.ox}
                        </span>
                        <span className="leading-none">{seg.el}</span>
                      </span>
                      {seg.sub ? <span className="leading-none">{seg.sub}</span> : null}
                    </span>
                  ) : (
                    <span key={`seg_${sIdx}`} className="leading-none">
                      {seg.value}
                    </span>
                  ),
                )}
              </span>
            ) : (
              <span>{part}</span>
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
}) {
  const redox = eq?.redoxData;
  const [practiceMode, setPracticeMode] = useState('steps'); // 'steps' | 'quick'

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

  useEffect(() => {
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
  }, [eq?.id]);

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

  if (!eq?.isRedox || !redox) return null;

  const isStep2Open = Boolean(teacherMode || step1Unlocked);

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
        msg: 'Chuẩn xác toàn bộ số oxi hóa theo quy ước GDPT 2018! Đã mở khóa Bước 2 bên dưới.',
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
        msg: `Số electron chưa khớp (nhớ nhân chỉ số nguyên tử nếu có: quá trình oxi hóa nhường ${redox.oxidation.eCount}e, quá trình khử nhận ${redox.reduction.eCount}e).`,
      });
    }

    if (numOxMul * numOxE !== numRedMul * numRedE) {
      playSound('wrong', soundEnabled);
      return setStep2Feedback({
        ok: false,
        msg: 'Tổng số electron nhường chưa bằng tổng số electron nhận sau khi nhân chéo!',
      });
    }

    const g = gcd(numOxMul, numRedMul);
    if (g > 1 || numOxMul !== redox.oxidation.multiplier || numRedMul !== redox.reduction.multiplier) {
      playSound('wrong', soundEnabled);
      return setStep2Feedback({
        ok: false,
        msg: `Hệ số nhân chéo chưa tối giản (cùng chia hết cho ${g}) — rút gọn về ${redox.oxidation.multiplier} và ${redox.reduction.multiplier}!`,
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
      msg: 'Xuất sắc! Đã cân bằng đúng quá trình cho – nhận electron. Hãy bấm "Đưa hệ số lên phương trình" để điền tự động và hoàn tất các chất môi trường!',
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
      <div className="flex flex-col items-center px-2.5 py-1.5 rounded-xl bg-white border border-slate-200 shadow-2xs">
        <div className="flex items-end gap-0.5">
          {tokens.map((tok, i) => {
            if (!tok.el || tok.expectedOx === undefined) {
              return (
                <span key={i} className="text-base font-bold font-mono text-[#1B263B] pb-0.5 leading-none">
                  {tok.text}
                </span>
              );
            }
            const slotKey = `${termKey}_${i}`;
            const curVal = teacherMode ? tok.expectedOx : (oxInputs[slotKey] ?? '');
            const checkRes = curVal ? validateOxidationInput(curVal, tok.expectedOx) : null;
            const inputBorder = teacherMode
              ? 'border-amber-400 bg-amber-50 text-amber-900'
              : checkRes?.ok
              ? 'border-emerald-400 bg-emerald-50 text-emerald-800'
              : checkRes && !checkRes.ok && step1Feedback && !step1Feedback.ok
              ? 'border-red-400 bg-red-50 text-red-700'
              : 'border-slate-300 bg-slate-50 text-[#1B263B] focus:border-[#E84A27] focus:bg-white';

            return (
              <div key={i} className="flex flex-col items-center mx-0.5">
                <input
                  type="text"
                  data-testid={`ox-input-${slotKey}`}
                  readOnly={teacherMode}
                  value={curVal}
                  onChange={(e) => {
                    setOxInputs((prev) => ({ ...prev, [slotKey]: e.target.value }));
                    setStep1Feedback(null);
                  }}
                  placeholder={tok.hintBadge ? tok.hintBadge : '?'}
                  aria-label={`Số oxi hóa của ${tok.el} trong ${term.f}`}
                  className={`w-11 h-6 text-center text-xs font-bold font-mono rounded-md border outline-none transition mb-1 ${inputBorder}`}
                />
                <span className="text-base font-bold font-mono text-[#1B263B] underline decoration-2 decoration-amber-400 underline-offset-4 leading-none pb-0.5">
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
      padding="lg"
      data-testid="redox-practice-panel"
      className="bg-slate-50/70 space-y-4"
    >
      {/* Header + nút chuyển chế độ */}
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
              Quy ước GDPT 2018: số oxi hóa viết <b>dấu trước, số sau</b> (<span className="font-mono">+1, +2, +5, -2, 0</span>)
            </div>
          </div>
        </div>

        <Tabs
          value={practiceMode}
          onChange={(nextMode) => {
            setPracticeMode(nextMode);
            playSound('click', soundEnabled);
          }}
          data-testid="redox-mode-toggle"
          items={[
            { id: 'steps', label: 'Luyện từng bước e' },
            { id: 'quick', label: 'Cân nhanh hệ số' },
          ]}
        />
      </div>

      {practiceMode === 'quick' && !teacherMode ? (
        <div className="text-xs font-semibold text-slate-600 bg-white rounded-xl border border-slate-200 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <span>Đang ẩn khung hướng dẫn để tự cân nhanh hệ số trực tiếp ở phương trình phía trên.</span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setPracticeMode('steps')}
            rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
            className="text-[#1B263B]"
          >
            Mở lại khung luyện e
          </Button>
        </div>
      ) : (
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
              {!teacherMode && (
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

            {step1Feedback && !teacherMode && (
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

              <div className="space-y-2.5">
                {/* Dòng 1: Quá trình oxi hóa (Chất khử) */}
                <div className="flex flex-wrap items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs sm:text-sm">
                  <span className="font-bold text-[#1B263B] min-w-[175px]">Quá trình oxi hóa (nhường e):</span>
                  <div className="flex flex-wrap items-center gap-1.5 font-mono font-bold text-[#1B263B]">
                    <input
                      type="number"
                      min={1}
                      max={99}
                      data-testid="ox-mul-input"
                      readOnly={teacherMode}
                      value={teacherMode ? redox.oxidation.multiplier : oxMul}
                      onChange={(e) => {
                        setOxMul(e.target.value);
                        setStep2Passed(false);
                        setStep2Feedback(null);
                      }}
                      placeholder="?"
                      aria-label="Hệ số nhân quá trình oxi hóa"
                      className="w-11 h-8 text-center rounded-xl border border-slate-300 bg-white text-[#1B263B] tabular-nums outline-none focus:border-[#E84A27]"
                    />
                    <span className="text-slate-500">× |</span>
                    {renderHalfReactionExpr(redox.oxidation.leftExpr)}
                    <span>→</span>
                    {renderHalfReactionExpr(redox.oxidation.rightExpr)}
                    <span>+</span>
                    <input
                      type="number"
                      min={1}
                      max={99}
                      data-testid="ox-e-input"
                      readOnly={teacherMode}
                      value={teacherMode ? redox.oxidation.eCount : oxE}
                      onChange={(e) => {
                        setOxE(e.target.value);
                        setStep2Passed(false);
                        setStep2Feedback(null);
                      }}
                      placeholder="?"
                      aria-label="Số electron nhường"
                      className="w-11 h-8 text-center rounded-xl border border-slate-300 bg-white text-[#1B263B] tabular-nums outline-none focus:border-[#E84A27]"
                    />
                    <span>e</span>
                  </div>
                </div>

                {/* Dòng 2: Quá trình khử (Chất oxi hóa) */}
                <div className="flex flex-wrap items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs sm:text-sm">
                  <span className="font-bold text-[#1B263B] min-w-[175px]">Quá trình khử (nhận e):</span>
                  <div className="flex flex-wrap items-center gap-1.5 font-mono font-bold text-[#1B263B]">
                    <input
                      type="number"
                      min={1}
                      max={99}
                      data-testid="red-mul-input"
                      readOnly={teacherMode}
                      value={teacherMode ? redox.reduction.multiplier : redMul}
                      onChange={(e) => {
                        setRedMul(e.target.value);
                        setStep2Passed(false);
                        setStep2Feedback(null);
                      }}
                      placeholder="?"
                      aria-label="Hệ số nhân quá trình khử"
                      className="w-11 h-8 text-center rounded-xl border border-slate-300 bg-white text-[#1B263B] tabular-nums outline-none focus:border-[#E84A27]"
                    />
                    <span className="text-slate-500">× |</span>
                    {renderHalfReactionExpr(redox.reduction.leftExpr)}
                    <span>+</span>
                    <input
                      type="number"
                      min={1}
                      max={99}
                      data-testid="red-e-input"
                      readOnly={teacherMode}
                      value={teacherMode ? redox.reduction.eCount : redE}
                      onChange={(e) => {
                        setRedE(e.target.value);
                        setStep2Passed(false);
                        setStep2Feedback(null);
                      }}
                      placeholder="?"
                      aria-label="Số electron nhận"
                      className="w-11 h-8 text-center rounded-xl border border-slate-300 bg-white text-[#1B263B] tabular-nums outline-none focus:border-[#E84A27]"
                    />
                    <span>e</span>
                    <span>→</span>
                    {renderHalfReactionExpr(redox.reduction.rightExpr)}
                  </div>
                </div>
              </div>

              {/* 2 nút chọn nhanh vai trò Chất khử & Chất oxi hóa */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 flex flex-wrap items-center gap-1.5">
                  <span className="text-xs font-bold text-[#1B263B] mr-1">Chất khử:</span>
                  {redox.roleOptions.map((opt) => {
                    const active = teacherMode ? redox.reductant === opt : selReductant === opt;
                    return (
                      <button
                        key={`rk_${opt}`}
                        type="button"
                        data-testid={`role-reductant-${opt}`}
                        disabled={teacherMode}
                        onClick={() => {
                          setSelReductant(opt);
                          setStep2Passed(false);
                          setStep2Feedback(null);
                          playSound('click', soundEnabled);
                        }}
                        className={`px-2.5 py-1 rounded-lg text-xs font-mono border cursor-pointer transition ${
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

                <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 flex flex-wrap items-center gap-1.5">
                  <span className="text-xs font-bold text-[#1B263B] mr-1">Chất oxi hóa:</span>
                  {redox.roleOptions.map((opt) => {
                    const active = teacherMode ? redox.oxidant === opt : selOxidant === opt;
                    return (
                      <button
                        key={`oxh_${opt}`}
                        type="button"
                        data-testid={`role-oxidant-${opt}`}
                        disabled={teacherMode}
                        onClick={() => {
                          setSelOxidant(opt);
                          setStep2Passed(false);
                          setStep2Feedback(null);
                          playSound('click', soundEnabled);
                        }}
                        className={`px-2.5 py-1 rounded-lg text-xs font-mono border cursor-pointer transition ${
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
                {!teacherMode && (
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

              {step2Feedback && !teacherMode && (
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
                    <span>Ghi chú giảng dạy GV — Tách vai trò &amp; Đáp án chuẩn</span>
                  </div>

                  {redox.acidRole && (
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
      )}
    </Card>
  );
}
