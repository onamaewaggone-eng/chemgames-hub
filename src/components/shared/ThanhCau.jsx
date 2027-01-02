import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, RotateCcw, X } from '../Icons';
import { playSound } from '../../utils/helpers';

function isTypingOrBlockedTarget(target) {
  if (!target || typeof target !== 'object') return false;
  const tag = String(target.tagName || '').toUpperCase();
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'CANVAS') return true;
  if (target.isContentEditable) return true;
  if (typeof target.closest === 'function') {
    if (target.closest('[data-drawing-board="true"], [contenteditable="true"], canvas')) return true;
  }
  return false;
}

function hasOpenModalOrDialog() {
  if (typeof document === 'undefined') return false;
  return Boolean(document.querySelector('dialog[open], [role="dialog"]'));
}

/**
 * Thanh chuyển câu dùng chung cho mọi trò chơi có câu hỏi (Phần 2):
 * - Nút "Câu trước" | nút giữa "Câu X/Y" mở danh sách ô vuông | nút "Câu tiếp"
 * - Nút "Làm lại câu này" khi câu hiện tại đã nộp
 * - Phím mũi tên trái/phải trên máy tính khi không ở ô nhập / bảng vẽ / hộp thoại
 */
export default function ThanhCau({
  index = 0,
  total = 0,
  statuses = [],
  onChangeIndex,
  canRedo = false,
  onRedo = null,
  soundEnabled = true,
  disabledKeyboard = false,
  className = '',
}) {
  const [listOpen, setListOpen] = useState(false);
  const [filterMode, setFilterMode] = useState('all'); // 'all' | 'sai' | 'chua'

  const safeTotal = Math.max(0, Number(total) || 0);
  const safeIndex = safeTotal > 0 ? Math.min(Math.max(0, Number(index) || 0), safeTotal - 1) : 0;

  const canPrev = safeIndex > 0;
  const canNext = safeIndex < safeTotal - 1;

  const goTo = (nextIdx) => {
    if (typeof onChangeIndex !== 'function') return;
    if (nextIdx < 0 || nextIdx >= safeTotal) return;
    onChangeIndex(nextIdx);
    playSound('click', soundEnabled);
  };

  // Phím mũi tên trái/phải chuyển câu trên máy tính; Esc đóng danh sách câu
  useEffect(() => {
    if (typeof window === 'undefined' || safeTotal <= 1) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && listOpen) {
        e.preventDefault();
        setListOpen(false);
        return;
      }
      if (disabledKeyboard || listOpen) return;
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      if (isTypingOrBlockedTarget(e.target) || isTypingOrBlockedTarget(document.activeElement)) return;
      if (hasOpenModalOrDialog()) return;

      if (e.key === 'ArrowLeft' && canPrev) {
        e.preventDefault();
        onChangeIndex?.(safeIndex - 1);
      } else if (e.key === 'ArrowRight' && canNext) {
        e.preventDefault();
        onChangeIndex?.(safeIndex + 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [safeTotal, safeIndex, canPrev, canNext, listOpen, disabledKeyboard, onChangeIndex]);

  const counts = useMemo(() => {
    let dung = 0;
    let sai = 0;
    let chua = 0;
    for (let i = 0; i < safeTotal; i += 1) {
      const st = statuses[i];
      if (st === 'dung') dung += 1;
      else if (st === 'sai') sai += 1;
      else chua += 1;
    }
    return { all: safeTotal, dung, sai, chua };
  }, [statuses, safeTotal]);

  const visibleIndices = useMemo(() => {
    const out = [];
    for (let i = 0; i < safeTotal; i += 1) {
      const st = statuses[i] || null;
      if (filterMode === 'all') out.push(i);
      else if (filterMode === 'sai' && st === 'sai') out.push(i);
      else if (filterMode === 'chua' && !st) out.push(i);
    }
    return out;
  }, [statuses, safeTotal, filterMode]);

  if (safeTotal <= 0) return null;

  return (
    <>
      <div
        data-testid="thanh-cau"
        className={`flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 ${className}`}
      >
        <div className="flex items-center gap-2 flex-1 sm:flex-initial">
          <button
            type="button"
            data-testid="thanh-cau-prev"
            disabled={!canPrev}
            onClick={() => goTo(safeIndex - 1)}
            className="min-h-[40px] px-3 py-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-[#1B263B] text-xs sm:text-sm font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed transition"
          >
            <ChevronLeft className="w-4 h-4 shrink-0" />
            <span>Câu trước</span>
          </button>

          <button
            type="button"
            data-testid="thanh-cau-list-btn"
            aria-expanded={listOpen}
            aria-haspopup="dialog"
            onClick={() => {
              setListOpen(true);
              playSound('click', soundEnabled);
            }}
            className="min-h-[40px] px-3.5 py-1.5 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 text-[#1B263B] text-xs sm:text-sm font-bold tabular-nums cursor-pointer transition"
          >
            Câu {safeIndex + 1}/{safeTotal}
          </button>

          <button
            type="button"
            data-testid="thanh-cau-next"
            disabled={!canNext}
            onClick={() => goTo(safeIndex + 1)}
            className="min-h-[40px] px-3 py-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-[#1B263B] text-xs sm:text-sm font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed transition"
          >
            <span>Câu tiếp</span>
            <ChevronRight className="w-4 h-4 shrink-0" />
          </button>
        </div>

        {canRedo && typeof onRedo === 'function' && (
          <button
            type="button"
            data-testid="thanh-cau-redo"
            onClick={() => {
              onRedo();
              playSound('click', soundEnabled);
            }}
            className="min-h-[40px] px-3 py-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-[#1B263B] text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer transition"
          >
            <RotateCcw className="w-3.5 h-3.5 shrink-0" />
            <span>Làm lại câu này</span>
          </button>
        )}
      </div>

      {listOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-end sm:items-center justify-center sm:p-4"
          onClick={() => setListOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Danh sách câu hỏi"
            data-testid="thanh-cau-drawer"
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full sm:max-w-lg max-h-[75vh] sm:max-h-[80vh] rounded-t-2xl sm:rounded-2xl border border-slate-200 shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Thanh đầu cố định, không bị che khi cuộn */}
            <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between gap-2 shrink-0 bg-white">
              <div>
                <div className="text-sm font-bold text-[#1B263B]">Danh sách câu hỏi</div>
                <div className="text-xs text-slate-600">
                  Đúng: {counts.dung} · Sai: {counts.sai} · Chưa làm: {counts.chua}
                </div>
              </div>
              <button
                type="button"
                data-testid="thanh-cau-drawer-close"
                aria-label="Đóng danh sách câu"
                onClick={() => setListOpen(false)}
                className="min-w-[40px] min-h-[40px] rounded-xl bg-slate-100 hover:bg-slate-200 text-[#1B263B] flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Ba nút lọc: Tất cả, Câu sai, Chưa làm */}
            <div className="px-4 py-2.5 border-b border-slate-100 flex flex-wrap items-center gap-1.5 shrink-0 bg-slate-50">
              {[
                { id: 'all', label: `Tất cả (${counts.all})` },
                { id: 'sai', label: `Câu sai (${counts.sai})` },
                { id: 'chua', label: `Chưa làm (${counts.chua})` },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  data-testid={`thanh-cau-filter-${tab.id}`}
                  onClick={() => setFilterMode(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer transition ${
                    filterMode === tab.id
                      ? 'bg-[#1B263B] text-white border-[#1B263B]'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Lưới ô vuông số câu, cuộn bên trong */}
            <div className="p-4 overflow-y-auto flex-1">
              {visibleIndices.length === 0 ? (
                <div
                  data-testid="thanh-cau-empty-filter"
                  className="py-8 text-center text-sm font-semibold text-slate-500"
                >
                  Không có câu nào trong mục này.
                </div>
              ) : (
                <div className="grid grid-cols-6 sm:grid-cols-8 gap-2">
                  {visibleIndices.map((i) => {
                    const st = statuses[i] || null;
                    const isCurrent = i === safeIndex;
                    const statusLabel =
                      st === 'dung' ? 'làm đúng' : st === 'sai' ? 'làm sai' : 'chưa làm';
                    const colorCls =
                      st === 'dung'
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                        : st === 'sai'
                          ? 'border-red-500 bg-red-50 text-red-700'
                          : 'border-slate-300 bg-white text-[#1B263B]';
                    const activeRingCls = isCurrent
                      ? 'border-[#E84A27] ring-2 ring-[#E84A27]'
                      : '';
                    return (
                      <button
                        key={i}
                        type="button"
                        data-testid={`thanh-cau-item-${i}`}
                        data-status={st || 'chua'}
                        aria-label={`Câu ${i + 1}, ${statusLabel}`}
                        aria-current={isCurrent ? 'step' : undefined}
                        onClick={() => {
                          goTo(i);
                          setListOpen(false);
                        }}
                        className={`h-10 rounded-lg border-2 font-bold text-sm tabular-nums flex items-center justify-center cursor-pointer transition ${colorCls} ${activeRingCls}`}
                      >
                        {i + 1}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
