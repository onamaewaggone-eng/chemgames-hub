import React from 'react';

/**
 * Biểu thức chính quy nhận diện các ký hiệu hóa học cần hiển thị chỉ số dưới:
 * Δ_fH / ΔfH, Δ_rH / ΔrH, E_a / Ea, E_b / Eb, C_M, V_m, N_A và orbital p_x, p_y, p_z (vd: 2p_z, 3p_x).
 * Không sửa dữ liệu gốc, chỉ xử lý khi hiển thị.
 */
const RAW_CHEM_SYMBOL_RE = /(Δ_?fH|Δ_?rH|\bE_?a\b|\bE_?b\b|\bC_M\b|\bV_m\b|\bN_A\b|(?<![\p{L}\p{N}])C_[AB](?![A-Za-z0-9])|(?<![\p{L}\p{N}])[1-7]?p_[xyz](?![\p{L}\p{N}]))/gu;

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
  'C_A': ['C', 'A', ''],
  'C_B': ['C', 'B', ''],
  'V_m': ['V', 'm', ''],
  'N_A': ['N', 'A', ''],
};

/**
 * Trả về mảng React nodes có <sub> cho các ký hiệu hóa học và orbital p_x, p_y, p_z.
 * Dùng cùng font với văn bản xung quanh.
 */
export function formatChemText(text) {
  if (text === null || text === undefined) return '';
  const str = String(text);
  RAW_CHEM_SYMBOL_RE.lastIndex = 0;
  if (!RAW_CHEM_SYMBOL_RE.test(str)) return str;
  RAW_CHEM_SYMBOL_RE.lastIndex = 0;

  const chunks = str.split(RAW_CHEM_SYMBOL_RE);
  return chunks.map((part, idx) => {
    const spec = SYMBOL_PARTS[part];
    if (spec) {
      const [prefix, sub, suffix] = spec;
      return (
        <React.Fragment key={idx}>
          {prefix}
          <sub className="text-[0.75em] leading-none align-baseline relative top-[0.22em]">{sub}</sub>
          {suffix}
        </React.Fragment>
      );
    }
    const orbMatch = part && part.match(/^([1-7]?p)_([xyz])$/);
    if (orbMatch) {
      return (
        <React.Fragment key={idx}>
          {orbMatch[1]}
          <sub className="text-[0.75em] leading-none align-baseline relative top-[0.22em]">{orbMatch[2]}</sub>
        </React.Fragment>
      );
    }
    return part;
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
