import React, { useState, useEffect, useRef, useCallback, useMemo, useContext } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Eye,
  Filter,
  HelpCircle,
  Hexagon,
  Layers,
  MousePointer2,
  PenTool,
  Presentation,
  RotateCcw,
  Sparkles,
  Trash2,
  Volume2,
} from '../Icons';
import { TeacherPanel, EmptyFilterState, GameHUD, QuickGuideCard } from '../SharedUI';
import ThanhCau from '../shared/ThanhCau';
import { useLuuBaiLam } from '../../utils/luuBaiLam';
import CurriculumFilterBar, { useCurriculumFilter } from '../CurriculumFilterBar';
import QuickCustomQuestionBar from '../shared/QuickCustomQuestionBar';
import {
  playSound,
  getBondOrder,
  findClosestAtomPair,
  useGameTimer,
  getChapterLabel,
  renderHintSteps,
} from '../../utils/helpers';
import { sortItemsByCurriculum } from '../../data/curriculum';
import { getLessonsByGrade, findLessonById } from '../../data/curriculumKNTT';
import { speakEnglish } from '../shared/StructureView';
import { TeacherSessionContext, useIsStudentView } from '../../utils/worksheetContext';
import { locGoiYChoHocSinh } from '../../utils/xemDapAn';
import { StudentStickyActionBar } from '../shared/StudentMinimalUI';
import { useSvgZoomPan, SvgZoomControls } from '../shared/ZoomableSvg';
import IsomerFreeDraw from './IsomerFreeDraw';
import {
  ORGANIC_ATOM_META,
  BOND_TOOLS,
  getOrganicValence,
  getBondSum,
  validateOrganicBondQuota,
  computeCanonicalSignature,
  hasRequiredFunctionalGroup,
  getFunctionalGroupErrorMessage,
  diagnoseStructureMismatch,
  getCondensedAtomLabel,
  createBenzeneRingTemplate,
  isCollinearSingleCarbon,
  autoLayoutMolecule,
  demLienKetPhanTu,
  formatFormulaFromCounts,
  nhomDangCo,
} from './isomerUtils';
import {
  NHOM_NHANH, timChoNoi, noiThem, viTriKeo, doiBac, noiHai, ganNhom, ganVong, datDau, soSanhCongThuc,
} from './bangVeZigzag';

const MODE_TABS = [
  { id: 'find', label: 'Tìm đồng phân', Icon: Layers },
  { id: 'draw-name', label: 'Yêu cầu vẽ CTCT', Icon: PenTool },
  { id: 'sandbox', label: 'Vẽ tự do', Icon: Hexagon },
];

const ISOMER_GRADES = [
  { id: 'all', label: 'Tất cả' },
  { id: '9', label: 'Lớp 9' },
  { id: '11', label: 'Lớp 11' },
  { id: '12', label: 'Lớp 12' },
];

const SUB_DIGITS = ['₀', '₁', '₂', '₃', '₄', '₅', '₆', '₇', '₈', '₉'];
function toSubNumber(n) {
  return String(n).split('').map((d) => SUB_DIGITS[Number(d)] ?? d).join('');
}

export function getPureMolecularFormula(item) {
  if (!item) return '';
  const parts = [];
  for (const el of ['C', 'H', 'O', 'N', 'Cl', 'Br']) {
    const count = Number(item[el]) || 0;
    if (count > 0) parts.push(count === 1 ? el : `${el}${toSubNumber(count)}`);
  }
  return parts.length > 0 ? parts.join('') : (item.formula || '');
}

export function getCleanSubstanceName(item) {
  if (!item) return '';
  const raw = String(item.substanceName || '').trim();
  if (raw && !/[₀-₉=≡]|CH₃|CH₂|COOH|NH₂|COCH|OOCH/.test(raw)) return raw;
  if (item.id === 'iso_12_triester') return 'khung triester glycerol';
  const stripped = raw
    .replace(/C[₀-₉\d]+H[₀-₉\d]+\([^)]+\)[₀-₉\d]*/g, '')
    .replace(/^\s*\(([^)]+)\)\s*$/, '$1')
    .trim();
  return stripped || getPureMolecularFormula(item);
}

export function getIsomerPromptText(item, { activeTab, activeCustomPrompt, isSolved }) {
  if (activeCustomPrompt) return `Vẽ công thức cấu tạo của ${activeCustomPrompt}.`;
  if (!item) return '';
  if (item.exactMatch || activeTab === 'draw-name') {
    return `Vẽ công thức cấu tạo của ${getCleanSubstanceName(item)}.`;
  }
  if (isSolved && item.desc) return item.desc;
  const mol = getPureMolecularFormula(item);
  const groupHint =
    item.requireGroup === 'ester'
      ? ' ester'
      : item.requireGroup === 'alcohol'
        ? ' alcohol'
        : item.requireGroup === 'carboxylic'
          ? ' carboxylic acid'
          : item.requireGroup === 'aldehyde'
            ? ' aldehyde'
            : item.requireGroup === 'ketone'
              ? ' ketone'
              : item.requireGroup === 'alkene'
                ? ' alkene'
                : item.requireGroup === 'alkyne'
                  ? ' alkyne'
                  : '';
  return `Vẽ các đồng phân${groupHint} của ${mol}.`;
}

export default function IsomerGame({
  items,
  onScore,
  soundEnabled,
  teacherMode,
  isTeacher = false,
  globalStreak,
  onResetFilter,
  lockedGrade = null,
  allowedGrades = [8, 9, 10, 11, 12],
  gradeFilter = 'all',
  onGradeChange,
  lessonFilter = 'all',
  onLessonChange,
}) {
  const teacherSession = useContext(TeacherSessionContext);
  const isStudentView = useIsStudentView();
  const [activeTab, setActiveTab] = useState('find'); // 'find' | 'draw-name' | 'sandbox'
  const [localGrade, setLocalGrade] = useState(lockedGrade !== null ? String(lockedGrade) : gradeFilter || 'all');
  const [localLesson, setLocalLesson] = useState(lessonFilter || 'all');
  const [displayStyle, setDisplayStyle] = useState('condensed'); // 'condensed' | 'skeletal' (Lớp 11-12)

  const [chIdx, setChIdx] = useState(0);
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  const [history, setHistory] = useState([]);
  const [tool, setTool] = useState('select');
  const [lockValence, setLockValence] = useState(true);
  const [pendingFrom, setPendingFrom] = useState(null);
  const [selected, setSelected] = useState(null);
  const [draggingNode, setDraggingNode] = useState(null);
  const [keoNoi, setKeoNoi] = useState(null); // lớp 11, 12: đang kéo từ một nguyên tử để nối
  const [elCuoi, setElCuoi] = useState('C'); // nguyên tố vừa dùng, kéo ra chỗ trống sẽ đặt nguyên tố này
  const [placePos, setPlacePos] = useState(null);
  const [dragToolPreview, setDragToolPreview] = useState(null);
  const [found, setFound] = useState([]);
  const [msg, setMsg] = useState(null);
  const [showHint, setShowHint] = useState(false);
  const [localScore, setLocalScore] = useState(0);
  const [scoredSigs, setScoredSigs] = useState(() => new Set());
  const [scoredNamedIds, setScoredNamedIds] = useState(() => new Set());

  // Đề nhanh giáo viên trong Tab 2
  const [teacherPromptDraft, setTeacherPromptDraft] = useState('');
  const [activeCustomPrompt, setActiveCustomPrompt] = useState('');

  const timer = useGameTimer(300);
  const { setRunning: setTimerRunning } = timer;
  useEffect(() => {
    setTimerRunning(activeTab !== 'sandbox');
  }, [activeTab, setTimerRunning]);
  const canvasRef = useRef(null);
  const svgElRef = useRef(null);
  const panDragRef = useRef(null);
  const [canvasBase, setCanvasBase] = useState({ w: 600, h: 420 });

  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return;
    const syncSize = () => {
      const r = el.getBoundingClientRect();
      if (r.width > 60 && r.height > 60) {
        setCanvasBase({ w: Math.round(r.width), h: Math.round(r.height) });
      }
    };
    syncSize();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(syncSize);
      ro.observe(el);
      return () => ro.disconnect();
    }
  }, [activeTab]);

  const zoomPan = useSvgZoomPan({
    baseWidth: canvasBase.w,
    baseHeight: canvasBase.h,
    svgRef: svgElRef,
    wheelTargetRef: canvasRef,
    cuonTrang: true,
    clampNodes: nodes,
  });

  // Cảm ứng: nếu chạm bắt đầu trên nguyên tử thì chặn cuộn trang khi kéo nguyên tử
  const touchOnAtomRef = useRef(false);
  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return undefined;
    const onTouchStart = (e) => {
      touchOnAtomRef.current = Boolean(e.target?.closest?.('[data-atom-node="true"]'));
    };
    const onTouchMove = (e) => {
      if (touchOnAtomRef.current) {
        e.preventDefault();
      }
    };
    const onTouchEnd = () => {
      touchOnAtomRef.current = false;
    };
    el.addEventListener('touchstart', onTouchStart, { passive: true });
    el.addEventListener('touchmove', onTouchMove, { passive: false });
    el.addEventListener('touchend', onTouchEnd, { passive: true });
    el.addEventListener('touchcancel', onTouchEnd, { passive: true });
    return () => {
      el.removeEventListener('touchstart', onTouchStart);
      el.removeEventListener('touchmove', onTouchMove);
      el.removeEventListener('touchend', onTouchEnd);
      el.removeEventListener('touchcancel', onTouchEnd);
    };
  }, [activeTab]);

  // Đổi câu hoặc đổi tab thì khung vẽ trở về nhìn thấy đủ hình
  useEffect(() => {
    zoomPan.fitView();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chIdx, activeTab, localGrade, localLesson]);

  // Đồng bộ filter khối & bài học từ App (Sidebar / URL)
  useEffect(() => {
    if (lockedGrade !== null && lockedGrade !== undefined) {
      setLocalGrade(String(lockedGrade));
    } else {
      setLocalGrade(gradeFilter || 'all');
    }
  }, [lockedGrade, gradeFilter]);

  useEffect(() => {
    setLocalLesson(lessonFilter || 'all');
  }, [lessonFilter]);

  const effectiveGrade = lockedGrade !== null && lockedGrade !== undefined ? String(lockedGrade) : localGrade;

  // Khả dụng các khối có phần hữu cơ được phép xem
  const gradeOptions = useMemo(() => {
    if (lockedGrade !== null && lockedGrade !== undefined) return [];
    return ISOMER_GRADES.filter(
      (g) => g.id === 'all' || (allowedGrades.includes(Number(g.id)) && [9, 11, 12].includes(Number(g.id))),
    );
  }, [lockedGrade, allowedGrades]);

  useEffect(() => {
    if (isStudentView && activeTab === 'sandbox') {
      setActiveTab('find');
    }
  }, [isStudentView, activeTab]);

  // Danh sách bài học tầng 2 từ curriculumKNTT.js (ẩn bài có 0 mẫu)
  const lessonGroups = useMemo(() => {
    const gradesToLoad =
      effectiveGrade !== 'all'
        ? [Number(effectiveGrade)].filter((g) => [9, 11, 12].includes(g))
        : [9, 11, 12].filter((g) => allowedGrades.includes(g));

    const itemCountByLesson = {};
    items.forEach((it) => {
      if (it.lesson) {
        itemCountByLesson[it.lesson] = (itemCountByLesson[it.lesson] || 0) + 1;
      }
    });

    return gradesToLoad
      .map((g) => {
        const organicLessons = getLessonsByGrade(g, { organicOnly: true });
        return {
          grade: g,
          label: `Lớp ${g} · SGK KNTT`,
          lessons: organicLessons
            .map((l) => ({
              ...l,
              count: itemCountByLesson[l.id] || 0,
            }))
            .filter((l) => l.count > 0),
        };
      })
      .filter((grp) => grp.lessons.length > 0);
  }, [effectiveGrade, allowedGrades, items]);

  // Lọc danh sách bài tập theo tầng 1 (khối) và tầng 2 (bài học) rồi chuẩn hóa qua CurriculumFilterBar
  const baseFilteredItems = useMemo(() => {
    return sortItemsByCurriculum(
      items.filter((it) => {
        if (effectiveGrade !== 'all' && String(it.grade) !== effectiveGrade) return false;
        if (localLesson !== 'all' && it.lesson !== localLesson) return false;
        return true;
      }),
    );
  }, [items, effectiveGrade, localLesson]);

  const {
    filteredItems,
    resetCurriculumFilter,
    filterProps,
  } = useCurriculumFilter(baseFilteredItems, { gradeFilter: effectiveGrade });

  // Ở Tab 2 ưu tiên các bài có exactMatch hoặc tất cả bài đã lọc
  const activeList = useMemo(() => {
    if (activeTab !== 'draw-name') return filteredItems;
    const named = filteredItems.filter((it) => it.exactMatch || it.substanceName);
    return named.length > 0 ? named : filteredItems;
  }, [filteredItems, activeTab]);

  const baiLam = useLuuBaiLam(`isomer_${activeTab}`, activeList);
  const itemsKey = useMemo(() => activeList.map((it) => it.id).join('|'), [activeList]);
  const prevItemsKeyRef = useRef(null);

  useEffect(() => {
    const isInitial = prevItemsKeyRef.current === null;
    prevItemsKeyRef.current = `${activeTab}_${itemsKey}`;
    setChIdx(isInitial ? baiLam.savedInitialIndex : 0);
  }, [itemsKey, activeTab]);

  const safeChIdx = activeList.length > 0 ? Math.min(chIdx, activeList.length - 1) : 0;
  const ch = activeList[safeChIdx];
  const currentChId = ch?.id || '';
  const isExpandedMode = ch?.grade === 9;
  const isSkeletal = !isExpandedMode && displayStyle === 'skeletal';

  useEffect(() => {
    if (!currentChId) return;
    baiLam.setLastPosition(currentChId, safeChIdx);
    const saved = baiLam.getSaved(currentChId);
    if (saved) {
      setNodes(Array.isArray(saved.nodes) ? saved.nodes : []);
      setEdges(Array.isArray(saved.edges) ? saved.edges : []);
      setHistory([]);
      setPendingFrom(null);
      setSelected(null);
      setPlacePos(null);
      setFound(Array.isArray(saved.found) ? saved.found : []);
      setMsg(saved.msg ?? null);
      setShowHint(Boolean(saved.showHint));
      setActiveCustomPrompt('');
    } else {
      setNodes([]);
      setEdges([]);
      setHistory([]);
      setPendingFrom(null);
      setSelected(null);
      setPlacePos(null);
      setFound([]);
      setMsg(null);
      setShowHint(false);
      setActiveCustomPrompt('');
    }
  }, [currentChId, activeTab]);

  // Lưu bài vẽ và trạng thái theo từng câu khi vẽ hoặc khi có kết quả chấm
  useEffect(() => {
    if (!currentChId) return;
    if (nodes.length === 0 && edges.length === 0 && !msg && found.length === 0) return;
    const prevSaved = baiLam.getSaved(currentChId);
    const result = msg ? (msg.ok ? 'dung' : 'sai') : (prevSaved?.result || null);
    baiLam.recordState(currentChId, {
      nodes,
      edges,
      found,
      msg,
      showHint,
      result,
    });
  }, [currentChId, nodes, edges, found, msg, showHint]);

  const handleTier1GradeSelect = (gId) => {
    if (lockedGrade !== null && lockedGrade !== undefined) return;
    setLocalGrade(gId);
    setLocalLesson('all');
    resetCurriculumFilter();
    if (onGradeChange) onGradeChange(gId);
    if (onLessonChange) onLessonChange('all');
    playSound('click', soundEnabled);
  };

  const handleTier2LessonSelect = (lId) => {
    setLocalLesson(lId);
    resetCurriculumFilter();
    if (onLessonChange) onLessonChange(lId);
    playSound('click', soundEnabled);
  };

  const pushHistory = useCallback((n, e) => {
    setHistory((prev) => [...prev.slice(-20), { nodes: n, edges: e }]);
  }, []);

  const deleteSelected = useCallback(() => {
    if (!selected) return;
    pushHistory(nodes, edges);
    if (selected.kind === 'node') {
      setNodes((p) => p.filter((n) => n.id !== selected.id));
      setEdges((p) => p.filter((e) => e.from !== selected.id && e.to !== selected.id));
    } else {
      setEdges((p) => p.filter((e) => e.id !== selected.id));
    }
    setSelected(null);
    setPendingFrom(null);
    setMsg(null);
    playSound('click', soundEnabled);
  }, [selected, nodes, edges, pushHistory, soundEnabled]);

  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'Escape') {
        setPendingFrom(null);
        setSelected(null);
        setPlacePos(null);
        return;
      }
      if ((e.key === 'Delete' || e.key === 'Backspace') && selected && activeTab !== 'sandbox') {
        e.preventDefault();
        deleteSelected();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selected, deleteSelected, activeTab]);

  const resetChallenge = (i) => {
    const clamped = Math.max(0, Math.min(Number(i) || 0, Math.max(0, activeList.length - 1)));
    setChIdx(clamped);
    zoomPan.fitView();
  };

  const handleRedoCurrentChallenge = () => {
    if (ch?.id) baiLam.clearState(ch.id);
    setNodes([]);
    setEdges([]);
    setHistory([]);
    setPendingFrom(null);
    setSelected(null);
    setPlacePos(null);
    setFound([]);
    setMsg(null);
    setShowHint(false);
    setActiveCustomPrompt('');
    zoomPan.fitView();
  };

  const handleApplyTeacherPrompt = (e) => {
    e.preventDefault();
    const q = teacherPromptDraft.trim();
    if (!q) {
      setActiveCustomPrompt('');
      return;
    }
    const lower = q.toLowerCase();
    const matchedIdx = activeList.findIndex(
      (it) =>
        it.substanceName?.toLowerCase() === lower ||
        it.title?.toLowerCase().includes(lower) ||
        it.formula?.toLowerCase() === lower,
    );
    if (matchedIdx >= 0) {
      resetChallenge(matchedIdx);
      setActiveCustomPrompt(q);
      setMsg({ ok: true, text: `Đã khớp chất "${activeList[matchedIdx].substanceName || activeList[matchedIdx].title}" trong ngân hàng để chấm tự động.` });
    } else {
      setNodes([]);
      setEdges([]);
      setMsg(null);
      setActiveCustomPrompt(q);
    }
    playSound('click', soundEnabled);
  };

  // Lớp 11, 12: áp kết quả của một thao tác trong bangVeZigzag.js, mỗi thao tác là một bước hoàn tác
  const apDung = (kq) => {
    setPendingFrom(null);
    setPlacePos(null);
    if (kq.loi) {
      playSound('wrong', soundEnabled);
      setMsg({ ok: false, text: kq.loi });
      return false;
    }
    pushHistory(nodes, edges);
    setNodes(kq.nodes);
    setEdges(kq.edges);
    if (kq.chon) setSelected({ kind: 'node', id: kq.chon });
    if (['single', 'double', 'triple'].includes(tool)) setTool('select');
    setMsg(null);
    playSound('snap', soundEnabled);
    const le = 30;
    const raNgoai = kq.nodes.some(
      (n) =>
        n.x < zoomPan.panX + le || n.x > zoomPan.panX + zoomPan.viewW - le ||
        n.y < zoomPan.panY + le || n.y > zoomPan.panY + zoomPan.viewH - le,
    );
    if (raNgoai) zoomPan.fitView(kq.nodes);
    return true;
  };

  const hinh = { nodes, edges };
  const bacDangChon = ['single', 'double', 'triple'].includes(tool) ? tool : 'single';
  const giuaKhung = () => ({ x: zoomPan.panX + zoomPan.viewW / 2, y: zoomPan.panY + zoomPan.viewH / 2 });

  // Bấm C, O, N: nối ngay vào nguyên tử đang chọn. Khung trống hoặc vừa chạm chỗ trống thì đặt tại đó
  const themNguyenTo = (el) => {
    setElCuoi(el);
    const p = placePos || (nodes.length === 0 ? giuaKhung() : null);
    if (p) return apDung(datDau(hinh, el, p.x, p.y));
    const goc = timChoNoi(hinh, selected);
    if (!goc) return apDung({ loi: 'Các nguyên tử đã đủ liên kết. Chạm vào chỗ trống để đặt nguyên tử mới.' });
    return apDung(noiThem(hinh, goc, el, bacDangChon, { khoa: lockValence }));
  };

  const themNhom = (id) => {
    let s = hinh;
    let goc = placePos ? null : timChoNoi(hinh, selected);
    if (!goc) {
      const p = placePos || giuaKhung();
      s = datDau(hinh, 'C', p.x, p.y);
      goc = s.nodes[s.nodes.length - 1];
    }
    apDung(ganNhom(s, goc, id));
  };

  const addAtom = (el, xOverride, yOverride) => {
    if (!isExpandedMode && xOverride === undefined) {
      themNguyenTo(el);
      return;
    }
    playSound('click', soundEnabled);
    const vcx = zoomPan.panX + zoomPan.viewW / 2;
    const vcy = zoomPan.panY + zoomPan.viewH / 2;
    const angle = (nodes.length * 1.15) % (Math.PI * 2);
    const r = nodes.length === 0 ? 0 : 72 + (nodes.length % 3) * 28;
    const x = Math.round(xOverride ?? placePos?.x ?? (vcx + Math.cos(angle) * r));
    const y = Math.round(yOverride ?? placePos?.y ?? (vcy + Math.sin(angle) * r));
    pushHistory(nodes, edges);
    const nn = { id: `ct_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, el, x, y };
    setNodes((p) => [...p, nn]);
    setSelected({ kind: 'node', id: nn.id });
    setPlacePos(null);
    setMsg(null);
  };

  const addQuickBenzeneRing = () => {
    const goc = placePos || !nodes.length ? null : timChoNoi(hinh, selected);
    if (goc) {
      apDung(ganVong(hinh, goc));
      return;
    }
    const vcx = zoomPan.panX + zoomPan.viewW / 2;
    const vcy = zoomPan.panY + zoomPan.viewH / 2;
    const cx = placePos?.x ?? Math.round(vcx);
    const cy = placePos?.y ?? Math.round(vcy);
    const tpl = createBenzeneRingTemplate(cx, cy, null, nodes, edges, { w: canvasBase.w, h: canvasBase.h });
    pushHistory(nodes, edges);
    setNodes((p) => [...p, ...tpl.newNodes]);
    setEdges((p) => [...p, ...tpl.newEdges]);
    setPlacePos(null);
    setSelected(null);
    setMsg(null);
    playSound('snap', soundEnabled);
  };

  const stats = demLienKetPhanTu(nodes, edges, !isExpandedMode);

  const upsertEdge = (fromId, toId, type) => {
    const ex = edges.find((ed) => (ed.from === fromId && ed.to === toId) || (ed.to === fromId && ed.from === toId));
    const otherEdges = edges.filter((ed) => ed.id !== ex?.id);
    const fromNode = nodes.find((n) => n.id === fromId);
    const toNode = nodes.find((n) => n.id === toId);
    if (lockValence) {
      const check = validateOrganicBondQuota(fromNode, toNode, type, otherEdges);
      if (!check.ok) {
        playSound('wrong', soundEnabled);
        setMsg({ ok: false, text: check.reason });
        return false;
      }
    }
    pushHistory(nodes, edges);
    if (ex) {
      setEdges(edges.map((ed) => (ed.id === ex.id ? { ...ed, from: fromId, to: toId, type } : ed)));
      setSelected({ kind: 'edge', id: ex.id });
    } else {
      const ne = { id: `ce_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, from: fromId, to: toId, type };
      setEdges([...edges, ne]);
      setSelected({ kind: 'edge', id: ne.id });
    }
    playSound('snap', soundEnabled);
    setMsg(null);
    return true;
  };

  const removeNodeById = (nodeId) => {
    pushHistory(nodes, edges);
    setNodes((p) => p.filter((n) => n.id !== nodeId));
    setEdges((p) => p.filter((e) => e.from !== nodeId && e.to !== nodeId));
    if (selected?.id === nodeId) setSelected(null);
    if (pendingFrom === nodeId) setPendingFrom(null);
    playSound('click', soundEnabled);
    setMsg(null);
  };

  const removeEdgeById = (edgeId) => {
    pushHistory(nodes, edges);
    setEdges((p) => p.filter((e) => e.id !== edgeId));
    if (selected?.id === edgeId) setSelected(null);
    playSound('click', soundEnabled);
    setMsg(null);
  };

  const handleNodePointerDown = (e, node) => {
    if (e.isPrimary === false) return;
    if (e.button === 1 || zoomPan.spacePressed) {
      e.stopPropagation();
      panDragRef.current = {
        startX: e.clientX,
        startY: e.clientY,
        lastX: e.clientX,
        lastY: e.clientY,
        moved: true,
      };
      return;
    }
    e.stopPropagation();
    if (e.button === 2) return;
    setPlacePos(null);

    if (tool === 'eraser') {
      removeNodeById(node.id);
      return;
    }

    if (['single', 'double', 'triple'].includes(tool) && !e.shiftKey) {
      if (!pendingFrom) {
        if (lockValence) {
          const maxV = getOrganicValence(node.el);
          const req = getBondOrder(tool);
          if (maxV < req) {
            playSound('wrong', soundEnabled);
            setSelected({ kind: 'node', id: node.id });
            setMsg({ ok: false, text: `Nguyên tử ${node.el} hóa trị ${maxV}, không thể tạo liên kết bậc ${req}!` });
            return;
          }
        }
        setPendingFrom(node.id);
        setSelected({ kind: 'node', id: node.id });
        playSound('click', soundEnabled);
      } else if (pendingFrom === node.id) {
        setPendingFrom(null);
      } else {
        upsertEdge(pendingFrom, node.id, tool);
        setPendingFrom(null);
      }
      return;
    }

    setSelected({ kind: 'node', id: node.id });
    const worldPt = zoomPan.toWorldPoint(e.clientX, e.clientY);
    if (!isExpandedMode && tool !== 'move' && !e.shiftKey) {
      setKeoNoi({ goc: node, x0: worldPt.x, y0: worldPt.y, x: node.x, y: node.y, dich: null, daKeo: false });
      return;
    }
    setDraggingNode({
      id: node.id,
      offsetX: worldPt.x - node.x,
      offsetY: worldPt.y - node.y,
      origNodes: nodes,
      origEdges: edges,
      moved: false,
    });
  };

  const handleEdgePointerDown = (e, edge) => {
    if (e.isPrimary === false) return;
    e.stopPropagation();
    if (e.button === 2) return;
    setPlacePos(null);
    setPendingFrom(null);

    if (tool === 'eraser') {
      removeEdgeById(edge.id);
      return;
    }
    if (['single', 'double', 'triple'].includes(tool)) {
      upsertEdge(edge.from, edge.to, tool);
      return;
    }
    if (!isExpandedMode && tool === 'select') apDung(doiBac(hinh, edge.id, { khoa: lockValence }));
    setSelected({ kind: 'edge', id: edge.id });
  };

  const handleEdgeDoubleClick = (e, edge) => {
    e.stopPropagation();
    if (tool === 'eraser' || !isExpandedMode) return;
    const n1 = nodes.find((n) => n.id === edge.from);
    const n2 = nodes.find((n) => n.id === edge.to);
    const otherEdges = edges.filter((ed) => ed.id !== edge.id);
    const ord = ['single', 'double', 'triple'];
    const curIdx = ord.indexOf(edge.type);
    let chosen = ord[(curIdx + 1) % ord.length];
    if (lockValence) {
      let valid = null;
      for (let step = 1; step <= ord.length; step++) {
        const cand = ord[(curIdx + step) % ord.length];
        if (validateOrganicBondQuota(n1, n2, cand, otherEdges).ok) {
          valid = cand;
          break;
        }
      }
      if (!valid) {
        playSound('wrong', soundEnabled);
        setMsg({ ok: false, text: `Không thể đổi bậc liên kết giữa ${n1?.el} và ${n2?.el} vì đã chạm hóa trị tối đa.` });
        return;
      }
      chosen = valid;
    }
    pushHistory(nodes, edges);
    setEdges((p) => p.map((ed) => (ed.id === edge.id ? { ...ed, type: chosen } : ed)));
    setSelected({ kind: 'edge', id: edge.id });
    playSound('snap', soundEnabled);
    setMsg(null);
  };

  const handleUndo = () => {
    if (!history.length) return;
    const last = history[history.length - 1];
    setNodes(last.nodes);
    setEdges(last.edges);
    setHistory((h) => h.slice(0, -1));
    setSelected(null);
    setPendingFrom(null);
  };

  const handleSubmit = () => {
    if (!nodes.length || !ch) return;
    const over = nodes.find((n) => getBondSum(n.id, edges) > getOrganicValence(n.el));
    if (over) {
      playSound('wrong', soundEnabled);
      return setMsg({ ok: false, text: `Nguyên tử ${over.el} vượt hóa trị (${getOrganicValence(over.el)})!` });
    }

    const vis = new Set([nodes[0].id]);
    const q = [nodes[0].id];
    while (q.length) {
      const cur = q.shift();
      edges.forEach((e) => {
        const nxt = e.from === cur ? e.to : e.to === cur ? e.from : null;
        if (nxt && !vis.has(nxt)) {
          vis.add(nxt);
          q.push(nxt);
        }
      });
    }
    if (vis.size !== nodes.length) {
      playSound('wrong', soundEnabled);
      return setMsg({ ok: false, text: 'Phân tử phải nối liền thành một khối thống nhất (không để nguyên tử đứng rời).' });
    }

    // Kiểm tra chế độ đề tự nhập của Giáo viên (không trùng tên chất nào trong DB)
    const isUnmatchedTeacherPrompt =
      activeTab === 'draw-name' &&
      activeCustomPrompt &&
      !activeList.some(
        (it) =>
          it.id === ch.id &&
          (it.substanceName?.toLowerCase() === activeCustomPrompt.toLowerCase() ||
            it.title?.toLowerCase().includes(activeCustomPrompt.toLowerCase()) ||
            it.formula?.toLowerCase() === activeCustomPrompt.toLowerCase()),
      );

    if (isUnmatchedTeacherPrompt) {
      const under = isExpandedMode ? nodes.find((n) => getBondSum(n.id, edges) < getOrganicValence(n.el)) : null;
      if (under) {
        playSound('wrong', soundEnabled);
        return setMsg({ ok: false, text: `Nguyên tử ${under.el} chưa đủ hóa trị (${getBondSum(under.id, edges)}/${getOrganicValence(under.el)})!` });
      }
      playSound('correct', soundEnabled);
      return setMsg({ ok: true, text: `Cấu tạo cho đề "${activeCustomPrompt}" hợp lệ về mặt hóa trị và nối liền khối.` });
    }

    if (ch.acyclic && edges.length >= nodes.length) {
      playSound('wrong', soundEnabled);
      return setMsg({ ok: false, text: 'Bài này chỉ tính cấu tạo mạch hở (không tạo vòng).' });
    }

    const cC = nodes.filter((n) => n.el === 'C').length;
    const oC = nodes.filter((n) => n.el === 'O').length;
    const nC = nodes.filter((n) => n.el === 'N').length;
    const clC = nodes.filter((n) => n.el === 'Cl').length;
    const brC = nodes.filter((n) => n.el === 'Br').length;
    const hC = isExpandedMode
      ? nodes.filter((n) => n.el === 'H').length
      : nodes.reduce((s, n) => s + (getOrganicValence(n.el) - getBondSum(n.id, edges)), 0);

    const reqO = ch.O || 0;
    const reqN = ch.N || 0;
    const reqCl = ch.Cl || 0;
    const reqBr = ch.Br || 0;

    if (cC !== ch.C || oC !== reqO || nC !== reqN || clC !== reqCl || brC !== reqBr || hC !== ch.H) {
      playSound('wrong', soundEnabled);
      return setMsg({
        ok: false,
        text: isExpandedMode
          ? `CTCT khai triển hiện có ${cC} C, ${hC} H${reqO || oC ? `, ${oC} O` : ''}${reqN || nC ? `, ${nC} N` : ''}${reqCl || clC ? `, ${clC} Cl` : ''}${reqBr || brC ? `, ${brC} Br` : ''} – cần đặt đủ ${ch.C} C, ${ch.H} H${reqO ? `, ${reqO} O` : ''}${reqN ? `, ${reqN} N` : ''}${reqCl ? `, ${reqCl} Cl` : ''}${reqBr ? `, ${reqBr} Br` : ''} cho ${ch.formula}!`
          : `Hình đang là ${formatFormulaFromCounts({ C: cC, H: hC, O: oC, N: nC, Cl: clC, Br: brC })}, chưa đúng ${getPureMolecularFormula(ch)}. ${soSanhCongThuc({ C: cC, H: hC, O: oC, N: nC, Cl: clC, Br: brC }, ch)}`,
      });
    }

    if (isExpandedMode) {
      const under = nodes.find((n) => getBondSum(n.id, edges) < getOrganicValence(n.el));
      if (under) {
        const used = getBondSum(under.id, edges);
        const reqV = getOrganicValence(under.el);
        playSound('wrong', soundEnabled);
        return setMsg({
          ok: false,
          text: `Nguyên tử ${under.el} chưa đủ hóa trị (hiện có ${used}/${reqV} gạch liên kết). Hãy nối thêm liên kết cho đủ C=4, O=2, H/Cl=1.`,
        });
      }
    }

    if (ch.requireGroup && !hasRequiredFunctionalGroup(ch.requireGroup, nodes, edges)) {
      playSound('wrong', soundEnabled);
      const dangCo = isExpandedMode ? [] : nhomDangCo(nodes, edges);
      return setMsg({
        ok: false,
        text: `${getFunctionalGroupErrorMessage(ch.requireGroup)}${dangCo.length ? ` Hình của em đang có: ${dangCo.join(', ')}.` : ''}`,
      });
    }

    const sig = computeCanonicalSignature(nodes, edges);

    // Câu hỏi đích danh một chất thì phải khớp đúng chất đó, ở cả hai tab
    if (ch.exactMatch && ch.sample) {
      const sampleGraph = ch.sample();
      const targetSig = computeCanonicalSignature(sampleGraph.nodes, sampleGraph.edges);
      if (sig !== targetSig) {
        playSound('wrong', soundEnabled);
        return setMsg({
          ok: false,
          text: diagnoseStructureMismatch(nodes, edges, sampleGraph.nodes, sampleGraph.edges),
        });
      }
    }

    // Tab 2: Vẽ theo tên
    if (activeTab === 'draw-name') {
      playSound('correct', soundEnabled);
      if (!scoredNamedIds.has(ch.id)) {
        setScoredNamedIds((prev) => new Set(prev).add(ch.id));
        setLocalScore((s) => s + 25);
        onScore(25, true, { id: ch.id, topic: ch.substanceName || ch.title, title: ch.title });
      }
      return setMsg({
        ok: true,
        text: `Chính xác. Bạn đã vẽ đúng cấu tạo của ${ch.substanceName || ch.title} (${ch.formula})!`,
      });
    }

    // Tab 1: Tìm đồng phân
    if (found.some((f) => f.sig === sig)) {
      playSound('wrong', soundEnabled);
      return setMsg({ ok: false, text: 'Cấu tạo này đã tìm được rồi (chỉ xoay góc khác).' });
    }
    playSound('correct', soundEnabled);
    const scoreKey = `${ch.id}::${sig}`;
    if (!scoredSigs.has(scoreKey)) {
      setScoredSigs((prev) => new Set(prev).add(scoreKey));
      setLocalScore((s) => s + 20);
      onScore(20, true, { id: scoreKey, topic: `${ch.formula} (${ch.title})`, title: ch.title });
    }
    const nf = [...found, { sig }];
    setFound(nf);
    setMsg({
      ok: true,
      text:
        nf.length === ch.target
          ? `Đúng. Đã hoàn thành đủ ${ch.target}/${ch.target} cấu tạo của ${ch.formula}!`
          : `Đã lưu đồng phân #${nf.length}/${ch.target}!`,
    });
  };

  // Phím tắt lớp 11, 12. Không chạy khi đang gõ chữ, đang mở hộp thoại, hoặc khi Bút giảng bài đã nhận phím đó
  const phimRef = useRef(null);
  phimRef.current = (e) => {
    if (activeTab === 'sandbox' || isExpandedMode || !ch || e.defaultPrevented || e.repeat) return;
    const dang = document.activeElement;
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(dang?.tagName) || dang?.isContentEditable) return;
    if (document.querySelector('dialog[open], [role="dialog"]')) return;
    const k = String(e.key || '').toLowerCase();
    if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && k === 'z') {
      e.preventDefault();
      handleUndo();
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const el = { c: 'C', o: 'O', n: 'N' }[k];
    if (el && (el === 'C' || (ch[el] || 0) > 0)) {
      e.preventDefault();
      themNguyenTo(el);
    } else if (['1', '2', '3'].includes(k)) {
      e.preventDefault();
      setPendingFrom(null);
      setTool(['single', 'double', 'triple'][Number(k) - 1]);
    } else if (k === 'enter' && (!['BUTTON', 'A', 'SUMMARY'].includes(dang?.tagName) || dang.closest('[data-cong-cu-ve]'))) {
      e.preventDefault();
      handleSubmit();
    }
  };
  useEffect(() => {
    const f = (e) => phimRef.current?.(e);
    window.addEventListener('keydown', f);
    return () => window.removeEventListener('keydown', f);
  }, []);

  const renderEdge = (edge) => {
    const n1 = nodes.find((n) => n.id === edge.from);
    const n2 = nodes.find((n) => n.id === edge.to);
    if (!n1 || !n2) return null;
    const dx = n2.x - n1.x;
    const dy = n2.y - n1.y;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len;
    const uy = dy / len;
    const px = -uy;
    const py = ux;

    const lbl1 = getCondensedAtomLabel(n1, edges, { isExpanded: isExpandedMode, isSkeletal });
    const lbl2 = getCondensedAtomLabel(n2, edges, { isExpanded: isExpandedMode, isSkeletal });
    const r1 = lbl1 === '' ? 2 : isExpandedMode && n1.el === 'H' ? 16 : 21;
    const r2 = lbl2 === '' ? 2 : isExpandedMode && n2.el === 'H' ? 16 : 21;
    const x1 = n1.x + ux * r1;
    const y1 = n1.y + uy * r1;
    const x2 = n2.x - ux * r2;
    const y2 = n2.y - uy * r2;

    const blockedByMid = nodes.some((m) => {
      if (m.id === n1.id || m.id === n2.id) return false;
      const t = ((m.x - n1.x) * dx + (m.y - n1.y) * dy) / (len * len);
      if (t <= 0.14 || t >= 0.86) return false;
      return Math.hypot(m.x - (n1.x + t * dx), m.y - (n1.y + t * dy)) < 24;
    });

    const isSel = selected?.kind === 'edge' && selected.id === edge.id;
    const stroke = isSel ? '#E84A27' : '#1B263B';
    const order = getBondOrder(edge.type);
    const offsets = order === 1 ? [0] : order === 2 ? [-4.2, 4.2] : [-5.8, 0, 5.8];
    const strokeW = order === 1 ? 3.2 : order === 2 ? 2.7 : 2.3;
    const curveAmp = blockedByMid ? 76 : 0;
    const mx = (x1 + x2) / 2 + px * curveAmp;
    const my = (y1 + y2) / 2 + py * curveAmp;

    return (
      <g
        key={edge.id}
        onPointerDown={(e) => handleEdgePointerDown(e, edge)}
        onDoubleClick={(e) => handleEdgeDoubleClick(e, edge)}
        onContextMenu={(e) => {
          e.preventDefault();
          e.stopPropagation();
          removeEdgeById(edge.id);
        }}
        className="cursor-pointer"
      >
        {blockedByMid ? (
          <path d={`M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`} fill="none" stroke={isSel ? '#FED7AA' : 'transparent'} strokeWidth={18} strokeLinecap="round" />
        ) : (
          <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={isSel ? '#FED7AA' : 'transparent'} strokeWidth={18} strokeLinecap="round" />
        )}
        {offsets.map((off, idx) =>
          blockedByMid ? (
            <path
              key={idx}
              d={`M ${x1 + px * off} ${y1 + py * off} Q ${mx + px * off} ${my + py * off} ${x2 + px * off} ${y2 + py * off}`}
              fill="none"
              stroke={stroke}
              strokeWidth={strokeW}
              strokeLinecap="round"
            />
          ) : (
            <line
              key={idx}
              x1={x1 + px * off}
              y1={y1 + py * off}
              x2={x2 + px * off}
              y2={y2 + py * off}
              stroke={stroke}
              strokeWidth={strokeW}
              strokeLinecap="round"
            />
          ),
        )}
      </g>
    );
  };

  // Thanh 3 Tab + Bộ lọc 2 tầng (màn hình học sinh ẩn hàng lọc KHỐI, BÀI HỌC và Sandbox)
  const visibleModeTabs = isStudentView
    ? MODE_TABS.filter((t) => t.id !== 'sandbox')
    : MODE_TABS;

  const renderTopControls = () => (
    <div className="bg-white rounded-2xl p-3 border border-slate-200 shadow-xs space-y-2.5 max-w-full overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex flex-wrap gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200">
          {visibleModeTabs.map(({ id, label, Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setActiveTab(id);
                  playSound('click', soundEnabled);
                }}
                className={`px-3.5 py-2 rounded-lg text-xs font-extrabold flex items-center gap-1.5 transition cursor-pointer ${
                  active ? 'bg-[#E84A27] text-white shadow-xs' : 'text-slate-700 hover:bg-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" /> {label}
              </button>
            );
          })}
        </div>

        {!isStudentView && activeTab !== 'sandbox' && (
          <div className="text-xs font-semibold text-slate-500">
            Đang lọc: <b className="text-[#1B263B]">{activeList.length}</b> bài tập
          </div>
        )}
      </div>

      {!isStudentView && activeTab !== 'sandbox' && (
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 min-w-0">
          {/* Tầng 1: Khối lớp (ẩn khi lockedGrade !== null) */}
          {gradeOptions.length > 0 && (
            <div className="flex items-center gap-1 flex-wrap min-w-0" data-testid="isomer-grade-filter">
              <span className="text-[11px] font-extrabold uppercase text-slate-400 mr-1 flex items-center gap-1">
                <Filter className="w-3 h-3" /> Khối:
              </span>
              {gradeOptions.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => handleTier1GradeSelect(g.id)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition cursor-pointer ${
                    effectiveGrade === g.id
                      ? 'bg-[#1B263B] text-white border-[#1B263B]'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>
          )}

          {/* Tầng 2: Bài học theo KNTT 2018 */}
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-1.5 basis-full sm:basis-auto sm:flex-1 min-w-0 w-full sm:w-auto">
            <span className="text-[11px] font-extrabold uppercase text-slate-400 shrink-0 flex items-center gap-1">
              <BookOpen className="w-3 h-3" /> Bài học:
            </span>
            <select
              data-testid="isomer-lesson-filter"
              value={localLesson}
              onChange={(e) => handleTier2LessonSelect(e.target.value)}
              className="flex-1 min-w-0 w-full max-w-full sm:max-w-[360px] bg-slate-50 border border-slate-200 text-slate-800 text-xs font-bold rounded-xl px-2.5 py-1.5 outline-none cursor-pointer"
            >
              <option value="all">Tất cả bài học Hữu cơ ({items.filter((it) => effectiveGrade === 'all' || String(it.grade) === effectiveGrade).length} bài)</option>
              {lessonGroups.map((grp) => (
                <optgroup key={grp.grade} label={grp.label}>
                  {grp.lessons.map((les) => (
                    <option key={les.id} value={les.id}>
                      {les.code}: {les.title} ({les.count} mẫu)
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>
        </div>
      )}
      {!isStudentView && activeTab !== 'sandbox' && (
        <CurriculumFilterBar {...filterProps} title="Lọc nhanh bài học & độ khó (SGK KNTT)" className="pt-2 border-t border-slate-100 rounded-xl shadow-none border-0 p-0 sm:p-0" />
      )}
      {(effectiveGrade === '11' || Number(ch?.grade) === 11) && teacherSession?.onNavigateFromKho && !teacherSession?.isRoomCodeStudent && (
        <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
          <span className="text-[#475569] font-medium">
            Muốn tìm đủ mọi đồng phân, mở{' '}
            <button
              type="button"
              data-testid="isomer-open-danhphap-btn"
              onClick={() => {
                teacherSession.onNavigateFromKho({
                  grade: 11,
                  gameId: 'danh_phap_hc',
                  subTab: 'sim_2',
                });
              }}
              className="font-bold text-[#1D4ED8] hover:underline cursor-pointer"
            >
              Danh pháp &amp; Đồng phân
            </button>
          </span>
        </div>
      )}
    </div>
  );

  if (activeTab === 'sandbox') {
    return (
      <div className="space-y-4">
        {renderTopControls()}
        <IsomerFreeDraw
          gradeFilter={effectiveGrade}
          lockedGrade={lockedGrade}
          teacherMode={teacherMode}
          soundEnabled={soundEnabled}
        />
        <QuickGuideCard
          steps={[
            'Lớp 9 (CTCT khai triển): tự đặt đủ nguyên tử C, H, O, Cl và nối đủ hóa trị; huy hiệu góc phải nhắc số liên kết còn thiếu.',
            'Lớp 11–12 (ChemDraw): chạm trống để đặt nguyên tử hoặc vòng benzen; chạm đỉnh để tự động mọc mạch zig-zag 120° (hoặc 180° khi có nối ba).',
            'Kéo nối đỉnh A → B để khép vòng kín; chạm trực tiếp lên cạnh nối để xoay vòng đơn → đôi → ba → đơn; chọn Tẩy để xóa nhanh.',
            'Góc trên bên phải bảng vẽ tự động tính công thức phân tử (Đang vẽ: ...), độ bất bão hòa k và bật cảnh báo đỏ nếu vượt hóa trị.',
          ]}
        />
      </div>
    );
  }

  if (!ch) {
    return (
      <div className="space-y-4">
        {renderTopControls()}
        <div className="bg-white border-2 border-dashed border-slate-300 rounded-2xl p-6 text-center space-y-3">
          <p className="text-sm font-bold text-slate-700">
            Bài học này chưa có bài tập đồng phân cố định trong bộ lọc hiện tại (thường là bài lý thuyết / ôn tập).
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={() => { handleTier2LessonSelect('all'); resetCurriculumFilter(); }}
              className="bg-[#1B263B] text-white text-xs font-bold px-4 py-2 rounded-xl cursor-pointer"
            >
              Xem tất cả bài học
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('sandbox')}
              className="bg-[#E84A27] text-white text-xs font-bold px-4 py-2 rounded-xl cursor-pointer"
            >
              Mở Vẽ tự do
            </button>
          </div>
        </div>
      </div>
    );
  }

  const lessonMeta = ch.lesson ? findLessonById(ch.lesson) : null;
  const pureFormula = getPureMolecularFormula(ch);
  const cleanSubstanceName = getCleanSubstanceName(ch);
  const isSolvedCurrent = Boolean(
    msg?.ok ||
      (ch.exactMatch && scoredNamedIds.has(ch.id)) ||
      (!ch.exactMatch && found.length >= (ch.target || 1)),
  );
  const hudTitle =
    activeTab === 'draw-name'
      ? cleanSubstanceName
      : teacherMode
        ? ch.formula
        : `Câu ${safeChIdx + 1}/${activeList.length} · ${pureFormula}`;
  const hudSubtitle =
    activeTab === 'draw-name'
      ? pureFormula
      : teacherMode
        ? `(${found.length}/${ch.target})`
        : undefined;
  const studentLineText = `Câu ${safeChIdx + 1}/${activeList.length} · ${pureFormula}`;

  const atomPalette = isExpandedMode
    ? [
        { el: 'H', sub: 'Hóa trị I' },
        { el: 'C', sub: 'Hóa trị IV' },
        ...((ch.O || 0) > 0 ? [{ el: 'O', sub: 'Hóa trị II' }] : []),
        ...((ch.N || 0) > 0 ? [{ el: 'N', sub: 'Hóa trị III' }] : []),
        ...((ch.Cl || 0) > 0 ? [{ el: 'Cl', sub: 'Hóa trị I' }] : []),
        ...((ch.Br || 0) > 0 ? [{ el: 'Br', sub: 'Hóa trị I' }] : []),
      ]
    : [
        { el: 'C', sub: 'Hóa trị IV' },
        ...((ch.O || 0) > 0 ? [{ el: 'O', sub: 'Hóa trị II' }] : []),
        ...((ch.N || 0) > 0 ? [{ el: 'N', sub: 'Hóa trị III' }] : []),
        ...((ch.Cl || 0) > 0 ? [{ el: 'Cl', sub: 'Hóa trị I' }] : []),
        ...((ch.Br || 0) > 0 ? [{ el: 'Br', sub: 'Hóa trị I' }] : []),
      ];

  const nhomDuocDung = isExpandedMode
    ? []
    : NHOM_NHANH.filter((x) => ['O', 'N'].every((el) => x.can.filter((y) => y === el).length <= (ch[el] || 0)));

  const cPlaced = nodes.filter((n) => n.el === 'C').length;
  const hPlaced = isExpandedMode
    ? nodes.filter((n) => n.el === 'H').length
    : nodes.reduce((s, n) => s + Math.max(0, getOrganicValence(n.el) - getBondSum(n.id, edges)), 0);
  const oPlaced = nodes.filter((n) => n.el === 'O').length;
  const nPlaced = nodes.filter((n) => n.el === 'N').length;
  const clPlaced = nodes.filter((n) => n.el === 'Cl').length;
  const brPlaced = nodes.filter((n) => n.el === 'Br').length;

  const selectedEdge = selected?.kind === 'edge' ? edges.find((e) => e.id === selected.id) : null;
  const displayPromptName = activeCustomPrompt || cleanSubstanceName;
  const promptText = getIsomerPromptText(ch, {
    activeTab,
    activeCustomPrompt,
    isSolved: isSolvedCurrent,
  });

  return (
    <div className="space-y-4">
      {renderTopControls()}

      <QuickCustomQuestionBar
        gameId="isomer"
        gameTitle="CTCT & Đồng phân"
        teacherMode={teacherMode}
        isTeacher={isTeacher}
        onScore={onScore}
        soundEnabled={soundEnabled}
      />

      <GameHUD
        studentLine={studentLineText}
        label={`Lớp ${ch.grade} • ${lessonMeta ? `${lessonMeta.code}: ${lessonMeta.title}` : getChapterLabel(ch.grade, ch.chapterId)}`}
        title={hudTitle}
        subtitle={hudSubtitle}
        timer={timer}
        score={localScore}
        streak={globalStreak}
        selector={
          <select
            value={safeChIdx}
            onChange={(e) => resetChallenge(Number(e.target.value))}
            className="bg-white/15 text-white text-xs sm:text-sm font-bold rounded-xl px-3 py-2 border border-white/20 outline-none cursor-pointer max-w-[260px]"
          >
            {activeList.map((item, i) => (
              <option key={item.id} value={i} className="text-slate-900">
                {teacherMode
                  ? `${i + 1}. [L${item.grade}] ${activeTab === 'draw-name' ? `${getCleanSubstanceName(item)} (${getPureMolecularFormula(item)})` : item.title}`
                  : `Câu ${i + 1} · ${activeTab === 'draw-name' ? getCleanSubstanceName(item) : getPureMolecularFormula(item)}`}
              </option>
            ))}
          </select>
        }
      />

      {/* Banner đề bài & Loa TTS ở Tab 2: Yêu cầu vẽ CTCT */}
      {activeTab === 'draw-name' && (
        <div className="bg-indigo-50/90 border-2 border-indigo-200 rounded-2xl p-3.5 shadow-xs space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5">
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-600">
                {activeCustomPrompt ? 'Đề Giáo viên yêu cầu vẽ CTCT' : 'Yêu cầu vẽ công thức cấu tạo'}
              </div>
              <div className="flex flex-wrap items-baseline gap-2.5">
                <span className="text-xl sm:text-2xl font-black text-[#1B263B]" data-testid="draw-name-prompt">
                  {displayPromptName}
                </span>
                {!activeCustomPrompt && (
                  <span className="text-xs font-extrabold px-2 py-0.5 rounded-lg bg-white text-indigo-700 border border-indigo-200">
                    {pureFormula}
                  </span>
                )}
              </div>
              {!activeCustomPrompt && isSolvedCurrent && ch.desc && (
                <div className="text-xs text-slate-600 font-medium">{ch.desc}</div>
              )}
            </div>

            <button
              type="button"
              data-testid="draw-name-tts-btn"
              onClick={() => speakEnglish(displayPromptName)}
              className="bg-white hover:bg-indigo-600 text-indigo-700 hover:text-white border-2 border-indigo-300 font-extrabold text-xs px-3.5 py-2 rounded-xl transition cursor-pointer flex items-center gap-1.5 shadow-xs"
            >
              <Volume2 className="w-4 h-4" /> Phát âm tên (TTS)
            </button>
          </div>

          {teacherMode && (
            <form onSubmit={handleApplyTeacherPrompt} className="flex flex-wrap items-center gap-2 pt-2 border-t border-indigo-200/70">
              <Presentation className="w-4 h-4 text-amber-700 shrink-0" />
              <input
                type="text"
                value={teacherPromptDraft}
                onChange={(e) => setTeacherPromptDraft(e.target.value)}
                placeholder="GV nhập nhanh tên chất cần vẽ (vd: 2-methylbutane, benzene, ethanol)..."
                className="flex-1 min-w-[220px] bg-white border border-indigo-300 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-800 outline-none focus:border-indigo-500"
              />
              <button
                type="submit"
                className="bg-[#1B263B] text-white text-xs font-bold px-3.5 py-1.5 rounded-xl cursor-pointer"
              >
                Ra đề nhanh
              </button>
              {activeCustomPrompt && (
                <button
                  type="button"
                  onClick={() => {
                    setTeacherPromptDraft('');
                    setActiveCustomPrompt('');
                  }}
                  className="bg-white text-slate-600 border border-slate-300 text-xs font-bold px-3 py-1.5 rounded-xl cursor-pointer"
                >
                  Hủy đề GV
                </button>
              )}
            </form>
          )}
        </div>
      )}

      <TeacherPanel enabled={teacherMode} items={activeList} currentIndex={chIdx % activeList.length} onSelectIndex={resetChallenge} currentItem={ch} />

      {/* Lớp 11, 12 trên điện thoại: bảng vẽ ở trên, công cụ ngay dưới, rồi tới nút nộp */}
      <div className="grid grid-cols-1 md:grid-cols-12 lg:grid-cols-12 gap-4">
        {/* Cột công cụ bên trái */}
        <div data-cong-cu-ve="" className={`${isExpandedMode ? '' : 'order-2 md:order-none'} min-w-0 md:col-span-4 lg:col-span-3 bg-white rounded-2xl p-3.5 border border-slate-200 shadow-xs space-y-3 h-fit`}>
          <div>
            <div className="text-[11px] font-extrabold uppercase text-slate-500 mb-1.5">{isExpandedMode ? 'Nguyên tử (Bấm / Kéo)' : 'Bấm để nối thêm nguyên tử'}</div>
            <div className={`grid ${atomPalette.length === 1 ? 'grid-cols-1' : isExpandedMode ? 'grid-cols-2' : 'grid-cols-3 md:grid-cols-2'} gap-1.5`}>
              {atomPalette.map(({ el, sub }) => {
                const m = ORGANIC_ATOM_META[el] || ORGANIC_ATOM_META.C;
                return (
                  <button
                    key={el}
                    type="button"
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.setData('text/plain', `atom:${el}`);
                      window.__chemDragType = `atom:${el}`;
                    }}
                    onDragEnd={() => {
                      setDragToolPreview(null);
                      window.__chemDragType = null;
                    }}
                    onClick={() => addAtom(el)}
                    className={`${m.bg} ${m.border} ${m.text} border-2 rounded-xl py-2 px-1.5 flex flex-col items-center justify-center cursor-grab`}
                  >
                    <span className="font-extrabold text-sm leading-none">{el}</span>
                    <span className="text-[10px] font-bold opacity-80 mt-0.5">{sub}</span>
                  </button>
                );
              })}
              {!isExpandedMode && (ch.C >= 6 || ch.requireGroup === 'arene' || ch.requireGroup === 'phenol') && (
                <button
                  type="button"
                  onClick={addQuickBenzeneRing}
                  className="col-span-full bg-orange-50 border-2 border-orange-200 text-[#E84A27] hover:bg-orange-100 rounded-xl py-1.5 px-2 flex items-center justify-center gap-1.5 text-xs font-extrabold cursor-pointer"
                >
                  <Hexagon className="w-3.5 h-3.5" /> + Đặt nhanh vòng benzene
                </button>
              )}
            </div>
          </div>

          {nhomDuocDung.length > 0 && (
            <div>
              <div className="text-[11px] font-extrabold uppercase text-slate-500 mb-1.5">Gắn nhanh nhóm</div>
              <div className="flex flex-wrap gap-1.5">
                {nhomDuocDung.map((x) => (
                  <button
                    key={x.id}
                    type="button"
                    data-testid={`isomer-nhom-${x.id}`}
                    onClick={() => themNhom(x.id)}
                    className="flex-1 min-w-[56px] bg-white border-2 border-slate-200 text-[#1B263B] hover:border-[#1B263B] rounded-xl py-2 px-2 text-xs font-extrabold cursor-pointer"
                  >
                    {x.nhan}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <div className="text-[11px] font-extrabold uppercase text-slate-500 mb-1.5">{isExpandedMode ? 'Liên kết (Kéo 2 NT / Bấm chọn)' : 'Chọn liên kết rồi bấm nguyên tử'}</div>
            <div className="grid grid-cols-3 gap-1.5">
              {BOND_TOOLS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData('text/plain', `bond:${t.id}`);
                    window.__chemDragType = `bond:${t.id}`;
                  }}
                  onDragEnd={() => {
                    setDragToolPreview(null);
                    window.__chemDragType = null;
                  }}
                  onClick={() => {
                    setTool(t.id);
                    setPendingFrom(null);
                  }}
                  className={`rounded-xl py-1.5 px-1 border-2 flex flex-col items-center cursor-grab ${
                    tool === t.id ? 'bg-[#1B263B] text-white border-[#1B263B]' : 'bg-white text-slate-700 border-slate-200'
                  }`}
                >
                  <span className="text-base font-black leading-none">{t.sym}</span>
                  <span className="text-[10px] font-bold mt-0.5">{t.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-[11px] font-extrabold uppercase text-slate-500 mb-1.5">Thao tác</div>
            <div className={`grid ${isExpandedMode ? 'grid-cols-2' : 'grid-cols-3'} gap-1.5`}>
              <button
                type="button"
                onClick={() => {
                  setTool('select');
                  setPendingFrom(null);
                }}
                className={`rounded-xl py-2 px-2 border-2 flex flex-col items-center justify-center cursor-pointer ${
                  tool === 'select' ? 'bg-[#E84A27] text-white border-[#E84A27]' : 'bg-white text-slate-700 border-slate-200'
                }`}
              >
                <MousePointer2 className="w-4 h-4" />
                <span className="text-[10px] font-bold mt-0.5">{isExpandedMode ? 'Chọn / Kéo' : 'Chọn / Nối'}</span>
              </button>
              {!isExpandedMode && (
                <button
                  type="button"
                  data-testid="isomer-move-btn"
                  onClick={() => {
                    setTool('move');
                    setPendingFrom(null);
                  }}
                  className={`rounded-xl py-2 px-2 border-2 flex flex-col items-center justify-center cursor-pointer ${
                    tool === 'move' ? 'bg-[#E84A27] text-white border-[#E84A27]' : 'bg-white text-slate-700 border-slate-200'
                  }`}
                >
                  <PenTool className="w-4 h-4" />
                  <span className="text-[10px] font-bold mt-0.5">Kéo đỉnh</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setTool('eraser');
                  setPendingFrom(null);
                }}
                className={`rounded-xl py-2 px-2 border-2 flex flex-col items-center justify-center cursor-pointer ${
                  tool === 'eraser' ? 'bg-red-600 text-white border-red-600' : 'bg-white text-red-600 border-red-200'
                }`}
              >
                <Trash2 className="w-4 h-4" />
                <span className="text-[10px] font-bold mt-0.5">Xóa nhanh</span>
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setLockValence((v) => !v)}
            className={`w-full rounded-xl px-3 py-2 text-xs font-bold border transition cursor-pointer ${
              lockValence ? 'bg-teal-50 border-teal-300 text-teal-800' : 'bg-slate-50 border-slate-200 text-slate-500'
            }`}
          >
            {lockValence ? '✓ Khóa hóa trị: BẬT' : 'Khóa hóa trị: TẮT'}
          </button>

          {activeTab === 'find' && (!isStudentView || !ch.exactMatch) && (
            <div className="pt-2 border-t border-slate-100 space-y-1.5">
              <div className="text-[11px] font-extrabold uppercase text-slate-500">
                {isStudentView && !ch.exactMatch
                  ? `Đã tìm: ${found.length} đồng phân`
                  : `Tiến độ (${found.length}/${ch.target})`}
              </div>
              {!isStudentView &&
                Array.from({ length: ch.target }).map((_, i) => (
                  <div
                    key={i}
                    className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center justify-between ${
                      found[i] ? 'bg-emerald-50 border-emerald-300 text-emerald-800' : 'bg-slate-50 border-dashed border-slate-200 text-slate-400'
                    }`}
                  >
                    <span>Cấu tạo #{i + 1}</span>
                    {found[i] ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : 'Chưa tìm'}
                  </div>
                ))}
            </div>
          )}
        </div>

        {/* Cột bảng vẽ chính */}
        <div className={isExpandedMode ? 'md:col-span-8 lg:col-span-9 space-y-3' : 'contents md:block md:col-span-8 lg:col-span-9 md:space-y-3'}>
          <div className="min-w-0 bg-white rounded-2xl px-3.5 py-2.5 border border-slate-200 shadow-xs flex flex-wrap items-center gap-2 justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold border ${
                  isExpandedMode ? 'bg-amber-50 text-amber-800 border-amber-200' : 'bg-indigo-50 text-indigo-700 border-indigo-200'
                }`}
              >
                {isExpandedMode ? 'Chế độ Lớp 9: CTCT khai triển (Tự nối đủ H)' : 'Chế độ Lớp 11–12: Tự điền H'}
              </span>

              {!isExpandedMode && (
                <div className="inline-flex rounded-lg bg-slate-100 p-0.5 border border-slate-200" data-testid="isomer-display-toggle">
                  <button
                    type="button"
                    onClick={() => setDisplayStyle('condensed')}
                    className={`px-2 py-0.5 rounded-md text-[11px] font-bold cursor-pointer transition ${
                      displayStyle === 'condensed' ? 'bg-indigo-600 text-white' : 'text-slate-600'
                    }`}
                  >
                    Thu gọn (CH₃, CH₂...)
                  </button>
                  <button
                    type="button"
                    onClick={() => setDisplayStyle('skeletal')}
                    className={`px-2 py-0.5 rounded-md text-[11px] font-bold cursor-pointer transition ${
                      displayStyle === 'skeletal' ? 'bg-indigo-600 text-white' : 'text-slate-600'
                    }`}
                  >
                    Khung phân tử (Zig-zag)
                  </button>
                </div>
              )}

              <span className="text-xs font-semibold text-slate-600">
                Hiện có: <b>C</b> {cPlaced}/{ch.C} · <b>H</b> {hPlaced}/{ch.H}
                {(ch.O || 0) > 0 && (
                  <>
                    {' '}
                    · <b>O</b> {oPlaced}/{ch.O}
                  </>
                )}
                {(ch.N || 0) > 0 && (
                  <>
                    {' '}
                    · <b>N</b> {nPlaced}/{ch.N}
                  </>
                )}
                {(ch.Cl || 0) > 0 && (
                  <>
                    {' '}
                    · <b>Cl</b> {clPlaced}/{ch.Cl}
                  </>
                )}
                {(ch.Br || 0) > 0 && (
                  <>
                    {' '}
                    · <b>Br</b> {brPlaced}/{ch.Br}
                  </>
                )}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-full text-xs font-extrabold bg-blue-50 text-blue-700 border border-blue-200">
                σ = {stats.sigma} · π = {stats.pi}
              </span>
              {!isStudentView && ch.sample && (
                <button
                  type="button"
                  data-testid="isomer-sample-btn"
                  onClick={() => {
                    const s = ch.sample();
                    pushHistory(nodes, edges);
                    setNodes(s.nodes);
                    setEdges(s.edges);
                    setSelected(null);
                    setPendingFrom(null);
                    setPlacePos(null);
                    setMsg({ ok: true, text: `Đã hiện cấu tạo mẫu của ${activeTab === 'draw-name' ? cleanSubstanceName : pureFormula}.` });
                  }}
                  className="bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold text-xs px-3 py-1.5 rounded-xl cursor-pointer flex items-center gap-1"
                >
                  <Eye className="w-3.5 h-3.5" /> {activeTab === 'draw-name' ? 'Xem đáp án mẫu' : 'Xem 1 mẫu'}
                </button>
              )}
            </div>
          </div>

          <div
            ref={canvasRef}
            onDragOver={(e) => {
              e.preventDefault();
              if (!canvasRef.current) return;
              const dt = window.__chemDragType || '';
              if (dt.startsWith('bond:')) {
                const pt = zoomPan.toWorldPoint(e.clientX, e.clientY);
                setDragToolPreview({
                  type: dt.slice(5),
                  pair: findClosestAtomPair(pt.x, pt.y, nodes),
                });
              } else setDragToolPreview(null);
            }}
            onDragLeave={() => setDragToolPreview(null)}
            onDrop={(e) => {
              e.preventDefault();
              setDragToolPreview(null);
              const payload = e.dataTransfer.getData('text/plain');
              if (!payload || !canvasRef.current) return;
              const pt = zoomPan.toWorldPoint(e.clientX, e.clientY);
              if (payload.startsWith('atom:')) addAtom(payload.slice(5), pt.x, pt.y);
              else if (payload.startsWith('bond:')) {
                const pair = findClosestAtomPair(pt.x, pt.y, nodes);
                if (pair) upsertEdge(pair.a.id, pair.b.id, payload.slice(5));
              }
              window.__chemDragType = null;
            }}
            onPointerMove={(e) => {
              if (e.isPrimary === false) return;
              if (panDragRef.current) {
                const dx = e.clientX - panDragRef.current.lastX;
                const dy = e.clientY - panDragRef.current.lastY;
                const totalMove = Math.hypot(
                  e.clientX - panDragRef.current.startX,
                  e.clientY - panDragRef.current.startY,
                );
                panDragRef.current.lastX = e.clientX;
                panDragRef.current.lastY = e.clientY;
                if (panDragRef.current.moved || totalMove > 6) {
                  panDragRef.current.moved = true;
                  setPlacePos(null);
                  zoomPan.panByClientDelta(dx, dy);
                }
                return;
              }
              if (keoNoi) {
                const q = zoomPan.toWorldPoint(e.clientX, e.clientY);
                const daKeo = keoNoi.daKeo || Math.hypot(q.x - keoNoi.x0, q.y - keoNoi.y0) > 14;
                const dich = nodes.find((n) => n.id !== keoNoi.goc.id && Math.hypot(n.x - q.x, n.y - q.y) < 30) || null;
                const p = dich || viTriKeo(keoNoi.goc, q.x, q.y);
                setKeoNoi({ ...keoNoi, daKeo, dich, x: p.x, y: p.y });
                return;
              }
              if (!draggingNode || !canvasRef.current) return;
              const pt = zoomPan.toWorldPoint(e.clientX, e.clientY);
              setNodes((p) =>
                p.map((n) =>
                  n.id === draggingNode.id
                    ? {
                        ...n,
                        x: Math.round(pt.x - draggingNode.offsetX),
                        y: Math.round(pt.y - draggingNode.offsetY),
                      }
                    : n,
                ),
              );
              if (!draggingNode.moved) {
                setDraggingNode((d) => (d ? { ...d, moved: true } : null));
              }
            }}
            onPointerUp={(e) => {
              if (e.isPrimary === false) return;
              panDragRef.current = null;
              if (keoNoi) {
                setKeoNoi(null);
                if (keoNoi.daKeo) {
                  const chon = { khoa: lockValence };
                  apDung(
                    keoNoi.dich
                      ? noiHai(hinh, keoNoi.goc, keoNoi.dich, 'single', chon)
                      : noiThem(hinh, keoNoi.goc, elCuoi, 'single', { ...chon, viTri: { x: keoNoi.x, y: keoNoi.y } }),
                  );
                }
                return;
              }
              if (draggingNode?.moved) {
                pushHistory(draggingNode.origNodes, draggingNode.origEdges);
              }
              setDraggingNode(null);
            }}
            onPointerCancel={() => {
              panDragRef.current = null;
              setKeoNoi(null);
              setDraggingNode(null);
              touchOnAtomRef.current = false;
            }}
            onPointerLeave={() => {
              panDragRef.current = null;
              setKeoNoi(null);
              if (draggingNode?.moved) {
                pushHistory(draggingNode.origNodes, draggingNode.origEdges);
              }
              setDraggingNode(null);
            }}
            onPointerDown={(e) => {
              if (e.isPrimary === false) return;
              if (e.button === 2) return;
              setSelected(null);
              setPendingFrom(null);
              const isImmediatePan = e.button === 1 || zoomPan.spacePressed;
              const allowBgPan = e.pointerType !== 'touch' || zoomPan.zoomPercent > 100;
              if (allowBgPan) {
                panDragRef.current = {
                  startX: e.clientX,
                  startY: e.clientY,
                  lastX: e.clientX,
                  lastY: e.clientY,
                  moved: isImmediatePan,
                };
              } else {
                panDragRef.current = null;
              }
              if (!isImmediatePan && canvasRef.current) {
                const pt = zoomPan.toWorldPoint(e.clientX, e.clientY);
                setPlacePos({
                  x: Math.round(pt.x),
                  y: Math.round(pt.y),
                });
              }
            }}
            style={{
              backgroundImage: 'radial-gradient(#cbd5e1 1.2px, transparent 1.2px)',
              backgroundSize: '20px 20px',
              height: 'clamp(300px, calc(100dvh - 190px), 420px)',
              touchAction: zoomPan.zoomPercent > 100 ? 'none' : 'pan-y',
            }}
            className="w-full bg-white rounded-2xl border-2 border-dashed border-slate-300 relative select-none overflow-hidden"
          >
            <div className="absolute top-2.5 left-3 right-3 text-xs font-semibold text-slate-500 pointer-events-none flex flex-wrap justify-between gap-2">
              <span data-testid="isomer-canvas-prompt">{promptText}</span>
              {pendingFrom && (
                <span className="text-[#E84A27] font-bold">
                  Đang chọn công cụ {BOND_TOOLS.find((b) => b.id === tool)?.label}: bấm vào nguyên tử thứ 2 để nối.
                </span>
              )}
            </div>

            <div className="absolute bottom-2.5 right-2.5 z-10">
              <SvgZoomControls
                testId="isomer-zoom-controls"
                hideWheelHint
                zoomPercent={zoomPan.zoomPercent}
                onZoomOut={zoomPan.zoomOut}
                onReset100={zoomPan.reset100}
                onZoomIn={zoomPan.zoomIn}
                onFitView={() => zoomPan.fitView(nodes)}
              />
            </div>

            <svg ref={svgElRef} viewBox={zoomPan.viewBox} className="w-full h-full" data-testid="isomer-canvas">
              {dragToolPreview?.pair && (
                <line
                  x1={dragToolPreview.pair.a.x}
                  y1={dragToolPreview.pair.a.y}
                  x2={dragToolPreview.pair.b.x}
                  y2={dragToolPreview.pair.b.y}
                  stroke="#E84A27"
                  strokeWidth={6}
                  strokeDasharray="6 4"
                  opacity={0.75}
                />
              )}

              {placePos && (
                <g className="pointer-events-none">
                  <circle cx={placePos.x} cy={placePos.y} r={18} fill="#FFF7ED" fillOpacity={0.75} stroke="#E84A27" strokeWidth={1.8} strokeDasharray="4 3" />
                  <line x1={placePos.x - 6} y1={placePos.y} x2={placePos.x + 6} y2={placePos.y} stroke="#E84A27" strokeWidth={1.8} />
                  <line x1={placePos.x} y1={placePos.y - 6} x2={placePos.x} y2={placePos.y + 6} stroke="#E84A27" strokeWidth={1.8} />
                </g>
              )}

              {keoNoi?.daKeo && (
                <g className="pointer-events-none">
                  <line x1={keoNoi.goc.x} y1={keoNoi.goc.y} x2={keoNoi.x} y2={keoNoi.y} stroke="#E84A27" strokeWidth={3} strokeDasharray="6 4" />
                  <circle cx={keoNoi.x} cy={keoNoi.y} r={18} fill={keoNoi.dich ? 'none' : '#FFF7ED'} stroke="#E84A27" strokeWidth={2.2} />
                  {!keoNoi.dich && (
                    <text x={keoNoi.x} y={keoNoi.y + 5} textAnchor="middle" fontSize="14" fontWeight="800" fill="#E84A27">{elCuoi}</text>
                  )}
                </g>
              )}

              {edges.map(renderEdge)}

              {nodes.map((n) => {
                const m = ORGANIC_ATOM_META[n.el] || ORGANIC_ATOM_META.C;
                const isPending = pendingFrom === n.id;
                const isSel = selected?.kind === 'node' && selected.id === n.id;
                const remVal = getOrganicValence(n.el) - getBondSum(n.id, edges);
                const label = getCondensedAtomLabel(n, edges, { isExpanded: isExpandedMode, isSkeletal });

                if (label === '' && isSkeletal) {
                  const collinear = isCollinearSingleCarbon(n, nodes, edges);
                  return (
                    <g
                      key={n.id}
                      data-atom-node="true"
                      data-testid="skeletal-c-vertex"
                      data-collinear={collinear ? 'true' : 'false'}
                      onPointerDown={(e) => handleNodePointerDown(e, n)}
                      onContextMenu={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        removeNodeById(n.id);
                      }}
                      className={tool === 'select' ? 'cursor-grab' : 'cursor-pointer'}
                    >
                      {collinear && <title>Đỉnh carbon (hai liên kết đơn gần thẳng hàng)</title>}
                      <circle cx={n.x} cy={n.y} r={15} fill="transparent" />
                      <circle
                        cx={n.x}
                        cy={n.y}
                        r={remVal < 0 ? 7 : isPending || isSel ? 8 : collinear ? 4.8 : 1.8}
                        fill={remVal < 0 ? '#DC2626' : isPending ? '#F59E0B' : isSel ? '#E84A27' : '#1B263B'}
                        stroke={remVal < 0 ? '#FEE2E2' : collinear ? '#FFFFFF' : 'none'}
                        strokeWidth={remVal < 0 ? 2.5 : collinear ? 1.6 : 0}
                      />
                    </g>
                  );
                }

                const radius = isExpandedMode && n.el === 'H' ? 16 : 21;
                let badgeFill = '#94A3B8';
                let badgeText = '✓';
                if (remVal < 0) {
                  badgeFill = '#DC2626';
                  badgeText = '!';
                } else if (remVal > 0) {
                  badgeFill = '#0D9488';
                  badgeText = String(remVal);
                }

                return (
                  <g
                    key={n.id}
                    data-atom-node="true"
                    onPointerDown={(e) => handleNodePointerDown(e, n)}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      removeNodeById(n.id);
                    }}
                    className={tool === 'select' ? 'cursor-grab' : 'cursor-pointer'}
                  >
                    <circle
                      cx={n.x}
                      cy={n.y}
                      r={radius}
                      fill={m.fill}
                      stroke={isPending ? '#F59E0B' : isSel ? '#E84A27' : m.hex}
                      strokeWidth={isPending || isSel ? 3.5 : 2}
                    />
                    <text
                      x={n.x}
                      y={n.y + 4.8}
                      textAnchor="middle"
                      fontSize={label.length >= 3 ? '11' : isExpandedMode ? (n.el === 'H' ? '13' : '15') : '12.5'}
                      fontWeight="800"
                      fill={m.hex}
                    >
                      {label}
                    </text>

                    {isExpandedMode && (
                      <g transform={`translate(${n.x + radius - 2}, ${n.y + radius - 2})`}>
                        <rect x={-9} y={-7} width={18} height={14} rx={7} fill={badgeFill} stroke="#FFFFFF" strokeWidth={1.3} />
                        <text y={2.8} textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#FFFFFF">
                          {badgeText}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Công cụ chỉnh hình đặt ngay dưới bảng vẽ */}
          <div className={isExpandedMode ? 'space-y-3' : 'order-3 md:order-none min-w-0 space-y-3'}>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleUndo}
              disabled={!history.length}
              className="bg-white disabled:opacity-40 text-slate-700 font-semibold px-3 py-2 rounded-xl border border-slate-200 cursor-pointer flex items-center gap-1.5 text-xs sm:text-sm"
            >
              <RotateCcw className="w-4 h-4" /> Hoàn tác
            </button>
            <button
              type="button"
              data-testid="isomer-autolayout-btn"
              onClick={() => {
                if (!nodes.length) return;
                const rect = canvasRef.current?.getBoundingClientRect();
                pushHistory(nodes, edges);
                setNodes(autoLayoutMolecule(nodes, edges, { w: rect?.width || 580, h: rect?.height || 410 }));
                setPendingFrom(null);
                setPlacePos(null);
                setMsg(null);
                playSound('snap', soundEnabled);
              }}
              disabled={!nodes.length}
              className="bg-indigo-50 hover:bg-indigo-100 disabled:opacity-40 text-indigo-700 font-bold px-3 py-2 rounded-xl border border-indigo-200 cursor-pointer flex items-center gap-1.5 text-xs sm:text-sm"
            >
              <Sparkles className="w-4 h-4" /> Làm đẹp hình
            </button>
            <button
              type="button"
              onClick={deleteSelected}
              disabled={!selected}
              title="Phím tắt: Delete hoặc Backspace"
              className="bg-white disabled:opacity-40 text-slate-700 font-semibold px-3 py-2 rounded-xl border border-slate-200 cursor-pointer flex items-center gap-1.5 text-xs sm:text-sm"
            >
              <Trash2 className="w-4 h-4" /> Xóa chọn (Del)
            </button>
            {selectedEdge && (
              <div className="flex items-center gap-1 bg-orange-50 border border-orange-200 rounded-xl px-2 py-1">
                <span className="text-[11px] font-bold text-orange-800 px-1">Đổi LK:</span>
                {BOND_TOOLS.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => upsertEdge(selectedEdge.from, selectedEdge.to, b.id)}
                    className={`px-2 py-1 rounded-lg text-xs font-extrabold cursor-pointer ${
                      selectedEdge.type === b.id ? 'bg-[#E84A27] text-white' : 'bg-white text-slate-700 border border-orange-200'
                    }`}
                  >
                    {b.sym}
                  </button>
                ))}
              </div>
            )}
            <button
              type="button"
              onClick={() => {
                pushHistory(nodes, edges);
                setNodes([]);
                setEdges([]);
                setPendingFrom(null);
                setSelected(null);
                setPlacePos(null);
                setMsg(null);
              }}
              className="bg-white text-red-600 font-semibold px-3 py-2 rounded-xl border border-slate-200 cursor-pointer text-xs sm:text-sm"
            >
              Xóa khung
            </button>
          </div>

          <StudentStickyActionBar isStudentView={isStudentView} className="md:static md:z-auto md:bg-transparent md:border-0 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleSubmit}
              data-testid="isomer-submit-btn"
              className="bg-[#E84A27] text-white font-bold px-4 py-2.5 rounded-xl cursor-pointer flex items-center gap-1.5 text-sm"
            >
              <Check className="w-4 h-4" /> {activeTab === 'draw-name' ? 'Chấm CTCT' : 'Nộp cấu tạo'}
            </button>
            {(ch.stepByStepHint || ch.desc) && (
              <button
                type="button"
                onClick={() => setShowHint((h) => !h)}
                className="bg-indigo-50 text-indigo-700 font-semibold px-3.5 py-2.5 rounded-xl border border-indigo-200 cursor-pointer flex items-center gap-1.5 text-sm"
              >
                <HelpCircle className="w-4 h-4" /> Gợi ý
              </button>
            )}
          </StudentStickyActionBar>

          <ThanhCau
            index={safeChIdx}
            total={activeList.length}
            statuses={baiLam.statuses}
            onChangeIndex={resetChallenge}
            canRedo={Boolean(msg || nodes.length > 0)}
            onRedo={handleRedoCurrentChallenge}
            soundEnabled={soundEnabled}
            disabledKeyboard
          />

          {msg && (
            <div
              data-testid="isomer-feedback"
              className={`p-3.5 rounded-2xl border text-sm font-semibold flex items-start gap-2.5 ${
                msg.ok ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-red-50 border-red-200 text-red-800'
              }`}
            >
              {msg.ok ? <CheckCircle2 className="w-5 h-5 shrink-0" /> : <AlertTriangle className="w-5 h-5 shrink-0" />}
              <div className="space-y-1">
                <div>{msg.text}</div>
                {msg.ok && ch.desc && (
                  <div className="text-xs font-medium text-emerald-900/90">{ch.desc}</div>
                )}
              </div>
            </div>
          )}

          {showHint && (ch.stepByStepHint || ch.desc) && (
            <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-3.5 text-sm text-indigo-950 space-y-1.5" data-testid="isomer-hint-box">
              <div className="font-bold">Gợi ý ({pureFormula}):</div>
              {(!isStudentView || msg?.ok) && ch.desc && <div className="text-xs text-indigo-900">{ch.desc}</div>}
              {ch.stepByStepHint && renderHintSteps(locGoiYChoHocSinh(ch, ch.stepByStepHint, { laGiaoVien: !isStudentView }))}
            </div>
          )}
          </div>
        </div>
      </div>

      <QuickGuideCard
        steps={[
          '3 chế độ học tập: "Tìm đồng phân" (vẽ đủ đồng phân theo CTPT), "Yêu cầu vẽ CTCT" (vẽ đúng tên IUPAC kèm phát âm TTS và phân tích lỗi), và "Vẽ tự do".',
          isExpandedMode
            ? 'Vẽ & chỉnh liên kết kiểu Lewis: chọn Đơn (—), Đôi (=), Ba (≡) rồi bấm 2 nguyên tử; dùng "Chọn / Kéo" (hoặc giữ Shift + kéo) để nắn đỉnh và "Làm đẹp hình" để tự sắp lại chuẩn góc 120°/180°.'
            : 'Chạm một nguyên tử rồi bấm C, O, N hoặc một nhóm để nối tiếp. Muốn liên kết đôi: chọn Đôi (=) trước rồi bấm nguyên tử. Kéo từ nguyên tử ra chỗ trống để nối theo hướng khác, kéo sang nguyên tử khác để khép vòng, chạm vào liên kết để đổi đơn, đôi, ba. Trên máy tính có phím C, O, N, 1, 2, 3, Delete, Ctrl+Z, Enter.',
          'Phân hóa theo khối lớp: Lớp 9 (CTCT khai triển) đặt đủ C, H, O, Cl; Lớp 11–12 hỗ trợ chuyển qua lại CTCT thu gọn (CH₃, CH₂...) và Khung phân tử Zig-zag (tự chấm tròn ở đỉnh C thẳng >160°).',
          'Khi chấm "Yêu cầu vẽ CTCT", hệ thống tự chẩn đoán chi tiết: sai mạch chính, sai vị trí nhánh hay sai vị trí liên kết bội / nhóm chức.',
        ]}
      />
    </div>
  );
}
