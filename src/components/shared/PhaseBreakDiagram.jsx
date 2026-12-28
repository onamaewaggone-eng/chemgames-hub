import React from 'react';
import { Flame } from '../Icons';
import {
  CHEM_INK,
  ION_RADII_PM,
  STANDARD_BOND_ANGLES_DEG,
  computeBentCoords2D,
} from '../../config/chemVisualPalette';
import {
  AtomBall,
  BondStick,
  ChemSvgLabel,
  HBondLine,
  VdwLine,
  WaterMolecule2D,
} from './ChemSvgPrimitives';
import { useIsNarrowViewport } from '../../utils/useIsNarrowViewport';

export const PHASE_BREAK_KEYS = ['MgO', 'MgF₂', 'NaCl', 'H₂O', 'CH₄'];

// Tỉ lệ bán kính ion thống nhất (px/pm) từ ION_RADII_PM: Mg²⁺(72) < Na⁺(102) < F⁻(133) < O²⁻(140) < Cl⁻(181)
const ION_PX_PER_PM = 0.185;
const ionR = (key) => Math.round((ION_RADII_PM[key] || 100) * ION_PX_PER_PM * 10) / 10;

const PHASE_BREAK_META = {
  MgO: {
    formula: 'MgO',
    kind: 'ionic',
    title: 'MgO — Mạng tinh thể Ion (t°nc = 2852 °C · t°s = 3600 °C)',
    forceLabel: 'Liên kết Ion (|q₁·q₂| = |+2 × −2| = 4)',
    breakNote: 'Nóng chảy/sôi CẮT TRỰC TIẾP liên kết ion rất bền giữa Mg²⁺ (r = 72 pm) và O²⁻ (r = 140 pm); tích điện tích = 4 và bán kính nhỏ nhất nên độ dày nét nối lực hút lớn nhất.',
    arrowWidth: 5.5,
    cat: { sym: 'Mg²⁺', el: 'Mg', r: ionR('Mg2+'), rPm: '72 pm' },
    an: { sym: 'O²⁻', el: 'O', r: ionR('O2-'), rPm: '140 pm' },
    stoich: '1:1',
  },
  'MgF₂': {
    formula: 'MgF₂',
    kind: 'ionic',
    title: 'MgF₂ — Mạng tinh thể Ion 1 : 2 (t°nc = 1263 °C · t°s = 2260 °C)',
    forceLabel: 'Liên kết Ion (|q₁·q₂| = |+2 × −1| = 2)',
    breakNote: 'Nóng chảy/sôi CẮT TRỰC TIẾP liên kết ion giữa Mg²⁺ (72 pm) và 2 ion F⁻ (133 pm); tích điện tích = 2 (bằng nửa MgO) nên độ dày nét nối lực hút trung bình.',
    arrowWidth: 3.4,
    cat: { sym: 'Mg²⁺', el: 'Mg', r: ionR('Mg2+'), rPm: '72 pm' },
    an: { sym: 'F⁻', el: 'F', r: ionR('F-'), rPm: '133 pm' },
    stoich: '1:2',
  },
  NaCl: {
    formula: 'NaCl',
    kind: 'ionic',
    title: 'NaCl — Mạng tinh thể Ion 1 : 1 (t°nc = 801 °C · t°s = 1465 °C)',
    forceLabel: 'Liên kết Ion (|q₁·q₂| = |+1 × −1| = 1)',
    breakNote: 'Nóng chảy/sôi CẮT TRỰC TIẾP liên kết ion giữa Na⁺ (102 pm) và Cl⁻ (181 pm); bán kính lớn & tích điện tích = 1 khiến độ dày nét nối lực hút nhỏ hơn MgF₂ và MgO.',
    arrowWidth: 1.9,
    cat: { sym: 'Na⁺', el: 'Na', r: ionR('Na+'), rPm: '102 pm' },
    an: { sym: 'Cl⁻', el: 'Cl', r: ionR('Cl-'), rPm: '181 pm' },
    stoich: '1:1',
  },
  'H₂O': {
    formula: 'H₂O',
    kind: 'hbond',
    title: 'H₂O — Tinh thể phân tử / Chất lỏng (t°nc = 0 °C · t°s = 100 °C)',
    forceLabel: 'Cắt LK Hydrogen (···) · Bảo toàn LK CHT (O–H)',
    breakNote: 'Phân tử H₂O vẫn nguyên vẹn — nóng chảy (0 °C) đứt một phần, sôi (100 °C) đứt hoàn toàn nét đứt đỏ Liên kết Hydrogen. Không phá liên kết O–H bền bên trong.',
  },
  'CH₄': {
    formula: 'CH₄',
    kind: 'vdw',
    title: 'CH₄ — Tinh thể phân tử không phân cực (t°nc = −182 °C · t°s = −162 °C)',
    forceLabel: 'Cắt Tương tác van der Waals (~~~) · Bảo toàn LK CHT (C–H)',
    breakNote: 'Phân tử CH₄ giữ nguyên cấu tạo tứ diện khi nóng chảy/sôi! Chỉ cần năng lượng rất nhỏ để cắt lực van der Waals (~~~) gây ra bởi lưỡng cực tạm thời (δ⁺/δ⁻) giữa các phân tử không phân cực.',
  },
};

function ScissorCutBadge({
  x,
  y,
  label = '✂ Đứt khi nóng chảy/sôi',
  placement = 'above',
  offsetY = -44,
  width = 174,
  fontSize = 13,
}) {
  const rectY = placement === 'below' ? y + Math.abs(offsetY) : y + offsetY;
  const textY = rectY + 17;
  const lineY1 = placement === 'below' ? y - 20 : Math.min(y - 22, rectY + 24);
  const lineY2 = placement === 'below' ? rectY : y + 22;

  return (
    <g>
      <line
        x1={x}
        y1={lineY1}
        x2={x}
        y2={lineY2}
        stroke={CHEM_INK.cam}
        strokeWidth="2.6"
        strokeDasharray="4 3"
      />
      <rect
        x={x - width / 2}
        y={rectY}
        width={width}
        height={24}
        rx={12}
        fill="#FFF7ED"
        stroke={CHEM_INK.cam}
        strokeWidth="1.5"
      />
      <text
        x={x}
        y={textY}
        textAnchor="middle"
        fontSize={fontSize}
        fontWeight="800"
        fill={CHEM_INK.cam}
      >
        {label}
      </text>
    </g>
  );
}

/**
 * Vẽ 1 ion chuẩn tỉ lệ: nếu vòng quá nhỏ (< 17 px, như Mg²⁺ 72 pm = 13,3 px) thì KHÔNG nhét chữ vào trong
 * mà đặt nhãn ra cạnh ngoài kèm vạch dẫn ngắn, tránh tràn chữ khỏi vòng tròn.
 */
function IonNode({ x, y, ion, side = 'top', faint = false }) {
  const fitsInside = ion.r >= 17;
  const labelX = side === 'left' ? x - ion.r - 10 : side === 'right' ? x + ion.r + 10 : x;
  const labelY = side === 'top' ? y - ion.r - 10 : side === 'bottom' ? y + ion.r + 18 : y + 5;
  const anchor = side === 'left' ? 'end' : side === 'right' ? 'start' : 'middle';

  return (
    <g opacity={faint ? 0.55 : 1} data-ion-sym={ion.sym} data-ion-r={ion.r}>
      <AtomBall
        x={x}
        y={y}
        r={ion.r}
        element={ion.el}
        label={fitsInside ? ion.sym : ''}
        fontSize={ion.r >= 24 ? 14.5 : 13.5}
      />
      {!fitsInside && (
        <ChemSvgLabel x={labelX} y={labelY} anchor={anchor} size={14} weight={800}>
          {ion.sym}
        </ChemSvgLabel>
      )}
    </g>
  );
}

function IonicBreakSvg({ meta, isNarrow }) {
  const { cat, an, arrowWidth, stoich, formula } = meta;

  if (stoich === '1:2') {
    if (isNarrow) {
      const lx = 64;
      const cx = 170;
      const rx = 276;
      const cy = 122;
      return (
        <svg
          viewBox="0 0 340 248"
          data-testid="phase-break-svg-MgF2"
          className="w-full h-auto bg-slate-50 rounded-2xl border border-slate-200"
          fontFamily="Inter, system-ui, sans-serif"
        >
          <line x1={lx + an.r + 4} y1={cy} x2={cx - cat.r - 4} y2={cy} stroke="#7C5CE0" strokeWidth={arrowWidth} />
          <line x1={cx + cat.r + 4} y1={cy} x2={rx - an.r - 4} y2={cy} stroke="#7C5CE0" strokeWidth={arrowWidth} />
          <IonNode x={lx} y={cy} ion={an} />
          <IonNode x={cx} y={cy} ion={cat} side="top" />
          <IonNode x={rx} y={cy} ion={an} />
          <ScissorCutBadge x={(lx + cx) / 2} y={cy} label="✂ Cắt LK ion" offsetY={-68} width={118} fontSize={14} />
          <ScissorCutBadge x={(cx + rx) / 2} y={cy} label="✂ Cắt LK ion" placement="below" offsetY={32} width={118} fontSize={14} />
          <ChemSvgLabel x={85} y={224} size={14} weight={700} fill={CHEM_INK.phu}>
            {cat.sym}: r = {cat.rPm}
          </ChemSvgLabel>
          <ChemSvgLabel x={255} y={224} size={14} weight={700} fill={CHEM_INK.phu}>
            {an.sym}: r = {an.rPm}
          </ChemSvgLabel>
        </svg>
      );
    }

    const leftX = 112;
    const centerX = 275;
    const rightX = 438;
    const cy = 118;
    return (
      <svg
        viewBox="0 0 550 236"
        data-testid="phase-break-svg-MgF2"
        className="w-full max-w-[560px] mx-auto h-auto bg-slate-50 rounded-2xl border border-slate-200"
        fontFamily="Inter, system-ui, sans-serif"
      >
        <line x1={leftX + an.r + 6} y1={cy} x2={centerX - cat.r - 6} y2={cy} stroke="#7C5CE0" strokeWidth={arrowWidth} />
        <line x1={centerX + cat.r + 6} y1={cy} x2={rightX - an.r - 6} y2={cy} stroke="#7C5CE0" strokeWidth={arrowWidth} />
        <line x1={centerX} y1={cy + cat.r + 6} x2={centerX} y2={cy + 62} stroke="#7C5CE0" strokeWidth={arrowWidth * 0.75} strokeDasharray="3 3" opacity="0.7" />

        {/* Hàng gợi ý mạng tinh thể bên dưới */}
        <AtomBall x={leftX} y={cy + 78} r={cat.r * 0.8} element={cat.el} label="" />
        <AtomBall x={centerX} y={cy + 78} r={an.r * 0.75} element={an.el} label="" />
        <AtomBall x={rightX} y={cy + 78} r={cat.r * 0.8} element={cat.el} label="" />

        <IonNode x={leftX} y={cy} ion={an} />
        <ChemSvgLabel x={leftX} y={cy + an.r + 20} size={13} weight={700} fill={CHEM_INK.phu}>
          r = {an.rPm}
        </ChemSvgLabel>

        <IonNode x={centerX} y={cy} ion={cat} side="top" />
        <ChemSvgLabel x={centerX} y={cy - cat.r - 28} size={13} weight={700} fill={CHEM_INK.phu}>
          r = {cat.rPm}
        </ChemSvgLabel>

        <IonNode x={rightX} y={cy} ion={an} />
        <ChemSvgLabel x={rightX} y={cy + an.r + 20} size={13} weight={700} fill={CHEM_INK.phu}>
          r = {an.rPm}
        </ChemSvgLabel>

        <ScissorCutBadge x={(leftX + centerX) / 2 - 4} y={cy} offsetY={-74} width={174} fontSize={13} />
        <ScissorCutBadge x={(centerX + rightX) / 2 + 4} y={cy} label="✂ Cắt LK ion" placement="below" offsetY={26} width={120} fontSize={13} />
      </svg>
    );
  }

  // Lưới 2x2 chuẩn 1:1 cho MgO (qProd=4) & NaCl (qProd=1)
  if (isNarrow) {
    const col1 = 102;
    const col2 = 238;
    const row1 = 94;
    const row2 = 186;
    return (
      <svg
        viewBox="0 0 340 272"
        data-testid={`phase-break-svg-${formula}`}
        className="w-full h-auto bg-slate-50 rounded-2xl border border-slate-200"
        fontFamily="Inter, system-ui, sans-serif"
      >
        <line x1={col1 + cat.r + 4} y1={row1} x2={col2 - an.r - 4} y2={row1} stroke="#7C5CE0" strokeWidth={arrowWidth} />
        <line x1={col1 + an.r + 4} y1={row2} x2={col2 - cat.r - 4} y2={row2} stroke="#7C5CE0" strokeWidth={arrowWidth} />
        <line x1={col1} y1={row1 + cat.r + 4} x2={col1} y2={row2 - an.r - 4} stroke="#7C5CE0" strokeWidth={arrowWidth} />
        <line x1={col2} y1={row1 + an.r + 4} x2={col2} y2={row2 - cat.r - 4} stroke="#7C5CE0" strokeWidth={arrowWidth} />

        <IonNode x={col1} y={row1} ion={cat} side="left" />
        <IonNode x={col2} y={row1} ion={an} />
        <IonNode x={col1} y={row2} ion={an} />
        <IonNode x={col2} y={row2} ion={cat} side="right" />

        <ScissorCutBadge x={(col1 + col2) / 2} y={row1} label="✂ Cắt LK ion" offsetY={-64} width={128} fontSize={14} />
        <line x1={(col1 + col2) / 2} y1={row2 - 20} x2={(col1 + col2) / 2} y2={row2 + 20} stroke={CHEM_INK.cam} strokeWidth="2.4" strokeDasharray="4 3" />

        <ChemSvgLabel x={88} y={252} size={14} weight={700} fill={CHEM_INK.phu}>
          r({cat.sym}) = {cat.rPm}
        </ChemSvgLabel>
        <ChemSvgLabel x={252} y={252} size={14} weight={700} fill={CHEM_INK.phu}>
          r({an.sym}) = {an.rPm}
        </ChemSvgLabel>
      </svg>
    );
  }

  const col1 = 192;
  const col2 = 358;
  const row1 = 84;
  const row2 = 176;

  return (
    <svg
      viewBox="0 0 550 232"
      data-testid={`phase-break-svg-${formula}`}
      className="w-full max-w-[560px] mx-auto h-auto bg-slate-50 rounded-2xl border border-slate-200"
      fontFamily="Inter, system-ui, sans-serif"
    >
      <line x1={col1 + cat.r + 4} y1={row1} x2={col2 - an.r - 4} y2={row1} stroke="#7C5CE0" strokeWidth={arrowWidth} />
      <line x1={col1 + an.r + 4} y1={row2} x2={col2 - cat.r - 4} y2={row2} stroke="#7C5CE0" strokeWidth={arrowWidth} />
      <line x1={col1} y1={row1 + cat.r + 4} x2={col1} y2={row2 - an.r - 4} stroke="#7C5CE0" strokeWidth={arrowWidth} />
      <line x1={col2} y1={row1 + an.r + 4} x2={col2} y2={row2 - cat.r - 4} stroke="#7C5CE0" strokeWidth={arrowWidth} />

      <IonNode x={col1} y={row1} ion={cat} side="left" />
      <IonNode x={col2} y={row1} ion={an} />
      <IonNode x={col1} y={row2} ion={an} />
      <IonNode x={col2} y={row2} ion={cat} side="right" />

      <ChemSvgLabel x={col1 - (cat.r >= 17 ? cat.r + 12 : 52)} y={row1 + 26} anchor="end" size={13} weight={700} fill={CHEM_INK.phu}>
        r({cat.sym}) = {cat.rPm}
      </ChemSvgLabel>
      <ChemSvgLabel x={col2 + an.r + 12} y={row1 + 5} anchor="start" size={13} weight={700} fill={CHEM_INK.phu}>
        r({an.sym}) = {an.rPm}
      </ChemSvgLabel>

      <ScissorCutBadge x={(col1 + col2) / 2} y={row1} offsetY={-54} width={174} fontSize={13} />
      <line x1={(col1 + col2) / 2} y1={row2 - 22} x2={(col1 + col2) / 2} y2={row2 + 22} stroke={CHEM_INK.cam} strokeWidth="2.4" strokeDasharray="4 3" />
      <ChemSvgLabel x={(col1 + col2) / 2} y={row2 + 40} size={13} weight={700} fill={CHEM_INK.cam}>
        ✂ Cắt lực hút ion
      </ChemSvgLabel>
    </svg>
  );
}

function WaterBreakSvg({ isNarrow }) {
  // Dùng góc H-O-H đúng 104,5° và nét chấm xanh dương (#1D4ED8) cho liên kết hydrogen
  if (isNarrow) {
    const h1 = computeBentCoords2D(72, 108, 40, STANDARD_BOND_ANGLES_DEG.H2O, 52.25);
    return (
      <svg
        viewBox="0 0 340 220"
        data-testid="phase-break-svg-H2O"
        className="w-full h-auto bg-sky-50/50 rounded-2xl border border-sky-200"
        fontFamily="Inter, system-ui, sans-serif"
      >
        <WaterMolecule2D x={72} y={108} rotateDeg={52.25} bondLen={40} oxygenR={18} hydrogenR={12} showLonePairs={false} />
        <WaterMolecule2D x={256} y={108} rotateDeg={54} bondLen={40} oxygenR={18} hydrogenR={12} showLonePairs={false} />
        <HBondLine x1={h1[0][0] + 15} y1={108} x2={234} y2={108} />
        <ScissorCutBadge x={176} y={108} label="✂ Đứt khi sôi" offsetY={-64} width={132} fontSize={14} />

        <ChemSvgLabel x={118} y={134} size={14} weight={800} fill={CHEM_INK.xanh}>
          δ⁺
        </ChemSvgLabel>
        <ChemSvgLabel x={232} y={84} size={14} weight={800} fill={CHEM_INK.cam}>
          δ⁻
        </ChemSvgLabel>

        <ChemSvgLabel x={170} y={182} size={14} weight={700} fill={CHEM_INK.hBond}>
          Nét đứt đỏ (LK Hydrogen)
        </ChemSvgLabel>
        <ChemSvgLabel x={170} y={204} size={14} weight={700} fill={CHEM_INK.la}>
          🔒 O–H Không bị đứt
        </ChemSvgLabel>
      </svg>
    );
  }

  const h1 = computeBentCoords2D(82, 106, 42, STANDARD_BOND_ANGLES_DEG.H2O, 52.25);
  const h2 = computeBentCoords2D(272, 106, 42, STANDARD_BOND_ANGLES_DEG.H2O, 52.25);

  return (
    <svg
      viewBox="0 0 550 212"
      data-testid="phase-break-svg-H2O"
      className="w-full max-w-[560px] mx-auto h-auto bg-sky-50/50 rounded-2xl border border-sky-200"
      fontFamily="Inter, system-ui, sans-serif"
    >
      <WaterMolecule2D x={82} y={106} rotateDeg={52.25} bondLen={42} oxygenR={18} hydrogenR={12} showLonePairs={false} />
      <WaterMolecule2D x={272} y={106} rotateDeg={52.25} bondLen={42} oxygenR={18} hydrogenR={12} showLonePairs={false} />
      <WaterMolecule2D x={462} y={106} rotateDeg={0} bondLen={42} oxygenR={18} hydrogenR={12} showLonePairs={false} />

      <HBondLine x1={h1[0][0] + 16} y1={106} x2={250} y2={106} />
      <HBondLine x1={h2[0][0] + 16} y1={106} x2={440} y2={106} />

      <ScissorCutBadge x={190} y={106} label="✂ Đứt khi nóng chảy/sôi" offsetY={-66} width={174} fontSize={13} />
      <ScissorCutBadge x={380} y={106} label="✂ Cắt nét đứt đỏ" offsetY={-66} width={144} fontSize={13} />

      <ChemSvgLabel x={136} y={132} size={13.5} weight={800} fill={CHEM_INK.xanh}>
        δ⁺
      </ChemSvgLabel>
      <ChemSvgLabel x={246} y={84} size={13.5} weight={800} fill={CHEM_INK.cam}>
        δ⁻
      </ChemSvgLabel>
      <ChemSvgLabel x={326} y={132} size={13.5} weight={800} fill={CHEM_INK.xanh}>
        δ⁺
      </ChemSvgLabel>
      <ChemSvgLabel x={436} y={84} size={13.5} weight={800} fill={CHEM_INK.cam}>
        δ⁻
      </ChemSvgLabel>

      <ChemSvgLabel x={190} y={184} size={13.5} weight={700} fill={CHEM_INK.hBond}>
        Nét đứt đỏ (LK Hydrogen)
      </ChemSvgLabel>
      <ChemSvgLabel x={402} y={184} size={13.5} weight={700} fill={CHEM_INK.la}>
        🔒 O–H Không bị đứt
      </ChemSvgLabel>
    </svg>
  );
}

function MethaneBreakSvg({ isNarrow }) {
  const renderMethane = (cx, cy, scale = 1) => {
    const verts = [
      [cx, cy - 38 * scale],
      [cx - 38 * scale, cy + 18 * scale],
      [cx + 38 * scale, cy + 18 * scale],
      [cx + 16 * scale, cy + 40 * scale],
    ];
    return (
      <g>
        {verts.map(([vx, vy], i) => (
          <BondStick key={i} x1={cx} y1={cy} x2={vx} y2={vy} width={5} />
        ))}
        <AtomBall x={cx} y={cy} r={16 * scale} element="C" label="C" fontSize={13.5} />
        {verts.map(([vx, vy], i) => (
          <AtomBall key={i} x={vx} y={vy} r={11 * scale} element="H" label="H" fontSize={13} />
        ))}
      </g>
    );
  };

  if (isNarrow) {
    return (
      <svg
        viewBox="0 0 340 226"
        data-testid="phase-break-svg-CH4"
        className="w-full h-auto bg-slate-50 rounded-2xl border border-slate-200"
        fontFamily="Inter, system-ui, sans-serif"
      >
        {renderMethane(68, 108, 0.85)}
        {renderMethane(272, 108, 0.85)}
        <VdwLine x1={116} y1={108} x2={224} y2={108} />
        <ScissorCutBadge x={170} y={108} label="✂ Đứt khi sôi" offsetY={-66} width={132} fontSize={14} />

        <ChemSvgLabel x={170} y={168} size={14} weight={700} fill={CHEM_INK.vdw}>
          Nét đứt xanh dương · Tương tác van der Waals
        </ChemSvgLabel>
        <ChemSvgLabel x={170} y={190} size={14} weight={600} fill={CHEM_INK.phu}>
          lưỡng cực tạm thời (δ⁺/δ⁻)
        </ChemSvgLabel>
        <ChemSvgLabel x={170} y={212} size={14} weight={700} fill={CHEM_INK.la}>
          🔒 C–H Không bị đứt
        </ChemSvgLabel>
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 550 216"
      data-testid="phase-break-svg-CH4"
      className="w-full max-w-[560px] mx-auto h-auto bg-slate-50 rounded-2xl border border-slate-200"
      fontFamily="Inter, system-ui, sans-serif"
    >
      {renderMethane(114, 108, 1)}
      {renderMethane(436, 108, 1)}

      <VdwLine x1={174} y1={108} x2={376} y2={108} />
      <ScissorCutBadge x={275} y={108} label="✂ Đứt khi nóng chảy/sôi" offsetY={-64} width={174} fontSize={13} />

      <ChemSvgLabel x={275} y={154} size={13.5} weight={700} fill={CHEM_INK.vdw}>
        Nét đứt xanh dương · Tương tác van der Waals
      </ChemSvgLabel>
      <ChemSvgLabel x={275} y={176} size={13} weight={600} fill={CHEM_INK.phu}>
        lưỡng cực tạm thời (δ⁺/δ⁻)
      </ChemSvgLabel>
      <ChemSvgLabel x={114} y={194} size={13} weight={700} fill={CHEM_INK.la}>
        🔒 C–H Không bị đứt
      </ChemSvgLabel>
      <ChemSvgLabel x={436} y={194} size={13} weight={700} fill={CHEM_INK.la}>
        🔒 C–H Không bị đứt
      </ChemSvgLabel>
    </svg>
  );
}

/**
 * Sơ đồ SVG trực quan minh họa cấu trúc & vị trí lực bị bứt gãy khi nóng chảy / sôi
 * cho 5 chất đối chứng: MgO, MgF₂, NaCl, H₂O, CH₄.
 */
export default function PhaseBreakDiagram({
  formula = 'MgO',
  onSelectFormula,
  showSelector = true,
}) {
  const isNarrow = useIsNarrowViewport();
  const safeKey = PHASE_BREAK_META[formula] ? formula : 'MgO';
  const meta = PHASE_BREAK_META[safeKey];

  return (
    <div
      data-testid="phase-break-diagram"
      className="bg-white rounded-2xl p-4 sm:p-5 border-2 border-slate-200 shadow-xs space-y-3"
    >
      <div className="flex flex-wrap gap-2 items-center justify-between min-w-0">
        <div className="flex items-center gap-2 text-xs sm:text-sm font-black text-[#1B263B] min-w-0">
          <Flame className="w-4 h-4 text-[#E84A27] shrink-0" />
          <span>Sơ đồ cấu trúc &amp; Vị trí lực bị cắt khi nóng chảy / sôi</span>
        </div>

        <div className="flex flex-wrap gap-2 items-center text-[13px] font-bold max-w-full">
          <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 max-w-full">
            🔒 Nét liền đậm: LK CHT Không bị đứt
          </span>
          <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-orange-50 border border-orange-300 text-[#C2410C] max-w-full">
            ✂️ Vị trí bị cắt khi nóng chảy/sôi
          </span>
        </div>
      </div>

      {showSelector && typeof onSelectFormula === 'function' && (
        <div className="flex flex-wrap gap-1.5" data-testid="phase-break-selector">
          {PHASE_BREAK_KEYS.map((k) => (
            <button
              key={k}
              type="button"
              data-testid={`phase-break-pill-${k}`}
              onClick={() => onSelectFormula(k)}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border-2 cursor-pointer transition ${
                safeKey === k
                  ? 'bg-[#1B263B] text-white border-[#1B263B] shadow-2xs'
                  : 'bg-[#F4F6F9] text-[#1B263B] border-slate-200 hover:border-[#E84A27]'
              }`}
            >
              {k}
            </button>
          ))}
        </div>
      )}

      <div className="rounded-2xl bg-[#F4F6F9] border border-slate-200 p-3 space-y-2.5">
        <div className="flex flex-wrap gap-2 items-center justify-between text-xs min-w-0">
          <span className="font-black text-[#1B263B] min-w-0 max-w-full break-words">{meta.title}</span>
          <span className="px-2.5 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-950 font-extrabold max-w-full break-words">
            {meta.forceLabel}
          </span>
        </div>

        {meta.kind === 'ionic' && <IonicBreakSvg meta={meta} isNarrow={isNarrow} />}
        {meta.kind === 'hbond' && <WaterBreakSvg isNarrow={isNarrow} />}
        {meta.kind === 'vdw' && <MethaneBreakSvg isNarrow={isNarrow} />}

        <p className="text-xs font-semibold text-slate-700 leading-relaxed bg-white rounded-xl px-3.5 py-2.5 border border-slate-200">
          {meta.breakNote}
        </p>
      </div>
    </div>
  );
}
