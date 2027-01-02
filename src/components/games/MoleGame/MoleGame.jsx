import React, { useState, useEffect, useMemo, useContext, useRef } from 'react';
import {
  Check, ArrowRight, Eye, HelpCircle, Lightbulb, Filter, CheckCircle2, RotateCcw, Play,
} from '../../Icons';
import { TeacherPanel, EmptyFilterState, GameHUD, QuickGuideCard } from '../../SharedUI';
import { DIFFICULTY_BUCKETS } from '../../CurriculumFilterBar';
import { sortItemsByCurriculum, getLessonOrder } from '../../../data/curriculum';
import { useReportWorksheetItems, useIsStudentView, TeacherSessionContext } from '../../../utils/worksheetContext';
import SandboxModeBar from '../../shared/SandboxModeBar';
import { StudentStickyActionBar } from '../../shared/StudentMinimalUI';
import ThanhCau from '../../shared/ThanhCau';
import ODapSo from '../../shared/ODapSo';
import { useLuuBaiLam } from '../../../utils/luuBaiLam';
import { chamDapSo, docDapSo, hienSo } from '../../../utils/dapSo';
import {
  duocXemDapAn,
  locGoiYChoHocSinh,
  coTheHienBayHayNham,
  lamSachDongGoiY,
  lamSachCongThucBuoc,
} from '../../../utils/xemDapAn';
import ModalShell from '../../shared/ModalShell';
import ChatDuPanel from './ChatDuPanel';
import ChemText from '../../shared/ChemText';
import { Button, OptionButton, FeedbackBanner, HintBox } from '../../shared/UiKit';
import { FEATURES, formatPointsSuffix, formatAlreadyScoredNote } from '../../../config/features';
import { parseFormula } from '../../../utils/chemEngine';
import { veCongThuc } from '../../../data/kho/congThuc';
import { playSound, useGameTimer, getChapterLabel, renderHintSteps } from '../../../utils/helpers';

const CHAT_DU_QUESTION_TO_RX = {
  mole_8_du1: 'h2o2',
  mole_8_du2: 'fes',
  mole_8_du3: 'mgo',
  mole_8_du4: 'zn',
  mole_8_du5: 'al',
  mole_8_du7: 'fes',
  mole_8_du8: 'ch4',
};

/**
 * Chuyển các dòng công thức tính toán cố định trong "Giải từng bước" của MoleGame
 * (ví dụ "n = m / M = 11,2 / 56", "M_Fe = 56 g/mol" hoặc "0,4 : 2") sang cú pháp veCongThuc có phân số ngang
 * và chỉ số dưới đầy đủ cả cụm chữ/số sau dấu gạch dưới (M_Fe, M_NaCl, C_M, n_H₂).
 * Không chuyển các đơn vị dạng g/mol, L/mol, mol/L, g/mL, kJ/mol.
 */
export function renderMoleStepFormulaHtml(rawFormula) {
  const s = String(rawFormula || '').trim();
  if (!s) return '';
  // Bảo vệ đơn vị có dấu / để không biến thành phân số (dùng placeholder không chứa dấu _)
  const unitPlaceholders = [];
  let work = s.replace(/\b(g\/mol|L\/mol|mol\/L|g\/mL|kJ\/mol|kJ\/kg|g\/cm³|J\/\(g·K\)|mol\/\(L·s\)|g\/100 g nước)\b/gi, (m) => {
    const idx = unitPlaceholders.length;
    unitPlaceholders.push(m);
    return `@@U${idx}@@`;
  });
  // Chuyển từ có gạch dưới thuần như hệ_số sang chữ thường; bọc trọn cụm chỉ số sau _ thành _{...}
  work = work.replace(/hệ_số/g, '"hệ số"');
  work = work.replace(/_([^{}\s=+\-×÷*/().,;:<>]+)/gu, (_, sub) => `_{${sub.replace(/_/g, ' ')}}`);
  // Chuyển các phép chia đơn giản dạng "A / B" hoặc "A : B" (có khoảng trắng quanh / hoặc :) thành {A//B}
  work = work.replace(/(\([^()]+\)|[\p{L}\d_{},%.°]+)\s*[/÷:]\s*(\([^()]+\)|[\p{L}\d_{},%.°]+)/gu, (_, num, den) => {
    const cleanNum = num.startsWith('(') && num.endsWith(')') ? num.slice(1, -1) : num;
    const cleanDen = den.startsWith('(') && den.endsWith(')') ? den.slice(1, -1) : den;
    return `{${cleanNum}//${cleanDen}}`;
  });
  // Trả lại chuỗi đơn vị dạng chữ thẳng trong ngoặc kép
  work = work.replace(/@@U(\d+)@@/g, (_, i) => `"${unitPlaceholders[Number(i)]}"`);
  return veCongThuc(work);
}

const PLAY_MODES = [
  { id: 'auto', label: 'Hỗn hợp (theo câu)' },
  { id: 'choice', label: 'Trắc nghiệm nhanh' },
  { id: 'input', label: 'Điền đáp số' },
  { id: 'step', label: 'Giải từng bước' },
];

const DIFFICULTY_META = {
  1: { label: 'Mức 1 · Nhận biết', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  2: { label: 'Mức 2 · Thông hiểu', cls: 'bg-sky-50 text-sky-700 border-sky-200' },
  3: { label: 'Mức 3 · Vận dụng', cls: 'bg-amber-50 text-amber-800 border-amber-200' },
  4: { label: 'Mức 4 · Vận dụng cao', cls: 'bg-orange-50 text-[#C93C1B] border-orange-200' },
  5: { label: 'Mức 5 · Nâng cao', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
};

/**
 * Chuẩn hóa chuỗi số học sinh nhập (đổi dấu phẩy ',' thành dấu chấm '.', xóa khoảng trắng)
 * và trả về số hữu hạn hoặc NaN nếu không hợp lệ.
 */
function parseNumericInput(raw) {
  if (typeof raw !== 'string' && typeof raw !== 'number') return Number.NaN;
  const normalized = String(raw)
    .trim()
    .replace(/\s+/g, '')
    .replace(/,/g, '.');
  if (!normalized || !/^[+-]?(\d+\.?\d*|\.\d+)$/.test(normalized)) {
    return Number.NaN;
  }
  const num = Number(normalized);
  return Number.isFinite(num) ? num : Number.NaN;
}

function formatNumberVN(num) {
  if (typeof num !== 'number' || !Number.isFinite(num)) return String(num ?? '');
  return String(num).replace('.', ',');
}

function approxRatio(a, b, relTol = 0.025) {
  if (!Number.isFinite(a) || !Number.isFinite(b) || Math.abs(b) < 1e-9) return false;
  return Math.abs(a - b) <= Math.abs(b) * relTol;
}

/**
 * Phân tích giá trị sai học sinh nhập/chọn để phát hiện lỗi kinh điển trong Tính toán Hóa học KNTT:
 * 1) Nhầm 22,4 L/mol (đktc cũ) với 24,79 L/mol (đkc mới 25 °C, 1 bar)
 * 2) Quên đổi đơn vị mL ↔ L (sai lệch 1000 lần)
 * 3) Quên nhân/chia hiệu suất H% hoặc áp dụng H% ngược chiều (tính SP nhân H%, tính chất đầu chia H%)
 */
export function detectMoleMisconception(item, userVal, targetExpected = item?.answer, contextText = '') {
  if (!item || !Number.isFinite(userVal) || !Number.isFinite(targetExpected) || targetExpected === 0) {
    return null;
  }
  const fullText = `${item.title || ''} ${item.question || ''} ${contextText || ''}`;
  const isDktcTarget = /đktc/i.test(item.question || '') && /22,4/.test(item.question || '');

  // 1. Kiểm tra lỗi nhầm thể tích mol 22,4 vs 24,79
  const ratio = userVal / targetExpected;
  const mentionsGasVol = /24,79|đkc|thể tích.*khí|khí.*đkc/i.test(fullText) || ['L', 'mol', 'L/mol'].includes(item.unit);
  if (mentionsGasVol && (approxRatio(ratio, 22.4 / 24.79) || approxRatio(ratio, 24.79 / 22.4))) {
    if (isDktcTarget) {
      return 'Bạn vẫn đang dùng 24,79 L/mol cho câu hỏi yêu cầu quy đổi về đktc cũ (0 °C, 1 atm = 22,4 L/mol). Hãy quy về số mol n trước rồi nhân 22,4.';
    }
    return 'Nhầm thể tích mol khí (22,4 vs 24,79 L/mol): Theo GDPT 2018 (SGK KNTT), ở điều kiện chuẩn đkc (25 °C, 1 bar) phải dùng V_m = 24,79 L/mol thay vì 22,4 L/mol cũ.';
  }

  // 2. Kiểm tra lỗi quên đổi mL ↔ L (lệch 1000 lần)
  const mentionsMl = /\bmL\b/i.test(fullText) || ['M', 'mol', 'L', 'g'].includes(item.unit);
  if (mentionsMl && (approxRatio(userVal, targetExpected * 1000) || approxRatio(userVal, targetExpected / 1000))) {
    return 'Lỗi quên đổi đơn vị mL ↔ L (lệch đúng 1000 lần). Nhớ quy đổi 1 L = 1000 mL (lấy số mL chia cho 1000) trước khi tính n = C_M × V hoặc C_M = n / V.';
  }

  // 3. Kiểm tra lỗi hiệu suất H% (quên H% hoặc nhân/chia ngược chiều)
  if (item.unit !== '%' && item.topicId !== 'g11_kc') {
    const yieldMatches = [...fullText.matchAll(/(?:hiệu suất(?:\s+[^0-9]{0,24})?|H[₁₂]?\s*=\s*)(\d+(?:[.,]\d+)?)\s*%/gi)];
    const uniqueYields = Array.from(
      new Set(
        yieldMatches
          .map((m) => Number(m[1].replace(',', '.')))
          .filter((v) => Number.isFinite(v) && v > 0 && v < 100),
      ),
    );
    if (uniqueYields.length >= 1) {
      const hVal = uniqueYields.length === 1 ? uniqueYields[0] : Math.round(uniqueYields.reduce((p, v) => p * (v / 100), 1) * 10000) / 100;
      const hFrac = uniqueYields.reduce((p, v) => p * (v / 100), 1);
      if (hFrac > 0 && hFrac < 1) {
        const hLabel = uniqueYields.length === 1 ? `${hVal}%` : `${hVal}% (tổng hợp)`;
        if (approxRatio(userVal * hFrac, targetExpected)) {
          return `Bạn đang tính kết quả lí thuyết (quên nhân hiệu suất H = ${hLabel}). Khi tính lượng sản phẩm thực tế thu được phải NHÂN với ${hLabel} (× ${String(Number(hFrac.toFixed(4))).replace('.', ',')}).`;
        }
        if (approxRatio(userVal * hFrac * hFrac, targetExpected)) {
          return `Ngược chiều hiệu suất H = ${hLabel}! Bạn đã CHIA cho H thay vì NHÂN khi tính sản phẩm (nhớ quy tắc: tính sản phẩm NHÂN H%, tính chất đầu CHIA H%).`;
        }
        if (approxRatio(userVal / hFrac, targetExpected)) {
          return `Bạn đang quên CHIA cho hiệu suất H = ${hLabel}! Khi tính lượng chất đầu/nguyên liệu cần dùng phải CHIA cho ${hLabel} (/ ${String(Number(hFrac.toFixed(4))).replace('.', ',')}) để bù phần hao hụt.`;
        }
        if (approxRatio(userVal / (hFrac * hFrac), targetExpected)) {
          return `Ngược chiều hiệu suất H = ${hLabel}! Bạn đã NHÂN với H thay vì CHIA khi tính chất đầu cần dùng (nhớ quy tắc: tính sản phẩm NHÂN H%, tính chất đầu CHIA H%).`;
        }
      }
    }
  }

  // 4. Bẫy ngược dấu ΔᵣH°₂₉₈ (theo ΔfH° lấy sp - cđ; theo E_b lấy cđ - sp)
  if (/ΔᵣH°|enthalpy|ΔfH|E_b/i.test(fullText) && Math.abs(userVal + targetExpected) <= Math.max(0.5, Math.abs(targetExpected) * 0.02)) {
    return 'Ngược dấu ΔᵣH°₂₉₈. Quy tắc chuẩn KNTT: theo nhiệt tạo thành ΔfH°₂₉₈ lấy (Sản phẩm − Chất đầu); theo năng lượng liên kết E_b lấy (Chất đầu − Sản phẩm).';
  }

  // 5. Bẫy quên hệ số 2 của H₂SO₄ / Ba(OH)₂ / Ca(OH)₂ khi tính pH / chuẩn độ
  if (/H₂SO₄|Ba\(OH\)₂|Ca\(OH\)₂/i.test(fullText) && /pH|chuẩn độ|H⁺|OH⁻/i.test(fullText)) {
    if (approxRatio(userVal * 2, targetExpected) || approxRatio(userVal / 2, targetExpected)) {
      return 'Quên hệ số 2 phân li H⁺ / OH⁻. Mỗi phân tử H₂SO₄ tạo 2 H⁺ (và Ba(OH)₂ tạo 2 OH⁻) nên cần nhân hệ số 2 khi tính nồng độ ion và chuẩn độ.';
    }
  }

  // 6. Bẫy nhầm pOH thành pH (pH = 14 − pOH)
  if (/pH|pOH|OH⁻/i.test(fullText) && targetExpected > 7 && targetExpected < 14 && approxRatio(userVal + targetExpected, 14, 0.04)) {
    return 'Bạn đang dừng ở giá trị pOH thay vì pH. Trong môi trường kiềm (dư OH⁻), sau khi tính pOH = −lg[OH⁻] phải lấy pH = 14 − pOH.';
  }

  // 7. Bẫy chuẩn độ Fe²⁺ bằng KMnO₄ quên tỉ lệ 5 : 1
  if (/KMnO₄|MnO₄⁻/i.test(fullText) && (approxRatio(userVal * 5, targetExpected) || approxRatio(userVal / 5, targetExpected))) {
    return 'Sai tỉ lệ oxi hóa–khử (5Fe²⁺ + MnO₄⁻ + 8H⁺ → 5Fe³⁺ + Mn²⁺ + 4H₂O). Phải nhân hệ số 5 cho Fe²⁺ vì Mn⁺⁷ nhận 5e còn Fe²⁺ nhường 1e.';
  }

  // 8. Bẫy ester của phenol CH₃COOC₆H₅ (1 : 2 NaOH và sinh H₂O)
  if (/phenyl|CH₃COOC₆H₅/i.test(fullText)) {
    if (approxRatio(userVal - 1.8, targetExpected) || approxRatio(userVal - targetExpected, 1.8, 0.05)) {
      return 'Quên trừ khối lượng nước sinh ra. Ester của phenol phản ứng tỉ lệ 1 : 2 với NaOH tạo 2 muối + 1 H₂O, nên BTKL rắn phải trừ m(H₂O).';
    }
    if (approxRatio(userVal - 4, targetExpected, 0.03) || approxRatio(userVal * 2, targetExpected)) {
      return 'Ester của phenol tác dụng với NaOH theo tỉ lệ mol 1 : 2 (tạo muối RCOONa + C₆H₅ONa + H₂O), KHÔNG phải 1 : 1 như ester alcohol thường.';
    }
  }

  // 9. Bẫy thủy phân saccharose tráng bạc 1:4 Ag, BTKL trừ khí bay ra, độ rượu D = 0,8 g/mL
  if (/saccharose/i.test(fullText) && /Ag|tráng bạc/i.test(fullText) && approxRatio(userVal * 2, targetExpected)) {
    return '1 mol saccharose thủy phân cho ĐỒNG THỜI 1 mol glucose và 1 mol fructose (cả hai đều tráng bạc tạo 2 Ag/mol) ⇒ tổng thu được 4 mol Ag, không phải 2 mol.';
  }
  if (/trừ khí|thoát ra/i.test(fullText) && Math.abs((userVal - targetExpected) - 0.2) < 0.03) {
    return 'Quên trừ khối lượng khí H₂ bay ra khỏi dung dịch. m(dd sau) = m(kim loại) + m(dd ban đầu) − m(H₂↑).';
  }
  if (/độ rượu|0,8\s*g\/mL/i.test(fullText) && approxRatio(userVal * 0.8, targetExpected)) {
    return 'Nhầm thể tích rượu (mL) thành khối lượng (g). Luôn phải nhân với khối lượng riêng D = 0,8 g/mL (m = V·D) trước khi chia 46.';
  }

  return null;
}

/**
 * Lọc bớt phần lộ đáp án trong tiêu đề bước (vd: ", M là Mg" hay "= 0,05 ... O₂ hết") trước khi bước đó được giải đúng.
 */
function formatStepLabelForDisplay(label, isSolved) {
  const raw = String(label || '');
  if (isSolved) return raw;
  // Loại bỏ mệnh đề lộ kết luận sau dấu phẩy (vd: "Khối lượng mol, M là Mg" -> "Khối lượng mol")
  let clean = raw.replace(/,\s*M\s+là\s+[^,;.]+$/i, '');
  // Nếu tiêu đề bước có sẵn phép tính dấu "=" và kết luận "hết" (vd: "So sánh 0,2 : 4 = 0,05 với 0,2 : 5, O₂ hết")
  if (/=/.test(clean) && /hết/i.test(clean)) {
    const prefix = clean.match(/^Bước\s*\d+\s*:\s*/i)?.[0] || '';
    clean = `${prefix}So sánh tỉ lệ số mol để tìm chất hết`;
  }
  return clean.trim();
}

/**
 * Xáo trộn xác định 4 đáp án dựa trên id câu hỏi để đáp án đúng phân bố đều A/B/C/D.
 */
function getShuffledOptions(item) {
  const list = (item.options || []).map((text, origIdx) => ({
    text,
    isCorrect: origIdx === (item.correctIndex ?? 0),
  }));
  let hash = 0;
  for (let i = 0; i < (item.id || '').length; i++) {
    hash = (hash * 31 + item.id.charCodeAt(i)) >>> 0;
  }
  for (let i = list.length - 1; i > 0; i--) {
    hash = (hash * 1664525 + 1013904223) >>> 0;
    const j = hash % (i + 1);
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

/**
 * Sinh đề bài và đáp án tự động cho chế độ Bài tập Tự do của MoleGame (kèm kiểm tra lỗi biên chặt chẽ).
 */
export function computeSandboxMoleProblem({ parsed, formula, taskType, param1, param2 }) {
  const sbParsed = parsed || parseFormula(formula);
  if (!sbParsed.valid || sbParsed.molarMass <= 0) {
    return { valid: false, error: sbParsed.error || 'Công thức hóa học không hợp lệ.' };
  }
  const M = sbParsed.molarMass;
  const sym = sbParsed.unicode;
  const p1 = parseNumericInput(param1);
  const p2 = parseNumericInput(param2);

  if (!Number.isFinite(p1) || p1 <= 0) {
    const p1Name =
      taskType === 'mol_to_mass'
        ? 'số mol n'
        : taskType === 'gas_dkc'
        ? 'thể tích khí V (L đkc)'
        : 'khối lượng m (g)';
    return {
      valid: false,
      error: `Dữ kiện ${p1Name} phải là số dương lớn hơn 0.`,
    };
  }

  if ((taskType === 'c_percent' || taskType === 'c_molar') && (!Number.isFinite(p2) || p2 <= 0)) {
    return {
      valid: false,
      error: `Giá trị ${taskType === 'c_percent' ? 'khối lượng dung dịch m_dd (g)' : 'thể tích dung dịch V_dd (mL)'} phải là số dương lớn hơn 0.`,
    };
  }

  if (taskType === 'c_percent' && p1 >= p2) {
    return {
      valid: false,
      error: `Dữ kiện không hợp lệ: Khối lượng chất tan (${formatNumberVN(p1)} g) phải nhỏ hơn khối lượng dung dịch (${formatNumberVN(p2)} g) để nồng độ C% < 100%.`,
    };
  }

  const v1 = p1;
  const v2 = p2;

  if (taskType === 'mass_to_mol') {
    const ans = Math.round((v1 / M) * 10000) / 10000;
    return {
      valid: true,
      question: `Tính số mol của ${formatNumberVN(v1)} gam ${sym} (biết M(${sym}) = ${formatNumberVN(M)} g/mol).`,
      hint: `Công thức: n = m / M(${sym}), với M(${sym}) = ${formatNumberVN(M)} g/mol.`,
      expected: ans,
      unit: 'mol',
      tolerance: Math.max(0.005, ans * 0.02),
      steps: [
        `Bước 1: Xác định phân tử khối M(${sym}) = ${formatNumberVN(M)} g/mol.`,
        `Bước 2: Áp dụng n = m / M = ${formatNumberVN(v1)} / ${formatNumberVN(M)} ≈ ${formatNumberVN(ans)} mol.`,
      ],
    };
  }
  if (taskType === 'mol_to_mass') {
    const ans = Math.round(v1 * M * 1000) / 1000;
    return {
      valid: true,
      question: `Tính khối lượng (gam) của ${formatNumberVN(v1)} mol ${sym} (M = ${formatNumberVN(M)} g/mol).`,
      hint: `Công thức: m = n × M(${sym}), với M(${sym}) = ${formatNumberVN(M)} g/mol.`,
      expected: ans,
      unit: 'g',
      tolerance: Math.max(0.05, ans * 0.02),
      steps: [
        `Bước 1: M(${sym}) = ${formatNumberVN(M)} g/mol.`,
        `Bước 2: m = n × M = ${formatNumberVN(v1)} × ${formatNumberVN(M)} = ${formatNumberVN(ans)} g.`,
      ],
    };
  }
  if (taskType === 'gas_dkc') {
    const n = v1 / 24.79;
    const ans = Math.round(n * M * 1000) / 1000;
    return {
      valid: true,
      question: `Ở điều kiện chuẩn đkc (25 °C, 1 bar; V_m = 24,79 L/mol), ${formatNumberVN(v1)} lít khí ${sym} có khối lượng bao nhiêu gam?`,
      hint: `Ở đkc: tính n = V / 24,79 rồi tính m = n × M(${sym}) (với M = ${formatNumberVN(M)} g/mol).`,
      expected: ans,
      unit: 'g',
      tolerance: Math.max(0.05, ans * 0.02),
      steps: [
        `Bước 1: n(${sym}) = V / 24,79 = ${formatNumberVN(v1)} / 24,79 ≈ ${formatNumberVN(Math.round(n * 10000) / 10000)} mol.`,
        `Bước 2: m = n × M = n × ${formatNumberVN(M)} ≈ ${formatNumberVN(ans)} g.`,
      ],
    };
  }
  if (taskType === 'c_percent') {
    const ans = Math.round((v1 / v2) * 100 * 100) / 100;
    return {
      valid: true,
      question: `Hòa tan ${formatNumberVN(v1)} gam ${sym} vào nước thu được ${formatNumberVN(v2)} gam dung dịch. Tính nồng độ phần trăm (C%) của dung dịch thu được.`,
      hint: `Công thức: C% = (m_ct / m_dd) × 100% (với m_ct = ${formatNumberVN(v1)} g, m_dd = ${formatNumberVN(v2)} g).`,
      expected: ans,
      unit: '%',
      tolerance: Math.max(0.1, ans * 0.02),
      steps: [
        `C% = (m_ct / m_dd) × 100% = (${formatNumberVN(v1)} / ${formatNumberVN(v2)}) × 100% ≈ ${formatNumberVN(ans)}%.`,
      ],
    };
  }
  const volL = v2 / 1000;
  const nMol = v1 / M;
  const ans = Math.round((nMol / volL) * 1000) / 1000;
  return {
    valid: true,
    question: `Hòa tan ${formatNumberVN(v1)} gam ${sym} (M = ${formatNumberVN(M)} g/mol) vào nước thu được ${formatNumberVN(v2)} mL dung dịch. Tính nồng độ mol (C_M) của dung dịch.`,
    hint: `Quy đổi V = V(mL) / 1000 (L), tính n = m / M(${sym}) = m / ${formatNumberVN(M)}, rồi suy ra C_M = n / V.`,
    expected: ans,
    unit: 'M',
    tolerance: Math.max(0.02, ans * 0.02),
    steps: [
      `Bước 1: n(${sym}) = ${formatNumberVN(v1)} / ${formatNumberVN(M)} ≈ ${formatNumberVN(Math.round(nMol * 10000) / 10000)} mol.`,
      `Bước 2: Đổi V = ${formatNumberVN(v2)} mL = ${formatNumberVN(volL)} L.`,
      `Bước 3: C_M = n / V = ${formatNumberVN(ans)} M.`,
    ],
  };
}

const KHO_LESSON_TO_MOLE_TOPICS = {
  k7_b5: ['g7_mmass'],
  k7_b7: ['g7_percent'],
  k8_b3: ['g8_convert', 'g8_density'],
  k8_b4: ['g8_solubility', 'g8_conc', 'g8_pha'],
  k8_b5: ['g8_btkl'],
  k8_b6: ['g8_pt', 'g8_chat_du'],
  k8_b12: ['g8_conc'],
  k10_b1: ['g10_atom'],
  k10_b2: ['g10_atom'],
  k10_b7: ['g10_periodic'],
  k10_b8: ['g10_periodic'],
  k10_b15: ['g10_cons'],
  k10_b17: ['g10_enthalpy'],
  k10_b19: ['g10_kinetics'],
  k10_b22: ['g10_halogen'],
};

/* ---------- GAME 12: TÍNH TOÁN HÓA HỌC (MOL · NỒNG ĐỘ · HIỆU SUẤT · ENTHALPY · ĐIỆN PHÂN) ---------- */
export default function MoleGame({
  items,
  onScore,
  soundEnabled,
  teacherMode,
  globalStreak,
  onResetFilter,
  gradeFilter,
}) {
  const isStudentView = useIsStudentView();
  const teacherSession = useContext(TeacherSessionContext);
  const appliedKhoTsRef = useRef(0);
  const isGrade7Only =
    String(gradeFilter) === '7' ||
    (Array.isArray(items) && items.length > 0 && items.every((it) => it.grade === 7));
  const hasGrade8Items =
    String(gradeFilter) === '8' ||
    (Array.isArray(items) && items.some((it) => Number(it.grade) === 8));
  const visiblePlayModes = isGrade7Only
    ? PLAY_MODES.filter((m) => m.id !== 'step')
    : hasGrade8Items
      ? [...PLAY_MODES, { id: 'chat_du', label: 'Chất hết, chất dư' }]
      : PLAY_MODES;
  const [topicFilter, setTopicFilter] = useState('all');
  const [lessonTopicIds, setLessonTopicIds] = useState(null);
  const [practiceMode, setPracticeMode] = useState('kntt'); // 'kntt' | 'sandbox'
  const [sbFormula, setSbFormula] = useState('Fe2(SO4)3');
  const [sbTaskType, setSbTaskType] = useState('mass_to_mol'); // 'mass_to_mol' | 'mol_to_mass' | 'gas_dkc' | 'c_percent' | 'c_molar'
  const [sbParam1, setSbParam1] = useState('20');
  const [sbParam2, setSbParam2] = useState('200');
  const [sbUserAnswer, setSbUserAnswer] = useState('');
  const [sbFeedback, setSbFeedback] = useState(null);
  const [sbShowSteps, setSbShowSteps] = useState(false);
  const [sbShowHint, setSbShowHint] = useState(false);

  const [diffBucket, setDiffBucket] = useState('all');
  const [selectedMode, setSelectedMode] = useState('auto'); // 'auto' | 'choice' | 'input' | 'step'
  const [idx, setIdx] = useState(0);
  const [localScore, setLocalScore] = useState(0);
  const [scoredIds, setScoredIds] = useState(() => new Set());

  // State cho chế độ Trắc nghiệm
  const [pickedOpt, setPickedOpt] = useState(null);
  const [wrongPickedIndices, setWrongPickedIndices] = useState([]);
  const [choiceMisconception, setChoiceMisconception] = useState(null);
  const [choiceSubmitted, setChoiceSubmitted] = useState(false);
  const [choiceNotice, setChoiceNotice] = useState(null);

  // State cho chế độ Điền đáp số
  const [typedAnswer, setTypedAnswer] = useState('');
  const [inputFeedback, setInputFeedback] = useState(null);

  // State cho chế độ Giải từng bước
  const [stepInputs, setStepInputs] = useState({});
  const [stepStates, setStepStates] = useState({}); // { [stepIdx]: { status: 'ok' | 'err', msg: string } }
  const [revealedHints, setRevealedHints] = useState({});
  const [revealedValues, setRevealedValues] = useState({});
  const [showSolutionBox, setShowSolutionBox] = useState(false);
  const [showHintBox, setShowHintBox] = useState(false);
  const [chatDuModalOpen, setChatDuModalOpen] = useState(false);

  const timer = useGameTimer(480);

  const sortedInputItems = useMemo(() => sortItemsByCurriculum(items), [items]);

  const availableTopics = useMemo(() => {
    const map = new Map();
    sortedInputItems.forEach((it) => {
      if (!map.has(it.topicId)) {
        map.set(it.topicId, { id: it.topicId, label: it.topicName, grade: it.grade, order: getLessonOrder(it.topicId), count: 0 });
      }
      map.get(it.topicId).count += 1;
    });
    return Array.from(map.values()).sort((a, b) => a.order - b.order);
  }, [sortedInputItems]);

  // Tự reset topicFilter nếu khối lớp đổi làm chủ đề đang chọn không còn tồn tại
  useEffect(() => {
    if (topicFilter !== 'all' && !availableTopics.some((t) => t.id === topicFilter)) {
      setTopicFilter('all');
    }
    if (lessonTopicIds && lessonTopicIds.length > 0) {
      const validIds = lessonTopicIds.filter((id) => availableTopics.some((t) => t.id === id));
      if (validIds.length === 0) setLessonTopicIds(null);
      else if (validIds.length !== lessonTopicIds.length) setLessonTopicIds(validIds);
    }
  }, [availableTopics, topicFilter, lessonTopicIds]);

  // Nếu mở từ Kho kiến thức theo bài học cụ thể, tự chọn các chủ đề thuộc bài đó (hoặc chế độ Chất hết, chất dư)
  useEffect(() => {
    const target = teacherSession?.pendingKhoTarget;
    if (!target || !target.ts || target.ts <= appliedKhoTsRef.current) return;
    if (target.gameId && target.gameId !== 'mole') return;
    if (availableTopics.length === 0) return;
    if (target.grade && gradeFilter && gradeFilter !== 'all' && String(gradeFilter) !== String(target.grade)) return;

    appliedKhoTsRef.current = target.ts;
    if (target.mode === 'chat_du' && hasGrade8Items) {
      setPracticeMode('kntt');
      setSelectedMode('chat_du');
      return;
    }
    const availableSet = new Set(availableTopics.map((t) => t.id));
    let matched = [];
    if (target.lessonId && KHO_LESSON_TO_MOLE_TOPICS[target.lessonId]) {
      matched = KHO_LESSON_TO_MOLE_TOPICS[target.lessonId].filter((id) => availableSet.has(id));
    }
    if (matched.length === 0 && target.lessonId) {
      const fromItems = Array.from(
        new Set(sortedInputItems.filter((it) => it.lesson === target.lessonId).map((it) => it.topicId)),
      );
      matched = fromItems.filter((id) => availableSet.has(id));
    }
    if (matched.length === 1) {
      setLessonTopicIds(null);
      setTopicFilter(matched[0]);
      setDiffBucket('all');
    } else if (matched.length > 1) {
      setTopicFilter('all');
      setLessonTopicIds(matched);
      setDiffBucket('all');
    } else {
      setTopicFilter('all');
      setLessonTopicIds(null);
    }
  }, [teacherSession?.pendingKhoTarget, availableTopics, sortedInputItems, gradeFilter, hasGrade8Items]);

  // Nếu đổi sang khối lớp không có lớp 8 mà đang ở chế độ chat_du thì trả về auto
  useEffect(() => {
    if (!hasGrade8Items && selectedMode === 'chat_du') {
      setSelectedMode('auto');
    }
  }, [hasGrade8Items, selectedMode]);

  const diffCounts = useMemo(() => {
    const base =
      lessonTopicIds && lessonTopicIds.length > 0
        ? sortedInputItems.filter((it) => lessonTopicIds.includes(it.topicId))
        : topicFilter === 'all'
          ? sortedInputItems
          : sortedInputItems.filter((it) => it.topicId === topicFilter);
    const counts = { all: base.length, basic: 0, apply: 0, advanced: 0 };
    base.forEach((it) => {
      const d = Number(it.difficulty) || 2;
      if (d <= 2) counts.basic += 1;
      else if (d === 3) counts.apply += 1;
      else counts.advanced += 1;
    });
    return counts;
  }, [sortedInputItems, topicFilter, lessonTopicIds]);

  useEffect(() => {
    if (diffBucket !== 'all' && (diffCounts[diffBucket] || 0) === 0) {
      setDiffBucket('all');
    }
  }, [diffBucket, diffCounts]);

  const filteredItems = useMemo(() => {
    const bucket = DIFFICULTY_BUCKETS.find((b) => b.id === diffBucket) || DIFFICULTY_BUCKETS[0];
    return sortedInputItems.filter((it) => {
      if (lessonTopicIds && lessonTopicIds.length > 0) {
        if (!lessonTopicIds.includes(it.topicId)) return false;
      } else if (topicFilter !== 'all' && it.topicId !== topicFilter) {
        return false;
      }
      if (diffBucket !== 'all' && !bucket.match(Number(it.difficulty) || 2)) return false;
      return true;
    });
  }, [sortedInputItems, topicFilter, lessonTopicIds, diffBucket]);

  useReportWorksheetItems(filteredItems);

  const resetQuestionState = () => {
    setPickedOpt(null);
    setWrongPickedIndices([]);
    setChoiceMisconception(null);
    setChoiceSubmitted(false);
    setChoiceNotice(null);
    setTypedAnswer('');
    setInputFeedback(null);
    setStepInputs({});
    setStepStates({});
    setRevealedHints({});
    setRevealedValues({});
    setShowSolutionBox(false);
    setShowHintBox(false);
    setChatDuModalOpen(false);
  };

  const baiLam = useLuuBaiLam('mole', filteredItems);

  const filterKey = useMemo(
    () => `${topicFilter}_${(lessonTopicIds || []).join(',')}_${diffBucket}_${filteredItems.map((it) => it.id).join('|')}`,
    [topicFilter, lessonTopicIds, diffBucket, filteredItems],
  );

  const prevFilterKeyRef = useRef(null);
  useEffect(() => {
    const isInitial = prevFilterKeyRef.current === null;
    prevFilterKeyRef.current = filterKey;
    setIdx(isInitial ? baiLam.savedInitialIndex : 0);
  }, [filterKey]);

  const safeIdx = filteredItems.length > 0 ? Math.min(idx, filteredItems.length - 1) : 0;
  const item = filteredItems[safeIdx];
  const currentItemId = item?.id || '';

  useEffect(() => {
    if (!currentItemId) return;
    baiLam.setLastPosition(currentItemId, safeIdx);
    const saved = baiLam.getSaved(currentItemId);
    if (saved) {
      setPickedOpt(saved.pickedOpt ?? null);
      setWrongPickedIndices(Array.isArray(saved.wrongPickedIndices) ? saved.wrongPickedIndices : []);
      setChoiceMisconception(saved.choiceMisconception ?? null);
      setChoiceSubmitted(Boolean(saved.choiceSubmitted));
      setChoiceNotice(null);
      setTypedAnswer(saved.typedAnswer ?? '');
      setInputFeedback(saved.inputFeedback ?? null);
      setStepInputs(saved.stepInputs || {});
      setStepStates(saved.stepStates || {});
      setRevealedHints(saved.revealedHints || {});
      setRevealedValues(saved.revealedValues || {});
      setShowSolutionBox(Boolean(saved.showSolutionBox));
      setShowHintBox(Boolean(saved.showHintBox));
      setChatDuModalOpen(false);
    } else {
      resetQuestionState();
    }
  }, [currentItemId]);

  const shuffledOptions = useMemo(() => (item ? getShuffledOptions(item) : []), [item]);

  if (!items || items.length === 0) return <EmptyFilterState onReset={onResetFilter} />;
  if (!item) {
    const isGrade7to10Item = Boolean(item && [7, 8, 9, 10].includes(Number(item.grade)));
  const isItemAnswered = Boolean(
    canViewAnswer &&
      (showSolutionBox ||
        (effectiveMode === 'choice' && choiceSubmitted) ||
        (effectiveMode === 'input' && inputFeedback && !inputFeedback.incomplete) ||
        (effectiveMode === 'step' && (item.steps || []).length > 0 && (item.steps || []).every((_, i) => Boolean(stepStates[i]?.ok)))),
  );

  return (
      <EmptyFilterState
        onReset={() => {
          setTopicFilter('all');
          setDiffBucket('all');
          if (onResetFilter) onResetFilter();
        }}
      />
    );
  }

  const hasOptions = Array.isArray(item.options) && item.options.length > 0;
  const hasNumericAnswer = typeof item.answer === 'number' && Number.isFinite(item.answer);
  const hasSteps = Array.isArray(item.steps) && item.steps.length > 0;
  const defaultItemMode = item.mode || (hasOptions ? 'choice' : 'input');
  let effectiveMode = selectedMode === 'auto' ? defaultItemMode : selectedMode;
  if (effectiveMode === 'choice' && !hasOptions) effectiveMode = hasNumericAnswer ? 'input' : defaultItemMode;
  if (effectiveMode === 'input' && !hasNumericAnswer) effectiveMode = hasOptions ? 'choice' : defaultItemMode;
  if (effectiveMode === 'step' && !hasSteps) effectiveMode = defaultItemMode;

  const correctOptionText = hasOptions ? item.options[item.correctIndex ?? 0] : '';
  const canonicalAnswerDisplay = hasNumericAnswer
    ? `${formatNumberVN(item.answer)}${item.unit ? ` ${item.unit}` : ''}`
    : correctOptionText;
  const diffMeta = DIFFICULTY_META[item.difficulty] || DIFFICULTY_META[1];

  const sbParsed = useMemo(() => parseFormula(sbFormula), [sbFormula]);
  const sbProblem = useMemo(
    () => computeSandboxMoleProblem({ parsed: sbParsed, formula: sbFormula, taskType: sbTaskType, param1: sbParam1, param2: sbParam2 }),
    [sbParsed, sbFormula, sbTaskType, sbParam1, sbParam2],
  );

  const handleCheckSandbox = () => {
    if (!sbProblem.valid) return;
    if (!String(sbUserAnswer ?? '').trim()) {
      playSound('wrong', soundEnabled);
      setSbFeedback({ ok: false, incomplete: true, msg: 'Vui lòng nhập đáp số trước khi bấm Kiểm tra.' });
      return;
    }
    const val = parseNumericInput(sbUserAnswer);
    if (Number.isNaN(val)) {
      playSound('wrong', soundEnabled);
      setSbFeedback({ ok: false, incomplete: true, msg: 'Vui lòng nhập đáp số hợp lệ.' });
      return;
    }
    if (Math.abs(val - sbProblem.expected) <= sbProblem.tolerance) {
      playSound('correct', soundEnabled);
      onScore(20, true, { id: `sb_mole_${sbFormula}_${sbTaskType}`, topic: 'Bài tập Tự do – Tính toán', title: sbProblem.question });
      setSbShowSteps(true);
      setSbFeedback({ ok: true, msg: `Chính xác. Đáp số: ${formatNumberVN(sbProblem.expected)} ${sbProblem.unit}.${formatPointsSuffix(20)}` });
    } else {
      playSound('wrong', soundEnabled);
      const mis = detectMoleMisconception(
        { title: 'Sandbox Mole', question: sbProblem.question, unit: sbProblem.unit, answer: sbProblem.expected },
        val,
        sbProblem.expected,
        sbProblem.question,
      );
      onScore(0, false, { id: `sb_mole_${sbFormula}_${sbTaskType}`, topic: 'Bài tập Tự do – Tính toán', title: sbProblem.question, misconception: mis || '' });
      setSbFeedback({
        ok: false,
        msg: mis || `Chưa đúng (bạn nhập ${formatNumberVN(val)} ${sbProblem.unit}). Hãy kiểm tra lại M(${sbParsed.unicode}) = ${formatNumberVN(sbParsed.molarMass)} g/mol và đơn vị nhé.`,
      });
    }
  };

  const jump = (nextIdx) => {
    const clamped = Math.max(0, Math.min(Number(nextIdx) || 0, Math.max(0, filteredItems.length - 1)));
    setIdx(clamped);
    playSound('click', soundEnabled);
  };

  const handleRedoCurrent = () => {
    if (item?.id) baiLam.clearState(item.id);
    resetQuestionState();
  };

  const awardPoints = (pts) => {
    const alreadyScored = scoredIds.has(item.id);
    if (!alreadyScored) {
      setScoredIds((prev) => new Set(prev).add(item.id));
      if (FEATURES.scoring) {
        setLocalScore((s) => s + pts);
      }
    }
    onScore(alreadyScored ? 0 : pts, true, { id: item.id, topic: item.topicName || item.title, title: item.title });
    return alreadyScored;
  };

  /* ---------- XỬ LÝ CHẾ ĐỘ 1: TRẮC NGHIỆM NHANH ---------- */
  const laGiaoVien = !isStudentView;
  const isChoiceRight = Boolean(choiceSubmitted && pickedOpt !== null && shuffledOptions[pickedOpt]?.isCorrect);
  const isInputRight = Boolean(inputFeedback && !inputFeedback.incomplete && inputFeedback.ok);
  const isStepAllRight = Boolean(hasSteps && (item.steps || []).every((_, i) => Boolean(stepStates[i]?.ok)));
  const isCurrentCorrect =
    effectiveMode === 'choice'
      ? isChoiceRight
      : effectiveMode === 'input'
        ? isInputRight
        : isStepAllRight;
  const canViewAnswer = duocXemDapAn({ laGiaoVien, daDung: isCurrentCorrect });
  const isChoiceLocked = isChoiceRight || (choiceSubmitted && laGiaoVien);

  const handlePickOption = (optIdx) => {
    if (isChoiceLocked) return;
    setPickedOpt(optIdx);
    if (!laGiaoVien && choiceSubmitted) {
      setChoiceSubmitted(false);
    }
    setChoiceNotice(null);
    playSound('click', soundEnabled);
  };

  const handleSubmitChoice = () => {
    if (isChoiceLocked) return;
    if (pickedOpt === null) {
      playSound('wrong', soundEnabled);
      setChoiceNotice('Vui lòng chọn một phương án trả lời trước khi bấm Nộp bài.');
      return;
    }
    setChoiceNotice(null);
    setChoiceSubmitted(true);
    const chosen = shuffledOptions[pickedOpt];
    if (chosen?.isCorrect) {
      playSound('correct', soundEnabled);
      awardPoints(15);
      setChoiceMisconception(null);
      setShowSolutionBox(true);
      baiLam.recordState(item.id, {
        pickedOpt,
        wrongPickedIndices,
        choiceSubmitted: true,
        choiceMisconception: null,
        showSolutionBox: true,
        showHintBox,
        result: 'dung',
      });
    } else {
      playSound('wrong', soundEnabled);
      const nextWrongPicked = Array.from(new Set([...wrongPickedIndices, pickedOpt]));
      setWrongPickedIndices(nextWrongPicked);
      const parsedOpt = parseNumericInput(String(chosen?.text || '').replace(/[^0-9.,+-]+.*$/, ''));
      const misconception = detectMoleMisconception(item, parsedOpt, item.answer) || (item.misconception ? `Bẫy hay nhầm: ${item.misconception}` : null);
      onScore(0, false, {
        id: item.id,
        topic: item.topicName || item.title,
        title: item.title,
        misconception,
        answerSignature: `choice:${pickedOpt}`,
      });
      setChoiceMisconception(misconception);
      baiLam.recordState(item.id, {
        pickedOpt,
        wrongPickedIndices: nextWrongPicked,
        choiceSubmitted: true,
        choiceMisconception: misconception,
        showSolutionBox: laGiaoVien,
        showHintBox,
        result: 'sai',
      });
    }
  };

  /* ---------- XỬ LÝ CHẾ ĐỘ 2: ĐIỀN ĐÁP SỐ ---------- */
  const handleCheckInput = () => {
    if (!String(typedAnswer ?? '').trim()) {
      playSound('wrong', soundEnabled);
      setInputFeedback({
        ok: false,
        incomplete: true,
        msg: 'Vui lòng nhập đáp số trước khi bấm Kiểm tra.',
      });
      return;
    }
    const val = docDapSo(typedAnswer);
    if (Number.isNaN(val)) {
      playSound('wrong', soundEnabled);
      setInputFeedback({
        ok: false,
        incomplete: true,
        msg: 'Vui lòng nhập một giá trị số hợp lệ (có thể dùng dấu phẩy "," hoặc dấu chấm ".").',
      });
      return;
    }

    const tol = item.tolerance ?? 0.05;
    if (chamDapSo(typedAnswer, item.answer, tol)) {
      playSound('correct', soundEnabled);
      const already = awardPoints(20);
      setShowSolutionBox(true);
      const okFb = {
        ok: true,
        msg: already
          ? `Chính xác. Đáp số: ${formatNumberVN(item.answer)} ${item.unit}.${formatAlreadyScoredNote()}`
          : `Chính xác. Đáp số: ${formatNumberVN(item.answer)} ${item.unit}.${formatPointsSuffix(20)}`,
      };
      setInputFeedback(okFb);
      baiLam.recordState(item.id, {
        typedAnswer,
        inputFeedback: okFb,
        showSolutionBox: true,
        showHintBox,
        result: 'dung',
      });
    } else {
      playSound('wrong', soundEnabled);
      const misconception = detectMoleMisconception(item, val, item.answer) || (item.misconception ? `Bẫy hay nhầm: ${item.misconception}` : null);
      onScore(0, false, {
        id: item.id,
        topic: item.topicName || item.title,
        title: item.title,
        misconception,
        answerSignature: `input:${String(typedAnswer || '').trim()}`,
      });
      const safeMisconception =
        misconception && (laGiaoVien || coTheHienBayHayNham(misconception, item, { laGiaoVien }))
          ? misconception
          : null;
      const errFb = {
        ok: false,
        misconception: safeMisconception,
        msg: laGiaoVien
          ? misconception
            ? `Chưa đúng (bạn nhập ${formatNumberVN(val)}${item.unit ? ` ${item.unit}` : ''}). ${misconception}`
            : `Chưa đúng (bạn nhập ${formatNumberVN(val)}${item.unit ? ` ${item.unit}` : ''}). Hãy kiểm tra lại đơn vị, hệ số PTHH hoặc xem gợi ý.`
          : 'Chưa đúng, em sửa rồi nộp lại nhé',
      };
      setInputFeedback(errFb);
      baiLam.recordState(item.id, {
        typedAnswer,
        inputFeedback: errFb,
        showSolutionBox: laGiaoVien,
        showHintBox,
        result: 'sai',
      });
    }
  };

  /* ---------- XỬ LÝ CHẾ ĐỘ 3: GIẢI TỪNG BƯỚC ---------- */
  const handleCheckStep = (sIdx) => {
    const step = (item.steps || [])[sIdx];
    if (!step) return;
    const raw = stepInputs[sIdx] ?? '';
    const val = docDapSo(raw);
    if (Number.isNaN(val)) {
      playSound('wrong', soundEnabled);
      setStepStates((prev) => ({
        ...prev,
        [sIdx]: { ok: false, msg: 'Nhập giá trị số hợp lệ cho bước này (ví dụ: 0,2 hoặc 24,5).' },
      }));
      return;
    }
    const tol = step.tolerance ?? item.tolerance ?? 0.05;
    if (chamDapSo(raw, step.expected, tol)) {
      playSound('correct', soundEnabled);
      const nextStates = {
        ...stepStates,
        [sIdx]: { ok: true, msg: `Đúng: ${formatNumberVN(step.expected)} ${step.unit}` },
      };
      setStepStates(nextStates);

      const allSolved = (item.steps || []).every((_, i) => Boolean(nextStates[i]?.ok));
      const nextShowSol = showSolutionBox || allSolved || (laGiaoVien && sIdx === (item.steps || []).length - 1);
      if (allSolved || (laGiaoVien && sIdx === (item.steps || []).length - 1)) {
        awardPoints(25);
        setShowSolutionBox(true);
      }
      baiLam.recordState(item.id, {
        stepInputs: { ...stepInputs },
        stepStates: nextStates,
        revealedHints,
        revealedValues,
        showSolutionBox: nextShowSol,
        showHintBox,
        result: allSolved ? 'dung' : undefined,
      });
    } else {
      playSound('wrong', soundEnabled);
      const misconception = detectMoleMisconception(item, val, step.expected, `${step.label || ''} ${step.formula || ''}`);
      onScore(0, false, {
        id: item.id,
        topic: item.topicName || item.title,
        title: item.title,
        misconception,
        answerSignature: `step:${sIdx}:${String(raw).trim()}`,
      });
      const safeMis =
        misconception && (laGiaoVien || coTheHienBayHayNham(misconception, { ...item, answer: step.expected }, { laGiaoVien }))
          ? misconception
          : null;
      const nextStates = {
        ...stepStates,
        [sIdx]: {
          ok: false,
          msg: laGiaoVien
            ? misconception || 'Chưa khớp bước này – bấm "Gợi ý bước" để xem công thức nhé.'
            : safeMis
              ? `Chưa đúng, em sửa rồi nộp lại nhé. ${safeMis}`
              : 'Chưa đúng, em sửa rồi nộp lại nhé',
        },
      };
      setStepStates(nextStates);
      baiLam.recordState(item.id, {
        stepInputs: { ...stepInputs },
        stepStates: nextStates,
        revealedHints,
        revealedValues,
        showSolutionBox,
        showHintBox,
        result: 'sai',
      });
    }
  };

  const toggleHintStep = (sIdx) => {
    setRevealedHints((prev) => ({ ...prev, [sIdx]: !prev[sIdx] }));
    playSound('click', soundEnabled);
  };

  const revealStepAnswer = (sIdx) => {
    const step = (item.steps || [])[sIdx];
    if (!step) return;
    setRevealedHints((prev) => ({ ...prev, [sIdx]: true }));
    setRevealedValues((prev) => ({ ...prev, [sIdx]: true }));
    setStepInputs((prev) => ({ ...prev, [sIdx]: hienSo(step.expected) }));
    playSound('snap', soundEnabled);
  };

  const isGrade7to10Item = Boolean(item && [7, 8, 9, 10].includes(Number(item.grade)));
  const isItemAnswered = Boolean(
    canViewAnswer &&
      (showSolutionBox ||
        (effectiveMode === 'choice' && choiceSubmitted) ||
        (effectiveMode === 'input' && inputFeedback && !inputFeedback.incomplete) ||
        (effectiveMode === 'step' && (item.steps || []).length > 0 && (item.steps || []).every((_, i) => Boolean(stepStates[i]?.ok)))),
  );

  return (
    <div className="space-y-4">
      <GameHUD
        label={
          practiceMode === 'sandbox'
            ? 'Bài tập Tự do • Tính Mol, Khối lượng & Nồng độ (đkc 24,79 L/mol)'
            : selectedMode === 'chat_du'
              ? 'Lớp 8 • Bài 6: Tính theo phương trình hóa học'
              : <ChemText text={`Lớp ${item.grade} • ${item.topicName}`} />
        }
        title={
          practiceMode === 'sandbox'
            ? (sbParsed.valid ? `M(${sbParsed.unicode}) = ${formatNumberVN(sbParsed.molarMass)} g/mol` : 'Công thức chưa hợp lệ')
            : selectedMode === 'chat_du'
              ? 'Chất hết, chất dư'
              : `Bài #${safeIdx + 1} / ${filteredItems.length}`
        }
        subtitle={
          practiceMode === 'sandbox'
            ? 'Tự động tính phân tử khối cả ngoặc () & tinh thể ngậm nước'
            : selectedMode === 'chat_du'
              ? 'Trực quan hóa theo từng lượt phản ứng (0,1 mol/hạt)'
              : getChapterLabel(item.grade, item.chapterId)
        }
        timer={timer}
        score={localScore}
        streak={globalStreak}
        selector={
          practiceMode === 'kntt' && (
            <div className="flex flex-wrap gap-1.5">
              {visiblePlayModes.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  data-testid={`mole-mode-${m.id}`}
                  onClick={() => {
                    setSelectedMode(m.id);
                    resetQuestionState();
                    playSound('click', soundEnabled);
                  }}
                  className={`px-2.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition ${
                    selectedMode === m.id
                      ? 'bg-[#C93C1B] text-white shadow-xs'
                      : 'bg-white/15 text-slate-200 hover:bg-white/25'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          )
        }
      />

      {!isGrade7Only && (
      <SandboxModeBar
        mode={practiceMode}
        onChange={(m) => {
          setPracticeMode(m);
          setSbUserAnswer('');
          setSbFeedback(null);
          setSbShowSteps(false);
          setSbShowHint(false);
          resetQuestionState();
          playSound('click', soundEnabled);
        }}
        sandboxLabel="Tự tạo bài toán nhanh"
        testPrefix="mole"
      />
      )}

      {practiceMode === 'sandbox' ? (
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-4" data-testid="mole-sandbox-panel">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="text-xs font-extrabold uppercase text-[#1B263B]">
                1. Nhập công thức chất (tự tính phân tử khối M)
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  data-testid="mole-sandbox-formula-input"
                  value={sbFormula}
                  onChange={(e) => { setSbFormula(e.target.value); setSbFeedback(null); setSbShowSteps(false); }}
                  placeholder="Ví dụ: Fe2(SO4)3, CuSO4.5H2O, Ca3(PO4)2..."
                  className="flex-1 px-3.5 py-2.5 rounded-xl border-2 border-slate-200 focus:border-[#C93C1B] font-extrabold text-sm text-[#1B263B] outline-none"
                />
                {sbParsed.valid && (
                  <span
                    data-testid="mole-sandbox-molar-mass"
                    className="px-3 py-2.5 rounded-xl bg-amber-50 border border-amber-300 text-xs font-black text-[#1B263B] shrink-0"
                  >
                    M({sbParsed.unicode}) = {formatNumberVN(sbParsed.molarMass)} g/mol
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {['Fe2(SO4)3', 'CuSO4.5H2O', 'Ca3(PO4)2', 'H2SO4', 'CO2', 'Ca(OH)2'].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => { setSbFormula(preset); setSbFeedback(null); setSbShowSteps(false); }}
                    className={`px-2.5 py-1 rounded-lg text-[13px] font-bold border cursor-pointer ${
                      sbFormula === preset ? 'bg-[#1B263B] text-white border-[#1B263B]' : 'bg-slate-50 text-slate-700 border-slate-200'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-extrabold uppercase text-[#1B263B]">
                2. Chọn dạng bài &amp; dữ kiện
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'mass_to_mol', label: 'm → n' },
                  { id: 'mol_to_mass', label: 'n → m' },
                  { id: 'gas_dkc', label: 'V (đkc) → m' },
                  { id: 'c_percent', label: 'Tính C%' },
                  { id: 'c_molar', label: <>Tính C<sub>M</sub> (mL)</> },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => { setSbTaskType(t.id); setSbFeedback(null); setSbShowSteps(false); }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border cursor-pointer ${
                      sbTaskType === t.id ? 'bg-[#C93C1B] text-white border-[#C93C1B]' : 'bg-slate-50 text-slate-700 border-slate-200'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-2 pt-1">
                <label className="text-xs font-bold text-slate-600 flex items-center gap-1.5">
                  <span>
                    {sbTaskType === 'mol_to_mass' ? 'n (mol):' : sbTaskType === 'gas_dkc' ? 'V (L đkc):' : 'm (g):'}
                  </span>
                  <input
                    type="text"
                    value={sbParam1}
                    onChange={(e) => { setSbParam1(e.target.value); setSbFeedback(null); }}
                    className="w-24 px-2.5 py-1.5 rounded-lg border border-slate-300 font-extrabold text-[#1B263B]"
                  />
                </label>
                {(sbTaskType === 'c_percent' || sbTaskType === 'c_molar') && (
                  <label className="text-xs font-bold text-slate-600 flex items-center gap-1.5">
                    <span><ChemText text={sbTaskType === 'c_percent' ? 'm_dd (g):' : 'V_dd (mL):'} /></span>
                    <input
                      type="text"
                      value={sbParam2}
                      onChange={(e) => { setSbParam2(e.target.value); setSbFeedback(null); }}
                      className="w-24 px-2.5 py-1.5 rounded-lg border border-slate-300 font-extrabold text-[#1B263B]"
                    />
                  </label>
                )}
              </div>
            </div>
          </div>

          {sbProblem.valid ? (
            <>
              <div className="bg-[#F4F6F9] border border-slate-200 rounded-2xl p-4">
                <div className="text-[13px] font-extrabold uppercase text-slate-500 mb-1">Đề bài tự động</div>
                <div className="text-base sm:text-lg font-extrabold text-[#1B263B]" data-testid="mole-sandbox-question">
                  <ChemText text={sbProblem.question} />
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center">
                <div className="flex-1 flex items-center rounded-xl border-2 border-slate-300 focus-within:border-[#C93C1B] bg-white overflow-hidden">
                  <input
                    type="text"
                    inputMode="decimal"
                    data-testid="mole-sandbox-answer-input"
                    value={sbUserAnswer}
                    onChange={(e) => setSbUserAnswer(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') handleCheckSandbox(); }}
                    placeholder={`Nhập kết quả (${sbProblem.unit})...`}
                    className="flex-1 px-4 py-3 outline-none font-extrabold text-base text-[#1B263B]"
                  />
                  <span className="px-4 py-3 bg-slate-100 border-l border-slate-200 font-extrabold text-sm text-[#1B263B]">
                    {sbProblem.unit}
                  </span>
                </div>
                <button
                  type="button"
                  data-testid="mole-sandbox-check-btn"
                  onClick={handleCheckSandbox}
                  className="bg-[#C93C1B] text-white font-bold px-6 py-3 rounded-xl cursor-pointer flex items-center justify-center gap-1.5 shrink-0"
                >
                  <Check className="w-4 h-4" /> Kiểm tra
                </button>
                <button
                  type="button"
                  data-testid="mole-sandbox-reset-btn"
                  onClick={() => {
                    setSbUserAnswer('');
                    setSbFeedback(null);
                    setSbShowSteps(false);
                    setSbShowHint(false);
                    playSound('click', soundEnabled);
                  }}
                  className="bg-slate-100 text-slate-700 font-semibold px-4 py-3 rounded-xl cursor-pointer flex items-center justify-center gap-1.5 shrink-0 text-xs"
                >
                  <RotateCcw className="w-4 h-4" /> Làm lại
                </button>
                <button
                  type="button"
                  data-testid="mole-sandbox-hint-btn"
                  onClick={() => { setSbShowHint((h) => !h); playSound('click', soundEnabled); }}
                  className="bg-indigo-50 text-indigo-700 border border-indigo-200 font-bold px-4 py-3 rounded-xl cursor-pointer shrink-0 text-xs flex items-center justify-center gap-1.5"
                >
                  <Lightbulb className="w-4 h-4" /> Gợi ý
                </button>
                {teacherMode && (
                  <button
                    type="button"
                    data-testid="mole-sandbox-solve-btn"
                    onClick={() => {
                      setSbUserAnswer(formatNumberVN(sbProblem.expected));
                      setSbShowSteps(true);
                      setSbFeedback({ ok: true, msg: `Đáp án mẫu: ${formatNumberVN(sbProblem.expected)} ${sbProblem.unit}.` });
                      playSound('snap', soundEnabled);
                    }}
                    className="bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold px-4 py-3 rounded-xl cursor-pointer shrink-0 text-xs flex items-center justify-center gap-1.5"
                  >
                    <Eye className="w-4 h-4" /> Đáp án mẫu
                  </button>
                )}
              </div>

              {sbShowHint && !sbShowSteps && (
                <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-3.5 text-xs sm:text-sm text-indigo-900 font-semibold">
                  <b>Gợi ý hướng giải:</b> <ChemText text={sbProblem.hint} />
                </div>
              )}

              {sbFeedback && (
                <div className={`p-3.5 rounded-xl border text-xs sm:text-sm font-bold ${sbFeedback.ok ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-red-50 border-red-200 text-red-800'}`}>
                  <ChemText text={sbFeedback.msg} />
                </div>
              )}

              {sbShowSteps && (
                <div className="bg-amber-50/80 border border-amber-200 rounded-2xl p-4 space-y-1 text-xs sm:text-sm text-amber-950">
                  <div className="font-extrabold text-[#1B263B]">
                    Đáp số chuẩn: <span className="text-[#C93C1B]">{formatNumberVN(sbProblem.expected)} {sbProblem.unit}</span>
                  </div>
                  {sbProblem.steps.map((st, idxS) => (
                    <div key={idxS} className="text-slate-700">• <ChemText text={st} /></div>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm font-semibold text-red-800">
              {sbProblem.error}
            </div>
          )}
        </div>
      ) : selectedMode === 'chat_du' && hasGrade8Items ? (
        <ChatDuPanel
          soundEnabled={soundEnabled}
          teacherMode={teacherMode}
          isStudentView={isStudentView}
        />
      ) : (
        <>
      <TeacherPanel
        enabled={teacherMode}
        items={filteredItems}
        currentIndex={safeIdx}
        onSelectIndex={jump}
        currentItem={item}
        studentAnswered={isItemAnswered}
        hideTitleUntilAnswered={isGrade7to10Item || Number(item?.grade) === 12}
      />

      {/* Bộ lọc Chủ đề (topicId) — ẩn hoàn toàn ở màn hình học sinh tối giản */}
      {!isStudentView && (
      <div className="bg-white rounded-2xl p-3.5 border border-slate-200 shadow-xs space-y-2">
        <div className="flex items-center justify-between gap-2 text-xs font-extrabold text-[#1B263B]">
          <span className="flex items-center gap-1.5 uppercase tracking-wider">
            <Filter className="w-3.5 h-3.5 text-[#C93C1B]" /> Lọc theo chủ đề ({availableTopics.length} chuyên đề)
          </span>
          {(topicFilter !== 'all' || (lessonTopicIds && lessonTopicIds.length > 0) || diffBucket !== 'all') && (
            <button
              type="button"
              onClick={() => { setTopicFilter('all'); setLessonTopicIds(null); setDiffBucket('all'); }}
              className="text-[13px] font-bold text-[#C93C1B] hover:underline cursor-pointer"
            >
              Xem tất cả ({sortedInputItems.length} bài)
            </button>
          )}
        </div>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => { setTopicFilter('all'); setLessonTopicIds(null); playSound('click', soundEnabled); }}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
              topicFilter === 'all' && !(lessonTopicIds && lessonTopicIds.length > 0)
                ? 'bg-[#1B263B] text-white border-[#1B263B]'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
            }`}
          >
            Tất cả ({sortedInputItems.length})
          </button>
          {availableTopics.map((tp) => {
            const isSelected =
              topicFilter === tp.id || (Array.isArray(lessonTopicIds) && lessonTopicIds.includes(tp.id));
            return (
              <button
                key={tp.id}
                type="button"
                data-testid={`mole-topic-${tp.id}`}
                onClick={() => { setLessonTopicIds(null); setTopicFilter(tp.id); playSound('click', soundEnabled); }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                  isSelected
                    ? 'bg-[#1B263B] text-white border-[#1B263B]'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                [L{tp.grade}] <ChemText text={tp.label} /> ({tp.count})
              </button>
            );
          })}
        </div>
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100">
          <span className="text-[13px] font-extrabold uppercase text-slate-400 mr-1">Độ khó:</span>
          {DIFFICULTY_BUCKETS.filter((b) => b.id === 'all' || (diffCounts[b.id] || 0) > 0).map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => { setDiffBucket(b.id); setIdx(0); playSound('click', soundEnabled); }}
              className={`px-2.5 py-1 rounded-xl text-xs font-extrabold border transition cursor-pointer ${
                diffBucket === b.id
                  ? 'bg-[#C93C1B] text-white border-[#C93C1B]'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {b.label} ({diffCounts[b.id] || 0})
            </button>
          ))}
        </div>
      </div>
      )}

      {/* Thẻ bài toán chính */}
      <div className={`bg-white rounded-2xl ${isStudentView ? 'p-4 sm:p-5 space-y-3.5' : 'p-5 sm:p-6 space-y-5'} border border-slate-200 shadow-xs`}>
        {!isStudentView && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-1 rounded-lg bg-[#1B263B] text-white text-xs font-extrabold">
              Lớp {item.grade}
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold">
              <ChemText text={item.topicName} />
            </span>
            <span className={`px-2.5 py-1 rounded-lg border text-xs font-extrabold ${diffMeta.cls}`}>
              {diffMeta.label}
            </span>
          </div>
          <span className="px-2.5 py-1 rounded-lg bg-orange-50 text-[#C93C1B] border border-orange-200 text-xs font-extrabold">
            Chế độ: {PLAY_MODES.find((m) => m.id === effectiveMode)?.label}
          </span>
        </div>
        )}

        <div className={`bg-[#F4F6F9] border border-slate-200 rounded-2xl ${isStudentView ? 'p-3.5 sm:p-4' : 'p-4 sm:p-5'}`}>
          {(!(isGrade7to10Item || Number(item?.grade) === 12) ? !isStudentView : isItemAnswered) && (
          <div data-testid="mole-revealed-title" className="text-[13px] font-bold uppercase tracking-wider text-[#475569] mb-1.5">
            <ChemText text={item.title} />
          </div>
          )}
          <h3 className="chem-question-text">
            <ChemText text={item.question} />
          </h3>
        </div>

        {/* CHẾ ĐỘ 1: TRẮC NGHIỆM NHANH */}
        {effectiveMode === 'choice' && (
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {shuffledOptions.map((opt, i) => {
                const letter = ['A', 'B', 'C', 'D'][i];
                const isPicked = pickedOpt === i;
                const isRight = opt.isCorrect;
                const wasWrong = wrongPickedIndices.includes(i);
                const optState = choiceSubmitted && canViewAnswer
                  ? isRight
                    ? 'correct'
                    : isPicked || wasWrong
                    ? 'wrong'
                    : 'muted'
                  : wasWrong || (choiceSubmitted && isPicked && !isRight)
                  ? 'wrong'
                  : 'default';
                return (
                  <OptionButton
                    key={i}
                    testId={`mole-choice-${i}`}
                    letter={letter}
                    label={opt.text}
                    selected={isPicked}
                    state={optState}
                    disabled={isChoiceLocked}
                    onClick={() => handlePickOption(i)}
                  />
                );
              })}
            </div>
            {!isChoiceLocked && (
              <StudentStickyActionBar isStudentView={isStudentView}>
                <Button
                  variant="primary"
                  size="md"
                  data-testid="mole-choice-submit-btn"
                  onClick={handleSubmitChoice}
                  leftIcon={<Check className="w-4 h-4" />}
                  className={isStudentView ? 'w-full sm:w-auto' : ''}
                >
                  Nộp bài
                </Button>
              </StudentStickyActionBar>
            )}
            {choiceNotice && !choiceSubmitted && (
              <FeedbackBanner tone="hint" testId="mole-choice-feedback" title={choiceNotice} />
            )}
            {choiceSubmitted && pickedOpt !== null && (() => {
              const showChoiceMis = Boolean(
                choiceMisconception &&
                  (canViewAnswer || coTheHienBayHayNham(choiceMisconception, item, { laGiaoVien })),
              );
              return (
              <FeedbackBanner
                tone={shuffledOptions[pickedOpt]?.isCorrect ? 'ok' : 'bad'}
                testId="mole-choice-feedback"
                title={
                  shuffledOptions[pickedOpt]?.isCorrect
                    ? `✓ Đúng – Đáp án chuẩn: ${canonicalAnswerDisplay}.${formatPointsSuffix(15)}`
                    : canViewAnswer
                      ? `✗ Sai – Đáp án chuẩn: ${canonicalAnswerDisplay}.`
                      : 'Chưa đúng, em chọn lại nhé'
                }
              >
                {showChoiceMis && (
                  <div className="font-medium text-[#B91C1C]"><ChemText text={choiceMisconception} /></div>
                )}
              </FeedbackBanner>
              );
            })()}
          </div>
        )}

        {/* CHẾ ĐỘ 2: ĐIỀN ĐÁP SỐ */}
        {effectiveMode === 'input' && (
          <div className="space-y-3">
            <div className="space-y-1">
              <ODapSo
                value={typedAnswer}
                onChange={(nextVal) => { setTypedAnswer(nextVal); setInputFeedback(null); }}
                onSubmit={handleCheckInput}
                dap={item.answer}
                donVi={item.unit ? <ChemText text={item.unit} /> : ''}
                trangThai={inputFeedback && !inputFeedback.incomplete ? (inputFeedback.ok ? 'dung' : 'sai') : ''}
                testId="mole-input-field"
              />
              <p className="text-xs text-slate-500">Dùng dấu phẩy cho số thập phân, ví dụ 1,5</p>
            </div>

            <StudentStickyActionBar isStudentView={isStudentView && !(inputFeedback && !inputFeedback.incomplete && inputFeedback.ok)} className="shrink-0">
              <Button
                variant={inputFeedback && !inputFeedback.incomplete ? 'secondary' : 'primary'}
                size="md"
                data-testid="mole-input-check-btn"
                disabled={!String(typedAnswer || '').trim()}
                onClick={handleCheckInput}
                leftIcon={<Check className="w-4 h-4" />}
                className="w-full sm:w-auto shrink-0"
              >
                Kiểm tra
              </Button>
            </StudentStickyActionBar>

            <div className="text-[13px] text-[#475569]">
              Chấp nhận sai số làm tròn ±{formatNumberVN(item.tolerance ?? 0.05)}{item.unit ? ` ${item.unit}` : ''}.
            </div>

            {inputFeedback && (
              <FeedbackBanner
                tone={inputFeedback.incomplete ? 'hint' : inputFeedback.ok ? 'ok' : 'bad'}
                testId="mole-input-feedback"
                title={
                  inputFeedback.incomplete || inputFeedback.ok || canViewAnswer
                    ? inputFeedback.msg
                    : 'Chưa đúng, em sửa rồi nộp lại nhé'
                }
              >
                {!canViewAnswer && !inputFeedback.ok && !inputFeedback.incomplete && inputFeedback.misconception && (
                  <div className="font-medium text-[#B91C1C]">
                    <ChemText text={inputFeedback.misconception} />
                  </div>
                )}
              </FeedbackBanner>
            )}
          </div>
        )}

        {/* CHẾ ĐỘ 3: GIẢI TỪNG BƯỚC (STEP-BY-STEP) */}
        {effectiveMode === 'step' && (
          <div className="space-y-3">
            {(item.steps || []).map((step, sIdx) => {
              const st = stepStates[sIdx];
              const isHintOpen = Boolean(revealedHints[sIdx]);
              const isValRevealed = Boolean(revealedValues[sIdx]);
              const isGrade7to10Item = Boolean(item && [7, 8, 9, 10].includes(Number(item.grade)));
  const isItemAnswered = Boolean(
    canViewAnswer &&
      (showSolutionBox ||
        (effectiveMode === 'choice' && choiceSubmitted) ||
        (effectiveMode === 'input' && inputFeedback && !inputFeedback.incomplete) ||
        (effectiveMode === 'step' && (item.steps || []).length > 0 && (item.steps || []).every((_, i) => Boolean(stepStates[i]?.ok)))),
  );

  return (
                <div
                  key={sIdx}
                  className={`rounded-2xl border-2 p-4 space-y-2.5 transition ${
                    st?.ok
                      ? 'bg-emerald-50/70 border-emerald-300'
                      : st && !st.ok
                      ? 'bg-red-50/50 border-red-300'
                      : 'bg-slate-50/70 border-slate-200'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-sm font-extrabold text-[#1B263B] flex items-center gap-2">
                      {st?.ok && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                      <span><ChemText text={formatStepLabelForDisplay(step.label, Boolean(st?.ok))} /></span>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => toggleHintStep(sIdx)}
                        className="px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-bold cursor-pointer flex items-center gap-1"
                      >
                        <HelpCircle className="w-3.5 h-3.5" /> {isHintOpen ? 'Ẩn gợi ý' : 'Gợi ý bước'}
                      </button>
                      {!isStudentView && (
                      <button
                        type="button"
                        onClick={() => revealStepAnswer(sIdx)}
                        className="px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold cursor-pointer flex items-center gap-1"
                        title="Điền nhanh đáp số mẫu cho bước này (hỗ trợ giảng dạy trên lớp)"
                      >
                        <Eye className="w-3.5 h-3.5" /> {isValRevealed ? 'Đã mở' : 'Mở đáp số'}
                      </button>
                      )}
                    </div>
                  </div>

                  {isHintOpen && (() => {
                    const displayFormula = lamSachCongThucBuoc(step.formula, { laGiaoVien });
                    const displayHint = laGiaoVien
                      ? step.hint
                      : lamSachDongGoiY(step.hint, { ...item, answer: step.expected });
                    return (
                    <div className="bg-white border border-indigo-200 rounded-xl p-3 text-xs sm:text-sm space-y-1 text-indigo-950" data-testid={`mole-step-hint-${sIdx}`}>
                      {displayFormula && (
                        <div
                          className="ct-trong font-semibold text-[#C93C1B] text-[17px]"
                          role="math"
                          dangerouslySetInnerHTML={{ __html: renderMoleStepFormulaHtml(displayFormula) }}
                        />
                      )}
                      {displayHint && (
                        <div className="text-slate-600"><ChemText text={displayHint} /></div>
                      )}
                    </div>
                    );
                  })()}

                  <div className="space-y-2">
                    <ODapSo
                      value={stepInputs[sIdx] ?? ''}
                      onChange={(nextVal) => {
                        setStepInputs((prev) => ({ ...prev, [sIdx]: nextVal }));
                        setStepStates((prev) => {
                          if (!prev[sIdx]) return prev;
                          const next = { ...prev };
                          delete next[sIdx];
                          return next;
                        });
                      }}
                      onSubmit={() => handleCheckStep(sIdx)}
                      dap={step.expected}
                      donVi={step.unit ? <ChemText text={step.unit} /> : ''}
                      trangThai={st ? (st.ok ? 'dung' : 'sai') : ''}
                      testId={`mole-step-input-${sIdx}`}
                    />
                    <p className="text-xs text-slate-500">Dùng dấu phẩy cho số thập phân, ví dụ 1,5</p>
                    <button
                      type="button"
                      disabled={!String(stepInputs[sIdx] ?? '').trim()}
                      onClick={() => handleCheckStep(sIdx)}
                      className="bg-[#1B263B] hover:bg-[#C93C1B] text-white text-xs font-extrabold px-4 py-2.5 rounded-xl cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center justify-center gap-1.5 transition shrink-0"
                    >
                      <Check className="w-3.5 h-3.5" /> Kiểm tra bước
                    </button>
                  </div>

                  {st && (
                    <div className={`text-xs font-bold ${st.ok ? 'text-emerald-700' : 'text-red-700'}`}>
                      <ChemText text={st.msg} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Thanh điều hướng dưới cùng (ở màn hình học sinh chỉ hiện sau khi nộp hoặc chế độ từng bước) */}
        {(!isStudentView || choiceSubmitted || (inputFeedback && !inputFeedback.incomplete) || effectiveMode === 'step') && (
        <StudentStickyActionBar
          isStudentView={isStudentView && (choiceSubmitted || (inputFeedback && !inputFeedback.incomplete))}
          className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100"
        >
          <div className="flex flex-wrap items-center gap-2">
            {!isStudentView && (
            <Button
              variant="theory"
              size="md"
              onClick={() => { setShowSolutionBox((v) => !v); playSound('click', soundEnabled); }}
              leftIcon={<Lightbulb className="w-4 h-4" />}
            >
              {showSolutionBox ? 'Ẩn lời giải' : 'Xem lời giải & Bản chất'}
            </Button>
            )}
            {item.topicId === 'g8_chat_du' && isItemAnswered && (
              <Button
                variant="theory"
                size="md"
                data-testid="mole-open-chatdu-modal-btn"
                onClick={() => { setChatDuModalOpen(true); playSound('click', soundEnabled); }}
                leftIcon={<Play className="w-4 h-4" />}
              >
                Xem mô phỏng
              </Button>
            )}
            <Button
              variant="secondary"
              size="md"
              onClick={() => { handleRedoCurrent(); playSound('click', soundEnabled); }}
              leftIcon={<RotateCcw className="w-4 h-4" />}
            >
              Làm lại
            </Button>
          </div>
        </StudentStickyActionBar>
        )}

        <ThanhCau
          index={safeIdx}
          total={filteredItems.length}
          statuses={baiLam.statuses}
          onChangeIndex={jump}
          canRedo={Boolean(choiceSubmitted || (inputFeedback && !inputFeedback.incomplete) || baiLam.statuses[safeIdx])}
          onRedo={handleRedoCurrent}
          soundEnabled={soundEnabled}
        />

        {item.stepByStepHint?.length > 0 && (
          <div className="space-y-2">
            <Button
              variant="amber"
              size="sm"
              data-testid="mole-hint-btn"
              onClick={() => { setShowHintBox((v) => !v); playSound('click', soundEnabled); }}
              leftIcon={<Lightbulb className="w-4 h-4" />}
            >
              {showHintBox ? 'Ẩn gợi ý' : 'Gợi ý từng bước'}
            </Button>
            {showHintBox && (
              <HintBox title="Gợi ý phương pháp giải" testId="mole-hint-box">
                {renderHintSteps(locGoiYChoHocSinh(item, item.stepByStepHint, { laGiaoVien }))}
              </HintBox>
            )}
          </div>
        )}

        {/* Hộp lời giải chi tiết */}
        {canViewAnswer && (showSolutionBox || (effectiveMode === 'choice' && choiceSubmitted) || (effectiveMode === 'input' && inputFeedback && !inputFeedback.incomplete)) && (
          <div data-testid="mole-solution-box" className="bg-[#FFFBEB] border border-amber-200 rounded-2xl p-4 space-y-2 chem-explanation-text text-[#92400E]">
            <div className="font-bold text-[#1B263B]">
              Đáp án chuẩn: <span className="text-[#C93C1B]"><ChemText text={canonicalAnswerDisplay} /></span>
            </div>
            {item.steps && item.steps.length > 0 ? (
              <ul className="list-disc list-inside space-y-1.5 text-[#1B263B]">
                {item.steps.map((s, i) => (
                  <li key={i}>
                    <b><ChemText text={s.label} />:</b>{' '}
                    <span
                      className="ct-trong"
                      dangerouslySetInnerHTML={{ __html: renderMoleStepFormulaHtml(s.formula) }}
                    />{' '}
                    = <b>{formatNumberVN(s.expected)} <ChemText text={s.unit} /></b>
                  </li>
                ))}
              </ul>
            ) : item.stepByStepHint && item.stepByStepHint.length > 0 ? (
              <ol className="list-decimal list-inside space-y-1 text-[#1B263B]">
                {item.stepByStepHint.map((s, i) => (
                  <li key={i}><ChemText text={s} /></li>
                ))}
              </ol>
            ) : null}
            <div className="text-xs sm:text-sm pt-1 border-t border-amber-200/70">
              <b className="text-emerald-800">Bản chất hóa học:</b> <ChemText text={item.coreExplanation} />
            </div>
          </div>
        )}
      </div>

      <QuickGuideCard
        steps={
          isGrade7Only
            ? [
                'Khối lượng phân tử (amu) bằng tổng khối lượng nguyên tử của các nguyên tố có trong phân tử.',
                'Tính phần trăm khối lượng nguyên tố: %A = (số nguyên tử A × khối lượng nguyên tử A) : khối lượng phân tử × 100%; ô đáp số nhận cả dấu phẩy và dấu chấm.',
              ]
            : [
                'Thể tích mol chất khí ở điều kiện chuẩn (25 °C, 1 bar) theo GDPT 2018 là V_m = 24,79 L/mol.',
                'Chọn chế độ "Giải từng bước" để luyện tư duy m → n → PTHH → kết quả, hoặc "Điền đáp số" để nhập nhanh giá trị kèm dấu phẩy/chấm.',
              ]
        }
      />
      <ModalShell
        open={chatDuModalOpen && item.topicId === 'g8_chat_du'}
        onClose={() => setChatDuModalOpen(false)}
        title="Mô phỏng: Chất hết, chất dư"
        subtitle="Tự đổi lượng chất và quan sát từng lượt phản ứng"
        size="xl"
        testId="mole-chatdu-modal"
      >
        <div data-modal-scroll="true" className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-3 sm:p-4 bg-[#F4F6F9]">
          <ChatDuPanel
            key={item.id}
            initialReactionId={CHAT_DU_QUESTION_TO_RX[item.id] || 'h2o2'}
            soundEnabled={soundEnabled}
            teacherMode={false}
            isStudentView={true}
            hideTeacherReveal={true}
          />
        </div>
      </ModalShell>
        </>
      )}
    </div>
  );
}
