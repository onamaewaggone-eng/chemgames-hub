import React, { useState, useEffect, useMemo } from 'react';
import { ArrowRight, BookOpen, Info } from '../Icons';
import { TeacherPanel, EmptyFilterState, GameHUD, QuickGuideCard } from '../SharedUI';
import CurriculumFilterBar, { useCurriculumFilter } from '../CurriculumFilterBar';
import QuickCustomQuestionBar from '../shared/QuickCustomQuestionBar';
import IRSpectrumLabPanel from './IRSpectrumLabPanel';
import { playSound, useGameTimer, getChapterLabel, getShuffledOptionsBySeed } from '../../utils/helpers';

/* ---------- GAME 16: ĐỌC PHỔ IR (LƯỠI – KIẾM – RĂNG) & PHỔ IR – MS ---------- */
export default function IRGame({
  items,
  onScore,
  soundEnabled,
  teacherMode,
  isTeacher = false,
  globalStreak,
  onResetFilter,
  gradeFilter = 'all',
  initialTab = 'lab',
  onTheoryViewChange,
}) {
  const [sectionTab, setSectionTab] = useState(initialTab === 'ms' ? 'ms' : 'lab'); // 'lab' | 'ms'
  const [labSubTab, setLabSubTab] = useState('step1');
  const {
    filteredItems,
    resetCurriculumFilter,
    filterProps,
  } = useCurriculumFilter(items || [], { gradeFilter });

  const [idx, setIdx] = useState(0);
  const [hovered, setHovered] = useState(null);
  const [picked, setPicked] = useState(null);
  const [showCheat, setShowCheat] = useState(false);
  const [localScore, setLocalScore] = useState(0);
  const [scoredIds, setScoredIds] = useState(() => new Set());
  const timer = useGameTimer(300);
  const { setRunning: setTimerRunning } = timer;
  const isTheoryTab = sectionTab === 'lab' && labSubTab !== 'step4';

  useEffect(() => {
    setTimerRunning(sectionTab === 'ms');
    onTheoryViewChange?.(isTheoryTab);
    return () => onTheoryViewChange?.(false);
  }, [sectionTab, isTheoryTab, setTimerRunning, onTheoryViewChange]);

  const filterKey = useMemo(() => filteredItems.map((it) => it.id).join('|'), [filteredItems]);
  useEffect(() => { setIdx(0); setPicked(null); setHovered(null); }, [filterKey]);

  const safeIdx = filteredItems.length > 0 ? Math.min(idx, filteredItems.length - 1) : 0;
  const spec = filteredItems[safeIdx];
  const shuffledOptions = useMemo(
    () => (spec ? getShuffledOptionsBySeed(spec.options, spec.id, spec.options?.indexOf(spec.name)) : []),
    [spec],
  );

  const wnToX = (wn) => 50 + ((4000 - wn) / 3600) * 620;
  const tToY = (t) => 25 + ((100 - t) / 100) * 210;
  const pts = [];
  if (spec) {
    for (let wn = 4000; wn >= 400; wn -= 12) {
      let tr = 94 - Math.sin(wn * 0.03) * 1.1;
      spec.peaks.forEach(p => { const d = (wn - p.wn) / p.width; tr -= p.depth * Math.exp(-d * d * 1.4); });
      if (wn < 1000) tr -= Math.abs(Math.sin(wn * 0.07)) * 14;
      tr = Math.max(6, Math.min(96, tr));
      pts.push(`${wn === 4000 ? 'M' : 'L'} ${wnToX(wn).toFixed(1)} ${tToY(tr).toFixed(1)}`);
    }
  }
  const curvePath = pts.join(' ');

  const handlePick = (opt) => {
    if (picked || !spec) return;
    setPicked(opt);
    if (opt === spec.name) {
      playSound('correct', soundEnabled);
      if (!scoredIds.has(spec.id)) {
        setScoredIds(prev => new Set(prev).add(spec.id));
        setLocalScore(s => s + 20);
        onScore(20, true, { id: spec.id, topic: spec.name || `M⁺ = ${spec.ms}`, title: spec.name });
      }
    }
    else { playSound('wrong', soundEnabled); onScore(0, false, { id: spec.id, topic: spec.name || `M⁺ = ${spec.ms}`, title: spec.name }); }
  };

  const jump = (i) => {
    const nextIdx = Math.max(0, Math.min(Number(i) || 0, Math.max(0, filteredItems.length - 1)));
    setIdx(nextIdx); setPicked(null); setHovered(null);
  };

  return (
    <div className="space-y-4">
      {/* Thanh chuyển 2 chế độ nằm TRÊN CÙNG ngay dưới header */}
      <div
        data-testid="ir-main-tabs"
        className="flex flex-wrap items-center gap-2 bg-white border border-slate-200 rounded-2xl p-2 shadow-xs"
      >
        <button
          type="button"
          data-testid="ir-main-tab-lab"
          onClick={() => {
            setSectionTab('lab');
            playSound('click', soundEnabled);
          }}
          className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold border cursor-pointer transition ${
            sectionTab === 'lab'
              ? 'bg-[#1B263B] text-white border-[#1B263B] shadow-xs'
              : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
          }`}
        >
          🎯 Đọc Phổ IR (Lưỡi – Kiếm – Răng)
        </button>
        <button
          type="button"
          data-testid="ir-main-tab-ms"
          onClick={() => {
            setSectionTab('ms');
            playSound('click', soundEnabled);
          }}
          className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold border cursor-pointer transition ${
            sectionTab === 'ms'
              ? 'bg-[#E84A27] text-white border-[#E84A27] shadow-xs'
              : 'bg-orange-50/70 text-[#1B263B] border-orange-200 hover:bg-orange-100/70'
          }`}
        >
          🧪 Luyện Phổ IR &amp; MS (SGK 11–12 · {filteredItems.length})
        </button>
      </div>

      {sectionTab === 'ms' && (
      <GameHUD
        label={
          spec
            ? `Lớp ${spec.grade} • ${getChapterLabel(spec.grade, spec.chapterId)}`
            : 'Phổ IR & MS'
        }
        title={
          filteredItems.length
            ? `Phổ #${safeIdx + 1} / ${filteredItems.length} • M⁺ = ${spec.ms}`
            : '0 phổ'
        }
        subtitle="(Đỉnh ion phân tử MS)"
        timer={timer} score={localScore} streak={globalStreak}
        selector={
          <button onClick={() => setShowCheat(s => !s)} className="bg-white/15 text-white text-xs font-bold px-3.5 py-2 rounded-xl border border-white/20 cursor-pointer flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5" /> {showCheat ? 'Ẩn bảng tra' : 'Bảng tra IR'}
          </button>
        }
      />
      )}

      <QuickCustomQuestionBar
        gameId="ir"
        gameTitle="Phổ IR & MS"
        teacherMode={teacherMode}
        isTeacher={isTeacher}
        onScore={onScore}
        soundEnabled={soundEnabled}
      />

      {sectionTab === 'lab' ? (
        <IRSpectrumLabPanel
          soundEnabled={soundEnabled}
          teacherMode={teacherMode}
          onSubTabChange={setLabSubTab}
          onScore={(pts, ok, meta) => {
            if (ok) setLocalScore((s) => s + pts);
            onScore?.(pts, ok, meta);
          }}
        />
      ) : (
        <>
          <CurriculumFilterBar {...filterProps} />

          {!items || items.length === 0 ? (
            <EmptyFilterState onReset={onResetFilter} />
          ) : !spec ? (
            <EmptyFilterState onReset={resetCurriculumFilter} />
          ) : (
            <>
              <TeacherPanel
                enabled={teacherMode}
                items={filteredItems}
                currentIndex={safeIdx}
                onSelectIndex={jump}
                currentItem={spec}
                studentAnswered={Boolean(picked)}
                closedLabel={Number(spec?.grade) === 11 && !picked ? `Câu ${safeIdx + 1}` : null}
              />

      {showCheat && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs text-amber-950">
          <div><b>–OH (Alcohol):</b> 3200–3600 (tù, rộng)</div>
          <div><b>–OH (Acid):</b> 2500–3300 (rất rộng)</div>
          <div><b>N–H (Amine I):</b> 3300–3500 (mũi đôi)</div>
          <div><b>C–H (Aldehyde):</b> 2720 & 2820 (mũi đôi)</div>
          <div><b>C=O:</b> 1700–1750 (rất mạnh, nhọn)</div>
          <div><b>C–O (Ester/Alc):</b> 1050–1300 (mạnh)</div>
        </div>
      )}

      <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs">
        <div className="w-full overflow-x-auto">
          <svg viewBox="0 0 700 275" className="w-full min-w-[520px] h-auto">
            {[4000, 3500, 3000, 2500, 2000, 1500, 1000, 500].map(wn => (
              <g key={wn}><line x1={wnToX(wn)} y1={25} x2={wnToX(wn)} y2={235} stroke="#E2E8F0" strokeDasharray="3 3" /><text x={wnToX(wn)} y={253} textAnchor="middle" fontSize="11" fill="#64748B">{wn}</text></g>
            ))}
            {[100, 50, 0].map(t => (
              <g key={t}><line x1={50} y1={tToY(t)} x2={670} y2={tToY(t)} stroke="#E2E8F0" /><text x={42} y={tToY(t) + 4} textAnchor="end" fontSize="11" fill="#64748B">{t}%</text></g>
            ))}
            <text x={360} y={271} textAnchor="middle" fontSize="12" fontWeight="700" fill="#1B263B">Số sóng (cm⁻¹)</text>
            <rect x={50} y={25} width={620} height={210} fill="none" stroke="#94A3B8" strokeWidth={1.5} />
            <path d={curvePath} fill="none" stroke="#1B263B" strokeWidth={2.2} strokeLinejoin="round" />
            {spec.peaks.map((p, i) => {
              const px = wnToX(p.wn), py = tToY(Math.max(10, 93 - p.depth)), act = hovered === i;
              return (
                <g key={i} onMouseEnter={() => setHovered(i)} onClick={() => setHovered(i)} className="cursor-pointer">
                  <line x1={px} y1={25} x2={px} y2={py} stroke="#E84A27" strokeWidth={act ? 2 : 1} strokeDasharray="3 3" opacity={act ? 0.9 : 0.45} />
                  <circle cx={px} cy={py} r={act ? 7 : 5} fill="#E84A27" stroke="#fff" strokeWidth={2} />
                  <text x={px} y={Math.min(230, py + 17)} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#E84A27">{p.wn}</text>
                </g>
              );
            })}
          </svg>
        </div>
        <div className="mt-2 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-xs sm:text-sm flex items-center gap-2">
          <Info className="w-4 h-4 text-[#E84A27] shrink-0" />
          {hovered !== null && spec.peaks[hovered]
            ? <span><b>Mũi {spec.peaks[hovered].wn} cm⁻¹ ({spec.peaks[hovered].label}):</b> {spec.peaks[hovered].note}</span>
            : <span className="text-slate-500">Chạm hoặc di chuột vào các chấm đỏ trên phổ để soi số sóng & nhóm chức.</span>}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {shuffledOptions.map((optObj) => {
          const opt = optObj.text;
          const isP = picked === opt, isR = opt === spec.name;
          let cls = 'bg-white border-slate-200 hover:border-[#1B263B] text-[#1B263B]';
          if (picked) cls = isR ? 'bg-emerald-50 border-emerald-500 text-emerald-900' : isP ? 'bg-red-50 border-red-400 text-red-900' : 'bg-white border-slate-200 text-slate-400';
          return <button key={opt} onClick={() => handlePick(opt)} className={`p-4 rounded-2xl border-2 font-bold text-left transition cursor-pointer ${cls}`}>{opt}</button>;
        })}
      </div>

          {picked && (
            <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <p className="text-sm text-slate-700"><b>Giải thích bản chất:</b> {spec.coreExplanation}</p>
              <button onClick={() => jump((safeIdx + 1) % filteredItems.length)} className="bg-[#E84A27] text-white font-bold px-5 py-2.5 rounded-xl shrink-0 cursor-pointer flex items-center gap-1.5">Phổ tiếp <ArrowRight className="w-4 h-4" /></button>
            </div>
          )}
            </>
          )}
        </>
      )}

      <QuickGuideCard steps={[
        'Tab "Đọc Phổ IR (Lưỡi – Kiếm – Răng)": dùng thần chú Tìm Lưỡi → Tìm Kiếm → Đếm Răng, luyện 4 bước suy luận và Chốt Đơn Nhanh.',
        'Tab "Luyện Phổ IR & MS": kết hợp phân tử khối M⁺ (MS) với các mũi IR đặc trưng theo chương trình Lớp 11–12.'
      ]} />
    </div>
  );
}

