import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Sparkles, BookOpen } from '../Icons';
import { GameHUD } from '../SharedUI';
import { ganLyThuyet, ganQuyTrinh, ganDangBay } from '../../data/kho/hocTab';
import '../../data/kho/nguonLyThuyet';
import { MO_PHONG_11 } from '../../data/kho/phoIRMS';
import { MO_PHONG_12 } from '../../data/kho/moPhong12b';
import { THEM_11 } from '../../data/kho/moPhong12c';
import {
  getGrade11TabLessons,
  getGrade11TabMeta,
  getGrade11TabTroData,
} from '../../data/grade11TabData';
import { playSound, useGameTimer } from '../../utils/helpers';
import { useIsStudentView } from '../../utils/worksheetContext';
import {
  useStudentTheoryState,
  renderStudentTheoryDrawer,
} from '../shared/StudentMinimalUI';
import { FEATURES } from '../../config/features';
import KhungToanManHinh, { NutToanManHinh } from '../shared/KhungToanManHinh';
import Grade11ExerciseView, {
  evaluateGrade11ExerciseAnswer,
} from './Grade11ExerciseView';

const SIM_ACTIVE_COLORS = [
  'bg-emerald-400 text-[#1B263B]',
  'bg-sky-300 text-[#1B263B]',
  'bg-orange-300 text-[#1B263B]',
  'bg-violet-300 text-[#1B263B]',
];

/**
 * Thẻ div rỗng gắn trực tiếp hàm DOM gan...(el) và hủy sạch khi unmount (tương thích React.StrictMode).
 */
export function DomMountHost({ mountKey, mountFn, testId, hostElRef = null }) {
  const hostRef = useRef(null);

  useEffect(() => {
    const el = hostRef.current;
    if (hostElRef) hostElRef.current = el;
    if (!el || typeof mountFn !== 'function') return undefined;
    el.innerHTML = '';
    const cleanup = mountFn(el);
    return () => {
      if (hostElRef && hostElRef.current === el) hostElRef.current = null;
      if (typeof cleanup === 'function') {
        cleanup();
      } else if (el) {
        el.innerHTML = '';
      }
    };
  }, [mountKey, mountFn, hostElRef]);

  return (
    <div
      ref={hostRef}
      data-testid={testId}
      className="hoc-tab-11-host w-full min-w-0"
    />
  );
}

export const evaluateHocTabAnswer = evaluateGrade11ExerciseAnswer;

function resolveInitialTab(initialSectionTab, isStudentView, simList) {
  if (isStudentView) return 'practice';
  if (!initialSectionTab) return 'theory';
  if (['theory', 'steps', 'traps', 'practice'].includes(initialSectionTab)) {
    return initialSectionTab;
  }
  if (initialSectionTab.startsWith('sim_')) {
    const idx = Number(initialSectionTab.slice(4));
    if (Number.isInteger(idx) && idx >= 0 && idx < simList.length) {
      return initialSectionTab;
    }
  }
  const byName = simList.findIndex(([name]) => name.toLowerCase() === String(initialSectionTab).toLowerCase());
  if (byName >= 0) return `sim_${byName}`;
  return 'theory';
}

export default function HocTabGame({
  gameId,
  items = [],
  onScore,
  soundEnabled,
  teacherMode,
  isTeacher = false,
  globalStreak,
  onResetFilter,
  gradeFilter = '11',
  lessonFilter = 'all',
  onLessonChange,
  onTheoryViewChange,
  initialSectionTab = '',
}) {
  const isStudentView = useIsStudentView();
  const studentTheoryState = useStudentTheoryState();
  const meta = getGrade11TabMeta(gameId);
  const gradeLabelFallback = meta?.grade === 12 ? 'Hóa học 12' : 'Hóa học 11';
  const lessons = useMemo(() => getGrade11TabLessons(gameId), [gameId]);
  const troData = useMemo(() => getGrade11TabTroData(gameId), [gameId]);
  const simList = useMemo(() => {
    const base = MO_PHONG_11[gameId] || MO_PHONG_12[gameId] || [];
    const extra = THEM_11[gameId];
    return extra ? [...base, ...extra] : base;
  }, [gameId]);

  const [sectionTab, setSectionTab] = useState(() =>
    resolveInitialTab(initialSectionTab, isStudentView, simList),
  );
  const [theoryFullscreen, setTheoryFullscreen] = useState(false);
  const [activeLessonIdx, setActiveLessonIdx] = useState(0);
  const theoryHostRef = useRef(null);
  const [localScore, setLocalScore] = useState(0);
  const [hudMeta, setHudMeta] = useState({
    studentLine: meta?.title || gradeLabelFallback,
    label: meta?.title || gradeLabelFallback,
    title: items.length ? `Câu #1 / ${items.length}` : '0 câu hỏi',
    subtitle: undefined,
  });

  const isNonPracticeTab = sectionTab !== 'practice';
  const timer = useGameTimer(!isNonPracticeTab && items.length > 0 && sectionTab === 'practice');

  useEffect(() => {
    setSectionTab(resolveInitialTab(initialSectionTab, isStudentView, simList));
    setTheoryFullscreen(false);
    setActiveLessonIdx(0);
  }, [gameId, initialSectionTab, isStudentView, simList]);

  const isTheoryFullscreenTab = sectionTab === 'theory' || sectionTab === 'steps' || sectionTab === 'traps';

  useEffect(() => {
    if (!isTheoryFullscreenTab) setTheoryFullscreen(false);
  }, [isTheoryFullscreenTab]);

  // Đồng bộ chỉ số bài đang chọn khi giáo viên bấm trực tiếp chip bài trong ganLyThuyet
  useEffect(() => {
    if (sectionTab !== 'theory') return undefined;
    const hostEl = theoryHostRef.current;
    if (!hostEl) return undefined;
    const onClick = (e) => {
      const btn = e.target?.closest?.('[data-k="bai"]');
      if (btn && hostEl.contains(btn)) {
        const idx = Number(btn.dataset.v);
        if (Number.isInteger(idx) && idx >= 0 && idx < lessons.length) {
          setActiveLessonIdx(idx);
        }
      }
    };
    hostEl.addEventListener('click', onClick);
    return () => hostEl.removeEventListener('click', onClick);
  }, [sectionTab, gameId, lessons.length]);

  const selectHocTabLesson = (nextIdx) => {
    if (nextIdx < 0 || nextIdx >= lessons.length) return;
    setActiveLessonIdx(nextIdx);
    const btn = theoryHostRef.current?.querySelector?.(`[data-k="bai"][data-v="${nextIdx}"]`);
    if (btn) btn.click();
  };

  const currentLessonObj = lessons[activeLessonIdx] || lessons[0];
  const fullscreenTitle =
    sectionTab === 'theory' && currentLessonObj
      ? `${meta?.title || gradeLabelFallback} · ${currentLessonObj.bai}. ${currentLessonObj.ten}`
      : sectionTab === 'steps'
        ? `${meta?.title || gradeLabelFallback} · Quy trình giải`
        : `${meta?.title || gradeLabelFallback} · Dạng bài và bẫy`;

  useEffect(() => {
    onTheoryViewChange?.(!isStudentView && isNonPracticeTab);
    return () => onTheoryViewChange?.(false);
  }, [isNonPracticeTab, isStudentView, onTheoryViewChange]);

  const mountTheoryFn = useMemo(() => (el) => ganLyThuyet(el, lessons), [lessons]);
  const mountStepsFn = useMemo(
    () => (el) => ganQuyTrinh(el, troData.quyTrinh || [], { laGiaoVien: !isStudentView }),
    [troData, isStudentView],
  );
  const mountTrapsFn = useMemo(
    () => (el) => ganDangBay(el, lessons, troData.bay || []),
    [lessons, troData],
  );

  const handleScoreProxy = (pts, ok, payload) => {
    if (ok && FEATURES.scoring) setLocalScore((s) => s + pts);
    onScore?.(pts, ok, payload);
  };

  const studentTheory = renderStudentTheoryDrawer({
    state: studentTheoryState,
    soundEnabled,
    tabs: [
      {
        id: 'theory',
        label: 'Lý thuyết & công thức',
        render: () => (
          <DomMountHost
            mountKey={`student-theory-${gameId}`}
            mountFn={mountTheoryFn}
            testId={`hoctab-student-theory-${gameId}`}
          />
        ),
      },
      {
        id: 'steps',
        label: 'Quy trình giải',
        render: () => (
          <DomMountHost
            mountKey={`student-steps-${gameId}`}
            mountFn={mountStepsFn}
            testId={`hoctab-student-steps-${gameId}`}
          />
        ),
      },
      {
        id: 'traps',
        label: 'Dạng bài & bẫy',
        render: () => (
          <DomMountHost
            mountKey={`student-traps-${gameId}`}
            mountFn={mountTrapsFn}
            testId={`hoctab-student-traps-${gameId}`}
          />
        ),
      },
    ],
  });

  const activeSimIndex = sectionTab.startsWith('sim_') ? Number(sectionTab.slice(4)) : -1;
  const activeSim = activeSimIndex >= 0 ? simList[activeSimIndex] : null;

  return (
    <div className="space-y-4" data-testid={`hoctab-game-${gameId}`}>
      {/* Thanh chuyển tab nền tối đồng bộ với trò IntermolecularGame */}
      {!isStudentView && (
        <div
          data-testid="hoctab-subtab-bar"
          className="w-full bg-[#1B263B] rounded-2xl p-2 flex flex-wrap items-center gap-1.5 shadow-xs"
        >
          <button
            type="button"
            data-testid="hoctab-tab-theory"
            onClick={() => { setSectionTab('theory'); playSound('click', soundEnabled); }}
            className={`px-2.5 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer inline-flex items-center gap-1 whitespace-nowrap transition ${
              sectionTab === 'theory'
                ? 'bg-amber-400 text-[#1B263B]'
                : 'bg-white/15 text-slate-200 hover:bg-white/25'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5 shrink-0" /> 1. Lý thuyết &amp; công thức
          </button>

          <button
            type="button"
            data-testid="hoctab-tab-steps"
            onClick={() => { setSectionTab('steps'); playSound('click', soundEnabled); }}
            className={`px-2.5 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer whitespace-nowrap transition ${
              sectionTab === 'steps'
                ? 'bg-amber-400 text-[#1B263B]'
                : 'bg-white/15 text-slate-200 hover:bg-white/25'
            }`}
          >
            2. Quy trình giải
          </button>

          <button
            type="button"
            data-testid="hoctab-tab-traps"
            onClick={() => { setSectionTab('traps'); playSound('click', soundEnabled); }}
            className={`px-2.5 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer whitespace-nowrap transition ${
              sectionTab === 'traps'
                ? 'bg-amber-400 text-[#1B263B]'
                : 'bg-white/15 text-slate-200 hover:bg-white/25'
            }`}
          >
            3. Dạng bài &amp; bẫy
          </button>

          <button
            type="button"
            data-testid="hoctab-tab-practice"
            onClick={() => { setSectionTab('practice'); playSound('click', soundEnabled); }}
            className={`px-2.5 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer inline-flex items-center gap-1 whitespace-nowrap transition ${
              sectionTab === 'practice'
                ? 'bg-[#C93C1B] text-white'
                : 'bg-white/15 text-slate-200 hover:bg-white/25'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 shrink-0" /> 4. Bài tập ({items.length})
          </button>

          {simList.map(([simLabel], sIdx) => {
            const tabKey = `sim_${sIdx}`;
            const activeCls = SIM_ACTIVE_COLORS[sIdx % SIM_ACTIVE_COLORS.length];
            return (
              <button
                key={tabKey}
                type="button"
                data-testid={`hoctab-tab-sim-${sIdx}`}
                onClick={() => { setSectionTab(tabKey); playSound('click', soundEnabled); }}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer whitespace-nowrap transition ${
                  sectionTab === tabKey
                    ? activeCls
                    : 'bg-white/15 text-slate-200 hover:bg-white/25'
                }`}
              >
                {simLabel}
              </button>
            );
          })}

          {isTheoryFullscreenTab && (
            <NutToanManHinh
              onClick={() => setTheoryFullscreen(true)}
              tone="dark"
              teacherMode={teacherMode}
              isTeacher={isTeacher}
              className="ml-auto"
              testId="hoctab-fullscreen-btn"
            />
          )}
        </div>
      )}

      {(!isNonPracticeTab || isStudentView) && (
        <GameHUD
          studentLine={hudMeta.studentLine}
          studentTheoryButton={studentTheory?.button}
          label={hudMeta.label}
          title={hudMeta.title}
          subtitle={sectionTab === 'practice' ? hudMeta.subtitle : undefined}
          timer={timer}
          score={localScore}
          streak={globalStreak}
        />
      )}

      {isStudentView && studentTheory?.panel}

      {!isStudentView && isTheoryFullscreenTab ? (
        <KhungToanManHinh
          isOpen={theoryFullscreen}
          onOpenChange={setTheoryFullscreen}
          title={fullscreenTitle}
          hasLessonNav={sectionTab === 'theory' && lessons.length > 1}
          hasPrevLesson={activeLessonIdx > 0}
          hasNextLesson={activeLessonIdx < lessons.length - 1}
          onPrevLesson={() => selectHocTabLesson(activeLessonIdx - 1)}
          onNextLesson={() => selectHocTabLesson(activeLessonIdx + 1)}
          testId="hoctab-fullscreen-frame"
        >
          {sectionTab === 'theory' ? (
            <DomMountHost
              mountKey={`theory-${gameId}`}
              mountFn={mountTheoryFn}
              testId="hoctab-panel-theory"
              hostElRef={theoryHostRef}
            />
          ) : sectionTab === 'steps' ? (
            <DomMountHost
              mountKey={`steps-${gameId}`}
              mountFn={mountStepsFn}
              testId="hoctab-panel-steps"
            />
          ) : (
            <DomMountHost
              mountKey={`traps-${gameId}`}
              mountFn={mountTrapsFn}
              testId="hoctab-panel-traps"
            />
          )}
        </KhungToanManHinh>
      ) : !isStudentView && activeSim ? (
        <DomMountHost
          mountKey={`sim-${gameId}-${activeSimIndex}`}
          mountFn={activeSim[1]}
          testId={`hoctab-panel-sim-${activeSimIndex}`}
        />
      ) : (
        <Grade11ExerciseView
          gameId={gameId}
          gameTitle={meta?.title || gameId}
          items={items}
          onScore={handleScoreProxy}
          soundEnabled={soundEnabled}
          teacherMode={teacherMode}
          isTeacher={isTeacher}
          onResetFilter={onResetFilter}
          gradeFilter={gradeFilter}
          lessonFilter={lessonFilter}
          onLessonChange={onLessonChange}
          onHudMetaChange={setHudMeta}
          preserveOrder={meta?.grade === 12}
        />
      )}
    </div>
  );
}
