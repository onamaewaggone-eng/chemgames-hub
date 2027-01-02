import React, { useState, useEffect, useMemo, useContext } from 'react';
import { ArrowRight, Check, RotateCcw, Lightbulb, BookOpen, Box } from '../Icons';
import { TeacherPanel, EmptyFilterState, GameHUD, QuickGuideCard } from '../SharedUI';
import CurriculumFilterBar, { useCurriculumFilter } from '../CurriculumFilterBar';
import QuickCustomQuestionBar from '../shared/QuickCustomQuestionBar';
import AtomModel, { PeriodicCellVisual } from '../shared/AtomModel';
import KhoKienThuc, { KHO_ALL_DATA } from '../KhoKienThuc';
import KhungToanManHinh, { NutToanManHinh } from '../shared/KhungToanManHinh';
import { getChem3DModelById } from '../../data/chem3dCatalog';
import { playSound, useGameTimer, getChapterLabel, getShuffledOptionsBySeed, renderHintSteps } from '../../utils/helpers';
import { useIsStudentView, usePhamVi, TeacherSessionContext } from '../../utils/worksheetContext';
import { duocXemPhamVi } from '../../utils/phamVi';
import { StudentStickyActionBar, useStudentTheoryState, renderStudentTheoryDrawer } from '../shared/StudentMinimalUI';
import ThanhCau from '../shared/ThanhCau';
import { useLuuBaiLam } from '../../utils/luuBaiLam';
import { duocXemDapAn, locGoiYChoHocSinh, coTheHienBayHayNham } from '../../utils/xemDapAn';
import ChemText from '../shared/ChemText';
import { Button, OptionButton, FeedbackBanner, HintBox, Tabs } from '../shared/UiKit';
import { FEATURES, formatPointsSuffix } from '../../config/features';

const BOHR_3D_ID_BY_Z = {
  1: 'atom_bohr_h', 2: 'atom_bohr_he', 3: 'atom_bohr_li', 4: 'atom_bohr_be', 5: 'atom_bohr_b',
  6: 'atom_bohr_c', 7: 'atom_bohr_n', 8: 'atom_bohr_o', 9: 'atom_bohr_f', 10: 'atom_bohr_ne',
  11: 'atom_bohr_na', 12: 'atom_bohr_mg', 13: 'atom_bohr_al', 14: 'atom_bohr_si', 15: 'atom_bohr_p',
  16: 'atom_bohr_s', 17: 'atom_bohr_cl', 18: 'atom_bohr_ar', 19: 'atom_bohr_k', 20: 'atom_bohr_ca',
};

/**
 * Phân tích lựa chọn sai ở câu hỏi trắc nghiệm nhanh DrillGame để chỉ rõ bẫy kiến thức KNTT 2018.
 */
export function detectDrillMisconception(item, pickedOptIdx) {
  if (!item || pickedOptIdx === null || pickedOptIdx === undefined || pickedOptIdx === item.ans) {
    return null;
  }
  if (item.misconception) {
    return item.misconception.startsWith('Bẫy') ? item.misconception : `Bẫy hay nhầm: ${item.misconception}`;
  }
  const pickedText = String(item.options?.[pickedOptIdx] || '');
  const fullContext = `${item.title || ''} ${item.q || ''} ${pickedText}`;

  if (/NH₄NO₃/i.test(item.q || '') && /\+1/.test(pickedText)) {
    return 'Đừng lấy trung bình cộng số oxi hóa của hai nguyên tử N. Phải tách riêng NH₄⁺ (N = −3) và NO₃⁻ (N = +5).';
  }
  if (/ΔᵣH°|enthalpy|tỏa nhiệt|thu nhiệt/i.test(item.q || '')) {
    return 'Nhớ công thức dấu ΔᵣH°₂₉₈: theo ΔfH° lấy Sản phẩm − Chất đầu; theo E_b lấy Chất đầu − Sản phẩm (ΔᵣH° < 0 tỏa nhiệt, ΔᵣH° > 0 thu nhiệt).';
  }
  if (/Van't Hoff|thời gian.*kết thúc|phút/i.test(fullContext)) {
    return 'Lưu ý: Khi tăng nhiệt độ lên, tốc độ phản ứng TĂNG γ^n lần thì thời gian phản ứng sẽ GIẢM đi đúng γ^n lần (tỉ lệ nghịch).';
  }
  if (/xúc tác/i.test(item.q || '') && /chuyển dịch|K_?c|thuận/i.test(pickedText)) {
    return 'Bẫy Le Chatelier: Chất xúc tác giúp NHANH đạt trạng thái cân bằng hơn nhưng KHÔNG làm chuyển dịch cân bằng và KHÔNG đổi giá trị Kc.';
  }
  if (/Biuret/i.test(fullContext) && /dipeptide|Gly–Ala(?![–-])/i.test(pickedText)) {
    return 'Điều kiện phản ứng màu Biuret: peptide phải có TỪ 2 LIÊN KẾT PEPTIDE trở lên (tức từ tripeptide trở lên); dipeptide chỉ có 1 liên kết peptide nên không cho màu tím.';
  }
  if (/tráng bạc|AgNO₃\/NH₃|Tollens/i.test(fullContext) && /Saccharose/i.test(pickedText)) {
    return 'Saccharose KHÔNG có nhóm –CHO (và không mở vòng được như fructose) nên không tráng bạc (trừ khi đã đun thủy phân trước).';
  }
  if (/22,4|đkc|24,79/i.test(fullContext)) {
    return 'Theo chương trình GDPT 2018 (SGK KNTT), thể tích 1 mol khí ở đkc (25 °C, 1 bar) bằng 24,79 L/mol.';
  }
  if (/E°pin|Anode|Cathode/i.test(fullContext)) {
    return 'Nhớ quy tắc Pin Galvani KNTT: Anode là cực âm (−, E° nhỏ hơn, nơi oxi hóa); Cathode là cực dương (+, E° lớn hơn, nơi khử); E°pin = E°(+) − E°(−).';
  }

  return null;
}

/* ---------- GAME 8: LUYỆN NHANH TRỌNG TÂM 9–12 ---------- */
export default function DrillGame({ items, onScore, soundEnabled, teacherMode, isTeacher = false, globalStreak, onResetFilter, gradeFilter = 'all', onTheoryViewChange }) {
  const isStudentView = useIsStudentView();
  const phamVi = usePhamVi();
  const teacherSession = useContext(TeacherSessionContext);
  const {
    filteredItems,
    resetCurriculumFilter,
    filterProps,
  } = useCurriculumFilter(items, { gradeFilter });

  const [activeTab, setActiveTab] = useState('practice');
  const [theoryFullscreen, setTheoryFullscreen] = useState(false);
  const drillKhoNavRef = React.useRef({ goPrev: () => {}, goNext: () => {} });
  const [drillKhoNavMeta, setDrillKhoNavMeta] = useState({
    title: 'Lý thuyết',
    hasLessonNav: true,
    hasPrev: false,
    hasNext: true,
  });
  const studentTheoryState = useStudentTheoryState('theory');
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState(null);
  const [wrongPickedIndices, setWrongPickedIndices] = useState([]);
  const [tfAnswers, setTfAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [incompleteNotice, setIncompleteNotice] = useState(null);
  const [localScore, setLocalScore] = useState(0);
  const [scoredIds, setScoredIds] = useState(() => new Set());
  const timer = useGameTimer(240);

  const activeGradeNum = useMemo(() => {
    if (gradeFilter && gradeFilter !== 'all') return Number(gradeFilter);
    const grades = new Set((items || []).map((it) => Number(it.grade)).filter(Boolean));
    return grades.size === 1 ? Array.from(grades)[0] : null;
  }, [gradeFilter, items]);

  const isRoomCodeStudent = Boolean(teacherSession?.isRoomCodeStudent);
  const theoryLessons = useMemo(
    () => (
      !isRoomCodeStudent && activeGradeNum && [7, 8, 9, 10, 11, 12].includes(activeGradeNum)
        ? KHO_ALL_DATA.filter(
            (b) => b.lop === activeGradeNum && duocXemPhamVi(phamVi, { grade: b.lop, chuong: b.chuong }),
          )
        : []
    ),
    [activeGradeNum, isRoomCodeStudent, phamVi],
  );

  useEffect(() => {
    if (theoryLessons.length === 0 && activeTab === 'theory') {
      setActiveTab('practice');
    }
  }, [theoryLessons.length, activeTab]);

  useEffect(() => {
    onTheoryViewChange?.(!isStudentView && activeTab === 'theory');
    return () => onTheoryViewChange?.(false);
  }, [activeTab, isStudentView, onTheoryViewChange]);

  const baiLam = useLuuBaiLam('drill', filteredItems);
  const filterKey = useMemo(() => filteredItems.map((it) => it.id).join('|'), [filteredItems]);
  const prevFilterKeyRef = React.useRef(null);
  useEffect(() => {
    const isInitial = prevFilterKeyRef.current === null;
    prevFilterKeyRef.current = filterKey;
    setIdx(isInitial ? baiLam.savedInitialIndex : 0);
  }, [filterKey]);

  const safeIdx = filteredItems.length > 0 ? Math.min(idx, filteredItems.length - 1) : 0;
  const item = filteredItems[safeIdx];
  const currentItemId = item?.id || '';

  useEffect(() => {
    if (!currentItemId) return;
    baiLam.setLastPosition(currentItemId, safeIdx);
    const saved = baiLam.getSaved(currentItemId);
    if (saved) {
      setPicked(saved.picked ?? null);
      setWrongPickedIndices(Array.isArray(saved.wrongPickedIndices) ? saved.wrongPickedIndices : []);
      setTfAnswers(saved.tfAnswers || {});
      setSubmitted(Boolean(saved.submitted));
      setShowHint(Boolean(saved.showHint));
      setIncompleteNotice(null);
    } else {
      setPicked(null);
      setWrongPickedIndices([]);
      setTfAnswers({});
      setSubmitted(false);
      setShowHint(false);
      setIncompleteNotice(null);
    }
  }, [currentItemId]);

  const isGrade789Item = Boolean(item && [7, 8, 9].includes(Number(item.grade)));
  const isTrueFalse = item?.mode === 'true_false';
  const shuffledOptions = useMemo(
    () => (item && !isTrueFalse ? getShuffledOptionsBySeed(item.options, item.id, item.ans ?? 0) : []),
    [item, isTrueFalse],
  );
  const correctDisplayIdx = shuffledOptions.findIndex((opt) => opt.isCorrect);
  const laGiaoVien = !isStudentView;
  const isAnsweredCorrectly = Boolean(
    submitted &&
      item &&
      (isTrueFalse
        ? (item.statements || []).every((st) => tfAnswers[st.id] === st.isTrue)
        : picked !== null && Boolean(shuffledOptions[picked]?.isCorrect)),
  );
  const canViewAnswer = duocXemDapAn({ laGiaoVien, daDung: isAnsweredCorrectly });
  const isLocked = isAnsweredCorrectly || (submitted && laGiaoVien);

  if (!items || items.length === 0) return <EmptyFilterState onReset={onResetFilter} />;

  const jump = (i) => {
    const nextIdx = Math.max(0, Math.min(Number(i) || 0, Math.max(0, filteredItems.length - 1)));
    setIdx(nextIdx);
  };

  const handleRedoCurrent = () => {
    if (item?.id) baiLam.clearState(item.id);
    setPicked(null);
    setWrongPickedIndices([]);
    setTfAnswers({});
    setSubmitted(false);
    setShowHint(false);
    setIncompleteNotice(null);
  };

  const handlePick = (optIdx) => {
    if (isLocked) return;
    setPicked(optIdx);
    if (!laGiaoVien && submitted) {
      setSubmitted(false);
    }
    setIncompleteNotice(null);
    playSound('click', soundEnabled);
  };

  const handleSubmit = () => {
    if (!item || isLocked) return;
    if (isTrueFalse) {
      const statements = item.statements || [];
      const missing = statements.filter((st) => typeof tfAnswers[st.id] !== 'boolean');
      if (missing.length > 0) {
        playSound('wrong', soundEnabled);
        setIncompleteNotice(`Hãy chọn Đúng hoặc Sai cho đủ cả ${statements.length} ý (còn thiếu ${missing.length} ý).`);
        return;
      }
      setIncompleteNotice(null);
      setSubmitted(true);
      const allRight = statements.every((st) => tfAnswers[st.id] === st.isTrue);
      const tfSig = `tf:${statements.map((st) => `${st.id}:${tfAnswers[st.id]}`).join(',')}`;
      baiLam.recordState(item.id, {
        tfAnswers: { ...tfAnswers },
        submitted: true,
        result: allRight ? 'dung' : 'sai',
        showHint,
      });
      if (allRight) {
        playSound('correct', soundEnabled);
        const already = scoredIds.has(item.id);
        if (!already) {
          setScoredIds(prev => new Set(prev).add(item.id));
          if (FEATURES.scoring) {
            setLocalScore(s => s + 15);
          }
        }
        onScore(already ? 0 : 15, true, { id: item.id, topic: item.topic || item.title, title: item.title });
      } else {
        playSound('wrong', soundEnabled);
        onScore(0, false, {
          id: item.id,
          topic: item.topic || item.title,
          title: item.title,
          misconception: item.misconception || '',
          answerSignature: tfSig,
        });
      }
      return;
    }

    if (picked === null) {
      playSound('wrong', soundEnabled);
      setIncompleteNotice('Vui lòng chọn một phương án trả lời trước khi bấm Nộp bài.');
      return;
    }
    setIncompleteNotice(null);
    setSubmitted(true);
    const chosen = shuffledOptions[picked];
    const isOk = Boolean(chosen?.isCorrect);
    const nextWrongPicked = isOk
      ? wrongPickedIndices
      : Array.from(new Set([...wrongPickedIndices, picked]));
    if (!isOk) setWrongPickedIndices(nextWrongPicked);
    baiLam.recordState(item.id, {
      picked,
      wrongPickedIndices: nextWrongPicked,
      submitted: true,
      result: isOk ? 'dung' : 'sai',
      showHint,
    });
    if (isOk) {
      playSound('correct', soundEnabled);
      const already = scoredIds.has(item.id);
      if (!already) {
        setScoredIds(prev => new Set(prev).add(item.id));
        if (FEATURES.scoring) {
          setLocalScore(s => s + 15);
        }
      }
      onScore(already ? 0 : 15, true, { id: item.id, topic: item.topic || item.title, title: item.title });
    } else {
      playSound('wrong', soundEnabled);
      const misconception = detectDrillMisconception(item, chosen?.origIdx);
      onScore(0, false, {
        id: item.id,
        topic: item.topic || item.title,
        title: item.title,
        misconception,
        answerSignature: `choice:${chosen?.origIdx ?? picked}`,
      });
    }
  };

  const atomVisual3DModel = useMemo(() => {
    if (!item?.visual || item.visual.t !== 'atom') return null;
    const modelId = BOHR_3D_ID_BY_Z[Number(item.visual.p)];
    return modelId ? getChem3DModelById(modelId) : null;
  }, [item]);

  const studentTheory = !isRoomCodeStudent && theoryLessons.length > 0
    ? renderStudentTheoryDrawer({
        state: studentTheoryState,
        soundEnabled,
        tabs: [
          {
            id: 'theory',
            label: `Lý thuyết lớp ${activeGradeNum}`,
            render: () => (
              <div data-testid={`drill-theory-grade-${activeGradeNum}`}>
                <KhoKienThuc
                  inline
                  initialGrade={activeGradeNum}
                  lockGrade
                  onPractice={teacherSession?.onNavigateFromKho}
                />
              </div>
            ),
          },
        ],
      })
    : null;

  return (
    <div className="space-y-4">
      <GameHUD
        label={item ? `Lớp ${item.grade} • ${item.topic}` : 'Luyện nhanh trọng tâm'}
        title={filteredItems.length ? `Câu #${safeIdx + 1} / ${filteredItems.length}` : '0 câu'}
        subtitle={item ? getChapterLabel(item.grade, item.chapterId) : 'Chọn bài học'}
        studentLine={
          item && isGrade789Item
            ? `Câu ${safeIdx + 1}/${filteredItems.length} · ${item.topic}`
            : null
        }
        timer={timer} score={localScore} streak={globalStreak}
      />

      {!isStudentView && !isRoomCodeStudent && theoryLessons.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 bg-white rounded-2xl p-2 border border-slate-200 shadow-xs">
          <Tabs
            value={activeTab}
            onChange={(next) => {
              setActiveTab(next);
              if (next !== 'theory') setTheoryFullscreen(false);
              playSound('click', soundEnabled);
            }}
            items={[
              { id: 'practice', label: `Luyện tập (${filteredItems.length})`, testId: 'drill-tab-practice' },
              { id: 'theory', label: `Lý thuyết lớp ${activeGradeNum} (${theoryLessons.length} bài)`, testId: 'drill-tab-theory' },
            ]}
          />
          {activeTab === 'theory' && (
            <NutToanManHinh
              onClick={() => setTheoryFullscreen(true)}
              tone="light"
              teacherMode={teacherMode}
              isTeacher={isTeacher}
              testId="drill-theory-fullscreen-btn"
            />
          )}
        </div>
      )}

      {isStudentView && studentTheory && (
        <div className="flex justify-end">{studentTheory.button}</div>
      )}
      {isStudentView && studentTheory?.panel}

      {!isStudentView && !isRoomCodeStudent && activeTab === 'theory' && theoryLessons.length > 0 ? (
        <KhungToanManHinh
          isOpen={theoryFullscreen}
          onOpenChange={setTheoryFullscreen}
          title={drillKhoNavMeta.title || `Lý thuyết lớp ${activeGradeNum}`}
          hasLessonNav={drillKhoNavMeta.hasLessonNav}
          hasPrevLesson={drillKhoNavMeta.hasPrev}
          hasNextLesson={drillKhoNavMeta.hasNext}
          onPrevLesson={() => drillKhoNavRef.current?.goPrev?.()}
          onNextLesson={() => drillKhoNavRef.current?.goNext?.()}
          testId="drill-theory-fullscreen-frame"
        >
          <div data-testid={`drill-theory-grade-${activeGradeNum}`}>
            <KhoKienThuc
              inline
              initialGrade={activeGradeNum}
              lockGrade
              onPractice={teacherSession?.onNavigateFromKho}
              navControlRef={drillKhoNavRef}
              onNavMetaChange={setDrillKhoNavMeta}
            />
          </div>
        </KhungToanManHinh>
      ) : (
        <>
          <CurriculumFilterBar {...filterProps} />

          <QuickCustomQuestionBar
            gameId="drill"
            gameTitle="Luyện nhanh trọng tâm"
            teacherMode={teacherMode}
            isTeacher={isTeacher}
            onScore={onScore}
            soundEnabled={soundEnabled}
          />

          {!item ? (
            <EmptyFilterState onReset={resetCurriculumFilter} />
          ) : (
            <>
              <TeacherPanel
                enabled={teacherMode}
                items={filteredItems}
                currentIndex={safeIdx}
                onSelectIndex={jump}
                currentItem={item}
                studentAnswered={submitted}
                hideTitleUntilAnswered={isGrade789Item || Number(item?.grade) === 11 || Number(item?.grade) === 12}
              />

              <div className={`bg-white rounded-2xl ${isStudentView ? 'p-4 sm:p-5 space-y-4' : 'p-5 sm:p-6 space-y-5'} border border-slate-200 shadow-xs`}>
        {(!isStudentView || isGrade789Item) && (
        <div className="flex flex-wrap items-center gap-2">
          {!isStudentView && (
            <span className="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-900 text-xs font-extrabold">Lớp {item.grade}</span>
          )}
          <span
            data-testid="drill-lesson-label"
            className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold"
          >
            {item.topic}
          </span>
          {isGrade789Item && submitted && canViewAnswer && item.title && (
            <span
              data-testid="drill-revealed-title"
              className="px-2.5 py-1 rounded-lg bg-[#EFF6FF] border border-blue-200 text-[#1D4ED8] text-xs font-bold"
            >
              <ChemText text={item.title} />
            </span>
          )}
        </div>
        )}

        <h3 className="chem-question-text break-words"><ChemText text={item.q || item.question} /></h3>

        {item.visual?.t === 'atom' && (
          <div className="flex flex-col items-center gap-2 py-2" data-testid="drill-visual-atom">
            <AtomModel
              p={item.visual.p}
              n={item.visual.n}
              shells={item.visual.s}
              hideCountsInAria={!(submitted && canViewAnswer)}
              size={200}
              testId="drill-atom-model"
            />
            {submitted && canViewAnswer && atomVisual3DModel && teacherSession?.onOpenChem3D && (
              <Button
                variant="secondary"
                size="sm"
                data-testid="drill-atom-3d-btn"
                onClick={() => teacherSession.onOpenChem3D(atomVisual3DModel)}
                leftIcon={<Box className="w-4 h-4" />}
              >
                Xem mô hình 3D
              </Button>
            )}
          </div>
        )}

        {item.visual?.t === 'cell' && (
          <div className="flex justify-center py-2" data-testid="drill-visual-cell">
            <PeriodicCellVisual
              z={item.visual.z}
              k={item.visual.k}
              n={item.visual.n}
              m={item.visual.m}
              testId="drill-cell-card"
            />
          </div>
        )}

        {isTrueFalse ? (
          <div className="space-y-2.5" data-testid="drill-tf-area">
            {(item.statements || []).map((st) => {
              const val = tfAnswers[st.id];
              const showStmtDetail = submitted && canViewAnswer;
              const isStmtRight = showStmtDetail && val === st.isTrue;
              return (
                <div
                  key={st.id}
                  data-testid={`drill-tf-row-${st.id}`}
                  className={`rounded-xl border-2 p-3.5 space-y-2 ${
                    showStmtDetail
                      ? isStmtRight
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
                          data-testid={`drill-tf-${st.id}-${opt.bool ? 'true' : 'false'}`}
                          disabled={isLocked}
                          onClick={() => {
                            if (isLocked) return;
                            setTfAnswers((p) => ({ ...p, [st.id]: opt.bool }));
                            if (!laGiaoVien && submitted) setSubmitted(false);
                            setIncompleteNotice(null);
                            playSound('click', soundEnabled);
                          }}
                          className={`min-h-[44px] px-4 py-2 rounded-xl text-[15px] font-semibold border-2 cursor-pointer transition ${
                            val === opt.bool
                              ? 'bg-[#1B263B] text-white border-[#1B263B]'
                              : 'bg-white text-[#1B263B] border-slate-300 hover:border-[#1B263B]'
                          } ${isLocked ? 'cursor-default' : ''}`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  {showStmtDetail && (
                    <div className={`text-[14px] font-medium pt-1 border-t ${isStmtRight ? 'border-emerald-200 text-[#047857]' : 'border-red-200 text-[#B91C1C]'}`}>
                      <span className="font-bold mr-1">
                        {isStmtRight ? '✓ Đúng' : `✗ Sai (Đáp án: ${st.isTrue ? 'Đúng' : 'Sai'})`}
                      </span>
                      {st.explain && (
                        <span className="text-[#1B263B]">
                          — <ChemText text={st.explain} />
                        </span>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {shuffledOptions.map((opt, i) => {
              const letter = ['A', 'B', 'C', 'D'][i];
              const isPicked = picked === i;
              const isRight = opt.isCorrect;
              const wasWrong = wrongPickedIndices.includes(i);
              const optState = submitted && canViewAnswer
                ? isRight
                  ? 'correct'
                  : isPicked || wasWrong
                  ? 'wrong'
                  : 'muted'
                : wasWrong || (submitted && isPicked && !isRight)
                ? 'wrong'
                : 'default';
              return (
                <OptionButton
                  key={i}
                  testId={`drill-choice-${i}`}
                  letter={letter}
                  label={opt.text}
                  selected={isPicked}
                  state={optState}
                  disabled={isLocked}
                  onClick={() => handlePick(i)}
                />
              );
            })}
          </div>
        )}

        <StudentStickyActionBar isStudentView={isStudentView && !isLocked} className="flex flex-wrap items-center gap-2">
          {!isLocked && (
            <Button
              variant="primary"
              size="md"
              data-testid="drill-submit-btn"
              onClick={handleSubmit}
              leftIcon={<Check className="w-4 h-4" />}
              className={`whitespace-nowrap ${isStudentView ? 'flex-1 sm:flex-none' : ''}`}
            >
              Nộp bài
            </Button>
          )}
          <Button
            variant="secondary"
            size="md"
            data-testid="drill-reset-btn"
            onClick={() => {
              handleRedoCurrent();
              playSound('click', soundEnabled);
            }}
            leftIcon={<RotateCcw className="w-4 h-4" />}
          >
            Làm lại
          </Button>
          {item.stepByStepHint?.length > 0 && (
            <Button
              variant="amber"
              size="md"
              data-testid="drill-hint-btn"
              onClick={() => {
                setShowHint((h) => !h);
                playSound('click', soundEnabled);
              }}
              leftIcon={<Lightbulb className="w-4 h-4" />}
            >
              {showHint ? 'Ẩn gợi ý' : 'Gợi ý'}
            </Button>
          )}
        </StudentStickyActionBar>

        {showHint && item.stepByStepHint?.length > 0 && (
          <HintBox title="Gợi ý suy luận" testId="drill-hint-box">
            {renderHintSteps(locGoiYChoHocSinh(item, item.stepByStepHint, { laGiaoVien }))}
          </HintBox>
        )}

        {incompleteNotice && !submitted && (
          <FeedbackBanner tone="hint" testId="drill-feedback" title={incompleteNotice} />
        )}

        {submitted && isTrueFalse && (() => {
          const statements = item.statements || [];
          const rightCount = statements.filter((st) => tfAnswers[st.id] === st.isTrue).length;
          const allRight = rightCount === statements.length;
          return (
            <div className="space-y-3">
              <FeedbackBanner
                tone={allRight ? 'ok' : 'bad'}
                testId="drill-feedback"
                title={
                  allRight
                    ? `✓ Đúng – Chính xác cả ${statements.length}/${statements.length} ý.${formatPointsSuffix(15)}`
                    : canViewAnswer
                      ? `✗ Sai – Bạn làm đúng ${rightCount}/${statements.length} ý. Xem giải thích từng ý ở trên.`
                      : `Đúng ${rightCount} trên ${statements.length} ý`
                }
              >
                {canViewAnswer && (
                  <div className="text-[#1B263B]">
                    <b>Giải thích bản chất:</b> <ChemText text={item.coreExplanation} />
                  </div>
                )}
              </FeedbackBanner>
            </div>
          );
        })()}

        {submitted && !isTrueFalse && picked !== null && (() => {
          const pickedOpt = shuffledOptions[picked];
          const isPickedCorrect = Boolean(pickedOpt?.isCorrect);
          const pickedMisconception = !isPickedCorrect ? detectDrillMisconception(item, pickedOpt?.origIdx) : null;
          const showMisconception = Boolean(
            pickedMisconception &&
              (canViewAnswer || coTheHienBayHayNham(pickedMisconception, item, { laGiaoVien })),
          );
          const correctLetter = ['A', 'B', 'C', 'D'][correctDisplayIdx >= 0 ? correctDisplayIdx : item.ans];
          return (
          <div className="space-y-3">
            <FeedbackBanner
              tone={isPickedCorrect ? 'ok' : 'bad'}
              testId="drill-feedback"
              title={
                isPickedCorrect
                  ? `✓ Đúng – Chính xác.${formatPointsSuffix(15)}`
                  : canViewAnswer
                    ? `✗ Sai – Đáp án đúng là ${correctLetter}.`
                    : 'Chưa đúng, em chọn lại nhé'
              }
            >
              {showMisconception && (
                <div className="bg-white/80 border border-red-200 text-[#B91C1C] rounded-xl px-3 py-2 text-[15px] font-medium leading-relaxed my-1">
                  <ChemText text={pickedMisconception} />
                </div>
              )}
              {canViewAnswer && (
                <div className="text-[#1B263B]">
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
          onChangeIndex={jump}
          canRedo={submitted}
          onRedo={handleRedoCurrent}
          soundEnabled={soundEnabled}
        />
          </div>
        </>
      )}
        </>
      )}

      <QuickGuideCard steps={
        activeGradeNum && [7, 8, 9].includes(activeGradeNum)
          ? [
              `Ôn tập câu hỏi trọng tâm KHTN Lớp ${activeGradeNum} theo từng bài học SGK Kết nối tri thức.`,
              'Chọn phương án trả lời rồi bấm Nộp bài; bấm Gợi ý khi cần hướng dẫn và đọc Giải thích bản chất sau khi nộp.',
            ]
          : activeGradeNum === 10
            ? [
                'Ôn tập trọng tâm Hóa học 10 KNTT: Cấu tạo nguyên tử, Bảng tuần hoàn, Liên kết hóa học, Oxi hóa – khử, Năng lượng, Tốc độ và Nhóm Halogen.',
                'Bấm Gợi ý khi cần phân tích từng bước và xem giải thích chi tiết sau khi nộp bài.',
              ]
            : [
                'Tổng hợp các câu hỏi trọng tâm theo từng khối lớp SGK Kết nối tri thức.',
                'Chọn khối lớp ở thanh bên để lọc đúng chương trình đang học.',
              ]
      } />
    </div>
  );
}

