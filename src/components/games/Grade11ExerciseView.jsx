import React, { useState, useEffect, useMemo } from 'react';
import {
  Check,
  ArrowRight,
  RotateCcw,
  Filter,
  Eye,
  Lightbulb,
} from '../Icons';
import { TeacherPanel, EmptyFilterState } from '../SharedUI';
import CurriculumFilterBar, { useCurriculumFilter } from '../CurriculumFilterBar';
import QuickCustomQuestionBar from '../shared/QuickCustomQuestionBar';
import {
  getShuffledChoices,
  parseShortAnswerNumber,
} from './IntermolecularGame';
import { so } from '../../data/kho/moPhong11';
import { veDong, veCongThuc } from '../../data/kho/congThuc';
import { veDe } from '../../data/kho/phoIRMS';
import { playSound, getChapterLabel } from '../../utils/helpers';
import { useIsStudentView } from '../../utils/worksheetContext';
import {
  StudentStickyActionBar,
  formatShortChapterLabel,
} from '../shared/StudentMinimalUI';
import ThanhCau from '../shared/ThanhCau';
import ODapSo from '../shared/ODapSo';
import { useLuuBaiLam } from '../../utils/luuBaiLam';
import { chamDapSo, docDapSo, hienSo } from '../../utils/dapSo';
import { duocXemDapAn, locGoiYChoHocSinh, coTheHienBayHayNham } from '../../utils/xemDapAn';
import { Button, OptionButton, FeedbackBanner, HintBox } from '../shared/UiKit';
import { FEATURES } from '../../config/features';

const DIFFICULTY_META = {
  1: { label: 'Mức 1 · Nhận biết', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  2: { label: 'Mức 2 · Thông hiểu', cls: 'bg-sky-50 text-sky-700 border-sky-200' },
  3: { label: 'Mức 3 · Vận dụng', cls: 'bg-amber-50 text-amber-800 border-amber-200' },
  4: { label: 'Mức 4 · Vận dụng cao', cls: 'bg-orange-50 text-orange-800 border-orange-200' },
};

const MODE_OPTIONS = [
  { id: 'all', label: 'Tất cả' },
  { id: 'choice', label: 'Trắc nghiệm' },
  { id: 'true_false', label: 'Đúng / Sai' },
  { id: 'short_answer', label: 'Trả lời ngắn' },
];

export const GRADE11_MODE_BADGE_MAP = {
  choice: 'Trắc nghiệm nhiều lựa chọn',
  true_false: 'Đúng / Sai (4 ý)',
  short_answer: 'Trả lời ngắn',
};

export function VeDongSpan({ text, className = '' }) {
  return (
    <span
      className={`ct-chu ${className}`}
      dangerouslySetInnerHTML={{ __html: veDong(String(text ?? '')) }}
    />
  );
}

export function formatStepFormulaHtml(s) {
  if (!s) return '';
  const cleaned = String(s)
    .replace(/\^\((-?\d+)\)/g, '^{$1}')
    .replace(/\^0,5/g, '^{0,5}')
    .replace(/log\(([^)]*)\)/g, '"lg"($1)')
    .replace(/-/g, '−');
  return veCongThuc(cleaned);
}

/**
 * Chuẩn hóa đáp án cho câu có danh sách phát biểu đánh số (pb):
 * Chấp nhận "134", "1 3 4", "1,3,4", "1, 3, 4" là như nhau (chỉ áp dụng khi câu có trường pb).
 */
export function parseStatementSequenceNumber(raw) {
  const cleaned = String(raw ?? '').trim();
  if (!cleaned) return Number.NaN;
  if (!/^[\d\s,]+$/.test(cleaned)) return Number.NaN;
  const digits = cleaned.replace(/[\s,]+/g, '');
  if (!digits) return Number.NaN;
  return Number(digits);
}

export function evaluateGrade11ExerciseAnswer(item, payload) {
  if (!item) return { ok: false, msg: 'Không tìm thấy câu hỏi.' };

  if (item.mode === 'choice') {
    const pickedOpt = payload?.chosen;
    if (!pickedOpt) {
      return { ok: false, incomplete: true, msg: 'Vui lòng chọn một phương án trước khi nộp bài.' };
    }
    if (pickedOpt.isCorrect) {
      return { ok: true, msg: 'Chính xác.' };
    }
    return {
      ok: false,
      msg: 'Chưa chính xác – hãy xem lại đáp án đúng và giải thích bên dưới.',
    };
  }

  if (item.mode === 'true_false') {
    const answersMap = payload || {};
    const statements = item.statements || [];
    const unanswered = statements.some((st) => typeof answersMap[st.id] !== 'boolean');
    if (unanswered) {
      return {
        ok: false,
        incomplete: true,
        msg: 'Vui lòng chọn đủ cả 4 ý (a, b, c, d) Đúng hoặc Sai trước khi nộp bài.',
      };
    }
    let correctCount = 0;
    statements.forEach((st) => {
      if (answersMap[st.id] === st.isTrue) correctCount += 1;
    });
    const allOk = correctCount === statements.length;
    return {
      ok: allOk,
      correctCount,
      totalCount: statements.length,
      msg: allOk
        ? `Đúng cả ${statements.length}/${statements.length} ý.`
        : `Đúng ${correctCount}/${statements.length} ý – hãy xem lời giải bên dưới.`,
    };
  }

  // short_answer
  const hasPb = Array.isArray(item.pb) && item.pb.length > 0;
  const expected = Number(item.answer);
  const tol = hasPb
    ? 0
    : typeof item.tolerance === 'number' && Number.isFinite(item.tolerance)
      ? item.tolerance
      : 0.01;
  const userNum = hasPb
    ? (Number.isFinite(docDapSo(payload)) ? docDapSo(payload) : parseStatementSequenceNumber(payload))
    : docDapSo(payload);

  if (Number.isNaN(userNum)) {
    return {
      ok: false,
      incomplete: true,
      msg: hasPb
        ? 'Vui lòng nhập các số phát biểu theo thứ tự tăng dần (VD: 134).'
        : 'Vui lòng nhập một con số hợp lệ (chấp nhận cả dấu phẩy và dấu chấm).',
    };
  }
  const ok = hasPb
    ? (chamDapSo(payload, expected, 0) || Math.abs(userNum - expected) <= 1e-9)
    : chamDapSo(payload, expected, tol);
  const disp = hasPb
    ? String(expected)
    : `${so(expected, 4)}${item.rawUnit ? ` ${item.rawUnit}` : ''}`;
  return {
    ok,
    msg: ok
      ? `Chính xác. Đáp số: ${disp}.`
      : `Chưa đúng. Đáp số đúng là ${disp}.`,
  };
}

export default function Grade11ExerciseView({
  gameId,
  gameTitle,
  items = [],
  onScore,
  soundEnabled,
  teacherMode,
  isTeacher = false,
  onResetFilter,
  gradeFilter = '11',
  lessonFilter = 'all',
  onLessonChange,
  onHudMetaChange = null,
  hideCustomQuestionBar = false,
  preserveOrder = false,
}) {
  const isStudentView = useIsStudentView();
  const [modeFilter, setModeFilter] = useState('all');
  const [idx, setIdx] = useState(0);
  const [scoredIds, setScoredIds] = useState(() => new Set());

  const [pickedOptIdx, setPickedOptIdx] = useState(null);
  const [wrongPickedIndices, setWrongPickedIndices] = useState([]);
  const [tfAnswers, setTfAnswers] = useState({});
  const [shortInput, setShortInput] = useState('');
  const [submitState, setSubmitState] = useState(null);
  const [showHint, setShowHint] = useState(false);

  const {
    filteredItems: currItems,
    filterProps,
    filterKey: currFilterKey,
    resetFilter: resetCurriculumFilter,
  } = useCurriculumFilter(items, {
    gradeFilter,
    lessonFilter,
    onLessonChange,
    showDifficulty: true,
    soundEnabled,
    preserveOrder,
  });

  const modeCounts = useMemo(() => {
    const counts = { all: currItems.length, choice: 0, true_false: 0, short_answer: 0 };
    currItems.forEach((it) => {
      if (it?.mode && counts[it.mode] !== undefined) counts[it.mode] += 1;
    });
    return counts;
  }, [currItems]);

  const filteredItems = useMemo(() => {
    if (modeFilter === 'all') return currItems;
    return currItems.filter((it) => it.mode === modeFilter);
  }, [currItems, modeFilter]);

  const baiLam = useLuuBaiLam(`hoctab_${gameId}`, filteredItems);
  const filterKey = `${gameId}|${currFilterKey}|${modeFilter}`;
  const prevFilterKeyRef = React.useRef(null);

  function resetAttemptState() {
    setPickedOptIdx(null);
    setWrongPickedIndices([]);
    setTfAnswers({});
    setShortInput('');
    setSubmitState(null);
    setShowHint(false);
  }

  useEffect(() => {
    const isInitial = prevFilterKeyRef.current === null;
    prevFilterKeyRef.current = filterKey;
    setIdx(isInitial ? baiLam.savedInitialIndex : 0);
  }, [filterKey]);

  const safeIdx = filteredItems.length > 0 ? Math.min(idx, filteredItems.length - 1) : 0;
  const item = filteredItems[safeIdx];
  const currentItemId = item?.id || '';

  useEffect(() => {
    if (!currentItemId) return;
    baiLam.setLastPosition(currentItemId, safeIdx);
    const saved = baiLam.getSaved(currentItemId);
    if (saved) {
      setPickedOptIdx(saved.pickedOptIdx ?? null);
      setWrongPickedIndices(Array.isArray(saved.wrongPickedIndices) ? saved.wrongPickedIndices : []);
      setTfAnswers(saved.tfAnswers || {});
      setShortInput(saved.shortInput ?? '');
      setSubmitState(saved.submitState ?? null);
      setShowHint(Boolean(saved.showHint));
    } else {
      resetAttemptState();
    }
  }, [currentItemId]);

  useEffect(() => {
    if (!onHudMetaChange) return;
    const studentLine =
      filteredItems.length > 0 && item
        ? `Câu ${safeIdx + 1}/${filteredItems.length} · ${formatShortChapterLabel(getChapterLabel(item.grade, item.chapterId)) || `Lớp ${item.grade || 11}`}`
        : gameTitle || 'Hóa học 11';
    onHudMetaChange({
      studentLine,
      label: item
        ? `Lớp ${item.grade || 11} • ${GRADE11_MODE_BADGE_MAP[item.mode] || 'Luyện tập'}`
        : gameTitle || 'Hóa học 11',
      title: filteredItems.length ? `Câu #${safeIdx + 1} / ${filteredItems.length}` : '0 câu hỏi',
      subtitle: item ? getChapterLabel(item.grade, item.chapterId) : undefined,
      count: filteredItems.length,
    });
  }, [filteredItems.length, item, safeIdx, gameTitle, onHudMetaChange]);

  const shuffledChoices = useMemo(() => {
    if (item?.mode !== 'choice') return [];
    const baseItem = {
      ...item,
      options: item.rawOptions || item.options || [],
    };
    return getShuffledChoices(baseItem);
  }, [item]);

  const questionHtml = useMemo(() => {
    if (!item) return '';
    if (!item.hinh && !item.pb) return '';
    return veDe({
      de: item.rawQuestion || item.question || '',
      pb: item.pb,
      hinh: item.hinh,
    });
  }, [item]);

  const jumpTo = (nextIdx) => {
    setIdx(Math.max(0, Math.min(nextIdx, Math.max(0, filteredItems.length - 1))));
    playSound('click', soundEnabled);
  };

  const handleRedoCurrent = () => {
    if (item?.id) baiLam.clearState(item.id);
    resetAttemptState();
  };

  const awardQuestionPoints = (targetItem, pts = 15) => {
    if (!targetItem) return true;
    const already = scoredIds.has(targetItem.id);
    if (!already) {
      setScoredIds((prev) => new Set(prev).add(targetItem.id));
    }
    onScore?.(already ? 0 : pts, true, {
      id: targetItem.id,
      topic: gameTitle || gameId,
      title: targetItem.teacherLabel || targetItem.title,
    });
    return already;
  };

  const handleSubmitChoice = () => {
    if (!item) return;
    const chosen = pickedOptIdx !== null ? shuffledChoices[pickedOptIdx] : null;
    const res = evaluateGrade11ExerciseAnswer(item, { chosen });
    setSubmitState(res);
    if (res.incomplete) {
      playSound('wrong', soundEnabled);
      return;
    }
    const nextWrongPicked = res.ok
      ? wrongPickedIndices
      : Array.from(new Set([...wrongPickedIndices, pickedOptIdx]));
    if (!res.ok) setWrongPickedIndices(nextWrongPicked);
    baiLam.recordState(item.id, {
      pickedOptIdx,
      wrongPickedIndices: nextWrongPicked,
      submitState: res,
      showHint,
      result: res.ok ? 'dung' : 'sai',
    });
    if (res.ok) {
      playSound('correct', soundEnabled);
      awardQuestionPoints(item, 15);
    } else {
      playSound('wrong', soundEnabled);
      onScore?.(0, false, {
        id: item.id,
        topic: gameTitle || gameId,
        title: item.teacherLabel || item.title,
        misconception: item.misconception || res.msg,
        answerSignature: `choice:${pickedOptIdx}`,
      });
    }
  };

  const handleSubmitTrueFalse = () => {
    if (!item) return;
    const res = evaluateGrade11ExerciseAnswer(item, tfAnswers);
    setSubmitState(res);
    if (res.incomplete) {
      playSound('wrong', soundEnabled);
      return;
    }
    baiLam.recordState(item.id, {
      tfAnswers: { ...tfAnswers },
      submitState: res,
      showHint,
      result: res.ok ? 'dung' : 'sai',
    });
    if (res.ok) {
      playSound('correct', soundEnabled);
      awardQuestionPoints(item, 20);
    } else {
      playSound('wrong', soundEnabled);
      const tfSig = `tf:${(item.statements || []).map((st) => `${st.id}:${tfAnswers[st.id]}`).join(',')}`;
      onScore?.(0, false, {
        id: item.id,
        topic: gameTitle || gameId,
        title: item.teacherLabel || item.title,
        misconception: item.misconception || res.msg,
        answerSignature: tfSig,
      });
    }
  };

  const handleSubmitShort = () => {
    if (!item) return;
    const res = evaluateGrade11ExerciseAnswer(item, shortInput);
    setSubmitState(res);
    if (res.incomplete) {
      playSound('wrong', soundEnabled);
      return;
    }
    baiLam.recordState(item.id, {
      shortInput,
      submitState: res,
      showHint,
      result: res.ok ? 'dung' : 'sai',
    });
    if (res.ok) {
      playSound('correct', soundEnabled);
      awardQuestionPoints(item, 15);
    } else {
      playSound('wrong', soundEnabled);
      onScore?.(0, false, {
        id: item.id,
        topic: gameTitle || gameId,
        title: item.teacherLabel || item.title,
        misconception: item.misconception || res.msg,
        answerSignature: `short:${String(shortInput || '').trim()}`,
      });
    }
  };

  const handleTeacherSolve = () => {
    if (!teacherMode || !item) return;
    if (item.mode === 'choice') {
      const rightIdx = shuffledChoices.findIndex((c) => c.isCorrect);
      setPickedOptIdx(rightIdx >= 0 ? rightIdx : 0);
      setSubmitState({ ok: true, msg: 'Đáp án mẫu (GV).' });
    } else if (item.mode === 'true_false') {
      const filled = {};
      (item.statements || []).forEach((st) => { filled[st.id] = st.isTrue; });
      setTfAnswers(filled);
      setSubmitState({ ok: true, correctCount: 4, totalCount: 4, msg: 'Đã hiện đáp án mẫu 4 ý (Đúng/Sai).' });
    } else if (item.mode === 'short_answer') {
      const hasPb = Array.isArray(item.pb) && item.pb.length > 0;
      const ansText = hienSo(item.answer);
      setShortInput(ansText);
      setSubmitState({
        ok: true,
        msg: `Đáp án mẫu (GV): ${ansText}${!hasPb && item.rawUnit ? ` ${item.rawUnit}` : ''}.`,
      });
    }
    playSound('snap', soundEnabled);
  };

  const isFinalSubmitted = Boolean(submitState && !submitState.incomplete);
  const laGiaoVien = !isStudentView;
  const isAnsweredCorrect = Boolean(isFinalSubmitted && submitState.ok);
  const canViewAnswer = duocXemDapAn({ laGiaoVien, daDung: isAnsweredCorrect });
  const isLocked = isAnsweredCorrect || (isFinalSubmitted && laGiaoVien);
  const canSubmitAgain =
    item?.mode === 'short_answer' ? !isAnsweredCorrect : !isLocked;
  const filteredHintSteps = useMemo(
    () => (item?.rawHintSteps?.length > 0 ? locGoiYChoHocSinh(item, item.rawHintSteps, { laGiaoVien }) : []),
    [item, laGiaoVien],
  );
  const diffMeta = DIFFICULTY_META[item?.difficulty] || DIFFICULTY_META[1];
  const hasPb = Array.isArray(item?.pb) && item.pb.length > 0;
  const hasMultipleModes =
    [modeCounts.choice, modeCounts.true_false, modeCounts.short_answer].filter((c) => c > 0).length > 1;

  return (
    <div className="space-y-4">
      <CurriculumFilterBar {...filterProps} />

      {!hideCustomQuestionBar && (
        <QuickCustomQuestionBar
          gameId={gameId}
          gameTitle={gameTitle || gameId}
          teacherMode={teacherMode}
          isTeacher={isTeacher}
          onScore={onScore}
          soundEnabled={soundEnabled}
        />
      )}

      {!isStudentView && hasMultipleModes && (
        <div
          className="bg-white rounded-2xl p-3 border border-slate-200 shadow-xs flex flex-wrap items-center gap-1.5"
          data-testid="hoctab-mode-filters"
        >
          <span className="text-[13px] font-extrabold uppercase text-slate-400 mr-1 flex items-center gap-1">
            <Filter className="w-3 h-3 text-[#C93C1B]" /> Dạng bài:
          </span>
          {MODE_OPTIONS.filter((m) => m.id === 'all' || (modeCounts[m.id] || 0) > 0).map((m) => (
            <button
              key={m.id}
              type="button"
              data-testid={`hoctab-mode-btn-${m.id}`}
              onClick={() => { setModeFilter(m.id); playSound('click', soundEnabled); }}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border transition cursor-pointer ${
                modeFilter === m.id
                  ? 'bg-[#1B263B] text-white border-[#1B263B]'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-[#C93C1B]'
              }`}
            >
              {m.label} ({modeCounts[m.id] || 0})
            </button>
          ))}
        </div>
      )}

      {!item ? (
        <EmptyFilterState
          onReset={() => {
            setModeFilter('all');
            resetCurriculumFilter();
            onResetFilter?.();
          }}
        />
      ) : (
        <>
          <TeacherPanel
            enabled={teacherMode}
            items={filteredItems}
            currentIndex={safeIdx}
            onSelectIndex={jumpTo}
            currentItem={item}
            studentAnswered={isFinalSubmitted}
            getItemLabel={(it, i) => {
              const badge =
                it.mode === 'choice' ? '[TN] ' : it.mode === 'true_false' ? '[ĐS] ' : '[TLN] ';
              const labelText = it.teacherLabel || it.title || it.question || '';
              return `${badge}#${i + 1} [L${it.grade || 11}] ${labelText}`;
            }}
            closedLabel={
              item.isLegacyIR && !isFinalSubmitted
                ? `Câu ${safeIdx + 1}`
                : null
            }
          />

          <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-1 rounded-lg bg-[#1B263B] text-white text-xs font-extrabold">
                  {GRADE11_MODE_BADGE_MAP[item.mode]}
                </span>
                <span className={`px-2.5 py-1 rounded-lg border text-xs font-extrabold ${diffMeta.cls}`}>
                  {diffMeta.label}
                </span>
                {item.topicName && (
                  <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold">
                    {item.topicName}
                  </span>
                )}
              </div>
            </div>

            <div className="bg-[#F4F6F9] border border-slate-200 rounded-2xl p-4 space-y-1">
              {item.hinh || item.pb ? (
                <div
                  className="chem-question-text ir-de-host"
                  data-testid="hoctab-question-text"
                  dangerouslySetInnerHTML={{ __html: questionHtml }}
                />
              ) : (
                <h3 className="chem-question-text" data-testid="hoctab-question-text">
                  <VeDongSpan text={item.rawQuestion || item.question} />
                </h3>
              )}
            </div>

            {/* Dạng Trắc nghiệm */}
            {item.mode === 'choice' && (
              <div className="grid grid-cols-1 gap-2.5" data-testid="hoctab-choice-area">
                {shuffledChoices.map((ch, cIdx) => {
                  const isPicked = pickedOptIdx === cIdx;
                  const wasWrong = wrongPickedIndices.includes(cIdx);
                  const optState = isFinalSubmitted && canViewAnswer
                    ? ch.isCorrect
                      ? 'correct'
                      : isPicked || wasWrong
                        ? 'wrong'
                        : 'muted'
                    : wasWrong || (isFinalSubmitted && isPicked && !ch.isCorrect)
                      ? 'wrong'
                      : 'default';
                  return (
                    <OptionButton
                      key={cIdx}
                      testId={`hoctab-choice-${cIdx}`}
                      letter={['A', 'B', 'C', 'D'][cIdx]}
                      label={<VeDongSpan text={ch.text} />}
                      selected={isPicked}
                      state={optState}
                      disabled={isLocked}
                      onClick={() => {
                        if (isLocked) return;
                        setPickedOptIdx(cIdx);
                        setSubmitState(null);
                        playSound('click', soundEnabled);
                      }}
                    />
                  );
                })}
              </div>
            )}

            {/* Dạng Đúng / Sai 4 ý */}
            {item.mode === 'true_false' && (
              <div className="space-y-2.5" data-testid="hoctab-tf-area">
                {(item.statements || []).map((st) => {
                  const val = tfAnswers[st.id];
                  const revealed = isFinalSubmitted && canViewAnswer;
                  const stOk = revealed && val === st.isTrue;
                  return (
                    <div
                      key={st.id}
                      className={`p-3.5 rounded-2xl border-2 space-y-2 transition ${
                        revealed
                          ? stOk
                            ? 'bg-[#ECFDF5] border-[#A7F3D0]'
                            : 'bg-[#FEF2F2] border-[#FECACA]'
                          : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                        <div className="chem-option-text text-[#1B263B]">
                          <span className="inline-block px-2 py-0.5 rounded-md bg-[#1B263B] text-white text-[13px] font-bold mr-2">
                            {st.id})
                          </span>
                          <VeDongSpan text={st.rawText || st.text} />
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {[
                            { boolVal: true, label: 'Đúng' },
                            { boolVal: false, label: 'Sai' },
                          ].map((opt) => (
                            <button
                              key={String(opt.boolVal)}
                              type="button"
                              disabled={isLocked}
                              data-testid={`hoctab-tf-${st.id}-${opt.boolVal}`}
                              onClick={() => {
                                if (isLocked) return;
                                setTfAnswers((p) => ({ ...p, [st.id]: opt.boolVal }));
                                setSubmitState(null);
                                playSound('click', soundEnabled);
                              }}
                              className={`min-h-[44px] px-4 py-2 rounded-xl text-[15px] font-semibold border-2 cursor-pointer transition ${
                                val === opt.boolVal
                                  ? 'bg-[#1B263B] text-white border-[#1B263B]'
                                  : 'bg-white text-[#1B263B] border-slate-300 hover:border-[#1B263B]'
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>
                      {revealed && (
                        <div className="text-[13px] font-bold text-[#475569]">
                          Đáp án ý {st.id}):{' '}
                          <span className={st.isTrue ? 'text-[#047857]' : 'text-[#B91C1C]'}>
                            {st.isTrue ? 'Đúng' : 'Sai'}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Dạng Trả lời ngắn */}
            {item.mode === 'short_answer' && (
              <div className="space-y-1" data-testid="hoctab-short-area">
                <ODapSo
                  value={shortInput}
                  onChange={(nextVal) => { setShortInput(nextVal); setSubmitState(null); }}
                  onSubmit={handleSubmitShort}
                  dap={item.answer}
                  donVi={!hasPb && (item.rawUnit || item.unit) ? <VeDongSpan text={item.rawUnit || item.unit} /> : ''}
                  trangThai={isFinalSubmitted ? (submitState.ok ? 'dung' : 'sai') : ''}
                  testId="hoctab-short-input"
                />
                <p className="text-xs text-slate-500">Dùng dấu phẩy cho số thập phân, ví dụ 1,5</p>
              </div>
            )}

            {/* Thanh nút hành động */}
            <StudentStickyActionBar
              isStudentView={isStudentView && canSubmitAgain}
              className="flex flex-wrap items-center gap-2 pt-1"
            >
              {canSubmitAgain && (
                <Button
                  variant="primary"
                  size="md"
                  data-testid="hoctab-check-btn"
                  disabled={item.mode === 'short_answer' && !String(shortInput || '').trim()}
                  onClick={
                    item.mode === 'choice'
                      ? handleSubmitChoice
                      : item.mode === 'true_false'
                        ? handleSubmitTrueFalse
                        : handleSubmitShort
                  }
                  leftIcon={<Check className="w-4 h-4" />}
                  className={isStudentView ? 'flex-1 sm:flex-none' : ''}
                >
                  Nộp bài
                </Button>
              )}

              <Button
                variant="secondary"
                size="md"
                data-testid="hoctab-reset-btn"
                onClick={() => { resetAttemptState(); playSound('click', soundEnabled); }}
                leftIcon={<RotateCcw className="w-4 h-4" />}
              >
                Làm lại
              </Button>

              {filteredHintSteps.length > 0 && !isAnsweredCorrect && (
                <Button
                  variant="amber"
                  size="md"
                  data-testid="hoctab-hint-btn"
                  onClick={() => { setShowHint((h) => !h); playSound('click', soundEnabled); }}
                  leftIcon={<Lightbulb className="w-4 h-4" />}
                >
                  {showHint ? 'Ẩn gợi ý' : 'Gợi ý'}
                </Button>
              )}

              {teacherMode && !isStudentView && (
                <Button
                  variant="secondary"
                  size="md"
                  data-testid="hoctab-solve-btn"
                  onClick={handleTeacherSolve}
                  leftIcon={<Eye className="w-4 h-4" />}
                  className="ml-auto"
                >
                  Đáp án mẫu
                </Button>
              )}
            </StudentStickyActionBar>

            {/* Gợi ý từng bước */}
            {showHint && !isAnsweredCorrect && filteredHintSteps.length > 0 && (
              <HintBox title="Gợi ý từng bước" testId="hoctab-hint-box">
                <ol className="list-decimal pl-5 space-y-1">
                  {filteredHintSteps.map((st, sIdx) => (
                    <li key={sIdx}>
                      <VeDongSpan text={st} />
                    </li>
                  ))}
                </ol>
              </HintBox>
            )}

            {/* Kết quả, lời giải từng bước, danh sách peak (câu phổ cũ) & bẫy */}
            {submitState && (() => {
              const studentWrongTitle =
                item.mode === 'choice'
                  ? 'Chưa đúng, em chọn lại nhé'
                  : item.mode === 'true_false'
                    ? `Đúng ${submitState.correctCount ?? 0} trên ${submitState.totalCount ?? (item.statements || []).length} ý`
                    : 'Chưa đúng, em sửa rồi nộp lại nhé';
              const showMisconception = Boolean(
                isFinalSubmitted &&
                  item.rawMisconception &&
                  (canViewAnswer || coTheHienBayHayNham(item.rawMisconception, item, { laGiaoVien })),
              );
              return (
              <div className="space-y-3">
                <FeedbackBanner
                  tone={submitState.incomplete ? 'hint' : submitState.ok ? 'ok' : 'bad'}
                  testId="hoctab-feedback"
                  title={
                    submitState.incomplete
                      ? submitState.msg
                      : submitState.ok
                        ? `✓ Đúng – ${submitState.msg}`
                        : canViewAnswer
                          ? `✗ Sai — ${submitState.msg}`
                          : studentWrongTitle
                  }
                >
                  {isFinalSubmitted && canViewAnswer && !submitState.ok && item.mode === 'choice' && (
                    <div className="bg-white/85 border border-emerald-200 rounded-xl p-2.5 text-[#047857] font-semibold">
                      Đáp án đúng:{' '}
                      <VeDongSpan
                        text={
                          shuffledChoices.find((c) => c.isCorrect)?.text
                          || item.rawOptions?.[item.ans ?? 0]
                        }
                      />
                    </div>
                  )}

                  {isFinalSubmitted && canViewAnswer && item.mode === 'short_answer' && item.steps?.length > 0 && (
                    <div className="text-[#1B263B] bg-white/90 border border-slate-200 rounded-xl p-3 space-y-2" data-testid="hoctab-steps-solution">
                      <div className="font-bold">Lời giải từng bước:</div>
                      <ol className="list-decimal pl-5 space-y-1.5">
                        {item.steps.map((b, bIdx) => (
                          <li key={bIdx} className="leading-relaxed">
                            <VeDongSpan text={b.hoi} />:{' '}
                            {b.tinh && !/^[\d\s,.]+$/.test(b.tinh) && (
                              <>
                                <span
                                  className="ct-trong"
                                  dangerouslySetInnerHTML={{ __html: formatStepFormulaHtml(b.tinh) }}
                                />{' '}
                                ={' '}
                              </>
                            )}
                            <b>
                              {so(b.dap, 4)}
                              {b.dv ? <> <VeDongSpan text={b.dv} /></> : null}
                            </b>
                          </li>
                        ))}
                      </ol>
                    </div>
                  )}

                  {isFinalSubmitted && canViewAnswer && item.rawExplanation && (
                    <div className="text-[#1B263B] bg-white/90 border border-slate-200 rounded-xl p-3" data-testid="hoctab-explanation">
                      <b>Giải thích:</b> <VeDongSpan text={item.rawExplanation} />
                    </div>
                  )}

                  {isFinalSubmitted && canViewAnswer && Array.isArray(item.legacyPeaks) && item.legacyPeaks.length > 0 && (
                    <div className="text-[#1B263B] bg-white/90 border border-slate-200 rounded-xl p-3 space-y-1.5" data-testid="ir-legacy-peaks-list">
                      <div className="font-bold">Danh sách tín hiệu (peak) đặc trưng:</div>
                      <ul className="list-disc pl-5 space-y-1">
                        {item.legacyPeaks.map((pk, pkIdx) => (
                          <li key={pkIdx} className="leading-relaxed">
                            <b>{pk.wn} cm⁻¹ ({pk.label}):</b> {pk.note}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {showMisconception && (
                    <div className="bg-white/85 border border-red-200 rounded-xl p-2.5 text-[#B91C1C] font-medium" data-testid="hoctab-misconception">
                      <b>Chỗ hay nhầm:</b> <VeDongSpan text={item.rawMisconception} />
                    </div>
                  )}
                </FeedbackBanner>
              </div>
              );
            })()}

            <ThanhCau
              index={safeIdx}
              total={filteredItems.length}
              statuses={baiLam.statuses}
              onChangeIndex={jumpTo}
              canRedo={Boolean(isFinalSubmitted)}
              onRedo={handleRedoCurrent}
              soundEnabled={soundEnabled}
            />
          </div>
        </>
      )}
    </div>
  );
}
