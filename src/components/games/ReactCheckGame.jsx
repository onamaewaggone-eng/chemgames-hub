import React, { useState, useMemo } from 'react';
import { ArrowRight, Check, RotateCcw, BookOpen, X } from '../Icons';
import { GameHUD, TeacherPanel, EmptyFilterState } from '../SharedUI';
import CurriculumFilterBar, { useCurriculumFilter } from '../CurriculumFilterBar';
import ChemText from '../shared/ChemText';
import {
  REACT_TYPE_META,
  ACTIVITY_SERIES_LIST,
  SOLUBILITY_TABLE_LINES,
  inferReactCheckVisuals,
} from '../../data/reactCheckData';
import { playSound, useGameTimer } from '../../utils/helpers';
import { useIsStudentView } from '../../utils/worksheetContext';
import { StudentStickyActionBar } from '../shared/StudentMinimalUI';
import ThanhCau from '../shared/ThanhCau';
import { useLuuBaiLam } from '../../utils/luuBaiLam';
import { duocXemDapAn } from '../../utils/xemDapAn';
import { Button, Card, FeedbackBanner, OptionButton } from '../shared/UiKit';

const GRADE8_SIGN_IDS = ['ket_tua', 'khi', 'muoi_nuoc', 'kim_loai'];

/**
 * Ống nghiệm SVG dùng chung phong cách LabGame (nền sáng, viền rõ, kết tủa/khí/thanh kim loại/lớp ester).
 */
function MiniTestTubeSvg({ label, visual, isResult = false }) {
  const liquid = visual?.liquid || '#F1F5F9';
  const precip = visual?.precip || visual?.solid || null;
  const gas = Boolean(visual?.gas);
  const metalStrip = visual?.metalStrip || visual?.metal || null;
  const metalCoating = visual?.metalCoating || null;
  const mirror = Boolean(visual?.mirror);
  const esterLayer = Boolean(visual?.esterLayer);

  return (
    <div className="flex flex-col items-center gap-1.5 min-w-[96px]">
      <svg
        viewBox="0 0 88 128"
        className="w-[84px] h-[120px] select-none"
        role="img"
        aria-label={label}
      >
        <defs>
          <clipPath id={`rc-tube-${isResult ? 'res' : label.replace(/[^a-zA-Z0-9]/g, '')}`}>
            <path d="M 24 16 L 24 92 A 20 20 0 0 0 64 92 L 64 16 Z" />
          </clipPath>
        </defs>

        {/* Nền ống nghiệm */}
        <path
          d="M 24 16 L 24 92 A 20 20 0 0 0 64 92 L 64 16 Z"
          fill="#FFFFFF"
          stroke="#64748B"
          strokeWidth="2.2"
        />

        <g clipPath={`url(#rc-tube-${isResult ? 'res' : label.replace(/[^a-zA-Z0-9]/g, '')})`}>
          {/* Dung dịch */}
          {liquid && (
            <rect x="22" y="54" width="44" height="62" fill={liquid} />
          )}

          {/* Lớp ester tách lớp nổi lên trên */}
          {esterLayer && (
            <rect x="22" y="45" width="44" height="11" fill="#FDE68A" stroke="#D97706" strokeWidth="1" />
          )}

          {/* Lớp tráng bạc bám thành ống */}
          {mirror && (
            <path
              d="M 25 56 L 25 92 A 19 19 0 0 0 63 92 L 63 56"
              fill="none"
              stroke="#94A3B8"
              strokeWidth="4.5"
            />
          )}

          {/* Thanh kim loại + lớp bám mới */}
          {metalStrip && (
            <>
              <rect x="39" y="26" width="10" height="76" rx="2" fill={metalStrip} stroke="#334155" strokeWidth="1" />
              {metalCoating && (
                <rect x="37" y="58" width="14" height="44" rx="2" fill={metalCoating} stroke="#1E293B" strokeWidth="1" />
              )}
            </>
          )}

          {/* Kết tủa lắng đáy */}
          {precip && (
            <path
              d="M 24 94 Q 44 88 64 94 L 64 114 L 24 114 Z"
              fill={precip}
              stroke="#94A3B8"
              strokeWidth="1.2"
            />
          )}

          {/* Bọt khí bay lên */}
          {gas && (
            <g fill="#FFFFFF" stroke="#0284C7" strokeWidth="1.3">
              <circle cx="36" cy="84" r="3" />
              <circle cx="48" cy="74" r="3.6" />
              <circle cx="40" cy="62" r="2.8" />
              <circle cx="51" cy="48" r="3.2" />
              <circle cx="42" cy="36" r="2.5" />
            </g>
          )}
        </g>

        {/* Miệng ống nghiệm */}
        <rect x="19" y="12" width="50" height="5" rx="2.5" fill="#E2E8F0" stroke="#64748B" strokeWidth="1.8" />
        {/* Phản chiếu thủy tinh */}
        <line x1="29" y1="22" x2="29" y2="88" stroke="#FFFFFF" strokeWidth="2" opacity="0.7" />
      </svg>
      <div className="text-[13px] font-bold text-[#1B263B] text-center max-w-[130px] leading-snug">
        <ChemText text={label} />
      </div>
    </div>
  );
}

/**
 * Xây danh sách 4 lựa chọn dấu hiệu cho Bước 2 theo đúng quy tắc Lớp 8 và Lớp 9.
 * TUYỆT ĐỐI không bao giờ đưa 'khong' ("Không phản ứng") vào Bước 2.
 */
export function buildSignOptionsForItem(item) {
  if (!item || item.grade !== 9) {
    return GRADE8_SIGN_IDS.map((id) => REACT_TYPE_META[id]);
  }
  const all9 = ['ket_tua', 'khi', 'muoi_nuoc', 'kim_loai', 'doi_mau', 'mui_thom'];
  const correct = all9.includes(item.kind) ? item.kind : 'ket_tua';

  const distractors = all9.filter((k) => {
    if (k === correct) return false;
    if ((correct === 'kim_loai' || correct === 'muoi_nuoc') && k === 'doi_mau') return false;
    if (correct === 'mui_thom' && k === 'muoi_nuoc') return false;
    return true;
  });

  let hash = 0;
  for (let i = 0; i < (item.id || '').length; i += 1) hash = (hash * 31 + item.id.charCodeAt(i)) % 997;
  const picked = [];
  const pool = [...distractors];
  while (picked.length < 3 && pool.length > 0) {
    const pickIdx = hash % pool.length;
    picked.push(pool.splice(pickIdx, 1)[0]);
    hash = (hash * 17 + 7) % 997;
  }
  const finalIds = [correct, ...picked];
  for (let i = finalIds.length - 1; i > 0; i -= 1) {
    hash = (hash * 29 + 13) % 997;
    const j = hash % (i + 1);
    [finalIds[i], finalIds[j]] = [finalIds[j], finalIds[i]];
  }
  return finalIds.map((id) => REACT_TYPE_META[id]);
}

export default function ReactCheckGame({
  items,
  onScore,
  soundEnabled = true,
  teacherMode = false,
  globalStreak = 0,
  onResetFilter,
  gradeFilter = 'all',
}) {
  const isStudentView = useIsStudentView();
  const { filteredItems, filterProps } = useCurriculumFilter(items, { gradeFilter });

  const [idx, setIdx] = useState(0);
  const [step1Pick, setStep1Pick] = useState(null); // 'yes' | 'no'
  const [step1Checked, setStep1Checked] = useState(false);
  const [step2Pick, setStep2Pick] = useState(null); // kind id
  const [submitted, setSubmitted] = useState(false);
  const [openRef, setOpenRef] = useState(null); // 'activity' | 'solubility' | null
  const timer = useGameTimer(240);

  const pool = filteredItems.length > 0 ? filteredItems : (items || []);
  const baiLam = useLuuBaiLam('react_check', pool);
  const safeIdx = Math.min(idx, Math.max(0, pool.length - 1));
  const current = pool[safeIdx] || pool[0];
  const currentId = current?.id || '';

  React.useEffect(() => {
    if (!currentId) return;
    baiLam.setLastPosition(currentId, safeIdx);
    const saved = baiLam.getSaved(currentId);
    if (saved) {
      setStep1Pick(saved.step1Pick ?? null);
      setStep1Checked(Boolean(saved.step1Checked));
      setStep2Pick(saved.step2Pick ?? null);
      setSubmitted(Boolean(saved.submitted));
    } else {
      setStep1Pick(null);
      setStep1Checked(false);
      setStep2Pick(null);
      setSubmitted(false);
    }
  }, [currentId]);

  if (!items || items.length === 0) return <EmptyFilterState onReset={onResetFilter} />;

  const visuals = useMemo(() => inferReactCheckVisuals(current), [current]);
  const signOptions = useMemo(() => buildSignOptionsForItem(current), [current]);

  const resetRound = () => {
    if (current?.id) baiLam.clearState(current.id);
    setStep1Pick(null);
    setStep1Checked(false);
    setStep2Pick(null);
    setSubmitted(false);
  };

  const jump = (nextIdx) => {
    const clamped = Math.max(0, Math.min(Number(nextIdx) || 0, Math.max(0, pool.length - 1)));
    setIdx(clamped);
    playSound('click', soundEnabled);
  };

  const isAnswerRight = (() => {
    if (!submitted) return false;
    if (!current.reacts) return step1Pick === 'no';
    return step1Pick === 'yes' && step2Pick === current.kind;
  })();
  const laGiaoVien = !isStudentView;
  const canViewAnswer = duocXemDapAn({ laGiaoVien, daDung: isAnswerRight });
  const isLocked = isAnswerRight || (submitted && laGiaoVien);
  const isStep1Locked =
    isLocked || Boolean(step1Checked && current.reacts && step1Pick === 'yes');

  const handleCheck = () => {
    if (!step1Checked) {
      if (!step1Pick) {
        playSound('wrong', soundEnabled);
        return;
      }
      // Cặp không phản ứng: kết thúc ngay sau bước 1 (không bao giờ mở bước 2)
      if (!current.reacts) {
        setStep1Checked(true);
        setSubmitted(true);
        const ok = step1Pick === 'no';
        baiLam.recordState(current.id, { step1Pick, step1Checked: true, step2Pick: null, submitted: true, result: ok ? 'dung' : 'sai' });
        playSound(ok ? 'correct' : 'wrong', soundEnabled);
        onScore?.(ok ? 15 : 0, ok, { id: current.id, topic: 'Có phản ứng không?', title: current.title });
        return;
      }
      // Cặp có phản ứng nhưng chọn "Không phản ứng" -> báo sai ngay, không mở bước 2
      if (step1Pick === 'no') {
        setStep1Checked(true);
        setSubmitted(true);
        baiLam.recordState(current.id, { step1Pick, step1Checked: true, step2Pick: null, submitted: true, result: 'sai' });
        playSound('wrong', soundEnabled);
        onScore?.(0, false, { id: current.id, topic: 'Có phản ứng không?', title: current.title });
        return;
      }
      // Cặp có phản ứng và chọn đúng "Có phản ứng" -> mở bước 2
      setStep1Checked(true);
      playSound('correct', soundEnabled);
      return;
    }

    // Giai đoạn 2: kiểm tra dấu hiệu
    if (!step2Pick) {
      playSound('wrong', soundEnabled);
      return;
    }
    setSubmitted(true);
    const ok = step2Pick === current.kind;
    baiLam.recordState(current.id, { step1Pick, step1Checked: true, step2Pick, submitted: true, result: ok ? 'dung' : 'sai' });
    if (ok) {
      playSound('correct', soundEnabled);
      onScore?.(15, true, { id: current.id, topic: 'Có phản ứng không?', title: current.title });
    } else {
      playSound('wrong', soundEnabled);
      onScore?.(0, false, { id: current.id, topic: 'Có phản ứng không?', title: current.title });
    }
  };

  return (
    <div className="space-y-4" data-testid="react-check-game">
      <GameHUD
        label={`Lớp ${current.grade} • Có phản ứng không?`}
        title={`Cặp chất #${safeIdx + 1} / ${pool.length}`}
        subtitle="Dự đoán phản ứng & dấu hiệu thí nghiệm"
        timer={timer}
        score={0}
        streak={globalStreak}
      />

      <CurriculumFilterBar {...filterProps} title="Lọc cặp phản ứng theo bài học" />

      {/* Hai nút mở bảng tra cứu: Dãy hoạt động hóa học & Bảng tính tan */}
      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant={openRef === 'activity' ? 'dark' : 'secondary'}
          size="sm"
          data-testid="rc-ref-activity-btn"
          onClick={() => {
            setOpenRef((v) => (v === 'activity' ? null : 'activity'));
            playSound('click', soundEnabled);
          }}
          leftIcon={<BookOpen className="w-4 h-4" />}
        >
          Dãy hoạt động hóa học
        </Button>
        <Button
          variant={openRef === 'solubility' ? 'dark' : 'secondary'}
          size="sm"
          data-testid="rc-ref-solubility-btn"
          onClick={() => {
            setOpenRef((v) => (v === 'solubility' ? null : 'solubility'));
            playSound('click', soundEnabled);
          }}
          leftIcon={<BookOpen className="w-4 h-4" />}
        >
          Bảng tính tan
        </Button>
      </div>

      {/* Bảng tra đóng mở được */}
      {openRef === 'activity' && (
        <Card padding="sm" className="bg-[#EFF6FF] border-blue-200 space-y-2" data-testid="rc-ref-activity-panel">
          <div className="flex items-center justify-between gap-2">
            <h4 className="font-extrabold text-[15px] text-[#1D4ED8]">Dãy hoạt động hóa học của kim loại</h4>
            <button
              type="button"
              onClick={() => setOpenRef(null)}
              className="p-1.5 rounded-lg hover:bg-white text-[#1B263B] cursor-pointer"
              aria-label="Đóng bảng"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {ACTIVITY_SERIES_LIST.map((el, i) => (
              <React.Fragment key={el}>
                <span
                  className={`px-2.5 py-1 rounded-lg text-[14px] font-extrabold border ${
                    el === '(H)'
                      ? 'bg-[#C93C1B] text-white border-[#C93C1B]'
                      : 'bg-white text-[#1B263B] border-blue-200'
                  }`}
                >
                  {el}
                </span>
                {i < ACTIVITY_SERIES_LIST.length - 1 && (
                  <span className="text-slate-400 font-bold text-xs">›</span>
                )}
              </React.Fragment>
            ))}
          </div>
          <p className="text-[13px] text-[#1B263B]">
            Kim loại đứng trước (H) phản ứng được với dung dịch HCl, H₂SO₄ loãng giải phóng H₂. Kim loại đứng trước (từ Mg trở đi) đẩy kim loại đứng sau ra khỏi dung dịch muối.
          </p>
        </Card>
      )}

      {openRef === 'solubility' && (
        <Card padding="sm" className="bg-[#EFF6FF] border-blue-200 space-y-2" data-testid="rc-ref-solubility-panel">
          <div className="flex items-center justify-between gap-2">
            <h4 className="font-extrabold text-[15px] text-[#1D4ED8]">Bảng tính tan (tóm tắt)</h4>
            <button
              type="button"
              onClick={() => setOpenRef(null)}
              className="p-1.5 rounded-lg hover:bg-white text-[#1B263B] cursor-pointer"
              aria-label="Đóng bảng"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <ul className="list-disc pl-5 space-y-1 text-[14px] text-[#1B263B] leading-relaxed">
            {SOLUBILITY_TABLE_LINES.map((line, i) => (
              <li key={i}>
                <ChemText text={line} />
              </li>
            ))}
          </ul>
        </Card>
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

      <Card padding="md" className="space-y-4">
        <h3 className="chem-question-text text-[#1B263B]" data-testid="rc-prompt">
          Khi cho <span className="text-[#1D4ED8] font-extrabold"><ChemText text={current.substanceA} /></span> tiếp xúc với{' '}
          <span className="text-[#92400E] font-extrabold"><ChemText text={current.substanceB} /></span>, có xảy ra phản ứng hóa học không?
        </h3>

        {/* Khu vực ống nghiệm */}
        <div className="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-4 flex flex-wrap items-center justify-center gap-4 sm:gap-6">
          <MiniTestTubeSvg label={current.substanceA} visual={visuals.tubeA} />
          <div className="text-2xl font-extrabold text-[#475569]">+</div>
          <MiniTestTubeSvg label={current.substanceB} visual={visuals.tubeB} />
          {submitted && canViewAnswer && (
            <>
              <div className="text-2xl font-extrabold text-[#C93C1B]">→</div>
              <MiniTestTubeSvg
                label={current.reacts ? REACT_TYPE_META[current.kind]?.label || 'Có phản ứng' : 'Không phản ứng'}
                visual={visuals.after}
                isResult
              />
            </>
          )}
        </div>

        {/* Bước 1: Có phản ứng / Không phản ứng */}
        <div className="space-y-2">
          <div className="text-[14px] font-bold text-[#475569]">Bước 1: Dự đoán có phản ứng xảy ra không?</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <OptionButton
              letter="A"
              disabled={isStep1Locked}
              selected={step1Pick === 'yes' && !isStep1Locked}
              state={
                (step1Checked || submitted) && canViewAnswer
                  ? current.reacts
                    ? 'correct'
                    : step1Pick === 'yes'
                      ? 'wrong'
                      : 'default'
                  : step1Checked && current.reacts && step1Pick === 'yes'
                    ? 'correct'
                    : (step1Checked || submitted) && step1Pick === 'yes' && !current.reacts
                      ? 'wrong'
                      : 'default'
              }
              data-testid="rc-step1-yes"
              onClick={() => {
                if (isStep1Locked) return;
                setStep1Pick('yes');
                if (!laGiaoVien && submitted) {
                  setSubmitted(false);
                  setStep1Checked(false);
                }
                playSound('click', soundEnabled);
              }}
            >
              Có phản ứng
            </OptionButton>
            <OptionButton
              letter="B"
              disabled={isStep1Locked}
              selected={step1Pick === 'no' && !isStep1Locked}
              state={
                (step1Checked || submitted) && canViewAnswer
                  ? !current.reacts
                    ? 'correct'
                    : step1Pick === 'no'
                      ? 'wrong'
                      : 'default'
                  : (step1Checked || submitted) && step1Pick === 'no' && current.reacts
                    ? 'wrong'
                    : 'default'
              }
              data-testid="rc-step1-no"
              onClick={() => {
                if (isStep1Locked) return;
                setStep1Pick('no');
                setStep2Pick(null);
                if (!laGiaoVien && submitted) {
                  setSubmitted(false);
                  setStep1Checked(false);
                }
                playSound('click', soundEnabled);
              }}
            >
              Không phản ứng
            </OptionButton>
          </div>
        </div>

        {/* Bước 2: CHỈ mở sau khi đã kiểm tra đúng Bước 1 ở cặp có phản ứng */}
        {step1Checked && current.reacts && step1Pick === 'yes' && (
          <div className="space-y-2 pt-1 border-t border-slate-200" data-testid="rc-step2-box">
            <div className="text-[14px] font-bold text-[#047857]">
              ✓ Đúng. Có phản ứng xảy ra. Bước 2: Chọn dấu hiệu chính của phản ứng:
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {signOptions.map((opt, i) => {
                const isSelected = step2Pick === opt.id;
                const isRight = submitted && canViewAnswer && opt.id === current.kind;
                const isWrong = submitted && isSelected && opt.id !== current.kind;
                return (
                  <OptionButton
                    key={opt.id}
                    letter={String.fromCharCode(65 + i)}
                    disabled={isLocked}
                    selected={isSelected && !isLocked}
                    state={isRight ? 'correct' : isWrong ? 'wrong' : 'default'}
                    data-testid={`rc-sign-${opt.id}`}
                    onClick={() => {
                      if (isLocked) return;
                      setStep2Pick(opt.id);
                      if (!laGiaoVien && submitted) setSubmitted(false);
                      playSound('click', soundEnabled);
                    }}
                  >
                    {opt.label}
                  </OptionButton>
                );
              })}
            </div>
          </div>
        )}

        <StudentStickyActionBar isStudentView={isStudentView && !isLocked} className="flex flex-wrap items-center gap-2 pt-1">
          {!isLocked && (
            <Button
              variant="primary"
              size="md"
              data-testid="rc-check-btn"
              onClick={handleCheck}
              leftIcon={<Check className="w-4 h-4" />}
            >
              Kiểm tra
            </Button>
          )}
        </StudentStickyActionBar>

        <ThanhCau
          index={safeIdx}
          total={pool.length}
          statuses={baiLam.statuses}
          onChangeIndex={jump}
          canRedo={submitted}
          onRedo={resetRound}
          soundEnabled={soundEnabled}
        />

        {submitted && (
          <FeedbackBanner
            type={isAnswerRight ? 'correct' : 'wrong'}
            title={
              isAnswerRight
                ? 'Đúng.'
                : canViewAnswer
                  ? 'Chưa đúng'
                  : 'Chưa đúng, em chọn lại nhé'
            }
            data-testid="rc-feedback"
          >
            {canViewAnswer && (
              <div className="space-y-1.5">
                {current.equation && (
                  <div className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 font-extrabold text-[#1B263B] inline-block">
                    <ChemText text={current.equation} />
                  </div>
                )}
                <p>
                  <ChemText text={current.explanation} />
                </p>
              </div>
            )}
          </FeedbackBanner>
        )}
      </Card>
    </div>
  );
}
