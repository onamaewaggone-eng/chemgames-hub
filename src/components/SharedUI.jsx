import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Flame, RotateCcw, HelpCircle, Play, Pause, BookOpen, Presentation, Lightbulb, Copy, Check, ClipboardList, Eye, Layers,
} from './Icons';
import { getChapterLabel, renderHintSteps } from '../utils/helpers';
import { CURRICULUM_TREE, getChaptersByGrade } from '../data/curriculumKNTT';
import { encodeRoomCode, buildRoomJoinUrl } from '../utils/accessControl';
import { downloadScoreCsv, formatCompletionDuration } from '../utils/csvExport';
import { parseClassLeaderboardText } from '../utils/speedrunScore';
import { persistActiveRoomCode } from '../utils/liveRoomSync';
import { resolveItem3DModel } from '../utils/chem3dMapper';
import { extractStepByStepReveal } from '../utils/chem3dEngine';
import { useReportActiveQuestionId, useTeacherSessionInfo } from '../utils/worksheetContext';

export function TeacherPanel({ enabled, items, currentIndex, onSelectIndex, currentItem, preserveOpen = true }) {
  const [openHint, setOpenHint] = useState(false);
  const [openCore, setOpenCore] = useState(false);
  const [openRoomGen, setOpenRoomGen] = useState(false);
  const [openLeaderboard, setOpenLeaderboard] = useState(false);
  const [leaderboardPaste, setLeaderboardPaste] = useState('');
  const [copiedTarget, setCopiedTarget] = useState('');
  const [csvFeedback, setCsvFeedback] = useState(false);
  const [studentNameInput, setStudentNameInput] = useState('');
  const [localRevealOpen, setLocalRevealOpen] = useState(false);
  const [localRevealStep, setLocalRevealStep] = useState(1);

  const teacherSession = useTeacherSessionInfo();
  useReportActiveQuestionId(currentItem?.id || null);

  const matched3DModel = useMemo(() => resolveItem3DModel(currentItem), [currentItem]);
  const revealContent = useMemo(() => extractStepByStepReveal(currentItem), [currentItem]);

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

  const [roomGrade, setRoomGrade] = useState(() => (currentItem?.grade ? String(currentItem.grade) : '10'));
  const [roomChapters, setRoomChapters] = useState(() => (currentItem?.chapterId ? [currentItem.chapterId] : []));
  const [roomOnlyThisGame, setRoomOnlyThisGame] = useState(true);

  useEffect(() => {
    if (preserveOpen) return;
    setOpenHint(false);
    setOpenCore(false);
  }, [currentItem?.id, preserveOpen]);

  useEffect(() => {
    if (!currentItem) return;
    setRoomGrade(currentItem.grade ? String(currentItem.grade) : '10');
    setRoomChapters(currentItem.chapterId ? [currentItem.chapterId] : []);
  }, [currentItem?.grade, currentItem?.chapterId, currentItem?.gameId]);

  const gradeChapters = useMemo(() => {
    if (roomGrade === 'all') return [];
    return getChaptersByGrade(Number(roomGrade));
  }, [roomGrade]);

  const roomCode = useMemo(() => {
    if (!currentItem) return '';
    return encodeRoomCode({
      grade: roomGrade,
      chapterIds: roomChapters,
      gameId: roomOnlyThisGame ? (currentItem.gameId || 'home') : 'home',
      guest: true,
    });
  }, [roomGrade, roomChapters, roomOnlyThisGame, currentItem]);

  const roomJoinUrl = useMemo(
    () => (roomCode ? buildRoomJoinUrl({ code: roomCode }) : ''),
    [roomCode],
  );

  // Khi Giáo viên mở/tạo Mã phòng 6 ký tự trên TeacherPanel -> tự động khởi tạo phòng P2P WebRTC
  useEffect(() => {
    if (!openRoomGen || !roomCode) return;
    persistActiveRoomCode(roomCode);
    teacherSession?.onActivateRoomCode?.(roomCode);
  }, [openRoomGen, roomCode]);

  const classLeaderboard = useMemo(
    () => parseClassLeaderboardText(leaderboardPaste),
    [leaderboardPaste],
  );

  if (!currentItem) return null;

  const canControlReveal = Boolean(enabled || teacherSession?.isTeacher);
  const remoteReveal = teacherSession?.syncedStepReveal;
  const isRemoteRevealActive = Boolean(
    !canControlReveal &&
      remoteReveal?.active &&
      (!remoteReveal.questionId || remoteReveal.questionId === currentItem.id),
  );
  const showRevealPanel = canControlReveal ? localRevealOpen : isRemoteRevealActive;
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

  const toggleRoomChapter = (chId) => {
    setRoomChapters((prev) => (prev.includes(chId) ? prev.filter((id) => id !== chId) : [...prev, chId]));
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
    <div className="space-y-2.5">
      {/* Thanh công cụ Minh họa 3D tự động (phủ 100% học liệu cho cả HS & GV) + Trình chiếu từng bước */}
      {matched3DModel && (
        <div
          data-testid="question-chem3d-bar"
          className="bg-white border border-sky-200 rounded-2xl px-3.5 py-2 shadow-2xs flex flex-wrap items-center justify-between gap-2 text-xs"
        >
          <button
            type="button"
            data-testid="open-chem3d-inline-btn"
            onClick={handleOpen3DForQuestion}
            className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#1B263B] to-slate-800 hover:from-[#E84A27] hover:to-orange-600 text-white font-extrabold cursor-pointer flex items-center gap-1.5 transition shadow-xs max-w-full"
            title="Mở mô hình 3D xoay 360° hoặc mô phỏng thí nghiệm tương ứng với câu hỏi này"
          >
            <Layers className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            <span className="truncate">🧊 Minh họa 3D: {matched3DModel.title}</span>
          </button>

          {canControlReveal && (
            <button
              type="button"
              data-testid="toggle-step-reveal-btn"
              onClick={handleToggleStepReveal}
              className={`px-3 py-1.5 rounded-xl font-extrabold border cursor-pointer flex items-center gap-1.5 transition ${
                localRevealOpen
                  ? 'bg-[#E84A27] text-white border-[#E84A27] shadow-xs'
                  : 'bg-indigo-50 hover:bg-indigo-100 text-indigo-900 border-indigo-200'
              }`}
              title="Bật chế độ Trình chiếu từng bước (Bước 1 -> Bước 2 -> Bước 3) đồng bộ sang màn hình học sinh"
            >
              <Eye className="w-3.5 h-3.5 shrink-0" />
              <span>👁️ Trình chiếu từng bước</span>
            </button>
          )}
        </div>
      )}

      {/* Khung Trình chiếu Từng Bước Giải (1-1 Step-by-Step Reveal đồng bộ qua WebRTC P2P) */}
      {showRevealPanel && (
        <div
          data-testid="step-by-step-reveal-panel"
          className="bg-gradient-to-br from-slate-900 to-[#1B263B] text-white rounded-2xl p-4 border-2 border-indigo-400/60 shadow-md space-y-3 text-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/15">
            <div className="font-black text-amber-300 flex items-center gap-1.5">
              <span>👁️ TRÌNH CHIẾU BÀI GIẢNG TỪNG BƯỚC</span>
              <span className="px-2 py-0.5 rounded-full bg-white/15 text-white text-[10px]">
                Bước {activeRevealStep}/3
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { step: 1, label: 'Bước 1: Đề bài & Mô hình' },
                { step: 2, label: 'Bước 2: Gợi ý & Phương trình' },
                { step: 3, label: 'Bước 3: Chốt đáp án & Bản chất' },
              ].map((st) => (
                <button
                  key={st.step}
                  type="button"
                  data-testid={`reveal-step-${st.step}-btn`}
                  disabled={!canControlReveal}
                  onClick={() => handleSelectRevealStep(st.step)}
                  className={`px-2.5 py-1 rounded-xl font-extrabold transition ${
                    activeRevealStep === st.step
                      ? 'bg-amber-400 text-[#1B263B]'
                      : canControlReveal
                        ? 'bg-white/10 hover:bg-white/20 text-slate-200 cursor-pointer'
                        : 'bg-white/5 text-slate-400 cursor-default'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>

          {activeRevealStep === 1 && (
            <div data-testid="reveal-step-1-content" className="space-y-2">
              <div className="bg-white/10 rounded-xl p-3 text-slate-100 leading-relaxed font-semibold">
                <span className="text-amber-300 font-extrabold">Trọng tâm câu hỏi: </span>
                {revealContent.step1Prompt}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-sky-200">
                <span>🔒 Đang ẩn gợi ý & đáp án để gợi mở tư duy bằng Laser + Mô hình 3D trực quan.</span>
                {matched3DModel && (
                  <button
                    type="button"
                    onClick={handleOpen3DForQuestion}
                    className="px-2.5 py-1 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-black cursor-pointer"
                  >
                    🧊 Mở mô hình 3D ngay
                  </button>
                )}
              </div>
            </div>
          )}

          {activeRevealStep === 2 && (
            <div data-testid="reveal-step-2-content" className="space-y-2">
              {revealContent.step2Equation && (
                <div className="bg-indigo-950/80 border border-indigo-400/40 rounded-xl p-2.5 font-mono font-extrabold text-amber-300">
                  Phương trình / Hệ cân bằng: {revealContent.step2Equation}
                </div>
              )}
              <div className="bg-white/10 rounded-xl p-3 space-y-1.5">
                <div className="font-extrabold text-indigo-200">Hướng dẫn phân tích & Bảo toàn từng bước:</div>
                {revealContent.step2Hints.length > 0 ? (
                  <ol className="list-decimal list-inside space-y-1 text-slate-100 leading-relaxed">
                    {revealContent.step2Hints.map((h, idx) => (
                      <li key={idx}>{h}</li>
                    ))}
                  </ol>
                ) : (
                  <p className="text-slate-200">Xác định chất tham gia, điều kiện phản ứng và bảo toàn nguyên tố / electron.</p>
                )}
              </div>
            </div>
          )}

          {activeRevealStep === 3 && (
            <div data-testid="reveal-step-3-content" className="space-y-2">
              <div className="bg-emerald-500/20 border border-emerald-400 rounded-xl p-3">
                <div className="text-[11px] uppercase font-extrabold text-emerald-300">✅ Đáp án chuẩn xác</div>
                <div className="text-sm sm:text-base font-black text-white mt-0.5">
                  {revealContent.step3Answer}
                </div>
              </div>
              {revealContent.step3Core && (
                <div className="bg-white/10 rounded-xl p-3 text-slate-100 leading-relaxed">
                  <b className="text-amber-300">Giải thích bản chất: </b>
                  {revealContent.step3Core}
                </div>
              )}
              <div className="text-[10px] text-slate-300 font-semibold">
                📌 {revealContent.knttStandardNote}
              </div>
            </div>
          )}
        </div>
      )}

      {enabled && (
    <div className="bg-amber-50/90 border-2 border-amber-300 rounded-2xl p-3.5 shadow-xs space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-extrabold text-amber-900">
          <Presentation className="w-4 h-4 text-amber-700 shrink-0" />
          <span>CHẾ ĐỘ GIÁO VIÊN</span>
          <span className="hidden sm:inline-block bg-amber-200/70 text-amber-950 px-2 py-0.5 rounded-md font-bold">
            Lớp {currentItem.grade} · {getChapterLabel(currentItem.grade, currentItem.chapterId)}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={currentIndex}
            onChange={(e) => onSelectIndex(Number(e.target.value))}
            className="bg-white border border-amber-300 text-slate-800 text-xs font-bold rounded-xl px-2.5 py-1.5 outline-none cursor-pointer max-w-[240px]"
          >
            {items.map((it, i) => (
              <option key={it.id} value={i}>
                #{i + 1} [L{it.grade}] {it.title}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setOpenHint(v => !v)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer flex items-center gap-1 transition ${
              openHint ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-indigo-700 border-indigo-300 hover:bg-indigo-50'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5" /> Gợi ý từng bước
          </button>

          <button
            type="button"
            onClick={() => setOpenCore(v => !v)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer flex items-center gap-1 transition ${
              openCore ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-emerald-700 border-emerald-300 hover:bg-emerald-50'
            }`}
          >
            <Lightbulb className="w-3.5 h-3.5" /> Giải thích bản chất
          </button>

          <button
            type="button"
            data-testid="teacher-room-code-btn"
            onClick={() => setOpenRoomGen((v) => !v)}
            className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border cursor-pointer flex items-center gap-1 transition ${
              openRoomGen ? 'bg-[#1B263B] text-white border-[#1B263B]' : 'bg-white text-[#1B263B] border-slate-300 hover:bg-slate-100'
            }`}
          >
            <span>🔑 Tạo mã phòng 6 ký tự</span>
          </button>

          <button
            type="button"
            data-testid="teacher-export-csv-btn"
            onClick={handleExportCsv}
            className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border cursor-pointer flex items-center gap-1 transition ${
              csvFeedback ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-[#E84A27] border-orange-300 hover:bg-orange-50'
            }`}
          >
            <ClipboardList className="w-3.5 h-3.5" />
            <span>{csvFeedback ? 'Đã xuất CSV!' : '📊 Xuất bảng điểm CSV'}</span>
          </button>

          <button
            type="button"
            data-testid="teacher-leaderboard-btn"
            onClick={() => setOpenLeaderboard((v) => !v)}
            className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border cursor-pointer flex items-center gap-1 transition ${
              openLeaderboard ? 'bg-amber-600 text-white border-amber-600' : 'bg-white text-amber-800 border-amber-300 hover:bg-amber-100'
            }`}
          >
            <span>🏆 BXH lớp (Mã điểm)</span>
          </button>
        </div>
      </div>

      {openHint && (
        <div className="bg-white border border-indigo-200 rounded-xl p-3 text-xs sm:text-sm text-indigo-950 leading-relaxed">
          <div className="font-bold text-indigo-700 mb-1">Gợi ý từng bước:</div>
          {renderHintSteps(currentItem.stepByStepHint)}
        </div>
      )}
      {openCore && (
        <div className="bg-white border border-emerald-200 rounded-xl p-3 text-xs sm:text-sm text-emerald-950 leading-relaxed">
          <b className="text-emerald-700">Giải thích bản chất:</b> {currentItem.coreExplanation}
        </div>
      )}
      {openRoomGen && (
        <div
          data-testid="teacher-room-code-panel"
          className="bg-white border-2 border-[#1B263B]/20 rounded-xl p-3.5 space-y-3 text-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="font-black text-[#1B263B]">
              Mã phòng 6 ký tự (HS mở thẳng lớp / chương không cần đăng nhập)
            </div>
            <div className="flex items-center gap-1.5">
              <input
                type="text"
                value={studentNameInput}
                onChange={(e) => setStudentNameInput(e.target.value)}
                placeholder="Tên lớp / Mã HS khi xuất CSV..."
                className="px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-semibold outline-none focus:border-[#E84A27] w-48"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="font-bold text-slate-500">Khối lớp:</span>
            {['all', '8', '9', '10', '11', '12'].map((gId) => (
              <button
                key={gId}
                type="button"
                onClick={() => {
                  setRoomGrade(gId);
                  setRoomChapters([]);
                }}
                className={`px-2.5 py-1 rounded-lg font-extrabold border cursor-pointer transition ${
                  roomGrade === gId
                    ? 'bg-[#1B263B] text-white border-[#1B263B]'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {gId === 'all' ? 'Tất cả' : CURRICULUM_TREE[Number(gId)]?.label || `Lớp ${gId}`}
              </button>
            ))}

            <label className="ml-auto inline-flex items-center gap-1.5 font-bold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={roomOnlyThisGame}
                onChange={(e) => setRoomOnlyThisGame(e.target.checked)}
                className="accent-[#E84A27]"
              />
              <span>Mở thẳng game này ({currentItem.gameId})</span>
            </label>
          </div>

          {gradeChapters.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100">
              <span className="font-bold text-slate-500 mr-1">Lọc chương:</span>
              <button
                type="button"
                onClick={() => setRoomChapters([])}
                className={`px-2 py-1 rounded-lg font-bold border cursor-pointer ${
                  roomChapters.length === 0
                    ? 'bg-[#E84A27] text-white border-[#E84A27]'
                    : 'bg-slate-50 text-slate-600 border-slate-200'
                }`}
              >
                Tất cả chương
              </button>
              {gradeChapters.map((ch) => {
                const active = roomChapters.includes(ch.id);
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => toggleRoomChapter(ch.id)}
                    className={`px-2 py-1 rounded-lg font-bold border cursor-pointer ${
                      active
                        ? 'bg-[#E84A27] text-white border-[#E84A27]'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {ch.code}
                  </button>
                );
              })}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 bg-[#1B263B] text-white rounded-xl p-3">
            <div className="space-y-1">
              <div className="flex items-center gap-3">
                <span className="text-[11px] uppercase font-bold text-slate-300">Mã lớp:</span>
                <span
                  data-testid="generated-room-code"
                  className="font-mono text-xl font-black tracking-[0.22em] text-amber-300 select-all"
                >
                  {roomCode}
                </span>
              </div>
              <div
                data-testid="teacher-live-room-status"
                className="text-[11px] font-bold text-slate-200"
              >
                {teacherSession?.liveSyncBadge || `🟡 Đang chờ HS vào mã ${roomCode}...`}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                data-testid="copy-room-code-btn"
                onClick={() => handleCopyText(roomCode, 'code')}
                className="px-3 py-1.5 rounded-lg bg-[#E84A27] hover:bg-[#d13f1e] text-white font-extrabold flex items-center gap-1 cursor-pointer"
              >
                {copiedTarget === 'code' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedTarget === 'code' ? 'Đã copy mã!' : 'Copy mã phòng'}</span>
              </button>
              <button
                type="button"
                data-testid="copy-room-join-link-btn"
                onClick={() => handleCopyText(roomJoinUrl, 'link')}
                className="px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white font-extrabold flex items-center gap-1 cursor-pointer"
              >
                {copiedTarget === 'link' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedTarget === 'link' ? 'Đã copy link!' : 'Copy /join?code=...'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {openLeaderboard && (
        <div
          data-testid="teacher-leaderboard-panel"
          className="bg-white border-2 border-amber-300 rounded-xl p-3.5 space-y-3 text-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="font-black text-[#1B263B]">
              🏆 Bảng xếp hạng lớp nhanh (Dán mã điểm HS từ Zalo / Google Meet)
            </div>
            {classLeaderboard.count > 0 && (
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-950 font-extrabold">
                  {classLeaderboard.count} HS · TB lớp: {classLeaderboard.averageScore10} đ
                </span>
                <button
                  type="button"
                  data-testid="teacher-leaderboard-csv-btn"
                  onClick={() => {
                    downloadScoreCsv(classLeaderboard.entries, 'chemgames-bxh-ca-lop.csv');
                  }}
                  className="px-3 py-1 rounded-lg bg-[#E84A27] hover:bg-[#d13f1e] text-white font-extrabold cursor-pointer"
                >
                  📊 Xuất CSV cả lớp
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
            className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:border-[#E84A27] outline-none font-mono text-[11px] text-slate-800"
          />

          {classLeaderboard.top3.length > 0 && (
            <div className="space-y-2.5">
              {/* Podium Top 3 vinh danh */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2" data-testid="teacher-leaderboard-podium">
                {classLeaderboard.top3.map((entry, rankIdx) => {
                  const medals = ['🥇 Hạng 1', '🥈 Hạng 2', '🥉 Hạng 3'];
                  const cardCls =
                    rankIdx === 0
                      ? 'bg-amber-50 border-amber-400 text-amber-950'
                      : rankIdx === 1
                      ? 'bg-slate-50 border-slate-300 text-slate-800'
                      : 'bg-orange-50 border-orange-300 text-orange-950';
                  return (
                    <div key={`${entry.code}_${rankIdx}`} className={`rounded-xl border-2 p-2.5 space-y-0.5 ${cardCls}`}>
                      <div className="font-black text-[11px]">{medals[rankIdx]}</div>
                      <div className="font-black text-sm truncate">{entry.studentName}</div>
                      <div className="text-[11px] font-bold">
                        {entry.totalPoints} điểm · Hệ 10: <b>{entry.score10Text}</b> ({entry.correctCount}/{entry.totalCount})
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-[11px] border-collapse border border-slate-200 rounded-lg overflow-hidden">
                  <thead>
                    <tr className="bg-[#1B263B] text-white font-extrabold text-left">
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
                        <td className="px-2.5 py-1.5 font-black">{i + 1}</td>
                        <td className="px-2.5 py-1.5 font-bold text-[#1B263B]">{row.studentName}</td>
                        <td className="px-2.5 py-1.5">{row.gradeLabel}</td>
                        <td className="px-2.5 py-1.5 tabular-nums">{row.correctCount}/{row.totalCount}</td>
                        <td className="px-2.5 py-1.5 font-black text-[#E84A27] tabular-nums">{row.score10Text}</td>
                        <td className="px-2.5 py-1.5 font-extrabold tabular-nums">{row.totalPoints} (x{row.maxCombo})</td>
                        <td className="px-2.5 py-1.5">{row.completedAt}</td>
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
    <div className="bg-white border-2 border-dashed border-slate-300 rounded-2xl p-8 text-center space-y-3">
      <p className="text-sm font-bold text-slate-600">Không có bài tập nào của trò chơi này trong Lớp / Chương đang chọn.</p>
      <button onClick={onReset} className="bg-[#E84A27] text-white text-xs font-bold px-4 py-2 rounded-xl cursor-pointer">
        Hiển thị tất cả Lớp &amp; Chương
      </button>
    </div>
  );
}

export function GameHUD({ label, title, subtitle, selector, timer, score, streak = 0, hideTimer = false }) {
  const showTimer = !hideTimer && Boolean(timer);

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
      <div className={`${showTimer ? 'md:col-span-7' : 'md:col-span-10'} bg-[#1B263B] text-white rounded-2xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 shadow-sm`}>
        <div className="min-w-0">
          <div className="text-[11px] uppercase tracking-wider text-slate-300 font-semibold">{label}</div>
          <div className="flex items-baseline gap-2.5 mt-0.5 flex-wrap">
            <span className="text-2xl sm:text-3xl font-extrabold tracking-tight">{title}</span>
            {subtitle && <span className="text-xs sm:text-sm text-slate-300">{subtitle}</span>}
          </div>
        </div>
        {selector && <div className="flex items-center gap-2 shrink-0 flex-wrap">{selector}</div>}
      </div>

      {showTimer && (
        <div className="md:col-span-3 bg-white rounded-2xl px-4 py-3.5 border border-slate-200 flex items-center justify-between shadow-xs">
          <div>
            <div className="text-[11px] text-slate-500 font-semibold uppercase">Thời gian</div>
            <div className="text-2xl font-extrabold text-[#1B263B] tabular-nums">{timer.formatted}</div>
          </div>
          <div className="flex gap-1.5">
            <button onClick={() => timer.setRunning(r => !r)} className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer" title={timer.running ? 'Tạm dừng' : 'Tiếp tục'} aria-label={timer.running ? 'Tạm dừng đồng hồ' : 'Tiếp tục đồng hồ'}>
              {timer.running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </button>
            <button onClick={timer.reset} className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer" title="Đặt lại đồng hồ" aria-label="Đặt lại đồng hồ về ban đầu">
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      <div className="md:col-span-2 bg-white rounded-2xl px-4 py-3.5 border border-slate-200 flex items-center justify-between shadow-xs">
        <div>
          <div className="text-[11px] text-slate-500 font-semibold uppercase">Điểm</div>
          <div className="text-2xl font-extrabold text-[#E84A27] tabular-nums">{score}</div>
        </div>
        <div className="flex items-center gap-1 bg-orange-50 text-[#E84A27] border border-orange-200 px-2 py-1 rounded-xl text-xs font-extrabold" title="Chuỗi đúng liên tiếp">
          <Flame className="w-3.5 h-3.5" /> {streak}
        </div>
      </div>
    </div>
  );
}

export function QuickGuideCard({ steps }) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs mt-2">
      <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#1B263B] mb-2.5">
        <BookOpen className="w-4 h-4 text-[#E84A27]" /> Hướng dẫn sử dụng nhanh (HDSD)
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-slate-600">
        {steps.map((s, i) => (
          <div key={i} className="flex items-start gap-2 bg-slate-50 rounded-xl px-3 py-2 border border-slate-100">
            <span className="w-5 h-5 rounded-full bg-[#1B263B] text-white font-bold text-[11px] flex items-center justify-center shrink-0 mt-0.5">{i + 1}</span>
            <span className="leading-relaxed">{s}</span>
          </div>
        ))}
      </div>
    </div>
  );
}