import React, { useState, useEffect } from 'react';
import { BookOpen, Zap } from '../Icons';
import { Card, Button } from '../shared/UiKit';
import { useIsNarrowViewport } from '../../utils/useIsNarrowViewport';
import { useSvgUid } from '../shared/ChemSvgPrimitives';
import { ATOM_PALETTE, CHEM_INK } from '../../config/chemVisualPalette';

function getFlatElementStyle(sym) {
  const clean = String(sym || '').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻+-]+$/g, '');
  const a = ATOM_PALETTE[clean] || ATOM_PALETTE.C;
  return { fill: a.lt, stroke: a.c, text: a.dk };
}

function SparkBridge({ x1, x2, y }) {
  const steps = 6;
  const dx = (x2 - x1) / steps;
  const pts1 = [];
  const pts2 = [];
  for (let i = 0; i <= steps; i++) {
    const x = x1 + i * dx;
    const off1 = i === 0 || i === steps ? 0 : i % 2 === 1 ? -5.5 : 5.5;
    const off2 = i === 0 || i === steps ? 0 : i % 2 === 1 ? 4.5 : -4.5;
    pts1.push(`${x.toFixed(1)},${(y + off1).toFixed(1)}`);
    pts2.push(`${x.toFixed(1)},${(y + off2).toFixed(1)}`);
  }
  return (
    <g>
      <polyline points={pts1.join(' ')} fill="none" stroke="#7C3AED" strokeWidth="2.3" strokeLinejoin="round" strokeLinecap="round" />
      <polyline points={pts2.join(' ')} fill="none" stroke="#06B6D4" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" />
      <text x={x1 + 8} y={y - 11} fontSize="12" fontWeight="700" fill="#7C3AED">+</text>
      <text x={x2 - 14} y={y - 11} fontSize="13" fontWeight="700" fill="#0891B2">−</text>
      <rect x={(x1 + x2) / 2 - 58} y={y - 34} width={116} height={20} rx={10} fill="#F5F3FF" stroke="#C4B5FD" strokeWidth="1.2" />
      <text x={(x1 + x2) / 2} y={y - 20.5} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#5B21B6">
        ion (hút tĩnh điện)
      </text>
    </g>
  );
}

function BondTag({ x, y, text, tone = 'slate' }) {
  const w = text.length > 3 ? 42 : 24;
  const fill = tone === 'blue' ? '#EFF6FF' : tone === 'amber' ? '#FFFBEB' : '#F8FAFC';
  const stroke = tone === 'blue' ? '#93C5FD' : tone === 'amber' ? '#FCD34D' : '#CBD5E1';
  const color = tone === 'blue' ? '#1D4ED8' : tone === 'amber' ? '#B45309' : '#1E293B';
  return (
    <g transform={`translate(${x}, ${y})`}>
      <rect x={-w / 2} y={-9} width={w} height={18} rx={6} fill={fill} stroke={stroke} strokeWidth="1.1" />
      <text y={4} textAnchor="middle" fontSize="10.5" fontWeight="700" fill={color}>
        {text}
      </text>
    </g>
  );
}

function renderAnionInterior(meta, cx, markerId = 'nb-arr-dative') {
  const cy = 118;

  if (meta.radicalType === 'monoatomic') {
    const st = getFlatElementStyle(meta.anionEl);
    const dotPairs = [
      [cx, cy - 26, 5, 0],
      [cx, cy + 26, 5, 0],
      [cx - 26, cy, 0, 5],
      [cx + 26, cy, 0, 5],
    ];
    return (
      <g>
        <circle cx={cx} cy={cy} r={22} fill={st.fill} stroke={st.stroke} strokeWidth="2" />
        <text x={cx} y={cy + 6.5} textAnchor="middle" fontSize="19" fontWeight="700" fill={st.text}>
          {meta.anionEl}
        </text>
        {dotPairs.map(([px, py, ox, oy], idx) => (
          <g key={idx}>
            <circle cx={px - ox} cy={py - oy} r={3.2} fill={st.text} />
            <circle cx={px + ox} cy={py + oy} r={3.2} fill={st.text} />
          </g>
        ))}
      </g>
    );
  }

  if (meta.radicalType === 'OH') {
    const ox = cx - 34;
    const hx = cx + 44;
    const loneDotOffsets = [
      [ox, cy - 26, 5, 0],
      [ox, cy + 26, 5, 0],
      [ox - 26, cy, 0, 5],
    ];
    return (
      <g>
        <line x1={ox + 18} y1={cy} x2={hx - 15} y2={cy} stroke="#1B263B" strokeWidth="2.8" strokeLinecap="round" />
        <BondTag x={(ox + hx) / 2} y={cy - 18} text="σ" />
        <circle cx={ox} cy={cy} r={18} fill="#FEF2F2" stroke="#DC2626" strokeWidth="1.9" />
        <text x={ox} y={cy + 6} textAnchor="middle" fontSize="16" fontWeight="700" fill="#DC2626">O</text>
        {loneDotOffsets.map(([px, py, dx, dy], idx) => (
          <g key={idx}>
            <circle cx={px - dx} cy={py - dy} r={3.1} fill="#DC2626" />
            <circle cx={px + dx} cy={py + dy} r={3.1} fill="#DC2626" />
          </g>
        ))}
        <circle cx={hx} cy={cy} r={15.5} fill="#F1F5F9" stroke="#64748B" strokeWidth="1.8" />
        <text x={hx} y={cy + 5.5} textAnchor="middle" fontSize="15" fontWeight="700" fill="#334155">H</text>
      </g>
    );
  }

  if (meta.radicalType === 'ClO') {
    const leftX = cx - 44;
    const rightX = cx + 44;
    return (
      <g>
        <line x1={leftX + 18} y1={cy} x2={rightX - 18} y2={cy} stroke="#1B263B" strokeWidth="2.8" strokeLinecap="round" />
        <BondTag x={cx} y={cy - 18} text="σ" />
        <circle cx={leftX} cy={cy} r={18} fill="#FEF2F2" stroke="#DC2626" strokeWidth="1.9" />
        <text x={leftX} y={cy + 6} textAnchor="middle" fontSize="15.5" fontWeight="700" fill="#DC2626">O⁻</text>
        <circle cx={rightX} cy={cy} r={18} fill="#ECFDF5" stroke="#16A34A" strokeWidth="1.9" />
        <text x={rightX} y={cy + 6} textAnchor="middle" fontSize="15.5" fontWeight="700" fill="#15803D">Cl</text>
      </g>
    );
  }

  if (meta.radicalType === 'O2_peroxide') {
    const leftX = cx - 44;
    const rightX = cx + 44;
    return (
      <g>
        <line x1={leftX + 18} y1={cy} x2={rightX - 18} y2={cy} stroke="#1B263B" strokeWidth="2.8" strokeLinecap="round" />
        <BondTag x={cx} y={cy - 18} text="σ" />
        <circle cx={leftX} cy={cy} r={18} fill="#FEF2F2" stroke="#DC2626" strokeWidth="1.9" />
        <text x={leftX} y={cy + 6} textAnchor="middle" fontSize="15.5" fontWeight="700" fill="#DC2626">O⁻</text>
        <circle cx={rightX} cy={cy} r={18} fill="#FEF2F2" stroke="#DC2626" strokeWidth="1.9" />
        <text x={rightX} y={cy + 6} textAnchor="middle" fontSize="15.5" fontWeight="700" fill="#DC2626">O⁻</text>
      </g>
    );
  }

  if (meta.radicalType === 'CO3' || meta.radicalType === 'NO3') {
    const centerSym = meta.radicalType === 'CO3' ? 'C' : 'N';
    const isNO3 = meta.radicalType === 'NO3';
    const topO = { x: cx, y: 54 };
    const leftO = { x: cx - 72, y: 168 };
    const rightO = { x: cx + 72, y: 168 };
    return (
      <g>
        {/* Nối đôi lên O trên (σ + π) */}
        <line x1={cx - 3.5} y1={cy - 18} x2={topO.x - 3.5} y2={topO.y + 18} stroke="#1B263B" strokeWidth="2.6" strokeLinecap="round" />
        <line x1={cx + 3.5} y1={cy - 18} x2={topO.x + 3.5} y2={topO.y + 18} stroke="#1B263B" strokeWidth="2.6" strokeLinecap="round" />
        <BondTag x={cx + 30} y={(cy + topO.y) / 2} text="σ + π" tone="amber" />

        {/* Nối đơn sang O trái (σ) */}
        <line x1={cx - 15} y1={cy + 11} x2={leftO.x + 15} y2={leftO.y - 11} stroke="#1B263B" strokeWidth="2.8" strokeLinecap="round" />
        <BondTag x={(cx + leftO.x) / 2 - 16} y={(cy + leftO.y) / 2 - 6} text="σ" />

        {/* Cạnh phải: đơn (σ) với CO₃²⁻ hoặc mũi tên cho–nhận (→) với NO₃⁻ */}
        {isNO3 ? (
          <>
            <line
              x1={cx + 15}
              y1={cy + 11}
              x2={rightO.x - 18}
              y2={rightO.y - 13}
              stroke="#2563EB"
              strokeWidth="2.8"
              strokeLinecap="round"
              markerEnd={`url(#${markerId})`}
            />
            <BondTag x={(cx + rightO.x) / 2 + 16} y={(cy + rightO.y) / 2 - 6} text="→" tone="blue" />
          </>
        ) : (
          <>
            <line x1={cx + 15} y1={cy + 11} x2={rightO.x - 15} y2={rightO.y - 11} stroke="#1B263B" strokeWidth="2.8" strokeLinecap="round" />
            <BondTag x={(cx + rightO.x) / 2 + 16} y={(cy + rightO.y) / 2 - 6} text="σ" />
          </>
        )}

        {/* Nguyên tử */}
        <circle cx={cx} cy={cy} r={17} fill="#FFFBEB" stroke="#92400E" strokeWidth="2" />
        <text x={cx} y={cy + 5.5} textAnchor="middle" fontSize="15" fontWeight="700" fill="#78350F">{centerSym}</text>

        {[topO, leftO, rightO].map((pt, i) => (
          <g key={i}>
            <circle cx={pt.x} cy={pt.y} r={16} fill="#FEF2F2" stroke="#DC2626" strokeWidth="1.8" />
            <text x={pt.x} y={pt.y + 5.5} textAnchor="middle" fontSize="14.5" fontWeight="700" fill="#DC2626">O</text>
          </g>
        ))}
      </g>
    );
  }

  // SO₄²⁻ hoặc PO₄³⁻ (4 nguyên tử O quanh tâm S / P)
  const isSO4 = meta.radicalType === 'SO4';
  const centerSym = isSO4 ? 'S' : 'P';
  const topO = { x: cx, y: 48 };
  const botO = { x: cx, y: 188 };
  const leftO = { x: cx - 84, y: cy };
  const rightO = { x: cx + 84, y: cy };

  return (
    <g>
      {/* Trên: luôn là mũi tên cho–nhận (→) chuẩn Octet */}
      <line x1={cx} y1={cy - 18} x2={topO.x} y2={topO.y + 20} stroke="#1D4ED8" strokeWidth="2.8" strokeLinecap="round" markerEnd={`url(#${markerId})`} />
      <BondTag x={cx + 22} y={(cy + topO.y) / 2 + 2} text="→" tone="blue" />

      {/* Dưới: S→O với SO₄²⁻ hoặc P–O (σ) với PO₄³⁻ */}
      {isSO4 ? (
        <>
          <line x1={cx} y1={cy + 18} x2={botO.x} y2={botO.y - 20} stroke="#1D4ED8" strokeWidth="2.8" strokeLinecap="round" markerEnd={`url(#${markerId})`} />
          <BondTag x={cx + 22} y={(cy + botO.y) / 2 - 2} text="→" tone="blue" />
        </>
      ) : (
        <>
          <line x1={cx} y1={cy + 18} x2={botO.x} y2={botO.y - 17} stroke="#1B263B" strokeWidth="2.8" strokeLinecap="round" />
          <BondTag x={cx + 22} y={(cy + botO.y) / 2 - 2} text="σ" />
        </>
      )}

      {/* Trái & Phải: liên kết đơn σ */}
      <line x1={cx - 18} y1={cy} x2={leftO.x + 17} y2={leftO.y} stroke="#1B263B" strokeWidth="2.8" strokeLinecap="round" />
      <BondTag x={(cx + leftO.x) / 2} y={cy - 16} text="σ" />

      <line x1={cx + 18} y1={cy} x2={rightO.x - 17} y2={rightO.y} stroke="#1B263B" strokeWidth="2.8" strokeLinecap="round" />
      <BondTag x={(cx + rightO.x) / 2} y={cy - 16} text="σ" />

      <circle cx={cx} cy={cy} r={17} fill="#FEF9C3" stroke="#CA8A04" strokeWidth="2" />
      <text x={cx} y={cy + 5.5} textAnchor="middle" fontSize="15" fontWeight="700" fill="#A16207">{centerSym}</text>

      {[topO, botO, leftO, rightO].map((pt, i) => (
        <g key={i}>
          <circle cx={pt.x} cy={pt.y} r={15.5} fill="#FEF2F2" stroke="#DC2626" strokeWidth="1.8" />
          <text x={pt.x} y={pt.y + 5.2} textAnchor="middle" fontSize="14" fontWeight="700" fill="#DC2626">O</text>
        </g>
      ))}
    </g>
  );
}


const SVG_H = 242;

function getCationLayout(meta) {
  if (meta.cationRadicalType === 'NH4') {
    return {
      left: 28,
      right: 204,
      cx: 116,
      top: 24,
      bottom: 210,
      label: 'Cation đa nguyên tử [NH₄]⁺',
    };
  }
  return {
    left: 68,
    right: 150,
    cx: 109,
    top: 78,
    bottom: 158,
    label: 'Cation kim loại',
  };
}

function renderCationInterior(meta, cx, markerId = 'nb-arr-dative') {
  const cy = 118;
  if (meta.cationRadicalType === 'NH4') {
    const leftH = { x: cx - 54, y: cy };
    const topH = { x: cx, y: cy - 56 };
    const botH = { x: cx, y: cy + 56 };
    const rightH = { x: cx + 56, y: cy };
    return (
      <g>
        <line x1={cx - 17} y1={cy} x2={leftH.x + 14} y2={leftH.y} stroke="#1B263B" strokeWidth="2.6" strokeLinecap="round" />
        <BondTag x={(cx + leftH.x) / 2 - 2} y={cy - 15} text="σ" />
        <line x1={cx} y1={cy - 17} x2={topH.x} y2={topH.y + 14} stroke="#1B263B" strokeWidth="2.6" strokeLinecap="round" />
        <BondTag x={cx - 19} y={(cy + topH.y) / 2} text="σ" />
        <line x1={cx} y1={cy + 17} x2={botH.x} y2={botH.y - 14} stroke="#1B263B" strokeWidth="2.6" strokeLinecap="round" />
        <BondTag x={cx - 19} y={(cy + botH.y) / 2} text="σ" />
        <line
          x1={cx + 17}
          y1={cy}
          x2={rightH.x - 16}
          y2={rightH.y}
          stroke="#1D4ED8"
          strokeWidth="2.6"
          strokeLinecap="round"
          markerEnd={`url(#${markerId})`}
        />
        <BondTag x={(cx + rightH.x) / 2 + 2} y={cy - 15} text="→" tone="blue" />
        <circle cx={cx} cy={cy} r={17} fill="#EFF6FF" stroke="#3566DB" strokeWidth="2" />
        <text x={cx} y={cy + 5.5} textAnchor="middle" fontSize="15.5" fontWeight="700" fill="#1B3A94">N</text>
        {[leftH, topH, botH, rightH].map((pt, i) => (
          <g key={i}>
            <circle cx={pt.x} cy={pt.y} r={14} fill="#F1F5F9" stroke="#64748B" strokeWidth="1.7" />
            <text x={pt.x} y={pt.y + 5} textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#1B263B">H</text>
          </g>
        ))}
      </g>
    );
  }
  const catStyle = getFlatElementStyle(meta.cationEl);
  return (
    <g>
      <circle cx={cx} cy={cy} r={23} fill={catStyle.fill} stroke={catStyle.stroke} strokeWidth="2.2" />
      <text x={cx} y={cy + 7} textAnchor="middle" fontSize="19" fontWeight="700" fill={catStyle.text}>
        {meta.cationEl}
      </text>
    </g>
  );
}

/**
 * Kích thước ngoặc vuông của anion bám theo nội dung bên trong
 * (trước đây mọi anion dùng chung 1 khung 260×186 nên Cl⁻ bị ngoặc rất cao so với Na⁺).
 */
function getAnionLayout(meta, cationBoxRight = 150) {
  const left = Math.max(372, cationBoxRight + 190);
  let halfW = 52;
  let top = 78;
  let bottom = 158;
  let label = 'Anion đơn nguyên tử (đủ 8e Octet)';

  if (meta.radicalType === 'OH') {
    halfW = 92;
    top = 68;
    bottom = 168;
    label = 'Anion hydroxide [:O:H]⁻ (đủ Octet)';
  } else if (meta.radicalType === 'ClO') {
    halfW = 88;
    label = 'Gốc hypochlorite [O⁻–Cl] (Octet)';
  } else if (meta.radicalType === 'O2_peroxide') {
    halfW = 88;
    label = 'Cầu peroxide [⁻O–O⁻]²⁻ (đủ Octet)';
  } else if (meta.radicalType === 'CO3' || meta.radicalType === 'NO3') {
    halfW = 112;
    top = 24;
    bottom = 210;
    label = '';
  } else if (meta.radicalType === 'SO4' || meta.radicalType === 'PO4') {
    halfW = 120;
    top = 24;
    bottom = 210;
    label = '';
  }

  const cx = left + halfW;
  const right = cx + halfW;
  return { left, right, cx, top, bottom, label, width: right + 64 };
}

export default function LewisNotebookCard({ mol, autoExpand = false, hidden = false }) {
  const [open, setOpen] = useState(Boolean(autoExpand));
  const isNarrow = useIsNarrowViewport();
  const dativeMarkerId = useSvgUid('nbdat');

  useEffect(() => {
    setOpen(false);
  }, [mol?.id]);

  useEffect(() => {
    if (autoExpand) setOpen(true);
  }, [autoExpand]);

  const meta = mol?.notebookMeta;
  if (hidden || !meta) return null;

  const cationBox = getCationLayout(meta);
  const A = getAnionLayout(meta, cationBox.right);
  const bracketTick = 14;
  const cationLabelY = cationBox.bottom + 24;
  const anionLabelY = A.bottom + 24;
  const coefX = A.left - 22;
  const bridgeStart = cationBox.right + 32;
  const bridgeEnd = meta.anionCoef > 1 ? coefX - 18 : A.left - 24;

  // Bố cục dọc 340px cho điện thoại (đảm bảo chữ >= 13px ở 390px)
  const renderNarrowNotebookSvg = () => {
    const catW = Math.min(220, cationBox.right - cationBox.left + 16);
    const catL = 170 - catW / 2;
    const catR = 170 + catW / 2;
    const catTop = 18;
    const catH = cationBox.bottom - cationBox.top;
    const catBot = catTop + catH;
    const catOffsetY = catTop + catH / 2 - 118;

    const bridgeY1 = catBot + 28;
    const bridgeY2 = bridgeY1 + 52;

    const anW = Math.min(256, A.right - A.left);
    const anL = 170 - anW / 2;
    const anR = 170 + anW / 2;
    const anTop = bridgeY2 + 18;
    const anH = A.bottom - A.top;
    const anBot = anTop + anH;
    const anOffsetY = anTop + anH / 2 - 118;
    const totalH = anBot + 40;

    return (
      <svg
        data-testid="notebook-summary-svg"
        viewBox={`0 0 340 ${totalH}`}
        className="w-full mx-auto h-auto"
        fontFamily='"Inter Variable", Inter, system-ui, sans-serif'
      >
        <defs>
          <marker id={dativeMarkerId} viewBox="0 0 12 12" refX="9" refY="6" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
            <path d="M 1 1.5 L 11 6 L 1 10.5 L 3.2 6 z" fill={CHEM_INK.xanh} />
          </marker>
        </defs>

        {/* Cation phía trên */}
        {meta.cationCoef > 1 && (
          <text x={catL - 20} y={catTop + catH / 2 + 8} textAnchor="middle" fontSize="22" fontWeight="700" fill={CHEM_INK.navy}>
            {meta.cationCoef}
          </text>
        )}
        <path
          d={`M ${catL + 12} ${catTop} L ${catL} ${catTop} L ${catL} ${catBot} L ${catL + 12} ${catBot}`}
          fill="none" stroke={CHEM_INK.navy} strokeWidth="2.8" strokeLinecap="round"
        />
        <g transform={`translate(0, ${catOffsetY})`}>
          {renderCationInterior(meta, 170, dativeMarkerId)}
        </g>
        <path
          d={`M ${catR - 12} ${catTop} L ${catR} ${catTop} L ${catR} ${catBot} L ${catR - 12} ${catBot}`}
          fill="none" stroke={CHEM_INK.navy} strokeWidth="2.8" strokeLinecap="round"
        />
        <text x={catR + 6} y={catTop + 14} fontSize="20" fontWeight="700" fill="#7C5CE0">
          {meta.cationCharge}
        </text>
        <text x={170} y={catBot + 20} textAnchor="middle" fontSize="14" fontWeight="700" fill="#472F9C">
          {cationBox.label}
        </text>

        {/* Cầu lực hút tĩnh điện dọc */}
        <line x1="170" y1={bridgeY1 + 2} x2="170" y2={bridgeY2 - 4} stroke="#7C5CE0" strokeWidth="2.6" strokeDasharray="5 4" />
        <rect x="78" y={(bridgeY1 + bridgeY2) / 2 - 12} width="184" height="24" rx="12" fill="#F5F3FF" stroke="#C4B5FD" strokeWidth="1.2" />
        <text x="170" y={(bridgeY1 + bridgeY2) / 2 + 5} textAnchor="middle" fontSize="14" fontWeight="700" fill="#472F9C">
          ion (hút tĩnh điện)
        </text>

        {/* Anion phía dưới */}
        {meta.anionCoef > 1 && (
          <text x={anL - 18} y={anTop + anH / 2 + 8} textAnchor="middle" fontSize="22" fontWeight="700" fill={CHEM_INK.navy}>
            {meta.anionCoef}
          </text>
        )}
        <path
          d={`M ${anL + 12} ${anTop} L ${anL} ${anTop} L ${anL} ${anBot} L ${anL + 12} ${anBot}`}
          fill="none" stroke={CHEM_INK.navy} strokeWidth="2.8" strokeLinecap="round"
        />
        <g transform={`translate(0, ${anOffsetY})`}>
          {renderAnionInterior(meta, 170, dativeMarkerId)}
        </g>
        <path
          d={`M ${anR - 12} ${anTop} L ${anR} ${anTop} L ${anR} ${anBot} L ${anR - 12} ${anBot}`}
          fill="none" stroke={CHEM_INK.navy} strokeWidth="2.8" strokeLinecap="round"
        />
        <text x={anR + 6} y={anTop + 14} fontSize="20" fontWeight="700" fill="#155C2A">
          {meta.anionCharge}
        </text>
        {A.label && (
          <text x={170} y={anBot + 24} textAnchor="middle" fontSize="14" fontWeight="600" fill={CHEM_INK.phu}>
            {A.label}
          </text>
        )}
      </svg>
    );
  };

  return (
    <Card
      padding="md"
      data-testid="lewis-notebook-card"
      className="space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-xl bg-[#1B263B] text-white flex items-center justify-center shrink-0">
            <BookOpen className="w-4 h-4" />
          </span>
          <div>
            <div className="text-base font-bold text-[#1B263B]">
              Tổng kết ghi vở – Bản chất liên kết ({mol.formula})
            </div>
            {meta.summaryNote && (
              <div className="text-sm text-slate-600">{meta.summaryNote}</div>
            )}
          </div>
        </div>
        <Button variant="secondary" size="sm" onClick={() => setOpen((v) => !v)}>
          {open ? 'Thu gọn thẻ ghi vở' : 'Mở sơ đồ ghi vở'}
        </Button>
      </div>

      {open && (
        <>
          <div className="bg-slate-50 rounded-2xl border border-slate-200 p-2 sm:p-3 overflow-x-auto">
            {isNarrow ? renderNarrowNotebookSvg() : (
            <svg
              data-testid="notebook-summary-svg"
              viewBox={`0 0 ${A.width} ${SVG_H}`}
              className="w-full mx-auto h-auto"
              style={{ minWidth: '0', maxWidth: `${Math.round(A.width * 1.15)}px` }}
            >
              <defs>
                <marker id={dativeMarkerId} viewBox="0 0 12 12" refX="9" refY="6" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
                  <path d="M 1 1.5 L 11 6 L 1 10.5 L 3.2 6 z" fill={CHEM_INK.xanh} />
                </marker>
              </defs>

              {/* Khối Cation trong ngoặc vuông [M]ⁿ⁺ hoặc [NH₄]⁺ */}
              {meta.cationCoef > 1 && (
                <text x={cationBox.left - 26} y="126" textAnchor="middle" fontSize="24" fontWeight="700" fill="#1B263B">
                  {meta.cationCoef}
                </text>
              )}
              <path
                d={`M ${cationBox.left + bracketTick} ${cationBox.top} L ${cationBox.left} ${cationBox.top} L ${cationBox.left} ${cationBox.bottom} L ${cationBox.left + bracketTick} ${cationBox.bottom}`}
                fill="none" stroke="#1B263B" strokeWidth="2.8" strokeLinecap="round"
              />
              {renderCationInterior(meta, cationBox.cx, dativeMarkerId)}
              <path
                d={`M ${cationBox.right - bracketTick} ${cationBox.top} L ${cationBox.right} ${cationBox.top} L ${cationBox.right} ${cationBox.bottom} L ${cationBox.right - bracketTick} ${cationBox.bottom}`}
                fill="none" stroke="#1B263B" strokeWidth="2.8" strokeLinecap="round"
              />
              <text x={cationBox.right + 6} y={cationBox.top + 8} fontSize="22" fontWeight="700" fill="#7C5CE0">
                {meta.cationCharge}
              </text>
              <text x={cationBox.cx} y={cationLabelY} textAnchor="middle" fontSize="13.5" fontWeight="600" fill="#472F9C">
                {cationBox.label}
              </text>

              {/* Cầu lực hút tĩnh điện Ion */}
              <SparkBridge x1={bridgeStart} x2={bridgeEnd} y={118} />

              {/* Khối Anion / Gốc acid trong ngoặc vuông (kích thước bám theo nội dung) */}
              {meta.anionCoef > 1 && (
                <text x={coefX} y="126" textAnchor="middle" fontSize="24" fontWeight="700" fill="#1B263B">
                  {meta.anionCoef}
                </text>
              )}
              <path
                d={`M ${A.left + bracketTick} ${A.top} L ${A.left} ${A.top} L ${A.left} ${A.bottom} L ${A.left + bracketTick} ${A.bottom}`}
                fill="none" stroke="#1B263B" strokeWidth="2.8" strokeLinecap="round"
              />
              {renderAnionInterior(meta, A.cx, dativeMarkerId)}
              <path
                d={`M ${A.right - bracketTick} ${A.top} L ${A.right} ${A.top} L ${A.right} ${A.bottom} L ${A.right - bracketTick} ${A.bottom}`}
                fill="none" stroke="#1B263B" strokeWidth="2.8" strokeLinecap="round"
              />
              <text x={A.right + 6} y={A.top + 8} fontSize="22" fontWeight="700" fill="#155C2A">
                {meta.anionCharge}
              </text>
              {A.label && (
                <text x={A.cx} y={anionLabelY} textAnchor="middle" fontSize="13.5" fontWeight="600" fill="#475569">
                  {A.label}
                </text>
              )}
            </svg>
            )}
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-3 text-sm text-slate-700 leading-relaxed flex items-start gap-2.5">
            <Zap className="w-4 h-4 text-slate-600 shrink-0 mt-1" />
            <ul className="space-y-1">
              <li>
                <b>Công thức quy ước ghi vở:</b> đơn <b>σ</b> · đôi <b>σ + π</b> · ba <b>σ + 2π</b>. Mũi tên <b>cho→nhận</b> chỉ hiện ở 2D.
              </li>
              <li>
                Trong gốc acid có cộng hưởng (như <b>CO₃²⁻</b>, <b>NO₃⁻</b>, <b>SO₄²⁻</b>), vị trí nối đôi/cho–nhận mang tính quy ước.
              </li>
              <li>
                <b>Liên kết ion:</b> lực hút tĩnh điện giữa cation và anion.
              </li>
            </ul>
          </div>
        </>
      )}
    </Card>
  );
}
