import React, { useState, useEffect } from 'react';
import {
  Flame, RotateCcw, HelpCircle, Play, Pause, BookOpen, Presentation, Lightbulb,
} from './Icons';
import { getChapterLabel, renderHintSteps } from '../utils/helpers';

export function TeacherPanel({ enabled, items, currentIndex, onSelectIndex, currentItem, preserveOpen = true }) {
  const [openHint, setOpenHint] = useState(false);
  const [openCore, setOpenCore] = useState(false);

  useEffect(() => {
    if (preserveOpen) return;
    setOpenHint(false);
    setOpenCore(false);
  }, [currentItem?.id, preserveOpen]);

  if (!enabled || !currentItem) return null;

  return (
    <div className="bg-amber-50/90 border-2 border-amber-300 rounded-2xl p-3.5 shadow-xs space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-extrabold text-amber-900">
          <Presentation className="w-4 h-4 text-amber-700 shrink-0" />
          <span>CHẾ ĐỘ GIÁO VIÊN</span>
          <span className="hidden sm:inline-block bg-amber-200/70 text-amber-950 px-2 py-0.5 rounded-md font-bold">
            Lớp {currentItem.grade} · {getChapterLabel(currentItem.grade, currentItem.chapterId)}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={currentIndex}
            onChange={(e) => onSelectIndex(Number(e.target.value))}
            className="bg-white border border-amber-300 text-slate-800 text-xs font-bold rounded-xl px-2.5 py-1.5 outline-none cursor-pointer max-w-[240px]"
          >
            {items.map((it, i) => (
              <option key={it.id} value={i}>
                #{i + 1} [L{it.grade}] {it.title}
              </option>
            ))}
          </select>

          <button
            onClick={() => setOpenHint(v => !v)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer flex items-center gap-1 transition ${
              openHint ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-indigo-700 border-indigo-300 hover:bg-indigo-50'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5" /> Gợi ý từng bước
          </button>

          <button
            onClick={() => setOpenCore(v => !v)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer flex items-center gap-1 transition ${
              openCore ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-emerald-700 border-emerald-300 hover:bg-emerald-50'
            }`}
          >
            <Lightbulb className="w-3.5 h-3.5" /> Giải thích bản chất
          </button>
        </div>
      </div>

      {openHint && (
        <div className="bg-white border border-indigo-200 rounded-xl p-3 text-xs sm:text-sm text-indigo-950 leading-relaxed">
          <div className="font-bold text-indigo-700 mb-1">Gợi ý từng bước:</div>
          {renderHintSteps(currentItem.stepByStepHint)}
        </div>
      )}
      {openCore && (
        <div className="bg-white border border-emerald-200 rounded-xl p-3 text-xs sm:text-sm text-emerald-950 leading-relaxed">
          <b className="text-emerald-700">Giải thích bản chất:</b> {currentItem.coreExplanation}
        </div>
      )}
    </div>
  );
}

export function EmptyFilterState({ onReset }) {
  return (
    <div className="bg-white border-2 border-dashed border-slate-300 rounded-2xl p-8 text-center space-y-3">
      <p className="text-sm font-bold text-slate-600">Không có bài tập nào của trò chơi này trong Lớp / Chương đang chọn.</p>
      <button onClick={onReset} className="bg-[#E84A27] text-white text-xs font-bold px-4 py-2 rounded-xl cursor-pointer">
        Hiển thị tất cả Lớp &amp; Chương
      </button>
    </div>
  );
}

export function GameHUD({ label, title, subtitle, selector, timer, score, streak = 0, hideTimer = false }) {
  const showTimer = !hideTimer && Boolean(timer);

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
      <div className={`${showTimer ? 'md:col-span-7' : 'md:col-span-10'} bg-[#1B263B] text-white rounded-2xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 shadow-sm`}>
        <div className="min-w-0">
          <div className="text-[11px] uppercase tracking-wider text-slate-300 font-semibold">{label}</div>
          <div className="flex items-baseline gap-2.5 mt-0.5 flex-wrap">
            <span className="text-2xl sm:text-3xl font-extrabold tracking-tight">{title}</span>
            {subtitle && <span className="text-xs sm:text-sm text-slate-300">{subtitle}</span>}
          </div>
        </div>
        {selector && <div className="flex items-center gap-2 shrink-0 flex-wrap">{selector}</div>}
      </div>

      {showTimer && (
        <div className="md:col-span-3 bg-white rounded-2xl px-4 py-3.5 border border-slate-200 flex items-center justify-between shadow-xs">
          <div>
            <div className="text-[11px] text-slate-500 font-semibold uppercase">Thời gian</div>
            <div className="text-2xl font-extrabold text-[#1B263B] tabular-nums">{timer.formatted}</div>
          </div>
          <div className="flex gap-1.5">
            <button onClick={() => timer.setRunning(r => !r)} className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer" title={timer.running ? 'Tạm dừng' : 'Tiếp tục'} aria-label={timer.running ? 'Tạm dừng đồng hồ' : 'Tiếp tục đồng hồ'}>
              {timer.running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </button>
            <button onClick={timer.reset} className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer" title="Đặt lại đồng hồ" aria-label="Đặt lại đồng hồ về ban đầu">
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      <div className="md:col-span-2 bg-white rounded-2xl px-4 py-3.5 border border-slate-200 flex items-center justify-between shadow-xs">
        <div>
          <div className="text-[11px] text-slate-500 font-semibold uppercase">Điểm</div>
          <div className="text-2xl font-extrabold text-[#E84A27] tabular-nums">{score}</div>
        </div>
        <div className="flex items-center gap-1 bg-orange-50 text-[#E84A27] border border-orange-200 px-2 py-1 rounded-xl text-xs font-extrabold" title="Chuỗi đúng liên tiếp">
          <Flame className="w-3.5 h-3.5" /> {streak}
        </div>
      </div>
    </div>
  );
}

export function QuickGuideCard({ steps }) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs mt-2">
      <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#1B263B] mb-2.5">
        <BookOpen className="w-4 h-4 text-[#E84A27]" /> Hướng dẫn sử dụng nhanh (HDSD)
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-slate-600">
        {steps.map((s, i) => (
          <div key={i} className="flex items-start gap-2 bg-slate-50 rounded-xl px-3 py-2 border border-slate-100">
            <span className="w-5 h-5 rounded-full bg-[#1B263B] text-white font-bold text-[11px] flex items-center justify-center shrink-0 mt-0.5">{i + 1}</span>
            <span className="leading-relaxed">{s}</span>
          </div>
        ))}
      </div>
    </div>
  );
}