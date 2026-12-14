import React, { useMemo, useState } from 'react';
import {
  Check,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Eye,
  AlertTriangle,
} from '../Icons';
import { Card, Button, Chip } from '../shared/UiKit';
import { SIGMA_PI_COUNTER_MOLECULES } from '../../data/hk1BasicCh3Data';
import { playSound } from '../../utils/helpers';
import MiniStructureBuilder, {
  MINI_BUILDER_VIEWBOX,
  MINI_BUILDER_ATOM_R,
  clonePresetGraph,
  computeSigmaPiFromGraph,
} from './MiniStructureBuilder';

/**
 * Rút ngắn 2 đầu đoạn thẳng nối tâm (x1, y1) -> (x2, y2) đúng bằng bán kính vòng tròn nguyên tử,
 * đảm bảo nét liên kết KHÔNG chạy xuyên vào sau ký hiệu chữ nguyên tố.
 */
function trimSegment(x1, y1, x2, y2, r1, r2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const dist = Math.hypot(dx, dy) || 1;
  const ux = dx / dist;
  const uy = dy / dist;
  return {
    sx1: x1 + ux * r1,
    sy1: y1 + uy * r1,
    sx2: x2 - ux * r2,
    sy2: y2 - uy * r2,
    ux,
    uy,
    nx: -uy,
    ny: ux,
  };
}

/**
 * Bung danh sách các nét gạch đơn lẻ có thể click trực tiếp trên từng liên kết (1 nét = 1σ hoặc 1π)
 */
function expandClickableStrokes(mol) {
  const atomMap = new Map(mol.atoms.map((a) => [a.id, a]));
  const strokes = [];
  const r = mol.atomR || 18;

  for (const bond of mol.bonds) {
    const a1 = atomMap.get(bond.from);
    const a2 = atomMap.get(bond.to);
    if (!a1 || !a2) continue;

    const { sx1, sy1, sx2, sy2, ux, uy, nx, ny } = trimSegment(a1.x, a1.y, a2.x, a2.y, r + 1, r + 1);

    if (bond.order === 1) {
      strokes.push({
        id: `${bond.id}_s`,
        bondId: bond.id,
        kind: 'sigma',
        dative: Boolean(bond.dative),
        x1: sx1,
        y1: sy1,
        x2: sx2,
        y2: sy2,
        ux,
        uy,
      });
    } else if (bond.order === 2) {
      const off = 5;
      strokes.push({
        id: `${bond.id}_s`,
        bondId: bond.id,
        kind: 'sigma',
        dative: false,
        x1: sx1 + nx * off,
        y1: sy1 + ny * off,
        x2: sx2 + nx * off,
        y2: sy2 + ny * off,
        ux,
        uy,
      });
      strokes.push({
        id: `${bond.id}_p1`,
        bondId: bond.id,
        kind: 'pi',
        dative: false,
        x1: sx1 - nx * off,
        y1: sy1 - ny * off,
        x2: sx2 - nx * off,
        y2: sy2 - ny * off,
        ux,
        uy,
      });
    } else if (bond.order === 3) {
      const off = 7.5;
      strokes.push({
        id: `${bond.id}_s`,
        bondId: bond.id,
        kind: 'sigma',
        dative: false,
        x1: sx1,
        y1: sy1,
        x2: sx2,
        y2: sy2,
        ux,
        uy,
      });
      strokes.push({
        id: `${bond.id}_p1`,
        bondId: bond.id,
        kind: 'pi',
        dative: false,
        x1: sx1 + nx * off,
        y1: sy1 + ny * off,
        x2: sx2 + nx * off,
        y2: sy2 + ny * off,
        ux,
        uy,
      });
      strokes.push({
        id: `${bond.id}_p2`,
        bondId: bond.id,
        kind: 'pi',
        dative: false,
        x1: sx1 - nx * off,
        y1: sy1 - ny * off,
        x2: sx2 - nx * off,
        y2: sy2 - ny * off,
        ux,
        uy,
      });
    }
  }
  return strokes;
}

/**
 * Mục 8 (Cơ bản HK1) — Tab 2: Click trực tiếp đếm σ, π & cặp electron tự do (8 chất HK1)
 */
export default function SigmaPiCounterPanel({
  soundEnabled = true,
  teacherMode = false,
  onAwardPoints,
}) {
  const [selectedMolId, setSelectedMolId] = useState(SIGMA_PI_COUNTER_MOLECULES[0].id);
  const [selectedStrokes, setSelectedStrokes] = useState(() => new Set());
  const [selectedLps, setSelectedLps] = useState(() => new Set());
  const [checkResult, setCheckResult] = useState(null);
  const [inputMode, setInputMode] = useState('click'); // 'click' | 'input'
  const [typedValues, setTypedValues] = useState({ sigma: '', pi: '', sharedPairs: '', lonePairs: '' });
  const [fieldStatus, setFieldStatus] = useState({ sigma: null, pi: null, sharedPairs: null, lonePairs: null });

  // Nút thứ 9: Tự tạo bài (Modify) 2 bước (GV thiết lập đề + vẽ CTCT <-> HS làm bài trên hình CTCT)
  const [isCustomMode, setIsCustomMode] = useState(false);
  const [customPhase, setCustomPhase] = useState('setup'); // 'setup' | 'student'
  const [customTitle, setCustomTitle] = useState('Propene (C₃H₆)');
  const [customHint, setCustomHint] = useState('CH₂=CH–CH₃');
  const [customGraph, setCustomGraph] = useState(() => clonePresetGraph('propene'));
  const [customAns, setCustomAns] = useState({ sigma: '8', pi: '1', sharedPairs: '9', lonePairs: '0' });
  const [customSharedTouched, setCustomSharedTouched] = useState(false);
  const [customSetupErr, setCustomSetupErr] = useState('');
  const [customStuInputs, setCustomStuInputs] = useState({ sigma: '', pi: '', sharedPairs: '', lonePairs: '' });
  const [customStuStatus, setCustomStuStatus] = useState({ sigma: null, pi: null, sharedPairs: null, lonePairs: null });
  const [customStuStrokes, setCustomStuStrokes] = useState(() => new Set());
  const [customStuLps, setCustomStuLps] = useState(() => new Set());
  const [customFeedback, setCustomFeedback] = useState(null);

  const customStrokes = useMemo(
    () =>
      expandClickableStrokes({
        atoms: customGraph.atoms || [],
        bonds: customGraph.bonds || [],
        atomR: MINI_BUILDER_ATOM_R,
      }),
    [customGraph],
  );

  const customAtomMap = useMemo(
    () => new Map((customGraph.atoms || []).map((a) => [a.id, a])),
    [customGraph.atoms],
  );

  const customClickCounts = useMemo(() => {
    let sigma = 0;
    let pi = 0;
    customStrokes.forEach((st) => {
      if (customStuStrokes.has(st.id)) {
        if (st.kind === 'sigma') sigma += 1;
        else pi += 1;
      }
    });
    const lonePairs = (customGraph.lonePairs || []).filter((lp) => customStuLps.has(lp.id)).length;
    return { sigma, pi, sharedPairs: sigma + pi, lonePairs };
  }, [customStrokes, customStuStrokes, customGraph.lonePairs, customStuLps]);

  const handleCustomGraphChange = (nextGraph, meta = {}) => {
    setCustomGraph(nextGraph);
    setCustomSetupErr('');
    if (meta.action === 'move_atom' || meta.action === 'fit_view') {
      return;
    }
    if (meta.presetTitle) {
      setCustomTitle(meta.presetTitle);
      setCustomHint(meta.presetHint || '');
    }
    const autoCounts = computeSigmaPiFromGraph(nextGraph);
    setCustomAns({
      sigma: String(autoCounts.sigma),
      pi: String(autoCounts.pi),
      sharedPairs: String(autoCounts.sharedPairs),
      lonePairs: String(autoCounts.lonePairs),
    });
    setCustomSharedTouched(false);
  };

  const mol = useMemo(
    () => SIGMA_PI_COUNTER_MOLECULES.find((m) => m.id === selectedMolId) || SIGMA_PI_COUNTER_MOLECULES[0],
    [selectedMolId],
  );

  const strokes = useMemo(() => expandClickableStrokes(mol), [mol]);

  const counts = useMemo(() => {
    let sigma = 0;
    let pi = 0;
    strokes.forEach((st) => {
      if (selectedStrokes.has(st.id)) {
        if (st.kind === 'sigma') sigma += 1;
        else pi += 1;
      }
    });
    const lonePairs = mol.lonePairs.filter((lp) => selectedLps.has(lp.id)).length;
    return {
      sigma,
      pi,
      sharedPairs: sigma + pi,
      lonePairs,
    };
  }, [strokes, selectedStrokes, mol.lonePairs, selectedLps]);

  const handleSelectMol = (id) => {
    setIsCustomMode(false);
    setSelectedMolId(id);
    setSelectedStrokes(new Set());
    setSelectedLps(new Set());
    setTypedValues({ sigma: '', pi: '', sharedPairs: '', lonePairs: '' });
    setFieldStatus({ sigma: null, pi: null, sharedPairs: null, lonePairs: null });
    setCheckResult(null);
    playSound('click', soundEnabled);
  };

  const handleOpenCustomMode = () => {
    setIsCustomMode(true);
    setCustomPhase('setup');
    setCustomSetupErr('');
    setCustomFeedback(null);
    playSound('click', soundEnabled);
  };

  const handleCustomAnsChange = (field, rawVal) => {
    setCustomSetupErr('');
    setCustomAns((prev) => {
      const next = { ...prev, [field]: rawVal };
      if ((field === 'sigma' || field === 'pi') && !customSharedTouched) {
        const s = Number(field === 'sigma' ? rawVal : prev.sigma);
        const p = Number(field === 'pi' ? rawVal : prev.pi);
        if (Number.isFinite(s) && Number.isFinite(p) && s >= 0 && p >= 0) {
          next.sharedPairs = String(s + p);
        }
      }
      return next;
    });
    if (field === 'sharedPairs') {
      setCustomSharedTouched(true);
    }
  };

  const handleStartCustomStudent = () => {
    if (!customTitle.trim()) {
      setCustomSetupErr('Vui lòng nhập Tên chất / Công thức trước khi chuyển sang chế độ Học sinh làm bài!');
      playSound('wrong', soundEnabled);
      return;
    }
    const keys = ['sigma', 'pi', 'sharedPairs', 'lonePairs'];
    for (const k of keys) {
      const raw = String(customAns[k] ?? '').trim();
      if (raw === '' || Number.isNaN(Number(raw)) || Number(raw) < 0) {
        setCustomSetupErr('Vui lòng điền đủ 4 ô đáp án chuẩn (số nguyên không âm) cho σ, π, cặp e dùng chung và cặp e riêng!');
        playSound('wrong', soundEnabled);
        return;
      }
    }
    setCustomSetupErr('');
    setCustomStuInputs({ sigma: '', pi: '', sharedPairs: '', lonePairs: '' });
    setCustomStuStatus({ sigma: null, pi: null, sharedPairs: null, lonePairs: null });
    setCustomStuStrokes(new Set());
    setCustomStuLps(new Set());
    setCustomFeedback(null);
    setCustomPhase('student');
    playSound('snap', soundEnabled);
  };

  const handleCheckCustomStudent = () => {
    const fields = [
      { key: 'sigma', label: 'Số liên kết σ' },
      { key: 'pi', label: 'Số liên kết π' },
      { key: 'sharedPairs', label: 'Cặp e dùng chung' },
      { key: 'lonePairs', label: 'Cặp e riêng' },
    ];
    const hasAnyTyped = fields.some((f) => String(customStuInputs[f.key] ?? '').trim() !== '');
    const hasAnyClicked = customStuStrokes.size > 0 || customStuLps.size > 0;
    const parsed = {};

    if (!hasAnyTyped && hasAnyClicked) {
      parsed.sigma = customClickCounts.sigma;
      parsed.pi = customClickCounts.pi;
      parsed.sharedPairs = customClickCounts.sharedPairs;
      parsed.lonePairs = customClickCounts.lonePairs;
    } else {
      for (const f of fields) {
        const raw = String(customStuInputs[f.key] ?? '').trim();
        if (raw === '' || Number.isNaN(Number(raw)) || Number(raw) < 0) {
          playSound('wrong', soundEnabled);
          setCustomFeedback({
            ok: false,
            incomplete: true,
            msg: 'Hãy click trực tiếp từng nét trên hình HOẶC nhập đủ cả 4 ô (σ, π, cặp e dùng chung, cặp e riêng) trước khi bấm Kiểm tra!',
          });
          return;
        }
        parsed[f.key] = Number(raw);
      }
    }

    const nextStatus = {};
    const diffs = [];
    for (const f of fields) {
      const expected = Number(customAns[f.key]);
      const got = parsed[f.key];
      if (got === expected) {
        nextStatus[f.key] = 'ok';
      } else {
        nextStatus[f.key] = 'err';
        const delta = got - expected;
        diffs.push(
          delta > 0
            ? `${f.label}: đang thừa ${delta} (bạn nhập ${got})`
            : `${f.label}: đang thiếu ${-delta} (bạn nhập ${got})`,
        );
      }
    }
    setCustomStuStatus(nextStatus);

    if (diffs.length === 0) {
      playSound('correct', soundEnabled);
      setCustomFeedback({
        ok: true,
        msg: `Chính xác tuyệt đối! ${customTitle.trim()} có ${parsed.sigma}σ, ${parsed.pi}π, ${parsed.sharedPairs} cặp e dùng chung và ${parsed.lonePairs} cặp e riêng.`,
      });
      onAwardPoints?.(`hk1_sp_custom_${customTitle.trim().toLowerCase()}`, 15, {
        id: `hk1_sp_custom_${customTitle.trim().toLowerCase()}`,
        topic: 'Tự tạo bài đếm σ, π (Modify)',
        title: customTitle.trim(),
      });
    } else {
      playSound('wrong', soundEnabled);
      setCustomFeedback({
        ok: false,
        msg: `Chưa chính xác — ${diffs.join(' · ')}. Hãy đếm kỹ lại và sửa các ô viền đỏ nhé!`,
      });
    }
  };

  const diagnoseTypedTrap = (item, vals) => {
    const traps = [];
    if (item.id === 'sp_ch3cooh' && vals.sigma === 6 && vals.pi === 2) {
      traps.push('Bẫy kinh điển: nối đôi C=O gồm 1σ + 1π chứ không phải 2π → CH₃COOH có 7σ, 1π.');
    }
    if (item.id === 'sp_but2ene' && vals.sigma === 10) {
      traps.push('Bạn quên đếm 1 liên kết σ nằm trong nối đôi C=C (chuẩn: 11σ, 1π).');
    } else if (item.id === 'sp_but2ene' && vals.sigma === 12) {
      traps.push('Bạn đã gộp luôn liên kết π của C=C vào σ (chuẩn: 11σ, 1π).');
    }
    if (item.id === 'sp_butane' && vals.sigma === 10) {
      traps.push('Bạn mới đếm 10 liên kết C–H mà bỏ sót 3 liên kết đơn C–C ở mạch chính (10 + 3 = 13σ).');
    }
    if (item.id === 'sp_n2' && vals.lonePairs === 4) {
      traps.push('Bẫy N₂: mỗi nguyên tử N góp 3e tạo N≡N nên mỗi N chỉ còn ĐÚNG 1 cặp e riêng (tổng cả phân tử là 2 cặp, không phải 4).');
    }
    if (item.id === 'sp_h2o' && vals.pi === 2) {
      traps.push('Bẫy H₂O: 2 cặp chấm trên O là 2 cặp e riêng, không phải liên kết π (H₂O chỉ có 2σ, 0π).');
    }
    if (vals.sharedPairs !== vals.sigma + vals.pi) {
      traps.push('Lưu ý: Số cặp e dùng chung luôn bằng tổng số liên kết (σ + π).');
    }
    return traps;
  };

  const toggleStroke = (strokeId) => {
    setSelectedStrokes((prev) => {
      const next = new Set(prev);
      if (next.has(strokeId)) next.delete(strokeId);
      else next.add(strokeId);
      return next;
    });
    setCheckResult(null);
    playSound('click', soundEnabled);
  };

  const toggleLonePair = (lpId) => {
    setSelectedLps((prev) => {
      const next = new Set(prev);
      if (next.has(lpId)) next.delete(lpId);
      else next.add(lpId);
      return next;
    });
    setCheckResult(null);
    playSound('click', soundEnabled);
  };

  const handleCheck = () => {
    if (inputMode === 'input') {
      const keys = ['sigma', 'pi', 'sharedPairs', 'lonePairs'];
      const parsed = {};
      for (const k of keys) {
        const raw = String(typedValues[k] ?? '').trim();
        if (raw === '' || Number.isNaN(Number(raw)) || Number(raw) < 0) {
          playSound('wrong', soundEnabled);
          setCheckResult({
            ok: false,
            incomplete: true,
            msg: 'Hãy nhập đủ cả 4 ô số nguyên không âm (σ, π, cặp e dùng chung, cặp e riêng) trước khi kiểm tra!',
          });
          return;
        }
        parsed[k] = Number(raw);
      }

      const t = mol.target;
      const nextStatus = {
        sigma: parsed.sigma === t.sigma ? 'ok' : 'err',
        pi: parsed.pi === t.pi ? 'ok' : 'err',
        sharedPairs: parsed.sharedPairs === t.sharedPairs ? 'ok' : 'err',
        lonePairs: parsed.lonePairs === t.lonePairs ? 'ok' : 'err',
      };
      setFieldStatus(nextStatus);

      const allOk = Object.values(nextStatus).every((s) => s === 'ok');
      if (allOk) {
        playSound('correct', soundEnabled);
        setCheckResult({
          ok: true,
          msg: `Chính xác! ${mol.formula} có ${t.sigma}σ, ${t.pi}π, ${t.sharedPairs} cặp e dùng chung và ${t.lonePairs} cặp e riêng.`,
        });
        onAwardPoints?.(`hk1_sp_${mol.id}`, 15, {
          id: `hk1_sp_${mol.id}`,
          topic: 'Đếm σ, π & cặp electron (Cơ bản HK1)',
          title: `${mol.formula}: ${t.sigma}σ, ${t.pi}π`,
        });
      } else {
        playSound('wrong', soundEnabled);
        const traps = diagnoseTypedTrap(mol, parsed);
        const wrongLabels = [];
        if (nextStatus.sigma === 'err') wrongLabels.push('số σ');
        if (nextStatus.pi === 'err') wrongLabels.push('số π');
        if (nextStatus.sharedPairs === 'err') wrongLabels.push('cặp e dùng chung');
        if (nextStatus.lonePairs === 'err') wrongLabels.push('cặp e riêng');
        setCheckResult({
          ok: false,
          msg: `Chưa chính xác ở: ${wrongLabels.join(', ')}. ${traps.length ? traps.join(' ') : mol.trapWarning}`,
        });
      }
      return;
    }

    if (counts.sigma === 0 && counts.pi === 0 && counts.lonePairs === 0) {
      playSound('wrong', soundEnabled);
      setCheckResult({
        ok: false,
        incomplete: true,
        msg: 'Hãy bấm trực tiếp lên từng nét gạch liên kết (và các cặp chấm e riêng nếu có) trên hình trước khi kiểm tra!',
      });
      return;
    }

    const t = mol.target;
    const bondOk = counts.sigma === t.sigma && counts.pi === t.pi;
    const lpOk = t.lonePairs === 0 ? true : counts.lonePairs === t.lonePairs;

    if (bondOk && lpOk) {
      playSound('correct', soundEnabled);
      setCheckResult({
        ok: true,
        msg: `Chính xác! ${mol.formula} có ${t.sigma}σ, ${t.pi}π (${t.sharedPairs} cặp e chung) và ${t.lonePairs} cặp e riêng.`,
      });
      onAwardPoints?.(`hk1_sp_${mol.id}`, 15, {
        id: `hk1_sp_${mol.id}`,
        topic: 'Đếm σ, π & cặp electron (Cơ bản HK1)',
        title: `${mol.formula}: ${t.sigma}σ, ${t.pi}π`,
      });
    } else {
      playSound('wrong', soundEnabled);
      const hints = [];
      if (counts.sigma !== t.sigma) hints.push(`bạn đã chọn ${counts.sigma}σ (chuẩn: ${t.sigma}σ)`);
      if (counts.pi !== t.pi) hints.push(`đã chọn ${counts.pi}π (chuẩn: ${t.pi}π)`);
      if (t.lonePairs > 0 && counts.lonePairs !== t.lonePairs) {
        hints.push(`đã chọn ${counts.lonePairs} cặp e riêng (chuẩn: ${t.lonePairs})`);
      }
      setCheckResult({
        ok: false,
        msg: `Chưa đủ hoặc thừa nét: ${hints.join(', ')}. ${mol.trapWarning}`,
      });
    }
  };

  const handleTeacherSolve = () => {
    if (!teacherMode) return;
    setSelectedStrokes(new Set(strokes.map((s) => s.id)));
    setSelectedLps(new Set(mol.lonePairs.map((lp) => lp.id)));
    const t = mol.target;
    setTypedValues({
      sigma: String(t.sigma),
      pi: String(t.pi),
      sharedPairs: String(t.sharedPairs),
      lonePairs: String(t.lonePairs),
    });
    setFieldStatus({ sigma: 'ok', pi: 'ok', sharedPairs: 'ok', lonePairs: 'ok' });
    setCheckResult({
      ok: true,
      msg: `Đáp án mẫu (GV): ${t.sigma}σ, ${t.pi}π, ${t.sharedPairs} cặp e chung, ${t.lonePairs} cặp e riêng. ${t.covalencySummary}`,
    });
    playSound('snap', soundEnabled);
  };

  const handleClear = () => {
    setSelectedStrokes(new Set());
    setSelectedLps(new Set());
    setTypedValues({ sigma: '', pi: '', sharedPairs: '', lonePairs: '' });
    setFieldStatus({ sigma: null, pi: null, sharedPairs: null, lonePairs: null });
    setCheckResult(null);
    playSound('click', soundEnabled);
  };

  const atomMap = useMemo(() => new Map(mol.atoms.map((a) => [a.id, a])), [mol.atoms]);

  return (
    <div className="space-y-4 box-border" data-testid="sigma-pi-counter-panel">
      <Card padding="md" className="space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <Chip tone="hint">Cơ bản HK1</Chip>
            <h3 className="text-sm sm:text-base font-bold text-[#1B263B]">
              Click trực tiếp lên từng liên kết &amp; cặp electron để đếm σ, π, cộng hóa trị
            </h3>
          </div>
          <span className="text-xs font-semibold text-slate-600">8 phân tử sát đề thi HK1</span>
        </div>

        {/* Thanh chọn 8 chất + Nút thứ 9: Tự tạo bài (Modify) */}
        <div className="flex flex-wrap gap-1.5">
          {SIGMA_PI_COUNTER_MOLECULES.map((item) => {
            const active = !isCustomMode && item.id === mol.id;
            return (
              <button
                key={item.id}
                type="button"
                data-testid={`sp-mol-btn-${item.id}`}
                onClick={() => handleSelectMol(item.id)}
                className={`px-3 py-1.5 rounded-xl border text-xs sm:text-sm font-bold font-mono cursor-pointer transition ${
                  active
                    ? 'bg-[#E84A27] text-white border-[#E84A27] shadow-xs'
                    : 'bg-white text-[#1B263B] border-slate-200 hover:border-[#E84A27]'
                }`}
              >
                {item.formula}
              </button>
            );
          })}
          <button
            type="button"
            data-testid="sp-custom-mode-btn"
            onClick={handleOpenCustomMode}
            className={`px-3 py-1.5 rounded-xl border-2 text-xs sm:text-sm font-bold cursor-pointer transition ${
              isCustomMode
                ? 'bg-[#1B263B] text-white border-[#1B263B] shadow-xs'
                : 'bg-orange-50 text-[#E84A27] border-[#E84A27] hover:bg-orange-100'
            }`}
          >
            ➕ Tự tạo bài (Modify)
          </button>
        </div>

        {isCustomMode ? (
          customPhase === 'setup' ? (
            <div
              data-testid="sp-custom-setup-box"
              className="rounded-2xl border border-slate-200 bg-[#F4F6F9] p-4 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Chip tone="navy">Bước 1 · Giáo viên thiết lập đề</Chip>
                  <span className="text-xs sm:text-sm font-bold text-[#1B263B]">
                    Tự tạo bài đếm σ, π &amp; cặp electron
                  </span>
                </div>
                <span className="text-xs text-slate-600 font-semibold">
                  Chuyển sang Học sinh sẽ ẩn toàn bộ 4 số đáp án
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <label className="space-y-1 block">
                  <span className="text-xs font-bold text-[#1B263B]">Tên chất / Công thức *</span>
                  <input
                    type="text"
                    data-testid="sp-custom-title-input"
                    value={customTitle}
                    onChange={(e) => {
                      setCustomTitle(e.target.value);
                      setCustomSetupErr('');
                    }}
                    placeholder="Ví dụ: Propene (CH₂=CH–CH₃) hoặc Formic acid (HCOOH)"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-[#1B263B] focus:outline-none focus:border-[#E84A27]"
                  />
                </label>
                <label className="space-y-1 block">
                  <span className="text-xs font-bold text-[#1B263B]">Gợi ý CTCT / Mô tả cấu tạo (tùy chọn)</span>
                  <input
                    type="text"
                    data-testid="sp-custom-hint-input"
                    value={customHint}
                    onChange={(e) => setCustomHint(e.target.value)}
                    placeholder="Ví dụ: H–C(=O)–O–H"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-mono font-semibold text-[#1B263B] focus:outline-none focus:border-[#E84A27]"
                  />
                </label>
              </div>

              {/* Bảng vẽ CTCT 2 cột giống Tab 1 (tự vẽ từ công thức, nạp mẫu nhanh hoặc kéo thả 60fps) */}
              <MiniStructureBuilder
                graph={customGraph}
                onChange={handleCustomGraphChange}
                enableLonePairs
                soundEnabled={soundEnabled}
                externalFormulaText={customHint || customTitle}
              />

              <div className="space-y-1.5">
                <div className="text-xs font-bold text-[#1B263B]">
                  4 đáp án chuẩn (tự tính từ hình CTCT bên trên — vẫn có thể sửa tay; sẽ ẩn khi Học sinh làm bài):
                </div>
                <div
                  className="grid gap-2.5 min-w-0 box-border"
                  style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))' }}
                >
                  {[
                    { key: 'sigma', label: 'Số liên kết σ', testId: 'sp-custom-ans-sigma' },
                    { key: 'pi', label: 'Số liên kết π', testId: 'sp-custom-ans-pi' },
                    { key: 'sharedPairs', label: 'Cặp e dùng chung (= σ + π)', testId: 'sp-custom-ans-shared' },
                    { key: 'lonePairs', label: 'Số cặp e riêng', testId: 'sp-custom-ans-lp' },
                  ].map((f) => (
                    <label
                      key={f.key}
                      className="rounded-xl border border-slate-200 bg-white p-2.5 flex flex-col gap-1 min-w-0"
                    >
                      <span className="text-xs font-semibold text-slate-700">{f.label}</span>
                      <input
                        type="number"
                        min="0"
                        step="1"
                        data-testid={f.testId}
                        value={customAns[f.key]}
                        onChange={(e) => handleCustomAnsChange(f.key, e.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-sm font-bold font-mono text-[#1B263B] tabular-nums focus:bg-white focus:outline-none focus:border-[#E84A27]"
                      />
                    </label>
                  ))}
                </div>
              </div>

              {customSetupErr && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-800">
                  {customSetupErr}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <Button
                  variant="primary"
                  size="md"
                  data-testid="sp-custom-start-student-btn"
                  onClick={handleStartCustomStudent}
                >
                  ▶ Chuyển sang chế độ Học sinh làm bài
                </Button>
              </div>
            </div>
          ) : (
            <div
              data-testid="sp-custom-student-box"
              className="rounded-2xl border border-slate-200 bg-white p-4 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200">
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Chip tone="hint">Học sinh làm bài</Chip>
                    <h4 className="text-base sm:text-lg font-bold text-[#1B263B]">{customTitle.trim()}</h4>
                  </div>
                  {customHint.trim() && (
                    <div className="inline-flex items-center gap-1.5 rounded-xl bg-[#F4F6F9] border border-slate-200 px-3 py-1.5 text-xs sm:text-sm font-mono font-bold text-[#1B263B]">
                      <span className="text-slate-600 font-sans font-semibold">CTCT / Mô tả:</span>
                      <span>{customHint.trim()}</span>
                    </div>
                  )}
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  data-testid="sp-custom-edit-btn"
                  onClick={() => {
                    setCustomPhase('setup');
                    setCustomFeedback(null);
                    playSound('click', soundEnabled);
                  }}
                >
                  ✏️ Sửa lại đề
                </Button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start min-w-0">
                {/* Cột Trái: Hình CTCT SVG học sinh click trực tiếp từng nét σ/π & cặp (••) */}
                {customGraph.atoms.length > 0 && (
                  <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-slate-50 p-3 space-y-2 min-w-0 box-border">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                      <span className="font-bold text-[#1B263B]">Hình CTCT tương tác</span>
                      <span>Click trực tiếp từng nét (σ / π) &amp; cặp (••) để tô màu đếm</span>
                    </div>

                    <svg
                      viewBox={customGraph.viewBox || MINI_BUILDER_VIEWBOX}
                      data-testid="sp-custom-student-svg"
                      className="w-full max-h-[265px] bg-white rounded-xl border border-slate-200 select-none"
                      role="img"
                      aria-label={`Công thức cấu tạo tự tạo ${customTitle}`}
                    >
                      {customStrokes.map((st) => {
                        const isSel = customStuStrokes.has(st.id);
                        const strokeColor = isSel
                          ? st.kind === 'sigma'
                            ? '#059669'
                            : '#E84A27'
                          : '#334155';
                        const midX = (st.x1 + st.x2) / 2;
                        const midY = (st.y1 + st.y2) / 2;
                        return (
                          <g
                            key={st.id}
                            data-testid={`sp-custom-stroke-${st.id}`}
                            onClick={() => {
                              setCustomStuStrokes((prev) => {
                                const next = new Set(prev);
                                if (next.has(st.id)) next.delete(st.id);
                                else next.add(st.id);
                                return next;
                              });
                              setCustomFeedback(null);
                              playSound('click', soundEnabled);
                            }}
                            className="cursor-pointer"
                          >
                            <line x1={st.x1} y1={st.y1} x2={st.x2} y2={st.y2} stroke="transparent" strokeWidth="16" strokeLinecap="round" />
                            <line
                              x1={st.x1}
                              y1={st.y1}
                              x2={st.x2}
                              y2={st.y2}
                              stroke={strokeColor}
                              strokeWidth={isSel ? '4.5' : '2.6'}
                              strokeLinecap="round"
                            />
                            {isSel && (
                              <g pointerEvents="none">
                                <circle
                                  cx={midX}
                                  cy={midY}
                                  r="8.5"
                                  fill={st.kind === 'sigma' ? '#ECFDF5' : '#FFF7ED'}
                                  stroke={strokeColor}
                                  strokeWidth="1.2"
                                />
                                <text
                                  x={midX}
                                  y={midY + 3.5}
                                  textAnchor="middle"
                                  fontSize="10.5"
                                  fontWeight="700"
                                  fill={strokeColor}
                                >
                                  {st.kind === 'sigma' ? 'σ' : 'π'}
                                </text>
                              </g>
                            )}
                          </g>
                        );
                      })}

                      {(customGraph.lonePairs || []).map((lp) => {
                        const atom = customAtomMap.get(lp.atomId);
                        if (!atom) return null;
                        const r = MINI_BUILDER_ATOM_R + 9;
                        const rad = (lp.angleDeg * Math.PI) / 180;
                        const cx = atom.x + Math.cos(rad) * r;
                        const cy = atom.y + Math.sin(rad) * r;
                        const tx = -Math.sin(rad) * 3.8;
                        const ty = Math.cos(rad) * 3.8;
                        const isSel = customStuLps.has(lp.id);
                        const dotColor = isSel ? '#2563EB' : '#64748B';
                        return (
                          <g
                            key={lp.id}
                            data-testid={`sp-custom-lp-${lp.id}`}
                            onClick={() => {
                              setCustomStuLps((prev) => {
                                const next = new Set(prev);
                                if (next.has(lp.id)) next.delete(lp.id);
                                else next.add(lp.id);
                                return next;
                              });
                              setCustomFeedback(null);
                              playSound('click', soundEnabled);
                            }}
                            className="cursor-pointer"
                          >
                            <circle
                              cx={cx}
                              cy={cy}
                              r="12"
                              fill={isSel ? '#DBEAFE' : 'transparent'}
                              stroke={isSel ? '#2563EB' : 'transparent'}
                              strokeWidth="1.5"
                            />
                            <circle cx={cx - tx} cy={cy - ty} r="2.7" fill={dotColor} />
                            <circle cx={cx + tx} cy={cy + ty} r="2.7" fill={dotColor} />
                          </g>
                        );
                      })}

                      {(customGraph.atoms || []).map((atom) => {
                        const fill =
                          atom.el === 'C'
                            ? '#F1F5F9'
                            : atom.el === 'O'
                            ? '#FEE2E2'
                            : atom.el === 'N'
                            ? '#DBEAFE'
                            : '#FFFFFF';
                        const stroke =
                          atom.el === 'O' ? '#DC2626' : atom.el === 'N' ? '#1D4ED8' : '#1B263B';
                        return (
                          <g key={atom.id} pointerEvents="none">
                            <circle cx={atom.x} cy={atom.y} r={MINI_BUILDER_ATOM_R} fill={fill} stroke={stroke} strokeWidth="2" />
                            <text
                              x={atom.x}
                              y={atom.y + 5}
                              textAnchor="middle"
                              fontSize="13.5"
                              fontWeight="700"
                              fill="#1B263B"
                            >
                              {atom.el}
                            </text>
                          </g>
                        );
                      })}
                    </svg>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 px-1">
                      <span className="font-mono font-bold text-[#1B263B]" data-testid="sp-custom-click-tally">
                        Đã đánh dấu: {customClickCounts.sigma}σ · {customClickCounts.pi}π · {customClickCounts.lonePairs} (••)
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setCustomStuInputs({
                            sigma: String(customClickCounts.sigma),
                            pi: String(customClickCounts.pi),
                            sharedPairs: String(customClickCounts.sharedPairs),
                            lonePairs: String(customClickCounts.lonePairs),
                          });
                          setCustomStuStatus({ sigma: null, pi: null, sharedPairs: null, lonePairs: null });
                          setCustomFeedback(null);
                          playSound('click', soundEnabled);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 hover:border-[#E84A27] text-xs font-bold text-[#1B263B] cursor-pointer transition"
                      >
                        Điền số vừa click vào 4 ô →
                      </button>
                    </div>
                  </div>
                )}

                {/* Cột Phải: 4 ô nhập kết quả & nút Kiểm tra */}
                <div className={`${customGraph.atoms.length > 0 ? 'lg:col-span-5' : 'lg:col-span-12'} space-y-3 min-w-0 box-border`}>
                  <div
                    className="grid gap-2.5 min-w-0 box-border"
                    style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(125px, 1fr))' }}
                  >
                    {[
                      { key: 'sigma', label: 'Số liên kết σ', testId: 'sp-custom-stu-sigma' },
                      { key: 'pi', label: 'Số liên kết π', testId: 'sp-custom-stu-pi' },
                      { key: 'sharedPairs', label: 'Cặp e dùng chung', testId: 'sp-custom-stu-shared' },
                      { key: 'lonePairs', label: 'Cặp e riêng', testId: 'sp-custom-stu-lp' },
                    ].map((f) => {
                      const st = customStuStatus[f.key];
                      const cls =
                        st === 'ok'
                          ? 'border-emerald-500 bg-emerald-50'
                          : st === 'err'
                          ? 'border-red-500 bg-red-50'
                          : 'border-slate-200 bg-[#F4F6F9]';
                      return (
                        <label
                          key={f.key}
                          className={`rounded-xl border-2 p-2.5 flex flex-col gap-1 min-w-0 transition ${cls}`}
                        >
                          <span className="text-xs font-bold text-[#1B263B]">{f.label}</span>
                          <input
                            type="number"
                            min="0"
                            step="1"
                            data-testid={f.testId}
                            value={customStuInputs[f.key]}
                            onChange={(e) => {
                              setCustomStuInputs((p) => ({ ...p, [f.key]: e.target.value }));
                              setCustomStuStatus((p) => ({ ...p, [f.key]: null }));
                              setCustomFeedback(null);
                            }}
                            placeholder="Nhập số..."
                            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-bold font-mono text-[#1B263B] tabular-nums focus:outline-none focus:border-[#E84A27]"
                          />
                        </label>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="primary"
                      size="md"
                      data-testid="sp-custom-check-btn"
                      onClick={handleCheckCustomStudent}
                      leftIcon={<Check className="w-4 h-4" />}
                    >
                      Kiểm tra
                    </Button>
                    <Button
                      variant="secondary"
                      size="md"
                      onClick={() => {
                        setCustomStuInputs({ sigma: '', pi: '', sharedPairs: '', lonePairs: '' });
                        setCustomStuStatus({ sigma: null, pi: null, sharedPairs: null, lonePairs: null });
                        setCustomStuStrokes(new Set());
                        setCustomStuLps(new Set());
                        setCustomFeedback(null);
                        playSound('click', soundEnabled);
                      }}
                      leftIcon={<RotateCcw className="w-4 h-4" />}
                    >
                      Làm lại
                    </Button>
                  </div>

                  {customFeedback && (
                    <div
                      data-testid="sp-custom-feedback"
                      className={`rounded-xl border p-3 text-xs sm:text-sm flex items-start gap-2 font-semibold ${
                        customFeedback.incomplete
                          ? 'bg-amber-50 border-amber-200 text-amber-900'
                          : customFeedback.ok
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                          : 'bg-red-50 border-red-200 text-red-900'
                      }`}
                    >
                      {customFeedback.incomplete ? (
                        <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      ) : customFeedback.ok ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                      )}
                      <span>{customFeedback.msg}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )
        ) : (
        /* Khu vực 2 cột: Trái SVG tương tác | Phải Bộ đếm & Kiểm tra */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start min-w-0">
          {/* Cột Trái: SVG CTCT clickable */}
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-slate-50 p-3 space-y-2 min-w-0 box-border">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
              <span>
                <b className="text-[#1B263B] font-mono">{mol.formula}</b> ({mol.name})
              </span>
              <span>Bấm từng nét gạch (σ / π) &amp; cặp chấm (••) để tô màu đếm</span>
            </div>

            <svg
              viewBox={mol.viewBox}
              className="w-full max-h-[270px] bg-white rounded-xl border border-slate-200 select-none"
              role="img"
              aria-label={`Công thức cấu tạo đếm liên kết ${mol.formula}`}
            >
              {/* 1. Các nét liên kết đã rút gọn tới mép vòng tròn nguyên tử */}
              {strokes.map((st) => {
                const isSel = selectedStrokes.has(st.id);
                const strokeColor = isSel
                  ? st.kind === 'sigma'
                    ? '#059669'
                    : '#E84A27'
                  : '#334155';

                // Mũi tên cho-nhận N→O trong HNO₃ (đầu mũi tên nằm đúng tại mép ngoài nguyên tử O)
                const arrowTipX = st.x2;
                const arrowTipY = st.y2;
                const arrowBackX = st.x2 - st.ux * 9;
                const arrowBackY = st.y2 - st.uy * 9;
                const px = -st.uy * 5;
                const py = st.ux * 5;
                const midX = (st.x1 + st.x2) / 2;
                const midY = (st.y1 + st.y2) / 2;

                return (
                  <g
                    key={st.id}
                    data-testid={`sp-stroke-${st.id}`}
                    onClick={() => toggleStroke(st.id)}
                    className="cursor-pointer"
                  >
                    {/* Vùng bấm rộng */}
                    <line
                      x1={st.x1}
                      y1={st.y1}
                      x2={st.x2}
                      y2={st.y2}
                      stroke="transparent"
                      strokeWidth="16"
                      strokeLinecap="round"
                    />
                    <line
                      x1={st.x1}
                      y1={st.y1}
                      x2={st.dative ? arrowBackX : st.x2}
                      y2={st.dative ? arrowBackY : st.y2}
                      stroke={strokeColor}
                      strokeWidth={isSel ? '4.5' : '2.6'}
                      strokeLinecap="round"
                    />
                    {st.dative && (
                      <polygon
                        points={`${arrowTipX},${arrowTipY} ${arrowBackX + px},${arrowBackY + py} ${arrowBackX - px},${arrowBackY - py}`}
                        fill={strokeColor}
                      />
                    )}
                    {isSel && (
                      <g pointerEvents="none">
                        <circle
                          cx={midX}
                          cy={midY}
                          r="8.5"
                          fill={st.kind === 'sigma' ? '#ECFDF5' : '#FFF7ED'}
                          stroke={strokeColor}
                          strokeWidth="1.2"
                        />
                        <text
                          x={midX}
                          y={midY + 3.5}
                          textAnchor="middle"
                          fontSize="10.5"
                          fontWeight="700"
                          fill={strokeColor}
                        >
                          {st.kind === 'sigma' ? 'σ' : 'π'}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}

              {/* 2. Cặp electron riêng (••) quanh O / N */}
              {mol.lonePairs.map((lp) => {
                const atom = atomMap.get(lp.atomId);
                if (!atom) return null;
                const r = (mol.atomR || 18) + 9;
                const rad = (lp.angleDeg * Math.PI) / 180;
                const cx = atom.x + Math.cos(rad) * r;
                const cy = atom.y + Math.sin(rad) * r;
                const tx = -Math.sin(rad) * 3.8;
                const ty = Math.cos(rad) * 3.8;
                const isSel = selectedLps.has(lp.id);
                const dotColor = isSel ? '#2563EB' : '#64748B';
                return (
                  <g
                    key={lp.id}
                    data-testid={`sp-lp-${lp.id}`}
                    onClick={() => toggleLonePair(lp.id)}
                    className="cursor-pointer"
                  >
                    <circle
                      cx={cx}
                      cy={cy}
                      r="12"
                      fill={isSel ? '#DBEAFE' : 'transparent'}
                      stroke={isSel ? '#2563EB' : 'transparent'}
                      strokeWidth="1.5"
                    />
                    <circle cx={cx - tx} cy={cy - ty} r="2.7" fill={dotColor} />
                    <circle cx={cx + tx} cy={cy + ty} r="2.7" fill={dotColor} />
                  </g>
                );
              })}

              {/* 3. Vòng tròn nguyên tử vẽ đè lên trên cùng, chữ nằm giữa gọn gàng */}
              {mol.atoms.map((atom) => {
                const r = mol.atomR || 18;
                const fill =
                  atom.el === 'C'
                    ? '#F1F5F9'
                    : atom.el === 'O'
                    ? '#FEE2E2'
                    : atom.el === 'N'
                    ? '#DBEAFE'
                    : '#FFFFFF';
                const stroke =
                  atom.el === 'O' ? '#DC2626' : atom.el === 'N' ? '#1D4ED8' : '#1B263B';
                return (
                  <g key={atom.id} pointerEvents="none">
                    <circle cx={atom.x} cy={atom.y} r={r} fill={fill} stroke={stroke} strokeWidth="2" />
                    <text
                      x={atom.x}
                      y={atom.y + 5}
                      textAnchor="middle"
                      fontSize="14"
                      fontWeight="700"
                      fill="#1B263B"
                    >
                      {atom.el}
                    </text>
                  </g>
                );
              })}
            </svg>

            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 px-1">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-1 rounded-full bg-emerald-600 inline-block" /> Nét màu xanh lá: liên kết <b>σ</b>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-1 rounded-full bg-[#E84A27] inline-block" /> Nét màu cam: liên kết <b>π</b>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-600 inline-block" /> Chấm xanh dương: <b>cặp e riêng</b>
              </span>
            </div>
          </div>

          {/* Cột Phải: Bộ đếm trực tiếp & Chấm điểm */}
          <div className="lg:col-span-5 space-y-3 min-w-0 box-border">
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                data-testid="sp-mode-click"
                onClick={() => {
                  setInputMode('click');
                  setCheckResult(null);
                  playSound('click', soundEnabled);
                }}
                className={`px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer transition ${
                  inputMode === 'click'
                    ? 'bg-[#1B263B] text-white border-[#1B263B]'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-[#1B263B]'
                }`}
              >
                👆 Click đếm trên hình
              </button>
              <button
                type="button"
                data-testid="sp-mode-input"
                onClick={() => {
                  setInputMode('input');
                  setCheckResult(null);
                  playSound('click', soundEnabled);
                }}
                className={`px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer transition ${
                  inputMode === 'input'
                    ? 'bg-[#E84A27] text-white border-[#E84A27]'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-[#E84A27]'
                }`}
              >
                📝 Tự nhập (Trả lời ngắn)
              </button>
            </div>

            {inputMode === 'click' ? (
              <div
                className="grid gap-2 min-w-0 box-border"
                style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(115px, 1fr))' }}
              >
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 min-w-0">
                  <div className="text-xs font-semibold text-emerald-800">Liên kết σ</div>
                  <div className="text-xl font-bold font-mono text-[#1B263B] tabular-nums" data-testid="sp-count-sigma">
                    {counts.sigma}
                  </div>
                </div>
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 min-w-0">
                  <div className="text-xs font-semibold text-amber-900">Liên kết π</div>
                  <div className="text-xl font-bold font-mono text-[#E84A27] tabular-nums" data-testid="sp-count-pi">
                    {counts.pi}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-[#F4F6F9] p-3 min-w-0">
                  <div className="text-xs font-semibold text-slate-700">Cặp e dùng chung</div>
                  <div className="text-xl font-bold font-mono text-[#1B263B] tabular-nums" data-testid="sp-count-shared">
                    {counts.sharedPairs}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-[#F4F6F9] p-3 min-w-0">
                  <div className="text-xs font-semibold text-slate-700">Cặp e riêng</div>
                  <div className="text-xl font-bold font-mono text-[#1B263B] tabular-nums" data-testid="sp-count-lp">
                    {mol.lonePairs.length === 0 ? '0' : counts.lonePairs}
                  </div>
                </div>
              </div>
            ) : (
              <div
                data-testid="sp-short-answer-grid"
                className="grid gap-2 min-w-0 box-border"
                style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(125px, 1fr))' }}
              >
                {[
                  { key: 'sigma', label: 'Số liên kết σ', testId: 'sp-input-sigma' },
                  { key: 'pi', label: 'Số liên kết π', testId: 'sp-input-pi' },
                  { key: 'sharedPairs', label: 'Cặp e dùng chung', testId: 'sp-input-shared' },
                  { key: 'lonePairs', label: 'Cặp e riêng', testId: 'sp-input-lp' },
                ].map((f) => {
                  const st = fieldStatus[f.key];
                  const boxCls =
                    st === 'ok'
                      ? 'border-emerald-500 bg-emerald-50'
                      : st === 'err'
                      ? 'border-red-500 bg-red-50'
                      : 'border-slate-200 bg-white';
                  return (
                    <label
                      key={f.key}
                      className={`rounded-xl border-2 p-2.5 min-w-0 flex flex-col gap-1 transition ${boxCls}`}
                    >
                      <span className="text-xs font-semibold text-slate-700">{f.label}</span>
                      <input
                        type="number"
                        min="0"
                        step="1"
                        data-testid={f.testId}
                        value={typedValues[f.key]}
                        onChange={(e) => {
                          setTypedValues((p) => ({ ...p, [f.key]: e.target.value }));
                          setFieldStatus((p) => ({ ...p, [f.key]: null }));
                          setCheckResult(null);
                        }}
                        placeholder="?"
                        className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-bold font-mono text-[#1B263B] tabular-nums focus:outline-none focus:border-[#E84A27]"
                      />
                    </label>
                  );
                })}
              </div>
            )}

            {mol.id === 'sp_hno3' && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950 font-semibold">
                Lưu ý trọng tâm: Quanh N có 4 liên kết (3σ + 1π, gồm 1 cho–nhận N→O) ⇒ <b>Cộng hóa trị của N = 4</b> (khác số oxi hóa +5). Toàn phân tử HNO₃ có 4σ + 1π.
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              <Button
                variant="primary"
                size="md"
                data-testid="sp-check-btn"
                onClick={handleCheck}
                leftIcon={<Check className="w-4 h-4" />}
              >
                Kiểm tra
              </Button>
              <Button
                variant="secondary"
                size="md"
                data-testid="sp-clear-btn"
                onClick={handleClear}
                leftIcon={<RotateCcw className="w-4 h-4" />}
              >
                Xóa chọn
              </Button>
              {teacherMode && (
                <Button
                  variant="amber"
                  size="md"
                  data-testid="sp-solve-btn"
                  onClick={handleTeacherSolve}
                  leftIcon={<Eye className="w-4 h-4" />}
                >
                  Đáp án mẫu (GV)
                </Button>
              )}
            </div>

            {checkResult && (
              <div
                data-testid="sp-feedback"
                className={`rounded-xl border p-3 text-xs sm:text-sm space-y-1.5 ${
                  checkResult.incomplete
                    ? 'bg-amber-50 border-amber-200 text-amber-900'
                    : checkResult.ok
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-red-50 border-red-200 text-red-900'
                }`}
              >
                <div className="flex items-start gap-2 font-semibold">
                  {checkResult.incomplete ? (
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  ) : checkResult.ok ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  )}
                  <span>{checkResult.msg}</span>
                </div>
                {!checkResult.incomplete && (
                  <div className="text-xs font-semibold pt-1 border-t border-slate-200/70">
                    <div>{mol.target.covalencySummary}</div>
                    {!checkResult.ok && <div className="mt-1">Bẫy hay sai: {mol.trapWarning}</div>}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
        )}
      </Card>
    </div>
  );
}
