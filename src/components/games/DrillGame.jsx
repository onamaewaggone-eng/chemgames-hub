import React, { useState, useEffect, useMemo } from 'react';
import { ArrowRight, Check, RotateCcw } from '../Icons';
import { TeacherPanel, EmptyFilterState, GameHUD, QuickGuideCard } from '../SharedUI';
import CurriculumFilterBar, { useCurriculumFilter } from '../CurriculumFilterBar';
import QuickCustomQuestionBar from '../shared/QuickCustomQuestionBar';
import { playSound, useGameTimer, getChapterLabel, getShuffledOptionsBySeed } from '../../utils/helpers';
import { useIsStudentView } from '../../utils/worksheetContext';
import { StudentStickyActionBar } from '../shared/StudentMinimalUI';
import { FEATURES, formatPointsSuffix } from '../../config/features';

/**
 * Phân tích lựa chọn sai ở câu hỏi trắc nghiệm nhanh DrillGame để chỉ rõ bẫy kiến thức KNTT 2018.
 */
export function detectDrillMisconception(item, pickedOptIdx) {
  if (!item || pickedOptIdx === null || pickedOptIdx === undefined || pickedOptIdx === item.ans) {
    return null;
  }
  if (item.misconception) {
    return item.misconception.startsWith('⚠️') ? item.misconception : `⚠️ Bẫy hay nhầm: ${item.misconception}`;
  }
  const pickedText = String(item.options?.[pickedOptIdx] || '');
  const fullContext = `${item.title || ''} ${item.q || ''} ${pickedText}`;

  if (/NH₄NO₃/i.test(item.q || '') && /\+1/.test(pickedText)) {
    return '⚠️ Đừng lấy trung bình cộng số oxi hóa của hai nguyên tử N! Phải tách riêng NH₄⁺ (N = −3) và NO₃⁻ (N = +5).';
  }
  if (/ΔᵣH°|enthalpy|tỏa nhiệt|thu nhiệt/i.test(item.q || '')) {
    return '⚠️ Nhớ công thức dấu ΔᵣH°₂₉₈: theo ΔfH° lấy Sản phẩm − Chất đầu; theo E_b lấy Chất đầu − Sản phẩm (ΔᵣH° < 0 tỏa nhiệt, ΔᵣH° > 0 thu nhiệt).';
  }
  if (/Van't Hoff|thời gian.*kết thúc|phút/i.test(fullContext)) {
    return '⚠️ Lưu ý: Khi tăng nhiệt độ lên, tốc độ phản ứng TĂNG γ^n lần thì thời gian phản ứng sẽ GIẢM đi đúng γ^n lần (tỉ lệ nghịch!).';
  }
  if (/xúc tác/i.test(item.q || '') && /chuyển dịch|K_?c|thuận/i.test(pickedText)) {
    return '⚠️ Bẫy Le Chatelier: Chất xúc tác giúp NHANH đạt trạng thái cân bằng hơn nhưng KHÔNG làm chuyển dịch cân bằng và KHÔNG đổi giá trị Kc.';
  }
  if (/Biuret/i.test(fullContext) && /dipeptide|Gly–Ala(?![–-])/i.test(pickedText)) {
    return '⚠️ Điều kiện phản ứng màu Biuret: peptide phải có TỪ 2 LIÊN KẾT PEPTIDE trở lên (tức từ tripeptide trở lên); dipeptide chỉ có 1 liên kết peptide nên không cho màu tím.';
  }
  if (/tráng bạc|AgNO₃\/NH₃|Tollens/i.test(fullContext) && /Saccharose/i.test(pickedText)) {
    return '⚠️ Saccharose KHÔNG có nhóm –CHO (và không mở vòng được như fructose) nên không tráng bạc (trừ khi đã đun thủy phân trước)!';
  }
  if (/22,4|đkc|24,79/i.test(fullContext)) {
    return '⚠️ Theo chương trình GDPT 2018 (SGK KNTT), thể tích 1 mol khí ở đkc (25 °C, 1 bar) bằng 24,79 L/mol.';
  }
  if (/E°pin|Anode|Cathode/i.test(fullContext)) {
    return '⚠️ Nhớ quy tắc Pin Galvani KNTT: Anode là cực âm (−, E° nhỏ hơn, nơi oxi hóa); Cathode là cực dương (+, E° lớn hơn, nơi khử); E°pin = E°(+) − E°(−).';
  }

  return null;
}

/* ---------- GAME 8: LUYỆN NHANH TRỌNG TÂM 9–12 ---------- */
export default function DrillGame({ items, onScore, soundEnabled, teacherMode, isTeacher = false, globalStreak, onResetFilter, gradeFilter = 'all' }) {
  const isStudentView = useIsStudentView();
  const {
    filteredItems,
    resetCurriculumFilter,
    filterProps,
  } = useCurriculumFilter(items, { gradeFilter });

  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [incompleteNotice, setIncompleteNotice] = useState(null);
  const [localScore, setLocalScore] = useState(0);
  const [scoredIds, setScoredIds] = useState(() => new Set());
  const timer = useGameTimer(240);

  const filterKey = useMemo(() => filteredItems.map((it) => it.id).join('|'), [filteredItems]);
  useEffect(() => {
    setIdx(0);
    setPicked(null);
    setSubmitted(false);
    setIncompleteNotice(null);
  }, [filterKey]);

  const safeIdx = filteredItems.length > 0 ? Math.min(idx, filteredItems.length - 1) : 0;
  const item = filteredItems[safeIdx];
  const shuffledOptions = useMemo(
    () => (item ? getShuffledOptionsBySeed(item.options, item.id, item.ans ?? 0) : []),
    [item],
  );
  const correctDisplayIdx = shuffledOptions.findIndex((opt) => opt.isCorrect);

  if (!items || items.length === 0) return <EmptyFilterState onReset={onResetFilter} />;

  const jump = (i) => {
    const nextIdx = Math.max(0, Math.min(Number(i) || 0, Math.max(0, filteredItems.length - 1)));
    setIdx(nextIdx);
    setPicked(null);
    setSubmitted(false);
    setIncompleteNotice(null);
  };

  const handlePick = (optIdx) => {
    if (submitted) return;
    setPicked(optIdx);
    setIncompleteNotice(null);
    playSound('click', soundEnabled);
  };

  const handleSubmit = () => {
    if (!item || submitted) return;
    if (picked === null) {
      playSound('wrong', soundEnabled);
      setIncompleteNotice('Vui lòng chọn một phương án trả lời trước khi bấm Nộp bài.');
      return;
    }
    setIncompleteNotice(null);
    setSubmitted(true);
    const chosen = shuffledOptions[picked];
    if (chosen?.isCorrect) {
      playSound('correct', soundEnabled);
      if (!scoredIds.has(item.id)) {
        setScoredIds(prev => new Set(prev).add(item.id));
        if (FEATURES.scoring) {
          setLocalScore(s => s + 15);
        }
        onScore(15, true, { id: item.id, topic: item.topic || item.title, title: item.title });
      }
    } else {
      playSound('wrong', soundEnabled);
      const misconception = detectDrillMisconception(item, chosen?.origIdx);
      onScore(0, false, { id: item.id, topic: item.topic || item.title, title: item.title, misconception });
    }
  };

  return (
    <div className="space-y-4">
      <GameHUD
        label={item ? `Lớp ${item.grade} • ${item.topic}` : 'Luyện nhanh trọng tâm'}
        title={filteredItems.length ? `Câu #${safeIdx + 1} / ${filteredItems.length}` : '0 câu'}
        subtitle={item ? getChapterLabel(item.grade, item.chapterId) : 'Chọn bài học'}
        timer={timer} score={localScore} streak={globalStreak}
        selector={
          filteredItems.length > 0 && (
            <button onClick={() => jump((safeIdx + 1) % filteredItems.length)} className="bg-[#E84A27] text-white text-xs font-bold px-3.5 py-2 rounded-xl cursor-pointer flex items-center gap-1">
              Câu tiếp <ArrowRight className="w-4 h-4" />
            </button>
          )
        }
      />

      <CurriculumFilterBar {...filterProps} />

      <QuickCustomQuestionBar
        gameId="drill"
        gameTitle="Luyện nhanh trọng tâm"
        teacherMode={teacherMode}
        isTeacher={isTeacher}
        onScore={onScore}
        soundEnabled={soundEnabled}
      />

      {!item ? (
        <EmptyFilterState onReset={resetCurriculumFilter} />
      ) : (
        <>
          <TeacherPanel enabled={teacherMode} items={filteredItems} currentIndex={safeIdx} onSelectIndex={jump} currentItem={item} />

          <div className={`bg-white rounded-2xl ${isStudentView ? 'p-4 sm:p-5 space-y-4' : 'p-5 sm:p-6 space-y-5'} border border-slate-200 shadow-xs`}>
        {!isStudentView && (
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-900 text-xs font-extrabold">Lớp {item.grade}</span>
          <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold">{item.topic}</span>
        </div>
        )}

        <h3 className="text-lg sm:text-xl font-extrabold text-[#1B263B] leading-snug">{item.q}</h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {shuffledOptions.map((opt, i) => {
            const letter = ['A', 'B', 'C', 'D'][i];
            const isPicked = picked === i;
            const isRight = opt.isCorrect;
            let cls = isPicked
              ? 'bg-[#1B263B] border-[#1B263B] text-white'
              : 'bg-slate-50 hover:bg-white border-slate-200 hover:border-[#1B263B] text-[#1B263B]';
            if (submitted) {
              cls = isRight
                ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                : isPicked
                ? 'bg-red-50 border-red-400 text-red-900'
                : 'bg-slate-50 border-slate-200 text-slate-500';
            }
            return (
              <button
                key={i}
                type="button"
                data-testid={`drill-choice-${i}`}
                disabled={submitted}
                onClick={() => handlePick(i)}
                className={`p-4 rounded-2xl border-2 font-bold text-left transition flex items-start gap-3 cursor-pointer ${cls}`}
              >
                <span className={`w-7 h-7 rounded-xl text-xs font-black flex items-center justify-center shrink-0 ${
                  submitted && isRight
                    ? 'bg-emerald-600 text-white'
                    : submitted && isPicked
                    ? 'bg-red-500 text-white'
                    : isPicked
                    ? 'bg-white text-[#1B263B]'
                    : 'bg-[#1B263B] text-white'
                }`}>{letter}</span>
                <span className="text-sm sm:text-base leading-snug">{opt.text}</span>
              </button>
            );
          })}
        </div>

        <StudentStickyActionBar isStudentView={isStudentView && !submitted} className="flex flex-wrap items-center gap-2">
          {!submitted && (
            <button
              type="button"
              data-testid="drill-submit-btn"
              onClick={handleSubmit}
              className={`${isStudentView ? 'flex-1 sm:flex-none justify-center ' : ''}bg-[#E84A27] hover:bg-[#d13f1e] text-white font-bold text-xs sm:text-sm px-5 py-2.5 rounded-xl cursor-pointer flex items-center gap-1.5`}
            >
              <Check className="w-4 h-4" /> Nộp bài
            </button>
          )}
          <button
            type="button"
            data-testid="drill-reset-btn"
            onClick={() => {
              setPicked(null);
              setSubmitted(false);
              setIncompleteNotice(null);
              playSound('click', soundEnabled);
            }}
            className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs px-4 py-2.5 rounded-xl cursor-pointer flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Làm lại
          </button>
        </StudentStickyActionBar>

        {incompleteNotice && !submitted && (
          <div
            data-testid="drill-feedback"
            className="rounded-2xl p-4 border bg-amber-50 border-amber-300 text-amber-900 text-sm font-bold"
          >
            {incompleteNotice}
          </div>
        )}

        {submitted && picked !== null && (() => {
          const pickedOpt = shuffledOptions[picked];
          const isPickedCorrect = Boolean(pickedOpt?.isCorrect);
          const pickedMisconception = !isPickedCorrect ? detectDrillMisconception(item, pickedOpt?.origIdx) : null;
          const correctLetter = ['A', 'B', 'C', 'D'][correctDisplayIdx >= 0 ? correctDisplayIdx : item.ans];
          return (
          <div
            data-testid="drill-feedback"
            className={`rounded-2xl p-4 border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
              isPickedCorrect ? 'bg-emerald-50 border-emerald-200 text-emerald-950' : 'bg-red-50 border-red-200 text-red-950'
            }`}
          >
            <div className="text-sm space-y-1">
              <div className="font-extrabold">
                {isPickedCorrect ? `✓ Đúng — Chính xác!${formatPointsSuffix(15)}` : `✗ Sai — Đáp án đúng là ${correctLetter}.`}
              </div>
              {pickedMisconception && (
                <div className="bg-white/80 border border-red-200 text-red-900 rounded-xl px-3 py-2 text-xs font-semibold leading-relaxed my-1">
                  {pickedMisconception}
                </div>
              )}
              <div><b>Giải thích bản chất:</b> {item.coreExplanation}</div>
            </div>
            <button
              type="button"
              onClick={() => jump((safeIdx + 1) % filteredItems.length)}
              className="bg-[#E84A27] text-white font-bold text-xs px-5 py-2.5 rounded-xl shrink-0 cursor-pointer flex items-center gap-1.5"
            >
              Câu tiếp theo <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          );
        })()}
          </div>
        </>
      )}

      <QuickGuideCard steps={[
        'Tổng hợp các dạng câu hỏi dễ mất điểm nhất của KHTN 9 & Hóa 10–11–12: Dãy hoạt động, Số oxi hóa (bẫy NH₄NO₃), Le Chatelier, pH, Pin Galvani & Quy tắc α.',
        'Chọn khối lớp ở Sidebar để ôn tập đúng trọng tâm chương trình từng khối.'
      ]} />
    </div>
  );
}

