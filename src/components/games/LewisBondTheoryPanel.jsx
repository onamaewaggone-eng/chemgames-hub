import React, { useState } from 'react';
import { ArrowRight, ArrowLeftRight, Sparkles } from '../Icons';
import { playSound } from '../../utils/helpers';

const MECHANISMS = [
  {
    id: 'ionic',
    pill: '1. Nhường – Nhận (Ion: NaCl)',
    title: 'Cơ chế Nhường – Nhận electron (Liên kết Ion: NaCl)',
    badge: '2 vòng tách biệt · Hút tĩnh điện',
    targetFormula: 'NaCl',
    targetSaltMode: 'ion',
    beforeCaption: 'Na (11e: 2, 8, 1) có 1e lớp ngoài dễ nhường; Cl (17e: 2, 8, 7) có 7e lớp ngoài thiếu 1e.',
    afterCaption: '1e của Na tách hẳn sang Cl → tạo 2 ion trái dấu [Na]⁺ và [Cl]⁻ hút nhau bằng lực tĩnh điện (không dùng chung e).',
    rows: [
      {
        el: 'Na (Z = 11)',
        before: '11e (2, 8, 1) · 1e lớp ngoài',
        action: 'Nhường hẳn 1e cho Cl → thành [Na]⁺',
        after: '10e (2, 8) · còn 8e lớp trong giống Ne',
        tone: 'text-orange-900 bg-orange-50/60',
      },
      {
        el: 'Cl (Z = 17)',
        before: '17e (2, 8, 7) · 7e lớp ngoài',
        action: 'Nhận hẳn 1e từ Na → thành [Cl]⁻',
        after: '18e (2, 8, 8) · đạt 8e lớp ngoài giống Ar',
        tone: 'text-sky-900 bg-sky-50/60',
      },
    ],
    keyNote: 'Mấu chốt cần nhớ: Liên kết ion có sự chuyển hẳn electron từ kim loại sang phi kim — hai lớp vỏ tách rời hoàn toàn.',
  },
  {
    id: 'covalent',
    pill: '2. Góp chung đều (CHT: HCl)',
    title: 'Cơ chế Góp chung đều (Liên kết Cộng hóa trị thường: HCl)',
    badge: 'Vùng giao nhau (Venn) · Mỗi bên góp 1e',
    targetFormula: 'HCl',
    targetSaltMode: 'ctct_dative',
    beforeCaption: 'H có 1e độc thân (thiếu 1e để đạt 2e giống He); Cl có 7e lớp ngoài (thiếu 1e để đạt 8e giống Ar).',
    afterCaption: 'Mỗi nguyên tử góp 1e tạo 1 cặp 2e dùng chung nằm trong vùng giao nhau — cặp 2e này được đếm cho CẢ H lẫn Cl.',
    rows: [
      {
        el: 'H (Z = 1)',
        before: '1e hóa trị (1e độc thân)',
        action: 'Góp 1e vào vùng chung với Cl',
        after: '2e dùng chung (đạt cấu hình bền giống He)',
        tone: 'text-orange-900 bg-orange-50/60',
      },
      {
        el: 'Cl (Z = 17)',
        before: '7e hóa trị (3 cặp riêng + 1e lẻ)',
        action: 'Góp 1e vào vùng chung + giữ 6e riêng',
        after: '8e xung quanh (2e chung + 6e riêng, giống Ar)',
        tone: 'text-sky-900 bg-sky-50/60',
      },
    ],
    keyNote: 'Mấu chốt cần nhớ: Trong liên kết cộng hóa trị thường, cả 2 nguyên tử cùng góp số e bằng nhau và dùng chung vùng giao nhau.',
  },
  {
    id: 'dative',
    pill: '3. Cho – Nhận (NH₃ + H⁺ → [NH₄]⁺)',
    title: 'Cơ chế Cho – Nhận (Liên kết Cộng hóa trị phối trí: [NH₄]⁺)',
    badge: '1 bên góp cả cặp 2e · Mũi tên N → H',
    targetFormula: 'NH₄⁺',
    targetSaltMode: 'ctct_dative',
    beforeCaption: 'Trong NH₃, N đã đủ 8e và còn dư 1 cặp 2e tự do; ion H⁺ có orbital 1s trống hoàn toàn (0e).',
    afterCaption: 'N đưa cả cặp 2e tự do vào vùng giao nhau với H⁺ (biểu diễn N → H). Đặc biệt: N KHÔNG mất e, vẫn đủ 8e xung quanh!',
    rows: [
      {
        el: 'N (trong NH₃)',
        before: '8e xung quanh (3 cặp chung + 1 cặp riêng)',
        action: 'Đưa 1 cặp 2e riêng vào vùng chung (N → H), KHÔNG mất e',
        after: 'Vẫn đủ 8e xung quanh (4 cặp e chung)',
        tone: 'text-emerald-900 bg-emerald-50/70',
      },
      {
        el: 'Ion H⁺',
        before: '0e (orbital 1s trống)',
        action: 'Nhận dùng chung cặp 2e do N đưa ra',
        after: '2e dùng chung (đạt cấu hình bền giống He)',
        tone: 'text-amber-900 bg-amber-50/70',
      },
    ],
    keyNote: 'Mấu chốt hay bị nhầm: N KHÔNG cho đứt 2e (nếu mất hẳn sẽ thành 6e, sai!). N chỉ đưa cặp 2e ra DÙNG CHUNG nên tổng e quanh N vẫn giữ nguyên 8e.',
  },
];

function IonicMechanismSvg({ isAfter }) {
  return (
    <svg viewBox="0 0 460 205" className="w-full h-auto bg-white rounded-xl border border-slate-200" role="img" aria-label="Mô phỏng cơ chế nhường nhận electron tạo liên kết ion NaCl">
      <defs>
        <marker id="lewis-th-arr" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
          <polygon points="0 0, 8 4, 0 8" fill="#E84A27" />
        </marker>
      </defs>

      {!isAfter ? (
        <g>
          {/* Na trước liên kết: 2 vòng (lớp 2: 8e, lớp 3: 1e cam) */}
          <circle cx="115" cy="105" r="58" fill="#FFF7ED" stroke="#F59E0B" strokeWidth="1.8" strokeDasharray="5 3" />
          <circle cx="115" cy="105" r="38" fill="#FFEDD5" stroke="#EA580C" strokeWidth="1.5" />
          <circle cx="115" cy="105" r="18" fill="#1B263B" />
          <text x="115" y="110" textAnchor="middle" fontSize="13" fontWeight="900" fill="#FFFFFF">Na</text>
          <text x="115" y="182" textAnchor="middle" fontSize="12" fontWeight="800" fill="#C2410C">Na (2, 8, 1 · 11e)</text>
          {/* 1e lớp ngoài cùng của Na */}
          <circle cx="173" cy="105" r="6" fill="#E84A27" stroke="#FFFFFF" strokeWidth="1.6" />
          <text x="173" y="92" textAnchor="middle" fontSize="11" fontWeight="900" fill="#E84A27">1e</text>

          {/* Mũi tên chuyển hẳn 1e từ Na -> Cl */}
          <path d="M 183 98 Q 225 58 273 98" fill="none" stroke="#E84A27" strokeWidth="2.4" markerEnd="url(#lewis-th-arr)" />
          <rect x="190" y="45" width="76" height="22" rx="7" fill="#FEF2F2" stroke="#FCA5A5" strokeWidth="1.2" />
          <text x="228" y="60" textAnchor="middle" fontSize="11" fontWeight="800" fill="#DC2626">Chuyển 1e</text>

          {/* Cl trước liên kết: lớp ngoài 7e xanh + 1 ô khuyết */}
          <circle cx="340" cy="105" r="58" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2" />
          <circle cx="340" cy="105" r="19" fill="#1D4ED8" />
          <text x="340" y="110" textAnchor="middle" fontSize="13" fontWeight="900" fill="#FFFFFF">Cl</text>
          <text x="340" y="182" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1D4ED8">Cl (2, 8, 7 · 17e)</text>

          {/* 7e lớp ngoài của Cl + 1 lỗ khuyết bên trái */}
          {[
            [334, 47], [346, 47],
            [398, 99], [398, 111],
            [334, 163], [346, 163],
            [282, 113],
          ].map(([cx, cy], idx) => (
            <circle key={idx} cx={cx} cy={cy} r="4.8" fill="#2563EB" stroke="#FFFFFF" strokeWidth="1.2" />
          ))}
          <circle cx="282" cy="98" r="5.5" fill="#FFFFFF" stroke="#E84A27" strokeWidth="1.8" strokeDasharray="2 2" />
        </g>
      ) : (
        <g>
          {/* [Na]+ tách biệt: mất hẳn lớp 3, còn lớp 2 (8e) */}
          <path d="M 60 44 L 50 44 L 50 164 L 60 164" fill="none" stroke="#1B263B" strokeWidth="2.8" />
          <path d="M 164 44 L 174 44 L 174 164 L 164 164" fill="none" stroke="#1B263B" strokeWidth="2.8" />
          <text x="180" y="54" fontSize="18" fontWeight="900" fill="#E84A27">+</text>
          <circle cx="112" cy="104" r="40" fill="#ECFDF5" stroke="#10B981" strokeWidth="2.2" />
          <circle cx="112" cy="104" r="18" fill="#1B263B" />
          <text x="112" y="109" textAnchor="middle" fontSize="13" fontWeight="900" fill="#FFFFFF">Na</text>
          {/* 8e lớp trong của Na+ */}
          {[
            [106, 64], [118, 64], [152, 98], [152, 110],
            [106, 144], [118, 144], [72, 98], [72, 110],
          ].map(([cx, cy], idx) => (
            <circle key={idx} cx={cx} cy={cy} r="4" fill="#10B981" stroke="#FFFFFF" strokeWidth="1" />
          ))}
          <text x="112" y="186" textAnchor="middle" fontSize="12" fontWeight="800" fill="#047857">[Na]⁺ · 10e (giống Ne)</text>

          {/* Tia hút tĩnh điện ở giữa */}
          <line x1="188" y1="104" x2="246" y2="104" stroke="#E84A27" strokeWidth="2.4" strokeDasharray="5 4" />
          <text x="217" y="95" textAnchor="middle" fontSize="11" fontWeight="900" fill="#E84A27">Hút tĩnh điện</text>
          <text x="217" y="122" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#64748B">(2 vòng tách rời)</text>

          {/* [Cl]- tách biệt: đủ 8e (7 xanh + 1 cam nhận từ Na) */}
          <path d="M 272 34 L 260 34 L 260 168 L 272 168" fill="none" stroke="#1D4ED8" strokeWidth="2.8" />
          <path d="M 402 34 L 414 34 L 414 168 L 402 168" fill="none" stroke="#1D4ED8" strokeWidth="2.8" />
          <text x="421" y="48" fontSize="20" fontWeight="900" fill="#2563EB">−</text>
          <circle cx="337" cy="102" r="54" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2.2" />
          <circle cx="337" cy="102" r="19" fill="#1D4ED8" />
          <text x="337" y="107" textAnchor="middle" fontSize="13" fontWeight="900" fill="#FFFFFF">Cl</text>
          {[
            [331, 48], [343, 48],
            [391, 96], [391, 108],
            [331, 156], [343, 156],
            [283, 109],
          ].map(([cx, cy], idx) => (
            <circle key={idx} cx={cx} cy={cy} r="4.8" fill="#2563EB" stroke="#FFFFFF" strokeWidth="1.2" />
          ))}
          {/* 1e đỏ cam vừa nhận từ Na */}
          <circle cx="283" cy="95" r="5.6" fill="#E84A27" stroke="#FFFFFF" strokeWidth="1.5" />
          <text x="337" y="186" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1D4ED8">[Cl]⁻ · 18e (giống Ar)</text>
        </g>
      )}
    </svg>
  );
}

function CovalentMechanismSvg({ isAfter }) {
  return (
    <svg viewBox="0 0 460 205" className="w-full h-auto bg-white rounded-xl border border-slate-200" role="img" aria-label="Mô phỏng cơ chế góp chung đều tạo liên kết cộng hóa trị HCl">
      {!isAfter ? (
        <g>
          {/* H bên trái */}
          <circle cx="135" cy="104" r="42" fill="#FFF7ED" stroke="#E84A27" strokeWidth="2" />
          <circle cx="135" cy="104" r="16" fill="#E84A27" />
          <text x="135" y="109" textAnchor="middle" fontSize="13" fontWeight="900" fill="#FFFFFF">H</text>
          <circle cx="177" cy="104" r="5.5" fill="#E84A27" stroke="#FFFFFF" strokeWidth="1.4" />
          <text x="135" y="176" textAnchor="middle" fontSize="12" fontWeight="800" fill="#C2410C">H (1e · góp 1e)</text>

          {/* Mũi tên tiến lại gần */}
          <text x="218" y="108" textAnchor="middle" fontSize="18" fontWeight="900" fill="#1B263B">+</text>
          <text x="218" y="80" textAnchor="middle" fontSize="11" fontWeight="800" fill="#475569">Góp chung đều</text>

          {/* Cl bên phải */}
          <circle cx="318" cy="104" r="56" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2" />
          <circle cx="318" cy="104" r="18" fill="#1D4ED8" />
          <text x="318" y="109" textAnchor="middle" fontSize="13" fontWeight="900" fill="#FFFFFF">Cl</text>
          {[
            [312, 48], [324, 48],
            [374, 98], [374, 110],
            [312, 160], [324, 160],
            [262, 104],
          ].map(([cx, cy], idx) => (
            <circle key={idx} cx={cx} cy={cy} r="5" fill="#2563EB" stroke="#FFFFFF" strokeWidth="1.2" />
          ))}
          <text x="318" y="182" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1D4ED8">Cl (7e · góp 1e)</text>
        </g>
      ) : (
        <g>
          {/* Biểu đồ Venn giao nhau của H và Cl */}
          <circle cx="176" cy="104" r="52" fill="#FED7AA" fillOpacity="0.4" stroke="#E84A27" strokeWidth="2.3" />
          <circle cx="272" cy="104" r="66" fill="#BFDBFE" fillOpacity="0.38" stroke="#2563EB" strokeWidth="2.3" />

          {/* Vùng giao nhau nổi bật */}
          <ellipse cx="217" cy="104" rx="14" ry="26" fill="#FEF08A" fillOpacity="0.82" stroke="#D97706" strokeWidth="1.5" strokeDasharray="3 2" />
          {/* 1 cặp 2e dùng chung (1 cam của H + 1 xanh của Cl) */}
          <circle cx="217" cy="95" r="5.5" fill="#E84A27" stroke="#FFFFFF" strokeWidth="1.4" />
          <circle cx="217" cy="113" r="5.5" fill="#2563EB" stroke="#FFFFFF" strokeWidth="1.4" />

          {/* Hạt nhân H và Cl */}
          <circle cx="158" cy="104" r="16" fill="#E84A27" />
          <text x="158" y="109" textAnchor="middle" fontSize="13" fontWeight="900" fill="#FFFFFF">H</text>
          <circle cx="288" cy="104" r="18" fill="#1D4ED8" />
          <text x="288" y="109" textAnchor="middle" fontSize="13" fontWeight="900" fill="#FFFFFF">Cl</text>

          {/* 3 cặp e riêng quanh Cl */}
          {[
            [274, 39], [288, 39],
            [338, 97], [338, 111],
            [274, 169], [288, 169],
          ].map(([cx, cy], idx) => (
            <circle key={idx} cx={cx} cy={cy} r="4.8" fill="#2563EB" stroke="#FFFFFF" strokeWidth="1.2" />
          ))}

          {/* Chú thích trên & dưới */}
          <rect x="130" y="10" width="184" height="22" rx="8" fill="#FEFCE8" stroke="#F59E0B" strokeWidth="1.2" />
          <text x="222" y="25" textAnchor="middle" fontSize="11" fontWeight="800" fill="#92400E">
            Cặp 2e chung đếm cho CẢ H &amp; Cl
          </text>
          <text x="158" y="188" textAnchor="middle" fontSize="12" fontWeight="800" fill="#C2410C">H: đủ 2e ✓</text>
          <text x="288" y="188" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1D4ED8">Cl: đủ 8e ✓ (H–Cl)</text>
        </g>
      )}
    </svg>
  );
}

function DativeMechanismSvg({ isAfter }) {
  return (
    <svg viewBox="0 0 460 205" className="w-full h-auto bg-white rounded-xl border border-slate-200" role="img" aria-label="Mô phỏng cơ chế cho nhận NH3 và H+ tạo ion NH4+">
      <defs>
        <marker id="lewis-dat-arr" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
          <polygon points="0 0, 8 4, 0 8" fill="#E84A27" />
        </marker>
      </defs>

      {!isAfter ? (
        <g>
          {/* NH3 bên trái */}
          <circle cx="150" cy="105" r="50" fill="#ECFDF5" stroke="#10B981" strokeWidth="2" />
          <line x1="150" y1="105" x2="150" y2="48" stroke="#1B263B" strokeWidth="2.4" />
          <line x1="150" y1="105" x2="94" y2="105" stroke="#1B263B" strokeWidth="2.4" />
          <line x1="150" y1="105" x2="150" y2="162" stroke="#1B263B" strokeWidth="2.4" />

          <circle cx="150" cy="105" r="18" fill="#047857" />
          <text x="150" y="110" textAnchor="middle" fontSize="13" fontWeight="900" fill="#FFFFFF">N</text>
          {[
            [150, 42],
            [86, 105],
            [150, 168],
          ].map(([cx, cy], i) => (
            <g key={i}>
              <circle cx={cx} cy={cy} r="13" fill="#F1F5F9" stroke="#475569" strokeWidth="1.6" />
              <text x={cx} y={cy + 4} textAnchor="middle" fontSize="11" fontWeight="900" fill="#1B263B">H</text>
            </g>
          ))}

          {/* Cặp 2e tự do màu cam của N */}
          <ellipse cx="198" cy="105" rx="11" ry="19" fill="#FFEDD5" stroke="#E84A27" strokeWidth="1.5" />
          <circle cx="198" cy="97" r="4.8" fill="#E84A27" />
          <circle cx="198" cy="113" r="4.8" fill="#E84A27" />

          {/* Mũi tên đưa cả cặp 2e tới H+ */}
          <line x1="214" y1="105" x2="292" y2="105" stroke="#E84A27" strokeWidth="2.4" markerEnd="url(#lewis-dat-arr)" />
          <text x="254" y="92" textAnchor="middle" fontSize="11" fontWeight="800" fill="#E84A27">Đưa cặp 2e</text>

          {/* H+ bên phải (orbital trống 0e) */}
          <circle cx="348" cy="105" r="36" fill="#FEF2F2" stroke="#DC2626" strokeWidth="2" strokeDasharray="5 3" />
          <circle cx="348" cy="105" r="16" fill="#DC2626" />
          <text x="348" y="110" textAnchor="middle" fontSize="12" fontWeight="900" fill="#FFFFFF">H⁺</text>
          <text x="348" y="160" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#B91C1C">H⁺ (0e · orbital trống)</text>
          <text x="150" y="194" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#047857">NH₃ (N đủ 8e, dư 1 cặp riêng)</text>
        </g>
      ) : (
        <g>
          {/* Ngoặc vuông [ NH4 ]+ */}
          <path d="M 68 24 L 54 24 L 54 176 L 68 176" fill="none" stroke="#1B263B" strokeWidth="2.8" />
          <path d="M 380 24 L 394 24 L 394 176 L 380 176" fill="none" stroke="#1B263B" strokeWidth="2.8" />
          <text x="403" y="42" fontSize="22" fontWeight="900" fill="#E84A27">+</text>

          {/* Vòng N giao nhau với vòng H cho–nhận */}
          <circle cx="176" cy="102" r="56" fill="#D1FAE5" fillOpacity="0.45" stroke="#059669" strokeWidth="2.2" />
          <circle cx="294" cy="102" r="46" fill="#FEF3C7" fillOpacity="0.48" stroke="#D97706" strokeWidth="2.2" />

          {/* Vùng giao nhau chứa cả 2 chấm cam của N + mũi tên N -> H */}
          <ellipse cx="242" cy="102" rx="16" ry="26" fill="#FFEDD5" stroke="#E84A27" strokeWidth="1.6" strokeDasharray="3 2" />
          <circle cx="242" cy="92" r="5" fill="#E84A27" stroke="#FFFFFF" strokeWidth="1.2" />
          <circle cx="242" cy="112" r="5" fill="#E84A27" stroke="#FFFFFF" strokeWidth="1.2" />
          <line x1="196" y1="102" x2="286" y2="102" stroke="#E84A27" strokeWidth="2.5" markerEnd="url(#lewis-dat-arr)" />

          {/* 3 LK đơn bình thường */}
          <line x1="176" y1="102" x2="176" y2="48" stroke="#1B263B" strokeWidth="2.4" />
          <line x1="176" y1="102" x2="112" y2="102" stroke="#1B263B" strokeWidth="2.4" />
          <line x1="176" y1="102" x2="176" y2="156" stroke="#1B263B" strokeWidth="2.4" />

          <circle cx="176" cy="102" r="18" fill="#047857" />
          <text x="176" y="107" textAnchor="middle" fontSize="13" fontWeight="900" fill="#FFFFFF">N</text>
          {[
            [176, 42],
            [104, 102],
            [176, 162],
          ].map(([cx, cy], i) => (
            <g key={i}>
              <circle cx={cx} cy={cy} r="13" fill="#F1F5F9" stroke="#475569" strokeWidth="1.6" />
              <text x={cx} y={cy + 4} textAnchor="middle" fontSize="11" fontWeight="900" fill="#1B263B">H</text>
            </g>
          ))}
          <circle cx="308" cy="102" r="15" fill="#D97706" />
          <text x="308" y="107" textAnchor="middle" fontSize="12" fontWeight="900" fill="#FFFFFF">H</text>

          <rect x="218" y="14" width="144" height="22" rx="8" fill="#ECFDF5" stroke="#10B981" strokeWidth="1.2" />
          <text x="290" y="29" textAnchor="middle" fontSize="11" fontWeight="800" fill="#047857">
            N vẫn đủ 8e · H⁺: 0e → 2e
          </text>
          <text x="224" y="195" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#1B263B">
            [NH₄]⁺: 3 liên kết CHT thường + 1 liên kết cho–nhận (N → H)
          </text>
        </g>
      )}
    </svg>
  );
}

/**
 * Tab 1 — Lý thuyết Liên kết (Ion · CHT · Cho–Nhận) trong LewisGame.jsx
 */
export default function LewisBondTheoryPanel({ soundEnabled = true, onOpenOnBoard }) {
  const [mechId, setMechId] = useState('ionic');
  const [phase, setPhase] = useState('after'); // 'before' | 'after'

  const mech = MECHANISMS.find((m) => m.id === mechId) || MECHANISMS[0];
  const isAfter = phase === 'after';

  return (
    <div
      data-testid="lewis-theory-panel"
      className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-4 text-sm"
    >
      {/* Header + Chọn 3 cơ chế */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div>
          <div className="text-xs font-extrabold uppercase tracking-wider text-[#E84A27]">
            Chặng 1 · Lý thuyết trực quan 3 Cơ chế Liên kết hóa học (Hóa học 10 KNTT)
          </div>
          <div className="text-[15px] sm:text-base font-black text-[#1B263B]">{mech.title}</div>
        </div>
        {onOpenOnBoard && (
          <button
            type="button"
            data-testid="lewis-theory-open-board-btn"
            onClick={() => {
              playSound('click', soundEnabled);
              onOpenOnBoard(mech.targetFormula, mech.targetSaltMode);
            }}
            className="px-4 py-2 rounded-xl bg-[#E84A27] hover:bg-[#d13f1e] text-white text-xs sm:text-sm font-extrabold cursor-pointer inline-flex items-center gap-1.5 shadow-xs transition"
          >
            <span>Mở {mech.targetFormula} trên Bảng vẽ</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* 3 nút chọn cơ chế */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-2" data-testid="lewis-theory-mech-tabs">
        {MECHANISMS.map((m) => {
          const active = m.id === mech.id;
          return (
            <button
              key={m.id}
              type="button"
              data-testid={`lewis-mech-${m.id}`}
              onClick={() => {
                setMechId(m.id);
                playSound('click', soundEnabled);
              }}
              className={`px-3.5 py-2.5 rounded-xl border-2 text-left cursor-pointer transition ${
                active
                  ? 'bg-[#1B263B] text-white border-[#1B263B] shadow-xs'
                  : 'bg-slate-50 text-[#1B263B] border-slate-200 hover:border-[#E84A27]'
              }`}
            >
              <div className="text-xs sm:text-sm font-extrabold">{m.pill}</div>
              <div className={`text-[11.5px] mt-0.5 ${active ? 'text-amber-300' : 'text-slate-500'}`}>
                {m.badge}
              </div>
            </button>
          );
        })}
      </div>

      {/* 2 cột: Trái = Mô phỏng SVG Trước <-> Sau | Phải = Bảng đếm tổng số e từng nguyên tố */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-6 bg-slate-50 rounded-2xl border border-slate-200 p-3.5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-extrabold uppercase text-slate-600">
              Trạng thái: <b className="text-[#E84A27]">{isAfter ? 'Sau liên kết' : 'Trước liên kết'}</b>
            </span>
            <button
              type="button"
              data-testid="lewis-theory-phase-toggle"
              onClick={() => {
                setPhase((p) => (p === 'before' ? 'after' : 'before'));
                playSound('click', soundEnabled);
              }}
              className="px-3 py-1.5 rounded-xl bg-[#1B263B] hover:bg-[#273856] text-white text-xs font-extrabold cursor-pointer inline-flex items-center gap-1.5 transition"
            >
              <ArrowLeftRight className="w-3.5 h-3.5 text-amber-300" />
              <span>Trước liên kết ⇄ Sau liên kết</span>
            </button>
          </div>

          {mech.id === 'ionic' && <IonicMechanismSvg isAfter={isAfter} />}
          {mech.id === 'covalent' && <CovalentMechanismSvg isAfter={isAfter} />}
          {mech.id === 'dative' && <DativeMechanismSvg isAfter={isAfter} />}

          <div className="rounded-xl bg-white border border-slate-200 px-3.5 py-2.5 text-[13.5px] text-slate-700 leading-relaxed">
            {isAfter ? mech.afterCaption : mech.beforeCaption}
          </div>
        </div>

        <div className="lg:col-span-6 space-y-3">
          <div className="bg-slate-50 rounded-2xl border border-slate-200 p-3.5 space-y-2.5">
            <div className="text-[14.5px] font-black text-[#1B263B]">
              Bảng đếm tổng số electron của từng nguyên tố (Trước → Sau):
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs sm:text-[13px] border-collapse bg-white rounded-xl overflow-hidden">
                <thead>
                  <tr className="bg-[#1B263B] text-white">
                    <th className="p-2.5 text-left">Nguyên tố</th>
                    <th className="p-2.5 text-left">Trước liên kết</th>
                    <th className="p-2.5 text-left">Biến đổi</th>
                    <th className="p-2.5 text-left">Sau liên kết</th>
                  </tr>
                </thead>
                <tbody>
                  {mech.rows.map((r) => (
                    <tr key={r.el} className={`border-t border-slate-200 ${r.tone}`}>
                      <td className="p-2.5 font-mono font-black whitespace-nowrap">{r.el}</td>
                      <td className="p-2.5 font-semibold">{r.before}</td>
                      <td className="p-2.5 font-semibold">{r.action}</td>
                      <td className="p-2.5 font-extrabold">{r.after}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-2xl bg-amber-50 border border-amber-300 p-3.5 text-[13.5px] text-amber-950 leading-relaxed flex items-start gap-2">
            <Sparkles className="w-4 h-4 text-[#E84A27] shrink-0 mt-0.5" />
            <span>{mech.keyNote}</span>
          </div>

          {/* Bảng đối chiếu nhanh 3 cơ chế */}
          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div className="rounded-xl bg-orange-50 border border-orange-200 p-2.5">
              <div className="font-black text-orange-950">Liên kết Ion</div>
              <div className="text-orange-800 font-semibold mt-0.5">Cho hẳn · 2 vòng rời</div>
            </div>
            <div className="rounded-xl bg-sky-50 border border-sky-200 p-2.5">
              <div className="font-black text-sky-950">CHT thường</div>
              <div className="text-sky-800 font-semibold mt-0.5">Mỗi bên góp 1e chung</div>
            </div>
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-2.5">
              <div className="font-black text-emerald-950">Cho – Nhận (→)</div>
              <div className="text-emerald-800 font-semibold mt-0.5">1 bên đưa cả cặp 2e</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const VALENCE_E_MAP = {
  H: 1, Li: 1, Na: 1, K: 1,
  Be: 2, Mg: 2, Ca: 2, Ba: 2,
  B: 3, Al: 3,
  C: 4, Si: 4,
  N: 5, P: 5,
  O: 6, S: 6,
  F: 7, Cl: 7, Br: 7, I: 7,
};

const IONIC_METALS = new Set(['Li', 'Na', 'K', 'Mg', 'Ca', 'Ba', 'Al']);

function edgeOrder(type) {
  if (type === 'double' || type === 'double_dative') return 2;
  if (type === 'triple') return 3;
  if (type === 'ionic') return 0;
  return 1;
}

/**
 * Hộp "Phân tích đếm e Trước → Sau" tự động thích ứng theo chất đang mở trên bảng vẽ Lewis
 */
export function LewisBeforeAfterBox({ mol, nodes = [], edges = [], saltMode = 'ion' }) {
  if (!mol || !nodes.length) return null;

  const isIonicMode = Boolean((mol.isIonic || mol.isSalt) && saltMode === 'ion');

  const summaryRows = [];
  const seenKey = new Set();

  nodes.forEach((n) => {
    const valInit = VALENCE_E_MAP[n.el] ?? 4;
    const incident = edges.filter((e) => e.from === n.id || e.to === n.id);
    const ionicCount = incident.filter((e) => e.type === 'ionic').length;
    const normalOrder = incident
      .filter((e) => e.type !== 'ionic' && e.type !== 'dative' && e.type !== 'double_dative')
      .reduce((s, e) => s + edgeOrder(e.type), 0);
    const dativeOut = incident
      .filter((e) => (e.type === 'dative' || e.type === 'double_dative') && e.from === n.id)
      .reduce((s, e) => s + edgeOrder(e.type), 0);
    const dativeIn = incident
      .filter((e) => (e.type === 'dative' || e.type === 'double_dative') && e.to === n.id)
      .reduce((s, e) => s + edgeOrder(e.type), 0);

    const loneE = Number(n.loneE || 0);
    const isMetalIon = isIonicMode && IONIC_METALS.has(n.el);
    const totalAfter = isMetalIon
      ? 8
      : loneE + 2 * (normalOrder + dativeOut + dativeIn);

    let action = '';
    if (isMetalIon) {
      action = `Nhường hẳn ${valInit}e tạo cation ${n.el}${valInit > 1 ? `${valInit}+` : '+'}`;
    } else if (isIonicMode && ionicCount > 0 && normalOrder === 0 && dativeOut === 0 && dativeIn === 0) {
      const gained = Math.max(1, 8 - valInit);
      action = `Nhận hẳn ${gained}e tạo anion [${n.el}]${gained > 1 ? `${gained}−` : '−'}`;
    } else {
      const parts = [];
      if (normalOrder > 0) parts.push(`góp chung ${normalOrder}e`);
      if (dativeOut > 0) parts.push(`cho dùng chung ${dativeOut} cặp 2e (→)`);
      if (dativeIn > 0) parts.push(`nhận dùng chung ${dativeIn} cặp 2e (→)`);
      if (ionicCount > 0) parts.push(`nhận ${ionicCount}e từ ion kim loại`);
      action = parts.length ? parts.join(' + ') : `giữ ${loneE}e tự do`;
    }

    const afterLabel = isMetalIon
      ? `0e lớp ngoài → còn 8e lớp trong bền ✓`
      : `${totalAfter}e xung quanh (${loneE}e riêng + ${totalAfter - loneE}e chung)${totalAfter === 8 || (n.el === 'H' && totalAfter === 2) ? ' ✓' : ''}`;

    const dedupKey = `${n.el}|${action}|${afterLabel}`;
    if (!seenKey.has(dedupKey)) {
      seenKey.add(dedupKey);
      summaryRows.push({
        el: n.el,
        before: `${valInit}e hóa trị`,
        action,
        after: afterLabel,
      });
    }
  });

  if (!summaryRows.length) return null;

  return (
    <div
      data-testid="lewis-before-after-box"
      className="rounded-2xl border border-sky-200 bg-sky-50/60 p-3.5 space-y-2 text-xs sm:text-[13px]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-black text-[#1B263B]">
          Phân tích đếm electron Trước → Sau của <span className="font-mono text-[#E84A27]">{mol.formula}</span>
        </span>
        <span className="px-2 py-0.5 rounded-lg bg-white border border-sky-200 text-[11px] font-bold text-sky-900">
          {isIonicMode ? 'Cơ chế Nhường – Nhận (Ion)' : 'Cơ chế Dùng chung (CHT / Cho–Nhận)'}
        </span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse bg-white rounded-xl overflow-hidden text-xs">
          <thead>
            <tr className="bg-slate-100 text-[#1B263B]">
              <th className="p-2 text-left border-b border-slate-200">Nguyên tử</th>
              <th className="p-2 text-left border-b border-slate-200">e hóa trị ban đầu</th>
              <th className="p-2 text-left border-b border-slate-200">Cơ chế tham gia</th>
              <th className="p-2 text-left border-b border-slate-200">Tổng e sau liên kết</th>
            </tr>
          </thead>
          <tbody className="text-slate-700">
            {summaryRows.map((r, i) => (
              <tr key={i} className="border-t border-slate-100">
                <td className="p-2 font-mono font-black text-[#1B263B]">{r.el}</td>
                <td className="p-2 font-semibold whitespace-nowrap">{r.before}</td>
                <td className="p-2 font-semibold">{r.action}</td>
                <td className="p-2 font-bold text-emerald-800">{r.after}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
