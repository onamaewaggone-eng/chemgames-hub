import React, { useState } from 'react';
import { BookOpen, Zap } from '../Icons';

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
      <text x={x1 + 8} y={y - 11} fontSize="12" fontWeight="900" fill="#7C3AED">+</text>
      <text x={x2 - 14} y={y - 11} fontSize="13" fontWeight="900" fill="#0891B2">−</text>
      <rect x={(x1 + x2) / 2 - 58} y={y - 34} width={116} height={20} rx={10} fill="#F5F3FF" stroke="#C4B5FD" strokeWidth="1.2" />
      <text x={(x1 + x2) / 2} y={y - 20.5} textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#5B21B6">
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
      <text y={4} textAnchor="middle" fontSize="10.5" fontWeight="800" fill={color}>
        {text}
      </text>
    </g>
  );
}

function renderAnionInterior(meta) {
  const cx = 502;
  const cy = 118;

  if (meta.radicalType === 'monoatomic') {
    const dotPairs = [
      [cx, cy - 26, 5, 0],
      [cx, cy + 26, 5, 0],
      [cx - 26, cy, 0, 5],
      [cx + 26, cy, 0, 5],
    ];
    return (
      <g>
        <circle cx={cx} cy={cy} r={22} fill="#F0FDFA" stroke="#0D9488" strokeWidth="2" />
        <text x={cx} y={cy + 6.5} textAnchor="middle" fontSize="19" fontWeight="900" fill="#0F766E">
          {meta.anionEl}
        </text>
        {dotPairs.map(([px, py, ox, oy], idx) => (
          <g key={idx}>
            <circle cx={px - ox} cy={py - oy} r={3.2} fill="#0F766E" />
            <circle cx={px + ox} cy={py + oy} r={3.2} fill="#0F766E" />
          </g>
        ))}
        <text x={cx} y={cy + 54} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#64748B">
          Anion đơn nguyên tử (đủ 8e Octet)
        </text>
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
        <text x={leftX} y={cy + 6} textAnchor="middle" fontSize="15.5" fontWeight="900" fill="#DC2626">O⁻</text>
        <circle cx={rightX} cy={cy} r={18} fill="#ECFDF5" stroke="#16A34A" strokeWidth="1.9" />
        <text x={rightX} y={cy + 6} textAnchor="middle" fontSize="15.5" fontWeight="900" fill="#15803D">Cl</text>
        <text x={cx} y={cy + 46} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#64748B">
          Gốc hypochlorite [O⁻–Cl] (Octet)
        </text>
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
        <text x={leftX} y={cy + 6} textAnchor="middle" fontSize="15.5" fontWeight="900" fill="#DC2626">O⁻</text>
        <circle cx={rightX} cy={cy} r={18} fill="#FEF2F2" stroke="#DC2626" strokeWidth="1.9" />
        <text x={rightX} y={cy + 6} textAnchor="middle" fontSize="15.5" fontWeight="900" fill="#DC2626">O⁻</text>
        <text x={cx} y={cy + 46} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#64748B">
          Cầu peroxide [⁻O–O⁻]²⁻ (đủ Octet)
        </text>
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
              markerEnd="url(#nb-arr-dative)"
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
        <text x={cx} y={cy + 5.5} textAnchor="middle" fontSize="15" fontWeight="900" fill="#78350F">{centerSym}</text>

        {[topO, leftO, rightO].map((pt, i) => (
          <g key={i}>
            <circle cx={pt.x} cy={pt.y} r={16} fill="#FEF2F2" stroke="#DC2626" strokeWidth="1.8" />
            <text x={pt.x} y={pt.y + 5.5} textAnchor="middle" fontSize="14.5" fontWeight="900" fill="#DC2626">O</text>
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
      <line x1={cx} y1={cy - 18} x2={topO.x} y2={topO.y + 20} stroke="#2563EB" strokeWidth="2.8" strokeLinecap="round" markerEnd="url(#nb-arr-dative)" />
      <BondTag x={cx + 22} y={(cy + topO.y) / 2 + 2} text="→" tone="blue" />

      {/* Dưới: S→O với SO₄²⁻ hoặc P–O (σ) với PO₄³⁻ */}
      {isSO4 ? (
        <>
          <line x1={cx} y1={cy + 18} x2={botO.x} y2={botO.y - 20} stroke="#2563EB" strokeWidth="2.8" strokeLinecap="round" markerEnd="url(#nb-arr-dative)" />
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
      <text x={cx} y={cy + 5.5} textAnchor="middle" fontSize="15" fontWeight="900" fill="#A16207">{centerSym}</text>

      {[topO, botO, leftO, rightO].map((pt, i) => (
        <g key={i}>
          <circle cx={pt.x} cy={pt.y} r={15.5} fill="#FEF2F2" stroke="#DC2626" strokeWidth="1.8" />
          <text x={pt.x} y={pt.y + 5.2} textAnchor="middle" fontSize="14" fontWeight="900" fill="#DC2626">O</text>
        </g>
      ))}
    </g>
  );
}

export default function LewisNotebookCard({ mol }) {
  const [open, setOpen] = useState(true);
  const meta = mol?.notebookMeta;
  if (!meta) return null;

  return (
    <div
      data-testid="lewis-notebook-card"
      className="bg-amber-50/70 border-2 border-amber-200 rounded-2xl p-4 shadow-xs space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="w-7 h-7 rounded-xl bg-[#1B263B] text-amber-300 flex items-center justify-center shrink-0">
            <BookOpen className="w-4 h-4" />
          </span>
          <div>
            <div className="text-xs sm:text-sm font-black text-[#1B263B] uppercase tracking-wide">
              Tổng kết ghi vở – Bản chất liên kết ({mol.formula})
            </div>
            {meta.summaryNote && (
              <div className="text-xs text-slate-600 font-semibold">{meta.summaryNote}</div>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="px-3 py-1.5 rounded-xl bg-white hover:bg-amber-100 text-[#1B263B] border border-amber-300 text-xs font-extrabold cursor-pointer transition"
        >
          {open ? 'Thu gọn thẻ ghi vở' : 'Mở sơ đồ ghi vở'}
        </button>
      </div>

      {open && (
        <>
          <div className="bg-white rounded-2xl border border-amber-200 p-2 sm:p-3 overflow-x-auto">
            <svg
              data-testid="notebook-summary-svg"
              viewBox="0 0 680 232"
              className="w-full min-w-[520px] max-w-[740px] mx-auto h-auto"
            >
              <defs>
                <marker id="nb-arr-dative" viewBox="0 0 12 12" refX="9" refY="6" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
                  <path d="M 1 1.5 L 11 6 L 1 10.5 L 3.2 6 z" fill="#2563EB" />
                </marker>
              </defs>

              {/* Khối Cation trong ngoặc vuông [M]ⁿ⁺ */}
              {meta.cationCoef > 1 && (
                <text x="42" y="126" textAnchor="middle" fontSize="24" fontWeight="900" fill="#1B263B">
                  {meta.cationCoef}
                </text>
              )}
              <path d="M 80 78 L 68 78 L 68 158 L 80 158" fill="none" stroke="#1B263B" strokeWidth="2.8" strokeLinecap="round" />
              <circle cx="109" cy="118" r={23} fill="#F5F3FF" stroke="#7C3AED" strokeWidth="2.2" />
              <text x="109" y="125" textAnchor="middle" fontSize="19" fontWeight="900" fill="#6D28D9">
                {meta.cationEl}
              </text>
              <path d="M 138 78 L 150 78 L 150 158 L 138 158" fill="none" stroke="#1B263B" strokeWidth="2.8" strokeLinecap="round" />
              <text x="156" y="82" fontSize="16" fontWeight="900" fill="#7C3AED">
                {meta.cationCharge}
              </text>
              <text x="109" y="182" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#6D28D9">
                Cation kim loại
              </text>

              {/* Cầu lực hút tĩnh điện Ion */}
              <SparkBridge x1={182} x2={326} y={118} />

              {/* Khối Anion / Gốc acid trong ngoặc vuông */}
              {meta.anionCoef > 1 && (
                <text x="350" y="126" textAnchor="middle" fontSize="24" fontWeight="900" fill="#1B263B">
                  {meta.anionCoef}
                </text>
              )}
              <path d="M 386 24 L 372 24 L 372 210 L 386 210" fill="none" stroke="#1B263B" strokeWidth="2.8" strokeLinecap="round" />
              {renderAnionInterior(meta)}
              <path d="M 618 24 L 632 24 L 632 210 L 618 210" fill="none" stroke="#1B263B" strokeWidth="2.8" strokeLinecap="round" />
              <text x="638" y="34" fontSize="17" fontWeight="900" fill="#0891B2">
                {meta.anionCharge}
              </text>
            </svg>
          </div>

          <div className="bg-white/90 border border-amber-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-700 leading-relaxed flex items-start gap-2">
            <Zap className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <span>
              <b>Công thức quy ước ghi vở:</b> đơn <b>σ</b> · đôi <b>σ + π</b> · ba <b>σ + 2π</b>. Mũi tên <b>cho→nhận</b> chỉ hiện ở 2D. Trong gốc acid có cộng hưởng (như <b>CO₃²⁻</b>, <b>NO₃⁻</b>, <b>SO₄²⁻</b>), vị trí nối đôi/cho–nhận mang tính quy ước. <b>Liên kết ion:</b> lực hút tĩnh điện giữa cation và anion.
            </span>
          </div>
        </>
      )}
    </div>
  );
}
