import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ChevronDown } from '../Icons';

const BUTTON_VARIANTS = {
  primary: 'bg-[#E84A27] text-white border border-[#E84A27] hover:bg-[#d13f1e] shadow-xs',
  secondary: 'bg-white text-[#1B263B] border border-slate-200 hover:bg-slate-50',
  navy: 'bg-[#1B263B] text-white border border-[#1B263B] hover:bg-slate-800 shadow-xs',
  ghost: 'bg-transparent text-slate-700 border border-transparent hover:bg-slate-100',
  amber: 'bg-amber-50 text-amber-900 border border-amber-300 hover:bg-amber-100',
};

const BUTTON_SIZES = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-3.5 py-2 text-sm',
  lg: 'px-4 py-2.5 text-base',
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
  neutral: 'bg-slate-100 text-slate-700 border-slate-200',
  navy: 'bg-[#1B263B] text-white border-[#1B263B]',
  ok: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  bad: 'bg-red-50 text-red-800 border-red-200',
  hint: 'bg-amber-50 text-amber-900 border-amber-200',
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

  useEffect(() => {
    if (!open) return undefined;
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
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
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
        className={
          open
            ? `absolute ${alignCls} top-full mt-1.5 z-50 min-w-60 rounded-2xl bg-white border border-slate-200 shadow-lg p-2 space-y-1 ${panelClassName}`
            : 'hidden'
        }
      >
        {typeof children === 'function' ? children({ close: () => setOpen(false), open }) : children}
      </div>
    </div>
  );
}
