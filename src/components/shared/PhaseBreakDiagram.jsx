import React from 'react';
import { Flame } from '../Icons';

export const PHASE_BREAK_KEYS = ['MgO', 'MgF₂', 'NaCl', 'H₂O', 'CH₄'];

const PHASE_BREAK_META = {
  MgO: {
    formula: 'MgO',
    kind: 'ionic',
    title: 'MgO — Mạng tinh thể Ion (t°nc = 2852 °C · t°s = 3600 °C)',
    forceLabel: 'Liên kết Ion (|q₁·q₂| = |+2 × −2| = 4)',
    breakNote: 'Nóng chảy/sôi CẮT TRỰC TIẾP liên kết ion rất bền giữa Mg²⁺ (r = 72 pm) và O²⁻ (r = 140 pm); tích điện tích = 4 và bán kính nhỏ nhất nên độ dày nét nối lực hút lớn nhất.',
    arrowWidth: 5.5,
    cat: { sym: 'Mg²⁺', r: 16, fill: '#EDE9FE', stroke: '#7C3AED', textFill: '#5B21B6', rPm: '72 pm' },
    an: { sym: 'O²⁻', r: 24, fill: '#FEE2E2', stroke: '#DC2626', textFill: '#991B1B', rPm: '140 pm' },
    stoich: '1:1',
  },
  'MgF₂': {
    formula: 'MgF₂',
    kind: 'ionic',
    title: 'MgF₂ — Mạng tinh thể Ion 1 : 2 (t°nc = 1263 °C · t°s = 2260 °C)',
    forceLabel: 'Liên kết Ion (|q₁·q₂| = |+2 × −1| = 2)',
    breakNote: 'Nóng chảy/sôi CẮT TRỰC TIẾP liên kết ion giữa Mg²⁺ (72 pm) và 2 ion F⁻ (133 pm); tích điện tích = 2 (bằng nửa MgO) nên độ dày nét nối lực hút trung bình.',
    arrowWidth: 3.4,
    cat: { sym: 'Mg²⁺', r: 16, fill: '#EDE9FE', stroke: '#7C3AED', textFill: '#5B21B6', rPm: '72 pm' },
    an: { sym: 'F⁻', r: 22, fill: '#CCFBF1', stroke: '#0D9488', textFill: '#0F766E', rPm: '133 pm' },
    stoich: '1:2',
  },
  NaCl: {
    formula: 'NaCl',
    kind: 'ionic',
    title: 'NaCl — Mạng tinh thể Ion 1 : 1 (t°nc = 801 °C · t°s = 1465 °C)',
    forceLabel: 'Liên kết Ion (|q₁·q₂| = |+1 × −1| = 1)',
    breakNote: 'Nóng chảy/sôi CẮT TRỰC TIẾP liên kết ion giữa Na⁺ (102 pm) và Cl⁻ (181 pm); bán kính lớn & tích điện tích = 1 khiến độ dày nét nối lực hút nhỏ hơn MgF₂ và MgO.',
    arrowWidth: 1.9,
    cat: { sym: 'Na⁺', r: 20, fill: '#F3E8FF', stroke: '#6D28D9', textFill: '#5B21B6', rPm: '102 pm' },
    an: { sym: 'Cl⁻', r: 29, fill: '#DCFCE7', stroke: '#16A34A', textFill: '#166534', rPm: '181 pm' },
    stoich: '1:1',
  },
  'H₂O': {
    formula: 'H₂O',
    kind: 'hbond',
    title: 'H₂O — Tinh thể phân tử / Chất lỏng (t°nc = 0 °C · t°s = 100 °C)',
    forceLabel: 'Cắt LK Hydrogen (···) · Bảo toàn LK CHT (O–H)',
    breakNote: 'Phân tử H₂O vẫn nguyên vẹn khi hóa hơi! Nhiệt lượng chỉ cắt đứt các nét chấm ··· Liên kết Hydrogen giữa H(δ⁺) và O(δ⁻), KHÔNG phá liên kết O–H bền bên trong.',
  },
  'CH₄': {
    formula: 'CH₄',
    kind: 'vdw',
    title: 'CH₄ — Tinh thể phân tử không phân cực (t°nc = −182 °C · t°s = −162 °C)',
    forceLabel: 'Cắt Tương tác van der Waals (~~~) · Bảo toàn LK CHT (C–H)',
    breakNote: 'Phân tử CH₄ giữ nguyên cấu tạo tứ diện khi nóng chảy/sôi! Chỉ cần năng lượng rất nhỏ để cắt lực van der Waals (~~~) giữa các phân tử không phân cực.',
  },
};

function ScissorCutBadge({
  x,
  y,
  label = '✂️ Đứt khi nóng chảy/sôi',
  orientation = 'vertical',
  placement = 'above',
  offsetY = -38,
  width = 134,
}) {
  const boxW = label.length <= 16 ? Math.min(width, 108) : width;
  const rectY = placement === 'below' ? y + Math.abs(offsetY) : y + offsetY;
  const textY = rectY + 13.5;
  const lineY1 = placement === 'below' ? y - 22 : Math.min(y - 24, rectY + 20);
  const lineY2 = placement === 'below' ? rectY : y + 24;

  return (
    <g>
      {orientation === 'vertical' ? (
        <line
          x1={x}
          y1={lineY1}
          x2={x}
          y2={lineY2}
          stroke="#E84A27"
          strokeWidth="2.4"
          strokeDasharray="4 3"
        />
      ) : (
        <line
          x1={x - 24}
          y1={y}
          x2={x + 24}
          y2={y}
          stroke="#E84A27"
          strokeWidth="2.4"
          strokeDasharray="4 3"
        />
      )}
      <rect
        x={x - boxW / 2}
        y={rectY}
        width={boxW}
        height={20}
        rx={10}
        fill="#FFF7ED"
        stroke="#E84A27"
        strokeWidth="1.5"
      />
      <text x={x} y={textY} textAnchor="middle" fontSize="10" fontWeight="900" fill="#C2410C">
        {label}
      </text>
    </g>
  );
}

function IonicBreakSvg({ meta }) {
  const { cat, an, arrowWidth, stoich, formula } = meta;

  // Vẽ lưới ion 2D thu gọn + nét nối lực hút độ dày tỷ lệ |q₁·q₂| + đường cắt cam ✂️
  if (stoich === '1:2') {
    const leftX = 110;
    const centerX = 275;
    const rightX = 440;
    const cy = 108;
    return (
      <svg
        viewBox="0 0 550 245"
        data-testid="phase-break-svg-MgF2"
        className="w-full max-w-[560px] mx-auto h-auto bg-slate-50 rounded-2xl border border-slate-200"
      >
        {/* Hàng dưới ion đối xứng gợi ý mạng tinh thể */}
        <circle cx={leftX} cy={cy + 80} r={cat.r * 0.78} fill={cat.fill} stroke={cat.stroke} strokeWidth="1.5" opacity="0.55" />
        <text x={leftX} y={cy + 84} textAnchor="middle" fontSize="9.5" fontWeight="800" fill={cat.textFill} opacity="0.7">{cat.sym}</text>
        <circle cx={centerX} cy={cy + 80} r={an.r * 0.78} fill={an.fill} stroke={an.stroke} strokeWidth="1.5" opacity="0.55" />
        <text x={centerX} y={cy + 84} textAnchor="middle" fontSize="9.5" fontWeight="800" fill={an.textFill} opacity="0.7">{an.sym}</text>
        <circle cx={rightX} cy={cy + 80} r={cat.r * 0.78} fill={cat.fill} stroke={cat.stroke} strokeWidth="1.5" opacity="0.55" />
        <text x={rightX} y={cy + 84} textAnchor="middle" fontSize="9.5" fontWeight="800" fill={cat.textFill} opacity="0.7">{cat.sym}</text>

        {/* Nét nối lực hút ion 2 phía F⁻ ↔ Mg²⁺ ↔ F⁻ */}
        <line x1={leftX + an.r + 6} y1={cy} x2={centerX - cat.r - 6} y2={cy} stroke="#7C3AED" strokeWidth={arrowWidth} />
        <line x1={centerX + cat.r + 6} y1={cy} x2={rightX - an.r - 6} y2={cy} stroke="#7C3AED" strokeWidth={arrowWidth} />
        <line x1={centerX} y1={cy + cat.r + 4} x2={centerX} y2={cy + 58} stroke="#7C3AED" strokeWidth={arrowWidth * 0.75} strokeDasharray="3 3" opacity="0.75" />

        {/* Các ion tỉ lệ đúng bán kính */}
        <circle cx={leftX} cy={cy} r={an.r} fill={an.fill} stroke={an.stroke} strokeWidth="2.4" />
        <text x={leftX} y={cy + 5} textAnchor="middle" fontSize="13.5" fontWeight="900" fill={an.textFill}>{an.sym}</text>
        <text x={leftX} y={cy + an.r + 15} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#64748B">r = {an.rPm}</text>

        <circle cx={centerX} cy={cy} r={cat.r} fill={cat.fill} stroke={cat.stroke} strokeWidth="2.4" />
        <text x={centerX} y={cy + 4.5} textAnchor="middle" fontSize="12" fontWeight="900" fill={cat.textFill}>{cat.sym}</text>
        <text x={centerX} y={cy - cat.r - 11} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#64748B">r = {cat.rPm}</text>

        <circle cx={rightX} cy={cy} r={an.r} fill={an.fill} stroke={an.stroke} strokeWidth="2.4" />
        <text x={rightX} y={cy + 5} textAnchor="middle" fontSize="13.5" fontWeight="900" fill={an.textFill}>{an.sym}</text>
        <text x={rightX} y={cy + an.r + 15} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#64748B">r = {an.rPm}</text>

        {/* Đặt 1 nhãn ở trên nét trái và 1 nhãn ở dưới nét phải, thoáng hoàn toàn khỏi r = 72 pm */}
        <ScissorCutBadge x={(leftX + centerX) / 2 + 3} y={cy} offsetY={-68} width={136} />
        <ScissorCutBadge x={(centerX + rightX) / 2 - 3} y={cy} label="✂️ Cắt LK ion" placement="below" offsetY={26} width={104} />

        <text x="275" y="232" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#1B263B">
          {formula}: Độ dày nét nối lực hút ∝ |+2 × −1| = 2 · Tỉ lệ 1 : 2 nhiều F⁻ gây đẩy nhẹ → t°nc = 1263 °C
        </text>
      </svg>
    );
  }

  // Lưới 2x2 chuẩn 1:1 cho MgO (qProd=4) & NaCl (qProd=1)
  const col1 = 190;
  const col2 = 360;
  const row1 = 76;
  const row2 = 158;
  const qVal = formula === 'MgO' ? 4 : 1;

  const gridNodes = [
    { x: col1, y: row1, ...cat },
    { x: col2, y: row1, ...an },
    { x: col1, y: row2, ...an },
    { x: col2, y: row2, ...cat },
  ];

  return (
    <svg
      viewBox="0 0 550 235"
      data-testid={`phase-break-svg-${formula}`}
      className="w-full max-w-[560px] mx-auto h-auto bg-slate-50 rounded-2xl border border-slate-200"
    >
      {/* Nét nối lực hút tĩnh điện theo độ dày tỷ lệ |q₁·q₂| */}
      <line x1={col1 + cat.r + 4} y1={row1} x2={col2 - an.r - 4} y2={row1} stroke="#7C3AED" strokeWidth={arrowWidth} />
      <line x1={col1 + an.r + 4} y1={row2} x2={col2 - cat.r - 4} y2={row2} stroke="#7C3AED" strokeWidth={arrowWidth} />
      <line x1={col1} y1={row1 + cat.r + 4} x2={col1} y2={row2 - an.r - 4} stroke="#7C3AED" strokeWidth={arrowWidth} />
      <line x1={col2} y1={row1 + an.r + 4} x2={col2} y2={row2 - cat.r - 4} stroke="#7C3AED" strokeWidth={arrowWidth} />

      {gridNodes.map((n, idx) => (
        <g key={idx}>
          <circle cx={n.x} cy={n.y} r={n.r} fill={n.fill} stroke={n.stroke} strokeWidth="2.4" />
          <text x={n.x} y={n.y + 4.5} textAnchor="middle" fontSize={n.r >= 24 ? '14' : '12'} fontWeight="900" fill={n.textFill}>
            {n.sym}
          </text>
        </g>
      ))}

      {/* Chú thích bán kính ion */}
      <text x={col1 - cat.r - 8} y={row1 + 4} textAnchor="end" fontSize="9.5" fontWeight="700" fill="#64748B">
        r({cat.sym})={cat.rPm}
      </text>
      <text x={col2 + an.r + 8} y={row1 + 4} textAnchor="start" fontSize="9.5" fontWeight="700" fill="#64748B">
        r({an.sym})={an.rPm}
      </text>

      {/* Đánh dấu cắt ✂️ trực tiếp vào liên kết ion */}
      <ScissorCutBadge x={(col1 + col2) / 2} y={row1} offsetY={-42} />
      <line x1={(col1 + col2) / 2} y1={row2 - 22} x2={(col1 + col2) / 2} y2={row2 + 22} stroke="#E84A27" strokeWidth="2.4" strokeDasharray="4 3" />
      <text x={(col1 + col2) / 2} y={row2 + 32} textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#C2410C">
        ✂️ Cắt lực hút ion
      </text>

      <text x="275" y="220" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#1B263B">
        {formula}: Độ dày nét nối lực hút ∝ |q₁·q₂| = {qVal} · Nhiệt độ cắt trực tiếp lưới tinh thể ion
      </text>
    </svg>
  );
}

function WaterBreakSvg() {
  // 3 phân tử H–O–H (O–H nét liền 🔒 Không bị đứt) nối nhau bằng nét chấm ··· kèm nhãn δ⁺ / δ⁻ (✂️ Đứt khi nóng chảy/sôi)
  return (
    <svg
      viewBox="0 0 550 242"
      data-testid="phase-break-svg-H2O"
      className="w-full max-w-[560px] mx-auto h-auto bg-sky-50/50 rounded-2xl border border-sky-200"
    >
      {/* Phân tử 1 (Trái) */}
      <line x1="74" y1="96" x2="44" y2="132" stroke="#1B263B" strokeWidth="3.5" strokeLinecap="round" />
      <line x1="74" y1="96" x2="122" y2="96" stroke="#1B263B" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="74" cy="96" r="17" fill="#FEE2E2" stroke="#DC2626" strokeWidth="2.2" />
      <text x="74" y="101" textAnchor="middle" fontSize="13" fontWeight="900" fill="#991B1B">O</text>
      <circle cx="44" cy="132" r="12" fill="#F8FAFC" stroke="#1B263B" strokeWidth="1.8" />
      <text x="44" y="136" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1B263B">H</text>
      <circle cx="122" cy="96" r="12" fill="#F8FAFC" stroke="#1B263B" strokeWidth="1.8" />
      <text x="122" y="100" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1B263B">H</text>

      {/* Nhãn 🔒 Không bị đứt cho liên kết O-H nét liền */}
      <rect x="16" y="42" width="102" height="19" rx="9.5" fill="#ECFDF5" stroke="#10B981" strokeWidth="1.3" />
      <text x="67" y="55" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#047857">🔒 O–H Không bị đứt</text>

      {/* Nét chấm ··· LK Hydrogen giữa PT 1 và PT 2 */}
      <line x1="138" y1="96" x2="250" y2="96" stroke="#0284C7" strokeWidth="3.8" strokeDasharray="3 6" strokeLinecap="round" />
      <ScissorCutBadge x={194} y={96} label="✂️ Đứt khi nóng chảy/sôi" offsetY={-48} width={136} />
      {/* Nhãn δ⁺ cạnh H và δ⁻ cạnh O ở 2 đầu nét chấm ··· 1 */}
      <rect x="135" y="106" width="22" height="15" rx="7.5" fill="#EFF6FF" stroke="#0284C7" strokeWidth="1" />
      <text x="146" y="117" textAnchor="middle" fontSize="10" fontWeight="900" fill="#0369A1">δ⁺</text>
      <rect x="227" y="106" width="22" height="15" rx="7.5" fill="#FEF2F2" stroke="#DC2626" strokeWidth="1" />
      <text x="238" y="117" textAnchor="middle" fontSize="10" fontWeight="900" fill="#DC2626">δ⁻</text>
      <text x="184" y="140" textAnchor="middle" fontSize="10" fontWeight="800" fill="#0369A1">Nét chấm ··· (LK Hydrogen)</text>

      {/* Phân tử 2 (Giữa) */}
      <line x1="270" y1="96" x2="314" y2="96" stroke="#1B263B" strokeWidth="3.5" strokeLinecap="round" />
      <line x1="270" y1="96" x2="288" y2="136" stroke="#1B263B" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="270" cy="96" r="17" fill="#FEE2E2" stroke="#DC2626" strokeWidth="2.2" />
      <text x="270" y="101" textAnchor="middle" fontSize="13" fontWeight="900" fill="#991B1B">O</text>
      <circle cx="314" cy="96" r="12" fill="#F8FAFC" stroke="#1B263B" strokeWidth="1.8" />
      <text x="314" y="100" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1B263B">H</text>
      <circle cx="288" cy="136" r="12" fill="#F8FAFC" stroke="#1B263B" strokeWidth="1.8" />
      <text x="288" y="140" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1B263B">H</text>

      <rect x="234" y="156" width="102" height="19" rx="9.5" fill="#ECFDF5" stroke="#10B981" strokeWidth="1.3" />
      <text x="285" y="169" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#047857">🔒 O–H Không bị đứt</text>

      {/* Nét chấm ··· LK Hydrogen giữa PT 2 và PT 3 */}
      <line x1="330" y1="96" x2="434" y2="96" stroke="#0284C7" strokeWidth="3.8" strokeDasharray="3 6" strokeLinecap="round" />
      <ScissorCutBadge x={381} y={96} label="✂️ Cắt nét chấm ···" offsetY={-48} width={114} />
      {/* Nhãn δ⁺ cạnh H và δ⁻ cạnh O ở 2 đầu nét chấm ··· 2 */}
      <rect x="329" y="106" width="22" height="15" rx="7.5" fill="#EFF6FF" stroke="#0284C7" strokeWidth="1" />
      <text x="340" y="117" textAnchor="middle" fontSize="10" fontWeight="900" fill="#0369A1">δ⁺</text>
      <rect x="413" y="106" width="22" height="15" rx="7.5" fill="#FEF2F2" stroke="#DC2626" strokeWidth="1" />
      <text x="424" y="117" textAnchor="middle" fontSize="10" fontWeight="900" fill="#DC2626">δ⁻</text>

      {/* Phân tử 3 (Phải) */}
      <line x1="454" y1="96" x2="494" y2="66" stroke="#1B263B" strokeWidth="3.5" strokeLinecap="round" />
      <line x1="454" y1="96" x2="494" y2="128" stroke="#1B263B" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="454" cy="96" r="17" fill="#FEE2E2" stroke="#DC2626" strokeWidth="2.2" />
      <text x="454" y="101" textAnchor="middle" fontSize="13" fontWeight="900" fill="#991B1B">O</text>
      <circle cx="494" cy="66" r="12" fill="#F8FAFC" stroke="#1B263B" strokeWidth="1.8" />
      <text x="494" y="70" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1B263B">H</text>
      <circle cx="494" cy="128" r="12" fill="#F8FAFC" stroke="#1B263B" strokeWidth="1.8" />
      <text x="494" y="132" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1B263B">H</text>

      <rect x="10" y="198" width="530" height="30" rx="15" fill="#FFFFFF" stroke="#0284C7" strokeWidth="1.5" />
      <text x="275" y="216.5" textAnchor="middle" fontSize="8.9" fontWeight="900" fill="#0369A1">
        Phân tử H₂O vẫn nguyên vẹn — nóng chảy (0 °C) đứt một phần, sôi (100 °C) đứt hoàn toàn nét chấm ··· Liên kết Hydrogen.
      </text>
    </svg>
  );
}

function MethaneBreakSvg() {
  // 2 phân tử CH₄ tứ diện thu gọn (C-H nét liền 🔒) nối bằng nét lượn sóng mờ ~~~ (✂️ Đứt khi nóng chảy/sôi)
  const renderMethane = (cx, cy) => {
    const verts = [
      [cx, cy - 42, 'H'],
      [cx - 42, cy + 20, 'H'],
      [cx + 42, cy + 20, 'H'],
      [cx + 18, cy + 44, 'H'],
    ];
    return (
      <g>
        {verts.map(([vx, vy], i) => (
          <line key={i} x1={cx} y1={cy} x2={vx} y2={vy} stroke="#1B263B" strokeWidth="3.2" strokeLinecap="round" />
        ))}
        <circle cx={cx} cy={cy} r="17" fill="#FEF3C7" stroke="#92400E" strokeWidth="2.2" />
        <text x={cx} y={cy + 5} textAnchor="middle" fontSize="13" fontWeight="900" fill="#78350F">C</text>
        {verts.map(([vx, vy, sym], i) => (
          <g key={i}>
            <circle cx={vx} cy={vy} r="11" fill="#F8FAFC" stroke="#1B263B" strokeWidth="1.8" />
            <text x={vx} y={vy + 4} textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#1B263B">{sym}</text>
          </g>
        ))}
      </g>
    );
  };

  return (
    <svg
      viewBox="0 0 550 242"
      data-testid="phase-break-svg-CH4"
      className="w-full max-w-[560px] mx-auto h-auto bg-slate-50 rounded-2xl border border-slate-200"
    >
      {renderMethane(115, 102)}
      {renderMethane(435, 102)}

      {/* Nhãn 🔒 Không bị đứt trên C–H */}
      <rect x="64" y="160" width="102" height="19" rx="9.5" fill="#ECFDF5" stroke="#10B981" strokeWidth="1.3" />
      <text x="115" y="173" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#047857">🔒 C–H Không bị đứt</text>
      <rect x="384" y="160" width="102" height="19" rx="9.5" fill="#ECFDF5" stroke="#10B981" strokeWidth="1.3" />
      <text x="435" y="173" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#047857">🔒 C–H Không bị đứt</text>

      {/* Nét lượn sóng mờ ~~~ tương tác van der Waals ở giữa */}
      <path
        d="M 185 102 Q 198 88 211 102 T 237 102 T 263 102 T 289 102 T 315 102 T 341 102 T 365 102"
        fill="none"
        stroke="#94A3B8"
        strokeWidth="3"
        strokeDasharray="6 3"
      />
      <text x="275" y="138" textAnchor="middle" fontSize="10" fontWeight="800" fill="#64748B">
        ~~~ Tương tác van der Waals (rất yếu)
      </text>
      <text x="275" y="153" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#475569">
        lưỡng cực tạm thời (δ⁺/δ⁻)
      </text>

      <ScissorCutBadge x={275} y={102} label="✂️ Đứt khi nóng chảy/sôi" offsetY={-42} />

      <rect x="65" y="198" width="420" height="28" rx="14" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.5" />
      <text x="275" y="216" textAnchor="middle" fontSize="11.2" fontWeight="900" fill="#334155">
        Chỉ cắt lực van der Waals rất yếu (t°nc = −182 °C, t°s = −162 °C) · Phân tử CH₄ vẫn nguyên vẹn!
      </text>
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

        <div className="flex flex-wrap gap-2 items-center text-[11px] font-extrabold max-w-full">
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

        {meta.kind === 'ionic' && <IonicBreakSvg meta={meta} />}
        {meta.kind === 'hbond' && <WaterBreakSvg />}
        {meta.kind === 'vdw' && <MethaneBreakSvg />}

        <p className="text-xs font-semibold text-slate-700 leading-relaxed bg-white rounded-xl px-3.5 py-2.5 border border-slate-200">
          {meta.breakNote}
        </p>
      </div>
    </div>
  );
}
