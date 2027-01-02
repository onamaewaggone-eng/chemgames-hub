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
  XCircle,
  Flame,
  Zap,
} from '../Icons';
import { TeacherPanel, EmptyFilterState, GameHUD, QuickGuideCard } from '../SharedUI';
import CurriculumFilterBar, { useCurriculumFilter } from '../CurriculumFilterBar';
import QuickCustomQuestionBar from '../shared/QuickCustomQuestionBar';
import PhaseBreakDiagram from '../shared/PhaseBreakDiagram';
import AlcoholChainSlider from '../shared/AlcoholChainSlider';
import InlineChem3DCanvas from '../shared/InlineChem3DCanvas';
import PhimNgan from '../../data/kho/PhimNgan';
import {
  HinhHaiLucSvg,
  HinhSoiSvg,
} from '../shared/Grade10TheoryDiagrams';
import IntermolecularArenaPanel from './IntermolecularArenaPanel';
import HBondFilterGridPanel from './HBondFilterGridPanel';
import BondCrystalPracticePanel from './BondCrystalPracticePanel';
import { Ch3BondingStepsPanel, Ch3BondingTrapsPanel } from '../shared/Grade10StagePanels';
import {
  HclTrapRadiusSvg,
  StructureExampleSvg,
  EthanolWaterPairSvg,
  VanDerWaalsTrapsSvg,
} from './IntermolecularTheorySvgs';
import {
  INTERMOLECULAR_MODES,
  INTERMOLECULAR_THEORY_TABLES,
} from '../../data/intermolecularData';
import { playSound, useGameTimer, getChapterLabel, renderHintSteps } from '../../utils/helpers';
import { useIsStudentView } from '../../utils/worksheetContext';
import { useStudentTheoryState, renderStudentTheoryDrawer, StudentStickyActionBar, formatShortChapterLabel } from '../shared/StudentMinimalUI';
import ThanhCau from '../shared/ThanhCau';
import ODapSo from '../shared/ODapSo';
import { useLuuBaiLam } from '../../utils/luuBaiLam';
import { chamDapSo, docDapSo, hienSo } from '../../utils/dapSo';
import { duocXemDapAn, locGoiYChoHocSinh, coTheHienBayHayNham } from '../../utils/xemDapAn';
import ChemText from '../shared/ChemText';
import KhungToanManHinh, { NutToanManHinh } from '../shared/KhungToanManHinh';
import { Button, OptionButton, FeedbackBanner, HintBox } from '../shared/UiKit';
import { FEATURES } from '../../config/features';

const DIFFICULTY_META = {
  1: { label: 'Mức 1 · Nhận biết', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  2: { label: 'Mức 2 · Thông hiểu', cls: 'bg-sky-50 text-sky-700 border-sky-200' },
  3: { label: 'Mức 3 · Vận dụng', cls: 'bg-amber-50 text-amber-800 border-amber-200' },
  4: { label: 'Mức 4 · Bẫy & Nâng cao', cls: 'bg-orange-50 text-[#C93C1B] border-orange-200' },
  5: { label: 'Mức 5 · Chuyên sâu', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
};

const MODE_BADGE_MAP = {
  order: 'Dạng 1 · Sắp xếp t° sôi / t° nc',
  choice: 'Dạng 2 · Trắc nghiệm nhiều lựa chọn',
  true_false: 'Dạng 3 · Đúng / Sai (4 ý)',
  short_answer: 'Dạng 4 · Trả lời ngắn',
};

/**
 * Xáo trộn phương án xác định theo item.id (chống đoán vị trí A, nhưng ổn định khi re-render).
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
 * Chuẩn hóa số học sinh nhập ở Dạng 4 Trả lời ngắn (hỗ trợ dấu âm '-', dấu ',' và khoảng trắng).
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
 * Bộ chấm Đúng / Sai cho cả 4 dạng bài của IntermolecularGame.
 */
export function evaluateIntermolecularAnswer(item, payload) {
  if (!item) return { ok: false, msg: 'Không tìm thấy câu hỏi.' };

  if (item.mode === 'order') {
    const picked = Array.isArray(payload) ? payload : [];
    const target = item.answer || [];
    if (picked.length < target.length) {
      return {
        ok: false,
        incomplete: true,
        msg: `Hãy chọn đủ tất cả ${target.length} chất theo chiều tăng dần trước khi kiểm tra.`,
      };
    }
    const isReversed = target.every((sym, i) => picked[target.length - 1 - i] === sym);
    const exact = target.every((sym, i) => picked[i] === sym);
    if (exact) {
      return {
        ok: true,
        msg: `Chính xác. Thứ tự tăng dần: ${target.join(' < ')}.`,
      };
    }
    return {
      ok: false,
      isReversed,
      msg: isReversed
        ? `Cẩn thận. Bạn đang xếp NGƯỢC CHIỀU (giảm dần). Đáp án đúng theo chiều tăng dần: ${target.join(' < ')}.`
        : item.misconception || `Thứ tự chưa chuẩn. Hãy đối chiếu bảng số liệu thực nghiệm (°C) bên dưới.`,
    };
  }

  if (item.mode === 'choice') {
    const pickedOpt = payload?.chosen;
    if (!pickedOpt) {
      return { ok: false, incomplete: true, msg: 'Vui lòng chọn một phương án trước khi nộp bài.' };
    }
    if (pickedOpt.isCorrect) {
      return { ok: true, msg: 'Chính xác. Bạn đã nắm vững bản chất tương tác phân tử.' };
    }
    return {
      ok: false,
      msg: item.misconception || 'Chưa chính xác – hãy xem lại đáp án đúng và giải thích bên dưới.',
    };
  }

  if (item.mode === 'true_false') {
    const answersMap = payload || {};
    const statements = item.statements || [];
    const unanswered = statements.some((st) => typeof answersMap[st.id] !== 'boolean');
    if (unanswered) {
      return {
        ok: false,
        incomplete: true,
        msg: 'Vui lòng chọn đủ cả 4 ý (a, b, c, d) Đúng hoặc Sai trước khi nộp bài.',
      };
    }
    let correctCount = 0;
    statements.forEach((st) => {
      if (answersMap[st.id] === st.isTrue) correctCount += 1;
    });
    const allOk = correctCount === statements.length;
    return {
      ok: allOk,
      correctCount,
      totalCount: statements.length,
      msg: allOk
        ? `Đúng cả 4/4 ý chuẩn cấu trúc đề 2025.`
        : `Đúng ${correctCount}/${statements.length} ý – hãy xem giải thích chi tiết từng ý bên dưới.`,
    };
  }

  // short_answer
  const userNum = docDapSo(payload);
  if (Number.isNaN(userNum)) {
    return { ok: false, incomplete: true, msg: 'Vui lòng nhập một con số hợp lệ.' };
  }
  const expected = Number(item.answer);
  const tol = typeof item.tolerance === 'number' ? item.tolerance : 0.01;
  const ok = chamDapSo(payload, expected, tol);
  return {
    ok,
    msg: ok
      ? `Chính xác. Đáp số là ${hienSo(expected)}${item.unit ? ` ${item.unit}` : ''}.`
      : item.misconception || `Chưa đúng (bạn nhập ${hienSo(userNum)}). Hãy kiểm tra lại gợi ý từng bước.`,
  };
}

/* ==================== DỮ LIỆU TRỰC QUAN CHO TAB LÝ THUYẾT ==================== */
const TEMP_C_RE = /([+−]?\d+(?:[.,]\d+)? °C)/g;
function InterText({ text }) {
  if (typeof text !== 'string') return text ?? null;
  if (!text.includes('°C')) return <ChemText text={text} />;
  return text.split(TEMP_C_RE).map((part, i) =>
    i % 2 === 1 ? (
      <span key={i} className="whitespace-nowrap">{part}</span>
    ) : (
      <React.Fragment key={i}><ChemText text={part} /></React.Fragment>
    ),
  );
}

const BOND_STRENGTH_SCALE = [
  {
    rank: 1,
    name: 'Liên kết Ion',
    energy: '~600–4000 kJ/mol',
    mechanism: 'Lực hút tĩnh điện trực tiếp giữa các ion trái dấu trong mạng tinh thể bền vững.',
    evidence: 'Thực nghiệm: NaCl nóng chảy ở 801 °C · MgO nóng chảy ở 2852 °C.',
    badgeCls: 'bg-purple-100 text-purple-900 border-purple-300',
    cardCls: 'bg-purple-50/70 border-purple-200',
    barWidth: 'w-full',
    barCls: 'bg-purple-600',
  },
  {
    rank: 2,
    name: 'Liên kết Cộng hóa trị',
    energy: '~150–950 kJ/mol',
    mechanism: 'Các nguyên tử góp chung cặp electron hóa trị, gắn kết chặt bên trong phân tử.',
    evidence: 'Thực nghiệm: liên kết O–H trong H₂O = 464 kJ/mol · liên kết ba N≡N = 945 kJ/mol.',
    badgeCls: 'bg-emerald-100 text-emerald-900 border-emerald-300',
    cardCls: 'bg-emerald-50/70 border-emerald-200',
    barWidth: 'w-4/5',
    barCls: 'bg-emerald-600',
  },
  {
    rank: 3,
    name: 'Liên kết Hydrogen (···)',
    energy: '~10–40 kJ/mol',
    mechanism: 'Lực hút tĩnh điện giữa H linh động (δ⁺) và F, O, N (δ⁻); yếu hơn liên kết cộng hóa trị ~10–20 lần.',
    evidence: 'Thực nghiệm: giữ các phân tử H₂O hút chặt nhau khiến H₂O sôi ở 100 °C (dù M = 18 rất nhẹ).',
    badgeCls: 'bg-sky-100 text-sky-900 border-sky-300',
    cardCls: 'bg-sky-50/70 border-sky-200',
    barWidth: 'w-2/5',
    barCls: 'bg-sky-600',
  },
  {
    rank: 4,
    name: 'Tương tác van der Waals',
    energy: '~1–10 kJ/mol (yếu nhất)',
    mechanism: 'Lực hút lưỡng cực tạm thời – cảm ứng xuất hiện tức thời giữa mọi nguyên tử, phân tử.',
    evidence: 'Thực nghiệm: cần rất ít nhiệt để thắng lực hút nên CH₄ sôi ở −162 °C (chất khí).',
    badgeCls: 'bg-slate-200 text-slate-800 border-slate-300',
    cardCls: 'bg-slate-50 border-slate-200',
    barWidth: 'w-1/5',
    barCls: 'bg-slate-500',
  },
];

const HYDROGEN_STRUCTURE_EXAMPLES = [
  {
    id: 'dimer',
    chipLabel: 'Dimer CH₃COOH (118 °C)',
    kindLabel: 'Liên phân tử · Vòng 8 cạnh',
    summary: '2 phân tử acid ghép đôi qua 2 cầu O–H···O=C, nặng gấp đôi (M_cụm = 120) nên sôi ở 118 °C.',
  },
  {
    id: 'glycol',
    chipLabel: 'Ethylene glycol HO–CH₂–CH₂–OH (197 °C)',
    kindLabel: 'Nội phân tử + Liên phân tử',
    summary: '2 nhóm –OH khép vòng tạo cầu nội phân tử O–H···O ngay bên trong 1 phân tử HO–CH₂–CH₂–OH, đồng thời vẫn tạo nhiều cầu liên phân tử với nhau và với H₂O → tan vô hạn, t°s = 197 °C.',
  },
  {
    id: 'dna',
    chipLabel: 'Chuỗi xoắn kép DNA (A–T, G–C)',
    kindLabel: 'Liên phân tử · Sinh học',
    summary: 'Cặp A–T có 2 liên kết hydrogen, cặp G–C có 3 liên kết hydrogen: giữ 2 mạch DNA dính bền nhưng vẫn tách mạch dễ khi nhân đôi.',
  },
];

const ETHANOL_WATER_PAIRS = [
  {
    id: 'best',
    chipLabel: '✓ Bền nhất: O(ethanol)···H(nước)',
    cls: 'bg-emerald-50 border-emerald-300 text-emerald-900',
    activeCls: 'ring-2 ring-emerald-600 bg-emerald-100',
    explain: 'Ghép đầu âm giàu electron nhất O(ethanol, δ⁻ lớn do gốc –C₂H₅ đẩy electron về phía O) với đầu dương mạnh nhất H(nước, δ⁺ lớn) → lực hút tĩnh điện bền nhất.',
  },
  {
    id: 'ww',
    chipLabel: '• Bền nhì: O(nước)···H(nước)',
    cls: 'bg-white border-indigo-200 text-indigo-950',
    activeCls: 'ring-2 ring-[#1B263B] bg-sky-50',
    explain: 'Không bị cản trở không gian và tạo mạng 3 chiều tới 4 liên kết hydrogen quanh mỗi phân tử → đẩy t°s(H₂O) = 100 °C > t°s(C₂H₅OH) = 78,3 °C (dù M = 18 < 46).',
  },
  {
    id: 'cc',
    chipLabel: '• Trung bình yếu: O(ethanol)···H(ethanol)',
    cls: 'bg-amber-50 border-amber-300 text-amber-950',
    activeCls: 'ring-2 ring-amber-500 bg-amber-100',
    explain: 'Gốc –C₂H₅ đẩy electron làm O(ethanol) mang δ⁻ lớn bù đắp phần nào cho H(ethanol, δ⁺ nhỏ), nhưng hai gốc –C₂H₅ cồng kềnh ở cả hai đầu gây cản trở không gian → đạt mức trung bình yếu (khi chưng cất rượu, cồn bay hơi trước ở 78,3 °C).',
  },
  {
    id: 'weakest',
    chipLabel: '✕ Kém bền nhất: O(nước)···H(ethanol)',
    cls: 'bg-rose-50 border-rose-300 text-rose-900',
    activeCls: 'ring-2 ring-rose-600 bg-rose-100',
    explain: 'Nguyên tử O của nước chỉ mang δ⁻ vừa (không được gốc đẩy electron như O ethanol), trong khi gốc –C₂H₅ đẩy electron làm H trên nhóm –OH của ethanol có δ⁺ nhỏ nhất → lực hút tĩnh điện yếu nhất.',
  },
];

const VDW_HALOGEN_TABLE = [
  { formula: 'F₂', eCount: 18, bp: '−188 °C', state25: 'Khí' },
  { formula: 'Cl₂', eCount: 34, bp: '−34 °C', state25: 'Khí' },
  { formula: 'Br₂', eCount: 70, bp: '59 °C', state25: 'Lỏng' },
  { formula: 'I₂', eCount: 106, bp: '184 °C', state25: 'Rắn' },
];

/* ==================== TAB 1: LÝ THUYẾT TRỰC QUAN (BÀI 11–13 CHƯƠNG 3) ==================== */
export function IntermolecularTheoryPanel({
  onStartPractice,
  onOpenHBondModel = null,
  soundEnabled = true,
  initialExpanded = {},
}) {
  const [activeBreakFormula, setActiveBreakFormula] = useState('H₂O');

  const [openExampleId, setOpenExampleId] = useState(initialExpanded.exampleId ?? null);
  const [openEthanolPairId, setOpenEthanolPairId] = useState(initialExpanded.ethanolPairId ?? null);
  const [openBondRank, setOpenBondRank] = useState(initialExpanded.bondRank ?? null);
  const [openRefTables, setOpenRefTables] = useState(Boolean(initialExpanded.refTables));

  const toggleVal = (current, next, setter) => {
    setter(current === next ? null : next);
    playSound('click', soundEnabled);
  };

  const activeExample = HYDROGEN_STRUCTURE_EXAMPLES.find((e) => e.id === openExampleId) || null;
  const activePair = ETHANOL_WATER_PAIRS.find((p) => p.id === openEthanolPairId) || null;

  return (
    <div className="space-y-4" data-testid="inter-theory-panel">
      {/* Banner giới thiệu + Nút qua Bài tập luyện tập */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[13px] font-extrabold uppercase tracking-wider text-[#C93C1B]">
            Hóa học 10 KNTT · Chương 3 (Bài 13)
          </div>
          <h2 className="text-lg sm:text-xl font-black text-[#1B263B]">
            Liên kết hydrogen, tương tác van der Waals và nhiệt độ sôi, nóng chảy
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Mỗi mục xếp hình minh họa ở bên trái và phần giải thích tương ứng ngay bên phải.
          </p>
        </div>
        <button
          type="button"
          onClick={onStartPractice}
          className="px-4 py-2.5 rounded-xl bg-[#C93C1B] hover:bg-[#AE3215] text-white text-xs sm:text-sm font-extrabold cursor-pointer flex items-center gap-1.5 shadow-xs transition"
        >
          <span>Vào Bài tập Luyện tập</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* MỤC 1. LIÊN KẾT HYDROGEN (···) */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[#1B263B] font-black text-base">
            <span className="w-7 h-7 rounded-xl bg-[#1B263B] text-amber-300 flex items-center justify-center text-xs font-black">
              1
            </span>
            <span>Liên kết hydrogen (kí hiệu dấu ba chấm ···)</span>
          </div>
          <span className="text-xs font-bold text-slate-500">
            <InterText text="H₂O (100 °C) · HF (19,5 °C) · NH₃ (−33,4 °C) · C₂H₅OH (78,3 °C)" />
          </span>
        </div>

        {/* 1a. Điều kiện tạo thành */}
        <div className="bg-[#F4F6F9] rounded-2xl p-4 border border-slate-200 space-y-3">
          <div className="font-extrabold text-[#1B263B] text-sm">
            1a. Điều kiện tạo thành liên kết hydrogen
          </div>
          <div className="cap-hinh">
            <div data-testid="inter-theory-hinhnuoc-svg" className="min-w-0">
              <PhimNgan ma="hbond" />
            </div>
            <div className="space-y-2.5 text-sm text-slate-700 leading-relaxed">
              <div className="bg-white rounded-xl p-3 border border-slate-200 space-y-1.5">
                <div>• <b>Nguyên tử H linh động (δ⁺):</b> gắn trực tiếp với nguyên tử F, O hoặc N.</div>
                <div>• <b>Nguyên tử nhận (δ⁻):</b> F, O hoặc N còn ít nhất <b>1 cặp electron riêng</b> để hút H(δ⁺).</div>
              </div>
              <div className="flex flex-wrap gap-1.5 text-xs font-bold text-[#1B263B]">
                <span className="px-2 py-0.5 rounded-lg bg-white border border-slate-200">
                  χ(F) = 3,98 (r = 72 pm)
                </span>
                <span className="px-2 py-0.5 rounded-lg bg-white border border-slate-200">
                  χ(O) = 3,44 (r = 73 pm)
                </span>
                <span className="px-2 py-0.5 rounded-lg bg-white border border-slate-200">
                  χ(N) = 3,04 (r = 75 pm)
                </span>
                <span className="px-2 py-0.5 rounded-lg bg-sky-50 border border-sky-200 text-sky-900">
                  so với χ(H) = 2,20
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Thẻ riêng: Vì sao HCl không tạo liên kết hydrogen */}
        <div
          data-testid="inter-hcl-card"
          className="bg-[#F4F6F9] rounded-2xl p-4 border border-slate-200 space-y-3"
        >
          <div className="font-extrabold text-[#1B263B] text-sm">
            Vì sao HCl không tạo liên kết hydrogen
          </div>
          <div className="cap-hinh">
            <div className="min-w-0">
              <HclTrapRadiusSvg />
            </div>
            <div
              data-testid="detail-cond-trap"
              className="p-3.5 rounded-xl bg-amber-50 border border-amber-300 text-amber-950 text-sm space-y-2 leading-relaxed"
            >
              <div className="font-bold text-amber-900">
                Trường hợp HCl: χ(Cl) = 3,16 &gt; χ(N) = 3,04 nhưng HCl không tạo liên kết hydrogen.
              </div>
              <div>
                • Cl có 3 lớp electron, bán kính lớn <b>r(Cl) = 100 pm &gt; r(N) = 75 pm</b> nên mật độ điện tích âm trên Cl loãng, không đủ lực hút tĩnh điện tạo liên kết hydrogen.
              </div>
              <div>
                • <b>Thực nghiệm:</b> <b>t°s(HCl) = <span className="whitespace-nowrap">−85 °C</span> &lt; t°s(NH₃) = <span className="whitespace-nowrap">−33,4 °C</span></b> dù <b>M(HCl) = 36,5 &gt; M(NH₃) = 17</b>.
              </div>
            </div>
          </div>
        </div>

        {/* 1b. Nhiệt độ sôi dãy HX */}
        <div className="bg-[#F4F6F9] rounded-2xl p-4 border border-slate-200 space-y-3">
          <div className="font-extrabold text-[#1B263B] text-sm">
            1b. Nhiệt độ sôi dãy HX
          </div>
          <div className="cap-hinh">
            <div className="bg-white rounded-xl border border-[#CBD5E1] p-2.5 flex justify-center">
              <HinhSoiSvg
                testId="inter-theory-hx-soi-svg"
                data={[
                  ['HF', 19.5],
                  ['HCl', -84.9],
                  ['HBr', -66.7],
                  ['HI', -35.8],
                ]}
                className="w-full max-w-[480px] h-auto block select-none"
              />
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-4 text-sm text-slate-700 leading-relaxed space-y-2">
              <p>
                HF sôi cao nhất dãy vì có liên kết hydrogen. Từ HCl đến HI không có liên kết hydrogen, số electron tăng nên van der Waals mạnh dần và nhiệt độ sôi tăng dần.
              </p>
              <div className="text-xs text-slate-600 font-semibold">
                <InterText text="HF (+19,5 °C) · HCl (−84,9 °C) · HBr (−66,7 °C) · HI (−35,8 °C)" />
              </div>
            </div>
          </div>
        </div>

        {/* 1c. Mạng nước, chuỗi HF, ethanol và nước (3D) */}
        <div className="bg-[#F4F6F9] rounded-2xl p-4 border border-slate-200 space-y-3">
          <div className="font-extrabold text-[#1B263B] text-sm">
            1c. Mạng nước, chuỗi HF, ethanol và nước (3D)
          </div>
          <div className="cap-hinh">
            <InlineChem3DCanvas
              testId="inter-water-network-3d"
              heightClass="h-[320px] sm:h-[380px]"
              models={[
                {
                  id: 'hbond_h2o_network',
                  label: 'Nước đá',
                  caption:
                    'Góc H–O–H = 104,5°, bốn liên kết hydrogen hướng ra bốn đỉnh tứ diện. Nét tím là đường dựng hình, không phải liên kết.',
                },
                {
                  id: 'hbond_hf_chain',
                  label: 'HF',
                  caption:
                    'Chuỗi gấp khúc HF liên kết bằng liên kết hydrogen (nét đứt đỏ), góc F–F–F ≈ 116°.',
                },
                {
                  id: 'hbond_ethanol_water',
                  label: 'Ethanol và nước',
                  caption:
                    'Liên kết hydrogen (nét đứt đỏ) giữa nhóm –OH của ethanol và phân tử nước, giúp tan vô hạn.',
                },
              ]}
            />
            <div className="bg-white rounded-xl p-4 border border-slate-200 space-y-2.5 text-sm text-slate-700 leading-relaxed" data-testid="detail-water-net">
              <div className="font-bold text-[#1B263B]">Vì sao nước đá nổi trên nước lỏng</div>
              <div>
                • 1 phân tử H₂O có <b>2 nguyên tử H (δ⁺)</b> và <b>2 cặp electron riêng trên O (δ⁻)</b> nên tạo tối đa <b>4 liên kết hydrogen</b> hướng về bốn đỉnh tứ diện.
              </div>
              <div>
                • Khi đông đặc ở <span className="whitespace-nowrap">0 °C</span>, mạng liên kết hydrogen tạo cấu trúc tứ diện rỗng làm thể tích tăng khoảng 9%.
              </div>
              <div>
                • Vì vậy khối lượng riêng của nước đá nhỏ hơn nước lỏng: <b><span className="whitespace-nowrap">D(nước đá, 0 °C) = 0,92 g/cm³</span> &lt; <span className="whitespace-nowrap">D(nước lỏng, 4 °C) = 1,00 g/cm³</span></b> nên đá nổi trên mặt nước.
              </div>
            </div>
          </div>
        </div>

        {/* 1d. Liên phân tử và nội phân tử (3 chip bấm CTCT) */}
        <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 space-y-2.5 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="font-extrabold text-[#1B263B] text-sm">
              1d. Liên phân tử và nội phân tử
            </div>
            <span className="text-[13px] font-semibold text-slate-500">
              Bấm vào từng chất bên dưới để xem CTCT và giải thích:
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {HYDROGEN_STRUCTURE_EXAMPLES.map((ex) => {
              const isOpen = openExampleId === ex.id;
              return (
                <button
                  key={ex.id}
                  type="button"
                  data-testid={`chip-hbond-example-${ex.id}`}
                  onClick={() => toggleVal(openExampleId, ex.id, setOpenExampleId)}
                  className={`px-3 py-1.5 rounded-xl font-extrabold border-2 cursor-pointer transition flex items-center gap-1.5 ${
                    isOpen
                      ? 'bg-[#1B263B] text-white border-[#1B263B] shadow-2xs'
                      : 'bg-white text-[#1B263B] border-slate-200 hover:border-[#C93C1B]'
                  }`}
                >
                  <span><InterText text={ex.chipLabel} /></span>
                  <span className={isOpen ? 'text-amber-300' : 'text-[#C93C1B]'}>
                    {isOpen ? '▴' : '▾'}
                  </span>
                </button>
              );
            })}
          </div>

          {activeExample && (
            <div
              className="bg-white rounded-xl p-3.5 border border-slate-200 space-y-2.5"
              data-testid={`detail-hbond-example-${activeExample.id}`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-black text-[#1B263B]">{activeExample.chipLabel}</span>
                <span className="px-2.5 py-0.5 rounded-full bg-sky-50 border border-sky-200 text-sky-900 font-bold text-[13px]">
                  {activeExample.kindLabel}
                </span>
              </div>
              <StructureExampleSvg kind={activeExample.id} />
              <p className="text-slate-700 leading-relaxed font-medium"><InterText text={activeExample.summary} /></p>
            </div>
          )}
        </div>

        {/* 1e. Bốn kiểu liên kết hydrogen trong dung dịch */}
        <div className="bg-indigo-50/75 rounded-2xl border border-indigo-200 p-4 text-xs space-y-2.5 text-indigo-950">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="font-extrabold text-sm">
                1e. Bốn kiểu liên kết hydrogen trong dung dịch (C₂H₅OH + H₂O)
              </div>
              <div className="text-[13px] font-bold text-indigo-700">
                Bấm chọn từng kiểu để xem CTCT chiều đẩy electron, điện tích δ⁺/δ⁻ và cản trở không gian ▾
              </div>
            </div>
            {onOpenHBondModel && (
              <button
                type="button"
                data-testid="inter-open-etoh-h2o-model-btn"
                onClick={() => onOpenHBondModel('hbond_etoh_h2o')}
                className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold flex items-center gap-1 cursor-pointer transition shadow-2xs"
              >
                <span>Thực hành ghép nối C₂H₅OH ··· H₂O ở Module 5 (Tab 3)</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 font-bold">
            {ETHANOL_WATER_PAIRS.map((pair) => {
              const isSel = openEthanolPairId === pair.id;
              return (
                <button
                  key={pair.id}
                  type="button"
                  data-testid={`chip-ethanol-pair-${pair.id}`}
                  onClick={() => toggleVal(openEthanolPairId, pair.id, setOpenEthanolPairId)}
                  className={`rounded-xl px-3 py-2 border text-left cursor-pointer transition flex items-center justify-between gap-1 ${
                    isSel ? `${pair.cls} ${pair.activeCls}` : `${pair.cls} hover:border-[#C93C1B]`
                  }`}
                >
                  <span>{pair.chipLabel}</span>
                  <span>{isSel ? '▴' : '▾'}</span>
                </button>
              );
            })}
          </div>

          {activePair && (
            <div
              className="bg-white rounded-xl p-3.5 border border-indigo-200 space-y-2.5 text-slate-700 leading-relaxed"
              data-testid={`detail-ethanol-pair-${activePair.id}`}
            >
              <EthanolWaterPairSvg pairId={activePair.id} />
              <div className="font-semibold text-[#1B263B]">• <InterText text={activePair.explain} /></div>
              <div className="p-2.5 rounded-xl bg-indigo-50/70 border border-indigo-100 space-y-1">
                <div className="font-black text-indigo-950">Giải thích điện tích δ⁺/δ⁻ và mở rộng sang dung dịch NH₃ + H₂O:</div>
                <div>
                  • <b>Dung dịch C₂H₅OH + H₂O:</b> Gốc <b>–C₂H₅</b> đẩy electron làm nguyên tử O của ethanol giàu mật độ electron (<b>δ⁻ lớn hơn O nước</b>), còn H của –OH kém phân cực dương hơn H của nước. Bền nhất là <b>H(nước, δ⁺ lớn)···O(cồn, δ⁻ lớn)</b>; trung bình yếu là <b>O(ethanol)···H(ethanol)</b> do cản trở không gian gốc –C₂H₅; kém bền nhất là <b>O(nước)···H(ethanol)</b>.
                </div>
                <div>
                  • <b>Mở rộng dung dịch NH₃ + H₂O:</b> Tồn tại đủ 4 kiểu liên kết hydrogen, trong đó <b>bền nhất là O–H(nước) ··· N(NH₃)</b> vì liên kết O–H phân cực δ⁺ mạnh hơn N–H và cặp e riêng trên N cho mật độ âm tập trung.
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* MỤC 2. TƯƠNG TÁC VAN DER WAALS (5 THẺ vdw-2a ĐẾN vdw-2e, HIỆN SẴN) */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[#1B263B] font-black text-base">
            <span className="w-7 h-7 rounded-xl bg-[#C93C1B] text-white flex items-center justify-center text-xs font-black">
              2
            </span>
            <span>Tương tác van der Waals</span>
          </div>
          <span className="text-xs font-semibold text-slate-600">
            Có mặt ở mọi phân tử, kể cả khí hiếm và chất không phân cực
          </span>
        </div>

        {/* 2a. Lực van der Waals sinh ra thế nào */}
        <div data-testid="vdw-2a" className="bg-[#F4F6F9] rounded-2xl p-4 border border-slate-200 space-y-3">
          <div className="font-extrabold text-[#1B263B] text-sm">
            2a. Lực van der Waals sinh ra thế nào
          </div>
          <div className="cap-hinh">
            <PhimNgan ma="vdw" />
            <div className="bg-white rounded-xl p-4 border border-slate-200 space-y-2.5 text-sm text-slate-700 leading-relaxed">
              <p>
                Electron chuyển động liên tục nên có lúc dồn về một phía. Phân tử tạm thời có đầu δ<sup>+</sup> và đầu δ<sup>−</sup>, làm phân tử bên cạnh lệch theo rồi hút nhau.
              </p>
              <p>
                Lực này có ở mọi phân tử, kể cả khí hiếm và chất không phân cực. Lực yếu, chỉ khoảng 1 đến 10 kJ/mol.
              </p>
              <div className="rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-amber-950 text-xs font-medium">
                <b>Ví dụ:</b> Nhờ lực này mà cả khí hiếm Ar cũng hóa lỏng được, ở <span className="whitespace-nowrap">−186 °C</span>.
              </div>
            </div>
          </div>
        </div>

        {/* 2b. Phân tử phân cực hút nhau thêm */}
        <div data-testid="vdw-2b" className="bg-[#F4F6F9] rounded-2xl p-4 border border-slate-200 space-y-3">
          <div className="font-extrabold text-[#1B263B] text-sm">
            2b. Phân tử phân cực hút nhau thêm
          </div>
          <div className="cap-hinh">
            <PhimNgan ma="hcl" />
            <div className="bg-white rounded-xl p-4 border border-slate-200 space-y-2.5 text-sm text-slate-700 leading-relaxed">
              <p>
                Phân tử phân cực luôn có sẵn hai đầu δ<sup>+</sup> và δ<sup>−</sup>. Đầu trái dấu quay vào nhau nên có thêm lực hút.
              </p>
              <div className="rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-amber-950 text-xs font-medium">
                <b>Ví dụ:</b> HCl và Ar cùng có 18 electron. HCl phân cực nên sôi ở <span className="whitespace-nowrap">−85 °C</span>, còn Ar sôi ở <span className="whitespace-nowrap">−186 °C</span>.
              </div>
            </div>
          </div>
        </div>

        {/* 2c. Quy luật 1, nhiều electron hơn thì hút mạnh hơn */}
        <div data-testid="vdw-2c" className="bg-[#F4F6F9] rounded-2xl p-4 border border-slate-200 space-y-3">
          <div className="font-extrabold text-[#1B263B] text-sm">
            2c. Quy luật 1: nhiều electron hơn thì hút mạnh hơn
          </div>
          <div className="cap-hinh">
            <PhimNgan ma="hexe" />
            <div className="space-y-2.5 text-xs text-slate-700 leading-relaxed" data-testid="detail-vdw_mass">
              <div className="bg-white rounded-xl p-3 border border-slate-200 space-y-1.5">
                <div className="font-bold text-[#1B263B] text-sm">
                  Tăng theo khối lượng phân tử (M) và tổng số electron:
                </div>
                <div>
                  • <b>Khí hiếm:</b> <InterText text="He (−268,9 °C) < Ne (−246 °C) < Ar (−186 °C) < Kr (−153 °C) < Xe (−108,1 °C) < Rn (−62 °C)" />
                </div>
              </div>
              <div className="overflow-x-auto bg-white rounded-xl border border-slate-200">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-100 text-[#1B263B] font-extrabold">
                      <th className="px-3 py-2">Halogen</th>
                      <th className="px-3 py-2">Số electron</th>
                      <th className="px-3 py-2">Nhiệt độ sôi</th>
                      <th className="px-3 py-2">Trạng thái ở <span className="whitespace-nowrap">25 °C</span></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {VDW_HALOGEN_TABLE.map((h) => (
                      <tr key={h.formula} className="font-semibold text-slate-700">
                        <td className="px-3 py-2 font-black text-[#1B263B]">{h.formula}</td>
                        <td className="px-3 py-2">{h.eCount}</td>
                        <td className="px-3 py-2 font-bold text-[#C93C1B] whitespace-nowrap">{h.bp}</td>
                        <td className="px-3 py-2">{h.state25}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="text-emerald-800 font-semibold bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2">
                <BookOpen className="w-3.5 h-3.5 inline-block mr-1 align-[-2px] text-[#1B263B] shrink-0" /><b>Ứng dụng thực tế:</b> Hàng triệu lông tơ rất mảnh trên bàn chân tắc kè tận dụng lực hút van der Waals cộng gộp giúp bám chắc lên mặt kính trơn thẳng đứng.
              </div>
            </div>
          </div>
        </div>

        {/* 2d. Quy luật 2, tiếp xúc nhiều hơn thì hút mạnh hơn */}
        <div data-testid="vdw-2d" className="bg-[#F4F6F9] rounded-2xl p-4 border border-slate-200 space-y-3">
          <div className="font-extrabold text-[#1B263B] text-sm">
            2d. Quy luật 2: tiếp xúc nhiều hơn thì hút mạnh hơn
          </div>
          <div className="cap-hinh">
            <InlineChem3DCanvas
              testId="inter-vdw-pentane-3d"
              heightClass="h-[320px] sm:h-[380px]"
              models={[
                {
                  id: 'vdw_pentane',
                  label: 'Pentane',
                  caption: 'Pentane mạch thẳng (C₅H₁₂): diện tích tiếp xúc lớn · sôi ở 36,1 °C (so với Neopentane: 9,5 °C).',
                },
                {
                  id: 'vdw_neopentane',
                  label: 'Neopentane',
                  caption: 'Neopentane dạng cầu (C₅H₁₂): diện tích tiếp xúc nhỏ · sôi ở 9,5 °C (so với Pentane: 36,1 °C).',
                },
              ]}
            />
            <div className="space-y-2.5 text-sm text-slate-700 leading-relaxed" data-testid="detail-vdw_area">
              <div className="bg-white rounded-xl p-3.5 border border-slate-200 space-y-2">
                <div className="font-bold text-[#1B263B]">
                  Cùng khối lượng phân tử M: mạch thẳng có nhiệt độ sôi cao hơn mạch nhánh.
                </div>
                <div>
                  • <b>C₅H₁₂ (M = 72):</b> <b>Pentane</b> mạch thẳng (CH₃–CH₂–CH₂–CH₂–CH₃) nhiều điểm tiếp xúc (<b className="whitespace-nowrap">36,1 °C</b>) &gt; <b>Neopentane</b> mạch nhánh gọn hình cầu (<b className="whitespace-nowrap">9,5 °C</b>).
                </div>
                <div>
                  • <b>C₄H₁₀ (M = 58):</b> <b className="whitespace-nowrap">Butane (−0,5 °C)</b> &gt; <b className="whitespace-nowrap">Isobutane (−11,7 °C)</b> vì mạch thẳng tiếp xúc lớn hơn mạch nhánh.
                </div>
              </div>
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-950">
                <b>Ghi nhớ:</b> Càng nhiều nhánh, phân tử càng thu gọn thành hình cầu nên diện tích tiếp xúc nhỏ, lực van der Waals giảm và <b>t° sôi giảm</b>.
              </div>
            </div>
          </div>
        </div>

        {/* 2e. Hai trường hợp hay nhầm: CCl₄ và CHCl₃; CH₃F và C₂H₆ */}
        <div data-testid="vdw-2e" className="bg-[#F4F6F9] rounded-2xl p-4 border border-slate-200 space-y-3">
          <div className="font-extrabold text-[#1B263B] text-sm">
            2e. Hai trường hợp hay nhầm: CCl₄ và CHCl₃; CH₃F và C₂H₆
          </div>
          <div className="cap-hinh">
            <div className="bg-white rounded-xl p-2.5 border border-slate-200">
              <VanDerWaalsTrapsSvg />
            </div>
            <div className="space-y-2.5 text-xs text-slate-800 leading-relaxed" data-testid="detail-vdw_traps">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse bg-white rounded-xl overflow-hidden border border-amber-200 text-xs">
                  <thead>
                    <tr className="bg-amber-100/80 text-[#1B263B]">
                      <th className="px-2.5 py-2 font-extrabold border-b border-amber-200">Tình huống</th>
                      <th className="px-2.5 py-2 font-extrabold border-b border-amber-200">Cặp chất</th>
                      <th className="px-2.5 py-2 font-extrabold border-b border-amber-200">Giải thích</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-amber-100 text-slate-800">
                    <tr>
                      <td className="px-2.5 py-2 font-bold text-[#1B263B]">M và số e chênh lệch lớn</td>
                      <td className="px-2.5 py-2 font-bold">
                        <InterText text="CCl₄ (M = 154 · 74e · không phân cực · 76,7 °C) > CHCl₃ (M = 119,5 · 58e · phân cực · 61,2 °C)" />
                      </td>
                      <td className="px-2.5 py-2"><InterText text="Số e và kích thước đám mây electron lớn hơn nhiều nên lực van der Waals mạnh hơn hẳn (+15,5 °C)." /></td>
                    </tr>
                    <tr>
                      <td className="px-2.5 py-2 font-bold text-[#1B263B]">Cùng tổng số e (18e)</td>
                      <td className="px-2.5 py-2 font-bold">
                        <InterText text="CH₃F (M = 34 · 18e · phân cực · −78,3 °C) > C₂H₆ (M = 30 · 18e · không phân cực · −89,0 °C)" />
                      </td>
                      <td className="px-2.5 py-2"><InterText text="Lực khuếch tán tương đương, phân tử phân cực có thêm tương tác giữa hai đầu trái dấu (+10,7 °C; CH₃F không tự tạo liên kết hydrogen)." /></td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* MỤC 3. SO SÁNH ĐỘ MẠNH CÁC LỰC */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[#1B263B] font-black text-base">
            <span className="w-7 h-7 rounded-xl bg-[#1B263B] text-amber-300 flex items-center justify-center text-xs font-black">
              3
            </span>
            <span>So sánh độ mạnh các lực</span>
          </div>
          <span className="text-xs font-extrabold text-[#C93C1B]">
            Ion &gt; Cộng hóa trị &gt; Hydrogen &gt;&gt; van der Waals
          </span>
        </div>

        <div className="cap-hinh">
          <div className="bg-[#F4F6F9] rounded-2xl p-3.5 border border-slate-200 space-y-2">
            <div className="font-bold text-[#1B263B] text-sm">
              Hai loại lực trên hai phân tử ethanol
            </div>
            <div className="bg-white rounded-xl border border-[#CBD5E1] p-2 flex items-center justify-center">
              <HinhHaiLucSvg testId="inter-theory-hailuc-svg" className="w-full max-w-[440px] h-auto block select-none" />
            </div>
          </div>

          <div className="space-y-2">
            {BOND_STRENGTH_SCALE.map((tier) => {
              const isOpen = openBondRank === tier.rank;
              return (
                <div
                  key={tier.rank}
                  className={`rounded-2xl border transition ${tier.cardCls}`}
                >
                  <button
                    type="button"
                    data-testid={`bond-tier-btn-${tier.rank}`}
                    onClick={() => toggleVal(openBondRank, tier.rank, setOpenBondRank)}
                    className="w-full p-3 text-left cursor-pointer space-y-1 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-black text-[#1B263B] text-sm">
                        {tier.rank}. {tier.name}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span className={`px-2.5 py-0.5 rounded-full border font-extrabold ${tier.badgeCls}`}>
                          {tier.energy}
                        </span>
                        <span className="font-black text-[#C93C1B]">{isOpen ? '▴' : '▾'}</span>
                      </div>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-white/80 overflow-hidden">
                      <div className={`h-full rounded-full ${tier.barCls} ${tier.barWidth}`} />
                    </div>
                    <div className="font-semibold text-[#1B263B]"><InterText text={tier.evidence} /></div>
                  </button>
                  {isOpen && (
                    <div
                      className="px-3 pb-2.5 pt-1 border-t border-slate-200/70 text-xs text-slate-700 font-medium leading-relaxed"
                      data-testid={`bond-tier-detail-${tier.rank}`}
                    >
                      <b>Cơ chế:</b> {tier.mechanism}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* MỤC 4. KHI NÓNG CHẢY, SÔI THÌ ĐỨT LỰC NÀO */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-3">
        <div className="flex items-center gap-2 text-[#1B263B] font-black text-base">
          <span className="w-7 h-7 rounded-xl bg-[#C93C1B] text-white flex items-center justify-center text-xs font-black">
            4
          </span>
          <span>Khi nóng chảy, sôi thì đứt lực nào</span>
        </div>
        <PhaseBreakDiagram
          formula={activeBreakFormula}
          onSelectFormula={(f) => {
            setActiveBreakFormula(f);
            playSound('click', soundEnabled);
          }}
        />
      </div>

      {/* MỤC 5. ĐỘ TAN TRONG NƯỚC + THANH TRƯỢT DÃY ALCOHOL */}
      <div
        data-testid="inter-solubility-card"
        className="bg-white rounded-2xl p-5 border border-emerald-200 shadow-xs space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[#1B263B] font-black text-base">
            <span className="w-7 h-7 rounded-xl bg-emerald-600 text-white flex items-center justify-center text-xs font-black">
              5
            </span>
            <span>Độ tan trong nước</span>
          </div>
          <span className="text-xs font-extrabold text-emerald-700">
            Quy tắc: chất phân cực tan tốt trong dung môi phân cực
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          {INTERMOLECULAR_THEORY_TABLES.solubilityGroups.map((grp, idx) => {
            const boxStyle =
              idx === 0
                ? 'bg-emerald-50/75 border-emerald-200 text-emerald-950'
                : idx === 1
                ? 'bg-sky-50/75 border-sky-200 text-sky-950'
                : 'bg-slate-50 border-slate-200 text-slate-900';
            const badgeStyle =
              idx === 0
                ? 'bg-emerald-600 text-white'
                : idx === 1
                ? 'bg-sky-600 text-white'
                : 'bg-slate-600 text-white';
            return (
              <div key={grp.id} className={`rounded-2xl p-3.5 border space-y-2 ${boxStyle}`}>
                <span className={`inline-block px-2.5 py-0.5 rounded-lg text-[10.5px] font-black ${badgeStyle}`}>
                  {grp.badge}
                </span>
                <div className="font-black text-sm text-[#1B263B]">{grp.title}</div>
                <div className="flex flex-wrap gap-1">
                  {grp.substances.map((sub) => (
                    <span
                      key={sub}
                      className="px-2 py-0.5 rounded-md bg-white border border-slate-200 font-extrabold text-[#1B263B]"
                    >
                      {sub}
                    </span>
                  ))}
                </div>
                <p className="text-slate-700 leading-relaxed">{grp.mechanism}</p>
                <div className="pt-1 border-t border-slate-200/70 text-[13px] font-semibold text-slate-600 leading-relaxed">
                  <Lightbulb className="w-3.5 h-3.5 inline-block mr-1 align-[-2px] text-amber-600 shrink-0" />{grp.note}
                </div>
              </div>
            );
          })}
        </div>

        <AlcoholChainSlider soundEnabled={soundEnabled} />
      </div>

      {/* MỤC 6. BỐN BẪY NHIỆT ĐỘ SÔI */}
      <div
        data-testid="inter-four-bp-traps"
        className="bg-white rounded-2xl p-5 border border-orange-200 shadow-xs space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[#1B263B] font-black text-base">
            <span className="w-7 h-7 rounded-xl bg-[#C93C1B] text-white flex items-center justify-center text-xs font-black">
              6
            </span>
            <span>Bốn bẫy nhiệt độ sôi và liên kết hydrogen hay gặp</span>
          </div>
          <span className="text-xs font-bold text-[#C93C1B]">
            Tránh nhầm ở câu trắc nghiệm và Đúng / Sai
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-700">
          <div className="rounded-xl bg-amber-50/80 border border-amber-200 p-3 space-y-1">
            <div className="font-extrabold text-[#1B263B]">
              1. HCl không tạo liên kết hydrogen dù χ(Cl) = 3,16 &gt; χ(N) = 3,04
            </div>
            <p className="leading-relaxed">
              Nguyên tử Cl thuộc chu kì 3 có bán kính lớn làm mật độ điện tích âm trên Cl loãng, lực hút với H(δ<sup>+</sup>) quá yếu nên không tạo được liên kết hydrogen.
            </p>
          </div>

          <div className="rounded-xl bg-amber-50/80 border border-amber-200 p-3 space-y-1">
            <div className="font-extrabold text-[#1B263B]">
              2. CH<sub>3</sub>CHO không tự tạo liên kết hydrogen với nhau
            </div>
            <p className="leading-relaxed">
              Trong CH<sub>3</sub>–CH=O, toàn bộ nguyên tử H chỉ gắn với C (không có nhóm –OH) nên không tự tạo liên kết hydrogen với nhau, nhưng nguyên tử O vẫn tạo được liên kết hydrogen với H<sub>2</sub>O.
            </p>
          </div>

          <div className="rounded-xl bg-amber-50/80 border border-amber-200 p-3 space-y-1 text-sm">
            <div className="font-extrabold text-[#1B263B]">
              3. CCl<sub>4</sub> không phân cực (74e, <span className="whitespace-nowrap">76,7 °C</span>) sôi cao hơn CHCl<sub>3</sub> phân cực (58e, <span className="whitespace-nowrap">61,2 °C</span>)
            </div>
            <p className="leading-relaxed text-[13.5px]">
              CCl<sub>4</sub> có số electron (74e &gt; 58e), khối lượng phân tử và kích thước đám mây electron lớn hơn hẳn CHCl<sub>3</sub> nên tương tác van der Waals mạnh hơn, thắng ảnh hưởng của độ phân cực.
            </p>
          </div>

          <div className="rounded-xl bg-amber-50/80 border border-amber-200 p-3 space-y-1">
            <div className="font-extrabold text-[#1B263B]">
              4. H<sub>2</sub>O (<span className="whitespace-nowrap">100 °C</span>) &gt; NH<sub>3</sub> (<span className="whitespace-nowrap">−33,4 °C</span>) và các hệ đặc biệt
            </div>
            <p className="leading-relaxed">
              O có độ âm điện lớn hơn N và mỗi phân tử H<sub>2</sub>O tạo tối đa 4 (trung bình 2) liên kết H, nhiều hơn NH<sub>3</sub> (trung bình 1). Ghi nhớ thêm: 4 kiểu liên kết H trong hỗn hợp H<sub>2</sub>O + HF và C<sub>2</sub>H<sub>5</sub>OH + H<sub>2</sub>O; liên kết H nội phân tử của ethylene glycol (HO–CH<sub>2</sub>–CH<sub>2</sub>–OH); và dạng dimer vòng đôi của CH<sub>3</sub>COOH (<span className="whitespace-nowrap">118 °C</span>).
            </p>
          </div>
        </div>
      </div>

      {/* MỤC 7. BẢNG TRA CỨU SỐ LIỆU */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[#1B263B] font-black text-base">
            <span className="w-7 h-7 rounded-xl bg-[#1B263B] text-amber-300 flex items-center justify-center text-xs font-black">
              7
            </span>
            <span>Bảng tra cứu số liệu thực nghiệm</span>
          </div>
          <button
            type="button"
            data-testid="toggle-ref-tables"
            onClick={() => {
              setOpenRefTables((prev) => !prev);
              playSound('click', soundEnabled);
            }}
            className="px-3.5 py-2 rounded-xl bg-[#F4F6F9] hover:bg-slate-200/70 border border-slate-200 text-xs font-extrabold text-[#1B263B] cursor-pointer transition flex items-center gap-2"
          >
            <span>Halogen, Khí hiếm, Hydride nhóm VA/VIA/VIIA</span>
            <span className="text-[#C93C1B]">{openRefTables ? '▴ Thu gọn' : '▾ Mở rộng'}</span>
          </button>
        </div>

        {openRefTables && (
          <div className="mt-2 space-y-3" data-testid="ref-tables-content">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="overflow-x-auto border border-slate-200 rounded-2xl">
                <table className="w-full text-xs text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-100 text-[#1B263B] font-extrabold">
                      <th className="px-3 py-2">Halogen</th>
                      <th className="px-3 py-2">Số e / M</th>
                      <th className="px-3 py-2">Trạng thái</th>
                      <th className="px-3 py-2">t° nóng chảy</th>
                      <th className="px-3 py-2">t° sôi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {INTERMOLECULAR_THEORY_TABLES.halogens.map((row) => (
                      <tr key={row.formula} className="border-t border-slate-100 font-semibold text-slate-700">
                        <td className="px-3 py-2 font-black text-[#1B263B]">{row.formula}</td>
                        <td className="px-3 py-2">{row.eCount}e / {row.m}</td>
                        <td className="px-3 py-2">{row.state}</td>
                        <td className="px-3 py-2 whitespace-nowrap">{row.mp}</td>
                        <td className="px-3 py-2 font-bold text-[#C93C1B] whitespace-nowrap">{row.bp}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="overflow-x-auto border border-slate-200 rounded-2xl">
                <table className="w-full text-xs text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-100 text-[#1B263B] font-extrabold">
                      <th className="px-3 py-2">Khí hiếm</th>
                      <th className="px-3 py-2">Số electron</th>
                      <th className="px-3 py-2">Khối lượng (M)</th>
                      <th className="px-3 py-2">t° sôi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {INTERMOLECULAR_THEORY_TABLES.nobleGases.map((row) => (
                      <tr key={row.formula} className="border-t border-slate-100 font-semibold text-slate-700">
                        <td className="px-3 py-2 font-black text-[#1B263B]">{row.formula}</td>
                        <td className="px-3 py-2">{row.eCount}e</td>
                        <td className="px-3 py-2">{row.m}</td>
                        <td className="px-3 py-2 font-bold text-indigo-700 whitespace-nowrap">{row.bp}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="space-y-2">
              {INTERMOLECULAR_THEORY_TABLES.hydrides.map((row) => (
                <div key={row.group} className="p-3 rounded-xl bg-[#F4F6F9] border border-slate-200 text-xs space-y-0.5">
                  <div className="font-extrabold text-[#1B263B]">
                    {row.group}: <span className="text-[#C93C1B]"><InterText text={row.list} /></span>
                  </div>
                  <div className="text-slate-600 font-medium"><InterText text={row.note} /></div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ==================== COMPONENT CHÍNH: INTERMOLECULAR GAME (GAME 15) ==================== */
export default function IntermolecularGame({
  items,
  onScore,
  soundEnabled,
  teacherMode = false,
  isTeacher = false,
  globalStreak = 0,
  onResetFilter,
  gradeFilter = 'all',
  onOpenHBondModel = null,
  initialTab = 'theory',
  onTheoryViewChange,
}) {
  const {
    filteredItems: curriculumItems,
    resetCurriculumFilter,
    filterProps,
  } = useCurriculumFilter(items, { gradeFilter });

  const isStudentView = useIsStudentView();
  const studentTheoryState = useStudentTheoryState();
  const [sectionTab, setSectionTab] = useState(() => (isStudentView ? 'practice' : initialTab));
  const [theoryFullscreen, setTheoryFullscreen] = useState(false); // 'theory' | 'arena' | 'hbond_filter' | 'ion_crystal' | 'practice'
  const [modeFilter, setModeFilter] = useState('all'); // 'all' | 'order' | 'choice' | 'true_false' | 'short_answer'
  const [idx, setIdx] = useState(0);
  const [localScore, setLocalScore] = useState(0);
  const [scoredIds, setScoredIds] = useState(() => new Set());
  const timer = useGameTimer(420);
  const { setRunning: setTimerRunning } = timer;
  const isTheoryTab = ['theory', 'ch3_steps', 'ch3_traps'].includes(sectionTab);

  useEffect(() => {
    if (!isTheoryTab) setTheoryFullscreen(false);
  }, [isTheoryTab]);

  useEffect(() => {
    setTimerRunning(!isTheoryTab);
    onTheoryViewChange?.(isTheoryTab);
    return () => onTheoryViewChange?.(false);
  }, [isTheoryTab, setTimerRunning, onTheoryViewChange]);

  // State cho câu đang làm
  const [orderPicked, setOrderPicked] = useState([]);
  const [pickedOptIdx, setPickedOptIdx] = useState(null);
  const [wrongPickedIndices, setWrongPickedIndices] = useState([]);
  const [tfAnswers, setTfAnswers] = useState({}); // { a: true|false, ... }
  const [shortInput, setShortInput] = useState('');
  const [submitState, setSubmitState] = useState(null);
  const [showHint, setShowHint] = useState(false);

  const filteredItems = useMemo(() => {
    if (modeFilter === 'all') return curriculumItems;
    return curriculumItems.filter((it) => it.mode === modeFilter);
  }, [curriculumItems, modeFilter]);

  const modeCounts = useMemo(() => {
    const counts = { all: curriculumItems.length, order: 0, choice: 0, true_false: 0, short_answer: 0 };
    curriculumItems.forEach((it) => {
      if (counts[it.mode] !== undefined) counts[it.mode] += 1;
    });
    return counts;
  }, [curriculumItems]);

  useEffect(() => {
    if (modeFilter !== 'all' && (modeCounts[modeFilter] || 0) === 0) {
      setModeFilter('all');
    }
  }, [modeFilter, modeCounts]);

  const resetAttemptState = () => {
    setOrderPicked([]);
    setPickedOptIdx(null);
    setWrongPickedIndices([]);
    setTfAnswers({});
    setShortInput('');
    setSubmitState(null);
    setShowHint(false);
  };

  const baiLam = useLuuBaiLam('intermolecular', filteredItems);

  const filterKey = useMemo(
    () => `${modeFilter}_${filteredItems.map((it) => it.id).join('|')}`,
    [modeFilter, filteredItems],
  );

  const prevFilterKeyRef = React.useRef(null);
  useEffect(() => {
    const isInitial = prevFilterKeyRef.current === null;
    prevFilterKeyRef.current = filterKey;
    setIdx(isInitial ? baiLam.savedInitialIndex : 0);
  }, [filterKey]);

  const safeIdx = filteredItems.length > 0 ? Math.min(idx, filteredItems.length - 1) : 0;
  const item = filteredItems[safeIdx];
  const currentItemId = item?.id || '';
  const shuffledChoices = useMemo(() => (item?.mode === 'choice' ? getShuffledChoices(item) : []), [item]);

  useEffect(() => {
    if (!currentItemId) return;
    baiLam.setLastPosition(currentItemId, safeIdx);
    const saved = baiLam.getSaved(currentItemId);
    if (saved) {
      setOrderPicked(saved.orderPicked || []);
      setPickedOptIdx(saved.pickedOptIdx ?? null);
      setTfAnswers(saved.tfAnswers || {});
      setShortInput(saved.shortInput ?? '');
      setWrongPickedIndices(Array.isArray(saved.wrongPickedIndices) ? saved.wrongPickedIndices : []);
      setSubmitState(saved.submitState ?? null);
      setShowHint(Boolean(saved.showHint));
    } else {
      resetAttemptState();
    }
  }, [currentItemId]);

  if (!items || items.length === 0) {
    return <EmptyFilterState onReset={onResetFilter} />;
  }

  const jumpTo = (nextIdx) => {
    setIdx(Math.max(0, Math.min(nextIdx, Math.max(0, filteredItems.length - 1))));
    playSound('click', soundEnabled);
  };

  const handleRedoCurrent = () => {
    if (item?.id) baiLam.clearState(item.id);
    resetAttemptState();
  };

  const awardQuestionPoints = (targetItem, pts = 20) => {
    if (!targetItem) return true;
    const already = scoredIds.has(targetItem.id);
    if (!already) {
      setScoredIds((prev) => new Set(prev).add(targetItem.id));
      if (FEATURES.scoring) setLocalScore((s) => s + pts);
    }
    onScore?.(already ? 0 : pts, true, {
      id: targetItem.id,
      topic: targetItem.title || 'LK Hydrogen & van der Waals',
      title: targetItem.title,
    });
    return already;
  };

  const handleSubmitOrder = () => {
    if (!item) return;
    const res = evaluateIntermolecularAnswer(item, orderPicked);
    setSubmitState(res);
    if (res.incomplete) {
      playSound('wrong', soundEnabled);
      return;
    }
    baiLam.recordState(item.id, {
      orderPicked: [...orderPicked],
      submitState: res,
      showHint,
      result: res.ok ? 'dung' : 'sai',
    });
    if (res.ok) {
      playSound('correct', soundEnabled);
      awardQuestionPoints(item, 20);
    } else {
      playSound('wrong', soundEnabled);
      onScore?.(0, false, {
        id: item.id,
        topic: 'LK Hydrogen & van der Waals',
        title: item.title,
        misconception: res.msg,
        answerSignature: `order:${orderPicked.join('<')}`,
      });
    }
  };

  const handlePickChoice = (cIdx) => {
    if (!item || isLocked) return;
    setPickedOptIdx(cIdx);
    setSubmitState(null);
    playSound('click', soundEnabled);
  };

  const handleSubmitChoice = () => {
    if (!item) return;
    const chosen = pickedOptIdx !== null ? shuffledChoices[pickedOptIdx] : null;
    const res = evaluateIntermolecularAnswer(item, { chosen });
    setSubmitState(res);
    if (res.incomplete) {
      playSound('wrong', soundEnabled);
      return;
    }
    const nextWrongPicked = res.ok
      ? wrongPickedIndices
      : Array.from(new Set([...wrongPickedIndices, pickedOptIdx]));
    if (!res.ok) setWrongPickedIndices(nextWrongPicked);
    baiLam.recordState(item.id, {
      pickedOptIdx,
      wrongPickedIndices: nextWrongPicked,
      submitState: res,
      showHint,
      result: res.ok ? 'dung' : 'sai',
    });
    if (res.ok) {
      playSound('correct', soundEnabled);
      awardQuestionPoints(item, 15);
    } else {
      playSound('wrong', soundEnabled);
      onScore?.(0, false, {
        id: item.id,
        topic: 'LK Hydrogen & van der Waals',
        title: item.title,
        misconception: res.msg,
        answerSignature: `choice:${pickedOptIdx}`,
      });
    }
  };

  const handleSubmitTrueFalse = () => {
    if (!item) return;
    const res = evaluateIntermolecularAnswer(item, tfAnswers);
    setSubmitState(res);
    if (res.incomplete) {
      playSound('wrong', soundEnabled);
      return;
    }
    baiLam.recordState(item.id, {
      tfAnswers: { ...tfAnswers },
      submitState: res,
      showHint,
      result: res.ok ? 'dung' : 'sai',
    });
    if (res.ok) {
      playSound('correct', soundEnabled);
      awardQuestionPoints(item, 20);
    } else {
      playSound('wrong', soundEnabled);
      const tfSig = `tf:${(item.statements || []).map((st) => `${st.id}:${tfAnswers[st.id]}`).join(',')}`;
      const pts = !isStudentView && (res.correctCount || 0) >= 3 ? 10 : 0;
      if (pts > 0) {
        awardQuestionPoints(item, pts);
      } else {
        onScore?.(0, false, {
          id: item.id,
          topic: 'LK Hydrogen & van der Waals (Đúng/Sai)',
          title: item.title,
          misconception: item.misconception || res.msg,
          answerSignature: tfSig,
        });
      }
    }
  };

  const handleSubmitShort = () => {
    if (!item) return;
    const res = evaluateIntermolecularAnswer(item, shortInput);
    setSubmitState(res);
    if (res.incomplete) {
      playSound('wrong', soundEnabled);
      return;
    }
    baiLam.recordState(item.id, {
      shortInput,
      submitState: res,
      showHint,
      result: res.ok ? 'dung' : 'sai',
    });
    if (res.ok) {
      playSound('correct', soundEnabled);
      awardQuestionPoints(item, 15);
    } else {
      playSound('wrong', soundEnabled);
      onScore?.(0, false, {
        id: item.id,
        topic: 'LK Hydrogen & van der Waals (Trả lời ngắn)',
        title: item.title,
        misconception: res.msg,
        answerSignature: `short:${String(shortInput || '').trim()}`,
      });
    }
  };

  const handleTeacherSolve = () => {
    if (!teacherMode || !item) return;
    if (item.mode === 'order') {
      setOrderPicked([...(item.answer || [])]);
      setSubmitState({ ok: true, msg: `Đáp án mẫu (GV): ${(item.answer || []).join(' < ')}.` });
    } else if (item.mode === 'choice') {
      const rightIdx = shuffledChoices.findIndex((c) => c.isCorrect);
      setPickedOptIdx(rightIdx >= 0 ? rightIdx : 0);
      setSubmitState({ ok: true, msg: `Đáp án mẫu (GV): ${item.options?.[item.ans ?? 0]}` });
    } else if (item.mode === 'true_false') {
      const filled = {};
      (item.statements || []).forEach((st) => { filled[st.id] = st.isTrue; });
      setTfAnswers(filled);
      setSubmitState({ ok: true, correctCount: 4, totalCount: 4, msg: 'Đã hiện đáp án mẫu 4 ý (Đúng/Sai).' });
    } else if (item.mode === 'short_answer') {
      const ansText = hienSo(item.answer);
      setShortInput(ansText);
      setSubmitState({
        ok: true,
        msg: `Đáp án mẫu (GV): ${ansText}${item.unit ? ` ${item.unit}` : ''}.`,
      });
    }
    playSound('snap', soundEnabled);
  };

  const diffMeta = DIFFICULTY_META[item?.difficulty] || DIFFICULTY_META[1];
  const isFinalSubmitted = Boolean(submitState && !submitState.incomplete);
  const laGiaoVien = !isStudentView;
  const isAnsweredCorrect = Boolean(isFinalSubmitted && submitState.ok);
  const canViewAnswer = duocXemDapAn({ laGiaoVien, daDung: isAnsweredCorrect });
  const isLocked = isAnsweredCorrect || (isFinalSubmitted && laGiaoVien);
  const canSubmitAgain =
    item?.mode === 'short_answer' ? !isAnsweredCorrect : !isLocked;

  const studentTheory = renderStudentTheoryDrawer({
    state: studentTheoryState,
    soundEnabled,
    tabs: [
      {
        id: 'theory',
        label: 'Lý thuyết',
        render: ({ close }) => (
          <IntermolecularTheoryPanel
            soundEnabled={soundEnabled}
            onStartPractice={() => close()}
            onOpenHBondModel={onOpenHBondModel}
          />
        ),
      },
      {
        id: 'ch3_steps',
        label: 'Quy trình Δχ & t°s',
        render: ({ close }) => (
          <Ch3BondingStepsPanel soundEnabled={soundEnabled} onGoStage={() => close()} />
        ),
      },
      {
        id: 'ch3_traps',
        label: 'Bẫy hay gặp (4)',
        render: ({ close }) => (
          <Ch3BondingTrapsPanel soundEnabled={soundEnabled} onGoStage={() => close()} />
        ),
      },
    ],
  });

  const studentInterLine = filteredItems.length > 0 && item
    ? `Câu ${safeIdx + 1}/${filteredItems.length} · ${formatShortChapterLabel(getChapterLabel(item.grade, item.chapterId)) || 'Chương 3'}`
    : 'Hydrogen & t° sôi';

  return (
    <div className="space-y-4">
      {/* Thanh chuyển tab chính (ẩn ở màn hình học sinh tối giản; Lý thuyết/Bẫy gom vào nút "Lý thuyết") */}
      {!isStudentView && (
      <div
        data-testid="inter-subtab-bar"
        className="w-full bg-[#1B263B] rounded-2xl p-2 flex flex-wrap items-center gap-1.5 shadow-xs"
      >
        <button
          type="button"
          data-testid="inter-tab-theory"
          onClick={() => { setSectionTab('theory'); playSound('click', soundEnabled); }}
          className={`px-2.5 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer inline-flex items-center gap-1 whitespace-nowrap transition ${
            sectionTab === 'theory' ? 'bg-amber-400 text-[#1B263B]' : 'bg-white/15 text-slate-200 hover:bg-white/25'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5 shrink-0" /> 1. Lý thuyết
        </button>
        <button
          type="button"
          data-testid="inter-tab-ch3-steps"
          onClick={() => { setSectionTab('ch3_steps'); playSound('click', soundEnabled); }}
          className={`px-2.5 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer whitespace-nowrap transition ${
            sectionTab === 'ch3_steps' ? 'bg-amber-400 text-[#1B263B]' : 'bg-white/15 text-slate-200 hover:bg-white/25'
          }`}
        >
          2. Quy trình Δχ &amp; t°s
        </button>
        <button
          type="button"
          data-testid="inter-tab-ch3-traps"
          onClick={() => { setSectionTab('ch3_traps'); playSound('click', soundEnabled); }}
          className={`px-2.5 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer whitespace-nowrap transition ${
            sectionTab === 'ch3_traps' ? 'bg-amber-400 text-[#1B263B]' : 'bg-white/15 text-slate-200 hover:bg-white/25'
          }`}
        >
          3. Bẫy hay gặp (4)
        </button>
        <button
          type="button"
          data-testid="inter-tab-practice"
          onClick={() => { setSectionTab('practice'); playSound('click', soundEnabled); }}
          className={`px-2.5 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer inline-flex items-center gap-1 whitespace-nowrap transition ${
            sectionTab === 'practice' ? 'bg-[#C93C1B] text-white' : 'bg-white/15 text-slate-200 hover:bg-white/25'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 shrink-0" /> 4. Bài tập ({items.length})
        </button>
        <button
          type="button"
          data-testid="inter-tab-arena"
          onClick={() => { setSectionTab('arena'); playSound('click', soundEnabled); }}
          className={`px-2.5 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer whitespace-nowrap transition ${
            sectionTab === 'arena' ? 'bg-emerald-400 text-[#1B263B]' : 'bg-white/15 text-slate-200 hover:bg-white/25'
          }`}
        >
          So sánh t°s
        </button>
        <button
          type="button"
          data-testid="inter-tab-hbond-filter"
          onClick={() => { setSectionTab('hbond_filter'); playSound('click', soundEnabled); }}
          className={`px-2.5 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer whitespace-nowrap transition ${
            sectionTab === 'hbond_filter' ? 'bg-sky-300 text-[#1B263B]' : 'bg-white/15 text-slate-200 hover:bg-white/25'
          }`}
        >
          Sàng lọc 11 chất
        </button>
        <button
          type="button"
          data-testid="inter-tab-ion-crystal"
          onClick={() => { setSectionTab('ion_crystal'); playSound('click', soundEnabled); }}
          className={`px-2.5 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer whitespace-nowrap transition ${
            sectionTab === 'ion_crystal' ? 'bg-orange-300 text-[#1B263B]' : 'bg-white/15 text-slate-200 hover:bg-white/25'
          }`}
        >
          Ion – Tinh thể
        </button>
        {isTheoryTab && (
          <NutToanManHinh
            onClick={() => setTheoryFullscreen(true)}
            tone="dark"
            teacherMode={teacherMode}
            className="ml-auto"
            testId="inter-fullscreen-btn"
          />
        )}
      </div>
      )}

      {(!isTheoryTab || isStudentView) && (
      <GameHUD
        studentLine={studentInterLine}
        studentTheoryButton={studentTheory?.button}
        label={
          sectionTab === 'arena'
            ? 'Hóa học 10 KNTT · Ch. 3 • So sánh t°s / t°nc'
            : sectionTab === 'hbond_filter'
              ? 'Hóa học 10 KNTT · Ch. 3 • Sàng lọc chất tạo Liên kết Hydrogen'
              : sectionTab === 'ion_crystal'
                ? 'Hóa học 10 KNTT · Ch. 3 • Ion, Tinh thể & Thực tế'
                : item
                  ? `Lớp ${item.grade} • ${MODE_BADGE_MAP[item.mode] || 'Luyện tập'}`
                  : 'Liên kết Hydrogen & Tương tác van der Waals'
        }
        title={
          sectionTab === 'arena'
            ? 'So sánh t°s / t°nc'
            : sectionTab === 'hbond_filter'
              ? 'Sàng lọc 11 chất (LK Hydrogen)'
              : sectionTab === 'ion_crystal'
                ? 'Ion · Tinh thể · Thực tế'
                : filteredItems.length
                  ? `Câu #${safeIdx + 1} / ${filteredItems.length}`
                  : '0 câu hỏi'
        }
        subtitle={sectionTab === 'practice' && item ? getChapterLabel(item.grade, item.chapterId) : undefined}
        timer={timer}
        score={localScore}
        streak={globalStreak}
      />
      )}

      {isStudentView && studentTheory?.panel}

      {!isStudentView && isTheoryTab ? (
        <KhungToanManHinh
          isOpen={theoryFullscreen}
          onOpenChange={setTheoryFullscreen}
          title={
            sectionTab === 'theory'
              ? 'Liên kết Hydrogen và van der Waals · Lý thuyết'
              : sectionTab === 'ch3_steps'
                ? 'Liên kết Hydrogen và van der Waals · Quy trình giải'
                : 'Liên kết Hydrogen và van der Waals · Bẫy hay gặp'
          }
          testId="inter-fullscreen-frame"
        >
          {sectionTab === 'theory' ? (
            <IntermolecularTheoryPanel
              soundEnabled={soundEnabled}
              onStartPractice={() => { setSectionTab('practice'); playSound('click', soundEnabled); }}
              onOpenHBondModel={onOpenHBondModel}
            />
          ) : sectionTab === 'ch3_steps' ? (
            <Ch3BondingStepsPanel
              soundEnabled={soundEnabled}
              onGoStage={(next) => setSectionTab(next)}
            />
          ) : (
            <Ch3BondingTrapsPanel
              soundEnabled={soundEnabled}
              onGoStage={(next) => setSectionTab(next)}
            />
          )}
        </KhungToanManHinh>
      ) : sectionTab === 'arena' ? (
        <IntermolecularArenaPanel
          soundEnabled={soundEnabled}
          teacherMode={teacherMode}
          onAwardPoints={awardQuestionPoints}
        />
      ) : sectionTab === 'hbond_filter' ? (
        <HBondFilterGridPanel
          soundEnabled={soundEnabled}
          teacherMode={teacherMode}
          onAwardPoints={awardQuestionPoints}
        />
      ) : sectionTab === 'ion_crystal' ? (
        <BondCrystalPracticePanel
          soundEnabled={soundEnabled}
          teacherMode={teacherMode}
          onAwardPoints={awardQuestionPoints}
        />
      ) : (
        <>
          <CurriculumFilterBar {...filterProps} />

          <QuickCustomQuestionBar
            gameId="intermolecular"
            gameTitle="LK Hydrogen & van der Waals"
            teacherMode={teacherMode}
            isTeacher={isTeacher}
            onScore={onScore}
            soundEnabled={soundEnabled}
          />

          {/* Bộ lọc 4 dạng bài — ẩn ở màn hình học sinh tối giản */}
          {!isStudentView && (
          <div className="bg-white rounded-2xl p-3 border border-slate-200 shadow-xs flex flex-wrap items-center gap-1.5" data-testid="inter-mode-filters">
            <span className="text-[13px] font-extrabold uppercase text-slate-400 mr-1 flex items-center gap-1">
              <Filter className="w-3 h-3 text-[#C93C1B]" /> Dạng bài:
            </span>
            {INTERMOLECULAR_MODES.filter((m) => m.id === 'all' || (modeCounts[m.id] || 0) > 0).map((m) => (
              <button
                key={m.id}
                type="button"
                data-testid={`inter-mode-btn-${m.id}`}
                onClick={() => { setModeFilter(m.id); playSound('click', soundEnabled); }}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border transition cursor-pointer ${
                  modeFilter === m.id
                    ? 'bg-[#1B263B] text-white border-[#1B263B]'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-[#C93C1B]'
                }`}
              >
                {m.label} ({modeCounts[m.id] || 0})
              </button>
            ))}
          </div>
          )}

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
                studentAnswered={isFinalSubmitted}
              />

              <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 shadow-xs space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-1 rounded-lg bg-[#1B263B] text-white text-xs font-extrabold">
                      {MODE_BADGE_MAP[item.mode]}
                    </span>
                    <span className={`px-2.5 py-1 rounded-lg border text-xs font-extrabold ${diffMeta.cls}`}>
                      {diffMeta.label}
                    </span>
                  </div>
                </div>

                <div className="bg-[#F4F6F9] border border-slate-200 rounded-2xl p-4 space-y-1">
                  {isFinalSubmitted && canViewAnswer && (
                    <div data-testid="inter-revealed-title" className="text-[13px] font-bold text-[#475569]"><ChemText text={item.title} /></div>
                  )}
                  <h3 className="chem-question-text">
                    <ChemText text={item.question} />
                  </h3>
                </div>

                {/* -------- DẠNG 1: SẮP XẾP TĂNG DẦN T° SÔI / T° NÓNG CHẢY -------- */}
                {item.mode === 'order' && (
                  <div className="space-y-3" data-testid="inter-order-area">
                    <div className="min-h-[54px] bg-slate-50 border-2 border-dashed border-slate-300 rounded-2xl p-3 flex flex-wrap items-center gap-2">
                      {orderPicked.length === 0 ? (
                        <span className="text-[13px] font-medium text-[#475569]">
                          Bấm lần lượt các chất bên dưới theo chiều TĂNG DẦN (&lt;) – bấm lại thẻ đã chọn để gỡ ra...
                        </span>
                      ) : (
                        orderPicked.map((sym, i) => {
                          const posOk = isFinalSubmitted && canViewAnswer && item.answer?.[i] === sym;
                          const chipCls = isFinalSubmitted && canViewAnswer
                            ? posOk
                              ? 'bg-[#047857] text-white'
                              : 'bg-[#B91C1C] text-white'
                            : isFinalSubmitted && !submitState?.ok
                              ? 'bg-[#B91C1C] text-white'
                              : 'bg-[#1B263B] text-white';
                          return (
                            <React.Fragment key={sym}>
                              <button
                                type="button"
                                disabled={isLocked}
                                onClick={() => {
                                  if (isLocked) return;
                                  setOrderPicked((p) => p.filter((x) => x !== sym));
                                  setSubmitState(null);
                                }}
                                className={`min-h-[44px] px-3.5 py-2 rounded-xl text-[16px] font-semibold cursor-pointer ${chipCls}`}
                              >
                                {sym}
                              </button>
                              {i < orderPicked.length - 1 && (
                                <span className="font-bold text-[#C93C1B] text-base">&lt;</span>
                              )}
                            </React.Fragment>
                          );
                        })
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {(item.substances || []).map((sym) => {
                        const used = orderPicked.includes(sym);
                        return (
                          <button
                            key={sym}
                            type="button"
                            disabled={used || isLocked}
                            data-testid={`inter-sub-btn-${sym}`}
                            onClick={() => {
                              if (isLocked) return;
                              setOrderPicked((p) => [...p, sym]);
                              setSubmitState(null);
                              playSound('click', soundEnabled);
                            }}
                            className={`min-h-[44px] px-4 py-2.5 rounded-xl border-2 text-[16px] sm:text-[17px] font-medium transition ${
                              used
                                ? 'bg-slate-100 text-[#475569] opacity-50 border-slate-200 cursor-not-allowed'
                                : 'bg-white border-slate-300 hover:border-[#1B263B] text-[#1B263B] cursor-pointer shadow-2xs'
                            }`}
                          >
                            {sym}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* -------- DẠNG 2: TRẮC NGHIỆM 4 PHƯƠNG ÁN -------- */}
                {item.mode === 'choice' && (
                  <div className="grid grid-cols-1 gap-2.5" data-testid="inter-choice-area">
                    {shuffledChoices.map((ch, cIdx) => {
                      const isPicked = pickedOptIdx === cIdx;
                      const wasWrong = wrongPickedIndices.includes(cIdx);
                      const optState = isFinalSubmitted && canViewAnswer
                        ? ch.isCorrect
                          ? 'correct'
                          : isPicked || wasWrong
                            ? 'wrong'
                            : 'muted'
                        : wasWrong || (isFinalSubmitted && isPicked && !ch.isCorrect)
                          ? 'wrong'
                          : 'default';
                      return (
                        <OptionButton
                          key={cIdx}
                          testId={`inter-choice-${cIdx}`}
                          letter={['A', 'B', 'C', 'D'][cIdx]}
                          label={ch.text}
                          selected={isPicked}
                          state={optState}
                          disabled={isLocked}
                          onClick={() => handlePickChoice(cIdx)}
                        />
                      );
                    })}
                  </div>
                )}

                {/* -------- DẠNG 3: TRẮC NGHIỆM ĐÚNG / SAI 4 Ý (2025) -------- */}
                {item.mode === 'true_false' && (
                  <div className="space-y-2.5" data-testid="inter-tf-area">
                    {(item.statements || []).map((st) => {
                      const val = tfAnswers[st.id];
                      const revealed = isFinalSubmitted && canViewAnswer;
                      const stOk = revealed && val === st.isTrue;
                      return (
                        <div
                          key={st.id}
                          className={`p-3.5 rounded-2xl border-2 space-y-2 transition ${
                            revealed
                              ? stOk
                                ? 'bg-[#ECFDF5] border-[#A7F3D0]'
                                : 'bg-[#FEF2F2] border-[#FECACA]'
                              : 'bg-slate-50 border-slate-200'
                          }`}
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                            <div className="chem-option-text text-[#1B263B]">
                              <span className="inline-block px-2 py-0.5 rounded-md bg-[#1B263B] text-white text-[13px] font-bold mr-2">
                                {st.id})
                              </span>
                              <ChemText text={st.text} />
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              {[
                                { boolVal: true, label: 'Đúng' },
                                { boolVal: false, label: 'Sai' },
                              ].map((opt) => (
                                <button
                                  key={String(opt.boolVal)}
                                  type="button"
                                  disabled={isLocked}
                                  data-testid={`inter-tf-${st.id}-${opt.boolVal}`}
                                  onClick={() => {
                                    if (isLocked) return;
                                    setTfAnswers((p) => ({ ...p, [st.id]: opt.boolVal }));
                                    setSubmitState(null);
                                    playSound('click', soundEnabled);
                                  }}
                                  className={`min-h-[44px] px-4 py-2 rounded-xl text-[15px] font-semibold border-2 cursor-pointer transition ${
                                    val === opt.boolVal
                                      ? 'bg-[#1B263B] text-white border-[#1B263B]'
                                      : 'bg-white text-[#1B263B] border-slate-300 hover:border-[#1B263B]'
                                  }`}
                                >
                                  {opt.label}
                                </button>
                              ))}
                            </div>
                          </div>
                          {revealed && (
                            <div className="chem-explanation-text text-[#1B263B] bg-white/85 rounded-xl px-3 py-2 border border-slate-200">
                              <ChemText text={st.explain} />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* -------- DẠNG 4: TRẢ LỜI NGẮN -------- */}
                {item.mode === 'short_answer' && (
                  <div className="space-y-1" data-testid="inter-short-area">
                    <ODapSo
                      value={shortInput}
                      onChange={(nextVal) => { setShortInput(nextVal); setSubmitState(null); }}
                      onSubmit={handleSubmitShort}
                      dap={item.answer}
                      donVi={item.unit ? <ChemText text={item.unit} /> : ''}
                      trangThai={isFinalSubmitted ? (submitState.ok ? 'dung' : 'sai') : ''}
                      testId="inter-short-input"
                    />
                    <p className="text-xs text-slate-500">Dùng dấu phẩy cho số thập phân, ví dụ 1,5</p>
                  </div>
                )}

                {/* Thanh nút hành động chung */}
                <StudentStickyActionBar
                  isStudentView={isStudentView && canSubmitAgain}
                  className="flex flex-wrap items-center gap-2 pt-1"
                >
                  {canSubmitAgain && (
                    <Button
                      variant="primary"
                      size="md"
                      data-testid="inter-check-btn"
                      disabled={item.mode === 'short_answer' && !String(shortInput || '').trim()}
                      onClick={
                        item.mode === 'order'
                          ? handleSubmitOrder
                          : item.mode === 'choice'
                            ? handleSubmitChoice
                            : item.mode === 'true_false'
                              ? handleSubmitTrueFalse
                              : handleSubmitShort
                      }
                      leftIcon={<Check className="w-4 h-4" />}
                      className={isStudentView ? 'flex-1 sm:flex-none' : ''}
                    >
                      Nộp bài
                    </Button>
                  )}

                  <Button
                    variant="secondary"
                    size="md"
                    data-testid="inter-reset-btn"
                    onClick={() => { resetAttemptState(); playSound('click', soundEnabled); }}
                    leftIcon={<RotateCcw className="w-4 h-4" />}
                  >
                    Làm lại
                  </Button>

                  <Button
                    variant="amber"
                    size="md"
                    data-testid="inter-hint-btn"
                    onClick={() => { setShowHint((h) => !h); playSound('click', soundEnabled); }}
                    leftIcon={<Lightbulb className="w-4 h-4" />}
                  >
                    {showHint ? 'Ẩn gợi ý' : 'Gợi ý'}
                  </Button>

                  {teacherMode && !isStudentView && (
                    <Button
                      variant="secondary"
                      size="md"
                      data-testid="inter-solve-btn"
                      onClick={handleTeacherSolve}
                      leftIcon={<Eye className="w-4 h-4" />}
                      className="ml-auto"
                    >
                      Đáp án mẫu
                    </Button>
                  )}
                </StudentStickyActionBar>

                {/* Gợi ý từng bước (không làm lộ đáp án ở chế độ HS) */}
                {showHint && !isAnsweredCorrect && item.stepByStepHint?.length > 0 && (
                  <HintBox title="Gợi ý suy luận" testId="inter-hint-box">
                    {renderHintSteps(locGoiYChoHocSinh(item, item.stepByStepHint, { laGiaoVien }))}
                  </HintBox>
                )}

                {/* Kết quả & Giải thích / Bẫy nhận thức */}
                {submitState && (() => {
                  const studentWrongTitle =
                    item.mode === 'choice'
                      ? 'Chưa đúng, em chọn lại nhé'
                      : item.mode === 'true_false'
                        ? `Đúng ${submitState.correctCount ?? 0} trên ${submitState.totalCount ?? (item.statements || []).length} ý`
                        : item.mode === 'order'
                          ? submitState.isReversed
                            ? 'Chưa đúng, em đang xếp ngược chiều, hãy xếp lại nhé'
                            : 'Chưa đúng, em xếp lại rồi nộp nhé'
                          : 'Chưa đúng, em sửa rồi nộp lại nhé';
                  const showMisconception = Boolean(
                    isFinalSubmitted &&
                      !submitState.ok &&
                      item.misconception &&
                      (canViewAnswer || coTheHienBayHayNham(item.misconception, item, { laGiaoVien })),
                  );
                  return (
                  <div className="space-y-3">
                    <FeedbackBanner
                      tone={submitState.incomplete ? 'hint' : submitState.ok ? 'ok' : 'bad'}
                      testId="inter-feedback"
                      title={
                        submitState.incomplete
                          ? submitState.msg
                          : submitState.ok
                            ? `✓ Đúng – ${submitState.msg}`
                            : canViewAnswer
                              ? `✗ Sai — ${submitState.msg}`
                              : studentWrongTitle
                      }
                    >
                      {isFinalSubmitted && canViewAnswer && !submitState.ok && item.mode === 'choice' && (
                        <div className="bg-white/85 border border-emerald-200 rounded-xl p-2.5 text-[#047857] font-semibold">
                          Đáp án đúng: <ChemText text={shuffledChoices.find((c) => c.isCorrect)?.text || item.options?.[item.ans ?? 0]} />
                        </div>
                      )}

                      {isFinalSubmitted && canViewAnswer && !submitState.ok && item.mode === 'order' && !submitState.isReversed && (
                        <div className="bg-white/85 border border-emerald-200 rounded-xl p-2.5 text-[#047857] font-semibold">
                          Thứ tự đúng: {(item.answer || []).join(' < ')}
                        </div>
                      )}

                      {showMisconception && (
                        <div className="bg-white/85 border border-red-200 rounded-xl p-2.5 text-[#B91C1C] font-medium">
                          <AlertTriangle className="w-3.5 h-3.5 inline-block mr-1 align-[-2px] text-amber-700 shrink-0" /><b>Cảnh báo bẫy:</b> <ChemText text={item.misconception} />
                        </div>
                      )}

                      {isFinalSubmitted && canViewAnswer && item.coreExplanation && (
                        <div className="text-[#1B263B] bg-white/90 border border-slate-200 rounded-xl p-3">
                          <b>Giải thích bản chất:</b> <ChemText text={item.coreExplanation} />
                        </div>
                      )}

                      {/* Bảng số liệu nhiệt độ sôi / nóng chảy thực nghiệm cho Dạng 1 */}
                      {isFinalSubmitted && canViewAnswer && item.mode === 'order' && item.xrayData?.length > 0 && (
                        <div className="pt-1 overflow-x-auto" data-testid="inter-xray-table">
                          <div className="text-[13px] font-bold text-[#1B263B] mb-1.5 flex items-center gap-1">
                            <Flame className="w-3.5 h-3.5 text-[#C93C1B]" />
                            Bảng số liệu thực nghiệm ({item.metricType === 'mp' ? 'nhiệt độ nóng chảy' : 'nhiệt độ sôi'}, °C):
                          </div>
                          <table className="w-full text-sm text-left bg-white border border-slate-200 rounded-xl overflow-hidden text-[#1B263B]">
                            <thead>
                              <tr className="bg-[#1B263B] text-white font-bold text-[13px]">
                                <th className="px-3 py-2">Chất</th>
                                <th className="px-3 py-2">M (g/mol)</th>
                                <th className="px-3 py-2">{item.metricType === 'mp' ? 't° nóng chảy' : 't° sôi'}</th>
                                <th className="px-3 py-2">Bản chất tương tác</th>
                              </tr>
                            </thead>
                            <tbody>
                              {item.xrayData.map((row) => (
                                <tr key={row.sym} className="border-t border-slate-100 font-medium text-[#1B263B]">
                                  <td className="px-3 py-2 font-bold">{row.sym}</td>
                                  <td className="px-3 py-2 tabular-nums">{String(row.m).replace('.', ',')}</td>
                                  <td className="px-3 py-2 font-bold text-[#C93C1B] tabular-nums whitespace-nowrap">{String(row.value).replace('.', ',')}</td>
                                  <td className="px-3 py-2 text-[#475569]">{row.bondNote}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </FeedbackBanner>
                  </div>
                  );
                })()}

                <ThanhCau
                  index={safeIdx}
                  total={filteredItems.length}
                  statuses={baiLam.statuses}
                  onChangeIndex={jumpTo}
                  canRedo={Boolean(isFinalSubmitted)}
                  onRedo={handleRedoCurrent}
                  soundEnabled={soundEnabled}
                />
              </div>

              <QuickGuideCard
                steps={[
                  'Chuyển qua tab Lý thuyết trực quan bất cứ lúc nào để tra bảng số liệu nhiệt độ sôi F₂ → I₂, He → Rn, Hydride VA/VIA/VIIA và 4 kiểu LK H trong dung dịch rượu ethylic.',
                  'Quy tắc 3 bước so sánh t° sôi: (1) Tìm chất có LK hydrogen (H–F, H–O, H–N) → (2) Phân tử phân cực (cùng e/M) → (3) Lực van der Waals tăng theo M/số e và diện tích tiếp xúc mạch thẳng.',
                  'Đề thi hay bẫy: HCl không tạo LK H (Cl lớn), HCl < HBr < HF < HI khi xét nhiệt độ NÓNG CHẢY, C₂H₅OH (78,3 °C) < H₂O (100 °C) và CCl₄ (76,7 °C) > CHCl₃ (61,2 °C).',
                ]}
              />
            </>
          )}
        </>
      )}
    </div>
  );
}
