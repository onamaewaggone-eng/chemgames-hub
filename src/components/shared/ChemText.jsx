import React from 'react';

/**
 * Biểu thức chính quy nhận diện các ký hiệu hóa học cần hiển thị chỉ số dưới:
 * Δ_fH / ΔfH, Δ_rH / ΔrH, E_a / Ea, E_b / Eb, C_M, V_m, N_A, orbital p_x/p_y/p_z,
 * và mọi ký hiệu dạng X_abc (M_Fe, M_NaCl, n_H₂, m_dd, m_nước, V_dd, K_c...).
 * Không khớp các mã snake_case nhiều chữ cái trước dấu gạch dưới (như mole_8_01, g8_conc).
 * Không sửa dữ liệu gốc, chỉ xử lý khi hiển thị.
 */
const RAW_CHEM_SYMBOL_RE = /(Δ_?fH|Δ_?rH|\bE_?a\b|\bE_?b\b|hệ_số|(?<![A-Za-z0-9_])[1-7]?p_[xyz](?![\p{L}\p{N}_])|(?<![A-Za-z0-9_])[A-Za-zΔ]_(?:(?!\p{Lm})[\p{L}\d₀-₉⁺⁻↓↑])+(?:_(?:(?!\p{Lm})[\p{L}\d₀-₉⁺⁻↓↑])+)*)/gu;

const SYMBOL_PARTS = {
  'Δ_fH': ['Δ', 'f', 'H'],
  'ΔfH': ['Δ', 'f', 'H'],
  'Δ_rH': ['Δ', 'r', 'H'],
  'ΔrH': ['Δ', 'r', 'H'],
  'E_a': ['E', 'a', ''],
  'Ea': ['E', 'a', ''],
  'E_b': ['E', 'b', ''],
  'Eb': ['E', 'b', ''],
};

/**
 * Trả về mảng React nodes có <sub> cho các ký hiệu hóa học và chỉ số dưới dạng X_abc.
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
    if (part === 'hệ_số') {
      return 'hệ số';
    }
    const genMatch = part && part.match(/^([1-7]?p|[A-Za-zΔ])_((?:(?!\p{Lm})[\p{L}\d₀-₉⁺⁻↓↑_])+)$/u);
    if (genMatch) {
      const subText = genMatch[2].replace(/_/g, ' ');
      return (
        <React.Fragment key={idx}>
          {genMatch[1]}
          <sub className="text-[0.75em] leading-none align-baseline relative top-[0.22em]">{subText}</sub>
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
