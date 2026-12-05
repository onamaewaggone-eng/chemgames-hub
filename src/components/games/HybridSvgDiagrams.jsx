import React from 'react';

/**
 * Một orbital lai hóa hình giọt nước bất đối xứng chuẩn bản chất:
 * - 1 thùy chính phình dài hướng theo góc deg (dương trục +x trước khi xoay)
 * - 1 thùy đuôi nhỏ phía sau hạt nhân (-x)
 */
function TeardropHybridLobe({
  deg = 0,
  scale = 1,
  opacity = 0.42,
  dashed = false,
  strokeWidth = 2.1,
}) {
  return (
    <g transform={`rotate(${deg}) scale(${scale})`}>
      {/* Thùy đuôi nhỏ phía sau tâm */}
      <path
        d="M 0,0 C -5,-6 -16,-7 -16,0 C -16,7 -5,6 0,0 Z"
        fill="#C084FC"
        fillOpacity={opacity * 0.65}
        stroke="#7C3AED"
        strokeWidth={1.4}
        strokeDasharray={dashed ? '3 2' : undefined}
      />
      {/* Thùy lớn phình dài hướng ra ngoài */}
      <path
        d="M 0,0 C 14,-7 42,-22 62,-13 C 74,-7 74,7 62,13 C 42,22 14,7 0,0 Z"
        fill="#A855F7"
        fillOpacity={opacity}
        stroke="#6D28D9"
        strokeWidth={strokeWidth}
        strokeDasharray={dashed ? '4 2.5' : undefined}
      />
    </g>
  );
}

/**
 * Orbital p thuần khiết (số 8 nổi đối xứng 2 thùy qua hạt nhân) còn dư ngoài máy xay.
 */
function PurePOrbital({
  deg = 90,
  colorFill = '#EF4444',
  colorStroke = '#DC2626',
  frontBack = false,
  scale = 1,
}) {
  return (
    <g transform={`rotate(${deg}) scale(${scale})`}>
      {/* Thùy 1 (trên hoặc hướng ra trước) */}
      <path
        d="M 0,0 C 12,-9 40,-18 56,-10 C 65,-5 65,5 56,10 C 40,18 12,9 0,0 Z"
        fill={colorFill}
        fillOpacity={frontBack ? 0.44 : 0.34}
        stroke={colorStroke}
        strokeWidth={frontBack ? 2.4 : 1.9}
      />
      {/* Thùy 2 (dưới hoặc hướng ra sau) */}
      <path
        d="M 0,0 C -12,-9 -40,-18 -56,-10 C -65,-5 -65,5 -56,10 C -40,18 -12,9 0,0 Z"
        fill={colorFill}
        fillOpacity={frontBack ? 0.18 : 0.28}
        stroke={colorStroke}
        strokeWidth={frontBack ? 1.7 : 1.9}
        strokeDasharray={frontBack ? '4 2.5' : undefined}
      />
    </g>
  );
}

/**
 * Tab 1 (Máy xay AO): Vẽ nội dung SVG bộ AO lai hóa giọt nước + các AO p thuần còn dư trên cùng tâm.
 */
export function HybridAtomicSvgContent({ sCount, pCount }) {
  if (sCount !== 1 || pCount < 1 || pCount > 3) {
    return (
      <g>
        <text x="140" y="95" textAnchor="middle" fontSize="12" fontWeight="800" fill="#64748B">
          Tổ hợp {sCount} AO s + {pCount} AO p không tạo
        </text>
        <text x="140" y="114" textAnchor="middle" fontSize="12" fontWeight="800" fill="#64748B">
          trạng thái lai hóa chuẩn (sp, sp², sp³).
        </text>
      </g>
    );
  }

  return (
    <g data-testid="blender-atomic-svg-content">
      {/* Trục tham chiếu mảnh */}
      <line x1="22" y1="102" x2="258" y2="102" stroke="#CBD5E1" strokeWidth="1.2" strokeDasharray="4 4" />
      <line x1="140" y1="16" x2="140" y2="188" stroke="#CBD5E1" strokeWidth="1.2" strokeDasharray="4 4" />

      {pCount === 1 && (
        <g transform="translate(140, 102)">
          {/* 2 AO p thuần dư vuông góc nhau: 1 đứng dọc (đỏ), 1 nghiêng trước-sau (cam nét đứt) */}
          <PurePOrbital deg={-55} colorFill="#F59E0B" colorStroke="#D97706" frontBack={true} scale={0.95} />
          <PurePOrbital deg={-90} colorFill="#EF4444" colorStroke="#DC2626" frontBack={false} scale={1.02} />
          {/* 2 giọt nước sp thẳng hàng 180° (màu tím lai hóa) */}
          <TeardropHybridLobe deg={180} scale={1.05} opacity={0.52} />
          <TeardropHybridLobe deg={0} scale={1.05} opacity={0.52} />
          {/* Cung góc 180° đặc trưng */}
          <path d="M -38 14 A 40 40 0 0 0 38 14" fill="none" stroke="#6D28D9" strokeWidth="1.8" strokeDasharray="3 2.5" />
          <rect x="-20" y="34" width="40" height="17" rx="6" fill="#F5F3FF" stroke="#7C3AED" strokeWidth="1.2" />
          <text x="0" y="46" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#6D28D9">
            180°
          </text>
          <circle cx="0" cy="0" r="6.5" fill="#1B263B" stroke="#FFFFFF" strokeWidth="1.5" />
          <text x="0" y="-73" textAnchor="middle" fontSize="10" fontWeight="800" fill="#DC2626">
            AO p⊥ dư #1 (y)
          </text>
          <text x="58" y="-56" textAnchor="start" fontSize="9.5" fontWeight="800" fill="#B45309">
            AO p⊥ dư #2 (z)
          </text>
          <text x="-112" y="-24" textAnchor="start" fontSize="9" fontWeight="800" fill="#6D28D9">
            2 AO sp
          </text>
        </g>
      )}

      {pCount === 2 && (
        <g transform="translate(140, 106)">
          {/* Mặt phẳng nghiêng sp² 120° */}
          <ellipse cx="0" cy="0" rx="88" ry="30" fill="#F5F3FF" fillOpacity="0.65" stroke="#C4B5FD" strokeWidth="1.3" strokeDasharray="4 3" />
          {/* Nhánh hướng ra sau */}
          <TeardropHybridLobe deg={-148} scale={0.88} opacity={0.28} dashed={true} />
          {/* 1 AO p thuần màu đỏ dựng thẳng đứng vuông góc mặt phẳng */}
          <PurePOrbital deg={-90} colorFill="#EF4444" colorStroke="#DC2626" frontBack={false} scale={1.06} />
          {/* 2 nhánh sp² còn lại */}
          <TeardropHybridLobe deg={18} scale={1.02} opacity={0.5} />
          <TeardropHybridLobe deg={142} scale={0.98} opacity={0.48} />
          {/* Cung góc 120° giữa 2 nhánh sp² */}
          <path d="M 32 10 A 34 34 0 0 1 -26 21" fill="none" stroke="#6D28D9" strokeWidth="1.8" strokeDasharray="3 2.5" />
          <rect x="-18" y="29" width="40" height="17" rx="6" fill="#F5F3FF" stroke="#7C3AED" strokeWidth="1.2" />
          <text x="2" y="41" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#6D28D9">
            120°
          </text>
          <circle cx="0" cy="0" r="6.5" fill="#1B263B" stroke="#FFFFFF" strokeWidth="1.5" />
          <text x="0" y="-76" textAnchor="middle" fontSize="10" fontWeight="800" fill="#DC2626">
            1 AO p⊥ dư (tạo π)
          </text>
          <text x="76" y="-12" textAnchor="start" fontSize="9" fontWeight="800" fill="#6D28D9">
            3 AO sp²
          </text>
        </g>
      )}

      {pCount === 3 && (
        <g transform="translate(140, 106)">
          {/* 4 giọt nước phối cảnh tứ diện 2.5D: 1 nhánh sau nhạt, 2 nhánh phẳng, 1 nhánh trước đậm */}
          <TeardropHybridLobe deg={62} scale={0.82} opacity={0.22} dashed={true} strokeWidth={1.6} />
          <TeardropHybridLobe deg={-90} scale={1.02} opacity={0.45} />
          <TeardropHybridLobe deg={156} scale={1.0} opacity={0.45} />
          <TeardropHybridLobe deg={22} scale={1.06} opacity={0.58} strokeWidth={2.6} />
          {/* Cung góc 109,5° đặc trưng của tứ diện đều */}
          <path d="M 0 -30 A 30 30 0 0 1 28 11" fill="none" stroke="#6D28D9" strokeWidth="1.8" strokeDasharray="3 2.5" />
          <rect x="28" y="-34" width="46" height="17" rx="6" fill="#F5F3FF" stroke="#7C3AED" strokeWidth="1.2" />
          <text x="51" y="-22" textAnchor="middle" fontSize="10" fontWeight="900" fill="#6D28D9">
            109,5°
          </text>
          <circle cx="0" cy="0" r="7" fill="#1B263B" stroke="#FFFFFF" strokeWidth="1.6" />
          <text x="68" y="42" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#6D28D9">
            nhánh trước
          </text>
          <text x="48" y="72" textAnchor="middle" fontSize="9" fontWeight="700" fill="#7C3AED">
            (nhánh sau nét đứt)
          </text>
        </g>
      )}
    </g>
  );
}

/**
 * Tab 2 (Máy xay AO): Ghép bộ AO lai hóa + AO p dư vào chính phân tử đang hỏi.
 */
export function MoleculeHybridOverlapSvgContent({ molKey = 'CH4', formula = 'CH₄', pCount = 3 }) {
  const key = molKey || (pCount === 1 ? 'C2H2' : pCount === 2 ? 'C2H4' : 'CH4');

  if (key === 'C2H2' || key === 'HCN') {
    const rightAtom = key === 'HCN' ? 'N' : 'C';
    return (
      <g data-testid="blender-molecular-svg-content">
        <line x1="20" y1="102" x2="260" y2="102" stroke="#CBD5E1" strokeWidth="1.3" strokeDasharray="4 3" />
        {/* Đám mây π₁ (tím đặc liên tục trên-dưới) & π₂ (cam đặc liên tục trước-sau) */}
        <path d="M 96 66 C 102 38, 178 38, 184 66 C 178 78, 152 70, 140 72 C 128 70, 102 78, 96 66 Z" fill="#8B5CF6" fillOpacity="0.4" stroke="#7C3AED" strokeWidth="1.5" />
        <path d="M 96 138 C 102 166, 178 166, 184 138 C 178 126, 152 134, 140 132 C 128 134, 102 126, 96 138 Z" fill="#8B5CF6" fillOpacity="0.4" stroke="#7C3AED" strokeWidth="1.5" />
        <path d="M 94 74 C 118 60, 152 60, 170 74 C 152 82, 118 82, 94 74 Z" fill="#F59E0B" fillOpacity="0.22" stroke="#D97706" strokeWidth="1.8" strokeDasharray="4 2.5" />
        <path d="M 110 130 C 130 144, 166 144, 188 130 C 166 122, 130 122, 110 130 Z" fill="#F59E0B" fillOpacity="0.4" stroke="#B45309" strokeWidth="2.1" />

        {/* AO p⊥ trên 2 tâm */}
        <g transform="translate(105, 102)">
          <PurePOrbital deg={-90} scale={0.72} />
          <PurePOrbital deg={-52} colorFill="#F59E0B" colorStroke="#D97706" frontBack={true} scale={0.62} />
          <TeardropHybridLobe deg={0} scale={0.62} opacity={0.48} />
          <TeardropHybridLobe deg={180} scale={0.62} opacity={0.48} />
        </g>
        <g transform="translate(175, 102)">
          <PurePOrbital deg={-90} scale={0.72} />
          <PurePOrbital deg={-52} colorFill="#F59E0B" colorStroke="#D97706" frontBack={true} scale={0.62} />
          <TeardropHybridLobe deg={180} scale={0.62} opacity={0.48} />
          {key === 'C2H2' && <TeardropHybridLobe deg={0} scale={0.62} opacity={0.48} />}
        </g>

        {/* AO 1s của H ở đầu mút */}
        <circle cx="48" cy="102" r="15" fill="#DBEAFE" fillOpacity="0.7" stroke="#2563EB" strokeWidth="1.8" />
        <text x="48" y="106" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#1E3A8A">H</text>
        {key === 'C2H2' && (
          <>
            <circle cx="232" cy="102" r="15" fill="#DBEAFE" fillOpacity="0.7" stroke="#2563EB" strokeWidth="1.8" />
            <text x="232" y="106" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#1E3A8A">H</text>
          </>
        )}

        <circle cx="105" cy="102" r="10" fill="#1B263B" />
        <text x="105" y="106" textAnchor="middle" fontSize="10" fontWeight="900" fill="#FFFFFF">C</text>
        <circle cx="175" cy="102" r="10" fill="#1B263B" />
        <text x="175" y="106" textAnchor="middle" fontSize="10" fontWeight="900" fill="#FFFFFF">{rightAtom}</text>

        <text x="140" y="24" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#6D28D9">
          {formula}: 2 AO sp tạo khung σ • 2 AO p⊥ dư tạo π₁, π₂
        </text>
      </g>
    );
  }

  if (key === 'CO2' || key === 'BeCl2') {
    const endSym = key === 'CO2' ? 'O' : 'Cl';
    const centerSym = key === 'CO2' ? 'C' : 'Be';
    return (
      <g data-testid="blender-molecular-svg-content">
        <line x1="20" y1="106" x2="260" y2="106" stroke="#CBD5E1" strokeWidth="1.3" strokeDasharray="4 3" />
        {key === 'CO2' && (
          <>
            {/* Liên kết π trái (đám mây đặc đứng dọc) & π phải (đám mây đặc nghiêng trước-sau) */}
            <path d="M 66 72 C 74 46, 138 46, 146 72 C 138 82, 114 76, 106 78 C 98 76, 74 82, 66 72 Z" fill="#8B5CF6" fillOpacity="0.4" stroke="#7C3AED" strokeWidth="1.4" />
            <path d="M 66 140 C 74 166, 138 166, 146 140 C 138 130, 114 136, 106 134 C 98 136, 74 130, 66 140 Z" fill="#8B5CF6" fillOpacity="0.4" stroke="#7C3AED" strokeWidth="1.4" />
            <path d="M 140 76 C 162 62, 194 62, 214 76 C 194 84, 162 84, 140 76 Z" fill="#F59E0B" fillOpacity="0.38" stroke="#B45309" strokeWidth="1.8" />
            <path d="M 134 136 C 156 150, 188 150, 208 136 C 188 128, 156 128, 134 136 Z" fill="#F59E0B" fillOpacity="0.22" stroke="#D97706" strokeWidth="1.8" strokeDasharray="4 2.5" />
            <g transform="translate(140, 106)">
              <PurePOrbital deg={-90} scale={0.68} />
              <PurePOrbital deg={-52} colorFill="#F59E0B" colorStroke="#D97706" frontBack={true} scale={0.62} />
            </g>
          </>
        )}
        <g transform="translate(140, 106)">
          <TeardropHybridLobe deg={180} scale={0.78} opacity={0.5} />
          <TeardropHybridLobe deg={0} scale={0.78} opacity={0.5} />
        </g>
        <circle cx="64" cy="106" r="15" fill="#FEE2E2" stroke="#DC2626" strokeWidth="1.8" />
        <text x="64" y="110" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#991B1B">{endSym}</text>
        <circle cx="216" cy="106" r="15" fill="#FEE2E2" stroke="#DC2626" strokeWidth="1.8" />
        <text x="216" y="110" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#991B1B">{endSym}</text>
        <circle cx="140" cy="106" r="11" fill="#1B263B" />
        <text x="140" y="110" textAnchor="middle" fontSize="10" fontWeight="900" fill="#FFFFFF">{centerSym}</text>
        <text x="140" y="24" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#6D28D9">
          {formula}: 2 AO sp thẳng hàng 180°{key === 'CO2' ? ' + 2 lk π vuông góc' : ' (2 lk σ)'}
        </text>
      </g>
    );
  }

  if (key === 'C2H4' || key === 'HCHO' || key === 'BF3') {
    if (key === 'BF3') {
      return (
        <g data-testid="blender-molecular-svg-content">
          <g transform="translate(140, 108)">
            {[270, 30, 150].map((deg) => (
              <g key={deg}>
                <TeardropHybridLobe deg={deg} scale={0.78} opacity={0.46} />
                <circle
                  cx={Math.cos((deg * Math.PI) / 180) * 66}
                  cy={Math.sin((deg * Math.PI) / 180) * 66}
                  r="13"
                  fill="#CCFBF1"
                  stroke="#0D9488"
                  strokeWidth="1.8"
                />
                <text
                  x={Math.cos((deg * Math.PI) / 180) * 66}
                  y={Math.sin((deg * Math.PI) / 180) * 66 + 4}
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="900"
                  fill="#115E59"
                >
                  F
                </text>
              </g>
            ))}
            <circle cx="0" cy="0" r="10.5" fill="#1B263B" />
            <text x="0" y="4" textAnchor="middle" fontSize="10" fontWeight="900" fill="#FFFFFF">B</text>
          </g>
          <text x="140" y="22" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#6D28D9">
            BF₃: 3 AO sp² xen phủ tạo 3 lk σ đồng phẳng 120°
          </text>
        </g>
      );
    }

    const rightSym = key === 'HCHO' ? 'O' : 'C';
    return (
      <g data-testid="blender-molecular-svg-content">
        {/* Đám mây xen phủ bên π đặc liên tục trên và dưới */}
        <path d="M 94 62 C 102 32, 178 32, 186 62 C 178 74, 152 66, 140 68 C 128 66, 102 74, 94 62 Z" fill="#8B5CF6" fillOpacity="0.42" stroke="#7C3AED" strokeWidth="1.5" />
        <path d="M 94 146 C 102 176, 178 176, 186 146 C 178 134, 152 142, 140 140 C 128 142, 102 134, 94 146 Z" fill="#8B5CF6" fillOpacity="0.42" stroke="#7C3AED" strokeWidth="1.5" />

        <g transform="translate(102, 104)">
          <PurePOrbital deg={-82} scale={0.75} />
          <TeardropHybridLobe deg={0} scale={0.62} opacity={0.48} />
          <TeardropHybridLobe deg={-135} scale={0.62} opacity={0.45} />
          <TeardropHybridLobe deg={135} scale={0.62} opacity={0.45} />
        </g>
        <g transform="translate(178, 104)">
          <PurePOrbital deg={-98} scale={0.75} />
          <TeardropHybridLobe deg={180} scale={0.62} opacity={0.48} />
          {key === 'C2H4' && (
            <>
              <TeardropHybridLobe deg={-45} scale={0.62} opacity={0.45} />
              <TeardropHybridLobe deg={45} scale={0.62} opacity={0.45} />
            </>
          )}
        </g>

        {/* Các nguyên tử H ngoại vi */}
        {[
          [56, 62],
          [56, 146],
          ...(key === 'C2H4'
            ? [
                [224, 62],
                [224, 146],
              ]
            : []),
        ].map(([hx, hy], idx) => (
          <g key={idx}>
            <circle cx={hx} cy={hy} r="12" fill="#DBEAFE" fillOpacity="0.8" stroke="#2563EB" strokeWidth="1.6" />
            <text x={hx} y={hy + 4} textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#1E3A8A">H</text>
          </g>
        ))}

        <circle cx="102" cy="104" r="10.5" fill="#1B263B" />
        <text x="102" y="108" textAnchor="middle" fontSize="10" fontWeight="900" fill="#FFFFFF">C</text>
        <circle cx="178" cy="104" r="10.5" fill={rightSym === 'O' ? '#DC2626' : '#1B263B'} />
        <text x="178" y="108" textAnchor="middle" fontSize="10" fontWeight="900" fill="#FFFFFF">{rightSym}</text>

        <text x="140" y="22" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#6D28D9">
          {formula}: 3 AO sp² tạo khung σ • 1 AO p⊥ dư ép hông tạo π
        </text>
      </g>
    );
  }

  // Mặc định nhóm sp³: CH₄, NH₃, H₂O (CH₃OH)
  const centerSym = key === 'NH3' ? 'N' : key === 'H2O' ? 'O' : 'C';
  const hDirs =
    key === 'H2O'
      ? [38, 142]
      : key === 'NH3'
      ? [25, 90, 155]
      : [-90, 22, 156, 62];
  const lpDirs = key === 'H2O' ? [-58, -122] : key === 'NH3' ? [-90] : [];

  return (
    <g data-testid="blender-molecular-svg-content">
      <g transform="translate(140, 108)">
        {/* Các AO sp³ chứa cặp e chưa liên kết */}
        {lpDirs.map((deg) => (
          <g key={`lp_${deg}`} transform={`rotate(${deg})`}>
            <path
              d="M 0,0 C 14,-10 42,-26 60,-15 C 72,-8 72,8 60,15 C 42,26 14,10 0,0 Z"
              fill="#FDE68A"
              fillOpacity="0.68"
              stroke="#D97706"
              strokeWidth="2"
            />
            <circle cx="44" cy="-5" r="3.2" fill="#B45309" />
            <circle cx="44" cy="5" r="3.2" fill="#B45309" />
          </g>
        ))}

        {/* Các AO sp³ xen phủ với AO 1s của H tạo lk σ */}
        {hDirs.map((deg, idx) => {
          const isBack = key === 'CH4' && idx === 3;
          const rad = (deg * Math.PI) / 180;
          const dist = isBack ? 56 : 68;
          const hx = Math.cos(rad) * dist;
          const hy = Math.sin(rad) * dist;
          return (
            <g key={`bd_${deg}`}>
              <TeardropHybridLobe deg={deg} scale={isBack ? 0.72 : 0.86} opacity={isBack ? 0.25 : 0.46} dashed={isBack} />
              <circle
                cx={hx}
                cy={hy}
                r={isBack ? 11 : 13.5}
                fill="#DBEAFE"
                fillOpacity={isBack ? 0.55 : 0.82}
                stroke="#2563EB"
                strokeWidth="1.7"
                strokeDasharray={isBack ? '3 2' : undefined}
              />
              <text x={hx} y={hy + 4} textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#1E3A8A">
                H
              </text>
            </g>
          );
        })}

        <circle cx="0" cy="0" r="11" fill="#1B263B" />
        <text x="0" y="4" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#FFFFFF">
          {centerSym}
        </text>
      </g>
      <text x="140" y="22" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#6D28D9">
        {formula}: 4 AO sp³ ({hDirs.length} lk σ{lpDirs.length > 0 ? ` + ${lpDirs.length} cặp e tự do` : ', 0 cặp e tự do'})
      </text>
    </g>
  );
}

/**
 * SVG Máy va chạm Orbital:
 * - Hỗ trợ liên kết đơn σ (s-s, s-p, p-p) + Thử xoay 90°
 * - Hỗ trợ liên kết đôi π (nền σ mờ 0.22 + 2 vùng xen phủ bên π + Thử xoay 90° làm đứt π)
 * - Hỗ trợ liên kết ba 2.5D (N₂, H–C≡C–H) với 3 lớp trục x (σ), y (π₁), z (π₂) bật/tắt độc lập
 */
export function CollisionOrbitalSvgContent({
  item,
  colAO1,
  colAO2,
  colBond,
  collided,
  rotated90 = false,
  tripleLayer = 'all',
}) {
  const isTriple = item.bondOrderType === 'triple';
  const showTriple25D = isTriple && (collided || colBond === 'pi' || tripleLayer !== 'all');

  if (showTriple25D) {
    const showSigma = tripleLayer === 'all' || tripleLayer === 'sigma';
    const showPi1 = tripleLayer === 'all' || tripleLayer === 'pi1';
    const showPi2 = tripleLayer === 'all' || tripleLayer === 'pi2';
    const isAcetylene = item.formula === 'C₂H₂';

    return (
      <g data-testid="triple-bond-25d-svg">
        {/* 3 trục tọa độ tham chiếu Ox, Oy, Oz */}
        <line x1="30" y1="112" x2="510" y2="112" stroke="#94A3B8" strokeWidth="1.6" strokeDasharray="6 4" />
        <text x="506" y="103" textAnchor="end" fontSize="10" fontWeight="800" fill="#475569">
          trục x (σ)
        </text>
        <line x1="205" y1="22" x2="205" y2="200" stroke="#CBD5E1" strokeWidth="1.1" strokeDasharray="3 3" />
        <line x1="160" y1="152" x2="250" y2="72" stroke="#CBD5E1" strokeWidth="1.1" strokeDasharray="3 3" />

        {/* Nếu là H–C≡C–H, vẽ thêm 2 nguyên tử H thẳng hàng ở hai đầu trục x */}
        {isAcetylene && showSigma && (
          <g opacity="0.88">
            <line x1="112" y1="112" x2="205" y2="112" stroke="#2563EB" strokeWidth="3.2" />
            <line x1="335" y1="112" x2="428" y2="112" stroke="#2563EB" strokeWidth="3.2" />
            <circle cx="98" cy="112" r="14" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2" />
            <text x="98" y="116" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#1E3A8A">H</text>
            <circle cx="442" cy="112" r="14" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2" />
            <text x="442" y="116" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#1E3A8A">H</text>
          </g>
        )}

        {/* LỚP 3 (phía sau): π₂ theo trục z nghiêng ~35° — trái xanh dương, phải đỏ, nét đứt & mờ hơn cho nửa hướng ra sau */}
        {showPi2 && (
          <g data-testid="triple-layer-pi2">
            {/* Đám mây xen phủ bên π₂ phía sau (liên tục, nét đứt, độ mờ nhẹ) */}
            <path
              d="M 218 86 C 242 62, 336 62, 366 84 C 350 96, 304 88, 270 90 C 246 89, 226 95, 218 86 Z"
              fill="#F59E0B"
              fillOpacity="0.2"
              stroke="#D97706"
              strokeWidth="1.6"
              strokeDasharray="5 3"
            />
            {/* Nửa thùy sau nguyên tử trái (Xanh dương, nét đứt, độ mờ nhẹ) */}
            <g transform="translate(205, 112) rotate(-32)">
              <ellipse cx="34" cy="0" rx="32" ry="13" fill="#3B82F6" fillOpacity="0.2" stroke="#2563EB" strokeWidth="1.6" strokeDasharray="4 2.5" />
            </g>
            {/* Nửa thùy sau nguyên tử phải (Đỏ, nét đứt, độ mờ nhẹ) */}
            <g transform="translate(335, 112) rotate(-40)">
              <ellipse cx="34" cy="0" rx="32" ry="13" fill="#EF4444" fillOpacity="0.2" stroke="#DC2626" strokeWidth="1.6" strokeDasharray="4 2.5" />
            </g>
          </g>
        )}

        {/* LỚP 1: Lõi σ dọc trục x (trái xanh dương, phải đỏ + vùng giao thoa ở giữa) */}
        {showSigma && (
          <g data-testid="triple-layer-sigma">
            <ellipse cx="242" cy="112" rx="36" ry="17" fill="#3B82F6" fillOpacity="0.34" stroke="#2563EB" strokeWidth="2.2" />
            <ellipse cx="298" cy="112" rx="36" ry="17" fill="#EF4444" fillOpacity="0.34" stroke="#DC2626" strokeWidth="2.2" />
            <ellipse cx="270" cy="112" rx="22" ry="14" fill="#6D28D9" fillOpacity="0.52" />
            <text x="270" y="116" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#FFFFFF">
              lõi σ
            </text>
          </g>
        )}

        {/* LỚP 2: Lớp π₁ thẳng đứng theo trục y (trái xanh dương, phải đỏ nghiêng vào nhau + đám mây đặc trên & dưới) */}
        {showPi1 && (
          <g data-testid="triple-layer-pi1">
            {/* Đám mây electron đặc liên tục trên & dưới */}
            <path
              d="M 196 66 C 210 30, 330 30, 344 66 C 330 78, 294 68, 270 70 C 246 68, 210 78, 196 66 Z"
              fill="#8B5CF6"
              fillOpacity="0.4"
              stroke="#7C3AED"
              strokeWidth="1.8"
            />
            <path
              d="M 196 158 C 210 194, 330 194, 344 158 C 330 146, 294 156, 270 154 C 246 156, 210 146, 196 158 Z"
              fill="#8B5CF6"
              fillOpacity="0.4"
              stroke="#7C3AED"
              strokeWidth="1.8"
            />
            <g transform="translate(205, 112) rotate(10)">
              <ellipse cx="0" cy="-38" rx="17" ry="34" fill="#3B82F6" fillOpacity="0.38" stroke="#2563EB" strokeWidth="2.2" />
              <ellipse cx="0" cy="38" rx="17" ry="34" fill="#3B82F6" fillOpacity="0.28" stroke="#2563EB" strokeWidth="2.1" />
            </g>
            <g transform="translate(335, 112) rotate(-10)">
              <ellipse cx="0" cy="-38" rx="17" ry="34" fill="#EF4444" fillOpacity="0.38" stroke="#DC2626" strokeWidth="2.2" />
              <ellipse cx="0" cy="38" rx="17" ry="34" fill="#EF4444" fillOpacity="0.28" stroke="#DC2626" strokeWidth="2.1" />
            </g>
            <text x="270" y="28" textAnchor="middle" fontSize="11" fontWeight="900" fill="#6D28D9">
              π₁ (trục y: trên – dưới)
            </text>
          </g>
        )}

        {/* LỚP 3 (phía trước): thùy trước nét liền đậm & đám mây đặc phía trước của π₂ (trái xanh dương, phải đỏ) */}
        {showPi2 && (
          <g>
            <path
              d="M 176 142 C 204 168, 286 168, 322 140 C 306 128, 266 138, 240 136 C 212 138, 188 130, 176 142 Z"
              fill="#F59E0B"
              fillOpacity="0.36"
              stroke="#B45309"
              strokeWidth="2"
            />
            <g transform="translate(205, 112) rotate(148)">
              <ellipse cx="34" cy="0" rx="32" ry="13.5" fill="#3B82F6" fillOpacity="0.46" stroke="#1D4ED8" strokeWidth="2.5" />
            </g>
            <g transform="translate(335, 112) rotate(140)">
              <ellipse cx="34" cy="0" rx="32" ry="13.5" fill="#EF4444" fillOpacity="0.46" stroke="#B91C1C" strokeWidth="2.5" />
            </g>
            <text x="155" y="176" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#B45309">
              π₂ (trục z: trước – sau)
            </text>
          </g>
        )}

        {/* Hạt nhân 2 nguyên tử */}
        <circle cx="205" cy="112" r="14" fill="#FFFFFF" stroke="#1B263B" strokeWidth="2.5" />
        <text x="205" y="116.5" textAnchor="middle" fontSize="12" fontWeight="900" fill="#1B263B">
          {item.atom1.sym}
        </text>
        <circle cx="335" cy="112" r="14" fill="#FFFFFF" stroke="#1B263B" strokeWidth="2.5" />
        <text x="335" y="116.5" textAnchor="middle" fontSize="12" fontWeight="900" fill="#1B263B">
          {item.atom2.sym}
        </text>
      </g>
    );
  }

  // Chế độ liên kết đơn (σ) & liên kết đôi (π có nền σ mờ + 2 dải xen phủ bên)
  const isPiMode = colBond === 'pi';
  const xLeft = collided ? (isPiMode ? 228 : 226) : 150;
  const xRight = collided ? (isPiMode ? 312 : 314) : 390;

  return (
    <g data-testid="collision-svg-content">
      <line x1="35" y1="108" x2="505" y2="108" stroke="#CBD5E1" strokeWidth="2" strokeDasharray="6 5" />
      <text x="500" y="96" textAnchor="end" fontSize="10.5" fontWeight="700" fill="#64748B">
        trục liên kết
      </text>

      {/* Nền mờ (opacity: 0.22) cho cặp AO xen phủ trục σ đã chiếm chỗ khi đang xét liên kết π */}
      {isPiMode && (
        <g opacity="0.22" data-testid="faded-sigma-core">
          <ellipse cx={xLeft + 26} cy="108" rx="34" ry="16" fill="#2563EB" stroke="#1D4ED8" strokeWidth="2" />
          <ellipse cx={xRight - 26} cy="108" rx="34" ry="16" fill="#2563EB" stroke="#1D4ED8" strokeWidth="2" />
          <ellipse cx="270" cy="108" rx="22" ry="14" fill="#1E40AF" />
        </g>
      )}
      {isPiMode && (
        <text x="270" y="196" textAnchor="middle" fontSize="10" fontWeight="800" fill="#64748B">
          nền mờ: lk σ (đã chiếm trục liên kết)
        </text>
      )}

      {/* Đám mây electron đặc liên tục cho xen phủ bên (π) phía trên & phía dưới trục */}
      {collided && isPiMode && colAO1 === 'p' && colAO2 === 'p' && (
        <g data-testid="pi-side-overlap-bands">
          {!rotated90 ? (
            <>
              <path
                d={`M ${xLeft - 14} 68 C ${xLeft + 2} 32, ${xRight - 2} 32, ${xRight + 14} 68 C ${xRight + 2} 79, ${xLeft + 48} 67, 270 69 C ${xRight - 48} 67, ${xLeft - 2} 79, ${xLeft - 14} 68 Z`}
                fill="#8B5CF6"
                fillOpacity="0.44"
                stroke="#7C3AED"
                strokeWidth="2"
              />
              <path
                d={`M ${xLeft - 14} 148 C ${xLeft + 2} 184, ${xRight - 2} 184, ${xRight + 14} 148 C ${xRight + 2} 137, ${xLeft + 48} 149, 270 147 C ${xRight - 48} 149, ${xLeft - 2} 137, ${xLeft - 14} 148 Z`}
                fill="#8B5CF6"
                fillOpacity="0.44"
                stroke="#7C3AED"
                strokeWidth="2"
              />
              <text x="270" y="25" textAnchor="middle" fontSize="11" fontWeight="900" fill="#6D28D9">
                đám mây electron giao thoa bên (π)
              </text>
            </>
          ) : (
            <>
              <line x1={xLeft + 14} y1="54" x2={xRight - 14} y2="74" stroke="#DC2626" strokeWidth="2" strokeDasharray="4 4" opacity="0.55" />
              <line x1={xLeft + 14} y1="162" x2={xRight - 14} y2="142" stroke="#DC2626" strokeWidth="2" strokeDasharray="4 4" opacity="0.55" />
              <text x="270" y="25" textAnchor="middle" fontSize="11" fontWeight="900" fill="#DC2626">
                × Đứt xen phủ bên π do 2 AO 2p⊥ lệch góc 90°!
              </text>
            </>
          )}
        </g>
      )}

      {/* Nguyên tử 1 (trái — Xanh dương) */}
      <g transform={`translate(${xLeft}, 108)`}>
        {colAO1 === 's' && <circle cx="0" cy="0" r="38" fill="#3B82F6" fillOpacity="0.34" stroke="#2563EB" strokeWidth="2.4" />}
        {colAO1 === 'p' && !isPiMode && (
          <>
            <ellipse cx="-30" cy="0" rx="30" ry="17" fill="#3B82F6" fillOpacity="0.2" stroke="#2563EB" strokeWidth="2.1" />
            <ellipse cx="30" cy="0" rx="30" ry="17" fill="#3B82F6" fillOpacity="0.4" stroke="#2563EB" strokeWidth="2.2" />
          </>
        )}
        {colAO1 === 'p' && isPiMode && (
          <g transform={collided && !rotated90 ? 'rotate(11)' : undefined}>
            <ellipse cx="0" cy="-36" rx="18" ry="34" fill="#3B82F6" fillOpacity="0.38" stroke="#2563EB" strokeWidth="2.2" />
            <ellipse cx="0" cy="36" rx="18" ry="34" fill="#3B82F6" fillOpacity="0.28" stroke="#2563EB" strokeWidth="2.2" />
          </g>
        )}
        <circle cx="0" cy="0" r="14" fill="#FFFFFF" stroke="#1B263B" strokeWidth="2.4" />
        <text x="0" y="4.5" textAnchor="middle" fontSize="12" fontWeight="900" fill="#1B263B">
          {item.atom1.sym}
        </text>
      </g>

      {/* Nguyên tử 2 (phải — Đỏ, hỗ trợ hiệu ứng Thử xoay 90°) */}
      <g transform={`translate(${xRight}, 108)`}>
        {colAO2 === 's' && <circle cx="0" cy="0" r="38" fill="#EF4444" fillOpacity="0.34" stroke="#DC2626" strokeWidth="2.4" />}
        {colAO2 === 'p' && !isPiMode && (
          <>
            <ellipse cx="-30" cy="0" rx="30" ry="17" fill="#EF4444" fillOpacity="0.4" stroke="#DC2626" strokeWidth="2.2" />
            <ellipse cx="30" cy="0" rx="30" ry="17" fill="#EF4444" fillOpacity="0.2" stroke="#DC2626" strokeWidth="2.1" />
          </>
        )}
        {colAO2 === 'p' && isPiMode && !rotated90 && (
          <g transform={collided ? 'rotate(-11)' : undefined}>
            <ellipse cx="0" cy="-36" rx="18" ry="34" fill="#EF4444" fillOpacity="0.38" stroke="#DC2626" strokeWidth="2.2" />
            <ellipse cx="0" cy="36" rx="18" ry="34" fill="#EF4444" fillOpacity="0.28" stroke="#DC2626" strokeWidth="2.2" />
          </g>
        )}
        {colAO2 === 'p' && isPiMode && rotated90 && (
          <g transform="rotate(-55)">
            <ellipse cx="28" cy="0" rx="28" ry="13" fill="#EF4444" fillOpacity="0.45" stroke="#DC2626" strokeWidth="2.4" />
            <ellipse cx="-28" cy="0" rx="28" ry="13" fill="#EF4444" fillOpacity="0.18" stroke="#DC2626" strokeWidth="1.8" strokeDasharray="4 2.5" />
          </g>
        )}

        {/* Mũi tên cong chỉ thị xoay quanh trục liên kết */}
        {rotated90 && (
          <path
            d="M 38 -22 A 24 24 0 1 1 38 22"
            fill="none"
            stroke={isPiMode ? '#DC2626' : '#0D9488'}
            strokeWidth="2.2"
          />
        )}

        <circle cx="0" cy="0" r="14" fill="#FFFFFF" stroke="#1B263B" strokeWidth="2.4" />
        <text x="0" y="4.5" textAnchor="middle" fontSize="12" fontWeight="900" fill="#1B263B">
          {item.atom2.sym}
        </text>
      </g>

      {/* Vùng xen phủ trục σ tô nổi bật khi va chạm đơn */}
      {collided && !isPiMode && colAO1 && colAO2 && (
        <g>
          <ellipse cx="270" cy="108" rx="18" ry="15" fill="#7C3AED" fillOpacity="0.38" stroke="#6D28D9" strokeWidth="1.6" />
          <text x="270" y="42" textAnchor="middle" fontSize="11" fontWeight="900" fill="#1D4ED8">
            {rotated90 ? 'Xoay 90° quanh trục: vùng xen phủ trục σ giữ nguyên!' : 'vùng xen phủ trục (σ)'}
          </text>
        </g>
      )}

      <text x="130" y="196" textAnchor="middle" fontSize="12" fontWeight="800" fill="#475569">
        {item.atom1.config}
      </text>
      <text x="410" y="196" textAnchor="middle" fontSize="12" fontWeight="800" fill="#475569">
        {item.atom2.config}
      </text>
    </g>
  );
}

/**
 * SVG VSEPR & Góc liên kết:
 * - Anti-spoiler tuyệt đối trước khi kiểm tra: chỉ vẽ cầu-que trung tính + cung tròn "?°" (ẩn mọi nhãn π, sp, góc số).
 * - Khi revealed = true: hiện góc chính xác, lớp phủ orbital π (với CO₂ vẽ đủ O=C=O và 2 mặt phẳng π vuông góc),
 *   và đám mây cặp e tự do phình to màu hổ phách + 2 mũi tên cong ép góc (với NH₃, H₂O, SO₂).
 */
export function VseprMoleculeSvgContent({
  vseprKey = 'CH4',
  angle = '109,5°',
  revealed = false,
}) {
  const angleText = revealed ? angle : '?°';
  const angleColor = revealed ? '#E84A27' : '#64748B';

  // 1. CO₂: O = C = O thẳng hàng 3 nguyên tử (180°) + 2 mặt phẳng π vuông góc
  if (vseprKey === 'CO2') {
    return (
      <g data-testid="vsepr-svg-co2">
        {revealed && (
          <g data-testid="vsepr-orbital-overlay">
            {/* Liên kết π bên trái (mặt phẳng đứng dọc — tím) */}
            <path d="M 78 72 Q 124 58 170 72 L 170 84 Q 124 72 78 84 Z" fill="#8B5CF6" fillOpacity="0.28" stroke="#7C3AED" strokeWidth="1.5" />
            <path d="M 78 158 Q 124 172 170 158 L 170 146 Q 124 158 78 146 Z" fill="#8B5CF6" fillOpacity="0.28" stroke="#7C3AED" strokeWidth="1.5" />
            {/* Liên kết π bên phải (mặt phẳng nghiêng trước-sau — cam) */}
            <path d="M 170 86 Q 216 70 262 86 L 256 96 Q 214 82 170 96 Z" fill="#F59E0B" fillOpacity="0.34" stroke="#D97706" strokeWidth="1.6" />
            <path d="M 170 144 Q 216 160 262 144" fill="none" stroke="#D97706" strokeWidth="2.4" strokeDasharray="4 2.5" />
            <text x="122" y="50" textAnchor="middle" fontSize="10" fontWeight="800" fill="#6D28D9">π₁ (đứng)</text>
            <text x="222" y="64" textAnchor="middle" fontSize="10" fontWeight="800" fill="#B45309">π₂ (nghiêng ⊥)</text>
          </g>
        )}

        {/* Cung góc 180° / ?° phía trên C */}
        <path d="M 134 115 A 36 36 0 0 1 206 115" fill="none" stroke={angleColor} strokeWidth="2" strokeDasharray="4 3" />
        <text x="170" y="72" textAnchor="middle" fontSize="12" fontWeight="900" fill={angleColor}>
          {angleText}
        </text>

        {/* 2 nối đôi đối xứng O = C = O */}
        <line x1="78" y1="110.5" x2="170" y2="110.5" stroke={revealed ? '#2563EB' : '#1B263B'} strokeWidth="3.2" />
        <line x1="78" y1="119.5" x2="170" y2="119.5" stroke={revealed ? '#7C3AED' : '#1B263B'} strokeWidth="3.2" />
        <line x1="170" y1="110.5" x2="262" y2="110.5" stroke={revealed ? '#2563EB' : '#1B263B'} strokeWidth="3.2" />
        <line x1="170" y1="119.5" x2="262" y2="119.5" stroke={revealed ? '#D97706' : '#1B263B'} strokeWidth="3.2" />

        {/* Đủ 3 nguyên tử O — C — O */}
        <circle cx="72" cy="115" r="19" fill="#FEE2E2" stroke="#DC2626" strokeWidth="2.3" />
        <text x="72" y="120" textAnchor="middle" fontSize="13.5" fontWeight="900" fill="#991B1B">O</text>

        <circle cx="170" cy="115" r="21" fill="#1B263B" />
        <text x="170" y="120" textAnchor="middle" fontSize="14" fontWeight="900" fill="#FFFFFF">C</text>

        <circle cx="268" cy="115" r="19" fill="#FEE2E2" stroke="#DC2626" strokeWidth="2.3" />
        <text x="268" y="120" textAnchor="middle" fontSize="13.5" fontWeight="900" fill="#991B1B">O</text>

        <text x="170" y="212" textAnchor="middle" fontSize="12.5" fontWeight="900" fill={angleColor}>
          Góc liên kết O–C–O: {angleText}
        </text>
      </g>
    );
  }

  // 2. BeCl₂: Cl – Be – Cl thẳng hàng 3 nguyên tử (180°)
  if (vseprKey === 'BeCl2') {
    return (
      <g data-testid="vsepr-svg-becl2">
        <path d="M 132 115 A 38 38 0 0 1 208 115" fill="none" stroke={angleColor} strokeWidth="2" strokeDasharray="4 3" />
        <text x="170" y="68" textAnchor="middle" fontSize="12.5" fontWeight="900" fill={angleColor}>
          {angleText}
        </text>
        <line x1="72" y1="115" x2="268" y2="115" stroke={revealed ? '#2563EB' : '#1B263B'} strokeWidth="4" />
        <circle cx="68" cy="115" r="20" fill="#DCFCE7" stroke="#16A34A" strokeWidth="2.2" />
        <text x="68" y="120" textAnchor="middle" fontSize="13" fontWeight="900" fill="#166534">Cl</text>
        <circle cx="170" cy="115" r="21" fill="#1B263B" />
        <text x="170" y="120" textAnchor="middle" fontSize="13" fontWeight="900" fill="#FFFFFF">Be</text>
        <circle cx="272" cy="115" r="20" fill="#DCFCE7" stroke="#16A34A" strokeWidth="2.2" />
        <text x="272" y="120" textAnchor="middle" fontSize="13" fontWeight="900" fill="#166534">Cl</text>
        <text x="170" y="212" textAnchor="middle" fontSize="12.5" fontWeight="900" fill={angleColor}>
          Góc liên kết Cl–Be–Cl: {angleText}
        </text>
      </g>
    );
  }

  // 3. C₂H₂: H – C ≡ C – H thẳng hàng 4 nguyên tử (180°)
  if (vseprKey === 'C2H2') {
    return (
      <g data-testid="vsepr-svg-c2h2">
        {revealed && (
          <g data-testid="vsepr-orbital-overlay">
            <path d="M 128 72 Q 170 58 212 72 L 212 84 Q 170 72 128 84 Z" fill="#8B5CF6" fillOpacity="0.28" stroke="#7C3AED" strokeWidth="1.5" />
            <path d="M 128 158 Q 170 172 212 158 L 212 146 Q 170 158 128 146 Z" fill="#8B5CF6" fillOpacity="0.28" stroke="#7C3AED" strokeWidth="1.5" />
            <path d="M 124 88 Q 170 76 216 88" fill="none" stroke="#D97706" strokeWidth="2.5" strokeDasharray="4 2.5" />
          </g>
        )}
        <path d="M 96 115 A 32 32 0 0 1 160 115" fill="none" stroke={angleColor} strokeWidth="2" strokeDasharray="4 3" />
        <text x="128" y="64" textAnchor="middle" fontSize="12" fontWeight="900" fill={angleColor}>
          {angleText}
        </text>

        <line x1="52" y1="115" x2="128" y2="115" stroke={revealed ? '#2563EB' : '#1B263B'} strokeWidth="3.4" />
        <line x1="212" y1="115" x2="288" y2="115" stroke={revealed ? '#2563EB' : '#1B263B'} strokeWidth="3.4" />
        <line x1="128" y1="115" x2="212" y2="115" stroke={revealed ? '#2563EB' : '#1B263B'} strokeWidth="3" />
        <line x1="128" y1="108" x2="212" y2="108" stroke={revealed ? '#7C3AED' : '#1B263B'} strokeWidth="2.8" />
        <line x1="128" y1="122" x2="212" y2="122" stroke={revealed ? '#D97706' : '#1B263B'} strokeWidth="2.8" />

        <circle cx="46" cy="115" r="15" fill="#F1F5F9" stroke="#64748B" strokeWidth="2" />
        <text x="46" y="119.5" textAnchor="middle" fontSize="12" fontWeight="900" fill="#334155">H</text>
        <circle cx="128" cy="115" r="18" fill="#1B263B" />
        <text x="128" y="120" textAnchor="middle" fontSize="13" fontWeight="900" fill="#FFFFFF">C</text>
        <circle cx="212" cy="115" r="18" fill="#1B263B" />
        <text x="212" y="120" textAnchor="middle" fontSize="13" fontWeight="900" fill="#FFFFFF">C</text>
        <circle cx="294" cy="115" r="15" fill="#F1F5F9" stroke="#64748B" strokeWidth="2" />
        <text x="294" y="119.5" textAnchor="middle" fontSize="12" fontWeight="900" fill="#334155">H</text>

        <text x="170" y="212" textAnchor="middle" fontSize="12.5" fontWeight="900" fill={angleColor}>
          Góc liên kết H–C–C: {angleText}
        </text>
      </g>
    );
  }

  // 4. BF₃: Tam giác phẳng đều 120°
  if (vseprKey === 'BF3') {
    const cx = 170;
    const cy = 116;
    const fPts = [
      [cx, cy - 72],
      [cx - 64, cy + 40],
      [cx + 64, cy + 40],
    ];
    return (
      <g data-testid="vsepr-svg-bf3">
        <path d="M 170 82 A 34 34 0 0 1 199 134" fill="none" stroke={angleColor} strokeWidth="2" strokeDasharray="4 3" />
        <text x="216" y="102" textAnchor="start" fontSize="12" fontWeight="900" fill={angleColor}>
          {angleText}
        </text>
        {fPts.map(([fx, fy], idx) => (
          <g key={idx}>
            <line x1={cx} y1={cy} x2={fx} y2={fy} stroke={revealed ? '#2563EB' : '#1B263B'} strokeWidth="3.8" />
            <circle cx={fx} cy={fy} r="17" fill="#CCFBF1" stroke="#0D9488" strokeWidth="2.1" />
            <text x={fx} y={fy + 4.5} textAnchor="middle" fontSize="12.5" fontWeight="900" fill="#115E59">F</text>
          </g>
        ))}
        <circle cx={cx} cy={cy} r="20" fill="#1B263B" />
        <text x={cx} y={cy + 5} textAnchor="middle" fontSize="13.5" fontWeight="900" fill="#FFFFFF">B</text>
        <text x="170" y="214" textAnchor="middle" fontSize="12.5" fontWeight="900" fill={angleColor}>
          Góc liên kết F–B–F: {angleText}
        </text>
      </g>
    );
  }

  // 5. C₂H₄ & HCHO: Tam giác phẳng sp² (~120°) có 1 nối đôi
  if (vseprKey === 'C2H4' || vseprKey === 'HCHO') {
    const isEthene = vseprKey === 'C2H4';
    return (
      <g data-testid={`vsepr-svg-${vseprKey.toLowerCase()}`}>
        {revealed && (
          <g data-testid="vsepr-orbital-overlay">
            <path d="M 128 70 Q 170 56 212 70 L 212 82 Q 170 70 128 82 Z" fill="#8B5CF6" fillOpacity="0.28" stroke="#7C3AED" strokeWidth="1.5" />
            <path d="M 128 158 Q 170 172 212 158 L 212 146 Q 170 158 128 146 Z" fill="#8B5CF6" fillOpacity="0.28" stroke="#7C3AED" strokeWidth="1.5" />
          </g>
        )}

        <path d="M 104 92 A 30 30 0 0 1 158 114" fill="none" stroke={angleColor} strokeWidth="2" strokeDasharray="4 3" />
        <text x="136" y="76" textAnchor="middle" fontSize="11.5" fontWeight="900" fill={angleColor}>
          {angleText}
        </text>

        {/* Liên kết C–H bên trái */}
        <line x1="128" y1="114" x2="72" y2="68" stroke={revealed ? '#2563EB' : '#1B263B'} strokeWidth="3.4" />
        <line x1="128" y1="114" x2="72" y2="160" stroke={revealed ? '#2563EB' : '#1B263B'} strokeWidth="3.4" />
        {isEthene && (
          <>
            <line x1="212" y1="114" x2="268" y2="68" stroke={revealed ? '#2563EB' : '#1B263B'} strokeWidth="3.4" />
            <line x1="212" y1="114" x2="268" y2="160" stroke={revealed ? '#2563EB' : '#1B263B'} strokeWidth="3.4" />
          </>
        )}

        {/* Nối đôi trung tâm */}
        <line x1="128" y1="109.5" x2="212" y2="109.5" stroke={revealed ? '#2563EB' : '#1B263B'} strokeWidth="3.2" />
        <line x1="128" y1="118.5" x2="212" y2="118.5" stroke={revealed ? '#7C3AED' : '#1B263B'} strokeWidth="3.2" />

        {[
          [66, 62],
          [66, 166],
          ...(isEthene
            ? [
                [274, 62],
                [274, 166],
              ]
            : []),
        ].map(([hx, hy], idx) => (
          <g key={idx}>
            <circle cx={hx} cy={hy} r="14" fill="#F1F5F9" stroke="#64748B" strokeWidth="1.9" />
            <text x={hx} y={hy + 4.5} textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#334155">H</text>
          </g>
        ))}

        <circle cx="128" cy="114" r="19" fill="#1B263B" />
        <text x="128" y="119" textAnchor="middle" fontSize="13.5" fontWeight="900" fill="#FFFFFF">C</text>

        <circle cx="212" cy="114" r="19" fill={isEthene ? '#1B263B' : '#FEE2E2'} stroke={isEthene ? 'none' : '#DC2626'} strokeWidth="2.2" />
        <text x="212" y="119" textAnchor="middle" fontSize="13.5" fontWeight="900" fill={isEthene ? '#FFFFFF' : '#991B1B'}>
          {isEthene ? 'C' : 'O'}
        </text>

        <text x="170" y="214" textAnchor="middle" fontSize="12.5" fontWeight="900" fill={angleColor}>
          Góc liên kết quanh C: {angleText}
        </text>
      </g>
    );
  }

  // 6. SO₂: Chữ V (~119°, lai hóa sp², 1 cặp e tự do trên S ép 2 nhánh O=S→O)
  if (vseprKey === 'SO2') {
    return (
      <g data-testid="vsepr-svg-so2">
        {revealed && (
          <g data-testid="lone-pair-repulsion">
            <ellipse cx="170" cy="48" rx="26" ry="34" fill="#FDE68A" fillOpacity="0.68" stroke="#D97706" strokeWidth="2.1" />
            <circle cx="162" cy="40" r="4" fill="#B45309" />
            <circle cx="178" cy="40" r="4" fill="#B45309" />
            {/* 2 mũi tên cong biểu diễn lực đẩy cặp e tự do ép góc */}
            <path d="M 140 58 Q 112 78 106 108" fill="none" stroke="#D97706" strokeWidth="2.2" />
            <polygon points="106,108 101,99 111,100" fill="#D97706" />
            <path d="M 200 58 Q 228 78 234 108" fill="none" stroke="#D97706" strokeWidth="2.2" />
            <polygon points="234,108 229,100 239,99" fill="#D97706" />
          </g>
        )}

        <path d="M 142 126 A 34 34 0 0 0 198 126" fill="none" stroke={angleColor} strokeWidth="2" strokeDasharray="4 3" />
        <text x="170" y="156" textAnchor="middle" fontSize="12" fontWeight="900" fill={angleColor}>
          {angleText}
        </text>

        {/* Nối đôi S=O trái & cho-nhận S→O phải */}
        <line x1="166" y1="98" x2="92" y2="148" stroke={revealed ? '#2563EB' : '#1B263B'} strokeWidth="3.2" />
        <line x1="172" y1="106" x2="98" y2="156" stroke={revealed ? '#7C3AED' : '#1B263B'} strokeWidth="3" />
        <line x1="170" y1="102" x2="246" y2="152" stroke={revealed ? '#2563EB' : '#1B263B'} strokeWidth="3.6" />

        <circle cx="88" cy="154" r="18" fill="#FEE2E2" stroke="#DC2626" strokeWidth="2.2" />
        <text x="88" y="159" textAnchor="middle" fontSize="13" fontWeight="900" fill="#991B1B">O</text>
        <circle cx="252" cy="154" r="18" fill="#FEE2E2" stroke="#DC2626" strokeWidth="2.2" />
        <text x="252" y="159" textAnchor="middle" fontSize="13" fontWeight="900" fill="#991B1B">O</text>

        <circle cx="170" cy="102" r="21" fill="#FEF9C3" stroke="#D97706" strokeWidth="2.5" />
        <text x="170" y="107" textAnchor="middle" fontSize="14" fontWeight="900" fill="#92400E">S</text>

        <text x="170" y="214" textAnchor="middle" fontSize="12.5" fontWeight="900" fill={angleColor}>
          Góc liên kết O–S–O: {angleText}
        </text>
      </g>
    );
  }

  // 7. Nhóm tứ diện sp³: CH₄, NH₄⁺, NH₃ (1 cặp e tự do), H₂O (2 cặp e tự do)
  const isWater = vseprKey === 'H2O';
  const isAmmonia = vseprKey === 'NH3';
  const isAmmonium = vseprKey === 'NH4+';
  const centerSym = isWater ? 'O' : isAmmonia || isAmmonium ? 'N' : 'C';
  const cx = 170;
  const cy = 108;

  return (
    <g data-testid={`vsepr-svg-${vseprKey.toLowerCase().replace('+', 'plus')}`}>
      {/* Đám mây cặp e tự do phình to + 2 mũi tên cong lực đẩy ép góc (chỉ hiện sau khi kiểm tra / Đáp án mẫu) */}
      {revealed && isAmmonia && (
        <g data-testid="lone-pair-repulsion">
          <ellipse cx={cx} cy="46" rx="28" ry="35" fill="#FDE68A" fillOpacity="0.7" stroke="#D97706" strokeWidth="2.2" />
          <circle cx={cx - 8} cy="38" r="4" fill="#B45309" />
          <circle cx={cx + 8} cy="38" r="4" fill="#B45309" />
          <path d="M 138 54 Q 108 76 102 112" fill="none" stroke="#D97706" strokeWidth="2.2" />
          <polygon points="102,112 97,103 107,104" fill="#D97706" />
          <path d="M 202 54 Q 232 76 238 112" fill="none" stroke="#D97706" strokeWidth="2.2" />
          <polygon points="238,112 233,104 243,103" fill="#D97706" />
          <text x={cx} y="16" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#B45309">
            1 cặp e tự do ép góc → 107°
          </text>
        </g>
      )}

      {revealed && isWater && (
        <g data-testid="lone-pair-repulsion">
          <g transform="translate(170, 108) rotate(-36)">
            <ellipse cx="0" cy="-54" rx="23" ry="33" fill="#FDE68A" fillOpacity="0.68" stroke="#D97706" strokeWidth="2.1" />
            <circle cx="-6" cy="-60" r="3.8" fill="#B45309" />
            <circle cx="6" cy="-60" r="3.8" fill="#B45309" />
          </g>
          <g transform="translate(170, 108) rotate(36)">
            <ellipse cx="0" cy="-54" rx="23" ry="33" fill="#FDE68A" fillOpacity="0.68" stroke="#D97706" strokeWidth="2.1" />
            <circle cx="-6" cy="-60" r="3.8" fill="#B45309" />
            <circle cx="6" cy="-60" r="3.8" fill="#B45309" />
          </g>
          {/* 2 mũi tên cong hướng lực đẩy từ 2 đám mây e tự do ép 2 liên kết O–H cụp vào */}
          <path d="M 118 68 Q 96 96 104 134" fill="none" stroke="#D97706" strokeWidth="2.3" />
          <polygon points="104,134 98,126 108,125" fill="#D97706" />
          <path d="M 222 68 Q 244 96 236 134" fill="none" stroke="#D97706" strokeWidth="2.3" />
          <polygon points="236,134 232,125 242,126" fill="#D97706" />
          <text x={cx} y="16" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#B45309">
            2 cặp e tự do ép mạnh → 104,5°
          </text>
        </g>
      )}

      {/* Nhánh liên kết đỉnh trên cho CH₄ và NH₄⁺ */}
      {!isAmmonia && !isWater && (
        <g>
          <line x1={cx} y1={cy} x2={cx} y2="38" stroke={revealed ? '#2563EB' : '#1B263B'} strokeWidth="3.8" />
          <circle cx={cx} cy="34" r="14.5" fill="#F1F5F9" stroke="#64748B" strokeWidth="2" />
          <text x={cx} y="38.5" textAnchor="middle" fontSize="12" fontWeight="900" fill="#334155">H</text>
        </g>
      )}

      {/* Các nhánh liên kết bên dưới */}
      <line x1={cx} y1={cy} x2={isWater ? 106 : 98} y2="166" stroke={revealed ? '#2563EB' : '#1B263B'} strokeWidth="3.8" />
      <line x1={cx} y1={cy} x2={isWater ? 234 : 242} y2="166" stroke={revealed ? '#2563EB' : '#1B263B'} strokeWidth="3.8" />
      {!isWater && (
        <line
          x1={cx}
          y1={cy}
          x2="178"
          y2="180"
          stroke={revealed ? '#2563EB' : '#1B263B'}
          strokeWidth="3.2"
          strokeDasharray="5 3"
        />
      )}

      {/* Cung tròn báo góc (?° trước khi chấm, số thực sau khi chấm) */}
      <path d="M 142 132 A 34 34 0 0 0 198 132" fill="none" stroke={angleColor} strokeWidth="2" strokeDasharray="4 3" />
      <text x={cx} y={isWater ? 158 : 148} textAnchor="middle" fontSize="11.5" fontWeight="900" fill={angleColor}>
        {angleText}
      </text>

      {/* Nguyên tử H ở đáy */}
      <circle cx={isWater ? 102 : 94} cy="170" r="14.5" fill="#F1F5F9" stroke="#64748B" strokeWidth="2" />
      <text x={isWater ? 102 : 94} y="174.5" textAnchor="middle" fontSize="12" fontWeight="900" fill="#334155">H</text>

      <circle cx={isWater ? 238 : 246} cy="170" r="14.5" fill="#F1F5F9" stroke="#64748B" strokeWidth="2" />
      <text x={isWater ? 238 : 246} y="174.5" textAnchor="middle" fontSize="12" fontWeight="900" fill="#334155">H</text>

      {!isWater && (
        <g>
          <circle cx="180" cy="184" r="13.5" fill="#F1F5F9" stroke="#64748B" strokeWidth="1.8" />
          <text x="180" y="188.5" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#334155">H</text>
        </g>
      )}

      {/* Nguyên tử trung tâm */}
      <circle cx={cx} cy={cy} r="21" fill="#1B263B" />
      <text x={cx} y={cy + 5} textAnchor="middle" fontSize="14" fontWeight="900" fill="#FFFFFF">
        {centerSym}
      </text>
      {isAmmonium && (
        <g transform={`translate(${cx + 18}, ${cy - 16})`}>
          <circle r="9.5" fill="#E84A27" />
          <text y="3.5" textAnchor="middle" fontSize="10" fontWeight="900" fill="#FFFFFF">⁺</text>
        </g>
      )}

      <text x={cx} y="216" textAnchor="middle" fontSize="12.5" fontWeight="900" fill={angleColor}>
        Góc liên kết: {angleText}
      </text>
    </g>
  );
}
