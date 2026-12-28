import React, { useState } from 'react';
import { Check, RotateCcw, Eye, CheckCircle2, AlertTriangle, HelpCircle } from '../Icons';
import { playSound } from '../../utils/helpers';
import { useIsNarrowViewport } from '../../utils/useIsNarrowViewport';
import { useSvgUid } from './ChemSvgPrimitives';
import { CHEM_INK } from '../../config/chemVisualPalette';
import StaticChem3DCanvas from './StaticChem3DCanvas';
import {
  HinhDongViSvg,
  HinhHundSvg,
  HinhMucSvg,
  HinhBanKinhIonSvg,
  HinhNuocSvg,
  HinhGionSvg,
  HinhSoOxiSvg,
} from './Grade10TheoryDiagrams';

function renderTrapDiagram(diagramKey) {
  if (!diagramKey) return null;
  const map = {
    dongvi: <HinhDongViSvg testId="trap-diag-dongvi" />,
    muc: <HinhMucSvg testId="trap-diag-muc" />,
    hund: <HinhHundSvg testId="trap-diag-hund" />,
    bankinh_ion: <HinhBanKinhIonSvg testId="trap-diag-bankinh-ion" />,
    nuoc: <HinhNuocSvg testId="trap-diag-nuoc" />,
    gion: <HinhGionSvg testId="trap-diag-gion" />,
    sooxi: <HinhSoOxiSvg testId="trap-diag-sooxi" />,
  };
  const el = map[diagramKey];
  if (!el) return null;
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-2.5 flex justify-center">
      <div className="w-full max-w-[480px]">{el}</div>
    </div>
  );
}

function parseNum(raw) {
  if (typeof raw === 'number') return Number.isFinite(raw) ? raw : Number.NaN;
  const cleaned = String(raw || '').trim().replace(/\s+/g, '').replace(/[−–]/g, '-').replace(/,/g, '.');
  if (!cleaned || !/^[+-]?(\d+\.?\d*|\.\d+)$/.test(cleaned)) return Number.NaN;
  return Number(cleaned);
}

/**
 * Lưới 4 thẻ Thử thách Bẫy dùng chung (chuẩn Chặng 3 Barem 4 Chặng):
 * - Mặc định ẩn tên lỗi gây lộ bài & chỉ bung Ngộ nhận vs Bản chất sau khi chọn đáp án hoặc bấm Xem bản chất.
 */
function InteractiveTrapsGrid({
  testId,
  eyebrow,
  heading,
  traps,
  soundEnabled = true,
  backLabel,
  nextLabel,
  onBack,
  onNext,
}) {
  const [picked, setPicked] = useState({});
  const [revealed, setRevealed] = useState({});

  const passedCount = traps.filter((t) => picked[t.id] === t.ans).length;

  const choose = (trap, optIdx) => {
    setPicked((prev) => ({ ...prev, [trap.id]: optIdx }));
    setRevealed((prev) => ({ ...prev, [trap.id]: true }));
    playSound(optIdx === trap.ans ? 'correct' : 'wrong', soundEnabled);
  };

  const revealAll = () => {
    const next = {};
    traps.forEach((t) => {
      next[t.id] = true;
    });
    setRevealed(next);
    playSound('click', soundEnabled);
  };

  const resetAll = () => {
    setPicked({});
    setRevealed({});
    playSound('click', soundEnabled);
  };

  return (
    <div data-testid={testId} className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-4 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div>
          <div className="text-xs font-extrabold uppercase tracking-wider text-[#E84A27]">{eyebrow}</div>
          <div className="text-[15px] sm:text-base font-black text-[#1B263B]">{heading}</div>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="px-2.5 py-1 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-extrabold">
            Vượt qua: {passedCount}/{traps.length} bẫy
          </span>
          <button
            type="button"
            onClick={revealAll}
            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-amber-50 text-amber-900 border border-amber-200 cursor-pointer flex items-center gap-1"
          >
            <Eye className="w-3.5 h-3.5" /> Hiện tất cả bản chất
          </button>
          <button
            type="button"
            onClick={resetAll}
            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-white text-slate-700 border border-slate-200 cursor-pointer flex items-center gap-1"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Làm lại
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
        {traps.map((trap) => {
          const isOpen = Boolean(revealed[trap.id]);
          const choice = picked[trap.id];
          const isRight = choice === trap.ans;
          return (
            <div
              key={trap.id}
              data-testid={`${testId}-card-${trap.id}`}
              className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs flex flex-col"
            >
              <div className="bg-[#1B263B] text-white px-4 py-2.5 flex items-center justify-between gap-2">
                <span className="text-xs sm:text-sm font-extrabold">
                  {isOpen ? trap.trapName : trap.neutralTitle}
                </span>
                {!isOpen && (
                  <button
                    type="button"
                    onClick={() => {
                      setRevealed((prev) => ({ ...prev, [trap.id]: true }));
                      playSound('click', soundEnabled);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-[#E84A27] text-white text-[11px] font-bold cursor-pointer shrink-0"
                  >
                    Xem bản chất
                  </button>
                )}
              </div>

              <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                <div className="space-y-2.5">
                  <p className="font-bold text-[#1B263B] leading-relaxed">{trap.prompt}</p>
                  <div className="space-y-2">
                    {trap.options.map((opt, idx) => {
                      const letter = ['A', 'B', 'C'][idx];
                      const isSel = choice === idx;
                      const isCorrectOpt = idx === trap.ans;
                      let btnCls = 'bg-slate-50 border-slate-200 text-slate-700 hover:border-[#E84A27]';
                      let badgeCls = 'bg-slate-200 text-slate-700';
                      if (isOpen) {
                        if (isCorrectOpt) {
                          btnCls = 'bg-emerald-50 border-emerald-500 text-emerald-950';
                          badgeCls = 'bg-emerald-600 text-white';
                        } else if (isSel) {
                          btnCls = 'bg-red-50 border-red-400 text-red-900';
                          badgeCls = 'bg-red-600 text-white';
                        } else {
                          btnCls = 'bg-slate-50 border-slate-200 text-slate-400';
                        }
                      }
                      return (
                        <button
                          key={idx}
                          type="button"
                          data-testid={`${testId}-card-${trap.id}-opt-${idx}`}
                          onClick={() => choose(trap, idx)}
                          className={`w-full text-left px-3 py-2.5 rounded-xl border-2 text-[13.5px] font-semibold flex items-start gap-2.5 cursor-pointer transition ${btnCls}`}
                        >
                          <span className={`w-6 h-6 rounded-lg text-xs font-black flex items-center justify-center shrink-0 ${badgeCls}`}>
                            {letter}
                          </span>
                          <span className="leading-relaxed">{opt}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {isOpen && (
                  <div className="space-y-2 pt-2 border-t border-slate-100 text-[13.5px]">
                    {choice !== undefined && (
                      <div
                        className={`rounded-xl px-3 py-2 font-bold flex items-center gap-2 ${
                          isRight
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                            : 'bg-red-50 text-red-800 border border-red-200'
                        }`}
                      >
                        {isRight ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertTriangle className="w-4 h-4 shrink-0" />}
                        <span>{isRight ? 'Chính xác! Bạn đã né gọn chiếc bẫy này.' : 'Sập bẫy rồi — đọc kỹ bản chất bên dưới nhé!'}</span>
                      </div>
                    )}
                    <div className="rounded-xl bg-red-50/70 border border-red-200 px-3 py-2 text-red-950">
                      <b>✗ Ngộ nhận hay mắc:</b> {trap.wrongBelief}
                    </div>
                    <div className="rounded-xl bg-emerald-50/80 border border-emerald-200 px-3 py-2 text-emerald-950 space-y-1">
                      <div>
                        <b>✓ Bản chất đúng:</b> {trap.coreTruth}
                      </div>
                      {trap.keyRule && (
                        <div className="font-mono font-bold text-[#1B263B] bg-white/80 rounded-lg px-2.5 py-1 border border-emerald-200">
                          {trap.keyRule}
                        </div>
                      )}
                    </div>
                    {renderTrapDiagram(trap.diagramKey)}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {(onBack || onNext) && (
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
          {onBack ? (
            <button
              type="button"
              onClick={() => {
                playSound('click', soundEnabled);
                onBack();
              }}
              className="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold border border-slate-200 bg-slate-50 text-[#1B263B] hover:border-[#E84A27] cursor-pointer"
            >
              {backLabel}
            </button>
          ) : (
            <span />
          )}
          {onNext && (
            <button
              type="button"
              onClick={() => {
                playSound('click', soundEnabled);
                onNext();
              }}
              className="px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-[#E84A27] text-white hover:bg-[#cf3f1f] cursor-pointer"
            >
              {nextLabel}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

/* ==================== CHƯƠNG 1: CẤU TẠO NGUYÊN TỬ & Ô LƯỢNG TỬ ==================== */

export function Ch1AtomicGuideAndStepsPanel({ soundEnabled = true, onGoStage }) {
  const [msInput, setMsInput] = useState('');
  const [msStatus, setMsStatus] = useState(null);
  const [msShowSol, setMsShowSol] = useState(false);

  const [feUnpaired, setFeUnpaired] = useState('');
  const [feIonChoice, setFeIonChoice] = useState('');
  const [feStatus, setFeStatus] = useState(null);
  const isNarrow = useIsNarrowViewport();
  const klechUid = useSvgUid('klech');

  const checkMs = () => {
    const v = parseNum(msInput);
    const ok = !Number.isNaN(v) && Math.abs(v - 63.62) <= 0.05;
    setMsStatus(ok ? 'ok' : 'wrong');
    if (ok) setMsShowSol(true);
    playSound(ok ? 'correct' : 'wrong', soundEnabled);
  };

  const checkFe = () => {
    const ok = feUnpaired === '4' && feIonChoice === '3d6';
    setFeStatus(ok ? 'ok' : 'wrong');
    playSound(ok ? 'correct' : 'wrong', soundEnabled);
  };

  return (
    <div data-testid="ch1-guide-steps-panel" className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-5 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div>
          <div className="text-xs font-extrabold uppercase tracking-wider text-[#E84A27]">
            Chặng 1 &amp; Chặng 2 · Hóa học 10 KNTT · Chương 1: Cấu tạo nguyên tử
          </div>
          <div className="text-[15px] sm:text-base font-black text-[#1B263B]">
            Lý thuyết cốt lõi &amp; Quy trình giải mẫu (Phổ khối MS · Cấu hình e cho Z &gt; 20)
          </div>
        </div>
        {onGoStage && (
          <button
            type="button"
            onClick={() => {
              playSound('click', soundEnabled);
              onGoStage('ch1_traps');
            }}
            className="px-3.5 py-2 rounded-xl text-xs font-bold bg-[#1B263B] text-white hover:bg-[#273856] cursor-pointer"
          >
            Sang Chặng 2: Bẫy hay gặp (4) →
          </button>
        )}
      </div>

      {/* Chặng 1: Sơ đồ đường chéo Klechkovski (1s -> 7f) + So sánh ngoại lệ Cr & Cu */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
        <div className="lg:col-span-7 rounded-2xl bg-slate-50 border border-slate-200 p-3.5 space-y-2.5 flex flex-col justify-between">
          <div className="text-[14px] font-black text-[#1B263B]">
            Sơ đồ đường chéo Klechkovski (Quy tắc mũi tên chéo từ 1s đến 7f):
          </div>
          <svg
            viewBox={isNarrow ? '0 0 340 296' : '0 0 470 264'}
            className="w-full h-auto bg-white rounded-xl border border-slate-200"
            role="img"
            aria-label="Sơ đồ đường chéo Klechkovski lưới 7 hàng 1s đến 7f với các mũi tên chéo song song"
            data-testid="ch1-klechkovski-svg"
            fontFamily="Inter, system-ui, sans-serif"
          >
            <defs>
              <marker id={`${klechUid}-green`} markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
                <polygon points="0 0, 8 4, 0 8" fill={CHEM_INK.la} />
              </marker>
              <marker id={`${klechUid}-orange`} markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
                <polygon points="0 0, 8 4, 0 8" fill={CHEM_INK.cam} />
              </marker>
            </defs>

            {(() => {
              const colStep = isNarrow ? 68 : 80;
              const colBase = isNarrow ? 92 : 104;
              const rowStep = isNarrow ? 31 : 30;
              const rowBase = 40;
              const boxW = isNarrow ? 34 : 38;
              const boxH = 22;
              const rows = [
                { n: 1, subs: ['1s'] },
                { n: 2, subs: ['2s', '2p'] },
                { n: 3, subs: ['3s', '3p', '3d'] },
                { n: 4, subs: ['4s', '4p', '4d', '4f'] },
                { n: 5, subs: ['5s', '5p', '5d', '5f'] },
                { n: 6, subs: ['6s', '6p', '6d', '6f'] },
                { n: 7, subs: ['7s', '7p', '7d', '7f'] },
              ];
              // Các đường chéo (rIdx bắt đầu, cIdx bắt đầu) -> (rIdx kết thúc, cIdx kết thúc)
              const diags = [
                { sr: 0, sc: 0, er: 0, ec: 0, hi: false }, // 1s
                { sr: 1, sc: 0, er: 1, ec: 0, hi: false }, // 2s
                { sr: 1, sc: 1, er: 2, ec: 0, hi: false }, // 2p -> 3s
                { sr: 2, sc: 1, er: 3, ec: 0, hi: true },  // 3p -> 4s
                { sr: 2, sc: 2, er: 4, ec: 0, hi: true },  // 3d -> 4p -> 5s
                { sr: 3, sc: 2, er: 5, ec: 0, hi: false }, // 4d -> 5p -> 6s
                { sr: 3, sc: 3, er: 6, ec: 0, hi: false }, // 4f -> 5d -> 6p -> 7s
                { sr: 4, sc: 3, er: 6, ec: 1, hi: false }, // 5f -> 6d -> 7p
              ].map((d) => {
                const sx = colBase + d.sc * colStep;
                const sy = rowBase + d.sr * rowStep;
                const ex = colBase + d.ec * colStep;
                const ey = rowBase + d.er * rowStep;
                const dx = ex - sx || -colStep;
                const dy = ey - sy || rowStep;
                const L = Math.hypot(dx, dy);
                const ux = dx / L;
                const uy = dy / L;
                // Kéo dài hai đầu vượt ra ngoài ô để ĐẦU MŨI TÊN nằm hoàn toàn ở khoảng trống, KHÔNG bị ô che!
                return {
                  ...d,
                  x1: sx - ux * (isNarrow ? 26 : 30),
                  y1: sy - uy * (isNarrow ? 13 : 14),
                  x2: ex + ux * (isNarrow ? 30 : 34),
                  y2: ey + uy * (isNarrow ? 15 : 16),
                };
              });

              return (
                <>
                  {/* Tiêu đề cột s, p, d, f */}
                  {['s (2e)', 'p (6e)', 'd (10e)', 'f (14e)'].map((lbl, cIdx) => (
                    <text
                      key={lbl}
                      x={colBase + cIdx * colStep}
                      y="18"
                      textAnchor="middle"
                      fontSize={isNarrow ? '13.5' : '12'}
                      fontWeight="800"
                      fill={CHEM_INK.phu}
                    >
                      {lbl}
                    </text>
                  ))}

                  {/* Thân đường chéo vẽ trước dưới các ô */}
                  {diags.map((a, idx) => (
                    <line
                      key={`line-${idx}`}
                      x1={a.x1}
                      y1={a.y1}
                      x2={a.x2}
                      y2={a.y2}
                      stroke={a.hi ? CHEM_INK.cam : CHEM_INK.la}
                      strokeWidth={a.hi ? '2.5' : '1.8'}
                      strokeOpacity={a.hi ? '0.92' : '0.78'}
                    />
                  ))}

                  {/* Lưới 7 hàng (n = 1..7) từ 1s đến 7f */}
                  {rows.map((row, rIdx) => {
                    const cy = rowBase + rIdx * rowStep;
                    return (
                      <g key={row.n}>
                        <text
                          x={isNarrow ? 20 : 24}
                          y={cy + 4.5}
                          textAnchor="middle"
                          fontSize={isNarrow ? '13.5' : '12'}
                          fontWeight="800"
                          fill={CHEM_INK.phu}
                        >
                          n={row.n}
                        </text>
                        {row.subs.map((sub, cIdx) => {
                          const cx = colBase + cIdx * colStep;
                          const is4s = sub === '4s';
                          const is3d = sub === '3d';
                          return (
                            <g key={sub}>
                              <rect
                                x={cx - boxW / 2}
                                y={cy - boxH / 2}
                                width={boxW}
                                height={boxH}
                                rx="6"
                                fill={is4s ? '#FFFBEB' : is3d ? '#EFF6FF' : '#FFFFFF'}
                                stroke={is4s ? CHEM_INK.cam : is3d ? CHEM_INK.xanh : '#CBD5E1'}
                                strokeWidth={is4s || is3d ? '2.2' : '1.4'}
                              />
                              <text
                                x={cx}
                                y={cy + 4.5}
                                textAnchor="middle"
                                fontSize={isNarrow ? '13.5' : '12'}
                                fontWeight="800"
                                fill={is4s ? CHEM_INK.cam : is3d ? CHEM_INK.xanh : CHEM_INK.navy}
                              >
                                {sub}
                              </text>
                            </g>
                          );
                        })}
                      </g>
                    );
                  })}

                  {/* Đầu mũi tên vẽ ĐÈ LÊN TRÊN ở khoảng trống ngoài ô để nhìn rõ hướng chéo từ phải-trên xuống trái-dưới */}
                  {diags.map((a, idx) => {
                    const segDx = a.x2 - a.x1;
                    const segDy = a.y2 - a.y1;
                    const segL = Math.hypot(segDx, segDy) || 1;
                    const tipStartX = a.x2 - (segDx / segL) * 14;
                    const tipStartY = a.y2 - (segDy / segL) * 14;
                    return (
                      <line
                        key={`tip-${idx}`}
                        x1={tipStartX}
                        y1={tipStartY}
                        x2={a.x2}
                        y2={a.y2}
                        stroke={a.hi ? CHEM_INK.cam : CHEM_INK.la}
                        strokeWidth={a.hi ? '2.6' : '2'}
                        markerEnd={`url(#${klechUid}-${a.hi ? 'orange' : 'green'})`}
                        data-klech-arrowhead="true"
                      />
                    );
                  })}

                  {!isNarrow && (
                    <g>
                      <rect x="374" y="54" width="88" height="82" rx="9" fill="#FFFBEB" stroke="#F59E0B" strokeWidth="1.2" />
                      <text x="418" y="74" textAnchor="middle" fontSize="11.5" fontWeight="800" fill={CHEM_INK.cam}>4s ↔ 3d</text>
                      <text x="418" y="92" textAnchor="middle" fontSize="11" fontWeight="700" fill={CHEM_INK.navy}>Điền: 4s trước</text>
                      <text x="418" y="108" textAnchor="middle" fontSize="11" fontWeight="700" fill={CHEM_INK.navy}>Viết: 3d trước</text>
                      <text x="418" y="124" textAnchor="middle" fontSize="11" fontWeight="800" fill="#B91C1C">Mất e: rút 4s</text>
                    </g>
                  )}

                  <rect x="10" y={isNarrow ? 256 : 234} width={isNarrow ? 320 : 450} height={isNarrow ? 32 : 24} rx="6" fill="#F1F5F9" />
                  <text
                    x={isNarrow ? 170 : 235}
                    y={isNarrow ? 276 : 250}
                    textAnchor="middle"
                    fontSize={isNarrow ? '13.5' : '11.5'}
                    fontWeight="700"
                    fill={CHEM_INK.navy}
                  >
                    {isNarrow
                      ? '1s → 2s → 2p → 3s → 3p → 4s → 3d...'
                      : 'Thứ tự điền: 1s → 2s → 2p → 3s → 3p → 4s → 3d → 4p → 5s → 4d...'}
                  </text>
                </>
              );
            })()}
          </svg>
          <div className="rounded-xl bg-red-50 border border-red-200 px-3 py-1.5 text-xs text-red-950 leading-relaxed">
            <b>Lưu ý tạo cation kim loại chuyển tiếp:</b> Luôn rút electron ở lớp ngoài cùng <b>4s trước</b> rồi mới đến 3d (VD: Fe [Ar] 3d⁶ 4s² → <b>Fe²⁺: [Ar] 3d⁶</b>).
          </div>
        </div>

        {/* Thẻ so sánh trực quan 2 ngoại lệ Cr (Z=24) và Cu (Z=29) */}
        <div className="lg:col-span-5 rounded-2xl bg-amber-50/80 border border-amber-200 p-3.5 space-y-2.5 flex flex-col justify-between">
          <div className="text-[14px] font-black text-amber-950">
            So sánh trực quan 2 ngoại lệ bão hòa / bán bão hòa sớm:
          </div>

          <div className="space-y-2.5">
            {/* Cr */}
            <div className="rounded-xl bg-white border border-amber-200 p-2.5 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-black text-[#1B263B] text-xs sm:text-sm">Cr (Z = 24) · Bán bão hòa 3d⁵</span>
                <span className="text-[11px] font-bold text-red-600 line-through">3d⁴ 4s²</span>
              </div>
              <div className="flex flex-wrap items-center gap-2 font-mono text-xs font-black">
                <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">[Ar]</span>
                <div className="flex">
                  {['↑', '↑', '↑', '↑', '↑'].map((ar, i) => (
                    <span key={i} className="w-6 h-6 border border-emerald-500 bg-emerald-50 text-emerald-900 flex items-center justify-center -ml-px first:ml-0 first:rounded-l last:rounded-r">
                      {ar}
                    </span>
                  ))}
                </div>
                <span className="text-emerald-800">3d⁵</span>
                <span className="w-6 h-6 border border-amber-500 bg-amber-50 text-amber-900 flex items-center justify-center rounded">↑</span>
                <span className="text-amber-900">4s¹</span>
              </div>
              <div className="text-xs text-emerald-800 font-semibold">→ Tổng 6 electron độc thân (rất bền).</div>
            </div>

            {/* Cu */}
            <div className="rounded-xl bg-white border border-amber-200 p-2.5 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-black text-[#1B263B] text-xs sm:text-sm">Cu (Z = 29) · Bão hòa 3d¹⁰</span>
                <span className="text-[11px] font-bold text-red-600 line-through">3d⁹ 4s²</span>
              </div>
              <div className="flex flex-wrap items-center gap-2 font-mono text-xs font-black">
                <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">[Ar]</span>
                <div className="flex">
                  {['↑↓', '↑↓', '↑↓', '↑↓', '↑↓'].map((ar, i) => (
                    <span key={i} className="w-6 h-6 border border-sky-500 bg-sky-50 text-sky-900 flex items-center justify-center -ml-px first:ml-0 first:rounded-l last:rounded-r text-[11px]">
                      {ar}
                    </span>
                  ))}
                </div>
                <span className="text-sky-800">3d¹⁰</span>
                <span className="w-6 h-6 border border-amber-500 bg-amber-50 text-amber-900 flex items-center justify-center rounded">↑</span>
                <span className="text-amber-900">4s¹</span>
              </div>
              <div className="text-xs text-sky-800 font-semibold">→ 1e nhảy 4s → 3d; còn 1 electron độc thân ở 4s¹.</div>
            </div>
          </div>
        </div>
      </div>

      {/* Chặng 1: 3 thẻ cốt lõi kèm hình minh họa chuẩn (đặt ngay dưới tiêu đề, cùng chiều cao, rộng tối đa 480 px) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-2 flex flex-col">
          <div className="font-black text-[#1B263B]">1. Hạt nhân, Đồng vị &amp; Phổ khối MS</div>
          <div className="bg-white rounded-xl border border-slate-200 p-2 flex items-center justify-center min-h-[188px]">
            <HinhDongViSvg testId="ch1-theory-dongvi-svg" className="w-full max-w-[480px] max-h-[172px] h-auto block select-none" />
          </div>
          <p className="text-[13.5px] text-slate-700 leading-relaxed flex-1">
            Số hiệu nguyên tử <b>Z = p = e</b>; số khối <b>A = Z + N</b>. Đồng vị có cùng Z, khác N. Từ phổ khối MS tính nguyên tử khối trung bình:
          </p>
          <div className="font-mono text-xs font-bold bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-[#E84A27]">
            Ā = (A₁·x₁ + A₂·x₂ + ...) / 100
          </div>
        </div>

        <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-2 flex flex-col">
          <div className="font-black text-[#1B263B]">2. Mức năng lượng vs Cấu hình e</div>
          <div className="bg-white rounded-xl border border-slate-200 p-2 flex items-center justify-center min-h-[188px]">
            <HinhMucSvg testId="ch1-theory-muc-svg" className="w-full max-w-[480px] max-h-[172px] h-auto block select-none" />
          </div>
          <p className="text-[13.5px] text-slate-700 leading-relaxed flex-1">
            Điền theo năng lượng tăng dần: <b>1s 2s 2p 3s 3p 4s 3d 4p</b>. Sau khi điền xong phải <b>sắp xếp lại theo lớp</b>: <b>3d trước 4s</b> (VD Fe: [Ar] 3d⁶ 4s²).
          </p>
          <div className="font-mono text-xs font-bold bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-sky-800">
            Mất e tạo cation: tách 4s trước 3d!
          </div>
        </div>

        <div className="rounded-xl bg-amber-50/80 border border-amber-200 p-3.5 space-y-2 flex flex-col">
          <div className="font-black text-amber-950">3. Quy tắc Hund, Pauli &amp; Ngoại lệ</div>
          <div className="bg-white rounded-xl border border-amber-200 p-2 flex items-center justify-center min-h-[188px]">
            <HinhHundSvg testId="ch1-theory-hund-svg" className="w-full max-w-[480px] max-h-[172px] h-auto block select-none" />
          </div>
          <p className="text-[13.5px] text-amber-950 leading-relaxed flex-1">
            Mỗi AO tối đa <b>2e ngược spin (↑↓)</b>; điền độc thân tối đa (↑) trước khi ghép đôi. Nhớ 2 ngoại lệ bão hòa / bán bão hòa sớm:
          </p>
          <div className="font-mono text-xs font-bold bg-white border border-amber-200 rounded-lg px-2.5 py-1.5 text-[#1B263B]">
            Cr (24): [Ar] 3d⁵ 4s¹ · Cu (29): [Ar] 3d¹⁰ 4s¹
          </div>
        </div>
      </div>

      {/* Hình dạng Orbital AO s và 3 AO pₓ, p_y, p_z (vẽ tĩnh 3D có trục x, y, z cùng góc nhìn; bấm mở 3D) */}
      <div
        data-testid="ch1-orbital-3d-static-card"
        className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 sm:p-4 space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="font-black text-[#1B263B]">
            4. Hình dạng Orbital nguyên tử (AO s và ba AO p<sub>x</sub>, p<sub>y</sub>, p<sub>z</sub>)
          </div>
          <span className="text-xs font-semibold text-slate-600">
            Bấm vào từng hình để mở mô hình 3D xoay tương tác
          </span>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-stretch">
          <div className="lg:col-span-3 flex flex-col">
            <StaticChem3DCanvas
              modelId="ao_s"
              caption="AO s (hình cầu)"
              rotX={0.34}
              rotY={-0.62}
              showAxes
              heightClass="h-[150px]"
              testId="ch1-static-3d-ao-s"
            />
          </div>
          <div className="lg:col-span-9 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <StaticChem3DCanvas
              modelId="ao_px"
              caption="AO pₓ (trục x)"
              rotX={0.34}
              rotY={-0.62}
              showAxes
              heightClass="h-[150px]"
              testId="ch1-static-3d-ao-px"
            />
            <StaticChem3DCanvas
              modelId="ao_py"
              caption="AO p_y (trục y)"
              rotX={0.34}
              rotY={-0.62}
              showAxes
              heightClass="h-[150px]"
              testId="ch1-static-3d-ao-py"
            />
            <StaticChem3DCanvas
              modelId="ao_pz"
              caption="AO p_z (trục z)"
              rotX={0.34}
              rotY={-0.62}
              showAxes
              heightClass="h-[150px]"
              testId="ch1-static-3d-ao-pz"
            />
          </div>
        </div>
      </div>

      {/* Chặng 2: 2 Ví dụ tương tác */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Ví dụ 1: Phổ khối MS Cu */}
        <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 space-y-3">
          <span className="inline-block px-2.5 py-0.5 rounded-lg bg-orange-50 text-[#E84A27] border border-orange-200 text-xs font-extrabold">
            Ví dụ 1 · Tính Ā từ phổ khối lượng MS (Đồng — Cu)
          </span>
          <p className="font-bold text-[#1B263B] leading-relaxed">
            Phổ khối MS của nguyên tố Cu cho 2 đỉnh: đồng vị ⁶³Cu chiếm <b>69,15%</b> và đồng vị ⁶⁵Cu chiếm <b>30,85%</b>. Tính nguyên tử khối trung bình Ā của Cu (làm tròn 2 chữ số thập phân).
          </p>

          {/* Phổ khối lượng MS dạng vạch mảnh chuẩn phổ thật (giữ 69,15% và 30,85%) */}
          <svg
            viewBox="0 0 340 132"
            className="w-full max-w-[420px] mx-auto h-auto bg-white rounded-xl border border-slate-200"
            role="img"
            aria-label="Phổ khối lượng MS của nguyên tố Cu với hai vạch mảnh ở m/z 63 (69,15%) và m/z 65 (30,85%)"
            data-testid="ch1-ms-svg"
            fontFamily="Inter, system-ui, sans-serif"
          >
            <line x1="50" y1="14" x2="50" y2="98" stroke={CHEM_INK.navy} strokeWidth="1.8" />
            <line x1="50" y1="98" x2="320" y2="98" stroke={CHEM_INK.navy} strokeWidth="1.8" />
            <text x="44" y="24" textAnchor="end" fontSize="13.5" fill={CHEM_INK.phu} fontWeight="700">100%</text>
            <text x="44" y="100" textAnchor="end" fontSize="13.5" fill={CHEM_INK.phu} fontWeight="700">0%</text>
            {/* Vạch phổ mảnh m/z = 63 (69,15%) */}
            <rect x="134" y="34" width="4" height="64" rx="1.5" fill={CHEM_INK.cam} data-ms-peak="63" />
            <circle cx="136" cy="34" r="3.2" fill={CHEM_INK.cam} />
            <text x="136" y="24" textAnchor="middle" fontSize="14" fontWeight="800" fill={CHEM_INK.cam}>69,15%</text>
            <text x="136" y="120" textAnchor="middle" fontSize="14" fontWeight="800" fill={CHEM_INK.navy}>m/z = 63</text>
            {/* Vạch phổ mảnh m/z = 65 (30,85%) */}
            <rect x="242" y="69" width="4" height="29" rx="1.5" fill={CHEM_INK.xanh} data-ms-peak="65" />
            <circle cx="244" cy="69" r="3.2" fill={CHEM_INK.xanh} />
            <text x="244" y="59" textAnchor="middle" fontSize="14" fontWeight="800" fill={CHEM_INK.xanh}>30,85%</text>
            <text x="244" y="120" textAnchor="middle" fontSize="14" fontWeight="800" fill={CHEM_INK.navy}>m/z = 65</text>
          </svg>

          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              inputMode="decimal"
              data-testid="ch1-ms-input"
              value={msInput}
              onChange={(e) => {
                setMsInput(e.target.value);
                setMsStatus(null);
              }}
              placeholder="Nhập Ā..."
              className="w-32 h-10 px-3 rounded-xl border-2 border-slate-300 focus:border-[#E84A27] bg-white font-mono font-bold text-[#1B263B] outline-none"
            />
            <button
              type="button"
              data-testid="ch1-ms-check"
              onClick={checkMs}
              className="bg-[#E84A27] text-white font-bold px-3.5 py-2 rounded-xl text-xs cursor-pointer"
            >
              Kiểm tra
            </button>
            <button
              type="button"
              onClick={() => setMsShowSol((v) => !v)}
              className="bg-indigo-50 text-indigo-700 border border-indigo-200 font-bold px-3 py-2 rounded-xl text-xs cursor-pointer flex items-center gap-1"
            >
              <HelpCircle className="w-3.5 h-3.5" /> {msShowSol ? 'Ẩn lời giải' : 'Xem lời giải'}
            </button>
          </div>

          {msStatus === 'ok' && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-300 px-3 py-2 text-xs font-bold text-emerald-900">
              ✓ Chính xác! Ā(Cu) = (63 × 69,15 + 65 × 30,85) / 100 = 63,617 ≈ 63,62.
            </div>
          )}
          {msStatus === 'wrong' && (
            <div className="rounded-xl bg-red-50 border border-red-300 px-3 py-2 text-xs font-bold text-red-900">
              ✗ Chưa đúng — bấm công thức Ā = (63 × 69,15 + 65 × 30,85) / 100 ≈ 63,62 nhé!
            </div>
          )}
          {msShowSol && (
            <div className="rounded-xl bg-emerald-50/80 border border-emerald-200 p-3 text-[13px] text-emerald-950 space-y-1">
              <div><b>Bước 1:</b> Ā(Cu) = (63 × 69,15 + 65 × 30,85) / 100 = <b>63,617 ≈ 63,62</b>.</div>
              <div><b>Bước 2 (Né bẫy % khối lượng):</b> Tính % khối lượng ⁶³Cu trong Cu₂O: phải nhân <b>2 × 63 × 0,6915</b> chia cho <b>(2 × Ā + 16)</b>!</div>
            </div>
          )}
        </div>

        {/* Ví dụ 2: Z > 20 Fe -> Fe2+ */}
        <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 space-y-3">
          <span className="inline-block px-2.5 py-0.5 rounded-lg bg-sky-50 text-sky-800 border border-sky-200 text-xs font-extrabold">
            Ví dụ 2 · Cấu hình e, số e độc thân &amp; Ion cho Z &gt; 20 (Fe, Z = 26)
          </span>
          <div className="rounded-xl bg-white border border-slate-200 p-3 space-y-1 text-[13.5px] text-slate-700">
            <div><b>Bước 1 (Điền mức năng lượng):</b> 1s² 2s² 2p⁶ 3s² 3p⁶ <b>4s² 3d⁶</b>.</div>
            <div><b>Bước 2 (Xếp theo lớp — cấu hình e):</b> [Ar] <b>3d⁶ 4s²</b> (có 2e lớp ngoài cùng ở 4s).</div>
            <div><b>Bước 3 (Rải Hund trên 5 ô 3d):</b> ↑↓ | ↑ | ↑ | ↑ | ↑ (5 ô 3d chứa 6e).</div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-extrabold text-[#1B263B]">a) Nguyên tử Fe (Z = 26) có bao nhiêu electron độc thân?</div>
            <div className="flex flex-wrap gap-1.5">
              {['2', '4', '6'].map((n) => (
                <button
                  key={n}
                  type="button"
                  data-testid={`ch1-fe-unpaired-${n}`}
                  onClick={() => {
                    setFeUnpaired(n);
                    setFeStatus(null);
                  }}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border-2 cursor-pointer ${
                    feUnpaired === n ? 'bg-[#1B263B] text-white border-[#1B263B]' : 'bg-white text-slate-700 border-slate-200'
                  }`}
                >
                  {n} electron độc thân
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-extrabold text-[#1B263B]">b) Cấu hình electron của cation Fe²⁺ là:</div>
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: '3d6', lbl: '[Ar] 3d⁶ (mất 2e ở 4s)' },
                { id: '3d44s2', lbl: '[Ar] 3d⁴ 4s² (mất 2e ở 3d)' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  data-testid={`ch1-fe-ion-${opt.id}`}
                  onClick={() => {
                    setFeIonChoice(opt.id);
                    setFeStatus(null);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border-2 cursor-pointer ${
                    feIonChoice === opt.id ? 'bg-[#1B263B] text-white border-[#1B263B]' : 'bg-white text-slate-700 border-slate-200'
                  }`}
                >
                  {opt.lbl}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            data-testid="ch1-fe-check"
            onClick={checkFe}
            className="bg-[#E84A27] text-white font-bold px-4 py-2 rounded-xl text-xs cursor-pointer inline-flex items-center gap-1.5"
          >
            <Check className="w-3.5 h-3.5" /> Kiểm tra Ví dụ 2
          </button>

          {feStatus === 'ok' && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-300 px-3 py-2 text-xs font-bold text-emerald-900">
              ✓ Chuẩn xác! Fe có 4e độc thân ở phân lớp 3d (↑↓ | ↑ | ↑ | ↑ | ↑) và khi tạo Fe²⁺ phải rút 2e ở lớp ngoài cùng 4s trước → [Ar] 3d⁶.
            </div>
          )}
          {feStatus === 'wrong' && (
            <div className="rounded-xl bg-red-50 border border-red-300 px-3 py-2 text-xs font-bold text-red-900">
              ✗ Kiểm tra lại: 3d⁶ có 1 ô ghép đôi + 4 ô độc thân (= 4e độc thân); tạo Fe²⁺ luôn rút 2e ở 4s trước!
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const CH1_TRAPS = [
  {
    id: 1,
    neutralTitle: 'Thử thách Bẫy 1 · Thành phần hạt nhân nguyên tử',
    trapName: 'Bẫy 1 · Tưởng mọi hạt nhân nguyên tử đều có neutron',
    prompt: 'Phát biểu nào sau đây đúng về hạt nhân của mọi nguyên tử hóa học?',
    options: [
      'Hạt nhân của mọi nguyên tử đều bắt buộc chứa cả proton và neutron.',
      'Hạt nhân nguyên tử protium (¹H) chỉ gồm 1 proton và không có neutron nào.',
      'Trong mọi nguyên tử trung hòa, số neutron luôn bằng số proton.',
    ],
    ans: 1,
    wrongBelief: 'Nghĩ rằng hạt nhân nguyên tử nào cũng luôn có đủ 2 loại hạt proton và neutron.',
    coreTruth: 'Đồng vị phổ biến nhất của hydrogen là ¹H (Z = 1, A = 1) có N = A − Z = 0, nên hạt nhân chỉ có 1 proton và KHÔNG có neutron.',
    keyRule: '¹H: p = 1, e = 1, n = 0 (ngoại lệ duy nhất không có neutron)',
    diagramKey: 'dongvi',
  },
  {
    id: 2,
    neutralTitle: 'Thử thách Bẫy 2 · Viết cấu hình Fe & cation Fe²⁺',
    trapName: 'Bẫy 2 · Nhầm thứ tự mức năng lượng (4s → 3d) với cấu hình (3d → 4s) & rút e tạo ion',
    prompt: 'Cấu hình electron đúng của nguyên tử Fe (Z = 26) và cation Fe²⁺ lần lượt là:',
    options: [
      'Fe: [Ar] 4s² 3d⁶ và Fe²⁺: [Ar] 3d⁴ 4s².',
      'Fe: [Ar] 3d⁶ 4s² và Fe²⁺: [Ar] 3d⁶.',
      'Fe: [Ar] 3d⁸ và Fe²⁺: [Ar] 3d⁶.',
    ],
    ans: 1,
    wrongBelief: 'Điền 4s trước 3d rồi rút luôn 2e ở 3d (cắt đuôi 3d⁶ → 3d⁴ 4s²) khi tạo Fe²⁺.',
    coreTruth: 'Thứ tự điền e là 4s → 3d, nhưng viết cấu hình phải xếp theo lớp (3d trước 4s) và khi nhường e tạo cation phải rút từ lớp ngoài cùng 4s trước.',
    keyRule: 'Fe (26): [Ar] 3d⁶ 4s² → −2e (ở 4s) → Fe²⁺: [Ar] 3d⁶ → −1e (ở 3d) → Fe³⁺: [Ar] 3d⁵',
    diagramKey: 'muc',
  },
  {
    id: 3,
    neutralTitle: 'Thử thách Bẫy 3 · Cấu hình nguyên tử Cr (Z=24) và Cu (Z=29)',
    trapName: 'Bẫy 3 · Quên ngoại lệ bán bão hòa (3d⁵ 4s¹) & bão hòa sớm (3d¹⁰ 4s¹)',
    prompt: 'Cấu hình electron ở trạng thái cơ bản của nguyên tử Cr (Z = 24) và Cu (Z = 29) lần lượt là:',
    options: [
      'Cr: [Ar] 3d⁴ 4s² và Cu: [Ar] 3d⁹ 4s².',
      'Cr: [Ar] 3d⁵ 4s¹ và Cu: [Ar] 3d¹⁰ 4s¹.',
      'Cr: [Ar] 3d⁶ và Cu: [Ar] 3d¹⁰ 4s².',
    ],
    ans: 1,
    wrongBelief: 'Viết theo quy tắc chung 3d⁴ 4s² (Cr) và 3d⁹ 4s² (Cu) mà quên hiệu ứng bền bán bão hòa d⁵ và bão hòa d¹⁰.',
    coreTruth: '1 electron từ 4s chuyển sang 3d giúp phân lớp 3d đạt trạng thái bền bán bão hòa (3d⁵ ở Cr) và bão hòa (3d¹⁰ ở Cu).',
    keyRule: 'Cr (Z = 24): [Ar] 3d⁵ 4s¹ (6e độc thân) · Cu (Z = 29): [Ar] 3d¹⁰ 4s¹ (1e độc thân)',
    diagramKey: 'hund',
  },
  {
    id: 4,
    neutralTitle: 'Thử thách Bẫy 4 · Tính % khối lượng đồng vị trong hợp chất',
    trapName: 'Bẫy 4 · Quên nhân % số nguyên tử hoặc chia nhầm số khối thay vì Ā',
    prompt: 'Chlorine có 2 đồng vị ³⁵Cl (75%) và ³⁷Cl (25%), Ā(Cl) = 35,5. Công thức đúng tính % khối lượng đồng vị ³⁵Cl trong phân tử HCl (H = 1) là:',
    options: [
      '(35 / (35 + 1)) × 100%',
      '(35 × 0,75 / (1 + 35,5)) × 100%',
      '(35,5 × 0,75 / (1 + 35)) × 100%',
    ],
    ans: 1,
    wrongBelief: 'Quên nhân tỉ lệ phần trăm số nguyên tử (0,75) của ³⁵Cl hoặc lấy mẫu số M = 1 + 35 thay vì dùng nguyên tử khối trung bình Ā = 35,5.',
    coreTruth: 'Trong 1 mol HCl có 0,75 mol nguyên tử ³⁵Cl (khối lượng 35 × 0,75 g) trên tổng khối lượng phân tử trung bình M(HCl) = 1 + 35,5 = 36,5 g.',
    keyRule: '%m(đồng vị X trong hợp chất) = (số NT X × A_đv × x%) / M_trung_bình × 100%',
  },
];

export function Ch1AtomicTrapsPanel({ soundEnabled = true, onGoStage }) {
  return (
    <InteractiveTrapsGrid
      testId="ch1-traps-panel"
      eyebrow="Chặng 3 · 4 Bẫy kinh điển Chương 1 (Cấu tạo nguyên tử)"
      heading="Thử thách né 4 lỗi sai học sinh hay mất điểm nhất ở Chương 1"
      traps={CH1_TRAPS}
      soundEnabled={soundEnabled}
      backLabel="← Quay lại Chặng 1–2: Lý thuyết & Ví dụ"
      nextLabel="Sang Chặng 4: Thực hành Ô lượng tử →"
      onBack={onGoStage ? () => onGoStage('ch1_guide') : null}
      onNext={onGoStage ? () => onGoStage('ao') : null}
    />
  );
}

/* ==================== CHƯƠNG 2: BẢNG TUẦN HOÀN ==================== */

export function Ch2PeriodicStepsPanel({ soundEnabled = true, onGoStage }) {
  const [sOxide, setSOxide] = useState('');
  const [sHydride, setSHydride] = useState('');
  const [sStatus, setSStatus] = useState(null);

  const [feGroup, setFeGroup] = useState('');
  const [feStatus, setFeStatus] = useState(null);

  return (
    <div data-testid="ch2-steps-panel" className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-5 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div>
          <div className="text-xs font-extrabold uppercase tracking-wider text-[#E84A27]">
            Chặng 2 · Quy trình giải &amp; Ví dụ từng bước · Chương 2: Bảng tuần hoàn
          </div>
          <div className="text-[15px] sm:text-base font-black text-[#1B263B]">
            Từ Cấu hình e → Vị trí (Ô, Chu kì, Nhóm A/B) → Oxide cao nhất, HC khí với H &amp; Tính Acid–Base
          </div>
        </div>
        {onGoStage && (
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => {
                playSound('click', soundEnabled);
                onGoStage('ch2_theory');
              }}
              className="px-3 py-1.5 rounded-xl text-xs font-bold border border-slate-200 bg-slate-50 text-[#1B263B] cursor-pointer"
            >
              ← Chặng 1: Lý thuyết
            </button>
            <button
              type="button"
              onClick={() => {
                playSound('click', soundEnabled);
                onGoStage('ch2_traps');
              }}
              className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-[#1B263B] text-white cursor-pointer"
            >
              Sang Chặng 3: Bẫy hay gặp (4) →
            </button>
          </div>
        )}
      </div>

      {/* Quy trình 4 bước */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-2.5">
        {[
          { n: 'Bước 1', t: 'Viết cấu hình e', d: 'Sắp xếp theo lớp (3d trước 4s) để đếm chính xác số lớp và số e hóa trị.' },
          { n: 'Bước 2', t: 'Chốt Ô · Chu kì · Nhóm', d: 'STT ô = Z; STT chu kì = số lớp e; Nhóm A (s, p): e lớp ngoài; Nhóm B (d): tổng (n−1)d + ns.' },
          { n: 'Bước 3', t: 'Lập Oxide & HC khí với H', d: 'Nhóm nA → hóa trị cao nhất với O = n; phi kim (IVA–VIIA) có hóa trị với H = 8 − n.' },
          { n: 'Bước 4', t: 'So sánh Acid – Base', d: 'Cùng CK (→): Base giảm, Acid tăng. Cùng nhóm A (↓): Base tăng, Acid oxo giảm.' },
        ].map((st) => (
          <div key={st.n} className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-1">
            <span className="inline-block px-2 py-0.5 rounded-md bg-[#1B263B] text-amber-300 text-xs font-black">{st.n}</span>
            <div className="font-extrabold text-[#1B263B]">{st.t}</div>
            <p className="text-[13px] text-slate-600 leading-relaxed">{st.d}</p>
          </div>
        ))}
      </div>

      {/* 2 ví dụ tương tác */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 space-y-3">
          <span className="inline-block px-2.5 py-0.5 rounded-lg bg-orange-50 text-[#E84A27] border border-orange-200 text-xs font-extrabold">
            Ví dụ 1 · Phi kim nhóm A: Sulfur (S, Z = 16)
          </span>
          <div className="rounded-xl bg-white border border-slate-200 p-3 text-[13.5px] space-y-1">
            <div><b>Cấu hình e:</b> <span className="font-mono font-bold">1s² 2s² 2p⁶ 3s² 3p⁴</span> (3 lớp, 6e lớp ngoài, nguyên tố p).</div>
            <div><b>Vị trí:</b> Ô số <b>16</b> · Chu kì <b>3</b> · Nhóm <b>VIA</b>.</div>
            <div><b>Quy tắc tổng hóa trị:</b> Hóa trị O (= VI) + Hóa trị H (= II) = <b>8</b>.</div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div className="space-y-1.5">
              <div className="text-xs font-extrabold text-[#1B263B]">Oxide cao nhất của S:</div>
              <div className="flex gap-1.5">
                {['SO₂', 'SO₃', 'S₂O₅'].map((f) => (
                  <button
                    key={f}
                    type="button"
                    data-testid={`ch2-ex1-ox-${f}`}
                    onClick={() => {
                      setSOxide(f);
                      setSStatus(null);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border-2 cursor-pointer ${
                      sOxide === f ? 'bg-[#1B263B] text-white border-[#1B263B]' : 'bg-white border-slate-200'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-1.5">
              <div className="text-xs font-extrabold text-[#1B263B]">Hợp chất khí với H:</div>
              <div className="flex gap-1.5">
                {['H₂S', 'H₄S', 'HS'].map((f) => (
                  <button
                    key={f}
                    type="button"
                    data-testid={`ch2-ex1-hy-${f}`}
                    onClick={() => {
                      setSHydride(f);
                      setSStatus(null);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border-2 cursor-pointer ${
                      sHydride === f ? 'bg-[#1B263B] text-white border-[#1B263B]' : 'bg-white border-slate-200'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            type="button"
            data-testid="ch2-ex1-check"
            onClick={() => {
              const ok = sOxide === 'SO₃' && sHydride === 'H₂S';
              setSStatus(ok ? 'ok' : 'wrong');
              playSound(ok ? 'correct' : 'wrong', soundEnabled);
            }}
            className="bg-[#E84A27] text-white font-bold px-4 py-2 rounded-xl text-xs cursor-pointer inline-flex items-center gap-1.5"
          >
            <Check className="w-3.5 h-3.5" /> Kiểm tra Ví dụ 1
          </button>

          {sStatus === 'ok' && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-300 px-3 py-2 text-xs font-bold text-emerald-900">
              ✓ Chính xác! SO₃ (hydroxide H₂SO₄ là acid mạnh hơn H₃PO₄ nhưng yếu hơn HClO₄ cùng chu kì 3) và H₂S.
            </div>
          )}
          {sStatus === 'wrong' && (
            <div className="rounded-xl bg-red-50 border border-red-300 px-3 py-2 text-xs font-bold text-red-900">
              ✗ Nhóm VIA có hóa trị cao nhất với O là VI (SO₃) và hóa trị với H là 8 − 6 = II (H₂S)!
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 space-y-3">
          <span className="inline-block px-2.5 py-0.5 rounded-lg bg-sky-50 text-sky-800 border border-sky-200 text-xs font-extrabold">
            Ví dụ 2 · Kim loại chuyển tiếp nhóm B: Iron (Fe, Z = 26)
          </span>
          <div className="rounded-xl bg-white border border-slate-200 p-3 text-[13.5px] space-y-1">
            <div><b>Cấu hình e:</b> <span className="font-mono font-bold">[Ar] 3d⁶ 4s²</span> (e cuối cùng điền vào phân lớp 3d → nguyên tố d).</div>
            <div><b>Quy tắc nhóm B:</b> Tổng số e hóa trị = 6 (ở 3d) + 2 (ở 4s) = <b>8</b>.</div>
            <div><b>Bẫy cần né:</b> Nhìn thấy 4s² ở ngoài cùng rồi kết luận vội nhóm IIA là sai!</div>
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-extrabold text-[#1B263B]">Chọn vị trí nhóm đúng của Fe (Z = 26):</div>
            <div className="flex flex-wrap gap-1.5">
              {['Nhóm IIA', 'Nhóm VIB', 'Nhóm VIIIB'].map((g) => (
                <button
                  key={g}
                  type="button"
                  data-testid={`ch2-ex2-grp-${g}`}
                  onClick={() => {
                    setFeGroup(g);
                    setFeStatus(null);
                  }}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border-2 cursor-pointer ${
                    feGroup === g ? 'bg-[#1B263B] text-white border-[#1B263B]' : 'bg-white border-slate-200'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            data-testid="ch2-ex2-check"
            onClick={() => {
              const ok = feGroup === 'Nhóm VIIIB';
              setFeStatus(ok ? 'ok' : 'wrong');
              playSound(ok ? 'correct' : 'wrong', soundEnabled);
            }}
            className="bg-[#E84A27] text-white font-bold px-4 py-2 rounded-xl text-xs cursor-pointer inline-flex items-center gap-1.5"
          >
            <Check className="w-3.5 h-3.5" /> Kiểm tra Ví dụ 2
          </button>

          {feStatus === 'ok' && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-300 px-3 py-2 text-xs font-bold text-emerald-900">
              ✓ Chuẩn xác! Fe (Z = 26) thuộc Ô 26 · Chu kì 4 · Nhóm VIIIB (x + y = 8 ∈ {'{8, 9, 10}'}).
            </div>
          )}
          {feStatus === 'wrong' && (
            <div className="rounded-xl bg-red-50 border border-red-300 px-3 py-2 text-xs font-bold text-red-900">
              ✗ Fe có phân lớp 3d chưa bão hòa (3d⁶ 4s²) nên thuộc nhóm B với tổng e hóa trị 6 + 2 = 8 → Nhóm VIIIB!
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const CH2_TRAPS = [
  {
    id: 1,
    neutralTitle: 'Thử thách Bẫy 1 · Vị trí của Helium (He, Z = 2)',
    trapName: 'Bẫy 1 · Nhầm He (1s²) vào nhóm IIA',
    prompt: 'Nguyên tố Helium có cấu hình electron 1s² (2 electron lớp ngoài cùng). He thuộc vị trí nào trong Bảng tuần hoàn?',
    options: [
      'Chu kì 1, nhóm IIA vì có 2 electron lớp ngoài cùng.',
      'Chu kì 1, nhóm VIIIA (khí hiếm) dù là nguyên tố họ s.',
      'Chu kì 2, nhóm VIIIA.',
    ],
    ans: 1,
    wrongBelief: 'Áp dụng máy móc "số e lớp ngoài cùng = số thứ tự nhóm A" nên xếp He vào nhóm IIA.',
    coreTruth: 'Lớp thứ nhất (K) chỉ chứa tối đa 2e, nên 1s² của He đã bão hòa bền vững hoàn toàn như các khí hiếm khác → xếp vào nhóm VIIIA.',
    keyRule: 'He (Z = 2, 1s²): nguyên tố họ s, Chu kì 1, Nhóm VIIIA',
  },
  {
    id: 2,
    neutralTitle: 'Thử thách Bẫy 2 · Nguyên tố kết thúc bằng 4s¹ hoặc 4s²',
    trapName: 'Bẫy 2 · Tưởng có lớp ngoài cùng 4s¹/4s² thì chắc chắn thuộc nhóm IA / IIA',
    prompt: 'Nguyên tử nguyên tố X có cấu hình [Ar] 3d¹⁰ 4s¹ (Z = 29). Vị trí đúng của X là:',
    options: [
      'Chu kì 4, nhóm IA vì có 1 electron ở lớp ngoài cùng 4s¹.',
      'Chu kì 4, nhóm IB vì là nguyên tố họ d có tổng e hóa trị 10 + 1 = 11.',
      'Chu kì 4, nhóm VIIIB.',
    ],
    ans: 1,
    wrongBelief: 'Chỉ nhìn lớp ngoài cùng 4s¹ hoặc 4s² mà quên kiểm tra phân lớp sát ngoài cùng (n−1)d của nguyên tố khối d.',
    coreTruth: 'Với nguyên tố khối d như Cr (3d⁵ 4s¹ → VIB), Fe (3d⁶ 4s² → VIIIB), Cu (3d¹⁰ 4s¹ → IB), Zn (3d¹⁰ 4s² → IIB) đều thuộc nhóm B, KHÔNG phải nhóm IA/IIA.',
    keyRule: '(n−1)dˣ nsʸ: x+y = 3..7 → IIIB..VIIB · 8,9,10 → VIIIB · 11 → IB · 12 → IIB',
  },
  {
    id: 3,
    neutralTitle: 'Thử thách Bẫy 3 · So sánh bán kính các ion đẳng electron',
    trapName: 'Bẫy 3 · Xếp ngược bán kính dãy ion đẳng 10e (Al³⁺, Mg²⁺, Na⁺, F⁻, O²⁻)',
    prompt: 'Các ion O²⁻ (Z=8), F⁻ (Z=9), Na⁺ (Z=11), Mg²⁺ (Z=12), Al³⁺ (Z=13) đều có 10 electron. Chiều TĂNG DẦN bán kính ion đúng là:',
    options: [
      'O²⁻ < F⁻ < Na⁺ < Mg²⁺ < Al³⁺ (vì Z tăng dần).',
      'Al³⁺ < Mg²⁺ < Na⁺ < F⁻ < O²⁻ (cùng 10e, Z càng lớn hút vỏ càng co nhỏ).',
      'Bằng nhau vì cùng có 2 lớp electron và 10 electron.',
    ],
    ans: 1,
    wrongBelief: 'Tưởng Z càng lớn hoặc cùng số electron thì bán kính càng lớn / bằng nhau.',
    coreTruth: 'Khi cùng số lớp và số electron (đẳng electron), điện tích hạt nhân Z⁺ càng lớn sẽ kéo mạnh lớp vỏ electron về tâm làm bán kính càng co nhỏ.',
    keyRule: 'Đẳng 10e: r(Al³⁺) < r(Mg²⁺) < r(Na⁺) < r(F⁻) < r(O²⁻) < r(N³⁻)',
    diagramKey: 'bankinh_ion',
  },
  {
    id: 4,
    neutralTitle: 'Thử thách Bẫy 4 · Hai nguyên tố cùng nhóm A ở 2 chu kì liên tiếp',
    trapName: 'Bẫy 4 · Chỉ nhớ ΔZ = 8 mà quên xét ΔZ = 18 hoặc 32',
    prompt: 'Hai nguyên tố A và B thuộc cùng một nhóm A và ở hai chu kì liên tiếp, có tổng Z_A + Z_B = 52. Giá trị hiệu số hiệu nguyên tử ΔZ = Z_B − Z_A cần xét là:',
    options: [
      'Chỉ có duy nhất trường hợp ΔZ = 8.',
      'Phải xét cả trường hợp ΔZ = 8 (CK 2–3) và ΔZ = 18 (CK 3–4, 4–5); ở đây ΔZ = 18 cho Z_A = 17 (Cl) và Z_B = 35 (Br).',
      'Luôn lấy ΔZ = 10.',
    ],
    ans: 1,
    wrongBelief: 'Mặc định 2 nguyên tố cùng nhóm A ở 2 chu kì liên tiếp luôn hơn kém nhau 8 đơn vị (Z_B − Z_A = 8).',
    coreTruth: 'Nếu thử ΔZ = 8 với Z_A + Z_B = 52 ra Z_A = 22 (Ti, nhóm IVB — loại!) và Z_B = 30 (Zn, nhóm IIB — loại!). Phải thử ΔZ = 18 mới ra đúng cặp nhóm VIIA: Cl (17) và Br (35).',
    keyRule: 'Cùng nhóm A, 2 chu kì liên tiếp: ΔZ ∈ {2 (H–Li), 8, 18, 32} — luôn thử lại nhóm A!',
  },
];

export function Ch2PeriodicTrapsPanel({ soundEnabled = true, onGoStage }) {
  return (
    <InteractiveTrapsGrid
      testId="ch2-traps-panel"
      eyebrow="Chặng 3 · 4 Bẫy kinh điển Chương 2 (Bảng tuần hoàn)"
      heading="Thử thách né 4 chiếc bẫy phổ biến nhất ở Chương 2"
      traps={CH2_TRAPS}
      soundEnabled={soundEnabled}
      backLabel="← Quay lại Chặng 2: Quy trình giải mẫu"
      nextLabel="Sang Chặng 4: Luyện 28 thử thách BTH →"
      onBack={onGoStage ? () => onGoStage('ch2_steps') : null}
      onNext={onGoStage ? () => onGoStage('practice') : null}
    />
  );
}

/* ==================== CHƯƠNG 3: LIÊN KẾT HÓA HỌC ==================== */

export function Ch3BondingStepsPanel({ soundEnabled = true, onGoStage }) {
  const [dxAnswers, setDxAnswers] = useState({ cl2: '', hcl: '', nacl: '' });
  const [dxChecked, setDxChecked] = useState(false);

  const [bpOrder, setBpOrder] = useState([]);
  const [bpChecked, setBpChecked] = useState(false);

  const dxOk = dxAnswers.cl2 === 'np' && dxAnswers.hcl === 'p' && dxAnswers.nacl === 'ion';
  const bpPool = ['CH₄', 'C₃H₈', 'C₂H₅OH', 'H₂O'];
  const bpExpected = ['CH₄', 'C₃H₈', 'C₂H₅OH', 'H₂O'];
  const bpOk = bpOrder.length === 4 && bpOrder.every((x, i) => x === bpExpected[i]);

  return (
    <div data-testid="ch3-steps-panel" className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-5 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div>
          <div className="text-xs font-extrabold uppercase tracking-wider text-[#E84A27]">
            Chặng 2 · Quy trình giải &amp; Thực hành từng bước · Chương 3: Liên kết hóa học
          </div>
          <div className="text-[15px] sm:text-base font-black text-[#1B263B]">
            Xác định loại liên kết theo Δχ &amp; Phễu 3 tầng so sánh nhiệt độ sôi
          </div>
        </div>
        {onGoStage && (
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => {
                playSound('click', soundEnabled);
                onGoStage('theory');
              }}
              className="px-3 py-1.5 rounded-xl text-xs font-bold border border-slate-200 bg-slate-50 text-[#1B263B] cursor-pointer"
            >
              ← Chặng 1: Lý thuyết
            </button>
            <button
              type="button"
              onClick={() => {
                playSound('click', soundEnabled);
                onGoStage('ch3_traps');
              }}
              className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-[#1B263B] text-white cursor-pointer"
            >
              Sang Chặng 3: Bẫy hay gặp (4) →
            </button>
          </div>
        )}
      </div>

      {/* Thang Δχ & Phễu 3 tầng */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Ví dụ 1: Δχ */}
        <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 space-y-3">
          <span className="inline-block px-2.5 py-0.5 rounded-lg bg-orange-50 text-[#E84A27] border border-orange-200 text-xs font-extrabold">
            Ví dụ 1 · Phân loại liên kết theo hiệu độ âm điện Δχ
          </span>
          <div className="grid grid-cols-3 gap-1.5 text-center text-xs font-bold">
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-2 text-emerald-900">
              <div className="font-mono font-black">0 ≤ Δχ &lt; 0,4</div>
              <div>CHT không phân cực</div>
            </div>
            <div className="rounded-xl bg-sky-50 border border-sky-200 p-2 text-sky-900">
              <div className="font-mono font-black">0,4 ≤ Δχ &lt; 1,7</div>
              <div>CHT phân cực</div>
            </div>
            <div className="rounded-xl bg-amber-50 border border-amber-300 p-2 text-amber-950">
              <div className="font-mono font-black">Δχ ≥ 1,7</div>
              <div>Liên kết ion</div>
            </div>
          </div>
          <div className="text-xs text-slate-600 font-semibold">
            Dữ kiện: χ(Na) = 0,93 · χ(H) = 2,20 · χ(Cl) = 3,16. Hãy phân loại 3 chất sau:
          </div>

          <div className="space-y-2">
            {[
              { id: 'cl2', label: 'Cl₂ (Δχ = 3,16 − 3,16 = 0)' },
              { id: 'hcl', label: 'HCl (Δχ = 3,16 − 2,20 = 0,96)' },
              { id: 'nacl', label: 'NaCl (Δχ = 3,16 − 0,93 = 2,23)' },
            ].map((row) => (
              <div key={row.id} className="flex flex-wrap items-center justify-between gap-2 bg-white border border-slate-200 rounded-xl px-3 py-2">
                <span className="font-mono font-bold text-xs text-[#1B263B]">{row.label}</span>
                <select
                  aria-label={row.label}
                  data-testid={`ch3-dx-${row.id}`}
                  value={dxAnswers[row.id]}
                  onChange={(e) => {
                    setDxAnswers((p) => ({ ...p, [row.id]: e.target.value }));
                    setDxChecked(false);
                  }}
                  className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-bold text-[#1B263B] bg-slate-50"
                >
                  <option value="">-- Chọn loại LK --</option>
                  <option value="np">CHT không phân cực</option>
                  <option value="p">CHT phân cực</option>
                  <option value="ion">Liên kết ion</option>
                </select>
              </div>
            ))}
          </div>

          <button
            type="button"
            data-testid="ch3-dx-check"
            onClick={() => {
              setDxChecked(true);
              playSound(dxOk ? 'correct' : 'wrong', soundEnabled);
            }}
            className="bg-[#E84A27] text-white font-bold px-4 py-2 rounded-xl text-xs cursor-pointer inline-flex items-center gap-1.5"
          >
            <Check className="w-3.5 h-3.5" /> Kiểm tra Ví dụ 1
          </button>

          {dxChecked && (
            <div className={`rounded-xl px-3 py-2 text-xs font-bold border ${dxOk ? 'bg-emerald-50 border-emerald-300 text-emerald-900' : 'bg-red-50 border-red-300 text-red-900'}`}>
              {dxOk
                ? '✓ Chính xác! Cl₂ (0 → không phân cực), HCl (0,96 → phân cực), NaCl (2,23 → ion).'
                : '✗ Kiểm tra lại mốc 0,4 và 1,7 cho 3 giá trị Δχ = 0; 0,96; 2,23 nhé!'}
            </div>
          )}
        </div>

        {/* Ví dụ 2: Phễu so sánh t° sôi */}
        <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 space-y-3">
          <span className="inline-block px-2.5 py-0.5 rounded-lg bg-sky-50 text-sky-800 border border-sky-200 text-xs font-extrabold">
            Ví dụ 2 · Phễu 3 tầng so sánh nhiệt độ sôi (t°s)
          </span>
          <div className="rounded-xl bg-white border border-slate-200 p-3 text-[13px] space-y-1 text-slate-700">
            <div><b>Tầng 1:</b> Có <b>liên kết hydrogen</b> (H–F, O–H, N–H) → t° sôi cao vượt trội.</div>
            <div><b>Tầng 2:</b> Không có LK hydrogen → so <b>tương tác van der Waals</b> (M &amp; số e tăng → t°s tăng).</div>
            <div><b>Tầng 3:</b> Đồng phân cùng M → mạch thẳng có diện tích tiếp xúc lớn hơn mạch nhánh (<b>pentane 36,1 °C &gt; neopentane 9,5 °C</b>).</div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-extrabold text-[#1B263B]">
              Bấm chọn lần lượt 4 chất theo chiều TĂNG DẦN nhiệt độ sôi:
            </div>
            <div className="flex flex-wrap gap-1.5">
              {bpPool.map((chem) => {
                const chosen = bpOrder.includes(chem);
                return (
                  <button
                    key={chem}
                    type="button"
                    disabled={chosen}
                    data-testid={`ch3-bp-pick-${chem}`}
                    onClick={() => {
                      setBpOrder((p) => [...p, chem]);
                      setBpChecked(false);
                      playSound('click', soundEnabled);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border-2 transition ${
                      chosen
                        ? 'bg-slate-200 text-slate-400 border-slate-200 cursor-not-allowed'
                        : 'bg-white text-[#1B263B] border-slate-300 hover:border-[#E84A27] cursor-pointer'
                    }`}
                  >
                    {chem}
                  </button>
                );
              })}
            </div>
            <div className="rounded-xl bg-white border border-slate-200 px-3 py-2 text-xs font-mono font-bold text-[#1B263B] min-h-[36px] flex items-center justify-between gap-2">
              <span>{bpOrder.length ? bpOrder.join(' < ') : 'Chưa chọn chất nào...'}</span>
              {bpOrder.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setBpOrder([]);
                    setBpChecked(false);
                  }}
                  className="text-[#E84A27] hover:underline font-sans cursor-pointer"
                >
                  Xóa chọn
                </button>
              )}
            </div>
          </div>

          <button
            type="button"
            data-testid="ch3-bp-check"
            onClick={() => {
              setBpChecked(true);
              playSound(bpOk ? 'correct' : 'wrong', soundEnabled);
            }}
            className="bg-[#E84A27] text-white font-bold px-4 py-2 rounded-xl text-xs cursor-pointer inline-flex items-center gap-1.5"
          >
            <Check className="w-3.5 h-3.5" /> Kiểm tra Ví dụ 2
          </button>

          {bpChecked && (
            <div className={`rounded-xl px-3 py-2 text-xs font-bold border ${bpOk ? 'bg-emerald-50 border-emerald-300 text-emerald-900' : 'bg-red-50 border-red-300 text-red-900'}`}>
              {bpOk
                ? '✓ Chính xác! CH₄ (−164 °C) < C₃H₈ (−42 °C, tăng vdW) < C₂H₅OH (+78,3 °C, có 1 nhóm –OH) < H₂O (+100 °C, mạng 4 LK hydrogen).'
                : '✗ Chưa đúng — xếp 2 alkane không có LK hydrogen trước (CH₄ < C₃H₈), rồi tới C₂H₅OH < H₂O!'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const CH3_TRAPS = [
  {
    id: 1,
    neutralTitle: 'Thử thách Bẫy 1 · Liên kết phân cực vs Phân tử phân cực',
    trapName: 'Bẫy 1 · Tưởng có liên kết CHT phân cực thì cả phân tử chắc chắn phân cực',
    prompt: 'Các phân tử CO₂ (O=C=O thẳng), BF₃ (tam giác phẳng), CCl₄ (tứ diện đều) có đặc điểm nào sau đây?',
    options: [
      'Đều là phân tử phân cực mạnh vì chứa các liên kết CHT phân cực.',
      'Liên kết bên trong phân cực nhưng cả phân tử KHÔNG phân cực do cấu trúc đối xứng triệt tiêu lực kéo.',
      'Đều là hợp chất ion nên không phân cực.',
    ],
    ans: 1,
    wrongBelief: 'Thấy Δχ(C–O) = 0,89 hay Δχ(C–Cl) = 0,61 > 0,4 rồi kết luận ngay phân tử CO₂, CCl₄ phân cực.',
    coreTruth: 'Tính phân cực của cả phân tử phụ thuộc tổng hợp các vectơ lực kéo: CO₂ (thẳng), BF₃ (phẳng), CCl₄ (tứ diện đều) đối xứng hoàn toàn nên F_tổng = 0 → phân tử KHÔNG phân cực.',
    keyRule: 'Liên kết phân cực + Cấu trúc đối xứng (CO₂, BF₃, CCl₄) ⇒ Phân tử KHÔNG phân cực',
  },
  {
    id: 2,
    neutralTitle: 'Thử thách Bẫy 2 · Khả năng tạo liên kết hydrogen của HCl vs NH₃',
    trapName: 'Bẫy 2 · Tưởng HCl tạo được liên kết hydrogen như NH₃ vì χ(Cl) > χ(N)',
    prompt: 'Mặc dù độ âm điện χ(Cl) = 3,16 lớn hơn χ(N) = 3,04, vì sao NH₃ tạo được liên kết hydrogen mạnh còn HCl thì KHÔNG?',
    options: [
      'Vì HCl là phân tử không phân cực.',
      'Vì nguyên tử Cl có kích thước lớn (3 lớp e), mật độ điện tích âm loãng nên không đủ lực hút tĩnh điện tạo liên kết hydrogen.',
      'Vì nguyên tử Cl không còn cặp electron tự do.',
    ],
    ans: 1,
    wrongBelief: 'Chỉ nhìn độ âm điện lớn hơn mà quên điều kiện kích thước nguyên tử nhỏ (chỉ F, O, N ở chu kì 2 thỏa mãn).',
    coreTruth: 'Điều kiện tạo liên kết hydrogen cần nguyên tử có độ âm điện lớn VÀ kích thước nhỏ (chỉ gặp ở F, O, N). Cl ở chu kì 3 có bán kính lớn nên mật độ điện tích âm nhỏ → t°s(HCl) = −85 °C thấp hơn hẳn NH₃ (−33 °C).',
    keyRule: 'Chỉ H gắn trực tiếp vào F, O, N mới tạo liên kết hydrogen mạnh',
    diagramKey: 'nuoc',
  },
  {
    id: 3,
    neutralTitle: 'Thử thách Bẫy 3 · Tính dẫn điện của tinh thể ion NaCl',
    trapName: 'Bẫy 3 · Tưởng tinh thể ion NaCl rắn dẫn điện tốt',
    prompt: 'Trạng thái nào sau đây của muối ăn (NaCl) KHÔNG dẫn được điện?',
    options: [
      'Tinh thể NaCl ở trạng thái rắn khan.',
      'NaCl ở trạng thái nóng chảy.',
      'Dung dịch NaCl hòa tan trong nước.',
    ],
    ans: 0,
    wrongBelief: 'Thấy NaCl chứa ion Na⁺ và Cl⁻ nên tưởng ở trạng thái rắn nó cũng dẫn điện.',
    coreTruth: 'Ở trạng thái rắn, các ion Na⁺ và Cl⁻ bị giữ chặt tại các nút mạng tinh thể, không chuyển động tự do được nên KHÔNG dẫn điện. Khi nóng chảy hoặc tan trong nước, các ion tách rời di chuyển tự do mới dẫn điện tốt.',
    keyRule: 'Tinh thể ion rắn: KHÔNG dẫn điện · Nóng chảy / Dung dịch: Dẫn điện tốt',
    diagramKey: 'gion',
  },
  {
    id: 4,
    neutralTitle: 'Thử thách Bẫy 4 · Đếm số liên kết σ và π trong phân tử',
    trapName: 'Bẫy 4 · Đếm nhầm liên kết đôi thành 2π hoặc liên kết ba thành 3π',
    prompt: 'Phân tử acetylene (H–C≡C–H) có tổng số liên kết σ và liên kết π lần lượt là:',
    options: [
      '2 liên kết σ và 3 liên kết π.',
      '3 liên kết σ và 2 liên kết π.',
      '5 liên kết σ và 0 liên kết π.',
    ],
    ans: 1,
    wrongBelief: 'Đếm cả 3 gạch trong C≡C đều là liên kết π (hoặc quên 1 lõi σ trong mỗi liên kết bội).',
    coreTruth: 'Mỗi liên kết đơn = 1σ; mỗi liên kết đôi = 1σ + 1π; mỗi liên kết ba = 1σ + 2π. Trong H–C≡C–H có 2 liên kết đơn C–H (2σ) và 1 liên kết ba C≡C (1σ + 2π) ⇒ tổng 3σ + 2π.',
    keyRule: 'Đơn: 1σ · Đôi: 1σ + 1π · Ba: 1σ + 2π (mọi liên kết giữa 2 NT chỉ có đúng 1 lõi σ)',
  },
];

export function Ch3BondingTrapsPanel({ soundEnabled = true, onGoStage }) {
  return (
    <InteractiveTrapsGrid
      testId="ch3-traps-panel"
      eyebrow="Chặng 3 · 4 Bẫy kinh điển Chương 3 (Liên kết hóa học)"
      heading="Thử thách né 4 chiếc bẫy dễ nhầm nhất ở Chương 3"
      traps={CH3_TRAPS}
      soundEnabled={soundEnabled}
      backLabel="← Quay lại Chặng 2: Quy trình Δχ & t° sôi"
      nextLabel="Sang Chặng 4: Luyện bài tập Chương 3 →"
      onBack={onGoStage ? () => onGoStage('ch3_steps') : null}
      onNext={onGoStage ? () => onGoStage('practice') : null}
    />
  );
}

/* ==================== CHƯƠNG 4: PHẢN ỨNG OXI HÓA – KHỬ (4 BẪY BỔ SUNG) ==================== */

const CH4_TRAPS = [
  {
    id: 1,
    neutralTitle: 'Thử thách Bẫy 1 · Ngoại lệ số oxi hóa của H, O và Fe',
    trapName: 'Bẫy 1 · Quên ngoại lệ số oxi hóa (NaH, OF₂, H₂O₂, KO₂, Fe₃O₄)',
    prompt: 'Cặp chất và số oxi hóa xác định ĐÚNG hoàn toàn là:',
    options: [
      'Trong NaH: H là +1; trong OF₂: O là −2; trong H₂O₂: O là −2.',
      'Trong CaH₂: H là −1; trong OF₂: O là +2; trong Na₂O₂: O là −1; trong KO₂: O là −1/2; trong Fe₃O₄: Fe là +8/3.',
      'Trong KO₂: O là −2; trong Fe₃O₄: Fe là +3.',
    ],
    ans: 1,
    wrongBelief: 'Áp dụng máy móc lúc nào H cũng +1 và O cũng −2 cho cả hydride kim loại, peroxide, superoxide và OF₂.',
    coreTruth: 'Quy tắc chuẩn GDPT 2018 có 4 nhóm ngoại lệ hay thi: Hydride kim loại (NaH, CaH₂: H = −1); OF₂ (O = +2 vì F luôn −1); Peroxide (H₂O₂, Na₂O₂: O = −1); Superoxide (KO₂: O = −1/2) và số oxi hóa trung bình Fe₃O₄ (+8/3).',
    keyRule: 'NaH/CaH₂ (H = −1) · OF₂ (O = +2) · H₂O₂/Na₂O₂ (O = −1) · KO₂ (O = −1/2) · Fe₃O₄ (Fe = +8/3)',
    diagramKey: 'sooxi',
  },
  {
    id: 2,
    neutralTitle: 'Thử thách Bẫy 2 · Tự oxi hóa – khử vs Nội oxi hóa – khử',
    trapName: 'Bẫy 2 · Nhầm lẫn giữa Tự oxi hóa – khử và Nội oxi hóa – khử',
    prompt: 'Phản ứng nào sau đây là phản ứng NỘI oxi hóa – khử (không phải tự oxi hóa – khử)?',
    options: [
      'Cl₂ + 2NaOH → NaCl + NaClO + H₂O (chỉ có nguyên tố Cl thay đổi số oxi hóa).',
      '2KClO₃ → 2KCl + 3O₂↑ (Cl⁺⁵ giảm xuống Cl⁻¹ còn O⁻² tăng lên O⁰ trong cùng phân tử KClO₃).',
      '2NO₂ + 2NaOH → NaNO₂ + NaNO₃ + H₂O (chỉ có N⁺⁴ vừa tăng vừa giảm).',
    ],
    ans: 1,
    wrongBelief: 'Cứ thấy 1 chất tham gia phản ứng biến thành nhiều sản phẩm là gọi chung là tự oxi hóa – khử.',
    coreTruth: 'Tự oxi hóa – khử: CÙNG 1 nguyên tố vừa tăng vừa giảm số oxi hóa (Cl₂ + NaOH, NO₂ + H₂O). Nội oxi hóa – khử: 2 nguyên tố KHÁC NHAU trong cùng 1 phân tử đóng vai trò chất oxi hóa và chất khử (KClO₃, KNO₃, NH₄NO₃).',
    keyRule: 'Tự OXH–K: 1 nguyên tố (Cl⁰ → Cl⁻¹, Cl⁺¹) · Nội OXH–K: 2 nguyên tố khác nhau trong 1 chất (Cl⁺⁵, O⁻²)',
  },
  {
    id: 3,
    neutralTitle: 'Thử thách Bẫy 3 · Tỉ lệ phân tử HNO₃ / HCl làm môi trường',
    trapName: 'Bẫy 3 · Nhầm toàn bộ phân tử HNO₃ hoặc HCl đều là chất oxi hóa / chất khử',
    prompt: 'Trong phản ứng 3Cu + 8HNO₃ (loãng) → 3Cu(NO₃)₂ + 2NO↑ + 4H₂O, số phân tử HNO₃ đóng vai trò CHẤT OXI HÓA và CHẤT MÔI TRƯỜNG lần lượt là:',
    options: [
      '8 phân tử chất oxi hóa và 0 phân tử môi trường.',
      '2 phân tử chất oxi hóa (tạo 2NO) và 6 phân tử làm môi trường tạo muối Cu(NO₃)₂.',
      '6 phân tử chất oxi hóa và 2 phân tử làm môi trường.',
    ],
    ans: 1,
    wrongBelief: 'Lấy luôn hệ số tổng 8 của HNO₃ làm số phân tử đóng vai trò chất oxi hóa.',
    coreTruth: 'Chỉ những nguyên tử N⁺⁵ giảm xuống N⁺² (trong 2NO) mới đóng vai trò chất oxi hóa (= 2 phân tử). 6 gốc NO₃⁻ đi vào 3Cu(NO₃)₂ giữ nguyên N⁺⁵ là chất môi trường (tương tự 2KMnO₄ + 16HCl → 5Cl₂ có 10 HCl khử + 6 HCl môi trường).',
    keyRule: '3Cu + 8HNO₃ → 3Cu(NO₃)₂ + 2NO + 4H₂O ⇒ 2 HNO₃ oxi hóa (25%) · 6 HNO₃ môi trường (75%)',
  },
  {
    id: 4,
    neutralTitle: 'Thử thách Bẫy 4 · Tính tổng số electron nhường của quặng pyrite FeS₂',
    trapName: 'Bẫy 4 · Đếm sai số electron nhường của FeS₂ (11e, không phải 15e hay 7e)',
    prompt: 'Trong phản ứng đốt quặng pyrite sắt 4FeS₂ + 11O₂ → 2Fe₂O₃ + 8SO₂, mỗi phân tử FeS₂ nhường tổng cộng bao nhiêu electron?',
    options: [
      '15 electron (nhầm S trong FeS₂ có số oxi hóa −2).',
      '11 electron (coi cả phân tử FeS₂ = 0 → Fe⁺³ + 2S⁺⁴ + 11e; khớp 4 × 11e = 11 O₂ × 4e).',
      '7 electron (quên nhân chỉ số 2 của nguyên tử lưu huỳnh).',
    ],
    ans: 1,
    wrongBelief: 'Tưởng S luôn là −2 trong FeS₂ (hay quên nhân chỉ số 2 ở S₂) dẫn đến tính sai số e nhường thành 15e hoặc 7e.',
    coreTruth: 'Mẹo bảo toàn điện tích cả phân tử: FeS₂ (tổng = 0) → Fe⁺³ + 2S⁺⁴ + 11e (thực chất Fe⁺² → Fe⁺³ nhường 1e và 2S⁻¹ → 2S⁺⁴ nhường 10e, tổng 11e). Nhân chéo với O₂ + 4e → 2O⁻² ra ngay hệ số 4 FeS₂ và 11 O₂!',
    keyRule: 'FeS₂ (tổng 0) → Fe⁺³ + 2S⁺⁴ + 11e (×4) · O₂ + 4e → 2O⁻² (×11)',
  },
];

export function Ch4RedoxTrapsPanel({ soundEnabled = true, onGoStage }) {
  return (
    <InteractiveTrapsGrid
      testId="ch4-traps-panel"
      eyebrow="Chặng 3 · 4 Bẫy kinh điển Chương 4 (Phản ứng Oxi hóa – Khử)"
      heading="Thử thách né 4 lỗi sai hay gặp nhất khi xác định số oxi hóa & cân bằng e"
      traps={CH4_TRAPS}
      soundEnabled={soundEnabled}
      backLabel="← Quay lại Chặng 1–2: Lý thuyết Bài 15"
      nextLabel="Sang Chặng 4: 10 bài Đúng/Sai & TLN thực tế →"
      onBack={onGoStage ? () => onGoStage('lesson15') : null}
      onNext={onGoStage ? () => onGoStage('redox_realworld') : null}
    />
  );
}
