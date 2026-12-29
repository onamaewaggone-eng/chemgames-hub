const MOTION_STORAGE_KEY = 'chemgames_motion';
export const MOTION_CHANGE_EVENT = 'chemgames:motion-change';

/**
 * Đọc tùy chọn chuyển động của người dùng trong web.
 * Trả về false chỉ khi localStorage "chemgames_motion" bằng "0", mặc định true.
 */
export function docChuyenDong() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage.getItem(MOTION_STORAGE_KEY) !== '0';
    }
  } catch {
    // Bỏ qua lỗi bộ nhớ trình duyệt
  }
  return true;
}

/**
 * Lưu tùy chọn chuyển động và bật/tắt class "giam-chuyen-dong" trên <html>.
 */
export function datChuyenDong(bat) {
  const enabled = Boolean(bat);
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(MOTION_STORAGE_KEY, enabled ? '1' : '0');
    }
  } catch {
    // Bỏ qua lỗi bộ nhớ trình duyệt
  }
  if (typeof document !== 'undefined' && document.documentElement) {
    document.documentElement.classList.toggle('giam-chuyen-dong', !enabled);
  }
  if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
    try {
      window.dispatchEvent(new CustomEvent(MOTION_CHANGE_EVENT, { detail: { enabled } }));
    } catch {
      // Bỏ qua môi trường không hỗ trợ CustomEvent
    }
  }
  return enabled;
}

/**
 * Kiểm tra web đang bật chế độ giảm chuyển động hay không.
 */
export function giamChuyenDong() {
  return (
    typeof document !== 'undefined' &&
    Boolean(document.documentElement) &&
    document.documentElement.classList.contains('giam-chuyen-dong')
  );
}
