import React, { useEffect, useState } from 'react';
import { playSound } from '../../utils/helpers';
import { HX_BOND_ENERGIES } from '../../data/hk2Ch7HalogenData';

function useIsNarrowScreen(maxWidth = 639) {
  const [narrow, setNarrow] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth <= maxWidth;
  });
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const onResize = () => setNarrow(window.innerWidth <= maxWidth);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [maxWidth]);
  return narrow;
}

const HALOGEN_ELEMENTS = [
  {
    id: 'F2',
    formula: 'F₂',
    name: 'Fluorine',
    z: 9,
    state20: 'Khí · màu lục nhạt',
    mp: '−220 °C',
    bp: '−188 °C',
    chi: '3,98 (lớn nhất)',
    oxStates: 'Chỉ có −1 (không có phân lớp d trống)',
    cls: 'bg-lime-50 border-lime-300 text-lime-950',
    activeRing: 'ring-2 ring-lime-600 border-lime-500 shadow-sm',
    withH2: 'H₂ + F₂ → 2HF — Nổ rất mạnh ngay cả trong bóng tối, ở −252 °C.',
    withMetal: 'Oxi hóa tất cả kim loại (kể cả Au, Pt ở đk thích hợp): 2Fe + 3F₂ → 2FeF₃.',
    withWater: '2F₂ + 2H₂O → 4HF + O₂↑ (bốc cháy ngay khi gặp nước → KHÔNG có nước fluorine).',
    withAlkali: 'Phản ứng mãnh liệt với nước trong dung dịch kiềm, tạo OF₂ / O₂ và muối fluoride.',
    displacement: 'KHÔNG đẩy được Cl₂, Br₂, I₂ ra khỏi dung dịch muối halide vì F₂ phản ứng ngay với nước.',
  },
  {
    id: 'Cl2',
    formula: 'Cl₂',
    name: 'Chlorine',
    z: 17,
    state20: 'Khí · màu vàng lục',
    mp: '−101 °C',
    bp: '−34 °C',
    chi: '3,16',
    oxStates: '−1, 0, +1, +3, +5, +7',
    cls: 'bg-yellow-50 border-yellow-300 text-yellow-950',
    activeRing: 'ring-2 ring-amber-500 border-amber-500 shadow-sm',
    withH2: 'H₂ + Cl₂ → 2HCl — Nổ khi chiếu ánh sáng mạnh (hν) hoặc đốt nóng.',
    withMetal: 'Đưa kim loại nhiều hóa trị lên mức cao nhất: 2Fe + 3Cl₂ → 2FeCl₃ (t°).',
    withWater: 'Cl₂ + H₂O ⇌ HCl + HClO (thuận nghịch; HClO tẩy màu, diệt khuẩn; Cl₂ khô không tẩy quỳ khô).',
    withAlkali: 't° thường: Cl₂ + 2NaOH → NaCl + NaClO + H₂O (nước Javel). Đun nóng (> 70 °C): 3Cl₂ + 6KOH → 5KCl + KClO₃ + 3H₂O.',
    displacement: 'Đẩy được Br₂ và I₂ ra khỏi dd muối: Cl₂ + 2NaBr → 2NaCl + Br₂; Cl₂ + 2NaI → 2NaCl + I₂.',
  },
  {
    id: 'Br2',
    formula: 'Br₂',
    name: 'Bromine',
    z: 35,
    state20: 'Lỏng · màu nâu đỏ',
    mp: '−7 °C',
    bp: '+59 °C',
    chi: '2,96',
    oxStates: '−1, 0, +1, +3, +5, +7',
    cls: 'bg-orange-50 border-orange-300 text-orange-950',
    activeRing: 'ring-2 ring-[#C93C1B] border-[#C93C1B] shadow-sm',
    withH2: 'H₂ + Br₂ → 2HBr — Cần đun nóng (200–400 °C), phản ứng không nổ.',
    withMetal: '2Fe + 3Br₂ → 2FeBr₃ (t°), phản ứng yếu hơn Cl₂ nhưng vẫn đưa Fe lên +3.',
    withWater: 'Br₂ + H₂O ⇌ HBr + HBrO (phản ứng chậm và yếu hơn Cl₂).',
    withAlkali: 'Tương tự Cl₂: t° thường tạo NaBr + NaBrO; đun nóng tạo NaBr + NaBrO₃.',
    displacement: 'Chỉ đẩy được I₂ ra khỏi dd muối iodide: Br₂ + 2NaI → 2NaBr + I₂ (KHÔNG đẩy được Cl₂).',
  },
  {
    id: 'I2',
    formula: 'I₂',
    name: 'Iodine',
    z: 53,
    state20: 'Rắn · tím đen · thăng hoa',
    mp: '+114 °C',
    bp: '+185 °C',
    chi: '2,66',
    oxStates: '−1, 0, +1, +3, +5, +7',
    cls: 'bg-purple-50 border-purple-300 text-purple-950',
    activeRing: 'ring-2 ring-purple-600 border-purple-600 shadow-sm',
    withH2: 'H₂ + I₂ ⇌ 2HI — Thuận nghịch, cần đun nóng (350–500 °C) & xúc tác Pt.',
    withMetal: 'Tính oxi hóa yếu nên chỉ đưa sắt lên +2: Fe + I₂ → FeI₂ (KHÔNG tạo FeI₃).',
    withWater: 'Hầu như không phản ứng với nước, rất ít tan trong nước (tan tốt trong dd KI tạo KI₃ và làm xanh hồ tinh bột).',
    withAlkali: 'Tác dụng chậm với kiềm đặc nóng tạo muối iodide và iodate (I⁻, IO₃⁻).',
    displacement: 'Tính oxi hóa yếu nhất nhóm nên KHÔNG đẩy được halogen nào khác ra khỏi dung dịch muối.',
  },
];

const CL2_PREP_STEPS = [
  { num: 1, title: 'Bình cầu MnO₂ + HCl đặc (đun nhẹ)', desc: 'Sinh khí Cl₂ lẫn tạp chất khí HCl và hơi H₂O.' },
  { num: 2, title: 'Bình dd NaCl bão hòa', desc: 'Giữ lại khí HCl bay sang (hạn chế Cl₂ tan).' },
  { num: 3, title: 'Bình H₂SO₄ đặc', desc: 'Hút sạch hơi nước để thu được khí Cl₂ khô.' },
  { num: 4, title: 'Bình thu đặt ngửa miệng + bông tẩm dd NaOH', desc: 'Cl₂ nặng hơn không khí (M = 71); bông NaOH hấp thụ Cl₂ dư.' },
];

export default function HalogenTheoryFourStep({ soundEnabled = true, onGoStage }) {
  const [branch, setBranch] = useState('A'); // 'A' | 'B'
  const [selectedHalogenId, setSelectedHalogenId] = useState('Cl2');
  const isNarrow = useIsNarrowScreen(639);

  const activeHal = HALOGEN_ELEMENTS.find((h) => h.id === selectedHalogenId) || HALOGEN_ELEMENTS[1];

  const switchBranch = (next) => {
    setBranch(next);
    playSound('click', soundEnabled);
  };

  const hxBondRows = [
    { hx: 'HF (acid yếu)', eb: HX_BOND_ENERGIES.HF, cls: 'bg-emerald-600' },
    { hx: 'HCl (acid mạnh)', eb: HX_BOND_ENERGIES.HCl, cls: 'bg-sky-600' },
    { hx: 'HBr (acid rất mạnh)', eb: HX_BOND_ENERGIES.HBr, cls: 'bg-amber-500' },
    { hx: 'HI (acid mạnh nhất)', eb: HX_BOND_ENERGIES.HI, cls: 'bg-[#C93C1B]' },
  ];

  return (
    <div
      data-testid="ch7-halogen-theory-panel"
      className="px-4 pb-5 pt-4 space-y-4 text-[15px]"
    >
      {/* Tiêu đề Chặng 1 + Bộ chuyển 2 nhánh */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div>
          <div className="text-[13px] font-extrabold uppercase tracking-wider text-[#C93C1B]">
            Chặng 1 · Lý thuyết &amp; Minh họa trực quan · Hóa học 10 KNTT (Chương 7)
          </div>
          <div className="text-base font-black text-[#1B263B]" data-testid="ch7-step-title">
            {branch === 'A'
              ? 'Nhánh A — Đơn chất Halogen (F₂ → Cl₂ → Br₂ → I₂) & Điều chế Cl₂'
              : 'Nhánh B — Hydrogen Halide (HX) & Nhận biết · Tính khử Muối Halide (X⁻)'}
          </div>
        </div>
        {onGoStage && (
          <button
            type="button"
            data-testid="ch7-goto-steps-btn"
            onClick={() => {
              playSound('click', soundEnabled);
              onGoStage('halogen_steps');
            }}
            className="min-h-[44px] px-4 py-2 rounded-xl text-[14px] font-bold bg-[#1B263B] text-white hover:bg-[#273856] cursor-pointer transition"
          >
            Sang Chặng 2: Quy trình giải →
          </button>
        )}
      </div>

      {/* Thanh chọn 2 nhánh */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2" data-testid="ch7-branch-bar">
        <button
          type="button"
          data-testid="ch7-branch-a"
          onClick={() => switchBranch('A')}
          className={`min-h-[44px] px-4 py-2.5 rounded-xl border-2 text-left transition cursor-pointer flex items-center gap-2.5 ${
            branch === 'A'
              ? 'bg-[#1B263B] text-white border-[#1B263B] shadow-xs'
              : 'bg-slate-50 text-[#1B263B] border-slate-200 hover:border-[#1B263B]'
          }`}
        >
          <span
            className={`w-7 h-7 rounded-lg text-[13px] font-black flex items-center justify-center shrink-0 ${
              branch === 'A' ? 'bg-white text-[#1B263B]' : 'bg-[#1B263B] text-amber-300'
            }`}
          >
            A
          </span>
          <div className="min-w-0">
            <div className="text-[15px] font-extrabold leading-tight">Nhánh A · Đơn chất Halogen (F₂ → I₂)</div>
            <div className={`text-[13px] ${branch === 'A' ? 'text-slate-200' : 'text-[#475569]'}`}>
              Màu sắc 20 °C · Tính oxi hóa · Hexane · Điều chế Cl₂
            </div>
          </div>
        </button>

        <button
          type="button"
          data-testid="ch7-branch-b"
          onClick={() => switchBranch('B')}
          className={`min-h-[44px] px-4 py-2.5 rounded-xl border-2 text-left transition cursor-pointer flex items-center gap-2.5 ${
            branch === 'B'
              ? 'bg-[#1B263B] text-white border-[#1B263B] shadow-xs'
              : 'bg-slate-50 text-[#1B263B] border-slate-200 hover:border-[#1B263B]'
          }`}
        >
          <span
            className={`w-7 h-7 rounded-lg text-[13px] font-black flex items-center justify-center shrink-0 ${
              branch === 'B' ? 'bg-white text-[#1B263B]' : 'bg-[#1B263B] text-amber-300'
            }`}
          >
            B
          </span>
          <div className="min-w-0">
            <div className="text-[15px] font-extrabold leading-tight">Nhánh B · Hydrogen Halide (HX) &amp; Muối Halide (X⁻)</div>
            <div className={`text-[13px] ${branch === 'B' ? 'text-slate-200' : 'text-[#475569]'}`}>
              t° sôi HF · Tính acid · Ăn mòn SiO₂ · AgNO₃ · H₂SO₄ đặc
            </div>
          </div>
        </button>
      </div>

      {/* ==================== NHÁNH A: ĐƠN CHẤT HALOGEN ==================== */}
      {branch === 'A' && (
        <div data-testid="ch7-branch-a-panel" className="space-y-4">
          {/* 1. Thẻ tương tác 4 đơn chất ở 20 °C */}
          <div className="bg-slate-50/80 rounded-2xl border border-slate-200 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-[15px] font-black text-[#1B263B]">
                1. Màu sắc, trạng thái ở 20 °C &amp; Hồ sơ tính oxi hóa (bấm từng thẻ để đối chiếu):
              </div>
              <span className="text-[13px] font-bold px-2.5 py-1 rounded-lg bg-orange-50 text-[#C93C1B] border border-orange-200">
                Tính oxi hóa giảm: F₂ &gt; Cl₂ &gt; Br₂ &gt; I₂
              </span>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
              {HALOGEN_ELEMENTS.map((h) => {
                const isSel = h.id === activeHal.id;
                return (
                  <button
                    key={h.id}
                    type="button"
                    data-testid={`ch7-hal-card-${h.id}`}
                    onClick={() => {
                      setSelectedHalogenId(h.id);
                      playSound('click', soundEnabled);
                    }}
                    className={`rounded-xl border p-3 text-left transition cursor-pointer space-y-1 ${h.cls} ${
                      isSel ? h.activeRing : 'hover:shadow-xs opacity-90 hover:opacity-100'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-base font-black font-mono">{h.formula}</span>
                      <span className="font-mono font-bold text-[13px] px-2 py-0.5 rounded bg-white/85">t°s {h.bp}</span>
                    </div>
                    <div className="font-bold text-[14px]">{h.state20}</div>
                    <div className="text-[13px] opacity-85">
                      {h.name} (Z = {h.z}) · t°nc {h.mp}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Khung chi tiết tính chất hóa học của đơn chất đang chọn */}
            <div
              data-testid="ch7-hal-detail-box"
              className="bg-white rounded-xl border border-slate-200 p-3.5 space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
                <div className="text-[15px] font-black text-[#1B263B]">
                  Hồ sơ phản ứng của <span className="text-[#C93C1B] font-mono">{activeHal.formula}</span> ({activeHal.name})
                </div>
                <div className="flex flex-wrap gap-1.5 text-[13px] font-bold">
                  <span className="px-2.5 py-0.5 rounded-lg bg-slate-100 text-[#1B263B]">χ = {activeHal.chi}</span>
                  <span className="px-2.5 py-0.5 rounded-lg bg-[#FFFBEB] text-[#92400E] border border-amber-200">
                    Số oxi hóa: {activeHal.oxStates}
                  </span>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-[15px] text-[#1B263B] leading-relaxed">
                <div className="rounded-lg bg-slate-50 border border-slate-100 p-2.5">
                  <div className="font-extrabold text-[#1B263B] mb-0.5">• Tác dụng với H₂:</div>
                  <div>{activeHal.withH2}</div>
                </div>
                <div className="rounded-lg bg-slate-50 border border-slate-100 p-2.5">
                  <div className="font-extrabold text-[#1B263B] mb-0.5">• Tác dụng với kim loại (Fe):</div>
                  <div>{activeHal.withMetal}</div>
                </div>
                <div className="rounded-lg bg-slate-50 border border-slate-100 p-2.5">
                  <div className="font-extrabold text-[#1B263B] mb-0.5">• Tác dụng với H₂O:</div>
                  <div>{activeHal.withWater}</div>
                </div>
                <div className="rounded-lg bg-slate-50 border border-slate-100 p-2.5">
                  <div className="font-extrabold text-[#1B263B] mb-0.5">• Tác dụng với dd kiềm (NaOH / KOH):</div>
                  <div>{activeHal.withAlkali}</div>
                </div>
              </div>
              <div className="rounded-lg bg-[#FFFBEB] border border-amber-200 px-3 py-2 text-[15px] text-[#92400E]">
                <b>• Phản ứng đẩy muối halide:</b> {activeHal.displacement}
              </div>
            </div>

            <div className="rounded-xl bg-[#1B263B] text-white px-4 py-2.5 text-center text-[15px] font-semibold leading-relaxed">
              Từ F₂ → I₂: Khối lượng &amp; kích thước phân tử tăng → <b>tương tác van der Waals tăng</b> → t°nc, t°s tăng dần (Khí → Lỏng → Rắn).
            </div>
          </div>

          {/* 2. Tách lớp dung môi Hexane & Quặng tự nhiên */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-start">
            <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-4 space-y-2.5">
              <div className="text-[15px] font-black text-[#1B263B]">
                2. Tách lớp trong dung môi hữu cơ (Hexane nhẹ hơn nước nên nổi ở lớp trên):
              </div>

              {isNarrow ? (
                /* Bố cục dọc riêng cho màn hẹp (390px) đảm bảo chữ SVG >= 13px */
                <svg
                  viewBox="0 0 330 330"
                  className="w-full h-auto"
                  role="img"
                  aria-label="2 ống nghiệm thủy tinh tách lớp bromine và iodine trong hexane"
                  data-testid="ch7-hexane-diagram-svg"
                >
                  <defs>
                    <clipPath id="ch7-clip-m1">
                      <path d="M 38 42 L 38 128 A 22 22 0 0 0 82 128 L 82 42 Z" />
                    </clipPath>
                    <clipPath id="ch7-clip-m2">
                      <path d="M 38 206 L 38 292 A 22 22 0 0 0 82 292 L 82 206 Z" />
                    </clipPath>
                  </defs>

                  {/* Ống 1: NaBr + Cl2 + Hexane */}
                  <text x="165" y="23" textAnchor="middle" fontSize="15.5" fontWeight="900" fill="#1B263B">
                    Ống 1: NaBr + Cl₂ + Hexane
                  </text>
                  <g clipPath="url(#ch7-clip-m1)">
                    <path d="M 36 68 Q 60 74 84 68 L 84 104 L 36 104 Z" fill="#EA580C" opacity="0.92" />
                    <rect x="36" y="104" width="48" height="48" fill="#EEF6FB" opacity="0.9" />
                    <line x1="36" y1="104" x2="84" y2="104" stroke="#9A3412" strokeWidth="1.5" strokeDasharray="3 2" />
                  </g>
                  <path d="M 32 40 Q 36 40 38 45 L 38 128 A 22 22 0 0 0 82 128 L 82 45 Q 84 40 88 40" fill="none" stroke="#475569" strokeWidth="2.3" strokeLinecap="round" />
                  <ellipse cx="60" cy="40" rx="28" ry="3.5" fill="#F8FAFC" stroke="#475569" strokeWidth="1.6" />
                  <line x1="84" y1="86" x2="100" y2="86" stroke="#C2410C" strokeWidth="1.6" />
                  <text x="105" y="81" fontSize="15.5" fontWeight="800" fill="#C2410C">Lớp trên (Hexane)</text>
                  <text x="105" y="101" fontSize="15.5" fontWeight="700" fill="#EA580C">Da cam / nâu đỏ (Br₂)</text>
                  <line x1="84" y1="128" x2="100" y2="128" stroke="#475569" strokeWidth="1.4" />
                  <text x="105" y="133" fontSize="15.5" fontWeight="700" fill="#475569">Lớp dưới: Nước nhạt</text>

                  <line x1="16" y1="166" x2="314" y2="166" stroke="#E2E8F0" strokeWidth="1.5" />

                  {/* Ống 2: NaI + Cl2 + Hexane */}
                  <text x="165" y="189" textAnchor="middle" fontSize="15.5" fontWeight="900" fill="#1B263B">
                    Ống 2: NaI + Cl₂ + Hexane
                  </text>
                  <g clipPath="url(#ch7-clip-m2)">
                    <path d="M 36 232 Q 60 238 84 232 L 84 268 L 36 268 Z" fill="#9333EA" opacity="0.92" />
                    <rect x="36" y="268" width="48" height="48" fill="#EEF6FB" opacity="0.9" />
                    <line x1="36" y1="268" x2="84" y2="268" stroke="#6B21A8" strokeWidth="1.5" strokeDasharray="3 2" />
                  </g>
                  <path d="M 32 204 Q 36 204 38 209 L 38 292 A 22 22 0 0 0 82 292 L 82 209 Q 84 204 88 204" fill="none" stroke="#475569" strokeWidth="2.3" strokeLinecap="round" />
                  <ellipse cx="60" cy="204" rx="28" ry="3.5" fill="#F8FAFC" stroke="#475569" strokeWidth="1.6" />
                  <line x1="84" y1="250" x2="100" y2="250" stroke="#7E22CE" strokeWidth="1.6" />
                  <text x="105" y="245" fontSize="15.5" fontWeight="800" fill="#7E22CE">Lớp trên (Hexane)</text>
                  <text x="105" y="265" fontSize="15.5" fontWeight="700" fill="#9333EA">Tím (I₂)</text>
                  <line x1="84" y1="292" x2="100" y2="292" stroke="#475569" strokeWidth="1.4" />
                  <text x="105" y="297" fontSize="15.5" fontWeight="700" fill="#475569">Lớp dưới: Nước nhạt</text>
                </svg>
              ) : (
                <svg
                  viewBox="0 0 460 198"
                  className="w-full h-auto"
                  role="img"
                  aria-label="2 ống nghiệm thủy tinh tách lớp bromine và iodine trong hexane"
                  data-testid="ch7-hexane-diagram-svg"
                >
                  <defs>
                    <linearGradient id="ch7-glass-s1" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.7" />
                      <stop offset="25%" stopColor="#FFFFFF" stopOpacity="0.1" />
                      <stop offset="100%" stopColor="#CBD5E1" stopOpacity="0.22" />
                    </linearGradient>
                    <clipPath id="ch7-clip-t1">
                      <path d="M 60 36 L 60 132 A 22 22 0 0 0 104 132 L 104 36 Z" />
                    </clipPath>
                    <clipPath id="ch7-clip-t2">
                      <path d="M 288 36 L 288 132 A 22 22 0 0 0 332 132 L 332 36 Z" />
                    </clipPath>
                  </defs>

                  <text x="108" y="20" textAnchor="middle" fontSize="13" fontWeight="800" fill="#1B263B">
                    Ống 1: NaBr + Cl₂ + Hexane
                  </text>
                  <g clipPath="url(#ch7-clip-t1)">
                    <path d="M 58 66 Q 82 72 106 66 L 106 106 L 58 106 Z" fill="#EA580C" opacity="0.92" />
                    <rect x="58" y="106" width="48" height="52" fill="#EEF6FB" opacity="0.9" />
                    <line x1="58" y1="106" x2="106" y2="106" stroke="#9A3412" strokeWidth="1.3" strokeDasharray="3 2" />
                  </g>
                  <path d="M 54 34 Q 58 34 60 39 L 60 132 A 22 22 0 0 0 104 132 L 104 39 Q 106 34 110 34" fill="url(#ch7-glass-s1)" stroke="#475569" strokeWidth="2.3" strokeLinecap="round" />
                  <ellipse cx="82" cy="34" rx="28" ry="3.5" fill="#F8FAFC" stroke="#475569" strokeWidth="1.6" />
                  <line x1="66" y1="44" x2="66" y2="128" stroke="#FFFFFF" strokeWidth="3" opacity="0.65" strokeLinecap="round" />
                  <line x1="106" y1="84" x2="124" y2="84" stroke="#C2410C" strokeWidth="1.6" />
                  <text x="128" y="80" fontSize="12.5" fontWeight="800" fill="#C2410C">Lớp trên (Hexane)</text>
                  <text x="128" y="96" fontSize="12.5" fontWeight="700" fill="#EA580C">Da cam đậm (Br₂)</text>
                  <line x1="106" y1="128" x2="124" y2="128" stroke="#475569" strokeWidth="1.4" />
                  <text x="128" y="132" fontSize="12.5" fontWeight="700" fill="#475569">Lớp dưới: Nước</text>

                  <text x="336" y="20" textAnchor="middle" fontSize="13" fontWeight="800" fill="#1B263B">
                    Ống 2: NaI + Cl₂ + Hexane
                  </text>
                  <g clipPath="url(#ch7-clip-t2)">
                    <path d="M 286 66 Q 310 72 334 66 L 334 106 L 286 106 Z" fill="#9333EA" opacity="0.92" />
                    <rect x="286" y="106" width="48" height="52" fill="#EEF6FB" opacity="0.9" />
                    <line x1="286" y1="106" x2="334" y2="106" stroke="#6B21A8" strokeWidth="1.3" strokeDasharray="3 2" />
                  </g>
                  <path d="M 282 34 Q 286 34 288 39 L 288 132 A 22 22 0 0 0 332 132 L 332 39 Q 334 34 338 34" fill="url(#ch7-glass-s1)" stroke="#475569" strokeWidth="2.3" strokeLinecap="round" />
                  <ellipse cx="310" cy="34" rx="28" ry="3.5" fill="#F8FAFC" stroke="#475569" strokeWidth="1.6" />
                  <line x1="294" y1="44" x2="294" y2="128" stroke="#FFFFFF" strokeWidth="3" opacity="0.65" strokeLinecap="round" />
                  <line x1="334" y1="84" x2="350" y2="84" stroke="#7E22CE" strokeWidth="1.6" />
                  <text x="354" y="80" fontSize="12.5" fontWeight="800" fill="#7E22CE">Lớp trên (Hexane)</text>
                  <text x="354" y="96" fontSize="12.5" fontWeight="700" fill="#9333EA">Tím (I₂)</text>
                  <line x1="334" y1="128" x2="350" y2="128" stroke="#475569" strokeWidth="1.4" />
                  <text x="354" y="132" fontSize="12.5" fontWeight="700" fill="#475569">Lớp dưới: Nước</text>

                  <rect x="40" y="166" width="380" height="8" rx="4" fill="#CBD5E1" />
                </svg>
              )}

              <div className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-[15px] text-[#1B263B] leading-relaxed">
                Br₂ và I₂ không phân cực nên tan tốt trong lớp hexane nổi phía trên (nhẹ hơn nước), còn lớp nước phía dưới gần như không màu.
              </div>
            </div>

            <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-4 space-y-2.5">
              <div className="text-[15px] font-black text-[#1B263B]">Quặng &amp; nguồn tự nhiên quan trọng:</div>
              <div className="space-y-2 text-[15px] text-[#1B263B]">
                <div className="flex justify-between gap-2 bg-slate-50 rounded-lg px-3 py-2 border border-slate-100">
                  <span className="font-bold">Fluorite</span>
                  <span className="font-mono font-bold text-[#047857]">CaF₂</span>
                </div>
                <div className="flex justify-between gap-2 bg-slate-50 rounded-lg px-3 py-2 border border-slate-100">
                  <span className="font-bold">Cryolite</span>
                  <span className="font-mono font-bold text-[#047857]">Na₃AlF₆</span>
                </div>
                <div className="flex justify-between gap-2 bg-slate-50 rounded-lg px-3 py-2 border border-slate-100">
                  <span className="font-bold">Halite (muối mỏ)</span>
                  <span className="font-mono font-bold text-[#047857]">NaCl</span>
                </div>
                <div className="flex justify-between gap-2 bg-slate-50 rounded-lg px-3 py-2 border border-slate-100">
                  <span className="font-bold">Sylvinite</span>
                  <span className="font-mono font-bold text-[#047857]">NaCl·KCl</span>
                </div>
                <div className="flex justify-between gap-2 bg-slate-50 rounded-lg px-3 py-2 border border-slate-100">
                  <span className="font-bold">Rong biển / muối mỏ</span>
                  <span className="font-mono font-bold text-purple-700">Ion I⁻</span>
                </div>
              </div>
            </div>
          </div>

          {/* 3. Bộ dụng cụ điều chế Cl2 khô (PTN) & Công nghiệp */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3" data-testid="ch7-cl2-prep-section">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-[15px] font-black text-[#1B263B]">
                3. Điều chế khí Cl₂ khô trong Phòng thí nghiệm &amp; Công nghiệp:
              </div>
              <span className="text-[13px] sm:text-sm font-bold text-[#1B263B] bg-slate-100 px-2.5 py-1 rounded-lg inline-flex items-center flex-wrap">
                <span>MnO₂ + 4HCl (đặc)</span>
                <span className="inline-flex flex-col items-center leading-none mx-1.5" aria-label="đun nóng tạo thành">
                  <span className="text-[11px] font-extrabold text-[#C93C1B]">t°</span>
                  <span className="-mt-1 text-base leading-none">→</span>
                </span>
                <span>MnCl₂ + Cl₂↑ + 2H₂O</span>
              </span>
            </div>

            {isNarrow ? (
              /* Màn hẹp 390px: lắp chuẩn đúng kỹ thuật (phễu nhỏ HCl, ống sục sâu vào dd, ống ra trên mặt dd, ống thu gần đáy) + đánh số 1–4 */
              <div className="space-y-3">
                <svg
                  viewBox="0 0 340 206"
                  className="w-full h-auto bg-slate-50/70 rounded-xl border border-slate-200"
                  role="img"
                  aria-label="Sơ đồ 4 bình điều chế khí Cl2 khô đánh số từ 1 đến 4: bình cầu có phễu nhỏ HCl đặc, bình dd NaCl bão hòa, bình H2SO4 đặc, bình thu Cl2 đặt ngửa"
                  data-testid="ch7-cl2-prep-svg"
                >
                  <line x1="10" y1="168" x2="330" y2="168" stroke="#94A3B8" strokeWidth="2" />

                  {/* (1) Bình cầu MnO2 + phễu nhỏ giọt HCl đặc + đèn cồn */}
                  <path d="M 32 14 L 54 14 L 47 38 L 47 54 L 39 54 L 39 38 Z" fill="#F8FAFC" stroke="#475569" strokeWidth="1.6" />
                  <path d="M 35 22 L 51 22 L 47 36 L 39 36 Z" fill="#EEF6FB" />
                  <line x1="36" y1="44" x2="50" y2="44" stroke="#C93C1B" strokeWidth="2.4" strokeLinecap="round" />
                  <text x="60" y="26" fontSize="13" fontWeight="800" fill="#1D4ED8">HCl đặc</text>
                  <rect x="34" y="54" width="22" height="10" rx="2" fill="#475569" />
                  <path d="M 36 64 L 36 78 A 24 24 0 1 0 54 78 L 54 64 Z" fill="#ECFCCB" stroke="#475569" strokeWidth="2" />
                  <path d="M 24 114 Q 45 106 66 114 A 24 24 0 0 1 24 114 Z" fill="#1E293B" />
                  {/* Giá đỡ & đèn cồn */}
                  <line x1="22" y1="130" x2="68" y2="130" stroke="#334155" strokeWidth="2" />
                  <line x1="26" y1="130" x2="22" y2="168" stroke="#334155" strokeWidth="1.8" />
                  <line x1="64" y1="130" x2="68" y2="168" stroke="#334155" strokeWidth="1.8" />
                  <path d="M 35 168 L 38 153 L 52 153 L 55 168 Z" fill="#E2E8F0" stroke="#475569" strokeWidth="1.4" />
                  <path d="M 45 133 Q 51 143 45 152 Q 39 143 45 133 Z" fill="#F59E0B" />

                  {/* (2) Bình dd NaCl bão hòa (không màu) */}
                  <rect x="104" y="76" width="52" height="90" rx="9" fill="#FFFFFF" stroke="#475569" strokeWidth="2" />
                  <path d="M 106 114 Q 130 118 154 114 L 154 156 Q 154 164 146 164 L 114 164 Q 106 164 106 156 Z" fill="#EEF6FB" />
                  <rect x="112" y="67" width="36" height="10" rx="2.5" fill="#475569" />

                  {/* (3) Bình H2SO4 đặc (không màu) */}
                  <rect x="188" y="76" width="52" height="90" rx="9" fill="#FFFFFF" stroke="#475569" strokeWidth="2" />
                  <path d="M 190 114 Q 214 118 238 114 L 238 156 Q 238 164 230 164 L 198 164 Q 190 164 190 156 Z" fill="#EEF6FB" />
                  <rect x="196" y="67" width="36" height="10" rx="2.5" fill="#475569" />

                  {/* (4) Bình thu Cl2 đặt ngửa miệng + bông tẩm NaOH */}
                  <path d="M 284 74 L 284 96 L 266 158 Q 265 166 274 166 L 316 166 Q 325 166 324 158 L 306 96 L 306 74 Z" fill="#D9F99D" stroke="#475569" strokeWidth="2" strokeLinejoin="round" />
                  <g fill="#F1F5F9" stroke="#64748B" strokeWidth="1.2">
                    <circle cx="288" cy="74" r="6" />
                    <circle cx="295" cy="71" r="7" />
                    <circle cx="302" cy="74" r="6" />
                  </g>

                  {/* Ống dẫn nối chính xác: (1) -> cắm sâu vào dd (2); trên mặt dd (2) -> cắm sâu vào dd (3); trên mặt dd (3) -> gần đáy (4) */}
                  <path d="M 50 54 L 50 42 L 120 42 L 120 156" fill="none" stroke="#334155" strokeWidth="2.4" strokeLinejoin="round" />
                  <circle cx="120" cy="150" r="2.6" fill="#FFFFFF" stroke="#0284C7" strokeWidth="1.1" />
                  <circle cx="124" cy="138" r="2.8" fill="#FFFFFF" stroke="#0284C7" strokeWidth="1.1" />

                  <path d="M 140 96 L 140 42 L 204 42 L 204 156" fill="none" stroke="#334155" strokeWidth="2.4" strokeLinejoin="round" />
                  <circle cx="204" cy="150" r="2.6" fill="#FFFFFF" stroke="#0284C7" strokeWidth="1.1" />
                  <circle cx="208" cy="138" r="2.8" fill="#FFFFFF" stroke="#0284C7" strokeWidth="1.1" />

                  <path d="M 224 96 L 224 42 L 287 42 L 287 156" fill="none" stroke="#334155" strokeWidth="2.4" strokeLinejoin="round" />
                  <text x="307" y="150" textAnchor="middle" fontSize="14" fontWeight="900" fill="#365314">Cl₂</text>

                  {/* Số thứ tự 1 - 2 - 3 - 4 thống nhất đặt dưới chân từng bình */}
                  <circle cx="45" cy="188" r="13" fill="#1B263B" />
                  <text x="45" y="193" textAnchor="middle" fontSize="15" fontWeight="900" fill="#FFFFFF">1</text>

                  <circle cx="130" cy="188" r="13" fill="#1D4ED8" />
                  <text x="130" y="193" textAnchor="middle" fontSize="15" fontWeight="900" fill="#FFFFFF">2</text>

                  <circle cx="214" cy="188" r="13" fill="#475569" />
                  <text x="214" y="193" textAnchor="middle" fontSize="15" fontWeight="900" fill="#FFFFFF">3</text>

                  <circle cx="295" cy="188" r="13" fill="#047857" />
                  <text x="295" y="193" textAnchor="middle" fontSize="15" fontWeight="900" fill="#FFFFFF">4</text>
                </svg>

                <ol className="space-y-1.5 text-[14px] text-[#1B263B]" data-testid="ch7-cl2-prep-legend">
                  {CL2_PREP_STEPS.map((st) => (
                    <li key={st.num} className="flex items-start gap-2 rounded-xl bg-slate-50 border border-slate-200 px-3 py-2">
                      <span className="w-6 h-6 rounded-full bg-[#1B263B] text-white text-[13px] font-black flex items-center justify-center shrink-0 mt-0.5">
                        {st.num}
                      </span>
                      <div>
                        <b>{st.title}:</b> {st.desc}
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            ) : (
              <svg
                viewBox="0 0 748 236"
                className="w-full h-auto"
                role="img"
                aria-label="Bộ dụng cụ thí nghiệm điều chế khí Cl2 khô gồm bình 1 bình cầu MnO2 + phễu nhỏ giọt HCl đặc + đèn cồn, bình 2 dd NaCl bão hòa, bình 3 H2SO4 đặc và bình 4 bình tam giác thu khí có bông tẩm NaOH"
                data-testid="ch7-cl2-prep-svg"
              >
                <defs>
                  <linearGradient id="cl2-gas-grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#D9F99D" stopOpacity="0.25" />
                    <stop offset="100%" stopColor="#A3E635" stopOpacity="0.6" />
                  </linearGradient>
                  <linearGradient id="lab-glass-g" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.6" />
                    <stop offset="30%" stopColor="#FFFFFF" stopOpacity="0.08" />
                    <stop offset="100%" stopColor="#CBD5E1" stopOpacity="0.2" />
                  </linearGradient>
                </defs>

                <line x1="16" y1="186" x2="732" y2="186" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" />

                {/* 1. Bình cầu + phễu HCl đặc + đèn cồn */}
                <path d="M 62 12 L 94 12 L 84 44 L 84 62 L 72 62 L 72 44 Z" fill="#F8FAFC" stroke="#475569" strokeWidth="1.8" />
                <path d="M 66 22 L 90 22 L 84 42 L 72 42 Z" fill="#EEF6FB" opacity="0.95" />
                <line x1="68" y1="50" x2="88" y2="50" stroke="#C93C1B" strokeWidth="3" strokeLinecap="round" />
                <text x="110" y="26" fontSize="13" fontWeight="800" fill="#1D4ED8">HCl đặc</text>
                <line x1="94" y1="24" x2="105" y2="24" stroke="#1D4ED8" strokeWidth="1.3" />

                <rect x="68" y="60" width="28" height="12" rx="2" fill="#475569" />
                <path d="M 70 72 L 70 90 A 34 34 0 1 0 94 90 L 94 72 Z" fill="url(#cl2-gas-grad)" stroke="#475569" strokeWidth="2.2" />
                <path d="M 52 134 Q 82 124 112 134 A 34 34 0 0 1 52 134 Z" fill="#1E293B" />
                <line x1="50" y1="150" x2="114" y2="150" stroke="#334155" strokeWidth="2.5" />
                <line x1="56" y1="150" x2="50" y2="186" stroke="#334155" strokeWidth="2" />
                <line x1="108" y1="150" x2="114" y2="186" stroke="#334155" strokeWidth="2" />
                <path d="M 68 186 L 72 168 L 92 168 L 96 186 Z" fill="#E2E8F0" stroke="#475569" strokeWidth="1.6" />
                <path d="M 82 150 Q 90 160 82 168 Q 74 160 82 150 Z" fill="#F59E0B" />
                <path d="M 82 156 Q 86 162 82 167 Q 78 162 82 156 Z" fill="#38BDF8" />
                <text x="82" y="206" textAnchor="middle" fontSize="13" fontWeight="900" fill="#1B263B">1. Bình cầu (MnO₂)</text>
                <text x="82" y="224" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#C93C1B">Đun nhẹ · sinh Cl₂</text>

                {/* 2. Bình dd NaCl bão hòa (không màu) — ống vào cắm sâu gần đáy, bọt khí nổi lên từ miệng ống */}
                <rect x="212" y="72" width="76" height="114" rx="14" fill="url(#lab-glass-g)" stroke="#475569" strokeWidth="2.2" />
                <path d="M 214 120 Q 250 125 286 120 L 286 172 Q 286 184 274 184 L 226 184 Q 214 184 214 172 Z" fill="#EEF6FB" opacity="0.95" />
                <rect x="224" y="62" width="52" height="12" rx="3" fill="#475569" />
                <path d="M 88 60 L 88 46 L 234 46 L 234 174" fill="none" stroke="#334155" strokeWidth="2.8" strokeLinejoin="round" />
                <circle cx="234" cy="166" r="3" fill="#FFFFFF" stroke="#0284C7" strokeWidth="1.2" />
                <circle cx="239" cy="153" r="3.4" fill="#FFFFFF" stroke="#0284C7" strokeWidth="1.2" />
                <circle cx="231" cy="139" r="3" fill="#FFFFFF" stroke="#0284C7" strokeWidth="1.2" />
                <circle cx="237" cy="128" r="2.6" fill="#FFFFFF" stroke="#0284C7" strokeWidth="1.2" />
                <text x="250" y="206" textAnchor="middle" fontSize="13" fontWeight="900" fill="#1D4ED8">2. dd NaCl bão hòa</text>
                <text x="250" y="224" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#475569">Giữ khí HCl bay sang</text>

                {/* 3. Bình H2SO4 đặc (không màu) — ống vào cắm sâu gần đáy, ống ra trên mặt dung dịch */}
                <rect x="388" y="72" width="76" height="114" rx="14" fill="url(#lab-glass-g)" stroke="#475569" strokeWidth="2.2" />
                <path d="M 390 120 Q 426 125 462 120 L 462 172 Q 462 184 450 184 L 402 184 Q 390 184 390 172 Z" fill="#EEF6FB" opacity="0.95" />
                <rect x="400" y="62" width="52" height="12" rx="3" fill="#475569" />
                <path d="M 264 96 L 264 46 L 410 46 L 410 174" fill="none" stroke="#334155" strokeWidth="2.8" strokeLinejoin="round" />
                <circle cx="410" cy="166" r="3" fill="#FFFFFF" stroke="#0284C7" strokeWidth="1.2" />
                <circle cx="415" cy="153" r="3.2" fill="#FFFFFF" stroke="#0284C7" strokeWidth="1.2" />
                <circle cx="407" cy="139" r="2.8" fill="#FFFFFF" stroke="#0284C7" strokeWidth="1.2" />
                <text x="426" y="206" textAnchor="middle" fontSize="13" fontWeight="900" fill="#1B263B">3. H₂SO₄ đặc</text>
                <text x="426" y="224" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#475569">Hút sạch hơi nước</text>

                {/* 4. Bình tam giác thu khí đặt ngửa + bông tẩm NaOH — chữ Cl₂ khô dời sang ngoài/cạnh ống, không bị ống đè */}
                <path d="M 576 74 L 576 100 L 548 174 Q 546 184 556 184 L 632 184 Q 642 184 640 174 L 612 100 L 612 74 Z" fill="url(#cl2-gas-grad)" stroke="#475569" strokeWidth="2.2" strokeLinejoin="round" />
                <path d="M 440 96 L 440 46 L 584 46 L 584 170" fill="none" stroke="#334155" strokeWidth="2.8" strokeLinejoin="round" />
                <g fill="#F1F5F9" stroke="#64748B" strokeWidth="1.3">
                  <circle cx="584" cy="74" r="8" />
                  <circle cx="594" cy="71" r="9" />
                  <circle cx="604" cy="74" r="8" />
                </g>
                <text x="646" y="68" fontSize="13" fontWeight="800" fill="#047857">Bông tẩm</text>
                <text x="646" y="85" fontSize="13" fontWeight="800" fill="#047857">dd NaOH</text>
                <line x1="612" y1="74" x2="640" y2="74" stroke="#047857" strokeWidth="1.4" />
                <line x1="628" y1="150" x2="646" y2="150" stroke="#365314" strokeWidth="1.4" />
                <text x="652" y="155" textAnchor="start" fontSize="13.5" fontWeight="900" fill="#365314">Cl₂ khô</text>
                <text x="594" y="206" textAnchor="middle" fontSize="13" fontWeight="900" fill="#047857">4. Bình thu ngửa miệng</text>
                <text x="594" y="224" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#475569">Cl₂ nặng hơn không khí</text>
              </svg>
            )}

            <div className="rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2 text-[15px] text-[#1B263B] leading-relaxed">
              <b>Thứ tự bắt buộc trong PTN:</b> Bình 1 chứa <b>MnO₂ + HCl đặc</b> (đun nhẹ sinh Cl₂) → Bình 2 chứa <b>dd NaCl bão hòa</b> (giữ khí HCl bay sang) → Bình 3 chứa <b>H₂SO₄ đặc</b> (hút sạch hơi nước) → Bình 4 là <b>bình thu đặt ngửa miệng</b> (M = 71 &gt; 29) kèm <b>bông tẩm dd NaOH</b> ngăn khí Cl₂ độc thoát ra.
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[15px]">
              <div className="rounded-xl bg-[#EFF6FF] border border-blue-200 px-3.5 py-2.5 leading-relaxed text-[#1B263B]">
                <b>Công nghiệp — Điện phân dd NaCl CÓ màng ngăn:</b>{' '}
                <span className="font-bold">2NaCl + 2H₂O → 2NaOH + Cl₂↑ + H₂↑</span> (thu riêng Cl₂ và NaOH).
              </div>
              <div className="rounded-xl bg-[#FFFBEB] border border-amber-200 px-3.5 py-2.5 leading-relaxed text-[#92400E]">
                <b>Công nghiệp — Điện phân dd NaCl KHÔNG màng ngăn:</b> Cl₂ sinh ra tác dụng ngay với NaOH tạo <b>Nước Javel</b> (<span className="font-bold">NaCl + NaClO</span>) + H₂↑.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== NHÁNH B: HYDROGEN HALIDE (HX) & MUỐI HALIDE (X⁻) ==================== */}
      {branch === 'B' && (
        <div data-testid="ch7-branch-b-panel" className="space-y-4">
          {/* 1. Nhiệt độ sôi bất thường của HF & Thang tính acid HX */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
            <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2.5">
              <div className="text-[15px] font-black text-[#1B263B]">
                1. Nhiệt độ sôi bất thường của HF &amp; Xu hướng dãy HX:
              </div>
              {/* Biểu đồ t° sôi HX: dời nhãn thoáng, không đè vạch 0 °C, chữ >= 13px */}
              <svg
                viewBox="0 0 360 238"
                className="w-full h-auto"
                role="img"
                aria-label="Biểu đồ nhiệt độ sôi HF, HCl, HBr, HI"
                data-testid="ch7-hx-bp-svg"
              >
                {/* Vạch 0 °C cách xa nhãn −35 °C */}
                <line x1="52" y1="86" x2="344" y2="86" stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="4 3" />
                <text x="46" y="90" textAnchor="end" fontSize="13" fontWeight="700" fill="#475569">0 °C</text>

                {/* Trục tọa độ */}
                <line x1="52" y1="22" x2="52" y2="206" stroke="#1B263B" strokeWidth="2" />
                <line x1="52" y1="206" x2="346" y2="206" stroke="#1B263B" strokeWidth="2" />

                {/* Đường nối điểm nhiệt độ sôi */}
                <polyline
                  points="92,62 168,176 244,154 316,120"
                  fill="none"
                  stroke="#1B263B"
                  strokeWidth="2.6"
                  strokeLinejoin="round"
                />

                {[
                  { x: 92, y: 62, lbl: 'HF', val: '+19,5 °C', c: '#C93C1B', vx: 92, vy: 44, anchor: 'middle' },
                  { x: 168, y: 176, lbl: 'HCl', val: '−85 °C', c: '#1D4ED8', vx: 168, vy: 196, anchor: 'middle' },
                  { x: 244, y: 154, lbl: 'HBr', val: '−67 °C', c: '#1D4ED8', vx: 244, vy: 174, anchor: 'middle' },
                  { x: 316, y: 120, lbl: 'HI', val: '−35 °C', c: '#1D4ED8', vx: 316, vy: 106, anchor: 'middle' },
                ].map((pt) => (
                  <g key={pt.lbl}>
                    <circle cx={pt.x} cy={pt.y} r="6" fill={pt.c} stroke="#FFFFFF" strokeWidth="2" />
                    <text x={pt.vx} y={pt.vy} textAnchor={pt.anchor} fontSize="13" fontWeight="800" fill={pt.c}>
                      {pt.val}
                    </text>
                    <text x={pt.x} y="226" textAnchor="middle" fontSize="13.5" fontWeight="900" fill="#1B263B">
                      {pt.lbl}
                    </text>
                  </g>
                ))}

                {/* Ghi chú liên kết hydrogen thoáng ở góc trên phải */}
                <rect x="148" y="14" width="194" height="30" rx="8" fill="#FFFBEB" stroke="#F59E0B" strokeWidth="1.2" />
                <text x="245" y="34" textAnchor="middle" fontSize="13" fontWeight="800" fill="#92400E">
                  HF có liên kết hydrogen
                </text>
              </svg>
              <div className="rounded-xl bg-[#FFFBEB] border border-amber-200 px-3 py-2 text-[14px] font-semibold text-[#92400E]">
                HF cao bất thường vì có liên kết hydrogen. Từ HCl (−85 °C) đến HI (−35 °C) tăng dần theo tương tác van der Waals.
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3 flex flex-col justify-between">
              <div className="space-y-2.5">
                <div className="text-[15px] font-black text-[#1B263B]">
                  2. Chiều tăng tính acid (HF &lt; HCl &lt; HBr &lt; HI) theo năng lượng liên kết E<sub>b</sub>:
                </div>
                <div className="space-y-2.5" data-testid="ch7-theory-hx-eb-list">
                  {hxBondRows.map((row) => {
                    const pct = Math.round((row.eb / HX_BOND_ENERGIES.HF) * 100);
                    return (
                      <div key={row.hx} className="space-y-1">
                        <div className="flex justify-between text-[15px] font-bold">
                          <span className="text-[#1B263B]">{row.hx}</span>
                          <span className="font-mono text-[#475569]">E<sub>b</sub> = {row.eb} kJ/mol</span>
                        </div>
                        <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
                          <div className={`h-full rounded-full ${row.cls}`} style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="text-[15px] font-bold text-[#C93C1B]">
                  Bán kính X tăng ⇒ độ dài H–X tăng, E<sub>b</sub> giảm ⇒ dễ tách H⁺ hơn ⇒ tính acid tăng dần!
                </div>
              </div>

              <div className="rounded-xl bg-[#FFFBEB] border border-amber-300 p-3 text-[15px] text-[#92400E] leading-relaxed">
                <b>Phản ứng đặc trưng ăn mòn thủy tinh của HF:</b>{' '}
                <span className="font-mono font-bold">SiO₂ + 4HF → SiF₄↑ + 2H₂O</span> ⇒ dùng khắc chữ trên thủy tinh và phải bảo quản dd HF trong <b>chai nhựa (PE/PTFE)</b>.
              </div>
            </div>
          </div>

          {/* 2. Nhận biết ion X⁻ bằng AgNO₃ & Tính khử muối halide với H₂SO₄ đặc */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
            {/* 4 ống AgNO3 + bảng tổng hợp */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
              <div className="text-[15px] font-black text-[#1B263B]">
                3. Nhận biết 4 ion Halide (X⁻) bằng dung dịch AgNO₃:
              </div>
              <svg
                viewBox={isNarrow ? '0 0 330 348' : '0 0 420 198'}
                className="w-full h-auto"
                role="img"
                aria-label="4 ống nghiệm thủy tinh nhỏ AgNO3 nhận biết NaF, NaCl, NaBr, NaI"
              >
                <defs>
                  <linearGradient id="ch7-glass-s4" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.68" />
                    <stop offset="28%" stopColor="#FFFFFF" stopOpacity="0.1" />
                    <stop offset="100%" stopColor="#CBD5E1" stopOpacity="0.22" />
                  </linearGradient>
                </defs>
                {[
                  { x: isNarrow ? 85 : 56, yOff: 0, lbl: 'NaF', desc: 'Không kết tủa', sub: '(AgF tan)', liq: '#EEF6FB', precip: null },
                  { x: isNarrow ? 245 : 158, yOff: 0, lbl: 'NaCl', desc: 'AgCl ↓', sub: 'Trắng sữa', liq: '#EEF6FB', precip: '#FFFFFF', pStroke: '#475569', darkBg: true },
                  { x: isNarrow ? 85 : 260, yOff: isNarrow ? 172 : 0, lbl: 'NaBr', desc: 'AgBr ↓', sub: 'Vàng nhạt', liq: '#EEF6FB', precip: '#FEF08A', pStroke: '#CA8A04' },
                  { x: isNarrow ? 245 : 362, yOff: isNarrow ? 172 : 0, lbl: 'NaI', desc: 'AgI ↓', sub: 'Vàng đậm', liq: '#EEF6FB', precip: '#EAB308', pStroke: '#A16207' },
                ].map((t, idx) => (
                  <g key={t.lbl} transform={`translate(0, ${t.yOff})`}>
                    <defs>
                      <clipPath id={`ag-clip-${idx}`}>
                        <path d={`M ${t.x - 19} 50 L ${t.x - 19} 118 A 19 19 0 0 0 ${t.x + 19} 118 L ${t.x + 19} 50 Z`} />
                      </clipPath>
                    </defs>
                    {t.darkBg && (
                      <rect x={t.x - 28} y="92" width="56" height="52" rx="10" fill="#334155" opacity="0.24" />
                    )}
                    <path d={`M ${t.x - 4} 22 L ${t.x + 4} 22 L ${t.x + 1.5} 36 L ${t.x - 1.5} 36 Z`} fill="#E2E8F0" stroke="#64748B" strokeWidth="1.2" />
                    <circle cx={t.x} cy="43" r="2.6" fill="#38BDF8" />
                    <text x={t.x} y="16" textAnchor="middle" fontSize="13.5" fontWeight="900" fill="#1B263B">{t.lbl}</text>

                    <g clipPath={`url(#ag-clip-${idx})`}>
                      <path d={`M ${t.x - 20} 80 Q ${t.x} 85 ${t.x + 20} 80 L ${t.x + 20} 142 L ${t.x - 20} 142 Z`} fill={t.liq} opacity="0.86" />
                      {t.precip && (
                        <>
                          <path
                            d={`M ${t.x - 19} 114 Q ${t.x} 108 ${t.x + 19} 114 L ${t.x + 19} 142 L ${t.x - 19} 142 Z`}
                            fill={t.precip}
                            stroke={t.pStroke}
                            strokeWidth="1.8"
                          />
                          <circle cx={t.x - 7} cy="122" r="2.2" fill={t.pStroke} opacity="0.45" />
                          <circle cx={t.x + 5} cy="125" r="2.4" fill={t.pStroke} opacity="0.45" />
                          <circle cx={t.x} cy="119" r="1.8" fill={t.pStroke} opacity="0.4" />
                        </>
                      )}
                    </g>

                    <path
                      d={`M ${t.x - 24} 48 Q ${t.x - 20} 48 ${t.x - 19} 53 L ${t.x - 19} 118 A 19 19 0 0 0 ${t.x + 19} 118 L ${t.x + 19} 53 Q ${t.x + 20} 48 ${t.x + 24} 48`}
                      fill="url(#ch7-glass-s4)"
                      stroke="#475569"
                      strokeWidth="2.1"
                      strokeLinecap="round"
                    />
                    <line x1={t.x - 13} y1="58" x2={t.x - 13} y2="116" stroke="#FFFFFF" strokeWidth="2.6" opacity="0.65" strokeLinecap="round" />

                    <text x={t.x} y="156" textAnchor="middle" fontSize="13.5" fontWeight="900" fill="#1B263B">{t.desc}</text>
                    <text x={t.x} y="172" textAnchor="middle" fontSize="13" fontWeight="700" fill="#475569">{t.sub}</text>
                  </g>
                ))}
              </svg>

              <div className="overflow-x-auto">
                <table className="w-full text-[13px] sm:text-[14px] border-collapse">
                  <thead>
                    <tr className="bg-slate-100 text-[#1B263B]">
                      <th className="p-2 text-left border border-slate-200">Ion</th>
                      <th className="p-2 text-left border border-slate-200">Hiện tượng với AgNO₃</th>
                      <th className="p-2 text-left border border-slate-200">Phương trình ion</th>
                    </tr>
                  </thead>
                  <tbody className="text-[#1B263B]">
                    <tr>
                      <td className="p-2 font-mono font-bold border border-slate-200">F⁻</td>
                      <td className="p-2 border border-slate-200">Không hiện tượng (AgF tan)</td>
                      <td className="p-2 font-mono border border-slate-200">Không tạo kết tủa</td>
                    </tr>
                    <tr className="bg-slate-50/70">
                      <td className="p-2 font-mono font-bold border border-slate-200">Cl⁻</td>
                      <td className="p-2 border border-slate-200">Kết tủa trắng sữa</td>
                      <td className="p-2 font-mono border border-slate-200">Ag⁺ + Cl⁻ → AgCl↓</td>
                    </tr>
                    <tr>
                      <td className="p-2 font-mono font-bold border border-slate-200">Br⁻</td>
                      <td className="p-2 border border-slate-200">Kết tủa vàng nhạt</td>
                      <td className="p-2 font-mono border border-slate-200">Ag⁺ + Br⁻ → AgBr↓</td>
                    </tr>
                    <tr className="bg-slate-50/70">
                      <td className="p-2 font-mono font-bold border border-slate-200">I⁻</td>
                      <td className="p-2 border border-slate-200">Kết tủa vàng đậm</td>
                      <td className="p-2 font-mono border border-slate-200">Ag⁺ + I⁻ → AgI↓</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* 3 ống NaX rắn + H2SO4 đặc */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="text-[15px] font-black text-[#1B263B]">
                  4. Tính khử ion Halide (F⁻ &lt; Cl⁻ &lt; Br⁻ &lt; I⁻) với H₂SO₄ đặc:
                </div>
                <svg
                  viewBox={isNarrow ? '0 0 340 218' : '0 0 420 212'}
                  className="w-full h-auto"
                  role="img"
                  aria-label="3 ống nghiệm muối rắn NaCl, NaBr, NaI tác dụng với H2SO4 đặc"
                >
                  {[
                    { x: isNarrow ? 58 : 74, lbl: 'NaCl rắn', gas: 'Khí HCl', mode: 'hcl', tagC: '#334155', l1: 'Trao đổi', l2: 'khí không màu' },
                    { x: isNarrow ? 170 : 210, lbl: 'NaBr rắn', gas: 'SO₂ + Br₂', mode: 'br2', tagC: '#9A3412', l1: 'S (+6 → +4)', l2: 'hơi nâu đỏ' },
                    { x: isNarrow ? 282 : 346, lbl: 'NaI rắn', gas: 'H₂S + I₂', mode: 'i2', tagC: '#581C87', l1: 'S (+6 → −2)', l2: 'hơi tím đen' },
                  ].map((t, idx) => (
                    <g key={t.lbl}>
                      <defs>
                        <clipPath id={`h2so4-clip-${idx}`}>
                          <path d={`M ${t.x - 21} 48 L ${t.x - 21} 122 A 21 21 0 0 0 ${t.x + 21} 122 L ${t.x + 21} 48 Z`} />
                        </clipPath>
                      </defs>

                      <text x={t.x} y="18" textAnchor="middle" fontSize="13.5" fontWeight="900" fill="#1B263B">{t.lbl}</text>

                      {t.mode === 'hcl' && (
                        <g opacity="0.65">
                          <ellipse cx={t.x} cy="36" rx="16" ry="7" fill="#E2E8F0" />
                          <ellipse cx={t.x + 6} cy="28" rx="11" ry="5" fill="#F1F5F9" />
                        </g>
                      )}
                      {t.mode === 'br2' && (
                        <g opacity="0.82">
                          <ellipse cx={t.x} cy="37" rx="18" ry="8" fill="#9A3412" />
                          <ellipse cx={t.x - 5} cy="28" rx="12" ry="6" fill="#C2410C" />
                        </g>
                      )}
                      {t.mode === 'i2' && (
                        <g opacity="0.85">
                          <ellipse cx={t.x} cy="37" rx="18" ry="8" fill="#581C87" />
                          <ellipse cx={t.x + 5} cy="28" rx="12" ry="6" fill="#7E22CE" />
                        </g>
                      )}

                      <g clipPath={`url(#h2so4-clip-${idx})`}>
                        {t.mode === 'br2' && <rect x={t.x - 22} y="48" width="44" height="40" fill="#9A3412" opacity="0.55" />}
                        {t.mode === 'i2' && <rect x={t.x - 22} y="48" width="44" height="40" fill="#581C87" opacity="0.6" />}

                        <path
                          d={`M ${t.x - 22} 86 Q ${t.x} 91 ${t.x + 22} 86 L ${t.x + 22} 145 L ${t.x - 22} 145 Z`}
                          fill={t.mode === 'hcl' ? '#EEF6FB' : t.mode === 'br2' ? '#FDBA74' : '#DDD6FE'}
                          opacity="0.9"
                        />

                        <path
                          d={`M ${t.x - 20} 124 Q ${t.x} 118 ${t.x + 20} 124 L ${t.x + 20} 146 L ${t.x - 20} 146 Z`}
                          fill={t.mode === 'i2' ? '#FDE047' : '#FFFFFF'}
                          stroke="#94A3B8"
                          strokeWidth="1"
                        />

                        <circle cx={t.x - 6} cy="112" r="3" fill="#FFFFFF" stroke="#64748B" strokeWidth="1" />
                        <circle cx={t.x + 7} cy="100" r="3.4" fill="#FFFFFF" stroke="#64748B" strokeWidth="1" />
                        <circle cx={t.x} cy="92" r="2.6" fill="#FFFFFF" stroke="#64748B" strokeWidth="1" />
                      </g>

                      <path
                        d={`M ${t.x - 26} 46 Q ${t.x - 22} 46 ${t.x - 21} 51 L ${t.x - 21} 122 A 21 21 0 0 0 ${t.x + 21} 122 L ${t.x + 21} 51 Q ${t.x + 22} 46 ${t.x + 26} 46`}
                        fill="url(#ch7-glass-s4)"
                        stroke="#475569"
                        strokeWidth="2.1"
                        strokeLinecap="round"
                      />
                      <line x1={t.x - 14} y1="56" x2={t.x - 14} y2="120" stroke="#FFFFFF" strokeWidth="2.6" opacity="0.65" strokeLinecap="round" />

                      <text x={t.x} y="166" textAnchor="middle" fontSize="13.5" fontWeight="900" fill={t.tagC}>{t.gas}</text>
                      <text x={t.x} y="185" textAnchor="middle" fontSize="13" fontWeight="700" fill={t.tagC}>
                        <tspan x={t.x} dy="0">{t.l1}</tspan>
                        <tspan x={t.x} dy="17">{t.l2}</tspan>
                      </text>
                    </g>
                  ))}
                </svg>
              </div>

              <div className="rounded-xl bg-[#FFFBEB] border border-amber-300 p-3 space-y-1.5 text-[15px] text-[#92400E] leading-relaxed">
                <div>
                  <b>Quy tắc điều chế HX:</b> Chỉ điều chế được <b>HF, HCl</b> bằng H₂SO₄ đặc (trao đổi); muốn điều chế <b>HBr, HI</b> phải dùng acid không có tính oxi hóa như <b>H₃PO₄ đặc</b>.
                </div>
                <div>
                  <b>Lưu ý:</b> Dd HBr / HI để lâu ngoài không khí hóa sẫm do O₂ oxi hóa (4HI + O₂ → 2I₂ + 2H₂O).
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
