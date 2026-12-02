import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Check, ArrowRight, Eye, RotateCcw, Plus, Minus, Sparkles, BookOpen, Filter } from '../Icons';
import { TeacherPanel, EmptyFilterState, GameHUD, QuickGuideCard } from '../SharedUI';
import HybridLessonPanel from './HybridLessonPanel';
import { playSound, useGameTimer } from '../../utils/helpers';

// Cây nội dung lọc 2 tầng (chọn được nhiều mục cha / mục con)
const HYB_FILTER_TREE = [
  {
    id: 'collision',
    label: 'Máy va chạm orbital',
    children: [
      { id: 'col_ss', label: 'Xen phủ s – s' },
      { id: 'col_sp', label: 'Xen phủ s – p' },
      { id: 'col_pp_sigma', label: 'Xen phủ p – p tạo σ' },
      { id: 'col_pp_pi', label: 'Xen phủ p – p tạo π' },
    ],
  },
  {
    id: 'sigmapi',
    label: 'Đếm liên kết σ – π',
    children: [
      { id: 'cnt_inorg', label: 'Phân tử nhỏ & Vô cơ' },
      { id: 'cnt_org', label: 'Phân tử Hữu cơ (nối đôi & ba)' },
    ],
  },
  {
    id: 'blender',
    label: 'Máy xay lai hóa',
    children: [
      { id: 'blend_sp', label: 'Lai hóa sp (2 AO · 180°)' },
      { id: 'blend_sp2', label: 'Lai hóa sp² (3 AO · 120°)' },
      { id: 'blend_sp3', label: 'Lai hóa sp³ (4 AO · 109,5° / 107° / 104,5°)' },
    ],
  },
  {
    id: 'vsepr',
    label: 'VSEPR & Góc liên kết',
    children: [
      { id: 'vsepr_sp_sp2', label: 'Dạng thẳng & Tam giác phẳng (sp, sp²)' },
      { id: 'vsepr_sp3', label: 'Tứ diện, Chóp tam giác & Chữ V (sp³)' },
    ],
  },
];

const ALL_SUB_IDS = HYB_FILTER_TREE.flatMap(g => g.children.map(c => c.id));

// Minh họa SVG sản phẩm AO lai hóa sau khi bấm Xay!
function HybridProductSVG({ sCount, pCount }) {
  if (sCount !== 1 || pCount < 1 || pCount > 3) {
    return (
      <div className="text-center text-xs font-bold text-slate-400 px-3">
        Tổ hợp {sCount} AO s + {pCount} AO p không tạo trạng thái lai hóa chuẩn (sp, sp², sp³).
      </div>
    );
  }
  const hybName = pCount === 1 ? 'sp' : pCount === 2 ? 'sp²' : 'sp³';
  const totalAO = 1 + pCount;
  const angleLabel = pCount === 1 ? '180°' : pCount === 2 ? '120°' : '109,5°';

  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 180 150" className="w-40 h-32">
        {pCount === 1 && (
          <g transform="translate(90, 75)">
            <ellipse cx="-40" cy="0" rx="38" ry="17" fill="#A855F7" fillOpacity="0.35" stroke="#7C3AED" strokeWidth="2.2" />
            <ellipse cx="40" cy="0" rx="38" ry="17" fill="#A855F7" fillOpacity="0.35" stroke="#7C3AED" strokeWidth="2.2" />
            <circle cx="0" cy="0" r="6" fill="#1B263B" />
          </g>
        )}
        {pCount === 2 && (
          <g transform="translate(90, 78)">
            {[270, 30, 150].map(deg => (
              <g key={deg} transform={`rotate(${deg})`}>
                <ellipse cx="34" cy="0" rx="34" ry="16" fill="#A855F7" fillOpacity="0.35" stroke="#7C3AED" strokeWidth="2.2" />
              </g>
            ))}
            <circle cx="0" cy="0" r="6" fill="#1B263B" />
          </g>
        )}
        {pCount === 3 && (
          <g transform="translate(90, 76)">
            {[270, 22, 158, 92].map((deg, k) => (
              <g key={deg} transform={`rotate(${deg})`}>
                <ellipse
                  cx={k === 3 ? 26 : 34}
                  cy="0"
                  rx={k === 3 ? 28 : 34}
                  ry={k === 3 ? 13 : 15}
                  fill="#A855F7"
                  fillOpacity={k === 3 ? '0.2' : '0.38'}
                  stroke="#7C3AED"
                  strokeWidth="2.2"
                  strokeDasharray={k === 3 ? '4 2' : undefined}
                />
              </g>
            ))}
            <circle cx="0" cy="0" r="6.5" fill="#1B263B" />
          </g>
        )}
      </svg>
      <div className="text-sm font-black text-[#1B263B]">
        {totalAO} AO {hybName} · {angleLabel}
      </div>
    </div>
  );
}

// Checkbox 3 trạng thái (checked / unchecked / indeterminate) giống mẫu lọc nội dung
function TriCheckbox({ checked, indeterminate, onChange }) {
  const ref = useRef(null);
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = Boolean(indeterminate);
  }, [indeterminate]);
  return (
    <input
      ref={ref}
      type="checkbox"
      checked={checked}
      onChange={onChange}
      className="w-4 h-4 rounded accent-[#2563EB] cursor-pointer shrink-0"
    />
  );
}

/* ---------- GAME 6: XEN PHỦ ORBITAL & LAI HÓA (LỌC ĐA TẦNG + 4 DẠNG BÀI + BÀI GIẢNG) ---------- */
export default function HybridizationGame({ items, onScore, soundEnabled, teacherMode, globalStreak, onResetFilter }) {
  const [sectionTab, setSectionTab] = useState('practice'); // 'practice' | 'lesson'
  const [selectedSubs, setSelectedSubs] = useState(() => new Set(ALL_SUB_IDS));
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [idx, setIdx] = useState(0);
  const [localScore, setLocalScore] = useState(0);
  const timer = useGameTimer(600);
  const dropdownRef = useRef(null);

  // Mode 1: Máy xay lai hóa
  const [blendS, setBlendS] = useState(0);
  const [blendP, setBlendP] = useState(0);
  const [blended, setBlended] = useState(null);
  const [shaking, setShaking] = useState(false);

  // Mode 2: Máy va chạm orbital
  const [colAO1, setColAO1] = useState('');
  const [colAO2, setColAO2] = useState('');
  const [colBond, setColBond] = useState('');
  const [collided, setCollided] = useState(false);

  // Mode 3: Đếm σ – π
  const [cntSigma, setCntSigma] = useState(0);
  const [cntPi, setCntPi] = useState(0);
  const [highlightBonds, setHighlightBonds] = useState(false);

  // Mode 4: VSEPR & Góc liên kết
  const [aHyb, setAHyb] = useState('');
  const [aGeom, setAGeom] = useState('');
  const [aBonds, setABonds] = useState('');

  const [feedback, setFeedback] = useState(null);

  // Đóng dropdown khi click ra ngoài
  useEffect(() => {
    const onDocClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  // Đếm số lượng câu hỏi theo từng subCategory
  const subCounts = useMemo(() => {
    const map = {};
    items.forEach(it => {
      const k = it.subCategory || it.mode;
      map[k] = (map[k] || 0) + 1;
    });
    return map;
  }, [items]);

  const filteredItems = useMemo(() => {
    const base = items.filter(it => selectedSubs.has(it.subCategory));
    if (shuffleSeed === 0) return base;
    // Trộn ngẫu nhiên có kiểm soát khi người dùng bấm Trộn câu
    const copy = [...base];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }, [items, selectedSubs, shuffleSeed]);

  const resetInputs = () => {
    setBlendS(0); setBlendP(0); setBlended(null); setShaking(false);
    setColAO1(''); setColAO2(''); setColBond(''); setCollided(false);
    setCntSigma(0); setCntPi(0); setHighlightBonds(false);
    setAHyb(''); setAGeom(''); setABonds('');
    setFeedback(null);
  };

  useEffect(() => {
    setIdx(0);
    resetInputs();
  }, [selectedSubs, shuffleSeed, items.length]);

  if (!items.length) return <EmptyFilterState onReset={onResetFilter} />;

  const toggleSub = (subId) => {
    playSound('click', soundEnabled);
    setSelectedSubs(prev => {
      const next = new Set(prev);
      if (next.has(subId)) next.delete(subId);
      else next.add(subId);
      return next;
    });
  };

  const toggleGroup = (group) => {
    playSound('click', soundEnabled);
    const childIds = group.children.map(c => c.id);
    setSelectedSubs(prev => {
      const next = new Set(prev);
      const allOn = childIds.every(id => next.has(id));
      childIds.forEach(id => {
        if (allOn) next.delete(id);
        else next.add(id);
      });
      return next;
    });
  };

  const selectAllSubs = () => {
    playSound('click', soundEnabled);
    setSelectedSubs(new Set(ALL_SUB_IDS));
  };

  const clearAllSubs = () => {
    playSound('click', soundEnabled);
    setSelectedSubs(new Set());
  };

  const dropdownSummary = useMemo(() => {
    if (selectedSubs.size === ALL_SUB_IDS.length) return `Tất cả (${filteredItems.length} bài)`;
    if (selectedSubs.size === 0) return 'Chưa chọn nội dung nào';
    if (selectedSubs.size === 1) {
      const onlyId = Array.from(selectedSubs)[0];
      for (const g of HYB_FILTER_TREE) {
        const c = g.children.find(x => x.id === onlyId);
        if (c) return `${c.label} (${filteredItems.length} bài)`;
      }
    }
    return `Đã chọn ${selectedSubs.size}/${ALL_SUB_IDS.length} mục (${filteredItems.length} bài)`;
  }, [selectedSubs, filteredItems.length]);

  const item = filteredItems[idx % Math.max(1, filteredItems.length)];

  const jump = (newIdx) => {
    setIdx(newIdx);
    resetInputs();
  };

  // --- Handlers: Máy xay lai hóa ---
  const handleBlend = () => {
    if (!item) return;
    if (blendS === 0 && blendP === 0) {
      playSound('wrong', soundEnabled);
      return setFeedback({ ok: false, msg: 'Máy đang trống! Hãy bấm chọn AO s (quả cầu xanh) và AO p (hình số 8 đỏ) để cho vào máy trước.' });
    }
    setShaking(true);
    playSound('snap', soundEnabled);
    setTimeout(() => {
      setShaking(false);
      setBlended({ s: blendS, p: blendP });

      if (blendS === item.reqS && blendP === item.reqP) {
        playSound('correct', soundEnabled);
        setLocalScore(s => s + 20);
        onScore(20, true);
        setFeedback({
          ok: true,
          msg: `Chính xác! ${item.reqS} AO s + ${item.reqP} AO p → ${item.reqS + item.reqP} AO lai hóa ${item.targetHyb} (${item.targetGeom}, góc ${item.targetAngle}). (+20 điểm)`,
        });
      } else {
        playSound('wrong', soundEnabled);
        onScore(0, false);
        const madeLabel = (blendS === 1 && blendP >= 1 && blendP <= 3)
          ? `${1 + blendP} AO ${blendP === 1 ? 'sp' : blendP === 2 ? 'sp²' : 'sp³'}`
          : `${blendS} AO s + ${blendP} AO p`;
        setFeedback({
          ok: false,
          msg: `Em tạo ra ${madeLabel}, nhưng ${item.targetAtom} trong ${item.formula} không lai hóa kiểu đó. Hãy đếm tổng số liên kết σ và cặp electron chưa liên kết quanh nguyên tử nhé!`,
        });
      }
    }, 260);
  };

  // --- Handlers: Máy va chạm orbital ---
  const handleCollide = () => {
    if (!item) return;
    if (!colAO1 || !colAO2 || !colBond) {
      playSound('wrong', soundEnabled);
      return setFeedback({ ok: false, msg: 'Hãy chọn đủ orbital của cả hai nguyên tử và loại liên kết (σ hoặc π) trước khi bấm Va chạm!' });
    }
    setCollided(true);
    if (colAO1 === item.reqAO1 && colAO2 === item.reqAO2 && colBond === item.reqBond) {
      playSound('correct', soundEnabled);
      setLocalScore(s => s + 20);
      onScore(20, true);
      setFeedback({
        ok: true,
        msg: `Va chạm thành công! AO ${item.reqAO1} + AO ${item.reqAO2} → liên kết ${item.reqBond === 'sigma' ? 'σ (xen phủ trục)' : 'π (xen phủ bên)'} trong ${item.formula}. (+20 điểm)`,
      });
    } else {
      playSound('wrong', soundEnabled);
      onScore(0, false);
      const errs = [];
      if (colAO1 !== item.reqAO1) errs.push(`xem lại orbital chứa e độc thân của ${item.atom1.sym} (${item.atom1.config})`);
      if (colAO2 !== item.reqAO2) errs.push(`xem lại orbital chứa e độc thân của ${item.atom2.sym} (${item.atom2.config})`);
      if (colBond !== item.reqBond) errs.push(`kiểu xen phủ chưa đúng (chú ý σ là xen phủ trục, π là xen phủ bên)`);
      setFeedback({ ok: false, msg: `Chưa khớp: ${errs.join('; ')}.` });
    }
  };

  // --- Handlers: Đếm σ – π ---
  const handleCheckSigmaPi = () => {
    if (!item) return;
    setHighlightBonds(true);
    if (cntSigma === item.sigma && cntPi === item.pi) {
      playSound('correct', soundEnabled);
      setLocalScore(s => s + 15);
      onScore(15, true);
      setFeedback({
        ok: true,
        msg: `Chính xác! ${item.formula} có đúng ${item.sigma} liên kết σ (tô xanh) và ${item.pi} liên kết π (tô đỏ). (+15 điểm)`,
      });
    } else {
      playSound('wrong', soundEnabled);
      onScore(0, false);
      setFeedback({
        ok: false,
        msg: `Chưa đúng (bạn chọn ${cntSigma} σ và ${cntPi} π). Mẹo: Liên kết đơn = 1σ; Đôi = 1σ+1π; Ba = 1σ+2π!`,
      });
    }
  };

  // --- Handlers: VSEPR ---
  const handleCheckVsepr = () => {
    if (!item) return;
    if (aHyb === item.hyb && aGeom === item.geom && aBonds === item.bonds) {
      playSound('correct', soundEnabled);
      setLocalScore(s => s + 20);
      onScore(20, true);
      setFeedback({ ok: true, msg: `Chính xác cả 3 ý cho ${item.formula}! (+20 điểm)` });
    } else {
      playSound('wrong', soundEnabled);
      onScore(0, false);
      setFeedback({ ok: false, msg: 'Có ít nhất 1 ý chưa đúng — kiểm tra lại trạng thái lai hóa, góc liên kết hoặc số σ, π!' });
    }
  };

  const handleShowSample = () => {
    if (!item) return;
    playSound('snap', soundEnabled);
    if (item.mode === 'blender') {
      setBlendS(item.reqS); setBlendP(item.reqP); setBlended({ s: item.reqS, p: item.reqP });
      setFeedback({ ok: true, msg: `Đáp án mẫu: ${item.reqS} AO s + ${item.reqP} AO p → lai hóa ${item.targetHyb} (${item.targetGeom}, góc ${item.targetAngle}).` });
    } else if (item.mode === 'collision') {
      setColAO1(item.reqAO1); setColAO2(item.reqAO2); setColBond(item.reqBond); setCollided(true);
      setFeedback({ ok: true, msg: `Đáp án mẫu: ${item.atom1.sym} (AO ${item.reqAO1}) + ${item.atom2.sym} (AO ${item.reqAO2}) → ${item.reqBond === 'sigma' ? 'σ (xen phủ trục)' : 'π (xen phủ bên)'}.` });
    } else if (item.mode === 'sigmapi') {
      setCntSigma(item.sigma); setCntPi(item.pi); setHighlightBonds(true);
      setFeedback({ ok: true, msg: `Đáp án mẫu: ${item.sigma} liên kết σ (xanh dương) và ${item.pi} liên kết π (đỏ).` });
    } else if (item.mode === 'vsepr') {
      setAHyb(item.hyb); setAGeom(item.geom); setABonds(item.bonds);
      setFeedback({ ok: true, msg: `Đáp án mẫu ${item.formula}: ${item.hyb} · ${item.geom} · ${item.bonds}.` });
    }
  };

  const modeBadgeTitle = item
    ? {
        blender: 'Xen phủ & lai hóa • Máy xay lai hóa',
        collision: 'Xen phủ & lai hóa • Máy va chạm orbital',
        sigmapi: 'Xen phủ & lai hóa • Đếm liên kết σ – π',
        vsepr: 'Xen phủ & lai hóa • VSEPR & Góc liên kết',
      }[item.mode]
    : 'Xen phủ & lai hóa';

  return (
    <div className="space-y-4">
      <GameHUD
        label={sectionTab === 'lesson' ? 'THPT · Lớp 10 [Chuyên đề] • Bài giảng trực quan' : modeBadgeTitle}
        title={sectionTab === 'lesson' ? 'Bài giảng Lai hóa & Xen phủ' : filteredItems.length ? `Câu ${(idx % filteredItems.length) + 1} / ${filteredItems.length}` : 'Chọn nội dung'}
        subtitle={sectionTab === 'lesson' ? '(σ, π · sp/sp²/sp³ · VSEPR)' : item?.formula || ''}
        timer={timer} score={localScore} streak={globalStreak}
        selector={
          <div className="flex flex-wrap gap-1.5">
            <button
              onClick={() => setSectionTab('practice')}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer flex items-center gap-1 ${sectionTab === 'practice' ? 'bg-[#E84A27] text-white' : 'bg-white/15 text-slate-200'}`}
            >
              <Sparkles className="w-3.5 h-3.5" /> Luyện tập ({items.length})
            </button>
            <button
              onClick={() => setSectionTab('lesson')}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer flex items-center gap-1 ${sectionTab === 'lesson' ? 'bg-amber-400 text-[#1B263B]' : 'bg-white/15 text-slate-200'}`}
            >
              <BookOpen className="w-3.5 h-3.5" /> Bài giảng trực quan
            </button>
          </div>
        }
      />

      {sectionTab === 'lesson' ? (
        <HybridLessonPanel onGoPractice={() => setSectionTab('practice')} />
      ) : (
        <>
          {/* Thanh lọc Nội dung đa tầng (chọn được nhiều) */}
          <div className="bg-white rounded-2xl p-3 border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative" ref={dropdownRef}>
                <div className="text-[11px] font-extrabold text-slate-600 mb-1 flex items-center gap-1">
                  <Filter className="w-3 h-3 text-[#E84A27]" />
                  <span>Nội dung</span>
                  <span className="font-semibold text-slate-400">(chọn được nhiều)</span>
                </div>

                <button
                  type="button"
                  onClick={() => { setDropdownOpen(o => !o); playSound('click', soundEnabled); }}
                  className="min-w-[260px] sm:min-w-[300px] bg-white hover:bg-slate-50 border-2 border-slate-300 focus:border-[#2563EB] rounded-xl px-3.5 py-2 text-xs sm:text-sm font-extrabold text-[#1B263B] flex items-center justify-between gap-2 cursor-pointer transition"
                >
                  <span className="truncate">{dropdownSummary}</span>
                  <span className={`text-slate-500 text-xs transition-transform ${dropdownOpen ? 'rotate-180' : ''}`}>▾</span>
                </button>

                {dropdownOpen && (
                  <div className="absolute left-0 mt-1.5 w-[320px] sm:w-[360px] max-h-[380px] overflow-y-auto bg-white border border-slate-200 rounded-2xl shadow-xl p-3 z-30 space-y-3">
                    <div className="flex items-center justify-between pb-2 border-b border-slate-100 text-xs">
                      <button type="button" onClick={selectAllSubs} className="font-extrabold text-[#2563EB] hover:underline cursor-pointer">
                        Chọn tất cả ({items.length})
                      </button>
                      <button type="button" onClick={clearAllSubs} className="font-bold text-slate-500 hover:text-red-600 cursor-pointer">
                        Bỏ chọn hết
                      </button>
                    </div>

                    {HYB_FILTER_TREE.map(group => {
                      const childIds = group.children.map(c => c.id);
                      const checkedCount = childIds.filter(id => selectedSubs.has(id)).length;
                      const allChecked = checkedCount === childIds.length;
                      const isIndeterminate = checkedCount > 0 && checkedCount < childIds.length;
                      const groupTotal = childIds.reduce((sum, id) => sum + (subCounts[id] || 0), 0);

                      return (
                        <div key={group.id} className="space-y-1.5">
                          <label className="flex items-center justify-between gap-2 px-1.5 py-1 rounded-lg hover:bg-slate-50 cursor-pointer select-none">
                            <div className="flex items-center gap-2.5">
                              <TriCheckbox
                                checked={allChecked}
                                indeterminate={isIndeterminate}
                                onChange={() => toggleGroup(group)}
                              />
                              <span className="text-sm font-extrabold text-[#1B263B]">{group.label}</span>
                            </div>
                            <span className="text-[11px] font-bold text-slate-400 tabular-nums">{groupTotal}</span>
                          </label>

                          <div className="pl-6 space-y-1">
                            {group.children.map(child => {
                              const isOn = selectedSubs.has(child.id);
                              const cnt = subCounts[child.id] || 0;
                              return (
                                <label
                                  key={child.id}
                                  className="flex items-center justify-between gap-2 px-2 py-1 rounded-lg hover:bg-blue-50/60 cursor-pointer select-none"
                                >
                                  <div className="flex items-center gap-2.5">
                                    <input
                                      type="checkbox"
                                      checked={isOn}
                                      onChange={() => toggleSub(child.id)}
                                      className="w-4 h-4 rounded accent-[#2563EB] cursor-pointer shrink-0"
                                    />
                                    <span className={`text-xs sm:text-sm ${isOn ? 'font-bold text-slate-800' : 'font-medium text-slate-500'}`}>
                                      {child.label}
                                    </span>
                                  </div>
                                  <span className="text-[11px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 tabular-nums">
                                    {cnt}
                                  </span>
                                </label>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 self-end">
              <button
                type="button"
                onClick={() => { setShuffleSeed(s => s + 1); playSound('click', soundEnabled); }}
                className="bg-slate-100 hover:bg-slate-200 text-[#1B263B] text-xs font-extrabold px-3.5 py-2 rounded-xl cursor-pointer flex items-center gap-1.5"
                title="Trộn ngẫu nhiên thứ tự các câu trong nhóm đang chọn"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Trộn ngẫu nhiên
              </button>
              {filteredItems.length > 0 && (
                <button
                  type="button"
                  onClick={() => jump((idx + 1) % filteredItems.length)}
                  className="bg-[#E84A27] text-white text-xs font-extrabold px-4 py-2 rounded-xl cursor-pointer flex items-center gap-1"
                >
                  Câu tiếp <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {!item ? (
            <div className="bg-white border-2 border-dashed border-slate-300 rounded-2xl p-8 text-center space-y-3">
              <p className="text-sm font-bold text-slate-600">Bạn chưa chọn nội dung nào trong bộ lọc.</p>
              <button onClick={selectAllSubs} className="bg-[#E84A27] text-white text-xs font-bold px-4 py-2 rounded-xl cursor-pointer">
                Chọn lại tất cả ({items.length} bài)
              </button>
            </div>
          ) : (
            <>
              <TeacherPanel enabled={teacherMode} items={filteredItems} currentIndex={idx % filteredItems.length} onSelectIndex={jump} currentItem={item} />

              {/* ==================== MODE 1: MÁY XAY LAI HÓA ==================== */}
              {item.mode === 'blender' && (
                <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-5">
                  <div className="text-base sm:text-lg font-extrabold text-[#1B263B] leading-snug">
                    {item.prompt}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center py-2">
                    <div className="md:col-span-4 space-y-3">
                      <div className="text-xs font-bold text-slate-500">
                        Nguyên liệu: AO s (quả cầu xanh) và AO p (hình số 8 đỏ) — bấm để cho vào máy:
                      </div>
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => {
                            if (blendS >= 2) return;
                            setBlendS(s => s + 1); setBlended(null); setFeedback(null); playSound('click', soundEnabled);
                          }}
                          className="flex flex-col items-center gap-1.5 p-3 rounded-2xl bg-blue-50/70 hover:bg-blue-100 border-2 border-blue-200 cursor-pointer transition active:scale-95"
                          title="Bấm để thêm 1 AO s vào máy xay"
                        >
                          <svg viewBox="0 0 60 60" className="w-12 h-12">
                            <defs>
                              <radialGradient id="gradS" cx="35%" cy="35%" r="65%">
                                <stop offset="0%" stopColor="#93C5FD" />
                                <stop offset="100%" stopColor="#1D4ED8" />
                              </radialGradient>
                            </defs>
                            <circle cx="30" cy="30" r="24" fill="url(#gradS)" stroke="#1E40AF" strokeWidth="1.5" />
                          </svg>
                          <span className="text-xs font-extrabold text-blue-900">+ 1 AO s</span>
                        </button>

                        <button
                          onClick={() => {
                            if (blendP >= 3) return;
                            setBlendP(p => p + 1); setBlended(null); setFeedback(null); playSound('click', soundEnabled);
                          }}
                          className="flex flex-col items-center gap-1.5 p-3 rounded-2xl bg-red-50/70 hover:bg-red-100 border-2 border-red-200 cursor-pointer transition active:scale-95"
                          title="Bấm để thêm 1 AO p vào máy xay"
                        >
                          <svg viewBox="0 0 96 60" className="w-20 h-12">
                            <defs>
                              <radialGradient id="gradP" cx="35%" cy="35%" r="65%">
                                <stop offset="0%" stopColor="#FCA5A5" />
                                <stop offset="100%" stopColor="#B91C1C" />
                              </radialGradient>
                            </defs>
                            <ellipse cx="26" cy="30" rx="22" ry="15" fill="url(#gradP)" stroke="#991B1B" strokeWidth="1.5" />
                            <ellipse cx="70" cy="30" rx="22" ry="15" fill="url(#gradP)" stroke="#991B1B" strokeWidth="1.5" />
                            <circle cx="48" cy="30" r="3.5" fill="#1B263B" />
                          </svg>
                          <span className="text-xs font-extrabold text-red-900">+ 1 AO p</span>
                        </button>
                      </div>
                      <div className="text-[11px] font-semibold text-slate-500">
                        Đang nạp: <b className="text-blue-700">{blendS} AO s</b> · <b className="text-red-700">{blendP} AO p</b> (bấm vào AO trong cối để lấy ra)
                      </div>
                    </div>

                    <div className="md:col-span-4 flex flex-col items-center">
                      <div className={`relative w-44 h-52 flex flex-col items-center transition-transform ${shaking ? 'scale-105 rotate-2' : ''}`}>
                        <div className="w-44 h-3 bg-[#1B263B] rounded-full shadow-xs" />
                        <div className="w-40 flex-1 border-[3px] border-[#1B263B] border-t-0 rounded-b-3xl bg-gradient-to-b from-slate-50 to-purple-50/50 p-3 flex flex-wrap content-center justify-center gap-2 relative overflow-hidden">
                          {blendS === 0 && blendP === 0 ? (
                            <span className="text-xs font-bold text-slate-400">trống</span>
                          ) : (
                            <>
                              {Array.from({ length: blendS }).map((_, k) => (
                                <button key={`bs_${k}`} onClick={() => { setBlendS(s => Math.max(0, s - 1)); setBlended(null); }} title="Bấm để bỏ 1 AO s" className="cursor-pointer hover:scale-110 transition">
                                  <svg viewBox="0 0 40 40" className="w-9 h-9">
                                    <circle cx="20" cy="20" r="16" fill="#3B82F6" stroke="#1E40AF" strokeWidth="1.8" />
                                    <text x="20" y="24" textAnchor="middle" fontSize="12" fontWeight="900" fill="#fff">s</text>
                                  </svg>
                                </button>
                              ))}
                              {Array.from({ length: blendP }).map((_, k) => (
                                <button key={`bp_${k}`} onClick={() => { setBlendP(p => Math.max(0, p - 1)); setBlended(null); }} title="Bấm để bỏ 1 AO p" className="cursor-pointer hover:scale-110 transition">
                                  <svg viewBox="0 0 68 34" className="w-14 h-8">
                                    <ellipse cx="19" cy="17" rx="15" ry="11" fill="#EF4444" stroke="#991B1B" strokeWidth="1.5" />
                                    <ellipse cx="49" cy="17" rx="15" ry="11" fill="#EF4444" stroke="#991B1B" strokeWidth="1.5" />
                                    <text x="34" y="21" textAnchor="middle" fontSize="11" fontWeight="900" fill="#fff">p</text>
                                  </svg>
                                </button>
                              ))}
                            </>
                          )}
                        </div>
                        <div className="w-36 h-6 bg-[#1B263B] rounded-b-xl -mt-1 flex items-center justify-center">
                          <span className="text-[10px] font-black text-amber-300 tracking-wider">MÁY XAY AO</span>
                        </div>
                      </div>
                    </div>

                    <div className="md:col-span-4 flex flex-col items-center justify-center min-h-[175px] bg-slate-50 border border-slate-200 rounded-2xl p-4">
                      <div className="text-xs font-extrabold uppercase text-slate-500 mb-2">Sản phẩm</div>
                      {blended ? <HybridProductSVG sCount={blended.s} pCount={blended.p} /> : <div className="text-2xl font-black text-slate-300">...</div>}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button onClick={handleBlend} className="bg-[#E84A27] hover:bg-[#d63e1d] text-white font-extrabold px-6 py-2.5 rounded-xl cursor-pointer flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4" /> Xay!
                    </button>
                    <button onClick={resetInputs} className="bg-white border border-slate-200 text-slate-700 font-semibold px-4 py-2.5 rounded-xl cursor-pointer flex items-center gap-1.5">
                      <RotateCcw className="w-4 h-4" /> Làm lại
                    </button>
                    <button onClick={handleShowSample} className="bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold text-xs px-4 py-2.5 rounded-xl cursor-pointer flex items-center gap-1.5">
                      <Eye className="w-4 h-4" /> Đáp án mẫu
                    </button>
                    <button onClick={() => jump((idx + 1) % filteredItems.length)} className="ml-auto bg-[#1B263B] text-white font-bold px-5 py-2.5 rounded-xl cursor-pointer flex items-center gap-1.5">
                      Câu tiếp <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* ==================== MODE 2: MÁY VA CHẠM ORBITAL ==================== */}
              {item.mode === 'collision' && (
                <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-5">
                  <div className="text-base sm:text-lg font-extrabold text-[#1B263B]">{item.prompt}</div>

                  <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-col items-center">
                    <svg viewBox="0 0 520 170" className="w-full max-w-xl h-auto">
                      <line x1="35" y1="85" x2="485" y2="85" stroke="#CBD5E1" strokeWidth="2" strokeDasharray="6 5" />
                      <text x="480" y="74" textAnchor="end" fontSize="11" fontWeight="700" fill="#64748B">trục liên kết</text>

                      <g transform={`translate(${collided ? (colBond === 'pi' ? 225 : 222) : 145}, 85)`} style={{ transition: 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)' }}>
                        {colAO1 === 's' && <circle cx="0" cy="0" r="36" fill="#3B82F6" fillOpacity="0.35" stroke="#2563EB" strokeWidth="2.4" />}
                        {colAO1 === 'p' && colBond !== 'pi' && (
                          <>
                            <ellipse cx="-28" cy="0" rx="28" ry="17" fill="#3B82F6" fillOpacity="0.22" stroke="#2563EB" strokeWidth="2.2" />
                            <ellipse cx="28" cy="0" rx="28" ry="17" fill="#3B82F6" fillOpacity="0.4" stroke="#2563EB" strokeWidth="2.2" />
                          </>
                        )}
                        {colAO1 === 'p' && colBond === 'pi' && (
                          <>
                            <ellipse cx="0" cy="-32" rx="18" ry="30" fill="#3B82F6" fillOpacity="0.38" stroke="#2563EB" strokeWidth="2.2" />
                            <ellipse cx="0" cy="32" rx="18" ry="30" fill="#3B82F6" fillOpacity="0.25" stroke="#2563EB" strokeWidth="2.2" />
                          </>
                        )}
                        <circle cx="0" cy="0" r="14" fill="#FFFFFF" stroke="#1B263B" strokeWidth="2.4" />
                        <text x="0" y="4.5" textAnchor="middle" fontSize="12" fontWeight="900" fill="#1B263B">{item.atom1.sym}</text>
                      </g>

                      <g transform={`translate(${collided ? (colBond === 'pi' ? 295 : 298) : 375}, 85)`} style={{ transition: 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)' }}>
                        {colAO2 === 's' && <circle cx="0" cy="0" r="36" fill="#EF4444" fillOpacity="0.35" stroke="#DC2626" strokeWidth="2.4" />}
                        {colAO2 === 'p' && colBond !== 'pi' && (
                          <>
                            <ellipse cx="-28" cy="0" rx="28" ry="17" fill="#EF4444" fillOpacity="0.4" stroke="#DC2626" strokeWidth="2.2" />
                            <ellipse cx="28" cy="0" rx="28" ry="17" fill="#EF4444" fillOpacity="0.22" stroke="#DC2626" strokeWidth="2.2" />
                          </>
                        )}
                        {colAO2 === 'p' && colBond === 'pi' && (
                          <>
                            <ellipse cx="0" cy="-32" rx="18" ry="30" fill="#EF4444" fillOpacity="0.38" stroke="#DC2626" strokeWidth="2.2" />
                            <ellipse cx="0" cy="32" rx="18" ry="30" fill="#EF4444" fillOpacity="0.25" stroke="#DC2626" strokeWidth="2.2" />
                          </>
                        )}
                        <circle cx="0" cy="0" r="14" fill="#FFFFFF" stroke="#1B263B" strokeWidth="2.4" />
                        <text x="0" y="4.5" textAnchor="middle" fontSize="12" fontWeight="900" fill="#1B263B">{item.atom2.sym}</text>
                      </g>

                      <text x="145" y="156" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#475569">{item.atom1.config}</text>
                      <text x="375" y="156" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#475569">{item.atom2.config}</text>
                    </svg>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="space-y-1.5">
                      <div className="text-xs font-extrabold text-slate-600 flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-blue-600 inline-block" /> Orbital của {item.atom1.sym}
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        {['s', 'p'].map(ao => (
                          <button key={ao} onClick={() => { setColAO1(ao); setCollided(false); setFeedback(null); playSound('click', soundEnabled); }} className={`py-2.5 rounded-xl border-2 text-sm font-extrabold cursor-pointer ${colAO1 === ao ? 'bg-blue-50 border-blue-600 text-blue-800' : 'bg-white border-slate-200 text-slate-700'}`}>
                            AO {ao}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="text-xs font-extrabold text-slate-600">Liên kết tạo thành</div>
                      <div className="grid grid-cols-2 gap-2">
                        {[{ id: 'sigma', label: 'σ (xen phủ trục)' }, { id: 'pi', label: 'π (xen phủ bên)' }].map(b => (
                          <button key={b.id} onClick={() => { setColBond(b.id); setCollided(false); setFeedback(null); playSound('click', soundEnabled); }} className={`py-2.5 px-2 rounded-xl border-2 text-xs font-extrabold cursor-pointer ${colBond === b.id ? 'bg-[#1B263B] border-[#1B263B] text-white' : 'bg-white border-slate-200 text-slate-700'}`}>
                            {b.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="text-xs font-extrabold text-slate-600 flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-red-600 inline-block" /> Orbital của {item.atom2.sym}
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        {['s', 'p'].map(ao => (
                          <button key={ao} onClick={() => { setColAO2(ao); setCollided(false); setFeedback(null); playSound('click', soundEnabled); }} className={`py-2.5 rounded-xl border-2 text-sm font-extrabold cursor-pointer ${colAO2 === ao ? 'bg-red-50 border-red-600 text-red-800' : 'bg-white border-slate-200 text-slate-700'}`}>
                            AO {ao}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button onClick={handleCollide} className="bg-[#E84A27] hover:bg-[#d63e1d] text-white font-extrabold px-6 py-2.5 rounded-xl cursor-pointer">Va chạm!</button>
                    <button onClick={resetInputs} className="bg-white border border-slate-200 text-slate-700 font-semibold px-4 py-2.5 rounded-xl cursor-pointer flex items-center gap-1.5"><RotateCcw className="w-4 h-4" /> Làm lại</button>
                    <button onClick={handleShowSample} className="bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold text-xs px-4 py-2.5 rounded-xl cursor-pointer flex items-center gap-1.5"><Eye className="w-4 h-4" /> Đáp án mẫu</button>
                    <button onClick={() => jump((idx + 1) % filteredItems.length)} className="ml-auto bg-[#1B263B] text-white font-bold px-5 py-2.5 rounded-xl cursor-pointer flex items-center gap-1.5">Câu tiếp <ArrowRight className="w-4 h-4" /></button>
                  </div>
                </div>
              )}

              {/* ==================== MODE 3: ĐẾM LIÊN KẾT σ – π ==================== */}
              {item.mode === 'sigmapi' && (
                <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-5">
                  <div className="text-base sm:text-lg font-extrabold text-[#1B263B]">{item.prompt}</div>

                  <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-col items-center">
                    <svg viewBox="0 0 500 170" className="w-full max-w-lg h-auto">
                      {item.svgBonds.map(([a, b, order], bi) => {
                        const n1 = item.svgNodes.find(n => n.id === a);
                        const n2 = item.svgNodes.find(n => n.id === b);
                        if (!n1 || !n2) return null;
                        const dx = n2.x - n1.x, dy = n2.y - n1.y, len = Math.hypot(dx, dy) || 1;
                        const ux = dx / len, uy = dy / len, px = -uy * 4.5, py = ux * 4.5, pad = 17;
                        const x1 = n1.x + ux * pad, y1 = n1.y + uy * pad, x2 = n2.x - ux * pad, y2 = n2.y - uy * pad;
                        const sigmaCol = highlightBonds ? '#2563EB' : '#1B263B';
                        const piCol = highlightBonds ? '#E84A27' : '#1B263B';

                        return (
                          <g key={bi}>
                            {order === 1 && <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={sigmaCol} strokeWidth="3.2" strokeLinecap="round" />}
                            {order === 2 && (
                              <>
                                <line x1={x1 + px} y1={y1 + py} x2={x2 + px} y2={y2 + py} stroke={sigmaCol} strokeWidth="3" strokeLinecap="round" />
                                <line x1={x1 - px} y1={y1 - py} x2={x2 - px} y2={y2 - py} stroke={piCol} strokeWidth="3" strokeLinecap="round" />
                              </>
                            )}
                            {order === 3 && (
                              <>
                                <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={sigmaCol} strokeWidth="2.8" strokeLinecap="round" />
                                <line x1={x1 + px * 1.45} y1={y1 + py * 1.45} x2={x2 + px * 1.45} y2={y2 + py * 1.45} stroke={piCol} strokeWidth="2.6" strokeLinecap="round" />
                                <line x1={x1 - px * 1.45} y1={y1 - py * 1.45} x2={x2 - px * 1.45} y2={y2 - py * 1.45} stroke={piCol} strokeWidth="2.6" strokeLinecap="round" />
                              </>
                            )}
                          </g>
                        );
                      })}
                      {item.svgNodes.map(n => (
                        <g key={n.id}>
                          <circle cx={n.x} cy={n.y} r="15" fill="#F8FAFC" />
                          <text x={n.x} y={n.y + 6} textAnchor="middle" fontSize="18" fontWeight="900" fill="#1B263B">{n.l}</text>
                        </g>
                      ))}
                    </svg>
                    {highlightBonds && (
                      <div className="flex items-center gap-4 text-xs font-extrabold mt-1">
                        <span className="text-blue-600">━━ Liên kết σ (xanh)</span>
                        <span className="text-[#E84A27]">━━ Liên kết π (đỏ)</span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-4">
                    <div className="flex items-center gap-3 bg-slate-50 border-2 border-slate-200 rounded-full px-3 py-2">
                      <span className="w-10 h-10 rounded-full bg-blue-600 text-white font-black text-lg flex items-center justify-center">σ</span>
                      <button onClick={() => { setCntSigma(v => Math.max(0, v - 1)); setFeedback(null); }} className="w-9 h-9 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 flex items-center justify-center cursor-pointer"><Minus className="w-4 h-4" /></button>
                      <span className="w-8 text-center text-2xl font-black text-[#1B263B] tabular-nums">{cntSigma}</span>
                      <button onClick={() => { setCntSigma(v => Math.min(20, v + 1)); setFeedback(null); }} className="w-9 h-9 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 flex items-center justify-center cursor-pointer"><Plus className="w-4 h-4" /></button>
                    </div>

                    <div className="flex items-center gap-3 bg-slate-50 border-2 border-slate-200 rounded-full px-3 py-2">
                      <span className="w-10 h-10 rounded-full bg-[#E84A27] text-white font-black text-lg flex items-center justify-center">π</span>
                      <button onClick={() => { setCntPi(v => Math.max(0, v - 1)); setFeedback(null); }} className="w-9 h-9 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 flex items-center justify-center cursor-pointer"><Minus className="w-4 h-4" /></button>
                      <span className="w-8 text-center text-2xl font-black text-[#1B263B] tabular-nums">{cntPi}</span>
                      <button onClick={() => { setCntPi(v => Math.min(20, v + 1)); setFeedback(null); }} className="w-9 h-9 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 flex items-center justify-center cursor-pointer"><Plus className="w-4 h-4" /></button>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button onClick={handleCheckSigmaPi} className="bg-[#E84A27] text-white font-bold px-6 py-2.5 rounded-xl cursor-pointer flex items-center gap-2"><Check className="w-4 h-4" /> Kiểm tra</button>
                    <button onClick={resetInputs} className="bg-white border border-slate-200 text-slate-700 font-semibold px-4 py-2.5 rounded-xl cursor-pointer flex items-center gap-1.5"><RotateCcw className="w-4 h-4" /> Làm lại</button>
                    <button onClick={handleShowSample} className="bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold text-xs px-4 py-2.5 rounded-xl cursor-pointer flex items-center gap-1.5"><Eye className="w-4 h-4" /> Đáp án mẫu</button>
                    <button onClick={() => jump((idx + 1) % filteredItems.length)} className="ml-auto bg-[#1B263B] text-white font-bold px-5 py-2.5 rounded-xl cursor-pointer flex items-center gap-1.5">Câu tiếp <ArrowRight className="w-4 h-4" /></button>
                  </div>
                </div>
              )}

              {/* ==================== MODE 4: VSEPR & GÓC LIÊN KẾT ==================== */}
              {item.mode === 'vsepr' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                  <div className="lg:col-span-5 bg-white rounded-2xl p-5 border border-slate-200 shadow-xs flex flex-col items-center justify-center">
                    <svg viewBox="0 0 280 210" className="w-full max-w-[260px] h-auto">
                      {(item.formula === 'CH₄' || item.formula === 'NH₃' || item.formula === 'H₂O' || item.formula === 'NH₄⁺') ? (
                        <g>
                          <ellipse cx={140} cy={55} rx={16} ry={34} fill={(item.formula === 'CH₄' || item.formula === 'NH₄⁺') ? '#FEF3C7' : '#FEE2E2'} stroke={(item.formula === 'CH₄' || item.formula === 'NH₄⁺') ? '#D97706' : '#DC2626'} strokeWidth={2} />
                          {(item.formula === 'NH₃' || item.formula === 'H₂O') && (<><circle cx={134} cy={42} r={3.5} fill="#DC2626" /><circle cx={146} cy={42} r={3.5} fill="#DC2626" /></>)}
                          <line x1={140} y1={105} x2={75} y2={155} stroke="#1B263B" strokeWidth={4} strokeLinecap="round" />
                          <line x1={140} y1={105} x2={205} y2={155} stroke="#1B263B" strokeWidth={4} strokeLinecap="round" />
                          {item.formula !== 'H₂O' && <line x1={140} y1={105} x2={140} y2={175} stroke="#1B263B" strokeWidth={4} strokeLinecap="round" />}
                          <circle cx={140} cy={105} r={22} fill="#1B263B" />
                          <text x={140} y={110} textAnchor="middle" fill="#fff" fontWeight="800" fontSize="14">{item.formula === 'CH₄' ? 'C' : item.formula === 'H₂O' ? 'O' : 'N'}</text>
                          <text x={140} y={198} textAnchor="middle" fill="#E84A27" fontWeight="800" fontSize="13">Góc liên kết: {item.angle}</text>
                        </g>
                      ) : (
                        <g>
                          <ellipse cx={100} cy={105} rx={14} ry={52} fill="#EDE9FE" fillOpacity={0.7} stroke="#7C3AED" strokeWidth={1.8} />
                          <ellipse cx={180} cy={105} rx={14} ry={52} fill="#EDE9FE" fillOpacity={0.7} stroke="#7C3AED" strokeWidth={1.8} />
                          <line x1={100} y1={62} x2={180} y2={62} stroke="#7C3AED" strokeWidth={2.5} strokeDasharray="4 4" />
                          <line x1={100} y1={148} x2={180} y2={148} stroke="#7C3AED" strokeWidth={2.5} strokeDasharray="4 4" />
                          <line x1={40} y1={105} x2={240} y2={105} stroke="#1B263B" strokeWidth={4} />
                          <circle cx={100} cy={105} r={18} fill="#1B263B" /><circle cx={180} cy={105} r={18} fill="#1B263B" />
                          <text x={100} y={110} textAnchor="middle" fill="#fff" fontWeight="800" fontSize="13">C</text>
                          <text x={180} y={110} textAnchor="middle" fill="#fff" fontWeight="800" fontSize="13">{(item.formula === 'CO₂' || item.formula === 'HCHO') ? 'O' : 'C'}</text>
                          <text x={140} y={48} textAnchor="middle" fill="#7C3AED" fontWeight="800" fontSize="12">Xen phủ bên (π)</text>
                          <text x={140} y={195} textAnchor="middle" fill="#E84A27" fontWeight="800" fontSize="13">Góc liên kết: {item.angle}</text>
                        </g>
                      )}
                    </svg>
                  </div>

                  <div className="lg:col-span-7 bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-4">
                    <div>
                      <div className="text-xs font-bold uppercase text-slate-500 mb-1.5">1. Trạng thái lai hóa ({item.formula})</div>
                      <div className="flex flex-wrap gap-2">{['sp', 'sp²', 'sp³'].map(o => <button key={o} onClick={() => { setAHyb(o); setFeedback(null); }} className={`px-4 py-2 rounded-xl text-sm font-bold border-2 cursor-pointer ${aHyb === o ? 'bg-[#1B263B] text-white border-[#1B263B]' : 'bg-slate-50 border-slate-200 text-slate-700'}`}>{o}</button>)}</div>
                    </div>
                    <div>
                      <div className="text-xs font-bold uppercase text-slate-500 mb-1.5">2. Hình học &amp; góc liên kết</div>
                      <div className="flex flex-wrap gap-2">{['Thẳng (180°)', 'Phẳng tam giác (120°)', 'Tứ diện đều (109,5°)', 'Chóp tam giác (107°)', 'Chữ V / Góc (104,5°)'].map(o => <button key={o} onClick={() => { setAGeom(o); setFeedback(null); }} className={`px-3 py-2 rounded-xl text-xs font-bold border-2 cursor-pointer ${aGeom === o ? 'bg-[#1B263B] text-white border-[#1B263B]' : 'bg-slate-50 border-slate-200 text-slate-700'}`}>{o}</button>)}</div>
                    </div>
                    <div>
                      <div className="text-xs font-bold uppercase text-slate-500 mb-1.5">3. Tổng liên kết σ và π</div>
                      <div className="flex flex-wrap gap-2">{['4 σ, 0 π', '3 σ, 0 π', '2 σ, 0 π', '3 σ, 1 π', '5 σ, 1 π', '3 σ, 2 π', '2 σ, 2 π'].map(o => <button key={o} onClick={() => { setABonds(o); setFeedback(null); }} className={`px-3.5 py-2 rounded-xl text-xs font-bold border-2 cursor-pointer ${aBonds === o ? 'bg-[#1B263B] text-white border-[#1B263B]' : 'bg-slate-50 border-slate-200 text-slate-700'}`}>{o}</button>)}</div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button onClick={handleCheckVsepr} className="bg-[#E84A27] text-white font-bold px-6 py-2.5 rounded-xl cursor-pointer flex items-center gap-2"><Check className="w-4 h-4" /> Kiểm tra cả 3 ý</button>
                      <button onClick={handleShowSample} className="bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold text-xs px-4 py-2.5 rounded-xl cursor-pointer flex items-center gap-1.5"><Eye className="w-4 h-4" /> Đáp án mẫu</button>
                      <button onClick={() => jump((idx + 1) % filteredItems.length)} className="ml-auto bg-[#1B263B] text-white font-bold px-5 py-2.5 rounded-xl cursor-pointer flex items-center gap-1.5">Câu tiếp <ArrowRight className="w-4 h-4" /></button>
                    </div>
                  </div>
                </div>
              )}

              {feedback && (
                <div className={`rounded-2xl p-4 border text-sm space-y-1 ${feedback.ok ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-red-50 border-red-200 text-red-900'}`}>
                  <div className="font-bold">{feedback.msg}</div>
                  {feedback.ok && <div className="text-xs"><b>Giải thích bản chất:</b> {item.coreExplanation}</div>}
                </div>
              )}
            </>
          )}

          <QuickGuideCard steps={[
            'Bấm ô "Nội dung (chọn được nhiều)" để tích chọn linh hoạt từng mục lớn hoặc từng dạng xen phủ/lai hóa nhỏ (mỗi mục con đều có 3–5 ví dụ độc lập).',
            'Bấm "Trộn ngẫu nhiên" để đảo thứ tự câu hỏi khi ôn tập nhanh hoặc kiểm tra miệng trên lớp.'
          ]} />
        </>
      )}
    </div>
  );
}
