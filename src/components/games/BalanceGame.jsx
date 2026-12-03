import React, { useState, useEffect } from 'react';
import { Check, HelpCircle, ArrowRight, Scale, Plus, Minus } from '../Icons';
import { TeacherPanel, EmptyFilterState, GameHUD, QuickGuideCard } from '../SharedUI';
import { playSound, gcdArray, useGameTimer, getChapterLabel, renderHintSteps } from '../../utils/helpers';

/* ---------- GAME 2: CÂN BẰNG PHƯƠNG TRÌNH ---------- */
export default function BalanceGame({ items, onScore, soundEnabled, teacherMode, globalStreak, onResetFilter }) {
  const [idx, setIdx] = useState(0);
  useEffect(() => { setIdx(0); }, [items.length]);
  const eq = items[idx % Math.max(1, items.length)];
  const [coeffs, setCoeffs] = useState([]);
  const [status, setStatus] = useState(null);
  const [showHint, setShowHint] = useState(false);
  const [localScore, setLocalScore] = useState(0);
  const [scoredIds, setScoredIds] = useState(() => new Set());
  const timer = useGameTimer(300);

  useEffect(() => {
    if (eq) { setCoeffs(Array(eq.reactants.length + eq.products.length).fill(1)); setStatus(null); setShowHint(false); }
  }, [eq?.id]);

  if (!eq) return <EmptyFilterState onReset={onResetFilter} />;

  const setVal = (i, v) => { setCoeffs(p => p.map((c, j) => j === i ? Math.max(1, Math.min(99, Number(v) || 1)) : c)); setStatus(null); };

  const left = {}, right = {}, els = new Set();
  eq.reactants.forEach((r, i) => Object.entries(r.a).forEach(([k, v]) => { els.add(k); left[k] = (left[k] || 0) + v * (coeffs[i] || 1); }));
  eq.products.forEach((p, i) => Object.entries(p.a).forEach(([k, v]) => { els.add(k); right[k] = (right[k] || 0) + v * (coeffs[eq.reactants.length + i] || 1); }));
  const balance = Array.from(els).map(el => ({ el, left: left[el] || 0, right: right[el] || 0, equal: (left[el] || 0) === (right[el] || 0) }));

  const handleCheck = () => {
    if (!balance.every(b => b.equal)) { playSound('wrong', soundEnabled); onScore(0, false); return setStatus({ type: 'err', msg: 'Số nguyên tử 2 vế chưa bằng nhau — kiểm tra các ô đỏ bên dưới!' }); }
    const g = gcdArray(coeffs);
    if (g > 1) { playSound('click', soundEnabled); return setStatus({ type: 'warn', msg: `Đã cân bằng nhưng chưa tối giản — chia tất cả hệ số cho ${g}!` }); }
    playSound('correct', soundEnabled);
    const alreadyScored = scoredIds.has(eq.id);
    if (!alreadyScored) {
      setScoredIds(prev => new Set(prev).add(eq.id));
      setLocalScore(s => s + 15);
      onScore(15, true);
    }
    setStatus({
      type: 'ok',
      msg: alreadyScored
        ? 'Chính xác! Hệ số nguyên dương tối giản. (Đã ghi nhận điểm bài này)'
        : 'Chính xác! Hệ số nguyên dương tối giản. (+15 điểm)',
    });
  };

  return (
    <div className="space-y-4">
      <GameHUD
        label={`Lớp ${eq.grade} • ${getChapterLabel(eq.grade, eq.chapterId)}`}
        title={`PT #${(idx % items.length) + 1} / ${items.length}`}
        timer={timer} score={localScore} streak={globalStreak}
        selector={
          <button onClick={() => setIdx((idx + 1) % items.length)} className="bg-[#E84A27] text-white text-xs font-bold px-3.5 py-2 rounded-xl cursor-pointer flex items-center gap-1">PT tiếp <ArrowRight className="w-4 h-4" /></button>
        }
      />

      <TeacherPanel enabled={teacherMode} items={items} currentIndex={idx % items.length} onSelectIndex={setIdx} currentItem={eq} />

      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-5">
        <div className="flex flex-wrap items-center justify-center gap-3 py-2">
          {eq.reactants.map((r, i) => (
            <React.Fragment key={`r_${i}`}>
              {i > 0 && <span className="text-xl font-bold text-slate-400">+</span>}
              <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-2xl p-2">
                <div className="flex flex-col gap-0.5">
                  <button onClick={() => setVal(i, (coeffs[i] || 1) + 1)} className="p-1 hover:bg-slate-200 rounded cursor-pointer"><Plus className="w-3 h-3" /></button>
                  <button onClick={() => setVal(i, (coeffs[i] || 1) - 1)} className="p-1 hover:bg-slate-200 rounded cursor-pointer"><Minus className="w-3 h-3" /></button>
                </div>
                <input type="number" min={1} max={99} value={coeffs[i] || 1} onChange={(e) => setVal(i, e.target.value)} className="w-12 h-11 text-center text-xl font-extrabold text-[#E84A27] bg-white border-2 border-slate-200 rounded-xl outline-none" />
                <span className="text-xl font-extrabold text-[#1B263B] px-1.5">{r.f}</span>
              </div>
            </React.Fragment>
          ))}
          <span className="text-2xl font-black text-[#E84A27]">→</span>
          {eq.products.map((p, i) => {
            const k = eq.reactants.length + i;
            return (
              <React.Fragment key={`p_${i}`}>
                {i > 0 && <span className="text-xl font-bold text-slate-400">+</span>}
                <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-2xl p-2">
                  <div className="flex flex-col gap-0.5">
                    <button onClick={() => setVal(k, (coeffs[k] || 1) + 1)} className="p-1 hover:bg-slate-200 rounded cursor-pointer"><Plus className="w-3 h-3" /></button>
                    <button onClick={() => setVal(k, (coeffs[k] || 1) - 1)} className="p-1 hover:bg-slate-200 rounded cursor-pointer"><Minus className="w-3 h-3" /></button>
                  </div>
                  <input type="number" min={1} max={99} value={coeffs[k] || 1} onChange={(e) => setVal(k, e.target.value)} className="w-12 h-11 text-center text-xl font-extrabold text-[#E84A27] bg-white border-2 border-slate-200 rounded-xl outline-none" />
                  <span className="text-xl font-extrabold text-[#1B263B] px-1.5">{p.f}</span>
                </div>
              </React.Fragment>
            );
          })}
        </div>

        <div className="flex flex-wrap justify-center gap-2">
          <button onClick={handleCheck} className="bg-[#E84A27] text-white font-bold px-6 py-2.5 rounded-xl cursor-pointer flex items-center gap-1.5"><Check className="w-4 h-4" /> Kiểm tra</button>
          <button onClick={() => setCoeffs(Array(eq.reactants.length + eq.products.length).fill(1))} className="bg-slate-100 text-slate-700 font-semibold px-4 py-2.5 rounded-xl cursor-pointer">Đặt về 1</button>
          <button onClick={() => setShowHint(h => !h)} className="bg-indigo-50 text-indigo-700 font-semibold px-4 py-2.5 rounded-xl border border-indigo-200 cursor-pointer flex items-center gap-1.5"><HelpCircle className="w-4 h-4" /> Gợi ý</button>
        </div>

        {status && <div className={`rounded-2xl p-3.5 border text-sm font-semibold ${status.type === 'ok' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : status.type === 'warn' ? 'bg-amber-50 border-amber-300 text-amber-800' : 'bg-red-50 border-red-200 text-red-800'}`}>{status.msg}</div>}
        {showHint && <div className="rounded-xl bg-indigo-50 border border-indigo-200 p-3.5 text-sm text-indigo-950"><div className="font-bold mb-1">Gợi ý:</div>{renderHintSteps(eq.stepByStepHint)}</div>}
      </div>

      <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs">
        <div className="text-xs font-extrabold uppercase text-slate-500 mb-2.5 flex items-center gap-2"><Scale className="w-4 h-4 text-[#E84A27]" /> Cân nguyên tử realtime</div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
          {balance.map(b => (
            <div key={b.el} className={`rounded-xl p-2.5 border-2 ${b.equal ? 'bg-emerald-50 border-emerald-300' : 'bg-red-50 border-red-200'}`}>
              <div className="flex justify-between font-extrabold text-sm text-[#1B263B]"><span>{b.el}</span><span className={b.equal ? 'text-emerald-600' : 'text-red-600'}>{b.equal ? '✓' : '≠'}</span></div>
              <div className="flex justify-between text-xs text-slate-600 mt-1"><span>Trái: <b>{b.left}</b></span><span>Phải: <b>{b.right}</b></span></div>
            </div>
          ))}
        </div>
      </div>

      <QuickGuideCard steps={[
        'Dùng bộ lọc Lớp và Chương để chỉ luyện phương trình của đúng bài đang dạy (KHTN 9, Oxi hóa – khử 10, Hữu cơ 11, Kim loại 12).',
        'Khi tất cả nguyên tố ở bảng Cân nguyên tử chuyển xanh lá, bấm Kiểm tra để xác nhận hệ số tối giản.'
      ]} />
    </div>
  );
}

