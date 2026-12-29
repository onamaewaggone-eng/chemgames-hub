import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ChevronDown, CheckCircle2, XCircle, AlertTriangle, BookOpen } from '../Icons';
import ChemText from './ChemText';

const BUTTON_VARIANTS = {
  primary: 'bg-[#C93C1B] text-white border border-[#C93C1B] hover:bg-[#AE3215] shadow-xs',
  secondary: 'bg-white text-[#1B263B] border border-slate-300 hover:bg-slate-50',
  navy: 'bg-[#1B263B] text-white border border-[#1B263B] hover:bg-slate-800 shadow-xs',
  ghost: 'bg-transparent text-[#475569] border border-transparent hover:bg-slate-100 hover:text-[#1B263B]',
  amber: 'bg-[#FFFBEB] text-[#92400E] border border-amber-300 hover:bg-amber-100',
  theory: 'bg-[#EFF6FF] text-[#1D4ED8] border border-blue-200 hover:bg-blue-100',
};

const BUTTON_SIZES = {
  sm: 'min-h-[38px] px-3 py-1.5 text-[14px]',
  md: 'min-h-[44px] px-4 py-2 text-[15px] sm:text-[16px]',
  lg: 'min-h-[46px] px-5 py-2.5 text-[16px]',
};

export function Button({
  variant = 'secondary',
  size = 'sm',
  type = 'button',
  leftIcon = null,
  rightIcon = null,
  className = '',
  disabled = false,
  onClick,
  children,
  ...rest
}) {
  const variantCls = BUTTON_VARIANTS[variant] || BUTTON_VARIANTS.secondary;
  const sizeCls = BUTTON_SIZES[size] || BUTTON_SIZES.sm;
  return (
    <button
      type={type || 'button'}
      disabled={Boolean(disabled)}
      onClick={onClick}
      className={`inline-flex items-center justify-center gap-1.5 rounded-xl font-semibold transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${variantCls} ${sizeCls} ${className}`}
      {...rest}
    >
      {leftIcon}
      {children}
      {rightIcon}
    </button>
  );
}

const CHIP_TONES = {
  neutral: 'bg-slate-100 text-[#475569] border-slate-200',
  navy: 'bg-[#1B263B] text-white border-[#1B263B]',
  ok: 'bg-[#ECFDF5] text-[#047857] border-emerald-200',
  bad: 'bg-[#FEF2F2] text-[#B91C1C] border-red-200',
  hint: 'bg-[#FFFBEB] text-[#92400E] border-amber-200',
  theory: 'bg-[#EFF6FF] text-[#1D4ED8] border-blue-200',
};

export function Chip({
  tone = 'neutral',
  icon = null,
  className = '',
  children,
  ...rest
}) {
  const toneCls = CHIP_TONES[tone] || CHIP_TONES.neutral;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold ${toneCls} ${className}`}
      {...rest}
    >
      {icon}
      {children}
    </span>
  );
}

const CARD_PADDINGS = {
  none: '',
  sm: 'p-3',
  md: 'p-4',
  lg: 'p-5',
};

export function Card({
  as: Component = 'div',
  padding = 'md',
  className = '',
  children,
  ...rest
}) {
  const padCls = CARD_PADDINGS[padding] ?? CARD_PADDINGS.md;
  return (
    <Component
      className={`bg-white rounded-2xl border border-slate-200 shadow-xs ${padCls} ${className}`}
      {...rest}
    >
      {children}
    </Component>
  );
}

export function Tabs({
  items = [],
  value,
  onChange,
  tone = 'light',
  size = 'sm',
  className = '',
  ...rest
}) {
  const isDarkSurface = tone === 'onDark';
  const wrapCls = isDarkSurface
    ? 'bg-white/10 border border-white/15'
    : 'bg-slate-100 border border-slate-200';
  const sizeCls = size === 'md' ? 'px-3.5 py-2 text-sm' : 'px-3 py-1.5 text-xs';

  return (
    <div
      role="tablist"
      className={`inline-flex flex-wrap items-center gap-1 rounded-xl p-1 ${wrapCls} ${className}`}
      {...rest}
    >
      {items.map((item) => {
        const active = item.id === value;
        const itemCls = isDarkSurface
          ? active
            ? 'bg-white text-[#1B263B] font-bold shadow-xs'
            : 'text-slate-200 hover:text-white hover:bg-white/10 font-semibold'
          : active
          ? 'bg-[#1B263B] text-white font-bold shadow-xs'
          : 'text-slate-700 hover:text-[#1B263B] hover:bg-white/70 font-semibold';

        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={active}
            aria-label={item.ariaLabel}
            title={item.title}
            data-testid={item.testId}
            disabled={item.disabled}
            onClick={() => !item.disabled && onChange?.(item.id)}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg transition cursor-pointer disabled:opacity-50 ${sizeCls} ${itemCls} ${item.className || ''}`}
          >
            {item.icon}
            <span>{item.label}</span>
            {item.badge !== undefined && item.badge !== null && (
              <span
                className={`rounded-md px-1.5 py-0.5 text-xs font-semibold font-mono tabular-nums ${
                  isDarkSurface
                    ? active
                      ? 'bg-slate-100 text-[#1B263B]'
                      : 'bg-white/15 text-white'
                    : active
                    ? 'bg-white/20 text-white'
                    : 'bg-slate-200/80 text-slate-700'
                }`}
              >
                {item.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function Menu({
  label,
  icon = null,
  badge = null,
  align = 'right',
  variant = 'secondary',
  size = 'sm',
  open: controlledOpen,
  onOpenChange,
  buttonTestId,
  menuTestId,
  panelClassName = '',
  className = '',
  children,
}) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : uncontrolledOpen;

  const setOpen = useCallback(
    (nextVal) => {
      const resolved = typeof nextVal === 'function' ? nextVal(open) : nextVal;
      if (!isControlled) {
        setUncontrolledOpen(resolved);
      }
      onOpenChange?.(resolved);
    },
    [isControlled, open, onOpenChange],
  );

  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const [mobilePanelStyle, setMobilePanelStyle] = useState(null);

  useEffect(() => {
    if (!open) {
      setMobilePanelStyle(null);
      return undefined;
    }
    const updatePosition = () => {
      if (typeof window === 'undefined' || !triggerRef.current) return;
      const vw = window.innerWidth || 1024;
      const vh = window.innerHeight || 768;
      if (vw < 640) {
        const rect = triggerRef.current.getBoundingClientRect();
        const top = Math.max(12, Math.min(Math.round(rect.bottom + 6), vh - 140));
        const maxHeight = Math.max(160, vh - top - 12);
        setMobilePanelStyle({
          position: 'fixed',
          left: '12px',
          right: '12px',
          top: `${top}px`,
          width: 'auto',
          minWidth: 0,
          maxWidth: 'calc(100vw - 24px)',
          maxHeight: `${maxHeight}px`,
          overflowY: 'auto',
          zIndex: 60,
        });
      } else {
        setMobilePanelStyle(null);
      }
    };
    updatePosition();
    const onPointerDown = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, setOpen]);

  const variantCls = BUTTON_VARIANTS[variant] || BUTTON_VARIANTS.secondary;
  const sizeCls = BUTTON_SIZES[size] || BUTTON_SIZES.sm;
  const alignCls = align === 'left' ? 'left-0' : 'right-0';

  return (
    <div ref={rootRef} className={`relative inline-block ${className}`}>
      <button
        ref={triggerRef}
        type="button"
        data-testid={buttonTestId}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={`inline-flex items-center justify-center gap-1.5 rounded-xl font-semibold transition cursor-pointer ${variantCls} ${sizeCls}`}
      >
        {icon}
        <span>{label}</span>
        {badge}
        <ChevronDown className={`w-3.5 h-3.5 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      <div
        role="menu"
        data-testid={menuTestId}
        hidden={!open}
        style={open && mobilePanelStyle ? mobilePanelStyle : undefined}
        className={
          open
            ? mobilePanelStyle
              ? `rounded-2xl bg-white border border-slate-200 shadow-lg p-2.5 space-y-1 ${panelClassName.replace(/\bw-\S+|\bmin-w-\S+/g, '')}`
              : `absolute ${alignCls} top-full mt-1.5 z-50 min-w-60 max-h-[80vh] overflow-y-auto rounded-2xl bg-white border border-slate-200 shadow-lg p-2 space-y-1 ${panelClassName}`
            : 'hidden'
        }
      >
        {typeof children === 'function' ? children({ close: () => setOpen(false), open }) : children}
      </div>
    </div>
  );
}

/**
 * Thẻ câu hỏi chuẩn chung cho các trò chơi: câu hỏi 20/18px (600, giãn dòng 1.5),
 * tự động định dạng chỉ số dưới cho Δ_fH, E_a, E_b, C_M, V_m khi hiển thị.
 */
export function QuestionCard({
  question,
  header = null,
  className = '',
  children,
  ...rest
}) {
  return (
    <Card padding="lg" className={`space-y-4 ${className}`} {...rest}>
      {header}
      {question !== undefined && question !== null && (
        <h3 className="chem-question-text bg-slate-50 border border-slate-200/80 rounded-2xl p-4">
          {typeof question === 'string' ? <ChemText text={question} /> : question}
        </h3>
      )}
      {children}
    </Card>
  );
}

/**
 * Ô đáp án chuẩn chung: chữ 17/16px (500), cao >=44px, trạng thái chọn #1B263B,
 * Đúng #047857/#ECFDF5, Sai #B91C1C/#FEF2F2.
 */
export function OptionButton({
  letter,
  label,
  children,
  selected = false,
  state = 'default', // 'default' | 'correct' | 'wrong' | 'muted'
  disabled = false,
  onClick,
  className = '',
  testId,
  ...rest
}) {
  let boxCls = 'bg-white border-slate-200 hover:border-[#1B263B] text-[#1B263B]';
  let badgeCls = 'bg-[#1B263B] text-white';

  if (state === 'correct') {
    boxCls = 'bg-[#ECFDF5] border-[#047857] text-[#047857]';
    badgeCls = 'bg-[#047857] text-white';
  } else if (state === 'wrong') {
    boxCls = 'bg-[#FEF2F2] border-[#B91C1C] text-[#B91C1C]';
    badgeCls = 'bg-[#B91C1C] text-white';
  } else if (state === 'muted') {
    boxCls = 'bg-slate-50 border-slate-200 text-[#475569] opacity-70';
    badgeCls = 'bg-slate-300 text-[#1B263B]';
  } else if (selected) {
    boxCls = 'bg-[#1B263B]/5 border-[#1B263B] text-[#1B263B] ring-2 ring-[#1B263B]/15';
    badgeCls = 'bg-[#1B263B] text-white';
  }

  return (
    <button
      type="button"
      data-testid={testId}
      disabled={disabled}
      onClick={onClick}
      className={`min-h-[48px] text-left p-3.5 rounded-2xl border-2 transition cursor-pointer flex items-start gap-3 disabled:cursor-default ${boxCls} ${className}`}
      {...rest}
    >
      {letter !== undefined && letter !== null && (
        <span className={`w-7 h-7 rounded-lg text-[13px] font-bold flex items-center justify-center shrink-0 ${badgeCls}`}>
          {letter}
        </span>
      )}
      <span className="chem-option-text flex-1 pt-[2px]">
        {label !== undefined && label !== null
          ? (typeof label === 'string' ? <ChemText text={label} /> : label)
          : (typeof children === 'string' ? <ChemText text={children} /> : children)}
      </span>
    </button>
  );
}

/**
 * Khung phản hồi Đúng / Sai / Gợi ý / Lý thuyết thống nhất màu sắc, biểu tượng và cỡ chữ 16px (max 75ch).
 */
export function FeedbackBanner({
  tone, // 'ok' | 'bad' | 'hint' | 'theory'
  type,
  title,
  children,
  className = '',
  testId,
  ...rest
}) {
  const resolvedTone = tone || (type === 'wrong' ? 'bad' : type === 'correct' ? 'ok' : type || 'ok');
  const styles = {
    ok: {
      wrap: 'bg-emerald-50 border-emerald-200 text-[#047857]',
      icon: <CheckCircle2 className="w-5 h-5 text-[#047857] shrink-0 mt-0.5" />,
      defaultTitle: 'Đúng',
    },
    bad: {
      wrap: 'bg-red-50 border-red-200 text-[#B91C1C]',
      icon: <XCircle className="w-5 h-5 text-[#B91C1C] shrink-0 mt-0.5" />,
      defaultTitle: 'Sai',
    },
    hint: {
      wrap: 'bg-amber-50 border-amber-200 text-[#92400E]',
      icon: <AlertTriangle className="w-5 h-5 text-[#92400E] shrink-0 mt-0.5" />,
      defaultTitle: 'Lưu ý',
    },
    theory: {
      wrap: 'bg-blue-50 border-blue-200 text-[#1D4ED8]',
      icon: <BookOpen className="w-5 h-5 text-[#1D4ED8] shrink-0 mt-0.5" />,
      defaultTitle: 'Lý thuyết',
    },
  }[resolvedTone] || {
    wrap: 'bg-emerald-50 border-emerald-200 text-[#047857]',
    icon: <CheckCircle2 className="w-5 h-5 text-[#047857] shrink-0 mt-0.5" />,
    defaultTitle: 'Đúng',
  };

  return (
    <div
      data-testid={testId}
      className={`rounded-2xl border p-4 flex items-start gap-2.5 ${styles.wrap} ${className}`}
      {...rest}
    >
      {styles.icon}
      <div className="chem-explanation-text flex-1 space-y-1.5">
        {title !== null && (
          <div className="font-bold">
            {typeof title === 'string' ? <ChemText text={title} /> : (title || styles.defaultTitle)}
          </div>
        )}
        {children}
      </div>
    </div>
  );
}

export function HintBox({ title = 'Gợi ý', children, className = '', testId }) {
  return (
    <FeedbackBanner tone="hint" title={title} className={className} testId={testId}>
      {children}
    </FeedbackBanner>
  );
}

export function TheoryBox({ title = 'Lý thuyết', children, className = '', testId }) {
  return (
    <FeedbackBanner tone="theory" title={title} className={className} testId={testId}>
      {children}
    </FeedbackBanner>
  );
}
