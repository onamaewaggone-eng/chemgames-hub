import React, { useState, useMemo } from 'react';
import { Check, ArrowRight, Eye } from '../Icons';
import { TeacherPanel, EmptyFilterState, GameHUD, QuickGuideCard } from '../SharedUI';
import { playSound, useGameTimer } from '../../utils/helpers';

/* ---------- GAME 9: VẼ Ô LƯỢNG TỬ (ORBITAL AO) & TUẦN HOÀN (LỚP 10) ---------- */
const ORBITAL_SUBSHELLS = [
  { key: '1s', label: '1s', boxes: 1, capacity: 2 },
  { key: '2s', label: '2s', boxes: 1, capacity: 2 },
  { key: '2p', label: '2p', boxes: 3, capacity: 6 },
  { key: '3s', label: '3s', boxes: 1, capacity: 2 },
  { key: '3p', label: '3p', boxes: 3, capacity: 6 },
  { key: '4s', label: '4s', boxes: 1, capacity: 2 },
  { key: '3d', label: '3d', boxes: 5, capacity: 10 },
];

function createEmptyOrbitals() {
  const obj = {};
  ORBITAL_SUBSHELLS.forEach(s => { obj[s.key] = Array(s.boxes).fill(0); });
  return obj;
}

function buildSolutionOrbitals(z) {
  const obj = createEmptyOrbitals();
  if (z === 24) {
    // Cr: [Ar] 3d⁵ 4s¹ (bán bão hòa)
    obj['1s'] = [2]; obj['2s'] = [2]; obj['2p'] = [2, 2, 2];
    obj['3s'] = [2]; obj['3p'] = [2, 2, 2];
    obj['4s'] = [1]; obj['3d'] = [1, 1, 1, 1, 1];
    return obj;
  }
  if (z === 29) {
    // Cu: [Ar] 3d¹⁰ 4s¹ (bão hòa)
    obj['1s'] = [2]; obj['2s'] = [2]; obj['2p'] = [2, 2, 2];
    obj['3s'] = [2]; obj['3p'] = [2, 2, 2];
    obj['4s'] = [1]; obj['3d'] = [2, 2, 2, 2, 2];
    return obj;
  }
  let rem = z;
  for (const s of ORBITAL_SUBSHELLS) {
    if (rem <= 0) break;
    // Pass 1: Hund single spins
    for (let i = 0; i < s.boxes && rem > 0; i++) {
      obj[s.key][i] = 1;
      rem--;
    }
    // Pass 2: Pair spins
    for (let i = 0; i < s.boxes && rem > 0; i++) {
      obj[s.key][i] = 2;
      rem--;
    }
  }
  return obj;
}

export default function OrbitalGame({ items, onScore, soundEnabled, teacherMode, globalStreak, onResetFilter }) {
  const aoItems = useMemo(() => items.filter(i => i.subTab === 'ao'), [items]);
  const trendItems = useMemo(() => items.filter(i => i.subTab === 'trend'), [items]);

  const [tab, setTab] = useState('ao');
  const [aoIdx, setAoIdx] = useState(0);
  const [trendIdx, setTrendIdx] = useState(0);

  // Tab A state
  const [boxes, setBoxes] = useState(createEmptyOrbitals);
  const [outerAns, setOuterAns] = useState('');
  const [unpairedAns, setUnpairedAns] = useState('');
  const [aoFeedback, setAoFeedback] = useState(null);

  // Tab B state
  const [selectedOrder, setSelectedOrder] = useState([]);
  const [trendFeedback, setTrendFeedback] = useState(null);

  const [localScore, setLocalScore] = useState(0);
  const [scoredIds, setScoredIds] = useState(() => new Set());
  const timer = useGameTimer(300);

  const curAo = aoItems[aoIdx % Math.max(1, aoItems.length)];
  const curTrend = trendItems[trendIdx % Math.max(1, trendItems.length)];
  const activeItem = tab === 'ao' ? curAo : curTrend;
  const activeGlobalIndex = items.findIndex(it => it.id === activeItem?.id);

  if (!items.length) return <EmptyFilterState onReset={onResetFilter} />;

  const resetAo = (newIdx) => {
    setAoIdx(newIdx);
    setBoxes(createEmptyOrbitals());
    setOuterAns('');
    setUnpairedAns('');
    setAoFeedback(null);
  };

  const resetTrend = (newIdx) => {
    setTrendIdx(newIdx);
    setSelectedOrder([]);
    setTrendFeedback(null);
  };

  const handleTeacherJump = (globalIdx) => {
    const target = items[globalIdx];
    if (!target) return;
    if (target.subTab === 'ao') {
      setTab('ao');
      const i = aoItems.findIndex(x => x.id === target.id);
      if (i >= 0) resetAo(i);
    } else {
      setTab('trend');
      const i = trendItems.findIndex(x => x.id === target.id);
      if (i >= 0) resetTrend(i);
    }
  };

  const toggleBox = (subKey, boxIdx) => {
    playSound('click', soundEnabled);
    setBoxes(prev => {
      const nextSub = [...prev[subKey]];
      nextSub[boxIdx] = (nextSub[boxIdx] + 1) % 3; // 0 (Trống) -> 1 (↑) -> 2 (↑↓) -> 0
      return { ...prev, [subKey]: nextSub };
    });
    setAoFeedback(null);
  };

  const totalPlacedE = ORBITAL_SUBSHELLS.reduce((sum, s) => sum + (boxes[s.key] || []).reduce((a, b) => a + b, 0), 0);

  const checkOrbital = () => {
    if (!curAo) return;
    const errors = [];

    // 1. Check tổng số e
    if (totalPlacedE !== curAo.z) {
      errors.push(`Sai tổng số electron: bạn đang điền ${totalPlacedE}e (nguyên tử ${curAo.symbol} có Z = ${curAo.z}e).`);
    }

    // 2. Check Nguyên lý vững bền (Aufbau) — hỗ trợ ngoại lệ bán bão hòa Cr (24) & bão hòa Cu (29)
    const isSpecialD = (curAo.z === 24 && boxes['4s'][0] === 1 && boxes['3d'].reduce((a, b) => a + b, 0) === 5) ||
      (curAo.z === 29 && boxes['4s'][0] === 1 && boxes['3d'].reduce((a, b) => a + b, 0) === 10);

    let foundIncomplete = null;
    for (const s of ORBITAL_SUBSHELLS) {
      const subSum = boxes[s.key].reduce((a, b) => a + b, 0);
      if (isSpecialD && s.key === '3d' && foundIncomplete?.key === '4s') {
        continue;
      }
      if (foundIncomplete && subSum > 0) {
        errors.push(`Vi phạm Nguyên lý vững bền (Aufbau): Phân lớp ${foundIncomplete.label} chưa điền đầy mà đã điền sang ${s.label}!`);
        break;
      }
      if (subSum < s.capacity && !foundIncomplete) {
        foundIncomplete = s;
      }
    }
    if ((curAo.z === 24 || curAo.z === 29) && !isSpecialD && errors.length === 0) {
      errors.push(
        curAo.z === 24
          ? 'Chú ý trường hợp đặc biệt Cr (Z = 24): 1e từ 4s nhảy sang 3d để đạt cấu hình bán bão hòa bền vững 3d⁵ 4s¹!'
          : 'Chú ý trường hợp đặc biệt Cu (Z = 29): 1e từ 4s nhảy sang 3d để đạt cấu hình bão hòa bền vững 3d¹⁰ 4s¹!'
      );
    }

    // 3. Check Quy tắc Hund
    for (const s of ORBITAL_SUBSHELLS) {
      if (s.boxes > 1) {
        const arr = boxes[s.key];
        const hasPair = arr.some(v => v === 2);
        const hasEmpty = arr.some(v => v === 0);
        if (hasPair && hasEmpty) {
          errors.push(`Vi phạm Quy tắc Hund tại phân lớp ${s.label}: Phải rải electron độc thân (↑) vào hết các ô trống trước khi ghép đôi (↑↓)!`);
          break;
        }
      }
    }

    // 4. Check Nguyên lý Pauli (đảm bảo mỗi ô <= 2e ngược spin)
    const pauliOk = ORBITAL_SUBSHELLS.every(s => boxes[s.key].every(v => v >= 0 && v <= 2));
    if (!pauliOk) {
      errors.push('Vi phạm Nguyên lý loại trừ Pauli: Mỗi AO chỉ chứa tối đa 2 electron có spin ngược chiều.');
    }

    if (errors.length > 0) {
      playSound('wrong', soundEnabled);
      onScore(0, false);
      setAoFeedback({ ok: false, msgs: errors });
      return;
    }

    // 5. Check 2 câu chốt nhanh
    const outerOk = Number(outerAns) === curAo.outerE;
    const unpOk = Number(unpairedAns) === curAo.unpairedE;
    if (!outerAns || !unpairedAns || !outerOk || !unpOk) {
      playSound('wrong', soundEnabled);
      setAoFeedback({
        ok: false,
        msgs: [
          '✓ Sơ đồ ô lượng tử đã chuẩn cả 3 quy tắc (Vững bền, Pauli, Hund)!',
          !outerOk ? `Kiểm tra lại số electron lớp ngoài cùng của ${curAo.symbol} (gợi ý: chú ý lớp có số n lớn nhất).` : '✓ Số electron lớp ngoài cùng chính xác.',
          !unpOk ? `Kiểm tra lại số electron độc thân (đếm số ô chỉ có 1 mũi tên ↑).` : '✓ Số electron độc thân chính xác.',
        ],
      });
      return;
    }

    playSound('correct', soundEnabled);
    const alreadyScored = scoredIds.has(curAo.id);
    if (!alreadyScored) {
      setScoredIds(prev => new Set(prev).add(curAo.id));
      setLocalScore(s => s + 20);
      onScore(20, true);
    }
    setAoFeedback({
      ok: true,
      msgs: [
        `Xuất sắc! Đạt chuẩn Nguyên lý vững bền, Pauli & Quy tắc Hund cho ${curAo.symbol} (${curAo.configText}).`,
        `Chốt nhanh chuẩn: ${curAo.outerE}e lớp ngoài cùng · ${curAo.unpairedE}e độc thân.${alreadyScored ? ' (Đã ghi nhận điểm bài này)' : ' (+20 điểm)'}`,
      ],
    });
  };

  const loadAoSample = () => {
    if (!curAo) return;
    setBoxes(buildSolutionOrbitals(curAo.z));
    setOuterAns(String(curAo.outerE));
    setUnpairedAns(String(curAo.unpairedE));
    setAoFeedback({ ok: true, msgs: [`Đã điền đáp án mẫu ${curAo.symbol} (Z = ${curAo.z}): ${curAo.configText}.`] });
    playSound('snap', soundEnabled);
  };

  const handleTrendPick = (el) => {
    if (selectedOrder.includes(el)) return;
    playSound('click', soundEnabled);
    setSelectedOrder(p => [...p, el]);
    setTrendFeedback(null);
  };

  const handleTrendCheck = () => {
    if (!curTrend) return;
    if (selectedOrder.length < curTrend.correctOrder.length) {
      playSound('wrong', soundEnabled);
      return setTrendFeedback({ ok: false, msg: 'Hãy chọn đủ tất cả các nguyên tố theo thứ tự tăng dần trước khi kiểm tra!' });
    }
    const isRight = curTrend.correctOrder.every((v, i) => selectedOrder[i] === v);
    if (isRight) {
      playSound('correct', soundEnabled);
      const alreadyScored = scoredIds.has(curTrend.id);
      if (!alreadyScored) {
        setScoredIds(prev => new Set(prev).add(curTrend.id));
        setLocalScore(s => s + 15);
        onScore(15, true);
      }
      setTrendFeedback({
        ok: true,
        msg: `Chính xác! Thứ tự chuẩn: ${curTrend.correctOrder.join(' < ')}.${alreadyScored ? ' (Đã ghi nhận điểm bài này)' : ' (+15 điểm)'}`,
      });
    } else {
      playSound('wrong', soundEnabled);
      onScore(0, false);
      setTrendFeedback({ ok: false, msg: 'Thứ tự chưa chính xác — hãy bấm vào thẻ để sắp xếp lại hoặc xem gợi ý!' });
    }
  };

  return (
    <div className="space-y-4">
      <GameHUD
        label="THPT · Lớp 10 • Ô lượng tử (AO) & Quy luật Bảng tuần hoàn"
        title={tab === 'ao' && curAo ? `${curAo.symbol} (Z = ${curAo.z})` : curTrend?.property || 'Quy luật BTH'}
        subtitle={tab === 'ao' && curAo ? curAo.name : `Bài ${(trendIdx % Math.max(1, trendItems.length)) + 1}/${trendItems.length}`}
        timer={timer} score={localScore} streak={globalStreak}
        selector={
          <div className="flex gap-1.5">
            <button onClick={() => setTab('ao')} className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer ${tab === 'ao' ? 'bg-[#E84A27] text-white' : 'bg-white/15 text-slate-200'}`}>
              Tab A: Ô lượng tử ({aoItems.length})
            </button>
            <button onClick={() => setTab('trend')} className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer ${tab === 'trend' ? 'bg-[#E84A27] text-white' : 'bg-white/15 text-slate-200'}`}>
              Tab B: Quy luật BTH ({trendItems.length})
            </button>
          </div>
        }
      />

      <TeacherPanel enabled={teacherMode} items={items} currentIndex={Math.max(0, activeGlobalIndex)} onSelectIndex={handleTeacherJump} currentItem={activeItem} />

      {tab === 'ao' && curAo && (
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-5">
          {/* Chọn nhanh 8 nguyên tố */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {aoItems.map((el, i) => (
                <button
                  key={el.id}
                  onClick={() => resetAo(i)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border-2 cursor-pointer transition ${
                    aoIdx % aoItems.length === i
                      ? 'bg-[#1B263B] text-white border-[#1B263B]'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-[#1B263B]'
                  }`}
                >
                  {el.symbol} ({el.z})
                </button>
              ))}
            </div>
            <div className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border ${
              totalPlacedE === curAo.z ? 'bg-emerald-50 text-emerald-700 border-emerald-300' : 'bg-slate-100 text-slate-700 border-slate-200'
            }`}>
              Đã điền: {totalPlacedE} / {curAo.z} e
            </div>
          </div>

          {/* Dãy ô lượng tử 1s -> 3d */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 overflow-x-auto">
            <div className="text-[11px] font-bold text-slate-500 mb-3 flex flex-wrap items-center justify-between gap-2">
              <span>Bấm từng ô lượng tử để xoay vòng: <b>Trống → ↑ → ↑↓ → Trống</b> (Thứ tự mức năng lượng tăng dần)</span>
              <span className="text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">Pauli: tối đa 2e ngược spin ↑↓ / AO</span>
            </div>

            <div className="flex flex-wrap items-end gap-4">
              {ORBITAL_SUBSHELLS.map(sub => {
                const subArr = boxes[sub.key] || [];
                const subTotal = subArr.reduce((a, b) => a + b, 0);
                return (
                  <div key={sub.key} className="flex flex-col items-center gap-1.5">
                    <div className="flex items-center">
                      {subArr.map((val, bi) => (
                        <button
                          key={bi}
                          onClick={() => toggleBox(sub.key, bi)}
                          className={`w-11 h-11 sm:w-12 sm:h-12 border-2 flex items-center justify-center text-lg sm:text-xl font-black transition cursor-pointer select-none ${
                            bi > 0 ? '-ml-[2px]' : 'rounded-l-lg'
                          } ${bi === subArr.length - 1 ? 'rounded-r-lg' : ''} ${
                            val === 0
                              ? 'bg-white border-slate-300 text-slate-300 hover:border-[#E84A27]'
                              : val === 1
                              ? 'bg-amber-50 border-amber-400 text-[#E84A27]'
                              : 'bg-blue-50 border-blue-500 text-[#1B263B]'
                          }`}
                          title={`Phân lớp ${sub.label} — ô #${bi + 1}`}
                        >
                          {val === 0 ? '' : val === 1 ? '↑' : '↑↓'}
                        </button>
                      ))}
                    </div>
                    <div className="text-xs font-extrabold text-[#1B263B]">
                      {sub.label}<sup className="text-[#E84A27]">{subTotal > 0 ? subTotal : ''}</sup>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 2 câu hỏi chốt nhanh */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 space-y-2">
              <div className="text-xs font-extrabold text-[#1B263B]">1. Số electron lớp ngoài cùng của {curAo.symbol}:</div>
              <div className="flex flex-wrap gap-1.5">
                {[1, 2, 3, 4, 5, 6, 7, 8].map(num => (
                  <button
                    key={num}
                    onClick={() => { setOuterAns(String(num)); setAoFeedback(null); }}
                    className={`w-9 h-9 rounded-xl text-sm font-extrabold border-2 cursor-pointer ${
                      outerAns === String(num) ? 'bg-[#E84A27] text-white border-[#E84A27]' : 'bg-white text-slate-700 border-slate-200 hover:border-[#1B263B]'
                    }`}
                  >
                    {num}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 space-y-2">
              <div className="text-xs font-extrabold text-[#1B263B]">2. Số electron độc thân của {curAo.symbol}:</div>
              <div className="flex flex-wrap gap-1.5">
                {[0, 1, 2, 3, 4, 5, 6].map(num => (
                  <button
                    key={num}
                    onClick={() => { setUnpairedAns(String(num)); setAoFeedback(null); }}
                    className={`w-9 h-9 rounded-xl text-sm font-extrabold border-2 cursor-pointer ${
                      unpairedAns === String(num) ? 'bg-[#1B263B] text-white border-[#1B263B]' : 'bg-white text-slate-700 border-slate-200 hover:border-[#1B263B]'
                    }`}
                  >
                    {num}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button onClick={checkOrbital} className="bg-[#E84A27] text-white font-bold px-5 py-2.5 rounded-xl cursor-pointer flex items-center gap-2"><Check className="w-4 h-4" /> Kiểm tra</button>
            <button onClick={() => { setBoxes(createEmptyOrbitals()); setOuterAns(''); setUnpairedAns(''); setAoFeedback(null); }} className="bg-white border border-slate-200 text-slate-700 font-semibold px-4 py-2.5 rounded-xl cursor-pointer">Xóa hết</button>
            <button onClick={loadAoSample} className="bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold text-xs px-4 py-2.5 rounded-xl cursor-pointer flex items-center gap-1.5"><Eye className="w-4 h-4" /> Đáp án mẫu</button>
            <button onClick={() => resetAo((aoIdx + 1) % aoItems.length)} className="ml-auto bg-[#1B263B] text-white font-semibold px-4 py-2.5 rounded-xl cursor-pointer flex items-center gap-1.5">Nguyên tố tiếp <ArrowRight className="w-4 h-4" /></button>
          </div>

          {aoFeedback && (
            <div className={`rounded-2xl p-4 border text-sm space-y-1 ${aoFeedback.ok ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-red-50 border-red-200 text-red-900'}`}>
              {aoFeedback.msgs.map((m, i) => <div key={i} className="font-semibold">{m}</div>)}
              {aoFeedback.ok && <div className="pt-1 text-xs text-emerald-800"><b>Bản chất:</b> {curAo.coreExplanation}</div>}
            </div>
          )}
        </div>
      )}

      {tab === 'trend' && curTrend && (
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="px-3 py-1 rounded-lg bg-amber-100 text-amber-900 text-xs font-extrabold">{curTrend.property}</span>
            <div className="flex gap-1.5">
              {trendItems.map((tr, i) => (
                <button key={tr.id} onClick={() => resetTrend(i)} className={`px-3 py-1 rounded-xl text-xs font-bold border cursor-pointer ${trendIdx % trendItems.length === i ? 'bg-[#1B263B] text-white border-[#1B263B]' : 'bg-slate-50 text-slate-600 border-slate-200'}`}>
                  Bài {i + 1}
                </button>
              ))}
            </div>
          </div>

          <h3 className="text-base sm:text-lg font-extrabold text-[#1B263B]">{curTrend.prompt}</h3>

          {/* Khung sắp xếp theo thứ tự tăng dần */}
          <div className="bg-slate-50 border-2 border-dashed border-slate-300 rounded-2xl p-4 flex flex-wrap items-center justify-center gap-2 min-h-[76px]">
            {curTrend.correctOrder.map((_, slotIdx) => {
              const chosen = selectedOrder[slotIdx];
              return (
                <React.Fragment key={slotIdx}>
                  {slotIdx > 0 && <span className="text-xl font-black text-[#E84A27]">&lt;</span>}
                  <button
                    onClick={() => chosen && setSelectedOrder(p => p.filter(x => x !== chosen))}
                    className={`min-w-[105px] px-3.5 py-2.5 rounded-xl border-2 text-sm font-extrabold transition cursor-pointer ${
                      chosen
                        ? 'bg-[#1B263B] text-white border-[#1B263B] hover:bg-red-600 hover:border-red-600'
                        : 'bg-white text-slate-400 border-dashed border-slate-300'
                    }`}
                    title={chosen ? 'Bấm để bỏ chọn' : 'Chưa chọn'}
                  >
                    {chosen || `Vị trí #${slotIdx + 1}`}
                  </button>
                </React.Fragment>
              );
            })}
          </div>

          {/* Kho thẻ nguyên tố */}
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            {curTrend.pool.map(el => {
              const used = selectedOrder.includes(el);
              return (
                <button
                  key={el}
                  disabled={used}
                  onClick={() => handleTrendPick(el)}
                  className={`px-4 py-2.5 rounded-xl border-2 text-sm font-extrabold transition ${
                    used
                      ? 'bg-slate-100 text-slate-300 border-slate-200 cursor-not-allowed'
                      : 'bg-amber-50 hover:bg-amber-100 text-amber-950 border-amber-300 cursor-pointer'
                  }`}
                >
                  {el}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap gap-2">
            <button onClick={handleTrendCheck} className="bg-[#E84A27] text-white font-bold px-5 py-2.5 rounded-xl cursor-pointer flex items-center gap-2"><Check className="w-4 h-4" /> Kiểm tra thứ tự</button>
            <button onClick={() => { setSelectedOrder([]); setTrendFeedback(null); }} className="bg-white border border-slate-200 text-slate-700 font-semibold px-4 py-2.5 rounded-xl cursor-pointer">Làm lại</button>
            <button onClick={() => { setSelectedOrder([...curTrend.correctOrder]); setTrendFeedback({ ok: true, msg: `Đáp án chuẩn: ${curTrend.correctOrder.join(' < ')}.` }); }} className="bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold text-xs px-4 py-2.5 rounded-xl cursor-pointer flex items-center gap-1.5"><Eye className="w-4 h-4" /> Đáp án mẫu</button>
            <button onClick={() => resetTrend((trendIdx + 1) % trendItems.length)} className="ml-auto bg-[#1B263B] text-white font-semibold px-4 py-2.5 rounded-xl cursor-pointer flex items-center gap-1.5">Bài tiếp <ArrowRight className="w-4 h-4" /></button>
          </div>

          {trendFeedback && (
            <div className={`rounded-2xl p-4 border text-sm ${trendFeedback.ok ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-red-50 border-red-200 text-red-900'}`}>
              <div className="font-bold">{trendFeedback.msg}</div>
              {trendFeedback.ok && <div className="mt-1 text-xs"><b>Giải thích bản chất:</b> {curTrend.coreExplanation}</div>}
            </div>
          )}
        </div>
      )}

      <QuickGuideCard steps={[
        'Tab A: Bấm liên tiếp vào mỗi ô lượng tử để xoay vòng Trống → ↑ → ↑↓ → Trống. Chú ý Fe (Z = 26) điền đầy 4s² trước rồi mới điền 3d⁶.',
        'Tab B: Bấm lần lượt các thẻ nguyên tố từ nhỏ nhất đến lớn nhất để xếp dãy tăng dần; bấm thẻ đã đặt để gỡ ra.'
      ]} />
    </div>
  );
}

