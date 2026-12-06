import React, { useState } from 'react';
import { Sparkles, Layers, BookOpen, Info } from '../Icons';
import { ZoomableSvgFrame } from '../shared/ZoomableSvg';

const OVERLAP_DEMOS = [
  {
    id: 'ss',
    label: 'Xen phủ s – s (σ)',
    example: 'H₂ (H–H)',
    bondType: 'Liên kết σ (xen phủ trục)',
    strength: 'Bền vững · Quay tự do quanh trục',
    desc: 'Hai orbital 1s hình cầu tiến lại gần nhau dọc theo trục nối hai hạt nhân, tạo 1 miền mật độ electron chung nằm ngay trên trục liên kết.',
  },
  {
    id: 'sp',
    label: 'Xen phủ s – p (σ)',
    example: 'HF, HCl (H–F, H–Cl)',
    bondType: 'Liên kết σ (xen phủ trục)',
    strength: 'Bền vững · Vùng xen phủ trên trục',
    desc: 'Orbital 1s hình cầu của H xen phủ dọc trục với 1 thùy của orbital p hình số 8 nổi chứa e độc thân của halogen (F, Cl).',
  },
  {
    id: 'pp_sigma',
    label: 'Xen phủ p – p trục (σ)',
    example: 'Cl₂, Br₂ (Cl–Cl, Br–Br)',
    bondType: 'Liên kết σ (xen phủ trục)',
    strength: 'Bền vững · 1 vùng xen phủ giữa trục',
    desc: 'Hai orbital p nằm dọc theo cùng một trục tiến vào nhau theo kiểu "đầu đối đầu", tập trung mật độ electron giữa hai hạt nhân.',
  },
  {
    id: 'pp_pi',
    label: 'Xen phủ p – p bên (π)',
    example: 'O₂, C₂H₄, C₂H₂ (nối đôi/ba)',
    bondType: 'Liên kết π (xen phủ bên)',
    strength: 'Kém bền hơn σ · Cản trở quay tự do',
    desc: 'Hai orbital p song song nhau (vuông góc trục liên kết) xen phủ ở 2 miền phía trên và phía dưới trục; vùng xen phủ nhỏ hơn nên dễ đứt khi tham gia phản ứng cộng.',
  },
];

const HYB_CARDS = [
  {
    type: 'sp',
    mix: '1 AO s + 1 AO p → 2 AO lai hóa sp',
    sn: 'SN = 2 (2 σ + 0 cặp e tự do)',
    geom: 'Đường thẳng',
    angle: '180°',
    examples: 'BeCl₂, CO₂, C₂H₂, –C≡N',
    leftover: 'Còn 2 AO p thuần khiết vuông góc nhau để tạo 2 liên kết π.',
    color: '#2563EB',
  },
  {
    type: 'sp²',
    mix: '1 AO s + 2 AO p → 3 AO lai hóa sp²',
    sn: 'SN = 3 (3 σ + 0 cặp e, hoặc 2 σ + 1 cặp e)',
    geom: 'Tam giác phẳng',
    angle: '120°',
    examples: 'BF₃, C₂H₄, HCHO, SO₂, vòng benzene',
    leftover: 'Còn 1 AO p thuần khiết vuông góc mặt phẳng để tạo 1 liên kết π.',
    color: '#7C3AED',
  },
  {
    type: 'sp³',
    mix: '1 AO s + 3 AO p → 4 AO lai hóa sp³',
    sn: 'SN = 4 (4 σ; hoặc 3 σ + 1 cặp e; hoặc 2 σ + 2 cặp e)',
    geom: 'Tứ diện (CH₄) · Chóp tam giác (NH₃) · Chữ V (H₂O)',
    angle: '109,5° → 107° → 104,5°',
    examples: 'CH₄, NH₃, H₂O, C no trong alkane/alcohol',
    leftover: 'Không còn AO p thuần khiết → chỉ tạo liên kết đơn σ.',
    color: '#E84A27',
  },
];

export default function HybridLessonPanel({ onGoPractice }) {
  const [tab, setTab] = useState('overlap'); // 'overlap' | 'hyb' | 'vsepr'
  const [ovId, setOvId] = useState('ss');
  const activeOv = OVERLAP_DEMOS.find(d => d.id === ovId) || OVERLAP_DEMOS[0];

  return (
    <div className="space-y-4">
      {/* Thanh chuyển 3 phần bài giảng */}
      <div className="bg-white rounded-2xl p-2.5 border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'overlap', label: '1. Xen phủ trục (σ) vs Xen phủ bên (π)', icon: Layers },
            { id: 'hyb', label: '2. Cơ chế Lai hóa & Công thức tính nhanh SN', icon: Sparkles },
            { id: 'vsepr', label: '3. Hiệu ứng ép góc VSEPR (CH₄ → NH₃ → H₂O)', icon: BookOpen },
          ].map(t => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold flex items-center gap-1.5 cursor-pointer transition ${
                  tab === t.id ? 'bg-[#1B263B] text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
        {onGoPractice && (
          <button
            onClick={onGoPractice}
            className="bg-[#E84A27] text-white text-xs font-extrabold px-4 py-2 rounded-xl cursor-pointer"
          >
            Vào luyện tập ngay →
          </button>
        )}
      </div>

      {/* PHẦN 1: XEN PHỦ ORBITAL */}
      {tab === 'overlap' && (
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-4">
          <div className="flex flex-wrap gap-2">
            {OVERLAP_DEMOS.map(d => (
              <button
                key={d.id}
                onClick={() => setOvId(d.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold border-2 cursor-pointer transition ${
                  ovId === d.id ? 'bg-[#E84A27] text-white border-[#E84A27]' : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-[#1B263B]'
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
            <div className="lg:col-span-6">
              <ZoomableSvgFrame
                baseWidth={360}
                baseHeight={175}
                svgClassName="w-full max-w-md h-auto"
                title={activeOv.label}
                subtitle={`Ví dụ: ${activeOv.example}`}
                resetKey={ovId}
                testId="lesson-overlap-svg"
              >
                {/* Trục liên kết */}
                <line x1="20" y1="88" x2="340" y2="88" stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="5 4" />
                <text x="335" y="78" textAnchor="end" fontSize="10" fontWeight="700" fill="#64748B">trục liên kết</text>

                {ovId === 'ss' && (
                  <g>
                    <circle cx="145" cy="88" r="46" fill="#3B82F6" fillOpacity="0.32" stroke="#2563EB" strokeWidth="2.5" />
                    <circle cx="215" cy="88" r="46" fill="#EF4444" fillOpacity="0.32" stroke="#DC2626" strokeWidth="2.5" />
                    <ellipse cx="180" cy="88" rx="14" ry="30" fill="#1D4ED8" fillOpacity="0.45" />
                    <circle cx="145" cy="88" r="11" fill="#fff" stroke="#1B263B" strokeWidth="2" />
                    <text x="145" y="92" textAnchor="middle" fontSize="11" fontWeight="900" fill="#1B263B">H</text>
                    <circle cx="215" cy="88" r="11" fill="#fff" stroke="#1B263B" strokeWidth="2" />
                    <text x="215" y="92" textAnchor="middle" fontSize="11" fontWeight="900" fill="#1B263B">H</text>
                    <text x="180" y="156" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#1D4ED8">Vùng xen phủ trục σ (1s – 1s)</text>
                  </g>
                )}

                {ovId === 'sp' && (
                  <g>
                    <circle cx="132" cy="88" r="42" fill="#3B82F6" fillOpacity="0.32" stroke="#2563EB" strokeWidth="2.5" />
                    <ellipse cx="192" cy="88" rx="34" ry="20" fill="#EF4444" fillOpacity="0.35" stroke="#DC2626" strokeWidth="2.2" />
                    <ellipse cx="264" cy="88" rx="34" ry="20" fill="#EF4444" fillOpacity="0.22" stroke="#DC2626" strokeWidth="2.2" />
                    <circle cx="132" cy="88" r="11" fill="#fff" stroke="#1B263B" strokeWidth="2" />
                    <text x="132" y="92" textAnchor="middle" fontSize="11" fontWeight="900" fill="#1B263B">H</text>
                    <circle cx="228" cy="88" r="12" fill="#fff" stroke="#1B263B" strokeWidth="2" />
                    <text x="228" y="92" textAnchor="middle" fontSize="11" fontWeight="900" fill="#1B263B">F</text>
                    <text x="180" y="156" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#1D4ED8">Xen phủ trục σ (1s – 2p)</text>
                  </g>
                )}

                {ovId === 'pp_sigma' && (
                  <g>
                    <ellipse cx="100" cy="88" rx="32" ry="20" fill="#3B82F6" fillOpacity="0.22" stroke="#2563EB" strokeWidth="2.2" />
                    <ellipse cx="166" cy="88" rx="32" ry="20" fill="#3B82F6" fillOpacity="0.38" stroke="#2563EB" strokeWidth="2.2" />
                    <ellipse cx="194" cy="88" rx="32" ry="20" fill="#EF4444" fillOpacity="0.38" stroke="#DC2626" strokeWidth="2.2" />
                    <ellipse cx="260" cy="88" rx="32" ry="20" fill="#EF4444" fillOpacity="0.22" stroke="#DC2626" strokeWidth="2.2" />
                    <circle cx="133" cy="88" r="12" fill="#fff" stroke="#1B263B" strokeWidth="2" />
                    <text x="133" y="92" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#1B263B">Cl</text>
                    <circle cx="227" cy="88" r="12" fill="#fff" stroke="#1B263B" strokeWidth="2" />
                    <text x="227" y="92" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#1B263B">Cl</text>
                    <text x="180" y="156" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#1D4ED8">Xen phủ trục σ (p – p đối đầu)</text>
                  </g>
                )}

                {ovId === 'pp_pi' && (
                  <g>
                    {/* Đám mây electron đặc liên tục phía trên & dưới trục liên kết */}
                    <path
                      d="M 134 52 C 146 18, 214 18, 226 52 C 214 64, 194 54, 180 56 C 166 54, 146 64, 134 52 Z"
                      fill="#8B5CF6"
                      fillOpacity="0.42"
                      stroke="#7C3AED"
                      strokeWidth="1.8"
                    />
                    <path
                      d="M 134 124 C 146 158, 214 158, 226 124 C 214 112, 194 122, 180 120 C 166 122, 146 112, 134 124 Z"
                      fill="#8B5CF6"
                      fillOpacity="0.42"
                      stroke="#7C3AED"
                      strokeWidth="1.8"
                    />
                    <g transform="translate(145, 88) rotate(10)">
                      <ellipse cx="0" cy="-36" rx="20" ry="34" fill="#3B82F6" fillOpacity="0.35" stroke="#2563EB" strokeWidth="2.2" />
                      <ellipse cx="0" cy="36" rx="20" ry="34" fill="#3B82F6" fillOpacity="0.25" stroke="#2563EB" strokeWidth="2.2" />
                    </g>
                    <g transform="translate(215, 88) rotate(-10)">
                      <ellipse cx="0" cy="-36" rx="20" ry="34" fill="#EF4444" fillOpacity="0.35" stroke="#DC2626" strokeWidth="2.2" />
                      <ellipse cx="0" cy="36" rx="20" ry="34" fill="#EF4444" fillOpacity="0.25" stroke="#DC2626" strokeWidth="2.2" />
                    </g>
                    <circle cx="145" cy="88" r="12" fill="#fff" stroke="#1B263B" strokeWidth="2" />
                    <text x="145" y="92" textAnchor="middle" fontSize="11" fontWeight="900" fill="#1B263B">C</text>
                    <circle cx="215" cy="88" r="12" fill="#fff" stroke="#1B263B" strokeWidth="2" />
                    <text x="215" y="92" textAnchor="middle" fontSize="11" fontWeight="900" fill="#1B263B">C</text>
                    <text x="180" y="16" textAnchor="middle" fontSize="11" fontWeight="800" fill="#7C3AED">Đám mây xen phủ bên (π) — trên &amp; dưới trục</text>
                  </g>
                )}
              </ZoomableSvgFrame>
            </div>

            <div className="lg:col-span-6 space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-lg bg-[#1B263B] text-white text-xs font-extrabold">{activeOv.bondType}</span>
                <span className="px-3 py-1 rounded-lg bg-amber-100 text-amber-900 text-xs font-extrabold">Ví dụ: {activeOv.example}</span>
              </div>
              <div className="text-sm font-extrabold text-[#E84A27]">{activeOv.strength}</div>
              <p className="text-sm text-slate-700 leading-relaxed">{activeOv.desc}</p>
              <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-3 text-xs text-indigo-950 space-y-1">
                <div className="font-extrabold">Quy tắc đếm nhanh σ và π:</div>
                <div>• Liên kết đơn (—): <b>1 σ</b> · Liên kết đôi (=): <b>1 σ + 1 π</b> · Liên kết ba (≡): <b>1 σ + 2 π</b>.</div>
                <div>• Mẹo phân tử <b>mạch hở</b>: Tổng số liên kết σ = <b>(Tổng số nguyên tử) − 1</b>.</div>
                <div>• Ví dụ đối chiếu Chương 3: <b>H₂O₂</b> (3 σ, 0 π), <b>propadiene</b> CH₂=C=CH₂ (6 σ, 2 π), <b>vinylacetylene</b> CH₂=CH–C≡CH (7 σ, 3 π), <b>but-2-yne</b> CH₃–C≡C–CH₃ (9 σ, 2 π).</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PHẦN 2: CƠ CHẾ LAI HÓA & CÔNG THỨC SN */}
      {tab === 'hyb' && (
        <div className="space-y-4">
          <div className="bg-[#1B263B] text-white rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-xs font-extrabold uppercase text-amber-300">Công thức tính nhanh trạng thái lai hóa</div>
              <div className="text-base sm:text-lg font-black mt-1">
                Số vùng electron (SN) = (Số liên kết σ) + (Số cặp e chưa liên kết)
              </div>
            </div>
            <div className="flex flex-wrap gap-2 text-xs font-extrabold shrink-0">
              <span className="bg-blue-600 px-3 py-1.5 rounded-xl">SN = 2 → sp</span>
              <span className="bg-violet-600 px-3 py-1.5 rounded-xl">SN = 3 → sp²</span>
              <span className="bg-[#E84A27] px-3 py-1.5 rounded-xl">SN = 4 → sp³</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {HYB_CARDS.map(card => (
              <div key={card.type} className="bg-white rounded-2xl p-4 border-2 border-slate-200 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xl font-black" style={{ color: card.color }}>Lai hóa {card.type}</span>
                  <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-xs font-extrabold text-[#1B263B]">{card.angle}</span>
                </div>
                <div className="text-xs font-extrabold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800">
                  {card.mix}
                </div>
                <div className="space-y-1.5 text-xs text-slate-700 leading-relaxed">
                  <div><b>Điều kiện:</b> {card.sn}</div>
                  <div><b>Hình học:</b> {card.geom}</div>
                  <div><b>Ví dụ tiêu biểu:</b> <span className="font-bold text-[#1B263B]">{card.examples}</span></div>
                  <div className="text-indigo-800 bg-indigo-50 rounded-lg p-2 border border-indigo-100">{card.leftover}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* PHẦN 3: HIỆU ỨNG ÉP GÓC VSEPR */}
      {tab === 'vsepr' && (
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-4">
          <div>
            <h3 className="text-base font-black text-[#1B263B]">Cùng lai hóa sp³ (SN = 4), vì sao góc liên kết giảm dần: CH₄ (109,5°) → NH₃ (107°) → H₂O (104,5°)?</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Cặp electron chưa liên kết (LP) chỉ chịu lực hút của 1 hạt nhân nên phồng to hơn cặp e liên kết (BP), đẩy mạnh các liên kết lại gần nhau.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { f: 'CH₄', lp: '0 cặp e tự do', bp: '4 liên kết σ', geom: 'Tứ diện đều', angle: '109,5°', col: '#16A34A', note: '4 cặp e liên kết đẩy nhau hoàn toàn đối xứng → giữ nguyên góc tứ diện chuẩn.' },
              { f: 'NH₃', lp: '1 cặp e tự do', bp: '3 liên kết σ', geom: 'Chóp tam giác', angle: '107°', col: '#2563EB', note: '1 cặp e tự do trên N đẩy mạnh 3 liên kết N–H làm góc giảm 2,5°.' },
              { f: 'H₂O', lp: '2 cặp e tự do', bp: '2 liên kết σ', geom: 'Chữ V (Góc)', angle: '104,5°', col: '#DC2626', note: '2 cặp e tự do trên O đẩy nhau cực mạnh (LP–LP > LP–BP > BP–BP) ép góc còn 104,5°.' },
            ].map(item => (
              <div key={item.f} className="bg-slate-50 border-2 border-slate-200 rounded-2xl p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xl font-black text-[#1B263B]">{item.f}</span>
                  <span className="px-2.5 py-1 rounded-xl text-xs font-black text-white" style={{ backgroundColor: item.col }}>{item.angle}</span>
                </div>
                <div className="flex flex-wrap gap-1.5 text-[11px] font-bold">
                  <span className="bg-white border border-slate-200 px-2 py-0.5 rounded-md text-slate-700">{item.bp}</span>
                  <span className="bg-amber-100 border border-amber-200 px-2 py-0.5 rounded-md text-amber-900">{item.lp}</span>
                </div>
                <div className="text-xs font-extrabold text-[#E84A27]">Hình học: {item.geom}</div>
                <p className="text-xs text-slate-600 leading-relaxed">{item.note}</p>
              </div>
            ))}
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-950 flex items-start gap-2">
            <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <span><b>Thứ tự lực đẩy VSEPR:</b> Cặp e tự do – Cặp e tự do (LP–LP) &gt; Cặp e tự do – Cặp e liên kết (LP–BP) &gt; Cặp e liên kết – Cặp e liên kết (BP–BP).</span>
          </div>
        </div>
      )}
    </div>
  );
}
