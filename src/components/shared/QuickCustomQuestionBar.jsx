import React, { useState } from 'react';
import {
  Plus,
  Check,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Trash2,
  X,
  Sparkles,
  RotateCcw,
  Eye,
} from '../Icons';
import { playSound } from '../../utils/helpers';
import { formatUnicodeFormula } from '../../utils/chemEngine';
import { useIsStudentView } from '../../utils/worksheetContext';

const SUB_TO_ASCII = { '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4', '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9' };
const SUP_TO_ASCII = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁺': '+', '⁻': '-' };

/**
 * Chuẩn hóa chuỗi đáp án học sinh / giáo viên nhập:
 * - Không phân biệt hoa/thường, gộp khoảng trắng liên tiếp
 * - Đồng bộ ký tự Unicode (H₂SO₄, Fe³⁺, SO₄²⁻, ·) ↔ ASCII (H2SO4, Fe3+, SO4^2-, .)
 * - Đồng bộ dấu phẩy thập phân giữa các chữ số (24,79 ↔ 24.79)
 */
export function normalizeCustomAnswer(raw) {
  if (raw === null || raw === undefined) return '';
  return String(raw)
    .trim()
    .replace(/[₀-₉]/g, (c) => SUB_TO_ASCII[c] || c)
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻]/g, (c) => SUP_TO_ASCII[c] || c)
    .replace(/\^/g, '')
    .replace(/[−–]/g, '-')
    .replace(/[·•*]/g, '.')
    .replace(/→/g, '->')
    .replace(/(\d),(\d)/g, '$1.$2')
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

/**
 * Tách danh sách nhiều đáp án chấp nhận phân cách bằng dấu ';'.
 */
export function parseAcceptedAnswers(answerStr) {
  if (!answerStr) return [];
  return String(answerStr)
    .split(';')
    .map((s) => s.trim())
    .filter(Boolean);
}

/**
 * Chấm Đúng/Sai tự động cho câu hỏi tự do (hỗ trợ trắc nghiệm 2–4 phương án hoặc điền đáp án tự luận).
 */
export function evaluateCustomQuestionAnswer(question, userInputOrIndex) {
  if (!question) return { ok: false, feedback: 'Không tìm thấy câu hỏi.' };
  const accepted = Array.isArray(question.acceptedAnswers)
    ? question.acceptedAnswers
    : parseAcceptedAnswers(question.answerRaw);

  const opts = Array.isArray(question.options) ? question.options.filter(Boolean) : [];
  if (opts.length >= 2) {
    const pickedIdx = Number(userInputOrIndex);
    if (!Number.isInteger(pickedIdx) || pickedIdx < 0 || pickedIdx >= opts.length) {
      return { ok: false, feedback: 'Hãy chọn một phương án trả lời.' };
    }
    const pickedText = opts[pickedIdx];
    const normPicked = normalizeCustomAnswer(pickedText);
    const normAccepted = accepted.map(normalizeCustomAnswer);
    const byIndex = Number.isInteger(question.correctOptionIndex) && pickedIdx === question.correctOptionIndex;
    const byText = normAccepted.includes(normPicked);
    const ok = byText || byIndex;
    const expectedDisplayRaw = accepted[0] || opts[question.correctOptionIndex ?? 0] || '';
    const expectedDisplay = formatUnicodeFormula(expectedDisplayRaw) || expectedDisplayRaw;
    return {
      ok,
      expectedDisplay,
      feedback: ok
        ? `Chính xác! Đáp án: ${expectedDisplay}.`
        : `Chưa đúng! Đáp án chuẩn là: ${expectedDisplay}.`,
    };
  }

  const normUser = normalizeCustomAnswer(userInputOrIndex);
  if (!normUser) {
    return { ok: false, feedback: 'Vui lòng nhập đáp án trước khi kiểm tra.' };
  }
  const ok = accepted.some((ans) => normalizeCustomAnswer(ans) === normUser);
  const expectedDisplay = accepted.map((ans) => formatUnicodeFormula(ans) || ans).join(' / ');
  return {
    ok,
    expectedDisplay,
    feedback: ok
      ? `Chính xác! Đáp án chuẩn: ${expectedDisplay}.`
      : `Chưa đúng (bạn nhập: "${userInputOrIndex}"). Đáp án chuẩn: ${expectedDisplay}.`,
  };
}

/**
 * Component "➕ Tạo câu tự do nhanh" dùng chung cho 8 game còn lại khi giáo viên giảng bài 1-1:
 * - Tạo nhanh câu hỏi (Đề bài/Công thức, Đáp án đúng hỗ trợ ';', 4 phương án tùy chọn, Giải thích)
 * - Đưa lên bảng tương tác ngay trong giao diện game & chấm Đúng/Sai tự động theo phiên
 */
export default function QuickCustomQuestionBar({
  gameId = 'custom',
  gameTitle = 'Trò chơi Hóa học',
  teacherMode = false,
  isTeacher = false,
  onScore,
  soundEnabled = true,
}) {
  const isStudentView = useIsStudentView();
  const canCreate = !isStudentView && Boolean(teacherMode || isTeacher);
  const [composerOpen, setComposerOpen] = useState(false);
  const [boardOpen, setBoardOpen] = useState(false);

  const [promptDraft, setPromptDraft] = useState('');
  const [answerDraft, setAnswerDraft] = useState('');
  const [optDrafts, setOptDrafts] = useState(['', '', '', '']);
  const [explanationDraft, setExplanationDraft] = useState('');
  const [formError, setFormError] = useState('');

  const [questions, setQuestions] = useState([]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [pickedOpt, setPickedOpt] = useState(null);
  const [typedAnswer, setTypedAnswer] = useState('');
  const [evalState, setEvalState] = useState(null);
  const [showSampleAnswer, setShowSampleAnswer] = useState(false);
  const [scoredIds, setScoredIds] = useState(() => new Set());

  if (!canCreate && questions.length === 0) return null;

  const safeIdx = questions.length > 0 ? Math.min(activeIdx, questions.length - 1) : 0;
  const currentQ = questions[safeIdx] || null;

  const resetAttempt = () => {
    setPickedOpt(null);
    setTypedAnswer('');
    setEvalState(null);
    setShowSampleAnswer(false);
  };

  const handlePublish = (e) => {
    e?.preventDefault?.();
    const promptClean = promptDraft.trim();
    const accepted = parseAcceptedAnswers(answerDraft);
    const cleanedOpts = optDrafts.map((o) => o.trim()).filter(Boolean);

    if (!promptClean) {
      setFormError('Vui lòng nhập Đề bài hoặc Công thức.');
      return;
    }
    if (accepted.length === 0 && cleanedOpts.length < 2) {
      setFormError('Vui lòng nhập ít nhất 1 Đáp án đúng (hoặc nhập phương án trắc nghiệm A).');
      return;
    }

    const effectiveAccepted = accepted.length > 0 ? accepted : [cleanedOpts[0]];
    const normAcc = effectiveAccepted.map(normalizeCustomAnswer);
    const matchIdx = cleanedOpts.findIndex((o) => normAcc.includes(normalizeCustomAnswer(o)));

    const newQ = {
      id: `custom_${gameId}_${Date.now()}`,
      prompt: formatUnicodeFormula(promptClean) || promptClean,
      promptRaw: promptClean,
      acceptedAnswers: effectiveAccepted,
      answerRaw: answerDraft.trim(),
      options: cleanedOpts.length >= 2 ? cleanedOpts : [],
      correctOptionIndex: matchIdx >= 0 ? matchIdx : 0,
      explanation: formatUnicodeFormula(explanationDraft.trim()) || explanationDraft.trim(),
    };

    const nextList = [...questions, newQ];
    setQuestions(nextList);
    setActiveIdx(nextList.length - 1);
    setComposerOpen(false);
    setBoardOpen(true);
    setPromptDraft('');
    setAnswerDraft('');
    setOptDrafts(['', '', '', '']);
    setExplanationDraft('');
    setFormError('');
    resetAttempt();
    playSound('snap', soundEnabled);
  };

  const handleCheckText = () => {
    if (!currentQ) return;
    const res = evaluateCustomQuestionAnswer(currentQ, typedAnswer);
    setEvalState(res);
    if (res.ok) {
      playSound('correct', soundEnabled);
      if (!scoredIds.has(currentQ.id)) {
        setScoredIds((prev) => new Set(prev).add(currentQ.id));
        onScore?.(15, true, { id: currentQ.id, topic: `Câu tự do — ${gameTitle}`, title: currentQ.prompt });
      }
    } else {
      playSound('wrong', soundEnabled);
      onScore?.(0, false, {
        id: currentQ.id,
        topic: `Câu tự do — ${gameTitle}`,
        title: currentQ.prompt,
        misconception: currentQ.explanation || `Đáp án chuẩn: ${res.expectedDisplay}`,
      });
    }
  };

  const handlePickChoice = (optIdx) => {
    if (!currentQ || pickedOpt !== null) return;
    setPickedOpt(optIdx);
    const res = evaluateCustomQuestionAnswer(currentQ, optIdx);
    setEvalState(res);
    if (res.ok) {
      playSound('correct', soundEnabled);
      if (!scoredIds.has(currentQ.id)) {
        setScoredIds((prev) => new Set(prev).add(currentQ.id));
        onScore?.(15, true, { id: currentQ.id, topic: `Câu tự do — ${gameTitle}`, title: currentQ.prompt });
      }
    } else {
      playSound('wrong', soundEnabled);
      onScore?.(0, false, {
        id: currentQ.id,
        topic: `Câu tự do — ${gameTitle}`,
        title: currentQ.prompt,
        misconception: currentQ.explanation || `Đáp án chuẩn: ${res.expectedDisplay}`,
      });
    }
  };

  return (
    <div className="space-y-3" data-testid="quick-custom-container">
      {/* Thanh nút điều khiển Tạo câu tự do */}
      <div className="bg-amber-50/75 border border-amber-200 rounded-2xl p-2.5 sm:px-3.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {canCreate && (
            <button
              type="button"
              data-testid="quick-custom-open-btn"
              onClick={() => {
                setComposerOpen((o) => !o);
                setFormError('');
                playSound('click', soundEnabled);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border cursor-pointer flex items-center gap-1.5 transition ${
                composerOpen
                  ? 'bg-[#1B263B] text-white border-[#1B263B]'
                  : 'bg-white hover:bg-[#E84A27] hover:text-white hover:border-[#E84A27] text-[#1B263B] border-amber-300 shadow-2xs'
              }`}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{composerOpen ? 'Đóng khung tạo câu' : '➕ Tạo câu tự do'}</span>
            </button>
          )}

          {questions.length > 0 && (
            <button
              type="button"
              data-testid="quick-custom-toggle-board-btn"
              onClick={() => {
                setBoardOpen((b) => !b);
                playSound('click', soundEnabled);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border cursor-pointer flex items-center gap-1.5 transition ${
                boardOpen
                  ? 'bg-[#E84A27] text-white border-[#E84A27]'
                  : 'bg-amber-100 text-amber-950 border-amber-300 hover:bg-amber-200'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>
                {boardOpen
                  ? `Đang mở Bảng câu tự do (${questions.length})`
                  : `Mở Bảng câu tự do (${questions.length} câu)`}
              </span>
            </button>
          )}
        </div>

        <span className="text-[11px] font-bold text-amber-900/80">
          Tạo nhanh câu hỏi ngoài SGK
        </span>
      </div>

      {/* Form nhập câu tự do */}
      {canCreate && composerOpen && (
        <form
          onSubmit={handlePublish}
          data-testid="quick-custom-form"
          className="bg-white rounded-2xl p-4 sm:p-5 border-2 border-[#F59E0B] shadow-sm space-y-3"
        >
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-xs sm:text-sm font-black uppercase text-[#1B263B]">
              ➕ Tạo câu hỏi tự do nhanh ({gameTitle})
            </h4>
            <button
              type="button"
              onClick={() => setComposerOpen(false)}
              aria-label="Đóng biểu mẫu tạo câu"
              className="p-1 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <label className="space-y-1 block">
              <span className="text-xs font-extrabold text-[#1B263B]">Đề bài / Công thức *</span>
              <input
                type="text"
                data-testid="quick-custom-prompt-input"
                value={promptDraft}
                onChange={(e) => { setPromptDraft(e.target.value); setFormError(''); }}
                placeholder="VD: Gọi tên CH3COOC2H5 hoặc So sánh Fe2+ và Fe3+"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 focus:border-[#E84A27] text-sm font-bold text-[#1B263B] outline-none"
              />
            </label>

            <label className="space-y-1 block">
              <span className="text-xs font-extrabold text-[#1B263B]">
                Đáp án đúng * <span className="font-normal text-slate-500">(nhiều đáp án cách nhau bằng dấu ;)</span>
              </span>
              <input
                type="text"
                data-testid="quick-custom-answer-input"
                value={answerDraft}
                onChange={(e) => { setAnswerDraft(e.target.value); setFormError(''); }}
                placeholder="VD: ethyl ethanoate; ethyl acetate"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 focus:border-[#E84A27] text-sm font-bold text-[#1B263B] outline-none"
              />
            </label>
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-extrabold text-slate-600">
              Tùy chọn 4 phương án trắc nghiệm (để trống nếu muốn chấm tự luận gõ đáp án):
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
              {['A', 'B', 'C', 'D'].map((letter, oIdx) => (
                <input
                  key={letter}
                  type="text"
                  data-testid={`quick-custom-opt-${letter}`}
                  value={optDrafts[oIdx]}
                  onChange={(e) => {
                    const next = [...optDrafts];
                    next[oIdx] = e.target.value;
                    setOptDrafts(next);
                  }}
                  placeholder={`Phương án ${letter} (tùy chọn)`}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 focus:border-[#1B263B] text-xs font-semibold text-[#1B263B] outline-none"
                />
              ))}
            </div>
          </div>

          <label className="space-y-1 block">
            <span className="text-xs font-extrabold text-slate-600">Giải thích nhanh (hiện sau khi trả lời)</span>
            <input
              type="text"
              data-testid="quick-custom-explanation-input"
              value={explanationDraft}
              onChange={(e) => setExplanationDraft(e.target.value)}
              placeholder="VD: Gốc C2H5- đọc là ethyl, gốc CH3COO- đọc là ethanoate..."
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 focus:border-[#1B263B] text-xs font-semibold text-[#1B263B] outline-none"
            />
          </label>

          {formError && (
            <div className="text-xs font-bold text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
              {formError}
            </div>
          )}

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setComposerOpen(false)}
              className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              data-testid="quick-custom-publish-btn"
              className="px-5 py-2 rounded-xl bg-[#E84A27] hover:bg-[#d13f1e] text-white text-xs sm:text-sm font-extrabold cursor-pointer flex items-center gap-1.5 shadow-xs"
            >
              <Check className="w-4 h-4" /> Đưa lên bảng
            </button>
          </div>
        </form>
      )}

      {/* Bảng hiển thị câu hỏi tự do ngay trong giao diện game */}
      {boardOpen && currentQ && (
        <div
          data-testid="quick-custom-board"
          className="bg-white rounded-2xl p-5 border-2 border-[#E84A27] shadow-sm space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-1 rounded-lg bg-[#E84A27] text-white text-xs font-black">
                Câu tự do #{safeIdx + 1} / {questions.length}
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-[#F4F6F9] text-[#1B263B] text-xs font-bold">
                {gameTitle}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {questions.map((qItem, qIdx) => (
                <button
                  key={qItem.id}
                  type="button"
                  onClick={() => { setActiveIdx(qIdx); resetAttempt(); }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-extrabold border cursor-pointer ${
                    safeIdx === qIdx
                      ? 'bg-[#1B263B] text-white border-[#1B263B]'
                      : 'bg-slate-50 text-slate-600 border-slate-200'
                  }`}
                >
                  #{qIdx + 1}
                </button>
              ))}
              {canCreate && (
                <button
                  type="button"
                  onClick={() => {
                    const nextList = questions.filter((it) => it.id !== currentQ.id);
                    setQuestions(nextList);
                    setActiveIdx(0);
                    resetAttempt();
                    if (nextList.length === 0) setBoardOpen(false);
                  }}
                  aria-label="Xóa câu tự do này"
                  className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 cursor-pointer"
                  title="Xóa câu này khỏi phiên"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setBoardOpen(false)}
                className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
              >
                Về bài KNTT
              </button>
            </div>
          </div>

          <div className="bg-[#F4F6F9] border border-slate-200 rounded-2xl p-4 min-w-0 break-words">
            <h3 className="text-base sm:text-lg font-extrabold text-[#1B263B] leading-relaxed break-words">
              {currentQ.prompt}
            </h3>
          </div>

          {currentQ.options.length >= 2 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {currentQ.options.map((opt, oIdx) => {
                const isPicked = pickedOpt === oIdx;
                const isRightOpt =
                  oIdx === currentQ.correctOptionIndex ||
                  currentQ.acceptedAnswers.some((a) => normalizeCustomAnswer(a) === normalizeCustomAnswer(opt));
                let cls = 'bg-slate-50 hover:bg-white border-slate-200 hover:border-[#1B263B] text-[#1B263B]';
                if (pickedOpt !== null) {
                  cls = isRightOpt
                    ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                    : isPicked
                      ? 'bg-red-50 border-red-400 text-red-900'
                      : 'bg-slate-50 border-slate-200 text-slate-400';
                }
                return (
                  <button
                    key={oIdx}
                    type="button"
                    data-testid={`quick-custom-choice-${oIdx}`}
                    onClick={() => handlePickChoice(oIdx)}
                    className={`p-3.5 rounded-xl border-2 text-left font-bold text-sm flex items-center gap-2.5 cursor-pointer transition min-w-0 ${cls}`}
                  >
                    <span className="w-7 h-7 rounded-lg bg-[#1B263B] text-white text-xs font-black flex items-center justify-center shrink-0">
                      {['A', 'B', 'C', 'D'][oIdx] || oIdx + 1}
                    </span>
                    <span className="min-w-0 break-words">{formatUnicodeFormula(opt) || opt}</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                data-testid="quick-custom-student-input"
                value={typedAnswer}
                onChange={(e) => { setTypedAnswer(e.target.value); setEvalState(null); }}
                onKeyDown={(e) => { if (e.key === 'Enter') handleCheckText(); }}
                placeholder="Nhập câu trả lời của em (có thể gõ ASCII như H2SO4, Fe3+)..."
                className="flex-1 min-w-0 px-4 py-2.5 rounded-xl border-2 border-slate-300 focus:border-[#E84A27] outline-none font-bold text-sm text-[#1B263B]"
              />
              <button
                type="button"
                data-testid="quick-custom-check-btn"
                onClick={handleCheckText}
                className="px-5 py-2.5 rounded-xl bg-[#E84A27] text-white font-extrabold text-xs sm:text-sm cursor-pointer flex items-center justify-center gap-1.5 shrink-0"
              >
                <Check className="w-4 h-4" /> Kiểm tra
              </button>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                data-testid="quick-custom-reset-btn"
                onClick={() => { resetAttempt(); playSound('click', soundEnabled); }}
                className="px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Làm lại
              </button>
              {teacherMode && (
                <button
                  type="button"
                  data-testid="quick-custom-solve-btn"
                  onClick={() => { setShowSampleAnswer((s) => !s); playSound('snap', soundEnabled); }}
                  className="px-3.5 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-extrabold cursor-pointer flex items-center gap-1.5"
                >
                  <Eye className="w-3.5 h-3.5" /> {showSampleAnswer ? 'Ẩn đáp án mẫu' : 'Đáp án mẫu'}
                </button>
              )}
            </div>

            {questions.length > 1 && (
              <button
                type="button"
                onClick={() => { setActiveIdx((safeIdx + 1) % questions.length); resetAttempt(); }}
                className="px-4 py-2 rounded-xl bg-[#1B263B] text-white text-xs font-extrabold cursor-pointer flex items-center gap-1.5"
              >
                Câu tự do tiếp <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {teacherMode && showSampleAnswer && (
            <div
              data-testid="quick-custom-sample-answer"
              className="rounded-2xl p-3.5 bg-emerald-50/90 border border-emerald-200 text-xs sm:text-sm text-emerald-950 space-y-1 break-words"
            >
              <div className="font-extrabold">
                👁️ Đáp án mẫu: {currentQ.acceptedAnswers.map((a) => formatUnicodeFormula(a) || a).join(' / ')}
              </div>
              {currentQ.explanation && (
                <div className="text-xs text-emerald-900">
                  <b>Giải thích:</b> {currentQ.explanation}
                </div>
              )}
            </div>
          )}

          {evalState && (
            <div
              data-testid="quick-custom-feedback"
              className={`rounded-2xl p-3.5 border text-xs sm:text-sm space-y-1 break-words ${
                evalState.ok
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-red-50 border-red-200 text-red-900'
              }`}
            >
              <div className="font-extrabold flex items-center gap-1.5">
                {evalState.ok ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertTriangle className="w-4 h-4 shrink-0" />}
                <span>{evalState.feedback}</span>
              </div>
              {currentQ.explanation && (
                <div className="text-xs opacity-90 pt-0.5">
                  <b>Giải thích:</b> {currentQ.explanation}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
