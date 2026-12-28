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
  computeKineticsRateFactor,
  KINETICS_SIM_DEFAULTS,
  VANT_HOFF_PRESETS,
  computeVantHoff,
  evaluateVantHoffAttempt,
  MASS_ACTION_PRESETS,
  computeMassActionFactor,
  evaluateMassActionAttempt,
  formatChemNumber,
} from '../../data/hk2Ch5Ch6InteractiveData';
import { DrH } from './EnthalpySevenStepTheory';
import ChemText from '../shared/ChemText';
import { playSound } from '../../utils/helpers';

const CANVAS_W = 460;
const CANVAS_H = 240;
const CHAMBER_LEFT = 10;
const CHAMBER_BASE_W = CANVAS_W - 38; // 422px => P×2 còn 211px (1/2), P×3 còn 141px (1/3)

/**
 * Hàm thuần tính tỉ lệ bề rộng khoang khí theo áp suất P (dùng cho mô phỏng & kiểm thử):
 * - Khí + khí: P×1 -> 1, P×2 -> 1/2, P×3 -> 1/3
 * - Rắn + dung dịch: luôn giữ 1 (áp suất không nén chất rắn/lỏng)
 */
export function computeChamberWidthRatio(mode, pressure) {
  if (mode === 'solid_solution') return 1;
  const p = Math.max(1, Math.min(3, Number(pressure) || 1));
  return 1 / p;
}

export function computeChamberWidthPx(mode, pressure) {
  return Math.round(CHAMBER_BASE_W * computeChamberWidthRatio(mode, pressure));
}

function computePistonX(mode, pressure) {
  return CHAMBER_LEFT + computeChamberWidthPx(mode, pressure);
}

/**
 * Dời hoành độ mọi hạt theo đúng tỉ lệ bề rộng khoang mới / bề rộng khoang cũ
 * (cả khi nén lẫn khi giãn hoặc khi đổi bề ngang), bảo toàn số hạt và vị trí tương đối (< 1 px khi ×1 → ×3 → ×1).
 */
export function rescaleParticlesForChamberWidth(particles, oldWidthPx, newWidthPx, chamberLeft = CHAMBER_LEFT) {
  if (!Array.isArray(particles) || particles.length === 0) return particles;
  const safeOld = Math.max(1, Number(oldWidthPx) || CHAMBER_BASE_W);
  const safeNew = Math.max(1, Number(newWidthPx) || CHAMBER_BASE_W);
  if (safeOld === safeNew) return particles;
  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    const r = p.r || 6;
    const minX = chamberLeft + r + 2;
    const oldSpan = Math.max(1, safeOld - (r + 2) * 2);
    const newSpan = Math.max(1, safeNew - (r + 2) * 2);
    const ratio = Math.max(0, Math.min(1, (p.x - minX) / oldSpan));
    p.x = minX + ratio * newSpan;
  }
  return particles;
}

export function createParticles(mode, conc, pistonX) {
  const countA = Math.round(10 * conc); // Thanh nồng độ A chỉ đổi số hạt A (10..30)
  const countB = mode === 'gas_gas' ? 10 : 0; // Trong Rắn + dung dịch, các hạt động là HCl(aq) va chạm bề mặt Zn(s)
  const particles = [];
  const maxX = Math.max(CHAMBER_LEFT + 32, pistonX - 10);
  const total = countA + countB;
  for (let i = 0; i < total; i++) {
    const type = i < countA ? 'A' : 'B';
    const angle = (i * 2.39996) % (Math.PI * 2);
    const baseSpeed = 1.0 + ((i * 17) % 10) * 0.08;
    particles.push({
      type,
      energyRank: (i * 37 % 100) / 100, // 0..0.99 dùng để đánh dấu hạt đủ năng lượng E >= Ea
      x: CHAMBER_LEFT + 14 + ((i * 61) % Math.max(24, maxX - CHAMBER_LEFT - 24)),
      y: 22 + ((i * 43) % (CANVAS_H - 44)),
      vx: Math.cos(angle) * baseSpeed,
      vy: Math.sin(angle) * baseSpeed,
      r: type === 'A' ? 6 : 5.5,
      cooldown: 0,
    });
  }
  return particles;
}

const COMPARE_SCENARIOS = [
  {
    id: 'conc_x2',
    label: 'Tăng nồng độ ×2',
    apply: (mode) => ({ mode, concFactor: 2, pressureFactor: 1, tempC: 20, catalystOn: false, surfaceMode: 'block' }),
    expectedDir: 'faster',
    reason: 'Tăng nồng độ gấp đôi làm số hạt trong cùng thể tích tăng gấp đôi, tốc độ tăng ×2.',
  },
  {
    id: 'pressure_x2',
    label: 'Tăng áp suất ×2',
    apply: (mode) => ({ mode, concFactor: 1, pressureFactor: 2, tempC: 20, catalystOn: false, surfaceMode: 'block' }),
    expectedDir: (mode) => (mode === 'gas_gas' ? 'faster' : 'same'),
    reason: (mode) =>
      mode === 'gas_gas'
        ? 'Nén thể tích khí còn 1/2 làm nồng độ cả A và B tăng gấp đôi, tốc độ tăng 2² = ×4.'
        : 'Rắn + dung dịch không có chất khí tham gia nên tăng áp suất KHÔNG đổi tốc độ (×1).',
  },
  {
    id: 'temp_plus20',
    label: 'Tăng nhiệt độ +20 °C',
    apply: (mode) => ({ mode, concFactor: 1, pressureFactor: 1, tempC: 40, catalystOn: false, surfaceMode: 'block' }),
    expectedDir: 'faster',
    reason: 'Giả sử γ = 2: tăng 20 °C (2 lần 10 °C) làm tốc độ tăng 2² = ×4.',
  },
  {
    id: 'catalyst_on',
    label: 'Thêm xúc tác',
    apply: (mode) => ({ mode, concFactor: 1, pressureFactor: 1, tempC: 20, catalystOn: true, surfaceMode: 'block' }),
    expectedDir: (mode) => (mode === 'gas_gas' ? 'faster' : 'same'),
    reason: (mode) =>
      mode === 'gas_gas'
        ? 'Chất xúc tác hạ năng lượng hoạt hóa Ea nên nhiều hạt đủ năng lượng hơn (tăng ×4 minh họa).'
        : 'Chế độ Rắn + dung dịch không dùng xúc tác nên tốc độ không đổi.',
  },
  {
    id: 'surface_powder',
    label: 'Nghiền chất rắn thành bột mịn',
    apply: (mode) => ({ mode, concFactor: 1, pressureFactor: 1, tempC: 20, catalystOn: false, surfaceMode: 'powder' }),
    expectedDir: (mode) => (mode === 'solid_solution' ? 'faster' : 'same'),
    reason: (mode) =>
      mode === 'solid_solution'
        ? 'Chia nhỏ chất rắn làm tăng mạnh diện tích tiếp xúc, tốc độ tăng ×3 (số minh họa).'
        : 'Phản ứng Khí + khí không có chất rắn nên diện tích bề mặt không ảnh hưởng.',
  },
];

const FACTOR_EXPLANATIONS = {
  conc: 'Nhiều hạt hơn trong cùng thể tích, va chạm nhiều hơn.',
  pressure: 'Nhiều hạt hơn trong cùng thể tích, va chạm nhiều hơn.',
  temp: 'Hạt chạy nhanh hơn, nhiều hạt đủ năng lượng Ea hơn.',
  catalyst: 'Ea thấp hơn nên nhiều hạt đủ năng lượng hơn. Chất xúc tác không bị tiêu hao.',
  surface: 'Chia nhỏ chất rắn, nhiều chỗ để va chạm hơn.',
};

/**
 * Giản đồ hàng rào năng lượng hoạt hóa Ea (2.3):
 * - Đã bỏ đường "Năng lượng TB" để không đè đỉnh Ea ở 80 °C có xúc tác.
 * - Hai đường có và không có xúc tác cùng mức Chất đầu, cùng mức Sản phẩm, cùng ΔrH; chỉ đỉnh khác nhau.
 */
function ActivationBarrierSvg({ hasCatalyst, metrics }) {
  const peakYNoCat = 46;
  const peakYCat = 100;
  const reactantY = 148;
  const productY = 196;

  return (
    <svg
      viewBox="0 0 360 256"
      className="w-full h-auto bg-white rounded-2xl border border-slate-200"
      role="img"
      aria-label="Giản đồ hàng rào năng lượng hoạt hóa đồng bộ với chất xúc tác"
      data-testid="kinetics-ea-svg"
    >
      <rect x="4" y="4" width="352" height="248" rx="12" fill="#F8FAFC" stroke="#E2E8F0" />
      <text x="180" y="25" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#1B263B">
        Hàng rào Năng lượng Hoạt hóa (E<tspan dy="2.5" fontSize="10">a</tspan><tspan dy="-2.5">)</tspan>
      </text>

      {/* Trục */}
      <line x1="34" y1="228" x2="34" y2="34" stroke="#475569" strokeWidth="1.6" />
      <polygon points="34,27 29,36 39,36" fill="#475569" />
      <text x="27" y="42" textAnchor="end" fontSize="13" fontWeight="800" fill="#475569">
        E
      </text>
      <line x1="34" y1="228" x2="346" y2="228" stroke="#475569" strokeWidth="1.6" />
      <text x="344" y="245" textAnchor="end" fontSize="13" fontWeight="700" fill="#475569">
        Tiến trình PƯ
      </text>

      {/* Đường mức Chất đầu & Sản phẩm (cùng chung cho cả 2 đường cong) */}
      <line x1="42" y1={reactantY} x2="254" y2={reactantY} stroke="#94A3B8" strokeWidth="1.2" strokeDasharray="3 3" />
      <line x1="42" y1={reactantY} x2="96" y2={reactantY} stroke="#1B263B" strokeWidth="3.8" strokeLinecap="round" />
      <text x="69" y={reactantY + 18} textAnchor="middle" fontSize="13" fontWeight="800" fill="#1B263B">
        Chất đầu
      </text>

      <line x1="246" y1={productY} x2="338" y2={productY} stroke="#1B263B" strokeWidth="3.8" strokeLinecap="round" />
      <text x="292" y={productY + 18} textAnchor="middle" fontSize="13" fontWeight="800" fill="#1B263B">
        Sản phẩm
      </text>

      {/* Đường cong KHÔNG xúc tác (luôn vẽ; mờ đi khi bật Có XT để so sánh trực tiếp) */}
      <path
        data-testid="kinetics-ea-curve-nocat"
        d={`M 96 ${reactantY} C 128 ${reactantY}, 140 ${peakYNoCat}, 170 ${peakYNoCat} C 200 ${peakYNoCat}, 216 ${productY}, 246 ${productY}`}
        fill="none"
        stroke="#C93C1B"
        strokeWidth={hasCatalyst ? 2.2 : 3.4}
        opacity={hasCatalyst ? 0.4 : 1}
      />

      {/* Đường cong CÓ xúc tác — cùng điểm đầu (96, reactantY) và điểm cuối (246, productY), chỉ đỉnh thấp hơn */}
      {hasCatalyst && (
        <path
          data-testid="kinetics-ea-curve-cat"
          d={`M 96 ${reactantY} C 128 ${reactantY}, 140 ${peakYCat}, 170 ${peakYCat} C 200 ${peakYCat}, 216 ${productY}, 246 ${productY}`}
          fill="none"
          stroke="#047857"
          strokeWidth="3.4"
          strokeDasharray="6 4"
        />
      )}

      {/* Mũi tên Ea đang hoạt động */}
      <line
        x1="170"
        y1={reactantY}
        x2="170"
        y2={(hasCatalyst ? peakYCat : peakYNoCat) + 7}
        stroke={hasCatalyst ? '#047857' : '#C93C1B'}
        strokeWidth="2.4"
      />
      <polygon
        points={
          hasCatalyst
            ? `170,${peakYCat} 165,${peakYCat + 8} 175,${peakYCat + 8}`
            : `170,${peakYNoCat} 165,${peakYNoCat + 8} 175,${peakYNoCat + 8}`
        }
        fill={hasCatalyst ? '#047857' : '#C93C1B'}
      />

      {/* Hộp chú thích giá trị Ea đặt thoáng bên phải, không bao giờ bị đè */}
      {hasCatalyst ? (
        <g data-testid="kinetics-ea-cat-callout">
          <rect x="190" y="64" width="158" height="40" rx="8" fill="#ECFDF5" stroke="#047857" />
          <text x="269" y="81" textAnchor="middle" fontSize="13" fontWeight="800" fill="#047857">
            Có XT: E<tspan dy="2" fontSize="9.5">a</tspan><tspan dy="-2"> = {metrics.eaBarrier} kJ/mol</tspan>
          </text>
          <text x="269" y="98" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#047857">
            (Thấp hơn · Không đổi ΔrH)
          </text>
        </g>
      ) : (
        <g data-testid="kinetics-ea-nocat-callout">
          <rect x="190" y="42" width="158" height="30" rx="8" fill="#FFF7ED" stroke="#C93C1B" />
          <text x="269" y="62" textAnchor="middle" fontSize="13" fontWeight="800" fill="#C93C1B">
            E<tspan dy="2" fontSize="9.5">a</tspan><tspan dy="-2"> = {metrics.eaBarrier} kJ/mol</tspan>
          </text>
        </g>
      )}

      {/* ΔrH° KHÔNG ĐỔI */}
      <line x1="238" y1={reactantY} x2="238" y2={productY - 6} stroke="#1D4ED8" strokeWidth="2.2" />
      <polygon points={`238,${productY} 233,${productY - 8} 243,${productY - 8}`} fill="#1D4ED8" />
      <rect x="246" y="156" width="106" height="28" rx="6" fill="#EFF6FF" stroke="#1D4ED8" />
      <text x="299" y="174" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#1D4ED8">
        Δ<tspan dy="2" fontSize="9.5">r</tspan><tspan dy="-2">H không đổi</tspan>
      </text>
    </svg>
  );
}

/**
 * Hạng mục 2 — Chương 6 (Phần 2.1, 2.2, 2.3, 2.6):
 * 1) Buồng mô phỏng va chạm hiệu quả (2 chế độ Khí+Khí / Rắn+Dung dịch, nén thể tích 1/P thật, thang log, so sánh Trước/Sau) + Giản đồ Ea
 * 2) Khung Luyện & Modify GV: Van't Hoff & Định luật tác dụng khối lượng
 */
export default function KineticsCollisionLabPanel({
  soundEnabled = true,
  teacherMode = false,
  onAwardPoints,
}) {
  const [simMode, setSimMode] = useState('gas_gas'); // 'gas_gas' | 'solid_solution'
  const [conc, setConc] = useState(1);
  const [pressure, setPressure] = useState(1);
  const [tempC, setTempC] = useState(KINETICS_SIM_DEFAULTS.t0C); // T0 = 20 °C
  const [surfaceMode, setSurfaceMode] = useState('block'); // 'block' | 'powder'
  const [hasCatalyst, setHasCatalyst] = useState(false);
  const [isRunning, setIsRunning] = useState(() => {
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return true;
  });
  const [lastFactor, setLastFactor] = useState('conc');

  // Trạng thái so sánh Trước / Sau (2.2, không tính điểm)
  const [compareId, setCompareId] = useState(COMPARE_SCENARIOS[0].id);
  const [prediction, setPrediction] = useState(''); // 'faster' | 'slower' | 'same'
  const [compareResult, setCompareResult] = useState(null);

  const metrics = useMemo(
    () =>
      computeCollisionMetrics({
        mode: simMode,
        conc,
        pressure,
        tempC,
        t0C: KINETICS_SIM_DEFAULTS.t0C,
        surfaceMode,
        hasCatalyst,
      }),
    [simMode, conc, pressure, tempC, surfaceMode, hasCatalyst],
  );

  const rateFactor = metrics.rateFactor;
  // Thang log chứa mốc ×1, ×10, ×100, ×1000, ×10000 (chứa gọn tối đa 6912×)
  const logMaxExp = 4; // 10^4 = 10000
  const logPct = Math.max(0, Math.min(100, (Math.log10(Math.max(1, rateFactor)) / logMaxExp) * 100));

  // Refs cho vòng lặp Canvas (không gọi setState mỗi frame)
  const canvasRef = useRef(null);
  const drawFrameRef = useRef(null);
  const simParamsRef = useRef({ ...metrics, simMode, isRunning });
  const particlesRef = useRef([]);
  const prevChamberWidthRef = useRef(computeChamberWidthPx('gas_gas', 1));
  const flashesRef = useRef([]);
  const productsRef = useRef([]);

  useEffect(() => {
    simParamsRef.current = { ...metrics, simMode, isRunning };
    const nextChamberW = computeChamberWidthPx(simMode, metrics.pressure);
    const pistonX = CHAMBER_LEFT + nextChamberW;
    const targetA = Math.round(10 * metrics.conc);
    const targetB = simMode === 'gas_gas' ? 10 : 0;
    const curA = particlesRef.current.filter((p) => p.type === 'A').length;
    const curB = particlesRef.current.filter((p) => p.type === 'B').length;
    if (curA !== targetA || curB !== targetB) {
      particlesRef.current = createParticles(simMode, metrics.conc, pistonX);
      productsRef.current = [];
    } else if (prevChamberWidthRef.current !== nextChamberW) {
      // Nén hoặc giãn thể tích: giữ NGUYÊN số hạt, dời hoành độ mọi hạt đúng tỉ lệ bề rộng mới / cũ
      rescaleParticlesForChamberWidth(particlesRef.current, prevChamberWidthRef.current, nextChamberW, CHAMBER_LEFT);
    }
    prevChamberWidthRef.current = nextChamberW;
    // Luôn vẽ lại ngay cả khi đang Tạm dừng hoặc máy bật prefers-reduced-motion
    drawFrameRef.current?.();
  }, [metrics, simMode, isRunning]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const isJsdom = typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent || '');
    const ctx = !isJsdom && typeof canvas.getContext === 'function' ? canvas.getContext('2d') : null;
    if (!ctx) return undefined;

    if (particlesRef.current.length === 0) {
      const initW = computeChamberWidthPx(simParamsRef.current.simMode, simParamsRef.current.pressure);
      particlesRef.current = createParticles(simParamsRef.current.simMode, simParamsRef.current.conc, CHAMBER_LEFT + initW);
      prevChamberWidthRef.current = initW;
    }

    let rafId = 0;

    const drawSolidTargets = (modeVal, surfaceModeVal, pistonX) => {
      if (modeVal !== 'solid_solution') return [];
      if (surfaceModeVal === 'block') {
        const bw = 78;
        const bh = 46;
        const bx = Math.max(20, Math.round((pistonX - bw) / 2));
        const by = CANVAS_H - bh - 12;
        ctx.fillStyle = '#475569';
        ctx.strokeStyle = '#1B263B';
        ctx.lineWidth = 2;
        ctx.fillRect(bx, by, bw, bh);
        ctx.strokeRect(bx, by, bw, bh);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Zn rắn', bx + bw / 2, by + bh / 2 + 4);
        return [{ kind: 'rect', x: bx, y: by, w: bw, h: bh }];
      }

      const grains = [];
      const usableW = Math.max(120, pistonX - 44);
      const rows = [CANVAS_H - 34, CANVAS_H - 92, 66];
      for (let i = 0; i < 12; i++) {
        const col = i % 4;
        const row = Math.floor(i / 4);
        const offsetX = row === 1 ? 14 : 0;
        const gx = Math.min(pistonX - 18, 28 + offsetX + ((col + 0.5) * usableW) / 4);
        const gy = rows[row];
        ctx.beginPath();
        ctx.arc(gx, gy, 7.5, 0, Math.PI * 2);
        ctx.fillStyle = '#64748B';
        ctx.fill();
        ctx.strokeStyle = '#1B263B';
        ctx.lineWidth = 1.4;
        ctx.stroke();
        grains.push({ kind: 'circle', x: gx, y: gy, r: 8.5 });
      }
      return grains;
    };

    const drawFrame = () => {
      const params = simParamsRef.current;
      const pistonX = computePistonX(params.simMode, params.pressure);

      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
      ctx.fillStyle = '#F1F5F9';
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // Khoang phản ứng (thể tích thật 1/P trong Khí + khí)
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(CHAMBER_LEFT, 8, pistonX - CHAMBER_LEFT, CANVAS_H - 16);
      ctx.strokeStyle = '#CBD5E1';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(CHAMBER_LEFT, 8, pistonX - CHAMBER_LEFT, CANVAS_H - 16);

      // Vẽ Piston nén trong chế độ Khí + khí
      if (params.simMode === 'gas_gas') {
        ctx.fillStyle = '#1B263B';
        ctx.fillRect(pistonX, 8, 20, CANVAS_H - 16);
        ctx.save();
        ctx.translate(pistonX + 10, CANVAS_H / 2);
        ctx.rotate(-Math.PI / 2);
        ctx.fillStyle = '#F8FAFC';
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('Piston', 0, 0);
        ctx.restore();
        if (pistonX + 20 < CANVAS_W - 6) {
          ctx.fillStyle = '#94A3B8';
          ctx.fillRect(pistonX + 20, CANVAS_H / 2 - 6, CANVAS_W - pistonX - 24, 12);
        }
      }

      const solidNodes = drawSolidTargets(params.simMode, params.surfaceMode, pistonX);
      const particles = particlesRef.current;
      const speedScale = params.speedMultiplier;

      if (params.isRunning) {
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          if (p.cooldown > 0) p.cooldown -= 1;
          p.x += p.vx * speedScale;
          p.y += p.vy * speedScale;

          if (p.x - p.r < CHAMBER_LEFT + 2) {
            p.x = CHAMBER_LEFT + 2 + p.r;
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

          // Va chạm bề mặt chất rắn trong chế độ Rắn + dung dịch
          for (let s = 0; s < solidNodes.length; s++) {
            const sn = solidNodes[s];
            const isEnergetic = p.energyRank < params.effectiveFraction;
            if (sn.kind === 'rect') {
              const closestX = Math.max(sn.x, Math.min(p.x, sn.x + sn.w));
              const closestY = Math.max(sn.y, Math.min(p.y, sn.y + sn.h));
              const dx = p.x - closestX;
              const dy = p.y - closestY;
              if (dx * dx + dy * dy < p.r * p.r && p.cooldown === 0) {
                if (Math.abs(dx) > Math.abs(dy)) p.vx = -p.vx;
                else p.vy = -p.vy;
                p.cooldown = 16;
                if (isEnergetic) {
                  flashesRef.current.push({ x: closestX, y: closestY, life: 1 });
                  productsRef.current.push({ x: closestX, y: closestY - 6, life: 1 });
                }
              }
            } else {
              const dx = p.x - sn.x;
              const dy = p.y - sn.y;
              const minD = p.r + sn.r;
              if (dx * dx + dy * dy < minD * minD && p.cooldown === 0) {
                const dist = Math.hypot(dx, dy) || 1;
                p.vx = (dx / dist) * Math.hypot(p.vx, p.vy);
                p.vy = (dy / dist) * Math.hypot(p.vx, p.vy);
                p.cooldown = 14;
                if (isEnergetic) {
                  const mx = (p.x + sn.x) / 2;
                  const my = (p.y + sn.y) / 2;
                  flashesRef.current.push({ x: mx, y: my, life: 1 });
                  productsRef.current.push({ x: mx, y: my - 4, life: 1 });
                }
              }
            }
          }
        }

        // Va chạm A–B trong chế độ Khí + khí: chỉ hạt đủ năng lượng (E >= Ea) mới chớp sáng & tạo sản phẩm
        if (params.simMode === 'gas_gas') {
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
                  const effective = a.energyRank < params.effectiveFraction || b.energyRank < params.effectiveFraction;
                  if (effective) {
                    const mx = (a.x + b.x) / 2;
                    const my = (a.y + b.y) / 2;
                    flashesRef.current.push({ x: mx, y: my, life: 1 });
                    productsRef.current.push({ x: mx, y: my, life: 1 });
                  }
                }
              }
            }
          }
        }
      }

      // Vẽ hạt (hạt đủ năng lượng E >= Ea có viền sáng vàng rõ rệt)
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const isEnergetic = p.energyRank < params.effectiveFraction;
        if (isEnergetic) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r + 3.2, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(250, 204, 21, 0.35)';
          ctx.fill();
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.type === 'A' ? '#C93C1B' : '#1D4ED8';
        ctx.fill();
        ctx.strokeStyle = isEnergetic ? '#F59E0B' : '#FFFFFF';
        ctx.lineWidth = isEnergetic ? 2.2 : 1.2;
        ctx.stroke();
      }

      // Vẽ hạt sản phẩm xanh lá sinh ra từ va chạm hiệu quả
      const prods = productsRef.current;
      for (let i = prods.length - 1; i >= 0; i--) {
        const pr = prods[i];
        ctx.beginPath();
        ctx.arc(pr.x, pr.y, 5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(4, 120, 87, ${pr.life})`;
        ctx.fill();
        ctx.strokeStyle = `rgba(255, 255, 255, ${pr.life})`;
        ctx.lineWidth = 1.2;
        ctx.stroke();
        pr.y -= 0.45;
        pr.life -= 0.02;
        if (pr.life <= 0) prods.splice(i, 1);
      }

      // Hiệu ứng chớp sáng va chạm hiệu quả
      const flashes = flashesRef.current;
      for (let i = flashes.length - 1; i >= 0; i--) {
        const fl = flashes[i];
        ctx.beginPath();
        ctx.arc(fl.x, fl.y, 16 * (1.2 - fl.life * 0.7), 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(245, 158, 11, ${fl.life})`;
        ctx.lineWidth = 2.6;
        ctx.stroke();
        fl.life -= 0.055;
        if (fl.life <= 0) flashes.splice(i, 1);
      }

      if (params.isRunning) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    const renderStaticSnapshot = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      drawFrame();
    };

    drawFrameRef.current = renderStaticSnapshot;
    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            renderStaticSnapshot();
          })
        : null;
    ro?.observe(canvas);
    drawFrame();
    return () => {
      ro?.disconnect();
      drawFrameRef.current = null;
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
    const baseW = computeChamberWidthPx(simMode, 1);
    particlesRef.current = createParticles(simMode, 1, CHAMBER_LEFT + baseW);
    prevChamberWidthRef.current = baseW;
    productsRef.current = [];
    flashesRef.current = [];
    setConc(1);
    setPressure(1);
    setTempC(KINETICS_SIM_DEFAULTS.t0C);
    setSurfaceMode('block');
    setHasCatalyst(false);
    setLastFactor(simMode === 'gas_gas' ? 'conc' : 'surface');
    setCompareResult(null);
    setPrediction('');
    drawFrameRef.current?.();
    playSound('click', soundEnabled);
  };

  const handleSwitchSimMode = (nextMode) => {
    setSimMode(nextMode);
    setConc(1);
    setPressure(1);
    setTempC(KINETICS_SIM_DEFAULTS.t0C);
    setSurfaceMode('block');
    setHasCatalyst(false);
    setLastFactor(nextMode === 'gas_gas' ? 'conc' : 'surface');
    setCompareResult(null);
    setPrediction('');
    playSound('click', soundEnabled);
  };

  const handleRunCompare = () => {
    const sc = COMPARE_SCENARIOS.find((x) => x.id === compareId) || COMPARE_SCENARIOS[0];
    const params = sc.apply(simMode);
    const afterFactor = computeKineticsRateFactor(params);
    const expectedDir = typeof sc.expectedDir === 'function' ? sc.expectedDir(simMode) : sc.expectedDir;
    const reason = typeof sc.reason === 'function' ? sc.reason(simMode) : sc.reason;
    const predOk = prediction ? prediction === expectedDir : null;
    // Đồng bộ trực tiếp lên buồng mô phỏng
    setConc(params.concFactor);
    setPressure(params.pressureFactor);
    setTempC(params.tempC);
    setHasCatalyst(params.catalystOn);
    setSurfaceMode(params.surfaceMode);
    setCompareResult({
      label: sc.label,
      beforeFactor: 1,
      afterFactor,
      expectedDir,
      predOk,
      reason,
    });
    playSound('click', soundEnabled);
  };

  return (
    <div className="space-y-4 pb-6" data-testid="kinetics-collision-lab-panel">
      {/* KHỐI 1: BUỒNG MÔ PHỎNG TỐC ĐỘ PHẢN ỨNG (2 CHẾ ĐỘ) + GIẢN ĐỒ Ea */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[13px] font-bold uppercase tracking-wide text-[#C93C1B]">
              Hóa học 10 KNTT · Chương 6 · Mô phỏng Tốc độ phản ứng
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-[#1B263B]">
              Buồng Va chạm &amp; Hàng rào Năng lượng Hoạt hóa E<sub>a</sub>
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
              className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-[#1B263B] text-white text-[13px] font-bold cursor-pointer flex items-center gap-1.5"
            >
              {isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isRunning ? 'Tạm dừng' : 'Chạy'}</span>
            </button>
            <button
              type="button"
              data-testid="kinetics-reset-sim"
              onClick={resetCollisionDefaults}
              className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-[#1B263B] text-[13px] font-bold cursor-pointer flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Đặt lại
            </button>
          </div>
        </div>

        {/* Bộ chọn 2 chế độ riêng biệt (2.1) */}
        <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-xl p-2" data-testid="kinetics-mode-switcher">
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              data-testid="kinetics-mode-gas"
              onClick={() => handleSwitchSimMode('gas_gas')}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-[14px] font-semibold border cursor-pointer transition ${
                simMode === 'gas_gas'
                  ? 'bg-[#1B263B] text-white border-[#1B263B]'
                  : 'bg-white text-[#1B263B] border-slate-300 hover:border-[#1B263B]'
              }`}
            >
              Khí + khí: A(g) + B(g)
            </button>
            <button
              type="button"
              data-testid="kinetics-mode-solid"
              onClick={() => handleSwitchSimMode('solid_solution')}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-[14px] font-semibold border cursor-pointer transition ${
                simMode === 'solid_solution'
                  ? 'bg-[#1B263B] text-white border-[#1B263B]'
                  : 'bg-white text-[#1B263B] border-slate-300 hover:border-[#1B263B]'
              }`}
            >
              Rắn + dung dịch: Zn(s) + HCl(aq)
            </button>
          </div>
          <div className="text-[13px] font-semibold text-[#475569] px-2" data-testid="kinetics-mode-equation">
            {simMode === 'gas_gas'
              ? 'Phản ứng minh họa, v = k·C(A)·C(B)'
              : 'Zn(s) + 2HCl(aq) → ZnCl₂(aq) + H₂(g)'}
          </div>
        </div>

        {/* Bố cục: trên mobile dùng block flow (space-y-3) để buồng va chạm sticky (~25% chiều cao) dính xuyên suốt khi kéo các thanh trượt bên dưới; trên desktop dùng grid 12 cột */}
        <div className="space-y-3 lg:space-y-0 lg:grid lg:grid-cols-12 lg:gap-4 lg:items-start">
          {/* Buồng va chạm — sticky trên màn hẹp, cao <= 40% màn hình */}
          <div className="lg:col-span-7 lg:row-start-1 sticky top-[54px] z-20 lg:static bg-white pt-0.5 lg:pt-0">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-2 space-y-1.5 overflow-hidden shadow-xs lg:shadow-none">
              <div
                data-testid="kinetics-chamber-legend"
                className="flex flex-wrap items-center justify-between gap-1.5 px-1.5 text-[13px] font-semibold text-[#475569]"
              >
                <span>
                  <ChemText
                    text={
                      simMode === 'gas_gas'
                        ? '🔴 Khí A · 🔵 Khí B · 🟡 Viền sáng (E ≥ Ea) · 🟢 Sản phẩm (Va chạm hiệu quả)'
                        : '🔴 HCl(aq) · 🔘 Zn(s) · 🟡 Viền sáng (E ≥ Ea) · 🟢 Sản phẩm (Va chạm hiệu quả)'
                    }
                  />
                </span>
                <div className="flex items-center gap-1.5 shrink-0">
                  {simMode === 'gas_gas' && (
                    <span
                      data-testid="kinetics-volume-badge"
                      className="px-2 py-0.5 rounded-lg bg-[#1B263B] text-white text-[13px] font-bold shrink-0 tabular-nums"
                    >
                      {pressure === 1 ? 'V = V₀' : `V = V₀/${formatChemNumber(pressure, 1)}`}
                    </span>
                  )}
                  <span
                    data-testid="kinetics-sticky-rate-badge"
                    className="px-2 py-0.5 rounded-lg bg-[#FFF7ED] text-[#C93C1B] border border-orange-200 text-[13px] font-bold shrink-0 tabular-nums"
                  >
                    Tốc độ: {rateFactor < 10 ? rateFactor.toFixed(1).replace('.', ',') : formatChemNumber(rateFactor, 0)}×
                  </span>
                </div>
              </div>
              <canvas
                ref={canvasRef}
                width={CANVAS_W}
                height={CANVAS_H}
                data-testid="kinetics-collision-canvas"
                data-piston-x={computePistonX(simMode, pressure)}
                data-chamber-ratio={simMode === 'gas_gas' ? Math.round((100 / pressure)) : 100}
                className="w-full max-h-[24vh] lg:max-h-none object-contain rounded-xl block bg-white"
              />
            </div>
          </div>

          {/* Thanh tốc độ thang log + Tỉ lệ hạt đủ năng lượng + giải thích yếu tố */}
          <div className="lg:col-span-7 lg:row-start-2 space-y-2.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="rounded-xl bg-[#1B263B] text-white p-3 space-y-1.5">
                <div className="flex items-center justify-between text-[13px]">
                  <span className="text-slate-200 font-semibold">Tốc độ so với ban đầu</span>
                  <span className="text-lg font-bold text-amber-300 tabular-nums" data-testid="kinetics-eff-rate">
                    {rateFactor.toFixed(1).replace('.', ',')}×
                  </span>
                </div>
                <div className="space-y-1" data-testid="kinetics-log-scale-bar">
                  <div className="h-2.5 w-full rounded-full bg-white/15 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-amber-400 transition-all duration-200"
                      style={{ width: `${Math.max(4, logPct)}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[13px] text-slate-300 tabular-nums">
                    <span>×1</span>
                    <span>×10</span>
                    <span>×100</span>
                    <span>×1000</span>
                    <span>×10000</span>
                  </div>
                </div>
              </div>

              <div className="rounded-xl bg-[#FFFBEB] border border-amber-200 p-3 flex flex-col justify-between">
                <div className="text-[13px] text-[#92400E] font-semibold">
                  Hạt đủ năng lượng (E ≥ E<sub>a</sub>) · số minh họa
                </div>
                <div className="flex flex-wrap items-baseline gap-2 mt-1">
                  <span className="text-lg font-bold text-[#C93C1B] tabular-nums" data-testid="kinetics-eff-pct">
                    {metrics.effectivePercent}%
                  </span>
                  <span className="text-[13px] font-medium text-[#475569]">
                    (chỉ tăng khi tăng T hoặc có xúc tác)
                  </span>
                </div>
              </div>
            </div>

            {/* Câu giải thích đúng yếu tố vừa thay đổi (2.2) */}
            <div
              data-testid="kinetics-factor-explanation"
              className="rounded-xl bg-[#EFF6FF] border border-blue-200 px-3.5 py-2.5 text-[14px] font-semibold text-[#1D4ED8]"
            >
              {lastFactor === 'temp' ? (
                <>Hạt chạy nhanh hơn, nhiều hạt đủ năng lượng E<sub>a</sub> hơn.</>
              ) : lastFactor === 'catalyst' ? (
                <>E<sub>a</sub> thấp hơn nên nhiều hạt đủ năng lượng hơn. Chất xúc tác không bị tiêu hao.</>
              ) : (
                FACTOR_EXPLANATIONS[lastFactor] || FACTOR_EXPLANATIONS.conc
              )}
            </div>
          </div>

          {/* Các thanh điều khiển theo chế độ (2.1) — nằm ngay dưới trên mobile để luôn nằm cùng vùng sticky với buồng va chạm */}
          <div className="lg:col-span-12 lg:row-start-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1" data-testid="kinetics-5-controls">
          {/* 1. Nồng độ */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-1.5">
            <div className="flex items-center justify-between text-[13px] font-bold text-[#1B263B]">
              <span>{simMode === 'gas_gas' ? '1. Nồng độ khí A' : '1. Nồng độ HCl(aq)'}</span>
              <span className="text-[#C93C1B] tabular-nums">{formatChemNumber(conc, 1)}×</span>
            </div>
            <input
              type="range"
              min="1"
              max="3"
              step="0.5"
              data-testid="kinetics-ctrl-conc"
              value={conc}
              onChange={(e) => {
                setConc(Number(e.target.value));
                setLastFactor('conc');
              }}
              className="w-full accent-[#C93C1B] cursor-pointer"
            />
            <div className="text-[13px] text-[#475569]">
              {simMode === 'gas_gas' ? 'Chỉ đổi số hạt khí A' : 'Đổi số hạt HCl trong dung dịch'}
            </div>
          </div>

          {/* 2. Áp suất (Khóa trong chế độ Rắn + dung dịch) */}
          <div className={`rounded-xl border p-3 space-y-1.5 ${simMode === 'solid_solution' ? 'border-slate-200 bg-slate-100/80' : 'border-slate-200 bg-slate-50'}`}>
            <div className="flex items-center justify-between text-[13px] font-bold text-[#1B263B]">
              <span>2. Áp suất (P)</span>
              <span className="text-[#C93C1B] tabular-nums">{formatChemNumber(pressure, 1)}×</span>
            </div>
            <input
              type="range"
              min="1"
              max="3"
              step="0.5"
              disabled={simMode === 'solid_solution'}
              data-testid="kinetics-ctrl-pressure"
              value={pressure}
              onChange={(e) => {
                setPressure(Number(e.target.value));
                setLastFactor('pressure');
              }}
              className="w-full accent-[#C93C1B] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            />
            <div className="text-[13px] text-[#475569]" data-testid="kinetics-pressure-note">
              {simMode === 'solid_solution'
                ? 'Áp suất chỉ ảnh hưởng khi có chất khí tham gia'
                : `Nén khoang khí còn 1/${formatChemNumber(pressure, 1)} thể tích`}
            </div>
          </div>

          {/* 3. Nhiệt độ T */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-1.5">
            <div className="flex items-center justify-between text-[13px] font-bold text-[#1B263B]">
              <span>3. Nhiệt độ (T)</span>
              <span className="text-[#C93C1B] tabular-nums">{tempC} °C</span>
            </div>
            <input
              type="range"
              min="20"
              max="80"
              step="10"
              data-testid="kinetics-ctrl-temp"
              value={tempC}
              onChange={(e) => {
                setTempC(Number(e.target.value));
                setLastFactor('temp');
              }}
              className="w-full accent-[#C93C1B] cursor-pointer"
            />
            <div className="text-[13px] text-[#475569]">Giả sử γ = 2 (T₀ = 20 °C)</div>
          </div>

          {/* 4. Diện tích bề mặt rắn (ẩn ở Khí + khí) */}
          <div
            data-testid="kinetics-surface-control"
            className={simMode === 'solid_solution' ? 'rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2' : 'hidden'}
          >
            <div className="text-[13px] font-bold text-[#1B263B]">4. Bề mặt rắn · số minh họa</div>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                data-testid="kinetics-surface-block"
                onClick={() => {
                  setSurfaceMode('block');
                  setLastFactor('surface');
                  playSound('click', soundEnabled);
                }}
                className={`min-h-[40px] px-2 py-1.5 rounded-lg text-[13px] font-bold border cursor-pointer transition ${
                  surfaceMode === 'block'
                    ? 'bg-[#1B263B] text-white border-[#1B263B]'
                    : 'bg-white text-[#1B263B] border-slate-300'
                }`}
              >
                Khối lớn (×1)
              </button>
              <button
                type="button"
                data-testid="kinetics-surface-powder"
                onClick={() => {
                  setSurfaceMode('powder');
                  setLastFactor('surface');
                  playSound('click', soundEnabled);
                }}
                className={`min-h-[40px] px-2 py-1.5 rounded-lg text-[13px] font-bold border cursor-pointer transition ${
                  surfaceMode === 'powder'
                    ? 'bg-[#1B263B] text-white border-[#1B263B]'
                    : 'bg-white text-[#1B263B] border-slate-300'
                }`}
              >
                Bột mịn (×3)
              </button>
            </div>
          </div>

          {/* 5. Chất xúc tác (ẩn ở Rắn + dung dịch) */}
          <div
            data-testid="kinetics-catalyst-control"
            className={simMode === 'gas_gas' ? 'rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2' : 'hidden'}
          >
            <div className="text-[13px] font-bold text-[#1B263B]">4. Xúc tác · số minh họa</div>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                data-testid="kinetics-cat-off"
                onClick={() => {
                  setHasCatalyst(false);
                  setLastFactor('catalyst');
                  playSound('click', soundEnabled);
                }}
                className={`min-h-[40px] px-2 py-1.5 rounded-lg text-[13px] font-bold border cursor-pointer transition ${
                  !hasCatalyst
                    ? 'bg-[#1B263B] text-white border-[#1B263B]'
                    : 'bg-white text-[#1B263B] border-slate-300'
                }`}
              >
                Không XT (×1)
              </button>
              <button
                type="button"
                data-testid="kinetics-cat-on"
                onClick={() => {
                  setHasCatalyst(true);
                  setLastFactor('catalyst');
                  playSound('click', soundEnabled);
                }}
                className={`min-h-[40px] px-2 py-1.5 rounded-lg text-[13px] font-bold border cursor-pointer transition ${
                  hasCatalyst
                    ? 'bg-[#047857] text-white border-[#047857]'
                    : 'bg-white text-[#1B263B] border-slate-300'
                }`}
              >
                Có XT (×4)
              </button>
            </div>
          </div>
          </div>

          {/* Giản đồ Ea (trên desktop đứng cột phải 5 cột cạnh buồng va chạm; trên mobile đứng dưới các thanh trượt) */}
          <div className="lg:col-span-5 lg:col-start-8 lg:row-start-1 lg:row-span-2 space-y-2.5">
            <ActivationBarrierSvg hasCatalyst={simMode === 'gas_gas' && hasCatalyst} metrics={metrics} />
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-[14px] text-[#1B263B] leading-relaxed">
              <b>Ghi nhớ:</b> Tăng <b>C</b>, <b>P</b> hoặc chia nhỏ <b>S</b> giúp tăng số va chạm. Tăng <b>T</b> hoặc thêm <b>Xúc tác</b> làm tăng tỉ lệ hạt đủ năng lượng vượt rào E<sub>a</sub>, còn <b><DrH /> không đổi</b>.
            </div>
          </div>
        </div>

        {/* So sánh Trước / Sau (2.2 — Dự đoán, Chạy, xem 2 thanh Trước & Sau, không tính điểm) */}
        <div
          data-testid="kinetics-compare-panel"
          className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-[15px] font-bold text-[#1B263B]">
              Thí nghiệm đối chứng: So sánh Trước / Sau
            </div>
            <span className="text-[13px] text-[#475569]">Chọn 1 yếu tố → Dự đoán → Bấm Chạy</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
            <label className="md:col-span-4 space-y-1 block">
              <span className="text-[13px] font-semibold text-[#1B263B]">Yếu tố thay đổi</span>
              <select
                data-testid="kinetics-compare-factor"
                value={compareId}
                onChange={(e) => {
                  setCompareId(e.target.value);
                  setCompareResult(null);
                }}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 bg-white text-[14px] font-semibold text-[#1B263B]"
              >
                {COMPARE_SCENARIOS.map((sc) => (
                  <option key={sc.id} value={sc.id}>{sc.label}</option>
                ))}
              </select>
            </label>

            <div className="md:col-span-5 space-y-1">
              <span className="text-[13px] font-semibold text-[#1B263B] block">Dự đoán của bạn</span>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { id: 'faster', label: 'Nhanh hơn' },
                  { id: 'slower', label: 'Chậm hơn' },
                  { id: 'same', label: 'Không đổi' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    data-testid={`kinetics-predict-${opt.id}`}
                    onClick={() => {
                      setPrediction(opt.id);
                      setCompareResult(null);
                      playSound('click', soundEnabled);
                    }}
                    className={`min-h-[44px] px-2 py-1.5 rounded-xl text-[13px] font-semibold border cursor-pointer transition ${
                      prediction === opt.id
                        ? 'bg-[#1B263B] text-white border-[#1B263B]'
                        : 'bg-white text-[#1B263B] border-slate-300 hover:border-[#1B263B]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="md:col-span-3 flex gap-1.5">
              <button
                type="button"
                data-testid="kinetics-compare-run"
                onClick={handleRunCompare}
                className="flex-1 min-h-[44px] px-4 py-2 rounded-xl bg-[#C93C1B] hover:bg-[#AE3215] text-white text-[15px] font-semibold cursor-pointer"
              >
                Chạy
              </button>
              <button
                type="button"
                data-testid="kinetics-compare-reset"
                onClick={resetCollisionDefaults}
                className="min-h-[44px] px-3 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-[#1B263B] text-[14px] font-semibold cursor-pointer"
              >
                Đặt lại
              </button>
            </div>
          </div>

          {compareResult && (
            <div data-testid="kinetics-compare-result" className="rounded-xl bg-white border border-slate-200 p-3.5 space-y-2.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[14px]">
                <div className="space-y-1">
                  <div className="flex justify-between font-semibold text-[#475569]">
                    <span>Trước (mức chuẩn)</span>
                    <span className="tabular-nums">1,0×</span>
                  </div>
                  <div className="h-3 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-slate-500"
                      style={{ width: `${Math.max(12, Math.round((1 / Math.max(1, compareResult.afterFactor)) * 100))}%` }}
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between font-bold text-[#1B263B]">
                    <span>Sau ({compareResult.label})</span>
                    <span className="text-[#C93C1B] tabular-nums">{compareResult.afterFactor.toFixed(1).replace('.', ',')}×</span>
                  </div>
                  <div className="h-3 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#C93C1B]"
                      style={{ width: `${Math.max(12, Math.min(100, Math.round((compareResult.afterFactor / Math.max(1, compareResult.afterFactor)) * 100)))}%` }}
                    />
                  </div>
                </div>
              </div>
              <div className="text-[14px] text-[#1B263B]">
                {compareResult.predOk === true && <span className="font-bold text-[#047857] mr-1.5">✓ Dự đoán đúng!</span>}
                {compareResult.predOk === false && <span className="font-bold text-[#B91C1C] mr-1.5">✗ Chưa đúng dự đoán.</span>}
                <span>{compareResult.reason}</span>
              </div>
            </div>
          )}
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
              ⚖️ Định luật tác dụng khối lượng (v = k·C<sub>A</sub>
              <sup>a</sup>·C<sub>B</sub>
              <sup>b</sup>)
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

            <div className="bg-[#F4F6F9] border border-slate-200 rounded-xl p-3.5 space-y-2 text-xs sm:text-sm">
              <div className="font-mono font-bold text-[#E84A27] flex flex-wrap items-center gap-1.5">
                <span>Công thức:</span>
                <span className="inline-flex flex-col items-center leading-none text-xs">
                  <span className="border-b border-[#E84A27] px-1 pb-0.5">
                    v<sub>2</sub>
                  </span>
                  <span className="pt-0.5">
                    v<sub>1</sub>
                  </span>
                </span>
                <span>=</span>
                <span className="inline-flex flex-col items-center leading-none text-xs">
                  <span className="border-b border-[#E84A27] px-1 pb-0.5">
                    t<sub>1</sub>
                  </span>
                  <span className="pt-0.5">
                    t<sub>2</sub>
                  </span>
                </span>
                <span>=</span>
                <span className="inline-flex items-start">
                  <span className="text-base leading-none">γ</span>
                  <span className="inline-flex flex-col items-center leading-none text-[10px] -mt-1.5 ml-0.5">
                    <span className="border-b border-[#E84A27] px-1 pb-0.5">
                      T<sub>2</sub> − T<sub>1</sub>
                    </span>
                    <span className="pt-0.5">10</span>
                  </span>
                </span>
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
