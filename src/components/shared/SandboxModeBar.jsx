import React from 'react';
import { BookOpen, FlaskConical } from '../Icons';

/**
 * Thanh chuyển chế độ dùng chung cho 6 trò chơi thuật toán:
 * [📚 Theo bài học KNTT] | [🧪 Bài tập Tự do]
 */
export default function SandboxModeBar({
  mode = 'kntt',
  onChange,
  knttLabel = '📚 Theo bài học KNTT',
  sandboxLabel = '🧪 Bài tập Tự do (Sandbox)',
  testPrefix = 'game',
  rightSlot = null,
}) {
  return (
    <div className="bg-white rounded-2xl p-2 sm:p-2.5 border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-2">
      <div
        role="tablist"
        aria-label="Chọn chế độ luyện tập"
        className="inline-flex flex-wrap items-center gap-1.5 bg-[#F4F6F9] p-1 rounded-xl"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'kntt'}
          data-testid={`${testPrefix}-mode-kntt`}
          onClick={() => onChange?.('kntt')}
          className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-extrabold transition cursor-pointer flex items-center gap-1.5 ${
            mode === 'kntt'
              ? 'bg-[#1B263B] text-white shadow-xs'
              : 'text-slate-600 hover:text-[#1B263B] hover:bg-white'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5 shrink-0" />
          <span>{knttLabel}</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={mode === 'sandbox'}
          data-testid={`${testPrefix}-mode-sandbox`}
          onClick={() => onChange?.('sandbox')}
          className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-extrabold transition cursor-pointer flex items-center gap-1.5 ${
            mode === 'sandbox'
              ? 'bg-[#E84A27] text-white shadow-xs'
              : 'text-slate-700 hover:text-[#E84A27] hover:bg-white'
          }`}
        >
          <FlaskConical className="w-3.5 h-3.5 shrink-0" />
          <span>{sandboxLabel}</span>
        </button>
      </div>

      {rightSlot && <div className="flex flex-wrap items-center gap-2">{rightSlot}</div>}
    </div>
  );
}
