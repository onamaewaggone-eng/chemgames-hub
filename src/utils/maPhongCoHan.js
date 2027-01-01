// Mã phòng 8 ký tự, hạn dùng nằm ngay trong mã. Link gửi học sinh là /join, không chứa mã.
// 40 bit = phạm vi (16) | mốc hết hạn theo nửa giờ (14) | lượt (3) | cần mật khẩu (1) | 6 bit 0 để kiểm tra,
// rồi xáo bằng Feistel. scope là 16 bit thấp của mã 6 ký tự cũ: khối (3) | trò (5) | chương (8).
// Lượt khác nhau thì mã khác nhau, để tạo lại mã mới cho cùng bài khi mã cũ bị lộ.
export const ROOM_HOURS = [12, 24];
const ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
const SLOT_MS = 30 * 60 * 1000;
const CYCLE = 1 << 14;
const HALF = 0xfffff;
const KEYS = [0x5bd1e995, 0x2c1b3c6d, 0x297a2d39, 0x1b873593, 0x38495ab5, 0x6a09e667];

function mix(half, key) {
  let h = Math.imul(half ^ key, 0x45d9f3b);
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
  return (h ^ (h >>> 13)) & HALF;
}

export const normalizeRoomCode = (value = "") =>
  String(value ?? "").trim().toUpperCase().replace(/[\s-]+/g, "");

export const formatRoomCode = (code) => `${code.slice(0, 4)}-${code.slice(4)}`;

export function createTimedCode({ scope, hours, needPin = false, turn = 0, now = Date.now() }) {
  if (!ROOM_HOURS.includes(hours)) throw new Error("Hạn dùng chỉ nhận 12 hoặc 24 giờ.");
  if (!Number.isInteger(scope) || scope < 0 || scope >= 1 << 16) throw new Error("Phạm vi không hợp lệ.");
  const slot = Math.ceil((now + hours * 3600000) / SLOT_MS);
  const extra = (((turn % 8) + 8) % 8) * 2 + (needPin ? 1 : 0);
  const payload = ((scope * CYCLE + (slot % CYCLE)) * 16 + extra) * 64;
  let left = Math.floor(payload / (HALF + 1));
  let right = payload % (HALF + 1);
  for (const key of KEYS) [left, right] = [right, left ^ mix(right, key)];
  let rest = left * (HALF + 1) + right;
  let code = "";
  for (let i = 0; i < 8; i += 1) {
    code = ALPHABET[rest % 32] + code;
    rest = Math.floor(rest / 32);
  }
  return { code, expiresAt: slot * SLOT_MS };
}

export function readTimedCode(value, now = Date.now()) {
  const code = normalizeRoomCode(value);
  const wrong = { ok: false, expired: false, error: "Mã phòng chưa đúng. Em kiểm tra lại từng ký tự nhé." };
  if (code.length !== 8) return { ...wrong, error: "Mã phòng gồm 8 ký tự." };
  let rest = 0;
  for (const ch of code) {
    const index = ALPHABET.indexOf(ch);
    if (index < 0) return wrong;
    rest = rest * 32 + index;
  }
  let left = Math.floor(rest / (HALF + 1));
  let right = rest % (HALF + 1);
  for (const key of [...KEYS].reverse()) [left, right] = [right ^ mix(left, key), left];
  const payload = left * (HALF + 1) + right;
  if (payload % 64 !== 0) return wrong;
  const needPin = Math.floor(payload / 64) % 2 === 1;
  const body = Math.floor(payload / 1024);
  const scope = Math.floor(body / CYCLE);
  const maxSlot = Math.ceil((now + 24 * 3600000) / SLOT_MS);
  // Mốc gần nhất không vượt quá 24 giờ tính từ bây giờ.
  const slot = maxSlot - ((((maxSlot - (body % CYCLE)) % CYCLE) + CYCLE) % CYCLE);
  const expiresAt = slot * SLOT_MS;
  if (expiresAt <= now) {
    return { ok: false, expired: true, expiresAt, error: "Mã phòng đã hết hạn. Em xin thầy mã mới nhé." };
  }
  return { ok: true, code, scope, needPin, expiresAt };
}
