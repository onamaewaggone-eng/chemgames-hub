import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Check,
  ArrowRight,
  Eye,
  RotateCcw,
  Plus,
  Minus,
  Sparkles,
  BookOpen,
  Filter,
  AlertTriangle,
  GraduationCap,
  Box,
  CheckCircle2,
  XCircle,
  ChevronDown,
  HelpCircle,
} from '../Icons';
import { Button, Card, Chip, Tabs, FeedbackBanner, HintBox } from '../shared/UiKit';
import ThanhCau from '../shared/ThanhCau';
import { useLuuBaiLam } from '../../utils/luuBaiLam';
import ChemText from '../shared/ChemText';
import KhungToanManHinh, { NutToanManHinh } from '../shared/KhungToanManHinh';
import { TeacherPanel, EmptyFilterState, GameHUD, QuickGuideCard } from '../SharedUI';
import CurriculumFilterBar, { useCurriculumFilter } from '../CurriculumFilterBar';
import SandboxModeBar from '../shared/SandboxModeBar';
import { useReportWorksheetItems, useTeacherSessionInfo } from '../../utils/worksheetContext';
import { analyzeVsepr } from '../../utils/chemEngine';
import { ZoomableSvgFrame } from '../shared/ZoomableSvg';
import InlineChem3DCanvas from '../shared/InlineChem3DCanvas';
import HybridLessonPanel from './HybridLessonPanel';
import OrbitalOverlapBasicPanel from './OrbitalOverlapBasicPanel';
import SigmaPiCounterPanel from './SigmaPiCounterPanel';
import BondEnergyPanel from './BondEnergyPanel';
import Chem3DViewerModal from '../Chem3DViewerModal';
import { getChem3DModelById } from '../../data/chem3dCatalog';
import { resolveItem3DModel } from '../../utils/chem3dMapper';
import {
  HybridAtomicSvgContent,
  MoleculeHybridOverlapSvgContent,
  CollisionOrbitalSvgContent,
  VseprMoleculeSvgContent,
} from './HybridSvgDiagrams';
import {
  HYB_FILTER_TREE,
  VSEPR_GEOM_OPTIONS,
  VSEPR_BOND_OPTIONS,
  VSEPR_SP3_COMPARISON,
  VSEPR_QUICK_TABLE,
} from '../../data/hybridizationData';
import { playSound, useGameTimer, getChapterLabel } from '../../utils/helpers';
import { useIsNarrowViewport } from '../../utils/useIsNarrowViewport';
import { useIsStudentView } from '../../utils/worksheetContext';
import { useStudentTheoryState, renderStudentTheoryDrawer, StudentStickyActionBar, formatShortChapterLabel } from '../shared/StudentMinimalUI';
import { duocXemDapAn, coTheHienBayHayNham } from '../../utils/xemDapAn';
import { FEATURES, formatPointsSuffix, formatAlreadyScoredNote } from '../../config/features';

const ALL_SUB_IDS = HYB_FILTER_TREE.flatMap((g) => g.children.map((c) => c.id));

const TRIPLE_LAYER_TABS = [
  { id: 'all', label: 'Tất cả' },
  { id: 'sigma', label: '1. Lõi σ' },
  { id: 'pi1', label: '2. Lớp π₁ (trên–dưới)' },
  { id: 'pi2', label: '3. Lớp π₂ (trước–sau)' },
];

// Checkbox 3 trạng thái (checked / unchecked / indeterminate)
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
      className="w-4 h-4 rounded accent-[#1B263B] cursor-pointer shrink-0"
    />
  );
}

const HYBRID_KEY_TO_3D_ID = {
  BeCl2: 'hyb_sp_becl2',
  C2H2: 'hyb_sp_c2h2',
  HCN: 'hyb_sp_c2h2',
  CO2: 'hyb_sp_co2',
  CS2: 'hyb_sp_co2',
  BF3: 'hyb_sp2_bf3',
  SO3: 'hyb_sp2_bf3',
  C2H4: 'hyb_sp2_c2h4',
  HCHO: 'hyb_sp2_c2h4',
  C6H6: 'hyb_sp2_c6h6',
  SO2: 'hyb_sp2_so2',
  CH4: 'hyb_sp3_ch4',
  'NH4+': 'hyb_sp3_ch4',
  CH3OH: 'hyb_sp3_ch4',
  NH3: 'hyb_sp3_nh3',
  H2O: 'hyb_sp3_h2o',
  SCl2: 'hyb_sp3_h2o',
};

function resolveHybrid3DModel(keyOrObj, fallbackItem = null) {
  if (keyOrObj && typeof keyOrObj === 'object' && keyOrObj.id) {
    return getChem3DModelById(keyOrObj.id) || keyOrObj;
  }
  if (typeof keyOrObj === 'string' && keyOrObj) {
    const direct = getChem3DModelById(keyOrObj) || getChem3DModelById(HYBRID_KEY_TO_3D_ID[keyOrObj]);
    if (direct) return direct;
  }
  if (fallbackItem) {
    const k = fallbackItem.vseprKey || fallbackItem.molKey;
    if (k && HYBRID_KEY_TO_3D_ID[k]) {
      const m = getChem3DModelById(HYBRID_KEY_TO_3D_ID[k]);
      if (m) return m;
    }
    return resolveItem3DModel(fallbackItem);
  }
  return getChem3DModelById('hyb_sp3_ch4');
}

// Bảng dựng nhanh VSEPR dành cho Chế độ Giáo viên
function TeacherVseprQuickBuilder({ soundEnabled, onOpen3DModel }) {
  const [bp, setBp] = useState(2);
  const [lp, setLp] = useState(2);

  // Tự động điều chỉnh LP hợp lệ để tổng vùng electron SN = BP + LP ∈ {2, 3, 4}
  const maxAllowedLp = Math.min(2, 4 - bp);
  const effLp = Math.min(lp, maxAllowedLp);
  const entry =
    VSEPR_QUICK_TABLE.find((r) => r.bp === bp && r.lp === effLp) || VSEPR_QUICK_TABLE[0];

  return (
    <div
      data-testid="teacher-vsepr-builder"
      className="bg-amber-50 border border-amber-200 rounded-2xl p-4 space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-amber-950 font-bold text-sm">
          <GraduationCap className="w-4 h-4 text-amber-700" />
          <span>Bảng dựng nhanh VSEPR (Chế độ GV)</span>
        </div>
        <Chip tone="navy" className="font-mono">
          SN = {bp} + {effLp} = {entry.sn} → Lai hóa {entry.hyb}
        </Chip>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
        <div className="lg:col-span-7 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="bg-white rounded-xl p-3 border border-amber-200 space-y-1.5">
              <div className="text-xs font-bold text-slate-700">Số nhánh liên kết (BP: 2–4)</div>
              <div className="flex gap-1.5">
                {[2, 3, 4].map((v) => (
                  <button
                    key={v}
                    type="button"
                    data-testid={`vsepr-builder-bp-${v}`}
                    onClick={() => {
                      setBp(v);
                      if (lp > 4 - v) setLp(Math.max(0, 4 - v));
                      playSound('click', soundEnabled);
                    }}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-mono border cursor-pointer transition ${
                      bp === v
                        ? 'bg-[#1B263B] text-white border-[#1B263B] font-bold'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100 font-semibold'
                    }`}
                  >
                    {v} nhánh σ
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-xl p-3 border border-amber-200 space-y-1.5">
              <div className="text-xs font-bold text-slate-700">Số cặp e tự do (LP: 0–2)</div>
              <div className="flex gap-1.5">
                {[0, 1, 2].map((v) => {
                  const disabled = bp + v > 4;
                  return (
                    <button
                      key={v}
                      type="button"
                      disabled={disabled}
                      data-testid={`vsepr-builder-lp-${v}`}
                      onClick={() => {
                        setLp(v);
                        playSound('click', soundEnabled);
                      }}
                      className={`flex-1 py-1.5 rounded-lg text-xs font-mono border cursor-pointer transition disabled:opacity-40 disabled:cursor-not-allowed ${
                        effLp === v
                          ? 'bg-[#1B263B] text-white border-[#1B263B] font-bold'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100 font-semibold'
                      }`}
                    >
                      {v} cặp e
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-3.5 border border-amber-200 space-y-1.5 text-xs text-slate-800">
            <div className="flex flex-wrap gap-2 items-center">
              <Chip tone="navy">
                Lai hóa: <span className="font-mono">{entry.hyb}</span>
              </Chip>
              <Chip tone="ok">Hình học phân tử: {entry.molGeom}</Chip>
              <Chip tone="hint">
                Góc chuẩn: <span className="font-mono">{entry.angle}</span>
              </Chip>
            </div>
            <div>
              <b>Ví dụ tiêu biểu:</b> <span className="font-mono">{entry.examples}</span>
            </div>
            <p className="text-slate-600 leading-relaxed">{entry.note}</p>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-2">
          <InlineChem3DCanvas
            modelId={HYBRID_KEY_TO_3D_ID[entry.vseprKey] || 'hyb_sp3_ch4'}
            testId="vsepr-builder-svg"
            heightClass="h-[320px] sm:h-[360px]"
            caption={`Mô hình 3D VSEPR: ${entry.molGeom} (${entry.angle}) · ${entry.examples}`}
            onOpen3D={onOpen3DModel ? () => onOpen3DModel(entry.vseprKey) : undefined}
          />
          {onOpen3DModel && (
            <Button
              variant="navy"
              size="sm"
              data-testid="vsepr-builder-open-3d-btn"
              onClick={() => onOpen3DModel(entry.vseprKey)}
              leftIcon={<Box className="w-3.5 h-3.5 shrink-0" />}
              className="w-full"
            >
              <span>Mở sân khấu 3D</span>
              <span className="font-mono">
                {entry.vseprKey} ({entry.angle})
              </span>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------- GAME: XEN PHỦ ORBITAL & LAI HÓA (DESIGN SYSTEM v5.0 + VECTOR ZOOM/PAN) ---------- */
export default function HybridizationGame({
  items,
  onScore,
  soundEnabled,
  teacherMode,
  globalStreak,
  onResetFilter,
  gradeFilter = '10',
  initialTab = 'basic_overlap',
  onTheoryViewChange,
}) {
  const {
    filteredItems: curriculumItems,
    resetCurriculumFilter,
    filterProps,
  } = useCurriculumFilter(items, { gradeFilter, reportWorksheet: false });

  const isStudentView = useIsStudentView();
  const isNarrow = useIsNarrowViewport();
  const studentTheoryState = useStudentTheoryState();
  const [sectionTab, setSectionTab] = useState(() => (isStudentView ? 'practice' : initialTab)); // 'basic_overlap' | 'basic_sigmapi' | 'basic_eb' | 'lesson' | 'practice' | 'sandbox'
  const [sbInputMode, setSbInputMode] = useState('mn'); // 'mn' | 'formula'
  const [sbM, setSbM] = useState(3);
  const [sbN, setSbN] = useState(1);
  const [sbFormula, setSbFormula] = useState('NH3');
  const [sbPredHyb, setSbPredHyb] = useState('');
  const [sbPredGeom, setSbPredGeom] = useState('');
  const [sbResult, setSbResult] = useState(null);
  const [sbShowHint, setSbShowHint] = useState(false);

  const [selectedSubs, setSelectedSubs] = useState(() => new Set(ALL_SUB_IDS));
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [idx, setIdx] = useState(0);
  const [localScore, setLocalScore] = useState(0);
  const [scoredIds, setScoredIds] = useState(() => new Set());
  const timer = useGameTimer(600);
  const { setRunning: setTimerRunning } = timer;
  const isTheoryTab = sectionTab === 'lesson';
  const [theoryFullscreen, setTheoryFullscreen] = useState(false);
  useEffect(() => {
    if (!isTheoryTab) setTheoryFullscreen(false);
  }, [isTheoryTab]);
  useEffect(() => {
    setTimerRunning(!isTheoryTab);
    onTheoryViewChange?.(isTheoryTab);
    return () => onTheoryViewChange?.(false);
  }, [isTheoryTab, setTimerRunning, onTheoryViewChange]);
  const dropdownRef = useRef(null);

  // Mode 1: Máy xay lai hóa
  const [blendS, setBlendS] = useState(0);
  const [blendP, setBlendP] = useState(0);
  const [blended, setBlended] = useState(null);
  const [shaking, setShaking] = useState(false);
  const [productTab, setProductTab] = useState('atomic'); // 'atomic' | 'molecular'
  const [molTabUnlocked, setMolTabUnlocked] = useState(false);

  // Mode 2: Máy va chạm orbital
  const [colAO1, setColAO1] = useState('');
  const [colAO2, setColAO2] = useState('');
  const [colBond, setColBond] = useState('');
  const [collided, setCollided] = useState(false);
  const [rotated90, setRotated90] = useState(false);
  const [tripleLayer, setTripleLayer] = useState('all');

  // Mode 3: Đếm σ – π
  const [cntSigma, setCntSigma] = useState(0);
  const [cntPi, setCntPi] = useState(0);
  const [highlightBonds, setHighlightBonds] = useState(false);

  // Mode 4: VSEPR & Góc liên kết
  const [aHyb, setAHyb] = useState('');
  const [aGeom, setAGeom] = useState('');
  const [aBonds, setABonds] = useState('');
  const [vseprRevealed, setVseprRevealed] = useState(false);
  const [sp3CompareKey, setSp3CompareKey] = useState(null);
  const [showVseprBuilder, setShowVseprBuilder] = useState(false);

  const [feedback, setFeedback] = useState(null);
  const [local3DModel, setLocal3DModel] = useState(null);
  const teacherSession = useTeacherSessionInfo();

  const handleOpen3DModel = (keyOrObj, fallbackItem = null) => {
    const resolved = resolveHybrid3DModel(keyOrObj, fallbackItem);
    if (!resolved) return;
    playSound('click', soundEnabled);
    if (teacherSession?.onOpenChem3D) {
      teacherSession.onOpenChem3D(resolved);
    } else {
      setLocal3DModel(resolved);
    }
  };

  useEffect(() => {
    const onDocClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const subCounts = useMemo(() => {
    const map = {};
    curriculumItems.forEach((it) => {
      const k = it.subCategory || it.mode;
      map[k] = (map[k] || 0) + 1;
    });
    return map;
  }, [curriculumItems]);

  const filteredItems = useMemo(() => {
    const base = curriculumItems.filter((it) => selectedSubs.has(it.subCategory));
    if (shuffleSeed === 0) return base;
    const copy = [...base];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }, [curriculumItems, selectedSubs, shuffleSeed]);

  useReportWorksheetItems(filteredItems);

  const resetInputs = () => {
    setBlendS(0);
    setBlendP(0);
    setBlended(null);
    setShaking(false);
    setProductTab('atomic');
    setMolTabUnlocked(false);

    setColAO1('');
    setColAO2('');
    setColBond('');
    setCollided(false);
    setRotated90(false);
    setTripleLayer('all');

    setCntSigma(0);
    setCntPi(0);
    setHighlightBonds(false);

    setAHyb('');
    setAGeom('');
    setABonds('');
    setVseprRevealed(false);
    setSp3CompareKey(null);

    setFeedback(null);
  };

  const baiLam = useLuuBaiLam('hybridization', filteredItems);

  const filterKey = useMemo(
    () =>
      `${Array.from(selectedSubs).sort().join(',')}_${shuffleSeed}_${filteredItems.map((it) => it.id).join('|')}`,
    [selectedSubs, shuffleSeed, filteredItems],
  );

  const prevFilterKeyRef = useRef(null);
  useEffect(() => {
    const isInitial = prevFilterKeyRef.current === null;
    prevFilterKeyRef.current = filterKey;
    setIdx(isInitial ? baiLam.savedInitialIndex : 0);
  }, [filterKey]);

  const safeIdx = filteredItems.length > 0 ? Math.min(idx, filteredItems.length - 1) : 0;
  const itemForHydrate = filteredItems[safeIdx];
  const currentItemId = itemForHydrate?.id || '';

  const hydratedItemIdRef = useRef('');

  useEffect(() => {
    if (!currentItemId) return;
    baiLam.setLastPosition(currentItemId, safeIdx);
    const saved = baiLam.getSaved(currentItemId);
    if (saved) {
      setBlendS(saved.blendS ?? 0);
      setBlendP(saved.blendP ?? 0);
      setBlended(saved.blended ?? null);
      setShaking(false);
      setProductTab(saved.productTab ?? 'atomic');
      setMolTabUnlocked(Boolean(saved.molTabUnlocked));
      setColAO1(saved.colAO1 ?? '');
      setColAO2(saved.colAO2 ?? '');
      setColBond(saved.colBond ?? '');
      setCollided(Boolean(saved.collided));
      setRotated90(false);
      setTripleLayer('all');
      setCntSigma(saved.cntSigma ?? 0);
      setCntPi(saved.cntPi ?? 0);
      setHighlightBonds(Boolean(saved.highlightBonds));
      setAHyb(saved.aHyb ?? '');
      setAGeom(saved.aGeom ?? '');
      setABonds(saved.aBonds ?? '');
      setVseprRevealed(Boolean(saved.vseprRevealed));
      setFeedback(saved.feedback ?? null);
    } else {
      resetInputs();
    }
    hydratedItemIdRef.current = currentItemId;
  }, [currentItemId]);

  useEffect(() => {
    if (!currentItemId || hydratedItemIdRef.current !== currentItemId) return;
    const hasDraft =
      blendS > 0 || blendP > 0 || Boolean(blended) ||
      Boolean(colAO1 || colAO2 || colBond) || collided ||
      cntSigma > 0 || cntPi > 0 ||
      Boolean(aHyb || aGeom || aBonds) || vseprRevealed ||
      Boolean(feedback);
    if (!hasDraft && !baiLam.getSaved(currentItemId)) return;
    const result = feedback && !feedback.incomplete ? (feedback.ok ? 'dung' : 'sai') : null;
    baiLam.recordState(currentItemId, {
      blendS, blendP, blended, productTab, molTabUnlocked,
      colAO1, colAO2, colBond, collided,
      cntSigma, cntPi, highlightBonds,
      aHyb, aGeom, aBonds, vseprRevealed,
      feedback,
      result,
    });
  }, [
    currentItemId,
    blendS, blendP, blended, productTab, molTabUnlocked,
    colAO1, colAO2, colBond, collided,
    cntSigma, cntPi, highlightBonds,
    aHyb, aGeom, aBonds, vseprRevealed,
    feedback,
  ]);

  const dropdownSummary = useMemo(() => {
    if (selectedSubs.size === ALL_SUB_IDS.length) return `Tất cả (${filteredItems.length} bài)`;
    if (selectedSubs.size === 0) return 'Chưa chọn nội dung nào';
    if (selectedSubs.size === 1) {
      const onlyId = Array.from(selectedSubs)[0];
      for (const g of HYB_FILTER_TREE) {
        const c = g.children.find((x) => x.id === onlyId);
        if (c) return `${c.label} (${filteredItems.length} bài)`;
      }
    }
    return `Đã chọn ${selectedSubs.size}/${ALL_SUB_IDS.length} mục (${filteredItems.length} bài)`;
  }, [selectedSubs, filteredItems.length]);

  if (!items.length) return <EmptyFilterState onReset={onResetFilter} />;

  const toggleSub = (subId) => {
    playSound('click', soundEnabled);
    setSelectedSubs((prev) => {
      const next = new Set(prev);
      if (next.has(subId)) next.delete(subId);
      else next.add(subId);
      return next;
    });
  };

  const toggleGroup = (group) => {
    playSound('click', soundEnabled);
    const childIds = group.children.map((c) => c.id);
    setSelectedSubs((prev) => {
      const next = new Set(prev);
      const allOn = childIds.every((id) => next.has(id));
      childIds.forEach((id) => {
        if (allOn) next.delete(id);
        else next.add(id);
      });
      return next;
    });
  };

  const selectAllSubs = () => {
    playSound('click', soundEnabled);
    setSelectedSubs(new Set(ALL_SUB_IDS));
    resetCurriculumFilter();
  };

  const clearAllSubs = () => {
    playSound('click', soundEnabled);
    setSelectedSubs(new Set());
  };

  const item = filteredItems[safeIdx];

  const jump = (newIdx) => {
    const clamped = Math.max(0, Math.min(Number(newIdx) || 0, Math.max(0, filteredItems.length - 1)));
    setIdx(clamped);
  };

  const handleRedoCurrent = () => {
    if (item?.id) baiLam.clearState(item.id);
    resetInputs();
  };

  // Tự lưu trạng thái khi feedback hoàn tất thay đổi (hỗ trợ cả 4 chế độ blender/collision/sigmapi/vsepr)
  const recordHybridResult = (ok, fb, extra = {}) => {
    if (!item?.id) return;
    baiLam.recordState(item.id, {
      blendS, blendP, blended, productTab, molTabUnlocked,
      colAO1, colAO2, colBond, collided,
      cntSigma, cntPi, highlightBonds,
      aHyb, aGeom, aBonds, vseprRevealed,
      ...extra,
      feedback: fb,
      result: ok ? 'dung' : 'sai',
    });
  };

  // --- Handlers: Máy xay lai hóa ---
  const handleBlend = () => {
    if (!item) return;
    if (blendS === 0 && blendP === 0) {
      playSound('wrong', soundEnabled);
      return setFeedback({
        ok: false,
        incomplete: true,
        msg: 'Máy đang trống. Hãy bấm chọn AO s (quả cầu xanh) và AO p (hình số 8 đỏ) để cho vào máy trước.',
      });
    }
    setShaking(true);
    playSound('snap', soundEnabled);
    setTimeout(() => {
      setShaking(false);
      setBlended({ s: blendS, p: blendP });

      if (blendS === item.reqS && blendP === item.reqP) {
        playSound('correct', soundEnabled);
        setMolTabUnlocked(true);
        const alreadyScored = scoredIds.has(item.id);
        if (!alreadyScored) {
          setScoredIds((prev) => new Set(prev).add(item.id));
          if (FEATURES.scoring) setLocalScore((s) => s + 20);
        }
        onScore(alreadyScored ? 0 : 20, true, { id: item.id, topic: item.title, title: item.title });
        const fb = {
          ok: true,
          msg: `Chính xác. ${item.reqS} AO s + ${item.reqP} AO p → ${item.reqS + item.reqP} AO lai hóa ${item.targetHyb} (${item.targetGeom}, góc ${item.targetAngle}).${alreadyScored ? formatAlreadyScoredNote() : formatPointsSuffix(20)}`,
        };
        setFeedback(fb);
        recordHybridResult(true, fb, { blended: { s: blendS, p: blendP }, molTabUnlocked: true });
      } else {
        playSound('wrong', soundEnabled);
        setProductTab('atomic');
        setMolTabUnlocked(false);
        onScore(0, false, { id: item.id, topic: item.title, title: item.title });
        const madeLabel =
          blendS === 1 && blendP >= 1 && blendP <= 3
            ? `${1 + blendP} AO ${blendP === 1 ? 'sp' : blendP === 2 ? 'sp²' : 'sp³'}`
            : `${blendS} AO s + ${blendP} AO p`;
        const fb = {
          ok: false,
          msg: `Em tạo ra ${madeLabel}, nhưng ${item.targetAtom} trong ${item.formula} không lai hóa kiểu đó. Hãy đếm tổng số liên kết σ và cặp electron chưa liên kết quanh nguyên tử nhé.`,
        };
        setFeedback(fb);
        recordHybridResult(false, fb, { blended: { s: blendS, p: blendP }, molTabUnlocked: false, productTab: 'atomic' });
      }
    }, 220);
  };

  // --- Handlers: Máy va chạm orbital ---
  const handleCollide = () => {
    if (!item) return;
    if (!colAO1 || !colAO2 || !colBond) {
      playSound('wrong', soundEnabled);
      return setFeedback({
        ok: false,
        incomplete: true,
        msg: 'Hãy chọn đủ orbital của cả hai nguyên tử và loại liên kết (σ hoặc π) trước khi bấm Va chạm.',
      });
    }
    setCollided(true);
    setRotated90(false);
    if (colAO1 === item.reqAO1 && colAO2 === item.reqAO2 && colBond === item.reqBond) {
      playSound('correct', soundEnabled);
      const alreadyScored = scoredIds.has(item.id);
      if (!alreadyScored) {
        setScoredIds((prev) => new Set(prev).add(item.id));
        if (FEATURES.scoring) setLocalScore((s) => s + 20);
      }
      onScore(alreadyScored ? 0 : 20, true, { id: item.id, topic: item.title, title: item.title });
      const fb = {
        ok: true,
        msg: `Va chạm thành công. AO ${item.reqAO1} + AO ${item.reqAO2} → liên kết ${item.reqBond === 'sigma' ? 'σ (xen phủ trục)' : 'π (xen phủ bên)'} trong ${item.formula}.${alreadyScored ? formatAlreadyScoredNote() : formatPointsSuffix(20)}`,
      };
      setFeedback(fb);
      recordHybridResult(true, fb, { collided: true });
    } else {
      playSound('wrong', soundEnabled);
      onScore(0, false, { id: item.id, topic: item.title, title: item.title });
      const errs = [];
      if (colAO1 !== item.reqAO1) errs.push(`xem lại orbital chứa e độc thân của ${item.atom1.sym} (${item.atom1.config})`);
      if (colAO2 !== item.reqAO2) errs.push(`xem lại orbital chứa e độc thân của ${item.atom2.sym} (${item.atom2.config})`);
      if (colBond !== item.reqBond) errs.push('kiểu xen phủ chưa đúng (σ là xen phủ trục, π là xen phủ bên)');
      const fb = { ok: false, msg: `Chưa khớp: ${errs.join('; ')}.` };
      setFeedback(fb);
      recordHybridResult(false, fb, { collided: true });
    }
  };

  // --- Handlers: Đếm σ – π ---
  const handleCheckSigmaPi = () => {
    if (!item) return;
    if (cntSigma === item.sigma && cntPi === item.pi) {
      setHighlightBonds(true);
      playSound('correct', soundEnabled);
      const alreadyScored = scoredIds.has(item.id);
      if (!alreadyScored) {
        setScoredIds((prev) => new Set(prev).add(item.id));
        if (FEATURES.scoring) setLocalScore((s) => s + 15);
      }
      onScore(alreadyScored ? 0 : 15, true, { id: item.id, topic: item.title, title: item.title });
      const fb = {
        ok: true,
        msg: `Chính xác. ${item.formula} có đúng ${item.sigma} liên kết σ (tô xanh) và ${item.pi} liên kết π (tô đỏ).${alreadyScored ? formatAlreadyScoredNote() : formatPointsSuffix(15)}`,
      };
      setFeedback(fb);
      recordHybridResult(true, fb, { highlightBonds: true });
    } else {
      playSound('wrong', soundEnabled);
      onScore(0, false, { id: item.id, topic: item.title, title: item.title });
      const fb = {
        ok: false,
        msg: `Chưa đúng (bạn chọn ${cntSigma} σ và ${cntPi} π). Mẹo: Liên kết đơn = 1 σ; Đôi = 1 σ + 1 π; Ba = 1 σ + 2 π.`,
      };
      setFeedback(fb);
      recordHybridResult(false, fb);
    }
  };

  // --- Handlers: VSEPR ---
  const handleCheckVsepr = () => {
    if (!item) return;
    if (!aHyb || !aGeom || !aBonds) {
      playSound('wrong', soundEnabled);
      return setFeedback({
        ok: false,
        incomplete: true,
        msg: 'Hãy chọn đủ cả 3 ý (Trạng thái lai hóa, Hình học & góc liên kết, Tổng liên kết σ và π) trước khi kiểm tra.',
      });
    }
    if (aHyb === item.hyb && aGeom === item.geom && aBonds === item.bonds) {
      setVseprRevealed(true);
      setSp3CompareKey(null);
      playSound('correct', soundEnabled);
      const alreadyScored = scoredIds.has(item.id);
      if (!alreadyScored) {
        setScoredIds((prev) => new Set(prev).add(item.id));
        if (FEATURES.scoring) setLocalScore((s) => s + 20);
      }
      onScore(alreadyScored ? 0 : 20, true, { id: item.id, topic: item.title, title: item.title });
      const fb = {
        ok: true,
        msg: `Chính xác cả 3 ý cho ${item.formula}!${alreadyScored ? formatAlreadyScoredNote() : formatPointsSuffix(20)}`,
      };
      setFeedback(fb);
      recordHybridResult(true, fb, { vseprRevealed: true });
    } else {
      playSound('wrong', soundEnabled);
      onScore(0, false, { id: item.id, topic: item.title, title: item.title });
      const fb = {
        ok: false,
        msg: 'Có ít nhất 1 ý chưa đúng – kiểm tra lại trạng thái lai hóa, hình học góc liên kết hoặc tổng liên kết σ, π.',
      };
      setFeedback(fb);
      recordHybridResult(false, fb);
    }
  };

  const handleShowSample = () => {
    if (!item) return;
    playSound('snap', soundEnabled);
    if (item.mode === 'blender') {
      setBlendS(item.reqS);
      setBlendP(item.reqP);
      setBlended({ s: item.reqS, p: item.reqP });
      setMolTabUnlocked(true);
      setFeedback({
        ok: true,
        msg: `Đáp án mẫu: ${item.reqS} AO s + ${item.reqP} AO p → lai hóa ${item.targetHyb} (${item.targetGeom}, góc ${item.targetAngle}).`,
      });
    } else if (item.mode === 'collision') {
      setColAO1(item.reqAO1);
      setColAO2(item.reqAO2);
      setColBond(item.reqBond);
      setCollided(true);
      setRotated90(false);
      setFeedback({
        ok: true,
        msg: `Đáp án mẫu: ${item.atom1.sym} (AO ${item.reqAO1}) + ${item.atom2.sym} (AO ${item.reqAO2}) → ${item.reqBond === 'sigma' ? 'σ (xen phủ trục)' : 'π (xen phủ bên)'}.`,
      });
    } else if (item.mode === 'sigmapi') {
      setCntSigma(item.sigma);
      setCntPi(item.pi);
      setHighlightBonds(true);
      setFeedback({
        ok: true,
        msg: `Đáp án mẫu: ${item.sigma} liên kết σ (xanh dương) và ${item.pi} liên kết π (đỏ).`,
      });
    } else if (item.mode === 'vsepr') {
      setAHyb(item.hyb);
      setAGeom(item.geom);
      setABonds(item.bonds);
      setVseprRevealed(true);
      setSp3CompareKey(null);
      setFeedback({
        ok: true,
        msg: `Đáp án mẫu ${item.formula}: ${item.hyb} • ${item.geom} • ${item.bonds}.`,
      });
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

  // Nhãn sản phẩm chi tiết theo chuẩn A.2.2
  const blenderSummaryLabel = useMemo(() => {
    if (!blended || blended.s !== 1 || blended.p < 1 || blended.p > 3) return null;
    if (blended.p === 3) return '4 AO sp³ • 109,5° • Dư 0 AO p (chỉ tạo lk đơn σ)';
    if (blended.p === 2) return '3 AO sp² • 120° + 1 AO p⊥ dư (tạo 1 lk π)';
    return '2 AO sp • 180° + 2 AO p⊥ dư (tạo 2 lk π)';
  }, [blended]);

  const leftoverP = Math.max(0, 3 - blendP);
  const leftoverS = Math.max(0, 1 - blendS);

  // VSEPR đang hiển thị (hỗ trợ bấm thanh so sánh mini CH₄ → NH₃ → H₂O sau khi mở đáp án)
  const activeSp3Compare = sp3CompareKey
    ? VSEPR_SP3_COMPARISON.find((c) => c.vseprKey === sp3CompareKey)
    : null;
  const displayVseprKey = activeSp3Compare ? activeSp3Compare.vseprKey : item?.vseprKey || 'CH4';
  const displayVseprAngle = activeSp3Compare ? activeSp3Compare.angle : item?.angle || '109,5°';
  const showSp3MiniBar =
    item?.mode === 'vsepr' &&
    vseprRevealed &&
    ['CH4', 'NH3', 'H2O'].includes(item.vseprKey);

  const sbAnalysis = useMemo(
    () => (sbInputMode === 'formula' ? analyzeVsepr(sbFormula) : analyzeVsepr(sbM, sbN)),
    [sbInputMode, sbFormula, sbM, sbN],
  );

  const handleCheckSandboxVsepr = () => {
    if (!sbAnalysis.valid) return;
    if (!sbPredHyb || !sbPredGeom) {
      playSound('wrong', soundEnabled);
      setSbResult({
        ok: false,
        incomplete: true,
        msg: 'Hãy chọn cả trạng thái lai hóa và dạng hình học phân tử trước khi kiểm tra.',
      });
      return;
    }
    const hybOk = sbPredHyb === sbAnalysis.hybridization;
    const geomOk = sbPredGeom === sbAnalysis.geometry;
    if (hybOk && geomOk) {
      playSound('correct', soundEnabled);
      onScore(20, true, { id: `sb_vsepr_${sbAnalysis.notation}_${sbAnalysis.formula}`, topic: 'Bài tập Tự do – Lai hóa & VSEPR', title: sbAnalysis.formula });
      setSbResult({ ok: true, msg: `Đúng. ${sbAnalysis.formula} (${sbAnalysis.notation}): lai hóa ${sbAnalysis.hybridization}, dạng ${sbAnalysis.geometry}, góc liên kết ${sbAnalysis.angle}.${formatPointsSuffix(20)}` });
    } else {
      playSound('wrong', soundEnabled);
      onScore(0, false, { id: `sb_vsepr_${sbAnalysis.notation}_${sbAnalysis.formula}`, topic: 'Bài tập Tự do – Lai hóa & VSEPR', title: sbAnalysis.formula, misconception: `${sbAnalysis.formula} có SN = ${sbAnalysis.stericNumber} → ${sbAnalysis.hybridization} (${sbAnalysis.geometry})` });
      setSbResult({
        ok: false,
        msg: `${!hybOk ? `Sai lai hóa (SN = m + n = ${sbAnalysis.bondingDomains} + ${sbAnalysis.lonePairs} = ${sbAnalysis.stericNumber} → ${sbAnalysis.hybridization}). ` : ''}${!geomOk ? `Sai hình học phân tử (có ${sbAnalysis.lonePairs} cặp e tự do trên trung tâm → ${sbAnalysis.geometry}, góc ${sbAnalysis.angle}).` : ''}`.trim(),
      });
    }
  };

  const awardBasicPoints = (awardId, pts = 15, meta = {}) => {
    if (!awardId || scoredIds.has(awardId)) return;
    setScoredIds((prev) => new Set(prev).add(awardId));
    if (FEATURES.scoring) setLocalScore((s) => s + pts);
    onScore?.(pts, true, { id: awardId, ...meta });
  };

  const studentTheory = renderStudentTheoryDrawer({
    state: studentTheoryState,
    soundEnabled,
    tabs: [
      {
        id: 'lesson',
        label: 'Bài giảng trực quan',
        render: ({ close }) => (
          <HybridLessonPanel
            onGoPractice={() => close()}
            onOpen3DModel={(mod) => handleOpen3DModel(mod)}
          />
        ),
      },
    ],
  });

  const studentHybLine = filteredItems.length > 0 && item
    ? `Câu ${(idx % filteredItems.length) + 1}/${filteredItems.length} · ${formatShortChapterLabel(getChapterLabel(item.grade, item.chapterId)) || 'Chuyên đề 1'}`
    : 'Xen phủ & Lai hóa';

  return (
    <div className="space-y-4">
      {/* Thanh chuyển tab chính (ẩn ở màn hình học sinh tối giản; Lý thuyết gom vào nút "Lý thuyết") */}
      {!isStudentView && (
      <div
        data-testid="hyb-subtab-bar"
        className="bg-white border border-slate-200 rounded-2xl p-2 shadow-xs flex flex-wrap items-center justify-between gap-2 overflow-x-auto"
      >
        <Tabs
          tone="light"
          className="bg-slate-50 border-slate-200"
          value={sectionTab === 'sandbox' ? 'practice' : sectionTab}
          onChange={(nextTab) => {
            setSectionTab(nextTab);
            playSound('click', soundEnabled);
          }}
          items={[
            {
              id: 'basic_overlap',
              label: 'Ghép 4 kiểu xen phủ',
              badge: 'Cơ bản',
              testId: 'hyb-tab-basic-overlap',
              className: 'px-2.5 py-1',
            },
            {
              id: 'basic_sigmapi',
              label: 'Bấm đếm σ, π & cặp e',
              badge: 'Cơ bản',
              testId: 'hyb-tab-basic-sigmapi',
              className: 'px-2.5 py-1',
            },
            {
              id: 'basic_eb',
              label: <>Bấm tính E<sub>b</sub></>,
              badge: 'Cơ bản',
              testId: 'hyb-tab-basic-eb',
              className: 'px-2.5 py-1',
            },
            {
              id: 'lesson',
              label: 'Bài giảng trực quan',
              badge: 'Chuyên đề',
              icon: <BookOpen className="w-3.5 h-3.5" />,
              testId: 'hyb-tab-lesson',
              className: 'px-2.5 py-1',
            },
            {
              id: 'practice',
              label: `Luyện tập (${items.length})`,
              badge: 'Chuyên đề',
              icon: <Sparkles className="w-3.5 h-3.5" />,
              testId: 'hyb-tab-practice',
              className: 'px-2.5 py-1',
            },
          ]}
        />
        {isTheoryTab && (
          <NutToanManHinh
            onClick={() => setTheoryFullscreen(true)}
            tone="light"
            teacherMode={teacherMode}
            className="ml-auto"
            testId="hyb-fullscreen-btn"
          />
        )}
      </div>
      )}

      {(!isTheoryTab || isStudentView) && (
      <GameHUD
        studentLine={studentHybLine}
        studentTheoryButton={studentTheory?.button}
        label={
          sectionTab === 'basic_overlap' || sectionTab === 'basic_sigmapi' || sectionTab === 'basic_eb'
            ? 'THPT · Lớp 10 [Cơ bản HK1] • Chủ đề 3'
            : sectionTab === 'sandbox'
            ? 'Chuyên đề · Bộ giải Lai hóa & VSEPR (sp → sp³d²)'
            : `${modeBadgeTitle} [Chuyên đề]`
        }
        title={
          sectionTab === 'basic_overlap'
            ? 'Ghép 4 kiểu xen phủ (Cơ bản)'
            : sectionTab === 'basic_sigmapi'
            ? 'Bấm đếm σ, π & cặp e (Cơ bản)'
            : sectionTab === 'basic_eb'
            ? <>Bấm tính năng lượng E<sub>b</sub> (Cơ bản)</>
            : sectionTab === 'sandbox'
            ? sbAnalysis.valid
              ? `VSEPR: ${sbAnalysis.formula} (${sbAnalysis.notation})`
              : 'VSEPR Tự do'
            : filteredItems.length
            ? `Câu ${(idx % filteredItems.length) + 1} / ${filteredItems.length}`
            : 'Chọn nội dung'
        }
        subtitle={
          sectionTab === 'basic_overlap'
            ? 'Xen phủ trục s–s, s–p, p–p & xen phủ bên p–p (11 chất + 3 câu bẫy)'
            : sectionTab === 'basic_sigmapi'
            ? '8 phân tử sát đề thi HK1 (không lai hóa)'
            : sectionTab === 'basic_eb'
            ? <>Bấm từng liên kết cộng E<sub>b</sub> &amp; Ngoại lệ Halogen</>
            : sectionTab === 'sandbox'
            ? 'Dự đoán lai hóa, hình học & góc liên kết'
            : item?.formula || ''
        }
        timer={timer}
        score={localScore}
        streak={globalStreak}
      />
      )}

      {(sectionTab === 'practice' || sectionTab === 'sandbox') && (
        <SandboxModeBar
          mode={sectionTab === 'sandbox' ? 'sandbox' : 'kntt'}
          onChange={(m) => {
            setSectionTab(m === 'sandbox' ? 'sandbox' : 'practice');
            setSbResult(null);
            setSbPredHyb('');
            setSbPredGeom('');
            setSbShowHint(false);
            setFeedback(null);
            playSound('click', soundEnabled);
          }}
          testPrefix="hyb"
        />
      )}

      {isStudentView && studentTheory?.panel}

      {!isStudentView && sectionTab === 'basic_overlap' ? (
        <OrbitalOverlapBasicPanel
          soundEnabled={soundEnabled}
          teacherMode={teacherMode}
          onAwardPoints={awardBasicPoints}
        />
      ) : !isStudentView && sectionTab === 'basic_sigmapi' ? (
        <SigmaPiCounterPanel
          soundEnabled={soundEnabled}
          teacherMode={teacherMode}
          onAwardPoints={awardBasicPoints}
        />
      ) : !isStudentView && sectionTab === 'basic_eb' ? (
        <BondEnergyPanel
          soundEnabled={soundEnabled}
          teacherMode={teacherMode}
          onAwardPoints={awardBasicPoints}
        />
      ) : !isStudentView && sectionTab === 'lesson' ? (
        <KhungToanManHinh
          isOpen={theoryFullscreen}
          onOpenChange={setTheoryFullscreen}
          title="Xen phủ và Lai hóa · Bài giảng trực quan"
          testId="hyb-fullscreen-frame"
        >
          <HybridLessonPanel
            onGoPractice={() => setSectionTab('practice')}
            onOpen3DModel={(mod) => handleOpen3DModel(mod)}
          />
        </KhungToanManHinh>
      ) : sectionTab === 'sandbox' ? (
        <Card padding="lg" className="space-y-4" data-testid="hyb-sandbox-panel">
          <Tabs
            size="md"
            value={sbInputMode}
            onChange={(nextMode) => {
              setSbInputMode(nextMode);
              setSbResult(null);
              setSbPredHyb('');
              setSbPredGeom('');
            }}
            items={[
              { id: 'mn', label: 'Nhập theo số nhóm (m, n)' },
              { id: 'formula', label: 'Nhập công thức phân tử / ion' },
            ]}
          />

          {sbInputMode === 'mn' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#F4F6F9] p-4 rounded-2xl border border-slate-200">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#1B263B]">
                    Số nhóm liên kết σ (m): <span className="font-mono tabular-nums">{sbM}</span>
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={8}
                    data-testid="hyb-sandbox-m-input"
                    value={sbM}
                    onChange={(e) => {
                      setSbM(Number(e.target.value) || 0);
                      setSbResult(null);
                    }}
                    className="w-16 px-2 py-1 rounded-xl border border-slate-300 focus:border-[#C93C1B] outline-none bg-white text-center text-xs font-bold font-mono tabular-nums text-[#1B263B]"
                  />
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {[2, 3, 4, 5, 6].map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => {
                        setSbM(v);
                        setSbResult(null);
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-mono border cursor-pointer transition ${
                        sbM === v
                          ? 'bg-[#1B263B] text-white border-[#1B263B] font-bold'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50 font-semibold'
                      }`}
                    >
                      m = {v}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#1B263B]">
                    Số cặp e tự do trên NT trung tâm (n): <span className="font-mono tabular-nums">{sbN}</span>
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={5}
                    data-testid="hyb-sandbox-n-input"
                    value={sbN}
                    onChange={(e) => {
                      setSbN(Number(e.target.value) || 0);
                      setSbResult(null);
                    }}
                    className="w-16 px-2 py-1 rounded-xl border border-slate-300 focus:border-[#C93C1B] outline-none bg-white text-center text-xs font-bold font-mono tabular-nums text-[#1B263B]"
                  />
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {[0, 1, 2, 3].map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => {
                        setSbN(v);
                        setSbResult(null);
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-mono border cursor-pointer transition ${
                        sbN === v
                          ? 'bg-[#1B263B] text-white border-[#1B263B] font-bold'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50 font-semibold'
                      }`}
                    >
                      n = {v}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-2 bg-[#F4F6F9] p-4 rounded-2xl border border-slate-200">
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  data-testid="hyb-sandbox-formula-input"
                  value={sbFormula}
                  onChange={(e) => {
                    setSbFormula(e.target.value);
                    setSbResult(null);
                  }}
                  placeholder="Ví dụ: BeCl2, BF3, CH4, NH3, H2O, SO2, CO2, PCl5, SF6, XeF4..."
                  className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 focus:border-[#C93C1B] bg-white outline-none font-bold font-mono text-sm text-[#1B263B]"
                />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {['BeCl2', 'BF3', 'CH4', 'NH3', 'H2O', 'SO2', 'CO2', 'PCl5', 'SF6', 'XeF4'].map((fPreset) => (
                  <button
                    key={fPreset}
                    type="button"
                    onClick={() => {
                      setSbFormula(fPreset);
                      setSbResult(null);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-mono border cursor-pointer transition ${
                      sbFormula === fPreset
                        ? 'bg-[#1B263B] text-white border-[#1B263B] font-bold'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50 font-semibold'
                    }`}
                  >
                    {fPreset}
                  </button>
                ))}
              </div>
            </div>
          )}

          {sbAnalysis.valid ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-5 space-y-2">
                {['BeCl2', 'BF3', 'SO2', 'CH4', 'NH3', 'H2O'].includes(sbAnalysis.vseprKey) ? (
                  <>
                    <ZoomableSvgFrame
                      baseWidth={340}
                      baseHeight={230}
                      svgClassName="w-full max-w-[270px] h-auto"
                      containerClassName="bg-slate-50 border border-slate-200 rounded-2xl p-3 w-full"
                      title={`Mô hình ${sbAnalysis.formula} (${sbAnalysis.notation})`}
                      subtitle={sbResult?.ok ? `${sbAnalysis.hybridization} • ${sbAnalysis.angle}` : 'Dự đoán lai hóa & hình học'}
                      resetKey={`sb_vsepr_${sbAnalysis.vseprKey}`}
                    >
                      <VseprMoleculeSvgContent
                        vseprKey={sbAnalysis.vseprKey}
                        angle={sbAnalysis.angle}
                        revealed={Boolean(sbResult?.ok)}
                      />
                    </ZoomableSvgFrame>
                    {(sbResult?.ok || teacherMode) && (
                      <Button
                        variant="navy"
                        size="sm"
                        data-testid="hyb-sandbox-open-3d-btn"
                        onClick={() => handleOpen3DModel(sbAnalysis.vseprKey)}
                        leftIcon={<Box className="w-3.5 h-3.5 shrink-0" />}
                        className="w-full"
                      >
                        <span>Mở sân khấu 3D</span>
                        <span className="font-mono">{sbAnalysis.formula}</span>
                      </Button>
                    )}
                  </>
                ) : (
                  <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 text-center space-y-2">
                    <div className="text-2xl font-bold font-mono text-[#1B263B]">{sbAnalysis.formula}</div>
                    <div className="text-sm font-bold text-[#1B263B]">
                      Công thức VSEPR:{' '}
                      <span className="font-mono">
                        {sbAnalysis.notation} (SN = {sbAnalysis.stericNumber})
                      </span>
                    </div>
                    <div className="text-xs font-semibold text-slate-600">
                      <span className="font-mono tabular-nums">{sbAnalysis.bondingDomains}</span> nhóm liên kết σ +{' '}
                      <span className="font-mono tabular-nums">{sbAnalysis.lonePairs}</span> cặp e tự do
                    </div>
                    {sbResult?.ok && (
                      <div className="pt-1">
                        <Chip tone="ok" className="font-mono">
                          {sbAnalysis.hybridization} · {sbAnalysis.geometry} · Góc {sbAnalysis.angle}
                        </Chip>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="lg:col-span-7 space-y-4">
                <div>
                  <div className="text-xs font-bold text-slate-600 mb-1.5">
                    1. CHỌN TRẠNG THÁI LAI HÓA (<span className="font-mono">{sbAnalysis.notation}</span>)
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {['sp', 'sp²', 'sp³', 'sp³d', 'sp³d²'].map((h) => (
                      <button
                        key={h}
                        type="button"
                        onClick={() => {
                          setSbPredHyb(h);
                          setSbResult(null);
                        }}
                        className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-mono border cursor-pointer transition ${
                          sbPredHyb === h
                            ? 'bg-[#1B263B] text-white border-[#1B263B] font-bold'
                            : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100 font-semibold'
                        }`}
                      >
                        {h}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-xs font-bold text-slate-600 mb-1.5">
                    2. CHỌN DẠNG HÌNH HỌC PHÂN TỬ
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      'Thẳng (Linear)',
                      'Tam giác phẳng (Trigonal planar)',
                      'Chữ V / Gấp khúc (Bent)',
                      'Tứ diện đều (Tetrahedral)',
                      'Chóp tam giác (Trigonal pyramidal)',
                      'Lưỡng chóp tam giác (Trigonal bipyramidal)',
                      'Cầu bập bênh (Seesaw)',
                      'Chữ T (T-shaped)',
                      'Bát diện đều (Octahedral)',
                      'Chóp vuông (Square pyramidal)',
                      'Vuông phẳng (Square planar)',
                    ].map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => {
                          setSbPredGeom(g);
                          setSbResult(null);
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs border cursor-pointer transition ${
                          sbPredGeom === g
                            ? 'bg-[#1B263B] text-white border-[#1B263B] font-bold'
                            : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100 font-semibold'
                        }`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="primary"
                    size="md"
                    data-testid="hyb-sandbox-check-btn"
                    onClick={handleCheckSandboxVsepr}
                    leftIcon={<Check className="w-4 h-4" />}
                  >
                    Kiểm tra VSEPR
                  </Button>
                  <Button
                    variant="secondary"
                    size="md"
                    data-testid="hyb-sandbox-reset-btn"
                    onClick={() => {
                      setSbPredHyb('');
                      setSbPredGeom('');
                      setSbResult(null);
                      setSbShowHint(false);
                      playSound('click', soundEnabled);
                    }}
                    leftIcon={<RotateCcw className="w-4 h-4" />}
                  >
                    Làm lại
                  </Button>
                  <Button
                    variant={sbShowHint ? 'navy' : 'amber'}
                    size="md"
                    onClick={() => {
                      setSbShowHint((h) => !h);
                      playSound('click', soundEnabled);
                    }}
                    leftIcon={<HelpCircle className="w-4 h-4" />}
                  >
                    Gợi ý SN
                  </Button>
                  {teacherMode && (
                    <Button
                      variant="amber"
                      size="md"
                      data-testid="hyb-sandbox-solve-btn"
                      onClick={() => {
                        setSbPredHyb(sbAnalysis.hybridization);
                        setSbPredGeom(sbAnalysis.geometry);
                        setSbResult({
                          ok: true,
                          msg: `Đáp án mẫu: ${sbAnalysis.hybridization} • ${sbAnalysis.geometry} • Góc ${sbAnalysis.angle}. (${sbAnalysis.explanation})`,
                        });
                        playSound('snap', soundEnabled);
                      }}
                      leftIcon={<Eye className="w-4 h-4" />}
                    >
                      Đáp án mẫu
                    </Button>
                  )}
                </div>

                {sbShowHint && !sbResult && (
                  <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-900">
                    <b>Gợi ý VSEPR:</b> Chỉ số không gian{' '}
                    <span className="font-mono">
                      SN = m + n = {sbAnalysis.bondingDomains} + {sbAnalysis.lonePairs} ={' '}
                      <b>{sbAnalysis.stericNumber}</b>
                    </span>{' '}
                    (ký hiệu <span className="font-mono">{sbAnalysis.notation}</span>). Nếu n &gt; 0, lực đẩy cặp e tự do mạnh hơn làm góc liên kết ép nhỏ xuống.
                  </div>
                )}

                {sbResult && (
                  <div
                    className={`p-4 rounded-2xl border text-xs sm:text-sm flex items-start gap-2.5 ${
                      sbResult.incomplete
                        ? 'bg-amber-50 border-amber-200 text-amber-900'
                        : sbResult.ok
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                          : 'bg-red-50 border-red-200 text-red-900'
                    }`}
                  >
                    {sbResult.incomplete ? (
                      <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                    ) : sbResult.ok ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                    )}
                    <div className="space-y-1">
                      <div className="font-bold">{sbResult.msg}</div>
                      {!sbResult.incomplete && (
                        <div className="text-xs">
                          <b>Góc liên kết &amp; giải thích:</b>{' '}
                          <span className="font-mono">{sbAnalysis.angle}</span> — {sbAnalysis.explanation} (Ví dụ:{' '}
                          <span className="font-mono">{sbAnalysis.examples}</span>)
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm font-semibold text-red-800 flex items-center gap-2">
              <XCircle className="w-4 h-4 text-red-600 shrink-0" />
              <span>{sbAnalysis.error}</span>
            </div>
          )}
        </Card>
      ) : (
        <>
          <CurriculumFilterBar {...filterProps} />

          {/* Thanh lọc Nội dung đa tầng — ẩn ở màn hình học sinh tối giản */}
          {!isStudentView && (
          <Card padding="sm" className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative" ref={dropdownRef}>
                <div className="text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                  <Filter className="w-3.5 h-3.5 text-[#1B263B]" />
                  <span>Nội dung</span>
                  <span className="font-normal text-slate-500">(chọn được nhiều)</span>
                </div>

                <button
                  type="button"
                  data-testid="hyb-filter-dropdown-btn"
                  onClick={() => {
                    setDropdownOpen((o) => !o);
                    playSound('click', soundEnabled);
                  }}
                  className="min-w-[260px] sm:min-w-[300px] bg-white hover:bg-slate-50 border border-slate-300 focus:border-[#C93C1B] rounded-xl px-3.5 py-2 text-xs sm:text-sm font-bold text-[#1B263B] flex items-center justify-between gap-2 cursor-pointer transition"
                >
                  <span className="truncate">{dropdownSummary}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-600 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`}
                  />
                </button>

                {dropdownOpen && (
                  <div className="absolute left-0 mt-1.5 w-[320px] sm:w-[360px] max-h-[380px] overflow-y-auto bg-white border border-slate-200 rounded-2xl shadow-xl p-3 z-30 space-y-3">
                    <div className="flex items-center justify-between pb-2 border-b border-slate-100 text-xs">
                      <button
                        type="button"
                        onClick={selectAllSubs}
                        className="font-bold text-[#1B263B] hover:underline cursor-pointer"
                      >
                        Chọn tất cả ({items.length})
                      </button>
                      <button
                        type="button"
                        onClick={clearAllSubs}
                        className="font-semibold text-slate-600 hover:text-red-600 cursor-pointer"
                      >
                        Bỏ chọn hết
                      </button>
                    </div>

                    {HYB_FILTER_TREE.map((group) => {
                      const childIds = group.children.map((c) => c.id);
                      const checkedCount = childIds.filter((id) => selectedSubs.has(id)).length;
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
                              <span className="text-sm font-bold text-[#1B263B]">{group.label}</span>
                            </div>
                            <span className="text-xs font-semibold font-mono text-slate-600 tabular-nums">
                              {groupTotal}
                            </span>
                          </label>

                          <div className="pl-6 space-y-1">
                            {group.children.map((child) => {
                              const isOn = selectedSubs.has(child.id);
                              const cnt = subCounts[child.id] || 0;
                              return (
                                <label
                                  key={child.id}
                                  className="flex items-center justify-between gap-2 px-2 py-1 rounded-lg hover:bg-slate-50 cursor-pointer select-none"
                                >
                                  <div className="flex items-center gap-2.5">
                                    <input
                                      type="checkbox"
                                      checked={isOn}
                                      onChange={() => toggleSub(child.id)}
                                      className="w-4 h-4 rounded accent-[#1B263B] cursor-pointer shrink-0"
                                    />
                                    <span
                                      className={`text-xs sm:text-sm ${
                                        isOn ? 'font-bold text-slate-800' : 'font-normal text-slate-600'
                                      }`}
                                    >
                                      {child.label}
                                    </span>
                                  </div>
                                  <span className="text-xs font-semibold font-mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 tabular-nums">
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

            <div className="flex flex-wrap items-center gap-2 self-end">
              <Button
                variant={showVseprBuilder ? 'amber' : 'secondary'}
                size="md"
                data-testid="toggle-vsepr-builder-btn"
                onClick={() => {
                  setShowVseprBuilder((v) => !v);
                  playSound('click', soundEnabled);
                }}
                leftIcon={<GraduationCap className="w-4 h-4" />}
              >
                Bảng dựng VSEPR
              </Button>

              <Button
                variant="secondary"
                size="md"
                onClick={() => {
                  setShuffleSeed((s) => s + 1);
                  playSound('click', soundEnabled);
                }}
                leftIcon={<RotateCcw className="w-4 h-4" />}
                title="Trộn ngẫu nhiên thứ tự các câu trong nhóm đang chọn"
              >
                Trộn ngẫu nhiên
              </Button>
            </div>
          </Card>
          )}

          {!isStudentView && showVseprBuilder && (
            <TeacherVseprQuickBuilder soundEnabled={soundEnabled} onOpen3DModel={handleOpen3DModel} />
          )}

          {!item ? (
            <Card padding="lg" className="text-center space-y-3">
              <p className="text-sm font-bold text-slate-600">Bạn chưa chọn nội dung nào trong bộ lọc.</p>
              <Button variant="primary" size="md" onClick={selectAllSubs}>
                Chọn lại tất cả ({items.length} bài)
              </Button>
            </Card>
          ) : (
            <>
              <TeacherPanel
                enabled={teacherMode}
                items={filteredItems}
                currentIndex={idx % filteredItems.length}
                onSelectIndex={jump}
                currentItem={item}
                studentAnswered={Boolean(feedback && !feedback.incomplete)}
              />

              {/* ==================== MODE 1: MÁY XAY LAI HÓA ==================== */}
              {item.mode === 'blender' && (
                <Card padding="lg" className="space-y-4">
                  <div className="text-base font-bold text-[#1B263B] leading-snug"><ChemText text={item.prompt} /></div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch py-1">
                    {/* Nguyên liệu AO */}
                    <div className="lg:col-span-4 space-y-3 flex flex-col justify-center">
                      <div className="text-xs font-bold text-slate-600">
                        Nguyên liệu 4 AO hóa trị (tối đa 1 AO s + 3 AO p) – bấm để nạp vào cối xay:
                      </div>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          data-testid="blender-add-s"
                          disabled={blendS >= 1}
                          onClick={() => {
                            if (blendS >= 1) return;
                            setBlendS((s) => s + 1);
                            setBlended(null);
                            setFeedback(null);
                            playSound('click', soundEnabled);
                          }}
                          className="flex flex-col items-center gap-1.5 p-3 rounded-2xl bg-slate-50 hover:bg-slate-100 disabled:opacity-45 border border-slate-200 cursor-pointer transition active:scale-95"
                          title="Bấm để nạp 1 AO s vào máy xay"
                        >
                          <svg viewBox="0 0 60 60" className="w-12 h-12">
                            <defs>
                              <radialGradient id="gradS" cx="35%" cy="35%" r="65%">
                                <stop offset="0%" stopColor="#CFFAFE" />
                                <stop offset="55%" stopColor="#06B6D4" />
                                <stop offset="100%" stopColor="#0284C7" />
                              </radialGradient>
                            </defs>
                            <circle cx="30" cy="30" r="24" fill="url(#gradS)" stroke="#0284C7" strokeWidth="1.5" />
                          </svg>
                          <span className="text-xs font-bold font-mono text-[#1B263B]">
                            + 1 AO s ({blendS}/1)
                          </span>
                        </button>

                        <button
                          type="button"
                          data-testid="blender-add-p"
                          disabled={blendP >= 3}
                          onClick={() => {
                            if (blendP >= 3) return;
                            setBlendP((p) => p + 1);
                            setBlended(null);
                            setFeedback(null);
                            playSound('click', soundEnabled);
                          }}
                          className="flex flex-col items-center gap-1.5 p-3 rounded-2xl bg-slate-50 hover:bg-slate-100 disabled:opacity-45 border border-slate-200 cursor-pointer transition active:scale-95"
                          title="Bấm để nạp 1 AO p vào máy xay"
                        >
                          <svg viewBox="0 0 96 60" className="w-20 h-12">
                            <defs>
                              <radialGradient id="gradP" cx="35%" cy="35%" r="65%">
                                <stop offset="0%" stopColor="#FFE4E6" />
                                <stop offset="50%" stopColor="#F43F5E" />
                                <stop offset="100%" stopColor="#E11D48" />
                              </radialGradient>
                            </defs>
                            <ellipse cx="26" cy="30" rx="22" ry="15" fill="url(#gradP)" stroke="#E11D48" strokeWidth="1.5" />
                            <ellipse cx="70" cy="30" rx="22" ry="15" fill="url(#gradP)" stroke="#E11D48" strokeWidth="1.5" />
                            <circle cx="48" cy="30" r="3.5" fill="#1E293B" />
                          </svg>
                          <span className="text-xs font-bold font-mono text-[#1B263B]">
                            + 1 AO p ({blendP}/3)
                          </span>
                        </button>
                      </div>

                      {/* Hộp công thức đếm nhanh */}
                      <div className="bg-amber-50 border border-amber-200 rounded-xl p-2.5 text-xs text-amber-950 leading-relaxed">
                        <b>Mẹo nhớ:</b> Số AO cần lai hóa = Số liên kết σ + Số cặp e chưa liên kết. Các liên kết π dùng AO p dư không cho vào máy.
                      </div>
                    </div>

                    {/* Cối xay AO + Chỉ báo bảo toàn 4 AO hóa trị */}
                    <div className="lg:col-span-3 flex flex-col items-center justify-center gap-2.5">
                      <div
                        className={`relative w-40 h-48 flex flex-col items-center transition-transform ${
                          shaking ? 'scale-105 rotate-2' : ''
                        }`}
                      >
                        <div className="w-40 h-3 bg-[#1B263B] rounded-full shadow-xs" />
                        <div className="w-36 flex-1 border border-[#1B263B] border-t-0 rounded-b-3xl bg-slate-50 p-3 flex flex-wrap content-center justify-center gap-2 relative overflow-hidden">
                          {blendS === 0 && blendP === 0 ? (
                            <span className="text-xs font-semibold text-slate-500">cối trống</span>
                          ) : (
                            <>
                              {Array.from({ length: blendS }).map((_, k) => (
                                <button
                                  key={`bs_${k}`}
                                  type="button"
                                  onClick={() => {
                                    setBlendS((s) => Math.max(0, s - 1));
                                    setBlended(null);
                                  }}
                                  title="Bấm để bỏ 1 AO s ra ngoài"
                                  className="cursor-pointer hover:scale-110 transition"
                                >
                                  <svg viewBox="0 0 40 40" className="w-9 h-9">
                                    <circle cx="20" cy="20" r="16" fill="#06B6D4" stroke="#0284C7" strokeWidth="1.8" />
                                    <text x="20" y="24" textAnchor="middle" fontSize="12" fontWeight="900" fill="#fff">
                                      s
                                    </text>
                                  </svg>
                                </button>
                              ))}
                              {Array.from({ length: blendP }).map((_, k) => (
                                <button
                                  key={`bp_${k}`}
                                  type="button"
                                  onClick={() => {
                                    setBlendP((p) => Math.max(0, p - 1));
                                    setBlended(null);
                                  }}
                                  title="Bấm để bỏ 1 AO p ra ngoài"
                                  className="cursor-pointer hover:scale-110 transition"
                                >
                                  <svg viewBox="0 0 68 34" className="w-14 h-8">
                                    <ellipse cx="19" cy="17" rx="15" ry="11" fill="#F43F5E" stroke="#E11D48" strokeWidth="1.5" />
                                    <ellipse cx="49" cy="17" rx="15" ry="11" fill="#F43F5E" stroke="#E11D48" strokeWidth="1.5" />
                                    <text x="34" y="21" textAnchor="middle" fontSize="11" fontWeight="900" fill="#fff">
                                      p
                                    </text>
                                  </svg>
                                </button>
                              ))}
                            </>
                          )}
                        </div>
                        <div className="w-32 h-6 bg-[#1B263B] rounded-b-xl -mt-1 flex items-center justify-center">
                          <span className="text-xs font-bold text-amber-300">MÁY XAY AO</span>
                        </div>
                      </div>

                      {/* Chỉ báo động bảo toàn 4 AO hóa trị (1s + 3p) */}
                      <div
                        data-testid="blender-conservation-badge"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-xs text-center space-y-0.5"
                      >
                        <div className="font-bold font-mono text-[#1B263B]">
                          Đang xay: <span>{blendS} AO s</span> + <span>{blendP} AO p</span>
                        </div>
                        <div className="font-semibold text-slate-600">
                          Còn dư ngoài máy:{' '}
                          <span className="font-bold font-mono text-[#1B263B]">
                            {leftoverS > 0 ? `${leftoverS} AO s, ` : ''}
                            {leftoverP} AO p thuần
                            {leftoverP > 0 ? ' (tạo lk π)' : ' (0 lk π)'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Khung SẢN PHẨM: 2 Tab (Orbital nguyên tử | Ghép vào phân tử) + Zoom/Pan/Modal */}
                    <div className="lg:col-span-5 flex flex-col justify-between bg-slate-50 border border-slate-200 rounded-2xl p-3.5 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-700">SẢN PHẨM</span>
                        <Tabs
                          value={productTab}
                          onChange={(nextTab) => {
                            if (nextTab === 'molecular' && !molTabUnlocked) return;
                            setProductTab(nextTab);
                          }}
                          data-testid="blender-product-tabs"
                          items={[
                            { id: 'atomic', label: 'Orbital nguyên tử' },
                            {
                              id: 'molecular',
                              label: 'Ghép vào phân tử',
                              testId: 'blender-tab-molecular',
                              disabled: !molTabUnlocked,
                            },
                          ]}
                        />
                      </div>

                      {blended ? (
                        <div className="space-y-1.5">
                          <ZoomableSvgFrame
                            baseWidth={280}
                            baseHeight={204}
                            svgClassName="w-full max-w-[270px] h-auto"
                            containerClassName="bg-white border border-slate-200 rounded-xl p-2 w-full"
                            title={
                              productTab === 'molecular'
                                ? `Ghép AO lai hóa vào phân tử ${item.formula}`
                                : `Sản phẩm lai hóa của ${item.targetAtom} (${item.formula})`
                            }
                            subtitle={blenderSummaryLabel || ''}
                            resetKey={`${item.id}_${blended.s}_${blended.p}_${productTab}`}
                            testId="hyb-blender-svg"
                          >
                            {productTab === 'molecular' && molTabUnlocked ? (
                              <MoleculeHybridOverlapSvgContent
                                molKey={item.molKey}
                                formula={item.formula}
                                pCount={blended.p}
                              />
                            ) : (
                              <HybridAtomicSvgContent sCount={blended.s} pCount={blended.p} />
                            )}
                          </ZoomableSvgFrame>

                          {blenderSummaryLabel && (
                            <div
                              data-testid="blender-product-label"
                              className="text-xs font-bold font-mono text-center text-[#1B263B] bg-slate-100 border border-slate-200 rounded-xl px-2.5 py-1.5"
                            >
                              {blenderSummaryLabel}
                            </div>
                          )}

                          {molTabUnlocked && (!isStudentView || (feedback && !feedback.incomplete)) && (
                            <Button
                              variant="navy"
                              size="sm"
                              data-testid="hyb-direct-3d-btn"
                              onClick={() => handleOpen3DModel(item.molKey, item)}
                              leftIcon={<Box className="w-3.5 h-3.5 shrink-0" />}
                              className="w-full"
                            >
                              <span>Mở sân khấu 3D Lai hóa</span>
                              <span className="font-mono">({item.formula})</span>
                            </Button>
                          )}
                        </div>
                      ) : (
                        <div className="flex-1 min-h-[180px] flex flex-col items-center justify-center gap-3 text-xs font-semibold text-slate-600 text-center px-4">
                          <span>Nạp AO vào cối rồi bấm &ldquo;Xay!&rdquo; để xem bộ giọt nước lai hóa và AO p dư</span>
                          {(!isStudentView || (feedback && !feedback.incomplete)) && (
                            <Button
                              variant="navy"
                              size="sm"
                              data-testid="hyb-direct-3d-btn"
                              onClick={() => handleOpen3DModel(item.molKey, item)}
                              leftIcon={<Box className="w-3.5 h-3.5 shrink-0" />}
                            >
                              <span>Quan sát 3D</span>
                              <span className="font-mono">{item.formula}</span>
                            </Button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  <StudentStickyActionBar isStudentView={isStudentView} className="flex flex-wrap gap-2">
                    <Button
                      variant={feedback && !feedback.incomplete ? 'secondary' : 'primary'}
                      size="md"
                      data-testid="blender-submit-btn"
                      onClick={handleBlend}
                      leftIcon={<Sparkles className="w-4 h-4" />}
                    >
                      Xay!
                    </Button>
                    <Button
                      variant="secondary"
                      size="md"
                      onClick={resetInputs}
                      leftIcon={<RotateCcw className="w-4 h-4" />}
                    >
                      Làm lại
                    </Button>
                    {!isStudentView && (
                      <Button
                        variant="amber"
                        size="md"
                        onClick={handleShowSample}
                        leftIcon={<Eye className="w-4 h-4" />}
                      >
                        Đáp án mẫu
                      </Button>
                    )}
                    <Button
                      variant={feedback && !feedback.incomplete ? 'primary' : 'secondary'}
                      size="md"
                      onClick={() => jump((idx + 1) % filteredItems.length)}
                      rightIcon={<ArrowRight className="w-4 h-4" />}
                      className="ml-auto"
                    >
                      Câu tiếp
                    </Button>
                  </StudentStickyActionBar>
                </Card>
              )}

              {/* ==================== MODE 2: MÁY VA CHẠM ORBITAL ==================== */}
              {item.mode === 'collision' && (
                <Card padding="lg" className="space-y-4">
                  <div className="text-base font-bold text-[#1B263B]"><ChemText text={item.prompt} /></div>

                  <div className="space-y-2.5">
                    <ZoomableSvgFrame
                      baseWidth={isNarrow ? 340 : 540}
                      baseHeight={224}
                      svgClassName="w-full max-w-2xl h-auto"
                      title={`Xen phủ Orbital: ${item.formula} (${item.bondName})`}
                      subtitle={`${item.atom1.config}  •  ${item.atom2.config}`}
                      resetKey={`${item.id}_${tripleLayer}_${isNarrow ? 'n' : 'w'}`}
                      testId="hyb-collision-svg"
                    >
                      <CollisionOrbitalSvgContent
                        item={item}
                        colAO1={colAO1}
                        colAO2={colAO2}
                        colBond={colBond}
                        collided={collided}
                        rotated90={rotated90}
                        tripleLayer={tripleLayer}
                        isNarrow={isNarrow}
                      />
                    </ZoomableSvgFrame>

                    {/* Thanh điều khiển dưới SVG: Bật/tắt 3 lớp cho liên kết ba HOẶC nút Thử xoay 90° cho lk đơn & đôi */}
                    {item.bondOrderType === 'triple' ? (
                      <div
                        className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 space-y-1.5"
                        data-testid="triple-layer-controls"
                      >
                        <div className="flex flex-wrap items-center justify-center gap-2">
                          <Tabs
                            value={tripleLayer}
                            onChange={(nextLayer) => {
                              setTripleLayer(nextLayer);
                              if (!collided) {
                                setColAO1(item.reqAO1);
                                setColAO2(item.reqAO2);
                                setColBond(item.reqBond);
                                setCollided(true);
                              }
                              playSound('click', soundEnabled);
                            }}
                            items={TRIPLE_LAYER_TABS.map((lt) => ({
                              id: lt.id,
                              label: lt.label,
                              testId: `triple-layer-btn-${lt.id}`,
                            }))}
                          />
                          {(!isStudentView || (feedback && !feedback.incomplete)) && (
                            <Button
                              variant="navy"
                              size="sm"
                              data-testid="hyb-direct-3d-btn"
                              onClick={() => handleOpen3DModel(null, item)}
                              leftIcon={<Box className="w-3.5 h-3.5 shrink-0" />}
                            >
                              <span>Sân khấu 3D</span>
                              <span className="font-mono">({item.formula})</span>
                            </Button>
                          )}
                        </div>
                        <p className="text-xs font-semibold text-center text-slate-600">
                          Liên kết ba = 1 lõi σ ở giữa + 2 lớp π bọc vuông góc nhau (trên–dưới và trước–sau).
                        </p>
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <Button
                            variant={rotated90 ? 'navy' : 'secondary'}
                            size="sm"
                            data-testid="try-rotate-90-btn"
                            leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
                            onClick={() => {
                              if (!collided) {
                                setColAO1(colAO1 || item.reqAO1);
                                setColAO2(colAO2 || item.reqAO2);
                                setColBond(colBond || item.reqBond);
                                setCollided(true);
                              }
                              setRotated90((r) => !r);
                              playSound('click', soundEnabled);
                            }}
                          >
                            Thử xoay 90°
                          </Button>

                          {(!isStudentView || (feedback && !feedback.incomplete)) && (
                            <Button
                              variant="navy"
                              size="sm"
                              data-testid="hyb-direct-3d-btn"
                              onClick={() => handleOpen3DModel(null, item)}
                              leftIcon={<Box className="w-3.5 h-3.5 shrink-0" />}
                            >
                              <span>Sân khấu 3D</span>
                              <span className="font-mono">({item.formula})</span>
                            </Button>
                          )}
                        </div>

                        {rotated90 && (
                          <span
                            data-testid="rotate-90-note"
                            className={`text-xs font-bold ${
                              (colBond || item.reqBond) === 'pi' ? 'text-red-700' : 'text-emerald-800'
                            }`}
                          >
                            {(colBond || item.reqBond) === 'pi'
                              ? 'Xoay trục sẽ làm đứt liên kết π → nối đôi bị khóa cứng (nguồn gốc đồng phân cis–trans).'
                              : 'Liên kết σ đối xứng quanh trục → xoay tự do không bị đứt.'}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="space-y-1.5">
                      <div className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                        <span
                          className="w-2.5 h-2.5 rounded-full inline-block shrink-0"
                          style={{ backgroundColor: '#2563EB' }}
                        />
                        <span>
                          Orbital của <span className="font-mono">{item.atom1.sym}</span>
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        {['s', 'p'].map((ao) => (
                          <button
                            key={ao}
                            type="button"
                            onClick={() => {
                              setColAO1(ao);
                              setCollided(false);
                              setRotated90(false);
                              setFeedback(null);
                              playSound('click', soundEnabled);
                            }}
                            className={`py-2.5 rounded-xl border text-sm font-mono cursor-pointer transition ${
                              colAO1 === ao
                                ? 'bg-[#1B263B] border-[#1B263B] text-white font-bold'
                                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold'
                            }`}
                          >
                            AO {ao}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="text-xs font-bold text-slate-700">Liên kết tạo thành</div>
                      <div className="grid grid-cols-2 gap-2">
                        {[
                          { id: 'sigma', label: 'σ (xen phủ trục)' },
                          { id: 'pi', label: 'π (xen phủ bên)' },
                        ].map((b) => (
                          <button
                            key={b.id}
                            type="button"
                            onClick={() => {
                              setColBond(b.id);
                              setCollided(false);
                              setRotated90(false);
                              setFeedback(null);
                              playSound('click', soundEnabled);
                            }}
                            className={`py-2.5 px-2 rounded-xl border text-xs cursor-pointer transition ${
                              colBond === b.id
                                ? 'bg-[#1B263B] border-[#1B263B] text-white font-bold'
                                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold'
                            }`}
                          >
                            {b.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                        <span
                          className="w-2.5 h-2.5 rounded-full inline-block shrink-0"
                          style={{ backgroundColor: '#DC2626' }}
                        />
                        <span>
                          Orbital của <span className="font-mono">{item.atom2.sym}</span>
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        {['s', 'p'].map((ao) => (
                          <button
                            key={ao}
                            type="button"
                            onClick={() => {
                              setColAO2(ao);
                              setCollided(false);
                              setRotated90(false);
                              setFeedback(null);
                              playSound('click', soundEnabled);
                            }}
                            className={`py-2.5 rounded-xl border text-sm font-mono cursor-pointer transition ${
                              colAO2 === ao
                                ? 'bg-[#1B263B] border-[#1B263B] text-white font-bold'
                                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold'
                            }`}
                          >
                            AO {ao}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <StudentStickyActionBar isStudentView={isStudentView} className="flex flex-wrap gap-2">
                    <Button
                      variant={feedback && !feedback.incomplete ? 'secondary' : 'primary'}
                      size="md"
                      data-testid="collision-submit-btn"
                      onClick={handleCollide}
                      leftIcon={<Check className="w-4 h-4" />}
                    >
                      Va chạm.
                    </Button>
                    <Button
                      variant="secondary"
                      size="md"
                      onClick={resetInputs}
                      leftIcon={<RotateCcw className="w-4 h-4" />}
                    >
                      Làm lại
                    </Button>
                    {!isStudentView && (
                      <Button
                        variant="amber"
                        size="md"
                        onClick={handleShowSample}
                        leftIcon={<Eye className="w-4 h-4" />}
                      >
                        Đáp án mẫu
                      </Button>
                    )}
                    <Button
                      variant={feedback && !feedback.incomplete ? 'primary' : 'secondary'}
                      size="md"
                      onClick={() => jump((idx + 1) % filteredItems.length)}
                      rightIcon={<ArrowRight className="w-4 h-4" />}
                      className="ml-auto"
                    >
                      Câu tiếp
                    </Button>
                  </StudentStickyActionBar>
                </Card>
              )}

              {/* ==================== MODE 3: ĐẾM LIÊN KẾT σ – π ==================== */}
              {item.mode === 'sigmapi' && (
                <Card padding="lg" className="space-y-4">
                  <div className="text-base font-bold text-[#1B263B]"><ChemText text={item.prompt} /></div>

                  <div>
                    <ZoomableSvgFrame
                      baseWidth={500}
                      baseHeight={176}
                      svgClassName="w-full max-w-lg h-auto"
                      title={`Đếm liên kết σ và π: ${item.formula}`}
                      subtitle={highlightBonds ? `${item.sigma} σ (xanh) • ${item.pi} π (đỏ)` : 'Chưa tô màu đáp án'}
                      resetKey={item.id}
                      testId="hyb-sigmapi-svg"
                    >
                      {item.svgBonds.map(([a, b, order], bi) => {
                        const n1 = item.svgNodes.find((n) => n.id === a);
                        const n2 = item.svgNodes.find((n) => n.id === b);
                        if (!n1 || !n2) return null;
                        const dx = n2.x - n1.x;
                        const dy = n2.y - n1.y;
                        const len = Math.hypot(dx, dy) || 1;
                        const ux = dx / len;
                        const uy = dy / len;
                        const px = -uy * 4.5;
                        const py = ux * 4.5;
                        const pad = 17;
                        const x1 = n1.x + ux * pad;
                        const y1 = n1.y + uy * pad;
                        const x2 = n2.x - ux * pad;
                        const y2 = n2.y - uy * pad;
                        const sigmaCol = highlightBonds ? '#06B6D4' : '#1E293B';
                        const pi1Col = highlightBonds ? '#F43F5E' : '#1E293B';
                        const pi2Col = highlightBonds ? '#F59E0B' : '#1E293B';

                        return (
                          <g key={bi}>
                            {order === 1 && (
                              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={sigmaCol} strokeWidth="3.2" strokeLinecap="round" />
                            )}
                            {order === 2 && (
                              <>
                                <line x1={x1 + px} y1={y1 + py} x2={x2 + px} y2={y2 + py} stroke={sigmaCol} strokeWidth="3" strokeLinecap="round" />
                                <line x1={x1 - px} y1={y1 - py} x2={x2 - px} y2={y2 - py} stroke={pi1Col} strokeWidth="3" strokeLinecap="round" />
                              </>
                            )}
                            {order === 3 && (
                              <>
                                <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={sigmaCol} strokeWidth="2.9" strokeLinecap="round" />
                                <line x1={x1 + px * 1.45} y1={y1 + py * 1.45} x2={x2 + px * 1.45} y2={y2 + py * 1.45} stroke={pi1Col} strokeWidth="2.6" strokeLinecap="round" />
                                <line x1={x1 - px * 1.45} y1={y1 - py * 1.45} x2={x2 - px * 1.45} y2={y2 - py * 1.45} stroke={pi2Col} strokeWidth="2.6" strokeLinecap="round" />
                              </>
                            )}
                          </g>
                        );
                      })}
                      {item.svgNodes.map((n) => (
                        <g key={n.id}>
                          <circle cx={n.x} cy={n.y} r="15" fill="#F8FAFC" />
                          <text x={n.x} y={n.y + 6} textAnchor="middle" fontSize="18" fontWeight="900" fill="#1B263B">
                            {n.l}
                          </text>
                        </g>
                      ))}
                    </ZoomableSvgFrame>

                    <div className="flex flex-wrap items-center justify-between gap-2 mt-2">
                      {highlightBonds ? (
                        <div className="flex flex-wrap items-center gap-3 text-xs font-bold text-slate-700">
                          <span className="flex items-center gap-1.5">
                            <span className="w-3 h-1 rounded inline-block" style={{ backgroundColor: '#0B8F63' }} />
                            <span>Khung σ (xanh lá)</span>
                          </span>
                          <span className="flex items-center gap-1.5">
                            <span className="w-3 h-1 rounded inline-block" style={{ backgroundColor: '#3B78E7' }} />
                            <span>Liên kết π₁ (xanh dương)</span>
                          </span>
                          <span className="flex items-center gap-1.5">
                            <span className="w-3 h-1 rounded inline-block" style={{ backgroundColor: '#E8743B' }} />
                            <span>Liên kết π₂ (cam)</span>
                          </span>
                        </div>
                      ) : (
                        <span />
                      )}
                      {(!isStudentView || (feedback && !feedback.incomplete)) && (
                        <Button
                          variant="navy"
                          size="sm"
                          data-testid="hyb-direct-3d-btn"
                          onClick={() => handleOpen3DModel(null, item)}
                          leftIcon={<Box className="w-3.5 h-3.5 shrink-0" />}
                        >
                          <span>Sân khấu 3D</span>
                          <span className="font-mono">({item.formula})</span>
                        </Button>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-4">
                    <div className="flex items-center gap-3 bg-slate-50 border border-slate-200 rounded-2xl px-3 py-2">
                      <span className="w-10 h-10 rounded-xl bg-[#1B263B] text-white font-bold font-mono text-base flex items-center justify-center">
                        σ
                      </span>
                      <button
                        type="button"
                        aria-label="Giảm số liên kết sigma"
                        onClick={() => {
                          setCntSigma((v) => Math.max(0, v - 1));
                          setFeedback(null);
                        }}
                        className="w-9 h-9 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="w-8 text-center text-2xl font-bold font-mono text-[#1B263B] tabular-nums">
                        {cntSigma}
                      </span>
                      <button
                        type="button"
                        aria-label="Tăng số liên kết sigma"
                        onClick={() => {
                          setCntSigma((v) => Math.min(20, v + 1));
                          setFeedback(null);
                        }}
                        className="w-9 h-9 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex items-center gap-3 bg-slate-50 border border-slate-200 rounded-2xl px-3 py-2">
                      <span className="w-10 h-10 rounded-xl bg-[#1B263B] text-white font-bold font-mono text-base flex items-center justify-center">
                        π
                      </span>
                      <button
                        type="button"
                        aria-label="Giảm số liên kết pi"
                        onClick={() => {
                          setCntPi((v) => Math.max(0, v - 1));
                          setFeedback(null);
                        }}
                        className="w-9 h-9 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="w-8 text-center text-2xl font-bold font-mono text-[#1B263B] tabular-nums">
                        {cntPi}
                      </span>
                      <button
                        type="button"
                        aria-label="Tăng số liên kết pi"
                        onClick={() => {
                          setCntPi((v) => Math.min(20, v + 1));
                          setFeedback(null);
                        }}
                        className="w-9 h-9 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <StudentStickyActionBar isStudentView={isStudentView} className="flex flex-wrap gap-2">
                    <Button
                      variant={feedback && !feedback.incomplete ? 'secondary' : 'primary'}
                      size="md"
                      onClick={handleCheckSigmaPi}
                      leftIcon={<Check className="w-4 h-4" />}
                    >
                      Kiểm tra
                    </Button>
                    <Button
                      variant="secondary"
                      size="md"
                      onClick={resetInputs}
                      leftIcon={<RotateCcw className="w-4 h-4" />}
                    >
                      Làm lại
                    </Button>
                    {!isStudentView && (
                      <Button
                        variant="amber"
                        size="md"
                        onClick={handleShowSample}
                        leftIcon={<Eye className="w-4 h-4" />}
                      >
                        Đáp án mẫu
                      </Button>
                    )}
                    <Button
                      variant={feedback && !feedback.incomplete ? 'primary' : 'secondary'}
                      size="md"
                      onClick={() => jump((idx + 1) % filteredItems.length)}
                      rightIcon={<ArrowRight className="w-4 h-4" />}
                      className="ml-auto"
                    >
                      Câu tiếp
                    </Button>
                  </StudentStickyActionBar>
                </Card>
              )}

              {/* ==================== MODE 4: VSEPR & GÓC LIÊN KẾT ==================== */}
              {item.mode === 'vsepr' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                  <Card
                    padding="lg"
                    className="lg:col-span-5 flex flex-col items-center justify-between gap-3"
                  >
                    <ZoomableSvgFrame
                      baseWidth={340}
                      baseHeight={230}
                      svgClassName="w-full max-w-[300px] h-auto"
                      title={`Hình học phân tử VSEPR: ${activeSp3Compare ? activeSp3Compare.formula : item.formula}`}
                      subtitle={vseprRevealed ? `Góc liên kết: ${displayVseprAngle}` : 'Chế độ chống lộ đáp án (?°)'}
                      resetKey={`${item.id}_${displayVseprKey}_${vseprRevealed}`}
                      testId="hyb-vsepr-svg"
                    >
                      <VseprMoleculeSvgContent
                        vseprKey={displayVseprKey}
                        angle={displayVseprAngle}
                        revealed={vseprRevealed}
                      />
                    </ZoomableSvgFrame>

                    {(!isStudentView || vseprRevealed) && (
                      <Button
                        variant="navy"
                        size="md"
                        data-testid="hyb-direct-3d-btn"
                        onClick={() => handleOpen3DModel(displayVseprKey, item)}
                        leftIcon={<Box className="w-4 h-4 shrink-0" />}
                        className="w-full"
                      >
                        <span>Mở sân khấu 3D</span>
                        <span className="font-mono">
                          ({activeSp3Compare ? activeSp3Compare.formula : item.formula})
                        </span>
                      </Button>
                    )}

                    {/* Thanh so sánh mini CH₄ → NH₃ → H₂O cho bộ 3 cùng lai hóa sp³ */}
                    {showSp3MiniBar && (
                      <div
                        data-testid="vsepr-sp3-comparison-bar"
                        className="w-full bg-amber-50 border border-amber-200 rounded-xl p-2.5 space-y-1.5"
                      >
                        <div className="text-xs font-bold text-amber-950 text-center">
                          Đối chiếu lực đẩy cặp e tự do (cùng lai hóa sp³):
                        </div>
                        <div className="flex flex-wrap items-center justify-center gap-1">
                          {VSEPR_SP3_COMPARISON.map((cmp, cIdx) => {
                            const isSelected = (sp3CompareKey || item.vseprKey) === cmp.vseprKey;
                            return (
                              <React.Fragment key={cmp.vseprKey}>
                                <button
                                  type="button"
                                  data-testid={`sp3-cmp-${cmp.vseprKey}`}
                                  onClick={() => {
                                    setSp3CompareKey(cmp.vseprKey === item.vseprKey ? null : cmp.vseprKey);
                                    playSound('click', soundEnabled);
                                  }}
                                  className={`px-2 py-1 rounded-lg text-xs font-mono border cursor-pointer transition ${
                                    isSelected
                                      ? 'bg-[#1B263B] text-white border-[#1B263B] font-bold'
                                      : 'bg-white text-slate-700 border-amber-200 hover:bg-amber-100 font-semibold'
                                  }`}
                                >
                                  {cmp.shortLabel}
                                </button>
                                {cIdx < VSEPR_SP3_COMPARISON.length - 1 && (
                                  <span className="text-amber-700 font-bold text-xs">→</span>
                                )}
                              </React.Fragment>
                            );
                          })}
                        </div>
                        {activeSp3Compare && (
                          <p className="text-xs text-amber-900 text-center font-semibold">
                            {activeSp3Compare.summary}
                          </p>
                        )}
                      </div>
                    )}
                  </Card>

                  <Card padding="lg" className="lg:col-span-7 space-y-4">
                    <div>
                      <div className="text-xs font-bold text-slate-600 mb-1.5">
                        1. TRẠNG THÁI LAI HÓA (<span className="font-mono">{item.formula}</span>)
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {['sp', 'sp²', 'sp³'].map((o) => (
                          <button
                            key={o}
                            type="button"
                            onClick={() => {
                              setAHyb(o);
                              setFeedback(null);
                            }}
                            className={`px-4 py-2 rounded-xl text-sm font-mono border cursor-pointer transition ${
                              aHyb === o
                                ? 'bg-[#1B263B] text-white border-[#1B263B] font-bold'
                                : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100 font-semibold'
                            }`}
                          >
                            {o}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="text-xs font-bold text-slate-600 mb-1.5">
                        2. HÌNH HỌC &amp; GÓC LIÊN KẾT
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {VSEPR_GEOM_OPTIONS.map((o) => (
                          <button
                            key={o}
                            type="button"
                            onClick={() => {
                              setAGeom(o);
                              setFeedback(null);
                            }}
                            className={`px-3 py-2 rounded-xl text-xs border cursor-pointer transition ${
                              aGeom === o
                                ? 'bg-[#1B263B] text-white border-[#1B263B] font-bold'
                                : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100 font-semibold'
                            }`}
                          >
                            {o}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      {/* TUYỆT ĐỐI KHÔNG DÙNG CSS uppercase ĐỂ GIỮ ĐÚNG CHỮ THƯỜNG σ VÀ π */}
                      <div
                        data-testid="vsepr-sigma-pi-heading"
                        className="text-xs font-bold text-slate-600 mb-1.5"
                      >
                        3. TỔNG LIÊN KẾT σ VÀ π
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {VSEPR_BOND_OPTIONS.map((o) => (
                          <button
                            key={o}
                            type="button"
                            onClick={() => {
                              setABonds(o);
                              setFeedback(null);
                            }}
                            className={`px-3.5 py-2 rounded-xl text-xs font-mono border cursor-pointer transition ${
                              aBonds === o
                                ? 'bg-[#1B263B] text-white border-[#1B263B] font-bold'
                                : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100 font-semibold'
                            }`}
                          >
                            {o}
                          </button>
                        ))}
                      </div>
                    </div>

                    <StudentStickyActionBar isStudentView={isStudentView} className="flex flex-wrap gap-2">
                      <Button
                        variant={feedback && !feedback.incomplete ? 'secondary' : 'primary'}
                        size="md"
                        data-testid="vsepr-submit-btn"
                        onClick={handleCheckVsepr}
                        leftIcon={<Check className="w-4 h-4" />}
                      >
                        Kiểm tra cả 3 ý
                      </Button>
                      <Button
                        variant="secondary"
                        size="md"
                        onClick={resetInputs}
                        leftIcon={<RotateCcw className="w-4 h-4" />}
                      >
                        Làm lại
                      </Button>
                      {!isStudentView && (
                        <Button
                          variant="amber"
                          size="md"
                          onClick={handleShowSample}
                          leftIcon={<Eye className="w-4 h-4" />}
                        >
                          Đáp án mẫu
                        </Button>
                      )}
                      <Button
                        variant={feedback && !feedback.incomplete ? 'primary' : 'secondary'}
                        size="md"
                        onClick={() => jump((idx + 1) % filteredItems.length)}
                        rightIcon={<ArrowRight className="w-4 h-4" />}
                        className="ml-auto"
                      >
                        Câu tiếp
                      </Button>
                    </StudentStickyActionBar>
                  </Card>
                </div>
              )}

              {/* Thanh chuyển câu dùng chung cho cả 4 chế độ luyện tập */}
              <ThanhCau
                index={safeIdx}
                total={filteredItems.length}
                statuses={baiLam.statuses}
                onChangeIndex={jump}
                canRedo={Boolean(feedback && !feedback.incomplete)}
                onRedo={handleRedoCurrent}
                soundEnabled={soundEnabled}
              />

              {/* Hộp phản hồi kết quả + Giải thích nhân quả (π) + Bẫy hay sai (misconception) */}
              {feedback && (() => {
                const laGiaoVien = !isStudentView;
                const canViewAnswer = duocXemDapAn({
                  laGiaoVien,
                  daDung: Boolean(!feedback.incomplete && feedback.ok),
                });
                const showMisconception = Boolean(
                  !feedback.ok &&
                    !feedback.incomplete &&
                    item.misconception &&
                    (canViewAnswer || coTheHienBayHayNham(item.misconception, item, { laGiaoVien })),
                );
                return (
                <div className="space-y-2.5" data-testid="hyb-feedback-area">
                  <FeedbackBanner
                    tone={feedback.incomplete ? 'hint' : feedback.ok ? 'ok' : 'bad'}
                    title={
                      feedback.incomplete
                        ? feedback.msg
                        : feedback.ok
                          ? `✓ Đúng – ${feedback.msg}`
                          : `✗ Sai — ${feedback.msg}`
                    }
                  >
                    {!feedback.incomplete && canViewAnswer && item.causalReason && (
                      <div
                        data-testid="hyb-causal-reason"
                        className="bg-white/85 border border-slate-200 rounded-xl px-3 py-2 text-[#1B263B] font-medium"
                      >
                        <b>Giải thích nhân quả:</b> <ChemText text={item.causalReason} />
                      </div>
                    )}
                    {!feedback.incomplete && canViewAnswer && item.coreExplanation && (
                      <div className="bg-white/90 border border-slate-200 rounded-xl px-3 py-2 text-[#1B263B]">
                        <b>Giải thích bản chất:</b> <ChemText text={item.coreExplanation} />
                      </div>
                    )}
                  </FeedbackBanner>

                  {showMisconception && (
                    <HintBox testId="hyb-misconception-box" title="Bẫy hay sai">
                      <ChemText text={item.misconception} />
                    </HintBox>
                  )}
                </div>
                );
              })()}
            </>
          )}

          <QuickGuideCard
            steps={[
              'Mọi hình SVG đều hỗ trợ cuộn chuột phóng to 50%–250% giữ nguyên nét vector, kéo chuột di chuyển khung nhìn (Pan), nút "Vừa khung" và nút "Phóng to" chiếu toàn màn hình.',
              'Ở bài Liên kết ba (N₂, C₂H₂) có thanh bật/tắt riêng 3 lớp x (lõi σ), y (π₁ trên–dưới), z (π₂ trước–sau); ở bài Liên kết đơn/đôi có nút "Thử xoay 90°" kiểm chứng khóa xoay.',
              'Bấm nút "Mở sân khấu 3D" ở bất kỳ bài nào để xoay 360° trực quan, kéo thanh trượt quá trình lai hóa 0% → 100% và bật/tắt từng lớp σ, π₁, π₂, góc liên kết, cặp e tự do.',
            ]}
          />
        </>
      )}

      {local3DModel && (
        <Chem3DViewerModal
          open={Boolean(local3DModel)}
          model={local3DModel}
          onClose={() => setLocal3DModel(null)}
        />
      )}
    </div>
  );
}
