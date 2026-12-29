import React, { useState, useMemo, useContext } from 'react';
import { ArrowRight, Check, RotateCcw, Box, Plus, Minus } from '../Icons';
import { GameHUD, TeacherPanel, QuickGuideCard } from '../SharedUI';
import AtomModel from '../shared/AtomModel';
import {
  ATOM_BUILD_ELEMENTS,
  DATA_ATOM_BUILD,
  validateBuiltAtom,
  buildGuessOptionsForElement,
} from '../../data/atomBuildData';
import { getChem3DModelById } from '../../data/chem3dCatalog';
import { playSound, useGameTimer } from '../../utils/helpers';
import { useIsStudentView, TeacherSessionContext } from '../../utils/worksheetContext';
import { StudentStickyActionBar } from '../shared/StudentMinimalUI';
import { Button, Card, Tabs, FeedbackBanner, OptionButton } from '../shared/UiKit';

const SHELL_MAX = [2, 8, 8, 2];

export default function AtomBuildGame({
  items,
  onScore,
  soundEnabled = true,
  teacherMode = false,
  globalStreak = 0,
}) {
  const isStudentView = useIsStudentView();
  const teacherSession = useContext(TeacherSessionContext);
  const pool = useMemo(
    () => (Array.isArray(items) && items.length > 0 ? items : DATA_ATOM_BUILD),
    [items],
  );

  const [mode, setMode] = useState('build'); // 'build' | 'guess'
  const [idx, setIdx] = useState(0);
  const [protons, setProtons] = useState(0);
  const [neutrons, setNeutrons] = useState(0);
  const [shells, setShells] = useState([0, 0, 0, 0]);
  const [feedback, setFeedback] = useState(null);
  const [dragParticle, setDragParticle] = useState(null);

  // Chế độ Đoán
  const [guessPickedZ, setGuessPickedZ] = useState(null);
  const [guessSubmitted, setGuessSubmitted] = useState(false);
  const [scoredIds, setScoredIds] = useState(() => new Set());
  const timer = useGameTimer(240);

  const safeIdx = Math.min(idx, Math.max(0, pool.length - 1));
  const currentItem = pool[safeIdx] || DATA_ATOM_BUILD[0];
  const target = currentItem.element || ATOM_BUILD_ELEMENTS[safeIdx % ATOM_BUILD_ELEMENTS.length];

  const guessOptions = useMemo(() => buildGuessOptionsForElement(target), [target]);
  const model3d = useMemo(() => getChem3DModelById(target.model3dId), [target.model3dId]);

  const totalE = shells.reduce((a, b) => a + b, 0);
  const charge = protons - totalE;
  const chargeText = charge === 0 ? '0 (trung hòa)' : charge > 0 ? `+${charge}` : `−${Math.abs(charge)}`;
  const massApprox = protons + neutrons;
  const activeShellCount = Math.max(
    target.shells.length,
    shells[3] > 0 ? 4 : shells[2] > 0 ? 3 : shells[1] > 0 ? 2 : 1,
  );

  const resetInputs = () => {
    setProtons(0);
    setNeutrons(0);
    setShells([0, 0, 0, 0]);
    setFeedback(null);
    setGuessPickedZ(null);
    setGuessSubmitted(false);
  };

  const jump = (nextIdx) => {
    const clamped = ((Number(nextIdx) || 0) % pool.length + pool.length) % pool.length;
    setIdx(clamped);
    resetInputs();
    playSound('click', soundEnabled);
  };

  const adjustProtons = (delta) => {
    setProtons((v) => Math.max(0, Math.min(20, v + delta)));
    setFeedback(null);
    playSound('click', soundEnabled);
  };

  const adjustNeutrons = (delta) => {
    setNeutrons((v) => Math.max(0, Math.min(24, v + delta)));
    setFeedback(null);
    playSound('click', soundEnabled);
  };

  const adjustShell = (shellIdx, delta) => {
    setShells((prev) => {
      const next = [...prev];
      next[shellIdx] = Math.max(0, Math.min(10, (next[shellIdx] || 0) + delta));
      return next;
    });
    setFeedback(null);
    playSound('click', soundEnabled);
  };

  const handleDropOnNucleus = (e) => {
    e.preventDefault();
    const kind = e.dataTransfer?.getData('text/plain') || dragParticle;
    if (kind === 'p') adjustProtons(1);
    else if (kind === 'n') adjustNeutrons(1);
    setDragParticle(null);
  };

  const handleDropOnShell = (shellIdx, e) => {
    e.preventDefault();
    const kind = e.dataTransfer?.getData('text/plain') || dragParticle;
    if (kind === 'e') adjustShell(shellIdx, 1);
    setDragParticle(null);
  };

  const handleCheckBuild = () => {
    const res = validateBuiltAtom({ target, protons, neutrons, shells });
    setFeedback(res);
    if (res.ok) {
      playSound('correct', soundEnabled);
      if (!scoredIds.has(currentItem.id)) {
        setScoredIds((s) => new Set(s).add(currentItem.id));
        onScore?.(15, true, { id: currentItem.id, topic: 'Bài 2. Nguyên tử', title: currentItem.title });
      }
    } else {
      playSound('wrong', soundEnabled);
      onScore?.(0, false, { id: currentItem.id, topic: 'Bài 2. Nguyên tử', title: currentItem.title, misconception: res.msg });
    }
  };

  const handleCheckGuess = () => {
    if (guessPickedZ === null) {
      playSound('wrong', soundEnabled);
      return;
    }
    setGuessSubmitted(true);
    const isRight = guessPickedZ === target.z;
    if (isRight) {
      playSound('correct', soundEnabled);
      onScore?.(10, true, { id: `${currentItem.id}_guess`, topic: 'Bài 2. Nguyên tử', title: `Đoán ${target.name}` });
    } else {
      playSound('wrong', soundEnabled);
      onScore?.(0, false, { id: `${currentItem.id}_guess`, topic: 'Bài 2. Nguyên tử', title: `Đoán ${target.name}` });
    }
  };

  const handleTeacherSample = () => {
    setProtons(target.z);
    setNeutrons(target.neutrons);
    setShells([0, 1, 2, 3].map((i) => target.shells[i] || 0));
    setFeedback({
      ok: true,
      msg: `Đáp án mẫu: ${target.displayName} (${target.symbol}) — Chu kì ${target.period}, ${target.groupText}.`,
    });
    playSound('snap', soundEnabled);
  };

  return (
    <div className="space-y-4" data-testid="atom-build-game">
      <GameHUD
        label="Lớp 7 • Bài 2. Nguyên tử"
        title={`Nguyên tử #${safeIdx + 1} / ${pool.length}`}
        subtitle="Ch. I: Nguyên tử. Sơ lược về bảng tuần hoàn"
        timer={timer}
        score={0}
        streak={globalStreak}
      />

      {/* Thanh chọn chế độ Dựng / Đoán */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-white rounded-2xl p-2.5 border border-slate-200 shadow-xs">
        <Tabs
          value={mode}
          onChange={(next) => {
            setMode(next);
            resetInputs();
            playSound('click', soundEnabled);
          }}
          items={[
            { id: 'build', label: 'Chế độ Dựng nguyên tử', testId: 'atom-mode-build' },
            { id: 'guess', label: 'Chế độ Đoán nguyên tố', testId: 'atom-mode-guess' },
          ]}
        />
        {!isStudentView && (
          <div className="flex flex-wrap gap-1.5">
            {ATOM_BUILD_ELEMENTS.map((el, i) => (
              <button
                key={el.z}
                type="button"
                data-testid={`atom-pick-${el.symbol}`}
                onClick={() => jump(i)}
                className={`min-w-[36px] min-h-[36px] px-2 rounded-lg text-xs font-bold border cursor-pointer transition ${
                  safeIdx === i
                    ? 'bg-[#1B263B] text-white border-[#1B263B]'
                    : 'bg-slate-50 text-[#1B263B] border-slate-200 hover:bg-slate-100'
                }`}
              >
                {el.symbol}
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
        currentItem={currentItem}
      />

      {mode === 'build' ? (
        <Card padding="md" className="space-y-4">
          <div className="space-y-1">
            <h3 className="chem-question-text text-[#1B263B]" data-testid="atom-build-prompt">
              Dựng nguyên tử {target.displayName} ({target.symbol}), Z = {target.z}, có {target.neutrons} neutron.
            </h3>
            <p className="text-[14px] text-[#475569]">
              Bấm nút cộng/trừ hoặc kéo hạt vào hạt nhân và từng lớp vỏ. Lớp 1 tối đa 2e, lớp 2 tối đa 8e.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            {/* Cột trái: Mô hình nguyên tử + Thông số trực tiếp */}
            <div className="lg:col-span-6 space-y-3">
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDropOnNucleus}
                className="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-3 flex flex-col items-center gap-2"
              >
                <AtomModel
                  p={protons}
                  n={neutrons}
                  shells={shells.slice(0, activeShellCount)}
                  shellCount={activeShellCount}
                  showNeutrons
                  size={240}
                  testId="atom-build-svg"
                />
                <div className="text-[13px] text-[#475569] font-medium">
                  Mô hình minh họa, không đúng tỉ lệ kích thước
                </div>
              </div>

              {/* Thông số cập nhật tức thì */}
              <div
                data-testid="atom-build-stats"
                className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center"
              >
                <div className="rounded-xl bg-red-50 border border-red-200 px-2.5 py-2">
                  <div className="text-[13px] font-semibold text-[#475569]">Proton (p)</div>
                  <div className="text-lg font-extrabold text-[#B91C1C] tabular-nums" data-testid="stat-p">{protons}</div>
                </div>
                <div className="rounded-xl bg-slate-100 border border-slate-200 px-2.5 py-2">
                  <div className="text-[13px] font-semibold text-[#475569]">Neutron (n)</div>
                  <div className="text-lg font-extrabold text-[#1B263B] tabular-nums" data-testid="stat-n">{neutrons}</div>
                </div>
                <div className="rounded-xl bg-amber-50 border border-amber-200 px-2.5 py-2">
                  <div className="text-[13px] font-semibold text-[#475569]">Electron (e)</div>
                  <div className="text-lg font-extrabold text-[#92400E] tabular-nums" data-testid="stat-e">{totalE}</div>
                </div>
                <div className="rounded-xl bg-blue-50 border border-blue-200 px-2.5 py-2">
                  <div className="text-[13px] font-semibold text-[#475569]">Khối lượng</div>
                  <div className="text-lg font-extrabold text-[#1D4ED8] tabular-nums" data-testid="stat-mass">≈ {massApprox} amu</div>
                </div>
              </div>
              <div className="rounded-xl bg-white border border-slate-200 px-3 py-2 text-[14px] font-semibold text-[#1B263B] flex flex-wrap items-center justify-between gap-2">
                <span>Điện tích nguyên tử:</span>
                <span className={charge === 0 && protons > 0 ? 'text-[#047857] font-extrabold' : 'text-[#92400E] font-extrabold'} data-testid="stat-charge">
                  {chargeText}
                </span>
              </div>
            </div>

            {/* Cột phải: Bảng điều khiển hạt nhân & từng lớp vỏ (nút >= 44px + kéo thả desktop) */}
            <div className="lg:col-span-6 space-y-3">
              {/* Khay kéo thả cho máy tính */}
              <div className="hidden sm:flex flex-wrap items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl p-2.5">
                <span className="text-[13px] font-bold text-[#475569]">Kéo hạt thả vào hình hoặc hàng lớp:</span>
                {[
                  { id: 'p', label: 'Proton (+1)', cls: 'bg-[#C93C1B] text-white' },
                  { id: 'n', label: 'Neutron (0)', cls: 'bg-[#475569] text-white' },
                  { id: 'e', label: 'Electron (−1)', cls: 'bg-amber-500 text-white' },
                ].map((pt) => (
                  <span
                    key={pt.id}
                    draggable
                    onDragStart={(e) => {
                      setDragParticle(pt.id);
                      e.dataTransfer?.setData('text/plain', pt.id);
                    }}
                    className={`px-3 py-1.5 rounded-full text-[13px] font-bold cursor-grab select-none ${pt.cls}`}
                  >
                    {pt.label}
                  </span>
                ))}
              </div>

              {/* Hạt nhân */}
              <div className="rounded-2xl border border-slate-200 p-3 space-y-2.5 bg-white">
                <div className="text-[14px] font-bold text-[#1B263B]">1. Hạt nhân nguyên tử</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div className="flex items-center justify-between gap-2 bg-red-50/70 border border-red-200 rounded-xl px-3 py-2">
                    <span className="font-bold text-[14px] text-[#1B263B]">Proton (+1)</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        aria-label="Giảm proton"
                        data-testid="atom-p-minus"
                        onClick={() => adjustProtons(-1)}
                        className="min-w-[44px] min-h-[44px] rounded-xl bg-white border border-slate-300 flex items-center justify-center cursor-pointer hover:bg-slate-100"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="w-7 text-center font-extrabold text-[15px] tabular-nums">{protons}</span>
                      <button
                        type="button"
                        aria-label="Tăng proton"
                        data-testid="atom-p-plus"
                        onClick={() => adjustProtons(1)}
                        className="min-w-[44px] min-h-[44px] rounded-xl bg-[#1B263B] text-white flex items-center justify-center cursor-pointer hover:opacity-90"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
                    <span className="font-bold text-[14px] text-[#1B263B]">Neutron (0)</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        aria-label="Giảm neutron"
                        data-testid="atom-n-minus"
                        onClick={() => adjustNeutrons(-1)}
                        className="min-w-[44px] min-h-[44px] rounded-xl bg-white border border-slate-300 flex items-center justify-center cursor-pointer hover:bg-slate-100"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="w-7 text-center font-extrabold text-[15px] tabular-nums">{neutrons}</span>
                      <button
                        type="button"
                        aria-label="Tăng neutron"
                        data-testid="atom-n-plus"
                        onClick={() => adjustNeutrons(1)}
                        className="min-w-[44px] min-h-[44px] rounded-xl bg-[#1B263B] text-white flex items-center justify-center cursor-pointer hover:opacity-90"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Các lớp vỏ electron */}
              <div className="rounded-2xl border border-slate-200 p-3 space-y-2 bg-white">
                <div className="text-[14px] font-bold text-[#1B263B]">2. Vỏ electron (xếp đầy lớp trong trước)</div>
                <div className="space-y-2">
                  {[0, 1, 2, 3].map((sIdx) => (
                    <div
                      key={sIdx}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => handleDropOnShell(sIdx, e)}
                      className="flex items-center justify-between gap-2 bg-amber-50/60 border border-amber-200 rounded-xl px-3 py-1.5"
                    >
                      <div className="min-w-0">
                        <span className="font-bold text-[14px] text-[#1B263B]">Lớp {sIdx + 1}</span>
                        <span className="text-[13px] text-[#475569] ml-1.5">
                          (tối đa {SHELL_MAX[sIdx]}e)
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          aria-label={`Giảm electron lớp ${sIdx + 1}`}
                          data-testid={`atom-shell-${sIdx}-minus`}
                          onClick={() => adjustShell(sIdx, -1)}
                          className="min-w-[44px] min-h-[44px] rounded-xl bg-white border border-slate-300 flex items-center justify-center cursor-pointer hover:bg-slate-100"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="w-7 text-center font-extrabold text-[15px] tabular-nums" data-testid={`atom-shell-${sIdx}-val`}>
                          {shells[sIdx]}
                        </span>
                        <button
                          type="button"
                          aria-label={`Tăng electron lớp ${sIdx + 1}`}
                          data-testid={`atom-shell-${sIdx}-plus`}
                          onClick={() => adjustShell(sIdx, 1)}
                          className="min-w-[44px] min-h-[44px] rounded-xl bg-[#1B263B] text-white flex items-center justify-center cursor-pointer hover:opacity-90"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <StudentStickyActionBar isStudentView={isStudentView && !feedback?.ok} className="flex flex-wrap items-center gap-2 pt-1">
            {!feedback?.ok && (
              <Button
                variant="primary"
                size="md"
                data-testid="atom-check-btn"
                onClick={handleCheckBuild}
                leftIcon={<Check className="w-4 h-4" />}
              >
                Kiểm tra
              </Button>
            )}
            <Button
              variant="secondary"
              size="md"
              data-testid="atom-reset-btn"
              onClick={() => {
                resetInputs();
                playSound('click', soundEnabled);
              }}
              leftIcon={<RotateCcw className="w-4 h-4" />}
            >
              Làm lại
            </Button>
            {teacherMode && !isStudentView && (
              <Button variant="amber" size="md" data-testid="atom-sample-btn" onClick={handleTeacherSample}>
                Đáp án mẫu
              </Button>
            )}
            {feedback?.ok && model3d && teacherSession?.onOpenChem3D && (
              <Button
                variant="secondary"
                size="md"
                data-testid="atom-open-3d-btn"
                onClick={() => teacherSession.onOpenChem3D(model3d)}
                leftIcon={<Box className="w-4 h-4" />}
              >
                Xem 3D ({target.symbol})
              </Button>
            )}
            <Button
              variant={feedback?.ok ? 'primary' : 'secondary'}
              size="md"
              data-testid="atom-next-btn"
              onClick={() => jump(safeIdx + 1)}
              rightIcon={<ArrowRight className="w-4 h-4" />}
              className="ml-auto"
            >
              Câu tiếp
            </Button>
          </StudentStickyActionBar>

          {feedback && (
            <FeedbackBanner
              tone={feedback.ok ? 'ok' : 'bad'}
              testId="atom-feedback"
              title={feedback.ok ? `✓ Đúng — ${feedback.msg}` : `✗ Sai — ${feedback.msg}`}
            >
              {feedback.ok && (
                <div className="text-[#1B263B]">
                  {currentItem.coreExplanation}
                </div>
              )}
            </FeedbackBanner>
          )}
        </Card>
      ) : (
        <Card padding="md" className="space-y-4" data-testid="atom-guess-card">
          <h3 className="chem-question-text text-[#1B263B]">
            Quan sát mô hình nguyên tử dưới đây và chọn tên nguyên tố đúng:
          </h3>

          <div className="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-4 flex flex-col items-center gap-2">
            <AtomModel
              p={target.z}
              n={target.neutrons}
              shells={target.shells}
              size={220}
              testId="atom-guess-svg"
            />
            <div className="text-[13px] text-[#475569] font-medium">
              Mô hình minh họa, không đúng tỉ lệ kích thước
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {guessOptions.map((opt, i) => {
              const letter = ['A', 'B', 'C', 'D'][i];
              const isPicked = guessPickedZ === opt.z;
              const isRight = opt.z === target.z;
              const state = guessSubmitted
                ? isRight
                  ? 'correct'
                  : isPicked
                  ? 'wrong'
                  : 'muted'
                : 'default';
              return (
                <OptionButton
                  key={opt.z}
                  testId={`atom-guess-opt-${i}`}
                  letter={letter}
                  label={`${opt.displayName} (${opt.symbol})`}
                  selected={isPicked}
                  state={state}
                  disabled={guessSubmitted}
                  onClick={() => {
                    setGuessPickedZ(opt.z);
                    playSound('click', soundEnabled);
                  }}
                />
              );
            })}
          </div>

          <StudentStickyActionBar isStudentView={isStudentView && !guessSubmitted} className="flex flex-wrap items-center gap-2">
            {!guessSubmitted && (
              <Button
                variant="primary"
                size="md"
                data-testid="atom-guess-submit"
                onClick={handleCheckGuess}
                leftIcon={<Check className="w-4 h-4" />}
              >
                Nộp bài
              </Button>
            )}
            <Button
              variant={guessSubmitted ? 'primary' : 'secondary'}
              size="md"
              data-testid="atom-guess-next"
              onClick={() => jump(safeIdx + 1)}
              rightIcon={<ArrowRight className="w-4 h-4" />}
              className="ml-auto"
            >
              Câu tiếp
            </Button>
          </StudentStickyActionBar>

          {guessSubmitted && (
            <FeedbackBanner
              tone={guessPickedZ === target.z ? 'ok' : 'bad'}
              testId="atom-guess-feedback"
              title={
                guessPickedZ === target.z
                  ? `✓ Đúng — Đây là nguyên tử ${target.displayName} (${target.symbol}, Z = ${target.z}).`
                  : `✗ Sai — Đáp án đúng là ${target.displayName} (${target.symbol}, Z = ${target.z}).`
              }
            >
              <div className="text-[#1B263B]">{currentItem.coreExplanation}</div>
            </FeedbackBanner>
          )}
        </Card>
      )}

      <QuickGuideCard
        steps={[
          'Chế độ Dựng: thêm đủ proton, neutron vào hạt nhân và xếp electron vào các lớp vỏ theo quy tắc 2 – 8 – 8 – 2.',
          'Chế độ Đoán: đếm điện tích hạt nhân (+p) hoặc tổng số electron để nhận diện nhanh 20 nguyên tố đầu.',
        ]}
      />
    </div>
  );
}
