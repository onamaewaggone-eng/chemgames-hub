import React from 'react';
import { CHEM_INK } from '../../config/chemVisualPalette';
import { useSvgUid } from './ChemSvgPrimitives';

/**
 * Mô hình nguyên tử phẳng kiểu vòng tròn đồng tâm dùng chung cho:
 * - Lớp 7 Trọng tâm (DrillGame): KHÔNG ghi tên nguyên tố trên hình ở câu hỏi
 * - Lớp 7 Dựng nguyên tử (AtomBuildGame)
 * - Lớp 7 Liên kết (LewisGame chế độ lớp 7)
 *
 * Props:
 * - p: số proton (tâm ghi "+p")
 * - n: số neutron (tùy chọn hiển thị nhãn n nếu showNeutrons=true)
 * - shells: mảng số electron của từng lớp, vd [2, 8, 1]
 * - shellCount: số vòng tối thiểu cần vẽ (dùng trong Dựng nguyên tử khi lớp đang có 0e)
 * - size: chiều rộng/cao tối đa hiển thị (px)
 * - highlightShell: chỉ số lớp đang được chọn (0-based)
 * - transferredIndices: mảng { shell, index } đánh dấu electron vừa nhường/nhận (dùng cho Liên kết)
 * - caption: dòng chú thích tùy chọn dưới hình (không truyền ở câu hỏi trắc nghiệm!)
 * - onShellClick: callback(shellIndex) nếu cho bấm trực tiếp vào lớp vỏ
 */
export default function AtomModel({
  p = 1,
  n = null,
  shells = [1],
  shellCount = null,
  size = 210,
  showNeutrons = false,
  hideCountsInAria = false,
  highlightShell = -1,
  onShellClick = null,
  caption = '',
  chargeBadge = '',
  accentElectronColor = CHEM_INK.e,
  testId = 'atom-model-svg',
  className = '',
}) {
  const uid = useSvgUid('atom');
  const safeShells = Array.isArray(shells) ? shells.map((v) => Math.max(0, Number(v) || 0)) : [];
  const visibleRingCount = Math.max(shellCount || 0, safeShells.length, 1);
  const cx = 120;
  const cy = 120;
  const nucleusR = visibleRingCount >= 4 ? 22 : 24;
  const maxOuterR = 104;
  const ringStep = (maxOuterR - nucleusR - 14) / Math.max(1, visibleRingCount);
  const ringRadii = Array.from({ length: visibleRingCount }, (_, idx) =>
    Math.round((nucleusR + 17 + idx * ringStep) * 10) / 10,
  );
  const viewH = caption ? 264 : 240;

  return (
    <svg
      viewBox={`0 0 240 ${viewH}`}
      style={{ maxWidth: `${size}px` }}
      className={`w-full h-auto block mx-auto select-none ${className}`}
      role="img"
      aria-label={
        hideCountsInAria
          ? 'Mô hình nguyên tử'
          : `Mô hình nguyên tử có điện tích hạt nhân +${p} và ${safeShells.reduce((a, b) => a + b, 0)} electron`
      }
      data-testid={testId}
      data-protons={p}
      data-shells={safeShells.join(',')}
      fontFamily='"Inter Variable", Inter, system-ui, sans-serif'
    >
      <defs>
        <radialGradient id={`${uid}-nuc`} cx="35%" cy="32%" r="72%">
          <stop offset="0%" stopColor="#EF6C57" />
          <stop offset="55%" stopColor="#C93C1B" />
          <stop offset="100%" stopColor="#8F2610" />
        </radialGradient>
      </defs>

      {/* Các vòng tròn đồng tâm biểu diễn lớp vỏ electron */}
      {ringRadii.map((r, sIdx) => {
        const isHi = highlightShell === sIdx;
        return (
          <circle
            key={`ring-${sIdx}`}
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke={isHi ? '#C93C1B' : '#94A3B8'}
            strokeWidth={isHi ? 2.6 : 1.7}
            strokeDasharray={safeShells[sIdx] > 0 ? undefined : '4 4'}
            onClick={onShellClick ? () => onShellClick(sIdx) : undefined}
            className={onShellClick ? 'cursor-pointer' : undefined}
            data-testid={`${testId}-ring-${sIdx}`}
          />
        );
      })}

      {/* Hạt nhân ở tâm ghi "+p" và "n = ..." */}
      <circle
        cx={cx}
        cy={cy}
        r={nucleusR}
        fill={`url(#${uid}-nuc)`}
        stroke="#7F1D1D"
        strokeWidth="1.6"
        data-testid={`${testId}-nucleus`}
      />
      <text
        x={cx}
        y={showNeutrons && n !== null ? cy - 4 : cy + 1}
        dy="0.32em"
        textAnchor="middle"
        fontSize={nucleusR <= 22 ? 13 : 14.5}
        fontWeight="800"
        fill="#FFFFFF"
      >
        +{p}
      </text>
      {showNeutrons && n !== null && (
        <text
          x={cx}
          y={cy + 11.5}
          textAnchor="middle"
          fontSize="9.5"
          fontWeight="700"
          fill="#FEE2E2"
          data-testid={`${testId}-neutrons`}
        >
          n = {n}
        </text>
      )}

      {/* Electron chia đều trên từng vòng tròn (vẽ đủ cả khi nhập nhiều hơn 8e) */}
      {ringRadii.map((r, sIdx) => {
        const count = safeShells[sIdx] || 0;
        if (count <= 0) return null;
        const baseR = visibleRingCount >= 4 ? 5.2 : 5.8;
        const dotR = count > 20 ? 3.2 : count > 12 ? 4.0 : baseR;
        return Array.from({ length: count }, (_, eIdx) => {
          const angle = -Math.PI / 2 + (2 * Math.PI * eIdx) / count;
          const ex = Math.round((cx + r * Math.cos(angle)) * 10) / 10;
          const ey = Math.round((cy + r * Math.sin(angle)) * 10) / 10;
          return (
            <circle
              key={`e-${sIdx}-${eIdx}`}
              cx={ex}
              cy={ey}
              r={dotR}
              fill={accentElectronColor}
              stroke="#FFFFFF"
              strokeWidth={count > 16 ? '1.0' : '1.6'}
              data-testid={`${testId}-electron`}
              data-shell={sIdx}
            />
          );
        });
      })}

      {/* Nhãn điện tích ion ở góc trên phải (nếu dùng trong mô phỏng liên kết ion) */}
      {chargeBadge && (
        <g transform="translate(206, 26)">
          <rect x="-24" y="-13" width="48" height="24" rx="12" fill="#1B263B" />
          <text x="0" y="3.5" textAnchor="middle" fontSize="13" fontWeight="800" fill="#FFFFFF">
            {chargeBadge}
          </text>
        </g>
      )}

      {caption && (
        <text x={cx} y={256} textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#1B263B">
          {caption}
        </text>
      )}
    </svg>
  );
}

/**
 * Ô nguyên tố dạng bảng tuần hoàn dùng cho câu hỏi có hình {"t":"cell","z","k","n","m"}.
 */
export function PeriodicCellVisual({ z, k, n, m, testId = 'periodic-cell-visual' }) {
  const massLabel = String(m ?? '').replace('.', ',');
  return (
    <div
      data-testid={testId}
      className="inline-flex flex-col justify-between w-[132px] h-[140px] rounded-2xl border-2 border-[#1B263B] bg-[#F8FAFC] p-3 shadow-xs select-none"
    >
      <div className="flex items-start justify-between gap-1 text-[13px] font-bold">
        <span className="text-[#C93C1B] tabular-nums">{z}</span>
        <span className="text-[#475569] tabular-nums">{massLabel}</span>
      </div>
      <div className="text-center text-4xl font-extrabold text-[#1B263B] leading-none my-1">
        {k}
      </div>
      <div className="text-center text-[13.5px] font-bold text-[#1B263B] truncate">
        {n}
      </div>
    </div>
  );
}
