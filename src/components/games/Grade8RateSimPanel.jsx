import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Play, Pause, RotateCcw, Check } from '../Icons';
import { GameHUD } from '../SharedUI';
import ChemText from '../shared/ChemText';
import { playSound, useGameTimer } from '../../utils/helpers';
import { Button, Card, Tabs, FeedbackBanner } from '../shared/UiKit';

export const MAX_GAS_VOLUME_ML = 247.9;

const SURFACE_MULT = {
  vien: { label: 'Viên (chậm)', mult: 1 },
  manh: { label: 'Mảnh (vừa)', mult: 2 },
  bot: { label: 'Bột (nhanh)', mult: 4 },
};

/**
 * Mô hình động học minh họa (không hiển thị công thức cho học sinh).
 */
export function computeGrade8RateK(expType, cfg) {
  if (expType === 'h2o2') {
    return cfg.catalyst ? 0.02 : 0.0002;
  }
  const conc = Number(cfg.conc) || 1;
  const temp = Number(cfg.temp) || 25;
  const surf = SURFACE_MULT[cfg.surface]?.mult || 1;
  return 0.01 * conc * Math.pow(2, (temp - 25) / 15) * surf;
}

export function computeGrade8GasVolume(k, tSec) {
  if (tSec <= 0) return 0;
  return MAX_GAS_VOLUME_ML * (1 - Math.exp(-k * tSec));
}

export function countDiffFactorsZn(a, b) {
  let diff = 0;
  if (a.conc !== b.conc) diff += 1;
  if (a.temp !== b.temp) diff += 1;
  if (a.surface !== b.surface) diff += 1;
  return diff;
}

function BeakerSvg({ title, color, expType, cfg, volMl, isRunning, k, isIncompleteAt300 = false }) {
  const pct = Math.min(1, volMl / MAX_GAS_VOLUME_ML);
  const bubbleCount = isRunning && pct < 0.98 ? Math.min(9, Math.max(1, Math.round(k * 90))) : 0;

  return (
    <div className="flex flex-col items-center gap-1.5 bg-[#F8FAFC] border border-slate-200 rounded-2xl p-3">
      <div className="text-[14px] font-extrabold" style={{ color }}>
        {title}
      </div>
      <svg viewBox="0 0 130 130" className="w-[116px] h-[116px] select-none" role="img" aria-label={title}>
        {/* Thân cốc */}
        <path
          d="M 24 20 L 24 106 A 10 10 0 0 0 34 116 L 96 116 A 10 10 0 0 0 106 106 L 106 20"
          fill="#FFFFFF"
          stroke="#475569"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        {/* Dung dịch */}
        <path
          d="M 26 58 L 104 58 L 104 106 A 8 8 0 0 1 96 114 L 34 114 A 8 8 0 0 1 26 106 Z"
          fill={expType === 'zn' ? '#E0F2FE' : '#EFF6FF'}
        />

        {/* Chất rắn ở đáy */}
        {expType === 'zn' ? (
          cfg.surface === 'vien' ? (
            <rect
              x="54"
              y="98"
              width={Math.max(4, 22 * (1 - pct * 0.85))}
              height={Math.max(4, 14 * (1 - pct * 0.85))}
              rx="3"
              fill="#64748B"
            />
          ) : cfg.surface === 'manh' ? (
            <g fill="#64748B" opacity={Math.max(0.15, 1 - pct * 0.85)}>
              <rect x="38" y="103" width="12" height="8" rx="2" />
              <rect x="56" y="101" width="14" height="9" rx="2" />
              <rect x="76" y="104" width="12" height="7" rx="2" />
            </g>
          ) : (
            <g fill="#475569" opacity={Math.max(0.1, 1 - pct * 0.9)}>
              {[36, 44, 52, 60, 68, 76, 84, 90].map((cx, i) => (
                <circle key={i} cx={cx} cy={108 - (i % 2) * 3} r="2.6" />
              ))}
            </g>
          )
        ) : cfg.catalyst ? (
          /* MnO2 màu đen không bị tiêu hao */
          <g fill="#1E293B">
            {[38, 46, 54, 62, 70, 78, 86].map((cx, i) => (
              <circle key={i} cx={cx} cy={108 - (i % 2) * 2.5} r="3" />
            ))}
          </g>
        ) : null}

        {/* Bọt khí */}
        {Array.from({ length: bubbleCount }).map((_, i) => (
          <circle
            key={i}
            cx={36 + ((i * 19) % 58)}
            cy={96 - ((i * 11) % 34)}
            r={2.5 + (i % 2)}
            fill="#FFFFFF"
            stroke={color}
            strokeWidth="1.4"
          />
        ))}
      </svg>

      <div className="text-[14px] font-extrabold text-[#1B263B] tabular-nums">
        {expType === 'zn' ? 'H₂' : 'O₂'}: {volMl.toFixed(1).replace('.', ',')} mL
      </div>
      {isIncompleteAt300 && (
        <div
          data-testid={`beaker-incomplete-${title}`}
          className="px-2 py-0.5 rounded-md bg-amber-50 border border-amber-300 text-[12px] font-bold text-[#92400E]"
        >
          Chưa kết thúc
        </div>
      )}
      {expType === 'h2o2' && cfg.catalyst && (
        <div className="text-[12.5px] font-bold text-[#047857] text-center" data-testid={`mno2-mass-${title}`}>
          MnO₂: trước 1,0 g · sau 1,0 g
        </div>
      )}
    </div>
  );
}

export default function Grade8RateSimPanel({
  soundEnabled = true,
  globalStreak = 0,
}) {
  const [expType, setExpType] = useState('zn'); // 'zn' | 'h2o2'
  const [cfgA, setCfgA] = useState({ conc: 1, temp: 25, surface: 'vien', catalyst: false });
  const [cfgB, setCfgB] = useState({ conc: 1, temp: 25, surface: 'bot', catalyst: true });

  const [simTime, setSimTime] = useState(0); // giây mô phỏng (0 .. tMax)
  const [forceCompleted, setForceCompleted] = useState(false);
  const [running, setRunning] = useState(false);

  // Hai câu hỏi dự đoán trước khi chạy
  const [predFaster, setPredFaster] = useState(null); // 'A' | 'B' | 'equal'
  const [predMoreGas, setPredMoreGas] = useState(null); // 'A' | 'B' | 'equal'
  const [predChecked, setPredChecked] = useState(false);

  const rafRef = useRef(null);
  const timer = useGameTimer(300);

  const tMax = expType === 'zn' ? 300 : 300;
  const kA = computeGrade8RateK(expType, cfgA);
  const kB = computeGrade8RateK(expType, cfgB);

  const volA = forceCompleted ? MAX_GAS_VOLUME_ML : computeGrade8GasVolume(kA, simTime);
  const volB = forceCompleted ? MAX_GAS_VOLUME_ML : computeGrade8GasVolume(kB, simTime);
  const isAIncompleteAt300 = !forceCompleted && simTime >= tMax && volA < MAX_GAS_VOLUME_ML - 1;
  const isBIncompleteAt300 = !forceCompleted && simTime >= tMax && volB < MAX_GAS_VOLUME_ML - 1;

  const multiVarWarn = expType === 'zn' && countDiffFactorsZn(cfgA, cfgB) >= 2;

  useEffect(() => {
    if (!running) return undefined;
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setSimTime(tMax);
      setRunning(false);
      return undefined;
    }

    let last = performance.now();
    const tick = (now) => {
      const dt = (now - last) / 1000;
      last = now;
      setSimTime((prev) => {
        const next = prev + dt * 45; // 45s mô phỏng mỗi giây thật (~6.6s chạy hết 300s)
        if (next >= tMax) {
          setRunning(false);
          return tMax;
        }
        return next;
      });
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [running, tMax]);

  const resetSim = () => {
    setRunning(false);
    setSimTime(0);
    setForceCompleted(false);
    setPredChecked(false);
  };

  const switchExp = (nextExp) => {
    setExpType(nextExp);
    setRunning(false);
    setSimTime(0);
    setForceCompleted(false);
    setPredFaster(null);
    setPredMoreGas(null);
    setPredChecked(false);
    if (nextExp === 'zn') {
      setCfgA({ conc: 1, temp: 25, surface: 'vien', catalyst: false });
      setCfgB({ conc: 1, temp: 25, surface: 'bot', catalyst: true });
    } else {
      setCfgA({ conc: 1, temp: 25, surface: 'vien', catalyst: false });
      setCfgB({ conc: 1, temp: 25, surface: 'vien', catalyst: true });
    }
    playSound('click', soundEnabled);
  };

  // Đáp án chuẩn cho 2 câu dự đoán
  const trueFaster = Math.abs(kA - kB) < 1e-9 ? 'equal' : kA > kB ? 'A' : 'B';
  const trueMoreGas = 'equal'; // Cả hai cốc cùng lượng chất hạn chế nên cuối cùng cùng tiến tới 247,9 mL

  // Dựng đường cong SVG cho đồ thị V(t)
  const graphPaths = useMemo(() => {
    const W = 440;
    const H = 220;
    const padL = 56;
    const padR = 20;
    const padT = 22;
    const padB = 34;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const yMax = 280;

    const toX = (t) => padL + (t / tMax) * plotW;
    const toY = (v) => padT + plotH - (v / yMax) * plotH;

    const buildPath = (k, curT) => {
      const steps = 60;
      const limit = forceCompleted ? tMax : Math.max(0, Math.min(tMax, curT));
      if (limit <= 0) return '';
      const pts = [];
      for (let i = 0; i <= steps; i += 1) {
        const t = (limit * i) / steps;
        const v = forceCompleted && i === steps
          ? MAX_GAS_VOLUME_ML
          : computeGrade8GasVolume(k, forceCompleted ? t * 4 : t);
        pts.push(`${i === 0 ? 'M' : 'L'} ${toX(t).toFixed(1)} ${toY(v).toFixed(1)}`);
      }
      return pts.join(' ');
    };

    return {
      W, H, padL, padR, padT, padB, plotW, plotH,
      y247: toY(MAX_GAS_VOLUME_ML),
      toX, toY,
      pathA: buildPath(kA, simTime),
      pathB: buildPath(kB, simTime),
    };
  }, [kA, kB, simTime, tMax, forceCompleted]);

  const handleRunClick = () => {
    if (simTime >= tMax || forceCompleted) {
      setSimTime(0);
      setForceCompleted(false);
    }
    setRunning((r) => !r);
    playSound('click', soundEnabled);
  };

  const handleFastFinish = () => {
    setRunning(false);
    setForceCompleted(false);
    setSimTime(tMax);
    playSound('snap', soundEnabled);
  };

  const handleCompleteReaction = () => {
    setRunning(false);
    setSimTime(tMax);
    setForceCompleted(true);
    playSound('correct', soundEnabled);
  };

  const handleCheckPredictions = () => {
    if (!predFaster || !predMoreGas) {
      playSound('wrong', soundEnabled);
      return;
    }
    setPredChecked(true);
    const ok = predFaster === trueFaster && predMoreGas === trueMoreGas;
    playSound(ok ? 'correct' : 'wrong', soundEnabled);
  };

  return (
    <div className="space-y-4" data-testid="grade8-rate-sim">
      <GameHUD
        label="Lớp 8 • Bài 7. Tốc độ phản ứng và chất xúc tác"
        title={expType === 'zn' ? 'Thí nghiệm Zn + HCl dư' : 'Thí nghiệm phân hủy H₂O₂'}
        subtitle="So sánh trực tiếp hai cốc A và B"
        timer={timer}
        score={0}
        streak={globalStreak}
      />

      <div className="bg-white rounded-2xl p-2.5 border border-slate-200 shadow-xs">
        <Tabs
          value={expType}
          onChange={switchExp}
          items={[
            { id: 'zn', label: '1. Zn (0,65 g) + 100 mL HCl dư', testId: 'g8-rate-tab-zn' },
            { id: 'h2o2', label: '2. Phân hủy H₂O₂ (0,02 mol) + MnO₂', testId: 'g8-rate-tab-h2o2' },
          ]}
        />
      </div>

      {/* Chọn điều kiện cho Cốc A và Cốc B */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {[
          { key: 'A', title: 'Cốc A', color: '#1D4ED8', cfg: cfgA, setCfg: setCfgA },
          { key: 'B', title: 'Cốc B', color: '#C93C1B', cfg: cfgB, setCfg: setCfgB },
        ].map(({ key, title, color, cfg, setCfg }) => (
          <Card key={key} padding="sm" className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[15px] font-extrabold" style={{ color }}>
                {title}
              </span>
              <span className="text-[12.5px] font-semibold text-[#475569]">
                {expType === 'zn' ? '0,65 g Zn + 100 mL HCl dư' : '0,02 mol H₂O₂'}
              </span>
            </div>

            {expType === 'zn' ? (
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[13px] font-bold text-[#475569] w-24">Nồng độ HCl:</span>
                  {[0.5, 1, 2].map((c) => (
                    <button
                      key={c}
                      type="button"
                      data-testid={`g8-rate-${key}-conc-${c}`}
                      onClick={() => { setCfg((p) => ({ ...p, conc: c })); resetSim(); }}
                      className={`min-h-[36px] px-2.5 rounded-lg text-[13px] font-bold border cursor-pointer ${
                        cfg.conc === c ? 'bg-[#1B263B] text-white border-[#1B263B]' : 'bg-white text-[#1B263B] border-slate-300'
                      }`}
                    >
                      {String(c).replace('.', ',')} M
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[13px] font-bold text-[#475569] w-24">Nhiệt độ:</span>
                  {[25, 40, 55].map((t) => (
                    <button
                      key={t}
                      type="button"
                      data-testid={`g8-rate-${key}-temp-${t}`}
                      onClick={() => { setCfg((p) => ({ ...p, temp: t })); resetSim(); }}
                      className={`min-h-[36px] px-2.5 rounded-lg text-[13px] font-bold border cursor-pointer ${
                        cfg.temp === t ? 'bg-[#1B263B] text-white border-[#1B263B]' : 'bg-white text-[#1B263B] border-slate-300'
                      }`}
                    >
                      {t} °C
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[13px] font-bold text-[#475569] w-24">Dạng kẽm:</span>
                  {['vien', 'manh', 'bot'].map((s) => (
                    <button
                      key={s}
                      type="button"
                      data-testid={`g8-rate-${key}-surf-${s}`}
                      onClick={() => { setCfg((p) => ({ ...p, surface: s })); resetSim(); }}
                      className={`min-h-[36px] px-2.5 rounded-lg text-[13px] font-bold border cursor-pointer ${
                        cfg.surface === s ? 'bg-[#1B263B] text-white border-[#1B263B]' : 'bg-white text-[#1B263B] border-slate-300'
                      }`}
                    >
                      {s === 'vien' ? 'Viên' : s === 'manh' ? 'Mảnh' : 'Bột'}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[13px] font-bold text-[#475569]">Xúc tác MnO₂:</span>
                {[
                  { val: false, label: 'Không có MnO₂' },
                  { val: true, label: 'Có 1,0 g MnO₂' },
                ].map((opt) => (
                  <button
                    key={String(opt.val)}
                    type="button"
                    data-testid={`g8-rate-${key}-cat-${opt.val}`}
                    onClick={() => { setCfg((p) => ({ ...p, catalyst: opt.val })); resetSim(); }}
                    className={`min-h-[40px] px-3 rounded-xl text-[13px] font-bold border cursor-pointer ${
                      cfg.catalyst === opt.val ? 'bg-[#1B263B] text-white border-[#1B263B]' : 'bg-white text-[#1B263B] border-slate-300'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          </Card>
        ))}
      </div>

      {/* Cảnh báo đổi nhiều yếu tố cùng lúc */}
      {multiVarWarn && (
        <FeedbackBanner tone="hint" title="Lưu ý thiết kế thí nghiệm" testId="g8-rate-multivar-warn">
          Bạn đang đổi nhiều yếu tố cùng lúc, chưa kết luận được do yếu tố nào. Hãy chỉ thay đổi 1 yếu tố giữa Cốc A và Cốc B!
        </FeedbackBanner>
      )}

      {/* Câu hỏi dự đoán trước khi chạy */}
      <Card padding="sm" className="space-y-3 bg-[#FFFBEB]/60 border-amber-200">
        <div className="text-[14px] font-extrabold text-[#92400E]">Dự đoán trước khi chạy thí nghiệm:</div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <div className="text-[14px] font-bold text-[#1B263B]">1. Cốc nào nhanh hơn?</div>
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'A', label: 'Cốc A' },
                { id: 'B', label: 'Cốc B' },
                { id: 'equal', label: 'Bằng nhau' },
              ].map((o) => (
                <button
                  key={o.id}
                  type="button"
                  data-testid={`g8-pred-fast-${o.id}`}
                  onClick={() => { setPredFaster(o.id); setPredChecked(false); }}
                  className={`min-h-[40px] px-3 rounded-xl text-[13px] font-bold border cursor-pointer ${
                    predFaster === o.id ? 'bg-[#1B263B] text-white border-[#1B263B]' : 'bg-white text-[#1B263B] border-slate-300'
                  }`}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="text-[14px] font-bold text-[#1B263B]">2. Cuối cùng cốc nào nhiều khí hơn?</div>
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'A', label: 'Cốc A' },
                { id: 'B', label: 'Cốc B' },
                { id: 'equal', label: 'Bằng nhau' },
              ].map((o) => (
                <button
                  key={o.id}
                  type="button"
                  data-testid={`g8-pred-gas-${o.id}`}
                  onClick={() => { setPredMoreGas(o.id); setPredChecked(false); }}
                  className={`min-h-[40px] px-3 rounded-xl text-[13px] font-bold border cursor-pointer ${
                    predMoreGas === o.id ? 'bg-[#1B263B] text-white border-[#1B263B]' : 'bg-white text-[#1B263B] border-slate-300'
                  }`}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" size="sm" data-testid="g8-pred-check" onClick={handleCheckPredictions} leftIcon={<Check className="w-4 h-4" />}>
            Kiểm tra dự đoán
          </Button>
          {predChecked && (
            <span className={`text-[14px] font-extrabold ${predFaster === trueFaster && predMoreGas === trueMoreGas ? 'text-[#047857]' : 'text-[#B91C1C]'}`} data-testid="g8-pred-result">
              {predFaster === trueFaster && predMoreGas === trueMoreGas
                ? '✓ Dự đoán hoàn toàn chính xác! Phản ứng nhanh hơn không làm tăng tổng lượng khí (cùng 247,9 mL).'
                : `✗ Chưa chính xác: Cốc nhanh hơn là ${trueFaster === 'equal' ? 'hai cốc bằng nhau' : `Cốc ${trueFaster}`}; tổng thể tích khí cuối cùng luôn bằng nhau (247,9 mL).`}
            </span>
          )}
        </div>
      </Card>

      {/* Mô phỏng 2 cốc cạnh nhau + 1 đồ thị thể tích khí */}
      <Card padding="md" className="space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          <div className="lg:col-span-5 grid grid-cols-2 gap-3">
            <BeakerSvg title="Cốc A" color="#1D4ED8" expType={expType} cfg={cfgA} volMl={volA} isRunning={running} k={kA} isIncompleteAt300={isAIncompleteAt300} />
            <BeakerSvg title="Cốc B" color="#C93C1B" expType={expType} cfg={cfgB} volMl={volB} isRunning={running} k={kB} isIncompleteAt300={isBIncompleteAt300} />
          </div>

          <div className="lg:col-span-7 flex flex-col items-center">
            <div className="flex flex-wrap items-center justify-center gap-4 mb-2 text-[13px] font-bold text-[#1B263B]" data-testid="g8-rate-legend">
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block w-5 h-1 rounded-full bg-[#1D4ED8]" />
                <span>Cốc A</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block w-5 h-1 rounded-full bg-[#C93C1B]" />
                <span>Cốc B</span>
              </span>
            </div>
            <svg
              viewBox={`0 0 ${graphPaths.W} ${graphPaths.H}`}
              className="w-full max-w-[460px] h-auto select-none bg-white border border-slate-200 rounded-2xl"
              role="img"
              aria-label="Đồ thị thể tích khí theo thời gian của Cốc A và Cốc B"
              data-testid="g8-rate-graph"
            >
              {/* Đường tiệm cận 247,9 mL chỉ hiện sau khi bắt đầu chạy hoặc kiểm tra dự đoán */}
              {(simTime > 0 || forceCompleted || predChecked) && (
                <>
                  <line
                    x1={graphPaths.padL}
                    y1={graphPaths.y247}
                    x2={graphPaths.W - graphPaths.padR}
                    y2={graphPaths.y247}
                    stroke="#047857"
                    strokeWidth="1.5"
                    strokeDasharray="5 4"
                  />
                  <text
                    x={graphPaths.W - graphPaths.padR - 2}
                    y={graphPaths.y247 - 5}
                    textAnchor="end"
                    fill="#047857"
                    fontSize="11.5"
                    fontWeight="700"
                    fontFamily="Inter, sans-serif"
                  >
                    247,9 mL (tối đa)
                  </text>
                </>
              )}

              {/* Trục tọa độ */}
              <line
                x1={graphPaths.padL}
                y1={graphPaths.padT}
                x2={graphPaths.padL}
                y2={graphPaths.H - graphPaths.padB}
                stroke="#334155"
                strokeWidth="1.8"
              />
              <line
                x1={graphPaths.padL}
                y1={graphPaths.H - graphPaths.padB}
                x2={graphPaths.W - graphPaths.padR}
                y2={graphPaths.H - graphPaths.padB}
                stroke="#334155"
                strokeWidth="1.8"
              />

              {/* Nhãn trục Y */}
              {[0, 100, 200].map((v) => (
                <g key={v}>
                  <text
                    x={graphPaths.padL - 7}
                    y={graphPaths.toY(v) + 4}
                    textAnchor="end"
                    fill="#475569"
                    fontSize="11"
                    fontWeight="600"
                    fontFamily="Inter, sans-serif"
                  >
                    {v}
                  </text>
                </g>
              ))}
              <text
                x={14}
                y={graphPaths.padT + 4}
                fill="#1B263B"
                fontSize="11.5"
                fontWeight="700"
                fontFamily="Inter, sans-serif"
              >
                V (mL)
              </text>

              {/* Nhãn trục X */}
              {[0, 100, 200, 300].map((t) => (
                <text
                  key={t}
                  x={graphPaths.toX(t)}
                  y={graphPaths.H - graphPaths.padB + 15}
                  textAnchor="middle"
                  fill="#475569"
                  fontSize="11"
                  fontWeight="600"
                  fontFamily="Inter, sans-serif"
                >
                  {t}s
                </text>
              ))}
              <text
                x={graphPaths.W - graphPaths.padR}
                y={graphPaths.H - 6}
                textAnchor="end"
                fill="#1B263B"
                fontSize="11.5"
                fontWeight="700"
                fontFamily="Inter, sans-serif"
              >
                Thời gian t
              </text>

              {/* Hai đường cong Cốc A & Cốc B */}
              {graphPaths.pathA && (
                <path d={graphPaths.pathA} fill="none" stroke="#1D4ED8" strokeWidth="3" strokeLinecap="round" />
              )}
              {graphPaths.pathB && (
                <path d={graphPaths.pathB} fill="none" stroke="#C93C1B" strokeWidth="3" strokeLinecap="round" />
              )}
            </svg>
            <div className="text-[13px] text-[#475569] mt-1.5 font-medium">
              Mô hình minh họa ·{' '}
              {forceCompleted ? (
                <strong className="text-[#047857]">Khi phản ứng kết thúc hoàn toàn (cả 2 cốc: 247,9 mL)</strong>
              ) : (
                <>Thời gian hiện tại: <strong className="tabular-nums">{Math.round(simTime)} s</strong> / {tMax} s</>
              )}
            </div>
          </div>
        </div>

        {/* Nút điều khiển mô phỏng */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <Button
            variant="primary"
            size="md"
            data-testid="g8-rate-play"
            onClick={handleRunClick}
            leftIcon={running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          >
            {running ? 'Tạm dừng' : (simTime >= tMax || forceCompleted) ? 'Chạy lại' : 'Chạy thí nghiệm'}
          </Button>
          <Button
            variant="secondary"
            size="md"
            data-testid="g8-rate-finish"
            onClick={handleFastFinish}
          >
            Xem đến 300 s
          </Button>
          <Button
            variant="secondary"
            size="md"
            data-testid="g8-rate-complete"
            onClick={handleCompleteReaction}
          >
            Khi phản ứng kết thúc
          </Button>
          <Button
            variant="secondary"
            size="md"
            data-testid="g8-rate-reset"
            onClick={resetSim}
            leftIcon={<RotateCcw className="w-4 h-4" />}
          >
            Đặt lại
          </Button>
        </div>

        {expType === 'h2o2' && (simTime > 0 || forceCompleted || predChecked) && (
          <div className="rounded-xl bg-[#EFF6FF] border border-blue-200 px-3.5 py-2.5 text-[14px] text-[#1B263B]">
            <ChemText text="Phương trình: 2H₂O₂ → 2H₂O + O₂↑ (xúc tác MnO₂). Chất xúc tác làm tăng tốc độ phản ứng nhưng KHÔNG bị tiêu hao sau phản ứng (khối lượng MnO₂ trước và sau đều là 1,0 g)." />
          </div>
        )}
      </Card>
    </div>
  );
}
