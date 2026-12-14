import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Eye,
  Zap,
  Sliders,
  Play,
  Pause,
} from '../Icons';
import {
  computeCollisionMetrics,
  VANT_HOFF_PRESETS,
  computeVantHoff,
  evaluateVantHoffAttempt,
  MASS_ACTION_PRESETS,
  computeMassActionFactor,
  evaluateMassActionAttempt,
  formatChemNumber,
} from '../../data/hk2Ch5Ch6InteractiveData';
import { playSound } from '../../utils/helpers';

const CANVAS_W = 460;
const CANVAS_H = 260;

function createParticles(conc, pistonX) {
  const countPerType = Math.round(7 * conc); // 7..21 hạt mỗi loại
  const particles = [];
  const maxX = Math.max(120, pistonX - 18);
  for (let i = 0; i < countPerType * 2; i++) {
    const type = i % 2 === 0 ? 'A' : 'B';
    const angle = (i * 2.39996) % (Math.PI * 2);
    const baseSpeed = 1.05 + ((i * 17) % 10) * 0.09;
    particles.push({
      type,
      x: 24 + ((i * 61) % Math.max(60, maxX - 36)),
      y: 24 + ((i * 43) % (CANVAS_H - 48)),
      vx: Math.cos(angle) * baseSpeed,
      vy: Math.sin(angle) * baseSpeed,
      r: type === 'A' ? 6.5 : 5.5,
      cooldown: 0,
    });
  }
  return particles;
}

/**
 * Giản đồ rào năng lượng hoạt hóa E_a đồng bộ trực tiếp với nút Xúc tác & Nhiệt độ.
 */
function ActivationBarrierSvg({ hasCatalyst, tempC, metrics }) {
  const peakYNoCat = 42;
  const peakYCat = 104;
  const reactantY = 148;
  const productY = 198;

  // Mức động năng trung bình của hạt tăng theo T (20..80 °C)
  const tempNorm = (tempC - 20) / 60;
  const avgEnergyY = Math.round(reactantY - 12 - tempNorm * 46);

  return (
    <svg
      viewBox="0 0 380 250"
      className="w-full h-auto bg-white rounded-2xl border border-slate-200"
      role="img"
      aria-label="Giản đồ hàng rào năng lượng hoạt hóa Ea đồng bộ với chất xúc tác"
      data-testid="kinetics-ea-svg"
    >
      <rect x="6" y="6" width="368" height="238" rx="12" fill="#F8FAFC" stroke="#E2E8F0" />
      <text x="190" y="25" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#1B263B">
        Hàng rào Năng lượng Hoạt hóa (E_a)
      </text>

      {/* Trục */}
      <line x1="36" y1="224" x2="36" y2="34" stroke="#475569" strokeWidth="1.5" />
      <polygon points="36,28 32,36 40,36" fill="#475569" />
      <text x="30" y="42" textAnchor="end" fontSize="9.5" fontWeight="800" fill="#475569">
        E
      </text>
      <line x1="36" y1="224" x2="360" y2="224" stroke="#475569" strokeWidth="1.5" />
      <text x="356" y="237" textAnchor="end" fontSize="9" fontWeight="700" fill="#64748B">
        Tiến trình PƯ
      </text>

      {/* Đường mức Chất đầu & Sản phẩm */}
      <line x1="48" y1={reactantY} x2="262" y2={reactantY} stroke="#94A3B8" strokeWidth="1" strokeDasharray="3 3" />
      <line x1="48" y1={reactantY} x2="96" y2={reactantY} stroke="#1B263B" strokeWidth="3.5" strokeLinecap="round" />
      <text x="72" y={reactantY + 15} textAnchor="middle" fontSize="10" fontWeight="800" fill="#1B263B">
        Chất đầu
      </text>

      <line x1="258" y1={productY} x2="348" y2={productY} stroke="#1B263B" strokeWidth="3.5" strokeLinecap="round" />
      <text x="303" y={productY + 15} textAnchor="middle" fontSize="10" fontWeight="800" fill="#1B263B">
        Sản phẩm
      </text>

      {/* Vạch động năng trung bình của hạt theo T */}
      <line x1="44" y1={avgEnergyY} x2="245" y2={avgEnergyY} stroke="#2563EB" strokeWidth="1.3" strokeDasharray="4 3" />
      <text x="46" y={avgEnergyY - 4} fontSize="9" fontWeight="700" fill="#1D4ED8">
        Động năng hạt ({tempC} °C)
      </text>

      {/* Đường cong KHÔNG xúc tác */}
      <path
        d={`M 96 ${reactantY} C 132 ${reactantY}, 145 ${peakYNoCat}, 178 ${peakYNoCat} C 211 ${peakYNoCat}, 228 ${productY}, 258 ${productY}`}
        fill="none"
        stroke="#E84A27"
        strokeWidth={hasCatalyst ? 2 : 3.2}
        opacity={hasCatalyst ? 0.42 : 1}
      />

      {/* Đường cong CÓ xúc tác (nổi bật khi bật XT) */}
      <path
        d={`M 96 ${reactantY} C 132 ${reactantY}, 145 ${peakYCat}, 178 ${peakYCat} C 211 ${peakYCat}, 228 ${productY}, 258 ${productY}`}
        fill="none"
        stroke="#059669"
        strokeWidth={hasCatalyst ? 3.5 : 1.6}
        strokeDasharray={hasCatalyst ? 'none' : '5 4'}
        opacity={hasCatalyst ? 1 : 0.3}
      />

      {/* Mũi tên E_a đang hoạt động */}
      <line
        x1="178"
        y1={reactantY}
        x2="178"
        y2={(hasCatalyst ? peakYCat : peakYNoCat) + 6}
        stroke={hasCatalyst ? '#059669' : '#E84A27'}
        strokeWidth="2.2"
      />
      <polygon
        points={
          hasCatalyst
            ? `178,${peakYCat} 173,${peakYCat + 8} 183,${peakYCat + 8}`
            : `178,${peakYNoCat} 173,${peakYNoCat + 8} 183,${peakYNoCat + 8}`
        }
        fill={hasCatalyst ? '#059669' : '#E84A27'}
      />

      {/* Nhãn giá trị E_a hiện hành */}
      <rect
        x="190"
        y={hasCatalyst ? peakYCat - 16 : peakYNoCat + 2}
        width="162"
        height="24"
        rx="7"
        fill={hasCatalyst ? '#ECFDF5' : '#FFF7ED'}
        stroke={hasCatalyst ? '#34D399' : '#FB923C'}
      />
      <text
        x="271"
        y={(hasCatalyst ? peakYCat - 16 : peakYNoCat + 2) + 15}
        textAnchor="middle"
        fontSize="10"
        fontWeight="800"
        fill={hasCatalyst ? '#065F46' : '#C2410C'}
      >
        {hasCatalyst ? `Có XT: E_a' = ${metrics.eaBarrier} kJ/mol` : `Không XT: E_a = ${metrics.eaBarrier} kJ/mol`}
      </text>

      {/* Δ_rH°₂₉₈ KHÔNG ĐỔI */}
      <line x1="274" y1={reactantY} x2="274" y2={productY - 5} stroke="#2563EB" strokeWidth="2" />
      <polygon points={`274,${productY} 270,${productY - 7} 278,${productY - 7}`} fill="#2563EB" />
      <rect x="282" y="160" width="84" height="24" rx="6" fill="#EFF6FF" stroke="#93C5FD" />
      <text x="324" y="176" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#1D4ED8">
        Δ_rH° không đổi
      </text>
    </svg>
  );
}

/**
 * Hạng mục 2 — Chương 6:
 * 1) Buồng mô phỏng va chạm hiệu quả (60fps Canvas, 5 yếu tố độc lập) + Giản đồ E_a SVG đồng bộ
 * 2) Khung Luyện & Modify GV: Van't Hoff & Định luật tác dụng khối lượng
 */
export default function KineticsCollisionLabPanel({
  soundEnabled = true,
  teacherMode = false,
  onAwardPoints,
}) {
  // ===== 5 yếu tố độc lập cho buồng mô phỏng =====
  const [conc, setConc] = useState(1.5);
  const [pressure, setPressure] = useState(1);
  const [tempC, setTempC] = useState(30);
  const [surfaceMode, setSurfaceMode] = useState('block'); // 'block' | 'powder'
  const [hasCatalyst, setHasCatalyst] = useState(false);
  const [isRunning, setIsRunning] = useState(true);
  const [liveStats, setLiveStats] = useState({ perSec: 0, total: 0 });

  const metrics = useMemo(
    () => computeCollisionMetrics({ conc, pressure, tempC, surfaceMode, hasCatalyst }),
    [conc, pressure, tempC, surfaceMode, hasCatalyst],
  );

  // Refs cho vòng lặp Canvas 60fps (không gọi setState mỗi frame)
  const canvasRef = useRef(null);
  const simParamsRef = useRef({ ...metrics, isRunning });
  const particlesRef = useRef([]);
  const flashesRef = useRef([]);
  const counterRef = useRef({ recentTimes: [], total: 0 });

  useEffect(() => {
    simParamsRef.current = { ...metrics, isRunning };
    const pistonX = Math.round(CANVAS_W - 14 - ((metrics.pressure - 1) / 2) * (CANVAS_W * 0.44));
    const targetCount = Math.round(7 * metrics.conc) * 2;
    if (particlesRef.current.length !== targetCount) {
      particlesRef.current = createParticles(metrics.conc, pistonX);
    } else {
      particlesRef.current.forEach((p) => {
        if (p.x > pistonX - p.r - 4) p.x = pistonX - p.r - 6;
      });
    }
  }, [metrics, isRunning]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const isJsdom = typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent || '');
    const ctx = !isJsdom && typeof canvas.getContext === 'function' ? canvas.getContext('2d') : null;
    if (!ctx) return undefined;

    if (particlesRef.current.length === 0) {
      particlesRef.current = createParticles(simParamsRef.current.conc, CANVAS_W - 14);
    }

    let rafId = 0;
    let lastHudSync = performance.now();

    const drawSolidTargets = (surfaceModeVal, pistonX) => {
      if (surfaceModeVal === 'block') {
        // 1 khối rắn lớn ở đáy-trái buồng
        const bx = 18;
        const by = CANVAS_H - 58;
        const bw = 62;
        const bh = 44;
        ctx.fillStyle = '#475569';
        ctx.strokeStyle = '#1B263B';
        ctx.lineWidth = 2;
        ctx.fillRect(bx, by, bw, bh);
        ctx.strokeRect(bx, by, bw, bh);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 10px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Khối rắn', bx + bw / 2, by + bh / 2 + 3);
        return [{ x: bx + bw / 2, y: by + bh / 2, r: 30 }];
      }

      // Bột mịn: 8 hạt rắn nhỏ phân tán đều tăng diện tích tiếp xúc
      const grains = [];
      const usableW = Math.max(120, pistonX - 48);
      for (let i = 0; i < 8; i++) {
        const gx = 28 + ((i + 0.5) * usableW) / 8;
        const gy = i % 2 === 0 ? CANVAS_H - 26 : CANVAS_H - 54;
        ctx.beginPath();
        ctx.arc(gx, gy, 8.5, 0, Math.PI * 2);
        ctx.fillStyle = '#64748B';
        ctx.fill();
        ctx.strokeStyle = '#1B263B';
        ctx.lineWidth = 1.4;
        ctx.stroke();
        grains.push({ x: gx, y: gy, r: 9.5 });
      }
      return grains;
    };

    const tick = (now) => {
      const params = simParamsRef.current;
      const pistonX = Math.round(CANVAS_W - 14 - ((params.pressure - 1) / 2) * (CANVAS_W * 0.44));

      // Nền buồng phản ứng
      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // Vùng khí nén bởi Piston
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(8, 8, pistonX - 8, CANVAS_H - 16);
      ctx.strokeStyle = '#CBD5E1';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(8, 8, pistonX - 8, CANVAS_H - 16);

      // Vẽ thanh Piston nén bên phải
      ctx.fillStyle = '#1B263B';
      ctx.fillRect(pistonX, 8, 12, CANVAS_H - 16);
      if (pistonX < CANVAS_W - 22) {
        ctx.fillStyle = '#94A3B8';
        ctx.fillRect(pistonX + 12, CANVAS_H / 2 - 6, CANVAS_W - pistonX - 16, 12);
      }

      const solidNodes = drawSolidTargets(params.surfaceMode, pistonX);
      const particles = particlesRef.current;
      const speedScale = params.speedMultiplier;

      if (params.isRunning) {
        // Cập nhật vị trí hạt
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          if (p.cooldown > 0) p.cooldown -= 1;
          p.x += p.vx * speedScale;
          p.y += p.vy * speedScale;

          if (p.x - p.r < 10) {
            p.x = 10 + p.r;
            p.vx = Math.abs(p.vx);
          } else if (p.x + p.r > pistonX - 2) {
            p.x = pistonX - 2 - p.r;
            p.vx = -Math.abs(p.vx);
          }
          if (p.y - p.r < 10) {
            p.y = 10 + p.r;
            p.vy = Math.abs(p.vy);
          } else if (p.y + p.r > CANVAS_H - 10) {
            p.y = CANVAS_H - 10 - p.r;
            p.vy = -Math.abs(p.vy);
          }

          // Va chạm với bề mặt rắn
          for (let s = 0; s < solidNodes.length; s++) {
            const sn = solidNodes[s];
            const dx = p.x - sn.x;
            const dy = p.y - sn.y;
            const minD = p.r + sn.r;
            if (dx * dx + dy * dy < minD * minD && p.cooldown === 0) {
              p.vy = -Math.abs(p.vy) - 0.1;
              p.cooldown = 16;
              if (Math.random() < params.effectiveFraction * (params.surfaceMode === 'powder' ? 0.95 : 0.45)) {
                flashesRef.current.push({ x: (p.x + sn.x) / 2, y: (p.y + sn.y) / 2, life: 1 });
                counterRef.current.total += 1;
                counterRef.current.recentTimes.push(now);
              }
            }
          }
        }

        // Va chạm giữa hạt A và hạt B
        for (let i = 0; i < particles.length; i++) {
          for (let j = i + 1; j < particles.length; j++) {
            const a = particles[i];
            const b = particles[j];
            if (a.type === b.type) continue;
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const minD = a.r + b.r;
            if (dx * dx + dy * dy < minD * minD) {
              const tvx = a.vx;
              const tvy = a.vy;
              a.vx = b.vx;
              a.vy = b.vy;
              b.vx = tvx;
              b.vy = tvy;
              if (a.cooldown === 0 && b.cooldown === 0) {
                a.cooldown = 14;
                b.cooldown = 14;
                if (Math.random() < params.effectiveFraction) {
                  flashesRef.current.push({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, life: 1 });
                  counterRef.current.total += 1;
                  counterRef.current.recentTimes.push(now);
                }
              }
            }
          }
        }
      }

      // Vẽ hạt
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.type === 'A' ? '#E84A27' : '#2563EB';
        ctx.fill();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }

      // Vẽ hiệu ứng lóe sáng va chạm hiệu quả
      const flashes = flashesRef.current;
      for (let i = flashes.length - 1; i >= 0; i--) {
        const fl = flashes[i];
        ctx.beginPath();
        ctx.arc(fl.x, fl.y, 16 * (1.2 - fl.life * 0.7), 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(245, 158, 11, ${fl.life})`;
        ctx.lineWidth = 2.6;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(fl.x, fl.y, 6 * fl.life, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(250, 204, 21, ${fl.life})`;
        ctx.fill();
        fl.life -= 0.055;
        if (fl.life <= 0) flashes.splice(i, 1);
      }

      // Đồng bộ đồng hồ UI nhẹ mỗi ~450ms (KHÔNG gọi setState mỗi frame)
      if (now - lastHudSync >= 450) {
        lastHudSync = now;
        const cutoff = now - 2000;
        counterRef.current.recentTimes = counterRef.current.recentTimes.filter((t) => t >= cutoff);
        const perSec = Math.round((counterRef.current.recentTimes.length / 2) * 10) / 10;
        setLiveStats({ perSec, total: counterRef.current.total });
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  // ===== KHỐI 2: LUYỆN & MODIFY GV (VAN'T HOFF & TÁC DỤNG KHỐI LƯỢNG) =====
  const [practiceTab, setPracticeTab] = useState('vant_hoff'); // 'vant_hoff' | 'mass_action'

  // --- Van't Hoff state ---
  const [vhPresetId, setVhPresetId] = useState(VANT_HOFF_PRESETS[0].id);
  const [vhModifyOpen, setVhModifyOpen] = useState(false);
  const [vhParams, setVhParams] = useState(() => ({ ...VANT_HOFF_PRESETS[0] }));
  const [vhInput, setVhInput] = useState('');
  const [vhFeedback, setVhFeedback] = useState(null);

  const selectVhPreset = (preset) => {
    setVhPresetId(preset.id);
    setVhParams({ ...preset });
    setVhInput('');
    setVhFeedback(null);
    playSound('click', soundEnabled);
  };

  const handleCheckVantHoff = () => {
    const res = evaluateVantHoffAttempt(vhParams, vhInput);
    setVhFeedback(res);
    if (res.ok) {
      playSound('correct', soundEnabled);
      onAwardPoints?.(
        {
          id: `ch6_vh_${vhPresetId}_${vhParams.gamma}_${vhParams.t1Temp}_${vhParams.t2Temp}`,
          topicName: "Ch. 6: Hệ số nhiệt độ Van't Hoff",
          title: vhParams.title || "Bài tập Van't Hoff",
        },
        15,
      );
    } else {
      playSound('wrong', soundEnabled);
    }
  };

  const handleTeacherSolveVh = () => {
    const calc = computeVantHoff(vhParams);
    if (!calc.valid) return;
    setVhInput(String(calc.answer).replace('.', ','));
    setVhFeedback({
      ok: true,
      calc,
      msg: `Đáp án mẫu (GV): ${formatChemNumber(calc.answer, 2)}${calc.mode === 'time_t2' ? ` ${vhParams.timeUnit || 'phút'}` : ' lần'}.`,
    });
    playSound('snap', soundEnabled);
  };

  // --- Định luật tác dụng khối lượng state ---
  const [maPresetId, setMaPresetId] = useState(MASS_ACTION_PRESETS[0].id);
  const [maModifyOpen, setMaModifyOpen] = useState(false);
  const [maConfig, setMaConfig] = useState(() => ({
    ...MASS_ACTION_PRESETS[0],
    reactants: MASS_ACTION_PRESETS[0].reactants.map((r) => ({ ...r })),
  }));
  const [maSelectedIds, setMaSelectedIds] = useState(() =>
    MASS_ACTION_PRESETS[0].reactants.map((r) => r.id),
  );
  const [maInput, setMaInput] = useState('');
  const [maFeedback, setMaFeedback] = useState(null);

  const selectMaPreset = (preset) => {
    setMaPresetId(preset.id);
    setMaConfig({
      ...preset,
      reactants: preset.reactants.map((r) => ({ ...r })),
    });
    setMaSelectedIds([]);
    setMaInput('');
    setMaFeedback(null);
    playSound('click', soundEnabled);
  };

  const toggleMaReactant = (rid) => {
    setMaSelectedIds((prev) =>
      prev.includes(rid) ? prev.filter((x) => x !== rid) : [...prev, rid],
    );
    setMaFeedback(null);
    playSound('click', soundEnabled);
  };

  const handleCheckMassAction = () => {
    const res = evaluateMassActionAttempt(maConfig, {
      selectedIds: maSelectedIds,
      factorInput: maInput,
    });
    setMaFeedback(res);
    if (res.ok) {
      playSound('correct', soundEnabled);
      onAwardPoints?.(
        {
          id: `ch6_ma_${maPresetId}_${maConfig.pressureFactor}`,
          topicName: 'Ch. 6: Định luật tác dụng khối lượng',
          title: maConfig.equation,
        },
        15,
      );
    } else {
      playSound('wrong', soundEnabled);
    }
  };

  const handleTeacherSolveMa = () => {
    const calc = computeMassActionFactor(maConfig);
    setMaSelectedIds(calc.activeIds);
    setMaInput(String(calc.correctFactor).replace('.', ','));
    setMaFeedback({
      ok: true,
      calc,
      msg: `Đáp án mẫu (GV): ${calc.rateLawText} ⇒ tốc độ thay đổi ${formatChemNumber(calc.correctFactor, 2)} lần.`,
    });
    playSound('snap', soundEnabled);
  };

  const resetCollisionDefaults = () => {
    setConc(1.5);
    setPressure(1);
    setTempC(30);
    setSurfaceMode('block');
    setHasCatalyst(false);
    counterRef.current = { recentTimes: [], total: 0 };
    setLiveStats({ perSec: 0, total: 0 });
    playSound('click', soundEnabled);
  };

  return (
    <div className="space-y-4" data-testid="kinetics-collision-lab-panel">
      {/* KHỐI 1: BUỒNG MÔ PHỎNG VA CHẠM HIỆU QUẢ (5 YẾU TỐ) + GIẢN ĐỒ Ea */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs font-bold uppercase tracking-wide text-[#E84A27]">
              Hóa học 10 KNTT · Chương 6 · Thuyết va chạm hiệu quả (60fps)
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-[#1B263B]">
              Buồng Mô phỏng 5 Yếu tố Ảnh hưởng Tốc độ &amp; Hàng rào E_a
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              data-testid="kinetics-play-toggle"
              onClick={() => {
                setIsRunning((v) => !v);
                playSound('click', soundEnabled);
              }}
              className="px-3 py-1.5 rounded-xl bg-[#1B263B] text-white text-xs font-bold cursor-pointer flex items-center gap-1.5"
            >
              {isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isRunning ? 'Tạm dừng' : 'Chạy tiếp'}</span>
            </button>
            <button
              type="button"
              data-testid="kinetics-reset-sim"
              onClick={resetCollisionDefaults}
              className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Đặt lại
            </button>
          </div>
        </div>

        {/* 2 cột: Trái là Canvas 60fps, Phải là Giản đồ E_a */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-7 space-y-2.5">
            <div className="relative rounded-2xl border border-slate-200 bg-slate-50 p-2 overflow-hidden">
              <canvas
                ref={canvasRef}
                width={CANVAS_W}
                height={CANVAS_H}
                data-testid="kinetics-collision-canvas"
                className="w-full h-auto rounded-xl block"
              />
            </div>

            {/* Đồng hồ đếm va chạm & chú giải gọn bằng HTML dưới Canvas */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
              <div className="rounded-xl bg-[#1B263B] text-white p-2.5">
                <div className="text-slate-300 font-semibold">Va chạm hiệu quả / giây</div>
                <div className="text-base font-mono font-bold text-amber-300" data-testid="kinetics-eff-rate">
                  {formatChemNumber(metrics.effectiveRatePerSec, 1)} / s
                </div>
              </div>
              <div className="rounded-xl bg-orange-50 border border-orange-200 p-2.5">
                <div className="text-slate-600 font-semibold">Tỉ lệ vượt rào E_a</div>
                <div className="text-base font-mono font-bold text-[#E84A27]" data-testid="kinetics-eff-pct">
                  {metrics.effectivePercent}%
                </div>
              </div>
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-2.5 col-span-2 sm:col-span-1">
                <div className="text-slate-600 font-semibold">Đếm trực tiếp (Canvas)</div>
                <div className="text-base font-mono font-bold text-[#1B263B]">
                  {liveStats.total} lần ({formatChemNumber(liveStats.perSec, 1)}/s)
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-2.5">
            <ActivationBarrierSvg hasCatalyst={hasCatalyst} tempC={tempC} metrics={metrics} />
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs text-slate-700 leading-relaxed">
              <b>Nhận xét trực quan:</b> Khi tăng <b>C</b>, <b>P</b> hoặc nghiền nhỏ <b>S</b>, số lần va chạm tăng lên. Khi tăng <b>T</b> hoặc thêm <b>Xúc tác</b> (hạ rào E_a từ 78 → 44 kJ/mol), tỉ lệ hạt đủ năng lượng tạo <b>va chạm hiệu quả</b> tăng vọt nhưng <b>Δ_rH°₂₉₈ không đổi</b>.
            </div>
          </div>
        </div>

        {/* 5 bộ điều khiển độc lập chuẩn SGK KNTT */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-1" data-testid="kinetics-5-controls">
          {/* 1. Nồng độ C */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-bold text-[#1B263B]">
              <span>1. Nồng độ (C)</span>
              <span className="font-mono text-[#E84A27]">{formatChemNumber(conc, 1)}x</span>
            </div>
            <input
              type="range"
              min="1"
              max="3"
              step="0.5"
              data-testid="kinetics-ctrl-conc"
              value={conc}
              onChange={(e) => setConc(Number(e.target.value))}
              className="w-full accent-[#E84A27] cursor-pointer"
            />
            <div className="text-[11px] text-slate-600">Tăng số hạt trong buồng</div>
          </div>

          {/* 2. Áp suất nén khí P */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-bold text-[#1B263B]">
              <span>2. Áp suất khí (P)</span>
              <span className="font-mono text-[#E84A27]">{formatChemNumber(pressure, 1)}x</span>
            </div>
            <input
              type="range"
              min="1"
              max="3"
              step="0.5"
              data-testid="kinetics-ctrl-pressure"
              value={pressure}
              onChange={(e) => setPressure(Number(e.target.value))}
              className="w-full accent-[#E84A27] cursor-pointer"
            />
            <div className="text-[11px] text-slate-600">Nén piston giảm thể tích</div>
          </div>

          {/* 3. Nhiệt độ T */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-bold text-[#1B263B]">
              <span>3. Nhiệt độ (T)</span>
              <span className="font-mono text-[#E84A27]">{tempC} °C</span>
            </div>
            <input
              type="range"
              min="20"
              max="80"
              step="5"
              data-testid="kinetics-ctrl-temp"
              value={tempC}
              onChange={(e) => setTempC(Number(e.target.value))}
              className="w-full accent-[#E84A27] cursor-pointer"
            />
            <div className="text-[11px] text-slate-600">Hạt chuyển động nhanh hơn</div>
          </div>

          {/* 4. Diện tích bề mặt rắn S */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2">
            <div className="text-xs font-bold text-[#1B263B]">4. Bề mặt rắn (S)</div>
            <div className="grid grid-cols-2 gap-1">
              <button
                type="button"
                data-testid="kinetics-surface-block"
                onClick={() => {
                  setSurfaceMode('block');
                  playSound('click', soundEnabled);
                }}
                className={`px-2 py-1.5 rounded-lg text-[11px] font-bold border cursor-pointer transition ${
                  surfaceMode === 'block'
                    ? 'bg-[#1B263B] text-white border-[#1B263B]'
                    : 'bg-white text-slate-700 border-slate-200'
                }`}
              >
                Khối lớn
              </button>
              <button
                type="button"
                data-testid="kinetics-surface-powder"
                onClick={() => {
                  setSurfaceMode('powder');
                  playSound('click', soundEnabled);
                }}
                className={`px-2 py-1.5 rounded-lg text-[11px] font-bold border cursor-pointer transition ${
                  surfaceMode === 'powder'
                    ? 'bg-[#E84A27] text-white border-[#E84A27]'
                    : 'bg-white text-slate-700 border-slate-200'
                }`}
              >
                Bột mịn
              </button>
            </div>
          </div>

          {/* 5. Chất xúc tác XT */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2">
            <div className="text-xs font-bold text-[#1B263B]">5. Chất xúc tác (XT)</div>
            <div className="grid grid-cols-2 gap-1">
              <button
                type="button"
                data-testid="kinetics-cat-off"
                onClick={() => {
                  setHasCatalyst(false);
                  playSound('click', soundEnabled);
                }}
                className={`px-2 py-1.5 rounded-lg text-[11px] font-bold border cursor-pointer transition ${
                  !hasCatalyst
                    ? 'bg-[#1B263B] text-white border-[#1B263B]'
                    : 'bg-white text-slate-700 border-slate-200'
                }`}
              >
                Không XT
              </button>
              <button
                type="button"
                data-testid="kinetics-cat-on"
                onClick={() => {
                  setHasCatalyst(true);
                  playSound('click', soundEnabled);
                }}
                className={`px-2 py-1.5 rounded-lg text-[11px] font-bold border cursor-pointer transition ${
                  hasCatalyst
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-white text-slate-700 border-slate-200'
                }`}
              >
                Có XT
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* KHỐI 2: LUYỆN & MODIFY GV — VAN'T HOFF & ĐỊNH LUẬT TÁC DỤNG KHỐI LƯỢNG */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              data-testid="kinetics-subtab-vanthoff"
              onClick={() => {
                setPracticeTab('vant_hoff');
                playSound('click', soundEnabled);
              }}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold border cursor-pointer transition ${
                practiceTab === 'vant_hoff'
                  ? 'bg-[#1B263B] text-white border-[#1B263B]'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-[#E84A27]'
              }`}
            >
              🌡️ Hệ số Van&apos;t Hoff (v₂/v₁ &amp; t₁/t₂)
            </button>
            <button
              type="button"
              data-testid="kinetics-subtab-massaction"
              onClick={() => {
                setPracticeTab('mass_action');
                playSound('click', soundEnabled);
              }}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold border cursor-pointer transition ${
                practiceTab === 'mass_action'
                  ? 'bg-[#1B263B] text-white border-[#1B263B]'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-[#E84A27]'
              }`}
            >
              ⚖️ Định luật tác dụng khối lượng (v = k·C_Aᵃ·C_Bᵇ)
            </button>
          </div>
        </div>

        {/* ===== TAB NHỎ A: VAN'T HOFF ===== */}
        {practiceTab === 'vant_hoff' && (
          <div className="space-y-3.5" data-testid="vanthoff-practice-area">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {VANT_HOFF_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    data-testid={`vh-preset-${p.id}`}
                    onClick={() => selectVhPreset(p)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition ${
                      vhPresetId === p.id
                        ? 'bg-[#E84A27] text-white border-[#E84A27]'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-[#1B263B]'
                    }`}
                  >
                    {p.shortLabel}
                  </button>
                ))}
              </div>
              <button
                type="button"
                data-testid="vh-modify-toggle"
                onClick={() => {
                  setVhModifyOpen((v) => !v);
                  playSound('click', soundEnabled);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer flex items-center gap-1.5 ${
                  vhModifyOpen
                    ? 'bg-[#1B263B] text-white border-[#1B263B]'
                    : 'bg-amber-50 text-amber-900 border-amber-300'
                }`}
              >
                <Sliders className="w-3.5 h-3.5" /> 🔧 Modify GV
              </button>
            </div>

            {vhModifyOpen && (
              <div
                className="bg-amber-50 border border-amber-300 rounded-xl p-3.5 space-y-2.5"
                data-testid="vh-modify-panel"
              >
                <div className="text-xs font-bold text-[#1B263B]">
                  🔧 Thiết lập thông số Van&apos;t Hoff mới (tự chấm theo số GV nhập):
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
                  <label className="space-y-1">
                    <span className="font-semibold text-slate-700">Hệ số γ</span>
                    <input
                      type="number"
                      step="0.5"
                      min="1"
                      data-testid="vh-mod-gamma"
                      value={vhParams.gamma}
                      onChange={(e) => {
                        setVhParams((p) => ({ ...p, gamma: Number(e.target.value) }));
                        setVhFeedback(null);
                      }}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white font-mono font-bold"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold text-slate-700">T₁ (°C)</span>
                    <input
                      type="number"
                      step="5"
                      data-testid="vh-mod-t1"
                      value={vhParams.t1Temp}
                      onChange={(e) => {
                        setVhParams((p) => ({ ...p, t1Temp: Number(e.target.value) }));
                        setVhFeedback(null);
                      }}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white font-mono font-bold"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold text-slate-700">T₂ (°C)</span>
                    <input
                      type="number"
                      step="5"
                      data-testid="vh-mod-t2"
                      value={vhParams.t2Temp}
                      onChange={(e) => {
                        setVhParams((p) => ({ ...p, t2Temp: Number(e.target.value) }));
                        setVhFeedback(null);
                      }}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white font-mono font-bold"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold text-slate-700">Dạng câu hỏi</span>
                    <select
                      data-testid="vh-mod-mode"
                      value={vhParams.mode}
                      onChange={(e) => {
                        setVhParams((p) => ({ ...p, mode: e.target.value }));
                        setVhFeedback(null);
                      }}
                      className="w-full px-2 py-1.5 rounded-lg border border-slate-300 bg-white font-semibold"
                    >
                      <option value="rate_ratio">Tính v₂/v₁</option>
                      <option value="time_t2">Tính thời gian t₂</option>
                    </select>
                  </label>
                  {vhParams.mode === 'time_t2' && (
                    <label className="space-y-1">
                      <span className="font-semibold text-slate-700">t₁ ({vhParams.timeUnit || 'phút'})</span>
                      <input
                        type="number"
                        step="1"
                        min="1"
                        data-testid="vh-mod-time1"
                        value={vhParams.t1Time}
                        onChange={(e) => {
                          setVhParams((p) => ({ ...p, t1Time: Number(e.target.value) }));
                          setVhFeedback(null);
                        }}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white font-mono font-bold"
                      />
                    </label>
                  )}
                </div>
              </div>
            )}

            <div className="bg-[#F4F6F9] border border-slate-200 rounded-xl p-3.5 space-y-1.5 text-xs sm:text-sm">
              <div className="font-mono font-bold text-[#E84A27]">
                Công thức: v₂ / v₁ = t₁ / t₂ = γ^((T₂ − T₁) / 10)
              </div>
              <div className="font-semibold text-[#1B263B]">
                Đề bài: Hệ số nhiệt độ <b>γ = {formatChemNumber(vhParams.gamma, 2)}</b>, thay đổi nhiệt độ từ{' '}
                <b>T₁ = {vhParams.t1Temp} °C</b> sang <b>T₂ = {vhParams.t2Temp} °C</b>.
                {vhParams.mode === 'time_t2'
                  ? ` Biết thời gian hoàn thành ở T₁ là t₁ = ${formatChemNumber(vhParams.t1Time, 2)} ${vhParams.timeUnit || 'phút'}. Tính thời gian t₂ ở T₂?`
                  : ' Hỏi tốc độ phản ứng v₂ gấp bao nhiêu lần v₁?'}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center rounded-xl border border-slate-300 focus-within:border-[#E84A27] bg-white overflow-hidden">
                <input
                  type="text"
                  data-testid="vh-answer-input"
                  value={vhInput}
                  onChange={(e) => {
                    setVhInput(e.target.value);
                    setVhFeedback(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleCheckVantHoff();
                  }}
                  placeholder={vhParams.mode === 'time_t2' ? 'Nhập t₂...' : 'Nhập tỉ số v₂/v₁...'}
                  className="px-3.5 py-2 outline-none font-mono font-bold text-sm text-[#1B263B] w-44"
                />
                <span className="px-3 py-2 bg-slate-100 border-l border-slate-200 text-xs font-bold text-slate-700">
                  {vhParams.mode === 'time_t2' ? vhParams.timeUnit || 'phút' : 'lần'}
                </span>
              </div>
              <button
                type="button"
                data-testid="vh-check-btn"
                onClick={handleCheckVantHoff}
                className="px-4 py-2 rounded-xl bg-[#E84A27] hover:bg-[#d13f1e] text-white text-xs font-bold cursor-pointer flex items-center gap-1.5"
              >
                <Check className="w-4 h-4" /> Kiểm tra
              </button>
              {teacherMode && (
                <button
                  type="button"
                  data-testid="vh-teacher-solve"
                  onClick={handleTeacherSolveVh}
                  className="px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold cursor-pointer flex items-center gap-1"
                >
                  <Eye className="w-3.5 h-3.5" /> Đáp án mẫu
                </button>
              )}
            </div>

            {vhFeedback && (
              <div
                data-testid="vh-feedback"
                className={`rounded-xl p-3 border text-xs sm:text-sm font-semibold flex items-start gap-2 ${
                  vhFeedback.incomplete
                    ? 'bg-amber-50 border-amber-300 text-amber-900'
                    : vhFeedback.ok
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                      : 'bg-red-50 border-red-300 text-red-900'
                }`}
              >
                {vhFeedback.ok ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                ) : (
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                )}
                <span>{vhFeedback.msg}</span>
              </div>
            )}
          </div>
        )}

        {/* ===== TAB NHỎ B: ĐỊNH LUẬT TÁC DỤNG KHỐI LƯỢNG ===== */}
        {practiceTab === 'mass_action' && (
          <div className="space-y-3.5" data-testid="massaction-practice-area">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {MASS_ACTION_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    data-testid={`ma-preset-${p.id}`}
                    onClick={() => selectMaPreset(p)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition ${
                      maPresetId === p.id
                        ? 'bg-[#E84A27] text-white border-[#E84A27]'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-[#1B263B]'
                    }`}
                  >
                    {p.shortLabel}
                  </button>
                ))}
              </div>
              <button
                type="button"
                data-testid="ma-modify-toggle"
                onClick={() => {
                  setMaModifyOpen((v) => !v);
                  playSound('click', soundEnabled);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer flex items-center gap-1.5 ${
                  maModifyOpen
                    ? 'bg-[#1B263B] text-white border-[#1B263B]'
                    : 'bg-amber-50 text-amber-900 border-amber-300'
                }`}
              >
                <Sliders className="w-3.5 h-3.5" /> 🔧 Modify GV
              </button>
            </div>

            {maModifyOpen && (
              <div
                className="bg-amber-50 border border-amber-300 rounded-xl p-3.5 space-y-2.5 text-xs"
                data-testid="ma-modify-panel"
              >
                <div className="font-bold text-[#1B263B]">
                  🔧 Đổi hệ số nén thể tích bình khí (P) hoặc hệ số tăng nồng độ từng chất:
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <label className="space-y-1">
                    <span className="font-semibold text-slate-700">Nén giảm thể tích bình (lần)</span>
                    <input
                      type="number"
                      step="1"
                      min="1"
                      data-testid="ma-mod-pressure"
                      value={maConfig.pressureFactor}
                      onChange={(e) => {
                        setMaConfig((prev) => ({ ...prev, pressureFactor: Number(e.target.value) || 1 }));
                        setMaFeedback(null);
                      }}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white font-mono font-bold"
                    />
                  </label>
                  {maConfig.reactants.map((r, rIdx) => (
                    <label key={r.id} className="space-y-1">
                      <span className="font-semibold text-slate-700">
                        Tăng riêng {r.formula}({r.phase}) (lần)
                      </span>
                      <input
                        type="number"
                        step="1"
                        min="1"
                        data-testid={`ma-mod-conc-${rIdx}`}
                        value={r.concFactor}
                        onChange={(e) => {
                          const v = Number(e.target.value) || 1;
                          setMaConfig((prev) => ({
                            ...prev,
                            reactants: prev.reactants.map((item, idx) =>
                              idx === rIdx ? { ...item, concFactor: v } : item,
                            ),
                          }));
                          setMaFeedback(null);
                        }}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white font-mono font-bold"
                      />
                    </label>
                  ))}
                </div>
              </div>
            )}

            <div className="bg-[#F4F6F9] border border-slate-200 rounded-xl p-3.5 space-y-1.5 text-xs sm:text-sm">
              <div className="font-mono font-bold text-[#1B263B]">{maConfig.equation}</div>
              <div className="text-slate-700 font-medium">
                Điều kiện hiện tại: Nén thể tích bình giảm <b>{maConfig.pressureFactor} lần</b>; hệ số tăng nồng độ riêng:{' '}
                {maConfig.reactants.map((r) => `${r.formula}(${r.phase}) ×${r.concFactor}`).join(', ')}.
              </div>
            </div>

            {/* Bước 1: Tick chọn chất có mặt trong biểu thức v */}
            <div className="space-y-1.5">
              <div className="text-xs font-bold text-slate-600">
                Bước 1. Chọn các chất CÓ MẶT trong biểu thức định luật tác dụng khối lượng v = k·...:
              </div>
              <div className="flex flex-wrap gap-2">
                {maConfig.reactants.map((r) => {
                  const checked = maSelectedIds.includes(r.id);
                  return (
                    <button
                      key={r.id}
                      type="button"
                      data-testid={`ma-pick-${r.id}`}
                      onClick={() => toggleMaReactant(r.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition ${
                        checked
                          ? 'bg-[#1B263B] text-white border-[#1B263B]'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-[#E84A27]'
                      }`}
                    >
                      {checked ? '✓ ' : ''}
                      {r.formula}({r.phase}) · hệ số {r.coeff}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Bước 2: Nhập số lần tăng tốc độ */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center rounded-xl border border-slate-300 focus-within:border-[#E84A27] bg-white overflow-hidden">
                <input
                  type="text"
                  data-testid="ma-answer-input"
                  value={maInput}
                  onChange={(e) => {
                    setMaInput(e.target.value);
                    setMaFeedback(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleCheckMassAction();
                  }}
                  placeholder="Tốc độ tăng mấy lần?"
                  className="px-3.5 py-2 outline-none font-mono font-bold text-sm text-[#1B263B] w-48"
                />
                <span className="px-3 py-2 bg-slate-100 border-l border-slate-200 text-xs font-bold text-slate-700">
                  lần
                </span>
              </div>
              <button
                type="button"
                data-testid="ma-check-btn"
                onClick={handleCheckMassAction}
                className="px-4 py-2 rounded-xl bg-[#E84A27] hover:bg-[#d13f1e] text-white text-xs font-bold cursor-pointer flex items-center gap-1.5"
              >
                <Check className="w-4 h-4" /> Kiểm tra
              </button>
              {teacherMode && (
                <button
                  type="button"
                  data-testid="ma-teacher-solve"
                  onClick={handleTeacherSolveMa}
                  className="px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold cursor-pointer flex items-center gap-1"
                >
                  <Eye className="w-3.5 h-3.5" /> Đáp án mẫu
                </button>
              )}
            </div>

            {maFeedback && (
              <div
                data-testid="ma-feedback"
                className={`rounded-xl p-3 border text-xs sm:text-sm font-semibold flex items-start gap-2 ${
                  maFeedback.incomplete
                    ? 'bg-amber-50 border-amber-300 text-amber-900'
                    : maFeedback.ok
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                      : 'bg-red-50 border-red-300 text-red-900'
                }`}
              >
                {maFeedback.ok ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                ) : (
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                )}
                <span>{maFeedback.msg}</span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
