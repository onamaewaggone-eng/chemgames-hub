import React from 'react';
import { tachNT, veNT, chuNT } from '../../data/kho/kiHieuNT';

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

function formatChemSymbolsOnly(str, keyPrefix = '') {
  RAW_CHEM_SYMBOL_RE.lastIndex = 0;
  if (!RAW_CHEM_SYMBOL_RE.test(str)) return str;
  RAW_CHEM_SYMBOL_RE.lastIndex = 0;

  const chunks = str.split(RAW_CHEM_SYMBOL_RE);
  return chunks.map((part, idx) => {
    const k = keyPrefix ? `${keyPrefix}-${idx}` : idx;
    const spec = SYMBOL_PARTS[part];
    if (spec) {
      const [prefix, sub, suffix] = spec;
      return (
        <React.Fragment key={k}>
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
        <React.Fragment key={k}>
          {genMatch[1]}
          <sub className="text-[0.75em] leading-none align-baseline relative top-[0.22em]">{subText}</sub>
        </React.Fragment>
      );
    }
    return part;
  });
}

/**
 * Trả về mảng React nodes có <sub> cho các ký hiệu hóa học, chỉ số dưới dạng X_abc
 * và kí hiệu nguyên tử xếp thẳng cột A trên Z (qua tachNT / veNT).
 * Khi keepInlineIsotope = true (dùng cho ô chọn câu): giữ nguyên ²³₁₁Na dạng dòng và bỏ dấu ⟦ ⟧.
 */
export function formatChemText(text, { keepInlineIsotope = false } = {}) {
  if (text === null || text === undefined) return '';
  const str = String(text);
  if (keepInlineIsotope) {
    return formatChemSymbolsOnly(chuNT(str));
  }
  const parts = tachNT(str);
  if (parts.length === 1 && typeof parts[0] === 'string') {
    return formatChemSymbolsOnly(parts[0]);
  }
  return parts.map((part, idx) => {
    if (typeof part === 'string') {
      return <React.Fragment key={`t-${idx}`}>{formatChemSymbolsOnly(part, `t${idx}`)}</React.Fragment>;
    }
    return <span key={`nt-${idx}`} dangerouslySetInnerHTML={{ __html: veNT(part) }} />;
  });
}

export default function ChemText({
  text,
  children,
  className = '',
  as: Component = React.Fragment,
  keepInlineIsotope = false,
}) {
  const raw = text !== undefined ? text : children;
  const formatted =
    typeof raw === 'string' || typeof raw === 'number'
      ? formatChemText(raw, { keepInlineIsotope })
      : raw;
  if (Component === React.Fragment) {
    return <>{formatted}</>;
  }
  return <Component className={className}>{formatted}</Component>;
}
