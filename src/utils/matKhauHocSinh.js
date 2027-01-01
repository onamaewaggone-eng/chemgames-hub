// Mật khẩu 4 số cho từng học sinh, tính từ mã phòng + tên nên không cần lưu ở máy chủ.
// Gõ có dấu hay không dấu, hoa hay thường đều nhận. Đổi mã phòng thì mật khẩu cũ hết tác dụng.
import { normalizeRoomCode } from "./maPhongCoHan.js";

export const cleanName = (value = "") =>
  String(value ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[đĐ]/g, "d")
    .toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

export function studentPin({ room, name }) {
  const text = `${normalizeRoomCode(room)}|${cleanName(name)}`;
  let h = 0x9747b28c;
  for (let i = 0; i < text.length; i += 1) {
    h = Math.imul(h ^ text.charCodeAt(i), 0x5bd1e995);
    h ^= h >>> 15;
  }
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return String(((h ^ (h >>> 16)) >>> 0) % 10000).padStart(4, "0");
}

export function checkStudentPin({ room, name, pin }) {
  if (!cleanName(name)) return false;
  return String(pin ?? "").trim() === studentPin({ room, name });
}

// Mỗi dòng một học sinh. Trùng tên thì báo để thầy thêm chữ phân biệt (An A, An B).
export function buildStudentList({ room, text }) {
  const seen = new Map();
  const rows = String(text ?? "").split(/\r?\n/).map((line) => line.trim().replace(/\s+/g, " "))
    .filter((line) => cleanName(line))
    .map((name) => {
      const key = cleanName(name);
      seen.set(key, (seen.get(key) || 0) + 1);
      return { name, key, pin: studentPin({ room, name }) };
    });
  return rows.map(({ key, ...row }) => ({ ...row, duplicate: seen.get(key) > 1 }));
}
