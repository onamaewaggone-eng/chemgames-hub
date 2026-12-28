import React, { useState, useEffect } from 'react';
import {
  TUG_QUICK_TRAP_FORMULAS,
  TUG_COMPARISON_PAIRS,
  TUG_COMPARISON_GROUPS,
  TUG_ARROW_CONVENTION_NOTE,
  TUG_TWO_LAYER_RULE,
  resolveTugOfWarProfile,
} from '../../data/lewisPolarityData';

const ATOM_PALETTE = {
  H: { fill: '#F1F5F9', stroke: '#64748B', text: '#334155' },
  Be: { fill: '#ECFDF5', stroke: '#059669', text: '#047857' },
  B: { fill: '#FDF2F8', stroke: '#DB2777', text: '#BE185D' },
  C: { fill: '#FEF3C7', stroke: '#B45309', text: '#78350F' },
  Si: { fill: '#FFF7ED', stroke: '#C2410C', text: '#9A3412' },
  N: { fill: '#DBEAFE', stroke: '#2563EB', text: '#1D4ED8' },
  P: { fill: '#FFEDD5', stroke: '#EA580C', text: '#C2410C' },
  O: { fill: '#FEE2E2', stroke: '#DC2626', text: '#B91C1C' },
  S: { fill: '#FEF9C3', stroke: '#CA8A04', text: '#A16207' },
  F: { fill: '#CCFBF1', stroke: '#0D9488', text: '#0F766E' },
  Cl: { fill: '#DCFCE7', stroke: '#16A34A', text: '#15803D' },
  Br: { fill: '#FFEDD5', stroke: '#9A3412', text: '#7C2D12' },
  I: { fill: '#E0E7FF', stroke: '#4F46E5', text: '#4338CA' },
  Xe: { fill: '#E0E7FF', stroke: '#4338CA', text: '#3730A3' },
};

function atomStyleOf(el) {
  return ATOM_PALETTE[el] || { fill: '#F8FAFC', stroke: '#475569', text: '#1E293B' };
}

function drawBondSegment(x1, y1, x2, y2, type, keyPrefix) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const dist = Math.hypot(dx, dy) || 1;
  const ux = dx / dist;
  const uy = dy / dist;
  const sx = x1 + ux * 20;
  const sy = y1 + uy * 20;
  const ex = x2 - ux * 20;
  const ey = y2 - uy * 20;
  const nx = -uy;
  const ny = ux;

  if (type === 'double') {
    const off = 3.2;
    return (
      <g key={keyPrefix}>
        <line x1={sx + nx * off} y1={sy + ny * off} x2={ex + nx * off} y2={ey + ny * off} stroke="#1B263B" strokeWidth="2.4" strokeLinecap="round" />
        <line x1={sx - nx * off} y1={sy - ny * off} x2={ex - nx * off} y2={ey - ny * off} stroke="#1B263B" strokeWidth="2.4" strokeLinecap="round" />
      </g>
    );
  }
  if (type === 'triple') {
    const off = 4.6;
    return (
      <g key={keyPrefix}>
        <line x1={sx} y1={sy} x2={ex} y2={ey} stroke="#1B263B" strokeWidth="2.2" strokeLinecap="round" />
        <line x1={sx + nx * off} y1={sy + ny * off} x2={ex + nx * off} y2={ey + ny * off} stroke="#1B263B" strokeWidth="2.1" strokeLinecap="round" />
        <line x1={sx - nx * off} y1={sy - ny * off} x2={ex - nx * off} y2={ey - ny * off} stroke="#1B263B" strokeWidth="2.1" strokeLinecap="round" />
      </g>
    );
  }
  if (type === 'dative') {
    return (
      <line
        key={keyPrefix}
        x1={sx}
        y1={sy}
        x2={ex - ux * 3}
        y2={ey - uy * 3}
        stroke="#2563EB"
        strokeWidth="2.6"
        strokeLinecap="round"
        markerEnd="url(#tug-dative-arr)"
      />
    );
  }
  if (type === 'double_dative') {
    const off = 4;
    return (
      <g key={keyPrefix}>
        <line x1={sx + nx * off} y1={sy + ny * off} x2={ex + nx * off} y2={ey + ny * off} stroke="#1B263B" strokeWidth="2.2" strokeLinecap="round" />
        <line x1={sx} y1={sy} x2={ex} y2={ey} stroke="#1B263B" strokeWidth="2.2" strokeLinecap="round" />
        <line
          x1={ex - nx * off * 1.1}
          y1={ey - ny * off * 1.1}
          x2={sx - nx * off * 1.1 + ux * 2}
          y2={sy - ny * off * 1.1 + uy * 2}
          stroke="#2563EB"
          strokeWidth="2.2"
          strokeLinecap="round"
          markerEnd="url(#tug-dative-arr)"
        />
      </g>
    );
  }
  return (
    <line key={keyPrefix} x1={sx} y1={sy} x2={ex} y2={ey} stroke="#1B263B" strokeWidth="2.6" strokeLinecap="round" />
  );
}

/**
 * Mũi tên kéo co màu cam: δ⁺ ┼──▶ δ⁻
 * Đặt song song tại tọa độ (tail -> head) cách hẳn đường nối nguyên tử để không đè chữ.
 */
function PullArrow({ x1, y1, x2, y2, showCross = true, keyId }) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const dist = Math.hypot(dx, dy) || 1;
  const ux = dx / dist;
  const uy = dy / dist;
  const nx = -uy;
  const ny = ux;
  const crossX = x1 + ux * 8;
  const crossY = y1 + uy * 8;

  return (
    <g key={keyId}>
      <line
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke="#EA580C"
        strokeWidth="2.7"
        strokeLinecap="round"
        markerEnd="url(#tug-orange-arr)"
      />
      {showCross && (
        <line
          x1={crossX - nx * 4.5}
          y1={crossY - ny * 4.5}
          x2={crossX + nx * 4.5}
          y2={crossY + ny * 4.5}
          stroke="#EA580C"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      )}
    </g>
  );
}

function AtomCircle({ x, y, el, deltaTag, deltaPos = 'top', r = 19, keyId }) {
  const st = atomStyleOf(el);
  const tagOffsetY = deltaPos === 'top' ? -(r + 9) : r + 15;
  return (
    <g key={keyId}>
      <circle cx={x} cy={y} r={r} fill={st.fill} stroke={st.stroke} strokeWidth="2.2" />
      <text x={x} y={y + 5.5} textAnchor="middle" fontSize="15.5" fontWeight="800" fill={st.text}>
        {el}
      </text>
      {deltaTag && (
        <text
          x={x}
          y={y + tagOffsetY}
          textAnchor="middle"
          fontSize="11.5"
          fontWeight="800"
          fill={deltaTag.startsWith('δ⁻') ? '#B91C1C' : '#1D4ED8'}
        >
          {deltaTag}
        </text>
      )}
    </g>
  );
}

function ResultantForceArrow({
  x1,
  y1,
  x2,
  y2,
  labelX,
  labelY,
  label = 'F_tổng',
  showCross = false,
}) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const dist = Math.hypot(dx, dy) || 1;
  const ux = dx / dist;
  const uy = dy / dist;
  const nx = -uy;
  const ny = ux;
  const crossX = x1 + ux * 9;
  const crossY = y1 + uy * 9;
  const pillW = Math.max(46, label.length * 7.2 + 10);

  return (
    <g data-testid="tug-f-tong-vector">
      <line
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke="#DC2626"
        strokeWidth="3.6"
        strokeLinecap="round"
        markerEnd="url(#tug-resultant-red-arr)"
      />
      {showCross && (
        <line
          x1={crossX - nx * 5}
          y1={crossY - ny * 5}
          x2={crossX + nx * 5}
          y2={crossY + ny * 5}
          stroke="#DC2626"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
      )}
      <rect
        x={labelX - pillW / 2}
        y={labelY - 10}
        width={pillW}
        height={18}
        rx={9}
        fill="#FFFFFF"
        stroke="#FCA5A5"
        strokeWidth="1.2"
      />
      <text
        x={labelX}
        y={labelY + 3}
        textAnchor="middle"
        fontSize="11"
        fontWeight="800"
        fill="#B91C1C"
      >
        {label}
      </text>
    </g>
  );
}

function LonePairHalo({ cx, cy, count = 1, spreadX = 21 }) {
  if (!count) return null;
  if (count === 1) {
    return (
      <g>
        <ellipse cx={cx} cy={cy} rx={18} ry={11} fill="#FEF3C7" fillOpacity="0.92" stroke="#D97706" strokeWidth="1.6" strokeDasharray="3 2" />
        <circle cx={cx - 4.2} cy={cy} r={2.5} fill="#B45309" />
        <circle cx={cx + 4.2} cy={cy} r={2.5} fill="#B45309" />
      </g>
    );
  }
  return (
    <g>
      {[-spreadX, spreadX].map((ox, idx) => (
        <g key={idx} transform={`translate(${cx + ox}, ${cy}) rotate(${idx === 0 ? -24 : 24})`}>
          <ellipse cx={0} cy={0} rx={14} ry={9.5} fill="#FEF3C7" fillOpacity="0.92" stroke="#D97706" strokeWidth="1.5" strokeDasharray="3 2" />
          <circle cx={-3.6} cy={0} r={2.2} fill="#B45309" />
          <circle cx={3.6} cy={0} r={2.2} fill="#B45309" />
        </g>
      ))}
    </g>
  );
}

/**
 * Khung SVG Kéo co trực quan: tách biệt hoàn toàn vùng phân tử (x: 20..376) và cột Tổng lực kéo (x: 392..560)
 * để đảm bảo không bao giờ đè lên hình tròn nguyên tử hay pill dưới.
 */
function TugSvgDiagram({ profile, compact = false }) {
  const isNonPolarMol = !profile.isPolar;
  const cx = 195;

  const renderMoleculeZone = () => {
    const st = profile.shapeType;

    // 1. Phân tử thẳng đối xứng (CO₂, BeCl₂, CS₂): mũi tên cam ĐẶT CÙNG 1 PHÍA (trên) đối xứng trái–phải
    if (st === 'linear') {
      const cy = 122;
      const lx = 75;
      const rx = 315;
      return (
        <g>
          {drawBondSegment(cx, cy, lx, cy, profile.terminals[0].bondType, 'b1')}
          {drawBondSegment(cx, cy, rx, cy, profile.terminals[1].bondType, 'b2')}
          {profile.bondsPolar ? (
            <>
              <PullArrow keyId="pl" x1={cx - 26} y1={cy - 34} x2={lx + 22} y2={cy - 34} />
              <PullArrow keyId="pr" x1={cx + 26} y1={cy - 34} x2={rx - 22} y2={cy - 34} />
            </>
          ) : (
            <text x={cx} y={cy - 34} textAnchor="middle" fontSize="11" fontWeight="700" fill="#64748B">
              Δχ &lt; 0,4 (liên kết gần như không phân cực)
            </text>
          )}
          <AtomCircle keyId="tl" x={lx} y={cy} el={profile.terminals[0].el} deltaTag={profile.bondsPolar ? 'δ⁻' : ''} deltaPos="bottom" />
          <AtomCircle keyId="tc" x={cx} y={cy} el={profile.centerEl} deltaTag={profile.bondsPolar ? 'δ⁺' : ''} deltaPos="bottom" />
          <AtomCircle keyId="tr" x={rx} y={cy} el={profile.terminals[1].el} deltaTag={profile.bondsPolar ? 'δ⁻' : ''} deltaPos="bottom" />
        </g>
      );
    }

    // 2. Phân tử thẳng bất đối xứng (HCN)
    if (st === 'linear_asym') {
      const cy = 126;
      const lx = 75;
      const rx = 315;
      return (
        <g>
          {drawBondSegment(lx, cy, cx, cy, profile.terminals[0].bondType, 'b1')}
          {drawBondSegment(cx, cy, rx, cy, profile.terminals[1].bondType, 'b2')}
          <PullArrow keyId="pl" x1={lx + 24} y1={cy - 30} x2={cx - 24} y2={cy - 30} />
          <PullArrow keyId="pr" x1={cx + 24} y1={cy - 30} x2={rx - 24} y2={cy - 30} />
          <ResultantForceArrow
            x1={lx + 24}
            y1={cy - 60}
            x2={rx - 24}
            y2={cy - 60}
            labelX={cx}
            labelY={cy - 80}
          />
          <AtomCircle keyId="tl" x={lx} y={cy} el={profile.terminals[0].el} deltaTag="δ⁺" deltaPos="bottom" />
          <AtomCircle keyId="tc" x={cx} y={cy} el={profile.centerEl} deltaTag="" />
          <AtomCircle keyId="tr" x={rx} y={cy} el={profile.terminals[1].el} deltaTag="δ⁻" deltaPos="bottom" />
        </g>
      );
    }

    // 3. Phân tử gấp khúc (H₂O, SO₂, OF₂, H₂S, SCl₂):
    //    - SO₂ vẽ đúng 1 S=O + 1 mũi tên cho–nhận S→O
    //    - OF₂ mũi tên O ┼──▶ F đúng chiều ra F (χ(F) = 3,98 > χ(O) = 3,44) -> F_tổng ↓
    //    - H₂O, H₂S mũi tên H ┼──▶ O/S -> F_tổng ↑ (cặp e tự do tách gọn 2 vai không đè F_tổng)
    //    - Đường nét đứt hình bình hành (#F87171) + Vector tổng hợp F_tổng màu đỏ đậm (#DC2626)
    if (st === 'bent') {
      const t0 = profile.terminals[0];
      const t1 = profile.terminals[1];
      const outward = t0.pullDir === 'outward';
      const showVec = profile.bondsPolar || profile.showWeakPullVectors;
      const cy = outward ? 86 : 128;
      const lx = 102;
      const ly = outward ? 152 : 190;
      const rx = 288;
      const ry = ly;

      // Vector song song với cạnh (cx, cy) -> (lx, ly), đẩy ra phía ngoài
      const dxL = lx - cx;
      const dyL = ly - cy;
      const dL = Math.hypot(dxL, dyL) || 1;
      const uxL = dxL / dL;
      const uyL = dyL / dL;
      const outNxL = -uyL;
      const outNyL = uxL;
      const offDist = 26;

      const alx1 = cx + uxL * 23 + outNxL * offDist;
      const aly1 = cy + uyL * 23 + outNyL * offDist;
      const alx2 = lx - uxL * 23 + outNxL * offDist;
      const aly2 = ly - uyL * 23 + outNyL * offDist;

      // Nhánh phải phản chiếu đối xứng gương qua trục x = cx
      const arx1 = 2 * cx - alx1;
      const ary1 = aly1;
      const arx2 = 2 * cx - alx2;
      const ary2 = aly2;

      return (
        <g>
          {outward ? (
            <>
              <LonePairHalo cx={cx} cy={44} count={profile.centerLonePairs} />
              <text x={cx} y={20} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#B45309">
                {profile.centerLonePairs} cặp e tự do đẩy gập góc
              </text>
            </>
          ) : (
            <>
              <LonePairHalo cx={cx} cy={cy - 26} count={profile.centerLonePairs} spreadX={35} />
              <text x={72} y={20} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#B45309">
                {profile.centerLonePairs} cặp e tự do
              </text>
            </>
          )}
          {drawBondSegment(cx, cy, lx, ly, t0.bondType, 'bl')}
          {drawBondSegment(cx, cy, rx, ry, t1.bondType, 'br')}
          {showVec && outward && (
            <>
              <g data-testid="tug-parallelogram-guides">
                <line x1={lx + 20} y1={ly + 4} x2={cx} y2={208} stroke="#F87171" strokeWidth="1.5" strokeDasharray="3 3" />
                <line x1={rx - 20} y1={ry + 4} x2={cx} y2={208} stroke="#F87171" strokeWidth="1.5" strokeDasharray="3 3" />
              </g>
              <PullArrow keyId="pl" x1={alx1} y1={aly1} x2={alx2} y2={aly2} />
              <PullArrow keyId="pr" x1={arx1} y1={ary1} x2={arx2} y2={ary2} />
              <ResultantForceArrow
                x1={cx}
                y1={cy + 24}
                x2={cx}
                y2={206}
                labelX={cx + 34}
                labelY={198}
              />
            </>
          )}
          {showVec && !outward && (
            <>
              <g data-testid="tug-parallelogram-guides">
                <line x1={alx1} y1={aly1} x2={cx} y2={42} stroke="#F87171" strokeWidth="1.5" strokeDasharray="3 3" />
                <line x1={arx1} y1={ary1} x2={cx} y2={42} stroke="#F87171" strokeWidth="1.5" strokeDasharray="3 3" />
              </g>
              <PullArrow keyId="pl" x1={alx2} y1={aly2} x2={alx1} y2={aly1} />
              <PullArrow keyId="pr" x1={arx2} y1={ary2} x2={arx1} y2={ary1} />
              <ResultantForceArrow
                x1={cx}
                y1={cy - 22}
                x2={cx}
                y2={40}
                labelX={cx + 38}
                labelY={48}
              />
            </>
          )}
          <AtomCircle keyId="tl" x={lx} y={ly} el={t0.el} deltaTag={profile.bondsPolar ? (outward ? 'δ⁻' : 'δ⁺') : ''} deltaPos="bottom" />
          <AtomCircle keyId="tc" x={cx} y={cy} el={profile.centerEl} deltaTag={profile.bondsPolar ? (outward ? 'δ⁺' : 'δ⁻') : ''} deltaPos="bottom" />
          <AtomCircle keyId="tr" x={rx} y={ry} el={t1.el} deltaTag={profile.bondsPolar ? (outward ? 'δ⁻' : 'δ⁺') : ''} deltaPos="bottom" />
        </g>
      );
    }

    // 4b. Bát diện đối xứng (SF₆), Lưỡng tháp tam giác (PCl₅), Vuông phẳng (XeF₄)
    if (st === 'octahedral' || st === 'trigonal_bipyramidal' || st === 'square_planar') {
      const cy = 112;
      const coords =
        st === 'octahedral'
          ? [
              { x: cx, y: 34, dp: 'top' },
              { x: cx, y: 186, dp: 'bottom' },
              { x: cx - 78, y: cy - 26, dp: 'top' },
              { x: cx + 78, y: cy - 26, dp: 'top' },
              { x: cx - 78, y: cy + 28, dp: 'bottom' },
              { x: cx + 78, y: cy + 28, dp: 'bottom' },
            ]
          : st === 'trigonal_bipyramidal'
          ? [
              { x: cx, y: 34, dp: 'top' },
              { x: cx, y: 186, dp: 'bottom' },
              { x: cx - 84, y: cy, dp: 'bottom' },
              { x: cx + 72, y: cy - 28, dp: 'top' },
              { x: cx + 72, y: cy + 28, dp: 'bottom' },
            ]
          : [
              { x: cx - 72, y: cy - 48, dp: 'top' },
              { x: cx + 72, y: cy - 48, dp: 'top' },
              { x: cx - 72, y: cy + 48, dp: 'bottom' },
              { x: cx + 72, y: cy + 48, dp: 'bottom' },
            ];
      return (
        <g>
          {st === 'square_planar' && (
            <>
              <LonePairHalo cx={cx} cy={cy - 44} count={1} />
              <LonePairHalo cx={cx} cy={cy + 44} count={1} />
            </>
          )}
          {coords.map((pt, idx) =>
            drawBondSegment(cx, cy, pt.x, pt.y, profile.terminals[idx]?.bondType || 'single', `bsym${idx}`),
          )}
          {coords.map((pt, idx) => {
            const dx = pt.x - cx;
            const dy = pt.y - cy;
            const d = Math.hypot(dx, dy) || 1;
            const ux = dx / d;
            const uy = dy / d;
            const nx = -uy;
            const ny = ux;
            const off = 11;
            return (
              <PullArrow
                key={`psym${idx}`}
                keyId={`psym${idx}`}
                x1={cx + ux * 24 + nx * off}
                y1={cy + uy * 24 + ny * off}
                x2={pt.x - ux * 22 + nx * off}
                y2={pt.y - uy * 22 + ny * off}
                showCross={false}
              />
            );
          })}
          <AtomCircle keyId="csym" x={cx} y={cy} el={profile.centerEl} deltaTag="δ⁺" deltaPos="bottom" />
          {coords.map((pt, idx) => (
            <AtomCircle
              key={`tsym${idx}`}
              keyId={`tsym${idx}`}
              x={pt.x}
              y={pt.y}
              r={17}
              el={profile.terminals[idx]?.el || 'F'}
              deltaTag="δ⁻"
              deltaPos={pt.dp}
            />
          ))}
        </g>
      );
    }

    // 4. Tam giác phẳng đối xứng (SO₃, BF₃, BCl₃) hoặc tam giác bất đối (HCHO)
    if (st === 'trigonal_planar' || st === 'trigonal_asym') {
      const cy = 118;
      const top = { x: cx, y: 42 };
      const bl = { x: cx - 76, y: 168 };
      const br = { x: cx + 76, y: 168 };
      const pts = [top, bl, br];
      const isTermPolar = (idx) => profile.terminals[idx].bondPolar !== false;
      return (
        <g>
          {pts.map((pt, idx) => drawBondSegment(cx, cy, pt.x, pt.y, profile.terminals[idx].bondType, `bt${idx}`))}
          {/* Mũi tên kéo co rõ ràng cạnh từng nhánh phân cực */}
          {isTermPolar(0) && profile.terminals[0].pullDir === 'outward' && (
            <PullArrow keyId="pt" x1={cx + 26} y1={cy - 18} x2={top.x + 26} y2={top.y + 12} />
          )}
          {isTermPolar(1) && (profile.terminals[1].pullDir === 'outward' ? (
            <PullArrow keyId="pbl" x1={cx - 32} y1={cy - 4} x2={bl.x - 14} y2={bl.y - 24} />
          ) : (
            <PullArrow keyId="pbl" x1={bl.x - 14} y1={bl.y - 24} x2={cx - 32} y2={cy - 4} />
          ))}
          {isTermPolar(2) && (profile.terminals[2].pullDir === 'outward' ? (
            <PullArrow keyId="pbr" x1={cx + 32} y1={cy - 4} x2={br.x + 14} y2={br.y - 24} />
          ) : (
            <PullArrow keyId="pbr" x1={br.x + 14} y1={br.y - 24} x2={cx + 32} y2={cy - 4} />
          ))}
          {st === 'trigonal_asym' && (
            <ResultantForceArrow
              x1={cx - 36}
              y1={cy - 14}
              x2={cx - 36}
              y2={36}
              labelX={cx - 72}
              labelY={48}
            />
          )}
          <AtomCircle keyId="c" x={cx} y={cy} el={profile.centerEl} deltaTag="δ⁺" deltaPos="bottom" />
          <AtomCircle
            keyId="t0"
            x={top.x}
            y={top.y}
            el={profile.terminals[0].el}
            deltaTag={isTermPolar(0) ? (profile.terminals[0].pullDir === 'outward' ? 'δ⁻' : 'δ⁺') : ''}
            deltaPos="top"
          />
          <AtomCircle
            keyId="t1"
            x={bl.x}
            y={bl.y}
            el={profile.terminals[1].el}
            deltaTag={isTermPolar(1) ? (profile.terminals[1].pullDir === 'outward' ? 'δ⁻' : 'δ⁺') : ''}
            deltaPos="bottom"
          />
          <AtomCircle
            keyId="t2"
            x={br.x}
            y={br.y}
            el={profile.terminals[2].el}
            deltaTag={isTermPolar(2) ? (profile.terminals[2].pullDir === 'outward' ? 'δ⁻' : 'δ⁺') : ''}
            deltaPos="bottom"
          />
        </g>
      );
    }

    // 5. Tứ diện (CCl₄, CF₄, SiCl₄, CH₄, CH₃Cl, CHCl₃)
    if (st === 'tetrahedral' || st === 'tetrahedral_asym') {
      const cy = 112;
      const pts = [
        { x: cx, y: 38, dx: 26, dy: 0 },
        { x: cx - 86, y: 152, dx: -16, dy: -22 },
        { x: cx, y: 178, dx: 24, dy: 0 },
        { x: cx + 86, y: 152, dx: 16, dy: -22 },
      ];
      const isTermPolar = (idx) => profile.terminals[idx].bondPolar !== false;
      return (
        <g>
          {pts.map((pt, idx) => drawBondSegment(cx, cy, pt.x, pt.y, 'single', `btet${idx}`))}
          {profile.bondsPolar ? (
            pts.map((pt, idx) => {
              if (!isTermPolar(idx)) return null;
              const t = profile.terminals[idx];
              const dx = pt.x - cx;
              const dy = pt.y - cy;
              const d = Math.hypot(dx, dy) || 1;
              const sx = cx + (dx / d) * 23 + pt.dx;
              const sy = cy + (dy / d) * 23 + pt.dy;
              const ex = pt.x - (dx / d) * 23 + pt.dx;
              const ey = pt.y - (dy / d) * 23 + pt.dy;
              if (t.pullDir === 'outward') {
                return <PullArrow key={`pa${idx}`} keyId={`pa${idx}`} x1={sx} y1={sy} x2={ex} y2={ey} />;
              }
              return <PullArrow key={`pa${idx}`} keyId={`pa${idx}`} x1={ex} y1={ey} x2={sx} y2={sy} />;
            })
          ) : (
            <text x={cx} y={18} textAnchor="middle" fontSize="11" fontWeight="700" fill="#64748B">
              Δχ(C–H) = 0,35 &lt; 0,4 · 4 liên kết đều không phân cực
            </text>
          )}
          {st === 'tetrahedral_asym' && profile.netDir === 'up' && (
            <ResultantForceArrow
              x1={cx - 46}
              y1={cy - 12}
              x2={cx - 46}
              y2={36}
              labelX={cx - 82}
              labelY={48}
            />
          )}
          {st === 'tetrahedral_asym' && profile.netDir === 'down' && (
            <>
              <g data-testid="tug-parallelogram-guides">
                <line x1={pts[1].x + 20} y1={pts[1].y + 8} x2={cx + 52} y2={206} stroke="#F87171" strokeWidth="1.4" strokeDasharray="3 3" />
                <line x1={pts[3].x - 10} y1={pts[3].y + 10} x2={cx + 52} y2={206} stroke="#F87171" strokeWidth="1.4" strokeDasharray="3 3" />
              </g>
              <ResultantForceArrow
                x1={cx + 52}
                y1={cy + 14}
                x2={cx + 52}
                y2={206}
                labelX={cx + 92}
                labelY={198}
              />
            </>
          )}
          <AtomCircle keyId="tc" x={cx} y={cy} el={profile.centerEl} />
          {pts.map((pt, idx) => (
            <AtomCircle
              key={`tt${idx}`}
              keyId={`tt${idx}`}
              x={pt.x}
              y={pt.y}
              el={profile.terminals[idx].el}
              deltaTag={profile.bondsPolar && isTermPolar(idx) ? (profile.terminals[idx].pullDir === 'outward' ? 'δ⁻' : 'δ⁺') : ''}
              deltaPos={idx === 0 ? 'top' : 'bottom'}
              r={17.5}
            />
          ))}
        </g>
      );
    }

    // 6. Chóp tam giác (NH₃, PCl₃, PH₃):
    //    - NH₃: 3 lực kéo H ┼──▶ N hợp lực lên trên (F_tổng ↑), cặp e tự do đặt gọn bên vai trái
    //    - PCl₃: 3 lực kéo P ┼──▶ Cl hợp lực xuống dưới (F_tổng ↓)
    if (st === 'pyramidal') {
      const outward = profile.terminals[0].pullDir === 'outward';
      const cy = outward ? 84 : 122;
      const pts = outward
        ? [
            { x: cx - 84, y: 156, dx: -18, dy: -22 },
            { x: cx - 32, y: 184, dx: -22, dy: 4 },
            { x: cx + 84, y: 156, dx: 18, dy: -22 },
          ]
        : [
            { x: cx - 78, y: 184, dx: -18, dy: -22 },
            { x: cx, y: 196, dx: 24, dy: 0 },
            { x: cx + 78, y: 184, dx: 18, dy: -22 },
          ];
      return (
        <g>
          {outward ? (
            <>
              <LonePairHalo cx={cx} cy={42} count={1} />
              <text x={cx} y={19} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#B45309">
                1 cặp e tự do trên {profile.centerEl}
              </text>
            </>
          ) : (
            <>
              <LonePairHalo cx={cx - 42} cy={cy - 24} count={1} />
              <text x={74} y={20} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#B45309">
                1 cặp e tự do trên {profile.centerEl}
              </text>
            </>
          )}
          {pts.map((pt, idx) => drawBondSegment(cx, cy, pt.x, pt.y, 'single', `bpy${idx}`))}
          {profile.bondsPolar &&
            pts.map((pt, idx) => {
              const t = profile.terminals[idx];
              const dx = pt.x - cx;
              const dy = pt.y - cy;
              const d = Math.hypot(dx, dy) || 1;
              const sx = cx + (dx / d) * 23 + pt.dx;
              const sy = cy + (dy / d) * 23 + pt.dy;
              const ex = pt.x - (dx / d) * 23 + pt.dx;
              const ey = pt.y - (dy / d) * 23 + pt.dy;
              return t.pullDir === 'outward'
                ? <PullArrow key={`py${idx}`} keyId={`py${idx}`} x1={sx} y1={sy} x2={ex} y2={ey} />
                : <PullArrow key={`py${idx}`} keyId={`py${idx}`} x1={ex} y1={ey} x2={sx} y2={sy} />;
            })}
          {profile.bondsPolar && !outward && (
            <>
              <g data-testid="tug-parallelogram-guides">
                <line x1={cx - 46} y1={cy - 34} x2={cx} y2={38} stroke="#F87171" strokeWidth="1.5" strokeDasharray="3 3" />
                <line x1={cx + 46} y1={cy - 34} x2={cx} y2={38} stroke="#F87171" strokeWidth="1.5" strokeDasharray="3 3" />
              </g>
              <ResultantForceArrow
                x1={cx}
                y1={cy - 22}
                x2={cx}
                y2={36}
                labelX={cx + 38}
                labelY={46}
              />
            </>
          )}
          {profile.bondsPolar && outward && (
            <>
              <g data-testid="tug-parallelogram-guides">
                <line x1={cx - 64} y1={164} x2={cx + 12} y2={208} stroke="#F87171" strokeWidth="1.5" strokeDasharray="3 3" />
                <line x1={cx + 66} y1={164} x2={cx + 12} y2={208} stroke="#F87171" strokeWidth="1.5" strokeDasharray="3 3" />
              </g>
              <ResultantForceArrow
                x1={cx + 12}
                y1={cy + 22}
                x2={cx + 12}
                y2={206}
                labelX={cx + 48}
                labelY={198}
              />
            </>
          )}
          <AtomCircle keyId="tc" x={cx} y={cy} el={profile.centerEl} deltaTag={profile.bondsPolar ? (outward ? 'δ⁺' : 'δ⁻') : ''} deltaPos="bottom" />
          {pts.map((pt, idx) => (
            <AtomCircle
              key={`tp${idx}`}
              keyId={`tp${idx}`}
              x={pt.x}
              y={pt.y}
              el={profile.terminals[idx].el}
              deltaTag={profile.bondsPolar ? (profile.terminals[idx].pullDir === 'outward' ? 'δ⁻' : 'δ⁺') : ''}
              deltaPos="bottom"
              r={17.5}
            />
          ))}
        </g>
      );
    }

    // 7. Phân tử 2 nguyên tử (HCl, HF, HBr, HI, CO hoặc đơn chất H₂, Cl₂...)
    if (st === 'diatomic' || st === 'diatomic_homo') {
      const cy = 122;
      const lx = 115;
      const rx = 275;
      const t = profile.terminals[0];
      return (
        <g>
          {drawBondSegment(lx, cy, rx, cy, t.bondType, 'bd1')}
          {profile.bondsPolar ? (
            <ResultantForceArrow
              x1={lx + 24}
              y1={cy - 34}
              x2={rx - 24}
              y2={cy - 34}
              labelX={cx}
              labelY={cy - 54}
              showCross
            />
          ) : (
            <text x={cx} y={cy - 34} textAnchor="middle" fontSize="11" fontWeight="700" fill="#64748B">
              Hai đầu giống hệt nhau (Δχ = 0)
            </text>
          )}
          <AtomCircle keyId="dl" x={lx} y={cy} el={profile.centerEl} deltaTag={profile.bondsPolar ? 'δ⁺' : ''} deltaPos="bottom" />
          <AtomCircle keyId="dr" x={rx} y={cy} el={t.el} deltaTag={profile.bondsPolar ? 'δ⁻' : ''} deltaPos="bottom" />
        </g>
      );
    }

    return (
      <g>
        <rect x={36} y={56} width={318} height={106} rx={16} fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" strokeDasharray="5 4" />
        <text x={cx} y={102} textAnchor="middle" fontSize="17" fontWeight="800" fill="#1B263B">
          {profile.formula}
        </text>
        <text x={cx} y={128} textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#475569">
          {profile.deltaChi}
        </text>
      </g>
    );
  };

  // Cột bên phải hoàn toàn tách biệt: "Tổng lực kéo ↓" + pill kết luận gọn
  const rx = 478;
  const ry = 104;
  return (
    <svg
      viewBox="0 0 568 232"
      data-testid="lewis-tug-svg"
      className={`w-full h-auto bg-white rounded-xl border border-slate-200 ${compact ? 'max-h-[200px]' : 'max-h-[260px]'}`}
    >
      <defs>
        <marker id="tug-orange-arr" viewBox="0 0 12 12" refX="9.5" refY="6" markerWidth="6.5" markerHeight="6.5" orient="auto">
          <path d="M 1 1.5 L 11 6 L 1 10.5 L 3.4 6 z" fill="#EA580C" />
        </marker>
        <marker id="tug-resultant-red-arr" viewBox="0 0 12 12" refX="9" refY="6" markerWidth="6.8" markerHeight="6.8" orient="auto">
          <path d="M 1 1.5 L 11 6 L 1 10.5 L 3.2 6 z" fill="#DC2626" />
        </marker>
        <marker id="tug-dative-arr" viewBox="0 0 12 12" refX="9.5" refY="6" markerWidth="6.5" markerHeight="6.5" orient="auto">
          <path d="M 1 1.5 L 11 6 L 1 10.5 L 3.4 6 z" fill="#2563EB" />
        </marker>
        <marker id="tug-net-arr" viewBox="0 0 12 12" refX="9" refY="6" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M 1 1.5 L 11 6 L 1 10.5 L 3.2 6 z" fill="#DC2626" />
        </marker>
      </defs>

      {renderMoleculeZone()}

      {/* Huy hiệu triệt tiêu đối xứng gọn dưới khung phân tử không phân cực */}
      {isNonPolarMol && (
        <g data-testid="tug-zero-sum-badge">
          <rect
            x={cx - 102}
            y={204}
            width={204}
            height={22}
            rx={11}
            fill="#F0FDFA"
            stroke="#14B8A6"
            strokeWidth="1.3"
          />
          <text x={cx} y={219} textAnchor="middle" fontSize="11" fontWeight="800" fill="#0F766E">
            ΣF = 0 (Triệt tiêu đối xứng)
          </text>
        </g>
      )}

      {/* Vách ngăn tách cột bên phải */}
      <line x1={386} y1={16} x2={386} y2={216} stroke="#E2E8F0" strokeWidth="1.5" strokeDasharray="4 4" />

      {/* Cột riêng: Tổng lực kéo + Badge kết luận gọn */}
      <rect x={398} y={20} width={156} height={192} rx={14} fill={isNonPolarMol ? '#F0FDFA' : '#FFF7ED'} stroke={isNonPolarMol ? '#99F6E4' : '#FED7AA'} strokeWidth="1.5" />
      <text x={rx} y={44} textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#1B263B">
        Tổng lực kéo
      </text>

      {profile.netDir === 'zero' && (
        <g>
          <circle cx={rx} cy={92} r={24} fill="#FFFFFF" stroke="#0D9488" strokeWidth="2.2" />
          <text x={rx} y={99} textAnchor="middle" fontSize="20" fontWeight="900" fill="#0F766E">
            = 0
          </text>
        </g>
      )}
      {profile.netDir === 'down' && (
        <g>
          <line x1={rx} y1={62} x2={rx} y2={116} stroke="#E84A27" strokeWidth="4" strokeLinecap="round" markerEnd="url(#tug-net-arr)" />
          <text x={rx} y={136} textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#C2410C">
            Tổng lực kéo ↓
          </text>
        </g>
      )}
      {profile.netDir === 'up' && (
        <g>
          <line x1={rx} y1={118} x2={rx} y2={64} stroke="#E84A27" strokeWidth="4" strokeLinecap="round" markerEnd="url(#tug-net-arr)" />
          <text x={rx} y={136} textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#C2410C">
            Tổng lực kéo ↑
          </text>
        </g>
      )}
      {profile.netDir === 'right' && (
        <g>
          <line x1={rx - 30} y1={92} x2={rx + 30} y2={92} stroke="#E84A27" strokeWidth="4" strokeLinecap="round" markerEnd="url(#tug-net-arr)" />
          <text x={rx} y={132} textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#C2410C">
            Tổng lực kéo →
          </text>
        </g>
      )}

      {/* Badge kết luận gọn vừa khung, 100% dùng "KHÔNG phân cực" hoặc "PHÂN CỰC" */}
      <rect
        x={408}
        y={162}
        width={136}
        height={32}
        rx={10}
        fill={isNonPolarMol ? '#0D9488' : '#E84A27'}
      />
      <text x={rx} y={182.5} textAnchor="middle" fontSize="12" fontWeight="800" fill="#FFFFFF">
        {profile.conclusion}
      </text>
    </svg>
  );
}

/**
 * Panel "Lực kéo co nội phân tử" tích hợp thẳng vào khối bảng vẽ Tab 1 (không tách trang rời).
 */
export default function LewisPolarityPanel({
  activeFormula,
  activeMolMeta = null,
  previewFormula = null,
  comparePairId = null,
  onSelectTrapFormula,
  onSelectComparePair,
  onResetToActiveMol,
  onCompareLayoutChange,
}) {
  const [activeGroupId, setActiveGroupId] = useState(null);
  const [isolatedFormula, setIsolatedFormula] = useState(null);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [zoomPct, setZoomPct] = useState(100);
  const [showCompareDrawer, setShowCompareDrawer] = useState(false);
  const effectiveFormula = previewFormula || activeFormula || 'CO₂';
  const effectiveMeta = previewFormula ? null : activeMolMeta;
  const profile = resolveTugOfWarProfile(effectiveFormula, effectiveMeta);

  const activeComparison = comparePairId
    ? TUG_COMPARISON_PAIRS.find((p) => p.id === comparePairId) || null
    : null;
  const activeGroup =
    !activeComparison && activeGroupId
      ? TUG_COMPARISON_GROUPS.find((g) => g.id === activeGroupId) || null
      : null;
  const isolatedProfile =
    activeGroup && isolatedFormula ? resolveTugOfWarProfile(isolatedFormula) : null;
  const shown = isolatedProfile || profile;
  const isMultiCompareView = Boolean(activeComparison || (activeGroup && !isolatedProfile));

  useEffect(() => {
    onCompareLayoutChange?.(isMultiCompareView);
  }, [isMultiCompareView, onCompareLayoutChange]);

  useEffect(() => () => {
    onCompareLayoutChange?.(false);
  }, [onCompareLayoutChange]);

  const changeZoom = (delta) =>
    setZoomPct((z) => Math.min(160, Math.max(85, z + delta)));

  const renderGroupCards = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 min-w-0 box-border">
      {activeGroup.formulas.map((f) => {
        const itemProfile = resolveTugOfWarProfile(f);
        return (
          <div
            key={f}
            data-testid={`tug-group-card-${f}`}
            onClick={() => setIsolatedFormula(f)}
            className="min-w-0 box-border bg-white rounded-xl border border-slate-200 hover:border-[#E84A27] p-3 space-y-2 cursor-pointer transition"
          >
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <span className="text-sm font-extrabold text-[#1B263B]">
                {itemProfile.formula} ({itemProfile.name})
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-[11px] font-extrabold whitespace-nowrap ${
                  itemProfile.isPolar
                    ? 'bg-orange-100 text-[#C2410C]'
                    : 'bg-teal-100 text-teal-800'
                }`}
              >
                {itemProfile.conclusion}
              </span>
            </div>
            <TugSvgDiagram profile={itemProfile} compact />
            <div className="text-xs text-slate-700 bg-slate-50 rounded-lg px-2 py-1.5 border border-slate-200">
              <b>2 bước:</b> {itemProfile.step1Answer} · {itemProfile.step2Answer}.
            </div>
            <button
              type="button"
              data-testid={`tug-isolate-${f}`}
              onClick={(e) => {
                e.stopPropagation();
                setIsolatedFormula(f);
              }}
              className="px-2.5 py-1 rounded-lg bg-indigo-50 border border-indigo-200 text-[11px] font-bold text-indigo-900 hover:bg-indigo-100 cursor-pointer"
            >
              🔍 Xem riêng
            </button>
          </div>
        );
      })}
    </div>
  );

  return (
    <div
      data-testid="lewis-tug-panel"
      className="bg-slate-50 border border-slate-200 rounded-2xl p-3 sm:p-4 space-y-3 shadow-xs"
    >
      {/* Dòng chú thích quy ước chiều mũi tên kéo e */}
      <div
        data-testid="tug-arrow-convention"
        className="rounded-xl bg-white border border-orange-200 px-3 py-1.5 text-xs font-semibold text-[#1B263B] flex flex-wrap items-center gap-x-3 gap-y-1"
      >
        <span>
          <b className="text-[#EA580C]">Quy ước:</b> {TUG_ARROW_CONVENTION_NOTE}
        </span>
        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#B91C1C]">
          <span className="inline-block w-3.5 h-1 rounded-full bg-[#DC2626]" />
          Mũi tên đỏ: Vector tổng hợp lực F_tổng
        </span>
      </div>

      {/* Dòng đầu gọn: tiêu đề chất hiện tại + nút mở bảng "So sánh chất khác" (mặc định đóng) */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs sm:text-sm font-extrabold text-[#1B263B]">
            🧲 Lực kéo co nội phân tử ({profile.formula})
          </span>
          {previewFormula && activeFormula && previewFormula !== activeFormula && (
            <button
              type="button"
              onClick={() => {
                setActiveGroupId(null);
                onResetToActiveMol();
              }}
              className="px-2.5 py-1 rounded-lg text-xs font-bold bg-orange-50 text-[#C93C1B] border border-orange-300 hover:bg-orange-100 cursor-pointer"
            >
              Về chất đang vẽ ({activeFormula})
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {activeGroup && (
            <button
              type="button"
              data-testid="tug-group-zoom-btn"
              onClick={() => {
                setZoomPct(100);
                setZoomOpen(true);
              }}
              className="px-2.5 py-1 rounded-xl text-xs font-extrabold border border-[#C93C1B] bg-white text-[#C93C1B] hover:bg-orange-50 cursor-pointer transition"
            >
              🔍 Phóng to toàn màn hình
            </button>
          )}
          <button
            type="button"
            data-testid="tug-compare-drawer-btn"
            onClick={() => setShowCompareDrawer((v) => !v)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition ${
              showCompareDrawer
                ? 'bg-[#1B263B] text-white border-[#1B263B]'
                : 'bg-white text-[#1B263B] border-slate-300 hover:bg-slate-100'
            }`}
          >
            {showCompareDrawer ? 'Thu gọn so sánh ▲' : 'So sánh chất khác ▾'}
          </button>
        </div>
      </div>

      {showCompareDrawer && (
        <div data-testid="tug-compare-drawer" className="space-y-2 pb-2 border-b border-slate-200">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-bold text-slate-600 mr-1">Chất mẫu:</span>
            {TUG_QUICK_TRAP_FORMULAS.map((f) => {
              const active = !activeComparison && !activeGroup && profile.formula === f;
              return (
                <button
                  key={f}
                  type="button"
                  data-testid={`tug-trap-${f}`}
                  onClick={() => {
                    setActiveGroupId(null);
                    onSelectTrapFormula(f);
                  }}
                  className={`px-2 py-0.5 rounded-lg text-xs font-bold border cursor-pointer transition ${
                    active
                      ? 'bg-[#1B263B] text-white border-[#1B263B]'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                  }`}
                >
                  {f}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {TUG_COMPARISON_PAIRS.map((pair) => {
              const isOn = comparePairId === pair.id;
              return (
                <button
                  key={pair.id}
                  type="button"
                  data-testid={`tug-compare-${pair.id}`}
                  onClick={() => {
                    setActiveGroupId(null);
                    onSelectComparePair(isOn ? null : pair.id);
                  }}
                  className={`px-2.5 py-1 rounded-xl text-xs font-extrabold border cursor-pointer transition ${
                    isOn
                      ? 'bg-[#C93C1B] text-white border-[#C93C1B]'
                      : 'bg-orange-50 text-[#9A3412] border-orange-300 hover:bg-orange-100'
                  }`}
                >
                  So sánh {pair.label}
                </button>
              );
            })}
            {TUG_COMPARISON_GROUPS.map((grp) => {
              const isOn = activeGroup?.id === grp.id;
              return (
                <button
                  key={grp.id}
                  type="button"
                  data-testid={`tug-group-${grp.id}`}
                  onClick={() => {
                    if (comparePairId) onSelectComparePair(null);
                    setIsolatedFormula(null);
                    setActiveGroupId(isOn ? null : grp.id);
                  }}
                  className={`px-2.5 py-1 rounded-xl text-xs font-extrabold border cursor-pointer transition ${
                    isOn
                      ? 'bg-[#1B263B] text-white border-[#1B263B]'
                      : 'bg-indigo-50 text-indigo-900 border-indigo-200 hover:bg-indigo-100'
                  }`}
                >
                  ⚖️ {grp.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Nếu đang chọn Hợp chất ion, Ion đa nguyên tử, hoặc chất chưa có dữ liệu kéo co */}
      {profile.isIonicCompound && !activeComparison && !activeGroup ? (
        <div
          data-testid="lewis-tug-ionic-notice"
          className="bg-violet-50 border border-violet-200 rounded-xl px-3 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-violet-900"
        >
          <span className="font-bold">⚡ {profile.message}.</span>
        </div>
      ) : profile.isPolyatomicIon && !activeComparison && !activeGroup ? (
        <div
          data-testid="lewis-tug-polyion-notice"
          className="bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-3 text-sm font-semibold text-amber-950"
        >
          {profile.formula}: <b>{profile.message}</b>.
        </div>
      ) : profile.isUnsupportedTug && !activeComparison && !activeGroup ? (
        <div
          data-testid="lewis-tug-unsupported-notice"
          className="bg-white border border-slate-200 rounded-xl px-3.5 py-3 text-sm font-semibold text-slate-700"
        >
          {profile.formula}: {profile.message}.
        </div>
      ) : activeComparison ? (
        /* Chế độ So sánh nhanh (CO₂ vs SO₂ hoặc SO₂ vs SO₃) */
        <div data-testid="tug-compare-view" className="space-y-2.5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {[activeComparison.left, activeComparison.right].map((f) => {
              const itemProfile = resolveTugOfWarProfile(f);
              return (
                <div key={f} className="bg-white rounded-xl border border-slate-200 p-2.5 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-extrabold text-[#1B263B]">
                      {itemProfile.formula} ({itemProfile.name})
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-extrabold whitespace-nowrap ${
                        itemProfile.isPolar
                          ? 'bg-orange-100 text-[#C2410C]'
                          : 'bg-teal-100 text-teal-800'
                      }`}
                    >
                      {itemProfile.conclusion}
                    </span>
                  </div>
                  <TugSvgDiagram profile={itemProfile} compact />
                  <div className="text-xs text-slate-700 bg-slate-50 rounded-lg px-2.5 py-1.5 border border-slate-200">
                    <b>Mẹo 2 bước:</b> {itemProfile.step1Answer} · {itemProfile.step2Answer}.
                  </div>
                </div>
              );
            })}
          </div>
          <div className="bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 text-xs text-amber-950 font-semibold">
            💡 Điểm mấu chốt: {activeComparison.summary}
          </div>
        </div>
      ) : activeGroup && !isolatedProfile ? (
        /* Chế độ So sánh nhóm 3–4 phân tử: lưới 2 cột rộng thoáng */
        <div data-testid="tug-group-compare-view" className="space-y-2.5">
          {renderGroupCards()}
          <div className="bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 text-xs text-amber-950 font-semibold">
            💡 Điểm mấu chốt ({activeGroup.formulas.join(' · ')}): {activeGroup.summary}
          </div>
        </div>
      ) : (
        /* Chế độ Kéo co đơn chất/phân tử chi tiết */
        <div className="space-y-2.5">
          {isolatedProfile && (
            <button
              type="button"
              data-testid="tug-back-to-group-btn"
              onClick={() => setIsolatedFormula(null)}
              className="px-3 py-1 rounded-xl bg-[#1B263B] text-white text-[11px] font-extrabold hover:bg-slate-800 cursor-pointer"
            >
              ← Quay lại nhóm so sánh
            </button>
          )}
          <TugSvgDiagram profile={shown} />

          {/* Phân tích 2 tầng + Mẹo 2 bước Hóa 10 (không dùng VSEPR) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5 text-xs">
            <div className="bg-white rounded-xl border border-slate-200 p-2.5 space-y-1.5">
              <div className="font-extrabold text-[#1B263B]">
                Phân biệt 2 tầng ({shown.formula}):
              </div>
              <div className="text-slate-700">
                <span className="font-bold text-[#E84A27]">Tầng 1 — Liên kết ({shown.bondPairLabel}):</span>{' '}
                {shown.chiNote} →{' '}
                {/\d/.test(String(shown.deltaChi)) ? (
                  <>
                    Δχ = <b>{shown.deltaChi}</b>
                  </>
                ) : (
                  <b>{shown.deltaChi}</b>
                )}{' '}
                (
                <span className="font-bold">
                  {shown.bondsPolar ? 'từng liên kết PHÂN CỰC' : 'từng liên kết KHÔNG phân cực'}
                </span>
                ).
              </div>
              <div className="text-slate-700">
                <span className="font-bold text-[#1B263B]">Tầng 2 — Cả phân tử:</span>{' '}
                {shown.pullDirectionText} →{' '}
                <span className={`font-extrabold ${shown.isPolar ? 'text-[#C2410C]' : 'text-teal-700'}`}>
                  {shown.conclusion}
                </span>
                .
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-2.5 space-y-1.5">
              <div className="font-extrabold text-[#1B263B]">
                Mẹo 2 bước Hóa 10 cơ bản:
              </div>
              <div className="text-slate-700">
                <span className="font-bold text-slate-900">{TUG_TWO_LAYER_RULE.checklistStep1Title}:</span>{' '}
                {shown.step1Answer}.
              </div>
              <div className="text-slate-700">
                <span className="font-bold text-slate-900">{TUG_TWO_LAYER_RULE.checklistStep2Title}:</span>{' '}
                {shown.step2Answer}.
              </div>
              {shown.specialNote && (
                <div className="bg-amber-50 border border-amber-200 rounded-lg px-2 py-1 text-[11.5px] text-amber-950 font-semibold">
                  📌 {shown.specialNote}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal phóng to toàn màn hình nhóm so sánh + bộ điều khiển Zoom */}
      {zoomOpen && activeGroup && (
        <div
          role="dialog"
          aria-modal="true"
          data-testid="tug-group-zoom-modal"
          onClick={() => setZoomOpen(false)}
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl border-2 border-slate-200 shadow-2xl w-full max-w-6xl max-h-[94vh] flex flex-col p-4 sm:p-5 gap-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-base sm:text-lg font-black text-[#1B263B]">
                ⚖️ {activeGroup.label}
              </h4>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  data-testid="tug-zoom-out"
                  onClick={() => changeZoom(-15)}
                  className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 font-extrabold text-[#1B263B] cursor-pointer"
                >
                  −
                </button>
                <span data-testid="tug-zoom-pct" className="min-w-[52px] text-center text-xs font-mono font-bold text-[#1B263B]">
                  {zoomPct}%
                </span>
                <button
                  type="button"
                  data-testid="tug-zoom-in"
                  onClick={() => changeZoom(15)}
                  className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 font-extrabold text-[#1B263B] cursor-pointer"
                >
                  +
                </button>
                <button
                  type="button"
                  data-testid="tug-zoom-fit"
                  onClick={() => setZoomPct(100)}
                  className="px-2.5 h-8 rounded-lg bg-orange-50 border border-orange-200 text-[11px] font-bold text-[#C2410C] hover:bg-orange-100 cursor-pointer"
                >
                  Vừa khung
                </button>
                <button
                  type="button"
                  data-testid="tug-zoom-close"
                  onClick={() => setZoomOpen(false)}
                  className="px-3 h-8 rounded-lg bg-[#1B263B] text-white text-xs font-extrabold hover:bg-slate-800 cursor-pointer"
                >
                  Đóng ✕
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-auto rounded-2xl bg-slate-50 border border-slate-200 p-3">
              <div
                data-testid="tug-zoom-content"
                style={{
                  transform: `scale(${zoomPct / 100})`,
                  transformOrigin: 'top left',
                  width: `${10000 / zoomPct}%`,
                }}
                className="space-y-3"
              >
                {renderGroupCards()}
                <div className="bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 text-xs text-amber-950 font-semibold">
                  💡 Điểm mấu chốt: {activeGroup.summary}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
