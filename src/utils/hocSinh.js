// Quản lý danh sách học sinh học riêng (tab "1 kèm 1"), lưu cục bộ trên máy giáo viên.
// Mọi chỗ đọc và ghi danh sách này đều đi qua file này để dễ thay bằng tài khoản web thi sau này.
import { getChaptersByGrade } from '../data/curriculumKNTT.js';
import { cleanName, passError, randomPass } from './matKhauHocSinh.js';
import { isSpecialTopicChapterId } from './phamVi.js';
import { makeLocalId } from './lopHoc.js';

export const HOC_SINH_STORAGE_KEY = 'chemgames_hoc_sinh_v1';
export const LAST_ONE_ON_ONE_GRADE_KEY = 'chemgames_1kem1_khoi_cuoi_v1';
export const LAST_QUANLYLOP_TAB_KEY = 'chemgames_quanlylop_tab_v1';
export const VALID_HOC_SINH_GRADES = ['7', '8', '9', '10', '11', '12'];
export const VALID_QUANLYLOP_TABS = ['one_on_one', 'assign', 'classes'];

function getLocalStore(storage) {
  if (storage) return storage;
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function normalizeKhoi(raw, fallback = '10') {
  const s = String(raw ?? '').trim();
  return VALID_HOC_SINH_GRADES.includes(s) ? s : fallback;
}

export function normalizeLanTruoc(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const chuong = Array.isArray(raw.chuong) ? raw.chuong.filter(Boolean).map(String) : [];
  const kieuPhamVi = raw.kieuPhamVi === 'only' ? 'only' : 'upto';
  const gio = Number(raw.gio) === 24 ? 24 : 12;
  const ngayGiao = Number(raw.ngayGiao);
  if (!Number.isFinite(ngayGiao) || ngayGiao <= 0) return null;
  return { chuong, kieuPhamVi, gio, ngayGiao };
}

export function normalizeHocSinhRecord(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const ten = String(raw.ten ?? '').trim();
  if (!ten) return null;
  const matKhau = String(raw.matKhau ?? '').trim();
  return {
    id: String(raw.id || makeLocalId('hs11')),
    ten,
    khoi: normalizeKhoi(raw.khoi, '10'),
    matKhau: !passError(matKhau) ? matKhau : randomPass(),
    lanTruoc: normalizeLanTruoc(raw.lanTruoc),
  };
}

export function loadHocSinh(storage) {
  const store = getLocalStore(storage);
  if (!store) return [];
  try {
    const raw = store.getItem(HOC_SINH_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(normalizeHocSinhRecord).filter(Boolean) : [];
  } catch {
    return [];
  }
}

export function saveHocSinh(list, storage) {
  const clean = (Array.isArray(list) ? list : []).map(normalizeHocSinhRecord).filter(Boolean);
  const store = getLocalStore(storage);
  if (!store) return { list: clean, saved: false };
  try {
    store.setItem(HOC_SINH_STORAGE_KEY, JSON.stringify(clean));
    return { list: clean, saved: true };
  } catch {
    return { list: clean, saved: false };
  }
}

export function addHocSinh(list, { ten, khoi = '10', matKhau = '' } = {}) {
  const safeName = String(ten ?? '').trim();
  if (!safeName) return { list: Array.isArray(list) ? list : [], item: null };
  const safePass = String(matKhau ?? '').trim();
  const item = {
    id: makeLocalId('hs11'),
    ten: safeName,
    khoi: normalizeKhoi(khoi, '10'),
    matKhau: safePass && !passError(safePass) ? safePass : randomPass(),
    lanTruoc: null,
  };
  const prev = Array.isArray(list) ? list : [];
  return { list: [item, ...prev], item };
}

export function updateHocSinh(list, id, patch = {}) {
  const prev = Array.isArray(list) ? list : [];
  return prev.map((hs) => {
    if (hs.id !== id) return hs;
    const nextTen = patch.ten !== undefined ? String(patch.ten).trim() : hs.ten;
    const nextKhoi = patch.khoi !== undefined ? normalizeKhoi(patch.khoi, hs.khoi) : hs.khoi;
    const nextPass = patch.matKhau !== undefined ? String(patch.matKhau).trim() : hs.matKhau;
    const nextLanTruoc =
      patch.lanTruoc !== undefined
        ? normalizeLanTruoc(patch.lanTruoc)
        : nextKhoi !== hs.khoi
          ? null
          : hs.lanTruoc;
    return {
      ...hs,
      ten: nextTen || hs.ten,
      khoi: nextKhoi,
      matKhau: nextPass,
      lanTruoc: nextLanTruoc,
    };
  });
}

export function removeHocSinh(list, id) {
  return (Array.isArray(list) ? list : []).filter((hs) => hs.id !== id);
}

export function recordHocSinhAssign(list, id, { chuong = [], kieuPhamVi = 'upto', gio = 12, ngayGiao = Date.now() } = {}) {
  const prev = Array.isArray(list) ? list : [];
  const nextLan = normalizeLanTruoc({ chuong, kieuPhamVi, gio, ngayGiao });
  return prev.map((hs) => (hs.id === id ? { ...hs, lanTruoc: nextLan } : hs));
}

export function sortHocSinhByRecent(list) {
  const arr = Array.isArray(list) ? [...list] : [];
  return arr
    .map((item, idx) => ({ item, idx }))
    .sort((a, b) => {
      const ta = Number(a.item?.lanTruoc?.ngayGiao || 0);
      const tb = Number(b.item?.lanTruoc?.ngayGiao || 0);
      if (tb !== ta) return tb - ta;
      return a.idx - b.idx;
    })
    .map((x) => x.item);
}

export function isDuplicateHocSinh(list, { ten, khoi, matKhau } = {}) {
  const keyName = cleanName(ten ?? '');
  const keyKhoi = String(khoi ?? '').trim();
  const keyPass = String(matKhau ?? '').trim();
  if (!keyName || !keyPass) return false;
  return (Array.isArray(list) ? list : []).some(
    (hs) =>
      cleanName(hs?.ten ?? '') === keyName &&
      String(hs?.khoi ?? '').trim() === keyKhoi &&
      String(hs?.matKhau ?? '').trim() === keyPass,
  );
}

function formatDayMonthVN(ms) {
  try {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Ho_Chi_Minh',
      day: '2-digit',
      month: '2-digit',
    }).formatToParts(new Date(ms));
    const d = parts.find((p) => p.type === 'day')?.value || '';
    const m = parts.find((p) => p.type === 'month')?.value || '';
    if (d && m) return `${d}/${m}`;
  } catch {
    /* fallback below */
  }
  const dt = new Date(ms);
  const dd = String(dt.getDate()).padStart(2, '0');
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  return `${dd}/${mm}`;
}

function shortChapterName(khoi, chId) {
  const chapters = getChaptersByGrade(Number(khoi));
  const found = chapters.find((c) => c.id === chId);
  if (!found) return String(chId);
  const code = String(found.code || found.label || '').trim();
  if (/^Mở đầu$/i.test(code)) return 'Mở đầu';
  const m = code.match(/^(?:Ch\.|Chương)\s*(.+)$/i);
  if (m) return `chương ${m[1]}`;
  return code;
}

export function formatLanTruocLabel(khoi, lanTruoc) {
  if (!lanTruoc || !lanTruoc.ngayGiao) return 'Chưa giao bài';
  const dm = formatDayMonthVN(lanTruoc.ngayGiao);
  const chuong = Array.isArray(lanTruoc.chuong) ? lanTruoc.chuong.filter(Boolean) : [];
  if (chuong.length === 0) {
    return `Lần trước: tất cả chương, ${dm}`;
  }
  const lastId = chuong[chuong.length - 1];
  const lastName = shortChapterName(khoi, lastId);
  if (isSpecialTopicChapterId(lastId)) {
    return `Lần trước: ${lastName}, ${dm}`;
  }
  if (lanTruoc.kieuPhamVi === 'only') {
    if (chuong.length === 1) return `Lần trước: chỉ ${lastName}, ${dm}`;
    return `Lần trước: ${chuong.length} chương, ${dm}`;
  }
  return `Lần trước: đến ${lastName}, ${dm}`;
}

export function formatHourMinuteVN(ms) {
  try {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Ho_Chi_Minh',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(new Date(ms));
    const hh = parts.find((p) => p.type === 'hour')?.value || '';
    const mm = parts.find((p) => p.type === 'minute')?.value || '';
    if (hh && mm) return `${hh}:${mm}`;
  } catch {
    /* fallback */
  }
  const dt = new Date(ms);
  return `${String(dt.getHours()).padStart(2, '0')}:${String(dt.getMinutes()).padStart(2, '0')}`;
}

export function loadLastOneOnOneGrade(storage, fallback = '10') {
  const store = getLocalStore(storage);
  try {
    const saved = store?.getItem(LAST_ONE_ON_ONE_GRADE_KEY);
    return normalizeKhoi(saved, fallback);
  } catch {
    return normalizeKhoi(fallback, '10');
  }
}

export function saveLastOneOnOneGrade(grade, storage) {
  const store = getLocalStore(storage);
  try {
    store?.setItem(LAST_ONE_ON_ONE_GRADE_KEY, normalizeKhoi(grade, '10'));
  } catch {
    /* ignore */
  }
}

export function loadLastQuanLyLopTab(storage) {
  const store = getLocalStore(storage);
  try {
    const saved = store?.getItem(LAST_QUANLYLOP_TAB_KEY);
    return VALID_QUANLYLOP_TABS.includes(saved) ? saved : 'one_on_one';
  } catch {
    return 'one_on_one';
  }
}

export function saveLastQuanLyLopTab(tab, storage) {
  if (!VALID_QUANLYLOP_TABS.includes(tab)) return;
  const store = getLocalStore(storage);
  try {
    store?.setItem(LAST_QUANLYLOP_TAB_KEY, tab);
  } catch {
    /* ignore */
  }
}
