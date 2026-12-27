import React, { useState, useEffect, useMemo } from 'react';
import { Check, ArrowRight, Eye, FlaskConical, BookOpen, Zap } from '../Icons';
import { TeacherPanel, EmptyFilterState, GameHUD, QuickGuideCard } from '../SharedUI';
import CurriculumFilterBar, { useCurriculumFilter } from '../CurriculumFilterBar';
import QuickCustomQuestionBar from '../shared/QuickCustomQuestionBar';
import HalogenInteractiveLabPanel from './HalogenInteractiveLabPanel';
import HalogenTheoryFourStep from './HalogenTheoryFourStep';
import { HalogenStepsPanel, HalogenTrapsPanel } from './HalogenGuidedAndTrapsPanel';
import HalogenPracticePanel from './HalogenPracticePanel';
import { DATA_HALOGEN_PRACTICE } from '../../data/halogenPracticeData';
import { playSound, useGameTimer, getChapterLabel } from '../../utils/helpers';
import { useIsStudentView } from '../../utils/worksheetContext';
import { useStudentTheoryState, renderStudentTheoryDrawer, StudentStickyActionBar, formatShortChapterLabel } from '../shared/StudentMinimalUI';
import { FEATURES, formatPointsSuffix, formatAlreadyScoredNote } from '../../config/features';
import ChemText from '../shared/ChemText';
import { Button, FeedbackBanner } from '../shared/UiKit';

/* ---------- GAME 10: PHÒNG LAB NHẬN BIẾT & THUỐC THỬ (LỚP 9–12) ---------- */
function TestTubeSVG({ tube, reacted }) {
  const v = tube.visual;
  const liquidColor = reacted ? v.liquid : '#E2E8F0';
  const safeId = tube.substance.replace(/\W/g, '_');
  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 100 172" className="w-24 sm:w-28 h-auto" role="img" aria-label={`Ống nghiệm ${tube.substance}`}>
        <defs>
          <clipPath id={`clip_${safeId}`}>
            <path d="M 27 36 L 27 132 A 23 23 0 0 0 73 132 L 73 36 Z" />
          </clipPath>
          <linearGradient id={`glass_${safeId}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.68" />
            <stop offset="28%" stopColor="#FFFFFF" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#CBD5E1" stopOpacity="0.22" />
          </linearGradient>
        </defs>

        {/* Pipet nhỏ giọt thuốc thử phía trên khi đã thực hiện phản ứng */}
        {reacted && (
          <g>
            <path d="M 45 4 L 55 4 L 52 22 L 48 22 Z" fill="#E2E8F0" stroke="#64748B" strokeWidth="1.3" />
            <circle cx="50" cy="29" r="3" fill="#38BDF8" />
          </g>
        )}

        {/* Chất lỏng, tráng bạc, kết tủa hạt lắng đáy & bọt khí */}
        <g clipPath={`url(#clip_${safeId})`}>
          <path
            d="M 25 82 Q 50 88 75 82 L 75 160 L 25 160 Z"
            fill={liquidColor}
            opacity={reacted ? 0.9 : 0.45}
          />
          {reacted && v.mirror && (
            <>
              <rect x="27" y="82" width="6" height="72" fill="#94A3B8" opacity="0.88" />
              <rect x="67" y="82" width="6" height="72" fill="#94A3B8" opacity="0.88" />
              <ellipse cx="50" cy="138" rx="19" ry="12" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="2" />
            </>
          )}
          {reacted && v.precip && (
            <>
              <path d="M 25 128 Q 50 121 75 128 L 75 160 L 25 160 Z" fill={v.precip} stroke="#94A3B8" strokeWidth="1.2" />
              <circle cx="40" cy="137" r="2.6" fill="#94A3B8" opacity="0.38" />
              <circle cx="56" cy="141" r="2.8" fill="#94A3B8" opacity="0.38" />
              <circle cx="48" cy="133" r="2.1" fill="#94A3B8" opacity="0.32" />
            </>
          )}
          {reacted && v.gas && (
            <g fill="#FFFFFF" stroke="#0284C7" strokeWidth="1.1">
              <circle cx="42" cy="118" r="3.6" />
              <circle cx="57" cy="106" r="4" />
              <circle cx="46" cy="93" r="3.2" />
              <circle cx="58" cy="70" r="2.8" />
              <circle cx="44" cy="56" r="2.5" />
            </g>
          )}
        </g>

        {/* Thân ống nghiệm thủy tinh có vành miệng loe nhẹ + ánh phản chiếu */}
        <path
          d="M 21 34 Q 25 34 27 39 L 27 132 A 23 23 0 0 0 73 132 L 73 39 Q 75 34 79 34"
          fill={`url(#glass_${safeId})`}
          stroke="#475569"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <ellipse cx="50" cy="34" rx="29" ry="3.6" fill="#F8FAFC" stroke="#475569" strokeWidth="1.6" />
        <line x1="34" y1="45" x2="34" y2="128" stroke="#FFFFFF" strokeWidth="3" opacity="0.65" strokeLinecap="round" />
      </svg>
      <div className="mt-1 px-3 py-0.5 rounded-lg bg-[#1B263B] text-white text-xs sm:text-sm font-extrabold">{tube.substance}</div>
      {reacted && (
        <span className="mt-1 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300 text-xs font-extrabold">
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
  onTheoryViewChange,
}) {
  const isStudentView = useIsStudentView();
  const studentTheoryState = useStudentTheoryState();
  const {
    filteredItems,
    resetCurriculumFilter,
    filterProps,
  } = useCurriculumFilter(items, { gradeFilter });

  const showHalogenCh7Tab = gradeFilter === 'all' || String(gradeFilter) === '10';
  const [sectionTab, setSectionTab] = useState(
    showHalogenCh7Tab ? initialSectionTab : 'classic',
  ); // 'classic' | 'halogen_theory' | 'halogen_steps' | 'halogen_traps' | 'halogen_practice' | 'halogen_ch7'

  useEffect(() => {
    if (
      showHalogenCh7Tab &&
      ['halogen_ch7', 'classic', 'halogen_practice', 'halogen_theory', 'halogen_steps', 'halogen_traps'].includes(initialSectionTab)
    ) {
      setSectionTab(initialSectionTab);
    }
  }, [initialSectionTab, showHalogenCh7Tab]);

  useEffect(() => {
    if (!showHalogenCh7Tab && sectionTab !== 'classic') {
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
  const { setRunning: setTimerRunning } = timer;
  const isTheoryTab =
    showHalogenCh7Tab && ['halogen_theory', 'halogen_steps', 'halogen_traps'].includes(sectionTab);

  useEffect(() => {
    setTimerRunning(!isTheoryTab);
    onTheoryViewChange?.(isTheoryTab);
    return () => onTheoryViewChange?.(false);
  }, [isTheoryTab, setTimerRunning, onTheoryViewChange]);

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
        if (FEATURES.scoring) {
          setLocalScore(s => s + 20);
        }
        onScore(20, true, { id: lab.id, topic: lab.title, title: lab.title });
      }
      setResult({
        ok: true,
        msg: `Thí nghiệm thành công rực rỡ! Dùng "${lab.correctReagent}" phân biệt hoàn toàn chính xác.${alreadyScored ? formatAlreadyScoredNote() : formatPointsSuffix(20)}`,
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
      if (FEATURES.scoring) {
        setLocalScore((s) => s + points);
      }
      onScore?.(points, true, { id: meta.id, topic: meta.topicName || meta.title, title: meta.title });
    }
  };

  const studentTheory = renderStudentTheoryDrawer({
    state: studentTheoryState,
    soundEnabled,
    tabs: showHalogenCh7Tab
      ? [
          {
            id: 'halogen_theory',
            label: 'Lý thuyết Ch. 7',
            render: ({ close }) => <HalogenTheoryFourStep soundEnabled={soundEnabled} onGoStage={() => close()} />,
          },
          {
            id: 'halogen_steps',
            label: 'Quy trình giải',
            render: ({ close }) => <HalogenStepsPanel soundEnabled={soundEnabled} onGoStage={() => close()} />,
          },
          {
            id: 'halogen_traps',
            label: 'Bẫy hay gặp (4)',
            render: ({ close }) => <HalogenTrapsPanel soundEnabled={soundEnabled} onGoStage={() => close()} />,
          },
        ]
      : [],
  });

  const studentLabLine = filteredItems.length > 0 && lab
    ? `Câu ${safeIdx + 1}/${filteredItems.length} · ${formatShortChapterLabel(getChapterLabel(lab.grade, lab.chapterId)) || `Lớp ${lab.grade}`}`
    : 'Lab Nhận biết';

  return (
    <div className="space-y-4">
      {/* Thanh chuyển tab chính (ẩn ở màn hình học sinh tối giản; Lý thuyết/Bẫy gom vào nút "Lý thuyết") */}
      {showHalogenCh7Tab && !isStudentView && (
        <div
          data-testid="lab-subtab-bar"
          className="w-full bg-[#1B263B] rounded-2xl p-2 flex flex-wrap items-center gap-2 shadow-xs"
        >
          <button
            type="button"
            data-testid="ch7-theory-toggle-btn"
            onClick={() => { setSectionTab('halogen_theory'); playSound('click', soundEnabled); }}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer flex items-center gap-1.5 transition ${
              sectionTab === 'halogen_theory'
                ? 'bg-amber-400 text-[#1B263B]'
                : 'bg-white/15 text-slate-200 hover:bg-white/25'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" /> 1. Lý thuyết Ch. 7
          </button>
          <button
            type="button"
            data-testid="lab-tab-halogen-steps"
            onClick={() => { setSectionTab('halogen_steps'); playSound('click', soundEnabled); }}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer flex items-center gap-1.5 transition ${
              sectionTab === 'halogen_steps'
                ? 'bg-amber-400 text-[#1B263B]'
                : 'bg-white/15 text-slate-200 hover:bg-white/25'
            }`}
          >
            2. Quy trình giải
          </button>
          <button
            type="button"
            data-testid="lab-tab-halogen-traps"
            onClick={() => { setSectionTab('halogen_traps'); playSound('click', soundEnabled); }}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer flex items-center gap-1.5 transition ${
              sectionTab === 'halogen_traps'
                ? 'bg-amber-400 text-[#1B263B]'
                : 'bg-white/15 text-slate-200 hover:bg-white/25'
            }`}
          >
            3. Bẫy hay gặp (4)
          </button>
          <button
            type="button"
            data-testid="lab-tab-halogen-practice"
            onClick={() => { setSectionTab('halogen_practice'); playSound('click', soundEnabled); }}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer flex items-center gap-1.5 transition ${
              sectionTab === 'halogen_practice'
                ? 'bg-emerald-400 text-[#1B263B]'
                : 'bg-white/15 text-slate-200 hover:bg-white/25'
            }`}
          >
            <Zap className="w-3.5 h-3.5" /> 4. Bài tập Ch. 7 ({DATA_HALOGEN_PRACTICE.length})
          </button>
          <button
            type="button"
            data-testid="lab-tab-halogen-ch7"
            onClick={() => { setSectionTab('halogen_ch7'); playSound('click', soundEnabled); }}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer flex items-center gap-1.5 transition ${
              sectionTab === 'halogen_ch7'
                ? 'bg-sky-300 text-[#1B263B]'
                : 'bg-white/15 text-slate-200 hover:bg-white/25'
            }`}
          >
            🧪 Mô phỏng 3 Trạm
          </button>
          <button
            type="button"
            data-testid="lab-tab-classic"
            onClick={() => { setSectionTab('classic'); playSound('click', soundEnabled); }}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer flex items-center gap-1.5 transition ${
              sectionTab === 'classic'
                ? 'bg-[#C93C1B] text-white'
                : 'bg-white/15 text-slate-200 hover:bg-white/25'
            }`}
          >
            <FlaskConical className="w-3.5 h-3.5" /> Ống nghiệm nhận biết ({filteredItems.length})
          </button>
        </div>
      )}

      {(!isTheoryTab || isStudentView) && (
      <GameHUD
        studentLine={studentLabLine}
        studentTheoryButton={studentTheory?.button}
        label={
          sectionTab === 'halogen_ch7' || sectionTab === 'halogen_practice'
            ? 'Hóa học 10 KNTT · Chương 7 • Nhóm Halogen & Hydrogen Halide'
            : lab
              ? `Phòng Lab Nhận biết • Lớp ${lab.grade}`
              : 'Phòng Lab Nhận biết'
        }
        title={
          sectionTab === 'halogen_ch7'
            ? 'Mô phỏng & Bẫy Nhóm Halogen (3 Trạm)'
            : sectionTab === 'halogen_practice'
              ? `Bài tập Chương 7: Nhóm Halogen (${DATA_HALOGEN_PRACTICE.length} câu)`
              : filteredItems.length
                ? `Thí nghiệm #${safeIdx + 1} / ${filteredItems.length}`
                : '0 thí nghiệm'
        }
        subtitle={
          sectionTab === 'halogen_ch7'
            ? 'Đẩy Halogen · AgNO₃ · NaX + H₂SO₄ đặc · Vi mô H–X'
            : sectionTab === 'halogen_practice'
              ? 'Trắc nghiệm · Đúng / Sai · Trả lời ngắn thực tế'
              : lab
                ? lab.title
                : 'Chọn bài học'
        }
        timer={timer} score={localScore} streak={globalStreak}
        selector={
          sectionTab === 'classic' && filteredItems.length > 0 ? (
            <button
              type="button"
              onClick={() => jump((safeIdx + 1) % filteredItems.length)}
              className="bg-[#C93C1B] text-white text-xs font-bold px-3.5 py-1.5 rounded-xl cursor-pointer flex items-center gap-1"
            >
              Bài tiếp <ArrowRight className="w-4 h-4" />
            </button>
          ) : null
        }
      />
      )}

      {isStudentView && studentTheory?.panel}

      {!isStudentView && sectionTab === 'halogen_theory' && showHalogenCh7Tab ? (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <HalogenTheoryFourStep
            soundEnabled={soundEnabled}
            onGoStage={(stage) => setSectionTab(stage)}
          />
        </div>
      ) : !isStudentView && sectionTab === 'halogen_steps' && showHalogenCh7Tab ? (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <HalogenStepsPanel
            soundEnabled={soundEnabled}
            onGoStage={(stage) => setSectionTab(stage)}
          />
        </div>
      ) : !isStudentView && sectionTab === 'halogen_traps' && showHalogenCh7Tab ? (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <HalogenTrapsPanel
            soundEnabled={soundEnabled}
            onGoStage={(stage) => setSectionTab(stage)}
          />
        </div>
      ) : sectionTab === 'halogen_ch7' && showHalogenCh7Tab ? (
        <HalogenInteractiveLabPanel
          soundEnabled={soundEnabled}
          onAwardPoints={awardHalogenPoints}
        />
      ) : sectionTab === 'halogen_practice' && showHalogenCh7Tab ? (
        <HalogenPracticePanel
          soundEnabled={soundEnabled}
          teacherMode={teacherMode}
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
          <h3 className="chem-question-text"><ChemText text={lab.prompt} /></h3>
          {!isStudentView && (
          <Button variant="secondary" size="sm" onClick={showSample} leftIcon={<Eye className="w-3.5 h-3.5" />}>
            Mô phỏng mẫu
          </Button>
          )}
        </div>

        {/* Bước 1: Chọn lọ thuốc thử */}
        <div className="space-y-2">
          <div className="text-[13px] font-bold uppercase text-[#475569]">Bước 1: Chọn thuốc thử tối ưu</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {lab.reagents.map(r => (
              <button
                key={r}
                type="button"
                onClick={() => { setPickedReagent(r); setResult(null); playSound('click', soundEnabled); }}
                className={`min-h-[44px] p-3 rounded-xl border-2 text-[16px] sm:text-[17px] font-medium transition cursor-pointer flex items-center justify-center gap-1.5 text-center ${
                  pickedReagent === r
                    ? 'bg-[#1B263B] text-white border-[#1B263B] shadow-xs'
                    : 'bg-slate-50 hover:bg-white text-[#1B263B] border-slate-200 hover:border-[#1B263B]'
                }`}
              >
                <FlaskConical className="w-4 h-4 shrink-0" />
                <span><ChemText text={r} /></span>
              </button>
            ))}
          </div>
        </div>

        {/* Giá ống nghiệm trực quan + Bước 2 ghép hiện tượng */}
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-4">
          <div className="text-[13px] font-bold uppercase text-[#475569]">Bước 2: Ghép hiện tượng đặc trưng cho từng ống nghiệm</div>
          <div className={`grid grid-cols-1 ${lab.tubes.length === 3 ? 'md:grid-cols-3' : 'md:grid-cols-2'} gap-4`}>
            {lab.tubes.map((t, i) => (
              <div key={t.substance} className="bg-white rounded-2xl p-4 border border-slate-200 flex flex-col items-center gap-3 shadow-2xs">
                <div className="text-[13px] font-semibold text-[#475569] uppercase">Ống nghiệm #{i + 1}</div>
                <TestTubeSVG tube={t} reacted={reacted} />
                <select
                  value={phenomMap[t.substance] || ''}
                  onChange={(e) => { setPhenomMap(p => ({ ...p, [t.substance]: e.target.value })); setResult(null); }}
                  className={`w-full min-h-[44px] text-[15px] font-medium rounded-xl px-3 py-2.5 border-2 outline-none cursor-pointer ${
                    reacted && phenomMap[t.substance] === t.correctPhenom
                      ? 'bg-[#ECFDF5] border-[#047857] text-[#047857]'
                      : reacted && phenomMap[t.substance] !== t.correctPhenom
                      ? 'bg-[#FEF2F2] border-[#B91C1C] text-[#B91C1C]'
                      : 'bg-slate-50 border-slate-200 text-[#1B263B] focus:border-[#1B263B]'
                  }`}
                >
                  <option value="">-- Chọn hiện tượng quan sát --</option>
                  {lab.phenomPool.map(ph => <option key={ph} value={ph}>{ph}</option>)}
                </select>
              </div>
            ))}
          </div>
        </div>

        <StudentStickyActionBar isStudentView={isStudentView && !result?.ok} className="flex flex-wrap gap-2">
          <Button
            variant={result?.ok ? 'secondary' : 'primary'}
            size="md"
            data-testid="lab-check-btn"
            onClick={handleCheck}
            leftIcon={<Check className="w-4 h-4" />}
            className={isStudentView ? 'flex-1 sm:flex-none' : ''}
          >
            Nhỏ thuốc thử &amp; Kiểm tra
          </Button>
          <Button
            variant="secondary"
            size="md"
            onClick={() => { setPickedReagent(''); setPhenomMap({}); setReacted(false); setResult(null); }}
          >
            Rửa ống nghiệm
          </Button>
        </StudentStickyActionBar>

        {result && (
          <div className="space-y-3">
            <FeedbackBanner
              tone={result.ok ? 'ok' : 'bad'}
              testId="lab-feedback"
              title={result.ok ? `✓ Đúng — ${result.msg}` : `✗ Sai — ${result.msg}`}
            >
              {result.ok && (
                <div className="text-[#1B263B]">
                  <b>Giải thích bản chất:</b> <ChemText text={lab.coreExplanation} />
                </div>
              )}
            </FeedbackBanner>
            {filteredItems.length > 1 && (
              <StudentStickyActionBar isStudentView={isStudentView && Boolean(result?.ok)} className="flex justify-end">
                <Button
                  variant={result.ok ? 'primary' : 'secondary'}
                  size="md"
                  data-testid="lab-next-btn"
                  onClick={() => jump((safeIdx + 1) % filteredItems.length)}
                  rightIcon={<ArrowRight className="w-4 h-4" />}
                  className={isStudentView ? 'w-full sm:w-auto' : ''}
                >
                  Câu tiếp
                </Button>
              </StudentStickyActionBar>
            )}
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

