import React, { useState } from 'react';
import { RotateCcw, Sparkles } from '../Icons';
import { useSvgUid } from '../shared/ChemSvgPrimitives';
import { CHEM_INK } from '../../config/chemVisualPalette';

const SUPERSCRIPT_DIGITS = {
  '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴',
  '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹',
};

function toSup(num) {
  return String(num).replace(/\d/g, (d) => SUPERSCRIPT_DIGITS[d] || d);
}

export function formatIonSymbolFromDelta(baseSymbol, deltaE) {
  const clean = String(baseSymbol || '').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻+-]+$/g, '');
  if (!deltaE || deltaE === 0) return clean;
  const charge = -deltaE; // deltaE < 0 => cation (+); deltaE > 0 => anion (-)
  const absC = Math.abs(charge);
  if (charge > 0) return absC === 1 ? `${clean}⁺` : `${clean}${toSup(absC)}⁺`;
  return absC === 1 ? `${clean}⁻` : `${clean}${toSup(absC)}⁻`;
}

export function formatIonSymbolUnicode(baseSymbol, removedCount) {
  return formatIonSymbolFromDelta(baseSymbol, -(Number(removedCount) || 0));
}

// Thứ tự ưu tiên rút e khi tạo cation: lớp ngoài cùng n lớn nhất trước (4p → 4s → 3d → 3p → 3s → 2p → 2s → 1s)
export const REMOVAL_SUBSHELL_ORDER = ['4p', '4s', '3d', '3p', '3s', '2p', '2s', '1s'];

// Thứ tự ưu tiên điền thêm e khi nhận e (tạo anion): đúng năng lượng Aufbau (1s → ... → 4s → 3d → 4p)
export const ADDITION_SUBSHELL_ORDER = ['1s', '2s', '2p', '3s', '3p', '4s', '3d', '4p'];

export function getMaxElectronsForAddition(z) {
  const zNum = Number(z) || 0;
  if (zNum <= 2) return 2;
  if (zNum <= 10) return 10;
  if (zNum <= 18) return 18;
  return 36;
}

// Thứ tự viết cấu hình e chuẩn theo lớp tăng dần (n = 1 → 4)
const SHELL_CONFIG_ORDER = ['1s', '2s', '2p', '3s', '3p', '3d', '4s', '4p'];

export function cloneBoxes(boxes) {
  const out = {};
  Object.keys(boxes || {}).forEach((k) => {
    out[k] = [...(boxes[k] || [])];
  });
  return out;
}

export function countBoxesElectrons(boxes) {
  return Object.values(boxes || {}).reduce(
    (sum, arr) => sum + (arr || []).reduce((a, b) => a + b, 0),
    0,
  );
}

export function countUnpairedInBoxes(boxes) {
  return Object.values(boxes || {}).reduce(
    (sum, arr) => sum + (arr || []).filter((v) => v === 1).length,
    0,
  );
}

export function formatConfigFromBoxes(boxes, { shortAr = true } = {}) {
  const parts = [];
  SHELL_CONFIG_ORDER.forEach((k) => {
    const cnt = (boxes?.[k] || []).reduce((a, b) => a + b, 0);
    if (cnt > 0) parts.push(`${k}${toSup(cnt)}`);
  });
  if (parts.length === 0) return '(trống)';
  const full = parts.join(' ');
  if (
    shortAr &&
    (boxes?.['1s']?.[0] || 0) === 2 &&
    (boxes?.['2s']?.[0] || 0) === 2 &&
    (boxes?.['2p'] || []).reduce((a, b) => a + b, 0) === 6 &&
    (boxes?.['3s']?.[0] || 0) === 2 &&
    (boxes?.['3p'] || []).reduce((a, b) => a + b, 0) === 6 &&
    parts.length > 5
  ) {
    return `[Ar] ${parts.slice(5).join(' ')}`;
  }
  return full;
}

/**
 * Rút 1 electron theo đúng quy tắc hóa học (ưu tiên lớp n ngoài cùng trước: 4p → 4s → 3d...).
 * Trong cùng một phân lớp, ưu tiên rút ở ô đang ghép đôi (↑↓ = 2) trước để giữ tối đa số e độc thân (Hund).
 */
export function removeOneElectronStep(boxes, meta = {}) {
  const next = cloneBoxes(boxes);
  for (const subKey of REMOVAL_SUBSHELL_ORDER) {
    const arr = next[subKey];
    if (!arr || !arr.some((v) => v > 0)) continue;

    // Ưu tiên rút từ ô ghép đôi (2) từ phải sang trái để giữ quy tắc Hund (vd Fe²⁺ 3d⁶ → Fe³⁺ 3d⁵)
    let boxIdx = -1;
    let wasPaired = false;
    for (let i = arr.length - 1; i >= 0; i--) {
      if (arr[i] === 2) {
        boxIdx = i;
        wasPaired = true;
        break;
      }
    }
    if (boxIdx === -1) {
      for (let i = arr.length - 1; i >= 0; i--) {
        if (arr[i] === 1) {
          boxIdx = i;
          break;
        }
      }
    }
    if (boxIdx === -1) continue;

    arr[boxIdx] = arr[boxIdx] - 1;
    const dCountAfter = (next['3d'] || []).reduce((a, b) => a + b, 0);
    const s4CountAfter = (next['4s'] || []).reduce((a, b) => a + b, 0);

    let note = `Rút 1e từ phân lớp ${subKey} (lớp ngoài cùng có e).`;
    if (subKey === '4p') {
      note = 'Mất 1e ở phân lớp 4p trước (phân lớp ngoài cùng nhất của lớp 4).';
    } else if (subKey === '4s' && dCountAfter > 0) {
      note = 'Mất ở 4s trước, KHÔNG mất ở 3d (vì 4s thuộc lớp ngoài cùng n = 4).';
    } else if (subKey === '3d' && s4CountAfter === 0) {
      if (wasPaired && dCountAfter === 5) {
        note = 'Đã mất hết 4s → rút tiếp 1e ở ô ghép đôi ↑↓ của 3d để đạt 3d⁵ bán bão hòa bền!';
      } else if (wasPaired) {
        note = 'Đã mất hết 4s → rút tiếp 1e ở ô ghép đôi ↑↓ của phân lớp 3d.';
      } else {
        note = 'Đã mất hết 4s → rút tiếp 1e ở phân lớp 3d.';
      }
    }

    return {
      ok: true,
      boxes: next,
      removedFrom: { subKey, boxIdx, wasPaired },
      note,
      symbol: meta.symbol || '',
    };
  }
  return { ok: false, boxes: next, removedFrom: null, note: 'Không còn electron để rút.' };
}

/**
 * Nhận thêm 1 electron theo đúng thứ tự năng lượng (1s → ... → 4s → 3d → 4p) và quy tắc Hund
 * (ưu tiên điền ô trống ↑ trước rồi mới ghép đôi ↑↓), không vượt quá trần khí hiếm chu kì hiện tại.
 */
export function addOneElectronStep(boxes, meta = {}) {
  const next = cloneBoxes(boxes);
  const maxE = getMaxElectronsForAddition(meta.z || countBoxesElectrons(boxes));
  if (countBoxesElectrons(next) >= maxE) {
    return { ok: false, boxes: next, addedTo: null, note: `Đã đạt trần tối đa ${maxE}e của chu kì.` };
  }

  for (const subKey of ADDITION_SUBSHELL_ORDER) {
    const arr = next[subKey];
    if (!arr || !arr.some((v) => v < 2)) continue;

    // Quy tắc Hund: ưu tiên ô trống (0) từ trái sang phải, sau đó mới ghép đôi ở ô (1)
    let boxIdx = arr.findIndex((v) => v === 0);
    let pairedNow = false;
    if (boxIdx === -1) {
      boxIdx = arr.findIndex((v) => v === 1);
      pairedNow = true;
    }
    if (boxIdx === -1) continue;

    arr[boxIdx] = arr[boxIdx] + 1;
    const note = pairedNow
      ? `Nhận 1e ghép đôi (↑↓) vào phân lớp ${subKey} theo thứ tự năng lượng.`
      : `Nhận 1e độc thân (↑) vào ô trống của phân lớp ${subKey} theo quy tắc Hund.`;

    return {
      ok: true,
      boxes: next,
      addedTo: { subKey, boxIdx, pairedNow },
      note,
      symbol: meta.symbol || '',
    };
  }
  return { ok: false, boxes: next, addedTo: null, note: 'Không còn ô trống để nhận thêm electron.' };
}

/**
 * Sơ đồ bậc thang phân mức năng lượng E (SVG) + Đường chéo Klechkowski.
 * Đồng bộ trực tiếp mũi tên ↑ / ↑↓ từ boxes và cho phép gạt so sánh:
 * - "Lúc đang điền (4s < 3d < 4p)"
 * - "Khi 3d đã có e (3d < 4s < 4p)" (trượt bậc 3d xuống thấp hơn 4s).
 */
export function OrbitalEnergyDiagramPanel({ boxes, highlightEvent = null, highlightRemoved = null, show4p = true }) {
  const activeHighlight =
    highlightEvent ||
    (highlightRemoved ? { kind: 'remove', subKey: highlightRemoved.subKey, boxIdx: highlightRemoved.boxIdx } : null);
  const [subView, setSubView] = useState('ladder'); // 'ladder' | 'klechkowski'
  const [energyPhase, setEnergyPhase] = useState('filling'); // 'filling' | 'occupied'
  const orbUid = useSvgUid('orbdiag');

  // Tọa độ y theo năng lượng (y nhỏ = năng lượng cao hơn)
  const isOccupied = energyPhase === 'occupied';
  const levels = [
    { key: '1s', label: '1s', nPlusL: 1, x: 70, y: 248, boxes: 1 },
    { key: '2s', label: '2s', nPlusL: 2, x: 70, y: 212, boxes: 1 },
    { key: '2p', label: '2p', nPlusL: 3, x: 165, y: 186, boxes: 3 },
    { key: '3s', label: '3s', nPlusL: 3, x: 70, y: 158, boxes: 1 },
    { key: '3p', label: '3p', nPlusL: 4, x: 165, y: 132, boxes: 3 },
    { key: '4s', label: '4s', nPlusL: 4, x: 70, y: isOccupied ? 78 : 104, boxes: 1, highlight: true },
    { key: '3d', label: '3d', nPlusL: 5, x: 295, y: isOccupied ? 106 : 78, boxes: 5, highlight: true },
    ...(show4p ? [{ key: '4p', label: '4p', nPlusL: 5, x: 165, y: 42, boxes: 3 }] : []),
  ];

  return (
    <div
      data-testid="orbital-energy-diagram-panel"
      className="bg-white border border-slate-200 rounded-2xl p-3.5 sm:p-4 space-y-3 shadow-2xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
          <button
            type="button"
            data-testid="orbital-diagram-tab-ladder"
            onClick={() => setSubView('ladder')}
            className={`px-2.5 py-1 rounded-lg text-xs font-extrabold cursor-pointer transition ${
              subView === 'ladder' ? 'bg-[#1B263B] text-white' : 'text-slate-700 hover:bg-white'
            }`}
          >
            Bậc thang năng lượng E
          </button>
          <button
            type="button"
            data-testid="orbital-diagram-tab-klechkowski"
            onClick={() => setSubView('klechkowski')}
            className={`px-2.5 py-1 rounded-lg text-xs font-extrabold cursor-pointer transition ${
              subView === 'klechkowski' ? 'bg-[#1B263B] text-white' : 'text-slate-700 hover:bg-white'
            }`}
          >
            Đường chéo Klechkowski
          </button>
        </div>

        {subView === 'ladder' && (
          <div className="inline-flex flex-wrap items-center gap-1 bg-amber-50 p-1 rounded-xl border border-amber-200">
            <button
              type="button"
              data-testid="energy-state-filling"
              onClick={() => setEnergyPhase('filling')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold cursor-pointer transition ${
                !isOccupied ? 'bg-[#E84A27] text-white' : 'text-amber-950 hover:bg-amber-100'
              }`}
            >
              Lúc đang điền (4s &lt; 3d &lt; 4p)
            </button>
            <button
              type="button"
              data-testid="energy-state-occupied"
              onClick={() => setEnergyPhase('occupied')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold cursor-pointer transition ${
                isOccupied ? 'bg-[#1B263B] text-white' : 'text-amber-950 hover:bg-amber-100'
              }`}
            >
              Khi 3d đã có e (3d &lt; 4s &lt; 4p)
            </button>
          </div>
        )}
      </div>

      {subView === 'ladder' ? (
        <div className="space-y-2">
          <svg
            data-testid="orbital-energy-ladder-svg"
            viewBox="0 0 540 278"
            className="w-full max-w-[580px] mx-auto h-auto bg-slate-50/70 rounded-xl border border-slate-200"
            role="img"
            aria-label="Sơ đồ phân mức năng lượng orbital 1s đến 4p"
          >
            {/* Trục năng lượng E */}
            <defs>
              <marker id={`${orbUid}-eaxis`} markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto">
                <path d="M 0 0 L 8 4 L 0 8 z" fill="#1B263B" />
              </marker>
            </defs>
            <line x1="34" y1="262" x2="34" y2="22" stroke="#1B263B" strokeWidth="2.2" markerEnd={`url(#${orbUid}-eaxis)`} />
            <text x="16" y="34" fontSize="13" fontWeight="900" fill="#1B263B">E</text>

            {/* Ghi chú vùng giao thoa 4s ↔ 3d */}
            <rect
              x="56"
              y="60"
              width="464"
              height="68"
              rx="10"
              fill={isOccupied ? '#EFF6FF' : '#FFF7ED'}
              stroke={isOccupied ? '#93C5FD' : '#FDBA74'}
              strokeDasharray="5 3"
              strokeWidth="1.2"
            />
            <text
              x="512"
              y="73"
              textAnchor="end"
              fontSize="10"
              fontWeight="800"
              fill={isOccupied ? '#1D4ED8' : '#C2410C'}
            >
              {isOccupied ? 'Đã có e ở 3d: E(3d) < E(4s)' : 'Quy tắc điền (xét AO trống): E(4s) < E(3d)'}
            </text>

            {/* Các bậc phân lớp */}
            {levels.map((lv) => {
              const arr = boxes?.[lv.key] || Array(lv.boxes).fill(0);
              const boxW = 24;
              const boxH = 22;
              const totalW = lv.boxes * boxW;
              return (
                <g
                  key={lv.key}
                  data-testid={`energy-level-${lv.key}`}
                  data-y={lv.y}
                  style={{
                    transform: `translate(${lv.x}px, ${lv.y}px)`,
                    transition: 'transform 380ms ease',
                  }}
                >
                  <text
                    x="-6"
                    y="15"
                    textAnchor="end"
                    fontSize="12"
                    fontWeight="900"
                    fill={lv.highlight ? '#2563EB' : '#1B263B'}
                  >
                    {lv.label}
                  </text>
                  {arr.map((val, bi) => {
                    const isJustRemoved =
                      activeHighlight?.kind === 'remove' &&
                      activeHighlight.subKey === lv.key &&
                      activeHighlight.boxIdx === bi;
                    const isJustAdded =
                      activeHighlight?.kind === 'add' &&
                      activeHighlight.subKey === lv.key &&
                      activeHighlight.boxIdx === bi;
                    return (
                      <g key={bi} transform={`translate(${bi * boxW}, 0)`}>
                        <rect
                          x="0"
                          y="0"
                          width={boxW}
                          height={boxH}
                          rx="4"
                          fill={
                            isJustRemoved
                              ? '#FEE2E2'
                              : isJustAdded
                                ? '#DCFCE7'
                                : val === 0
                                  ? '#FFFFFF'
                                  : val === 1
                                    ? '#FEF3C7'
                                    : '#DBEAFE'
                          }
                          stroke={
                            isJustRemoved
                              ? '#DC2626'
                              : isJustAdded
                                ? '#059669'
                                : lv.highlight
                                  ? '#3B82F6'
                                  : '#64748B'
                          }
                          strokeWidth={isJustRemoved || isJustAdded ? '2.2' : lv.highlight ? '1.6' : '1.3'}
                        />
                        <text
                          x={boxW / 2}
                          y="15"
                          textAnchor="middle"
                          fontSize="12"
                          fontWeight="900"
                          fill={
                            isJustRemoved
                              ? '#DC2626'
                              : isJustAdded
                                ? '#047857'
                                : val === 1
                                  ? '#E84A27'
                                  : '#1B263B'
                          }
                        >
                          {val === 0 ? '' : val === 1 ? '↑' : '↑↓'}
                        </text>
                        {isJustRemoved && (
                          <text x={boxW / 2} y="-4" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#DC2626">
                            ↗ −1e
                          </text>
                        )}
                        {isJustAdded && (
                          <text x={boxW / 2} y="-4" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#047857">
                            ↙ +1e
                          </text>
                        )}
                      </g>
                    );
                  })}
                  <text
                    x={totalW + 6}
                    y="14"
                    fontSize="9.5"
                    fontWeight="700"
                    fill="#64748B"
                  >
                    n+l={lv.nPlusL}
                  </text>
                </g>
              );
            })}
          </svg>
          <div className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 leading-relaxed">
            {isOccupied ? (
              <span>
                <b className="text-[#1B263B]">Khi 3d đã có electron:</b> Bậc <b>3d</b> hạ xuống thấp hơn <b>4s</b> nên khi viết cấu hình e phải xếp <b>3d trước 4s</b>. Khi mất electron tạo cation, luôn rời từ lớp <b>n = 4</b> trước (có 4p thì mất <b>4p → 4s → 3d</b> như Ge, As, Br; không có 4p như Fe, Cr, Cu, Mn, Zn thì mất <b>4s trước 3d</b>; quy tắc n+l chỉ xét thứ tự điền AO trống).
              </span>
            ) : (
              <span>
                <b className="text-[#E84A27]">Lúc đang điền vào orbital trống:</b> Phân lớp <b>4s</b> (n+l = 4) thấp hơn <b>3d</b> (n+l = 5) nên electron điền theo thứ tự <b>4s → 3d → 4p</b>.
              </span>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          <svg
            data-testid="orbital-klechkowski-svg"
            viewBox="0 0 460 214"
            className="w-full max-w-[480px] mx-auto h-auto bg-slate-50/70 rounded-xl border border-slate-200"
            role="img"
            aria-label="Sơ đồ đường chéo quy tắc Klechkowski (n + l)"
            fontFamily="Inter, system-ui, sans-serif"
          >
            <defs>
              <marker id={`${orbUid}-klech`} markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
                <path d="M 0 0 L 8 4 L 0 8 z" fill={CHEM_INK.cam} />
              </marker>
            </defs>
            {(() => {
              const diags = [
                [112, 18, 52, 56],
                [112, 60, 52, 98],
                [190, 52, 52, 142],
                [190, 94, 52, 186],
                [270, 96, 128, 194],
                [348, 134, 212, 200],
              ];
              return (
                <>
                  {/* Thân đường chéo vẽ dưới các ô */}
                  {diags.map(([x1, y1, x2, y2], idx) => (
                    <line
                      key={`kl-${idx}`}
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                      stroke={CHEM_INK.cam}
                      strokeWidth="2"
                      strokeDasharray="4 3"
                      opacity="0.72"
                    />
                  ))}
                  {/* Bảng phân lớp n = 1..4 */}
                  {[
                    { n: 1, items: ['1s'] },
                    { n: 2, items: ['2s', '2p'] },
                    { n: 3, items: ['3s', '3p', '3d'] },
                    { n: 4, items: ['4s', '4p', '4d', '4f'] },
                  ].map((row, rIdx) => (
                    <g key={row.n} transform={`translate(18, ${24 + rIdx * 42})`}>
                      <text x="0" y="18" fontSize="13" fontWeight="800" fill={CHEM_INK.phu}>n={row.n}</text>
                      {row.items.map((lbl, cIdx) => {
                        const isKey = lbl === '4s' || lbl === '3d' || lbl === '4p';
                        return (
                          <g key={lbl} transform={`translate(${48 + cIdx * 78}, 0)`}>
                            <rect
                              x="0"
                              y="0"
                              width="46"
                              height="26"
                              rx="8"
                              fill={isKey ? '#FFF7ED' : '#FFFFFF'}
                              stroke={isKey ? CHEM_INK.cam : '#CBD5E1'}
                              strokeWidth={isKey ? '2' : '1.4'}
                            />
                            <text
                              x="23"
                              y="18"
                              textAnchor="middle"
                              fontSize="13.5"
                              fontWeight="800"
                              fill={isKey ? CHEM_INK.cam : CHEM_INK.navy}
                            >
                              {lbl}
                            </text>
                          </g>
                        );
                      })}
                    </g>
                  ))}
                  {/* Đầu mũi tên vẽ đè lên trên ở khoảng trống ngoài ô */}
                  {diags.map(([x1, y1, x2, y2], idx) => {
                    const dx = x2 - x1;
                    const dy = y2 - y1;
                    const L = Math.hypot(dx, dy) || 1;
                    return (
                      <line
                        key={`kt-${idx}`}
                        x1={x2 - (dx / L) * 14}
                        y1={y2 - (dy / L) * 14}
                        x2={x2}
                        y2={y2}
                        stroke={CHEM_INK.cam}
                        strokeWidth="2.2"
                        markerEnd={`url(#${orbUid}-klech)`}
                      />
                    );
                  })}
                </>
              );
            })()}
          </svg>
          <div className="text-xs font-bold text-center text-[#1B263B] bg-amber-50 border border-amber-200 rounded-xl px-3 py-1.5">
            Thứ tự điền theo đường chéo: 1s → 2s → 2p → 3s → 3p → <span className="text-[#E84A27]">4s → 3d → 4p</span> → 5s …
          </div>
        </div>
      )}
    </div>
  );
}

const NONMETAL_SIM_SYMBOLS = new Set(['C', 'N', 'O', 'F', 'Ne', 'P', 'S', 'Cl', 'As', 'Br']);
const STABLE_CATION_LIMITS = {
  11: { max: 1, label: 'Na⁺ [Ne]' },
  12: { max: 2, label: 'Mg²⁺ [Ne]' },
  13: { max: 3, label: 'Al³⁺ [Ne]' },
  19: { max: 1, label: 'K⁺ [Ar]' },
  20: { max: 2, label: 'Ca²⁺ [Ar]' },
  21: { max: 3, label: 'Sc³⁺ [Ar]' },
  24: { max: 3, label: 'Cr³⁺ [Ar] 3d³' },
  25: { max: 2, label: 'Mn²⁺ [Ar] 3d⁵' },
  26: { max: 3, label: 'Fe³⁺ [Ar] 3d⁵' },
  29: { max: 2, label: 'Cu²⁺ [Ar] 3d⁹' },
  30: { max: 2, label: 'Zn²⁺ [Ar] 3d¹⁰' },
  32: { max: 4, label: 'Ge⁴⁺ [Ar] 3d¹⁰' },
};

const STABLE_ANION_LIMITS = {
  7: { exact: 3, label: 'N³⁻ [Ne]' },
  8: { exact: 2, label: 'O²⁻ [Ne]' },
  9: { exact: 1, label: 'F⁻ [Ne]' },
  15: { exact: 3, label: 'P³⁻ [Ar]' },
  16: { exact: 2, label: 'S²⁻ [Ar]' },
  17: { exact: 1, label: 'Cl⁻ [Ar]' },
  33: { exact: 3, label: 'As³⁻ [Kr]' },
  35: { exact: 1, label: 'Br⁻ [Kr]' },
};

export function getIonRemovalSoftWarning(baseItem, removedCount) {
  if (!baseItem || !removedCount || removedCount <= 0) return null;
  const cleanSym = String(baseItem.symbol || '').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻+-]+$/g, '');
  if (NONMETAL_SIM_SYMBOLS.has(cleanSym)) {
    return `${cleanSym} là phi kim (thực tế thường nhận e tạo anion hoặc góp chung e). Các nấc rút tiếp chỉ mang tính minh họa quy tắc, ít gặp trong thực tế.`;
  }
  const lim = STABLE_CATION_LIMITS[Number(baseItem.z)];
  if (lim && removedCount > lim.max) {
    return `Đã vượt mốc cấu hình ion bền thực tế (${lim.label}). Các nấc rút tiếp chỉ mang tính minh họa quy tắc, ít gặp trong thực tế.`;
  }
  return null;
}

export function getIonSimStatusFeedback(baseItem, remainingE) {
  if (!baseItem) return null;
  const z = Number(baseItem.z) || 0;
  const deltaE = remainingE - z;
  if (deltaE === 0) return null;
  if (deltaE < 0) {
    const warn = getIonRemovalSoftWarning(baseItem, -deltaE);
    return warn ? { tone: 'warn', text: warn } : null;
  }
  // Chiều nhận e (deltaE > 0 → anion)
  const lim = STABLE_ANION_LIMITS[z];
  if (lim && deltaE === lim.exact) {
    return { tone: 'ok', text: `Đạt cấu hình khí hiếm bền (${lim.label})!` };
  }
  if (lim && deltaE < lim.exact) {
    return null;
  }
  const cleanSym = String(baseItem.symbol || '').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻+-]+$/g, '');
  return {
    tone: 'warn',
    text: `${cleanSym} nhận thêm ${deltaE}e: Chủ yếu mang tính minh họa quy tắc điền AO, ít gặp trong thực tế.`,
  };
}

/**
 * Thanh điều khiển Mô phỏng tương tác 2 chiều "Mất / Nhận e ở đâu?" (−1e → cation, +1e → anion).
 */
export function OrbitalIonRemovalBar({
  baseItem,
  simBoxes,
  lastSimEvent,
  onRemoveOne,
  onAddOne,
  onResetSim,
  onClose,
}) {
  const baseZ = Number(baseItem?.z) || 0;
  const remainingE = countBoxesElectrons(simBoxes);
  const deltaE = remainingE - baseZ;
  const maxAddE = getMaxElectronsForAddition(baseZ);
  const unpairedE = countUnpairedInBoxes(simBoxes);
  const currentSymbol = formatIonSymbolFromDelta(baseItem?.symbol, deltaE);
  const currentConfig = formatConfigFromBoxes(simBoxes, { shortAr: true });
  const statusFb = getIonSimStatusFeedback(baseItem, remainingE);

  return (
    <div
      data-testid="orbital-ion-sim-panel"
      className="bg-orange-50/75 border-2 border-orange-200 rounded-2xl p-3.5 sm:p-4 space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#E84A27] shrink-0" />
          <span className="text-xs sm:text-sm font-extrabold text-[#1B263B]">
            Mô phỏng ion: &ldquo;Mất / Nhận e ở đâu?&rdquo;
          </span>
        </div>
        <button
          type="button"
          data-testid="orbital-ion-sim-close"
          onClick={onClose}
          className="px-2.5 py-1 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 text-xs font-bold text-slate-700 cursor-pointer"
        >
          Thoát mô phỏng
        </button>
      </div>

      {/* Thanh quy tắc nổi bật 2 chiều */}
      <div className="px-3 py-1.5 rounded-xl bg-[#1B263B] text-white text-xs font-bold flex flex-wrap items-center justify-between gap-2">
        <span>
          Mất e (−1e): <span className="text-orange-300">4p → 4s → 3d</span> (lớp n ngoài cùng trước) · Nhận e (+1e): điền tiếp theo{' '}
          <span className="text-emerald-300">4s → 3d → 4p</span> (đúng Hund)
        </span>
      </div>

      {/* Trạng thái ion hiện tại + cụm nút −1e | +1e | Đặt lại */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-xl p-3 border border-orange-200/80">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span
            data-testid="orbital-sim-ion-symbol"
            className="px-3 py-1 rounded-xl bg-[#1B263B] text-white font-black text-sm sm:text-base font-mono"
          >
            {currentSymbol}
          </span>
          <span
            data-testid="orbital-sim-config"
            className="px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 font-mono font-extrabold text-[#1B263B]"
          >
            {currentConfig}
          </span>
          <span
            data-testid="orbital-sim-stats"
            className="px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 font-bold text-amber-950 tabular-nums"
          >
            {remainingE}e · {unpairedE}e độc thân
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            data-testid="orbital-sim-remove-btn"
            disabled={remainingE <= 0}
            onClick={onRemoveOne}
            className="px-3 py-1.5 rounded-xl bg-[#E84A27] hover:bg-[#d13f1e] disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs font-extrabold cursor-pointer transition"
          >
            −1e
          </button>
          <button
            type="button"
            data-testid="orbital-sim-restore-btn"
            disabled={remainingE >= maxAddE}
            onClick={onAddOne}
            className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-100 disabled:text-slate-400 text-white text-xs font-extrabold cursor-pointer transition"
          >
            +1e
          </button>
          <button
            type="button"
            data-testid="orbital-sim-reset-btn"
            disabled={deltaE === 0}
            onClick={onResetSim}
            className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-50 border border-slate-200 text-slate-700 text-xs font-bold cursor-pointer inline-flex items-center gap-1 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Đặt lại
          </button>
        </div>
      </div>

      {/* Ghi chú bước rút/nhận e vừa thực hiện */}
      {lastSimEvent ? (
        <div
          data-testid="orbital-sim-note"
          className={`text-xs font-bold rounded-xl px-3 py-2 border flex flex-wrap items-center gap-1.5 ${
            lastSimEvent.kind === 'add'
              ? 'text-emerald-900 bg-emerald-50 border-emerald-200'
              : 'text-red-900 bg-red-50 border-red-200'
          }`}
        >
          <span
            className={`px-1.5 py-0.5 rounded text-white font-mono text-[11px] ${
              lastSimEvent.kind === 'add' ? 'bg-emerald-600' : 'bg-red-600'
            }`}
          >
            {lastSimEvent.kind === 'add'
              ? `↙ +1e vào ${lastSimEvent.subKey}`
              : `↗ −1e từ ${lastSimEvent.subKey}`}
          </span>
          <span>{lastSimEvent.note}</span>
        </div>
      ) : (
        <div className="text-xs text-slate-600 font-semibold">
          Bấm <b className="text-[#E84A27]">−1e</b> để rút e tạo cation hoặc <b className="text-emerald-700">+1e</b> để nhận thêm e tạo anion từ {baseItem?.symbol} (tự trả nguyên trạng bài làm khi thoát).
        </div>
      )}

      {/* Cảnh báo mềm hoặc ghi chú đạt khí hiếm bền */}
      {statusFb && statusFb.tone === 'ok' && (
        <div
          data-testid="orbital-sim-stable-note"
          className="text-xs font-bold text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2"
        >
          ✓ {statusFb.text}
        </div>
      )}
      {statusFb && statusFb.tone === 'warn' && (
        <div
          data-testid="orbital-sim-soft-warning"
          className="text-xs font-semibold text-amber-950 bg-amber-50 border border-amber-300 rounded-xl px-3 py-2"
        >
          ⚠ {statusFb.text}
        </div>
      )}
    </div>
  );
}
