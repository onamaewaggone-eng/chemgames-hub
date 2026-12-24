import React, { useState } from 'react';
import { playSound } from '../../utils/helpers';

const CH7_STEPS = [
  { id: 1, short: 'Vật lí & Tách lớp', title: 'Bước 1 — Trạng thái tự nhiên, Vật lí & Tách lớp dung môi' },
  { id: 2, short: 'Oxi hóa & 3 Bẫy', title: 'Bước 2 — Tính oxi hóa & 3 Bẫy phản ứng hay thi' },
  { id: 3, short: 'Điều chế Cl₂ & HX', title: 'Bước 3 — Điều chế Cl₂ khô & Bẫy nhiệt độ sôi / tính acid HX' },
  { id: 4, short: 'Nhận biết X⁻ & Khử', title: 'Bước 4 — Nhận biết ion X⁻ & Tính khử với H₂SO₄ đặc' },
];

export default function HalogenTheoryFourStep({ soundEnabled = true }) {
  const [step, setStep] = useState(1);
  const goStep = (n) => {
    setStep(Math.max(1, Math.min(4, n)));
    playSound('click', soundEnabled);
  };
  const cur = CH7_STEPS[step - 1];

  return (
    <div
      data-testid="ch7-halogen-theory-panel"
      className="px-4 pb-4 pt-3 border-t border-slate-100 space-y-3 text-sm"
    >
      {/* Tiêu đề + nút bước trước / sau */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-extrabold uppercase tracking-wider text-[#E84A27]">
            Hóa học 10 KNTT · Chương 7 · Nguyên tố Nhóm Halogen (VIIA)
          </div>
          <div className="text-[15px] sm:text-base font-black text-[#1B263B]" data-testid="ch7-step-title">
            {cur.title}
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            data-testid="ch7-prev-step"
            disabled={step === 1}
            onClick={() => goStep(step - 1)}
            className="px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold border border-slate-200 bg-slate-50 text-[#1B263B] hover:border-[#E84A27] disabled:opacity-40 cursor-pointer transition"
          >
            ← Bước trước
          </button>
          <button
            type="button"
            data-testid="ch7-next-step"
            disabled={step === 4}
            onClick={() => goStep(step + 1)}
            className="px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold bg-[#1B263B] text-white hover:bg-[#273856] disabled:opacity-40 cursor-pointer transition"
          >
            Bước tiếp →
          </button>
        </div>
      </div>

      {/* Thanh Stepper 1 -> 4 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-1.5" data-testid="ch7-stepper-bar">
        {CH7_STEPS.map((s) => {
          const active = s.id === step;
          return (
            <button
              key={s.id}
              type="button"
              data-testid={`ch7-step-btn-${s.id}`}
              onClick={() => goStep(s.id)}
              className={`px-3 py-2 rounded-xl border text-left transition cursor-pointer flex items-center gap-2 min-w-0 ${
                active
                  ? 'bg-[#E84A27] text-white border-[#E84A27] shadow-2xs'
                  : 'bg-slate-50 text-[#1B263B] border-slate-200 hover:border-[#E84A27]'
              }`}
            >
              <span
                className={`w-5 h-5 rounded-md text-xs font-black flex items-center justify-center shrink-0 ${
                  active ? 'bg-white text-[#E84A27]' : 'bg-[#1B263B] text-amber-300'
                }`}
              >
                {s.id}
              </span>
              <span className="text-xs sm:text-sm font-bold truncate">{s.short}</span>
            </button>
          );
        })}
      </div>

      {/* NỘI DUNG TỪNG BƯỚC */}
      <div className="bg-slate-50/70 rounded-xl border border-slate-200 p-4" data-testid={`ch7-step-content-${step}`}>
        {/* ==================== BƯỚC 1: TRẠNG THÁI TỰ NHIÊN, VẬT LÍ & TÁCH LỚP DUNG MÔI ==================== */}
        {step === 1 && (
          <div className="space-y-3.5">
            {/* Dải 4 thẻ màu trực quan F2 -> Cl2 -> Br2 -> I2 */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
              {[
                { sym: <>F<sub>2</sub></>, state: 'Khí · lục nhạt', bp: '−188 °C', cls: 'bg-lime-50 border-lime-300 text-lime-950' },
                { sym: <>Cl<sub>2</sub></>, state: 'Khí · vàng lục', bp: '−34 °C', cls: 'bg-yellow-50 border-yellow-300 text-yellow-950' },
                { sym: <>Br<sub>2</sub></>, state: 'Lỏng · nâu đỏ', bp: '+59 °C', cls: 'bg-orange-50 border-orange-300 text-orange-950' },
                { sym: <>I<sub>2</sub></>, state: 'Rắn · tím đen · thăng hoa', bp: '+185 °C', cls: 'bg-purple-50 border-purple-300 text-purple-950' },
              ].map((h, i) => (
                <div key={i} className={`rounded-xl border p-3 space-y-1 ${h.cls}`}>
                  <div className="flex items-center justify-between">
                    <span className="text-base font-black font-mono">{h.sym}</span>
                    <span className="font-mono font-bold text-xs px-2 py-0.5 rounded bg-white/80">{h.bp}</span>
                  </div>
                  <div className="font-semibold text-[13.5px]">{h.state}</div>
                </div>
              ))}
            </div>

            <div className="rounded-xl bg-[#1B263B] text-white px-4 py-2.5 text-center text-sm font-semibold leading-relaxed">
              Từ F<sub>2</sub> → I<sub>2</sub>: Khối lượng &amp; kích thước phân tử tăng → <b>tương tác van der Waals tăng</b> → t°<sub>nc</sub>, t°<sub>s</sub> tăng dần (Khí → Lỏng → Rắn).
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-start">
              {/* Hình 2 ống nghiệm thủy tinh tách lớp trong hexane */}
              <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-3.5 space-y-2">
                <div className="text-[15px] font-black text-[#1B263B]">
                  Tách lớp dung môi hữu cơ (Hexane nhẹ hơn nước nên nổi ở lớp trên):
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

                  {/* Ống 1: NaBr + Cl2 + Hexane */}
                  <text x="108" y="20" textAnchor="middle" fontSize="13" fontWeight="800" fill="#1B263B">
                    Ống 1: NaBr + Cl₂ + Hexane
                  </text>
                  <g clipPath="url(#ch7-clip-t1)">
                    {/* Lớp trên: Hexane hòa tan Br2 màu da cam đậm + mặt thoáng cong */}
                    <path d="M 58 66 Q 82 72 106 66 L 106 106 L 58 106 Z" fill="#EA580C" opacity="0.92" />
                    {/* Lớp dưới: Nước trong nhạt màu */}
                    <rect x="58" y="106" width="48" height="52" fill="#E0F2FE" opacity="0.78" />
                    <line x1="58" y1="106" x2="106" y2="106" stroke="#9A3412" strokeWidth="1.3" strokeDasharray="3 2" />
                  </g>
                  {/* Thân ống nghiệm thủy tinh có vành miệng loe + phản chiếu */}
                  <path d="M 54 34 Q 58 34 60 39 L 60 132 A 22 22 0 0 0 104 132 L 104 39 Q 106 34 110 34" fill="url(#ch7-glass-s1)" stroke="#475569" strokeWidth="2.3" strokeLinecap="round" />
                  <ellipse cx="82" cy="34" rx="28" ry="3.5" fill="#F8FAFC" stroke="#475569" strokeWidth="1.6" />
                  <line x1="66" y1="44" x2="66" y2="128" stroke="#FFFFFF" strokeWidth="3" opacity="0.65" strokeLinecap="round" />
                  {/* Nhãn Ống 1 */}
                  <line x1="106" y1="84" x2="124" y2="84" stroke="#C2410C" strokeWidth="1.6" />
                  <text x="128" y="80" fontSize="12" fontWeight="800" fill="#C2410C">Lớp trên (Hexane)</text>
                  <text x="128" y="96" fontSize="12" fontWeight="700" fill="#EA580C">Da cam đậm (Br₂)</text>
                  <line x1="106" y1="128" x2="124" y2="128" stroke="#0369A1" strokeWidth="1.4" />
                  <text x="128" y="132" fontSize="12" fontWeight="700" fill="#475569">Lớp dưới: Nước</text>

                  {/* Ống 2: NaI + Cl2 + Hexane */}
                  <text x="336" y="20" textAnchor="middle" fontSize="13" fontWeight="800" fill="#1B263B">
                    Ống 2: NaI + Cl₂ + Hexane
                  </text>
                  <g clipPath="url(#ch7-clip-t2)">
                    {/* Lớp trên: Hexane hòa tan I2 màu tím cánh sen đậm */}
                    <path d="M 286 66 Q 310 72 334 66 L 334 106 L 286 106 Z" fill="#A21CAF" opacity="0.92" />
                    {/* Lớp dưới: Nước */}
                    <rect x="286" y="106" width="48" height="52" fill="#E0F2FE" opacity="0.78" />
                    <line x1="286" y1="106" x2="334" y2="106" stroke="#701A75" strokeWidth="1.3" strokeDasharray="3 2" />
                  </g>
                  <path d="M 282 34 Q 286 34 288 39 L 288 132 A 22 22 0 0 0 332 132 L 332 39 Q 334 34 338 34" fill="url(#ch7-glass-s1)" stroke="#475569" strokeWidth="2.3" strokeLinecap="round" />
                  <ellipse cx="310" cy="34" rx="28" ry="3.5" fill="#F8FAFC" stroke="#475569" strokeWidth="1.6" />
                  <line x1="294" y1="44" x2="294" y2="128" stroke="#FFFFFF" strokeWidth="3" opacity="0.65" strokeLinecap="round" />
                  {/* Nhãn Ống 2 — đồng bộ nhãn Lớp trên (Hexane) */}
                  <line x1="334" y1="84" x2="350" y2="84" stroke="#86198F" strokeWidth="1.6" />
                  <text x="354" y="80" fontSize="12" fontWeight="800" fill="#86198F">Lớp trên (Hexane)</text>
                  <text x="354" y="96" fontSize="12" fontWeight="700" fill="#A21CAF">Tím cánh sen (I₂)</text>
                  <line x1="334" y1="128" x2="350" y2="128" stroke="#0369A1" strokeWidth="1.4" />
                  <text x="354" y="132" fontSize="12" fontWeight="700" fill="#475569">Lớp dưới: Nước</text>

                  {/* Giá đỡ ngang nhẹ dưới đáy 2 ống */}
                  <rect x="40" y="166" width="380" height="8" rx="4" fill="#CBD5E1" />
                </svg>
                <div className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-[13.5px] text-slate-700 leading-relaxed">
                  Br<sub>2</sub> và I<sub>2</sub> không phân cực nên tan tốt trong lớp hexane nổi phía trên (nhẹ hơn nước), giúp phân biệt rõ màu da cam đậm của Br<sub>2</sub> và màu tím cánh sen của I<sub>2</sub>.
                </div>
              </div>

              {/* Thẻ quặng tự nhiên */}
              <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-3.5 space-y-2.5">
                <div className="text-[15px] font-black text-[#1B263B]">Quặng &amp; nguồn tự nhiên quan trọng:</div>
                <div className="space-y-2 text-sm text-slate-700">
                  <div className="flex justify-between gap-2 bg-slate-50 rounded-lg px-3 py-2 border border-slate-100">
                    <span className="font-bold text-[#1B263B]">Fluorite</span>
                    <span className="font-mono font-bold text-emerald-700">CaF<sub>2</sub></span>
                  </div>
                  <div className="flex justify-between gap-2 bg-slate-50 rounded-lg px-3 py-2 border border-slate-100">
                    <span className="font-bold text-[#1B263B]">Cryolite</span>
                    <span className="font-mono font-bold text-emerald-700">Na<sub>3</sub>AlF<sub>6</sub></span>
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
                    <span className="font-mono font-bold text-purple-700">Ion I<sup>−</sup></span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== BƯỚC 2: TÍNH OXI HÓA & 3 BẪY PHẢN ỨNG HAY THI ==================== */}
        {step === 2 && (
          <div className="space-y-3.5">
            <div className="bg-white rounded-xl border border-slate-200 p-3.5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[15px] font-black text-[#1B263B]">
                  Tính oxi hóa giảm dần: <span className="font-mono text-[#E84A27]">F<sub>2</sub> &gt; Cl<sub>2</sub> &gt; Br<sub>2</sub> &gt; I<sub>2</sub></span>
                </span>
                <span className="text-xs sm:text-[13.5px] font-bold bg-amber-50 text-amber-900 border border-amber-200 px-2.5 py-1 rounded-lg">
                  F không có phân lớp d trống, χ lớn nhất → chỉ có số oxi hóa −1
                </span>
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 text-[13.5px]">
                <div className="rounded-lg bg-rose-50 border border-rose-200 p-2.5">
                  <div className="font-black text-rose-900">H<sub>2</sub> + F<sub>2</sub></div>
                  <div>Nổ mạnh ngay trong bóng tối (−252 °C)</div>
                </div>
                <div className="rounded-lg bg-amber-50 border border-amber-200 p-2.5">
                  <div className="font-black text-amber-900">H<sub>2</sub> + Cl<sub>2</sub></div>
                  <div>Nổ khi chiếu ánh sáng mạnh hoặc đốt</div>
                </div>
                <div className="rounded-lg bg-sky-50 border border-sky-200 p-2.5">
                  <div className="font-black text-sky-900">H<sub>2</sub> + Br<sub>2</sub></div>
                  <div>Cần đun nóng (200–400 °C), không nổ</div>
                </div>
                <div className="rounded-lg bg-purple-50 border border-purple-200 p-2.5">
                  <div className="font-black text-purple-900">H<sub>2</sub> + I<sub>2</sub> ⇌ 2HI</div>
                  <div>Thuận nghịch, cần đun nóng &amp; xúc tác Pt</div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="bg-white rounded-xl border border-red-200 p-3.5 space-y-1.5">
                <div className="text-[15px] font-black text-red-700">Bẫy 1 · F<sub>2</sub> với nước &amp; dung dịch muối</div>
                <div className="font-mono font-bold text-[#1B263B]">
                  2F<sub>2</sub> + 2H<sub>2</sub>O → 4HF + O<sub>2</sub>↑
                </div>
                <p className="text-slate-700 leading-relaxed">
                  F<sub>2</sub> bốc cháy ngay khi gặp nước → <b>không có nước fluorine</b> và <b>không đẩy được Cl<sup>−</sup>, Br<sup>−</sup>, I<sup>−</sup></b> trong dung dịch muối!
                </p>
              </div>

              <div className="bg-white rounded-xl border border-amber-200 p-3.5 space-y-1.5">
                <div className="text-[15px] font-black text-amber-800">Bẫy 2 · Cl<sub>2</sub> khô vs Cl<sub>2</sub> ẩm</div>
                <div className="font-mono font-bold text-[#1B263B]">
                  Cl<sub>2</sub> + H<sub>2</sub>O ⇌ HCl + HClO
                </div>
                <p className="text-slate-700 leading-relaxed">
                  <b>Cl<sub>2</sub> khô không làm đổi màu quỳ khô</b>; còn Cl<sub>2</sub> ẩm làm quỳ <b>hóa đỏ rồi mất màu</b> nhờ HClO có tính oxi hóa rất mạnh.
                </p>
              </div>

              <div className="bg-white rounded-xl border border-indigo-200 p-3.5 space-y-1.5">
                <div className="text-[15px] font-black text-indigo-800">Bẫy 3 · Cl<sub>2</sub> + dung dịch kiềm theo t°</div>
                <div className="text-slate-700 leading-relaxed space-y-1">
                  <div>
                    • <b>Nhiệt độ thường:</b> tạo Nước Javel (<span className="font-mono font-bold">NaCl + NaClO</span>).
                  </div>
                  <div>
                    • <b>Đun nóng (&gt; 70 °C):</b> <span className="font-mono font-bold">3Cl<sub>2</sub> + 6KOH → 5KCl + KClO<sub>3</sub> + 3H<sub>2</sub>O</span> (tỉ lệ khử : oxi hóa = <b>1 : 5</b>).
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== BƯỚC 3: BỘ DỤNG CỤ ĐIỀU CHẾ Cl2 KHÔ & BIỂU ĐỒ HX ==================== */}
        {step === 3 && (
          <div className="space-y-3.5">
            {/* Bộ dụng cụ thí nghiệm điều chế Cl2 khô đầy đủ */}
            <div className="bg-white rounded-xl border border-slate-200 p-3.5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-[15px] font-black text-[#1B263B]">
                  1. Bộ dụng cụ điều chế &amp; thu khí Cl<sub>2</sub> khô trong phòng thí nghiệm:
                </div>
                <span className="text-xs sm:text-sm font-mono font-bold text-[#1B263B]">
                  MnO<sub>2</sub> + 4HCl (đặc) → MnCl<sub>2</sub> + Cl<sub>2</sub>↑ + 2H<sub>2</sub>O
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

                {/* Bàn thí nghiệm */}
                <line x1="16" y1="186" x2="684" y2="186" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" />

                {/* === (1) GIÁ ĐỠ + ĐÈN CỒN + BÌNH CẦU MnO2 + PHỄU NHỎ GIỌT HCl ĐẶC === */}
                {/* Phễu nhỏ giọt chứa HCl đặc phía trên */}
                <path d="M 62 12 L 94 12 L 84 44 L 84 62 L 72 62 L 72 44 Z" fill="#F8FAFC" stroke="#475569" strokeWidth="1.8" />
                <path d="M 66 22 L 90 22 L 84 42 L 72 42 Z" fill="#BAE6FD" opacity="0.85" />
                {/* Khóa phễu */}
                <line x1="68" y1="50" x2="88" y2="50" stroke="#E84A27" strokeWidth="3" strokeLinecap="round" />
                <text x="128" y="26" fontSize="12" fontWeight="800" fill="#0369A1">HCl đặc</text>
                <line x1="94" y1="24" x2="104" y2="24" stroke="#0369A1" strokeWidth="1.3" />

                {/* Nút cao su bình cầu */}
                <rect x="68" y="60" width="28" height="12" rx="2" fill="#475569" />
                {/* Bình cầu đáy tròn */}
                <path d="M 70 72 L 70 90 A 34 34 0 1 0 94 90 L 94 72 Z" fill="url(#cl2-gas-grad)" stroke="#475569" strokeWidth="2.2" />
                {/* Bột MnO2 màu đen dưới đáy bình cầu */}
                <path d="M 52 134 Q 82 124 112 134 A 34 34 0 0 1 52 134 Z" fill="#1E293B" />
                {/* Lưới tản nhiệt + chân giá đỡ */}
                <line x1="50" y1="150" x2="114" y2="150" stroke="#334155" strokeWidth="2.5" />
                <line x1="56" y1="150" x2="50" y2="186" stroke="#334155" strokeWidth="2" />
                <line x1="108" y1="150" x2="114" y2="186" stroke="#334155" strokeWidth="2" />
                {/* Đèn cồn + ngọn lửa 2 lớp xanh–vàng */}
                <path d="M 68 186 L 72 168 L 92 168 L 96 186 Z" fill="#E2E8F0" stroke="#475569" strokeWidth="1.6" />
                <path d="M 82 150 Q 90 160 82 168 Q 74 160 82 150 Z" fill="#F59E0B" />
                <path d="M 82 156 Q 86 162 82 167 Q 78 162 82 156 Z" fill="#38BDF8" />
                <text x="82" y="206" textAnchor="middle" fontSize="12.5" fontWeight="900" fill="#1B263B">Bình cầu (MnO₂ đen)</text>
                <text x="82" y="222" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#C2410C">Đun nhẹ · sinh Cl₂</text>

                {/* Ống dẫn khí từ Bình cầu -> Bình rửa khí 1 (cắm ngập dưới mặt thoáng dung dịch) */}
                <path d="M 88 60 L 88 46 L 234 46 L 234 156" fill="none" stroke="#334155" strokeWidth="2.8" strokeLinejoin="round" />

                {/* === (2) BÌNH RỬA KHÍ 1: dd NaCl BÃO HÒA === */}
                <rect x="212" y="72" width="76" height="114" rx="14" fill="url(#lab-glass-g)" stroke="#475569" strokeWidth="2.2" />
                {/* Dung dịch NaCl bão hòa */}
                <path d="M 214 120 Q 250 125 286 120 L 286 172 Q 286 184 274 184 L 226 184 Q 214 184 214 172 Z" fill="#DBEAFE" opacity="0.88" />
                {/* Nút cao su 2 lỗ */}
                <rect x="224" y="62" width="52" height="12" rx="3" fill="#475569" />
                {/* Bọt khí sủi lên từ đầu ống ngập */}
                <circle cx="234" cy="148" r="3" fill="#FFFFFF" stroke="#0284C7" strokeWidth="1.2" />
                <circle cx="238" cy="136" r="3.5" fill="#FFFFFF" stroke="#0284C7" strokeWidth="1.2" />
                <circle cx="231" cy="128" r="2.8" fill="#FFFFFF" stroke="#0284C7" strokeWidth="1.2" />
                <text x="250" y="206" textAnchor="middle" fontSize="12.5" fontWeight="900" fill="#1D4ED8">1. dd NaCl bão hòa</text>
                <text x="250" y="222" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#475569">Giữ khí HCl bay sang</text>

                {/* Ống dẫn ra (ngắn trên mặt thoáng) từ Bình 1 -> cắm sâu vào Bình 2 */}
                <path d="M 264 96 L 264 46 L 410 46 L 410 156" fill="none" stroke="#334155" strokeWidth="2.8" strokeLinejoin="round" />

                {/* === (3) BÌNH RỬA KHÍ 2: H2SO4 ĐẶC === */}
                <rect x="388" y="72" width="76" height="114" rx="14" fill="url(#lab-glass-g)" stroke="#475569" strokeWidth="2.2" />
                {/* H2SO4 đặc hơi sánh vàng nhạt */}
                <path d="M 390 120 Q 426 125 462 120 L 462 172 Q 462 184 450 184 L 402 184 Q 390 184 390 172 Z" fill="#FEF9C3" opacity="0.9" />
                <rect x="400" y="62" width="52" height="12" rx="3" fill="#475569" />
                <circle cx="410" cy="148" r="3" fill="#FFFFFF" stroke="#CA8A04" strokeWidth="1.2" />
                <circle cx="414" cy="136" r="3.2" fill="#FFFFFF" stroke="#CA8A04" strokeWidth="1.2" />
                <text x="426" y="206" textAnchor="middle" fontSize="12.5" fontWeight="900" fill="#A16207">2. H₂SO₄ đặc</text>
                <text x="426" y="222" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#475569">Hút sạch hơi nước</text>

                {/* Ống dẫn ra từ Bình 2 -> chạm gần đáy Bình tam giác thu khí */}
                <path d="M 440 96 L 440 46 L 592 46 L 592 168" fill="none" stroke="#334155" strokeWidth="2.8" strokeLinejoin="round" />

                {/* === (4) BÌNH TAM GIÁC THU KHÍ Cl2 ĐẶT NGỬA + BÔNG TẨM NaOH === */}
                <path d="M 576 74 L 576 100 L 548 174 Q 546 184 556 184 L 632 184 Q 642 184 640 174 L 612 100 L 612 74 Z" fill="url(#cl2-gas-grad)" stroke="#475569" strokeWidth="2.2" strokeLinejoin="round" />
                {/* Nút bông xốp tẩm NaOH ở cổ bình */}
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
                Khí Cl<sub>2</sub> thoát ra lẫn khí HCl và hơi nước nên bắt buộc đi qua <b>dd NaCl bão hòa trước</b> (giữ HCl), rồi qua <b>H<sub>2</sub>SO<sub>4</sub> đặc sau</b> (làm khô); thu bằng bình đặt ngửa miệng (Cl<sub>2</sub> nặng hơn không khí) có nút bông tẩm NaOH chặn khí độc thoát ra ngoài.
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm">
                <div className="rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 leading-relaxed">
                  <b>Điện phân dd NaCl có màng ngăn:</b>{' '}
                  <span className="font-mono font-bold text-[#1B263B]">2NaCl + 2H<sub>2</sub>O → 2NaOH + Cl<sub>2</sub>↑ + H<sub>2</sub>↑</span>
                </div>
                <div className="rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 leading-relaxed">
                  <b>Điện phân dd NaCl không màng ngăn:</b> tạo <b>Nước Javel</b> (<span className="font-mono font-bold text-[#1B263B]">NaCl + NaClO</span>) + H<sub>2</sub>↑.
                </div>
              </div>
            </div>

            {/* 2 cột đặt cạnh nhau cho HX */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
              {/* Cột trái: Biểu đồ đường nhiệt độ sôi HX */}
              <div className="bg-white rounded-xl border border-slate-200 p-3.5 space-y-2">
                <div className="text-[15px] font-black text-[#1B263B]">2. Biểu đồ nhiệt độ sôi các Hydrogen halide (HX):</div>
                <svg viewBox="0 0 360 182" className="w-full h-auto" role="img" aria-label="Biểu đồ nhiệt độ sôi HF, HCl, HBr, HI">
                  {/* Đường mốc 0 °C */}
                  <line x1="46" y1="68" x2="340" y2="68" stroke="#94A3B8" strokeWidth="1.3" strokeDasharray="4 3" />
                  <text x="40" y="72" textAnchor="end" fontSize="12" fontWeight="700" fill="#64748B">0°C</text>
                  {/* Trục đứng & trục ngang */}
                  <line x1="46" y1="16" x2="46" y2="152" stroke="#1B263B" strokeWidth="1.8" />
                  <line x1="46" y1="152" x2="344" y2="152" stroke="#1B263B" strokeWidth="1.8" />

                  {/* Đường nối 4 điểm: HF(+19.5 -> y=44), HCl(-85 -> y=132), HBr(-67 -> y=116), HI(-35 -> y=90) */}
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
                  HF sôi cao bất thường (+19,5 °C) do có liên kết hydrogen; từ HCl (−85 °C) đến HI (−35 °C) nhiệt độ sôi tăng đều theo tương tác van der Waals.
                </div>
              </div>

              {/* Cột phải: Thang tính acid ngược chiều độ bền liên kết + ăn mòn thủy tinh */}
              <div className="bg-white rounded-xl border border-slate-200 p-3.5 space-y-3 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="text-[15px] font-black text-[#1B263B]">
                    3. Thang tính acid ngược chiều độ bền liên kết H−X:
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
                          <span className="font-mono text-slate-600">E<sub>b</sub> = {row.eb}</span>
                        </div>
                        <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
                          <div className={`h-full rounded-full ${row.cls}`} style={{ width: `${row.pct}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="text-sm font-bold text-[#E84A27]">
                    Độ dài H−X tăng, E<sub>b</sub> giảm ⇒ Tính acid tăng: HF &lt; HCl &lt; HBr &lt; HI.
                  </div>
                </div>

                <div className="rounded-xl bg-amber-50 border border-amber-300 p-3 text-sm text-amber-950 leading-relaxed">
                  <b>Tính chất riêng của HF (ăn mòn thủy tinh):</b>{' '}
                  <span className="font-mono font-bold">SiO<sub>2</sub> + 4HF → SiF<sub>4</sub>↑ + 2H<sub>2</sub>O</span> ⇒ phải bảo quản HF trong chai nhựa.
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== BƯỚC 4: NHẬN BIẾT ION X- & TÍNH KHỬ VỚI H2SO4 ĐẶC ==================== */}
        {step === 4 && (
          <div className="space-y-3.5">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
              {/* Hình 4 ống nghiệm thủy tinh có pipet nhỏ AgNO3 */}
              <div className="bg-white rounded-xl border border-slate-200 p-3.5 space-y-2">
                <div className="text-[15px] font-black text-[#1B263B]">
                  1. Nhận biết 4 ion Halide (X<sup>−</sup>) bằng dung dịch AgNO<sub>3</sub>:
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
                      {/* Pipet nhỏ giọt AgNO3 phía trên */}
                      <path d={`M ${t.x - 4} 22 L ${t.x + 4} 22 L ${t.x + 1.5} 38 L ${t.x - 1.5} 38 Z`} fill="#E2E8F0" stroke="#64748B" strokeWidth="1.2" />
                      <circle cx={t.x} cy="45" r="2.6" fill="#38BDF8" />
                      <text x={t.x} y="15" textAnchor="middle" fontSize="13" fontWeight="900" fill="#1B263B">{t.lbl}</text>

                      {/* Dung dịch trong suốt + lớp kết tủa lắng đáy */}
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

                      {/* Ống nghiệm thủy tinh */}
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
                <div className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-[13.5px] text-slate-700 leading-relaxed">
                  Nhỏ dung dịch AgNO<sub>3</sub> tạo kết tủa bạc halide đậm màu dần từ trắng sữa (AgCl) → vàng nhạt (AgBr) → vàng đậm (AgI); riêng AgF tan hoàn toàn.
                </div>
              </div>

              {/* Hình 3 ống nghiệm muối rắn + H2SO4 đặc */}
              <div className="bg-white rounded-xl border border-slate-200 p-3.5 space-y-2">
                <div className="text-[15px] font-black text-[#1B263B]">
                  2. Muối rắn + H<sub>2</sub>SO<sub>4</sub> đặc (Tính khử: Cl<sup>−</sup> &lt; Br<sup>−</sup> &lt; I<sup>−</sup>):
                </div>
                <svg viewBox="0 0 420 198" className="w-full h-auto" role="img" aria-label="3 ống nghiệm muối rắn NaCl, NaBr, NaI tác dụng với H2SO4 đặc">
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

                      {/* Làn khói / hơi bay lên miệng ống đúng màu thực tế */}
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

                      {/* Nội dung bên trong ống */}
                      <g clipPath={`url(#h2so4-clip-${idx})`}>
                        {/* Hơi phía trên mặt thoáng */}
                        {t.mode === 'br2' && <rect x={t.x - 22} y="48" width="44" height="40" fill="#9A3412" opacity="0.55" />}
                        {t.mode === 'i2' && <rect x={t.x - 22} y="48" width="44" height="40" fill="#581C87" opacity="0.6" />}

                        {/* Lớp dung dịch */}
                        <path
                          d={`M ${t.x - 22} 86 Q ${t.x} 91 ${t.x + 22} 86 L ${t.x + 22} 145 L ${t.x - 22} 145 Z`}
                          fill={t.mode === 'hcl' ? '#F1F5F9' : t.mode === 'br2' ? '#FDBA74' : '#DDD6FE'}
                          opacity="0.9"
                        />

                        {/* Tinh thể muối rắn trắng (và I2 tím đen cho ống NaI) dưới đáy */}
                        <path
                          d={`M ${t.x - 20} 124 Q ${t.x} 118 ${t.x + 20} 124 L ${t.x + 20} 146 L ${t.x - 20} 146 Z`}
                          fill={t.mode === 'i2' ? '#3B0764' : '#FFFFFF'}
                          stroke="#94A3B8"
                          strokeWidth="1"
                        />

                        {/* Bọt khí sủi lên */}
                        <circle cx={t.x - 6} cy="112" r="3" fill="#FFFFFF" stroke="#64748B" strokeWidth="1" />
                        <circle cx={t.x + 7} cy="100" r="3.4" fill="#FFFFFF" stroke="#64748B" strokeWidth="1" />
                        <circle cx={t.x} cy="92" r="2.6" fill="#FFFFFF" stroke="#64748B" strokeWidth="1" />
                      </g>

                      {/* Thân ống nghiệm thủy tinh */}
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
                  {/* Nhãn phụ chuẩn S⁺⁶ → S⁺⁴ và S⁺⁶ → S⁻² */}
                  <text x="74" y="185" textAnchor="middle" fontSize="12" fontWeight="700" fill="#475569">Trao đổi · khói trắng</text>
                  <text x="210" y="185" textAnchor="middle" fontSize="12" fontWeight="700" fill="#9A3412">
                    S<tspan dy="-4" fontSize="9.5">+6</tspan><tspan dy="4"> → S</tspan><tspan dy="-4" fontSize="9.5">+4</tspan><tspan dy="4"> · hơi nâu đỏ</tspan>
                  </text>
                  <text x="346" y="185" textAnchor="middle" fontSize="12" fontWeight="700" fill="#581C87">
                    S<tspan dy="-4" fontSize="9.5">+6</tspan><tspan dy="4"> → S</tspan><tspan dy="-4" fontSize="9.5">−2</tspan><tspan dy="4"> · hơi tím đen</tspan>
                  </text>
                </svg>
                <div className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-[13.5px] text-slate-700 leading-relaxed">
                  Cl<sup>−</sup> không khử được H<sub>2</sub>SO<sub>4</sub> đặc (chỉ sinh khí HCl); Br<sup>−</sup> khử S<sup>+6</sup> xuống S<sup>+4</sup> (SO<sub>2</sub>) kèm hơi Br<sub>2</sub> nâu đỏ; I<sup>−</sup> khử sâu xuống S<sup>−2</sup> (H<sub>2</sub>S) kèm tinh thể và hơi I<sub>2</sub> tím đen.
                </div>
              </div>
            </div>

            <div className="rounded-xl bg-amber-50 border border-amber-300 p-3.5 space-y-2 text-sm text-amber-950 leading-relaxed">
              <div>
                <b>Chốt bẫy điều chế HX:</b> Chỉ điều chế được <b>HF, HCl</b> bằng phương pháp sulfate (H<sub>2</sub>SO<sub>4</sub> đặc); muốn điều chế <b>HBr, HI</b> phải dùng acid không có tính oxi hóa như <b>H<sub>3</sub>PO<sub>4</sub> đặc</b>.
              </div>
              <div>
                <b>Mở rộng hay gặp:</b> Dung dịch <b>HBr / HI</b> để lâu ngoài không khí bị hóa sẫm do O<sub>2</sub> không khí oxi hóa (4HI + O<sub>2</sub> → 2I<sub>2</sub> + 2H<sub>2</sub>O). Phản ứng <span className="font-mono font-bold">I<sub>2</sub> + KI → KI<sub>3</sub></span> giúp iodine tan tốt trong nước và <b>không phải</b> phản ứng oxi hóa – khử.
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
