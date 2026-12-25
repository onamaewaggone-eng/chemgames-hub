import React, { useState } from 'react';
import { playSound } from '../../utils/helpers';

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
    activeRing: 'ring-2 ring-[#E84A27] border-[#E84A27] shadow-sm',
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

export default function HalogenTheoryFourStep({ soundEnabled = true, onGoStage }) {
  const [branch, setBranch] = useState('A'); // 'A' | 'B'
  const [selectedHalogenId, setSelectedHalogenId] = useState('Cl2');

  const activeHal = HALOGEN_ELEMENTS.find((h) => h.id === selectedHalogenId) || HALOGEN_ELEMENTS[1];

  const switchBranch = (next) => {
    setBranch(next);
    playSound('click', soundEnabled);
  };

  return (
    <div
      data-testid="ch7-halogen-theory-panel"
      className="px-4 pb-5 pt-4 space-y-4 text-sm"
    >
      {/* Tiêu đề Chặng 1 + Bộ chuyển 2 nhánh */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div>
          <div className="text-xs font-extrabold uppercase tracking-wider text-[#E84A27]">
            Chặng 1 · Lý thuyết &amp; Minh họa trực quan · Hóa học 10 KNTT (Chương 7)
          </div>
          <div className="text-[15px] sm:text-base font-black text-[#1B263B]" data-testid="ch7-step-title">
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
            className="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold bg-[#1B263B] text-white hover:bg-[#273856] cursor-pointer transition"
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
          className={`px-4 py-2.5 rounded-xl border-2 text-left transition cursor-pointer flex items-center gap-2.5 ${
            branch === 'A'
              ? 'bg-[#E84A27] text-white border-[#E84A27] shadow-xs'
              : 'bg-slate-50 text-[#1B263B] border-slate-200 hover:border-[#E84A27]'
          }`}
        >
          <span
            className={`w-7 h-7 rounded-lg text-xs font-black flex items-center justify-center shrink-0 ${
              branch === 'A' ? 'bg-white text-[#E84A27]' : 'bg-[#1B263B] text-amber-300'
            }`}
          >
            A
          </span>
          <div className="min-w-0">
            <div className="text-sm font-extrabold leading-tight">Nhánh A · Đơn chất Halogen (F₂ → I₂)</div>
            <div className={`text-xs ${branch === 'A' ? 'text-orange-100' : 'text-slate-500'}`}>
              Màu sắc 20 °C · Tính oxi hóa · Hexane · Điều chế Cl₂
            </div>
          </div>
        </button>

        <button
          type="button"
          data-testid="ch7-branch-b"
          onClick={() => switchBranch('B')}
          className={`px-4 py-2.5 rounded-xl border-2 text-left transition cursor-pointer flex items-center gap-2.5 ${
            branch === 'B'
              ? 'bg-[#E84A27] text-white border-[#E84A27] shadow-xs'
              : 'bg-slate-50 text-[#1B263B] border-slate-200 hover:border-[#E84A27]'
          }`}
        >
          <span
            className={`w-7 h-7 rounded-lg text-xs font-black flex items-center justify-center shrink-0 ${
              branch === 'B' ? 'bg-white text-[#E84A27]' : 'bg-[#1B263B] text-amber-300'
            }`}
          >
            B
          </span>
          <div className="min-w-0">
            <div className="text-sm font-extrabold leading-tight">Nhánh B · Hydrogen Halide (HX) &amp; Muối Halide (X⁻)</div>
            <div className={`text-xs ${branch === 'B' ? 'text-orange-100' : 'text-slate-500'}`}>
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
              <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-orange-50 text-[#E84A27] border border-orange-200">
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
                      <span className="font-mono font-bold text-xs px-2 py-0.5 rounded bg-white/85">t°s {h.bp}</span>
                    </div>
                    <div className="font-bold text-[13.5px]">{h.state20}</div>
                    <div className="text-xs opacity-80">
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
                  Hồ sơ phản ứng của <span className="text-[#E84A27] font-mono">{activeHal.formula}</span> ({activeHal.name})
                </div>
                <div className="flex flex-wrap gap-1.5 text-xs font-bold">
                  <span className="px-2.5 py-0.5 rounded-lg bg-slate-100 text-slate-700">χ = {activeHal.chi}</span>
                  <span className="px-2.5 py-0.5 rounded-lg bg-amber-50 text-amber-900 border border-amber-200">
                    Số oxi hóa: {activeHal.oxStates}
                  </span>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-[13.5px] text-slate-700 leading-relaxed">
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
              <div className="rounded-lg bg-orange-50/70 border border-orange-200 px-3 py-2 text-[13.5px] text-orange-950">
                <b>• Phản ứng đẩy muối halide:</b> {activeHal.displacement}
              </div>
            </div>

            <div className="rounded-xl bg-[#1B263B] text-white px-4 py-2.5 text-center text-sm font-semibold leading-relaxed">
              Từ F₂ → I₂: Khối lượng &amp; kích thước phân tử tăng → <b>tương tác van der Waals tăng</b> → t°nc, t°s tăng dần (Khí → Lỏng → Rắn).
            </div>
          </div>

          {/* 2. Tách lớp dung môi Hexane & Quặng tự nhiên */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-start">
            <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-4 space-y-2">
              <div className="text-[15px] font-black text-[#1B263B]">
                2. Tách lớp trong dung môi hữu cơ (Hexane nhẹ hơn nước nên nổi ở lớp trên):
              </div>
              <svg viewBox="0 0 460 198" className="w-full h-auto" role="img" aria-label="2 ống nghiệm thủy tinh tách lớp bromine và iodine trong hexane">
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
                  <rect x="58" y="106" width="48" height="52" fill="#E0F2FE" opacity="0.78" />
                  <line x1="58" y1="106" x2="106" y2="106" stroke="#9A3412" strokeWidth="1.3" strokeDasharray="3 2" />
                </g>
                <path d="M 54 34 Q 58 34 60 39 L 60 132 A 22 22 0 0 0 104 132 L 104 39 Q 106 34 110 34" fill="url(#ch7-glass-s1)" stroke="#475569" strokeWidth="2.3" strokeLinecap="round" />
                <ellipse cx="82" cy="34" rx="28" ry="3.5" fill="#F8FAFC" stroke="#475569" strokeWidth="1.6" />
                <line x1="66" y1="44" x2="66" y2="128" stroke="#FFFFFF" strokeWidth="3" opacity="0.65" strokeLinecap="round" />
                <line x1="106" y1="84" x2="124" y2="84" stroke="#C2410C" strokeWidth="1.6" />
                <text x="128" y="80" fontSize="12" fontWeight="800" fill="#C2410C">Lớp trên (Hexane)</text>
                <text x="128" y="96" fontSize="12" fontWeight="700" fill="#EA580C">Da cam đậm (Br₂)</text>
                <line x1="106" y1="128" x2="124" y2="128" stroke="#0369A1" strokeWidth="1.4" />
                <text x="128" y="132" fontSize="12" fontWeight="700" fill="#475569">Lớp dưới: Nước</text>

                <text x="336" y="20" textAnchor="middle" fontSize="13" fontWeight="800" fill="#1B263B">
                  Ống 2: NaI + Cl₂ + Hexane
                </text>
                <g clipPath="url(#ch7-clip-t2)">
                  <path d="M 286 66 Q 310 72 334 66 L 334 106 L 286 106 Z" fill="#A21CAF" opacity="0.92" />
                  <rect x="286" y="106" width="48" height="52" fill="#E0F2FE" opacity="0.78" />
                  <line x1="286" y1="106" x2="334" y2="106" stroke="#701A75" strokeWidth="1.3" strokeDasharray="3 2" />
                </g>
                <path d="M 282 34 Q 286 34 288 39 L 288 132 A 22 22 0 0 0 332 132 L 332 39 Q 334 34 338 34" fill="url(#ch7-glass-s1)" stroke="#475569" strokeWidth="2.3" strokeLinecap="round" />
                <ellipse cx="310" cy="34" rx="28" ry="3.5" fill="#F8FAFC" stroke="#475569" strokeWidth="1.6" />
                <line x1="294" y1="44" x2="294" y2="128" stroke="#FFFFFF" strokeWidth="3" opacity="0.65" strokeLinecap="round" />
                <line x1="334" y1="84" x2="350" y2="84" stroke="#86198F" strokeWidth="1.6" />
                <text x="354" y="80" fontSize="12" fontWeight="800" fill="#86198F">Lớp trên (Hexane)</text>
                <text x="354" y="96" fontSize="12" fontWeight="700" fill="#A21CAF">Tím cánh sen (I₂)</text>
                <line x1="334" y1="128" x2="350" y2="128" stroke="#0369A1" strokeWidth="1.4" />
                <text x="354" y="132" fontSize="12" fontWeight="700" fill="#475569">Lớp dưới: Nước</text>

                <rect x="40" y="166" width="380" height="8" rx="4" fill="#CBD5E1" />
              </svg>
              <div className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-[13.5px] text-slate-700 leading-relaxed">
                Br₂ và I₂ không phân cực nên tan tốt trong lớp hexane nổi phía trên (nhẹ hơn nước), giúp phân biệt rõ màu da cam đậm của Br₂ và màu tím cánh sen của I₂.
              </div>
            </div>

            <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-4 space-y-2.5">
              <div className="text-[15px] font-black text-[#1B263B]">Quặng &amp; nguồn tự nhiên quan trọng:</div>
              <div className="space-y-2 text-sm text-slate-700">
                <div className="flex justify-between gap-2 bg-slate-50 rounded-lg px-3 py-2 border border-slate-100">
                  <span className="font-bold text-[#1B263B]">Fluorite</span>
                  <span className="font-mono font-bold text-emerald-700">CaF₂</span>
                </div>
                <div className="flex justify-between gap-2 bg-slate-50 rounded-lg px-3 py-2 border border-slate-100">
                  <span className="font-bold text-[#1B263B]">Cryolite</span>
                  <span className="font-mono font-bold text-emerald-700">Na₃AlF₆</span>
                </div>
                <div className="flex justify-between gap-2 bg-slate-50 rounded-lg px-3 py-2 border border-slate-100">
                  <span className="font-bold text-[#1B263B]">Halite (muối mỏ)</span>
                  <span className="font-mono font-bold text-emerald-700">NaCl</span>
                </div>
                <div className="flex justify-between gap-2 bg-slate-50 rounded-lg px-3 py-2 border border-slate-100">
                  <span className="font-bold text-[#1B263B]">Sylvinite</span>
                  <span className="font-mono font-bold text-emerald-700">NaCl·KCl</span>
                </div>
                <div className="flex justify-between gap-2 bg-slate-50 rounded-lg px-3 py-2 border border-slate-100">
                  <span className="font-bold text-[#1B263B]">Rong biển / muối mỏ</span>
                  <span className="font-mono font-bold text-purple-700">Ion I⁻</span>
                </div>
              </div>
            </div>
          </div>

          {/* 3. Bộ dụng cụ điều chế Cl2 khô (PTN) & Công nghiệp */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-[15px] font-black text-[#1B263B]">
                3. Điều chế khí Cl₂ khô trong Phòng thí nghiệm &amp; Công nghiệp:
              </div>
              <span className="text-xs sm:text-sm font-mono font-bold text-[#1B263B] bg-slate-100 px-2.5 py-1 rounded-lg">
                MnO₂ + 4HCl (đặc) → MnCl₂ + Cl₂↑ + 2H₂O
              </span>
            </div>

            <svg viewBox="0 0 700 232" className="w-full h-auto" role="img" aria-label="Bộ dụng cụ thí nghiệm điều chế khí Cl2 khô gồm bình cầu MnO2 + phễu nhỏ giọt HCl đặc + đèn cồn, bình rửa khí NaCl bão hòa, bình H2SO4 đặc và bình tam giác thu khí có bông tẩm NaOH">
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

              <line x1="16" y1="186" x2="684" y2="186" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" />

              {/* Bình cầu + phễu HCl đặc + đèn cồn */}
              <path d="M 62 12 L 94 12 L 84 44 L 84 62 L 72 62 L 72 44 Z" fill="#F8FAFC" stroke="#475569" strokeWidth="1.8" />
              <path d="M 66 22 L 90 22 L 84 42 L 72 42 Z" fill="#BAE6FD" opacity="0.85" />
              <line x1="68" y1="50" x2="88" y2="50" stroke="#E84A27" strokeWidth="3" strokeLinecap="round" />
              <text x="128" y="26" fontSize="12" fontWeight="800" fill="#0369A1">HCl đặc</text>
              <line x1="94" y1="24" x2="104" y2="24" stroke="#0369A1" strokeWidth="1.3" />

              <rect x="68" y="60" width="28" height="12" rx="2" fill="#475569" />
              <path d="M 70 72 L 70 90 A 34 34 0 1 0 94 90 L 94 72 Z" fill="url(#cl2-gas-grad)" stroke="#475569" strokeWidth="2.2" />
              <path d="M 52 134 Q 82 124 112 134 A 34 34 0 0 1 52 134 Z" fill="#1E293B" />
              <line x1="50" y1="150" x2="114" y2="150" stroke="#334155" strokeWidth="2.5" />
              <line x1="56" y1="150" x2="50" y2="186" stroke="#334155" strokeWidth="2" />
              <line x1="108" y1="150" x2="114" y2="186" stroke="#334155" strokeWidth="2" />
              <path d="M 68 186 L 72 168 L 92 168 L 96 186 Z" fill="#E2E8F0" stroke="#475569" strokeWidth="1.6" />
              <path d="M 82 150 Q 90 160 82 168 Q 74 160 82 150 Z" fill="#F59E0B" />
              <path d="M 82 156 Q 86 162 82 167 Q 78 162 82 156 Z" fill="#38BDF8" />
              <text x="82" y="206" textAnchor="middle" fontSize="12.5" fontWeight="900" fill="#1B263B">Bình cầu (MnO₂ đen)</text>
              <text x="82" y="222" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#C2410C">Đun nhẹ · sinh Cl₂</text>

              <path d="M 88 60 L 88 46 L 234 46 L 234 156" fill="none" stroke="#334155" strokeWidth="2.8" strokeLinejoin="round" />

              {/* Bình rửa khí 1: dd NaCl bão hòa */}
              <rect x="212" y="72" width="76" height="114" rx="14" fill="url(#lab-glass-g)" stroke="#475569" strokeWidth="2.2" />
              <path d="M 214 120 Q 250 125 286 120 L 286 172 Q 286 184 274 184 L 226 184 Q 214 184 214 172 Z" fill="#DBEAFE" opacity="0.88" />
              <rect x="224" y="62" width="52" height="12" rx="3" fill="#475569" />
              <circle cx="234" cy="148" r="3" fill="#FFFFFF" stroke="#0284C7" strokeWidth="1.2" />
              <circle cx="238" cy="136" r="3.5" fill="#FFFFFF" stroke="#0284C7" strokeWidth="1.2" />
              <circle cx="231" cy="128" r="2.8" fill="#FFFFFF" stroke="#0284C7" strokeWidth="1.2" />
              <text x="250" y="206" textAnchor="middle" fontSize="12.5" fontWeight="900" fill="#1D4ED8">1. dd NaCl bão hòa</text>
              <text x="250" y="222" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#475569">Giữ khí HCl bay sang</text>

              <path d="M 264 96 L 264 46 L 410 46 L 410 156" fill="none" stroke="#334155" strokeWidth="2.8" strokeLinejoin="round" />

              {/* Bình rửa khí 2: H2SO4 đặc */}
              <rect x="388" y="72" width="76" height="114" rx="14" fill="url(#lab-glass-g)" stroke="#475569" strokeWidth="2.2" />
              <path d="M 390 120 Q 426 125 462 120 L 462 172 Q 462 184 450 184 L 402 184 Q 390 184 390 172 Z" fill="#FEF9C3" opacity="0.9" />
              <rect x="400" y="62" width="52" height="12" rx="3" fill="#475569" />
              <circle cx="410" cy="148" r="3" fill="#FFFFFF" stroke="#CA8A04" strokeWidth="1.2" />
              <circle cx="414" cy="136" r="3.2" fill="#FFFFFF" stroke="#CA8A04" strokeWidth="1.2" />
              <text x="426" y="206" textAnchor="middle" fontSize="12.5" fontWeight="900" fill="#A16207">2. H₂SO₄ đặc</text>
              <text x="426" y="222" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#475569">Hút sạch hơi nước</text>

              <path d="M 440 96 L 440 46 L 592 46 L 592 168" fill="none" stroke="#334155" strokeWidth="2.8" strokeLinejoin="round" />

              {/* Bình tam giác thu khí đặt ngửa + bông tẩm NaOH */}
              <path d="M 576 74 L 576 100 L 548 174 Q 546 184 556 184 L 632 184 Q 642 184 640 174 L 612 100 L 612 74 Z" fill="url(#cl2-gas-grad)" stroke="#475569" strokeWidth="2.2" strokeLinejoin="round" />
              <g fill="#F1F5F9" stroke="#64748B" strokeWidth="1.3">
                <circle cx="584" cy="74" r="8" />
                <circle cx="594" cy="71" r="9" />
                <circle cx="604" cy="74" r="8" />
              </g>
              <text x="646" y="68" fontSize="11.5" fontWeight="800" fill="#047857">Bông tẩm</text>
              <text x="646" y="83" fontSize="11.5" fontWeight="800" fill="#047857">dd NaOH</text>
              <line x1="612" y1="74" x2="642" y2="74" stroke="#047857" strokeWidth="1.3" />
              <text x="594" y="150" textAnchor="middle" fontSize="13.5" fontWeight="900" fill="#3F6212">Cl₂ khô</text>
              <text x="594" y="206" textAnchor="middle" fontSize="12.5" fontWeight="900" fill="#065F46">Bình thu ngửa miệng</text>
              <text x="594" y="222" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#475569">Cl₂ nặng hơn không khí</text>
            </svg>

            <div className="rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2 text-[13.5px] text-slate-700 leading-relaxed">
              <b>Thứ tự bắt buộc trong PTN:</b> Bình 1 chứa <b>dd NaCl bão hòa</b> (giữ khí HCl bay sang) → Bình 2 chứa <b>H₂SO₄ đặc</b> (hút sạch hơi nước) → Bình thu <b>đặt ngửa miệng</b> (M = 71 &gt; 29) kèm <b>bông tẩm dd NaOH</b> ngăn khí Cl₂ độc thoát ra.
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm">
              <div className="rounded-xl bg-sky-50 border border-sky-200 px-3.5 py-2.5 leading-relaxed text-sky-950">
                <b>Công nghiệp — Điện phân dd NaCl CÓ màng ngăn:</b>{' '}
                <span className="font-mono font-bold">2NaCl + 2H₂O → 2NaOH + Cl₂↑ + H₂↑</span> (thu riêng Cl₂ và NaOH).
              </div>
              <div className="rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 leading-relaxed text-amber-950">
                <b>Công nghiệp — Điện phân dd NaCl KHÔNG màng ngăn:</b> Cl₂ sinh ra tác dụng ngay với NaOH tạo <b>Nước Javel</b> (<span className="font-mono font-bold">NaCl + NaClO</span>) + H₂↑.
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
            <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2">
              <div className="text-[15px] font-black text-[#1B263B]">
                1. Nhiệt độ sôi bất thường của HF &amp; Xu hướng dãy HX:
              </div>
              <svg viewBox="0 0 360 182" className="w-full h-auto" role="img" aria-label="Biểu đồ nhiệt độ sôi HF, HCl, HBr, HI">
                <line x1="46" y1="68" x2="340" y2="68" stroke="#94A3B8" strokeWidth="1.3" strokeDasharray="4 3" />
                <text x="40" y="72" textAnchor="end" fontSize="12" fontWeight="700" fill="#64748B">0°C</text>
                <line x1="46" y1="16" x2="46" y2="152" stroke="#1B263B" strokeWidth="1.8" />
                <line x1="46" y1="152" x2="344" y2="152" stroke="#1B263B" strokeWidth="1.8" />

                <polyline
                  points="88,44 166,132 244,116 318,90"
                  fill="none"
                  stroke="#1B263B"
                  strokeWidth="2.6"
                  strokeLinejoin="round"
                />
                {[
                  { x: 88, y: 44, lbl: 'HF', val: '+19,5°C', c: '#E84A27', vx: 88, vy: 28, anchor: 'middle' },
                  { x: 166, y: 132, lbl: 'HCl', val: '−85°C', c: '#2563EB', vx: 176, vy: 122, anchor: 'start' },
                  { x: 244, y: 116, lbl: 'HBr', val: '−67°C', c: '#2563EB', vx: 244, vy: 102, anchor: 'middle' },
                  { x: 318, y: 90, lbl: 'HI', val: '−35°C', c: '#2563EB', vx: 318, vy: 76, anchor: 'middle' },
                ].map((pt) => (
                  <g key={pt.lbl}>
                    <circle cx={pt.x} cy={pt.y} r="6" fill={pt.c} stroke="#FFFFFF" strokeWidth="2" />
                    <text x={pt.vx} y={pt.vy} textAnchor={pt.anchor} fontSize="12" fontWeight="800" fill={pt.c}>
                      {pt.val}
                    </text>
                    <text x={pt.x} y="170" textAnchor="middle" fontSize="13" fontWeight="900" fill="#1B263B">
                      {pt.lbl}
                    </text>
                  </g>
                ))}
                <rect x="130" y="20" width="166" height="24" rx="8" fill="#FFF7ED" stroke="#FB923C" strokeWidth="1" />
                <text x="213" y="36" textAnchor="middle" fontSize="12" fontWeight="800" fill="#C2410C">
                  HF có liên kết hydrogen
                </text>
                <text x="256" y="145" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#1D4ED8">
                  HCl → HI: tăng tương tác vdW
                </text>
              </svg>
              <div className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-[13.5px] text-slate-700 leading-relaxed">
                <b>HF (+19,5 °C)</b> cao bất thường do tạo được <b>liên kết hydrogen</b> liên phân tử (···H–F···H–F···). Từ HCl (−85 °C) → HI (−35 °C) tăng đều theo tương tác van der Waals.
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3 flex flex-col justify-between">
              <div className="space-y-2.5">
                <div className="text-[15px] font-black text-[#1B263B]">
                  2. Chiều tăng tính acid (HF &lt; HCl &lt; HBr &lt; HI) theo năng lượng liên kết Eb:
                </div>
                <div className="space-y-2">
                  {[
                    { hx: 'HF (acid yếu)', eb: '565 kJ/mol', pct: 100, cls: 'bg-emerald-600' },
                    { hx: 'HCl (acid mạnh)', eb: '427 kJ/mol', pct: 76, cls: 'bg-sky-600' },
                    { hx: 'HBr (acid rất mạnh)', eb: '363 kJ/mol', pct: 64, cls: 'bg-amber-500' },
                    { hx: 'HI (acid mạnh nhất)', eb: '295 kJ/mol', pct: 52, cls: 'bg-[#E84A27]' },
                  ].map((row) => (
                    <div key={row.hx} className="space-y-1">
                      <div className="flex justify-between text-sm font-bold">
                        <span className="text-[#1B263B]">{row.hx}</span>
                        <span className="font-mono text-slate-600">Eb = {row.eb}</span>
                      </div>
                      <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
                        <div className={`h-full rounded-full ${row.cls}`} style={{ width: `${row.pct}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
                <div className="text-sm font-bold text-[#E84A27]">
                  Bán kính X tăng ⇒ độ dài H–X tăng, Eb giảm ⇒ dễ tách H⁺ hơn ⇒ tính acid tăng dần!
                </div>
              </div>

              <div className="rounded-xl bg-amber-50 border border-amber-300 p-3 text-sm text-amber-950 leading-relaxed">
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
              <svg viewBox="0 0 420 198" className="w-full h-auto" role="img" aria-label="4 ống nghiệm thủy tinh nhỏ AgNO3 nhận biết NaF, NaCl, NaBr, NaI">
                <defs>
                  <linearGradient id="ch7-glass-s4" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.68" />
                    <stop offset="28%" stopColor="#FFFFFF" stopOpacity="0.1" />
                    <stop offset="100%" stopColor="#CBD5E1" stopOpacity="0.22" />
                  </linearGradient>
                </defs>
                {[
                  { x: 56, lbl: 'NaF', desc: 'Không kết tủa', sub: '(AgF tan)', liq: '#E0F2FE', precip: null },
                  { x: 158, lbl: 'NaCl', desc: 'AgCl ↓', sub: 'Trắng sữa', liq: '#F1F5F9', precip: '#FFFFFF', pStroke: '#CBD5E1' },
                  { x: 260, lbl: 'NaBr', desc: 'AgBr ↓', sub: 'Vàng nhạt', liq: '#FEFCE8', precip: '#FEF08A', pStroke: '#EAB308' },
                  { x: 362, lbl: 'NaI', desc: 'AgI ↓', sub: 'Vàng đậm', liq: '#FEF9C3', precip: '#EAB308', pStroke: '#A16207' },
                ].map((t, idx) => (
                  <g key={t.lbl}>
                    <defs>
                      <clipPath id={`ag-clip-${idx}`}>
                        <path d={`M ${t.x - 19} 52 L ${t.x - 19} 122 A 19 19 0 0 0 ${t.x + 19} 122 L ${t.x + 19} 52 Z`} />
                      </clipPath>
                    </defs>
                    <path d={`M ${t.x - 4} 22 L ${t.x + 4} 22 L ${t.x + 1.5} 38 L ${t.x - 1.5} 38 Z`} fill="#E2E8F0" stroke="#64748B" strokeWidth="1.2" />
                    <circle cx={t.x} cy="45" r="2.6" fill="#38BDF8" />
                    <text x={t.x} y="15" textAnchor="middle" fontSize="13" fontWeight="900" fill="#1B263B">{t.lbl}</text>

                    <g clipPath={`url(#ag-clip-${idx})`}>
                      <path d={`M ${t.x - 20} 82 Q ${t.x} 87 ${t.x + 20} 82 L ${t.x + 20} 145 L ${t.x - 20} 145 Z`} fill={t.liq} opacity="0.72" />
                      {t.precip && (
                        <>
                          <path
                            d={`M ${t.x - 19} 118 Q ${t.x} 112 ${t.x + 19} 118 L ${t.x + 19} 145 L ${t.x - 19} 145 Z`}
                            fill={t.precip}
                            stroke={t.pStroke}
                            strokeWidth="1.2"
                          />
                          <circle cx={t.x - 7} cy="126" r="2.2" fill={t.pStroke} opacity="0.45" />
                          <circle cx={t.x + 5} cy="129" r="2.4" fill={t.pStroke} opacity="0.45" />
                          <circle cx={t.x} cy="123" r="1.8" fill={t.pStroke} opacity="0.4" />
                        </>
                      )}
                    </g>

                    <path
                      d={`M ${t.x - 24} 50 Q ${t.x - 20} 50 ${t.x - 19} 55 L ${t.x - 19} 122 A 19 19 0 0 0 ${t.x + 19} 122 L ${t.x + 19} 55 Q ${t.x + 20} 50 ${t.x + 24} 50`}
                      fill="url(#ch7-glass-s4)"
                      stroke="#475569"
                      strokeWidth="2.1"
                      strokeLinecap="round"
                    />
                    <line x1={t.x - 13} y1="60" x2={t.x - 13} y2="120" stroke="#FFFFFF" strokeWidth="2.6" opacity="0.65" strokeLinecap="round" />

                    <text x={t.x} y="166" textAnchor="middle" fontSize="12.5" fontWeight="900" fill="#1B263B">{t.desc}</text>
                    <text x={t.x} y="184" textAnchor="middle" fontSize="12" fontWeight="700" fill="#475569">{t.sub}</text>
                  </g>
                ))}
              </svg>

              <div className="overflow-x-auto">
                <table className="w-full text-xs sm:text-[13px] border-collapse">
                  <thead>
                    <tr className="bg-slate-100 text-[#1B263B]">
                      <th className="p-2 text-left border border-slate-200">Ion</th>
                      <th className="p-2 text-left border border-slate-200">Hiện tượng với AgNO₃</th>
                      <th className="p-2 text-left border border-slate-200">Phương trình ion</th>
                    </tr>
                  </thead>
                  <tbody className="text-slate-700">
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
                <svg viewBox="0 0 420 212" className="w-full h-auto" role="img" aria-label="3 ống nghiệm muối rắn NaCl, NaBr, NaI tác dụng với H2SO4 đặc">
                  {[
                    { x: 74, lbl: 'NaCl rắn', gas: 'Khí HCl', mode: 'hcl', tagC: '#334155' },
                    { x: 210, lbl: 'NaBr rắn', gas: 'SO₂ + Br₂', mode: 'br2', tagC: '#9A3412' },
                    { x: 346, lbl: 'NaI rắn', gas: 'H₂S + I₂', mode: 'i2', tagC: '#581C87' },
                  ].map((t, idx) => (
                    <g key={t.lbl}>
                      <defs>
                        <clipPath id={`h2so4-clip-${idx}`}>
                          <path d={`M ${t.x - 21} 48 L ${t.x - 21} 122 A 21 21 0 0 0 ${t.x + 21} 122 L ${t.x + 21} 48 Z`} />
                        </clipPath>
                      </defs>

                      <text x={t.x} y="17" textAnchor="middle" fontSize="13" fontWeight="900" fill="#1B263B">{t.lbl}</text>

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
                          fill={t.mode === 'hcl' ? '#F1F5F9' : t.mode === 'br2' ? '#FDBA74' : '#DDD6FE'}
                          opacity="0.9"
                        />

                        <path
                          d={`M ${t.x - 20} 124 Q ${t.x} 118 ${t.x + 20} 124 L ${t.x + 20} 146 L ${t.x - 20} 146 Z`}
                          fill={t.mode === 'i2' ? '#3B0764' : '#FFFFFF'}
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

                      <text x={t.x} y="166" textAnchor="middle" fontSize="13" fontWeight="900" fill={t.tagC}>{t.gas}</text>
                    </g>
                  ))}
                  <text x="74" y="184" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#475569">
                    <tspan x="74" dy="0">Trao đổi</tspan>
                    <tspan x="74" dy="15">khói trắng</tspan>
                  </text>
                  <text x="210" y="184" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#9A3412">
                    <tspan x="210" dy="0">S (+6 → +4)</tspan>
                    <tspan x="210" dy="15">hơi nâu đỏ</tspan>
                  </text>
                  <text x="346" y="184" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#581C87">
                    <tspan x="346" dy="0">S (+6 → −2)</tspan>
                    <tspan x="346" dy="15">hơi tím đen</tspan>
                  </text>
                </svg>
              </div>

              <div className="rounded-xl bg-amber-50 border border-amber-300 p-3 space-y-1.5 text-[13.5px] text-amber-950 leading-relaxed">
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
