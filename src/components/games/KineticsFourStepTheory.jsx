import React, { useState } from 'react';
import { ArrowRight, AlertTriangle } from '../Icons';
import { DrH } from './EnthalpySevenStepTheory';
import { playSound } from '../../utils/helpers';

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
 * Đồ thị Hàng rào năng lượng hoạt hóa Ea (không lặp tiêu đề trong SVG, nhãn Ea' tách thoáng khỏi đường cong cam).
 */
export function CatalystActivationSvg() {
  return (
    <svg
      viewBox="0 0 600 220"
      className="w-full h-auto bg-white rounded-2xl border border-slate-200 p-2"
      role="img"
      aria-label="Giản đồ năng lượng hoạt hóa có xúc tác và không xúc tác"
      data-testid="ch6-step3-ea-svg"
    >
      <rect x="8" y="8" width="584" height="204" rx="14" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />

      {/* Trục tọa độ */}
      <line x1="60" y1="30" x2="60" y2="190" stroke="#475569" strokeWidth="1.8" />
      <polygon points="60,24 55,33 65,33" fill="#475569" />
      <text x="52" y="38" textAnchor="end" fontSize="10.5" fontWeight="800" fill="#1B263B">
        Thế năng
      </text>
      <line x1="60" y1="190" x2="568" y2="190" stroke="#475569" strokeWidth="1.8" />
      <polygon points="574,190 565,185 565,195" fill="#475569" />
      <text x="564" y="205" textAnchor="end" fontSize="10" fontWeight="700" fill="#475569">
        Tiến trình phản ứng
      </text>

      {/* Đường mức chất đầu & sản phẩm */}
      <line x1="78" y1="118" x2="388" y2="118" stroke="#94A3B8" strokeWidth="1.2" strokeDasharray="4 4" />
      <line x1="78" y1="118" x2="146" y2="118" stroke="#1B263B" strokeWidth="3.5" strokeLinecap="round" />
      <text x="112" y="135" textAnchor="middle" fontSize="11" fontWeight="900" fill="#1B263B">
        Chất đầu
      </text>

      <line x1="396" y1="168" x2="538" y2="168" stroke="#1B263B" strokeWidth="3.5" strokeLinecap="round" />
      <text x="468" y="184" textAnchor="middle" fontSize="11" fontWeight="900" fill="#1B263B">
        Sản phẩm
      </text>

      {/* Đường cong KHÔNG xúc tác (đỉnh cao) */}
      <path
        d="M 146 118 C 204 118, 224 38, 272 38 C 320 38, 354 168, 396 168"
        fill="none"
        stroke="#E84A27"
        strokeWidth="3.2"
      />

      {/* Đường cong CÓ xúc tác (đỉnh thấp hơn) */}
      <path
        d="M 146 118 C 204 118, 224 78, 272 78 C 320 78, 354 168, 396 168"
        fill="none"
        stroke="#10B981"
        strokeWidth="3.2"
        strokeDasharray="7 4"
      />

      {/* Mũi tên Ea không XT */}
      <line x1="252" y1="118" x2="252" y2="43" stroke="#E84A27" strokeWidth="2" />
      <polygon points="252,38 247,46 257,46" fill="#E84A27" />
      <rect x="116" y="42" width="114" height="22" rx="6" fill="#FFF7ED" stroke="#FB923C" />
      <text x="173" y="57" textAnchor="middle" fontSize="10.2" fontWeight="900" fill="#C2410C">
        E<tspan dy="2.5" fontSize="7.8">a</tspan><tspan dy="-2.5"> (không XT)</tspan>
      </text>

      {/* Mũi tên Ea' có XT + đường dẫn ngắn sang phải hoàn toàn tách khỏi đường cong cam */}
      <line x1="286" y1="118" x2="286" y2="83" stroke="#059669" strokeWidth="2" />
      <polygon points="286,78 281,86 291,86" fill="#059669" />
      <line x1="292" y1="78" x2="394" y2="56" stroke="#059669" strokeWidth="1.5" strokeDasharray="3 2" />
      <circle cx="292" cy="78" r="3" fill="#059669" />
      <rect x="394" y="42" width="174" height="26" rx="7" fill="#ECFDF5" stroke="#34D399" />
      <text x="481" y="59" textAnchor="middle" fontSize="10.2" fontWeight="900" fill="#047857">
        E<tspan dy="2.5" fontSize="7.8">a</tspan><tspan dy="-2.5">&apos; (có XT · Thấp hơn)</tspan>
      </text>

      {/* Khoảng ΔrH° giữ nguyên */}
      <line x1="424" y1="118" x2="424" y2="163" stroke="#2563EB" strokeWidth="2" />
      <polygon points="424,168 419,159 429,159" fill="#2563EB" />
      <line x1="388" y1="118" x2="444" y2="118" stroke="#60A5FA" strokeWidth="1" strokeDasharray="3 3" />
      <rect x="434" y="129" width="144" height="24" rx="6" fill="#EFF6FF" stroke="#60A5FA" />
      <text x="506" y="145" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#1D4ED8">
        ΔᵣH°₂₉₈ KHÔNG ĐỔI
      </text>
    </svg>
  );
}

/**
 * Đồ thị động học C(t) và V(t) đã fix triệt để mọi lỗi đè chữ.
 */
export function KineticsCurveSvg() {
  return (
    <svg
      viewBox="0 0 650 222"
      className="w-full h-auto bg-white rounded-2xl border border-slate-200 p-2"
      role="img"
      aria-label="Đồ thị động học nồng độ và thể tích khí theo thời gian"
      data-testid="ch6-step4-curve-svg"
    >
      <rect x="6" y="6" width="638" height="210" rx="14" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />

      {/* Biểu đồ trái: Chất tham gia vs Sản phẩm */}
      <g>
        <rect x="16" y="14" width="300" height="194" rx="12" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.2" />
        <text x="166" y="32" textAnchor="middle" fontSize="11" fontWeight="900" fill="#1B263B">
          Biến thiên Nồng độ theo thời gian (t)
        </text>
        <line x1="46" y1="44" x2="46" y2="178" stroke="#64748B" strokeWidth="1.5" />
        <polygon points="46,39 42,47 50,47" fill="#64748B" />
        <text x="39" y="51" textAnchor="end" fontSize="9.5" fontWeight="800" fill="#475569">
          C
        </text>
        <line x1="46" y1="178" x2="300" y2="178" stroke="#64748B" strokeWidth="1.5" />
        <polygon points="305,178 297,174 297,182" fill="#64748B" />
        {/* Nhãn t (thời gian) sát mũi tên cuối trục hoành bên phải */}
        <text x="304" y="196" textAnchor="end" fontSize="9.2" fontWeight="700" fill="#64748B">
          t (thời gian)
        </text>

        {/* Chất tham gia giảm dần rồi đi ngang từ đúng t_dừng (x = 192) */}
        <path d="M 50 60 Q 98 152 192 152 L 288 152" fill="none" stroke="#E84A27" strokeWidth="3" strokeLinecap="round" />
        {/* Nhãn Chất đầu đặt gọn ở khoảng trống bên phải (trên nhánh ngang màu cam, dưới đường xanh lá) */}
        <rect x="198" y="114" width="106" height="19" rx="5" fill="#FFF7ED" stroke="#FDBA74" strokeWidth="1" />
        <text x="251" y="126.8" textAnchor="middle" fontSize="9.3" fontWeight="900" fill="#C2410C">
          Chất đầu (giảm dần)
        </text>

        {/* Sản phẩm tăng dần rồi đi ngang song song trục hoành từ đúng t_dừng (x = 192) */}
        <path d="M 50 176 Q 98 72 192 72 L 288 72" fill="none" stroke="#059669" strokeWidth="3" strokeLinecap="round" />
        <text x="164" y="60" fontSize="9.8" fontWeight="900" fill="#047857">
          Sản phẩm (tăng → ngang)
        </text>

        {/* Đường nét đứt t_dừng dừng gọn tại đúng đường ngang xanh lá (y = 72) */}
        <line x1="192" y1="72" x2="192" y2="178" stroke="#94A3B8" strokeWidth="1.2" strokeDasharray="4 3" />
        <text x="192" y="196" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#475569">
          t<tspan dy="2.5" fontSize="6.8">dừng</tspan><tspan dy="-2.5"> (v = 0)</tspan>
        </text>
      </g>

      {/* Biểu đồ phải: Zn bột / MnO2 vs Zn hạt / Fe2O3 */}
      <g>
        <rect x="334" y="14" width="300" height="194" rx="12" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.2" />
        <text x="484" y="32" textAnchor="middle" fontSize="11" fontWeight="900" fill="#1B263B">
          Zn bột / MnO₂ vs Zn hạt / Fe₂O₃ (Cùng lượng)
        </text>
        <line x1="368" y1="44" x2="368" y2="178" stroke="#64748B" strokeWidth="1.5" />
        <polygon points="368,39 364,47 372,47" fill="#64748B" />
        <text x="361" y="51" textAnchor="end" fontSize="9.5" fontWeight="800" fill="#475569">
          V khí
        </text>
        <line x1="368" y1="178" x2="616" y2="178" stroke="#64748B" strokeWidth="1.5" />
        <polygon points="621,178 613,174 613,182" fill="#64748B" />
        <text x="618" y="196" textAnchor="end" fontSize="9.2" fontWeight="700" fill="#64748B">
          t (thời gian)
        </text>

        {/* Đường cực đại chung */}
        <line x1="368" y1="74" x2="612" y2="74" stroke="#64748B" strokeWidth="1.2" strokeDasharray="4 3" />
        <text x="562" y="65" textAnchor="middle" fontSize="9.3" fontWeight="900" fill="#334155">
          V<tspan dy="2.5" fontSize="7.3">max</tspan><tspan dy="-2.5"> BẰNG NHAU</tspan>
        </text>

        {/* Zn bột / MnO2 nhanh (dốc đứng) */}
        <path d="M 370 176 Q 396 80 452 74 L 608 74" fill="none" stroke="#E84A27" strokeWidth="3" strokeLinecap="round" />
        {/* Nhãn cam đặt gọn góc trên-trái phía trên đường đỏ (trái Vmax), có nét chỉ ngắn xuống đường đỏ */}
        <rect x="374" y="42" width="116" height="18" rx="5" fill="#FFF7ED" stroke="#FDBA74" strokeWidth="1" />
        <text x="432" y="54.2" textAnchor="middle" fontSize="8.8" fontWeight="900" fill="#C2410C">
          Zn bột / MnO₂ (Nhanh)
        </text>
        <line x1="418" y1="60" x2="408" y2="97.6" stroke="#E84A27" strokeWidth="1.4" strokeDasharray="3 2" />
        <circle cx="408" cy="97.6" r="2.8" fill="#E84A27" />

        {/* Zn hạt / Fe2O3 chậm (thoải hơn nhưng về cùng Vmax) */}
        <path d="M 370 176 Q 470 144 568 77 L 608 74" fill="none" stroke="#2563EB" strokeWidth="2.8" strokeDasharray="6 3" strokeLinecap="round" />
        <rect x="492" y="144" width="120" height="19" rx="5" fill="#EFF6FF" stroke="#93C5FD" strokeWidth="1" />
        <text x="552" y="156.8" textAnchor="middle" fontSize="9" fontWeight="900" fill="#1D4ED8">
          Zn hạt / Fe₂O₃ (Chậm)
        </text>
      </g>
    </svg>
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
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#E84A27]">
              Hóa học 10 KNTT · Chương 6 · Tốc độ phản ứng
            </div>
            <h3 className="text-base sm:text-lg font-black text-[#1B263B]" data-testid="ch6-step-title">
              {curMeta.title}
            </h3>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              data-testid="ch6-prev-step"
              disabled={step === 1}
              onClick={() => goStep(step - 1)}
              className="px-3 py-1.5 rounded-xl text-xs font-bold border border-slate-200 bg-slate-50 text-[#1B263B] hover:border-[#E84A27] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition"
            >
              ← Bước trước
            </button>
            <button
              type="button"
              data-testid="ch6-next-step"
              disabled={step === 4}
              onClick={() => goStep(step + 1)}
              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-[#1B263B] text-white hover:bg-[#273856] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition"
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
                className={`px-3 py-2 rounded-xl border text-left transition cursor-pointer flex items-center gap-2 min-w-0 ${
                  active
                    ? 'bg-[#E84A27] text-white border-[#E84A27] shadow-xs'
                    : 'bg-slate-50 text-[#1B263B] border-slate-200 hover:border-[#E84A27]'
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-md text-[11px] font-black flex items-center justify-center shrink-0 ${
                    active ? 'bg-white text-[#E84A27]' : 'bg-[#1B263B] text-amber-300'
                  }`}
                >
                  {s.id}
                </span>
                <span className="text-xs font-bold truncate">{s.short}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* NỘI DUNG TỪNG BƯỚC */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-xs" data-testid={`ch6-step-content-${step}`}>
        {/* BƯỚC 1: Tốc độ trung bình & Định luật tác dụng khối lượng */}
        {step === 1 && (
          <div className="space-y-3.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
              {/* Khung công thức 1: Tốc độ trung bình */}
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2.5">
                <div className="font-black text-[#1B263B]">
                  1. Công thức Tốc độ trung bình (aA + bB → mM + pP)
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-3 font-mono font-black text-[#E84A27] flex flex-wrap items-center justify-center gap-2 text-xs sm:text-sm">
                  <span>
                    v<sub>tb</sub> =
                  </span>
                  <span>−</span>
                  <span className="inline-flex flex-col items-center leading-none">
                    <span className="border-b border-[#E84A27] w-full text-center px-1 pb-0.5">1</span>
                    <span className="pt-0.5 px-1">a</span>
                  </span>
                  <span>·</span>
                  <span className="inline-flex flex-col items-center leading-none">
                    <span className="border-b border-[#E84A27] w-full text-center px-1 pb-0.5">
                      ΔC<sub>A</sub>
                    </span>
                    <span className="pt-0.5 px-1">Δt</span>
                  </span>
                  <span>= +</span>
                  <span className="inline-flex flex-col items-center leading-none">
                    <span className="border-b border-[#E84A27] w-full text-center px-1 pb-0.5">1</span>
                    <span className="pt-0.5 px-1">p</span>
                  </span>
                  <span>·</span>
                  <span className="inline-flex flex-col items-center leading-none">
                    <span className="border-b border-[#E84A27] w-full text-center px-1 pb-0.5">
                      ΔC<sub>P</sub>
                    </span>
                    <span className="pt-0.5 px-1">Δt</span>
                  </span>
                </div>
                <p className="text-xs text-slate-600">
                  Chất tham gia giảm nồng độ nên đặt dấu <b>(−)</b>, sản phẩm tăng nồng độ nên đặt dấu <b>(+)</b> để tốc độ v<sub>tb</sub> luôn dương.
                </p>
              </div>

              {/* Khung công thức 2: Định luật tác dụng khối lượng */}
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2.5">
                <div className="font-black text-[#1B263B]">2. Định luật tác dụng khối lượng (phản ứng đơn giản)</div>
                <div className="bg-white border border-slate-200 rounded-xl p-3 font-mono font-black text-[#1B263B] text-center text-sm sm:text-base">
                  v = k · C<sub>A</sub>
                  <sup>a</sup> · C<sub>B</sub>
                  <sup>b</sup>
                </div>
                <div className="text-xs text-slate-600 space-y-1">
                  <div>
                    • Hằng số tốc độ <b>k</b> chỉ phụ thuộc <b>nhiệt độ</b> và <b>bản chất chất</b> (không phụ thuộc nồng độ).
                  </div>
                  <div>
                    • <b>Không viết chất rắn (s)</b> vào biểu thức tốc độ v.
                  </div>
                  <div>
                    • Với <b>phản ứng phức tạp</b> (nhiều giai đoạn), số mũ <b>m, n</b> trong{' '}
                    <span className="font-mono font-bold text-[#1B263B]">
                      v = k · C<sub>A</sub><sup>m</sup> · C<sub>B</sub><sup>n</sup>
                    </span>{' '}
                    được xác định từ bảng thực nghiệm, có thể khác hệ số trong phương trình.
                  </div>
                </div>
              </div>
            </div>

            {/* Ví dụ tính nhanh + Cảnh báo lỗi hay gặp */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5 text-xs">
              <div className="rounded-xl bg-emerald-50/80 border border-emerald-200 p-3.5 space-y-1">
                <div className="font-black text-emerald-900">Ví dụ tính nhanh:</div>
                <div className="font-mono font-bold text-[#1B263B]">
                  2NO(g) + O<sub>2</sub>(g) → 2NO<sub>2</sub>(g) &nbsp;⇒&nbsp; v = k · C(NO)<sup>2</sup> · C(O<sub>2</sub>)
                </div>
                <div className="text-emerald-950">
                  • Tăng nồng độ NO lên 2 lần (giữ nguyên O<sub>2</sub>) ⇒ tốc độ tăng <b>2<sup>2</sup> = 4 lần</b>.
                </div>
              </div>

              <div className="rounded-xl bg-amber-50 border border-amber-300 p-3.5 flex items-start gap-2 text-amber-950 font-semibold">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>
                  <b>Lỗi hay gặp:</b> Tăng gấp đôi thể tích dung dịch nhưng giữ nguyên nồng độ <b>[HCl] = 1 M</b> ⇒ tốc độ ban đầu <b>không đổi</b>!
                </span>
              </div>
            </div>
          </div>
        )}

        {/* BƯỚC 2: 5 Yếu tố ảnh hưởng & Hệ số nhiệt độ Van't Hoff */}
        {step === 2 && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start text-xs">
            {/* Bảng tóm tắt 5 yếu tố */}
            <div className="lg:col-span-7 rounded-xl border border-slate-200 overflow-hidden">
              <div className="px-3.5 py-2.5 bg-[#1B263B] text-white font-black text-xs sm:text-sm">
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
                    <span className="font-black text-[#1B263B] sm:w-44 shrink-0">{row.name}</span>
                    <span className="text-slate-700">{row.effect}</span>
                  </div>
                ))}
              </div>

              {/* Ma trận 5 yếu tố × 3 trạng thái */}
              <div className="border-t border-slate-200 bg-slate-50 p-3 space-y-1.5" data-testid="ch6-factors-state-matrix">
                <div className="font-black text-[#1B263B]">
                  Mức độ ảnh hưởng theo trạng thái chất tham gia:
                </div>
                <div className="overflow-x-auto bg-white rounded-xl border border-slate-200">
                  <table className="w-full text-center border-collapse text-[11px]">
                    <thead>
                      <tr className="bg-slate-100 text-[#1B263B]">
                        <th className="p-1.5 text-left font-extrabold">Yếu tố</th>
                        <th className="p-1.5 font-extrabold">Chất khí (g)</th>
                        <th className="p-1.5 font-extrabold">Dung dịch / Lỏng</th>
                        <th className="p-1.5 font-extrabold">Chất rắn (s)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-bold">
                      {[
                        ['Nồng độ (C)', '↑', '↑', '✕'],
                        ['Áp suất (P)', '↑', '✕', '✕'],
                        ['Nhiệt độ (T)', '↑', '↑', '↑'],
                        ['Diện tích bề mặt (S)', '✕', '✕', '↑'],
                        ['Chất xúc tác (XT)', '↑', '↑', '↑'],
                      ].map(([label, g, l, s]) => (
                        <tr key={label}>
                          <td className="p-1.5 text-left text-[#1B263B]">{label}</td>
                          <td className={`p-1.5 ${g === '↑' ? 'text-emerald-700' : 'text-slate-400'}`}>{g}</td>
                          <td className={`p-1.5 ${l === '↑' ? 'text-emerald-700' : 'text-slate-400'}`}>{l}</td>
                          <td className={`p-1.5 ${s === '↑' ? 'text-emerald-700' : 'text-slate-400'}`}>{s}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="text-[11px] font-semibold text-amber-900 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5">
                  <b>Lưu ý:</b> Nồng độ không ảnh hưởng chất rắn; Áp suất chỉ ảnh hưởng khi <b>CHẤT THAM GIA</b> có chất khí.
                </div>
              </div>
            </div>

            {/* Công thức Van't Hoff + Ví dụ tỉ lệ nghịch */}
            <div className="lg:col-span-5 space-y-3">
              <div className="rounded-xl bg-orange-50/80 border border-orange-200 p-4 space-y-2.5">
                <div className="font-black text-[#E84A27] text-sm">Hệ số nhiệt độ Van&apos;t Hoff (γ)</div>
                <div className="bg-white border border-orange-200 rounded-xl p-3 font-mono font-black text-[#1B263B] flex flex-wrap items-center justify-center gap-2 text-sm">
                  <span className="inline-flex flex-col items-center leading-none">
                    <span className="border-b border-[#1B263B] w-full text-center px-1 pb-0.5">
                      v<sub>2</sub>
                    </span>
                    <span className="pt-0.5 px-1">
                      v<sub>1</sub>
                    </span>
                  </span>
                  <span>=</span>
                  <span className="inline-flex flex-col items-center leading-none">
                    <span className="border-b border-[#1B263B] w-full text-center px-1 pb-0.5">
                      t<sub>1</sub>
                    </span>
                    <span className="pt-0.5 px-1">
                      t<sub>2</sub>
                    </span>
                  </span>
                  <span>=</span>
                  <span className="inline-flex items-start text-[#E84A27]">
                    <span className="text-lg leading-none">γ</span>
                    <span className="inline-flex flex-col items-center leading-none text-[10px] -mt-1.5 ml-0.5">
                      <span className="border-b border-[#E84A27] w-full text-center px-1 pb-0.5 whitespace-nowrap">
                        T<sub>2</sub> − T<sub>1</sub>
                      </span>
                      <span className="pt-0.5 px-1">10</span>
                    </span>
                  </span>
                </div>
                <div className="text-slate-700">
                  Mỗi khi tăng thêm 10 °C, tốc độ phản ứng tăng lên <b>γ lần</b> (thường γ = 2 – 4).
                </div>
              </div>

              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-1">
                <div className="font-black text-[#1B263B]">Ví dụ tỉ lệ nghịch giữa tốc độ và thời gian:</div>
                <div>
                  • Cho <b>γ = 3</b>, tăng nhiệt độ thêm <b>20 °C</b> (T<sub>2</sub> − T<sub>1</sub> = 20):
                </div>
                <div>
                  ⇒ Tốc độ tăng <b>3<sup>2</sup> = 9 lần</b> ⇒ thời gian hoàn thành <b>giảm 9 lần</b>: <b>27 phút → 3 phút</b>.
                </div>
              </div>
            </div>
          </div>
        )}

        {/* BƯỚC 3: Hàng rào Ea & Chất xúc tác */}
        {step === 3 && (
          <div className="space-y-3.5" data-testid="tk-theory-detail-c6_catalyst">
            <CatalystActivationSvg />
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 space-y-1.5 text-xs text-amber-950 leading-relaxed">
              <div className="font-black">⚠️ Lưu ý dễ nhầm: Tia lửa điện CÓ PHẢI chất xúc tác?</div>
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
            <KineticsCurveSvg />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-700 leading-relaxed">
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-1">
                <div className="font-black text-[#1B263B]">1. Phân biệt đường Chất đầu vs Sản phẩm</div>
                <div>
                  • Đường <b>Chất tham gia</b> đi xuống rồi thoải dần; đường <b>Sản phẩm</b> xuất phát từ 0 đi lên rồi <b>nằm ngang (v = 0)</b> khi phản ứng kết thúc.
                </div>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-1">
                <div className="font-black text-[#1B263B]">
                  2. Độ dốc vs Điểm dừng cực đại V<sub>max</sub>
                </div>
                <div>
                  • <b>Zn bột</b> (diện tích tiếp xúc lớn) hay xúc tác tốt hơn (<b>MnO<sub>2</sub></b> so với <b>Fe<sub>2</sub>O<sub>3</sub></b>) chỉ làm đường cong dốc hơn (về đích sớm hơn), <b>tổng V<sub>max</sub> cuối không đổi</b> nếu cùng lượng chất ban đầu!
                </div>
              </div>
            </div>

            {onStartPractice && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={onStartPractice}
                  className="px-4 py-2.5 rounded-xl bg-[#E84A27] hover:bg-[#d13f1e] text-white text-xs sm:text-sm font-extrabold cursor-pointer inline-flex items-center gap-1.5 shadow-xs transition"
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
