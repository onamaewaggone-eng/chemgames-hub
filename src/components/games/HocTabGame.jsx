import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Check,
  ArrowRight,
  RotateCcw,
  Filter,
  Sparkles,
  BookOpen,
  Eye,
  Lightbulb,
} from '../Icons';
import { TeacherPanel, EmptyFilterState, GameHUD } from '../SharedUI';
import CurriculumFilterBar, { useCurriculumFilter } from '../CurriculumFilterBar';
import QuickCustomQuestionBar from '../shared/QuickCustomQuestionBar';
import {
  getShuffledChoices,
  parseShortAnswerNumber,
} from './IntermolecularGame';
import { ganLyThuyet, ganQuyTrinh, ganDangBay } from '../../data/kho/hocTab';
import { so } from '../../data/kho/moPhong11';
import { MO_PHONG_11 } from '../../data/kho/phoIRMS';
import { veDong, veCongThuc } from '../../data/kho/congThuc';
import {
  getGrade11TabLessons,
  getGrade11TabMeta,
  getGrade11TabTroData,
} from '../../data/grade11TabData';
import { playSound, useGameTimer, getChapterLabel } from '../../utils/helpers';
import { useIsStudentView } from '../../utils/worksheetContext';
import {
  useStudentTheoryState,
  renderStudentTheoryDrawer,
  StudentStickyActionBar,
  formatShortChapterLabel,
} from '../shared/StudentMinimalUI';
import { Button, OptionButton, FeedbackBanner, HintBox } from '../shared/UiKit';
import { FEATURES } from '../../config/features';

const DIFFICULTY_META = {
  1: { label: 'Mức 1 · Nhận biết', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  2: { label: 'Mức 2 · Thông hiểu', cls: 'bg-sky-50 text-sky-700 border-sky-200' },
  3: { label: 'Mức 3 · Vận dụng', cls: 'bg-amber-50 text-amber-800 border-amber-200' },
};

const MODE_OPTIONS = [
  { id: 'all', label: 'Tất cả' },
  { id: 'choice', label: 'Trắc nghiệm' },
  { id: 'true_false', label: 'Đúng / Sai' },
  { id: 'short_answer', label: 'Trả lời ngắn' },
];

const MODE_BADGE_MAP = {
  choice: 'Trắc nghiệm nhiều lựa chọn',
  true_false: 'Đúng / Sai (4 ý)',
  short_answer: 'Trả lời ngắn',
};

const SIM_ACTIVE_COLORS = [
  'bg-emerald-400 text-[#1B263B]',
  'bg-sky-300 text-[#1B263B]',
  'bg-orange-300 text-[#1B263B]',
  'bg-violet-300 text-[#1B263B]',
];

function VeDongSpan({ text, className = '' }) {
  return (
    <span
      className={`ct-chu ${className}`}
      dangerouslySetInnerHTML={{ __html: veDong(String(text ?? '')) }}
    />
  );
}

function formatStepFormulaHtml(s) {
  if (!s) return '';
  const cleaned = String(s)
    .replace(/\^\((-?\d+)\)/g, '^{$1}')
    .replace(/\^0,5/g, '^{0,5}')
    .replace(/log\(([^)]*)\)/g, '"lg"($1)')
    .replace(/-/g, '−');
  return veCongThuc(cleaned);
}

/**
 * Thẻ div rỗng gắn trực tiếp hàm DOM gan...(el) và hủy sạch khi unmount (tương thích React.StrictMode).
 */
export function DomMountHost({ mountKey, mountFn, testId }) {
  const hostRef = useRef(null);

  useEffect(() => {
    const el = hostRef.current;
    if (!el || typeof mountFn !== 'function') return undefined;
    el.innerHTML = '';
    const cleanup = mountFn(el);
    return () => {
      if (typeof cleanup === 'function') {
        cleanup();
      } else if (el) {
        el.innerHTML = '';
      }
    };
  }, [mountKey, mountFn]);

  return (
    <div
      ref={hostRef}
      data-testid={testId}
      className="hoc-tab-11-host w-full min-w-0"
    />
  );
}

export function evaluateHocTabAnswer(item, payload) {
  if (!item) return { ok: false, msg: 'Không tìm thấy câu hỏi.' };

  if (item.mode === 'choice') {
    const pickedOpt = payload?.chosen;
    if (!pickedOpt) {
      return { ok: false, incomplete: true, msg: 'Vui lòng chọn một phương án trước khi nộp bài.' };
    }
    if (pickedOpt.isCorrect) {
      return { ok: true, msg: 'Chính xác!' };
    }
    return {
      ok: false,
      msg: 'Chưa chính xác — hãy xem lại đáp án đúng và giải thích bên dưới.',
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
        ? `Xuất sắc! Đúng trọn vẹn ${statements.length}/${statements.length} ý.`
        : `Đúng ${correctCount}/${statements.length} ý — hãy xem lời giải bên dưới.`,
    };
  }

  // short_answer
  const userNum = parseShortAnswerNumber(payload);
  if (Number.isNaN(userNum)) {
    return { ok: false, incomplete: true, msg: 'Vui lòng nhập một con số hợp lệ (chấp nhận cả dấu phẩy và dấu chấm).' };
  }
  const expected = Number(item.answer);
  const tol = typeof item.tolerance === 'number' && Number.isFinite(item.tolerance) ? item.tolerance : 0.01;
  const ok = Math.abs(userNum - expected) <= tol + 1e-9;
  const disp = `${so(expected, 4)}${item.rawUnit ? ` ${item.rawUnit}` : ''}`;
  return {
    ok,
    msg: ok
      ? `Chính xác! Đáp số: ${disp}.`
      : `Chưa đúng. Đáp số đúng là ${disp}.`,
  };
}

function resolveInitialTab(initialSectionTab, isStudentView, simList) {
  if (isStudentView) return 'practice';
  if (!initialSectionTab) return 'theory';
  if (['theory', 'steps', 'traps', 'practice'].includes(initialSectionTab)) {
    return initialSectionTab;
  }
  if (initialSectionTab.startsWith('sim_')) {
    const idx = Number(initialSectionTab.slice(4));
    if (Number.isInteger(idx) && idx >= 0 && idx < simList.length) {
      return initialSectionTab;
    }
  }
  // Cho phép truyền tên tab mô phỏng (VD: "Tìm đủ đồng phân")
  const byName = simList.findIndex(([name]) => name.toLowerCase() === String(initialSectionTab).toLowerCase());
  if (byName >= 0) return `sim_${byName}`;
  return 'theory';
}

export default function HocTabGame({
  gameId,
  items = [],
  onScore,
  soundEnabled,
  teacherMode,
  isTeacher = false,
  globalStreak,
  onResetFilter,
  gradeFilter = '11',
  lessonFilter = 'all',
  onLessonChange,
  onTheoryViewChange,
  initialSectionTab = '',
}) {
  const isStudentView = useIsStudentView();
  const studentTheoryState = useStudentTheoryState();
  const meta = getGrade11TabMeta(gameId);
  const lessons = useMemo(() => getGrade11TabLessons(gameId), [gameId]);
  const troData = useMemo(() => getGrade11TabTroData(gameId), [gameId]);
  const simList = useMemo(() => MO_PHONG_11[gameId] || [], [gameId]);

  const [sectionTab, setSectionTab] = useState(() =>
    resolveInitialTab(initialSectionTab, isStudentView, simList),
  );
  const [modeFilter, setModeFilter] = useState('all');
  const [idx, setIdx] = useState(0);
  const [localScore, setLocalScore] = useState(0);
  const [scoredIds, setScoredIds] = useState(() => new Set());

  const [pickedOptIdx, setPickedOptIdx] = useState(null);
  const [tfAnswers, setTfAnswers] = useState({});
  const [shortInput, setShortInput] = useState('');
  const [submitState, setSubmitState] = useState(null);
  const [showHint, setShowHint] = useState(false);

  const isNonPracticeTab = sectionTab !== 'practice';
  const timer = useGameTimer(!isNonPracticeTab && items.length > 0 && sectionTab === 'practice');

  useEffect(() => {
    setSectionTab(resolveInitialTab(initialSectionTab, isStudentView, simList));
    setModeFilter('all');
    setIdx(0);
    resetAttemptState();
  }, [gameId, initialSectionTab, isStudentView, simList]);

  useEffect(() => {
    onTheoryViewChange?.(!isStudentView && isNonPracticeTab);
    return () => onTheoryViewChange?.(false);
  }, [isNonPracticeTab, isStudentView, onTheoryViewChange]);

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

  const filterKey = `${gameId}|${currFilterKey}|${modeFilter}`;

  function resetAttemptState() {
    setPickedOptIdx(null);
    setTfAnswers({});
    setShortInput('');
    setSubmitState(null);
    setShowHint(false);
  }

  useEffect(() => {
    setIdx(0);
    resetAttemptState();
  }, [filterKey]);

  const safeIdx = filteredItems.length > 0 ? Math.min(idx, filteredItems.length - 1) : 0;
  const item = filteredItems[safeIdx];

  const shuffledChoices = useMemo(() => {
    if (item?.mode !== 'choice') return [];
    const baseItem = {
      ...item,
      options: item.rawOptions || item.options || [],
    };
    return getShuffledChoices(baseItem);
  }, [item]);

  const mountTheoryFn = useMemo(() => (el) => ganLyThuyet(el, lessons), [lessons]);
  const mountStepsFn = useMemo(() => (el) => ganQuyTrinh(el, troData.quyTrinh || []), [troData]);
  const mountTrapsFn = useMemo(
    () => (el) => ganDangBay(el, lessons, troData.bay || []),
    [lessons, troData],
  );

  const jumpTo = (nextIdx) => {
    setIdx(Math.max(0, Math.min(nextIdx, Math.max(0, filteredItems.length - 1))));
    resetAttemptState();
    playSound('click', soundEnabled);
  };

  const awardQuestionPoints = (targetItem, pts = 15) => {
    if (!targetItem || scoredIds.has(targetItem.id)) return true;
    setScoredIds((prev) => new Set(prev).add(targetItem.id));
    if (FEATURES.scoring) setLocalScore((s) => s + pts);
    onScore?.(pts, true, {
      id: targetItem.id,
      topic: meta?.title || gameId,
      title: targetItem.title,
    });
    return false;
  };

  const handleSubmitChoice = () => {
    if (!item) return;
    const chosen = pickedOptIdx !== null ? shuffledChoices[pickedOptIdx] : null;
    const res = evaluateHocTabAnswer(item, { chosen });
    setSubmitState(res);
    if (res.incomplete) {
      playSound('wrong', soundEnabled);
      return;
    }
    if (res.ok) {
      playSound('correct', soundEnabled);
      awardQuestionPoints(item, 15);
    } else {
      playSound('wrong', soundEnabled);
      onScore?.(0, false, {
        id: item.id,
        topic: meta?.title || gameId,
        title: item.title,
        misconception: item.misconception || res.msg,
      });
    }
  };

  const handleSubmitTrueFalse = () => {
    if (!item) return;
    const res = evaluateHocTabAnswer(item, tfAnswers);
    setSubmitState(res);
    if (res.incomplete) {
      playSound('wrong', soundEnabled);
      return;
    }
    if (res.ok) {
      playSound('correct', soundEnabled);
      awardQuestionPoints(item, 20);
    } else {
      playSound('wrong', soundEnabled);
      onScore?.(0, false, {
        id: item.id,
        topic: meta?.title || gameId,
        title: item.title,
        misconception: item.misconception || res.msg,
      });
    }
  };

  const handleSubmitShort = () => {
    if (!item) return;
    const res = evaluateHocTabAnswer(item, shortInput);
    setSubmitState(res);
    if (res.incomplete) {
      playSound('wrong', soundEnabled);
      return;
    }
    if (res.ok) {
      playSound('correct', soundEnabled);
      awardQuestionPoints(item, 15);
    } else {
      playSound('wrong', soundEnabled);
      onScore?.(0, false, {
        id: item.id,
        topic: meta?.title || gameId,
        title: item.title,
        misconception: item.misconception || res.msg,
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
      setShortInput(so(item.answer, 4));
      setSubmitState({
        ok: true,
        msg: `Đáp án mẫu (GV): ${so(item.answer, 4)}${item.rawUnit ? ` ${item.rawUnit}` : ''}.`,
      });
    }
    playSound('snap', soundEnabled);
  };

  const isFinalSubmitted = Boolean(submitState && !submitState.incomplete);
  const diffMeta = DIFFICULTY_META[item?.difficulty] || DIFFICULTY_META[1];

  const studentTheory = renderStudentTheoryDrawer({
    state: studentTheoryState,
    soundEnabled,
    tabs: [
      {
        id: 'theory',
        label: 'Lý thuyết & công thức',
        render: () => (
          <DomMountHost
            mountKey={`student-theory-${gameId}`}
            mountFn={mountTheoryFn}
            testId={`hoctab-student-theory-${gameId}`}
          />
        ),
      },
      {
        id: 'steps',
        label: 'Quy trình giải',
        render: () => (
          <DomMountHost
            mountKey={`student-steps-${gameId}`}
            mountFn={mountStepsFn}
            testId={`hoctab-student-steps-${gameId}`}
          />
        ),
      },
      {
        id: 'traps',
        label: 'Dạng bài & bẫy',
        render: () => (
          <DomMountHost
            mountKey={`student-traps-${gameId}`}
            mountFn={mountTrapsFn}
            testId={`hoctab-student-traps-${gameId}`}
          />
        ),
      },
    ],
  });

  const studentLine = filteredItems.length > 0 && item
    ? `Câu ${safeIdx + 1}/${filteredItems.length} · ${formatShortChapterLabel(getChapterLabel(item.grade, item.chapterId)) || 'Lớp 11'}`
    : (meta?.title || 'Hóa học 11');

  const activeSimIndex = sectionTab.startsWith('sim_') ? Number(sectionTab.slice(4)) : -1;
  const activeSim = activeSimIndex >= 0 ? simList[activeSimIndex] : null;

  return (
    <div className="space-y-4" data-testid={`hoctab-game-${gameId}`}>
      {/* Thanh chuyển tab nền tối đồng bộ với trò IntermolecularGame */}
      {!isStudentView && (
        <div
          data-testid="hoctab-subtab-bar"
          className="w-full bg-[#1B263B] rounded-2xl p-2 flex flex-wrap items-center gap-1.5 shadow-xs"
        >
          <button
            type="button"
            data-testid="hoctab-tab-theory"
            onClick={() => { setSectionTab('theory'); playSound('click', soundEnabled); }}
            className={`px-2.5 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer inline-flex items-center gap-1 whitespace-nowrap transition ${
              sectionTab === 'theory'
                ? 'bg-amber-400 text-[#1B263B]'
                : 'bg-white/15 text-slate-200 hover:bg-white/25'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5 shrink-0" /> 1. Lý thuyết &amp; công thức
          </button>

          <button
            type="button"
            data-testid="hoctab-tab-steps"
            onClick={() => { setSectionTab('steps'); playSound('click', soundEnabled); }}
            className={`px-2.5 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer whitespace-nowrap transition ${
              sectionTab === 'steps'
                ? 'bg-amber-400 text-[#1B263B]'
                : 'bg-white/15 text-slate-200 hover:bg-white/25'
            }`}
          >
            2. Quy trình giải
          </button>

          <button
            type="button"
            data-testid="hoctab-tab-traps"
            onClick={() => { setSectionTab('traps'); playSound('click', soundEnabled); }}
            className={`px-2.5 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer whitespace-nowrap transition ${
              sectionTab === 'traps'
                ? 'bg-amber-400 text-[#1B263B]'
                : 'bg-white/15 text-slate-200 hover:bg-white/25'
            }`}
          >
            3. Dạng bài &amp; bẫy
          </button>

          <button
            type="button"
            data-testid="hoctab-tab-practice"
            onClick={() => { setSectionTab('practice'); playSound('click', soundEnabled); }}
            className={`px-2.5 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer inline-flex items-center gap-1 whitespace-nowrap transition ${
              sectionTab === 'practice'
                ? 'bg-[#C93C1B] text-white'
                : 'bg-white/15 text-slate-200 hover:bg-white/25'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 shrink-0" /> 4. Bài tập ({items.length})
          </button>

          {simList.map(([simLabel], sIdx) => {
            const tabKey = `sim_${sIdx}`;
            const activeCls = SIM_ACTIVE_COLORS[sIdx % SIM_ACTIVE_COLORS.length];
            return (
              <button
                key={tabKey}
                type="button"
                data-testid={`hoctab-tab-sim-${sIdx}`}
                onClick={() => { setSectionTab(tabKey); playSound('click', soundEnabled); }}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer whitespace-nowrap transition ${
                  sectionTab === tabKey
                    ? activeCls
                    : 'bg-white/15 text-slate-200 hover:bg-white/25'
                }`}
              >
                {simLabel}
              </button>
            );
          })}
        </div>
      )}

      {(!isNonPracticeTab || isStudentView) && (
        <GameHUD
          studentLine={studentLine}
          studentTheoryButton={studentTheory?.button}
          label={
            item
              ? `Lớp 11 • ${MODE_BADGE_MAP[item.mode] || 'Luyện tập'}`
              : (meta?.title || 'Hóa học 11')
          }
          title={
            filteredItems.length
              ? `Câu #${safeIdx + 1} / ${filteredItems.length}`
              : '0 câu hỏi'
          }
          subtitle={sectionTab === 'practice' && item ? getChapterLabel(item.grade, item.chapterId) : undefined}
          timer={timer}
          score={localScore}
          streak={globalStreak}
        />
      )}

      {isStudentView && studentTheory?.panel}

      {!isStudentView && sectionTab === 'theory' ? (
        <DomMountHost
          mountKey={`theory-${gameId}`}
          mountFn={mountTheoryFn}
          testId="hoctab-panel-theory"
        />
      ) : !isStudentView && sectionTab === 'steps' ? (
        <DomMountHost
          mountKey={`steps-${gameId}`}
          mountFn={mountStepsFn}
          testId="hoctab-panel-steps"
        />
      ) : !isStudentView && sectionTab === 'traps' ? (
        <DomMountHost
          mountKey={`traps-${gameId}`}
          mountFn={mountTrapsFn}
          testId="hoctab-panel-traps"
        />
      ) : !isStudentView && activeSim ? (
        <DomMountHost
          mountKey={`sim-${gameId}-${activeSimIndex}`}
          mountFn={activeSim[1]}
          testId={`hoctab-panel-sim-${activeSimIndex}`}
        />
      ) : (
        <>
          <CurriculumFilterBar {...filterProps} />

          <QuickCustomQuestionBar
            gameId={gameId}
            gameTitle={meta?.title || gameId}
            teacherMode={teacherMode}
            isTeacher={isTeacher}
            onScore={onScore}
            soundEnabled={soundEnabled}
          />

          {!isStudentView && (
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
              />

              <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 shadow-xs space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-1 rounded-lg bg-[#1B263B] text-white text-xs font-extrabold">
                      {MODE_BADGE_MAP[item.mode]}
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
                  <h3 className="chem-question-text" data-testid="hoctab-question-text">
                    <VeDongSpan text={item.rawQuestion || item.question} />
                  </h3>
                </div>

                {/* Dạng Trắc nghiệm */}
                {item.mode === 'choice' && (
                  <div className="grid grid-cols-1 gap-2.5" data-testid="hoctab-choice-area">
                    {shuffledChoices.map((ch, cIdx) => {
                      const isPicked = pickedOptIdx === cIdx;
                      const optState = isFinalSubmitted
                        ? ch.isCorrect
                          ? 'correct'
                          : isPicked
                            ? 'wrong'
                            : 'muted'
                        : 'default';
                      return (
                        <OptionButton
                          key={cIdx}
                          testId={`hoctab-choice-${cIdx}`}
                          letter={['A', 'B', 'C', 'D'][cIdx]}
                          label={<VeDongSpan text={ch.text} />}
                          selected={isPicked}
                          state={optState}
                          disabled={isFinalSubmitted}
                          onClick={() => {
                            if (isFinalSubmitted) return;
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
                      const revealed = isFinalSubmitted;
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
                                  disabled={isFinalSubmitted}
                                  data-testid={`hoctab-tf-${st.id}-${opt.boolVal}`}
                                  onClick={() => {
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
                  <div className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center" data-testid="hoctab-short-area">
                    <div className="flex-1 flex items-center rounded-xl border-2 border-slate-300 focus-within:border-[#C93C1B] bg-white overflow-hidden">
                      <input
                        type="text"
                        inputMode="decimal"
                        data-testid="hoctab-short-input"
                        value={shortInput}
                        disabled={isFinalSubmitted}
                        onChange={(e) => { setShortInput(e.target.value); setSubmitState(null); }}
                        onKeyDown={(e) => { if (e.key === 'Enter') handleSubmitShort(); }}
                        placeholder="Nhập kết quả (VD: 2,5 hoặc 2.5)..."
                        className="flex-1 px-4 py-3 outline-none font-semibold text-base text-[#1B263B]"
                      />
                      {(item.rawUnit || item.unit) && (
                        <span className="px-4 py-3 bg-slate-100 border-l border-slate-200 font-semibold text-sm text-[#1B263B]">
                          <VeDongSpan text={item.rawUnit || item.unit} />
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* Thanh nút hành động */}
                <StudentStickyActionBar isStudentView={isStudentView && !isFinalSubmitted} className="flex flex-wrap items-center gap-2 pt-1">
                  {!isFinalSubmitted && (
                    <Button
                      variant="primary"
                      size="md"
                      data-testid="hoctab-check-btn"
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

                  {item.rawHintSteps?.length > 0 && !isFinalSubmitted && (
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

                {/* Gợi ý từng bước (chỉ câu hỏi bước, không lộ số đáp án) */}
                {showHint && !isFinalSubmitted && item.rawHintSteps?.length > 0 && (
                  <HintBox title="Gợi ý các bước tính">
                    <ol className="list-decimal pl-5 space-y-1">
                      {item.rawHintSteps.map((st, sIdx) => (
                        <li key={sIdx}>
                          <VeDongSpan text={st} />
                        </li>
                      ))}
                    </ol>
                  </HintBox>
                )}

                {/* Kết quả, lời giải từng bước & bẫy (CHỈ hiện sau khi nộp bài) */}
                {submitState && (
                  <div className="space-y-3">
                    <FeedbackBanner
                      tone={submitState.incomplete ? 'hint' : submitState.ok ? 'ok' : 'bad'}
                      testId="hoctab-feedback"
                      title={
                        submitState.incomplete
                          ? submitState.msg
                          : submitState.ok
                            ? `✓ Đúng — ${submitState.msg}`
                            : `✗ Sai — ${submitState.msg}`
                      }
                    >
                      {isFinalSubmitted && !submitState.ok && item.mode === 'choice' && (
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

                      {isFinalSubmitted && item.mode === 'short_answer' && item.steps?.length > 0 && (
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

                      {isFinalSubmitted && item.rawExplanation && (
                        <div className="text-[#1B263B] bg-white/90 border border-slate-200 rounded-xl p-3" data-testid="hoctab-explanation">
                          <b>Giải thích:</b> <VeDongSpan text={item.rawExplanation} />
                        </div>
                      )}

                      {isFinalSubmitted && item.rawMisconception && (
                        <div className="bg-white/85 border border-red-200 rounded-xl p-2.5 text-[#B91C1C] font-medium" data-testid="hoctab-misconception">
                          <b>Chỗ hay nhầm:</b> <VeDongSpan text={item.rawMisconception} />
                        </div>
                      )}
                    </FeedbackBanner>

                    {isFinalSubmitted && filteredItems.length > 1 && (
                      <StudentStickyActionBar isStudentView={isStudentView} className="flex justify-end">
                        <Button
                          variant="primary"
                          size="md"
                          data-testid="hoctab-feedback-next-btn"
                          onClick={() => jumpTo((safeIdx + 1) % filteredItems.length)}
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
        </>
      )}
    </div>
  );
}
