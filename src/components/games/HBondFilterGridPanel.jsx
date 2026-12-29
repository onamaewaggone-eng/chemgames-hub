import React, { useState, useMemo, useId } from 'react';
import {
  Check,
  RotateCcw,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Eye,
  X,
  Lightbulb,
} from '../Icons';
import { ELEMENT_META } from '../../data/constants';
import {
  HBOND_FILTER_CARDS,
  HBOND_CLOUD_COMPARE_GROUPS,
} from '../../data/intermolecularArenaData';
import {
  buildSingleMoleculeForHBond,
  computeElectronCloudProfile,
  computeAtomPartialCharges,
  computePolarityBadgeAngle,
  computeLonePairWorldSlots,
} from '../../data/hydrogenBondData';
import { playSound } from '../../utils/helpers';

function BenzeneNeutralCloudSvg() {
  const cx = 210;
  const cy = 158;
  const rC = 70;
  const rH = 136;
  const atomRc = 18;
  const atomRh = 17;
  const cPts = Array.from({ length: 6 }).map((_, i) => {
    const a = (-Math.PI / 2) + (i * Math.PI) / 3;
    return {
      x: cx + Math.cos(a) * rC,
      y: cy + Math.sin(a) * rC,
      hx: cx + Math.cos(a) * rH,
      hy: cy + Math.sin(a) * rH,
    };
  });

  const trimEdge = (x1, y1, r1, x2, y2, r2) => {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const d = Math.hypot(dx, dy) || 1;
    if (d <= r1 + r2 + 2) return null;
    const ux = dx / d;
    const uy = dy / d;
    return { x1: x1 + ux * r1, y1: y1 + uy * r1, x2: x2 - ux * r2, y2: y2 - uy * r2 };
  };

  return (
    <div className="bg-slate-50 rounded-2xl border border-slate-200 p-2.5 flex flex-col items-center gap-2">
      <svg viewBox="0 0 420 316" className="w-full max-h-[275px] h-auto" data-testid="popup-ecloud-benzene-svg">
        <defs>
          <filter id="benz-mep-blur" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="10" />
          </filter>
          <radialGradient id="benz-grey-grad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#64748B" stopOpacity="0.34" />
            <stop offset="62%" stopColor="#94A3B8" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#CBD5E1" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Vỏ mây xám trung hòa liền khối quanh vòng C₆H₆ */}
        <g filter="url(#benz-mep-blur)">
          <circle cx={cx} cy={cy} r={168} fill="url(#benz-grey-grad)" />
          {cPts.map((p, i) => (
            <line key={`bg_${i}`} x1={p.x} y1={p.y} x2={p.hx} y2={p.hy} stroke="#94A3B8" strokeWidth="48" strokeOpacity="0.32" strokeLinecap="round" />
          ))}
        </g>

        {/* Khung liên kết lục giác C–C và C–H cắt gọn đúng mép vòng tròn nguyên tử */}
        {cPts.map((p, i) => {
          const next = cPts[(i + 1) % 6];
          const cc = trimEdge(p.x, p.y, atomRc, next.x, next.y, atomRc);
          const ch = trimEdge(p.x, p.y, atomRc, p.hx, p.hy, atomRh);
          return (
            <g key={`be_${i}`}>
              {cc && <line x1={cc.x1} y1={cc.y1} x2={cc.x2} y2={cc.y2} stroke="#1B263B" strokeWidth="2.6" strokeLinecap="round" />}
              {ch && <line x1={ch.x1} y1={ch.y1} x2={ch.x2} y2={ch.y2} stroke="#475569" strokeWidth="2.2" strokeLinecap="round" />}
            </g>
          );
        })}
        <circle cx={cx} cy={cy} r={42} fill="none" stroke="#1B263B" strokeWidth="1.8" strokeDasharray="5 4" />

        {cPts.map((p, i) => (
          <g key={`bn_${i}`}>
            <circle cx={p.x} cy={p.y} r={atomRc} fill={ELEMENT_META.C.fill} fillOpacity={0.62} stroke={ELEMENT_META.C.hex} strokeWidth="2" />
            <text x={p.x} y={p.y + 5} textAnchor="middle" fontSize="13.5" fontWeight="800" fill={ELEMENT_META.C.hex}>C</text>
            <circle cx={p.hx} cy={p.hy} r={atomRh} fill={ELEMENT_META.H.fill} fillOpacity={0.62} stroke={ELEMENT_META.H.hex} strokeWidth="1.8" />
            <text x={p.hx} y={p.hy + 5} textAnchor="middle" fontSize="13" fontWeight="800" fill={ELEMENT_META.H.hex}>H</text>
          </g>
        ))}
      </svg>

      <div className="inline-flex flex-wrap items-center justify-center gap-1 px-3 py-1 rounded-xl bg-white border border-slate-300 text-xs font-extrabold text-slate-700 text-center max-w-full">
        <span>H(δ⁺) Không có</span>
        <span>·</span>
        <span>Chỉ có C–C &amp; C–H trung hòa</span>
      </div>
    </div>
  );
}

export function MoleculeElectronCloudSvg({ formula }) {
  const uid = useId().replace(/:/g, '');
  const data = useMemo(() => {
    if (formula === 'C₆H₆') return { isBenzene: true };
    const built = buildSingleMoleculeForHBond(formula, 'grid_pop');
    if (!built.ok) return null;
    const nodes = built.nodes;
    const edges = built.edges;
    const profile = computeElectronCloudProfile(nodes, edges);
    const charges = computeAtomPartialCharges(nodes, edges);

    let minX = Math.min(...nodes.map((n) => n.x)) - 92;
    let maxX = Math.max(...nodes.map((n) => n.x)) + 92;
    let minY = Math.min(...nodes.map((n) => n.y)) - 82;
    let visualMaxY = Math.max(...nodes.map((n) => n.y + (n.el === 'H' ? 21 : 22)));

    for (const n of nodes) {
      if ((n.loneE || 0) >= 2) {
        const slots = computeLonePairWorldSlots(n, nodes, edges);
        for (const s of slots) visualMaxY = Math.max(visualMaxY, s.y + 10);
      }
      if (charges[n.id]) {
        const ang = computePolarityBadgeAngle(n, nodes, edges);
        visualMaxY = Math.max(visualMaxY, n.y + Math.sin(ang) * ((n.el === 'H' ? 21 : 22) + 15) + 12);
      }
    }
    const maxY = Math.max(Math.max(...nodes.map((n) => n.y)) + 78, visualMaxY + 26);
    return {
      isBenzene: false,
      nodes,
      edges,
      profile,
      charges,
      viewBox: `${Math.round(minX)} ${Math.round(minY)} ${Math.round(Math.max(320, maxX - minX))} ${Math.round(Math.max(220, maxY - minY))}`,
    };
  }, [formula]);

  if (!data) return null;
  if (data.isBenzene) return <BenzeneNeutralCloudSvg />;

  const { nodes, edges, profile, charges, viewBox } = data;
  const comp = profile.components?.[0];

  return (
    <div className="bg-slate-50 rounded-2xl border border-slate-200 p-2.5 flex flex-col items-center gap-2">
      <svg viewBox={viewBox} className="w-full max-h-[268px] h-auto" data-testid={`popup-ecloud-svg-${formula}`}>
      <defs>
        <filter id={`pop-mep-blur-${uid}`} x="-35%" y="-35%" width="170%" height="170%">
          <feGaussianBlur stdDeviation="8" />
        </filter>
        <radialGradient id={`pop-red-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#DC2626" stopOpacity="0.68" />
          <stop offset="48%" stopColor="#EF4444" stopOpacity="0.38" />
          <stop offset="100%" stopColor="#EF4444" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`pop-blue-strong-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#1D4ED8" stopOpacity="0.72" />
          <stop offset="50%" stopColor="#0284C7" stopOpacity="0.42" />
          <stop offset="100%" stopColor="#3B82F6" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`pop-blue-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#2563EB" stopOpacity="0.58" />
          <stop offset="52%" stopColor="#0284C7" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#60A5FA" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`pop-blue-soft-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#0EA5E9" stopOpacity="0.34" />
          <stop offset="55%" stopColor="#38BDF8" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#BAE6FD" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`pop-grey-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#64748B" stopOpacity="0.4" />
          <stop offset="58%" stopColor="#94A3B8" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#CBD5E1" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`pop-diffuse-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#EF4444" stopOpacity="0.24" />
          <stop offset="60%" stopColor="#FCA5A5" stopOpacity="0.11" />
          <stop offset="100%" stopColor="#F87171" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Lớp mây MEP liền khối */}
      <g filter={`url(#pop-mep-blur-${uid})`}>
        {edges.map((e) => {
          const a = nodes.find((n) => n.id === e.from);
          const b = nodes.find((n) => n.id === e.to);
          if (!a || !b) return null;
          const ca = profile.atomClouds[a.id];
          const cb = profile.atomClouds[b.id];
          const bothNeutral = ca?.role === 'neutral' && cb?.role === 'neutral';
          return (
            <line
              key={`pe_${e.id}`}
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              stroke={bothNeutral ? '#94A3B8' : '#6366F1'}
              strokeWidth={bothNeutral ? 58 : 48}
              strokeOpacity={bothNeutral ? 0.34 : 0.22}
              strokeLinecap="round"
            />
          );
        })}
        {nodes.map((node) => {
          const info = profile.atomClouds[node.id];
          if (!info) return null;
          const baseR = 44 * info.radiusScale;
          const fill =
            info.role === 'rich_period2'
              ? `url(#pop-red-${uid})`
              : info.role === 'poor_strong'
              ? `url(#pop-blue-strong-${uid})`
              : info.role === 'poor'
              ? info.strength < 0.6
                ? `url(#pop-blue-soft-${uid})`
                : `url(#pop-blue-${uid})`
              : info.role === 'diffuse_period3'
              ? `url(#pop-diffuse-${uid})`
              : `url(#pop-grey-${uid})`;
          return (
            <circle
              key={`pc_${node.id}`}
              cx={node.x}
              cy={node.y}
              r={baseR}
              fill={fill}
              opacity={info.role === 'diffuse_period3' ? 0.92 : Math.max(0.65, 0.45 + info.strength * 0.55)}
            />
          );
        })}
      </g>

      {/* Đường viền nét đứt mờ cùng màu cho đám mây phân cực & chu kì 3 loãng (bỏ qua vùng C–H trung hòa) */}
      {nodes.map((node) => {
        const info = profile.atomClouds[node.id];
        if (!info || info.role === 'neutral') return null;

        if (info.role === 'diffuse_period3') {
          const ringR = Math.round(44 * info.radiusScale * 0.88 * 10) / 10;
          return (
            <circle
              key={`pr_${node.id}`}
              data-cloud-ring="diffuse_period3"
              cx={node.x}
              cy={node.y}
              r={ringR}
              fill="none"
              stroke="#EF4444"
              strokeWidth="1.15"
              strokeDasharray="3.5 3"
              strokeOpacity="0.36"
            />
          );
        }

        if (info.role === 'rich_period2') {
          const ringR =
            Math.round((27 + info.strength * 13) * (info.radiusScale / 1.15) * 10) / 10;
          return (
            <circle
              key={`pr_${node.id}`}
              data-cloud-ring="rich_period2"
              cx={node.x}
              cy={node.y}
              r={ringR}
              fill="none"
              stroke="#DC2626"
              strokeWidth="1.25"
              strokeDasharray="3.5 3"
              strokeOpacity={(0.42 + info.strength * 0.16).toFixed(2)}
            />
          );
        }

        if (info.role === 'poor_strong' || info.role === 'poor') {
          const ringR =
            Math.round((24.5 + info.strength * 15.5) * (info.radiusScale / 1.05) * 10) / 10;
          const strokeColor =
            info.role === 'poor_strong'
              ? '#1D4ED8'
              : info.strength < 0.6
              ? '#0284C7'
              : '#2563EB';
          return (
            <circle
              key={`pr_${node.id}`}
              data-cloud-ring="poor_h"
              cx={node.x}
              cy={node.y}
              r={ringR}
              fill="none"
              stroke={strokeColor}
              strokeWidth="1.25"
              strokeDasharray="3.5 3"
              strokeOpacity={(0.44 + info.strength * 0.16).toFixed(2)}
            />
          );
        }

        return null;
      })}

      {/* Nét nối cộng hóa trị: rút gọn 2 đầu đúng bán kính vòng tròn nguyên tử để không xuyên vào lòng chữ */}
      {edges.map((e) => {
        const a = nodes.find((n) => n.id === e.from);
        const b = nodes.find((n) => n.id === e.to);
        if (!a || !b) return null;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const len = Math.hypot(dx, dy) || 1;
        const rA = a.el === 'H' ? 21 : 22;
        const rB = b.el === 'H' ? 21 : 22;
        if (len <= rA + rB + 2) return null;
        const ux = dx / len;
        const uy = dy / len;
        const sx = a.x + ux * rA;
        const sy = a.y + uy * rA;
        const ex = b.x - ux * rB;
        const ey = b.y - uy * rB;
        const nx = -uy;
        const ny = ux;
        if (e.type === 'double') {
          return (
            <g key={`el_${e.id}`}>
              <line x1={sx + nx * 3.5} y1={sy + ny * 3.5} x2={ex + nx * 3.5} y2={ey + ny * 3.5} stroke="#1B263B" strokeWidth="2.4" strokeLinecap="round" />
              <line x1={sx - nx * 3.5} y1={sy - ny * 3.5} x2={ex - nx * 3.5} y2={ey - ny * 3.5} stroke="#1B263B" strokeWidth="2.4" strokeLinecap="round" />
            </g>
          );
        }
        return <line key={`el_${e.id}`} x1={sx} y1={sy} x2={ex} y2={ey} stroke="#1B263B" strokeWidth="2.6" strokeLinecap="round" />;
      })}

      {/* Nguyên tử (nền soft glass) + Cặp e riêng + Nhãn δ⁺/δ⁻ */}
      {nodes.map((node) => {
        const m = ELEMENT_META[node.el] || { hex: '#334155', fill: '#F1F5F9' };
        const atomR = node.el === 'H' ? 21 : 22;
        const slots = computeLonePairWorldSlots(node, nodes, edges);
        const pCharge = charges[node.id];
        const bAng = pCharge ? computePolarityBadgeAngle(node, nodes, edges) : 0;
        const bx = node.x + Math.cos(bAng) * (atomR + 15);
        const by = node.y + Math.sin(bAng) * (atomR + 15);

        return (
          <g key={`pn_${node.id}`}>
            {slots.map((slot, si) => {
              const px = -Math.sin(slot.angle) * 4.2;
              const py = Math.cos(slot.angle) * 4.2;
              return (
                <g key={si}>
                  <circle cx={slot.x + px} cy={slot.y + py} r={3.4} fill={m.hex} stroke="#FFFFFF" strokeWidth={1} />
                  <circle cx={slot.x - px} cy={slot.y - py} r={3.4} fill={m.hex} stroke="#FFFFFF" strokeWidth={1} />
                </g>
              );
            })}
            <circle cx={node.x} cy={node.y} r={atomR} fill={m.fill} fillOpacity={0.54} stroke={m.hex} strokeWidth={2.2} />
            <text x={node.x} y={node.y + 5.5} textAnchor="middle" fontSize="15" fontWeight="800" fill={m.hex}>
              {node.el}
            </text>
            {pCharge && (
              <g transform={`translate(${bx.toFixed(1)}, ${by.toFixed(1)})`}>
                <rect
                  x={-11.5}
                  y={-8.5}
                  width={23}
                  height={16.5}
                  rx={8}
                  fill={pCharge === 'δ⁺' ? '#DBEAFE' : '#FFE4E6'}
                  stroke={pCharge === 'δ⁺' ? '#2563EB' : '#E11D48'}
                  strokeWidth={1.2}
                />
                <text y={3.2} textAnchor="middle" fontSize="9.5" fontWeight="900" fill={pCharge === 'δ⁺' ? '#1D4ED8' : '#BE123C'}>
                  {pCharge}
                </text>
              </g>
            )}
          </g>
        );
      })}

      </svg>

      {comp && (
        <div
          data-testid="popup-ecloud-verdict"
          className="inline-flex flex-wrap items-center justify-center gap-1 px-3 py-1 rounded-xl bg-white border border-slate-300 text-xs font-extrabold text-[#1B263B] text-center max-w-full"
        >
          <span>{comp.verdictTitle}</span>
          {comp.verdictSub && (
            <>
              <span className="text-slate-400">·</span>
              <span className="font-semibold text-slate-600">{comp.verdictSub}</span>
            </>
          )}
        </div>
      )}
    </div>
  );
}

/**
 * Component con: Lưới sàng lọc 11 chất "Chất nào tự tạo được liên kết hydrogen?"
 * Chọn nhầm chất bẫy sẽ bật popup giải thích trực quan bằng hình SVG Đám mây Electron.
 */
export default function HBondFilterGridPanel({
  soundEnabled = true,
  teacherMode = false,
  onAwardPoints,
}) {
  const [pickedIds, setPickedIds] = useState([]);
  const [checkedState, setCheckedState] = useState(null); // { ok, msg }
  const [trapModalCard, setTrapModalCard] = useState(null);
  const [compareFormulas, setCompareFormulas] = useState([]);
  const [compareModalOpen, setCompareModalOpen] = useState(false);
  const [activeCompareGroupId, setActiveCompareGroupId] = useState(null);

  const toggleCompareFormula = (formula) => {
    setActiveCompareGroupId(null);
    setCompareFormulas((prev) => {
      if (prev.includes(formula)) return prev.filter((x) => x !== formula);
      if (prev.length >= 4) return [...prev.slice(1), formula];
      return [...prev, formula];
    });
    playSound('click', soundEnabled);
  };

  const openPresetCompare = (grp) => {
    setCompareFormulas(grp.formulas);
    setActiveCompareGroupId(grp.id);
    setCompareModalOpen(true);
    playSound('snap', soundEnabled);
  };

  const validCountTotal = HBOND_FILTER_CARDS.filter((c) => c.canForm).length;

  const toggleCard = (card) => {
    const alreadyPicked = pickedIds.includes(card.id);
    const next = alreadyPicked
      ? pickedIds.filter((x) => x !== card.id)
      : [...pickedIds, card.id];
    setPickedIds(next);
    setCheckedState(null);

    if (!alreadyPicked && !card.canForm) {
      // Chọn nhầm chất bẫy -> bật popup đám mây e giải thích trực quan ngay lập tức
      playSound('wrong', soundEnabled);
      setTrapModalCard(card);
    } else {
      playSound('click', soundEnabled);
    }
  };

  const handleCheck = () => {
    const pickedCards = HBOND_FILTER_CARDS.filter((c) => pickedIds.includes(c.id));
    const wrongTrap = pickedCards.find((c) => !c.canForm);
    if (wrongTrap) {
      playSound('wrong', soundEnabled);
      setTrapModalCard(wrongTrap);
      setCheckedState({
        ok: false,
        msg: `Chú ý: ${wrongTrap.formula} KHÔNG tự tạo được liên kết hydrogen. Xem popup đám mây e rồi bỏ chọn chất bẫy này nhé.`,
      });
      return;
    }

    const pickedRightCount = pickedCards.filter((c) => c.canForm).length;
    if (pickedRightCount === validCountTotal) {
      playSound('correct', soundEnabled);
      setCheckedState({
        ok: true,
        msg: `Đúng. Bạn đã sàng lọc đúng đủ cả ${validCountTotal}/${validCountTotal} chất tự tạo được liên kết hydrogen (NH₃, HF, CH₃OH, H₂O, CH₃COOH) và loại sạch 6 chất bẫy.`,
      });
      onAwardPoints?.(
        { id: 'inter_hbond_filter_11', title: 'Sàng lọc 11 chất tự tạo LK Hydrogen' },
        25,
      );
    } else {
      playSound('wrong', soundEnabled);
      setCheckedState({
        ok: false,
        msg: `Mới chọn đúng ${pickedRightCount}/${validCountTotal} chất – vẫn còn chất có H gắn trực tiếp F, O hoặc N chưa được chọn.`,
      });
    }
  };

  const handleTeacherSolve = () => {
    if (!teacherMode) return;
    setPickedIds(HBOND_FILTER_CARDS.filter((c) => c.canForm).map((c) => c.id));
    setTrapModalCard(null);
    setCheckedState({
      ok: true,
      msg: 'Đáp án mẫu (GV): Đúng 5 chất (NH₃, HF, CH₃OH, H₂O, CH₃COOH). Bấm nút "Soi mây e" trên các chất bẫy (CH₃F, CH₃OCH₃, H₂S, PH₃, CH₄, C₆H₆) để chiếu giải thích.',
    });
    playSound('snap', soundEnabled);
  };

  const handleReset = () => {
    setPickedIds([]);
    setCheckedState(null);
    setTrapModalCard(null);
    playSound('click', soundEnabled);
  };

  return (
    <div className="space-y-4 w-full min-w-0 box-border" data-testid="inter-hbond-filter-panel">
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-xs space-y-3.5 w-full min-w-0 box-border overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <h3 className="text-base sm:text-lg font-black text-[#1B263B]">
              Sàng lọc 11 chất: Những chất nào TỰ tạo được liên kết hydrogen?
            </h3>
            <p className="text-xs text-slate-600 mt-0.5">
              Chọn tất cả chất có <b>H linh động (δ⁺) gắn trực tiếp F, O hoặc N</b>. Bấm nhầm chất bẫy sẽ bật popup Đám mây Electron giải thích bản chất.
            </p>
          </div>
          <span className="px-3 py-1 rounded-full bg-[#1B263B] text-white text-xs font-extrabold shrink-0">
            Đã chọn: {pickedIds.length} / 11
          </span>
        </div>

        {/* Thanh So sánh Đám mây Electron (chọn 2–4 chất hoặc 4 bộ giảng nhanh) */}
        <div
          data-testid="hbond-multi-compare-bar"
          className="rounded-2xl bg-[#F4F6F9] border border-slate-200 p-3 space-y-2"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-extrabold text-[#1B263B]">
              So sánh Đám mây Electron (chọn 2–4 chất bằng nút &quot;+ So&quot; hoặc bấm bộ nhanh):
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                data-testid="open-multi-compare-btn"
                disabled={compareFormulas.length < 2}
                onClick={() => {
                  setCompareModalOpen(true);
                  playSound('snap', soundEnabled);
                }}
                className="px-3 py-1 rounded-xl bg-[#E84A27] hover:bg-[#d13f1e] disabled:opacity-45 disabled:cursor-not-allowed text-white text-xs font-extrabold cursor-pointer transition"
              >
                So sánh mây e ({compareFormulas.length} chất)
              </button>
              {compareFormulas.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setCompareFormulas([]);
                    setActiveCompareGroupId(null);
                    playSound('click', soundEnabled);
                  }}
                  className="px-2.5 py-1 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-600 hover:text-red-600 cursor-pointer"
                >
                  Xóa ({compareFormulas.length})
                </button>
              )}
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {HBOND_CLOUD_COMPARE_GROUPS.map((grp) => (
              <button
                key={grp.id}
                type="button"
                data-testid={`hbond-compare-preset-${grp.id}`}
                onClick={() => openPresetCompare(grp)}
                className="px-2.5 py-1 rounded-xl bg-white hover:bg-indigo-50 border border-indigo-200 text-[11px] font-extrabold text-indigo-900 cursor-pointer transition"
              >
                {grp.label}
              </button>
            ))}
          </div>
        </div>

        <div
          className="w-full min-w-0 grid gap-2.5 box-border"
          style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(155px, 1fr))' }}
        >
          {HBOND_FILTER_CARDS.map((card) => {
            const isPicked = pickedIds.includes(card.id);
            const showRightHighlight = isPicked && card.canForm && checkedState?.ok;
            const showTrapHighlight = isPicked && !card.canForm;
            return (
              <div
                key={card.id}
                className={`w-full min-w-0 box-border rounded-2xl border-2 p-3 transition flex flex-col justify-between gap-2 ${
                  showTrapHighlight
                    ? 'bg-rose-50 border-rose-400'
                    : showRightHighlight
                    ? 'bg-emerald-50 border-emerald-400'
                    : isPicked
                    ? 'bg-orange-50/75 border-[#E84A27] shadow-xs'
                    : 'bg-slate-50/70 border-slate-200 hover:border-[#1B263B]'
                }`}
              >
                <button
                  type="button"
                  data-testid={`filter-card-${card.id}`}
                  onClick={() => toggleCard(card)}
                  className="text-left cursor-pointer space-y-1 w-full"
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-lg font-black text-[#1B263B]">{card.formula}</span>
                    <span
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center text-[11px] font-black ${
                        showTrapHighlight
                          ? 'bg-rose-600 border-rose-600 text-white'
                          : isPicked
                          ? 'bg-[#E84A27] border-[#E84A27] text-white'
                          : 'bg-white border-slate-300 text-transparent'
                      }`}
                    >
                      {showTrapHighlight ? '!' : '✓'}
                    </span>
                  </div>
                  {showTrapHighlight && (
                    <div className="text-[11px] font-extrabold text-rose-700">{card.shortType}</div>
                  )}
                </button>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    data-testid={`filter-inspect-${card.id}`}
                    onClick={() => {
                      setTrapModalCard(card);
                      playSound('click', soundEnabled);
                    }}
                    className="flex-1 py-1 px-1.5 rounded-lg text-[11px] font-bold bg-white hover:bg-sky-50 text-sky-800 border border-slate-200 hover:border-sky-300 cursor-pointer transition truncate"
                  >
                    Soi mây e
                  </button>
                  <button
                    type="button"
                    data-testid={`filter-add-compare-${card.id}`}
                    onClick={() => toggleCompareFormula(card.formula)}
                    className={`py-1 px-2 rounded-lg text-[11px] font-extrabold border cursor-pointer transition shrink-0 ${
                      compareFormulas.includes(card.formula)
                        ? 'bg-[#1B263B] text-white border-[#1B263B]'
                        : 'bg-white text-indigo-800 border-indigo-200 hover:border-indigo-400'
                    }`}
                  >
                    {compareFormulas.includes(card.formula) ? '✓ So' : '+ So'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            type="button"
            data-testid="filter-check-btn"
            onClick={handleCheck}
            className="bg-[#C93C1B] hover:bg-[#AE3215] text-white text-sm font-semibold px-5 py-2.5 rounded-xl cursor-pointer flex items-center gap-1.5 min-h-[44px]"
          >
            <Check className="w-4 h-4" /> Kiểm tra
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl border border-slate-200 cursor-pointer flex items-center gap-1.5"
          >
            <RotateCcw className="w-4 h-4" /> Làm lại
          </button>
          {teacherMode && (
            <button
              type="button"
              data-testid="filter-teacher-solve-btn"
              onClick={handleTeacherSolve}
              className="bg-indigo-50 hover:bg-indigo-100 text-indigo-800 text-xs font-extrabold px-4 py-2.5 rounded-xl border border-indigo-200 cursor-pointer flex items-center gap-1.5"
            >
              <Eye className="w-4 h-4" /> Đáp án mẫu (GV)
            </button>
          )}
        </div>

        {checkedState && (
          <div
            data-testid="filter-feedback"
            className={`rounded-xl px-4 py-3 border text-xs sm:text-sm font-bold flex items-start gap-2 ${
              checkedState.ok
                ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                : 'bg-amber-50 border-amber-300 text-amber-950'
            }`}
          >
            {checkedState.ok ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            )}
            <span>{checkedState.msg}</span>
          </div>
        )}
      </div>

      {/* MODAL ĐỐI CHIẾU ĐỒNG THỜI 2–4 ĐÁM MÂY ELECTRON */}
      {compareModalOpen && compareFormulas.length >= 2 && (
        <div
          role="dialog"
          aria-modal="true"
          data-testid="hbond-multi-compare-modal"
          onClick={() => setCompareModalOpen(false)}
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl border-2 border-slate-200 shadow-2xl max-w-5xl w-full p-4 sm:p-5 space-y-3.5 my-auto"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-0.5 min-w-0">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-900 text-[11px] font-black">
                  Đối chiếu trực quan cùng tỉ lệ ({compareFormulas.length} phân tử)
                </span>
                <h4 className="text-base sm:text-lg font-black text-[#1B263B]">
                  So sánh Đám mây Electron: {compareFormulas.join(' · ')}
                </h4>
              </div>
              <button
                type="button"
                data-testid="close-multi-compare-btn"
                onClick={() => setCompareModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 cursor-pointer shrink-0"
                aria-label="Đóng"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div
              className={`grid gap-3 min-w-0 box-border ${
                compareFormulas.length === 3 ? 'grid-cols-1 md:grid-cols-3' : 'grid-cols-1 md:grid-cols-2'
              }`}
            >
              {compareFormulas.map((formula) => {
                const meta = HBOND_FILTER_CARDS.find((c) => c.formula === formula);
                return (
                  <div
                    key={formula}
                    data-testid={`multi-cloud-card-${formula}`}
                    className="min-w-0 box-border rounded-2xl border border-slate-200 bg-[#F4F6F9] p-3 flex flex-col justify-between gap-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-base font-black text-[#1B263B]">{formula}</span>
                      {meta?.bpLabel && (
                        <span className="px-2 py-0.5 rounded-lg bg-white border border-slate-200 text-xs font-mono font-bold text-[#E84A27]">
                          t°s = {meta.bpLabel}
                        </span>
                      )}
                    </div>

                    <MoleculeElectronCloudSvg formula={formula} />

                    {meta && (
                      <div
                        className={`rounded-xl border px-2.5 py-2 text-xs font-semibold ${
                          meta.canForm
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                            : 'bg-rose-50 border-rose-200 text-rose-950'
                        }`}
                      >
                        <div className="font-extrabold">
                          {meta.canForm ? '✓ Tự tạo LK Hydrogen' : '✕ KHÔNG tự tạo LK Hydrogen'}
                        </div>
                        <div className="mt-0.5 text-[11px]">{meta.reason}</div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {activeCompareGroupId && (
              <div className="rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-xs font-semibold text-amber-950">
                <Lightbulb className="w-3.5 h-3.5 inline-block mr-1 align-[-2px] text-amber-600 shrink-0" /><b>Quy luật:</b>{' '}
                {HBOND_CLOUD_COMPARE_GROUPS.find((g) => g.id === activeCompareGroupId)?.takeaway}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex flex-wrap items-center gap-3 text-[11px] font-bold text-slate-700">
                <span className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-500/85 inline-block" /> Đỏ: giàu e (δ⁻)
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-400/80 inline-block" /> Xám: trung hòa
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-600/85 inline-block" /> Xanh: thiếu e (δ⁺)
                </span>
                <span className="inline-flex items-center gap-1 text-red-700">
                  <span className="w-3 h-3 rounded-full bg-red-300/45 border border-dashed border-red-400 inline-block" /> To nhạt: Cl, S, P
                </span>
              </div>
              <button
                type="button"
                onClick={() => setCompareModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-[#1B263B] hover:bg-slate-800 text-white text-xs font-extrabold cursor-pointer"
              >
                Đóng bảng so sánh
              </button>
            </div>
          </div>
        </div>
      )}

      {/* POPUP GIẢI THÍCH TRỰC QUAN BẰNG ĐÁM MÂY ELECTRON KHI BẤM CHỌN BẪY / SOI MÂY E */}
      {trapModalCard && (
        <div
          role="dialog"
          aria-modal="true"
          data-testid="hbond-filter-trap-modal"
          onClick={() => setTrapModalCard(null)}
          className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl border-2 border-slate-200 shadow-2xl max-w-lg w-full p-4 sm:p-5 space-y-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-0.5">
                <span
                  className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-black ${
                    trapModalCard.canForm
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-rose-100 text-rose-800'
                  }`}
                >
                  {trapModalCard.canForm ? '✓ Tạo được Liên kết Hydrogen' : `Bẫy: ${trapModalCard.shortType}`}
                </span>
                <h4 className="text-lg font-black text-[#1B263B]">
                  Đám mây Electron của {trapModalCard.formula}
                </h4>
              </div>
              <button
                type="button"
                data-testid="close-trap-modal-btn"
                onClick={() => setTrapModalCard(null)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 cursor-pointer shrink-0"
                aria-label="Đóng"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <MoleculeElectronCloudSvg formula={trapModalCard.formula} />

            <div className="flex flex-wrap items-center justify-center gap-3 text-[11px] font-bold text-slate-700 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5">
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500/85 inline-block" /> Đỏ: giàu e (δ⁻)
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-400/80 inline-block" /> Xám: trung hòa
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-600/85 inline-block" /> Xanh: thiếu e (δ⁺)
              </span>
              <span className="inline-flex items-center gap-1 text-red-700">
                <span className="w-3 h-3 rounded-full bg-red-300/45 border border-dashed border-red-400 inline-block" /> To nhạt: Cl, S, P
              </span>
            </div>

            <div
              className={`rounded-2xl border px-3.5 py-2.5 text-xs sm:text-sm font-semibold leading-relaxed ${
                trapModalCard.canForm
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                  : 'bg-rose-50 border-rose-200 text-rose-950'
              }`}
            >
              {trapModalCard.reason}
            </div>

            <div className="flex justify-end gap-2">
              {!trapModalCard.canForm && pickedIds.includes(trapModalCard.id) && (
                <button
                  type="button"
                  data-testid="unpick-trap-from-modal-btn"
                  onClick={() => {
                    setPickedIds((prev) => prev.filter((id) => id !== trapModalCard.id));
                    setTrapModalCard(null);
                    playSound('click', soundEnabled);
                  }}
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold cursor-pointer"
                >
                  Bỏ chọn {trapModalCard.formula}
                </button>
              )}
              <button
                type="button"
                onClick={() => setTrapModalCard(null)}
                className="px-4 py-2 rounded-xl bg-[#1B263B] hover:bg-slate-800 text-white text-xs font-extrabold cursor-pointer"
              >
                Đã hiểu
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
