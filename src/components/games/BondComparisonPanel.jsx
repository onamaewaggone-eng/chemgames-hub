import React, { useState, useMemo } from 'react';
import {
  Flame, Sparkles, Layers, Info, Zap, Check, CheckCircle2,
  AlertTriangle, ArrowRight, RotateCcw, HelpCircle, Lightbulb, Eye, BookOpen,
} from '../Icons';
import { playSound, renderHintSteps, getShuffledOptionsBySeed } from '../../utils/helpers';
import { formatPointsSuffix } from '../../config/features';
import { SearchableQuestionSelect } from '../SharedUI';
import PhaseBreakDiagram from '../shared/PhaseBreakDiagram';
import { PentaneVsNeopentaneSvg } from './IntermolecularTheorySvgs';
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

  // State cho Tab 4: Bài tập phân mức
  const [levelFilter, setLevelFilter] = useState('all'); // 'all' | 'ion' | 'vdw' | 'hbond' | 'mixed'
  const [qIdx, setQIdx] = useState(0);
  const [sortOrder, setSortOrder] = useState([]);
  const [mcqChoice, setMcqChoice] = useState(null);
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

    if (currentQ.type === 'sort') {
      if (sortOrder.length !== currentQ.correctOrder.length) {
        playSound('wrong', soundEnabled);
        setFeedback({
          ok: false,
          incomplete: true,
          msg: `Hãy chọn đủ cả ${currentQ.correctOrder.length} chất vào thứ tự trước khi kiểm tra!`,
        });
        return;
      }
      isCorrect = currentQ.correctOrder.every((val, i) => sortOrder[i] === val);
    } else if (currentQ.type === 'true_false') {
      const statements = currentQ.statements || [];
      const unanswered = statements.some((st) => typeof tfChoices[st.id] !== 'boolean');
      if (unanswered) {
        playSound('wrong', soundEnabled);
        setFeedback({ ok: false, incomplete: true, msg: 'Hãy chọn đủ Đúng hoặc Sai cho cả 4 ý trước khi kiểm tra!' });
        return;
      }
      isCorrect = statements.every((st) => tfChoices[st.id] === st.isTrue);
    } else if (currentQ.type === 'short_answer') {
      const cleaned = shortAnswerInput.trim().replace(/\s+/g, '').replace(/[−–]/g, '-').replace(/,/g, '.');
      const num = cleaned && /^[+-]?(\d+\.?\d*|\.\d+)$/.test(cleaned) ? Number(cleaned) : Number.NaN;
      if (Number.isNaN(num)) {
        playSound('wrong', soundEnabled);
        setFeedback({ ok: false, incomplete: true, msg: 'Hãy nhập một giá trị số hợp lệ trước khi kiểm tra!' });
        return;
      }
      isCorrect = Math.abs(num - Number(currentQ.answer)) < 0.05;
    } else {
      if (mcqChoice === null) {
        playSound('wrong', soundEnabled);
        setFeedback({ ok: false, incomplete: true, msg: 'Hãy chọn 1 đáp án trước khi kiểm tra!' });
        return;
      }
      isCorrect = Boolean(shuffledMcqOptions[mcqChoice]?.isCorrect);
    }

    setShowProof(true);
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
          ? `✓ Đúng — Chính xác! Xem giải thích & bảng số liệu ${currentQ.metric} bên dưới.`
          : `✓ Đúng — Chính xác!${formatPointsSuffix(15)} Xem giải thích & bảng số liệu ${currentQ.metric} bên dưới.`,
      });
    } else {
      playSound('wrong', soundEnabled);
      if (onScore) onScore(0, false, { id: currentQ.id, topic: currentQ.tag || currentQ.metric, title: currentQ.tag });
      setFeedback({
        ok: false,
        showMisconception: Boolean(currentQ.misconception),
        msg: currentQ.type === 'sort'
          ? '✗ Sai — Thứ tự chưa chính xác! Hãy đối chiếu đáp án chuẩn và giải thích chi tiết bên dưới.'
          : '✗ Sai — Chưa đúng! Hãy đối chiếu đáp án đúng và giải thích chi tiết bên dưới.',
      });
    }
  };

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

      {/* TAB 1: NỀN TẢNG CH. 2 → CH. 3 & MINH HỌA 4 LOẠI LIÊN KẾT */}
      {subTab === 'types' && (
        <div className="space-y-4">
          {/* Chìa khóa Chương 2 -> Chương 3 */}
          <div className="bg-white rounded-2xl p-4 border-2 border-indigo-200 shadow-xs space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="px-2.5 py-1 rounded-lg bg-indigo-100 text-indigo-900 text-xs font-black uppercase">
                Chìa khóa Chương 2 → Chương 3: Độ âm điện (χ) &amp; Bán kính nguyên tử
              </span>
              <span className="text-xs sm:text-[13.5px] font-bold text-[#C93C1B]">
                Khi nóng chảy hay sôi chất cộng hóa trị, chỉ thắng lực hút giữa các phân tử, không phá vỡ liên kết cộng hóa trị bên trong phân tử.
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 text-xs">
              <div className="lg:col-span-7 bg-indigo-50/70 border border-indigo-100 rounded-xl p-3 space-y-1.5">
                <div className="font-extrabold text-indigo-950">1. Độ âm điện (χ) — Sức kéo electron (tạo cực δ⁻ / δ⁺):</div>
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
                  Chênh lệch Δχ tạo liên kết ion (Δχ ≥ 1,7), CHT phân cực (0,4 ≤ Δχ &lt; 1,7) và biến H gắn F/O/N thành đầu <b>H(δ⁺) linh động</b>.
                </p>
              </div>

              <div className="lg:col-span-5 bg-amber-50/80 border border-amber-200 rounded-xl p-3 space-y-1">
                <div className="font-extrabold text-amber-950">2. Bán kính nguyên tử — Bẫy Cl (3,16) vs N (3,04):</div>
                <p className="text-slate-700 leading-relaxed">
                  Bán kính càng nhỏ → mật độ điện tích càng tập trung. Dù <b>χ(Cl) &gt; χ(N)</b>, nhưng <b>Cl ở chu kì 3</b> (bán kính lớn) làm điện tích âm bị loãng → <b>không tạo được liên kết Hydrogen</b> như F, O, N (chu kì 2).
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* 1. Liên kết ION */}
            <div className="bg-white rounded-2xl p-4 border-2 border-violet-200 shadow-xs space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="px-2.5 py-1 rounded-lg bg-violet-100 text-violet-900 text-xs font-black">1. LIÊN KẾT ION (Mạng tinh thể)</span>
                <span className="text-[13px] font-bold text-slate-500">Δχ ≥ 1,7 · Kim loại + Phi kim</span>
              </div>
              <svg viewBox="0 0 320 115" className="w-full h-auto bg-violet-50/40 rounded-xl border border-violet-100">
                <circle cx="60" cy="58" r="22" fill="#EDE9FE" stroke="#7C3AED" strokeWidth="2.2" />
                <text x="60" y="63" textAnchor="middle" fontSize="14" fontWeight="900" fill="#5B21B6">Na</text>
                <circle cx="150" cy="58" r="24" fill="#DCFCE7" stroke="#16A34A" strokeWidth="2.2" />
                <text x="150" y="63" textAnchor="middle" fontSize="14" fontWeight="900" fill="#166534">Cl</text>
                <path d="M 78 36 Q 105 12 132 34" fill="none" stroke="#E84A27" strokeWidth="2.5" markerEnd="url(#arr-demo)" />
                <text x="105" y="18" textAnchor="middle" fontSize="10" fontWeight="800" fill="#E84A27">Nhường hẳn 1e</text>
                <text x="195" y="63" textAnchor="middle" fontSize="16" fontWeight="900" fill="#64748B">→</text>
                <g transform="translate(220, 26)">
                  {[[18, 16, 'Na⁺', '#7C3AED'], [56, 16, 'Cl⁻', '#16A34A'], [18, 52, 'Cl⁻', '#16A34A'], [56, 52, 'Na⁺', '#7C3AED']].map(([x, y, lbl, col], idx) => (
                    <g key={idx}>
                      <circle cx={x} cy={y} r="15" fill={col} />
                      <text x={x} y={y + 4} textAnchor="middle" fontSize="10" fontWeight="800" fill="#fff">{lbl}</text>
                    </g>
                  ))}
                </g>
                <defs>
                  <marker id="arr-demo" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#E84A27" />
                  </marker>
                </defs>
              </svg>
              <div className="rounded-xl bg-violet-50/70 border border-violet-100 px-3 py-2 text-[13.5px] text-slate-700 leading-relaxed">
                Nguyên tử Na nhường hẳn 1 electron hóa trị cho Cl tạo ion Na<sup>+</sup> và Cl<sup>−</sup> hút nhau bằng lực hút tĩnh điện tạo mạng tinh thể bền vững.
              </div>
              <p className="text-sm text-slate-700 leading-relaxed">
                <b>Bản chất (Nhường – nhận hẳn electron):</b> Tạo ion trái dấu hút nhau cực chặt trong <b>mạng tinh thể ion</b> (NaCl, CaF<sub>2</sub>, K<sub>2</sub>O, MgO).
                <br /><b>Tính chất:</b> Rắn, cứng nhưng giòn; <b>t°<sub>nc</sub> &amp; t°<sub>s</sub> rất cao</b> (xét |q<sub>1</sub>·q<sub>2</sub>| và bán kính ion, KHÔNG xét M); chỉ dẫn điện khi nóng chảy hoặc tan trong nước.
              </p>
            </div>

            {/* 2. Liên kết CỘNG HÓA TRỊ */}
            <div className="bg-white rounded-2xl p-4 border-2 border-amber-200 shadow-xs space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-900 text-xs font-black">2. LIÊN KẾT CHT (Nội phân tử)</span>
                <span className="text-[13px] font-bold text-slate-500">Δχ &lt; 1,7 · Phi kim + Phi kim</span>
              </div>
              <svg viewBox="0 0 320 115" className="w-full h-auto bg-amber-50/40 rounded-xl border border-amber-100">
                <text x="80" y="20" textAnchor="middle" fontSize="10" fontWeight="800" fill="#166534">Không cực (0 ≤ Δχ &lt; 0,4)</text>
                <circle cx="52" cy="58" r="22" fill="#DCFCE7" fillOpacity="0.65" stroke="#16A34A" strokeWidth="2" />
                <circle cx="108" cy="58" r="22" fill="#DCFCE7" fillOpacity="0.65" stroke="#16A34A" strokeWidth="2" />
                <text x="44" y="62" textAnchor="middle" fontSize="12" fontWeight="800" fill="#166534">Cl</text>
                <text x="116" y="62" textAnchor="middle" fontSize="12" fontWeight="800" fill="#166534">Cl</text>
                <circle cx="80" cy="53" r="3.2" fill="#16A34A" /><circle cx="80" cy="63" r="3.2" fill="#16A34A" />
                <text x="80" y="98" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#64748B">Cặp e nằm chính giữa</text>

                <line x1="160" y1="14" x2="160" y2="104" stroke="#E2E8F0" strokeWidth="1.5" strokeDasharray="4 3" />

                <text x="240" y="20" textAnchor="middle" fontSize="10" fontWeight="800" fill="#B45309">Có cực (0,4 ≤ Δχ &lt; 1,7)</text>
                <circle cx="212" cy="58" r="18" fill="#F1F5F9" stroke="#64748B" strokeWidth="2" />
                <circle cx="268" cy="58" r="24" fill="#DCFCE7" fillOpacity="0.7" stroke="#16A34A" strokeWidth="2" />
                <text x="206" y="62" textAnchor="middle" fontSize="12" fontWeight="800" fill="#334155">H</text>
                <text x="275" y="62" textAnchor="middle" fontSize="12" fontWeight="800" fill="#166534">Cl</text>
                <text x="204" y="34" textAnchor="middle" fontSize="11" fontWeight="800" fill="#2563EB">δ+</text>
                <text x="284" y="29" textAnchor="middle" fontSize="11" fontWeight="800" fill="#DC2626">δ−</text>
                <circle cx="246" cy="53" r="3.2" fill="#E84A27" /><circle cx="246" cy="63" r="3.2" fill="#E84A27" />
                <text x="240" y="98" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#64748B">Cặp e lệch về phía Cl</text>
              </svg>
              <div className="rounded-xl bg-amber-50/70 border border-amber-100 px-3 py-2 text-[13.5px] text-slate-700 leading-relaxed">
                Cặp electron dùng chung nằm giữa hai nguyên tử giống nhau (Cl<sub>2</sub>) hoặc bị kéo lệch về phía nguyên tử có độ âm điện lớn hơn (Cl trong HCl).
              </div>
              <p className="text-sm text-slate-700 leading-relaxed">
                <b>Áp dụng vào đâu?</b> Độ bền LK CHT (<b>E<sub>b</sub></b>) quyết định <b>tính trơ / nhiệt phân hủy</b> (N≡N 945 &gt; Cl–Cl 243 kJ/mol), <b>KHÔNG</b> quyết định t°<sub>s</sub>!
                <br /><b>Chú ý đối xứng:</b> CO<sub>2</sub>, SO<sub>3</sub>, BF<sub>3</sub>, CCl<sub>4</sub> có <b>LK CHT phân cực</b> nhưng cấu trúc đối xứng nên <b>toàn bộ phân tử KHÔNG phân cực</b>.
              </p>
            </div>

            {/* 3. Liên kết HYDROGEN */}
            <div className="bg-white rounded-2xl p-4 border-2 border-sky-200 shadow-xs space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="px-2.5 py-1 rounded-lg bg-sky-100 text-sky-900 text-xs font-black">3. LIÊN KẾT HYDROGEN (Liên phân tử)</span>
                <span className="text-[13px] font-bold text-slate-500">H(δ⁺) gắn F, O, N ··· F, O, N</span>
              </div>
              <svg viewBox="0 0 320 115" className="w-full h-auto bg-sky-50/40 rounded-xl border border-sky-100">
                <line x1="65" y1="62" x2="35" y2="85" stroke="#1B263B" strokeWidth="3" />
                <line x1="65" y1="62" x2="108" y2="62" stroke="#1B263B" strokeWidth="3" />
                <circle cx="65" cy="62" r="15" fill="#FEE2E2" stroke="#DC2626" strokeWidth="2" />
                <text x="65" y="66" textAnchor="middle" fontSize="12" fontWeight="900" fill="#DC2626">O</text>
                <text x="65" y="42" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#DC2626">δ−</text>
                <circle cx="35" cy="85" r="11" fill="#F1F5F9" stroke="#64748B" strokeWidth="1.8" />
                <text x="35" y="89" textAnchor="middle" fontSize="10" fontWeight="800" fill="#334155">H</text>
                <circle cx="108" cy="62" r="11" fill="#F1F5F9" stroke="#64748B" strokeWidth="1.8" />
                <text x="108" y="66" textAnchor="middle" fontSize="10" fontWeight="800" fill="#334155">H</text>
                <text x="108" y="46" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#2563EB">δ+</text>

                <line x1="122" y1="62" x2="188" y2="62" stroke="#DC2626" strokeWidth="4.5" strokeDasharray="5 5" />
                <text x="155" y="48" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#DC2626">LK Hydrogen</text>
                <text x="155" y="82" textAnchor="middle" fontSize="9" fontWeight="700" fill="#B91C1C">Hút tĩnh điện yếu</text>

                <line x1="210" y1="62" x2="245" y2="38" stroke="#1B263B" strokeWidth="3" />
                <line x1="210" y1="62" x2="250" y2="82" stroke="#1B263B" strokeWidth="3" />
                <circle cx="210" cy="62" r="15" fill="#FEE2E2" stroke="#DC2626" strokeWidth="2" />
                <text x="210" y="66" textAnchor="middle" fontSize="12" fontWeight="900" fill="#DC2626">O</text>
                <circle cx="192" cy="57" r="2.6" fill="#DC2626" /><circle cx="192" cy="67" r="2.6" fill="#DC2626" />
                <text x="210" y="42" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#DC2626">δ−</text>
                <circle cx="245" cy="38" r="11" fill="#F1F5F9" stroke="#64748B" strokeWidth="1.8" />
                <text x="245" y="42" textAnchor="middle" fontSize="10" fontWeight="800" fill="#334155">H</text>
                <circle cx="250" cy="82" r="11" fill="#F1F5F9" stroke="#64748B" strokeWidth="1.8" />
                <text x="250" y="86" textAnchor="middle" fontSize="10" fontWeight="800" fill="#334155">H</text>
              </svg>
              <div className="rounded-xl bg-sky-50/70 border border-sky-100 px-3 py-2 text-[13.5px] text-slate-700 leading-relaxed">
                Nét đứt đỏ biểu diễn lực hút tĩnh điện giữa nguyên tử H(δ<sup>+</sup>) của phân tử nước này với cặp electron riêng trên nguyên tử O(δ<sup>−</sup>) của phân tử nước bên cạnh.
              </div>
              <p className="text-sm text-slate-700 leading-relaxed">
                <b>Điều kiện kép:</b> Có <b>H gắn trực tiếp F, O, N</b> (H mang δ<sup>+</sup> linh động) <b>VÀ</b> nguyên tử F, O, N khác còn cặp e tự do.
                <br /><b className="text-red-700">Cảnh báo bẫy:</b> CH<sub>3</sub>F, CH<sub>3</sub>OCH<sub>3</sub>, CH<sub>3</sub>CHO có F/O nhưng H chỉ gắn với C → <b>KHÔNG tự tạo LK Hydrogen!</b>
              </p>
            </div>

            {/* 4. Tương tác VAN DER WAALS */}
            <div className="bg-white rounded-2xl p-4 border-2 border-slate-200 shadow-xs space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="px-2.5 py-1 rounded-lg bg-slate-200 text-slate-900 text-xs font-black">4. TƯƠNG TÁC VAN DER WAALS (vdW)</span>
                <span className="text-[13px] font-bold text-slate-500">Mọi phân tử · M, số e &amp; tiếp xúc</span>
              </div>
              <svg viewBox="0 0 320 115" className="w-full h-auto bg-slate-50 rounded-xl border border-slate-200">
                <ellipse cx="82" cy="58" rx="46" ry="26" fill="#E0E7FF" stroke="#6366F1" strokeWidth="2" />
                <text x="58" y="63" textAnchor="middle" fontSize="12" fontWeight="900" fill="#2563EB">δ+</text>
                <text x="106" y="63" textAnchor="middle" fontSize="12" fontWeight="900" fill="#DC2626">δ−</text>
                <text x="82" y="100" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#475569">Lưỡng cực tạm thời</text>

                <line x1="132" y1="58" x2="188" y2="58" stroke="#2563EB" strokeWidth="2" strokeDasharray="3 4" />
                <text x="160" y="46" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#2563EB">Lực vdW</text>

                <ellipse cx="238" cy="58" rx="46" ry="26" fill="#E0E7FF" stroke="#6366F1" strokeWidth="2" />
                <text x="214" y="63" textAnchor="middle" fontSize="12" fontWeight="900" fill="#2563EB">δ+</text>
                <text x="262" y="63" textAnchor="middle" fontSize="12" fontWeight="900" fill="#DC2626">δ−</text>
                <text x="238" y="100" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#475569">Lưỡng cực cảm ứng</text>
              </svg>
              <div className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-[13.5px] text-slate-700 leading-relaxed">
                Sự chuyển động không ngừng của electron tạo lưỡng cực tạm thời trên phân tử này, cảm ứng sang phân tử lân cận gây lực hút yếu giữa mọi phân tử.
              </div>
              <p className="text-sm text-slate-700 leading-relaxed">
                <b>Gồm 2 thành phần:</b> (1) <b>Lưỡng cực tạm thời/cảm ứng</b> do đám mây e xô lệch (có ở mọi phân tử, tăng mạnh theo <b>M &amp; số e</b>); (2) <b>Lưỡng cực vĩnh viễn</b> (tăng thêm ở <b>phân tử phân cực</b> — chỉ thắng khi M ngang nhau!).
              </p>
            </div>
          </div>

          {/* Tóm tắt rạch ròi: Khi nào dùng Lực nội phân tử vs Liên phân tử vs Độ tan */}
          <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-3 space-y-1 text-sm">
              <div className="font-black text-amber-900 uppercase text-xs">1. Khi hỏi Độ bền / Nhiệt phân hủy</div>
              <p className="text-slate-700 leading-relaxed">
                Xét <b>Liên kết CHT nội phân tử (E<sub>b</sub>)</b>: Bậc liên kết càng lớn, độ dài càng ngắn → càng bền (<b>N<sub>2</sub></b> trơ hơn Cl<sub>2</sub>; <b>HF &gt; HCl &gt; HBr &gt; HI</b>).
              </p>
            </div>
            <div className="bg-sky-50/70 border border-sky-200 rounded-xl p-3 space-y-1">
              <div className="font-black text-sky-900 uppercase">2. Khi hỏi t°s / t°nc chất phân tử</div>
              <p className="text-slate-700 leading-relaxed">
                Chỉ cắt <b>Lực liên phân tử</b>: LK Hydrogen &gt; vdW. Tính phân cực của phân tử chỉ quyết định khi <b>M xấp xỉ nhau</b>; M chênh lớn thì <b>số e áp đảo</b>!
              </p>
            </div>
            <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-3 space-y-1">
              <div className="font-black text-emerald-900 uppercase">3. Khi hỏi Độ tan trong nước</div>
              <p className="text-slate-700 leading-relaxed">
                "Giống nhau hòa tan nhau": Nước phân cực tan tốt <b>chất ion</b>, <b>chất tạo LK H</b> và <b>phân tử phân cực</b> (SO₂ ≫ CO₂; dầu hỏa không tan).
              </p>
            </div>
          </div>

          {/* Thẻ cảnh báo Ngoại lệ & Đối chứng đồng bộ xuyên suốt với Tab 3 "Liên kết Hydrogen" */}
          <div
            data-testid="tab2-hbond-exceptions-card"
            className="bg-rose-50/70 rounded-2xl p-4 border-2 border-rose-200 shadow-xs space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                <span className="px-2.5 py-0.5 rounded-lg bg-rose-100 text-rose-900 text-xs font-black uppercase">
                  Cảnh báo Chống học rập khuôn (Đồng bộ Tab 2 ↔ Tab 3)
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

          {/* Thẻ minh họa trực quan: 4 Kiểu Liên Kết Hydrogen trong Dung Dịch (C₂H₅OH + H₂O & NH₃ + H₂O) */}
          {(() => {
            const activePair =
              SOLUTION_4TYPES_HBOND_DATA.pairs.find((p) => p.id === active4TypeId) ||
              SOLUTION_4TYPES_HBOND_DATA.pairs[0];
            const accIsEthanol = activePair.id === 'best' || activePair.id === 'cc';
            const donIsEthanol = activePair.id === 'aw' || activePair.id === 'cc';
            const strokeDot = '#DC2626'; // LK Hydrogen luôn đỏ đậm
            const tierColor =
              activePair.id === 'best'
                ? '#059669'
                : activePair.id === 'aw'
                ? '#E11D48'
                : '#0284C7';

            return (
              <div
                data-testid="tab2-4types-hbond-card"
                className="bg-indigo-50/70 rounded-2xl p-4 border-2 border-indigo-200 shadow-xs space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="px-2.5 py-0.5 rounded-lg bg-indigo-100 text-indigo-900 text-xs font-black uppercase">
                      Trực quan hóa 4 Kiểu Liên kết Hydrogen trong Dung dịch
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

                {/* Sơ đồ SVG phân tích hiệu ứng đẩy electron, δ⁻/δ⁺ và cản trở không gian */}
                <div className="bg-white rounded-xl p-3 border border-indigo-200 space-y-2">
                  <svg
                    viewBox="0 0 500 132"
                    data-testid={`tab2-4types-svg-${activePair.id}`}
                    className="w-full max-w-2xl mx-auto h-auto"
                  >
                    {/* Bên trái: Nguyên tử O nhận liên kết Hydrogen */}
                    {accIsEthanol ? (
                      <g>
                        <rect x="16" y="54" width="60" height="28" rx="8" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.6" />
                        <text x="46" y="72" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#78350F">C₂H₅–</text>
                        <line x1="78" y1="68" x2="116" y2="68" stroke="#D97706" strokeWidth="2.8" />
                        <polygon points="114,63 124,68 114,73" fill="#D97706" />
                        <text x="99" y="56" textAnchor="middle" fontSize="9" fontWeight="900" fill="#B45309">đẩy e</text>
                        <line x1="142" y1="82" x2="142" y2="108" stroke="#1B263B" strokeWidth="2.4" />
                        <text x="142" y="121" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#334155">H</text>
                      </g>
                    ) : (
                      <g>
                        <line x1="94" y1="46" x2="128" y2="62" stroke="#1B263B" strokeWidth="2.6" />
                        <line x1="94" y1="92" x2="128" y2="74" stroke="#1B263B" strokeWidth="2.6" />
                        <circle cx="84" cy="42" r="11" fill="#F8FAFC" stroke="#64748B" strokeWidth="1.6" />
                        <text x="84" y="46" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#1B263B">H</text>
                        <circle cx="84" cy="96" r="11" fill="#F8FAFC" stroke="#64748B" strokeWidth="1.6" />
                        <text x="84" y="100" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#1B263B">H</text>
                      </g>
                    )}

                    <circle cx="142" cy="68" r="16" fill="#FEE2E2" stroke="#DC2626" strokeWidth="2" />
                    <text x="142" y="73" textAnchor="middle" fontSize="13" fontWeight="900" fill="#991B1B">O</text>
                    <circle cx="163" cy="63" r="2.8" fill="#DC2626" />
                    <circle cx="163" cy="73" r="2.8" fill="#DC2626" />
                    <text x="142" y="43" textAnchor="middle" fontSize="10" fontWeight="900" fill="#DC2626">
                      {activePair.id === 'best'
                        ? 'δ⁻ lớn nhất (O ethanol)'
                        : activePair.id === 'cc'
                        ? 'δ⁻ lớn (O ethanol)'
                        : 'δ⁻ vừa (O nước)'}
                    </text>

                    {/* Cầu Liên kết Hydrogen ··· */}
                    <line
                      x1="172"
                      y1="68"
                      x2="286"
                      y2="68"
                      stroke={strokeDot}
                      strokeWidth="4.5"
                      strokeDasharray="2 7"
                      strokeLinecap="round"
                    />
                    <rect x="115" y="10" width="270" height="20" rx="10" fill="#F8FAFC" stroke={tierColor} strokeWidth="1.4" />
                    <text x="250" y="23.5" textAnchor="middle" fontSize="9.5" fontWeight="900" fill={tierColor}>
                      {activePair.rankTag}: {activePair.formula}
                    </text>
                    {activePair.id === 'cc' && (
                      <text x="229" y="95" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#B45309">
                        cản trở không gian gốc -C₂H₅
                      </text>
                    )}
                    {activePair.id === 'aw' && (
                      <text x="229" y="95" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#BE123C">
                        lực hút tĩnh điện yếu nhất
                      </text>
                    )}

                    {/* Bên phải: Nguyên tử H(δ⁺) linh động cho liên kết Hydrogen */}
                    <circle cx="304" cy="68" r="12.5" fill="#F8FAFC" stroke="#1B263B" strokeWidth="1.8" />
                    <text x="304" y="72.5" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#1B263B">H</text>
                    <text x="304" y="46" textAnchor="middle" fontSize="10" fontWeight="900" fill="#1D4ED8">
                      {activePair.id === 'best'
                        ? 'δ⁺ lớn nhất (H nước)'
                        : activePair.id === 'ww'
                        ? 'δ⁺ lớn (H nước)'
                        : activePair.id === 'cc'
                        ? 'δ⁺ nhỏ (H ethanol)'
                        : 'δ⁺ nhỏ nhất (H ethanol)'}
                    </text>

                    <line x1="317" y1="68" x2="352" y2="68" stroke="#1B263B" strokeWidth="2.8" />
                    <circle cx="368" cy="68" r="16" fill="#FEE2E2" stroke="#DC2626" strokeWidth="2" />
                    <text x="368" y="73" textAnchor="middle" fontSize="13" fontWeight="900" fill="#991B1B">O</text>

                    {donIsEthanol ? (
                      <g>
                        <line x1="424" y1="68" x2="388" y2="68" stroke="#D97706" strokeWidth="2.8" />
                        <polygon points="390,63 381,68 390,73" fill="#D97706" />
                        <text x="406" y="56" textAnchor="middle" fontSize="9" fontWeight="900" fill="#B45309">đẩy e</text>
                        <rect x="426" y="54" width="60" height="28" rx="8" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.6" />
                        <text x="456" y="72" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#78350F">–C₂H₅</text>
                      </g>
                    ) : (
                      <g>
                        <line x1="382" y1="74" x2="418" y2="96" stroke="#1B263B" strokeWidth="2.6" />
                        <circle cx="428" cy="100" r="11" fill="#F8FAFC" stroke="#64748B" strokeWidth="1.6" />
                        <text x="428" y="104" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#1B263B">H</text>
                      </g>
                    )}
                  </svg>

                  <p className="text-xs text-slate-700 font-semibold leading-relaxed">
                    • <b>{activePair.formula}:</b> {activePair.explanation}
                  </p>
                </div>

                <div className="bg-white/90 border border-indigo-200 rounded-xl px-3.5 py-2.5 text-xs text-indigo-950 leading-relaxed">
                  <b>💡 {SOLUTION_4TYPES_HBOND_DATA.ammoniaNote}</b>
                </div>
              </div>
            );
          })()}

          {/* Thẻ minh họa 1: Ảnh hưởng của Tương tác van der Waals (Dãy Halogen F₂ → I₂ & Diện tích tiếp xúc C₅H₁₂) */}
          <div
            data-testid="tab2-vdw-influence-card"
            className="bg-slate-50/90 rounded-2xl p-4 border-2 border-slate-200 shadow-xs space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="px-2.5 py-0.5 rounded-lg bg-slate-200 text-slate-900 text-xs font-black uppercase">
                  Trực quan hóa Tương tác van der Waals
                </span>
                <h4 className="text-sm sm:text-base font-black text-[#1B263B] mt-1">
                  Ảnh hưởng của Khối lượng phân tử / Số electron (F₂ → I₂) &amp; Diện tích tiếp xúc bề mặt (C₅H₁₂)
                </h4>
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 text-xs">
              {VDW_AND_SOLUBILITY_VISUAL_DATA.halogens.map((h) => {
                const st = BOND_COMPARISON_THEME.seriesStyles[h.formula] || { color: '#1B263B' };
                return (
                  <div key={h.formula} className="bg-white rounded-xl p-3 border border-slate-200 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-black text-sm text-[#1B263B]">{h.formula}</span>
                      <span className="text-[13px] font-bold text-slate-500">M = {h.M} · {h.eCount}e</span>
                    </div>
                    <div className="font-extrabold" style={{ color: st.color }}>t°s = {h.bp}</div>
                    <div className="text-[13px] font-semibold text-slate-600">{h.state}</div>
                  </div>
                );
              })}
            </div>

            <div className="bg-white rounded-xl p-3 border border-slate-200 space-y-2">
              <PentaneVsNeopentaneSvg />
              <p className="text-xs text-slate-700 font-semibold leading-relaxed">
                • {VDW_AND_SOLUBILITY_VISUAL_DATA.contactAreaNote}
              </p>
            </div>
          </div>

          {/* Thẻ minh họa 2: Sơ đồ Phân loại 3 nhóm Độ tan trong nước ("Like dissolves like") */}
          <div
            data-testid="tab2-solubility-card"
            className="bg-emerald-50/60 rounded-2xl p-4 border-2 border-emerald-200 shadow-xs space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="px-2.5 py-0.5 rounded-lg bg-emerald-100 text-emerald-900 text-xs font-black uppercase">
                  Sơ đồ Phân loại Độ tan trong nước
                </span>
                <h4 className="text-sm sm:text-base font-black text-[#1B263B] mt-1">
                  Chất phân cực tan tốt trong dung môi phân cực (&quot;Giống nhau thì hòa tan nhau&quot;)
                </h4>
              </div>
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
                      💡 {grp.note}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bẫy trọng tâm Chương 3 KNTT (Click-to-Expand) */}
          <div className="bg-white rounded-2xl p-4 border-2 border-amber-200 shadow-xs space-y-2.5">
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
                <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 text-[13px] font-black uppercase">
                  Trọng tâm bẫy thi Chương 3 KNTT
                </span>
                <h4 className="text-sm font-black text-[#1B263B] mt-1">
                  Ngoại lệ Octet / Duet • Muối Ion toàn phi kim • Bẫy Δχ (HF, NaH) • Liên kết cực vs Phân tử cực
                </h4>
              </div>
              <span className="text-xs font-extrabold text-[#C93C1B] shrink-0">
                {showOctetDeepDive ? 'Thu gọn ▲' : 'Bấm xem chi tiết ▼'}
              </span>
            </button>

            {showOctetDeepDive && (
              <div data-testid="ch3-octet-deep-dive" className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-amber-100 text-xs">
                <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-3 space-y-1">
                  <div className="font-black text-amber-950">1. Quy tắc Duet &amp; 3 nhóm ngoại lệ Octet</div>
                  <p className="text-slate-700 leading-relaxed">
                    • <b>Duet (2e):</b> H, He, Li⁺, Be²⁺ đạt cấu hình bền 1s².<br />
                    • <b>Thiếu octet (&lt; 8e):</b> BeH₂ (4e quanh Be), BH₃ / BF₃ (6e quanh B).<br />
                    • <b>Mở rộng octet (&gt; 8e, từ chu kì 3 trở đi có AO d):</b> PCl₅ (10e quanh P), SF₆ (12e quanh S).<br />
                    • <b>Số electron lẻ:</b> NO (N có 7e lớp ngoài), NO₂.
                  </p>
                </div>

                <div className="bg-violet-50/70 border border-violet-200 rounded-xl p-3 space-y-1">
                  <div className="font-black text-violet-950">2. Muối Ion chỉ gồm Phi kim &amp; Bẫy thang Δχ</div>
                  <p className="text-slate-700 leading-relaxed">
                    • <b>Muối ammonium không chứa kim loại</b> (NH₄Cl, NH₄NO₃, (NH₄)₂SO₄) vẫn là <b>hợp chất ion</b> (tạo bởi cation NH₄⁺ và anion Cl⁻/NO₃⁻/SO₄²⁻; bên trong chứa thêm CHT phân cực và LK cho–nhận N→H⁺).<br />
                    • <b>Ngoại lệ Δχ:</b> HF (Δχ = 1,78 ≥ 1,7) vẫn là <b>CHT phân cực</b>; NaH (Δχ = 1,27 &lt; 1,7) vẫn là <b>hợp chất ion</b> (Na⁺H⁻).
                  </p>
                </div>

                <div className="bg-sky-50/70 border border-sky-200 rounded-xl p-3 space-y-1">
                  <div className="font-black text-sky-950">3. Liên kết phân cực ≠ Phân tử phân cực</div>
                  <p className="text-slate-700 leading-relaxed">
                    • <b>Phân tử đối xứng (triệt tiêu momen):</b> CO₂ (thẳng), CS₂ (thẳng), BF₃ (tam giác phẳng), CCl₄ / CH₄ (tứ diện đều) → <b>KHÔNG phân cực</b> dù chứa LK cực.<br />
                    • <b>Phân tử bất đối xứng:</b> SO₂, H₂O, O₃ (góc), NH₃ (chóp), CH₃Cl / CHCl₃ → <b>phân cực</b>.
                  </p>
                </div>

                <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-3 space-y-1">
                  <div className="font-black text-emerald-950">4. Đếm nhanh cặp e tự do trên nguyên tử trung tâm</div>
                  <p className="text-slate-700 leading-relaxed">
                    • Công thức nhanh: <b>Số cặp e tự do = (Số e hóa trị − Số e góp liên kết) / 2</b>.<br />
                    • <b>0 cặp e tự do:</b> CH₄, CCl₄, CO₂ (trên C), BF₃.<br />
                    • <b>1 cặp e tự do:</b> NH₃ (trên N), SO₂ (trên S).<br />
                    • <b>2 cặp e tự do:</b> H₂O (trên O) • <b>HF (trên F):</b> có 3 cặp e tự do!
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="bg-[#1B263B] text-white rounded-2xl p-4 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-extrabold text-amber-300 uppercase">Thứ tự độ bền tương tác:</span>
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

          {/* KHỐI SO SÁNH: LIÊN KẾT PHÂN CỰC VS PHÂN TỬ PHÂN CỰC + 3 NHÓM NGOẠI LỆ OCTET */}
          <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs space-y-3" data-testid="bond-polarity-octet-card">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-sm sm:text-base font-black text-[#1B263B]">
                Liên kết phân cực vs Phân tử phân cực &amp; 3 nhóm ngoại lệ Octet
              </h4>
              <span className="text-xs font-bold text-[#C93C1B]">
                Có liên kết phân cực chưa chắc cả phân tử đã phân cực!
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-sky-50/70 border border-sky-200 p-3.5 space-y-2">
                <div className="font-black text-[#1B263B]">
                  1. Liên kết phân cực nhưng PHÂN TỬ KHÔNG PHÂN CỰC (đối xứng triệt tiêu)
                </div>
                <svg viewBox="0 0 360 92" className="w-full h-auto bg-white rounded-xl border border-sky-100" role="img" aria-label="Sơ đồ phân tử CO2 thẳng đối xứng triệt tiêu">
                  <circle cx="48" cy="44" r="16" fill="#FEE2E2" stroke="#DC2626" strokeWidth="2" />
                  <text x="48" y="49" textAnchor="middle" fontSize="13" fontWeight="800" fill="#991B1B">O</text>
                  <line x1="65" y1="40" x2="103" y2="40" stroke="#1B263B" strokeWidth="2" />
                  <line x1="65" y1="48" x2="103" y2="48" stroke="#1B263B" strokeWidth="2" />
                  <circle cx="120" cy="44" r="16" fill="#F1F5F9" stroke="#1B263B" strokeWidth="2" />
                  <text x="120" y="49" textAnchor="middle" fontSize="13" fontWeight="800" fill="#1B263B">C</text>
                  <line x1="137" y1="40" x2="175" y2="40" stroke="#1B263B" strokeWidth="2" />
                  <line x1="137" y1="48" x2="175" y2="48" stroke="#1B263B" strokeWidth="2" />
                  <circle cx="192" cy="44" r="16" fill="#FEE2E2" stroke="#DC2626" strokeWidth="2" />
                  <text x="192" y="49" textAnchor="middle" fontSize="13" fontWeight="800" fill="#991B1B">O</text>
                  <line x1="108" y1="20" x2="56" y2="20" stroke="#E84A27" strokeWidth="2.2" />
                  <polygon points="50,20 60,15 60,25" fill="#E84A27" />
                  <line x1="132" y1="20" x2="184" y2="20" stroke="#E84A27" strokeWidth="2.2" />
                  <polygon points="190,20 180,15 180,25" fill="#E84A27" />
                  <text x="120" y="80" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0369A1">
                    2 lực kéo ngược chiều bằng nhau → triệt tiêu
                  </text>
                  <rect x="224" y="16" width="124" height="60" rx="10" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1" />
                  <text x="286" y="34" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#1B263B">CO₂ (thẳng)</text>
                  <text x="286" y="50" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#1B263B">BF₃ (tam giác phẳng)</text>
                  <text x="286" y="66" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#1B263B">CCl₄ (tứ diện đều)</text>
                </svg>
                <div className="rounded-xl bg-white border border-sky-200 px-3 py-2 text-[13.5px] text-slate-700 leading-relaxed">
                  Hai mũi tên hút cặp electron dùng chung về phía hai nguyên tử O có độ lớn bằng nhau nhưng ngược chiều nên triệt tiêu nhau. Vì <b>CO<sub>2</sub></b> không phân cực nên tan rất kém trong nước so với <b>SO<sub>2</sub></b> (dạng góc, phân tử phân cực).
                </div>
              </div>

              <div className="rounded-xl bg-amber-50/70 border border-amber-200 p-3.5 space-y-2">
                <div className="font-black text-[#1B263B]">
                  2. 3 nhóm ngoại lệ quy tắc Octet cần nhớ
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

          <PhaseBreakDiagram
            formula={activeMp}
            onSelectFormula={(f) => { setActiveMp(f); playSound('click', soundEnabled); }}
          />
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
              Quy tắc vàng Ion: |q₁ · q₂| càng lớn, bán kính ion r càng nhỏ → t°nc càng cao (KHÔNG xét M)!
            </div>
          </div>

          <div className="space-y-2">
            {MELTING_COMPARE.map(item => {
              const isSel = activeMp === item.formula;
              const style = BOND_COMPARISON_THEME.meltingStyles[item.formula] || { color: '#64748B', barPct: 10 };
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
                    <div className="text-sm font-black tabular-nums" style={{ color: style.color }}>
                      t°nc = {formatTempText(item.mp)} °C <span className="text-xs font-semibold text-slate-400">· t°s = {formatTempText(item.bp)} °C</span>
                    </div>
                  </div>
                  <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{ width: `${style.barPct}%`, backgroundColor: style.color }}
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

          {/* HÌNH MINH HỌA: VÌ SAO TINH THỂ ION CỨNG NHƯNG GIÒN + THANG t°nc HỢP CHẤT ION */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 pt-1" data-testid="ionic-brittle-scale-card">
            <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-2.5">
              <div className="text-xs sm:text-sm font-black text-[#1B263B]">
                Vì sao tinh thể ion cứng nhưng giòn (dễ vỡ khi chịu lực)?
              </div>
              <svg viewBox="0 0 460 154" className="w-full h-auto bg-white rounded-xl border border-slate-200" role="img" aria-label="Minh họa tinh thể ion cứng nhưng giòn khi bị trượt lớp">
                <text x="104" y="20" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#065F46">
                  Trạng thái bình thường
                </text>
                {[
                  { x: 48, y: 52, sign: '+', c: '#E84A27', bg: '#FFF7ED' },
                  { x: 86, y: 52, sign: '−', c: '#2563EB', bg: '#EFF6FF' },
                  { x: 124, y: 52, sign: '+', c: '#E84A27', bg: '#FFF7ED' },
                  { x: 162, y: 52, sign: '−', c: '#2563EB', bg: '#EFF6FF' },
                  { x: 48, y: 90, sign: '−', c: '#2563EB', bg: '#EFF6FF' },
                  { x: 86, y: 90, sign: '+', c: '#E84A27', bg: '#FFF7ED' },
                  { x: 124, y: 90, sign: '−', c: '#2563EB', bg: '#EFF6FF' },
                  { x: 162, y: 90, sign: '+', c: '#E84A27', bg: '#FFF7ED' },
                ].map((ion, i) => (
                  <g key={`n_${i}`}>
                    <circle cx={ion.x} cy={ion.y} r="15" fill={ion.bg} stroke={ion.c} strokeWidth="2" />
                    <text x={ion.x} y={ion.y + 5} textAnchor="middle" fontSize="14" fontWeight="900" fill={ion.c}>
                      {ion.sign}
                    </text>
                  </g>
                ))}
                <text x="104" y="132" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#334155">
                  Ion (+) và (−) xếp xen kẽ, hút nhau chặt
                </text>

                <line x1="196" y1="71" x2="226" y2="71" stroke="#64748B" strokeWidth="2.5" />
                <polygon points="234,71 223,65 223,77" fill="#64748B" />

                <text x="348" y="20" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#B91C1C">
                  Khi bị lực đẩy trượt 1 nấc
                </text>
                <line x1="244" y1="52" x2="274" y2="52" stroke="#DC2626" strokeWidth="3" />
                <polygon points="282,52 271,46 271,58" fill="#DC2626" />
                <text x="262" y="39" textAnchor="middle" fontSize="10" fontWeight="800" fill="#DC2626">Lực đẩy</text>

                {[
                  { x: 306, y: 52, sign: '+', c: '#E84A27', bg: '#FFF7ED' },
                  { x: 344, y: 52, sign: '−', c: '#2563EB', bg: '#EFF6FF' },
                  { x: 382, y: 52, sign: '+', c: '#E84A27', bg: '#FFF7ED' },
                  { x: 420, y: 52, sign: '−', c: '#2563EB', bg: '#EFF6FF' },
                ].map((ion, i) => (
                  <g key={`t_${i}`}>
                    <circle cx={ion.x} cy={ion.y} r="15" fill={ion.bg} stroke={ion.c} strokeWidth="2" />
                    <text x={ion.x} y={ion.y + 5} textAnchor="middle" fontSize="14" fontWeight="900" fill={ion.c}>
                      {ion.sign}
                    </text>
                  </g>
                ))}

                <line x1="306" y1="70" x2="306" y2="82" stroke="#DC2626" strokeWidth="2" strokeDasharray="2 2" />
                <line x1="344" y1="70" x2="344" y2="82" stroke="#DC2626" strokeWidth="2" strokeDasharray="2 2" />
                <line x1="382" y1="70" x2="382" y2="82" stroke="#DC2626" strokeWidth="2" strokeDasharray="2 2" />
                <text x="344" y="79" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#DC2626">⚡ ĐẨY NHAU ⚡</text>

                {[
                  { x: 268, y: 100, sign: '−', c: '#2563EB', bg: '#EFF6FF' },
                  { x: 306, y: 100, sign: '+', c: '#E84A27', bg: '#FFF7ED' },
                  { x: 344, y: 100, sign: '−', c: '#2563EB', bg: '#EFF6FF' },
                  { x: 382, y: 100, sign: '+', c: '#E84A27', bg: '#FFF7ED' },
                ].map((ion, i) => (
                  <g key={`b_${i}`}>
                    <circle cx={ion.x} cy={ion.y} r="15" fill={ion.bg} stroke={ion.c} strokeWidth="2" />
                    <text x={ion.x} y={ion.y + 5} textAnchor="middle" fontSize="14" fontWeight="900" fill={ion.c}>
                      {ion.sign}
                    </text>
                  </g>
                ))}
                <text x="348" y="136" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#991B1B">
                  (+) đối diện (+), (−) đối diện (−) → đẩy nhau tách vỡ
                </text>
              </svg>
              <div className="rounded-xl bg-white border border-slate-200 px-3 py-2 text-[13.5px] text-slate-700 leading-relaxed">
                Khi chịu lực tác động làm một lớp ion trượt đi 1 nấc, các ion cùng dấu tiến lại đối diện nhau, đẩy nhau mạnh làm tinh thể ion nứt vỡ ngay lập tức.
              </div>
            </div>

            <div className="lg:col-span-5 rounded-2xl border border-violet-200 bg-violet-50/60 p-4 space-y-2.5 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="text-xs sm:text-sm font-black text-violet-950">
                  Thang nhiệt độ nóng chảy hợp chất ion tiêu biểu
                </div>
                <div className="space-y-1.5 text-xs">
                  {[
                    { name: <>MgO</>, val: '2850 °C', pct: 100, cls: 'bg-[#BE185D]' },
                    { name: <>Na<sub>2</sub>O</>, val: '1132 °C', pct: 48, cls: 'bg-[#C93C1B]' },
                    { name: <>NaF</>, val: '993 °C', pct: 42, cls: 'bg-violet-600' },
                    { name: <>LiF</>, val: '848 °C', pct: 36, cls: 'bg-indigo-600' },
                    { name: <>NaCl</>, val: '801 °C', pct: 33, cls: 'bg-[#1B263B]' },
                  ].map((r, i) => (
                    <div key={i} className="space-y-0.5">
                      <div className="flex justify-between font-bold text-[#1B263B]">
                        <span className="font-mono">{r.name}</span>
                        <span className="tabular-nums text-violet-900">{r.val}</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-white border border-violet-100 overflow-hidden">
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
                {showDetail ? '▴ Thu gọn giải thích chi tiết' : '📖 Xem giải thích & so sánh chi tiết ▾'}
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
                      Bán kính ion giảm từ I⁻ → F⁻ làm khoảng cách 2 tâm ion ngắn lại → hút tĩnh điện chặt hơn (ngược chiều tăng M!).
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

            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 overflow-x-auto">
              <svg viewBox="0 0 600 225" className="w-full min-w-[460px] h-auto">
                <line x1="55" y1={bpToY(0)} x2="570" y2={bpToY(0)} stroke="#94A3B8" strokeWidth="1.2" strokeDasharray="5 4" />
                <text x="48" y={bpToY(0) + 4} textAnchor="end" fontSize="10.5" fontWeight="700" fill="#64748B">0 °C</text>

                <line x1="55" y1="22" x2="55" y2="195" stroke="#CBD5E1" strokeWidth="1.5" />
                <text x="16" y="112" transform="rotate(-90 16 112)" textAnchor="middle" fontSize="11" fontWeight="800" fill="#475569">Nhiệt độ sôi (°C)</text>

                <polyline
                  fill="none"
                  stroke="#1B263B"
                  strokeWidth="3"
                  points={series.items.map((it, i) => `${120 + i * 135},${bpToY(it.bp).toFixed(1)}`).join(' ')}
                />

                {series.items.map((it, i) => {
                  const cx = 120 + i * 135;
                  const cy = bpToY(it.bp);
                  const st = BOND_COMPARISON_THEME.seriesStyles[it.formula] || { color: '#1B263B', highlight: false };
                  return (
                    <g key={it.formula}>
                      <line x1={cx} y1={cy} x2={cx} y2="195" stroke="#E2E8F0" strokeDasharray="3 3" />
                      <circle cx={cx} cy={cy} r={st.highlight ? 9 : 7} fill={st.color} stroke="#FFFFFF" strokeWidth="2.5" />
                      <rect x={cx - 34} y={cy - 28} width="68" height="18" rx="6" fill={st.highlight ? st.color : '#1B263B'} />
                      <text x={cx} y={cy - 15.5} textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#FFFFFF">
                        {formatTempLabel(it.bp)}
                      </text>
                      <text x={cx} y="212" textAnchor="middle" fontSize="13" fontWeight="900" fill="#1B263B">{it.formula}</text>
                    </g>
                  );
                })}
              </svg>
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
              <span><b>Chốt bản chất:</b> {series.takeaway}</span>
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
                  <b>CH₃F, CH₃OCH₃, CH₃CHO</b> có F/O nhưng H gắn vào C ("H chết") → <b>KHÔNG</b> tự tạo LK Hydrogen. Tương tự, 5 H gắn vào C trong C₂H₅OH cũng không tạo LK H.
                </p>
              </div>
              <div className="bg-amber-50/80 border border-amber-200 rounded-xl p-3 text-xs space-y-1">
                <div className="font-black text-amber-900">Bẫy 2: Phân cực vs Không cực (CCl₄ &gt; CHCl₃ nhưng CH₃F &gt; C₂H₆)</div>
                <p className="text-slate-700 leading-relaxed">
                  CCl₄ có LK C–Cl phân cực nhưng <b>tứ diện đối xứng → phân tử không cực</b>. Khi <b>M chênh lớn</b>, đám mây <b>74e</b> của CCl₄ (76,8 °C) áp đảo <b>58e</b> của CHCl₃ (61,2 °C). Chỉ khi <b>M ngang nhau</b> (18e) thì phân tử phân cực CH₃F (−78,3 °C) mới thắng C₂H₆ (−89 °C).
                </p>
              </div>
              <div className="bg-sky-50/80 border border-sky-200 rounded-xl p-3 text-xs space-y-1">
                <div className="font-black text-sky-900">Bẫy 3: Ngoại lệ đầu nhóm VA, VIA, VIIA (nhóm IVA thì KHÔNG!)</div>
                <p className="text-slate-700 leading-relaxed">
                  <b>NH₃, H₂O, HF</b> vọt lên cao nhờ LK H (Bước 1); các chất dưới cùng nhóm (H₂S→H₂Te, HCl→HI, PH₃→SbH₃) tăng dần theo M (Bước 3). Riêng <b>nhóm IVA</b> (CH₄→SnH₄) không có LK H nên tăng đều từ đầu đến cuối.
                </p>
              </div>
              <div className="bg-purple-50/80 border border-purple-200 rounded-xl p-3 text-xs space-y-1">
                <div className="font-black text-purple-900">Bẫy 4: Đảo thứ tự ở t°nc của dãy HX &amp; nhầm E<sub>b</sub> với t°s</div>
                <p className="text-slate-700 leading-relaxed">
                  <b>t°s:</b> HCl &lt; HBr &lt; HI &lt; <b>HF (+19,5 °C)</b>. Nhưng <b>t°nc:</b> HCl (−114,8) &lt; HBr (−88,5) &lt; HF (−83,1) &lt; <b>HI (−50,8 °C)</b>! Còn độ bền liên kết <b>E<sub>b</sub></b> tăng ngược lại: HI &lt; HBr &lt; HCl &lt; HF.
                </p>
              </div>
              <div className="md:col-span-2 bg-rose-50/80 border border-rose-200 rounded-xl p-3 text-xs space-y-1" data-testid="boiling-hbond-exceptions-note">
                <div className="font-black text-rose-900">
                  Bẫy 5 (Đồng bộ Tab 3): Có Liên kết Hydrogen KHÔNG mặc định là chất lỏng ở 25 °C · Hệ Dimer vs Nội phân tử
                </div>
                <p className="text-slate-700 leading-relaxed">
                  • <b>NH₃ (−33,3 °C) &amp; HF (+19,5 °C):</b> Đều có LK Hydrogen làm t°s cao vọt so với chất cùng nhóm, nhưng ở <b>25 °C vẫn là CHẤT KHÍ</b> (NH₃ chỉ có 1 cặp e riêng trên N → tối đa 2 LK H; HF chỉ có 1 H linh động → mạch zig-zag).<br />
                  • <b>CH₃COOH (+118,0 °C) vs o-Nitrophenol (+216 °C):</b> CH₃COOH tạo <b>dimer vòng đôi</b> liên phân tử nên sôi cao hơn cả H₂O; còn o-nitrophenol tạo <b>LK H nội phân tử</b> vòng 6 cạnh nên sôi thấp hơn và ít tan hơn p-nitrophenol (+279 °C). Ngược lại <b>Br₂ (lỏng, +59,2 °C) &amp; I₂ (rắn, +184,3 °C)</b> không có LK H nhưng M rất lớn nên lực vdW mạnh.
                </p>
              </div>
            </div>
          </div>

          <PhaseBreakDiagram
            formula={activeMp}
            onSelectFormula={(f) => { setActiveMp(f); playSound('click', soundEnabled); }}
          />
        </div>
      )}

      {/* Nút chuyển nhanh sang Bài tập ở cuối 3 tab Lý thuyết */}
      {subTab !== 'practice' && (
        <div className="bg-gradient-to-r from-[#1B263B] to-slate-800 text-white rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 shadow-xs">
          <div className="space-y-0.5">
            <div className="text-xs font-extrabold text-amber-300 uppercase">Học xong lý thuyết rồi?</div>
            <div className="text-sm font-bold text-slate-100">
              Vào làm {PRACTICE_QUESTIONS.length} bài tập phân 4 mức (Ion → CHT/Phân cực/vdW → LK Hydrogen → Hỗn hợp &amp; Bẫy thi) kèm bảng số liệu minh chứng — đồng hồ sẽ bắt đầu bấm giờ!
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
                  return (
                    <div
                      key={st.id}
                      className={`rounded-2xl border p-3.5 space-y-2 ${
                        isSubmittedFinal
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
                      {(isSubmittedFinal || showProof) && st.explain && (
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
              <div className="flex flex-wrap items-center gap-3 bg-slate-50 border border-slate-200 rounded-2xl p-4">
                <label className="text-xs sm:text-sm font-bold text-[#1B263B]">Nhập đáp số:</label>
                <input
                  type="text"
                  inputMode="decimal"
                  value={shortAnswerInput}
                  onChange={(e) => {
                    setShortAnswerInput(e.target.value);
                    setFeedback(null);
                  }}
                  placeholder="Nhập số..."
                  className="w-36 h-11 px-3 rounded-xl border-2 border-slate-300 focus:border-[#C93C1B] bg-white text-base font-bold font-mono text-[#1B263B] outline-none"
                />
                {currentQ.unit && (
                  <span className="text-sm font-bold text-slate-600">{currentQ.unit}</span>
                )}
              </div>
            )}

            {/* DẠNG TRẮC NGHIỆM */}
            {currentQ.type === 'mcq' && (
              <div className="grid grid-cols-1 gap-2.5">
                {shuffledMcqOptions.map((opt, idx) => {
                  const isSel = mcqChoice === idx;
                  const isSubmittedFinal = Boolean(feedback && !feedback.incomplete);
                  const isRightOpt = opt.isCorrect;
                  const letter = ['A', 'B', 'C', 'D'][idx];
                  let optCls = isSel
                    ? 'bg-orange-50 border-[#C93C1B] text-[#1B263B]'
                    : 'bg-white border-slate-200 hover:border-slate-300 text-slate-700';
                  let badgeCls = isSel ? 'bg-[#C93C1B] text-white' : 'bg-slate-100 text-slate-600';
                  if (isSubmittedFinal) {
                    optCls = isRightOpt
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                      : isSel
                        ? 'bg-red-50 border-red-400 text-red-900'
                        : 'bg-slate-50 border-slate-200 text-slate-500';
                    badgeCls = isRightOpt
                      ? 'bg-emerald-600 text-white'
                      : isSel
                        ? 'bg-red-600 text-white'
                        : 'bg-slate-200 text-slate-600';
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
                onClick={handleCheckPractice}
                className="bg-[#C93C1B] text-white font-bold px-5 py-2.5 rounded-xl cursor-pointer flex items-center gap-2"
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
              <button
                type="button"
                onClick={() => setShowProof(p => !p)}
                className="bg-emerald-50 text-emerald-800 font-semibold px-3.5 py-2.5 rounded-xl border border-emerald-200 cursor-pointer flex items-center gap-1.5"
              >
                <Eye className="w-4 h-4" /> {showProof ? 'Ẩn đáp án' : `Xem đáp án & ${currentQ.metric}`}
              </button>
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
                {!feedback.ok && !feedback.incomplete && !showProof && (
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
                {renderHintSteps(currentQ.stepByStepHint)}
              </div>
            )}

            {/* BẢNG ĐÁP ÁN & MINH CHỨNG SỐ LIỆU THỰC NGHIỆM */}
            {showProof && (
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