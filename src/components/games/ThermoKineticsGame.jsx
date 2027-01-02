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
import EnthalpySevenStepTheory, { DrH, DfH, EbSym } from './EnthalpySevenStepTheory';
import KineticsFourStepTheory, { CatalystActivationSvg, KineticsCurveSvg } from './KineticsFourStepTheory';
import KineticsCollisionLabPanel from './KineticsCollisionLabPanel';

export { CatalystActivationSvg, KineticsCurveSvg };
import { THERMO_KINETICS_MODES } from '../../data/thermoKineticsData';
import { playSound, useGameTimer, getChapterLabel, renderHintSteps } from '../../utils/helpers';
import { useIsStudentView, usePhamVi } from '../../utils/worksheetContext';
import { duocXemPhamVi } from '../../utils/phamVi';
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
      return { ok: true, msg: '✓ Đúng – Bạn đã nắm vững bản chất nhiệt động học / động học phản ứng.' };
    }
    return {
      ok: false,
      msg: `✗ Sai – Đáp án chuẩn: ${rightText}.`,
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
        msg: 'Đúng. Bạn xác định đúng cả 4/4 nhận định.',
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
    const num = docDapSo(payload);
    if (Number.isNaN(num)) {
      return {
        ok: false,
        incomplete: true,
        msg: 'Hãy nhập một giá trị số hợp lệ (có thể dùng dấu trừ − hoặc dấu phẩy ,).',
      };
    }
    const tol = typeof item.tolerance === 'number' ? item.tolerance : 0.05;
    const ok = chamDapSo(payload, item.answer, tol);
    const displayAns = `${hienSo(item.answer)}${item.unit ? ` ${item.unit}` : ''}`;
    if (ok) {
      return { ok: true, msg: `Chính xác. Kết quả đúng là ${displayAns}.` };
    }
    return {
      ok: false,
      msg: `Chưa đúng (bạn nhập ${hienSo(num)}${item.unit ? ` ${item.unit}` : ''}). Đáp án chuẩn: ${displayAns}.`,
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

/* ==================== TAB LÝ THUYẾT TRỰC QUAN (2 SUB-TAB: CH. 5 — 7 BƯỚC & CH. 6 — 4 BƯỚC) ==================== */

export function ThermoKineticsTheoryPanel({
  soundEnabled,
  onStartPractice,
  initialOpenId = null,
}) {
  const phamVi = usePhamVi();
  const allowCh5 = duocXemPhamVi(phamVi, { grade: 10, chapterId: 'k10_c5' });
  const allowCh6 = duocXemPhamVi(phamVi, { grade: 10, chapterId: 'k10_c6' });
  const defaultSubTab =
    !allowCh5 && allowCh6
      ? 'ch6'
      : allowCh5 && !allowCh6
        ? 'ch5'
        : initialOpenId && String(initialOpenId).startsWith('c6_')
          ? 'ch6'
          : 'ch5';
  const initialCh6Step =
    initialOpenId === 'c6_catalyst' ? 3 : initialOpenId === 'c6_curves' ? 4 : 1;
  const [subTab, setSubTab] = useState(defaultSubTab); // 'ch5' | 'ch6'
  const effectiveSubTab =
    subTab === 'ch5' && !allowCh5 && allowCh6
      ? 'ch6'
      : subTab === 'ch6' && !allowCh6 && allowCh5
        ? 'ch5'
        : subTab;

  if (!allowCh5 && !allowCh6) return null;

  return (
    <div className="space-y-4" data-testid="tk-theory-panel">
      {/* Header + 2 Sub-tab: Chương 5 (7 bước — mặc định) | Chương 6 (4 bước) */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-[13px] font-extrabold uppercase tracking-wider text-[#C93C1B]">
              Hóa học 10 KNTT · Lý thuyết trực quan
            </div>
            <h2 className="text-lg sm:text-xl font-black text-[#1B263B]">
              {allowCh5 && allowCh6
                ? 'Năng lượng Hóa học (Ch. 5) & Tốc độ Phản ứng (Ch. 6)'
                : allowCh5
                  ? 'Năng lượng Hóa học (Chương 5)'
                  : 'Tốc độ Phản ứng (Chương 6)'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onStartPractice}
            className="px-4 py-2 rounded-xl bg-[#C93C1B] hover:bg-[#AE3215] text-white text-xs sm:text-sm font-extrabold cursor-pointer flex items-center gap-1.5 shadow-xs transition"
          >
            <span>Vào Bài tập Luyện tập</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {allowCh5 && allowCh6 && (
        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-100">
          <button
            type="button"
            data-testid="tk-theory-subtab-ch5"
            onClick={() => {
              setSubTab('ch5');
              playSound('click', soundEnabled);
            }}
            className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold border cursor-pointer transition ${
              effectiveSubTab === 'ch5'
                ? 'bg-[#1B263B] text-white border-[#1B263B] shadow-2xs'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-[#C93C1B]'
            }`}
          >
            Chương 5: Năng lượng Hóa học (7 bước)
          </button>
          <button
            type="button"
            data-testid="tk-theory-subtab-ch6"
            onClick={() => {
              setSubTab('ch6');
              playSound('click', soundEnabled);
            }}
            className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold border cursor-pointer transition ${
              effectiveSubTab === 'ch6'
                ? 'bg-[#1B263B] text-white border-[#1B263B] shadow-2xs'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-[#C93C1B]'
            }`}
          >
            Chương 6: Tốc độ Phản ứng (4 bước)
          </button>
        </div>
        )}
      </div>

      {/* Sub-tab 1 (Mặc định): Chương 5 — 7 bước */}
      {allowCh5 && effectiveSubTab === 'ch5' && (
        <EnthalpySevenStepTheory soundEnabled={soundEnabled} onStartPractice={onStartPractice} />
      )}

      {/* Sub-tab 2: Chương 6 — 4 bước */}
      {allowCh6 && effectiveSubTab === 'ch6' && (
        <KineticsFourStepTheory
          soundEnabled={soundEnabled}
          onStartPractice={onStartPractice}
          initialStep={initialCh6Step}
        />
      )}
    </div>
  );
}

import Grade8RateSimPanel from './Grade8RateSimPanel';

/* ==================== COMPONENT CHÍNH: THERMOKINETICS GAME (GAME 16) ==================== */
export default function ThermoKineticsGame(props) {
  const isGrade8Only =
    String(props.gradeFilter) === '8' ||
    (Array.isArray(props.items) && props.items.length > 0 && props.items.every((it) => it.grade === 8));
  if (isGrade8Only) {
    return <Grade8RateSimPanel {...props} />;
  }
  return <ThermoKineticsGameInner {...props} />;
}

function ThermoKineticsGameInner({
  items,
  onScore,
  soundEnabled,
  teacherMode = false,
  isTeacher = false,
  globalStreak = 0,
  gradeFilter = 'all',
  initialSectionTab = 'practice',
  onTheoryViewChange,
}) {
  const {
    filteredItems: curriculumItems,
    resetCurriculumFilter,
    filterProps,
  } = useCurriculumFilter(items, { gradeFilter });

  const isStudentView = useIsStudentView();
  const phamVi = usePhamVi();
  const allowCh5 = duocXemPhamVi(phamVi, { grade: 10, chapterId: 'k10_c5' });
  const allowCh6 = duocXemPhamVi(phamVi, { grade: 10, chapterId: 'k10_c6' });
  const studentTheoryState = useStudentTheoryState();
  const [sectionTab, setSectionTab] = useState(() => (isStudentView ? 'practice' : initialSectionTab)); // 'enthalpy_lab' | 'kinetics_lab' | 'practice' | 'theory'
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
  const { setRunning: setTimerRunning } = timer;
  const isTheoryTab = sectionTab === 'theory';
  const [theoryFullscreen, setTheoryFullscreen] = useState(false);
  useEffect(() => {
    if (!isTheoryTab) setTheoryFullscreen(false);
  }, [isTheoryTab]);

  useEffect(() => {
    setTimerRunning(!isTheoryTab);
    onTheoryViewChange?.(isTheoryTab);
    return () => onTheoryViewChange?.(false);
  }, [isTheoryTab, setTimerRunning, onTheoryViewChange]);

  const [pickedOptIdx, setPickedOptIdx] = useState(null);
  const [wrongPickedIndices, setWrongPickedIndices] = useState([]);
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

  useEffect(() => {
    if (modeFilter !== 'all' && (modeCounts[modeFilter] || 0) === 0) {
      setModeFilter('all');
    }
  }, [modeFilter, modeCounts]);

  const resetAttemptState = () => {
    setPickedOptIdx(null);
    setWrongPickedIndices([]);
    setTfAnswers({});
    setShortInput('');
    setSubmitState(null);
    setShowHint(false);
  };

  const baiLam = useLuuBaiLam('thermo_kinetics', filteredItems);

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

  const safeIdx = filteredItems.length ? Math.min(idx, filteredItems.length - 1) : 0;
  const item = filteredItems[safeIdx] || null;
  const currentItemId = item?.id || '';
  const shuffledChoices = useMemo(() => getShuffledChoices(item), [item]);

  useEffect(() => {
    if (!currentItemId) return;
    baiLam.setLastPosition(currentItemId, safeIdx);
    const saved = baiLam.getSaved(currentItemId);
    if (saved) {
      setPickedOptIdx(saved.pickedOptIdx ?? null);
      setWrongPickedIndices(Array.isArray(saved.wrongPickedIndices) ? saved.wrongPickedIndices : []);
      setTfAnswers(saved.tfAnswers || {});
      setShortInput(saved.shortInput ?? '');
      setSubmitState(saved.submitState ?? null);
      setShowHint(Boolean(saved.showHint));
    } else {
      resetAttemptState();
    }
  }, [currentItemId]);

  const jumpTo = (nextIdx) => {
    setIdx(Math.max(0, Math.min(Number(nextIdx) || 0, Math.max(0, filteredItems.length - 1))));
    playSound('click', soundEnabled);
  };

  const handleRedoCurrent = () => {
    if (item?.id) baiLam.clearState(item.id);
    resetAttemptState();
  };

  const awardQuestionPoints = (targetItem, points) => {
    if (!targetItem) return;
    const already = scoredIds.has(targetItem.id);
    if (!already) {
      if (FEATURES.scoring) setLocalScore((s) => s + points);
      setScoredIds((prev) => new Set(prev).add(targetItem.id));
    }
    onScore?.(already ? 0 : points, true, {
      id: targetItem.id,
      topic: targetItem.topicName || 'Năng lượng & Tốc độ phản ứng',
      title: targetItem.title,
    });
  };

  const handleSelectChoice = (cIdx) => {
    if (!item || isLocked) return;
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
      awardQuestionPoints(item, 10);
    } else {
      playSound('wrong', soundEnabled);
      onScore?.(0, false, {
        id: item.id,
        topic: item.topicName || 'Năng lượng & Tốc độ phản ứng',
        title: item.title,
        misconception: item.misconception || res.msg,
        answerSignature: `choice:${pickedOptIdx}`,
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
          topic: item.topicName || 'Năng lượng & Tốc độ (Đúng/Sai)',
          title: item.title,
          misconception: item.misconception || res.msg,
          answerSignature: tfSig,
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
        topic: item.topicName || 'Năng lượng & Tốc độ (Tính toán)',
        title: item.title,
        misconception: item.misconception || res.msg,
        answerSignature: `short:${String(shortInput || '').trim()}`,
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
      const ansText = hienSo(item.answer);
      setShortInput(ansText);
      setSubmitState({
        ok: true,
        msg: `Đáp án mẫu (GV): ${ansText}${item.unit ? ` ${item.unit}` : ''}.`,
      });
    }
    playSound('snap', soundEnabled);
  };

  const diffMeta = DIFFICULTY_META[item?.difficulty] || DIFFICULTY_META[2];
  const isFinalSubmitted = Boolean(submitState && !submitState.incomplete);
  const laGiaoVien = !isStudentView;
  const isAnsweredCorrect = Boolean(isFinalSubmitted && submitState.ok);
  const canViewAnswer = duocXemDapAn({ laGiaoVien, daDung: isAnsweredCorrect });
  const isLocked = isAnsweredCorrect || (isFinalSubmitted && laGiaoVien);
  const canSubmitAgain =
    item?.mode === 'short_answer' ? !isAnsweredCorrect : !isLocked;

  const studentTheoryTabs = [
    ...(allowCh5 || allowCh6
      ? [
          {
            id: 'theory',
            label: 'Lý thuyết trực quan',
            render: ({ close }) => (
              <ThermoKineticsTheoryPanel soundEnabled={soundEnabled} onStartPractice={() => close()} />
            ),
          },
        ]
      : []),
    ...(allowCh5
      ? [
          {
            id: 'enthalpy_lab',
            label: 'Sơ đồ Enthalpy',
            render: () => (
              <EnthalpyInteractivePanel
                soundEnabled={soundEnabled}
                teacherMode={false}
              />
            ),
          },
        ]
      : []),
    ...(allowCh6
      ? [
          {
            id: 'kinetics_lab',
            label: 'Buồng Va chạm',
            render: () => (
              <KineticsCollisionLabPanel
                soundEnabled={soundEnabled}
                teacherMode={false}
              />
            ),
          },
        ]
      : []),
  ];

  const studentTheory = renderStudentTheoryDrawer({
    state: studentTheoryState,
    soundEnabled,
    tabs: studentTheoryTabs,
  });

  const studentTkLine = filteredItems.length > 0 && item
    ? `Câu ${safeIdx + 1}/${filteredItems.length} · ${formatShortChapterLabel(getChapterLabel(item.grade, item.chapterId)) || 'Chương 5–6'}`
    : 'Năng lượng & Tốc độ';

  return (
    <div className="space-y-4">
      {/* Thanh 4 sub-tab chính (ẩn ở màn hình học sinh tối giản; Lý thuyết gom vào nút "Lý thuyết") */}
      {!isStudentView && (
      <div
        data-testid="tk-subtab-bar"
        className="w-full bg-[#1B263B] rounded-2xl p-2 flex items-center gap-1.5 overflow-x-auto whitespace-nowrap sm:flex-wrap shadow-xs"
      >
        <button
          type="button"
          data-testid="tk-tab-theory"
          onClick={() => { setSectionTab('theory'); playSound('click', soundEnabled); }}
          className={`shrink-0 px-3 py-2 rounded-xl text-xs font-extrabold cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap transition ${
            sectionTab === 'theory' ? 'bg-amber-400 text-[#1B263B] shadow-2xs' : 'bg-white/12 text-slate-100 hover:bg-white/22'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5 shrink-0" /> 1. Lý thuyết trực quan
        </button>
        <button
          type="button"
          data-testid="tk-tab-enthalpy-lab"
          onClick={() => { setSectionTab('enthalpy_lab'); playSound('click', soundEnabled); }}
          className={`shrink-0 px-3 py-2 rounded-xl text-xs font-extrabold cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap transition ${
            sectionTab === 'enthalpy_lab' ? 'bg-[#C93C1B] text-white shadow-2xs' : 'bg-white/12 text-slate-100 hover:bg-white/22'
          }`}
        >
          <Flame className="w-3.5 h-3.5 shrink-0" /> 2. Sơ đồ Enthalpy &amp; Bẫy
        </button>
        <button
          type="button"
          data-testid="tk-tab-kinetics-lab"
          onClick={() => { setSectionTab('kinetics_lab'); playSound('click', soundEnabled); }}
          className={`shrink-0 px-3 py-2 rounded-xl text-xs font-extrabold cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap transition ${
            sectionTab === 'kinetics_lab' ? 'bg-[#C93C1B] text-white shadow-2xs' : 'bg-white/12 text-slate-100 hover:bg-white/22'
          }`}
        >
          <Zap className="w-3.5 h-3.5 shrink-0" /> 3. Buồng Va chạm &amp; Van&apos;t Hoff
        </button>
        <button
          type="button"
          data-testid="tk-tab-practice"
          onClick={() => { setSectionTab('practice'); playSound('click', soundEnabled); }}
          className={`shrink-0 px-3 py-2 rounded-xl text-xs font-extrabold cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap transition ${
            sectionTab === 'practice' ? 'bg-[#C93C1B] text-white shadow-2xs' : 'bg-white/12 text-slate-100 hover:bg-white/22'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 shrink-0" /> 4. Bài tập ({items.length})
        </button>
        {isTheoryTab && (
          <NutToanManHinh
            onClick={() => setTheoryFullscreen(true)}
            tone="dark"
            teacherMode={teacherMode}
            className="ml-auto"
            testId="tk-fullscreen-btn"
          />
        )}
      </div>
      )}

      {(!isTheoryTab || isStudentView) && (
      <GameHUD
        studentLine={studentTkLine}
        studentTheoryButton={studentTheory?.button}
        label={
          sectionTab === 'enthalpy_lab'
            ? (
              <>
                Hóa học 10 KNTT · Ch. 5 • Sơ đồ Enthalpy &amp; Bẫy <DfH with298={false} /> vs <EbSym />
              </>
            )
            : sectionTab === 'kinetics_lab'
              ? "Hóa học 10 KNTT · Ch. 6 • Buồng Va chạm (5 yếu tố) & Van't Hoff"
              : item
                ? `Lớp ${item.grade} • ${MODE_BADGE_MAP[item.mode] || 'Luyện tập'}`
                : 'Năng lượng Hóa học & Tốc độ Phản ứng'
        }
        title={
          sectionTab === 'enthalpy_lab'
            ? (
              <>
                Mô phỏng Giản đồ Enthalpy &amp; 2 Con đường tính <DrH />
              </>
            )
            : sectionTab === 'kinetics_lab'
              ? "Mô phỏng Va chạm & Van't Hoff"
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

      {!isStudentView && sectionTab === 'enthalpy_lab' ? (
        <EnthalpyInteractivePanel
          soundEnabled={soundEnabled}
          teacherMode={teacherMode}
          onAwardPoints={awardQuestionPoints}
        />
      ) : !isStudentView && sectionTab === 'kinetics_lab' ? (
        <KineticsCollisionLabPanel
          soundEnabled={soundEnabled}
          teacherMode={teacherMode}
          onAwardPoints={awardQuestionPoints}
        />
      ) : !isStudentView && sectionTab === 'theory' ? (
        <KhungToanManHinh
          isOpen={theoryFullscreen}
          onOpenChange={setTheoryFullscreen}
          title="Năng lượng và Tốc độ phản ứng · Lý thuyết"
          testId="tk-fullscreen-frame"
        >
          <ThermoKineticsTheoryPanel
            soundEnabled={soundEnabled}
            onStartPractice={() => { setSectionTab('practice'); playSound('click', soundEnabled); }}
          />
        </KhungToanManHinh>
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

          {/* Bộ lọc dạng bài — ẩn ở màn hình học sinh tối giản */}
          {!isStudentView && (
          <div className="bg-white rounded-2xl p-3 border border-slate-200 shadow-xs flex flex-wrap items-center gap-1.5" data-testid="tk-mode-filters">
            <span className="text-[13px] font-extrabold uppercase text-slate-400 mr-1 flex items-center gap-1">
              <Filter className="w-3 h-3 text-[#C93C1B]" /> Dạng bài:
            </span>
            {THERMO_KINETICS_MODES.filter((m) => m.id === 'all' || (modeCounts[m.id] || 0) > 0).map((m) => (
              <button
                key={m.id}
                type="button"
                data-testid={`tk-mode-btn-${m.id}`}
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
                    <span className="px-2.5 py-1 rounded-lg bg-[#1B263B] text-white text-xs font-extrabold flex items-center gap-1">
                      <Thermometer className="w-3.5 h-3.5 text-amber-300" />
                      {MODE_BADGE_MAP[item.mode]}
                    </span>
                    <span className={`px-2.5 py-1 rounded-lg border text-xs font-extrabold ${diffMeta.cls}`}>
                      {diffMeta.label}
                    </span>
                  </div>
                </div>

                <div className="bg-[#F4F6F9] border border-slate-200 rounded-2xl p-4 space-y-1">
                  {isFinalSubmitted && canViewAnswer && (
                    <div data-testid="tk-revealed-title" className="text-[13px] font-bold text-[#475569]">
                      <ChemText text={item.title} />
                    </div>
                  )}
                  <h3 className="chem-question-text">
                    <ChemText text={item.question} />
                  </h3>
                </div>

                {/* -------- DẠNG 1: TRẮC NGHIỆM -------- */}
                {item.mode === 'choice' && (
                  <div className="grid grid-cols-1 gap-2.5" data-testid="tk-choice-area">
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
                          letter={String.fromCharCode(65 + cIdx)}
                          label={ch.text}
                          selected={isPicked}
                          state={optState}
                          disabled={isLocked}
                          onClick={() => handleSelectChoice(cIdx)}
                        />
                      );
                    })}
                  </div>
                )}

                {/* -------- DẠNG 2: ĐÚNG / SAI 4 Ý -------- */}
                {item.mode === 'true_false' && (
                  <div className="space-y-2.5" data-testid="tk-tf-area">
                    {(item.statements || []).map((st) => {
                      const val = tfAnswers[st.id];
                      const showRight = isFinalSubmitted && canViewAnswer;
                      return (
                        <div
                          key={st.id}
                          className={`rounded-xl border-2 p-3.5 space-y-2 ${
                            showRight
                              ? val === st.isTrue
                                ? 'bg-[#ECFDF5] border-[#A7F3D0]'
                                : 'bg-[#FEF2F2] border-[#FECACA]'
                              : 'bg-slate-50 border-slate-200'
                          }`}
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                            <div className="chem-option-text text-[#1B263B] break-words">
                              <span className="inline-block px-2 py-0.5 rounded bg-white border border-slate-200 font-bold mr-2 text-[14px]">
                                {st.id})
                              </span>
                              <ChemText text={st.text} />
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              {[
                                { bool: true, label: 'Đúng' },
                                { bool: false, label: 'Sai' },
                              ].map((opt) => (
                                <button
                                  key={String(opt.bool)}
                                  type="button"
                                  disabled={isLocked}
                                  onClick={() => {
                                    if (isLocked) return;
                                    setTfAnswers((p) => ({ ...p, [st.id]: opt.bool }));
                                    setSubmitState(null);
                                    playSound('click', soundEnabled);
                                  }}
                                  className={`min-h-[44px] px-4 py-2 rounded-xl text-[15px] font-semibold border-2 cursor-pointer transition ${
                                    val === opt.bool
                                      ? 'bg-[#1B263B] text-white border-[#1B263B]'
                                      : 'bg-white text-[#1B263B] border-slate-300 hover:border-[#1B263B]'
                                  }`}
                                >
                                  {opt.label}
                                </button>
                              ))}
                            </div>
                          </div>
                          {showRight && st.explain && (
                            <div className="text-[14px] text-[#475569] pt-1 border-t border-slate-200/70">
                              <ChemText text={st.explain} />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* -------- DẠNG 3: TRẢ LỜI NGẮN -------- */}
                {item.mode === 'short_answer' && (
                  <div className="space-y-1" data-testid="tk-short-area">
                    <ODapSo
                      value={shortInput}
                      onChange={(nextVal) => { setShortInput(nextVal); setSubmitState(null); }}
                      onSubmit={handleSubmitShort}
                      dap={item.answer}
                      donVi={item.unit ? <ChemText text={item.unit} /> : ''}
                      trangThai={isFinalSubmitted ? (submitState.ok ? 'dung' : 'sai') : ''}
                      testId="tk-short-input"
                    />
                    <p className="text-xs text-slate-500">Dùng dấu phẩy cho số thập phân, ví dụ 1,5</p>
                  </div>
                )}

                {/* Nút hành động */}
                <StudentStickyActionBar
                  isStudentView={isStudentView && canSubmitAgain}
                  className="flex flex-wrap items-center gap-2 pt-1"
                >
                  {canSubmitAgain && (
                    <Button
                      variant="primary"
                      size="md"
                      data-testid="tk-check-btn"
                      disabled={item.mode === 'short_answer' && !String(shortInput || '').trim()}
                      onClick={
                        item.mode === 'choice'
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
                    data-testid="tk-reset-btn"
                    onClick={() => { resetAttemptState(); playSound('click', soundEnabled); }}
                    leftIcon={<RotateCcw className="w-4 h-4" />}
                  >
                    Làm lại
                  </Button>

                  <Button
                    variant="amber"
                    size="md"
                    data-testid="tk-hint-btn"
                    onClick={() => { setShowHint((h) => !h); playSound('click', soundEnabled); }}
                    leftIcon={<Lightbulb className="w-4 h-4" />}
                  >
                    {showHint ? 'Ẩn gợi ý' : 'Gợi ý'}
                  </Button>

                  {teacherMode && !isStudentView && (
                    <Button
                      variant="secondary"
                      size="md"
                      data-testid="tk-solve-btn"
                      onClick={handleTeacherSolve}
                      leftIcon={<Eye className="w-4 h-4" />}
                      className="ml-auto"
                    >
                      Đáp án mẫu
                    </Button>
                  )}
                </StudentStickyActionBar>

                {/* Gợi ý từng bước */}
                {showHint && !isAnsweredCorrect && item.stepByStepHint?.length > 0 && (
                  <HintBox title="Gợi ý phương pháp giải" testId="tk-hint-box">
                    {renderHintSteps(locGoiYChoHocSinh(item, item.stepByStepHint, { laGiaoVien }))}
                  </HintBox>
                )}

                {/* Phản hồi sau khi nộp bài */}
                {submitState && (() => {
                  const studentWrongTitle =
                    item.mode === 'choice'
                      ? 'Chưa đúng, em chọn lại nhé'
                      : item.mode === 'true_false'
                        ? `Đúng ${submitState.correctCount ?? 0} trên ${submitState.totalCount ?? (item.statements || []).length} ý`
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
                      testId="tk-feedback"
                      title={
                        submitState.incomplete || submitState.ok || canViewAnswer
                          ? submitState.msg
                          : studentWrongTitle
                      }
                    >
                      {showMisconception && (
                        <div className="bg-white/85 border border-red-200 rounded-xl p-3 text-[15px] text-[#B91C1C] font-medium">
                          <AlertTriangle className="w-3.5 h-3.5 inline-block mr-1 align-[-2px] text-amber-700 shrink-0" /><b>Cảnh báo bẫy:</b> <ChemText text={item.misconception} />
                        </div>
                      )}

                      {isFinalSubmitted && canViewAnswer && item.coreExplanation && (
                        <div className="text-[#1B263B] bg-white/90 border border-slate-200 rounded-xl p-3">
                          <b>Giải thích bản chất:</b> <ChemText text={item.coreExplanation} />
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
                  <>
                    Chuyển qua tab <b>Lý thuyết trực quan</b> để xem giản đồ <DrH with298={false} /> (tỏa/thu nhiệt) và đồ thị E<sub>a</sub> có xúc tác so với không xúc tác.
                  </>,
                  <>
                    Chương 5 nhớ 2 công thức ngược dấu: theo <DfH with298={false} /> lấy (Sản phẩm − Chất đầu); theo <EbSym /> lấy (Chất đầu − Sản phẩm). Phản ứng tỏa nhiệt làm NÓNG môi trường, thu nhiệt làm LẠNH môi trường.
                  </>,
                  <>
                    Chương 6 chú ý: tăng thể tích dung dịch HCl 1 M cùng nồng độ KHÔNG đổi tốc độ ban đầu; tia lửa điện chỉ cấp nhiệt khơi mào chứ KHÔNG phải chất xúc tác.
                  </>,
                ]}
              />
            </>
          )}
        </>
      )}
    </div>
  );
}
