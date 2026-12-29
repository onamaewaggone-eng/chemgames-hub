import React, { useState, useMemo } from 'react';
import { Check, ArrowRight, RotateCcw, Lightbulb } from '../../Icons';
import { GameHUD, TeacherPanel } from '../../SharedUI';
import {
  GRADE7_FIRST_20,
  DATA_PERIODIC_GRADE_7,
} from '../../../data/grade7ReusedData';
import { playSound, useGameTimer } from '../../../utils/helpers';
import { useIsStudentView } from '../../../utils/worksheetContext';
import { StudentStickyActionBar } from '../../shared/StudentMinimalUI';
import { Button, Card, Tabs, FeedbackBanner, HintBox } from '../../shared/UiKit';

const PERIODS = [1, 2, 3, 4];
const GROUPS_A = ['IA', 'IIA', 'IIIA', 'IVA', 'VA', 'VIA', 'VIIA', 'VIIIA'];

const CLASSIFY_OPTS = [
  { id: 'metal', label: 'Kim loại', cls: 'border-blue-300 text-[#1D4ED8] bg-[#EFF6FF]' },
  { id: 'nonmetal', label: 'Phi kim', cls: 'border-amber-300 text-[#92400E] bg-[#FFFBEB]' },
  { id: 'noble', label: 'Khí hiếm', cls: 'border-emerald-300 text-[#047857] bg-[#ECFDF5]' },
];

export default function Grade7PeriodicPanel({
  items,
  onScore,
  soundEnabled = true,
  teacherMode = false,
  globalStreak = 0,
}) {
  const isStudentView = useIsStudentView();
  const baseItems = useMemo(
    () => (Array.isArray(items) && items.length > 0 ? items : DATA_PERIODIC_GRADE_7),
    [items],
  );

  const [taskTab, setTaskTab] = useState('find_pos'); // 'find_pos' | 'click_cell' | 'classify'
  const [idx, setIdx] = useState(0);

  // State cho find_pos
  const [pickedPeriod, setPickedPeriod] = useState(null);
  const [pickedGroup, setPickedGroup] = useState(null);
  // State cho click_cell
  const [pickedSymbol, setPickedSymbol] = useState(null);
  // State cho classify
  const [pickedKind, setPickedKind] = useState(null);

  const [submitted, setSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const timer = useGameTimer(240);

  const pool = useMemo(() => {
    const sub = baseItems.filter((it) => it.taskType === taskTab);
    return sub.length > 0 ? sub : baseItems;
  }, [baseItems, taskTab]);

  const safeIdx = Math.min(idx, Math.max(0, pool.length - 1));
  const current = pool[safeIdx] || DATA_PERIODIC_GRADE_7[0];
  const el = current.element;

  const gridMap = useMemo(() => {
    const m = {};
    for (const item of GRADE7_FIRST_20) {
      m[`${item.period}_${item.group}`] = item;
    }
    return m;
  }, []);

  const resetRound = () => {
    setPickedPeriod(null);
    setPickedGroup(null);
    setPickedSymbol(null);
    setPickedKind(null);
    setSubmitted(false);
    setIsCorrect(false);
    setShowHint(false);
  };

  const jump = (nextIdx) => {
    const clamped = ((Number(nextIdx) || 0) % pool.length + pool.length) % pool.length;
    setIdx(clamped);
    resetRound();
    playSound('click', soundEnabled);
  };

  const handleCheck = () => {
    let ok = false;
    if (current.taskType === 'find_pos') {
      if (pickedPeriod === null || pickedGroup === null) {
        playSound('wrong', soundEnabled);
        return;
      }
      ok = pickedPeriod === el.period && pickedGroup === el.group;
    } else if (current.taskType === 'click_cell') {
      if (!pickedSymbol) {
        playSound('wrong', soundEnabled);
        return;
      }
      ok = pickedSymbol === el.symbol;
    } else {
      if (!pickedKind) {
        playSound('wrong', soundEnabled);
        return;
      }
      ok = pickedKind === el.kind;
    }

    setSubmitted(true);
    setIsCorrect(ok);
    if (ok) {
      playSound('correct', soundEnabled);
      onScore?.(10, true, { id: current.id, topic: 'Bài 4. Bảng tuần hoàn', title: current.title });
    } else {
      playSound('wrong', soundEnabled);
      onScore?.(0, false, { id: current.id, topic: 'Bài 4. Bảng tuần hoàn', title: current.title });
    }
  };

  return (
    <div className="space-y-4" data-testid="grade7-periodic-game">
      <GameHUD
        label="Lớp 7 • Bài 4. Sơ lược về bảng tuần hoàn"
        title={`Câu #${safeIdx + 1} / ${pool.length}`}
        subtitle="20 nguyên tố đầu & Phân loại nguyên tố"
        timer={timer}
        score={0}
        streak={globalStreak}
      />

      {/* 3 dạng bài lớp 7 — không có tab bán kính / độ âm điện / năng lượng ion hóa */}
      <div className="bg-white rounded-2xl p-2.5 border border-slate-200 shadow-xs">
        <Tabs
          value={taskTab}
          onChange={(next) => {
            setTaskTab(next);
            setIdx(0);
            resetRound();
            playSound('click', soundEnabled);
          }}
          items={[
            { id: 'find_pos', label: '1. Tìm chu kì & nhóm A', testId: 'g7-pt-tab-pos' },
            { id: 'click_cell', label: '2. Bấm đúng ô trên bảng', testId: 'g7-pt-tab-cell' },
            { id: 'classify', label: '3. Kim loại · Phi kim · Khí hiếm', testId: 'g7-pt-tab-classify' },
          ]}
        />
      </div>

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
        {current.taskType === 'find_pos' && (
          <>
            <div className="space-y-1">
              <h3 className="chem-question-text text-[#1B263B]" data-testid="g7-pt-prompt">
                Nguyên tố <span className="text-[#1D4ED8] font-extrabold">{el.name} ({el.symbol})</span> có số hiệu nguyên tử Z = {el.z}. Hãy chọn đúng chu kì và nhóm A:
              </h3>
            </div>

            <div className="space-y-3">
              <div>
                <div className="text-[14px] font-bold text-[#475569] mb-1.5">Chọn chu kì:</div>
                <div className="grid grid-cols-4 gap-2">
                  {PERIODS.map((p) => {
                    const active = pickedPeriod === p;
                    const right = submitted && p === el.period;
                    const wrong = submitted && active && p !== el.period;
                    return (
                      <button
                        key={p}
                        type="button"
                        disabled={submitted}
                        data-testid={`g7-pt-period-${p}`}
                        onClick={() => { setPickedPeriod(p); playSound('click', soundEnabled); }}
                        className={`min-h-[44px] rounded-xl border-2 text-[15px] font-extrabold cursor-pointer transition ${
                          right
                            ? 'bg-[#ECFDF5] border-[#047857] text-[#047857]'
                            : wrong
                              ? 'bg-[#FEF2F2] border-[#B91C1C] text-[#B91C1C]'
                              : active
                                ? 'bg-[#1B263B] border-[#1B263B] text-white'
                                : 'bg-white border-slate-300 text-[#1B263B] hover:border-[#1B263B]'
                        }`}
                      >
                        Chu kì {p}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="text-[14px] font-bold text-[#475569] mb-1.5">Chọn nhóm A:</div>
                <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                  {GROUPS_A.map((g) => {
                    const active = pickedGroup === g;
                    const right = submitted && g === el.group;
                    const wrong = submitted && active && g !== el.group;
                    return (
                      <button
                        key={g}
                        type="button"
                        disabled={submitted}
                        data-testid={`g7-pt-group-${g}`}
                        onClick={() => { setPickedGroup(g); playSound('click', soundEnabled); }}
                        className={`min-h-[44px] rounded-xl border-2 text-[14px] font-extrabold cursor-pointer transition ${
                          right
                            ? 'bg-[#ECFDF5] border-[#047857] text-[#047857]'
                            : wrong
                              ? 'bg-[#FEF2F2] border-[#B91C1C] text-[#B91C1C]'
                              : active
                                ? 'bg-[#1B263B] border-[#1B263B] text-white'
                                : 'bg-white border-slate-300 text-[#1B263B] hover:border-[#1B263B]'
                        }`}
                      >
                        {g}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </>
        )}

        {current.taskType === 'click_cell' && (
          <>
            <h3 className="chem-question-text text-[#1B263B]" data-testid="g7-pt-prompt">
              Hãy bấm vào ô nguyên tố thuộc <span className="text-[#1D4ED8] font-extrabold">Chu kì {el.period}, nhóm {el.group}</span> trên bảng 20 nguyên tố đầu:
            </h3>

            <div className="overflow-x-auto pb-1">
              <div className="min-w-[330px] grid grid-cols-9 gap-1.5 text-center">
                <div className="text-[12px] font-bold text-[#475569] flex items-center justify-center">CK \ N</div>
                {GROUPS_A.map((g) => (
                  <div key={g} className="text-[12px] font-extrabold text-[#475569] py-1">
                    {g}
                  </div>
                ))}
                {PERIODS.map((p) => (
                  <React.Fragment key={p}>
                    <div className="text-[13px] font-extrabold text-[#475569] flex items-center justify-center">
                      {p}
                    </div>
                    {GROUPS_A.map((g) => {
                      const cell = gridMap[`${p}_${g}`];
                      if (!cell) {
                        return <div key={`${p}_${g}`} className="min-h-[44px]" />;
                      }
                      const active = pickedSymbol === cell.symbol;
                      const right = submitted && cell.symbol === el.symbol;
                      const wrong = submitted && active && cell.symbol !== el.symbol;
                      return (
                        <button
                          key={cell.symbol}
                          type="button"
                          disabled={submitted}
                          data-testid={`g7-pt-cell-${cell.symbol}`}
                          onClick={() => { setPickedSymbol(cell.symbol); playSound('click', soundEnabled); }}
                          className={`min-h-[44px] rounded-xl border-2 px-1 py-1 flex flex-col items-center justify-center cursor-pointer transition ${
                            right
                              ? 'bg-[#ECFDF5] border-[#047857] text-[#047857]'
                              : wrong
                                ? 'bg-[#FEF2F2] border-[#B91C1C] text-[#B91C1C]'
                                : active
                                  ? 'bg-[#1B263B] border-[#1B263B] text-white'
                                  : 'bg-slate-50 border-slate-300 text-[#1B263B] hover:border-[#1B263B]'
                          }`}
                        >
                          <span className="text-[11px] font-semibold opacity-75 leading-none">{cell.z}</span>
                          <span className="text-[14px] font-extrabold leading-tight">{cell.symbol}</span>
                        </button>
                      );
                    })}
                  </React.Fragment>
                ))}
              </div>
            </div>
          </>
        )}

        {current.taskType === 'classify' && (
          <>
            <div className="flex flex-wrap items-center gap-4">
              <div className="w-24 h-24 rounded-2xl border-2 border-[#1B263B] bg-[#F8FAFC] flex flex-col items-center justify-center shrink-0">
                <span className="text-[12px] font-bold text-[#475569]">Z = {el.z}</span>
                <span className="text-3xl font-extrabold text-[#1B263B] leading-tight">{el.symbol}</span>
                <span className="text-[12px] font-semibold text-[#475569]">{el.name}</span>
              </div>
              <div className="space-y-1 flex-1 min-w-[200px]">
                <h3 className="chem-question-text text-[#1B263B]" data-testid="g7-pt-prompt">
                  Nguyên tố <span className="text-[#1D4ED8] font-extrabold">{el.name} ({el.symbol})</span> thuộc loại nào?
                </h3>
                {submitted && (
                  <p className="text-[14px] text-[#475569]">
                    Chu kì {el.period}, nhóm {el.group}.
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {CLASSIFY_OPTS.map((opt) => {
                const active = pickedKind === opt.id;
                const right = submitted && opt.id === el.kind;
                const wrong = submitted && active && opt.id !== el.kind;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={submitted}
                    data-testid={`g7-pt-cls-${opt.id}`}
                    onClick={() => { setPickedKind(opt.id); playSound('click', soundEnabled); }}
                    className={`min-h-[48px] rounded-xl border-2 text-[16px] font-extrabold cursor-pointer transition ${
                      right
                        ? 'bg-[#ECFDF5] border-[#047857] text-[#047857]'
                        : wrong
                          ? 'bg-[#FEF2F2] border-[#B91C1C] text-[#B91C1C]'
                          : active
                            ? 'bg-[#1B263B] border-[#1B263B] text-white'
                            : 'bg-white border-slate-300 text-[#1B263B] hover:border-[#1B263B]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </>
        )}

        <StudentStickyActionBar isStudentView={isStudentView && !submitted} className="flex flex-wrap items-center gap-2 pt-1">
          {!submitted ? (
            <Button
              variant="primary"
              size="md"
              data-testid="g7-pt-check"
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
          {(current.taskType === 'find_pos' || current.taskType === 'classify') && !submitted && (
            <Button
              variant="amber"
              size="md"
              data-testid="g7-pt-hint-btn"
              onClick={() => {
                setShowHint((h) => !h);
                playSound('click', soundEnabled);
              }}
              leftIcon={<Lightbulb className="w-4 h-4" />}
            >
              {showHint ? 'Ẩn gợi ý' : 'Gợi ý'}
            </Button>
          )}
          <Button
            variant={submitted ? 'primary' : 'secondary'}
            size="md"
            data-testid="g7-pt-next"
            onClick={() => jump(safeIdx + 1)}
            rightIcon={<ArrowRight className="w-4 h-4" />}
            className="ml-auto"
          >
            Câu tiếp
          </Button>
        </StudentStickyActionBar>

        {showHint && !submitted && (
          <HintBox title="Gợi ý" testId="g7-pt-hint-box">
            {current.taskType === 'find_pos'
              ? `Vỏ electron của ${el.symbol} là (${el.shells.join(', ')}). Số thứ tự chu kì bằng số lớp electron; số thứ tự nhóm A bằng số electron lớp ngoài cùng (trừ He ở nhóm VIIIA).`
              : `${el.name} (${el.symbol}) nằm ở chu kì ${el.period}, nhóm ${el.group} trong bảng tuần hoàn.`}
          </HintBox>
        )}

        {submitted && (
          <FeedbackBanner
            type={isCorrect ? 'correct' : 'wrong'}
            title={isCorrect ? 'Đúng.' : 'Chưa đúng'}
            data-testid="g7-pt-feedback"
          >
            <p>{current.coreExplanation}</p>
          </FeedbackBanner>
        )}
      </Card>
    </div>
  );
}
