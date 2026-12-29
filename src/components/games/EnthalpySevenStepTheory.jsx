import React, { useState } from 'react';
import { ArrowRight, AlertTriangle, Lightbulb, XCircle, CheckCircle2 } from '../Icons';
import { playSound } from '../../utils/helpers';
import { useSvgUid } from '../shared/ChemSvgPrimitives';
import { CHEM_INK } from '../../config/chemVisualPalette';
import { veCongThuc } from '../../data/kho/congThuc';
import {
  HinhToaThuSvg,
  HinhKyHieuSvg,
  HinhDauHSvg,
  HinhMoc0Svg,
  HinhTaoThanhSvg,
  HinhLienKetSvg,
  VD_TAO_THANH,
} from '../shared/Grade10TheoryDiagrams';

/* ==================== KÝ HIỆU HÓA HỌC CHUẨN HTML <sub> / <sup> (0% _ hoặc ^) ==================== */

export const DrH = ({ with298 = true }) => (
  <span className="whitespace-nowrap">
    Δ<sub>r</sub>H<sup>°</sup>
    {with298 && <sub>298</sub>}
  </span>
);

export const DfH = ({ with298 = true }) => (
  <span className="whitespace-nowrap">
    Δ<sub>f</sub>H<sup>°</sup>
    {with298 && <sub>298</sub>}
  </span>
);

export const EbSym = () => (
  <span className="whitespace-nowrap">
    E<sub>b</sub>
  </span>
);

const STEP_META = [
  { id: 1, short: 'Trao đổi nhiệt', title: 'Bước 1 – Thực tế & Trao đổi nhiệt' },
  { id: 2, short: 'Ký hiệu & Trạng thái', title: 'Bước 2 – Biến thiên Enthalpy, Trạng thái & Điều kiện chuẩn' },
  {
    id: 3,
    short: 'Dấu & Giản đồ',
    title: (
      <>
        Bước 3 – Dấu của <DrH /> &amp; Giản đồ năng lượng
      </>
    ),
  },
  { id: 4, short: 'Mốc 0 mặt đất', title: 'Bước 4 – Nhiệt tạo thành chuẩn & Mốc 0 mặt đất' },
  {
    id: 5,
    short: (
      <>
        Theo <DfH with298={false} />
      </>
    ),
    title: 'Bước 5 – Công thức theo nhiệt tạo thành (Sau − Trước)',
  },
  {
    id: 6,
    short: (
      <>
        Theo <EbSym />
      </>
    ),
    title: 'Bước 6 – Công thức theo năng lượng liên kết (Cắt & Ghép)',
  },
  { id: 7, short: '4 Lỗi hay gặp', title: 'Bước 7 – 4 Lỗi sai hay gặp khi làm bài' },
];

/* ==================== SVG BƯỚC 1: TỎA NHIỆT vs THU NHIỆT ==================== */
function Step1HeatExchangeSvg() {
  const uid = useSvgUid('ch5s1');
  return (
    <svg
      viewBox="0 0 640 310"
      className="w-full h-auto bg-white rounded-2xl border border-slate-200"
      role="img"
      aria-label="Minh họa phản ứng tỏa nhiệt làm nóng xung quanh và thu nhiệt làm mát xung quanh"
      data-testid="ch5-step1-svg"
      fontFamily='"Inter Variable", Inter, system-ui, sans-serif'
    >
      <defs>
        <marker id={`${uid}-red`} markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
          <polygon points="0,0 8,4 0,8" fill={CHEM_INK.cam} />
        </marker>
        <marker id={`${uid}-blue`} markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
          <polygon points="0,0 8,4 0,8" fill={CHEM_INK.xanh} />
        </marker>
      </defs>

      {/* TRÁI: TỎA NHIỆT */}
      <g>
        <rect x="12" y="12" width="300" height="286" rx="16" fill="#FFF7ED" stroke="#FDBA74" strokeWidth="1.6" />
        {/* Biểu tượng ngọn lửa SVG thay cho emoji 🔥 */}
        <g transform="translate(46, 22)" data-svg-icon="flame">
          <path d="M9 1C12.5 5.5 15 9.2 13.4 14.5C12 17 6 17 4.6 14.5C3 9.2 5.5 5.5 9 1Z" fill={CHEM_INK.cam} />
          <path d="M9 6.5C11 9.4 12 11.4 11 14C10 15.2 8 15.2 7 14C6 11.4 7 9.4 9 6.5Z" fill="#FDE047" />
        </g>
        <text x="172" y="36" textAnchor="middle" fontSize="13.5" fontWeight="900" fill="#9A3412">
          TỎA NHIỆT (Exothermic)
        </text>

        {/* Đống than cháy đỏ */}
        <ellipse cx="136" cy="206" rx="54" ry="18" fill="#7C2D12" />
        <path d="M 96 202 L 116 178 L 138 192 L 158 175 L 178 202 Z" fill="#431407" />
        <circle cx="118" cy="196" r="10" fill="#EA580C" opacity="0.85" />
        <circle cx="142" cy="194" r="12" fill="#DC2626" opacity="0.9" />
        <circle cx="158" cy="199" r="9" fill="#F97316" opacity="0.85" />
        {/* Ngọn lửa */}
        <path
          d="M 136 118 C 154 140, 166 158, 156 184 C 148 194, 124 194, 116 184 C 106 158, 118 140, 136 118 Z"
          fill="#F97316"
        />
        <path
          d="M 136 138 C 146 154, 152 166, 146 182 C 141 188, 131 188, 126 182 C 120 166, 126 154, 136 138 Z"
          fill="#FDE047"
        />

        {/* 4 mũi tên đỏ đi RA ngoài */}
        <line x1="100" y1="146" x2="54" y2="106" stroke={CHEM_INK.cam} strokeWidth="3.2" markerEnd={`url(#${uid}-red)`} />
        <line x1="172" y1="146" x2="218" y2="106" stroke={CHEM_INK.cam} strokeWidth="3.2" markerEnd={`url(#${uid}-red)`} />
        <line x1="88" y1="184" x2="42" y2="184" stroke={CHEM_INK.cam} strokeWidth="3.2" markerEnd={`url(#${uid}-red)`} />
        <line x1="184" y1="184" x2="226" y2="184" stroke={CHEM_INK.cam} strokeWidth="3.2" markerEnd={`url(#${uid}-red)`} />
        <text x="136" y="88" textAnchor="middle" fontSize="13" fontWeight="700" fill={CHEM_INK.cam}>
          Nhiệt thoát ra môi trường
        </text>

        {/* Nhiệt kế mức đỏ dâng cao */}
        <g transform="translate(262, 68)">
          <rect x="-8" y="0" width="16" height="114" rx="8" fill="#FFFFFF" stroke="#64748B" strokeWidth="2" />
          <circle cx="0" cy="120" r="14" fill="#DC2626" stroke="#64748B" strokeWidth="2" />
          <rect x="-4" y="16" width="8" height="104" rx="4" fill="#DC2626" />
          <line x1="11" y1="22" x2="18" y2="22" stroke="#DC2626" strokeWidth="2" />
          <line x1="11" y1="52" x2="17" y2="52" stroke="#94A3B8" strokeWidth="1.5" />
          <line x1="11" y1="82" x2="17" y2="82" stroke="#94A3B8" strokeWidth="1.5" />
          <text x="0" y="-8" textAnchor="middle" fontSize="13" fontWeight="800" fill="#B91C1C">
            t° ↑
          </text>
        </g>

        <rect x="28" y="246" width="268" height="36" rx="10" fill="#FFEDD5" stroke="#FB923C" strokeWidth="1.2" />
        <text x="162" y="269" textAnchor="middle" fontSize="13" fontWeight="700" fill="#9A3412">
          Nhiệt đi ra → Xung quanh nóng lên
        </text>
      </g>

      {/* PHẢI: THU NHIỆT */}
      <g>
        <rect x="328" y="12" width="300" height="286" rx="16" fill="#EFF6FF" stroke="#93C5FD" strokeWidth="1.6" />
        {/* Biểu tượng bông tuyết 6 cánh SVG thay cho emoji ❄️ */}
        <g transform="translate(364, 30)" stroke={CHEM_INK.xanh} strokeWidth="2" strokeLinecap="round" data-svg-icon="snowflake">
          <line x1="0" y1="-8" x2="0" y2="8" />
          <line x1="-7" y1="-4" x2="7" y2="4" />
          <line x1="-7" y1="4" x2="7" y2="-4" />
          <circle cx="0" cy="0" r="2.2" fill="#FFFFFF" />
        </g>
        <text x="488" y="36" textAnchor="middle" fontSize="13.5" fontWeight="900" fill="#1E40AF">
          THU NHIỆT (Endothermic)
        </text>

        {/* Cốc thủy tinh có vệt sáng & mặt chất lỏng cong */}
        <path
          d="M 402 108 L 414 218 C 415 224, 487 224, 488 218 L 500 108 Z"
          fill="#FFFFFF"
          fillOpacity="0.88"
          stroke="#64748B"
          strokeWidth="2.4"
        />
        <path
          d="M 406 138 L 414 216 C 415 221, 487 221, 488 216 L 496 138 Z"
          fill="#EDF4FA"
        />
        <ellipse cx="451" cy="138" rx="45" ry="5" fill="#DCEAF7" stroke="#64748B" strokeOpacity="0.45" />
        <path d="M 412 118 L 420 208" stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round" strokeOpacity="0.75" />
        {/* Viên sủi ở đáy cốc */}
        <rect x="434" y="198" width="34" height="14" rx="7" fill="#FDE68A" stroke="#B98A0C" strokeWidth="1.6" />
        {/* Bọt khí sủi lên */}
        <circle cx="444" cy="184" r="3.5" fill="#FFFFFF" stroke={CHEM_INK.xanh} strokeWidth="1.2" />
        <circle cx="456" cy="176" r="4.5" fill="#FFFFFF" stroke={CHEM_INK.xanh} strokeWidth="1.2" />
        <circle cx="448" cy="162" r="3" fill="#FFFFFF" stroke={CHEM_INK.xanh} strokeWidth="1.2" />
        <circle cx="460" cy="152" r="3.8" fill="#FFFFFF" stroke={CHEM_INK.xanh} strokeWidth="1.2" />
        <circle cx="442" cy="146" r="2.8" fill="#FFFFFF" stroke={CHEM_INK.xanh} strokeWidth="1.2" />

        {/* 4 mũi tên xanh từ nước/ngoài đi VÀO viên sủi */}
        <line x1="366" y1="146" x2="424" y2="188" stroke={CHEM_INK.xanh} strokeWidth="3.2" markerEnd={`url(#${uid}-blue)`} />
        <line x1="536" y1="146" x2="478" y2="188" stroke={CHEM_INK.xanh} strokeWidth="3.2" markerEnd={`url(#${uid}-blue)`} />
        <line x1="362" y1="205" x2="422" y2="205" stroke={CHEM_INK.xanh} strokeWidth="3.2" markerEnd={`url(#${uid}-blue)`} />
        <line x1="538" y1="205" x2="480" y2="205" stroke={CHEM_INK.xanh} strokeWidth="3.2" markerEnd={`url(#${uid}-blue)`} />
        <text x="451" y="88" textAnchor="middle" fontSize="13" fontWeight="700" fill={CHEM_INK.xanh}>
          Hút nhiệt từ nước &amp; xung quanh
        </text>

        {/* Nhiệt kế mức xanh tụt xuống */}
        <g transform="translate(578, 68)">
          <rect x="-8" y="0" width="16" height="114" rx="8" fill="#FFFFFF" stroke="#64748B" strokeWidth="2" />
          <circle cx="0" cy="120" r="14" fill={CHEM_INK.xanh} stroke="#64748B" strokeWidth="2" />
          <rect x="-4" y="74" width="8" height="46" rx="4" fill={CHEM_INK.xanh} />
          <line x1="11" y1="22" x2="17" y2="22" stroke="#94A3B8" strokeWidth="1.5" />
          <line x1="11" y1="52" x2="17" y2="52" stroke="#94A3B8" strokeWidth="1.5" />
          <line x1="11" y1="78" x2="18" y2="78" stroke={CHEM_INK.xanh} strokeWidth="2" />
          <text x="0" y="-8" textAnchor="middle" fontSize="13" fontWeight="800" fill={CHEM_INK.xanh}>
            t° ↓
          </text>
        </g>

        <rect x="344" y="246" width="268" height="36" rx="10" fill="#DBEAFE" stroke="#60A5FA" strokeWidth="1.2" />
        <text x="478" y="269" textAnchor="middle" fontSize="13" fontWeight="700" fill="#1E40AF">
          Hút nhiệt vào → Xung quanh mát đi
        </text>
      </g>
    </svg>
  );
}

/* ==================== SVG BƯỚC 2: GIẢI PHẪU KÝ HIỆU ΔrH°298 ==================== */
function Step2SymbolAnatomySvg() {
  return (
    <svg
      viewBox="0 0 600 310"
      className="w-full h-auto bg-white rounded-2xl border border-slate-200"
      role="img"
      aria-label="Giải phẫu ký hiệu biến thiên enthalpy chuẩn phản ứng"
      data-testid="ch5-step2-svg"
    >
      <rect x="10" y="10" width="580" height="290" rx="16" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.4" />
      <text x="300" y="34" textAnchor="middle" fontSize="13" fontWeight="900" fill="#1B263B">
        Ý nghĩa từng ký hiệu trong Δ<tspan dy="3" fontSize="9.5">r</tspan><tspan dy="-3">H°</tspan>
        <tspan dy="3" fontSize="9">298</tspan>
      </text>

      {/* Khối ký hiệu phóng to cực lớn ở giữa */}
      <g transform="translate(300, 174)">
        <rect x="-126" y="-58" width="252" height="106" rx="18" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="2" />
        {/* Δ */}
        <text x="-82" y="16" textAnchor="middle" fontSize="64" fontWeight="900" fill="#E84A27">
          Δ
        </text>
        {/* r */}
        <text x="-40" y="30" textAnchor="middle" fontSize="34" fontWeight="900" fill="#2563EB">
          r
        </text>
        {/* H */}
        <text x="6" y="16" textAnchor="middle" fontSize="64" fontWeight="900" fill="#1B263B">
          H
        </text>
        {/* ° */}
        <text x="48" y="-12" textAnchor="middle" fontSize="42" fontWeight="900" fill="#059669">
          °
        </text>
        {/* 298 */}
        <text x="72" y="32" textAnchor="middle" fontSize="30" fontWeight="900" fill="#7C3AED">
          298
        </text>
      </g>

      {/* Đường dẫn 1: Δ (Cam đỏ) - Trái trên */}
      <path d="M 218 134 L 182 88 L 146 88" fill="none" stroke="#E84A27" strokeWidth="2.4" />
      <circle cx="218" cy="134" r="4.5" fill="#E84A27" />
      <rect x="24" y="58" width="136" height="58" rx="10" fill="#FFF7ED" stroke="#FB923C" strokeWidth="1.5" />
      <text x="92" y="81" textAnchor="middle" fontSize="12" fontWeight="900" fill="#C2410C">
        Δ (Delta)
      </text>
      <text x="92" y="100" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#7C2D12">
        Độ biến thiên (sự thay đổi)
      </text>

      {/* Đường dẫn 2: r (Xanh dương) - Trái dưới */}
      <path d="M 258 208 L 210 250 L 178 250" fill="none" stroke="#2563EB" strokeWidth="2.4" />
      <circle cx="258" cy="208" r="4.5" fill="#2563EB" />
      <rect x="24" y="220" width="166" height="58" rx="10" fill="#EFF6FF" stroke="#60A5FA" strokeWidth="1.5" />
      <text x="107" y="243" textAnchor="middle" fontSize="12" fontWeight="900" fill="#1D4ED8">
        r (reaction)
      </text>
      <text x="107" y="262" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1E3A8A">
        Của cả phản ứng hóa học
      </text>

      {/* Đường dẫn 3: ° (Xanh lá) - Phải trên */}
      <path d="M 358 150 L 402 88 L 424 88" fill="none" stroke="#059669" strokeWidth="2.4" />
      <circle cx="358" cy="150" r="4.5" fill="#059669" />
      <rect x="416" y="54" width="162" height="66" rx="10" fill="#ECFDF5" stroke="#34D399" strokeWidth="1.5" />
      <text x="497" y="75" textAnchor="middle" fontSize="12" fontWeight="900" fill="#047857">
        ° (Điều kiện chuẩn)
      </text>
      <text x="497" y="94" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#065F46">
        Áp suất 1 bar (chất khí)
      </text>
      <text x="497" y="110" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#065F46">
        Nồng độ 1 mol/L (dung dịch)
      </text>

      {/* Đường dẫn 4: 298 (Tím) - dừng đúng mép dưới số 8, không cắt qua số 9 */}
      <path d="M 389 212 L 414 250 L 426 250" fill="none" stroke="#7C3AED" strokeWidth="2.4" />
      <circle cx="389" cy="212" r="4.2" fill="#7C3AED" />
      <rect x="418" y="220" width="160" height="58" rx="10" fill="#F5F3FF" stroke="#A78BFA" strokeWidth="1.5" />
      <text x="498" y="243" textAnchor="middle" fontSize="12" fontWeight="900" fill="#6D28D9">
        298 (Nhiệt độ chuẩn)
      </text>
      <text x="498" y="262" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#4C1D95">
        25 °C = 298 K
      </text>
    </svg>
  );
}

/* ==================== SVG BƯỚC 3: CỐC THÍ NGHIỆM + NHIỆT KẾ & GIẢN ĐỒ NĂNG LƯỢNG ==================== */
function Step3WalletMetaphorSvg() {
  return (
    <svg
      viewBox="0 0 640 340"
      className="w-full h-auto bg-white rounded-2xl border border-slate-200"
      role="img"
      aria-label="Sơ đồ cốc thí nghiệm có nhiệt kế đặt trên giản đồ năng lượng cho phản ứng tỏa nhiệt và thu nhiệt"
      data-testid="ch5-step3-svg"
    >
      <defs>
        <marker id="s3-arr-orange" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
          <polygon points="0,0 8,4 0,8" fill="#E84A27" />
        </marker>
        <marker id="s3-arr-blue" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
          <polygon points="0,0 8,4 0,8" fill="#2563EB" />
        </marker>
        <linearGradient id="s3-glass" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.65" />
          <stop offset="22%" stopColor="#FFFFFF" stopOpacity="0.15" />
          <stop offset="100%" stopColor="#E2E8F0" stopOpacity="0.25" />
        </linearGradient>
      </defs>

      {/* CỘT TRÁI (CAM): TỎA NHIỆT */}
      <g>
        <rect x="12" y="10" width="300" height="320" rx="16" fill="#FFF7ED" stroke="#FDBA74" strokeWidth="1.5" />
        <text x="162" y="34" textAnchor="middle" fontSize="13.5" fontWeight="900" fill="#9A3412">
          TỎA NHIỆT · Δ<tspan dy="3" fontSize="9.5">r</tspan><tspan dy="-3">H°</tspan><tspan dy="3" fontSize="9">298</tspan><tspan dy="-3"> &lt; 0</tspan>
        </text>

        {/* Cốc thủy tinh có vạch chia + Nhiệt kế dâng cao + mũi tên tỏa nhiệt ra ngoài */}
        <g transform="translate(86, 44)">
          {/* Cốc beaker thủy tinh */}
          <path d="M 32 22 L 38 26 L 38 92 Q 38 100 46 100 L 106 100 Q 114 100 114 92 L 114 26 L 120 22" fill="url(#s3-glass)" stroke="#475569" strokeWidth="2.2" strokeLinejoin="round" />
          {/* Dung dịch ấm màu cam nhạt + mặt thoáng cong */}
          <path d="M 40 56 Q 76 62 112 56 L 112 91 Q 112 98 105 98 L 47 98 Q 40 98 40 91 Z" fill="#FED7AA" opacity="0.88" />
          {/* Vạch chia trên cốc */}
          <line x1="44" y1="44" x2="54" y2="44" stroke="#64748B" strokeWidth="1.2" />
          <line x1="44" y1="60" x2="52" y2="60" stroke="#64748B" strokeWidth="1.2" />
          <line x1="44" y1="76" x2="54" y2="76" stroke="#64748B" strokeWidth="1.2" />
          {/* Dải phản chiếu thủy tinh */}
          <line x1="46" y1="30" x2="46" y2="90" stroke="#FFFFFF" strokeWidth="3" opacity="0.7" strokeLinecap="round" />

          {/* Nhiệt kế cắm trong cốc — cột thủy ngân đỏ dâng cao */}
          <rect x="72" y="6" width="8" height="72" rx="4" fill="#FFFFFF" stroke="#475569" strokeWidth="1.5" />
          <rect x="74" y="16" width="4" height="60" rx="2" fill="#DC2626" />
          <circle cx="76" cy="80" r="6.5" fill="#DC2626" stroke="#991B1B" strokeWidth="1.3" />
          <text x="90" y="18" fontSize="11.5" fontWeight="900" fill="#DC2626">T ↑</text>

          {/* Mũi tên đỏ tỏa nhiệt ra môi trường 2 bên */}
          <line x1="28" y1="64" x2="0" y2="64" stroke="#DC2626" strokeWidth="2.8" markerEnd="url(#s3-arr-orange)" />
          <line x1="124" y1="64" x2="152" y2="64" stroke="#DC2626" strokeWidth="2.8" markerEnd="url(#s3-arr-orange)" />
          <text x="-4" y="49" textAnchor="middle" fontSize="11" fontWeight="800" fill="#DC2626">Tỏa nhiệt</text>
          <text x="156" y="49" textAnchor="middle" fontSize="11" fontWeight="800" fill="#DC2626">Tỏa nhiệt</text>
        </g>

        {/* Giản đồ bậc thang đi xuống */}
        <g transform="translate(26, 158)">
          <rect x="0" y="0" width="272" height="158" rx="12" fill="#FFFFFF" stroke="#FED7AA" strokeWidth="1.3" />
          <line x1="30" y1="14" x2="30" y2="142" stroke="#64748B" strokeWidth="1.6" />
          <polygon points="30,9 26,17 34,17" fill="#64748B" />
          <text x="23" y="23" textAnchor="end" fontSize="12" fontWeight="800" fill="#475569">H</text>
          <line x1="30" y1="142" x2="258" y2="142" stroke="#64748B" strokeWidth="1.6" />

          <line x1="46" y1="42" x2="122" y2="42" stroke="#1B263B" strokeWidth="4" strokeLinecap="round" />
          <text x="84" y="31" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1B263B">Chất đầu (Cao)</text>

          <line x1="166" y1="114" x2="246" y2="114" stroke="#059669" strokeWidth="4" strokeLinecap="round" />
          <text x="206" y="132" textAnchor="middle" fontSize="12" fontWeight="800" fill="#065F46">Sản phẩm (Thấp)</text>

          <line x1="122" y1="42" x2="166" y2="42" stroke="#94A3B8" strokeWidth="1.2" strokeDasharray="3 3" />
          <line x1="144" y1="45" x2="144" y2="108" stroke="#E84A27" strokeWidth="3" markerEnd="url(#s3-arr-orange)" />

          <rect x="154" y="56" width="110" height="36" rx="8" fill="#FFEDD5" stroke="#FB923C" />
          <text x="209" y="72" textAnchor="middle" fontSize="12" fontWeight="900" fill="#C2410C">
            Δ<tspan dy="3" fontSize="8.5">r</tspan><tspan dy="-3">H° &lt; 0</tspan>
          </text>
          <text x="209" y="87" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#9A3412">
            Hệ giảm năng lượng
          </text>
        </g>
      </g>

      {/* CỘT PHẢI (XANH): THU NHIỆT */}
      <g>
        <rect x="328" y="10" width="300" height="320" rx="16" fill="#EFF6FF" stroke="#93C5FD" strokeWidth="1.5" />
        <text x="478" y="34" textAnchor="middle" fontSize="13.5" fontWeight="900" fill="#1E40AF">
          THU NHIỆT · Δ<tspan dy="3" fontSize="9.5">r</tspan><tspan dy="-3">H°</tspan><tspan dy="3" fontSize="9">298</tspan><tspan dy="-3"> &gt; 0</tspan>
        </text>

        {/* Cốc thủy tinh có vạch chia + Nhiệt kế hạ thấp + mũi tên nhận nhiệt từ môi trường vào */}
        <g transform="translate(402, 44)">
          <path d="M 32 22 L 38 26 L 38 92 Q 38 100 46 100 L 106 100 Q 114 100 114 92 L 114 26 L 120 22" fill="url(#s3-glass)" stroke="#475569" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M 40 56 Q 76 62 112 56 L 112 91 Q 112 98 105 98 L 47 98 Q 40 98 40 91 Z" fill="#BFDBFE" opacity="0.88" />
          <line x1="44" y1="44" x2="54" y2="44" stroke="#64748B" strokeWidth="1.2" />
          <line x1="44" y1="60" x2="52" y2="60" stroke="#64748B" strokeWidth="1.2" />
          <line x1="44" y1="76" x2="54" y2="76" stroke="#64748B" strokeWidth="1.2" />
          <line x1="46" y1="30" x2="46" y2="90" stroke="#FFFFFF" strokeWidth="3" opacity="0.7" strokeLinecap="round" />

          {/* Nhiệt kế — cột thủy ngân hạ thấp */}
          <rect x="72" y="6" width="8" height="72" rx="4" fill="#FFFFFF" stroke="#475569" strokeWidth="1.5" />
          <rect x="74" y="48" width="4" height="28" rx="2" fill="#2563EB" />
          <circle cx="76" cy="80" r="6.5" fill="#2563EB" stroke="#1E3A8A" strokeWidth="1.3" />
          <text x="90" y="18" fontSize="11.5" fontWeight="900" fill="#2563EB">T ↓</text>

          {/* Mũi tên xanh nhận nhiệt từ môi trường vào cốc */}
          <line x1="-8" y1="64" x2="22" y2="64" stroke="#2563EB" strokeWidth="2.8" markerEnd="url(#s3-arr-blue)" />
          <line x1="160" y1="64" x2="130" y2="64" stroke="#2563EB" strokeWidth="2.8" markerEnd="url(#s3-arr-blue)" />
          <text x="-4" y="49" textAnchor="middle" fontSize="11" fontWeight="800" fill="#2563EB">Thu nhiệt</text>
          <text x="156" y="49" textAnchor="middle" fontSize="11" fontWeight="800" fill="#2563EB">Thu nhiệt</text>
        </g>

        {/* Giản đồ bậc thang đi lên */}
        <g transform="translate(342, 158)">
          <rect x="0" y="0" width="272" height="158" rx="12" fill="#FFFFFF" stroke="#BFDBFE" strokeWidth="1.3" />
          <line x1="30" y1="14" x2="30" y2="142" stroke="#64748B" strokeWidth="1.6" />
          <polygon points="30,9 26,17 34,17" fill="#64748B" />
          <text x="23" y="23" textAnchor="end" fontSize="12" fontWeight="800" fill="#475569">H</text>
          <line x1="30" y1="142" x2="258" y2="142" stroke="#64748B" strokeWidth="1.6" />

          <line x1="46" y1="114" x2="122" y2="114" stroke="#1B263B" strokeWidth="4" strokeLinecap="round" />
          <text x="84" y="132" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1B263B">Chất đầu (Thấp)</text>

          <line x1="166" y1="42" x2="246" y2="42" stroke="#2563EB" strokeWidth="4" strokeLinecap="round" />
          <text x="206" y="31" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1D4ED8">Sản phẩm (Cao)</text>

          <line x1="122" y1="42" x2="166" y2="42" stroke="#94A3B8" strokeWidth="1.2" strokeDasharray="3 3" />
          <line x1="144" y1="111" x2="144" y2="48" stroke="#2563EB" strokeWidth="3" markerEnd="url(#s3-arr-blue)" />

          <rect x="154" y="62" width="110" height="36" rx="8" fill="#DBEAFE" stroke="#60A5FA" />
          <text x="209" y="78" textAnchor="middle" fontSize="12" fontWeight="900" fill="#1D4ED8">
            Δ<tspan dy="3" fontSize="8.5">r</tspan><tspan dy="-3">H° &gt; 0</tspan>
          </text>
          <text x="209" y="93" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1E40AF">
            Hệ tăng năng lượng
          </text>
        </g>
      </g>
    </svg>
  );
}

/* ==================== SVG BƯỚC 4: TRỤC 3 TẦNG MỐC 0 MẶT ĐẤT (XẾP ĐÚNG THEO GIÁ TRỊ) ==================== */
function Step4GroundZeroSvg() {
  // Tọa độ y theo thang giá trị thật: +143 > +90,3 > 0 > -241,8 > -285,8 > -393,5
  const belowItems = [
    { title: 'H₂O(g)', val: '−241,8 kJ/mol', y: 236, x: 92 },
    { title: 'H₂O(l)', val: '−285,8 kJ/mol', y: 274, x: 268 },
    { title: 'CO₂(g)', val: '−393,5 kJ/mol', y: 318, x: 438 },
  ];
  return (
    <svg
      viewBox="0 0 640 378"
      className="w-full h-auto bg-white rounded-2xl border border-slate-200"
      role="img"
      aria-label="Trục 3 tầng nhiệt tạo thành chuẩn với mốc 0 mặt đất cho đơn chất bền nhất"
      data-testid="ch5-step4-svg"
    >
      <rect x="10" y="10" width="620" height="358" rx="16" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.4" />

      {/* Trục tung dọc bên trái */}
      <line x1="56" y1="352" x2="56" y2="28" stroke="#475569" strokeWidth="2.2" />
      <polygon points="56,20 50,31 62,31" fill="#475569" />
      <text x="48" y="38" textAnchor="end" fontSize="13" fontWeight="800" fill="#1B263B">
        Δ<tspan dy="3" fontSize="9.5">f</tspan><tspan dy="-3">H°</tspan>
      </text>

      {/* TẦNG TRÊN (> 0) */}
      <rect x="72" y="22" width="544" height="90" rx="12" fill="#FEF2F2" stroke="#FECACA" strokeWidth="1.2" />
      <text x="86" y="42" fontSize="12.5" fontWeight="800" fill="#B91C1C">
        TẦNG TRÊN (&gt; 0 kJ/mol – Thu nhiệt khi tạo thành)
      </text>
      <g transform="translate(96, 52)">
        <rect x="0" y="0" width="230" height="44" rx="10" fill="#FFFFFF" stroke="#F87171" strokeWidth="1.6" />
        <text x="115" y="27" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#B91C1C">
          O<tspan dy="3" fontSize="9.5">3</tspan><tspan dy="-3">(g): +143,0 kJ/mol</tspan>
        </text>
      </g>
      <g transform="translate(352, 60)">
        <rect x="0" y="0" width="230" height="42" rx="10" fill="#FFFFFF" stroke="#F87171" strokeWidth="1.6" />
        <text x="115" y="26" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#B91C1C">
          NO(g): +90,3 kJ/mol
        </text>
      </g>

      {/* MẶT ĐẤT = 0 kJ/mol (Đậm màu xanh lá) */}
      <rect x="72" y="122" width="544" height="76" rx="12" fill="#ECFDF5" stroke="#047857" strokeWidth="2.2" />
      <line x1="48" y1="160" x2="72" y2="160" stroke="#047857" strokeWidth="3" />
      <text x="44" y="165" textAnchor="end" fontSize="13.5" fontWeight="900" fill="#047857">
        0
      </text>
      <text x="344" y="143" textAnchor="middle" fontSize="13" fontWeight="800" fill="#047857">
        MẶT ĐẤT = 0 kJ/mol (Đơn chất bền nhất ở 25 °C, 1 bar)
      </text>
      {[
        { label: 'O₂(g)', x: 118, w: 68 },
        { label: 'H₂(g)', x: 196, w: 68 },
        { label: 'N₂(g)', x: 274, w: 68 },
        { label: 'Cl₂(g)', x: 352, w: 72 },
        { label: 'C(graphite)', x: 448, w: 106 },
        { label: 'Br₂(l)', x: 548, w: 74 },
      ].map((el) => (
        <g key={el.label} transform={`translate(${el.x - el.w / 2}, 154)`}>
          <rect x="0" y="0" width={el.w} height="32" rx="8" fill="#FFFFFF" stroke="#047857" strokeWidth="1.4" />
          <text x={el.w / 2} y="21" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#047857">
            {el.label}
          </text>
        </g>
      ))}

      {/* TẦNG DƯỚI (< 0) — Xếp bậc giảm dần theo giá trị thật: H2O(g) -241,8 > H2O(l) -285,8 > CO2(g) -393,5 */}
      <rect x="72" y="208" width="544" height="150" rx="12" fill="#EFF6FF" stroke="#BFDBFE" strokeWidth="1.2" />
      <text x="86" y="227" fontSize="12.5" fontWeight="800" fill="#1D4ED8">
        TẦNG DƯỚI (&lt; 0 kJ/mol – Xếp cao xuống thấp theo giá trị)
      </text>
      {belowItems.map((it) => (
        <g key={it.title} data-testid={`ch5-step4-level-${it.title}`} data-level-y={it.y}>
          {/* Vạch gióng từ trục tung tới thẻ */}
          <line x1="56" y1={it.y + 16} x2={it.x} y2={it.y + 16} stroke="#60A5FA" strokeWidth="1.4" strokeDasharray="4 3" />
          <circle cx="56" cy={it.y + 16} r="3.5" fill="#1D4ED8" />
          <rect x={it.x} y={it.y} width="166" height="32" rx="9" fill="#FFFFFF" stroke="#1D4ED8" strokeWidth="1.6" />
          <text x={it.x + 83} y={it.y + 21} textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#1B263B">
            {it.title}: <tspan fill="#1D4ED8">{it.val}</tspan>
          </text>
        </g>
      ))}
    </svg>
  );
}

/* ==================== SVG BƯỚC 5: HÓA ĐƠN 2 CỘT (SAU − TRƯỚC) ==================== */
function Step5InvoiceSvg({ exId, ch4WaterState }) {
  const isSo2 = exId === 'so2';
  const isLiquid = ch4WaterState === 'l';

  const leftTitle = isSo2 ? 'SO₂(g) + ½O₂(g)' : 'CH₄(g) + 2O₂(g)';
  const rightTitle = isSo2 ? 'SO₃(l)' : isLiquid ? 'CO₂(g) + 2H₂O(l)' : 'CO₂(g) + 2H₂O(g)';

  const leftLines = isSo2
    ? ['1 × SO₂(g) = −296,8', '½ × O₂(g) = 0']
    : ['1 × CH₄(g) = −74,6', '2 × O₂(g) = 0'];
  const rightLines = isSo2
    ? ['1 × SO₃(l) = −441,0']
    : isLiquid
      ? ['1 × CO₂(g) = −393,5', '2 × H₂O(l) = 2×(−285,8)']
      : ['1 × CO₂(g) = −393,5', '2 × H₂O(g) = 2×(−241,8)'];

  const sumBefore = isSo2 ? '−296,8' : '−74,6';
  const sumAfter = isSo2 ? '−441,0' : isLiquid ? '−965,1' : '−877,1';
  const result = isSo2 ? '−144,2 kJ' : isLiquid ? '−890,5 kJ' : '−802,5 kJ';

  return (
    <svg
      viewBox="0 0 640 315"
      className="w-full h-auto bg-white rounded-2xl border border-slate-200"
      role="img"
      aria-label="Hóa đơn 2 cột tính biến thiên enthalpy theo nhiệt tạo thành chuẩn"
      data-testid="ch5-step5-svg"
    >
      <defs>
        <marker id="s5-arr-orange" markerWidth="6.3" markerHeight="6.3" refX="5" refY="3.15" orient="auto">
          <polygon points="0,0 6.3,3.15 0,6.3" fill="#E84A27" />
        </marker>
      </defs>

      <rect x="10" y="10" width="620" height="295" rx="16" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.4" />

      {/* Cột TRƯỚC (Trái) */}
      <rect x="26" y="30" width="252" height="162" rx="14" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.8" />
      <rect x="26" y="30" width="252" height="34" rx="14" fill="#1B263B" />
      <text x="152" y="52" textAnchor="middle" fontSize="12" fontWeight="900" fill="#FFFFFF">
        CỘT TRƯỚC (Chất đầu)
      </text>
      <text x="152" y="84" textAnchor="middle" fontSize="12" fontWeight="900" fill="#1B263B">
        {leftTitle}
      </text>
      {leftLines.map((ln, idx) => (
        <text key={ln} x="44" y={110 + idx * 22} fontSize="11.5" fontWeight="700" fill="#334155">
          • {ln}
        </text>
      ))}
      <line x1="42" y1="154" x2="262" y2="154" stroke="#CBD5E1" strokeWidth="1.2" strokeDasharray="4 3" />
      <text x="152" y="178" textAnchor="middle" fontSize="13.5" fontWeight="900" fill="#1B263B">
        Σ TRƯỚC = {sumBefore} kJ
      </text>

      {/* Cột SAU (Phải) */}
      <rect x="362" y="30" width="252" height="162" rx="14" fill="#FFFFFF" stroke="#10B981" strokeWidth="2" />
      <rect x="362" y="30" width="252" height="34" rx="14" fill="#059669" />
      <text x="488" y="52" textAnchor="middle" fontSize="12" fontWeight="900" fill="#FFFFFF">
        CỘT SAU (Sản phẩm)
      </text>
      <text x="488" y="84" textAnchor="middle" fontSize="12" fontWeight="900" fill="#065F46">
        {rightTitle}
      </text>
      {rightLines.map((ln, idx) => (
        <text key={ln} x="380" y={110 + idx * 22} fontSize="11.5" fontWeight="700" fill="#334155">
          • {ln}
        </text>
      ))}
      <line x1="378" y1="154" x2="598" y2="154" stroke="#A7F3D0" strokeWidth="1.2" strokeDasharray="4 3" />
      <text x="488" y="178" textAnchor="middle" fontSize="13.5" fontWeight="900" fill="#047857">
        Σ SAU = {sumAfter} kJ
      </text>

      {/* Mũi tên phản ứng ở giữa */}
      <text x="320" y="114" textAnchor="middle" fontSize="24" fontWeight="900" fill="#94A3B8">
        →
      </text>

      {/* Mũi tên cam cong chạy từ SAU sang trừ TRƯỚC — hạ 5px & thu gọn đầu mũi tên để không lẹm viền thẻ */}
      <path
        d="M 488 197 C 488 237, 152 237, 152 204"
        fill="none"
        stroke="#E84A27"
        strokeWidth="3"
        markerEnd="url(#s5-arr-orange)"
      />
      <rect x="242" y="210" width="156" height="24" rx="12" fill="#E84A27" />
      <text x="320" y="226" textAnchor="middle" fontSize="11" fontWeight="900" fill="#FFFFFF">
        Lấy SAU trừ TRƯỚC
      </text>

      {/* Khung kết quả phép trừ */}
      <rect x="44" y="246" width="552" height="46" rx="12" fill="#FFF7ED" stroke="#FB923C" strokeWidth="1.6" />
      <text x="320" y="274" textAnchor="middle" fontSize="14.5" fontWeight="900" fill="#C2410C">
        Δ<tspan dy="3" fontSize="10">r</tspan><tspan dy="-3">H°</tspan>
        <tspan dy="3" fontSize="9.5">298</tspan>
        <tspan dy="-3"> = {sumAfter} − ({sumBefore}) = {result}</tspan>
      </text>
    </svg>
  );
}

/* ==================== SVG BƯỚC 6: KHỐI LEGO 3 CHẶNG (TRƯỚC − SAU) ==================== */
function Step6LegoBondsSvg({ exId }) {
  const isHcl = exId === 'hcl';
  return (
    <svg
      viewBox="0 0 660 326"
      className="w-full h-auto bg-white rounded-2xl border border-slate-200"
      role="img"
      aria-label="Sơ đồ khối Lego 3 chặng cắt liên kết cũ và lắp liên kết mới"
      data-testid="ch5-step6-svg"
    >
      <defs>
        <marker id="s6-arr-red" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
          <polygon points="0,0 8,4 0,8" fill="#DC2626" />
        </marker>
        <marker id="s6-arr-green" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
          <polygon points="0,0 8,4 0,8" fill="#059669" />
        </marker>
      </defs>

      <rect x="8" y="8" width="644" height="310" rx="16" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.4" />

      {/* CHẶNG 1: PHÁ VỠ LIÊN KẾT CŨ (TRƯỚC) */}
      <rect x="18" y="22" width="212" height="218" rx="14" fill="#FEF2F2" stroke="#FCA5A5" strokeWidth="1.6" />
      <text x="124" y="42" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#991B1B">
        1. Cắt LK cũ (THU +)
      </text>

      {isHcl ? (
        <g>
          {/* H—H (436) */}
          <line x1="72" y1="90" x2="176" y2="90" stroke="#1B263B" strokeWidth="4" />
          <circle cx="62" cy="90" r="18" fill="#FFFFFF" stroke="#1B263B" strokeWidth="2.2" />
          <text x="62" y="95" textAnchor="middle" fontSize="13" fontWeight="900" fill="#1B263B">H</text>
          <circle cx="186" cy="90" r="18" fill="#FFFFFF" stroke="#1B263B" strokeWidth="2.2" />
          <text x="186" y="95" textAnchor="middle" fontSize="13" fontWeight="900" fill="#1B263B">H</text>
          {/* Nét cắt đỏ */}
          <line x1="124" y1="68" x2="124" y2="112" stroke="#DC2626" strokeWidth="2.5" strokeDasharray="4 3" />
          <text x="124" y="65" textAnchor="middle" fontSize="12" fontWeight="900" fill="#DC2626">Cắt </text>
          <text x="124" y="124" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#991B1B">
            1 × (H–H) = 436 kJ
          </text>

          {/* Cl—Cl (243) */}
          <line x1="72" y1="162" x2="176" y2="162" stroke="#1B263B" strokeWidth="4" />
          <circle cx="62" cy="162" r="18" fill="#DCFCE7" stroke="#15803D" strokeWidth="2.2" />
          <text x="62" y="167" textAnchor="middle" fontSize="12.5" fontWeight="900" fill="#15803D">Cl</text>
          <circle cx="186" cy="162" r="18" fill="#DCFCE7" stroke="#15803D" strokeWidth="2.2" />
          <text x="186" y="167" textAnchor="middle" fontSize="12.5" fontWeight="900" fill="#15803D">Cl</text>
          <line x1="124" y1="140" x2="124" y2="184" stroke="#DC2626" strokeWidth="2.5" strokeDasharray="4 3" />
          <text x="124" y="138" textAnchor="middle" fontSize="12" fontWeight="900" fill="#DC2626">Cắt </text>
          <text x="124" y="196" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#991B1B">
            1 × (Cl–Cl) = 243 kJ
          </text>
          <text x="124" y="226" textAnchor="middle" fontSize="12.5" fontWeight="900" fill="#DC2626">
            Tổng đứt = +679 kJ
          </text>
        </g>
      ) : (
        <g>
          {/* Khung cấu tạo CH2=CH2 */}
          <line x1="88" y1="98" x2="156" y2="98" stroke="#DC2626" strokeWidth="3.2" />
          <line x1="88" y1="106" x2="156" y2="106" stroke="#DC2626" strokeWidth="3.2" />
          <line x1="88" y1="102" x2="54" y2="74" stroke="#1B263B" strokeWidth="2.4" />
          <line x1="88" y1="102" x2="54" y2="130" stroke="#1B263B" strokeWidth="2.4" />
          <line x1="156" y1="102" x2="190" y2="74" stroke="#1B263B" strokeWidth="2.4" />
          <line x1="156" y1="102" x2="190" y2="130" stroke="#1B263B" strokeWidth="2.4" />
          <circle cx="88" cy="102" r="14" fill="#E2E8F0" stroke="#1B263B" strokeWidth="2" />
          <text x="88" y="106" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#1B263B">C</text>
          <circle cx="156" cy="102" r="14" fill="#E2E8F0" stroke="#1B263B" strokeWidth="2" />
          <text x="156" y="106" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#1B263B">C</text>
          {[
            [50, 70], [50, 134], [194, 70], [194, 134],
          ].map(([hx, hy], i) => (
            <g key={i}>
              <circle cx={hx} cy={hy} r="11" fill="#FFFFFF" stroke="#475569" strokeWidth="1.6" />
              <text x={hx} y={hy + 4} textAnchor="middle" fontSize="10" fontWeight="800" fill="#334155">H</text>
            </g>
          ))}
          <text x="122" y="84" textAnchor="middle" fontSize="11" fontWeight="900" fill="#DC2626">Cắt C=C</text>

          {/* + H—H */}
          <line x1="88" y1="168" x2="156" y2="168" stroke="#DC2626" strokeWidth="3.2" />
          <circle cx="80" cy="168" r="12" fill="#FFFFFF" stroke="#1B263B" strokeWidth="1.8" />
          <text x="80" y="172" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#1B263B">H</text>
          <circle cx="164" cy="168" r="12" fill="#FFFFFF" stroke="#1B263B" strokeWidth="1.8" />
          <text x="164" y="172" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#1B263B">H</text>
          <text x="122" y="160" textAnchor="middle" fontSize="11" fontWeight="900" fill="#DC2626">Cắt </text>

          <text x="124" y="198" textAnchor="middle" fontSize="9.8" fontWeight="700" fill="#7F1D1D">
            1(C=C) + 4(C–H) + 1(H–H)
          </text>
          <text x="124" y="224" textAnchor="middle" fontSize="12.5" fontWeight="900" fill="#DC2626">
            Tổng đứt = +2720 kJ
          </text>
        </g>
      )}

      {/* Mũi tên sang Chặng 2 */}
      <line x1="234" y1="130" x2="262" y2="130" stroke="#DC2626" strokeWidth="2.8" markerEnd="url(#s6-arr-red)" />

      {/* CHẶNG 2: NGUYÊN TỬ TỰ DO */}
      <rect x="270" y="54" width="120" height="154" rx="14" fill="#F5F3FF" stroke="#C4B5FD" strokeWidth="1.6" />
      <text x="330" y="75" textAnchor="middle" fontSize="11" fontWeight="900" fill="#5B21B6">
        2. Nguyên tử
      </text>
      <text x="330" y="90" textAnchor="middle" fontSize="11" fontWeight="900" fill="#5B21B6">
        tự do (khí)
      </text>
      {isHcl ? (
        <g>
          <circle cx="304" cy="122" r="15" fill="#FFFFFF" stroke="#7C3AED" strokeWidth="1.8" />
          <text x="304" y="126" textAnchor="middle" fontSize="12" fontWeight="900" fill="#1B263B">H</text>
          <circle cx="356" cy="122" r="15" fill="#FFFFFF" stroke="#7C3AED" strokeWidth="1.8" />
          <text x="356" y="126" textAnchor="middle" fontSize="12" fontWeight="900" fill="#1B263B">H</text>
          <circle cx="304" cy="166" r="16" fill="#DCFCE7" stroke="#7C3AED" strokeWidth="1.8" />
          <text x="304" y="170" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#15803D">Cl</text>
          <circle cx="356" cy="166" r="16" fill="#DCFCE7" stroke="#7C3AED" strokeWidth="1.8" />
          <text x="356" y="170" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#15803D">Cl</text>
        </g>
      ) : (
        <g>
          <text x="330" y="132" textAnchor="middle" fontSize="13.5" fontWeight="900" fill="#5B21B6">
            2C(g)
          </text>
          <text x="330" y="156" textAnchor="middle" fontSize="13.5" fontWeight="900" fill="#5B21B6">
            + 6H(g)
          </text>
          <text x="330" y="182" textAnchor="middle" fontSize="10" fontWeight="700" fill="#6D28D9">
            (Tách rời hoàn toàn)
          </text>
        </g>
      )}

      {/* Mũi tên sang Chặng 3 */}
      <line x1="394" y1="130" x2="422" y2="130" stroke="#059669" strokeWidth="2.8" markerEnd="url(#s6-arr-green)" />

      {/* CHẶNG 3: LẮP LIÊN KẾT MỚI (SAU) */}
      <rect x="430" y="22" width="212" height="218" rx="14" fill="#ECFDF5" stroke="#6EE7B7" strokeWidth="1.6" />
      <text x="536" y="42" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#065F46">
        3. Lắp LK mới (TỎA −)
      </text>

      {isHcl ? (
        <g>
          {/* 2 thanh H—Cl */}
          {[90, 158].map((cy, idx) => (
            <g key={idx}>
              <line x1="484" y1={cy} x2="588" y2={cy} stroke="#059669" strokeWidth="4.2" />
              <circle cx="474" cy={cy} r="18" fill="#FFFFFF" stroke="#059669" strokeWidth="2.2" />
              <text x="474" y={cy + 5} textAnchor="middle" fontSize="13" fontWeight="900" fill="#1B263B">H</text>
              <circle cx="598" cy={cy} r="18" fill="#DCFCE7" stroke="#059669" strokeWidth="2.2" />
              <text x="598" y={cy + 5} textAnchor="middle" fontSize="12.5" fontWeight="900" fill="#15803D">Cl</text>
              <text x="536" y={cy - 10} textAnchor="middle" fontSize="10" fontWeight="800" fill="#047857">
                432 kJ
              </text>
            </g>
          ))}
          <text x="536" y="198" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#065F46">
            2 × (H–Cl) = 2 × 432
          </text>
          <text x="536" y="226" textAnchor="middle" fontSize="12.5" fontWeight="900" fill="#059669">
            Tổng tỏa = −864 kJ
          </text>
        </g>
      ) : (
        <g>
          {/* Khung cấu tạo CH3—CH3 */}
          <line x1="504" y1="120" x2="568" y2="120" stroke="#059669" strokeWidth="4" />
          <line x1="504" y1="120" x2="504" y2="78" stroke="#059669" strokeWidth="2.4" />
          <line x1="504" y1="120" x2="504" y2="162" stroke="#059669" strokeWidth="2.4" />
          <line x1="504" y1="120" x2="462" y2="120" stroke="#059669" strokeWidth="2.4" />
          <line x1="568" y1="120" x2="568" y2="78" stroke="#059669" strokeWidth="2.4" />
          <line x1="568" y1="120" x2="568" y2="162" stroke="#059669" strokeWidth="2.4" />
          <line x1="568" y1="120" x2="610" y2="120" stroke="#059669" strokeWidth="2.4" />
          <circle cx="504" cy="120" r="14" fill="#E2E8F0" stroke="#059669" strokeWidth="2" />
          <text x="504" y="124" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#1B263B">C</text>
          <circle cx="568" cy="120" r="14" fill="#E2E8F0" stroke="#059669" strokeWidth="2" />
          <text x="568" y="124" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#1B263B">C</text>
          {[
            [504, 74], [504, 166], [458, 120],
            [568, 74], [568, 166], [614, 120],
          ].map(([hx, hy], i) => (
            <g key={i}>
              <circle cx={hx} cy={hy} r="10.5" fill="#FFFFFF" stroke="#059669" strokeWidth="1.6" />
              <text x={hx} y={hy + 3.8} textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#065F46">H</text>
            </g>
          ))}
          <text x="536" y="198" textAnchor="middle" fontSize="9.8" fontWeight="700" fill="#065F46">
            1(C–C) + 6(C–H) = 2854 kJ
          </text>
          <text x="536" y="224" textAnchor="middle" fontSize="12.5" fontWeight="900" fill="#059669">
            Tổng tỏa = −2854 kJ
          </text>
        </g>
      )}

      {/* Khung công thức kết quả dưới cùng */}
      <rect x="26" y="256" width="608" height="46" rx="12" fill="#1B263B" />
      <text x="330" y="284" textAnchor="middle" fontSize="14" fontWeight="900" fill="#FFFFFF">
        {isHcl ? (
          <>
            TRƯỚC − SAU = 679 − 864 = <tspan fill="#FDBA74">−185 kJ</tspan> (Tỏa nhiệt)
          </>
        ) : (
          <>
            TRƯỚC − SAU = 2720 − 2854 = <tspan fill="#FDBA74">−134 kJ</tspan> (Tỏa nhiệt)
          </>
        )}
      </text>
    </svg>
  );
}

const EMPTY_STEP7_CHOICES = { 1: null, 2: null, 3: null, 4: null };
const HIDDEN_TRAPS_STATE = { 1: false, 2: false, 3: false, 4: false };

/* ==================== COMPONENT CHÍNH: STEPPER 7 BƯỚC CHƯƠNG 5 ==================== */
export default function EnthalpySevenStepTheory({ soundEnabled = true, onStartPractice }) {
  const [step, setStep] = useState(1);
  const [step5Ex, setStep5Ex] = useState('so2'); // 'so2' | 'ch4'
  const [step5Ch4Water, setStep5Ch4Water] = useState('l'); // 'l' | 'g'
  const [step6Ex, setStep6Ex] = useState('hcl'); // 'hcl' | 'c2h4'
  const [trapChoices, setTrapChoices] = useState(EMPTY_STEP7_CHOICES);
  const [revealedTraps, setRevealedTraps] = useState(HIDDEN_TRAPS_STATE);

  const isCardRevealed = (id) => Boolean(trapChoices[id]) || Boolean(revealedTraps[id]);
  const allTrapsRevealed = [1, 2, 3, 4].every((id) => isCardRevealed(id));

  const handlePickTrapChoice = (id, optKey, isCorrect) => {
    setTrapChoices((prev) => ({ ...prev, [id]: optKey }));
    playSound(isCorrect ? 'correct' : 'wrong', soundEnabled);
  };

  const handleResetTrapCard = (id) => {
    setTrapChoices((prev) => ({ ...prev, [id]: null }));
    setRevealedTraps((prev) => ({ ...prev, [id]: false }));
    playSound('click', soundEnabled);
  };

  const handleResetAllTraps = () => {
    setTrapChoices(EMPTY_STEP7_CHOICES);
    setRevealedTraps(HIDDEN_TRAPS_STATE);
    playSound('click', soundEnabled);
  };

  const toggleAllTrapAnswers = () => {
    if (allTrapsRevealed) {
      setTrapChoices(EMPTY_STEP7_CHOICES);
      setRevealedTraps(HIDDEN_TRAPS_STATE);
    } else {
      setRevealedTraps({ 1: true, 2: true, 3: true, 4: true });
    }
    playSound('click', soundEnabled);
  };

  const goStep = (next) => {
    const clamped = Math.max(1, Math.min(7, next));
    if (clamped === 7 || step === 7) {
      setTrapChoices(EMPTY_STEP7_CHOICES);
      setRevealedTraps(HIDDEN_TRAPS_STATE);
    }
    setStep(clamped);
    playSound('click', soundEnabled);
  };

  const curMeta = STEP_META[step - 1];

  return (
    <div className="space-y-4" data-testid="ch5-seven-step-theory">
      {/* Thanh Stepper 1 -> 7 */}
      <div className="bg-white rounded-2xl p-3.5 sm:p-4 border border-slate-200 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#E84A27]">
              Hóa học 10 KNTT · Chương 5 · Năng lượng hóa học
            </div>
            <h3 className="text-base sm:text-lg font-black text-[#1B263B]" data-testid="ch5-step-title">
              {curMeta.title}
            </h3>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              data-testid="ch5-prev-step"
              disabled={step === 1}
              onClick={() => goStep(step - 1)}
              className="px-3 py-1.5 rounded-xl text-xs font-bold border border-slate-200 bg-slate-50 text-[#1B263B] hover:border-[#E84A27] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition"
            >
              ← Bước trước
            </button>
            <button
              type="button"
              data-testid="ch5-next-step"
              disabled={step === 7}
              onClick={() => goStep(step + 1)}
              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-[#1B263B] text-white hover:bg-[#273856] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition"
            >
              Bước tiếp →
            </button>
          </div>
        </div>

        {/* 7 nút số chọn nhanh */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-1.5" data-testid="ch5-stepper-bar">
          {STEP_META.map((s) => {
            const active = s.id === step;
            return (
              <button
                key={s.id}
                type="button"
                data-testid={`ch5-step-btn-${s.id}`}
                onClick={() => goStep(s.id)}
                className={`px-2.5 py-2 rounded-xl border text-left transition cursor-pointer flex items-center gap-2 min-w-0 ${
                  active
                    ? 'bg-[#C93C1B] text-white border-[#C93C1B] shadow-xs'
                    : 'bg-slate-50 text-[#1B263B] border-slate-200 hover:border-[#C93C1B]'
                }`}
              >
                <span
                  className={`w-6 h-6 rounded-md text-[13px] font-bold flex items-center justify-center shrink-0 ${
                    active ? 'bg-white text-[#C93C1B]' : 'bg-[#1B263B] text-amber-300'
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

      {/* NỘI DUNG TỪNG BƯỚC (2 cột cân đối: SVG 50–55% + Lý thuyết & Ví dụ 45–50%; riêng Bước 7 là Grid 2×2) */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-xs" data-testid={`ch5-step-content-${step}`}>
        {/* BƯỚC 1 */}
        {step === 1 && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            <div className="lg:col-span-7 bg-white rounded-2xl border border-[#CBD5E1] p-2.5 flex justify-center">
              <HinhToaThuSvg testId="ch5-step1-svg" className="w-full max-w-[480px] h-auto block select-none" />
            </div>
            <div className="lg:col-span-5 space-y-3 text-xs sm:text-sm text-slate-700 leading-relaxed">
              <div className="rounded-xl p-3.5 bg-orange-50/80 border border-orange-200 space-y-1.5">
                <div className="font-black text-orange-900">Phản ứng Tỏa nhiệt</div>
                <p>
                  Giải phóng năng lượng dưới dạng nhiệt ra môi trường xung quanh → sờ tay hoặc đo nhiệt kế thấy <b>nóng lên</b>.
                </p>
                <div className="text-xs font-semibold text-orange-950 pt-1">
                  • VD thực tế: Đốt than, bật bếp gas, tôi vôi CaO + H<sub>2</sub>O (lon cà phê tự nóng).
                </div>
              </div>

              <div className="rounded-xl p-3.5 bg-blue-50/80 border border-blue-200 space-y-1.5">
                <div className="font-black text-blue-900">❄️ Phản ứng Thu nhiệt</div>
                <p>
                  Hấp thụ năng lượng dưới dạng nhiệt từ môi trường xung quanh → cảm nhận cốc nước / không khí xung quanh <b>mát đi</b>.
                </p>
                <div className="text-xs font-semibold text-blue-950 pt-1">
                  • VD thực tế: Thả viên sủi vitamin C vào nước, túi chườm lạnh NH<sub>4</sub>NO<sub>3</sub>, nung đá vôi CaCO<sub>3</sub>.
                </div>
              </div>
            </div>
          </div>
        )}

        {/* BƯỚC 2 */}
        {step === 2 && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            <div className="lg:col-span-6 bg-white rounded-2xl border border-[#CBD5E1] p-2.5 flex justify-center">
              <HinhKyHieuSvg testId="ch5-step2-svg" className="w-full max-w-[480px] h-auto block select-none" />
            </div>
            <div className="lg:col-span-6 space-y-3 text-xs sm:text-sm text-slate-700">
              {/* 4 badge trạng thái */}
              <div className="space-y-1.5">
                <div className="font-black text-[#1B263B]">4 ký hiệu trạng thái bắt buộc ghi trong PTHH nhiệt:</div>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { code: '(s)', name: 'Rắn (solid)', ex: <>CaCO<sub>3</sub>(s), C(graphite)</> },
                    { code: '(l)', name: 'Lỏng (liquid)', ex: <>H<sub>2</sub>O(l), Br<sub>2</sub>(l)</> },
                    { code: '(g)', name: 'Khí (gas)', ex: <>O<sub>2</sub>(g), CO<sub>2</sub>(g)</> },
                    { code: '(aq)', name: 'Dung dịch nước', ex: <>HCl(aq), NaOH(aq)</> },
                  ].map((st) => (
                    <div key={st.code} className="rounded-xl bg-slate-50 border border-slate-200 p-2.5">
                      <div className="flex items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded-md bg-[#1B263B] text-amber-300 text-xs font-black font-mono">
                          {st.code}
                        </span>
                        <span className="font-bold text-[#1B263B] text-xs">{st.name}</span>
                      </div>
                      <div className="text-xs text-slate-600 mt-1">VD: {st.ex}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Cảnh báo trạng thái nước */}
              <div className="rounded-xl bg-amber-50 border border-amber-300 p-3 text-xs text-amber-950 font-semibold flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>
                  Trạng thái khác nhau thì giá trị nhiệt khác hẳn: <b>H<sub>2</sub>O(l) = −285,8 kJ/mol</b> ≠{' '}
                  <b>H<sub>2</sub>O(g) = −241,8 kJ/mol</b>!
                </span>
              </div>

              {/* 2 phương trình nhiệt hóa học mẫu */}
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-1.5 text-xs">
                <div className="font-black text-[#1B263B]">Ví dụ phương trình nhiệt hóa học chuẩn:</div>
                <div className="font-mono font-bold text-[#1B263B] bg-white rounded-lg px-2.5 py-1.5 border border-slate-200">
                  2H<sub>2</sub>(g) + O<sub>2</sub>(g) → 2H<sub>2</sub>O(l) &nbsp;&nbsp;
                  <span className="text-[#E84A27]">
                    (<DrH /> = −571,6 kJ)
                  </span>
                </div>
                <div className="font-mono font-bold text-[#1B263B] bg-white rounded-lg px-2.5 py-1.5 border border-slate-200">
                  C(graphite) + O<sub>2</sub>(g) → CO<sub>2</sub>(g) &nbsp;&nbsp;
                  <span className="text-[#E84A27]">
                    (<DrH /> = −393,5 kJ)
                  </span>
                </div>
              </div>

              {/* Quy tắc biến đổi phương trình nhiệt hóa học */}
              <div
                data-testid="ch5-step2-transform-rules"
                className="rounded-xl bg-sky-50/90 border border-sky-200 p-3 space-y-1 text-xs text-sky-950"
              >
                <div className="font-black text-sky-900">Quy tắc biến đổi phương trình nhiệt hóa học:</div>
                <div>• Đảo chiều PT ⇒ <b>Đổi dấu</b> <DrH />.</div>
                <div>• Nhân / chia PT với <b>k</b> ⇒ <b>Nhân / chia</b> <DrH /> với <b>k</b>.</div>
                <div className="font-mono font-bold text-[#1B263B] bg-white rounded-lg px-2.5 py-1.5 border border-sky-200 mt-1">
                  VD: 2SO<sub>2</sub>(g) + O<sub>2</sub>(g) → 2SO<sub>3</sub>(g) (<span className="text-[#E84A27]">−197,0 kJ</span>)
                  <br />
                  ⇒ Đảo chiều &amp; chia đôi: SO<sub>3</sub>(g) → SO<sub>2</sub>(g) + ½O<sub>2</sub>(g) (<span className="text-blue-700">+98,5 kJ</span>)
                </div>
              </div>
            </div>
          </div>
        )}

        {/* BƯỚC 3 */}
        {step === 3 && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            <div className="lg:col-span-7 space-y-2.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" data-testid="ch5-step3-svg">
                <div className="bg-white rounded-2xl border border-[#CBD5E1] p-2.5 flex flex-col items-center">
                  <div className="text-[13.5px] font-bold text-[#C93C1B] mb-1">Phản ứng tỏa nhiệt</div>
                  <HinhDauHSvg isEndo={false} testId="ch5-step3-exo-svg" className="w-full max-w-[480px] h-auto block select-none" />
                </div>
                <div className="bg-white rounded-2xl border border-[#CBD5E1] p-2.5 flex flex-col items-center">
                  <div className="text-[13.5px] font-bold text-[#1D4ED8] mb-1">Phản ứng thu nhiệt</div>
                  <HinhDauHSvg isEndo={true} testId="ch5-step3-endo-svg" className="w-full max-w-[480px] h-auto block select-none" />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[13.5px] leading-relaxed">
                <div className="rounded-xl bg-orange-50/70 border border-orange-200 px-3 py-2 text-orange-950">
                  Phản ứng tỏa nhiệt truyền nhiệt ra môi trường làm nhiệt kế tăng lên; năng lượng của hệ giảm nên <b><DrH with298={false} /> &lt; 0</b>.
                </div>
                <div className="rounded-xl bg-blue-50/70 border border-blue-200 px-3 py-2 text-blue-950">
                  Phản ứng thu nhiệt hấp thụ nhiệt từ môi trường làm nhiệt kế hạ xuống; năng lượng của hệ tăng nên <b><DrH with298={false} /> &gt; 0</b>.
                </div>
              </div>
            </div>
            <div className="lg:col-span-5 space-y-3 text-sm text-slate-700 leading-relaxed">
              <div className="rounded-xl bg-blue-50/80 border border-blue-200 p-3.5 space-y-1.5">
                <div className="text-[15px] font-black text-blue-900">Ví dụ phản ứng thu nhiệt (<DrH /> &gt; 0):</div>
                <div className="font-mono font-bold text-[#1B263B] bg-white rounded-lg px-3 py-2 border border-blue-200 text-sm">
                  Cu(OH)<sub>2</sub>(s) → CuO(s) + H<sub>2</sub>O(l) &nbsp;
                  <span className="text-blue-700">(+9,0 kJ)</span>
                </div>
              </div>

              <div className="rounded-xl bg-orange-50/80 border border-orange-200 p-3.5 space-y-2">
                <div className="text-[15px] font-black text-orange-900">
                  So sánh độ lớn |<DrH with298={false} />| (càng lớn → trao đổi nhiệt càng mạnh):
                </div>
                <div className="text-sm space-y-1">
                  <div>
                    • Đốt 1 mol <b>CH<sub>4</sub></b> (16 g): <b className="text-[#E84A27]">−890 kJ</b>
                  </div>
                  <div>
                    • Đốt 1 mol <b>CH<sub>3</sub>OH</b> (32 g): <b className="text-[#1B263B]">−726 kJ</b>
                  </div>
                  <div className="font-bold text-orange-950">
                    ⇒ 1 mol CH<sub>4</sub> nhẹ hơn nhưng tỏa nhiệt nhiều hơn 1 mol CH<sub>3</sub>OH!
                  </div>
                </div>
                <div
                  data-testid="ch5-step3-heat-formula"
                  className="mt-2 rounded-lg bg-white border border-orange-300 px-3.5 py-2.5 text-sm space-y-1.5"
                >
                  <div
                    className="ct-trong text-[19px] font-semibold text-[#C93C1B]"
                    role="math"
                    dangerouslySetInnerHTML={{ __html: veCongThuc('Q = {n//"hệ số PT"} × |Δ_rH^°_{298}|') }}
                  />
                  <div className="text-[13px] font-semibold text-slate-600">
                    Đơn vị: <b>Q</b> (kJ), <b>n</b> (mol), <b>Δ<sub>r</sub>H°<sub>298</sub></b> (kJ). Nhân thêm <b>H%</b> nếu có hiệu suất.
                  </div>
                  <div className="pt-2 mt-2 border-t border-orange-100 text-sm text-slate-700 leading-relaxed space-y-1">
                    <div
                      className="ct-trong text-[18px] font-semibold text-[#1B263B]"
                      role="math"
                      dangerouslySetInnerHTML={{ __html: veCongThuc('Q = m × c × ΔT') }}
                    />
                    <div className="text-[13px]">
                      (<b>Q</b>: J; <b>m</b>: g; với nước <b>c ≈ 4,184 J/(g·K)</b>; <b>ΔT</b>: K hoặc °C; nếu thất thoát <b>a%</b> thì <b>H = 100% − a%</b>).
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-xl bg-slate-100 border border-slate-200 p-3 text-sm font-semibold text-slate-800">
                <Lightbulb className="w-3.5 h-3.5 inline-block mr-1 align-[-2px] text-amber-600 shrink-0" /><b>Ghi nhớ thực tế:</b> Phản ứng <b>tỏa nhiệt</b> thường xảy ra thuận lợi ở nhiệt độ phòng (sau khi khơi mào); phản ứng <b>thu nhiệt</b> thường cần <b>đun nóng liên tục</b> mới diễn ra.
              </div>
            </div>
          </div>
        )}

        {/* BƯỚC 4 */}
        {step === 4 && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            <div className="lg:col-span-7 bg-white rounded-2xl border border-[#CBD5E1] p-2.5 flex justify-center">
              <HinhMoc0Svg testId="ch5-step4-svg" className="w-full max-w-[480px] h-auto block select-none" />
            </div>
            <div className="lg:col-span-5 space-y-3 text-xs sm:text-sm text-slate-700 leading-relaxed">
              <div className="rounded-xl bg-emerald-50/80 border border-emerald-200 p-3.5 space-y-1.5">
                <div className="font-black text-emerald-900">
                  Định nghĩa Nhiệt tạo thành chuẩn (<DfH />)
                </div>
                <p className="text-xs">
                  Là nhiệt kèm theo phản ứng tạo thành <b>đúng 1 mol chất</b> từ các <b>đơn chất ở dạng bền nhất</b> ở điều kiện chuẩn (25 °C, 1 bar). Chữ <b>f</b> = <i>formation</i> (tạo thành), đơn vị <b>kJ/mol</b>.
                </p>
                <div className="text-xs font-bold text-emerald-900">
                  • Quy ước: Đơn chất bền nhất có <DfH /> = 0 kJ/mol.
                </div>
              </div>

              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-2 text-xs">
                <div className="font-black text-[#1B263B]">2 Ví dụ mẫu chuẩn (tạo đúng 1 mol sản phẩm):</div>
                <div className="bg-white rounded-lg p-2.5 border border-slate-200 space-y-0.5">
                  <div className="font-bold text-blue-800">VD 1 (Tỏa nhiệt – tầng dưới &lt; 0):</div>
                  <div className="font-mono font-bold text-[#1B263B]">
                    H<sub>2</sub>(g) + ½O<sub>2</sub>(g) → H<sub>2</sub>O(l) &nbsp;
                    <span className="text-blue-700">
                      (<DfH with298={false} /> = −285,8 kJ/mol)
                    </span>
                  </div>
                </div>
                <div className="bg-white rounded-lg p-2.5 border border-slate-200 space-y-0.5">
                  <div className="font-bold text-red-800">VD 2 (Thu nhiệt – tầng trên &gt; 0):</div>
                  <div className="font-mono font-bold text-[#1B263B]">
                    ½N<sub>2</sub>(g) + ½O<sub>2</sub>(g) → NO(g) &nbsp;
                    <span className="text-red-700">
                      (<DfH with298={false} /> = +90,3 kJ/mol)
                    </span>
                  </div>
                </div>
              </div>

              {/* Bảng phân biệt nhanh ΔrH°298 vs ΔfH°298 */}
              <div
                data-testid="ch5-step4-compare-table"
                className="rounded-xl bg-amber-50/80 border border-amber-200 p-3 space-y-2 text-xs"
              >
                <div className="font-black text-[#1B263B]">
                  Phân biệt nhanh <DrH /> vs <DfH />:
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div className="rounded-lg bg-white border border-amber-200 p-2 space-y-0.5">
                    <div className="font-black text-[#E84A27]"><DrH /></div>
                    <div className="text-slate-700">Nhiệt của cả phản ứng bất kỳ (đơn vị <b>kJ</b>).</div>
                  </div>
                  <div className="rounded-lg bg-white border border-amber-200 p-2 space-y-0.5">
                    <div className="font-black text-emerald-800"><DfH /></div>
                    <div className="text-slate-700">Nhiệt tạo <b>đúng 1 mol</b> chất từ các đơn chất bền nhất (đơn vị <b>kJ/mol</b>).</div>
                  </div>
                </div>
                <div className="text-[11px] font-semibold text-amber-950 bg-white/80 rounded-lg px-2.5 py-1.5 border border-amber-200">
                  <AlertTriangle className="w-3.5 h-3.5 inline-block mr-1 align-[-2px] text-amber-700 shrink-0" /><b>Lưu ý bẫy:</b> 2H<sub>2</sub> + O<sub>2</sub> → 2H<sub>2</sub>O(l) tạo 2 mol nên <DrH with298={false} /> = 2 × <DfH with298={false} />; còn CO + ½O<sub>2</sub> → CO<sub>2</sub> có hợp chất CO nên <DrH with298={false} /> ≠ <DfH with298={false} />(CO<sub>2</sub>).
                </div>
              </div>
            </div>
          </div>
        )}

        {/* BƯỚC 5 */}
        {step === 5 && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  data-testid="ch5-step5-ex-so2"
                  onClick={() => {
                    setStep5Ex('so2');
                    playSound('click', soundEnabled);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition ${
                    step5Ex === 'so2'
                      ? 'bg-[#1B263B] text-white border-[#1B263B]'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-[#E84A27]'
                  }`}
                >
                  VD1: SO<sub>2</sub> + ½O<sub>2</sub> → SO<sub>3</sub>(l)
                </button>
                <button
                  type="button"
                  data-testid="ch5-step5-ex-ch4"
                  onClick={() => {
                    setStep5Ex('ch4');
                    playSound('click', soundEnabled);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition ${
                    step5Ex === 'ch4'
                      ? 'bg-[#1B263B] text-white border-[#1B263B]'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-[#E84A27]'
                  }`}
                >
                  VD2: CH<sub>4</sub> + 2O<sub>2</sub> → CO<sub>2</sub> + 2H<sub>2</sub>O
                </button>
              </div>

              {step5Ex === 'ch4' && (
                <div className="inline-flex items-center gap-1 bg-orange-50 p-1 rounded-xl border border-orange-200">
                  <span className="text-[11px] font-bold text-orange-900 px-1.5">Trạng thái nước:</span>
                  <button
                    type="button"
                    data-testid="ch5-step5-water-l"
                    onClick={() => {
                      setStep5Ch4Water('l');
                      playSound('click', soundEnabled);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer transition ${
                      step5Ch4Water === 'l' ? 'bg-[#E84A27] text-white' : 'text-[#1B263B] hover:bg-white'
                    }`}
                  >
                    2H<sub>2</sub>O(l)
                  </button>
                  <button
                    type="button"
                    data-testid="ch5-step5-water-g"
                    onClick={() => {
                      setStep5Ch4Water('g');
                      playSound('click', soundEnabled);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer transition ${
                      step5Ch4Water === 'g' ? 'bg-[#E84A27] text-white' : 'text-[#1B263B] hover:bg-white'
                    }`}
                  >
                    2H<sub>2</sub>O(g)
                  </button>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
              <div className="lg:col-span-7 bg-white rounded-2xl border border-[#CBD5E1] p-2.5 flex justify-center">
                <HinhTaoThanhSvg
                  testId="ch5-step5-svg"
                  example={
                    step5Ex === 'so2'
                      ? VD_TAO_THANH.so2
                      : step5Ch4Water === 'l'
                        ? VD_TAO_THANH.ch4_l
                        : VD_TAO_THANH.ch4_g
                  }
                  className="w-full max-w-[480px] h-auto block select-none"
                />
              </div>
              <div className="lg:col-span-5 space-y-3 text-xs sm:text-sm text-slate-700">
                <div className="rounded-xl bg-orange-50 border border-orange-200 p-3.5 space-y-1.5">
                  <div className="font-black text-[#C93C1B]">Công thức theo nhiệt tạo thành (Sau − Trước):</div>
                  <div
                    className="ct-trong bg-white rounded-lg px-3 py-2 border border-orange-200 text-[17px] text-[#1B263B] text-center"
                    role="math"
                    dangerouslySetInnerHTML={{
                      __html: veCongThuc('Δ_rH^°_{298} = Σ Δ_fH^°_{298}("sản phẩm") − Σ Δ_fH^°_{298}("chất đầu")'),
                    }}
                  />
                  <p className="text-xs text-slate-600">
                    Đơn vị: <b>Δ<sub>r</sub>H°<sub>298</sub></b> (kJ), <b>Δ<sub>f</sub>H°<sub>298</sub></b> (kJ/mol). Nhân đúng hệ số cân bằng.
                  </p>
                </div>

                {step5Ex === 'so2' ? (
                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-1.5 text-xs">
                    <div className="font-black text-[#1B263B]">
                      Giải từng bước VD1: SO<sub>2</sub>(g) + ½O<sub>2</sub>(g) → SO<sub>3</sub>(l)
                    </div>
                    <div>• <b>Cột TRƯỚC:</b> −296,8 + ½ × 0 = <b>−296,8 kJ</b></div>
                    <div>• <b>Cột SAU:</b> 1 × (−441,0) = <b>−441,0 kJ</b></div>
                    <div className="font-bold text-[#E84A27] pt-0.5">
                      • <DrH /> = −441,0 − (−296,8) = <b>−144,2 kJ</b> (Tỏa nhiệt)
                    </div>
                  </div>
                ) : (
                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-1.5 text-xs">
                    <div className="font-black text-[#1B263B]">
                      Giải từng bước VD2 ({step5Ch4Water === 'l' ? <>2H<sub>2</sub>O(l)</> : <>2H<sub>2</sub>O(g)</>}):
                    </div>
                    <div>• <b>Cột TRƯỚC:</b> −74,6 + 2 × 0 = <b>−74,6 kJ</b></div>
                    <div>
                      • <b>Cột SAU:</b> −393,5 + 2 × ({step5Ch4Water === 'l' ? '−285,8' : '−241,8'}) ={' '}
                      <b>{step5Ch4Water === 'l' ? '−965,1' : '−877,1'} kJ</b>
                    </div>
                    <div className="font-bold text-[#E84A27] pt-0.5">
                      • <DrH /> = {step5Ch4Water === 'l' ? '−965,1' : '−877,1'} − (−74,6) ={' '}
                      <b>{step5Ch4Water === 'l' ? '−890,5 kJ' : '−802,5 kJ'}</b>
                    </div>
                    <div className="text-slate-600 pt-0.5">
                      Chênh lệch đúng <b>88,0 kJ</b> chính là nhiệt hóa hơi của 2 mol nước.
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* BƯỚC 6 */}
        {step === 6 && (
          <div className="space-y-3">
            {/* Khung cảnh báo đỏ đầu trang */}
            <div
              data-testid="ch5-step6-gas-warning"
              className="rounded-xl bg-red-50 border-2 border-red-300 px-3.5 py-2.5 text-xs sm:text-sm font-black text-red-800 flex items-center gap-2"
            >
              <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
              <span>CHỈ DÙNG KHI TẤT CẢ CÁC CHẤT Ở THỂ KHÍ (g).</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                data-testid="ch5-step6-ex-hcl"
                onClick={() => {
                  setStep6Ex('hcl');
                  playSound('click', soundEnabled);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition ${
                  step6Ex === 'hcl'
                    ? 'bg-[#1B263B] text-white border-[#1B263B]'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-[#E84A27]'
                }`}
              >
                VD1: H<sub>2</sub>(g) + Cl<sub>2</sub>(g) → 2HCl(g)
              </button>
              <button
                type="button"
                data-testid="ch5-step6-ex-c2h4"
                onClick={() => {
                  setStep6Ex('c2h4');
                  playSound('click', soundEnabled);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition ${
                  step6Ex === 'c2h4'
                    ? 'bg-[#1B263B] text-white border-[#1B263B]'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-[#E84A27]'
                }`}
              >
                VD2: C<sub>2</sub>H<sub>4</sub>(g) + H<sub>2</sub>(g) → C<sub>2</sub>H<sub>6</sub>(g)
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
              <div className="lg:col-span-7 bg-white rounded-2xl border border-[#CBD5E1] p-2.5 flex justify-center">
                {step6Ex === 'hcl' ? (
                  <HinhLienKetSvg testId="ch5-step6-svg" className="w-full max-w-[480px] h-auto block select-none" />
                ) : (
                  <Step6LegoBondsSvg exId={step6Ex} />
                )}
              </div>
              <div className="lg:col-span-5 space-y-3 text-xs sm:text-sm text-slate-700">
                <div className="rounded-xl bg-slate-100 border border-slate-300 p-3.5 space-y-1.5">
                  <div className="font-black text-[#1B263B]">Công thức theo năng lượng liên kết (Cắt &amp; Ghép):</div>
                  <div
                    className="ct-trong bg-white rounded-lg px-3 py-2 border border-slate-200 text-[17px] text-[#1B263B] text-center"
                    role="math"
                    dangerouslySetInnerHTML={{
                      __html: veCongThuc('Δ_rH^°_{298} = Σ E_b("chất đầu") − Σ E_b("sản phẩm")'),
                    }}
                  />
                  <p className="text-xs text-slate-600">
                    Đơn vị: <b>E<sub>b</sub></b> (kJ/mol), <b>Δ<sub>r</sub>H°<sub>298</sub></b> (kJ). Phá vỡ liên kết thu (+), tạo liên kết mới tỏa (−).
                  </p>
                </div>

                {step6Ex === 'hcl' ? (
                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-1.5 text-xs">
                    <div className="font-black text-[#1B263B]">
                      VD1: H<sub>2</sub>(g) + Cl<sub>2</sub>(g) → 2HCl(g)
                    </div>
                    <div>• <b>Cắt cũ (TRƯỚC):</b> 1(H–H) + 1(Cl–Cl) = 436 + 243 = <b>679 kJ</b></div>
                    <div>• <b>Lắp mới (SAU):</b> 2 × (H–Cl) = 2 × 432 = <b>864 kJ</b></div>
                    <div className="font-bold text-[#E84A27] pt-0.5">
                      • <DrH /> = 679 − 864 = <b>−185 kJ</b> (Tỏa nhiệt)
                    </div>
                  </div>
                ) : (
                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-1.5 text-xs">
                    <div className="font-black text-[#1B263B]">
                      VD2: C<sub>2</sub>H<sub>4</sub>(g) + H<sub>2</sub>(g) → C<sub>2</sub>H<sub>6</sub>(g)
                    </div>
                    <div>
                      • <b>Cắt cũ (TRƯỚC):</b> 1(C=C) + 4(C–H) + 1(H–H) = 612 + 4×418 + 436 = <b>2720 kJ</b>
                    </div>
                    <div>
                      • <b>Lắp mới (SAU):</b> 1(C–C) + 6(C–H) = 346 + 6×418 = <b>2854 kJ</b>
                    </div>
                    <div className="font-bold text-[#E84A27] pt-0.5">
                      • <DrH /> = 2720 − 2854 = <b>−134 kJ</b> (Tỏa nhiệt)
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* BƯỚC 7: THỬ THÁCH TƯƠNG TÁC CHỌN ĐÁP ÁN A / B / C (CHỈ LỘ LỖI & LỜI GIẢI SAU KHI CHỌN) */}
        {step === 7 && (() => {
          const step7Cards = [
            {
              id: 1,
              neutralTitle: (
                <>
                  Thử thách 1 · Tính <DrH /> theo <DfH />
                </>
              ),
              revealedTitle: (
                <>
                  Lỗi 1 · Trừ ngược dấu (<DfH with298={false} /> vs <EbSym />)
                </>
              ),
              problem: (
                <>
                  Tính <DrH /> của phản ứng{' '}
                  <span className="font-mono font-bold">
                    SO<sub>2</sub>(g) + ½O<sub>2</sub>(g) → SO<sub>3</sub>(l)
                  </span>
                  .
                </>
              ),
              given: (
                <>
                  <span className="inline-block whitespace-nowrap">
                    <DfH />(SO<sub>2</sub>, g) = <b>−296,8 kJ/mol</b>
                  </span>
                  {'; '}
                  <span className="inline-block whitespace-nowrap">
                    <DfH />(O<sub>2</sub>, g) = <b>0</b>
                  </span>
                  {'; '}
                  <span className="inline-block whitespace-nowrap">
                    <DfH />(SO<sub>3</sub>, l) = <b>−441,0 kJ/mol</b>.
                  </span>
                </>
              ),
              question: (
                <>
                  Giá trị <DrH /> của phản ứng trên là?
                </>
              ),
              correctKey: 'B',
              options: [
                {
                  key: 'A',
                  label: '+144,2 kJ',
                  trapWrong: (
                    <>
                      Bạn đã lấy TRƯỚC − SAU = −296,8 − (−441,0) = <b>+144,2 kJ</b> (trừ ngược dấu nên ra nhầm thu nhiệt).
                    </>
                  ),
                },
                { key: 'B', label: '−144,2 kJ' },
                {
                  key: 'C',
                  label: '−737,8 kJ',
                  trapWrong: (
                    <>
                      Bạn đã cộng dồn (−441,0) + (−296,8) = <b>−737,8 kJ</b> thay vì lấy hiệu SAU − TRƯỚC.
                    </>
                  ),
                },
              ],
              ruleLabel: 'Công thức gốc:',
              rule: (
                <>
                  <DrH /> = ∑<DfH />(sp) − ∑<DfH />(cđ) (<b>SAU − TRƯỚC</b>; ngược với <EbSym /> là TRƯỚC − SAU).
                </>
              ),
              defaultWrong: (
                <>
                  Lấy TRƯỚC − SAU = −296,8 − (−441,0) = <b>+144,2 kJ</b> (ra nhầm thu nhiệt).
                </>
              ),
              correct: (
                <>
                  Lấy SAU − TRƯỚC = −441,0 − (−296,8 + ½×0) = <b>−144,2 kJ</b> (tỏa nhiệt).
                </>
              ),
            },
            {
              id: 2,
              neutralTitle: (
                <>
                  Thử thách 2 · Tính <DrH /> theo năng lượng liên kết <EbSym />
                </>
              ),
              revealedTitle: 'Lỗi 2 · Quên nhân hệ số cân bằng',
              problem: (
                <>
                  Tính <DrH /> của phản ứng{' '}
                  <span className="font-mono font-bold">
                    H<sub>2</sub>(g) + Cl<sub>2</sub>(g) → <b>2</b>HCl(g)
                  </span>
                  .
                </>
              ),
              given: (
                <>
                  <span className="inline-block whitespace-nowrap">
                    <EbSym />(H–H) = <b>436 kJ/mol</b>
                  </span>
                  {'; '}
                  <span className="inline-block whitespace-nowrap">
                    <EbSym />(Cl–Cl) = <b>243 kJ/mol</b>
                  </span>
                  {'; '}
                  <span className="inline-block whitespace-nowrap">
                    <EbSym />(H–Cl) = <b>432 kJ/mol</b>.
                  </span>
                </>
              ),
              question: (
                <>
                  Giá trị <DrH /> của phản ứng trên là?
                </>
              ),
              correctKey: 'C',
              options: [
                {
                  key: 'A',
                  label: '+247 kJ',
                  trapWrong: (
                    <>
                      Quên nhân hệ số 2 cho HCl → (436 + 243) − 432 = 679 − 432 = <b>+247 kJ</b> (ra nhầm thu nhiệt).
                    </>
                  ),
                },
                {
                  key: 'B',
                  label: '+185 kJ',
                  trapWrong: (
                    <>
                      Đã nhân đủ 2 cho HCl nhưng trừ ngược chiều SAU − TRƯỚC = 864 − 679 = <b>+185 kJ</b> (ngược với công thức <EbSym />!).
                    </>
                  ),
                },
                { key: 'C', label: '−185 kJ' },
              ],
              ruleLabel: 'Công thức gốc:',
              rule: (
                <>
                  <DrH /> = ∑<EbSym />(cđ) − ∑<EbSym />(sp) (<b>TRƯỚC − SAU</b>, bắt buộc nhân đủ hệ số &amp; số liên kết).
                </>
              ),
              defaultWrong: (
                <>
                  Quên nhân 2 → (436 + 243) − 432 = 679 − 432 = <b>+247 kJ</b> (ra nhầm thu nhiệt).
                </>
              ),
              correct: (
                <>
                  Nhân đủ 2 mol HCl → (436 + 243) − 2×432 = 679 − 864 = <b>−185 kJ</b> (tỏa nhiệt).
                </>
              ),
            },
            {
              id: 3,
              neutralTitle: 'Thử thách 3 · Cẩn thận giá trị đơn chất',
              revealedTitle: 'Lỗi 3 · Nhầm dạng thù hình / đơn chất chưa bền nhất',
              problem: (
                <>
                  Tính <DrH /> của phản ứng{' '}
                  <span className="font-mono font-bold">
                    SO<sub>2</sub>(g) + ½O<sub>2</sub>(g) → SO<sub>3</sub>(l)
                  </span>
                  .
                </>
              ),
              given: (
                <>
                  <span className="inline-block whitespace-nowrap">
                    <DfH />(SO<sub>2</sub>, g) = <b>−296,8 kJ/mol</b>
                  </span>
                  {'; '}
                  <span className="inline-block whitespace-nowrap">
                    <DfH />(SO<sub>3</sub>, l) = <b>−441,0 kJ/mol</b>
                  </span>
                  {'; '}
                  <span className="inline-block whitespace-nowrap">
                    <DfH />(O<sub>2</sub>, g) = <b>0</b>
                  </span>
                  {'; '}
                  <span className="inline-block whitespace-nowrap">
                    <DfH />(O<sub>3</sub>, g) = <b>+143,0 kJ/mol</b>.
                  </span>
                </>
              ),
              question: (
                <>
                  Chọn cách lấy giá trị oxi và kết quả <DrH /> đúng?
                </>
              ),
              correctKey: 'A',
              options: [
                {
                  key: 'A',
                  label: (
                    <>
                      <DfH />(O<sub>2</sub>) = 0 → −144,2 kJ
                    </>
                  ),
                },
                {
                  key: 'B',
                  label: 'Dùng ½×(+143,0) → −215,7 kJ',
                  trapWrong: (
                    <>
                      Lấy nhầm O<sub>3</sub>(g) = +143,0 kJ/mol (dạng thù hình chưa bền nhất) thay cho O<sub>2</sub>(g) → −441,0 − (−296,8 + ½×143,0) = <b>−215,7 kJ</b>.
                    </>
                  ),
                },
                {
                  key: 'C',
                  label: (
                    <>
                      Cả O<sub>2</sub> và O<sub>3</sub> đều bằng 0 → cả 2 đều cho −144,2 kJ
                    </>
                  ),
                  trapWrong: (
                    <>
                      Nhầm tưởng mọi đơn chất đều có <DfH /> = 0 – thực tế chỉ dạng bền nhất O<sub>2</sub>(g) = 0, còn O<sub>3</sub>(g) = +143,0 kJ/mol ≠ 0.
                    </>
                  ),
                },
              ],
              ruleLabel: 'Quy tắc gốc:',
              rule: (
                <>
                  Chỉ đơn chất ở <b>dạng bền nhất</b> ở điều kiện chuẩn mới có <DfH /> = 0 (vd: O<sub>2</sub>(g) = 0, C(graphite) = 0; còn O<sub>3</sub>(g), C(kim cương) thì <b>≠ 0</b>).
                </>
              ),
              defaultWrong: (
                <>
                  Lấy nhầm O<sub>3</sub>(g) = +143,0 thay cho O<sub>2</sub>(g) → −441,0 − (−296,8 + ½×143,0) = −441,0 − (−225,3) = <b>−215,7 kJ</b>.
                </>
              ),
              correct: (
                <>
                  Dùng đơn chất bền nhất <b>O<sub>2</sub>(g) = 0 kJ/mol</b> → −441,0 − (−296,8 + ½×0) = <b>−144,2 kJ</b>.
                </>
              ),
            },
            {
              id: 4,
              neutralTitle: (
                <>
                  Thử thách 4 · Trạng thái chất &amp; điều kiện dùng <EbSym />
                </>
              ),
              revealedTitle: (
                <>
                  Lỗi 4 · Sai trạng thái / Dùng nhầm <EbSym />
                </>
              ),
              problem: (
                <>
                  So sánh{' '}
                  <span className="font-mono font-bold">
                    H<sub>2</sub>(g) + ½O<sub>2</sub>(g) → H<sub>2</sub>O(l)
                  </span>{' '}
                  với <span className="font-mono font-bold">H<sub>2</sub>O(g)</span> và xét phản ứng có{' '}
                  <span className="font-mono font-bold">SO<sub>3</sub>(l)</span>,{' '}
                  <span className="font-mono font-bold">CaCO<sub>3</sub>(s)</span>.
                </>
              ),
              given: (
                <>
                  <span className="inline-block whitespace-nowrap">
                    <DfH />(H<sub>2</sub>O, l) = <b>−285,8 kJ/mol</b>
                  </span>
                  {' ≠ '}
                  <span className="inline-block whitespace-nowrap">
                    <DfH />(H<sub>2</sub>O, g) = <b>−241,8 kJ/mol</b>.
                  </span>
                </>
              ),
              question: (
                <>
                  Kết quả <DrH /> của{' '}
                  <span className="font-mono font-bold">
                    H<sub>2</sub>(g) + ½O<sub>2</sub>(g) → H<sub>2</sub>O(l)
                  </span>{' '}
                  và nhận định đúng về <EbSym />?
                </>
              ),
              correctKey: 'C',
              options: [
                {
                  key: 'A',
                  label: (
                    <>
                      −241,8 kJ · Dùng được <EbSym /> cho SO<sub>3</sub>(l)
                    </>
                  ),
                  trapWrong: (
                    <>
                      Tra nhầm H<sub>2</sub>O(g) (−241,8 thay vì −285,8 kJ, lệch 44,0 kJ) và dùng nhầm <EbSym /> khi có chất lỏng SO<sub>3</sub>(l).
                    </>
                  ),
                },
                {
                  key: 'B',
                  label: (
                    <>
                      −285,8 kJ · Dùng được <EbSym /> cho CaCO<sub>3</sub>(s)
                    </>
                  ),
                  trapWrong: (
                    <>
                      Lấy đúng H<sub>2</sub>O(l) = −285,8 kJ nhưng dùng nhầm <EbSym /> cho phản ứng có chất rắn CaCO<sub>3</sub>(s) — <EbSym /> chỉ áp dụng khi toàn bộ là thể khí (g).
                    </>
                  ),
                },
                {
                  key: 'C',
                  label: (
                    <>
                      −285,8 kJ · Không dùng <EbSym /> khi có chất (s)/(l)
                    </>
                  ),
                },
              ],
              ruleLabel: 'Quy tắc gốc:',
              rule: (
                <>
                  Công thức tính theo <EbSym /> CHỈ áp dụng khi <b>tất cả các chất đều ở thể khí (g)</b> (chất cộng hóa trị). Hễ có chất rắn (s) hoặc lỏng (l) thì bắt buộc dùng <DfH />.
                </>
              ),
              defaultWrong: (
                <>
                  Tra nhầm H<sub>2</sub>O(l) ↔ H<sub>2</sub>O(g) (ra lệch 44,0 kJ: −241,8 thay vì −285,8 kJ) hoặc dùng <EbSym /> cho phản ứng có SO<sub>3</sub>(l), CaCO<sub>3</sub>(s).
                </>
              ),
              correct: (
                <>
                  Soi kỹ kí hiệu <b>(s) / (l) / (g)</b> trước khi tra bảng; khóa ngay cách dùng <EbSym /> khi có chất rắn/lỏng như SO<sub>3</sub>(l), CaCO<sub>3</sub>(s).
                </>
              ),
            },
          ];

          const correctCount = step7Cards.filter((c) => trapChoices[c.id] === c.correctKey).length;

          return (
            <div className="space-y-4">
              {/* Thanh banner header Bước 7: Đã đúng X/4 + Làm lại 4 câu + Hiện/Ẩn tất cả */}
              <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl bg-slate-50 border border-slate-200 px-4 py-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    data-testid="ch5-step7-score-badge"
                    className={`px-3 py-1 rounded-xl text-xs font-extrabold border ${
                      correctCount === 4
                        ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                        : 'bg-white text-[#1B263B] border-slate-300'
                    }`}
                  >
                    Đã đúng: {correctCount}/4
                  </span>
                  <span className="text-xs sm:text-sm font-semibold text-slate-700">
                    Chọn đáp án <b>A / B / C</b> trên từng thẻ để kiểm tra xem bạn có tránh được 4 lỗi hay gặp không.
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    data-testid="ch5-step7-reset-all"
                    onClick={handleResetAllTraps}
                    className="px-3 py-1.5 rounded-xl text-xs font-extrabold border border-slate-300 bg-white text-[#1B263B] hover:border-[#E84A27] hover:text-[#E84A27] cursor-pointer transition"
                  >
                    ↻ Làm lại 4 câu
                  </button>
                  <button
                    type="button"
                    data-testid="ch5-step7-toggle-all"
                    onClick={toggleAllTrapAnswers}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold border cursor-pointer transition ${
                      allTrapsRevealed
                        ? 'bg-[#1B263B] text-white border-[#1B263B] hover:bg-[#273856]'
                        : 'bg-[#E84A27] text-white border-[#E84A27] hover:bg-[#d13f1e]'
                    }`}
                  >
                    {allTrapsRevealed ? 'Ẩn tất cả về chế độ thử thách' : 'Hiện tất cả đáp án'}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4" data-testid="ch5-step7-traps-grid">
                {step7Cards.map((card) => {
                  const chosenKey = trapChoices[card.id];
                  const isShown = isCardRevealed(card.id);
                  const isCorrectPick = chosenKey === card.correctKey;
                  const chosenOpt = card.options.find((o) => o.key === chosenKey);
                  const wrongDetail = chosenOpt?.trapWrong || card.defaultWrong;

                  return (
                    <div
                      key={card.id}
                      data-testid={`ch5-step7-card-${card.id}`}
                      className="rounded-2xl border border-slate-200 overflow-hidden bg-white shadow-2xs flex flex-col"
                    >
                      <div className="px-4 py-2.5 bg-[#1B263B] text-white flex items-center justify-between gap-2">
                        <span
                          data-testid={`ch5-step7-card-title-${card.id}`}
                          className="text-xs sm:text-sm font-black"
                        >
                          {isShown ? card.revealedTitle : card.neutralTitle}
                        </span>
                        {isShown && (
                          <button
                            type="button"
                            data-testid={`ch5-step7-retry-${card.id}`}
                            onClick={() => handleResetTrapCard(card.id)}
                            className="px-2.5 py-1 rounded-lg text-[11px] font-extrabold border bg-white/15 text-amber-200 border-white/25 hover:bg-white/25 cursor-pointer transition shrink-0"
                          >
                            ↻ Thử lại thẻ này
                          </button>
                        )}
                      </div>

                      <div className="p-3.5 sm:p-4 space-y-3 text-xs sm:text-[13px] leading-relaxed flex-1 flex flex-col justify-between">
                        <div className="space-y-3">
                          {/* Khung Đề bài & Dữ kiện (luôn hiện) */}
                          <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-1.5 text-slate-800">
                            <div>
                              <b className="text-[#1B263B]">Đề bài:</b> {card.problem}
                            </div>
                            <div>
                              <b className="text-[#1B263B]">Dữ kiện:</b> {card.given}
                            </div>
                          </div>

                          {/* Câu hỏi ngắn + 3 nút lựa chọn A / B / C */}
                          <div className="space-y-2">
                            <div className="font-extrabold text-[#1B263B]">{card.question}</div>
                            <div className="space-y-1.5">
                              {card.options.map((opt) => {
                                const isThisPicked = chosenKey === opt.key;
                                const isThisCorrect = opt.key === card.correctKey;
                                let btnCls =
                                  'bg-white border-slate-200 text-[#1B263B] hover:border-[#E84A27] hover:bg-orange-50/50';
                                if (isShown) {
                                  if (isThisCorrect) {
                                    btnCls =
                                      'bg-emerald-50 border-emerald-500 text-emerald-950 ring-1 ring-emerald-400';
                                  } else if (isThisPicked) {
                                    btnCls =
                                      'bg-red-50 border-red-400 text-red-900 ring-1 ring-red-300';
                                  } else {
                                    btnCls = 'bg-slate-50 border-slate-200 text-slate-500';
                                  }
                                }
                                return (
                                  <button
                                    key={opt.key}
                                    type="button"
                                    data-testid={`ch5-step7-opt-${card.id}-${opt.key}`}
                                    disabled={isShown}
                                    onClick={() => handlePickTrapChoice(card.id, opt.key, isThisCorrect)}
                                    className={`w-full px-3 py-2 rounded-xl border-2 text-left font-bold flex items-center justify-between gap-2 transition ${
                                      isShown ? 'cursor-default' : 'cursor-pointer'
                                    } ${btnCls}`}
                                  >
                                    <span className="flex items-center gap-2">
                                      <span
                                        className={`w-6 h-6 rounded-lg inline-flex items-center justify-center text-xs font-black shrink-0 ${
                                          isShown && isThisCorrect
                                            ? 'bg-emerald-600 text-white'
                                            : isShown && isThisPicked
                                              ? 'bg-red-600 text-white'
                                              : 'bg-slate-100 text-[#1B263B]'
                                        }`}
                                      >
                                        {opt.key}
                                      </span>
                                      <span>{opt.label}</span>
                                    </span>
                                    {isShown && isThisCorrect && (
                                      <span className="text-emerald-700 font-black text-xs shrink-0">✓ Đúng</span>
                                    )}
                                    {isShown && isThisPicked && !isThisCorrect && (
                                      <span className="text-red-700 font-black text-xs shrink-0">✕ Bẫy</span>
                                    )}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        </div>

                        {/* Chỉ mở phản hồi + Công thức/Quy tắc gốc + ❌ Sai + ✅ Đúng SAU KHI CHỌN (hoặc GV bấm Hiện tất cả) */}
                        {isShown && (
                          <div className="space-y-2 pt-1 border-t border-slate-100" data-testid={`ch5-step7-reveal-${card.id}`}>
                            {chosenKey && (
                              <div
                                data-testid={`ch5-step7-status-${card.id}`}
                                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black border ${
                                  isCorrectPick
                                    ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                                    : 'bg-red-100 text-red-900 border-red-300'
                                }`}
                              >
                                {isCorrectPick ? 'Đúng.' : 'Chưa đúng.'}
                              </div>
                            )}

                            <div
                              data-testid={`ch5-step7-rule-${card.id}`}
                              className="rounded-xl bg-sky-50/85 border border-sky-200 px-3 py-2 text-sky-950 font-medium"
                            >
                              <b className="text-sky-900">{card.ruleLabel}</b> {card.rule}
                            </div>

                            <div
                              data-testid={`ch5-step7-wrong-${card.id}`}
                              className="rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-red-900 font-semibold"
                            >
                              <XCircle className="w-3.5 h-3.5 inline-block mr-1 align-[-2px] text-red-600 shrink-0" /><b>Sai:</b> {wrongDetail}
                            </div>

                            <div
                              data-testid={`ch5-step7-correct-${card.id}`}
                              className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-emerald-950 font-semibold"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5 inline-block mr-1 align-[-2px] text-emerald-600 shrink-0" /><b>Đúng:</b> {card.correct}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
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
          );
        })()}
      </div>
    </div>
  );
}
