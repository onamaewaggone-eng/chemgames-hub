// ==================== XUẤT BẢNG ĐIỂM CSV CHUẨN UTF-8 BOM CHO EXCEL TIẾNG VIỆT ====================

export const SCORE_CSV_HEADERS = [
  'Họ tên/Mã HS',
  'Khối lớp',
  'Trò chơi/Chuyên đề',
  'Số câu đúng/Tổng số câu',
  'Điểm hệ 10',
  'Thời gian hoàn thành',
];

export function escapeCsvCell(value) {
  const str = value === null || value === undefined ? '' : String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function formatScoreOnTenScale(correctCount = 0, totalCount = 0) {
  const c = Number(correctCount) || 0;
  const t = Number(totalCount) || 0;
  if (t <= 0) return '0.0';
  const clamped = Math.max(0, Math.min(t, c));
  return ((clamped / t) * 10).toFixed(1);
}

export function formatCompletionDuration(elapsedSeconds = null, fallbackTimestamp = null) {
  if (Number.isFinite(elapsedSeconds) && elapsedSeconds >= 0) {
    const mins = Math.floor(elapsedSeconds / 60);
    const secs = Math.floor(elapsedSeconds % 60);
    if (mins > 0) return `${mins} phút ${secs} giây`;
    return `${secs} giây`;
  }
  if (fallbackTimestamp) {
    try {
      return new Date(fallbackTimestamp).toLocaleString('vi-VN');
    } catch {
      /* ignore */
    }
  }
  return new Date().toLocaleString('vi-VN');
}

/**
 * Tạo nội dung file CSV có UTF-8 BOM (\uFEFF) để mở trực tiếp bằng Excel tiếng Việt không bị lỗi font.
 */
export function buildScoreCsvContent(rows = []) {
  const safeRows = Array.isArray(rows) ? rows : [];
  const lines = [
    SCORE_CSV_HEADERS.map(escapeCsvCell).join(','),
    ...safeRows.map((row) => {
      const correct = Number(row.correctCount ?? 0);
      const total = Number(row.totalCount ?? 0);
      const score10 =
        row.score10 !== undefined && row.score10 !== null && String(row.score10).trim() !== ''
          ? String(row.score10)
          : formatScoreOnTenScale(correct, total);
      const completedAt =
        row.completedAt ||
        formatCompletionDuration(row.elapsedSeconds ?? null, row.timestamp ?? null);

      const cells = [
        row.studentName || 'Học sinh / Tự do',
        row.gradeLabel || 'Tất cả lớp',
        row.topicOrGame || 'ChemGames Hub',
        `${correct}/${total}`,
        score10,
        completedAt,
      ];
      return cells.map(escapeCsvCell).join(',');
    }),
  ];
  return `\uFEFF${lines.join('\r\n')}`;
}

export function downloadScoreCsv(rows = [], filename = 'chemgames-bang-diem.csv') {
  const csvContent = buildScoreCsvContent(rows);
  if (typeof document === 'undefined' || typeof Blob === 'undefined' || typeof URL === 'undefined') {
    return csvContent;
  }
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  return csvContent;
}
