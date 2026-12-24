import React, { useState } from 'react';
import { playSound } from '../../utils/helpers';

const CH4_STEPS = [
  { id: 1, short: '4 Quy tắc & Ngoại lệ', title: 'Bước 1 — 4 Quy tắc gốc & Ngoại lệ số oxi hóa' },
  { id: 2, short: 'Nhận diện & Vai trò', title: 'Bước 2 — Nhận diện phản ứng Oxi hóa – Khử & Vai trò chất' },
  { id: 3, short: '4 Bước thăng bằng e', title: 'Bước 3 — 4 Bước thăng bằng electron' },
  { id: 4, short: '4 Lỗi hay gặp', title: 'Bước 4 — 4 Lỗi hay gặp khi cân bằng' },
];

export default function RedoxTheoryFourStep({ soundEnabled = true }) {
  const [step, setStep] = useState(1);
  const goStep = (n) => {
    setStep(Math.max(1, Math.min(4, n)));
    playSound('click', soundEnabled);
  };
  const cur = CH4_STEPS[step - 1];

  return (
    <div
      data-testid="balance-ch4-theory-panel"
      className="px-4 pb-4 pt-3 border-t border-slate-100 space-y-3 text-xs"
    >
      {/* Thanh Stepper 1 -> 4 */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#E84A27]">
            Hóa học 10 KNTT · Chương 4 · Phản ứng Oxi hóa – Khử
          </div>
          <div className="text-sm sm:text-base font-black text-[#1B263B]" data-testid="ch4-step-title">
            {cur.title}
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            data-testid="ch4-prev-step"
            disabled={step === 1}
            onClick={() => goStep(step - 1)}
            className="px-2.5 py-1.5 rounded-xl text-xs font-bold border border-slate-200 bg-slate-50 text-[#1B263B] hover:border-[#E84A27] disabled:opacity-40 cursor-pointer transition"
          >
            ← Bước trước
          </button>
          <button
            type="button"
            data-testid="ch4-next-step"
            disabled={step === 4}
            onClick={() => goStep(step + 1)}
            className="px-2.5 py-1.5 rounded-xl text-xs font-bold bg-[#1B263B] text-white hover:bg-[#273856] disabled:opacity-40 cursor-pointer transition"
          >
            Bước tiếp →
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-1.5" data-testid="ch4-stepper-bar">
        {CH4_STEPS.map((s) => {
          const active = s.id === step;
          return (
            <button
              key={s.id}
              type="button"
              data-testid={`ch4-step-btn-${s.id}`}
              onClick={() => goStep(s.id)}
              className={`px-2.5 py-2 rounded-xl border text-left transition cursor-pointer flex items-center gap-2 min-w-0 ${
                active
                  ? 'bg-[#E84A27] text-white border-[#E84A27] shadow-2xs'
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

      {/* NỘI DUNG TỪNG BƯỚC */}
      <div className="bg-slate-50/70 rounded-xl border border-slate-200 p-3.5" data-testid={`ch4-step-content-${step}`}>
        {/* BƯỚC 1: 4 Quy tắc gốc & Ngoại lệ */}
        {step === 1 && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
            <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-3 space-y-1.5 text-slate-700 leading-relaxed">
              <div className="font-black text-[#1B263B]">4 Quy tắc xác định số oxi hóa (chuẩn KNTT):</div>
              <div>
                <b>1. Đơn chất:</b> Số oxi hóa luôn bằng <b>0</b> (VD: Na<sup>0</sup>, O<sub>2</sub><sup>0</sup>, Cl<sub>2</sub><sup>0</sup>).
              </div>
              <div>
                <b>2. Tổng số oxi hóa:</b> Trong phân tử trung hòa tổng bằng <b>0</b>; trong ion bằng chính <b>điện tích ion</b> đó.
              </div>
              <div>
                <b>3. Nguyên tố cố định trong hợp chất:</b> Nhóm IA = <b>+1</b>, nhóm IIA = <b>+2</b>, Al = <b>+3</b>, F = <b>−1</b>.
              </div>
              <div>
                <b>4. Hydrogen &amp; Oxygen:</b> Trong đa số hợp chất, H = <b>+1</b> và O = <b>−2</b> (trừ các ngoại lệ bên phải).
              </div>

              {/* Bảng đối chiếu dấu số oxh vs điện tích ion */}
              <div className="grid grid-cols-2 gap-2 pt-1.5">
                <div className="rounded-lg bg-orange-50 border border-orange-200 p-2">
                  <div className="font-black text-[#E84A27]">Số oxi hóa (Dấu TRƯỚC)</div>
                  <div className="font-mono font-bold text-[#1B263B] mt-0.5">+2, +3, −1, −2, +8/3</div>
                </div>
                <div className="rounded-lg bg-blue-50 border border-blue-200 p-2">
                  <div className="font-black text-blue-800">Điện tích ion (Số TRƯỚC)</div>
                  <div className="font-mono font-bold text-[#1B263B] mt-0.5">
                    Fe<sup>2+</sup>, Fe<sup>3+</sup>, Cl<sup>−</sup>, O<sup>2−</sup>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 bg-amber-50 rounded-xl border border-amber-200 p-3 space-y-2 text-amber-950">
              <div className="font-black text-amber-900">6 Ngoại lệ số oxi hóa hay thi:</div>
              <div className="grid grid-cols-2 gap-1.5 font-mono">
                {[
                  { f: <>OF<sub>2</sub></>, note: 'O = +2' },
                  { f: <>H<sub>2</sub>O<sub>2</sub></>, note: 'O = −1' },
                  { f: <>KO<sub>2</sub></>, note: 'O = −1/2' },
                  { f: 'NaH', note: 'H = −1' },
                  { f: <>FeS<sub>2</sub></>, note: 'Fe +2, S −1' },
                  { f: <>Fe<sub>3</sub>O<sub>4</sub></>, note: 'Fe = +8/3' },
                ].map((ex, i) => (
                  <div key={i} className="bg-white rounded-lg border border-amber-200 px-2.5 py-1.5 flex items-center justify-between gap-1">
                    <span className="font-bold text-[#1B263B]">{ex.f}</span>
                    <span className="font-extrabold text-[#E84A27]">{ex.note}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* BƯỚC 2: Nhận diện & Vai trò chất */}
        {step === 2 && (
          <div className="space-y-3">
            <div className="rounded-xl bg-[#1B263B] text-white px-3.5 py-2 flex flex-wrap items-center justify-between gap-2">
              <span className="font-black text-amber-300 text-xs sm:text-sm">
                Thần chú: &ldquo;Khử cho — O nhận&rdquo;
              </span>
              <span className="text-slate-200 text-xs">
                Phản ứng Oxi hóa – Khử ⇔ có sự <b>thay đổi số oxi hóa</b> của ít nhất 1 nguyên tố
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="bg-white rounded-xl border border-orange-200 p-3 space-y-1">
                <div className="font-black text-[#E84A27]">Chất khử (bị oxi hóa)</div>
                <div>• <b>Nhường</b> electron (cho e).</div>
                <div>• Số oxi hóa <b>TĂNG</b> sau phản ứng.</div>
                <div>• Tham gia <b>quá trình oxi hóa</b>.</div>
              </div>
              <div className="bg-white rounded-xl border border-blue-200 p-3 space-y-1">
                <div className="font-black text-blue-800">Chất oxi hóa (bị khử)</div>
                <div>• <b>Nhận</b> electron.</div>
                <div>• Số oxi hóa <b>GIẢM</b> sau phản ứng.</div>
                <div>• Tham gia <b>quá trình khử</b>.</div>
              </div>
            </div>

            <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-amber-950 space-y-1">
              <div className="font-black text-amber-900">
                Mẹo nhanh: Xác định chất vừa có tính oxi hóa, vừa có tính khử
              </div>
              <div>
                Chất chứa nguyên tố đang ở <b>số oxi hóa trung gian</b> (có thể tăng hoặc giảm) hoặc chứa 2 nguyên tố ở hai mức cực trị đối lập:
                <span className="font-mono font-bold text-[#1B263B] ml-1">
                  Cl<sub>2</sub> (0), S (0), SO<sub>2</sub> (+4), FeO / Fe<sup>2+</sup> (+2), HCl (H<sup>+</sup> oxi hóa, Cl<sup>−</sup> khử)
                </span>.
              </div>
            </div>

            <div className="rounded-xl bg-slate-100 border border-slate-200 p-3 text-slate-800">
              <b>Mẹo nhận diện nhanh phản ứng KHÔNG phải Oxi hóa – Khử:</b> Phản ứng trao đổi ion (
              <span className="font-mono font-bold">
                AgNO<sub>3</sub> + BaCl<sub>2</sub> → AgCl↓ + Ba(NO<sub>3</sub>)<sub>2</sub>
              </span>
              ), phản ứng trung hòa acid–base, nhiệt phân{' '}
              <span className="font-mono font-bold">CaCO<sub>3</sub></span>, hoặc{' '}
              <span className="font-mono font-bold">
                4HF + SiO<sub>2</sub> → SiF<sub>4</sub> + 2H<sub>2</sub>O
              </span>{' '}
              (mọi nguyên tố giữ nguyên số oxi hóa).
            </div>
          </div>
        )}

        {/* BƯỚC 3: 4 Bước thăng bằng electron qua ví dụ Cu + HNO3 */}
        {step === 3 && (
          <div className="space-y-2.5">
            <div className="font-mono font-black text-center text-xs sm:text-sm bg-white border border-slate-200 rounded-xl py-2 px-3 text-[#1B263B]">
              Ví dụ chuẩn: Cu + HNO<sub>3</sub> → Cu(NO<sub>3</sub>)<sub>2</sub> + NO + H<sub>2</sub>O
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="bg-white rounded-xl border border-slate-200 p-3 space-y-1">
                <div className="font-black text-[#1B263B]">Bước 1 · Xác định số oxi hóa thay đổi</div>
                <div className="font-mono text-slate-700">
                  Cu<sup>0</sup> → Cu<sup>+2</sup> (tăng ⇒ chất khử) · N<sup>+5</sup> → N<sup>+2</sup> (giảm ⇒ chất oxi hóa)
                </div>
              </div>
              <div className="bg-white rounded-xl border border-slate-200 p-3 space-y-1">
                <div className="font-black text-[#1B263B]">Bước 2 · Viết quá trình nhường – nhận e</div>
                <div className="font-mono text-slate-700">
                  Cu<sup>0</sup> → Cu<sup>+2</sup> + 2e &nbsp;|&nbsp; N<sup>+5</sup> + 3e → N<sup>+2</sup>
                </div>
              </div>
              <div className="bg-white rounded-xl border border-slate-200 p-3 space-y-1">
                <div className="font-black text-[#1B263B]">Bước 3 · Nhân chéo thăng bằng (Σe nhường = Σe nhận)</div>
                <div className="font-mono text-slate-700">
                  <b>3 ×</b> (Cu<sup>0</sup> → Cu<sup>+2</sup> + 2e) · <b>2 ×</b> (N<sup>+5</sup> + 3e → N<sup>+2</sup>)
                </div>
              </div>
              <div className="bg-emerald-50 rounded-xl border border-emerald-200 p-3 space-y-1">
                <div className="font-black text-emerald-900">Bước 4 · Đặt hệ số &amp; cân môi trường / H<sub>2</sub>O</div>
                <div className="font-mono font-bold text-[#1B263B]">
                  3Cu + 8HNO<sub>3</sub> → 3Cu(NO<sub>3</sub>)<sub>2</sub> + 2NO + 4H<sub>2</sub>O
                </div>
              </div>
            </div>
          </div>
        )}

        {/* BƯỚC 4: 4 Lỗi hay gặp khi cân bằng */}
        {step === 4 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            <div className="bg-white rounded-xl border border-slate-200 p-3 space-y-1">
              <div className="font-black text-[#E84A27]">Lỗi 1 · Quên tách chất môi trường HNO<sub>3</sub> / HCl</div>
              <div className="text-slate-700">
                Trong <span className="font-mono font-bold">2KMnO<sub>4</sub> + 16HCl</span>: chỉ <b>10 HCl</b> làm chất khử tạo 5Cl<sub>2</sub>, còn <b>6 HCl</b> làm môi trường tạo muối! Tương tự <span className="font-mono font-bold">3Cu + 8HNO<sub>3</sub></span> có 2 oxi hóa, 6 môi trường.
              </div>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-3 space-y-1">
              <div className="font-black text-[#E84A27]">Lỗi 2 · Nhầm tỉ lệ tự oxi hóa – khử Cl<sub>2</sub> + KOH &amp; KO<sub>2</sub></div>
              <div className="text-slate-700">
                Trong <span className="font-mono font-bold">3Cl<sub>2</sub> + 6KOH (nóng) → 5KCl + KClO<sub>3</sub> + 3H<sub>2</sub>O</span>, Cl<sub>2</sub> vừa là chất khử vừa là chất oxi hóa theo tỉ lệ <b>1 : 5</b> (1 Cl lên +5, 5 Cl xuống −1). Trong <span className="font-mono font-bold">4KO<sub>2</sub> + 2CO<sub>2</sub></span>, 3 mol KO<sub>2</sub> khử, 1 mol KO<sub>2</sub> oxi hóa.
              </div>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-3 space-y-1">
              <div className="font-black text-[#E84A27]">Lỗi 3 · Hợp chất nhiều nguyên tố đổi số oxh (FeS<sub>2</sub>) &amp; phân số (Fe<sub>3</sub>O<sub>4</sub>)</div>
              <div className="text-slate-700">
                Nên coi cả phân tử <span className="font-mono font-bold">FeS<sub>2</sub></span> (tổng = 0) nhường <b>11e</b> tạo Fe<sup>+3</sup> + 2S<sup>+4</sup>; còn <span className="font-mono font-bold">Fe<sub>3</sub>O<sub>4</sub></span> có số oxh TB của Fe là <b>+8/3</b>, nhường <b>1e</b> lên 3Fe<sup>+3</sup>.
              </div>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-3 space-y-1">
              <div className="font-black text-[#E84A27]">Lỗi 4 · Quên kiểm tra O cuối cùng &amp; bẫy NH<sub>4</sub>NO<sub>3</sub></div>
              <div className="text-slate-700">
                Luôn đối chiếu tổng số nguyên tử <b>O</b> ở hai vế sau khi đặt H<sub>2</sub>O. Chú ý muối <span className="font-mono font-bold">NH<sub>4</sub>NO<sub>3</sub></span> chứa 2 nguyên tử N khác số oxh: <b>−3</b> (trong NH<sub>4</sub><sup>+</sup>) và <b>+5</b> (trong NO<sub>3</sub><sup>−</sup>).
              </div>
            </div>

            {/* Bảng mini 3 dòng màu trực quan: Sản phẩm khử của KMnO4 theo môi trường */}
            <div className="md:col-span-2 bg-white rounded-xl border border-purple-200 p-3 space-y-2" data-testid="ch4-kmno4-media-table">
              <div className="font-black text-[#1B263B]">
                Sản phẩm khử của KMnO<sub>4</sub> theo môi trường phản ứng:
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                <div className="rounded-xl bg-rose-50 border border-rose-200 p-2.5 space-y-0.5">
                  <div className="font-extrabold text-rose-900">Môi trường acid (H<sub>2</sub>SO<sub>4</sub>)</div>
                  <div className="font-mono font-bold text-[#1B263B]">Mn<sup>+7</sup> → Mn<sup>+2</sup> (MnSO<sub>4</sub>)</div>
                  <div className="text-slate-600">Dung dịch mất màu tím (không màu)</div>
                </div>
                <div className="rounded-xl bg-amber-50 border border-amber-200 p-2.5 space-y-0.5">
                  <div className="font-extrabold text-amber-900">Môi trường trung tính (H<sub>2</sub>O)</div>
                  <div className="font-mono font-bold text-[#1B263B]">Mn<sup>+7</sup> → Mn<sup>+4</sup> (MnO<sub>2</sub>↓)</div>
                  <div className="text-slate-600">Xuất hiện kết tủa màu nâu đen</div>
                </div>
                <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-2.5 space-y-0.5">
                  <div className="font-extrabold text-emerald-900">Môi trường kiềm (KOH)</div>
                  <div className="font-mono font-bold text-[#1B263B]">Mn<sup>+7</sup> → Mn<sup>+6</sup> (K<sub>2</sub>MnO<sub>4</sub>)</div>
                  <div className="text-slate-600">Dung dịch chuyển màu xanh lục</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
