import React, { useMemo, useState } from 'react';
import {
  Check,
  ArrowRight,
  RotateCcw,
  HelpCircle,
  Eye,
  CheckCircle2,
  AlertTriangle,
} from '../Icons';
import { DATA_REDOX_REALWORLD, REDOX_REALWORLD_MODES } from '../../data/redoxRealWorldData';
import { playSound, renderHintSteps } from '../../utils/helpers';
import { useIsStudentView } from '../../utils/worksheetContext';
import { duocXemDapAn, locGoiYChoHocSinh } from '../../utils/xemDapAn';
import { formatPointsSuffix } from '../../config/features';
import ODapSo from '../shared/ODapSo';
import { chamDapSo, docDapSo } from '../../utils/dapSo';

function parseNum(raw) {
  if (typeof raw === 'number') return Number.isFinite(raw) ? raw : Number.NaN;
  const cleaned = String(raw || '').trim().replace(/\s+/g, '').replace(/[−–]/g, '-').replace(/,/g, '.');
  if (!cleaned || !/^[+-]?(\d+\.?\d*|\.\d+)$/.test(cleaned)) return Number.NaN;
  return Number(cleaned);
}

export default function RedoxRealWorldPanel({
  soundEnabled = true,
  onAwardPoints,
}) {
  const isStudentView = useIsStudentView();
  const laGiaoVien = !isStudentView;
  const [modeFilter, setModeFilter] = useState('all');
  const [idx, setIdx] = useState(0);
  const [tfChoices, setTfChoices] = useState({});
  const [saInput, setSaInput] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [showHint, setShowHint] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);
  const [solvedIds, setSolvedIds] = useState(() => new Set());

  const modeCounts = useMemo(() => {
    const counts = { all: DATA_REDOX_REALWORLD.length };
    for (const q of DATA_REDOX_REALWORLD) {
      counts[q.mode] = (counts[q.mode] || 0) + 1;
    }
    return counts;
  }, []);

  const list = useMemo(
    () => (modeFilter === 'all' ? DATA_REDOX_REALWORLD : DATA_REDOX_REALWORLD.filter((q) => q.mode === modeFilter)),
    [modeFilter],
  );
  const safeIdx = Math.min(idx, Math.max(0, list.length - 1));
  const q = list[safeIdx];

  const resetLocal = () => {
    setTfChoices({});
    setSaInput('');
    setFeedback(null);
    setShowHint(false);
    setShowAnswer(false);
  };

  const selectQuestion = (nextIdx) => {
    setIdx(Math.max(0, Math.min(nextIdx, Math.max(0, list.length - 1))));
    resetLocal();
    playSound('click', soundEnabled);
  };

  const handleCheck = () => {
    if (!q) return;
    let ok = false;
    let tfCorrectCount = 0;
    let tfTotalCount = 0;
    if (q.mode === 'true_false') {
      const stmts = q.statements || [];
      if (stmts.some((st) => typeof tfChoices[st.id] !== 'boolean')) {
        playSound('wrong', soundEnabled);
        setFeedback({ ok: false, incomplete: true, msg: 'Vui lòng chọn đủ Đúng hoặc Sai cho cả 4 ý trước khi nộp bài.' });
        return;
      }
      tfTotalCount = stmts.length;
      tfCorrectCount = stmts.filter((st) => tfChoices[st.id] === st.isTrue).length;
      ok = tfCorrectCount === tfTotalCount;
    } else {
      const val = docDapSo(saInput);
      if (Number.isNaN(val)) {
        playSound('wrong', soundEnabled);
        setFeedback({ ok: false, incomplete: true, msg: 'Vui lòng nhập một số hợp lệ trước khi nộp bài.' });
        return;
      }
      const tol = q.tolerance ?? 0.05;
      ok = chamDapSo(saInput, q.answer, tol);
    }

    const canRevealNow = duocXemDapAn({ laGiaoVien, daDung: ok });
    setShowAnswer(canRevealNow);
    if (ok) {
      playSound('correct', soundEnabled);
      const already = solvedIds.has(q.id);
      if (!already) {
        setSolvedIds((prev) => new Set(prev).add(q.id));
        onAwardPoints?.({ id: q.id, title: q.title, topicName: 'Ch. 4: Oxi hóa – Khử thực tế' }, 15);
      }
      setFeedback({
        ok: true,
        msg: already ? '✓ Chính xác.' : `✓ Chính xác.${formatPointsSuffix(15)} Xem lời giải chi tiết bên dưới.`,
      });
    } else {
      playSound('wrong', soundEnabled);
      const studentWrongMsg =
        q.mode === 'true_false'
          ? `Đúng ${tfCorrectCount} trên ${tfTotalCount} ý`
          : 'Chưa đúng, em sửa rồi nộp lại nhé';
      setFeedback({
        ok: false,
        msg: canRevealNow
          ? '✗ Chưa chính xác – hãy đối chiếu đáp án và giải thích bên dưới.'
          : studentWrongMsg,
      });
    }
  };

  if (!q) return null;
  const canViewAnswer = duocXemDapAn({ laGiaoVien, daDung: Boolean(feedback && !feedback.incomplete && feedback.ok) });

  return (
    <div className="space-y-4" data-testid="ch4-redox-realworld-panel">
      <div className="bg-white rounded-2xl p-3.5 border border-slate-200 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {REDOX_REALWORLD_MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                data-testid={`ch4-rw-mode-${m.id}`}
                onClick={() => {
                  setModeFilter(m.id);
                  setIdx(0);
                  resetLocal();
                  playSound('click', soundEnabled);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition ${
                  modeFilter === m.id
                    ? 'bg-[#1B263B] text-white border-[#1B263B]'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-[#E84A27]'
                }`}
              >
                {m.label} ({modeCounts[m.id] || 0})
              </button>
            ))}
          </div>
          <span className="text-xs font-bold text-emerald-700">
            Đã hoàn thành: {solvedIds.size}/{DATA_REDOX_REALWORLD.length} câu
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
          <div className="flex flex-wrap gap-1.5">
            {list.map((item, i) => {
              const active = i === safeIdx;
              const done = solvedIds.has(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectQuestion(i)}
                  className={`w-8 h-8 rounded-xl text-xs font-extrabold border cursor-pointer transition ${
                    active
                      ? 'bg-[#E84A27] text-white border-[#E84A27]'
                      : done
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-[#E84A27]'
                  }`}
                >
                  {i + 1}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => selectQuestion((safeIdx + 1) % list.length)}
            className="bg-[#E84A27] text-white px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer flex items-center gap-1 shrink-0"
          >
            Câu tiếp <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="px-2.5 py-1 rounded-lg bg-orange-50 text-[#E84A27] border border-orange-200 text-xs font-extrabold">
            Câu {safeIdx + 1}/{list.length} · {q.tag}
          </span>
          {solvedIds.has(q.id) && (
            <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-extrabold flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Đã hoàn thành
            </span>
          )}
        </div>

        <h3 className="text-base sm:text-lg font-extrabold text-[#1B263B] leading-snug">{q.question}</h3>

        {q.mode === 'true_false' && (
          <div className="space-y-2.5">
            {(q.statements || []).map((st) => {
              const chosen = tfChoices[st.id];
              const isSubmitted = Boolean(feedback && !feedback.incomplete);
              const revealStmt = (isSubmitted || showAnswer) && canViewAnswer;
              return (
                <div
                  key={st.id}
                  className={`rounded-2xl border p-3.5 space-y-2 ${
                    revealStmt
                      ? chosen === st.isTrue
                        ? 'bg-emerald-50 border-emerald-300'
                        : 'bg-red-50 border-red-300'
                      : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="text-sm font-semibold text-[#1B263B] flex-1">
                      <span className="font-black uppercase text-[#E84A27] mr-1.5">{st.id})</span>
                      {st.text}
                    </div>
                    <div className="flex gap-1.5 shrink-0">
                      {[
                        { val: true, label: 'Đúng' },
                        { val: false, label: 'Sai' },
                      ].map((opt) => (
                        <button
                          key={String(opt.val)}
                          type="button"
                          onClick={() => {
                            setTfChoices((prev) => ({ ...prev, [st.id]: opt.val }));
                            setFeedback(null);
                            playSound('click', soundEnabled);
                          }}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition ${
                            chosen === opt.val
                              ? 'bg-[#1B263B] text-white border-[#1B263B]'
                              : 'bg-white text-slate-700 border-slate-300 hover:border-[#E84A27]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  {(isSubmitted || showAnswer) && canViewAnswer && st.explain && (
                    <div className="text-xs text-slate-700 bg-white/80 rounded-xl px-3 py-1.5 border border-slate-200">
                      <b>Đáp án: {st.isTrue ? 'Đúng' : 'Sai'}</b> — {st.explain}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {q.mode === 'short_answer' && (
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-1">
            <ODapSo
              value={saInput}
              onChange={(nextVal) => {
                setSaInput(nextVal);
                setFeedback(null);
              }}
              onSubmit={handleCheck}
              dap={q.answer}
              donVi={q.unit || ''}
              trangThai={feedback && !feedback.incomplete ? (feedback.ok ? 'dung' : 'sai') : ''}
              testId="ch4-rw-sa-input"
            />
            <p className="text-xs text-slate-500">Dùng dấu phẩy cho số thập phân, ví dụ 1,5</p>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
          <button
            type="button"
            disabled={q.mode === 'short_answer' && !String(saInput || '').trim()}
            onClick={handleCheck}
            className="bg-[#E84A27] text-white font-bold px-5 py-2.5 rounded-xl cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            <Check className="w-4 h-4" /> Nộp bài
          </button>
          <button
            type="button"
            onClick={resetLocal}
            className="bg-white text-slate-700 font-semibold px-3.5 py-2.5 rounded-xl border border-slate-200 cursor-pointer flex items-center gap-1.5"
          >
            <RotateCcw className="w-4 h-4" /> Làm lại
          </button>
          {laGiaoVien && (
          <button
            type="button"
            onClick={() => setShowAnswer((v) => !v)}
            className="bg-emerald-50 text-emerald-800 font-semibold px-3.5 py-2.5 rounded-xl border border-emerald-200 cursor-pointer flex items-center gap-1.5"
          >
            <Eye className="w-4 h-4" /> {showAnswer ? 'Ẩn đáp án' : 'Xem đáp án'}
          </button>
          )}
          <button
            type="button"
            onClick={() => setShowHint((v) => !v)}
            className="ml-auto bg-indigo-50 text-indigo-700 font-semibold px-4 py-2.5 rounded-xl border border-indigo-200 cursor-pointer flex items-center gap-1.5"
          >
            <HelpCircle className="w-4 h-4" /> Gợi ý
          </button>
        </div>

        {feedback && (
          <div
            className={`rounded-2xl p-3.5 border text-sm font-semibold flex items-start gap-2.5 ${
              feedback.incomplete
                ? 'bg-amber-50 border-amber-300 text-amber-900'
                : feedback.ok
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-red-50 border-red-200 text-red-800'
            }`}
          >
            {feedback.ok ? <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" /> : <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />}
            <span>{feedback.msg}</span>
          </div>
        )}

        {showHint && (
          <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-3.5 text-sm text-indigo-950">
            <div className="font-bold text-indigo-700 mb-1">Gợi ý từng bước:</div>
            {renderHintSteps(locGoiYChoHocSinh(q, q.stepByStepHint, { laGiaoVien }))}
          </div>
        )}

        {showAnswer && canViewAnswer && (
          <div className="bg-emerald-50/80 border-2 border-emerald-200 rounded-2xl p-4 space-y-2 text-xs sm:text-sm">
            <div className="font-black text-emerald-900">
              ĐÁP ÁN CHUẨN:{' '}
              <span className="text-[#1B263B]">
                {q.mode === 'short_answer'
                  ? `${String(q.answer).replace('.', ',')}${q.unit ? ` ${q.unit}` : ''}`
                  : (q.statements || []).map((st) => `${st.id.toUpperCase()}: ${st.isTrue ? 'Đúng' : 'Sai'}`).join(' · ')}
              </span>
            </div>
            <p className="text-emerald-950 leading-relaxed">
              <b>Giải thích:</b> {q.coreExplanation}
            </p>
            {q.misconception && (
              <p className="text-amber-900 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
                <b>Bẫy hay gặp:</b> {q.misconception}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
