import React, { useState, useEffect, useMemo } from 'react';
import {
  Check, ArrowRight, RotateCcw, Filter, FlaskConical, ArrowLeftRight, X,
} from '../../Icons';
import { TeacherPanel, EmptyFilterState, GameHUD, QuickGuideCard } from '../../SharedUI';
import { DIFFICULTY_BUCKETS } from '../../CurriculumFilterBar';
import QuickCustomQuestionBar from '../../shared/QuickCustomQuestionBar';
import { sortItemsByCurriculum, getLessonOrder } from '../../../data/curriculum';
import { useReportWorksheetItems } from '../../../utils/worksheetContext';
import { playSound, useGameTimer, getChapterLabel } from '../../../utils/helpers';

const MODE_FILTERS = [
  { id: 'all', label: 'Tất cả dạng bài' },
  { id: 'choice', label: 'Trắc nghiệm phản ứng & hiện tượng' },
  { id: 'order', label: 'Sắp xếp Dãy hoạt động / E°' },
  { id: 'chain_reagent', label: 'Chuỗi chuyển hóa & Nhận biết' },
];

const DIFFICULTY_META = {
  1: { label: 'Mức 1 · Nhận biết', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  2: { label: 'Mức 2 · Thông hiểu', cls: 'bg-sky-50 text-sky-700 border-sky-200' },
  3: { label: 'Mức 3 · Vận dụng', cls: 'bg-amber-50 text-amber-800 border-amber-200' },
  4: { label: 'Mức 4 · Vận dụng cao', cls: 'bg-orange-50 text-[#E84A27] border-orange-200' },
  5: { label: 'Mức 5 · Nâng cao', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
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

/* ---------- GAME 13: KIM LOẠI & PHI KIM (LỚP 9 · 10 · 12) ---------- */
export default function MetalGame({
  items,
  onScore,
  soundEnabled,
  teacherMode,
  isTeacher = false,
  globalStreak,
  onResetFilter,
}) {
  const [topicFilter, setTopicFilter] = useState('all');
  const [modeFilter, setModeFilter] = useState('all');
  const [diffBucket, setDiffBucket] = useState('all');
  const [idx, setIdx] = useState(0);
  const [pickedOpt, setPickedOpt] = useState(null);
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
        map.set(it.topicId, { id: it.topicId, label: it.topicName, grade: it.grade, order: getLessonOrder(it.topicId), count: 0 });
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
    setOrderPicked([]);
    setOrderFeedback(null);
  };

  useEffect(() => {
    setIdx(0);
    resetQuestionState();
  }, [topicFilter, modeFilter, diffBucket, sortedInputItems]);

  if (!items || items.length === 0) return <EmptyFilterState onReset={onResetFilter} />;

  const safeIdx = filteredItems.length > 0 ? Math.min(idx, filteredItems.length - 1) : 0;
  const item = filteredItems[safeIdx];

  const shuffledOptions = useMemo(() => (item ? getShuffledOptions(item) : []), [item]);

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
      setLocalScore((s) => s + pts);
      onScore(pts, true, { id: item.id, topic: item.topicName || item.title, title: item.title });
    }
    return already;
  };

  /* ---------- XỬ LÝ TRẮC NGHIỆM / CHUỖI / NHẬN BIẾT ---------- */
  const handlePickOption = (optIdx) => {
    if (pickedOpt !== null) return;
    setPickedOpt(optIdx);
    const chosen = shuffledOptions[optIdx];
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
          ? `Chính xác! Thứ tự chuẩn: ${target.join(' → ')}. (Đã ghi nhận điểm câu này)`
          : `Chính xác! Thứ tự chuẩn: ${target.join(' → ')}. (+20 điểm)`,
      });
    } else {
      playSound('wrong', soundEnabled);
      onScore(0, false, { id: item.id, topic: item.topicName || item.title, title: item.title });
      setOrderFeedback({
        ok: false,
        msg: `Chưa đúng thứ tự (bạn xếp: ${orderPicked.join(' → ')}). Thử kiểm tra lại chiều biến thiên!`,
      });
    }
  };

  const showExplanation =
    (item.mode !== 'order' && pickedOpt !== null) ||
    (item.mode === 'order' && Boolean(orderFeedback?.ok));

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
          <div className="flex flex-wrap gap-1.5">
            {MODE_FILTERS.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => { setModeFilter(m.id); playSound('click', soundEnabled); }}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition ${
                  modeFilter === m.id
                    ? 'bg-[#E84A27] text-white shadow-xs'
                    : 'bg-white/15 text-slate-200 hover:bg-white/25'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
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

      {/* Bộ lọc Chủ đề (topicId) */}
      <div className="bg-white rounded-2xl p-3.5 border border-slate-200 shadow-xs space-y-2">
        <div className="flex items-center justify-between gap-2 text-xs font-extrabold text-[#1B263B]">
          <span className="flex items-center gap-1.5 uppercase tracking-wider">
            <Filter className="w-3.5 h-3.5 text-[#E84A27]" /> Lọc theo chủ đề ({availableTopics.length} chuyên đề)
          </span>
          {(topicFilter !== 'all' || modeFilter !== 'all') && (
            <button
              type="button"
              onClick={() => { setTopicFilter('all'); setModeFilter('all'); }}
              className="text-[11px] font-bold text-[#E84A27] hover:underline cursor-pointer"
            >
              Hiển thị tất cả ({items.length} câu)
            </button>
          )}
        </div>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => { setTopicFilter('all'); playSound('click', soundEnabled); }}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
              topicFilter === 'all'
                ? 'bg-[#1B263B] text-white border-[#1B263B]'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
            }`}
          >
            Tất cả ({sortedInputItems.length})
          </button>
          {availableTopics.map((tp) => (
            <button
              key={tp.id}
              type="button"
              onClick={() => { setTopicFilter(tp.id); playSound('click', soundEnabled); }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                topicFilter === tp.id
                  ? 'bg-[#1B263B] text-white border-[#1B263B]'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              [L{tp.grade}] {tp.label} ({tp.count})
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100">
          <span className="text-[11px] font-extrabold uppercase text-slate-400 mr-1">Độ khó:</span>
          {DIFFICULTY_BUCKETS.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => { setDiffBucket(b.id); setIdx(0); playSound('click', soundEnabled); }}
              className={`px-2.5 py-1 rounded-xl text-xs font-extrabold border transition cursor-pointer ${
                diffBucket === b.id
                  ? 'bg-[#E84A27] text-white border-[#E84A27]'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {b.label}
            </button>
          ))}
        </div>
      </div>

      {/* Thẻ câu hỏi chính */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 shadow-xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-1 rounded-lg bg-[#1B263B] text-white text-xs font-extrabold">
              Lớp {item.grade}
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold">
              {item.topicName}
            </span>
            <span className={`px-2.5 py-1 rounded-lg border text-xs font-extrabold ${diffMeta.cls}`}>
              {diffMeta.label}
            </span>
          </div>
          <span className="px-2.5 py-1 rounded-lg bg-orange-50 text-[#E84A27] border border-orange-200 text-xs font-extrabold flex items-center gap-1">
            {item.mode === 'order' ? <ArrowLeftRight className="w-3.5 h-3.5" /> : <FlaskConical className="w-3.5 h-3.5" />}
            {MODE_BADGE[item.mode] || 'Trắc nghiệm'}
          </span>
        </div>

        <div className="bg-[#F4F6F9] border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-3">
          <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
            {item.title}
          </div>
          <h3 className="text-base sm:text-xl font-extrabold text-[#1B263B] leading-relaxed">
            {item.question}
          </h3>
          {item.mode === 'chain' && item.chainDisplay && (
            <div className="bg-white border-2 border-indigo-200 rounded-xl px-4 py-3 flex flex-wrap items-center justify-center gap-2 text-sm sm:text-base font-black text-[#1B263B]">
              {item.chainDisplay.split('→').map((part, pIdx, arr) => {
                const isBlank = part.includes('[ ? ]');
                return (
                  <React.Fragment key={pIdx}>
                    <span
                      className={
                        isBlank
                          ? 'px-3 py-1 rounded-lg bg-[#E84A27]/10 border-2 border-dashed border-[#E84A27] text-[#E84A27]'
                          : 'px-2.5 py-1 rounded-lg bg-slate-100 text-[#1B263B]'
                      }
                    >
                      {part.trim()}
                    </span>
                    {pIdx < arr.length - 1 && <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />}
                  </React.Fragment>
                );
              })}
            </div>
          )}
        </div>

        {/* CHẾ ĐỘ SẮP XẾP DÃY HOẠT ĐỘNG / THẾ ĐIỆN CỰC */}
        {item.mode === 'order' ? (
          <div className="space-y-4">
            <div className="text-xs font-bold text-slate-500">
              Bấm lần lượt vào các thẻ bên dưới để sắp xếp đúng thứ tự (bấm vào thẻ đã xếp để bỏ chọn):
            </div>

            <div className="min-h-[56px] bg-slate-50 border-2 border-dashed border-slate-300 rounded-2xl p-3 flex flex-wrap items-center gap-2">
              {orderPicked.length === 0 ? (
                <span className="text-xs text-slate-400 px-2">Chưa chọn thẻ nào...</span>
              ) : (
                orderPicked.map((tok, i) => (
                  <React.Fragment key={tok}>
                    <button
                      type="button"
                      onClick={() => handleToggleOrderToken(tok)}
                      className="px-3.5 py-2 rounded-xl bg-[#1B263B] hover:bg-red-600 text-white font-extrabold text-sm cursor-pointer transition"
                    >
                      {i + 1}. {tok}
                    </button>
                    {i < orderPicked.length - 1 && <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />}
                  </React.Fragment>
                ))
              )}
              {orderPicked.length > 0 && !orderFeedback?.ok && (
                <button
                  type="button"
                  onClick={() => { setOrderPicked([]); setOrderFeedback(null); }}
                  className="ml-auto p-1.5 text-slate-400 hover:text-red-500 cursor-pointer"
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
                    disabled={used || Boolean(orderFeedback?.ok)}
                    onClick={() => handleToggleOrderToken(tok)}
                    className={`px-4 py-2.5 rounded-xl border-2 font-extrabold text-sm transition cursor-pointer ${
                      used
                        ? 'bg-slate-100 border-slate-200 text-slate-400 opacity-50 cursor-not-allowed'
                        : 'bg-white border-slate-300 hover:border-[#E84A27] text-[#1B263B] shadow-2xs'
                    }`}
                  >
                    {tok}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCheckOrder}
                className="bg-[#E84A27] hover:bg-[#d13f1e] text-white font-extrabold text-xs sm:text-sm px-5 py-2.5 rounded-xl cursor-pointer flex items-center gap-1.5"
              >
                <Check className="w-4 h-4" /> Kiểm tra thứ tự
              </button>
              <button
                type="button"
                onClick={() => { setOrderPicked([]); setOrderFeedback(null); playSound('click', soundEnabled); }}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs px-4 py-2.5 rounded-xl cursor-pointer flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Xếp lại
              </button>
            </div>

            {orderFeedback && (
              <div
                className={`p-3.5 rounded-xl border text-sm font-semibold ${
                  orderFeedback.ok
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-red-50 border-red-200 text-red-800'
                }`}
              >
                {orderFeedback.msg}
              </div>
            )}
          </div>
        ) : (
          /* CHẾ ĐỘ TRẮC NGHIỆM / CHUỖI CHUYỂN HÓA / NHẬN BIẾT */
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {shuffledOptions.map((opt, i) => {
              const letter = ['A', 'B', 'C', 'D'][i];
              const isPicked = pickedOpt === i;
              const isRight = opt.isCorrect;
              let cls = 'bg-slate-50 hover:bg-white border-slate-200 hover:border-[#1B263B] text-[#1B263B]';
              if (pickedOpt !== null) {
                cls = isRight
                  ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                  : isPicked
                  ? 'bg-red-50 border-red-400 text-red-900'
                  : 'bg-slate-50 border-slate-200 text-slate-400';
              }
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => handlePickOption(i)}
                  className={`p-4 rounded-2xl border-2 font-bold text-left transition flex items-start gap-3 cursor-pointer ${cls}`}
                >
                  <span
                    className={`w-7 h-7 rounded-xl text-xs font-black flex items-center justify-center shrink-0 ${
                      pickedOpt !== null && isRight
                        ? 'bg-emerald-600 text-white'
                        : pickedOpt !== null && isPicked
                        ? 'bg-red-500 text-white'
                        : 'bg-[#1B263B] text-white'
                    }`}
                  >
                    {letter}
                  </span>
                  <span className="text-sm sm:text-base leading-snug">{opt.text}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Giải thích bản chất & Điều hướng */}
        {showExplanation && (
          <div
            className={`rounded-2xl p-4 border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
              item.mode === 'order' || shuffledOptions[pickedOpt]?.isCorrect
                ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                : 'bg-amber-50 border-amber-200 text-amber-950'
            }`}
          >
            <div className="text-sm space-y-1">
              <div className="font-extrabold">
                {item.mode === 'order'
                  ? `✓ Chính xác! Thứ tự chuẩn: ${item.answer.join(' → ')}`
                  : shuffledOptions[pickedOpt]?.isCorrect
                  ? '✓ Chính xác! (+15 điểm)'
                  : `✗ Chưa đúng — Đáp án đúng: ${correctOptionText}`}
              </div>
              <div>
                <b>Giải thích bản chất:</b> {item.coreExplanation}
              </div>
            </div>
            <button
              type="button"
              onClick={() => jump((safeIdx + 1) % filteredItems.length)}
              className="bg-[#E84A27] text-white font-bold text-xs px-5 py-2.5 rounded-xl shrink-0 cursor-pointer flex items-center gap-1.5"
            >
              Câu tiếp theo <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="flex items-center justify-between pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={() => jump((safeIdx - 1 + filteredItems.length) % filteredItems.length)}
            className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#1B263B] text-xs font-bold cursor-pointer"
          >
            Câu trước
          </button>
          <button
            type="button"
            onClick={() => jump((safeIdx + 1) % filteredItems.length)}
            className="px-5 py-2.5 rounded-xl bg-[#1B263B] hover:bg-[#E84A27] text-white text-xs sm:text-sm font-extrabold cursor-pointer flex items-center gap-1.5 transition"
          >
            Câu tiếp <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <QuickGuideCard
        steps={[
          'Lọc theo Khối lớp (Sidebar) hoặc Chủ đề chuyên sâu bên trên để ôn đúng trọng tâm Kim loại & Phi kim lớp 9, 10 hoặc 12.',
          'Với câu Sắp xếp Dãy hoạt động / Thế E°, bấm lần lượt các thẻ từ đầu đến cuối theo đúng chiều tăng hoặc giảm mà đề bài yêu cầu.',
        ]}
      />
    </div>
  );
}
