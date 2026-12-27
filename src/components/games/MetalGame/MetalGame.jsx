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
} from '../../Icons';
import { Button, Card, Chip, Tabs } from '../../shared/UiKit';
import { TeacherPanel, EmptyFilterState, GameHUD, QuickGuideCard } from '../../SharedUI';
import { DIFFICULTY_BUCKETS } from '../../CurriculumFilterBar';
import QuickCustomQuestionBar from '../../shared/QuickCustomQuestionBar';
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
  const [idx, setIdx] = useState(0);
  const [pickedOpt, setPickedOpt] = useState(null);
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
    setChoiceSubmitted(false);
    setChoiceNotice(null);
    setOrderPicked([]);
    setOrderFeedback(null);
  };

  const filterKey = useMemo(
    () => `${topicFilter}_${modeFilter}_${diffBucket}_${filteredItems.map((it) => it.id).join('|')}`,
    [topicFilter, modeFilter, diffBucket, filteredItems],
  );

  useEffect(() => {
    setIdx(0);
    resetQuestionState();
  }, [filterKey]);

  const safeIdx = filteredItems.length > 0 ? Math.min(idx, filteredItems.length - 1) : 0;
  const item = filteredItems[safeIdx];
  const shuffledOptions = useMemo(() => (item ? getShuffledOptions(item) : []), [item]);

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
    resetQuestionState();
    playSound('click', soundEnabled);
  };

  const awardPoints = (pts) => {
    const already = scoredIds.has(item.id);
    if (!already) {
      setScoredIds((prev) => new Set(prev).add(item.id));
      if (FEATURES.scoring) {
        setLocalScore((s) => s + pts);
      }
      onScore(pts, true, { id: item.id, topic: item.topicName || item.title, title: item.title });
    }
    return already;
  };

  /* ---------- XỬ LÝ TRẮC NGHIỆM / CHUỖI / NHẬN BIẾT ---------- */
  const handlePickOption = (optIdx) => {
    if (choiceSubmitted) return;
    setPickedOpt(optIdx);
    setChoiceNotice(null);
    playSound('click', soundEnabled);
  };

  const handleSubmitChoice = () => {
    if (choiceSubmitted) return;
    if (pickedOpt === null) {
      playSound('wrong', soundEnabled);
      setChoiceNotice('Vui lòng chọn một phương án trước khi nộp bài!');
      return;
    }
    setChoiceNotice(null);
    setChoiceSubmitted(true);
    const chosen = shuffledOptions[pickedOpt];
    if (chosen?.isCorrect) {
      playSound('correct', soundEnabled);
      awardPoints(15);
    } else {
      playSound('wrong', soundEnabled);
      onScore(0, false, { id: item.id, topic: item.topicName || item.title, title: item.title });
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
        msg: `Hãy chọn đủ cả ${target.length} phần tử theo đúng thứ tự trước khi kiểm tra!`,
      });
      return;
    }
    const isOk = target.every((val, i) => orderPicked[i] === val);
    if (isOk) {
      playSound('correct', soundEnabled);
      const already = awardPoints(20);
      setOrderFeedback({
        ok: true,
        msg: already
          ? `✓ Đúng — Chính xác! Thứ tự chuẩn: ${target.join(' → ')}.${formatAlreadyScoredNote()}`
          : `✓ Đúng — Chính xác! Thứ tự chuẩn: ${target.join(' → ')}.${formatPointsSuffix(20)}`,
      });
    } else {
      playSound('wrong', soundEnabled);
      onScore(0, false, { id: item.id, topic: item.topicName || item.title, title: item.title });
      setOrderFeedback({
        ok: false,
        msg: `✗ Sai — Chưa đúng thứ tự (bạn xếp: ${orderPicked.join(' → ')}). Đáp án chuẩn: ${target.join(' → ')}.`,
      });
    }
  };

  const isChoiceCorrect = Boolean(choiceSubmitted && pickedOpt !== null && shuffledOptions[pickedOpt]?.isCorrect);
  const showExplanation =
    (item.mode !== 'order' && choiceSubmitted) ||
    (item.mode === 'order' && Boolean(orderFeedback && !orderFeedback.incomplete));
  const explanationIsOk = item.mode === 'order' ? Boolean(orderFeedback?.ok) : isChoiceCorrect;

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
        selector={
          <Tabs
            tone="light"
            className="bg-white/95 border-white/20"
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
        }
      />

      <TeacherPanel
        enabled={teacherMode}
        items={filteredItems}
        currentIndex={safeIdx}
        onSelectIndex={jump}
        currentItem={item}
      />

      <QuickCustomQuestionBar
        gameId="metal"
        gameTitle="Kim loại & Phi kim"
        teacherMode={teacherMode}
        isTeacher={isTeacher}
        onScore={onScore}
        soundEnabled={soundEnabled}
      />

      {/* Bộ lọc Chủ đề (topicId) & Độ khó — ẩn ở màn hình học sinh tối giản */}
      {!isStudentView && (
      <Card padding="sm" className="space-y-2.5">
        <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#1B263B]">
          <span className="flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5 text-[#1B263B]" />
            <span>
              Lọc theo chủ đề (<span className="font-mono tabular-nums">{availableTopics.length}</span> chuyên đề)
            </span>
          </span>
          {(topicFilter !== 'all' || modeFilter !== 'all' || diffBucket !== 'all') && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setTopicFilter('all');
                setModeFilter('all');
                setDiffBucket('all');
              }}
              className="text-[#1B263B]"
            >
              Hiển thị tất cả ({items.length} câu)
            </Button>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5">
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
            Tất cả (<span className="font-mono tabular-nums">{sortedInputItems.length}</span>)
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
              <span className="font-mono">[L{tp.grade}]</span> {tp.label} (
              <span className="font-mono tabular-nums">{tp.count}</span>)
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
          <div className="text-xs font-semibold text-slate-600">{item.title}</div>
          <h3 className="text-base sm:text-xl font-bold text-[#1B263B] leading-relaxed">{item.question}</h3>
          {item.mode === 'chain' && item.chainDisplay && (
            <div className="bg-white border border-slate-200 rounded-xl px-4 py-3 flex flex-wrap items-center justify-center gap-2 text-sm sm:text-base font-bold font-mono text-[#1B263B]">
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
                      className="px-3.5 py-2 rounded-xl bg-[#1B263B] hover:bg-red-600 text-white font-bold font-mono text-sm cursor-pointer transition"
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
                    className={`px-4 py-2.5 rounded-xl border font-bold font-mono text-sm transition cursor-pointer ${
                      used
                        ? 'bg-slate-100 border-slate-200 text-slate-500 opacity-50 cursor-not-allowed'
                        : 'bg-white border-slate-300 hover:border-[#1B263B] text-[#1B263B] shadow-2xs'
                    }`}
                  >
                    {tok}
                  </button>
                );
              })}
            </div>

            <StudentStickyActionBar isStudentView={isStudentView} className="flex flex-wrap items-center gap-2">
              <Button
                variant="primary"
                size="md"
                data-testid="metal-submit-btn"
                onClick={handleCheckOrder}
                leftIcon={<Check className="w-4 h-4" />}
              >
                Nộp bài
              </Button>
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
              <div
                data-testid="metal-feedback"
                className="p-3.5 rounded-2xl border bg-amber-50 border-amber-200 text-amber-900 text-sm font-semibold flex items-start gap-2.5"
              >
                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <span>{orderFeedback.msg}</span>
              </div>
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
                let cls = isPicked
                  ? 'bg-slate-100 border-[#1B263B] text-[#1B263B] font-bold'
                  : 'bg-slate-50 hover:bg-white border-slate-200 hover:border-[#1B263B] text-[#1B263B] font-semibold';
                let badgeCls = isPicked ? 'bg-[#1B263B] text-white' : 'bg-slate-200 text-[#1B263B]';
                if (choiceSubmitted) {
                  cls = isRight
                    ? 'bg-emerald-50 border-emerald-400 text-emerald-900 font-bold'
                    : isPicked
                      ? 'bg-red-50 border-red-300 text-red-900 font-bold'
                      : 'bg-slate-50 border-slate-200 text-slate-500 font-normal';
                  badgeCls = isRight
                    ? 'bg-emerald-600 text-white'
                    : isPicked
                      ? 'bg-red-600 text-white'
                      : 'bg-slate-200 text-slate-600';
                }
                return (
                  <button
                    key={i}
                    type="button"
                    data-testid={`metal-choice-${i}`}
                    disabled={choiceSubmitted}
                    onClick={() => handlePickOption(i)}
                    className={`p-4 rounded-2xl border text-left transition flex items-start gap-3 cursor-pointer ${cls}`}
                  >
                    <span
                      className={`w-7 h-7 rounded-xl text-xs font-bold font-mono flex items-center justify-center shrink-0 ${badgeCls}`}
                    >
                      {letter}
                    </span>
                    <span className="text-sm sm:text-base leading-snug flex-1">{opt.text}</span>
                    {choiceSubmitted && isRight && (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    )}
                    {choiceSubmitted && isPicked && !isRight && (
                      <XCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                    )}
                  </button>
                );
              })}
            </div>

            {!choiceSubmitted && (
              <StudentStickyActionBar isStudentView={isStudentView} className="flex flex-wrap items-center gap-2">
                <Button
                  variant="primary"
                  size="md"
                  data-testid="metal-submit-btn"
                  onClick={handleSubmitChoice}
                  leftIcon={<Check className="w-4 h-4" />}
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
              <div
                data-testid="metal-feedback"
                className="p-3.5 rounded-2xl border bg-amber-50 border-amber-200 text-amber-900 text-sm font-semibold flex items-start gap-2.5"
              >
                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <span>{choiceNotice}</span>
              </div>
            )}
          </div>
        )}

        {/* Giải thích bản chất & Điều hướng */}
        {showExplanation && (
          <div
            data-testid="metal-feedback"
            className={`rounded-2xl p-4 border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
              explanationIsOk
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-red-50 border-red-200 text-red-900'
            }`}
          >
            <div className="flex items-start gap-2.5 text-sm">
              {explanationIsOk ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              )}
              <div className="space-y-1">
                <div className="font-bold">
                  {item.mode === 'order' ? (
                    <span>{orderFeedback?.msg}</span>
                  ) : isChoiceCorrect ? (
                    `✓ Đúng — Chính xác!${formatPointsSuffix(15)}`
                  ) : (
                    <>✗ Sai — Đáp án đúng: {correctOptionText}</>
                  )}
                </div>
                <div className="text-slate-800">
                  <b>Giải thích bản chất:</b> {item.coreExplanation}
                </div>
              </div>
            </div>
            <Button
              variant="primary"
              size="md"
              onClick={() => jump((safeIdx + 1) % filteredItems.length)}
              rightIcon={<ArrowRight className="w-4 h-4" />}
              className="shrink-0"
            >
              Câu tiếp theo
            </Button>
          </div>
        )}

        {!isStudentView && (
        <div className="flex items-center justify-between pt-2 border-t border-slate-100">
          <Button
            variant="secondary"
            size="md"
            onClick={() => jump((safeIdx - 1 + filteredItems.length) % filteredItems.length)}
          >
            Câu trước
          </Button>
          <Button
            variant="primary"
            size="md"
            onClick={() => jump((safeIdx + 1) % filteredItems.length)}
            rightIcon={<ArrowRight className="w-4 h-4" />}
          >
            Câu tiếp
          </Button>
        </div>
        )}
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
