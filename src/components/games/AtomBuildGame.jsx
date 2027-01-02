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
import ThanhCau from '../shared/ThanhCau';
import { useLuuBaiLam } from '../../utils/luuBaiLam';
import { duocXemDapAn } from '../../utils/xemDapAn';
import { Button, Card, Tabs, FeedbackBanner, OptionButton } from '../shared/UiKit';

const MAX_PARTICLES = 30;

function parseParticleCount(raw) {
  const digits = String(raw ?? '').replace(/\D+/g, '');
  if (!digits) return 0;
  return Math.max(0, Math.min(MAX_PARTICLES, parseInt(digits, 10)));
}

function NumericParticleControl({
  value,
  onChange,
  onDelta,
  onEnter,
  label,
  inputTestId,
  minusTestId,
  plusTestId,
  ariaMinus,
  ariaPlus,
  ariaInput,
}) {
  return (
    <div className="flex items-center justify-between gap-2 min-w-0">
      <span className="font-bold text-[14px] text-[#1B263B] truncate">{label}</span>
      <div className="flex items-center gap-1 shrink-0">
        <button
          type="button"
          tabIndex={-1}
          aria-label={ariaMinus}
          data-testid={minusTestId}
          onClick={() => onDelta(-1)}
          className="min-w-[44px] min-h-[44px] lg:min-w-[38px] lg:min-h-[38px] rounded-xl bg-white border border-slate-300 flex items-center justify-center cursor-pointer hover:bg-slate-100"
        >
          <Minus className="w-4 h-4" />
        </button>
        <input
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          aria-label={ariaInput}
          data-testid={inputTestId}
          value={String(value)}
          onFocus={(e) => {
            e.target.select();
            e.target.scrollIntoView?.({ block: 'center', behavior: 'smooth' });
          }}
          onChange={(e) => onChange(parseParticleCount(e.target.value))}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              onEnter?.();
            }
          }}
          className="w-12 min-h-[44px] lg:min-h-[38px] rounded-xl bg-white border-2 border-slate-300 focus:border-[#C93C1B] outline-none text-center font-extrabold text-[15px] text-[#1B263B] tabular-nums"
        />
        <button
          type="button"
          tabIndex={-1}
          aria-label={ariaPlus}
          data-testid={plusTestId}
          onClick={() => onDelta(1)}
          className="min-w-[44px] min-h-[44px] lg:min-w-[38px] lg:min-h-[38px] rounded-xl bg-[#1B263B] text-white flex items-center justify-center cursor-pointer hover:opacity-90"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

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
  const [shellWrongCount, setShellWrongCount] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const [dragParticle, setDragParticle] = useState(null);

  // Chế độ Đoán
  const [guessPickedZ, setGuessPickedZ] = useState(null);
  const [wrongGuessZs, setWrongGuessZs] = useState([]);
  const [guessSubmitted, setGuessSubmitted] = useState(false);
  const baiLam = useLuuBaiLam(`atom_build_${mode}`, pool);
  const [scoredIds, setScoredIds] = useState(() => new Set());
  const timer = useGameTimer(240);

  const safeIdx = Math.min(idx, Math.max(0, pool.length - 1));
  const currentItem = pool[safeIdx] || DATA_ATOM_BUILD[0];
  const currentItemId = currentItem?.id || '';
  const target = currentItem.element || ATOM_BUILD_ELEMENTS[safeIdx % ATOM_BUILD_ELEMENTS.length];

  React.useEffect(() => {
    if (!currentItemId) return;
    baiLam.setLastPosition(currentItemId, safeIdx);
    const saved = baiLam.getSaved(currentItemId);
    if (saved) {
      setProtons(saved.protons ?? 0);
      setNeutrons(saved.neutrons ?? 0);
      setShells(Array.isArray(saved.shells) ? saved.shells : [0, 0, 0, 0]);
      setShellWrongCount(saved.shellWrongCount ?? 0);
      setFeedback(saved.feedback ?? null);
      setGuessPickedZ(saved.guessPickedZ ?? null);
      setWrongGuessZs(Array.isArray(saved.wrongGuessZs) ? saved.wrongGuessZs : []);
      setGuessSubmitted(Boolean(saved.guessSubmitted));
    } else {
      setProtons(0);
      setNeutrons(0);
      setShells([0, 0, 0, 0]);
      setShellWrongCount(0);
      setFeedback(null);
      setGuessPickedZ(null);
      setWrongGuessZs([]);
      setGuessSubmitted(false);
    }
  }, [currentItemId, mode]);

  const guessOptions = useMemo(() => buildGuessOptionsForElement(target), [target]);
  const model3d = useMemo(() => getChem3DModelById(target.model3dId), [target.model3dId]);

  const totalE = shells.reduce((a, b) => a + b, 0);
  const charge = protons - totalE;
  const chargeText = charge === 0 ? '0 (trung hòa)' : charge > 0 ? `+${charge}` : `−${Math.abs(charge)}`;
  const massApprox = protons + neutrons;

  const resetInputs = () => {
    setProtons(0);
    setNeutrons(0);
    setShells([0, 0, 0, 0]);
    setShellWrongCount(0);
    setFeedback(null);
    setGuessPickedZ(null);
    setWrongGuessZs([]);
    setGuessSubmitted(false);
  };

  const jump = (nextIdx) => {
    const clamped = Math.max(0, Math.min(Number(nextIdx) || 0, Math.max(0, pool.length - 1)));
    setIdx(clamped);
    playSound('click', soundEnabled);
  };

  const handleRedoCurrent = () => {
    if (currentItem?.id) baiLam.clearState(currentItem.id);
    resetInputs();
  };

  const setProtonsVal = (nextVal) => {
    setProtons(Math.max(0, Math.min(MAX_PARTICLES, nextVal)));
    setFeedback(null);
  };

  const setNeutronsVal = (nextVal) => {
    setNeutrons(Math.max(0, Math.min(MAX_PARTICLES, nextVal)));
    setFeedback(null);
  };

  const setShellVal = (shellIdx, nextVal) => {
    setShells((prev) => {
      const next = [...prev];
      next[shellIdx] = Math.max(0, Math.min(MAX_PARTICLES, nextVal));
      return next;
    });
    setFeedback(null);
  };

  const adjustProtons = (delta) => {
    setProtons((v) => Math.max(0, Math.min(MAX_PARTICLES, v + delta)));
    setFeedback(null);
    playSound('click', soundEnabled);
  };

  const adjustNeutrons = (delta) => {
    setNeutrons((v) => Math.max(0, Math.min(MAX_PARTICLES, v + delta)));
    setFeedback(null);
    playSound('click', soundEnabled);
  };

  const adjustShell = (shellIdx, delta) => {
    setShells((prev) => {
      const next = [...prev];
      next[shellIdx] = Math.max(0, Math.min(MAX_PARTICLES, (next[shellIdx] || 0) + delta));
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
    const nextAttempt = shellWrongCount + 1;
    const res = validateBuiltAtom({
      target,
      protons,
      neutrons,
      shells,
      shellWrongAttempt: nextAttempt,
    });
    setFeedback(res);
    baiLam.recordState(currentItem.id, {
      protons,
      neutrons,
      shells: [...shells],
      shellWrongCount: res.field === 'shells' ? nextAttempt : shellWrongCount,
      feedback: res,
      result: res.ok ? 'dung' : 'sai',
    });
    if (res.ok) {
      playSound('correct', soundEnabled);
      const already = scoredIds.has(currentItem.id);
      if (!already) {
        setScoredIds((s) => new Set(s).add(currentItem.id));
      }
      onScore?.(already ? 0 : 15, true, { id: currentItem.id, topic: 'Bài 2. Nguyên tử', title: currentItem.title });
    } else {
      if (res.field === 'shells') {
        setShellWrongCount(nextAttempt);
      }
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
    const nextWrongZs = isRight ? wrongGuessZs : Array.from(new Set([...wrongGuessZs, guessPickedZ]));
    if (!isRight) setWrongGuessZs(nextWrongZs);
    baiLam.recordState(currentItem.id, {
      guessPickedZ,
      wrongGuessZs: nextWrongZs,
      guessSubmitted: true,
      result: isRight ? 'dung' : 'sai',
    });
    if (isRight) {
      playSound('correct', soundEnabled);
      onScore?.(10, true, { id: `${currentItem.id}_guess`, topic: 'Bài 2. Nguyên tử', title: `Đoán ${target.name}` });
    } else {
      playSound('wrong', soundEnabled);
      onScore?.(0, false, {
        id: `${currentItem.id}_guess`,
        topic: 'Bài 2. Nguyên tử',
        title: `Đoán ${target.name}`,
        answerSignature: `guess:${guessPickedZ}`,
      });
    }
  };
  const laGiaoVien = !isStudentView;
  const isGuessRight = Boolean(guessSubmitted && guessPickedZ === target.z);
  const canViewGuessAnswer = duocXemDapAn({ laGiaoVien, daDung: isGuessRight });
  const isGuessLocked = isGuessRight || (guessSubmitted && laGiaoVien);

  const handleTeacherSample = () => {
    setProtons(target.z);
    setNeutrons(target.neutrons);
    setShells([0, 1, 2, 3].map((i) => target.shells[i] || 0));
    setFeedback({
      ok: true,
      msg: `Đáp án mẫu: ${target.displayName} (${target.symbol}) – Chu kì ${target.period}, ${target.groupText}.`,
    });
    playSound('snap', soundEnabled);
  };

  return (
    <div className="space-y-2.5" data-testid="atom-build-game">
      <GameHUD
        label="Lớp 7 • Bài 2. Nguyên tử"
        title={`Nguyên tử #${safeIdx + 1} / ${pool.length}`}
        subtitle="Ch. I: Nguyên tử. Sơ lược về bảng tuần hoàn"
        timer={timer}
        score={0}
        streak={globalStreak}
        selector={
          <div className="flex items-center gap-1.5">
            {[
              { id: 'build', label: 'Dựng nguyên tử', testId: 'atom-mode-build' },
              { id: 'guess', label: 'Đoán nguyên tố', testId: 'atom-mode-guess' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                data-testid={tab.testId}
                onClick={() => {
                  setMode(tab.id);
                  resetInputs();
                  playSound('click', soundEnabled);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition whitespace-nowrap ${
                  mode === tab.id
                    ? 'bg-[#C93C1B] text-white shadow-xs'
                    : 'bg-white/15 text-slate-200 hover:bg-white/25'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        }
      />

      {/* Thanh chọn chế độ cho màn hình học sinh (vì GameHUD ẩn selector) + chọn nhanh 20 nguyên tố cho giáo viên */}
      {isStudentView ? (
        <div className="flex flex-wrap items-center justify-between gap-2 bg-white rounded-2xl p-2 border border-slate-200 shadow-xs">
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
        </div>
      ) : (
        <div className="flex items-center gap-1 bg-white rounded-2xl px-2.5 py-1.5 border border-slate-200 shadow-xs overflow-x-auto">
          {ATOM_BUILD_ELEMENTS.map((el, i) => (
            <button
              key={el.z}
              type="button"
              data-testid={`atom-pick-${el.symbol}`}
              onClick={() => jump(i)}
              className={`min-w-[30px] min-h-[30px] px-1.5 rounded-lg text-xs font-bold border cursor-pointer transition shrink-0 ${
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

      <TeacherPanel
        enabled={teacherMode}
        items={pool}
        currentIndex={safeIdx}
        onSelectIndex={jump}
        currentItem={currentItem}
        studentAnswered={Boolean(feedback?.ok) || guessSubmitted}
        hideTitleUntilAnswered
      />

      {mode === 'build' ? (
        <Card padding="sm" className="space-y-2.5 sm:p-4">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-1.5">
            <div className="space-y-0.5 min-w-0">
              <h3 className="chem-question-text text-[#1B263B]" data-testid="atom-build-prompt">
                Dựng nguyên tử {target.displayName} ({target.symbol}), Z = {target.z}, có {target.neutrons} neutron.
              </h3>
              <p className="text-[14px] text-[#475569]">
                Nhập số hạt vào từng ô, hoặc kéo hạt vào hình.
              </p>
            </div>
            {/* Khay kéo thả gọn ngay cùng hàng tiêu đề trên máy tính */}
            <div className="hidden sm:flex flex-wrap items-center gap-1.5 shrink-0">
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
                  className={`px-2.5 py-1 rounded-full text-[13px] font-bold cursor-grab select-none ${pt.cls}`}
                >
                  {pt.label}
                </span>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-start">
            {/* Cột trái: Mô hình nguyên tử + Dòng tóm tắt gọn */}
            <div className="lg:col-span-5 space-y-2">
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDropOnNucleus}
                className="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-2 flex flex-col items-center gap-1"
              >
                <AtomModel
                  p={protons}
                  n={neutrons}
                  shells={shells}
                  shellCount={4}
                  showNeutrons
                  size={186}
                  testId="atom-build-svg"
                />
                <div className="text-[13px] text-[#475569] font-medium">
                  Mô hình minh họa, không đúng tỉ lệ kích thước
                </div>
              </div>

              {/* Một dòng tóm tắt gọn gàng: p, n, e, khối lượng, điện tích */}
              <div
                data-testid="atom-build-stats"
                className="rounded-xl bg-slate-50 border border-slate-200 px-2.5 py-1.5 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-0.5 text-[13px] font-semibold text-[#1B263B]"
              >
                <span>
                  p: <b className="text-[#B91C1C] tabular-nums" data-testid="stat-p">{protons}</b>
                </span>
                <span className="text-slate-300">·</span>
                <span>
                  n: <b className="text-[#1B263B] tabular-nums" data-testid="stat-n">{neutrons}</b>
                </span>
                <span className="text-slate-300">·</span>
                <span>
                  e: <b className="text-[#92400E] tabular-nums" data-testid="stat-e">{totalE}</b>
                </span>
                <span className="text-slate-300">·</span>
                <span>
                  Khối lượng: <b className="text-[#1D4ED8] tabular-nums" data-testid="stat-mass">≈ {massApprox} amu</b>
                </span>
                <span className="text-slate-300">·</span>
                <span>
                  Điện tích:{' '}
                  <b className={charge === 0 && protons > 0 ? 'text-[#047857]' : 'text-[#92400E]'} data-testid="stat-charge">
                    {chargeText}
                  </b>
                </span>
              </div>
            </div>

            {/* Cột phải: Bảng nhập số hạt nhân & 4 lớp vỏ (lưới 2x2 trên desktop, 1 cột trên 390px) */}
            <div className="lg:col-span-7 space-y-2">
              {/* 1. Hạt nhân */}
              <div className="rounded-2xl border border-slate-200 p-2.5 space-y-1.5 bg-white">
                <div className="text-[14px] font-bold text-[#1B263B]">1. Hạt nhân nguyên tử</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div className="bg-red-50/70 border border-red-200 rounded-xl px-2.5 py-1.5">
                    <NumericParticleControl
                      value={protons}
                      onChange={setProtonsVal}
                      onDelta={adjustProtons}
                      onEnter={handleCheckBuild}
                      label="Proton (+1)"
                      inputTestId="atom-p-input"
                      minusTestId="atom-p-minus"
                      plusTestId="atom-p-plus"
                      ariaMinus="Giảm proton"
                      ariaPlus="Tăng proton"
                      ariaInput="Số proton"
                    />
                  </div>

                  <div className="bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5">
                    <NumericParticleControl
                      value={neutrons}
                      onChange={setNeutronsVal}
                      onDelta={adjustNeutrons}
                      onEnter={handleCheckBuild}
                      label="Neutron (0)"
                      inputTestId="atom-n-input"
                      minusTestId="atom-n-minus"
                      plusTestId="atom-n-plus"
                      ariaMinus="Giảm neutron"
                      ariaPlus="Tăng neutron"
                      ariaInput="Số neutron"
                    />
                  </div>
                </div>
              </div>

              {/* 2. Vỏ electron (lưới 2x2 trên màn lớn, 1 cột trên điện thoại) */}
              <div className="rounded-2xl border border-slate-200 p-2.5 space-y-1.5 bg-white">
                <div className="text-[14px] font-bold text-[#1B263B]">2. Vỏ electron</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {[0, 1, 2, 3].map((sIdx) => (
                    <div
                      key={sIdx}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => handleDropOnShell(sIdx, e)}
                      className="bg-amber-50/60 border border-amber-200 rounded-xl px-2.5 py-1.5"
                    >
                      <NumericParticleControl
                        value={shells[sIdx]}
                        onChange={(val) => setShellVal(sIdx, val)}
                        onDelta={(d) => adjustShell(sIdx, d)}
                        onEnter={handleCheckBuild}
                        label={`Lớp ${sIdx + 1}`}
                        inputTestId={`atom-shell-${sIdx}-input`}
                        minusTestId={`atom-shell-${sIdx}-minus`}
                        plusTestId={`atom-shell-${sIdx}-plus`}
                        ariaMinus={`Giảm electron lớp ${sIdx + 1}`}
                        ariaPlus={`Tăng electron lớp ${sIdx + 1}`}
                        ariaInput={`Số electron lớp ${sIdx + 1}`}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <StudentStickyActionBar
            isStudentView={isStudentView && !feedback?.ok}
            className="flex flex-nowrap sm:flex-wrap items-center gap-1.5 sm:gap-2 pt-0.5"
          >
            {!feedback?.ok && (
              <Button
                variant="primary"
                size="md"
                data-testid="atom-check-btn"
                onClick={handleCheckBuild}
                leftIcon={<Check className="w-4 h-4 shrink-0" />}
                className="flex-1 sm:flex-none px-2.5 sm:px-4 text-[14px] sm:text-[15px] whitespace-nowrap"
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
              leftIcon={<RotateCcw className="w-4 h-4 shrink-0" />}
              className="px-2.5 sm:px-4 text-[14px] sm:text-[15px] whitespace-nowrap shrink-0"
            >
              Làm lại
            </Button>
            {teacherMode && !isStudentView && (
              <span className="hidden sm:inline-flex shrink-0">
                <Button
                  variant="amber"
                  size="md"
                  data-testid="atom-sample-btn"
                  onClick={handleTeacherSample}
                  className="whitespace-nowrap"
                >
                  Đáp án mẫu
                </Button>
              </span>
            )}
            {feedback?.ok && model3d && teacherSession?.onOpenChem3D && (
              <Button
                variant="secondary"
                size="md"
                data-testid="atom-open-3d-btn"
                onClick={() => teacherSession.onOpenChem3D(model3d)}
                leftIcon={<Box className="w-4 h-4 shrink-0" />}
                className="whitespace-nowrap"
              >
                Xem 3D ({target.symbol})
              </Button>
            )}
          </StudentStickyActionBar>

          <ThanhCau
            index={safeIdx}
            total={pool.length}
            statuses={baiLam.statuses}
            onChangeIndex={jump}
            canRedo={Boolean(feedback)}
            onRedo={handleRedoCurrent}
            soundEnabled={soundEnabled}
          />
          {teacherMode && !isStudentView && (
            <div className="sm:hidden pt-1">
              <Button variant="amber" size="sm" onClick={handleTeacherSample} className="w-full">
                Đáp án mẫu
              </Button>
            </div>
          )}

          {feedback && (
            <FeedbackBanner
              tone={feedback.ok ? 'ok' : 'bad'}
              testId="atom-feedback"
              title={feedback.ok ? `✓ Đúng – ${feedback.msg}` : `✗ Sai — ${feedback.msg}`}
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
              hideCountsInAria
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
              const wasWrong = wrongGuessZs.includes(opt.z);
              const state = guessSubmitted && canViewGuessAnswer
                ? isRight
                  ? 'correct'
                  : isPicked || wasWrong
                  ? 'wrong'
                  : 'muted'
                : wasWrong || (guessSubmitted && isPicked && !isRight)
                ? 'wrong'
                : 'default';
              return (
                <OptionButton
                  key={opt.z}
                  testId={`atom-guess-opt-${i}`}
                  letter={letter}
                  label={`${opt.displayName} (${opt.symbol})`}
                  selected={isPicked}
                  state={state}
                  disabled={isGuessLocked}
                  onClick={() => {
                    if (isGuessLocked) return;
                    setGuessPickedZ(opt.z);
                    if (!laGiaoVien && guessSubmitted) setGuessSubmitted(false);
                    playSound('click', soundEnabled);
                  }}
                />
              );
            })}
          </div>

          <StudentStickyActionBar isStudentView={isStudentView && !isGuessLocked} className="flex flex-wrap items-center gap-2">
            {!isGuessLocked && (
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
          </StudentStickyActionBar>

          <ThanhCau
            index={safeIdx}
            total={pool.length}
            statuses={baiLam.statuses}
            onChangeIndex={jump}
            canRedo={guessSubmitted}
            onRedo={handleRedoCurrent}
            soundEnabled={soundEnabled}
          />

          {guessSubmitted && (
            <FeedbackBanner
              tone={guessPickedZ === target.z ? 'ok' : 'bad'}
              testId="atom-guess-feedback"
              title={
                guessPickedZ === target.z
                  ? `✓ Đúng – Đây là nguyên tử ${target.displayName} (${target.symbol}, Z = ${target.z}).`
                  : canViewGuessAnswer
                    ? `✗ Sai – Đáp án đúng là ${target.displayName} (${target.symbol}, Z = ${target.z}).`
                    : 'Chưa đúng, em chọn lại nhé'
              }
            >
              {canViewGuessAnswer && (
                <div className="text-[#1B263B]">{currentItem.coreExplanation}</div>
              )}
            </FeedbackBanner>
          )}
        </Card>
      )}

      <QuickGuideCard
        steps={[
          'Chế độ Dựng: nhập số proton, neutron vào hạt nhân và số electron vào từng lớp vỏ, rồi bấm Kiểm tra.',
          'Chế độ Đoán: quan sát số proton (+p) và các lớp electron trên mô hình để nhận diện nguyên tố.',
        ]}
      />
    </div>
  );
}
