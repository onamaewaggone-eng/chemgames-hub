import React, { useState, useEffect } from 'react';
import { Check, ArrowRight, Eye } from '../Icons';
import { TeacherPanel, EmptyFilterState, GameHUD, QuickGuideCard } from '../SharedUI';
import { playSound, useGameTimer } from '../../utils/helpers';

/* ---------- GAME 11: MÔ PHỎNG CÂN BẰNG (11) & PIN ĐIỆN – ĐIỆN PHÂN – PHỨC CHẤT (12) ---------- */
export default function ElectroEqGame({ items, onScore, soundEnabled, teacherMode, globalStreak, onResetFilter }) {
  const [idx, setIdx] = useState(0);
  const [localScore, setLocalScore] = useState(0);
  const [scoredIds, setScoredIds] = useState(() => new Set());
  const timer = useGameTimer(300);

  // Interactive states per mode
  const [shiftPick, setShiftPick] = useState(null);
  const [abQ1, setAbQ1] = useState(null);
  const [abQ2, setAbQ2] = useState(null);
  const [galAnode, setGalAnode] = useState('');
  const [galCathode, setGalCathode] = useState('');
  const [galFlow, setGalFlow] = useState('');
  const [galEPin, setGalEPin] = useState('');
  const [elCat, setElCat] = useState('');
  const [elAn, setElAn] = useState('');
  const [cxCentral, setCxCentral] = useState('');
  const [cxLigand, setCxLigand] = useState('');
  const [cxGeom, setCxGeom] = useState('');
  const [feedback, setFeedback] = useState(null);

  const resetLocal = () => {
    setShiftPick(null); setAbQ1(null); setAbQ2(null);
    setGalAnode(''); setGalCathode(''); setGalFlow(''); setGalEPin('');
    setElCat(''); setElAn('');
    setCxCentral(''); setCxLigand(''); setCxGeom('');
    setFeedback(null);
  };

  useEffect(() => { setIdx(0); resetLocal(); }, [items.length]);
  const item = items[idx % Math.max(1, items.length)];
  if (!item) return <EmptyFilterState onReset={onResetFilter} />;

  const jump = (i) => { setIdx(i); resetLocal(); };

  const handleCheck = () => {
    let ok = false;
    if (item.mode === 'lechatelier') {
      ok = shiftPick === item.correctShift;
    } else if (item.mode === 'acidbase') {
      ok = abQ1 === item.q1Ans && abQ2 === item.q2Ans;
    } else if (item.mode === 'galvanic') {
      ok = galAnode === item.correctAnode && galCathode === item.correctCathode && galFlow === item.correctFlow && galEPin === item.correctEPin;
    } else if (item.mode === 'electrolysis') {
      ok = elCat === item.correctCathode && elAn === item.correctAnode;
    } else if (item.mode === 'complex') {
      ok = cxCentral === item.correctCentral && cxLigand === item.correctLigand && cxGeom === item.correctGeom;
    }

    if (ok) {
      playSound('correct', soundEnabled);
      const alreadyScored = scoredIds.has(item.id);
      if (!alreadyScored) {
        setScoredIds(prev => new Set(prev).add(item.id));
        setLocalScore(s => s + 20);
        onScore(20, true);
      }
      setFeedback({
        ok: true,
        msg: alreadyScored ? 'Chính xác tuyệt đối! (Đã ghi nhận điểm bài này)' : 'Chính xác tuyệt đối! (+20 điểm)',
      });
    } else {
      playSound('wrong', soundEnabled);
      onScore(0, false);
      setFeedback({ ok: false, msg: 'Có ít nhất 1 lựa chọn chưa đúng — kiểm tra lại hoặc bật Chế độ GV xem Gợi ý từng bước!' });
    }
  };

  const showSample = () => {
    if (item.mode === 'lechatelier') setShiftPick(item.correctShift);
    else if (item.mode === 'acidbase') { setAbQ1(item.q1Ans); setAbQ2(item.q2Ans); }
    else if (item.mode === 'galvanic') { setGalAnode(item.correctAnode); setGalCathode(item.correctCathode); setGalFlow(item.correctFlow); setGalEPin(item.correctEPin); }
    else if (item.mode === 'electrolysis') { setElCat(item.correctCathode); setElAn(item.correctAnode); }
    else if (item.mode === 'complex') { setCxCentral(item.correctCentral); setCxLigand(item.correctLigand); setCxGeom(item.correctGeom); }
    setFeedback({ ok: true, msg: 'Đã hiển thị đáp án mẫu trực quan!' });
    playSound('snap', soundEnabled);
  };

  const modeLabelMap = {
    lechatelier: 'Lớp 11 • Chuyển dịch cân bằng Le Chatelier',
    acidbase: 'Lớp 11 • Brønsted–Lowry & Tính pH',
    galvanic: 'Lớp 12 • Pin điện hóa (Galvani)',
    electrolysis: 'Lớp 12 • Điện phân',
    complex: 'Lớp 12 • Phức chất',
  };

  const beamAngle = shiftPick === 'forward' ? 11 : shiftPick === 'reverse' ? -11 : 0;

  return (
    <div className="space-y-4">
      <GameHUD
        label={modeLabelMap[item.mode]}
        title={`Bài #${(idx % items.length) + 1} / ${items.length}`}
        subtitle={item.title}
        timer={timer} score={localScore} streak={globalStreak}
        selector={
          <div className="flex gap-1.5">
            <select value={idx % items.length} onChange={(e) => jump(Number(e.target.value))} className="bg-white/15 text-white text-xs font-bold rounded-xl px-2.5 py-1.5 border border-white/20 outline-none cursor-pointer max-w-[200px]">
              {items.map((it, i) => <option key={it.id} value={i} className="text-slate-900">#{i + 1} [L{it.grade}] {it.title}</option>)}
            </select>
            <button onClick={() => jump((idx + 1) % items.length)} className="bg-[#E84A27] text-white p-2 rounded-xl cursor-pointer"><ArrowRight className="w-4 h-4" /></button>
          </div>
        }
      />

      <TeacherPanel enabled={teacherMode} items={items} currentIndex={idx % items.length} onSelectIndex={jump} currentItem={item} />

      {/* MODE 1: LE CHATELIER (LỚP 11) */}
      {item.mode === 'lechatelier' && (
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-5">
          <div className="text-center space-y-1.5">
            <div className="text-xl sm:text-2xl font-black text-[#1B263B]">{item.equation}</div>
            <div className="inline-flex items-center gap-2 bg-amber-50 border border-amber-200 px-3 py-1 rounded-full text-xs font-extrabold text-amber-900">
              <span>{item.enthalpy}</span>
            </div>
            <div className="text-sm font-bold text-[#E84A27] pt-1">Tác động: {item.action}</div>
          </div>

          {/* Thanh cân nghiêng SVG trực quan */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-col items-center">
            <svg viewBox="0 0 360 135" className="w-full max-w-md h-auto">
              {/* Đế cân */}
              <polygon points="180,55 152,122 208,122" fill="#1B263B" />
              <rect x="132" y="120" width="96" height="8" rx="4" fill="#334155" />
              {/* Thanh cân xoay theo beamAngle */}
              <g transform={`rotate(${beamAngle} 180 58)`} style={{ transition: 'transform 0.35s ease' }}>
                <line x1="48" y1="58" x2="312" y2="58" stroke="#E84A27" strokeWidth="6" strokeLinecap="round" />
                <circle cx="180" cy="58" r="8" fill="#FDE047" stroke="#1B263B" strokeWidth="2.5" />
                {/* Đĩa trái (Chất đầu / Nghịch) */}
                <line x1="65" y1="58" x2="65" y2="82" stroke="#64748B" strokeWidth="2" />
                <rect x="26" y="82" width="78" height="24" rx="8" fill={shiftPick === 'reverse' ? '#DBEAFE' : '#FFFFFF'} stroke={shiftPick === 'reverse' ? '#2563EB' : '#94A3B8'} strokeWidth="2" />
                <text x="65" y="98" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1B263B">← NGHỊCH</text>
                {/* Đĩa phải (Sản phẩm / Thuận) */}
                <line x1="295" y1="58" x2="295" y2="82" stroke="#64748B" strokeWidth="2" />
                <rect x="256" y="82" width="78" height="24" rx="8" fill={shiftPick === 'forward' ? '#DCFCE7' : '#FFFFFF'} stroke={shiftPick === 'forward' ? '#16A34A' : '#94A3B8'} strokeWidth="2" />
                <text x="295" y="98" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1B263B">THUẬN →</text>
              </g>
            </svg>
            <div className="text-xs font-bold text-slate-500">
              {shiftPick === 'forward' ? 'Thanh cân nghiêng phải: Cân bằng ưu tiên chiều THUẬN (→)' : shiftPick === 'reverse' ? 'Thanh cân nghiêng trái: Cân bằng ưu tiên chiều NGHỊCH (←)' : shiftPick === 'none' ? 'Thanh cân thăng bằng: KHÔNG chuyển dịch (⇌)' : 'Chọn chiều chuyển dịch bên dưới để quan sát thanh cân!'}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {[
              { id: 'reverse', label: '← Chiều nghịch' },
              { id: 'none', label: '⇌ Không chuyển dịch' },
              { id: 'forward', label: 'Chiều thuận →' },
            ].map(o => (
              <button key={o.id} onClick={() => { setShiftPick(o.id); setFeedback(null); playSound('click', soundEnabled); }} className={`p-3.5 rounded-2xl border-2 font-extrabold text-sm cursor-pointer transition ${shiftPick === o.id ? 'bg-[#1B263B] text-white border-[#1B263B]' : 'bg-slate-50 hover:bg-white text-[#1B263B] border-slate-200'}`}>
                {o.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* MODE 2: ACID-BASE & PH (LỚP 11) */}
      {item.mode === 'acidbase' && (
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-5">
          <div className="bg-[#1B263B] text-white rounded-2xl p-4 text-center text-lg sm:text-xl font-black">{item.equation}</div>
          {/* Thang pH trực quan */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-[11px] font-bold text-slate-500">
              <span>pH = 0 (Acid mạnh)</span><span>pH = 7 (Trung tính)</span><span>pH = 14 (Base mạnh)</span>
            </div>
            <div className="h-5 rounded-full overflow-hidden flex border border-slate-200 relative">
              {['#DC2626','#EA580C','#F97316','#F59E0B','#EAB308','#84CC16','#22C55E','#10B981','#14B8A6','#06B6D4','#0EA5E9','#3B82F6','#6366F1','#7C3AED','#6B21A8'].map((hex, k) => (
                <div key={k} style={{ backgroundColor: hex }} className="flex-1 flex items-center justify-center text-[9px] font-black text-white/90">{k}</div>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <div className="text-xs font-extrabold text-slate-600 mb-2">1. {item.q1Label}</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {item.q1Options.map((o, i) => (
                  <button key={i} onClick={() => { setAbQ1(i); setFeedback(null); }} className={`p-3 rounded-xl border-2 text-xs sm:text-sm font-bold text-left cursor-pointer ${abQ1 === i ? 'bg-[#1B263B] text-white border-[#1B263B]' : 'bg-slate-50 border-slate-200 text-slate-800'}`}>{o}</button>
                ))}
              </div>
            </div>
            <div>
              <div className="text-xs font-extrabold text-slate-600 mb-2">2. {item.q2Label}</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {item.q2Options.map((o, i) => (
                  <button key={i} onClick={() => { setAbQ2(i); setFeedback(null); }} className={`p-3 rounded-xl border-2 text-xs sm:text-sm font-bold text-left cursor-pointer ${abQ2 === i ? 'bg-[#1B263B] text-white border-[#1B263B]' : 'bg-slate-50 border-slate-200 text-slate-800'}`}>{o}</button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODE 3: PIN GALVANI (LỚP 12) */}
      {item.mode === 'galvanic' && (
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-5">
          <div className="flex flex-wrap justify-center gap-3">
            <span className="px-3.5 py-1.5 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 font-extrabold text-sm">{item.pairA.label}</span>
            <span className="px-3.5 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 font-extrabold text-sm">{item.pairB.label}</span>
          </div>

          {/* Sơ đồ Pin Galvani SVG */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 flex justify-center">
            <svg viewBox="0 0 420 175" className="w-full max-w-lg h-auto">
              {/* Dây dẫn & Vôn kế */}
              <path d="M 95 62 L 95 24 L 175 24 M 245 24 L 325 24 L 325 62" fill="none" stroke="#1B263B" strokeWidth="3" />
              <rect x="175" y="10" width="70" height="28" rx="8" fill="#1B263B" />
              <text x="210" y="28" textAnchor="middle" fill="#FDE047" fontSize="12" fontWeight="800">{galEPin || '? V'}</text>
              {/* Chiều dòng e */}
              {galFlow && (
                <text x="210" y="54" textAnchor="middle" fill="#E84A27" fontSize="11" fontWeight="800">
                  Dòng e⁻: {galFlow}
                </text>
              )}
              {/* Cầu muối */}
              <path d="M 135 110 L 135 72 Q 210 56 285 72 L 285 110" fill="none" stroke="#CBD5E1" strokeWidth="14" strokeLinecap="round" />
              <text x="210" y="75" textAnchor="middle" fill="#475569" fontSize="9.5" fontWeight="700">Cầu muối</text>
              {/* Cốc trái (Pair A) */}
              <rect x="52" y="88" width="98" height="72" rx="8" fill="#DBEAFE" stroke="#64748B" strokeWidth="2" />
              <rect x="85" y="62" width="20" height="76" rx="3" fill="#64748B" stroke="#1B263B" strokeWidth="1.5" />
              <text x="95" y="105" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="800">{item.pairA.metal}</text>
              <text x="101" y="153" textAnchor="middle" fill="#1E3A8A" fontSize="11" fontWeight="800">dd {item.pairA.ion}</text>
              {/* Cốc phải (Pair B) */}
              <rect x="270" y="88" width="98" height="72" rx="8" fill="#FEF3C7" stroke="#64748B" strokeWidth="2" />
              <rect x="315" y="62" width="20" height="76" rx="3" fill="#D97706" stroke="#1B263B" strokeWidth="1.5" />
              <text x="325" y="105" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="800">{item.pairB.metal}</text>
              <text x="319" y="153" textAnchor="middle" fill="#78350F" fontSize="11" fontWeight="800">dd {item.pairB.ion}</text>
            </svg>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <div className="text-xs font-extrabold text-slate-600">1. Cực âm — Anode (-) (nơi oxi hóa):</div>
              <div className="flex gap-2">
                {[item.pairA.metal, item.pairB.metal].map(m => (
                  <button key={m} onClick={() => { setGalAnode(m); setFeedback(null); }} className={`flex-1 py-2.5 rounded-xl border-2 font-extrabold text-sm cursor-pointer ${galAnode === m ? 'bg-[#1B263B] text-white border-[#1B263B]' : 'bg-slate-50 border-slate-200 text-slate-800'}`}>{m}</button>
                ))}
              </div>
            </div>
            <div className="space-y-1.5">
              <div className="text-xs font-extrabold text-slate-600">2. Cực dương — Cathode (+) (nơi khử):</div>
              <div className="flex gap-2">
                {[item.pairA.metal, item.pairB.metal].map(m => (
                  <button key={m} onClick={() => { setGalCathode(m); setFeedback(null); }} className={`flex-1 py-2.5 rounded-xl border-2 font-extrabold text-sm cursor-pointer ${galCathode === m ? 'bg-[#1B263B] text-white border-[#1B263B]' : 'bg-slate-50 border-slate-200 text-slate-800'}`}>{m}</button>
                ))}
              </div>
            </div>
            <div className="space-y-1.5">
              <div className="text-xs font-extrabold text-slate-600">3. Chiều dòng electron ở mạch ngoài:</div>
              <div className="flex gap-2">
                {[`${item.pairA.metal} → ${item.pairB.metal}`, `${item.pairB.metal} → ${item.pairA.metal}`].map(fl => (
                  <button key={fl} onClick={() => { setGalFlow(fl); setFeedback(null); }} className={`flex-1 py-2.5 rounded-xl border-2 font-extrabold text-sm cursor-pointer ${galFlow === fl ? 'bg-[#E84A27] text-white border-[#E84A27]' : 'bg-slate-50 border-slate-200 text-slate-800'}`}>{fl}</button>
                ))}
              </div>
            </div>
            <div className="space-y-1.5">
              <div className="text-xs font-extrabold text-slate-600">4. Sức điện động chuẩn E°pin:</div>
              <div className="grid grid-cols-2 gap-1.5">
                {item.ePinOptions.map(ev => (
                  <button key={ev} onClick={() => { setGalEPin(ev); setFeedback(null); }} className={`py-2 rounded-xl border-2 font-extrabold text-xs cursor-pointer ${galEPin === ev ? 'bg-[#1B263B] text-white border-[#1B263B]' : 'bg-slate-50 border-slate-200 text-slate-800'}`}>{ev}</button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODE 4: ĐIỆN PHÂN (LỚP 12) */}
      {item.mode === 'electrolysis' && (
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-5">
          <div className="bg-[#1B263B] text-white rounded-2xl p-4 text-center">
            <div className="text-xs uppercase text-amber-300 font-bold">Bình điện phân</div>
            <div className="text-base sm:text-lg font-black mt-0.5">{item.system}</div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-blue-50/70 border-2 border-blue-200 rounded-2xl p-4 space-y-2.5">
              <div className="text-xs font-black uppercase text-blue-900">Cực âm — Cathode (-) (Quá trình khử)</div>
              <div className="space-y-2">
                {item.cathodeOptions.map(opt => (
                  <button key={opt} onClick={() => { setElCat(opt); setFeedback(null); }} className={`w-full p-3 rounded-xl border-2 text-left text-xs sm:text-sm font-bold cursor-pointer ${elCat === opt ? 'bg-blue-700 text-white border-blue-700' : 'bg-white border-blue-200 text-slate-800'}`}>{opt}</button>
                ))}
              </div>
            </div>
            <div className="bg-red-50/70 border-2 border-red-200 rounded-2xl p-4 space-y-2.5">
              <div className="text-xs font-black uppercase text-red-900">Cực dương — Anode (+) (Quá trình oxi hóa)</div>
              <div className="space-y-2">
                {item.anodeOptions.map(opt => (
                  <button key={opt} onClick={() => { setElAn(opt); setFeedback(null); }} className={`w-full p-3 rounded-xl border-2 text-left text-xs sm:text-sm font-bold cursor-pointer ${elAn === opt ? 'bg-red-600 text-white border-red-600' : 'bg-white border-red-200 text-slate-800'}`}>{opt}</button>
                ))}
              </div>
            </div>
          </div>

          {feedback?.ok && (
            <div className="text-center font-extrabold text-sm text-[#1B263B] bg-slate-100 rounded-xl p-2.5">
              Phương trình điện phân: {item.overallEq}
            </div>
          )}
        </div>
      )}

      {/* MODE 5: PHỨC CHẤT (LỚP 12) */}
      {item.mode === 'complex' && (
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
            <div className="lg:col-span-5 bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-col items-center">
              <svg viewBox="0 0 240 190" className="w-full max-w-[230px] h-auto">
                {item.shape === 'octahedral' ? (
                  <g>
                    {[[120,25],[120,165],[45,75],[195,75],[55,125],[185,125]].map(([lx, ly], k) => (
                      <g key={k}>
                        <line x1={lx} y1={ly} x2={120} y2={95} stroke="#2563EB" strokeWidth="2.5" strokeDasharray={k >= 2 && k <= 3 ? '4 3' : undefined} />
                        <circle cx={lx} cy={ly} r={16} fill="#DBEAFE" stroke="#2563EB" strokeWidth="1.8" />
                        <text x={lx} y={ly + 4} textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#1E3A8A">H₂O</text>
                      </g>
                    ))}
                    <circle cx="120" cy="95" r="22" fill={item.colorHex} />
                    <text x="120" y="100" textAnchor="middle" fontSize="13" fontWeight="900" fill="#fff">Cu²⁺</text>
                  </g>
                ) : item.shape === 'tetrahedral' ? (
                  <g>
                    {[[120,26],[46,136],[194,136],[152,158]].map(([lx, ly], k) => (
                      <g key={k}>
                        <line x1={lx} y1={ly} x2={120} y2={98} stroke="#1D4ED8" strokeWidth={k === 3 ? '2' : '3'} strokeDasharray={k === 3 ? '4 3' : undefined} />
                        <circle cx={lx} cy={ly} r={17} fill="#DCFCE7" stroke="#16A34A" strokeWidth="2" />
                        <text x={lx} y={ly + 4} textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#166534">Cl⁻</text>
                      </g>
                    ))}
                    <circle cx="120" cy="98" r="22" fill={item.colorHex} />
                    <text x="120" y="103" textAnchor="middle" fontSize="13" fontWeight="900" fill="#fff">Co²⁺</text>
                    <text x="120" y="183" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#E84A27">Góc tứ diện ≈ 109,5°</text>
                  </g>
                ) : item.shape === 'square_planar' ? (
                  <g>
                    <polygon points="56,52 184,52 184,138 56,138" fill="#F5F3FF" stroke="#C4B5FD" strokeWidth="1.5" strokeDasharray="4 4" />
                    {[[56,52,'NH₃','#DBEAFE','#2563EB','#1E3A8A'],[184,52,'NH₃','#DBEAFE','#2563EB','#1E3A8A'],[56,138,'Cl⁻','#DCFCE7','#16A34A','#166534'],[184,138,'Cl⁻','#DCFCE7','#16A34A','#166534']].map(([lx, ly, lbl, fl, st, tx], k) => (
                      <g key={k}>
                        <line x1={lx} y1={ly} x2={120} y2={95} stroke="#7C3AED" strokeWidth="2.8" />
                        <circle cx={lx} cy={ly} r={18} fill={fl} stroke={st} strokeWidth="2" />
                        <text x={lx} y={ly + 4} textAnchor="middle" fontSize="10" fontWeight="800" fill={tx}>{lbl}</text>
                      </g>
                    ))}
                    <circle cx="120" cy="95" r="22" fill={item.colorHex} />
                    <text x="120" y="100" textAnchor="middle" fontSize="13" fontWeight="900" fill="#fff">Pt²⁺</text>
                    <text x="120" y="180" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#E84A27">Đồng phẳng · Góc 90°</text>
                  </g>
                ) : (
                  <g>
                    <line x1="50" y1="95" x2="190" y2="95" stroke="#475569" strokeWidth="3.5" />
                    <circle cx="48" cy="95" r="20" fill="#DBEAFE" stroke="#2563EB" strokeWidth="2" />
                    <text x="48" y="99" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#1E3A8A">NH₃</text>
                    <circle cx="192" cy="95" r="20" fill="#DBEAFE" stroke="#2563EB" strokeWidth="2" />
                    <text x="192" y="99" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#1E3A8A">NH₃</text>
                    <circle cx="120" cy="95" r="23" fill={item.colorHex} />
                    <text x="120" y="100" textAnchor="middle" fontSize="13" fontWeight="900" fill="#fff">Ag⁺</text>
                    <text x="120" y="150" textAnchor="middle" fontSize="11" fontWeight="800" fill="#E84A27">Góc liên kết: 180°</text>
                  </g>
                )}
              </svg>
              <div className="text-lg font-black text-[#1B263B]">{item.formula}</div>
            </div>

            <div className="lg:col-span-7 space-y-3.5">
              <div>
                <div className="text-xs font-extrabold text-slate-500 uppercase mb-1.5">1. Nguyên tử trung tâm</div>
                <div className="flex flex-wrap gap-2">
                  {item.centralOptions.map(o => (
                    <button key={o} onClick={() => { setCxCentral(o); setFeedback(null); }} className={`px-4 py-2 rounded-xl border-2 text-sm font-extrabold cursor-pointer ${cxCentral === o ? 'bg-[#1B263B] text-white border-[#1B263B]' : 'bg-slate-50 border-slate-200 text-slate-700'}`}>{o}</button>
                  ))}
                </div>
              </div>
              <div>
                <div className="text-xs font-extrabold text-slate-500 uppercase mb-1.5">2. Phối tử (Ligand)</div>
                <div className="flex flex-wrap gap-2">
                  {item.ligandOptions.map(o => (
                    <button key={o} onClick={() => { setCxLigand(o); setFeedback(null); }} className={`px-3.5 py-2 rounded-xl border-2 text-xs font-extrabold cursor-pointer ${cxLigand === o ? 'bg-[#1B263B] text-white border-[#1B263B]' : 'bg-slate-50 border-slate-200 text-slate-700'}`}>{o}</button>
                  ))}
                </div>
              </div>
              <div>
                <div className="text-xs font-extrabold text-slate-500 uppercase mb-1.5">3. Dạng hình học phức chất</div>
                <div className="flex flex-wrap gap-2">
                  {item.geomOptions.map(o => (
                    <button key={o} onClick={() => { setCxGeom(o); setFeedback(null); }} className={`px-3.5 py-2 rounded-xl border-2 text-xs font-extrabold cursor-pointer ${cxGeom === o ? 'bg-[#1B263B] text-white border-[#1B263B]' : 'bg-slate-50 border-slate-200 text-slate-700'}`}>{o}</button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Thanh nút điều khiển chung cho Game 11 */}
      <div className="flex flex-wrap gap-2">
        <button onClick={handleCheck} className="bg-[#E84A27] text-white font-bold px-6 py-2.5 rounded-xl cursor-pointer flex items-center gap-2"><Check className="w-4 h-4" /> Kiểm tra</button>
        <button onClick={resetLocal} className="bg-white border border-slate-200 text-slate-700 font-semibold px-4 py-2.5 rounded-xl cursor-pointer">Làm lại</button>
        <button onClick={showSample} className="bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold text-xs px-4 py-2.5 rounded-xl cursor-pointer flex items-center gap-1.5"><Eye className="w-4 h-4" /> Đáp án mẫu</button>
        <button onClick={() => jump((idx + 1) % items.length)} className="ml-auto bg-[#1B263B] text-white font-semibold px-5 py-2.5 rounded-xl cursor-pointer flex items-center gap-1.5">Bài tiếp <ArrowRight className="w-4 h-4" /></button>
      </div>

      {feedback && (
        <div className={`rounded-2xl p-4 border text-sm space-y-1 ${feedback.ok ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-red-50 border-red-200 text-red-900'}`}>
          <div className="font-bold">{feedback.msg}</div>
          {feedback.ok && <div className="text-xs"><b>Giải thích bản chất:</b> {item.coreExplanation}</div>}
        </div>
      )}

      <QuickGuideCard steps={[
        'Ở Lớp 11: Quan sát thanh cân nghiêng khi dự đoán chiều chuyển dịch Le Chatelier (T, P, xúc tác) và thang màu pH 0–14.',
        'Ở Lớp 12: Xác định cực Anode (-)/Cathode (+), chiều dòng electron và tính E°pin; luyện điện phân NaCl/CuSO₄/Al₂O₃ và hình học phức chất.'
      ]} />
    </div>
  );
}

