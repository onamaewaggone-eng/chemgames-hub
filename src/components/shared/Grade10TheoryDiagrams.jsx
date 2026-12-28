import React from 'react';
import {
  ATOM_PALETTE,
  CHEM_INK,
  HALOGEN_PALETTE,
  RAD,
  computeBentCoords2D,
  STANDARD_BOND_ANGLES_DEG,
} from '../../config/chemVisualPalette';
import {
  AtomBall,
  BondStick,
  ChemArrow,
  ChemSvgLabel,
  ChemTestTube,
  ElectronDot,
  ElectronShells2D,
  HBondLine,
  TestTubeRackBg,
  VdwLine,
  WaterMolecule2D,
  useSvgUid,
} from './ChemSvgPrimitives';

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
    { x: 58, label: '¹H', sub: '0 neutron', nucleons: [[0, 0, true]] },
    { x: 170, label: '²H', sub: '1 neutron', nucleons: [[-10, 0, true], [10, 0, false]] },
    { x: 282, label: '³H', sub: '2 neutron', nucleons: [[0, -10, true], [-10, 8, false], [10, 8, false]] },
  ];

  return (
    <svg
      viewBox="0 0 340 180"
      className={className}
      role="img"
      aria-label="Ba đồng vị của hydrogen có cùng 1 proton, khác số neutron"
      data-testid={testId}
      fontFamily="Inter, system-ui, sans-serif"
    >
      {isotopes.map((iso) => (
        <g key={iso.label}>
          <circle cx={iso.x} cy={62} r={46} fill="none" stroke="#7C8AA0" strokeWidth="1.6" />
          {iso.nucleons.map(([dx, dy, isP], idx) => (
            <g key={idx}>
              <circle cx={iso.x + dx} cy={62 + dy} r={11} fill={isP ? '#D93A32' : '#7C8AA0'} />
              {isP && (
                <path
                  d={`M${iso.x + dx - 5} ${62 + dy}h10M${iso.x + dx} ${62 + dy - 5}v10`}
                  stroke="#FFFFFF"
                  strokeWidth="2.4"
                />
              )}
            </g>
          ))}
          <ElectronDot x={iso.x + 46 * Math.cos(-0.9)} y={62 + 46 * Math.sin(-0.9)} />
          <ChemSvgLabel x={iso.x} y={130} size={16} weight={700}>
            {iso.label}
          </ChemSvgLabel>
          <ChemSvgLabel x={iso.x} y={150} size={14} weight={500} fill={CHEM_INK.phu}>
            {iso.sub}
          </ChemSvgLabel>
        </g>
      ))}
      <ChemSvgLabel x={170} y={174} size={14} weight={500} fill={CHEM_INK.phu}>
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
      fontFamily="Inter, system-ui, sans-serif"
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

export function HinhMucSvg({ className = SVG_BASE_CLASS, testId = 'hinh-muc-svg' }) {
  const levels = [
    ['1s', 1],
    ['2s', 1],
    ['2p', 3],
    ['3s', 1],
    ['3p', 3],
    ['4s', 1],
    ['3d', 5],
  ];
  const colX = { s: 74, p: 122, d: 222 };

  return (
    <svg
      viewBox="0 0 340 236"
      className={className}
      role="img"
      aria-label="Thứ tự mức năng lượng 1s 2s 2p 3s 3p 4s 3d"
      data-testid={testId}
      fontFamily="Inter, system-ui, sans-serif"
    >
      {levels.map(([name, count], i) => {
        const y = 206 - i * 30;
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
          </g>
        );
      })}
      <ChemArrow x1={26} y1={222} x2={26} y2={14} color={CHEM_INK.phu} />
      <text
        transform="translate(16 118) rotate(-90)"
        textAnchor="middle"
        fontSize="14"
        fontWeight="600"
        fill={CHEM_INK.phu}
      >
        Năng lượng
      </text>
      <ChemSvgLabel x={112} y={54} anchor="start" size={15} weight={700} fill={CHEM_INK.cam}>
        4s thấp hơn 3d
      </ChemSvgLabel>
      <path d="M98 54H108" stroke={CHEM_INK.cam} strokeWidth="1.6" strokeDasharray="2 2" />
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
      fontFamily="Inter, system-ui, sans-serif"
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
      fontFamily="Inter, system-ui, sans-serif"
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
      fontFamily="Inter, system-ui, sans-serif"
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
      fontFamily="Inter, system-ui, sans-serif"
    >
      {isAfter ? (
        <g>
          <ElectronShells2D x={88} y={96} radii={[22, 37]} counts={[2, 8]} color="#7C5CE0" />
          <AtomBall x={88} y={96} r={14} element="Na" label="" />
          <ElectronShells2D x={clAfterCx} y={96} radii={[22, 41, clAfterR]} counts={[2, 8, 0]} color="#2B9348" />
          {eightAngles.map((ang, k) => (
            <ElectronDot
              key={`cl-after-e-${k}`}
              x={clAfterCx + clAfterR * Math.cos(ang)}
              y={96 + clAfterR * Math.sin(ang)}
              fill={k === 4 ? CHEM_INK.cam : CHEM_INK.e}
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
          <ElectronShells2D x={88} y={96} radii={[22, 41, 72]} counts={[2, 8, 1]} color="#7C5CE0" />
          <AtomBall x={88} y={96} r={14} element="Na" label="" />
          <ElectronShells2D x={clBeforeCx} y={96} radii={[19, 35, clBeforeR]} counts={[2, 8, 0]} color="#2B9348" />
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
                  fill="#FFF7ED"
                  stroke={CHEM_INK.cam}
                  strokeWidth="1.8"
                  strokeDasharray="3 2"
                  data-cl-vacancy="true"
                />
              );
            }
            return <ElectronDot key={`cl-before-e-${k}`} x={ex} y={ey} fill={CHEM_INK.e} data-cl-outer-e={k} />;
          })}
          <AtomBall x={clBeforeCx} y={96} r={14} element="Cl" label="" />
          <path d="M166 92Q178 82 190 91" fill="none" stroke={CHEM_INK.cam} strokeWidth="2.6" />
          <path d="M194 95l-11 0 6-9z" fill={CHEM_INK.cam} />
          <ChemSvgLabel x={180} y={70} size={15.5} weight={700} fill={CHEM_INK.cam}>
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
      fontFamily="Inter, system-ui, sans-serif"
    >
      {isAfter ? (
        <g>
          <ElectronShells2D x={116} y={78} radii={[46]} counts={[0]} color="#64748B" />
          <ElectronShells2D x={210} y={78} radii={[28, 44, 64]} counts={[2, 8, 0]} color="#2B9348" />
          <AtomBall x={114} y={78} r={15} element="H" />
          <AtomBall x={210} y={78} r={16} element="Cl" />
          <ElectronDot x={154} y={69} />
          <ElectronDot x={154} y={87} />
          {clOuterAngles.map((deg, idx) => {
            const t = deg * RAD;
            return (
              <ElectronDot
                key={idx}
                x={210 + 64 * Math.cos(t)}
                y={78 + 64 * Math.sin(t)}
                fill="#7C8AA0"
              />
            );
          })}
          <ChemSvgLabel x={170} y={170} size={14} weight={600} fill={CHEM_INK.cam}>
            Cặp electron chung, lệch về phía Cl
          </ChemSvgLabel>
        </g>
      ) : (
        <g>
          <ElectronShells2D x={82} y={78} radii={[40]} counts={[1]} color="#64748B" />
          <AtomBall x={82} y={78} r={15} element="H" />
          <ChemSvgLabel x={154} y={83} size={18} weight={800} fill={CHEM_INK.phu}>
            +
          </ChemSvgLabel>
          <ElectronShells2D
            x={240}
            y={78}
            radii={[24, 40, 58]}
            counts={[2, 8, 7]}
            color="#2B9348"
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
      fontFamily="Inter, system-ui, sans-serif"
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
          <ElectronDot x={140} y={79} />
          <ElectronDot x={140} y={93} />
          <ChemArrow x1={162} y1={86} x2={214} y2={86} color={CHEM_INK.cam} />
          <AtomBall x={238} y={86} r={16} element="H" label="H⁺" />
          <ChemSvgLabel x={190} y={72} size={14} weight={600} fill={CHEM_INK.cam}>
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
          <ChemArrow x1={178} y1={86} x2={216} y2={86} color={CHEM_INK.cam} strokeWidth={3} />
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
      fontFamily="Inter, system-ui, sans-serif"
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
      fontFamily="Inter, system-ui, sans-serif"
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
      fontFamily="Inter, system-ui, sans-serif"
    >
      <WaterMolecule2D x={84} y={96} rotateDeg={52.25} />
      <WaterMolecule2D x={256} y={96} rotateDeg={54} />
      <HBondLine x1={aH[0][0] + 17} y1={96} x2={204} y2={96} />
      <ChemSvgLabel x={170} y={28} size={14} weight={600} fill={CHEM_INK.xanh}>
        Liên kết hydrogen
      </ChemSvgLabel>
      <ChemSvgLabel x={131} y={128} size={14} weight={700} fill={CHEM_INK.phu}>
        δ+
      </ChemSvgLabel>
      <ChemSvgLabel x={232} y={66} size={14} weight={700} fill={CHEM_INK.phu}>
        δ−
      </ChemSvgLabel>
      <ChemSvgLabel x={170} y={192} size={14} weight={500} fill={CHEM_INK.phu}>
        Mỗi góc H–O–H bằng 104,5°
      </ChemSvgLabel>
    </svg>
  );
}

export function HinhVdwSvg({ step = 0, className = SVG_BASE_CLASS, testId = 'hinh-vdw-svg' }) {
  const k = Math.max(0, Math.min(2, Number(step) || 0));
  const shifts = [
    [0, 0],
    [0.26, 0],
    [0.26, 0.26],
  ][k];
  const captions = [
    'Electron phân bố đều',
    'Electron lệch sang một bên trong chốc lát',
    'Phân tử bên cạnh lệch theo, hai phân tử hút nhau',
  ];
  const centers = [86, 254];

  return (
    <svg
      viewBox="0 0 340 164"
      className={className}
      role="img"
      aria-label={`Lực van der Waals, bước ${k + 1}`}
      data-testid={testId}
      fontFamily="Inter, system-ui, sans-serif"
    >
      {centers.map((x, i) => (
        <g key={x}>
          <ElectronCloudEllipse cx={x} cy={62} rx={58} ry={46} shiftX={shifts[i]} />
          <circle cx={x} cy={62} r={9} fill="#D93A32" />
          <path d={`M${x - 5} 62h10M${x} 57v10`} stroke="#FFFFFF" strokeWidth="2" />
          {shifts[i] !== 0 && (
            <>
              <ChemSvgLabel x={x - 42} y={128} size={14} weight={700}>
                δ+
              </ChemSvgLabel>
              <ChemSvgLabel x={x + 42} y={128} size={14} weight={700}>
                δ−
              </ChemSvgLabel>
            </>
          )}
        </g>
      ))}
      {k === 2 && (
        <g data-testid="vdw-attraction-lines">
          <VdwLine x1={150} y1={62} x2={192} y2={62} />
        </g>
      )}
      <ChemSvgLabel x={170} y={154} size={14} weight={500} fill={CHEM_INK.phu}>
        {captions[k]}
      </ChemSvgLabel>
    </svg>
  );
}

export function HinhLuongCucSvg({ className = SVG_BASE_CLASS, testId = 'hinh-luong-cuc-svg' }) {
  const pairs = [
    [34, 82],
    [152, 200],
    [270, 318],
  ];
  return (
    <svg
      viewBox="0 0 340 132"
      className={className}
      role="img"
      aria-label="Các phân tử HCl hút nhau giữa đầu âm và đầu dương"
      data-testid={testId}
      fontFamily="Inter, system-ui, sans-serif"
    >
      {pairs.map(([a, b], i) => (
        <g key={i}>
          <BondStick x1={a} y1={56} x2={b} y2={56} />
          <AtomBall x={a} y={56} r={14} element="H" />
          <AtomBall x={b} y={56} r={22} element="Cl" />
          <ChemSvgLabel x={a} y={98} size={14} weight={700}>
            δ+
          </ChemSvgLabel>
          <ChemSvgLabel x={b} y={98} size={14} weight={700}>
            δ−
          </ChemSvgLabel>
        </g>
      ))}
      <VdwLine x1={110} y1={56} x2={134} y2={56} />
      <VdwLine x1={228} y1={56} x2={252} y2={56} />
      <ChemSvgLabel x={170} y={124} size={14} weight={500} fill={CHEM_INK.phu}>
        Phân tử phân cực: đầu δ− hút đầu δ+
      </ChemSvgLabel>
    </svg>
  );
}

export function HinhHeXeSvg({ className = SVG_BASE_CLASS, testId = 'hinh-he-xe-svg' }) {
  const items = [
    ['He', 88, 140, '2 electron', '−269 °C'],
    ['Xe', 248, 216, '54 electron', '−108 °C'],
  ];
  return (
    <svg
      viewBox="0 0 340 192"
      className={className}
      role="img"
      aria-label="He nhỏ, sôi ở -269 độ C; Xe lớn, sôi ở -108 độ C"
      data-testid={testId}
      fontFamily="Inter, system-ui, sans-serif"
    >
      {items.map(([sym, x, r, eTxt, bp]) => (
        <g key={sym}>
          <ElectronCloudEllipse cx={x} cy={62} rx={r * 0.26} ry={r * 0.26} />
          <ChemSvgLabel x={x} y={68} size={18} weight={800}>
            {sym}
          </ChemSvgLabel>
          <ChemSvgLabel x={x} y={138} size={14} weight={500} fill={CHEM_INK.phu}>
            {eTxt}
          </ChemSvgLabel>
          <ChemSvgLabel x={x} y={158} size={14} weight={700}>
            sôi ở {bp}
          </ChemSvgLabel>
        </g>
      ))}
      <ChemSvgLabel x={170} y={185} size={14} weight={600} fill={CHEM_INK.la}>
        Nhiều electron hơn thì hút nhau mạnh hơn
      </ChemSvgLabel>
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
      fontFamily="Inter, system-ui, sans-serif"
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
  caption = 'HF cao nhất vì có liên kết hydrogen',
  className = SVG_BASE_CLASS,
  testId = 'hinh-soi-svg',
}) {
  const yOf = (v) => 58 - v * 1.35;
  return (
    <svg
      viewBox="0 0 340 234"
      className={className}
      role="img"
      aria-label="Biểu đồ nhiệt độ sôi dãy HX theo cùng một thang đo quanh mốc 0 độ C"
      data-testid={testId}
      fontFamily="Inter, system-ui, sans-serif"
    >
      <path d="M20 58H330" stroke={CHEM_INK.navy} strokeWidth="1.6" />
      <ChemSvgLabel x={20} y={50} anchor="start" size={14} weight={500} fill={CHEM_INK.phu}>
        0 °C
      </ChemSvgLabel>
      {data.map(([name, val], i) => {
        const x = 108 + i * 62;
        const top = Math.min(yOf(val), 58);
        const h = Math.abs(val) * 1.35;
        const isHi = i === highlightIndex;
        const formatted = `${val > 0 ? '+' : '−'}${String(Math.abs(val)).replace('.', ',')}`;
        return (
          <g key={name}>
            <rect x={x - 20} y={top} width={40} height={h} rx={4} fill={isHi ? CHEM_INK.cam : '#8FA3BD'} />
            <ChemSvgLabel x={x} y={val > 0 ? top - 8 : top + h + 18} size={14} weight={600}>
              {formatted}
            </ChemSvgLabel>
            <ChemSvgLabel x={x} y={val > 0 ? 78 : 50} size={14} weight={700}>
              {name}
            </ChemSvgLabel>
          </g>
        );
      })}
      <ChemSvgLabel x={20} y={226} anchor="start" size={14} weight={600} fill={CHEM_INK.cam}>
        {caption}
      </ChemSvgLabel>
    </svg>
  );
}

/* ==================== CHƯƠNG 4: OXI HÓA - KHỬ ==================== */

export function HinhZnCuSvg({ className = SVG_BASE_CLASS, testId = 'hinh-zn-cu-svg' }) {
  return (
    <svg
      viewBox="0 0 340 222"
      className={className}
      role="img"
      aria-label="Zn nhường 2 electron cho Cu2+ trong dung dịch CuSO4"
      data-testid={testId}
      fontFamily="Inter, system-ui, sans-serif"
    >
      <path
        d="M40 40V176Q40 192 56 192H284Q300 192 300 176V40"
        fill="none"
        stroke={CHEM_INK.kinh}
        strokeWidth="3"
      />
      <path d="M42 66H298V176Q298 190 284 190H56Q42 190 42 176Z" fill="#BFE0F5" />
      <rect x="66" y="16" width="62" height="150" rx="5" fill="#A9B8C4" stroke="#5F7280" strokeWidth="1.6" />
      <path d="M128 84Q138 92 130 104Q140 114 131 124Q139 136 128 146V84z" fill="#C96F3B" />

      <ChemSvgLabel x={97} y={40} size={16} weight={700}>
        Zn
      </ChemSvgLabel>
      <AtomBall x={97} y={92} r={17} element="Zn" label="" />
      <ChemSvgLabel x={97} y={97} size={14} weight={700}>
        Zn
      </ChemSvgLabel>
      <AtomBall x={180} y={92} r={21} element="Cu" label="" />
      <ChemSvgLabel x={180} y={97} size={14} weight={700}>
        Cu²⁺
      </ChemSvgLabel>

      <path d="M108 76Q138 46 168 74" fill="none" stroke={CHEM_INK.cam} strokeWidth="2.6" />
      <path d="M172 79l-13-5 9-8z" fill={CHEM_INK.cam} />
      <ChemSvgLabel x={139} y={54} size={14} weight={700} fill={CHEM_INK.cam}>
        2e
      </ChemSvgLabel>

      <AtomBall x={226} y={150} r={21} element="Zn" label="" />
      <ChemSvgLabel x={226} y={155} size={14} weight={700}>
        Zn²⁺
      </ChemSvgLabel>
      <ChemArrow x1={116} y1={142} x2={200} y2={150} color={CHEM_INK.phu} />

      <ChemSvgLabel x={240} y={34} size={14} weight={500} fill={CHEM_INK.phu}>
        dung dịch CuSO₄
      </ChemSvgLabel>
      <ChemSvgLabel x={170} y={214} size={14} weight={500} fill={CHEM_INK.phu}>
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
  const rowGap = 100;
  const totalH = 26 + rows.length * rowGap;

  return (
    <svg
      viewBox={`0 0 368 ${totalH}`}
      className={className}
      role="img"
      aria-label={ariaLabel}
      data-testid={testId}
      fontFamily="Inter, system-ui, sans-serif"
    >
      {rows.map((row, rIdx) => {
        const y = 58 + rIdx * rowGap;
        const minV = row.minVal ?? -3;
        const maxV = row.maxVal ?? 7;
        const span = Math.max(1, maxV - minV);
        const xOf = (v) => 52 + ((v - minV) / span) * 284;
        return (
          <g key={row.el} data-ox-axis-row={row.el}>
            <path d={`M44 ${y}H352`} stroke="#94A3B8" strokeWidth="2" />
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
                      d={`M${px} ${y - 30}V${y - 8}`}
                      stroke="#94A3B8"
                      strokeWidth="1.4"
                    />
                  )}
                  <ChemSvgLabel
                    x={px + labelOffsetX}
                    y={y + (raised ? -35 : -14)}
                    size={15.5}
                    weight={700}
                  >
                    {formula}
                  </ChemSvgLabel>
                  {dropBottom && (
                    <path
                      d={`M${px} ${y + 8}V${y + 30}`}
                      stroke="#94A3B8"
                      strokeWidth="1.4"
                    />
                  )}
                  <ChemSvgLabel
                    x={px + bottomOffsetX}
                    y={y + (dropBottom ? 44 : 24)}
                    size={15}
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
      fontFamily="Inter, system-ui, sans-serif"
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
      fontFamily="Inter, system-ui, sans-serif"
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
      fontFamily="Inter, system-ui, sans-serif"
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
      fontFamily="Inter, system-ui, sans-serif"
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
