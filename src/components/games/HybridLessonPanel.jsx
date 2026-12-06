import React, { useState } from 'react';
import { Sparkles, Layers, BookOpen, Info } from '../Icons';
import { ZoomableSvgFrame } from '../shared/ZoomableSvg';
import { ScientificSvgDefs } from './HybridSvgDiagrams';
import { getChem3DModelById } from '../../data/chem3dCatalog';
import { useTeacherSessionInfo } from '../../utils/worksheetContext';
import Chem3DViewerModal from '../Chem3DViewerModal';

const OVERLAP_DEMOS = [
  {
    id: 'ss',
    label: 'Xen phủ s – s (σ)',
    example: 'H₂ (H–H)',
    model3dId: 'ovl_ss_h2',
    bondType: 'Liên kết σ (xen phủ trục)',
    strength: 'Bền vững · Quay tự do quanh trục',
    desc: 'Hai orbital 1s hình cầu tiến lại gần nhau dọc theo trục nối hai hạt nhân, tạo 1 miền mật độ electron chung màu Cyan–Teal nằm ngay trên trục liên kết.',
  },
  {
    id: 'sp',
    label: 'Xen phủ s – p (σ)',
    example: 'HF, HCl (H–F, H–Cl)',
    model3dId: 'ovl_sp_hcl',
    bondType: 'Liên kết σ (xen phủ trục)',
    strength: 'Bền vững · Vùng xen phủ trên trục',
    desc: 'Orbital 1s hình cầu của H xen phủ dọc trục với 1 thùy của orbital p hình số 8 nổi chứa e độc thân của halogen (F, Cl).',
  },
  {
    id: 'pp_sigma',
    label: 'Xen phủ p – p trục (σ)',
    example: 'Cl₂, Br₂ (Cl–Cl, Br–Br)',
    model3dId: 'ovl_pp_cl2',
    bondType: 'Liên kết σ (xen phủ trục)',
    strength: 'Bền vững · 1 vùng xen phủ giữa trục',
    desc: 'Hai orbital p nằm dọc theo cùng một trục tiến vào nhau theo kiểu đầu đối đầu, tập trung mật độ electron giữa hai hạt nhân.',
  },
  {
    id: 'pp_pi',
    label: 'Xen phủ bên π₁ (C₂H₄)',
    example: 'O₂, C₂H₄ (1σ + 1π₁)',
    model3dId: 'hyb_sp2_c2h4',
    bondType: 'Liên kết π₁ (xen phủ bên trên/dưới)',
    strength: 'Kém bền hơn σ · Cản trở quay tự do',
    desc: 'Hai orbital p song song (Hồng San Hô #F43F5E) vuông góc trục liên kết xen phủ ở 2 miền phía trên và phía dưới mặt phẳng phân tử.',
  },
  {
    id: 'triple',
    label: 'Liên kết ba 1σ + π₁ + π₂ (C₂H₂)',
    example: 'C₂H₂, N₂ (1σ + π₁ ⊥ π₂)',
    model3dId: 'hyb_sp_c2h2',
    bondType: '1 khung σ + 2 mặt phẳng π₁ ⊥ π₂',
    strength: 'Thẳng hàng 180° · 2 mây π vuông góc 90°',
    desc: 'Khung liên kết σ dọc trục (Cyan–Teal) được bao quanh bởi mây π₁ trên–dưới (Hồng San Hô #F43F5E) và mây π₂ trước–sau (Vàng Hổ Phách #F59E0B).',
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
    leftover: 'Còn 2 AO p thuần vuông góc nhau tạo mây π₁ (Hồng San Hô) & π₂ (Vàng Hổ Phách).',
    color: '#0284C7',
    models3d: [
      { id: 'hyb_sp_becl2', label: 'BeCl₂' },
      { id: 'hyb_sp_c2h2', label: 'C₂H₂' },
      { id: 'hyb_sp_co2', label: 'CO₂' },
    ],
  },
  {
    type: 'sp²',
    mix: '1 AO s + 2 AO p → 3 AO lai hóa sp²',
    sn: 'SN = 3 (3 σ + 0 cặp e, hoặc 2 σ + 1 cặp e)',
    geom: 'Tam giác phẳng',
    angle: '120°',
    examples: 'BF₃, C₂H₄, HCHO, SO₂, vòng benzene (C₆H₆)',
    leftover: 'Còn 1 AO p thuần vuông góc mặt phẳng để tạo mây liên kết π₁ (#F43F5E).',
    color: '#E11D48',
    models3d: [
      { id: 'hyb_sp2_bf3', label: 'BF₃' },
      { id: 'hyb_sp2_c2h4', label: 'C₂H₄' },
      { id: 'hyb_sp2_c6h6', label: 'C₆H₆' },
    ],
  },
  {
    type: 'sp³',
    mix: '1 AO s + 3 AO p → 4 AO lai hóa sp³',
    sn: 'SN = 4 (4 σ; hoặc 3 σ + 1 cặp e; hoặc 2 σ + 2 cặp e)',
    geom: 'Tứ diện (CH₄) · Chóp tam giác (NH₃) · Chữ V (H₂O)',
    angle: '109,5° → 107° → 104,5°',
    examples: 'CH₄, NH₃, H₂O, C no trong alkane/alcohol',
    leftover: 'Không còn AO p thuần → chỉ tạo khung liên kết σ (#06B6D4) và cặp e tự do (#FACC15).',
    color: '#0891B2',
    models3d: [
      { id: 'hyb_sp3_ch4', label: 'CH₄' },
      { id: 'hyb_sp3_nh3', label: 'NH₃' },
      { id: 'hyb_sp3_h2o', label: 'H₂O' },
    ],
  },
];

export default function HybridLessonPanel({ onGoPractice, onOpen3DModel }) {
  const [tab, setTab] = useState('overlap'); // 'overlap' | 'hyb' | 'vsepr'
  const [ovId, setOvId] = useState('ss');
  const [local3DModel, setLocal3DModel] = useState(null);
  const teacherSession = useTeacherSessionInfo();

  const activeOv = OVERLAP_DEMOS.find((d) => d.id === ovId) || OVERLAP_DEMOS[0];

  const triggerOpen3D = (modelId) => {
    const mod = getChem3DModelById(modelId);
    if (!mod) return;
    if (typeof onOpen3DModel === 'function') {
      onOpen3DModel(mod);
      return;
    }
    if (teacherSession?.onOpenChem3D) {
      teacherSession.onOpenChem3D(mod);
      return;
    }
    setLocal3DModel(mod);
  };

  return (
    <div className="space-y-4">
      {/* Thanh chuyển 3 phần bài giảng */}
      <div className="bg-white rounded-2xl p-2.5 border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'overlap', label: '1. Xen phủ trục (σ) vs Xen phủ bên (π₁, π₂)', icon: Layers },
            { id: 'hyb', label: '2. Cơ chế Lai hóa & Công thức tính nhanh SN', icon: Sparkles },
            { id: 'vsepr', label: '3. Hiệu ứng ép góc VSEPR (CH₄ → NH₃ → H₂O)', icon: BookOpen },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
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
            type="button"
            onClick={onGoPractice}
            className="bg-[#E84A27] text-white text-xs font-extrabold px-4 py-2 rounded-xl cursor-pointer"
          >
            Vào luyện tập ngay →
          </button>
        )}
      </div>

      {/* Chú giải Bảng màu Studio Khoa Học thống nhất 2D & 3D */}
      <div
        data-testid="scientific-palette-legend"
        className="bg-[#0B1120] text-slate-100 rounded-2xl px-4 py-2.5 border border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold"
      >
        <div className="flex flex-wrap items-center gap-3">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#06B6D4] inline-block shadow-xs" />
            <span>AO lai hóa &amp; Khung σ (Cyan–Teal)</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#F43F5E] inline-block shadow-xs" />
            <span>AO p thuần &amp; Mây π₁ (Hồng San Hô)</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#F59E0B] inline-block shadow-xs" />
            <span>AO p⊥ &amp; Mây π₂ (Vàng Hổ Phách)</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#FACC15] inline-block shadow-xs" />
            <span>Cặp e tự do (Vàng Chanh ••)</span>
          </span>
        </div>
      </div>

      {/* PHẦN 1: XEN PHỦ ORBITAL */}
      {tab === 'overlap' && (
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-4">
          <div className="flex flex-wrap gap-2">
            {OVERLAP_DEMOS.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setOvId(d.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold border-2 cursor-pointer transition ${
                  ovId === d.id
                    ? 'bg-[#0B1120] text-cyan-300 border-cyan-500'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-[#1B263B]'
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
            <div className="lg:col-span-6 space-y-2.5">
              <ZoomableSvgFrame
                baseWidth={360}
                baseHeight={175}
                svgClassName="w-full max-w-md h-auto"
                title={activeOv.label}
                subtitle={`Ví dụ: ${activeOv.example}`}
                resetKey={ovId}
                testId="lesson-overlap-svg"
              >
                <ScientificSvgDefs prefix="lesson-ov" />
                <line x1="20" y1="88" x2="340" y2="88" stroke="#CBD5E1" strokeWidth="1.5" />
                <text x="335" y="78" textAnchor="end" fontSize="10" fontWeight="700" fill="#64748B">
                  trục liên kết
                </text>

                {ovId === 'ss' && (
                  <g>
                    <circle cx="145" cy="88" r="44" fill="url(#lesson-ov-sigma-lobe)" fillOpacity="0.46" stroke="#0284C7" strokeWidth="2.2" />
                    <circle cx="215" cy="88" r="44" fill="url(#lesson-ov-sigma-lobe)" fillOpacity="0.46" stroke="#0284C7" strokeWidth="2.2" />
                    <ellipse cx="180" cy="88" rx="14" ry="29" fill="#CFFAFE" fillOpacity="0.85" stroke="#06B6D4" strokeWidth="1.4" />
                    <circle cx="145" cy="88" r="11" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="2" />
                    <text x="145" y="92" textAnchor="middle" fontSize="11" fontWeight="900" fill="#0F172A">H</text>
                    <circle cx="215" cy="88" r="11" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="2" />
                    <text x="215" y="92" textAnchor="middle" fontSize="11" fontWeight="900" fill="#0F172A">H</text>
                    <text x="180" y="156" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#0284C7">
                      Vùng xen phủ trục σ (1s – 1s · Cyan–Teal)
                    </text>
                  </g>
                )}

                {ovId === 'sp' && (
                  <g>
                    <circle cx="132" cy="88" r="42" fill="url(#lesson-ov-sigma-lobe)" fillOpacity="0.46" stroke="#0284C7" strokeWidth="2.2" />
                    <ellipse cx="192" cy="88" rx="34" ry="20" fill="url(#lesson-ov-sigma-lobe)" fillOpacity="0.54" stroke="#0284C7" strokeWidth="2" />
                    <ellipse cx="264" cy="88" rx="34" ry="20" fill="url(#lesson-ov-sigma-lobe)" fillOpacity="0.28" stroke="#0284C7" strokeWidth="1.8" />
                    <ellipse cx="166" cy="88" rx="12" ry="15" fill="#CFFAFE" fillOpacity="0.88" />
                    <circle cx="132" cy="88" r="11" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="2" />
                    <text x="132" y="92" textAnchor="middle" fontSize="11" fontWeight="900" fill="#0F172A">H</text>
                    <circle cx="228" cy="88" r="12" fill="#14B8A6" stroke="#0F766E" strokeWidth="2" />
                    <text x="228" y="92" textAnchor="middle" fontSize="11" fontWeight="900" fill="#FFFFFF">F</text>
                    <text x="180" y="156" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#0284C7">
                      Xen phủ trục σ (1s – 2p · Cyan–Teal)
                    </text>
                  </g>
                )}

                {ovId === 'pp_sigma' && (
                  <g>
                    <ellipse cx="100" cy="88" rx="32" ry="20" fill="url(#lesson-ov-sigma-lobe)" fillOpacity="0.28" stroke="#0284C7" strokeWidth="1.8" />
                    <ellipse cx="166" cy="88" rx="32" ry="20" fill="url(#lesson-ov-sigma-lobe)" fillOpacity="0.54" stroke="#0284C7" strokeWidth="2.1" />
                    <ellipse cx="194" cy="88" rx="32" ry="20" fill="url(#lesson-ov-sigma-lobe)" fillOpacity="0.54" stroke="#0284C7" strokeWidth="2.1" />
                    <ellipse cx="260" cy="88" rx="32" ry="20" fill="url(#lesson-ov-sigma-lobe)" fillOpacity="0.28" stroke="#0284C7" strokeWidth="1.8" />
                    <ellipse cx="180" cy="88" rx="14" ry="14" fill="#CFFAFE" fillOpacity="0.9" />
                    <circle cx="133" cy="88" r="12" fill="#22C55E" stroke="#15803D" strokeWidth="2" />
                    <text x="133" y="92" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#FFFFFF">Cl</text>
                    <circle cx="227" cy="88" r="12" fill="#22C55E" stroke="#15803D" strokeWidth="2" />
                    <text x="227" y="92" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#FFFFFF">Cl</text>
                    <text x="180" y="156" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#0284C7">
                      Xen phủ trục σ (p – p đối đầu · Cyan–Teal)
                    </text>
                  </g>
                )}

                {ovId === 'pp_pi' && (
                  <g>
                    <line x1="145" y1="88" x2="215" y2="88" stroke="#06B6D4" strokeWidth="4.5" strokeOpacity="0.65" />
                    <path
                      d="M 134 52 C 146 18, 214 18, 226 52 C 214 64, 194 54, 180 56 C 166 54, 146 64, 134 52 Z"
                      fill="url(#lesson-ov-pi1-lobe)"
                      fillOpacity="0.42"
                      stroke="#FB7185"
                      strokeWidth="1.8"
                    />
                    <path
                      d="M 134 124 C 146 158, 214 158, 226 124 C 214 112, 194 122, 180 120 C 166 122, 146 112, 134 124 Z"
                      fill="url(#lesson-ov-pi1-lobe)"
                      fillOpacity="0.42"
                      stroke="#FB7185"
                      strokeWidth="1.8"
                    />
                    <g transform="translate(145, 88) rotate(8)">
                      <ellipse cx="0" cy="-36" rx="19" ry="34" fill="url(#lesson-ov-pi1-lobe)" fillOpacity="0.42" stroke="#E11D48" strokeWidth="1.9" />
                      <ellipse cx="0" cy="36" rx="19" ry="34" fill="url(#lesson-ov-pi1-lobe)" fillOpacity="0.34" stroke="#E11D48" strokeWidth="1.8" />
                    </g>
                    <g transform="translate(215, 88) rotate(-8)">
                      <ellipse cx="0" cy="-36" rx="19" ry="34" fill="url(#lesson-ov-pi1-lobe)" fillOpacity="0.42" stroke="#E11D48" strokeWidth="1.9" />
                      <ellipse cx="0" cy="36" rx="19" ry="34" fill="url(#lesson-ov-pi1-lobe)" fillOpacity="0.34" stroke="#E11D48" strokeWidth="1.8" />
                    </g>
                    <circle cx="145" cy="88" r="12" fill="#1E293B" stroke="#94A3B8" strokeWidth="2" />
                    <text x="145" y="92" textAnchor="middle" fontSize="11" fontWeight="900" fill="#FFFFFF">C</text>
                    <circle cx="215" cy="88" r="12" fill="#1E293B" stroke="#94A3B8" strokeWidth="2" />
                    <text x="215" y="92" textAnchor="middle" fontSize="11" fontWeight="900" fill="#FFFFFF">C</text>
                    <text x="180" y="16" textAnchor="middle" fontSize="11" fontWeight="800" fill="#E11D48">
                      Mây xen phủ bên π₁ (Hồng San Hô — trên &amp; dưới)
                    </text>
                  </g>
                )}

                {ovId === 'triple' && (
                  <g>
                    <line x1="88" y1="88" x2="272" y2="88" stroke="#06B6D4" strokeWidth="4.2" />
                    <path
                      d="M 134 52 C 146 20, 214 20, 226 52 C 214 64, 194 54, 180 56 C 166 54, 146 64, 134 52 Z"
                      fill="url(#lesson-ov-pi1-lobe)"
                      fillOpacity="0.42"
                      stroke="#FB7185"
                      strokeWidth="1.6"
                    />
                    <path
                      d="M 134 124 C 146 156, 214 156, 226 124 C 214 112, 194 122, 180 120 C 166 122, 146 112, 134 124 Z"
                      fill="url(#lesson-ov-pi1-lobe)"
                      fillOpacity="0.42"
                      stroke="#FB7185"
                      strokeWidth="1.6"
                    />
                    <path
                      d="M 126 110 C 146 132, 206 132, 228 110 C 208 100, 152 100, 126 110 Z"
                      fill="url(#lesson-ov-pi2-lobe)"
                      fillOpacity="0.44"
                      stroke="#D97706"
                      strokeWidth="1.7"
                    />
                    <circle cx="84" cy="88" r="10.5" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="1.8" />
                    <text x="84" y="92" textAnchor="middle" fontSize="10" fontWeight="900" fill="#0F172A">H</text>
                    <circle cx="276" cy="88" r="10.5" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="1.8" />
                    <text x="276" y="92" textAnchor="middle" fontSize="10" fontWeight="900" fill="#0F172A">H</text>
                    <circle cx="145" cy="88" r="12" fill="#1E293B" stroke="#94A3B8" strokeWidth="2" />
                    <text x="145" y="92" textAnchor="middle" fontSize="11" fontWeight="900" fill="#FFFFFF">C</text>
                    <circle cx="215" cy="88" r="12" fill="#1E293B" stroke="#94A3B8" strokeWidth="2" />
                    <text x="215" y="92" textAnchor="middle" fontSize="11" fontWeight="900" fill="#FFFFFF">C</text>
                    <text x="180" y="16" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#0284C7">
                      C₂H₂: Khung σ (Cyan) + π₁ (Hồng) ⊥ π₂ (Hổ phách)
                    </text>
                  </g>
                )}
              </ZoomableSvgFrame>

              <button
                type="button"
                data-testid="lesson-open-3d-btn"
                onClick={() => triggerOpen3D(activeOv.model3dId)}
                className="w-full py-2 px-3.5 rounded-xl bg-gradient-to-r from-[#0B1120] to-slate-800 hover:from-cyan-700 hover:to-sky-700 text-cyan-200 hover:text-white text-xs font-extrabold border border-cyan-500/40 flex items-center justify-center gap-2 cursor-pointer transition shadow-xs"
              >
                <Layers className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                <span>🧊 Mở sân khấu 3D xoay 360°: {activeOv.example}</span>
              </button>
            </div>

            <div className="lg:col-span-6 space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-lg bg-[#0B1120] text-cyan-300 text-xs font-extrabold">{activeOv.bondType}</span>
                <span className="px-3 py-1 rounded-lg bg-amber-100 text-amber-900 text-xs font-extrabold">Ví dụ: {activeOv.example}</span>
              </div>
              <div className="text-sm font-extrabold text-[#E84A27]">{activeOv.strength}</div>
              <p className="text-sm text-slate-700 leading-relaxed">{activeOv.desc}</p>
              <div className="bg-cyan-50/70 border border-cyan-200 rounded-xl p-3 text-xs text-slate-800 space-y-1">
                <div className="font-extrabold text-sky-950">Quy tắc đếm nhanh σ và π:</div>
                <div>• Liên kết đơn (—): <b>1 σ</b> · Liên kết đôi (=): <b>1 σ + 1 π₁</b> · Liên kết ba (≡): <b>1 σ + π₁ + π₂</b>.</div>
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
          <div className="bg-[#0B1120] text-white rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border border-slate-800">
            <div>
              <div className="text-xs font-extrabold uppercase text-cyan-300">Công thức tính nhanh trạng thái lai hóa</div>
              <div className="text-base sm:text-lg font-black mt-1">
                Số vùng electron (SN) = (Số liên kết σ) + (Số cặp e chưa liên kết)
              </div>
            </div>
            <div className="flex flex-wrap gap-2 text-xs font-extrabold shrink-0">
              <span className="bg-sky-600 px-3 py-1.5 rounded-xl">SN = 2 → sp (180°)</span>
              <span className="bg-rose-600 px-3 py-1.5 rounded-xl">SN = 3 → sp² (120°)</span>
              <span className="bg-cyan-600 px-3 py-1.5 rounded-xl">SN = 4 → sp³ (109,5°)</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {HYB_CARDS.map((card) => (
              <div key={card.type} className="bg-white rounded-2xl p-4 border-2 border-slate-200 shadow-xs flex flex-col justify-between gap-3">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xl font-black" style={{ color: card.color }}>Lai hóa {card.type}</span>
                    <span className="px-2.5 py-1 rounded-lg bg-cyan-50 border border-cyan-200 text-xs font-extrabold text-sky-900">{card.angle}</span>
                  </div>
                  <div className="text-xs font-extrabold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800">
                    {card.mix}
                  </div>
                  <div className="space-y-1.5 text-xs text-slate-700 leading-relaxed">
                    <div><b>Điều kiện:</b> {card.sn}</div>
                    <div><b>Hình học:</b> {card.geom}</div>
                    <div><b>Ví dụ tiêu biểu:</b> <span className="font-bold text-[#1B263B]">{card.examples}</span></div>
                    <div className="text-sky-950 bg-cyan-50/70 rounded-lg p-2 border border-cyan-100">{card.leftover}</div>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 space-y-1.5">
                  <div className="text-[10px] font-extrabold uppercase text-slate-400">Mở thẳng khung 3D Lai hóa {card.type}:</div>
                  <div className="flex flex-wrap gap-1.5">
                    {card.models3d.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        data-testid={`lesson-3d-btn-${m.id}`}
                        onClick={() => triggerOpen3D(m.id)}
                        className="flex-1 min-w-[68px] px-2.5 py-1.5 rounded-xl bg-[#0B1120] hover:bg-cyan-600 text-cyan-300 hover:text-white text-xs font-extrabold cursor-pointer transition text-center"
                      >
                        🧊 {m.label}
                      </button>
                    ))}
                  </div>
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
            <h3 className="text-base font-black text-[#1B263B]">
              Cùng lai hóa sp³ (SN = 4), vì sao góc liên kết giảm dần: CH₄ (109,5°) → NH₃ (107°) → H₂O (104,5°)?
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Cặp electron tự do (#FACC15) chỉ chịu lực hút của 1 hạt nhân nên phồng to hơn cặp e liên kết σ (#06B6D4), đẩy ép các liên kết lại gần nhau.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              {
                f: 'CH₄',
                modelId: 'hyb_sp3_ch4',
                lp: '0 cặp e tự do',
                bp: '4 liên kết σ',
                geom: 'Tứ diện đều',
                angle: '109,5°',
                col: '#0284C7',
                note: '4 cặp e liên kết σ (Cyan–Teal) đẩy nhau hoàn toàn đối xứng → giữ nguyên góc tứ diện chuẩn 109,5°.',
              },
              {
                f: 'NH₃',
                modelId: 'hyb_sp3_nh3',
                lp: '1 cặp e tự do (••)',
                bp: '3 liên kết σ',
                geom: 'Chóp tam giác',
                angle: '107°',
                col: '#2563EB',
                note: '1 thùy cặp e tự do màu Vàng Chanh (#FACC15) trên N đẩy mạnh 3 liên kết N–H làm góc giảm xuống 107°.',
              },
              {
                f: 'H₂O',
                modelId: 'hyb_sp3_h2o',
                lp: '2 cặp e tự do (••••)',
                bp: '2 liên kết σ',
                geom: 'Chữ V (Góc)',
                angle: '104,5°',
                col: '#EF4444',
                note: '2 thùy cặp e tự do (#FACC15) trên O đẩy nhau cực mạnh (LP–LP > LP–BP > BP–BP) ép góc còn 104,5°.',
              },
            ].map((item) => (
              <div key={item.f} className="bg-slate-50 border-2 border-slate-200 rounded-2xl p-4 flex flex-col justify-between gap-3">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xl font-black text-[#1B263B]">{item.f}</span>
                    <span className="px-2.5 py-1 rounded-xl text-xs font-black text-white" style={{ backgroundColor: item.col }}>
                      {item.angle}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 text-[11px] font-bold">
                    <span className="bg-cyan-50 border border-cyan-200 px-2 py-0.5 rounded-md text-sky-900">{item.bp}</span>
                    <span className="bg-yellow-100 border border-yellow-300 px-2 py-0.5 rounded-md text-yellow-950">{item.lp}</span>
                  </div>
                  <div className="text-xs font-extrabold text-[#0284C7]">Hình học: {item.geom}</div>
                  <p className="text-xs text-slate-600 leading-relaxed">{item.note}</p>
                </div>

                <button
                  type="button"
                  data-testid={`lesson-vsepr-3d-${item.modelId}`}
                  onClick={() => triggerOpen3D(item.modelId)}
                  className="w-full py-1.5 px-3 rounded-xl bg-[#0B1120] hover:bg-cyan-600 text-cyan-300 hover:text-white text-xs font-extrabold cursor-pointer transition"
                >
                  🧊 Mở mô hình 3D {item.f} ({item.angle})
                </button>
              </div>
            ))}
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-950 flex items-start gap-2">
            <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <span>
              <b>Thứ tự lực đẩy VSEPR:</b> Cặp e tự do – Cặp e tự do (LP–LP) &gt; Cặp e tự do – Cặp e liên kết (LP–BP) &gt; Cặp e liên kết – Cặp e liên kết (BP–BP).
            </span>
          </div>
        </div>
      )}

      {local3DModel && (
        <Chem3DViewerModal
          open={Boolean(local3DModel)}
          model={local3DModel}
          onClose={() => setLocal3DModel(null)}
        />
      )}
    </div>
  );
}
