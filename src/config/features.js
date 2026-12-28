/**
 * Cờ cấu hình tính năng toàn hệ thống ChemGames Hub.
 * - Đổi `FEATURES.scoring = true` để bật lại điểm số, chuỗi, XP, huy hiệu, Nhiệm vụ hôm nay, BXH lớp, xuất CSV.
 * - Đổi `FEATURES.speedrun = true` để bật lại thanh "Luyện tập thường / Tốc độ 60s / Tốc độ 90s".
 * - Đổi `FEATURES.legacyGameTimers = true` để bật lại đồng hồ đếm ngược chạy sẵn trong từng trò.
 */
export const FEATURES = {
  scoring: false,
  speedrun: false,
  legacyGameTimers: false,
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
