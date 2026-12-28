import React, { useState } from 'react';
import { BookOpen, X } from '../Icons';
import { playSound } from '../../utils/helpers';

/**
 * Rút gọn nhãn chương từ getChapterLabel (VD: "Ch. 1: Cấu tạo nguyên tử" -> "Chương 1")
 * để hiển thị gọn trên 1 dòng màn hình học sinh ("Câu 1/9 · Chương 1").
 */
export function formatShortChapterLabel(rawLabel = '') {
  const s = String(rawLabel || '').trim();
  if (!s) return '';
  const chMatch = s.match(/^Ch\.?\s*([0-9IVX]+)/i);
  if (chMatch) return `Chương ${chMatch[1]}`;
  const cdMatch = s.match(/^CĐ\s*(\d+)/i);
  if (cdMatch) return `Chuyên đề ${cdMatch[1]}`;
  const colonIdx = s.indexOf(':');
  return colonIdx > 0 ? s.slice(0, colonIdx).trim() : s;
}

/**
 * Dòng thông tin tối giản cho màn hình học sinh:
 * "Câu 1/9 · Chương 1" + nút "Lý thuyết" (nếu trò chơi có Lý thuyết / Bẫy hay gặp).
 */
export function StudentMinimalTopLine({
  lineText,
  theoryButton = null,
}) {
  return (
    <div
      data-testid="student-minimal-progress-line"
      className="flex items-center justify-between gap-2 px-1 py-0.5 text-xs sm:text-sm font-bold text-[#1B263B]"
    >
      <span className="truncate">{lineText}</span>
      {theoryButton && <div className="shrink-0">{theoryButton}</div>}
    </div>
  );
}

/**
 * Hook giữ trạng thái mở/đóng và tab đang chọn của ngăn kéo Lý thuyết (luôn gọi ở đầu component,
 * trước mọi câu lệnh return có điều kiện để tuân thủ Rules of Hooks).
 */
export function useStudentTheoryState(defaultTabId = '') {
  const [open, setOpen] = useState(false);
  const [activeTabId, setActiveTabId] = useState(defaultTabId);
  return { open, setOpen, activeTabId, setActiveTabId };
}

/**
 * Gom các tab Lý thuyết / Quy trình / Bẫy hay gặp thành 1 nút "Lý thuyết" duy nhất (mặc định đóng)
 * cho màn hình học sinh tối giản. Hàm thuần, không gọi hook bên trong.
 */
export function renderStudentTheoryDrawer({
  state,
  tabs = [],
  soundEnabled = true,
  buttonTestId = 'student-theory-toggle-btn',
}) {
  if (!state || !Array.isArray(tabs) || tabs.length === 0) return null;

  const { open, setOpen, activeTabId, setActiveTabId } = state;
  const activeTab = tabs.find((t) => t.id === activeTabId) || tabs[0];

  return {
    button: (
      <button
        type="button"
        data-testid={buttonTestId}
        onClick={() => {
          setOpen((v) => !v);
          playSound('click', soundEnabled);
        }}
        className={`px-2.5 py-1 rounded-xl text-xs font-bold border cursor-pointer inline-flex items-center gap-1.5 transition ${
          open
            ? 'bg-[#1B263B] text-white border-[#1B263B]'
            : 'bg-white text-[#1B263B] border-slate-200 hover:bg-slate-50'
        }`}
      >
        <BookOpen className="w-3.5 h-3.5 shrink-0" />
        <span>Lý thuyết</span>
      </button>
    ),
    panel: open ? (
      <div
        data-testid="student-theory-panel"
        className="bg-white border border-slate-200 rounded-2xl p-3 sm:p-4 shadow-xs space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
          <div className="flex flex-wrap items-center gap-1.5">
            {tabs.length > 1 ? (
              tabs.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setActiveTabId(t.id);
                    playSound('click', soundEnabled);
                  }}
                  className={`px-2.5 py-1 rounded-xl text-xs font-bold border cursor-pointer transition ${
                    activeTab.id === t.id
                      ? 'bg-[#1B263B] text-white border-[#1B263B]'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {t.label}
                </button>
              ))
            ) : (
              <span className="text-xs font-bold text-[#1B263B]">{activeTab.label}</span>
            )}
          </div>
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              playSound('click', soundEnabled);
            }}
            aria-label="Đóng Lý thuyết"
            className="p-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="min-w-0 overflow-x-clip">
          {activeTab?.render?.({ close: () => setOpen(false) })}
        </div>
      </div>
    ) : null,
  };
}

/**
 * Thanh nút Nộp bài / Kiểm tra: trên điện thoại ở chế độ học sinh ghim gọn ở cuối màn hình
 * mà không che nội dung bên trên.
 */
export function StudentStickyActionBar({ isStudentView = false, className = '', children }) {
  if (!isStudentView) {
    return <div className={className}>{children}</div>;
  }
  return (
    <div
      data-testid="student-sticky-action-bar"
      className={`sticky bottom-0 z-20 -mx-4 sm:mx-0 px-4 sm:px-0 py-2.5 sm:py-0 bg-white/95 sm:bg-transparent backdrop-blur-xs sm:backdrop-blur-none border-t border-slate-200 sm:border-0 mt-2 ${className}`}
    >
      {children}
    </div>
  );
}
