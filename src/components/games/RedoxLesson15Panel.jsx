import React, { useState } from 'react';
import { Check, CheckCircle2, XCircle, ArrowRight, Sparkles, AlertTriangle } from '../Icons';
import { Card, Button } from '../shared/UiKit';
import { validateOxidationInput } from '../../data/balancingData';
import { playSound } from '../../utils/helpers';
import { CHEM_INK } from '../../config/chemVisualPalette';
import { HinhZnCuSvg, HinhSoOxiSvg } from '../shared/Grade10TheoryDiagrams';

const LESSON15_OX_DIAGRAM_ROWS = {
  NS: [
    {
      el: 'N',
      color: CHEM_INK.xanh,
      minVal: -3,
      maxVal: 7,
      points: [
        [-3, 'NH₃', false],
        [0, 'N₂', false],
        [2, 'NO', false],
        [4, 'NO₂', true],
        [5, 'HNO₃', false],
      ],
    },
    {
      el: 'S',
      color: '#94700A',
      minVal: -3,
      maxVal: 7,
      points: [
        [-2, 'H₂S', false],
        [0, 'S', false],
        [4, 'SO₂', false],
        [6, 'H₂SO₄', false],
      ],
    },
  ],
  FeCl: [
    {
      el: 'Fe',
      color: CHEM_INK.cam,
      minVal: 0,
      maxVal: 3,
      points: [
        [0, 'Fe', false, '0'],
        [2, 'FeO', false, '+2'],
        [8 / 3, 'Fe₃O₄', true, '+8/3 (trung bình)', { dropBottom: true, labelOffsetX: -8, bottomOffsetX: -24 }],
        [3, 'Fe₂O₃', false, '+3', { labelOffsetX: 4 }],
      ],
    },
    {
      el: 'Cl',
      color: CHEM_INK.la,
      minVal: -1,
      maxVal: 7,
      points: [
        [-1, 'HCl', false],
        [0, 'Cl₂', false],
        [1, 'NaClO', true],
        [5, 'KClO₃', false],
        [7, 'HClO₄', false],
      ],
    },
  ],
};

const TOC_ITEMS = [
  { id: 'sec-1', label: 'I. Số oxi hóa & 4 Quy tắc' },
  { id: 'sec-2', label: 'II. Oxi hóa – Khử & Trục tính chất' },
  { id: 'sec-3', label: 'III. 4 Bước lập PTHH' },
  { id: 'sec-4', label: 'IV. Ý nghĩa thực tiễn' },
  { id: 'sec-5', label: 'V. Định luật Bảo toàn e' },
];

const QUICK_OX_CARDS = [
  { id: 'q1', formula: 'Fe₃O₄', target: 'Fe', expected: '+8/3', hint: '3x + 4(−2) = 0 ⇒ x = +8/3 (trung bình của FeO·Fe₂O₃).' },
  { id: 'q2', formula: 'KO₂', target: 'O', expected: '-1/2', hint: 'K thuộc nhóm IA luôn +1 ⇒ +1 + 2x = 0 ⇒ x = −1/2 (superoxide).' },
  { id: 'q3', formula: 'OF₂', target: 'O', expected: '+2', hint: 'F có độ âm điện lớn nhất luôn −1 ⇒ x + 2(−1) = 0 ⇒ O = +2.' },
  { id: 'q4', formula: 'H₂O₂', target: 'O', expected: '-1', hint: 'Hợp chất peroxide có liên kết O–O nên O = −1.' },
  { id: 'q5', formula: 'NaH', target: 'H', expected: '-1', hint: 'Hydride kim loại: Na = +1 nên H = −1.' },
  { id: 'q6', formula: 'NH₄NO₃', target: 'N (trong NH₄⁺)', expected: '-3', hint: 'Trong ion NH₄⁺: x + 4(+1) = +1 ⇒ N = −3 (còn trong NO₃⁻ là +5).' },
  { id: 'q7', formula: 'KMnO₄', target: 'Mn', expected: '+7', hint: '+1 + x + 4(−2) = 0 ⇒ Mn = +7 (mức tối đa).' },
  { id: 'q8', formula: 'K₂Cr₂O₇', target: 'Cr', expected: '+6', hint: '2(+1) + 2x + 7(−2) = 0 ⇒ Cr = +6.' },
  { id: 'q9', formula: 'SO₄²⁻', target: 'S', expected: '+6', hint: 'x + 4(−2) = −2 ⇒ S = +6.' },
  { id: 'q10', formula: 'K₂SO₃', target: 'S', expected: '+4', hint: '2(+1) + x + 3(−2) = 0 ⇒ S = +4.' },
];

const OX_AXES = {
  S: {
    label: 'Sulfur (S)',
    ticks: [
      { ox: '−2', ex: 'H₂S, FeS', role: 'Chỉ có tính khử', cls: 'bg-orange-100 border-orange-300 text-orange-950' },
      { ox: '0', ex: 'S đơn chất', role: 'Vừa oxi hóa vừa khử', cls: 'bg-amber-50 border-amber-300 text-amber-950' },
      { ox: '+4', ex: 'SO₂, H₂SO₃, Na₂SO₃', role: 'Vừa oxi hóa vừa khử', cls: 'bg-amber-50 border-amber-300 text-amber-950' },
      { ox: '+6', ex: 'H₂SO₄ đặc, SO₃', role: 'Chỉ có tính oxi hóa', cls: 'bg-indigo-100 border-indigo-300 text-indigo-950' },
    ],
  },
  Fe: {
    label: 'Iron (Fe)',
    ticks: [
      { ox: '0', ex: 'Fe kim loại', role: 'Chỉ có tính khử', cls: 'bg-orange-100 border-orange-300 text-orange-950' },
      { ox: '+2', ex: 'FeO, FeSO₄, Fe(OH)₂', role: 'Vừa oxi hóa vừa khử', cls: 'bg-amber-50 border-amber-300 text-amber-950' },
      { ox: '+8/3 (trung bình)', ex: 'Fe₃O₄ (FeO·Fe₂O₃)', role: 'Vừa oxi hóa vừa khử', cls: 'bg-amber-50 border-amber-300 text-amber-950' },
      { ox: '+3', ex: 'Fe₂O₃, FeCl₃, Fe(NO₃)₃', role: 'Chỉ có tính oxi hóa', cls: 'bg-indigo-100 border-indigo-300 text-indigo-950' },
    ],
  },
  N: {
    label: 'Nitrogen (N)',
    ticks: [
      { ox: '−3', ex: 'NH₃, NH₄Cl', role: 'Chỉ có tính khử', cls: 'bg-orange-100 border-orange-300 text-orange-950' },
      { ox: '0', ex: 'N₂', role: 'Vừa oxi hóa vừa khử', cls: 'bg-amber-50 border-amber-300 text-amber-950' },
      { ox: '+2', ex: 'NO', role: 'Vừa oxi hóa vừa khử', cls: 'bg-amber-50 border-amber-300 text-amber-950' },
      { ox: '+4', ex: 'NO₂', role: 'Vừa oxi hóa vừa khử', cls: 'bg-amber-50 border-amber-300 text-amber-950' },
      { ox: '+5', ex: 'HNO₃, NO₃⁻', role: 'Chỉ có tính oxi hóa', cls: 'bg-indigo-100 border-indigo-300 text-indigo-950' },
    ],
  },
  Cl: {
    label: 'Chlorine (Cl)',
    ticks: [
      { ox: '−1', ex: 'HCl, NaCl', role: 'Chỉ có tính khử (Cl⁻)', cls: 'bg-orange-100 border-orange-300 text-orange-950' },
      { ox: '0', ex: 'Cl₂', role: 'Vừa oxi hóa vừa khử', cls: 'bg-amber-50 border-amber-300 text-amber-950' },
      { ox: '+1', ex: 'HClO, NaClO', role: 'Vừa oxi hóa vừa khử', cls: 'bg-amber-50 border-amber-300 text-amber-950' },
      { ox: '+5', ex: 'KClO₃', role: 'Vừa oxi hóa vừa khử', cls: 'bg-amber-50 border-amber-300 text-amber-950' },
      { ox: '+7', ex: 'HClO₄, KClO₄', role: 'Chỉ có tính oxi hóa', cls: 'bg-indigo-100 border-indigo-300 text-indigo-950' },
    ],
  },
};

const STEP_EXAMPLES = [
  {
    id: 'ex1',
    badge: 'Dạng 1 · Đơn giản',
    title: 'Fe₂O₃ + H₂ → Fe + H₂O',
    targetEqId: 'bal_10_39',
    steps: [
      'Bước 1 (Số oxi hóa): Fe⁺³ → Fe⁰ (giảm); H₂⁰ → H⁺¹ (tăng).',
      'Bước 2 (Quá trình e): H₂⁰ → 2H⁺¹ + 2e (nhường) và 2Fe⁺³ + 6e → 2Fe⁰ (nhận).',
      'Bước 3 (Nhân chéo): 3 × (H₂⁰ → 2H⁺¹ + 2e) và 1 × (2Fe⁺³ + 6e → 2Fe⁰).',
      'Bước 4 (Đặt hệ số): Fe₂O₃ + 3H₂ → 2Fe + 3H₂O (2 Fe, 6 H, 3 O hai vế khớp).',
    ],
  },
  {
    id: 'ex2',
    badge: 'Dạng 2 · Kiêm môi trường',
    title: 'KMnO₄ + HCl → KCl + MnCl₂ + Cl₂ + H₂O (và Cu + 2H₂SO₄ đặc)',
    targetEqId: 'bal_10_4',
    steps: [
      'Bước 1 (Số oxi hóa): Mn⁺⁷ → Mn⁺² (giảm 5); Cl⁻¹ → Cl₂⁰ (tăng 1 × 2 = 2).',
      'Bước 2 (Quá trình e): 2Cl⁻¹ → Cl₂⁰ + 2e (×5) và Mn⁺⁷ + 5e → Mn⁺² (×2).',
      'Bước 3 (Đặt sản phẩm trước): 2 KMnO₄, 2 KCl, 2 MnCl₂, 5 Cl₂ (KHÔNG đặt 10 vào HCl).',
      'Bước 4 (Cộng môi trường & H₂O): Tổng Cl phải = 2 + 4 + 10 = 16 ⇒ 2KMnO₄ + 16HCl → 2KCl + 2MnCl₂ + 5Cl₂ + 8H₂O (10 HCl khử + 6 HCl môi trường). Tương tự: Cu + 2H₂SO₄(đặc) → CuSO₄ + SO₂ + 2H₂O (1 oxi hóa + 1 môi trường).',
    ],
  },
  {
    id: 'ex3',
    badge: 'Dạng 3 · Tự oxi hóa – khử',
    title: 'Cl₂ + NaOH (nóng) → NaCl + NaClO₃ + H₂O',
    targetEqId: 'bal_10_10',
    steps: [
      'Bước 1 (Số oxi hóa): Cl₂⁰ vừa tăng lên Cl⁺⁵ (NaClO₃), vừa giảm xuống Cl⁻¹ (NaCl).',
      'Bước 2 (Quá trình e): Cl⁰ → Cl⁺⁵ + 5e (×1) và Cl⁰ + 1e → Cl⁻¹ (×5).',
      'Bước 3 (Đặt sản phẩm trước): 1 NaClO₃ và 5 NaCl.',
      'Bước 4 (Cộng tổng về vế trái): Tổng Cl = 6 ⇒ 3 Cl₂; tổng Na = 6 ⇒ 6 NaOH và 3 H₂O: 3Cl₂ + 6NaOH → 5NaCl + NaClO₃ + 3H₂O.',
    ],
  },
];

const PRACTICAL_APPS = [
  { title: '1. Sự cháy nhiên liệu', eq: 'C₃H₈ + 5O₂ → 3CO₂ + 4H₂O', desc: 'Đốt khí gas (C₃H₈), xăng (C₈H₁₈) giải phóng nhiệt năng chạy động cơ và đun nấu.' },
  { title: '2. Quang hợp của cây xanh', eq: '6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂', desc: 'Chuyển hóa năng lượng ánh sáng thành chất hữu cơ và tái tạo nguồn khí oxygen.' },
  { title: '3. Luyện kim (Lò cao)', eq: 'Fe₂O₃ + 3CO → 2Fe + 3CO₂', desc: 'Khử oxide kim loại trong quặng thành kim loại tự do (sắt, đồng, kẽm...).' },
  { title: '4. Điện hóa (Pin & Ắc quy)', eq: 'Zn + Cu²⁺ → Zn²⁺ + Cu', desc: 'Chuyển hóa trực tiếp hóa năng thành điện năng trong pin điện thoại, xe điện.' },
  { title: '5. Sản xuất H₂SO₄ công nghiệp', eq: 'S / FeS₂ → SO₂ → SO₃ → H₂SO₄', desc: 'Chuỗi phản ứng oxi hóa lưu huỳnh qua nhiều bậc để sản xuất hóa chất nền tảng.' },
  { title: '6. Sự han gỉ kim loại', eq: '4Fe + 3O₂ + xH₂O → 2Fe₂O₃·xH₂O', desc: 'Ăn mòn sắt thép ngoài không khí ẩm; cần sơn phủ, mạ kẽm để bảo vệ.' },
  { title: '7. Chuyển hóa tự nhiên (Sấm sét)', eq: 'N₂ → NO → NO₂ → HNO₃ / NO₃⁻', desc: 'Tia lửa điện sấm sét giúp cố định đạm từ khí quyển cung cấp phân đạm tự nhiên cho cây.' },
];

export default function RedoxLesson15Panel({ soundEnabled = true, onPracticeSimilar }) {
  // Widget I: 10 thẻ điền số oxi hóa
  const [oxVals, setOxVals] = useState({});
  const [oxChecked, setOxChecked] = useState({});

  // Widget II: Trục số oxi hóa
  const [axisEl, setAxisEl] = useState('S');
  const [activeTickIdx, setActiveTickIdx] = useState(2);

  // Widget III: 3 Ví dụ lật từng bước
  const [activeExIdx, setActiveExIdx] = useState(0);
  const [revealedSteps, setRevealedSteps] = useState(1);

  // Widget V: Thanh trượt Bảo toàn e (Cu + 2AgNO3 -> Cu(NO3)2 + 2Ag)
  const [molCu, setMolCu] = useState(0.2);

  const axisData = OX_AXES[axisEl];
  const safeTick = axisData.ticks[Math.min(activeTickIdx, axisData.ticks.length - 1)];
  const curEx = STEP_EXAMPLES[activeExIdx];

  const neTransfer = +(molCu * 2).toFixed(2);
  const molAg = neTransfer;
  const massCu = +(molCu * 64).toFixed(1);
  const massAg = +(molAg * 108).toFixed(1);

  const scrollToSection = (id) => {
    if (typeof document !== 'undefined') {
      document.getElementById(id)?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
    }
    playSound('click', soundEnabled);
  };

  return (
    <div data-testid="redox-lesson15-panel" className="space-y-4 text-sm text-slate-700 leading-relaxed">
      {/* Thanh mục lục nhảy nhanh 5 mục — 1 dòng vuốt ngang trên điện thoại */}
      <Card padding="sm" className="sticky top-2 z-20 bg-white/95 backdrop-blur border-slate-200 shadow-xs">
        <div
          data-testid="lesson15-toc-bar"
          className="flex items-center gap-1.5 overflow-x-auto whitespace-nowrap pb-0.5 sm:flex-wrap"
        >
          <span className="shrink-0 text-xs font-black uppercase text-[#E84A27] px-2">Bài 15 · Mục lục:</span>
          {TOC_ITEMS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => scrollToSection(t.id)}
              className="shrink-0 px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-[#1B263B] hover:text-white text-[#1B263B] text-xs font-bold cursor-pointer transition"
            >
              {t.label}
            </button>
          ))}
        </div>
      </Card>

      {/* ==================== MỤC I: SỐ OXI HÓA & 4 QUY TẮC ==================== */}
      <Card id="sec-1" padding="lg" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
          <h3 className="text-base font-black text-[#1B263B]">I. Số oxi hóa &amp; 4 Quy tắc xác định</h3>
          <span className="text-xs font-bold text-[#E84A27] bg-orange-50 border border-orange-200 px-2.5 py-1 rounded-lg">
            Bắt buộc viết dấu trước, số sau (+1, −1, +5, 0)
          </span>
        </div>

        {/* Đối chiếu Số oxi hóa vs Điện tích ion */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="rounded-xl bg-orange-50/70 border border-orange-200 p-3.5 space-y-1">
            <div className="font-black text-[#E84A27]">Số oxi hóa (±n · dấu trước, số sau)</div>
            <div className="font-mono font-bold text-[#1B263B]">+1, −1, +2, −2, +5, +8/3, −1/2, 0</div>
            <div className="text-xs text-slate-700">Đặt ngay trên đầu ký hiệu nguyên tố; giá trị 1 vẫn bắt buộc ghi rõ +1 hoặc −1.</div>
          </div>
          <div className="rounded-xl bg-indigo-50/70 border border-indigo-200 p-3.5 space-y-1">
            <div className="font-black text-indigo-800">Điện tích ion (n+, n− · số trước, dấu sau)</div>
            <div className="font-mono font-bold text-[#1B263B]">Na⁺, Cl⁻, Fe²⁺, Fe³⁺, SO₄²⁻, PO₄³⁻</div>
            <div className="text-xs text-slate-700">Đặt ở góc trên-phải; điện tích bằng 1 chỉ ghi + hoặc − (không ghi 1+ hay 1−).</div>
          </div>
        </div>

        {/* Bảng 4 quy tắc + Nhóm nguyên tử + Lưu ý ưu tiên */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
          <div className="lg:col-span-7 overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[#1B263B] text-white text-xs">
                  <th className="p-2.5 font-extrabold w-28">Quy tắc</th>
                  <th className="p-2.5 font-extrabold">Nội dung &amp; Ngoại lệ cần nhớ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                <tr>
                  <td className="p-2.5 font-bold text-[#1B263B]">1. Đơn chất</td>
                  <td className="p-2.5">Luôn bằng <b>0</b> (VD: Na⁰, Cl₂⁰, O₂⁰, Fe⁰).</td>
                </tr>
                <tr>
                  <td className="p-2.5 font-bold text-[#1B263B]">2. Phân tử</td>
                  <td className="p-2.5">Tổng số oxi hóa của tất cả các nguyên tử trong phân tử trung hòa bằng <b>0</b>.</td>
                </tr>
                <tr>
                  <td className="p-2.5 font-bold text-[#1B263B]">3. Ion</td>
                  <td className="p-2.5">Ion đơn nguyên tử = điện tích ion; tổng số oxi hóa trong ion đa nguyên tử = điện tích ion đó.</td>
                </tr>
                <tr>
                  <td className="p-2.5 font-bold text-[#1B263B]">4. Hợp chất</td>
                  <td className="p-2.5 space-y-1">
                    <div>• <b>Cố định:</b> Kim loại IA (<b>+1</b>), IIA (<b>+2</b>), Al (<b>+3</b>), F (<b>−1</b>).</div>
                    <div>• <b>H = +1</b> (trừ hydride kim loại <b>NaH, CaH₂</b> có H = <b>−1</b>).</div>
                    <div>• <b>O = −2</b> (trừ <b>OF₂</b>: O = +2; <b>H₂O₂, Na₂O₂</b>: O = −1; <b>KO₂</b>: O = −1/2).</div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="lg:col-span-5 space-y-2.5">
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-1.5">
              <div className="font-black text-[#1B263B]">Nhóm nguyên tử hay gặp (giữ nguyên điện tích):</div>
              <div className="flex flex-wrap gap-1.5 font-mono text-xs font-bold text-[#1B263B]">
                {['SO₄²⁻ (−2)', 'NO₃⁻ (−1)', 'PO₄³⁻ (−3)', 'SO₃²⁻ (−2)', 'OH⁻ (−1)', 'AlO₂⁻ (−1)', 'ZnO₂²⁻ (−2)'].map((g) => (
                  <span key={g} className="px-2 py-1 rounded-lg bg-white border border-slate-200">{g}</span>
                ))}
              </div>
            </div>
            <div className="rounded-xl bg-amber-50 border-2 border-amber-300 p-3 text-amber-950 font-semibold">
              <AlertTriangle className="w-3.5 h-3.5 inline-block mr-1 align-[-2px] text-amber-700 shrink-0" /><b>Lưu ý ưu tiên:</b> Luôn xác định trước số oxi hóa của <b>IA (+1), IIA (+2), Al (+3), F (−1)</b> trước khi suy ra H hoặc O (nhờ đó tránh sai ở NaH, CaH₂, OF₂, KO₂).
            </div>
          </div>
        </div>

        {/* Widget Thực hành nhanh: 10 thẻ chất kinh điển & ngoại lệ */}
        <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 space-y-2.5" data-testid="lesson15-quick-ox-widget">
          <div className="font-black text-[#1B263B] flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-[#E84A27]" />
            <span>Thực hành nhanh: Điền số oxi hóa 10 chất hay gặp &amp; ngoại lệ</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
            {QUICK_OX_CARDS.map((card) => {
              const val = oxVals[card.id] || '';
              const res = oxChecked[card.id];
              return (
                <div
                  key={card.id}
                  className={`rounded-xl border p-2.5 bg-white space-y-1.5 ${
                    res?.ok ? 'border-emerald-400 bg-emerald-50/40' : res && !res.ok ? 'border-red-300 bg-red-50/30' : 'border-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-black text-base text-[#1B263B]">{card.formula}</span>
                    <span className="text-xs font-bold text-[#E84A27]">Tìm {card.target}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={val}
                      onChange={(e) => {
                        setOxVals((p) => ({ ...p, [card.id]: e.target.value }));
                        setOxChecked((p) => ({ ...p, [card.id]: null }));
                      }}
                      placeholder="VD: +2"
                      className="w-full h-8 px-2 text-center font-mono font-bold text-sm rounded-lg border border-slate-300 focus:border-[#E84A27] outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const r = validateOxidationInput(val, card.expected);
                        setOxChecked((p) => ({ ...p, [card.id]: r }));
                        playSound(r.ok ? 'correct' : 'wrong', soundEnabled);
                      }}
                      className="px-2.5 h-8 rounded-lg bg-[#1B263B] text-white text-xs font-bold cursor-pointer shrink-0"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  {res && (
                    <div className={`text-xs font-semibold leading-snug ${res.ok ? 'text-emerald-800' : 'text-red-700'}`}>
                      {res.ok ? `✓ ${card.expected} — ${card.hint}` : `✗ ${res.msg || `Đáp án: ${card.expected}`}`}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </Card>

      {/* ==================== MỤC II: PHẢN ỨNG OXI HÓA – KHỬ & TRỤC TÍNH CHẤT ==================== */}
      <Card id="sec-2" padding="lg" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
          <h3 className="text-base font-black text-[#1B263B]">II. Phản ứng Oxi hóa – Khử &amp; Trục số oxi hóa</h3>
          <span className="px-2.5 py-1 rounded-lg bg-[#1B263B] text-amber-300 text-xs font-black">
            Mẹo nhớ: &ldquo;Khử cho – O nhận&rdquo; · Có đơn chất ⇒ chắc chắn OXH–K
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          {/* Bảng 2 cột đối chiếu Chất khử vs Chất oxi hóa */}
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-xl bg-orange-50/70 border border-orange-200 p-3.5 space-y-1">
              <div className="font-black text-[#E84A27] text-[15px]">Chất khử (bị oxi hóa)</div>
              <div>• <b>Nhường</b> electron (cho e).</div>
              <div>• Số oxi hóa <b>TĂNG</b> sau phản ứng.</div>
              <div>• Tham gia <b>quá trình oxi hóa</b>.</div>
            </div>
            <div className="rounded-xl bg-indigo-50/70 border border-indigo-200 p-3.5 space-y-1">
              <div className="font-black text-indigo-800 text-[15px]">Chất oxi hóa (bị khử)</div>
              <div>• <b>Nhận</b> electron.</div>
              <div>• Số oxi hóa <b>GIẢM</b> sau phản ứng.</div>
              <div>• Tham gia <b>quá trình khử</b>.</div>
            </div>
          </div>

          {/* Sơ đồ trực quan Zn + CuSO4 -> ZnSO4 + Cu (dùng chuẩn HinhZnCuSvg) */}
          <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-3 flex justify-center">
            <HinhZnCuSvg testId="lesson15-zncu-svg" className="w-full max-w-[480px] h-auto block select-none" />
          </div>
        </div>

        {/* Widget Trục Số oxi hóa trực quan & tương tác */}
        <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-3" data-testid="lesson15-axis-widget">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="font-black text-[#1B263B]">Trục số oxi hóa trực quan &amp; tương tác (chọn nguyên tố &amp; bấm từng mốc):</div>
            <div className="flex flex-wrap gap-1.5">
              {Object.keys(OX_AXES).map((el) => (
                <button
                  key={el}
                  type="button"
                  onClick={() => {
                    setAxisEl(el);
                    setActiveTickIdx(1);
                    playSound('click', soundEnabled);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold border cursor-pointer transition ${
                    axisEl === el
                      ? 'bg-[#1B263B] text-white border-[#1B263B]'
                      : 'bg-white text-[#1B263B] border-slate-200 hover:border-[#E84A27]'
                  }`}
                >
                  {OX_AXES[el].label}
                </button>
              ))}
            </div>
          </div>

          {/* 2 cặp thang số oxi hóa SVG thống nhất (N & S; Fe & Cl) theo đúng số liệu của web */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            <div className="rounded-xl bg-white border border-slate-200 p-1.5 sm:p-2.5 flex flex-col items-center">
              <div className="text-xs font-extrabold text-[#1B263B] mb-1">Thang số oxi hóa của N và S</div>
              <HinhSoOxiSvg
                rows={LESSON15_OX_DIAGRAM_ROWS.NS}
                testId="lesson15-sooxi-ns-svg"
                ariaLabel="Thang số oxi hóa của nitrogen và sulfur"
                className="w-full max-w-[480px] h-auto block select-none"
              />
            </div>
            <div className="rounded-xl bg-white border border-slate-200 p-1.5 sm:p-2.5 flex flex-col items-center">
              <div className="text-xs font-extrabold text-[#1B263B] mb-1">Thang số oxi hóa của Fe và Cl</div>
              <HinhSoOxiSvg
                rows={LESSON15_OX_DIAGRAM_ROWS.FeCl}
                testId="lesson15-sooxi-fecl-svg"
                ariaLabel="Thang số oxi hóa của iron và chlorine"
                className="w-full max-w-[480px] h-auto block select-none"
              />
            </div>
          </div>

          <div className="relative pt-2 pb-1">
            <div className="flex items-center justify-between text-[13px] font-bold mb-1.5">
              <span className="text-[#C93C1B]">← Tính khử (số oxi hóa thấp)</span>
              <span className="text-[#1D4ED8]">Tính oxi hóa (số oxi hóa cao) →</span>
            </div>
            <div className="h-2 bg-gradient-to-r from-orange-400 via-amber-400 to-indigo-500 rounded-full mb-3" />
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-2">
              {axisData.ticks.map((t, i) => {
                const active = i === Math.min(activeTickIdx, axisData.ticks.length - 1);
                return (
                  <button
                    key={t.ox}
                    type="button"
                    onClick={() => {
                      setActiveTickIdx(i);
                      playSound('click', soundEnabled);
                    }}
                    className={`rounded-xl border-2 p-2.5 text-center cursor-pointer transition ${
                      active ? `${t.cls} ring-2 ring-[#E84A27] shadow-xs` : 'bg-white border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="font-extrabold text-[15px] text-[#1B263B]">
                      {axisEl} ({t.ox})
                    </div>
                    <div className="text-[13px] font-semibold mt-0.5 text-slate-700">{t.role}</div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className={`rounded-xl border p-3 text-sm ${safeTick.cls}`}>
            <b>Mốc {axisEl} ({safeTick.ox}):</b> Chất tiêu biểu: <span className="font-bold">{safeTick.ex}</span> · Tính chất: <b>{safeTick.role}</b>.
          </div>
        </div>
      </Card>

      {/* ==================== MỤC III: 4 BƯỚC LẬP PTHH & 3 VÍ DỤ LẬT TỪNG BƯỚC ==================== */}
      <Card id="sec-3" padding="lg" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
          <h3 className="text-base font-black text-[#1B263B]">III. 4 Bước lập PTHH theo phương pháp thăng bằng electron</h3>
          <span className="text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 px-2.5 py-1 rounded-lg">
            Nguyên tắc: ∑e nhường = ∑e nhận · Thứ tự: Kim loại → Gốc acid → Môi trường → Nước
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {STEP_EXAMPLES.map((ex, i) => (
            <button
              key={ex.id}
              type="button"
              onClick={() => {
                setActiveExIdx(i);
                setRevealedSteps(1);
                playSound('click', soundEnabled);
              }}
              className={`px-3 py-2 rounded-xl text-xs sm:text-sm font-bold border cursor-pointer transition ${
                activeExIdx === i
                  ? 'bg-[#E84A27] text-white border-[#E84A27]'
                  : 'bg-slate-50 text-[#1B263B] border-slate-200 hover:border-[#E84A27]'
              }`}
            >
              {ex.badge}: {ex.title.split(' (')[0]}
            </button>
          ))}
        </div>

        <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="font-mono font-black text-base text-[#1B263B]">{curEx.title}</div>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setRevealedSteps((n) => (n < 4 ? n + 1 : 4));
                  playSound('click', soundEnabled);
                }}
              >
                {revealedSteps < 4 ? `Mở Bước ${revealedSteps + 1}/4` : 'Đã mở đủ 4 bước'}
              </Button>
              {onPracticeSimilar && (
                <Button
                  variant="primary"
                  size="sm"
                  data-testid={`lesson15-practice-btn-${curEx.id}`}
                  onClick={() => onPracticeSimilar(curEx.targetEqId)}
                  rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                >
                  Luyện tương tự
                </Button>
              )}
            </div>
          </div>

          <div className="space-y-2">
            {curEx.steps.slice(0, revealedSteps).map((txt, i) => (
              <div key={i} className="rounded-xl bg-white border border-slate-200 px-3.5 py-2.5 font-medium text-[#1B263B]">
                {txt}
              </div>
            ))}
          </div>
        </div>

        {/* MỞ RỘNG NÂNG CAO: MÔI TRƯỜNG ĐẠI SỐ (KHSO₄) & GIẢM NHIỀU NẤC (NO + N₂O) */}
        <div
          data-testid="lesson15-advanced-extension"
          className="rounded-2xl bg-gradient-to-br from-slate-50 to-orange-50/40 border border-orange-200 p-4 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="font-black text-[#1B263B] text-[15px]">
              Mở rộng nâng cao: Môi trường đại số (KHSO₄) &amp; Giảm nhiều nấc (NO + N₂O)
            </div>
            <span className="px-2.5 py-0.5 rounded-lg bg-rose-50 text-rose-800 border border-rose-200 text-xs font-bold">
              Nâng cao · Chuyên đề OXH–K
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            {/* Case 1: Môi trường đại số KHSO4 */}
            <div className="rounded-xl bg-white border border-slate-200 p-3.5 space-y-2.5 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 text-xs font-extrabold">
                    1. Môi trường đại số (đặt ẩn a, b, c)
                  </span>
                  <span className="font-mono text-xs font-bold text-[#E84A27]">KHSO₄ cấp H⁺ &amp; K⁺</span>
                </div>
                <div className="font-mono font-black text-sm text-[#1B263B] bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5">
                  5K₂SO₃ + 2KMnO₄ + 6KHSO₄ → 9K₂SO₄ + 2MnSO₄ + 3H₂O
                </div>
                <ul className="space-y-1 text-xs sm:text-sm text-slate-700 leading-relaxed">
                  <li>
                    <b>Bước 1–2 (Thăng bằng e):</b> S⁺⁴ → S⁺⁶ + 2e (×5); Mn⁺⁷ + 5e → Mn⁺² (×2) ⇒ điền <b>5</b> K₂SO₃, <b>2</b> KMnO₄, <b>2</b> MnSO₄.
                  </li>
                  <li>
                    <b>Bước 3 (Đặt ẩn môi trường):</b> Đặt <b>a</b> KHSO₄, <b>b</b> K₂SO₄, <b>c</b> H₂O rồi lập hệ bảo toàn nguyên tố:
                    <div className="font-mono text-xs bg-amber-50/80 border border-amber-200 rounded-lg px-2.5 py-1.5 mt-1 text-[#1B263B]">
                      • Bảo toàn K: 12 + a = 2b &nbsp;|&nbsp; • Bảo toàn H: a = 2c &nbsp;|&nbsp; • Bảo toàn S: 5 + a = b + 2
                    </div>
                  </li>
                  <li>
                    <b>Bước 4 (Giải hệ &amp; kiểm tra O):</b> Từ 12 + a = 2(a + 3) ⇒ <b>a = 6</b>, <b>b = 9</b>, <b>c = 3</b>. Kiểm tra O: 5×3 + 2×4 + 6×4 = 47 = 9×4 + 2×4 + 3×1 (khớp).
                  </li>
                </ul>
              </div>
              {onPracticeSimilar && (
                <div className="pt-1 flex justify-end">
                  <Button
                    variant="primary"
                    size="sm"
                    data-testid="lesson15-practice-khso4-btn"
                    onClick={() => onPracticeSimilar('bal_10_50')}
                    rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                  >
                    Luyện câu này
                  </Button>
                </div>
              )}
            </div>

            {/* Case 2: Giảm nhiều nấc tỉ lệ x : y */}
            <div className="rounded-xl bg-white border border-slate-200 p-3.5 space-y-2.5 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <span className="px-2 py-0.5 rounded-md bg-fuchsia-100 text-fuchsia-900 text-xs font-extrabold">
                    2. Nhiều sản phẩm khử theo tỉ lệ x : y
                  </span>
                  <span className="font-mono text-xs font-bold text-indigo-700">NO : N₂O = x : y</span>
                </div>
                <div className="font-mono font-black text-sm text-[#1B263B] bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5">
                  (3x+8y)Al + (12x+30y)HNO₃ → (3x+8y)Al(NO₃)₃ + 3xNO + 3yN₂O + (6x+15y)H₂O
                </div>
                <ul className="space-y-1 text-xs sm:text-sm text-slate-700 leading-relaxed">
                  <li>
                    <b>Cách 1 (Gộp quá trình khử theo tỉ lệ x : y):</b> Al⁰ → Al⁺³ + 3e (×(3x + 8y)); gộp (x + 2y)N⁺⁵ + (3x + 8y)e → xN⁺² + yN₂⁺¹ (×3) ⇒ đặt 3x NO, 3y N₂O rồi cộng tổng N ở muối và khí ra (12x + 30y) HNO₃.
                  </li>
                  <li>
                    <b>Cách 2 (Tách 2 PT độc lập):</b> Nhân <b>3x</b> vào PT (Al + 4HNO₃ → Al(NO₃)₃ + NO + 2H₂O) và nhân <b>y</b> vào PT (8Al + 30HNO₃ → 8Al(NO₃)₃ + 3N₂O + 15H₂O) rồi cộng vế theo vế.
                  </li>
                  <li>
                    <b>Mẹo tính nhanh:</b> 3n(Al) = 3n(NO) + 8n(N₂O) và n(HNO₃) = 4n(NO) + 10n(N₂O).
                  </li>
                </ul>
              </div>
              {onPracticeSimilar && (
                <div className="pt-1 flex justify-end">
                  <Button
                    variant="primary"
                    size="sm"
                    data-testid="lesson15-practice-multistep-btn"
                    onClick={() => onPracticeSimilar('sym_10_15')}
                    rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                  >
                    Luyện câu này
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </Card>

      {/* ==================== MỤC IV: Ý NGHĨA TRONG THỰC TIỄN (7 ỨNG DỤNG) ==================== */}
      <Card id="sec-4" padding="lg" className="space-y-3.5">
        <h3 className="text-base font-black text-[#1B263B] border-b border-slate-100 pb-2">
          IV. Ý nghĩa của phản ứng Oxi hóa – Khử trong thực tiễn (7 ứng dụng tiêu biểu)
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {PRACTICAL_APPS.map((app) => (
            <div key={app.title} className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-1">
              <div className="font-black text-[#1B263B]">{app.title}</div>
              <div className="font-mono text-xs font-bold text-[#E84A27] bg-white border border-orange-100 rounded-lg px-2 py-1">
                {app.eq}
              </div>
              <div className="text-[13.5px] text-slate-700">{app.desc}</div>
            </div>
          ))}
        </div>
      </Card>

      {/* ==================== MỤC V: ĐỊNH LUẬT BẢO TOÀN ELECTRON ==================== */}
      <Card id="sec-5" padding="lg" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
          <h3 className="text-base font-black text-[#1B263B]">V. Định luật Bảo toàn Electron (Giải nhanh bài toán)</h3>
          <span className="font-mono font-black text-sm bg-orange-50 text-[#E84A27] border border-orange-200 px-3 py-1 rounded-xl">
            ∑nₑ(nhường) = ∑nₑ(nhận)
          </span>
        </div>

        <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-3" data-testid="lesson15-btoe-slider">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="font-bold text-[#1B263B]">
              Thực hành mini: Cho <span className="font-mono text-[#E84A27]">{String(molCu).replace('.', ',')} mol Cu</span> vào dung dịch AgNO₃ dư (Cu + 2AgNO₃ → Cu(NO₃)₂ + 2Ag↓)
            </div>
            <input
              type="range"
              min="0.1"
              max="1.0"
              step="0.1"
              value={molCu}
              onChange={(e) => setMolCu(Number(e.target.value))}
              className="w-48 accent-[#E84A27] cursor-pointer"
              aria-label="Chọn số mol Cu"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center">
            <div className="rounded-xl bg-orange-50 border border-orange-200 p-3">
              <div className="text-xs font-bold text-orange-900">Quá trình oxi hóa (Cu → Cu²⁺ + 2e)</div>
              <div className="font-mono font-black text-base text-[#E84A27] mt-1">
                nₑ(nhường) = 2 × {String(molCu).replace('.', ',')} = {String(neTransfer).replace('.', ',')} mol
              </div>
              <div className="text-xs text-slate-600 mt-0.5">m(Cu tan) = {String(massCu).replace('.', ',')} g</div>
            </div>
            <div className="rounded-xl bg-indigo-50 border border-indigo-200 p-3">
              <div className="text-xs font-bold text-indigo-900">Quá trình khử (Ag⁺ + 1e → Ag)</div>
              <div className="font-mono font-black text-base text-indigo-700 mt-1">
                nₑ(nhận) = n(Ag⁺) = {String(molAg).replace('.', ',')} mol
              </div>
              <div className="text-xs text-slate-600 mt-0.5">n(AgNO₃ pứ) = {String(molAg).replace('.', ',')} mol</div>
            </div>
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3">
              <div className="text-xs font-bold text-emerald-900">Kết quả bảo toàn e</div>
              <div className="font-mono font-black text-base text-emerald-800 mt-1">
                m(Ag bám vào) = {String(massAg).replace('.', ',')} g
              </div>
              <div className="text-xs text-slate-600 mt-0.5">
                Δm thanh kim loại tăng: +{String(+(massAg - massCu).toFixed(1)).replace('.', ',')} g
              </div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
