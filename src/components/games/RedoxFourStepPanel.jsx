import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Check, CheckCircle2, XCircle, Eye, RotateCcw, ArrowRight } from '../Icons';
import { REDOX_FOUR_STEP_DATA, verifyRedoxEquationAtomBalance } from '../../data/redoxFourStepData';
import { playSound } from '../../utils/helpers';
import { formatPointsSuffix } from '../../config/features';
import { useTeacherSessionInfo, useIsStudentView } from '../../utils/worksheetContext';
import { loadBaiLam, saveQuestionState, clearQuestionState } from '../../utils/luuBaiLam';

/**
 * Hiển thị nguyên tố kèm số oxi hóa đặt NGAY TRÊN ĐẦU ký hiệu nguyên tố (chuẩn SGK GDPT 2018: dấu trước, số sau).
 */
function OxOverElement({ count = 1, element, subscript = '', ox }) {
  return (
    <span className="inline-flex items-end font-mono font-bold text-[#1B263B]">
      {count > 1 && <span className="mr-0.5 text-sm">{count}</span>}
      <span className="inline-flex flex-col items-center leading-none">
        <span className="text-[11px] font-extrabold text-[#E84A27] mb-0.5">{ox}</span>
        <span className="text-sm sm:text-base font-extrabold">{element}</span>
      </span>
      {subscript && <span className="text-sm">{subscript}</span>}
    </span>
  );
}

export default function RedoxFourStepPanel({
  onScore,
  soundEnabled = true,
  teacherMode = false,
  activeIndex,
  onIndexChange,
}) {
  const [idx, setIdx] = useState(() =>
    typeof activeIndex === 'number' && activeIndex >= 0 && activeIndex < REDOX_FOUR_STEP_DATA.length
      ? activeIndex
      : 0,
  );
  const [scoredIds, setScoredIds] = useState(() => new Set());

  // State cho 4 bước
  const [step1Ans, setStep1Ans] = useState({}); // { [item.id]: { from: '', to: '' } }
  const [step1Ok, setStep1Ok] = useState(false);
  const [step1Msg, setStep1Msg] = useState(null);

  const [reductantAns, setReductantAns] = useState('');
  const [oxidantAns, setOxidantAns] = useState('');
  const [step2Ok, setStep2Ok] = useState(false);
  const [step2Msg, setStep2Msg] = useState(null);

  const [oxEAns, setOxEAns] = useState('');
  const [redEAns, setRedEAns] = useState('');
  const [oxMultAns, setOxMultAns] = useState('');
  const [redMultAns, setRedMultAns] = useState('');
  const [step3Ok, setStep3Ok] = useState(false);
  const [step3Msg, setStep3Msg] = useState(null);

  const [rCoeffs, setRCoeffs] = useState([]);
  const [pCoeffs, setPCoeffs] = useState([]);
  const [step4Ok, setStep4Ok] = useState(false);
  const [step4Msg, setStep4Msg] = useState(null);

  const teacherSession = useTeacherSessionInfo();
  const isStudentView = useIsStudentView();
  const roomCode = teacherSession?.roomCode || 'local';
  const hydratedItemIdRef = useRef('');
  const item = REDOX_FOUR_STEP_DATA[idx] || REDOX_FOUR_STEP_DATA[0];

  // Đồng bộ 2 chiều với activeIndex của BalanceGame HUD ("Bài X / 9 · 4 bước KNTT")
  useEffect(() => {
    if (
      typeof activeIndex === 'number' &&
      activeIndex >= 0 &&
      activeIndex < REDOX_FOUR_STEP_DATA.length &&
      activeIndex !== idx
    ) {
      setIdx(activeIndex);
    }
  }, [activeIndex, idx]);

  // Đổi bài -> khôi phục trạng thái 4 bước đã lưu (hoặc reset nếu chưa làm)
  useEffect(() => {
    const id = item?.id || '';
    if (!id) return;
    const saved = loadBaiLam(roomCode, 'balance_redox_4step').byId?.[id] || null;
    if (saved) {
      setStep1Ans(saved.step1Ans || {});
      setStep1Ok(Boolean(saved.step1Ok));
      setStep1Msg(saved.step1Msg ?? null);
      setReductantAns(saved.reductantAns ?? '');
      setOxidantAns(saved.oxidantAns ?? '');
      setStep2Ok(Boolean(saved.step2Ok));
      setStep2Msg(saved.step2Msg ?? null);
      setOxEAns(saved.oxEAns ?? '');
      setRedEAns(saved.redEAns ?? '');
      setOxMultAns(saved.oxMultAns ?? '');
      setRedMultAns(saved.redMultAns ?? '');
      setStep3Ok(Boolean(saved.step3Ok));
      setStep3Msg(saved.step3Msg ?? null);
      setRCoeffs(Array.isArray(saved.rCoeffs) ? saved.rCoeffs : []);
      setPCoeffs(Array.isArray(saved.pCoeffs) ? saved.pCoeffs : []);
      setStep4Ok(Boolean(saved.step4Ok));
      setStep4Msg(saved.step4Msg ?? null);
    } else {
      setStep1Ans({}); setStep1Ok(false); setStep1Msg(null);
      setReductantAns(''); setOxidantAns(''); setStep2Ok(false); setStep2Msg(null);
      setOxEAns(''); setRedEAns(''); setOxMultAns(''); setRedMultAns(''); setStep3Ok(false); setStep3Msg(null);
      setRCoeffs([]); setPCoeffs([]); setStep4Ok(false); setStep4Msg(null);
    }
    hydratedItemIdRef.current = id;
  }, [item?.id, roomCode]);

  useEffect(() => {
    const id = item?.id || '';
    if (!id || hydratedItemIdRef.current !== id) return;
    const hasAny =
      Object.keys(step1Ans || {}).length > 0 ||
      step1Ok || Boolean(step1Msg) ||
      Boolean(reductantAns || oxidantAns) || step2Ok || Boolean(step2Msg) ||
      Boolean(oxEAns || redEAns || oxMultAns || redMultAns) || step3Ok || Boolean(step3Msg) ||
      rCoeffs.length > 0 || pCoeffs.length > 0 || step4Ok || Boolean(step4Msg);
    if (!hasAny && !loadBaiLam(roomCode, 'balance_redox_4step').byId?.[id]) return;
    saveQuestionState(roomCode, 'balance_redox_4step', id, {
      step1Ans, step1Ok, step1Msg,
      reductantAns, oxidantAns, step2Ok, step2Msg,
      oxEAns, redEAns, oxMultAns, redMultAns, step3Ok, step3Msg,
      rCoeffs, pCoeffs, step4Ok, step4Msg,
    });
  }, [
    item?.id, roomCode,
    step1Ans, step1Ok, step1Msg,
    reductantAns, oxidantAns, step2Ok, step2Msg,
    oxEAns, redEAns, oxMultAns, redMultAns, step3Ok, step3Msg,
    rCoeffs, pCoeffs, step4Ok, step4Msg,
  ]);

  const resetAllSteps = (nextIdx = idx) => {
    if (nextIdx === idx && item?.id) {
      clearQuestionState(roomCode, 'balance_redox_4step', item.id);
    }
    setIdx(nextIdx);
    onIndexChange?.(nextIdx);
    setStep1Ans({});
    setStep1Ok(false);
    setStep1Msg(null);
    setReductantAns('');
    setOxidantAns('');
    setStep2Ok(false);
    setStep2Msg(null);
    setOxEAns('');
    setRedEAns('');
    setOxMultAns('');
    setRedMultAns('');
    setStep3Ok(false);
    setStep3Msg(null);
    setRCoeffs([]);
    setPCoeffs([]);
    setStep4Ok(false);
    setStep4Msg(null);
  };

  const handleRevealAll = () => {
    const s1 = {};
    item.step1Oxidation.forEach((entry) => {
      s1[entry.id] = { from: entry.fromOx, to: entry.toOx };
    });
    setStep1Ans(s1);
    setStep1Ok(true);
    setStep1Msg({ ok: true, text: 'Đã hiển thị số oxi hóa chuẩn SGK (dấu trước, số sau).' });

    setReductantAns(item.step2Roles.reductantFormula);
    setOxidantAns(item.step2Roles.oxidantFormula);
    setStep2Ok(true);
    setStep2Msg({ ok: true, text: item.step2Roles.summary });

    const hr = item.step3HalfReactions;
    setOxEAns(String(hr.oxidationProcess.electrons));
    setRedEAns(String(hr.reductionProcess.electrons));
    setOxMultAns(String(hr.oxMultiplier));
    setRedMultAns(String(hr.redMultiplier));
    setStep3Ok(true);
    setStep3Msg({
      ok: true,
      text: `BCNN(${hr.oxidationProcess.electrons}, ${hr.reductionProcess.electrons}) = ${hr.lcmElectrons} → nhân chéo (${hr.oxMultiplier}, ${hr.redMultiplier}).`,
    });

    setRCoeffs(item.step4Coefficients.reactantCoeffs.map(String));
    setPCoeffs(item.step4Coefficients.productCoeffs.map(String));
    setStep4Ok(true);
    setStep4Msg({
      ok: true,
      text: `${item.step4Coefficients.balancedEquationUnicode} — ${item.step4Coefficients.explanation}`,
    });
    playSound('click', soundEnabled);
  };

  const checkStep1 = () => {
    const allFilled = item.step1Oxidation.every((e) => step1Ans[e.id]?.from && step1Ans[e.id]?.to);
    if (!allFilled) {
      playSound('wrong', soundEnabled);
      setStep1Msg({ ok: false, text: 'Hãy chọn đầy đủ số oxi hóa trước và sau phản ứng cho các nguyên tố.' });
      return;
    }
    const allRight = item.step1Oxidation.every(
      (e) => step1Ans[e.id]?.from === e.fromOx && step1Ans[e.id]?.to === e.toOx,
    );
    if (allRight) {
      playSound('correct', soundEnabled);
      setStep1Ok(true);
      setStep1Msg({ ok: true, text: 'Chính xác. Bạn đã xác định đúng toàn bộ số oxi hóa thay đổi.' });
    } else {
      playSound('wrong', soundEnabled);
      setStep1Ok(false); setStep1Msg(null);
      setStep1Msg({
        ok: false,
        text: 'Chưa chính xác – lưu ý đơn chất có số oxi hóa 0, H thường là +1, O thường là -2, tổng số oxi hóa trong phân tử bằng 0.',
      });
    }
  };

  const checkStep2 = () => {
    if (!reductantAns || !oxidantAns) {
      playSound('wrong', soundEnabled);
      setStep2Msg({ ok: false, text: 'Hãy chọn cả Chất khử và Chất oxi hóa.' });
      return;
    }
    const ok =
      reductantAns === item.step2Roles.reductantFormula &&
      oxidantAns === item.step2Roles.oxidantFormula;
    if (ok) {
      playSound('correct', soundEnabled);
      setStep2Ok(true);
      setStep2Msg({ ok: true, text: `Chính xác. ${item.step2Roles.summary}` });
    } else {
      playSound('wrong', soundEnabled);
      setStep2Ok(false); setStep2Msg(null);
      setStep2Msg({
        ok: false,
        text: 'Nhớ mẹo "Khử cho – O nhận": Chất khử nhường e (số oxi hóa tăng), Chất oxi hóa nhận e (số oxi hóa giảm).',
      });
    }
  };

  const checkStep3 = () => {
    const hr = item.step3HalfReactions;
    const eOx = Number(oxEAns);
    const eRed = Number(redEAns);
    const mOx = Number(oxMultAns);
    const mRed = Number(redMultAns);
    if (!eOx || !eRed || !mOx || !mRed) {
      playSound('wrong', soundEnabled);
      setStep3Msg({ ok: false, text: 'Hãy điền đủ số electron nhường/nhận và cặp hệ số nhân chéo.' });
      return;
    }
    const ok =
      eOx === hr.oxidationProcess.electrons &&
      eRed === hr.reductionProcess.electrons &&
      mOx === hr.oxMultiplier &&
      mRed === hr.redMultiplier;
    if (ok) {
      playSound('correct', soundEnabled);
      setStep3Ok(true);
      setStep3Msg({
        ok: true,
        text: `Chính xác. Tổng e nhường = ${mOx} × ${eOx}e = ${hr.lcmElectrons}e = Tổng e nhận (${mRed} × ${eRed}e).`,
      });
    } else {
      playSound('wrong', soundEnabled);
      setStep3Ok(false); setStep3Msg(null);
      setStep3Msg({
        ok: false,
        text: 'Kiểm tra lại số electron chênh lệch ở mỗi bán phản ứng và rút gọn cặp hệ số nhân chéo theo BCNN.',
      });
    }
  };

  const parsedRCoeffs = useMemo(
    () => item.reactants.map((_, i) => (rCoeffs[i] === '' || rCoeffs[i] === undefined ? 1 : Number(rCoeffs[i]) || 0)),
    [item.reactants, rCoeffs],
  );
  const parsedPCoeffs = useMemo(
    () => item.products.map((_, i) => (pCoeffs[i] === '' || pCoeffs[i] === undefined ? 1 : Number(pCoeffs[i]) || 0)),
    [item.products, pCoeffs],
  );

  const atomCheck = useMemo(
    () => verifyRedoxEquationAtomBalance(item, parsedRCoeffs, parsedPCoeffs),
    [item, parsedRCoeffs, parsedPCoeffs],
  );

  const checkStep4 = () => {
    const exactMatch =
      item.step4Coefficients.reactantCoeffs.every((c, i) => parsedRCoeffs[i] === c) &&
      item.step4Coefficients.productCoeffs.every((c, i) => parsedPCoeffs[i] === c);

    if (exactMatch && atomCheck.allBalanced) {
      playSound('correct', soundEnabled);
      setStep4Ok(true);
      const alreadyScored = scoredIds.has(item.id);
      if (!alreadyScored) {
        setScoredIds((prev) => new Set(prev).add(item.id));
        onScore?.(25, true, { id: item.id, topic: 'Oxi hóa – Khử 4 bước KNTT', title: item.title });
      }
      setStep4Msg({
        ok: true,
        text: alreadyScored
          ? `Đúng rồi. ${item.step4Coefficients.balancedEquationUnicode}. (Đã ghi nhận điểm bài này)`
          : `Đúng rồi. ${item.step4Coefficients.balancedEquationUnicode}.${formatPointsSuffix(25)} — ${item.step4Coefficients.explanation}`,
      });
    } else if (atomCheck.allBalanced) {
      playSound('wrong', soundEnabled);
      setStep4Ok(false); setStep4Msg(null);
      setStep4Msg({
        ok: false,
        text: 'Số nguyên tử hai vế đã bằng nhau nhưng bộ hệ số chưa tối giản. Hãy chia cho ước chung lớn nhất.',
      });
    } else {
      playSound('wrong', soundEnabled);
      setStep4Ok(false); setStep4Msg(null);
      onScore?.(0, false, { id: item.id, topic: 'Oxi hóa – Khử 4 bước KNTT', title: item.title });
      setStep4Msg({
        ok: false,
        text: 'Số nguyên tử hai vế chưa cân bằng – hãy đặt hệ số từ Bước 3 trước, sau đó kiểm tra gốc acid môi trường và H₂O.',
      });
    }
  };

  return (
    <div data-testid="redox-four-step-panel" className="space-y-4">
      {/* Thanh chọn nhanh 9 PTHH kinh điển Lớp 10 KNTT */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs font-extrabold uppercase tracking-wide text-[#E84A27]">
              Chương 4 Hóa học 10 (KNTT) · Quy trình 4 bước chuẩn SGK
            </div>
            <h3 className="text-base sm:text-lg font-extrabold text-[#1B263B]">
              {idx + 1}/{REDOX_FOUR_STEP_DATA.length}. {item.title}
            </h3>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="px-2.5 py-1 rounded-xl bg-slate-100 text-[#1B263B] text-xs font-bold border border-slate-200">
              {item.categoryLabel}
            </span>
            {teacherMode && !isStudentView && (
              <button
                type="button"
                data-testid="redox4-teacher-reveal-btn"
                onClick={handleRevealAll}
                className="px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#1B263B] text-xs font-extrabold cursor-pointer inline-flex items-center gap-1.5 transition"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Hiện đủ 4 bước mẫu</span>
              </button>
            )}
          </div>
        </div>

        {/* Dãy nút chọn 9 PTHH */}
        <div className="flex flex-wrap gap-1.5">
          {REDOX_FOUR_STEP_DATA.map((eq, i) => {
            const active = i === idx;
            const done = scoredIds.has(eq.id);
            return (
              <button
                key={eq.id}
                type="button"
                data-testid={`redox4-eq-pill-${i}`}
                onClick={() => {
                  resetAllSteps(i);
                  playSound('click', soundEnabled);
                }}
                className={`px-2.5 py-1 rounded-xl text-xs font-bold border cursor-pointer transition ${
                  active
                    ? 'bg-[#1B263B] text-white border-[#1B263B]'
                    : done
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {done ? '✓ ' : ''}#{i + 1} {eq.shortPillLabel || `${eq.reactants[0].formula} + ${eq.reactants[1].formula}`}
              </button>
            );
          })}
        </div>

        {/* Phương trình sơ đồ chưa cân bằng */}
        <div className="rounded-xl bg-slate-50 border border-slate-200 px-4 py-3 flex flex-wrap items-center justify-center gap-2 font-mono text-sm sm:text-base font-extrabold text-[#1B263B]">
          {item.reactants.map((sp, i) => (
            <React.Fragment key={`${sp.formula}_${i}`}>
              {i > 0 && <span className="text-slate-400">+</span>}
              <span>{sp.display}</span>
            </React.Fragment>
          ))}
          <span className="text-[#E84A27] mx-1">→</span>
          {item.products.map((sp, i) => (
            <React.Fragment key={`${sp.formula}_${i}`}>
              {i > 0 && <span className="text-slate-400">+</span>}
              <span>{sp.display}</span>
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* BƯỚC 1: Xác định số oxi hóa thay đổi */}
      <div
        data-testid="redox4-step-1"
        className={`bg-white rounded-2xl p-4 border shadow-xs space-y-3 ${
          step1Ok ? 'border-emerald-300' : 'border-slate-200'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-lg bg-[#1B263B] text-amber-300 text-xs font-extrabold flex items-center justify-center">
              1
            </span>
            <h4 className="font-extrabold text-sm text-[#1B263B]">
              Bước 1: Xác định số oxi hóa của nguyên tố thay đổi (dấu trước, số sau)
            </h4>
          </div>
          {step1Ok && <span className="text-xs font-bold text-emerald-700">✓ Đã đạt</span>}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {item.step1Oxidation.map((entry) => {
            const cur = step1Ans[entry.id] || { from: '', to: '' };
            return (
              <div key={entry.id} className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-2">
                <div className="text-xs font-bold text-[#1B263B]">
                  Nguyên tố <span className="font-mono text-[#E84A27]">{entry.element}</span>: {entry.beforeFormula} → {entry.afterFormula}
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <label className="space-y-1">
                    <span className="text-slate-600 font-semibold block">Trong {entry.beforeFormula}:</span>
                    <select
                      data-testid={`redox4-s1-${entry.id}-from`}
                      value={cur.from}
                      onChange={(e) => {
                        setStep1Ans((prev) => ({
                          ...prev,
                          [entry.id]: { ...prev[entry.id], from: e.target.value },
                        }));
                        setStep1Ok(false); setStep1Msg(null);
                      }}
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono font-bold text-[#1B263B]"
                    >
                      <option value="">Chọn...</option>
                      {entry.oxOptions.map((ox) => (
                        <option key={ox} value={ox}>{ox}</option>
                      ))}
                    </select>
                  </label>
                  <label className="space-y-1">
                    <span className="text-slate-600 font-semibold block">Trong {entry.afterFormula}:</span>
                    <select
                      data-testid={`redox4-s1-${entry.id}-to`}
                      value={cur.to}
                      onChange={(e) => {
                        setStep1Ans((prev) => ({
                          ...prev,
                          [entry.id]: { ...prev[entry.id], to: e.target.value },
                        }));
                        setStep1Ok(false); setStep1Msg(null);
                      }}
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono font-bold text-[#1B263B]"
                    >
                      <option value="">Chọn...</option>
                      {entry.oxOptions.map((ox) => (
                        <option key={ox} value={ox}>{ox}</option>
                      ))}
                    </select>
                  </label>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-testid="redox4-check-step1"
            onClick={checkStep1}
            className="px-3.5 py-1.5 rounded-xl bg-[#1B263B] hover:bg-[#273854] text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1.5"
          >
            <Check className="w-3.5 h-3.5" /> Kiểm tra Bước 1
          </button>
          {step1Msg && (
            <span className={`text-xs font-semibold ${step1Msg.ok ? 'text-emerald-700' : 'text-red-700'}`}>
              {step1Msg.text}
            </span>
          )}
        </div>
      </div>

      {/* BƯỚC 2: Xác định Chất khử & Chất oxi hóa */}
      <div
        data-testid="redox4-step-2"
        className={`bg-white rounded-2xl p-4 border shadow-xs space-y-3 ${
          step2Ok ? 'border-emerald-300' : 'border-slate-200'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-lg bg-[#1B263B] text-amber-300 text-xs font-extrabold flex items-center justify-center">
              2
            </span>
            <h4 className="font-extrabold text-sm text-[#1B263B]">
              Bước 2: Xác định Chất khử (nhường e) &amp; Chất oxi hóa (nhận e)
            </h4>
          </div>
          {step2Ok && <span className="text-xs font-bold text-emerald-700">✓ Đã đạt</span>}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-2">
            <div className="font-bold text-[#1B263B]">Chất khử (nhường e · số oxi hóa tăng):</div>
            <div className="flex flex-wrap gap-1.5">
              {item.step2Roles.roleChoices.map((ch) => (
                <button
                  key={`red_${ch}`}
                  type="button"
                  data-testid={`redox4-s2-reductant-${ch}`}
                  onClick={() => { setReductantAns(ch); setStep2Ok(false); setStep2Msg(null); }}
                  className={`px-3 py-1.5 rounded-lg font-mono font-bold border cursor-pointer transition ${
                    reductantAns === ch
                      ? 'bg-[#E84A27] text-white border-[#E84A27]'
                      : 'bg-white text-[#1B263B] border-slate-300 hover:bg-slate-100'
                  }`}
                >
                  {ch}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-2">
            <div className="font-bold text-[#1B263B]">Chất oxi hóa (nhận e · số oxi hóa giảm):</div>
            <div className="flex flex-wrap gap-1.5">
              {item.step2Roles.roleChoices.map((ch) => (
                <button
                  key={`ox_${ch}`}
                  type="button"
                  data-testid={`redox4-s2-oxidant-${ch}`}
                  onClick={() => { setOxidantAns(ch); setStep2Ok(false); setStep2Msg(null); }}
                  className={`px-3 py-1.5 rounded-lg font-mono font-bold border cursor-pointer transition ${
                    oxidantAns === ch
                      ? 'bg-[#1B263B] text-white border-[#1B263B]'
                      : 'bg-white text-[#1B263B] border-slate-300 hover:bg-slate-100'
                  }`}
                >
                  {ch}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-testid="redox4-check-step2"
            onClick={checkStep2}
            className="px-3.5 py-1.5 rounded-xl bg-[#1B263B] hover:bg-[#273854] text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1.5"
          >
            <Check className="w-3.5 h-3.5" /> Kiểm tra Bước 2
          </button>
          {step2Msg && (
            <span className={`text-xs font-semibold ${step2Msg.ok ? 'text-emerald-700' : 'text-red-700'}`}>
              {step2Msg.text}
            </span>
          )}
        </div>
      </div>

      {/* BƯỚC 3: Quá trình oxi hóa / khử & Nhân chéo BCNN */}
      <div
        data-testid="redox4-step-3"
        className={`bg-white rounded-2xl p-4 border shadow-xs space-y-3 ${
          step3Ok ? 'border-emerald-300' : 'border-slate-200'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-lg bg-[#1B263B] text-amber-300 text-xs font-extrabold flex items-center justify-center">
              3
            </span>
            <h4 className="font-extrabold text-sm text-[#1B263B]">
              Bước 3: Quá trình nhường – nhận electron &amp; Hệ số nhân chéo (BCNN)
            </h4>
          </div>
          {step3Ok && <span className="text-xs font-bold text-emerald-700">✓ Đã đạt</span>}
        </div>

        <div className="space-y-2.5 text-sm sm:text-base">
          {/* Quá trình oxi hóa */}
          <div className="rounded-xl bg-orange-50/60 border border-orange-200 p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="px-2.5 py-1 rounded-lg bg-[#E84A27] text-white text-xs sm:text-sm font-bold">QT Oxi hóa</span>
              <OxOverElement
                count={item.step3HalfReactions.oxidationProcess.beforeCount}
                element={item.step3HalfReactions.oxidationProcess.element}
                subscript={item.step3HalfReactions.oxidationProcess.beforeSubscript}
                ox={item.step3HalfReactions.oxidationProcess.fromOx}
              />
              <span className="font-mono font-bold text-slate-600">→</span>
              <OxOverElement
                count={item.step3HalfReactions.oxidationProcess.afterCount}
                element={item.step3HalfReactions.oxidationProcess.element}
                subscript={item.step3HalfReactions.oxidationProcess.afterSubscript}
                ox={item.step3HalfReactions.oxidationProcess.toOx}
              />
              <span className="font-mono font-bold text-slate-600">+</span>
              <input
                type="number"
                min="1"
                max="20"
                data-testid="redox4-s3-ox-e"
                value={oxEAns}
                onChange={(e) => { setOxEAns(e.target.value); setStep3Ok(false); setStep3Msg(null); }}
                placeholder="?"
                className="w-12 h-9 text-center rounded-xl border border-slate-300 bg-white text-sm font-mono font-bold text-[#1B263B]"
              />
              <span className="font-mono font-bold text-[#1B263B]">e</span>
            </div>
            <label className="flex items-center gap-1.5 text-sm font-bold text-[#1B263B]">
              <span>× Hệ số:</span>
              <input
                type="number"
                min="1"
                max="20"
                data-testid="redox4-s3-ox-mult"
                value={oxMultAns}
                onChange={(e) => { setOxMultAns(e.target.value); setStep3Ok(false); setStep3Msg(null); }}
                placeholder="?"
                className="w-12 h-9 text-center rounded-xl border border-orange-300 bg-white text-sm font-mono font-bold text-[#E84A27]"
              />
            </label>
          </div>

          {/* Quá trình khử */}
          <div className="rounded-xl bg-blue-50/60 border border-blue-200 p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="px-2.5 py-1 rounded-lg bg-[#1B263B] text-white text-xs sm:text-sm font-bold">QT Khử</span>
              <OxOverElement
                count={item.step3HalfReactions.reductionProcess.beforeCount}
                element={item.step3HalfReactions.reductionProcess.element}
                subscript={item.step3HalfReactions.reductionProcess.beforeSubscript}
                ox={item.step3HalfReactions.reductionProcess.fromOx}
              />
              <span className="font-mono font-bold text-slate-600">+</span>
              <input
                type="number"
                min="1"
                max="20"
                data-testid="redox4-s3-red-e"
                value={redEAns}
                onChange={(e) => { setRedEAns(e.target.value); setStep3Ok(false); setStep3Msg(null); }}
                placeholder="?"
                className="w-12 h-9 text-center rounded-xl border border-slate-300 bg-white text-sm font-mono font-bold text-[#1B263B]"
              />
              <span className="font-mono font-bold text-[#1B263B]">e</span>
              <span className="font-mono font-bold text-slate-600">→</span>
              <OxOverElement
                count={item.step3HalfReactions.reductionProcess.afterCount}
                element={item.step3HalfReactions.reductionProcess.element}
                subscript={item.step3HalfReactions.reductionProcess.afterSubscript}
                ox={item.step3HalfReactions.reductionProcess.toOx}
              />
            </div>
            <label className="flex items-center gap-1.5 text-sm font-bold text-[#1B263B]">
              <span>× Hệ số:</span>
              <input
                type="number"
                min="1"
                max="20"
                data-testid="redox4-s3-red-mult"
                value={redMultAns}
                onChange={(e) => { setRedMultAns(e.target.value); setStep3Ok(false); setStep3Msg(null); }}
                placeholder="?"
                className="w-12 h-9 text-center rounded-xl border border-blue-300 bg-white text-sm font-mono font-bold text-[#1B263B]"
              />
            </label>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-testid="redox4-check-step3"
            onClick={checkStep3}
            className="px-3.5 py-1.5 rounded-xl bg-[#1B263B] hover:bg-[#273854] text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1.5"
          >
            <Check className="w-3.5 h-3.5" /> Kiểm tra Bước 3
          </button>
          {step3Msg && (
            <span className={`text-xs font-semibold ${step3Msg.ok ? 'text-emerald-700' : 'text-red-700'}`}>
              {step3Msg.text}
            </span>
          )}
        </div>
      </div>

      {/* BƯỚC 4: Đặt hệ số cân bằng PTHH & Đối chiếu bảo toàn nguyên tử */}
      <div
        data-testid="redox4-step-4"
        className={`bg-white rounded-2xl p-4 border shadow-xs space-y-3 ${
          step4Ok ? 'border-emerald-300' : 'border-slate-200'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-lg bg-[#E84A27] text-white text-xs font-extrabold flex items-center justify-center">
              4
            </span>
            <h4 className="font-extrabold text-sm text-[#1B263B]">
              Bước 4: Đặt hệ số cân bằng PTHH (hệ số 1 có thể để trống hoặc nhập 1)
            </h4>
          </div>
          {step4Ok && <span className="text-xs font-bold text-emerald-700">✓ Hoàn thành</span>}
        </div>

        <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 flex flex-wrap items-center justify-center gap-2 font-mono text-sm sm:text-base font-bold text-[#1B263B]">
          {item.reactants.map((sp, i) => (
            <React.Fragment key={`r_${sp.formula}_${i}`}>
              {i > 0 && <span className="text-slate-400">+</span>}
              <span className="inline-flex items-center gap-1">
                <input
                  type="number"
                  min="1"
                  max="30"
                  data-testid={`redox4-s4-r-${i}`}
                  value={rCoeffs[i] ?? ''}
                  onChange={(e) => {
                    const next = [...rCoeffs];
                    next[i] = e.target.value;
                    setRCoeffs(next);
                    setStep4Ok(false); setStep4Msg(null);
                  }}
                  placeholder="1"
                  className="w-12 text-center rounded-lg border border-slate-300 bg-white py-1 font-mono font-extrabold text-[#E84A27]"
                />
                <span>{sp.display}</span>
              </span>
            </React.Fragment>
          ))}
          <span className="text-[#E84A27] mx-1">→</span>
          {item.products.map((sp, i) => (
            <React.Fragment key={`p_${sp.formula}_${i}`}>
              {i > 0 && <span className="text-slate-400">+</span>}
              <span className="inline-flex items-center gap-1">
                <input
                  type="number"
                  min="1"
                  max="30"
                  data-testid={`redox4-s4-p-${i}`}
                  value={pCoeffs[i] ?? ''}
                  onChange={(e) => {
                    const next = [...pCoeffs];
                    next[i] = e.target.value;
                    setPCoeffs(next);
                    setStep4Ok(false); setStep4Msg(null);
                  }}
                  placeholder="1"
                  className="w-12 text-center rounded-lg border border-slate-300 bg-white py-1 font-mono font-extrabold text-[#1B263B]"
                />
                <span>{sp.display}</span>
              </span>
            </React.Fragment>
          ))}
        </div>

        {/* Đối chiếu bảo toàn nguyên tử 2 vế */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="font-bold text-slate-600 mr-1">Bảo toàn nguyên tử:</span>
          {atomCheck.rows.map((row) => (
            <span
              key={row.element}
              className={`px-2 py-0.5 rounded-lg font-mono font-bold border ${
                row.balanced
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : 'bg-red-50 text-red-700 border-red-200'
              }`}
            >
              {row.element}: {row.left} {row.balanced ? '=' : '≠'} {row.right}
            </span>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-testid="redox4-check-step4"
              onClick={checkStep4}
              className="px-4 py-2 rounded-xl bg-[#E84A27] hover:bg-[#d13f1e] text-white text-xs sm:text-sm font-bold cursor-pointer inline-flex items-center gap-1.5 shadow-xs"
            >
              <Check className="w-4 h-4" /> Kiểm tra PTHH
            </button>
            <button
              type="button"
              onClick={() => {
                resetAllSteps(idx);
                playSound('click', soundEnabled);
              }}
              className="px-3 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Làm lại
            </button>
          </div>
          <button
            type="button"
            data-testid="redox4-next-btn"
            onClick={() => {
              resetAllSteps((idx + 1) % REDOX_FOUR_STEP_DATA.length);
              playSound('click', soundEnabled);
            }}
            className="px-3.5 py-2 rounded-xl bg-[#1B263B] hover:bg-[#273854] text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1.5"
          >
            <span>PTHH kế tiếp</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {step4Msg && (
          <div
            data-testid="redox4-step4-feedback"
            className={`rounded-xl p-3 border text-xs sm:text-sm font-semibold flex items-start gap-2 ${
              step4Msg.ok
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-red-50 border-red-200 text-red-800'
            }`}
          >
            {step4Msg.ok ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            ) : (
              <XCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            )}
            <span>{step4Msg.text}</span>
          </div>
        )}
      </div>
    </div>
  );
}
