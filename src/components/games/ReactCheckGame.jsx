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
 */
export function buildSignOptionsForItem(item) {
  if (item.grade !== 9) {
    return GRADE8_SIGN_IDS.map((id) => REACT_TYPE_META[id]);
  }
  const all9 = ['ket_tua', 'khi', 'muoi_nuoc', 'kim_loai', 'doi_mau', 'mui_thom'];
  const correct = item.kind;
  const text = `${item.substanceA} ${item.substanceB} ${item.explanation}`.toLowerCase();
  const isMetalSalt = /^(fe|cu|zn|mg|al|ag)\b/i.test(item.substanceA) || /dung dịch (cuso|agno|feso|znso)/i.test(text);
  const isAcidOrBase = /acid|hcl|h₂so₄|naoh|koh|ch₃cooh/i.test(text);

  const distractors = all9.filter((k) => {
    if (k === correct) return false;
    // Luật loại phương án nhiễu lớp 9 (mục 5.1):
    // - Phản ứng tráng bạc không ghép cùng ket_tua
    if (correct === 'kim_loai' && /tráng bạc|ag₂o|agno₃/i.test(text) && k === 'ket_tua') return false;
    // - kim_loai không dùng làm nhiễu khi đề không có kim loại và dung dịch muối
    if (k === 'kim_loai' && !isMetalSalt) return false;
    // - muoi_nuoc không dùng làm nhiễu khi đề không có acid hoặc base
    if (k === 'muoi_nuoc' && !isAcidOrBase) return false;
    return true;
  });

  // Chọn 3 phương án nhiễu ổn định theo id
  let hash = 0;
  for (let i = 0; i < (item.id || '').length; i += 1) hash = (hash * 31 + item.id.charCodeAt(i)) % 997;
  const picked = [];
  const pool = [...distractors];
  while (picked.length < 3 && pool.length > 0) {
    const pickIdx = hash % pool.length;
    picked.push(pool.splice(pickIdx, 1)[0]);
    hash = (hash * 17 + 7) % 997;
  }
  // Đủ 4 lựa chọn (nếu vẫn thiếu < 3 thì lấy thêm từ all9 trừ correct)
  for (const fallback of all9) {
    if (picked.length >= 3) break;
    if (fallback !== correct && !picked.includes(fallback)) picked.push(fallback);
  }
  const finalIds = [correct, ...picked];
  // Xáo trộn ổn định theo id để đáp án đúng không luôn ở A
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
  const [step2Pick, setStep2Pick] = useState(null); // kind id
  const [submitted, setSubmitted] = useState(false);
  const [openRef, setOpenRef] = useState(null); // 'activity' | 'solubility' | null
  const timer = useGameTimer(240);

  if (!items || items.length === 0) return <EmptyFilterState onReset={onResetFilter} />;

  const pool = filteredItems.length > 0 ? filteredItems : items;
  const safeIdx = Math.min(idx, Math.max(0, pool.length - 1));
  const current = pool[safeIdx] || pool[0];

  const visuals = useMemo(() => inferReactCheckVisuals(current), [current]);
  const signOptions = useMemo(() => buildSignOptionsForItem(current), [current]);

  const resetRound = () => {
    setStep1Pick(null);
    setStep2Pick(null);
    setSubmitted(false);
  };

  const jump = (nextIdx) => {
    const clamped = ((Number(nextIdx) || 0) % pool.length + pool.length) % pool.length;
    setIdx(clamped);
    resetRound();
    playSound('click', soundEnabled);
  };

  const isAnswerRight = (() => {
    if (!submitted) return false;
    if (!current.reacts) return step1Pick === 'no';
    return step1Pick === 'yes' && step2Pick === current.kind;
  })();

  const handleCheck = () => {
    if (!step1Pick) {
      playSound('wrong', soundEnabled);
      return;
    }
    if (step1Pick === 'yes' && !step2Pick) {
      playSound('wrong', soundEnabled);
      return;
    }
    setSubmitted(true);
    const ok = !current.reacts ? step1Pick === 'no' : step1Pick === 'yes' && step2Pick === current.kind;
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
          {submitted && (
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
              disabled={submitted}
              selected={step1Pick === 'yes' && !submitted}
              state={
                submitted
                  ? current.reacts
                    ? 'correct'
                    : step1Pick === 'yes'
                      ? 'wrong'
                      : 'default'
                  : 'default'
              }
              data-testid="rc-step1-yes"
              onClick={() => {
                setStep1Pick('yes');
                playSound('click', soundEnabled);
              }}
            >
              Có phản ứng
            </OptionButton>
            <OptionButton
              letter="B"
              disabled={submitted}
              selected={step1Pick === 'no' && !submitted}
              state={
                submitted
                  ? !current.reacts
                    ? 'correct'
                    : step1Pick === 'no'
                      ? 'wrong'
                      : 'default'
                  : 'default'
              }
              data-testid="rc-step1-no"
              onClick={() => {
                setStep1Pick('no');
                setStep2Pick(null);
                playSound('click', soundEnabled);
              }}
            >
              Không phản ứng
            </OptionButton>
          </div>
        </div>

        {/* Bước 2: Chỉ hiện khi chọn Có phản ứng */}
        {(step1Pick === 'yes' || (submitted && current.reacts)) && (
          <div className="space-y-2 pt-1 border-t border-slate-200" data-testid="rc-step2-box">
            <div className="text-[14px] font-bold text-[#475569]">Bước 2: Chọn dấu hiệu chính của phản ứng:</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {signOptions.map((opt, i) => {
                const isSelected = step2Pick === opt.id;
                const isRight = submitted && opt.id === current.kind;
                const isWrong = submitted && isSelected && opt.id !== current.kind;
                return (
                  <OptionButton
                    key={opt.id}
                    letter={String.fromCharCode(65 + i)}
                    disabled={submitted}
                    selected={isSelected && !submitted}
                    state={isRight ? 'correct' : isWrong ? 'wrong' : 'default'}
                    data-testid={`rc-sign-${opt.id}`}
                    onClick={() => {
                      setStep2Pick(opt.id);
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

        <StudentStickyActionBar isStudentView={isStudentView && !submitted} className="flex flex-wrap items-center gap-2 pt-1">
          {!submitted ? (
            <Button
              variant="primary"
              size="md"
              data-testid="rc-check-btn"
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
          <Button
            variant={submitted ? 'primary' : 'secondary'}
            size="md"
            data-testid="rc-next-btn"
            onClick={() => jump(safeIdx + 1)}
            rightIcon={<ArrowRight className="w-4 h-4" />}
            className="ml-auto"
          >
            Câu tiếp
          </Button>
        </StudentStickyActionBar>

        {submitted && (
          <FeedbackBanner
            type={isAnswerRight ? 'correct' : 'wrong'}
            title={isAnswerRight ? 'Đúng!' : 'Chưa đúng'}
            data-testid="rc-feedback"
          >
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
          </FeedbackBanner>
        )}
      </Card>
    </div>
  );
}
