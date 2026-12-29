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

function prefersReducedMotion() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  try {
    return Boolean(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  } catch {
    return false;
  }
}

function parseNumVN(raw) {
  const s = String(raw ?? '').trim().replace(/\s+/g, '').replace(/,/g, '.');
  if (!s || !/^[+-]?(\d+\.?\d*|\.\d+)$/.test(s)) return Number.NaN;
  const n = Number(s);
  return Number.isFinite(n) ? n : Number.NaN;
}

/**
 * Vẽ một phân tử / nguyên tử theo mảng tọa độ trong HAT và bán kính BK,
 * dùng màu nguyên tố từ bảng màu chung getAtomStyle của web.
 */
function ParticleGroup({ formula, cx, cy, scale = 1 }) {
  const atoms = HAT[formula] || [[formula, 0, 0]];
  return (
    <g transform={`translate(${cx} ${cy}) scale(${scale})`}>
      {atoms.map(([el, dx, dy], idx) => {
        const r = BK[el] || 10;
        const st = getAtomStyle(el);
        return (
          <g key={`${el}-${idx}`}>
            <circle
              cx={dx}
              cy={dy}
              r={r}
              fill={st.c}
              stroke={st.dk}
              strokeWidth="1.4"
            />
            <text
              x={dx}
              y={dy + (r <= 8 ? 3.2 : 4)}
              textAnchor="middle"
              fontSize={r <= 8 ? 9.5 : 10.5}
              fontWeight="800"
              fill={st.t}
            >
              {el}
            </text>
          </g>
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
}) {
  const isNarrow = useIsNarrowViewport();
  const [rxIdx, setRxIdx] = useState(0);
  const p = PHAN_UNG_DU[rxIdx] || PHAN_UNG_DU[0];

  // Mặc định: A = 2 lần hệ số, B = 3 lần hệ số (tạo tình huống dư rõ ràng để học sinh dự đoán)
  const [countA, setCountA] = useState(() => 2 * p.A.he);
  const [countB, setCountB] = useState(() => 3 * p.B.he);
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

    if (prefersReducedMotion() || res.luot <= 0) {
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

  // Bố cục hình SVG xếp theo cột (1 cột = 1 lượt phản ứng)
  const colW = isNarrow ? 64 : 112;
  const padX = isNarrow ? 8 : 16;
  const soCot = res.soCot;
  const svgW = Math.max(isNarrow ? 320 : 480, soCot * colW + padX * 2);
  const startX = (svgW - soCot * colW) / 2;
  const pScale = isNarrow ? 0.62 : 0.88;

  const maxReactParticlesInCol = p.A.he + p.B.he;
  const rowStep = isNarrow ? 30 : 40;
  const topBoxY = 30;
  const topBoxH = Math.max(86, maxReactParticlesInCol * rowStep + 22);
  const arrowY1 = topBoxY + topBoxH + 8;
  const arrowY2 = arrowY1 + 26;
  const prodTotalPerCol = p.sp.reduce((s, sp) => s + sp.he, 0);
  const botBoxY = arrowY2 + 8;
  const botBoxH = Math.max(70, prodTotalPerCol * rowStep + 22);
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
          {teacherMode && !isStudentView && (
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

            // Tọa độ các hạt tham gia trong cột cIdx
            const reactantSlots = [];
            if (hasA) {
              for (let k = 0; k < p.A.he; k += 1) reactantSlots.push(p.A.ct);
            }
            if (hasB) {
              for (let k = 0; k < p.B.he; k += 1) reactantSlots.push(p.B.ct);
            }

            // Tọa độ sản phẩm trong cột cIdx (khi đã phản ứng)
            const prodSlots = [];
            if (isReactedTurn) {
              for (const sp of p.sp) {
                for (let k = 0; k < sp.he; k += 1) prodSlots.push(sp.ct);
              }
            }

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
                {reactantSlots.map((f, rIdx) => {
                  const py = topBoxY + 20 + rIdx * rowStep;
                  return <ParticleGroup key={`r-${rIdx}`} formula={f} cx={cx} cy={py} scale={pScale} />;
                })}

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
                    {prodSlots.map((f, pIdx) => {
                      const py = botBoxY + 22 + pIdx * rowStep;
                      return <ParticleGroup key={`sp-${pIdx}`} formula={f} cx={cx} cy={py} scale={pScale} />;
                    })}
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
                ? `Đúng — ${predReason}`
                : `Chưa đúng — ${predReason}`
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
