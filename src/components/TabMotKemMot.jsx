import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Copy, Check } from './Icons';
import { getChaptersByGrade } from '../data/curriculumKNTT';
import {
  formatRoomCode,
  formatVietnamExpiry,
  ROOM_HOURS,
} from '../utils/accessControl';
import { passError, randomPass } from '../utils/matKhauHocSinh';
import { roomNow } from '../utils/gioMayChu';
import {
  loadAllUnexpiredRooms,
  saveActiveRooms,
  readNextRoomTurn,
  createUniqueTimedRoomCode,
  buildPersonalRoomMessage,
} from '../utils/lopHoc';
import {
  VALID_HOC_SINH_GRADES,
  loadHocSinh,
  saveHocSinh,
  addHocSinh,
  updateHocSinh,
  removeHocSinh,
  recordHocSinhAssign,
  sortHocSinhByRecent,
  isDuplicateHocSinh,
  formatLanTruocLabel,
  formatHourMinuteVN,
  loadLastOneOnOneGrade,
  saveLastOneOnOneGrade,
} from '../utils/hocSinh';
import {
  computeChaptersUpTo,
  formatPhamViLabel,
  isSpecialTopicChapterId,
} from '../utils/phamVi';
import { persistActiveRoomCode } from '../utils/liveRoomSync';

function scrollIntoModalBody(el) {
  if (!el) return;
  const scrollBox = typeof el.closest === 'function' ? el.closest('[data-modal-scroll="true"]') : null;
  if (scrollBox && typeof scrollBox.scrollTo === 'function') {
    const offsetTop =
      el.getBoundingClientRect().top -
      scrollBox.getBoundingClientRect().top +
      scrollBox.scrollTop -
      12;
    scrollBox.scrollTo({ top: Math.max(0, offsetTop), behavior: 'smooth' });
  } else if (typeof el.scrollIntoView === 'function') {
    el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}

export default function TabMotKemMot({
  classes = [],
  savedRooms = [],
  onRoomsUpdated = null,
  onActivateRoomCode = null,
  initialGrade = '10',
}) {
  const defaultGrade = VALID_HOC_SINH_GRADES.includes(String(initialGrade)) ? String(initialGrade) : '10';
  const [students, setStudents] = useState(() => loadHocSinh());
  const [storageError, setStorageError] = useState('');

  // Hàng thêm nhanh
  const [quickName, setQuickName] = useState('');
  const [quickGrade, setQuickGrade] = useState(() => loadLastOneOnOneGrade(undefined, defaultGrade));

  // Lấy từ lớp
  const [showClassPicker, setShowClassPicker] = useState(false);
  const [pendingAllGradePick, setPendingAllGradePick] = useState(null); // { classId, student, khoi }

  // Mở phần giao bài của 1 em
  const [openAssignId, setOpenAssignId] = useState('');
  const [assignChapters, setAssignChapters] = useState([]);
  const [assignScopeMode, setAssignScopeMode] = useState('upto');
  const [assignAnchor, setAssignAnchor] = useState('');
  const [assignHours, setAssignHours] = useState(12);

  // Kết quả mới tạo (theo id học sinh)
  const [lastResultById, setLastResultById] = useState({});
  const [copiedId, setCopiedId] = useState('');
  const resultBoxRef = useRef(null);
  const fallbackTextareaRef = useRef(null);

  // Sửa / xóa / hoàn tác
  const [editingId, setEditingId] = useState('');
  const [editTen, setEditTen] = useState('');
  const [editKhoi, setEditKhoi] = useState('10');
  const [editPass, setEditPass] = useState('');
  const [editError, setEditError] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState('');
  const [undoState, setUndoState] = useState(null); // { prevStudents, message }
  const undoTimerRef = useRef(null);

  useEffect(() => () => {
    if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
  }, []);

  const persistStudents = (nextList) => {
    const res = saveHocSinh(nextList);
    setStudents(res.list);
    setStorageError(res.saved ? '' : 'Chưa lưu được danh sách trên máy này');
    return res;
  };

  const sortedStudents = useMemo(() => sortHocSinhByRecent(students), [students]);

  const openAssignForStudent = (hs) => {
    if (!hs) return;
    setEditingId('');
    setConfirmDeleteId('');
    setOpenAssignId(hs.id);
    if (hs.lanTruoc) {
      const ch = Array.isArray(hs.lanTruoc.chuong) ? hs.lanTruoc.chuong : [];
      setAssignChapters(ch);
      setAssignScopeMode(hs.lanTruoc.kieuPhamVi === 'only' ? 'only' : 'upto');
      setAssignAnchor(ch[ch.length - 1] || '');
      setAssignHours(hs.lanTruoc.gio === 24 ? 24 : 12);
    } else {
      setAssignChapters([]);
      setAssignScopeMode('upto');
      setAssignAnchor('');
      setAssignHours(12);
    }
  };

  const handleQuickAdd = (e) => {
    if (e && typeof e.preventDefault === 'function') e.preventDefault();
    const trimmed = quickName.trim();
    if (!trimmed) return;
    saveLastOneOnOneGrade(quickGrade);
    const { list, item } = addHocSinh(students, {
      ten: trimmed,
      khoi: quickGrade,
      matKhau: randomPass(),
    });
    if (!item) return;
    persistStudents(list);
    setQuickName('');
    openAssignForStudent(item);
  };

  const handleImportFromClass = (cls, stu, chosenGrade = null) => {
    const gradeToUse = chosenGrade || cls.grade;
    if (gradeToUse === 'all' || !VALID_HOC_SINH_GRADES.includes(String(gradeToUse))) {
      setPendingAllGradePick({ classId: cls.id, student: stu, khoi: quickGrade });
      return;
    }
    const rawPass = String(stu.pass || '').trim();
    const safePass = !passError(rawPass) ? rawPass : randomPass();
    if (isDuplicateHocSinh(students, { ten: stu.name, khoi: gradeToUse, matKhau: safePass })) {
      return;
    }
    const { list, item } = addHocSinh(students, {
      ten: stu.name,
      khoi: String(gradeToUse),
      matKhau: safePass,
    });
    if (!item) return;
    persistStudents(list);
    setPendingAllGradePick(null);
    setShowClassPicker(false);
    openAssignForStudent(item);
  };

  const handleStartEdit = (hs) => {
    setOpenAssignId('');
    setConfirmDeleteId('');
    setEditingId(hs.id);
    setEditTen(hs.ten);
    setEditKhoi(hs.khoi);
    setEditPass(hs.matKhau);
    setEditError('');
  };

  const handleSaveEdit = (hsId) => {
    const nameTrim = editTen.trim();
    if (!nameTrim) {
      setEditError('Tên học sinh không được để trống.');
      return;
    }
    const pErr = passError(editPass);
    if (pErr) {
      setEditError(pErr);
      return;
    }
    const next = updateHocSinh(students, hsId, {
      ten: nameTrim,
      khoi: editKhoi,
      matKhau: editPass.trim(),
    });
    persistStudents(next);
    setEditingId('');
    setEditError('');
  };

  const handleDeleteStudent = (hs) => {
    const prev = students;
    const next = removeHocSinh(students, hs.id);
    persistStudents(next);
    setEditingId('');
    setConfirmDeleteId('');
    if (openAssignId === hs.id) setOpenAssignId('');
    if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
    setUndoState({ prevStudents: prev, message: `Đã xóa ${hs.ten}.` });
    undoTimerRef.current = window.setTimeout(() => {
      setUndoState(null);
      undoTimerRef.current = null;
    }, 8000);
  };

  const handleUndoDelete = () => {
    if (!undoState) return;
    if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
    undoTimerRef.current = null;
    persistStudents(undoState.prevStudents);
    setUndoState(null);
  };

  const handleClickChapter = (khoi, chId) => {
    if (isSpecialTopicChapterId(chId)) {
      if (assignScopeMode === 'only') {
        setAssignChapters((prev) => (prev.includes(chId) ? prev.filter((id) => id !== chId) : [...prev, chId]));
      } else {
        const already = assignChapters.length === 1 && assignChapters[0] === chId;
        if (already) {
          setAssignChapters([]);
          setAssignAnchor('');
        } else {
          setAssignAnchor(chId);
          setAssignChapters([chId]);
        }
      }
      return;
    }
    if (assignScopeMode === 'only') {
      setAssignChapters((prev) => {
        const next = prev.includes(chId) ? prev.filter((id) => id !== chId) : [...prev, chId];
        setAssignAnchor(next[next.length - 1] || '');
        return next;
      });
      return;
    }
    setAssignAnchor(chId);
    setAssignChapters(computeChaptersUpTo(khoi, chId, { excludeIntro: false }));
  };

  const handleChangeScopeMode = (khoi, nextMode) => {
    setAssignScopeMode(nextMode);
    const anchor = assignAnchor || assignChapters[assignChapters.length - 1] || '';
    if (!anchor) return;
    if (nextMode === 'only' || isSpecialTopicChapterId(anchor)) {
      setAssignChapters([anchor]);
    } else {
      setAssignChapters(computeChaptersUpTo(khoi, anchor, { excludeIntro: false }));
    }
  };

  const copyMessageToClipboard = async (text) => {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
      /* fallback */
    }
    return false;
  };

  const handleCreateAndCopy = async (hs) => {
    const now = roomNow();
    const ownerKey = `hs:${hs.id}`;
    const startTurn = readNextRoomTurn(false);
    const allUnexpired = loadAllUnexpiredRooms(now);
    const created = createUniqueTimedRoomCode({
      grade: hs.khoi,
      chapterIds: assignChapters,
      gameId: 'home',
      hours: assignHours,
      needPin: true,
      ownerKey,
      startTurn,
      now,
      existingRooms: allUnexpired,
    });

    const roomRecord = {
      version: 2,
      code: created.code,
      formattedCode: created.formattedCode,
      source: 'one_on_one',
      ownerKey,
      studentId: hs.id,
      classId: '',
      className: hs.ten,
      grade: hs.khoi,
      chapterIds: [...assignChapters],
      gameId: 'home',
      hours: assignHours,
      needPin: true,
      turn: created.turn,
      expiresAt: created.expiresAt,
      createdAt: now,
      studentsSnapshot: [{ id: hs.id, name: hs.ten, pass: hs.matKhau }],
    };

    const nextVisibleRooms = saveActiveRooms(
      [roomRecord, ...allUnexpired.filter((r) => !r.hidden && r.code !== roomRecord.code)],
      now,
    );
    onRoomsUpdated?.(nextVisibleRooms);
    persistActiveRoomCode(roomRecord.code);
    onActivateRoomCode?.(roomRecord.code);

    const nextStudents = recordHocSinhAssign(students, hs.id, {
      chuong: assignChapters,
      kieuPhamVi: assignScopeMode,
      gio: assignHours,
      ngayGiao: now,
    });
    persistStudents(nextStudents);

    const message = buildPersonalRoomMessage({
      roomCode: created.code,
      expiresAt: created.expiresAt,
      student: { name: hs.ten, pass: hs.matKhau },
      grade: hs.khoi,
      chapterIds: assignChapters,
    });

    const copiedOk = await copyMessageToClipboard(message);
    setLastResultById((prev) => ({
      ...prev,
      [hs.id]: {
        code: created.code,
        formattedCode: created.formattedCode,
        expiresAt: created.expiresAt,
        message,
        copyFailed: !copiedOk,
      },
    }));
    if (copiedOk) {
      setCopiedId(hs.id);
      window.setTimeout(() => setCopiedId((cur) => (cur === hs.id ? '' : cur)), 2500);
    } else {
      window.setTimeout(() => {
        if (fallbackTextareaRef.current) {
          fallbackTextareaRef.current.focus();
          fallbackTextareaRef.current.select();
        }
      }, 40);
    }
    window.setTimeout(() => scrollIntoModalBody(resultBoxRef.current), 40);
  };

  const handleCopyAgain = async (hs, room) => {
    const msg =
      lastResultById[hs.id]?.code === room.code
        ? lastResultById[hs.id].message
        : buildPersonalRoomMessage({
            roomCode: room.code,
            expiresAt: room.expiresAt,
            student: { name: hs.ten, pass: hs.matKhau },
            grade: room.grade || hs.khoi,
            chapterIds: room.chapterIds || [],
          });
    const copiedOk = await copyMessageToClipboard(msg);
    setLastResultById((prev) => ({
      ...prev,
      [hs.id]: {
        code: room.code,
        formattedCode: formatRoomCode(room.code),
        expiresAt: room.expiresAt,
        message: msg,
        copyFailed: !copiedOk,
      },
    }));
    if (copiedOk) {
      setCopiedId(hs.id);
      window.setTimeout(() => setCopiedId((cur) => (cur === hs.id ? '' : cur)), 2500);
    } else {
      window.setTimeout(() => {
        if (fallbackTextareaRef.current) {
          fallbackTextareaRef.current.focus();
          fallbackTextareaRef.current.select();
        }
      }, 40);
    }
  };

  const activeRoomByStudentId = useMemo(() => {
    const now = roomNow();
    const map = new Map();
    for (const r of savedRooms) {
      if (!r || !r.code || Number(r.expiresAt) <= now) continue;
      if (r.studentId && !map.has(r.studentId)) {
        map.set(r.studentId, r);
      }
    }
    return map;
  }, [savedRooms]);

  return (
    <div className="space-y-3" data-testid="room-panel-one-on-one">
      {storageError && (
        <div
          data-testid="one-on-one-storage-error"
          role="alert"
          className="rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-xs font-semibold text-red-700"
        >
          {storageError}
        </div>
      )}

      {undoState && (
        <div
          data-testid="one-on-one-undo-bar"
          className="flex items-center justify-between gap-2 rounded-xl bg-amber-50 border border-amber-300 px-3 py-2 text-xs text-amber-900"
        >
          <span className="font-semibold">{undoState.message}</span>
          <button
            type="button"
            data-testid="one-on-one-undo-btn"
            onClick={handleUndoDelete}
            className="px-2.5 py-1 rounded-lg bg-[#1B263B] text-white font-bold cursor-pointer shrink-0"
          >
            Hoàn tác
          </button>
        </div>
      )}

      {/* Hàng thêm nhanh */}
      <form onSubmit={handleQuickAdd} className="space-y-2">
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-1.5">
          <input
            type="text"
            data-testid="one-on-one-name-input"
            value={quickName}
            onChange={(e) => setQuickName(e.target.value)}
            placeholder="Tên học sinh"
            className="flex-1 min-w-[140px] px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-[#1B263B] placeholder-slate-400 outline-none focus:border-[#1B263B]"
          />
          <select
            data-testid="one-on-one-grade-select"
            aria-label="Chọn khối lớp"
            value={quickGrade}
            onChange={(e) => {
              setQuickGrade(e.target.value);
              saveLastOneOnOneGrade(e.target.value);
            }}
            className="px-2.5 py-2 rounded-xl border border-slate-300 bg-white text-xs font-bold text-[#1B263B] outline-none focus:border-[#1B263B] cursor-pointer shrink-0"
          >
            {VALID_HOC_SINH_GRADES.map((g) => (
              <option key={g} value={g}>
                Lớp {g}
              </option>
            ))}
          </select>
          <button
            type="submit"
            data-testid="one-on-one-add-btn"
            disabled={!quickName.trim()}
            className="px-3.5 py-2 rounded-xl bg-[#1B263B] hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-xs cursor-pointer transition shrink-0"
          >
            Thêm
          </button>
        </div>

        {/* Dòng nhỏ "Lấy từ lớp" */}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            data-testid="one-on-one-import-toggle"
            onClick={() => {
              setShowClassPicker((v) => !v);
              setPendingAllGradePick(null);
            }}
            className="text-xs font-semibold text-[#C93C1B] hover:underline cursor-pointer"
          >
            {showClassPicker ? 'Ẩn danh sách lớp' : 'Lấy từ lớp'}
          </button>
          <span className="text-[11px] text-slate-500">
            {sortedStudents.length > 0 ? `${sortedStudents.length} em` : 'Thêm tên em hoặc lấy từ lớp'}
          </span>
        </div>
      </form>

      {/* Khung chọn học sinh từ "Lớp của tôi" */}
      {showClassPicker && (
        <div
          data-testid="one-on-one-class-picker"
          className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-2.5"
        >
          {classes.length === 0 ? (
            <div className="text-xs text-slate-600">
              Chưa có lớp nào trong Lớp của tôi.
            </div>
          ) : (
            classes.map((cls) => (
              <div key={cls.id} className="space-y-1.5">
                <div className="text-xs font-bold text-[#1B263B]">
                  {cls.name} ({cls.grade === 'all' ? 'Tất cả khối' : `Lớp ${cls.grade}`})
                </div>
                {cls.students.length === 0 ? (
                  <div className="text-[11px] text-slate-500">Lớp chưa có học sinh.</div>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {cls.students.map((stu) => {
                      const isDup =
                        cls.grade !== 'all' &&
                        isDuplicateHocSinh(students, {
                          ten: stu.name,
                          khoi: cls.grade,
                          matKhau: stu.pass,
                        });
                      return (
                        <button
                          key={stu.id}
                          type="button"
                          disabled={isDup}
                          data-testid={`import-class-student-${cls.id}-${stu.id}`}
                          onClick={() => handleImportFromClass(cls, stu)}
                          className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition ${
                            isDup
                              ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-default'
                              : 'bg-white text-[#1B263B] border-slate-300 hover:border-[#1B263B] cursor-pointer'
                          }`}
                        >
                          {stu.name}
                          {isDup ? ' · Đã có' : ''}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            ))
          )}

          {pendingAllGradePick && (
            <div
              data-testid="import-all-grade-prompt"
              className="rounded-lg bg-white border border-slate-300 p-2.5 flex flex-wrap items-center gap-2"
            >
              <span className="text-xs font-semibold text-[#1B263B]">
                Chọn khối cho {pendingAllGradePick.student.name}:
              </span>
              <select
                data-testid="import-all-grade-select"
                value={pendingAllGradePick.khoi}
                onChange={(e) =>
                  setPendingAllGradePick((prev) => (prev ? { ...prev, khoi: e.target.value } : null))
                }
                className="px-2 py-1 rounded-lg border border-slate-300 text-xs font-bold text-[#1B263B]"
              >
                {VALID_HOC_SINH_GRADES.map((g) => (
                  <option key={g} value={g}>
                    Lớp {g}
                  </option>
                ))}
              </select>
              <button
                type="button"
                data-testid="import-all-grade-confirm"
                onClick={() => {
                  const cls = classes.find((c) => c.id === pendingAllGradePick.classId);
                  if (cls) handleImportFromClass(cls, pendingAllGradePick.student, pendingAllGradePick.khoi);
                }}
                className="px-2.5 py-1 rounded-lg bg-[#1B263B] text-white font-bold text-xs cursor-pointer"
              >
                Thêm em này
              </button>
            </div>
          )}
        </div>
      )}

      {/* Danh sách học sinh học riêng */}
      {sortedStudents.length === 0 ? (
        <div
          data-testid="one-on-one-empty"
          className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-center text-xs text-slate-600"
        >
          Chưa có học sinh nào. Thầy gõ tên ở trên hoặc bấm Lấy từ lớp để thêm nhanh.
        </div>
      ) : (
        <div className="space-y-2" data-testid="one-on-one-list">
          {sortedStudents.map((hs) => {
            const isAssignOpen = openAssignId === hs.id;
            const isEditing = editingId === hs.id;
            const openRoom = activeRoomByStudentId.get(hs.id) || null;
            const recentResult = lastResultById[hs.id] || null;
            const chapters = isAssignOpen ? getChaptersByGrade(Number(hs.khoi)) : [];

            return (
              <div
                key={hs.id}
                data-testid={`one-on-one-row-${hs.id}`}
                className="rounded-xl border border-slate-200 bg-white overflow-hidden"
              >
                <div className="p-2.5 sm:p-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-bold text-sm text-[#1B263B] truncate">{hs.ten}</span>
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-semibold text-[11px]">
                        Lớp {hs.khoi}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {formatLanTruocLabel(hs.khoi, hs.lanTruoc)}
                    </div>
                    {openRoom && (
                      <div className="flex flex-wrap items-center gap-2 pt-0.5">
                        <span className="text-[11px] font-semibold text-emerald-700">
                          Đang mở đến {formatHourMinuteVN(openRoom.expiresAt)}
                        </span>
                        <button
                          type="button"
                          data-testid={`one-on-one-recopy-${hs.id}`}
                          onClick={() => handleCopyAgain(hs, openRoom)}
                          className="text-[11px] font-bold text-[#1B263B] hover:text-[#C93C1B] inline-flex items-center gap-1 cursor-pointer"
                        >
                          {copiedId === hs.id ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                          <span>{copiedId === hs.id ? 'Đã copy' : 'Copy lại tin'}</span>
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      data-testid={`one-on-one-assign-btn-${hs.id}`}
                      onClick={() => {
                        if (isAssignOpen) setOpenAssignId('');
                        else openAssignForStudent(hs);
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition ${
                        isAssignOpen
                          ? 'bg-[#1B263B] text-white'
                          : 'bg-[#C93C1B] hover:bg-[#AE3215] text-white'
                      }`}
                    >
                      Giao bài
                    </button>
                    <button
                      type="button"
                      data-testid={`one-on-one-edit-btn-${hs.id}`}
                      onClick={() => {
                        if (isEditing) setEditingId('');
                        else handleStartEdit(hs);
                      }}
                      className="px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 bg-white hover:bg-slate-50 text-[#1B263B] cursor-pointer transition"
                    >
                      Sửa
                    </button>
                  </div>
                </div>

                {/* Khung sửa thông tin học sinh */}
                {isEditing && (
                  <div
                    data-testid={`one-on-one-edit-panel-${hs.id}`}
                    className="border-t border-slate-200 bg-slate-50 p-3 space-y-2.5"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">Tên học sinh</label>
                        <input
                          type="text"
                          data-testid={`one-on-one-edit-name-${hs.id}`}
                          value={editTen}
                          onChange={(e) => { setEditTen(e.target.value); setEditError(''); }}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-[#1B263B] outline-none focus:border-[#1B263B]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">Khối</label>
                        <select
                          data-testid={`one-on-one-edit-grade-${hs.id}`}
                          value={editKhoi}
                          onChange={(e) => setEditKhoi(e.target.value)}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold text-[#1B263B] outline-none focus:border-[#1B263B]"
                        >
                          {VALID_HOC_SINH_GRADES.map((g) => (
                            <option key={g} value={g}>
                              Lớp {g}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">Mật khẩu</label>
                        <div className="flex items-center gap-1">
                          <input
                            type="text"
                            data-testid={`one-on-one-edit-pass-${hs.id}`}
                            value={editPass}
                            onChange={(e) => { setEditPass(e.target.value); setEditError(''); }}
                            className="w-full min-w-0 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-mono font-bold text-[#1B263B] outline-none focus:border-[#1B263B]"
                          />
                          <button
                            type="button"
                            onClick={() => { setEditPass(randomPass()); setEditError(''); }}
                            className="px-2 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-[11px] font-semibold text-slate-700 cursor-pointer shrink-0"
                          >
                            Đổi
                          </button>
                        </div>
                      </div>
                    </div>

                    {editError && (
                      <div data-testid={`one-on-one-edit-error-${hs.id}`} className="text-xs font-semibold text-red-700">
                        {editError}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          data-testid={`one-on-one-save-edit-${hs.id}`}
                          onClick={() => handleSaveEdit(hs.id)}
                          className="px-3 py-1.5 rounded-lg bg-[#1B263B] text-white font-bold text-xs cursor-pointer"
                        >
                          Lưu
                        </button>
                        <button
                          type="button"
                          onClick={() => { setEditingId(''); setConfirmDeleteId(''); }}
                          className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-700 font-semibold text-xs cursor-pointer"
                        >
                          Hủy
                        </button>
                      </div>

                      {confirmDeleteId === hs.id ? (
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-semibold text-red-700">Xóa {hs.ten}?</span>
                          <button
                            type="button"
                            data-testid={`one-on-one-confirm-delete-${hs.id}`}
                            onClick={() => handleDeleteStudent(hs)}
                            className="px-2.5 py-1 rounded-lg bg-red-600 text-white font-bold text-xs cursor-pointer"
                          >
                            Xóa
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId('')}
                            className="px-2 py-1 rounded-lg border border-slate-300 bg-white text-slate-700 font-semibold text-xs cursor-pointer"
                          >
                            Không
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          data-testid={`one-on-one-delete-btn-${hs.id}`}
                          onClick={() => setConfirmDeleteId(hs.id)}
                          className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-red-700 hover:bg-red-50 border border-red-200 cursor-pointer"
                        >
                          Xóa
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {/* Khung giao bài ngay dưới hàng của em */}
                {isAssignOpen && (
                  <div
                    data-testid={`one-on-one-assign-panel-${hs.id}`}
                    className="border-t border-slate-200 bg-slate-50 p-3 space-y-2.5"
                  >
                    {chapters.length > 0 && (
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-bold text-slate-600 mr-1">Chương:</span>
                          <button
                            type="button"
                            data-testid={`one-on-one-ch-all-${hs.id}`}
                            onClick={() => {
                              setAssignChapters([]);
                              setAssignAnchor('');
                              setAssignScopeMode('upto');
                            }}
                            className={`px-2.5 py-1 rounded-lg font-semibold border cursor-pointer ${
                              assignChapters.length === 0
                                ? 'bg-[#1B263B] text-white border-[#1B263B] font-bold'
                                : 'bg-white text-slate-700 border-slate-200'
                            }`}
                          >
                            Tất cả chương
                          </button>
                          {chapters.map((ch) => {
                            const active = assignChapters.includes(ch.id);
                            return (
                              <button
                                key={ch.id}
                                type="button"
                                data-testid={`one-on-one-ch-${ch.id}`}
                                title={ch.label}
                                onClick={() => handleClickChapter(hs.khoi, ch.id)}
                                className={`px-2.5 py-1 rounded-lg font-semibold border cursor-pointer ${
                                  active
                                    ? 'bg-[#1B263B] text-white border-[#1B263B] font-bold'
                                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                                }`}
                              >
                                {ch.code}
                              </button>
                            );
                          })}
                        </div>

                        {assignChapters.length > 0 && !assignChapters.every((id) => isSpecialTopicChapterId(id)) && (
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-semibold text-slate-600">Phạm vi chương:</span>
                            <button
                              type="button"
                              data-testid={`one-on-one-scope-upto-${hs.id}`}
                              onClick={() => handleChangeScopeMode(hs.khoi, 'upto')}
                              className={`px-2.5 py-1 rounded-lg font-semibold border cursor-pointer ${
                                assignScopeMode === 'upto'
                                  ? 'bg-[#1B263B] text-white border-[#1B263B] font-bold'
                                  : 'bg-white text-slate-700 border-slate-300'
                              }`}
                            >
                              Từ đầu đến chương này
                            </button>
                            <button
                              type="button"
                              data-testid={`one-on-one-scope-only-${hs.id}`}
                              onClick={() => handleChangeScopeMode(hs.khoi, 'only')}
                              className={`px-2.5 py-1 rounded-lg font-semibold border cursor-pointer ${
                                assignScopeMode === 'only'
                                  ? 'bg-[#1B263B] text-white border-[#1B263B] font-bold'
                                  : 'bg-white text-slate-700 border-slate-300'
                              }`}
                            >
                              Chỉ chương này
                            </button>
                          </div>
                        )}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-slate-600">Hạn dùng:</span>
                      {ROOM_HOURS.map((h) => (
                        <button
                          key={h}
                          type="button"
                          data-testid={`one-on-one-hours-${h}`}
                          onClick={() => setAssignHours(h)}
                          className={`px-3 py-1 rounded-lg font-semibold border cursor-pointer ${
                            assignHours === h
                              ? 'bg-[#1B263B] text-white border-[#1B263B] font-bold'
                              : 'bg-white text-slate-700 border-slate-200'
                          }`}
                        >
                          {h} giờ
                        </button>
                      ))}
                    </div>

                    <div
                      data-testid={`one-on-one-scope-preview-${hs.id}`}
                      className="rounded-lg bg-white border border-slate-200 px-3 py-2 text-xs font-semibold text-[#1B263B]"
                    >
                      Học sinh xem được:{' '}
                      <span className="font-bold">
                        {formatPhamViLabel({ grade: hs.khoi, chapterIds: assignChapters })}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        data-testid={`one-on-one-create-copy-${hs.id}`}
                        onClick={() => handleCreateAndCopy(hs)}
                        className="px-4 py-2 rounded-xl bg-[#C93C1B] hover:bg-[#AE3215] text-white font-bold text-xs cursor-pointer transition inline-flex items-center gap-1.5"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        <span>Tạo mã và copy tin</span>
                      </button>
                      <span className="text-[11px] text-slate-500">
                        Mật khẩu của {hs.ten}: <span className="font-mono font-bold text-[#1B263B]">{hs.matKhau}</span>
                      </span>
                    </div>

                    {/* Khung kết quả sau khi tạo mã */}
                    {recentResult && (
                      <div
                        ref={resultBoxRef}
                        data-testid={`one-on-one-result-${hs.id}`}
                        className="rounded-xl bg-[#1B263B] text-white p-3 space-y-2"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="space-y-0.5">
                            <div className="text-xs font-bold text-emerald-300">
                              {recentResult.copyFailed
                                ? `Chưa tự copy được, thầy nhấn Ctrl+C để gửi cho ${hs.ten}`
                                : `Đã copy, thầy dán gửi cho ${hs.ten}`}
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-xs text-slate-300">Mã phòng:</span>
                              <span
                                data-testid={`one-on-one-code-${hs.id}`}
                                className="font-mono text-base font-bold text-amber-300 select-all"
                              >
                                {recentResult.formattedCode}
                              </span>
                            </div>
                            <div className="text-[11px] text-slate-300">
                              Hết hạn: {formatVietnamExpiry(recentResult.expiresAt)}
                            </div>
                          </div>

                          <button
                            type="button"
                            data-testid={`one-on-one-result-recopy-${hs.id}`}
                            onClick={() =>
                              handleCopyAgain(hs, {
                                code: recentResult.code,
                                expiresAt: recentResult.expiresAt,
                                grade: hs.khoi,
                                chapterIds: assignChapters,
                              })
                            }
                            className="px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white font-bold text-xs cursor-pointer inline-flex items-center gap-1.5 shrink-0"
                          >
                            {copiedId === hs.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                            <span>Copy lại tin</span>
                          </button>
                        </div>

                        {recentResult.copyFailed && (
                          <textarea
                            ref={fallbackTextareaRef}
                            readOnly
                            rows={6}
                            data-testid={`one-on-one-fallback-text-${hs.id}`}
                            value={recentResult.message}
                            onFocus={(e) => e.target.select()}
                            className="w-full rounded-lg bg-white text-[#1B263B] p-2 text-xs font-mono outline-none"
                          />
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
