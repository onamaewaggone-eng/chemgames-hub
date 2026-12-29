import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { BookOpen, Sparkles } from '../Icons';
import { GameHUD, QuickGuideCard } from '../SharedUI';
import QuickCustomQuestionBar from '../shared/QuickCustomQuestionBar';
import IRSpectrumLabPanel from './IRSpectrumLabPanel';
import { DomMountHost } from './HocTabGame';
import Grade11ExerciseView from './Grade11ExerciseView';
import KhungToanManHinh, { NutToanManHinh } from '../shared/KhungToanManHinh';
import PHO_11 from '../../data/kho/pho11.json';
import TRO_11 from '../../data/kho/tro11.json';
import { ganLyThuyet, ganQuyTrinh, ganDangBay } from '../../data/kho/hocTab';
import { MO_PHONG_11 } from '../../data/kho/phoIRMS';
import { convertLegacyIRQuestion } from '../../data/grade11TabData';
import { playSound, useGameTimer } from '../../utils/helpers';
import { useIsStudentView } from '../../utils/worksheetContext';
import {
  useStudentTheoryState,
  renderStudentTheoryDrawer,
} from '../shared/StudentMinimalUI';
import { FEATURES } from '../../config/features';

const SIM_ACTIVE_COLORS = [
  'bg-emerald-400 text-[#1B263B]',
  'bg-sky-300 text-[#1B263B]',
  'bg-orange-300 text-[#1B263B]',
];

function resolveInitialIRState(initialTab, isStudentView) {
  if (isStudentView) return { main: 'practice', practiceSub: 'exam' };
  const t = String(initialTab || '').toLowerCase();
  if (!t || t === 'lab' || t === 'step1' || t === 'theory') return { main: 'theory', practiceSub: 'exam' };
  if (t === 'step2' || t === 'steps') return { main: 'steps', practiceSub: 'exam' };
  if (t === 'step3' || t === 'traps') return { main: 'traps', practiceSub: 'exam' };
  if (t === 'ms' || t === 'practice' || t === 'exam') return { main: 'practice', practiceSub: 'exam' };
  if (t === 'step4' || t === 'quick3') return { main: 'practice', practiceSub: 'lab' };
  if (t === 'sim_0' || t === 'ir') return { main: 'sim_0', practiceSub: 'exam' };
  if (t === 'sim_1') return { main: 'sim_1', practiceSub: 'exam' };
  if (t === 'sim_2') return { main: 'sim_2', practiceSub: 'exam' };
  return { main: 'theory', practiceSub: 'exam' };
}

/* ---------- GAME 16: PHỔ IR & MS (7 TAB THỐNG NHẤT · LỚP 11 & 12) ---------- */
export default function IRGame({
  items = [],
  onScore,
  soundEnabled,
  teacherMode,
  isTeacher = false,
  globalStreak,
  onResetFilter,
  gradeFilter = 'all',
  lessonFilter = 'all',
  onLessonChange,
  initialTab = '',
  onTheoryViewChange,
}) {
  const isStudentView = useIsStudentView();
  const studentTheoryState = useStudentTheoryState();
  const simList = MO_PHONG_11.ir || [];

  const init = resolveInitialIRState(initialTab, isStudentView);
  const [activeTab, setActiveTab] = useState(init.main); // 'theory' | 'steps' | 'traps' | 'practice' | 'sim_0' | 'sim_1' | 'sim_2'
  const [theorySub, setTheorySub] = useState('user'); // 'user' | 'pho11'
  const [stepsSub, setStepsSub] = useState('user'); // 'user' | 'qt'
  const [trapsSub, setTrapsSub] = useState('user'); // 'user' | 'bay'
  const [practiceSub, setPracticeSub] = useState(init.practiceSub); // 'exam' | 'lab'
  const [theoryFullscreen, setTheoryFullscreen] = useState(false);
  const [localScore, setLocalScore] = useState(0);
  const [hudMeta, setHudMeta] = useState({
    studentLine: 'Phổ IR & MS',
    label: 'Phổ IR & MS',
    title: 'Phổ IR & MS',
    subtitle: undefined,
  });

  useEffect(() => {
    const next = resolveInitialIRState(initialTab, isStudentView);
    setActiveTab(next.main);
    setPracticeSub(next.practiceSub);
  }, [initialTab, isStudentView]);

  const isNonPracticeTab = activeTab !== 'practice';
  const timer = useGameTimer(!isNonPracticeTab && practiceSub === 'exam');

  useEffect(() => {
    onTheoryViewChange?.(!isStudentView && isNonPracticeTab);
    return () => onTheoryViewChange?.(false);
  }, [isNonPracticeTab, isStudentView, onTheoryViewChange]);

  // Chuẩn hóa danh sách câu hỏi thi (giữ đúng phạm vi items đã lọc theo lớp/chương/mã phòng):
  // - Câu mới tro11.ir.baiTap đã nằm sẵn trong ALL_DATA
  // - Câu cũ ir_11_* và ir_12_* đưa qua chuyenPhoCu(c) của phoIRMS.js (không lộ tên/peak trước khi nộp)
  const examItems = useMemo(() => {
    const rawList = Array.isArray(items) ? items : [];
    const normalized = rawList.map((it) => (Array.isArray(it?.peaks) ? convertLegacyIRQuestion(it) : it));
    // Đặt câu mới (pho_11_*) trước câu cũ (ir_11_*, ir_12_*)
    const newOnes = normalized.filter((it) => !it?.isLegacyIR);
    const oldOnes = normalized.filter((it) => it?.isLegacyIR);
    return [...newOnes, ...oldOnes];
  }, [items]);

  // Đếm số câu thi theo bộ lọc khối lớp đang chọn
  const examCountForTab = useMemo(() => {
    if (!gradeFilter || gradeFilter === 'all') return examItems.length;
    const gNum = Number(gradeFilter);
    return examItems.filter((it) => Number(it.grade) === gNum).length;
  }, [examItems, gradeFilter]);

  const mountPho11Theory = useMemo(() => (el) => ganLyThuyet(el, PHO_11), []);
  const mountIrSteps = useMemo(() => (el) => ganQuyTrinh(el, TRO_11.ir?.quyTrinh || []), []);
  const mountIrTraps = useMemo(() => (el) => ganDangBay(el, PHO_11, TRO_11.ir?.bay || []), []);

  const handleExamScore = useCallback(
    (pts, ok, meta) => {
      if (ok && FEATURES.scoring) setLocalScore((s) => s + pts);
      onScore?.(pts, ok, meta);
    },
    [onScore],
  );

  const handleRequestLabSection = useCallback(
    (sec) => {
      if (sec === 'step1') { setActiveTab('theory'); setTheorySub('user'); }
      else if (sec === 'step2') { setActiveTab('steps'); setStepsSub('user'); }
      else if (sec === 'step3') { setActiveTab('traps'); setTrapsSub('user'); }
      else if (sec === 'step4') { setActiveTab('practice'); setPracticeSub('lab'); }
    },
    [],
  );

  const studentTheory = renderStudentTheoryDrawer({
    state: studentTheoryState,
    soundEnabled,
    tabs: [
      {
        id: 'mantra',
        label: 'Lưỡi – Kiếm – Răng',
        render: () => (
          <IRSpectrumLabPanel
            soundEnabled={soundEnabled}
            externalSection="step1"
            onRequestSection={handleRequestLabSection}
          />
        ),
      },
      {
        id: 'pho11',
        label: 'Bảng số sóng, phổ MS',
        render: () => (
          <DomMountHost
            mountKey="ir-student-pho11"
            mountFn={mountPho11Theory}
            testId="ir-student-pho11"
          />
        ),
      },
      {
        id: 'steps',
        label: 'Quy trình giải',
        render: () => (
          <DomMountHost
            mountKey="ir-student-steps"
            mountFn={mountIrSteps}
            testId="ir-student-steps"
          />
        ),
      },
    ],
  });

  const activeSimIndex = activeTab.startsWith('sim_') ? Number(activeTab.slice(4)) : -1;
  const activeSim = activeSimIndex >= 0 ? simList[activeSimIndex] : null;
  const isIrTheoryFullscreenTab = activeTab === 'theory' || activeTab === 'steps' || activeTab === 'traps';

  useEffect(() => {
    if (!isIrTheoryFullscreenTab) setTheoryFullscreen(false);
  }, [isIrTheoryFullscreenTab]);

  const irFullscreenTitle =
    activeTab === 'theory'
      ? 'Phổ IR & MS · Lý thuyết và mẹo'
      : activeTab === 'steps'
        ? 'Phổ IR & MS · Từng bước giải'
        : 'Phổ IR & MS · Bẫy và dạng bài';

  return (
    <div className="space-y-4" data-testid="ir-game-root">
      {/* MỘT thanh tab nền tối thống nhất 7 tab giống các trò lớp 11 mới */}
      {!isStudentView && (
        <div
          data-testid="ir-main-tabs"
          className="w-full bg-[#1B263B] rounded-2xl p-2 flex flex-wrap items-center gap-1.5 shadow-xs"
        >
          <button
            type="button"
            data-testid="ir-tab-theory"
            onClick={() => { setActiveTab('theory'); playSound('click', soundEnabled); }}
            className={`min-h-[40px] px-3 py-1.5 rounded-xl text-sm font-bold cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap transition ${
              activeTab === 'theory'
                ? 'bg-amber-400 text-[#1B263B]'
                : 'bg-white/15 text-slate-200 hover:bg-white/25'
            }`}
          >
            <BookOpen className="w-4 h-4 shrink-0" /> 1. Lý thuyết &amp; mẹo
          </button>

          <button
            type="button"
            data-testid="ir-tab-steps"
            onClick={() => { setActiveTab('steps'); playSound('click', soundEnabled); }}
            className={`min-h-[40px] px-3 py-1.5 rounded-xl text-sm font-bold cursor-pointer whitespace-nowrap transition ${
              activeTab === 'steps'
                ? 'bg-amber-400 text-[#1B263B]'
                : 'bg-white/15 text-slate-200 hover:bg-white/25'
            }`}
          >
            2. Từng bước
          </button>

          <button
            type="button"
            data-testid="ir-tab-traps"
            onClick={() => { setActiveTab('traps'); playSound('click', soundEnabled); }}
            className={`min-h-[40px] px-3 py-1.5 rounded-xl text-sm font-bold cursor-pointer whitespace-nowrap transition ${
              activeTab === 'traps'
                ? 'bg-amber-400 text-[#1B263B]'
                : 'bg-white/15 text-slate-200 hover:bg-white/25'
            }`}
          >
            3. Bẫy &amp; dạng bài
          </button>

          <button
            type="button"
            data-testid="ir-tab-practice"
            onClick={() => { setActiveTab('practice'); playSound('click', soundEnabled); }}
            className={`min-h-[40px] px-3 py-1.5 rounded-xl text-sm font-bold cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap transition ${
              activeTab === 'practice'
                ? 'bg-[#C93C1B] text-white'
                : 'bg-white/15 text-slate-200 hover:bg-white/25'
            }`}
          >
            <Sparkles className="w-4 h-4 shrink-0" /> 4. Bài tập ({examCountForTab})
          </button>

          {simList.map(([simLabel], sIdx) => {
            const tabKey = `sim_${sIdx}`;
            const activeCls = SIM_ACTIVE_COLORS[sIdx % SIM_ACTIVE_COLORS.length];
            return (
              <button
                key={tabKey}
                type="button"
                data-testid={`ir-tab-sim-${sIdx}`}
                onClick={() => { setActiveTab(tabKey); playSound('click', soundEnabled); }}
                className={`min-h-[40px] px-3 py-1.5 rounded-xl text-sm font-bold cursor-pointer whitespace-nowrap transition ${
                  activeTab === tabKey
                    ? activeCls
                    : 'bg-white/15 text-slate-200 hover:bg-white/25'
                }`}
              >
                {simLabel}
              </button>
            );
          })}

          {isIrTheoryFullscreenTab && (
            <NutToanManHinh
              onClick={() => setTheoryFullscreen(true)}
              tone="dark"
              teacherMode={teacherMode}
              isTeacher={isTeacher}
              className="ml-auto"
              testId="ir-fullscreen-btn"
            />
          )}
        </div>
      )}

      {/* Thanh tạo câu tự do nhanh cho giáo viên */}
      <QuickCustomQuestionBar
        gameId="ir"
        gameTitle="Phổ IR & MS"
        teacherMode={teacherMode}
        isTeacher={isTeacher}
        onScore={handleExamScore}
        soundEnabled={soundEnabled}
      />

      {/* TAB 1–3: LÝ THUYẾT, TỪNG BƯỚC, BẪY & DẠNG BÀI */}
      {!isStudentView && isIrTheoryFullscreenTab && (
        <KhungToanManHinh
          isOpen={theoryFullscreen}
          onOpenChange={setTheoryFullscreen}
          title={irFullscreenTitle}
          testId="ir-fullscreen-frame"
        >
          {activeTab === 'theory' && (
            <div className="space-y-3" data-testid="ir-view-theory">
              <div className="flex flex-wrap items-center gap-2 bg-white border border-slate-200 rounded-2xl p-2 shadow-2xs">
                <button
                  type="button"
                  data-testid="ir-theory-sub-user"
                  onClick={() => { setTheorySub('user'); playSound('click', soundEnabled); }}
                  className={`min-h-[44px] px-3.5 py-2 rounded-xl text-sm font-bold border cursor-pointer transition ${
                    theorySub === 'user'
                      ? 'bg-[#1B263B] text-white border-[#1B263B]'
                      : 'bg-slate-50 text-[#0F172A] border-slate-200 hover:border-slate-400'
                  }`}
                >
                  Lưỡi – Kiếm – Răng
                </button>
                <button
                  type="button"
                  data-testid="ir-theory-sub-pho11"
                  onClick={() => { setTheorySub('pho11'); playSound('click', soundEnabled); }}
                  className={`min-h-[44px] px-3.5 py-2 rounded-xl text-sm font-bold border cursor-pointer transition ${
                    theorySub === 'pho11'
                      ? 'bg-[#1B263B] text-white border-[#1B263B]'
                      : 'bg-slate-50 text-[#0F172A] border-slate-200 hover:border-slate-400'
                  }`}
                >
                  Bảng số sóng, phổ MS
                </button>
              </div>

              {theorySub === 'user' ? (
                <IRSpectrumLabPanel
                  soundEnabled={soundEnabled}
                  externalSection="step1"
                  onRequestSection={handleRequestLabSection}
                />
              ) : (
                <DomMountHost
                  mountKey="ir-pho11-theory"
                  mountFn={mountPho11Theory}
                  testId="ir-panel-pho11-theory"
                />
              )}
            </div>
          )}

          {activeTab === 'steps' && (
            <div className="space-y-3" data-testid="ir-view-steps">
              <div className="flex flex-wrap items-center gap-2 bg-white border border-slate-200 rounded-2xl p-2 shadow-2xs">
                <button
                  type="button"
                  data-testid="ir-steps-sub-user"
                  onClick={() => { setStepsSub('user'); playSound('click', soundEnabled); }}
                  className={`min-h-[44px] px-3.5 py-2 rounded-xl text-sm font-bold border cursor-pointer transition ${
                    stepsSub === 'user'
                      ? 'bg-[#1B263B] text-white border-[#1B263B]'
                      : 'bg-slate-50 text-[#0F172A] border-slate-200 hover:border-slate-400'
                  }`}
                >
                  Giải 4 bước theo phổ mẫu (8 chất)
                </button>
                <button
                  type="button"
                  data-testid="ir-steps-sub-qt"
                  onClick={() => { setStepsSub('qt'); playSound('click', soundEnabled); }}
                  className={`min-h-[44px] px-3.5 py-2 rounded-xl text-sm font-bold border cursor-pointer transition ${
                    stepsSub === 'qt'
                      ? 'bg-[#1B263B] text-white border-[#1B263B]'
                      : 'bg-slate-50 text-[#0F172A] border-slate-200 hover:border-slate-400'
                  }`}
                >
                  Quy trình giải bài thi
                </button>
              </div>

              {stepsSub === 'user' ? (
                <IRSpectrumLabPanel
                  soundEnabled={soundEnabled}
                  externalSection="step2"
                  onRequestSection={handleRequestLabSection}
                />
              ) : (
                <DomMountHost
                  mountKey="ir-tro-steps"
                  mountFn={mountIrSteps}
                  testId="ir-panel-tro-steps"
                />
              )}
            </div>
          )}

          {activeTab === 'traps' && (
            <div className="space-y-3" data-testid="ir-view-traps">
              <div className="flex flex-wrap items-center gap-2 bg-white border border-slate-200 rounded-2xl p-2 shadow-2xs">
                <button
                  type="button"
                  data-testid="ir-traps-sub-user"
                  onClick={() => { setTrapsSub('user'); playSound('click', soundEnabled); }}
                  className={`min-h-[44px] px-3.5 py-2 rounded-xl text-sm font-bold border cursor-pointer transition ${
                    trapsSub === 'user'
                      ? 'bg-[#1B263B] text-white border-[#1B263B]'
                      : 'bg-slate-50 text-[#0F172A] border-slate-200 hover:border-slate-400'
                  }`}
                >
                  Ba bẫy hay gặp
                </button>
                <button
                  type="button"
                  data-testid="ir-traps-sub-bay"
                  onClick={() => { setTrapsSub('bay'); playSound('click', soundEnabled); }}
                  className={`min-h-[44px] px-3.5 py-2 rounded-xl text-sm font-bold border cursor-pointer transition ${
                    trapsSub === 'bay'
                      ? 'bg-[#1B263B] text-white border-[#1B263B]'
                      : 'bg-slate-50 text-[#0F172A] border-slate-200 hover:border-slate-400'
                  }`}
                >
                  Dạng bài hay gặp
                </button>
              </div>

              {trapsSub === 'user' ? (
                <IRSpectrumLabPanel
                  soundEnabled={soundEnabled}
                  externalSection="step3"
                  onRequestSection={handleRequestLabSection}
                />
              ) : (
                <DomMountHost
                  mountKey="ir-tro-traps"
                  mountFn={mountIrTraps}
                  testId="ir-panel-tro-traps"
                />
              )}
            </div>
          )}
        </KhungToanManHinh>
      )}

      {/* TAB 5–7: MÔ PHỎNG TƯƠNG TÁC TỪ MO_PHONG_11.ir */}
      {!isStudentView && activeSim && (
        <DomMountHost
          mountKey={`ir-sim-${activeSimIndex}`}
          mountFn={activeSim[1]}
          testId={`ir-panel-sim-${activeSimIndex}`}
        />
      )}

      {/* TAB 4: BÀI TẬP (Câu theo đề thi & Luyện nhanh 3 mức 22 câu) */}
      {(isStudentView || activeTab === 'practice') && (
        <div className="space-y-4" data-testid="ir-view-practice">
          {!isStudentView && (
            <div className="flex flex-wrap items-center gap-2 bg-white border border-slate-200 rounded-2xl p-2 shadow-2xs">
              <button
                type="button"
                data-testid="ir-practice-sub-exam"
                onClick={() => { setPracticeSub('exam'); playSound('click', soundEnabled); }}
                className={`min-h-[44px] px-3.5 py-2 rounded-xl text-sm font-bold border cursor-pointer transition ${
                  practiceSub === 'exam'
                    ? 'bg-[#1B263B] text-white border-[#1B263B]'
                    : 'bg-slate-50 text-[#0F172A] border-slate-200 hover:border-slate-400'
                }`}
              >
                Câu theo đề thi ({examCountForTab})
              </button>
              <button
                type="button"
                data-testid="ir-practice-sub-lab"
                onClick={() => { setPracticeSub('lab'); playSound('click', soundEnabled); }}
                className={`min-h-[44px] px-3.5 py-2 rounded-xl text-sm font-bold border cursor-pointer transition ${
                  practiceSub === 'lab'
                    ? 'bg-[#1B263B] text-white border-[#1B263B]'
                    : 'bg-slate-50 text-[#0F172A] border-slate-200 hover:border-slate-400'
                }`}
              >
                Luyện nhanh 3 mức (22 câu)
              </button>
            </div>
          )}

          {(isStudentView || practiceSub === 'exam') ? (
            <>
              <GameHUD
                studentLine={hudMeta.studentLine}
                studentTheoryButton={studentTheory?.button}
                label={hudMeta.label}
                title={hudMeta.title}
                subtitle={hudMeta.subtitle}
                timer={timer}
                score={localScore}
                streak={globalStreak}
              />

              {isStudentView && studentTheory?.panel}

              <Grade11ExerciseView
                gameId="ir"
                gameTitle="Phổ IR & MS"
                items={examItems}
                onScore={handleExamScore}
                soundEnabled={soundEnabled}
                teacherMode={teacherMode}
                isTeacher={isTeacher}
                onResetFilter={onResetFilter}
                gradeFilter={gradeFilter}
                lessonFilter={lessonFilter}
                onLessonChange={onLessonChange}
                onHudMetaChange={setHudMeta}
                hideCustomQuestionBar
              />
            </>
          ) : (
            <IRSpectrumLabPanel
              soundEnabled={soundEnabled}
              externalSection="step4"
              onRequestSection={handleRequestLabSection}
            />
          )}
        </div>
      )}

      <QuickGuideCard
        steps={[
          'Tab 1 (Lý thuyết & mẹo): học cách nhớ "Tìm Lưỡi, Tìm Kiếm, Đếm Răng" với 6 nhóm chức và bảng số sóng, phổ MS chuẩn đề thi 2025.',
          'Tab 2 (Từng bước): thực hành giải 4 bước trên đủ 8 phổ mẫu hoặc xem quy trình giải bài thi IR và MS.',
          'Tab 3 (Bẫy & dạng bài): xem ba bẫy hay gặp (vùng vân tay, mũi C–H ~2950, phân biệt bộ 3 C=O) và các dạng bài hay gặp.',
          'Tab 4 (Bài tập): làm câu hỏi theo cấu trúc đề thi tốt nghiệp (trắc nghiệm, đúng/sai, trả lời ngắn, phổ IR/MS) hoặc luyện nhanh 3 mức (22 câu).',
          'Tab 5–7 (Tự đọc phổ IR, Đọc phổ MS, Tìm chất từ hai phổ): kéo thước đọc số sóng, bấm đúng peak ion phân tử [M⁺] và kết hợp %C, %H, MS, IR để tìm ra công thức cấu tạo.',
        ]}
      />
    </div>
  );
}
