// Mật khẩu do thầy tự gõ cho từng học sinh. Không có máy chủ, nên link gửi học sinh mang theo
// dấu kiểm tra 4 ký tự cho mỗi em (?k=...), tính từ mã phòng + tên + mật khẩu.
// Link không chứa mã phòng hay mật khẩu. Đổi mã phòng thì dấu cũ hết tác dụng.
import { normalizeRoomCode } from "./maPhongCoHan.js";

const ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
const TOKEN = 4;
export const MAX_STUDENTS = 60;
export const PASS_MIN = 4;
export const PASS_MAX = 12;

export const cleanName = (value = "") =>
  String(value ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[đĐ]/g, "d")
    .toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

// Mật khẩu: bỏ dấu, bỏ khoảng trắng, không phân biệt hoa thường, để học sinh gõ trên điện thoại không bị sai.
export const cleanPass = (value = "") => cleanName(value).replace(/ /g, "");

export function passError(value) {
  const pass = cleanPass(value);
  if (pass.length < PASS_MIN) return "Mật khẩu cần ít nhất 4 chữ hoặc số.";
  if (pass.length > PASS_MAX) return "Mật khẩu dài nhất 12 chữ hoặc số.";
  return "";
}

export function studentToken({ room, name, pass }) {
  const text = `${normalizeRoomCode(room)}|${cleanName(name)}|${cleanPass(pass)}`;
  let h = 0x9747b28c;
  for (let i = 0; i < text.length; i += 1) {
    h = Math.imul(h ^ text.charCodeAt(i), 0x5bd1e995);
    h ^= h >>> 15;
  }
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  h ^= h >>> 16;
  let token = "";
  for (let i = 0; i < TOKEN; i += 1) token += ALPHABET[(h >>> (i * 5)) & 31];
  return token;
}

// students: [{ name, pass }]
export const buildKeys = ({ room, students = [] }) =>
  students.map(({ name, pass }) => studentToken({ room, name, pass })).join("");

export function checkStudent({ room, name, pass, keys }) {
  if (!cleanName(name) || passError(pass)) return false;
  const list = String(keys ?? "").toUpperCase();
  if (!list || list.length % TOKEN !== 0 || list.length > MAX_STUDENTS * TOKEN) return false;
  const token = studentToken({ room, name, pass });
  for (let i = 0; i < list.length; i += TOKEN) if (list.slice(i, i + TOKEN) === token) return true;
  return false;
}

export function randomPass() {
  const box = new Uint32Array(1);
  globalThis.crypto.getRandomValues(box);
  return String(box[0] % 10000).padStart(4, "0");
}

// Nhận "Nam Nguyễn", "Nam Nguyễn: 1234", hoặc hai cột chép từ Excel (ngăn bằng tab).
export function parseStudentList(text) {
  return String(text ?? "").split(/\r?\n/).map((line) => {
    const match = line.match(/^([^\t:]+)(?:[\t:]+\s*(.*))?$/);
    return {
      name: (match?.[1] ?? "").trim().replace(/\s+/g, " "),
      pass: (match?.[2] ?? "").trim(),
    };
  }).filter((row) => cleanName(row.name));
}

// Số dòng trùng tên, để nhắc thầy thêm chữ phân biệt.
export function duplicateNames(students = []) {
  const count = new Map();
  students.forEach(({ name }) => count.set(cleanName(name), (count.get(cleanName(name)) || 0) + 1));
  return students.map(({ name }) => Boolean(cleanName(name)) && count.get(cleanName(name)) > 1);
}
