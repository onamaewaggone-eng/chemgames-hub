import React, { useState, useEffect, useMemo } from 'react';
import { Check, ArrowRight, RotateCcw, Volume2, BookOpen, GraduationCap } from '../Icons';
import { GameHUD, TeacherPanel } from '../SharedUI';
import { speakEnglish, StructureZoomModal } from '../shared/StructureView';
import ChemText from '../shared/ChemText';
import { DATA_NOMENCLATURE_GRADE_7 } from '../../data/grade7ReusedData';
import { playSound, useGameTimer } from '../../utils/helpers';
import { useIsStudentView } from '../../utils/worksheetContext';
import { duocXemDapAn } from '../../utils/xemDapAn';
import { StudentStickyActionBar } from '../shared/StudentMinimalUI';
import { Button, Card, Tabs, FeedbackBanner } from '../shared/UiKit';
import KhungToanManHinh, { NutToanManHinh } from '../shared/KhungToanManHinh';
import { DANH_PHAP_BY_ID, DanhPhapChatCard } from './DanhPhapLearnSection';

const SUB_MAP = { '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4', '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9' };

function normalizeFormula(s) {
  return String(s || '')
    .trim()
    .replace(/[₀₁₂₃₄₅₆₇₈₉]/g, (ch) => SUB_MAP[ch] || ch)
    .replace(/\s+/g, '');
}

function normalizeName(s) {
  return String(s || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

function shuffleRandom(arr) {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export default function Grade7NomenclaturePanel({
  items,
  onScore,
  soundEnabled = true,
  teacherMode = false,
  isTeacher = false,
  globalStreak = 0,
  onBackHome,
  onGradeChange,
  onResetFilter,
  lockedGrade = null,
  allowedGrades = [7, 8, 9, 10, 11, 12],
  onTheoryViewChange,
  LearnRulesPanelComponent = null,
}) {
  const isStudentView = useIsStudentView();
  const basePool = useMemo(
    () => (Array.isArray(items) && items.length > 0 ? items : DATA_NOMENCLATURE_GRADE_7),
    [items],
  );

  // Mục 2: Mặc định ở lớp 7 mở tab 1 với giáo viên; học sinh vào bằng mã lớp vào thẳng luyện tập
  const [setupTab, setSetupTab] = useState(() => (!isStudentView && (isTeacher || teacherMode) ? 'learn' : 'practice'));
  const [theoryFullscreen, setTheoryFullscreen] = useState(false);
  const [activeLessonId, setActiveLessonId] = useState('les_7');
  const [zoomData, setZoomData] = useState(null);

  const [scope, setScope] = useState('all'); // 'all' | 'element' | 'compound'
  const [mode, setMode] = useState('sym_to_name'); // 'sym_to_name' | 'name_to_sym' | 'match'
  const [idx, setIdx] = useState(0);
  const [typed, setTyped] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [isRight, setIsRight] = useState(false);

  // Ghép cặp 6 cặp / lượt
  const [matchRound, setMatchRound] = useState(0);
  const [selLeft, setSelLeft] = useState(null);
  const [matchedIds, setMatchedIds] = useState([]);
  const [wrongPair, setWrongPair] = useState(null);

  const timer = useGameTimer(240);

  const isLearnView = !isStudentView && setupTab === 'learn';

  useEffect(() => {
    onTheoryViewChange?.(isLearnView);
    return () => onTheoryViewChange?.(false);
  }, [isLearnView, onTheoryViewChange]);

  const pool = useMemo(() => {
    if (scope === 'all') return basePool;
    const sub = basePool.filter((it) => it.category === scope);
    return sub.length > 0 ? sub : basePool;
  }, [basePool, scope]);

  const safeIdx = Math.min(idx, Math.max(0, pool.length - 1));
  const current = pool[safeIdx] || DATA_NOMENCLATURE_GRADE_7[0];

  const matchSet = useMemo(() => {
    const count = Math.min(6, pool.length);
    const left = shuffleRandom(pool).slice(0, count);
    let right = shuffleRandom(left);
    if (count > 1 && right.every((it, i) => it.id === left[i].id)) {
      right = [...right.slice(1), right[0]];
    }
    return { left, right };
  }, [pool, matchRound]);

  const resetInput = () => {
    setTyped('');
    setSubmitted(false);
    setIsRight(false);
  };

  const jump = (nextIdx) => {
    const clamped = ((Number(nextIdx) || 0) % pool.length + pool.length) % pool.length;
    setIdx(clamped);
    resetInput();
    playSound('click', soundEnabled);
  };

  const handleCheck = (e) => {
    e?.preventDefault?.();
    if (!typed.trim()) {
      playSound('wrong', soundEnabled);
      return;
    }
    let ok = false;
    if (mode === 'sym_to_name') {
      ok = normalizeName(typed) === normalizeName(current.answer);
    } else {
      ok = normalizeFormula(typed) === normalizeFormula(current.formula);
    }
    setSubmitted(true);
    setIsRight(ok);
    if (ok) {
      playSound('correct', soundEnabled);
      onScore?.(10, true, { id: current.id, topic: 'Danh pháp lớp 7', title: current.title });
    } else {
      playSound('wrong', soundEnabled);
      onScore?.(0, false, { id: current.id, topic: 'Danh pháp lớp 7', title: current.title });
    }
  };

  const handleMatchRight = (rightItem) => {
    if (!selLeft || matchedIds.includes(rightItem.id)) return;
    if (selLeft.id === rightItem.id) {
      setMatchedIds((prev) => [...prev, rightItem.id]);
      setSelLeft(null);
      playSound('correct', soundEnabled);
      onScore?.(10, true, { id: rightItem.id, topic: 'Danh pháp lớp 7', title: rightItem.title });
    } else {
      setWrongPair(`${selLeft.id}_${rightItem.id}`);
      playSound('wrong', soundEnabled);
      setTimeout(() => setWrongPair(null), 400);
    }
  };

  if (isLearnView) {
    return (
      <div className="space-y-4" data-testid="grade7-nomenclature-game">
        <div className="max-w-4xl mx-auto bg-white rounded-3xl p-5 sm:p-7 border border-slate-200 shadow-lg space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-2xl sm:text-3xl font-black text-[#1B263B]">Danh pháp hóa học</h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                Học cách gọi tên theo từng lớp, nghe phát âm, rồi luyện tập.
              </p>
            </div>
            {onBackHome && (
              <button
                type="button"
                onClick={onBackHome}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs px-3.5 py-2 rounded-xl cursor-pointer"
              >
                Quay lại Hub
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 bg-slate-100 p-1.5 rounded-2xl">
            <div className="grid grid-cols-2 gap-2 flex-1 min-w-[260px]">
              <button
                type="button"
                data-testid="g7-nom-tab-learn"
                onClick={() => { setSetupTab('learn'); playSound('click', soundEnabled); }}
                className="py-2.5 px-3 rounded-xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 transition cursor-pointer bg-white text-[#1B263B] shadow-xs"
              >
                <BookOpen className="w-4 h-4 text-[#C93C1B]" /> 1. Học quy tắc đặt tên
              </button>
              <button
                type="button"
                data-testid="g7-nom-tab-practice"
                onClick={() => { setSetupTab('practice'); setTheoryFullscreen(false); playSound('click', soundEnabled); }}
                className="py-2.5 px-3 rounded-xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 transition cursor-pointer text-slate-600 hover:text-[#1B263B]"
              >
                <GraduationCap className="w-4 h-4 text-[#C93C1B]" /> 2. Luyện tập ({basePool.length} mục)
              </button>
            </div>
            <NutToanManHinh
              onClick={() => setTheoryFullscreen(true)}
              tone="light"
              teacherMode={teacherMode}
              isTeacher={isTeacher}
              testId="g7-nom-fullscreen-btn"
            />
          </div>

          {LearnRulesPanelComponent && (
            <KhungToanManHinh
              isOpen={theoryFullscreen}
              onOpenChange={setTheoryFullscreen}
              title="Danh pháp hóa học lớp 7 · Học quy tắc đặt tên"
              testId="g7-nom-fullscreen-frame"
            >
              <LearnRulesPanelComponent
                activeLessonId={activeLessonId}
                onSelectLesson={setActiveLessonId}
                items={basePool}
                soundEnabled={soundEnabled}
                allowedGrades={lockedGrade !== null ? [Number(lockedGrade)] : allowedGrades}
                onResetFilter={onResetFilter}
                onGradeChange={onGradeChange}
                onPracticeGrade7={() => {
                  setTheoryFullscreen(false);
                  setSetupTab('practice');
                  playSound('click', soundEnabled);
                }}
                onZoomItem={(d) => { setZoomData(d); playSound('click', soundEnabled); }}
              />
            </KhungToanManHinh>
          )}
        </div>
        <StructureZoomModal data={zoomData} onClose={() => setZoomData(null)} soundEnabled={soundEnabled} />
      </div>
    );
  }

  return (
    <div className="space-y-4" data-testid="grade7-nomenclature-game">
      {!isStudentView && (
        <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1.5 rounded-2xl">
          <button
            type="button"
            data-testid="g7-nom-tab-learn"
            onClick={() => { setSetupTab('learn'); playSound('click', soundEnabled); }}
            className="py-2.5 px-3 rounded-xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 transition cursor-pointer text-slate-600 hover:text-[#1B263B]"
          >
            <BookOpen className="w-4 h-4 text-[#C93C1B]" /> 1. Học quy tắc đặt tên
          </button>
          <button
            type="button"
            data-testid="g7-nom-tab-practice"
            onClick={() => { setSetupTab('practice'); playSound('click', soundEnabled); }}
            className="py-2.5 px-3 rounded-xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 transition cursor-pointer bg-white text-[#1B263B] shadow-xs"
          >
            <GraduationCap className="w-4 h-4 text-[#C93C1B]" /> 2. Luyện tập ({basePool.length} mục)
          </button>
        </div>
      )}

      <GameHUD
        label="Lớp 7 • Kí hiệu nguyên tố & Công thức hợp chất"
        title={mode === 'match' ? `Ghép cặp (${matchedIds.length}/${matchSet.left.length})` : `Mục #${safeIdx + 1} / ${pool.length}`}
        subtitle="32 nguyên tố & 31 hợp chất chuẩn quốc tế"
        timer={timer}
        score={0}
        streak={globalStreak}
      />

      <div className="flex flex-wrap items-center justify-between gap-2 bg-white rounded-2xl p-2.5 border border-slate-200 shadow-xs">
        <Tabs
          value={mode}
          onChange={(next) => {
            setMode(next);
            resetInput();
            setSelLeft(null);
            setMatchedIds([]);
            playSound('click', soundEnabled);
          }}
          items={[
            { id: 'sym_to_name', label: 'Kí hiệu / CT → Tên', testId: 'g7-nom-mode-s2n' },
            { id: 'name_to_sym', label: 'Tên → Kí hiệu / CT', testId: 'g7-nom-mode-n2s' },
            { id: 'match', label: 'Ghép cặp hai chiều', testId: 'g7-nom-mode-match' },
          ]}
        />

        {!isStudentView && (
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'all', label: 'Tất cả (63)' },
              { id: 'element', label: 'Nguyên tố (32)' },
              { id: 'compound', label: 'Hợp chất (31)' },
            ].map((sc) => (
              <button
                key={sc.id}
                type="button"
                data-testid={`g7-nom-scope-${sc.id}`}
                onClick={() => {
                  setScope(sc.id);
                  setIdx(0);
                  setMatchRound(0);
                  setMatchedIds([]);
                  resetInput();
                  playSound('click', soundEnabled);
                }}
                className={`min-h-[36px] px-3 rounded-xl text-[13px] font-bold border cursor-pointer transition ${
                  scope === sc.id
                    ? 'bg-[#1B263B] text-white border-[#1B263B]'
                    : 'bg-slate-50 text-[#1B263B] border-slate-200 hover:bg-slate-100'
                }`}
              >
                {sc.label}
              </button>
            ))}
          </div>
        )}
      </div>

      <TeacherPanel
        enabled={teacherMode}
        items={pool}
        currentIndex={safeIdx}
        onSelectIndex={jump}
        currentItem={current}
        studentAnswered={submitted}
        getItemLabel={(it, i) => `#${i + 1} ${mode === 'sym_to_name' ? it.formula : it.answer}`}
        closedLabel={`#${safeIdx + 1} ${mode === 'sym_to_name' ? current.formula : current.answer}`}
      />

      {mode === 'match' ? (
        <Card padding="md" className="space-y-4">
          <div className="text-[15px] font-bold text-[#1B263B]">
            Chọn một kí hiệu/công thức bên trái, rồi chọn đúng tên tiếng Anh tương ứng bên phải:
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-2">
              {matchSet.left.map((it) => {
                const done = matchedIds.includes(it.id);
                const selected = selLeft?.id === it.id;
                return (
                  <button
                    key={it.id}
                    type="button"
                    disabled={done}
                    onClick={() => { setSelLeft(it); playSound('click', soundEnabled); }}
                    className={`w-full min-h-[46px] px-4 py-2 rounded-xl border-2 text-left font-extrabold text-[16px] cursor-pointer transition ${
                      done
                        ? 'bg-[#ECFDF5] border-[#047857] text-[#047857] opacity-70'
                        : selected
                          ? 'bg-[#1B263B] border-[#1B263B] text-white'
                          : 'bg-white border-slate-300 text-[#1B263B] hover:border-[#1B263B]'
                    }`}
                  >
                    <ChemText text={it.formula} />
                  </button>
                );
              })}
            </div>
            <div className="space-y-2">
              {matchSet.right.map((it) => {
                const done = matchedIds.includes(it.id);
                const isWrong = wrongPair?.endsWith(`_${it.id}`);
                return (
                  <div
                    key={it.id}
                    className={`flex items-center rounded-xl border-2 transition ${
                      done
                        ? 'bg-[#ECFDF5] border-[#047857] text-[#047857] opacity-70'
                        : isWrong
                          ? 'bg-[#FEF2F2] border-[#B91C1C] text-[#B91C1C]'
                          : 'bg-slate-50 border-slate-200 hover:border-[#1B263B] text-[#1B263B]'
                    }`}
                  >
                    <button
                      type="button"
                      disabled={done}
                      onClick={() => handleMatchRight(it)}
                      className="flex-1 min-h-[46px] px-4 py-2 text-left font-bold text-[15px] cursor-pointer"
                    >
                      {it.answer}
                    </button>
                    <button
                      type="button"
                      onClick={() => speakEnglish(it.answer)}
                      className="mr-2 p-2 rounded-lg hover:bg-white text-slate-600 cursor-pointer"
                      aria-label={`Nghe phát âm ${it.answer}`}
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {matchedIds.length === matchSet.left.length && (
            <div className="flex flex-wrap items-center justify-between gap-2 bg-[#ECFDF5] border border-emerald-200 rounded-xl p-3">
              <span className="font-bold text-[#047857] text-[15px]">Hoàn thành lượt ghép cặp.</span>
              <Button
                variant="primary"
                size="sm"
                onClick={() => { setMatchRound((r) => r + 1); setMatchedIds([]); setSelLeft(null); }}
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                Lượt mới
              </Button>
            </div>
          )}
        </Card>
      ) : (
        <Card padding="md" className="space-y-4">
          <form onSubmit={handleCheck} className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-[13px] font-bold uppercase tracking-wide text-[#475569]">
                  {mode === 'sym_to_name' ? 'Viết tên quốc tế tương ứng' : 'Viết kí hiệu / công thức hóa học'}
                </div>
                <div className="text-3xl font-extrabold text-[#1B263B] mt-1" data-testid="g7-nom-target">
                  {mode === 'sym_to_name' ? <ChemText text={current.formula} /> : current.answer}
                </div>
              </div>
              {mode === 'name_to_sym' && (
                <button
                  type="button"
                  onClick={() => speakEnglish(current.answer)}
                  className="min-h-[44px] px-3 rounded-xl border border-slate-300 bg-white text-[#1B263B] font-bold text-[14px] flex items-center gap-1.5 cursor-pointer hover:bg-slate-50"
                >
                  <Volume2 className="w-4 h-4" /> Nghe
                </button>
              )}
            </div>

            <div className="space-y-1.5">
              <input
                type="text"
                value={typed}
                disabled={submitted && (isRight || !isStudentView)}
                onChange={(e) => {
                  setTyped(e.target.value);
                  if (isStudentView && submitted && !isRight) setSubmitted(false);
                }}
                data-testid="g7-nom-input"
                placeholder={
                  mode === 'sym_to_name'
                    ? 'Nhập tên tiếng Anh của nguyên tố hoặc hợp chất...'
                    : 'Nhập kí hiệu hóa học hoặc công thức...'
                }
                className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border-2 border-slate-300 focus:border-[#1B263B] outline-none text-[16px] font-semibold text-[#1B263B]"
              />
              {mode === 'name_to_sym' && (
                <div className="text-[13px] text-[#475569]">
                  Có thể nhập số thường cho chỉ số dưới. Chú ý viết đúng chữ hoa, chữ thường của kí hiệu.
                </div>
              )}
            </div>

            <StudentStickyActionBar isStudentView={isStudentView && !(submitted && isRight)} className="flex flex-wrap items-center gap-2">
              {!(submitted && (isRight || !isStudentView)) ? (
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  data-testid="g7-nom-check"
                  leftIcon={<Check className="w-4 h-4" />}
                >
                  Kiểm tra
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="secondary"
                  size="md"
                  onClick={resetInput}
                  leftIcon={<RotateCcw className="w-4 h-4" />}
                >
                  Làm lại
                </Button>
              )}
              <Button
                type="button"
                variant={submitted ? 'primary' : 'secondary'}
                size="md"
                data-testid="g7-nom-next"
                onClick={() => jump(safeIdx + 1)}
                rightIcon={<ArrowRight className="w-4 h-4" />}
                className="ml-auto"
              >
                Câu tiếp
              </Button>
            </StudentStickyActionBar>
          </form>

          {submitted && (() => {
            const canViewAnswer = duocXemDapAn({ laGiaoVien: !isStudentView, daDung: isRight });
            return (
            <div className="space-y-3">
              <FeedbackBanner
                type={isRight ? 'correct' : 'wrong'}
                title={
                  isRight
                    ? 'Đúng.'
                    : canViewAnswer
                      ? 'Chưa đúng'
                      : 'Chưa đúng, em sửa rồi nộp lại nhé'
                }
                data-testid="g7-nom-feedback"
              >
                {canViewAnswer && (
                  <p>
                    <ChemText text={`Đáp án đúng: ${current.formula} — ${current.answer}. ${current.coreExplanation}`} />
                  </p>
                )}
              </FeedbackBanner>
              {canViewAnswer && DANH_PHAP_BY_ID[current.id] && (
                <DanhPhapChatCard
                  chat={DANH_PHAP_BY_ID[current.id]}
                  onZoomSvg={(d) => { setZoomData(d); playSound('click', soundEnabled); }}
                  soundEnabled={soundEnabled}
                />
              )}
            </div>
            );
          })()}
        </Card>
      )}
      <StructureZoomModal data={zoomData} onClose={() => setZoomData(null)} soundEnabled={soundEnabled} />
    </div>
  );
}
