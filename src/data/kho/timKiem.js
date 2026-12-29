// Tim kiem khong dau cho Kho kien thuc
import { chuThuong, chuCongThuc } from './congThuc.js';
const SO = '₀₁₂₃₄₅₆₇₈₉⁰¹²³⁴⁵⁶⁷⁸⁹';
export function chuanHoa(s) {
  return String(s)
    .replace(/[₀-₉⁰¹²³⁴-⁹]/g, c => String(SO.indexOf(c) % 10))
    .replace(/⁺/g, '+').replace(/⁻/g, '-')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd').toLowerCase()
    .replace(/[^a-z0-9%+\-\u0370-\u03ff]+/g, ' ').trim();
}
// Moi muc: { loai: 'bai' | 'congThuc' | 'baiTap' | 'bay', lop, bai (doi tuong bai), i (vi tri trong mang), chu: [chinh, phu, than] }
export function taoMuc(kho) {
  const m = [];
  for (const b of kho) {
    const goc = chuanHoa(b.bai + ' ' + b.ten + ' ' + b.tuKhoa);
    m.push({ loai: 'bai', lop: b.lop, bai: b, i: 0, chu: [chuanHoa(b.ten), goc, chuanHoa(b.ghiNho.join(' ') + ' ' + b.baiTap.map(q => chuThuong(q.dang + ' ' + q.de)).join(' '))] });
    b.congThuc.forEach((c, i) => m.push({ loai: 'congThuc', lop: b.lop, bai: b, i, chu: [chuanHoa(c.ten), chuanHoa(chuCongThuc(c)), goc + ' ' + chuanHoa((c.dv || []).map(d => chuThuong(d[1])).join(' ') + ' ' + chuThuong(c.gc || ''))] }));
    b.baiTap.forEach((q, i) => m.push({ loai: 'baiTap', lop: b.lop, bai: b, i, chu: [chuanHoa(q.dang), chuanHoa(chuThuong(q.de)), goc] }));
    b.bay.forEach((c, i) => m.push({ loai: 'bay', lop: b.lop, bai: b, i, chu: [chuanHoa(c[0]), chuanHoa(c[1]), goc] }));
  }
  return m;
}
// lop: 0 la tat ca. Moi tu trong o tim deu phai co mat. Tra ve danh sach da xep hang.
export function timKiem(muc, cau, lop = 0) {
  const q = chuanHoa(cau);
  const tu = q.split(' ').filter(Boolean);
  const ra = [];
  for (const x of muc) {
    if (lop && x.lop !== lop) continue;
    let d = 0, du = true;
    for (const t of tu) {
      const co = (s, n) => (' ' + s + ' ').includes(' ' + t + ' ') ? n * 2 : (' ' + s).includes(' ' + t) ? n : t.length > 2 && s.includes(t) ? n / 2 : 0;
      const k = Math.max(co(x.chu[0], 6), co(x.chu[1], 4), co(x.chu[2], 1));
      if (!k) { du = false; break; }
      d += k;
    }
    if (!du) continue;
    if (tu.length > 1 && x.chu[0].includes(q)) d += 10;
    ra.push({ ...x, diem: d });
  }
  return tu.length ? ra.sort((a, b) => b.diem - a.diem || a.lop - b.lop) : ra;
}