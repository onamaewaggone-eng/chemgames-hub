import React, { useState, useEffect } from 'react';
import {
  Check,
  CheckCircle2,
  XCircle,
  HelpCircle,
  RotateCcw,
  ArrowRight,
  Scale,
  GraduationCap,
  Sparkles,
} from '../Icons';
import { Button, Card, Chip } from '../shared/UiKit';
import { REDOX_CATEGORY_META, DIFFICULTY_LEVEL_META } from '../../data/balancingData';
import { playSound, renderHintSteps } from '../../utils/helpers';
import { formatPointsSuffix } from '../../config/features';

/**
 * Chuẩn hóa chuỗi biểu thức đại số chứa ẩn x, y, n: bỏ khoảng trắng, chuẩn dấu trừ,
 * bỏ ngoặc ngoài cùng thừa nếu bao trọn cả biểu thức.
 */
export function normalizeSymbolicExpr(raw) {
  let s = String(raw ?? '')
    .trim()
    .replace(/\s+/g, '')
    .replace(/[−–—]/g, '-')
    .replace(/[×·*]/g, '*')
    .toLowerCase();
  while (s.startsWith('(') && s.endsWith(')')) {
    let depth = 0;
    let wrapsWhole = true;
    for (let i = 0; i < s.length - 1; i++) {
      if (s[i] === '(') depth += 1;
      else if (s[i] === ')') depth -= 1;
      if (depth === 0) {
        wrapsWhole = false;
        break;
      }
    }
    if (!wrapsWhole) break;
    s = s.slice(1, -1);
  }
  return s;
}

// Bộ phân tích biểu thức tuyến tính/đa thức đơn giản theo (x, y, n) — an toàn, không dùng eval
export function evalSimpleAlgebra(expr, vars) {
  const clean = normalizeSymbolicExpr(expr);
  if (!clean || !/^[0-9xyn+\-*()]+$/.test(clean)) return Number.NaN;
  // Chèn dấu * ngầm giữa số-chữ, số-(, )-chữ, )-(
  const tokens = [];
  const withMul = clean
    .replace(/(\d)([xyn(])/g, '$1*$2')
    .replace(/([xyn)])(\d|[xyn(])/g, '$1*$2');

  let i = 0;
  while (i < withMul.length) {
    const ch = withMul[i];
    if (/\d/.test(ch)) {
      let num = '';
      while (i < withMul.length && /\d/.test(withMul[i])) num += withMul[i++];
      tokens.push({ t: 'num', v: Number(num) });
    } else if (ch === 'x' || ch === 'y' || ch === 'n') {
      tokens.push({ t: 'num', v: vars[ch] });
      i++;
    } else if ('+-*()'.includes(ch)) {
      tokens.push({ t: 'op', v: ch });
      i++;
    } else {
      return Number.NaN;
    }
  }

  let pos = 0;
  function parseExpr() {
    let left = parseTerm();
    while (pos < tokens.length && tokens[pos].t === 'op' && (tokens[pos].v === '+' || tokens[pos].v === '-')) {
      const op = tokens[pos++].v;
      const right = parseTerm();
      left = op === '+' ? left + right : left - right;
    }
    return left;
  }
  function parseTerm() {
    let left = parseFactor();
    while (pos < tokens.length && tokens[pos].t === 'op' && tokens[pos].v === '*') {
      pos++;
      left *= parseFactor();
    }
    return left;
  }
  function parseFactor() {
    if (pos < tokens.length && tokens[pos].t === 'op' && (tokens[pos].v === '+' || tokens[pos].v === '-')) {
      const op = tokens[pos++].v;
      return op === '-' ? -parseFactor() : parseFactor();
    }
    if (pos < tokens.length && tokens[pos].t === 'op' && tokens[pos].v === '(') {
      pos++;
      const val = parseExpr();
      if (pos >= tokens.length || tokens[pos].v !== ')') return Number.NaN;
      pos++;
      return val;
    }
    if (pos < tokens.length && tokens[pos].t === 'num') {
      return tokens[pos++].v;
    }
    return Number.NaN;
  }

  const out = parseExpr();
  return pos === tokens.length ? out : Number.NaN;
}

export function isSymbolicExprEqual(userInput, expected) {
  const a = normalizeSymbolicExpr(userInput);
  const b = normalizeSymbolicExpr(expected);
  if (!a || !b) return false;
  if (a === b) return true;
  const probes = [
    { x: 7, y: 3, n: 5 },
    { x: 11, y: 2, n: 3 },
    { x: 5, y: 4, n: 2 },
  ];
  return probes.every((v) => {
    const va = evalSimpleAlgebra(a, v);
    const vb = evalSimpleAlgebra(b, v);
    return Number.isFinite(va) && Number.isFinite(vb) && Math.abs(va - vb) < 1e-6;
  });
}

export default function SymbolicBalanceCard({
  eq,
  teacherMode = false,
  soundEnabled = true,
  onScore,
  onNext,
  hasNext = false,
}) {
  const totalTerms = (eq?.reactants?.length || 0) + (eq?.products?.length || 0);
  const [inputs, setInputs] = useState(() => Array(totalTerms).fill(''));
  const [activeSlot, setActiveSlot] = useState(0);
  const [status, setStatus] = useState(null);
  const [showHint, setShowHint] = useState(false);
  const [showTeacherAns, setShowTeacherAns] = useState(false);
  const [scored, setScored] = useState(false);
  const [methodTab, setMethodTab] = useState('method1');

  useEffect(() => {
    setInputs(Array((eq?.reactants?.length || 0) + (eq?.products?.length || 0)).fill(''));
    setActiveSlot(0);
    setStatus(null);
    setShowHint(false);
    setShowTeacherAns(false);
    setScored(false);
    setMethodTab('method1');
  }, [eq?.id]);

  if (!eq?.isSymbolic) return null;

  const expected = eq.symbolicCoeffs || [];
  const hr = eq.symbolicHalfReactions || {};
  const catMeta = REDOX_CATEGORY_META.symbolic;
  const levelMeta = eq.levelTag ? DIFFICULTY_LEVEL_META[eq.levelTag] : null;
  const uniqueBank = Array.from(new Set(eq.symbolicBank || []));

  const setSlot = (idx, val) => {
    setInputs((prev) => prev.map((v, i) => (i === idx ? val : v)));
    setStatus(null);
  };

  const handlePickChip = (expr) => {
    setSlot(activeSlot, expr);
    playSound('click', soundEnabled);
    // Tự nhảy sang ô trống tiếp theo cho nhanh
    const nextEmpty = inputs.findIndex((v, i) => i > activeSlot && !v.trim());
    if (nextEmpty >= 0) setActiveSlot(nextEmpty);
    else if (activeSlot + 1 < totalTerms) setActiveSlot(activeSlot + 1);
  };

  const handleCheck = () => {
    const results = expected.map((exp, i) => {
      const userVal = inputs[i]?.trim() || (exp === '1' ? '1' : '');
      return isSymbolicExprEqual(userVal, exp);
    });
    const allOk = results.every(Boolean);
    if (allOk) {
      playSound('correct', soundEnabled);
      if (!scored) {
        setScored(true);
        onScore?.(20, true, { id: eq.id, topic: 'Dạng 6: Cân bằng ẩn x, y, n', title: eq.title });
      }
      setStatus({
        ok: true,
        results,
        msg: scored
          ? 'Chính xác tuyệt đối mọi hệ số đại số! (Đã ghi nhận điểm bài này)'
          : `Chính xác tuyệt đối mọi hệ số đại số!${formatPointsSuffix(20)}`,
      });
    } else {
      playSound('wrong', soundEnabled);
      onScore?.(0, false, { id: eq.id, topic: 'Dạng 6: Cân bằng ẩn x, y, n', title: eq.title });
      const wrongCount = results.filter((r) => !r).length;
      setStatus({
        ok: false,
        results,
        msg: `Còn ${wrongCount} vị trí chưa khớp biểu thức hệ số chuẩn — xem lại bán phản ứng bên trái hoặc bật Gợi ý!`,
      });
    }
  };

  const handleRevealTeacher = () => {
    setShowTeacherAns((v) => {
      const next = !v;
      if (next) setInputs([...expected]);
      return next;
    });
    playSound('snap', soundEnabled);
  };

  const renderTermSlot = (term, pos) => {
    const val = showTeacherAns ? expected[pos] : inputs[pos] || '';
    const isActive = activeSlot === pos;
    const isCorrectSlot = status?.results ? status.results[pos] : null;
    const borderCls =
      isCorrectSlot === true
        ? 'border-emerald-500 bg-emerald-50'
        : isCorrectSlot === false
          ? 'border-red-400 bg-red-50'
          : isActive
            ? 'border-[#E84A27] bg-orange-50/70 ring-2 ring-orange-200'
            : 'border-slate-200 bg-slate-50';
    return (
      <div
        onClick={() => setActiveSlot(pos)}
        className={`flex items-center gap-1.5 rounded-2xl p-2 border-2 transition cursor-pointer ${borderCls}`}
      >
        <input
          type="text"
          data-testid={`symbolic-input-${pos}`}
          value={val}
          onFocus={() => setActiveSlot(pos)}
          onChange={(e) => setSlot(pos, e.target.value)}
          placeholder="?"
          aria-label={`Biểu thức hệ số của ${term.f}`}
          className="w-24 sm:w-28 h-10 px-2 text-center text-sm sm:text-base font-bold font-mono text-[#1B263B] bg-white border border-slate-300 focus:border-[#E84A27] rounded-xl outline-none"
        />
        <span className="text-lg sm:text-xl font-bold font-mono text-[#1B263B] pr-1">{term.f}</span>
      </div>
    );
  };

  return (
    <div data-testid="symbolic-balance-panel" className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
      {/* CỘT TRÁI: BÁN PHẢN ỨNG ĐẠI SỐ & PHÂN TÁCH VAI TRÒ */}
      <div className="lg:col-span-5 space-y-3 min-w-0">
        <Card padding="md" className="space-y-3 bg-slate-50/80">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-fuchsia-700" />
              <span className="text-sm font-black text-[#1B263B]">Phân tích thăng bằng e theo ẩn x, y, n</span>
            </div>
            {teacherMode && (
              <Button variant="amber" size="sm" onClick={handleRevealTeacher} leftIcon={<GraduationCap className="w-3.5 h-3.5" />}>
                {showTeacherAns ? 'Ẩn đáp án' : 'Điền mẫu GV'}
              </Button>
            )}
          </div>

          <div className="space-y-2 text-sm">
            <div className="rounded-xl bg-orange-50/80 border border-orange-200 p-3 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="px-2 py-0.5 rounded-lg bg-[#E84A27] text-white text-xs font-extrabold">Quá trình Oxi hóa (nhường e)</span>
                <span className="text-xs font-mono font-bold text-[#E84A27]">× {hr.oxMultiplier}</span>
              </div>
              <div className="font-mono font-bold text-[#1B263B] text-base">{hr.oxidation}</div>
            </div>

            <div className="rounded-xl bg-indigo-50/80 border border-indigo-200 p-3 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="px-2 py-0.5 rounded-lg bg-indigo-600 text-white text-xs font-extrabold">Quá trình Khử (nhận e)</span>
                <span className="text-xs font-mono font-bold text-indigo-700">× {hr.redMultiplier}</span>
              </div>
              <div className="font-mono font-bold text-[#1B263B] text-base">{hr.reduction}</div>
            </div>
          </div>

          {eq.ratioNote && (
            <div
              data-testid="symbolic-ratio-note"
              className="rounded-xl bg-fuchsia-50 border border-fuchsia-200 px-3 py-2 text-xs sm:text-sm font-bold text-fuchsia-900"
            >
              📌 {eq.ratioNote}
            </div>
          )}

          {eq.environmentNote && (
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs sm:text-sm text-amber-950 leading-relaxed">
              <b>Vai trò chất &amp; Môi trường:</b> {eq.environmentNote}
            </div>
          )}

          {eq.twoMethodsGuide && (
            <div
              data-testid="symbolic-two-methods-guide"
              className="rounded-xl bg-white border border-indigo-200 p-3 space-y-2.5"
            >
              <div className="text-xs font-black text-[#1B263B]">
                Hướng dẫn 2 cách giải bài toán giảm nhiều nấc (tỉ lệ x : y):
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  data-testid="symbolic-method1-tab"
                  onClick={() => {
                    setMethodTab('method1');
                    playSound('click', soundEnabled);
                  }}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border cursor-pointer transition ${
                    methodTab === 'method1'
                      ? 'bg-[#1B263B] text-white border-[#1B263B]'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  Cách 1: Gộp quá trình khử (x : y)
                </button>
                <button
                  type="button"
                  data-testid="symbolic-method2-tab"
                  onClick={() => {
                    setMethodTab('method2');
                    playSound('click', soundEnabled);
                  }}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border cursor-pointer transition ${
                    methodTab === 'method2'
                      ? 'bg-[#E84A27] text-white border-[#E84A27]'
                      : 'bg-orange-50/60 text-[#1B263B] border-orange-200 hover:bg-orange-100/70'
                  }`}
                >
                  Cách 2: Tách 2 PT độc lập
                </button>
              </div>
              <div className="space-y-1.5 text-xs sm:text-sm text-slate-800 leading-relaxed">
                {(eq.twoMethodsGuide[methodTab] || []).map((line, i) => (
                  <div key={i} className="rounded-lg bg-slate-50 border border-slate-200 px-2.5 py-2">
                    <span className="font-bold text-[#1B263B]">Bước {i + 1}:</span> {line}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Ngân hàng thẻ biểu thức chọn nhanh */}
          <div className="rounded-xl bg-white border border-slate-200 p-3 space-y-2">
            <div className="text-xs font-bold text-slate-600">
              Chọn nhanh biểu thức để điền vào ô đang chọn (#{activeSlot + 1}) hoặc gõ trực tiếp:
            </div>
            <div className="flex flex-wrap gap-1.5" data-testid="symbolic-bank-chips">
              {uniqueBank.map((expr) => (
                <button
                  key={expr}
                  type="button"
                  onClick={() => handlePickChip(expr)}
                  className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-[#1B263B] hover:text-white text-[#1B263B] text-xs sm:text-sm font-mono font-bold border border-slate-200 cursor-pointer transition"
                >
                  {expr}
                </button>
              ))}
            </div>
          </div>
        </Card>
      </div>

      {/* CỘT PHẢI STICKY BÁM NGAY DƯỚI HEADER: PTHH CHỨA ẨN + ĐẾM NGUYÊN TỬ ĐẠI SỐ */}
      <div className="lg:col-span-7 lg:sticky lg:top-[116px] lg:max-h-[calc(100vh-128px)] lg:overflow-y-auto flex flex-col py-1 min-w-0">
        <div className="my-auto space-y-3">
        <Card padding="md" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm sm:text-base font-bold text-[#1B263B]">{eq.title}</span>
              <span className={`px-2.5 py-0.5 rounded-lg text-xs font-bold border ${catMeta.badgeCls}`}>
                {catMeta.shortLabel}
              </span>
              {levelMeta && (
                <span
                  data-testid="symbolic-difficulty-badge"
                  className={`px-2.5 py-0.5 rounded-lg text-xs font-bold border ${levelMeta.badgeCls}`}
                >
                  {levelMeta.label}
                </span>
              )}
            </div>
            <Chip tone="hint">
              {eq.symbolicSubType === 'multi_step' ? 'Nhiều nấc tỉ lệ x : y' : 'Biểu thức đại số'}
            </Chip>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 py-2" data-testid="symbolic-equation-row">
            {eq.reactants.map((r, i) => (
              <React.Fragment key={`sr_${i}`}>
                {i > 0 && <span className="text-xl font-bold text-slate-500">+</span>}
                {renderTermSlot(r, i)}
              </React.Fragment>
            ))}
            <span className="text-2xl font-bold font-mono text-[#1B263B]">→</span>
            {eq.products.map((p, i) => (
              <React.Fragment key={`sp_${i}`}>
                {i > 0 && <span className="text-xl font-bold text-slate-500">+</span>}
                {renderTermSlot(p, eq.reactants.length + i)}
              </React.Fragment>
            ))}
          </div>

          <div className="flex flex-wrap justify-center gap-2">
            <Button variant="primary" size="md" data-testid="symbolic-check-btn" onClick={handleCheck} leftIcon={<Check className="w-4 h-4" />}>
              Kiểm tra
            </Button>
            <Button
              variant="secondary"
              size="md"
              onClick={() => {
                setInputs(Array(totalTerms).fill(''));
                setStatus(null);
                setShowTeacherAns(false);
              }}
              leftIcon={<RotateCcw className="w-4 h-4" />}
            >
              Xóa nhập lại
            </Button>
            <Button variant={showHint ? 'navy' : 'amber'} size="md" onClick={() => setShowHint((h) => !h)} leftIcon={<HelpCircle className="w-4 h-4" />}>
              Gợi ý
            </Button>
            {hasNext && (
              <Button variant="primary" size="md" onClick={onNext} rightIcon={<ArrowRight className="w-4 h-4" />}>
                Câu tiếp
              </Button>
            )}
          </div>

          {status && (
            <div
              data-testid="symbolic-status"
              className={`rounded-2xl p-3.5 border text-sm font-semibold flex items-start gap-2.5 ${
                status.ok
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-red-50 border-red-200 text-red-800'
              }`}
            >
              {status.ok ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              )}
              <div className="space-y-1.5 flex-1">
                <div>{status.msg}</div>
                {eq.coreExplanation && (
                  <div className="text-xs sm:text-sm font-normal bg-white/80 border border-slate-200 rounded-xl px-3 py-2 text-slate-800">
                    <b>Giải thích bản chất:</b> {eq.coreExplanation}
                  </div>
                )}
              </div>
            </div>
          )}

          {showHint && (
            <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3.5 text-sm text-amber-950 space-y-2">
              <div className="font-bold text-amber-900">Gợi ý từng bước:</div>
              {renderHintSteps(eq.stepByStepHint)}
            </div>
          )}
        </Card>

        {/* Bảng đếm nguyên tử hai vế theo biểu thức đại số */}
        <Card padding="md" data-testid="symbolic-atom-counter">
          <div className="text-xs sm:text-sm font-bold text-slate-700 mb-2.5 flex items-center gap-2">
            <Scale className="w-4 h-4 text-[#1B263B]" />
            <span>Kiểm tra bảo toàn nguyên tố theo biểu thức đại số</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {(eq.symbolicAtomChecks || []).map((row) => (
              <div
                key={row.el}
                className={`rounded-xl p-2.5 border text-xs sm:text-sm font-mono ${
                  status?.ok || showTeacherAns
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                    : 'bg-slate-50 border-slate-200 text-slate-700'
                }`}
              >
                <div className="flex items-center justify-between font-bold text-[#1B263B]">
                  <span>Nguyên tố {row.el}</span>
                  {(status?.ok || showTeacherAns) && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                </div>
                <div className="mt-1 text-xs">
                  <b>Trái:</b> {row.left} &nbsp;=&nbsp; <b>Phải:</b> {row.right}
                </div>
              </div>
            ))}
          </div>
        </Card>
        </div>
      </div>
    </div>
  );
}
