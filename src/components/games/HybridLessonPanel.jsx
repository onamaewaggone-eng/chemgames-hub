import React, { useState } from 'react';
import { Sparkles, Layers, BookOpen, Info, Box, ArrowRight } from '../Icons';
import { Button, Card, Chip, Tabs } from '../shared/UiKit';
import { ZoomableSvgFrame } from '../shared/ZoomableSvg';
import { ScientificSvgDefs } from './HybridSvgDiagrams';
import { AtomBall, useSvgUid } from '../shared/ChemSvgPrimitives';
import { XenPhuSvg } from '../shared/Grade10TheoryDiagrams';
import StaticChem3DCanvas from '../shared/StaticChem3DCanvas';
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
    desc: 'Hai orbital 1s hình cầu tiến lại gần nhau dọc theo trục nối hai hạt nhân, tạo 1 miền mật độ electron chung nằm ngay trên trục liên kết.',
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
    desc: 'Hai orbital p song song (màu xanh dương) vuông góc trục liên kết xen phủ ở 2 miền phía trên và phía dưới mặt phẳng phân tử.',
  },
  {
    id: 'triple',
    label: 'Liên kết ba 1σ + π₁ + π₂ (C₂H₂)',
    example: 'C₂H₂, N₂ (1σ + π₁ ⊥ π₂)',
    model3dId: 'hyb_sp_c2h2',
    bondType: '1 khung σ + 2 mặt phẳng π₁ ⊥ π₂',
    strength: 'Thẳng hàng 180° · 2 mây π vuông góc 90°',
    desc: 'Khung liên kết σ dọc trục (xanh lá) được bao quanh bởi mây π₁ trên–dưới (xanh dương) và mây π₂ trước–sau (cam).',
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
    leftover: 'Còn 2 AO p thuần vuông góc nhau tạo mây π₁ (xanh dương) & π₂ (cam).',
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
    leftover: 'Còn 1 AO p thuần vuông góc mặt phẳng để tạo mây liên kết π₁ (xanh dương).',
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
    leftover: 'Không còn AO p thuần → chỉ tạo khung liên kết σ (xanh lá) và cặp e tự do (vàng).',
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
  const lovUid = useSvgUid('lov');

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
      <Card padding="sm" className="flex flex-wrap items-center justify-between gap-2">
        <Tabs
          size="md"
          value={tab}
          onChange={setTab}
          items={[
            {
              id: 'overlap',
              label: '1. Xen phủ trục (σ) vs Xen phủ bên (π₁, π₂)',
              icon: <Layers className="w-4 h-4 shrink-0" />,
            },
            {
              id: 'hyb',
              label: '2. Cơ chế Lai hóa & Công thức tính nhanh SN',
              icon: <Sparkles className="w-4 h-4 shrink-0" />,
            },
            {
              id: 'vsepr',
              label: '3. Hiệu ứng ép góc VSEPR (CH₄ → NH₃ → H₂O)',
              icon: <BookOpen className="w-4 h-4 shrink-0" />,
            },
          ]}
        />
        {onGoPractice && (
          <Button
            variant="primary"
            size="md"
            onClick={onGoPractice}
            rightIcon={<ArrowRight className="w-4 h-4" />}
          >
            Vào luyện tập ngay
          </Button>
        )}
      </Card>

      {/* Chú giải bảng màu orbital thống nhất 2D & 3D */}
      <div
        data-testid="scientific-palette-legend"
        className="bg-[#1B263B] text-slate-100 rounded-2xl px-4 py-2.5 border border-slate-700 flex flex-wrap items-center justify-between gap-2 text-[13px] font-semibold"
      >
        <div className="flex flex-wrap items-center gap-3">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full inline-block shrink-0" style={{ backgroundColor: '#0B8F63' }} />
            <span>AO lai hóa &amp; Khung σ (xanh lá)</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full inline-block shrink-0" style={{ backgroundColor: '#3B78E7' }} />
            <span>AO p thuần &amp; Mây π₁ (xanh dương)</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full inline-block shrink-0" style={{ backgroundColor: '#E8743B' }} />
            <span>AO p thuần &amp; Mây π₂ (cam)</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full inline-block shrink-0" style={{ backgroundColor: '#F2C230' }} />
            <span>Cặp e tự do (vàng ••)</span>
          </span>
        </div>
      </div>

      {/* PHẦN 1: XEN PHỦ ORBITAL */}
      {tab === 'overlap' && (
        <Card padding="lg" className="space-y-4">
          {/* Lưới 4 hình xen phủ orbital (clipPath phần giao thật; bấm để chuyển xem chi tiết) */}
          <div className="space-y-2" data-testid="lesson-4-overlap-grid">
            <div className="text-sm font-black text-[#1B263B]">
              4 kiểu xen phủ orbital cơ bản (vùng xanh lá là phần giao thật của hai orbital):
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
              {[
                { kind: 'ss', targetId: 'ss' },
                { kind: 'sp', targetId: 'sp' },
                { kind: 'pp', targetId: 'pp_sigma' },
                { kind: 'pi', targetId: 'pp_pi' },
              ].map((item) => {
                const isSel = ovId === item.targetId;
                return (
                  <button
                    key={item.kind}
                    type="button"
                    data-testid={`lesson-overlap-tile-${item.kind}`}
                    onClick={() => setOvId(item.targetId)}
                    className={`rounded-xl border-2 p-2 bg-white transition cursor-pointer flex items-center justify-center ${
                      isSel ? 'border-[#1B263B] shadow-xs' : 'border-slate-200 hover:border-[#C93C1B]'
                    }`}
                  >
                    <XenPhuSvg kind={item.kind} testId={`lesson-xenphu-${item.kind}`} className="w-full max-w-[200px] h-auto block select-none" />
                  </button>
                );
              })}
            </div>
          </div>

          <Tabs
            value={ovId}
            onChange={setOvId}
            items={OVERLAP_DEMOS.map((d) => ({ id: d.id, label: d.label }))}
          />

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
                <defs>
                  <radialGradient id={`${lovUid}-a`} cx="0.5" cy="0.5" r="0.55">
                    <stop offset="0" stopColor="#BBD3FF" />
                    <stop offset="1" stopColor="#3B78E7" />
                  </radialGradient>
                  <radialGradient id={`${lovUid}-b`} cx="0.5" cy="0.5" r="0.55">
                    <stop offset="0" stopColor="#FFD9BF" />
                    <stop offset="1" stopColor="#E8743B" />
                  </radialGradient>
                  <clipPath id={`${lovUid}-ss`}>
                    <circle cx="145" cy="88" r="44" />
                  </clipPath>
                  <clipPath id={`${lovUid}-sp`}>
                    <circle cx="122" cy="88" r="42" />
                  </clipPath>
                  <clipPath id={`${lovUid}-pp`}>
                    <ellipse cx="90" cy="88" rx="22" ry="16" />
                    <ellipse cx="152" cy="88" rx="38" ry="24" />
                  </clipPath>
                  <clipPath id={`${lovUid}-pi`}>
                    <ellipse cx="152" cy="52" rx="28" ry="33" />
                    <ellipse cx="152" cy="124" rx="28" ry="33" />
                  </clipPath>
                </defs>
                <line x1="16" y1="88" x2="344" y2="88" stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="4 4" />
                <text x="340" y="76" textAnchor="end" fontSize="13" fontWeight="700" fill="#475569">
                  trục liên kết
                </text>

                {ovId === 'ss' && (
                  <g>
                    <circle cx="145" cy="88" r="44" fill={`url(#${lovUid}-a)`} fillOpacity="0.72" stroke="#1D4ED8" strokeWidth="1.8" />
                    <circle cx="215" cy="88" r="44" fill={`url(#${lovUid}-b)`} fillOpacity="0.72" stroke="#B4481A" strokeWidth="1.8" />
                    <g clipPath={`url(#${lovUid}-ss)`} fill="#0B8F63" fillOpacity="0.92" data-overlap-intersection="ss">
                      <circle cx="215" cy="88" r="44" />
                    </g>
                    <AtomBall x={145} y={88} r={12} element="H" label="H" fontSize={13} />
                    <AtomBall x={215} y={88} r={12} element="H" label="H" fontSize={13} />
                    <text x="180" y="160" textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#0B7A55">
                      Xen phủ trục s–s (liên kết σ)
                    </text>
                  </g>
                )}

                {ovId === 'sp' && (
                  <g>
                    <circle cx="122" cy="88" r="42" fill={`url(#${lovUid}-a)`} fillOpacity="0.72" stroke="#1D4ED8" strokeWidth="1.8" />
                    <g fill={`url(#${lovUid}-b)`} fillOpacity="0.72" stroke="#B4481A" strokeWidth="1.8">
                      <ellipse cx="186" cy="88" rx="38" ry="24" />
                      <ellipse cx="250" cy="88" rx="24" ry="17" />
                    </g>
                    <g clipPath={`url(#${lovUid}-sp)`} fill="#0B8F63" fillOpacity="0.92" data-overlap-intersection="sp">
                      <ellipse cx="186" cy="88" rx="38" ry="24" />
                    </g>
                    <AtomBall x={122} y={88} r={12} element="H" label="H" fontSize={13} />
                    <AtomBall x={224} y={88} r={13} element="F" label="F" fontSize={13} />
                    <text x="180" y="160" textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#0B7A55">
                      Xen phủ trục s–pₓ (liên kết σ)
                    </text>
                  </g>
                )}

                {ovId === 'pp_sigma' && (
                  <g>
                    <g fill={`url(#${lovUid}-a)`} fillOpacity="0.72" stroke="#1D4ED8" strokeWidth="1.8">
                      <ellipse cx="90" cy="88" rx="22" ry="16" />
                      <ellipse cx="152" cy="88" rx="38" ry="24" />
                    </g>
                    <g fill={`url(#${lovUid}-b)`} fillOpacity="0.72" stroke="#B4481A" strokeWidth="1.8">
                      <ellipse cx="208" cy="88" rx="38" ry="24" />
                      <ellipse cx="270" cy="88" rx="22" ry="16" />
                    </g>
                    <g clipPath={`url(#${lovUid}-pp)`} fill="#0B8F63" fillOpacity="0.92" data-overlap-intersection="pp">
                      <ellipse cx="208" cy="88" rx="38" ry="24" />
                    </g>
                    <AtomBall x={114} y={88} r={13} element="Cl" label="Cl" fontSize={13} />
                    <AtomBall x={246} y={88} r={13} element="Cl" label="Cl" fontSize={13} />
                    <text x="180" y="160" textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#0B7A55">
                      Xen phủ trục pₓ–pₓ (liên kết σ)
                    </text>
                  </g>
                )}

                {ovId === 'pp_pi' && (
                  <g>
                    <g fill={`url(#${lovUid}-a)`} fillOpacity="0.72" stroke="#1D4ED8" strokeWidth="1.8">
                      <ellipse cx="152" cy="52" rx="28" ry="33" />
                      <ellipse cx="152" cy="124" rx="28" ry="33" />
                    </g>
                    <g fill={`url(#${lovUid}-b)`} fillOpacity="0.72" stroke="#B4481A" strokeWidth="1.8">
                      <ellipse cx="208" cy="52" rx="28" ry="33" />
                      <ellipse cx="208" cy="124" rx="28" ry="33" />
                    </g>
                    {/* Phần giao thật nằm hoàn toàn phía trên & phía dưới trục (không nằm trên trục) */}
                    <g clipPath={`url(#${lovUid}-pi)`} fill="#0B8F63" fillOpacity="0.92" data-overlap-intersection="pi">
                      <ellipse cx="208" cy="52" rx="28" ry="33" />
                      <ellipse cx="208" cy="124" rx="28" ry="33" />
                    </g>
                    <AtomBall x={152} y={88} r={12} element="C" label="C" fontSize={13} />
                    <AtomBall x={208} y={88} r={12} element="C" label="C" fontSize={13} />
                    <text x="180" y="16" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0B7A55">
                      Xen phủ bên p–p (π): giao ở trên &amp; dưới trục
                    </text>
                  </g>
                )}

                {ovId === 'triple' && (
                  <g>
                    <line x1="88" y1="88" x2="272" y2="88" stroke="#0B8F63" strokeWidth="4.2" />
                    <path
                      d="M 134 52 C 146 20, 214 20, 226 52 C 214 64, 194 54, 180 56 C 166 54, 146 64, 134 52 Z"
                      fill="url(#lesson-ov-pi1-lobe)"
                      fillOpacity="0.48"
                      stroke="#1D4ED8"
                      strokeWidth="1.6"
                    />
                    <path
                      d="M 134 124 C 146 156, 214 156, 226 124 C 214 112, 194 122, 180 120 C 166 122, 146 112, 134 124 Z"
                      fill="url(#lesson-ov-pi1-lobe)"
                      fillOpacity="0.48"
                      stroke="#1D4ED8"
                      strokeWidth="1.6"
                    />
                    <path
                      d="M 126 110 C 146 132, 206 132, 228 110 C 208 100, 152 100, 126 110 Z"
                      fill="url(#lesson-ov-pi2-lobe)"
                      fillOpacity="0.48"
                      stroke="#B4481A"
                      strokeWidth="1.7"
                    />
                    <AtomBall x={84} y={88} r={11.5} element="H" label="H" fontSize={13} />
                    <AtomBall x={276} y={88} r={11.5} element="H" label="H" fontSize={13} />
                    <AtomBall x={145} y={88} r={12.5} element="C" label="C" fontSize={13} />
                    <AtomBall x={215} y={88} r={12.5} element="C" label="C" fontSize={13} />
                    <text x="180" y="16" textAnchor="middle" fontSize="13" fontWeight="700" fill="#1B263B">
                      C₂H₂: σ (xanh lá) + π₁ (xanh dương) ⊥ π₂ (cam)
                    </text>
                  </g>
                )}
              </ZoomableSvgFrame>

              <Button
                variant="navy"
                size="md"
                data-testid="lesson-open-3d-btn"
                onClick={() => triggerOpen3D(activeOv.model3dId)}
                leftIcon={<Box className="w-4 h-4 shrink-0" />}
                className="w-full"
              >
                <span>Mở sân khấu 3D xoay 360°:</span>
                <span className="font-mono">{activeOv.example}</span>
              </Button>
            </div>

            <div className="lg:col-span-6 space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <Chip tone="navy">{activeOv.bondType}</Chip>
                <Chip tone="hint">
                  Ví dụ: <span className="font-mono">{activeOv.example}</span>
                </Chip>
              </div>
              <div className="text-sm font-bold text-[#1B263B]">{activeOv.strength}</div>
              <p className="text-sm text-slate-700 leading-relaxed">{activeOv.desc}</p>
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-950 space-y-1">
                <div className="font-bold text-amber-900">Quy tắc đếm nhanh σ và π:</div>
                <div>
                  • Liên kết đơn (—): <b className="font-mono">1 σ</b> · Liên kết đôi (=):{' '}
                  <b className="font-mono">1 σ + 1 π₁</b> · Liên kết ba (≡):{' '}
                  <b className="font-mono">1 σ + π₁ + π₂</b>.
                </div>
                <div>• Mẹo phân tử <b>mạch hở</b>: Tổng số liên kết σ = <b>(Tổng số nguyên tử) − 1</b>.</div>
                <div>
                  • Ví dụ đối chiếu Chương 3: <b className="font-mono">H₂O₂</b> (3 σ, 0 π),{' '}
                  <b>propadiene</b> <span className="font-mono">CH₂=C=CH₂</span> (6 σ, 2 π),{' '}
                  <b>vinylacetylene</b> <span className="font-mono">CH₂=CH–C≡CH</span> (7 σ, 3 π),{' '}
                  <b>but-2-yne</b> <span className="font-mono">CH₃–C≡C–CH₃</span> (9 σ, 2 π).
                </div>
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* PHẦN 2: CƠ CHẾ LAI HÓA & CÔNG THỨC SN */}
      {tab === 'hyb' && (
        <div className="space-y-4">
          <div className="bg-[#1B263B] text-white rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border border-slate-700">
            <div>
              <div className="text-xs font-semibold text-amber-300">Công thức tính nhanh trạng thái lai hóa</div>
              <div className="text-base font-bold mt-1">
                Số vùng electron (SN) = (Số liên kết σ) + (Số cặp e chưa liên kết)
              </div>
            </div>
            <div className="flex flex-wrap gap-2 text-xs font-bold font-mono shrink-0">
              <span className="bg-white/15 px-3 py-1.5 rounded-xl">SN = 2 → sp (180°)</span>
              <span className="bg-white/15 px-3 py-1.5 rounded-xl">SN = 3 → sp² (120°)</span>
              <span className="bg-white/15 px-3 py-1.5 rounded-xl">SN = 4 → sp³ (109,5°)</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {HYB_CARDS.map((card) => {
              const previewId =
                card.type === 'sp'
                  ? 'hyb_sp_becl2'
                  : card.type === 'sp²'
                    ? 'hyb_sp2_bf3'
                    : 'hyb_sp3_ch4';
              const previewCaption =
                card.type === 'sp'
                  ? 'BeCl₂ · sp (180°)'
                  : card.type === 'sp²'
                    ? 'BF₃ · sp² (120°)'
                    : 'CH₄ · sp³ (109,5°)';
              return (
              <Card key={card.type} padding="md" className="flex flex-col justify-between gap-3">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xl font-bold text-[#1B263B]">
                      Lai hóa <span className="font-mono">{card.type}</span>
                    </span>
                    <Chip tone="neutral" className="font-mono">
                      {card.angle}
                    </Chip>
                  </div>
                  <StaticChem3DCanvas
                    modelId={previewId}
                    caption={previewCaption}
                    heightClass="h-[156px]"
                    onOpen3D={(m) => triggerOpen3D(m.id)}
                    testId={`lesson-hyb-static-3d-${card.type}`}
                  />
                  <div className="text-xs font-bold font-mono bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800">
                    {card.mix}
                  </div>
                  <div className="space-y-1.5 text-xs text-slate-700 leading-relaxed">
                    <div>
                      <b>Điều kiện:</b> <span className="font-mono">{card.sn}</span>
                    </div>
                    <div>
                      <b>Hình học:</b> {card.geom}
                    </div>
                    <div>
                      <b>Ví dụ tiêu biểu:</b>{' '}
                      <span className="font-bold font-mono text-[#1B263B]">{card.examples}</span>
                    </div>
                    <div className="text-amber-950 bg-amber-50 rounded-lg p-2 border border-amber-200">
                      {card.leftover}
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 space-y-1.5">
                  <div className="text-xs font-semibold text-slate-600">
                    Mở thẳng khung 3D Lai hóa <span className="font-mono">{card.type}</span>:
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {card.models3d.map((m) => (
                      <Button
                        key={m.id}
                        variant="navy"
                        size="sm"
                        data-testid={`lesson-3d-btn-${m.id}`}
                        onClick={() => triggerOpen3D(m.id)}
                        leftIcon={<Box className="w-3.5 h-3.5 shrink-0" />}
                        className="flex-1 min-w-[68px] font-mono"
                      >
                        {m.label}
                      </Button>
                    ))}
                  </div>
                </div>
              </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* PHẦN 3: HIỆU ỨNG ÉP GÓC VSEPR */}
      {tab === 'vsepr' && (
        <Card padding="lg" className="space-y-4">
          <div>
            <h3 className="text-base font-bold text-[#1B263B]">
              Cùng lai hóa sp³ (SN = 4), vì sao góc liên kết giảm dần: CH₄ (109,5°) → NH₃ (107°) → H₂O (104,5°)?
            </h3>
            <p className="text-xs text-slate-600 mt-0.5">
              Cặp electron tự do (màu vàng) chỉ chịu lực hút của 1 hạt nhân nên phồng to hơn cặp e liên kết σ (xanh lá), đẩy ép các liên kết lại gần nhau.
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
                note: '4 cặp e liên kết σ (xanh lá) đẩy nhau hoàn toàn đối xứng → giữ nguyên góc tứ diện chuẩn 109,5°.',
              },
              {
                f: 'NH₃',
                modelId: 'hyb_sp3_nh3',
                lp: '1 cặp e tự do (••)',
                bp: '3 liên kết σ',
                geom: 'Chóp tam giác',
                angle: '107°',
                note: '1 thùy cặp e tự do màu vàng trên N đẩy mạnh 3 liên kết N–H làm góc giảm xuống 107°.',
              },
              {
                f: 'H₂O',
                modelId: 'hyb_sp3_h2o',
                lp: '2 cặp e tự do (••••)',
                bp: '2 liên kết σ',
                geom: 'Chữ V (Góc)',
                angle: '104,5°',
                note: '2 thùy cặp e tự do màu vàng trên O đẩy nhau cực mạnh (LP–LP > LP–BP > BP–BP) ép góc còn 104,5°.',
              },
            ].map((item) => (
              <div
                key={item.f}
                className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-col justify-between gap-3"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xl font-bold font-mono text-[#1B263B]">{item.f}</span>
                    <Chip tone="navy" className="font-mono">
                      {item.angle}
                    </Chip>
                  </div>
                  <StaticChem3DCanvas
                    modelId={item.modelId}
                    caption={`${item.f} · ${item.angle}`}
                    rotX={0.22}
                    rotY={0.48}
                    showAxes={false}
                    heightClass="h-[156px]"
                    onOpen3D={(m) => triggerOpen3D(m.id)}
                    testId={`lesson-vsepr-static-3d-${item.modelId}`}
                  />
                  <div className="flex flex-wrap gap-1.5">
                    <Chip tone="neutral" className="font-mono">
                      {item.bp}
                    </Chip>
                    <Chip tone="hint" className="font-mono">
                      {item.lp}
                    </Chip>
                  </div>
                  <div className="text-xs font-bold text-[#1B263B]">Hình học: {item.geom}</div>
                  <p className="text-xs text-slate-600 leading-relaxed">{item.note}</p>
                </div>

                <Button
                  variant="navy"
                  size="sm"
                  data-testid={`lesson-vsepr-3d-${item.modelId}`}
                  onClick={() => triggerOpen3D(item.modelId)}
                  leftIcon={<Box className="w-3.5 h-3.5 shrink-0" />}
                  className="w-full"
                >
                  <span>Mở mô hình 3D</span>
                  <span className="font-mono">
                    {item.f} ({item.angle})
                  </span>
                </Button>
              </div>
            ))}
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-950 flex items-start gap-2">
            <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <span>
              <b>Thứ tự lực đẩy VSEPR:</b> Cặp e tự do – Cặp e tự do (LP–LP) &gt; Cặp e tự do – Cặp e liên kết (LP–BP) &gt; Cặp e liên kết – Cặp e liên kết (BP–BP).
            </span>
          </div>
        </Card>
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
