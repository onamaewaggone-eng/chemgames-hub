// Lý thuyết lớp 7 đến 12: mỗi ý có phương trình hoặc ví dụ, kèm nút mở ngay công thức, bài mẫu, quy trình, mô phỏng.
import { veThe, veCongThuc, veDong } from './congThuc.js';
import { ganQuyTrinh } from './hocTab.js';
import { PHIM, ganChuyenDong } from './chuyenDong.js';

const tho = t => t.replace(/[^\p{L}\p{N}]+/gu, '').toLowerCase();
const thoat = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const NHAN = { c: 'Công thức', b: 'Bài mẫu', q: 'Quy trình', m: 'Mô phỏng', g: 'Trò chơi', p: 'Hoạt hình' };
const THU_TU = { p: -1, b: 0, m: 1, g: 1, c: 2, q: 3 };
const SO_NUT = 4; // số nút hiện sẵn ở mỗi ý, phần còn lại sau nút "Thêm"

let N = { bai: [], quyTrinh: {}, moPhong: {}, lienKet: {}, tenTro: {} };
// Gọi một lần lúc nạp dữ liệu. bai: mọi bài lớp 7 đến 12. quyTrinh: {mã trò: [...]}. moPhong: {mã trò: [[tên, hàm gắn]]}. lienKet: lienKet.json. tenTro: {mã trò: tên hiện trên web}
export const datNguon = n => { N = { ...N, ...n }; };

// Các ý thêm mới trong lienKet.json (có trường "them") được nối vào cuối ghiNho.
export const themY = (b, lk = N.lienKet) => { const y = (lk[b.id] || []).filter(o => o.them && !b.ghiNho.some(x => tho(x) === tho(o.them))).map(o => o.them); return y.length ? { ...b, ghiNho: [...b.ghiNho, ...y] } : b; };

// Tìm dữ liệu mà một nút trỏ tới. Không có thì trả về null và nút không hiện.
export function timDich([k, a, ten]) {
  if (k === 'c' || k === 'b') { const b = N.bai.find(x => x.id === a), x = b && (k === 'c' ? b.congThuc.find(y => y.ten === ten) : b.baiTap.find(y => y.dang === ten)); return x ? { bai: b, muc: x } : null; }
  if (k === 'q') { const x = (N.quyTrinh[a] || []).find(y => y.ten === ten); return x ? { muc: x } : null; }
  if (k === 'm') { const x = (N.moPhong[a] || []).find(y => y[0] === ten); return x ? { muc: x } : null; }
  if (k === 'p') return PHIM[a] ? { muc: a } : null;
  return k === 'g' && N.tenTro[a] ? { muc: a } : null;
}
const tenNut = d => d[0] === 'g' ? N.tenTro[d[1]] : d[0] === 'p' ? PHIM[d[1]].ten : d[2];
const dam = s => { const m = s.match(/^([^:.,()$]{3,48}):\s/); return m ? `<b>${veDong(m[1])}:</b> ${veDong(s.slice(m[0].length))}` : veDong(s); };

// Danh sách ý của một bài. tro: có mở được trò chơi lớp 7 đến 10 từ chỗ này không.
export function veYLyThuyet(b0, tro = false) {
  const b = themY(b0), ds = N.lienKet[b.id] || [];
  return `<ol class="ht-ly">${b.ghiNho.map(s => {
    const k = tho(s), i = ds.findIndex(o => k.startsWith(o.dau)), o = ds[i] || {};
    const den = (o.den || []).map((d, j) => [d, j]).filter(([d]) => (d[0] !== 'g' || tro) && timDich(d)).sort((x, y) => THU_TU[x[0][0]] - THU_TU[y[0][0]] || x[1] - y[1]);
    const nut = ([d, j], n) => `<button type="button" class="lk-nut lk-${d[0]}"${n >= SO_NUT ? ' hidden' : ''} data-lk="${b.id}|${i}|${j}"><span>${NHAN[d[0]]}</span>${veDong(tenNut(d))}</button>`;
    const du = den.length - SO_NUT;
    return `<li><div class="lk-y">${dam(s)}</div>${o.pt ? `<div class="lk-pt">${o.pt.map(e => `<div>${veCongThuc(e, true)}</div>`).join('')}</div>` : ''}${o.vd ? `<div class="lk-vd"><span>Ví dụ</span>${veDong(o.vd)}</div>` : ''}${den.length ? `<div class="lk-den">${den.map(nut).join('')}${du > 0 ? `<button type="button" class="lk-nut lk-them" data-lk-them>Thêm ${du} mục</button>` : ''}</div>` : ''}</li>`;
  }).join('')}</ol>`;
}

let bang = null;
function dongBang() { if (!bang) return; const x = bang; bang = null; if (x.go) x.go(); if (x.el.open) x.el.close(); x.el.remove(); if (x.nut && x.nut.isConnected) x.nut.focus({ preventScroll: true }); }

// Mở bảng ngay trên trang đang đọc. Đóng lại thì vẫn ở đúng ý cũ.
export function moLienKet(d, { nut = null, choi = null } = {}) {
  const t = timDich(d); if (!t) return;
  if (d[0] === 'g') { if (choi) choi(d[1]); return; }
  dongBang();
  const el = document.createElement('dialog'); el.className = `lk-bang lk-bang-${d[0]}`; el.setAttribute('aria-label', `${NHAN[d[0]]}: ${tenNut(d)}`);
  el.innerHTML = `<div class="lk-dau"><div><span class="lk-loai lk-${d[0]}">${NHAN[d[0]]}</span><b>${veDong(tenNut(d))}</b>${t.bai ? `<small>${thoat(t.bai.bai)}, lớp ${t.bai.lop}</small>` : ''}</div><button type="button" class="lk-dong" data-dong>Đóng</button></div><div class="lk-ruot"></div>`;
  const o = el.querySelector('.lk-ruot'); document.body.appendChild(el); bang = { el, nut, go: null };
  el.addEventListener('click', e => { if (e.target === el || e.target.closest('[data-dong]')) dongBang(); });
  el.addEventListener('cancel', e => { e.preventDefault(); dongBang(); });
  el.addEventListener('keydown', e => e.stopPropagation()); // phím tắt của trang không chạy khi bảng đang mở
  el.addEventListener('wheel', e => { if (!o.contains(e.target) || o.scrollHeight <= o.clientHeight) e.preventDefault(); }, { passive: false }); // lăn chuột không làm trượt trang phía sau
  el.showModal();
  const x = t.muc;
  if (d[0] === 'c') o.innerHTML = `<div class="ct-the">${veThe(x)}</div>`;
  if (d[0] === 'b') {
    o.innerHTML = `<p class="lk-de">${veDong(x.de)}</p><button type="button" class="lk-giai" data-giai aria-expanded="false">Xem lời giải</button><div class="lk-loi" hidden><ol>${x.giai.map(y => `<li>${veDong(y)}</li>`).join('')}</ol><p class="lk-dap"><span>Đáp số</span>${veDong(x.dapSo)}</p></div>`;
    o.querySelector('[data-giai]').onclick = e => { const l = o.querySelector('.lk-loi'); l.hidden = !l.hidden; e.currentTarget.textContent = l.hidden ? 'Xem lời giải' : 'Ẩn lời giải'; e.currentTarget.setAttribute('aria-expanded', String(!l.hidden)); };
  }
  if (d[0] === 'q') bang.go = ganQuyTrinh(o, [x]);
  if (d[0] === 'm') bang.go = x[1](o);
  if (d[0] === 'p') bang.go = ganChuyenDong(o, x);
}

// Gắn cú bấm cho vùng chứa danh sách ý. choi(mã trò): mở trò chơi lớp 7 đến 10. Trả về hàm gỡ.
export function ganLienKet(el, choi = null) {
  const f = e => {
    const t = e.target.closest('[data-lk-them]'); if (t && el.contains(t)) { t.parentNode.querySelectorAll('[hidden]').forEach(x => { x.hidden = false; }); t.remove(); return; }
    const n = e.target.closest('[data-lk]'); if (!n || !el.contains(n)) return;
    const [b, i, j] = n.dataset.lk.split('|'); moLienKet(N.lienKet[b][+i].den[+j], { nut: n, choi });
  };
  el.addEventListener('click', f); return () => { el.removeEventListener('click', f); dongBang(); };
}