import React, { useId } from 'react';
import {
  CHEM_INK,
  LUC,
  RAD,
  STANDARD_BOND_ANGLES_DEG,
  computeBentCoords2D,
  getAtomStyle,
} from '../../config/chemVisualPalette';
import { MAU_E } from '../../data/kho/hoatHoaLienKet';

/**
 * Chuẩn hóa ID sinh từ React useId() thành định dạng an toàn cho url(#id) trong SVG.
 */
export function useSvgUid(prefix = 'cg') {
  const raw = useId();
  return `${prefix}_${raw.replace(/[^a-zA-Z0-9_-]/g, '')}`;
}

/**
 * Quả cầu nguyên tử có ánh sáng chuẩn từ góc trên bên trái (cx=0.34, cy=0.3, r=0.78).
 * Dùng useId() nên không bao giờ trùng gradient id giữa nhiều SVG trên cùng trang.
 */
export function AtomBall({ x, y, r, element = 'C', label, fontSize, stroke = null, strokeWidth = 0 }) {
  const gradId = useSvgUid('ball');
  const style = getAtomStyle(element);
  const shownLabel = label === undefined ? element : label;
  const textSize = fontSize ?? Math.max(13, Math.round(r * 0.72));

  return (
    <g>
      <defs>
        <radialGradient id={gradId} cx="0.34" cy="0.3" r="0.78">
          <stop offset="0" stopColor={style.lt} />
          <stop offset="0.45" stopColor={style.c} />
          <stop offset="1" stopColor={style.dk} />
        </radialGradient>
      </defs>
      <circle
        cx={x}
        cy={y}
        r={r}
        fill={`url(#${gradId})`}
        stroke={stroke || undefined}
        strokeWidth={stroke ? strokeWidth || 1.4 : undefined}
      />
      {shownLabel ? (
        <text
          x={x}
          y={y}
          dy="0.35em"
          textAnchor="middle"
          fontSize={textSize}
          fontWeight="700"
          fill={style.tx}
          fontFamily='"Inter Variable", Inter, system-ui, sans-serif'
        >
          {shownLabel}
        </text>
      ) : null}
    </g>
  );
}

/**
 * Thanh liên kết đơn / đôi / ba có khối sáng (cùng màu xám cho liên kết đôi và ba).
 */
export function BondStick({ x1, y1, x2, y2, order = 1, width = 7 }) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const count = Math.max(1, Math.min(3, Number(order) || 1));
  const strokeW = count === 3 ? Math.max(3, width * 0.52) : count === 2 ? Math.max(3.6, width * 0.64) : width;
  const gap = strokeW * 1.65;

  return (
    <g>
      {Array.from({ length: count }, (_, idx) => {
        const offset = (idx - (count - 1) / 2) * gap;
        const ax = x1 + nx * offset;
        const ay = y1 + ny * offset;
        const bx = x2 + nx * offset;
        const by = y2 + ny * offset;
        return (
          <g key={idx}>
            <path
              d={`M${ax} ${ay}L${bx} ${by}`}
              stroke="#7C8AA0"
              strokeWidth={strokeW}
              strokeLinecap="round"
            />
            <path
              d={`M${ax} ${ay - strokeW * 0.18}L${bx} ${by - strokeW * 0.18}`}
              stroke="#D5DDE8"
              strokeWidth={strokeW * 0.35}
              strokeLinecap="round"
            />
          </g>
        );
      })}
    </g>
  );
}

/**
 * Hạt electron tròn có viền trắng nổi bật.
 */
export function ElectronDot({ x, y, r = 4.5, fill = CHEM_INK.e, ...rest }) {
  return <circle cx={x} cy={y} r={r} fill={fill} stroke="#FFFFFF" strokeWidth="1.3" {...rest} />;
}

/**
 * Thùy cặp electron tự do màu vàng kèm hai chấm electron bên trong.
 */
export function LonePairLobe({ cx, cy, angleDeg = 0, rx = 15, ry = 11, dotOffset = 6, dotColor = MAU_E.O }) {
  const t = angleDeg * RAD;
  const nx = -Math.sin(t) * dotOffset;
  const ny = Math.cos(t) * dotOffset;
  return (
    <g>
      <ellipse
        cx={cx}
        cy={cy}
        rx={rx}
        ry={ry}
        transform={`rotate(${angleDeg} ${cx} ${cy})`}
        fill={CHEM_INK.vang}
        fillOpacity="0.45"
        stroke="#B98A0C"
        strokeWidth="1.2"
      />
      <circle cx={cx + nx} cy={cy + ny} r="3.1" fill={dotColor} stroke="#FFFFFF" strokeWidth="0.9" />
      <circle cx={cx - nx} cy={cy - ny} r="3.1" fill={dotColor} stroke="#FFFFFF" strokeWidth="0.9" />
    </g>
  );
}

/**
 * Nét liên kết hydrogen chuẩn lớp 10 (LUC.hb): ĐỎ (#D61F1F), nét đứt, dày (4.5, "8 6").
 */
export function HBondLine({ x1, y1, x2, y2, strokeWidth = LUC.hb.day }) {
  return (
    <path
      className="hb"
      data-force-kind="hb"
      d={`M${x1} ${y1}L${x2} ${y2}`}
      stroke={LUC.hb.mau}
      strokeWidth={strokeWidth}
      strokeDasharray={LUC.hb.dut}
      fill="none"
    />
  );
}

/**
 * Nét lực van der Waals chuẩn lớp 10 (LUC.vdw): XANH DƯƠNG (#1D4ED8), nét đứt, mảnh hơn rõ rệt (2.4, "5 5").
 */
export function VdwLine({ x1, y1, x2, y2, strokeWidth = LUC.vdw.day }) {
  return (
    <path
      className="vdw"
      data-force-kind="vdw"
      d={`M${x1} ${y1}L${x2} ${y2}`}
      stroke={LUC.vdw.mau}
      strokeWidth={strokeWidth}
      strokeDasharray={LUC.vdw.dut}
      fill="none"
    />
  );
}

/**
 * Đường dựng hình không gian (LUC.khung): TÍM (#7C5CBF), nét đứt mảnh nhất (2, "6 6"), không phải liên kết.
 */
export function GuideLine({ x1, y1, x2, y2, strokeWidth = LUC.khung.day }) {
  return (
    <path
      className="khung"
      data-force-kind="khung"
      d={`M${x1} ${y1}L${x2} ${y2}`}
      stroke={LUC.khung.mau}
      strokeWidth={strokeWidth}
      strokeDasharray={LUC.khung.dut}
      fill="none"
    />
  );
}

/**
 * Nhãn điện tích riêng phần δ+ (xanh dương) hoặc δ− (đỏ) theo hàm nhanDau() trong hinh-mau-2.js.
 */
export function NhanDau({ x, y, sign = '+' }) {
  const isPos = sign === '+';
  return (
    <g>
      <rect
        x={x - 17}
        y={y - 12}
        width={34}
        height={24}
        rx={12}
        fill={isPos ? CHEM_INK.xanh : '#C5281C'}
      />
      <text
        x={x}
        y={y + 5}
        textAnchor="middle"
        fontSize={15}
        fontWeight={700}
        fill="#FFFFFF"
        fontFamily='"Inter Variable", Inter, system-ui, sans-serif'
      >
        {isPos ? 'δ+' : 'δ−'}
      </text>
    </g>
  );
}

/**
 * Ô nền chữ nhật bo góc chuẩn (hàm o trong hinh-mau-2.js).
 */
export function SvgCardBox({ x, y, w, h, fill = '#FFFFFF', stroke = '#CBD5E1', rx = 10 }) {
  return <rect x={x} y={y} width={w} height={h} rx={rx} fill={fill} stroke={stroke} strokeWidth={1.5} />;
}

/**
 * Đường cong mượt 61 điểm (hàm duong trong hinh-mau-2.js).
 */
export function SmoothCurve({ fn, a, b, color = CHEM_INK.navy, dash = '', strokeWidth = 3, dataMorseCurve = false }) {
  const d = Array.from({ length: 61 }, (_, i) => {
    const x = a + ((b - a) * i) / 60;
    return `${i ? ' L ' : 'M '}${x.toFixed(1)} ${fn(x).toFixed(1)}`;
  }).join('');
  return (
    <path
      d={d}
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinejoin="round"
      strokeDasharray={dash || undefined}
      data-morse-curve={dataMorseCurve ? 'true' : undefined}
    />
  );
}

/**
 * Đường gióng nét đứt xám (hàm net trong hinh-mau-2.js).
 */
export function DashedGuidePath({ d, stroke = '#94A3B8', strokeWidth = 1.5, dash = '4 4' }) {
  return <path d={d} fill="none" stroke={stroke} strokeWidth={strokeWidth} strokeDasharray={dash} />;
}

/**
 * Hàng chú thích đặt ngoài vùng đường cong đồ thị (hàm chuThich trong hinh-mau-2.js).
 */
export function ChartLegendRow({ y, items = [] }) {
  return (
    <g>
      {items.map(([x, label, color, dashed], idx) => (
        <g key={`${x}-${idx}`}>
          <path
            d={`M${x} ${y - 5}h28`}
            stroke={color}
            strokeWidth={3}
            strokeDasharray={dashed ? '7 5' : undefined}
          />
          <text
            x={x + 36}
            y={y}
            textAnchor="start"
            fontSize={15}
            fontWeight={600}
            fill={color}
            fontFamily='"Inter Variable", Inter, system-ui, sans-serif'
          >
            {label}
          </text>
        </g>
      ))}
    </g>
  );
}

/**
 * Cặp trục đồ thị 2D chuẩn với mũi tên mt (hàm truc2 trong hinh-mau-2.js).
 */
export function ChartAxes2D({ w, h, xLabel, yLabel }) {
  return (
    <g>
      <ChemArrow x1={34} y1={h - 32} x2={34} y2={12} color={CHEM_INK.phu} />
      <ChemArrow x1={34} y1={h - 32} x2={w - 8} y2={h - 32} color={CHEM_INK.phu} />
      <text
        x={46}
        y={22}
        textAnchor="start"
        fontSize={15}
        fontWeight={600}
        fill={CHEM_INK.phu}
        fontFamily='"Inter Variable", Inter, system-ui, sans-serif'
      >
        {yLabel}
      </text>
      <text
        x={w - 10}
        y={h - 10}
        textAnchor="end"
        fontSize={15}
        fontWeight={500}
        fill={CHEM_INK.phu}
        fontFamily='"Inter Variable", Inter, system-ui, sans-serif'
      >
        {xLabel}
      </text>
    </g>
  );
}

/**
 * Nhãn Δ_rH°_298 hoặc Δ_fH°_298 dùng chỉ số dưới thật (hàm dH / sb trong hinh-mau-2.js).
 */
export function DeltaHTspan({ sub = 'r' }) {
  return (
    <>
      Δ
      <tspan dy="4" fontSize="70%">
        {sub}
      </tspan>
      <tspan dy="-4">{'\u200B'}</tspan>
      H°
      <tspan dy="4" fontSize="70%">
        298
      </tspan>
      <tspan dy="-4">{'\u200B'}</tspan>
    </>
  );
}

/**
 * Mũi tên vector đầu nhọn đều (chuyển từ hàm mt trong file mẫu).
 */
export function ChemArrow({ x1, y1, x2, y2, color = CHEM_INK.navy, strokeWidth = 2.4, headLen = 11 }) {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const shaftEndX = x2 - (headLen - 3) * Math.cos(angle);
  const shaftEndY = y2 - (headLen - 3) * Math.sin(angle);
  const p1x = x2 - headLen * Math.cos(angle + 0.45);
  const p1y = y2 - headLen * Math.sin(angle + 0.45);
  const p2x = x2 - headLen * Math.cos(angle - 0.45);
  const p2y = y2 - headLen * Math.sin(angle - 0.45);
  return (
    <g>
      <path
        d={`M${x1} ${y1}L${shaftEndX.toFixed(1)} ${shaftEndY.toFixed(1)}`}
        stroke={color}
        strokeWidth={strokeWidth}
        fill="none"
      />
      <path
        d={`M${x2} ${y2}L${p1x.toFixed(1)} ${p1y.toFixed(1)}L${p2x.toFixed(1)} ${p2y.toFixed(1)}Z`}
        fill={color}
      />
    </g>
  );
}

/**
 * Nhãn chữ chuẩn Inter tối thiểu 13 px.
 */
export function ChemSvgLabel({
  x,
  y,
  children,
  anchor = 'middle',
  size = 15.5,
  weight = 600,
  fill = CHEM_INK.navy,
  ...rest
}) {
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      fontSize={Math.max(15.5, size)}
      fontWeight={weight}
      fill={fill}
      fontFamily='"Inter Variable", Inter, system-ui, sans-serif'
      {...rest}
    >
      {children}
    </text>
  );
}

/**
 * Các lớp vỏ electron và hạt electron (chuyển từ hàm vo trong file mẫu).
 */
export function ElectronShells2D({ x, y, radii = [], counts = [], color = '#7C5CE0', electronColor = null, outerOffsetRad = 0 }) {
  const eColor = electronColor || color;
  return (
    <g>
      {radii.map((r, i) => (
        <circle
          key={`shell-${i}`}
          cx={x}
          cy={y}
          r={r}
          fill={i === 0 ? `${color}14` : 'none'}
          stroke={color}
          strokeOpacity="0.55"
          strokeWidth="1.6"
        />
      ))}
      {radii.map((r, i) => {
        const count = counts[i] || 0;
        const isOuter = i === radii.length - 1;
        return Array.from({ length: count }, (_, k) => {
          const g = (k / count) * 2 * Math.PI + (isOuter ? outerOffsetRad : 0);
          return (
            <ElectronDot
              key={`e-${i}-${k}`}
              x={x + r * Math.cos(g)}
              y={y + r * Math.sin(g)}
              fill={eColor}
              fillOpacity={isOuter ? 1 : 0.45}
            />
          );
        });
      })}
    </g>
  );
}

/**
 * Phân tử nước 2D có góc H–O–H đúng 104,5° tính bằng hàm, kèm 2 cặp electron tự do.
 */
export function WaterMolecule2D({
  x,
  y,
  rotateDeg = 0,
  bondLen = 46,
  oxygenR = 22,
  hydrogenR = 14,
  showLonePairs = true,
}) {
  const hydrogens = computeBentCoords2D(x, y, bondLen, STANDARD_BOND_ANGLES_DEG.H2O, rotateDeg);
  const lpOffsets = showLonePairs
    ? [-54, 54].map((g) => {
        const deg = rotateDeg + 180 + g;
        const t = deg * RAD;
        return { cx: x + 30 * Math.cos(t), cy: y + 30 * Math.sin(t), deg };
      })
    : [];

  return (
    <g>
      {lpOffsets.map((lp, i) => (
        <LonePairLobe key={`lp-${i}`} cx={lp.cx} cy={lp.cy} angleDeg={lp.deg} />
      ))}
      {hydrogens.map((p, i) => (
        <BondStick key={`b-${i}`} x1={x} y1={y} x2={p[0]} y2={p[1]} />
      ))}
      <AtomBall x={x} y={y} r={oxygenR} element="O" />
      {hydrogens.map((p, i) => (
        <AtomBall key={`h-${i}`} x={p[0]} y={p[1]} r={hydrogenR} element="H" />
      ))}
    </g>
  );
}

/**
 * Ống nghiệm chuẩn thủy tinh có vệt sáng, mặt chất lỏng cong, kết tủa có hạt, clipPath theo useId().
 * Chuyển trực tiếp từ hàm ong() trong file mẫu hinh-mau.html.
 */
export function ChemTestTube({ x = 0, y = 0, label, layers = [], precipitateColor = null }) {
  const clipId = useSvgUid('tube');
  const tubePath = 'M22 18V128A23 23 0 0 0 68 128V18Z';
  const totalHeight = layers.reduce((sum, l) => sum + (l[1] || 0), 0);
  let curY = 151 - totalHeight;

  const layerEls = layers.map(([color, height], idx) => {
    const layerTop = curY;
    curY += height;
    return (
      <g key={`layer-${idx}`}>
        <rect x="20" y={layerTop} width="50" height={height + 1} fill={color} />
        <ellipse
          cx="45"
          cy={layerTop}
          rx="23"
          ry="4.5"
          fill={color}
          stroke={CHEM_INK.kinh}
          strokeOpacity="0.45"
        />
      </g>
    );
  });

  const grains = [
    [30, 128],
    [40, 134],
    [52, 127],
    [60, 134],
    [46, 143],
    [34, 139],
  ];

  return (
    <g transform={`translate(${x} ${y})`}>
      <defs>
        <clipPath id={clipId}>
          <path d={tubePath} />
        </clipPath>
      </defs>
      <path d={tubePath} fill="#FFFFFF" fillOpacity="0.55" />
      <g clipPath={`url(#${clipId})`}>
        {layerEls}
        {precipitateColor && (
          <g>
            <path
              d="M18 124Q30 114 45 120T72 118V156H18Z"
              fill={precipitateColor}
              stroke="#8A6F2A"
              strokeOpacity="0.55"
            />
            {grains.map(([gx, gy], idx) => (
              <circle
                key={`gr-${idx}`}
                cx={gx}
                cy={gy}
                r="3.4"
                fill="#FFFFFF"
                fillOpacity="0.5"
                stroke="#8A6F2A"
                strokeOpacity="0.3"
              />
            ))}
          </g>
        )}
      </g>
      <path d={tubePath} fill="none" stroke={CHEM_INK.kinh} strokeWidth="2.4" />
      <ellipse
        cx="45"
        cy="18"
        rx="27"
        ry="6"
        fill="#FFFFFF"
        fillOpacity="0.85"
        stroke={CHEM_INK.kinh}
        strokeWidth="2.4"
      />
      <path
        d="M29 32V122"
        stroke="#FFFFFF"
        strokeWidth="5"
        strokeLinecap="round"
        strokeOpacity="0.75"
      />
      {label ? (
        <ChemSvgLabel x={45} y={176} size={14} weight={700}>
          {label}
        </ChemSvgLabel>
      ) : null}
    </g>
  );
}

/**
 * Nền chung cho dãy ống nghiệm để AgCl trắng luôn nổi bật mà không lộ đáp án.
 */
export function TestTubeRackBg({ width, height, rx = 14 }) {
  return <rect width={width} height={height} rx={rx} fill={CHEM_INK.tubeRackBg} />;
}
