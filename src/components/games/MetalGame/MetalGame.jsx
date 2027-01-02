import React, { useState, useEffect, useMemo } from 'react';
import {
  Check,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ArrowRight,
  RotateCcw,
  Filter,
  FlaskConical,
  ArrowLeftRight,
  X,
  ChevronDown,
} from '../../Icons';
import { Button, Card, Chip, Tabs, OptionButton, FeedbackBanner } from '../../shared/UiKit';
import ChemText from '../../shared/ChemText';
import { TeacherPanel, EmptyFilterState, GameHUD, QuickGuideCard } from '../../SharedUI';
import { DIFFICULTY_BUCKETS } from '../../CurriculumFilterBar';
import QuickCustomQuestionBar from '../../shared/QuickCustomQuestionBar';
import ThanhCau from '../../shared/ThanhCau';
import { useLuuBaiLam } from '../../../utils/luuBaiLam';
import { duocXemDapAn } from '../../../utils/xemDapAn';
import { sortItemsByCurriculum, getLessonOrder } from '../../../data/curriculum';
import { useReportWorksheetItems, useIsStudentView } from '../../../utils/worksheetContext';
import { playSound, useGameTimer, getChapterLabel } from '../../../utils/helpers';
import { StudentStickyActionBar } from '../../shared/StudentMinimalUI';
import { FEATURES, formatPointsSuffix, formatAlreadyScoredNote } from '../../../config/features';

const MODE_FILTERS = [
  { id: 'all', label: 'Tất cả dạng bài' },
  { id: 'choice', label: 'Trắc nghiệm phản ứng & hiện tượng' },
  { id: 'order', label: 'Sắp xếp Dãy hoạt động / E°' },
  { id: 'chain_reagent', label: 'Chuỗi chuyển hóa & Nhận biết' },
];

const DIFFICULTY_META = {
  1: { label: 'Mức 1 · Nhận biết', tone: 'ok' },
  2: { label: 'Mức 2 · Thông hiểu', tone: 'neutral' },
  3: { label: 'Mức 3 · Vận dụng', tone: 'hint' },
  4: { label: 'Mức 4 · Vận dụng cao', tone: 'hint' },
  5: { label: 'Mức 5 · Nâng cao', tone: 'navy' },
};

const MODE_BADGE = {
  choice: 'Phản ứng & Hiện tượng',
  order: 'Sắp xếp thứ tự',
  chain: 'Chuỗi chuyển hóa',
  reagent: 'Nhận biết thuốc thử',
};

function getShuffledOptions(item) {
  const list = (item.options || []).map((text, origIdx) => ({
    text,
    isCorrect: origIdx === (item.correctIndex ?? 0),
  }));
  let hash = 0;
  for (let i = 0; i < (item.id || '').length; i++) {
    hash = (hash * 31 + item.id.charCodeAt(i)) >>> 0;
  }
  for (let i = list.length - 1; i > 0; i--) {
    hash = (hash * 1664525 + 1013904223) >>> 0;
    const j = hash % (i + 1);
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

/* ---------- GAME: KIM LOẠI & PHI KIM (LỚP 9 · 10 · 12 — DESIGN SYSTEM v5.0) ---------- */
export default function MetalGame({
  items,
  onScore,
  soundEnabled,
  teacherMode,
  isTeacher = false,
  globalStreak,
  onResetFilter,
}) {
  const isStudentView = useIsStudentView();
  const [topicFilter, setTopicFilter] = useState('all');
  const [modeFilter, setModeFilter] = useState('all');
  const [diffBucket, setDiffBucket] = useState('all');
  const [filterOpen, setFilterOpen] = useState(false);
  const [idx, setIdx] = useState(0);
  const [pickedOpt, setPickedOpt] = useState(null);
  const [wrongPickedIndices, setWrongPickedIndices] = useState([]);
  const [choiceSubmitted, setChoiceSubmitted] = useState(false);
  const [choiceNotice, setChoiceNotice] = useState(null);
  const [orderPicked, setOrderPicked] = useState([]);
  const [orderFeedback, setOrderFeedback] = useState(null);
  const [localScore, setLocalScore] = useState(0);
  const [scoredIds, setScoredIds] = useState(() => new Set());

  const timer = useGameTimer(420);

  const sortedInputItems = useMemo(() => sortItemsByCurriculum(items), [items]);

  const availableTopics = useMemo(() => {
    const map = new Map();
    sortedInputItems.forEach((it) => {
      if (!map.has(it.topicId)) {
        map.set(it.topicId, {
          id: it.topicId,
          label: it.topicName,
          grade: it.grade,
          order: getLessonOrder(it.topicId),
          count: 0,
        });
      }
      map.get(it.topicId).count += 1;
    });
    return Array.from(map.values()).sort((a, b) => a.order - b.order);
  }, [sortedInputItems]);

  useEffect(() => {
    if (topicFilter !== 'all' && !availableTopics.some((t) => t.id === topicFilter)) {
      setTopicFilter('all');
    }
  }, [availableTopics, topicFilter]);

  const topicItems = useMemo(() => {
    if (topicFilter === 'all') return sortedInputItems;
    return sortedInputItems.filter((it) => it.topicId === topicFilter);
  }, [sortedInputItems, topicFilter]);

  const modeCounts = useMemo(() => {
    const bucket = DIFFICULTY_BUCKETS.find((b) => b.id === diffBucket) || DIFFICULTY_BUCKETS[0];
    const base = diffBucket === 'all' ? topicItems : topicItems.filter((it) => bucket.match(Number(it.difficulty) || 2));
    const counts = { all: base.length, choice: 0, order: 0, chain_reagent: 0 };
    base.forEach((it) => {
      if (it.mode === 'choice') counts.choice += 1;
      else if (it.mode === 'order') counts.order += 1;
      else if (it.mode === 'chain' || it.mode === 'reagent') counts.chain_reagent += 1;
    });
    return counts;
  }, [topicItems, diffBucket]);

  const diffCounts = useMemo(() => {
    const base = topicItems.filter((it) => {
      if (modeFilter === 'choice') return it.mode === 'choice';
      if (modeFilter === 'order') return it.mode === 'order';
      if (modeFilter === 'chain_reagent') return it.mode === 'chain' || it.mode === 'reagent';
      return true;
    });
    const counts = { all: base.length, basic: 0, apply: 0, advanced: 0 };
    base.forEach((it) => {
      const d = Number(it.difficulty) || 2;
      if (d <= 2) counts.basic += 1;
      else if (d === 3) counts.apply += 1;
      else counts.advanced += 1;
    });
    return counts;
  }, [topicItems, modeFilter]);

  useEffect(() => {
    if (modeFilter !== 'all' && (modeCounts[modeFilter] || 0) === 0) {
      setModeFilter('all');
    }
  }, [modeFilter, modeCounts]);

  useEffect(() => {
    if (diffBucket !== 'all' && (diffCounts[diffBucket] || 0) === 0) {
      setDiffBucket('all');
    }
  }, [diffBucket, diffCounts]);

  const filteredItems = useMemo(() => {
    const bucket = DIFFICULTY_BUCKETS.find((b) => b.id === diffBucket) || DIFFICULTY_BUCKETS[0];
    return sortedInputItems.filter((it) => {
      if (topicFilter !== 'all' && it.topicId !== topicFilter) return false;
      if (modeFilter === 'choice' && it.mode !== 'choice') return false;
      if (modeFilter === 'order' && it.mode !== 'order') return false;
      if (modeFilter === 'chain_reagent' && it.mode !== 'chain' && it.mode !== 'reagent') return false;
      if (diffBucket !== 'all' && !bucket.match(Number(it.difficulty) || 2)) return false;
      return true;
    });
  }, [sortedInputItems, topicFilter, modeFilter, diffBucket]);

  useReportWorksheetItems(filteredItems);

  const resetQuestionState = () => {
    setPickedOpt(null);
    setWrongPickedIndices([]);
    setChoiceSubmitted(false);
    setChoiceNotice(null);
    setOrderPicked([]);
    setOrderFeedback(null);
  };

  const baiLam = useLuuBaiLam('metal', filteredItems);

  const filterKey = useMemo(
    () => `${topicFilter}_${modeFilter}_${diffBucket}_${filteredItems.map((it) => it.id).join('|')}`,
    [topicFilter, modeFilter, diffBucket, filteredItems],
  );

  const prevFilterKeyRef = React.useRef(null);
  useEffect(() => {
    const isInitial = prevFilterKeyRef.current === null;
    prevFilterKeyRef.current = filterKey;
    setIdx(isInitial ? baiLam.savedInitialIndex : 0);
  }, [filterKey]);

  const safeIdx = filteredItems.length > 0 ? Math.min(idx, filteredItems.length - 1) : 0;
  const item = filteredItems[safeIdx];
  const currentItemId = item?.id || '';
  const shuffledOptions = useMemo(() => (item ? getShuffledOptions(item) : []), [item]);

  useEffect(() => {
    if (!currentItemId) return;
    baiLam.setLastPosition(currentItemId, safeIdx);
    const saved = baiLam.getSaved(currentItemId);
    if (saved) {
      setPickedOpt(saved.pickedOpt ?? null);
      setWrongPickedIndices(Array.isArray(saved.wrongPickedIndices) ? saved.wrongPickedIndices : []);
      setChoiceSubmitted(Boolean(saved.choiceSubmitted));
      setChoiceNotice(null);
      setOrderPicked(Array.isArray(saved.orderPicked) ? saved.orderPicked : []);
      setOrderFeedback(saved.orderFeedback ?? null);
    } else {
      resetQuestionState();
    }
  }, [currentItemId]);

  if (!items || items.length === 0) return <EmptyFilterState onReset={onResetFilter} />;

  if (!item) {
    return (
      <EmptyFilterState
        onReset={() => {
          setTopicFilter('all');
          setModeFilter('all');
          setDiffBucket('all');
          if (onResetFilter) onResetFilter();
        }}
      />
    );
  }

  const diffMeta = DIFFICULTY_META[item.difficulty] || DIFFICULTY_META[1];

  const jump = (nextIdx) => {
    const clamped = Math.max(0, Math.min(Number(nextIdx) || 0, Math.max(0, filteredItems.length - 1)));
    setIdx(clamped);
    playSound('click', soundEnabled);
  };

  const handleRedoCurrent = () => {
    if (item?.id) baiLam.clearState(item.id);
    resetQuestionState();
  };

  const awardPoints = (pts) => {
    const already = scoredIds.has(item.id);
    if (!already) {
      setScoredIds((prev) => new Set(prev).add(item.id));
      if (FEATURES.scoring) {
        setLocalScore((s) => s + pts);
      }
    }
    onScore(already ? 0 : pts, true, { id: item.id, topic: item.topicName || item.title, title: item.title });
    return already;
  };

  /* ---------- XỬ LÝ TRẮC NGHIỆM / CHUỖI / NHẬN BIẾT ---------- */
  const laGiaoVien = !isStudentView;
  const isChoiceCorrect = Boolean(choiceSubmitted && pickedOpt !== null && shuffledOptions[pickedOpt]?.isCorrect);
  const isOrderCorrect = Boolean(orderFeedback && !orderFeedback.incomplete && orderFeedback.ok);
  const explanationIsOk = item.mode === 'order' ? isOrderCorrect : isChoiceCorrect;
  const canViewAnswer = duocXemDapAn({ laGiaoVien, daDung: explanationIsOk });
  const isChoiceLocked = isChoiceCorrect || (choiceSubmitted && laGiaoVien);

  const handlePickOption = (optIdx) => {
    if (isChoiceLocked) return;
    setPickedOpt(optIdx);
    if (!laGiaoVien && choiceSubmitted) {
      setChoiceSubmitted(false);
    }
    setChoiceNotice(null);
    playSound('click', soundEnabled);
  };

  const handleSubmitChoice = () => {
    if (isChoiceLocked) return;
    if (pickedOpt === null) {
      playSound('wrong', soundEnabled);
      setChoiceNotice('Vui lòng chọn một phương án trước khi nộp bài.');
      return;
    }
    setChoiceNotice(null);
    setChoiceSubmitted(true);
    const chosen = shuffledOptions[pickedOpt];
    const isOk = Boolean(chosen?.isCorrect);
    const nextWrongPicked = isOk
      ? wrongPickedIndices
      : Array.from(new Set([...wrongPickedIndices, pickedOpt]));
    if (!isOk) setWrongPickedIndices(nextWrongPicked);
    baiLam.recordState(item.id, {
      pickedOpt,
      wrongPickedIndices: nextWrongPicked,
      choiceSubmitted: true,
      result: isOk ? 'dung' : 'sai',
    });
    if (isOk) {
      playSound('correct', soundEnabled);
      awardPoints(15);
    } else {
      playSound('wrong', soundEnabled);
      onScore(0, false, {
        id: item.id,
        topic: item.topicName || item.title,
        title: item.title,
        answerSignature: `choice:${pickedOpt}`,
      });
    }
  };

  /* ---------- XỬ LÝ SẮP XẾP DÃY HOẠT ĐỘNG / THẾ E° ---------- */
  const handleToggleOrderToken = (tok) => {
    if (orderFeedback?.ok) return;
    setOrderFeedback(null);
    setOrderPicked((prev) => (prev.includes(tok) ? prev.filter((x) => x !== tok) : [...prev, tok]));
    playSound('click', soundEnabled);
  };

  const handleCheckOrder = () => {
    const target = Array.isArray(item.answer) ? item.answer : [];
    if (orderPicked.length !== target.length) {
      playSound('wrong', soundEnabled);
      setOrderFeedback({
        ok: false,
        incomplete: true,
        msg: `Hãy chọn đủ cả ${target.length} phần tử theo đúng thứ tự trước khi kiểm tra.`,
      });
      return;
    }
    const isOk = target.every((val, i) => orderPicked[i] === val);
    if (isOk) {
      playSound('correct', soundEnabled);
      const already = awardPoints(20);
      const fb = {
        ok: true,
        msg: already
          ? `✓ Đúng – Chính xác. Thứ tự chuẩn: ${target.join(' → ')}.${formatAlreadyScoredNote()}`
          : `✓ Đúng – Chính xác. Thứ tự chuẩn: ${target.join(' → ')}.${formatPointsSuffix(20)}`,
      };
      setOrderFeedback(fb);
      baiLam.recordState(item.id, { orderPicked: [...orderPicked], orderFeedback: fb, result: 'dung' });
    } else {
      playSound('wrong', soundEnabled);
      onScore(0, false, {
        id: item.id,
        topic: item.topicName || item.title,
        title: item.title,
        answerSignature: `order:${orderPicked.join('>')}`,
      });
      const fb = {
        ok: false,
        msg: laGiaoVien
          ? `✗ Sai – Chưa đúng thứ tự (bạn xếp: ${orderPicked.join(' → ')}). Đáp án chuẩn: ${target.join(' → ')}.`
          : 'Chưa đúng, em xếp lại rồi nộp nhé',
      };
      setOrderFeedback(fb);
      baiLam.recordState(item.id, { orderPicked: [...orderPicked], orderFeedback: fb, result: 'sai' });
    }
  };

  const showExplanation =
    (item.mode !== 'order' && choiceSubmitted) ||
    (item.mode === 'order' && Boolean(orderFeedback && !orderFeedback.incomplete));
  const isOrderLocked = isOrderCorrect || (Boolean(orderFeedback && !orderFeedback.incomplete) && laGiaoVien);

  const correctOptionText = shuffledOptions.find((o) => o.isCorrect)?.text || '';

  return (
    <div className="space-y-4">
      <GameHUD
        label={`Lớp ${item.grade} • ${item.topicName}`}
        title={`Câu #${safeIdx + 1} / ${filteredItems.length}`}
        subtitle={getChapterLabel(item.grade, item.chapterId)}
        timer={timer}
        score={localScore}
        streak={globalStreak}
      />

      <TeacherPanel
        enabled={teacherMode}
        items={filteredItems}
        currentIndex={safeIdx}
        onSelectIndex={jump}
        currentItem={item}
        studentAnswered={showExplanation}
        hideTitleUntilAnswered={[7, 8, 9, 10, 11, 12].includes(Number(item?.grade))}
      />

      <QuickCustomQuestionBar
        gameId="metal"
        gameTitle="Kim loại & Phi kim"
        teacherMode={teacherMode}
        isTeacher={isTeacher}
        onScore={onScore}
        soundEnabled={soundEnabled}
      />

      {/* Bộ lọc thu gọn: Dạng bài, Chủ đề (topicId) & Độ khó — ẩn ở màn hình học sinh tối giản */}
      {!isStudentView && (
      <Card padding="none" className="px-3 py-2 space-y-2" data-testid="metal-filter-bar">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-[13px] font-semibold text-[#1B263B]">
          <span className="flex items-center gap-1.5 min-w-0 truncate">
            <Filter className="w-3.5 h-3.5 text-slate-600 shrink-0" />
            <span className="truncate">
              Đang lọc:{' '}
              <b>{topicFilter === 'all' ? 'Tất cả chủ đề' : availableTopics.find((t) => t.id === topicFilter)?.label || topicFilter}</b>
              {' · '}
              {MODE_FILTERS.find((m) => m.id === modeFilter)?.label || 'Tất cả dạng bài'}
              {' · '}
              {DIFFICULTY_BUCKETS.find((b) => b.id === diffBucket)?.label || 'Tất cả độ khó'} ({filteredItems.length} câu)
            </span>
          </span>
          <div className="flex items-center gap-2 shrink-0">
            {(topicFilter !== 'all' || modeFilter !== 'all' || diffBucket !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setTopicFilter('all');
                  setModeFilter('all');
                  setDiffBucket('all');
                }}
                className="text-xs font-semibold text-slate-700 hover:underline cursor-pointer"
              >
                Đặt lại
              </button>
            )}
            <button
              type="button"
              data-testid="metal-filter-toggle-btn"
              aria-expanded={filterOpen}
              onClick={() => {
                setFilterOpen((v) => !v);
                playSound('click', soundEnabled);
              }}
              className={`px-3 py-1 rounded-xl text-xs sm:text-[13px] font-bold border flex items-center gap-1.5 cursor-pointer transition ${
                filterOpen
                  ? 'bg-[#1B263B] text-white border-[#1B263B]'
                  : 'bg-slate-50 hover:bg-slate-100 text-[#1B263B] border-slate-300'
              }`}
            >
              <Filter className="w-3.5 h-3.5" />
              <span>{filterOpen ? 'Thu gọn lọc' : 'Đổi bộ lọc'}</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${filterOpen ? 'rotate-180' : ''}`} />
            </button>
          </div>
        </div>

        <div hidden={!filterOpen} className={filterOpen ? 'space-y-2.5 pt-2 border-t border-slate-100' : 'hidden'}>
          <div className="flex flex-wrap items-center gap-2" data-testid="metal-mode-filters">
            <span className="text-xs font-bold text-slate-600 mr-1">Dạng bài:</span>
            <Tabs
              tone="light"
              value={modeFilter}
              onChange={(nextMode) => {
                setModeFilter(nextMode);
                playSound('click', soundEnabled);
              }}
              items={MODE_FILTERS.filter((m) => m.id === 'all' || (modeCounts[m.id] || 0) > 0).map((m) => ({
                id: m.id,
                label: `${m.label} (${modeCounts[m.id] || 0})`,
                className: 'px-2.5 py-1',
              }))}
            />
          </div>

          <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => {
                setTopicFilter('all');
                playSound('click', soundEnabled);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs border transition cursor-pointer ${
                topicFilter === 'all'
                  ? 'bg-[#1B263B] text-white border-[#1B263B] font-bold'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100 font-semibold'
              }`}
            >
              Tất cả (<span className="tabular-nums">{sortedInputItems.length}</span>)
            </button>
            {availableTopics.map((tp) => (
              <button
                key={tp.id}
                type="button"
                onClick={() => {
                  setTopicFilter(tp.id);
                  playSound('click', soundEnabled);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs border transition cursor-pointer ${
                  topicFilter === tp.id
                    ? 'bg-[#1B263B] text-white border-[#1B263B] font-bold'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100 font-semibold'
                }`}
              >
                {tp.label} (<span className="tabular-nums">{tp.count}</span>)
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
            <span className="text-xs font-bold text-slate-600 mr-1">Độ khó:</span>
            <Tabs
              value={diffBucket}
              onChange={(nextDiff) => {
                setDiffBucket(nextDiff);
                setIdx(0);
                playSound('click', soundEnabled);
              }}
              items={DIFFICULTY_BUCKETS.filter((b) => b.id === 'all' || (diffCounts[b.id] || 0) > 0).map((b) => ({
                id: b.id,
                label: `${b.label} (${diffCounts[b.id] || 0})`,
              }))}
            />
          </div>
        </div>
      </Card>
      )}

      {/* Thẻ câu hỏi chính */}
      <Card padding="lg" className="space-y-5">
        {!isStudentView && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Chip tone="navy">Lớp {item.grade}</Chip>
            <Chip tone="neutral">{item.topicName}</Chip>
            <Chip tone={diffMeta.tone}>{diffMeta.label}</Chip>
          </div>
          <Chip
            tone="hint"
            icon={
              item.mode === 'order' ? (
                <ArrowLeftRight className="w-3.5 h-3.5" />
              ) : (
                <FlaskConical className="w-3.5 h-3.5" />
              )
            }
          >
            {MODE_BADGE[item.mode] || 'Trắc nghiệm'}
          </Chip>
        </div>
        )}

        <div className="bg-[#F4F6F9] border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-3">
          {([7, 8, 9, 10, 11, 12].includes(Number(item?.grade)) ? showExplanation && canViewAnswer : !isStudentView) && (
            <div className="text-[13px] font-semibold text-[#475569]"><ChemText text={item.title} /></div>
          )}
          <h3 className="chem-question-text"><ChemText text={item.question} /></h3>
          {item.mode === 'chain' && item.chainDisplay && (
            <div className="bg-white border border-slate-200 rounded-xl px-4 py-3 flex flex-wrap items-center justify-center gap-2 text-base font-semibold text-[#1B263B]">
              {item.chainDisplay.split('→').map((part, pIdx, arr) => {
                const isBlank = part.includes('[ ? ]');
                return (
                  <React.Fragment key={pIdx}>
                    <span
                      className={
                        isBlank
                          ? 'px-3 py-1 rounded-lg bg-amber-50 border border-dashed border-amber-400 text-amber-900'
                          : 'px-2.5 py-1 rounded-lg bg-slate-100 text-[#1B263B]'
                      }
                    >
                      {part.trim()}
                    </span>
                    {pIdx < arr.length - 1 && <ArrowRight className="w-4 h-4 text-slate-500 shrink-0" />}
                  </React.Fragment>
                );
              })}
            </div>
          )}
        </div>

        {/* CHẾ ĐỘ SẮP XẾP DÃY HOẠT ĐỘNG / THẾ ĐIỆN CỰC */}
        {item.mode === 'order' ? (
          <div className="space-y-4">
            <div className="text-xs font-semibold text-slate-600">
              Bấm lần lượt vào các thẻ bên dưới để sắp xếp đúng thứ tự (bấm vào thẻ đã xếp để bỏ chọn):
            </div>

            <div className="min-h-[56px] bg-slate-50 border border-dashed border-slate-300 rounded-2xl p-3 flex flex-wrap items-center gap-2">
              {orderPicked.length === 0 ? (
                <span className="text-xs text-slate-500 px-2">Chưa chọn thẻ nào...</span>
              ) : (
                orderPicked.map((tok, i) => (
                  <React.Fragment key={tok}>
                    <button
                      type="button"
                      onClick={() => handleToggleOrderToken(tok)}
                      className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#1B263B] hover:bg-[#B91C1C] text-white font-semibold text-[16px] cursor-pointer transition"
                    >
                      {i + 1}. {tok}
                    </button>
                    {i < orderPicked.length - 1 && <ArrowRight className="w-4 h-4 text-slate-500 shrink-0" />}
                  </React.Fragment>
                ))
              )}
              {orderPicked.length > 0 && !orderFeedback?.ok && (
                <button
                  type="button"
                  aria-label="Xóa toàn bộ thứ tự đã chọn"
                  onClick={() => {
                    setOrderPicked([]);
                    setOrderFeedback(null);
                  }}
                  className="ml-auto p-1.5 text-slate-500 hover:text-red-600 cursor-pointer"
                  title="Xóa toàn bộ thứ tự đã chọn"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              {(item.sequenceItems || []).map((tok) => {
                const used = orderPicked.includes(tok);
                return (
                  <button
                    key={tok}
                    type="button"
                    data-testid={`metal-pool-${tok}`}
                    disabled={used || Boolean(orderFeedback?.ok)}
                    onClick={() => handleToggleOrderToken(tok)}
                    className={`min-h-[44px] px-4 py-2.5 rounded-xl border font-medium text-[16px] sm:text-[17px] transition cursor-pointer ${
                      used
                        ? 'bg-slate-100 border-slate-200 text-[#475569] opacity-50 cursor-not-allowed'
                        : 'bg-white border-slate-300 hover:border-[#1B263B] text-[#1B263B] shadow-2xs'
                    }`}
                  >
                    {tok}
                  </button>
                );
              })}
            </div>

            <StudentStickyActionBar isStudentView={isStudentView && !isOrderLocked} className="flex flex-wrap items-center gap-2">
              {!isOrderLocked && (
                <Button
                  variant="primary"
                  size="md"
                  data-testid="metal-submit-btn"
                  onClick={handleCheckOrder}
                  leftIcon={<Check className="w-4 h-4" />}
                >
                  Nộp bài
                </Button>
              )}
              <Button
                variant="secondary"
                size="md"
                onClick={() => {
                  setOrderPicked([]);
                  setOrderFeedback(null);
                  playSound('click', soundEnabled);
                }}
                leftIcon={<RotateCcw className="w-4 h-4" />}
              >
                Xếp lại
              </Button>
            </StudentStickyActionBar>

            {orderFeedback?.incomplete && (
              <FeedbackBanner tone="hint" testId="metal-feedback" title={orderFeedback.msg} />
            )}
          </div>
        ) : (
          /* CHẾ ĐỘ TRẮC NGHIỆM / CHUỖI CHUYỂN HÓA / NHẬN BIẾT */
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {shuffledOptions.map((opt, i) => {
                const letter = ['A', 'B', 'C', 'D'][i];
                const isPicked = pickedOpt === i;
                const isRight = opt.isCorrect;
                const wasWrong = wrongPickedIndices.includes(i);
                const optState = choiceSubmitted && canViewAnswer
                  ? isRight
                    ? 'correct'
                    : isPicked || wasWrong
                    ? 'wrong'
                    : 'muted'
                  : wasWrong || (choiceSubmitted && isPicked && !isRight)
                  ? 'wrong'
                  : 'default';
                return (
                  <OptionButton
                    key={i}
                    testId={`metal-choice-${i}`}
                    letter={letter}
                    label={opt.text}
                    selected={isPicked}
                    state={optState}
                    disabled={isChoiceLocked}
                    onClick={() => handlePickOption(i)}
                  />
                );
              })}
            </div>

            {!isChoiceLocked && (
              <StudentStickyActionBar isStudentView={isStudentView} className="flex flex-wrap items-center gap-2">
                <Button
                  variant="primary"
                  size="md"
                  data-testid="metal-submit-btn"
                  onClick={handleSubmitChoice}
                  leftIcon={<Check className="w-4 h-4" />}
                  className={isStudentView ? 'flex-1 sm:flex-none' : ''}
                >
                  Nộp bài
                </Button>
                {pickedOpt !== null && (
                  <Button
                    variant="secondary"
                    size="md"
                    onClick={resetQuestionState}
                    leftIcon={<RotateCcw className="w-4 h-4" />}
                  >
                    Chọn lại
                  </Button>
                )}
              </StudentStickyActionBar>
            )}

            {choiceNotice && (
              <FeedbackBanner tone="hint" testId="metal-feedback" title={choiceNotice} />
            )}
          </div>
        )}

        {/* Giải thích bản chất & Điều hướng */}
        {showExplanation && (
          <div className="space-y-3">
            <FeedbackBanner
              tone={explanationIsOk ? 'ok' : 'bad'}
              testId="metal-feedback"
              title={
                item.mode === 'order'
                  ? canViewAnswer
                    ? orderFeedback?.msg
                    : 'Chưa đúng, em xếp lại rồi nộp nhé'
                  : isChoiceCorrect
                    ? `✓ Đúng – Chính xác.${formatPointsSuffix(15)}`
                    : canViewAnswer
                      ? `✗ Sai – Đáp án đúng: ${correctOptionText}`
                      : 'Chưa đúng, em chọn lại nhé'
              }
            >
              {canViewAnswer && (
                <div className="text-[#1B263B]">
                  <b>Giải thích bản chất:</b> <ChemText text={item.coreExplanation} />
                </div>
              )}
            </FeedbackBanner>
          </div>
        )}

        <ThanhCau
          index={safeIdx}
          total={filteredItems.length}
          statuses={baiLam.statuses}
          onChangeIndex={jump}
          canRedo={showExplanation}
          onRedo={handleRedoCurrent}
          soundEnabled={soundEnabled}
        />
      </Card>

      <QuickGuideCard
        steps={[
          'Lọc theo Khối lớp (Sidebar) hoặc Chủ đề chuyên sâu bên trên để ôn đúng trọng tâm Kim loại & Phi kim lớp 9, 10 hoặc 12.',
          'Với câu Sắp xếp Dãy hoạt động / Thế E°, bấm lần lượt các thẻ từ đầu đến cuối theo đúng chiều tăng hoặc giảm mà đề bài yêu cầu.',
        ]}
      />
    </div>
  );
}
