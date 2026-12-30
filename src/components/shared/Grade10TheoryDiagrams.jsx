import React from 'react';
import {
  ATOM_PALETTE,
  CHEM_INK,
  HALOGEN_PALETTE,
  LUC,
  RAD,
  computeBentCoords2D,
  STANDARD_BOND_ANGLES_DEG,
} from '../../config/chemVisualPalette';
import {
  AtomBall,
  BondStick,
  ChartAxes2D,
  ChartLegendRow,
  ChemArrow,
  ChemSvgLabel,
  ChemTestTube,
  DashedGuidePath,
  DeltaHTspan,
  ElectronDot,
  ElectronShells2D,
  GuideLine,
  HBondLine,
  NhanDau,
  SmoothCurve,
  SvgCardBox,
  TestTubeRackBg,
  VdwLine,
  WaterMolecule2D,
  useSvgUid,
} from './ChemSvgPrimitives';
import { MAU_E, MAU_HAT } from '../../data/kho/hoatHoaLienKet';

const SVG_BASE_CLASS = 'w-full max-w-[480px] mx-auto h-auto block select-none';

function ElectronCloudEllipse({ cx, cy, rx, ry, shiftX = 0, colors = ['#3B78E7', '#BBD3FF', '#1D4ED8'] }) {
  const uid = useSvgUid('cloud');
  return (
    <g>
      <defs>
        <radialGradient id={uid} cx={0.5 + shiftX} cy="0.5" r="0.62">
          <stop offset="0" stopColor={colors[0]} stopOpacity="0.85" />
          <stop offset="1" stopColor={colors[1]} stopOpacity="0.45" />
        </radialGradient>
      </defs>
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={`url(#${uid})`} stroke={colors[2]} strokeOpacity="0.5" />
    </g>
  );
}

/* ==================== CHƯƠNG 1: CẤU TẠO NGUYÊN TỬ ==================== */

export function HinhDongViSvg({ className = SVG_BASE_CLASS, testId = 'hinh-dong-vi-svg' }) {
  const isotopes = [
    { x: 58, a: '1', z: '1', sym: 'H', label: '¹₁H', sub: '0 neutron', nucleons: [[0, 0, true]] },
    { x: 170, a: '2', z: '1', sym: 'H', label: '²₁H', sub: '1 neutron', nucleons: [[-10, 0, true], [10, 0, false]] },
    { x: 282, a: '3', z: '1', sym: 'H', label: '³₁H', sub: '2 neutron', nucleons: [[0, -10, true], [-10, 8, false], [10, 8, false]] },
  ];

  return (
    <svg
      viewBox="0 0 340 190"
      className={className}
      role="img"
      aria-label="Ba đồng vị của hydrogen có cùng 1 proton, khác số neutron"
      data-testid={testId}
      fontFamily='"Inter Variable", Inter, system-ui, sans-serif'
    >
      {isotopes.map((iso) => (
        <g key={iso.label}>
          <circle cx={iso.x} cy={58} r={44} fill="none" stroke="#7C8AA0" strokeWidth="1.6" />
          {iso.nucleons.map(([dx, dy, isP], idx) => (
            <g key={idx}>
              <circle cx={iso.x + dx} cy={58 + dy} r={11} fill={isP ? MAU_HAT.p : MAU_HAT.n} />
              {isP && (
                <path
                  d={`M${iso.x + dx - 5} ${58 + dy}h10M${iso.x + dx} ${58 + dy - 5}v10`}
                  stroke="#FFFFFF"
                  strokeWidth="2.4"
                />
              )}
            </g>
          ))}
          <ElectronDot x={iso.x + 44 * Math.cos(-0.9)} y={58 + 44 * Math.sin(-0.9)} fill={MAU_HAT.e} stroke="#1B263B" strokeWidth="1.2" />
          <g aria-label={`${iso.sym}, số khối ${iso.a}, số hiệu ${iso.z}`}>
            <text
              x={iso.x - 5}
              y={124}
              textAnchor="end"
              fontSize={13.5}
              fontWeight={700}
              fill={CHEM_INK.navy}
            >
              {iso.a}
            </text>
            <text
              x={iso.x - 5}
              y={139}
              textAnchor="end"
              fontSize={13.5}
              fontWeight={700}
              fill={CHEM_INK.navy}
            >
              {iso.z}
            </text>
            <text
              x={iso.x - 1}
              y={137}
              textAnchor="start"
              fontSize={20}
              fontWeight={800}
              fill={CHEM_INK.navy}
            >
              {iso.sym}
            </text>
          </g>
          <ChemSvgLabel x={iso.x} y={159} size={14} weight={500} fill={CHEM_INK.phu}>
            {iso.sub}
          </ChemSvgLabel>
        </g>
      ))}
      <ChemSvgLabel x={170} y={182} size={13.5} weight={500} fill={CHEM_INK.phu}>
        Đỏ: proton, xám: neutron, cam: electron
      </ChemSvgLabel>
    </svg>
  );
}

function AoBox({ x, y, spins = '', color = CHEM_INK.navy }) {
  const chars = [...spins];
  return (
    <g>
      <rect x={x} y={y} width={36} height={36} rx={4} fill="#FFFFFF" stroke={color} strokeWidth="1.8" />
      {chars.map((c, idx) => {
        const ax = x + (chars.length > 1 ? 12 + idx * 12 : 18);
        const up = c === 'l';
        return (
          <ChemArrow
            key={idx}
            x1={ax}
            y1={y + (up ? 30 : 6)}
            x2={ax}
            y2={y + (up ? 6 : 30)}
            color={color}
            strokeWidth={2.2}
            headLen={9}
          />
        );
      })}
    </g>
  );
}

export function HinhHundSvg({ className = SVG_BASE_CLASS, testId = 'hinh-hund-svg' }) {
  const hundSets = [
    { x: 26, label: 'Đúng', color: CHEM_INK.la, boxes: ['l', 'l', 'l'] },
    { x: 196, label: 'Sai', color: CHEM_INK.cam, boxes: ['lx', 'l', ''] },
  ];

  return (
    <svg
      viewBox="0 0 340 204"
      className={className}
      role="img"
      aria-label="Cách điền electron đúng và sai theo quy tắc Hund và nguyên lí Pauli"
      data-testid={testId}
      fontFamily='"Inter Variable", Inter, system-ui, sans-serif'
    >
      <ChemSvgLabel x={170} y={20} size={14} weight={600}>
        Quy tắc Hund, phân lớp 2p³
      </ChemSvgLabel>
      {hundSets.map((set) => (
        <g key={set.label}>
          {set.boxes.map((k, i) => (
            <AoBox key={i} x={set.x + i * 36} y={34} spins={k} color={set.color} />
          ))}
          <ChemSvgLabel x={set.x + 54} y={90} size={14} weight={700} fill={set.color}>
            {set.label}
          </ChemSvgLabel>
        </g>
      ))}
      <path d="M20 104H320" stroke="#CBD5E1" strokeWidth="1.2" />
      <ChemSvgLabel x={170} y={126} size={14} weight={600}>
        Nguyên lí Pauli, một ô có hai electron
      </ChemSvgLabel>
      <AoBox x={62} y={136} spins="lx" color={CHEM_INK.la} />
      <AoBox x={232} y={136} spins="ll" color={CHEM_INK.cam} />
      <ChemSvgLabel x={80} y={194} size={14} weight={700} fill={CHEM_INK.la}>
        Đúng
      </ChemSvgLabel>
      <ChemSvgLabel x={250} y={194} size={14} weight={700} fill={CHEM_INK.cam}>
        Sai
      </ChemSvgLabel>
    </svg>
  );
}

export function HinhMucSvg({
  className = SVG_BASE_CLASS,
  testId = 'hinh-muc-svg',
  showNPlusL = false,
}) {
  const levels = [
    ['1s', 1, '1+0 = 1'],
    ['2s', 1, '2+0 = 2'],
    ['2p', 3, '2+1 = 3'],
    ['3s', 1, '3+0 = 3'],
    ['3p', 3, '3+1 = 4'],
    ['4s', 1, '4+0 = 4'],
    ['3d', 5, '3+2 = 5'],
    ['4p', 3, '4+1 = 5'],
  ];
  const colX = { s: 72, p: 120, d: 214 };

  return (
    <svg
      viewBox={showNPlusL ? '0 0 388 272' : '0 0 340 272'}
      className={className}
      role="img"
      aria-label="Thứ tự mức năng lượng 1s 2s 2p 3s 3p 4s 3d 4p"
      data-testid={testId}
      fontFamily='"Inter Variable", Inter, system-ui, sans-serif'
    >
      {levels.map(([name, count, npl], i) => {
        const y = 246 - i * 31;
        const x = colX[name[1]];
        const color = name === '4s' ? CHEM_INK.cam : name === '3d' ? CHEM_INK.xanh : CHEM_INK.navy;
        return (
          <g key={name}>
            {Array.from({ length: count }, (_, k) => (
              <rect
                key={k}
                x={x + k * 21}
                y={y - 9}
                width={19}
                height={19}
                rx={3}
                fill="#FFFFFF"
                stroke={color}
                strokeWidth="1.8"
              />
            ))}
            <ChemSvgLabel x={x - 16} y={y + 6} size={14} weight={700} fill={color}>
              {name}
            </ChemSvgLabel>
            {showNPlusL && (
              <text
                x={x + count * 21 + 6}
                y={y + 5}
                textAnchor="start"
                fontSize={13}
                fontWeight={500}
                fill={CHEM_INK.phu}
              >
                n+l={npl.split('=')[1].trim()}
              </text>
            )}
          </g>
        );
      })}
      <ChemArrow x1={26} y1={258} x2={26} y2={14} color={CHEM_INK.phu} />
      <text
        transform="translate(16 136) rotate(-90)"
        textAnchor="middle"
        fontSize="14"
        fontWeight="600"
        fill={CHEM_INK.phu}
      >
        Năng lượng
      </text>
      <ChemSvgLabel
        x={showNPlusL ? 156 : 106}
        y={88}
        anchor="start"
        size={14.5}
        weight={700}
        fill={CHEM_INK.cam}
      >
        4s thấp hơn 3d
      </ChemSvgLabel>
      <path
        d={showNPlusL ? 'M144 84H153' : 'M94 84H103'}
        stroke={CHEM_INK.cam}
        strokeWidth="1.6"
        strokeDasharray="2 2"
      />
    </svg>
  );
}

/* ==================== CHƯƠNG 2: BẢNG TUẦN HOÀN ==================== */

export function HinhBanKinhSvg({ className = SVG_BASE_CLASS, testId = 'hinh-ban-kinh-svg' }) {
  const rows = [
    ['Li', 'Be', 'B', 'C', 'N', 'O', 'F'],
    ['Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl'],
  ];
  return (
    <svg
      viewBox="0 0 340 208"
      className={className}
      role="img"
      aria-label="Bán kính nguyên tử giảm trong chu kì, tăng trong nhóm"
      data-testid={testId}
      fontFamily='"Inter Variable", Inter, system-ui, sans-serif'
    >
      {rows.map((row, j) =>
        row.map((el, i) => {
          const x = 42 + i * 44;
          const y = 62 + j * 78;
          return (
            <g key={el}>
              <AtomBall x={x} y={y} r={ATOM_PALETTE[el].cov * 0.127} element={el} label="" />
              <ChemSvgLabel x={x} y={y + 38} size={14} weight={700}>
                {el}
              </ChemSvgLabel>
            </g>
          );
        }),
      )}
      <ChemArrow x1={42} y1={16} x2={316} y2={16} color={CHEM_INK.xanh} />
      <ChemSvgLabel x={180} y={35} size={14} weight={600} fill={CHEM_INK.xanh}>
        Trong chu kì, bán kính giảm
      </ChemSvgLabel>
      <ChemArrow x1={12} y1={50} x2={12} y2={180} color={CHEM_INK.cam} />
      <ChemSvgLabel x={172} y={202} size={14} weight={600} fill={CHEM_INK.cam}>
        Trong nhóm, bán kính tăng
      </ChemSvgLabel>
    </svg>
  );
}

export function HinhBanKinhIonSvg({ className = SVG_BASE_CLASS, testId = 'hinh-ban-kinh-ion-svg' }) {
  const data = [
    ['N', 'N³⁻', 146],
    ['O', 'O²⁻', 140],
    ['F', 'F⁻', 133],
    ['Na', 'Na⁺', 102],
    ['Mg', 'Mg²⁺', 72],
    ['Al', 'Al³⁺', 54],
  ];
  let cursorX = 6;
  const items = data.map(([el, label, rPm]) => {
    const R = rPm * 0.232;
    const cx = cursorX + Math.max(R, 20);
    cursorX = cx + Math.max(R, 20) + 2;
    return { el, label, rPm, R, cx };
  });

  return (
    <svg
      viewBox="0 0 340 138"
      className={className}
      role="img"
      aria-label="Bán kính ion cùng 10 electron giảm từ N3- đến Al3+, đơn vị pm"
      data-testid={testId}
      fontFamily='"Inter Variable", Inter, system-ui, sans-serif'
    >
      {items.map((it) => (
        <g key={it.label}>
          <AtomBall x={it.cx} y={40} r={it.R} element={it.el} label="" />
          <ChemSvgLabel x={it.cx} y={93} size={15} weight={700}>
            {it.label}
          </ChemSvgLabel>
          <ChemSvgLabel x={it.cx} y={112} size={15} weight={500} fill={CHEM_INK.phu}>
            {it.rPm}
          </ChemSvgLabel>
        </g>
      ))}
      <ChemSvgLabel x={170} y={132} size={15} weight={600} fill={CHEM_INK.phu}>
        Đơn vị: pm
      </ChemSvgLabel>
    </svg>
  );
}

export function HinhAcidBaseSvg({ className = SVG_BASE_CLASS, testId = 'hinh-acid-base-svg' }) {
  const bars = [
    ['NaOH', 'base mạnh', '#1D4ED8', true],
    ['Mg(OH)₂', 'base yếu', '#7FA5EE', false],
    ['Al(OH)₃', 'lưỡng tính', '#B9A6D9', false],
    ['H₂SiO₃', 'acid rất yếu', '#F7D3C4', false],
    ['H₃PO₄', 'acid trung bình', '#F0A184', false],
    ['H₂SO₄', 'acid mạnh', '#DB5B35', true],
    ['HClO₄', 'acid rất mạnh', '#A82E12', true],
  ];

  return (
    <svg
      viewBox="0 0 340 216"
      className={className}
      role="img"
      aria-label="Hydroxide chu kì 3 chuyển dần từ base mạnh sang acid rất mạnh"
      data-testid={testId}
      fontFamily='"Inter Variable", Inter, system-ui, sans-serif'
    >
      {bars.map(([formula, desc, fill, darkBg], idx) => {
        const y = 6 + idx * 29;
        const txtFill = darkBg ? '#FFFFFF' : CHEM_INK.navy;
        return (
          <g key={formula}>
            <rect x="8" y={y} width="324" height="26" rx="6" fill={fill} />
            <ChemSvgLabel x={20} y={y + 18} anchor="start" size={14} weight={700} fill={txtFill}>
              {formula}
            </ChemSvgLabel>
            <ChemSvgLabel x={320} y={y + 18} anchor="end" size={14} weight={600} fill={txtFill}>
              {desc}
            </ChemSvgLabel>
          </g>
        );
      })}
    </svg>
  );
}

/* ==================== CHƯƠNG 3: LIÊN KẾT HÓA HỌC ==================== */

export function HinhIonSvg({ isAfter = false, className = SVG_BASE_CLASS, testId = 'hinh-ion-svg' }) {
  // 8 vị trí đều quanh lớp vỏ ngoài của Cl (k = 4 là 180°, nằm bên trái hướng về phía Na)
  const eightAngles = Array.from({ length: 8 }, (_, k) => (k * Math.PI) / 4);
  const clBeforeCx = 252;
  const clBeforeR = 52;
  const clAfterCx = 238;
  const clAfterR = 66;

  return (
    <svg
      viewBox="0 0 340 204"
      className={className}
      role="img"
      aria-label={isAfter ? 'Ion Na+ nhỏ hơn ion Cl-' : 'Na nhường 1 electron vào vị trí trống ở lớp ngoài của Cl'}
      data-testid={testId}
      fontFamily='"Inter Variable", Inter, system-ui, sans-serif'
    >
      {isAfter ? (
        <g>
          <ElectronShells2D x={88} y={96} radii={[22, 37]} counts={[2, 8]} color={MAU_E.Na} />
          <AtomBall x={88} y={96} r={14} element="Na" label="" />
          <ElectronShells2D x={clAfterCx} y={96} radii={[22, 41, clAfterR]} counts={[2, 8, 0]} color={MAU_E.Cl} />
          {eightAngles.map((ang, k) => (
            <ElectronDot
              key={`cl-after-e-${k}`}
              x={clAfterCx + clAfterR * Math.cos(ang)}
              y={96 + clAfterR * Math.sin(ang)}
              fill={k === 4 ? MAU_E.Na : MAU_E.Cl}
              stroke={k === 4 ? '#1B263B' : '#FFFFFF'}
              strokeWidth={k === 4 ? '1.5' : '1.3'}
              data-cl-outer-e={k}
              data-cl-received-e={k === 4 ? 'true' : undefined}
            />
          ))}
          <AtomBall x={clAfterCx} y={96} r={14} element="Cl" label="" />
          <ChemSvgLabel x={88} y={188} size={15.5} weight={700}>
            Na⁺ (2, 8)
          </ChemSvgLabel>
          <ChemSvgLabel x={clAfterCx} y={188} size={15.5} weight={700}>
            Cl⁻ (2, 8, 8)
          </ChemSvgLabel>
        </g>
      ) : (
        <g>
          <ElectronShells2D x={88} y={96} radii={[22, 41, 72]} counts={[2, 8, 1]} color={MAU_E.Na} />
          <AtomBall x={88} y={96} r={14} element="Na" label="" />
          <ElectronShells2D x={clBeforeCx} y={96} radii={[19, 35, clBeforeR]} counts={[2, 8, 0]} color={MAU_E.Cl} />
          {eightAngles.map((ang, k) => {
            const ex = clBeforeCx + clBeforeR * Math.cos(ang);
            const ey = 96 + clBeforeR * Math.sin(ang);
            if (k === 4) {
              return (
                <circle
                  key="cl-vacancy"
                  cx={ex}
                  cy={ey}
                  r={6.2}
                  fill="#F5F3FF"
                  stroke={MAU_E.Na}
                  strokeWidth="1.8"
                  strokeDasharray="3 2"
                  data-cl-vacancy="true"
                />
              );
            }
            return <ElectronDot key={`cl-before-e-${k}`} x={ex} y={ey} fill={MAU_E.Cl} data-cl-outer-e={k} />;
          })}
          <AtomBall x={clBeforeCx} y={96} r={14} element="Cl" label="" />
          <path d="M166 92Q178 82 190 91" fill="none" stroke={MAU_E.Na} strokeWidth="2.6" />
          <path d="M194 95l-11 0 6-9z" fill={MAU_E.Na} />
          <ChemSvgLabel x={180} y={70} size={15.5} weight={700} fill={MAU_E.Na}>
            1e
          </ChemSvgLabel>
          <ChemSvgLabel x={88} y={192} size={15.5} weight={700}>
            Na (2, 8, 1)
          </ChemSvgLabel>
          <ChemSvgLabel x={clBeforeCx} y={192} size={15.5} weight={700}>
            Cl (2, 8, 7)
          </ChemSvgLabel>
        </g>
      )}
    </svg>
  );
}

export function HinhGopChungSvg({ isAfter = true, className = SVG_BASE_CLASS, testId = 'hinh-gop-chung-svg' }) {
  const clOuterAngles = [-75, -52, -11, 11, 52, 75];
  return (
    <svg
      viewBox="0 0 340 182"
      className={className}
      role="img"
      aria-label={isAfter ? 'H và Cl góp chung một cặp electron' : 'H và Cl đứng riêng trước khi góp chung electron'}
      data-testid={testId}
      fontFamily='"Inter Variable", Inter, system-ui, sans-serif'
    >
      {isAfter ? (
        <g>
          <ElectronShells2D x={116} y={78} radii={[46]} counts={[0]} color={MAU_E.H} />
          <ElectronShells2D x={210} y={78} radii={[28, 44, 64]} counts={[2, 8, 0]} color={MAU_E.Cl} />
          <AtomBall x={114} y={78} r={15} element="H" />
          <AtomBall x={210} y={78} r={16} element="Cl" />
          <ElectronDot x={154} y={69} fill={MAU_E.H} />
          <ElectronDot x={154} y={87} fill={MAU_E.Cl} />
          {clOuterAngles.map((deg, idx) => {
            const t = deg * RAD;
            return (
              <ElectronDot
                key={idx}
                x={210 + 64 * Math.cos(t)}
                y={78 + 64 * Math.sin(t)}
                fill={MAU_E.Cl}
              />
            );
          })}
          <ChemSvgLabel x={170} y={170} size={14} weight={600} fill={CHEM_INK.cam}>
            Cặp electron chung, lệch về phía Cl
          </ChemSvgLabel>
        </g>
      ) : (
        <g>
          <ElectronShells2D x={82} y={78} radii={[40]} counts={[1]} color={MAU_E.H} />
          <AtomBall x={82} y={78} r={15} element="H" />
          <ChemSvgLabel x={154} y={83} size={18} weight={800} fill={CHEM_INK.phu}>
            +
          </ChemSvgLabel>
          <ElectronShells2D
            x={240}
            y={78}
            radii={[24, 40, 58]}
            counts={[2, 8, 7]}
            color={MAU_E.Cl}
            outerOffsetRad={0.449}
          />
          <AtomBall x={240} y={78} r={16} element="Cl" />
          <ChemSvgLabel x={82} y={168} size={14} weight={600}>
            H (1e)
          </ChemSvgLabel>
          <ChemSvgLabel x={240} y={168} size={14} weight={600}>
            Cl (2, 8, 7)
          </ChemSvgLabel>
        </g>
      )}
    </svg>
  );
}

export function HinhChoNhanSvg({ isAfter = false, className = SVG_BASE_CLASS, testId = 'hinh-cho-nhan-svg' }) {
  const nh3Rays = [-90, 90, 180].map((g) => [90 + 46 * Math.cos(g * RAD), 86 + 46 * Math.sin(g * RAD)]);
  const nh4Rays = [-90, 90, 180].map((g) => [156 + 48 * Math.cos(g * RAD), 86 + 48 * Math.sin(g * RAD)]);

  return (
    <svg
      viewBox="0 0 340 184"
      className={className}
      role="img"
      aria-label={isAfter ? 'Ion NH4+ sau khi N đưa cặp electron dùng chung cho H+' : 'N trong NH3 cho cặp electron vào orbital trống của H+'}
      data-testid={testId}
      fontFamily='"Inter Variable", Inter, system-ui, sans-serif'
    >
      {!isAfter ? (
        <g>
          {nh3Rays.map((p, i) => (
            <BondStick key={`b-${i}`} x1={90} y1={86} x2={p[0]} y2={p[1]} />
          ))}
          {nh3Rays.map((p, i) => (
            <AtomBall key={`h-${i}`} x={p[0]} y={p[1]} r={14} element="H" />
          ))}
          <path
            d="M104 86C124 58 152 62 152 86S124 114 104 86z"
            fill={CHEM_INK.vang}
            fillOpacity="0.5"
            stroke="#B98A0C"
            strokeWidth="1.3"
          />
          <AtomBall x={90} y={86} r={22} element="N" />
          <ElectronDot x={140} y={79} fill={MAU_E.N} />
          <ElectronDot x={140} y={93} fill={MAU_E.N} />
          <ChemArrow x1={162} y1={86} x2={214} y2={86} color={MAU_E.N} />
          <AtomBall x={238} y={86} r={16} element="H" label="H⁺" />
          <ChemSvgLabel x={190} y={72} size={14} weight={600} fill={MAU_E.N}>
            cho
          </ChemSvgLabel>
          <ChemSvgLabel x={96} y={172} size={14} weight={500} fill={CHEM_INK.phu}>
            NH₃ có cặp e tự do
          </ChemSvgLabel>
          <ChemSvgLabel x={256} y={172} size={14} weight={500} fill={CHEM_INK.phu}>
            H⁺ có AO trống
          </ChemSvgLabel>
        </g>
      ) : (
        <g>
          <path d="M76 22H62V150H76" fill="none" stroke={CHEM_INK.navy} strokeWidth="2.8" strokeLinecap="round" />
          <path d="M254 22H268V150H254" fill="none" stroke={CHEM_INK.navy} strokeWidth="2.8" strokeLinecap="round" />
          <ChemSvgLabel x={282} y={36} size={22} weight={800} fill={CHEM_INK.cam}>
            +
          </ChemSvgLabel>
          {nh4Rays.map((p, i) => (
            <BondStick key={`b4-${i}`} x1={156} y1={86} x2={p[0]} y2={p[1]} />
          ))}
          {nh4Rays.map((p, i) => (
            <AtomBall key={`h4-${i}`} x={p[0]} y={p[1]} r={14} element="H" />
          ))}
          <ChemArrow x1={178} y1={86} x2={216} y2={86} color={MAU_E.N} strokeWidth={3} />
          <AtomBall x={156} y={86} r={22} element="N" />
          <AtomBall x={234} y={86} r={14} element="H" />
          <ChemSvgLabel x={170} y={174} size={14} weight={600} fill={CHEM_INK.navy}>
            [NH₄]⁺: N vẫn đủ 8e (4 liên kết tương đương)
          </ChemSvgLabel>
        </g>
      )}
    </svg>
  );
}

export function HinhGionSvg({ className = SVG_BASE_CLASS, testId = 'hinh-gion-svg' }) {
  const renderGrid = (x0, shift) => {
    const nodes = [];
    for (let r = 0; r < 4; r += 1) {
      for (let c = 0; c < 4; c += 1) {
        const isCl = (r + c) % 2 === 1;
        const x = x0 + c * 32 + (r < 2 ? shift : 0);
        const y = 26 + r * 31 - (shift && r < 2 ? 8 : 0);
        nodes.push(
          <AtomBall
            key={`${x0}_${r}_${c}`}
            x={x}
            y={y}
            r={isCl ? 16 : 10}
            element={isCl ? 'Cl' : 'Na'}
            label={isCl ? '−' : '+'}
            fontSize={14}
          />,
        );
      }
    }
    return nodes;
  };

  return (
    <svg
      viewBox="0 0 340 188"
      className={className}
      role="img"
      aria-label="Tinh thể ion giòn vì khi trượt các ion cùng dấu đẩy nhau"
      data-testid={testId}
      fontFamily='"Inter Variable", Inter, system-ui, sans-serif'
    >
      {renderGrid(24, 0)}
      {renderGrid(192, 32)}
      <path d="M178 68H322" stroke={CHEM_INK.cam} strokeWidth="2" strokeDasharray="5 4" />
      <ChemArrow x1={132} y1={41} x2={164} y2={41} color={CHEM_INK.cam} />
      <ChemSvgLabel x={72} y={154} size={14} weight={700}>
        Ion trái dấu
      </ChemSvgLabel>
      <ChemSvgLabel x={72} y={174} size={14} weight={500} fill={CHEM_INK.phu}>
        hút nhau
      </ChemSvgLabel>
      <ChemSvgLabel x={252} y={154} size={14} weight={700}>
        Trượt một hàng
      </ChemSvgLabel>
      <ChemSvgLabel x={252} y={174} size={14} weight={500} fill={CHEM_INK.phu}>
        cùng dấu đẩy, vỡ
      </ChemSvgLabel>
    </svg>
  );
}

/**
 * 4 kiểu xen phủ orbital (s–s, s–p, p–p trục, p–p bên π) với clipPath giao hình thật.
 * Với π: vùng xen phủ nằm hoàn toàn phía trên và phía dưới trục, KHÔNG nằm trên trục.
 */
export function XenPhuSvg({ kind = 'ss', className = 'w-full h-auto block select-none', testId }) {
  const id = useSvgUid('xp');
  const specs = {
    ss: {
      a: [{ cx: 64, cy: 58, rx: 34, ry: 34 }],
      b: [{ cx: 106, cy: 58, rx: 34, ry: 34 }],
      nuclei: [64, 106],
      title: 's–s, liên kết σ',
    },
    sp: {
      a: [{ cx: 40, cy: 58, rx: 32, ry: 32 }],
      b: [
        { cx: 88, cy: 58, rx: 29, ry: 19 },
        { cx: 136, cy: 58, rx: 19, ry: 14 },
      ],
      nuclei: [40, 117],
      title: 's–p, liên kết σ',
    },
    pp: {
      a: [
        { cx: 24, cy: 58, rx: 17, ry: 13 },
        { cx: 69, cy: 58, rx: 28, ry: 18 },
      ],
      b: [
        { cx: 106, cy: 58, rx: 28, ry: 18 },
        { cx: 151, cy: 58, rx: 17, ry: 13 },
      ],
      nuclei: [41, 134],
      title: 'p–p trục, liên kết σ',
    },
    pi: {
      a: [
        { cx: 66, cy: 31, rx: 23, ry: 26 },
        { cx: 66, cy: 85, rx: 23, ry: 26 },
      ],
      b: [
        { cx: 104, cy: 31, rx: 23, ry: 26 },
        { cx: 104, cy: 85, rx: 23, ry: 26 },
      ],
      nuclei: [66, 104],
      title: 'p–p bên, liên kết π',
    },
  };
  const cfg = specs[kind] || specs.ss;

  return (
    <svg
      viewBox="0 0 170 144"
      className={className}
      role="img"
      aria-label={`Xen phủ ${cfg.title}`}
      data-testid={testId || `xen-phu-svg-${kind}`}
      fontFamily='"Inter Variable", Inter, system-ui, sans-serif'
    >
      <defs>
        <radialGradient id={`${id}a`} cx="0.5" cy="0.5" r="0.55">
          <stop offset="0" stopColor="#BBD3FF" />
          <stop offset="1" stopColor="#3B78E7" />
        </radialGradient>
        <radialGradient id={`${id}b`} cx="0.5" cy="0.5" r="0.55">
          <stop offset="0" stopColor="#FFD9BF" />
          <stop offset="1" stopColor="#E8743B" />
        </radialGradient>
        <clipPath id={`${id}c`}>
          {cfg.a.map((e, i) => (
            <ellipse key={i} cx={e.cx} cy={e.cy} rx={e.rx} ry={e.ry} />
          ))}
        </clipPath>
      </defs>

      <path d="M4 58H166" stroke="#94A3B8" strokeDasharray="4 4" />
      <g fill={`url(#${id}a)`} fillOpacity="0.75" stroke="#1D4ED8" strokeWidth="1.5">
        {cfg.a.map((e, i) => (
          <ellipse key={i} cx={e.cx} cy={e.cy} rx={e.rx} ry={e.ry} />
        ))}
      </g>
      <g fill={`url(#${id}b)`} fillOpacity="0.75" stroke="#B4481A" strokeWidth="1.5">
        {cfg.b.map((e, i) => (
          <ellipse key={i} cx={e.cx} cy={e.cy} rx={e.rx} ry={e.ry} />
        ))}
      </g>
      <g clipPath={`url(#${id}c)`} fill="#0B8F63" fillOpacity="0.92" data-overlap-intersection={kind}>
        {cfg.b.map((e, i) => (
          <ellipse key={i} cx={e.cx} cy={e.cy} rx={e.rx} ry={e.ry} />
        ))}
      </g>
      {cfg.nuclei.map((nx, i) => (
        <circle key={i} cx={nx} cy={58} r={4} fill={CHEM_INK.navy} />
      ))}
      <ChemSvgLabel x={85} y={135} size={14} weight={600}>
        {cfg.title}
      </ChemSvgLabel>
    </svg>
  );
}

export function HinhNuocSvg({ className = SVG_BASE_CLASS, testId = 'hinh-nuoc-svg' }) {
  const aH = computeBentCoords2D(84, 96, 46, STANDARD_BOND_ANGLES_DEG.H2O, 52.25);
  return (
    <svg
      viewBox="0 0 340 202"
      className={className}
      role="img"
      aria-label="Hai phân tử nước nối nhau bằng liên kết hydrogen với góc H-O-H 104,5 độ"
      data-testid={testId}
      fontFamily='"Inter Variable", Inter, system-ui, sans-serif'
    >
      <WaterMolecule2D x={84} y={96} rotateDeg={52.25} />
      <WaterMolecule2D x={256} y={96} rotateDeg={54} />
      <HBondLine x1={aH[0][0] + 17} y1={96} x2={204} y2={96} />
      <ChemSvgLabel x={170} y={28} size={15} weight={700} fill={LUC.hb.mau}>
        Liên kết hydrogen
      </ChemSvgLabel>
      <NhanDau x={131} y={132} sign="+" />
      <NhanDau x={232} y={56} sign="-" />
      <ChemSvgLabel x={170} y={192} size={14} weight={500} fill={CHEM_INK.phu}>
        Mỗi góc H–O–H bằng 104,5°
      </ChemSvgLabel>
    </svg>
  );
}

// 11. VAN DER WAALS chuẩn hinh-mau-2.js: 14 chấm cam electron trượt mượt trong 0,7s
const VDW_DIEM_E = Array.from({ length: 14 }, (_, i) => {
  const r = Math.sqrt((i + 0.9) / 14.6);
  const g = i * 137.5 * RAD;
  return [r * Math.cos(g), r * Math.sin(g)];
});
const VDW_LECH_E = [
  [0.57, 0.01], [0.37, 0.19], [0.43, -0.38], [0.57, 0.35],
  [0.36, -0.13], [0.67, -0.3], [0.33, 0.57], [0.25, -0.56],
  [0.79, 0.23], [0.17, 0.34], [0.6, -0.67], [0.54, 0.72],
  [0.01, -0.4], [0.88, -0.17],
];

function VdwAtomWithElectrons({ x, y, R, shifted, gradId }) {
  return (
    <g>
      <defs>
        <linearGradient id={gradId}>
          <stop offset="0" stopColor="#A9C6FF" />
          <stop offset="0.5" stopColor="#F5F7FB" />
          <stop offset="1" stopColor="#FFB4A8" />
        </linearGradient>
      </defs>
      <circle cx={x} cy={y} r={R} fill="#EAF0F8" stroke="#94A3B8" strokeWidth="1.6" />
      <circle
        className="mo vdw-cloud-fade"
        cx={x}
        cy={y}
        r={R - 1}
        fill={`url(#${gradId})`}
        opacity={shifted ? 1 : 0}
      />
      <circle cx={x} cy={y} r="11" fill="#475569" />
      <text
        x={x}
        y={y + 6}
        textAnchor="middle"
        fontSize={18}
        fontWeight={800}
        fill="#FFFFFF"
        fontFamily='"Inter Variable", Inter, system-ui, sans-serif'
      >
        +
      </text>
      {VDW_DIEM_E.map((p, i) => {
        let [u, v] = shifted ? VDW_LECH_E[i] : p;
        const h = Math.hypot(u, v) || 1;
        if (h < 0.34) {
          u *= 0.34 / h;
          v *= 0.34 / h;
        }
        const tx = (x + u * R * 0.9).toFixed(1);
        const ty = (y + v * R * 0.9).toFixed(1);
        return (
          <g
            key={i}
            className="e vdw-e-glide"
            style={{ transform: `translate(${tx}px, ${ty}px)` }}
          >
            <circle r="4.5" fill={CHEM_INK.e} stroke="#FFFFFF" strokeWidth="1.2" />
          </g>
        );
      })}
    </g>
  );
}

export function HinhVdwSvg({ step = 0, className = SVG_BASE_CLASS, testId = 'hinh-vdw-svg' }) {
  const k = Math.max(0, Math.min(2, Number(step) || 0));
  const uid0 = useSvgUid('vdwL');
  const uid1 = useSvgUid('vdwR');
  const centers = k === 2 ? [94, 246] : [82, 258];
  const shifts = [[0, 0], [1, 0], [1, 1]][k];
  const R = 62;
  const titles = [
    '1. Electron phân bố đều',
    '2. Electron dồn sang một bên',
    '3. Đầu δ− hút đầu δ+',
  ];
  const subtitles = [
    'Hai nguyên tử chưa hút nhau',
    'Chỉ trong chốc lát, tạo lưỡng cực tạm thời',
    'Nguyên tử bên cạnh lệch theo, hút nhau yếu',
  ];

  return (
    <svg
      viewBox="0 0 340 236"
      className={className}
      role="img"
      aria-label={`Lực van der Waals, bước ${k + 1}`}
      data-testid={testId}
      data-vdw-step={k}
      fontFamily='"Inter Variable", Inter, system-ui, sans-serif'
    >
      {k === 2 && (
        <g>
          <ChemArrow x1={66} y1={14} x2={158} y2={14} color={LUC.vdw.mau} />
          <ChemArrow x1={274} y1={14} x2={182} y2={14} color={LUC.vdw.mau} />
        </g>
      )}
      {centers.map((x, i) => (
        <g key={i}>
          <VdwAtomWithElectrons x={x} y={92} R={R} shifted={Boolean(shifts[i])} gradId={i === 0 ? uid0 : uid1} />
          {shifts[i] ? (
            <>
              <NhanDau x={x - 42} y={174} sign="+" />
              <NhanDau x={x + 42} y={174} sign="-" />
            </>
          ) : (
            <text
              x={x}
              y={179}
              textAnchor="middle"
              fontSize={14}
              fontWeight={500}
              fill={CHEM_INK.phu}
              fontFamily='"Inter Variable", Inter, system-ui, sans-serif'
            >
              Chưa lệch
            </text>
          )}
        </g>
      ))}
      {k === 2 && (
        <g data-testid="vdw-attraction-lines">
          <VdwLine x1={157} y1={92} x2={184} y2={92} />
        </g>
      )}
      <text
        x={170}
        y={207}
        textAnchor="middle"
        fontSize={16}
        fontWeight={700}
        fill={CHEM_INK.navy}
        fontFamily='"Inter Variable", Inter, system-ui, sans-serif'
      >
        {titles[k]}
      </text>
      <text
        x={170}
        y={228}
        textAnchor="middle"
        fontSize={14}
        fontWeight={500}
        fill={CHEM_INK.phu}
        fontFamily='"Inter Variable", Inter, system-ui, sans-serif'
      >
        {subtitles[k]}
      </text>
    </svg>
  );
}

// Hai loại lực cùng lúc trên hai phân tử ethanol (hinhHaiLuc trong hinh-mau-2.js)
export function HinhHaiLucSvg({ className = SVG_BASE_CLASS, testId = 'hinh-hai-luc-svg' }) {
  const mols = [
    [50, 195, 210, 90, 48],
    [50, 206, 250, 180, 168],
  ];
  return (
    <svg
      viewBox="10 10 342 198"
      className={className}
      role="img"
      aria-label="Hai phân tử ethanol: liên kết hydrogen nét đỏ đậm giữa H và O, lực van der Waals nét xanh mảnh giữa hai gốc C2H5"
      data-testid={testId}
      fontFamily='"Inter Variable", Inter, system-ui, sans-serif'
    >
      <HBondLine x1={207} y1={106} x2={206} y2={146} />
      <VdwLine x1={50} y1={82} x2={50} y2={134} />
      {mols.map(([c, oX, hx, hy, y], i) => (
        <g key={i}>
          <BondStick x1={c} y1={y} x2={oX} y2={y} />
          <BondStick x1={oX} y1={y} x2={hx} y2={hy} />
          <AtomBall x={c} y={y} r={33} element="C" label="C₂H₅" fontSize={14} />
          <AtomBall x={oX} y={y} r={21} element="O" />
          <AtomBall x={hx} y={hy} r={14} element="H" />
        </g>
      ))}
      <text x={64} y={113} textAnchor="start" fontSize={14.5} fontWeight={600} fill={LUC.vdw.mau}>
        van der Waals
      </text>
      <text x={220} y={128} textAnchor="start" fontSize={14.5} fontWeight={700} fill={LUC.hb.mau}>
        Liên kết hydrogen
      </text>
      <text x={180} y={220} textAnchor="middle" fontSize={14} fontWeight={500} fill={CHEM_INK.phu}>
        Liên kết hydrogen mạnh hơn van der Waals
      </text>
    </svg>
  );
}

export function HinhLuongCucSvg({ className = SVG_BASE_CLASS, testId = 'hinh-luong-cuc-svg' }) {
  const pairs = [
    [42, 100],
    [210, 268],
  ];
  return (
    <svg
      viewBox="0 0 340 170"
      className={className}
      role="img"
      aria-label="Hai phân tử HCl hút nhau giữa đầu âm và đầu dương"
      data-testid={testId}
      fontFamily='"Inter Variable", Inter, system-ui, sans-serif'
    >
      {pairs.map(([a, b], i) => (
        <g key={i}>
          <BondStick x1={a} y1={60} x2={b} y2={60} />
          <AtomBall x={a} y={60} r={19} element="H" />
          <AtomBall x={b} y={60} r={32} element="Cl" />
          <NhanDau x={a} y={112} sign="+" />
          <NhanDau x={b} y={112} sign="-" />
        </g>
      ))}
      <VdwLine x1={141} y1={60} x2={184} y2={60} />
      <text x={170} y={158} textAnchor="middle" fontSize={13.5} fontWeight={500} fill={CHEM_INK.phu}>
        Đầu δ− của phân tử này hút đầu δ+ của phân tử kia
      </text>
    </svg>
  );
}

export function HinhHeXeSvg({ className = SVG_BASE_CLASS, testId = 'hinh-he-xe-svg' }) {
  const makeShells = (counts) =>
    counts.flatMap((c, i) =>
      Array.from({ length: c }, (_, j) => {
        const g = (j / c) * 2 * Math.PI + i * 0.4;
        const r = counts.length === 1 ? 0.62 : 0.3 + i * 0.15;
        return [r * Math.cos(g), r * Math.sin(g)];
      }),
    );

  const hePts = makeShells([2]);
  const xePts = makeShells([2, 8, 18, 18, 8]);

  const renderAtom = (x, R, pts, dotR) => (
    <g>
      <circle cx={x} cy={72} r={R} fill="#EAF0F8" stroke="#94A3B8" strokeWidth="1.6" />
      <circle cx={x} cy={72} r={R > 50 ? 12 : 8} fill="#475569" />
      <text
        x={x}
        y={R > 50 ? 78 : 77}
        textAnchor="middle"
        fontSize={R > 50 ? 18 : 14}
        fontWeight={800}
        fill="#FFFFFF"
      >
        +
      </text>
      {pts.map(([a, b], idx) => (
        <circle
          key={idx}
          cx={(x + a * R).toFixed(1)}
          cy={(72 + b * R).toFixed(1)}
          r={dotR}
          fill={CHEM_INK.e}
        />
      ))}
    </g>
  );

  return (
    <svg
      viewBox="0 0 340 226"
      className={className}
      role="img"
      aria-label="He có 2 electron, sôi ở -269 độ C. Xe có 54 electron, sôi ở -108 độ C"
      data-testid={testId}
      fontFamily='"Inter Variable", Inter, system-ui, sans-serif'
    >
      {renderAtom(82, 40, hePts, 4.5)}
      {renderAtom(250, 62, xePts, 2.9)}
      {[
        [82, 'He: 2 electron', '−269 °C'],
        [250, 'Xe: 54 electron', '−108 °C'],
      ].map(([x, a, b]) => (
        <g key={x}>
          <text x={x} y={160} textAnchor="middle" fontSize={16} fontWeight={700} fill={CHEM_INK.navy}>
            {a}
          </text>
          <text x={x} y={182} textAnchor="middle" fontSize={14.5} fontWeight={600} fill={CHEM_INK.phu}>
            sôi ở {b}
          </text>
        </g>
      ))}
      <text x={170} y={216} textAnchor="middle" fontSize={14.5} fontWeight={600} fill={LUC.vdw.mau}>
        Nhiều electron hơn thì hút nhau mạnh hơn
      </text>
    </svg>
  );
}

export function HinhPentaneSvg({
  className = SVG_BASE_CLASS,
  testId = 'hinh-pentane-svg',
  pentaneBp = '36,1 °C',
  neopentaneBp = '9,5 °C',
}) {
  const orangeCloud = ['#F6B48C', '#FFE3D1', '#B4481A'];
  const renderChain = (y) => {
    const pts = [0, 1, 2, 3, 4].map((i) => [30 + i * 24, y + (i % 2 ? -6 : 6)]);
    return (
      <g>
        {pts.slice(1).map((q, i) => (
          <BondStick key={`cb-${y}-${i}`} x1={pts[i][0]} y1={pts[i][1]} x2={q[0]} y2={q[1]} width={4} />
        ))}
        {pts.map((q, i) => (
          <AtomBall key={`ca-${y}-${i}`} x={q[0]} y={q[1]} r={7} element="C" label="" />
        ))}
      </g>
    );
  };
  const renderNeo = (x) => {
    const pts = [
      [-15, -15],
      [15, -15],
      [-15, 15],
      [15, 15],
    ].map(([dx, dy]) => [x + dx, 68 + dy]);
    return (
      <g>
        {pts.map((q, i) => (
          <BondStick key={`nb-${x}-${i}`} x1={x} y1={68} x2={q[0]} y2={q[1]} width={4} />
        ))}
        {pts.map((q, i) => (
          <AtomBall key={`na-${x}-${i}`} x={q[0]} y={q[1]} r={7} element="C" label="" />
        ))}
        <AtomBall x={x} y={68} r={7} element="C" label="" />
      </g>
    );
  };

  return (
    <svg
      viewBox="0 0 340 196"
      className={className}
      role="img"
      aria-label="Pentane tiếp xúc nhiều nên sôi cao hơn neopentane"
      data-testid={testId}
      fontFamily='"Inter Variable", Inter, system-ui, sans-serif'
    >
      <ElectronCloudEllipse cx={78} cy={44} rx={72} ry={25} />
      <ElectronCloudEllipse cx={78} cy={92} rx={72} ry={25} colors={orangeCloud} />
      {renderChain(44)}
      {renderChain(92)}
      <path d="M34 68H122" stroke={CHEM_INK.la} strokeWidth="7" strokeLinecap="round" />

      <ElectronCloudEllipse cx={214} cy={68} rx={36} ry={36} />
      <ElectronCloudEllipse cx={286} cy={68} rx={36} ry={36} colors={orangeCloud} />
      {renderNeo(214)}
      {renderNeo(286)}
      <path d="M250 61V75" stroke={CHEM_INK.la} strokeWidth="7" strokeLinecap="round" />

      <ChemSvgLabel x={78} y={140} size={14} weight={700}>
        Pentane
      </ChemSvgLabel>
      <ChemSvgLabel x={78} y={160} size={14} weight={500} fill={CHEM_INK.phu}>
        sôi ở {pentaneBp}
      </ChemSvgLabel>
      <ChemSvgLabel x={250} y={140} size={14} weight={700}>
        Neopentane
      </ChemSvgLabel>
      <ChemSvgLabel x={250} y={160} size={14} weight={500} fill={CHEM_INK.phu}>
        sôi ở {neopentaneBp}
      </ChemSvgLabel>
      <ChemSvgLabel x={170} y={187} size={14} weight={600} fill={CHEM_INK.la}>
        Vạch xanh: chỗ tiếp xúc (minh họa)
      </ChemSvgLabel>
    </svg>
  );
}

export function HinhSoiSvg({
  data = [
    ['HF', 19.5],
    ['HCl', -84.9],
    ['HBr', -66.7],
    ['HI', -35.8],
  ],
  highlightIndex = 0,
  highlightIndices = null,
  caption = 'HF cao nhất vì có liên kết hydrogen',
  barTestIdPrefix = null,
  selectedFormula = null,
  onSelectFormula = null,
  className = SVG_BASE_CLASS,
  testId = 'hinh-soi-svg',
}) {
  const maxPos = Math.max(20, ...data.map(([, v]) => (v > 0 ? v : 0)));
  const maxNeg = Math.max(20, ...data.map(([, v]) => (v < 0 ? Math.abs(v) : 0)));
  const isDefaultHx = data.length === 4 && maxPos <= 25 && maxNeg <= 95;
  const zeroY = isDefaultHx ? 58 : Math.round(32 + (maxPos / (maxPos + maxNeg)) * 136);
  const scale = isDefaultHx ? 1.35 : 136 / (maxPos + maxNeg);
  const yOf = (v) => zeroY - v * scale;
  const count = data.length;
  const startX = count <= 4 ? 108 : 80;
  const stepX = count <= 4 ? 62 : Math.floor(244 / Math.max(1, count - 1));
  const barW = count <= 4 ? 40 : Math.min(34, Math.max(22, stepX - 10));
  const hiSet = Array.isArray(highlightIndices) ? new Set(highlightIndices) : new Set([highlightIndex]);

  return (
    <svg
      viewBox="0 0 340 234"
      className={className}
      role="img"
      aria-label="Biểu đồ nhiệt độ sôi theo cùng một thang đo quanh mốc 0 độ C"
      data-testid={testId}
      fontFamily='"Inter Variable", Inter, system-ui, sans-serif'
    >
      <path d={`M20 ${zeroY}H330`} stroke={CHEM_INK.navy} strokeWidth="1.6" />
      <ChemSvgLabel x={20} y={zeroY - 8} anchor="start" size={14} weight={500} fill={CHEM_INK.phu}>
        0 °C
      </ChemSvgLabel>
      {data.map(([name, val], i) => {
        const x = startX + i * stepX;
        const top = Math.min(yOf(val), zeroY);
        const h = Math.max(5, Math.abs(val) * scale);
        const isHi = hiSet.has(i);
        const barFill = isHi ? CHEM_INK.cam : '#8FA3BD';
        const isSel = selectedFormula && selectedFormula === name;
        const formatted = `${val > 0 ? '+' : val < 0 ? '−' : ''}${String(Math.abs(val)).replace('.', ',')}`;
        return (
          <g
            key={name}
            data-testid={barTestIdPrefix ? `${barTestIdPrefix}-${name}` : undefined}
            data-bar-fill={barFill}
            onClick={onSelectFormula ? () => onSelectFormula(name) : undefined}
            className={onSelectFormula ? 'cursor-pointer' : undefined}
          >
            <rect
              x={x - barW / 2}
              y={top}
              width={barW}
              height={h}
              rx={4}
              fill={barFill}
              stroke={isSel ? CHEM_INK.navy : 'none'}
              strokeWidth={isSel ? 2.2 : 0}
            />
            <ChemSvgLabel x={x} y={val >= 0 ? top - 8 : top + h + 18} size={count > 4 ? 13 : 14} weight={600}>
              {formatted}
            </ChemSvgLabel>
            <ChemSvgLabel x={x} y={val >= 0 ? zeroY + 20 : zeroY - 8} size={count > 4 ? 13 : 14} weight={700}>
              {name}
            </ChemSvgLabel>
          </g>
        );
      })}
      {caption ? (
        <ChemSvgLabel x={20} y={226} anchor="start" size={14} weight={600} fill={CHEM_INK.cam}>
          {caption}
        </ChemSvgLabel>
      ) : null}
    </svg>
  );
}

/* ==================== CHƯƠNG 4: OXI HÓA - KHỬ ==================== */

// 8. Zn + CuSO₄ chuẩn hinh-mau-3.js (hinhZnCuSO4): chữ "2e" nằm ngoài thanh kẽm, không đè mép
export function HinhZnCuSvg({ className = SVG_BASE_CLASS, testId = 'hinh-zn-cu-svg' }) {
  return (
    <svg
      viewBox="0 0 340 268"
      className={className}
      role="img"
      aria-label="Zn nhường 2 electron cho ion Cu2+, tạo Zn2+ và Cu"
      data-testid={testId}
      fontFamily='"Inter Variable", Inter, system-ui, sans-serif'
    >
      <path d="M36 74H304V214Q304 226 292 226H48Q36 226 36 214Z" fill="#CFE6F7" />
      <path d="M34 46V214Q34 228 48 228H292Q306 228 306 214V46" fill="none" stroke={CHEM_INK.kinh} strokeWidth="3" />
      <rect x="70" y="24" width="62" height="182" rx="6" fill="#A9B6C2" stroke={CHEM_INK.kinh} strokeWidth="2" />
      {[150, 164, 178, 192].map((y) => (
        <circle key={y} cx="134" cy={y} r="7" fill={ATOM_PALETTE.Cu.c} stroke={ATOM_PALETTE.Cu.dk} />
      ))}
      <ChemSvgLabel x={101} y={48} size={14.5} weight={700}>
        Kẽm
      </ChemSvgLabel>
      <AtomBall x={101} y={108} r={20} element="Zn" label="Zn" />
      <ChemArrow x1={136} y1={108} x2={206} y2={108} color={MAU_E.Zn} />
      <ChemSvgLabel x={171} y={98} size={16} weight={700} fill={MAU_E.Zn}>
        2e
      </ChemSvgLabel>
      <AtomBall x={232} y={108} r={23} element="Cu" label="Cu²⁺" />
      <ChemArrow x1={146} y1={180} x2={206} y2={180} color={CHEM_INK.phu} />
      <AtomBall x={232} y={180} r={23} element="Zn" label="Zn²⁺" />
      <ChemSvgLabel x={222} y={62} size={14.5} weight={600} fill={CHEM_INK.phu}>
        Dung dịch CuSO₄
      </ChemSvgLabel>
      <ChemSvgLabel x={170} y={255} size={14.5} weight={600} fill={CHEM_INK.phu}>
        Zn tan ra, Cu đỏ bám lên thanh kẽm
      </ChemSvgLabel>
    </svg>
  );
}

const DEFAULT_OX_ROWS = [
  {
    el: 'N',
    color: CHEM_INK.xanh,
    minVal: -3,
    maxVal: 7,
    points: [
      [-3, 'NH₃', false],
      [0, 'N₂', false],
      [1, 'N₂O', true],
      [2, 'NO', false],
      [4, 'NO₂', true],
      [5, 'HNO₃', false],
    ],
  },
  {
    el: 'S',
    color: '#94700A',
    minVal: -3,
    maxVal: 7,
    points: [
      [-2, 'H₂S', false],
      [0, 'S', false],
      [4, 'SO₂', false],
      [6, 'H₂SO₄', false],
    ],
  },
];

export function HinhSoOxiSvg({
  rows = DEFAULT_OX_ROWS,
  className = SVG_BASE_CLASS,
  testId = 'hinh-so-oxi-svg',
  ariaLabel = 'Thang số oxi hóa của các nguyên tố',
}) {
  const rowGap = 104;
  const totalH = 48 + rows.length * rowGap;

  return (
    <svg
      viewBox={`0 0 388 ${totalH}`}
      className={className}
      role="img"
      aria-label={ariaLabel}
      data-testid={testId}
      fontFamily='"Inter Variable", Inter, system-ui, sans-serif'
    >
      {rows.map((row, rIdx) => {
        const y = 74 + rIdx * rowGap;
        const minV = row.minVal ?? -3;
        const maxV = row.maxVal ?? 7;
        const span = Math.max(1, maxV - minV);
        const xOf = (v) => 48 + ((v - minV) / span) * 282;
        return (
          <g key={row.el} data-ox-axis-row={row.el}>
            <path d={`M40 ${y}H342`} stroke="#94A3B8" strokeWidth="2" />
            <ChemSvgLabel x={20} y={y + 6} size={18} weight={800} fill={row.color}>
              {row.el}
            </ChemSvgLabel>
            {row.points.map(([val, formula, raised, customValLabel, opts]) => {
              const px = xOf(val);
              const valText =
                customValLabel !== undefined
                  ? customValLabel
                  : val > 0
                    ? `+${val}`
                    : val < 0
                      ? `−${Math.abs(val)}`
                      : '0';
              const dropBottom = Boolean(opts?.dropBottom);
              const labelOffsetX = Number(opts?.labelOffsetX || 0);
              const bottomOffsetX = Number(opts?.bottomOffsetX || 0);
              return (
                <g key={`${row.el}_${val}_${formula}`} data-ox-point={`${row.el}:${formula}`} data-ox-x={px.toFixed(2)}>
                  <circle cx={px} cy={y} r={6} fill={row.color} />
                  {raised && (
                    <path
                      d={`M${px} ${y - 28}V${y - 8}`}
                      stroke="#94A3B8"
                      strokeWidth="1.4"
                    />
                  )}
                  <ChemSvgLabel
                    x={px + labelOffsetX}
                    y={y + (raised ? -34 : -14)}
                    size={16.5}
                    weight={700}
                  >
                    {formula}
                  </ChemSvgLabel>
                  {dropBottom && (
                    <path
                      d={`M${px} ${y + 8}V${y + 25}`}
                      stroke="#94A3B8"
                      strokeWidth="1.4"
                    />
                  )}
                  <ChemSvgLabel
                    x={px + bottomOffsetX}
                    y={y + (dropBottom ? 44 : 24)}
                    size={16}
                    weight={600}
                    fill={CHEM_INK.phu}
                  >
                    {valText}
                  </ChemSvgLabel>
                </g>
              );
            })}
          </g>
        );
      })}
    </svg>
  );
}

/* ==================== CHƯƠNG 5 & 6: NĂNG LƯỢNG - TỐC ĐỘ ==================== */

export function HinhNangLuongSvg({ className = SVG_BASE_CLASS, testId = 'hinh-nang-luong-svg' }) {
  return (
    <svg
      viewBox="0 0 340 228"
      className={className}
      role="img"
      aria-label="Xúc tác làm giảm năng lượng hoạt hóa, không đổi biến thiên enthalpy"
      data-testid={testId}
      fontFamily='"Inter Variable", Inter, system-ui, sans-serif'
    >
      <ChemArrow x1={30} y1={204} x2={30} y2={12} color={CHEM_INK.phu} />
      <ChemArrow x1={30} y1={204} x2={332} y2={204} color={CHEM_INK.phu} />
      <path
        d="M44 112H90C130 112 134 34 170 34S212 172 250 172H322"
        fill="none"
        stroke={CHEM_INK.navy}
        strokeWidth="3"
      />
      <path
        d="M90 112C130 112 138 72 170 72S212 172 250 172"
        fill="none"
        stroke={CHEM_INK.la}
        strokeWidth="3"
        strokeDasharray="7 5"
      />
      <path d="M90 112H300" stroke="#94A3B8" strokeDasharray="3 4" />
      <ChemArrow x1={170} y1={112} x2={170} y2={40} color={CHEM_INK.cam} />
      <ChemArrow x1={292} y1={112} x2={292} y2={168} color={CHEM_INK.xanh} />
      <ChemSvgLabel x={162} y={92} anchor="end" size={14} weight={700} fill={CHEM_INK.cam}>
        E<tspan dy="3" fontSize="11">a</tspan>
      </ChemSvgLabel>
      <ChemSvgLabel x={284} y={146} anchor="end" size={14} weight={700} fill={CHEM_INK.xanh}>
        ΔH &lt; 0
      </ChemSvgLabel>
      <ChemSvgLabel x={44} y={134} anchor="start" size={14} weight={600}>
        Chất đầu
      </ChemSvgLabel>
      <ChemSvgLabel x={292} y={192} size={14} weight={600}>
        Sản phẩm
      </ChemSvgLabel>
      <ChemSvgLabel x={196} y={32} anchor="start" size={14} weight={600}>
        Không xúc tác
      </ChemSvgLabel>
      <ChemSvgLabel x={206} y={84} anchor="start" size={14} weight={600} fill={CHEM_INK.la}>
        Có xúc tác
      </ChemSvgLabel>
      <ChemSvgLabel x={180} y={222} size={14} weight={500} fill={CHEM_INK.phu}>
        Tiến trình phản ứng
      </ChemSvgLabel>
    </svg>
  );
}

/* ==================== CHƯƠNG 7: HALOGEN ==================== */

export function HinhHalogenSvg({ className = SVG_BASE_CLASS, testId = 'hinh-halogen-svg' }) {
  const baseUid = useSvgUid('hal');
  const bottlePath = 'M22 20H58V40Q74 46 74 62V128Q74 138 64 138H16Q6 138 6 128V62Q6 46 22 40Z';
  const bottles = [
    { sym: 'F₂', state: 'khí', colorTxt: 'lục nhạt', fill: '#E2F0B8', vapor: '' },
    { sym: 'Cl₂', state: 'khí', colorTxt: 'vàng lục', fill: '#C9DB4E', vapor: '' },
    { sym: 'Br₂', state: 'lỏng', colorTxt: 'nâu đỏ', fill: '#8C2F14', vapor: '#E0A07A' },
    { sym: 'I₂', state: 'rắn', colorTxt: 'đen tím', fill: '#33203F', vapor: '#CDA9DD' },
  ];
  const crystals = [
    [14, 126, 20],
    [30, 132, 8],
    [46, 122, 32],
    [60, 131, 12],
    [38, 114, 50],
    [24, 118, 65],
  ];

  return (
    <svg
      viewBox="0 0 344 208"
      className={className}
      role="img"
      aria-label="F2 khí lục nhạt, Cl2 khí vàng lục, Br2 lỏng nâu đỏ, I2 rắn đen tím"
      data-testid={testId}
      fontFamily='"Inter Variable", Inter, system-ui, sans-serif'
    >
      {bottles.map((b, i) => {
        const clipId = `${baseUid}_${i}`;
        return (
          <g key={b.sym} transform={`translate(${2 + i * 86} 0)`}>
            <defs>
              <clipPath id={clipId}>
                <path d={bottlePath} />
              </clipPath>
            </defs>
            <path d={bottlePath} fill="#FFFFFF" />
            <g clipPath={`url(#${clipId})`}>
              <rect y="20" width="80" height="120" fill={b.vapor || b.fill} fillOpacity={b.vapor ? 0.45 : 0.95} />
              {i === 2 && (
                <>
                  <rect y="98" width="80" height="42" fill={b.fill} />
                  <ellipse cx="40" cy="98" rx="34" ry="5" fill="#B04A22" />
                </>
              )}
              {i === 3 &&
                crystals.map(([cx, cy, rot], ci) => (
                  <rect
                    key={ci}
                    x={cx - 9}
                    y={cy - 5}
                    width="19"
                    height="10"
                    rx="2"
                    transform={`rotate(${rot} ${cx} ${cy})`}
                    fill={b.fill}
                    stroke="#8E6BA3"
                  />
                ))}
            </g>
            <path d={bottlePath} fill="none" stroke={CHEM_INK.kinh} strokeWidth="2.4" />
            <rect x="24" y="8" width="32" height="14" rx="3" fill="#94A3B8" />
            <path d="M15 64V118" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" strokeOpacity="0.7" />
            <ChemSvgLabel x={40} y={160} size={16} weight={700}>
              {b.sym}
            </ChemSvgLabel>
            <ChemSvgLabel x={40} y={180} size={14} weight={500} fill={CHEM_INK.phu}>
              {b.state}
            </ChemSvgLabel>
            <ChemSvgLabel x={40} y={199} size={14} weight={500} fill={CHEM_INK.phu}>
              {b.colorTxt}
            </ChemSvgLabel>
          </g>
        );
      })}
    </svg>
  );
}

export function HinhKetTuaSvg({ className = SVG_BASE_CLASS, testId = 'hinh-ket-tua-svg' }) {
  const tubes = [
    ['AgCl', HALOGEN_PALETTE.AgCl],
    ['AgBr', HALOGEN_PALETTE.AgBr],
    ['AgI', HALOGEN_PALETTE.AgI],
  ];
  return (
    <svg
      viewBox="0 0 300 190"
      className={className}
      role="img"
      aria-label="AgCl trắng, AgBr vàng nhạt, AgI vàng đậm"
      data-testid={testId}
      fontFamily='"Inter Variable", Inter, system-ui, sans-serif'
    >
      <TestTubeRackBg width={300} height={190} />
      {tubes.map(([label, precip], i) => (
        <ChemTestTube
          key={label}
          x={5 + i * 100}
          label={label}
          layers={[[HALOGEN_PALETTE.nuoc, 88]]}
          precipitateColor={precip}
        />
      ))}
    </svg>
  );
}

export function HinhHexaneSvg({ className = SVG_BASE_CLASS, testId = 'hinh-hexane-svg' }) {
  const tubes = [
    ['NaCl', HALOGEN_PALETTE.hexane],
    ['NaBr', HALOGEN_PALETTE.Br2],
    ['NaI', HALOGEN_PALETTE.I2],
  ];
  return (
    <svg
      viewBox="0 0 300 190"
      className={className}
      role="img"
      aria-label="Lớp hexane ở trên: không màu, da cam, tím"
      data-testid={testId}
      fontFamily='"Inter Variable", Inter, system-ui, sans-serif'
    >
      <TestTubeRackBg width={300} height={190} />
      {tubes.map(([label, topColor], i) => (
        <ChemTestTube
          key={label}
          x={5 + i * 100}
          label={label}
          layers={[
            [topColor, 40],
            [HALOGEN_PALETTE.nuoc, 62],
          ]}
        />
      ))}
    </svg>
  );
}

/* ==================== HÌNH MẪU ĐỢT 2 (hinh-mau-2.js: Mục 13–19) ==================== */

// 13. PHÂN CỰC LIÊN KẾT: 0 không cực (Cl2), 1 có cực (HCl), 2 ion (NaCl)
export function HinhPhanCucSvg({
  mode = 0,
  className = SVG_BASE_CLASS,
  testId = 'hinh-phan-cuc-svg',
}) {
  const k = Math.max(0, Math.min(2, Number(mode) || 0));
  const captions = [
    'Cặp electron nằm chính giữa',
    'Cặp electron lệch về phía Cl',
    'Electron chuyển hẳn sang Cl',
  ];
  const arias = ['Liên kết không cực', 'Liên kết có cực', 'Liên kết ion'];

  return (
    <svg
      viewBox="0 0 340 160"
      className={className}
      role="img"
      aria-label={arias[k]}
      data-testid={testId}
      fontFamily='"Inter Variable", Inter, system-ui, sans-serif'
    >
      {k === 0 && (
        <g>
          <AtomBall x={112} y={70} r={34} element="Cl" />
          <AtomBall x={228} y={70} r={34} element="Cl" />
          <ElectronDot x={170} y={61} fill={MAU_E.Cl} data-electron-color={MAU_E.Cl} />
          <ElectronDot x={170} y={79} fill={MAU_E.Cl} data-electron-color={MAU_E.Cl} />
        </g>
      )}
      {k === 1 && (
        <g>
          <AtomBall x={104} y={70} r={24} element="H" />
          <AtomBall x={228} y={70} r={38} element="Cl" />
          <ElectronDot x={176} y={61} fill={MAU_E.H} data-electron-color={MAU_E.H} />
          <ElectronDot x={176} y={79} fill={MAU_E.Cl} data-electron-color={MAU_E.Cl} />
          <NhanDau x={104} y={20} sign="+" />
          <NhanDau x={228} y={16} sign="-" />
        </g>
      )}
      {k === 2 && (
        <g>
          <AtomBall x={98} y={70} r={24} element="Na" label="Na⁺" />
          <AtomBall x={238} y={70} r={42} element="Cl" label="Cl⁻" />
          {[
            [-9, -48], [9, -48], [-9, 48], [9, 48],
            [-48, -9], [-48, 9], [48, -9], [48, 9],
          ].map(([a, b], idx) => {
            const fromNa = idx === 4;
            const dotColor = fromNa ? MAU_E.Na : MAU_E.Cl;
            return (
              <g key={idx} data-octet-dot="true">
                <ElectronDot
                  x={238 + a}
                  y={70 + b}
                  r={fromNa ? 5.2 : 4.5}
                  fill={dotColor}
                  stroke={fromNa ? '#1B263B' : '#FFFFFF'}
                  strokeWidth={fromNa ? '1.5' : '1.3'}
                  data-electron-color={dotColor}
                />
              </g>
            );
          })}
        </g>
      )}
      <text x={170} y={150} textAnchor="middle" fontSize={14.5} fontWeight={600} fill={CHEM_INK.phu}>
        {captions[k]}
      </text>
    </svg>
  );
}

// 14. NĂNG LƯỢNG — Bước 1: Cốc nhiệt kế tỏa nhiệt / thu nhiệt
function CocNhiet({ x, isExo }) {
  const m = isExo ? CHEM_INK.cam : CHEM_INK.xanh;
  const h = isExo ? 60 : 24;
  return (
    <g>
      <path
        d={`M${x - 35} 86H${x + 35}V130Q${x + 35} 140 ${x + 25} 140H${x - 25}Q${x - 35} 140 ${x - 35} 130Z`}
        fill={isExo ? '#FFDDB8' : '#CFE3FF'}
      />
      <path
        d={`M${x - 38} 62V130Q${x - 38} 143 ${x - 25} 143H${x + 25}Q${x + 38} 143 ${x + 38} 130V62`}
        fill="none"
        stroke={CHEM_INK.kinh}
        strokeWidth="2.6"
      />
      <rect x={x - 6} y={26} width={12} height={92} rx={6} fill="#FFFFFF" stroke={CHEM_INK.kinh} strokeWidth="1.8" />
      <path d={`M${x} 118V${112 - h}`} stroke={m} strokeWidth="5" strokeLinecap="round" />
      <circle cx={x} cy={122} r={10} fill={m} />
      {[[-44, -74], [44, 74]].map(([p, q], idx) => (
        <ChemArrow
          key={idx}
          x1={isExo ? x + p : x + q}
          y1={104}
          x2={isExo ? x + q : x + p}
          y2={104}
          color={m}
        />
      ))}
    </g>
  );
}

export function HinhToaThuSvg({ className = SVG_BASE_CLASS, testId = 'hinh-toa-thu-svg' }) {
  const items = [
    [84, true, 'Tỏa nhiệt', 'Môi trường nóng lên'],
    [256, false, 'Thu nhiệt', 'Môi trường lạnh đi'],
  ];
  return (
    <svg
      viewBox="0 0 340 200"
      className={className}
      role="img"
      aria-label="Phản ứng tỏa nhiệt làm môi trường nóng lên, thu nhiệt làm môi trường lạnh đi"
      data-testid={testId}
      fontFamily='"Inter Variable", Inter, system-ui, sans-serif'
    >
      {items.map(([x, isExo, a, b]) => (
        <g key={a}>
          <CocNhiet x={x} isExo={isExo} />
          <text x={x} y={170} textAnchor="middle" fontSize={16} fontWeight={700} fill={isExo ? CHEM_INK.cam : CHEM_INK.xanh}>
            {a}
          </text>
          <text x={x} y={191} textAnchor="middle" fontSize={14} fontWeight={500} fill={CHEM_INK.phu}>
            {b}
          </text>
        </g>
      ))}
      <path d="M170 20V190" stroke="#CBD5E1" strokeWidth="1.5" />
    </svg>
  );
}

// 14. NĂNG LƯỢNG — Bước 2: Giải phẫu kí hiệu Δ_rH°_298
export function HinhKyHieuSvg({ className = SVG_BASE_CLASS, testId = 'hinh-ky-hieu-svg' }) {
  const sym = [
    [74, 'Δ', CHEM_INK.cam, false],
    [122, 'r', CHEM_INK.xanh, true],
    [166, 'H', CHEM_INK.navy, false],
    [206, '°', CHEM_INK.la, false],
    [252, '298', '#6D3FD1', true],
  ];
  const gloss = [
    ['Δ', 'biến thiên (sau trừ trước)', CHEM_INK.cam],
    ['r', 'của phản ứng (reaction)', CHEM_INK.xanh],
    ['H', 'enthalpy', CHEM_INK.navy],
    ['°', 'chuẩn: 1 bar, dung dịch 1 mol/L', CHEM_INK.la],
    ['298', 'nhiệt độ 298 K (25 °C)', '#6D3FD1'],
  ];
  return (
    <svg
      viewBox="0 0 340 246"
      className={className}
      role="img"
      aria-label="Ý nghĩa từng kí hiệu trong biến thiên enthalpy chuẩn của phản ứng"
      data-testid={testId}
      fontFamily='"Inter Variable", Inter, system-ui, sans-serif'
    >
      <SvgCardBox x={40} y={6} w={260} h={86} fill="#F3F6FA" />
      {sym.map(([x, t, m, isSub]) => (
        <text
          key={t}
          x={x}
          y={isSub ? 78 : 66}
          textAnchor="middle"
          fontSize={isSub ? 30 : 52}
          fontWeight={800}
          fill={m}
        >
          {t}
        </text>
      ))}
      {gloss.map(([a, b, m], i) => (
        <g key={a}>
          <text x={62} y={122 + i * 28} textAnchor="middle" fontSize={18} fontWeight={800} fill={m}>
            {a}
          </text>
          <text x={96} y={122 + i * 28} textAnchor="start" fontSize={15} fontWeight={500} fill={CHEM_INK.navy}>
            {b}
          </text>
        </g>
      ))}
    </svg>
  );
}

// 14. NĂNG LƯỢNG — Bước 3: Dấu Δ_rH°_298 & giản đồ năng lượng (thu = false: tỏa nhiệt; thu = true: thu nhiệt)
export function HinhDauHSvg({
  isEndo = false,
  reactantsLabel = 'Chất đầu',
  productsLabel = 'Sản phẩm',
  className = SVG_BASE_CLASS,
  testId = 'hinh-dau-h-svg',
}) {
  const [y1, y2] = isEndo ? [140, 56] : [56, 140];
  const m = isEndo ? CHEM_INK.xanh : CHEM_INK.cam;
  return (
    <svg
      viewBox="0 0 340 206"
      className={className}
      role="img"
      aria-label={
        isEndo
          ? 'Thu nhiệt: sản phẩm có enthalpy cao hơn chất đầu'
          : 'Tỏa nhiệt: sản phẩm có enthalpy thấp hơn chất đầu'
      }
      data-testid={testId}
      fontFamily='"Inter Variable", Inter, system-ui, sans-serif'
    >
      <ChemArrow x1={30} y1={180} x2={30} y2={12} color={CHEM_INK.phu} />
      <ChemArrow x1={30} y1={180} x2={330} y2={180} color={CHEM_INK.phu} />
      <text x={44} y={22} textAnchor="middle" fontSize={15} fontWeight={700} fill={CHEM_INK.phu}>
        H
      </text>
      <text x={180} y={200} textAnchor="middle" fontSize={14} fontWeight={500} fill={CHEM_INK.phu}>
        Tiến trình phản ứng
      </text>
      <DashedGuidePath d={`M132 ${y1}H300`} />
      <path d={`M46 ${y1}H132M214 ${y2}H318`} stroke={CHEM_INK.navy} strokeWidth="4" />
      <text x={89} y={y1 + (isEndo ? 24 : -12)} textAnchor="middle" fontSize={14.5} fontWeight={700} fill={CHEM_INK.navy}>
        {reactantsLabel}
      </text>
      <text x={266} y={y2 + (isEndo ? -12 : 24)} textAnchor="middle" fontSize={14.5} fontWeight={700} fill={CHEM_INK.navy}>
        {productsLabel}
      </text>
      <ChemArrow x1={236} y1={y1 + (isEndo ? -3 : 3)} x2={236} y2={y2 + (isEndo ? 5 : -5)} color={m} />
      <text x={248} y={103} textAnchor="start" fontSize={14.5} fontWeight={700} fill={m}>
        <DeltaHTspan sub="r" /> {isEndo ? '>' : '<'} 0
      </text>
    </svg>
  );
}

// 14. NĂNG LƯỢNG — Bước 4: Mốc 0 mặt đất (vẽ đúng tỉ lệ: 1 kJ/mol = 0,5 đơn vị)
export function HinhMoc0Svg({ className = SVG_BASE_CLASS, testId = 'hinh-moc-0-svg' }) {
  const Y = (v) => 118 - v * 0.5;
  const rows = [
    ['O₃(g)', 143, '+143,0'],
    ['NO(g)', 90.3, '+90,3'],
    ['H₂O(g)', -241.8, '−241,8'],
    ['H₂O(l)', -285.8, '−285,8'],
    ['CO₂(g)', -393.5, '−393,5'],
  ];
  return (
    <svg
      viewBox="0 0 340 372"
      className={className}
      role="img"
      aria-label="Nhiệt tạo thành chuẩn của các chất so với mốc 0 của đơn chất bền"
      data-testid={testId}
      fontFamily='"Inter Variable", Inter, system-ui, sans-serif'
    >
      <rect x={52} y={28} width={280} height={Y(0) - 28} rx={8} fill="#FDEEE8" />
      <rect x={52} y={Y(0)} width={280} height={338 - Y(0)} rx={8} fill="#EAF1FE" />
      <ChemArrow x1={40} y1={340} x2={40} y2={12} color={CHEM_INK.phu} />
      <text x={54} y={18} textAnchor="start" fontSize={14.5} fontWeight={700} fill={CHEM_INK.phu}>
        <DeltaHTspan sub="f" /> (kJ/mol)
      </text>
      <path d={`M34 ${Y(0)}H332`} stroke={CHEM_INK.la} strokeWidth="4" />
      <text x={20} y={Y(0) + 5} textAnchor="middle" fontSize={16} fontWeight={800} fill={CHEM_INK.la}>
        0
      </text>
      <text x={192} y={Y(0) + 24} textAnchor="middle" fontSize={13} fontWeight={600} fill={CHEM_INK.la}>
        Đơn chất bền: O₂, H₂, N₂, Cl₂, C (than chì)
      </text>
      {rows.map(([t, v, s]) => {
        const m = v > 0 ? CHEM_INK.cam : CHEM_INK.xanh;
        return (
          <g key={t} data-testid={`ch5-step4-level-${t}`} data-level-y={Y(v)}>
            <path d={`M34 ${Y(v)}H150`} stroke={m} strokeWidth="3" />
            <text x={162} y={Y(v) + 5} textAnchor="start" fontSize={14.5} fontWeight={700} fill={CHEM_INK.navy}>
              {t}
            </text>
            <text x={322} y={Y(v) + 5} textAnchor="end" fontSize={14.5} fontWeight={700} fill={m}>
              {s}
            </text>
          </g>
        );
      })}
      <text x={192} y={360} textAnchor="middle" fontSize={14} fontWeight={500} fill={CHEM_INK.phu}>
        Trên 0: thu nhiệt. Dưới 0: tỏa nhiệt
      </text>
    </svg>
  );
}

export const VD_TAO_THANH = {
  so2: {
    truoc: [['SO₂(g)', '−296,8'], ['½ O₂(g)', '0']],
    sau: [['SO₃(l)', '−441,0']],
    t: '−296,8',
    s: '−441,0',
    kq: '−144,2',
  },
  ch4_g: {
    truoc: [['CH₄(g)', '−74,6'], ['2 O₂(g)', '0']],
    sau: [['CO₂(g)', '−393,5'], ['2 H₂O(g)', '−483,6']],
    t: '−74,6',
    s: '−877,1',
    kq: '−802,5',
  },
  ch4_l: {
    truoc: [['CH₄(g)', '−74,6'], ['2 O₂(g)', '0']],
    sau: [['CO₂(g)', '−393,5'], ['2 H₂O(l)', '−571,6']],
    t: '−74,6',
    s: '−965,1',
    kq: '−890,5',
  },
};

// 14. NĂNG LƯỢNG — Bước 5: Hóa đơn 2 cột SAU trừ TRƯỚC (mũi tên nối liền chuẩn góc)
export function HinhTaoThanhSvg({
  example = VD_TAO_THANH.so2,
  className = SVG_BASE_CLASS,
  testId = 'hinh-tao-thanh-svg',
}) {
  const v = example || VD_TAO_THANH.so2;
  const renderCol = (x, title, color, list, total) => (
    <g>
      <SvgCardBox x={x} y={6} w={156} h={132} fill="#FFFFFF" stroke={color} />
      <path d={`M${x} 34V16Q${x} 6 ${x + 10} 6H${x + 146}Q${x + 156} 6 ${x + 156} 16V34Z`} fill={color} />
      <text x={x + 78} y={26} textAnchor="middle" fontSize={14} fontWeight={700} fill="#FFFFFF">
        {title}
      </text>
      {list.map(([a, b], i) => (
        <g key={`${a}-${i}`}>
          <text x={x + 12} y={58 + i * 24} textAnchor="start" fontSize={13.5} fontWeight={500} fill={CHEM_INK.navy}>
            {a}
          </text>
          <text x={x + 144} y={58 + i * 24} textAnchor="end" fontSize={13.5} fontWeight={600} fill={CHEM_INK.navy}>
            {b}
          </text>
        </g>
      ))}
      <path d={`M${x + 12} 98H${x + 144}`} stroke="#CBD5E1" strokeWidth="1.2" />
      <text x={x + 12} y={122} textAnchor="start" fontSize={14} fontWeight={700} fill={CHEM_INK.navy}>
        Tổng
      </text>
      <text x={x + 144} y={122} textAnchor="end" fontSize={14.5} fontWeight={800} fill={color}>
        {total}
      </text>
    </g>
  );

  return (
    <svg
      viewBox="0 0 340 256"
      className={className}
      role="img"
      aria-label="Biến thiên enthalpy bằng tổng nhiệt tạo thành của sản phẩm trừ tổng của chất đầu"
      data-testid={testId}
      fontFamily='"Inter Variable", Inter, system-ui, sans-serif'
    >
      {renderCol(6, 'TRƯỚC (chất đầu)', CHEM_INK.navy, v.truoc, v.t)}
      {renderCol(178, 'SAU (sản phẩm)', CHEM_INK.la, v.sau, v.s)}
      <path d="M256 142V156Q256 172 240 172H100Q84 172 84 156V152" fill="none" stroke={CHEM_INK.cam} strokeWidth="2.6" />
      <ChemArrow x1={84} y1={162} x2={84} y2={142} color={CHEM_INK.cam} strokeWidth={2.6} />
      <rect x={102} y={158} width={136} height={28} rx={14} fill={CHEM_INK.cam} />
      <text x={170} y={177} textAnchor="middle" fontSize={14} fontWeight={700} fill="#FFFFFF">
        SAU trừ TRƯỚC
      </text>
      <SvgCardBox x={6} y={200} w={328} h={46} fill="#FFF4EC" stroke="#E9A37F" />
      <text x={170} y={229} textAnchor="middle" fontSize={14.5} fontWeight={700} fill={CHEM_INK.cam}>
        <DeltaHTspan sub="r" /> = {v.s} − ({v.t}) = {v.kq} kJ
      </text>
    </svg>
  );
}

// 14. NĂNG LƯỢNG — Bước 6: Theo năng lượng liên kết Eb (mặc định H2 + Cl2 -> 2HCl theo hinhLienKet, hoặc phản ứng khí bất kỳ cùng bố cục)
export function HinhLienKetSvg({
  customReaction = null,
  className = SVG_BASE_CLASS,
  testId = 'hinh-lien-ket-svg',
}) {
  if (customReaction) {
    const {
      freeAtomsLabel = 'Nguyên tử tự do',
      reactantsFormula = 'Chất đầu',
      productsFormula = 'Sản phẩm',
      sumBefore = 679,
      sumAfter = 864,
      deltaH = -185,
    } = customReaction;
    const fmt = (v, signed = false) => {
      const n = Number(v) || 0;
      const abs = Math.abs(n).toFixed(Math.abs(n % 1) < 1e-6 ? 0 : 1).replace('.', ',');
      if (signed) return `${n > 0 ? '+' : n < 0 ? '−' : ''}${abs}`;
      return abs;
    };
    const maxE = Math.max(sumBefore, sumAfter, 100);
    const scale = 148 / maxE;
    const y0 = 66;
    const y1 = y0 + sumBefore * scale;
    const y2 = y0 + sumAfter * scale;
    const isExo = deltaH < 0;
    const dColor = isExo ? CHEM_INK.cam : CHEM_INK.xanh;
    return (
      <svg
        viewBox="0 0 360 306"
        className={className}
        role="img"
        aria-label={`Đứt liên kết thu ${fmt(sumBefore)} kJ, tạo liên kết tỏa ${fmt(sumAfter)} kJ`}
        data-testid={testId}
        fontFamily='"Inter Variable", Inter, system-ui, sans-serif'
      >
        <text x={180} y={22} textAnchor="middle" fontSize={14} fontWeight={600} fill={CHEM_INK.phu}>
          Mốc 0: Nguyên tử tự do
        </text>
        <text x={180} y={44} textAnchor="middle" fontSize={14} fontWeight={700} fill={CHEM_INK.navy}>
          {freeAtomsLabel}
        </text>
        <path d={`M50 ${y0}H310`} stroke={CHEM_INK.navy} strokeWidth="3.5" />

        <path d={`M8 ${y1}H164`} stroke={CHEM_INK.navy} strokeWidth="3.5" />
        <text x={86} y={y1 + 22} textAnchor="middle" fontSize={14} fontWeight={700} fill={CHEM_INK.navy}>
          {reactantsFormula}
        </text>

        <path d={`M204 ${y2}H352`} stroke={CHEM_INK.navy} strokeWidth="3.5" />
        <text x={278} y={y2 + 22} textAnchor="middle" fontSize={14} fontWeight={700} fill={CHEM_INK.navy}>
          {productsFormula}
        </text>

        <g data-testid="enthalpy-eb-break-arrow" data-arrow-length={Math.round(y1 - y0)}>
          <ChemArrow x1={96} y1={y1 - 4} x2={96} y2={y0 + 5} color={CHEM_INK.cam} />
        </g>
        <text x={86} y={(y0 + y1) / 2 - 4} textAnchor="end" fontSize={14} fontWeight={600} fill={CHEM_INK.cam}>
          Đứt: thu
        </text>
        <text x={86} y={(y0 + y1) / 2 + 15} textAnchor="end" fontSize={14.5} fontWeight={700} fill={CHEM_INK.cam}>
          {fmt(sumBefore)} kJ
        </text>

        <g data-testid="enthalpy-eb-form-arrow" data-arrow-length={Math.round(y2 - y0)}>
          <ChemArrow x1={260} y1={y0 + 5} x2={260} y2={y2 - 5} color={CHEM_INK.la} />
        </g>
        <text x={270} y={(y0 + y2) / 2 - 4} textAnchor="start" fontSize={14} fontWeight={600} fill={CHEM_INK.la}>
          Tạo: tỏa
        </text>
        <text x={270} y={(y0 + y2) / 2 + 15} textAnchor="start" fontSize={14.5} fontWeight={700} fill={CHEM_INK.la}>
          {fmt(sumAfter)} kJ
        </text>

        <DashedGuidePath d={`M164 ${y1}H194`} />
        <DashedGuidePath d={`M174 ${y2}H204`} />
        <ChemArrow x1={184} y1={y1 + (isExo ? 2 : -2)} x2={184} y2={y2 + (isExo ? -2 : 2)} color={dColor} />
        <text x={180} y={294} textAnchor="middle" fontSize={15.5} fontWeight={700} fill={dColor}>
          <DeltaHTspan sub="r" /> = {fmt(sumBefore)} − {fmt(sumAfter)} = {fmt(deltaH, true)} kJ
        </text>
      </svg>
    );
  }

  const y0 = 84;
  const y1 = y0 + 679 * 0.16;
  const y2 = y0 + 864 * 0.16;
  return (
    <svg
      viewBox="0 0 360 306"
      className={className}
      role="img"
      aria-label="Đứt liên kết H-H và Cl-Cl thu 679 kJ, tạo hai liên kết H-Cl tỏa 864 kJ"
      data-testid={testId}
      fontFamily='"Inter Variable", Inter, system-ui, sans-serif'
    >
      <text x={180} y={18} textAnchor="middle" fontSize={14.5} fontWeight={600} fill={CHEM_INK.phu}>
        Nguyên tử tự do
      </text>
      <AtomBall x={110} y={52} r={13} element="H" />
      <AtomBall x={146} y={52} r={13} element="H" />
      <AtomBall x={190} y={52} r={17} element="Cl" />
      <AtomBall x={234} y={52} r={17} element="Cl" />
      <path d={`M66 ${y0}H294`} stroke={CHEM_INK.navy} strokeWidth="3.5" />

      {/* Mức chất đầu H2 + Cl2 */}
      <path d={`M6 ${y1}H164`} stroke={CHEM_INK.navy} strokeWidth="3.5" />
      <BondStick x1={20} y1={y1 + 28} x2={60} y2={y1 + 28} />
      <AtomBall x={20} y={y1 + 28} r={13} element="H" />
      <AtomBall x={58} y={y1 + 28} r={13} element="H" />
      <BondStick x1={98} y1={y1 + 28} x2={144} y2={y1 + 28} />
      <AtomBall x={98} y={y1 + 28} r={17} element="Cl" />
      <AtomBall x={146} y={y1 + 28} r={17} element="Cl" />

      {/* Mức sản phẩm 2HCl */}
      <path d={`M208 ${y2}H354`} stroke={CHEM_INK.navy} strokeWidth="3.5" />
      {[222, 294].map((x) => (
        <g key={x}>
          <BondStick x1={x} y1={y2 + 28} x2={x + 38} y2={y2 + 28} />
          <AtomBall x={x} y={y2 + 28} r={13} element="H" />
          <AtomBall x={x + 38} y={y2 + 28} r={17} element="Cl" />
        </g>
      ))}

      {/* Mũi tên Đứt (thu 679 kJ) & Tạo (tỏa 864 kJ) */}
      <g data-testid="enthalpy-eb-break-arrow" data-arrow-length={Math.round(y1 - y0)}>
        <ChemArrow x1={92} y1={y1 - 4} x2={92} y2={y0 + 5} color={CHEM_INK.cam} />
      </g>
      <text x={82} y={134} textAnchor="end" fontSize={14.5} fontWeight={600} fill={CHEM_INK.cam}>
        Đứt: thu
      </text>
      <text x={82} y={153} textAnchor="end" fontSize={14.5} fontWeight={700} fill={CHEM_INK.cam}>
        679 kJ
      </text>

      <g data-testid="enthalpy-eb-form-arrow" data-arrow-length={Math.round(y2 - y0)}>
        <ChemArrow x1={262} y1={y0 + 5} x2={262} y2={y2 - 5} color={CHEM_INK.la} />
      </g>
      <text x={272} y={144} textAnchor="start" fontSize={14.5} fontWeight={600} fill={CHEM_INK.la}>
        Tạo: tỏa
      </text>
      <text x={272} y={163} textAnchor="start" fontSize={14.5} fontWeight={700} fill={CHEM_INK.la}>
        864 kJ
      </text>

      <DashedGuidePath d={`M164 ${y1}H196`} />
      <DashedGuidePath d={`M176 ${y2}H208`} />
      <ChemArrow x1={186} y1={y1 + 2} x2={186} y2={y2 - 2} color={CHEM_INK.xanh} />
      <text x={180} y={294} textAnchor="middle" fontSize={16} fontWeight={700} fill={CHEM_INK.xanh}>
        <DeltaHTspan sub="r" /> = 679 − 864 = −185 kJ
      </text>
    </svg>
  );
}

// 15. TỐC ĐỘ PHẢN ỨNG — Xúc tác hạ đỉnh Ea (hinhXucTac trong hinh-mau-2.js)
export function HinhXucTacSvg({
  hasCatalyst = true,
  className = SVG_BASE_CLASS,
  testId = 'hinh-xuc-tac-svg',
}) {
  const curveFn = (peakY) => (x) => {
    const t = Math.max(0, Math.min(1, (x - 84) / 72));
    const u = Math.max(0, Math.min(1, (x - 156) / 74));
    const s = (v) => v * v * (3 - 2 * v);
    return x < 156 ? 124 - (124 - peakY) * s(t) : peakY + (184 - peakY) * s(u);
  };

  return (
    <svg
      viewBox="0 0 368 276"
      className={className}
      role="img"
      aria-label="Xúc tác hạ đỉnh năng lượng hoạt hóa, không đổi biến thiên enthalpy"
      data-testid={testId}
      fontFamily='"Inter Variable", Inter, system-ui, sans-serif'
    >
      <ChartAxes2D w={368} h={246} xLabel="Tiến trình phản ứng" yLabel="Năng lượng" />
      <DashedGuidePath d="M84 124H350" />
      <DashedGuidePath d="M156 44H336" />
      {hasCatalyst && <DashedGuidePath d="M156 84H282" />}
      {hasCatalyst && (
        <g data-testid="kinetics-ea-curve-cat">
          <SmoothCurve fn={curveFn(84)} a={46} b={356} color={CHEM_INK.la} dash="7 5" />
        </g>
      )}
      <SmoothCurve fn={curveFn(44)} a={46} b={356} color={CHEM_INK.navy} />
      <text x={76} y={146} textAnchor="middle" fontSize={14.5} fontWeight={700} fill={CHEM_INK.navy}>
        Chất đầu
      </text>
      <text x={262} y={206} textAnchor="middle" fontSize={14.5} fontWeight={700} fill={CHEM_INK.navy}>
        Sản phẩm
      </text>
      <ChartLegendRow
        y={268}
        items={
          hasCatalyst
            ? [
                [40, 'Không xúc tác', CHEM_INK.navy, false],
                [212, 'Có xúc tác', CHEM_INK.la, true],
              ]
            : [[100, 'Không xúc tác', CHEM_INK.navy, false]]
        }
      />
      {hasCatalyst && (
        <g>
          <ChemArrow x1={276} y1={122} x2={276} y2={87} color={CHEM_INK.la} />
          <text x={268} y={110} textAnchor="end" fontSize={16} fontWeight={700} fill={CHEM_INK.la}>
            E<tspan dy="4" fontSize="70%">a</tspan><tspan dy="-4">{'\u200B'}</tspan>′
          </text>
        </g>
      )}
      <ChemArrow x1={330} y1={122} x2={330} y2={47} color={CHEM_INK.cam} />
      <text x={322} y={72} textAnchor="end" fontSize={16} fontWeight={700} fill={CHEM_INK.cam}>
        E<tspan dy="4" fontSize="70%">a</tspan><tspan dy="-4">{'\u200B'}</tspan>
      </text>
      <ChemArrow x1={330} y1={126} x2={330} y2={181} color={CHEM_INK.xanh} />
      <text x={322} y={160} textAnchor="end" fontSize={14.5} fontWeight={700} fill={CHEM_INK.xanh}>
        <DeltaHTspan sub="r" />
      </text>
    </svg>
  );
}

// 15. TỐC ĐỘ PHẢN ỨNG — Nồng độ theo thời gian (hinhNongDo)
export function HinhNongDoSvg({ className = SVG_BASE_CLASS, testId = 'hinh-nong-do-svg' }) {
  return (
    <svg
      viewBox="0 0 340 220"
      className={className}
      role="img"
      aria-label="Nồng độ chất đầu giảm nhanh lúc đầu rồi chậm dần, sản phẩm thì ngược lại"
      data-testid={testId}
      fontFamily='"Inter Variable", Inter, system-ui, sans-serif'
    >
      <ChartAxes2D w={340} h={220} xLabel="Thời gian" yLabel="Nồng độ" />
      <DashedGuidePath d="M210 40V188" />
      <SmoothCurve fn={(x) => 142 - 108 * Math.exp(-(x - 34) / 38)} a={34} b={320} color={CHEM_INK.cam} />
      <SmoothCurve fn={(x) => 66 + 122 * Math.exp(-(x - 34) / 38)} a={34} b={320} color={CHEM_INK.la} />
      <text x={220} y={54} textAnchor="start" fontSize={14.5} fontWeight={700} fill={CHEM_INK.la}>
        Sản phẩm
      </text>
      <text x={220} y={164} textAnchor="start" fontSize={14.5} fontWeight={700} fill={CHEM_INK.cam}>
        Chất đầu
      </text>
      <text x={220} y={108} textAnchor="start" fontSize={14} fontWeight={500} fill={CHEM_INK.phu}>
        Phản ứng dừng
      </text>
    </svg>
  );
}

// Hàm toán học thuần cho đồ thị thể tích khí (độ dốc giảm dần, cùng Vmax) để test trực tiếp
export const GAS_VOLUME_FAST_Y = (x) => 58 + 130 * Math.exp(-(x - 34) / 22);
export const GAS_VOLUME_SLOW_Y = (x) => 58 + 130 * Math.exp(-(x - 34) / 62);

// 15. TỐC ĐỘ PHẢN ỨNG — Thể tích khí theo thời gian (hinhTheTich)
export function HinhTheTichSvg({
  fastLabel = 'Zn bột / MnO₂',
  slowLabel = 'Zn hạt / Fe₂O₃',
  className = SVG_BASE_CLASS,
  testId = 'hinh-the-tich-svg',
}) {
  return (
    <svg
      viewBox="0 0 340 250"
      className={className}
      role="img"
      aria-label="Hai phản ứng cho cùng thể tích khí cuối cùng, phản ứng nhanh đạt sớm hơn"
      data-testid={testId}
      fontFamily='"Inter Variable", Inter, system-ui, sans-serif'
    >
      <ChartAxes2D w={340} h={220} xLabel="Thời gian" yLabel="Thể tích khí" />
      <DashedGuidePath d="M34 58H326" />
      <SmoothCurve fn={GAS_VOLUME_SLOW_Y} a={34} b={320} color={CHEM_INK.xanh} dash="7 5" />
      <SmoothCurve fn={GAS_VOLUME_FAST_Y} a={34} b={320} color={CHEM_INK.cam} />
      <text x={322} y={48} textAnchor="end" fontSize={14.5} fontWeight={600} fill={CHEM_INK.phu}>
        V<tspan dy="4" fontSize="70%">max</tspan><tspan dy="-4">{'\u200B'}</tspan> bằng nhau
      </text>
      <ChartLegendRow
        y={242}
        items={[
          [20, fastLabel, CHEM_INK.cam, false],
          [184, slowLabel, CHEM_INK.xanh, true],
        ]}
      />
    </svg>
  );
}

// 16. THỨ TỰ MỨC NĂNG LƯỢNG THEO ĐƯỜNG CHÉO (hinhDuongCheo trong hinh-mau-2.js)
export function HinhDuongCheoSvg({ className = SVG_BASE_CLASS, testId = 'hinh-duong-cheo-svg' }) {
  const X = (l) => 92 + l * 66;
  const Y = (n) => 34 + (n - 1) * 36;
  const L = 'spdf';
  const hasCell = (n, l) => l < Math.min(n, 4) && n + l <= 8 && n <= 7;

  const arrows = [];
  for (let s = 1; s <= 8; s += 1) {
    let l = 0;
    while (hasCell(s - l - 1, l + 1)) l += 1;
    const l0 = s === 8 ? 1 : 0;
    const n1 = s - l;
    const n0 = s - l0;
    arrows.push({
      s,
      x1: X(l) + 30,
      y1: Y(n1) - 16.4,
      x2: X(l0) - 40,
      y2: Y(n0) + 21.8,
      color: s === 4 || s === 5 ? CHEM_INK.cam : '#7C8AA0',
    });
  }

  const cells = [];
  for (let n = 1; n <= 7; n += 1) {
    for (let l = 0; l < 4; l += 1) {
      if (hasCell(n, l)) {
        const k = `${n}${L[l]}`;
        const m = k === '4s' ? CHEM_INK.cam : k === '3d' ? CHEM_INK.xanh : '#94A3B8';
        cells.push({ k, n, l, m });
      }
    }
  }

  return (
    <svg
      viewBox="0 0 340 330"
      className={className}
      role="img"
      aria-label="Thứ tự điền electron theo các đường chéo"
      data-testid={testId}
      fontFamily='"Inter Variable", Inter, system-ui, sans-serif'
    >
      {arrows.map((a) => (
        <ChemArrow key={a.s} x1={a.x1} y1={a.y1} x2={a.x2} y2={a.y2} color={a.color} />
      ))}
      {cells.map(({ k, n, l, m }) => (
        <g key={k}>
          <rect
            x={X(l) - 19}
            y={Y(n) - 13}
            width={38}
            height={26}
            rx={7}
            fill="#FFFFFF"
            stroke={m}
            strokeWidth={m === '#94A3B8' ? 1.5 : 2.6}
          />
          <text
            x={X(l)}
            y={Y(n) + 5}
            textAnchor="middle"
            fontSize={14.5}
            fontWeight={700}
            fill={m === '#94A3B8' ? CHEM_INK.navy : m}
          >
            {k}
          </text>
        </g>
      ))}
      {[1, 2, 3, 4, 5, 6, 7].map((n) => (
        <text key={n} x={10} y={Y(n) + 5} textAnchor="start" fontSize={14} fontWeight={600} fill={CHEM_INK.phu}>
          n={n}
        </text>
      ))}
      <text x={170} y={300} textAnchor="middle" fontSize={14} fontWeight={700} fill={CHEM_INK.navy}>
        1s 2s 2p 3s 3p 4s 3d 4p 5s 4d 5p 6s …
      </text>
      <text x={170} y={322} textAnchor="middle" fontSize={14} fontWeight={500} fill={CHEM_INK.phu}>
        Đi theo từng mũi tên, từ trên xuống
      </text>
    </svg>
  );
}

// 18. ĐIỀU CHẾ CHLORINE (hinhDieuChe trong hinh-mau-2.js): ống vào ngập sâu, ống ra trên mặt thoáng
export function HinhDieuCheSvg({ className = SVG_BASE_CLASS, testId = 'hinh-dieu-che-svg' }) {
  const k = CHEM_INK.kinh;
  const KHI = '#E3EBA0';
  const renderTube = (d, idx) => (
    <g key={idx}>
      <path d={d} fill="none" stroke={k} strokeWidth="6" strokeLinejoin="round" />
      <path d={d} fill="none" stroke="#F1F5C8" strokeWidth="2.6" strokeLinejoin="round" />
    </g>
  );
  const renderWashBottle = (x, liqColor) => (
    <g key={x}>
      <path d={`M${x - 27} 82H${x + 27}V152Q${x + 27} 160 ${x + 19} 160H${x - 19}Q${x - 27} 160 ${x - 27} 152Z`} fill={KHI} />
      <path d={`M${x - 27} 110H${x + 27}V152Q${x + 27} 160 ${x + 19} 160H${x - 19}Q${x - 27} 160 ${x - 27} 152Z`} fill={liqColor} />
      <path d={`M${x - 27} 80V152Q${x - 27} 160 ${x - 19} 160H${x + 19}Q${x + 27} 160 ${x + 27} 152V80Z`} fill="none" stroke={k} strokeWidth="2.4" />
    </g>
  );
  const renderBubbles = (x) =>
    [[-1, 138], [6, 130], [-2, 122], [5, 115]].map(([a, y], idx) => (
      <circle key={`${x}-${idx}`} cx={x + a} cy={y} r="2.6" fill="#FFFFFF" stroke={k} />
    ));

  return (
    <svg
      viewBox="0 0 372 268"
      className={className}
      role="img"
      aria-label="Điều chế chlorine: sinh khí, rửa HCl, làm khô, thu khí"
      data-testid={testId}
      fontFamily='"Inter Variable", Inter, system-ui, sans-serif'
    >
      {/* Bình cầu 1 + phễu nhỏ HCl đặc + đèn cồn */}
      <path d="M36 78V94A29 29 0 1 0 58 94V78Z" fill={KHI} stroke={k} strokeWidth="2.4" />
      <path d="M22 130A28 28 0 0 0 72 130Z" fill="#2B2B33" />
      <path d="M34 34H56L50 52V96H44V52Z" fill="#DCEBF7" stroke={k} strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M41 58H53" stroke={CHEM_INK.cam} strokeWidth="4" />
      <path d="M47 154Q56 166 47 172Q38 166 47 154Z" fill="#F08A24" />
      <path d="M36 172H58V184H36Z" fill="#94A3B8" />

      {/* Bình rửa 2 (NaCl bão hòa) & bình làm khô 3 (H2SO4 đặc) — dung dịch không màu */}
      {renderWashBottle(140, '#DCEAF7')}
      {renderWashBottle(232, '#E6EFF8')}

      {/* Bình thu khí 4 */}
      <path d="M306 92V84H342V92L362 152Q364 160 356 160H292Q284 160 286 152Z" fill={KHI} stroke={k} strokeWidth="2.4" />

      {/* Ống dẫn khí: đầu vào ngập sâu y=146, đầu ra trên mặt thoáng y=96 */}
      {renderTube('M62 100V78Q62 54 72 54H130V146', 1)}
      {renderTube('M152 96V54H222V146', 2)}
      {renderTube('M244 96V54H324V150', 3)}

      {/* Nút cao su & bông tẩm NaOH */}
      <rect x={119} y={70} width={42} height={14} rx={3} fill="#8B6B4A" />
      <rect x={211} y={70} width={42} height={14} rx={3} fill="#8B6B4A" />
      <rect x={302} y={74} width={44} height={14} rx={7} fill="#F8FAFC" stroke={k} />

      {renderBubbles(130)}
      {renderBubbles(222)}

      {[
        [47, 1],
        [140, 2],
        [232, 3],
        [324, 4],
      ].map(([x, n]) => {
        const cx = x + (n === 1 ? -34 : 0);
        const cy = n === 1 ? 176 : 178;
        return (
          <g key={n}>
            <circle cx={cx} cy={cy} r={11} fill={CHEM_INK.navy} />
            <text x={cx} y={cy + 5} textAnchor="middle" fontSize={14} fontWeight={700} fill="#FFFFFF">
              {n}
            </text>
          </g>
        );
      })}

      {[
        '1. MnO₂ và HCl đặc, đun nóng, sinh khí Cl₂',
        '2. Dung dịch NaCl bão hòa giữ khí HCl',
        '3. H₂SO₄ đặc hút hơi nước',
        '4. Thu Cl₂ khô, bông tẩm NaOH ở miệng bình',
      ].map((t, i) => (
        <text key={t} x={8} y={208 + i * 18} textAnchor="start" fontSize={14} fontWeight={500} fill={CHEM_INK.navy}>
          {t}
        </text>
      ))}
    </svg>
  );
}

// 19. NaCl NÓNG CHẢY DẪN ĐIỆN (hinhDanDien trong hinh-mau-2.js)
export function HinhDanDienSvg({ className = SVG_BASE_CLASS, testId = 'hinh-dan-dien-svg' }) {
  return (
    <svg
      viewBox="0 0 340 226"
      className={className}
      role="img"
      aria-label="NaCl nóng chảy: Na+ về cực âm, Cl- về cực dương"
      data-testid={testId}
      fontFamily='"Inter Variable", Inter, system-ui, sans-serif'
    >
      <path d="M40 92H300V180Q300 192 288 192H52Q40 192 40 180Z" fill="#FCE4CF" />
      <path d="M36 68V180Q36 196 52 196H288Q304 196 304 180V68" fill="none" stroke={CHEM_INK.kinh} strokeWidth="3" />
      <path d="M68 60V28H112M122 28H198M238 28H272V60" fill="none" stroke={CHEM_INK.navy} strokeWidth="2.4" />
      <path d="M112 19V37" stroke={CHEM_INK.navy} strokeWidth="6" />
      <path d="M122 11V45" stroke={CHEM_INK.navy} strokeWidth="2.4" />
      <circle cx={218} cy={28} r={27} fill="#FFE27A" fillOpacity="0.45" />
      <circle cx={218} cy={28} r={19} fill="#FFE27A" stroke="#B98A0C" strokeWidth="2" />
      <path d="M205 15L231 41M231 15L205 41" stroke="#8A5A00" strokeWidth="2" />
      {[
        [68, '−', CHEM_INK.navy],
        [272, '+', CHEM_INK.cam],
      ].map(([x, t, m]) => (
        <g key={t}>
          <rect x={x - 10} y={56} width={20} height={122} rx={5} fill={m} />
          <text x={x} y={82} textAnchor="middle" fontSize={18} fontWeight={800} fill="#FFFFFF">
            {t}
          </text>
        </g>
      ))}
      {[
        [130, 118],
        [146, 162],
      ].map(([x, y], idx) => (
        <g key={`na-${idx}`}>
          <ChemArrow x1={x - 17} y1={y} x2={x - 42} y2={y} color={CHEM_INK.phu} />
          <AtomBall x={x} y={y} r={14} element="Na" label="Na⁺" fontSize={13} />
        </g>
      ))}
      {[
        [208, 118],
        [194, 164],
      ].map(([x, y], idx) => (
        <g key={`cl-${idx}`}>
          <ChemArrow x1={x + 22} y1={y} x2={x + 45} y2={y} color={CHEM_INK.phu} />
          <AtomBall x={x} y={y} r={20} element="Cl" label="Cl⁻" fontSize={13} />
        </g>
      ))}
      <text x={170} y={218} textAnchor="middle" fontSize={14} fontWeight={500} fill={CHEM_INK.phu}>
        Ion chuyển động tự do nên dẫn điện, đèn sáng
      </text>
    </svg>
  );
}

/* ==================== HÌNH MẪU ĐỢT 3 (hinh-mau-3.js) ==================== */

// 1. THẾ NĂNG H₂ (hinhTheNangH2): hàm Morse r₀ = 74 pm, đáy −432 kJ/mol, tên trục dưới hình
export function HinhTheNangH2Svg({ className = SVG_BASE_CLASS, testId = 'h2-potential-curve-svg' }) {
  const X = (r) => 40 + r * 0.98;
  const Y = (E) => 104 - E * 0.24;
  const E = (r) => 432 * ((1 - Math.exp(-0.0195 * (r - 74))) ** 2 - 1);
  return (
    <svg
      viewBox="0 0 350 288"
      className={className}
      role="img"
      aria-label="Thế năng của hai nguyên tử H theo khoảng cách, thấp nhất ở 74 pm"
      data-testid={testId}
      fontFamily='"Inter Variable", Inter, system-ui, sans-serif'
    >
      <ChemArrow x1={56} y1={248} x2={56} y2={26} color={CHEM_INK.phu} />
      <ChemArrow x1={56} y1={Y(0)} x2={340} y2={Y(0)} color={CHEM_INK.phu} />
      <ChemSvgLabel x={66} y={26} anchor="start" size={14.5} weight={600} fill={CHEM_INK.phu}>
        E (kJ/mol)
      </ChemSvgLabel>
      <ChemSvgLabel x={48} y={Y(0) + 5} anchor="end" size={14.5} weight={600} fill={CHEM_INK.phu}>
        0
      </ChemSvgLabel>
      <DashedGuidePath d={`M56 ${Y(-432)}H${X(74)}V${Y(0)}`} />
      <SmoothCurve fn={(x) => Y(E((x - 40) / 0.98))} a={X(32.5)} b={332} color={CHEM_INK.cam} dataMorseCurve />
      <circle cx={X(74)} cy={Y(-432)} r={5.5} fill={CHEM_INK.cam} stroke="#FFFFFF" strokeWidth="1.5" />
      <ChemSvgLabel x={X(74) + 4} y={Y(0) - 10} anchor="start" size={14.5} weight={700} fill={CHEM_INK.xanh}>
        r₀ = 74 pm
      </ChemSvgLabel>
      <ChemSvgLabel x={50} y={Y(-432) + 5} anchor="end" size={14.5} weight={700} fill={CHEM_INK.cam}>
        −432
      </ChemSvgLabel>
      <ChemSvgLabel x={88} y={56} anchor="start" size={14.5} weight={600} fill={CHEM_INK.cam}>
        Quá gần: đẩy nhau
      </ChemSvgLabel>
      <ChemSvgLabel x={338} y={152} anchor="end" size={14.5} weight={600} fill={CHEM_INK.phu}>
        Tách xa: E gần 0
      </ChemSvgLabel>
      <ChemSvgLabel x={X(74)} y={234} anchor="start" size={14.5} weight={700} fill={CHEM_INK.la}>
        Đáy: bền nhất
      </ChemSvgLabel>
      <ChemSvgLabel x={198} y={276} size={14.5} weight={500} fill={CHEM_INK.phu}>
        Khoảng cách hai hạt nhân H (pm)
      </ChemSvgLabel>
    </svg>
  );
}

// 2. TỐC ĐỘ TRUNG BÌNH (hinhTocDoTB): hai đầu dây cung nằm ĐÚNG trên đường cong
export const TOC_DO_TB_CURVE = (x) => 188 - 150 * Math.exp(-(x - 50) / 95);
export const TOC_DO_TB_POINTS = Object.freeze({ a: 96, b: 232 });

export function HinhTocDoTBSvg({ className = SVG_BASE_CLASS, testId = 'ch6-step1-avg-rate-svg' }) {
  const f = TOC_DO_TB_CURVE;
  const { a, b } = TOC_DO_TB_POINTS;
  const fa = f(a);
  const fb = f(b);
  return (
    <svg
      viewBox="0 0 350 262"
      className={className}
      role="img"
      aria-label="Tốc độ trung bình là độ dốc của dây cung nối hai điểm trên đường nồng độ"
      data-testid={testId}
      fontFamily='"Inter Variable", Inter, system-ui, sans-serif'
    >
      <ChemArrow x1={50} y1={200} x2={50} y2={14} color={CHEM_INK.phu} />
      <ChemArrow x1={50} y1={200} x2={342} y2={200} color={CHEM_INK.phu} />
      <ChemSvgLabel x={60} y={20} anchor="start" size={14.5} weight={600} fill={CHEM_INK.phu}>
        Nồng độ C
      </ChemSvgLabel>
      <ChemSvgLabel x={336} y={222} anchor="end" size={14.5} weight={600} fill={CHEM_INK.phu}>
        Thời gian t
      </ChemSvgLabel>
      <DashedGuidePath d={`M50 ${fa}H${a}M50 ${fb}H${a}M${a} ${fb}V200M${b} ${fb}V200`} />
      <SmoothCurve fn={f} a={50} b={330} color={CHEM_INK.navy} />
      <path d={`M${a} ${fa}V${fb}H${b}`} fill="none" stroke={CHEM_INK.xanh} strokeWidth="2.2" />
      <path
        data-testid="toc-do-tb-chord"
        data-x1={a}
        data-y1={fa.toFixed(3)}
        data-x2={b}
        data-y2={fb.toFixed(3)}
        d={`M${a} ${fa}L${b} ${fb}`}
        stroke={CHEM_INK.cam}
        strokeWidth="3"
      />
      <circle data-testid="toc-do-tb-pt1" cx={a} cy={fa} r={5.5} fill={CHEM_INK.cam} stroke="#FFFFFF" strokeWidth="1.5" />
      <circle data-testid="toc-do-tb-pt2" cx={b} cy={fb} r={5.5} fill={CHEM_INK.cam} stroke="#FFFFFF" strokeWidth="1.5" />
      <ChemSvgLabel x={42} y={fa + 5} anchor="end" size={14.5} weight={700}>
        C₁
      </ChemSvgLabel>
      <ChemSvgLabel x={42} y={fb + 5} anchor="end" size={14.5} weight={700}>
        C₂
      </ChemSvgLabel>
      <ChemSvgLabel x={a} y={219} size={14.5} weight={700}>
        t₁
      </ChemSvgLabel>
      <ChemSvgLabel x={b} y={219} size={14.5} weight={700}>
        t₂
      </ChemSvgLabel>
      <ChemSvgLabel x={a - 7} y={(fa + fb) / 2 + 12} anchor="end" size={14.5} weight={700} fill={CHEM_INK.xanh}>
        ΔC
      </ChemSvgLabel>
      <ChemSvgLabel x={(a + b) / 2} y={fb + 18} size={14.5} weight={700} fill={CHEM_INK.xanh}>
        Δt
      </ChemSvgLabel>
      <ChemSvgLabel x={180} y={86} anchor="start" size={14.5} weight={700} fill={CHEM_INK.cam}>
        Dây cung
      </ChemSvgLabel>
      <ChemSvgLabel x={180} y={250} size={14.5} weight={600} fill={CHEM_INK.cam}>
        Tốc độ trung bình = độ dốc dây cung
      </ChemSvgLabel>
    </svg>
  );
}

// 3. CHU KÌ 3 (hinhChuKi3): mũi tên hút nhỏ không đè electron, hai nguyên tử vẽ cùng tỉ lệ
export function HinhChuKi3Svg({
  symbol = 'Cl',
  z = 17,
  shells = [2, 8, 7],
  radiusPm = 79,
  className = SVG_BASE_CLASS,
  testId = 'p3-bohr-svg',
}) {
  const cx = 88;
  const cy = 84;
  const B = [30, 48, 66];
  const isNa = symbol === 'Na';
  const curR = (38 * radiusPm) / 190;

  return (
    <svg
      viewBox="0 0 360 214"
      className={className}
      role="img"
      aria-label={`Cấu tạo lớp electron của ${symbol} và so sánh bán kính với Na`}
      data-testid={testId}
      fontFamily='"Inter Variable", Inter, system-ui, sans-serif'
    >
      {shells.map((n, k) => (
        <g key={`shell-${k}`}>
          <circle cx={cx} cy={cy} r={B[k] || 66} fill="none" stroke="#94A3B8" strokeWidth="1.6" />
          {Array.from({ length: n }, (_, i) => {
            const g = (i / n) * 2 * Math.PI + (k === 1 ? Math.PI / 8 : 0);
            const r = B[k] || 66;
            return (
              <circle
                key={`e-${k}-${i}`}
                cx={(cx + r * Math.cos(g)).toFixed(1)}
                cy={(cy + r * Math.sin(g)).toFixed(1)}
                r={4}
                fill={MAU_HAT.e}
                fillOpacity={k === shells.length - 1 ? 1 : 0.45}
                stroke="#1B263B"
                strokeWidth="1"
              />
            );
          })}
        </g>
      ))}
      {[45, 135, 225, 315].map((d) => {
        const g = (d * Math.PI) / 180;
        const c = Math.cos(g);
        const s = Math.sin(g);
        return (
          <ChemArrow
            key={d}
            x1={cx + 44 * c}
            y1={cy + 44 * s}
            x2={cx + 20 * c}
            y2={cy + 20 * s}
            color={CHEM_INK.cam}
            headLen={9}
          />
        );
      })}
      <circle cx={cx} cy={cy} r={17} fill={CHEM_INK.navy} />
      <ChemSvgLabel x={cx} y={cy + 5} size={14.5} weight={700} fill="#FFFFFF">
        +{z}
      </ChemSvgLabel>
      <ChemSvgLabel x={cx} y={176} size={14.5} weight={700}>
        {shells.length} lớp ({shells.join(', ')})
      </ChemSvgLabel>
      <ChemSvgLabel x={cx} y={198} size={13.5} weight={500} fill={CHEM_INK.cam}>
        Hạt nhân hút electron
      </ChemSvgLabel>

      <path d="M178 14V200" stroke="#CBD5E1" />
      <AtomBall x={isNa ? 271 : 228} y={84} r={38} element="Na" />
      {isNa ? (
        <>
          <ChemSvgLabel x={271} y={148} size={14.5} weight={700}>
            Na
          </ChemSvgLabel>
          <ChemSvgLabel x={271} y={168} size={14.5} weight={600} fill={CHEM_INK.phu}>
            190 pm
          </ChemSvgLabel>
          <ChemSvgLabel x={271} y={198} size={13.5} weight={500} fill={CHEM_INK.phu}>
            Lớn nhất chu kì 3
          </ChemSvgLabel>
        </>
      ) : (
        <>
          <circle cx={314} cy={84} r={38} fill="none" stroke="#94A3B8" strokeWidth="1.6" strokeDasharray="4 4" />
          <AtomBall x={314} y={84} r={curR} element={symbol} label={curR > 12 ? symbol : ''} />
          <ChemSvgLabel x={228} y={148} size={14.5} weight={700}>
            Na
          </ChemSvgLabel>
          <ChemSvgLabel x={314} y={148} size={14.5} weight={700}>
            {symbol}
          </ChemSvgLabel>
          <ChemSvgLabel x={228} y={168} size={14.5} weight={600} fill={CHEM_INK.phu}>
            190 pm
          </ChemSvgLabel>
          <ChemSvgLabel x={314} y={168} size={14.5} weight={600} fill={CHEM_INK.phu}>
            {radiusPm} pm
          </ChemSvgLabel>
          <ChemSvgLabel x={271} y={198} size={13.5} weight={500} fill={CHEM_INK.phu}>
            Vòng nét đứt: cỡ Na
          </ChemSvgLabel>
        </>
      )}
    </svg>
  );
}

// 4. VÌ SAO N TẠO LK HYDROGEN CÒN Cl HẦU NHƯ KHÔNG (hinhNvaCl)
export function HinhNvaClSvg({ className = SVG_BASE_CLASS, testId = 'svg-hcl-trap-radius' }) {
  const renderMinusRing = (cx, cy, R, n) =>
    Array.from({ length: n }, (_, i) => {
      const g = ((i / n) * 2 - 0.5) * Math.PI;
      return (
        <ChemSvgLabel
          key={`${cx}-${i}`}
          x={Number((cx + R * Math.cos(g)).toFixed(1))}
          y={Number((cy + R * Math.sin(g) + 6).toFixed(1))}
          size={18}
          weight={800}
          fill="#C5281C"
        >
          −
        </ChemSvgLabel>
      );
    });

  return (
    <svg
      viewBox="0 0 360 228"
      className={className}
      role="img"
      aria-label="N nhỏ nên điện tích âm tập trung, tạo được liên kết hydrogen. Cl lớn nên điện tích trải rộng, hút yếu"
      data-testid={testId}
      fontFamily='"Inter Variable", Inter, system-ui, sans-serif'
    >
      <AtomBall x={66} y={72} r={22} element="N" />
      {renderMinusRing(66, 72, 31, 8)}
      <HBondLine x1={104} y1={72} x2={134} y2={72} />
      <AtomBall x={150} y={72} r={13} element="H" />
      <path d="M184 14V214" stroke="#CBD5E1" />
      <AtomBall x={272} y={72} r={36} element="Cl" />
      {renderMinusRing(272, 72, 46, 8)}

      <ChemSvgLabel x={92} y={146} size={16} weight={700}>
        N nhỏ
      </ChemSvgLabel>
      <ChemSvgLabel x={92} y={168} size={14.5} weight={600} fill={CHEM_INK.phu}>
        δ− tập trung
      </ChemSvgLabel>
      <ChemSvgLabel x={92} y={196} size={14.5} weight={700} fill={LUC.hb.mau}>
        Hút mạnh H (δ+)
      </ChemSvgLabel>

      <ChemSvgLabel x={272} y={146} size={16} weight={700}>
        Cl lớn
      </ChemSvgLabel>
      <ChemSvgLabel x={272} y={168} size={14.5} weight={600} fill={CHEM_INK.phu}>
        δ− trải rộng
      </ChemSvgLabel>
      <ChemSvgLabel x={272} y={196} size={14.5} weight={700} fill={CHEM_INK.phu}>
        Hút yếu
      </ChemSvgLabel>
    </svg>
  );
}

// 5. F₂ ĐẨY NHAU (hinhDayNhauF2): mũi tên xám ngược chiều, không dùng nét đứt đỏ
export function HinhDayNhauF2Svg({ className = SVG_BASE_CLASS, testId = 'ff-lone-pair-svg' }) {
  return (
    <svg
      viewBox="0 0 340 190"
      className={className}
      role="img"
      aria-label="Các cặp electron riêng của hai nguyên tử F đẩy nhau nên liên kết F-F yếu"
      data-testid={testId}
      fontFamily='"Inter Variable", Inter, system-ui, sans-serif'
    >
      <BondStick x1={112} y1={82} x2={228} y2={82} />
      <AtomBall x={112} y={82} r={27} element="F" />
      <AtomBall x={228} y={82} r={27} element="F" />

      <g data-lone-pairs-atom="F-left">
        <ElectronDot x={106} y={44} fill={MAU_E.F} />
        <ElectronDot x={118} y={44} fill={MAU_E.F} />
        <ElectronDot x={106} y={120} fill={MAU_E.F} />
        <ElectronDot x={118} y={120} fill={MAU_E.F} />
        <ElectronDot x={74} y={76} fill={MAU_E.F} />
        <ElectronDot x={74} y={88} fill={MAU_E.F} />
      </g>
      <g data-lone-pairs-atom="F-right">
        <ElectronDot x={222} y={44} fill={MAU_E.F} />
        <ElectronDot x={234} y={44} fill={MAU_E.F} />
        <ElectronDot x={222} y={120} fill={MAU_E.F} />
        <ElectronDot x={234} y={120} fill={MAU_E.F} />
        <ElectronDot x={266} y={76} fill={MAU_E.F} />
        <ElectronDot x={266} y={88} fill={MAU_E.F} />
      </g>

      {[44, 120].map((y) => (
        <g key={y}>
          <ChemArrow x1={166} y1={y} x2={136} y2={y} color={CHEM_INK.phu} />
          <ChemArrow x1={174} y1={y} x2={204} y2={y} color={CHEM_INK.phu} />
        </g>
      ))}
      <ChemSvgLabel x={170} y={24} size={14.5} weight={600} fill={CHEM_INK.phu}>
        Các cặp electron riêng đẩy nhau
      </ChemSvgLabel>
      <ChemSvgLabel x={170} y={158} size={16} weight={700}>
        F–F: 159 kJ/mol
      </ChemSvgLabel>
      <ChemSvgLabel x={170} y={180} size={14.5} weight={600} fill={CHEM_INK.phu}>
        Cl–Cl: 243 kJ/mol, bền hơn
      </ChemSvgLabel>
    </svg>
  );
}

// 6. MUỐI HALIDE RẮN + H₂SO₄ ĐẶC (hinhMuoiVoiAcid): cả 3 muối rắn đều TRẮNG (#FFFFFF), chỉ khí có màu
export function HinhMuoiVoiAcidSvg({ className = SVG_BASE_CLASS, testId = 'ch7-halide-h2so4-svg' }) {
  const baseUid = useSvgUid('om');
  const rows = [
    ['NaCl', '#F6F8FB', 'Khí HCl', 'không màu', 'S vẫn +6'],
    ['NaBr', '#C9793F', 'SO₂ và Br₂', 'hơi nâu đỏ', 'S: +6 → +4'],
    ['NaI', '#A874CF', 'H₂S và I₂', 'hơi tím', 'S: +6 → −2'],
  ];

  return (
    <svg
      viewBox="0 0 372 282"
      className={className}
      role="img"
      aria-label="Muối NaCl, NaBr, NaI rắn tác dụng với sulfuric acid đặc"
      data-testid={testId}
      fontFamily='"Inter Variable", Inter, system-ui, sans-serif'
    >
      {rows.map(([m, khi, a, b, c], i) => {
        const x = 64 + i * 122;
        const clipId = `${baseUid}_${i}`;
        return (
          <g key={m}>
            <defs>
              <clipPath id={clipId}>
                <path d={`M${x - 26} 34V136A26 26 0 0 0 ${x + 26} 136V34Z`} />
              </clipPath>
            </defs>
            <g clipPath={`url(#${clipId})`}>
              <rect x={x - 26} y={34} width={52} height={60} fill={khi} />
              <rect x={x - 26} y={92} width={52} height={72} fill="#DCE9F5" />
              <path
                data-salt-solid={m}
                data-salt-fill="#FFFFFF"
                d={`M${x - 26} 164V146Q${x - 12} 136 ${x} 143T${x + 26} 144V164Z`}
                fill="#FFFFFF"
                stroke="#94A3B8"
                strokeWidth="1.4"
              />
            </g>
            {[
              [-10, 126],
              [8, 116],
              [-3, 104],
            ].map(([p, q], bi) => (
              <circle key={bi} cx={x + p} cy={q} r={3.4} fill="#FFFFFF" stroke="#7C8AA0" strokeWidth="1.2" />
            ))}
            <path
              d={`M${x - 30} 32H${x - 26}V136A26 26 0 0 0 ${x + 26} 136V32H${x + 30}`}
              fill="none"
              stroke={CHEM_INK.kinh}
              strokeWidth="2.6"
            />
            <ChemArrow x1={x} y1={30} x2={x} y2={6} color={CHEM_INK.phu} />
            <ChemSvgLabel x={x} y={184} size={16} weight={700}>
              {m} rắn
            </ChemSvgLabel>
            <ChemSvgLabel x={x} y={206} size={14.5} weight={600}>
              {a}
            </ChemSvgLabel>
            <ChemSvgLabel x={x} y={225} size={14.5} weight={600} fill={CHEM_INK.phu}>
              {b}
            </ChemSvgLabel>
            <ChemSvgLabel x={x} y={248} size={14} weight={500} fill={CHEM_INK.phu}>
              {c}
            </ChemSvgLabel>
          </g>
        );
      })}
      <ChemSvgLabel x={186} y={274} size={14.5} weight={700} fill={CHEM_INK.cam}>
        Tính khử tăng dần: Cl⁻, Br⁻, I⁻
      </ChemSvgLabel>
    </svg>
  );
}

// 7. MẠCH ALCOHOL (hinhMachAlcohol): n là số C (1..6), giữ đúng bố cục 360x246 cho n <= 4 và tự nới rộng cho n = 5, 6
export function HinhMachAlcoholSvg({
  n = 2,
  className = SVG_BASE_CLASS,
  testId = 'alc-chain-svg',
}) {
  const count = Math.max(1, Math.min(6, Number(n) || 2));
  const Cx = (i) => 158 + i * 46;
  const dy = (i) => (i % 2 ? 14 : 0);
  const svgW = Math.max(360, Cx(count - 1) + 44);
  const blueW = svgW - 140;

  const renderBondsRow = (y) =>
    Array.from({ length: count }, (_, i) =>
      i ? (
        <BondStick key={`b-${y}-${i}`} x1={Cx(i - 1)} y1={y + dy(i - 1)} x2={Cx(i)} y2={y + dy(i)} />
      ) : (
        <BondStick key={`b-${y}-0`} x1={106} y1={y} x2={Cx(0)} y2={y} />
      ),
    );

  const renderBallsRow = (y) => (
    <g>
      <AtomBall x={106} y={y} r={19} element="O" />
      {Array.from({ length: count }, (_, i) => (
        <AtomBall
          key={`c-${y}-${i}`}
          x={Cx(i)}
          y={y + dy(i)}
          r={19}
          element="C"
          label={i === count - 1 ? 'CH₃' : 'CH₂'}
          fontSize={12.5}
        />
      ))}
    </g>
  );

  return (
    <svg
      viewBox={`0 0 ${svgW} 246`}
      className={className}
      role="img"
      aria-label={`Hai phân tử alcohol có ${count} carbon và một phân tử nước`}
      data-testid={testId}
      fontFamily='"Inter Variable", Inter, system-ui, sans-serif'
    >
      <rect x={6} y={34} width={124} height={170} rx={12} fill="#FEF1F0" />
      <rect x={134} y={34} width={blueW} height={170} rx={12} fill="#EEF4FF" />
      <ChemSvgLabel x={68} y={24} size={14.5} weight={700} fill={LUC.hb.mau}>
        Đầu ưa nước
      </ChemSvgLabel>
      <ChemSvgLabel x={134 + blueW / 2} y={24} size={14.5} weight={700} fill={LUC.vdw.mau}>
        Đuôi kị nước
      </ChemSvgLabel>

      {renderBondsRow(74)}
      {renderBondsRow(156)}
      <BondStick x1={106} y1={74} x2={102} y2={107} />
      <BondStick x1={106} y1={156} x2={80} y2={180} />
      <HBondLine x1={102} y1={118} x2={104} y2={136} />
      <HBondLine x1={88} y1={74} x2={60} y2={74} />
      <BondStick x1={30} y1={74} x2={52} y2={74} />
      <BondStick x1={30} y1={74} x2={24} y2={106} />
      <AtomBall x={30} y={74} r={17} element="O" />
      <AtomBall x={52} y={74} r={11} element="H" />
      <AtomBall x={23} y={104} r={11} element="H" />
      <AtomBall x={102} y={105} r={11} element="H" />
      <AtomBall x={80} y={180} r={11} element="H" />
      {renderBallsRow(74)}
      {renderBallsRow(156)}
      {Array.from({ length: count }, (_, i) => (
        <VdwLine key={`vdw-${i}`} x1={Cx(i)} y1={95 + dy(i)} x2={Cx(i)} y2={135 + dy(i)} />
      ))}
      <ChemSvgLabel x={svgW / 2} y={232} size={14.5} weight={600} fill={CHEM_INK.phu}>
        Đuôi dài hơn: sôi cao hơn, tan kém hơn
      </ChemSvgLabel>
    </svg>
  );
}

// 9. SƠ ĐỒ ENTHALPY (hinhEnthalpy): một hình gọn rõ cho cả máy tính và điện thoại
export function HinhEnthalpySvg({
  dau = 'CH₄(g) + 2O₂(g)',
  hd = -74.6,
  sau = 'CO₂(g) + 2H₂O(g)',
  hs = -877.1,
  arrowLengthOverride = null,
  className = SVG_BASE_CLASS,
  testId = 'enthalpy-dynamic-svg',
}) {
  const so = (v) => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(1).replace('.', ',');
  const tren = Math.max(0, hd, hs);
  const duoi = Math.min(0, hd, hs);
  const span = Math.max(1, tren - duoi);
  const Y = (v) => 70 + ((tren - v) / span) * 176;
  const d = Number((hs - hd).toFixed(1));
  const toa = d < 0;
  const m = toa ? CHEM_INK.cam : CHEM_INK.xanh;
  const yd = Y(hd);
  const ys = Y(hs);

  const renderLevel = (x, y, ten, v, len) => (
    <g>
      <path d={`M${x} ${y}H${x + 146}`} stroke={CHEM_INK.navy} strokeWidth="3.5" />
      <ChemSvgLabel x={x + 73} y={len ? y - 27 : y + 20} size={14} weight={700}>
        {ten}
      </ChemSvgLabel>
      <ChemSvgLabel x={x + 73} y={len ? y - 9 : y + 38} size={14} weight={600} fill={CHEM_INK.phu}>
        {v ? `${so(v)} kJ` : '0 kJ'}
      </ChemSvgLabel>
    </g>
  );

  return (
    <svg
      viewBox="0 0 372 340"
      className={className}
      role="img"
      aria-label={`Sơ đồ enthalpy, biến thiên ${so(d)} kJ`}
      data-testid={testId}
      data-arrow-length={arrowLengthOverride ?? Math.abs(d)}
      fontFamily='"Inter Variable", Inter, system-ui, sans-serif'
    >
      <ChemArrow x1={34} y1={294} x2={34} y2={14} color={CHEM_INK.phu} />
      <text x={44} y={20} textAnchor="start" fontSize={14.5} fontWeight={600} fill={CHEM_INK.phu}>
        Σ<DeltaHTspan sub="f" />
      </text>
      {Boolean(hd && hs) && <DashedGuidePath d={`M34 ${Y(0)}H362`} />}
      <ChemSvgLabel x={27} y={Y(0) + 5} anchor="end" size={14.5} weight={700} fill={CHEM_INK.la}>
        0
      </ChemSvgLabel>
      {renderLevel(44, yd, dau, hd, toa && !hd)}
      {renderLevel(216, ys, sau, hs, !toa)}
      <DashedGuidePath d={`M190 ${yd}H208`} />
      <g data-testid="enthalpy-delta-arrow" data-y1={yd.toFixed(1)} data-y2={ys.toFixed(1)}>
        <ChemArrow x1={203} y1={yd + (toa ? 3 : -3)} x2={203} y2={ys + (toa ? -1 : 1)} color={m} />
      </g>
      {Math.abs(yd - ys) > 50 && (
        <ChemSvgLabel x={214} y={(yd + ys) / 2 + 2} anchor="start" size={14.5} weight={700} fill={m}>
          {toa ? 'Tỏa nhiệt' : 'Thu nhiệt'}
        </ChemSvgLabel>
      )}
      <text x={186} y={328} textAnchor="middle" fontSize={16} fontWeight={700} fill={m}>
        <DeltaHTspan sub="r" /> = {so(d)} kJ
      </text>
    </svg>
  );
}
