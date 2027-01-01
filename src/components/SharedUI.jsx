import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Flame, RotateCcw, HelpCircle, Play, Pause, BookOpen, Presentation, Lightbulb,
  Copy, Check, Eye, Box, Users, KeyRound, Download, Trophy, CheckCircle2, Info, Search, ChevronDown,
} from './Icons';
import { Button, Menu } from './shared/UiKit';
import { getChapterLabel, renderHintSteps } from '../utils/helpers';
import { CURRICULUM_TREE, getChaptersByGrade } from '../data/curriculumKNTT';
import { ALL_DATA } from '../data';
import {
  createTimedRoomCode,
  buildRoomJoinUrl,
  formatRoomCode,
  formatVietnamExpiry,
  ROOM_HOURS,
} from '../utils/accessControl';
import { buildStudentList } from '../utils/matKhauHocSinh';
import { roomNow } from '../utils/gioMayChu';
import { downloadScoreCsv, formatCompletionDuration } from '../utils/csvExport';
import { parseClassLeaderboardText } from '../utils/speedrunScore';
import { persistActiveRoomCode } from '../utils/liveRoomSync';
import { resolveItem3DModel } from '../utils/chem3dMapper';
import { extractStepByStepReveal } from '../utils/chem3dEngine';
import { useReportActiveQuestionId, useTeacherSessionInfo, useIsStudentView } from '../utils/worksheetContext';
import { FEATURES } from '../config/features';
import ChemText from './shared/ChemText';
import { StudentMinimalTopLine, formatShortChapterLabel } from './shared/StudentMinimalUI';
import { veDe } from '../data/kho/phoIRMS';

const SUB_SUP_SEARCH_MAP = {
  '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4', '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9',
  '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9',
  '⁺': '+', '⁻': '-', '−': '-', '–': '-', '—': '-',
};

export function normalizeChemSearchText(str) {
  return String(str || '')
    .replace(/[₀-₉⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻−–—]/g, (ch) => SUB_SUP_SEARCH_MAP[ch] || ch)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

export function getQuestionTypeBadge(item) {
  const m = item?.mode || item?.type || '';
  if (m === 'choice' || m === 'mcq') return '[TN]';
  if (m === 'true_false' || m === 'tf') return '[ĐS]';
  if (m === 'short_answer' || m === 'sa') return '[TLN]';
  if (m === 'order' || m === 'sort') return '[SX]';
  return '';
}

export function SearchableQuestionSelect({
  items = [],
  currentIndex = 0,
  onSelectIndex,
  getLabel,
  closedLabel = null,
  placeholder = 'Tìm nhanh theo số, công thức (VD: CH3CHO, Fe3O4, CN-)...',
  className = '',
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const wrapRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const handleOutside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [open]);

  const entries = useMemo(() => {
    const uniqueGrades = new Set((items || []).map((it) => it?.grade).filter(Boolean));
    const showGradeTag = uniqueGrades.size > 1;
    return (items || []).map((it, i) => {
      const badge = getQuestionTypeBadge(it);
      const title = getLabel
        ? getLabel(it, i)
        : `${badge ? `${badge} ` : ''}#${i + 1}${showGradeTag && it?.grade ? ` [L${it.grade}]` : ''} ${it?.title || it?.tag || it?.prompt || it?.question || ''}`;
      const haystack = normalizeChemSearchText(
        `${i + 1} #${i + 1} ${badge} ${it?.teacherLabel || ''} ${it?.title || ''} ${it?.tag || ''} ${it?.formula || ''} ${it?.question || ''} ${it?.prompt || ''}`,
      );
      return { it, i, title, badge, haystack };
    });
  }, [items, getLabel]);

  const filtered = useMemo(() => {
    const q = normalizeChemSearchText(query);
    if (!q) return entries;
    return entries.filter((e) => e.haystack.includes(q));
  }, [entries, query]);

  const currentEntry = entries[currentIndex] || entries[0];

  return (
    <div ref={wrapRef} className={`relative max-w-full min-w-0 ${className}`} data-testid="searchable-question-select">
      <button
        type="button"
        data-testid="searchable-question-select-trigger"
        onClick={() => setOpen((v) => !v)}
        className="w-full min-w-0 max-w-full overflow-hidden bg-white border border-amber-300 hover:border-[#C93C1B] text-[#1B263B] text-sm font-semibold rounded-xl px-3 py-2 outline-none cursor-pointer flex items-center justify-between gap-2 text-left shadow-2xs transition"
      >
        <span className="block flex-1 truncate min-w-0">
          <ChemText keepInlineIsotope>{closedLabel || (currentEntry ? currentEntry.title : 'Chọn câu hỏi...')}</ChemText>
        </span>
        <ChevronDown className={`w-4 h-4 text-slate-500 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div
          data-testid="searchable-question-select-menu"
          className="absolute left-0 z-50 mt-1.5 w-full min-w-[260px] sm:min-w-[380px] max-w-[calc(100vw-2rem)] bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden"
        >
          <div className="p-2 border-b border-slate-100 bg-slate-50 flex items-center gap-2">
            <Search className="w-4 h-4 text-slate-400 shrink-0 ml-1" />
            <input
              type="text"
              autoFocus
              data-testid="searchable-question-select-input"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={placeholder}
              className="w-full bg-transparent text-sm text-[#1B263B] placeholder:text-slate-400 outline-none py-1"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="text-xs font-bold text-slate-400 hover:text-slate-700 px-1.5 cursor-pointer"
              >
                ✕
              </button>
            )}
          </div>
          <div className="max-h-[360px] overflow-y-auto divide-y divide-slate-100">
            {filtered.length === 0 ? (
              <div className="py-4 px-3 text-sm text-slate-500 text-center">
                Không tìm thấy câu hỏi phù hợp.
              </div>
            ) : (
              filtered.map((entry) => {
                const active = entry.i === currentIndex;
                return (
                  <button
                    key={entry.it?.id || entry.i}
                    type="button"
                    onClick={() => {
                      onSelectIndex?.(entry.i);
                      setOpen(false);
                      setQuery('');
                    }}
                    className={`w-full text-left py-2.5 px-3 text-sm transition cursor-pointer flex items-start gap-2 ${
                      active
                        ? 'bg-orange-50 text-[#C93C1B] font-bold'
                        : 'text-[#1B263B] hover:bg-slate-50 font-medium'
                    }`}
                  >
                    <span className="leading-snug"><ChemText keepInlineIsotope>{entry.title}</ChemText></span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}

const ACTIVE_ROOMS_STORAGE_KEY = 'chemgames_phong_dang_mo';
const GRADE_STUDENTS_STORAGE_KEY = 'chemgames_ds_hs_theo_khoi_v1';
const ROOM_TURN_STORAGE_KEY = 'chemgames_room_turn_v1';

function loadSavedActiveRooms(nowMs = roomNow()) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return [];
    const raw = window.localStorage.getItem(ACTIVE_ROOMS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const valid = parsed.filter((r) => r && r.code && Number(r.expiresAt) > nowMs);
    if (valid.length !== parsed.length) {
      window.localStorage.setItem(ACTIVE_ROOMS_STORAGE_KEY, JSON.stringify(valid));
    }
    return valid;
  } catch {
    return [];
  }
}

function saveActiveRooms(rooms, nowMs = roomNow()) {
  const valid = (Array.isArray(rooms) ? rooms : []).filter((r) => r && r.code && Number(r.expiresAt) > nowMs);
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(ACTIVE_ROOMS_STORAGE_KEY, JSON.stringify(valid));
    }
  } catch {
    /* ignore */
  }
  return valid;
}

function loadGradeStudentLists() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return {};
    const raw = window.localStorage.getItem(GRADE_STUDENTS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function saveGradeStudentList(grade, text) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    const all = loadGradeStudentLists();
    all[String(grade)] = String(text ?? '');
    window.localStorage.setItem(GRADE_STUDENTS_STORAGE_KEY, JSON.stringify(all));
  } catch {
    /* ignore */
  }
}

function readNextTurn(increment = false) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return 0;
    const cur = Number(window.localStorage.getItem(ROOM_TURN_STORAGE_KEY));
    const safeCur = Number.isInteger(cur) && cur >= 0 ? cur % 8 : 0;
    if (!increment) return safeCur;
    const next = (safeCur + 1) % 8;
    window.localStorage.setItem(ROOM_TURN_STORAGE_KEY, String(next));
    return next;
  } catch {
    return 0;
  }
}

/**
 * Bảng tạo mã phòng có hạn (12 giờ / 24 giờ) và mật khẩu 4 số theo tên học sinh.
 */
export function RoomCodeGeneratorPanel({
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
    initialGrade && ['all', '7', '8', '9', '10', '11', '12'].includes(String(initialGrade))
      ? String(initialGrade)
      : '10';
  const normalizedInitChapters = Array.isArray(initialChapterIds) ? initialChapterIds.filter(Boolean) : [];
  const initChaptersKey = normalizedInitChapters.join(',');
  const effectiveGameId = hideGameToggle || !gameId || gameId === 'home' ? 'home' : String(gameId);

  const [roomGrade, setRoomGrade] = useState(normalizedInitGrade);
  const [roomChapters, setRoomChapters] = useState(normalizedInitChapters);
  const [roomOnlyThisGame, setRoomOnlyThisGame] = useState(!hideGameToggle && effectiveGameId !== 'home');
  const [roomHours, setRoomHours] = useState(12);
  const [studentListText, setStudentListText] = useState(() => loadGradeStudentLists()[normalizedInitGrade] || '');
  const [savedRooms, setSavedRooms] = useState(() => loadSavedActiveRooms());
  const [activeRoom, setActiveRoom] = useState(null);
  const [editingStudents, setEditingStudents] = useState(false);
  const [editStudentText, setEditStudentText] = useState('');
  const [copiedTarget, setCopiedTarget] = useState('');

  useEffect(() => {
    setRoomGrade(normalizedInitGrade);
    setRoomChapters(normalizedInitChapters);
    const savedByGrade = loadGradeStudentLists();
    setStudentListText(savedByGrade[normalizedInitGrade] || '');
  }, [normalizedInitGrade, initChaptersKey, effectiveGameId]);

  useEffect(() => {
    setRoomOnlyThisGame(!hideGameToggle && effectiveGameId !== 'home');
  }, [hideGameToggle, effectiveGameId]);

  useEffect(() => {
    setSavedRooms(loadSavedActiveRooms());
  }, []);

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
    }
  }, [isIntroBlockedForSelectedGame, roomChapters]);

  const previewRows = useMemo(
    () => buildStudentList({ room: 'PREVIEW0', text: studentListText }),
    [studentListText],
  );
  const hasCreateDuplicate = previewRows.some((r) => r.duplicate);

  const activeStudents = useMemo(
    () => (activeRoom ? buildStudentList({ room: activeRoom.code, text: activeRoom.studentText || '' }) : []),
    [activeRoom],
  );

  const editPreviewRows = useMemo(
    () => (activeRoom && editingStudents ? buildStudentList({ room: activeRoom.code, text: editStudentText }) : []),
    [activeRoom, editingStudents, editStudentText],
  );
  const hasEditDuplicate = editPreviewRows.some((r) => r.duplicate);

  const toggleRoomChapter = (chId) => {
    setRoomChapters((prev) => (prev.includes(chId) ? prev.filter((id) => id !== chId) : [...prev, chId]));
  };

  const handleSelectGrade = (gId) => {
    saveGradeStudentList(roomGrade, studentListText);
    setRoomGrade(gId);
    setRoomChapters([]);
    const savedByGrade = loadGradeStudentLists();
    setStudentListText(savedByGrade[gId] || '');
  };

  const handleCopyText = async (text, tag) => {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      }
      setCopiedTarget(tag);
      window.setTimeout(() => setCopiedTarget(''), 2200);
    } catch {
      /* ignore */
    }
  };

  const handleCreateRoom = (incrementTurn = false, baseOverride = null) => {
    const targetGrade = baseOverride ? baseOverride.grade : roomGrade;
    const targetChapters = baseOverride ? baseOverride.chapterIds : roomChapters;
    const targetGameId = baseOverride
      ? baseOverride.gameId
      : !hideGameToggle && roomOnlyThisGame
        ? effectiveGameId
        : 'home';
    const targetHours = baseOverride ? baseOverride.hours : roomHours;
    const targetText = baseOverride ? baseOverride.studentText : studentListText;

    const checkedRows = buildStudentList({ room: 'CHECK000', text: targetText });
    if (checkedRows.some((r) => r.duplicate)) return;

    const needPin = checkedRows.length > 0;
    const now = roomNow();
    const turn = readNextTurn(incrementTurn);
    const created = createTimedRoomCode({
      grade: targetGrade,
      chapterIds: targetChapters,
      gameId: targetGameId,
      hours: targetHours,
      needPin,
      turn,
      now,
    });

    const roomRecord = {
      code: created.code,
      formattedCode: created.formattedCode,
      grade: targetGrade,
      chapterIds: targetChapters,
      gameId: targetGameId,
      hours: targetHours,
      needPin,
      turn,
      expiresAt: created.expiresAt,
      createdAt: now,
      studentText: targetText,
    };

    saveGradeStudentList(targetGrade, targetText);
    const nextRooms = saveActiveRooms(
      [roomRecord, ...loadSavedActiveRooms(now).filter((r) => r.code !== roomRecord.code)],
      now,
    );
    setSavedRooms(nextRooms);
    setActiveRoom(roomRecord);
    setEditingStudents(false);
    persistActiveRoomCode(roomRecord.code);
    onActivateRoomCode?.(roomRecord.code);
  };

  const handleSaveEditedStudents = () => {
    if (!activeRoom || hasEditDuplicate) return;
    const now = roomNow();
    const updated = { ...activeRoom, studentText: editStudentText };
    saveGradeStudentList(activeRoom.grade, editStudentText);
    const nextRooms = saveActiveRooms(
      loadSavedActiveRooms(now).map((r) => (r.code === updated.code ? updated : r)),
      now,
    );
    setSavedRooms(nextRooms);
    setActiveRoom(updated);
    setStudentListText(editStudentText);
    setEditingStudents(false);
  };

  const handleSelectSavedRoom = (room) => {
    const now = roomNow();
    if (!room || Number(room.expiresAt) <= now) {
      setSavedRooms(loadSavedActiveRooms(now));
      return;
    }
    setActiveRoom(room);
    setEditingStudents(false);
    persistActiveRoomCode(room.code);
    onActivateRoomCode?.(room.code);
  };

  const sharedJoinUrl = buildRoomJoinUrl();
  const buildGroupMessage = (room) => {
    const expStr = formatVietnamExpiry(room.expiresAt);
    const gradeText = room.grade === 'all' ? 'Tất cả khối' : `Lớp ${room.grade}`;
    return [
      `Mời các em vào làm bài (${gradeText})`,
      `Link vào phòng: ${sharedJoinUrl}`,
      `Mã phòng: ${formatRoomCode(room.code)}`,
      `Hạn dùng: ${expStr}`,
    ].join('\n');
  };

  const buildPersonalMessage = (room, row) => {
    const expStr = formatVietnamExpiry(room.expiresAt);
    const personalUrl = buildRoomJoinUrl({ studentName: row.name });
    return [
      `Xin chào ${row.name}`,
      `Link vào bài: ${personalUrl}`,
      `Mã phòng: ${formatRoomCode(room.code)}`,
      `Mật khẩu: ${row.pin}`,
      `Hạn dùng: ${expStr}`,
    ].join('\n');
  };

  const buildTeacherListText = (rows) => rows.map((r) => `${r.name}: ${r.pin}`).join('\n');

  return (
    <div
      data-testid={testId}
      className="bg-white border border-slate-200 rounded-xl p-3.5 space-y-3 text-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="font-bold text-[#1B263B]">
          Tạo mã phòng có hạn (12 giờ hoặc 24 giờ)
        </div>
        {showCsvNameInput && FEATURES.scoring && onStudentNameChange && (
          <div className="flex items-center gap-1.5">
            <input
              type="text"
              value={studentNameInput}
              onChange={(e) => onStudentNameChange(e.target.value)}
              placeholder="Tên lớp / Mã HS khi xuất CSV..."
              className="px-2.5 py-1 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 placeholder-slate-500 outline-none focus:border-[#C93C1B] w-48"
            />
          </div>
        )}
      </div>

      {/* Danh sách các phòng còn hạn đã tạo trước đó */}
      {savedRooms.length > 0 && (
        <div className="rounded-xl bg-slate-50 border border-slate-200 p-2.5 space-y-1.5" data-testid="saved-active-rooms">
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-slate-700">Phòng đang mở ({savedRooms.length})</span>
            {activeRoom && (
              <button
                type="button"
                data-testid="new-room-form-btn"
                onClick={() => { setActiveRoom(null); setEditingStudents(false); }}
                className="text-xs font-bold text-[#C93C1B] hover:underline cursor-pointer"
              >
                Tạo phòng khác
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {savedRooms.map((r) => {
              const selected = activeRoom?.code === r.code;
              return (
                <button
                  key={r.code}
                  type="button"
                  data-testid={`saved-room-pill-${r.code}`}
                  onClick={() => handleSelectSavedRoom(r)}
                  className={`px-2.5 py-1 rounded-lg border text-xs font-semibold cursor-pointer transition ${
                    selected
                      ? 'bg-[#1B263B] text-white border-[#1B263B]'
                      : 'bg-white text-[#1B263B] border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <span className="font-mono font-bold">{formatRoomCode(r.code)}</span>
                  <span className="ml-1.5 opacity-80">
                    {r.grade === 'all' ? 'Tất cả' : `Lớp ${r.grade}`}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Khung cấu hình tạo phòng */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-bold text-slate-600">Khối lớp:</span>
          {['all', '7', '8', '9', '10', '11', '12'].map((gId) => (
            <button
              key={gId}
              type="button"
              data-testid={`room-gen-grade-${gId}`}
              onClick={() => handleSelectGrade(gId)}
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
              <span>Mở thẳng game này ({effectiveGameId})</span>
            </label>
          )}
        </div>

        {gradeChapters.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100">
            <span className="font-bold text-slate-600 mr-1">Lọc chương:</span>
            <button
              type="button"
              data-testid="room-gen-chapter-all"
              onClick={() => setRoomChapters([])}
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
                    if (!blocked) toggleRoomChapter(ch.id);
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
        )}

        {/* Hạn dùng: 12 giờ / 24 giờ */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
          <span className="font-bold text-slate-600">Hạn dùng:</span>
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

        {/* Danh sách học sinh (tùy chọn, mỗi dòng một em) */}
        <div className="space-y-1.5 pt-2 border-t border-slate-100">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="room-student-list-textarea" className="font-bold text-slate-700">
              Danh sách học sinh (mỗi dòng một em, để trống nếu không cần mật khẩu riêng)
            </label>
            {previewRows.length > 0 && (
              <span className="text-slate-500 font-semibold">{previewRows.length} em</span>
            )}
          </div>
          <textarea
            id="room-student-list-textarea"
            data-testid="room-student-list-input"
            rows={3}
            value={studentListText}
            onChange={(e) => setStudentListText(e.target.value)}
            placeholder={'Nam Nguyễn\nLan Trần\nMinh Phạm'}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:border-[#C93C1B] outline-none text-xs font-medium text-slate-800 placeholder-slate-400 resize-y"
          />
          {hasCreateDuplicate && (
            <div
              data-testid="room-duplicate-student-error"
              className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-lg px-2.5 py-1.5"
            >
              Hai em trùng tên, thầy thêm chữ để phân biệt, ví dụ An A, An B
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-testid="create-room-code-btn"
            disabled={hasCreateDuplicate}
            onClick={() => handleCreateRoom(false)}
            className="px-4 py-2 rounded-xl bg-[#C93C1B] hover:bg-[#AE3215] disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold cursor-pointer transition"
          >
            Tạo mã phòng
          </button>
          <span className="text-slate-500">
            {previewRows.length > 0
              ? 'Phòng có mật khẩu 4 số riêng cho từng em.'
              : 'Để trống danh sách: học sinh chỉ cần mã phòng.'}
          </span>
        </div>
      </div>

      {/* Kết quả phòng đã tạo */}
      {activeRoom && (
        <div className="space-y-3 pt-2 border-t border-slate-200" data-testid="created-room-result">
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

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                data-testid="copy-room-join-link-btn"
                onClick={() => handleCopyText(sharedJoinUrl, 'link')}
                className="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                {copiedTarget === 'link' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedTarget === 'link' ? 'Đã copy link' : 'Copy link'}</span>
              </button>
              <button
                type="button"
                data-testid="copy-room-code-btn"
                onClick={() => handleCopyText(buildGroupMessage(activeRoom), 'group')}
                className="px-3 py-1.5 rounded-xl bg-[#C93C1B] hover:bg-[#AE3215] text-white font-bold flex items-center gap-1.5 cursor-pointer"
              >
                {copiedTarget === 'group' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedTarget === 'group' ? 'Đã copy link và mã' : 'Copy link và mã'}</span>
              </button>
            </div>
          </div>

          {/* Tạo mã mới & Sửa danh sách */}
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
              <span className="text-slate-600 font-medium">
                Mã cũ vẫn dùng được đến khi hết hạn.
              </span>
            </div>
            {activeRoom.needPin && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  data-testid="edit-room-students-btn"
                  onClick={() => {
                    setEditStudentText(activeRoom.studentText || '');
                    setEditingStudents((v) => !v);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-300 text-[#1B263B] font-bold cursor-pointer"
                >
                  {editingStudents ? 'Đóng sửa danh sách' : 'Sửa danh sách'}
                </button>
                {activeStudents.length > 0 && (
                  <button
                    type="button"
                    data-testid="copy-all-students-btn"
                    onClick={() => handleCopyText(buildTeacherListText(activeStudents), 'all-list')}
                    className="px-3 py-1.5 rounded-lg bg-[#1B263B] hover:bg-slate-800 text-white font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    {copiedTarget === 'all-list' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedTarget === 'all-list' ? 'Đã copy danh sách' : 'Copy cả danh sách'}</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {editingStudents && activeRoom.needPin && (
            <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-3 space-y-2" data-testid="edit-room-students-box">
              <textarea
                data-testid="edit-room-students-textarea"
                rows={4}
                value={editStudentText}
                onChange={(e) => setEditStudentText(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white focus:border-[#C93C1B] outline-none text-xs font-medium text-slate-800"
              />
              {hasEditDuplicate && (
                <div className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-lg px-2.5 py-1.5">
                  Hai em trùng tên, thầy thêm chữ để phân biệt, ví dụ An A, An B
                </div>
              )}
              <div className="text-xs text-slate-700 font-medium">
                Bỏ tên ở đây không khóa được em đã có mật khẩu. Muốn khóa thì tạo mã mới.
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  data-testid="save-edited-students-btn"
                  disabled={hasEditDuplicate}
                  onClick={handleSaveEditedStudents}
                  className="px-3 py-1.5 rounded-lg bg-[#1B263B] hover:bg-slate-800 disabled:opacity-50 text-white font-bold cursor-pointer"
                >
                  Lưu danh sách
                </button>
                <button
                  type="button"
                  onClick={() => setEditingStudents(false)}
                  className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 font-semibold cursor-pointer"
                >
                  Hủy
                </button>
              </div>
            </div>
          )}

          {/* Bảng tên kèm mật khẩu 4 số */}
          {activeStudents.length > 0 && (
            <div className="border border-slate-200 rounded-xl overflow-hidden" data-testid="student-pin-table">
              <div className="max-h-56 overflow-y-auto divide-y divide-slate-100">
                {activeStudents.map((row, idx) => (
                  <div
                    key={`${row.name}-${idx}`}
                    data-testid={`student-pin-row-${idx}`}
                    className="flex items-center justify-between gap-2 px-3 py-2 bg-white hover:bg-slate-50"
                  >
                    <div className="min-w-0 flex-1">
                      <span className="font-semibold text-[#1B263B] break-words">{row.name}</span>
                    </div>
                    <span
                      data-testid={`student-pin-val-${idx}`}
                      className="font-mono font-bold text-sm text-[#C93C1B] px-2 py-0.5 rounded-lg bg-orange-50 border border-orange-200 shrink-0"
                    >
                      {row.pin}
                    </span>
                    <button
                      type="button"
                      data-testid={`copy-student-msg-${idx}`}
                      onClick={() => handleCopyText(buildPersonalMessage(activeRoom, row), `stu-${idx}`)}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-[#1B263B] font-semibold flex items-center gap-1 cursor-pointer shrink-0"
                    >
                      {copiedTarget === `stu-${idx}` ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedTarget === `stu-${idx}` ? 'Đã copy' : 'Copy tin riêng'}</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function TeacherPanel({
  enabled,
  items,
  currentIndex,
  onSelectIndex,
  currentItem,
  preserveOpen = true,
  hide3D = false,
  hideStepPresentation = false,
  studentAnswered = false,
  hideTitleUntilAnswered = true,
  getItemLabel = null,
  closedLabel = null,
}) {
  const [openHint, setOpenHint] = useState(false);
  const [openCore, setOpenCore] = useState(false);
  const [openRoomGen, setOpenRoomGen] = useState(false);
  const [openLeaderboard, setOpenLeaderboard] = useState(false);
  const [leaderboardPaste, setLeaderboardPaste] = useState('');
  const [csvFeedback, setCsvFeedback] = useState(false);
  const [studentNameInput, setStudentNameInput] = useState('');
  const [localRevealOpen, setLocalRevealOpen] = useState(false);
  const [localRevealStep, setLocalRevealStep] = useState(1);

  const teacherSession = useTeacherSessionInfo();
  const isStudentView = useIsStudentView();
  useReportActiveQuestionId(currentItem?.id || null);

  const matched3DModel = useMemo(
    () => resolveItem3DModel(currentItem, { studentSafe: isStudentView, studentAnswered }),
    [currentItem, isStudentView, studentAnswered],
  );
  const revealContent = useMemo(() => extractStepByStepReveal(currentItem), [currentItem]);

  useEffect(() => {
    teacherSession?.onReportQuestion3DModel?.(hide3D ? null : (matched3DModel || null));
    return () => {
      teacherSession?.onReportQuestion3DModel?.(null);
    };
  }, [matched3DModel, hide3D, teacherSession?.onReportQuestion3DModel]);

  // Sang câu mới tự động quay về Bước 1 để không lộ đáp án câu tiếp theo khi đang trình chiếu 1-1
  useEffect(() => {
    if (!localRevealOpen) return;
    setLocalRevealStep(1);
    teacherSession?.onStepRevealChange?.({
      active: true,
      step: 1,
      questionId: currentItem?.id || null,
      open3d: false,
      modelId: matched3DModel?.id || null,
    });
  }, [currentItem?.id]);

  // Tự động đồng bộ câu hỏi trên máy Học sinh khi nhận gói syncNavigation từ Giáo viên (qua WebRTC P2P)
  const lastNavSeqRef = useRef(0);
  const syncedQuestionTarget = teacherSession?.syncedQuestionTarget;
  useEffect(() => {
    if (!syncedQuestionTarget?.questionId || !Array.isArray(items) || items.length === 0) return;
    if (syncedQuestionTarget.seq && syncedQuestionTarget.seq === lastNavSeqRef.current) return;
    const targetIdx = items.findIndex((it) => it?.id === syncedQuestionTarget.questionId);
    if (targetIdx >= 0) {
      lastNavSeqRef.current = syncedQuestionTarget.seq || Date.now();
      if (targetIdx !== currentIndex && typeof onSelectIndex === 'function') {
        onSelectIndex(targetIdx);
      }
    }
  }, [syncedQuestionTarget, items, currentIndex, onSelectIndex]);

  useEffect(() => {
    if (preserveOpen) return;
    setOpenHint(false);
    setOpenCore(false);
  }, [currentItem?.id, preserveOpen]);

  const classLeaderboard = useMemo(
    () => parseClassLeaderboardText(leaderboardPaste),
    [leaderboardPaste],
  );

  if (!currentItem) return null;

  const canControlReveal = Boolean(enabled || teacherSession?.isTeacher);
  const remoteReveal = teacherSession?.syncedStepReveal;
  const isRemoteRevealActive = Boolean(
    !isStudentView &&
      !canControlReveal &&
      remoteReveal?.active &&
      (!remoteReveal.questionId || remoteReveal.questionId === currentItem.id),
  );
  const show3DBtn = !isStudentView && !hide3D && Boolean(matched3DModel);
  const showStepBtn = !isStudentView && !hideStepPresentation && canControlReveal;
  const showRevealPanel = !isStudentView && !hideStepPresentation && (canControlReveal ? localRevealOpen : isRemoteRevealActive);
  const activeRevealStep = canControlReveal ? localRevealStep : (remoteReveal?.step || 1);

  const handleOpen3DForQuestion = () => {
    if (!matched3DModel) return;
    teacherSession?.onOpenChem3D?.(matched3DModel);
  };

  const handleToggleStepReveal = () => {
    const nextOpen = !localRevealOpen;
    setLocalRevealOpen(nextOpen);
    setLocalRevealStep(1);
    teacherSession?.onStepRevealChange?.({
      active: nextOpen,
      step: 1,
      questionId: currentItem.id || null,
      open3d: false,
      modelId: matched3DModel?.id || null,
    });
  };

  const handleSelectRevealStep = (stepNum) => {
    if (!canControlReveal) return;
    setLocalRevealStep(stepNum);
    teacherSession?.onStepRevealChange?.({
      active: true,
      step: stepNum,
      questionId: currentItem.id || null,
      open3d: false,
      modelId: matched3DModel?.id || null,
    });
  };

  const handleExportCsv = () => {
    const done = teacherSession?.sessionStats?.doneCount ?? 0;
    const correct = teacherSession?.sessionStats?.correctCount ?? 0;
    const totalPool = Array.isArray(items) ? items.length : 1;
    const elapsedSec = teacherSession?.sessionStartMs
      ? Math.max(0, Math.floor((Date.now() - teacherSession.sessionStartMs) / 1000))
      : null;

    const row = {
      studentName: studentNameInput.trim() || 'Học sinh / Cả lớp',
      gradeLabel: currentItem?.grade ? `Lớp ${currentItem.grade}` : 'Tất cả lớp',
      topicOrGame: `${currentItem?.topicName || currentItem?.topic || currentItem?.title || 'ChemGames'} (${getChapterLabel(currentItem.grade, currentItem.chapterId)})`,
      correctCount: done > 0 ? correct : 0,
      totalCount: done > 0 ? done : totalPool,
      completedAt: formatCompletionDuration(elapsedSec, Date.now()),
    };

    downloadScoreCsv([row], `chemgames-lop${currentItem?.grade || 'all'}-diem.csv`);
    setCsvFeedback(true);
    window.setTimeout(() => setCsvFeedback(false), 2400);
  };

  return (
    <div className="space-y-2">
      {/* Khi KHÔNG ở chế độ GV: giữ thanh gọn cho nút 3D / Trình chiếu (khi ở chế độ GV sẽ gộp chung vào 1 thanh duy nhất) */}
      {!enabled && (show3DBtn || showStepBtn) && (
        <div
          data-testid="question-chem3d-bar"
          className="bg-white border border-slate-200 rounded-2xl px-3 py-1.5 shadow-xs flex flex-wrap items-center justify-between gap-2 text-xs"
        >
          {show3DBtn && (
            <Button
              variant="secondary"
              size="sm"
              data-testid="open-chem3d-inline-btn"
              onClick={handleOpen3DForQuestion}
              leftIcon={<Box className="w-3.5 h-3.5 text-slate-700 shrink-0" />}
              className="max-w-full"
              title="Mở mô hình 3D xoay 360° hoặc mô phỏng thí nghiệm tương ứng với câu hỏi này"
            >
              <span className="truncate">
                {matched3DModel.id === 'sim_kinetics_collision' ? (
                  <>Mô phỏng 3D: <ChemText text={matched3DModel.title} /></>
                ) : (
                  <>Minh họa 3D: <ChemText text={matched3DModel.title} /></>
                )}
              </span>
            </Button>
          )}

          {showStepBtn && (
            <Button
              variant={localRevealOpen ? 'amber' : 'secondary'}
              size="sm"
              data-testid="toggle-step-reveal-btn"
              onClick={handleToggleStepReveal}
              leftIcon={<Eye className="w-3.5 h-3.5 shrink-0" />}
              title="Bật chế độ Trình chiếu từng bước (Bước 1 -> Bước 2 -> Bước 3) đồng bộ sang màn hình học sinh"
            >
              <span>Trình chiếu từng bước</span>
            </Button>
          )}
        </div>
      )}

      {/* Khung Trình chiếu từng bước: bỏ gradient, dùng màu nhấn amber cho bước đang chọn */}
      {showRevealPanel && (
        <div
          data-testid="step-by-step-reveal-panel"
          className="bg-[#1B263B] text-white rounded-2xl p-4 border border-slate-700 shadow-sm space-y-3 text-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/15">
            <div className="font-bold text-amber-300 flex items-center gap-1.5">
              <Eye className="w-4 h-4 shrink-0" />
              <span>Trình chiếu bài giảng từng bước</span>
              <span className="px-2 py-0.5 rounded-lg bg-white/15 text-white text-xs font-mono tabular-nums">
                Bước {activeRevealStep}/3
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { step: 1, label: 'Bước 1: Đề bài & Mô hình' },
                { step: 2, label: 'Bước 2: Gợi ý & Phương trình' },
                { step: 3, label: 'Bước 3: Kết luận & Bản chất' },
              ].map((st) => (
                <button
                  key={st.step}
                  type="button"
                  data-testid={`reveal-step-${st.step}-btn`}
                  disabled={!canControlReveal}
                  onClick={() => handleSelectRevealStep(st.step)}
                  className={`px-2.5 py-1 rounded-xl font-semibold transition ${
                    activeRevealStep === st.step
                      ? 'bg-amber-400 text-[#1B263B] font-bold'
                      : canControlReveal
                        ? 'bg-white/10 hover:bg-white/20 text-slate-200 cursor-pointer'
                        : 'bg-white/5 text-slate-300 cursor-default'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>

          {activeRevealStep === 1 && (
            <div data-testid="reveal-step-1-content" className="space-y-3">
              <div className="bg-white/10 rounded-xl p-4 text-slate-100 chem-presentation-question">
                <span className="text-amber-300 font-bold">Trọng tâm câu hỏi: </span>
                {currentItem?.hinh || currentItem?.pb ? (
                  <div
                    className="ir-de-host ir-present-de mt-2"
                    data-testid="reveal-step-1-vede"
                    dangerouslySetInnerHTML={{
                      __html: veDe({
                        de: currentItem.rawQuestion || revealContent.step1Prompt,
                        pb: currentItem.pb,
                        hinh: currentItem.hinh,
                      }),
                    }}
                  />
                ) : (
                  <ChemText text={revealContent.step1Prompt} />
                )}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-slate-200">
                <span>Đang ẩn gợi ý và đáp án để học sinh tự suy nghĩ trước.</span>
                {matched3DModel && (
                  <button
                    type="button"
                    onClick={handleOpen3DForQuestion}
                    className="min-h-[44px] px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#1B263B] text-sm font-bold cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <Box className="w-4 h-4" />
                    <span>Mở mô hình 3D ngay</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {activeRevealStep === 2 && (
            <div data-testid="reveal-step-2-content" className="space-y-3 text-lg">
              {revealContent.step2Equation && (
                <div className="bg-slate-800 border border-slate-600 rounded-xl p-3 font-bold text-amber-300 text-xl">
                  Phương trình / Hệ cân bằng: <ChemText text={revealContent.step2Equation} />
                </div>
              )}
              <div className="bg-white/10 rounded-xl p-4 space-y-2">
                <div className="font-bold text-amber-300">Hướng dẫn phân tích &amp; Bảo toàn từng bước:</div>
                {revealContent.step2Hints.length > 0 ? (
                  <ol className="list-decimal list-inside space-y-1.5 text-slate-100 leading-relaxed">
                    {revealContent.step2Hints.map((h, idx) => (
                      <li key={idx}><ChemText text={h} /></li>
                    ))}
                  </ol>
                ) : (
                  <p className="text-slate-200">Xác định chất tham gia, điều kiện phản ứng và bảo toàn nguyên tố / electron.</p>
                )}
              </div>
            </div>
          )}

          {activeRevealStep === 3 && (
            <div data-testid="reveal-step-3-content" className="space-y-3">
              <div className="bg-emerald-500/20 border border-emerald-400 rounded-xl p-4">
                <div className="text-sm font-bold text-emerald-300 inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Đáp án chính xác</span>
                </div>
                <div className="chem-presentation-answer text-white mt-1">
                  <ChemText text={revealContent.step3Answer} />
                </div>
              </div>
              {revealContent.step3Core && (
                <div className="bg-white/10 rounded-xl p-4 text-slate-100 text-lg leading-relaxed max-w-[75ch]">
                  <b className="text-amber-300">Giải thích bản chất: </b>
                  <ChemText text={revealContent.step3Core} />
                </div>
              )}
              <div className="text-sm text-slate-200 font-semibold inline-flex items-center gap-1.5">
                <Info className="w-4 h-4 text-amber-300 shrink-0" />
                <span>{revealContent.knttStandardNote}</span>
              </div>
            </div>
          )}
        </div>
      )}

      {enabled && (
        <div
          data-testid="teacher-unified-bar"
          className="bg-amber-50 border border-amber-200 rounded-2xl px-3 py-2 shadow-xs space-y-2"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
            <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900 min-w-0 w-full sm:w-auto sm:flex-1 sm:basis-[240px]">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-amber-300/70 text-[#1B263B] font-extrabold shrink-0">
                <Presentation className="w-3.5 h-3.5 shrink-0" />
                <span>GV</span>
              </span>
              <SearchableQuestionSelect
                items={items}
                currentIndex={currentIndex}
                onSelectIndex={onSelectIndex}
                getLabel={getItemLabel || undefined}
                closedLabel={
                  closedLabel
                    ? closedLabel
                    : hideTitleUntilAnswered && !studentAnswered
                      ? `#${currentIndex + 1} · ${currentItem?.topicName || currentItem?.topic || currentItem?.tag || getChapterLabel(currentItem?.grade, currentItem?.chapterId) || 'Câu hỏi'}`
                      : null
                }
                className="flex-1 min-w-0 w-full sm:max-w-[300px]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5 min-w-0 w-full sm:w-auto">
              <button
                type="button"
                title="Gợi ý từng bước"
                onClick={() => setOpenHint((v) => !v)}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer flex items-center gap-1 transition ${
                  openHint
                    ? 'bg-[#1B263B] text-white border-[#1B263B] font-bold'
                    : 'bg-white text-[#1B263B] border-slate-200 hover:bg-slate-50'
                }`}
              >
                <HelpCircle className="w-3.5 h-3.5 shrink-0" />
                <span>Gợi ý từng bước</span>
              </button>

              <button
                type="button"
                title="Giải thích bản chất"
                onClick={() => setOpenCore((v) => !v)}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer flex items-center gap-1 transition ${
                  openCore
                    ? 'bg-[#1B263B] text-white border-[#1B263B] font-bold'
                    : 'bg-white text-[#1B263B] border-slate-200 hover:bg-slate-50'
                }`}
              >
                <Lightbulb className="w-3.5 h-3.5 shrink-0" />
                <span>Giải thích bản chất</span>
              </button>

              {show3DBtn && (
                <button
                  type="button"
                  data-testid="open-chem3d-inline-btn"
                  onClick={handleOpen3DForQuestion}
                  title={`Mở mô hình 3D: ${matched3DModel.title}`}
                  className="px-2.5 py-1.5 rounded-xl text-xs font-semibold border border-slate-200 bg-white hover:bg-slate-50 text-[#1B263B] cursor-pointer flex items-center gap-1 transition"
                >
                  <Box className="w-3.5 h-3.5 shrink-0" />
                  <span>Minh họa 3D</span>
                </button>
              )}

              {showStepBtn && (
                <button
                  type="button"
                  data-testid="toggle-step-reveal-btn"
                  onClick={handleToggleStepReveal}
                  title="Bật chế độ Trình chiếu từng bước (Bước 1 -> Bước 2 -> Bước 3)"
                  className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer flex items-center gap-1 transition ${
                    localRevealOpen
                      ? 'bg-amber-400 text-[#1B263B] border-amber-500 font-bold'
                      : 'bg-white text-[#1B263B] border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5 shrink-0" />
                  <span>Trình chiếu</span>
                </button>
              )}

              <Menu
                label="Lớp học"
                buttonTestId="teacher-classroom-menu-btn"
                menuTestId="teacher-classroom-menu"
                variant="secondary"
                icon={<Users className="w-3.5 h-3.5" />}
                panelClassName="w-60"
              >
                {({ close }) => (
                  <div className="space-y-1 text-xs">
                    <button
                      type="button"
                      data-testid="teacher-room-code-btn"
                      onClick={() => {
                        setOpenRoomGen((v) => !v);
                        close();
                      }}
                      className={`w-full px-3 py-2 rounded-xl text-xs font-semibold border cursor-pointer flex items-center gap-2 transition ${
                        openRoomGen
                          ? 'bg-[#1B263B] text-white border-[#1B263B] font-bold'
                          : 'bg-white text-[#1B263B] border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <KeyRound className="w-3.5 h-3.5 shrink-0" />
                      <span>Tạo mã phòng</span>
                    </button>

                    {FEATURES.scoring && (
                      <>
                        <button
                          type="button"
                          data-testid="teacher-export-csv-btn"
                          onClick={() => {
                            handleExportCsv();
                            close();
                          }}
                          className={`w-full px-3 py-2 rounded-xl text-xs font-semibold border cursor-pointer flex items-center gap-2 transition ${
                            csvFeedback
                              ? 'bg-emerald-600 text-white border-emerald-600 font-bold'
                              : 'bg-white text-[#1B263B] border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          <Download className="w-3.5 h-3.5 shrink-0" />
                          <span>{csvFeedback ? 'Đã xuất CSV.' : 'Xuất bảng điểm CSV'}</span>
                        </button>

                        <button
                          type="button"
                          data-testid="teacher-leaderboard-btn"
                          onClick={() => {
                            setOpenLeaderboard((v) => !v);
                            close();
                          }}
                          className={`w-full px-3 py-2 rounded-xl text-xs font-semibold border cursor-pointer flex items-center gap-2 transition ${
                            openLeaderboard
                              ? 'bg-[#1B263B] text-white border-[#1B263B] font-bold'
                              : 'bg-white text-[#1B263B] border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          <Trophy className="w-3.5 h-3.5 shrink-0" />
                          <span>BXH lớp</span>
                        </button>
                      </>
                    )}
                  </div>
                )}
              </Menu>
            </div>
          </div>

          {openHint && (
            <div className="bg-white border border-amber-200 rounded-xl p-3 text-xs sm:text-sm text-slate-800 leading-relaxed">
              <div className="font-bold text-amber-900 mb-1">Gợi ý từng bước:</div>
              {renderHintSteps(currentItem.stepByStepHint)}
            </div>
          )}

          {openCore && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-xs sm:text-sm text-emerald-900 leading-relaxed">
              <b className="text-emerald-800">Giải thích bản chất:</b> <ChemText text={currentItem.coreExplanation} />
            </div>
          )}

          {openRoomGen && (
            <RoomCodeGeneratorPanel
              initialGrade={currentItem?.grade ? String(currentItem.grade) : '10'}
              initialChapterIds={currentItem?.chapterId ? [currentItem.chapterId] : []}
              gameId={currentItem?.gameId || 'home'}
              hideGameToggle={!currentItem?.gameId || currentItem.gameId === 'home'}
              onActivateRoomCode={teacherSession?.onActivateRoomCode}
              liveSyncBadge={teacherSession?.liveSyncBadge}
              studentNameInput={studentNameInput}
              onStudentNameChange={setStudentNameInput}
              showCsvNameInput={FEATURES.scoring}
            />
          )}

          {FEATURES.scoring && openLeaderboard && (
            <div
              data-testid="teacher-leaderboard-panel"
              className="bg-white border border-slate-200 rounded-xl p-3.5 space-y-3 text-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-bold text-[#1B263B] inline-flex items-center gap-1.5">
                  <Trophy className="w-4 h-4 text-amber-600" />
                  <span>Bảng xếp hạng lớp nhanh (Dán mã điểm HS từ Zalo / Google Meet)</span>
                </div>
                {classLeaderboard.count > 0 && (
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 font-bold font-mono tabular-nums">
                      {classLeaderboard.count} HS · TB lớp: {classLeaderboard.averageScore10} đ
                    </span>
                    <button
                      type="button"
                      data-testid="teacher-leaderboard-csv-btn"
                      onClick={() => {
                        downloadScoreCsv(classLeaderboard.entries, 'chemgames-bxh-ca-lop.csv');
                      }}
                      className="px-3 py-1.5 rounded-xl bg-[#C93C1B] hover:bg-[#AE3215] text-white font-bold cursor-pointer inline-flex items-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Xuất CSV cả lớp</span>
                    </button>
                  </div>
                )}
              </div>

              <textarea
                rows={3}
                data-testid="teacher-leaderboard-input"
                value={leaderboardPaste}
                onChange={(e) => setLeaderboardPaste(e.target.value)}
                placeholder="Dán các dòng tin nhắn chứa mã điểm (VD: Minh Anh 10A1 | SCORE-K10-9.5-1420-19-20-60S-X4-...) vào đây..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:border-[#C93C1B] outline-none font-mono text-xs text-slate-800 placeholder-slate-500"
              />

              {classLeaderboard.top3.length > 0 && (
                <div className="space-y-2.5">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2" data-testid="teacher-leaderboard-podium">
                    {classLeaderboard.top3.map((entry, rankIdx) => {
                      const rankLabels = ['Hạng 1', 'Hạng 2', 'Hạng 3'];
                      const cardCls =
                        rankIdx === 0
                          ? 'bg-amber-50 border-amber-300 text-amber-950'
                          : 'bg-slate-50 border-slate-200 text-slate-800';
                      return (
                        <div key={`${entry.code}_${rankIdx}`} className={`rounded-xl border p-2.5 space-y-0.5 ${cardCls}`}>
                          <div className="font-bold text-xs inline-flex items-center gap-1">
                            <Trophy className="w-3.5 h-3.5 text-amber-600" />
                            <span>{rankLabels[rankIdx]}</span>
                          </div>
                          <div className="font-bold text-sm truncate">{entry.studentName}</div>
                          <div className="text-xs font-semibold font-mono tabular-nums">
                            {entry.totalPoints} điểm · Hệ 10: <b>{entry.score10Text}</b> ({entry.correctCount}/{entry.totalCount})
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-xs border-collapse border border-slate-200 rounded-xl overflow-hidden">
                      <thead>
                        <tr className="bg-[#1B263B] text-white font-bold text-left">
                          <th className="px-2.5 py-1.5">#</th>
                          <th className="px-2.5 py-1.5">Họ tên / Mã HS</th>
                          <th className="px-2.5 py-1.5">Lớp</th>
                          <th className="px-2.5 py-1.5">Đúng/Tổng</th>
                          <th className="px-2.5 py-1.5">Hệ 10</th>
                          <th className="px-2.5 py-1.5">Điểm Combo</th>
                          <th className="px-2.5 py-1.5">Thời gian</th>
                        </tr>
                      </thead>
                      <tbody>
                        {classLeaderboard.entries.map((row, i) => (
                          <tr key={`${row.code}_row_${i}`} className="border-t border-slate-100">
                            <td className="px-2.5 py-1.5 font-bold font-mono">{i + 1}</td>
                            <td className="px-2.5 py-1.5 font-bold text-[#1B263B]">{row.studentName}</td>
                            <td className="px-2.5 py-1.5">{row.gradeLabel}</td>
                            <td className="px-2.5 py-1.5 font-mono tabular-nums">{row.correctCount}/{row.totalCount}</td>
                            <td className="px-2.5 py-1.5 font-bold text-[#1B263B] font-mono tabular-nums">{row.score10Text}</td>
                            <td className="px-2.5 py-1.5 font-semibold font-mono tabular-nums">{row.totalPoints} (x{row.maxCombo})</td>
                            <td className="px-2.5 py-1.5 font-mono">{row.completedAt}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function EmptyFilterState({ onReset }) {
  return (
    <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-8 text-center space-y-3">
      <p className="text-sm font-bold text-slate-700">Không có bài tập nào của trò chơi này trong Lớp / Chương đang chọn.</p>
      <button
        type="button"
        onClick={onReset}
        className="bg-[#C93C1B] hover:bg-[#AE3215] text-white text-xs font-bold px-4 py-2 rounded-xl cursor-pointer transition"
      >
        Hiển thị tất cả Lớp &amp; Chương
      </button>
    </div>
  );
}

function buildDefaultStudentHudLine(title, subtitle, label) {
  const titleStr = typeof title === 'string' ? title.trim() : '';
  const subStr = typeof subtitle === 'string' ? subtitle.trim() : '';
  const labelStr = typeof label === 'string' ? label.trim() : '';

  let countPart = titleStr;
  const numMatch = titleStr.match(/(\d+)\s*\/\s*(\d+)/);
  if (numMatch) {
    countPart = `Câu ${numMatch[1]}/${numMatch[2]}`;
  } else {
    const subNum = subStr.match(/(\d+)\s*\/\s*(\d+)/);
    if (subNum) {
      countPart = `Câu ${subNum[1]}/${subNum[2]}`;
    }
  }

  let chapterPart = formatShortChapterLabel(subStr);
  if (!chapterPart || /\d+\s*\/\s*\d+/.test(chapterPart)) {
    const labelPieces = labelStr.split(/[•·]/).map((s) => s.trim());
    const foundCh = labelPieces.find((p) => /^(Ch\.?|Chương|CĐ)/i.test(p));
    chapterPart = foundCh ? formatShortChapterLabel(foundCh) : '';
  }

  return [countPart, chapterPart].filter(Boolean).join(' · ') || 'Luyện tập';
}

export function GameHUD({
  label,
  title,
  subtitle,
  selector,
  timer,
  score,
  streak = 0,
  hideTimer = false,
  studentLine = null,
  studentTheoryButton = null,
}) {
  const isStudentView = useIsStudentView();
  const showTimer = Boolean(FEATURES.legacyGameTimers) && !hideTimer && Boolean(timer);

  if (isStudentView) {
    const lineText = studentLine || buildDefaultStudentHudLine(title, subtitle, label);
    return (
      <StudentMinimalTopLine
        lineText={lineText}
        theoryButton={studentTheoryButton}
      />
    );
  }

  return (
    <div className="flex flex-col md:flex-row items-stretch gap-2">
      <div className="flex-1 min-w-0 bg-[#1B263B] text-white rounded-2xl px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 shadow-xs">
        <div className="min-w-[180px] flex-1">
          <div className="text-xs text-slate-300 font-semibold truncate">{label}</div>
          <div className="flex items-baseline gap-2 min-w-0">
            <span className="text-xl font-bold leading-snug">{title}</span>
            {subtitle && <span className="hidden 2xl:inline text-xs text-slate-300 truncate max-w-44">{subtitle}</span>}
          </div>
        </div>
        {selector && <div className="flex items-center gap-1.5 min-w-0 max-w-full flex-wrap">{selector}</div>}
      </div>

      {showTimer && (
        <div className="md:w-44 shrink-0 bg-white rounded-2xl px-3.5 py-2 border border-slate-200 flex items-center justify-between gap-2 shadow-xs">
          <div>
            <div className="text-xs text-slate-600 font-semibold">Thời gian</div>
            <div className="text-xl font-bold text-[#1B263B] font-mono tabular-nums leading-snug">{timer.formatted}</div>
          </div>
          <div className="flex gap-1">
            <button
              type="button"
              onClick={() => timer.setRunning((r) => !r)}
              className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
              title={timer.running ? 'Tạm dừng' : 'Tiếp tục'}
              aria-label={timer.running ? 'Tạm dừng đồng hồ' : 'Tiếp tục đồng hồ'}
            >
              {timer.running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={timer.reset}
              className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
              title="Đặt lại đồng hồ"
              aria-label="Đặt lại đồng hồ về ban đầu"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {FEATURES.scoring && (
        <div className="md:w-36 shrink-0 bg-white rounded-2xl px-3.5 py-2 border border-slate-200 flex items-center justify-between gap-2 shadow-xs">
          <div>
            <div className="text-xs text-slate-600 font-semibold">Điểm</div>
            <div className="text-xl font-bold text-[#1B263B] font-mono tabular-nums leading-snug">{score}</div>
          </div>
          <div
            className="flex items-center gap-1 bg-slate-100 text-slate-700 border border-slate-200 px-2 py-1 rounded-lg text-xs font-semibold font-mono tabular-nums"
            title="Chuỗi đúng liên tiếp"
          >
            <Flame className="w-3.5 h-3.5 text-slate-600" />
            <span>{streak}</span>
          </div>
        </div>
      )}
    </div>
  );
}

export function QuickGuideCard({ steps }) {
  const isStudentView = useIsStudentView();
  if (isStudentView) return null;
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs mt-2">
      <div className="flex items-center gap-2 text-sm font-bold text-[#1B263B] mb-2.5">
        <BookOpen className="w-4 h-4 text-slate-600" />
        <span>Hướng dẫn sử dụng nhanh (HDSD)</span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-slate-700">
        {steps.map((s, i) => (
          <div key={i} className="flex items-start gap-2 bg-slate-50 rounded-xl px-3 py-2 border border-slate-100">
            <span className="w-5 h-5 rounded-full bg-[#1B263B] text-white font-bold text-xs font-mono flex items-center justify-center shrink-0 mt-0.5">
              {i + 1}
            </span>
            <span className="leading-relaxed">
              {typeof s === 'string' ? <ChemText text={s} /> : s}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
