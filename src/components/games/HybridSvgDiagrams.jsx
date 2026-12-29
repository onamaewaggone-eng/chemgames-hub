import React from 'react';
import { SCIENTIFIC_ORBITAL_PALETTE } from '../../data/chem3dCatalog';
import {
  ATOM_PALETTE,
  CHEM_INK,
  STANDARD_BOND_ANGLES_DEG,
  computeBentCoords2D,
} from '../../config/chemVisualPalette';
import { AtomBall, useSvgUid } from '../shared/ChemSvgPrimitives';
import { MAU_E } from '../../data/kho/hoatHoaLienKet';

/**
 * Định nghĩa bộ gradient 3D Studio Khoa Học Tương Phản Cao dùng chung cho các sơ đồ SVG 2D:
 * - σ & AO lai hóa (sp, sp², sp³): Cyan–Teal (#CFFAFE → #06B6D4 → #0284C7)
 * - AO p thuần & Mây π₁ (trên/dưới): Hồng San Hô / Magenta (#FFE4E6 → #F43F5E → #E11D48)
 * - AO p⊥ & Mây π₂ (trước/sau): Vàng Hổ Phách / Amber (#FEF3C7 → #F59E0B → #D97706)
 * - Cặp e tự do (Lone pair): Vàng Chanh phát sáng (#FFFFFF → #FACC15 → #CA8A04)
 */
export function ScientificSvgDefs({ prefix = 'hyb' }) {
  const { sigma, pi1, pi2, lonePair } = SCIENTIFIC_ORBITAL_PALETTE;
  return (
    <defs>
      <radialGradient id={`${prefix}-sigma-lobe`} cx="68%" cy="42%" r="68%">
        <stop offset="0%" stopColor={sigma.core} />
        <stop offset="48%" stopColor={sigma.start} />
        <stop offset="100%" stopColor={sigma.end} />
      </radialGradient>
      <radialGradient id={`${prefix}-pi1-lobe`} cx="55%" cy="38%" r="68%">
        <stop offset="0%" stopColor={pi1.core} />
        <stop offset="45%" stopColor={pi1.start} />
        <stop offset="100%" stopColor={pi1.end} />
      </radialGradient>
      <radialGradient id={`${prefix}-pi2-lobe`} cx="55%" cy="38%" r="68%">
        <stop offset="0%" stopColor={pi2.core} />
        <stop offset="45%" stopColor={pi2.start} />
        <stop offset="100%" stopColor={pi2.end} />
      </radialGradient>
      <radialGradient id={`${prefix}-lp-lobe`} cx="62%" cy="40%" r="68%">
        <stop offset="0%" stopColor={lonePair.core} />
        <stop offset="45%" stopColor={lonePair.start} />
        <stop offset="100%" stopColor={lonePair.end} />
      </radialGradient>
      <radialGradient id={`${prefix}-atom-c`} cx="35%" cy="32%" r="68%">
        <stop offset="0%" stopColor="#64748B" />
        <stop offset="45%" stopColor="#1E293B" />
        <stop offset="100%" stopColor="#0F172A" />
      </radialGradient>
      <radialGradient id={`${prefix}-atom-h`} cx="35%" cy="32%" r="68%">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="55%" stopColor="#F8FAFC" />
        <stop offset="100%" stopColor="#CBD5E1" />
      </radialGradient>
      <radialGradient id={`${prefix}-atom-n`} cx="35%" cy="32%" r="68%">
        <stop offset="0%" stopColor="#93C5FD" />
        <stop offset="48%" stopColor="#2563EB" />
        <stop offset="100%" stopColor="#1E3A8A" />
      </radialGradient>
      <radialGradient id={`${prefix}-atom-o`} cx="35%" cy="32%" r="68%">
        <stop offset="0%" stopColor="#FCA5A5" />
        <stop offset="48%" stopColor="#EF4444" />
        <stop offset="100%" stopColor="#991B1B" />
      </radialGradient>
    </defs>
  );
}

function AtomSphere2D({ cx, cy, r = 12, sym = 'C', opacity = 1, fontSize = null }) {
  const fSize = fontSize || Math.max(12, Math.round(r * 0.78));
  const el = ATOM_PALETTE[sym] ? sym : 'C';
  return (
    <g opacity={opacity}>
      <AtomBall x={cx} y={cy} r={r} element={el} label={sym} fontSize={fSize} />
    </g>
  );
}

/**
 * Một orbital lai hóa hình giọt nước bất đối xứng chuẩn bản chất (Cyan–Teal #06B6D4 → #0284C7):
 * - 1 thùy chính phình dài hướng theo góc deg (không viền nét đứt rối mắt)
 * - 1 thùy đuôi nhỏ phía sau hạt nhân
 */
function TeardropHybridLobe({
  deg = 0,
  scale = 1,
  opacity = 0.62,
  strokeWidth = 1.8,
  prefix = 'hyb',
}) {
  return (
    <g transform={`rotate(${deg}) scale(${scale})`}>
      <path
        d="M 0,0 C -5,-6 -16,-7 -16,0 C -16,7 -5,6 0,0 Z"
        fill={`url(#${prefix}-sigma-lobe)`}
        fillOpacity={opacity * 0.55}
        stroke="#0284C7"
        strokeOpacity={opacity * 0.75}
        strokeWidth={1.2}
      />
      <path
        d="M 0,0 C 14,-7 42,-22 62,-13 C 74,-7 74,7 62,13 C 42,22 14,7 0,0 Z"
        fill={`url(#${prefix}-sigma-lobe)`}
        fillOpacity={opacity}
        stroke="#0284C7"
        strokeOpacity={Math.min(1, opacity + 0.22)}
        strokeWidth={strokeWidth}
      />
    </g>
  );
}

/**
 * Orbital p thuần khiết (số 8 nổi đối xứng 2 thùy qua hạt nhân):
 * - kind = 'pi1': Hồng San Hô / Magenta (#F43F5E → #E11D48, alpha ~ 0.42)
 * - kind = 'pi2': Vàng Hổ Phách / Amber (#F59E0B → #D97706, alpha ~ 0.42)
 */
function PurePOrbital({
  deg = 90,
  kind = 'pi1',
  frontBack = false,
  scale = 1,
  prefix = 'hyb',
}) {
  const isPi2 = kind === 'pi2';
  const gradId = isPi2 ? `${prefix}-pi2-lobe` : `${prefix}-pi1-lobe`;
  const strokeCol = isPi2 ? '#D97706' : '#E11D48';
  return (
    <g transform={`rotate(${deg}) scale(${scale})`}>
      <path
        d="M 0,0 C 12,-9 40,-18 56,-10 C 65,-5 65,5 56,10 C 40,18 12,9 0,0 Z"
        fill={`url(#${gradId})`}
        fillOpacity={frontBack ? 0.48 : 0.42}
        stroke={strokeCol}
        strokeOpacity="0.82"
        strokeWidth={frontBack ? 2.1 : 1.7}
      />
      <path
        d="M 0,0 C -12,-9 -40,-18 -56,-10 C -65,-5 -65,5 -56,10 C -40,18 -12,9 0,0 Z"
        fill={`url(#${gradId})`}
        fillOpacity={frontBack ? 0.28 : 0.38}
        stroke={strokeCol}
        strokeOpacity={frontBack ? 0.55 : 0.75}
        strokeWidth={1.6}
      />
    </g>
  );
}

/**
 * Thùy Cặp electron tự do (Lone pair) Vàng Chanh phát sáng (#FACC15) kèm 2 chấm electron sáng rõ bên trong.
 */
function LonePairLobe2D({ deg = -90, scale = 1, prefix = 'hyb', dotColor = MAU_E.N }) {
  return (
    <g transform={`rotate(${deg}) scale(${scale})`}>
      <path
        d="M 0,0 C 14,-10 42,-26 60,-15 C 72,-8 72,8 60,15 C 42,26 14,10 0,0 Z"
        fill={`url(#${prefix}-lp-lobe)`}
        fillOpacity="0.78"
        stroke="#CA8A04"
        strokeWidth="1.9"
      />
      <circle cx="44" cy="-5.2" r="3.6" fill={dotColor} stroke="#FFFFFF" strokeWidth="1.2" />
      <circle cx="44" cy="5.2" r="3.6" fill={dotColor} stroke="#FFFFFF" strokeWidth="1.2" />
    </g>
  );
}

/**
 * Tab 1 (Máy xay AO): Vẽ nội dung SVG bộ AO lai hóa Cyan–Teal + các AO p thuần còn dư trên cùng tâm.
 */
export function HybridAtomicSvgContent({ sCount, pCount }) {
  const prefix = 'hyb-atomic';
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
      <ScientificSvgDefs prefix={prefix} />
      <line x1="22" y1="102" x2="258" y2="102" stroke="#E2E8F0" strokeWidth="1.2" />
      <line x1="140" y1="16" x2="140" y2="188" stroke="#E2E8F0" strokeWidth="1.2" />

      {pCount === 1 && (
        <g transform="translate(140, 102)">
          {/* 2 AO p thuần vuông góc: π₁ đứng dọc (Hồng San Hô) & π₂ trước–sau (Vàng Hổ Phách) */}
          <PurePOrbital deg={-55} kind="pi2" frontBack={true} scale={0.95} prefix={prefix} />
          <PurePOrbital deg={-90} kind="pi1" frontBack={false} scale={1.02} prefix={prefix} />
          {/* 2 AO lai hóa sp thẳng hàng 180° (Cyan–Teal) */}
          <TeardropHybridLobe deg={180} scale={1.05} opacity={0.68} prefix={prefix} />
          <TeardropHybridLobe deg={0} scale={1.05} opacity={0.68} prefix={prefix} />
          {/* Cung góc 180° */}
          <path d="M -38 14 A 40 40 0 0 0 38 14" fill="none" stroke="#0284C7" strokeWidth="2" />
          <rect x="-22" y="34" width="44" height="17" rx="7" fill="#ECFEFF" stroke="#06B6D4" strokeWidth="1.2" />
          <text x="0" y="46" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#0369A1">
            180°
          </text>
          <circle cx="0" cy="0" r="7" fill="#1E293B" stroke="#94A3B8" strokeWidth="1.8" />
          <text x="0" y="-73" textAnchor="middle" fontSize="10" fontWeight="800" fill="#E11D48">
            AO p⊥ #1 (π₁)
          </text>
          <text x="58" y="-56" textAnchor="start" fontSize="9.5" fontWeight="800" fill="#D97706">
            AO p⊥ #2 (π₂)
          </text>
          <text x="-114" y="-22" textAnchor="start" fontSize="9.5" fontWeight="900" fill="#0284C7">
            2 AO sp (σ)
          </text>
        </g>
      )}

      {pCount === 2 && (
        <g transform="translate(140, 106)">
          {/* Mặt phẳng tam giác phẳng sp² 120° */}
          <ellipse cx="0" cy="0" rx="88" ry="30" fill="#ECFEFF" fillOpacity="0.6" stroke="#38BDF8" strokeOpacity="0.45" strokeWidth="1.3" />
          {/* Nhánh hướng ra phía sau (phân lớp bằng độ trong suốt mềm) */}
          <TeardropHybridLobe deg={-148} scale={0.88} opacity={0.34} prefix={prefix} />
          {/* 1 AO p thuần Hồng San Hô vuông góc mặt phẳng */}
          <PurePOrbital deg={-90} kind="pi1" frontBack={false} scale={1.06} prefix={prefix} />
          {/* 2 nhánh sp² phía trước */}
          <TeardropHybridLobe deg={18} scale={1.02} opacity={0.66} prefix={prefix} />
          <TeardropHybridLobe deg={142} scale={0.98} opacity={0.62} prefix={prefix} />
          {/* Cung góc 120° */}
          <path d="M 32 10 A 34 34 0 0 1 -26 21" fill="none" stroke="#0284C7" strokeWidth="2" />
          <rect x="-20" y="29" width="44" height="17" rx="7" fill="#ECFEFF" stroke="#06B6D4" strokeWidth="1.2" />
          <text x="2" y="41" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#0369A1">
            120°
          </text>
          <circle cx="0" cy="0" r="7" fill="#1E293B" stroke="#94A3B8" strokeWidth="1.8" />
          <text x="0" y="-76" textAnchor="middle" fontSize="10" fontWeight="800" fill="#E11D48">
            1 AO p⊥ dư (tạo π₁)
          </text>
          <text x="74" y="-12" textAnchor="start" fontSize="9.5" fontWeight="900" fill="#0284C7">
            3 AO sp²
          </text>
        </g>
      )}

      {pCount === 3 && (
        <g transform="translate(140, 106)">
          {/* 4 AO sp³ tứ diện 109,5° phân lớp chiều sâu mượt không dùng viền nét đứt */}
          <TeardropHybridLobe deg={62} scale={0.82} opacity={0.3} strokeWidth={1.3} prefix={prefix} />
          <TeardropHybridLobe deg={-90} scale={1.02} opacity={0.58} prefix={prefix} />
          <TeardropHybridLobe deg={156} scale={1.0} opacity={0.58} prefix={prefix} />
          <TeardropHybridLobe deg={22} scale={1.06} opacity={0.74} strokeWidth={2.3} prefix={prefix} />
          {/* Cung góc 109,5° */}
          <path d="M 0 -30 A 30 30 0 0 1 28 11" fill="none" stroke="#0284C7" strokeWidth="2" />
          <rect x="28" y="-34" width="48" height="17" rx="7" fill="#ECFEFF" stroke="#06B6D4" strokeWidth="1.2" />
          <text x="52" y="-22" textAnchor="middle" fontSize="10" fontWeight="900" fill="#0369A1">
            109,5°
          </text>
          <circle cx="0" cy="0" r="7.2" fill="#1E293B" stroke="#94A3B8" strokeWidth="1.8" />
          <text x="68" y="44" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#0284C7">
            4 AO sp³ (σ)
          </text>
          <text x="50" y="72" textAnchor="middle" fontSize="9" fontWeight="700" fill="#0369A1">
            (tứ diện đều 3D)
          </text>
        </g>
      )}
    </g>
  );
}

/**
 * Tab 2 (Máy xay AO): Ghép bộ AO lai hóa Cyan–Teal + mây π₁ (Hồng San Hô) / π₂ (Vàng Hổ Phách) / Lone pair (#FACC15) vào phân tử.
 */
export function MoleculeHybridOverlapSvgContent({ molKey = 'CH4', formula = 'CH₄', pCount = 3 }) {
  const prefix = 'hyb-mol';
  const key = molKey || (pCount === 1 ? 'C2H2' : pCount === 2 ? 'C2H4' : 'CH4');

  if (key === 'C2H2' || key === 'HCN') {
    const rightAtom = key === 'HCN' ? 'N' : 'C';
    return (
      <g data-testid="blender-molecular-svg-content">
        <ScientificSvgDefs prefix={prefix} />
        <line x1="20" y1="102" x2="260" y2="102" stroke="#CBD5E1" strokeWidth="1.2" />

        {/* Mây liên kết π₁ (trên–dưới: Hồng San Hô #F43F5E → #E11D48, alpha 0.42) */}
        <path
          d="M 96 66 C 102 38, 178 38, 184 66 C 178 78, 152 70, 140 72 C 128 70, 102 78, 96 66 Z"
          fill={`url(#${prefix}-pi1-lobe)`}
          fillOpacity="0.42"
          stroke="#FB7185"
          strokeWidth="1.5"
        />
        <path
          d="M 96 138 C 102 166, 178 166, 184 138 C 178 126, 152 134, 140 132 C 128 134, 102 126, 96 138 Z"
          fill={`url(#${prefix}-pi1-lobe)`}
          fillOpacity="0.42"
          stroke="#FB7185"
          strokeWidth="1.5"
        />

        {/* Mây liên kết π₂ vuông góc (trước–sau: Vàng Hổ Phách #F59E0B → #D97706, alpha 0.42) */}
        <path
          d="M 94 74 C 118 60, 152 60, 170 74 C 152 82, 118 82, 94 74 Z"
          fill={`url(#${prefix}-pi2-lobe)`}
          fillOpacity="0.28"
          stroke="#FBBF24"
          strokeWidth="1.4"
        />
        <path
          d="M 110 130 C 130 144, 166 144, 188 130 C 166 122, 130 122, 110 130 Z"
          fill={`url(#${prefix}-pi2-lobe)`}
          fillOpacity="0.44"
          stroke="#D97706"
          strokeWidth="1.7"
        />

        {/* Khung AO sp (Cyan–Teal) & AO p⊥ trên 2 tâm */}
        <g transform="translate(105, 102)">
          <PurePOrbital deg={-90} kind="pi1" scale={0.72} prefix={prefix} />
          <PurePOrbital deg={-52} kind="pi2" frontBack={true} scale={0.62} prefix={prefix} />
          <TeardropHybridLobe deg={0} scale={0.62} opacity={0.66} prefix={prefix} />
          <TeardropHybridLobe deg={180} scale={0.62} opacity={0.66} prefix={prefix} />
        </g>
        <g transform="translate(175, 102)">
          <PurePOrbital deg={-90} kind="pi1" scale={0.72} prefix={prefix} />
          <PurePOrbital deg={-52} kind="pi2" frontBack={true} scale={0.62} prefix={prefix} />
          <TeardropHybridLobe deg={180} scale={0.62} opacity={0.66} prefix={prefix} />
          {key === 'C2H2' ? (
            <TeardropHybridLobe deg={0} scale={0.62} opacity={0.66} prefix={prefix} />
          ) : (
            <LonePairLobe2D deg={0} scale={0.62} prefix={prefix} dotColor={MAU_E[rightAtom] || MAU_E.N} />
          )}
        </g>

        <AtomSphere2D cx={48} cy={102} r={13} sym="H" prefix={prefix} />
        {key === 'C2H2' && <AtomSphere2D cx={232} cy={102} r={13} sym="H" prefix={prefix} />}
        <AtomSphere2D cx={105} cy={102} r={10.5} sym="C" prefix={prefix} />
        <AtomSphere2D cx={175} cy={102} r={10.5} sym={rightAtom} prefix={prefix} />

        <text x="140" y="24" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#1B263B">
          {formula}: Khung σ (xanh lá) • Mây π₁ (xanh dương) ⊥ Mây π₂ (cam)
        </text>
      </g>
    );
  }

  if (key === 'CO2' || key === 'BeCl2') {
    const endSym = key === 'CO2' ? 'O' : 'Cl';
    const centerSym = key === 'CO2' ? 'C' : 'Be';
    return (
      <g data-testid="blender-molecular-svg-content">
        <ScientificSvgDefs prefix={prefix} />
        <line x1="20" y1="106" x2="260" y2="106" stroke="#CBD5E1" strokeWidth="1.2" />
        {key === 'CO2' && (
          <>
            <path
              d="M 66 72 C 74 46, 138 46, 146 72 C 138 82, 114 76, 106 78 C 98 76, 74 82, 66 72 Z"
              fill={`url(#${prefix}-pi1-lobe)`}
              fillOpacity="0.42"
              stroke="#FB7185"
              strokeWidth="1.4"
            />
            <path
              d="M 66 140 C 74 166, 138 166, 146 140 C 138 130, 114 136, 106 134 C 98 136, 74 130, 66 140 Z"
              fill={`url(#${prefix}-pi1-lobe)`}
              fillOpacity="0.42"
              stroke="#FB7185"
              strokeWidth="1.4"
            />
            <path
              d="M 140 76 C 162 62, 194 62, 214 76 C 194 84, 162 84, 140 76 Z"
              fill={`url(#${prefix}-pi2-lobe)`}
              fillOpacity="0.42"
              stroke="#D97706"
              strokeWidth="1.6"
            />
            <path
              d="M 134 136 C 156 150, 188 150, 208 136 C 188 128, 156 128, 134 136 Z"
              fill={`url(#${prefix}-pi2-lobe)`}
              fillOpacity="0.28"
              stroke="#FBBF24"
              strokeWidth="1.4"
            />
            <g transform="translate(140, 106)">
              <PurePOrbital deg={-90} kind="pi1" scale={0.68} prefix={prefix} />
              <PurePOrbital deg={-52} kind="pi2" frontBack={true} scale={0.62} prefix={prefix} />
            </g>
          </>
        )}
        <g transform="translate(140, 106)">
          <TeardropHybridLobe deg={180} scale={0.78} opacity={0.66} prefix={prefix} />
          <TeardropHybridLobe deg={0} scale={0.78} opacity={0.66} prefix={prefix} />
        </g>
        <AtomSphere2D cx={64} cy={106} r={14} sym={endSym} prefix={prefix} />
        <AtomSphere2D cx={216} cy={106} r={14} sym={endSym} prefix={prefix} />
        <AtomSphere2D cx={140} cy={106} r={11} sym={centerSym} prefix={prefix} />
        <text x="140" y="24" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#1B263B">
          {formula}: 2 AO sp thẳng hàng 180°{key === 'CO2' ? ' + π₁ (xanh dương) ⊥ π₂ (cam)' : ' (2 liên kết σ)'}
        </text>
      </g>
    );
  }

  if (key === 'C2H4' || key === 'HCHO' || key === 'BF3') {
    if (key === 'BF3') {
      return (
        <g data-testid="blender-molecular-svg-content">
          <ScientificSvgDefs prefix={prefix} />
          <g transform="translate(140, 108)">
            <ellipse cx="0" cy="0" rx="74" ry="74" fill="#ECFEFF" fillOpacity="0.35" stroke="#38BDF8" strokeOpacity="0.3" strokeWidth="1.1" />
            {[270, 30, 150].map((deg) => (
              <g key={deg}>
                <TeardropHybridLobe deg={deg} scale={0.78} opacity={0.64} prefix={prefix} />
                <AtomSphere2D
                  cx={Math.cos((deg * Math.PI) / 180) * 66}
                  cy={Math.sin((deg * Math.PI) / 180) * 66}
                  r={12.5}
                  sym="F"
                  prefix={prefix}
                />
              </g>
            ))}
            <AtomSphere2D cx={0} cy={0} r={10.5} sym="B" prefix={prefix} />
          </g>
          <text x="140" y="22" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#0B7A55">
            BF₃: 3 AO sp² (xanh lá) tạo 3 liên kết σ đồng phẳng 120°
          </text>
        </g>
      );
    }

    const rightSym = key === 'HCHO' ? 'O' : 'C';
    return (
      <g data-testid="blender-molecular-svg-content">
        <ScientificSvgDefs prefix={prefix} />
        {/* Mây liên kết π₁ trên và dưới (Hồng San Hô #F43F5E → #E11D48, alpha 0.42) */}
        <path
          d="M 94 62 C 102 32, 178 32, 186 62 C 178 74, 152 66, 140 68 C 128 66, 102 74, 94 62 Z"
          fill={`url(#${prefix}-pi1-lobe)`}
          fillOpacity="0.42"
          stroke="#FB7185"
          strokeWidth="1.5"
        />
        <path
          d="M 94 146 C 102 176, 178 176, 186 146 C 178 134, 152 142, 140 140 C 128 142, 102 134, 94 146 Z"
          fill={`url(#${prefix}-pi1-lobe)`}
          fillOpacity="0.42"
          stroke="#FB7185"
          strokeWidth="1.5"
        />

        <g transform="translate(102, 104)">
          <PurePOrbital deg={-82} kind="pi1" scale={0.75} prefix={prefix} />
          <TeardropHybridLobe deg={0} scale={0.62} opacity={0.66} prefix={prefix} />
          <TeardropHybridLobe deg={-135} scale={0.62} opacity={0.6} prefix={prefix} />
          <TeardropHybridLobe deg={135} scale={0.62} opacity={0.6} prefix={prefix} />
        </g>
        <g transform="translate(178, 104)">
          <PurePOrbital deg={-98} kind="pi1" scale={0.75} prefix={prefix} />
          <TeardropHybridLobe deg={180} scale={0.62} opacity={0.66} prefix={prefix} />
          {key === 'C2H4' && (
            <>
              <TeardropHybridLobe deg={-45} scale={0.62} opacity={0.6} prefix={prefix} />
              <TeardropHybridLobe deg={45} scale={0.62} opacity={0.6} prefix={prefix} />
            </>
          )}
        </g>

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
          <AtomSphere2D key={idx} cx={hx} cy={hy} r={11.5} sym="H" prefix={prefix} />
        ))}

        <AtomSphere2D cx={102} cy={104} r={10.5} sym="C" prefix={prefix} />
        <AtomSphere2D cx={178} cy={104} r={10.5} sym={rightSym} prefix={prefix} />

        <text x="140" y="22" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#1B263B">
          {formula}: Khung σ sp² 120° (xanh lá) • Mây π₁ (xanh dương)
        </text>
      </g>
    );
  }

  // Nhóm sp³: CH₄, NH₃, H₂O (CH₃OH)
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
      <ScientificSvgDefs prefix={prefix} />
      <g transform="translate(140, 108)">
        {/* Các AO sp³ chứa cặp electron tự do (#FACC15 với 2 chấm sáng) */}
        {lpDirs.map((deg) => (
          <LonePairLobe2D
            key={`lp_${deg}`}
            deg={deg}
            scale={1}
            prefix={prefix}
            dotColor={key === 'H2O' ? MAU_E.O : MAU_E.N}
          />
        ))}

        {/* Các AO sp³ xen phủ với AO 1s của H tạo khung liên kết σ */}
        {hDirs.map((deg, idx) => {
          const isBack = key === 'CH4' && idx === 3;
          const rad = (deg * Math.PI) / 180;
          const dist = isBack ? 56 : 68;
          const hx = Math.cos(rad) * dist;
          const hy = Math.sin(rad) * dist;
          return (
            <g key={`bd_${deg}`}>
              <TeardropHybridLobe
                deg={deg}
                scale={isBack ? 0.72 : 0.86}
                opacity={isBack ? 0.34 : 0.64}
                prefix={prefix}
              />
              <AtomSphere2D
                cx={hx}
                cy={hy}
                r={isBack ? 10.5 : 12.5}
                sym="H"
                prefix={prefix}
                opacity={isBack ? 0.72 : 1}
              />
            </g>
          );
        })}

        <AtomSphere2D cx={0} cy={0} r={11.5} sym={centerSym} prefix={prefix} />
      </g>
      <text x="140" y="22" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#0369A1">
        {formula}: 4 AO sp³ ({hDirs.length} lk σ{lpDirs.length > 0 ? ` + ${lpDirs.length} cặp e tự do (vàng)` : ', 109,5°'})
      </text>
    </g>
  );
}

/**
 * SVG Máy va chạm Orbital:
 * - Đồng bộ bảng màu Studio Khoa Học: σ (Cyan–Teal #06B6D4 → #0284C7), π₁ (Hồng San Hô #F43F5E → #E11D48), π₂ (Vàng Hổ Phách #F59E0B → #D97706)
 * - Loại bỏ viền nét đứt rối mắt trên các thùy orbital, dùng phân lớp độ trong suốt 3D mượt mà
 */
export function CollisionOrbitalSvgContent({
  item,
  colAO1,
  colAO2,
  colBond,
  collided,
  rotated90 = false,
  tripleLayer = 'all',
  isNarrow = false,
}) {
  const uid = useSvgUid('hybcol');
  const prefix = `hyb-col-${uid}`;
  const isTriple = item.bondOrderType === 'triple';
  const showTriple25D = isTriple && (collided || colBond === 'pi' || tripleLayer !== 'all');
  const cxOffset = isNarrow ? -100 : 0;
  const labelSize = isNarrow ? '14' : '12.5';

  if (showTriple25D) {
    const showSigma = tripleLayer === 'all' || tripleLayer === 'sigma';
    const showPi1 = tripleLayer === 'all' || tripleLayer === 'pi1';
    const showPi2 = tripleLayer === 'all' || tripleLayer === 'pi2';
    const isAcetylene = item.formula === 'C₂H₂';

    return (
      <g data-testid="triple-bond-25d-svg" transform={`translate(${cxOffset}, 0)`} fontFamily='"Inter Variable", Inter, system-ui, sans-serif'>
        <ScientificSvgDefs prefix={prefix} />
        <defs>
          <radialGradient id={`${uid}-sig-left`} cx="0.5" cy="0.5" r="0.55">
            <stop offset="0" stopColor="#BBD3FF" />
            <stop offset="1" stopColor="#3B78E7" />
          </radialGradient>
          <radialGradient id={`${uid}-sig-right`} cx="0.5" cy="0.5" r="0.55">
            <stop offset="0" stopColor="#FFD9BF" />
            <stop offset="1" stopColor="#E8743B" />
          </radialGradient>
          <clipPath id={`${uid}-triple-sig-clip`}>
            <ellipse cx="242" cy="112" rx="40" ry="17" />
          </clipPath>
        </defs>
        <line x1={isNarrow ? 112 : 30} y1="112" x2={isNarrow ? 428 : 510} y2="112" stroke="#CBD5E1" strokeWidth="1.5" />
        <text
          x={isNarrow ? 434 : 506}
          y={isAcetylene ? 92 : isNarrow ? 128 : 102}
          textAnchor="end"
          fontSize={isNarrow ? '12.5' : labelSize}
          fontWeight="700"
          fill="#475569"
        >
          trục liên kết
        </text>
        <line x1="205" y1="22" x2="205" y2="200" stroke="#E2E8F0" strokeWidth="1.1" />
        <line x1="160" y1="152" x2="250" y2="72" stroke="#E2E8F0" strokeWidth="1.1" />

        {isAcetylene && showSigma && (
          <g opacity="0.95">
            <line x1="142" y1="112" x2="205" y2="112" stroke="#0B8F63" strokeWidth="4" strokeLinecap="round" />
            <line x1="335" y1="112" x2="398" y2="112" stroke="#0B8F63" strokeWidth="4" strokeLinecap="round" />
            <AtomSphere2D cx={136} cy={112} r={13.5} sym="H" prefix={prefix} />
            <AtomSphere2D cx={404} cy={112} r={13.5} sym="H" prefix={prefix} />
          </g>
        )}

        {/* LỚP 3 (phía sau): Mây liên kết π₂ (cam) */}
        {showPi2 && (
          <g data-testid="triple-layer-pi2">
            <path
              d="M 218 86 C 242 62, 336 62, 366 84 C 350 96, 304 88, 270 90 C 246 89, 226 95, 218 86 Z"
              fill={`url(#${prefix}-pi2-lobe)`}
              fillOpacity="0.32"
              stroke="#B4481A"
              strokeWidth="1.5"
            />
            <g transform="translate(205, 112) rotate(-34)">
              <ellipse cx="34" cy="0" rx="32" ry="13" fill={`url(#${prefix}-pi2-lobe)`} fillOpacity="0.32" stroke="#B4481A" strokeOpacity="0.55" strokeWidth="1.5" />
            </g>
            <g transform="translate(335, 112) rotate(-38)">
              <ellipse cx="34" cy="0" rx="32" ry="13" fill={`url(#${prefix}-pi2-lobe)`} fillOpacity="0.32" stroke="#B4481A" strokeOpacity="0.55" strokeWidth="1.5" />
            </g>
          </g>
        )}

        {/* LỚP 1: Khung liên kết σ — xen phủ thật bằng clipPath (trái xanh dương, phải cam, vùng giao xanh lá đậm) */}
        {showSigma && (
          <g data-testid="triple-layer-sigma">
            <ellipse cx="242" cy="112" rx="40" ry="17" fill={`url(#${uid}-sig-left)`} fillOpacity="0.72" stroke="#1D4ED8" strokeWidth="1.8" />
            <ellipse cx="298" cy="112" rx="40" ry="17" fill={`url(#${uid}-sig-right)`} fillOpacity="0.72" stroke="#B4481A" strokeWidth="1.8" />
            <g clipPath={`url(#${uid}-triple-sig-clip)`} data-overlap-intersection="triple-sigma">
              <ellipse cx="298" cy="112" rx="40" ry="17" fill="#0B8F63" fillOpacity="0.92" />
            </g>
            <text x="270" y="116" textAnchor="middle" fontSize={labelSize} fontWeight="800" fill="#FFFFFF">
              σ
            </text>
          </g>
        )}

        {/* LỚP 2: Mây liên kết π₁ (xanh dương) */}
        {showPi1 && (
          <g data-testid="triple-layer-pi1">
            <path
              d="M 196 66 C 210 30, 330 30, 344 66 C 330 78, 294 68, 270 70 C 246 68, 210 78, 196 66 Z"
              fill={`url(#${prefix}-pi1-lobe)`}
              fillOpacity="0.46"
              stroke="#1D4ED8"
              strokeWidth="1.8"
            />
            <path
              d="M 196 158 C 210 194, 330 194, 344 158 C 330 146, 294 156, 270 154 C 246 156, 210 146, 196 158 Z"
              fill={`url(#${prefix}-pi1-lobe)`}
              fillOpacity="0.46"
              stroke="#1D4ED8"
              strokeWidth="1.8"
            />
            <g transform="translate(205, 112) rotate(10)">
              <ellipse cx="0" cy="-38" rx="17" ry="34" fill={`url(#${prefix}-pi1-lobe)`} fillOpacity="0.44" stroke="#1D4ED8" strokeWidth="1.8" />
              <ellipse cx="0" cy="38" rx="17" ry="34" fill={`url(#${prefix}-pi1-lobe)`} fillOpacity="0.34" stroke="#1D4ED8" strokeWidth="1.7" />
            </g>
            <g transform="translate(335, 112) rotate(-10)">
              <ellipse cx="0" cy="-38" rx="17" ry="34" fill={`url(#${prefix}-pi1-lobe)`} fillOpacity="0.44" stroke="#1D4ED8" strokeWidth="1.8" />
              <ellipse cx="0" cy="38" rx="17" ry="34" fill={`url(#${prefix}-pi1-lobe)`} fillOpacity="0.34" stroke="#1D4ED8" strokeWidth="1.7" />
            </g>
            <text x="270" y="26" textAnchor="middle" fontSize={labelSize} fontWeight="800" fill="#1D4ED8">
              Mây π₁ (trên – dưới)
            </text>
          </g>
        )}

        {/* LỚP 3 (phía trước): Mây liên kết π₂ (cam) */}
        {showPi2 && (
          <g>
            <path
              d="M 176 142 C 204 168, 286 168, 322 140 C 306 128, 266 138, 240 136 C 212 138, 188 130, 176 142 Z"
              fill={`url(#${prefix}-pi2-lobe)`}
              fillOpacity="0.46"
              stroke="#B4481A"
              strokeWidth="1.9"
            />
            <g transform="translate(205, 112) rotate(148)">
              <ellipse cx="34" cy="0" rx="32" ry="13.5" fill={`url(#${prefix}-pi2-lobe)`} fillOpacity="0.46" stroke="#B4481A" strokeWidth="2.1" />
            </g>
            <g transform="translate(335, 112) rotate(140)">
              <ellipse cx="34" cy="0" rx="32" ry="13.5" fill={`url(#${prefix}-pi2-lobe)`} fillOpacity="0.46" stroke="#B4481A" strokeWidth="2.1" />
            </g>
            <text x="270" y="206" textAnchor="middle" fontSize={labelSize} fontWeight="800" fill="#B4481A">
              Mây π₂ (trước – sau)
            </text>
          </g>
        )}

        <AtomSphere2D cx={205} cy={112} r={14} sym={item.atom1.sym} prefix={prefix} />
        <AtomSphere2D cx={335} cy={112} r={14} sym={item.atom2.sym} prefix={prefix} />
      </g>
    );
  }

  const isPiMode = colBond === 'pi';
  // Hiện sẵn đám mây AO mặc định (như đám mây 1s của H) ngay từ lúc chưa bấm chọn để HS nhìn rõ sự xen phủ
  const defaultAO1 = /p/i.test(String(item?.atom1?.subshell || item?.atom1?.config || '')) ? 'p' : 's';
  const defaultAO2 = /p/i.test(String(item?.atom2?.subshell || item?.atom2?.config || '')) ? 'p' : 's';
  const shownAO1 = colAO1 || defaultAO1;
  const shownAO2 = colAO2 || defaultAO2;
  const ao1Selected = Boolean(colAO1);
  const ao2Selected = Boolean(colAO2);

  // Tọa độ tâm hai nguyên tử khi xen phủ thật:
  // - s–s (r = 38): khoảng cách 2 tâm = 46 (~1,2 × bán kính) để 2 đám mây lồng sâu vào nhau
  // - s–p / p–s: khoảng cách 74 để hình cầu s và thùy p lồng vào nhau rõ rệt
  // - p–p trục: khoảng cách 92 để hai thùy p lồng vào nhau ở giữa
  let xLeft;
  let xRight;
  if (collided) {
    if (isPiMode) {
      xLeft = 228;
      xRight = 312;
    } else if (shownAO1 === 's' && shownAO2 === 's') {
      xLeft = 247;
      xRight = 293;
    } else if (shownAO1 === 's' && shownAO2 === 'p') {
      xLeft = 226;
      xRight = 300;
    } else if (shownAO1 === 'p' && shownAO2 === 's') {
      xLeft = 240;
      xRight = 314;
    } else {
      xLeft = 224;
      xRight = 316;
    }
  } else if (isNarrow) {
    xLeft = isPiMode ? 186 : 182;
    xRight = isPiMode ? 330 : 358;
  } else {
    xLeft = 150;
    xRight = 390;
  }

  // Hình học đám mây cho chế độ xen phủ trục (s–s, s–p, p–p) để vẽ màu đồng bộ tab Lý thuyết & cắt giao thật bằng clipPath
  const leftSigmaShapes =
    shownAO1 === 's'
      ? [{ cx: xLeft, cy: 108, rx: 38, ry: 38 }]
      : [
          { cx: xLeft - 25, cy: 108, rx: 23, ry: 14 },
          { cx: xLeft + 31, cy: 108, rx: 31, ry: 19 },
        ];
  const rightSigmaShapes =
    shownAO2 === 's'
      ? [{ cx: xRight, cy: 108, rx: 38, ry: 38 }]
      : [
          { cx: xRight - 31, cy: 108, rx: 31, ry: 19 },
          { cx: xRight + 25, cy: 108, rx: 23, ry: 14 },
        ];

  // Nhãn cấu hình đi theo từng nguyên tử khi hai nguyên tử tiến lại gần, đồng thời giữ khoảng hở tối thiểu >= 24px để không chồng chữ
  const estHalf1 = Math.max(30, String(item?.atom1?.config || '').length * (isNarrow ? 4.8 : 4.4));
  const estHalf2 = Math.max(30, String(item?.atom2?.config || '').length * (isNarrow ? 4.8 : 4.4));
  const minCfgGap = 24;
  const midX = (xLeft + xRight) / 2;
  let cfgX1 = Math.min(xLeft, midX - minCfgGap / 2 - estHalf1);
  let cfgX2 = Math.max(xRight, midX + minCfgGap / 2 + estHalf2);
  const minBoundX = (isNarrow ? 106 : 12) + estHalf1;
  const maxBoundX = (isNarrow ? 434 : 528) - estHalf2;
  cfgX1 = Math.max(minBoundX, cfgX1);
  cfgX2 = Math.min(maxBoundX, cfgX2);

  const hasPiCloud = isPiMode;

  return (
    <g data-testid="collision-svg-content" transform={`translate(${cxOffset}, 0)`} fontFamily='"Inter Variable", Inter, system-ui, sans-serif'>
      <ScientificSvgDefs prefix={prefix} />
      <defs>
        <radialGradient id={`${uid}-left-cloud`} cx="0.5" cy="0.5" r="0.55">
          <stop offset="0" stopColor="#BBD3FF" />
          <stop offset="1" stopColor="#3B78E7" />
        </radialGradient>
        <radialGradient id={`${uid}-right-cloud`} cx="0.5" cy="0.5" r="0.55">
          <stop offset="0" stopColor="#FFD9BF" />
          <stop offset="1" stopColor="#E8743B" />
        </radialGradient>
        <clipPath id={`${uid}-sigma-overlap-clip`}>
          {leftSigmaShapes.map((e, i) => (
            <ellipse key={i} cx={e.cx} cy={e.cy} rx={e.rx} ry={e.ry} />
          ))}
        </clipPath>
      </defs>

      <line x1={isNarrow ? 112 : 35} y1="108" x2={isNarrow ? 430 : 505} y2="108" stroke="#CBD5E1" strokeWidth="1.8" strokeDasharray="5 4" />
      {hasPiCloud ? (
        <text
          x={isNarrow ? 432 : 505}
          y="98"
          textAnchor="end"
          fontSize={isNarrow ? '13' : '12.5'}
          fontWeight="700"
          fill="#475569"
        >
          trục liên kết
        </text>
      ) : (
        <text x="270" y="166" textAnchor="middle" fontSize={labelSize} fontWeight="700" fill="#475569">
          trục liên kết
        </text>
      )}

      {/* Khung liên kết σ mờ (xanh lá) khi đang xét liên kết π */}
      {isPiMode && (
        <g opacity="0.26" data-testid="faded-sigma-core">
          <ellipse cx={xLeft + 26} cy="108" rx="34" ry="16" fill="#0B8F63" stroke="#0B7A55" strokeWidth="2" />
          <ellipse cx={xRight - 26} cy="108" rx="34" ry="16" fill="#0B8F63" stroke="#0B7A55" strokeWidth="2" />
          <ellipse cx="270" cy="108" rx="22" ry="14" fill="#CDF3E2" />
        </g>
      )}
      {isPiMode && (
        <text x="270" y="212" textAnchor="middle" fontSize={labelSize} fontWeight="700" fill="#0B7A55">
          {isNarrow ? 'khung nền: liên kết σ' : 'khung nền: liên kết σ (xanh lá đã chiếm trục liên nhân)'}
        </text>
      )}

      {/* Mây xen phủ bên π₁ (xanh dương — giữ nguyên bảng màu hiện tại cho liên kết π) */}
      {collided && isPiMode && shownAO1 === 'p' && shownAO2 === 'p' && (
        <g data-testid="pi-side-overlap-bands">
          {!rotated90 ? (
            <>
              <path
                d={`M ${xLeft - 14} 68 C ${xLeft + 2} 32, ${xRight - 2} 32, ${xRight + 14} 68 C ${xRight + 2} 79, ${xLeft + 48} 67, 270 69 C ${xRight - 48} 67, ${xLeft - 2} 79, ${xLeft - 14} 68 Z`}
                fill={`url(#${prefix}-pi1-lobe)`}
                fillOpacity="0.46"
                stroke="#1D4ED8"
                strokeWidth="2"
              />
              <path
                d={`M ${xLeft - 14} 148 C ${xLeft + 2} 184, ${xRight - 2} 184, ${xRight + 14} 148 C ${xRight + 2} 137, ${xLeft + 48} 149, 270 147 C ${xRight - 48} 149, ${xLeft - 2} 137, ${xLeft - 14} 148 Z`}
                fill={`url(#${prefix}-pi1-lobe)`}
                fillOpacity="0.46"
                stroke="#1D4ED8"
                strokeWidth="2"
              />
              <text x="270" y="24" textAnchor="middle" fontSize={labelSize} fontWeight="800" fill="#1D4ED8">
                {isNarrow ? 'Xen phủ bên π₁ (xanh dương)' : 'Mây electron xen phủ bên π₁ (xanh dương)'}
              </text>
            </>
          ) : (
            <>
              <line x1={xLeft + 14} y1="54" x2={xRight - 14} y2="74" stroke="#B91C1C" strokeWidth="2" opacity="0.65" />
              <line x1={xLeft + 14} y1="162" x2={xRight - 14} y2="142" stroke="#B91C1C" strokeWidth="2" opacity="0.65" />
              <text x="270" y="24" textAnchor="middle" fontSize={labelSize} fontWeight="800" fill="#B91C1C">
                {isNarrow ? '× Đứt liên kết π khi xoay 90°' : '× Đứt xen phủ bên π do 2 AO 2p⊥ lệch góc 90°.'}
              </text>
            </>
          )}
        </g>
      )}

      {/* CHẾ ĐỘ XEN PHỦ TRỤC σ (s–s, s–p, p–p): mây trái xanh dương, mây phải cam, vùng giao cắt thật bằng clipPath màu xanh lá đậm */}
      {!isPiMode && (
        <g data-testid="sigma-overlap-clouds">
          <g
            fill={`url(#${uid}-left-cloud)`}
            fillOpacity={ao1Selected || collided ? '0.72' : '0.38'}
            stroke="#1D4ED8"
            strokeWidth={ao1Selected || collided ? '1.8' : '1.5'}
            strokeDasharray={ao1Selected || collided ? undefined : '5 3'}
          >
            {leftSigmaShapes.map((e, i) => (
              <ellipse key={`l_${i}`} cx={e.cx} cy={e.cy} rx={e.rx} ry={e.ry} />
            ))}
          </g>
          <g
            fill={`url(#${uid}-right-cloud)`}
            fillOpacity={ao2Selected || collided ? '0.72' : '0.38'}
            stroke="#B4481A"
            strokeWidth={ao2Selected || collided ? '1.8' : '1.5'}
            strokeDasharray={ao2Selected || collided ? undefined : '5 3'}
          >
            {rightSigmaShapes.map((e, i) => (
              <ellipse key={`r_${i}`} cx={e.cx} cy={e.cy} rx={e.rx} ry={e.ry} />
            ))}
          </g>
          {collided && (
            <g
              clipPath={`url(#${uid}-sigma-overlap-clip)`}
              fill="#0B8F63"
              fillOpacity="0.92"
              data-testid="sigma-overlap-intersection"
            >
              {rightSigmaShapes.map((e, i) => (
                <ellipse key={`ov_${i}`} cx={e.cx} cy={e.cy} rx={e.rx} ry={e.ry} />
              ))}
            </g>
          )}
        </g>
      )}

      {/* CHẾ ĐỘ LIÊN KẾT π: AO 2p⊥ đứng của hai nguyên tử */}
      {isPiMode && (
        <>
          <g transform={`translate(${xLeft}, 108)`}>
            {shownAO1 === 's' && (
              <circle cx="0" cy="0" r="38" fill={`url(#${uid}-left-cloud)`} fillOpacity="0.55" stroke="#1D4ED8" strokeWidth="1.8" />
            )}
            {shownAO1 === 'p' && (
              <g transform={collided && !rotated90 ? 'rotate(11)' : undefined}>
                <ellipse cx="0" cy="-36" rx="18" ry="34" fill={`url(#${prefix}-pi1-lobe)`} fillOpacity="0.44" stroke="#1D4ED8" strokeWidth="2" />
                <ellipse cx="0" cy="36" rx="18" ry="34" fill={`url(#${prefix}-pi1-lobe)`} fillOpacity="0.34" stroke="#1D4ED8" strokeWidth="1.9" />
              </g>
            )}
          </g>
          <g transform={`translate(${xRight}, 108)`}>
            {shownAO2 === 's' && (
              <circle cx="0" cy="0" r="38" fill={`url(#${uid}-right-cloud)`} fillOpacity="0.55" stroke="#B4481A" strokeWidth="1.8" />
            )}
            {shownAO2 === 'p' && !rotated90 && (
              <g transform={collided ? 'rotate(-11)' : undefined}>
                <ellipse cx="0" cy="-36" rx="18" ry="34" fill={`url(#${prefix}-pi1-lobe)`} fillOpacity="0.44" stroke="#1D4ED8" strokeWidth="2" />
                <ellipse cx="0" cy="36" rx="18" ry="34" fill={`url(#${prefix}-pi1-lobe)`} fillOpacity="0.34" stroke="#1D4ED8" strokeWidth="1.9" />
              </g>
            )}
            {shownAO2 === 'p' && rotated90 && (
              <g transform="rotate(-55)">
                <ellipse cx="28" cy="0" rx="28" ry="13" fill={`url(#${prefix}-pi2-lobe)`} fillOpacity="0.48" stroke="#B4481A" strokeWidth="2.1" />
                <ellipse cx="-28" cy="0" rx="28" ry="13" fill={`url(#${prefix}-pi2-lobe)`} fillOpacity="0.28" stroke="#B4481A" strokeWidth="1.7" />
              </g>
            )}
          </g>
        </>
      )}

      {/* Cung xoay 90° minh họa quanh trục */}
      {rotated90 && (
        <g transform={`translate(${xRight}, 108)`}>
          <path
            d="M 38 -22 A 24 24 0 1 1 38 22"
            fill="none"
            stroke={isPiMode ? '#B91C1C' : '#0B7A55'}
            strokeWidth="2.2"
          />
        </g>
      )}

      {/* Hạt nhân & ký hiệu nguyên tố vẽ sau cùng để luôn rõ nét trên đám mây */}
      <AtomSphere2D cx={xLeft} cy={108} r={14} sym={item.atom1.sym} prefix={prefix} />
      <AtomSphere2D cx={xRight} cy={108} r={14} sym={item.atom2.sym} prefix={prefix} />

      {collided && !isPiMode && colAO1 && colAO2 && (
        <text x="270" y="34" textAnchor="middle" fontSize={labelSize} fontWeight="800" fill="#0B7A55">
          {rotated90
            ? (isNarrow ? 'Xoay 90°: xen phủ σ giữ nguyên.' : 'Xoay 90° quanh trục: vùng xen phủ trục σ giữ nguyên.')
            : 'Vùng xen phủ trục σ (xanh lá)'}
        </text>
      )}

      {!isPiMode && (
        <>
          <text x={cfgX1} y="198" textAnchor="middle" fontSize={labelSize} fontWeight="700" fill="#475569">
            {item.atom1.config}
          </text>
          <text x={cfgX2} y="198" textAnchor="middle" fontSize={labelSize} fontWeight="700" fill="#475569">
            {item.atom2.config}
          </text>
        </>
      )}
    </g>
  );
}

/**
 * SVG VSEPR & Góc liên kết:
 * - Chống lộ đáp án tuyệt đối trước khi kiểm tra (chỉ hiện cầu–que trung tính & "?°").
 * - Khi revealed = true: đồng bộ chuẩn màu σ (#06B6D4), π₁ (#F43F5E), π₂ (#F59E0B), Lone pair (#FACC15 + 2 chấm sáng).
 */
export function VseprMoleculeSvgContent({
  vseprKey = 'CH4',
  angle = '109,5°',
  revealed = false,
}) {
  const prefix = `vsepr-${vseprKey.toLowerCase().replace('+', 'plus')}`;
  const angleText = revealed ? angle : '?°';
  const angleColor = revealed ? '#0284C7' : '#64748B';
  const sigmaBondStroke = revealed ? '#06B6D4' : '#1E293B';

  if (vseprKey === 'CO2') {
    return (
      <g data-testid="vsepr-svg-co2">
        <ScientificSvgDefs prefix={prefix} />
        {revealed && (
          <g data-testid="vsepr-orbital-overlay">
            <path d="M 78 72 Q 124 58 170 72 L 170 84 Q 124 72 78 84 Z" fill={`url(#${prefix}-pi1-lobe)`} fillOpacity="0.42" stroke="#FB7185" strokeWidth="1.5" />
            <path d="M 78 158 Q 124 172 170 158 L 170 146 Q 124 158 78 146 Z" fill={`url(#${prefix}-pi1-lobe)`} fillOpacity="0.42" stroke="#FB7185" strokeWidth="1.5" />
            <path d="M 170 86 Q 216 70 262 86 L 256 96 Q 214 82 170 96 Z" fill={`url(#${prefix}-pi2-lobe)`} fillOpacity="0.42" stroke="#D97706" strokeWidth="1.6" />
            <path d="M 170 144 Q 216 160 262 144 L 256 134 Q 214 148 170 134 Z" fill={`url(#${prefix}-pi2-lobe)`} fillOpacity="0.28" stroke="#FBBF24" strokeWidth="1.4" />
            <text x="122" y="50" textAnchor="middle" fontSize="10" fontWeight="800" fill="#E11D48">π₁ (đứng)</text>
            <text x="222" y="64" textAnchor="middle" fontSize="10" fontWeight="800" fill="#D97706">π₂ (vuông góc ⊥)</text>
          </g>
        )}

        <path d="M 134 115 A 36 36 0 0 1 206 115" fill="none" stroke={angleColor} strokeWidth="2" />
        <text x="170" y="72" textAnchor="middle" fontSize="12" fontWeight="900" fill={angleColor}>
          {angleText}
        </text>

        <line x1="78" y1="110.5" x2="170" y2="110.5" stroke={sigmaBondStroke} strokeWidth="3.4" />
        <line x1="78" y1="119.5" x2="170" y2="119.5" stroke={revealed ? '#F43F5E' : '#1E293B'} strokeWidth="3.2" />
        <line x1="170" y1="110.5" x2="262" y2="110.5" stroke={sigmaBondStroke} strokeWidth="3.4" />
        <line x1="170" y1="119.5" x2="262" y2="119.5" stroke={revealed ? '#F59E0B' : '#1E293B'} strokeWidth="3.2" />

        <AtomSphere2D cx={72} cy={115} r={19} sym="O" prefix={prefix} fontSize={13.5} />
        <AtomSphere2D cx={170} cy={115} r={21} sym="C" prefix={prefix} fontSize={14} />
        <AtomSphere2D cx={268} cy={115} r={19} sym="O" prefix={prefix} fontSize={13.5} />

        <text x="170" y="212" textAnchor="middle" fontSize="12.5" fontWeight="900" fill={angleColor}>
          Góc liên kết O–C–O: {angleText}
        </text>
      </g>
    );
  }

  if (vseprKey === 'BeCl2') {
    return (
      <g data-testid="vsepr-svg-becl2">
        <ScientificSvgDefs prefix={prefix} />
        <path d="M 132 115 A 38 38 0 0 1 208 115" fill="none" stroke={angleColor} strokeWidth="2" />
        <text x="170" y="68" textAnchor="middle" fontSize="12.5" fontWeight="900" fill={angleColor}>
          {angleText}
        </text>
        <line x1="72" y1="115" x2="268" y2="115" stroke={sigmaBondStroke} strokeWidth="4" />
        <AtomSphere2D cx={68} cy={115} r={20} sym="Cl" prefix={prefix} fontSize={13} />
        <AtomSphere2D cx={170} cy={115} r={21} sym="Be" prefix={prefix} fontSize={13} />
        <AtomSphere2D cx={272} cy={115} r={20} sym="Cl" prefix={prefix} fontSize={13} />
        <text x="170" y="212" textAnchor="middle" fontSize="12.5" fontWeight="900" fill={angleColor}>
          Góc liên kết Cl–Be–Cl: {angleText}
        </text>
      </g>
    );
  }

  if (vseprKey === 'C2H2') {
    return (
      <g data-testid="vsepr-svg-c2h2">
        <ScientificSvgDefs prefix={prefix} />
        {revealed && (
          <g data-testid="vsepr-orbital-overlay">
            <path d="M 128 72 Q 170 56 212 72 L 212 84 Q 170 70 128 84 Z" fill={`url(#${prefix}-pi1-lobe)`} fillOpacity="0.42" stroke="#FB7185" strokeWidth="1.5" />
            <path d="M 128 158 Q 170 174 212 158 L 212 146 Q 170 160 128 146 Z" fill={`url(#${prefix}-pi1-lobe)`} fillOpacity="0.42" stroke="#FB7185" strokeWidth="1.5" />
            <path d="M 124 88 Q 170 74 216 88 L 210 96 Q 170 84 130 96 Z" fill={`url(#${prefix}-pi2-lobe)`} fillOpacity="0.42" stroke="#D97706" strokeWidth="1.5" />
          </g>
        )}
        <path d="M 96 115 A 32 32 0 0 1 160 115" fill="none" stroke={angleColor} strokeWidth="2" />
        <text x="128" y="64" textAnchor="middle" fontSize="12" fontWeight="900" fill={angleColor}>
          {angleText}
        </text>

        <line x1="52" y1="115" x2="128" y2="115" stroke={sigmaBondStroke} strokeWidth="3.5" />
        <line x1="212" y1="115" x2="288" y2="115" stroke={sigmaBondStroke} strokeWidth="3.5" />
        <line x1="128" y1="115" x2="212" y2="115" stroke={sigmaBondStroke} strokeWidth="3.2" />
        <line x1="128" y1="108" x2="212" y2="108" stroke={revealed ? '#F43F5E' : '#1E293B'} strokeWidth="2.8" />
        <line x1="128" y1="122" x2="212" y2="122" stroke={revealed ? '#F59E0B' : '#1E293B'} strokeWidth="2.8" />

        <AtomSphere2D cx={46} cy={115} r={15} sym="H" prefix={prefix} fontSize={12} />
        <AtomSphere2D cx={128} cy={115} r={18} sym="C" prefix={prefix} fontSize={13} />
        <AtomSphere2D cx={212} cy={115} r={18} sym="C" prefix={prefix} fontSize={13} />
        <AtomSphere2D cx={294} cy={115} r={15} sym="H" prefix={prefix} fontSize={12} />

        <text x="170" y="212" textAnchor="middle" fontSize="12.5" fontWeight="900" fill={angleColor}>
          Góc liên kết H–C–C: {angleText}
        </text>
      </g>
    );
  }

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
        <ScientificSvgDefs prefix={prefix} />
        <path d="M 170 82 A 34 34 0 0 1 199 134" fill="none" stroke={angleColor} strokeWidth="2" />
        <text x="216" y="102" textAnchor="start" fontSize="12" fontWeight="900" fill={angleColor}>
          {angleText}
        </text>
        {fPts.map(([fx, fy], idx) => (
          <g key={idx}>
            <line x1={cx} y1={cy} x2={fx} y2={fy} stroke={sigmaBondStroke} strokeWidth="3.8" />
            <AtomSphere2D cx={fx} cy={fy} r={17} sym="F" prefix={prefix} fontSize={12.5} />
          </g>
        ))}
        <AtomSphere2D cx={cx} cy={cy} r={20} sym="B" prefix={prefix} fontSize={13.5} />
        <text x="170" y="214" textAnchor="middle" fontSize="12.5" fontWeight="900" fill={angleColor}>
          Góc liên kết F–B–F: {angleText}
        </text>
      </g>
    );
  }

  if (vseprKey === 'C2H4' || vseprKey === 'HCHO') {
    const isEthene = vseprKey === 'C2H4';
    return (
      <g data-testid={`vsepr-svg-${vseprKey.toLowerCase()}`}>
        <ScientificSvgDefs prefix={prefix} />
        {revealed && (
          <g data-testid="vsepr-orbital-overlay">
            <path d="M 128 70 Q 170 54 212 70 L 212 82 Q 170 68 128 82 Z" fill={`url(#${prefix}-pi1-lobe)`} fillOpacity="0.42" stroke="#FB7185" strokeWidth="1.5" />
            <path d="M 128 158 Q 170 174 212 158 L 212 146 Q 170 160 128 146 Z" fill={`url(#${prefix}-pi1-lobe)`} fillOpacity="0.42" stroke="#FB7185" strokeWidth="1.5" />
          </g>
        )}

        <path d="M 104 92 A 30 30 0 0 1 158 114" fill="none" stroke={angleColor} strokeWidth="2" />
        <text x="136" y="76" textAnchor="middle" fontSize="11.5" fontWeight="900" fill={angleColor}>
          {angleText}
        </text>

        <line x1="128" y1="114" x2="72" y2="68" stroke={sigmaBondStroke} strokeWidth="3.4" />
        <line x1="128" y1="114" x2="72" y2="160" stroke={sigmaBondStroke} strokeWidth="3.4" />
        {isEthene && (
          <>
            <line x1="212" y1="114" x2="268" y2="68" stroke={sigmaBondStroke} strokeWidth="3.4" />
            <line x1="212" y1="114" x2="268" y2="160" stroke={sigmaBondStroke} strokeWidth="3.4" />
          </>
        )}

        <line x1="128" y1="109.5" x2="212" y2="109.5" stroke={sigmaBondStroke} strokeWidth="3.3" />
        <line x1="128" y1="118.5" x2="212" y2="118.5" stroke={revealed ? '#F43F5E' : '#1E293B'} strokeWidth="3.2" />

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
          <AtomSphere2D key={idx} cx={hx} cy={hy} r={14} sym="H" prefix={prefix} fontSize={11.5} />
        ))}

        <AtomSphere2D cx={128} cy={114} r={19} sym="C" prefix={prefix} fontSize={13.5} />
        <AtomSphere2D cx={212} cy={114} r={19} sym={isEthene ? 'C' : 'O'} prefix={prefix} fontSize={13.5} />

        <text x="170" y="214" textAnchor="middle" fontSize="12.5" fontWeight="900" fill={angleColor}>
          Góc liên kết quanh C: {angleText}
        </text>
      </g>
    );
  }

  if (vseprKey === 'SO2') {
    return (
      <g data-testid="vsepr-svg-so2">
        <ScientificSvgDefs prefix={prefix} />
        {revealed && (
          <g data-testid="lone-pair-repulsion">
            <ellipse cx="170" cy="48" rx="26" ry="34" fill={`url(#${prefix}-lp-lobe)`} fillOpacity="0.82" stroke="#CA8A04" strokeWidth="2" />
            <circle cx="162" cy="40" r="4.2" fill={MAU_E.S} stroke="#FFFFFF" strokeWidth="1.3" />
            <circle cx="178" cy="40" r="4.2" fill={MAU_E.S} stroke="#FFFFFF" strokeWidth="1.3" />
            <path d="M 140 58 Q 112 78 106 108" fill="none" stroke="#CA8A04" strokeWidth="2.2" />
            <polygon points="106,108 101,99 111,100" fill="#CA8A04" />
            <path d="M 200 58 Q 228 78 234 108" fill="none" stroke="#CA8A04" strokeWidth="2.2" />
            <polygon points="234,108 229,100 239,99" fill="#CA8A04" />
          </g>
        )}

        <path d="M 142 126 A 34 34 0 0 0 198 126" fill="none" stroke={angleColor} strokeWidth="2" />
        <text x="170" y="156" textAnchor="middle" fontSize="12" fontWeight="900" fill={angleColor}>
          {angleText}
        </text>

        <line x1="166" y1="98" x2="92" y2="148" stroke={sigmaBondStroke} strokeWidth="3.3" />
        <line x1="172" y1="106" x2="98" y2="156" stroke={revealed ? '#F43F5E' : '#1E293B'} strokeWidth="3" />
        <line x1="170" y1="102" x2="246" y2="152" stroke={sigmaBondStroke} strokeWidth="3.6" />

        <AtomSphere2D cx={88} cy={154} r={18} sym="O" prefix={prefix} fontSize={13} />
        <AtomSphere2D cx={252} cy={154} r={18} sym="O" prefix={prefix} fontSize={13} />
        <AtomSphere2D cx={170} cy={102} r={21} sym="S" prefix={prefix} fontSize={14} />

        <text x="170" y="214" textAnchor="middle" fontSize="12.5" fontWeight="900" fill={angleColor}>
          Góc liên kết O–S–O: {angleText}
        </text>
      </g>
    );
  }

  const isWater = vseprKey === 'H2O';
  const isAmmonia = vseprKey === 'NH3';
  const isAmmonium = vseprKey === 'NH4+';
  const centerSym = isWater ? 'O' : isAmmonia || isAmmonium ? 'N' : 'C';
  const cx = 170;
  const cy = 108;
  // Tính góc H–O–H của H₂O CHÍNH XÁC 104,5° bằng hàm computeBentCoords2D (thay cho tọa độ tay 96° cũ)
  const waterHPts = isWater
    ? computeBentCoords2D(cx, cy, 86, STANDARD_BOND_ANGLES_DEG.H2O, 90)
    : [
        [98, 166],
        [242, 166],
      ];
  const hLeft = waterHPts[0];
  const hRight = waterHPts[1];
  const sigmaColor = revealed ? '#0B8F63' : '#1E293B';

  return (
    <g data-testid={`vsepr-svg-${vseprKey.toLowerCase().replace('+', 'plus')}`}>
      <ScientificSvgDefs prefix={prefix} />
      {revealed && isAmmonia && (
        <g data-testid="lone-pair-repulsion">
          <ellipse cx={cx} cy="46" rx="28" ry="35" fill={`url(#${prefix}-lp-lobe)`} fillOpacity="0.82" stroke="#B98A0C" strokeWidth="2.1" />
          <circle cx={cx - 8} cy="38" r="4.2" fill={MAU_E.N} stroke="#FFFFFF" strokeWidth="1.3" />
          <circle cx={cx + 8} cy="38" r="4.2" fill={MAU_E.N} stroke="#FFFFFF" strokeWidth="1.3" />
          <path d="M 138 54 Q 108 76 102 112" fill="none" stroke="#B98A0C" strokeWidth="2.2" />
          <polygon points="102,112 97,103 107,104" fill="#B98A0C" />
          <path d="M 202 54 Q 232 76 238 112" fill="none" stroke="#B98A0C" strokeWidth="2.2" />
          <polygon points="238,112 233,104 243,103" fill="#B98A0C" />
          <text x={cx} y="16" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#854D0E">
            1 cặp e tự do (vàng) ép góc → 107°
          </text>
        </g>
      )}

      {revealed && isWater && (
        <g data-testid="lone-pair-repulsion">
          <g transform="translate(170, 108) rotate(-36)">
            <ellipse cx="0" cy="-54" rx="23" ry="33" fill={`url(#${prefix}-lp-lobe)`} fillOpacity="0.82" stroke="#B98A0C" strokeWidth="2" />
            <circle cx="-6" cy="-60" r="4" fill={MAU_E.O} stroke="#FFFFFF" strokeWidth="1.2" />
            <circle cx="6" cy="-60" r="4" fill={MAU_E.O} stroke="#FFFFFF" strokeWidth="1.2" />
          </g>
          <g transform="translate(170, 108) rotate(36)">
            <ellipse cx="0" cy="-54" rx="23" ry="33" fill={`url(#${prefix}-lp-lobe)`} fillOpacity="0.82" stroke="#B98A0C" strokeWidth="2" />
            <circle cx="-6" cy="-60" r="4" fill={MAU_E.O} stroke="#FFFFFF" strokeWidth="1.2" />
            <circle cx="6" cy="-60" r="4" fill={MAU_E.O} stroke="#FFFFFF" strokeWidth="1.2" />
          </g>
          <path d="M 118 68 Q 96 96 104 134" fill="none" stroke="#B98A0C" strokeWidth="2.2" />
          <polygon points="104,134 98,126 108,125" fill="#B98A0C" />
          <path d="M 222 68 Q 244 96 236 134" fill="none" stroke="#B98A0C" strokeWidth="2.2" />
          <polygon points="236,134 232,125 242,126" fill="#B98A0C" />
          <text x={cx} y="16" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#854D0E">
            2 cặp e tự do (vàng) ép mạnh → 104,5°
          </text>
        </g>
      )}

      {!isAmmonia && !isWater && (
        <g>
          <line x1={cx} y1={cy} x2={cx} y2="38" stroke={sigmaColor} strokeWidth="3.8" />
          <AtomSphere2D cx={cx} cy={34} r={14.5} sym="H" prefix={prefix} fontSize={12.5} />
        </g>
      )}

      <line
        x1={cx}
        y1={cy}
        x2={hLeft[0]}
        y2={hLeft[1]}
        stroke={sigmaColor}
        strokeWidth="3.8"
        data-vsepr-bond="left"
      />
      <line
        x1={cx}
        y1={cy}
        x2={hRight[0]}
        y2={hRight[1]}
        stroke={sigmaColor}
        strokeWidth="3.8"
        data-vsepr-bond="right"
      />
      {!isWater && (
        <line
          x1={cx}
          y1={cy}
          x2="178"
          y2="180"
          stroke={sigmaColor}
          strokeOpacity="0.62"
          strokeWidth="3.2"
        />
      )}

      <path d="M 142 130 A 34 34 0 0 0 198 130" fill="none" stroke={angleColor} strokeWidth="2" />
      <text x={cx} y={isWater ? 156 : 148} textAnchor="middle" fontSize="12.5" fontWeight="900" fill={angleColor}>
        {angleText}
      </text>

      <AtomSphere2D cx={hLeft[0]} cy={hLeft[1]} r={14.5} sym="H" prefix={prefix} fontSize={12.5} />
      <AtomSphere2D cx={hRight[0]} cy={hRight[1]} r={14.5} sym="H" prefix={prefix} fontSize={12.5} />

      {!isWater && (
        <AtomSphere2D cx={180} cy={184} r={13.5} sym="H" prefix={prefix} fontSize={12} opacity={0.78} />
      )}

      <AtomSphere2D cx={cx} cy={cy} r={21} sym={centerSym} prefix={prefix} fontSize={14} />
      {isAmmonium && (
        <g transform={`translate(${cx + 18}, ${cy - 16})`}>
          <circle r="9.5" fill={CHEM_INK.cam} />
          <text y="3.5" textAnchor="middle" fontSize="11" fontWeight="900" fill="#FFFFFF">⁺</text>
        </g>
      )}

      <text x={cx} y="216" textAnchor="middle" fontSize="13" fontWeight="900" fill={angleColor}>
        Góc liên kết: {angleText}
      </text>
    </g>
  );
}
