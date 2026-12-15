import React, { useState, useEffect, useMemo } from 'react';
import { Check, ArrowRight, Eye, FlaskConical } from '../Icons';
import { TeacherPanel, EmptyFilterState, GameHUD, QuickGuideCard } from '../SharedUI';
import CurriculumFilterBar, { useCurriculumFilter } from '../CurriculumFilterBar';
import QuickCustomQuestionBar from '../shared/QuickCustomQuestionBar';
import HalogenInteractiveLabPanel from './HalogenInteractiveLabPanel';
import { playSound, useGameTimer } from '../../utils/helpers';

/* ---------- GAME 10: PHÒNG LAB NHẬN BIẾT & THUỐC THỬ (LỚP 9–12) ---------- */
function TestTubeSVG({ tube, reacted }) {
  const v = tube.visual;
  const liquidColor = reacted ? v.liquid : '#E2E8F0';
  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 90 150" className="w-20 sm:w-24 h-auto">
        {/* Glass body */}
        <defs>
          <clipPath id={`clip_${tube.substance.replace(/\W/g, '_')}`}>
            <path d="M 24 20 L 24 115 A 21 21 0 0 0 66 115 L 66 20 Z" />
          </clipPath>
        </defs>
        {/* Rim */}
        <rect x="18" y="14" width="54" height="6" rx="3" fill="#CBD5E1" stroke="#64748B" strokeWidth="1.5" />
        {/* Liquid */}
        <g clipPath={`url(#clip_${tube.substance.replace(/\W/g, '_')})`}>
          <rect x="20" y="64" width="50" height="80" fill={liquidColor} opacity={reacted ? 0.92 : 0.45} />
          {/* Silver mirror effect */}
          {reacted && v.mirror && (
            <>
              <rect x="24" y="64" width="6" height="65" fill="#94A3B8" opacity="0.85" />
              <rect x="60" y="64" width="6" height="65" fill="#94A3B8" opacity="0.85" />
              <ellipse cx="45" cy="122" rx="18" ry="12" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="2" />
            </>
          )}
          {/* Precipitate layer */}
          {reacted && v.precip && (
            <path d="M 22 112 Q 45 106 68 112 L 68 140 L 22 140 Z" fill={v.precip} stroke="#94A3B8" strokeWidth="1" />
          )}
          {/* Gas bubbles */}
          {reacted && v.gas && (
            <g fill="#FFFFFF" stroke="#0284C7" strokeWidth="1">
              <circle cx="38" cy="102" r="3.5" />
              <circle cx="51" cy="90" r="4" />
              <circle cx="42" cy="76" r="3" />
              <circle cx="53" cy="52" r="2.8" />
              <circle cx="40" cy="40" r="2.5" />
            </g>
          )}
        </g>
        {/* Tube outline */}
        <path d="M 24 20 L 24 115 A 21 21 0 0 0 66 115 L 66 20" fill="none" stroke="#475569" strokeWidth="2.5" strokeLinecap="round" />
        {/* Shine highlight */}
        <line x1="30" y1="30" x2="30" y2="108" stroke="#FFFFFF" strokeWidth="2.5" opacity="0.6" strokeLinecap="round" />
      </svg>
      <div className="mt-1 px-2.5 py-0.5 rounded-lg bg-[#1B263B] text-white text-xs font-extrabold">{tube.substance}</div>
      {reacted && (
        <span className="mt-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300 text-[10px] font-extrabold">
          {v.badge}
        </span>
      )}
    </div>
  );
}

export default function LabGame({
  items,
  onScore,
  soundEnabled,
  teacherMode,
  isTeacher = false,
  globalStreak,
  onResetFilter,
  gradeFilter = 'all',
  initialSectionTab = 'classic',
}) {
  const {
    filteredItems,
    resetCurriculumFilter,
    filterProps,
  } = useCurriculumFilter(items, { gradeFilter });

  const showHalogenCh7Tab = gradeFilter === 'all' || String(gradeFilter) === '10';
  const [sectionTab, setSectionTab] = useState(
    showHalogenCh7Tab ? initialSectionTab : 'classic',
  ); // 'classic' | 'halogen_ch7'

  useEffect(() => {
    if (showHalogenCh7Tab && (initialSectionTab === 'halogen_ch7' || initialSectionTab === 'classic')) {
      setSectionTab(initialSectionTab);
    }
  }, [initialSectionTab, showHalogenCh7Tab]);

  useEffect(() => {
    if (!showHalogenCh7Tab && sectionTab === 'halogen_ch7') {
      setSectionTab('classic');
    }
  }, [showHalogenCh7Tab, sectionTab]);

  const [idx, setIdx] = useState(0);
  const [pickedReagent, setPickedReagent] = useState('');
  const [phenomMap, setPhenomMap] = useState({});
  const [reacted, setReacted] = useState(false);
  const [result, setResult] = useState(null);
  const [localScore, setLocalScore] = useState(0);
  const [scoredIds, setScoredIds] = useState(() => new Set());
  const timer = useGameTimer(300);

  const filterKey = useMemo(() => filteredItems.map((it) => it.id).join('|'), [filteredItems]);
  useEffect(() => {
    setIdx(0); setPickedReagent(''); setPhenomMap({}); setReacted(false); setResult(null);
  }, [filterKey]);

  if (!items || items.length === 0) return <EmptyFilterState onReset={onResetFilter} />;

  const safeIdx = filteredItems.length > 0 ? Math.min(idx, filteredItems.length - 1) : 0;
  const lab = filteredItems[safeIdx];

  const jump = (i) => {
    const nextIdx = Math.max(0, Math.min(Number(i) || 0, Math.max(0, filteredItems.length - 1)));
    setIdx(nextIdx); setPickedReagent(''); setPhenomMap({}); setReacted(false); setResult(null);
  };

  const handleCheck = () => {
    if (!pickedReagent) {
      playSound('wrong', soundEnabled);
      return setResult({ ok: false, msg: 'Bước 1: Hãy chọn 1 thuốc thử phù hợp trước!' });
    }
    if (pickedReagent !== lab.correctReagent) {
      playSound('wrong', soundEnabled); onScore(0, false, { id: lab.id, topic: lab.title, title: lab.title });
      return setResult({ ok: false, msg: `Thuốc thử "${pickedReagent}" chưa phân biệt rõ ràng các ống nghiệm này. Hãy chọn thuốc thử khác!` });
    }
    const allChosen = lab.tubes.every(t => phenomMap[t.substance]);
    if (!allChosen) {
      playSound('wrong', soundEnabled);
      return setResult({ ok: false, msg: 'Bước 2: Bạn đã chọn đúng thuốc thử! Hãy ghép đủ hiện tượng cho tất cả các ống nghiệm.' });
    }
    setReacted(true);
    const allRight = lab.tubes.every(t => phenomMap[t.substance] === t.correctPhenom);
    if (allRight) {
      playSound('correct', soundEnabled);
      const alreadyScored = scoredIds.has(lab.id);
      if (!alreadyScored) {
        setScoredIds(prev => new Set(prev).add(lab.id));
        setLocalScore(s => s + 20);
        onScore(20, true, { id: lab.id, topic: lab.title, title: lab.title });
      }
      setResult({
        ok: true,
        msg: `Thí nghiệm thành công rực rỡ! Dùng "${lab.correctReagent}" phân biệt hoàn toàn chính xác.${alreadyScored ? ' (Đã ghi nhận điểm bài này)' : ' (+20 điểm)'}`,
      });
    } else {
      playSound('wrong', soundEnabled); onScore(0, false, { id: lab.id, topic: lab.title, title: lab.title });
      setResult({ ok: false, msg: 'Đúng thuốc thử nhưng có ống nghiệm ghép sai hiện tượng — quan sát hình ảnh phản ứng trên ống nghiệm và sửa lại!' });
    }
  };

  const showSample = () => {
    setPickedReagent(lab.correctReagent);
    const m = {};
    lab.tubes.forEach(t => { m[t.substance] = t.correctPhenom; });
    setPhenomMap(m);
    setReacted(true);
    setResult({ ok: true, msg: `Mô phỏng mẫu: Nhỏ "${lab.correctReagent}" vào các ống nghiệm.` });
    playSound('snap', soundEnabled);
  };

  const awardHalogenPoints = (meta, points) => {
    if (!meta?.id) return;
    if (!scoredIds.has(meta.id)) {
      setScoredIds((prev) => new Set(prev).add(meta.id));
      setLocalScore((s) => s + points);
      onScore?.(points, true, { id: meta.id, topic: meta.topicName || meta.title, title: meta.title });
    }
  };

  return (
    <div className="space-y-4">
      <GameHUD
        label={
          sectionTab === 'halogen_ch7'
            ? 'Hóa học 10 KNTT · Chương 7 • Nhóm Halogen & Hydrogen Halide'
            : lab
              ? `Phòng Lab Nhận biết • Lớp ${lab.grade}`
              : 'Phòng Lab Nhận biết'
        }
        title={
          sectionTab === 'halogen_ch7'
            ? 'Mô phỏng & Bẫy Nhóm Halogen (3 Trạm)'
            : filteredItems.length
              ? `Thí nghiệm #${safeIdx + 1} / ${filteredItems.length}`
              : '0 thí nghiệm'
        }
        subtitle={
          sectionTab === 'halogen_ch7'
            ? 'Đẩy Halogen · AgNO₃ · NaX + H₂SO₄ đặc · Vi mô H–X'
            : lab
              ? lab.title
              : 'Chọn bài học'
        }
        timer={timer} score={localScore} streak={globalStreak}
        selector={
          <div className="flex flex-wrap items-center gap-1.5">
            {showHalogenCh7Tab && (
              <>
                <button
                  type="button"
                  data-testid="lab-tab-classic"
                  onClick={() => { setSectionTab('classic'); playSound('click', soundEnabled); }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer flex items-center gap-1.5 transition ${
                    sectionTab === 'classic'
                      ? 'bg-[#E84A27] text-white'
                      : 'bg-white/15 text-slate-200 hover:bg-white/25'
                  }`}
                >
                  <FlaskConical className="w-3.5 h-3.5" /> Ống nghiệm nhận biết ({filteredItems.length})
                </button>
                <button
                  type="button"
                  data-testid="lab-tab-halogen-ch7"
                  onClick={() => { setSectionTab('halogen_ch7'); playSound('click', soundEnabled); }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer flex items-center gap-1.5 transition ${
                    sectionTab === 'halogen_ch7'
                      ? 'bg-amber-400 text-[#1B263B]'
                      : 'bg-white/15 text-slate-200 hover:bg-white/25'
                  }`}
                >
                  🧪 Mô phỏng &amp; Bẫy Halogen (Ch. 7)
                </button>
              </>
            )}
            {sectionTab === 'classic' && filteredItems.length > 0 && (
              <button
                type="button"
                onClick={() => jump((safeIdx + 1) % filteredItems.length)}
                className="bg-[#E84A27] text-white text-xs font-bold px-3.5 py-1.5 rounded-xl cursor-pointer flex items-center gap-1"
              >
                Bài tiếp <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        }
      />

      {sectionTab === 'halogen_ch7' && showHalogenCh7Tab ? (
        <HalogenInteractiveLabPanel
          soundEnabled={soundEnabled}
          onAwardPoints={awardHalogenPoints}
        />
      ) : (
        <>
          <CurriculumFilterBar {...filterProps} />

      <QuickCustomQuestionBar
        gameId="lab"
        gameTitle="Lab Nhận biết & Thuốc thử"
        teacherMode={teacherMode}
        isTeacher={isTeacher}
        onScore={onScore}
        soundEnabled={soundEnabled}
      />

      {!lab ? (
        <EmptyFilterState onReset={resetCurriculumFilter} />
      ) : (
        <>
          <TeacherPanel enabled={teacherMode} items={filteredItems} currentIndex={safeIdx} onSelectIndex={jump} currentItem={lab} />

          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base sm:text-lg font-extrabold text-[#1B263B]">{lab.prompt}</h3>
          <button onClick={showSample} className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold px-3 py-1.5 rounded-xl cursor-pointer flex items-center gap-1">
            <Eye className="w-3.5 h-3.5" /> Mô phỏng mẫu
          </button>
        </div>

        {/* Bước 1: Chọn lọ thuốc thử */}
        <div className="space-y-2">
          <div className="text-xs font-extrabold uppercase text-slate-500">Bước 1: Chọn thuốc thử tối ưu</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {lab.reagents.map(r => (
              <button
                key={r}
                onClick={() => { setPickedReagent(r); setResult(null); playSound('click', soundEnabled); }}
                className={`p-3 rounded-xl border-2 text-xs sm:text-sm font-extrabold transition cursor-pointer flex items-center justify-center gap-1.5 text-center ${
                  pickedReagent === r
                    ? 'bg-[#E84A27] text-white border-[#E84A27] shadow-xs'
                    : 'bg-slate-50 hover:bg-white text-[#1B263B] border-slate-200 hover:border-[#1B263B]'
                }`}
              >
                <FlaskConical className="w-4 h-4 shrink-0" />
                <span>{r}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Giá ống nghiệm trực quan + Bước 2 ghép hiện tượng */}
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-4">
          <div className="text-xs font-extrabold uppercase text-slate-500">Bước 2: Ghép hiện tượng đặc trưng cho từng ống nghiệm</div>
          <div className={`grid grid-cols-1 ${lab.tubes.length === 3 ? 'md:grid-cols-3' : 'md:grid-cols-2'} gap-4`}>
            {lab.tubes.map((t, i) => (
              <div key={t.substance} className="bg-white rounded-2xl p-4 border border-slate-200 flex flex-col items-center gap-3 shadow-2xs">
                <div className="text-[11px] font-bold text-slate-400 uppercase">Ống nghiệm #{i + 1}</div>
                <TestTubeSVG tube={t} reacted={reacted} />
                <select
                  value={phenomMap[t.substance] || ''}
                  onChange={(e) => { setPhenomMap(p => ({ ...p, [t.substance]: e.target.value })); setResult(null); }}
                  className={`w-full text-xs font-bold rounded-xl px-3 py-2.5 border-2 outline-none cursor-pointer ${
                    reacted && phenomMap[t.substance] === t.correctPhenom
                      ? 'bg-emerald-50 border-emerald-400 text-emerald-900'
                      : reacted && phenomMap[t.substance] !== t.correctPhenom
                      ? 'bg-red-50 border-red-400 text-red-900'
                      : 'bg-slate-50 border-slate-200 text-slate-800 focus:border-[#E84A27]'
                  }`}
                >
                  <option value="">-- Chọn hiện tượng quan sát --</option>
                  {lab.phenomPool.map(ph => <option key={ph} value={ph}>{ph}</option>)}
                </select>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button onClick={handleCheck} className="bg-[#E84A27] text-white font-bold px-6 py-2.5 rounded-xl cursor-pointer flex items-center gap-2">
            <Check className="w-4 h-4" /> Nhỏ thuốc thử &amp; Kiểm tra
          </button>
          <button onClick={() => { setPickedReagent(''); setPhenomMap({}); setReacted(false); setResult(null); }} className="bg-white border border-slate-200 text-slate-700 font-semibold px-4 py-2.5 rounded-xl cursor-pointer">
            Rửa ống nghiệm
          </button>
        </div>

        {result && (
          <div className={`rounded-2xl p-4 border text-sm space-y-1 ${result.ok ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-red-50 border-red-200 text-red-900'}`}>
            <div className="font-bold">{result.msg}</div>
            {result.ok && <div className="text-xs"><b>Giải thích bản chất:</b> {lab.coreExplanation}</div>}
          </div>
        )}
          </div>
        </>
      )}

      <QuickGuideCard steps={[
        'Bước 1 chọn thuốc thử duy nhất phân biệt được cả 2–3 ống nghiệm, Bước 2 chọn hiện tượng tương ứng bên dưới từng ống nghiệm.',
        'Bấm "Nhỏ thuốc thử & Kiểm tra" để quan sát trực quan màu dung dịch, kết tủa, bọt khí hoặc gương bạc xuất hiện ngay trên ống nghiệm.',
        'Mẹo Chương 7 Halogen: nhớ AgF tan — AgCl trắng — AgBr vàng nhạt — AgI vàng đậm; dùng nước Cl₂ + Hexane (tầng nâu đỏ Br₂ vs tầng tím I₂) khi không có AgNO₃, và Cl₂ khô không tẩy giấy khô.'
      ]} />
        </>
      )}
    </div>
  );
}

