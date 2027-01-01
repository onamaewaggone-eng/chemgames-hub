// Lấy giờ từ máy chủ của chính trang web, để chỉnh lùi đồng hồ máy không kéo dài được hạn.
// Không lấy được (mất mạng) thì dùng giờ của máy.
let offset = 0;

export const roomNow = () => Date.now() + offset;

export async function syncRoomClock(timeoutMs = 3000) {
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), timeoutMs);
  try {
    const res = await fetch(`/?gio=${Date.now()}`, { method: "HEAD", cache: "no-store", signal: stop.signal });
    const server = Date.parse(res.headers.get("date") || "");
    if (Number.isFinite(server)) {
      const diff = server - Date.now();
      offset = Math.abs(diff) < 60000 ? 0 : diff;
    }
  } catch {
    // giữ độ lệch đã biết
  } finally {
    clearTimeout(timer);
  }
  return roomNow();
}
