import React, { useState } from 'react';
import { playSound } from '../../utils/helpers';
import { useIsNarrowViewport } from '../../utils/useIsNarrowViewport';
import {
  AtomBall,
  BondStick,
  ChemArrow,
  ChemSvgLabel,
  ElectronDot,
  HBondLine,
  WaterMolecule2D,
} from '../shared/ChemSvgPrimitives';
import { HinhPentaneSvg, HinhVdwSvg } from '../shared/Grade10TheoryDiagrams';
import { CHEM_INK, LUC, STANDARD_BOND_ANGLES_DEG, computeBentCoords2D } from '../../config/chemVisualPalette';

/**
 * Sơ đồ tương tác 3 bước cho Mục 2 — Tương tác van der Waals (chuẩn Phần 2.1):
 * - Mở ra ở bước 1 ('balanced'), bỏ tự chạy và thanh Tạm dừng/Chậm/Vừa, hình luôn khớp 100% với nút đang chọn.
 * - 3 nút: '1. Phân bố đều', '2. Lệch tạm thời', '3. Hút nhau' (electron trượt mượt trong 0,7s).
 */
export function VanDerWaalsNatureInteractiveSvg({
  soundEnabled = true,
  syncedStage = null,
  onStageChange = null,
}) {
  const [internalStage, setInternalStage] = useState('balanced');
  const normalizedSynced =
    syncedStage === 'balanced' || syncedStage === 'shifted' || syncedStage === 'loop'
      ? syncedStage
      : null;
  const activeStage = normalizedSynced || internalStage;

  const selectStage = (nextStage) => {
    setInternalStage(nextStage);
    if (onStageChange) onStageChange(nextStage);
    playSound('click', soundEnabled);
  };

  const vdwStep = activeStage === 'balanced' ? 0 : activeStage === 'shifted' ? 1 : 2;
  const stepCaptions = [
    'Bước 1: Electron phân bố đều quanh hai hạt nhân — hai nguyên tử chưa có lực hút.',
    'Bước 2: Trong chốc lát electron dồn sang một bên, tạo lưỡng cực tạm thời (δ+ / δ−).',
    'Bước 3: Nguyên tử bên cạnh bị cảm ứng lệch theo, đầu δ− hút đầu δ+ (lực van der Waals nét đứt xanh dương mảnh).',
  ];

  return (
    <div className="space-y-2.5" data-testid="vdw-nature-interactive">
      {/* 3 nút bước cố định chuẩn Phần 2.1 */}
      <div className="flex flex-wrap items-center gap-1.5" data-testid="vdw-mode-toolbar">
        {[
          { id: 'balanced', label: '1. Phân bố đều', testId: 'vdw-nature-state-balanced' },
          { id: 'shifted', label: '2. Lệch tạm thời', testId: 'vdw-nature-state-shifted' },
          { id: 'loop', label: '3. Hút nhau', testId: 'vdw-nature-mode-general' },
        ].map((btn) => {
          const isActive = activeStage === btn.id;
          return (
            <button
              key={btn.id}
              type="button"
              data-testid={btn.testId}
              aria-pressed={isActive}
              onClick={() => selectStage(btn.id)}
              className={`min-h-[38px] px-3 py-1.5 rounded-xl border text-[13px] font-bold cursor-pointer transition ${
                isActive
                  ? 'bg-[#1B263B] text-white border-[#1B263B] shadow-2xs'
                  : 'bg-white text-[#1B263B] border-slate-300 hover:border-[#1B263B]'
              }`}
            >
              {btn.label}
            </button>
          );
        })}
      </div>

      <div className="bg-white rounded-xl border border-[#CBD5E1] p-2.5 flex justify-center">
        <HinhVdwSvg
          step={vdwStep}
          testId="svg-vdw-nature-general"
          className="w-full max-w-[480px] h-auto block select-none"
        />
      </div>

      <div
        data-testid="vdw-step-caption"
        className="bg-white rounded-xl border border-slate-200 px-3 py-2 text-[13.5px] font-medium text-[#475569] leading-relaxed"
      >
        {stepCaptions[vdwStep]}
      </div>
    </div>
  );
}

/**
 * Sơ đồ so sánh bán kính nguyên tử N (2 lớp e, r = 75 pm) vs Cl (3 lớp e, r = 100 pm)
 * giải thích vì sao χ(Cl) = 3,16 > χ(N) = 3,04 nhưng HCl KHÔNG tạo liên kết hydrogen.
 */
export function HclTrapRadiusSvg() {
  const isNarrow = useIsNarrowViewport();
  if (isNarrow) {
    return (
      <svg
        viewBox="0 0 340 294"
        data-testid="svg-hcl-trap-radius"
        className="w-full max-w-[480px] mx-auto h-auto bg-white rounded-xl border border-[#CBD5E1]"
        fontFamily="Inter, system-ui, sans-serif"
      >
        <ChemSvgLabel x={170} y={22} size={14} weight={800} fill={CHEM_INK.xanh}>
          N (2 lớp e · r = 75 pm) — δ⁻ tập trung
        </ChemSvgLabel>
        <circle cx="96" cy="74" r="24" fill="#DBEAFE" fillOpacity="0.65" stroke={CHEM_INK.xanh} strokeWidth="2" />
        <AtomBall x={96} y={74} r={16} element="N" label="N" fontSize={14} />
        <HBondLine x1={124} y1={74} x2={208} y2={74} />
        <AtomBall x={228} y={74} r={14} element="H" label="H" fontSize={14} />
        <ChemSvgLabel x={228} y={50} size={14} weight={800} fill={CHEM_INK.xanh}>δ⁺</ChemSvgLabel>
        <ChemSvgLabel x={170} y={122} size={14} weight={700} fill={CHEM_INK.la}>
          ✓ NH₃ (−33,4 °C): Tạo liên kết hydrogen
        </ChemSvgLabel>

        <line x1="16" y1="142" x2="324" y2="142" stroke="#E2E8F0" strokeWidth="1.5" strokeDasharray="4 3" />

        <ChemSvgLabel x={170} y={168} size={14} weight={800}>
          Cl (3 lớp e · r = 100 pm) — vỏ rộng, δ⁻ loãng
        </ChemSvgLabel>
        <circle cx="96" cy="222" r="34" fill="#ECFDF5" stroke="#2B9348" strokeWidth="1.8" strokeDasharray="5 3" />
        <AtomBall x={96} y={222} r={18} element="Cl" label="Cl" fontSize={14} />
        <line x1="134" y1="222" x2="206" y2="222" stroke="#CBD5E1" strokeWidth="2.8" strokeDasharray="4 4" />
        <ChemSvgLabel x={170} y={227} size={16} weight={800} fill="#B91C1C">✕</ChemSvgLabel>
        <AtomBall x={228} y={222} r={14} element="H" label="H" fontSize={14} />
        <ChemSvgLabel x={228} y={198} size={14} weight={800} fill={CHEM_INK.xanh}>δ⁺</ChemSvgLabel>
        <ChemSvgLabel x={170} y={278} size={14} weight={700} fill="#B91C1C">
          ✕ HCl (−85 °C): KHÔNG tạo liên kết hydrogen
        </ChemSvgLabel>
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 460 156"
      data-testid="svg-hcl-trap-radius"
      className="w-full max-w-[480px] mx-auto h-auto bg-white rounded-xl border border-[#CBD5E1]"
      fontFamily="Inter, system-ui, sans-serif"
    >
      <circle cx="76" cy="70" r="24" fill="#DBEAFE" fillOpacity="0.6" stroke={CHEM_INK.xanh} strokeWidth="2" />
      <AtomBall x={76} y={70} r={16} element="N" label="N" fontSize={14} />
      <ChemSvgLabel x={112} y={24} size={13} weight={800} fill={CHEM_INK.xanh}>
        N (2 lớp e · r = 75 pm)
      </ChemSvgLabel>
      <ChemSvgLabel x={82} y={114} size={13} weight={700} fill="#C5281C">
        δ⁻ tập trung
      </ChemSvgLabel>

      <HBondLine x1={104} y1={70} x2={152} y2={70} />
      <AtomBall x={170} y={70} r={13} element="H" label="H" fontSize={13} />
      <ChemSvgLabel x={170} y={48} size={13} weight={800} fill={CHEM_INK.xanh}>δ⁺</ChemSvgLabel>
      <ChemSvgLabel x={114} y={142} size={13} weight={700} fill={CHEM_INK.la}>
        ✓ NH₃ (−33,4 °C): Có LK H
      </ChemSvgLabel>

      <line x1="226" y1="14" x2="226" y2="144" stroke="#E2E8F0" strokeWidth="1.5" strokeDasharray="4 3" />

      <circle cx="296" cy="70" r="34" fill="#ECFDF5" stroke="#2B9348" strokeWidth="1.8" strokeDasharray="5 3" />
      <AtomBall x={296} y={70} r={18} element="Cl" label="Cl" fontSize={14} />
      <ChemSvgLabel x={346} y={24} size={13} weight={800}>
        Cl (3 lớp e · r = 100 pm)
      </ChemSvgLabel>
      <ChemSvgLabel x={298} y={118} size={13} weight={600} fill={CHEM_INK.phu}>
        vỏ rộng → δ⁻ trải rộng
      </ChemSvgLabel>

      <line x1="334" y1="70" x2="386" y2="70" stroke="#CBD5E1" strokeWidth="2.8" strokeDasharray="3 4" />
      <ChemSvgLabel x={360} y={75} size={16} weight={800} fill="#B91C1C">✕</ChemSvgLabel>
      <AtomBall x={404} y={70} r={13} element="H" label="H" fontSize={13} />
      <ChemSvgLabel x={404} y={48} size={13} weight={800} fill={CHEM_INK.xanh}>δ⁺</ChemSvgLabel>
      <ChemSvgLabel x={344} y={142} size={13} weight={700} fill="#B91C1C">
        ✕ HCl (−85 °C): KHÔNG có LK H
      </ChemSvgLabel>
    </svg>
  );
}

/**
 * Giữ lại export WaterTetrahedralSvg để tương thích import nếu có test/module cũ gọi,
 * nhưng tab Lý thuyết Hydrogen đã chuyển hẳn sang khung 3D xoay được (InlineChem3DCanvas).
 */
export function WaterTetrahedralSvg() {
  const cx = 170;
  const cy = 128;
  const centerH = computeBentCoords2D(cx, cy, 42, STANDARD_BOND_ANGLES_DEG.H2O, -90);
  const topLeftO = [64, 54];
  const topRightO = [276, 54];
  const botLeftO = [68, 206];
  const botRightO = [272, 206];
  const botLeftH = computeBentCoords2D(botLeftO[0], botLeftO[1], 28, STANDARD_BOND_ANGLES_DEG.H2O, -36 - 52.25);
  const botRightH = computeBentCoords2D(botRightO[0], botRightO[1], 28, STANDARD_BOND_ANGLES_DEG.H2O, -144 + 52.25);

  return (
    <svg
      viewBox="0 0 340 272"
      data-testid="svg-h2o-tetrahedral"
      className="w-full max-w-[440px] mx-auto h-auto bg-white rounded-xl border border-[#CBD5E1]"
      role="img"
      aria-label="Một phân tử nước tạo 4 liên kết hydrogen với 4 phân tử nước xung quanh, mỗi góc H-O-H bằng 104,5 độ"
      fontFamily="Inter, system-ui, sans-serif"
    >
      <HBondLine x1={centerH[0][0] - 10} y1={centerH[0][1] - 8} x2={topLeftO[0] + 14} y2={topLeftO[1] + 10} />
      <HBondLine x1={centerH[1][0] + 10} y1={centerH[1][1] - 8} x2={topRightO[0] - 14} y2={topRightO[1] + 10} />
      <HBondLine x1={botLeftH[1][0] + 10} y1={botLeftH[1][1] - 7} x2={cx - 16} y2={cy + 12} />
      <HBondLine x1={botRightH[0][0] - 10} y1={botRightH[0][1] - 7} x2={cx + 16} y2={cy + 12} />

      <WaterMolecule2D x={topLeftO[0]} y={topLeftO[1]} rotateDeg={185} bondLen={28} oxygenR={14} hydrogenR={9} showLonePairs={false} />
      <WaterMolecule2D x={topRightO[0]} y={topRightO[1]} rotateDeg={-5} bondLen={28} oxygenR={14} hydrogenR={9} showLonePairs={false} />
      <WaterMolecule2D x={botLeftO[0]} y={botLeftO[1]} rotateDeg={-36 - 52.25} bondLen={28} oxygenR={14} hydrogenR={9} showLonePairs={false} />
      <WaterMolecule2D x={botRightO[0]} y={botRightO[1]} rotateDeg={-144 + 52.25} bondLen={28} oxygenR={14} hydrogenR={9} showLonePairs={false} />

      <WaterMolecule2D x={cx} y={cy} rotateDeg={-90} bondLen={42} oxygenR={19} hydrogenR={12.5} showLonePairs={false} />

      <ChemSvgLabel x={cx} y={76} size={14} weight={700} fill={LUC.hb.mau}>
        104,5°
      </ChemSvgLabel>
      <ChemSvgLabel x={cx} y={260} size={14} weight={600} fill={CHEM_INK.phu}>
        1 H₂O nối 4 phân tử nước · góc H–O–H = 104,5°
      </ChemSvgLabel>
    </svg>
  );
}

/**
 * CTCT SVG minh họa 3 ví dụ Liên phân tử vs Nội phân tử (dùng chuẩn hinhDimer, hinhGlycol, hinhDNA từ hinh-mau-2.js):
 * - 'dimer': Dimer CH₃COOH vòng 8 cạnh qua 2 cầu liên kết hydrogen đỏ đứt nét
 * - 'glycol': Ethylene glycol HO–CH₂–CH₂–OH tạo cầu nội phân tử
 * - 'dna': Cặp A=T (2 LK hydrogen) và G≡C (3 LK hydrogen)
 */
export function StructureExampleSvg({ kind }) {
  if (kind === 'dimer') {
    const renderHalf = (flip) => {
      const P = (x, y) => (flip ? [360 - x, 176 - y] : [x, y]);
      const c = P(96, 88);
      const m = P(44, 88);
      const o1 = P(124, 40);
      const o2 = P(124, 136);
      const h = P(160, 136);
      const n = flip ? -1 : 1;
      return (
        <g key={flip ? 'r' : 'l'}>
          <BondStick x1={m[0]} y1={m[1]} x2={c[0]} y2={c[1]} />
          <BondStick x1={c[0] - 4 * n} y1={c[1] - 2} x2={o1[0] - 4 * n} y2={o1[1] - 2} width={5} />
          <BondStick x1={c[0] + 5 * n} y1={c[1] + 3} x2={o1[0] + 5 * n} y2={o1[1] + 3} width={5} />
          <BondStick x1={c[0]} y1={c[1]} x2={o2[0]} y2={o2[1]} />
          <BondStick x1={o2[0]} y1={o2[1]} x2={h[0]} y2={h[1]} />
          <AtomBall x={m[0]} y={m[1]} r={23} element="C" label="CH₃" fontSize={13.5} />
          <AtomBall x={c[0]} y={c[1]} r={18} element="C" />
          <AtomBall x={o1[0]} y={o1[1]} r={18} element="O" />
          <AtomBall x={o2[0]} y={o2[1]} r={18} element="O" />
          <AtomBall x={h[0]} y={h[1]} r={13} element="H" />
        </g>
      );
    };
    return (
      <svg
        viewBox="0 0 360 206"
        data-testid="svg-ch3cooh-dimer"
        role="img"
        aria-label="Hai phân tử acetic acid nối nhau bằng hai liên kết hydrogen"
        className="w-full max-w-[480px] mx-auto h-auto bg-white rounded-xl border border-[#CBD5E1]"
        fontFamily="Inter, system-ui, sans-serif"
      >
        <HBondLine x1={178} y1={136} x2={214} y2={136} />
        <HBondLine x1={182} y1={40} x2={146} y2={40} />
        {renderHalf(false)}
        {renderHalf(true)}
        <text x={180} y={93} textAnchor="middle" fontSize={15} fontWeight={700} fill={LUC.hb.mau}>
          Vòng 8 cạnh
        </text>
        <text x={180} y={198} textAnchor="middle" fontSize={14} fontWeight={500} fill={CHEM_INK.phu}>
          Hai phân tử CH₃COOH, hai liên kết hydrogen
        </text>
      </svg>
    );
  }

  if (kind === 'glycol') {
    return (
      <svg
        viewBox="0 0 340 200"
        data-testid="svg-glycol-intramol"
        role="img"
        aria-label="Ethylene glycol có liên kết hydrogen trong cùng một phân tử"
        className="w-full max-w-[480px] mx-auto h-auto bg-white rounded-xl border border-[#CBD5E1]"
        fontFamily="Inter, system-ui, sans-serif"
      >
        <BondStick x1={120} y1={46} x2={218} y2={46} />
        <BondStick x1={120} y1={46} x2={92} y2={106} />
        <BondStick x1={218} y1={46} x2={246} y2={106} />
        <BondStick x1={92} y1={106} x2={58} y2={128} />
        <BondStick x1={246} y1={106} x2={204} y2={118} />
        <HBondLine x1={116} y1={110} x2={186} y2={117} />
        <AtomBall x={120} y={46} r={25} element="C" label="CH₂" fontSize={13.5} />
        <AtomBall x={218} y={46} r={25} element="C" label="CH₂" fontSize={13.5} />
        <AtomBall x={92} y={106} r={20} element="O" />
        <AtomBall x={246} y={106} r={20} element="O" />
        <AtomBall x={58} y={128} r={13} element="H" />
        <AtomBall x={202} y={118} r={13} element="H" />
        <text x={170} y={166} textAnchor="middle" fontSize={15} fontWeight={700} fill={LUC.hb.mau}>
          Liên kết hydrogen nội phân tử
        </text>
        <text x={170} y={190} textAnchor="middle" fontSize={14} fontWeight={500} fill={CHEM_INK.phu}>
          H của nhóm OH này hút O của nhóm OH kia
        </text>
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 340 200"
      data-testid="svg-dna-pairs"
      role="img"
      aria-label="A và T có 2 liên kết hydrogen, G và C có 3"
      className="w-full max-w-[480px] mx-auto h-auto bg-white rounded-xl border border-[#CBD5E1]"
      fontFamily="Inter, system-ui, sans-serif"
    >
      <path d="M36 10V160" stroke="#475569" strokeWidth="9" strokeLinecap="round" />
      <path d="M304 10V160" stroke="#475569" strokeWidth="9" strokeLinecap="round" />
      {[
        [46, 'A', 'T', 2, '#1D4ED8', '#B45309'],
        [120, 'G', 'C', 3, '#047857', '#A21C5B'],
      ].map(([y, a, b, n, m1, m2]) => (
        <g key={`${a}-${b}`}>
          <path d={`M36 ${y}H70M270 ${y}H304`} stroke="#475569" strokeWidth="4" />
          <rect x={70} y={y - 24} width={64} height={48} rx={12} fill={m1} />
          <text x={102} y={y + 8} textAnchor="middle" fontSize={22} fontWeight={800} fill="#FFFFFF">
            {a}
          </text>
          <rect x={206} y={y - 24} width={64} height={48} rx={12} fill={m2} />
          <text x={238} y={y + 8} textAnchor="middle" fontSize={22} fontWeight={800} fill="#FFFFFF">
            {b}
          </text>
          {Array.from({ length: n }, (_, i) => (
            <HBondLine
              key={i}
              x1={144}
              y1={y + (i - (n - 1) / 2) * 15}
              x2={198}
              y2={y + (i - (n - 1) / 2) * 15}
            />
          ))}
        </g>
      ))}
      <text x={170} y={190} textAnchor="middle" fontSize={13.5} fontWeight={500} fill={CHEM_INK.phu}>
        A nối T bằng 2, G nối C bằng 3 liên kết hydrogen
      </text>
    </svg>
  );
}

const ETHANOL_PAIR_SPEC = {
  best: {
    acceptor: 'alcohol',
    donor: 'water',
    badge: '✓ Bền nhất: O(ethanol, δ⁻ lớn nhất) ··· H(nước, δ⁺ lớn nhất)',
    pillCls: 'bg-emerald-50 border-emerald-300 text-emerald-800',
    accDelta: 'δ⁻ lớn nhất (O ethanol)',
    donDelta: 'δ⁺ lớn nhất (H nước)',
    noteUnder: null,
  },
  ww: {
    acceptor: 'water',
    donor: 'water',
    badge: '• Bền nhì: O(nước) ··· H(nước) (mạng 4 LK H → 100 °C)',
    pillCls: 'bg-sky-50 border-sky-300 text-sky-900',
    accDelta: 'δ⁻ vừa (O nước)',
    donDelta: 'δ⁺ lớn (H nước)',
    noteUnder: null,
  },
  cc: {
    acceptor: 'alcohol',
    donor: 'alcohol',
    badge: '• Trung bình yếu: O(ethanol) ··· H(ethanol) (cản trở –C₂H₅)',
    pillCls: 'bg-amber-50 border-amber-300 text-amber-900',
    accDelta: 'δ⁻ lớn (O ethanol)',
    donDelta: 'δ⁺ nhỏ (H ethanol)',
    noteUnder: 'cản trở không gian gốc –C₂H₅',
  },
  weakest: {
    acceptor: 'water',
    donor: 'alcohol',
    badge: '✕ Kém bền nhất: O(nước, δ⁻ vừa) ··· H(ethanol, δ⁺ nhỏ nhất)',
    pillCls: 'bg-rose-50 border-rose-300 text-rose-800',
    accDelta: 'δ⁻ vừa (O nước)',
    donDelta: 'δ⁺ nhỏ nhất (H ethanol)',
    noteUnder: 'lực hút tĩnh điện yếu nhất',
  },
};

/**
 * CTCT SVG cho từng kiểu trong 4 kiểu liên kết hydrogen của dung dịch C₂H₅OH / H₂O.
 * Dùng bộ vẽ chung (AtomBall, BondStick, HBondLine đỏ nét đứt LUC.hb, ChemArrow).
 */
export function EthanolWaterPairSvg({ pairId }) {
  const spec = ETHANOL_PAIR_SPEC[pairId] || ETHANOL_PAIR_SPEC.best;
  const acceptorIsAlc = spec.acceptor === 'alcohol';
  const donorIsAlc = spec.donor === 'alcohol';

  return (
    <div className="space-y-2">
      <div className="flex justify-center">
        <span
          data-testid={`pill-c2h5oh-pair-${pairId}`}
          className={`inline-flex items-center rounded-full border px-3.5 py-1 text-xs sm:text-sm font-bold text-center ${spec.pillCls}`}
        >
          {spec.badge}
        </span>
      </div>
      <svg
        viewBox="0 0 500 132"
        data-testid={`svg-c2h5oh-pair-${pairId}`}
        className="w-full max-w-[480px] mx-auto h-auto bg-white rounded-xl border border-[#CBD5E1]"
        fontFamily="Inter, system-ui, sans-serif"
      >
        {acceptorIsAlc ? (
          <g>
            <rect x="10" y="48" width="64" height="28" rx="8" fill="#FFFBEB" stroke="#B45309" strokeWidth="1.5" />
            <text x="42" y="67" textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#92400E">C₂H₅–</text>
            <ChemArrow x1={76} y1={62} x2={120} y2={62} color="#B45309" />
            <text x="98" y="49" textAnchor="middle" fontSize="13" fontWeight="700" fill="#92400E">đẩy e</text>
            <BondStick x1={140} y1={78} x2={140} y2={106} width={4} />
            <AtomBall x={140} y={114} r={12} element="H" label="H" fontSize={13} />
          </g>
        ) : (
          <g>
            <BondStick x1={92} y1={38} x2={126} y2={56} width={4} />
            <BondStick x1={92} y1={88} x2={126} y2={68} width={4} />
            <AtomBall x={82} y={34} r={12} element="H" label="H" fontSize={13} />
            <AtomBall x={82} y={92} r={12} element="H" label="H" fontSize={13} />
          </g>
        )}

        <AtomBall x={140} y={62} r={17} element="O" label="O" fontSize={14} />
        <ElectronDot x={163} y={56} r={3} fill={CHEM_INK.e} />
        <ElectronDot x={163} y={68} r={3} fill={CHEM_INK.e} />
        <text x="140" y="28" textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#C5281C">
          {spec.accDelta}
        </text>

        <HBondLine x1={172} y1={62} x2={286} y2={62} />
        {spec.noteUnder && (
          <text x="229" y="96" textAnchor="middle" fontSize="13" fontWeight="700" fill="#92400E">
            {spec.noteUnder}
          </text>
        )}

        <AtomBall x={304} y={62} r={13} element="H" label="H" fontSize={13} />
        <text x="304" y="28" textAnchor="middle" fontSize="13.5" fontWeight="700" fill={CHEM_INK.xanh}>
          {spec.donDelta}
        </text>

        <BondStick x1={317} y1={62} x2={352} y2={62} width={4.5} />
        <AtomBall x={368} y={62} r={17} element="O" label="O" fontSize={14} />

        {donorIsAlc ? (
          <g>
            <ChemArrow x1={426} y1={62} x2={388} y2={62} color="#B45309" />
            <text x="408" y="49" textAnchor="middle" fontSize="13" fontWeight="700" fill="#92400E">đẩy e</text>
            <rect x="428" y="48" width="64" height="28" rx="8" fill="#FFFBEB" stroke="#B45309" strokeWidth="1.5" />
            <text x="460" y="67" textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#92400E">–C₂H₅</text>
          </g>
        ) : (
          <g>
            <BondStick x1={382} y1={68} x2={418} y2={92} width={4} />
            <AtomBall x={428} y={96} r={12} element="H" label="H" fontSize={13} />
          </g>
        )}
      </svg>
    </div>
  );
}

export function PentaneVsNeopentaneSvg() {
  return (
    <div className="bg-white rounded-xl border border-[#CBD5E1] p-2">
      <HinhPentaneSvg testId="svg-pentane-neopentane" pentaneBp="36,1 °C" neopentaneBp="9,5 °C" />
    </div>
  );
}

/**
 * CTCT SVG cho 2 bẫy nâng cao tương tác van der Waals (74e & 58e):
 * - Bẫy 1: CCl₄ (74e, KHÔNG phân cực, 76,7 °C) > CHCl₃ (58e, Phân cực, 61,2 °C)
 * - Bẫy 2: CH₃F (18e, Phân cực, −78,3 °C) > C₂H₆ (18e, KHÔNG phân cực, −89,0 °C)
 */
export function VanDerWaalsTrapsSvg() {
  return (
    <svg
      viewBox="0 0 500 176"
      data-testid="svg-vdw-traps"
      className="w-full max-w-[480px] mx-auto h-auto bg-white rounded-xl border border-[#CBD5E1]"
      fontFamily="Inter, system-ui, sans-serif"
    >
      {/* Bẫy 1 */}
      <rect x="8" y="8" width="236" height="160" rx="10" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
      <text x="126" y="30" textAnchor="middle" fontSize="13.5" fontWeight="700" fill={CHEM_INK.navy}>
        Bẫy 1: CCl₄ (74e) &gt; CHCl₃ (58e)
      </text>

      <rect x="18" y="44" width="96" height="48" rx="22" fill="#EAF0F8" stroke={LUC.vdw.mau} strokeWidth="2" />
      <text x="66" y="65" textAnchor="middle" fontSize="15" fontWeight="800" fill={CHEM_INK.navy}>CCl₄</text>
      <text x="66" y="83" textAnchor="middle" fontSize="13" fontWeight="600" fill={CHEM_INK.phu}>74e · M=154</text>
      <text x="66" y="114" textAnchor="middle" fontSize="13" fontWeight="600" fill={CHEM_INK.phu}>Không cực</text>
      <text x="66" y="142" textAnchor="middle" fontSize="14.5" fontWeight="800" fill={CHEM_INK.cam}>76,7 °C</text>

      <text x="128" y="74" textAnchor="middle" fontSize="18" fontWeight="800" fill={CHEM_INK.navy}>&gt;</text>

      <rect x="142" y="48" width="92" height="44" rx="20" fill="#EFF6FF" stroke={CHEM_INK.xanh} strokeWidth="1.8" />
      <text x="188" y="67" textAnchor="middle" fontSize="14.5" fontWeight="800" fill={CHEM_INK.xanh}>CHCl₃</text>
      <text x="188" y="84" textAnchor="middle" fontSize="13" fontWeight="600" fill={CHEM_INK.phu}>58e</text>
      <text x="188" y="114" textAnchor="middle" fontSize="13" fontWeight="600" fill={CHEM_INK.xanh}>Phân cực</text>
      <text x="188" y="142" textAnchor="middle" fontSize="14.5" fontWeight="700" fill={CHEM_INK.phu}>61,2 °C</text>

      {/* Bẫy 2 */}
      <rect x="256" y="8" width="236" height="160" rx="10" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
      <text x="374" y="30" textAnchor="middle" fontSize="13.5" fontWeight="700" fill={CHEM_INK.navy}>
        Bẫy 2 (18e): CH₃F &gt; C₂H₆
      </text>

      <rect x="266" y="46" width="94" height="46" rx="20" fill="#FEF2F2" stroke="#C5281C" strokeWidth="1.8" />
      <text x="313" y="67" textAnchor="middle" fontSize="14.5" fontWeight="800" fill={CHEM_INK.navy}>CH₃–F</text>
      <text x="313" y="84" textAnchor="middle" fontSize="13" fontWeight="700" fill={CHEM_INK.xanh}>δ+ / δ−</text>
      <text x="313" y="114" textAnchor="middle" fontSize="13" fontWeight="700" fill="#C5281C">Phân cực</text>
      <text x="313" y="142" textAnchor="middle" fontSize="14.5" fontWeight="800" fill={CHEM_INK.cam}>−78,3 °C</text>

      <text x="374" y="74" textAnchor="middle" fontSize="18" fontWeight="800" fill={CHEM_INK.navy}>&gt;</text>

      <rect x="388" y="46" width="94" height="46" rx="20" fill="#F1F5F9" stroke="#64748B" strokeWidth="1.8" />
      <text x="435" y="67" textAnchor="middle" fontSize="14.5" fontWeight="800" fill={CHEM_INK.navy}>C₂H₆</text>
      <text x="435" y="84" textAnchor="middle" fontSize="13" fontWeight="600" fill={CHEM_INK.phu}>18e</text>
      <text x="435" y="114" textAnchor="middle" fontSize="13" fontWeight="600" fill={CHEM_INK.phu}>Không cực</text>
      <text x="435" y="142" textAnchor="middle" fontSize="14.5" fontWeight="700" fill={CHEM_INK.phu}>−89,0 °C</text>
    </svg>
  );
}
