import React, { useMemo, useState } from 'react';
import ModalShell from './shared/ModalShell';
import { Check, Copy, Flame, Trophy, AlertTriangle, RotateCcw } from './Icons';
import {
  encodeProgressBackup,
  decodeProgressBackup,
} from '../utils/studentProgress';
import { FEATURES } from '../config/features';

export default function ProgressBackupModal({
  open,
  onClose,
  progress,
  badges = [],
  onRestoreProgress,
}) {
  const [restoreInput, setRestoreInput] = useState('');
  const [copied, setCopied] = useState(false);
  const [status, setStatus] = useState(null);

  const backupCode = useMemo(() => encodeProgressBackup(progress), [progress]);
  const wrongCount = Object.keys(progress?.wrongItems || {}).length;

  const handleCopyCode = async () => {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(backupCode);
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      /* ignore */
    }
  };

  const handleRestore = (e) => {
    e.preventDefault();
    const res = decodeProgressBackup(restoreInput);
    if (!res.ok) {
      setStatus({ ok: false, msg: res.error });
      return;
    }
    onRestoreProgress?.(res.progress);
    setStatus({
      ok: true,
      msg: `Đã khôi phục thành công. Chuỗi học: ${res.progress.streak} ngày · ${res.progress.solvedIds.length} câu đã vượt qua.`,
    });
    setRestoreInput('');
  };

  return (
    <ModalShell
      open={open}
      onClose={onClose}
      title="Sao lưu & Khôi phục tiến độ (Mã ẩn danh)"
      subtitle="Giữ nguyên chuỗi ngày học (Streak), câu hay sai và huy hiệu chương khi đổi thiết bị – không cần đăng nhập"
      maxWidthClass="max-w-2xl"
      testId="progress-backup-modal"
    >
      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 sm:p-5 space-y-4 bg-[#F4F6F9] text-xs sm:text-sm">
        {/* Tóm tắt thành tích hiện tại */}
        <div className={`grid ${FEATURES.scoring ? 'grid-cols-3' : 'grid-cols-1'} gap-2.5`}>
          {FEATURES.scoring && (
            <>
              <div className="bg-white rounded-2xl p-3 border border-slate-200">
                <div className="text-[11px] font-bold uppercase text-slate-400">Chuỗi ngày học</div>
                <div className="text-lg font-black text-[#E84A27] flex items-center gap-1 mt-0.5">
                  <Flame className="w-4 h-4" />
                  <span>{progress?.streak || 0} ngày</span>
                </div>
              </div>
              <div className="bg-white rounded-2xl p-3 border border-slate-200">
                <div className="text-[11px] font-bold uppercase text-slate-400">Huy hiệu chương</div>
                <div className="text-lg font-black text-[#1B263B] flex items-center gap-1 mt-0.5">
                  <Trophy className="w-4 h-4 text-amber-500" />
                  <span>{badges.length} chương</span>
                </div>
              </div>
            </>
          )}
          <div className="bg-white rounded-2xl p-3 border border-slate-200">
            <div className="text-[11px] font-bold uppercase text-slate-400">Câu cần ôn lại</div>
            <div className="text-lg font-black text-indigo-700 mt-0.5">{wrongCount} câu</div>
          </div>
        </div>

        {/* Huy hiệu chương đã đạt */}
        {FEATURES.scoring && badges.length > 0 && (
          <div className="bg-white rounded-2xl p-3.5 border border-slate-200 space-y-2">
            <div className="text-xs font-extrabold uppercase text-[#1B263B]">Huy hiệu chương đã mở khóa</div>
            <div className="flex flex-wrap gap-1.5">
              {badges.map((b) => (
                <span
                  key={b.key}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold border ${
                    b.mastered
                      ? 'bg-amber-100 text-amber-950 border-amber-300'
                      : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  }`}
                >
                  L{b.grade} · {b.label} ({b.solved}/{b.total})
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Mã sao lưu của thiết bị hiện tại */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-2.5">
          <div className="font-extrabold text-[#1B263B]">1. Copy mã sao lưu của bạn (chuyển sang máy khác)</div>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              readOnly
              data-testid="backup-code-output"
              value={backupCode}
              className="flex-1 px-3 py-2 rounded-xl bg-slate-100 border border-slate-200 font-mono text-xs text-slate-800 select-all"
            />
            <button
              type="button"
              data-testid="copy-backup-code-btn"
              onClick={handleCopyCode}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold cursor-pointer flex items-center justify-center gap-1.5 shrink-0 ${
                copied ? 'bg-emerald-600 text-white' : 'bg-[#1B263B] text-white hover:bg-[#E84A27]'
              }`}
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Đã copy mã.' : 'Copy mã sao lưu'}</span>
            </button>
          </div>
        </div>

        {/* Nhập mã để khôi phục */}
        <form onSubmit={handleRestore} className="bg-white rounded-2xl p-4 border border-slate-200 space-y-2.5">
          <div className="font-extrabold text-[#1B263B]">2. Dán mã khôi phục từ thiết bị cũ</div>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              data-testid="restore-code-input"
              value={restoreInput}
              onChange={(e) => { setRestoreInput(e.target.value); setStatus(null); }}
              placeholder="Dán mã CGV5-... vào đây..."
              className="flex-1 px-3 py-2 rounded-xl border-2 border-slate-200 focus:border-[#E84A27] outline-none font-mono text-xs text-[#1B263B]"
            />
            <button
              type="submit"
              data-testid="restore-code-submit"
              className="px-4 py-2 rounded-xl bg-[#E84A27] hover:bg-[#d13f1e] text-white text-xs font-extrabold cursor-pointer flex items-center justify-center gap-1.5 shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Khôi phục
            </button>
          </div>

          {status && (
            <div
              data-testid="restore-status-msg"
              className={`rounded-xl p-2.5 text-xs font-bold flex items-center gap-2 border ${
                status.ok
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-red-50 border-red-200 text-red-700'
              }`}
            >
              {status.ok ? <Check className="w-4 h-4 shrink-0" /> : <AlertTriangle className="w-4 h-4 shrink-0" />}
              <span>{status.msg}</span>
            </div>
          )}
        </form>
      </div>
    </ModalShell>
  );
}
