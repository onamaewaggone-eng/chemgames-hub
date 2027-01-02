import React, { useState, useMemo, useEffect } from 'react';
import { ArrowRight, Check, RotateCcw, Plus, Minus, Lightbulb } from '../Icons';
import { GameHUD, TeacherPanel } from '../SharedUI';
import ChemText from '../shared/ChemText';
import {
  VALENCE_COMPOUNDS,
  ROMAN_VALENCE,
  validateValenceBuild,
  computeValenceFormula,
  gcd,
} from '../../data/valenceData';
import { playSound, useGameTimer } from '../../utils/helpers';
import { useIsStudentView } from '../../utils/worksheetContext';
import { StudentStickyActionBar } from '../shared/StudentMinimalUI';
import ThanhCau from '../shared/ThanhCau';
import { useLuuBaiLam } from '../../utils/luuBaiLam';
import { duocXemDapAn } from '../../utils/xemDapAn';
import { Button, Card, Tabs, FeedbackBanner, HintBox } from '../shared/UiKit';

const LEVEL_TABS = [
  { id: 'all', label: 'Tất cả (31)' },
  { id: 'easy', label: 'Dễ (2 nguyên tố)' },
  { id: 'medium', label: 'Vừa (nhóm không ngoặc)' },
  { id: 'hard', label: 'Khó (có ngoặc)' },
];

const MAX_VALENCE_PIECES = 12;

function parseValenceCount(raw) {
  const digits = String(raw ?? '').replace(/\D+/g, '');
  if (!digits) return 0;
  return Math.max(0, Math.min(MAX_VALENCE_PIECES, parseInt(digits, 10)));
}

/**
 * Khung SVG hai hàng mảnh ghép đối diện có số móc bằng hóa trị.
 */
function ValenceHookBoard({ item, countA, countB, checkedOk = false }) {
  const hooksA = countA * item.valA;
  const hooksB = countB * item.valB;
  const pairedCount = Math.min(hooksA, hooksB);
  const linkColor = checkedOk ? '#047857' : '#0284C7';

  const W = 460;
  const H = 200;
  const padX = 24;

  const layoutRow = (count, val, yBox, isTop) => {
    const pieces = [];
    const hookPts = [];
    if (count <= 0) return { pieces, hookPts };
    const availW = W - padX * 2;
    const gap = 10;
    const boxW = Math.min(96, Math.max(46, (availW - gap * (count - 1)) / count));
    const totalW = count * boxW + (count - 1) * gap;
    const startX = (W - totalW) / 2;

    for (let i = 0; i < count; i++) {
      const x = startX + i * (boxW + gap);
      pieces.push({ x, y: yBox, w: boxW, h: 46, idx: i });
      for (let h = 0; h < val; h++) {
        const hx = x + ((h + 1) * boxW) / (val + 1);
        const hy = isTop ? yBox + 46 : yBox;
        hookPts.push({ x: hx, y: hy });
      }
    }
    return { pieces, hookPts };
  };

  const topRow = layoutRow(countA, item.valA, 14, true);
  const botRow = layoutRow(countB, item.valB, H - 60, false);

  return (
    <div className="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-3 flex flex-col items-center gap-2">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full max-w-[460px] h-auto select-none"
        role="img"
        aria-label={`Ghép ${countA} mảnh ${item.a} (${hooksA} móc) với ${countB} mảnh ${item.b} (${hooksB} móc)`}
        data-testid="valence-hook-svg"
      >
        {/* Đường nối các cặp móc đã khớp */}
        {Array.from({ length: pairedCount }).map((_, i) => {
          const p1 = topRow.hookPts[i];
          const p2 = botRow.hookPts[i];
          if (!p1 || !p2) return null;
          const midY = (p1.y + p2.y) / 2;
          return (
            <path
              key={`link-${i}`}
              d={`M ${p1.x} ${p1.y + 8} C ${p1.x} ${midY}, ${p2.x} ${midY}, ${p2.x} ${p2.y - 8}`}
              fill="none"
              stroke={linkColor}
              strokeWidth="2.6"
              strokeLinecap="round"
            />
          );
        })}

        {/* Móc hàng trên (A) */}
        {topRow.hookPts.map((pt, i) => {
          const matched = i < pairedCount;
          return (
            <g key={`ha-${i}`}>
              <line
                x1={pt.x}
                y1={pt.y}
                x2={pt.x}
                y2={pt.y + 8}
                stroke={matched ? linkColor : '#C93C1B'}
                strokeWidth="2.5"
              />
              <circle
                cx={pt.x}
                cy={pt.y + 9}
                r="4"
                fill={matched ? linkColor : '#FFFFFF'}
                stroke={matched ? linkColor : '#C93C1B'}
                strokeWidth="2"
              />
            </g>
          );
        })}

        {/* Móc hàng dưới (B) */}
        {botRow.hookPts.map((pt, i) => {
          const matched = i < pairedCount;
          return (
            <g key={`hb-${i}`}>
              <line
                x1={pt.x}
                y1={pt.y}
                x2={pt.x}
                y2={pt.y - 8}
                stroke={matched ? linkColor : '#C93C1B'}
                strokeWidth="2.5"
              />
              <circle
                cx={pt.x}
                cy={pt.y - 9}
                r="4"
                fill={matched ? linkColor : '#FFFFFF'}
                stroke={matched ? linkColor : '#C93C1B'}
                strokeWidth="2"
              />
            </g>
          );
        })}

        {/* Mảnh hàng trên (A) */}
        {topRow.pieces.map((box) => (
          <g key={`pa-${box.idx}`}>
            <rect
              x={box.x}
              y={box.y}
              width={box.w}
              height={box.h}
              rx="10"
              fill="#EFF6FF"
              stroke="#1D4ED8"
              strokeWidth="2"
            />
            <text
              x={box.x + box.w / 2}
              y={box.y + 21}
              textAnchor="middle"
              fill="#1B263B"
              fontSize="15"
              fontWeight="800"
              fontFamily="Inter, sans-serif"
            >
              {item.a}
            </text>
            <text
              x={box.x + box.w / 2}
              y={box.y + 38}
              textAnchor="middle"
              fill="#1D4ED8"
              fontSize="12"
              fontWeight="700"
              fontFamily="Inter, sans-serif"
            >
              Hóa trị {ROMAN_VALENCE[item.valA]}
            </text>
          </g>
        ))}

        {/* Mảnh hàng dưới (B) */}
        {botRow.pieces.map((box) => (
          <g key={`pb-${box.idx}`}>
            <rect
              x={box.x}
              y={box.y}
              width={box.w}
              height={box.h}
              rx="10"
              fill="#FFFBEB"
              stroke="#B45309"
              strokeWidth="2"
            />
            <text
              x={box.x + box.w / 2}
              y={box.y + 21}
              textAnchor="middle"
              fill="#1B263B"
              fontSize="15"
              fontWeight="800"
              fontFamily="Inter, sans-serif"
            >
              {item.b}
            </text>
            <text
              x={box.x + box.w / 2}
              y={box.y + 38}
              textAnchor="middle"
              fill="#92400E"
              fontSize="12"
              fontWeight="700"
              fontFamily="Inter, sans-serif"
            >
              Hóa trị {ROMAN_VALENCE[item.valB]}
            </text>
          </g>
        ))}
        {countA === 0 && countB === 0 && (
          <text
            x={W / 2}
            y={H / 2 + 5}
            textAnchor="middle"
            fill="#64748B"
            fontSize="14"
            fontWeight="600"
            fontFamily="Inter, sans-serif"
          >
            Nhập hoặc bấm dấu + để thêm mảnh ghép
          </text>
        )}
      </svg>

      <div className="text-[13px] text-[#475569] font-medium text-center">
        Móc biểu diễn hóa trị, không phải hình dạng thật của liên kết
      </div>
    </div>
  );
}

export default function ValenceGame({
  items,
  onScore,
  soundEnabled = true,
  teacherMode = false,
  globalStreak = 0,
  gradeFilter,
}) {
  const isStudentView = useIsStudentView();
  const basePool = useMemo(
    () => (Array.isArray(items) && items.length > 0 ? items : VALENCE_COMPOUNDS),
    [items],
  );

  const isGrade8Default = String(gradeFilter) === '8';
  const [mode, setMode] = useState('build'); // 'build' | 'find_valence'
  const [levelFilter, setLevelFilter] = useState(isGrade8Default ? 'medium' : 'all');
  const [idx, setIdx] = useState(0);
  const [countA, setCountA] = useState(0);
  const [countB, setCountB] = useState(0);
  const [feedback, setFeedback] = useState(null);

  // Chế độ Tìm hóa trị
  const [pickedVal, setPickedVal] = useState(null);
  const [wrongPickedVals, setWrongPickedVals] = useState([]);
  const [findSubmitted, setFindSubmitted] = useState(false);
  const [showFindHint, setShowFindHint] = useState(false);
  const [scoredIds, setScoredIds] = useState(() => new Set());
  const timer = useGameTimer(240);

  useEffect(() => {
    if (String(gradeFilter) === '8') {
      setLevelFilter('medium');
      setIdx(0);
    }
  }, [gradeFilter]);

  const pool = useMemo(() => {
    if (levelFilter === 'all') return basePool;
    const filtered = basePool.filter((it) => it.level === levelFilter);
    return filtered.length > 0 ? filtered : basePool;
  }, [basePool, levelFilter]);

  const baiLam = useLuuBaiLam(`valence_${mode}`, pool);
  const safeIdx = Math.min(idx, Math.max(0, pool.length - 1));
  const currentItem = pool[safeIdx] || VALENCE_COMPOUNDS[0];
  const currentItemId = currentItem?.id || '';

  useEffect(() => {
    if (!currentItemId) return;
    baiLam.setLastPosition(currentItemId, safeIdx);
    const saved = baiLam.getSaved(currentItemId);
    if (saved) {
      setCountA(saved.countA ?? 0);
      setCountB(saved.countB ?? 0);
      setFeedback(saved.feedback ?? null);
      setPickedVal(saved.pickedVal ?? null);
      setWrongPickedVals(Array.isArray(saved.wrongPickedVals) ? saved.wrongPickedVals : []);
      setFindSubmitted(Boolean(saved.findSubmitted));
      setShowFindHint(Boolean(saved.showFindHint));
    } else {
      setCountA(0);
      setCountB(0);
      setFeedback(null);
      setPickedVal(null);
      setWrongPickedVals([]);
      setFindSubmitted(false);
      setShowFindHint(false);
    }
  }, [currentItemId, mode]);

  const resetInputs = () => {
    setCountA(0);
    setCountB(0);
    setFeedback(null);
    setPickedVal(null);
    setWrongPickedVals([]);
    setFindSubmitted(false);
    setShowFindHint(false);
  };

  const jump = (nextIdx) => {
    const clamped = Math.max(0, Math.min(Number(nextIdx) || 0, Math.max(0, pool.length - 1)));
    setIdx(clamped);
    playSound('click', soundEnabled);
  };

  const handleRedoCurrent = () => {
    if (currentItem?.id) baiLam.clearState(currentItem.id);
    resetInputs();
  };

  const hooksA = countA * currentItem.valA;
  const hooksB = countB * currentItem.valB;

  const handleCheckBuild = () => {
    if (countA <= 0 || countB <= 0) {
      playSound('click', soundEnabled);
      setFeedback({ ok: false, incomplete: true, msg: 'Hãy thêm mảnh ghép' });
      return;
    }
    const res = validateValenceBuild({ item: currentItem, countA, countB });
    setFeedback(res);
    baiLam.recordState(currentItem.id, { countA, countB, feedback: res, result: res.ok ? 'dung' : 'sai' });
    if (res.ok) {
      playSound('correct', soundEnabled);
      const already = scoredIds.has(currentItem.id);
      if (!already) {
        setScoredIds((s) => new Set(s).add(currentItem.id));
      }
      onScore?.(already ? 0 : 15, true, { id: currentItem.id, topic: 'Bài 7. Hóa trị và công thức hóa học', title: currentItem.title });
    } else {
      playSound('wrong', soundEnabled);
      onScore?.(0, false, { id: currentItem.id, topic: 'Bài 7. Hóa trị và công thức hóa học', title: currentItem.title, misconception: res.msg });
    }
  };

  const handleTeacherSample = () => {
    const computed = computeValenceFormula(currentItem);
    setCountA(computed.idxA);
    setCountB(computed.idxB);
    setFeedback(validateValenceBuild({ item: currentItem, countA: computed.idxA, countB: computed.idxB }));
    playSound('snap', soundEnabled);
  };

  // Chế độ Tìm hóa trị: cho công thức & hóa trị bên B, hỏi hóa trị bên A
  const laGiaoVien = !isStudentView;
  const isFindRight = Boolean(findSubmitted && pickedVal === currentItem.valA);
  const canViewFindAnswer = duocXemDapAn({ laGiaoVien, daDung: isFindRight });
  const isFindLocked = isFindRight || (findSubmitted && laGiaoVien);

  const handleCheckFind = () => {
    if (!pickedVal) {
      playSound('wrong', soundEnabled);
      return;
    }
    setFindSubmitted(true);
    const isRight = pickedVal === currentItem.valA;
    const nextWrong = isRight ? wrongPickedVals : Array.from(new Set([...wrongPickedVals, pickedVal]));
    if (!isRight) setWrongPickedVals(nextWrong);
    baiLam.recordState(currentItem.id, {
      pickedVal,
      wrongPickedVals: nextWrong,
      findSubmitted: true,
      showFindHint,
      result: isRight ? 'dung' : 'sai',
    });
    if (isRight) {
      playSound('correct', soundEnabled);
      onScore?.(10, true, { id: `${currentItem.id}_find`, topic: 'Bài 7. Hóa trị và công thức hóa học', title: `Tìm hóa trị trong ${currentItem.formula}` });
    } else {
      playSound('wrong', soundEnabled);
      onScore?.(0, false, {
        id: `${currentItem.id}_find`,
        topic: 'Bài 7. Hóa trị và công thức hóa học',
        title: `Tìm hóa trị trong ${currentItem.formula}`,
        answerSignature: `val:${pickedVal}`,
      });
    }
  };

  const levelBadge =
    currentItem.level === 'easy'
      ? 'Mức Dễ'
      : currentItem.level === 'medium'
        ? 'Mức Vừa'
        : 'Mức Khó';

  return (
    <div className="space-y-4" data-testid="valence-game">
      <GameHUD
        label={`Bài 7. Hóa trị và công thức hóa học • ${levelBadge}`}
        title={`Hợp chất #${safeIdx + 1} / ${pool.length}`}
        subtitle="Bài 7. Hóa trị và công thức hóa học"
        timer={timer}
        score={0}
        streak={globalStreak}
      />

      {/* Thanh chọn chế độ và mức độ */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-white rounded-2xl p-2.5 border border-slate-200 shadow-xs">
        <Tabs
          value={mode}
          onChange={(next) => {
            setMode(next);
            resetInputs();
            playSound('click', soundEnabled);
          }}
          items={[
            { id: 'build', label: 'Ghép công thức', testId: 'valence-mode-build' },
            { id: 'find_valence', label: 'Tìm hóa trị', testId: 'valence-mode-find' },
          ]}
        />

        {!isStudentView && (
          <div className="flex flex-wrap gap-1.5" data-testid="valence-level-tabs">
            {LEVEL_TABS.map((lv) => (
              <button
                key={lv.id}
                type="button"
                data-testid={`valence-level-${lv.id}`}
                onClick={() => {
                  setLevelFilter(lv.id);
                  setIdx(0);
                  resetInputs();
                  playSound('click', soundEnabled);
                }}
                className={`min-h-[36px] px-3 rounded-xl text-[13px] font-bold border cursor-pointer transition ${
                  levelFilter === lv.id
                    ? 'bg-[#1B263B] text-white border-[#1B263B]'
                    : 'bg-slate-50 text-[#1B263B] border-slate-200 hover:bg-slate-100'
                }`}
              >
                {lv.label}
              </button>
            ))}
          </div>
        )}
      </div>

      <TeacherPanel
        enabled={teacherMode}
        items={pool}
        currentIndex={safeIdx}
        onSelectIndex={jump}
        currentItem={currentItem}
        studentAnswered={Boolean(feedback?.ok) || findSubmitted}
        hideTitleUntilAnswered
      />

      {mode === 'build' ? (
        <Card padding="md" className="space-y-4">
          <div className="space-y-1">
            <h3 className="chem-question-text text-[#1B263B]" data-testid="valence-prompt">
              Ghép công thức hóa học tạo bởi{' '}
              <span className="text-[#1D4ED8] font-extrabold">
                <ChemText text={currentItem.a} /> (hóa trị {ROMAN_VALENCE[currentItem.valA]})
              </span>{' '}
              và{' '}
              <span className="text-[#92400E] font-extrabold">
                <ChemText text={currentItem.b} /> (hóa trị {ROMAN_VALENCE[currentItem.valB]})
              </span>
              .
            </h3>
            <p className="text-[14px] text-[#475569]">
              Nhập hoặc thêm/bớt số mảnh ở mỗi hàng rồi bấm Kiểm tra.
            </p>
          </div>

          <ValenceHookBoard
            item={currentItem}
            countA={countA}
            countB={countB}
            checkedOk={Boolean(feedback?.ok)}
          />

          {/* Bộ nhập số và nút thêm/bớt cho 2 hàng (0 đến 12 giống nhau) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex items-center justify-between gap-2 rounded-2xl bg-[#EFF6FF] border border-blue-200 px-3.5 py-2.5">
              <div className="min-w-0">
                <div className="font-extrabold text-[15px] text-[#1B263B]">
                  <ChemText text={currentItem.a} /> (hóa trị {ROMAN_VALENCE[currentItem.valA]})
                </div>
                <div className="text-[13px] text-[#1D4ED8] font-semibold">
                  {countA} mảnh × {currentItem.valA} = {hooksA} móc
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  tabIndex={-1}
                  aria-label={`Giảm số mảnh ${currentItem.a}`}
                  data-testid="valence-a-minus"
                  onClick={() => {
                    setCountA((v) => Math.max(0, v - 1));
                    setFeedback(null);
                    playSound('click', soundEnabled);
                  }}
                  className="min-w-[44px] min-h-[44px] rounded-xl bg-white border border-slate-300 flex items-center justify-center cursor-pointer hover:bg-slate-100"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  aria-label={`Số mảnh ${currentItem.a}`}
                  data-testid="valence-a-input"
                  value={String(countA)}
                  onFocus={(e) => {
                    e.target.select();
                    e.target.scrollIntoView?.({ block: 'center', behavior: 'smooth' });
                  }}
                  onChange={(e) => {
                    setCountA(parseValenceCount(e.target.value));
                    setFeedback(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleCheckBuild();
                    }
                  }}
                  className="w-12 min-h-[44px] rounded-xl bg-white border-2 border-slate-300 focus:border-[#C93C1B] outline-none text-center font-extrabold text-[16px] text-[#1B263B] tabular-nums"
                />
                <button
                  type="button"
                  tabIndex={-1}
                  aria-label={`Tăng số mảnh ${currentItem.a}`}
                  data-testid="valence-a-plus"
                  onClick={() => {
                    setCountA((v) => Math.min(MAX_VALENCE_PIECES, v + 1));
                    setFeedback(null);
                    playSound('click', soundEnabled);
                  }}
                  className="min-w-[44px] min-h-[44px] rounded-xl bg-[#1B263B] text-white flex items-center justify-center cursor-pointer hover:opacity-90"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 rounded-2xl bg-[#FFFBEB] border border-amber-200 px-3.5 py-2.5">
              <div className="min-w-0">
                <div className="font-extrabold text-[15px] text-[#1B263B]">
                  <ChemText text={currentItem.b} /> (hóa trị {ROMAN_VALENCE[currentItem.valB]})
                </div>
                <div className="text-[13px] text-[#92400E] font-semibold">
                  {countB} mảnh × {currentItem.valB} = {hooksB} móc
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  tabIndex={-1}
                  aria-label={`Giảm số mảnh ${currentItem.b}`}
                  data-testid="valence-b-minus"
                  onClick={() => {
                    setCountB((v) => Math.max(0, v - 1));
                    setFeedback(null);
                    playSound('click', soundEnabled);
                  }}
                  className="min-w-[44px] min-h-[44px] rounded-xl bg-white border border-slate-300 flex items-center justify-center cursor-pointer hover:bg-slate-100"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  aria-label={`Số mảnh ${currentItem.b}`}
                  data-testid="valence-b-input"
                  value={String(countB)}
                  onFocus={(e) => {
                    e.target.select();
                    e.target.scrollIntoView?.({ block: 'center', behavior: 'smooth' });
                  }}
                  onChange={(e) => {
                    setCountB(parseValenceCount(e.target.value));
                    setFeedback(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleCheckBuild();
                    }
                  }}
                  className="w-12 min-h-[44px] rounded-xl bg-white border-2 border-slate-300 focus:border-[#C93C1B] outline-none text-center font-extrabold text-[16px] text-[#1B263B] tabular-nums"
                />
                <button
                  type="button"
                  tabIndex={-1}
                  aria-label={`Tăng số mảnh ${currentItem.b}`}
                  data-testid="valence-b-plus"
                  onClick={() => {
                    setCountB((v) => Math.min(MAX_VALENCE_PIECES, v + 1));
                    setFeedback(null);
                    playSound('click', soundEnabled);
                  }}
                  className="min-w-[44px] min-h-[44px] rounded-xl bg-[#1B263B] text-white flex items-center justify-center cursor-pointer hover:opacity-90"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <StudentStickyActionBar isStudentView={isStudentView && !feedback?.ok} className="flex flex-wrap items-center gap-2 pt-1">
            {!feedback?.ok && (
              <Button
                variant="primary"
                size="md"
                data-testid="valence-check-btn"
                onClick={handleCheckBuild}
                leftIcon={<Check className="w-4 h-4" />}
              >
                Kiểm tra
              </Button>
            )}
            <Button
              variant="secondary"
              size="md"
              data-testid="valence-reset-btn"
              onClick={() => {
                resetInputs();
                playSound('click', soundEnabled);
              }}
              leftIcon={<RotateCcw className="w-4 h-4" />}
            >
              Làm lại
            </Button>
            {teacherMode && !isStudentView && (
              <Button variant="amber" size="md" data-testid="valence-sample-btn" onClick={handleTeacherSample}>
                Đáp án mẫu
              </Button>
            )}
          </StudentStickyActionBar>

          <ThanhCau
            index={safeIdx}
            total={pool.length}
            statuses={baiLam.statuses}
            onChangeIndex={jump}
            canRedo={Boolean(feedback && !feedback.incomplete)}
            onRedo={handleRedoCurrent}
            soundEnabled={soundEnabled}
          />

          {feedback && (
            <FeedbackBanner
              tone={feedback.incomplete ? 'hint' : feedback.ok ? 'ok' : 'bad'}
              title={feedback.incomplete ? feedback.msg : feedback.ok ? 'Đúng.' : 'Chưa đúng'}
              data-testid="valence-feedback"
            >
              {!feedback.incomplete && (
                <div className="space-y-1">
                  <p>
                    <ChemText text={feedback.msg} />
                  </p>
                  {feedback.ok && (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <span className="px-2.5 py-1 rounded-lg bg-white border border-emerald-300 font-extrabold text-[#1B263B]">
                        {feedback.eqText}
                      </span>
                      <span className="px-2.5 py-1 rounded-lg bg-white border border-emerald-300 font-extrabold text-[#047857]">
                        <ChemText text={currentItem.formula} />
                      </span>
                      <span className="text-[14px] font-semibold text-[#1B263B]">{currentItem.name}</span>
                    </div>
                  )}
                </div>
              )}
            </FeedbackBanner>
          )}
        </Card>
      ) : (
        <Card padding="md" className="space-y-4" data-testid="valence-find-panel">
          <div className="space-y-2">
            <h3 className="chem-question-text text-[#1B263B]">
              Trong hợp chất{' '}
              <span className="text-[#1D4ED8] font-extrabold">
                <ChemText text={currentItem.formula} />
              </span>{' '}
              ({currentItem.name}), biết{' '}
              <span className="font-bold">
                <ChemText text={currentItem.b} />
              </span>{' '}
              có hóa trị <span className="font-extrabold">{ROMAN_VALENCE[currentItem.valB]}</span>. Hóa trị của{' '}
              <span className="font-extrabold">
                <ChemText text={currentItem.a} />
              </span>{' '}
              là bao nhiêu?
            </h3>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
            {[1, 2, 3, 4, 5, 6].map((v) => {
              const isSelected = pickedVal === v;
              const isCorrect = findSubmitted && canViewFindAnswer && v === currentItem.valA;
              const isWrongPicked =
                wrongPickedVals.includes(v) || (findSubmitted && isSelected && v !== currentItem.valA);
              return (
                <button
                  key={v}
                  type="button"
                  disabled={isFindLocked}
                  data-testid={`valence-find-opt-${v}`}
                  onClick={() => {
                    if (isFindLocked) return;
                    setPickedVal(v);
                    if (!laGiaoVien && findSubmitted) setFindSubmitted(false);
                    playSound('click', soundEnabled);
                  }}
                  className={`min-h-[48px] rounded-xl border-2 text-[17px] font-extrabold cursor-pointer transition ${
                    isCorrect
                      ? 'bg-[#ECFDF5] border-[#047857] text-[#047857]'
                      : isWrongPicked
                        ? 'bg-[#FEF2F2] border-[#B91C1C] text-[#B91C1C]'
                        : isSelected
                          ? 'bg-[#1B263B] border-[#1B263B] text-white'
                          : 'bg-white border-slate-300 text-[#1B263B] hover:border-[#1B263B]'
                  }`}
                >
                  {ROMAN_VALENCE[v]}
                </button>
              );
            })}
          </div>

          <StudentStickyActionBar isStudentView={isStudentView && !isFindLocked} className="flex flex-wrap items-center gap-2 pt-1">
            {!isFindLocked && (
              <>
                <Button
                  variant="primary"
                  size="md"
                  data-testid="valence-find-check"
                  onClick={handleCheckFind}
                  leftIcon={<Check className="w-4 h-4" />}
                >
                  Kiểm tra
                </Button>
                <Button
                  variant="amber"
                  size="md"
                  data-testid="valence-find-hint-btn"
                  onClick={() => { setShowFindHint((h) => !h); playSound('click', soundEnabled); }}
                  leftIcon={<Lightbulb className="w-4 h-4" />}
                >
                  {showFindHint ? 'Ẩn gợi ý' : 'Gợi ý'}
                </Button>
              </>
            )}
          </StudentStickyActionBar>

          <ThanhCau
            index={safeIdx}
            total={pool.length}
            statuses={baiLam.statuses}
            onChangeIndex={jump}
            canRedo={findSubmitted}
            onRedo={handleRedoCurrent}
            soundEnabled={soundEnabled}
          />

          {showFindHint && !isFindRight && (
            <HintBox title="Gợi ý" testId="valence-find-hint-box">
              Áp dụng quy tắc hóa trị: tích của chỉ số và hóa trị của nguyên tố này bằng tích của chỉ số và hóa trị của nguyên tố (nhóm nguyên tử) kia (a × x = b × y).
            </HintBox>
          )}

          {findSubmitted && (
            <FeedbackBanner
              type={pickedVal === currentItem.valA ? 'correct' : 'wrong'}
              title={
                pickedVal === currentItem.valA
                  ? 'Đúng.'
                  : canViewFindAnswer
                    ? 'Sai'
                    : 'Chưa đúng, em chọn lại nhé'
              }
              data-testid="valence-find-feedback"
            >
              {canViewFindAnswer && (
                <ChemText
                  text={`Ta có ${currentItem.idxA} × x = ${currentItem.idxB} × ${currentItem.valB} → x = ${currentItem.valA} (hóa trị ${ROMAN_VALENCE[currentItem.valA]}). Công thức: ${currentItem.formula} (${currentItem.name}).`}
                />
              )}
            </FeedbackBanner>
          )}
        </Card>
      )}
    </div>
  );
}
