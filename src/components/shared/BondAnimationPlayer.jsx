import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  CHAT_ION,
  CHAT_CHUNG,
  trangThaiIon,
  loiThoaiIon,
  trangThaiChung,
  loiThoaiChung,
} from '../../data/kho/hoatHoaLienKet';
import { playSound } from '../../utils/helpers';
import { giamChuyenDong, MOTION_CHANGE_EVENT } from '../../utils/chuyenDong';
import ChemText from './ChemText';

function SmallArrow({ x1, y1, x2, y2, color, opacity = 1 }) {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const head = 7;
  const sx = x2 - (head - 2) * Math.cos(angle);
  const sy = y2 - (head - 2) * Math.sin(angle);
  const p1x = x2 - head * Math.cos(angle + 0.48);
  const p1y = y2 - head * Math.sin(angle + 0.48);
  const p2x = x2 - head * Math.cos(angle - 0.48);
  const p2y = y2 - head * Math.sin(angle - 0.48);
  return (
    <g opacity={opacity}>
      <path d={`M${x1} ${y1}L${sx.toFixed(1)} ${sy.toFixed(1)}`} stroke={color} strokeWidth="2.2" fill="none" />
      <path d={`M${x2} ${y2}L${p1x.toFixed(1)} ${p1y.toFixed(1)}L${p2x.toFixed(1)} ${p2y.toFixed(1)}Z`} fill={color} />
    </g>
  );
}

/**
 * Component hoạt họa electron khi tạo liên kết (Ion · Cộng hóa trị · Cho–Nhận).
 * Vẽ thuần theo kết quả từ hoatHoaLienKet.js (trangThaiIon / trangThaiChung), không tự tính lại tọa độ hay màu.
 */
export default function BondAnimationPlayer({
  kind = 'ion', // 'ion' | 'chung'
  ma = 'NaCl',
  showEquations = false,
  hideControls = false,
  controlledT = null,
  onProgressChange = null,
  beforeBtnTestId = 'bond-anim-before-btn',
  afterBtnTestId = 'bond-anim-after-btn',
  testId = 'bond-anim-player',
  soundEnabled = false,
  className = '',
}) {
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [slow, setSlow] = useState(false);

  const rafRef = useRef(null);
  const intervalRef = useRef(null);
  const tRef = useRef(0);
  const lastTsRef = useRef(null);

  const effectiveT = hideControls
    ? 0
    : controlledT !== null && controlledT !== undefined
      ? Math.max(0, Math.min(1, Number(controlledT) || 0))
      : t;

  tRef.current = effectiveT;

  const stopAnim = () => {
    if (rafRef.current !== null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(rafRef.current);
    }
    rafRef.current = null;
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
    }
    intervalRef.current = null;
    lastTsRef.current = null;
  };

  // Đổi chất / đổi chế độ / ẩn điều khiển -> đứng lại ở Trước (t = 0), không tự chạy
  useEffect(() => {
    stopAnim();
    setPlaying(false);
    setT(0);
  }, [kind, ma, hideControls]);

  // Tự dừng khi rời tab trình duyệt
  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    const onVis = () => {
      if (document.hidden) {
        stopAnim();
        setPlaying(false);
      }
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  // Khi người dùng tắt Chuyển động trong lúc đang chạy, nhảy thẳng tới kết quả (t = 1)
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const onMotionChange = () => {
      if (giamChuyenDong() && playing) {
        stopAnim();
        setPlaying(false);
        tRef.current = 1;
        setT(1);
      }
    };
    window.addEventListener(MOTION_CHANGE_EVENT, onMotionChange);
    return () => window.removeEventListener(MOTION_CHANGE_EVENT, onMotionChange);
  }, [playing]);

  // Vòng chạy hoạt họa (rAF 5s / Chậm 10s).
  useEffect(() => {
    stopAnim();
    if (!playing || hideControls) return undefined;

    const durationMs = slow ? 10000 : 5000;
    lastTsRef.current = null;

    const tick = (now) => {
      if (lastTsRef.current === null) {
        lastTsRef.current = now;
      }
      const dt = Math.max(0, Math.min(100, now - lastTsRef.current));
      lastTsRef.current = now;
      const next = Math.min(1, tRef.current + dt / durationMs);
      tRef.current = next;
      setT(next);
      if (next >= 1) {
        rafRef.current = null;
        setPlaying(false);
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return stopAnim;
  }, [playing, slow, hideControls]);

  const validKey = useMemo(() => {
    if (kind === 'ion') return CHAT_ION[ma] ? ma : 'NaCl';
    return CHAT_CHUNG[ma] ? ma : 'HCl';
  }, [kind, ma]);

  const state = useMemo(
    () => (kind === 'ion' ? trangThaiIon(validKey, effectiveT) : trangThaiChung(validKey, effectiveT)),
    [kind, validKey, effectiveT],
  );

  const caption = useMemo(
    () => (kind === 'ion' ? loiThoaiIon(validKey, state.pha) : loiThoaiChung(validKey, state.pha)),
    [kind, validKey, state.pha],
  );

  useEffect(() => {
    onProgressChange?.(effectiveT, state);
  }, [effectiveT, state, onProgressChange]);

  const handleTogglePlay = () => {
    if (hideControls) return;
    playSound('click', soundEnabled);
    if (giamChuyenDong()) {
      stopAnim();
      setPlaying(false);
      const nextT = effectiveT >= 0.999 ? 0 : 1;
      tRef.current = nextT;
      setT(nextT);
      return;
    }
    if (playing) {
      stopAnim();
      setPlaying(false);
      return;
    }
    if (effectiveT >= 0.999) {
      tRef.current = 0;
      setT(0);
    }
    setPlaying(true);
  };

  const handleJump = (targetT) => {
    if (hideControls) return;
    playSound('click', soundEnabled);
    stopAnim();
    setPlaying(false);
    tRef.current = targetT;
    setT(targetT);
  };

  const primaryLabel = playing
    ? 'Dừng'
    : effectiveT >= 0.999
      ? 'Xem lại'
      : kind === 'ion'
        ? 'Xem electron chuyển'
        : 'Xem electron góp chung';

  const renderIonSvg = () => {
    const { W, H, nguyenTu, electron, pha, hut } = state;
    const viewH = H + 22;
    const fontScale = W > 400 ? 1.16 : 1;
    const labelSize = Math.round(15 * fontScale * 10) / 10;
    const subSize = Math.round(13.5 * fontScale * 10) / 10;

    return (
      <svg
        viewBox={`0 0 ${W} ${viewH}`}
        className="w-full max-w-[540px] mx-auto h-auto block select-none"
        role="img"
        aria-label={`Hoạt họa tạo liên kết ion ${CHAT_ION[validKey].ten}`}
        data-testid={`${testId}-svg`}
        data-bond-kind="ion"
        data-bond-ma={validKey}
        data-bond-t={effectiveT.toFixed(3)}
        fontFamily='"Inter Variable", Inter, system-ui, sans-serif'
      >
        {/* Các nguyên tử / ion */}
        {nguyenTu.map((a, idx) => (
          <g key={`nt-${idx}`} data-atom-symbol={a.kh} data-atom-index={idx}>
            {a.vong.map((v, vi) => (
              <circle
                key={`v-${vi}`}
                cx={a.cx}
                cy={a.cy}
                r={v.r}
                fill="none"
                stroke={a.mau}
                strokeOpacity={Math.max(0, v.mo) * 0.55}
                strokeWidth={v.trong ? 1.6 : 1.8}
                strokeDasharray={v.trong ? '4 4' : undefined}
              />
            ))}

            {/* Hạt nhân bán kính 14 */}
            <circle cx={a.cx} cy={a.cy} r={14} fill={a.mau} />
            <text
              x={a.cx}
              y={a.cy + 4.8}
              textAnchor="middle"
              fontSize={13}
              fontWeight="800"
              fill="#FFFFFF"
            >
              {a.kh}
            </text>

            {/* Electron có sẵn */}
            {a.e.map((el, ei) => (
              <circle
                key={`e-${ei}`}
                cx={el.p[0]}
                cy={el.p[1]}
                r={4.5}
                fill={a.mau}
                fillOpacity={el.ngoai ? 1 : 0.45}
                stroke="#FFFFFF"
                strokeWidth="1"
                data-bond-electron="true"
                data-electron-color={a.mau}
                data-electron-outer={el.ngoai ? 'true' : 'false'}
                data-owner-index={idx}
              />
            ))}

            {/* Nhãn tên / ion, cấu hình, số hạt */}
            <text
              x={a.cx}
              y={194}
              textAnchor="middle"
              fontSize={labelSize}
              fontWeight="800"
              fill={a.mau}
            >
              {a.nhan}
            </text>
            <text
              x={a.cx}
              y={214}
              textAnchor="middle"
              fontSize={subSize}
              fontWeight="600"
              fill="#475569"
            >
              {a.cauHinh}
            </text>
            <text
              x={a.cx}
              y={234}
              textAnchor="middle"
              fontSize={subSize}
              fontWeight="700"
              fill="#1B263B"
              data-testid={`bond-ion-count-${idx}`}
            >
              {a.dem}
            </text>
          </g>
        ))}

        {/* Pha 3: hai mũi tên ngắn chỉ vào nhau phía trên các vòng electron, giữa hai ion (không đè vòng hay e nào) */}
        {pha === 3 && hut > 0 && nguyenTu.slice(0, -1).map((left, idx) => {
          const right = nguyenTu[idx + 1];
          const midX = (left.cx + right.cx) / 2;
          const yArrow = 16;
          return (
            <g key={`hut-${idx}`} data-testid={`bond-ion-attract-${idx}`}>
              <SmallArrow x1={midX - 24} y1={yArrow} x2={midX - 4} y2={yArrow} color="#1B263B" opacity={hut} />
              <SmallArrow x1={midX + 24} y1={yArrow} x2={midX + 4} y2={yArrow} color="#1B263B" opacity={hut} />
            </g>
          );
        })}

        {/* Electron đang chuyển vẽ trên cùng (khi đang khóa ở màn học sinh chưa trả lời: không vẽ đường cong, không vòng chờ, không nhấp nháy, vẽ giống hệt e lớp ngoài) */}
        {electron.map((el, ei) => (
          <g key={`tr-${ei}`}>
            {!hideControls && pha <= 1 && (
              <path
                d={`M${el.tu[0].toFixed(1)} ${el.tu[1].toFixed(1)} Q${el.giua[0].toFixed(1)} ${el.giua[1].toFixed(1)} ${el.den[0].toFixed(1)} ${el.den[1].toFixed(1)}`}
                fill="none"
                stroke={el.mau}
                strokeOpacity="0.65"
                strokeWidth="1.6"
                strokeDasharray="4 4"
                data-transfer-arc="true"
              />
            )}
            {!hideControls && el.choTrong && (
              <circle
                cx={el.den[0]}
                cy={el.den[1]}
                r={6.5}
                fill="none"
                stroke={el.mau}
                strokeWidth="1.7"
                strokeDasharray="3 3"
                data-vacancy-ring="true"
              />
            )}
            {!hideControls && el.vet.map((vp, vi) => (
              <circle
                key={`vet-${vi}`}
                cx={vp[0]}
                cy={vp[1]}
                r={[4.2, 3.3, 2.4][vi] || 2.4}
                fill={el.mau}
                fillOpacity={[0.45, 0.28, 0.14][vi] || 0.14}
              />
            ))}
            <circle
              cx={el.p[0]}
              cy={el.p[1]}
              r={hideControls ? 4.5 : 6.5}
              fill={el.mau}
              stroke={hideControls ? '#FFFFFF' : '#1B263B'}
              strokeWidth={hideControls ? '1' : '1.8'}
              className={!hideControls && el.nhay ? 'animate-pulse' : undefined}
              data-bond-electron="true"
              data-transfer-electron="true"
              data-electron-color={el.mau}
            />
          </g>
        ))}
      </svg>
    );
  };

  const renderChungSvg = () => {
    const { khung, nguyenTu, e, vung, ngoac } = state;
    const vbX = khung[0];
    const vbY = khung[1];
    const vbW = khung[2] + (validKey === 'NH4' ? 14 : 0);
    const vbH = khung[3];

    // Khung ngoặc vuông cho NH4+
    let bx0 = Infinity;
    let bx1 = -Infinity;
    let by0 = Infinity;
    let by1 = -Infinity;
    if (validKey === 'NH4') {
      for (const a of nguyenTu) {
        const rMax = a.vong[a.vong.length - 1] || 0;
        bx0 = Math.min(bx0, a.cx - rMax - 6);
        bx1 = Math.max(bx1, a.cx + rMax + 6);
        by0 = Math.min(by0, a.cy - rMax - 4);
        by1 = Math.max(by1, a.cy + rMax + 4);
      }
    }

    return (
      <svg
        viewBox={`${vbX} ${vbY} ${vbW} ${vbH}`}
        className="w-full max-w-[520px] mx-auto h-auto block select-none"
        role="img"
        aria-label={`Hoạt họa tạo liên kết cộng hóa trị ${CHAT_CHUNG[validKey].ten}`}
        data-testid={`${testId}-svg`}
        data-bond-kind="chung"
        data-bond-ma={validKey}
        data-bond-t={effectiveT.toFixed(3)}
        fontFamily='"Inter Variable", Inter, system-ui, sans-serif'
      >
        {/* Vùng nền vàng nhạt bo góc sau cặp electron chung */}
        {vung.map((v, vi) => (
          <g key={`vung-${vi}`} transform={`translate(${v.x} ${v.y}) rotate(${v.g})`} opacity={v.mo}>
            <rect
              x={-v.rong / 2}
              y={-v.cao / 2}
              width={v.rong}
              height={v.cao}
              rx={10}
              fill="#FEF3C7"
              stroke="#F59E0B"
              strokeWidth="1.5"
            />
          </g>
        ))}

        {/* Các vòng vỏ và hạt nhân bán kính 12 */}
        {nguyenTu.map((a, idx) => (
          <g key={`nt-${idx}`} data-atom-symbol={a.kh}>
            {a.vong.map((r, ri) => (
              <circle
                key={`v-${ri}`}
                cx={a.cx}
                cy={a.cy}
                r={r}
                fill="none"
                stroke={a.mau}
                strokeOpacity="0.5"
                strokeWidth="1.6"
              />
            ))}
            <circle cx={a.cx} cy={a.cy} r={12} fill={a.mau} />
            <text
              x={a.cx}
              y={a.cy + 4.4}
              textAnchor="middle"
              fontSize={a.kh.length > 1 ? 11 : 12.5}
              fontWeight="800"
              fill="#FFFFFF"
            >
              {a.kh}
            </text>
          </g>
        ))}

        {/* Toàn bộ electron (trong mờ 0,45; riêng và chung rõ nét) */}
        {e.map((el, ei) => (
          <circle
            key={`e-${ei}`}
            cx={el.p[0]}
            cy={el.p[1]}
            r={el.loai === 'chung' ? 5.2 : 4.5}
            fill={el.mau}
            fillOpacity={el.loai === 'trong' ? 0.45 : 1}
            stroke={el.loai === 'chung' ? '#1B263B' : '#FFFFFF'}
            strokeWidth={el.loai === 'chung' ? 1.4 : 1}
            data-bond-electron="true"
            data-electron-kind={el.loai}
            data-electron-color={el.mau}
          />
        ))}

        {/* Mũi tên nhỏ N → H cạnh liên kết cho – nhận phía trên của NH4+ ở cảnh cuối */}
        {validKey === 'NH4' && ngoac > 0 && (
          <g opacity={ngoac} data-testid="bond-nh4-dative-arrow">
            <SmallArrow
              x1={18}
              y1={-28}
              x2={18}
              y2={-60}
              color={nguyenTu[0]?.mau || '#3566DB'}
              opacity={1}
            />
            <text
              x={25}
              y={-40}
              textAnchor="start"
              fontSize={11.5}
              fontWeight="800"
              fill={nguyenTu[0]?.mau || '#3566DB'}
              paintOrder="stroke"
              stroke="#FFFFFF"
              strokeWidth="3.5"
            >
              N → H
            </text>
          </g>
        )}

        {/* Dấu ngoặc vuông và dấu + cho NH4+ */}
        {validKey === 'NH4' && ngoac > 0 && Number.isFinite(bx0) && (
          <g opacity={ngoac} data-testid="bond-nh4-brackets">
            <path
              d={`M${bx0 + 10} ${by0} H${bx0} V${by1} H${bx0 + 10}`}
              fill="none"
              stroke="#1B263B"
              strokeWidth="2.4"
            />
            <path
              d={`M${bx1 - 10} ${by0} H${bx1} V${by1} H${bx1 - 10}`}
              fill="none"
              stroke="#1B263B"
              strokeWidth="2.4"
            />
            <text
              x={bx1 + 10}
              y={by0 + 14}
              textAnchor="middle"
              fontSize={18}
              fontWeight="800"
              fill="#1B263B"
            >
              +
            </text>
          </g>
        )}
      </svg>
    );
  };

  return (
    <div className={`space-y-3 ${className}`} data-testid={testId}>
      <div className="bg-white rounded-xl border border-[#CBD5E1] p-2.5 sm:p-3 overflow-hidden">
        {kind === 'ion' ? renderIonSvg() : renderChungSvg()}
      </div>

      {!hideControls && (
        <div className="space-y-2.5">
          {/* Thanh nút điều khiển chung */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-testid="bond-anim-play-btn"
              onClick={handleTogglePlay}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[#C93C1B] hover:bg-[#B23315] text-white text-[14px] sm:text-[15px] font-bold cursor-pointer transition shadow-xs"
            >
              {primaryLabel}
            </button>

            <button
              type="button"
              data-testid={beforeBtnTestId}
              onClick={() => handleJump(0)}
              className={`min-h-[44px] px-3.5 py-2 rounded-xl border text-[14px] font-bold cursor-pointer transition ${
                effectiveT <= 0.001 && !playing
                  ? 'bg-[#1B263B] text-white border-[#1B263B]'
                  : 'bg-white text-[#1B263B] border-slate-300 hover:bg-slate-50'
              }`}
            >
              Trước
            </button>

            <button
              type="button"
              data-testid={afterBtnTestId}
              onClick={() => handleJump(1)}
              className={`min-h-[44px] px-3.5 py-2 rounded-xl border text-[14px] font-bold cursor-pointer transition ${
                effectiveT >= 0.999 && !playing
                  ? 'bg-[#1B263B] text-white border-[#1B263B]'
                  : 'bg-white text-[#1B263B] border-slate-300 hover:bg-slate-50'
              }`}
            >
              Sau
            </button>

            <button
              type="button"
              data-testid="bond-anim-slow-btn"
              aria-pressed={slow}
              onClick={() => {
                setSlow((s) => !s);
                playSound('click', soundEnabled);
              }}
              className={`min-h-[44px] px-3.5 py-2 rounded-xl border text-[14px] font-bold cursor-pointer transition ${
                slow
                  ? 'bg-[#1B263B] text-white border-[#1B263B]'
                  : 'bg-white text-[#1B263B] border-slate-300 hover:bg-slate-50'
              }`}
            >
              Chậm{slow ? ' (10s)' : ''}
            </button>
          </div>

          {/* Thanh trượt tiến trình */}
          <div className="flex items-center gap-3 px-1">
            <input
              type="range"
              min={0}
              max={1}
              step={0.005}
              value={effectiveT}
              aria-label="Tiến trình tạo liên kết"
              data-testid="bond-anim-slider"
              onChange={(ev) => {
                stopAnim();
                setPlaying(false);
                const val = Number(ev.target.value);
                tRef.current = val;
                setT(val);
              }}
              className="w-full h-2 accent-[#C93C1B] cursor-pointer"
            />
          </div>

          {/* Một dòng lời thoại đổi theo pha */}
          <div
            aria-live="polite"
            data-testid="bond-anim-caption"
            className="rounded-xl bg-white border border-slate-200 px-3.5 py-2.5 text-[14.5px] sm:text-[15px] text-[#1B263B] font-medium leading-relaxed"
          >
            <ChemText text={caption} />
          </div>

          {/* Liên kết ion lớp 10 ở pha 2, 3 hiện thêm 3 dòng phương trình nhường-nhận-hút */}
          {kind === 'ion' && showEquations && state.pha >= 2 && CHAT_ION[validKey]?.pt && (
            <div
              data-testid="bond-anim-equations"
              className="rounded-xl bg-[#EFF6FF] border border-blue-200 px-3.5 py-2.5 space-y-1 text-[14px] font-bold text-[#1D4ED8]"
            >
              {CHAT_ION[validKey].pt.map((line, i) => (
                <div key={i}>
                  <ChemText text={line} />
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
