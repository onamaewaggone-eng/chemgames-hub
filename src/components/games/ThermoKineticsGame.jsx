import React, { useState, useEffect, useMemo } from 'react';
import {
  Check,
  ArrowRight,
  RotateCcw,
  Filter,
  Sparkles,
  BookOpen,
  Eye,
  Lightbulb,
  AlertTriangle,
  CheckCircle2,
  Thermometer,
  Zap,
  Flame,
} from '../Icons';
import { TeacherPanel, EmptyFilterState, GameHUD, QuickGuideCard } from '../SharedUI';
import CurriculumFilterBar, { useCurriculumFilter } from '../CurriculumFilterBar';
import QuickCustomQuestionBar from '../shared/QuickCustomQuestionBar';
import EnthalpyInteractivePanel from './EnthalpyInteractivePanel';
import KineticsCollisionLabPanel from './KineticsCollisionLabPanel';
import { THERMO_KINETICS_MODES } from '../../data/thermoKineticsData';
import { playSound, useGameTimer, getChapterLabel, renderHintSteps } from '../../utils/helpers';

const DIFFICULTY_META = {
  1: { label: 'Mức 1 · Nhận biết', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  2: { label: 'Mức 2 · Thông hiểu', cls: 'bg-sky-50 text-sky-700 border-sky-200' },
  3: { label: 'Mức 3 · Vận dụng', cls: 'bg-amber-50 text-amber-800 border-amber-200' },
  4: { label: 'Mức 4 · Bẫy & Nâng cao', cls: 'bg-orange-50 text-[#E84A27] border-orange-200' },
  5: { label: 'Mức 5 · Thực tiễn / VDC', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
};

const MODE_BADGE_MAP = {
  choice: 'Dạng 1 · Trắc nghiệm nhiều lựa chọn',
  true_false: 'Dạng 2 · Đúng / Sai (4 ý)',
  short_answer: 'Dạng 3 · Tính toán trả lời ngắn',
};

/**
 * Xáo trộn xác định các phương án dựa trên item.id.
 */
export function getShuffledChoices(item) {
  const list = (item?.options || []).map((text, origIdx) => ({
    text,
    isCorrect: origIdx === (item.ans ?? 0),
  }));
  let hash = 0;
  for (let i = 0; i < (item?.id || '').length; i++) {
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
 * Chuẩn hóa số thập phân học sinh nhập (hỗ trợ dấu âm '-', '−', dấu ',' và khoảng trắng).
 */
export function parseShortAnswerNumber(raw) {
  if (typeof raw === 'number') return Number.isFinite(raw) ? raw : Number.NaN;
  if (typeof raw !== 'string') return Number.NaN;
  const cleaned = raw.trim().replace(/\s+/g, '').replace(/[−–]/g, '-').replace(/,/g, '.');
  if (!cleaned || !/^[+-]?(\d+\.?\d*|\.\d+)$/.test(cleaned)) return Number.NaN;
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : Number.NaN;
}

/**
 * Bộ chấm Đúng / Sai cho cả 3 dạng bài của ThermoKineticsGame (Game 16).
 */
export function evaluateThermoKineticsAnswer(item, payload) {
  if (!item) return { ok: false, msg: 'Không tìm thấy câu hỏi.' };

  if (item.mode === 'choice') {
    if (!payload) {
      return {
        ok: false,
        incomplete: true,
        msg: 'Vui lòng chọn một phương án trả lời trước khi bấm Nộp bài.',
      };
    }
    const isCorrect = Boolean(payload?.isCorrect);
    const rightText = item.options?.[item.ans ?? 0] || '';
    if (isCorrect) {
      return { ok: true, msg: '✓ Đúng — Bạn đã nắm vững bản chất nhiệt động học / động học phản ứng.' };
    }
    return {
      ok: false,
      msg: `✗ Sai — Đáp án chuẩn: ${rightText}.`,
    };
  }

  if (item.mode === 'true_false') {
    const answers = payload || {};
    const statements = item.statements || [];
    const missing = statements.filter((st) => typeof answers[st.id] !== 'boolean');
    if (missing.length > 0) {
      return {
        ok: false,
        incomplete: true,
        msg: `Hãy chọn Đúng hoặc Sai cho đủ cả 4 ý (còn thiếu ${missing.length} ý).`,
      };
    }
    let correctCount = 0;
    statements.forEach((st) => {
      if (answers[st.id] === st.isTrue) correctCount += 1;
    });
    if (correctCount === statements.length) {
      return {
        ok: true,
        correctCount,
        totalCount: statements.length,
        msg: 'Xuất sắc! Bạn xác định đúng cả 4/4 nhận định.',
      };
    }
    return {
      ok: false,
      correctCount,
      totalCount: statements.length,
      msg: `Bạn làm đúng ${correctCount}/${statements.length} ý. Hãy rà soát kĩ các bẫy bên dưới.`,
    };
  }

  if (item.mode === 'short_answer') {
    const num = parseShortAnswerNumber(payload);
    if (Number.isNaN(num)) {
      return {
        ok: false,
        incomplete: true,
        msg: 'Hãy nhập một giá trị số hợp lệ (có thể dùng dấu trừ − hoặc dấu phẩy ,).',
      };
    }
    const tol = typeof item.tolerance === 'number' ? item.tolerance : 0.05;
    const ok = Math.abs(num - Number(item.answer)) <= tol;
    const displayAns = `${String(item.answer).replace('.', ',')}${item.unit ? ` ${item.unit}` : ''}`;
    if (ok) {
      return { ok: true, msg: `Chính xác! Kết quả đúng là ${displayAns}.` };
    }
    return {
      ok: false,
      msg: `Chưa đúng (bạn nhập ${String(num).replace('.', ',')}${item.unit ? ` ${item.unit}` : ''}). Đáp án chuẩn: ${displayAns}.`,
    };
  }

  return { ok: false, msg: 'Dạng bài chưa hỗ trợ.' };
}

/* ==================== SƠ ĐỒ SVG TRỰC QUAN (100% UNICODE) ==================== */

export function EnthalpyDiagramSvg() {
  return (
    <svg viewBox="0 0 640 210" className="w-full h-auto bg-white rounded-2xl border border-slate-200 p-2" role="img" aria-label="Giản đồ biến thiên enthalpy phản ứng tỏa nhiệt và thu nhiệt">
      {/* Trái: Phản ứng tỏa nhiệt ΔᵣH° < 0 (đi xuống) */}
      <g>
        <rect x="10" y="10" width="295" height="190" rx="14" fill="#FFF7ED" stroke="#FED7AA" strokeWidth="1.5" />
        <text x="157" y="30" textAnchor="middle" fontSize="12" fontWeight="900" fill="#9A3412">
          Phản ứng TỎA NHIỆT (ΔᵣH°₂₉₈ &lt; 0)
        </text>
        {/* Trục */}
        <line x1="42" y1="45" x2="42" y2="178" stroke="#64748B" strokeWidth="1.5" />
        <polygon points="42,40 38,48 46,48" fill="#64748B" />
        <text x="35" y="54" textAnchor="end" fontSize="10" fontWeight="800" fill="#475569">H</text>
        <line x1="42" y1="178" x2="285" y2="178" stroke="#64748B" strokeWidth="1.5" />
        <text x="282" y="191" textAnchor="end" fontSize="9.5" fontWeight="700" fill="#64748B">Tiến trình PƯ</text>

        {/* Bậc Chất đầu cao */}
        <line x1="60" y1="74" x2="140" y2="74" stroke="#1B263B" strokeWidth="3.5" strokeLinecap="round" />
        <text x="100" y="65" textAnchor="middle" fontSize="11" fontWeight="900" fill="#1B263B">Chất đầu (ΣΔfH° cao)</text>

        {/* Bậc Sản phẩm thấp */}
        <line x1="185" y1="146" x2="270" y2="146" stroke="#059669" strokeWidth="3.5" strokeLinecap="round" />
        <text x="227" y="164" textAnchor="middle" fontSize="11" fontWeight="900" fill="#065F46">Sản phẩm (ΣΔfH° thấp)</text>

        {/* Đường nối chênh lệch */}
        <line x1="140" y1="74" x2="185" y2="146" stroke="#CBD5E1" strokeWidth="1.5" strokeDasharray="4 3" />
        <line x1="140" y1="74" x2="188" y2="74" stroke="#94A3B8" strokeWidth="1" strokeDasharray="3 3" />

        {/* Mũi tên đi xuống */}
        <line x1="162" y1="76" x2="162" y2="141" stroke="#E84A27" strokeWidth="2.5" />
        <polygon points="162,146 157,137 167,137" fill="#E84A27" />
        <rect x="171" y="96" width="114" height="26" rx="6" fill="#FFEDD5" stroke="#FB923C" />
        <text x="228" y="113" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#C2410C">
          Đi xuống: Tỏa nhiệt (−)
        </text>
      </g>

      {/* Phải: Phản ứng thu nhiệt ΔᵣH° > 0 (đi lên) */}
      <g>
        <rect x="335" y="10" width="295" height="190" rx="14" fill="#EFF6FF" stroke="#BFDBFE" strokeWidth="1.5" />
        <text x="482" y="30" textAnchor="middle" fontSize="12" fontWeight="900" fill="#1E40AF">
          Phản ứng THU NHIỆT (ΔᵣH°₂₉₈ &gt; 0)
        </text>
        {/* Trục */}
        <line x1="367" y1="45" x2="367" y2="178" stroke="#64748B" strokeWidth="1.5" />
        <polygon points="367,40 363,48 371,48" fill="#64748B" />
        <text x="360" y="54" textAnchor="end" fontSize="10" fontWeight="800" fill="#475569">H</text>
        <line x1="367" y1="178" x2="610" y2="178" stroke="#64748B" strokeWidth="1.5" />
        <text x="607" y="191" textAnchor="end" fontSize="9.5" fontWeight="700" fill="#64748B">Tiến trình PƯ</text>

        {/* Bậc Chất đầu thấp */}
        <line x1="385" y1="146" x2="465" y2="146" stroke="#1B263B" strokeWidth="3.5" strokeLinecap="round" />
        <text x="425" y="164" textAnchor="middle" fontSize="11" fontWeight="900" fill="#1B263B">Chất đầu (ΣΔfH° thấp)</text>

        {/* Bậc Sản phẩm cao */}
        <line x1="510" y1="74" x2="595" y2="74" stroke="#2563EB" strokeWidth="3.5" strokeLinecap="round" />
        <text x="552" y="65" textAnchor="middle" fontSize="11" fontWeight="900" fill="#1D4ED8">Sản phẩm (ΣΔfH° cao)</text>

        {/* Đường nối */}
        <line x1="465" y1="146" x2="510" y2="74" stroke="#CBD5E1" strokeWidth="1.5" strokeDasharray="4 3" />
        <line x1="465" y1="74" x2="510" y2="74" stroke="#94A3B8" strokeWidth="1" strokeDasharray="3 3" />

        {/* Mũi tên đi lên */}
        <line x1="487" y1="144" x2="487" y2="80" stroke="#2563EB" strokeWidth="2.5" />
        <polygon points="487,74 482,83 492,83" fill="#2563EB" />
        <rect x="496" y="98" width="114" height="26" rx="6" fill="#DBEAFE" stroke="#60A5FA" />
        <text x="553" y="115" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#1D4ED8">
          Đi lên: Thu nhiệt (+)
        </text>
      </g>
    </svg>
  );
}

export function CatalystActivationSvg() {
  return (
    <svg viewBox="0 0 600 225" className="w-full h-auto bg-white rounded-2xl border border-slate-200 p-2" role="img" aria-label="Giản đồ năng lượng hoạt hóa Ea có xúc tác và không xúc tác">
      <rect x="8" y="8" width="584" height="209" rx="14" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
      <text x="300" y="29" textAnchor="middle" fontSize="12.5" fontWeight="900" fill="#1B263B">
        Giản đồ Hàng rào Năng lượng Hoạt hóa (E_a): Chất xúc tác vs Không xúc tác
      </text>

      {/* Trục tọa độ */}
      <line x1="56" y1="45" x2="56" y2="195" stroke="#475569" strokeWidth="1.8" />
      <polygon points="56,39 51,48 61,48" fill="#475569" />
      <text x="48" y="52" textAnchor="end" fontSize="10.5" fontWeight="800" fill="#1B263B">Thế năng</text>
      <line x1="56" y1="195" x2="565" y2="195" stroke="#475569" strokeWidth="1.8" />
      <text x="560" y="209" textAnchor="end" fontSize="10" fontWeight="700" fill="#475569">Tiến trình phản ứng</text>

      {/* Đường mức chất đầu & sản phẩm */}
      <line x1="76" y1="120" x2="365" y2="120" stroke="#94A3B8" strokeWidth="1.2" strokeDasharray="4 4" />
      <line x1="76" y1="120" x2="145" y2="120" stroke="#1B263B" strokeWidth="3.5" strokeLinecap="round" />
      <text x="110" y="137" textAnchor="middle" fontSize="11" fontWeight="900" fill="#1B263B">Chất đầu</text>

      <line x1="395" y1="170" x2="535" y2="170" stroke="#1B263B" strokeWidth="3.5" strokeLinecap="round" />
      <text x="468" y="186" textAnchor="middle" fontSize="11" fontWeight="900" fill="#1B263B">Sản phẩm</text>

      {/* Đường cong KHÔNG xúc tác (đỉnh cao) */}
      <path
        d="M 145 120 C 205 120, 225 46, 275 46 C 325 46, 355 170, 395 170"
        fill="none"
        stroke="#E84A27"
        strokeWidth="3.2"
      />
      {/* Đường cong CÓ xúc tác (đỉnh thấp hơn) */}
      <path
        d="M 145 120 C 205 120, 225 84, 275 84 C 325 84, 355 170, 395 170"
        fill="none"
        stroke="#10B981"
        strokeWidth="3.2"
        strokeDasharray="7 4"
      />

      {/* Mũi tên E_a không XT */}
      <line x1="255" y1="120" x2="255" y2="51" stroke="#E84A27" strokeWidth="2" />
      <polygon points="255,46 250,54 260,54" fill="#E84A27" />
      <text x="215" y="64" textAnchor="end" fontSize="10.5" fontWeight="900" fill="#C2410C">E_a (không XT)</text>

      {/* Mũi tên E_a' có XT */}
      <line x1="295" y1="120" x2="295" y2="89" stroke="#059669" strokeWidth="2" />
      <polygon points="295,84 290,92 300,92" fill="#059669" />
      <text x="312" y="94" textAnchor="start" fontSize="10.5" fontWeight="900" fill="#047857">E_a' (có XT · Thấp hơn)</text>

      {/* Khoảng ΔᵣH° giữ nguyên */}
      <line x1="425" y1="120" x2="425" y2="165" stroke="#2563EB" strokeWidth="2" />
      <polygon points="425,170 420,161 430,161" fill="#2563EB" />
      <line x1="365" y1="120" x2="445" y2="120" stroke="#60A5FA" strokeWidth="1" strokeDasharray="3 3" />
      <rect x="434" y="131" width="146" height="24" rx="6" fill="#EFF6FF" stroke="#60A5FA" />
      <text x="507" y="147" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#1D4ED8">
        ΔᵣH°₂₉₈ KHÔNG ĐỔI
      </text>
    </svg>
  );
}

export function KineticsCurveSvg() {
  return (
    <svg viewBox="0 0 640 215" className="w-full h-auto bg-white rounded-2xl border border-slate-200 p-2" role="img" aria-label="Đồ thị động học nồng độ và thể tích khí theo thời gian">
      <rect x="6" y="6" width="628" height="203" rx="14" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />

      {/* Biểu đồ trái: Chất tham gia vs Sản phẩm */}
      <g>
        <rect x="16" y="14" width="294" height="186" rx="12" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.2" />
        <text x="163" y="33" textAnchor="middle" fontSize="11" fontWeight="900" fill="#1B263B">
          Biến thiên Nồng độ theo thời gian (t)
        </text>
        <line x1="48" y1="45" x2="48" y2="176" stroke="#64748B" strokeWidth="1.5" />
        <polygon points="48,40 44,48 52,48" fill="#64748B" />
        <text x="41" y="52" textAnchor="end" fontSize="9.5" fontWeight="800" fill="#475569">C</text>
        <line x1="48" y1="176" x2="292" y2="176" stroke="#64748B" strokeWidth="1.5" />
        <text x="288" y="190" textAnchor="end" fontSize="9.5" fontWeight="700" fill="#64748B">t (thời gian)</text>

        {/* Chất tham gia giảm dần */}
        <path d="M 52 62 Q 110 142 275 162" fill="none" stroke="#E84A27" strokeWidth="3" strokeLinecap="round" />
        <text x="150" y="96" fontSize="10" fontWeight="900" fill="#C2410C">Chất đầu (giảm dần)</text>

        {/* Sản phẩm tăng dần rồi đi ngang */}
        <path d="M 52 174 Q 110 88 275 68" fill="none" stroke="#059669" strokeWidth="3" strokeLinecap="round" />
        <text x="165" y="62" fontSize="10" fontWeight="900" fill="#047857">Sản phẩm (tăng → ngang)</text>

        <line x1="215" y1="50" x2="215" y2="176" stroke="#94A3B8" strokeWidth="1.2" strokeDasharray="4 3" />
        <text x="215" y="190" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#64748B">t_dừng (v = 0)</text>
      </g>

      {/* Biểu đồ phải: Zn bột vs Zn hạt / MnO₂ vs Fe₂O₃ */}
      <g>
        <rect x="330" y="14" width="294" height="186" rx="12" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.2" />
        <text x="477" y="33" textAnchor="middle" fontSize="11" fontWeight="900" fill="#1B263B">
          Zn bột / MnO₂ vs Zn hạt / Fe₂O₃ (Cùng lượng)
        </text>
        <line x1="364" y1="45" x2="364" y2="176" stroke="#64748B" strokeWidth="1.5" />
        <polygon points="364,40 360,48 368,48" fill="#64748B" />
        <text x="357" y="52" textAnchor="end" fontSize="9.5" fontWeight="800" fill="#475569">V khí</text>
        <line x1="364" y1="176" x2="608" y2="176" stroke="#64748B" strokeWidth="1.5" />
        <text x="604" y="190" textAnchor="end" fontSize="9.5" fontWeight="700" fill="#64748B">t (thời gian)</text>

        {/* Đường cực đại chung */}
        <line x1="364" y1="68" x2="604" y2="68" stroke="#64748B" strokeWidth="1.2" strokeDasharray="4 3" />
        <text x="405" y="61" fontSize="9.5" fontWeight="900" fill="#334155">V_max BẰNG NHAU</text>

        {/* Zn bột / MnO₂ nhanh (dốc đứng) */}
        <path d="M 366 174 Q 394 74 448 69 L 600 68" fill="none" stroke="#E84A27" strokeWidth="3" strokeLinecap="round" />
        <text x="415" y="98" fontSize="9.5" fontWeight="900" fill="#C2410C">Zn bột / MnO₂ (Nhanh)</text>

        {/* Zn hạt / Fe₂O₃ chậm (thoải hơn nhưng về cùng V_max) */}
        <path d="M 366 174 Q 445 122 555 71 L 600 68" fill="none" stroke="#2563EB" strokeWidth="2.8" strokeDasharray="6 3" strokeLinecap="round" />
        <text x="488" y="144" fontSize="9.5" fontWeight="900" fill="#1D4ED8">Zn hạt / Fe₂O₃ (Chậm)</text>
      </g>
    </svg>
  );
}

/* ==================== TAB LÝ THUYẾT TRỰC QUAN (CLICK-TO-EXPAND) ==================== */

const THEORY_CARDS = [
  {
    id: 'c5_diagram',
    chapterTag: 'Chương 5 · Năng lượng hóa học',
    title: 'Phân biệt Tỏa nhiệt (ΔᵣH° < 0) vs Thu nhiệt (ΔᵣH° > 0) & Giản đồ SVG',
    summary: 'Tỏa nhiệt giải phóng nhiệt ra môi trường (bậc sản phẩm thấp hơn ⇒ ΔᵣH° < 0); Thu nhiệt nhận nhiệt làm lạnh xung quanh (bậc sản phẩm cao hơn ⇒ ΔᵣH° > 0).',
    badge: 'Giản đồ SVG đi xuống / đi lên',
  },
  {
    id: 'c5_formulas',
    chapterTag: 'Chương 5 · Năng lượng hóa học',
    title: '2 Công thức tính ΔᵣH°₂₉₈ (theo ΔfH° vs E_b) & Bẫy đơn chất bền',
    summary: 'Nhớ quy tắc ngược chiều trừ: ΔfH° lấy (Sản phẩm − Chất đầu), còn Năng lượng liên kết E_b lấy (Chất đầu − Sản phẩm).',
    badge: 'ΔfH° = 0 với đơn chất bền nhất',
  },
  {
    id: 'c6_rate_law',
    chapterTag: 'Chương 6 · Tốc độ phản ứng',
    title: 'Tốc độ trung bình v_tb, Tác dụng khối lượng & Hệ số Van\'t Hoff γ',
    summary: 'v_tb = (−1/a)·ΔC_A/Δt = (+1/p)·ΔC_P/Δt; v = k·C_Aᵃ·C_Bᵇ; tăng 10 °C thì tốc độ tăng γ lần: v₂/v₁ = γ^((T₂−T₁)/10).',
    badge: 'Bẫy tăng V dung dịch ≠ tăng [C]',
  },
  {
    id: 'c6_catalyst',
    chapterTag: 'Chương 6 · Động học & Xúc tác',
    title: 'Hàng rào E_a, Đồ thị Xúc tác vs Không xúc tác & Bẫy Tia lửa điện',
    summary: 'Chất xúc tác hạ thấp đỉnh năng lượng hoạt hóa E_a nhưng GIỮ NGUYÊN ΔᵣH°₂₉₈; tia lửa điện chỉ cấp nhiệt khơi mào, KHÔNG phải chất xúc tác!',
    badge: 'Giản đồ SVG E_a & ΔᵣH°',
  },
  {
    id: 'c6_curves',
    chapterTag: 'Chương 6 · Đồ thị động học thực nghiệm',
    title: 'Đọc đồ thị Nồng độ / Thể tích khí V(t): Zn bột vs Zn hạt & Xúc tác MnO₂ vs Fe₂O₃',
    summary: 'Độ dốc phản ánh tốc độ (chạm đỉnh sớm hơn), nhưng nếu cùng lượng chất hạn chế thì đường cong cuối cùng dừng ở CÙNG một độ cao V_max!',
    badge: 'Đồ thị SVG động học V(t)',
  },
];

export function ThermoKineticsTheoryPanel({
  soundEnabled,
  onStartPractice,
  initialOpenId = null,
}) {
  const [openId, setOpenId] = useState(initialOpenId);

  const toggleCard = (id) => {
    setOpenId((prev) => (prev === id ? null : id));
    playSound('click', soundEnabled);
  };

  return (
    <div className="space-y-4" data-testid="tk-theory-panel">
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#E84A27]">
            Hóa học 10 KNTT · Chương 5 &amp; Chương 6
          </div>
          <h2 className="text-lg sm:text-xl font-black text-[#1B263B]">
            Năng lượng Hóa học &amp; Tốc độ Phản ứng (Nhiệt động – Động học)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Chế độ thu gọn mặc định: bấm vào từng thẻ bên dưới để bung giản đồ SVG, công thức và các bẫy hay gặp.
          </p>
        </div>
        <button
          type="button"
          onClick={onStartPractice}
          className="px-4 py-2.5 rounded-xl bg-[#E84A27] hover:bg-[#d13f1e] text-white text-xs sm:text-sm font-extrabold cursor-pointer flex items-center gap-1.5 shadow-xs transition"
        >
          <span>Vào Bài tập Luyện tập</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      <div className="space-y-3">
        {THEORY_CARDS.map((card, index) => {
          const isOpen = openId === card.id;
          return (
            <div
              key={card.id}
              className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden"
            >
              <div className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 bg-white">
                <div className="space-y-1 flex-1 min-w-[240px]">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="w-6 h-6 rounded-lg bg-[#1B263B] text-amber-300 text-xs font-black flex items-center justify-center">
                      {index + 1}
                    </span>
                    <span className="text-[11px] font-extrabold uppercase tracking-wide text-[#E84A27]">
                      {card.chapterTag}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-900 text-[10px] font-extrabold">
                      {card.badge}
                    </span>
                  </div>
                  <h3 className="text-sm sm:text-base font-black text-[#1B263B]">
                    {card.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{card.summary}</p>
                </div>
                <button
                  type="button"
                  data-testid={`tk-theory-toggle-${card.id}`}
                  onClick={() => toggleCard(card.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-extrabold border-2 cursor-pointer transition shrink-0 ${
                    isOpen
                      ? 'bg-[#1B263B] text-white border-[#1B263B]'
                      : 'bg-slate-50 text-[#E84A27] border-orange-200 hover:border-[#E84A27]'
                  }`}
                >
                  {isOpen ? '▴ Thu gọn' : '▾ Xem giản đồ & chi tiết'}
                </button>
              </div>

              {isOpen && (
                <div
                  className="p-4 sm:p-5 bg-[#F4F6F9] border-t border-slate-200 space-y-3 text-xs text-slate-700 leading-relaxed"
                  data-testid={`tk-theory-detail-${card.id}`}
                >
                  {card.id === 'c5_diagram' && (
                    <>
                      <EnthalpyDiagramSvg />
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className="bg-orange-50/80 border border-orange-200 rounded-xl p-3 space-y-1">
                          <div className="font-black text-orange-900">🔥 Phản ứng Tỏa nhiệt (ΔᵣH°₂₉₈ &lt; 0)</div>
                          <div>• Giải phóng nhiệt làm <b>nóng</b> môi trường (lon cà phê tự nóng CaO + H₂O: ΔᵣH° = −63,7 kJ/mol; đốt gas C₃H₈/C₄H₁₀).</div>
                          <div>• Giản đồ đi <b>xuống</b> vì sản phẩm bền hơn, mức năng lượng thấp hơn chất đầu.</div>
                        </div>
                        <div className="bg-blue-50/80 border border-blue-200 rounded-xl p-3 space-y-1">
                          <div className="font-black text-blue-900">❄️ Phản ứng Thu nhiệt (ΔᵣH°₂₉₈ &gt; 0)</div>
                          <div>• Hấp thụ nhiệt từ môi trường (túi chườm lạnh hòa tan NH₄NO₃: ΔᵣH° = +26,0 kJ/mol; nung đá vôi CaCO₃).</div>
                          <div>• Giản đồ đi <b>lên</b> vì sản phẩm có năng lượng cao hơn chất đầu, cần cung cấp nhiệt liên tục.</div>
                        </div>
                      </div>
                    </>
                  )}

                  {card.id === 'c5_formulas' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="bg-white border border-slate-200 rounded-xl p-3.5 space-y-1.5">
                        <div className="font-black text-[#1B263B]">1. Tính theo Enthalpy tạo thành chuẩn (ΔfH°₂₉₈)</div>
                        <div className="px-2.5 py-1.5 rounded-lg bg-slate-100 font-extrabold text-[#E84A27]">
                          ΔᵣH°₂₉₈ = Σ a·ΔfH°₂₉₈(sản phẩm) − Σ b·ΔfH°₂₉₈(chất đầu)
                        </div>
                        <div>• Nhớ quy ước: ΔfH°₂₉₈ = <b>0</b> chỉ đúng cho dạng bền nhất ở 25 °C, 1 bar: <b>C(graphite)</b>, <b>Br₂(l)</b>, <b>Hg(l)</b>, <b>O₂(g)</b>, <b>Cl₂(g)</b> (còn kim cương, O₃, Br₂(g) khác 0!).</div>
                      </div>
                      <div className="bg-white border border-slate-200 rounded-xl p-3.5 space-y-1.5">
                        <div className="font-black text-[#1B263B]">2. Tính theo Năng lượng liên kết (E_b, chất khí)</div>
                        <div className="px-2.5 py-1.5 rounded-lg bg-slate-100 font-extrabold text-[#1B263B]">
                          ΔᵣH°₂₉₈ = Σ E_b(chất đầu) − Σ E_b(sản phẩm)
                        </div>
                        <div>• Đếm đủ liên kết bị đứt bên trái (thu năng lượng) trừ đi năng lượng tỏa ra khi hình thành liên kết bên phải. Đảo chiều phương trình ⇒ đảo dấu ΔᵣH°!</div>
                        <div>• <b>Bẫy điều kiện:</b> Công thức <b>E_b</b> chỉ áp dụng chuẩn cho phản ứng cộng hóa trị ở <b>thể khí (g)</b>; nếu có chất rắn/lỏng (Fe₂O₃, Fe...) phải dùng <b>ΔfH°₂₉₈</b> hoặc <b>hệ quả định luật Hess</b>!</div>
                      </div>
                    </div>
                  )}

                  {card.id === 'c6_rate_law' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="bg-white border border-slate-200 rounded-xl p-3.5 space-y-1.5">
                        <div className="font-black text-[#1B263B]">Tốc độ trung bình &amp; Định luật tác dụng khối lượng</div>
                        <div className="px-2.5 py-1.5 rounded-lg bg-slate-100 font-extrabold text-[#1B263B]">
                          v_tb = −(1/a)·(ΔC_A/Δt) = +(1/p)·(ΔC_P/Δt) ··· v = k·C_Aᵃ·C_Bᵇ
                        </div>
                        <div>• Hằng số tốc độ k <b>chỉ phụ thuộc nhiệt độ và bản chất chất</b> (không phụ thuộc nồng độ!).</div>
                        <div>• Bẫy: tăng gấp đôi thể tích dung dịch nhưng giữ nguyên nồng độ [HCl] 1 M ⇒ tốc độ ban đầu <b>không đổi</b>. Chất rắn (<b>(s)</b>) không viết vào biểu thức v = k·...</div>
                      </div>
                      <div className="bg-white border border-slate-200 rounded-xl p-3.5 space-y-1.5">
                        <div className="font-black text-[#1B263B]">Hệ số nhiệt độ Van't Hoff (γ)</div>
                        <div className="px-2.5 py-1.5 rounded-lg bg-amber-50 border border-amber-200 font-extrabold text-amber-950">
                          v₂ / v₁ = t₁ / t₂ = γ^((T₂ − T₁) / 10)
                        </div>
                        <div>• Thời gian hoàn thành phản ứng <b>tỉ lệ nghịch</b> với tốc độ v: tăng tốc γ² = 9 lần ⇒ thời gian giảm đi 9 lần (VD: 27 phút → 3 phút).</div>
                      </div>
                    </div>
                  )}

                  {card.id === 'c6_catalyst' && (
                    <>
                      <CatalystActivationSvg />
                      <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 space-y-1 text-amber-950">
                        <div className="font-black">⚠️ Bẫy kinh điển: "Tia lửa điện CÓ PHẢI chất xúc tác?"</div>
                        <div>
                          • <b>KHÔNG!</b> Bật tia lửa điện hay dùng que đóm châm lửa chỉ cung cấp nhiệt khơi mào để một số phân tử vượt qua hàng rào E_a cao (phản ứng H₂ + O₂ tự tỏa nhiệt duy trì tiếp).
                        </div>
                        <div>
                          • <b>Chất xúc tác (như MnO₂ trong 2H₂O₂ → 2H₂O + O₂)</b> trực tiếp tham gia bước trung gian mở lối đi mới có đỉnh <b>E_a thấp hơn</b>, giữ nguyên lượng sau phản ứng và <b>KHÔNG làm thay đổi ΔᵣH°₂₉₈</b>.
                        </div>
                      </div>
                    </>
                  )}

                  {card.id === 'c6_curves' && (
                    <>
                      <KineticsCurveSvg />
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className="bg-white border border-slate-200 rounded-xl p-3 space-y-1">
                          <div className="font-black text-[#1B263B]">1. Phân biệt đường Chất đầu vs Sản phẩm</div>
                          <div>• Đường <b>Chất tham gia</b> đi xuống rồi thoải dần; đường <b>Sản phẩm</b> xuất phát từ 0 đi lên rồi <b>nằm ngang (v = 0)</b> khi phản ứng kết thúc.</div>
                        </div>
                        <div className="bg-white border border-slate-200 rounded-xl p-3 space-y-1">
                          <div className="font-black text-[#1B263B]">2. Độ dốc vs Điểm dừng cực đại V_max</div>
                          <div>• <b>Zn bột</b> (diện tích tiếp xúc lớn) hay xúc tác tốt hơn (<b>MnO₂</b> so với <b>Fe₂O₃</b>) chỉ làm đường cong dốc hơn (về đích sớm hơn), <b>tổng V_max cuối không đổi</b> nếu cùng lượng chất ban đầu!</div>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ==================== COMPONENT CHÍNH: THERMOKINETICS GAME (GAME 16) ==================== */
export default function ThermoKineticsGame({
  items,
  onScore,
  soundEnabled,
  teacherMode = false,
  isTeacher = false,
  globalStreak = 0,
  gradeFilter = 'all',
  initialSectionTab = 'practice',
}) {
  const {
    filteredItems: curriculumItems,
    resetCurriculumFilter,
    filterProps,
  } = useCurriculumFilter(items, { gradeFilter });

  const [sectionTab, setSectionTab] = useState(initialSectionTab); // 'enthalpy_lab' | 'kinetics_lab' | 'practice' | 'theory'
  useEffect(() => {
    if (['enthalpy_lab', 'kinetics_lab', 'practice', 'theory'].includes(initialSectionTab)) {
      setSectionTab(initialSectionTab);
    }
  }, [initialSectionTab]);
  const [modeFilter, setModeFilter] = useState('all');
  const [idx, setIdx] = useState(0);
  const [localScore, setLocalScore] = useState(0);
  const [scoredIds, setScoredIds] = useState(() => new Set());
  const timer = useGameTimer(420);

  const [pickedOptIdx, setPickedOptIdx] = useState(null);
  const [tfAnswers, setTfAnswers] = useState({});
  const [shortInput, setShortInput] = useState('');
  const [submitState, setSubmitState] = useState(null);
  const [showHint, setShowHint] = useState(false);

  const filteredItems = useMemo(() => {
    if (modeFilter === 'all') return curriculumItems;
    return curriculumItems.filter((it) => it.mode === modeFilter);
  }, [curriculumItems, modeFilter]);

  const modeCounts = useMemo(() => {
    const counts = { all: curriculumItems.length, choice: 0, true_false: 0, short_answer: 0 };
    curriculumItems.forEach((it) => {
      if (counts[it.mode] !== undefined) counts[it.mode] += 1;
    });
    return counts;
  }, [curriculumItems]);

  const resetAttemptState = () => {
    setPickedOptIdx(null);
    setTfAnswers({});
    setShortInput('');
    setSubmitState(null);
    setShowHint(false);
  };

  const filterKey = useMemo(
    () => `${modeFilter}_${filteredItems.map((it) => it.id).join('|')}`,
    [modeFilter, filteredItems],
  );

  useEffect(() => {
    setIdx(0);
    resetAttemptState();
  }, [filterKey]);

  const safeIdx = filteredItems.length ? Math.min(idx, filteredItems.length - 1) : 0;
  const item = filteredItems[safeIdx] || null;
  const shuffledChoices = useMemo(() => getShuffledChoices(item), [item]);

  const jumpTo = (nextIdx) => {
    setIdx(nextIdx);
    resetAttemptState();
    playSound('click', soundEnabled);
  };

  const awardQuestionPoints = (targetItem, points) => {
    if (!targetItem) return;
    if (!scoredIds.has(targetItem.id)) {
      setLocalScore((s) => s + points);
      setScoredIds((prev) => new Set(prev).add(targetItem.id));
    }
    onScore?.(points, true, {
      id: targetItem.id,
      topic: targetItem.topicName || 'Năng lượng & Tốc độ phản ứng',
      title: targetItem.title,
    });
  };

  const handleSelectChoice = (cIdx) => {
    if (!item || isFinalSubmitted) return;
    setPickedOptIdx(cIdx);
    setSubmitState(null);
    playSound('click', soundEnabled);
  };

  const handleSubmitChoice = () => {
    if (!item) return;
    if (pickedOptIdx === null) {
      setSubmitState(evaluateThermoKineticsAnswer(item, null));
      playSound('wrong', soundEnabled);
      return;
    }
    const picked = shuffledChoices[pickedOptIdx];
    const res = evaluateThermoKineticsAnswer(item, picked);
    setSubmitState(res);
    if (res.ok) {
      playSound('correct', soundEnabled);
      awardQuestionPoints(item, 10);
    } else {
      playSound('wrong', soundEnabled);
      onScore?.(0, false, {
        id: item.id,
        topic: item.topicName || 'Năng lượng & Tốc độ phản ứng',
        title: item.title,
        misconception: item.misconception || res.msg,
      });
    }
  };

  const handleSubmitTrueFalse = () => {
    if (!item) return;
    const res = evaluateThermoKineticsAnswer(item, tfAnswers);
    setSubmitState(res);
    if (res.incomplete) {
      playSound('wrong', soundEnabled);
      return;
    }
    if (res.ok) {
      playSound('correct', soundEnabled);
      awardQuestionPoints(item, 20);
    } else {
      playSound('wrong', soundEnabled);
      const pts = (res.correctCount || 0) >= 3 ? 10 : 0;
      if (pts > 0) {
        awardQuestionPoints(item, pts);
      } else {
        onScore?.(0, false, {
          id: item.id,
          topic: item.topicName || 'Năng lượng & Tốc độ (Đúng/Sai)',
          title: item.title,
          misconception: item.misconception || res.msg,
        });
      }
    }
  };

  const handleSubmitShort = () => {
    if (!item) return;
    const res = evaluateThermoKineticsAnswer(item, shortInput);
    setSubmitState(res);
    if (res.incomplete) {
      playSound('wrong', soundEnabled);
      return;
    }
    if (res.ok) {
      playSound('correct', soundEnabled);
      awardQuestionPoints(item, 15);
    } else {
      playSound('wrong', soundEnabled);
      onScore?.(0, false, {
        id: item.id,
        topic: item.topicName || 'Năng lượng & Tốc độ (Tính toán)',
        title: item.title,
        misconception: item.misconception || res.msg,
      });
    }
  };

  const handleTeacherSolve = () => {
    if (!teacherMode || !item) return;
    if (item.mode === 'choice') {
      const rightIdx = shuffledChoices.findIndex((c) => c.isCorrect);
      setPickedOptIdx(rightIdx >= 0 ? rightIdx : 0);
      setSubmitState({ ok: true, msg: `Đáp án mẫu (GV): ${item.options?.[item.ans ?? 0]}` });
    } else if (item.mode === 'true_false') {
      const filled = {};
      (item.statements || []).forEach((st) => { filled[st.id] = st.isTrue; });
      setTfAnswers(filled);
      setSubmitState({ ok: true, correctCount: 4, totalCount: 4, msg: 'Đã hiện đáp án mẫu 4 ý (Đúng/Sai).' });
    } else if (item.mode === 'short_answer') {
      setShortInput(String(item.answer).replace('.', ','));
      setSubmitState({
        ok: true,
        msg: `Đáp án mẫu (GV): ${String(item.answer).replace('.', ',')}${item.unit ? ` ${item.unit}` : ''}.`,
      });
    }
    playSound('snap', soundEnabled);
  };

  const diffMeta = DIFFICULTY_META[item?.difficulty] || DIFFICULTY_META[2];
  const isFinalSubmitted = Boolean(submitState && !submitState.incomplete);

  return (
    <div className="space-y-4">
      <GameHUD
        label={
          sectionTab === 'enthalpy_lab'
            ? 'Hóa học 10 KNTT · Ch. 5 • Sơ đồ Enthalpy & Bẫy Δ_fH° vs E_b'
            : sectionTab === 'kinetics_lab'
              ? "Hóa học 10 KNTT · Ch. 6 • Buồng Va chạm (5 yếu tố) & Van't Hoff"
              : sectionTab === 'theory'
                ? 'Hóa học 10 KNTT · Ch. 5 & Ch. 6 • Lý thuyết trực quan'
                : item
                  ? `Lớp ${item.grade} • ${MODE_BADGE_MAP[item.mode] || 'Luyện tập'}`
                  : 'Năng lượng Hóa học & Tốc độ Phản ứng'
        }
        title={
          sectionTab === 'enthalpy_lab'
            ? 'Sơ đồ Mức Năng lượng 2 Con đường'
            : sectionTab === 'kinetics_lab'
              ? "Mô phỏng Va chạm 60fps & Van't Hoff"
              : sectionTab === 'theory'
                ? 'Giản đồ Enthalpy ΔᵣH°₂₉₈ & Hàng rào E_a'
                : filteredItems.length
                  ? `Câu #${safeIdx + 1} / ${filteredItems.length}`
                  : '0 câu hỏi'
        }
        subtitle={item ? getChapterLabel(item.grade, item.chapterId) : undefined}
        timer={timer}
        score={localScore}
        streak={globalStreak}
        selector={
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              data-testid="tk-tab-enthalpy-lab"
              onClick={() => { setSectionTab('enthalpy_lab'); playSound('click', soundEnabled); }}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer flex items-center gap-1.5 transition ${
                sectionTab === 'enthalpy_lab' ? 'bg-[#E84A27] text-white' : 'bg-white/15 text-slate-200 hover:bg-white/25'
              }`}
            >
              <Flame className="w-3.5 h-3.5" /> 🔥 Sơ đồ Enthalpy &amp; Bẫy Δ_fH° vs E_b
            </button>
            <button
              type="button"
              data-testid="tk-tab-kinetics-lab"
              onClick={() => { setSectionTab('kinetics_lab'); playSound('click', soundEnabled); }}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer flex items-center gap-1.5 transition ${
                sectionTab === 'kinetics_lab' ? 'bg-[#E84A27] text-white' : 'bg-white/15 text-slate-200 hover:bg-white/25'
              }`}
            >
              <Zap className="w-3.5 h-3.5" /> ⚡ Buồng Va chạm (5 yếu tố) &amp; Van&apos;t Hoff
            </button>
            <button
              type="button"
              data-testid="tk-tab-practice"
              onClick={() => { setSectionTab('practice'); playSound('click', soundEnabled); }}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer flex items-center gap-1.5 transition ${
                sectionTab === 'practice' ? 'bg-[#E84A27] text-white' : 'bg-white/15 text-slate-200 hover:bg-white/25'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" /> Bài tập luyện tập ({items.length})
            </button>
            <button
              type="button"
              data-testid="tk-tab-theory"
              onClick={() => { setSectionTab('theory'); playSound('click', soundEnabled); }}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer flex items-center gap-1.5 transition ${
                sectionTab === 'theory' ? 'bg-amber-400 text-[#1B263B]' : 'bg-white/15 text-slate-200 hover:bg-white/25'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" /> Lý thuyết trực quan
            </button>
          </div>
        }
      />

      {sectionTab === 'enthalpy_lab' ? (
        <EnthalpyInteractivePanel
          soundEnabled={soundEnabled}
          teacherMode={teacherMode}
          onAwardPoints={awardQuestionPoints}
        />
      ) : sectionTab === 'kinetics_lab' ? (
        <KineticsCollisionLabPanel
          soundEnabled={soundEnabled}
          teacherMode={teacherMode}
          onAwardPoints={awardQuestionPoints}
        />
      ) : sectionTab === 'theory' ? (
        <ThermoKineticsTheoryPanel
          soundEnabled={soundEnabled}
          onStartPractice={() => { setSectionTab('practice'); playSound('click', soundEnabled); }}
        />
      ) : (
        <>
          <CurriculumFilterBar {...filterProps} />

          <QuickCustomQuestionBar
            gameId="thermo_kinetics"
            gameTitle="Năng lượng & Tốc độ PƯ"
            teacherMode={teacherMode}
            isTeacher={isTeacher}
            onScore={onScore}
            soundEnabled={soundEnabled}
          />

          {/* Bộ lọc dạng bài */}
          <div className="bg-white rounded-2xl p-3 border border-slate-200 shadow-xs flex flex-wrap items-center gap-1.5" data-testid="tk-mode-filters">
            <span className="text-[11px] font-extrabold uppercase text-slate-400 mr-1 flex items-center gap-1">
              <Filter className="w-3 h-3 text-[#E84A27]" /> Dạng bài:
            </span>
            {THERMO_KINETICS_MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                data-testid={`tk-mode-btn-${m.id}`}
                onClick={() => { setModeFilter(m.id); playSound('click', soundEnabled); }}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border transition cursor-pointer ${
                  modeFilter === m.id
                    ? 'bg-[#1B263B] text-white border-[#1B263B]'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-[#E84A27]'
                }`}
              >
                {m.label} ({modeCounts[m.id] || 0})
              </button>
            ))}
          </div>

          {!item ? (
            <EmptyFilterState
              onReset={() => {
                setModeFilter('all');
                resetCurriculumFilter();
              }}
            />
          ) : (
            <>
              <TeacherPanel
                enabled={teacherMode}
                items={filteredItems}
                currentIndex={safeIdx}
                onSelectIndex={jumpTo}
                currentItem={item}
              />

              <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 shadow-xs space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-1 rounded-lg bg-[#1B263B] text-white text-xs font-extrabold flex items-center gap-1">
                      <Thermometer className="w-3.5 h-3.5 text-amber-300" />
                      {MODE_BADGE_MAP[item.mode]}
                    </span>
                    <span className={`px-2.5 py-1 rounded-lg border text-xs font-extrabold ${diffMeta.cls}`}>
                      {diffMeta.label}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => jumpTo((safeIdx - 1 + filteredItems.length) % filteredItems.length)}
                      className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
                    >
                      Câu trước
                    </button>
                    <button
                      type="button"
                      data-testid="tk-next-btn"
                      onClick={() => jumpTo((safeIdx + 1) % filteredItems.length)}
                      className="px-3.5 py-1.5 rounded-xl bg-[#1B263B] hover:bg-[#E84A27] text-white text-xs font-extrabold cursor-pointer flex items-center gap-1 transition"
                    >
                      Câu tiếp <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="bg-[#F4F6F9] border border-slate-200 rounded-2xl p-4 space-y-1">
                  <div className="text-xs font-extrabold text-slate-500">{item.title}</div>
                  <h3 className="text-base sm:text-lg font-extrabold text-[#1B263B] leading-relaxed">
                    {item.question}
                  </h3>
                </div>

                {/* -------- DẠNG 1: TRẮC NGHIỆM -------- */}
                {item.mode === 'choice' && (
                  <div className="grid grid-cols-1 gap-2.5" data-testid="tk-choice-area">
                    {shuffledChoices.map((ch, cIdx) => {
                      const isPicked = pickedOptIdx === cIdx;
                      let cls = isPicked
                        ? 'bg-[#1B263B] border-[#1B263B] text-white'
                        : 'bg-slate-50 hover:bg-white border-slate-200 hover:border-[#1B263B] text-[#1B263B]';
                      if (isFinalSubmitted) {
                        cls = ch.isCorrect
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                          : isPicked
                            ? 'bg-red-50 border-red-400 text-red-900'
                            : 'bg-slate-50 border-slate-200 text-slate-500';
                      }
                      return (
                        <button
                          key={cIdx}
                          type="button"
                          disabled={isFinalSubmitted}
                          onClick={() => handleSelectChoice(cIdx)}
                          className={`text-left px-4 py-3 rounded-xl border-2 text-xs sm:text-sm font-bold flex items-start gap-2.5 cursor-pointer transition ${cls}`}
                        >
                          <span className="w-6 h-6 rounded-lg bg-white border border-slate-200 text-[#1B263B] font-black text-xs flex items-center justify-center shrink-0">
                            {String.fromCharCode(65 + cIdx)}
                          </span>
                          <span className="leading-relaxed">{ch.text}</span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* -------- DẠNG 2: ĐÚNG / SAI 4 Ý -------- */}
                {item.mode === 'true_false' && (
                  <div className="space-y-2.5" data-testid="tk-tf-area">
                    {(item.statements || []).map((st) => {
                      const val = tfAnswers[st.id];
                      const showRight = isFinalSubmitted;
                      return (
                        <div
                          key={st.id}
                          className={`rounded-xl border-2 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 ${
                            showRight
                              ? val === st.isTrue
                                ? 'bg-emerald-50/70 border-emerald-300'
                                : 'bg-red-50/70 border-red-300'
                              : 'bg-slate-50 border-slate-200'
                          }`}
                        >
                          <div className="text-xs sm:text-sm font-bold text-[#1B263B] leading-relaxed">
                            <span className="inline-block px-1.5 py-0.5 rounded bg-white border border-slate-200 font-black mr-2">
                              {st.id})
                            </span>
                            {st.text}
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            {[
                              { bool: true, label: 'Đúng' },
                              { bool: false, label: 'Sai' },
                            ].map((opt) => (
                              <button
                                key={String(opt.bool)}
                                type="button"
                                disabled={isFinalSubmitted}
                                onClick={() => {
                                  setTfAnswers((p) => ({ ...p, [st.id]: opt.bool }));
                                  setSubmitState(null);
                                  playSound('click', soundEnabled);
                                }}
                                className={`px-3.5 py-1.5 rounded-lg text-xs font-extrabold border-2 cursor-pointer transition ${
                                  val === opt.bool
                                    ? opt.bool
                                      ? 'bg-emerald-600 text-white border-emerald-600'
                                      : 'bg-[#E84A27] text-white border-[#E84A27]'
                                    : 'bg-white text-slate-600 border-slate-200 hover:border-[#1B263B]'
                                }`}
                              >
                                {opt.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* -------- DẠNG 3: TRẢ LỜI NGẮN -------- */}
                {item.mode === 'short_answer' && (
                  <div className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center" data-testid="tk-short-area">
                    <div className="flex-1 flex items-center rounded-xl border-2 border-slate-300 focus-within:border-[#E84A27] bg-white overflow-hidden">
                      <input
                        type="text"
                        inputMode="text"
                        data-testid="tk-short-input"
                        value={shortInput}
                        disabled={isFinalSubmitted}
                        onChange={(e) => { setShortInput(e.target.value); setSubmitState(null); }}
                        onKeyDown={(e) => { if (e.key === 'Enter') handleSubmitShort(); }}
                        placeholder={item.placeholder || 'Nhập kết quả số...'}
                        className="flex-1 px-4 py-3 outline-none font-extrabold text-base text-[#1B263B]"
                      />
                      {item.unit && (
                        <span className="px-4 py-3 bg-slate-100 border-l border-slate-200 font-extrabold text-sm text-[#1B263B]">
                          {item.unit}
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* Nút hành động */}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {!isFinalSubmitted && (
                    <button
                      type="button"
                      data-testid="tk-check-btn"
                      onClick={
                        item.mode === 'choice'
                          ? handleSubmitChoice
                          : item.mode === 'true_false'
                            ? handleSubmitTrueFalse
                            : handleSubmitShort
                      }
                      className="bg-[#E84A27] hover:bg-[#d13f1e] text-white font-extrabold text-xs sm:text-sm px-5 py-2.5 rounded-xl cursor-pointer flex items-center gap-1.5 transition"
                    >
                      <Check className="w-4 h-4" /> Nộp bài
                    </button>
                  )}

                  <button
                    type="button"
                    data-testid="tk-reset-btn"
                    onClick={() => { resetAttemptState(); playSound('click', soundEnabled); }}
                    className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs px-4 py-2.5 rounded-xl cursor-pointer flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Làm lại
                  </button>

                  <button
                    type="button"
                    data-testid="tk-hint-btn"
                    onClick={() => { setShowHint((h) => !h); playSound('click', soundEnabled); }}
                    className="bg-indigo-50 text-indigo-700 border border-indigo-200 font-bold text-xs px-4 py-2.5 rounded-xl cursor-pointer flex items-center gap-1.5"
                  >
                    <Lightbulb className="w-3.5 h-3.5" /> {showHint ? 'Ẩn gợi ý' : 'Gợi ý'}
                  </button>

                  {teacherMode && (
                    <button
                      type="button"
                      data-testid="tk-solve-btn"
                      onClick={handleTeacherSolve}
                      className="ml-auto bg-emerald-50 text-emerald-700 border border-emerald-200 font-extrabold text-xs px-4 py-2.5 rounded-xl cursor-pointer flex items-center gap-1.5"
                    >
                      <Eye className="w-4 h-4" /> Đáp án mẫu
                    </button>
                  )}
                </div>

                {/* Gợi ý từng bước */}
                {showHint && !isFinalSubmitted && item.stepByStepHint?.length > 0 && (
                  <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-4 text-xs sm:text-sm text-indigo-950">
                    <div className="font-extrabold mb-1 flex items-center gap-1.5">
                      <Zap className="w-4 h-4 text-indigo-600" /> Gợi ý phương pháp giải:
                    </div>
                    {renderHintSteps(item.stepByStepHint)}
                  </div>
                )}

                {/* Phản hồi sau khi nộp bài */}
                {submitState && (
                  <div
                    data-testid="tk-feedback"
                    className={`rounded-2xl p-4 border text-xs sm:text-sm space-y-2 ${
                      submitState.incomplete
                        ? 'bg-amber-50 border-amber-300 text-amber-900'
                        : submitState.ok
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                          : 'bg-red-50 border-red-200 text-red-900'
                    }`}
                  >
                    <div className="font-extrabold flex items-center gap-1.5">
                      {submitState.ok ? (
                        <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                      ) : (
                        <AlertTriangle className="w-4 h-4 shrink-0" />
                      )}
                      <span>{submitState.msg}</span>
                    </div>

                    {isFinalSubmitted && !submitState.ok && item.misconception && (
                      <div className="bg-white/80 border border-red-200 rounded-xl p-2.5 text-xs text-red-800 font-semibold">
                        ⚠️ <b>Cảnh báo bẫy:</b> {item.misconception}
                      </div>
                    )}

                    {isFinalSubmitted && item.coreExplanation && (
                      <div className="text-xs text-slate-700 bg-white/85 border border-slate-200 rounded-xl p-3 font-medium">
                        <b>Giải thích bản chất:</b> {item.coreExplanation}
                      </div>
                    )}
                  </div>
                )}
              </div>

              <QuickGuideCard
                steps={[
                  'Chuyển qua tab Lý thuyết trực quan để xem giản đồ SVG ΔᵣH° (tỏa/thu nhiệt) và đồ thị E_a có xúc tác vs không xúc tác.',
                  'Chương 5 nhớ 2 công thức ngược dấu: theo ΔfH° lấy (Sản phẩm − Chất đầu); theo E_b lấy (Chất đầu − Sản phẩm). Phản ứng tỏa nhiệt làm NÓNG môi trường, thu nhiệt làm LẠNH môi trường.',
                  'Chương 6 chú ý: tăng thể tích acid HCl 1 M cùng nồng độ KHÔNG đổi tốc độ ban đầu; tia lửa điện chỉ cấp nhiệt khơi mào chứ KHÔNG phải chất xúc tác!',
                ]}
              />
            </>
          )}
        </>
      )}
    </div>
  );
}
