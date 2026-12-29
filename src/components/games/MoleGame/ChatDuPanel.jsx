import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  PHAN_UNG_DU,
  tinhChatDu,
  so,
  HAT,
  BK,
} from '../../../data/kho/chatDu';
import { veCongThuc } from '../../../data/kho/congThuc';
import { getAtomStyle } from '../../../config/chemVisualPalette';
import { useIsNarrowViewport } from '../../../utils/useIsNarrowViewport';
import { playSound } from '../../../utils/helpers';
import { Button, FeedbackBanner } from '../../shared/UiKit';
import { Check, RotateCcw, Eye, Play } from '../../Icons';

function parseNumVN(raw) {
  const s = String(raw ?? '').trim().replace(/\s+/g, '').replace(/,/g, '.');
  if (!s || !/^[+-]?(\d+\.?\d*|\.\d+)$/.test(s)) return Number.NaN;
  const n = Number(s);
  return Number.isFinite(n) ? n : Number.NaN;
}

/**
 * Tính khung bao thực của một phân tử/nguyên tử từ HAT và BK ở tỉ lệ scale.
 */
export function getMoleculeBounds(formula, scale = 1) {
  const atoms = HAT[formula] || [[formula, 0, 0]];
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const [el, dx, dy] of atoms) {
    const r = BK[el] || 10;
    if (dx - r < minX) minX = dx - r;
    if (dx + r > maxX) maxX = dx + r;
    if (dy - r < minY) minY = dy - r;
    if (dy + r > maxY) maxY = dy + r;
  }
  return {
    minX: minX * scale,
    maxX: maxX * scale,
    minY: minY * scale,
    maxY: maxY * scale,
    width: (maxX - minX) * scale,
    height: (maxY - minY) * scale,
  };
}

/**
 * Tính bố cục cột cho phản ứng p ở tỉ lệ scale:
 * - Khoảng cách giữa mọi phân tử >= 12 đơn vị (>= 10), cách mép khung >= 12 đơn vị (>= 10).
 * - Các hàng A và B có vị trí cố định theo đúng hàng của chất đó để hạt dư không bị dồn lên đầu cột.
 */
export function computeChatDuColumnLayout(p, pScale, isNarrow = false) {
  const GAP = 12;
  const PAD_Y = 12;
  const PAD_X = 10;
  const topBoxY = 30;

  const reactantSlots = [];
  let cursorY = topBoxY + PAD_Y;
  let maxMolW = 0;

  const pushReactant = (kind, formula) => {
    const b = getMoleculeBounds(formula, pScale);
    if (b.width > maxMolW) maxMolW = b.width;
    const cy = cursorY - b.minY;
    reactantSlots.push({
      kind,
      formula,
      cy,
      top: cursorY,
      bottom: cursorY + b.height,
      minX: b.minX,
      maxX: b.maxX,
      width: b.width,
      height: b.height,
    });
    cursorY += b.height + GAP;
  };

  for (let k = 0; k < p.A.he; k += 1) pushReactant('A', p.A.ct);
  for (let k = 0; k < p.B.he; k += 1) pushReactant('B', p.B.ct);

  const topBoxH = Math.max(86, cursorY - GAP + PAD_Y - topBoxY);
  const arrowY1 = topBoxY + topBoxH + 8;
  const arrowY2 = arrowY1 + 26;
  const botBoxY = arrowY2 + 8;

  const productSlots = [];
  let prodY = botBoxY + PAD_Y;
  for (const sp of p.sp) {
    for (let k = 0; k < sp.he; k += 1) {
      const b = getMoleculeBounds(sp.ct, pScale);
      if (b.width > maxMolW) maxMolW = b.width;
      const cy = prodY - b.minY;
      productSlots.push({
        formula: sp.ct,
        cy,
        top: prodY,
        bottom: prodY + b.height,
        minX: b.minX,
        maxX: b.maxX,
        width: b.width,
        height: b.height,
      });
      prodY += b.height + GAP;
    }
  }
  const botBoxH = Math.max(70, prodY - GAP + PAD_Y - botBoxY);

  const baseColW = isNarrow ? 64 : 112;
  const minColW = Math.ceil(maxMolW + PAD_X * 2 + 8);
  const colW = Math.max(baseColW, minColW);

  return {
    colW,
    topBoxY,
    topBoxH,
    arrowY1,
    arrowY2,
    botBoxY,
    botBoxH,
    reactantSlots,
    productSlots,
    GAP,
    PAD_Y,
  };
}

/**
 * Tìm tâm phần còn nhìn thấy của nguyên tử i (không bị các nguyên tử j > i vẽ sau che khuất).
 * Nếu phần nhìn thấy không đủ chỗ cho chữ 12 px (theo tỉ lệ scale) thì trả về show: false.
 */
export function computeVisibleAtomLabelPos(atoms, idx, scale = 1) {
  const [el, x0, y0] = atoms[idx];
  const r0 = BK[el] || 10;
  const coverers = [];
  for (let j = idx + 1; j < atoms.length; j += 1) {
    const [ej, xj, yj] = atoms[j];
    const rj = BK[ej] || 10;
    if (Math.hypot(xj - x0, yj - y0) < r0 + rj) {
      coverers.push([xj, yj, rj]);
    }
  }

  let bestX = x0;
  let bestY = y0;
  let bestClear = 0;

  if (coverers.length === 0) {
    bestClear = r0;
  } else {
    const step = 1.25;
    for (let dx = -r0 + 1; dx <= r0 - 1; dx += step) {
      for (let dy = -r0 + 1; dy <= r0 - 1; dy += step) {
        const dCenter = Math.hypot(dx, dy);
        if (dCenter >= r0) continue;
        const px = x0 + dx;
        const py = y0 + dy;
        let clear = r0 - dCenter;
        let covered = false;
        for (const [cx, cy, cr] of coverers) {
          const margin = Math.hypot(px - cx, py - cy) - cr;
          if (margin <= 0) {
            covered = true;
            break;
          }
          if (margin < clear) clear = margin;
        }
        if (covered) continue;
        if (
          clear > bestClear + 0.05 ||
          (Math.abs(clear - bestClear) <= 0.05 && dCenter < Math.hypot(bestX - x0, bestY - y0))
        ) {
          bestClear = clear;
          bestX = px;
          bestY = py;
        }
      }
    }
  }

  // Đường kính vùng nhìn thấy theo đơn vị màn hình: đủ chỗ cho chữ 12 px mới hiển thị
  const visibleDiamPx = 2 * bestClear * scale;
  const minRequiredPx = el.length >= 2 ? 14 : 12;
  const show = visibleDiamPx >= minRequiredPx;
  // Cỡ chữ trong tọa độ chưa scale để sau scale đạt ~10.5–12 px gọn trong vòng tròn
  const fontSize = Math.min(r0 <= 8 ? 9.5 : 11, Math.max(9.5, bestClear * 1.15));

  return { x: bestX, y: bestY, clear: bestClear, show, fontSize };
}

/**
 * Vẽ một phân tử / nguyên tử theo HAT và BK:
 * Mục 2: Vẽ MỌI hình tròn trước, vẽ chữ SAU ở đúng giữa phần còn nhìn thấy;
 * bỏ chữ nếu phần nhìn thấy không đủ chỗ cho chữ 12 px.
 */
function ParticleGroup({ formula, cx, cy, scale = 1 }) {
  const atoms = HAT[formula] || [[formula, 0, 0]];
  const labels = atoms.map(([el], idx) => ({
    el,
    ...computeVisibleAtomLabelPos(atoms, idx, scale),
  }));

  return (
    <g transform={`translate(${cx} ${cy}) scale(${scale})`}>
      {/* Lượt 1: vẽ toàn bộ hình tròn nguyên tử trước */}
      {atoms.map(([el, dx, dy], idx) => {
        const r = BK[el] || 10;
        const st = getAtomStyle(el);
        return (
          <circle
            key={`c-${el}-${idx}`}
            cx={dx}
            cy={dy}
            r={r}
            fill={st.c}
            stroke={st.dk}
            strokeWidth="1.4"
          />
        );
      })}
      {/* Lượt 2: vẽ nhãn chữ sau, căn giữa phần còn nhìn thấy */}
      {labels.map((lb, idx) => {
        if (!lb.show) return null;
        const st = getAtomStyle(lb.el);
        return (
          <text
            key={`t-${lb.el}-${idx}`}
            x={lb.x}
            y={lb.y + lb.fontSize * 0.36}
            textAnchor="middle"
            fontSize={lb.fontSize}
            fontWeight="800"
            fill={st.t}
          >
            {lb.el}
          </text>
        );
      })}
    </g>
  );
}

/**
 * Chế độ tương tác "Chất hết, chất dư" (Lớp 8 — Bài 6) trong MoleGame.
 * Mọi số liệu lấy hoàn toàn từ tinhChatDu(p, a, b) trong src/data/kho/chatDu.js.
 */
export default function ChatDuPanel({
  soundEnabled = true,
  teacherMode = false,
  isStudentView = false,
  initialReactionId = null,
  hideTeacherReveal = false,
}) {
  const isNarrow = useIsNarrowViewport();
  const initialIdx = useMemo(() => {
    if (!initialReactionId) return 0;
    const found = PHAN_UNG_DU.findIndex((rx) => rx.id === initialReactionId);
    return found >= 0 ? found : 0;
  }, [initialReactionId]);

  const [rxIdx, setRxIdx] = useState(initialIdx);
  const p = PHAN_UNG_DU[rxIdx] || PHAN_UNG_DU[0];

  // Mặc định: A = 2 lần hệ số, B = 3 lần hệ số (tạo tình huống dư rõ ràng để học sinh dự đoán)
  const [countA, setCountA] = useState(() => 2 * (PHAN_UNG_DU[initialIdx] || PHAN_UNG_DU[0]).A.he);
  const [countB, setCountB] = useState(() => 3 * (PHAN_UNG_DU[initialIdx] || PHAN_UNG_DU[0]).B.he);
  const [prediction, setPrediction] = useState(null); // null | 'A' | 'B' | 'vua'
  const [phase, setPhase] = useState('idle'); // 'idle' | 'running' | 'done'
  const [revealedTurns, setRevealedTurns] = useState(0);

  // State nhập bảng 3 dòng (Phản ứng & Sau phản ứng)
  const [tableInputs, setTableInputs] = useState({}); // { 'pu_0': '0,4', 'sau_0': '0', ... }
  const [tableChecks, setTableChecks] = useState({}); // { 'pu_0': 'ok' | 'err' }
  const [tableCompleted, setTableCompleted] = useState(false);

  const timerRef = useRef(null);

  const clearAnimTimer = () => {
    if (timerRef.current !== null) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => clearAnimTimer, []);

  const resetProgress = () => {
    clearAnimTimer();
    setPrediction(null);
    setPhase('idle');
    setRevealedTurns(0);
    setTableInputs({});
    setTableChecks({});
    setTableCompleted(false);
  };

  const selectReaction = (idx) => {
    const nextP = PHAN_UNG_DU[idx] || PHAN_UNG_DU[0];
    setRxIdx(idx);
    setCountA(2 * nextP.A.he);
    setCountB(3 * nextP.B.he);
    resetProgress();
    playSound('click', soundEnabled);
  };

  const res = useMemo(() => tinhChatDu(p, countA, countB), [p, countA, countB]);

  const handleRunReaction = () => {
    if (!prediction || phase === 'running') return;
    playSound('click', soundEnabled);
    clearAnimTimer();
    setTableInputs({});
    setTableChecks({});
    setTableCompleted(false);

    if (res.luot <= 0) {
      setRevealedTurns(res.luot);
      setPhase('done');
      return;
    }

    setPhase('running');
    setRevealedTurns(1);
    if (res.luot <= 1) {
      timerRef.current = setTimeout(() => {
        timerRef.current = null;
        setPhase('done');
      }, 600);
      return;
    }

    let cur = 1;
    timerRef.current = setInterval(() => {
      cur += 1;
      setRevealedTurns(cur);
      if (cur >= res.luot) {
        clearAnimTimer();
        setPhase('done');
      }
    }, 600);
  };

  const handleCheckTable = () => {
    const nextChecks = {};
    let allOk = true;
    res.bang.forEach((col, i) => {
      const puVal = parseNumVN(tableInputs[`pu_${i}`]);
      const sauVal = parseNumVN(tableInputs[`sau_${i}`]);
      const puOk = Number.isFinite(puVal) && Math.abs(puVal - col.pu) <= 0.005;
      const sauOk = Number.isFinite(sauVal) && Math.abs(sauVal - col.sau) <= 0.005;
      nextChecks[`pu_${i}`] = puOk ? 'ok' : 'err';
      nextChecks[`sau_${i}`] = sauOk ? 'ok' : 'err';
      if (!puOk || !sauOk) allOk = false;
    });
    setTableChecks(nextChecks);
    if (allOk) {
      setTableCompleted(true);
      playSound('correct', soundEnabled);
    } else {
      playSound('wrong', soundEnabled);
    }
  };

  const handleRevealTable = () => {
    const filled = {};
    const checks = {};
    res.bang.forEach((col, i) => {
      filled[`pu_${i}`] = so(col.pu);
      filled[`sau_${i}`] = so(col.sau);
      checks[`pu_${i}`] = 'ok';
      checks[`sau_${i}`] = 'ok';
    });
    setTableInputs(filled);
    setTableChecks(checks);
    setTableCompleted(true);
    playSound('snap', soundEnabled);
  };

  const handleTeacherInstantReveal = () => {
    clearAnimTimer();
    setPrediction(res.het);
    setRevealedTurns(res.luot);
    setPhase('done');
    handleRevealTable();
  };

  // Bố cục hình SVG xếp theo cột (1 cột = 1 lượt phản ứng) dựa trên chiều cao thật của từng phân tử
  const pScale = isNarrow ? 0.68 : 0.92;
  const layout = useMemo(
    () => computeChatDuColumnLayout(p, pScale, isNarrow),
    [p, pScale, isNarrow],
  );
  const { colW, topBoxY, topBoxH, arrowY1, arrowY2, botBoxY, botBoxH, reactantSlots, productSlots } = layout;
  const padX = isNarrow ? 8 : 16;
  const soCot = res.soCot;
  const svgW = Math.max(isNarrow ? 320 : 480, soCot * colW + padX * 2);
  const startX = (svgW - soCot * colW) / 2;
  const svgH = phase === 'idle' ? topBoxY + topBoxH + 22 : botBoxY + botBoxH + 18;
  const labelFontSize = isNarrow ? 12.5 : 13.5;

  const laCount = countA / p.A.he;
  const lbCount = countB / p.B.he;

  const cmpSign = res.het === 'A' ? '<' : res.het === 'B' ? '>' : '=';
  const predCorrect = phase === 'done' && prediction === res.het;

  const predReason =
    res.het === 'A'
      ? `${p.A.ct} hết trước vì thương ${so(res.thuong[0])} < ${so(res.thuong[1])}, nên ${p.B.ct} còn dư.`
      : res.het === 'B'
        ? `${p.B.ct} hết trước vì thương ${so(res.thuong[1])} < ${so(res.thuong[0])}, nên ${p.A.ct} còn dư.`
        : `Phản ứng vừa đủ vì hai thương bằng nhau (${so(res.thuong[0])} = ${so(res.thuong[1])}), cả hai chất cùng hết.`;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-4" data-testid="chatdu-panel">
      {/* 1. Chọn 1 trong 6 phản ứng */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-sm font-extrabold text-[#1B263B]">
            1. Chọn phản ứng (mỗi hạt ứng với 0,1 mol):
          </div>
          {teacherMode && !isStudentView && !hideTeacherReveal && (
            <Button
              variant="amber"
              size="sm"
              data-testid="chatdu-teacher-reveal"
              onClick={handleTeacherInstantReveal}
              leftIcon={<Eye className="w-4 h-4" />}
            >
              Hiện đáp án (GV)
            </Button>
          )}
        </div>
        <div className="flex flex-wrap gap-1.5" data-testid="chatdu-rx-picker">
          {PHAN_UNG_DU.map((rx, i) => {
            const active = i === rxIdx;
            return (
              <button
                key={rx.id}
                type="button"
                data-testid={`chatdu-rx-${rx.id}`}
                onClick={() => selectReaction(i)}
                className={`min-h-[44px] px-3 py-1.5 rounded-xl border text-[14px] font-bold cursor-pointer transition ${
                  active
                    ? 'bg-[#1B263B] text-white border-[#1B263B]'
                    : 'bg-slate-50 text-[#1B263B] border-slate-200 hover:bg-slate-100'
                }`}
              >
                <span
                  className="ct-trong"
                  dangerouslySetInnerHTML={{ __html: veCongThuc(rx.pt, true) }}
                />
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Hai thanh trượt lượng chất A và B */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 bg-[#F4F6F9] rounded-2xl p-3.5 border border-slate-200">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-sm font-bold text-[#1B263B]">
            <span>
              Chất A: <span dangerouslySetInnerHTML={{ __html: veCongThuc(p.A.ct, true) }} /> (hệ số {p.A.he})
            </span>
            <span className="text-[#1D4ED8] tabular-nums" data-testid="chatdu-amount-a">
              {so(res.bang[0].dau)} mol ({so(res.bang[0].dau * p.A.M)} g)
            </span>
          </div>
          <input
            type="range"
            min={p.A.he}
            max={5 * p.A.he}
            step={p.A.he}
            value={countA}
            aria-label={`Số mol ${p.A.ct}`}
            data-testid="chatdu-slider-a"
            onChange={(e) => {
              setCountA(Number(e.target.value));
              resetProgress();
            }}
            className="w-full h-2 accent-[#C93C1B] cursor-pointer"
          />
          <div className="text-[12.5px] text-[#475569] font-medium">
            {countA} hạt × 0,1 mol = {so(res.bang[0].dau)} mol (M = {so(p.A.M)} g/mol)
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-sm font-bold text-[#1B263B]">
            <span>
              Chất B: <span dangerouslySetInnerHTML={{ __html: veCongThuc(p.B.ct, true) }} /> (hệ số {p.B.he})
            </span>
            <span className="text-[#1D4ED8] tabular-nums" data-testid="chatdu-amount-b">
              {so(res.bang[1].dau)} mol ({so(res.bang[1].dau * p.B.M)} g)
            </span>
          </div>
          <input
            type="range"
            min={p.B.he}
            max={5 * p.B.he}
            step={p.B.he}
            value={countB}
            aria-label={`Số mol ${p.B.ct}`}
            data-testid="chatdu-slider-b"
            onChange={(e) => {
              setCountB(Number(e.target.value));
              resetProgress();
            }}
            className="w-full h-2 accent-[#C93C1B] cursor-pointer"
          />
          <div className="text-[12.5px] text-[#475569] font-medium">
            {countB} hạt × 0,1 mol = {so(res.bang[1].dau)} mol (M = {so(p.B.M)} g/mol)
          </div>
        </div>
      </div>

      {/* 3. Hình SVG xếp hạt theo từng cột (mỗi cột là 1 lượt phản ứng) */}
      <div className="bg-white rounded-2xl border border-[#CBD5E1] p-2.5 sm:p-3 overflow-hidden">
        <svg
          viewBox={`0 0 ${svgW} ${svgH}`}
          className="w-full max-w-[680px] mx-auto h-auto block select-none"
          role="img"
          aria-label={`Mô phỏng hạt cho phản ứng ${p.A.ct} và ${p.B.ct}`}
          data-testid="chatdu-svg"
          fontFamily='"Inter Variable", Inter, system-ui, sans-serif'
        >
          {Array.from({ length: soCot }, (_, cIdx) => {
            const xLeft = startX + cIdx * colW + 4;
            const boxW = colW - 8;
            const cx = xLeft + boxW / 2;
            const hasA = cIdx < laCount;
            const hasB = cIdx < lbCount;
            const isReactedTurn = cIdx < revealedTurns && cIdx < res.luot;
            const isExcessCol = phase === 'done' && cIdx >= res.luot;

            // Hạt tham gia nằm đúng hàng cố định của chất A / B (hạt dư giữ nguyên hàng chất đó, không dồn lên đầu cột)
            const visibleReactants = reactantSlots.filter(
              (slot) => (slot.kind === 'A' && hasA) || (slot.kind === 'B' && hasB),
            );

            return (
              <g key={`col-${cIdx}`} data-testid={`chatdu-col-${cIdx}`}>
                {/* Khung cột chất đầu */}
                <rect
                  x={xLeft}
                  y={topBoxY}
                  width={boxW}
                  height={topBoxH}
                  rx={10}
                  fill={isReactedTurn ? '#ECFDF5' : isExcessCol ? '#FFFBEB' : '#F8FAFC'}
                  stroke={isReactedTurn ? '#047857' : isExcessCol ? '#C93C1B' : '#CBD5E1'}
                  strokeWidth={isReactedTurn || isExcessCol ? 2 : 1.2}
                  strokeDasharray={isExcessCol ? '5 4' : undefined}
                />

                {/* Nhãn phía trên cột: chỉ hiện khi đang chạy / đã xong */}
                {isReactedTurn && (
                  <text
                    x={cx}
                    y={20}
                    textAnchor="middle"
                    fontSize={labelFontSize}
                    fontWeight="800"
                    fill="#047857"
                    data-testid={`chatdu-turn-label-${cIdx}`}
                  >
                    Lượt {cIdx + 1}
                  </text>
                )}
                {isExcessCol && (
                  <text
                    x={cx}
                    y={20}
                    textAnchor="middle"
                    fontSize={labelFontSize}
                    fontWeight="800"
                    fill="#C93C1B"
                    data-testid={`chatdu-excess-label-${cIdx}`}
                  >
                    Dư
                  </text>
                )}

                {/* Các hạt tham gia */}
                {visibleReactants.map((slot, rIdx) => (
                  <ParticleGroup
                    key={`r-${slot.kind}-${rIdx}`}
                    formula={slot.formula}
                    cx={cx}
                    cy={slot.cy}
                    scale={pScale}
                  />
                ))}

                {/* Mũi tên + Sản phẩm phía dưới nếu lượt này đã phản ứng */}
                {isReactedTurn && (
                  <g data-testid={`chatdu-prod-col-${cIdx}`}>
                    <line
                      x1={cx}
                      y1={arrowY1}
                      x2={cx}
                      y2={arrowY2 - 5}
                      stroke="#047857"
                      strokeWidth="2.2"
                    />
                    <polygon
                      points={`${cx},${arrowY2} ${cx - 5},${arrowY2 - 7} ${cx + 5},${arrowY2 - 7}`}
                      fill="#047857"
                    />
                    <rect
                      x={xLeft}
                      y={botBoxY}
                      width={boxW}
                      height={botBoxH}
                      rx={10}
                      fill="#EFF6FF"
                      stroke="#1D4ED8"
                      strokeWidth="1.6"
                    />
                    {productSlots.map((slot, pIdx) => (
                      <ParticleGroup
                        key={`sp-${pIdx}`}
                        formula={slot.formula}
                        cx={cx}
                        cy={slot.cy}
                        scale={pScale}
                      />
                    ))}
                  </g>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* 4. Dự đoán của học sinh & nút Cho phản ứng */}
      <div className="space-y-3 bg-[#F4F6F9] rounded-2xl p-3.5 border border-slate-200">
        <div className="text-sm font-extrabold text-[#1B263B]">
          2. Dự đoán trước khi phản ứng xảy ra:
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'A', label: `${p.A.ct} hết` },
            { id: 'B', label: `${p.B.ct} hết` },
            { id: 'vua', label: 'Vừa đủ' },
          ].map((opt) => {
            const active = prediction === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                disabled={phase === 'running'}
                data-testid={`chatdu-pred-${opt.id}`}
                onClick={() => {
                  setPrediction(opt.id);
                  playSound('click', soundEnabled);
                }}
                className={`min-h-[44px] px-4 py-2 rounded-xl border-2 text-sm font-bold cursor-pointer transition ${
                  active
                    ? 'bg-[#1B263B] text-white border-[#1B263B]'
                    : 'bg-white text-[#1B263B] border-slate-300 hover:border-[#1B263B]'
                }`}
              >
                <span dangerouslySetInnerHTML={{ __html: veCongThuc(opt.label, true) }} />
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <Button
            variant="primary"
            size="md"
            data-testid="chatdu-run-btn"
            disabled={!prediction || phase === 'running'}
            onClick={handleRunReaction}
            leftIcon={<Play className="w-4 h-4" />}
          >
            {phase === 'running' ? 'Đang phản ứng...' : 'Cho phản ứng'}
          </Button>
          <Button
            variant="secondary"
            size="md"
            data-testid="chatdu-reset-btn"
            onClick={() => {
              resetProgress();
              playSound('click', soundEnabled);
            }}
            leftIcon={<RotateCcw className="w-4 h-4" />}
          >
            Làm lại
          </Button>
          {!prediction && (
            <span className="text-[13px] text-[#475569] font-medium">
              Chọn dự đoán trước để mở khóa nút &ldquo;Cho phản ứng&rdquo;.
            </span>
          )}
        </div>
      </div>

      {/* 5. Kết quả sau phản ứng: nhận xét + so sánh 2 thương + bảng 3 dòng điền số */}
      {phase === 'done' && (
        <div className="space-y-4" data-testid="chatdu-result-section">
          <FeedbackBanner
            tone={predCorrect ? 'ok' : 'bad'}
            testId="chatdu-pred-feedback"
            title={
              predCorrect
                ? `Đúng – ${predReason}`
                : `Chưa đúng – ${predReason}`
            }
          />

          {/* So sánh hai thương viết bằng phân số */}
          <div className="rounded-xl bg-[#F4F6FA] border border-slate-200 p-3.5 space-y-1.5">
            <div className="text-[13px] font-extrabold text-[#475569] uppercase">
              So sánh tỉ lệ số mol với hệ số phương trình:
            </div>
            <div
              className="ct-trong text-[21px] text-[#1B263B] text-center py-1"
              role="math"
              data-testid="chatdu-ratio-compare"
              dangerouslySetInnerHTML={{
                __html: veCongThuc(
                  `{${so(res.bang[0].dau)}//${p.A.he}} = ${so(res.thuong[0])} ${cmpSign} {${so(res.bang[1].dau)}//${p.B.he}} = ${so(res.thuong[1])}`,
                ),
              }}
            />
          </div>

          {/* Bảng 3 dòng Ban đầu / Phản ứng / Sau phản ứng (mol) */}
          <div className="space-y-2.5" data-testid="chatdu-table-wrap">
            <div className="text-sm font-extrabold text-[#1B263B]">
              3. Điền bảng số mol (mol) rồi bấm Kiểm tra (nhận cả dấu phẩy và dấu chấm):
            </div>
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full border-collapse text-sm bg-white">
                <thead>
                  <tr className="bg-[#1B263B] text-white">
                    <th className="p-2.5 text-left font-bold">Giai đoạn (mol)</th>
                    {res.bang.map((col, i) => (
                      <th key={`${col.ct}-${i}`} className="p-2.5 text-center font-bold">
                        <span dangerouslySetInnerHTML={{ __html: veCongThuc(col.ct, true) }} />
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-t border-slate-200 bg-slate-50">
                    <th scope="row" className="p-2.5 text-left font-bold text-[#1B263B]">
                      Ban đầu
                    </th>
                    {res.bang.map((col, i) => (
                      <td key={`dau-${i}`} className="p-2.5 text-center font-bold text-[#1B263B] tabular-nums">
                        {so(col.dau)}
                      </td>
                    ))}
                  </tr>
                  <tr className="border-t border-slate-200">
                    <th scope="row" className="p-2.5 text-left font-bold text-[#1B263B]">
                      Phản ứng
                    </th>
                    {res.bang.map((col, i) => {
                      const k = `pu_${i}`;
                      const st = tableChecks[k];
                      return (
                        <td key={k} className="p-2 text-center">
                          <input
                            type="text"
                            inputMode="decimal"
                            data-testid={`chatdu-inp-pu-${i}`}
                            aria-label={`Số mol phản ứng của ${col.ct}`}
                            value={tableInputs[k] ?? ''}
                            onChange={(e) => {
                              setTableInputs((prev) => ({ ...prev, [k]: e.target.value }));
                              setTableChecks((prev) => ({ ...prev, [k]: undefined }));
                            }}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handleCheckTable();
                            }}
                            placeholder="0,..."
                            className={`w-20 sm:w-24 min-h-[40px] px-2 py-1 text-center font-bold rounded-lg border-2 outline-none tabular-nums ${
                              st === 'ok'
                                ? 'border-[#047857] bg-[#ECFDF5] text-[#047857]'
                                : st === 'err'
                                  ? 'border-[#B91C1C] bg-[#FEF2F2] text-[#B91C1C]'
                                  : 'border-slate-300 bg-white text-[#1B263B] focus:border-[#C93C1B]'
                            }`}
                          />
                        </td>
                      );
                    })}
                  </tr>
                  <tr className="border-t border-slate-200">
                    <th scope="row" className="p-2.5 text-left font-bold text-[#1B263B]">
                      Sau phản ứng
                    </th>
                    {res.bang.map((col, i) => {
                      const k = `sau_${i}`;
                      const st = tableChecks[k];
                      return (
                        <td key={k} className="p-2 text-center">
                          <input
                            type="text"
                            inputMode="decimal"
                            data-testid={`chatdu-inp-sau-${i}`}
                            aria-label={`Số mol sau phản ứng của ${col.ct}`}
                            value={tableInputs[k] ?? ''}
                            onChange={(e) => {
                              setTableInputs((prev) => ({ ...prev, [k]: e.target.value }));
                              setTableChecks((prev) => ({ ...prev, [k]: undefined }));
                            }}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handleCheckTable();
                            }}
                            placeholder="0,..."
                            className={`w-20 sm:w-24 min-h-[40px] px-2 py-1 text-center font-bold rounded-lg border-2 outline-none tabular-nums ${
                              st === 'ok'
                                ? 'border-[#047857] bg-[#ECFDF5] text-[#047857]'
                                : st === 'err'
                                  ? 'border-[#B91C1C] bg-[#FEF2F2] text-[#B91C1C]'
                                  : 'border-slate-300 bg-white text-[#1B263B] focus:border-[#C93C1B]'
                            }`}
                          />
                        </td>
                      );
                    })}
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="primary"
                size="md"
                data-testid="chatdu-check-table-btn"
                onClick={handleCheckTable}
                leftIcon={<Check className="w-4 h-4" />}
              >
                Kiểm tra bảng
              </Button>
              <Button
                variant="secondary"
                size="md"
                data-testid="chatdu-reveal-table-btn"
                onClick={handleRevealTable}
                leftIcon={<Eye className="w-4 h-4" />}
              >
                Hiện đáp án
              </Button>
            </div>
          </div>

          {/* Câu kết chỉ hiện sau khi điền xong bảng (hoặc bấm Hiện đáp án) */}
          {tableCompleted && (
            <div
              data-testid="chatdu-conclusion"
              className="rounded-xl bg-[#EFF6FF] border border-blue-200 px-4 py-3 text-[15px] font-bold text-[#1B263B] leading-relaxed"
            >
              {res.du ? (
                <>
                  Dư <span className="text-[#C93C1B]">{so(res.du.mol)} mol</span>{' '}
                  <span dangerouslySetInnerHTML={{ __html: veCongThuc(res.du.ct, true) }} />, tức{' '}
                  <span className="text-[#C93C1B]">{so(res.du.gam)} g</span>. Tạo thành{' '}
                  {res.sanPham.map((sp, i) => (
                    <React.Fragment key={sp.ct}>
                      {i > 0 && ' và '}
                      <span className="text-[#1D4ED8]">{so(sp.gam)} g</span>{' '}
                      <span dangerouslySetInnerHTML={{ __html: veCongThuc(sp.ct, true) }} /> ({so(sp.mol)} mol)
                    </React.Fragment>
                  ))}
                  .
                </>
              ) : (
                <>
                  Phản ứng vừa đủ, không còn chất dư. Tạo thành{' '}
                  {res.sanPham.map((sp, i) => (
                    <React.Fragment key={sp.ct}>
                      {i > 0 && ' và '}
                      <span className="text-[#1D4ED8]">{so(sp.gam)} g</span>{' '}
                      <span dangerouslySetInnerHTML={{ __html: veCongThuc(sp.ct, true) }} /> ({so(sp.mol)} mol)
                    </React.Fragment>
                  ))}
                  .
                </>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
