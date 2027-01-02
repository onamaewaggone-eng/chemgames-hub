import React, { useState, useMemo } from 'react';
import {
  Flame, Sparkles, Layers, Info, Zap, Check, CheckCircle2,
  AlertTriangle, ArrowRight, RotateCcw, HelpCircle, Lightbulb, Eye, BookOpen,
} from '../Icons';
import { playSound, renderHintSteps, getShuffledOptionsBySeed } from '../../utils/helpers';
import { useIsStudentView } from '../../utils/worksheetContext';
import { duocXemDapAn, locGoiYChoHocSinh, coTheHienBayHayNham } from '../../utils/xemDapAn';
import { formatPointsSuffix } from '../../config/features';
import ODapSo from '../shared/ODapSo';
import { chamDapSo, docDapSo } from '../../utils/dapSo';
import { SearchableQuestionSelect } from '../SharedUI';
import PhaseBreakDiagram from '../shared/PhaseBreakDiagram';
import InlineChem3DCanvas from '../shared/InlineChem3DCanvas';
import PhimNgan from '../../data/kho/PhimNgan';
import { useIsNarrowViewport } from '../../utils/useIsNarrowViewport';
import {
  AtomBall,
  BondStick,
  ChemArrow,
  ChemSvgLabel,
  ElectronDot,
  HBondLine,
  VdwLine,
  WaterMolecule2D,
} from '../shared/ChemSvgPrimitives';
import { HinhPhanCucSvg } from '../shared/Grade10TheoryDiagrams';
import { CHEM_INK, STANDARD_BOND_ANGLES_DEG, computeBentCoords2D } from '../../config/chemVisualPalette';
import { MAU_E } from '../../data/kho/hoatHoaLienKet';
import {
  BOILING_SERIES,
  MELTING_COMPARE,
  BOILING_STEPS,
  PRACTICE_LEVELS,
  PRACTICE_QUESTIONS,
  BOND_COMPARISON_THEME,
  HBOND_EXCEPTIONS_SYNC,
  SOLUTION_4TYPES_HBOND_DATA,
  VDW_AND_SOLUBILITY_VISUAL_DATA,
} from '../../data/bondComparisonData';

const formatTempLabel = (bp) => {
  const s = String(bp).replace('.', ',');
  return bp > 0 ? `+${s}°C` : `${s.replace('-', '−')}°C`;
};

const formatTempText = (val) => String(val).replace('.', ',').replace('-', '−');

export default function BondComparisonPanel({
  subTab: controlledSubTab,
  onSubTabChange,
  onScore,
  solvedIds: controlledSolvedIds,
  onMarkSolved,
  soundEnabled = true,
  teacherMode = false,
  initialDetailOpen = false,
  onOpenHBondTab = null,
}) {
  const [internalSubTab, setInternalSubTab] = useState('types');
  const subTab = controlledSubTab ?? internalSubTab;
  const setSubTab = (next) => {
    setInternalSubTab(next);
    if (onSubTabChange) onSubTabChange(next);
  };

  const [seriesKey, setSeriesKey] = useState('hx');
  const [activeMp, setActiveMp] = useState('MgO');
  const [showDetail, setShowDetail] = useState(Boolean(initialDetailOpen));
  const [showOctetDeepDive, setShowOctetDeepDive] = useState(Boolean(initialDetailOpen));
  const [active4TypeId, setActive4TypeId] = useState('best');
  const isNarrow = useIsNarrowViewport();

  // State cho Tab 4: Bài tập phân mức
  const isStudentView = useIsStudentView();
  const laGiaoVien = !isStudentView;
  const [levelFilter, setLevelFilter] = useState('all'); // 'all' | 'ion' | 'vdw' | 'hbond' | 'mixed'
  const [qIdx, setQIdx] = useState(0);
  const [sortOrder, setSortOrder] = useState([]);
  const [mcqChoice, setMcqChoice] = useState(null);
  const [wrongMcqIndices, setWrongMcqIndices] = useState([]);
  const [tfChoices, setTfChoices] = useState({});
  const [shortAnswerInput, setShortAnswerInput] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [showHint, setShowHint] = useState(false);
  const [showProof, setShowProof] = useState(false);
  const [internalSolvedIds, setInternalSolvedIds] = useState(() => new Set());
  const solvedIds = controlledSolvedIds ?? internalSolvedIds;

  const series = BOILING_SERIES[seriesKey];
  const selectedMpObj = MELTING_COMPARE.find(x => x.formula === activeMp) || MELTING_COMPARE[0];

  const filteredQuestions = useMemo(
    () => (levelFilter === 'all' ? PRACTICE_QUESTIONS : PRACTICE_QUESTIONS.filter(q => q.level === levelFilter)),
    [levelFilter]
  );
  const safeQIdx = Math.min(qIdx, Math.max(0, filteredQuestions.length - 1));
  const currentQ = filteredQuestions[safeQIdx];
  const shuffledMcqOptions = useMemo(
    () => (currentQ?.type === 'mcq' ? getShuffledOptionsBySeed(currentQ.options, currentQ.id, currentQ.ans ?? 0) : []),
    [currentQ],
  );
  const correctMcqDisplayIdx = shuffledMcqOptions.findIndex((o) => o.isCorrect);
  const activeLevelMeta = PRACTICE_LEVELS.find(l => l.id === levelFilter) || PRACTICE_LEVELS[0];

  const bpToY = (val) => {
    const ratio = (val - series.minVal) / (series.maxVal - series.minVal);
    return 185 - ratio * 155;
  };

  const resetQuestionState = () => {
    setSortOrder([]);
    setMcqChoice(null);
    setWrongMcqIndices([]);
    setTfChoices({});
    setShortAnswerInput('');
    setFeedback(null);
    setShowHint(false);
    setShowProof(false);
  };

  const handleLevelChange = (lvl) => {
    setLevelFilter(lvl);
    setQIdx(0);
    resetQuestionState();
    playSound('click', soundEnabled);
  };

  const switchQuestion = (idx) => {
    setQIdx(idx);
    resetQuestionState();
    playSound('click', soundEnabled);
  };

  const handleSortPick = (formula) => {
    if (sortOrder.includes(formula)) return;
    setSortOrder(prev => [...prev, formula]);
    setFeedback(null);
    playSound('click', soundEnabled);
  };

  const handleSortRemove = (formula) => {
    setSortOrder(prev => prev.filter(x => x !== formula));
    setFeedback(null);
    playSound('click', soundEnabled);
  };

  const getMetricLabel = (metric) => {
    if (metric === 't°nc') return 'Nhiệt độ nóng chảy (t°nc)';
    if (metric === 't°s') return 'Nhiệt độ sôi (t°s)';
    if (metric === 'E_b') return <>Năng lượng liên kết CHT (E<sub>b</sub>)</>;
    if (metric === 'Phân cực') return 'Phân tử phân cực vs Không cực';
    if (metric === 'Độ tan') return 'Độ tan & Phân cực';
    if (metric === 'Octet / Δχ') return 'Ngoại lệ Octet & Thang Δχ';
    if (metric === 'Liên kết Ion') return 'Hợp chất Ion & Mạng tinh thể';
    if (metric === 'Cặp e tự do') return 'Đếm cặp electron tự do';
    return 'Ứng dụng thực tế';
  };

  const handleCheckPractice = () => {
    if (!currentQ) return;
    let isCorrect = false;
    let tfCorrectCount = 0;
    let tfTotalCount = 0;

    if (currentQ.type === 'sort') {
      if (sortOrder.length !== currentQ.correctOrder.length) {
        playSound('wrong', soundEnabled);
        setFeedback({
          ok: false,
          incomplete: true,
          msg: `Hãy chọn đủ cả ${currentQ.correctOrder.length} chất vào thứ tự trước khi kiểm tra.`,
        });
        return;
      }
      isCorrect = currentQ.correctOrder.every((val, i) => sortOrder[i] === val);
    } else if (currentQ.type === 'true_false') {
      const statements = currentQ.statements || [];
      const unanswered = statements.some((st) => typeof tfChoices[st.id] !== 'boolean');
      if (unanswered) {
        playSound('wrong', soundEnabled);
        setFeedback({ ok: false, incomplete: true, msg: 'Hãy chọn đủ Đúng hoặc Sai cho cả 4 ý trước khi kiểm tra.' });
        return;
      }
      tfTotalCount = statements.length;
      tfCorrectCount = statements.filter((st) => tfChoices[st.id] === st.isTrue).length;
      isCorrect = tfCorrectCount === tfTotalCount;
    } else if (currentQ.type === 'short_answer') {
      const num = docDapSo(shortAnswerInput);
      if (Number.isNaN(num)) {
        playSound('wrong', soundEnabled);
        setFeedback({ ok: false, incomplete: true, msg: 'Hãy nhập một giá trị số hợp lệ trước khi kiểm tra.' });
        return;
      }
      const tol = typeof currentQ.tolerance === 'number' ? currentQ.tolerance : 0.05;
      isCorrect = chamDapSo(shortAnswerInput, currentQ.answer, tol);
    } else {
      if (mcqChoice === null) {
        playSound('wrong', soundEnabled);
        setFeedback({ ok: false, incomplete: true, msg: 'Hãy chọn 1 đáp án trước khi kiểm tra.' });
        return;
      }
      isCorrect = Boolean(shuffledMcqOptions[mcqChoice]?.isCorrect);
      if (!isCorrect) {
        setWrongMcqIndices((prev) => Array.from(new Set([...prev, mcqChoice])));
      }
    }

    const canRevealNow = duocXemDapAn({ laGiaoVien, daDung: isCorrect });
    setShowProof(canRevealNow);
    if (isCorrect) {
      playSound('correct', soundEnabled);
      const alreadySolved = solvedIds.has(currentQ.id);
      if (!alreadySolved) {
        if (onMarkSolved) onMarkSolved(currentQ.id);
        else setInternalSolvedIds(prev => new Set(prev).add(currentQ.id));
        if (onScore) onScore(15, true, { id: currentQ.id, topic: currentQ.tag || currentQ.metric, title: currentQ.tag });
      }
      setFeedback({
        ok: true,
        msg: alreadySolved
          ? `✓ Đúng – Chính xác. Xem giải thích & bảng số liệu ${currentQ.metric} bên dưới.`
          : `✓ Đúng – Chính xác.${formatPointsSuffix(15)} Xem giải thích & bảng số liệu ${currentQ.metric} bên dưới.`,
      });
    } else {
      playSound('wrong', soundEnabled);
      if (onScore) onScore(0, false, { id: currentQ.id, topic: currentQ.tag || currentQ.metric, title: currentQ.tag });
      const studentWrongMsg =
        currentQ.type === 'mcq'
          ? 'Chưa đúng, em chọn lại nhé'
          : currentQ.type === 'true_false'
            ? `Đúng ${tfCorrectCount} trên ${tfTotalCount} ý`
            : currentQ.type === 'sort'
              ? 'Chưa đúng, em xếp lại rồi nộp nhé'
              : 'Chưa đúng, em sửa rồi nộp lại nhé';
      setFeedback({
        ok: false,
        showMisconception: Boolean(
          currentQ.misconception &&
            (canRevealNow || coTheHienBayHayNham(currentQ.misconception, currentQ, { laGiaoVien })),
        ),
        msg: canRevealNow
          ? currentQ.type === 'sort'
            ? '✗ Sai – Thứ tự chưa chính xác. Hãy đối chiếu đáp án chuẩn và giải thích chi tiết bên dưới.'
            : '✗ Sai – Chưa đúng. Hãy đối chiếu đáp án đúng và giải thích chi tiết bên dưới.'
          : studentWrongMsg,
      });
    }
  };
  const canViewPracticeAnswer = duocXemDapAn({
    laGiaoVien,
    daDung: Boolean(feedback && !feedback.incomplete && feedback.ok),
  });

  const getEvidenceRows = (q) => {
    if (!q) return [];
    if (q.type === 'sort') {
      return q.correctOrder.map((formula, idx) => {
        const obj = q.pool.find(p => p.formula === formula);
        return {
          rank: idx + 1,
          formula,
          M: obj?.M || '—',
          value: obj?.value || '—',
          force: obj?.force || '',
        };
      });
    }
    return (q.evidence || []).map((ev, idx) => ({
      rank: idx + 1,
      formula: ev.formula,
      M: ev.M,
      value: ev.value,
      force: ev.force,
    }));
  };

  return (
    <div className="space-y-4">
      {/* Thanh chuyển 3 tab Lý thuyết + 1 tab Bài tập */}
      <div className="bg-white rounded-2xl p-2.5 border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'types', label: '1. Nền tảng & 4 loại Liên kết', icon: Sparkles, isPractice: false },
            { id: 'mgo', label: '2. t°nc: Ion & 4 loại lực', icon: Flame, isPractice: false },
            { id: 'boiling', label: '3. Biểu đồ t°s & Quy trình 4 bước', icon: Layers, isPractice: false },
            { id: 'practice', label: `4. Bài tập (${solvedIds.size}/${PRACTICE_QUESTIONS.length})`, icon: Zap, isPractice: true },
          ].map(t => {
            const Icon = t.icon;
            const active = subTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                data-testid={`bond-subtab-${t.id}`}
                onClick={() => { setSubTab(t.id); playSound('click', soundEnabled); }}
                className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold flex items-center gap-1.5 cursor-pointer transition ${
                  active
                    ? t.isPractice
                      ? 'bg-[#C93C1B] text-white shadow-xs'
                      : 'bg-[#1B263B] text-white shadow-xs'
                    : t.isPractice
                    ? 'bg-orange-50 text-[#C93C1B] border border-orange-200 hover:bg-orange-100'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: NỀN TẢNG CH. 2 → CH. 3 & MINH HỌA 4 LOẠI LIÊN KẾT (XẾP THEO TỪNG LOẠI LIÊN KẾT) */}
      {subTab === 'types' && (
        <div className="space-y-4">
          {/* Nền tảng Chương 2 -> Chương 3 */}
          <div className="bg-white rounded-2xl p-4 border-2 border-indigo-200 shadow-xs space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="px-2.5 py-1 rounded-lg bg-indigo-100 text-indigo-900 text-xs font-black">
                Nền tảng Chương 2 → Chương 3: Độ âm điện (χ) và bán kính nguyên tử
              </span>
              <span className="text-xs sm:text-[13.5px] font-bold text-[#C93C1B]">
                Khi nóng chảy hay sôi chất cộng hóa trị, chỉ thắng lực hút giữa các phân tử, không phá vỡ liên kết cộng hóa trị bên trong phân tử.
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 text-xs">
              <div className="lg:col-span-7 bg-indigo-50/70 border border-indigo-100 rounded-xl p-3 space-y-1.5">
                <div className="font-extrabold text-indigo-950">1. Độ âm điện (χ): sức kéo electron tạo đầu δ⁻ và δ⁺</div>
                <div className="flex flex-wrap items-center gap-1 font-extrabold text-[13px]">
                  {[
                    ['F', '3,98', 'bg-teal-600 text-white'],
                    ['O', '3,44', 'bg-red-600 text-white'],
                    ['Cl', '3,16', 'bg-green-600 text-white'],
                    ['N', '3,04', 'bg-blue-600 text-white'],
                    ['S', '2,58', 'bg-amber-600 text-white'],
                    ['C', '2,55', 'bg-slate-600 text-white'],
                    ['H', '2,20', 'bg-slate-500 text-white'],
                  ].map(([sym, val, cls], idx, arr) => (
                    <React.Fragment key={sym}>
                      <span className={`px-2 py-0.5 rounded-md ${cls}`}>{sym} ({val})</span>
                      {idx < arr.length - 1 && <span className="text-slate-400">&gt;</span>}
                    </React.Fragment>
                  ))}
                </div>
                <p className="text-slate-700 leading-relaxed">
                  Chênh lệch Δχ tạo liên kết ion (Δχ ≥ 1,7), cộng hóa trị phân cực (0,4 ≤ Δχ &lt; 1,7) và làm H gắn F, O, N mang điện tích dương δ⁺.
                </p>
              </div>

              <div className="lg:col-span-5 bg-amber-50/80 border border-amber-200 rounded-xl p-3 space-y-1">
                <div className="font-extrabold text-amber-950">2. Bán kính nguyên tử: vì sao Cl (3,16) khác N (3,04)</div>
                <p className="text-slate-700 leading-relaxed">
                  Bán kính càng nhỏ thì mật độ điện tích càng tập trung. Dù <b>χ(Cl) &gt; χ(N)</b>, nhưng <b>Cl ở chu kì 3</b> có bán kính lớn làm điện tích âm bị loãng nên <b>không tạo được liên kết hydrogen</b> như F, O, N (chu kì 2).
                </p>
              </div>
            </div>
          </div>

          {/* 1. LIÊN KẾT ION */}
          <div className="bg-white rounded-2xl p-4 border-2 border-violet-200 shadow-xs space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="px-2.5 py-1 rounded-lg bg-violet-100 text-violet-900 text-xs font-black">1. Liên kết ion (mạng tinh thể)</span>
              <span className="text-[13px] font-bold text-slate-500">Δχ ≥ 1,7 · Kim loại + Phi kim</span>
            </div>
            <div className="cap-hinh">
              <div className="bg-white rounded-xl border border-[#CBD5E1] p-2 flex justify-center">
                <HinhPhanCucSvg mode={2} testId="bond-card-ionic-svg" className="w-full max-w-[480px] h-auto block select-none" />
              </div>
              <div className="space-y-2.5 text-sm text-slate-700 leading-relaxed">
                <div className="rounded-xl bg-violet-50/70 border border-violet-100 px-3 py-2 text-[13.5px]">
                  Nguyên tử Na nhường hẳn 1 electron hóa trị cho Cl tạo ion Na<sup>+</sup> và Cl<sup>−</sup> hút nhau bằng lực hút tĩnh điện tạo mạng tinh thể bền vững.
                </div>
                <p>
                  <b>Bản chất (nhường, nhận hẳn electron):</b> Tạo ion trái dấu hút nhau chặt trong <b>mạng tinh thể ion</b> (NaCl, CaF<sub>2</sub>, K<sub>2</sub>O, MgO).
                </p>
                <p>
                  <b>Tính chất:</b> Rắn, cứng nhưng giòn; <b>t°<sub>nc</sub> và t°<sub>s</sub> rất cao</b> (xét |q<sub>1</sub>·q<sub>2</sub>| và bán kính ion, không xét M); chỉ dẫn điện khi nóng chảy hoặc tan trong nước.
                </p>
              </div>
            </div>
          </div>

          {/* 2. LIÊN KẾT CỘNG HÓA TRỊ + LIÊN KẾT PHÂN CỰC VS PHÂN TỬ PHÂN CỰC + NGOẠI LỆ OCTET */}
          <div className="bg-white rounded-2xl p-4 border-2 border-amber-200 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-900 text-xs font-black">2. Liên kết cộng hóa trị (nội phân tử)</span>
              <span className="text-[13px] font-bold text-slate-500">Δχ &lt; 1,7 · Phi kim + Phi kim</span>
            </div>
            <div className="cap-hinh">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div className="bg-white rounded-xl border border-[#CBD5E1] p-1.5 flex flex-col items-center">
                  <span className="text-[13px] font-bold text-[#047857]">Không cực (Cl₂)</span>
                  <HinhPhanCucSvg mode={0} testId="bond-card-cov-nonpolar-svg" className="w-full max-w-[480px] h-auto block select-none" />
                </div>
                <div className="bg-white rounded-xl border border-[#CBD5E1] p-1.5 flex flex-col items-center">
                  <span className="text-[13px] font-bold text-[#C93C1B]">Có cực (HCl)</span>
                  <HinhPhanCucSvg mode={1} testId="bond-card-cov-polar-svg" className="w-full max-w-[480px] h-auto block select-none" />
                </div>
              </div>
              <div className="space-y-2 text-sm text-slate-700 leading-relaxed">
                <div className="rounded-xl bg-amber-50/70 border border-amber-100 px-3 py-2 text-[13.5px]">
                  Cặp electron dùng chung nằm giữa hai nguyên tử giống nhau (Cl<sub>2</sub>) hoặc bị kéo lệch về phía nguyên tử có độ âm điện lớn hơn (Cl trong HCl).
                </div>
                <p>
                  <b>Áp dụng vào đâu:</b> Độ bền liên kết cộng hóa trị (<b>E<sub>b</sub></b>) quyết định <b>tính trơ và nhiệt phân hủy</b> (N≡N 945 &gt; Cl–Cl 243 kJ/mol), không quyết định t°<sub>s</sub>.
                </p>
                <p>
                  <b>Chú ý đối xứng:</b> CO<sub>2</sub>, SO<sub>3</sub>, BF<sub>3</sub>, CCl<sub>4</sub> có <b>liên kết cộng hóa trị phân cực</b> nhưng cấu trúc đối xứng nên <b>toàn bộ phân tử không phân cực</b>.
                </p>
              </div>
            </div>

            {/* Liên kết phân cực và phân tử phân cực + Ngoại lệ octet ngay sau thẻ CHT */}
            <div className="bg-slate-50/80 rounded-2xl p-4 border border-slate-200 space-y-3" data-testid="bond-polarity-octet-card">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm sm:text-base font-black text-[#1B263B]">
                  Liên kết phân cực và phân tử phân cực · 3 nhóm ngoại lệ Octet
                </h4>
                <span className="text-xs font-bold text-[#C93C1B]">
                  Có liên kết phân cực chưa chắc cả phân tử đã phân cực.
                </span>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl bg-sky-50/70 border border-sky-200 p-3.5 space-y-2">
                  <div className="font-black text-[#1B263B]">
                    Liên kết phân cực nhưng phân tử không phân cực (đối xứng triệt tiêu)
                  </div>
                  <svg viewBox="0 0 380 166" className="w-full max-w-[480px] mx-auto h-auto bg-white rounded-xl border border-[#CBD5E1]" role="img" aria-label="Sơ đồ phân tử CO2 thẳng đối xứng triệt tiêu" fontFamily='"Inter Variable", Inter, system-ui, sans-serif'>
                    <BondStick x1={96} y1={56} x2={190} y2={56} order={2} width={6} />
                    <BondStick x1={190} y1={56} x2={284} y2={56} order={2} width={6} />
                    <AtomBall x={90} y={56} r={18} element="O" label="O" fontSize={14} />
                    <AtomBall x={190} y={56} r={19} element="C" label="C" fontSize={14} />
                    <AtomBall x={290} y={56} r={18} element="O" label="O" fontSize={14} />
                    <ChemArrow x1={166} y1={22} x2={102} y2={22} color={CHEM_INK.cam} />
                    <ChemArrow x1={214} y1={22} x2={278} y2={22} color={CHEM_INK.cam} />
                    <text x={190} y={100} textAnchor="middle" fontSize={14.5} fontWeight={700} fill={CHEM_INK.xanh}>
                      2 lực kéo ngược chiều bằng nhau → triệt tiêu
                    </text>
                    <rect x="14" y="116" width="352" height="36" rx="10" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.2" />
                    <text x={190} y={139} textAnchor="middle" fontSize={14} fontWeight={700} fill={CHEM_INK.navy}>
                      CO₂ (thẳng) · BF₃ (phẳng) · CCl₄ (tứ diện đều)
                    </text>
                  </svg>
                  <div className="rounded-xl bg-white border border-sky-200 px-3 py-2 text-[13.5px] text-slate-700 leading-relaxed">
                    Hai mũi tên hút cặp electron dùng chung về phía hai nguyên tử O có độ lớn bằng nhau nhưng ngược chiều nên triệt tiêu nhau. Vì <b>CO<sub>2</sub></b> không phân cực nên tan rất kém trong nước so với <b>SO<sub>2</sub></b> (dạng góc, phân tử phân cực).
                  </div>
                </div>

                <div className="rounded-xl bg-amber-50/70 border border-amber-200 p-3.5 space-y-2">
                  <div className="font-black text-[#1B263B]">
                    3 nhóm ngoại lệ quy tắc Octet cần nhớ
                  </div>
                  <div className="space-y-2">
                    <div className="bg-white rounded-xl border border-amber-200 p-2.5 flex items-center justify-between gap-2">
                      <span className="font-extrabold text-amber-900">Thiếu electron (&lt; 8e):</span>
                      <span className="font-mono font-bold text-[#1B263B]">BeH<sub>2</sub>, BH<sub>3</sub>, BF<sub>3</sub>, AlCl<sub>3</sub></span>
                    </div>
                    <div className="bg-white rounded-xl border border-amber-200 p-2.5 flex items-center justify-between gap-2">
                      <span className="font-extrabold text-amber-900">Dư electron (&gt; 8e):</span>
                      <span className="font-mono font-bold text-[#1B263B]">PCl<sub>5</sub> (10e), SF<sub>6</sub> (12e)</span>
                    </div>
                    <div className="bg-white rounded-xl border border-amber-200 p-2.5 flex items-center justify-between gap-2">
                      <span className="font-extrabold text-amber-900">Tổng số electron lẻ:</span>
                      <span className="font-mono font-bold text-[#1B263B]">NO (11e), NO<sub>2</sub> (17e)</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bẫy trọng tâm Octet / Δχ / Cặp e tự do (Click-to-Expand) */}
            <div className="bg-white rounded-2xl p-4 border border-amber-200 space-y-2.5">
              <button
                type="button"
                data-testid="ch3-octet-rules-toggle"
                onClick={() => {
                  setShowOctetDeepDive((v) => !v);
                  playSound('click', soundEnabled);
                }}
                className="w-full flex flex-wrap items-center justify-between gap-2 text-left cursor-pointer"
              >
                <div>
                  <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 text-[13px] font-black">
                    Lưu ý mở rộng về Octet và độ phân cực
                  </span>
                  <h4 className="text-sm font-black text-[#1B263B] mt-1">
                    Ngoại lệ Octet / Duet · Muối ion toàn phi kim · Ngoại lệ Δχ (HF, NaH) · Đếm cặp e tự do
                  </h4>
                </div>
                <span className="text-xs font-extrabold text-[#C93C1B] shrink-0">
                  {showOctetDeepDive ? 'Thu gọn ▲' : 'Bấm xem chi tiết ▼'}
                </span>
              </button>

              {showOctetDeepDive && (
                <div data-testid="ch3-octet-deep-dive" className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-amber-100 text-xs">
                  <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-3 space-y-1">
                    <div className="font-black text-amber-950">1. Quy tắc Duet và 3 nhóm ngoại lệ Octet</div>
                    <p className="text-slate-700 leading-relaxed">
                      • <b>Duet (2e):</b> H, He, Li⁺, Be²⁺ đạt cấu hình bền 1s².<br />
                      • <b>Thiếu octet (&lt; 8e):</b> BeH₂ (4e quanh Be), BH₃ / BF₃ (6e quanh B).<br />
                      • <b>Mở rộng octet (&gt; 8e, từ chu kì 3 trở đi có AO d):</b> PCl₅ (10e quanh P), SF₆ (12e quanh S).<br />
                      • <b>Số electron lẻ:</b> NO (N có 7e lớp ngoài), NO₂.
                    </p>
                  </div>

                  <div className="bg-violet-50/70 border border-violet-200 rounded-xl p-3 space-y-1">
                    <div className="font-black text-violet-950">2. Muối ion chỉ gồm phi kim và ngoại lệ thang Δχ</div>
                    <p className="text-slate-700 leading-relaxed">
                      • <b>Muối ammonium không chứa kim loại</b> (NH₄Cl, NH₄NO₃, (NH₄)₂SO₄) vẫn là <b>hợp chất ion</b> (tạo bởi cation NH₄⁺ và anion Cl⁻, NO₃⁻, SO₄²⁻; bên trong chứa thêm liên kết cộng hóa trị phân cực và liên kết cho nhận N→H⁺).<br />
                      • <b>Ngoại lệ Δχ:</b> HF (Δχ = 1,78 ≥ 1,7) vẫn là <b>cộng hóa trị phân cực</b>; NaH (Δχ = 1,27 &lt; 1,7) vẫn là <b>hợp chất ion</b> (Na⁺H⁻).
                    </p>
                  </div>

                  <div className="bg-sky-50/70 border border-sky-200 rounded-xl p-3 space-y-1">
                    <div className="font-black text-sky-950">3. Liên kết phân cực khác với phân tử phân cực</div>
                    <p className="text-slate-700 leading-relaxed">
                      • <b>Phân tử đối xứng (triệt tiêu momen):</b> CO₂ (thẳng), CS₂ (thẳng), BF₃ (tam giác phẳng), CCl₄ và CH₄ (tứ diện đều) đều <b>không phân cực</b> dù chứa liên kết phân cực.<br />
                      • <b>Phân tử bất đối xứng:</b> SO₂, H₂O, O₃ (góc), NH₃ (chóp), CH₃Cl và CHCl₃ là phân tử <b>phân cực</b>.
                    </p>
                  </div>

                  <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-3 space-y-1">
                    <div className="font-black text-emerald-950">4. Đếm nhanh cặp e tự do trên nguyên tử trung tâm</div>
                    <p className="text-slate-700 leading-relaxed">
                      • Công thức nhanh: <b>Số cặp e tự do = (Số e hóa trị − Số e góp liên kết) / 2</b>.<br />
                      • <b>0 cặp e tự do:</b> CH₄, CCl₄, CO₂ (trên C), BF₃.<br />
                      • <b>1 cặp e tự do:</b> NH₃ (trên N), SO₂ (trên S).<br />
                      • <b>2 cặp e tự do:</b> H₂O (trên O) · <b>HF (trên F):</b> có 3 cặp e tự do.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* 3. LIÊN KẾT HYDROGEN + 4 KIỂU LIÊN KẾT HYDROGEN + CÁC TRƯỜNG HỢP DỄ NHẦM */}
          <div className="bg-white rounded-2xl p-4 border-2 border-sky-200 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="px-2.5 py-1 rounded-lg bg-sky-100 text-sky-900 text-xs font-black">3. Liên kết hydrogen (liên phân tử)</span>
              <span className="text-[13px] font-bold text-slate-500">H(δ⁺) gắn F, O, N ··· F, O, N</span>
            </div>
            <div className="cap-hinh">
              <div data-testid="bond-card-hbond-svg" className="min-w-0">
                <PhimNgan ma="hbond" />
              </div>
              <div className="space-y-2.5 text-sm text-slate-700 leading-relaxed">
                <div className="rounded-xl bg-sky-50/70 border border-sky-100 px-3 py-2 text-[13.5px]">
                  Nét đứt đỏ biểu diễn lực hút tĩnh điện giữa nguyên tử H(δ<sup>+</sup>) của phân tử nước này với cặp electron riêng trên nguyên tử O(δ<sup>−</sup>) của phân tử nước bên cạnh.
                </div>
                <p>
                  <b>Hai điều kiện:</b> Có <b>H gắn trực tiếp với F, O, N</b> (H mang δ<sup>+</sup>) và nguyên tử F, O, N khác còn cặp electron riêng.
                </p>
                <p className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-900">
                  <b>Lưu ý:</b> CH<sub>3</sub>F, CH<sub>3</sub>OCH<sub>3</sub>, CH<sub>3</sub>CHO có F, O nhưng H chỉ gắn với C nên <b>không tự tạo liên kết hydrogen</b>.
                </p>
              </div>
            </div>

            {/* 4 kiểu liên kết hydrogen trong dung dịch */}
            {(() => {
              const activePair =
                SOLUTION_4TYPES_HBOND_DATA.pairs.find((p) => p.id === active4TypeId) ||
                SOLUTION_4TYPES_HBOND_DATA.pairs[0];
              const accIsEthanol = activePair.id === 'best' || activePair.id === 'cc';
              const donIsEthanol = activePair.id === 'aw' || activePair.id === 'cc';
              const tierColor =
                activePair.id === 'best'
                  ? '#059669'
                  : activePair.id === 'aw'
                  ? '#E11D48'
                  : '#0284C7';

              return (
                <div
                  data-testid="tab2-4types-hbond-card"
                  className="bg-indigo-50/70 rounded-2xl p-4 border border-indigo-200 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="px-2.5 py-0.5 rounded-lg bg-indigo-100 text-indigo-900 text-xs font-black">
                        Bốn kiểu liên kết hydrogen trong dung dịch
                      </span>
                      <h4 className="text-sm sm:text-base font-black text-[#1B263B] mt-1">
                        {SOLUTION_4TYPES_HBOND_DATA.title}
                      </h4>
                    </div>
                    {onOpenHBondTab && (
                      <button
                        type="button"
                        data-testid="tab2-open-etoh-h2o-model-btn"
                        onClick={() => {
                          onOpenHBondTab('hbond_etoh_h2o');
                          playSound('click', soundEnabled);
                        }}
                        className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold flex items-center gap-1 cursor-pointer transition shadow-2xs"
                      >
                        Ghép nối C₂H₅OH ··· H₂O ở Tab 3 <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <p className="text-xs text-slate-700 font-medium leading-relaxed">
                    {SOLUTION_4TYPES_HBOND_DATA.subtitle}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-xs">
                    {SOLUTION_4TYPES_HBOND_DATA.pairs.map((p) => {
                      const isSel = p.id === activePair.id;
                      const badgeCls =
                        p.id === 'best'
                          ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                          : p.id === 'aw'
                          ? 'bg-rose-100 text-rose-900 border-rose-300'
                          : 'bg-sky-100 text-sky-900 border-sky-300';
                      return (
                        <button
                          key={p.id}
                          type="button"
                          data-testid={`tab2-4types-btn-${p.id}`}
                          onClick={() => {
                            setActive4TypeId(p.id);
                            playSound('click', soundEnabled);
                          }}
                          className={`text-left rounded-xl p-2.5 border-2 transition cursor-pointer space-y-1 ${
                            isSel
                              ? 'bg-white border-[#1B263B] shadow-xs'
                              : 'bg-white/80 border-indigo-100 hover:border-indigo-300'
                          }`}
                        >
                          <span className={`inline-block px-2 py-0.5 rounded-md border text-[10.5px] font-black ${badgeCls}`}>
                            {p.rankTag}
                          </span>
                          <div className="font-black text-[#1B263B]">{p.formula}</div>
                          <div className="text-[13px] font-semibold text-slate-600">{p.deltaSummary}</div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="bg-white rounded-xl p-3 border border-indigo-200 space-y-2">
                    {isNarrow ? (
                      <svg
                        viewBox="0 0 340 214"
                        data-testid={`tab2-4types-svg-${activePair.id}`}
                        className="w-full mx-auto h-auto"
                        fontFamily='"Inter Variable", Inter, system-ui, sans-serif'
                      >
                        <ChemSvgLabel x={170} y={22} size={14} weight={800} fill={tierColor}>
                          {activePair.rankTag}
                        </ChemSvgLabel>

                        {accIsEthanol ? (
                          <g>
                            <rect x="8" y="80" width="54" height="28" rx="7" fill="#FFFBEB" stroke="#B45309" strokeWidth="1.5" />
                            <ChemSvgLabel x={35} y={99} size={13.5} weight={700} fill="#92400E">C₂H₅</ChemSvgLabel>
                            <BondStick x1={62} y1={94} x2={86} y2={94} width={4} />
                          </g>
                        ) : (
                          <g>
                            <BondStick x1={52} y1={72} x2={86} y2={92} width={4} />
                            <BondStick x1={52} y1={116} x2={86} y2={96} width={4} />
                            <AtomBall x={44} y={68} r={11} element="H" label="H" fontSize={13} />
                            <AtomBall x={44} y={120} r={11} element="H" label="H" fontSize={13} />
                          </g>
                        )}
                        <AtomBall x={96} y={94} r={17} element="O" label="O" fontSize={14} />
                        <ChemSvgLabel
                          x={accIsEthanol ? 96 : 112}
                          y={accIsEthanol ? 58 : 152}
                          size={13.5}
                          weight={700}
                          fill={CHEM_INK.cam}
                        >
                          {accIsEthanol ? 'δ⁻ lớn (cồn)' : 'δ⁻ vừa (O nước)'}
                        </ChemSvgLabel>

                        <HBondLine x1={120} y1={94} x2={204} y2={94} />

                        <AtomBall x={222} y={94} r={13} element="H" label="H" fontSize={13.5} />
                        <ChemSvgLabel x={222} y={58} size={14} weight={700} fill={CHEM_INK.xanh}>
                          {donIsEthanol ? 'δ⁺ nhỏ' : 'δ⁺ lớn'}
                        </ChemSvgLabel>
                        <BondStick x1={236} y1={94} x2={266} y2={94} width={4} />
                        <AtomBall x={280} y={94} r={17} element="O" label="O" fontSize={14} />
                        <ChemSvgLabel x={316} y={99} size={13.5} weight={700} fill={CHEM_INK.phu}>
                          {donIsEthanol ? '–R' : '–H'}
                        </ChemSvgLabel>

                        <ChemSvgLabel x={170} y={180} size={14} weight={700} fill={CHEM_INK.navy}>
                          {activePair.formula}
                        </ChemSvgLabel>
                        {activePair.id === 'cc' && (
                          <ChemSvgLabel x={170} y={202} size={13.5} weight={600} fill="#92400E">
                            cản trở không gian gốc -C₂H₅
                          </ChemSvgLabel>
                        )}
                        {activePair.id === 'aw' && (
                          <ChemSvgLabel x={170} y={202} size={13.5} weight={600} fill="#B91C1C">
                            lực hút tĩnh điện yếu nhất
                          </ChemSvgLabel>
                        )}
                      </svg>
                    ) : (
                      <svg
                        viewBox="0 0 532 182"
                        data-testid={`tab2-4types-svg-${activePair.id}`}
                        className="w-full max-w-2xl mx-auto h-auto"
                        fontFamily='"Inter Variable", Inter, system-ui, sans-serif'
                      >
                        <rect x="44" y="4" width="444" height="30" rx="15" fill="#F8FAFC" stroke={tierColor} strokeWidth="1.4" />
                        <ChemSvgLabel x={266} y={24} size={13.5} weight={800} fill={tierColor}>
                          {activePair.rankTag}: {activePair.formula}
                        </ChemSvgLabel>

                        {accIsEthanol ? (
                          <g>
                            <rect x="10" y="72" width="60" height="28" rx="8" fill="#FFFBEB" stroke="#B45309" strokeWidth="1.6" />
                            <ChemSvgLabel x={40} y={91} size={13} weight={800} fill="#92400E">C₂H₅–</ChemSvgLabel>
                            <ChemArrow x1={76} y1={86} x2={132} y2={86} color="#B45309" />
                            <ChemSvgLabel x={104} y={114} size={13} weight={700} fill="#92400E">đẩy e</ChemSvgLabel>
                            <BondStick x1={154} y1={102} x2={154} y2={126} width={4} />
                            <AtomBall x={154} y={138} r={11} element="H" label="H" fontSize={13} />
                          </g>
                        ) : (
                          <g>
                            <BondStick x1={104} y1={64} x2={138} y2={80} width={4} />
                            <BondStick x1={104} y1={110} x2={138} y2={92} width={4} />
                            <AtomBall x={94} y={60} r={12} element="H" label="H" fontSize={13} />
                            <AtomBall x={94} y={114} r={12} element="H" label="H" fontSize={13} />
                          </g>
                        )}

                        <AtomBall x={154} y={86} r={17} element="O" label="O" fontSize={14} />
                        <ElectronDot x={177} y={80} r={3.4} fill={MAU_E.O} />
                        <ElectronDot x={177} y={92} r={3.4} fill={MAU_E.O} />
                        <ChemSvgLabel
                          x={accIsEthanol ? 144 : 172}
                          y={accIsEthanol ? 56 : 144}
                          size={13}
                          weight={700}
                          fill={CHEM_INK.cam}
                        >
                          {activePair.id === 'best'
                            ? 'δ⁻ lớn nhất (O ethanol)'
                            : activePair.id === 'cc'
                            ? 'δ⁻ lớn (O ethanol)'
                            : 'δ⁻ vừa (O nước)'}
                        </ChemSvgLabel>

                        <HBondLine x1={186} y1={86} x2={298} y2={86} />
                        {activePair.id === 'cc' && (
                          <ChemSvgLabel x={266} y={170} size={13} weight={700} fill="#92400E">
                            cản trở không gian gốc -C₂H₅
                          </ChemSvgLabel>
                        )}
                        {activePair.id === 'aw' && (
                          <ChemSvgLabel x={266} y={170} size={13} weight={700} fill="#B91C1C">
                            lực hút tĩnh điện yếu nhất
                          </ChemSvgLabel>
                        )}

                        <AtomBall x={316} y={86} r={13} element="H" label="H" fontSize={13} />
                        <ChemSvgLabel x={332} y={56} size={13} weight={700} fill={CHEM_INK.xanh}>
                          {activePair.id === 'best'
                            ? 'δ⁺ lớn nhất (H nước)'
                            : activePair.id === 'ww'
                            ? 'δ⁺ lớn (H nước)'
                            : activePair.id === 'cc'
                            ? 'δ⁺ nhỏ (H ethanol)'
                            : 'δ⁺ nhỏ nhất (H ethanol)'}
                        </ChemSvgLabel>

                        <BondStick x1={329} y1={86} x2={364} y2={86} width={4.5} />
                        <AtomBall x={380} y={86} r={17} element="O" label="O" fontSize={14} />

                        {donIsEthanol ? (
                          <g>
                            <ChemArrow x1={454} y1={86} x2={400} y2={86} color="#B45309" />
                            <ChemSvgLabel x={427} y={114} size={13} weight={700} fill="#92400E">đẩy e</ChemSvgLabel>
                            <rect x="460" y="72" width="62" height="28" rx="8" fill="#FFFBEB" stroke="#B45309" strokeWidth="1.6" />
                            <ChemSvgLabel x={491} y={91} size={13} weight={800} fill="#92400E">–C₂H₅</ChemSvgLabel>
                          </g>
                        ) : (
                          <g>
                            <BondStick x1={394} y1={92} x2={430} y2={114} width={4} />
                            <AtomBall x={440} y={118} r={12} element="H" label="H" fontSize={13} />
                          </g>
                        )}
                      </svg>
                    )}

                    <p className="text-xs text-slate-700 font-semibold leading-relaxed">
                      • <b>{activePair.formula}:</b> {activePair.explanation}
                    </p>
                  </div>

                  <div className="bg-white/90 border border-indigo-200 rounded-xl px-3.5 py-2.5 text-xs text-indigo-950 leading-relaxed">
                    <b><Lightbulb className="w-3.5 h-3.5 inline-block mr-1 align-[-2px] text-amber-600 shrink-0" />{SOLUTION_4TYPES_HBOND_DATA.ammoniaNote}</b>
                  </div>
                </div>
              );
            })()}

            {/* Các trường hợp dễ nhầm (NH₃, HF, dimer, Br₂, I₂) */}
            <div
              data-testid="tab2-hbond-exceptions-card"
              className="bg-rose-50/70 rounded-2xl p-4 border border-rose-200 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span className="px-2.5 py-0.5 rounded-lg bg-rose-100 text-rose-900 text-xs font-black">
                    Các trường hợp dễ nhầm (NH₃, HF, dimer, Br₂, I₂)
                  </span>
                </div>
                {onOpenHBondTab && (
                  <button
                    type="button"
                    data-testid="tab2-jump-to-hbond-btn"
                    onClick={() => {
                      onOpenHBondTab('hbond_nh3');
                      playSound('click', soundEnabled);
                    }}
                    className="px-3 py-1 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold flex items-center gap-1 cursor-pointer transition"
                  >
                    Thực hành trên Tab 3 (···) <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <p className="text-xs sm:text-sm font-bold text-[#1B263B] leading-relaxed">
                {HBOND_EXCEPTIONS_SYNC.headline}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
                {HBOND_EXCEPTIONS_SYNC.items.map((ex) => (
                  <div key={ex.id} className="bg-white rounded-xl p-3 border border-rose-200/90 space-y-1">
                    <span className="inline-block px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 text-[10.5px] font-extrabold">
                      {ex.badge}
                    </span>
                    <div className="font-black text-[#1B263B]">{ex.title}</div>
                    <p className="text-slate-700 leading-relaxed">{ex.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 4. TƯƠNG TÁC VAN DER WAALS + SỐ ELECTRON (hexe) + DIỆN TÍCH TIẾP XÚC 3D */}
          <div className="bg-white rounded-2xl p-4 border-2 border-slate-200 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="px-2.5 py-1 rounded-lg bg-slate-200 text-slate-900 text-xs font-black">4. Tương tác van der Waals</span>
              <span className="text-[13px] font-bold text-slate-500">Mọi phân tử · M, số e và diện tích tiếp xúc</span>
            </div>
            <div className="cap-hinh">
              <div data-testid="bond-card-vdw-svg" className="min-w-0">
                <PhimNgan ma="vdw" />
              </div>
              <div className="space-y-2.5 text-sm text-slate-700 leading-relaxed">
                <div className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-[13.5px]">
                  Sự chuyển động liên tục của electron tạo lưỡng cực tạm thời trên phân tử này, làm phân tử lân cận lệch theo và hút nhau yếu.
                </div>
                <p>
                  <b>Gồm hai phần:</b> (1) Lực do lưỡng cực tạm thời (có ở mọi phân tử, tăng theo <b>M và số electron</b>); (2) Lực giữa hai đầu trái dấu ở <b>phân tử phân cực</b> (quyết định khi M xấp xỉ nhau).
                </p>
              </div>
            </div>

            {/* Ảnh hưởng của số electron (phim hexe + bảng F₂ → I₂) & Diện tích tiếp xúc 3D */}
            <div
              data-testid="tab2-vdw-influence-card"
              className="bg-slate-50/90 rounded-2xl p-4 border border-slate-200 space-y-4"
            >
              <div className="space-y-3">
                <h4 className="text-sm sm:text-base font-black text-[#1B263B]">
                  Ảnh hưởng của số electron và khối lượng phân tử (F₂ → I₂)
                </h4>
                <div className="cap-hinh">
                  <PhimNgan ma="hexe" />
                  <div className="grid grid-cols-2 gap-2 text-xs content-start">
                    {VDW_AND_SOLUBILITY_VISUAL_DATA.halogens.map((h) => {
                      const st = BOND_COMPARISON_THEME.seriesStyles[h.formula] || { color: '#1B263B' };
                      return (
                        <div key={h.formula} className="bg-white rounded-xl p-3 border border-slate-200 space-y-1">
                          <div className="flex items-center justify-between gap-1">
                            <span className="font-black text-sm text-[#1B263B]">{h.formula}</span>
                            <span className="text-[12px] font-bold text-slate-500">M = {h.M} · {h.eCount}e</span>
                          </div>
                          <div className="font-extrabold" style={{ color: st.color }}>t°s = {h.bp}</div>
                          <div className="text-[12.5px] font-semibold text-slate-600">{h.state}</div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="space-y-3 pt-2 border-t border-slate-200">
                <h4 className="text-sm sm:text-base font-black text-[#1B263B]">
                  Ảnh hưởng của diện tích tiếp xúc bề mặt (Pentane và Neopentane)
                </h4>
                <div className="cap-hinh">
                  <InlineChem3DCanvas
                    testId="bond-compare-pentane-3d"
                    heightClass="h-[320px] sm:h-[380px]"
                    models={[
                      {
                        id: 'vdw_pentane',
                        label: 'Pentane',
                        caption: 'Pentane (mạch không phân nhánh) sôi ở 36,1 °C, diện tích tiếp xúc lớn hơn neopentane (9,5 °C).',
                      },
                      {
                        id: 'vdw_neopentane',
                        label: 'Neopentane',
                        caption: 'Neopentane (mạch phân nhánh gọn) sôi ở 9,5 °C, diện tích tiếp xúc nhỏ hơn pentane (36,1 °C).',
                      },
                    ]}
                  />
                  <div className="bg-white rounded-xl p-4 border border-slate-200 text-sm text-slate-700 leading-relaxed space-y-2">
                    <p>{VDW_AND_SOLUBILITY_VISUAL_DATA.contactAreaNote}</p>
                    <p className="text-xs text-slate-600">
                      Cùng công thức C₅H₁₂ (M = 72): mạch thẳng tiếp xúc nhiều điểm hơn mạch nhánh dạng cầu nên lực van der Waals lớn hơn và nhiệt độ sôi cao hơn.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 5. THỨ TỰ ĐỘ BỀN, TÓM TẮT ÁP DỤNG VÀ ĐỘ TAN */}
          <div className="bg-[#1B263B] text-white rounded-2xl p-4 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-extrabold text-amber-300">Thứ tự độ bền tương tác:</span>
            <div className="flex flex-wrap items-center gap-1.5 font-extrabold">
              <span className="bg-slate-600 px-2.5 py-1 rounded-lg">van der Waals (1–10 kJ/mol)</span>
              <span>&lt;</span>
              <span className="bg-sky-600 px-2.5 py-1 rounded-lg">Liên kết Hydrogen (10–40 kJ/mol)</span>
              <span>≪</span>
              <span className="bg-amber-600 px-2.5 py-1 rounded-lg">Cộng hóa trị (150–950 kJ/mol)</span>
              <span>≤</span>
              <span className="bg-violet-600 px-2.5 py-1 rounded-lg">Liên kết Ion (600–4000 kJ/mol)</span>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-3 space-y-1 text-sm">
              <div className="font-black text-amber-900 text-xs">1. Khi hỏi độ bền hay nhiệt phân hủy</div>
              <p className="text-slate-700 leading-relaxed">
                Xét <b>liên kết cộng hóa trị nội phân tử (E<sub>b</sub>)</b>: bậc liên kết càng lớn, độ dài càng ngắn thì càng bền (<b>N<sub>2</sub></b> trơ hơn Cl<sub>2</sub>; <b>HF &gt; HCl &gt; HBr &gt; HI</b>).
              </p>
            </div>
            <div className="bg-sky-50/70 border border-sky-200 rounded-xl p-3 space-y-1">
              <div className="font-black text-sky-900">2. Khi hỏi t°s và t°nc chất phân tử</div>
              <p className="text-slate-700 leading-relaxed">
                Chỉ thắng <b>lực liên phân tử</b>: liên kết hydrogen lớn hơn van der Waals. Độ phân cực quyết định khi <b>M xấp xỉ nhau</b>; khi M chênh nhiều thì <b>số electron quyết định</b>.
              </p>
            </div>
            <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-3 space-y-1">
              <div className="font-black text-emerald-900">3. Khi hỏi độ tan trong nước</div>
              <p className="text-slate-700 leading-relaxed">
                Nước phân cực hòa tan tốt <b>chất ion</b>, <b>chất tạo liên kết hydrogen</b> và <b>phân tử phân cực</b> (SO₂ tan nhiều hơn CO₂; dầu hỏa không tan).
              </p>
            </div>
          </div>

          <div
            data-testid="tab2-solubility-card"
            className="bg-emerald-50/60 rounded-2xl p-4 border-2 border-emerald-200 shadow-xs space-y-3"
          >
            <div>
              <span className="px-2.5 py-0.5 rounded-lg bg-emerald-100 text-emerald-900 text-xs font-black">
                Phân loại độ tan trong nước
              </span>
              <h4 className="text-sm sm:text-base font-black text-[#1B263B] mt-1">
                Chất phân cực tan tốt trong dung môi phân cực
              </h4>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
              {VDW_AND_SOLUBILITY_VISUAL_DATA.solubilityGroups.map((grp, idx) => {
                const badgeCls =
                  idx === 0
                    ? 'bg-emerald-600 text-white'
                    : idx === 1
                    ? 'bg-sky-600 text-white'
                    : 'bg-slate-600 text-white';
                return (
                  <div key={grp.id} className="bg-white rounded-xl p-3 border border-emerald-200/80 space-y-2">
                    <span className={`inline-block px-2 py-0.5 rounded-md text-[10.5px] font-black ${badgeCls}`}>
                      {grp.badge}
                    </span>
                    <div className="font-black text-[#1B263B]">{grp.title}</div>
                    <div className="flex flex-wrap gap-1">
                      {grp.substances.map((sub) => (
                        <span
                          key={sub}
                          className="px-2 py-0.5 rounded-md bg-slate-50 border border-slate-200 font-extrabold text-[#1B263B]"
                        >
                          {sub}
                        </span>
                      ))}
                    </div>
                    <p className="text-slate-700 leading-relaxed">{grp.mechanism}</p>
                    <div className="pt-1 border-t border-slate-100 text-[13px] font-semibold text-slate-600 leading-relaxed">
                      <Lightbulb className="w-3.5 h-3.5 inline-block mr-1 align-[-2px] text-amber-600 shrink-0" />{grp.note}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Nút chuyển sang mục 2 xem sơ đồ lực bị cắt (bỏ bản lặp ở mục 1) */}
          <div className="bg-white rounded-2xl p-4 border border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div className="text-sm font-semibold text-[#1B263B]">
              Muốn xem hoạt hình lực nào bị đứt khi nóng chảy, sôi (H₂O, CH₄, NaCl, MgO, MgF₂)?
            </div>
            <button
              type="button"
              data-testid="bond-jump-phase-break-from-types"
              onClick={() => { setSubTab('mgo'); playSound('click', soundEnabled); }}
              className="px-4 py-2 rounded-xl bg-[#1B263B] hover:bg-slate-800 text-white text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <span>Mở mục 2: t°nc và sơ đồ lực bị đứt</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* TAB 2: SO SÁNH NHIỆT ĐỘ NÓNG CHẢY MgO vs MgF2 vs NaCl & BÁN KÍNH ION */}
      {subTab === 'mgo' && (
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base sm:text-lg font-black text-[#1B263B]">
                So sánh t°nc, t°s: MgO (2852 °C) ≫ MgF₂ (1263 °C) &gt; NaCl (801 °C) &gt; H₂O (0 °C) &gt; CH₄ (−182 °C)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Bấm chọn 1 chất để xem sơ đồ lực bị cắt và mở rộng giải thích lực hút tĩnh điện Coulomb.
              </p>
            </div>
            <div className="px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-xs font-extrabold text-amber-900">
              Quy tắc Ion: |q₁ · q₂| càng lớn, bán kính ion r càng nhỏ → t°nc càng cao (<b>không</b> xét M).
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs font-bold text-slate-700" data-testid="melting-type-legend">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-[#7C5CE0] inline-block" /> Hợp chất ion
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-[#1D4ED8] inline-block" /> Phân tử có LK hydrogen
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-[#64748B] inline-block" /> Phân tử không phân cực (van der Waals)
            </span>
          </div>

          <div className="space-y-2">
            {MELTING_COMPARE.map(item => {
              const isSel = activeMp === item.formula;
              const style = BOND_COMPARISON_THEME.meltingStyles[item.formula] || { color: '#64748B', barPct: 10 };
              const typeColor =
                item.formula === 'H₂O'
                  ? '#1D4ED8'
                  : item.formula === 'CH₄'
                    ? '#64748B'
                    : '#7C5CE0';
              return (
                <button
                  key={item.formula}
                  data-testid={`mgo-bar-${item.formula}`}
                  onClick={() => { setActiveMp(item.formula); playSound('click', soundEnabled); }}
                  className={`w-full text-left p-3 rounded-2xl border-2 transition cursor-pointer ${
                    isSel ? 'bg-slate-50 border-[#1B263B] shadow-xs' : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-base font-black text-[#1B263B] min-w-[54px]">{item.formula}</span>
                      <span className="text-xs font-bold px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700">{item.type}</span>
                    </div>
                    <div className="text-sm font-black tabular-nums" style={{ color: typeColor }}>
                      t°nc = {formatTempText(item.mp)} °C <span className="text-xs font-semibold text-slate-500">· t°s = {formatTempText(item.bp)} °C</span>
                    </div>
                  </div>
                  <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{ width: `${style.barPct}%`, backgroundColor: typeColor }}
                    />
                  </div>
                </button>
              );
            })}
          </div>

          <PhaseBreakDiagram
            formula={activeMp}
            onSelectFormula={(f) => { setActiveMp(f); playSound('click', soundEnabled); }}
          />

          {/* HÌNH MINH HỌA: VÌ SAO TINH THỂ ION CỨNG NHƯNG GIÒN (PHIM gion) + THANG t°nc HỢP CHẤT ION */}
          <div className="cap-hinh pt-1" data-testid="ionic-brittle-scale-card">
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-2.5">
              <div className="text-xs sm:text-sm font-black text-[#1B263B]">
                Vì sao tinh thể ion cứng nhưng giòn (dễ vỡ khi chịu lực)?
              </div>
              <div data-testid="ionic-brittle-svg" className="min-w-0">
                <PhimNgan ma="gion" />
              </div>
              <div className="rounded-xl bg-white border border-slate-200 px-3 py-2 text-[13.5px] text-slate-700 leading-relaxed">
                Khi chịu lực tác động làm một lớp ion trượt đi 1 nấc, các ion cùng dấu tiến lại đối diện nhau, đẩy nhau mạnh làm tinh thể ion nứt vỡ.
              </div>
            </div>

            <div className="rounded-2xl border border-violet-200 bg-violet-50/60 p-4 space-y-2.5 flex flex-col justify-between">
              <div className="space-y-2.5">
                <div className="text-xs sm:text-sm font-black text-violet-950">
                  Thang nhiệt độ nóng chảy hợp chất ion tiêu biểu
                </div>
                <div className="flex flex-wrap items-center gap-3 text-[12px] font-bold text-slate-700" data-testid="ionic-scale-legend">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-sm bg-[#5B21B6] inline-block" /> Ion điện tích lớn (|q₁·q₂| ≥ 2)
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-sm bg-[#7C5CE0] inline-block" /> Ion 1 : 1
                  </span>
                </div>
                <div className="space-y-1.5 text-xs">
                  {[
                    { name: <>MgO</>, val: '2852 °C', pct: 100, cls: 'bg-[#5B21B6]' },
                    { name: <>Na<sub>2</sub>O</>, val: '1132 °C', pct: 48, cls: 'bg-[#5B21B6]' },
                    { name: <>NaF</>, val: '993 °C', pct: 42, cls: 'bg-[#7C5CE0]' },
                    { name: <>LiF</>, val: '848 °C', pct: 36, cls: 'bg-[#7C5CE0]' },
                    { name: <>NaCl</>, val: '801 °C', pct: 33, cls: 'bg-[#7C5CE0]' },
                  ].map((r, i) => (
                    <div key={i} className="space-y-0.5">
                      <div className="flex justify-between font-bold text-[#1B263B]">
                        <span>{r.name}</span>
                        <span className="tabular-nums text-violet-900">{r.val}</span>
                      </div>
                      <div className="w-full h-2.5 rounded-full bg-white border border-violet-100 overflow-hidden">
                        <div className={`h-full rounded-full ${r.cls}`} style={{ width: `${r.pct}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="rounded-xl bg-white border border-violet-200 px-3 py-2 text-xs font-semibold text-violet-950">
                Điện tích ion càng lớn, bán kính ion càng nhỏ → lực hút tĩnh điện càng mạnh → t°<sub>nc</sub> càng cao.
              </div>
            </div>
          </div>

          {/* Thanh tóm tắt 1 dòng + Nút Click-to-Expand chi tiết & so sánh */}
          <div className="rounded-2xl bg-[#F4F6F9] border border-slate-200 p-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold text-[#1B263B] min-w-0">
                <b>{selectedMpObj.formula}:</b> {selectedMpObj.shortNote}
              </span>
              <button
                type="button"
                data-testid="mgo-detail-toggle"
                onClick={() => {
                  setShowDetail(prev => !prev);
                  playSound('click', soundEnabled);
                }}
                className={`px-3 py-1.5 rounded-xl font-extrabold border cursor-pointer transition shrink-0 ${
                  showDetail
                    ? 'bg-[#1B263B] text-white border-[#1B263B]'
                    : 'bg-white text-[#C93C1B] border-orange-200 hover:border-[#C93C1B]'
                }`}
              >
                {showDetail ? '▴ Thu gọn giải thích chi tiết' : 'Xem giải thích & so sánh chi tiết ▾'}
              </button>
            </div>

            {showDetail && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 pt-1" data-testid="mgo-detail-panel">
                <div className="lg:col-span-6 bg-[#1B263B] text-white rounded-2xl p-4 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-lg font-black text-amber-300">
                      {selectedMpObj.formula} (M = {formatTempText(selectedMpObj.M)}) — {selectedMpObj.ions}
                    </span>
                    <span className="text-xs font-extrabold bg-white/15 px-2.5 py-1 rounded-lg shrink-0">
                      {selectedMpObj.qProd}
                    </span>
                  </div>
                  <div className="text-xs text-slate-300 font-semibold">{selectedMpObj.ratio}</div>
                  <p className="text-sm text-slate-100 leading-relaxed pt-1">{selectedMpObj.shortNote}</p>
                  <p className="text-xs text-slate-300 leading-relaxed">{selectedMpObj.detailNote}</p>
                </div>

                <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-800">
                  <div className="bg-pink-50/70 border border-pink-200 rounded-2xl p-3.5 space-y-1.5">
                    <div className="font-black text-pink-900 uppercase">So sánh Điện tích: MgO vs MgF₂</div>
                    <ul className="space-y-1 list-disc list-inside leading-relaxed">
                      <li>O²⁻ (2−) cho tích điện tích <b>2×2 = 4</b>, gấp đôi F⁻ (<b>2×1 = 2</b>).</li>
                      <li>MgO (1:1) xếp khít chặt; MgF₂ (1:2) nhiều anion F⁻ làm tăng lực đẩy F⁻–F⁻.</li>
                    </ul>
                  </div>
                  <div className="bg-violet-50/70 border border-violet-200 rounded-2xl p-3.5 space-y-1.5">
                    <div className="font-black text-violet-900 uppercase">So sánh Bán kính (Cùng 1:1): Dãy NaX</div>
                    <div className="font-bold text-violet-950">
                      NaF (993 °C) &gt; NaCl (801 °C) &gt; NaBr (747 °C) &gt; NaI (661 °C)
                    </div>
                    <p className="leading-relaxed">
                      Bán kính ion giảm từ I⁻ → F⁻ làm khoảng cách 2 tâm ion ngắn lại → hút tĩnh điện chặt hơn (ngược chiều tăng M).
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: BIỂU ĐỒ NHIỆT ĐỘ SÔI + QUY TRÌNH 4 BƯỚC + 4 BẪY KINH ĐIỂN */}
      {subTab === 'boiling' && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'hx', label: 'HF – HCl – HBr – HI' },
                  { id: 'h2x', label: 'H₂O – H₂S – H₂Se – H₂Te' },
                  { id: 'halogens', label: 'F₂ – Cl₂ – Br₂ – I₂ (vdW)' },
                  { id: 'sameM', label: 'CH₄ – NH₃ – HF – H₂O (Cùng M)' },
                  { id: 'hbond_dimer', label: 'Ngoại lệ 25 °C & Dimer CH₃COOH' },
                ].map(b => (
                  <button
                    key={b.id}
                    data-testid={`boiling-series-btn-${b.id}`}
                    onClick={() => setSeriesKey(b.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border-2 cursor-pointer ${
                      seriesKey === b.id ? 'bg-[#C93C1B] text-white border-[#C93C1B]' : 'bg-slate-50 text-slate-700 border-slate-200'
                    }`}
                  >
                    {b.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-base font-black text-[#1B263B]">{series.title}</h3>
              <p className="text-xs text-slate-500 mt-0.5">{series.subtitle}</p>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3">
              {(() => {
                const svgW = isNarrow ? 340 : 600;
                const svgH = isNarrow ? 252 : 244;
                const xAxis = isNarrow ? 48 : 58;
                const xStart = isNarrow ? 82 : 120;
                const xStep = isNarrow
                  ? (svgW - xStart - 34) / Math.max(1, series.items.length - 1)
                  : 135;
                const yBottom = isNarrow ? 210 : 204;
                const pts = series.items.map((it, i) => ({
                  it,
                  cx: xStart + i * xStep,
                  cy: bpToY(it.bp) + 12,
                }));
                return (
                  <svg
                    viewBox={`0 0 ${svgW} ${svgH}`}
                    data-testid="boiling-line-chart-svg"
                    className="w-full h-auto"
                    fontFamily='"Inter Variable", Inter, system-ui, sans-serif'
                  >
                    <line x1={xAxis} y1={bpToY(0) + 12} x2={svgW - 14} y2={bpToY(0) + 12} stroke="#94A3B8" strokeWidth="1.2" strokeDasharray="5 4" />
                    <text x={xAxis - 6} y={bpToY(0) + 16} textAnchor="end" fontSize={isNarrow ? '13' : '11.5'} fontWeight="700" fill="#64748B">0°</text>

                    <line x1={xAxis} y1="22" x2={xAxis} y2={yBottom} stroke="#CBD5E1" strokeWidth="1.5" />
                    {!isNarrow && (
                      <text x="16" y="116" transform="rotate(-90 16 116)" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#475569">Nhiệt độ sôi (°C)</text>
                    )}

                    <polyline
                      fill="none"
                      stroke="#1B263B"
                      strokeWidth="3"
                      points={pts.map((p) => `${p.cx.toFixed(1)},${p.cy.toFixed(1)}`).join(' ')}
                    />

                    {pts.map(({ it, cx, cy }, i) => {
                      const st = BOND_COMPARISON_THEME.seriesStyles[it.formula] || { color: '#1B263B', highlight: false };
                      const prevY = i > 0 ? pts[i - 1].cy : cy;
                      const nextY = i < pts.length - 1 ? pts[i + 1].cy : cy;
                      // Đặt nhãn về phía trống (ngược phía trung bình 2 điểm lân cận) để không bao giờ đè lên đường gấp khúc
                      const neighborsAvgY = (prevY + nextY) / 2;
                      const putBelow = cy < 54 || (neighborsAvgY < cy - 10 && cy < yBottom - 44);
                      const pillW = isNarrow ? 64 : 74;
                      const pillH = isNarrow ? 21 : 20;
                      const pillY = Math.max(6, Math.min(yBottom - pillH - 6, putBelow ? cy + 13 : cy - pillH - 13));
                      const pillX = Math.max(xAxis + 4, Math.min(svgW - pillW - 4, cx - pillW / 2));
                      return (
                        <g key={it.formula}>
                          <line x1={cx} y1={cy} x2={cx} y2={yBottom} stroke="#E2E8F0" strokeDasharray="3 3" />
                          <circle cx={cx} cy={cy} r={st.highlight ? 8.5 : 6.5} fill={st.highlight ? '#C93C1B' : '#1B263B'} stroke="#FFFFFF" strokeWidth="2.5" />
                          <rect x={pillX} y={pillY} width={pillW} height={pillH} rx="6" fill={st.highlight ? '#C93C1B' : '#1B263B'} />
                          <text x={pillX + pillW / 2} y={pillY + (isNarrow ? 15 : 14)} textAnchor="middle" fontSize={isNarrow ? '13' : '11.5'} fontWeight="800" fill="#FFFFFF">
                            {formatTempLabel(it.bp)}
                          </text>
                          <text x={cx} y={svgH - 8} textAnchor="middle" fontSize={isNarrow ? '13.5' : '13'} fontWeight="900" fill="#1B263B">{it.formula}</text>
                        </g>
                      );
                    })}
                  </svg>
                );
              })()}
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
              {series.items.map(it => {
                const st = BOND_COMPARISON_THEME.seriesStyles[it.formula] || { color: '#1B263B', highlight: false };
                return (
                  <div key={it.formula} className={`p-3 rounded-xl border-2 text-xs space-y-1 ${st.highlight ? 'bg-amber-50/70 border-amber-300' : 'bg-slate-50 border-slate-200'}`}>
                    <div className="flex items-center justify-between">
                      <span className="font-black text-sm text-[#1B263B]">{it.formula}</span>
                      <span className="font-bold text-slate-500">M = {formatTempText(it.M)}</span>
                    </div>
                    <div className="font-extrabold" style={{ color: st.color }}>t°s = {formatTempText(it.bp)} °C · {it.state}</div>
                    <div className="text-[13px] text-slate-600">{it.force}</div>
                  </div>
                );
              })}
            </div>

            <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-3.5 text-xs sm:text-sm text-indigo-950 flex items-start gap-2">
              <Info className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
              <span><b>Tóm tắt:</b> {series.takeaway}</span>
            </div>
          </div>

          {/* QUY TRÌNH 4 BƯỚC SO SÁNH NHIỆT ĐỘ SÔI */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-3">
            <div className="flex items-center gap-2 text-sm font-black text-[#1B263B] uppercase">
              <BookOpen className="w-4 h-4 text-[#C93C1B]" /> Quy trình 4 bước so sánh nhiệt độ sôi (Dành cho chất phân tử)
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100 text-slate-700 uppercase text-[13px]">
                    <th className="p-2.5 rounded-tl-xl font-extrabold w-20">Bước</th>
                    <th className="p-2.5 font-extrabold">Dấu hiệu nhận biết</th>
                    <th className="p-2.5 font-extrabold">Quy luật áp dụng</th>
                    <th className="p-2.5 rounded-tr-xl font-extrabold">Ví dụ chuẩn</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {BOILING_STEPS.map(row => (
                    <tr key={row.step} className="hover:bg-slate-50/70">
                      <td className="p-2.5 align-top">
                        <span className={`px-2 py-1 rounded-lg font-black text-[13px] inline-block ${BOND_COMPARISON_THEME.stepBadges[row.step] || 'bg-slate-100 text-slate-900'}`}>{row.step}</span>
                      </td>
                      <td className="p-2.5 align-top font-bold text-slate-800">{row.sign}</td>
                      <td className="p-2.5 align-top text-slate-700 leading-relaxed">{row.rule}</td>
                      <td className="p-2.5 align-top font-semibold text-[#1B263B] leading-relaxed">{row.example}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* 4 Bẫy hay gặp trong bài thi */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-1">
              <div className="bg-red-50/70 border border-red-200 rounded-xl p-3 text-xs space-y-1">
                <div className="font-black text-red-900">Bẫy 1: Thấy F, O là kết luận có LK Hydrogen</div>
                <p className="text-slate-700 leading-relaxed">
                  <b>CH₃F, CH₃OCH₃, CH₃CHO</b> có F, O nhưng H gắn vào C nên <b>không</b> tự tạo liên kết hydrogen. Tương tự, 5 H gắn vào C trong C₂H₅OH cũng không tạo liên kết hydrogen.
                </p>
              </div>
              <div className="bg-amber-50/80 border border-amber-200 rounded-xl p-3 text-xs space-y-1">
                <div className="font-black text-amber-900">Bẫy 2: Phân cực và không phân cực (CCl₄ &gt; CHCl₃ nhưng CH₃F &gt; C₂H₆)</div>
                <p className="text-slate-700 leading-relaxed">
                  CCl₄ có liên kết C–Cl phân cực nhưng <b>tứ diện đối xứng nên phân tử không phân cực</b>. Khi <b>M chênh lớn</b>, đám mây <b>74e</b> của CCl₄ (76,7 °C) mạnh hơn hẳn <b>58e</b> của CHCl₃ (61,2 °C). Chỉ khi <b>M ngang nhau</b> (18e) thì phân tử phân cực CH₃F (−78,3 °C) mới cao hơn C₂H₆ (−89 °C).
                </p>
              </div>
              <div className="bg-sky-50/80 border border-sky-200 rounded-xl p-3 text-xs space-y-1">
                <div className="font-black text-sky-900">Bẫy 3: Ngoại lệ đầu nhóm VA, VIA, VIIA (nhóm IVA thì không)</div>
                <p className="text-slate-700 leading-relaxed">
                  <b>NH₃, H₂O, HF</b> sôi cao hơn hẳn nhờ liên kết hydrogen (Bước 1); các chất dưới cùng nhóm (H₂S→H₂Te, HCl→HI, PH₃→SbH₃) tăng dần theo M (Bước 3). Riêng <b>nhóm IVA</b> (CH₄→SnH₄) không có liên kết hydrogen nên tăng đều từ đầu đến cuối.
                </p>
              </div>
              <div className="bg-purple-50/80 border border-purple-200 rounded-xl p-3 text-xs space-y-1">
                <div className="font-black text-purple-900">Bẫy 4: Đảo thứ tự ở t°nc của dãy HX và nhầm E<sub>b</sub> với t°s</div>
                <p className="text-slate-700 leading-relaxed">
                  <b>t°s:</b> HCl &lt; HBr &lt; HI &lt; <b>HF (+19,5 °C)</b>. Nhưng <b>t°nc:</b> HCl (−114,8) &lt; HBr (−88,5) &lt; HF (−83,1) &lt; <b>HI (−50,8 °C)</b>. Còn độ bền liên kết <b>E<sub>b</sub></b> tăng ngược lại: HI &lt; HBr &lt; HCl &lt; HF.
                </p>
              </div>
              <div className="md:col-span-2 bg-rose-50/80 border border-rose-200 rounded-xl p-3 text-xs space-y-1" data-testid="boiling-hbond-exceptions-note">
                <div className="font-black text-rose-900">
                  Bẫy 5: Có liên kết hydrogen không mặc định là chất lỏng ở 25 °C · Hệ dimer và nội phân tử
                </div>
                <p className="text-slate-700 leading-relaxed">
                  • <b>NH₃ (−33,3 °C) và HF (+19,5 °C):</b> Đều có liên kết hydrogen làm t°s cao hơn các chất cùng nhóm, nhưng ở <b>25 °C vẫn là chất khí</b> (NH₃ chỉ có 1 cặp e riêng trên N nên tạo ít liên kết hydrogen hơn nước; HF chỉ có 1 H linh động tạo mạch zig-zag).<br />
                  • <b>CH₃COOH (+118,0 °C) và o-Nitrophenol (+216 °C):</b> CH₃COOH tạo <b>dimer vòng đôi</b> liên phân tử nên sôi cao hơn cả H₂O; còn o-nitrophenol tạo <b>liên kết hydrogen nội phân tử</b> vòng 6 cạnh nên sôi thấp hơn và ít tan hơn p-nitrophenol (+279 °C). Ngược lại <b>Br₂ (lỏng, +59 °C) và I₂ (rắn, +184 °C)</b> không có liên kết hydrogen nhưng M lớn nên lực van der Waals mạnh.
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div className="text-sm font-semibold text-[#1B263B]">
              Muốn xem hoạt hình lực nào bị đứt khi nóng chảy, sôi (H₂O, CH₄, NaCl, MgO, MgF₂)?
            </div>
            <button
              type="button"
              data-testid="bond-jump-phase-break-from-boiling"
              onClick={() => { setSubTab('mgo'); playSound('click', soundEnabled); }}
              className="px-4 py-2 rounded-xl bg-[#1B263B] hover:bg-slate-800 text-white text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <span>Mở mục 2: t°nc và sơ đồ lực bị đứt</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Nút chuyển nhanh sang Bài tập ở cuối 3 tab Lý thuyết */}
      {subTab !== 'practice' && (
        <div className="bg-gradient-to-r from-[#1B263B] to-slate-800 text-white rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 shadow-xs">
          <div className="space-y-0.5">
            <div className="text-xs font-extrabold text-amber-300 uppercase">Học xong lý thuyết rồi?</div>
            <div className="text-sm font-bold text-slate-100">
              Vào làm {PRACTICE_QUESTIONS.length} bài tập phân 4 mức (Ion → CHT/Phân cực/vdW → LK Hydrogen → Hỗn hợp &amp; Bẫy thi) kèm bảng số liệu minh chứng – đồng hồ sẽ bắt đầu bấm giờ.
            </div>
          </div>
          <button
            onClick={() => { setSubTab('practice'); playSound('click', soundEnabled); }}
            className="bg-[#C93C1B] hover:bg-[#AE3215] text-white px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold flex items-center gap-1.5 cursor-pointer shrink-0 shadow-sm"
          >
            <Zap className="w-4 h-4" /> Vào Bài tập (Bấm giờ) <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* TAB 4: BÀI TẬP PHÂN MỨC TỪ DỄ → KHÓ (36 CÂU · CÓ BẤM GIỜ & BẢNG MINH CHỨNG) */}
      {subTab === 'practice' && currentQ && (
        <div className="space-y-4">
          {/* Bộ lọc 4 Mức độ từ Dễ -> Khó + Chú thích chiến thuật */}
          <div className="bg-white rounded-2xl p-3.5 border border-slate-200 shadow-xs space-y-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              {PRACTICE_LEVELS.map(lvl => {
                const countAll = lvl.id === 'all'
                  ? PRACTICE_QUESTIONS.length
                  : PRACTICE_QUESTIONS.filter(q => q.level === lvl.id).length;
                const countDone = lvl.id === 'all'
                  ? solvedIds.size
                  : PRACTICE_QUESTIONS.filter(q => q.level === lvl.id && solvedIds.has(q.id)).length;
                const active = levelFilter === lvl.id;
                const accent = BOND_COMPARISON_THEME.levelAccents[lvl.id] || 'bg-[#1B263B] text-white';
                return (
                  <button
                    key={lvl.id}
                    onClick={() => handleLevelChange(lvl.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer transition border ${
                      active
                        ? `${accent} border-transparent shadow-xs`
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {lvl.label} ({countDone}/{countAll})
                  </button>
                );
              })}
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-700 flex items-center justify-between gap-2">
              <div className="flex items-start gap-2">
                <Info className="w-4 h-4 text-[#C93C1B] shrink-0 mt-0.5" />
                <span className="leading-relaxed font-medium">
                  {levelFilter === 'all'
                    ? `Lộ trình ${PRACTICE_QUESTIONS.length} câu từ dễ đến khó: Ion → CHT & vdW → Liên kết Hydrogen → Hỗn hợp Chương 3 KNTT.`
                    : activeLevelMeta.shortNote}
                </span>
              </div>
              <span
                className="relative group inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white border border-slate-200 text-[13px] font-bold text-slate-600 cursor-help shrink-0"
                title={activeLevelMeta.detailNote}
              >
                <HelpCircle className="w-3.5 h-3.5 text-indigo-600" />
                <span className="hidden sm:inline">Chi tiết</span>
                <span className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity absolute right-0 bottom-full mb-2 w-72 sm:w-80 z-30 bg-[#1B263B] text-white text-[13px] font-medium leading-relaxed p-2.5 rounded-xl shadow-lg">
                  {activeLevelMeta.detailNote}
                </span>
              </span>
            </div>
          </div>

          {/* Thanh chọn câu nhanh trong mức đang lọc */}
          <div className="bg-white rounded-2xl p-3 border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {filteredQuestions.map((q, idx) => {
                const isDone = solvedIds.has(q.id);
                const isCur = idx === safeQIdx;
                return (
                  <button
                    key={q.id}
                    onClick={() => switchQuestion(idx)}
                    className={`w-8 h-8 rounded-xl text-xs font-extrabold cursor-pointer transition border-2 ${
                      isCur
                        ? 'bg-[#1B263B] text-white border-[#1B263B]'
                        : isDone
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300'
                    }`}
                    title={`Câu ${idx + 1}: ${q.tag}`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
            <button
              onClick={() => switchQuestion((safeQIdx + 1) % filteredQuestions.length)}
              className="bg-[#C93C1B] text-white px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer flex items-center gap-1 shrink-0"
            >
              Câu tiếp <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Thanh Chế độ GV cho bài tập */}
          {teacherMode && (
            <div className="bg-amber-50/90 border-2 border-amber-300 rounded-2xl p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-extrabold text-amber-900">
                  CHẾ ĐỘ GIÁO VIÊN · Câu {safeQIdx + 1}/{filteredQuestions.length}
                </span>
                <SearchableQuestionSelect
                  items={filteredQuestions}
                  currentIndex={safeQIdx}
                  onSelectIndex={(i) => switchQuestion(i)}
                />
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setShowHint(h => !h)}
                  className={`px-3 py-1.5 rounded-xl font-bold border cursor-pointer flex items-center gap-1 ${showHint ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-indigo-700 border-indigo-300'}`}
                >
                  <HelpCircle className="w-3.5 h-3.5" /> Gợi ý từng bước
                </button>
                <button
                  onClick={() => setShowProof(p => !p)}
                  className={`px-3 py-1.5 rounded-xl font-bold border cursor-pointer flex items-center gap-1 ${showProof ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-emerald-700 border-emerald-300'}`}
                >
                  <Lightbulb className="w-3.5 h-3.5" /> Đáp án &amp; Số liệu {currentQ.metric}
                </button>
              </div>
            </div>
          )}

          {/* Thẻ câu hỏi chính */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-1 rounded-lg bg-orange-50 text-[#C93C1B] border border-orange-200 text-xs font-extrabold">
                  Câu {safeQIdx + 1}/{filteredQuestions.length} · {currentQ.tag}
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-[13px] font-extrabold">
                  Tiêu chí: {getMetricLabel(currentQ.metric)}
                </span>
              </div>
              {solvedIds.has(currentQ.id) && (
                <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-extrabold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Đã hoàn thành
                </span>
              )}
            </div>

            <h3 className="text-base sm:text-lg font-extrabold text-[#1B263B] leading-snug">
              {currentQ.prompt}
            </h3>

            {/* DẠNG SẮP XẾP (3–5 chất kèm M) */}
            {currentQ.type === 'sort' && (
              <div className="space-y-4">
                <div>
                  <div className="text-[13px] font-extrabold uppercase text-slate-500 mb-2">
                    Thứ tự bạn chọn (thấp nhất → cao nhất · bấm thẻ để bỏ ra):
                  </div>
                  <div className="min-h-[70px] p-3 rounded-2xl bg-slate-50 border-2 border-dashed border-slate-300 flex flex-wrap items-center gap-2">
                    {sortOrder.length === 0 ? (
                      <span className="text-xs text-slate-400 font-semibold">Bấm các chất bên dưới theo thứ tự tăng dần ({currentQ.pool.length} chất)...</span>
                    ) : (
                      sortOrder.map((formula, idx) => {
                        const obj = currentQ.pool.find(p => p.formula === formula);
                        return (
                          <React.Fragment key={formula}>
                            <button
                              onClick={() => handleSortRemove(formula)}
                              className="px-3.5 py-2 rounded-xl bg-[#1B263B] text-white shadow-xs hover:bg-red-600 transition cursor-pointer flex flex-col items-center"
                              title="Bấm để bỏ ra"
                            >
                              <span className="font-black text-sm leading-tight">{formula}</span>
                              <span className="text-[13px] font-semibold text-amber-300">{obj?.sub || `M = ${obj?.M}`}</span>
                            </button>
                            {idx < sortOrder.length - 1 && (
                              <span className="text-slate-400 font-black text-base">&lt;</span>
                            )}
                          </React.Fragment>
                        );
                      })
                    )}
                  </div>
                </div>

                <div>
                  <div className="text-[13px] font-extrabold uppercase text-slate-500 mb-2">Chọn chất để xếp vào dãy (đã cho sẵn phân tử khối M):</div>
                  <div className="flex flex-wrap gap-2">
                    {currentQ.pool.map(item => {
                      const picked = sortOrder.includes(item.formula);
                      return (
                        <button
                          key={item.formula}
                          disabled={picked}
                          onClick={() => handleSortPick(item.formula)}
                          className={`px-4 py-2.5 rounded-xl border-2 transition flex flex-col items-center min-w-[92px] ${
                            picked
                              ? 'bg-slate-100 text-slate-300 border-slate-200 cursor-not-allowed'
                              : 'bg-white text-[#1B263B] border-slate-300 hover:border-[#C93C1B] hover:bg-orange-50 cursor-pointer'
                          }`}
                        >
                          <span className="font-black text-sm leading-tight">{item.formula}</span>
                          <span className={`text-[13px] font-bold mt-0.5 ${picked ? 'text-slate-300' : 'text-slate-500'}`}>
                            {item.sub || `M = ${item.M}`}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* DẠNG ĐÚNG / SAI (4 Ý) */}
            {currentQ.type === 'true_false' && (
              <div className="space-y-2.5">
                {(currentQ.statements || []).map((st) => {
                  const chosen = tfChoices[st.id];
                  const isSubmittedFinal = Boolean(feedback && !feedback.incomplete);
                  const revealStmt = (isSubmittedFinal || showProof) && canViewPracticeAnswer;
                  return (
                    <div
                      key={st.id}
                      className={`rounded-2xl border p-3.5 space-y-2 ${
                        revealStmt
                          ? chosen === st.isTrue
                            ? 'bg-emerald-50 border-emerald-300'
                            : 'bg-red-50 border-red-300'
                          : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="text-sm font-semibold text-[#1B263B] flex-1">
                          <span className="font-black uppercase text-[#C93C1B] mr-1.5">{st.id})</span>
                          {st.text}
                        </div>
                        <div className="flex gap-1.5 shrink-0">
                          {[
                            { val: true, label: 'Đúng' },
                            { val: false, label: 'Sai' },
                          ].map((opt) => (
                            <button
                              key={String(opt.val)}
                              type="button"
                              onClick={() => {
                                setTfChoices((prev) => ({ ...prev, [st.id]: opt.val }));
                                setFeedback(null);
                                playSound('click', soundEnabled);
                              }}
                              className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition ${
                                chosen === opt.val
                                  ? 'bg-[#1B263B] text-white border-[#1B263B]'
                                  : 'bg-white text-slate-700 border-slate-300 hover:border-[#C93C1B]'
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>
                      {(isSubmittedFinal || showProof) && canViewPracticeAnswer && st.explain && (
                        <div className="text-xs text-slate-700 bg-white/80 rounded-xl px-3 py-1.5 border border-slate-200">
                          <b>Đáp án: {st.isTrue ? 'Đúng' : 'Sai'}</b> — {st.explain}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* DẠNG TRẢ LỜI NGẮN */}
            {currentQ.type === 'short_answer' && (
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-1">
                <ODapSo
                  value={shortAnswerInput}
                  onChange={(nextVal) => {
                    setShortAnswerInput(nextVal);
                    setFeedback(null);
                  }}
                  onSubmit={handleCheckPractice}
                  dap={currentQ.answer}
                  donVi={currentQ.unit || ''}
                  trangThai={feedback && !feedback.incomplete ? (feedback.ok ? 'dung' : 'sai') : ''}
                  testId="bond-sa-input"
                />
                <p className="text-xs text-slate-500">Dùng dấu phẩy cho số thập phân, ví dụ 1,5</p>
              </div>
            )}

            {/* DẠNG TRẮC NGHIỆM */}
            {currentQ.type === 'mcq' && (
              <div className="grid grid-cols-1 gap-2.5">
                {shuffledMcqOptions.map((opt, idx) => {
                  const isSel = mcqChoice === idx;
                  const isSubmittedFinal = Boolean(feedback && !feedback.incomplete);
                  const isRightOpt = opt.isCorrect;
                  const wasWrong = wrongMcqIndices.includes(idx);
                  const letter = ['A', 'B', 'C', 'D'][idx];
                  let optCls = isSel
                    ? 'bg-orange-50 border-[#C93C1B] text-[#1B263B]'
                    : 'bg-white border-slate-200 hover:border-slate-300 text-slate-700';
                  let badgeCls = isSel ? 'bg-[#C93C1B] text-white' : 'bg-slate-100 text-slate-600';
                  if (isSubmittedFinal && canViewPracticeAnswer) {
                    optCls = isRightOpt
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                      : isSel || wasWrong
                        ? 'bg-red-50 border-red-400 text-red-900'
                        : 'bg-slate-50 border-slate-200 text-slate-500';
                    badgeCls = isRightOpt
                      ? 'bg-emerald-600 text-white'
                      : isSel || wasWrong
                        ? 'bg-red-600 text-white'
                        : 'bg-slate-200 text-slate-600';
                  } else if (wasWrong || (isSubmittedFinal && isSel && !isRightOpt)) {
                    optCls = 'bg-red-50 border-red-400 text-red-900';
                    badgeCls = 'bg-red-600 text-white';
                  }
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => { setMcqChoice(idx); setFeedback(null); setShowProof(false); playSound('click', soundEnabled); }}
                      className={`w-full text-left p-3.5 rounded-2xl border-2 transition cursor-pointer flex items-start gap-3 ${optCls}`}
                    >
                      <span className={`w-7 h-7 rounded-lg font-black text-xs flex items-center justify-center shrink-0 ${badgeCls}`}>
                        {letter}
                      </span>
                      <span className="text-sm font-semibold leading-relaxed pt-0.5 flex-1">{opt.text}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Thanh hành động */}
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                data-testid="bond-practice-check-btn"
                disabled={currentQ.type === 'short_answer' && !String(shortAnswerInput || '').trim()}
                onClick={handleCheckPractice}
                className="bg-[#C93C1B] text-white font-bold px-5 py-2.5 rounded-xl cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                <Check className="w-4 h-4" /> Nộp bài
              </button>
              {currentQ.type === 'sort' && (
                <button
                  type="button"
                  onClick={() => { setSortOrder([]); setFeedback(null); setShowProof(false); playSound('click', soundEnabled); }}
                  className="bg-white text-slate-700 font-semibold px-3.5 py-2.5 rounded-xl border border-slate-200 cursor-pointer flex items-center gap-1.5"
                >
                  <RotateCcw className="w-4 h-4" /> Xếp lại
                </button>
              )}
              {laGiaoVien && (
              <button
                type="button"
                onClick={() => setShowProof(p => !p)}
                className="bg-emerald-50 text-emerald-800 font-semibold px-3.5 py-2.5 rounded-xl border border-emerald-200 cursor-pointer flex items-center gap-1.5"
              >
                <Eye className="w-4 h-4" /> {showProof ? 'Ẩn đáp án' : `Xem đáp án & ${currentQ.metric}`}
              </button>
              )}
              <button
                type="button"
                onClick={() => setShowHint(h => !h)}
                className="ml-auto bg-indigo-50 text-indigo-700 font-semibold px-4 py-2.5 rounded-xl border border-indigo-200 cursor-pointer flex items-center gap-1.5"
              >
                <HelpCircle className="w-4 h-4" /> Gợi ý
              </button>
            </div>

            {/* Phản hồi Đúng / Sai / Nhắc chọn đáp án */}
            {feedback && (
              <div
                data-testid="bond-practice-feedback"
                className={`rounded-2xl p-3.5 border text-sm font-semibold flex flex-wrap items-center justify-between gap-2.5 ${
                  feedback.incomplete
                    ? 'bg-amber-50 border-amber-300 text-amber-900'
                    : feedback.ok
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : 'bg-red-50 border-red-200 text-red-800'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  {feedback.ok ? <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" /> : <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />}
                  <span>{feedback.msg}</span>
                </div>
                {laGiaoVien && !feedback.ok && !feedback.incomplete && !showProof && (
                  <button
                    type="button"
                    onClick={() => setShowProof(true)}
                    className="bg-white text-red-700 border border-red-300 px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer shrink-0 hover:bg-red-100"
                  >
                    Hiện đáp án &amp; số liệu {currentQ.metric}
                  </button>
                )}
              </div>
            )}

            {/* Hộp Bẫy hay sai khi trả lời sai */}
            {feedback && !feedback.ok && feedback.showMisconception && currentQ.misconception && (
              <div
                data-testid="bond-misconception"
                className="rounded-2xl p-3.5 bg-amber-50 border-2 border-amber-300 text-sm text-amber-950 flex items-start gap-2.5"
              >
                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <b className="text-amber-800">Bẫy hay sai:</b> {currentQ.misconception}
                </div>
              </div>
            )}

            {/* Gợi ý từng bước */}
            {showHint && (
              <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-3.5 text-sm text-indigo-950">
                <div className="font-bold text-indigo-700 mb-1">Gợi ý từng bước:</div>
                {renderHintSteps(locGoiYChoHocSinh(currentQ, currentQ.stepByStepHint, { laGiaoVien }))}
              </div>
            )}

            {/* BẢNG ĐÁP ÁN & MINH CHỨNG SỐ LIỆU THỰC NGHIỆM */}
            {showProof && canViewPracticeAnswer && (
              <div className="bg-emerald-50/80 border-2 border-emerald-200 rounded-2xl p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs sm:text-sm font-black text-emerald-900">
                    ĐÁP ÁN CHUẨN:{' '}
                    <span className="text-[#1B263B]">
                      {currentQ.type === 'sort'
                        ? currentQ.correctOrder.join('  <  ')
                        : currentQ.type === 'short_answer'
                          ? `${String(currentQ.answer).replace('.', ',')}${currentQ.unit ? ` ${currentQ.unit}` : ''}`
                          : currentQ.type === 'true_false'
                            ? (currentQ.statements || []).map((st) => `${st.id.toUpperCase()}: ${st.isTrue ? 'Đúng' : 'Sai'}`).join(' · ')
                            : `${['A', 'B', 'C', 'D'][correctMcqDisplayIdx >= 0 ? correctMcqDisplayIdx : currentQ.ans]}. ${shuffledMcqOptions[correctMcqDisplayIdx]?.text ?? currentQ.options[currentQ.ans]}`}
                    </span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-lg bg-emerald-600 text-white text-[13px] font-extrabold">
                    Minh chứng: {currentQ.metric}
                  </span>
                </div>

                <div className="overflow-x-auto bg-white rounded-xl border border-emerald-200">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-emerald-100/70 text-emerald-950 text-xs">
                        {currentQ.type === 'sort' && <th className="p-2.5 font-extrabold w-12">Thứ tự</th>}
                        <th className="p-2.5 font-extrabold">Chất / Khái niệm</th>
                        <th className="p-2.5 font-extrabold">M / Thông tin</th>
                        <th className="p-2.5 font-extrabold">Số liệu ({currentQ.metric})</th>
                        <th className="p-2.5 font-extrabold">Bản chất quyết định</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-emerald-100">
                      {getEvidenceRows(currentQ).map(row => (
                        <tr key={`${row.rank}_${row.formula}`} className="hover:bg-emerald-50/40">
                          {currentQ.type === 'sort' && (
                            <td className="p-2.5 font-black text-emerald-700">#{row.rank}</td>
                          )}
                          <td className="p-2.5 font-black text-[#1B263B] text-sm">{row.formula}</td>
                          <td className="p-2.5 font-bold text-slate-600 tabular-nums">{row.M}</td>
                          <td className="p-2.5 font-black text-[#C93C1B] tabular-nums">{row.value}</td>
                          <td className="p-2.5 text-slate-700 font-medium">{row.force}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <p className="text-xs sm:text-sm text-emerald-950 leading-relaxed">
                  <b className="text-emerald-800">Giải thích bản chất:</b> {currentQ.coreExplanation}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}