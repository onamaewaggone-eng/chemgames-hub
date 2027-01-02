import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  ArrowRight,
  RotateCcw,
  HelpCircle,
  Eye,
  CheckCircle2,
  AlertTriangle,
} from '../Icons';
import { DATA_HALOGEN_PRACTICE, HALOGEN_PRACTICE_MODES } from '../../data/halogenPracticeData';
import { filterVisibleItems } from '../../data';
import { DIFFICULTY_BUCKETS } from '../CurriculumFilterBar';
import { SearchableQuestionSelect } from '../SharedUI';
import { playSound, renderHintSteps, getShuffledOptionsBySeed } from '../../utils/helpers';
import { useIsStudentView } from '../../utils/worksheetContext';
import { duocXemDapAn, locGoiYChoHocSinh, coTheHienBayHayNham } from '../../utils/xemDapAn';
import { formatPointsSuffix } from '../../config/features';
import ODapSo from '../shared/ODapSo';
import { chamDapSo, docDapSo } from '../../utils/dapSo';

function parseNum(raw) {
  if (typeof raw === 'number') return Number.isFinite(raw) ? raw : Number.NaN;
  const cleaned = String(raw || '').trim().replace(/\s+/g, '').replace(/[−–]/g, '-').replace(/,/g, '.');
  if (!cleaned || !/^[+-]?(\d+\.?\d*|\.\d+)$/.test(cleaned)) return Number.NaN;
  return Number(cleaned);
}

function getDifficultyBadge(d) {
  const num = Number(d || 2);
  if (num <= 2) return { label: `Cơ bản · Mức ${num}`, cls: 'bg-emerald-50 text-emerald-800 border-emerald-200' };
  if (num === 3) return { label: 'Vận dụng · Mức 3', cls: 'bg-amber-50 text-amber-900 border-amber-200' };
  return { label: `Nâng cao · Mức ${num}`, cls: 'bg-rose-50 text-rose-800 border-rose-200' };
}

export default function HalogenPracticePanel({
  soundEnabled = true,
  teacherMode = false,
  onAwardPoints,
}) {
  const isStudentView = useIsStudentView();
  const laGiaoVien = !isStudentView;
  const [modeFilter, setModeFilter] = useState('all');
  const [diffBucket, setDiffBucket] = useState('all');
  const [idx, setIdx] = useState(0);
  const [mcqChoice, setMcqChoice] = useState(null);
  const [wrongMcqIndices, setWrongMcqIndices] = useState([]);
  const [tfChoices, setTfChoices] = useState({});
  const [saInput, setSaInput] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [showHint, setShowHint] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);
  const [solvedIds, setSolvedIds] = useState(() => new Set());

  const visiblePracticeItems = useMemo(() => filterVisibleItems(DATA_HALOGEN_PRACTICE), []);

  const modeCounts = useMemo(() => {
    const counts = { all: visiblePracticeItems.length };
    for (const q of visiblePracticeItems) {
      counts[q.mode] = (counts[q.mode] || 0) + 1;
    }
    return counts;
  }, [visiblePracticeItems]);

  const visibleModes = useMemo(
    () => HALOGEN_PRACTICE_MODES.filter((m) => m.id === 'all' || (modeCounts[m.id] || 0) > 0),
    [modeCounts],
  );

  const modeList = useMemo(
    () => (modeFilter === 'all' ? visiblePracticeItems : visiblePracticeItems.filter((q) => q.mode === modeFilter)),
    [modeFilter, visiblePracticeItems],
  );

  const diffCounts = useMemo(() => {
    const counts = {};
    for (const b of DIFFICULTY_BUCKETS) {
      counts[b.id] = modeList.filter((q) => b.match(Number(q.difficulty || 2))).length;
    }
    return counts;
  }, [modeList]);

  const visibleDiffs = useMemo(
    () => DIFFICULTY_BUCKETS.filter((b) => b.id === 'all' || (diffCounts[b.id] || 0) > 0),
    [diffCounts],
  );

  useEffect(() => {
    if (diffBucket !== 'all' && (diffCounts[diffBucket] || 0) === 0) {
      setDiffBucket('all');
      setIdx(0);
    }
  }, [diffBucket, diffCounts]);

  const list = useMemo(() => {
    const bucketObj = DIFFICULTY_BUCKETS.find((b) => b.id === diffBucket) || DIFFICULTY_BUCKETS[0];
    return modeList
      .filter((q) => bucketObj.match(Number(q.difficulty || 2)))
      .sort((a, b) => Number(a.difficulty || 2) - Number(b.difficulty || 2));
  }, [modeList, diffBucket]);

  const safeIdx = Math.min(idx, Math.max(0, list.length - 1));
  const q = list[safeIdx];
  const shuffledOptions = useMemo(
    () => (q?.mode === 'choice' ? getShuffledOptionsBySeed(q.options, q.id, q.ans ?? 0) : []),
    [q],
  );
  const correctDisplayIdx = shuffledOptions.findIndex((o) => o.isCorrect);

  const resetLocal = () => {
    setMcqChoice(null);
    setWrongMcqIndices([]);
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

    if (q.mode === 'choice') {
      if (mcqChoice === null) {
        playSound('wrong', soundEnabled);
        setFeedback({ ok: false, incomplete: true, msg: 'Vui lòng chọn 1 đáp án trước khi nộp bài.' });
        return;
      }
      ok = Boolean(shuffledOptions[mcqChoice]?.isCorrect);
      if (!ok) {
        setWrongMcqIndices((prev) => Array.from(new Set([...prev, mcqChoice])));
      }
    } else if (q.mode === 'true_false') {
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
        onAwardPoints?.({ id: q.id, title: q.title, topicName: 'Ch. 7: Nhóm Halogen' }, 15);
      }
      setFeedback({
        ok: true,
        msg: already
          ? '✓ Chính xác. Bạn đã nắm vững kiến thức Chương 7.'
          : `✓ Chính xác.${formatPointsSuffix(15)} Xem giải thích chi tiết bên dưới.`,
      });
    } else {
      playSound('wrong', soundEnabled);
      const studentWrongMsg =
        q.mode === 'choice'
          ? 'Chưa đúng, em chọn lại nhé'
          : q.mode === 'true_false'
            ? `Đúng ${tfCorrectCount} trên ${tfTotalCount} ý`
            : 'Chưa đúng, em sửa rồi nộp lại nhé';
      setFeedback({
        ok: false,
        correctCount: tfCorrectCount,
        totalCount: tfTotalCount,
        msg: canRevealNow
          ? '✗ Chưa chính xác – hãy đối chiếu đáp án chuẩn và giải thích bên dưới.'
          : studentWrongMsg,
      });
    }
  };

  if (!q) return null;
  const diffMeta = getDifficultyBadge(q.difficulty);
  const canViewAnswer = duocXemDapAn({ laGiaoVien, daDung: Boolean(feedback && !feedback.incomplete && feedback.ok) });

  return (
    <div className="space-y-4" data-testid="ch7-halogen-practice-panel">
      {/* Thanh lọc dạng bài + độ khó + chọn nhanh */}
      <div className="bg-white rounded-2xl p-3.5 border border-slate-200 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5" data-testid="ch7-mode-filter-bar">
            {visibleModes.map((m) => (
              <button
                key={m.id}
                type="button"
                data-testid={`ch7-mode-${m.id}`}
                onClick={() => {
                  setModeFilter(m.id);
                  setIdx(0);
                  resetLocal();
                  playSound('click', soundEnabled);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition ${
                  modeFilter === m.id
                    ? 'bg-[#1B263B] text-white border-[#1B263B]'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-[#C93C1B]'
                }`}
              >
                {m.label} ({modeCounts[m.id] || 0})
              </button>
            ))}
          </div>
          <span className="text-xs font-bold text-emerald-700">
            Đã hoàn thành: {solvedIds.size}/{visiblePracticeItems.length} câu
          </span>
        </div>

        {/* Bộ lọc độ khó tăng dần (tự ẩn nhóm 0 câu) */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-1.5" data-testid="ch7-diff-filter-bar">
            <span className="text-xs font-extrabold text-slate-500 mr-1">Độ khó:</span>
            {visibleDiffs.map((b) => (
              <button
                key={b.id}
                type="button"
                data-testid={`ch7-diff-${b.id}`}
                onClick={() => {
                  setDiffBucket(b.id);
                  setIdx(0);
                  resetLocal();
                  playSound('click', soundEnabled);
                }}
                className={`px-2.5 py-1 rounded-xl text-xs font-bold border cursor-pointer transition ${
                  diffBucket === b.id
                    ? 'bg-[#C93C1B] text-white border-[#C93C1B]'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-[#C93C1B]'
                }`}
              >
                {b.label} ({diffCounts[b.id] || 0})
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => selectQuestion((safeIdx - 1 + list.length) % list.length)}
              className="bg-slate-100 text-[#1B263B] hover:bg-slate-200 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer shrink-0"
            >
              ← Câu trước
            </button>
            <button
              type="button"
              onClick={() => selectQuestion((safeIdx + 1) % list.length)}
              className="bg-[#C93C1B] text-white px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer flex items-center gap-1 shrink-0"
            >
              Câu tiếp <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Chọn nhanh theo tìm kiếm + lưới số câu gọn */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
          <SearchableQuestionSelect
            items={list}
            currentIndex={safeIdx}
            onSelectIndex={(i) => selectQuestion(i)}
          />
          <div className="flex flex-wrap gap-1.5 py-0.5 flex-1">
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
                      ? 'bg-[#C93C1B] text-white border-[#C93C1B]'
                      : done
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-[#C93C1B]'
                  }`}
                >
                  {i + 1}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Thẻ câu hỏi chính */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="px-2.5 py-1 rounded-lg bg-orange-50 text-[#C93C1B] border border-orange-200 text-xs font-extrabold">
              Câu {safeIdx + 1}/{list.length} · {q.tag}
            </span>
            <span className={`px-2.5 py-1 rounded-lg border text-xs font-extrabold ${diffMeta.cls}`}>
              {diffMeta.label}
            </span>
          </div>
          {solvedIds.has(q.id) && (
            <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-extrabold flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Đã hoàn thành
            </span>
          )}
        </div>

        <h3 className="text-base sm:text-lg font-extrabold text-[#1B263B] leading-snug break-words">{q.question}</h3>

        {/* Trắc nghiệm */}
        {q.mode === 'choice' && (
          <div className="grid grid-cols-1 gap-2.5">
            {shuffledOptions.map((opt, i) => {
              const isSel = mcqChoice === i;
              const isSubmitted = Boolean(feedback && !feedback.incomplete);
              const isRight = opt.isCorrect;
              const wasWrong = wrongMcqIndices.includes(i);
              const letter = ['A', 'B', 'C', 'D'][i];
              let cls = isSel
                ? 'bg-orange-50 border-[#C93C1B] text-[#1B263B]'
                : 'bg-white border-slate-200 hover:border-slate-300 text-slate-700';
              let badge = isSel ? 'bg-[#C93C1B] text-white' : 'bg-slate-100 text-slate-600';
              if ((isSubmitted && canViewAnswer) || (laGiaoVien && teacherMode && showAnswer)) {
                cls = isRight
                  ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                  : isSel || wasWrong
                    ? 'bg-red-50 border-red-400 text-red-900'
                    : 'bg-slate-50 border-slate-200 text-slate-500';
                badge = isRight
                  ? 'bg-emerald-600 text-white'
                  : isSel || wasWrong
                    ? 'bg-red-600 text-white'
                    : 'bg-slate-200 text-slate-600';
              } else if (wasWrong || (isSubmitted && isSel && !isRight)) {
                cls = 'bg-red-50 border-red-400 text-red-900';
                badge = 'bg-red-600 text-white';
              }
              return (
                <button
                  key={i}
                  type="button"
                  data-testid={`ch7-choice-${i}`}
                  onClick={() => {
                    setMcqChoice(i);
                    setFeedback(null);
                    playSound('click', soundEnabled);
                  }}
                  className={`w-full text-left p-3.5 rounded-2xl border-2 transition cursor-pointer flex items-start gap-3 ${cls}`}
                >
                  <span className={`w-7 h-7 rounded-lg font-black text-xs flex items-center justify-center shrink-0 ${badge}`}>
                    {letter}
                  </span>
                  <span className="text-sm font-semibold leading-relaxed pt-0.5 flex-1">{opt.text}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Đúng / Sai 4 ý */}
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
                      <span className="font-black uppercase text-[#C93C1B] mr-1.5">{st.id})</span>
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
                              : 'bg-white text-slate-700 border-slate-300 hover:border-[#C93C1B]'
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

        {/* Trả lời ngắn */}
        {q.mode === 'short_answer' && (
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 sm:p-4 space-y-1">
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
              testId="ch7-sa-input"
            />
            <p className="text-xs text-slate-500">Dùng dấu phẩy cho số thập phân, ví dụ 1,5</p>
          </div>
        )}

        {/* Thanh hành động */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
          <button
            type="button"
            data-testid="ch7-submit-btn"
            disabled={q.mode === 'short_answer' && !String(saInput || '').trim()}
            onClick={handleCheck}
            className="bg-[#C93C1B] text-white font-bold px-5 py-2.5 rounded-xl cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            <Check className="w-4 h-4" /> Nộp bài
          </button>
          <button
            type="button"
            data-testid="ch7-reset-btn"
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
            data-testid="ch7-hint-btn"
            onClick={() => setShowHint((v) => !v)}
            className="ml-auto bg-indigo-50 text-indigo-700 font-semibold px-4 py-2.5 rounded-xl border border-indigo-200 cursor-pointer flex items-center gap-1.5"
          >
            <HelpCircle className="w-4 h-4" /> Gợi ý
          </button>
        </div>

        {feedback && (
          <div
            data-testid="ch7-feedback"
            className={`rounded-2xl p-3.5 border text-sm font-semibold flex items-start gap-2.5 ${
              feedback.incomplete
                ? 'bg-amber-50 border-amber-300 text-amber-900'
                : feedback.ok
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-red-50 border-red-200 text-red-800'
            }`}
          >
            {feedback.ok ? (
              <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
            )}
            <span>{feedback.msg}</span>
          </div>
        )}

        {showHint && (
          <div data-testid="ch7-hint-box" className="bg-indigo-50 border border-indigo-200 rounded-2xl p-3.5 text-sm text-indigo-950">
            <div className="font-bold text-indigo-700 mb-1">Gợi ý từng bước:</div>
            {renderHintSteps(locGoiYChoHocSinh(q, q.stepByStepHint, { laGiaoVien }))}
          </div>
        )}

        {showAnswer && canViewAnswer && (
          <div data-testid="ch7-answer-box" className="bg-emerald-50/80 border-2 border-emerald-200 rounded-2xl p-4 space-y-2 text-xs sm:text-sm">
            <div className="font-black text-emerald-900">
              ĐÁP ÁN CHUẨN:{' '}
              <span className="text-[#1B263B]">
                {q.mode === 'choice'
                  ? `${['A', 'B', 'C', 'D'][correctDisplayIdx >= 0 ? correctDisplayIdx : q.ans]}. ${shuffledOptions[correctDisplayIdx]?.text ?? q.options[q.ans]}`
                  : q.mode === 'short_answer'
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
