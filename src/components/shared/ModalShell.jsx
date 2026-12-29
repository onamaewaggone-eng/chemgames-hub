import React, { useEffect, useId, useRef } from 'react';
import { X } from '../Icons';

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

export function getFocusableElements(container) {
  if (!container || typeof container.querySelectorAll !== 'function') return [];
  return Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR)).filter(
    (el) => el.offsetParent !== null || el === document.activeElement,
  );
}

/**
 * Hook quản lý khả năng tiếp cận (A11y) chuẩn cho Dialog:
 * - Khóa cuộn nền document.body.style.overflow = 'hidden'
 * - Hỗ trợ đóng bằng phím Escape
 * - Focus trap giữ phím Tab / Shift+Tab nằm trong modal và phục hồi focus khi đóng
 */
export function useAccessibleModal({ open, onClose, containerRef, disableEscape = false }) {
  useEffect(() => {
    if (!open || typeof document === 'undefined') return undefined;

    const previousFocused = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const timerId = window.setTimeout(() => {
      const panel = containerRef?.current;
      if (!panel) return;
      const focusables = getFocusableElements(panel);
      if (focusables.length > 0) {
        focusables[0].focus();
      } else {
        panel.focus();
      }
    }, 0);

    const handleKeyDown = (e) => {
      if (document.querySelector('dialog.lk-bang[open]')) return;
      if (e.key === 'Escape') {
        if (disableEscape) return;
        e.preventDefault();
        onClose?.();
        return;
      }
      if (e.key !== 'Tab') return;

      const panel = containerRef?.current;
      if (!panel) return;
      const focusables = getFocusableElements(panel);
      if (focusables.length === 0) {
        e.preventDefault();
        panel.focus();
        return;
      }

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const current = document.activeElement;

      if (!panel.contains(current)) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
        return;
      }

      if (e.shiftKey && (current === first || current === panel)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && current === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(timerId);
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
      if (previousFocused && typeof previousFocused.focus === 'function' && document.contains(previousFocused)) {
        previousFocused.focus();
      }
    };
  }, [open, onClose, containerRef, disableEscape]);
}

export default function ModalShell({
  open,
  onClose,
  title,
  subtitle = null,
  headerActions = null,
  maxWidthClass = 'max-w-3xl',
  containerClassName = '',
  testId = 'accessible-modal',
  fullscreen = false,
  disableEscape = false,
  zIndexClass = 'z-[60]',
  children,
}) {
  const panelRef = useRef(null);
  const titleId = useId();

  useAccessibleModal({ open, onClose, containerRef: panelRef, disableEscape: disableEscape || fullscreen });

  if (!open) return null;

  return (
    <div
      className={`no-print fixed inset-0 ${zIndexClass} ${
        fullscreen
          ? 'bg-[#F4F6F9] flex flex-col p-0'
          : 'bg-slate-900/65 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-5'
      }`}
      onClick={fullscreen ? undefined : onClose}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        data-testid={testId}
        data-fullscreen={fullscreen ? 'true' : 'false'}
        onClick={(e) => e.stopPropagation()}
        className={
          fullscreen
            ? `khung-tmh-overlay bg-[#F4F6F9] rounded-none border-0 shadow-none w-full h-full max-w-none max-h-none flex flex-col overflow-hidden outline-none ${containerClassName}`
            : `bg-white rounded-3xl border border-slate-200 shadow-2xl w-full ${maxWidthClass} max-h-[90vh] flex flex-col overflow-hidden outline-none ${containerClassName}`
        }
      >
        {!fullscreen && (
          <div className="px-4 sm:px-5 py-3.5 bg-[#1B263B] text-white flex items-start justify-between gap-2 shrink-0">
            <div className="min-w-0 flex-1 pr-1">
              <h2 id={titleId} className="text-sm sm:text-base font-extrabold leading-snug break-words">
                {title}
              </h2>
              {subtitle && (
                <div className="text-[12px] text-slate-300 font-semibold leading-snug break-words mt-0.5">{subtitle}</div>
              )}
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {headerActions}
              <button
                type="button"
                onClick={onClose}
                aria-label="Đóng hộp thoại"
                title="Đóng (Esc)"
                data-testid={`${testId}-close`}
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-white/15 hover:bg-red-500 text-white cursor-pointer transition shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}
        {fullscreen && (
          <h2 id={titleId} className="sr-only">
            {title}
          </h2>
        )}
        {children}
      </div>
    </div>
  );
}
