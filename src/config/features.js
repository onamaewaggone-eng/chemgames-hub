/**
 * Cờ cấu hình tính năng toàn hệ thống ChemGames Hub.
 * Đổi `FEATURES.scoring = true` để bật lại toàn bộ tính năng điểm số, chuỗi, XP, huy hiệu,
 * Nhiệm vụ hôm nay, BXH lớp và xuất CSV mà không mất dữ liệu đã lưu trong localStorage.
 */
export const FEATURES = {
  scoring: false,
};

/**
 * Trả về chuỗi " (+15 điểm)" khi FEATURES.scoring = true, ngược lại trả về chuỗi rỗng.
 */
export function formatPointsSuffix(pts) {
  if (!FEATURES.scoring || !pts) return '';
  return ` (+${pts} điểm)`;
}

/**
 * Trả về chuỗi ghi chú đã ghi nhận điểm khi FEATURES.scoring = true, ngược lại chuỗi rỗng.
 */
export function formatAlreadyScoredNote() {
  if (!FEATURES.scoring) return '';
  return ' (Đã ghi nhận điểm bài này)';
}
