import React, { useState, useMemo, useContext } from 'react';
import { ArrowRight, Check, Box, RotateCcw, Lightbulb } from '../Icons';
import { GameHUD, TeacherPanel } from '../SharedUI';
import BondAnimationPlayer from '../shared/BondAnimationPlayer';
import ChemText from '../shared/ChemText';
import { DATA_LEWIS_GRADE_7 } from '../../data/grade7ReusedData';
import { getChem3DModelById } from '../../data/chem3dCatalog';
import { playSound, useGameTimer } from '../../utils/helpers';
import { useIsStudentView, TeacherSessionContext } from '../../utils/worksheetContext';
import { StudentStickyActionBar } from '../shared/StudentMinimalUI';
import { Button, Card, FeedbackBanner, OptionButton, HintBox } from '../shared/UiKit';

const FORMULA_TO_ANIM_KEY = {
  NaCl: { kind: 'ion', ma: 'NaCl' },
  MgO: { kind: 'ion', ma: 'MgO' },
  'MgCl₂': { kind: 'ion', ma: 'MgCl2' },
  'H₂': { kind: 'chung', ma: 'H2' },
  'Cl₂': { kind: 'chung', ma: 'Cl2' },
  'O₂': { kind: 'chung', ma: 'O2' },
  'N₂': { kind: 'chung', ma: 'N2' },
  'H₂O': { kind: 'chung', ma: 'H2O' },
  'NH₃': { kind: 'chung', ma: 'NH3' },
  'CO₂': { kind: 'chung', ma: 'CO2' },
};

export default function Grade7BondingPanel({
  items,
  onScore,
  soundEnabled = true,
  teacherMode = false,
  globalStreak = 0,
}) {
  const isStudentView = useIsStudentView();
  const teacherSession = useContext(TeacherSessionContext);
  const pool = useMemo(
    () => (Array.isArray(items) && items.length > 0 ? items : DATA_LEWIS_GRADE_7),
    [items],
  );

  const [idx, setIdx] = useState(0);
  const [animT, setAnimT] = useState(0);
  const [pickedKind, setPickedKind] = useState(null); // 'ionic' | 'covalent'
  const [step1Checked, setStep1Checked] = useState(false);
  const [pickedDetail, setPickedDetail] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const timer = useGameTimer(240);

  const safeIdx = Math.min(idx, Math.max(0, pool.length - 1));
  const current = pool[safeIdx] || DATA_LEWIS_GRADE_7[0];
  const animSpec = FORMULA_TO_ANIM_KEY[current.formula] || {
    kind: current.bondKind === 'ionic' ? 'ion' : 'chung',
    ma: current.bondKind === 'ionic' ? 'NaCl' : 'H2',
  };
  const hideStepSpoilers = isStudentView && !submitted;
  const isAtEnd = !hideStepSpoilers && animT >= 0.8;
  const model3d = useMemo(
    () => (current.model3dId ? getChem3DModelById(current.model3dId) : null),
    [current.model3dId],
  );

  const resetRound = () => {
    setAnimT(0);
    setPickedKind(null);
    setStep1Checked(false);
    setPickedDetail(null);
    setSubmitted(false);
    setShowHint(false);
  };

  const jump = (nextIdx) => {
    const clamped = ((Number(nextIdx) || 0) % pool.length + pool.length) % pool.length;
    setIdx(clamped);
    resetRound();
    playSound('click', soundEnabled);
  };

  const handleCheck = () => {
    if (!step1Checked) {
      if (!pickedKind) {
        playSound('wrong', soundEnabled);
        return;
      }
      setStep1Checked(true);
      playSound(pickedKind === current.bondKind ? 'correct' : 'wrong', soundEnabled);
      return;
    }
    if (pickedDetail === null) {
      playSound('wrong', soundEnabled);
      return;
    }
    setSubmitted(true);
    const ok = pickedKind === current.bondKind && pickedDetail === current.transferAnswerIdx;
    if (ok) {
      playSound('correct', soundEnabled);
      onScore?.(15, true, { id: current.id, topic: 'Bài 6. Liên kết hóa học', title: current.title });
    } else {
      playSound('wrong', soundEnabled);
      onScore?.(0, false, { id: current.id, topic: 'Bài 6. Liên kết hóa học', title: current.title });
    }
  };

  const bothRight = submitted && pickedKind === current.bondKind && pickedDetail === current.transferAnswerIdx;

  return (
    <div className="space-y-4" data-testid="grade7-bonding-game">
      <GameHUD
        label="Lớp 7 • Bài 6. Giới thiệu về liên kết hóa học"
        title={`${current.formula} (#${safeIdx + 1} / ${pool.length})`}
        subtitle="Liên kết ion & Liên kết cộng hóa trị"
        timer={timer}
        score={0}
        streak={globalStreak}
      />

      {/* Bộ chọn nhanh 10 chất (ẩn với học sinh nếu muốn gọn, hoặc luôn chọn được cho giáo viên) */}
      {!isStudentView && (
        <div className="flex flex-wrap gap-1.5 bg-white rounded-2xl p-2.5 border border-slate-200 shadow-xs">
          {pool.map((item, i) => (
            <button
              key={item.id}
              type="button"
              data-testid={`g7-bond-pick-${item.formula}`}
              onClick={() => jump(i)}
              className={`min-h-[36px] px-3 rounded-xl text-[13px] font-extrabold border cursor-pointer transition ${
                safeIdx === i
                  ? 'bg-[#1B263B] text-white border-[#1B263B]'
                  : 'bg-slate-50 text-[#1B263B] border-slate-200 hover:bg-slate-100'
              }`}
            >
              <ChemText text={item.formula} />
            </button>
          ))}
        </div>
      )}

      <TeacherPanel
        enabled={teacherMode}
        items={pool}
        currentIndex={safeIdx}
        onSelectIndex={jump}
        currentItem={current}
        studentAnswered={submitted}
        hideTitleUntilAnswered
      />

      {/* Khung hoạt họa electron tạo liên kết (cả 10 chất lớp 7, không hiện 3 dòng pt ion) */}
      <Card padding="md" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="chem-question-text text-[#1B263B]" data-testid="g7-bond-title">
              <ChemText
                text={
                  submitted
                    ? `${current.title} (${current.name})`
                    : `Liên kết hóa học trong ${current.formula} (${current.name})`
                }
              />
            </h3>
          </div>
        </div>

        <div className="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-3 sm:p-4 space-y-3">
          <BondAnimationPlayer
            kind={animSpec.kind}
            ma={animSpec.ma}
            showEquations={false}
            hideControls={hideStepSpoilers}
            beforeBtnTestId="g7-bond-prev-step"
            afterBtnTestId="g7-bond-next-step"
            testId="g7-bond-anim"
            onProgressChange={(val) => setAnimT(val)}
            soundEnabled={soundEnabled}
          />

          {hideStepSpoilers && (
            <p className="text-[15px] text-[#1B263B] text-center leading-relaxed" data-testid="g7-bond-step-desc">
              Quan sát số electron lớp ngoài cùng của các nguyên tử trước khi tạo liên kết để trả lời hai câu hỏi bên dưới. Sau khi kiểm tra xong, em có thể bấm xem hoạt họa chuyển / góp chung electron.
            </p>
          )}

          {isAtEnd && (
            <div className="rounded-xl bg-[#EFF6FF] border border-blue-200 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
              <div className="text-[14px] font-bold text-[#1D4ED8]" data-testid="g7-bond-noble-note">
                <ChemText text={current.nobleGasSummary} />
              </div>
              {model3d && teacherSession?.onOpenChem3D && (
                <Button
                  variant="secondary"
                  size="sm"
                  data-testid="g7-bond-open-3d"
                  onClick={() => teacherSession.onOpenChem3D(model3d)}
                  leftIcon={<Box className="w-4 h-4" />}
                >
                  {current.model3dLabel || 'Xem 3D'}
                </Button>
              )}
            </div>
          )}
        </div>

        {/* Câu hỏi đi kèm: chỉ hiện câu 2 sau khi đã kiểm tra câu 1 */}
        <div className="space-y-3 pt-1 border-t border-slate-200">
          <div>
            <div className="text-[15px] font-bold text-[#1B263B] mb-2">
              1. Liên kết trong <ChemText text={current.formula} /> là loại liên kết nào?
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {[
                { id: 'ionic', label: 'Liên kết ion (nhường – nhận electron)' },
                { id: 'covalent', label: 'Liên kết cộng hóa trị (dùng chung electron)' },
              ].map((opt) => {
                const active = pickedKind === opt.id;
                const right = step1Checked && opt.id === current.bondKind;
                const wrong = step1Checked && active && opt.id !== current.bondKind;
                return (
                  <OptionButton
                    key={opt.id}
                    letter={opt.id === 'ionic' ? 'A' : 'B'}
                    selected={active && !step1Checked}
                    state={right ? 'correct' : wrong ? 'wrong' : 'default'}
                    disabled={step1Checked}
                    data-testid={`g7-bond-kind-${opt.id}`}
                    onClick={() => { setPickedKind(opt.id); playSound('click', soundEnabled); }}
                  >
                    {opt.label}
                  </OptionButton>
                );
              })}
            </div>
            {step1Checked && !submitted && (
              <div
                data-testid="g7-bond-step1-feedback"
                className={`mt-2 text-[14px] font-bold ${pickedKind === current.bondKind ? 'text-[#047857]' : 'text-[#B91C1C]'}`}
              >
                {pickedKind === current.bondKind
                  ? '✓ Đúng loại liên kết. Trả lời tiếp câu 2 bên dưới:'
                  : `✗ Chưa đúng – Đây là ${current.bondKind === 'ionic' ? 'liên kết ion' : 'liên kết cộng hóa trị'}. Trả lời tiếp câu 2 bên dưới:`}
              </div>
            )}
          </div>

          {step1Checked && (
            <div data-testid="g7-bond-q2">
              <div className="text-[15px] font-bold text-[#1B263B] mb-2">
                2. <ChemText text={current.transferQuestion} />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {current.transferOptions.map((txt, oIdx) => {
                  const active = pickedDetail === oIdx;
                  const right = submitted && oIdx === current.transferAnswerIdx;
                  const wrong = submitted && active && oIdx !== current.transferAnswerIdx;
                  return (
                    <OptionButton
                      key={oIdx}
                      letter={String.fromCharCode(65 + oIdx)}
                      selected={active && !submitted}
                      state={right ? 'correct' : wrong ? 'wrong' : 'default'}
                      disabled={submitted}
                      data-testid={`g7-bond-detail-${oIdx}`}
                      onClick={() => { setPickedDetail(oIdx); playSound('click', soundEnabled); }}
                    >
                      <ChemText text={txt} />
                    </OptionButton>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <StudentStickyActionBar isStudentView={isStudentView && !submitted} className="flex flex-wrap items-center gap-2 pt-1">
          {!submitted ? (
            <Button
              variant="primary"
              size="md"
              data-testid="g7-bond-check"
              onClick={handleCheck}
              leftIcon={<Check className="w-4 h-4" />}
            >
              Kiểm tra
            </Button>
          ) : (
            <Button
              variant="secondary"
              size="md"
              onClick={resetRound}
              leftIcon={<RotateCcw className="w-4 h-4" />}
            >
              Làm lại
            </Button>
          )}
          {!submitted && (
            <Button
              variant="amber"
              size="md"
              data-testid="g7-bond-hint-btn"
              onClick={() => { setShowHint((h) => !h); playSound('click', soundEnabled); }}
              leftIcon={<Lightbulb className="w-4 h-4" />}
            >
              {showHint ? 'Ẩn gợi ý' : 'Gợi ý'}
            </Button>
          )}
          <Button
            variant={submitted ? 'primary' : 'secondary'}
            size="md"
            data-testid="g7-bond-next"
            onClick={() => jump(safeIdx + 1)}
            rightIcon={<ArrowRight className="w-4 h-4" />}
            className="ml-auto"
          >
            Câu tiếp
          </Button>
        </StudentStickyActionBar>

        {showHint && !submitted && (
          <HintBox title="Gợi ý" testId="g7-bond-hint-box">
            <ChemText text={current.steps[0]?.desc || 'Xét xem hai nguyên tố là kim loại – phi kim hay phi kim – phi kim.'} />
          </HintBox>
        )}

        {submitted && (
          <FeedbackBanner
            type={bothRight ? 'correct' : 'wrong'}
            title={bothRight ? 'Đúng.' : 'Chưa đúng'}
            data-testid="g7-bond-feedback"
          >
            <p>
              <ChemText text={current.coreExplanation} />
            </p>
          </FeedbackBanner>
        )}
      </Card>
    </div>
  );
}
