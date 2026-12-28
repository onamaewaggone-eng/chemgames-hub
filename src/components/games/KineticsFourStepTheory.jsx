import React, { useState } from 'react';
import { ArrowRight, AlertTriangle } from '../Icons';
import { DrH } from './EnthalpySevenStepTheory';
import { sampleGasVolumeCurve } from '../../data/hk2Ch5Ch6InteractiveData';
import { playSound } from '../../utils/helpers';
import { useIsNarrowViewport } from '../../utils/useIsNarrowViewport';
import { HinhNangLuongSvg } from '../shared/Grade10TheoryDiagrams';

const CH6_STEP_META = [
  { id: 1, short: 'v trung bình & TDKL', title: 'Bước 1 — Tốc độ trung bình & Định luật tác dụng khối lượng' },
  { id: 2, short: "5 Yếu tố & Van't Hoff", title: "Bước 2 — 5 Yếu tố ảnh hưởng & Hệ số nhiệt độ Van't Hoff (γ)" },
  {
    id: 3,
    short: (
      <>
        Hàng rào E<sub>a</sub> &amp; XT
      </>
    ),
    title: (
      <>
        Bước 3 — Hàng rào Năng lượng hoạt hóa (E<sub>a</sub>) &amp; Chất xúc tác
      </>
    ),
  },
  { id: 4, short: 'Đồ thị C(t) & V(t)', title: 'Bước 4 — Đọc đồ thị thực nghiệm C(t) và V(t)' },
];

/**
 * Hình nhỏ Bước 1 (2.5): Tốc độ trung bình là độ dốc đoạn thẳng (dây cung) nối 2 điểm trên đồ thị C(t).
 */
function AverageRateSlopeSvg() {
  return (
    <svg
      viewBox="0 0 360 210"
      className="w-full h-auto bg-white rounded-2xl border border-slate-200"
      role="img"
      aria-label="Minh họa tốc độ trung bình là độ dốc đoạn thẳng nối hai điểm trên đồ thị nồng độ theo thời gian"
      data-testid="ch6-step1-avg-rate-svg"
    >
      <rect x="4" y="4" width="352" height="202" rx="12" fill="#F8FAFC" stroke="#E2E8F0" />
      <text x="180" y="24" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#1B263B">
        Tốc độ trung bình trên đồ thị C(t)
      </text>

      {/* Trục C và t */}
      <line x1="48" y1="36" x2="48" y2="174" stroke="#475569" strokeWidth="1.8" />
      <polygon points="48,30 43,39 53,39" fill="#475569" />
      <text x="41" y="42" textAnchor="end" fontSize="13" fontWeight="800" fill="#1B263B">C</text>

      <line x1="48" y1="174" x2="338" y2="174" stroke="#475569" strokeWidth="1.8" />
      <polygon points="344,174 335,169 335,179" fill="#475569" />
      <text x="342" y="194" textAnchor="end" fontSize="13" fontWeight="700" fill="#475569">t</text>

      {/* Đường cong C(t) giảm dần của chất tham gia */}
      <path d="M 56 50 C 96 108, 178 148, 326 160" fill="none" stroke="#1B263B" strokeWidth="3" />

      {/* Hai điểm (t1, C1) và (t2, C2) */}
      <line x1="48" y1="76" x2="90" y2="76" stroke="#94A3B8" strokeWidth="1.2" strokeDasharray="3 3" />
      <line x1="90" y1="76" x2="90" y2="174" stroke="#94A3B8" strokeWidth="1.2" strokeDasharray="3 3" />
      <line x1="48" y1="142" x2="230" y2="142" stroke="#94A3B8" strokeWidth="1.2" strokeDasharray="3 3" />
      <line x1="230" y1="142" x2="230" y2="174" stroke="#94A3B8" strokeWidth="1.2" strokeDasharray="3 3" />

      {/* Đoạn thẳng (dây cung) nối 2 điểm — độ dốc biểu diễn tốc độ trung bình */}
      <line x1="90" y1="76" x2="230" y2="142" stroke="#C93C1B" strokeWidth="3" />
      {/* Tam giác ΔC / Δt */}
      <line x1="90" y1="142" x2="230" y2="142" stroke="#1D4ED8" strokeWidth="1.6" strokeDasharray="4 3" />
      <line x1="90" y1="76" x2="90" y2="142" stroke="#1D4ED8" strokeWidth="1.6" strokeDasharray="4 3" />

      <circle cx="90" cy="76" r="5" fill="#C93C1B" stroke="#FFFFFF" strokeWidth="1.5" />
      <circle cx="230" cy="142" r="5" fill="#C93C1B" stroke="#FFFFFF" strokeWidth="1.5" />

      <text x="42" y="80" textAnchor="end" fontSize="13" fontWeight="700" fill="#1B263B">C₁</text>
      <text x="42" y="146" textAnchor="end" fontSize="13" fontWeight="700" fill="#1B263B">C₂</text>
      <text x="90" y="192" textAnchor="middle" fontSize="13" fontWeight="700" fill="#1B263B">t₁</text>
      <text x="230" y="192" textAnchor="middle" fontSize="13" fontWeight="700" fill="#1B263B">t₂</text>

      <text x="106" y="128" fontSize="13" fontWeight="800" fill="#1D4ED8">ΔC</text>
      <text x="160" y="159" textAnchor="middle" fontSize="13" fontWeight="800" fill="#1D4ED8">Δt</text>

      <rect x="174" y="54" width="166" height="44" rx="8" fill="#FFF7ED" stroke="#C93C1B" />
      <text x="257" y="73" textAnchor="middle" fontSize="13" fontWeight="800" fill="#C93C1B">
        Độ dốc dây cung
      </text>
      <text x="257" y="90" textAnchor="middle" fontSize="13" fontWeight="700" fill="#1B263B">
        = |ΔC / Δt|
      </text>
    </svg>
  );
}

/**
 * 5 cặp hình nhỏ Trước / Sau cho 5 yếu tố ở Bước 2 (2.5), dùng cùng ngôn ngữ hạt với buồng va chạm.
 */
function FiveFactorsMiniSvgs() {
  const cards = [
    {
      id: 'conc',
      title: '1. Nồng độ (C)',
      renderBefore: () => (
        <g>
          <circle cx="26" cy="24" r="5" fill="#C93C1B" />
          <circle cx="54" cy="34" r="5" fill="#1D4ED8" />
          <circle cx="40" cy="48" r="5" fill="#C93C1B" />
        </g>
      ),
      renderAfter: () => (
        <g>
          {[
            [18, 18, '#C93C1B'], [38, 22, '#1D4ED8'], [60, 18, '#C93C1B'],
            [24, 38, '#1D4ED8'], [46, 36, '#C93C1B'], [64, 42, '#1D4ED8'],
            [32, 50, '#C93C1B'], [54, 52, '#C93C1B'],
          ].map(([cx, cy, fill], i) => (
            <circle key={i} cx={cx} cy={cy} r="5" fill={fill} />
          ))}
        </g>
      ),
    },
    {
      id: 'pressure',
      title: '2. Áp suất khí (P)',
      renderBefore: () => (
        <g>
          <rect x="72" y="8" width="6" height="50" fill="#1B263B" />
          <circle cx="20" cy="22" r="5" fill="#C93C1B" />
          <circle cx="44" cy="28" r="5" fill="#1D4ED8" />
          <circle cx="30" cy="46" r="5" fill="#C93C1B" />
          <circle cx="58" cy="44" r="5" fill="#1D4ED8" />
        </g>
      ),
      renderAfter: () => (
        <g>
          <rect x="44" y="8" width="6" height="50" fill="#1B263B" />
          <rect x="50" y="29" width="26" height="8" fill="#94A3B8" />
          <circle cx="18" cy="20" r="5" fill="#C93C1B" />
          <circle cx="33" cy="24" r="5" fill="#1D4ED8" />
          <circle cx="20" cy="44" r="5" fill="#C93C1B" />
          <circle cx="34" cy="42" r="5" fill="#1D4ED8" />
        </g>
      ),
    },
    {
      id: 'temp',
      title: '3. Nhiệt độ (T)',
      renderBefore: () => (
        <g>
          <circle cx="26" cy="26" r="5" fill="#C93C1B" />
          <line x1="33" y1="26" x2="41" y2="26" stroke="#475569" strokeWidth="1.5" />
          <circle cx="52" cy="44" r="5" fill="#1D4ED8" />
          <line x1="59" y1="44" x2="66" y2="44" stroke="#475569" strokeWidth="1.5" />
        </g>
      ),
      renderAfter: () => (
        <g>
          <circle cx="24" cy="24" r="8" fill="rgba(250,204,21,0.45)" />
          <circle cx="24" cy="24" r="5" fill="#C93C1B" stroke="#F59E0B" strokeWidth="1.6" />
          <line x1="33" y1="24" x2="54" y2="24" stroke="#C93C1B" strokeWidth="2" />
          <circle cx="48" cy="44" r="8" fill="rgba(250,204,21,0.45)" />
          <circle cx="48" cy="44" r="5" fill="#1D4ED8" stroke="#F59E0B" strokeWidth="1.6" />
          <line x1="57" y1="44" x2="74" y2="44" stroke="#1D4ED8" strokeWidth="2" />
        </g>
      ),
    },
    {
      id: 'surface',
      title: '4. Bề mặt rắn (S)',
      renderBefore: () => (
        <g>
          <rect x="24" y="24" width="32" height="28" fill="#64748B" stroke="#1B263B" strokeWidth="1.5" />
          <circle cx="16" cy="20" r="4.5" fill="#C93C1B" />
          <circle cx="64" cy="42" r="4.5" fill="#C93C1B" />
        </g>
      ),
      renderAfter: () => (
        <g>
          {[
            [24, 24], [44, 24], [60, 28], [26, 44], [46, 46], [62, 46],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="5.5" fill="#64748B" stroke="#1B263B" strokeWidth="1.2" />
          ))}
          <circle cx="14" cy="34" r="4.5" fill="#C93C1B" />
          <circle cx="36" cy="34" r="4.5" fill="#C93C1B" />
        </g>
      ),
    },
    {
      id: 'catalyst',
      title: '5. Xúc tác (XT)',
      renderBefore: () => (
        <g>
          <path d="M 10 48 Q 40 6 70 54" fill="none" stroke="#C93C1B" strokeWidth="2.4" />
          <text x="40" y="18" textAnchor="middle" fontSize="11" fontWeight="800" fill="#C93C1B">Ea cao</text>
        </g>
      ),
      renderAfter: () => (
        <g>
          <path d="M 10 48 Q 40 6 70 54" fill="none" stroke="#C93C1B" strokeWidth="1.4" opacity="0.35" />
          <path d="M 10 48 Q 40 26 70 54" fill="none" stroke="#047857" strokeWidth="2.6" strokeDasharray="4 2" />
          <text x="40" y="28" textAnchor="middle" fontSize="11" fontWeight="800" fill="#047857">Ea thấp</text>
        </g>
      ),
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 pt-2" data-testid="ch6-step2-factor-svgs">
      {cards.map((c) => (
        <div key={c.id} className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 space-y-1.5">
          <div className="text-[13px] font-bold text-[#1B263B]">{c.title}</div>
          <svg
            viewBox="0 0 190 82"
            className="w-full h-auto bg-white rounded-lg border border-slate-200"
            role="img"
            aria-label={`Minh họa Trước và Sau của ${c.title}`}
          >
            <rect x="6" y="6" width="80" height="58" rx="6" fill="#F8FAFC" stroke="#CBD5E1" />
            <g transform="translate(6, 0)">{c.renderBefore()}</g>
            <text x="46" y="77" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#475569">Trước</text>

            <text x="95" y="38" textAnchor="middle" fontSize="14" fontWeight="800" fill="#C93C1B">→</text>

            <rect x="104" y="6" width="80" height="58" rx="6" fill="#F8FAFC" stroke="#1B263B" />
            <g transform="translate(104, 0)">{c.renderAfter()}</g>
            <text x="144" y="77" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#1B263B">Sau</text>
          </svg>
        </div>
      ))}
    </div>
  );
}

/**
 * Đồ thị Hàng rào năng lượng hoạt hóa Ea (không lặp tiêu đề trong SVG, chữ rõ >=13px trên mobile).
 */
export function CatalystActivationSvg() {
  const isNarrow = useIsNarrowViewport();
  if (isNarrow) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-2 flex justify-center">
        <HinhNangLuongSvg testId="ch6-step3-ea-svg" className="w-full max-w-[480px] h-auto block select-none" />
      </div>
    );
  }
  return (
    <svg
      viewBox="0 0 600 236"
      className="w-full h-auto bg-white rounded-2xl border border-slate-200 p-2"
      role="img"
      aria-label="Giản đồ năng lượng hoạt hóa có xúc tác và không xúc tác"
      data-testid="ch6-step3-ea-svg"
    >
      <rect x="8" y="8" width="584" height="220" rx="14" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />

      <line x1="66" y1="30" x2="66" y2="196" stroke="#475569" strokeWidth="1.8" />
      <polygon points="66,24 61,33 71,33" fill="#475569" />
      <text x="58" y="40" textAnchor="end" fontSize="12.5" fontWeight="800" fill="#1B263B">
        Thế năng
      </text>
      <line x1="66" y1="196" x2="568" y2="196" stroke="#475569" strokeWidth="1.8" />
      <polygon points="574,196 565,191 565,201" fill="#475569" />
      <text x="564" y="216" textAnchor="end" fontSize="12.5" fontWeight="700" fill="#475569">
        Tiến trình phản ứng
      </text>

      <line x1="82" y1="122" x2="388" y2="122" stroke="#94A3B8" strokeWidth="1.2" strokeDasharray="4 4" />
      <line x1="82" y1="122" x2="150" y2="122" stroke="#1B263B" strokeWidth="3.8" strokeLinecap="round" />
      <text x="116" y="142" textAnchor="middle" fontSize="13" fontWeight="800" fill="#1B263B">
        Chất đầu
      </text>

      <line x1="396" y1="172" x2="538" y2="172" stroke="#1B263B" strokeWidth="3.8" strokeLinecap="round" />
      <text x="468" y="190" textAnchor="middle" fontSize="13" fontWeight="800" fill="#1B263B">
        Sản phẩm
      </text>

      {/* Đường cong KHÔNG xúc tác */}
      <path
        d="M 150 122 C 204 122, 224 40, 272 40 C 320 40, 354 172, 396 172"
        fill="none"
        stroke="#C93C1B"
        strokeWidth="3.4"
      />

      {/* Đường cong CÓ xúc tác */}
      <path
        d="M 150 122 C 204 122, 224 80, 272 80 C 320 80, 354 172, 396 172"
        fill="none"
        stroke="#047857"
        strokeWidth="3.4"
        strokeDasharray="7 4"
      />

      <line x1="252" y1="122" x2="252" y2="45" stroke="#C93C1B" strokeWidth="2.2" />
      <polygon points="252,40 247,48 257,48" fill="#C93C1B" />
      <rect x="96" y="42" width="136" height="26" rx="6" fill="#FFF7ED" stroke="#C93C1B" />
      <text x="164" y="60" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#C93C1B">
        E<tspan dy="2.5" fontSize="9.5">a</tspan><tspan dy="-2.5"> (không XT)</tspan>
      </text>

      <line x1="286" y1="122" x2="286" y2="85" stroke="#047857" strokeWidth="2.2" />
      <polygon points="286,80 281,88 291,88" fill="#047857" />
      <line x1="292" y1="80" x2="394" y2="56" stroke="#047857" strokeWidth="1.5" strokeDasharray="3 2" />
      <circle cx="292" cy="80" r="3" fill="#047857" />
      <rect x="394" y="42" width="182" height="28" rx="7" fill="#ECFDF5" stroke="#047857" />
      <text x="485" y="60" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#047857">
        E<tspan dy="2.5" fontSize="9.5">a</tspan><tspan dy="-2.5">&apos; (có XT · Thấp hơn)</tspan>
      </text>

      <line x1="424" y1="122" x2="424" y2="167" stroke="#1D4ED8" strokeWidth="2.2" />
      <polygon points="424,172 419,163 429,163" fill="#1D4ED8" />
      <line x1="388" y1="122" x2="444" y2="122" stroke="#60A5FA" strokeWidth="1" strokeDasharray="3 3" />
      <rect x="434" y="131" width="148" height="28" rx="6" fill="#EFF6FF" stroke="#1D4ED8" />
      <text x="508" y="149" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#1D4ED8">
        ΔᵣH°₂₉₈ KHÔNG ĐỔI
      </text>
    </svg>
  );
}

function buildExponentialPath(pts, { x0, x1, yBottom, yTop, vMax = 100, tMax = 10 }) {
  return pts
    .map((p, idx) => {
      const x = x0 + (p.t / tMax) * (x1 - x0);
      const y = yBottom - (p.v / vMax) * (yBottom - yTop);
      return `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');
}

/**
 * Đồ thị động học C(t) và V(t) (2.5 & 2.6):
 * - Đường V(t) dùng đúng hàm mũ V = Vmax · (1 − e^(−k·t)), dốc nhất ở t = 0, thoải dần, không cong ngược hay gãy.
 * - Tách 2 thí nghiệm bằng 2 nút: "Diện tích bề mặt: Zn bột và Zn hạt" và "Xúc tác phân hủy H2O2: MnO2 và Fe2O3".
 * - Bố cục 2 thẻ tách nhau (xếp dọc trên mobile 390px) giúp chữ SVG >= 13px rõ nét.
 */
export function KineticsCurveSvg({ soundEnabled = true }) {
  const [expId, setExpId] = useState('surface'); // 'surface' | 'catalyst'

  const fastPts = sampleGasVolumeCurve({ vMax: 100, k: 0.72, tMax: 10, steps: 40 });
  const slowPts = sampleGasVolumeCurve({ vMax: 100, k: 0.28, tMax: 10, steps: 40 });

  // C(t) dùng hàm mũ nhất quán
  const reactPath = buildExponentialPath(
    fastPts.map((p) => ({ t: p.t, v: 100 - p.v * 0.85 })),
    { x0: 46, x1: 332, yBottom: 184, yTop: 48, vMax: 100, tMax: 10 },
  );
  const prodPath = buildExponentialPath(fastPts, {
    x0: 46,
    x1: 332,
    yBottom: 184,
    yTop: 58,
    vMax: 100,
    tMax: 10,
  });

  const fastGasPath = buildExponentialPath(fastPts, {
    x0: 48,
    x1: 334,
    yBottom: 184,
    yTop: 76,
    vMax: 100,
    tMax: 10,
  });
  const slowGasPath = buildExponentialPath(slowPts, {
    x0: 48,
    x1: 334,
    yBottom: 184,
    yTop: 76,
    vMax: 100,
    tMax: 10,
  });

  const isSurface = expId === 'surface';
  const fastLabel = isSurface ? 'Zn bột (nhanh)' : 'MnO₂ (nhanh)';
  const slowLabel = isSurface ? 'Zn hạt (chậm)' : 'Fe₂O₃ (chậm)';
  const chartTitle = isSurface
    ? 'Zn bột và Zn hạt (+ HCl)'
    : 'Phân hủy H₂O₂: MnO₂ và Fe₂O₃';

  return (
    <div className="space-y-3" data-testid="ch6-step4-curve-svg">
      {/* 2 nút tách riêng hai thí nghiệm (2.5) */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          data-testid="ch6-curve-exp-surface"
          onClick={() => {
            setExpId('surface');
            playSound('click', soundEnabled);
          }}
          className={`min-h-[42px] px-3.5 py-2 rounded-xl text-[14px] font-semibold border cursor-pointer transition ${
            isSurface
              ? 'bg-[#1B263B] text-white border-[#1B263B]'
              : 'bg-white text-[#1B263B] border-slate-300 hover:border-[#1B263B]'
          }`}
        >
          Diện tích bề mặt: Zn bột và Zn hạt
        </button>
        <button
          type="button"
          data-testid="ch6-curve-exp-catalyst"
          onClick={() => {
            setExpId('catalyst');
            playSound('click', soundEnabled);
          }}
          className={`min-h-[42px] px-3.5 py-2 rounded-xl text-[14px] font-semibold border cursor-pointer transition ${
            !isSurface
              ? 'bg-[#1B263B] text-white border-[#1B263B]'
              : 'bg-white text-[#1B263B] border-slate-300 hover:border-[#1B263B]'
          }`}
        >
          Xúc tác phân hủy H<sub>2</sub>O<sub>2</sub>: MnO<sub>2</sub> và Fe<sub>2</sub>O<sub>3</sub>
        </button>
      </div>

      {/* 2 biểu đồ tách lưới 1 cột trên mobile (360px -> chữ SVG >= 13px) và 2 cột trên máy tính */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {/* Biểu đồ trái: C(t) */}
        <svg
          viewBox="0 0 360 220"
          className="w-full h-auto bg-white rounded-2xl border border-slate-200"
          role="img"
          aria-label="Đồ thị biến thiên nồng độ theo thời gian"
        >
          <rect x="4" y="4" width="352" height="212" rx="12" fill="#F8FAFC" stroke="#E2E8F0" />
          <text x="180" y="25" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#1B263B">
            Nồng độ theo thời gian (t)
          </text>
          <line x1="46" y1="36" x2="46" y2="184" stroke="#475569" strokeWidth="1.8" />
          <polygon points="46,30 41,39 51,39" fill="#475569" />
          <text x="38" y="44" textAnchor="end" fontSize="13" fontWeight="800" fill="#1B263B">C</text>

          <line x1="46" y1="184" x2="340" y2="184" stroke="#475569" strokeWidth="1.8" />
          <polygon points="346,184 337,179 337,189" fill="#475569" />
          <text x="342" y="204" textAnchor="end" fontSize="13" fontWeight="700" fill="#475569">t (thời gian)</text>

          <path d={reactPath} fill="none" stroke="#C93C1B" strokeWidth="3.2" strokeLinecap="round" />
          <rect x="184" y="130" width="150" height="24" rx="6" fill="#FFF7ED" stroke="#C93C1B" />
          <text x="259" y="147" textAnchor="middle" fontSize="13" fontWeight="800" fill="#C93C1B">
            Chất đầu (giảm)
          </text>

          <path d={prodPath} fill="none" stroke="#047857" strokeWidth="3.2" strokeLinecap="round" />
          <text x="190" y="50" textAnchor="middle" fontSize="13" fontWeight="800" fill="#047857">
            Sản phẩm (tăng → ngang)
          </text>
        </svg>

        {/* Biểu đồ phải: V(t) = Vmax(1 − e^(−kt)) */}
        <svg
          viewBox="0 0 360 220"
          className="w-full h-auto bg-white rounded-2xl border border-slate-200"
          role="img"
          aria-label={`Đồ thị thể tích khí theo thời gian của ${chartTitle}`}
          data-testid="ch6-gas-volume-svg"
        >
          <rect x="4" y="4" width="352" height="212" rx="12" fill="#F8FAFC" stroke="#E2E8F0" />
          <text x="180" y="25" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#1B263B">
            {chartTitle}
          </text>
          <line x1="48" y1="36" x2="48" y2="184" stroke="#475569" strokeWidth="1.8" />
          <polygon points="48,30 43,39 53,39" fill="#475569" />
          <text x="42" y="44" textAnchor="end" fontSize="13" fontWeight="800" fill="#1B263B">V khí</text>

          <line x1="48" y1="184" x2="340" y2="184" stroke="#475569" strokeWidth="1.8" />
          <polygon points="346,184 337,179 337,189" fill="#475569" />
          <text x="342" y="204" textAnchor="end" fontSize="13" fontWeight="700" fill="#475569">t (thời gian)</text>

          {/* Đường cực đại chung Vmax (hạ xuống y=76 để chừa vùng thoáng phía trên cho nhãn đường nhanh) */}
          <line x1="48" y1="76" x2="338" y2="76" stroke="#475569" strokeWidth="1.4" strokeDasharray="5 4" />
          <text x="336" y="67" textAnchor="end" fontSize="13" fontWeight="800" fill="#1B263B">
            V<tspan dy="2.5" fontSize="9.5">max</tspan><tspan dy="-2.5"> BẰNG NHAU</tspan>
          </text>

          {/* Đường nhanh: V = Vmax(1 − e^(−0.72t)) */}
          <path
            data-testid="ch6-gas-curve-fast"
            d={fastGasPath}
            fill="none"
            stroke="#C93C1B"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          {/* Nhãn đường nhanh đặt ở khoảng trống phía trên, nối bằng đường dẫn không che đường cong */}
          <line x1="120" y1="62" x2="120" y2="96" stroke="#C93C1B" strokeWidth="1.4" strokeDasharray="3 2" />
          <circle cx="120" cy="96" r="3" fill="#C93C1B" />
          <rect x="56" y="38" width="128" height="24" rx="6" fill="#FFF7ED" stroke="#C93C1B" />
          <text x="120" y="55" textAnchor="middle" fontSize="13" fontWeight="800" fill="#C93C1B">
            {fastLabel}
          </text>

          {/* Đường chậm: V = Vmax(1 − e^(−0.28t)) */}
          <path
            data-testid="ch6-gas-curve-slow"
            d={slowGasPath}
            fill="none"
            stroke="#1D4ED8"
            strokeWidth="3"
            strokeDasharray="6 3"
            strokeLinecap="round"
          />
          <line x1="216" y1="148" x2="196" y2="112" stroke="#1D4ED8" strokeWidth="1.4" strokeDasharray="3 2" />
          <circle cx="196" cy="112" r="3" fill="#1D4ED8" />
          <rect x="196" y="148" width="134" height="24" rx="6" fill="#EFF6FF" stroke="#1D4ED8" />
          <text x="263" y="165" textAnchor="middle" fontSize="13" fontWeight="800" fill="#1D4ED8">
            {slowLabel}
          </text>
        </svg>
      </div>

      <div className="rounded-xl bg-[#EFF6FF] border border-blue-200 px-3.5 py-2 text-[14px] font-semibold text-[#1D4ED8]">
        Hai thí nghiệm dùng <b>cùng lượng chất đầu nên cùng V<sub>max</sub></b>; cả hai đường đều dốc nhất tại t = 0 và thoải dần khi phản ứng gần kết thúc.
      </div>
    </div>
  );
}

/**
 * Stepper 4 bước Lý thuyết Chương 6 (Tốc độ phản ứng) — đồng bộ thiết kế với Stepper 7 bước Chương 5.
 */
export default function KineticsFourStepTheory({
  soundEnabled = true,
  onStartPractice,
  initialStep = 1,
}) {
  const [step, setStep] = useState(Math.max(1, Math.min(4, Number(initialStep) || 1)));

  const goStep = (next) => {
    setStep(Math.max(1, Math.min(4, next)));
    playSound('click', soundEnabled);
  };

  const curMeta = CH6_STEP_META[step - 1];

  return (
    <div className="space-y-4" data-testid="tk-theory-ch6-panel">
      {/* Thanh Stepper 1 -> 4 */}
      <div className="bg-white rounded-2xl p-3.5 sm:p-4 border border-slate-200 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[13px] font-bold uppercase tracking-wider text-[#C93C1B]">
              Hóa học 10 KNTT · Chương 6 · Tốc độ phản ứng
            </div>
            <h3 className="text-base sm:text-lg font-bold text-[#1B263B]" data-testid="ch6-step-title">
              {curMeta.title}
            </h3>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              data-testid="ch6-prev-step"
              disabled={step === 1}
              onClick={() => goStep(step - 1)}
              className="min-h-[40px] px-3 py-1.5 rounded-xl text-[13px] font-bold border border-slate-300 bg-white text-[#1B263B] hover:border-[#1B263B] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition"
            >
              ← Bước trước
            </button>
            <button
              type="button"
              data-testid="ch6-next-step"
              disabled={step === 4}
              onClick={() => goStep(step + 1)}
              className="min-h-[40px] px-3 py-1.5 rounded-xl text-[13px] font-bold bg-[#1B263B] text-white hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition"
            >
              Bước tiếp →
            </button>
          </div>
        </div>

        {/* 4 nút số chọn nhanh */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-1.5" data-testid="ch6-stepper-bar">
          {CH6_STEP_META.map((s) => {
            const active = s.id === step;
            return (
              <button
                key={s.id}
                type="button"
                data-testid={`ch6-step-btn-${s.id}`}
                onClick={() => goStep(s.id)}
                className={`min-h-[44px] px-3 py-2 rounded-xl border text-left transition cursor-pointer flex items-center gap-2 min-w-0 ${
                  active
                    ? 'bg-[#1B263B] text-white border-[#1B263B] shadow-xs'
                    : 'bg-slate-50 text-[#1B263B] border-slate-200 hover:border-[#1B263B]'
                }`}
              >
                <span
                  className={`w-6 h-6 rounded-md text-[13px] font-bold flex items-center justify-center shrink-0 ${
                    active ? 'bg-white text-[#1B263B]' : 'bg-[#1B263B] text-amber-300'
                  }`}
                >
                  {s.id}
                </span>
                <span className="text-[13px] font-semibold leading-tight whitespace-normal">{s.short}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* NỘI DUNG TỪNG BƯỚC */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-xs" data-testid={`ch6-step-content-${step}`}>
        {/* BƯỚC 1: Tốc độ trung bình (+ hình dây cung) & Định luật tác dụng khối lượng */}
        {step === 1 && (
          <div className="space-y-4 text-[15px] text-[#1B263B] leading-relaxed">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
              <div className="lg:col-span-7 space-y-3">
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2.5">
                  <div className="font-bold text-[#1B263B]">
                    1. Công thức Tốc độ trung bình (aA + bB → mM + pP)
                  </div>
                  <div className="bg-white border border-slate-200 rounded-xl p-3 font-bold text-[#C93C1B] flex flex-wrap items-center justify-center gap-2 text-[15px]">
                    <span>
                      v<sub>tb</sub> =
                    </span>
                    <span>−</span>
                    <span className="inline-flex flex-col items-center leading-none">
                      <span className="border-b border-[#C93C1B] w-full text-center px-1 pb-0.5">1</span>
                      <span className="pt-0.5 px-1">a</span>
                    </span>
                    <span>·</span>
                    <span className="inline-flex flex-col items-center leading-none">
                      <span className="border-b border-[#C93C1B] w-full text-center px-1 pb-0.5">
                        ΔC<sub>A</sub>
                      </span>
                      <span className="pt-0.5 px-1">Δt</span>
                    </span>
                    <span>= +</span>
                    <span className="inline-flex flex-col items-center leading-none">
                      <span className="border-b border-[#C93C1B] w-full text-center px-1 pb-0.5">1</span>
                      <span className="pt-0.5 px-1">p</span>
                    </span>
                    <span>·</span>
                    <span className="inline-flex flex-col items-center leading-none">
                      <span className="border-b border-[#C93C1B] w-full text-center px-1 pb-0.5">
                        ΔC<sub>P</sub>
                      </span>
                      <span className="pt-0.5 px-1">Δt</span>
                    </span>
                  </div>
                  <p className="text-[14px] text-[#475569]">
                    Chất tham gia giảm nồng độ nên đặt dấu <b>(−)</b>, sản phẩm tăng nồng độ nên đặt dấu <b>(+)</b> để tốc độ v<sub>tb</sub> luôn dương.
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2">
                  <div className="font-bold text-[#1B263B]">2. Định luật tác dụng khối lượng (phản ứng đơn giản)</div>
                  <div className="bg-white border border-slate-200 rounded-xl p-3 font-bold text-[#1B263B] text-center text-base">
                    v = k · C<sub>A</sub><sup>a</sup> · C<sub>B</sub><sup>b</sup>
                  </div>
                  <div className="text-[14px] text-[#475569] space-y-1">
                    <div>• Hằng số tốc độ <b>k</b> chỉ phụ thuộc <b>nhiệt độ</b> và <b>bản chất chất</b>.</div>
                    <div>• <b>Không viết chất rắn (s)</b> vào biểu thức tốc độ v.</div>
                    <div>• Với <b>phản ứng phức tạp</b>, số mũ <b>m, n</b> xác định từ thực nghiệm, có thể khác hệ số phương trình.</div>
                  </div>
                </div>
              </div>

              {/* Hình nhỏ tốc độ trung bình là độ dốc dây cung trên đồ thị C(t) (2.5) */}
              <div className="lg:col-span-5">
                <AverageRateSlopeSvg />
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5 text-[14px]">
              <div className="rounded-xl bg-[#ECFDF5] border border-emerald-200 p-3.5 space-y-1 text-[#047857]">
                <div className="font-bold">Ví dụ tính nhanh:</div>
                <div className="font-bold text-[#1B263B]">
                  2NO(g) + O<sub>2</sub>(g) → 2NO<sub>2</sub>(g) ⇒ v = k · C(NO)<sup>2</sup> · C(O<sub>2</sub>)
                </div>
                <div>• Tăng nồng độ NO lên 2 lần (giữ nguyên O<sub>2</sub>) ⇒ tốc độ tăng <b>2<sup>2</sup> = 4 lần</b>.</div>
              </div>

              <div className="rounded-xl bg-[#FFFBEB] border border-amber-300 p-3.5 flex items-start gap-2 text-[#92400E] font-medium">
                <AlertTriangle className="w-5 h-5 text-[#92400E] shrink-0 mt-0.5" />
                <span>
                  <b>Lỗi hay gặp:</b> Tăng gấp đôi thể tích dung dịch nhưng giữ nguyên nồng độ <b>[HCl] = 1 M</b> ⇒ tốc độ ban đầu <b>không đổi</b>!
                </span>
              </div>
            </div>
          </div>
        )}

        {/* BƯỚC 2: 5 Yếu tố ảnh hưởng (+ 5 cặp mini-SVG Trước/Sau) & Hệ số nhiệt độ Van't Hoff */}
        {step === 2 && (
          <div className="space-y-4">
            <FiveFactorsMiniSvgs />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start text-[14px]">
              <div className="lg:col-span-7 rounded-xl border border-slate-200 overflow-hidden">
                <div className="px-3.5 py-2.5 bg-[#1B263B] text-white font-bold">
                  5 Yếu tố làm tăng tốc độ phản ứng
                </div>
                <div className="divide-y divide-slate-200 bg-white">
                  {[
                    { name: '1. Nồng độ (C)', effect: 'Tăng C ⇒ mật độ hạt dày hơn ⇒ tăng tần suất va chạm.' },
                    { name: '2. Áp suất chất khí (P)', effect: 'Nén giảm thể tích (tăng P) ⇒ tăng nồng độ khí ⇒ phản ứng nhanh hơn.' },
                    { name: '3. Nhiệt độ (T)', effect: 'Tăng T ⇒ hạt chạy nhanh hơn và nhiều hạt đủ năng lượng vượt rào hơn.' },
                    { name: '4. Diện tích bề mặt rắn (S)', effect: 'Nghiền nhỏ (bột mịn thay vì khối lớn) ⇒ tăng diện tích tiếp xúc.' },
                    { name: '5. Chất xúc tác (XT)', effect: <>Hạ thấp hàng rào năng lượng hoạt hóa E<sub>a</sub>, giữ nguyên <DrH with298={false} />.</> },
                  ].map((row) => (
                    <div key={row.name} className="px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3">
                      <span className="font-bold text-[#1B263B] sm:w-44 shrink-0">{row.name}</span>
                      <span className="text-[#475569]">{row.effect}</span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-slate-200 bg-slate-50 p-3 space-y-1.5" data-testid="ch6-factors-state-matrix">
                  <div className="font-bold text-[#1B263B]">Mức độ ảnh hưởng theo trạng thái chất tham gia:</div>
                  <div className="overflow-x-auto bg-white rounded-xl border border-slate-200">
                    <table className="w-full text-center border-collapse text-[13px]">
                      <thead>
                        <tr className="bg-slate-100 text-[#1B263B]">
                          <th className="p-2 text-left font-bold">Yếu tố</th>
                          <th className="p-2 font-bold">Chất khí (g)</th>
                          <th className="p-2 font-bold">Dung dịch / Lỏng</th>
                          <th className="p-2 font-bold">Chất rắn (s)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-semibold">
                        {[
                          ['Nồng độ (C)', '↑', '↑', '✕'],
                          ['Áp suất (P)', '↑', '✕', '✕'],
                          ['Nhiệt độ (T)', '↑', '↑', '↑'],
                          ['Diện tích bề mặt (S)', '✕', '✕', '↑'],
                          ['Chất xúc tác (XT)', '↑', '↑', '↑'],
                        ].map(([label, g, l, s]) => (
                          <tr key={label}>
                            <td className="p-2 text-left text-[#1B263B]">{label}</td>
                            <td className={`p-2 ${g === '↑' ? 'text-[#047857]' : 'text-[#475569]'}`}>{g}</td>
                            <td className={`p-2 ${l === '↑' ? 'text-[#047857]' : 'text-[#475569]'}`}>{l}</td>
                            <td className={`p-2 ${s === '↑' ? 'text-[#047857]' : 'text-[#475569]'}`}>{s}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="text-[13px] font-semibold text-[#92400E] bg-[#FFFBEB] border border-amber-200 rounded-lg px-3 py-1.5">
                    <b>Lưu ý:</b> Nồng độ không ảnh hưởng chất rắn; Áp suất chỉ ảnh hưởng khi <b>CHẤT THAM GIA</b> có chất khí.
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 space-y-3">
                <div className="rounded-xl bg-[#FFFBEB] border border-amber-200 p-4 space-y-2.5">
                  <div className="font-bold text-[#C93C1B] text-[15px]">Hệ số nhiệt độ Van&apos;t Hoff (γ)</div>
                  <div className="bg-white border border-amber-200 rounded-xl p-3 font-bold text-[#1B263B] flex flex-wrap items-center justify-center gap-2 text-[15px]">
                    <span className="inline-flex flex-col items-center leading-none">
                      <span className="border-b border-[#1B263B] w-full text-center px-1 pb-0.5">v<sub>2</sub></span>
                      <span className="pt-0.5 px-1">v<sub>1</sub></span>
                    </span>
                    <span>=</span>
                    <span className="inline-flex flex-col items-center leading-none">
                      <span className="border-b border-[#1B263B] w-full text-center px-1 pb-0.5">t<sub>1</sub></span>
                      <span className="pt-0.5 px-1">t<sub>2</sub></span>
                    </span>
                    <span>=</span>
                    <span className="inline-flex items-start text-[#C93C1B]">
                      <span className="text-lg leading-none">γ</span>
                      <span className="inline-flex flex-col items-center leading-none text-[13px] -mt-1.5 ml-0.5">
                        <span className="border-b border-[#C93C1B] w-full text-center px-1 pb-0.5 whitespace-nowrap">
                          T<sub>2</sub> − T<sub>1</sub>
                        </span>
                        <span className="pt-0.5 px-1">10</span>
                      </span>
                    </span>
                  </div>
                  <div className="text-[#475569]">
                    Mỗi khi tăng thêm 10 °C, tốc độ phản ứng tăng lên <b>γ lần</b> (thường γ = 2 – 4).
                  </div>
                </div>

                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-1 text-[#1B263B]">
                  <div className="font-bold">Ví dụ tỉ lệ nghịch giữa tốc độ và thời gian:</div>
                  <div>• Cho <b>γ = 3</b>, tăng nhiệt độ thêm <b>20 °C</b> (T<sub>2</sub> − T<sub>1</sub> = 20):</div>
                  <div>⇒ Tốc độ tăng <b>3<sup>2</sup> = 9 lần</b> ⇒ thời gian hoàn thành <b>giảm 9 lần</b>: <b>27 phút → 3 phút</b>.</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* BƯỚC 3: Hàng rào Ea & Chất xúc tác */}
        {step === 3 && (
          <div className="space-y-3.5" data-testid="tk-theory-detail-c6_catalyst">
            <CatalystActivationSvg />
            <div className="bg-[#FFFBEB] border border-amber-200 rounded-xl p-4 space-y-1.5 chem-explanation-text text-[#92400E]">
              <div className="font-bold">⚠️ Lưu ý dễ nhầm: Tia lửa điện CÓ PHẢI chất xúc tác?</div>
              <div>
                • <b>KHÔNG!</b> Bật tia lửa điện hay dùng que đóm châm lửa chỉ cấp nhiệt khơi mào để các phân tử ban đầu vượt qua hàng rào E<sub>a</sub> cao (sau đó phản ứng H<sub>2</sub> + O<sub>2</sub> tự tỏa nhiệt duy trì tiếp).
              </div>
              <div>
                • <b>Chất xúc tác (như MnO<sub>2</sub> trong 2H<sub>2</sub>O<sub>2</sub> → 2H<sub>2</sub>O + O<sub>2</sub>)</b> mở con đường phản ứng mới có hàng rào <b>E<sub>a</sub> thấp hơn</b>, không bị tiêu hao sau phản ứng và <b>không làm thay đổi <DrH /></b>.
              </div>
            </div>
          </div>
        )}

        {/* BƯỚC 4: Đọc đồ thị thực nghiệm C(t) và V(t) */}
        {step === 4 && (
          <div className="space-y-3.5" data-testid="tk-theory-detail-c6_curves">
            <KineticsCurveSvg soundEnabled={soundEnabled} />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[15px] text-[#1B263B] leading-relaxed">
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-1">
                <div className="font-bold">1. Phân biệt đường Chất đầu vs Sản phẩm</div>
                <div className="text-[#475569]">
                  • Đường <b>Chất tham gia</b> đi xuống rồi thoải dần; đường <b>Sản phẩm</b> xuất phát từ 0 đi lên rồi <b>nằm ngang (v = 0)</b> khi phản ứng kết thúc.
                </div>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-1">
                <div className="font-bold">
                  2. Độ dốc vs Điểm dừng cực đại V<sub>max</sub>
                </div>
                <div className="text-[#475569]">
                  • <b>Zn bột</b> (diện tích tiếp xúc lớn) hay xúc tác tốt hơn (<b>MnO<sub>2</sub></b> so với <b>Fe<sub>2</sub>O<sub>3</sub></b>) chỉ làm đường cong dốc hơn (về đích sớm hơn), <b>tổng V<sub>max</sub> cuối không đổi</b> nếu cùng lượng chất ban đầu!
                </div>
              </div>
            </div>

            {onStartPractice && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={onStartPractice}
                  className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#C93C1B] hover:bg-[#AE3215] text-white text-[15px] font-semibold cursor-pointer inline-flex items-center gap-1.5 shadow-xs transition"
                >
                  <span>Thực hành ngay với Bài tập Luyện tập</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
