import React, { useMemo, useState } from 'react';
import ModalShell from './shared/ModalShell';
import { AlertTriangle, Check, CheckCircle2, ClipboardList, Copy, Trash2 } from './Icons';
import { downloadScoreCsv, formatCompletionDuration } from '../utils/csvExport';

/**
 * Ghi nhận một câu trả lời sai vào danh sách sessionMistakes (chống trùng lặp theo itemId nhưng tăng biến đếm count).
 */
export function recordSessionMistake(prevList, payload = {}) {
  const safePrev = Array.isArray(prevList) ? prevList : [];
  const itemId = String(payload.itemId || `${payload.gameId || 'game'}::${payload.questionLabel || payload.topicName || 'item'}`);
  const now = payload.timestamp || Date.now();
  const idx = safePrev.findIndex((entry) => entry.itemId === itemId);

  if (idx >= 0) {
    const existing = safePrev[idx];
    const updated = {
      ...existing,
      count: (existing.count || 1) + 1,
      timestamp: now,
      misconception: payload.misconception || existing.misconception || '',
      topicName: payload.topicName || existing.topicName || 'Chuyên đề chung',
      questionLabel: payload.questionLabel || existing.questionLabel || itemId,
    };
    return [...safePrev.slice(0, idx), updated, ...safePrev.slice(idx + 1)];
  }

  return [
    ...safePrev,
    {
      itemId,
      gameId: payload.gameId || 'unknown',
      gameTitle: payload.gameTitle || 'Trò chơi ChemGames',
      grade: payload.grade ?? null,
      topicName: payload.topicName || 'Chuyên đề chung',
      questionLabel: payload.questionLabel || itemId,
      misconception: payload.misconception || '',
      timestamp: now,
      count: 1,
    },
  ];
}

/**
 * Gom nhóm danh sách lỗi sai theo chủ đề (kèm tổng số lượt sai từng nhóm).
 */
export function groupMistakesByTopic(mistakes = []) {
  const map = new Map();
  (mistakes || []).forEach((m) => {
    const topicName = m.topicName || m.gameTitle || 'Chuyên đề chung';
    const key = `${m.grade || 'all'}::${m.gameId || ''}::${topicName}`;
    if (!map.has(key)) {
      map.set(key, {
        key,
        topicName,
        gameTitle: m.gameTitle || 'Trò chơi Hóa học',
        grade: m.grade ?? null,
        totalWrongCount: 0,
        items: [],
      });
    }
    const grp = map.get(key);
    grp.totalWrongCount += m.count || 1;
    grp.items.push(m);
  });
  return Array.from(map.values()).sort((a, b) => b.totalWrongCount - a.totalWrongCount);
}

/**
 * Tạo nhận xét tóm tắt chuẩn Zalo cho giáo viên gửi phụ huynh / nhóm lớp cuối buổi học.
 */
export function formatRecapZaloComment(mistakes = []) {
  if (!Array.isArray(mistakes) || mistakes.length === 0) {
    return '[ChemGames Hub v5.0] Chốt lỗi cuối buổi: Chưa ghi nhận lỗi sai trong phiên – cả lớp hoàn thành rất tốt.';
  }
  const totalAttempts = mistakes.reduce((s, m) => s + (m.count || 1), 0);
  const groups = groupMistakesByTopic(mistakes);
  const lines = [
    `[ChemGames Hub v5.0] CHỐT LỖI CUỐI BUỔI (${mistakes.length} câu cần lưu ý · ${totalAttempts} lượt sai):`,
  ];

  groups.forEach((grp, idx) => {
    const gradePrefix = grp.grade ? `[Lớp ${grp.grade}] ` : '';
    const labels = grp.items
      .slice(0, 4)
      .map((it) => `${it.questionLabel}${it.count > 1 ? ` (sai ${it.count} lần)` : ''}`)
      .join('; ');
    const more = grp.items.length > 4 ? ` (+${grp.items.length - 4} câu)` : '';
    lines.push(`${idx + 1}. ${gradePrefix}${grp.topicName}: ${labels}${more}.`);
    const sampleTip = grp.items.find((it) => it.misconception)?.misconception;
    if (sampleTip) {
      lines.push(`   ↳ Nhắc nhở: ${sampleTip}`);
    }
  });

  lines.push('→ Các em mở lại mục tương ứng trong ChemGames Hub để ôn chắc trước buổi học tới.');
  return lines.join('\n');
}

export default function SessionRecapModal({
  open,
  onClose,
  mistakes = [],
  sessionStats = null,
  gradeLabel = '',
  gameTitle = '',
  sessionStartMs = null,
  onClearMistakes,
  onCopyComment,
}) {
  const [copied, setCopied] = useState(false);

  const groups = useMemo(() => groupMistakesByTopic(mistakes), [mistakes]);
  const totalWrongAttempts = useMemo(
    () => mistakes.reduce((sum, item) => sum + (item.count || 1), 0),
    [mistakes],
  );
  const summaryText = useMemo(() => formatRecapZaloComment(mistakes), [mistakes]);

  const handleCopy = async () => {
    if (onCopyComment) {
      await onCopyComment(summaryText);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2600);
  };

  return (
    <ModalShell
      open={open}
      onClose={onClose}
      title="Chốt lỗi cuối buổi (Giáo viên)"
      subtitle={`Ghi nhận ${mistakes.length} câu làm sai (${totalWrongAttempts} lượt nhầm) theo phiên học hiện tại`}
      maxWidthClass="max-w-3xl"
      testId="session-recap-modal"
    >
      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 sm:p-5 space-y-4 bg-[#F4F6F9]">
        {sessionStats && (sessionStats.doneCount > 0 || Number.isFinite(sessionStats.firstTryCorrectCount)) && (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5" data-testid="recap-accuracy-breakdown">
            <div className="bg-white rounded-2xl p-3 border border-slate-200">
              <div className="text-[11px] font-bold uppercase text-slate-400">Đúng ngay lần đầu</div>
              <div className="text-xl font-black text-emerald-700 tabular-nums">
                {sessionStats.firstTryCorrectCount ?? 0}
              </div>
            </div>
            <div className="bg-white rounded-2xl p-3 border border-slate-200">
              <div className="text-[11px] font-bold uppercase text-slate-400">Đúng sau khi sửa</div>
              <div className="text-xl font-black text-amber-700 tabular-nums">
                {sessionStats.correctedCount ?? 0}
              </div>
            </div>
            <div className="bg-white rounded-2xl p-3 border border-slate-200 col-span-2 sm:col-span-1">
              <div className="text-[11px] font-bold uppercase text-slate-400">Tổng đã làm</div>
              <div className="text-xl font-black text-[#1B263B] tabular-nums">
                {sessionStats.correctCount ?? 0}/{sessionStats.doneCount ?? 0}
              </div>
            </div>
          </div>
        )}
        {mistakes.length === 0 ? (
          <div className="bg-white border-2 border-dashed border-emerald-200 rounded-2xl p-8 text-center space-y-2">
            <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
            <div className="font-extrabold text-sm sm:text-base text-[#1B263B]">
              Chưa có lỗi sai nào được ghi nhận trong phiên này
            </div>
            <p className="text-xs text-slate-500">
              Mỗi khi học sinh trả lời sai hoặc kiểm tra chưa đạt trong bất kỳ trò chơi nào, hệ thống tự động thống kê tại đây để thầy chốt lại cuối giờ.
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              <div className="bg-white rounded-2xl p-3 border border-slate-200">
                <div className="text-[11px] font-bold uppercase text-slate-400">Số câu sai</div>
                <div className="text-xl font-black text-[#E84A27] tabular-nums">{mistakes.length}</div>
              </div>
              <div className="bg-white rounded-2xl p-3 border border-slate-200">
                <div className="text-[11px] font-bold uppercase text-slate-400">Tổng lượt nhầm</div>
                <div className="text-xl font-black text-[#1B263B] tabular-nums">{totalWrongAttempts}</div>
              </div>
              <div className="bg-white rounded-2xl p-3 border border-slate-200 col-span-2 sm:col-span-1">
                <div className="text-[11px] font-bold uppercase text-slate-400">Mảng kiến thức</div>
                <div className="text-xl font-black text-amber-600 tabular-nums">{groups.length}</div>
              </div>
            </div>

            <div className="space-y-3">
              {groups.map((grp) => (
                <div
                  key={grp.key}
                  className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
                    <div className="flex flex-wrap items-center gap-2 min-w-0">
                      {grp.grade && (
                        <span className="px-2 py-0.5 rounded-md bg-[#1B263B] text-white text-[11px] font-extrabold">
                          Lớp {grp.grade}
                        </span>
                      )}
                      <span className="font-extrabold text-sm text-[#1B263B] truncate">
                        {grp.topicName}
                      </span>
                      <span className="text-xs text-slate-400 font-semibold">({grp.gameTitle})</span>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-200 text-[11px] font-extrabold">
                      {grp.totalWrongCount} lượt sai
                    </span>
                  </div>

                  <div className="space-y-2">
                    {grp.items.map((item) => (
                      <div
                        key={item.itemId}
                        className="rounded-xl bg-slate-50 border border-slate-200/80 p-3 space-y-1.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs sm:text-sm font-bold text-[#1B263B]">
                            • {item.questionLabel}
                          </span>
                          <span className="text-[11px] font-extrabold text-[#E84A27] bg-orange-50 border border-orange-200 px-2 py-0.5 rounded-lg">
                            Sai {item.count} lần
                          </span>
                        </div>
                        {item.misconception && (
                          <div className="flex items-start gap-1.5 bg-amber-50 border border-amber-200 text-amber-950 rounded-lg px-2.5 py-1.5 text-xs font-semibold">
                            <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                            <span>{item.misconception}</span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      <div className="px-4 sm:px-5 py-3.5 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 shrink-0">
        <button
          type="button"
          onClick={() => onClearMistakes?.()}
          disabled={mistakes.length === 0}
          className="px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-red-50 hover:text-red-700 hover:border-red-200 disabled:opacity-45 text-xs font-bold text-slate-600 cursor-pointer flex items-center gap-1.5 transition"
        >
          <Trash2 className="w-3.5 h-3.5" /> Xóa lịch sử phiên
        </button>

        <div className="flex items-center flex-wrap gap-2 ml-auto">
          <button
            type="button"
            data-testid="recap-export-csv-btn"
            onClick={() => {
              const done = sessionStats?.doneCount ?? mistakes.length;
              const correct = sessionStats?.correctCount ?? 0;
              const elapsedSec = sessionStartMs ? Math.max(0, Math.floor((Date.now() - sessionStartMs) / 1000)) : null;
              downloadScoreCsv([{
                studentName: 'Học sinh / Cả lớp',
                gradeLabel: gradeLabel || 'Tất cả lớp',
                topicOrGame: gameTitle || 'ChemGames Hub',
                correctCount: correct,
                totalCount: done,
                completedAt: formatCompletionDuration(elapsedSec, Date.now()),
              }]);
            }}
            className="px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-extrabold cursor-pointer flex items-center gap-1.5 transition"
          >
            <ClipboardList className="w-3.5 h-3.5" /> Xuất CSV
          </button>
          <button
            type="button"
            data-testid="copy-recap-zalo-btn"
            onClick={handleCopy}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold cursor-pointer flex items-center gap-1.5 transition shadow-xs ${
              copied
                ? 'bg-emerald-600 text-white'
                : 'bg-[#E84A27] hover:bg-[#d13f1e] text-white'
            }`}
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Đã copy nhận xét.' : 'Copy nhận xét gửi Zalo'}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-[#1B263B] text-white text-xs font-bold cursor-pointer flex items-center gap-1.5"
          >
            <ClipboardList className="w-3.5 h-3.5" /> Đóng
          </button>
        </div>
      </div>
    </ModalShell>
  );
}
