import React, { useMemo, useState } from 'react';
import {
  Check,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Eye,
  AlertTriangle,
  Sparkles,
  Plus,
  Trash2,
} from '../Icons';
import { Card, Button, Chip } from '../shared/UiKit';
import { AtomBall, BondStick, ChemSvgLabel, ElectronDot } from '../shared/ChemSvgPrimitives';
import { CHEM_INK } from '../../config/chemVisualPalette';
import {
  BOND_ENERGY_MOLECULES,
  HALOGEN_EB_SERIES,
  HALOGEN_EB_QUESTIONS,
  BOND_ORDER_EB_COMPARISON,
} from '../../data/hk1BasicCh3Data';
import { playSound } from '../../utils/helpers';
import ChemText from '../shared/ChemText';
import MiniStructureBuilder, {
  MINI_BUILDER_VIEWBOX,
  MINI_BUILDER_ATOM_R,
  clonePresetGraph,
  computeBondEnergyRowsFromGraph,
} from './MiniStructureBuilder';

function trimBondLine(x1, y1, x2, y2, r1, r2) {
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
    nx: -uy,
    ny: ux,
  };
}

const BOND_COLOR_MAP = {
  'C–H': '#0284C7',
  'C–C': '#059669',
  'C=C': '#E84A27',
  'C–O': '#D97706',
  'C=O': '#DC2626',
  'O–H': '#7C3AED',
};

const QUICK_EB_PRESETS = [
  { type: 'C–H', energy: 414 },
  { type: 'C–C', energy: 347 },
  { type: 'C=C', energy: 612 },
  { type: 'C≡C', energy: 839 },
  { type: 'C–O', energy: 360 },
  { type: 'C=O', energy: 745 },
  { type: 'O–H', energy: 467 },
  { type: 'N–H', energy: 391 },
  { type: 'H–Cl', energy: 432 },
  { type: 'Cl–Cl', energy: 243 },
];

/**
 * Mục 8 (Cơ bản HK1) — Tab 3: Click từng liên kết tính năng lượng E_b + Ngoại lệ Halogen X–X
 */
export default function BondEnergyPanel({
  soundEnabled = true,
  teacherMode = false,
  onAwardPoints,
}) {
  const [selectedMolId, setSelectedMolId] = useState(BOND_ENERGY_MOLECULES[0].id);
  const [selectedBondIds, setSelectedBondIds] = useState(() => new Set());
  const [checkResult, setCheckResult] = useState(null);
  const [isEditingTable, setIsEditingTable] = useState(false);
  const [customEnergies, setCustomEnergies] = useState({});
  const [manualTotalInput, setManualTotalInput] = useState('');

  // Nút thứ 6: Tự tạo bài (Modify) 2 bước (GV thiết lập đề + vẽ CTCT <-> HS làm bài trên hình CTCT)
  const [isCustomMode, setIsCustomMode] = useState(false);
  const [customPhase, setCustomPhase] = useState('setup'); // 'setup' | 'student'
  const [customTitle, setCustomTitle] = useState('Propane (C₃H₈)');
  const [customGraph, setCustomGraph] = useState(() => clonePresetGraph('propane'));
  const [customRows, setCustomRows] = useState([
    { id: 'cr_1', type: 'C–H', count: '8', energy: '414' },
    { id: 'cr_2', type: 'C–C', count: '2', energy: '347' },
  ]);
  const [customSetupErr, setCustomSetupErr] = useState('');
  const [customStuCounts, setCustomStuCounts] = useState({});
  const [customStuTotal, setCustomStuTotal] = useState('');
  const [customStuRowStatus, setCustomStuRowStatus] = useState({});
  const [customStuBondIds, setCustomStuBondIds] = useState(() => new Set());
  const [customFeedback, setCustomFeedback] = useState(null);

  const customGraphAtomMap = useMemo(
    () => new Map((customGraph.atoms || []).map((a) => [a.id, a])),
    [customGraph.atoms],
  );

  const customEnergyByType = useMemo(() => {
    const map = {};
    customRows.forEach((r) => {
      const eb = Number(r.energy);
      if (r.type.trim() && Number.isFinite(eb) && eb > 0) {
        map[r.type.trim()] = Math.round(eb);
      }
    });
    return map;
  }, [customRows]);

  const customAnnotatedBonds = useMemo(
    () => computeBondEnergyRowsFromGraph(customGraph, customEnergyByType).annotatedBonds,
    [customGraph, customEnergyByType],
  );

  const handleCustomGraphChange = (nextGraph, meta = {}) => {
    setCustomGraph(nextGraph);
    setCustomSetupErr('');
    if (meta.action === 'move_atom' || meta.action === 'fit_view') {
      return;
    }
    if (meta.presetTitle) {
      setCustomTitle(meta.presetTitle);
    }
    const { rows } = computeBondEnergyRowsFromGraph(nextGraph, customEnergyByType);
    if (rows.length > 0) {
      setCustomRows(rows);
    } else if (meta.action === 'clear_all') {
      setCustomRows([{ id: 'cr_empty_1', type: 'C–H', count: '1', energy: '414' }]);
    }
  };

  const toggleCustomStudentBond = (bond) => {
    setCustomStuBondIds((prev) => {
      const next = new Set(prev);
      if (next.has(bond.id)) next.delete(bond.id);
      else next.add(bond.id);

      // Tự động cập nhật số lượng từng loại liên kết trong bảng dựa trên các nét vừa click
      const pickedCountByType = {};
      customAnnotatedBonds.forEach((b) => {
        if (next.has(b.id)) {
          pickedCountByType[b.bondType] = (pickedCountByType[b.bondType] || 0) + 1;
        }
      });
      setCustomStuCounts((prevCounts) => {
        const updated = { ...prevCounts };
        customRows.forEach((r) => {
          const c = pickedCountByType[r.type.trim()] || 0;
          updated[r.id] = c > 0 ? String(c) : '';
        });
        return updated;
      });
      return next;
    });
    setCustomStuRowStatus({});
    setCustomFeedback(null);
    playSound('click', soundEnabled);
  };

  // Câu hỏi ngoại lệ halogen
  const [halAnswers, setHalAnswers] = useState({});
  const [halChecks, setHalChecks] = useState({});

  const mol = useMemo(
    () => BOND_ENERGY_MOLECULES.find((m) => m.id === selectedMolId) || BOND_ENERGY_MOLECULES[0],
    [selectedMolId],
  );

  const atomMap = useMemo(() => new Map(mol.atoms.map((a) => [a.id, a])), [mol.atoms]);

  const effectiveEnergyMap = useMemo(() => {
    const overrides = customEnergies[mol.id] || {};
    const map = {};
    mol.bondTable.forEach((row) => {
      const ov = overrides[row.type];
      map[row.type] = Number.isFinite(ov) && ov > 0 ? ov : row.energy;
    });
    return map;
  }, [mol, customEnergies]);

  const hasCustomEnergy = useMemo(() => {
    const overrides = customEnergies[mol.id];
    if (!overrides) return false;
    return mol.bondTable.some((row) => overrides[row.type] !== undefined && overrides[row.type] !== row.energy);
  }, [mol, customEnergies]);

  const effectiveTargetTotal = useMemo(
    () => mol.bondTable.reduce((acc, row) => acc + row.expectedCount * (effectiveEnergyMap[row.type] ?? row.energy), 0),
    [mol, effectiveEnergyMap],
  );

  const summary = useMemo(() => {
    const byType = {};
    mol.bondTable.forEach((row) => {
      const energy = effectiveEnergyMap[row.type] ?? row.energy;
      byType[row.type] = { ...row, energy, pickedCount: 0, subtotal: 0 };
    });
    let total = 0;
    mol.bonds.forEach((b) => {
      const energy = effectiveEnergyMap[b.bondType] ?? b.energy;
      if (selectedBondIds.has(b.id) && byType[b.bondType]) {
        byType[b.bondType].pickedCount += 1;
        byType[b.bondType].subtotal += energy;
        total += energy;
      }
    });
    return {
      rows: mol.bondTable.map((r) => byType[r.type]),
      total,
      selectedCount: selectedBondIds.size,
      totalBondCount: mol.bonds.length,
    };
  }, [mol, selectedBondIds, effectiveEnergyMap]);

  const handleSelectMol = (id) => {
    setIsCustomMode(false);
    setSelectedMolId(id);
    setSelectedBondIds(new Set());
    setManualTotalInput('');
    setCheckResult(null);
    playSound('click', soundEnabled);
  };

  const customTargetTotal = useMemo(
    () =>
      customRows.reduce((sum, r) => {
        const c = Number(r.count);
        const eb = Number(r.energy);
        if (Number.isFinite(c) && c > 0 && Number.isFinite(eb) && eb > 0) {
          return sum + Math.round(c) * Math.round(eb);
        }
        return sum;
      }, 0),
    [customRows],
  );

  const customStuCalculatedTotal = useMemo(
    () =>
      customRows.reduce((sum, r) => {
        const c = Number(customStuCounts[r.id]);
        const eb = Number(r.energy);
        if (Number.isFinite(c) && c > 0 && Number.isFinite(eb) && eb > 0) {
          return sum + Math.round(c) * Math.round(eb);
        }
        return sum;
      }, 0),
    [customRows, customStuCounts],
  );

  const handleOpenCustomMode = () => {
    setIsCustomMode(true);
    setCustomPhase('setup');
    setCustomSetupErr('');
    setCustomFeedback(null);
    playSound('click', soundEnabled);
  };

  const handleAddCustomRow = (preset = null) => {
    const newId = `cr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setCustomRows((prev) => [
      ...prev,
      {
        id: newId,
        type: preset ? preset.type : '',
        count: '1',
        energy: preset ? String(preset.energy) : '400',
      },
    ]);
    setCustomSetupErr('');
    playSound('click', soundEnabled);
  };

  const handleUpdateCustomRow = (id, field, value) => {
    setCustomRows((prev) => prev.map((r) => (r.id === id ? { ...r, [field]: value } : r)));
    setCustomSetupErr('');
  };

  const handleRemoveCustomRow = (id) => {
    setCustomRows((prev) => (prev.length <= 1 ? prev : prev.filter((r) => r.id !== id)));
    setCustomSetupErr('');
    playSound('click', soundEnabled);
  };

  const handleStartCustomStudent = () => {
    if (!customTitle.trim()) {
      setCustomSetupErr('Vui lòng nhập Tên chất / Công thức trước khi chuyển sang chế độ Học sinh!');
      playSound('wrong', soundEnabled);
      return;
    }
    if (customRows.length === 0) {
      setCustomSetupErr('Cần ít nhất 1 dòng loại liên kết.');
      playSound('wrong', soundEnabled);
      return;
    }
    for (let i = 0; i < customRows.length; i += 1) {
      const r = customRows[i];
      const c = Number(r.count);
      const eb = Number(r.energy);
      if (!r.type.trim() || !Number.isFinite(c) || c <= 0 || !Number.isFinite(eb) || eb <= 0) {
        setCustomSetupErr(`Dòng #${i + 1}: hãy nhập đủ tên loại liên kết, số lượng (> 0) và E_b (> 0).`);
        playSound('wrong', soundEnabled);
        return;
      }
    }
    setCustomSetupErr('');
    setCustomStuCounts({});
    setCustomStuTotal('');
    setCustomStuRowStatus({});
    setCustomStuBondIds(new Set());
    setCustomFeedback(null);
    setCustomPhase('student');
    playSound('snap', soundEnabled);
  };

  const handleCheckCustomStudent = () => {
    const hasAnyRowInput = customRows.some((r) => String(customStuCounts[r.id] ?? '').trim() !== '');
    const trimmedTotal = customStuTotal.trim();

    if (!hasAnyRowInput && trimmedTotal === '') {
      playSound('wrong', soundEnabled);
      setCustomFeedback({
        ok: false,
        incomplete: true,
        msg: 'Hãy nhập số lượng từng loại liên kết trong bảng HOẶC nhập thẳng Tổng E_b (kJ/mol) trước khi kiểm tra!',
      });
      return;
    }

    if (hasAnyRowInput) {
      const nextStatus = {};
      const rowErrors = [];
      let allRowsOk = true;
      for (const r of customRows) {
        const raw = String(customStuCounts[r.id] ?? '').trim();
        const got = raw === '' ? 0 : Number(raw);
        const expected = Math.round(Number(r.count));
        if (Number.isFinite(got) && Math.round(got) === expected) {
          nextStatus[r.id] = 'ok';
        } else {
          allRowsOk = false;
          nextStatus[r.id] = 'err';
          const delta = Math.round(got) - expected;
          rowErrors.push(
            delta > 0
              ? `Loại ${r.type}: đang thừa ${delta} liên kết`
              : `Loại ${r.type}: đang thiếu ${-delta} liên kết`,
          );
        }
      }
      setCustomStuRowStatus(nextStatus);

      const directNum = trimmedTotal !== '' ? Number(trimmedTotal) : null;
      const directMismatch = directNum !== null && directNum !== customTargetTotal;

      if (allRowsOk && !directMismatch) {
        playSound('correct', soundEnabled);
        setCustomFeedback({
          ok: true,
          msg: `Chính xác! ${customTitle.trim()} có tổng năng lượng liên kết = ${customTargetTotal} kJ/mol.`,
        });
        onAwardPoints?.(`hk1_eb_custom_${customTitle.trim().toLowerCase()}`, 15, {
          id: `hk1_eb_custom_${customTitle.trim().toLowerCase()}`,
          topic: 'Tự tạo bài tính E_b (Modify)',
          title: customTitle.trim(),
        });
      } else {
        playSound('wrong', soundEnabled);
        const extraMsg = directMismatch
          ? ` Ô tổng E_b bạn nhập (${directNum} kJ/mol) chưa khớp với tổng các dòng.`
          : '';
        setCustomFeedback({
          ok: false,
          msg: `Chưa chính xác (tổng tạm tính: ${customStuCalculatedTotal} kJ/mol). ${rowErrors.join(' · ')}.${extraMsg}`.trim(),
        });
      }
      return;
    }

    // Học sinh nhập thẳng Tổng E_b (kJ/mol)
    const typedTotal = Number(trimmedTotal);
    if (!Number.isFinite(typedTotal) || typedTotal <= 0) {
      playSound('wrong', soundEnabled);
      setCustomFeedback({
        ok: false,
        incomplete: true,
        msg: 'Hãy nhập một số dương hợp lệ vào ô Tổng E_b (kJ/mol).',
      });
      return;
    }
    if (typedTotal === customTargetTotal) {
      playSound('correct', soundEnabled);
      setCustomFeedback({
        ok: true,
        msg: `Chính xác! Tổng năng lượng liên kết của ${customTitle.trim()} = ${customTargetTotal} kJ/mol.`,
      });
      onAwardPoints?.(`hk1_eb_custom_${customTitle.trim().toLowerCase()}`, 15, {
        id: `hk1_eb_custom_${customTitle.trim().toLowerCase()}`,
        topic: 'Tự tạo bài tính E_b (Modify)',
        title: customTitle.trim(),
      });
    } else {
      playSound('wrong', soundEnabled);
      const diff = customTargetTotal - typedTotal;
      let hint = '';
      if (diff > 0) {
        for (const r of customRows) {
          const eb = Math.round(Number(r.energy));
          const maxK = Math.round(Number(r.count));
          for (let k = 1; k <= maxK; k += 1) {
            if (diff === k * eb) {
              hint = ` Gợi ý: có thể bạn đang đếm thiếu ${k} liên kết ${r.type} (${k} × ${eb} = ${diff} kJ/mol).`;
              break;
            }
          }
          if (hint) break;
        }
      }
      setCustomFeedback({
        ok: false,
        msg: `Chưa chính xác: bạn nhập ${typedTotal} kJ/mol (đang ${diff > 0 ? `thiếu ${diff}` : `thừa ${-diff}`} kJ/mol).${hint}`,
      });
    }
  };

  const handleEditBondEnergy = (bondType, rawVal) => {
    const num = Number(rawVal);
    if (!Number.isFinite(num) || num <= 0) return;
    setCustomEnergies((prev) => ({
      ...prev,
      [mol.id]: {
        ...(prev[mol.id] || {}),
        [bondType]: Math.round(num),
      },
    }));
    setCheckResult(null);
  };

  const handleResetDefaultEnergies = () => {
    setCustomEnergies((prev) => {
      const next = { ...prev };
      delete next[mol.id];
      return next;
    });
    setCheckResult(null);
    playSound('click', soundEnabled);
  };

  const diagnoseManualTotalTrap = (typedNum) => {
    const diff = effectiveTargetTotal - typedNum;
    if (diff > 0) {
      // Kiểm tra thiếu đúng k liên kết của 1 loại (vd: Butane thiếu 3 C–C = 1041; Ethyl acetate thiếu 1 C–O = 360)
      for (const row of summary.rows) {
        for (let k = 1; k <= row.expectedCount; k += 1) {
          if (diff === k * row.energy) {
            return `Phát hiện bẫy: bạn đang đếm thiếu đúng ${k} liên kết ${row.type} (${k} × ${row.energy} = ${diff} kJ/mol)!`;
          }
        }
      }
      // Kiểm tra gộp nhầm O–H thành C–H (Ethanol / Acetic acid)
      if (effectiveEnergyMap['O–H'] && effectiveEnergyMap['C–H']) {
        if (diff === effectiveEnergyMap['O–H'] - effectiveEnergyMap['C–H']) {
          return 'Phát hiện bẫy: bạn đã tính gộp liên kết O–H vào nhóm C–H!';
        }
      }
    } else if (diff < 0) {
      const extra = -diff;
      for (const row of summary.rows) {
        if (extra === row.energy) {
          return `Bạn đang cộng dư 1 liên kết ${row.type} (+${row.energy} kJ/mol).`;
        }
      }
      if (
        effectiveEnergyMap['C=C'] &&
        effectiveEnergyMap['C–C'] &&
        extra === 2 * effectiveEnergyMap['C–C'] - effectiveEnergyMap['C=C']
      ) {
        return 'Phát hiện bẫy: E_b(C=C) nhỏ hơn 2 × E_b(C–C) vì liên kết π kém bền hơn liên kết σ!';
      }
    }
    return '';
  };

  const toggleBond = (bondId) => {
    setSelectedBondIds((prev) => {
      const next = new Set(prev);
      if (next.has(bondId)) next.delete(bondId);
      else next.add(bondId);
      return next;
    });
    setCheckResult(null);
    playSound('click', soundEnabled);
  };

  const toggleBondTypeGroup = (bondType) => {
    const groupIds = mol.bonds.filter((b) => b.bondType === bondType).map((b) => b.id);
    const allOn = groupIds.every((id) => selectedBondIds.has(id));
    setSelectedBondIds((prev) => {
      const next = new Set(prev);
      groupIds.forEach((id) => {
        if (allOn) next.delete(id);
        else next.add(id);
      });
      return next;
    });
    setCheckResult(null);
    playSound('click', soundEnabled);
  };

  const handleCheck = () => {
    const trimmedManual = manualTotalInput.trim();
    if (trimmedManual !== '') {
      const typedNum = Number(trimmedManual);
      if (!Number.isFinite(typedNum) || typedNum <= 0) {
        playSound('wrong', soundEnabled);
        setCheckResult({
          ok: false,
          incomplete: true,
          msg: 'Hãy nhập một số dương hợp lệ vào ô tổng E_b (kJ/mol).',
        });
        return;
      }
      if (typedNum === effectiveTargetTotal) {
        playSound('correct', soundEnabled);
        setCheckResult({
          ok: true,
          msg: `Chính xác! Tổng năng lượng liên kết của ${mol.shortName} = ${effectiveTargetTotal} kJ/mol.`,
        });
        onAwardPoints?.(`hk1_eb_${mol.id}`, 15, {
          id: `hk1_eb_${mol.id}`,
          topic: 'Tính năng lượng liên kết E_b (Cơ bản HK1)',
          title: `${mol.shortName}: ${effectiveTargetTotal} kJ/mol`,
        });
      } else {
        playSound('wrong', soundEnabled);
        const trapMsg = diagnoseManualTotalTrap(typedNum);
        setCheckResult({
          ok: false,
          msg: `Số bạn nhập là ${typedNum} kJ/mol (chuẩn theo bảng hiện tại: ${effectiveTargetTotal} kJ/mol). ${trapMsg}`.trim(),
        });
      }
      return;
    }

    if (selectedBondIds.size === 0) {
      playSound('wrong', soundEnabled);
      setCheckResult({
        ok: false,
        incomplete: true,
        msg: 'Hãy bấm trực tiếp lên từng liên kết trên công thức cấu tạo (hoặc tự nhập tổng E_b vào ô bên dưới) trước khi kiểm tra!',
      });
      return;
    }

    if (summary.total === effectiveTargetTotal && summary.selectedCount === summary.totalBondCount) {
      playSound('correct', soundEnabled);
      setCheckResult({
        ok: true,
        msg: `Chính xác! Tổng năng lượng liên kết của ${mol.shortName} = ${effectiveTargetTotal} kJ/mol.`,
      });
      onAwardPoints?.(`hk1_eb_${mol.id}`, 15, {
        id: `hk1_eb_${mol.id}`,
        topic: 'Tính năng lượng liên kết E_b (Cơ bản HK1)',
        title: `${mol.shortName}: ${effectiveTargetTotal} kJ/mol`,
      });
    } else {
      playSound('wrong', soundEnabled);
      const missingRows = summary.rows.filter((r) => r.pickedCount < r.expectedCount);
      const missingText = missingRows
        .map((r) => `${r.type} (chọn ${r.pickedCount}/${r.expectedCount})`)
        .join(', ');
      setCheckResult({
        ok: false,
        msg: `Tổng hiện tại là ${summary.total} kJ/mol (chuẩn: ${effectiveTargetTotal} kJ/mol). Còn thiếu: ${missingText}.`,
      });
    }
  };

  const handleTeacherSolve = () => {
    if (!teacherMode) return;
    setSelectedBondIds(new Set(mol.bonds.map((b) => b.id)));
    setManualTotalInput(String(effectiveTargetTotal));
    const expr = summary.rows.map((r) => `${r.expectedCount}×${r.energy}`).join(' + ');
    setCheckResult({
      ok: true,
      msg: `Đáp án mẫu (GV): ${expr} = ${effectiveTargetTotal} kJ/mol.`,
    });
    playSound('snap', soundEnabled);
  };

  const handleCheckHalogenQ = (q) => {
    const val = halAnswers[q.id];
    if (val === undefined || val === null) {
      playSound('wrong', soundEnabled);
      setHalChecks((p) => ({
        ...p,
        [q.id]: { ok: false, incomplete: true, msg: 'Vui lòng chọn một phương án trước khi kiểm tra.' },
      }));
      return;
    }
    const isRight = q.type === 'choice' ? val === q.ans : val === q.isTrue;
    if (isRight) {
      playSound('correct', soundEnabled);
      setHalChecks((p) => ({ ...p, [q.id]: { ok: true, msg: `Chính xác! ${q.explain}` } }));
      onAwardPoints?.(`hk1_${q.id}`, 10, {
        id: `hk1_${q.id}`,
        topic: 'Ngoại lệ E_b Halogen (Cơ bản HK1)',
        title: q.prompt,
      });
    } else {
      playSound('wrong', soundEnabled);
      setHalChecks((p) => ({ ...p, [q.id]: { ok: false, msg: `Chưa đúng. ${q.explain}` } }));
    }
  };

  return (
    <div className="space-y-4 box-border" data-testid="bond-energy-panel">
      {/* PHẦN 1: CLICK TỪNG LIÊN KẾT ĐỂ CỘNG TỔNG E_b */}
      <Card padding="md" className="space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <Chip tone="hint">Cơ bản HK1</Chip>
            <h3 className="text-sm sm:text-base font-bold text-[#1B263B]">
              Click từng liên kết trên CTCT để cộng tổng năng lượng liên kết E<sub>b</sub> (kJ/mol)
            </h3>
          </div>
          <span className="text-xs font-semibold text-slate-600">5 chất sát đề thi HK1</span>
        </div>

        {/* Thanh chọn 5 chất + Nút thứ 6: Tự tạo bài (Modify) */}
        <div className="flex flex-wrap gap-1.5">
          {BOND_ENERGY_MOLECULES.map((item) => {
            const active = !isCustomMode && item.id === mol.id;
            return (
              <button
                key={item.id}
                type="button"
                data-testid={`eb-mol-btn-${item.id}`}
                onClick={() => handleSelectMol(item.id)}
                className={`px-3 py-1.5 rounded-xl border text-xs sm:text-sm font-bold cursor-pointer transition ${
                  active
                    ? 'bg-[#E84A27] text-white border-[#E84A27] shadow-xs'
                    : 'bg-white text-[#1B263B] border-slate-200 hover:border-[#E84A27]'
                }`}
              >
                <span>{item.shortName}</span>
              </button>
            );
          })}
          <button
            type="button"
            data-testid="eb-custom-mode-btn"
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
              data-testid="eb-custom-setup-box"
              className="rounded-2xl border border-slate-200 bg-[#F4F6F9] p-4 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Chip tone="navy">Bước 1 · Giáo viên thiết lập đề</Chip>
                  <span className="text-xs sm:text-sm font-bold text-[#1B263B]">
                    Tự tạo bài tính tổng năng lượng liên kết E<sub>b</sub>
                  </span>
                </div>
                <span className="text-xs text-slate-600 font-semibold">
                  Chuyển sang Học sinh sẽ ẩn cột số lượng &amp; tổng chuẩn
                </span>
              </div>

              <label className="block space-y-1">
                <span className="text-xs font-bold text-[#1B263B]">Tên chất / Công thức *</span>
                <input
                  type="text"
                  data-testid="eb-custom-title-input"
                  value={customTitle}
                  onChange={(e) => {
                    setCustomTitle(e.target.value);
                    setCustomSetupErr('');
                  }}
                  placeholder="Ví dụ: Propane (C₃H₈) hoặc Ammonia (NH₃)"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-[#1B263B] focus:outline-none focus:border-[#E84A27]"
                />
              </label>

              {/* Bảng vẽ CTCT 2 cột giống Tab 1 (tự vẽ từ công thức, nạp mẫu nhanh hoặc kéo thả 60fps) */}
              <MiniStructureBuilder
                graph={customGraph}
                onChange={handleCustomGraphChange}
                enableLonePairs={false}
                soundEnabled={soundEnabled}
                externalFormulaText={customTitle}
              />

              {/* Chip thêm nhanh loại liên kết chuẩn SGK */}
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-semibold text-slate-600">Thêm nhanh loại liên kết:</span>
                {QUICK_EB_PRESETS.map((p) => (
                  <button
                    key={p.type}
                    type="button"
                    onClick={() => handleAddCustomRow(p)}
                    className="px-2 py-0.5 rounded-lg border border-slate-300 bg-white hover:border-[#E84A27] text-xs font-mono font-bold text-[#1B263B] cursor-pointer transition"
                  >
                    + {p.type} ({p.energy})
                  </button>
                ))}
              </div>

              {/* Bảng thiết lập danh sách loại liên kết */}
              <div className="rounded-2xl border border-slate-200 bg-white overflow-x-auto">
                <table className="w-full text-xs text-left border-collapse">
                  <thead>
                    <tr className="bg-[#1B263B] text-white font-bold">
                      <th className="px-3 py-2">Loại liên kết</th>
                      <th className="px-3 py-2">Số lượng liên kết</th>
                      <th className="px-3 py-2">Năng lượng E<sub>b</sub> (kJ/mol)</th>
                      <th className="px-3 py-2 text-right">Thành tiền</th>
                      <th className="px-2 py-2 w-10" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {customRows.map((row, idx) => {
                      const sub =
                        Number.isFinite(Number(row.count)) &&
                        Number.isFinite(Number(row.energy)) &&
                        Number(row.count) > 0 &&
                        Number(row.energy) > 0
                          ? Math.round(Number(row.count)) * Math.round(Number(row.energy))
                          : 0;
                      return (
                        <tr key={row.id}>
                          <td className="px-3 py-2">
                            <input
                              type="text"
                              data-testid={`eb-custom-row-type-${idx}`}
                              value={row.type}
                              onChange={(e) => handleUpdateCustomRow(row.id, 'type', e.target.value)}
                              placeholder="vd: C–H, N–H..."
                              className="w-full min-w-[90px] rounded-lg border border-slate-300 bg-slate-50 px-2 py-1 font-mono font-bold text-[#1B263B] focus:bg-white focus:outline-none focus:border-[#E84A27]"
                            />
                          </td>
                          <td className="px-3 py-2">
                            <input
                              type="number"
                              min="1"
                              step="1"
                              data-testid={`eb-custom-row-count-${idx}`}
                              value={row.count}
                              onChange={(e) => handleUpdateCustomRow(row.id, 'count', e.target.value)}
                              className="w-24 rounded-lg border border-slate-300 bg-slate-50 px-2 py-1 font-mono font-bold text-[#1B263B] tabular-nums focus:bg-white focus:outline-none focus:border-[#E84A27]"
                            />
                          </td>
                          <td className="px-3 py-2">
                            <input
                              type="number"
                              min="1"
                              step="1"
                              data-testid={`eb-custom-row-eb-${idx}`}
                              value={row.energy}
                              onChange={(e) => handleUpdateCustomRow(row.id, 'energy', e.target.value)}
                              className="w-28 rounded-lg border border-slate-300 bg-slate-50 px-2 py-1 font-mono font-bold text-[#1B263B] tabular-nums focus:bg-white focus:outline-none focus:border-[#E84A27]"
                            />
                          </td>
                          <td className="px-3 py-2 text-right font-mono font-bold text-slate-700 tabular-nums">
                            {sub}
                          </td>
                          <td className="px-2 py-2 text-center">
                            <button
                              type="button"
                              aria-label="Xóa dòng liên kết"
                              disabled={customRows.length <= 1}
                              onClick={() => handleRemoveCustomRow(row.id)}
                              className="p-1 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 disabled:opacity-35 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                  <tfoot>
                    <tr className="bg-[#F4F6F9] border-t border-slate-200">
                      <td colSpan={3} className="px-3 py-2.5 font-bold text-[#1B263B]">
                        Tổng E<sub>b</sub> chuẩn (giáo viên đối chiếu):
                      </td>
                      <td
                        colSpan={2}
                        data-testid="eb-custom-target-total"
                        className="px-3 py-2.5 text-right text-base font-bold font-mono text-[#E84A27] tabular-nums"
                      >
                        {customTargetTotal} kJ/mol
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              {customSetupErr && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-800">
                  {customSetupErr}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  data-testid="eb-custom-add-row-btn"
                  onClick={() => handleAddCustomRow(null)}
                  leftIcon={<Plus className="w-4 h-4" />}
                >
                  Thêm loại liên kết
                </Button>
                <Button
                  variant="primary"
                  size="md"
                  data-testid="eb-custom-start-student-btn"
                  onClick={handleStartCustomStudent}
                >
                  ▶ Chuyển sang chế độ Học sinh làm bài
                </Button>
              </div>
            </div>
          ) : (
            <div
              data-testid="eb-custom-student-box"
              className="rounded-2xl border border-slate-200 bg-white p-4 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200">
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <Chip tone="hint">Học sinh làm bài</Chip>
                  <h4 className="text-base sm:text-lg font-bold text-[#1B263B]">
                    Tính tổng năng lượng liên kết E<sub>b</sub> của: <span className="font-mono">{customTitle.trim()}</span>
                  </h4>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  data-testid="eb-custom-edit-btn"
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
                {/* Cột Trái: Hình CTCT SVG học sinh click trực tiếp từng liên kết để cộng dồn E_b */}
                {customAnnotatedBonds.length > 0 && (
                  <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-slate-50 p-3 space-y-2 min-w-0 box-border">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                      <span className="font-bold text-[#1B263B]">Hình CTCT tương tác</span>
                      <span>
                        Click từng liên kết để cộng dồn:{' '}
                        <b className="font-mono text-[#E84A27] tabular-nums">
                          {customStuBondIds.size}/{customAnnotatedBonds.length}
                        </b>{' '}
                        nét
                      </span>
                    </div>

                    <svg
                      viewBox={customGraph.viewBox || MINI_BUILDER_VIEWBOX}
                      data-testid="eb-custom-student-svg"
                      className="w-full max-h-[265px] bg-white rounded-xl border border-slate-200 select-none"
                      role="img"
                      aria-label={`Công thức cấu tạo tính E_b ${customTitle}`}
                    >
                      {customAnnotatedBonds.map((bond) => {
                        const a1 = customGraphAtomMap.get(bond.from);
                        const a2 = customGraphAtomMap.get(bond.to);
                        if (!a1 || !a2) return null;
                        const { sx1, sy1, sx2, sy2, nx, ny } = trimBondLine(
                          a1.x,
                          a1.y,
                          a2.x,
                          a2.y,
                          MINI_BUILDER_ATOM_R + 1,
                          MINI_BUILDER_ATOM_R + 1,
                        );
                        const isSel = customStuBondIds.has(bond.id);
                        const activeColor = BOND_COLOR_MAP[bond.bondType] || '#E84A27';
                        const strokeColor = isSel ? activeColor : '#475569';
                        const mx = (sx1 + sx2) / 2;
                        const my = (sy1 + sy2) / 2;
                        const off = bond.order === 3 ? 4.8 : 4;
                        return (
                          <g
                            key={bond.id}
                            data-testid={`eb-custom-svg-bond-${bond.id}`}
                            onClick={() => toggleCustomStudentBond(bond)}
                            className="cursor-pointer"
                          >
                            <line x1={sx1} y1={sy1} x2={sx2} y2={sy2} stroke="transparent" strokeWidth="20" strokeLinecap="round" />
                            {bond.order === 2 ? (
                              <>
                                <line x1={sx1 + nx * off} y1={sy1 + ny * off} x2={sx2 + nx * off} y2={sy2 + ny * off} stroke={strokeColor} strokeWidth={isSel ? '4' : '2.4'} strokeLinecap="round" />
                                <line x1={sx1 - nx * off} y1={sy1 - ny * off} x2={sx2 - nx * off} y2={sy2 - ny * off} stroke={strokeColor} strokeWidth={isSel ? '4' : '2.4'} strokeLinecap="round" />
                              </>
                            ) : bond.order === 3 ? (
                              <>
                                <line x1={sx1} y1={sy1} x2={sx2} y2={sy2} stroke={strokeColor} strokeWidth={isSel ? '3.6' : '2.2'} strokeLinecap="round" />
                                <line x1={sx1 + nx * off} y1={sy1 + ny * off} x2={sx2 + nx * off} y2={sy2 + ny * off} stroke={strokeColor} strokeWidth={isSel ? '3.4' : '2.1'} strokeLinecap="round" />
                                <line x1={sx1 - nx * off} y1={sy1 - ny * off} x2={sx2 - nx * off} y2={sy2 - ny * off} stroke={strokeColor} strokeWidth={isSel ? '3.4' : '2.1'} strokeLinecap="round" />
                              </>
                            ) : (
                              <line x1={sx1} y1={sy1} x2={sx2} y2={sy2} stroke={strokeColor} strokeWidth={isSel ? '4.2' : '2.6'} strokeLinecap="round" />
                            )}
                            {isSel && (
                              <g pointerEvents="none">
                                <rect x={mx - 15} y={my - 9} width="30" height="16" rx="6" fill="#FFFFFF" stroke={activeColor} strokeWidth="1.2" />
                                <text x={mx} y={my + 3} textAnchor="middle" fontSize="9.5" fontWeight="700" fill={activeColor}>
                                  {bond.energy}
                                </text>
                              </g>
                            )}
                          </g>
                        );
                      })}

                      {(customGraph.atoms || []).map((atom) => {
                        const fill = atom.el === 'C' ? '#F1F5F9' : atom.el === 'O' ? '#FEE2E2' : atom.el === 'N' ? '#DBEAFE' : '#FFFFFF';
                        const stroke = atom.el === 'O' ? '#DC2626' : atom.el === 'N' ? '#1D4ED8' : '#1B263B';
                        return (
                          <g key={atom.id} pointerEvents="none">
                            <circle cx={atom.x} cy={atom.y} r={MINI_BUILDER_ATOM_R} fill={fill} stroke={stroke} strokeWidth="2" />
                            <text x={atom.x} y={atom.y + 5} textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#1B263B">
                              {atom.el}
                            </text>
                          </g>
                        );
                      })}
                    </svg>
                  </div>
                )}

                {/* Cột Phải: Bảng tra E_b cho học sinh (ẨN hoàn toàn cột số lượng đáp án & tổng chuẩn) */}
                <div className={`${customAnnotatedBonds.length > 0 ? 'lg:col-span-6' : 'lg:col-span-12'} space-y-3 min-w-0 box-border`}>
                  <div className="rounded-2xl border border-slate-200 bg-white overflow-x-auto">
                    <table className="w-full text-xs text-left border-collapse">
                      <thead>
                        <tr className="bg-[#1B263B] text-white font-bold">
                          <th className="px-3 py-2">Loại liên kết</th>
                          <th className="px-3 py-2">E<sub>b</sub> (kJ/mol)</th>
                          <th className="px-3 py-2">Số lượng</th>
                          <th className="px-3 py-2 text-right">Tạm tính</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {customRows.map((row, idx) => {
                          const rawCount = customStuCounts[row.id] ?? '';
                          const numCount = Number(rawCount);
                          const sub =
                            rawCount !== '' && Number.isFinite(numCount) && numCount > 0
                              ? Math.round(numCount) * Math.round(Number(row.energy))
                              : 0;
                          const st = customStuRowStatus[row.id];
                          const inputCls =
                            st === 'ok'
                              ? 'border-emerald-500 bg-emerald-50'
                              : st === 'err'
                              ? 'border-red-500 bg-red-50'
                              : 'border-slate-300 bg-slate-50';
                          return (
                            <tr key={row.id}>
                              <td className="px-3 py-2 font-mono font-bold text-[#1B263B]">{row.type}</td>
                              <td className="px-3 py-2 font-mono font-semibold text-slate-700 tabular-nums">
                                {row.energy}
                              </td>
                              <td className="px-3 py-2">
                                <input
                                  type="number"
                                  min="0"
                                  step="1"
                                  data-testid={`eb-custom-stu-count-${idx}`}
                                  value={rawCount}
                                  onChange={(e) => {
                                    setCustomStuCounts((p) => ({ ...p, [row.id]: e.target.value }));
                                    setCustomStuRowStatus((p) => ({ ...p, [row.id]: null }));
                                    setCustomFeedback(null);
                                  }}
                                  placeholder="?"
                                  className={`w-20 rounded-lg border-2 px-2 py-1 font-mono font-bold text-[#1B263B] tabular-nums focus:bg-white focus:outline-none focus:border-[#E84A27] ${inputCls}`}
                                />
                              </td>
                              <td className="px-3 py-2 text-right font-mono font-bold text-[#1B263B] tabular-nums">
                                {sub}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                      <tfoot>
                        <tr className="bg-[#F4F6F9] border-t border-slate-200">
                          <td colSpan={3} className="px-3 py-2.5 font-bold text-[#1B263B]">
                            Tổng E<sub>b</sub> cộng từ các dòng đã nhập:
                          </td>
                          <td
                            data-testid="eb-custom-stu-calc-total"
                            className="px-3 py-2.5 text-right text-base font-bold font-mono text-[#E84A27] tabular-nums"
                          >
                            {customStuCalculatedTotal} kJ/mol
                          </td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-[#F4F6F9] px-3 py-2.5 flex flex-wrap items-center justify-between gap-2">
                    <label htmlFor="eb-custom-stu-total" className="text-xs font-bold text-[#1B263B]">
                      Hoặc nhập thẳng Tổng E<sub>b</sub> (kJ/mol):
                    </label>
                    <input
                      id="eb-custom-stu-total"
                      type="number"
                      min="0"
                      step="1"
                      data-testid="eb-custom-stu-total"
                      value={customStuTotal}
                      onChange={(e) => {
                        setCustomStuTotal(e.target.value);
                        setCustomFeedback(null);
                      }}
                      placeholder="Nhập tổng E_b..."
                      className="flex-1 min-w-[140px] rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-bold font-mono text-[#1B263B] tabular-nums focus:outline-none focus:border-[#E84A27]"
                    />
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="primary"
                      size="md"
                      data-testid="eb-custom-check-btn"
                      onClick={handleCheckCustomStudent}
                      leftIcon={<Check className="w-4 h-4" />}
                    >
                      Kiểm tra kết quả
                    </Button>
                    <Button
                      variant="secondary"
                      size="md"
                      onClick={() => {
                        setCustomStuCounts({});
                        setCustomStuTotal('');
                        setCustomStuRowStatus({});
                        setCustomStuBondIds(new Set());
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
                      data-testid="eb-custom-feedback"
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
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start min-w-0">
          {/* Cột trái: SVG CTCT clickable */}
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-slate-50 p-3 space-y-2 min-w-0 box-border">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
              <span className="font-mono font-bold text-[#1B263B]">{mol.formula}</span>
              <span>
                Đã click: <b className="font-mono text-[#E84A27] tabular-nums">{summary.selectedCount}/{summary.totalBondCount}</b> liên kết
              </span>
            </div>

            <svg
              viewBox={mol.viewBox}
              className="w-full max-h-[265px] bg-white rounded-xl border border-slate-200 select-none"
              role="img"
              aria-label={`Tính tổng E_b phân tử ${mol.shortName}`}
            >
              {mol.bonds.map((bond) => {
                const a1 = atomMap.get(bond.from);
                const a2 = atomMap.get(bond.to);
                if (!a1 || !a2) return null;
                const r = mol.atomR || 18;
                const { sx1, sy1, sx2, sy2, nx, ny } = trimBondLine(a1.x, a1.y, a2.x, a2.y, r + 1, r + 1);
                const isSel = selectedBondIds.has(bond.id);
                const activeColor = BOND_COLOR_MAP[bond.bondType] || '#E84A27';
                const strokeColor = isSel ? activeColor : '#475569';
                const mx = (sx1 + sx2) / 2;
                const my = (sy1 + sy2) / 2;
                const off = 4.2;

                return (
                  <g
                    key={bond.id}
                    data-testid={`eb-bond-${bond.id}`}
                    onClick={() => toggleBond(bond.id)}
                    className="cursor-pointer"
                  >
                    <line
                      x1={sx1}
                      y1={sy1}
                      x2={sx2}
                      y2={sy2}
                      stroke="transparent"
                      strokeWidth="20"
                      strokeLinecap="round"
                    />
                    {bond.order === 2 ? (
                      <>
                        <line
                          x1={sx1 + nx * off}
                          y1={sy1 + ny * off}
                          x2={sx2 + nx * off}
                          y2={sy2 + ny * off}
                          stroke={strokeColor}
                          strokeWidth={isSel ? '4' : '2.4'}
                          strokeLinecap="round"
                        />
                        <line
                          x1={sx1 - nx * off}
                          y1={sy1 - ny * off}
                          x2={sx2 - nx * off}
                          y2={sy2 - ny * off}
                          stroke={strokeColor}
                          strokeWidth={isSel ? '4' : '2.4'}
                          strokeLinecap="round"
                        />
                      </>
                    ) : (
                      <line
                        x1={sx1}
                        y1={sy1}
                        x2={sx2}
                        y2={sy2}
                        stroke={strokeColor}
                        strokeWidth={isSel ? '4.2' : '2.6'}
                        strokeLinecap="round"
                      />
                    )}
                    {isSel && (
                      <g pointerEvents="none">
                        <rect
                          x={mx - 15}
                          y={my - 9}
                          width="30"
                          height="16"
                          rx="6"
                          fill="#FFFFFF"
                          stroke={activeColor}
                          strokeWidth="1.2"
                        />
                        <text
                          x={mx}
                          y={my + 3}
                          textAnchor="middle"
                          fontSize="9.5"
                          fontWeight="700"
                          fill={activeColor}
                        >
                          {effectiveEnergyMap[bond.bondType] ?? bond.energy}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}

              {mol.atoms.map((atom) => {
                const r = mol.atomR || 18;
                const fill =
                  atom.el === 'C' ? '#F1F5F9' : atom.el === 'O' ? '#FEE2E2' : '#FFFFFF';
                const stroke = atom.el === 'O' ? '#DC2626' : '#1B263B';
                return (
                  <g key={atom.id} pointerEvents="none">
                    <circle cx={atom.x} cy={atom.y} r={r} fill={fill} stroke={stroke} strokeWidth="2" />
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
          </div>

          {/* Cột phải: Bảng tra E_b & Bộ cộng dồn thời gian thực */}
          <div className="lg:col-span-5 space-y-3 min-w-0 box-border">
            <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
              <div className="px-3.5 py-2 bg-[#1B263B] text-white text-xs font-bold flex flex-wrap items-center justify-between gap-2">
                <span>Bảng tra E<sub>b</sub> ({mol.shortName})</span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    data-testid="eb-edit-table-btn"
                    onClick={() => {
                      setIsEditingTable((v) => !v);
                      playSound('click', soundEnabled);
                    }}
                    className={`px-2 py-0.5 rounded-lg text-xs font-bold cursor-pointer transition ${
                      isEditingTable
                        ? 'bg-[#E84A27] text-white'
                        : 'bg-white/15 hover:bg-white/25 text-white'
                    }`}
                  >
                    🔧 Chỉnh bảng số E<sub>b</sub>
                  </button>
                  {(isEditingTable || hasCustomEnergy) && (
                    <button
                      type="button"
                      data-testid="eb-reset-table-btn"
                      onClick={handleResetDefaultEnergies}
                      className="px-2 py-0.5 rounded-lg text-xs font-bold bg-amber-400 text-[#1B263B] hover:bg-amber-300 cursor-pointer transition"
                    >
                      ↺ Mặc định
                    </button>
                  )}
                </div>
              </div>
              <div className="divide-y divide-slate-100">
                {summary.rows.map((row) => {
                  const isFull = row.pickedCount === row.expectedCount;
                  return (
                    <div
                      key={row.type}
                      className="w-full px-3.5 py-2 text-left text-xs flex items-center justify-between gap-2 hover:bg-slate-50 transition"
                    >
                      <button
                        type="button"
                        onClick={() => toggleBondTypeGroup(row.type)}
                        className="flex items-center gap-2 min-w-0 cursor-pointer text-left flex-1"
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: BOND_COLOR_MAP[row.type] || '#1B263B' }}
                        />
                        <span className="font-bold font-mono text-[#1B263B]">{row.type}</span>
                        {!isEditingTable && (
                          <span className="text-slate-600 font-mono tabular-nums">({row.energy} kJ/mol)</span>
                        )}
                      </button>

                      {isEditingTable && (
                        <input
                          type="number"
                          min="1"
                          step="1"
                          aria-label={`Sửa E_b của ${row.type}`}
                          data-testid={`eb-table-input-${row.type}`}
                          value={row.energy}
                          onChange={(e) => handleEditBondEnergy(row.type, e.target.value)}
                          className="w-20 rounded-lg border border-orange-300 bg-orange-50 px-2 py-1 text-xs font-bold font-mono text-[#1B263B] tabular-nums focus:outline-none focus:border-[#E84A27]"
                        />
                      )}

                      <button
                        type="button"
                        onClick={() => toggleBondTypeGroup(row.type)}
                        className="flex items-center gap-2 shrink-0 font-mono tabular-nums cursor-pointer"
                      >
                        <span
                          className={`px-2 py-0.5 rounded-md font-bold ${
                            isFull ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {row.pickedCount} nét
                        </span>
                        <span className="font-bold text-[#1B263B] w-14 text-right">{row.subtotal}</span>
                      </button>
                    </div>
                  );
                })}
              </div>
              <div className="px-3.5 py-2.5 bg-[#F4F6F9] border-t border-slate-200 flex items-center justify-between">
                <span className="text-xs font-bold text-[#1B263B]">Tổng E<sub>b</sub> đã cộng:</span>
                <span
                  data-testid="eb-live-total"
                  className="text-lg font-bold font-mono text-[#E84A27] tabular-nums"
                >
                  {summary.total} kJ/mol
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="eb-manual-total-input" className="text-xs font-bold text-[#1B263B]">
                📝 Nhập tổng E<sub>b</sub> (kJ/mol):
              </label>
              <input
                id="eb-manual-total-input"
                type="number"
                min="0"
                step="1"
                data-testid="eb-manual-total-input"
                value={manualTotalInput}
                onChange={(e) => {
                  setManualTotalInput(e.target.value);
                  setCheckResult(null);
                }}
                placeholder="Tùy chọn (tự tính & nhập)..."
                className="flex-1 min-w-[140px] rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-sm font-bold font-mono text-[#1B263B] tabular-nums focus:bg-white focus:outline-none focus:border-[#E84A27]"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                variant="primary"
                size="md"
                data-testid="eb-check-btn"
                onClick={handleCheck}
                leftIcon={<Check className="w-4 h-4" />}
              >
                Kiểm tra tổng E<sub>b</sub>
              </Button>
              <Button
                variant="secondary"
                size="md"
                data-testid="eb-reset-btn"
                onClick={() => {
                  setSelectedBondIds(new Set());
                  setManualTotalInput('');
                  setCheckResult(null);
                  playSound('click', soundEnabled);
                }}
                leftIcon={<RotateCcw className="w-4 h-4" />}
              >
                Đặt lại
              </Button>
              {teacherMode && (
                <Button
                  variant="amber"
                  size="md"
                  data-testid="eb-solve-btn"
                  onClick={handleTeacherSolve}
                  leftIcon={<Eye className="w-4 h-4" />}
                >
                  Đáp án mẫu (GV)
                </Button>
              )}
            </div>

            {checkResult && (
              <div
                data-testid="eb-feedback"
                className={`rounded-xl border p-3 text-xs sm:text-sm space-y-1 ${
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
                  <span><ChemText text={checkResult.msg} /></span>
                </div>
                {!checkResult.incomplete && (
                  <div className="text-xs font-semibold pt-1 border-t border-slate-200/70">
                    Bẫy hay gặp: {mol.trapNote}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
        )}
      </Card>

      {/* PHẦN 2: KHỐI MINI NGOẠI LỆ E_b HALOGEN (X–X) + 2 CÂU BẪY NHANH */}
      <Card padding="md" className="space-y-3.5" data-testid="halogen-eb-anomaly-card">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Sparkles className="w-4 h-4 text-[#E84A27] shrink-0" />
            <h4 className="text-sm sm:text-base font-bold text-[#1B263B]">
              Ngoại lệ E<sub>b</sub> Halogen (X–X): Vì sao E<sub>b</sub>(F–F) lại nhỏ hơn Cl–Cl?
            </h4>
          </div>
          <Chip tone="hint">Cl–Cl (243) &gt; Br–Br (193) &gt; F–F (159) &gt; I–I (151)</Chip>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center min-w-0">
          {/* Biểu đồ cột E_b */}
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-[#F4F6F9] p-3.5 space-y-2.5 min-w-0 box-border">
            {HALOGEN_EB_SERIES.map((item) => {
              const pct = Math.round((item.eb / 260) * 100);
              return (
                <div key={item.id} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold font-mono text-[#1B263B]">{item.bond}</span>
                    <span className="font-mono font-bold text-[#1B263B] tabular-nums">
                      {item.eb} kJ/mol <span className="font-sans font-normal text-slate-600">· <ChemText text={item.note} /></span>
                    </span>
                  </div>
                  <div className="w-full h-3 rounded-full bg-white border border-slate-200 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        item.isAnomaly
                          ? 'bg-[#E84A27]'
                          : item.isPeak
                          ? 'bg-emerald-600'
                          : 'bg-[#1B263B]'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Hình SVG minh họa F–F với ĐỦ 3 cặp electron riêng mỗi F đẩy nhau mạnh */}
          <div className="lg:col-span-5 rounded-2xl border border-amber-200 bg-amber-50/50 p-3 space-y-2 min-w-0 box-border">
            <svg
              viewBox="0 0 340 162"
              data-testid="ff-lone-pair-svg"
              className="w-full h-auto bg-white rounded-xl border border-amber-200 select-none"
              role="img"
              aria-label="Minh họa 2 nguyên tử F bán kính nhỏ, mỗi F có đủ 3 cặp electron riêng đẩy nhau mạnh"
              fontFamily="Inter, system-ui, sans-serif"
            >
              <BondStick x1={116} y1={80} x2={224} y2={80} width={5.5} />
              <AtomBall x={116} y={80} r={22} element="F" label="F" fontSize={15} />
              <AtomBall x={224} y={80} r={22} element="F" label="F" fontSize={15} />

              {/* ĐỦ 3 cặp electron riêng trên nguyên tử F trái (trên, dưới, trái) */}
              <g data-lone-pairs-atom="F-left">
                <ElectronDot x={110} y={48} r={4} fill={CHEM_INK.cam} />
                <ElectronDot x={122} y={48} r={4} fill={CHEM_INK.cam} />
                <ElectronDot x={110} y={112} r={4} fill={CHEM_INK.cam} />
                <ElectronDot x={122} y={112} r={4} fill={CHEM_INK.cam} />
                <ElectronDot x={84} y={74} r={4} fill={CHEM_INK.cam} />
                <ElectronDot x={84} y={86} r={4} fill={CHEM_INK.cam} />
              </g>

              {/* ĐỦ 3 cặp electron riêng trên nguyên tử F phải (trên, dưới, phải) */}
              <g data-lone-pairs-atom="F-right">
                <ElectronDot x={218} y={48} r={4} fill={CHEM_INK.cam} />
                <ElectronDot x={230} y={48} r={4} fill={CHEM_INK.cam} />
                <ElectronDot x={218} y={112} r={4} fill={CHEM_INK.cam} />
                <ElectronDot x={230} y={112} r={4} fill={CHEM_INK.cam} />
                <ElectronDot x={256} y={74} r={4} fill={CHEM_INK.cam} />
                <ElectronDot x={256} y={86} r={4} fill={CHEM_INK.cam} />
              </g>

              {/* Mũi tên đẩy giữa các cặp electron riêng trên và dưới */}
              <path d="M 134 48 H 206" stroke={CHEM_INK.cam} strokeWidth="2" strokeDasharray="4 3" />
              <path d="M 134 112 H 206" stroke={CHEM_INK.cam} strokeWidth="2" strokeDasharray="4 3" />

              <ChemSvgLabel x={170} y={24} size={13.5} weight={700} fill={CHEM_INK.cam}>
                ↔ 3 cặp e riêng mỗi F đẩy nhau mạnh
              </ChemSvgLabel>
              <ChemSvgLabel x={170} y={148} size={13.5} weight={700}>
                F nhỏ → F–F (159) yếu hơn Cl–Cl (243)
              </ChemSvgLabel>
            </svg>
          </div>
        </div>

        {/* 2 Câu hỏi kiểm tra nhanh */}
        <div
          className="grid gap-3 min-w-0 box-border"
          style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))' }}
        >
          {HALOGEN_EB_QUESTIONS.map((q, idx) => {
            const val = halAnswers[q.id];
            const res = halChecks[q.id];
            return (
              <div
                key={q.id}
                className="min-w-0 box-border rounded-xl border border-slate-200 bg-[#F4F6F9] p-3.5 space-y-2.5"
              >
                <div className="text-xs sm:text-sm font-bold text-[#1B263B]">
                  Câu nhanh {idx + 1}. <ChemText text={q.prompt} />
                </div>

                {q.type === 'tf' ? (
                  <div className="flex flex-wrap gap-2">
                    {[
                      { v: true, label: 'Đúng' },
                      { v: false, label: 'Sai' },
                    ].map((opt) => (
                      <button
                        key={String(opt.v)}
                        type="button"
                        onClick={() => {
                          setHalAnswers((p) => ({ ...p, [q.id]: opt.v }));
                          setHalChecks((p) => ({ ...p, [q.id]: null }));
                          playSound('click', soundEnabled);
                        }}
                        className={`px-4 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer transition ${
                          val === opt.v
                            ? 'bg-[#1B263B] text-white border-[#1B263B]'
                            : 'bg-white text-[#1B263B] border-slate-200 hover:border-[#E84A27]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    {q.options.map((opt, optIdx) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          setHalAnswers((p) => ({ ...p, [q.id]: optIdx }));
                          setHalChecks((p) => ({ ...p, [q.id]: null }));
                          playSound('click', soundEnabled);
                        }}
                        className={`w-full text-left px-3 py-2 rounded-xl border text-xs font-semibold cursor-pointer transition ${
                          val === optIdx
                            ? 'bg-[#1B263B] text-white border-[#1B263B]'
                            : 'bg-white text-[#1B263B] border-slate-200 hover:border-[#E84A27]'
                        }`}
                      >
                        <ChemText text={opt} />
                      </button>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap gap-2">
                  <Button variant="primary" size="sm" onClick={() => handleCheckHalogenQ(q)}>
                    Kiểm tra
                  </Button>
                  {teacherMode && (
                    <Button
                      variant="amber"
                      size="sm"
                      onClick={() => {
                        setHalAnswers((p) => ({ ...p, [q.id]: q.type === 'choice' ? q.ans : q.isTrue }));
                        setHalChecks((p) => ({ ...p, [q.id]: { ok: true, msg: `Đáp án (GV): ${q.explain}` } }));
                        playSound('snap', soundEnabled);
                      }}
                    >
                      Hiện đáp án (GV)
                    </Button>
                  )}
                </div>

                {res && (
                  <div
                    className={`rounded-xl border p-2.5 text-xs font-semibold ${
                      res.incomplete
                        ? 'bg-amber-50 border-amber-200 text-amber-900'
                        : res.ok
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : 'bg-red-50 border-red-200 text-red-900'
                    }`}
                  >
                    {res.msg}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Card>

      {/* PHẦN 3: KHỐI MINI SO SÁNH BẬC LIÊN KẾT (ĐƠN – ĐÔI – BA) */}
      <Card padding="md" className="space-y-3" data-testid="bond-order-eb-card">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Chip tone="hint">Độ bền &amp; Bậc liên kết</Chip>
            <h4 className="text-sm sm:text-base font-bold text-[#1B263B]">
              So sánh bậc liên kết (Đơn – Đôi – Ba): C–C, C=C, C≡C &amp; N≡N
            </h4>
          </div>
          <span className="text-xs font-mono font-bold text-[#1B263B]">
            346 &lt; 612 &lt; 839 &lt; 945 kJ/mol
          </span>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-[#F4F6F9] p-3.5 space-y-2.5 min-w-0 box-border">
          {BOND_ORDER_EB_COMPARISON.map((row) => {
            const pct = Math.round((row.eb / 1000) * 100);
            return (
              <div key={row.id} className="space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-bold font-mono text-[#1B263B]">
                    {row.bond} <span className="font-sans font-semibold text-slate-600">({row.orderLabel})</span>
                  </span>
                  <span className="font-mono font-bold text-[#E84A27] tabular-nums">
                    {row.eb} kJ/mol <span className="font-sans font-normal text-slate-600">· {row.note}</span>
                  </span>
                </div>
                <div className="w-full h-3 rounded-full bg-white border border-slate-200 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      row.id === 'bo_nn3' ? 'bg-emerald-600' : row.id === 'bo_cc3' ? 'bg-[#E84A27]' : 'bg-[#1B263B]'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div
          className="grid gap-2.5 min-w-0 box-border text-xs"
          style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))' }}
        >
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 font-semibold text-amber-950">
            (1) <b>E<sub>b</sub>(C=C) = 612 &lt; 2 × 346 = 692 kJ/mol</b> vì liên kết π (xen phủ bên) kém bền hơn liên kết σ (xen phủ trục).
          </div>
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 font-semibold text-emerald-950">
            (2) <b>N≡N cực bền (945 kJ/mol)</b> nên phân tử N<sub>2</sub> rất trơ về mặt hóa học ở điều kiện thường dù sôi rất thấp ở <b>−196 °C</b>.
          </div>
        </div>
      </Card>

      {/* PHẦN 4: ĐỒ THỊ THẾ NĂNG LIÊN KẾT H2 & MỐI LIÊN HỆ ĐỘ DÀI – ĐỘ BỀN */}
      <Card padding="md" className="space-y-3" data-testid="h2-potential-curve-card">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Chip tone="navy">Đồ thị thế năng</Chip>
            <h4 className="text-sm sm:text-base font-bold text-[#1B263B]">
              Đồ thị thế năng liên kết H<sub>2</sub> &amp; Quy luật độ dài – độ bền liên kết
            </h4>
          </div>
          <span className="text-xs font-semibold text-slate-600">
            Liên kết càng ngắn → càng bền
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-7 space-y-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-3">
              {(() => {
                // Đường thế năng Morse trơn liên tục (không gãy khúc ở bên phải):
                // E(r) = D * (1 - exp(-a*(r - r0)))^2 - D, với r0 = 74 pm, D = 432 kJ/mol
                const xOfR = (r) => 66 + (r / 270) * 372; // r=74 -> x=168
                const yOfE = (E) => 92 - (E / 432) * 84;  // E=0 -> y=92, E=-432 -> y=176
                const a = 0.022;
                const pts = [];
                for (let r = 38; r <= 270; r += 3) {
                  const u = 1 - Math.exp(-a * (r - 74));
                  const E = 432 * (u * u - 1);
                  const y = yOfE(E);
                  if (y >= 26) {
                    pts.push(`${xOfR(r).toFixed(1)},${y.toFixed(1)}`);
                  }
                }
                const smoothMorseD = `M ${pts.join(' L ')}`;
                const r0X = xOfR(74);
                const minY = yOfE(-432);

                return (
                  <svg
                    viewBox="0 0 470 242"
                    data-testid="h2-potential-curve-svg"
                    className="w-full h-auto"
                    role="img"
                    aria-label="Đồ thị thế năng liên kết phân tử H2 mượt theo hàm Morse với r0 = 74 pm và E = -432 kJ/mol"
                    fontFamily="Inter, system-ui, sans-serif"
                  >
                    {/* Đường mốc E = 0 */}
                    <line x1="66" y1="92" x2="444" y2="92" stroke="#94A3B8" strokeWidth="1.4" strokeDasharray="4 4" />
                    {/* Trục tung & trục hoành */}
                    <line x1="66" y1="22" x2="66" y2="206" stroke={CHEM_INK.navy} strokeWidth="2" />
                    <polygon points="66,14 61,24 71,24" fill={CHEM_INK.navy} />
                    <line x1="66" y1="92" x2="448" y2="92" stroke={CHEM_INK.navy} strokeWidth="1.8" />
                    <polygon points="456,92 446,87 446,97" fill={CHEM_INK.navy} />

                    {/* Nhãn trục dời hẳn sang khoảng trống không đè đường cong */}
                    <ChemSvgLabel x={78} y={24} anchor="start" size={14} weight={800}>
                      E (kJ/mol)
                    </ChemSvgLabel>
                    <ChemSvgLabel x={56} y={97} anchor="end" size={13.5} weight={700} fill={CHEM_INK.phu}>
                      0
                    </ChemSvgLabel>
                    <ChemSvgLabel x={346} y={114} size={13.5} weight={700}>
                      Khoảng cách 2 hạt nhân H (pm)
                    </ChemSvgLabel>

                    {/* Đường cong thế năng H2 mượt theo thế Morse */}
                    <path
                      d={smoothMorseD}
                      fill="none"
                      stroke={CHEM_INK.cam}
                      strokeWidth="3.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      data-morse-curve="true"
                    />

                    {/* Đường gióng đáy thế năng */}
                    <line x1={r0X} y1="92" x2={r0X} y2={minY} stroke={CHEM_INK.xanh} strokeWidth="1.6" strokeDasharray="4 3" />
                    <line x1="66" y1={minY} x2={r0X} y2={minY} stroke={CHEM_INK.xanh} strokeWidth="1.6" strokeDasharray="4 3" />
                    <circle cx={r0X} cy={minY} r="5.5" fill={CHEM_INK.cam} stroke="#FFFFFF" strokeWidth="2" />

                    {/* Giá trị r0 và E */}
                    <ChemSvgLabel x={r0X} y={82} size={14} weight={800} fill={CHEM_INK.xanh}>
                      r₀ = 74 pm
                    </ChemSvgLabel>
                    <ChemSvgLabel x={58} y={minY + 5} anchor="end" size={14} weight={800} fill={CHEM_INK.cam}>
                      −432
                    </ChemSvgLabel>

                    {/* Chú thích 3 vùng vừa khít hộp, không tràn viền */}
                    <rect x="118" y="30" width="186" height="26" rx="8" fill="#FEF2F2" stroke="#FCA5A5" strokeWidth="1.2" />
                    <ChemSvgLabel x={211} y={48} size={13.5} weight={700} fill="#B91C1C">
                      Lực đẩy 2 hạt nhân lớn
                    </ChemSvgLabel>

                    <rect x="150" y="192" width="268" height="30" rx="8" fill="#ECFDF5" stroke="#6EE7B7" strokeWidth="1.2" />
                    <ChemSvgLabel x={284} y={211} size={13.5} weight={700} fill={CHEM_INK.la}>
                      Đáy bền nhất: E = −432 kJ/mol
                    </ChemSvgLabel>

                    <rect x="282" y="54" width="182" height="28" rx="8" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.2" />
                    <ChemSvgLabel x={373} y={73} size={13.5} weight={700} fill={CHEM_INK.phu}>
                      2 nguyên tử H tách xa
                    </ChemSvgLabel>
                  </svg>
                );
              })()}
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-[13.5px] text-slate-700 leading-relaxed">
              Đáy đường cong ứng với độ dài liên kết bền nhất <b>r<sub>0</sub> = 74 pm</b> (năng lượng thấp nhất −432 kJ/mol); khi 2 hạt nhân tiến gần hơn nữa, lực đẩy tĩnh điện giữa hai hạt nhân tăng vọt.
            </div>
          </div>

          <div className="lg:col-span-5 space-y-2.5">
            <div className="text-sm font-bold text-[#1B263B]">
              Bảng đối chiếu độ dài và năng lượng liên kết Carbon – Carbon (chuẩn KNTT):
            </div>
            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
              <table className="w-full text-sm text-left border-collapse">
                <thead>
                  <tr className="bg-slate-100 text-[#1B263B] text-xs">
                    <th className="p-2.5 font-extrabold">Liên kết</th>
                    <th className="p-2.5 font-extrabold">Độ dài (pm)</th>
                    <th className="p-2.5 font-extrabold">E<sub>b</sub> (kJ/mol)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-semibold text-slate-700">
                  <tr>
                    <td className="p-2.5 font-mono font-black text-[#1B263B]">C–C</td>
                    <td className="p-2.5 tabular-nums">154 pm</td>
                    <td className="p-2.5 tabular-nums text-[#E84A27] font-bold">346</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-mono font-black text-[#1B263B]">C=C</td>
                    <td className="p-2.5 tabular-nums">134 pm</td>
                    <td className="p-2.5 tabular-nums text-[#E84A27] font-bold">612</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-mono font-black text-[#1B263B]">C≡C</td>
                    <td className="p-2.5 tabular-nums">120 pm</td>
                    <td className="p-2.5 tabular-nums text-[#E84A27] font-bold">839</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-sm text-amber-950 leading-relaxed">
              <b>Ghi nhớ:</b> Khi số liên kết giữa hai nguyên tử tăng (đơn → đôi → ba), khoảng cách hạt nhân ngắn lại, độ dài liên kết giảm và năng lượng liên kết tăng mạnh → <b>liên kết càng ngắn thì càng bền</b>.
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
