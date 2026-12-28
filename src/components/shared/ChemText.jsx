import React from 'react';

/**
 * Biểu thức chính quy nhận diện các ký hiệu hóa học cần hiển thị chỉ số dưới:
 * Δ_fH / ΔfH, Δ_rH / ΔrH, E_a / Ea, E_b / Eb, C_M, V_m (không sửa dữ liệu gốc, chỉ xử lý khi hiển thị).
 */
const RAW_CHEM_SYMBOL_RE = /(Δ_?fH|Δ_?rH|\bE_?a\b|\bE_?b\b|\bC_M\b|\bV_m\b|\bN_A\b)/g;

const SYMBOL_PARTS = {
  'Δ_fH': ['Δ', 'f', 'H'],
  'ΔfH': ['Δ', 'f', 'H'],
  'Δ_rH': ['Δ', 'r', 'H'],
  'ΔrH': ['Δ', 'r', 'H'],
  'E_a': ['E', 'a', ''],
  'Ea': ['E', 'a', ''],
  'E_b': ['E', 'b', ''],
  'Eb': ['E', 'b', ''],
  'C_M': ['C', 'M', ''],
  'V_m': ['V', 'm', ''],
  'N_A': ['N', 'A', ''],
};

/**
 * Trả về mảng React nodes có <sub> cho các ký hiệu Δ_fH, Δ_rH, E_a, E_b, C_M, V_m.
 * Dùng cùng font với văn bản xung quanh.
 */
export function formatChemText(text) {
  if (text === null || text === undefined) return '';
  const str = String(text);
  if (!RAW_CHEM_SYMBOL_RE.test(str)) return str;
  RAW_CHEM_SYMBOL_RE.lastIndex = 0;

  const chunks = str.split(RAW_CHEM_SYMBOL_RE);
  return chunks.map((part, idx) => {
    const spec = SYMBOL_PARTS[part];
    if (!spec) return part;
    const [prefix, sub, suffix] = spec;
    return (
      <React.Fragment key={idx}>
        {prefix}
        <sub className="text-[0.75em] leading-none align-baseline relative top-[0.22em]">{sub}</sub>
        {suffix}
      </React.Fragment>
    );
  });
}

export default function ChemText({ text, children, className = '', as: Component = React.Fragment }) {
  const raw = text !== undefined ? text : children;
  const formatted = typeof raw === 'string' || typeof raw === 'number' ? formatChemText(raw) : raw;
  if (Component === React.Fragment) {
    return <>{formatted}</>;
  }
  return <Component className={className}>{formatted}</Component>;
}
