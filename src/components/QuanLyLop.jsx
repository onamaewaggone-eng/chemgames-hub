import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Copy, Check, X } from './Icons';
import { getChaptersByGrade } from '../data/curriculumKNTT';
import { ALL_DATA } from '../data';
import { GAMES } from '../data/constants';
import {
  formatRoomCode,
  formatVietnamExpiry,
  ROOM_HOURS,
} from '../utils/accessControl';
import {
  MAX_STUDENTS,
  PASS_MAX,
  cleanName,
  passError,
  randomPass,
  parseStudentList,
} from '../utils/matKhauHocSinh';
import { roomNow } from '../utils/gioMayChu';
import {
  makeLocalId,
  loadClasses,
  saveClasses,
  loadLastSelectedClassId,
  saveLastSelectedClassId,
  loadActiveRooms,
  loadAllUnexpiredRooms,
  saveActiveRooms,
  hideActiveRoom,
  readNextRoomTurn,
  createUniqueTimedRoomCode,
  validateClassStudents,
  formatClassCopyText,
  buildPersonalRoomMessage,
  buildGroupRoomMessage,
} from '../utils/lopHoc';
import {
  loadLastQuanLyLopTab,
  saveLastQuanLyLopTab,
} from '../utils/hocSinh';
import TabMotKemMot from './TabMotKemMot';
import { persistActiveRoomCode } from '../utils/liveRoomSync';
import {
  computeChaptersUpTo,
  formatPhamViLabel,
  isSpecialTopicChapterId,
} from '../utils/phamVi';
import { FEATURES } from '../config/features';

const GRADE_OPTIONS = ['all', '7', '8', '9', '10', '11', '12'];

export default function QuanLyLop({
  initialGrade = '10',
  initialChapterIds = [],
  gameId = 'home',
  hideGameToggle = false,
  onActivateRoomCode = null,
  liveSyncBadge = '',
  studentNameInput = '',
  onStudentNameChange = null,
  showCsvNameInput = false,
  testId = 'teacher-room-code-panel',
}) {
  const normalizedInitGrade =
    initialGrade && GRADE_OPTIONS.includes(String(initialGrade))
      ? String(initialGrade)
      : '10';
  const normalizedInitChapters = Array.isArray(initialChapterIds) ? initialChapterIds.filter(Boolean) : [];
  const initChaptersKey = normalizedInitChapters.join(',');
  const effectiveGameId = hideGameToggle || !gameId || gameId === 'home' ? 'home' : String(gameId);
  const effectiveGameTitle = useMemo(() => {
    if (effectiveGameId === 'home') return '';
    return GAMES.find((g) => g.id === effectiveGameId)?.title || effectiveGameId;
  }, [effectiveGameId]);

  const [activeTab, setActiveTab] = useState(() => loadLastQuanLyLopTab()); // 'one_on_one' | 'assign' | 'classes'
  const handleChangeTab = (nextTab) => {
    setActiveTab(nextTab);
    saveLastQuanLyLopTab(nextTab);
    setConfirmAction(null);
  };
  const [classes, setClasses] = useState(() => loadClasses());
  const [selectedAssignClassId, setSelectedAssignClassId] = useState(() => {
    const savedClasses = loadClasses();
    const lastId = loadLastSelectedClassId();
    if (lastId && savedClasses.some((c) => c.id === lastId)) return lastId;
    return 'none';
  });
  const [selectedManageClassId, setSelectedManageClassId] = useState(() => {
    const savedClasses = loadClasses();
    return savedClasses[0]?.id || '';
  });

  const [roomGrade, setRoomGrade] = useState(normalizedInitGrade);
  const [roomChapters, setRoomChapters] = useState(normalizedInitChapters);
  const [chapterScopeMode, setChapterScopeMode] = useState('upto'); // 'upto' | 'only'
  const [anchorChapterId, setAnchorChapterId] = useState(
    normalizedInitChapters[normalizedInitChapters.length - 1] || '',
  );
  const [roomOnlyThisGame, setRoomOnlyThisGame] = useState(!hideGameToggle && effectiveGameId !== 'home');
  const [roomHours, setRoomHours] = useState(12);

  const [savedRooms, setSavedRooms] = useState(() => loadActiveRooms());
  const [activeRoom, setActiveRoom] = useState(null);
  const [copiedTarget, setCopiedTarget] = useState('');
  const [copiedStudentKeys, setCopiedStudentKeys] = useState(() => new Set());

  // Trạng thái tab "Lớp của tôi"
  const [showNewClassForm, setShowNewClassForm] = useState(false);
  const [newClassName, setNewClassName] = useState('');
  const [newClassGrade, setNewClassGrade] = useState(normalizedInitGrade === 'all' ? '10' : normalizedInitGrade);
  const [showPasteBox, setShowPasteBox] = useState(false);
  const [pasteText, setPasteText] = useState('');
  const [showCommonPassBox, setShowCommonPassBox] = useState(false);
  const [commonPassInput, setCommonPassInput] = useState('');
  const [confirmAction, setConfirmAction] = useState(null); // { type, id?, label }
  const [undoState, setUndoState] = useState(null); // { prevClasses, prevManageId, message }
  const undoTimerRef = useRef(null);
  const resultRef = useRef(null);

  useEffect(() => {
    setRoomGrade(normalizedInitGrade);
    setRoomChapters(normalizedInitChapters);
    setChapterScopeMode('upto');
    setAnchorChapterId(normalizedInitChapters[normalizedInitChapters.length - 1] || '');
  }, [normalizedInitGrade, initChaptersKey, effectiveGameId]);

  useEffect(() => {
    setRoomOnlyThisGame(!hideGameToggle && effectiveGameId !== 'home');
  }, [hideGameToggle, effectiveGameId]);

  useEffect(() => {
    setSavedRooms(loadActiveRooms());
  }, []);

  useEffect(() => () => {
    if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
  }, []);

  const persistClassesState = (nextClasses) => {
    const saved = saveClasses(nextClasses);
    setClasses(saved);
    return saved;
  };

  const pushUndo = (prevClasses, prevManageId, message) => {
    if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
    setUndoState({ prevClasses, prevManageId, message });
    undoTimerRef.current = window.setTimeout(() => {
      setUndoState(null);
      undoTimerRef.current = null;
    }, 8000);
  };

  const handleUndo = () => {
    if (!undoState) return;
    if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
    undoTimerRef.current = null;
    persistClassesState(undoState.prevClasses);
    setSelectedManageClassId(undoState.prevManageId || undoState.prevClasses[0]?.id || '');
    setUndoState(null);
  };

  const selectedAssignClass = useMemo(
    () => (selectedAssignClassId !== 'none' ? classes.find((c) => c.id === selectedAssignClassId) || null : null),
    [classes, selectedAssignClassId],
  );
  const assignValidation = useMemo(
    () => (selectedAssignClass ? validateClassStudents(selectedAssignClass.students) : null),
    [selectedAssignClass],
  );

  const selectedManageClass = useMemo(
    () => classes.find((c) => c.id === selectedManageClassId) || classes[0] || null,
    [classes, selectedManageClassId],
  );
  const manageValidation = useMemo(
    () => (selectedManageClass ? validateClassStudents(selectedManageClass.students) : null),
    [selectedManageClass],
  );

  const gradeChapters = useMemo(() => {
    if (roomGrade === 'all') return [];
    return getChaptersByGrade(Number(roomGrade));
  }, [roomGrade]);

  const isIntroBlockedForSelectedGame = useMemo(() => {
    if (hideGameToggle || !roomOnlyThisGame || effectiveGameId === 'home' || roomGrade !== '10') {
      return false;
    }
    return !ALL_DATA.some(
      (it) => it.gameId === effectiveGameId && Number(it.grade) === 10 && it.chapterId === 'k10_c0',
    );
  }, [hideGameToggle, roomOnlyThisGame, effectiveGameId, roomGrade]);

  useEffect(() => {
    if (isIntroBlockedForSelectedGame && roomChapters.includes('k10_c0')) {
      setRoomChapters((prev) => prev.filter((id) => id !== 'k10_c0'));
    } else if (
      !isIntroBlockedForSelectedGame &&
      chapterScopeMode === 'upto' &&
      anchorChapterId &&
      !isSpecialTopicChapterId(anchorChapterId) &&
      roomGrade === '10' &&
      roomChapters.length > 0 &&
      !roomChapters.includes('k10_c0')
    ) {
      setRoomChapters(computeChaptersUpTo(roomGrade, anchorChapterId, { excludeIntro: false }));
    }
  }, [isIntroBlockedForSelectedGame, chapterScopeMode, anchorChapterId, roomGrade, roomChapters]);

  const handleClickChapterPill = (chId) => {
    if (isSpecialTopicChapterId(chId)) {
      // Chuyên đề không nằm trong "từ đầu đến": bấm Chuyên đề thì chỉ xem chuyên đề đó
      if (chapterScopeMode === 'only') {
        setRoomChapters((prev) => (prev.includes(chId) ? prev.filter((id) => id !== chId) : [...prev, chId]));
      } else {
        const alreadyOnlyThis = roomChapters.length === 1 && roomChapters[0] === chId;
        if (alreadyOnlyThis) {
          setRoomChapters([]);
          setAnchorChapterId('');
        } else {
          setAnchorChapterId(chId);
          setRoomChapters([chId]);
        }
      }
      return;
    }

    if (chapterScopeMode === 'only') {
      setRoomChapters((prev) => {
        const next = prev.includes(chId) ? prev.filter((id) => id !== chId) : [...prev, chId];
        setAnchorChapterId(next[next.length - 1] || '');
        return next;
      });
      return;
    }

    // Mặc định "Từ đầu đến chương này"
    setAnchorChapterId(chId);
    setRoomChapters(computeChaptersUpTo(roomGrade, chId, { excludeIntro: isIntroBlockedForSelectedGame }));
  };

  const handleChangeChapterScopeMode = (nextMode) => {
    setChapterScopeMode(nextMode);
    const targetAnchor = anchorChapterId || roomChapters[roomChapters.length - 1] || '';
    if (!targetAnchor) return;
    if (nextMode === 'only') {
      setRoomChapters([targetAnchor]);
    } else if (isSpecialTopicChapterId(targetAnchor)) {
      setRoomChapters([targetAnchor]);
    } else {
      setRoomChapters(computeChaptersUpTo(roomGrade, targetAnchor, { excludeIntro: isIntroBlockedForSelectedGame }));
    }
  };

  const handleChooseAssignClass = (classId) => {
    setSelectedAssignClassId(classId);
    saveLastSelectedClassId(classId);
    if (classId !== 'none') {
      const cls = classes.find((c) => c.id === classId);
      if (cls && cls.grade) {
        setRoomGrade(cls.grade);
        setRoomChapters([]);
        setAnchorChapterId('');
        setChapterScopeMode('upto');
      }
    }
  };

  const handleCopyText = async (text, tag, markStudentKey = '') => {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      }
      setCopiedTarget(tag);
      if (markStudentKey) {
        setCopiedStudentKeys((prev) => {
          const next = new Set(prev);
          next.add(markStudentKey);
          return next;
        });
      }
      window.setTimeout(() => setCopiedTarget(''), 2200);
    } catch {
      /* ignore */
    }
  };

  // ==================== HÀNH ĐỘNG TAB "GIAO BÀI" ====================
  const handleCreateRoom = (incrementTurn = false, baseOverride = null) => {
    const useClassId = baseOverride ? baseOverride.classId : selectedAssignClassId;
    const targetClass = useClassId && useClassId !== 'none'
      ? classes.find((c) => c.id === useClassId) || null
      : null;

    if (useClassId && useClassId !== 'none') {
      if (!targetClass) return;
      const v = validateClassStudents(targetClass.students);
      if (!v.valid) return;
    }

    const targetGrade = baseOverride ? baseOverride.grade : roomGrade;
    const targetChapters = baseOverride ? baseOverride.chapterIds : roomChapters;
    const targetGameId = baseOverride
      ? baseOverride.gameId
      : !hideGameToggle && roomOnlyThisGame
        ? effectiveGameId
        : 'home';
    const targetHours = baseOverride ? baseOverride.hours : roomHours;
    const needPin = Boolean(targetClass && targetClass.students.length > 0);
    const now = roomNow();
    const startTurn = readNextRoomTurn(incrementTurn);
    const ownerKey = `cls:${targetClass ? targetClass.id : 'none'}`;
    const allUnexpired = loadAllUnexpiredRooms(now);

    const created = createUniqueTimedRoomCode({
      grade: targetGrade,
      chapterIds: targetChapters,
      gameId: targetGameId,
      hours: targetHours,
      needPin,
      ownerKey,
      startTurn,
      now,
      existingRooms: allUnexpired,
    });

    const studentsSnapshot = needPin
      ? targetClass.students.map((s) => ({ id: s.id, name: s.name.trim(), pass: s.pass.trim() }))
      : [];

    const roomRecord = {
      version: 2,
      code: created.code,
      formattedCode: created.formattedCode,
      ownerKey,
      classId: targetClass ? targetClass.id : '',
      className: targetClass ? targetClass.name : '',
      grade: targetGrade,
      chapterIds: targetChapters,
      gameId: targetGameId,
      hours: targetHours,
      needPin,
      turn: created.turn,
      expiresAt: created.expiresAt,
      createdAt: now,
      studentsSnapshot,
    };

    const nextRooms = saveActiveRooms(
      [roomRecord, ...allUnexpired.filter((r) => !r.hidden && r.code !== roomRecord.code)],
      now,
    );
    setSavedRooms(nextRooms);
    setActiveRoom(roomRecord);
    setCopiedStudentKeys(new Set());
    persistActiveRoomCode(roomRecord.code);
    onActivateRoomCode?.(roomRecord.code);

    window.setTimeout(() => {
      const target = resultRef.current;
      if (!target) return;
      const scrollBox = typeof target.closest === 'function' ? target.closest('[data-modal-scroll="true"]') : null;
      if (scrollBox && typeof scrollBox.scrollTo === 'function') {
        const offsetTop =
          target.getBoundingClientRect().top -
          scrollBox.getBoundingClientRect().top +
          scrollBox.scrollTop -
          12;
        scrollBox.scrollTo({ top: Math.max(0, offsetTop), behavior: 'smooth' });
      } else if (typeof target.scrollIntoView === 'function') {
        target.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }, 30);
  };

  const handleSelectSavedRoom = (room) => {
    const now = roomNow();
    if (!room || Number(room.expiresAt) <= now) {
      setSavedRooms(loadActiveRooms(now));
      return;
    }
    setActiveRoom(room);
    setCopiedStudentKeys(new Set());
    persistActiveRoomCode(room.code);
    onActivateRoomCode?.(room.code);
  };

  const handleHideRoom = (roomCodeToHide) => {
    const now = roomNow();
    const nextRooms = hideActiveRoom(roomCodeToHide, now);
    setSavedRooms(nextRooms);
    if (activeRoom?.code === roomCodeToHide) {
      setActiveRoom(null);
    }
  };

  // Danh sách học sinh hiển thị cho activeRoom: theo lớp hiện tại nếu lớp còn tồn tại
  const activeRoomLinkedClass = useMemo(
    () => (activeRoom?.classId ? classes.find((c) => c.id === activeRoom.classId) || null : null),
    [classes, activeRoom],
  );
  const activeRoomStudents = useMemo(() => {
    if (!activeRoom || !activeRoom.needPin) return [];
    const rawList = activeRoomLinkedClass ? activeRoomLinkedClass.students : activeRoom.studentsSnapshot || [];
    return rawList.filter((s) => cleanName(s?.name) && !passError(s?.pass));
  }, [activeRoom, activeRoomLinkedClass]);

  const activeRoomClassModified = useMemo(() => {
    if (!activeRoom || !activeRoom.needPin || !activeRoomLinkedClass) return false;
    const snap = (activeRoom.studentsSnapshot || [])
      .map((s) => `${cleanName(s.name)}|${String(s.pass || '').trim()}`)
      .join(';');
    const cur = (activeRoomLinkedClass.students || [])
      .map((s) => `${cleanName(s.name)}|${String(s.pass || '').trim()}`)
      .join(';');
    return snap !== cur;
  }, [activeRoom, activeRoomLinkedClass]);

  // ==================== HÀNH ĐỘNG TAB "LỚP CỦA TÔI" ====================
  const updateManageClass = (updater) => {
    if (!selectedManageClass) return;
    const next = classes.map((c) => (c.id === selectedManageClass.id ? updater(c) : c));
    persistClassesState(next);
  };

  const handleCreateNewClass = () => {
    const name = newClassName.trim() || (newClassGrade === 'all' ? 'Lớp mới' : `Lớp ${newClassGrade}`);
    const newCls = {
      id: makeLocalId('lop'),
      name,
      grade: newClassGrade,
      students: [],
    };
    const next = persistClassesState([...classes, newCls]);
    setSelectedManageClassId(newCls.id);
    setSelectedAssignClassId(newCls.id);
    saveLastSelectedClassId(newCls.id);
    setRoomGrade(newCls.grade);
    setShowNewClassForm(false);
    setNewClassName('');
    return next;
  };

  const handleAddStudentRow = () => {
    if (!selectedManageClass || selectedManageClass.students.length >= MAX_STUDENTS) return;
    updateManageClass((cls) => ({
      ...cls,
      students: [...cls.students, { id: makeLocalId('hs'), name: '', pass: randomPass() }],
    }));
  };

  const handleUpdateStudentField = (studentId, field, value) => {
    updateManageClass((cls) => ({
      ...cls,
      students: cls.students.map((s) => (s.id === studentId ? { ...s, [field]: value } : s)),
    }));
  };

  const handleApplyPasteStudents = () => {
    if (!selectedManageClass) return;
    const parsed = parseStudentList(pasteText);
    if (parsed.length === 0) {
      setShowPasteBox(false);
      return;
    }
    const remainingSlots = Math.max(0, MAX_STUDENTS - selectedManageClass.students.length);
    const toAdd = parsed.slice(0, remainingSlots).map((r) => ({
      id: makeLocalId('hs'),
      name: r.name,
      pass: r.pass || randomPass(),
    }));
    updateManageClass((cls) => ({
      ...cls,
      students: [...cls.students, ...toAdd],
    }));
    setPasteText('');
    setShowPasteBox(false);
  };

  const executeConfirmedAction = () => {
    if (!confirmAction) return;
    const prevClasses = classes.map((c) => ({ ...c, students: c.students.map((s) => ({ ...s })) }));
    const prevManageId = selectedManageClass?.id || '';

    if (confirmAction.type === 'delete_class' && selectedManageClass) {
      const next = persistClassesState(classes.filter((c) => c.id !== selectedManageClass.id));
      const nextId = next[0]?.id || '';
      setSelectedManageClassId(nextId);
      if (selectedAssignClassId === selectedManageClass.id) {
        setSelectedAssignClassId('none');
        saveLastSelectedClassId('none');
      }
      pushUndo(prevClasses, prevManageId, `Đã xóa lớp "${selectedManageClass.name}".`);
    } else if (confirmAction.type === 'delete_student' && selectedManageClass) {
      const targetStu = selectedManageClass.students.find((s) => s.id === confirmAction.id);
      updateManageClass((cls) => ({
        ...cls,
        students: cls.students.filter((s) => s.id !== confirmAction.id),
      }));
      pushUndo(prevClasses, prevManageId, `Đã xóa ${targetStu?.name || 'một dòng'} khỏi lớp.`);
    } else if (confirmAction.type === 'common_pass' && selectedManageClass) {
      const nextPass = String(commonPassInput || '').trim();
      if (!passError(nextPass)) {
        updateManageClass((cls) => ({
          ...cls,
          students: cls.students.map((s) => ({ ...s, pass: nextPass })),
        }));
        setShowCommonPassBox(false);
        setCommonPassInput('');
        pushUndo(prevClasses, prevManageId, 'Đã đặt chung một mật khẩu cho cả lớp.');
      }
    } else if (confirmAction.type === 'regen_all_pass' && selectedManageClass) {
      updateManageClass((cls) => ({
        ...cls,
        students: cls.students.map((s) => ({ ...s, pass: randomPass() })),
      }));
      pushUndo(prevClasses, prevManageId, 'Đã cấp lại mật khẩu cho cả lớp.');
    }

    setConfirmAction(null);
  };

  const canCreateRoom = selectedAssignClassId === 'none' || Boolean(assignValidation?.valid);

  return (
    <div
      data-testid={testId}
      className="bg-white border border-slate-200 rounded-xl p-3.5 space-y-3 text-xs"
    >
      {/* Ba tab nằm một hàng kể cả trên điện thoại 390 px */}
      <div className="grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
        <button
          type="button"
          data-testid="room-tab-one-on-one"
          onClick={() => handleChangeTab('one_on_one')}
          className={`py-2 px-1.5 sm:px-3 rounded-lg text-[11px] sm:text-xs font-bold transition cursor-pointer whitespace-nowrap truncate ${
            activeTab === 'one_on_one'
              ? 'bg-[#1B263B] text-white shadow-xs'
              : 'text-slate-700 hover:text-[#1B263B]'
          }`}
        >
          1 kèm 1
        </button>
        <button
          type="button"
          data-testid="room-tab-assign"
          onClick={() => handleChangeTab('assign')}
          className={`py-2 px-1.5 sm:px-3 rounded-lg text-[11px] sm:text-xs font-bold transition cursor-pointer whitespace-nowrap truncate ${
            activeTab === 'assign'
              ? 'bg-[#1B263B] text-white shadow-xs'
              : 'text-slate-700 hover:text-[#1B263B]'
          }`}
        >
          Giao bài
        </button>
        <button
          type="button"
          data-testid="room-tab-classes"
          onClick={() => handleChangeTab('classes')}
          className={`py-2 px-1.5 sm:px-3 rounded-lg text-[11px] sm:text-xs font-bold transition cursor-pointer whitespace-nowrap truncate ${
            activeTab === 'classes'
              ? 'bg-[#1B263B] text-white shadow-xs'
              : 'text-slate-700 hover:text-[#1B263B]'
          }`}
        >
          Lớp của tôi ({classes.length})
        </button>
      </div>

      {showCsvNameInput && FEATURES.scoring && onStudentNameChange && (
        <div className="flex items-center justify-end gap-1.5">
          <input
            type="text"
            value={studentNameInput}
            onChange={(e) => onStudentNameChange(e.target.value)}
            placeholder="Tên lớp / Mã HS khi xuất CSV..."
            className="px-2.5 py-1 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 placeholder-slate-500 outline-none focus:border-[#C93C1B] w-48"
          />
        </div>
      )}

      {/* ==================== TAB 0: 1 KÈM 1 ==================== */}
      {activeTab === 'one_on_one' && (
        <TabMotKemMot
          classes={classes}
          savedRooms={savedRooms}
          onRoomsUpdated={setSavedRooms}
          onActivateRoomCode={onActivateRoomCode}
          initialGrade={normalizedInitGrade}
        />
      )}

      {/* ==================== TAB 1: GIAO BÀI ==================== */}
      {activeTab === 'assign' && (
        <div className="space-y-3" data-testid="room-panel-assign">
          {/* Phòng đang mở */}
          {savedRooms.length > 0 && (
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-2.5 space-y-2" data-testid="saved-active-rooms">
              <div className="font-bold text-slate-700">Phòng đang mở ({savedRooms.length})</div>
              <div className="space-y-1.5">
                {savedRooms.map((r) => {
                  const selected = activeRoom?.code === r.code;
                  const linked = r.classId ? classes.find((c) => c.id === r.classId) : null;
                  const classLabel = linked?.name || r.className || 'Không cần mật khẩu';
                  return (
                    <div
                      key={r.code}
                      className={`flex flex-wrap items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg border transition ${
                        selected ? 'bg-[#1B263B] text-white border-[#1B263B]' : 'bg-white text-[#1B263B] border-slate-200'
                      }`}
                    >
                      <button
                        type="button"
                        data-testid={`saved-room-pill-${r.code}`}
                        onClick={() => handleSelectSavedRoom(r)}
                        className="flex flex-wrap items-center gap-2 text-left cursor-pointer flex-1 min-w-0"
                      >
                        <span className="font-mono font-bold">{formatRoomCode(r.code)}</span>
                        <span className="font-semibold truncate">{classLabel}</span>
                        <span className="opacity-80">
                          {r.grade === 'all' ? 'Tất cả' : `Lớp ${r.grade}`}
                        </span>
                        <span className="opacity-75">Hết hạn: {formatVietnamExpiry(r.expiresAt)}</span>
                      </button>
                      <button
                        type="button"
                        data-testid={`hide-room-btn-${r.code}`}
                        onClick={() => handleHideRoom(r.code)}
                        title="Ẩn khỏi danh sách, mã vẫn dùng được đến khi hết hạn."
                        className={`px-2 py-0.5 rounded-md text-xs font-semibold cursor-pointer shrink-0 ${
                          selected
                            ? 'bg-white/15 hover:bg-white/25 text-white'
                            : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                        }`}
                      >
                        Ẩn phòng
                      </button>
                    </div>
                  );
                })}
              </div>
              <div className="text-[11px] text-slate-500">
                Ẩn phòng chỉ ẩn khỏi danh sách, mã vẫn dùng được đến khi hết hạn.
              </div>
            </div>
          )}

          {/* Bước 1: Chọn lớp */}
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-bold text-slate-700">1. Chọn lớp:</span>
              {classes.length === 0 && (
                <button
                  type="button"
                  data-testid="go-to-my-classes-btn"
                  onClick={() => { handleChangeTab('classes'); setShowNewClassForm(true); }}
                  className="text-xs font-bold text-[#C93C1B] hover:underline cursor-pointer"
                >
                  Chưa có lớp nào, mở Lớp của tôi để tạo lớp
                </button>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {classes.map((cls) => (
                <button
                  key={cls.id}
                  type="button"
                  data-testid={`assign-class-${cls.id}`}
                  onClick={() => handleChooseAssignClass(cls.id)}
                  className={`px-2.5 py-1.5 rounded-lg font-semibold border cursor-pointer transition ${
                    selectedAssignClassId === cls.id
                      ? 'bg-[#1B263B] text-white border-[#1B263B] font-bold'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {cls.name} ({cls.students.length} em)
                </button>
              ))}
              <button
                type="button"
                data-testid="assign-class-none"
                onClick={() => handleChooseAssignClass('none')}
                className={`px-2.5 py-1.5 rounded-lg font-semibold border cursor-pointer transition ${
                  selectedAssignClassId === 'none'
                    ? 'bg-[#1B263B] text-white border-[#1B263B] font-bold'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                Không cần mật khẩu
              </button>
            </div>

            {selectedAssignClass && assignValidation && !assignValidation.valid && (
              <div
                data-testid="assign-class-validation-error"
                className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-lg px-2.5 py-1.5 space-y-0.5"
              >
                {selectedAssignClass.students.length === 0 && (
                  <div>Lớp chưa có học sinh nào. Thầy sang mục Lớp của tôi để thêm em.</div>
                )}
                {assignValidation.hasDuplicate && (
                  <div>Hai em trùng tên, thầy thêm chữ để phân biệt, ví dụ An A, An B</div>
                )}
                {assignValidation.hasPassError && (
                  <div>Có em chưa đủ mật khẩu hợp lệ (4 đến 12 chữ hoặc số).</div>
                )}
                {assignValidation.hasEmptyName && (
                  <div>Có dòng chưa nhập tên học sinh.</div>
                )}
              </div>
            )}
          </div>

          {/* Bước 2: Khối lớp & Lọc chương */}
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-bold text-slate-700">2. Khối lớp:</span>
              {GRADE_OPTIONS.map((gId) => (
                <button
                  key={gId}
                  type="button"
                  data-testid={`room-gen-grade-${gId}`}
                  onClick={() => {
                    setRoomGrade(gId);
                    setRoomChapters([]);
                    setAnchorChapterId('');
                    setChapterScopeMode('upto');
                  }}
                  className={`px-2.5 py-1 rounded-lg font-semibold border cursor-pointer transition ${
                    roomGrade === gId
                      ? 'bg-[#1B263B] text-white border-[#1B263B] font-bold'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {gId === 'all' ? 'Tất cả' : `Lớp ${gId}`}
                </button>
              ))}

              {!hideGameToggle && effectiveGameId !== 'home' && (
                <label
                  data-testid="room-gen-only-game-toggle"
                  className="ml-auto inline-flex items-center gap-1.5 font-semibold text-slate-700 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={roomOnlyThisGame}
                    onChange={(e) => setRoomOnlyThisGame(e.target.checked)}
                    className="accent-[#E84A27]"
                  />
                  <span>Mở thẳng trò {effectiveGameTitle}</span>
                </label>
              )}
            </div>

            {gradeChapters.length > 0 && (
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-bold text-slate-600 mr-1">Lọc chương:</span>
                  <button
                    type="button"
                    data-testid="room-gen-chapter-all"
                    onClick={() => {
                      setRoomChapters([]);
                      setAnchorChapterId('');
                      setChapterScopeMode('upto');
                    }}
                    className={`px-2.5 py-1 rounded-lg font-semibold border cursor-pointer ${
                      roomChapters.length === 0
                        ? 'bg-[#1B263B] text-white border-[#1B263B] font-bold'
                        : 'bg-slate-50 text-slate-700 border-slate-200'
                    }`}
                  >
                    Tất cả chương
                  </button>
                  {gradeChapters.map((ch) => {
                    const active = roomChapters.includes(ch.id);
                    const blocked = ch.id === 'k10_c0' && isIntroBlockedForSelectedGame;
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        data-testid={`room-gen-chapter-${ch.id}`}
                        disabled={blocked}
                        title={blocked ? 'Trò chơi này chưa có câu thuộc chương Mở đầu' : ch.label}
                        onClick={() => {
                          if (!blocked) handleClickChapterPill(ch.id);
                        }}
                        className={`px-2.5 py-1 rounded-lg font-semibold border ${
                          blocked
                            ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed opacity-60'
                            : active
                              ? 'bg-[#1B263B] text-white border-[#1B263B] font-bold cursor-pointer'
                              : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100 cursor-pointer'
                        }`}
                      >
                        {ch.code}
                      </button>
                    );
                  })}
                </div>

                {roomChapters.length > 0 && !roomChapters.every((id) => isSpecialTopicChapterId(id)) && (
                  <div
                    data-testid="room-chapter-scope-mode"
                    className="flex flex-wrap items-center gap-2 pl-1"
                  >
                    <span className="font-semibold text-slate-600">Phạm vi chương:</span>
                    <button
                      type="button"
                      data-testid="room-scope-mode-upto"
                      onClick={() => handleChangeChapterScopeMode('upto')}
                      className={`px-2.5 py-1 rounded-lg font-semibold border cursor-pointer transition ${
                        chapterScopeMode === 'upto'
                          ? 'bg-[#1B263B] text-white border-[#1B263B] font-bold'
                          : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      Từ đầu đến chương này
                    </button>
                    <button
                      type="button"
                      data-testid="room-scope-mode-only"
                      onClick={() => handleChangeChapterScopeMode('only')}
                      className={`px-2.5 py-1 rounded-lg font-semibold border cursor-pointer transition ${
                        chapterScopeMode === 'only'
                          ? 'bg-[#1B263B] text-white border-[#1B263B] font-bold'
                          : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      Chỉ chương này
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Bước 3: Hạn dùng */}
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
            <span className="font-bold text-slate-700">3. Hạn dùng:</span>
            {ROOM_HOURS.map((h) => (
              <button
                key={h}
                type="button"
                data-testid={`room-hours-${h}`}
                onClick={() => setRoomHours(h)}
                className={`px-3 py-1 rounded-lg font-semibold border cursor-pointer transition ${
                  roomHours === h
                    ? 'bg-[#1B263B] text-white border-[#1B263B] font-bold'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {h} giờ
              </button>
            ))}
          </div>

          {/* Dòng tóm tắt phạm vi học sinh xem được */}
          <div
            data-testid="room-scope-preview"
            className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-semibold text-[#1B263B]"
          >
            Học sinh xem được: <span className="font-bold">{formatPhamViLabel({ grade: roomGrade, chapterIds: roomChapters })}</span>
          </div>

          {/* Bước 4: Nút Tạo mã phòng */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              data-testid="create-room-code-btn"
              disabled={!canCreateRoom}
              onClick={() => handleCreateRoom(false)}
              className="px-4 py-2 rounded-xl bg-[#C93C1B] hover:bg-[#AE3215] disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold cursor-pointer transition"
            >
              Tạo mã phòng
            </button>
            <span className="text-slate-500">
              {selectedAssignClass
                ? `Mỗi em trong ${selectedAssignClass.name} đăng nhập bằng tên và mật khẩu riêng.`
                : 'Học sinh chỉ cần nhập mã phòng.'}
            </span>
          </div>

          {/* Kết quả phòng đã tạo */}
          {activeRoom && (
            <div ref={resultRef} className="space-y-2.5 pt-2 border-t border-slate-200" data-testid="created-room-result">
              <div className="flex flex-wrap items-center justify-between gap-3 bg-[#1B263B] text-white rounded-xl p-3.5">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-xs font-semibold text-slate-300">Mã phòng:</span>
                    <span
                      data-testid="generated-room-code"
                      className="font-mono text-xl font-bold text-amber-300 select-all"
                    >
                      {formatRoomCode(activeRoom.code)}
                    </span>
                    <span className="px-2 py-0.5 rounded-lg bg-white/15 text-xs font-semibold">
                      {activeRoom.grade === 'all' ? 'Tất cả khối' : `Lớp ${activeRoom.grade}`}
                    </span>
                  </div>
                  <div data-testid="generated-room-scope" className="text-xs text-amber-200 font-semibold">
                    Học sinh xem được: {formatPhamViLabel({ grade: activeRoom.grade, chapterIds: activeRoom.chapterIds })}
                  </div>
                  <div data-testid="generated-room-expiry" className="text-xs text-slate-200 font-semibold">
                    Hết hạn: {formatVietnamExpiry(activeRoom.expiresAt)}
                  </div>
                  <div
                    data-testid="teacher-live-room-status"
                    className="text-xs font-semibold text-slate-300"
                  >
                    {liveSyncBadge || `Đang chờ HS vào mã ${formatRoomCode(activeRoom.code)}...`}
                  </div>
                </div>

                <button
                  type="button"
                  data-testid="copy-room-code-btn"
                  onClick={() =>
                    handleCopyText(
                      buildGroupRoomMessage({
                        roomCode: activeRoom.code,
                        expiresAt: activeRoom.expiresAt,
                        grade: activeRoom.grade,
                        chapterIds: activeRoom.chapterIds,
                        needPin: activeRoom.needPin,
                        students: activeRoomStudents,
                      }),
                      'group',
                    )
                  }
                  className="px-3.5 py-2 rounded-xl bg-[#C93C1B] hover:bg-[#AE3215] text-white font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedTarget === 'group' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedTarget === 'group' ? 'Đã copy tin nhóm' : 'Copy tin cho cả nhóm'}</span>
                </button>
              </div>

              {/* Ngay dưới khung mã phòng, không chen gì ở giữa: bảng Gửi cho từng em */}
              {activeRoom.needPin && activeRoomStudents.length > 0 && (
                <div className="border border-slate-200 rounded-xl overflow-hidden" data-testid="student-pin-table">
                  <div className="bg-slate-50 px-3 py-2 border-b border-slate-200 font-bold text-[#1B263B]">
                    Gửi cho từng em ({activeRoomStudents.length})
                  </div>
                  {activeRoomClassModified && (
                    <div
                      data-testid="room-class-modified-note"
                      className="px-3 py-2 bg-amber-50 border-b border-amber-200 text-amber-900 font-semibold"
                    >
                      Em vừa thêm hoặc đổi mật khẩu cần nhận lại tin. Muốn khóa mật khẩu cũ hoặc em đã xóa thì bấm Tạo mã mới rồi gửi lại.
                    </div>
                  )}
                  <div className="max-h-60 overflow-y-auto divide-y divide-slate-100">
                    {activeRoomStudents.map((row, idx) => {
                      const rowKey = `${activeRoom.code}_${row.id || idx}`;
                      const wasCopied = copiedStudentKeys.has(rowKey);
                      return (
                        <div
                          key={rowKey}
                          data-testid={`student-pin-row-${idx}`}
                          className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-white hover:bg-slate-50"
                        >
                          <div className="min-w-0 flex-1 flex flex-wrap items-center gap-1.5">
                            <span className="font-semibold text-[#1B263B] break-words">{row.name}</span>
                            {wasCopied && (
                              <span
                                data-testid={`student-copied-badge-${idx}`}
                                className="px-1.5 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold"
                              >
                                Đã copy
                              </span>
                            )}
                          </div>
                          <span
                            data-testid={`student-pin-val-${idx}`}
                            className="font-mono font-bold text-sm text-[#C93C1B] px-2 py-0.5 rounded-lg bg-orange-50 border border-orange-200 shrink-0"
                          >
                            {row.pass}
                          </span>
                          <button
                            type="button"
                            data-testid={`copy-student-msg-${idx}`}
                            onClick={() =>
                              handleCopyText(
                                buildPersonalRoomMessage({
                                  roomCode: activeRoom.code,
                                  expiresAt: activeRoom.expiresAt,
                                  student: row,
                                  grade: activeRoom.grade,
                                  chapterIds: activeRoom.chapterIds,
                                }),
                                `stu-${idx}`,
                                rowKey,
                              )
                            }
                            className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-[#1B263B] font-semibold flex items-center gap-1 cursor-pointer shrink-0"
                          >
                            {copiedTarget === `stu-${idx}` ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
                            <span>{copiedTarget === `stu-${idx}` ? 'Đã copy' : 'Copy tin'}</span>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Tạo mã mới & Ẩn phòng */}
              <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-xl p-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    data-testid="regenerate-room-code-btn"
                    onClick={() => handleCreateRoom(true, activeRoom)}
                    className="px-3 py-1.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-300 text-[#1B263B] font-bold cursor-pointer"
                  >
                    Tạo mã mới
                  </button>
                  <span className="text-slate-600">
                    Mã cũ vẫn dùng được đến khi hết hạn.
                  </span>
                </div>
                <button
                  type="button"
                  data-testid="hide-active-room-btn"
                  onClick={() => handleHideRoom(activeRoom.code)}
                  className="px-3 py-1.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 font-semibold cursor-pointer"
                >
                  Ẩn phòng
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================== TAB 2: LỚP CỦA TÔI ==================== */}
      {activeTab === 'classes' && (
        <div className="space-y-3" data-testid="room-panel-classes">
          {undoState && (
            <div
              data-testid="class-undo-banner"
              className="flex flex-wrap items-center justify-between gap-2 bg-amber-50 border border-amber-300 text-amber-950 rounded-xl px-3 py-2 font-semibold"
            >
              <span>{undoState.message}</span>
              <button
                type="button"
                data-testid="class-undo-btn"
                onClick={handleUndo}
                className="px-2.5 py-1 rounded-lg bg-[#1B263B] text-white font-bold cursor-pointer"
              >
                Hoàn tác
              </button>
            </div>
          )}

          {/* Thanh chọn lớp và nút Tạo lớp mới */}
          <div className="flex flex-wrap items-center gap-1.5">
            {classes.map((cls) => (
              <button
                key={cls.id}
                type="button"
                data-testid={`manage-class-pill-${cls.id}`}
                onClick={() => { setSelectedManageClassId(cls.id); setConfirmAction(null); }}
                className={`px-2.5 py-1.5 rounded-lg font-semibold border cursor-pointer transition ${
                  selectedManageClass?.id === cls.id
                    ? 'bg-[#1B263B] text-white border-[#1B263B] font-bold'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {cls.name} ({cls.students.length})
              </button>
            ))}
            <button
              type="button"
              data-testid="create-new-class-toggle-btn"
              onClick={() => { setShowNewClassForm((v) => !v); setConfirmAction(null); }}
              className="px-2.5 py-1.5 rounded-lg font-bold border border-dashed border-[#C93C1B] text-[#C93C1B] bg-orange-50/50 hover:bg-orange-50 cursor-pointer"
            >
              Tạo lớp mới
            </button>
          </div>

          {showNewClassForm && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2" data-testid="new-class-form">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  data-testid="new-class-name-input"
                  value={newClassName}
                  onChange={(e) => setNewClassName(e.target.value)}
                  placeholder="Tên lớp (ví dụ: Nhóm tối thứ 3)"
                  className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-[#1B263B] outline-none focus:border-[#C93C1B]"
                />
                <select
                  data-testid="new-class-grade-select"
                  value={newClassGrade}
                  onChange={(e) => setNewClassGrade(e.target.value)}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-[#1B263B] outline-none"
                >
                  {GRADE_OPTIONS.map((g) => (
                    <option key={g} value={g}>{g === 'all' ? 'Tất cả khối' : `Lớp ${g}`}</option>
                  ))}
                </select>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  data-testid="confirm-create-class-btn"
                  onClick={handleCreateNewClass}
                  className="px-3 py-1.5 rounded-lg bg-[#1B263B] text-white font-bold cursor-pointer"
                >
                  Lưu lớp mới
                </button>
                <button
                  type="button"
                  onClick={() => setShowNewClassForm(false)}
                  className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 font-semibold cursor-pointer"
                >
                  Hủy
                </button>
              </div>
            </div>
          )}

          {!selectedManageClass ? (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-center text-slate-600 font-medium">
              Chưa có lớp nào. Bấm <b>Tạo lớp mới</b> ở trên để lập danh sách học sinh và tự gõ mật khẩu.
            </div>
          ) : (
            <div className="space-y-3" data-testid="manage-class-editor">
              {/* Đổi tên lớp, chọn khối, xóa lớp */}
              <div className="flex flex-wrap items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl p-2.5">
                <input
                  type="text"
                  data-testid="class-name-input"
                  value={selectedManageClass.name}
                  onChange={(e) => updateManageClass((cls) => ({ ...cls, name: e.target.value }))}
                  placeholder="Tên lớp"
                  className="flex-1 min-w-[140px] px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white font-bold text-[#1B263B] outline-none focus:border-[#C93C1B]"
                />
                <select
                  data-testid="class-grade-select"
                  value={selectedManageClass.grade}
                  onChange={(e) => updateManageClass((cls) => ({ ...cls, grade: e.target.value }))}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white font-semibold text-[#1B263B] outline-none"
                >
                  {GRADE_OPTIONS.map((g) => (
                    <option key={g} value={g}>{g === 'all' ? 'Tất cả khối' : `Lớp ${g}`}</option>
                  ))}
                </select>
                <button
                  type="button"
                  data-testid="class-delete-btn"
                  onClick={() => setConfirmAction({ type: 'delete_class', label: `Xóa lớp "${selectedManageClass.name}"?` })}
                  className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-red-50 border border-red-200 text-red-700 font-semibold cursor-pointer"
                >
                  Xóa lớp
                </button>
              </div>

              {/* Thanh công cụ danh sách học sinh */}
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  data-testid="class-add-student-btn"
                  disabled={selectedManageClass.students.length >= MAX_STUDENTS}
                  onClick={handleAddStudentRow}
                  className="px-2.5 py-1.5 rounded-lg bg-[#1B263B] hover:bg-slate-800 disabled:opacity-50 text-white font-bold cursor-pointer"
                >
                  Thêm em
                </button>
                <button
                  type="button"
                  data-testid="class-paste-toggle-btn"
                  onClick={() => { setShowPasteBox((v) => !v); setShowCommonPassBox(false); }}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-[#1B263B] font-semibold cursor-pointer"
                >
                  Dán danh sách
                </button>
                <button
                  type="button"
                  data-testid="class-set-common-pass-btn"
                  disabled={selectedManageClass.students.length === 0}
                  onClick={() => { setShowCommonPassBox((v) => !v); setShowPasteBox(false); }}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 disabled:opacity-50 text-[#1B263B] font-semibold cursor-pointer"
                >
                  Đặt chung một mật khẩu
                </button>
                <button
                  type="button"
                  data-testid="class-regen-all-pass-btn"
                  disabled={selectedManageClass.students.length === 0}
                  onClick={() => setConfirmAction({ type: 'regen_all_pass', label: 'Cấp lại mật khẩu ngẫu nhiên cho cả lớp?' })}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 disabled:opacity-50 text-[#1B263B] font-semibold cursor-pointer"
                >
                  Cấp lại mật khẩu
                </button>
                <button
                  type="button"
                  data-testid="class-copy-all-btn"
                  disabled={selectedManageClass.students.length === 0}
                  onClick={() => handleCopyText(formatClassCopyText(selectedManageClass.students), 'copy-class')}
                  className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-slate-50 border border-slate-300 disabled:opacity-50 text-[#1B263B] font-semibold flex items-center gap-1 cursor-pointer"
                >
                  {copiedTarget === 'copy-class' ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedTarget === 'copy-class' ? 'Đã copy cả lớp' : 'Copy cả lớp'}</span>
                </button>
              </div>

              {/* Hộp xác nhận ngay trong bảng (không dùng window.confirm) */}
              {confirmAction && (
                <div
                  data-testid="class-inline-confirm"
                  className="flex flex-wrap items-center justify-between gap-2 bg-red-50 border border-red-200 text-red-900 rounded-xl px-3 py-2 font-semibold"
                >
                  <span>{confirmAction.label}</span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      data-testid="class-inline-confirm-yes"
                      onClick={executeConfirmedAction}
                      className="px-3 py-1 rounded-lg bg-[#C93C1B] text-white font-bold cursor-pointer"
                    >
                      Xác nhận
                    </button>
                    <button
                      type="button"
                      data-testid="class-inline-confirm-no"
                      onClick={() => setConfirmAction(null)}
                      className="px-3 py-1 rounded-lg bg-white border border-slate-300 text-slate-700 font-semibold cursor-pointer"
                    >
                      Hủy
                    </button>
                  </div>
                </div>
              )}

              {/* Ô dán danh sách */}
              {showPasteBox && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2" data-testid="class-paste-box">
                  <div className="font-semibold text-slate-700">
                    Dán mỗi dòng một em, dạng "Tên: mật khẩu" hoặc hai cột chép từ Excel (tối đa {MAX_STUDENTS} em mỗi lớp):
                  </div>
                  <textarea
                    data-testid="class-paste-textarea"
                    rows={4}
                    value={pasteText}
                    onChange={(e) => setPasteText(e.target.value)}
                    placeholder={'Nam Nguyễn: nam2k9\nLan Trần\nMinh Phạm\t1234'}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-800 outline-none focus:border-[#C93C1B]"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      data-testid="class-paste-apply-btn"
                      onClick={handleApplyPasteStudents}
                      className="px-3 py-1.5 rounded-lg bg-[#1B263B] text-white font-bold cursor-pointer"
                    >
                      Thêm vào lớp
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowPasteBox(false)}
                      className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 font-semibold cursor-pointer"
                    >
                      Đóng
                    </button>
                  </div>
                </div>
              )}

              {/* Ô đặt chung một mật khẩu */}
              {showCommonPassBox && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2" data-testid="class-common-pass-box">
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      maxLength={PASS_MAX}
                      data-testid="class-common-pass-input"
                      value={commonPassInput}
                      onChange={(e) => setCommonPassInput(e.target.value)}
                      placeholder="Nhập mật khẩu chung (4 đến 12 chữ hoặc số)"
                      className="flex-1 min-w-[160px] px-3 py-1.5 rounded-lg border border-slate-300 bg-white font-mono text-xs font-bold text-[#1B263B] outline-none focus:border-[#C93C1B]"
                    />
                    <button
                      type="button"
                      data-testid="class-common-pass-apply-btn"
                      disabled={Boolean(passError(commonPassInput))}
                      onClick={() =>
                        setConfirmAction({
                          type: 'common_pass',
                          label: `Đặt mật khẩu "${commonPassInput.trim()}" cho cả ${selectedManageClass.students.length} em?`,
                        })
                      }
                      className="px-3 py-1.5 rounded-lg bg-[#1B263B] disabled:opacity-50 text-white font-bold cursor-pointer"
                    >
                      Đặt cho cả lớp
                    </button>
                  </div>
                  {commonPassInput && passError(commonPassInput) && (
                    <div className="text-xs font-semibold text-red-700">{passError(commonPassInput)}</div>
                  )}
                </div>
              )}

              {/* Cảnh báo trùng tên */}
              {manageValidation?.hasDuplicate && (
                <div
                  data-testid="room-duplicate-student-error"
                  className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-lg px-2.5 py-1.5"
                >
                  Hai em trùng tên, thầy thêm chữ để phân biệt, ví dụ An A, An B
                </div>
              )}

              {/* Bảng học sinh (máy tính dạng dòng ngang; điện thoại dạng thẻ gọn không cuộn ngang) */}
              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <div className="hidden sm:grid sm:grid-cols-[36px_1fr_150px_40px] gap-2 bg-slate-50 px-3 py-2 border-b border-slate-200 font-bold text-slate-600">
                  <span>STT</span>
                  <span>Họ và tên</span>
                  <span>Mật khẩu</span>
                  <span className="text-right">Xóa</span>
                </div>
                <div className="max-h-64 overflow-y-auto divide-y divide-slate-100">
                  {selectedManageClass.students.length === 0 ? (
                    <div className="p-4 text-center text-slate-500">
                      Chưa có học sinh nào. Bấm <b>Thêm em</b> hoặc <b>Dán danh sách</b>.
                    </div>
                  ) : (
                    selectedManageClass.students.map((stu, idx) => {
                      const pErr = manageValidation?.passErrors?.[idx] || '';
                      const isDup = Boolean(manageValidation?.dupFlags?.[idx]);
                      return (
                        <div
                          key={stu.id}
                          data-testid={`class-student-row-${idx}`}
                          className="p-2.5 sm:px-3 sm:py-2 bg-white space-y-1.5 sm:space-y-0 sm:grid sm:grid-cols-[36px_1fr_150px_40px] sm:gap-2 sm:items-start"
                        >
                          <div className="flex items-center justify-between sm:block">
                            <span className="font-mono font-bold text-slate-500 sm:pt-1.5 inline-block">{idx + 1}</span>
                            <button
                              type="button"
                              aria-label={`Xóa ${stu.name || `dòng ${idx + 1}`}`}
                              onClick={() =>
                                setConfirmAction({
                                  type: 'delete_student',
                                  id: stu.id,
                                  label: `Xóa ${stu.name || `dòng ${idx + 1}`} khỏi lớp?`,
                                })
                              }
                              className="sm:hidden p-1 rounded-lg text-slate-400 hover:text-red-700 hover:bg-red-50 cursor-pointer"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>

                          <div className="space-y-1">
                            <input
                              type="text"
                              maxLength={40}
                              data-testid={`class-student-name-${idx}`}
                              value={stu.name}
                              onChange={(e) => handleUpdateStudentField(stu.id, 'name', e.target.value)}
                              placeholder="Họ và tên"
                              className={`w-full px-2.5 py-1.5 rounded-lg border text-xs font-semibold text-[#1B263B] outline-none ${
                                isDup ? 'border-red-400 bg-red-50/40' : 'border-slate-200 focus:border-[#C93C1B]'
                              }`}
                            />
                          </div>

                          <div className="space-y-1">
                            <input
                              type="text"
                              maxLength={PASS_MAX}
                              data-testid={`class-student-pass-${idx}`}
                              value={stu.pass}
                              onChange={(e) => handleUpdateStudentField(stu.id, 'pass', e.target.value)}
                              placeholder="Mật khẩu"
                              className={`w-full px-2.5 py-1.5 rounded-lg border font-mono text-xs font-bold text-[#1B263B] outline-none ${
                                pErr ? 'border-red-400 bg-red-50/40' : 'border-slate-200 focus:border-[#C93C1B]'
                              }`}
                            />
                            {pErr && (
                              <div data-testid={`class-student-pass-err-${idx}`} className="text-[11px] font-semibold text-red-700">
                                {pErr}
                              </div>
                            )}
                          </div>

                          <div className="hidden sm:flex justify-end pt-1">
                            <button
                              type="button"
                              data-testid={`class-del-student-${idx}`}
                              aria-label={`Xóa ${stu.name || `dòng ${idx + 1}`}`}
                              onClick={() =>
                                setConfirmAction({
                                  type: 'delete_student',
                                  id: stu.id,
                                  label: `Xóa ${stu.name || `dòng ${idx + 1}`} khỏi lớp?`,
                                })
                              }
                              className="p-1 rounded-lg text-slate-400 hover:text-red-700 hover:bg-red-50 cursor-pointer"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              <div className="text-xs text-slate-500">
                Danh sách lưu trên máy này. Đổi máy thì copy cả lớp rồi dán sang.
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
