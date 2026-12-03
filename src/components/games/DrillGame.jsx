import React, { useState, useEffect } from 'react';
import { ArrowRight } from '../Icons';
import { TeacherPanel, EmptyFilterState, GameHUD, QuickGuideCard } from '../SharedUI';
import { playSound, useGameTimer, getChapterLabel } from '../../utils/helpers';

/* ---------- GAME 8: LUYỆN NHANH TRỌNG TÂM 9–12 ---------- */
export default function DrillGame({ items, onScore, soundEnabled, teacherMode, globalStreak, onResetFilter }) {
  const [idx, setIdx] = useState(0);
  useEffect(() => { setIdx(0); setPicked(null); }, [items.length]);
  const item = items[idx % Math.max(1, items.length)];
  const [picked, setPicked] = useState(null);
  const [localScore, setLocalScore] = useState(0);
  const [scoredIds, setScoredIds] = useState(() => new Set());
  const timer = useGameTimer(240);

  if (!item) return <EmptyFilterState onReset={onResetFilter} />;

  const jump = (i) => { setIdx(i); setPicked(null); };

  const handlePick = (optIdx) => {
    if (picked !== null) return;
    setPicked(optIdx);
    if (optIdx === item.ans) {
      playSound('correct', soundEnabled);
      if (!scoredIds.has(item.id)) {
        setScoredIds(prev => new Set(prev).add(item.id));
        setLocalScore(s => s + 15);
        onScore(15, true);
      }
    } else {
      playSound('wrong', soundEnabled);
      onScore(0, false);
    }
  };

  return (
    <div className="space-y-4">
      <GameHUD
        label={`Lớp ${item.grade} • ${item.topic}`}
        title={`Câu #${(idx % items.length) + 1} / ${items.length}`}
        subtitle={getChapterLabel(item.grade, item.chapterId)}
        timer={timer} score={localScore} streak={globalStreak}
        selector={
          <button onClick={() => jump((idx + 1) % items.length)} className="bg-[#E84A27] text-white text-xs font-bold px-3.5 py-2 rounded-xl cursor-pointer flex items-center gap-1">
            Câu tiếp <ArrowRight className="w-4 h-4" />
          </button>
        }
      />

      <TeacherPanel enabled={teacherMode} items={items} currentIndex={idx % items.length} onSelectIndex={jump} currentItem={item} />

      <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 shadow-xs space-y-5">
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-900 text-xs font-extrabold">Lớp {item.grade}</span>
          <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold">{item.topic}</span>
        </div>

        <h3 className="text-lg sm:text-xl font-extrabold text-[#1B263B] leading-snug">{item.q}</h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {item.options.map((opt, i) => {
            const letter = ['A', 'B', 'C', 'D'][i];
            const isPicked = picked === i;
            const isRight = i === item.ans;
            let cls = 'bg-slate-50 hover:bg-white border-slate-200 hover:border-[#1B263B] text-[#1B263B]';
            if (picked !== null) {
              cls = isRight
                ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                : isPicked
                ? 'bg-red-50 border-red-400 text-red-900'
                : 'bg-slate-50 border-slate-200 text-slate-400';
            }
            return (
              <button
                key={i}
                onClick={() => handlePick(i)}
                className={`p-4 rounded-2xl border-2 font-bold text-left transition flex items-start gap-3 cursor-pointer ${cls}`}
              >
                <span className={`w-7 h-7 rounded-xl text-xs font-black flex items-center justify-center shrink-0 ${
                  picked !== null && isRight ? 'bg-emerald-600 text-white' : picked !== null && isPicked ? 'bg-red-500 text-white' : 'bg-[#1B263B] text-white'
                }`}>{letter}</span>
                <span className="text-sm sm:text-base leading-snug">{opt}</span>
              </button>
            );
          })}
        </div>

        {picked !== null && (
          <div className={`rounded-2xl p-4 border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
            picked === item.ans ? 'bg-emerald-50 border-emerald-200 text-emerald-950' : 'bg-amber-50 border-amber-200 text-amber-950'
          }`}>
            <div className="text-sm space-y-1">
              <div className="font-extrabold">
                {picked === item.ans ? '✓ Chính xác! (+15 điểm)' : `✗ Chưa đúng — Đáp án đúng là ${['A', 'B', 'C', 'D'][item.ans]}.`}
              </div>
              <div><b>Giải thích bản chất:</b> {item.coreExplanation}</div>
            </div>
            <button
              onClick={() => jump((idx + 1) % items.length)}
              className="bg-[#E84A27] text-white font-bold text-xs px-5 py-2.5 rounded-xl shrink-0 cursor-pointer flex items-center gap-1.5"
            >
              Câu tiếp theo <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      <QuickGuideCard steps={[
        'Tổng hợp các dạng câu hỏi dễ mất điểm nhất của KHTN 9 & Hóa 10–11–12: Dãy hoạt động, Số oxi hóa (bẫy NH₄NO₃), Le Chatelier, pH, Pin Galvani & Quy tắc α.',
        'Chọn khối lớp ở Sidebar để ôn tập đúng trọng tâm chương trình từng khối.'
      ]} />
    </div>
  );
}

